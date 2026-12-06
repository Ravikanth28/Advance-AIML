/* Topic 23 · Bayes' theorem (Unit III · Ensemble learning · CO3) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* Dengue NS1 rapid card test: sensitivity 0.95, specificity 0.95 (so "95% accurate").
   Base rate: 2% at a school screening (no fever), 20% at a monsoon fever camp. */
const SE = 0.95, SP = 0.95, P0 = 0.02, PC = 0.20;
/* one Bayes update for a two-hypothesis problem (D = has the disease, H = healthy) */
const upd = (p, se, sp, res) => { const pos = res !== '-'; const ld = pos ? se : 1 - se, lh = pos ? 1 - sp : sp; const a = ld * p, b = lh * (1 - p), e = a + b; return { ld, lh, a, b, e, post: e > 0 ? a / e : 0 }; };
const postPos = (p, se, sp) => upd(p, se, sp, '+').post;
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const pct = x => (Math.round(x * 1000) / 10).toFixed(1) + '%';
const big = n => Math.round(n).toLocaleString('en-IN');
/* break-even prior: the base rate at which one positive gives posterior exactly 0.5 */
const breakEven = (se, sp) => (1 - sp) / (se + 1 - sp);
/* fever camp: three causes of fever, their priors, and two symptoms' likelihoods */
const FEVER = [
  { c: 'Viral', p: 0.70, plt: 0.10, jp: 0.30 },
  { c: 'Dengue', p: 0.20, plt: 0.80, jp: 0.90 },
  { c: 'Typhoid', p: 0.10, plt: 0.30, jp: 0.20 },
];
const bayesTable = (rows, key) => { const j = rows.map(r => r.p * r[key]), e = j.reduce((s, x) => s + x, 0); return rows.map((r, i) => ({ c: r.c, p: r.p, l: r[key], j: j[i], post: e ? j[i] / e : 0, e })); };
const feverTab = (key, en) => { const t = bayesTable(FEVER, key), mx = Math.max(...t.map(r => r.j)), ml = Math.max(...t.map(r => r.l)); return `<table class="t"><tr><th>${en ? 'Class c' : 'Class c'}</th><th>${en ? 'Prior' : 'Prior'} P(c)</th><th>${en ? 'Likelihood' : 'Likelihood'} P(x | c)</th><th>P(c) · P(x | c)</th><th>${en ? 'Posterior' : 'Posterior'} P(c | x)</th></tr>${t.map(r => `<tr><td>${r.c}${r.j === mx ? ' <b style="color:var(--acc)">← MAP</b>' : ''}${r.l === ml ? ' <b style="color:var(--blue)">← ML</b>' : ''}</td><td>${f2(r.p)}</td><td>${f2(r.l)}</td><td>${f2(r.p)} × ${f2(r.l)} = <b>${f4(r.j)}</b></td><td>${f4(r.j)} ÷ ${f4(r.e)} = <b>${f4(r.post)}</b></td></tr>`).join('')}<tr><td colspan="3"><b>${en ? 'Sum = evidence P(x)' : 'Koottu = evidence P(x)'}</b></td><td><b>${f4(t[0].e)}</b></td><td>1.0000</td></tr></table>`; };
const PLACES = [[0.001, 'Blood bank donors'], [0.01, 'City survey'], [0.02, 'School screening'], [0.05, 'Clinic, mild fever'], [0.20, 'Monsoon fever camp'], [0.50, 'Ward: doctor already suspects dengue']];
const PLACES_TG = ['Blood bank donors', 'City survey', 'School screening', 'Clinic, lesaana fever', 'Monsoon fever camp', 'Ward: doctor already dengue nu sandhegam'];
const placeTab = en => `<table class="t"><tr><th>${en ? 'Where the test is used' : 'Test enga use aagudhu'}</th><th>${en ? 'Base rate' : 'Base rate'} P(D)</th><th>P(+)</th><th>P(D | +)</th></tr>${PLACES.map(([p, n], i) => { const u = upd(p, SE, SP, '+'); return `<tr><td>${en ? n : PLACES_TG[i]}</td><td>${p}</td><td>${f4(u.e)}</td><td><b style="color:${u.post < 0.5 ? 'var(--red)' : 'var(--acc)'}">${f4(u.post)}</b></td></tr>`; }).join('')}</table>`;
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });

/* ── Python shared by the examples and tasks (no backslashes inside, so it is safe in a JS template) ── */
const PY_POST = `def posterior(prior, sens, spec):
    like_d = sens                  # P(+ | D)
    like_h = 1 - spec              # P(+ | not D): false positive rate
    evidence = like_d * prior + like_h * (1 - prior)   # P(+)
    return like_d * prior / evidence                   # P(D | +)`;
const PY_UPD = `def update(prior, sens, spec, result):
    if result == "+":
        like_d, like_h = sens, 1 - spec
    else:
        like_d, like_h = 1 - sens, spec
    evidence = like_d * prior + like_h * (1 - prior)
    return like_d * prior / evidence`;
const PY_TRACE = `${PY_UPD}

p = 0.02
for r in ["+", "+"]:
    p = update(p, 0.95, 0.95, r)
    print(r, round(p, 4))`;

/* ---------- Real life first: the dengue rapid test ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? The same positive test, two very different answers', b: `
    <p class="big">Kavya is a staff nurse at a primary health centre near Madurai. In the October rains she uses a <b>dengue rapid card test</b>. The box says: it catches <b>95 of every 100</b> dengue patients, and it says "negative" for <b>95 of every 100</b> people without dengue. Everybody calls it "95% accurate".</p>
    <ul class="pts">
      <li><b>Arun</b> (10 years) is tested in a <b>school health screening</b>. He has no fever. In such screenings about <b>2 in 100</b> children have dengue. His card shows <b>positive</b>.</li>
      <li><b>Meena</b> comes to the <b>monsoon fever camp</b> with high fever. Among camp patients about <b>20 in 100</b> have dengue. Her card also shows <b>positive</b>.</li>
      <li>Same test, same result. Is the chance of dengue 95% for both? <b>No.</b> For Arun it is only <b>28%</b>; for Meena it is <b>83%</b>.</li>
    </ul>
    <div class="remember"><b>Bayes' theorem</b> is the rule that combines <b>what we believed before</b> (the base rate: 2% or 20%) with <b>the new evidence</b> (a positive card) to give <b>what we should believe now</b>. A test result alone never tells the whole story. In Topic 2 we saw a first preview; here we learn it fully, and then use it for classification (Topic 24, Naive Bayes) and for combining many models (ensembles, Topics 25–31).</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🩺 <b>Diagnosis</b>: lab reports, scans, rapid tests</div><div>📱 <b>Spam SMS filter</b>: "Suspected spam" on your phone</div><div>💳 <b>UPI / card fraud alerts</b>: is this payment really fraud?</div><div>🤖 <b>ML classifiers</b>: Naive Bayes, Bayesian model averaging</div></div>`,
  tb: `
    <p class="big">Kavya Madurai pakkathula oru primary health centre-la staff nurse. October mazhai kaalathula <b>dengue rapid card test</b> use panraanga. Box-la ezhudhirukku: 100 dengue patients-la <b>95</b> per-a pidikkum, dengue illaadha 100 per-la <b>95</b> per-ku "negative" sollum. Ellarum idha "95% accurate" nu solraanga.</p>
    <ul class="pts">
      <li><b>Arun</b> (10 vayasu) <b>school health screening</b>-la test pannapadraan. Avanukku fever illa. Indha maadhiri screening-la 100 kuzhandhaigal-la <b>2</b> per-ku dhaan dengue. Avan card <b>positive</b>.</li>
      <li><b>Meena</b> adhiga fever-oda <b>monsoon fever camp</b>-ku varaanga. Camp patients-la 100-ku <b>20</b> per-ku dengue. Avanga card-um <b>positive</b>.</li>
      <li>Ore test, ore result. Rendu perukkum dengue chance 95%-aa? <b>Illa.</b> Arun-ku <b>28%</b> mattum; Meena-ku <b>83%</b>.</li>
    </ul>
    <div class="remember"><b>Bayes theorem</b> = <b>munnaadi namma nambinadhu</b> (base rate: 2% illa 20%), <b>pudhu evidence</b> (positive card) rendaiyum serthu <b>ippo enna nambanum</b> nu sollura rule. Test result mattum eppovum mottha kadhaiyum sollaadhu. Topic 2-la oru preview paathom; inga muzhusaa kathukkalaam, appuram classification (Topic 24, Naive Bayes), niraiya models-a serkkuradhu (ensembles, Topics 25–31)-ku use pannalaam.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🩺 <b>Diagnosis</b>: lab reports, scans, rapid tests</div><div>📱 <b>Spam SMS filter</b>: phone-la "Suspected spam"</div><div>💳 <b>UPI / card fraud alerts</b>: indha payment nijamaave fraud-aa?</div><div>🤖 <b>ML classifiers</b>: Naive Bayes, Bayesian model averaging</div></div>`,
  help: { say: 'A positive test means different things in different places, because the number of people who really have the disease is different. Bayes\' theorem puts the base rate and the test together.',
    steps: [['Arun: chance of dengue before the test (base rate).', R`P(D) = 0.02`], ['Chance of a positive card for Arun (dengue path + no-dengue path).', R`P(+) = 0.95 \times 0.02 + 0.05 \times 0.98 = 0.019 + 0.049 = 0.068`], ['Arun after the positive card.', R`P(D \mid +) = \frac{0.019}{0.068} = 0.2794 \approx 28\%`], ['Meena: base rate 0.20.', R`P(+) = 0.95 \times 0.20 + 0.05 \times 0.80 = 0.19 + 0.04 = 0.23`], ['Meena after the positive card.', R`P(D \mid +) = \frac{0.19}{0.23} = 0.8261 \approx 83\%`]],
    answer: 'Same card, same result: 28% for Arun (base rate 2%), 83% for Meena (base rate 20%).',
    tg: { say: 'Positive test vera vera idathula vera vera artham kudukkum, yenna nijamaave disease irukuravanga ennikkai vera. Bayes theorem base rate-ayum test-ayum serthu paakkum.',
      steps: ['Arun: test-ku munnaadi dengue chance (base rate).', 'Arun-ku positive card vara chance (dengue path + dengue illaadha path).', 'Positive card-ku appuram Arun.', 'Meena: base rate 0.20.', 'Positive card-ku appuram Meena.'],
      answer: 'Ore card, ore result: Arun-ku 28% (base rate 2%), Meena-ku 83% (base rate 20%).' } },
  check: { q: 'Arun and Meena both test positive with the same card. Why is Meena\'s chance of dengue higher?', opts: [['Dengue is more common among fever-camp patients than among school children', 'School kuzhandhaigal-a vida fever-camp patients-la dengue adhigam'], ['Her card is more accurate', 'Avanga card adhiga accurate'], ['A positive card always means 95%', 'Positive card na eppovum 95%']], ans: 0,
    why: 'The card is the same (same sensitivity and specificity). Only the base rate differs: 20% at the camp, 2% at school. Bayes\' theorem uses that base rate as the prior.', hint: 'What is different between the two places, the test or the people?',
    tg: { q: 'Arun, Meena rendu perum ore card-la positive. Meena-ku dengue chance yen adhigam?', why: 'Card ore maadhiri (same sensitivity, specificity). Base rate mattum vera: camp-la 20%, school-la 2%. Bayes theorem andha base rate-a prior-aa use pannum.', hint: 'Rendu idathukkum enna vithyaasam, test-aa illa makkal-aa?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`P(D)`, 'prior', 'prior: belief before the test (base rate)', 'prior: test-ku munnaadi nambikkai (base rate)'],
  ['#0f766e', R`P(+ \mid D) = \text{sens}`, 'like_d = sens', 'likelihood of a positive if the person has dengue', 'dengue irundhaa positive vara likelihood'],
  ['#0f766e', R`P(+ \mid \neg D) = 1 - \text{spec}`, 'like_h = 1 - spec', 'likelihood of a positive if healthy: the false positive rate', 'healthy-aa irundhaa positive vara likelihood: false positive rate'],
  ['#d97706', R`P(+) = P(+ \mid D)P(D) + P(+ \mid \neg D)P(\neg D)`, 'evidence = like_d * prior + like_h * (1 - prior)', 'evidence by total probability: add both paths to "+"', 'total probability-aal evidence: "+"-ku pogura rendu paths-ayum add'],
  ['#c9403a', R`P(D \mid +) = \frac{P(+ \mid D)\,P(D)}{P(+)}`, 'return like_d * prior / evidence', 'posterior: the dengue path as a share of all positives', 'posterior: ella positives-la dengue path-oda pangu'],
  ['#0f766e', R`P(- \mid D) = 1 - \text{sens},\ P(- \mid \neg D) = \text{spec}`, 'like_d, like_h = 1 - sens, spec', 'for a negative result use the other two likelihoods', 'negative result-ku matha rendu likelihoods'],
  ['#6d4bc2', R`P_{\text{new prior}} \leftarrow P(D \mid E_1)`, 'p = update(p, sens, spec, r)', 'sequential update: today\'s posterior is tomorrow\'s prior', 'sequential update: indha posterior adutha prior'],
  ['#2e44b8', R`h_{MAP} = \arg\max_c P(x \mid c)\,P(c)`, 'max(prior, key=lambda c: prior[c] * like[c])', 'MAP: class with the largest prior × likelihood', 'MAP: prior × likelihood periyadha irukura class'],
  ['#d97706', R`h_{ML} = \arg\max_c P(x \mid c)`, 'max(like, key=like.get)', 'maximum likelihood: ignore the priors', 'maximum likelihood: priors-a vittudu'],
  ['#c9403a', R`O_{\text{post}} = O_{\text{prior}} \times LR,\ LR_+ = \frac{\text{sens}}{1 - \text{spec}}`, 'odds = p / (1 - p) * sens / (1 - spec)', 'odds form: multiply the odds by the likelihood ratio', 'odds form: odds-a likelihood ratio-aal multiply'],
];
const escC = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escC(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every piece of Bayes\' theorem is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the formula with the Python line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, formula-oda ovvoru piece-ayum adha kanakku pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Always use fractions, never percentages, in the code:</b> <code>sens = 0.95</code>, not <code>95</code>. And keep the three numbers apart: the <b>prior</b> belongs to the people, <b>sens</b> and <b>spec</b> belong to the test. The function never needs the word "accuracy".', '<b>Code-la eppovum fractions, percentages illa:</b> <code>sens = 0.95</code>, <code>95</code> illa. Moonu numbers-ayum thani thaniyaa vechukkonga: <b>prior</b> makkal-oda number, <b>sens</b>, <b>spec</b> test-oda numbers. Function-ku "accuracy" nu oru word-e thevai illa.')}</div>`,
  help: { say: 'Bayes in code is four lines: pick the two likelihoods (they depend on whether the result is + or −), compute the evidence by adding both paths, divide the disease path by the evidence, and feed the answer back in as the next prior.',
    formula: [[R`P(D \mid E) = \frac{P(E \mid D)P(D)}{P(E \mid D)P(D) + P(E \mid \neg D)(1 - P(D))}`, L2s('the whole function in one line', 'mottha function oru line-la')]],
    steps: [['Positive result: the likelihoods.', R`\text{like\_d} = 0.95,\ \text{like\_h} = 1 - 0.95 = 0.05`], ['Evidence with prior 0.02.', R`0.95 \times 0.02 + 0.05 \times 0.98 = 0.068`], ['Posterior.', R`0.019 / 0.068 = 0.2794`], ['Second positive: the old posterior is the new prior.', R`\frac{0.95 \times 0.2794}{0.95 \times 0.2794 + 0.05 \times 0.7206} = 0.8805`]],
    answer: 'update(0.02, 0.95, 0.95, "+") = 0.2794; feeding it back gives 0.8805.',
    tg: { say: 'Code-la Bayes naalu lines: rendu likelihoods-a choose pannu (result + illa − poruthu), rendu paths-ayum add panni evidence, disease path-a evidence-aal divide, answer-a adutha prior-aa thirumba kudu.',
      steps: ['Positive result: likelihoods.', 'Prior 0.02-oda evidence.', 'Posterior.', 'Second positive: pazhaiya posterior pudhu prior.'],
      answer: 'update(0.02, 0.95, 0.95, "+") = 0.2794; adha thirumba kudutthaa 0.8805.' } },
  check: { q: 'Which Python line computes the evidence P(+)?', opts: ['<code>like_h = 1 - spec</code>', '<code>evidence = like_d * prior + like_h * (1 - prior)</code>', '<code>return like_d * prior / evidence</code>'], ans: 1,
    why: 'The evidence adds the two ways to get the observed result: dengue and positive (like_d × prior) plus healthy and positive (like_h × (1 − prior)). That is the law of total probability.', hint: 'The evidence is a sum of two paths.',
    tg: { q: 'Evidence P(+)-a endha Python line kanakku pannudhu?', why: 'Evidence observe panna result-ku pogura rendu vazhigalaiyum add pannum: dengue + positive (like_d × prior), healthy + positive (like_h × (1 − prior)). Adhu dhaan law of total probability.', hint: 'Evidence = rendu paths-oda koottu.' } } };

/* ---------- the slides ---------- */
const TEST_TABLE = en => `<table class="t" style="max-width:640px"><tr><th></th><th>${en ? 'Card says +' : 'Card +'}</th><th>${en ? 'Card says −' : 'Card −'}</th></tr>
  <tr><td><b>${en ? 'Has dengue (D)' : 'Dengue irukku (D)'}</b></td><td style="color:var(--acc)"><b>TP</b>: P(+ | D) = <b>sensitivity</b> = 0.95</td><td style="color:var(--red)"><b>FN</b>: P(− | D) = 1 − sens = 0.05</td></tr>
  <tr><td><b>${en ? 'No dengue (¬D)' : 'Dengue illa (¬D)'}</b></td><td style="color:var(--red)"><b>FP</b>: P(+ | ¬D) = 1 − spec = 0.05</td><td style="color:var(--acc)"><b>TN</b>: P(− | ¬D) = <b>specificity</b> = 0.95</td></tr></table>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'The words of Bayes\' theorem, on the dengue test', b: `
    <p class="big">Bayes' theorem talks about a <b>hypothesis</b> (a possible truth) and <b>evidence</b> (what we observe). For Arun: hypothesis D = "has dengue", evidence = "the card is positive".</p>
    <div class="glossary">
      <div><b>Hypothesis h</b>One possible answer we are unsure about: D = has dengue, ¬D = no dengue; or a class (Viral / Dengue / Typhoid); or a model.</div>
      <div><b>Evidence E (data)</b>What we actually see: a positive card, a word in an SMS, a symptom.</div>
      <div><b>Prior P(h)</b>Belief in h <b>before</b> seeing E. Here the base rate: P(D) = 0.02.</div>
      <div><b>Likelihood P(E | h)</b>How likely the evidence is <b>if</b> h were true. P(+ | D) = 0.95.</div>
      <div><b>Evidence P(E)</b>Total chance of seeing E at all, over every hypothesis. P(+) = 0.068.</div>
      <div><b>Posterior P(h | E)</b>Belief in h <b>after</b> seeing E. P(D | +) = 0.2794.</div>
      <div><b>Sensitivity</b>P(+ | D): share of sick people the test catches (0.95).</div>
      <div><b>Specificity</b>P(− | ¬D): share of healthy people the test clears (0.95). <b>False positive rate</b> = 1 − spec = 0.05.</div>
      <div><b>Base rate (prevalence)</b>The share of the group that really has the condition; it is the prior.</div>
      <div><b>MAP / ML</b>Maximum a posteriori: pick the h with the largest posterior. Maximum likelihood: pick the h with the largest likelihood.</div>
    </div>
    <div class="remember"><b>Our goal:</b> derive Bayes' theorem, compute posteriors by hand (tree, formula, odds), update with a second test, choose a class by MAP and ML, understand the Bayes optimal classifier, and write all of it in Python.</div>`,
    tb: `
    <p class="big">Bayes theorem oru <b>hypothesis</b> (possible unmai) pathiyum <b>evidence</b> (naama paakkuradhu) pathiyum pesum. Arun-ku: hypothesis D = "dengue irukku", evidence = "card positive".</p>
    <div class="glossary">
      <div><b>Hypothesis h</b>Namakku sure illaadha oru possible answer: D = dengue irukku, ¬D = dengue illa; illa oru class (Viral / Dengue / Typhoid); illa oru model.</div>
      <div><b>Evidence E (data)</b>Naama nijamaa paakkuradhu: positive card, SMS-la oru word, oru symptom.</div>
      <div><b>Prior P(h)</b>E-a paakkuradhukku <b>munnaadi</b> h mela nambikkai. Inga base rate: P(D) = 0.02.</div>
      <div><b>Likelihood P(E | h)</b>h unmai-<b>naa</b> evidence evlo likely. P(+ | D) = 0.95.</div>
      <div><b>Evidence P(E)</b>Ella hypotheses-layum serthu E-a paakkura mottha chance. P(+) = 0.068.</div>
      <div><b>Posterior P(h | E)</b>E-a paathadhukku <b>appuram</b> h mela nambikkai. P(D | +) = 0.2794.</div>
      <div><b>Sensitivity</b>P(+ | D): test pidikkura sick makkal pangu (0.95).</div>
      <div><b>Specificity</b>P(− | ¬D): test clear pannura healthy makkal pangu (0.95). <b>False positive rate</b> = 1 − spec = 0.05.</div>
      <div><b>Base rate (prevalence)</b>Group-la nijamaave condition irukuravanga pangu; adhu dhaan prior.</div>
      <div><b>MAP / ML</b>Maximum a posteriori: posterior periyadha irukura h-a edu. Maximum likelihood: likelihood periyadha irukura h-a edu.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> Bayes theorem-a derive pannanum, posteriors-a kaila kanakku pannanum (tree, formula, odds), second test-oda update pannanum, MAP, ML vechu class choose pannanum, Bayes optimal classifier purinjukkanum, ellathayum Python-la ezhudhanum.</div>`,
    help: { say: 'Four numbers appear in every Bayes problem: the prior, the likelihood, the evidence and the posterior. Read each conditional probability as "chance of the left thing, in the world where the right thing is true".',
      words: [['Prior', L2s('before the evidence', 'evidence-ku munnaadi')], ['Likelihood', L2s('chance of the evidence, given the hypothesis', 'hypothesis kuduthaa evidence-oda chance')], ['Posterior', L2s('after the evidence', 'evidence-ku appuram')], ['¬D', L2s('"not D": no dengue', '"not D": dengue illa')]],
      symbols: [[T('P(D)'), L2s('prior (base rate)', 'prior (base rate)'), '0.02'], [T(R`P(+ \mid D)`), L2s('sensitivity, a likelihood', 'sensitivity, oru likelihood'), '0.95'], [T(R`P(+ \mid \neg D)`), L2s('false positive rate, a likelihood', 'false positive rate, oru likelihood'), '0.05'], [T(R`P(+)`), L2s('evidence', 'evidence'), '0.068'], [T(R`P(D \mid +)`), L2s('posterior', 'posterior'), '0.2794']],
      steps: [['Prior from the base rate: 2 in 100 children.', R`P(D) = \tfrac{2}{100} = 0.02,\ P(\neg D) = 0.98`], ['Likelihoods from the test box.', R`P(+ \mid D) = 0.95,\ P(+ \mid \neg D) = 1 - 0.95 = 0.05`], ['Evidence (both paths).', R`P(+) = 0.019 + 0.049 = 0.068`], ['Posterior.', R`P(D \mid +) = 0.019 / 0.068 = 0.2794`]],
      answer: 'Prior 0.02, likelihoods 0.95 and 0.05, evidence 0.068, posterior 0.2794.',
      tg: { say: 'Ovvoru Bayes problem-layum naalu numbers varum: prior, likelihood, evidence, posterior. Ovvoru conditional probability-ayum "right side unmai-aa irukura ulagathula left side-oda chance" nu padinga.',
        steps: ['Base rate-la irundhu prior: 100 kuzhandhaigal-la 2.', 'Test box-la irundhu likelihoods.', 'Evidence (rendu paths).', 'Posterior.'],
        answer: 'Prior 0.02, likelihoods 0.95, 0.05, evidence 0.068, posterior 0.2794.' } },
    check: { q: 'Which of these is a <b>likelihood</b> in the dengue problem?', opts: ['P(D) = 0.02', 'P(+ | D) = 0.95', 'P(D | +) = 0.2794'], ans: 1,
      why: 'A likelihood is the chance of the evidence given a hypothesis: P(+ | D). P(D) is the prior and P(D | +) is the posterior.', hint: 'In a likelihood the evidence (+) is on the left of the bar.',
      tg: { q: 'Dengue problem-la idhula edhu <b>likelihood</b>?', why: 'Likelihood = hypothesis kuduthaa evidence-oda chance: P(+ | D). P(D) prior, P(D | +) posterior.', hint: 'Likelihood-la evidence (+) bar-ku left side-la irukkum.' } } },

  { k: 'Theory', t: 'Deriving Bayes\' theorem from the multiplication rule', b: `
    <p>In Topic 2 we learnt the <b>multiplication rule</b>: the chance that two things both happen. The trick is to write the <b>same joint probability in two orders</b>.</p>
    <div class="fbox big">${T(R`P(A \cap B) = P(A \mid B)\,P(B) \qquad\text{and}\qquad P(A \cap B) = P(B \mid A)\,P(A)`)}</div>
    <div class="fbox big">${T(R`\Rightarrow\quad P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)},\qquad P(B) > 0`)}</div>
    <p>With A = hypothesis h and B = evidence E:</p>
    <div class="fbox big">${T(R`\underbrace{P(h \mid E)}_{\text{posterior}} = \frac{\overbrace{P(E \mid h)}^{\text{likelihood}}\ \overbrace{P(h)}^{\text{prior}}}{\underbrace{P(E)}_{\text{evidence}}}`)}</div>
    <table class="t"><tr><th>Order</th><th>Dengue numbers</th><th>Joint P(D ∩ +)</th></tr>
      <tr><td>P(+ | D) · P(D)</td><td>0.95 × 0.02</td><td><b>0.019</b></td></tr>
      <tr><td>P(D | +) · P(+)</td><td>0.2794 × 0.068</td><td><b>0.019</b></td></tr></table>
    <div class="remember">Bayes' theorem is not a new law of nature. It is the multiplication rule read <b>backwards</b>: we know P(E | h) (from how the test was built) but we want P(h | E) (what the patient needs).</div>`,
    tb: `
    <p>Topic 2-la <b>multiplication rule</b> kathukittom: rendu vishayam serndhu nadakkura chance. Trick: <b>ore joint probability-a rendu order-la</b> ezhudhuradhu.</p>
    <div class="fbox big">${T(R`P(A \cap B) = P(A \mid B)\,P(B) \qquad\text{and}\qquad P(A \cap B) = P(B \mid A)\,P(A)`)}</div>
    <div class="fbox big">${T(R`\Rightarrow\quad P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)},\qquad P(B) > 0`)}</div>
    <p>A = hypothesis h, B = evidence E-nu vechaa:</p>
    <div class="fbox big">${T(R`\underbrace{P(h \mid E)}_{\text{posterior}} = \frac{\overbrace{P(E \mid h)}^{\text{likelihood}}\ \overbrace{P(h)}^{\text{prior}}}{\underbrace{P(E)}_{\text{evidence}}}`)}</div>
    <table class="t"><tr><th>Order</th><th>Dengue numbers</th><th>Joint P(D ∩ +)</th></tr>
      <tr><td>P(+ | D) · P(D)</td><td>0.95 × 0.02</td><td><b>0.019</b></td></tr>
      <tr><td>P(D | +) · P(+)</td><td>0.2794 × 0.068</td><td><b>0.019</b></td></tr></table>
    <div class="remember">Bayes theorem pudhu iyarkai vidhi illa. Adhu multiplication rule-a <b>thalaikeezha</b> padikkuradhu: P(E | h) namakku theriyum (test epdi build pannanga), aana P(h | E) dhaan venum (patient-ku thevai).</div>`,
    derive: { title: 'Bayes\' theorem in five lines', steps: [
      ['Multiplication rule, conditioning on B:', R`P(A \cap B) = P(A \mid B)\,P(B)`],
      ['The same joint event, conditioning on A instead (A ∩ B = B ∩ A):', R`P(A \cap B) = P(B \mid A)\,P(A)`],
      ['Both right sides equal the same number, so they are equal:', R`P(A \mid B)\,P(B) = P(B \mid A)\,P(A)`],
      ['Divide both sides by P(B), allowed when P(B) > 0:', R`P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)}`],
      ['Rename A = hypothesis h, B = evidence E:', R`P(h \mid E) = \frac{P(E \mid h)\,P(h)}{P(E)}`]],
      tg: { title: 'Anju lines-la Bayes theorem', steps: [
        'Multiplication rule, B-a condition panni:',
        'Adhe joint event, A-a condition panni (A ∩ B = B ∩ A):',
        'Rendu right sides-um ore number, so equal:',
        'Rendu pakkamum P(B)-aal divide pannunga, P(B) > 0-na mattum mudiyum:',
        'A = hypothesis h, B = evidence E nu peru maathunga:'] } },
    help: { say: 'Write the chance of "dengue and positive" in two ways: start from dengue, or start from positive. The two ways must give the same 0.019. Solve that equation for the posterior.',
      formula: [[R`P(h \mid E) = \frac{P(E \mid h)P(h)}{P(E)}`, L2s('Bayes\' theorem', 'Bayes theorem')]],
      steps: [['Joint, starting from the disease.', R`P(D \cap +) = P(+ \mid D)P(D) = 0.95 \times 0.02 = 0.019`], ['Evidence (next slide shows how).', R`P(+) = 0.068`], ['Joint, starting from the result.', R`P(D \cap +) = P(D \mid +) \times 0.068`], ['Set equal and solve.', R`P(D \mid +) = \frac{0.019}{0.068} = 0.2794`]],
      answer: 'P(D | +) = 0.019 / 0.068 = 0.2794.',
      tg: { say: '"Dengue-um positive-um" chance-a rendu vazhiyila ezhudhunga: dengue-la start, illa positive-la start. Rendum ore 0.019 kudukkanum. Andha equation-a posterior-ku solve pannunga.',
        steps: ['Disease-la start panna joint.', 'Evidence (adutha slide epdi nu kaattum).', 'Result-la start panna joint.', 'Equal vechu solve pannunga.'],
        answer: 'P(D | +) = 0.019 / 0.068 = 0.2794.' } },
    check: { q: 'Why can we not use Bayes\' theorem when P(E) = 0?', opts: [['We would divide by zero: evidence that never happens cannot be conditioned on', 'Zero-aal divide aagum: nadakkave nadakkaadha evidence-a condition panna mudiyaadhu'], ['The prior would become 1', 'Prior 1 aagidum'], ['The likelihood would become negative', 'Likelihood negative aagum']], ans: 0,
      why: 'Step 4 divides by P(E). If E can never happen, "the chance of h given E" has no meaning, so the formula needs P(E) > 0.', hint: 'Look at the step where we divide.',
      tg: { q: 'P(E) = 0-na yen Bayes theorem use panna mudiyaadhu?', why: 'Step 4 P(E)-aal divide pannudhu. E nadakkave mudiyaadhu-na "E kuduthaa h-oda chance"-ku artham illa, so formula-ku P(E) > 0 venum.', hint: 'Divide pannura step-a paarunga.' } } },

  { k: 'New word', t: 'Prior × likelihood, then normalise: the posterior', b: `
    ${wordBox('Prior, likelihood, evidence, posterior', 'Start with how common each possibility is (prior). Multiply by how well each possibility explains what you saw (likelihood). The results do not add to 1, so divide each by their total (evidence). What you get is your new belief (posterior).', `${T(R`P(h_i \mid E) = \frac{P(E \mid h_i)P(h_i)}{\sum_j P(E \mid h_j)P(h_j)}`)}: the numerators are the "scores", the denominator makes them add to 1.`, 'A Bayesian classifier stores priors (class shares in the training data) and likelihoods (how features look in each class). To classify, it multiplies and normalises exactly like this.', { plain: 'Ovvoru possibility-um evlo common nu (prior) start pannunga. Ovvonnum neenga paathadha evlo nallaa explain pannudhu (likelihood)-aal multiply pannunga. Results 1-ku add aagaadhu, so ovvonnaiyum avanga total (evidence)-aal divide pannunga. Kidaikkuradhu unga pudhu nambikkai (posterior).', ml: 'Bayesian classifier priors (training data-la class pangu), likelihoods (ovvoru class-layum features epdi irukku) store pannum. Classify panna, idhe maadhiri multiply panni normalise pannum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> one bar per hypothesis (dengue, no dengue) for Arun. <b>Left:</b> the working. <b>Right:</b> every number and where it comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> Arun-ku ovvoru hypothesis-kkum oru bar (dengue, dengue illa). <b>Left:</b> working. <b>Right:</b> ovvoru number-um enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="update"></div>`,
    help: { say: 'The posterior is a fair share: each hypothesis gets the part of the evidence it produced. Dengue produced 0.019 of the 0.068 chance of a positive, so it gets 0.019 / 0.068 of our belief.',
      words: [['Unnormalised posterior', L2s('prior × likelihood, before dividing', 'divide panradhukku munnaadi prior × likelihood')], ['Normalise', L2s('divide by the total so that the values add to 1', 'values 1-ku add aaga total-aal divide')]],
      formula: [[R`\text{posterior} \propto \text{likelihood} \times \text{prior}`, L2s('"∝" means "proportional to": equal up to the same divisor', '"∝" na "proportional": ore divisor varaikkum equal')]],
      steps: [['Priors.', R`P(D) = 0.02,\ P(\neg D) = 0.98`], ['Likelihoods of a positive card.', R`P(+ \mid D) = 0.95,\ P(+ \mid \neg D) = 0.05`], ['Products (scores).', R`0.95 \times 0.02 = 0.019,\quad 0.05 \times 0.98 = 0.049`], ['Evidence = sum of the scores.', R`0.019 + 0.049 = 0.068`], ['Normalise.', R`P(D \mid +) = \tfrac{0.019}{0.068} = 0.2794,\ P(\neg D \mid +) = \tfrac{0.049}{0.068} = 0.7206`]],
      answer: 'Posteriors 0.2794 (dengue) and 0.7206 (no dengue); they add to 1.',
      tg: { say: 'Posterior oru nyaayamaana pangu: ovvoru hypothesis-um adhu undaakkuna evidence pangu-a edukkum. Positive-oda 0.068 chance-la dengue 0.019 undaakkudhu, so namma nambikkai-la 0.019 / 0.068 adhukku.',
        steps: ['Priors.', 'Positive card-oda likelihoods.', 'Products (scores).', 'Evidence = scores koottu.', 'Normalise.'],
        answer: 'Posteriors 0.2794 (dengue), 0.7206 (dengue illa); rendum serthu 1.' } },
    check: { q: 'After multiplying, the scores are 0.019 (dengue) and 0.049 (no dengue). What is P(no dengue | +)?', opts: ['0.049', '0.7206', '0.98'], ans: 1,
      why: 'Normalise: 0.049 / (0.019 + 0.049) = 0.049 / 0.068 = 0.7206. 0.049 is only the score; 0.98 is the prior.', hint: 'Divide the score by the sum of both scores.',
      tg: { q: 'Multiply pannadhukku appuram scores 0.019 (dengue), 0.049 (dengue illa). P(dengue illa | +) enna?', why: 'Normalise: 0.049 / (0.019 + 0.049) = 0.049 / 0.068 = 0.7206. 0.049 score mattum; 0.98 prior.', hint: 'Score-a rendu scores-oda koottu-aal divide pannunga.' } } },

  { k: 'Theory', t: 'The evidence P(E): add up every path (law of total probability)', b: `
    <p>The evidence is the denominator. We rarely know it directly; we build it from the hypotheses. If h<sub>1</sub>, …, h<sub>k</sub> are <b>mutually exclusive</b> (only one can be true) and <b>exhaustive</b> (one must be true):</p>
    <div class="fbox big">${T(R`P(E) = \sum_{i=1}^{k} P(E \mid h_i)\,P(h_i)`)}</div>
    <p>For two hypotheses (D and ¬D) and a positive test:</p>
    <div class="fbox">${T(R`P(+) = \underbrace{P(+ \mid D)P(D)}_{\text{true positives}} + \underbrace{P(+ \mid \neg D)P(\neg D)}_{\text{false positives}} = \text{sens}\cdot p + (1 - \text{spec})(1 - p)`)}</div>
    <table class="t"><tr><th>Place</th><th>p = P(D)</th><th>sens · p</th><th>(1 − spec)(1 − p)</th><th>P(+)</th></tr>
      <tr><td>School screening</td><td>0.02</td><td>0.019</td><td>0.049</td><td><b>0.068</b></td></tr>
      <tr><td>Fever camp</td><td>0.20</td><td>0.190</td><td>0.040</td><td><b>0.230</b></td></tr></table>
    <div class="remember">Look at the school row: the <b>false positives (0.049) are bigger than the true positives (0.019)</b>. That is why Arun's posterior is low. The evidence is also called the <b>normalising constant</b>: it is the same for every hypothesis and only makes the posteriors add to 1.</div>`,
    tb: `
    <p>Evidence dhaan denominator. Adha neradiyaa therinjukkuradhu romba kammi; hypotheses-la irundhu kattuvom. h<sub>1</sub>, …, h<sub>k</sub> <b>mutually exclusive</b> (onnu mattum dhaan unmai aaga mudiyum), <b>exhaustive</b> (edhaavadhu onnu unmai aaganum)-aa irundhaa:</p>
    <div class="fbox big">${T(R`P(E) = \sum_{i=1}^{k} P(E \mid h_i)\,P(h_i)`)}</div>
    <p>Rendu hypotheses (D, ¬D), positive test-ku:</p>
    <div class="fbox">${T(R`P(+) = \underbrace{P(+ \mid D)P(D)}_{\text{true positives}} + \underbrace{P(+ \mid \neg D)P(\neg D)}_{\text{false positives}} = \text{sens}\cdot p + (1 - \text{spec})(1 - p)`)}</div>
    <table class="t"><tr><th>Idam</th><th>p = P(D)</th><th>sens · p</th><th>(1 − spec)(1 − p)</th><th>P(+)</th></tr>
      <tr><td>School screening</td><td>0.02</td><td>0.019</td><td>0.049</td><td><b>0.068</b></td></tr>
      <tr><td>Fever camp</td><td>0.20</td><td>0.190</td><td>0.040</td><td><b>0.230</b></td></tr></table>
    <div class="remember">School row-a paarunga: <b>false positives (0.049) true positives (0.019)-a vida adhigam</b>. Adhanaala dhaan Arun-oda posterior kammi. Evidence-ku <b>normalising constant</b> nu innoru peru: ella hypothesis-kkum ore number, posteriors 1-ku add aaga mattum help pannum.</div>`,
    help: { say: 'A positive card can come from two places: a sick child who was caught, or a healthy child who was wrongly flagged. Add the chances of both paths to get the total chance of a positive.',
      words: [['Mutually exclusive', L2s('cannot both be true', 'rendum serndhu unmai aaga mudiyaadhu')], ['Exhaustive', L2s('together they cover every case', 'ellam serndhu ella case-ayum cover pannum')], ['Normalising constant', L2s('the common divisor that makes the posteriors sum to 1', 'posteriors 1-ku add aaga vekkura common divisor')]],
      steps: [['True-positive path (school).', R`0.95 \times 0.02 = 0.019`], ['False-positive path (school).', R`(1 - 0.95) \times 0.98 = 0.049`], ['Evidence (school).', R`P(+) = 0.068`], ['Fever camp paths.', R`0.95 \times 0.2 = 0.19,\ 0.05 \times 0.8 = 0.04`], ['Evidence (camp).', R`P(+) = 0.23`]],
      answer: 'P(+) = 0.068 at school and 0.23 at the fever camp.',
      tg: { say: 'Positive card rendu idathula irundhu varalaam: pidikkapatta sick kuzhandhai, illa thappaa flag aana healthy kuzhandhai. Rendu paths chance-ayum add panna positive-oda mottha chance.',
        steps: ['True-positive path (school).', 'False-positive path (school).', 'Evidence (school).', 'Fever camp paths.', 'Evidence (camp).'],
        answer: 'School-la P(+) = 0.068, fever camp-la 0.23.' } },
    check: { q: 'Prior P(D) = 0.10, sensitivity 0.95, specificity 0.95. What is P(+)?', opts: ['0.095', '0.14', '0.95'], ans: 1,
      why: 'P(+) = 0.95 × 0.10 + 0.05 × 0.90 = 0.095 + 0.045 = 0.14. 0.095 is only the true-positive path.', hint: 'Add both paths: sens × p and (1 − spec) × (1 − p).',
      tg: { q: 'Prior P(D) = 0.10, sensitivity 0.95, specificity 0.95. P(+) enna?', why: 'P(+) = 0.95 × 0.10 + 0.05 × 0.90 = 0.095 + 0.045 = 0.14. 0.095 true-positive path mattum.', hint: 'Rendu paths-ayum add pannunga: sens × p, (1 − spec) × (1 − p).' } } },

  { k: 'New words', t: 'Sensitivity, specificity, false positive rate, base rate', b: `
    <p>A medical test is described by two numbers that belong to the <b>test</b>, measured in a lab on people whose status is known:</p>
    ${TEST_TABLE(true)}
    <ul class="pts">
      <li><b>Sensitivity</b> (true positive rate) = P(+ | D): of 100 dengue patients, 95 get a positive card. High sensitivity → few missed cases.</li>
      <li><b>Specificity</b> (true negative rate) = P(− | ¬D): of 100 people without dengue, 95 get a negative card. High specificity → few false alarms.</li>
      <li><b>False positive rate</b> = 1 − specificity = 0.05; <b>false negative rate</b> = 1 − sensitivity = 0.05.</li>
      <li>The <b>base rate</b> P(D) belongs to the <b>group of people</b> being tested, not to the test.</li>
    </ul>
    <div class="remember">"95% accurate" hides everything. Here accuracy = 0.95 × P(D) + 0.95 × P(¬D) = 0.95 for <b>any</b> base rate, yet the posterior moves from 2% to 95% as the base rate changes. What the patient wants is <b>P(D | +)</b>, called the <b>positive predictive value (PPV)</b>; P(¬D | −) is the <b>negative predictive value (NPV)</b>.</div>`,
    tb: `
    <p>Oru medical test-a <b>test</b>-ukku sondhamaana rendu numbers describe pannum; status theriyum makkal mela lab-la measure pannuvaanga:</p>
    ${TEST_TABLE(false)}
    <ul class="pts">
      <li><b>Sensitivity</b> (true positive rate) = P(+ | D): 100 dengue patients-la 95 perukku positive card. Sensitivity adhigam → miss aagura cases kammi.</li>
      <li><b>Specificity</b> (true negative rate) = P(− | ¬D): dengue illaadha 100 per-la 95 perukku negative card. Specificity adhigam → false alarms kammi.</li>
      <li><b>False positive rate</b> = 1 − specificity = 0.05; <b>false negative rate</b> = 1 − sensitivity = 0.05.</li>
      <li><b>Base rate</b> P(D) test pannapadura <b>makkal group</b>-ku sondham, test-ku illa.</li>
    </ul>
    <div class="remember">"95% accurate" ellathaiyum maraikkum. Inga accuracy = 0.95 × P(D) + 0.95 × P(¬D) = <b>endha</b> base rate-kkum 0.95, aana base rate maara maara posterior 2%-la irundhu 95% varaikkum maarum. Patient-ku venum <b>P(D | +)</b>, adhukku <b>positive predictive value (PPV)</b> nu peru; P(¬D | −) = <b>negative predictive value (NPV)</b>.</div>`,
    help: { say: 'Sensitivity and specificity look at the test from the side of the truth (given D, given ¬D). The patient looks from the side of the result (given +). Bayes\' theorem turns one view into the other.',
      words: [['TP / FN', L2s('sick and caught / sick and missed', 'sick, pidichudhu / sick, miss aachu')], ['FP / TN', L2s('healthy but flagged / healthy and cleared', 'healthy, aana flag / healthy, clear')], ['PPV', L2s('P(D | +): chance a positive is real', 'P(D | +): positive nijamaa irukka chance')], ['NPV', L2s('P(¬D | −): chance a negative is real', 'P(¬D | −): negative nijamaa irukka chance')]],
      steps: [['False positive rate from specificity.', R`P(+ \mid \neg D) = 1 - 0.95 = 0.05`], ['False negative rate from sensitivity.', R`P(- \mid D) = 1 - 0.95 = 0.05`], ['Accuracy at base rate 0.02.', R`0.95 \times 0.02 + 0.95 \times 0.98 = 0.95`], ['PPV at base rate 0.02 (for comparison).', R`P(D \mid +) = 0.2794`], ['NPV at base rate 0.02.', R`P(\neg D \mid -) = \frac{0.95 \times 0.98}{0.95 \times 0.98 + 0.05 \times 0.02} = \frac{0.931}{0.932} = 0.9989`]],
      answer: 'FPR = FNR = 0.05; accuracy 0.95 at every base rate; at base rate 2% the PPV is 0.2794 but the NPV is 0.9989.',
      tg: { say: 'Sensitivity, specificity test-a unmai pakkam irundhu paakkum (D kuduthaa, ¬D kuduthaa). Patient result pakkam irundhu paappaanga (+ kuduthaa). Bayes theorem oru view-a innonnaa maathum.',
        steps: ['Specificity-la irundhu false positive rate.', 'Sensitivity-la irundhu false negative rate.', 'Base rate 0.02-la accuracy.', 'Base rate 0.02-la PPV (compare panna).', 'Base rate 0.02-la NPV.'],
        answer: 'FPR = FNR = 0.05; ella base rate-kkum accuracy 0.95; base rate 2%-la PPV 0.2794, aana NPV 0.9989.' } },
    check: { q: 'A test has specificity 0.98. What is its false positive rate P(+ | ¬D)?', opts: ['0.98', '0.02', '0.2'], ans: 1,
      why: 'Specificity is P(− | ¬D) = 0.98; among healthy people the card is either − or +, so P(+ | ¬D) = 1 − 0.98 = 0.02.', hint: 'Healthy people get either − or +. The two chances add to 1.',
      tg: { q: 'Oru test-oda specificity 0.98. Adhoda false positive rate P(+ | ¬D) enna?', why: 'Specificity = P(− | ¬D) = 0.98; healthy makkalukku card − illa +, so P(+ | ¬D) = 1 − 0.98 = 0.02.', hint: 'Healthy makkalukku − illa +. Rendu chances serthu 1.' } } },

  { k: 'Worked example', t: 'Natural frequencies: 10 000 children, one tree', b: `
    <p>${L2s('Probabilities with many decimals confuse everybody, doctors included. Turn them into <b>counts of people</b> (natural frequencies): imagine 10 000 children at the school screening and follow them down a tree.', 'Niraiya decimals irukura probabilities ellaraiyum kozhappum, doctors-ayum serthu. Avangala <b>makkal ennikkai</b>-aa maathunga (natural frequencies): school screening-la 10 000 kuzhandhaigal-a karpanai panni oru tree-la keezha follow pannunga.')}</p>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the tree grows one split at a time; the boxes of positive cards light up. <b>Left:</b> the working. <b>Right:</b> every count and how it was made.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> tree oru oru split-aa valarum; positive card boxes light aagum. <b>Left:</b> working. <b>Right:</b> ovvoru count-um epdi vandhuchu.')}</p>
    <div class="anim" data-anim="tree"></div>
    <div class="remember">${L2s('<b>Why is a 95% test only 28% here?</b> Only 200 children have dengue, so even catching 95% of them gives 190. But 9 800 are healthy, and 5% of a big number is 490 false alarms. Among the 680 positive cards, the false ones win: 490 against 190.', '<b>95% test inga yen 28% mattum?</b> 200 kuzhandhaigalukku mattum dengue, so 95% pidichaalum 190 dhaan. Aana 9 800 per healthy, periya number-oda 5% = 490 false alarms. 680 positive cards-la false-aanadhu jeyikkudhu: 490 vs 190.')}</div>`,
    help: { say: 'Natural frequencies are the same Bayes calculation done with people instead of decimals. Multiply down the branches, then compare the two kinds of positive cards.',
      words: [['Natural frequency', L2s('a count out of a fixed number of people (e.g. 190 of 10 000)', 'oru fixed makkal ennikkai-la count (e.g. 10 000-la 190)')], ['Branch', L2s('one split of the tree: dengue / no dengue, then + / −', 'tree-oda oru split: dengue / illa, appuram + / −')]],
      steps: [['Split by the base rate.', R`10000 \times 0.02 = 200 \text{ dengue},\ 9800 \text{ healthy}`], ['Dengue children who test +.', R`200 \times 0.95 = 190 \ (\text{and } 10 \text{ missed})`], ['Healthy children who test +.', R`9800 \times 0.05 = 490 \ (\text{and } 9310 \text{ cleared})`], ['All positive cards.', R`190 + 490 = 680`], ['Share with dengue.', R`P(D \mid +) = \tfrac{190}{680} = 0.2794`]],
      answer: '190 of the 680 positive cards are real: P(D | +) = 0.2794.',
      tg: { say: 'Natural frequencies = adhe Bayes kanakku, decimals-ku badhila makkal-oda. Branches vazhiyaa keezha multiply panni, rendu vidha positive cards-ayum compare pannunga.',
        steps: ['Base rate-aal split.', 'Positive aana dengue kuzhandhaigal.', 'Positive aana healthy kuzhandhaigal.', 'Ella positive cards.', 'Dengue irukura pangu.'],
        answer: '680 positive cards-la 190 dhaan nijam: P(D | +) = 0.2794.' } },
    check: { q: 'In the tree, how many of the 680 children with a positive card really have dengue?', opts: ['190', '490', '200'], ans: 0,
      why: '200 children have dengue and 95% of them test positive: 190. The other 490 positive cards come from healthy children.', hint: 'Follow the dengue branch, then its + branch.',
      tg: { q: 'Tree-la, positive card irukura 680 kuzhandhaigal-la evlo perukku nijamaave dengue?', why: '200 kuzhandhaigalukku dengue, avangala 95% positive: 190. Matha 490 positive cards healthy kuzhandhaigal-la irundhu.', hint: 'Dengue branch-a follow panni, adhoda + branch.' } } },

  { k: 'Base rate', t: 'The same test in different places: the base-rate effect', b: `
    <p>Keep the card fixed (sensitivity = specificity = 0.95) and change only <b>who</b> is tested:</p>
    ${placeTab(true)}
    <ul class="pts">
      <li>Below a base rate of <b>5%</b>, a single positive card is <b>more likely false than true</b> (posterior &lt; 0.5).</li>
      <li>The <b>break-even base rate</b>, where P(D | +) = 0.5, solves sens · p = (1 − spec)(1 − p): ${T(R`p^* = \frac{1 - \text{spec}}{\text{sens} + 1 - \text{spec}} = \frac{0.05}{1.00} = 0.05`)}.</li>
      <li>Ignoring the base rate and reading P(+ | D) = 0.95 as P(D | +) is the <b>base-rate fallacy</b> (also "confusion of the inverse").</li>
    </ul>
    <div class="remember"><b>Practical rule:</b> screen low-risk groups only with a very specific test, and confirm every positive with a second, independent test. In a high-risk group (fever camp) one positive is already strong evidence.</div>`,
    tb: `
    <p>Card-a maathaama vechu (sensitivity = specificity = 0.95), <b>yaarai</b> test pannrom nu mattum maathunga:</p>
    ${placeTab(false)}
    <ul class="pts">
      <li>Base rate <b>5%</b>-ku keezha, oru positive card <b>unmai-aa irukuradha vida false-aa irukka chance adhigam</b> (posterior &lt; 0.5).</li>
      <li><b>Break-even base rate</b> (P(D | +) = 0.5) sens · p = (1 − spec)(1 − p)-a solve pannum: ${T(R`p^* = \frac{1 - \text{spec}}{\text{sens} + 1 - \text{spec}} = \frac{0.05}{1.00} = 0.05`)}.</li>
      <li>Base rate-a vittuttu P(+ | D) = 0.95-a P(D | +)-aa padikkuradhu <b>base-rate fallacy</b> ("confusion of the inverse").</li>
    </ul>
    <div class="remember"><b>Practical rule:</b> low-risk groups-a romba specific test-oda mattum screen pannunga, ovvoru positive-ayum innoru independent test-aal confirm pannunga. High-risk group-la (fever camp) oru positive-e strong evidence.</div>`,
    help: { say: 'The rarer the disease in the group, the more the false alarms outnumber the real cases, and the lower the posterior. The test did not change; the people did.',
      words: [['Base-rate fallacy', L2s('ignoring the prior and trusting the likelihood alone', 'prior-a vittuttu likelihood-a mattum nambuvadhu')], ['Break-even base rate', L2s('the prior at which one positive gives exactly 0.5', 'oru positive sariyaa 0.5 kudukkura prior')]],
      formula: [[R`p^* = \frac{1 - \text{spec}}{\text{sens} + 1 - \text{spec}}`, L2s('posterior = 0.5 at this prior', 'indha prior-la posterior = 0.5')]],
      steps: [['Blood bank donors (p = 0.001).', R`\frac{0.95 \times 0.001}{0.95 \times 0.001 + 0.05 \times 0.999} = \frac{0.00095}{0.0509} = 0.0187`], ['City survey (p = 0.01).', R`\frac{0.0095}{0.0095 + 0.0495} = 0.1610`], ['Break-even (p = 0.05).', R`\frac{0.0475}{0.0475 + 0.0475} = 0.5`], ['Fever camp (p = 0.2).', R`\frac{0.19}{0.23} = 0.8261`], ['Doctor already suspects (p = 0.5).', R`\frac{0.475}{0.5} = 0.95 = \text{sens}`]],
      answer: 'Same card: 0.0187, 0.161, 0.5, 0.8261, 0.95 as the base rate goes 0.1%, 1%, 5%, 20%, 50%.',
      tg: { say: 'Group-la disease evlo rare-o, avlo false alarms real cases-a vida adhigam, posterior avlo kammi. Test maaravillai; makkal dhaan maarunaanga.',
        steps: ['Blood bank donors (p = 0.001).', 'City survey (p = 0.01).', 'Break-even (p = 0.05).', 'Fever camp (p = 0.2).', 'Doctor already sandhegam (p = 0.5).'],
        answer: 'Ore card: base rate 0.1%, 1%, 5%, 20%, 50%-ku 0.0187, 0.161, 0.5, 0.8261, 0.95.' } },
    check: { q: 'With prior 0.5 and a test with sensitivity 0.95 and specificity 0.95, what is P(D | +)?', opts: ['0.5', '0.95', '0.9025'], ans: 1,
      why: 'P(D | +) = 0.95 × 0.5 / (0.95 × 0.5 + 0.05 × 0.5) = 0.475 / 0.5 = 0.95. Only when the prior is 50–50 (and the test is symmetric) does the posterior equal the sensitivity.', hint: 'Both paths have the same prior 0.5, so it cancels.',
      tg: { q: 'Prior 0.5, sensitivity 0.95, specificity 0.95 test-ku P(D | +) enna?', why: 'P(D | +) = 0.95 × 0.5 / (0.95 × 0.5 + 0.05 × 0.5) = 0.475 / 0.5 = 0.95. Prior 50–50 (symmetric test)-aa irundhaa mattum dhaan posterior = sensitivity.', hint: 'Rendu paths-kkum ore prior 0.5, so cancel aagum.' } } },

  { k: 'Updating', t: 'A second test: the posterior becomes the new prior', b: `
    <p>Arun's first card gave 0.2794. Kavya repeats the test with a <b>different kit</b> (so its errors are independent of the first, given his true status). Bayes is used again, with <b>0.2794 as the prior</b>:</p>
    <div class="fbox">${T(R`P(D \mid +, +) = \frac{0.95 \times 0.2794}{0.95 \times 0.2794 + 0.05 \times 0.7206} = \frac{0.2654}{0.3015} = 0.8805`)}</div>
    <table class="t"><tr><th>Step</th><th>Result</th><th>Prior used</th><th>Likelihoods (D, ¬D)</th><th>Posterior</th></tr>
      <tr><td>0</td><td>—</td><td>—</td><td>—</td><td>0.02 (base rate)</td></tr>
      <tr><td>1</td><td>+</td><td>0.0200</td><td>0.95, 0.05</td><td><b>0.2794</b></td></tr>
      <tr><td>2</td><td>+</td><td>0.2794</td><td>0.95, 0.05</td><td><b>0.8805</b></td></tr>
      <tr><td>3</td><td>+</td><td>0.8805</td><td>0.95, 0.05</td><td><b>0.9929</b></td></tr>
      <tr><td>3′</td><td>− (instead)</td><td>0.8805</td><td>0.05, 0.95</td><td><b>0.2794</b></td></tr></table>
    <ul class="pts">
      <li>For a <b>negative</b> card the likelihoods change: P(− | D) = 1 − sens = 0.05 and P(− | ¬D) = spec = 0.95.</li>
      <li>Doing the two tests one after the other gives the same answer as using both at once: ${T(R`P(D \mid +,+) = \frac{0.95^2 \times 0.02}{0.95^2 \times 0.02 + 0.05^2 \times 0.98} = 0.8805`)}.</li>
      <li>This only works if the tests are <b>conditionally independent given the true status</b>. Repeating the same faulty card on the same blood sample is not new evidence.</li>
    </ul>`,
    tb: `
    <p>Arun-oda first card 0.2794 kuduthudhu. Kavya <b>vera kit</b>-oda test-a thirumba panraanga (so avanoda unmaiyaana status kuduthaa, adhoda errors first-oda independent). Bayes-a thirumba use pannrom, <b>0.2794-a prior</b>-aa vechu:</p>
    <div class="fbox">${T(R`P(D \mid +, +) = \frac{0.95 \times 0.2794}{0.95 \times 0.2794 + 0.05 \times 0.7206} = \frac{0.2654}{0.3015} = 0.8805`)}</div>
    <table class="t"><tr><th>Step</th><th>Result</th><th>Use panna prior</th><th>Likelihoods (D, ¬D)</th><th>Posterior</th></tr>
      <tr><td>0</td><td>—</td><td>—</td><td>—</td><td>0.02 (base rate)</td></tr>
      <tr><td>1</td><td>+</td><td>0.0200</td><td>0.95, 0.05</td><td><b>0.2794</b></td></tr>
      <tr><td>2</td><td>+</td><td>0.2794</td><td>0.95, 0.05</td><td><b>0.8805</b></td></tr>
      <tr><td>3</td><td>+</td><td>0.8805</td><td>0.95, 0.05</td><td><b>0.9929</b></td></tr>
      <tr><td>3′</td><td>− (badhilaa)</td><td>0.8805</td><td>0.05, 0.95</td><td><b>0.2794</b></td></tr></table>
    <ul class="pts">
      <li><b>Negative</b> card-ku likelihoods maarum: P(− | D) = 1 − sens = 0.05, P(− | ¬D) = spec = 0.95.</li>
      <li>Rendu tests-ayum onnukkappuram onnaa pannaalum, rendaiyum ore neraththula use pannaalum ore answer: ${T(R`P(D \mid +,+) = \frac{0.95^2 \times 0.02}{0.95^2 \times 0.02 + 0.05^2 \times 0.98} = 0.8805`)}.</li>
      <li>Tests <b>unmaiyaana status kuduthaa conditionally independent</b>-aa irundhaa mattum idhu work aagum. Ore blood sample-la ore faulty card-a thirumba pannuradhu pudhu evidence illa.</li>
    </ul>`,
    help: { say: 'Bayes is a loop: belief in, evidence, belief out. Yesterday\'s posterior is today\'s prior. Two positives push the belief up fast; a positive followed by a negative brings it back.',
      words: [['Sequential update', L2s('apply Bayes once per new piece of evidence, feeding the posterior back as the prior', 'ovvoru pudhu evidence-kkum oru thadava Bayes, posterior-a prior-aa thirumba kudu')], ['Conditionally independent', L2s('once we know D or ¬D, one result tells nothing more about the other', 'D illa ¬D therinjaa, oru result innonna pathi edhuvum sollaadhu')]],
      steps: [['Test 1 (+) from prior 0.02.', R`\tfrac{0.019}{0.068} = 0.2794`], ['Test 2 (+): new prior 0.2794.', R`\tfrac{0.95 \times 0.2794}{0.95 \times 0.2794 + 0.05 \times 0.7206} = \tfrac{0.2654}{0.3015} = 0.8805`], ['Test 3 (+): new prior 0.8805.', R`\tfrac{0.95 \times 0.8805}{0.95 \times 0.8805 + 0.05 \times 0.1195} = 0.9929`], ['If test 3 were (−) instead.', R`\tfrac{0.05 \times 0.8805}{0.05 \times 0.8805 + 0.95 \times 0.1195} = 0.2794`], ['Both positives at once (check).', R`\tfrac{0.9025 \times 0.02}{0.9025 \times 0.02 + 0.0025 \times 0.98} = 0.8805`]],
      answer: '0.02 → 0.2794 → 0.8805 → 0.9929 for three positives; a negative after two positives goes back to 0.2794.',
      tg: { say: 'Bayes oru loop: nambikkai ulla, evidence, nambikkai veliya. Nethu posterior indha prior. Rendu positives nambikkai-a vegamaa mela thallum; positive appuram negative thirumba kondu varum.',
        steps: ['Test 1 (+), prior 0.02.', 'Test 2 (+): pudhu prior 0.2794.', 'Test 3 (+): pudhu prior 0.8805.', 'Test 3 (−)-aa irundhaa.', 'Rendu positives-um ore neraththula (check).'],
        answer: 'Moonu positives-ku 0.02 → 0.2794 → 0.8805 → 0.9929; rendu positives-ku appuram negative vandhaa thirumba 0.2794.' } },
    check: { q: 'After the first positive Arun is at 0.2794. What prior do we use for the second test?', opts: ['0.02, the base rate', '0.2794, the last posterior', '0.95, the sensitivity'], ans: 1,
      why: 'The second test is new evidence about the same child, whose current belief is 0.2794. Using 0.02 again would throw away the first card.', hint: 'Today\'s posterior is tomorrow\'s prior.',
      tg: { q: 'First positive-ku appuram Arun 0.2794-la irukkaan. Second test-ku endha prior?', why: 'Second test adhe kuzhandhai pathi pudhu evidence; ippo nambikkai 0.2794. Thirumba 0.02 use panna first card-a thookki pottadhu maadhiri.', hint: 'Indha posterior adutha prior.' } } },

  { k: 'Odds form', t: 'Bayes with odds: multiply by the likelihood ratio', b: `
    <p><b>Odds</b> compare "for" against "against": ${T(R`O = \frac{p}{1 - p}`)}. A prior of 0.02 is odds 0.02 / 0.98 = 0.0204 ("1 to 49"). Divide Bayes for D by Bayes for ¬D: the evidence P(E) cancels.</p>
    <div class="fbox big">${T(R`\underbrace{\frac{P(D \mid E)}{P(\neg D \mid E)}}_{\text{posterior odds}} = \underbrace{\frac{P(D)}{P(\neg D)}}_{\text{prior odds}} \times \underbrace{\frac{P(E \mid D)}{P(E \mid \neg D)}}_{\text{likelihood ratio } LR}`)}</div>
    <table class="t"><tr><th>Quantity</th><th>Formula</th><th>Dengue card</th></tr>
      <tr><td>LR of a positive</td><td>${T(R`LR_+ = \frac{\text{sens}}{1 - \text{spec}}`)}</td><td>0.95 / 0.05 = <b>19</b></td></tr>
      <tr><td>LR of a negative</td><td>${T(R`LR_- = \frac{1 - \text{sens}}{\text{spec}}`)}</td><td>0.05 / 0.95 = <b>0.0526</b></td></tr>
      <tr><td>Arun, one +</td><td>0.0204 × 19</td><td>odds 0.3878 → p = 0.3878 / 1.3878 = <b>0.2794</b></td></tr>
      <tr><td>Arun, two +</td><td>0.0204 × 19 × 19</td><td>odds 7.367 → p = <b>0.8805</b></td></tr></table>
    <div class="remember">Back from odds to probability: ${T(R`p = \frac{O}{1 + O}`)}. LR &gt; 1 pushes belief up, LR &lt; 1 pushes it down, LR = 1 is useless evidence. Doctors like the odds form because each test is a single multiplier.</div>`,
    tb: `
    <p><b>Odds</b> "for"-a "against"-oda compare pannum: ${T(R`O = \frac{p}{1 - p}`)}. Prior 0.02 = odds 0.02 / 0.98 = 0.0204 ("1-ku 49"). D-ku Bayes-a ¬D-ku Bayes-aal divide pannunga: evidence P(E) cancel aagum.</p>
    <div class="fbox big">${T(R`\underbrace{\frac{P(D \mid E)}{P(\neg D \mid E)}}_{\text{posterior odds}} = \underbrace{\frac{P(D)}{P(\neg D)}}_{\text{prior odds}} \times \underbrace{\frac{P(E \mid D)}{P(E \mid \neg D)}}_{\text{likelihood ratio } LR}`)}</div>
    <table class="t"><tr><th>Quantity</th><th>Formula</th><th>Dengue card</th></tr>
      <tr><td>Positive-oda LR</td><td>${T(R`LR_+ = \frac{\text{sens}}{1 - \text{spec}}`)}</td><td>0.95 / 0.05 = <b>19</b></td></tr>
      <tr><td>Negative-oda LR</td><td>${T(R`LR_- = \frac{1 - \text{sens}}{\text{spec}}`)}</td><td>0.05 / 0.95 = <b>0.0526</b></td></tr>
      <tr><td>Arun, oru +</td><td>0.0204 × 19</td><td>odds 0.3878 → p = 0.3878 / 1.3878 = <b>0.2794</b></td></tr>
      <tr><td>Arun, rendu +</td><td>0.0204 × 19 × 19</td><td>odds 7.367 → p = <b>0.8805</b></td></tr></table>
    <div class="remember">Odds-la irundhu probability-ku thirumba: ${T(R`p = \frac{O}{1 + O}`)}. LR &gt; 1 nambikkai-a mela thallum, LR &lt; 1 keezha thallum, LR = 1 useless evidence. Ovvoru test-um oru single multiplier-nu irukuradhaala doctors odds form-a virumbuvaanga.</div>`,
    help: { say: 'In odds form Bayes is just one multiplication: prior odds times the likelihood ratio. The awkward denominator disappears because it is the same for D and ¬D.',
      words: [['Odds', L2s('p ÷ (1 − p): chance for ÷ chance against', 'p ÷ (1 − p): sadhagamaana chance ÷ edhiraana chance')], ['Likelihood ratio', L2s('how many times more likely the evidence is under D than under ¬D', 'D-la evidence ¬D-a vida evlo madangu likely')]],
      formula: [[R`O_{\text{post}} = O_{\text{prior}} \times LR`, L2s('Bayes in odds form', 'Odds form-la Bayes')]],
      steps: [['Prior odds.', R`\frac{0.02}{0.98} = 0.0204`], ['Likelihood ratio of a positive card.', R`\frac{0.95}{0.05} = 19`], ['Posterior odds.', R`0.0204 \times 19 = 0.3878`], ['Back to probability.', R`\frac{0.3878}{1.3878} = 0.2794`], ['Second positive: one more factor 19.', R`0.3878 \times 19 = 7.367 \Rightarrow \frac{7.367}{8.367} = 0.8805`]],
      answer: 'Prior odds 0.0204 × LR 19 = 0.3878 → 0.2794; × 19 again → 7.367 → 0.8805.',
      tg: { say: 'Odds form-la Bayes oru multiplication mattum: prior odds × likelihood ratio. Kashtamaana denominator D-kkum ¬D-kkum ore number, so kaanaama poidum.',
        steps: ['Prior odds.', 'Positive card-oda likelihood ratio.', 'Posterior odds.', 'Probability-ku thirumba.', 'Second positive: innoru 19 factor.'],
        answer: 'Prior odds 0.0204 × LR 19 = 0.3878 → 0.2794; thirumba × 19 → 7.367 → 0.8805.' } },
    check: { q: 'Prior probability 0.20 (odds 0.25). A test result has LR = 4. What is the posterior probability?', opts: ['0.80', '0.50', '1.00'], ans: 1,
      why: 'Posterior odds = 0.25 × 4 = 1; probability = 1 / (1 + 1) = 0.5. Multiplying the probability 0.2 by 4 (= 0.8) is the mistake to avoid: LR multiplies odds, not probabilities.', hint: 'Multiply the odds, then convert with p = O / (1 + O).',
      tg: { q: 'Prior probability 0.20 (odds 0.25). Oru test result-oda LR = 4. Posterior probability enna?', why: 'Posterior odds = 0.25 × 4 = 1; probability = 1 / (1 + 1) = 0.5. Probability 0.2-a 4-aal multiply (= 0.8) pannuradhu thappu: LR odds-a multiply pannum, probabilities-a illa.', hint: 'Odds-a multiply panni, p = O / (1 + O)-aal maathunga.' } } },

  { k: 'Many classes', t: 'Bayes with several classes: choose the largest P(c) · P(x | c)', b: `
    <p>At the fever camp a patient can have <b>Viral fever, Dengue or Typhoid</b> (we treat these as the only, non-overlapping causes). The evidence x = "platelet count is low". Bayes for every class c:</p>
    <div class="fbox">${T(R`P(c \mid x) = \frac{P(x \mid c)\,P(c)}{\sum_{c'} P(x \mid c')\,P(c')}`)}</div>
    ${feverTab('plt', true)}
    <ul class="pts">
      <li>The denominator P(x) = 0.26 is the <b>same for every class</b>. To pick the best class we only compare the numerators: ${T(R`\hat c = \arg\max_c P(c)\,P(x \mid c)`)}.</li>
      <li>We divide by P(x) only when we need real probabilities (for example to say "61.5% dengue").</li>
      <li>Viral fever is the most common (prior 0.70), but low platelets are rare in viral fever (0.10), so Dengue wins.</li>
    </ul>`,
    tb: `
    <p>Fever camp-la oru patient-ku <b>Viral fever, Dengue, illa Typhoid</b> irukkalaam (idhu mattum dhaan causes, overlap illa nu edukkurom). Evidence x = "platelet count kammi". Ovvoru class c-kkum Bayes:</p>
    <div class="fbox">${T(R`P(c \mid x) = \frac{P(x \mid c)\,P(c)}{\sum_{c'} P(x \mid c')\,P(c')}`)}</div>
    ${feverTab('plt', false)}
    <ul class="pts">
      <li>Denominator P(x) = 0.26 <b>ella class-kkum ore number</b>. Best class choose panna numerators-a mattum compare pannaa podhum: ${T(R`\hat c = \arg\max_c P(c)\,P(x \mid c)`)}.</li>
      <li>Unmaiyaana probabilities venum-na mattum (e.g. "61.5% dengue" nu solla) P(x)-aal divide pannrom.</li>
      <li>Viral fever dhaan romba common (prior 0.70), aana viral fever-la low platelets rare (0.10), so Dengue jeyikkudhu.</li>
    </ul>`,
    help: { say: 'With many classes Bayes is the same: score every class by prior × likelihood, add the scores for the evidence, divide. The class with the biggest score is the answer, whether you divide or not.',
      words: [['argmax', L2s('the input that gives the largest value (here: the class)', 'periya value kudukkura input (inga: class)')], ['Score', L2s('P(c) · P(x | c), the numerator of Bayes', 'P(c) · P(x | c), Bayes-oda numerator')]],
      steps: [['Scores.', R`0.7 \times 0.1 = 0.07,\quad 0.2 \times 0.8 = 0.16,\quad 0.1 \times 0.3 = 0.03`], ['Evidence.', R`P(x) = 0.07 + 0.16 + 0.03 = 0.26`], ['Posteriors.', R`\tfrac{0.07}{0.26} = 0.2692,\ \tfrac{0.16}{0.26} = 0.6154,\ \tfrac{0.03}{0.26} = 0.1154`], ['Check they add to 1.', R`0.2692 + 0.6154 + 0.1154 = 1`], ['Decision.', R`\hat c = \text{Dengue}`]],
      answer: 'P(Dengue | low platelets) = 0.6154, the largest, so the predicted class is Dengue.',
      tg: { say: 'Niraiya classes-kkum Bayes adhe dhaan: ovvoru class-ayum prior × likelihood-aal score pannunga, evidence-ku scores add pannunga, divide pannunga. Periya score irukura class dhaan answer, divide pannaalum pannaattiyum.',
        steps: ['Scores.', 'Evidence.', 'Posteriors.', '1-ku add aagudhaa nu check.', 'Decision.'],
        answer: 'P(Dengue | low platelets) = 0.6154, adhu dhaan periyadhu, so predicted class Dengue.' } },
    check: { q: 'To choose the most probable class, why may we skip dividing by P(x)?', opts: [['P(x) is the same for every class, so it does not change which score is largest', 'P(x) ella class-kkum ore number, so endha score periyadhu nu maathaadhu'], ['P(x) is always 1', 'P(x) eppovum 1'], ['P(x) is the prior of the best class', 'P(x) best class-oda prior']], ans: 0,
      why: 'Dividing every score by the same positive number keeps their order. 0.16 > 0.07 > 0.03 and 0.6154 > 0.2692 > 0.1154 have the same winner.', hint: 'Does dividing all numbers by 0.26 change which one is biggest?',
      tg: { q: 'Most probable class choose panna, P(x)-aal divide pannaama yen vidalaam?', why: 'Ella scores-ayum ore positive number-aal divide panna order maaradhu. 0.16 > 0.07 > 0.03-kkum 0.6154 > 0.2692 > 0.1154-kkum ore winner.', hint: 'Ella numbers-ayum 0.26-aal divide panna endha periyadhu nu maarumaa?' } } },

  { k: 'MAP and ML', t: 'MAP and maximum likelihood hypotheses (Mitchell, Chapter 6)', b: `
    <p>Mitchell writes learning as choosing a hypothesis h from a space H after seeing training data D:</p>
    <div class="fbox">${T(R`h_{MAP} = \arg\max_{h \in H} P(h \mid D) = \arg\max_{h \in H} \frac{P(D \mid h)\,P(h)}{P(D)} = \arg\max_{h \in H} P(D \mid h)\,P(h)`)}</div>
    <div class="fbox">${T(R`h_{ML} = \arg\max_{h \in H} P(D \mid h) \qquad (\text{MAP} = \text{ML when every } P(h) \text{ is equal})`)}</div>
    <p><b>Mitchell's cancer example:</b> P(cancer) = 0.008, P(+ | cancer) = 0.98, P(+ | ¬cancer) = 0.03. A patient tests +.</p>
    <table class="t"><tr><th>h</th><th>P(+ | h) P(h)</th><th>Posterior</th></tr>
      <tr><td>cancer</td><td>0.98 × 0.008 = <b>0.0078</b></td><td>0.0078 / 0.0376 = 0.21</td></tr>
      <tr><td>¬cancer</td><td>0.03 × 0.992 = <b>0.0298</b></td><td>0.0298 / 0.0376 = 0.79</td></tr></table>
    <p>h<sub>MAP</sub> = ¬cancer (0.0298 &gt; 0.0078), but h<sub>ML</sub> = cancer (0.98 &gt; 0.03). <b>Fever camp, evidence "joint pain":</b></p>
    ${feverTab('jp', true)}
    <div class="remember">ML trusts the evidence alone; MAP also respects how common each hypothesis is. They disagree when the prior is very uneven. With a uniform prior (every class equally likely) they always agree.</div>`,
    tb: `
    <p>Mitchell learning-a, training data D-a paathadhukku appuram space H-la irundhu oru hypothesis h-a choose pannuradhaa ezhudhuraar:</p>
    <div class="fbox">${T(R`h_{MAP} = \arg\max_{h \in H} P(h \mid D) = \arg\max_{h \in H} \frac{P(D \mid h)\,P(h)}{P(D)} = \arg\max_{h \in H} P(D \mid h)\,P(h)`)}</div>
    <div class="fbox">${T(R`h_{ML} = \arg\max_{h \in H} P(D \mid h) \qquad (\text{MAP} = \text{ML when every } P(h) \text{ is equal})`)}</div>
    <p><b>Mitchell-oda cancer example:</b> P(cancer) = 0.008, P(+ | cancer) = 0.98, P(+ | ¬cancer) = 0.03. Oru patient-ku +.</p>
    <table class="t"><tr><th>h</th><th>P(+ | h) P(h)</th><th>Posterior</th></tr>
      <tr><td>cancer</td><td>0.98 × 0.008 = <b>0.0078</b></td><td>0.0078 / 0.0376 = 0.21</td></tr>
      <tr><td>¬cancer</td><td>0.03 × 0.992 = <b>0.0298</b></td><td>0.0298 / 0.0376 = 0.79</td></tr></table>
    <p>h<sub>MAP</sub> = ¬cancer (0.0298 &gt; 0.0078), aana h<sub>ML</sub> = cancer (0.98 &gt; 0.03). <b>Fever camp, evidence "joint pain":</b></p>
    ${feverTab('jp', false)}
    <div class="remember">ML evidence-a mattum nambum; MAP ovvoru hypothesis-um evlo common nu-um mathikkum. Prior romba uneven-aa irundhaa rendum vera vera answer kudukkum. Uniform prior-la (ella class-um same chance) eppovum ore answer.</div>`,
    help: { say: 'MAP asks "which hypothesis is most probable now?" ML asks "which hypothesis makes the data most likely?" The only difference is the prior.',
      words: [['MAP', L2s('maximum a posteriori: largest P(D | h) P(h)', 'maximum a posteriori: periya P(D | h) P(h)')], ['ML', L2s('maximum likelihood: largest P(D | h)', 'maximum likelihood: periya P(D | h)')], ['Uniform prior', L2s('every hypothesis has the same prior', 'ella hypothesis-kkum ore prior')]],
      steps: [['Cancer scores.', R`0.98 \times 0.008 = 0.00784,\quad 0.03 \times 0.992 = 0.02976`], ['MAP and ML for cancer.', R`h_{MAP} = \neg\text{cancer},\quad h_{ML} = \text{cancer}`], ['Exact posterior of cancer.', R`\tfrac{0.00784}{0.00784 + 0.02976} = \tfrac{0.00784}{0.0376} = 0.2085`], ['Fever, joint pain: scores.', R`0.7 \times 0.3 = 0.21,\ 0.2 \times 0.9 = 0.18,\ 0.1 \times 0.2 = 0.02`], ['Fever decisions.', R`h_{MAP} = \text{Viral}\ (0.5122),\quad h_{ML} = \text{Dengue}\ (0.9)`]],
      answer: 'Cancer: MAP = ¬cancer, ML = cancer, P(cancer | +) = 0.2085. Joint pain: MAP = Viral, ML = Dengue.',
      tg: { say: 'MAP "ippo endha hypothesis romba probable?" nu kekkum. ML "endha hypothesis data-va romba likely aakkudhu?" nu kekkum. Vithyaasam prior mattum dhaan.',
        steps: ['Cancer scores.', 'Cancer-ku MAP, ML.', 'Cancer-oda exact posterior.', 'Fever, joint pain: scores.', 'Fever decisions.'],
        answer: 'Cancer: MAP = ¬cancer, ML = cancer, P(cancer | +) = 0.2085. Joint pain: MAP = Viral, ML = Dengue.' } },
    check: { q: 'When are h<sub>MAP</sub> and h<sub>ML</sub> guaranteed to be the same?', opts: [['When every hypothesis has the same prior', 'Ella hypothesis-kkum ore prior irundhaa'], ['When the evidence is positive', 'Evidence positive-aa irundhaa'], ['Never', 'Eppovum illa']], ans: 0,
      why: 'If P(h) is the same constant for all h, then argmax P(D | h) P(h) = argmax P(D | h): the prior does not change the order.', hint: 'MAP = ML × prior. When does multiplying by the prior not change the winner?',
      tg: { q: 'h_MAP-um h_ML-um eppo kandippaa ore answer?', why: 'Ella h-kkum P(h) ore constant-na, argmax P(D | h) P(h) = argmax P(D | h): prior order-a maathaadhu.', hint: 'MAP = ML × prior. Prior-aal multiply pannaalum winner maaraadha case edhu?' } } },

  { k: 'Bridge to ensembles', t: 'The Bayes optimal classifier: let every hypothesis vote', b: `
    <p>MAP picks <b>one</b> hypothesis and uses its prediction. Mitchell asks a better question: <b>what is the most probable classification</b> of a new example? Every hypothesis votes, weighted by its posterior:</p>
    <div class="fbox big">${T(R`\arg\max_{v \in V} \sum_{h \in H} P(v \mid h)\,P(h \mid D)`)}</div>
    <table class="t"><tr><th>Hypothesis</th><th>P(h | D)</th><th>Predicts for x</th><th>Vote for +</th><th>Vote for −</th></tr>
      <tr><td>h<sub>1</sub></td><td>0.4</td><td>+</td><td>0.4</td><td>0</td></tr>
      <tr><td>h<sub>2</sub></td><td>0.3</td><td>−</td><td>0</td><td>0.3</td></tr>
      <tr><td>h<sub>3</sub></td><td>0.3</td><td>−</td><td>0</td><td>0.3</td></tr>
      <tr><td colspan="3"><b>Total</b></td><td><b>0.4</b></td><td><b>0.6</b></td></tr></table>
    <p>h<sub>MAP</sub> = h<sub>1</sub> says <b>+</b>, but the Bayes optimal classifier says <b>−</b> (0.6 &gt; 0.4). No other method that uses the same hypothesis space and the same prior can do better on average.</p>
    <div class="remember"><b>Why this matters for Unit III:</b> the Bayes optimal classifier is a <b>weighted vote of many models</b>. It is too costly to run exactly (H is huge), so practical methods approximate it: <b>bagging</b> and <b>random forests</b> average many trees (Topics 26–27), <b>boosting</b> gives better models larger weights (Topics 28–30), <b>stacking</b> learns the weights (Topic 31). Topic 25 explains why such votes beat single models.</div>`,
    tb: `
    <p>MAP <b>oru</b> hypothesis-a choose panni adhoda prediction-a use pannum. Mitchell oru better question kekkuraar: pudhu example-ku <b>romba probable classification enna</b>? Ovvoru hypothesis-um vote pannum, adhoda posterior-aal weight panni:</p>
    <div class="fbox big">${T(R`\arg\max_{v \in V} \sum_{h \in H} P(v \mid h)\,P(h \mid D)`)}</div>
    <table class="t"><tr><th>Hypothesis</th><th>P(h | D)</th><th>x-ku predict</th><th>+ vote</th><th>− vote</th></tr>
      <tr><td>h<sub>1</sub></td><td>0.4</td><td>+</td><td>0.4</td><td>0</td></tr>
      <tr><td>h<sub>2</sub></td><td>0.3</td><td>−</td><td>0</td><td>0.3</td></tr>
      <tr><td>h<sub>3</sub></td><td>0.3</td><td>−</td><td>0</td><td>0.3</td></tr>
      <tr><td colspan="3"><b>Mottham</b></td><td><b>0.4</b></td><td><b>0.6</b></td></tr></table>
    <p>h<sub>MAP</sub> = h<sub>1</sub> <b>+</b> sollum, aana Bayes optimal classifier <b>−</b> sollum (0.6 &gt; 0.4). Ore hypothesis space, ore prior use pannura vera endha method-um average-la idha vida nallaa panna mudiyaadhu.</p>
    <div class="remember"><b>Unit III-ku yen mukkiyam:</b> Bayes optimal classifier = <b>niraiya models-oda weighted vote</b>. Exact-aa run panna romba cost (H romba periyadhu), so practical methods adha approximate pannum: <b>bagging</b>, <b>random forests</b> niraiya trees-a average pannum (Topics 26–27), <b>boosting</b> nalla models-ku adhiga weight kudukkum (Topics 28–30), <b>stacking</b> weights-a kathukkum (Topic 31). Indha maadhiri votes single model-a yen jeyikkudhu nu Topic 25 sollum.</div>`,
    help: { say: 'Instead of trusting only the single most probable model, ask every model and weight its answer by how much we believe in it. The class with the largest total weight wins.',
      words: [['Bayes optimal classifier', L2s('weighted vote of all hypotheses, weights = posteriors', 'ella hypotheses-oda weighted vote, weights = posteriors')], ['Ensemble', L2s('a group of models whose predictions are combined', 'predictions serkkapadura models group')]],
      formula: [[R`P(v \mid D) = \sum_{h} P(v \mid h)\,P(h \mid D)`, L2s('total probability over hypotheses', 'hypotheses mela total probability')]],
      steps: [['Each hypothesis predicts with certainty here: P(v | h) is 1 or 0.', R`P(+ \mid h_1) = 1,\ P(+ \mid h_2) = P(+ \mid h_3) = 0`], ['Weight for +.', R`P(+ \mid D) = 1(0.4) + 0(0.3) + 0(0.3) = 0.4`], ['Weight for −.', R`P(- \mid D) = 0(0.4) + 1(0.3) + 1(0.3) = 0.6`], ['Decision.', R`\arg\max = -\ (\text{while } h_{MAP} = h_1 \text{ says } +)`]],
      answer: 'P(+ | D) = 0.4, P(− | D) = 0.6: the Bayes optimal classification is −.',
      tg: { say: 'Romba probable-aana ore model-a mattum nambaama, ovvoru model-kittayum kelunga, adhu mela namakku irukura nambikkai-aal adhoda answer-a weight pannunga. Periya mottha weight irukura class jeyikkum.',
        steps: ['Inga ovvoru hypothesis-um certain-aa predict pannudhu: P(v | h) = 1 illa 0.', '+-ku weight.', '−-ku weight.', 'Decision.'],
        answer: 'P(+ | D) = 0.4, P(− | D) = 0.6: Bayes optimal classification −.' } },
    check: { q: 'Posteriors: h1 = 0.45 (says +), h2 = 0.35 (says −), h3 = 0.20 (says −). What does the Bayes optimal classifier output?', opts: [['+, because h1 is the MAP hypothesis', '+, yenna h1 dhaan MAP hypothesis'], ['−, because − gets 0.35 + 0.20 = 0.55', '−, yenna −-ku 0.35 + 0.20 = 0.55'], ['It cannot decide', 'Mudivu panna mudiyaadhu']], ans: 1,
      why: '+ gets weight 0.45 and − gets 0.35 + 0.20 = 0.55, so the weighted vote says −, even though the single most probable hypothesis h1 says +.', hint: 'Add the posteriors of the hypotheses that say −.',
      tg: { q: 'Posteriors: h1 = 0.45 (+ sollum), h2 = 0.35 (− sollum), h3 = 0.20 (− sollum). Bayes optimal classifier enna output kudukkum?', why: '+-ku weight 0.45, −-ku 0.35 + 0.20 = 0.55, so romba probable-aana h1 + sonnaalum weighted vote − sollum.', hint: '− sollura hypotheses-oda posteriors-a add pannunga.' } } },

  { k: 'Bayes in ML', t: 'Bayes in machine learning: spam SMS, diagnosis, and a preview of Naive Bayes', b: `
    <p><b>Spam SMS.</b> In a phone's message log 30% of SMS are spam. The word "FREE" appears in 60% of spam and in 2% of normal (ham) messages. A new SMS contains "FREE":</p>
    <div class="fbox">${T(R`P(\text{spam} \mid \text{FREE}) = \frac{0.60 \times 0.30}{0.60 \times 0.30 + 0.02 \times 0.70} = \frac{0.18}{0.194} = 0.9278`)}</div>
    <table class="t"><tr><th>ML task</th><th>Hypotheses (classes)</th><th>Prior from</th><th>Likelihood from</th></tr>
      <tr><td>Spam filter</td><td>spam / ham</td><td>share of spam in the training SMS</td><td>how often each word appears in each class</td></tr>
      <tr><td>Diagnosis</td><td>Viral / Dengue / Typhoid</td><td>share of each disease among patients</td><td>symptom and lab-test rates in each disease</td></tr>
      <tr><td>Fraud alert</td><td>fraud / genuine</td><td>share of frauds in past payments</td><td>amount, time, place patterns in each class</td></tr></table>
    <p><b>Many features at once.</b> A real SMS has many words; a patient has many symptoms. P(x<sub>1</sub>, x<sub>2</sub>, …, x<sub>n</sub> | c) is hard to estimate. <b>Naive Bayes (Topic 24)</b> assumes the features are independent within each class:</p>
    <div class="fbox">${T(R`P(c \mid x_1, \ldots, x_n) \propto P(c) \prod_{i=1}^{n} P(x_i \mid c)`)}</div>
    <p>Fever camp with <b>both</b> low platelets and joint pain: scores 0.7 × 0.1 × 0.3 = 0.021, 0.2 × 0.8 × 0.9 = 0.144, 0.1 × 0.3 × 0.2 = 0.006 → P(Dengue | both) = 0.144 / 0.171 = <b>0.8421</b>.</p>`,
    tb: `
    <p><b>Spam SMS.</b> Oru phone message log-la 30% SMS spam. "FREE" word spam-la 60%, normal (ham) messages-la 2%-la varudhu. Oru pudhu SMS-la "FREE" irukku:</p>
    <div class="fbox">${T(R`P(\text{spam} \mid \text{FREE}) = \frac{0.60 \times 0.30}{0.60 \times 0.30 + 0.02 \times 0.70} = \frac{0.18}{0.194} = 0.9278`)}</div>
    <table class="t"><tr><th>ML task</th><th>Hypotheses (classes)</th><th>Prior enga irundhu</th><th>Likelihood enga irundhu</th></tr>
      <tr><td>Spam filter</td><td>spam / ham</td><td>training SMS-la spam pangu</td><td>ovvoru class-layum ovvoru word evlo thadava varudhu</td></tr>
      <tr><td>Diagnosis</td><td>Viral / Dengue / Typhoid</td><td>patients-la ovvoru disease pangu</td><td>ovvoru disease-layum symptom, lab-test rates</td></tr>
      <tr><td>Fraud alert</td><td>fraud / genuine</td><td>pazhaiya payments-la fraud pangu</td><td>ovvoru class-layum amount, time, place patterns</td></tr></table>
    <p><b>Ore neraththula niraiya features.</b> Real SMS-la niraiya words; patient-ku niraiya symptoms. P(x<sub>1</sub>, x<sub>2</sub>, …, x<sub>n</sub> | c)-a estimate panradhu kashtam. <b>Naive Bayes (Topic 24)</b> ovvoru class-kkulla features independent nu assume pannum:</p>
    <div class="fbox">${T(R`P(c \mid x_1, \ldots, x_n) \propto P(c) \prod_{i=1}^{n} P(x_i \mid c)`)}</div>
    <p>Low platelets, joint pain <b>rendum</b> irukura fever camp patient: scores 0.7 × 0.1 × 0.3 = 0.021, 0.2 × 0.8 × 0.9 = 0.144, 0.1 × 0.3 × 0.2 = 0.006 → P(Dengue | rendum) = 0.144 / 0.171 = <b>0.8421</b>.</p>`,
    help: { say: 'Every Bayesian classifier needs two things from the training data: how common each class is (prior) and how the features look inside each class (likelihood). Then it multiplies and normalises.',
      words: [['Ham', L2s('a normal, wanted message (not spam)', 'normal, venumaana message (spam illa)')], ['Naive assumption', L2s('features are independent once the class is known', 'class therinjaa features independent')]],
      steps: [['Spam score.', R`0.60 \times 0.30 = 0.18`], ['Ham score.', R`0.02 \times 0.70 = 0.014`], ['Evidence and posterior.', R`\tfrac{0.18}{0.18 + 0.014} = \tfrac{0.18}{0.194} = 0.9278`], ['Fever with two symptoms (naive product).', R`0.021,\ 0.144,\ 0.006;\ \text{sum} = 0.171`], ['Posterior of Dengue.', R`\tfrac{0.144}{0.171} = 0.8421`]],
      answer: 'P(spam | FREE) = 0.9278; with both symptoms P(Dengue) = 0.8421 under the naive assumption.',
      tg: { say: 'Ovvoru Bayesian classifier-kkum training data-la irundhu rendu vishayam venum: ovvoru class evlo common (prior), ovvoru class-kkulla features epdi irukku (likelihood). Appuram multiply panni normalise pannum.',
          steps: ['Spam score.', 'Ham score.', 'Evidence, posterior.', 'Rendu symptoms-oda fever (naive product).', 'Dengue-oda posterior.'],
        answer: 'P(spam | FREE) = 0.9278; naive assumption-la rendu symptoms-kkum P(Dengue) = 0.8421.' } },
    check: { q: 'In a spam filter, where does the prior P(spam) come from?', opts: [['The share of spam messages in the training data', 'Training data-la spam messages pangu'], ['How often "FREE" appears in spam', 'Spam-la "FREE" evlo thadava varudhu'], ['The posterior of the last message', 'Kadaisi message-oda posterior']], ans: 0,
      why: 'The prior is how common the class is before reading the words: count spam ÷ all messages in the training set. Word frequencies inside a class are likelihoods.', hint: 'Prior = before looking at the evidence (the words).',
      tg: { q: 'Spam filter-la prior P(spam) enga irundhu varudhu?', why: 'Prior = words padikkradhukku munnaadi class evlo common: training set-la spam ÷ ella messages. Class-kkulla word frequencies likelihoods.', hint: 'Prior = evidence (words)-a paakkuradhukku munnaadi.' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write / do</th><th>What happens</th><th>Fix</th></tr>
    <tr><td>P(D | +) = sensitivity = 0.95</td><td>Base-rate fallacy: the true answer at school is 0.2794</td><td>Always combine with the prior by Bayes</td></tr>
    <tr><td>Evidence = sens × prior only</td><td>Forgets the false positives; "posterior" = 1 every time</td><td>Add (1 − spec) × (1 − prior)</td></tr>
    <tr><td>Use spec as P(+ | ¬D)</td><td>0.95 × 0.98 for false positives: posterior 0.02</td><td>P(+ | ¬D) = 1 − spec</td></tr>
    <tr><td>Negative result with sens and 1 − spec</td><td>A negative card raises the belief (absurd)</td><td>For −: P(− | D) = 1 − sens, P(− | ¬D) = spec</td></tr>
    <tr><td>Second test with the old base rate</td><td>The first card is thrown away</td><td>New prior = last posterior</td></tr>
    <tr><td>Multiply probability by LR</td><td>0.2 × 4 = 0.8 (wrong; can even exceed 1)</td><td>Multiply the <b>odds</b>, then p = O / (1 + O)</td></tr>
    <tr><td>Posteriors of all classes not adding to 1</td><td>Forgot to divide by the same evidence</td><td>Divide every score by the sum of all scores</td></tr>
    <tr><td>Percentages in code: <code>sens = 95</code></td><td>Probabilities above 1, nonsense answers</td><td>Use fractions: <code>0.95</code></td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu / pannuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td>P(D | +) = sensitivity = 0.95</td><td>Base-rate fallacy: school-la unmaiyaana answer 0.2794</td><td>Eppovum Bayes-aal prior-oda serunga</td></tr>
    <tr><td>Evidence = sens × prior mattum</td><td>False positives marandhu pochu; "posterior" eppovum 1</td><td>(1 − spec) × (1 − prior)-a add pannunga</td></tr>
    <tr><td>spec-a P(+ | ¬D)-aa use</td><td>False positives-ku 0.95 × 0.98: posterior 0.02</td><td>P(+ | ¬D) = 1 − spec</td></tr>
    <tr><td>Negative result-ku sens, 1 − spec</td><td>Negative card nambikkai-a yetthum (absurd)</td><td>−-ku: P(− | D) = 1 − sens, P(− | ¬D) = spec</td></tr>
    <tr><td>Second test-ku pazhaiya base rate</td><td>First card thookki podapadum</td><td>Pudhu prior = kadaisi posterior</td></tr>
    <tr><td>Probability-a LR-aal multiply</td><td>0.2 × 4 = 0.8 (thappu; 1-a thaandavum seyyum)</td><td><b>Odds</b>-a multiply, appuram p = O / (1 + O)</td></tr>
    <tr><td>Ella classes posteriors serthu 1 varala</td><td>Ore evidence-aal divide panna marandhaachu</td><td>Ovvoru score-ayum ella scores koottu-aal divide</td></tr>
    <tr><td>Code-la percentages: <code>sens = 95</code></td><td>1-ku mela probabilities, artham illaadha answers</td><td>Fractions use pannunga: <code>0.95</code></td></tr></table>`,
    help: { say: 'Most Bayes mistakes either drop the prior, drop the false-positive path, or pick the wrong likelihoods for a negative result.',
      steps: [['Forgetting the false-positive path.', R`\frac{0.019}{0.019} = 1 \ne 0.2794`], ['Using spec instead of 1 − spec.', R`\frac{0.019}{0.019 + 0.95 \times 0.98} = \frac{0.019}{0.95} = 0.02`], ['Correct.', R`\frac{0.019}{0.019 + 0.05 \times 0.98} = 0.2794`], ['Negative result, correct likelihoods.', R`P(D \mid -) = \frac{0.05 \times 0.02}{0.05 \times 0.02 + 0.95 \times 0.98} = \frac{0.001}{0.932} = 0.0011`]],
      answer: 'Keep both paths, use 1 − spec for false positives, and switch to (1 − sens, spec) for a negative result.',
      tg: { say: 'Perumbaalum Bayes thappugal prior-a vidum, false-positive path-a vidum, illa negative result-ku thappaana likelihoods edukkum.',
        steps: ['False-positive path-a marandhaa.', '1 − spec-ku badhila spec use panna.', 'Correct.', 'Negative result, correct likelihoods.'],
        answer: 'Rendu paths-um vechukkonga, false positives-ku 1 − spec, negative result-ku (1 − sens, spec).' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace the update loop, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('We run <code>update</code> twice for Arun: two positive cards, starting from the base rate 0.02. <b>Left:</b> the code, the lit line runs now. <b>Top:</b> the belief bar, the two paths and the output so far. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', 'Arun-ku <code>update</code>-a rendu thadava run pannrom: rendu positive cards, base rate 0.02-la start. <b>Left:</b> code, light aana line ippo run aagudhu. <b>Mela:</b> belief bar, rendu paths, ippo varaikkum output. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'Each call picks the likelihoods for the result, adds both paths to get the evidence, and returns the dengue path divided by the evidence. The loop stores the answer back in p, so the next call uses it as the prior.',
      symbols: [['<code>p</code>', L2s('current belief that Arun has dengue', 'Arun-ku dengue irukku nu ippo nambikkai'), '0.02 → 0.2794 → 0.8805'], ['<code>like_d, like_h</code>', L2s('P(result | D), P(result | ¬D)', 'P(result | D), P(result | ¬D)'), '0.95, 0.05'], ['<code>evidence</code>', L2s('P(result)', 'P(result)'), '0.068, then 0.3015'], ['<code>r</code>', L2s('the result of this test', 'indha test-oda result'), '"+"']],
      steps: [['Call 1: evidence.', R`0.95 \times 0.02 + 0.05 \times 0.98 = 0.068`], ['Call 1: return.', R`0.019 / 0.068 = 0.2794`], ['Call 2: evidence with prior 0.2794.', R`0.95 \times 0.2794 + 0.05 \times 0.7206 = 0.3015`], ['Call 2: return.', R`0.2654 / 0.3015 = 0.8805`]],
      answer: 'Printed: "+ 0.2794" and "+ 0.8805".',
      tg: { say: 'Ovvoru call-um result-ku likelihoods choose panni, rendu paths add panni evidence, dengue path ÷ evidence return pannum. Loop answer-a p-la thirumba store pannum, so adutha call adha prior-aa use pannum.',
        steps: ['Call 1: evidence.', 'Call 1: return.', 'Call 2: prior 0.2794-oda evidence.', 'Call 2: return.'],
        answer: 'Print aanadhu: "+ 0.2794", "+ 0.8805".' } } },
];

/* ---------- the natural-frequency tree (used by the tree animation and the tree builder) ---------- */
const fmtC = x => Math.abs(x - Math.round(x)) < 1e-6 ? big(x) : (Math.round(x * 10) / 10).toLocaleString('en-IN');
const TCOL = { n: ['#475467', '#f2f4f7'], d: ['#c9403a', '#fdecea'], h: ['#0f766e', '#e6f4f1'], pos: ['#d97706', '#fff7e6'], neg: ['#98a2b3', '#ffffff'], hit: ['#2e44b8', '#eef1fb'] };
const treeSVG = o => {
  const N = o.N, p = o.p, se = o.se, sp = o.sp, st = o.stage === undefined ? 5 : o.stage;
  const d = N * p, h = N - d, tp = d * se, fn = d - tp, fp = h * (1 - sp), tn = h - fp;
  const node = (x, y, t1, t2, col, show) => show ? `<rect x="${x - 66}" y="${y - 22}" width="132" height="44" rx="8" fill="${col[1]}" stroke="${col[0]}" stroke-width="2"/><text x="${x}" y="${y - 5}" text-anchor="middle" font-size="12" fill="#344054">${t1}</text><text x="${x}" y="${y + 14}" text-anchor="middle" font-size="15" font-weight="700" fill="${col[0]}">${t2}</text>` : '';
  const edge = (x1, y1, x2, y2, lab, show) => show ? `<line x1="${x1}" y1="${y1 + 22}" x2="${x2}" y2="${y2 - 22}" stroke="#98a2b3" stroke-width="2"/><text x="${(x1 + x2) / 2 + (x2 < x1 ? -8 : 8)}" y="${(y1 + y2) / 2 + 4}" text-anchor="${x2 < x1 ? 'end' : 'start'}" font-size="12" fill="#667085">${lab}</text>` : '';
  const hit = st >= 4, P = hit ? TCOL.hit : TCOL.pos;
  let s = '';
  s += edge(320, 30, 160, 115, `× ${f3(p)}`, st >= 1) + edge(320, 30, 480, 115, `× ${f3(1 - p)}`, st >= 1);
  s += edge(160, 115, 85, 205, `× ${f3(se)}`, st >= 2) + edge(160, 115, 235, 205, `× ${f3(1 - se)}`, st >= 2);
  s += edge(480, 115, 405, 205, `× ${f3(1 - sp)}`, st >= 3) + edge(480, 115, 555, 205, `× ${f3(sp)}`, st >= 3);
  s += node(320, 30, 'all people', fmtC(N), TCOL.n, true);
  s += node(160, 115, 'D (disease)', fmtC(d), TCOL.d, st >= 1) + node(480, 115, '¬D (healthy)', fmtC(h), TCOL.h, st >= 1);
  s += node(85, 205, 'D and +  (TP)', fmtC(tp), P, st >= 2) + node(235, 205, 'D and −  (FN)', fmtC(fn), TCOL.neg, st >= 2);
  s += node(405, 205, '¬D and +  (FP)', fmtC(fp), hit ? TCOL.pos : TCOL.pos, st >= 3) + node(555, 205, '¬D and −  (TN)', fmtC(tn), TCOL.neg, st >= 3);
  if (st >= 4) s += `<rect x="14" y="238" width="612" height="34" rx="8" fill="#eef1fb" stroke="#2e44b8"/><text x="320" y="260" text-anchor="middle" font-size="14" fill="#2e44b8" font-weight="700">+ cards: ${fmtC(tp)} + ${fmtC(fp)} = ${fmtC(tp + fp)}${st >= 5 ? `   →   P(D | +) = ${fmtC(tp)} / ${fmtC(tp + fp)} = ${tp + fp > 0 ? f4(tp / (tp + fp)) : '0'}` : ''}</text>`;
  return `<svg viewBox="0 0 640 ${st >= 4 ? 280 : 236}" style="width:100%;max-width:640px" role="img" aria-label="natural frequency tree">${s}</svg>`;
};

/* ---------- Maths lab ---------- */
const HB = [{ y1: 0, y2: 0.5, color: '#c9403a', label: '❌' }, { y1: 0.5, y2: 0.9, color: '#d97706', label: '⚠' }, { y1: 0.9, y2: 1.05, color: '#0f766e', label: '✅' }];
const zoneP = v => v < 0.5 ? 'bad' : v < 0.9 ? 'mid' : 'ok';
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };

const MATHLAB = [
  { t: 'Base rate: the posterior curve', tag: 'Step 1 · the prior',
    intro: { word: 'Base rate (prior) and the posterior curve', plain: 'Keep the test the same and change only how common the disease is in the group being tested. The chance that a positive is real (the posterior) changes enormously.',
      maths: `${T(R`P(D \mid +) = \frac{\text{sens}\cdot p}{\text{sens}\cdot p + (1 - \text{spec})(1 - p)}`)}; it equals 0.5 at ${T(R`p^* = \frac{1 - \text{spec}}{\text{sens} + 1 - \text{spec}}`)}.`,
      ml: 'In classification the prior is the class share in the data. A rare class (fraud, a rare disease) gives many false alarms even with a good model: this is the class-imbalance problem.',
      eg: 'Card with sensitivity = specificity = 0.95: base rate 1% → 0.161, 2% → 0.2794, 5% → 0.5, 20% → 0.8261.',
      tg: { plain: 'Test-a maathaama, test pannapadura group-la disease evlo common nu mattum maathunga. Positive nijamaa irukka chance (posterior) romba maarum.',
        maths: `${T(R`P(D \mid +) = \frac{\text{sens}\cdot p}{\text{sens}\cdot p + (1 - \text{spec})(1 - p)}`)}; ${T(R`p^* = \frac{1 - \text{spec}}{\text{sens} + 1 - \text{spec}}`)}-la adhu 0.5.`,
        ml: 'Classification-la prior = data-la class pangu. Rare class (fraud, rare disease) nalla model-oda kooda niraiya false alarms kudukkum: idhu class-imbalance problem.',
        eg: 'Sensitivity = specificity = 0.95 card: base rate 1% → 0.161, 2% → 0.2794, 5% → 0.5, 20% → 0.8261.' } },
    say: 'Move the <b>base rate</b>. The blue curve is P(D | +) for the dengue card (sensitivity = specificity = 0.95). The coloured bands are the zones: red means a single positive is more likely false than true. The table shows the same card in several places. Then take the tour.',
    say_tg: '<b>Base rate</b>-a nagatthunga. Blue curve dengue card-oda P(D | +) (sensitivity = specificity = 0.95). Colour bands zones: red na oru positive unmai-a vida false-aa irukka chance adhigam. Table adhe card-a vera vera idangal-la kaattum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('posterior ≥ 0.9: a positive can be trusted', 'posterior ≥ 0.9: positive-a nambalaam')}</span><span class="z-mid">⚠ ${L2('0.5 to 0.9: probably true, confirm with a second test', '0.5–0.9: unmai-aa irukkalaam, second test-aal confirm')}</span><span class="z-bad">❌ ${L2('below 0.5: do not trust a single positive', '0.5-ku keezha: oru positive-a nambaadheenga')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('The same card in different places (impact table)', 'Adhe card vera vera idangal-la (impact table)')}</div><div class="imp"></div>`;
      const F = x => postPos(x / 100, SE, SP);
      const FN = [{ f: F, color: '#2e44b8', width: 3 }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 40], y: [0, 1.05], xlabel: 'base rate P(D) in %', ylabel: 'posterior P(D | +)', hbands: HB, fns: FN });
      const ROWS = [0.1, 0.5, 1, 2, 5, 10, 20, 40];
      let pr = 2;
      const go = () => {
        const p = pr / 100, u = upd(p, SE, SP, '+'), z = zoneP(u.post);
        pl.draw({ fns: FN, points: [{ x: pr, y: u.post, label: f4(u.post), color: '#d97706' }], vlines: [{ x: pr, label: `P(D) = ${pr.toFixed(1)}%` }, { x: 5, color: '#c9403a', label: 'p* = 5%' }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'bad' ? L2(`❌ <b>P(D | +) = ${f4(u.post)}</b>: out of every 100 positive cards here, only about ${Math.round(u.post * 100)} are real. Do not act on a single positive; repeat with an independent test.`, `❌ <b>P(D | +) = ${f4(u.post)}</b>: inga 100 positive cards-la kittatthatta ${Math.round(u.post * 100)} dhaan nijam. Oru positive-a vechu act pannaadheenga; independent test-oda thirumba pannunga.`) : z === 'mid' ? L2(`⚠ <b>P(D | +) = ${f4(u.post)}</b>: more likely true than false, but one in ${Math.max(2, Math.round(1 / (1 - u.post)))} positives is still a false alarm. Confirm before treatment.`, `⚠ <b>P(D | +) = ${f4(u.post)}</b>: false-a vida unmai-aa irukka chance adhigam, aana ${Math.max(2, Math.round(1 / (1 - u.post)))} positives-la onnu innum false alarm. Treatment-ku munnaadi confirm pannunga.`) : L2(`✅ <b>P(D | +) = ${f4(u.post)}</b>: in this group a positive card is strong evidence.`, `✅ <b>P(D | +) = ${f4(u.post)}</b>: indha group-la positive card strong evidence.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">P(D | +) = ${f4(u.post)}</div>${tex(`P(+) = 0.95 \\times ${f4(p)} + 0.05 \\times ${f4(1 - p)} = ${f4(u.a)} + ${f4(u.b)} = ${f4(u.e)}`)}${tex(`P(D \\mid +) = \\frac{${f4(u.a)}}{${f4(u.e)}} = ${f4(u.post)}`)}<p class="stepinfo">${L2(`Per 10 000 people: ${fmtC(10000 * u.a)} true positives, ${fmtC(10000 * u.b)} false positives.`, `10 000 per-ku: ${fmtC(10000 * u.a)} true positives, ${fmtC(10000 * u.b)} false positives.`)}</p>`;
        const near = ROWS.reduce((b, r) => Math.abs(r - pr) < Math.abs(b - pr) ? r : b, ROWS[0]);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>P(D)</th><th>TP ${L2('per 10 000', '10 000-ku')}</th><th>FP ${L2('per 10 000', '10 000-ku')}</th><th>P(+)</th><th>P(D | +)</th><th>zone</th></tr>${ROWS.map(r => { const v = upd(r / 100, SE, SP, '+'); return `<tr class="${r === near ? 'cur' : ''}"><td>${r}%</td><td>${fmtC(10000 * v.a)}</td><td>${fmtC(10000 * v.b)}</td><td>${f4(v.e)}</td><td>${f4(v.post)}</td><td>${ZI[zoneP(v.post)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'base rate P(D) (%)', min: 0.1, max: 40, step: 0.1, value: pr, fmt: v => (+v).toFixed(1) + '%', onInput: v => { pr = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · School screening, 2%.</b> 190 true positives against 490 false ones per 10 000: P(D | +) = 0.2794, deep in the red zone.', '<b>1 · School screening, 2%.</b> 10 000-ku 190 true positives vs 490 false: P(D | +) = 0.2794, red zone-la.'), tex: R`\frac{0.019}{0.019 + 0.049} = 0.2794`, draw: { fns: FN, points: [{ x: 2, y: 0.2794, label: '0.2794', color: '#d97706' }] } },
        { t: L2('<b>2 · Break-even at 5%.</b> True and false positives are equal (0.0475 each): a positive is a coin toss.', '<b>2 · 5%-la break-even.</b> True, false positives equal (rendum 0.0475): positive oru coin toss.'), tex: R`p^* = \frac{0.05}{0.95 + 0.05} = 0.05`, draw: { fns: FN, points: [{ x: 5, y: 0.5, label: '0.5', color: '#c9403a' }], hlines: [{ y: 0.5, color: '#c9403a', label: 'posterior 0.5' }] } },
        { t: L2('<b>3 · Fever camp, 20%.</b> Now true positives (0.19) beat false ones (0.04): 0.8261, amber zone.', '<b>3 · Fever camp, 20%.</b> Ippo true positives (0.19) false-a (0.04) jeyikkudhu: 0.8261, amber zone.'), tex: R`\frac{0.19}{0.19 + 0.04} = 0.8261`, draw: { fns: FN, points: [{ x: 20, y: 0.8261, label: '0.8261', color: '#d97706' }] } },
        { t: L2('<b>4 · The curve is steep at the left.</b> Between 0.1% and 5% the posterior climbs from 0.02 to 0.5: small changes in the base rate matter most when the disease is rare.', '<b>4 · Left-la curve sengutthaa irukku.</b> 0.1%-la irundhu 5% varaikkum posterior 0.02-la irundhu 0.5 varaikkum yerudhu: disease rare-aa irukkum bodhu base rate-la chinna maatram dhaan romba mukkiyam.'), tex: R`P(D \mid +)\big|_{0.1\%} = 0.0187,\quad P(D \mid +)\big|_{5\%} = 0.5`, draw: { fns: FN, points: [{ x: 0.1, y: 0.0187, label: '0.0187', color: '#c9403a' }, { x: 5, y: 0.5, label: '0.5', color: '#d97706' }, { x: 40, y: F(40), label: f4(F(40)), color: '#0f766e', left: true }] } },
      ], { title: L2('How the base rate works on this graph', 'Base rate indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Sensitivity and specificity', tag: 'Step 2 · the test',
    intro: { word: 'Sensitivity, specificity and the posterior', plain: 'Two dials describe a test: how many sick people it catches (sensitivity) and how many healthy people it clears (specificity). For a rare disease the second dial matters far more, because the healthy people are so many.',
      maths: `${T(R`LR_+ = \frac{\text{sens}}{1 - \text{spec}}`)}: halving the false positive rate 1 − spec doubles the likelihood ratio; raising sens from 0.95 to 1 changes it only by 5%.`,
      ml: 'For a classifier, sensitivity is recall and 1 − specificity is the false positive rate (the two axes of an ROC curve). Precision is exactly P(D | +).',
      eg: 'Base rate 2%: sens 0.95 / spec 0.95 → 0.2794; sens 0.99 / spec 0.95 → 0.2878; sens 0.95 / spec 0.99 → 0.6597; spec 0.999 → 0.951.',
      tg: { plain: 'Rendu dials oru test-a describe pannum: evlo sick makkala pidikkudhu (sensitivity), evlo healthy makkala clear pannudhu (specificity). Rare disease-ku rendaavadhu dial romba mukkiyam, yenna healthy makkal romba adhigam.',
        maths: `${T(R`LR_+ = \frac{\text{sens}}{1 - \text{spec}}`)}: false positive rate 1 − spec-a paadhi aakkuna likelihood ratio double aagum; sens-a 0.95-la irundhu 1-ku yetthuna 5% dhaan maarum.`,
        ml: 'Classifier-ku sensitivity = recall, 1 − specificity = false positive rate (ROC curve-oda rendu axes). Precision sariyaa P(D | +).',
        eg: 'Base rate 2%: sens 0.95 / spec 0.95 → 0.2794; sens 0.99 / spec 0.95 → 0.2878; sens 0.95 / spec 0.99 → 0.6597; spec 0.999 → 0.951.' } },
    say: 'Move <b>sensitivity</b>, <b>specificity</b> and the <b>base rate</b>. The blue curve is P(D | +) against specificity for your sensitivity; the dashed curve is a perfect sensitivity of 1. See how close they are: at a low base rate, specificity is what you must improve.',
    say_tg: '<b>Sensitivity</b>, <b>specificity</b>, <b>base rate</b>-a nagatthunga. Blue curve unga sensitivity-ku specificity vs P(D | +); dashed curve perfect sensitivity 1. Rendum evlo pakkathula irukku nu paarunga: kammi base rate-la improve panna vendiyadhu specificity dhaan.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('P(D | +) ≥ 0.9', 'P(D | +) ≥ 0.9')}</span><span class="z-mid">⚠ ${L2('0.5 to 0.9: confirm', '0.5–0.9: confirm pannunga')}</span><span class="z-bad">❌ ${L2('below 0.5: most positives are false', '0.5-ku keezha: perumbaalum positives false')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Specificity matters most at a low base rate (impact table)', 'Kammi base rate-la specificity dhaan mukkiyam (impact table)')}</div><div class="imp"></div>`;
      let se = 0.95, sp = 0.95, pr = 2;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.8, 1], y: [0, 1.05], xlabel: 'specificity', ylabel: 'posterior P(D | +)', hbands: HB });
      const ROWS = [0.90, 0.95, 0.98, 0.99, 0.995, 0.999];
      const go = () => {
        const p = pr / 100, u = upd(p, se, sp, '+'), n = upd(p, se, sp, '-'), z = zoneP(u.post);
        const fns = [{ f: x => postPos(p, se, x), color: '#2e44b8', width: 3, label: `sens = ${f2(se)}` }, { f: x => postPos(p, 1, x), color: '#667085', width: 2, dash: true, label: 'sens = 1' }];
        pl.draw({ fns, points: [{ x: sp, y: u.post, label: f4(u.post), color: '#d97706', left: sp > 0.97 }], vlines: [{ x: sp, label: `spec = ${f3(sp)}` }] });
        const lr = sp < 1 ? se / (1 - sp) : Infinity;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'bad' ? L2(`❌ <b>P(D | +) = ${f4(u.post)}</b>. At base rate ${pr.toFixed(1)}% the healthy are ${fmtC(10000 - 100 * pr)} of every 10 000, so even ${pct(1 - sp)} false positives swamp the real cases. Raise specificity.`, `❌ <b>P(D | +) = ${f4(u.post)}</b>. Base rate ${pr.toFixed(1)}%-la 10 000-la ${fmtC(10000 - 100 * pr)} per healthy, so ${pct(1 - sp)} false positives kooda real cases-a moozhgadikkum. Specificity-a yetthunga.`) : z === 'mid' ? L2(`⚠ <b>P(D | +) = ${f4(u.post)}</b>: usable, but confirm a positive.`, `⚠ <b>P(D | +) = ${f4(u.post)}</b>: use pannalaam, aana positive-a confirm pannunga.`) : L2(`✅ <b>P(D | +) = ${f4(u.post)}</b>: a positive is reliable here.`, `✅ <b>P(D | +) = ${f4(u.post)}</b>: inga positive nambakkoodiyadhu.`)}<br><span class="stepinfo">${L2(`Negative card: P(D | −) = ${f4(n.post)}, so NPV = ${f4(1 - n.post)}.`, `Negative card: P(D | −) = ${f4(n.post)}, so NPV = ${f4(1 - n.post)}.`)}</span></div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">LR+ = ${Number.isFinite(lr) ? f2(lr) : '∞'}</div>${tex(`P(D \\mid +) = \\frac{${f3(se)} \\times ${f4(p)}}{${f3(se)} \\times ${f4(p)} + ${f3(1 - sp)} \\times ${f4(1 - p)}} = \\frac{${f4(u.a)}}{${f4(u.e)}} = ${f4(u.post)}`)}${tex(`P(D \\mid -) = \\frac{${f3(1 - se)} \\times ${f4(p)}}{${f3(1 - se)} \\times ${f4(p)} + ${f3(sp)} \\times ${f4(1 - p)}} = ${f4(n.post)}`)}`;
        const near = ROWS.reduce((b, r) => Math.abs(r - sp) < Math.abs(b - sp) ? r : b, ROWS[0]);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>spec</th><th>1 − spec</th><th>P(D | +), sens 0.80</th><th>P(D | +), sens ${f2(se)}</th><th>P(D | +), sens 0.99</th><th>zone</th></tr>${ROWS.map(r => { const v = postPos(p, se, r); return `<tr class="${r === near ? 'cur' : ''}"><td>${r}</td><td>${f3(1 - r)}</td><td>${f4(postPos(p, 0.8, r))}</td><td>${f4(v)}</td><td>${f4(postPos(p, 0.99, r))}</td><td>${ZI[zoneP(v)]}</td></tr>`; }).join('')}</table>`;
      };
      const sl = el.querySelector('.sl');
      MK.slider(sl, { label: 'sensitivity', min: 0.5, max: 1, step: 0.01, value: se, fmt: v => (+v).toFixed(2), onInput: v => { se = v; go(); } });
      MK.slider(sl, { label: 'specificity', min: 0.8, max: 0.999, step: 0.001, value: sp, fmt: v => (+v).toFixed(3), onInput: v => { sp = v; go(); } });
      MK.slider(sl, { label: 'base rate (%)', min: 0.1, max: 50, step: 0.1, value: pr, fmt: v => (+v).toFixed(1) + '%', onInput: v => { pr = v; go(); } });
      go();
    } },

  { t: 'Natural-frequency tree builder', tag: 'Step 3 · counting people',
    intro: { word: 'Natural frequencies', plain: 'Instead of decimals, imagine a crowd of N people and split it: first by the disease, then by the test result. The posterior is just "real positives ÷ all positives".',
      maths: `${T(R`TP = N p\,\text{sens},\ FP = N(1-p)(1-\text{spec}),\ P(D \mid +) = \frac{TP}{TP + FP}`)}; N cancels, so any N gives the same answer.`,
      ml: 'This is the confusion matrix of a classifier applied to N cases: TP, FN, FP, TN. Precision = TP / (TP + FP) is the posterior.',
      eg: 'N = 10 000, p = 2%: 200 dengue (190 +, 10 −), 9 800 healthy (490 +, 9 310 −); P(D | +) = 190 / 680 = 0.2794.',
      tg: { plain: 'Decimals-ku badhila N per kootatha karpanai panni piringa: modhalla disease-aal, appuram test result-aal. Posterior = "nijamaana positives ÷ ella positives".',
        maths: `${T(R`TP = N p\,\text{sens},\ FP = N(1-p)(1-\text{spec}),\ P(D \mid +) = \frac{TP}{TP + FP}`)}; N cancel aagum, so endha N-um ore answer.`,
        ml: 'Idhu N cases-la apply panna classifier-oda confusion matrix: TP, FN, FP, TN. Precision = TP / (TP + FP) = posterior.',
        eg: 'N = 10 000, p = 2%: 200 dengue (190 +, 10 −), 9 800 healthy (490 +, 9 310 −); P(D | +) = 190 / 680 = 0.2794.' } },
    say: 'Type the number of people, the base rate, sensitivity and specificity (in %). The tree, the 2 × 2 table and every exam step update at once. This is the fastest way to answer a Bayes question in the exam without a calculator mistake.',
    say_tg: 'Makkal ennikkai, base rate, sensitivity, specificity (% la) type pannunga. Tree, 2 × 2 table, ovvoru exam step-um udane update aagum. Exam-la calculator thappu illaama Bayes question-ku answer panna idhu dhaan fast vazhi.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label>N ${L2('(people)', '(makkal)')}<input type="number" data-k="N" min="100" step="100" value="10000"></label><label>${L2('base rate (%)', 'base rate (%)')}<input type="number" data-k="p" min="0" max="100" step="0.1" value="2"></label><label>${L2('sensitivity (%)', 'sensitivity (%)')}<input type="number" data-k="se" min="0" max="100" step="0.1" value="95"></label><label>${L2('specificity (%)', 'specificity (%)')}<input type="number" data-k="sp" min="0" max="100" step="0.1" value="95"></label></div><div class="treehost"></div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('PPV ≥ 0.9', 'PPV ≥ 0.9')}</span><span class="z-mid">⚠ ${L2('PPV 0.5 to 0.9', 'PPV 0.5–0.9')}</span><span class="z-bad">❌ ${L2('PPV below 0.5: false positives outnumber true ones', 'PPV 0.5-ku keezha: true-a vida false positives adhigam')}</span></div><div class="outlab">${L2('Same test, other base rates (impact table)', 'Adhe test, vera base rates (impact table)')}</div><div class="imp"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`);
      const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
      const go = () => {
        const N = Math.max(1, Math.round(+g('N').value || 10000)), p = clamp((+g('p').value || 0) / 100, 0, 1), se = clamp((+g('se').value || 0) / 100, 0, 1), sp = clamp((+g('sp').value || 0) / 100, 0, 1);
        const d = N * p, h = N - d, tp = d * se, fn = d - tp, fp = h * (1 - sp), tn = h - fp, ppv = tp + fp > 0 ? tp / (tp + fp) : 0, npv = tn + fn > 0 ? tn / (tn + fn) : 0, z = zoneP(ppv);
        el.querySelector('.treehost').innerHTML = treeSVG({ N, p, se, sp, stage: 5 });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${tp + fp === 0 ? L2('❌ Nobody tests positive with these numbers.', '❌ Indha numbers-la yaarukkum positive varala.') : z === 'bad' ? L2(`❌ Only ${fmtC(tp)} of ${fmtC(tp + fp)} positives are real (PPV ${f4(ppv)}).`, `❌ ${fmtC(tp + fp)} positives-la ${fmtC(tp)} dhaan nijam (PPV ${f4(ppv)}).`) : z === 'mid' ? L2(`⚠ ${fmtC(tp)} of ${fmtC(tp + fp)} positives are real (PPV ${f4(ppv)}): confirm positives.`, `⚠ ${fmtC(tp + fp)} positives-la ${fmtC(tp)} nijam (PPV ${f4(ppv)}): positives-a confirm pannunga.`) : L2(`✅ ${fmtC(tp)} of ${fmtC(tp + fp)} positives are real (PPV ${f4(ppv)}).`, `✅ ${fmtC(tp + fp)} positives-la ${fmtC(tp)} nijam (PPV ${f4(ppv)}).`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<table class="t mini"><tr><th></th><th>+</th><th>−</th><th>${L2('Total', 'Mottham')}</th></tr><tr><td>D</td><td>${fmtC(tp)}</td><td>${fmtC(fn)}</td><td>${fmtC(d)}</td></tr><tr><td>¬D</td><td>${fmtC(fp)}</td><td>${fmtC(tn)}</td><td>${fmtC(h)}</td></tr><tr><td>${L2('Total', 'Mottham')}</td><td>${fmtC(tp + fp)}</td><td>${fmtC(fn + tn)}</td><td>${fmtC(N)}</td></tr></table>
          <ol class="mh-steps"><li><div class="mh-st">${L2('Split by the base rate', 'Base rate-aal split')}</div>${tex(`${N} \\times ${f4(p)} = ${fmtC(d)},\\quad ${N} - ${fmtC(d)} = ${fmtC(h)}`)}</li>
          <li><div class="mh-st">${L2('True positives', 'True positives')}</div>${tex(`${fmtC(d)} \\times ${f3(se)} = ${fmtC(tp)}`)}</li>
          <li><div class="mh-st">${L2('False positives', 'False positives')}</div>${tex(`${fmtC(h)} \\times ${f3(1 - sp)} = ${fmtC(fp)}`)}</li>
          <li><div class="mh-st">${L2('Posterior (PPV) and NPV', 'Posterior (PPV), NPV')}</div>${tex(`P(D \\mid +) = \\frac{${fmtC(tp)}}{${fmtC(tp + fp)}} = ${f4(ppv)},\\quad P(\\neg D \\mid -) = \\frac{${fmtC(tn)}}{${fmtC(tn + fn)}} = ${f4(npv)}`)}</li></ol><div class="mh-ans">P(D | +) = ${f4(ppv)}</div>`;
        const ROWS = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('base rate', 'base rate')}</th><th>TP</th><th>FP</th><th>P(D | +)</th><th>zone</th></tr>${ROWS.map(r => { const a = N * r * se, b = N * (1 - r) * (1 - sp), v = a + b > 0 ? a / (a + b) : 0; return `<tr class="${Math.abs(r - p) < 1e-9 ? 'cur' : ''}"><td>${(r * 100).toFixed(1)}%</td><td>${fmtC(a)}</td><td>${fmtC(b)}</td><td>${f4(v)}</td><td>${ZI[zoneP(v)]}</td></tr>`; }).join('')}</table>`;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },

  { t: 'Sequential updating: test after test', tag: 'Step 4 · new evidence',
    intro: { word: 'Sequential Bayesian updating', plain: 'Each new test result updates the belief, and the updated belief is the starting point (prior) for the next result. Positives push the belief up, negatives push it down.',
      maths: `${T(R`p_{k} = \frac{P(r_k \mid D)\,p_{k-1}}{P(r_k \mid D)\,p_{k-1} + P(r_k \mid \neg D)(1 - p_{k-1})}`)}, with ${T(R`p_0`)} = base rate (results conditionally independent given D).`,
      ml: 'Online learning and spam filters update their beliefs one message at a time. Kalman filters and the HMM forward algorithm (Topic 16) are the same loop.',
      eg: 'Base rate 0.02, card 0.95 / 0.95: + → 0.2794, + → 0.8805, + → 0.9929; a − after two + goes back to 0.2794.',
      tg: { plain: 'Ovvoru pudhu test result-um nambikkai-a update pannum; update aana nambikkai adutha result-ku starting point (prior). Positives nambikkai-a mela, negatives keezha thallum.',
        maths: `${T(R`p_{k} = \frac{P(r_k \mid D)\,p_{k-1}}{P(r_k \mid D)\,p_{k-1} + P(r_k \mid \neg D)(1 - p_{k-1})}`)}, ${T(R`p_0`)} = base rate (D kuduthaa results conditionally independent).`,
        ml: 'Online learning, spam filters oru oru message-aa nambikkai-a update pannum. Kalman filters, HMM forward algorithm (Topic 16) idhe loop dhaan.',
        eg: 'Base rate 0.02, card 0.95 / 0.95: + → 0.2794, + → 0.8805, + → 0.9929; rendu +-ku appuram − vandhaa thirumba 0.2794.' } },
    say: 'Set the base rate and the test, then press <b>+ positive</b> or <b>− negative</b> to add test results. The graph shows the belief after each test; the table shows every update with its prior, likelihoods and evidence.',
    say_tg: 'Base rate, test set pannunga, appuram <b>+ positive</b> illa <b>− negative</b> press panni test results add pannunga. Ovvoru test-kkum appuram nambikkai-a graph kaattum; ovvoru update-um prior, likelihoods, evidence-oda table-la varum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('≥ 0.9: confident', '≥ 0.9: nambikkai')}</span><span class="z-mid">⚠ ${L2('0.5 to 0.9: leaning yes', '0.5–0.9: aamaa pakkam')}</span><span class="z-bad">❌ ${L2('below 0.5: not yet convinced', '0.5-ku keezha: innum nambala')}</span></div></div><div><div class="sl"></div><div class="chips"><button data-r="+">+ ${L2('positive', 'positive')}</button><button data-r="-">− ${L2('negative', 'negative')}</button><button data-r="u">↶ ${L2('undo', 'undo')}</button><button data-r="c">↺ ${L2('reset', 'reset')}</button></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Every update (impact table)', 'Ovvoru update (impact table)')}</div><div class="imp"></div>`;
      let pr = 2, se = 0.95, sp = 0.95, R_ = ['+', '+'];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 6], y: [0, 1.05], xlabel: 'number of tests', ylabel: 'belief P(D | results)', hbands: HB });
      const go = () => {
        const steps = []; let p = pr / 100;
        R_.forEach((r, i) => { const u = upd(p, se, sp, r); steps.push({ i: i + 1, r, prior: p, u }); p = u.post; });
        const xs = Math.max(6, R_.length + 1), ys = [pr / 100].concat(steps.map(s => s.u.post));
        const segs = ys.slice(1).map((y, i) => ({ x1: i, y1: ys[i], x2: i + 1, y2: y, color: '#2e44b8', width: 2.5 }));
        pl.draw({ x: [0, xs], segs, points: ys.map((y, i) => ({ x: i, y, color: i === 0 ? '#667085' : steps[i - 1].r === '+' ? '#d97706' : '#0f766e', label: i === ys.length - 1 ? f4(y) : '', left: i > xs / 2 })) });
        const z = zoneP(p);
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${L2(`${ZI[z]} After <b>${R_.length}</b> result${R_.length === 1 ? '' : 's'} (${R_.join(' ') || 'none'}): belief <b>${f4(p)}</b>.`, `${ZI[z]} <b>${R_.length}</b> results-ku appuram (${R_.join(' ') || 'onnum illa'}): nambikkai <b>${f4(p)}</b>.`)}${z === 'bad' ? ' ' + L2('Not enough evidence yet.', 'Innum podhumaana evidence illa.') : z === 'mid' ? ' ' + L2('One more independent positive would make it strong.', 'Innoru independent positive vandhaa strong aagum.') : ' ' + L2('Strong evidence.', 'Strong evidence.')}</div>`;
        const last = steps[steps.length - 1];
        el.querySelector('.mlwork').innerHTML = last ? `${tex(`p_{${last.i}} = \\frac{${f3(last.u.ld)} \\times ${f4(last.prior)}}{${f3(last.u.ld)} \\times ${f4(last.prior)} + ${f3(last.u.lh)} \\times ${f4(1 - last.prior)}} = \\frac{${f4(last.u.a)}}{${f4(last.u.e)}} = ${f4(last.u.post)}`)}<p class="stepinfo">${L2(`Odds view: ${f4(last.prior / (1 - last.prior || 1))} × LR ${f3(last.u.lh ? last.u.ld / last.u.lh : 0)} = ${f4(last.u.post / (1 - last.u.post || 1))}.`, `Odds view: ${f4(last.prior / (1 - last.prior || 1))} × LR ${f3(last.u.lh ? last.u.ld / last.u.lh : 0)} = ${f4(last.u.post / (1 - last.u.post || 1))}.`)}</p>` : `<p class="stepinfo">${L2('Add a test result with the buttons.', 'Buttons vechu oru test result add pannunga.')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('test', 'test')}</th><th>${L2('result', 'result')}</th><th>prior</th><th>P(r | D)</th><th>P(r | ¬D)</th><th>evidence</th><th>posterior</th><th>zone</th></tr><tr><td>0</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td><td>${f4(pr / 100)}</td><td>${ZI[zoneP(pr / 100)]}</td></tr>${steps.map((s, k) => `<tr class="${k === steps.length - 1 ? 'cur' : ''}"><td>${s.i}</td><td>${s.r}</td><td>${f4(s.prior)}</td><td>${f3(s.u.ld)}</td><td>${f3(s.u.lh)}</td><td>${f4(s.u.e)}</td><td>${f4(s.u.post)}</td><td>${ZI[zoneP(s.u.post)]}</td></tr>`).join('')}</table>`;
      };
      const sl = el.querySelector('.sl');
      MK.slider(sl, { label: 'base rate (%)', min: 0.1, max: 50, step: 0.1, value: pr, fmt: v => (+v).toFixed(1) + '%', onInput: v => { pr = v; go(); } });
      MK.slider(sl, { label: 'sensitivity', min: 0.5, max: 0.999, step: 0.001, value: se, fmt: v => (+v).toFixed(3), onInput: v => { se = v; go(); } });
      MK.slider(sl, { label: 'specificity', min: 0.5, max: 0.999, step: 0.001, value: sp, fmt: v => (+v).toFixed(3), onInput: v => { sp = v; go(); } });
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { const r = b.dataset.r; if (r === 'u') R_.pop(); else if (r === 'c') R_ = []; else if (R_.length < 12) R_.push(r); go(); });
      go();
    } },

  { t: 'Solve it by hand: several classes, MAP and ML', tag: 'Exam working',
    intro: { word: 'A full Bayes classification, the exam way', plain: 'An exam question gives the classes with their priors and the likelihood of the evidence in each class. You compute every score, the evidence, every posterior, then name the MAP class and the ML class.',
      maths: '(1) check Σ P(c) = 1 → (2) score_c = P(c) · P(x | c) → (3) P(x) = Σ score → (4) P(c | x) = score_c / P(x) → (5) h_MAP = argmax score → (6) h_ML = argmax P(x | c).',
      ml: 'This is exactly what a Bayesian classifier does for one feature; Naive Bayes (Topic 24) multiplies one likelihood per feature into the score.',
      eg: 'Fever camp, low platelets: scores 0.07, 0.16, 0.03 → P(x) = 0.26 → 0.2692, 0.6154, 0.1154 → MAP = ML = Dengue.',
      tg: { plain: 'Exam question classes, avanga priors, ovvoru class-layum evidence-oda likelihood kudukkum. Ovvoru score, evidence, ovvoru posterior kanakku panni, MAP class, ML class sollanum.',
        maths: '(1) Σ P(c) = 1 check → (2) score_c = P(c) · P(x | c) → (3) P(x) = Σ score → (4) P(c | x) = score_c / P(x) → (5) h_MAP = argmax score → (6) h_ML = argmax P(x | c).',
        ml: 'Oru feature-ku Bayesian classifier pannuradhu sariyaa idhu dhaan; Naive Bayes (Topic 24) ovvoru feature-kkum oru likelihood-a score-la multiply pannum.',
        eg: 'Fever camp, low platelets: scores 0.07, 0.16, 0.03 → P(x) = 0.26 → 0.2692, 0.6154, 0.1154 → MAP = ML = Dengue.' } },
    say: 'Type one class per line: <b>name prior likelihood</b> (for example <code>Dengue 0.2 0.8</code>). Every exam step appears below, with the MAP and ML answers. Try the chips for the textbook examples.',
    say_tg: 'Line-ku oru class type pannunga: <b>name prior likelihood</b> (e.g. <code>Dengue 0.2 0.8</code>). Ovvoru exam step-um MAP, ML answers-oda keezha varum. Textbook examples-ku chips try pannunga.',
    widget(el){
      const PRESETS = [['Fever: low platelets', 'Viral 0.7 0.1\nDengue 0.2 0.8\nTyphoid 0.1 0.3'], ['Fever: joint pain', 'Viral 0.7 0.3\nDengue 0.2 0.9\nTyphoid 0.1 0.2'], ['Mitchell: cancer test +', 'cancer 0.008 0.98\nno_cancer 0.992 0.03'], ['Spam: "FREE"', 'spam 0.3 0.6\nham 0.7 0.02']];
      el.innerHTML = `<div class="chips">${PRESETS.map((p, i) => `<button data-i="${i}">${p[0]}</button>`).join('')}</div><div class="calcin"><label style="grid-column:1/-1">${L2('Classes: name prior likelihood (one per line)', 'Classes: name prior likelihood (line-ku onnu)')}<textarea data-k="db" rows="5" style="font:inherit;font-family:var(--mono);padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:#fffdf3">${PRESETS[0][1]}</textarea></label></div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('priors add to 1 and the MAP class has posterior ≥ 0.6: a clear decision', 'priors 1-ku add aagudhu, MAP class posterior ≥ 0.6: clear decision')}</span><span class="z-mid">⚠ ${L2('MAP posterior below 0.6: a close call', 'MAP posterior 0.6-ku keezha: close call')}</span><span class="z-bad">❌ ${L2('priors do not add to 1, or a number is outside 0 to 1', 'priors 1-ku add aagala, illa oru number 0–1-ku veliya')}</span></div><div class="outlab">${L2('Every class (impact table)', 'Ovvoru class (impact table)')}</div><div class="imp"></div>`;
      const ta = el.querySelector('textarea');
      const go = () => {
        const rows = String(ta.value || '').split(/\r?\n/).map(l => l.trim().split(/[\s,]+/)).filter(a => a.length >= 3 && a[0]).map(a => ({ c: a[0].replace(/[<>&"']/g, '').slice(0, 20), p: +a[1], l: +a[2] }));
        const box = el.querySelector('.mlwork');
        if (!rows.length){ box.innerHTML = `<p>${L2('Type at least one line: name prior likelihood.', 'Kammiyaa oru line type pannunga: name prior likelihood.')}</p>`; el.querySelector('.zv').innerHTML = ''; el.querySelector('.imp').innerHTML = ''; return; }
        const bad = rows.some(r => !Number.isFinite(r.p) || !Number.isFinite(r.l) || r.p < 0 || r.p > 1 || r.l < 0 || r.l > 1);
        const sp = rows.reduce((s, r) => s + (Number.isFinite(r.p) ? r.p : 0), 0);
        const sc = rows.map(r => (Number.isFinite(r.p) && Number.isFinite(r.l)) ? r.p * r.l : 0), E = sc.reduce((s, x) => s + x, 0);
        const post = sc.map(x => E > 0 ? x / E : 0);
        const iMap = sc.indexOf(Math.max(...sc)), iMl = rows.map(r => Number.isFinite(r.l) ? r.l : -1).indexOf(Math.max(...rows.map(r => Number.isFinite(r.l) ? r.l : -1)));
        const z = bad || Math.abs(sp - 1) > 0.005 || E <= 0 ? 'bad' : post[iMap] < 0.6 ? 'mid' : 'ok';
        box.innerHTML = `<ol class="mh-steps"><li><div class="mh-st">${L2('Check the priors add to 1.', 'Priors 1-ku add aagudhaa nu check.')}</div>${tex(`\\sum P(c) = ${rows.map(r => f3(r.p)).join(' + ')} = ${f3(sp)}`)}</li>
          <li><div class="mh-st">${L2('Scores: prior × likelihood.', 'Scores: prior × likelihood.')}</div>${rows.map((r, i) => tex(`\\text{${r.c.replace(/_/g, '\\_')}}:\\ ${f3(r.p)} \\times ${f3(r.l)} = ${f4(sc[i])}`)).join('')}</li>
          <li><div class="mh-st">${L2('Evidence: add the scores.', 'Evidence: scores add pannunga.')}</div>${tex(`P(x) = ${sc.map(f4).join(' + ')} = ${f4(E)}`)}</li>
          <li><div class="mh-st">${L2('Posteriors: divide each score by the evidence.', 'Posteriors: ovvoru score-ayum evidence-aal divide.')}</div>${rows.map((r, i) => tex(`P(\\text{${r.c.replace(/_/g, '\\_')}} \\mid x) = \\frac{${f4(sc[i])}}{${f4(E)}} = ${f4(post[i])}`)).join('')}</li>
          <li><div class="mh-st">${L2('MAP: the largest score.', 'MAP: periya score.')}</div>${tex(`h_{MAP} = \\text{${rows[iMap].c.replace(/_/g, '\\_')}}`)}</li>
          <li><div class="mh-st">${L2('ML: the largest likelihood (priors ignored).', 'ML: periya likelihood (priors vittudu).')}</div>${tex(`h_{ML} = \\text{${rows[iMl].c.replace(/_/g, '\\_')}}`)}</li></ol><div class="mh-ans">MAP = ${esc(rows[iMap].c)} (${f4(post[iMap])}) · ML = ${esc(rows[iMl].c)}</div>`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'bad' ? (bad ? L2('❌ Every prior and likelihood must be a number from 0 to 1.', '❌ Ovvoru prior, likelihood-um 0 to 1 number-aa irukkanum.') : L2(`❌ The priors add to ${f3(sp)}, not 1. Mutually exclusive, exhaustive classes need priors that add to 1.`, `❌ Priors ${f3(sp)}-ku add aagudhu, 1-ku illa. Mutually exclusive, exhaustive classes-ku priors 1-ku add aaganum.`)) : z === 'mid' ? L2(`⚠ MAP = <b>${esc(rows[iMap].c)}</b> but only with posterior ${f4(post[iMap])}: a close call; more evidence is needed.`, `⚠ MAP = <b>${esc(rows[iMap].c)}</b>, aana posterior ${f4(post[iMap])} mattum: close call; innum evidence venum.`) : L2(`✅ MAP = <b>${esc(rows[iMap].c)}</b> with posterior ${f4(post[iMap])}.`, `✅ MAP = <b>${esc(rows[iMap].c)}</b>, posterior ${f4(post[iMap])}.`)}${iMap !== iMl ? `<br><span class="stepinfo">${L2(`MAP and ML disagree: the prior of ${esc(rows[iMap].c)} outweighs the higher likelihood of ${esc(rows[iMl].c)}.`, `MAP, ML vera vera: ${esc(rows[iMap].c)}-oda prior ${esc(rows[iMl].c)}-oda adhiga likelihood-a mudikkudhu.`)}</span>` : ''}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('class', 'class')}</th><th>P(c)</th><th>P(x | c)</th><th>${L2('score', 'score')}</th><th>P(c | x)</th><th></th></tr>${rows.map((r, i) => `<tr class="${i === iMap ? 'cur' : ''}"><td>${esc(r.c)}</td><td>${f3(r.p)}</td><td>${f3(r.l)}</td><td>${f4(sc[i])}</td><td>${f4(post[i])}</td><td>${i === iMap ? 'MAP' : ''}${i === iMl ? ' ML' : ''}</td></tr>`).join('')}</table>`;
      };
      ta.oninput = go;
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { ta.value = PRESETS[+b.dataset.i][1]; el.querySelectorAll('.chips button').forEach(x => x.classList.toggle('on', x === b)); go(); });
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'The posterior of a positive dengue card', kind: 'Data written in the code',
    say: 'The test numbers are <b>written into the code</b>. The function <code>posterior</code> follows Bayes\' theorem line by line: the two likelihoods, the evidence by total probability, then the division. We call it for the school screening (base rate 2%) and the fever camp (20%). Press <b>Trace step by step</b> and watch <code>evidence</code> being built from its two paths.',
    say_tg: 'Test numbers <b>code-laye ezhudhirukku</b>. <code>posterior</code> function Bayes theorem-a line by line follow pannum: rendu likelihoods, total probability-aal evidence, appuram division. School screening (base rate 2%), fever camp (20%) rendukkum call pannrom. <b>Trace step by step</b> press panni <b>evidence</b> rendu paths-la irundhu epdi uruvaagudhu nu paarunga.',
    code: `${PY_POST}

sens, spec = 0.95, 0.95
for place, prior in [("school screening", 0.02), ("fever camp", 0.20)]:
    p = posterior(prior, sens, spec)
    print(place, ": prior", prior, "-> P(D | +) =", round(p, 4))

print("P(+ | D) =", sens, "but P(D | +) at school =", round(posterior(0.02, sens, spec), 4))`,
    vars: [['sens', 'sensitivity P(+ | D)', 'from the test box', '0.95'], ['spec', 'specificity P(− | ¬D)', 'from the test box', '0.95'], ['prior', 'base rate P(D) of the group', 'loop over two places', '0.02, 0.20'], ['like_h', 'false positive rate P(+ | ¬D)', '<code>1 - spec</code>', '0.05'], ['evidence', 'P(+): both paths to a positive', '<code>like_d * prior + like_h * (1 - prior)</code>', '0.068, 0.23'], ['p', 'posterior P(D | +)', '<code>like_d * prior / evidence</code>', '0.2794, 0.8261']],
    vars_tg: [['sensitivity P(+ | D)', 'test box-la irundhu'], ['specificity P(− | ¬D)', 'test box-la irundhu'], ['group-oda base rate P(D)', 'rendu idangal mela loop'], ['false positive rate P(+ | ¬D)', '<code>1 - spec</code>'], ['P(+): positive-ku rendu paths', '<code>like_d * prior + like_h * (1 - prior)</code>'], ['posterior P(D | +)', '<code>like_d * prior / evidence</code>']],
    help: { problem: 'A dengue card has sensitivity 0.95 and specificity 0.95. Find P(D | +) when the base rate is 2% and when it is 20%.',
      formulas: [[R`P(D \mid +) = \frac{\text{sens}\cdot p}{\text{sens}\cdot p + (1 - \text{spec})(1 - p)}`, L2s('Bayes for a positive test', 'positive test-ku Bayes')]],
      steps: [['School: evidence.', R`0.95 \times 0.02 + 0.05 \times 0.98 = 0.068`], ['School: posterior.', R`0.019 / 0.068 = 0.2794`], ['Camp: evidence.', R`0.95 \times 0.2 + 0.05 \times 0.8 = 0.23`], ['Camp: posterior.', R`0.19 / 0.23 = 0.8261`]],
      answer: 'P(D | +) = 0.2794 at school and 0.8261 at the fever camp, while P(+ | D) = 0.95 in both.',
      tg: { problem: 'Dengue card sensitivity 0.95, specificity 0.95. Base rate 2%, 20%-ku P(D | +) kandupidinga.',
        steps: ['School: evidence.', 'School: posterior.', 'Camp: evidence.', 'Camp: posterior.'],
        answer: 'School-la P(D | +) = 0.2794, fever camp-la 0.8261; rendu idathulayum P(+ | D) = 0.95.' } } },

  { t: 'Updating with every new test', kind: 'Data written in the code',
    say: 'Arun gets four cards one after another: <b>+ + − +</b>. The function <code>update</code> chooses the likelihoods for a positive or a negative result, and the loop feeds each posterior back as the next prior. Watch <code>p</code> climb, fall and climb again.',
    say_tg: 'Arun-ku naalu cards onnukkappuram onnaa: <b>+ + − +</b>. <code>update</code> function positive illa negative-ku likelihoods choose pannum, loop ovvoru posterior-ayum adutha prior-aa thirumba kudukkum. <code>p</code> yeri, irangi, thirumba yerradha paarunga.',
    code: `${PY_UPD}

p = 0.02
print("start: prior =", p)
for k, r in enumerate(["+", "+", "-", "+"], start=1):
    p = update(p, 0.95, 0.95, r)
    print("test", k, r, "-> P(D) =", round(p, 4))`,
    vars: [['p', 'the current belief P(D | results so far)', 'starts at the base rate, then <code>p = update(p, ...)</code>', '0.02 → 0.2794 → …'], ['r', 'the result of this test', 'from the list', '"+" or "-"'], ['like_d', 'P(r | D)', 'sens for +, 1 − sens for −', '0.95 / 0.05'], ['like_h', 'P(r | ¬D)', '1 − spec for +, spec for −', '0.05 / 0.95'], ['evidence', 'P(r) with the current prior', 'both paths added', '0.068, 0.3015, …'], ['k', 'test number', '<code>enumerate(..., start=1)</code>', '1 … 4']],
    vars_tg: [['ippo nambikkai P(D | ippo varaikkum results)', 'base rate-la start, appuram <code>p = update(p, ...)</code>'], ['indha test-oda result', 'list-la irundhu'], ['P(r | D)', '+-ku sens, −-ku 1 − sens'], ['P(r | ¬D)', '+-ku 1 − spec, −-ku spec'], ['ippo prior-oda P(r)', 'rendu paths add'], ['test number', '<code>enumerate(..., start=1)</code>']],
    help: { problem: 'Base rate 0.02, card 0.95 / 0.95. Find the belief after the results +, +, −, +.',
      formulas: [[R`p_k = \frac{P(r_k \mid D)p_{k-1}}{P(r_k \mid D)p_{k-1} + P(r_k \mid \neg D)(1 - p_{k-1})}`, L2s('one update', 'oru update')]],
      steps: [['Test 1 (+).', R`\tfrac{0.95 \times 0.02}{0.068} = 0.2794`], ['Test 2 (+).', R`\tfrac{0.95 \times 0.2794}{0.3015} = 0.8805`], ['Test 3 (−): likelihoods 0.05 and 0.95.', R`\tfrac{0.05 \times 0.8805}{0.05 \times 0.8805 + 0.95 \times 0.1195} = 0.2794`], ['Test 4 (+).', R`0.8805 \text{ again}`]],
      answer: '0.2794, 0.8805, 0.2794, 0.8805: a − exactly cancels a + because this card has sens = spec (LR+ × LR− = 19 × 1/19 = 1).',
      tg: { problem: 'Base rate 0.02, card 0.95 / 0.95. +, +, −, + results-ku appuram nambikkai kandupidinga.',
        steps: ['Test 1 (+).', 'Test 2 (+).', 'Test 3 (−): likelihoods 0.05, 0.95.', 'Test 4 (+).'],
        answer: '0.2794, 0.8805, 0.2794, 0.8805: indha card-ku sens = spec, so oru − oru +-a sariyaa cancel pannum (LR+ × LR− = 19 × 1/19 = 1).' } } },

  { t: 'Check Bayes by counting: a numpy simulation', kind: 'Library: numpy',
    say: 'Do we trust the formula? Let the computer <b>create 2 lakh children</b>: each has dengue with chance 0.02, then gets a card that is positive with chance 0.95 (dengue) or 0.05 (healthy). Then just <b>count</b>: among positive cards, what share have dengue? The seed (23) makes the run repeatable. numpy works on whole arrays, so press <b>Run</b>.',
    say_tg: 'Formula-va nambalaamaa? Computer <b>2 lakh kuzhandhaigal-a create</b> pannattum: ovvoruvarukkum 0.02 chance-la dengue, appuram card positive aaga chance 0.95 (dengue) illa 0.05 (healthy). Appuram <b>count</b> mattum: positive cards-la evlo pangu dengue? Seed (23) run-a repeat panna mudiyura maadhiri vekkum. numpy mottha arrays-la work pannum, so <b>Run</b> press pannunga.',
    code: `import numpy as np

rng = np.random.default_rng(23)
N = 200000
dengue = rng.random(N) < 0.02                    # True for about 2% of children
u = rng.random(N)
positive = np.where(dengue, u < 0.95, u < 0.05)  # sens 0.95, false positive rate 0.05

n_pos = positive.sum()
n_both = (dengue & positive).sum()
print("children with dengue:", dengue.sum())
print("positive cards:", n_pos)
print("dengue among positives:", n_both)
print("P(D | +) by counting:", round(n_both / n_pos, 4))
print("P(D | +) by Bayes:   ", round(0.95 * 0.02 / (0.95 * 0.02 + 0.05 * 0.98), 4))`,
    vars: [['rng', 'a random number generator with a fixed seed', '<code>np.random.default_rng(23)</code>', '—'], ['dengue', 'array of N True/False: who has dengue', '<code>rng.random(N) &lt; 0.02</code>', 'about 2% True'], ['u', 'one uniform random number per child for the card', '<code>rng.random(N)</code>', '—'], ['positive', 'array: whose card is positive', '<code>np.where(dengue, u &lt; 0.95, u &lt; 0.05)</code>', 'TP + FP'], ['n_pos', 'number of positive cards', '<code>positive.sum()</code>', 'about 6.8% of N'], ['n_both', 'number with dengue and a positive card', '<code>(dengue &amp; positive).sum()</code>', 'about 1.9% of N']],
    vars_tg: [['fixed seed-oda random number generator', '<code>np.random.default_rng(23)</code>'], ['N True/False array: yaarukku dengue', '<code>rng.random(N) &lt; 0.02</code>'], ['card-ku ovvoru kuzhandhai-kkum oru uniform random number', '<code>rng.random(N)</code>'], ['array: yaaroda card positive', '<code>np.where(dengue, u &lt; 0.95, u &lt; 0.05)</code>'], ['positive cards ennikkai', '<code>positive.sum()</code>'], ['dengue-um positive card-um irukuravanga ennikkai', '<code>(dengue &amp; positive).sum()</code>']],
    help: { problem: 'Simulate 200 000 children (base rate 0.02, card 0.95 / 0.95) and estimate P(D | +) by counting. Compare with Bayes.',
      formulas: [[R`\hat P(D \mid +) = \frac{\#\{D \text{ and } +\}}{\#\{+\}}`, L2s('the posterior as a share of counts', 'counts-oda pangu-aa posterior')]],
      steps: [['Expected dengue cases.', R`200000 \times 0.02 = 4000 \ (\text{simulated: } 4012)`], ['Expected positive cards.', R`200000 \times 0.068 = 13600 \ (\text{simulated: } 13561)`], ['Expected true positives.', R`200000 \times 0.019 = 3800 \ (\text{simulated: } 3781)`], ['Counting vs formula.', R`\tfrac{3781}{13561} = 0.2788 \approx 0.2794`]],
      answer: 'By counting 0.2788, by Bayes 0.2794: the formula is just counting in advance.',
      tg: { problem: '200 000 kuzhandhaigal-a simulate panni (base rate 0.02, card 0.95 / 0.95) count panni P(D | +) estimate pannunga. Bayes-oda compare pannunga.',
        steps: ['Expected dengue cases.', 'Expected positive cards.', 'Expected true positives.', 'Counting vs formula.'],
        answer: 'Counting-la 0.2788, Bayes-la 0.2794: formula = munnaadiye count panradhu.' } } },

  { t: 'A pandas table for several classes: MAP and ML', kind: 'Library: pandas',
    say: 'Three causes of fever with their priors, and the likelihood of two kinds of evidence in each. For each evidence the program builds a <b>pandas DataFrame</b> with the columns prior, likelihood, score = prior × likelihood and posterior = score ÷ sum, and prints the MAP and ML classes. Look at "joint pain": MAP and ML disagree. The first run loads pandas (a few seconds).',
    say_tg: 'Fever-ku moonu causes, avanga priors, ovvoru class-layum rendu vidha evidence-oda likelihood. Ovvoru evidence-kkum program prior, likelihood, score = prior × likelihood, posterior = score ÷ koottu columns-oda <b>pandas DataFrame</b> kattum, MAP, ML classes print pannum. "joint pain"-a paarunga: MAP, ML vera vera. First run-la pandas load aaga konjam seconds aagum.',
    code: `import pandas as pd

prior = {"Viral": 0.70, "Dengue": 0.20, "Typhoid": 0.10}
likelihood = {
    "low platelets": {"Viral": 0.10, "Dengue": 0.80, "Typhoid": 0.30},
    "joint pain":    {"Viral": 0.30, "Dengue": 0.90, "Typhoid": 0.20},
}

for evidence, like in likelihood.items():
    df = pd.DataFrame({"prior": prior, "likelihood": like})
    df["score"] = df["prior"] * df["likelihood"]
    df["posterior"] = (df["score"] / df["score"].sum()).round(4)
    print("Evidence:", evidence, "  P(x) =", round(df["score"].sum(), 4))
    print(df)
    print("MAP:", df["score"].idxmax(), "  ML:", df["likelihood"].idxmax())
    print()`,
    vars: [['prior', 'dictionary: class → P(c)', 'share of each disease among camp patients', 'P(c)'], ['like', 'dictionary: class → P(x | c) for this evidence', '<code>likelihood[evidence]</code>', 'P(x | c)'], ['df', 'one row per class', '<code>pd.DataFrame({...})</code>: dictionary keys become the index', '3 rows'], ['score', 'prior × likelihood', 'column multiplication', 'P(c) P(x | c)'], ['posterior', 'score ÷ sum of scores', '<code>df["score"] / df["score"].sum()</code>', 'P(c | x)'], ['idxmax()', 'the row label (class) with the largest value', 'MAP on score, ML on likelihood', 'h_MAP, h_ML']],
    vars_tg: [['dictionary: class → P(c)', 'camp patients-la ovvoru disease pangu'], ['dictionary: class → indha evidence-ku P(x | c)', '<code>likelihood[evidence]</code>'], ['ovvoru class-kkum oru row', '<code>pd.DataFrame({...})</code>: dictionary keys index aagum'], ['prior × likelihood', 'column multiplication'], ['score ÷ scores koottu', '<code>df["score"] / df["score"].sum()</code>'], ['periya value irukura row label (class)', 'score-la MAP, likelihood-la ML']],
    help: { problem: 'Priors Viral 0.7, Dengue 0.2, Typhoid 0.1. Likelihoods of low platelets 0.1, 0.8, 0.3 and of joint pain 0.3, 0.9, 0.2. Find all posteriors, the MAP and the ML class for each evidence.',
      formulas: [[R`P(c \mid x) = \frac{P(c)P(x \mid c)}{\sum_{c'} P(c')P(x \mid c')}`, L2s('multi-class Bayes', 'multi-class Bayes')]],
      steps: [['Low platelets: scores and evidence.', R`0.07 + 0.16 + 0.03 = 0.26`], ['Low platelets: posteriors.', R`0.2692,\ 0.6154,\ 0.1154 \Rightarrow \text{MAP} = \text{ML} = \text{Dengue}`], ['Joint pain: scores and evidence.', R`0.21 + 0.18 + 0.02 = 0.41`], ['Joint pain: posteriors.', R`0.5122,\ 0.4390,\ 0.0488 \Rightarrow \text{MAP} = \text{Viral},\ \text{ML} = \text{Dengue}`]],
      answer: 'Low platelets: Dengue (0.6154) by both rules. Joint pain: MAP Viral (0.5122), ML Dengue.',
      tg: { problem: 'Priors Viral 0.7, Dengue 0.2, Typhoid 0.1. Low platelets likelihoods 0.1, 0.8, 0.3; joint pain 0.3, 0.9, 0.2. Ovvoru evidence-kkum ella posteriors, MAP, ML class kandupidinga.',
        steps: ['Low platelets: scores, evidence.', 'Low platelets: posteriors.', 'Joint pain: scores, evidence.', 'Joint pain: posteriors.'],
        answer: 'Low platelets: rendu rule-layum Dengue (0.6154). Joint pain: MAP Viral (0.5122), ML Dengue.' } } },

  { t: 'Your own test: the base-rate curve', kind: 'Data typed by the user',
    say: 'A real-world check before buying a screening kit. The program reads the <b>sensitivity</b> and <b>specificity</b> with <code>input()</code>, prints P(D | +) and P(D | −) for several base rates, the <b>break-even base rate</b>, and plots the posterior against the base rate with the 0.5 line. Change the input box (try specificity 0.99) and run again.',
    say_tg: 'Screening kit vaangradhukku munnaadi real-world check. Program <b>sensitivity</b>, <b>specificity</b>-a <code>input()</code>-la padichu, sila base rates-ku P(D | +), P(D | −), <b>break-even base rate</b> print panni, base rate vs posterior-a 0.5 line-oda plot pannum. Input box-a maathi (specificity 0.99 try pannunga) thirumba run pannunga.',
    input: `0.95
0.95`,
    code: `import numpy as np
import matplotlib.pyplot as plt

sens = float(input("Sensitivity: "))
spec = float(input("Specificity: "))
print()

def post_pos(p):
    return sens * p / (sens * p + (1 - spec) * (1 - p))

def post_neg(p):
    return (1 - sens) * p / ((1 - sens) * p + spec * (1 - p))

print("base rate   P(D | +)   P(D | -)")
for p in [0.001, 0.01, 0.02, 0.05, 0.2, 0.5]:
    print(f"{p:9.3f}   {post_pos(p):8.4f}   {post_neg(p):8.5f}")

p_star = (1 - spec) / (sens + 1 - spec)
print("break-even base rate (P(D | +) = 0.5):", round(p_star, 4))

ps = np.linspace(0.001, 0.5, 300)
plt.plot(ps, post_pos(ps), color="navy", label="P(D | +)")
plt.axhline(0.5, color="red", linestyle="--", label="0.5")
plt.axvline(p_star, color="orange", linestyle=":", label="break-even")
plt.xlabel("base rate P(D)")
plt.ylabel("posterior")
plt.title("Same test, different base rates")
plt.legend()
plt.show()`,
    vars: [['sens, spec', 'the test\'s sensitivity and specificity', 'two <code>float(input())</code> lines', '0.95, 0.95'], ['post_pos(p)', 'P(D | +) for base rate p', 'Bayes for a positive result', '0.2794 at p = 0.02'], ['post_neg(p)', 'P(D | −) for base rate p', 'likelihoods 1 − sens and spec', '0.00107 at p = 0.02'], ['p_star', 'the base rate where P(D | +) = 0.5', '<code>(1 - spec) / (sens + 1 - spec)</code>', '0.05'], ['ps', '300 base rates from 0.001 to 0.5', '<code>np.linspace</code>', 'x of the curve']],
    vars_tg: [['test-oda sensitivity, specificity', 'rendu <code>float(input())</code> lines'], ['base rate p-ku P(D | +)', 'positive result-ku Bayes'], ['base rate p-ku P(D | −)', 'likelihoods 1 − sens, spec'], ['P(D | +) = 0.5 aagura base rate', '<code>(1 - spec) / (sens + 1 - spec)</code>'], ['0.001-la irundhu 0.5 varaikkum 300 base rates', '<code>np.linspace</code>']],
    help: { problem: 'For a test with sensitivity 0.95 and specificity 0.95, tabulate P(D | +) and P(D | −) at several base rates and find the break-even base rate.',
      formulas: [[R`p^* = \frac{1 - \text{spec}}{\text{sens} + 1 - \text{spec}}`, L2s('break-even base rate', 'break-even base rate')]],
      steps: [['Base rate 0.001.', R`P(D \mid +) = 0.0187`], ['Base rate 0.02.', R`P(D \mid +) = 0.2794,\ P(D \mid -) = 0.00107`], ['Base rate 0.2.', R`P(D \mid +) = 0.8261,\ P(D \mid -) = 0.01299`], ['Break-even.', R`p^* = \frac{0.05}{1.00} = 0.05`]],
      answer: 'Posterior climbs from 0.0187 (0.1%) to 0.95 (50%); one positive is a coin toss at a base rate of 5%.',
      tg: { problem: 'Sensitivity 0.95, specificity 0.95 test-ku sila base rates-la P(D | +), P(D | −) table panni break-even base rate kandupidinga.',
        steps: ['Base rate 0.001.', 'Base rate 0.02.', 'Base rate 0.2.', 'Break-even.'],
        answer: 'Posterior 0.0187 (0.1%)-la irundhu 0.95 (50%) varaikkum yerudhu; base rate 5%-la oru positive coin toss.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `prior, sens, spec = 0.02, 0.95, 0.95
evidence = sens * prior + (1 - spec) * (1 - prior)
print(round(sens * prior / evidence, 4))`, opts: ['0.95', '0.2794', '0.019'], ans: '0.2794',
    why: 'Evidence = 0.019 + 0.049 = 0.068 and 0.019 / 0.068 = 0.2794. 0.95 is the sensitivity (the reverse condition) and 0.019 is only the joint P(D ∩ +).',
    why_tg: 'Evidence = 0.019 + 0.049 = 0.068, 0.019 / 0.068 = 0.2794. 0.95 sensitivity (reverse condition), 0.019 joint P(D ∩ +) mattum.' },
  { lv: 'b', code: `p = 0.2
odds = p / (1 - p)
print(odds)`, opts: ['0.25', '0.2', '4.0'], ans: '0.25',
    why: 'Odds = p / (1 − p) = 0.2 / 0.8 = 0.25 ("1 to 4"). 4.0 would be the odds against.',
    why_tg: 'Odds = p / (1 − p) = 0.2 / 0.8 = 0.25 ("1-ku 4"). 4.0 edhiraana odds.' },
  { lv: 'b', code: `${PY_UPD}

print(round(update(0.5, 0.95, 0.95, "+"), 2))`, opts: ['0.5', '0.95', '0.9'], ans: '0.95',
    why: 'With a 50–50 prior the prior cancels: 0.95 × 0.5 / (0.95 × 0.5 + 0.05 × 0.5) = 0.95. Only then does the posterior equal the sensitivity.',
    why_tg: '50–50 prior-la prior cancel aagum: 0.95 × 0.5 / (0.95 × 0.5 + 0.05 × 0.5) = 0.95. Appo mattum dhaan posterior = sensitivity.' },
  { lv: 'a', code: `prior = {"Viral": 0.7, "Dengue": 0.2, "Typhoid": 0.1}
like = {"Viral": 0.3, "Dengue": 0.9, "Typhoid": 0.2}
print(max(prior, key=lambda c: prior[c] * like[c]), max(like, key=like.get))`, opts: ['Viral Dengue', 'Dengue Dengue', 'Viral Viral'], ans: 'Viral Dengue',
    why: 'Scores 0.21, 0.18, 0.02: the MAP class is Viral. The largest likelihood alone is Dengue (0.9): the ML class. The big prior of Viral wins MAP.',
    why_tg: 'Scores 0.21, 0.18, 0.02: MAP class Viral. Likelihood mattum paatha periyadhu Dengue (0.9): ML class. Viral-oda periya prior MAP-a jeyikkudhu.' },
  { lv: 'a', code: `${PY_UPD}

p = 0.02
for r in ["+", "+", "-"]:
    p = update(p, 0.95, 0.95, r)
print(round(p, 4))`, opts: ['0.2794', '0.8805', '0.02'], ans: '0.2794',
    why: '0.02 → 0.2794 → 0.8805 after two positives; the negative uses likelihoods 0.05 and 0.95 and brings it back to 0.2794 (LR− = 1/19 cancels one LR+ = 19).',
    why_tg: 'Rendu positives-ku appuram 0.02 → 0.2794 → 0.8805; negative 0.05, 0.95 likelihoods use panni thirumba 0.2794-ku kondu varum (LR− = 1/19 oru LR+ = 19-a cancel pannum).' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'A disease affects <b>1%</b> of a city. A test has sensitivity 0.95 and specificity 0.95. Find <b>P(D | +)</b>.', ans: 0.161, tol: 0.002, unit: '', hint: 'Evidence = 0.95 × 0.01 + 0.05 × 0.99. Then divide the disease path by it.',
    trap: v => Math.abs(v - 0.95) < 0.002 ? 'That is the sensitivity P(+ | D), the reverse condition. Use Bayes.' : Math.abs(v - 0.0095) < 0.0005 ? 'That is the joint P(D ∩ +). Divide by the evidence 0.059.' : '',
    steps: [['Disease path.', R`0.95 \times 0.01 = 0.0095`], ['False-positive path.', R`0.05 \times 0.99 = 0.0495`], ['Evidence.', R`0.0095 + 0.0495 = 0.059`], ['Posterior.', R`\tfrac{0.0095}{0.059} = 0.1610`]], answer: 'P(D | +) = 0.161',
    tg: { q: 'Oru disease oru city-la <b>1%</b> perukku irukku. Test sensitivity 0.95, specificity 0.95. <b>P(D | +)</b> kandupidinga.', hint: 'Evidence = 0.95 × 0.01 + 0.05 × 0.99. Appuram disease path-a adhaal divide pannunga.', steps: ['Disease path.', 'False-positive path.', 'Evidence.', 'Posterior.'], answer: 'P(D | +) = 0.161', trap: 'Adhu sensitivity P(+ | D), reverse condition. Bayes use pannunga.' } },
  { lv: 'b', q: 'Fever camp: base rate 0.20, sensitivity 0.95, specificity 0.95. Find the <b>evidence P(+)</b>.', ans: 0.23, tol: 0.001, unit: '', hint: 'Add both paths: 0.95 × 0.20 + 0.05 × 0.80.',
    trap: v => Math.abs(v - 0.19) < 0.001 ? 'You added only the true positives. Add the false positives 0.05 × 0.80 = 0.04.' : '',
    steps: [['True positives.', R`0.95 \times 0.2 = 0.19`], ['False positives.', R`0.05 \times 0.8 = 0.04`], ['Evidence.', R`0.19 + 0.04 = 0.23`]], answer: 'P(+) = 0.23',
    tg: { q: 'Fever camp: base rate 0.20, sensitivity 0.95, specificity 0.95. <b>Evidence P(+)</b> kandupidinga.', hint: 'Rendu paths-ayum add pannunga: 0.95 × 0.20 + 0.05 × 0.80.', steps: ['True positives.', 'False positives.', 'Evidence.'], answer: 'P(+) = 0.23', trap: 'True positives mattum add pannirukeenga. False positives 0.05 × 0.80 = 0.04-a add pannunga.' } },
  { lv: 'b', q: 'Mitchell\'s example: P(cancer) = 0.008, P(+ | cancer) = 0.98, P(+ | ¬cancer) = 0.03. Find <b>P(cancer | +)</b>.', ans: 0.2085, tol: 0.002, unit: '', hint: 'Scores 0.98 × 0.008 and 0.03 × 0.992; divide the first by their sum.',
    trap: v => Math.abs(v - 0.98) < 0.002 ? 'That is P(+ | cancer). The question asks the reverse.' : Math.abs(v - 0.00784) < 0.0005 ? 'That is only the score (numerator). Divide by 0.0376.' : '',
    steps: [['Cancer score.', R`0.98 \times 0.008 = 0.00784`], ['No-cancer score.', R`0.03 \times 0.992 = 0.02976`], ['Evidence.', R`0.00784 + 0.02976 = 0.0376`], ['Posterior.', R`\tfrac{0.00784}{0.0376} = 0.2085`]], answer: 'P(cancer | +) = 0.2085 (h_MAP = ¬cancer)',
    tg: { q: 'Mitchell example: P(cancer) = 0.008, P(+ | cancer) = 0.98, P(+ | ¬cancer) = 0.03. <b>P(cancer | +)</b> kandupidinga.', hint: 'Scores 0.98 × 0.008, 0.03 × 0.992; first-a koottu-aal divide pannunga.', steps: ['Cancer score.', 'No-cancer score.', 'Evidence.', 'Posterior.'], answer: 'P(cancer | +) = 0.2085 (h_MAP = ¬cancer)', trap: 'Adhu P(+ | cancer). Question reverse-a kekkudhu.' } },
  { lv: 'a', q: 'Natural frequencies: <b>5000</b> people are screened, base rate 4%, sensitivity 90%, specificity 96%. <b>How many false positives</b> are expected?', ans: 192, tol: 0.5, unit: 'people', hint: 'Healthy people = 5000 × 0.96; false positive rate = 1 − 0.96 = 0.04.',
    trap: v => Math.abs(v - 180) < 0.5 ? '180 is the true positives (200 × 0.9). False positives come from the healthy branch.' : Math.abs(v - 8) < 0.5 ? 'That is 200 × 0.04: apply the false positive rate to the healthy people, not the sick.' : '',
    steps: [['Healthy people.', R`5000 \times (1 - 0.04) = 4800`], ['False positive rate.', R`1 - 0.96 = 0.04`], ['False positives.', R`4800 \times 0.04 = 192`]], answer: '192 false positives (with 180 true positives, P(D | +) = 180 / 372 = 0.4839)',
    tg: { q: 'Natural frequencies: <b>5000</b> per screen pannapadraanga, base rate 4%, sensitivity 90%, specificity 96%. <b>Evlo false positives</b> expect pannalaam?', hint: 'Healthy makkal = 5000 × 0.96; false positive rate = 1 − 0.96 = 0.04.', steps: ['Healthy makkal.', 'False positive rate.', 'False positives.'], answer: '192 false positives (180 true positives-oda, P(D | +) = 180 / 372 = 0.4839)', trap: '180 = true positives (200 × 0.9). False positives healthy branch-la irundhu varum.' } },
  { lv: 'a', q: 'A city survey gives P(D | +) = 0.1610 after one positive (base rate 1%, card 0.95 / 0.95). A <b>second, independent</b> card is also positive. Find the new posterior.', ans: 0.7848, tol: 0.003, unit: '', hint: 'Use 0.1610 as the prior: 0.95 × 0.161 / (0.95 × 0.161 + 0.05 × 0.839).',
    trap: v => Math.abs(v - 0.161) < 0.002 ? 'That is the old posterior. Apply Bayes again with it as the prior.' : Math.abs(v - 0.161 * 2) < 0.01 ? 'Posteriors do not add up test by test. Use Bayes with 0.161 as the prior.' : '',
    steps: [['New prior.', R`p_1 = 0.1610`], ['Disease path.', R`0.95 \times 0.1610 = 0.1530`], ['False-positive path.', R`0.05 \times 0.8390 = 0.0419`], ['Posterior.', R`\tfrac{0.1530}{0.1530 + 0.0419} = 0.7848`]], answer: 'P(D | +, +) = 0.7848',
    tg: { q: 'City survey-la oru positive-ku appuram P(D | +) = 0.1610 (base rate 1%, card 0.95 / 0.95). <b>Rendaavadhu, independent</b> card-um positive. Pudhu posterior kandupidinga.', hint: '0.1610-a prior-aa vechu: 0.95 × 0.161 / (0.95 × 0.161 + 0.05 × 0.839).', steps: ['Pudhu prior.', 'Disease path.', 'False-positive path.', 'Posterior.'], answer: 'P(D | +, +) = 0.7848', trap: 'Adhu pazhaiya posterior. Adha prior-aa vechu thirumba Bayes pannunga.' } },
  { lv: 'a', q: 'Odds form: prior P(D) = 0.10 and a positive test with <b>LR+ = 19</b>. Find the posterior <b>probability</b>.', ans: 0.6786, tol: 0.002, unit: '', hint: 'Prior odds 0.1 / 0.9; multiply by 19; then p = O / (1 + O).',
    trap: v => Math.abs(v - 1.9) < 0.01 ? 'You multiplied the probability by 19. Multiply the odds, then convert back.' : Math.abs(v - 2.111) < 0.01 ? 'That is the posterior odds. Convert: p = O / (1 + O).' : '',
    steps: [['Prior odds.', R`\tfrac{0.1}{0.9} = 0.1111`], ['Posterior odds.', R`0.1111 \times 19 = 2.1111`], ['Back to probability.', R`\tfrac{2.1111}{3.1111} = 0.6786`]], answer: 'P(D | +) = 0.6786',
    tg: { q: 'Odds form: prior P(D) = 0.10, positive test-oda <b>LR+ = 19</b>. Posterior <b>probability</b> kandupidinga.', hint: 'Prior odds 0.1 / 0.9; 19-aal multiply; appuram p = O / (1 + O).', steps: ['Prior odds.', 'Posterior odds.', 'Probability-ku thirumba.'], answer: 'P(D | +) = 0.6786', trap: 'Probability-a 19-aal multiply pannirukeenga. Odds-a multiply panni thirumba maathunga.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'The natural-frequency tree', q: '10 000 children, base rate 2%, sensitivity 0.95, specificity 0.95. Fill the tree box by box.',
    steps: [{ l: 'Children with dengue:', pre: R`10000 \times 0.02 =`, ans: 200, tol: 0, hint: '2% of 10 000.' },
      { l: 'True positives:', pre: R`200 \times 0.95 =`, ans: 190, tol: 0, hint: 'Sensitivity of the dengue branch.' },
      { l: 'False positives:', pre: R`9800 \times 0.05 =`, ans: 490, tol: 0, hint: 'False positive rate 1 − 0.95 on the 9 800 healthy children.' },
      { l: 'All positive cards:', pre: R`TP + FP =`, ans: 680, tol: 0, hint: '190 + 490.' },
      { l: 'Posterior P(D | +):', pre: R`\tfrac{190}{680} =`, ans: 0.2794, tol: 0.002, hint: 'Real positives ÷ all positives.' }],
    answer: '200 → 190 TP; 9 800 → 490 FP; 680 positives; P(D | +) = 0.2794.',
    tg: { t: 'Natural-frequency tree', q: '10 000 kuzhandhaigal, base rate 2%, sensitivity 0.95, specificity 0.95. Tree-a box by box fill pannunga.',
      steps: ['Dengue irukura kuzhandhaigal:', 'True positives:', 'False positives:', 'Ella positive cards:', 'Posterior P(D | +):'],
      hints: ['10 000-la 2%.', 'Dengue branch-oda sensitivity.', '9 800 healthy kuzhandhaigal mela false positive rate 1 − 0.95.', '190 + 490.', 'Nijamaana positives ÷ ella positives.'], answer: '200 → 190 TP; 9 800 → 490 FP; 680 positives; P(D | +) = 0.2794.' } },
  { lv: 'a', t: 'Three classes: low platelets', q: 'Priors Viral 0.7, Dengue 0.2, Typhoid 0.1; P(low platelets | c) = 0.1, 0.8, 0.3. Fill every step.',
    steps: [{ l: 'Score of Viral:', pre: R`0.7 \times 0.1 =`, ans: 0.07, tol: 0.0005, hint: 'Prior × likelihood.' },
      { l: 'Score of Dengue:', pre: R`0.2 \times 0.8 =`, ans: 0.16, tol: 0.0005, hint: 'Prior × likelihood.' },
      { l: 'Score of Typhoid:', pre: R`0.1 \times 0.3 =`, ans: 0.03, tol: 0.0005, hint: 'Prior × likelihood.' },
      { l: 'Evidence:', pre: R`P(x) =`, ans: 0.26, tol: 0.0005, hint: 'Add the three scores.' },
      { l: 'Posterior of Dengue:', pre: R`P(\text{Dengue} \mid x) =`, ans: 0.6154, tol: 0.002, hint: '0.16 ÷ 0.26.' }],
    answer: 'Scores 0.07, 0.16, 0.03; P(x) = 0.26; P(Dengue | x) = 0.6154: the MAP (and ML) class is Dengue.',
    tg: { t: 'Moonu classes: low platelets', q: 'Priors Viral 0.7, Dengue 0.2, Typhoid 0.1; P(low platelets | c) = 0.1, 0.8, 0.3. Ovvoru step-um fill pannunga.',
      steps: ['Viral score:', 'Dengue score:', 'Typhoid score:', 'Evidence:', 'Dengue-oda posterior:'],
      hints: ['Prior × likelihood.', 'Prior × likelihood.', 'Prior × likelihood.', 'Moonu scores-ayum add pannunga.', '0.16 ÷ 0.26.'], answer: 'Scores 0.07, 0.16, 0.03; P(x) = 0.26; P(Dengue | x) = 0.6154: MAP (ML-um) class Dengue.' } },
  { lv: 'a', t: 'Mitchell\'s cancer test', q: 'P(cancer) = 0.008, P(+ | cancer) = 0.98, P(− | ¬cancer) = 0.97. A patient tests positive.',
    steps: [{ l: 'P(+ | cancer) P(cancer):', pre: R`0.98 \times 0.008 =`, ans: 0.00784, tol: 0.00005, hint: 'Sensitivity × prior.' },
      { l: 'P(+ | ¬cancer) P(¬cancer):', pre: R`0.03 \times 0.992 =`, ans: 0.02976, tol: 0.00005, hint: 'P(+ | ¬cancer) = 1 − 0.97 = 0.03.' },
      { l: 'Evidence P(+):', pre: R`P(+) =`, ans: 0.0376, tol: 0.0001, hint: 'Add the two products.' },
      { l: 'P(cancer | +):', pre: R`\tfrac{0.00784}{0.0376} =`, ans: 0.2085, tol: 0.002, hint: 'Divide the cancer product by the evidence.' }],
    answer: '0.00784 < 0.02976, so h_MAP = ¬cancer; P(cancer | +) = 0.2085.',
    tg: { t: 'Mitchell-oda cancer test', q: 'P(cancer) = 0.008, P(+ | cancer) = 0.98, P(− | ¬cancer) = 0.97. Oru patient-ku positive.',
      steps: ['P(+ | cancer) P(cancer):', 'P(+ | ¬cancer) P(¬cancer):', 'Evidence P(+):', 'P(cancer | +):'],
      hints: ['Sensitivity × prior.', 'P(+ | ¬cancer) = 1 − 0.97 = 0.03.', 'Rendu products-ayum add pannunga.', 'Cancer product-a evidence-aal divide.'], answer: '0.00784 < 0.02976, so h_MAP = ¬cancer; P(cancer | +) = 0.2085.' } },
];

/* ---------- Try it yourself ---------- */
const SPAM_IN1 = `0.3
3
FREE 0.60 0.02
WIN 0.40 0.01
meeting 0.01 0.10
FREE`;
const SPAM_IN2 = `0.3
3
FREE 0.60 0.02
WIN 0.40 0.01
meeting 0.01 0.10
meeting`;
const SPAM_IN3 = `0.3
3
FREE 0.60 0.02
WIN 0.40 0.01
meeting 0.01 0.10
WIN`;
const PROJ_TAIL = `
c = natural_counts(10000, 0.02, 0.95, 0.95)
print("TP", round(c["tp"]), "FN", round(c["fn"]), "FP", round(c["fp"]), "TN", round(c["tn"]))
pos = c["tp"] + c["fp"]
print("PPV =", round(c["tp"] / pos, 4) if pos else 0)
path = belief_path(0.02, 0.95, 0.95, ["+", "+", "+"])
print("beliefs:", [round(p, 4) for p in path])
print("ensemble vote:", bayes_optimal([0.4, 0.3, 0.3], ["+", "-", "-"]))`;

const TRYIT = [
  { label: 'Basic', title: 'The evidence P(+)', task: 'Complete <code>evidence(prior, sens, spec)</code>: return P(+) = sens × prior + (1 − spec) × (1 − prior), the total chance of a positive test. The checks also call it with other numbers.',
    starter: `def evidence(prior, sens, spec):
    # add the two paths to a positive: true positives + false positives
    return 0

print("P(+) =", round(evidence(0.02, 0.95, 0.95), 4))`, input: '',
    tests: [['school: P(+) = 0.068', 'abs(evidence(0.02, 0.95, 0.95) - 0.068) < 1e-9'], ['fever camp: P(+) = 0.23', 'abs(evidence(0.2, 0.95, 0.95) - 0.23) < 1e-9'], ['Mitchell: P(+) = 0.0376', 'abs(evidence(0.008, 0.98, 0.97) - 0.0376) < 1e-9'], ['prints P(+) = 0.068', /P\(\+\) = 0\.068/]],
    hint: 'return sens * prior + (1 - spec) * (1 - prior)',
    sol: `def evidence(prior, sens, spec):
    return sens * prior + (1 - spec) * (1 - prior)

print("P(+) =", round(evidence(0.02, 0.95, 0.95), 4))`,
    tg: { task: '<code>evidence(prior, sens, spec)</code>-a complete pannunga: P(+) = sens × prior + (1 − spec) × (1 − prior), positive test-oda mottha chance return pannanum. Checks vera numbers-oda-um call pannum.', plan: 'True-positive path sens × prior → false-positive path (1 − spec) × (1 − prior) → rendaiyum add panni return.', hint: 'return sens * prior + (1 - spec) * (1 - prior)' } },

  { label: 'Basic', title: 'The posterior P(D | +)', task: 'Write <code>posterior(prior, sens, spec)</code> that returns P(D | +) by Bayes\' theorem. Do not use the word "accuracy" anywhere: only the prior and the two likelihoods.',
    starter: `def posterior(prior, sens, spec):
    # like_d = P(+ | D), like_h = P(+ | not D)
    # evidence = both paths;  return the D path / evidence
    return prior

print("P(D | +) =", round(posterior(0.02, 0.95, 0.95), 4))`, input: '',
    tests: [['school: 0.2794', 'abs(posterior(0.02, 0.95, 0.95) - 0.2794) < 1e-4'], ['fever camp: 0.8261', 'abs(posterior(0.2, 0.95, 0.95) - 0.8261) < 1e-4'], ['Mitchell: 0.2085', 'abs(posterior(0.008, 0.98, 0.97) - 0.2085) < 1e-4'], ['prior 0.5 gives the sensitivity', 'abs(posterior(0.5, 0.9, 0.9) - 0.9) < 1e-9'], ['prints 0.2794', /0\.2794/]],
    hint: 'evidence = sens * prior + (1 - spec) * (1 - prior) · return sens * prior / evidence',
    sol: `${PY_POST}

print("P(D | +) =", round(posterior(0.02, 0.95, 0.95), 4))`,
    tg: { task: 'Bayes theorem-aal P(D | +) return pannura <code>posterior(prior, sens, spec)</code> ezhudhunga. "accuracy" word enga-yum use pannaadheenga: prior, rendu likelihoods mattum.', plan: 'like_d = sens, like_h = 1 − spec → evidence = rendu paths → like_d × prior ÷ evidence return.', hint: 'evidence = sens * prior + (1 - spec) * (1 - prior) · return sens * prior / evidence' } },

  { label: 'Basic', title: 'Bayes in odds form', task: 'Write three functions: <code>to_odds(p)</code> = p / (1 − p), <code>to_prob(o)</code> = o / (1 + o), and <code>post_by_odds(prior, lr)</code> that converts the prior to odds, multiplies by the likelihood ratio and converts back to a probability.',
    starter: `def to_odds(p):
    return 0

def to_prob(o):
    return 0

def post_by_odds(prior, lr):
    # odds -> multiply by lr -> probability
    return 0

print(round(post_by_odds(0.02, 19), 4))`, input: '',
    tests: [['to_odds(0.2) = 0.25', 'abs(to_odds(0.2) - 0.25) < 1e-9'], ['to_prob(1) = 0.5 and to_prob(3) = 0.75', 'abs(to_prob(1) - 0.5) < 1e-9 and abs(to_prob(3) - 0.75) < 1e-9'], ['dengue card: 0.02 with LR 19 → 0.2794', 'abs(post_by_odds(0.02, 19) - 0.2794) < 1e-4'], ['prior 0.1, LR 19 → 0.6786; prior 0.2, LR 4 → 0.5', 'abs(post_by_odds(0.1, 19) - 0.6786) < 1e-4 and abs(post_by_odds(0.2, 4) - 0.5) < 1e-9'], ['prints 0.2794', /^0\.2794\s*$/]],
    hint: 'return p / (1 - p) · return o / (1 + o) · return to_prob(to_odds(prior) * lr)',
    sol: `def to_odds(p):
    return p / (1 - p)

def to_prob(o):
    return o / (1 + o)

def post_by_odds(prior, lr):
    return to_prob(to_odds(prior) * lr)

print(round(post_by_odds(0.02, 19), 4))`,
    tg: { task: 'Moonu functions ezhudhunga: <code>to_odds(p)</code> = p / (1 − p), <code>to_prob(o)</code> = o / (1 + o), <code>post_by_odds(prior, lr)</code>: prior-a odds-aa maathi, likelihood ratio-aal multiply panni, thirumba probability-aa maathanum.', plan: 'to_odds, to_prob oru line ovvonnum → post_by_odds rendaiyum use pannum: to_prob(to_odds(prior) * lr).', hint: 'return p / (1 - p) · return o / (1 + o) · return to_prob(to_odds(prior) * lr)' } },

  { label: 'Challenge', title: 'Sequential updating', task: 'Write <code>update(prior, sens, spec, result)</code> for a result <code>"+"</code> or <code>"-"</code> (choose the right likelihoods!), and <code>run(prior, sens, spec, results)</code> that returns the <b>list</b> of beliefs after each result, feeding every posterior back as the next prior.',
    starter: `def update(prior, sens, spec, result):
    # "+": like_d = sens,     like_h = 1 - spec
    # "-": like_d = 1 - sens, like_h = spec
    return prior

def run(prior, sens, spec, results):
    beliefs = []
    # for each result: prior = update(...); beliefs.append(prior)
    return beliefs

print([round(p, 4) for p in run(0.02, 0.95, 0.95, ["+", "+"])])`, input: '',
    tests: [['two positives: [0.2794, 0.8805]', 'isinstance(run(0.02, 0.95, 0.95, ["+", "+"]), list) and [round(p, 4) for p in run(0.02, 0.95, 0.95, ["+", "+"])] == [0.2794, 0.8805]'], ['a single negative: P(D | −) = 0.00107', 'abs(update(0.02, 0.95, 0.95, "-") - 0.001073) < 1e-5'], ['other test (0.9 / 0.99), + then −: 0.4762, 0.0841', 'isinstance(run(0.01, 0.9, 0.99, ["+", "-"]), list) and [round(p, 4) for p in run(0.01, 0.9, 0.99, ["+", "-"])] == [0.4762, 0.0841]'], ['no results → empty list', 'run(0.3, 0.9, 0.9, []) == []'], ['prints [0.2794, 0.8805]', /\[0\.2794, 0\.8805\]/]],
    hint: 'if result == "+": like_d, like_h = sens, 1 - spec · else: like_d, like_h = 1 - sens, spec · return like_d * prior / (like_d * prior + like_h * (1 - prior)) · in run: for r in results: prior = update(prior, sens, spec, r); beliefs.append(prior)',
    sol: `${PY_UPD}

def run(prior, sens, spec, results):
    beliefs = []
    for r in results:
        prior = update(prior, sens, spec, r)
        beliefs.append(prior)
    return beliefs

print([round(p, 4) for p in run(0.02, 0.95, 0.95, ["+", "+"])])`,
    tg: { task: '<code>"+"</code> illa <code>"-"</code> result-ku <code>update(prior, sens, spec, result)</code> (sariyaana likelihoods choose pannunga!), ovvoru result-kkum appuram nambikkai <b>list</b>-a return pannura <code>run(prior, sens, spec, results)</code> ezhudhunga; ovvoru posterior-um adutha prior-aa thirumba pogum.', plan: 'update: result-poruthu like_d, like_h → evidence → posterior. run: empty list → ovvoru r-kkum prior = update(...) → append → return.', hint: 'if result == "+": like_d, like_h = sens, 1 - spec · else: like_d, like_h = 1 - sens, spec · return like_d * prior / (like_d * prior + like_h * (1 - prior)) · run-la: for r in results: prior = update(prior, sens, spec, r); beliefs.append(prior)' } },

  { label: 'Challenge', title: 'Several classes: MAP and ML', task: 'Write <code>classify(prior, like)</code>: both are dictionaries class → number. Return a tuple <code>(map_class, ml_class, post)</code> where <code>post</code> is a dictionary class → posterior P(c | x) (scores divided by their sum).',
    starter: `prior = {"Viral": 0.7, "Dengue": 0.2, "Typhoid": 0.1}
platelets = {"Viral": 0.1, "Dengue": 0.8, "Typhoid": 0.3}

def classify(prior, like):
    # score[c] = prior[c] * like[c];  post[c] = score[c] / sum of scores
    # MAP = class with the largest score;  ML = class with the largest likelihood
    return None, None, {}

m, l, post = classify(prior, platelets)
print("MAP:", m, " ML:", l, " P(Dengue | x) =", round(post.get("Dengue", 0), 4))`, input: '',
    tests: [['low platelets: MAP = ML = Dengue', 'classify(prior, platelets)[:2] == ("Dengue", "Dengue")'], ['P(Dengue | low platelets) = 0.6154', 'abs(classify(prior, platelets)[2].get("Dengue", 0) - 0.6154) < 1e-4'], ['joint pain: MAP = Viral, ML = Dengue', 'classify(prior, {"Viral": 0.3, "Dengue": 0.9, "Typhoid": 0.2})[:2] == ("Viral", "Dengue")'], ['posteriors add to 1 (Mitchell cancer)', 'abs(sum(classify({"cancer": 0.008, "no": 0.992}, {"cancer": 0.98, "no": 0.03})[2].values()) - 1) < 1e-9 and classify({"cancer": 0.008, "no": 0.992}, {"cancer": 0.98, "no": 0.03})[0] == "no"'], ['prints MAP: Dengue', /MAP: Dengue/]],
    hint: 'score = {c: prior[c] * like[c] for c in prior} · total = sum(score.values()) · post = {c: s / total for c, s in score.items()} · return max(score, key=score.get), max(like, key=like.get), post',
    sol: `prior = {"Viral": 0.7, "Dengue": 0.2, "Typhoid": 0.1}
platelets = {"Viral": 0.1, "Dengue": 0.8, "Typhoid": 0.3}

def classify(prior, like):
    score = {c: prior[c] * like[c] for c in prior}
    total = sum(score.values())
    post = {c: s / total for c, s in score.items()}
    return max(score, key=score.get), max(like, key=like.get), post

m, l, post = classify(prior, platelets)
print("MAP:", m, " ML:", l, " P(Dengue | x) =", round(post.get("Dengue", 0), 4))`,
    tg: { task: '<code>classify(prior, like)</code> ezhudhunga: rendum class → number dictionaries. <code>(map_class, ml_class, post)</code> tuple return pannunga; <code>post</code> = class → posterior P(c | x) dictionary (scores ÷ avanga koottu).', plan: 'score dictionary → total → post dictionary → MAP = periya score, ML = periya likelihood → tuple return.', hint: 'score = {c: prior[c] * like[c] for c in prior} · total = sum(score.values()) · post = {c: s / total for c, s in score.items()} · return max(score, key=score.get), max(like, key=like.get), post' } },

  { label: 'Real-world', title: 'Spam SMS: one keyword', story: 'Selvi keeps getting "You WIN a FREE gift" messages on her phone. From her message history she knows that 30% of SMS are spam, and how often a few keywords appear in spam and in normal (ham) messages. She wants a tiny filter.',
    task: 'Read: P(spam); the number of keywords n; n lines <code>word P(word | spam) P(word | ham)</code>; then the keyword found in the new SMS. Print <code>P(spam | WORD) = 0.xxxx</code> (4 decimals) and then <code>Verdict: SPAM</code> if the posterior is above 0.5, else <code>Verdict: HAM</code>.',
    starter: `p_spam = float(input())
n = int(input())
table = {}
for _ in range(n):
    w, a, b = input().split()
    table[w] = (float(a), float(b))
word = input().strip()

# Bayes: score_spam = P(word | spam) P(spam), score_ham = P(word | ham) P(ham)
print("Verdict: ?")`, input: SPAM_IN1,
    tests: [['FREE: P(spam | FREE) = 0.9278', /P\(spam \| FREE\) = 0\.9278/], ['FREE: Verdict: SPAM', /Verdict: SPAM/], ['meeting: 0.0411 and HAM', /P\(spam \| meeting\) = 0\.0411[\s\S]*Verdict: HAM/, SPAM_IN2], ['WIN: 0.9449 and SPAM', /P\(spam \| WIN\) = 0\.9449[\s\S]*Verdict: SPAM/, SPAM_IN3]],
    hint: 'ls, lh = table[word] · a = ls * p_spam · b = lh * (1 - p_spam) · post = a / (a + b) · print(f"P(spam | {word}) = {post:.4f}") · print("Verdict:", "SPAM" if post > 0.5 else "HAM")',
    sol: `p_spam = float(input())
n = int(input())
table = {}
for _ in range(n):
    w, a, b = input().split()
    table[w] = (float(a), float(b))
word = input().strip()

ls, lh = table[word]
a = ls * p_spam
b = lh * (1 - p_spam)
post = a / (a + b)
print(f"P(spam | {word}) = {post:.4f}")
print("Verdict:", "SPAM" if post > 0.5 else "HAM")`,
    tg: { story: 'Selvi phone-la "You WIN a FREE gift" messages vandhukitte irukku. Avanga message history-la 30% SMS spam nu theriyum, sila keywords spam-la, normal (ham) messages-la evlo thadava varum nu-um theriyum. Oru chinna filter venum.',
      task: 'Padinga: P(spam); keywords ennikkai n; n lines <code>word P(word | spam) P(word | ham)</code>; appuram pudhu SMS-la irukura keyword. <code>P(spam | WORD) = 0.xxxx</code> (4 decimals) print panni, posterior 0.5-ku mela-na <code>Verdict: SPAM</code>, illa-na <code>Verdict: HAM</code>.',
      plan: 'Inputs padichaachu (starter) → table[word]-la rendu likelihoods → spam score, ham score → posterior → print → verdict.', hint: 'ls, lh = table[word] · a = ls * p_spam · b = lh * (1 - p_spam) · post = a / (a + b) · print(f"P(spam | {word}) = {post:.4f}") · print("Verdict:", "SPAM" if post > 0.5 else "HAM")' } },

  { label: 'Project', title: 'A Bayes report for a screening camp', story: 'Put the whole topic into one program, like the report Kavya\'s health centre could print after a screening camp: <b>count</b> people with a natural-frequency tree, <b>update</b> a child\'s belief test after test, and <b>combine</b> several models with the Bayes optimal (weighted) vote that leads into ensembles.',
    task: 'Complete <code>natural_counts(N, prior, sens, spec)</code> (a dict with keys <code>"tp", "fn", "fp", "tn"</code>), <code>update(prior, sens, spec, result)</code>, <code>belief_path(prior, sens, spec, results)</code> (list of beliefs) and <code>bayes_optimal(posts, preds)</code> (posts = posteriors of the hypotheses, preds = what each predicts; return the prediction with the largest total posterior). The program prints the report.',
    starter: `def natural_counts(N, prior, sens, spec):
    # d = N * prior sick people, h = N - d healthy; split each by the test
    return {"tp": 0, "fn": 0, "fp": 0, "tn": 0}

def update(prior, sens, spec, result):
    return prior

def belief_path(prior, sens, spec, results):
    return []

def bayes_optimal(posts, preds):
    # add each hypothesis' posterior to the vote of its prediction
    return None
${PROJ_TAIL}`,
    sol: `def natural_counts(N, prior, sens, spec):
    d = N * prior
    h = N - d
    return {"tp": d * sens, "fn": d * (1 - sens), "fp": h * (1 - spec), "tn": h * spec}

${PY_UPD}

def belief_path(prior, sens, spec, results):
    path = []
    for r in results:
        prior = update(prior, sens, spec, r)
        path.append(prior)
    return path

def bayes_optimal(posts, preds):
    vote = {}
    for p, v in zip(posts, preds):
        vote[v] = vote.get(v, 0) + p
    return max(vote, key=vote.get)
${PROJ_TAIL}`,
    input: '',
    tests: [['tree of 10 000 at 2%: 190, 10, 490, 9310', 'isinstance(natural_counts(10000, 0.02, 0.95, 0.95), dict) and all(abs(natural_counts(10000, 0.02, 0.95, 0.95).get(k, -1) - v) < 1e-6 for k, v in {"tp": 190, "fn": 10, "fp": 490, "tn": 9310}.items())'], ['other tree: 5000 people, 4%, 0.9, 0.96 → FP 192', 'isinstance(natural_counts(5000, 0.04, 0.9, 0.96), dict) and abs(natural_counts(5000, 0.04, 0.9, 0.96).get("fp", 0) - 192) < 1e-6 and abs(natural_counts(5000, 0.04, 0.9, 0.96).get("tp", 0) - 180) < 1e-6'], ['three positives: 0.2794, 0.8805, 0.9929', 'isinstance(belief_path(0.02, 0.95, 0.95, ["+", "+", "+"]), list) and [round(p, 4) for p in belief_path(0.02, 0.95, 0.95, ["+", "+", "+"])] == [0.2794, 0.8805, 0.9929]'], ['prior 0.1, test 0.9 / 0.9, + + −: 0.5, 0.9, 0.5', 'isinstance(belief_path(0.1, 0.9, 0.9, ["+", "+", "-"]), list) and [round(p, 4) for p in belief_path(0.1, 0.9, 0.9, ["+", "+", "-"])] == [0.5, 0.9, 0.5]'], ['Bayes optimal vote', 'bayes_optimal([0.4, 0.3, 0.3], ["+", "-", "-"]) == "-" and bayes_optimal([0.6, 0.4], ["+", "-"]) == "+" and bayes_optimal([0.2, 0.3, 0.5], ["a", "b", "a"]) == "a"'], ['prints the report', /TP 190 FN 10 FP 490 TN 9310[\s\S]*PPV = 0\.2794[\s\S]*\[0\.2794, 0\.8805, 0\.9929\][\s\S]*ensemble vote: -/]],
    hint: 'natural_counts: d = N * prior, h = N − d, then multiply by sens, 1 − sens, 1 − spec, spec. update / belief_path: the Challenge task. bayes_optimal: a dictionary vote[v] += p, then max(vote, key=vote.get).',
    tg: { story: 'Mottha topic-ayum oru program-aa serunga, screening camp-ku appuram Kavya-oda health centre print pannura report maadhiri: natural-frequency tree-aal makkala <b>count</b> pannunga, oru kuzhandhai-oda nambikkai-a test test-aa <b>update</b> pannunga, ensembles-ku kootitu pogura Bayes optimal (weighted) vote-aal sila models-a <b>combine</b> pannunga.',
      task: '<code>natural_counts(N, prior, sens, spec)</code> (<code>"tp", "fn", "fp", "tn"</code> keys irukura dict), <code>update(prior, sens, spec, result)</code>, <code>belief_path(prior, sens, spec, results)</code> (beliefs list), <code>bayes_optimal(posts, preds)</code> (posts = hypotheses posteriors, preds = ovvonnum enna predict pannudhu; periya mottha posterior irukura prediction-a return) — naalaiyum complete pannunga. Program report print pannum.',
      plan: '(1) natural_counts: d = N × prior, h = N − d, ovvonnaiyum test-aal split. (2) update: + / − likelihoods. (3) belief_path: loop, prior = update, append. (4) bayes_optimal: vote dictionary, posteriors add, max.', hint: 'natural_counts: d = N * prior, h = N − d, appuram sens, 1 − sens, 1 − spec, spec-aal multiply. update / belief_path: Challenge task. bayes_optimal: vote[v] += p dictionary, appuram max(vote, key=vote.get).' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /\bspec\s*\*\s*\(\s*1\s*-\s*prior\s*\)/, en: 'For a <b>positive</b> result the healthy path uses the false positive rate <code>(1 - spec) * (1 - prior)</code>, not <code>spec * (1 - prior)</code>. Specificity is the chance a healthy person tests <b>negative</b>.', tg: '<b>Positive</b> result-ku healthy path false positive rate <code>(1 - spec) * (1 - prior)</code> use pannum, <code>spec * (1 - prior)</code> illa. Specificity = healthy aal <b>negative</b> aagura chance.' },
  { code: /return\s+sens\s*\*\s*prior\s*(#[^\n]*)?(\n|$)/, en: 'You returned only the true-positive path (the joint P(D ∩ +)). The posterior must be <b>divided by the evidence</b>: <code>sens * prior / (sens * prior + (1 - spec) * (1 - prior))</code>.', tg: 'True-positive path (joint P(D ∩ +)) mattum return pannirukeenga. Posterior-a <b>evidence-aal divide</b> pannanum: <code>sens * prior / (sens * prior + (1 - spec) * (1 - prior))</code>.' },
  { code: /evidence\s*=\s*\w+\s*\*\s*prior\s*(#[^\n]*)?(\n|$)/, en: 'The evidence needs <b>both paths</b>: <code>like_d * prior + like_h * (1 - prior)</code>. With only the first path every posterior becomes 1.', tg: 'Evidence-ku <b>rendu paths-um</b> venum: <code>like_d * prior + like_h * (1 - prior)</code>. First path mattum-na ovvoru posterior-um 1 aagidum.' },
  { code: /\b(sens|spec|prior)\s*=\s*[1-9]\d?\s*(\n|$|#|,)/, en: 'Probabilities are fractions between 0 and 1: write <code>0.95</code>, not <code>95</code>. With percentages the "probabilities" go far above 1.', tg: 'Probabilities 0-kkum 1-kkum naduvula fractions: <code>0.95</code> ezhudhunga, <code>95</code> illa. Percentages-oda "probabilities" 1-a thaandi pogum.' },
  { code: /for\s+\w+\s+in[\s\S]*update\(/, no: /\b\w+\s*=\s*update\(/, en: 'In a sequential update the posterior must become the <b>new prior</b>: write <code>prior = update(prior, sens, spec, r)</code> inside the loop, otherwise every test starts again from the base rate.', tg: 'Sequential update-la posterior <b>pudhu prior</b> aaganum: loop-kulla <code>prior = update(prior, sens, spec, r)</code> ezhudhunga, illa-na ovvoru test-um thirumba base rate-la start aagum.' },
  { code: /max\(\s*\w+\s*\)/, en: '<code>max(d)</code> on a dictionary returns the largest <b>key</b> in alphabetical order, not the class with the largest value. Use <code>max(score, key=score.get)</code>.', tg: 'Dictionary-la <code>max(d)</code> alphabetical order-la periya <b>key</b>-a return pannum, periya value irukura class-a illa. <code>max(score, key=score.get)</code> use pannunga.' },
  { err: /KeyError/, en: '<b>KeyError</b>: the class or keyword is not a key of your dictionary. Check the spelling and capital letters (<code>"Dengue"</code> ≠ <code>"dengue"</code>), and strip spaces from <code>input()</code>.', tg: '<b>KeyError</b>: andha class illa keyword unga dictionary-la key illa. Spelling, capital letters check pannunga (<code>"Dengue"</code> ≠ <code>"dengue"</code>), <code>input()</code>-la spaces strip pannunga.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'State Bayes\' theorem and name each term.', co: 'CO3', k: 'K1',
      a: `${tex(R`P(h \mid E) = \frac{P(E \mid h)\,P(h)}{P(E)}`)} P(h) = <b>prior</b> (belief before the evidence), P(E | h) = <b>likelihood</b> (chance of the evidence if h is true), P(E) = <b>evidence</b> (total chance of E, the normalising constant), P(h | E) = <b>posterior</b> (belief after the evidence). <span class="mk">2 marks</span>`,
      tg: { q: 'Bayes theorem sollunga, ovvoru term-ukkum peru kudunga.', a: 'Formula ezhudhi, naalu terms: prior (munnaadi), likelihood (h unmai-na E chance), evidence (E mottha chance), posterior (appuram).' } },
    { q: 'Derive Bayes\' theorem from the multiplication rule.', co: 'CO3', k: 'K2',
      a: 'P(A ∩ B) = P(A | B) P(B) and also P(A ∩ B) = P(B | A) P(A). Equating: P(A | B) P(B) = P(B | A) P(A). Dividing by P(B) &gt; 0: <b>P(A | B) = P(B | A) P(A) / P(B)</b>. <span class="mk">2 marks</span>',
      tg: { q: 'Multiplication rule-la irundhu Bayes theorem derive pannunga.', a: 'Joint-a rendu order-la ezhudhi equate panni P(B)-aal divide. P(B) > 0 nu mention pannunga.' } },
    { q: 'Define prior and posterior probability with an example.', co: 'CO3', k: 'K1',
      a: 'The <b>prior</b> P(h) is the probability of a hypothesis before seeing the data; the <b>posterior</b> P(h | E) is its probability after the data. Example: P(dengue) = 0.02 among school children (prior); after a positive card P(dengue | +) = 0.2794 (posterior).',
      tg: { q: 'Prior, posterior probability-a example-oda define pannunga.', a: 'Prior = data-ku munnaadi, posterior = appuram. Dengue 0.02 → 0.2794 example.' } },
    { q: 'What is the likelihood P(E | h)? How is it different from P(h | E)?', co: 'CO3', k: 'K2',
      a: 'The likelihood is the probability of the observed evidence assuming h is true, e.g. P(+ | D) = 0.95 (the sensitivity). P(h | E) is the probability of the hypothesis given the evidence, e.g. P(D | +) = 0.2794. They are different conditionals; Bayes\' theorem converts one into the other using the prior.',
      tg: { q: 'Likelihood P(E | h) na enna? P(h | E)-la irundhu epdi vera?', a: 'Likelihood = h unmai-na evidence chance (0.95); P(h | E) = evidence kuduthaa hypothesis chance (0.2794). Bayes prior vechu maathum.' } },
    { q: 'State the law of total probability and explain its use in Bayes\' theorem.', co: 'CO3', k: 'K2',
      a: `If h<sub>1</sub>, …, h<sub>k</sub> are mutually exclusive and exhaustive, ${tex(R`P(E) = \sum_i P(E \mid h_i)P(h_i)`)}. It gives the denominator (evidence) of Bayes\' theorem, e.g. P(+) = 0.95 × 0.02 + 0.05 × 0.98 = 0.068.`,
      tg: { q: 'Law of total probability sollunga, Bayes-la adhoda use explain pannunga.', a: 'Mutually exclusive, exhaustive hypotheses mela sum; Bayes denominator. 0.068 example.' } },
    { q: 'Define sensitivity and specificity of a diagnostic test.', co: 'CO3', k: 'K1',
      a: '<b>Sensitivity</b> = P(+ | D) = TP / (TP + FN): the fraction of diseased people who test positive. <b>Specificity</b> = P(− | ¬D) = TN / (TN + FP): the fraction of healthy people who test negative. False positive rate = 1 − specificity.',
      tg: { q: 'Diagnostic test-oda sensitivity, specificity define pannunga.', a: 'Sensitivity = P(+ | D) = TP/(TP+FN); specificity = P(− | ¬D) = TN/(TN+FP); FPR = 1 − spec.' } },
    { q: 'Prevalence 2%, sensitivity 0.95, specificity 0.95. Compute P(+).', co: 'CO3', k: 'K3',
      a: `${tex(R`P(+) = 0.95 \times 0.02 + 0.05 \times 0.98 = 0.019 + 0.049 = 0.068`)} <span class="mk">2 marks</span>`,
      tg: { q: 'Prevalence 2%, sensitivity 0.95, specificity 0.95. P(+) kanakku pannunga.', a: 'Rendu paths: 0.019 + 0.049 = 0.068.' } },
    { q: 'For the data of the previous question, compute P(D | +).', co: 'CO3', k: 'K3',
      a: `${tex(R`P(D \mid +) = \frac{0.95 \times 0.02}{0.068} = \frac{0.019}{0.068} = 0.2794`)} Only about 28% of positives have the disease. <span class="mk">2 marks</span>`,
      tg: { q: 'Munnaadi question data-ku P(D | +) kanakku pannunga.', a: '0.019 / 0.068 = 0.2794; positives-la 28% dhaan disease.' } },
    { q: 'What is the base-rate fallacy?', co: 'CO3', k: 'K2',
      a: 'Ignoring the prior (base rate) and judging P(h | E) by the likelihood P(E | h) alone. Example: believing a positive dengue card means 95% chance of dengue, when with a 2% base rate the correct posterior is 0.2794.',
      tg: { q: 'Base-rate fallacy na enna?', a: 'Prior-a vittuttu likelihood-a mattum vechu posterior-a judge pannuradhu; 95% vs 0.2794 example.' } },
    { q: 'Why can a "95% accurate" test give a low posterior probability?', co: 'CO3', k: 'K2',
      a: 'When the disease is rare, the healthy group is huge, so even a 5% false positive rate produces more false positives than true positives. With 10 000 people at 2%: 190 true vs 490 false positives, so P(D | +) = 190 / 680 = 0.2794.',
      tg: { q: '"95% accurate" test yen kammi posterior kudukkalaam?', a: 'Rare disease → healthy group periyadhu → 5% FP kooda TP-a vida adhigam: 190 vs 490.' } },
    { q: 'Explain "the posterior becomes the new prior" in sequential updating.', co: 'CO3', k: 'K2',
      a: 'After evidence E<sub>1</sub> the belief P(h | E<sub>1</sub>) is used as the prior when E<sub>2</sub> arrives: P(h | E<sub>1</sub>, E<sub>2</sub>) ∝ P(E<sub>2</sub> | h) P(h | E<sub>1</sub>), valid when E<sub>1</sub>, E<sub>2</sub> are conditionally independent given h. Dengue card: 0.02 → 0.2794 → 0.8805 after two positives.',
      tg: { q: 'Sequential updating-la "posterior pudhu prior aagudhu" explain pannunga.', a: 'P(h | E1)-a E2-ku prior-aa use; conditional independence venum; 0.02 → 0.2794 → 0.8805.' } },
    { q: 'Define odds and likelihood ratio. Write Bayes\' theorem in odds form.', co: 'CO3', k: 'K2',
      a: `Odds O = p / (1 − p); likelihood ratio LR = P(E | h) / P(E | ¬h). ${tex(R`\frac{P(h \mid E)}{P(\neg h \mid E)} = \frac{P(h)}{P(\neg h)} \times \frac{P(E \mid h)}{P(E \mid \neg h)}`)} i.e. posterior odds = prior odds × LR.`,
      tg: { q: 'Odds, likelihood ratio define panni Bayes-a odds form-la ezhudhunga.', a: 'O = p/(1 − p), LR = P(E|h)/P(E|¬h), posterior odds = prior odds × LR.' } },
    { q: 'A test has sensitivity 0.9 and specificity 0.8. Find LR+ and LR−.', co: 'CO3', k: 'K3',
      a: `${tex(R`LR_+ = \frac{0.9}{1 - 0.8} = 4.5,\qquad LR_- = \frac{1 - 0.9}{0.8} = 0.125`)} <span class="mk">2 marks</span>`,
      tg: { q: 'Sensitivity 0.9, specificity 0.8 test-ku LR+, LR− kandupidinga.', a: 'LR+ = sens/(1 − spec) = 4.5; LR− = (1 − sens)/spec = 0.125.' } },
    { q: 'Define the maximum a posteriori (MAP) hypothesis.', co: 'CO3', k: 'K1',
      a: `${tex(R`h_{MAP} = \arg\max_{h \in H} P(h \mid D) = \arg\max_{h \in H} P(D \mid h)\,P(h)`)} P(D) is dropped because it does not depend on h.`,
      tg: { q: 'MAP hypothesis define pannunga.', a: 'argmax P(D | h) P(h); P(D) h-a depend pannaadhu, so drop.' } },
    { q: 'Define the maximum likelihood (ML) hypothesis. When does it equal h<sub>MAP</sub>?', co: 'CO3', k: 'K2',
      a: `${tex(R`h_{ML} = \arg\max_{h \in H} P(D \mid h)`)} It equals h<sub>MAP</sub> when every hypothesis has the same prior (uniform prior), because then P(h) is a constant factor.`,
      tg: { q: 'ML hypothesis define pannunga. Eppo h_MAP-oda equal?', a: 'argmax P(D | h); uniform prior-na MAP = ML.' } },
    { q: 'P(cancer) = 0.008, P(+ | cancer) = 0.98, P(+ | ¬cancer) = 0.03. For a positive patient, which is the MAP hypothesis?', co: 'CO3', k: 'K3',
      a: 'P(+ | cancer) P(cancer) = 0.98 × 0.008 = 0.0078; P(+ | ¬cancer) P(¬cancer) = 0.03 × 0.992 = 0.0298. Since 0.0298 &gt; 0.0078, <b>h<sub>MAP</sub> = ¬cancer</b> (P(cancer | +) = 0.21). <span class="mk">2 marks</span>',
      tg: { q: 'Mitchell cancer data-la positive patient-ku MAP hypothesis edhu?', a: '0.0078 vs 0.0298 → ¬cancer; posterior 0.21.' } },
    { q: 'What is the Bayes optimal classifier?', co: 'CO3', k: 'K2',
      a: `It predicts ${tex(R`\arg\max_{v} \sum_{h \in H} P(v \mid h)\,P(h \mid D)`)}: a vote of all hypotheses weighted by their posteriors. No other classifier using the same hypothesis space and prior performs better on average. It may disagree with h<sub>MAP</sub> (e.g. posteriors 0.4 (+), 0.3 (−), 0.3 (−) → −).`,
      tg: { q: 'Bayes optimal classifier na enna?', a: 'Posteriors-aal weight panna ella hypotheses vote; average-la best; 0.4/0.3/0.3 example-la MAP-oda vera.' } },
    { q: 'Why can the denominator P(x) be ignored when choosing the most probable class?', co: 'CO3', k: 'K2',
      a: 'P(x) = Σ P(x | c) P(c) is the same for every class c, so dividing every score by it does not change which class has the largest value: argmax P(c | x) = argmax P(x | c) P(c). It is needed only to report actual probabilities.',
      tg: { q: 'Most probable class choose panna P(x) denominator-a yen vidalaam?', a: 'Ella class-kkum ore P(x), order maaradhu; real probability venum-na mattum divide.' } },
    { q: 'How is Bayes\' theorem used in spam filtering?', co: 'CO3', k: 'K2',
      a: 'Prior P(spam) = share of spam in training messages; likelihood P(word | spam), P(word | ham) from word counts. For a new message, P(spam | word) = P(word | spam) P(spam) / P(word). Example: 0.6 × 0.3 / (0.6 × 0.3 + 0.02 × 0.7) = 0.9278 → spam.',
      tg: { q: 'Spam filtering-la Bayes theorem epdi use aagudhu?', a: 'Prior = training spam pangu, likelihoods = word counts; FREE example 0.9278.' } },
    { q: 'What is the "naive" assumption used to apply Bayes\' theorem to many features?', co: 'CO3', k: 'K2',
      a: `The features are assumed conditionally independent given the class: ${tex(R`P(x_1, \ldots, x_n \mid c) = \prod_i P(x_i \mid c)`)}, so ${tex(R`P(c \mid x) \propto P(c)\prod_i P(x_i \mid c)`)}. This is the Naive Bayes classifier (Topic 24).`,
      tg: { q: 'Niraiya features-ku Bayes apply panna use pannura "naive" assumption enna?', a: 'Class kuduthaa features conditionally independent; product of likelihoods; Naive Bayes (Topic 24).' } },
  ],
  partB: [
    { q: 'State and derive Bayes\' theorem. Explain prior, likelihood, evidence and posterior, show how the evidence is obtained by the law of total probability, and illustrate with a diagnostic test (prevalence 2%, sensitivity 95%, specificity 95%).', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Derivation</b> <span class="mk">3 marks</span> P(A ∩ B) = P(A | B)P(B) = P(B | A)P(A) ⇒ P(A | B) = P(B | A)P(A)/P(B), P(B) &gt; 0.</li>
        <li><b>Terms</b> <span class="mk">3 marks</span> prior P(h), likelihood P(E | h), evidence P(E), posterior P(h | E); posterior ∝ likelihood × prior.</li>
        <li><b>Total probability</b> <span class="mk">2 marks</span> P(E) = Σ P(E | h<sub>i</sub>)P(h<sub>i</sub>) over mutually exclusive, exhaustive h<sub>i</sub>; it normalises the posteriors.</li>
        <li><b>Example</b> <span class="mk">4 marks</span> P(+) = 0.95 × 0.02 + 0.05 × 0.98 = 0.068; P(D | +) = 0.019 / 0.068 = 0.2794; P(¬D | +) = 0.7206. Natural frequencies: 10 000 → 200 sick (190 +), 9 800 healthy (490 +); 190 / 680.</li>
        <li><b>Interpretation</b> <span class="mk">1 mark</span> P(+ | D) = 0.95 but P(D | +) = 0.28: the base rate matters.</li></ol>`,
      tg: { q: 'Bayes theorem state panni derive pannunga; terms, total probability, diagnostic test example.', a: 'Plan: derivation → 4 terms → total probability → 0.068, 0.2794 + tree (190 / 680) → base rate comment.' } },
    { q: 'A disease has prevalence 0.5%. A test has sensitivity 99% and specificity 98%. (a) Using natural frequencies for 1,00,000 people, draw the tree and find P(D | +). (b) Find P(¬D | −). (c) A second independent test of the same type is also positive: find the new posterior. (d) Comment.', marks: 15, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Tree</b> <span class="mk">4 marks</span> 1,00,000 → 500 diseased (495 +, 5 −) and 99 500 healthy (1 990 +, 97 510 −).</li>
        <li><b>(a)</b> <span class="mk">3 marks</span> P(D | +) = 495 / (495 + 1 990) = 495 / 2 485 = <b>0.1992</b>; by formula 0.00495 / (0.00495 + 0.0199) = 0.1992.</li>
        <li><b>(b)</b> <span class="mk">2 marks</span> P(¬D | −) = 97 510 / (97 510 + 5) = <b>0.99995</b>.</li>
        <li><b>(c)</b> <span class="mk">4 marks</span> Prior 0.1992: 0.99 × 0.1992 / (0.99 × 0.1992 + 0.02 × 0.8008) = 0.1972 / 0.2132 = <b>0.9249</b>.</li>
        <li><b>(d)</b> <span class="mk">2 marks</span> At a low base rate a single positive is mostly false (80% of positives are healthy); a negative is very reliable; confirm positives with an independent test.</li></ol>`,
      tg: { q: 'Prevalence 0.5%, sens 99%, spec 98%: 1 lakh tree, P(D | +), NPV, second test, comment.', a: 'Plan: 500 / 99 500 split → 495, 1 990 → 0.1992 → NPV 0.99995 → second test 0.9249 → comment.' } },
    { q: 'Explain the base-rate effect. For a test with sensitivity = specificity = 0.95, tabulate P(D | +) for base rates 0.1%, 1%, 2%, 5%, 20% and 50%. Derive the base rate at which a single positive gives a posterior of 0.5, and discuss what this means for screening programmes.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">2 marks</span> The posterior depends on the prior; for rare conditions false positives from the large healthy group dominate (base-rate fallacy).</li>
        <li><b>Table</b> <span class="mk">5 marks</span> 0.1% → 0.0187; 1% → 0.1610; 2% → 0.2794; 5% → 0.5000; 20% → 0.8261; 50% → 0.9500.</li>
        <li><b>Break-even</b> <span class="mk">3 marks</span> sens · p = (1 − spec)(1 − p) ⇒ ${tex(R`p^* = \frac{1 - \text{spec}}{\text{sens} + 1 - \text{spec}} = \frac{0.05}{1.00} = 0.05`)}.</li>
        <li><b>Screening</b> <span class="mk">3 marks</span> Below 5% most positives are false: use highly specific tests for mass screening, confirm positives with a second independent test, prefer testing high-risk groups.</li></ol>`,
      tg: { q: 'Base-rate effect explain panni table, break-even derive panni screening pathi discuss pannunga.', a: 'Plan: idea → 6 posteriors → p* = 0.05 derivation → screening advice.' } },
    { q: 'Explain sequential Bayesian updating. A patient has prior probability 0.10 of a disease. A test with sensitivity 0.9 and specificity 0.9 is applied three times (independently) with results +, +, −. Find the probability after each test, and verify the final answer using the odds form.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Principle</b> <span class="mk">3 marks</span> P(h | E<sub>1..k</sub>) ∝ P(E<sub>k</sub> | h) P(h | E<sub>1..k−1</sub>); the posterior becomes the next prior; requires conditional independence of results given h.</li>
        <li><b>Test 1 (+)</b> <span class="mk">2 marks</span> 0.9 × 0.1 / (0.09 + 0.1 × 0.9) = 0.09 / 0.18 = <b>0.5</b>.</li>
        <li><b>Test 2 (+)</b> <span class="mk">2 marks</span> 0.9 × 0.5 / (0.45 + 0.05) = <b>0.9</b>.</li>
        <li><b>Test 3 (−)</b> <span class="mk">2 marks</span> likelihoods 0.1 and 0.9: 0.1 × 0.9 / (0.09 + 0.9 × 0.1) = <b>0.5</b>.</li>
        <li><b>Odds check</b> <span class="mk">4 marks</span> prior odds 1/9; LR+ = 0.9/0.1 = 9; LR− = 0.1/0.9 = 1/9. Odds: 1/9 → 1 → 9 → 1, i.e. probabilities 0.5, 0.9, 0.5. ✓</li></ol>`,
      tg: { q: 'Sequential updating explain panni prior 0.10, test 0.9/0.9, results + + −-ku ovvoru step probability, odds form check.', a: 'Plan: principle → 0.5 → 0.9 → 0.5 → odds 1/9 × 9 × 9 × 1/9.' } },
    { q: 'Define the MAP and ML hypotheses (Mitchell, Chapter 6). Show why P(D) can be dropped in h<sub>MAP</sub>, explain when MAP and ML coincide, and work out Mitchell\'s cancer example (P(cancer) = 0.008, P(+ | cancer) = 0.98, P(− | ¬cancer) = 0.97). Also find P(cancer | +).', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>MAP</b> <span class="mk">3 marks</span> ${tex(R`h_{MAP} = \arg\max_h P(h \mid D) = \arg\max_h \frac{P(D \mid h)P(h)}{P(D)} = \arg\max_h P(D \mid h)P(h)`)}; P(D) is constant in h.</li>
        <li><b>ML</b> <span class="mk">2 marks</span> h<sub>ML</sub> = argmax P(D | h); equal to MAP when P(h) is uniform.</li>
        <li><b>Cancer scores</b> <span class="mk">3 marks</span> P(+ | cancer)P(cancer) = 0.98 × 0.008 = 0.0078; P(+ | ¬cancer)P(¬cancer) = 0.03 × 0.992 = 0.0298 ⇒ h<sub>MAP</sub> = ¬cancer; h<sub>ML</sub> = cancer (0.98 &gt; 0.03).</li>
        <li><b>Posterior</b> <span class="mk">3 marks</span> P(cancer | +) = 0.0078 / (0.0078 + 0.0298) = 0.0078 / 0.0376 = <b>0.21</b>.</li>
        <li><b>Comment</b> <span class="mk">2 marks</span> The small prior outweighs the strong likelihood; MAP learning (brute force) evaluates P(D | h)P(h) for every h in H.</li></ol>`,
      tg: { q: 'MAP, ML define panni, P(D) drop, MAP = ML eppo, Mitchell cancer example, P(cancer | +).', a: 'Plan: MAP derivation → ML + uniform prior → 0.0078 vs 0.0298 → 0.21 → comment.' } },
    { q: 'At a fever camp the priors are Viral 0.7, Dengue 0.2, Typhoid 0.1. P(low platelets | c) = 0.1, 0.8, 0.3 and P(joint pain | c) = 0.3, 0.9, 0.2. (a) Find the posteriors given low platelets. (b) Find the posteriors given joint pain and compare h<sub>MAP</sub> with h<sub>ML</sub>. (c) Assuming the two symptoms are independent within each class, find the posteriors given both.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>(a)</b> <span class="mk">4 marks</span> scores 0.07, 0.16, 0.03; P(x) = 0.26; posteriors 0.2692, 0.6154, 0.1154 ⇒ Dengue (MAP = ML).</li>
        <li><b>(b)</b> <span class="mk">4 marks</span> scores 0.21, 0.18, 0.02; P(x) = 0.41; posteriors 0.5122, 0.4390, 0.0488 ⇒ h<sub>MAP</sub> = Viral, h<sub>ML</sub> = Dengue: the large prior of Viral wins.</li>
        <li><b>(c)</b> <span class="mk">4 marks</span> scores 0.7 × 0.1 × 0.3 = 0.021, 0.2 × 0.8 × 0.9 = 0.144, 0.1 × 0.3 × 0.2 = 0.006; sum 0.171; posteriors 0.1228, <b>0.8421</b>, 0.0351 ⇒ Dengue.</li>
        <li><b>Comment</b> <span class="mk">1 mark</span> Combining evidence sharpens the decision; (c) is the Naive Bayes rule (Topic 24).</li></ol>`,
      tg: { q: 'Fever camp moonu classes: low platelets, joint pain, rendum-ku posteriors, MAP vs ML.', a: 'Plan: (a) 0.26 → 0.6154 (b) 0.41 → Viral vs Dengue (c) 0.171 → 0.8421 → Naive Bayes preview.' } },
    { q: 'Explain the Bayes optimal classifier. Show with an example that its prediction can differ from that of the MAP hypothesis. Why is it optimal, why is it rarely used directly, and how does it motivate ensemble methods?', marks: 13, co: 'CO3', k: 'K2',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">3 marks</span> ${tex(R`v_{OB} = \arg\max_{v \in V} \sum_{h \in H} P(v \mid h)P(h \mid D)`)}: the most probable classification, combining all hypotheses weighted by posterior.</li>
        <li><b>Example</b> <span class="mk">4 marks</span> P(h<sub>1</sub> | D) = 0.4 (predicts +), P(h<sub>2</sub> | D) = 0.3 (−), P(h<sub>3</sub> | D) = 0.3 (−): P(+ | D) = 0.4, P(− | D) = 0.6 ⇒ −, while h<sub>MAP</sub> = h<sub>1</sub> predicts +.</li>
        <li><b>Optimality</b> <span class="mk">2 marks</span> No other method using the same H and priors has lower expected error.</li>
        <li><b>Cost</b> <span class="mk">2 marks</span> Requires posteriors of every hypothesis in a huge H; approximations: Gibbs algorithm (sample one h by its posterior; expected error ≤ 2 × Bayes optimal), Bayesian model averaging.</li>
        <li><b>Ensembles</b> <span class="mk">2 marks</span> Bagging / random forests (equal-weight votes), boosting (weighted votes), stacking (learned weights) approximate the weighted vote of many models.</li></ol>`,
      tg: { q: 'Bayes optimal classifier explain panni MAP-oda vera aagura example, yen optimal, yen direct-aa use illa, ensembles-ku epdi motivation.', a: 'Plan: formula → 0.4/0.3/0.3 example → optimal → cost + Gibbs → bagging, boosting, stacking.' } },
    { q: 'A training set has 1000 SMS: 300 spam and 700 ham. The word "FREE" appears in 180 spam and 14 ham messages; "WIN" appears in 120 spam and 7 ham. (a) Estimate the priors and likelihoods. (b) Find P(spam | FREE) and P(spam | WIN). (c) Discuss the general Bayesian classification procedure and one practical problem.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>(a)</b> <span class="mk">4 marks</span> P(spam) = 300/1000 = 0.3, P(ham) = 0.7; P(FREE | spam) = 180/300 = 0.6, P(FREE | ham) = 14/700 = 0.02; P(WIN | spam) = 120/300 = 0.4, P(WIN | ham) = 7/700 = 0.01.</li>
        <li><b>(b)</b> <span class="mk">4 marks</span> P(spam | FREE) = 0.18 / (0.18 + 0.014) = <b>0.9278</b>; P(spam | WIN) = 0.12 / (0.12 + 0.007) = <b>0.9449</b>. Both &gt; 0.5 ⇒ spam.</li>
        <li><b>Procedure</b> <span class="mk">3 marks</span> estimate P(c) and P(x | c) by counting; score P(c)P(x | c); normalise; predict argmax (MAP).</li>
        <li><b>Problem</b> <span class="mk">2 marks</span> A word never seen in a class gives likelihood 0 and kills the score; fixed by Laplace smoothing; many words need the naive independence assumption (Topic 24).</li></ol>`,
      tg: { q: '1000 SMS training set-la priors, likelihoods estimate panni P(spam | FREE), P(spam | WIN), procedure, oru problem.', a: 'Plan: counts ÷ totals → 0.9278, 0.9449 → count, score, normalise, argmax → zero-count problem, Laplace (Topic 24).' } },
    { q: 'Write Python functions to (i) compute the posterior P(D | +) from prior, sensitivity and specificity, (ii) update the belief for a sequence of + / − results, and (iii) verify the posterior by a seeded numpy simulation. Explain each line and give the output for prior 0.02 and a 0.95 / 0.95 test.', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>posterior</b> <span class="mk">3 marks</span> <code>like_d = sens; like_h = 1 - spec; evidence = like_d*prior + like_h*(1-prior); return like_d*prior/evidence</code> → 0.2794.</li>
        <li><b>update / loop</b> <span class="mk">4 marks</span> likelihoods (sens, 1 − spec) for +, (1 − sens, spec) for −; <code>for r in results: p = update(p, sens, spec, r)</code>; + + gives 0.2794, 0.8805.</li>
        <li><b>Simulation</b> <span class="mk">4 marks</span> <code>rng = np.random.default_rng(23)</code>; <code>dengue = rng.random(N) &lt; 0.02</code>; <code>positive = np.where(dengue, u &lt; 0.95, u &lt; 0.05)</code>; estimate = (dengue &amp; positive).sum() / positive.sum() ≈ 0.279 (0.2788 for N = 2 lakh).</li>
        <li><b>Explanation</b> <span class="mk">2 marks</span> the formula is counting in advance; the seed makes the run repeatable; larger N gives a closer estimate.</li></ol>`,
      tg: { q: 'Posterior, sequential update, numpy simulation Python functions ezhudhi explain pannunga, output kudunga.', a: 'Plan: posterior 4 lines → update + loop → seeded simulation → 0.2794, 0.8805, ≈ 0.279.' } },
    { q: 'Derive Bayes\' theorem in odds form and define the likelihood ratio. Test A has sensitivity 0.95 and specificity 0.95; test B has sensitivity 0.8 and specificity 0.99. Find LR+ for each. For a prior of 2%, find the posterior after a positive A, and after positive results on both A and B (assume conditional independence). Which test is better for confirming a diagnosis, and why?', marks: 13, co: 'CO3', k: 'K3',
      a: `<ol>
        <li><b>Derivation</b> <span class="mk">3 marks</span> Divide Bayes for h by Bayes for ¬h: P(E) cancels ⇒ ${tex(R`\frac{P(h \mid E)}{P(\neg h \mid E)} = \frac{P(h)}{P(\neg h)}\cdot\frac{P(E \mid h)}{P(E \mid \neg h)}`)}.</li>
        <li><b>LRs</b> <span class="mk">2 marks</span> LR<sub>A</sub> = 0.95 / 0.05 = 19; LR<sub>B</sub> = 0.8 / 0.01 = 80.</li>
        <li><b>After A</b> <span class="mk">3 marks</span> prior odds 0.02/0.98 = 0.0204; × 19 = 0.3878 ⇒ p = 0.3878 / 1.3878 = <b>0.2794</b>.</li>
        <li><b>After A and B</b> <span class="mk">3 marks</span> 0.3878 × 80 = 31.02 ⇒ p = 31.02 / 32.02 = <b>0.9688</b>.</li>
        <li><b>Choice</b> <span class="mk">2 marks</span> B has the larger LR+ (higher specificity) so a positive B is stronger evidence; for confirming, specificity matters most; A (higher sensitivity) is better for ruling out.</li></ol>`,
      tg: { q: 'Odds form derive panni LR define; test A, B LR+; prior 2%-la A positive, A + B positive posteriors; confirm panna endha test better?', a: 'Plan: P(E) cancel derivation → 19, 80 → 0.2794 → 0.9688 → specificity confirm-ku.' } },
  ],
};

/* ---------- Animations ---------- */
const barH = (v, col, max) => `<span style="display:inline-block;width:130px;height:14px;background:#f2f4f7;border-radius:6px;vertical-align:middle;overflow:hidden"><span style="display:block;width:${Math.max(1, Math.min(100, (max > 0 ? v / max : 0) * 100)).toFixed(1)}%;height:14px;background:${col}"></span></span> <b>${f4(v)}</b>`;
const U0 = upd(P0, SE, SP, '+');
const HYP = [{ h: 'D', name: ['dengue', 'dengue'], pr: P0, l: U0.ld, s: U0.a, col: '#c9403a' }, { h: '¬D', name: ['no dengue', 'dengue illa'], pr: 1 - P0, l: U0.lh, s: U0.b, col: '#0f766e' }];
const UHEAD = [['Prior P(h)', 'Prior P(h)'], ['Likelihood P(+ | h)', 'Likelihood P(+ | h)'], ['Score = prior × likelihood', 'Score = prior × likelihood'], ['Posterior P(h | +)', 'Posterior P(h | +)']];
const updPic = st => {
  const ks = st >= 4 ? [0, 1, 2, 3] : [0, 1, 2].slice(0, Math.min(st, 2) + 1);
  const cell = (r, k) => k === 0 ? barH(r.pr, r.col, 1) : k === 1 ? barH(r.l, r.col, 1) : k === 2 ? barH(r.s, r.col, U0.e) : barH(r.s / U0.e, r.col, 1);
  const sumRow = st >= 3 ? `<tr><td><b>${L2s('sum', 'koottu')}</b></td>${ks.map(k => `<td>${k === 0 ? '1.0000' : k === 1 ? '—' : k === 2 ? `<b>${f4(U0.e)}</b> = P(+)` : '1.0000'}</td>`).join('')}</tr>` : '';
  return `<table class="t mini"><tr><th>h</th>${ks.map(k => `<th>${L2s(UHEAD[k][0], UHEAD[k][1])}</th>`).join('')}</tr>${HYP.map(r => `<tr><td><b style="color:${r.col}">${r.h}</b> ${L2s(r.name[0], r.name[1])}</td>${ks.map(k => `<td>${cell(r, k)}</td>`).join('')}</tr>`).join('')}${sumRow}</table>`;
};

const CODE_LINES = PY_TRACE.split('\n').map(esc);
const U1 = upd(P0, SE, SP, '+'), U2 = upd(U1.post, SE, SP, '+');
const codePic = (p, a, b, out) => `<div class="lhead">${L2s('Belief p = P(dengue)', 'Nambikkai p = P(dengue)')}</div><div>${barH(p, '#2e44b8', 1)}</div>${a !== undefined ? `<div class="lhead" style="margin-top:8px">${L2s('The two paths to "+"', '"+"-ku rendu paths')}</div><div><span style="color:#c9403a">D: like_d × prior</span> = ${barH(a, '#c9403a', a + b)}</div><div><span style="color:#0f766e">¬D: like_h × (1 − prior)</span> = ${barH(b, '#0f766e', a + b)}</div>` : ''}<div class="lhead" style="margin-top:8px">Output</div><div class="out">${out ? esc(out) : '&nbsp;'}</div>`;

const ANIMS = {
  /* NEW WORD: prior × likelihood, then normalise */
  update(el){
    const lines = [
      L2s('Prior: P(D) = 0.02, P(¬D) = 0.98', 'Prior: P(D) = 0.02, P(¬D) = 0.98'),
      L2s('Likelihood of a + card: P(+ | D) = 0.95, P(+ | ¬D) = 0.05', '+ card-oda likelihood: P(+ | D) = 0.95, P(+ | ¬D) = 0.05'),
      L2s('Score = prior × likelihood: 0.019 and 0.049', 'Score = prior × likelihood: 0.019, 0.049'),
      L2s('Evidence P(+) = 0.019 + 0.049 = 0.068', 'Evidence P(+) = 0.019 + 0.049 = 0.068'),
      L2s('Posterior = score ÷ evidence: 0.2794 and 0.7206', 'Posterior = score ÷ evidence: 0.2794, 0.7206'),
      L2s('Belief in dengue: 0.02 → 0.2794 (about 14 times larger)', 'Dengue mela nambikkai: 0.02 → 0.2794 (kittatthatta 14 madangu)')];
    const frames = [
      { pic: updPic(0), on: 0, upto: 1, vars: [lv('P(D)', L2s('prior: share of children with dengue', 'prior: dengue irukura kuzhandhaigal pangu'), '0.02', '2 in 100', true), lv('P(¬D)', L2s('prior of no dengue', 'dengue illaadha prior'), '0.98', '1 − 0.02')],
        cap: ['Before the card, our belief is the base rate: the red bar (dengue) is tiny, the green bar (no dengue) is almost full.', 'Card-ku munnaadi namma nambikkai base rate: red bar (dengue) romba chinnadhu, green bar (dengue illa) kittatthatta full.'] },
      { pic: updPic(1), on: 1, upto: 2, vars: [lv('P(+ | D)', L2s('sensitivity: a dengue child gets +', 'sensitivity: dengue kuzhandhai-ku +'), '0.95', L2s('test box', 'test box'), true), lv('P(+ | ¬D)', L2s('false positive rate', 'false positive rate'), '0.05', '1 − spec = 1 − 0.95', true)],
        cap: ['The likelihoods say how well each hypothesis explains a positive card: dengue explains it very well (0.95), no dengue badly (0.05).', 'Likelihoods ovvoru hypothesis-um positive card-a evlo nallaa explain pannudhu nu sollum: dengue romba nallaa (0.95), dengue illa mosamaa (0.05).'] },
      { pic: updPic(2), on: 2, upto: 3, vars: [lv(L2s('score D', 'score D'), L2s('prior × likelihood for dengue', 'dengue-ku prior × likelihood'), '0.019', '0.95 × 0.02', true), lv(L2s('score ¬D', 'score ¬D'), L2s('prior × likelihood for no dengue', 'dengue illaadhadhukku prior × likelihood'), '0.049', '0.05 × 0.98', true)],
        cap: ['Multiply. Dengue has the better likelihood, but no dengue has a 49 times bigger prior, so its score (0.049) is still larger than dengue\'s (0.019).', 'Multiply pannunga. Dengue-ku nalla likelihood, aana dengue illaadhadhukku 49 madangu periya prior, so adhoda score (0.049) innum dengue-oda (0.019)-a vida periyadhu.'] },
      { pic: updPic(3), on: 3, upto: 4, vars: [lv('P(+)', L2s('evidence: total chance of a + card', 'evidence: + card-oda mottha chance'), '0.068', '0.019 + 0.049', true)],
        cap: ['The scores add to 0.068, not 1. That sum is the evidence P(+): the chance that any child in this school gets a positive card.', 'Scores 0.068-ku add aagudhu, 1-ku illa. Andha koottu dhaan evidence P(+): indha school-la endha kuzhandhai-kkum positive card vara chance.'] },
      { pic: updPic(4), on: 4, upto: 5, vars: [lv('P(D | +)', L2s('posterior of dengue', 'dengue-oda posterior'), '0.2794', '0.019 ÷ 0.068', true), lv('P(¬D | +)', L2s('posterior of no dengue', 'dengue illaadhadhu posterior'), '0.7206', '0.049 ÷ 0.068', true)],
        cap: ['Divide each score by 0.068. The posteriors add to 1 and keep the same proportions as the scores (19 : 49).', 'Ovvoru score-ayum 0.068-aal divide pannunga. Posteriors 1-ku add aagum, scores maadhiriye adhe proportion (19 : 49).'] },
      { pic: updPic(4), on: 5, upto: 6, vars: [lv(L2s('before', 'munnaadi'), 'P(D)', '0.02', '', false), lv(L2s('after', 'appuram'), 'P(D | +)', '0.2794', '× 13.97', true), lv(L2s('still', 'innum'), 'P(¬D | +)', '0.7206', L2s('no dengue is still more likely', 'dengue illaadhadhu innum adhiga chance'), true)],
        cap: ['The positive card raised the belief in dengue about 14 times, from 2% to 28%. But no dengue is still more likely: a second test is needed.', 'Positive card dengue nambikkai-a kittatthatta 14 madangu, 2%-la irundhu 28%-ku yetthudhu. Aana dengue illaadhadhu innum adhiga chance: second test venum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* natural-frequency tree for 10 000 children */
  tree(el){
    const lines = [
      L2s('Start with 10 000 children at the school screening', 'School screening-la 10 000 kuzhandhaigal-oda start'),
      L2s('Split by the base rate: 10 000 × 0.02 = 200 dengue, 9 800 healthy', 'Base rate-aal split: 10 000 × 0.02 = 200 dengue, 9 800 healthy'),
      L2s('Dengue branch: 200 × 0.95 = 190 positive, 10 negative', 'Dengue branch: 200 × 0.95 = 190 positive, 10 negative'),
      L2s('Healthy branch: 9 800 × 0.05 = 490 positive, 9 310 negative', 'Healthy branch: 9 800 × 0.05 = 490 positive, 9 310 negative'),
      L2s('All positive cards: 190 + 490 = 680', 'Ella positive cards: 190 + 490 = 680'),
      L2s('P(D | +) = 190 / 680 = 0.2794', 'P(D | +) = 190 / 680 = 0.2794'),
      L2s('Fever camp (base rate 20%): 1 900 / (1 900 + 400) = 0.8261', 'Fever camp (base rate 20%): 1 900 / (1 900 + 400) = 0.8261')];
    const T_ = st => treeSVG({ N: 10000, p: P0, se: SE, sp: SP, stage: st });
    const frames = [
      { pic: T_(0), on: 0, upto: 1, vars: [lv('N', L2s('children screened', 'screen aana kuzhandhaigal'), '10 000', L2s('any big round number works', 'endha periya round number-um seri'), true)],
        cap: ['Imagine 10 000 real children. Counting people is easier than multiplying decimals, and the answer is the same.', '10 000 nijamaana kuzhandhaigal-a karpanai pannunga. Decimals multiply panradha vida makkala ennuradhu easy, answer adhe.'] },
      { pic: T_(1), on: 1, upto: 2, vars: [lv(L2s('dengue', 'dengue'), L2s('children with dengue', 'dengue irukura kuzhandhaigal'), '200', '10 000 × 0.02', true), lv(L2s('healthy', 'healthy'), L2s('children without dengue', 'dengue illaadha kuzhandhaigal'), '9 800', '10 000 − 200', true)],
        cap: ['The base rate splits the crowd: only 200 children have dengue; 9 800 do not.', 'Base rate kootatha pirikkudhu: 200 kuzhandhaigalukku mattum dengue; 9 800 perukku illa.'] },
      { pic: T_(2), on: 2, upto: 3, vars: [lv('TP', L2s('dengue and positive card', 'dengue, positive card'), '190', '200 × 0.95', true), lv('FN', L2s('dengue but negative card (missed)', 'dengue, aana negative card (miss)'), '10', '200 × 0.05')],
        cap: ['The card catches 95% of the 200 dengue children: 190 true positives, 10 missed.', 'Card 200 dengue kuzhandhaigal-la 95%-a pidikkum: 190 true positives, 10 miss.'] },
      { pic: T_(3), on: 3, upto: 4, vars: [lv('FP', L2s('healthy but positive card (false alarm)', 'healthy, aana positive card (false alarm)'), '490', '9 800 × 0.05', true), lv('TN', L2s('healthy and negative card', 'healthy, negative card'), '9 310', '9 800 × 0.95')],
        cap: ['5% of the 9 800 healthy children also get a positive card: 490 false alarms. A small rate of a big group is a big number.', '9 800 healthy kuzhandhaigal-la 5% perukkum positive card: 490 false alarms. Periya group-oda chinna rate = periya number.'] },
      { pic: T_(4), on: 4, upto: 5, vars: [lv(L2s('positives', 'positives'), L2s('all children with a positive card', 'positive card irukura ella kuzhandhaigal'), '680', '190 + 490', true)],
        cap: ['Arun is one of the 680 children with a positive card. We do not know which box he is in.', 'Positive card irukura 680 kuzhandhaigal-la Arun-um oruvan. Avan endha box-la nu theriyaadhu.'] },
      { pic: T_(5), on: 5, upto: 6, vars: [lv('P(D | +)', L2s('share of positives that are real', 'positives-la nijamaanadhu pangu'), '0.2794', '190 ÷ 680', true), lv(L2s('false share', 'false pangu'), L2s('positives that are false alarms', 'false alarm positives'), '0.7206', '490 ÷ 680')],
        cap: ['Only 190 of the 680 positives are real: P(D | +) = 0.2794. The same number as the formula 0.019 / 0.068.', '680 positives-la 190 dhaan nijam: P(D | +) = 0.2794. Formula 0.019 / 0.068 kudutha adhe number.'] },
      { pic: treeSVG({ N: 10000, p: PC, se: SE, sp: SP, stage: 5 }), on: 6, upto: 7, vars: [lv('TP', L2s('fever camp: real positives', 'fever camp: nijamaana positives'), '1 900', '2 000 × 0.95', true), lv('FP', L2s('fever camp: false alarms', 'fever camp: false alarms'), '400', '8 000 × 0.05'), lv('P(D | +)', L2s('Meena\'s chance', 'Meena-oda chance'), '0.8261', '1 900 ÷ 2 300', true)],
        cap: ['Same card at the fever camp (20%): 1 900 real against 400 false positives, so a positive means 0.8261. Only the base rate changed.', 'Adhe card fever camp-la (20%): 1 900 nijam vs 400 false positives, so positive na 0.8261. Base rate mattum dhaan maaruchu.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The tree, step by step', 'Tree, step by step'), speed: 3400 });
  },

  /* code trace: the sequential update loop */
  codetrace(el){
    const V = {
      p: (v, calc, hot) => lv('p', L2s('current belief P(dengue)', 'ippo nambikkai P(dengue)'), v, calc, hot),
      r: (v, hot) => lv('r', L2s('result of this test', 'indha test result'), v, L2s('from the list', 'list-la irundhu'), hot),
      prior: (v, hot) => lv('prior', L2s('the belief passed into update', 'update-ku anuppuna nambikkai'), v, L2s('argument = p', 'argument = p'), hot),
      lik: hot => lv('like_d, like_h', L2s('P(+ | D), P(+ | ¬D)', 'P(+ | D), P(+ | ¬D)'), '0.95, 0.05', 'sens, 1 − spec', hot),
      ev: (v, calc, hot) => lv('evidence', L2s('P(+) with this prior', 'indha prior-oda P(+)'), v, calc, hot),
      ret: (v, calc, hot) => lv(L2s('return', 'return'), L2s('posterior P(D | +)', 'posterior P(D | +)'), v, calc, hot),
    };
    const o1 = '+ 0.2794', o2 = '+ 0.2794\n+ 0.8805';
    const f = (on, pic, vars, cap) => ({ on, pic, vars, cap });
    const frames = [
      f([0, 1, 2, 3, 4, 5, 6], codePic(0), [], ['Python reads the definition of <code>update</code>. Nothing runs yet; the function waits to be called.', 'Python <code>update</code>-oda definition-a padikkum. Ippo edhuvum run aagala; function call-ku kaathirukkum.']),
      f(8, codePic(P0), [V.p('0.02', L2s('base rate', 'base rate'), true)], ['<code>p = 0.02</code>: start from the base rate of the school screening.', '<code>p = 0.02</code>: school screening base rate-la start.']),
      f(9, codePic(P0), [V.p('0.02', ''), V.r('"+"', true)], ['The loop takes the first result: <code>r = "+"</code>.', 'Loop first result-a edukkum: <code>r = "+"</code>.']),
      f(10, codePic(P0), [V.prior('0.02', true), V.r('"+"')], ['<code>update(p, 0.95, 0.95, r)</code> is called with prior = 0.02.', '<code>update(p, 0.95, 0.95, r)</code> prior = 0.02-oda call aagudhu.']),
      f(1, codePic(P0), [V.prior('0.02'), lv('result == "+"', L2s('is the card positive?', 'card positive-aa?'), 'True', '', true)], ['<code>result == "+"</code> is True, so we take the likelihoods of a positive card.', '<code>result == "+"</code> True, so positive card-oda likelihoods edukkurom.']),
      f(2, codePic(P0), [V.lik(true)], ['<code>like_d = sens = 0.95</code> and <code>like_h = 1 - spec = 0.05</code>.', '<code>like_d = sens = 0.95</code>, <code>like_h = 1 - spec = 0.05</code>.']),
      f(5, codePic(P0, U1.a, U1.b), [V.lik(), V.ev(f4(U1.e), '0.95 × 0.02 + 0.05 × 0.98', true)], ['Evidence = dengue path 0.019 + healthy path 0.049 = 0.068 (law of total probability).', 'Evidence = dengue path 0.019 + healthy path 0.049 = 0.068 (law of total probability).']),
      f(6, codePic(P0, U1.a, U1.b), [V.ev(f4(U1.e), ''), V.ret(f4(U1.post), '0.019 ÷ 0.068', true)], ['Return the dengue path divided by the evidence: 0.2794.', 'Dengue path-a evidence-aal divide panni return: 0.2794.']),
      f(10, codePic(U1.post), [V.p(f4(U1.post), L2s('returned value stored back in p', 'return aana value p-la store'), true)], ['Back in the loop, <code>p = ...</code> stores 0.2794. <b>The posterior has become the new prior.</b>', 'Loop-la thirumba, <code>p = ...</code> 0.2794-a store pannum. <b>Posterior pudhu prior aagiduchu.</b>']),
      f(11, codePic(U1.post, undefined, undefined, o1), [V.p(f4(U1.post), '')], ['<code>print(r, round(p, 4))</code> prints <code>+ 0.2794</code>.', '<code>print(r, round(p, 4))</code> <code>+ 0.2794</code> print pannum.']),
      f(9, codePic(U1.post, undefined, undefined, o1), [V.p(f4(U1.post), ''), V.r('"+"', true)], ['Second iteration: the next card is also positive.', 'Second iteration: adutha card-um positive.']),
      f([10, 1, 2], codePic(U1.post, undefined, undefined, o1), [V.prior(f4(U1.post), true), V.lik()], ['update is called again, now with prior = 0.2794; the likelihoods are the same 0.95 and 0.05.', 'update thirumba call aagudhu, ippo prior = 0.2794; likelihoods adhe 0.95, 0.05.']),
      f(5, codePic(U1.post, U2.a, U2.b, o1), [V.ev(f4(U2.e), '0.95 × 0.2794 + 0.05 × 0.7206', true)], ['Evidence = 0.2654 + 0.0360 = 0.3015. The dengue path is now much larger than the healthy path.', 'Evidence = 0.2654 + 0.0360 = 0.3015. Ippo dengue path healthy path-a vida romba periyadhu.']),
      f(6, codePic(U1.post, U2.a, U2.b, o1), [V.ret(f4(U2.post), '0.2654 ÷ 0.3015', true)], ['Return 0.2654 / 0.3015 = 0.8805.', '0.2654 / 0.3015 = 0.8805 return.']),
      f([10, 11], codePic(U2.post, undefined, undefined, o2), [V.p(f4(U2.post), L2s('after two positives', 'rendu positives-ku appuram'), true)], ['p = 0.8805 and the second line <code>+ 0.8805</code> is printed. The list is finished, so the loop ends.', 'p = 0.8805, rendaavadhu line <code>+ 0.8805</code> print aagudhu. List mudinjudhu, loop mudiyudhu.']),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: CODE_LINES }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Bayes\' theorem', R`P(h \mid E) = \frac{P(E \mid h)\,P(h)}{P(E)}`, 'Posterior = likelihood × prior ÷ evidence (needs P(E) > 0).'],
  ['Evidence (total probability)', R`P(E) = \sum_i P(E \mid h_i)\,P(h_i)`, 'Add every path to E; the hypotheses must be mutually exclusive and exhaustive.'],
  ['Diagnostic test', R`P(D \mid +) = \frac{\text{sens}\cdot p}{\text{sens}\cdot p + (1 - \text{spec})(1 - p)}`, 'p = base rate; sens = P(+ | D); 1 − spec = P(+ | not D).'],
  ['Sequential update', R`p_k = \frac{P(r_k \mid D)\,p_{k-1}}{P(r_k \mid D)\,p_{k-1} + P(r_k \mid \neg D)(1 - p_{k-1})}`, 'The posterior becomes the next prior (results conditionally independent given D).'],
  ['Odds form', R`\frac{P(D \mid E)}{P(\neg D \mid E)} = \frac{P(D)}{P(\neg D)} \times LR,\quad LR_+ = \frac{\text{sens}}{1 - \text{spec}},\ LR_- = \frac{1 - \text{sens}}{\text{spec}}`, 'Posterior odds = prior odds × likelihood ratio; p = O / (1 + O).'],
  ['MAP and ML', R`h_{MAP} = \arg\max_h P(D \mid h)P(h),\qquad h_{ML} = \arg\max_h P(D \mid h)`, 'Equal when all priors are equal.'],
  ['Bayes optimal classifier', R`v_{OB} = \arg\max_{v} \sum_{h \in H} P(v \mid h)\,P(h \mid D)`, 'A posterior-weighted vote of all hypotheses: the idea behind ensembles.'],
];
const PH_TG = {
  'Posterior = likelihood × prior ÷ evidence (needs P(E) > 0).': `Posterior = likelihood × prior ÷ evidence (P(E) > 0 venum).`,
  'Add every path to E; the hypotheses must be mutually exclusive and exhaustive.': `E-ku pogura ovvoru path-ayum add pannunga; hypotheses mutually exclusive, exhaustive-aa irukkanum.`,
  'p = base rate; sens = P(+ | D); 1 − spec = P(+ | not D).': `p = base rate; sens = P(+ | D); 1 − spec = P(+ | not D).`,
  'The posterior becomes the next prior (results conditionally independent given D).': `Posterior adutha prior aagum (D kuduthaa results conditionally independent).`,
  'Posterior odds = prior odds × likelihood ratio; p = O / (1 + O).': `Posterior odds = prior odds × likelihood ratio; p = O / (1 + O).`,
  'Equal when all priors are equal.': `Ella priors-um equal-na rendum ore answer.`,
  'A posterior-weighted vote of all hypotheses: the idea behind ensembles.': `Ella hypotheses-oda posterior-weighted vote: ensembles-oda adippadai idea.`,
};

LESSONS.push({
 num: 23, co: 'CO3', k: 'K2', title: 'Bayes\' theorem',
 sub: 'Turn P(evidence | hypothesis) into P(hypothesis | evidence): compute posteriors by tree, formula and odds, update with new tests, choose MAP and ML classes, and see the Bayes optimal vote behind ensembles',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
