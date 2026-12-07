/* Topic 2 · Probability and conditional probability (Unit 0 · Maths and Python foundations · K2) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* Our running story: 200 students of last semester, attendance (High = 75% or more, Low = below 75%) and result */
const TB = { HP: 102, HF: 18, LP: 40, LF: 40 };
const sum = a => a.reduce((x, y) => x + y, 0);
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const fr = (a, b) => `\\tfrac{${a}}{${b}}`;
const H2 = p => (p <= 0 || p >= 1) ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
const G2 = p => 1 - p * p - (1 - p) * (1 - p);
/* a small seeded random generator (mulberry32), so every run of an animation shows the same tosses */
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* 2 × 2 contingency table with totals. o: { dimRow: 'H'|'L', dimCol: 'P'|'F', hi: ['HP', ...], prob: true (divide by n), en: true|false } */
const ctab = (t, o = {}) => {
  const n = t.HP + t.HF + t.LP + t.LF, rH = t.HP + t.HF, rL = t.LP + t.LF, cP = t.HP + t.LP, cF = t.HF + t.LF;
  const v = x => o.prob ? f2(x / n) : x;
  const st = (key, row, col) => {
    const dim = (o.dimRow && o.dimRow !== row) || (o.dimCol && o.dimCol !== col);
    const hi = (o.hi || []).includes(key);
    return ` style="${dim ? 'opacity:.25;' : ''}${hi ? 'background:#fff3c4;font-weight:700;outline:2px solid #d97706;' : ''}"`;
  };
  const lab = (en, tg) => o.en === true ? en : o.en === false ? tg : L2s(en, tg);
  return `<table class="t" style="max-width:460px;text-align:center"><tr><th></th><th>${lab('Pass', 'Pass')}</th><th>${lab('Fail', 'Fail')}</th><th>${lab('Total', 'Mottham')}</th></tr>
    <tr><th>${lab('High attendance', 'High attendance')}</th><td${st('HP', 'H', 'P')}>${v(t.HP)}</td><td${st('HF', 'H', 'F')}>${v(t.HF)}</td><td${st('rH', 'H', o.dimCol ? 'x' : undefined)}><b>${v(rH)}</b></td></tr>
    <tr><th>${lab('Low attendance', 'Low attendance')}</th><td${st('LP', 'L', 'P')}>${v(t.LP)}</td><td${st('LF', 'L', 'F')}>${v(t.LF)}</td><td${st('rL', 'L', o.dimCol ? 'x' : undefined)}><b>${v(rL)}</b></td></tr>
    <tr><th>${lab('Total', 'Mottham')}</th><td${st('cP', o.dimRow ? 'x' : undefined, 'P')}><b>${v(cP)}</b></td><td${st('cF', o.dimRow ? 'x' : undefined, 'F')}><b>${v(cF)}</b></td><td${st('n', o.dimRow ? 'x' : undefined, o.dimCol ? 'x' : undefined)}><b>${v(n)}</b></td></tr></table>`;
};
const TABLE_EN = ctab(TB, { en: true }), TABLE_TG = ctab(TB, { en: false });
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const GC = x => `\\textcolor{#0f766e}{${x}}`, RC = x => `\\textcolor{#c9403a}{${x}}`, BC = x => `\\textcolor{#2e44b8}{${x}}`;
/* tree diagram for the law of total probability */
const TOTAL_TREE = en => `<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;font-size:.95em">
  <div style="padding:8px 12px;border:2px solid #667085;border-radius:10px"><b>${en ? 'All 200 students' : 'Ella 200 students'}</b></div>
  <div style="display:flex;flex-direction:column;gap:14px">
    <div style="display:flex;gap:10px;align-items:center"><span>— 0.6 →</span><div style="padding:6px 10px;border:2px solid #2e44b8;border-radius:10px">High (120)</div><div style="display:flex;flex-direction:column;gap:4px"><span>— 0.85 → <b style="color:var(--acc)">Pass</b>: 0.6 × 0.85 = <b>0.51</b></span><span>— 0.15 → Fail: 0.6 × 0.15 = 0.09</span></div></div>
    <div style="display:flex;gap:10px;align-items:center"><span>— 0.4 →</span><div style="padding:6px 10px;border:2px solid #6d4bc2;border-radius:10px">Low (80)</div><div style="display:flex;flex-direction:column;gap:4px"><span>— 0.50 → <b style="color:var(--acc)">Pass</b>: 0.4 × 0.50 = <b>0.20</b></span><span>— 0.50 → Fail: 0.4 × 0.50 = 0.20</span></div></div>
  </div></div>
  <p style="margin-top:8px"><b>P(Pass) = 0.51 + 0.20 = 0.71</b> ${en ? '(add the two Pass paths)' : '(rendu Pass paths-ayum add pannunga)'}</p>`;

/* ── Python shared by the code-trace animation, the bridge and the examples (no backslashes inside) ── */
const PY_COND = `def cond_prob(rows, a, b):
    n_b = 0
    n_ab = 0
    for att, res in rows:
        if att == b:
            n_b = n_b + 1
            if res == a:
                n_ab = n_ab + 1
    return n_ab / n_b`;
const PY_ROWS6 = `rows = [("High", "Pass"), ("Low", "Fail"), ("High", "Pass"),
        ("High", "Fail"), ("Low", "Pass"), ("High", "Pass")]`;

/* ---------- Real life first ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? "What is the chance…?"', b: `
    <p class="big">Our class advisor in Coimbatore looks at last semester: <b>200 students</b>. 120 had <b>high attendance</b> (75% or more) and 102 of them passed. 80 had <b>low attendance</b> and only 40 of them passed.</p>
    ${TABLE_EN}
    <ul class="pts">
      <li>"What is the chance that <b>a student</b> passes?" → 142 of 200 = <b>0.71</b>.</li>
      <li>"What is the chance that a student passes, <b>if we already know</b> the attendance is high?" → look only at the 120 high-attendance students: 102 of 120 = <b>0.85</b>. Knowing something <b>changed</b> the chance. This is <b>conditional probability</b>.</li>
    </ul>
    <p style="margin:12px 0 4px"><b>The same question appears everywhere:</b></p>
    <div class="uses"><div>🏏 <b>Cricket</b>: chance of winning the toss is 0.5; chance of rain in Chennai today is 0.3. Chance of both?</div><div>🏥 <b>Hospital</b>: a test says "positive". Chance the person really has the disease? (Often much lower than people think!)</div><div>📧 <b>Spam filter</b>: chance a mail is spam, given it has the word "free"</div><div>🌳 <b>Decision trees</b>: the share of each class in a group, p<sub>i</sub>, feeds entropy and Gini</div></div>
    <div class="remember"><b>Probability is the language of uncertainty.</b> Every ML model that says "90% sure it is a cat" is speaking this language. In this topic we learn to count it, compute it, update it with new information, and simulate it in Python.</div>`,
  tb: `
    <p class="big">Coimbatore-la namma class advisor pona semester-a paakkuraanga: <b>200 students</b>. 120 perukku <b>high attendance</b> (75% illa adhukku mela), avangala 102 per pass. 80 perukku <b>low attendance</b>, avangala 40 per mattum pass.</p>
    ${TABLE_TG}
    <ul class="pts">
      <li>"<b>Oru student</b> pass aagura chance enna?" → 200-la 142 = <b>0.71</b>.</li>
      <li>"Attendance high nu <b>munnaadiye theriyum</b>-na, pass aagura chance enna?" → 120 high-attendance students-a mattum paarunga: 120-la 102 = <b>0.85</b>. Oru vishayam therinjadhum chance <b>maarudhu</b>. Idhu dhaan <b>conditional probability</b>.</li>
    </ul>
    <p style="margin:12px 0 4px"><b>Indha question ella idathulayum varum:</b></p>
    <div class="uses"><div>🏏 <b>Cricket</b>: toss jeyikkura chance 0.5; Chennai-la indru mazhai chance 0.3. Rendum nadakkura chance?</div><div>🏥 <b>Hospital</b>: test "positive" nu solludhu. Andha aalukku nijamaave disease irukka chance enna? (Makkal ninaikkuradha vida romba kammi!)</div><div>📧 <b>Spam filter</b>: "free" word irundha, mail spam-aa irukka chance</div><div>🌳 <b>Decision trees</b>: oru group-la ovvoru class pangu p<sub>i</sub>, adhu entropy, Gini-ku pogudhu</div></div>
    <div class="remember"><b>Probability = uncertainty-oda language.</b> "90% sure idhu cat" nu sollura ovvoru ML model-um indha language dhaan pesudhu. Indha topic-la adha count panna, compute panna, pudhu information vandha update panna, Python-la simulate panna kathukkuvom.</div>`,
  help: { say: 'The same 200 students give two different chances: 0.71 for "any student" and 0.85 once we know the attendance is high. The second one is computed inside a smaller group.',
    steps: [['Chance of passing for any student: count ÷ total.', R`P(\text{Pass}) = \tfrac{142}{200} = 0.71`], ['Chance of passing when we know attendance is high: only the 120 high students count.', R`P(\text{Pass}\mid\text{High}) = \tfrac{102}{120} = 0.85`], ['For low attendance:', R`P(\text{Pass}\mid\text{Low}) = \tfrac{40}{80} = 0.50`], ['The extra information moved the chance up (0.85) or down (0.50) from 0.71.', R`0.50 < 0.71 < 0.85`]],
    answer: 'P(Pass) = 0.71, but P(Pass | High) = 0.85 and P(Pass | Low) = 0.50. Knowing the attendance changes the chance.',
    tg: { say: 'Ore 200 students rendu vera chances kudukkuraanga: "endha student-um"-ku 0.71, attendance high nu therinjadhum 0.85. Rendaavadhu oru chinna group-kulla kandupidikkurom.',
      steps: ['Endha student-um pass aagura chance: count ÷ total.', 'Attendance high nu therinjaa: 120 high students mattum count.', 'Low attendance-ku:', 'Extra information chance-a 0.71-la irundhu mela (0.85) illa keezha (0.50) nagatthuchu.'],
      answer: 'P(Pass) = 0.71, aana P(Pass | High) = 0.85, P(Pass | Low) = 0.50. Attendance therinjaa chance maarudhu.' } },
  check: { q: 'Using the table, what is the chance that a low-attendance student passes?', opts: ['40 ÷ 200 = 0.20', '40 ÷ 80 = 0.50', '40 ÷ 142 = 0.28'], ans: 1,
    why: 'We already know the student has low attendance, so only the 80 low-attendance students form the world. 40 of them passed: 40/80 = 0.50.', hint: 'Which students are you allowed to look at, once you know the attendance is low?',
    tg: { q: 'Table-a vechu, low-attendance student pass aagura chance enna?', why: 'Student low attendance nu munnaadiye theriyum, so 80 low-attendance students dhaan namma ulagam. Avangala 40 pass: 40/80 = 0.50.', hint: 'Attendance low nu therinjadhum endha students-a mattum paakkalaam?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#0f766e', R`P(A) = \frac{n_A}{n}`, 'p_a = counts[a] / n', 'probability = favourable count ÷ total count', 'probability = favourable count ÷ mottha count'],
  ['#2e44b8', R`n_A \text{ for every } A`, 'counts = Counter(labels)', 'count every outcome at once (a dictionary)', 'ella outcome-ayum ore thadava count (dictionary)'],
  ['#c9403a', R`P(A') = 1 - P(A)`, 'p_not = 1 - p_a', 'complement: the event does not happen', 'complement: event nadakkala'],
  ['#d97706', R`P(A \cup B) = P(A) + P(B) - P(A \cap B)`, 'p_or = p_a + p_b - p_ab', 'addition rule: subtract the overlap once', 'addition rule: overlap-a oru thadava kazhinga'],
  ['#6d4bc2', R`P(A \cap B) = \frac{n_{AB}}{n}`, 'p_ab = joint[(b, a)] / n', 'joint: both happen, out of everybody', 'joint: rendum nadakkudhu, ellaarilum'],
  ['#0f766e', R`P(A \mid B) = \frac{n_{AB}}{n_B}`, 'return n_ab / n_b', 'conditional: shrink the world to B', 'conditional: ulagatha B-ku surukku'],
  ['#2e44b8', R`P(A \mid B) \approx P(A)`, 'abs(p_a_given_b - p_a) < tol', 'independence test (with a tolerance)', 'independence test (tolerance-oda)'],
  ['#d97706', R`P(A) = \sum_i P(B_i)\,P(A \mid B_i)`, 'sum(pb * pa_b for pb, pa_b in zip(PB, PA_B))', 'law of total probability: add every path', 'total probability: ella path-ayum add'],
  ['#c9403a', R`P(B \mid A) = \frac{P(A \mid B)\,P(B)}{P(A)}`, 'p_b_given_a = pa_b * pb / pa', 'Bayes: turn the condition around', 'Bayes: condition-a thiruppu'],
  ['#6d4bc2', R`E[X] = \sum_x x\,P(X = x)`, 'sum(x * p for x, p in zip(xs, ps))', 'expected value: probability-weighted average', 'expected value: probability-aal weight panna average'],
  ['#0f766e', R`\text{table of } P(A \cap B),\ P(A \mid B)`, 'pd.crosstab(df.att, df.res, normalize="index")', 'contingency table; normalize="all" = joint, "index" = row-conditional', 'contingency table; normalize="all" = joint, "index" = row-conditional'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every probability formula is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each formula with the Python line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru formula-vayum adha compute pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>The pattern:</b> every probability is a <b>count divided by the size of the world</b>. For P(A) the world is everybody (<code>n</code>); for P(A | B) the world is only the B rows (<code>n_b</code>). Python counts with a loop, a dictionary or <code>Counter</code>; pandas counts a whole table with <code>crosstab</code>.', '<b>Pattern:</b> ovvoru probability-um <b>count ÷ ulagathoda size</b>. P(A)-ku ulagam = ellarum (<code>n</code>); P(A | B)-ku ulagam = B rows mattum (<code>n_b</code>). Python loop, dictionary illa <code>Counter</code> vechu count pannum; pandas <code>crosstab</code> vechu mottha table-ayum count pannum.')}</div>`,
  help: { say: 'Each formula becomes one line: counts become fractions; the only thing that changes between P(A) and P(A | B) is what you divide by.',
    steps: [['Count with a dictionary: Counter gives n_A for every A.', R`\text{Counter}(\ldots)[A] = n_A`], ['Plain probability divides by everybody.', R`P(A) = n_A / n`], ['Conditional probability divides by the B rows only.', R`P(A\mid B) = n_{AB} / n_B`], ['Total probability is a weighted sum; expected value is also a weighted sum.', R`\textstyle\sum P(B_i)P(A\mid B_i),\quad \sum x\,P(x)`]],
    answer: 'Count → divide by the right world size. n for P(A), n_B for P(A | B).',
    tg: { say: 'Ovvoru formula-vum oru line: counts fractions aagum; P(A), P(A | B) naduvula maarradhu edhaal divide panrom nu mattum dhaan.',
      steps: ['Dictionary-la count: Counter ovvoru A-kkum n_A kudukkum.', 'Saadhaarana probability ellaaraalum divide pannum.', 'Conditional probability B rows-aal mattum divide pannum.', 'Total probability weighted sum; expected value-um weighted sum.'],
      answer: 'Count → sariyaana ulaga size-aal divide. P(A)-ku n, P(A | B)-ku n_B.' } },
  check: { q: 'In <code>cond_prob</code>, which line is the "shrink the world to B" step?', opts: ['<code>n_ab = n_ab + 1</code>', '<code>return n_ab / n_b</code>', '<code>for att, res in rows:</code>'], ans: 1,
    why: 'Dividing by n_b (the number of B rows) instead of n (all rows) means only the B rows are the world. That is P(A | B).', hint: 'What do we divide by in P(A | B) = n_AB / n_B?',
    tg: { q: '<code>cond_prob</code>-la endha line "ulagatha B-ku surukku" step?', why: 'n (ella rows)-ku badhila n_b (B rows ennikkai)-aal divide panradhu = B rows mattum ulagam. Adhu dhaan P(A | B).', hint: 'P(A | B) = n_AB / n_B-la edhaal divide panrom?' } } };

/* ---------- the slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'The words', t: 'The words of this topic', b: `
    <p class="big">Probability has its own small dictionary. Learn these words first; every one of them comes back with a picture before we use it.</p>
    <div class="glossary">
      <div><b>Experiment</b>Any action whose result we cannot know in advance: tossing a coin, rolling a die, picking a student.</div>
      <div><b>Outcome</b>One possible result of the experiment: "heads", "4", "student no. 17".</div>
      <div><b>Sample space S</b>The list of all possible outcomes. One die: {1, 2, 3, 4, 5, 6}.</div>
      <div><b>Event</b>A group of outcomes we care about: "an even number" = {2, 4, 6}.</div>
      <div><b>Probability P(A)</b>A number from 0 to 1 that says how likely event A is.</div>
      <div><b>Complement A′</b>"A does not happen": all outcomes not in A.</div>
      <div><b>Joint probability P(A ∩ B)</b>The chance that A and B both happen.</div>
      <div><b>Marginal probability</b>The chance of one event alone, read from the margin (total) of a table.</div>
      <div><b>Conditional probability P(A | B)</b>The chance of A when we already know B happened.</div>
      <div><b>Mutually exclusive</b>A and B can never happen together.</div>
      <div><b>Independent</b>Knowing B does not change the chance of A.</div>
      <div><b>Random variable, expected value</b>A number decided by chance, and its long-run average.</div>
    </div>
    <div class="remember"><b>Our goal:</b> compute every kind of probability from a table by hand (exam), see why "given B" means "shrink the world to B", preview Bayes' rule, and write all of it in Python with lists, dictionaries, <code>Counter</code>, NumPy and pandas.</div>`,
    tb: `
    <p class="big">Probability-ku sondhamaa oru chinna dictionary irukku. Indha words-a modhalla kathukkonga; ovvonnum use panradhukku munnaadi picture-oda thirumba varum.</p>
    <div class="glossary">
      <div><b>Experiment</b>Result munnaadiye theriyaadha endha action-um: coin toss, die roll, oru student-a pick panradhu.</div>
      <div><b>Outcome</b>Experiment-oda oru possible result: "heads", "4", "student no. 17".</div>
      <div><b>Sample space S</b>Ella possible outcomes-oda list. Oru die: {1, 2, 3, 4, 5, 6}.</div>
      <div><b>Event</b>Namakku mukkiyamaana outcomes-oda group: "even number" = {2, 4, 6}.</div>
      <div><b>Probability P(A)</b>Event A evlo likely nu sollura 0 – 1 number.</div>
      <div><b>Complement A′</b>"A nadakkala": A-la illaadha ella outcomes.</div>
      <div><b>Joint probability P(A ∩ B)</b>A-um B-um rendum nadakkura chance.</div>
      <div><b>Marginal probability</b>Oru event mattum thaniyaa nadakkura chance, table-oda margin (total)-la padikkalaam.</div>
      <div><b>Conditional probability P(A | B)</b>B nadandhuduchu nu theriyum bodhu A-oda chance.</div>
      <div><b>Mutually exclusive</b>A-um B-um orey neram nadakkave mudiyaadhu.</div>
      <div><b>Independent</b>B therinjaalum A-oda chance maaradhu.</div>
      <div><b>Random variable, expected value</b>Chance decide pannura number, adhoda long-run average.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> table-la irundhu ella vidha probability-ayum kaila kandupidikkanum (exam), "given B" na "ulagatha B-ku surukku" nu yen nu purinjukkanum, Bayes rule-a konjam paakkanum, ellathayum lists, dictionaries, <code>Counter</code>, NumPy, pandas vechu Python-la ezhudhanum.</div>`,
    help: { say: 'Twelve words, one idea: list what can happen, pick the part you care about, and measure its share.',
      words: [['Sample space', L2s('all outcomes of the experiment', 'experiment-oda ella outcomes')], ['Event', L2s('a set of outcomes (a part of S)', 'outcomes-oda set (S-oda oru part)')], ['Conditional', L2s('measured inside a smaller world', 'chinna ulagathukkulla measure pannadhu')]],
      steps: [['Experiment: roll one die. Sample space:', R`S = \{1,2,3,4,5,6\}`], ['Event "even":', R`A = \{2,4,6\}`], ['Its probability:', R`P(A) = \tfrac{3}{6} = 0.5`], ['Complement "odd":', R`A' = \{1,3,5\},\ P(A') = 0.5`]],
      answer: 'S lists everything; an event is a part of S; P(event) = its share of S.',
      tg: { say: 'Panniranndu words, ore idea: enna nadakkalaam nu list pannu, unakku venumaana part-a edu, adhoda pangai measure pannu.',
        steps: ['Experiment: oru die roll. Sample space:', 'Event "even":', 'Adhoda probability:', 'Complement "odd":'],
        answer: 'S ellathayum list pannum; event = S-oda oru part; P(event) = S-la adhoda pangu.' } } },

  { k: 'New word', t: 'Experiment, outcome, sample space, event', b: `
    ${wordBox('Sample space and event', 'The <b>sample space</b> is the full list of everything that can happen. An <b>event</b> is the part of that list you are asking about.', `${T(R`S = \{\text{all outcomes}\}`)}, an event ${T(R`A \subseteq S`)}. Two dice: ${T(R`|S| = 6 \times 6 = 36`)}.`, 'The sample space of a classifier is the set of classes {spam, not spam}; the event "predicted spam" is one part of it.', { plain: '<b>Sample space</b> = nadakka koodiya ellathoda full list. <b>Event</b> = andha list-la neenga kekkura part.', ml: 'Classifier-oda sample space = classes set {spam, not spam}; "spam nu predict" event adhula oru part.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> all 36 outcomes of two dice (first die = row, second die = column). <b>Left:</b> the working. <b>Right:</b> every value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> rendu dice-oda 36 outcomes (first die = row, second die = column). <b>Left:</b> working. <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.')}</p>
    <div class="anim" data-anim="samplespace"></div>`,
    help: { say: 'Write the whole sample space first, then circle the outcomes of the event and count. With two dice every one of the 36 pairs is equally likely.',
      words: [['Equally likely', L2s('every outcome has the same chance (fair dice, fair coin)', 'ovvoru outcome-kkum same chance (fair dice, fair coin)')], ['|S|', L2s('the number of outcomes in S', 'S-la irukura outcomes ennikkai')]],
      steps: [['Count the sample space: 6 choices for the first die, 6 for the second.', R`|S| = 6 \times 6 = 36`], ['Event A = "sum is 7": (1,6), (2,5), (3,4), (4,3), (5,2), (6,1).', R`|A| = 6`], ['Probability = favourable ÷ total.', R`P(A) = \tfrac{6}{36} = \tfrac16 = 0.1667`], ['Event B = "a double": (1,1) … (6,6).', R`P(B) = \tfrac{6}{36} = 0.1667`], ['No outcome is both "sum 7" and "double" (a double always has an even sum).', R`A \cap B = \varnothing`]],
      answer: '|S| = 36, P(sum = 7) = 6/36 = 0.1667, and "sum 7" and "double" never happen together.',
      tg: { say: 'Modhalla mottha sample space ezhudhunga, appuram event outcomes-a circle panni ennunga. Rendu dice-la 36 pairs ovvonnukkum same chance.',
        steps: ['Sample space ennunga: first die-ku 6, second-ku 6.', 'Event A = "sum 7": (1,6), (2,5), (3,4), (4,3), (5,2), (6,1).', 'Probability = favourable ÷ total.', 'Event B = "double": (1,1) … (6,6).', '"Sum 7"-um "double"-um rendum aana outcome illa (double sum eppovum even).'],
        answer: '|S| = 36, P(sum = 7) = 6/36 = 0.1667, "sum 7"-um "double"-um serndhu nadakkave nadakkaadhu.' } },
    check: { q: 'Two dice are rolled. How many outcomes are in the event "sum is 10 or more"?', opts: ['3', '6', '10'], ans: 1,
      why: 'Sum 10: (4,6), (5,5), (6,4); sum 11: (5,6), (6,5); sum 12: (6,6). That is 3 + 2 + 1 = 6 outcomes, so P = 6/36 = 0.1667.', hint: 'List the pairs for sum 10, then 11, then 12.',
      tg: { q: 'Rendu dice roll pannrom. "Sum 10 illa adhukku mela" event-la evlo outcomes?', why: 'Sum 10: (4,6), (5,5), (6,4); sum 11: (5,6), (6,5); sum 12: (6,6). 3 + 2 + 1 = 6 outcomes, so P = 6/36 = 0.1667.', hint: 'Sum 10-ku pairs list pannunga, appuram 11, appuram 12.' } } },

  { k: 'New word', t: 'Probability: count ÷ total, and the long-run frequency', b: `
    ${wordBox('Probability', 'A number between 0 and 1 that tells how likely something is. 0 = impossible, 1 = certain, 0.5 = as likely as not.', `Equally likely outcomes: ${T(R`P(A) = \frac{|A|}{|S|}`)}. Long run: ${T(R`P(A) = \lim_{n\to\infty} \frac{n_A}{n}`)} (share of the ${T('n')} trials in which ${T('A')} happened).`, 'When we cannot count outcomes (will this student pass?), we estimate P from data: the share of past cases. This is how every ML model learns probabilities.', { plain: 'Oru vishayam evlo likely nu sollura 0 – 1 number. 0 = nadakkave nadakkaadhu, 1 = kandippaa nadakkum, 0.5 = nadakkalaam, nadakkaama poalaam.', ml: 'Outcomes-a enna mudiyaadha bodhu (indha student pass aavaangala?), data-la irundhu P-a estimate pannrom: pazhaya cases-la pangu. Ella ML model-um probability-a ippadi dhaan kathukkudhu.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Watch a fair coin being tossed again and again (the same tosses every time: the random numbers have a fixed seed). The share of heads jumps around at first, then settles near 0.5.', 'Oru fair coin thirumba thirumba toss aagradha paarunga (ovvoru thadavaiyum same tosses: random numbers-ku fixed seed). Heads pangu modhalla thaavum, appuram 0.5 pakkathula settle aagum.')}</p>
    <div class="anim" data-anim="frequency"></div>`,
    help: { say: 'Two ways to get a probability: count equally likely outcomes, or repeat the experiment many times and take the share. The second way is what we do with data.',
      words: [['Relative frequency', L2s('how often it happened ÷ how many tries', 'evlo thadava nadandhuchu ÷ evlo tries')], ['Law of large numbers', L2s('with more and more trials, the relative frequency gets closer to the probability', 'trials adhigam aaga aaga relative frequency probability pakkam varum')]],
      steps: [['Counting: a fair coin has 2 equally likely outcomes.', R`P(H) = \tfrac12 = 0.5`], ['Frequency after a few tosses can be far away, e.g. 4 heads in 10.', R`\tfrac{4}{10} = 0.4`], ['After many tosses it settles: NumPy with seed 0 gives 5030 heads in 10000 tosses.', R`\tfrac{5030}{10000} = 0.503`], ['Data estimate: 142 of 200 students passed.', R`\hat P(\text{Pass}) = \tfrac{142}{200} = 0.71`]],
      answer: 'P = favourable ÷ total for equally likely outcomes; otherwise P ≈ share of trials, and the estimate gets better as n grows.',
      tg: { say: 'Probability edukka rendu vazhi: equal chance outcomes-a ennuradhu, illa experiment-a niraiya thadava panni pangu edukkuradhu. Data-la naama pannuradhu rendaavadhu.',
        steps: ['Counting: fair coin-ku 2 equal outcomes.', 'Konjam tosses-la frequency dhooram-aa irukkalaam, e.g. 10-la 4 heads.', 'Niraiya tosses-ku appuram settle aagum (NumPy, seed 0, 10000 tosses: 5030 heads).', 'Data estimate: 200-la 142 students pass.'],
        answer: 'Equal outcomes-ku P = favourable ÷ total; illaatti P ≈ trials-la pangu, n adhigam aaga aaga estimate nallaa aagum.' } },
    check: { q: 'A coin was tossed 10 times and gave 7 heads. What can we say?', opts: ['The coin is surely unfair, P(H) = 0.7', 'The share 0.7 is a rough estimate; with 10 tosses it can easily be far from the true P', 'P(H) must be exactly 0.5 after 10 tosses'], ans: 1,
      why: 'Ten tosses are too few: even a fair coin often gives 7 heads (about 12% of the time). The share only settles near P when n is large.', hint: 'Look at how much the frequency curve jumps at the start of the animation.',
      tg: { q: 'Oru coin 10 thadava toss panni 7 heads vandhuchu. Enna sollalaam?', why: 'Pathu tosses romba kammi: fair coin-um adikkadi 7 heads kudukkum (kittatthatta 12% neram). n periyadha irundha mattum dhaan pangu P pakkam settle aagum.', hint: 'Animation start-la frequency curve evlo thaavudhu nu paarunga.' } } },

  { k: 'Rules', t: 'Three rules every probability obeys', b: `
    <ol class="pts">
      <li><b>Between 0 and 1:</b> ${T(R`0 \le P(A) \le 1`)}. A count can never be negative or bigger than the total.</li>
      <li><b>Something happens:</b> ${T(R`P(S) = 1`)} and ${T(R`P(\varnothing) = 0`)}.</li>
      <li><b>Complement:</b> ${T(R`P(A') = 1 - P(A)`)}, because A and "not A" together fill the whole sample space.</li>
    </ol>
    <div class="fbox">${tex(R`P(A) + P(A') = 1 \quad\Rightarrow\quad P(A') = 1 - P(A)`)}</div>
    <p><b>Why the complement is useful:</b> "at least one six in two rolls" has many cases (6 and anything, anything and 6…). Its complement "no six at all" is one simple case:</p>
    <div class="fbox">${tex(R`P(\text{at least one 6}) = 1 - P(\text{no 6}) = 1 - \tfrac56 \cdot \tfrac56 = 1 - \tfrac{25}{36} = \tfrac{11}{36} = 0.3056`)}</div>
    <div class="remember">If your answer is negative or bigger than 1, something is wrong. Check it every time.</div>`,
    tb: `
    <ol class="pts">
      <li><b>0-ku 1-ku naduvula:</b> ${T(R`0 \le P(A) \le 1`)}. Count negative-aa illa total-a vida periyadhaa aagave mudiyaadhu.</li>
      <li><b>Edhaavadhu nadakkum:</b> ${T(R`P(S) = 1`)}, ${T(R`P(\varnothing) = 0`)}.</li>
      <li><b>Complement:</b> ${T(R`P(A') = 1 - P(A)`)}, yenna A-um "A illa"-vum serndhu mottha sample space-a fill pannudhu.</li>
    </ol>
    <div class="fbox">${tex(R`P(A) + P(A') = 1 \quad\Rightarrow\quad P(A') = 1 - P(A)`)}</div>
    <p><b>Complement yen useful:</b> "rendu roll-la kuraindhadhu oru six"-ku niraiya cases (6 + edhaavadhu, edhaavadhu + 6…). Adhoda complement "six-e illa" ore simple case:</p>
    <div class="fbox">${tex(R`P(\text{at least one 6}) = 1 - P(\text{no 6}) = 1 - \tfrac56 \cdot \tfrac56 = 1 - \tfrac{25}{36} = \tfrac{11}{36} = 0.3056`)}</div>
    <div class="remember">Answer negative-aa illa 1-a vida periyadhaa vandhaa, edho thappu. Ovvoru thadavaiyum check pannunga.</div>`,
    help: { say: 'Probabilities are shares of a whole, so they live between 0 and 1, and an event plus its complement is always the whole.',
      formula: [[R`P(A') = 1 - P(A)`, L2s('complement rule', 'complement rule')]],
      symbols: [[T("A'"), L2s('"not A": every outcome outside A', '"A illa": A-ku veliya irukura ovvoru outcome-um'), L2s('no six in two rolls', 'rendu roll-la six illa')], [T('S'), L2s('the whole sample space', 'mottha sample space'), '36 pairs']],
      steps: [['P(no six on one roll):', R`\tfrac56`], ['Two rolls, no six on either (each roll on its own):', R`\tfrac56 \times \tfrac56 = \tfrac{25}{36}`], ['Complement:', R`1 - \tfrac{25}{36} = \tfrac{11}{36}`], ['Decimal:', R`0.3056`], ['Check by counting: pairs with at least one 6 = 6 + 6 − 1 (the pair (6,6) was counted twice).', R`\tfrac{11}{36}`]],
      answer: 'P(at least one six in two rolls) = 11/36 = 0.3056.',
      tg: { say: 'Probabilities = muzhusula pangu, so 0-ku 1-ku naduvula irukkum; event + adhoda complement eppovum muzhusu.',
        steps: ['Oru roll-la six illa:', 'Rendu roll-layum six illa (ovvoru roll-um thani):', 'Complement:', 'Decimal:', 'Ennuradhaala check: kuraindhadhu oru 6 irukura pairs = 6 + 6 − 1 ((6,6) rendu thadava count aachu).'],
        answer: 'Rendu roll-la kuraindhadhu oru six = 11/36 = 0.3056.' } },
    check: { q: 'The chance of rain in Chennai today is 0.3. What is the chance of no rain?', opts: ['0.3', '0.7', '1.3'], ans: 1,
      why: 'Rain and no rain fill the whole sample space: P(no rain) = 1 − 0.3 = 0.7.', hint: 'Use P(A′) = 1 − P(A).',
      tg: { q: 'Chennai-la indru mazhai chance 0.3. Mazhai illaama irukka chance?', why: 'Mazhai-um mazhai illa-vum mottha sample space-a fill pannudhu: 1 − 0.3 = 0.7.', hint: 'P(A′) = 1 − P(A) use pannunga.' } } },

  { k: 'Rule', t: 'Addition rule: "A or B" (do not count the overlap twice)', b: `
    <p class="big">A card is drawn from a pack of 52. What is the chance it is a <b>King or a Heart</b>?</p>
    <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center">
      <svg viewBox="0 0 300 170" style="width:300px;max-width:100%"><circle cx="110" cy="85" r="70" fill="#2e44b8" opacity=".18" stroke="#2e44b8" stroke-width="2"/><circle cx="190" cy="85" r="70" fill="#c9403a" opacity=".18" stroke="#c9403a" stroke-width="2"/><text x="75" y="90" font-size="15" fill="#2e44b8">Kings</text><text x="70" y="110" font-size="13" fill="#2e44b8">3 more</text><text x="200" y="90" font-size="15" fill="#c9403a">Hearts</text><text x="200" y="110" font-size="13" fill="#c9403a">12 more</text><text x="150" y="80" font-size="12" text-anchor="middle">K♥</text><text x="150" y="98" font-size="12" text-anchor="middle">1</text></svg>
      <div>${tex(R`P(K \cup \heartsuit) = P(K) + P(\heartsuit) - P(K \cap \heartsuit)`)}${tex(R`= \tfrac{4}{52} + \tfrac{13}{52} - \tfrac{1}{52} = \tfrac{16}{52} = 0.3077`)}</div>
    </div>
    <p>The King of Hearts is inside <b>both</b> circles. Adding 4 + 13 counts it twice, so we subtract it once.</p>
    <p><b>Our students:</b> ${T(R`P(\text{Pass} \cup \text{High}) = 0.71 + 0.60 - 0.51 = 0.80`)} (check by counting: 142 + 120 − 102 = 160 students, 160/200 = 0.80).</p>
    <div class="remember">Only when A and B <b>cannot happen together</b> (mutually exclusive) is ${T(R`P(A \cap B) = 0`)} and the rule becomes plain addition.</div>`,
    tb: `
    <p class="big">52 cards pack-la irundhu oru card edukkurom. Adhu <b>King illa Heart</b>-aa irukka chance enna?</p>
    <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center">
      <svg viewBox="0 0 300 170" style="width:300px;max-width:100%"><circle cx="110" cy="85" r="70" fill="#2e44b8" opacity=".18" stroke="#2e44b8" stroke-width="2"/><circle cx="190" cy="85" r="70" fill="#c9403a" opacity=".18" stroke="#c9403a" stroke-width="2"/><text x="75" y="90" font-size="15" fill="#2e44b8">Kings</text><text x="70" y="110" font-size="13" fill="#2e44b8">3 more</text><text x="200" y="90" font-size="15" fill="#c9403a">Hearts</text><text x="200" y="110" font-size="13" fill="#c9403a">12 more</text><text x="150" y="80" font-size="12" text-anchor="middle">K♥</text><text x="150" y="98" font-size="12" text-anchor="middle">1</text></svg>
      <div>${tex(R`P(K \cup \heartsuit) = P(K) + P(\heartsuit) - P(K \cap \heartsuit)`)}${tex(R`= \tfrac{4}{52} + \tfrac{13}{52} - \tfrac{1}{52} = \tfrac{16}{52} = 0.3077`)}</div>
    </div>
    <p>King of Hearts <b>rendu</b> circle-kullayum irukku. 4 + 13 add panna adhu rendu thadava count aagum, so oru thadava kazhikkurom.</p>
    <p><b>Namma students:</b> ${T(R`P(\text{Pass} \cup \text{High}) = 0.71 + 0.60 - 0.51 = 0.80`)} (ennuradhaala check: 142 + 120 − 102 = 160 students, 160/200 = 0.80).</p>
    <div class="remember">A-um B-um <b>serndhu nadakkave mudiyaadha</b> bodhu (mutually exclusive) mattum dhaan ${T(R`P(A \cap B) = 0`)}, appo rule saadhaarana add aagidum.</div>`,
    derive: { title: 'Why we subtract the overlap', steps: [
      ['Split A ∪ B into three parts that do not overlap: only A, both, only B.', R`|A \cup B| = |A \text{ only}| + |A \cap B| + |B \text{ only}|`],
      ['A itself is "only A" plus "both"; B is "only B" plus "both".', R`|A| = |A \text{ only}| + |A \cap B|,\quad |B| = |B \text{ only}| + |A \cap B|`],
      ['So |A| + |B| contains "both" twice.', R`|A| + |B| = |A \cup B| + |A \cap B|`],
      ['Rearrange and divide by |S|.', R`P(A \cup B) = P(A) + P(B) - P(A \cap B)`]],
      tg: { title: 'Overlap-a yen kazhikkurom', steps: [
        'A ∪ B-a overlap illaadha moonu parts-aa piringa: A mattum, rendum, B mattum.',
        'A = "A mattum" + "rendum"; B = "B mattum" + "rendum".',
        'So |A| + |B|-la "rendum" rendu thadava irukku.',
        'Rearrange panni |S|-aal divide pannunga.'] } },
    help: { say: 'Adding P(A) and P(B) counts the outcomes in both twice. Subtract P(A ∩ B) once to fix it.',
      formula: [[R`P(A \cup B) = P(A) + P(B) - P(A \cap B)`, L2s('addition rule (any two events)', 'addition rule (endha rendu events-kkum)')]],
      symbols: [[T(R`\cup`), L2s('"or" (at least one of them)', '"illa" (kuraindhadhu onnu)'), 'K or ♥'], [T(R`\cap`), L2s('"and" (both)', '"um" (rendum)'), 'K♥']],
      steps: [['Kings:', R`P(K) = \tfrac{4}{52}`], ['Hearts:', R`P(\heartsuit) = \tfrac{13}{52}`], ['Both (King of Hearts):', R`P(K \cap \heartsuit) = \tfrac{1}{52}`], ['Addition rule:', R`\tfrac{4 + 13 - 1}{52} = \tfrac{16}{52} = 0.3077`]],
      answer: 'P(King or Heart) = 16/52 = 0.3077 (not 17/52).',
      tg: { say: 'P(A) + P(B) add panna rendulayum irukura outcomes rendu thadava count aagum. Sari panna P(A ∩ B)-a oru thadava kazhinga.',
        steps: ['Kings:', 'Hearts:', 'Rendum (King of Hearts):', 'Addition rule:'],
        answer: 'P(King illa Heart) = 16/52 = 0.3077 (17/52 illa).' } },
    check: { q: 'P(A) = 0.5, P(B) = 0.4, P(A ∩ B) = 0.2. What is P(A ∪ B)?', opts: ['0.9', '0.7', '0.2'], ans: 1,
      why: '0.5 + 0.4 − 0.2 = 0.7. Answering 0.9 forgets the overlap.', hint: 'Add, then subtract the overlap once.',
      tg: { q: 'P(A) = 0.5, P(B) = 0.4, P(A ∩ B) = 0.2. P(A ∪ B) enna?', why: '0.5 + 0.4 − 0.2 = 0.7. 0.9 sonna overlap-a marandhutteenga.', hint: 'Add pannunga, appuram overlap-a oru thadava kazhinga.' } } },

  { k: 'Careful', t: 'Mutually exclusive is NOT the same as independent', b: `
    <table class="t"><tr><th></th><th>Mutually exclusive</th><th>Independent</th></tr>
      <tr><td><b>Meaning</b></td><td>A and B can never happen together</td><td>Knowing B does not change the chance of A</td></tr>
      <tr><td><b>Maths</b></td><td>${T(R`P(A \cap B) = 0`)}</td><td>${T(R`P(A \cap B) = P(A)\,P(B)`)}, i.e. ${T(R`P(A \mid B) = P(A)`)}</td></tr>
      <tr><td><b>Cricket</b></td><td>"India wins the toss" and "India loses the toss"</td><td>"India wins the toss" and "it rains in Chennai"</td></tr>
      <tr><td><b>Numbers</b></td><td>${T(R`P(\text{win} \cap \text{lose}) = 0`)}</td><td>${T(R`0.5 \times 0.3 = 0.15`)}</td></tr></table>
    <p><b>The common confusion:</b> students think "they have nothing to do with each other, so they are mutually exclusive". No! Win and lose the toss are <b>very dependent</b>: if you know India won, the chance India lost drops from 0.5 to <b>0</b>.</p>
    <div class="fbox">${L2s('If P(A) > 0 and P(B) > 0, mutually exclusive events are <b>never</b> independent: P(A ∩ B) = 0 but P(A)·P(B) > 0.', 'P(A) > 0, P(B) > 0-na, mutually exclusive events <b>eppovume</b> independent illa: P(A ∩ B) = 0, aana P(A)·P(B) > 0.')}</div>
    <div class="remember">Mutually exclusive = "cannot both happen" (about <b>overlap</b>). Independent = "does not tell me anything" (about <b>information</b>).</div>`,
    tb: `
    <table class="t"><tr><th></th><th>Mutually exclusive</th><th>Independent</th></tr>
      <tr><td><b>Artham</b></td><td>A-um B-um serndhu nadakkave mudiyaadhu</td><td>B therinjaalum A-oda chance maaradhu</td></tr>
      <tr><td><b>Maths</b></td><td>${T(R`P(A \cap B) = 0`)}</td><td>${T(R`P(A \cap B) = P(A)\,P(B)`)}, adhaavadhu ${T(R`P(A \mid B) = P(A)`)}</td></tr>
      <tr><td><b>Cricket</b></td><td>"India toss jeyikkudhu", "India toss thokkudhu"</td><td>"India toss jeyikkudhu", "Chennai-la mazhai"</td></tr>
      <tr><td><b>Numbers</b></td><td>${T(R`P(\text{win} \cap \text{lose}) = 0`)}</td><td>${T(R`0.5 \times 0.3 = 0.15`)}</td></tr></table>
    <p><b>Common confusion:</b> "rendukkum sambandham illa, so mutually exclusive" nu students ninaippaanga. Illa! Toss jeyippu-um thoalvi-um <b>romba dependent</b>: India jeyichadhu nu therinjaa, India thoattha chance 0.5-la irundhu <b>0</b>-ku vizhundhudum.</p>
    <div class="fbox">P(A) &gt; 0, P(B) &gt; 0-na, mutually exclusive events <b>eppovume</b> independent illa: P(A ∩ B) = 0, aana P(A)·P(B) &gt; 0.</div>
    <div class="remember">Mutually exclusive = "rendum serndhu nadakkaadhu" (<b>overlap</b> pathi). Independent = "onnu innonnai pathi edhuvum sollaadhu" (<b>information</b> pathi).</div>`,
    help: { say: 'Check the two definitions with numbers: mutually exclusive means the joint is 0; independent means the joint equals the product.',
      steps: [['Toss: P(win) = 0.5, P(lose) = 0.5, joint = 0.', R`P(W \cap L) = 0 \ne 0.5 \times 0.5 = 0.25`], ['So win/lose are mutually exclusive and dependent.', R`P(L \mid W) = 0 \ne P(L) = 0.5`], ['Toss and rain: the toss does not affect the weather.', R`P(W \cap R) = 0.5 \times 0.3 = 0.15`], ['They overlap (both can happen), so they are not mutually exclusive.', R`P(W \cap R) = 0.15 > 0`]],
      answer: 'Win/lose toss: mutually exclusive, dependent. Win toss/rain: independent, not mutually exclusive.',
      tg: { say: 'Rendu definitions-ayum numbers vechu check pannunga: mutually exclusive na joint = 0; independent na joint = product.',
        steps: ['Toss: P(win) = 0.5, P(lose) = 0.5, joint = 0.', 'So win/lose mutually exclusive, dependent.', 'Toss-um mazhai-um: toss weather-a maathaadhu.', 'Rendum nadakkalaam (overlap irukku), so mutually exclusive illa.'],
        answer: 'Toss win/lose: mutually exclusive, dependent. Toss win/mazhai: independent, mutually exclusive illa.' } },
    check: { q: 'A and B are mutually exclusive with P(A) = 0.3 and P(B) = 0.4. Are they independent?', opts: ['Yes, because they have nothing in common', 'No: P(A ∩ B) = 0 but P(A)P(B) = 0.12', 'Cannot be decided'], ans: 1,
      why: 'Independence needs P(A ∩ B) = P(A)P(B) = 0.12, but mutually exclusive means P(A ∩ B) = 0. So they are dependent: if A happens, B surely does not.', hint: 'Compute P(A)·P(B) and compare it with P(A ∩ B).',
      tg: { q: 'A, B mutually exclusive, P(A) = 0.3, P(B) = 0.4. Avai independent-aa?', why: 'Independence-ku P(A ∩ B) = P(A)P(B) = 0.12 venum, aana mutually exclusive na P(A ∩ B) = 0. So dependent: A nadandhaa B kandippaa nadakkaadhu.', hint: 'P(A)·P(B) kandupidichu P(A ∩ B)-oda compare pannunga.' } } },

  { k: 'New word', t: 'Joint probability, contingency table, marginal probability', b: `
    <p>A <b>contingency table</b> counts how two variables (attendance, result) occur together. Divide every cell by the grand total 200 and you get the <b>joint probabilities</b>:</p>
    <div style="display:flex;gap:16px;flex-wrap:wrap"><div><div class="lhead">Counts</div>${TABLE_EN}</div><div><div class="lhead">Joint probabilities (÷ 200)</div>${ctab(TB, { prob: true, en: true })}</div></div>
    <ul class="pts">
      <li><b>Joint</b> (inside cells): ${T(R`P(\text{High} \cap \text{Pass}) = \tfrac{102}{200} = 0.51`)}. All four inside cells add up to 1: 0.51 + 0.09 + 0.20 + 0.20 = 1.</li>
      <li><b>Marginal</b> (in the margins): add along a row or a column. ${T(R`P(\text{Pass}) = 0.51 + 0.20 = 0.71`)}, ${T(R`P(\text{High}) = 0.51 + 0.09 = 0.60`)}.</li>
    </ul>
    <div class="fbox">${tex(R`P(A) = \sum_{b} P(A \cap B = b) \qquad \text{(marginal = sum of the joints in its row or column)}`)}</div>
    <div class="remember">It is called <b>marginal</b> because it is written in the <b>margin</b> of the table. In ML, a dataset with a feature and a label is exactly such a table; the decision tree reads p(class | feature value) from it.</div>`,
    tb: `
    <p><b>Contingency table</b> rendu variables (attendance, result) serndhu evlo thadava varudhu nu count pannum. Ovvoru cell-ayum grand total 200-aal divide panna <b>joint probabilities</b> kidaikkum:</p>
    <div style="display:flex;gap:16px;flex-wrap:wrap"><div><div class="lhead">Counts</div>${TABLE_TG}</div><div><div class="lhead">Joint probabilities (÷ 200)</div>${ctab(TB, { prob: true, en: false })}</div></div>
    <ul class="pts">
      <li><b>Joint</b> (ulla irukura cells): ${T(R`P(\text{High} \cap \text{Pass}) = \tfrac{102}{200} = 0.51`)}. Naalu ulla cells-um add panna 1: 0.51 + 0.09 + 0.20 + 0.20 = 1.</li>
      <li><b>Marginal</b> (margins-la): oru row illa column-la add pannunga. ${T(R`P(\text{Pass}) = 0.51 + 0.20 = 0.71`)}, ${T(R`P(\text{High}) = 0.51 + 0.09 = 0.60`)}.</li>
    </ul>
    <div class="fbox">${tex(R`P(A) = \sum_{b} P(A \cap B = b) \qquad \text{(marginal = row/column joints-oda sum)}`)}</div>
    <div class="remember">Table-oda <b>margin</b>-la ezhudhuradhaala <b>marginal</b> nu peru. ML-la oru feature, oru label irukura dataset sariyaa indha maadhiri table dhaan; decision tree adhula irundhu p(class | feature value) padikkum.</div>`,
    help: { say: 'Joint = one inside cell ÷ grand total. Marginal = a row or column total ÷ grand total, which is the same as adding the joints in that row or column.',
      words: [['Joint', L2s('both things together, out of everybody', 'rendum serndhu, ellaarilum')], ['Marginal', L2s('one thing alone (a margin total)', 'onnu mattum (margin total)')]],
      steps: [['Joint, High and Pass:', R`\tfrac{102}{200} = 0.51`], ['Joint, Low and Pass:', R`\tfrac{40}{200} = 0.20`], ['Marginal, Pass (add the Pass column):', R`0.51 + 0.20 = 0.71`], ['Marginal, High (add the High row):', R`0.51 + 0.09 = 0.60`], ['All joints add to 1:', R`0.51 + 0.09 + 0.20 + 0.20 = 1`]],
      answer: 'P(High ∩ Pass) = 0.51, P(Pass) = 0.71, P(High) = 0.60.',
      tg: { say: 'Joint = oru ulla cell ÷ grand total. Marginal = row illa column total ÷ grand total; adhu andha row/column joints-a add panradhukku samam.',
        steps: ['Joint, High-um Pass-um:', 'Joint, Low-um Pass-um:', 'Marginal, Pass (Pass column add):', 'Marginal, High (High row add):', 'Ella joints add panna 1:'],
        answer: 'P(High ∩ Pass) = 0.51, P(Pass) = 0.71, P(High) = 0.60.' } },
    check: { q: 'From the table, what is the marginal probability P(Fail)?', opts: ['18 ÷ 200 = 0.09', '58 ÷ 200 = 0.29', '40 ÷ 80 = 0.50'], ans: 1,
      why: 'Fail column total = 18 + 40 = 58, so P(Fail) = 58/200 = 0.29 = 1 − 0.71. 0.09 is the joint P(High ∩ Fail).', hint: 'Marginal = the total in the margin, divided by 200.',
      tg: { q: 'Table-la irundhu marginal P(Fail) enna?', why: 'Fail column total = 18 + 40 = 58, so 58/200 = 0.29 = 1 − 0.71. 0.09 = joint P(High ∩ Fail).', hint: 'Marginal = margin-la irukura total ÷ 200.' } } },

  { k: 'New word', t: 'Conditional probability: shrink the world to B', b: `
    ${wordBox('Conditional probability', '"Given B" means: we already know B happened, so <b>throw away everything that is not B</b> and measure A inside what is left.', `${T(R`P(A \mid B) = \dfrac{P(A \cap B)}{P(B)} = \dfrac{n_{AB}}{n_B}`)}, defined only when ${T(R`P(B) > 0`)}.`, 'A classifier outputs P(class | features): the chance of each class given what it sees. Decision trees compute class shares inside each branch, which is a conditional probability.', { plain: '"Given B" na: B nadandhuduchu nu munnaadiye theriyum, so <b>B illaadha ellathayum thookki podunga</b>, meedhi irukuradhukkulla A-va measure pannunga.', ml: 'Classifier P(class | features) kudukkum: adhu paakkuradha vechu ovvoru class-oda chance. Decision tree ovvoru branch-kullayum class pangu kandupidikkum; adhu conditional probability dhaan.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>. Watch the table: the rows or columns that are not the condition fade away, and the chance is measured in the smaller world that remains.', '<b>Play</b> press pannunga. Table-a paarunga: condition illaadha rows/columns mangidum, meedhi irukura chinna ulagathula chance measure aagum.')}</p>
    <div class="anim" data-anim="shrink"></div>`,
    derive: { title: 'From counts to the formula', steps: [
      ['Inside the world B there are n_B outcomes; n_AB of them are also A.', R`P(A \mid B) = \frac{n_{AB}}{n_B}`],
      ['Divide top and bottom by the grand total n (this does not change the fraction).', R`= \frac{n_{AB}/n}{n_B/n}`],
      ['Each piece is now a probability of the whole world.', R`= \frac{P(A \cap B)}{P(B)}`],
      ['Our students:', R`P(\text{Pass} \mid \text{High}) = \frac{0.51}{0.60} = 0.85 = \frac{102}{120}`]],
      tg: { title: 'Counts-la irundhu formula-ku', steps: [
        'B ulagathula n_B outcomes; adhula n_AB A-vum kooda.',
        'Mela, keezha rendaiyum grand total n-aal divide pannunga (fraction maaradhu).',
        'Ippo ovvoru piece-um mottha ulagathoda probability.',
        'Namma students:'] } },
    help: { say: 'P(A | B): keep only the B row (or column), then take the share of A inside it. The formula with probabilities gives the same number as the counts.',
      formula: [[R`P(A \mid B) = \frac{P(A \cap B)}{P(B)}`, L2s('conditional probability', 'conditional probability')]],
      symbols: [[T(R`P(A \mid B)`), L2s('chance of A when B is known (read "A given B")', 'B theriyum bodhu A-oda chance ("A given B")'), '0.85'], [T(R`P(A \cap B)`), L2s('joint: A and B', 'joint: A-um B-um'), '0.51'], [T(R`P(B)`), L2s('size of the new, smaller world', 'pudhu chinna ulagathoda size'), '0.60']],
      steps: [['Condition: High. The world becomes the 120 High students.', R`n_B = 120`], ['Pass inside it:', R`n_{AB} = 102`], ['Share:', R`P(\text{Pass}\mid\text{High}) = \tfrac{102}{120} = 0.85`], ['Turned around, condition Pass: the world is the 142 Pass students.', R`P(\text{High}\mid\text{Pass}) = \tfrac{102}{142} = 0.7183`], ['The two are different numbers.', R`P(A\mid B) \ne P(B\mid A)`]],
      answer: 'P(Pass | High) = 0.85, but P(High | Pass) = 0.7183: the order matters.',
      tg: { say: 'P(A | B): B row (illa column) mattum vechukkonga, adhukkulla A-oda pangu edunga. Probabilities formula-vum counts-um ore number kudukkum.',
        steps: ['Condition: High. Ulagam = 120 High students.', 'Adhula Pass:', 'Pangu:', 'Thiruppi, condition Pass: ulagam = 142 Pass students.', 'Rendum vera vera numbers.'],
        answer: 'P(Pass | High) = 0.85, aana P(High | Pass) = 0.7183: order mukkiyam.' } },
    check: { q: 'Using the table, what is P(High | Fail)?', opts: ['18 ÷ 120 = 0.15', '18 ÷ 58 = 0.31', '18 ÷ 200 = 0.09'], ans: 1,
      why: 'Given Fail, the world is the 58 students who failed. 18 of them had high attendance: 18/58 = 0.3103. (18/120 = 0.15 is P(Fail | High).)', hint: 'The condition is after the bar: shrink to the Fail column.',
      tg: { q: 'Table-a vechu P(High | Fail) enna?', why: 'Fail given na ulagam = fail aana 58 students. Avangala 18 per high attendance: 18/58 = 0.3103. (18/120 = 0.15 = P(Fail | High).)', hint: 'Condition bar-ku appuram irukku: Fail column-ku surukkunga.' } } },

  { k: 'Rule', t: 'Multiplication rule and the independence test', b: `
    <p>Turn the conditional formula around and you get the <b>multiplication rule</b>, used to find "A and B":</p>
    <div class="fbox">${tex(R`P(A \cap B) = P(B)\,P(A \mid B) = P(A)\,P(B \mid A)`)}</div>
    <p><b>Example (cards without putting back):</b> chance that two cards drawn one after the other are both Aces:</p>
    <div class="fbox">${tex(R`P(A_1 \cap A_2) = P(A_1)\,P(A_2 \mid A_1) = \tfrac{4}{52} \times \tfrac{3}{51} = \tfrac{12}{2652} = \tfrac{1}{221} = 0.0045`)}</div>
    <p><b>Independence test:</b> A and B are independent when knowing B does not change A:</p>
    <div class="fbox">${tex(R`P(A \mid B) = P(A) \iff P(A \cap B) = P(A)\,P(B)`)}</div>
    <table class="t"><tr><th>Pair</th><th>${T(R`P(A \mid B)`)}</th><th>${T(R`P(A)`)}</th><th>Verdict</th></tr>
      <tr><td>Pass, High attendance</td><td>0.85</td><td>0.71</td><td style="color:var(--red)"><b>dependent</b> (0.51 ≠ 0.71 × 0.60 = 0.426)</td></tr>
      <tr><td>Win toss, Rain</td><td>0.5</td><td>0.5</td><td style="color:var(--acc)"><b>independent</b> (0.15 = 0.5 × 0.3)</td></tr></table>
    <div class="remember">With real data the two numbers are almost never exactly equal. We call them independent when the gap is tiny (we will use a tolerance in Python).</div>`,
    tb: `
    <p>Conditional formula-va thiruppi potta <b>multiplication rule</b> kidaikkum; "A-um B-um" kandupidikka use aagum:</p>
    <div class="fbox">${tex(R`P(A \cap B) = P(B)\,P(A \mid B) = P(A)\,P(B \mid A)`)}</div>
    <p><b>Udhaaranam (thirumba vekkaama cards):</b> onnu pinnaala onnu edukkura rendu cards-um Aces-aa irukka chance:</p>
    <div class="fbox">${tex(R`P(A_1 \cap A_2) = P(A_1)\,P(A_2 \mid A_1) = \tfrac{4}{52} \times \tfrac{3}{51} = \tfrac{12}{2652} = \tfrac{1}{221} = 0.0045`)}</div>
    <p><b>Independence test:</b> B therinjaalum A maaraama irundhaa A, B independent:</p>
    <div class="fbox">${tex(R`P(A \mid B) = P(A) \iff P(A \cap B) = P(A)\,P(B)`)}</div>
    <table class="t"><tr><th>Pair</th><th>${T(R`P(A \mid B)`)}</th><th>${T(R`P(A)`)}</th><th>Verdict</th></tr>
      <tr><td>Pass, High attendance</td><td>0.85</td><td>0.71</td><td style="color:var(--red)"><b>dependent</b> (0.51 ≠ 0.71 × 0.60 = 0.426)</td></tr>
      <tr><td>Toss jeyippu, Mazhai</td><td>0.5</td><td>0.5</td><td style="color:var(--acc)"><b>independent</b> (0.15 = 0.5 × 0.3)</td></tr></table>
    <div class="remember">Real data-la rendu numbers-um exact-aa equal aagradhu romba rare. Gap romba chinnadhaa irundhaa independent nu solrom (Python-la oru tolerance use pannuvom).</div>`,
    help: { say: 'Multiply the chance of the first event by the chance of the second given the first. For the test, compare P(A | B) with P(A).',
      formula: [[R`P(A \cap B) = P(B)\,P(A \mid B)`, L2s('multiplication rule', 'multiplication rule')], [R`P(A \cap B) = P(A)\,P(B)`, L2s('only when independent', 'independent-aa irundhaa mattum')]],
      steps: [['First Ace:', R`P(A_1) = \tfrac{4}{52}`], ['Second Ace given the first was an Ace (3 Aces left in 51 cards):', R`P(A_2 \mid A_1) = \tfrac{3}{51}`], ['Multiply:', R`\tfrac{4}{52}\cdot\tfrac{3}{51} = \tfrac{1}{221} = 0.0045`], ['Students test: P(Pass | High) vs P(Pass).', R`0.85 \ne 0.71`], ['Same test with joints: P(Pass ∩ High) vs product.', R`0.51 \ne 0.71 \times 0.60 = 0.426`]],
      answer: 'P(two Aces) = 1/221 = 0.0045. Pass and High attendance are dependent.',
      tg: { say: 'First event chance-a, first nadandha appuram second-oda chance-aal multiply pannunga. Test-ku P(A | B)-a P(A)-oda compare pannunga.',
        steps: ['First Ace:', 'First Ace aanaa second Ace (51 cards-la 3 Aces meedhi):', 'Multiply:', 'Students test: P(Pass | High) vs P(Pass).', 'Joints vechu adhe test: P(Pass ∩ High) vs product.'],
        answer: 'Rendu Aces = 1/221 = 0.0045. Pass-um High attendance-um dependent.' } },
    check: { q: 'P(A) = 0.4, P(B) = 0.5, P(A ∩ B) = 0.2. Are A and B independent?', opts: ['Yes: 0.4 × 0.5 = 0.2', 'No: 0.2 is smaller than 0.4', 'Only if they are mutually exclusive'], ans: 0,
      why: 'P(A)P(B) = 0.2 = P(A ∩ B), so they are independent. Equivalently P(A | B) = 0.2/0.5 = 0.4 = P(A).', hint: 'Multiply P(A) and P(B) and compare with the joint.',
      tg: { q: 'P(A) = 0.4, P(B) = 0.5, P(A ∩ B) = 0.2. A, B independent-aa?', why: 'P(A)P(B) = 0.2 = P(A ∩ B), so independent. Adhe maadhiri P(A | B) = 0.2/0.5 = 0.4 = P(A).', hint: 'P(A), P(B)-a multiply panni joint-oda compare pannunga.' } } },

  { k: 'Rule', t: 'Law of total probability: add up every path', b: `
    <p>When the world is split into groups ${T(R`B_1, B_2, \ldots`)} that do not overlap and cover everything (High and Low attendance), the chance of A is the sum over the groups:</p>
    <div class="fbox">${tex(R`P(A) = \sum_i P(B_i)\,P(A \mid B_i) = P(\text{High})P(\text{Pass}\mid\text{High}) + P(\text{Low})P(\text{Pass}\mid\text{Low})`)}</div>
    ${TOTAL_TREE(true)}
    <p>This is useful when you know the chance <b>inside each group</b> but not overall. Example: a factory has machine M1 (60% of items, 2% defective) and M2 (40% of items, 5% defective):</p>
    <div class="fbox">${tex(R`P(D) = 0.6 \times 0.02 + 0.4 \times 0.05 = 0.012 + 0.020 = 0.032`)}</div>
    <div class="remember">In decision trees, the weighted entropy after a split ${T(R`\sum_v \frac{|S_v|}{|S|}H(S_v)`)} has exactly this shape: weight of each branch × value inside the branch.</div>`,
    tb: `
    <p>Ulagam overlap illaadha, ellathayum cover pannura groups ${T(R`B_1, B_2, \ldots`)}-aa pirinjirundhaa (High, Low attendance), A-oda chance = groups mela sum:</p>
    <div class="fbox">${tex(R`P(A) = \sum_i P(B_i)\,P(A \mid B_i) = P(\text{High})P(\text{Pass}\mid\text{High}) + P(\text{Low})P(\text{Pass}\mid\text{Low})`)}</div>
    ${TOTAL_TREE(false)}
    <p><b>Ovvoru group-kullayum</b> chance theriyum, aana overall theriyaadha bodhu idhu useful. Udhaaranam: oru factory-la machine M1 (60% items, 2% defective), M2 (40% items, 5% defective):</p>
    <div class="fbox">${tex(R`P(D) = 0.6 \times 0.02 + 0.4 \times 0.05 = 0.012 + 0.020 = 0.032`)}</div>
    <div class="remember">Decision trees-la split-ku appuram weighted entropy ${T(R`\sum_v \frac{|S_v|}{|S|}H(S_v)`)} sariyaa idhe shape: ovvoru branch weight × branch-kulla value.</div>`,
    derive: { title: 'Why the paths add up', steps: [
      ['High and Low do not overlap and together are everybody, so A splits into two separate pieces.', R`A = (A \cap \text{High}) \cup (A \cap \text{Low})`],
      ['Pieces that do not overlap: just add (addition rule with zero overlap).', R`P(A) = P(A \cap \text{High}) + P(A \cap \text{Low})`],
      ['Write each joint with the multiplication rule.', R`P(A) = P(\text{High})P(A\mid\text{High}) + P(\text{Low})P(A\mid\text{Low})`],
      ['Numbers:', R`0.6 \times 0.85 + 0.4 \times 0.5 = 0.51 + 0.20 = 0.71`]],
      tg: { title: 'Paths yen add aagudhu', steps: [
        'High, Low overlap aagaadhu, serndhaa ellarum, so A rendu thani pieces-aa pirinjidum.',
        'Overlap illaadha pieces: summa add (zero overlap addition rule).',
        'Ovvoru joint-ayum multiplication rule-aal ezhudhunga.',
        'Numbers:'] } },
    help: { say: 'Follow each branch of the tree: multiply along the branch, then add the branches that end in the event.',
      formula: [[R`P(A) = \sum_i P(B_i)\,P(A \mid B_i)`, L2s('law of total probability', 'total probability')]],
      symbols: [[T('B_i'), L2s('groups that do not overlap and cover everybody', 'overlap illaadha, ellarayum cover pannura groups'), 'High, Low'], [T(R`P(A \mid B_i)`), L2s('chance of A inside group i', 'group i-kulla A-oda chance'), '0.85, 0.50']],
      steps: [['High path:', R`0.6 \times 0.85 = 0.51`], ['Low path:', R`0.4 \times 0.50 = 0.20`], ['Add:', R`P(\text{Pass}) = 0.71`], ['Factory, M1 path and M2 path:', R`0.012 + 0.020`], ['Total defective:', R`P(D) = 0.032`]],
      answer: 'P(Pass) = 0.71 (matches 142/200). P(defective) = 0.032.',
      tg: { say: 'Tree-oda ovvoru branch-ayum follow pannunga: branch-la multiply, event-la mudiyura branches-a add.',
        steps: ['High path:', 'Low path:', 'Add:', 'Factory, M1 path, M2 path:', 'Mottha defective:'],
        answer: 'P(Pass) = 0.71 (142/200-oda match). P(defective) = 0.032.' } } },

  { k: 'Preview', t: 'A first look at Bayes\' rule: the medical test', b: `
    <p class="big">A disease affects <b>1%</b> of people. A test catches <b>90%</b> of sick people, but also says "positive" for <b>5%</b> of healthy people. Ravi tests positive. Chance he is really sick?</p>
    <p>Most people guess 90%. Count with <b>10,000 people</b> instead (natural frequencies):</p>
    <table class="t" style="max-width:520px"><tr><th></th><th>Test +</th><th>Test −</th><th>Total</th></tr>
      <tr><td>Sick (1%)</td><td><b>90</b></td><td>10</td><td>100</td></tr>
      <tr><td>Healthy (99%)</td><td><b>495</b></td><td>9405</td><td>9900</td></tr>
      <tr><td>Total</td><td><b>585</b></td><td>9415</td><td>10000</td></tr></table>
    <div class="fbox">${tex(R`P(\text{Sick} \mid +) = \frac{90}{585} = 0.1538 \qquad \text{(only about 15\%!)}`)}</div>
    <p>The same thing with formulas is <b>Bayes' rule</b>: the multiplication rule written both ways, with the total probability below.</p>
    <div class="fbox">${tex(R`P(B \mid A) = \frac{P(A \mid B)\,P(B)}{P(A)} = \frac{0.9 \times 0.01}{0.9 \times 0.01 + 0.05 \times 0.99} = \frac{0.009}{0.0585} = 0.1538`)}</div>
    <div class="remember">Because healthy people are so many, their 5% false alarms (495) outnumber the real cases (90). Unit III, Topics 26–27 (Bayes' theorem and naive Bayes) goes deep; here we only need the idea: <b>P(A | B) and P(B | A) are different, and Bayes connects them.</b></div>`,
    tb: `
    <p class="big">Oru disease <b>1%</b> makkalukku irukku. Oru test sick aanavangala <b>90%</b> pidikkum, aana healthy aanavangalukkum <b>5%</b> "positive" sollum. Ravi-ku positive. Avan nijamaave sick-aa irukka chance?</p>
    <p>Niraiya per 90% nu guess pannuvaanga. Badhilaa <b>10,000 per</b>-a vechu ennunga (natural frequencies):</p>
    <table class="t" style="max-width:520px"><tr><th></th><th>Test +</th><th>Test −</th><th>Mottham</th></tr>
      <tr><td>Sick (1%)</td><td><b>90</b></td><td>10</td><td>100</td></tr>
      <tr><td>Healthy (99%)</td><td><b>495</b></td><td>9405</td><td>9900</td></tr>
      <tr><td>Mottham</td><td><b>585</b></td><td>9415</td><td>10000</td></tr></table>
    <div class="fbox">${tex(R`P(\text{Sick} \mid +) = \frac{90}{585} = 0.1538 \qquad \text{(kittatthatta 15\% mattum!)}`)}</div>
    <p>Idhaye formulas-la ezhudhunaa <b>Bayes rule</b>: multiplication rule-a rendu vazhiyilum ezhudhi, keezha total probability.</p>
    <div class="fbox">${tex(R`P(B \mid A) = \frac{P(A \mid B)\,P(B)}{P(A)} = \frac{0.9 \times 0.01}{0.9 \times 0.01 + 0.05 \times 0.99} = \frac{0.009}{0.0585} = 0.1538`)}</div>
    <div class="remember">Healthy makkal romba adhigam, so avangaloda 5% false alarms (495) real cases (90)-a vida adhigam. Unit III, Topics 26–27 (Bayes theorem, naive Bayes) aazhamaa pogum; inga idea mattum podhum: <b>P(A | B)-um P(B | A)-um vera vera, Bayes avangala connect pannum.</b></div>`,
    help: { say: 'Imagine 10,000 people, split them by sick/healthy, then by test result. Among all positives, count the sick ones.',
      formula: [[R`P(B \mid A) = \frac{P(A \mid B)P(B)}{P(A)}`, L2s('Bayes\' rule', 'Bayes rule')], [R`P(A) = P(A\mid B)P(B) + P(A\mid B')P(B')`, L2s('the denominator, by total probability', 'denominator, total probability-aal')]],
      symbols: [[T(R`P(\text{Sick})`), L2s('prior: chance before the test (prevalence)', 'prior: test-ku munnaadi chance (prevalence)'), '0.01'], [T(R`P(+\mid\text{Sick})`), L2s('sensitivity: the test catches the sick', 'sensitivity: test sick-a pidikkum'), '0.90'], [T(R`P(+\mid\text{Healthy})`), L2s('false positive rate', 'false positive rate'), '0.05'], [T(R`P(\text{Sick}\mid +)`), L2s('posterior: chance after a positive test', 'posterior: positive-ku appuram chance'), '0.1538']],
      steps: [['Sick and positive:', R`10000 \times 0.01 \times 0.9 = 90`], ['Healthy but positive:', R`10000 \times 0.99 \times 0.05 = 495`], ['All positives:', R`90 + 495 = 585`], ['Share of sick among positives:', R`\tfrac{90}{585} = 0.1538`], ['Same by the formula:', R`\tfrac{0.009}{0.0585} = 0.1538`]],
      answer: 'P(Sick | +) = 0.1538, while P(+ | Sick) = 0.9. A positive test raises the chance from 1% to about 15%, not to 90%.',
      tg: { say: '10,000 per-a karpanai pannunga, sick/healthy-aa piringa, appuram test result-aal. Ella positives-layum sick aanavangala ennunga.',
        steps: ['Sick-um positive-um:', 'Healthy, aana positive:', 'Ella positives:', 'Positives-la sick pangu:', 'Formula-vaalum adhe:'],
        answer: 'P(Sick | +) = 0.1538, aana P(+ | Sick) = 0.9. Positive test chance-a 1%-la irundhu kittatthatta 15%-ku yeththum, 90%-ku illa.' } },
    check: { q: 'Which number is the sensitivity of the test, P(+ | Sick)?', opts: ['0.1538', '0.90', '0.0585'], ans: 1,
      why: 'Sensitivity is the chance the test is positive given the person is sick: 0.90. 0.1538 is the opposite direction, P(Sick | +); 0.0585 is P(+) for everybody.', hint: 'Read the condition after the bar: "given sick".',
      tg: { q: 'Test-oda sensitivity P(+ | Sick) endha number?', why: 'Sensitivity = aal sick-aa irundhaa test positive aagura chance: 0.90. 0.1538 opposite direction, P(Sick | +); 0.0585 = ellarukkum P(+).', hint: 'Bar-ku appuram irukura condition-a padinga: "given sick".' } } },

  { k: 'New word', t: 'Random variable and expected value', b: `
    <p>A <b>random variable</b> ${T('X')} is a number decided by chance: the face of a die, the number of heads in 2 tosses, the runs scored off one ball. Its <b>expected value</b> is the long-run average, each value weighted by its probability:</p>
    <div class="fbox">${tex(R`E[X] = \sum_x x \, P(X = x)`)}</div>
    <table class="t" style="max-width:520px"><tr><th>X = heads in 2 tosses</th><td>0</td><td>1</td><td>2</td></tr><tr><th>outcomes</th><td>TT</td><td>HT, TH</td><td>HH</td></tr><tr><th>P(X = x)</th><td>1/4</td><td>2/4</td><td>1/4</td></tr><tr><th>x · P</th><td>0</td><td>0.5</td><td>0.5</td></tr></table>
    <p>${T(R`E[X] = 0 + 0.5 + 0.5 = 1`)} head on average. One die: ${T(R`E = \frac{1 + 2 + \cdots + 6}{6} = 3.5`)} (a value the die never shows: an average, not a prediction of one roll).</p>
    <p><b>College fest stall:</b> pay ₹10, roll a die, win ₹30 on a six. Your expected gain: ${T(R`30 \times \tfrac16 - 10 = 5 - 10 = -5`)} rupees per game. The stall wins in the long run.</p>
    <div class="remember">In ML, the "loss" we minimise is an expected value: the average error over all the examples we might see.</div>`,
    tb: `
    <p><b>Random variable</b> ${T('X')} = chance decide pannura number: die face, 2 tosses-la heads ennikkai, oru ball-la adicha runs. Adhoda <b>expected value</b> = long-run average, ovvoru value-um adhoda probability-aal weight panni:</p>
    <div class="fbox">${tex(R`E[X] = \sum_x x \, P(X = x)`)}</div>
    <table class="t" style="max-width:520px"><tr><th>X = 2 tosses-la heads</th><td>0</td><td>1</td><td>2</td></tr><tr><th>outcomes</th><td>TT</td><td>HT, TH</td><td>HH</td></tr><tr><th>P(X = x)</th><td>1/4</td><td>2/4</td><td>1/4</td></tr><tr><th>x · P</th><td>0</td><td>0.5</td><td>0.5</td></tr></table>
    <p>${T(R`E[X] = 0 + 0.5 + 0.5 = 1`)} head sarasari. Oru die: ${T(R`E = \frac{1 + 2 + \cdots + 6}{6} = 3.5`)} (die kaattave kaattaadha value: idhu average, oru roll-oda prediction illa).</p>
    <p><b>College fest stall:</b> ₹10 kattunga, die roll, six vandhaa ₹30. Unga expected gain: ${T(R`30 \times \tfrac16 - 10 = 5 - 10 = -5`)} rupees per game. Long run-la stall dhaan jeyikkum.</p>
    <div class="remember">ML-la naama minimise pannura "loss" oru expected value: paakka koodiya ella examples mela average error.</div>`,
    help: { say: 'List the values of X with their probabilities, multiply each value by its probability, and add.',
      formula: [[R`E[X] = \sum_x x\,P(X = x)`, L2s('expected value (weighted average)', 'expected value (weighted average)')]],
      symbols: [[T('X'), L2s('the random variable (a number decided by chance)', 'random variable (chance decide pannura number)'), L2s('heads in 2 tosses', '2 tosses-la heads')], [T('E[X]'), L2s('long-run average of X', 'X-oda long-run average'), '1']],
      steps: [['Values and probabilities:', R`P(0) = \tfrac14,\ P(1) = \tfrac12,\ P(2) = \tfrac14`], ['Products:', R`0 \cdot \tfrac14,\ 1 \cdot \tfrac12,\ 2 \cdot \tfrac14`], ['Add:', R`E[X] = 0 + 0.5 + 0.5 = 1`], ['Fest stall, gain X = 20 (win ₹30 − ₹10) or −10:', R`20 \cdot \tfrac16 + (-10)\cdot\tfrac56 = \tfrac{20 - 50}{6} = -5`]],
      answer: 'E[heads in 2 tosses] = 1; E[one die] = 3.5; fest stall: −₹5 per game.',
      tg: { say: 'X-oda values-a probabilities-oda list pannunga, ovvoru value-ayum adhoda probability-aal multiply panni add pannunga.',
        steps: ['Values, probabilities:', 'Products:', 'Add:', 'Fest stall, gain X = 20 (₹30 jeyippu − ₹10) illa −10:'],
        answer: 'E[2 tosses-la heads] = 1; E[oru die] = 3.5; fest stall: game-ku −₹5.' } },
    check: { q: 'X takes the value 10 with probability 0.2 and 0 otherwise. What is E[X]?', opts: ['5', '2', '10'], ans: 1,
      why: 'E[X] = 10 × 0.2 + 0 × 0.8 = 2. (5 would be the plain average of 10 and 0, ignoring the probabilities.)', hint: 'Multiply each value by its probability and add.',
      tg: { q: 'X 0.2 probability-la 10, illaatti 0. E[X] enna?', why: 'E[X] = 10 × 0.2 + 0 × 0.8 = 2. (5 = 10, 0-oda plain average, probabilities-a vittutta.)', hint: 'Ovvoru value-ayum probability-aal multiply panni add pannunga.' } } },

  { k: 'Link to ML', t: 'Class proportions p<sub>i</sub>: what decision trees count', b: `
    <p>Inside any group of examples, the share of class ${T('i')} is a probability:</p>
    <div class="fbox">${tex(R`p_i = \frac{\text{number of examples of class } i}{\text{size of the group}},\qquad \sum_i p_i = 1`)}</div>
    <table class="t"><tr><th>Group</th><th>counts</th><th>${T('p_i')}</th><th>Entropy ${T(R`-\sum p_i \log_2 p_i`)}</th><th>Gini ${T(R`1 - \sum p_i^2`)}</th></tr>
      <tr><td>Play Tennis, 14 days</td><td>9 Yes, 5 No</td><td>0.643, 0.357</td><td>0.940</td><td>0.459</td></tr>
      <tr><td>All 200 students</td><td>142 Pass, 58 Fail</td><td>0.71, 0.29</td><td>0.869</td><td>0.412</td></tr>
      <tr><td>High attendance only</td><td>102 Pass, 18 Fail</td><td>0.85, 0.15</td><td>0.610</td><td>0.255</td></tr>
      <tr><td>Low attendance only</td><td>40 Pass, 40 Fail</td><td>0.50, 0.50</td><td>1.000</td><td>0.500</td></tr></table>
    <p>The p<sub>i</sub> inside the High group are <b>conditional probabilities</b> ${T(R`P(\text{Pass} \mid \text{High})`)}. A tree that asks "attendance high?" first makes the High branch purer (entropy 0.610 &lt; 0.869). Topic 12 (entropy), Topic 17 (Gini) build directly on these p<sub>i</sub>.</p>
    <div class="remember">Every impurity measure of a decision tree is a formula in the class proportions p<sub>i</sub>, and those are just probabilities from counting.</div>`,
    tb: `
    <p>Endha group examples-kullayum class ${T('i')}-oda pangu oru probability:</p>
    <div class="fbox">${tex(R`p_i = \frac{\text{class } i \text{ examples}}{\text{group size}},\qquad \sum_i p_i = 1`)}</div>
    <table class="t"><tr><th>Group</th><th>counts</th><th>${T('p_i')}</th><th>Entropy ${T(R`-\sum p_i \log_2 p_i`)}</th><th>Gini ${T(R`1 - \sum p_i^2`)}</th></tr>
      <tr><td>Play Tennis, 14 days</td><td>9 Yes, 5 No</td><td>0.643, 0.357</td><td>0.940</td><td>0.459</td></tr>
      <tr><td>Ella 200 students</td><td>142 Pass, 58 Fail</td><td>0.71, 0.29</td><td>0.869</td><td>0.412</td></tr>
      <tr><td>High attendance mattum</td><td>102 Pass, 18 Fail</td><td>0.85, 0.15</td><td>0.610</td><td>0.255</td></tr>
      <tr><td>Low attendance mattum</td><td>40 Pass, 40 Fail</td><td>0.50, 0.50</td><td>1.000</td><td>0.500</td></tr></table>
    <p>High group-kulla irukura p<sub>i</sub> = <b>conditional probabilities</b> ${T(R`P(\text{Pass} \mid \text{High})`)}. "Attendance high-aa?" nu modhalla kekkura tree High branch-a purer aakkum (entropy 0.610 &lt; 0.869). Topic 12 (entropy), Topic 17 (Gini) indha p<sub>i</sub> mela dhaan kattapadudhu.</p>
    <div class="remember">Decision tree-oda ovvoru impurity measure-um class proportions p<sub>i</sub>-la oru formula; avai counting-la vara probabilities dhaan.</div>`,
    help: { say: 'Count each class in the group and divide by the group size. These p_i always add to 1, and they are the only input that entropy and Gini need.',
      formula: [[R`p_i = n_i / n`, L2s('class proportion', 'class proportion')], [R`\text{Gini} = 1 - \sum_i p_i^2`, L2s('Gini impurity (Topic 17)', 'Gini impurity (Topic 17)')]],
      steps: [['Play Tennis proportions:', R`p_{yes} = \tfrac{9}{14} = 0.643,\ p_{no} = \tfrac{5}{14} = 0.357`], ['They add to 1:', R`0.643 + 0.357 = 1`], ['Gini:', R`1 - (0.643^2 + 0.357^2) = 1 - \tfrac{81 + 25}{196} = 0.459`], ['High group (a conditional probability):', R`p_{pass} = P(\text{Pass}\mid\text{High}) = 0.85`], ['Gini of the High group:', R`1 - (0.85^2 + 0.15^2) = 1 - 0.745 = 0.255`]],
      answer: 'p_i = count ÷ group size. Play Tennis: 0.643, 0.357 → Gini 0.459, entropy 0.940.',
      tg: { say: 'Group-la ovvoru class-ayum enni group size-aal divide pannunga. Indha p_i eppovum add panna 1; entropy, Gini-ku venumaana ore input idhu dhaan.',
        steps: ['Play Tennis proportions:', 'Add panna 1:', 'Gini:', 'High group (oru conditional probability):', 'High group Gini:'],
        answer: 'p_i = count ÷ group size. Play Tennis: 0.643, 0.357 → Gini 0.459, entropy 0.940.' } },
    check: { q: 'A tree node has 6 Yes and 2 No. What is p<sub>Yes</sub>?', opts: ['0.75', '3', '0.25'], ans: 0,
      why: 'p_Yes = 6 / (6 + 2) = 6/8 = 0.75. (3 is the ratio Yes : No, not a probability.)', hint: 'Divide by the group size, not by the other count.',
      tg: { q: 'Oru tree node-la 6 Yes, 2 No. p<sub>Yes</sub> enna?', why: 'p_Yes = 6 / (6 + 2) = 6/8 = 0.75. (3 = Yes : No ratio, probability illa.)', hint: 'Group size-aal divide pannunga, innoru count-aal illa.' } } },

  { k: 'Careful', t: 'Common mistakes (and how to avoid them)', b: `
    <table class="t"><tr><th>Mistake</th><th>Example</th><th>Correct</th></tr>
      <tr><td>Dividing by the grand total for a conditional</td><td>P(Pass | Low) = 40/200 = 0.20</td><td>40/80 = 0.50 (divide by the Low row)</td></tr>
      <tr><td>Swapping the condition</td><td>P(Sick | +) = P(+ | Sick) = 0.9</td><td>0.1538 (use Bayes)</td></tr>
      <tr><td>Forgetting the overlap</td><td>P(K or ♥) = 17/52</td><td>16/52 = 0.3077</td></tr>
      <tr><td>Mutually exclusive = independent</td><td>"win toss" and "lose toss" are independent</td><td>They are mutually exclusive and dependent</td></tr>
      <tr><td>Multiplying when events are dependent</td><td>P(two Aces) = (4/52)²</td><td>(4/52)(3/51) = 0.0045</td></tr>
      <tr><td>Trusting a small sample</td><td>3 heads in 4 tosses → P(H) = 0.75</td><td>Need many trials; 4 is far too few</td></tr>
      <tr><td>Comparing floats with ==</td><td><code>0.1 + 0.2 == 0.3</code> is False</td><td><code>abs(a - b) &lt; 1e-9</code></td></tr></table>
    <div class="remember">Before every answer ask: <b>what is my world?</b> (everybody, or only the B rows?) and <b>is the answer between 0 and 1?</b></div>`,
    tb: `
    <table class="t"><tr><th>Thappu</th><th>Udhaaranam</th><th>Sari</th></tr>
      <tr><td>Conditional-ku grand total-aal divide</td><td>P(Pass | Low) = 40/200 = 0.20</td><td>40/80 = 0.50 (Low row-aal divide)</td></tr>
      <tr><td>Condition-a maathi ezhudhuradhu</td><td>P(Sick | +) = P(+ | Sick) = 0.9</td><td>0.1538 (Bayes use pannunga)</td></tr>
      <tr><td>Overlap-a marakkuradhu</td><td>P(K illa ♥) = 17/52</td><td>16/52 = 0.3077</td></tr>
      <tr><td>Mutually exclusive = independent nu ninaikkuradhu</td><td>"toss win", "toss lose" independent</td><td>Avai mutually exclusive, dependent</td></tr>
      <tr><td>Dependent events-a summa multiply</td><td>P(rendu Aces) = (4/52)²</td><td>(4/52)(3/51) = 0.0045</td></tr>
      <tr><td>Chinna sample-a nambuvadhu</td><td>4 tosses-la 3 heads → P(H) = 0.75</td><td>Niraiya trials venum; 4 romba kammi</td></tr>
      <tr><td>Floats-a == vechu compare</td><td><code>0.1 + 0.2 == 0.3</code> False</td><td><code>abs(a - b) &lt; 1e-9</code></td></tr></table>
    <div class="remember">Ovvoru answer-kkum munnaadi kelunga: <b>en ulagam edhu?</b> (ellarum-aa, illa B rows mattum-aa?), <b>answer 0-ku 1-ku naduvula irukkaa?</b></div>`,
    help: { say: 'Most probability mistakes come from using the wrong world (wrong denominator) or the wrong direction of the condition.',
      steps: [['Wrong world:', R`\tfrac{40}{200} = 0.20 \ \text{is } P(\text{Low} \cap \text{Pass}),\ \text{not } P(\text{Pass}\mid\text{Low})`], ['Right world:', R`P(\text{Pass}\mid\text{Low}) = \tfrac{40}{80} = 0.50`], ['Wrong direction:', R`P(+\mid\text{Sick}) = 0.9`], ['Right direction:', R`P(\text{Sick}\mid +) = 0.1538`]],
      answer: 'Always decide the world (denominator) and the direction of the condition first.',
      tg: { say: 'Niraiya probability thappugal thappaana ulagam (thappaana denominator) illa condition-oda thappaana direction-la irundhu varum.',
        steps: ['Thappaana ulagam:', 'Sariyaana ulagam:', 'Thappaana direction:', 'Sariyaana direction:'],
        answer: 'Modhalla ulagatha (denominator), condition direction-a decide pannunga.' } },
    check: { q: 'A student writes P(Pass | Low) = 40 ÷ 200. What did they actually compute?', opts: ['P(Pass | Low)', 'The joint P(Low ∩ Pass)', 'P(Low | Pass)'], ans: 1,
      why: 'Dividing a cell by the grand total gives the joint probability P(Low ∩ Pass) = 0.20. The conditional divides by the Low row total: 40/80 = 0.50.', hint: 'Which world did they divide by?',
      tg: { q: 'Oru student P(Pass | Low) = 40 ÷ 200 nu ezhudhuraanga. Nijamaa enna kandupidichaanga?', why: 'Cell-a grand total-aal divide panna joint P(Low ∩ Pass) = 0.20. Conditional Low row total-aal divide pannum: 40/80 = 0.50.', hint: 'Endha ulagathaal divide pannaanga?' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Trace cond_prob line by line', b: `
    <p>${L2s('The function below computes P(A | B) from a list of (attendance, result) records by counting. Press <b>Play</b> and watch <code>n_b</code> (size of the world B) and <code>n_ab</code> (A inside B) grow, row by row.', 'Keezha irukura function (attendance, result) records list-la irundhu count panni P(A | B) kandupidikkum. <b>Play</b> press panni <code>n_b</code> (B ulagathoda size), <code>n_ab</code> (B-kulla A) row by row valarradha paarunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The loop visits every record once. Records that are not B are skipped (they are outside the world). Inside B we count the A ones. At the end we divide.',
      steps: [['Records with attendance High: rows 1, 3, 4, 6.', R`n_B = 4`], ['Of those, Pass: rows 1, 3, 6.', R`n_{AB} = 3`], ['Divide:', R`P(\text{Pass}\mid\text{High}) = \tfrac34 = 0.75`], ['Rows 2 and 5 (Low) never touch the counters.', R`\text{outside the world } B`]],
      answer: 'cond_prob(rows, "Pass", "High") returns 0.75.',
      tg: { say: 'Loop ovvoru record-ayum oru thadava paakkum. B illaadha records skip (ulagathukku veliya). B-kulla A-va ennurom. Kadaisiyila divide.',
        steps: ['Attendance High records: rows 1, 3, 4, 6.', 'Adhula Pass: rows 1, 3, 6.', 'Divide:', 'Rows 2, 5 (Low) counters-a thodave thodaadhu.'],
        answer: 'cond_prob(rows, "Pass", "High") 0.75 return pannum.' } } },
];

/* ---------- Maths lab ---------- */
const NLIST = [10, 30, 100, 300, 1000, 3000, 10000];
const zoneErr = e => e <= 0.02 ? 'ok' : e <= 0.05 ? 'mid' : 'bad';
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const tossRun = (p, n, seed = 7) => { const r = rng(seed); let h = 0; const run = []; for (let i = 1; i <= n; i++){ if (r() < p) h++; run.push(h / i); } return { h, run }; };
const condOf = t => { const n = t.HP + t.HF + t.LP + t.LF, rH = t.HP + t.HF, rL = t.LP + t.LF, cP = t.HP + t.LP;
  return { n, rH, rL, cP, pP: n ? cP / n : 0, pH: n ? rH / n : 0, pPH: rH ? t.HP / rH : 0, pPL: rL ? t.LP / rL : 0, pHP: cP ? t.HP / cP : 0, jHP: n ? t.HP / n : 0 }; };
const zoneGap = g => g <= 0.02 ? 'ok' : g <= 0.1 ? 'mid' : 'bad';
const bayes = (prev, sens, fpr) => { const pp = prev * sens + (1 - prev) * fpr; return { pp, post: pp ? prev * sens / pp : 0 }; };
const zonePost = q => q >= 0.9 ? 'ok' : q >= 0.5 ? 'mid' : 'bad';

const MATHLAB = [
  { t: 'Frequency → probability: the coin-toss simulator', tag: 'Step 1',
    intro: { word: 'Relative frequency and the law of large numbers', plain: 'Toss a coin many times and divide the number of heads by the number of tosses. With few tosses the share jumps around; with many tosses it settles near the true probability.',
      maths: `${T(R`\hat p_n = \frac{n_H}{n} \to p`)} as ${T(R`n \to \infty`)}. The typical error shrinks like ${T(R`\sqrt{p(1-p)/n}`)}: 100 times more tosses → 10 times smaller error.`,
      ml: 'Every probability a model learns from data is a relative frequency. More data → more trustworthy probabilities. A rule learned from 10 examples is shaky; from 10,000 it is solid.',
      eg: 'Fair coin (p = 0.5), seed 7: try n = 10, then n = 10000 and compare the error.',
      tg: { plain: 'Coin-a niraiya thadava toss panni heads ennikkai-a tosses ennikkai-aal divide pannunga. Konjam tosses-la pangu thaavum; niraiya tosses-la unmaiyaana probability pakkam settle aagum.',
        maths: `${T(R`n \to \infty`)} aaga aaga ${T(R`\hat p_n = n_H / n \to p`)}. Error ${T(R`\sqrt{p(1-p)/n}`)} maadhiri korayum: 100 madangu tosses → 10 madangu chinna error.`,
        ml: 'Data-la irundhu model kathukkura ovvoru probability-um oru relative frequency. Adhiga data → nambakkoodiya probabilities. 10 examples-la kathukitta rule aadum; 10,000-la uruthi.',
        eg: 'Fair coin (p = 0.5), seed 7: n = 10, appuram n = 10000 try panni error-a compare pannunga.' } },
    say: 'Move <b>true p</b> (the coin\'s real chance of heads) and <b>number of tosses</b>. The curve is the running share of heads; the green band is "within 0.02 of p" (safe), amber "within 0.05" (careful), red is further away (not safe). The tosses come from a fixed seed, so the same settings always give the same curve. Then take the tour.',
    say_tg: '<b>true p</b> (coin-oda unmaiyaana heads chance), <b>tosses ennikkai</b>-a nagatthunga. Curve = running heads pangu; green band = "p-la irundhu 0.02-kulla" (safe), amber = "0.05-kulla" (careful), red = adhukku mela dhooram (not safe). Tosses fixed seed-la varudhu, so same settings-ku eppovum same curve. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('|share − p| ≤ 0.02: safe to use as P', '|share − p| ≤ 0.02: P-aa use pannalaam')}</span><span class="z-mid">⚠ ${L2('≤ 0.05: careful, rough estimate', '≤ 0.05: careful, rough estimate')}</span><span class="z-bad">❌ ${L2('> 0.05: not safe, too few tosses', '> 0.05: not safe, tosses romba kammi')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens as the number of tosses grows (impact table)', 'Tosses adhigam aaga aaga enna aagum (impact table)')}</div><div class="imp"></div>`;
      let p = 0.5, ni = 2;
      const base = () => ({ x: [0.9, 4.1], y: [0, 1], xlabel: 'log10(number of tosses)', ylabel: 'share of heads' });
      const pl = MK.plot(el.querySelector('.plothost'), base());
      const curve = (pp, n) => { const { run } = tossRun(pp, n), segs = [], step = Math.max(1, Math.floor(n / 300)); let prev = null;
        for (let i = 9; i < n; i += step){ const x = Math.log10(i + 1), y = run[i]; if (prev) segs.push({ x1: prev[0], y1: prev[1], x2: x, y2: y, color: '#2e44b8', width: 2 }); prev = [x, y]; }
        return { segs, last: run[n - 1] }; };
      const zb = pp => [{ y1: 0, y2: 1, color: '#c9403a', op: 0.08 }, { y1: pp - 0.05, y2: pp + 0.05, color: '#d97706', op: 0.18 }, { y1: pp - 0.02, y2: pp + 0.02, color: '#0f766e', op: 0.25, label: 'p ± 0.02' }];
      const go = () => {
        const n = NLIST[ni], c = curve(p, n), { h } = tossRun(p, n), err = Math.abs(h / n - p), z = zoneErr(err);
        pl.draw({ hbands: zb(p), segs: c.segs, hlines: [{ y: p, label: `p = ${f2(p)}`, color: '#0f766e' }], points: [{ x: Math.log10(n), y: h / n, label: f3(h / n), color: '#d97706', left: true }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ After ${n} tosses the share ${f4(h / n)} is within ${f3(err)} of p. Safe to use as the probability.`, `✅ ${n} tosses-ku appuram pangu ${f4(h / n)}, p-la irundhu ${f3(err)} dhaan. Probability-aa use pannalaam.`)
          : z === 'mid' ? L2(`⚠ Error ${f3(err)}: a rough estimate. More tosses would make it trustworthy.`, `⚠ Error ${f3(err)}: rough estimate. Innum tosses panna nambalaam.`)
          : L2(`❌ Error ${f3(err)}: with only ${n} tosses the share can be far from p. Do not trust it.`, `❌ Error ${f3(err)}: ${n} tosses mattum-na pangu p-la irundhu romba dhooram irukkalaam. Nambaadheenga.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = tex(`\\hat p = \\frac{n_H}{n} = \\frac{${h}}{${n}} = ${f4(h / n)}`) + tex(`|\\hat p - p| = |${f4(h / n)} - ${f2(p)}| = ${f4(err)}`) + tex(`\\text{typical error } \\sqrt{p(1-p)/n} = \\sqrt{${f2(p)} \\times ${f2(1 - p)} / ${n}} = ${f4(Math.sqrt(p * (1 - p) / n))}`);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>n</th><th>${L2('heads', 'heads')}</th><th>${L2('share', 'pangu')}</th><th>${L2('error', 'error')}</th><th>${L2('typical error', 'typical error')}</th><th>zone</th></tr>${NLIST.map((m, i) => { const r = tossRun(p, m).h, e = Math.abs(r / m - p); return `<tr class="${i === ni ? 'cur' : ''}"><td>${m}</td><td>${r}</td><td>${f4(r / m)}</td><td>${f4(e)}</td><td>${f4(Math.sqrt(p * (1 - p) / m))}</td><td>${ZI[zoneErr(e)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2('true p', 'true p'), min: 0.1, max: 0.9, step: 0.05, value: p, fmt: v => v.toFixed(2), onInput: v => { p = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: L2('tosses', 'tosses'), min: 0, max: NLIST.length - 1, step: 1, value: ni, fmt: v => String(NLIST[v]), onInput: v => { ni = v; go(); } });
      go();
      const c10 = curve(0.5, 10000);
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · The true probability.</b> A fair coin has p = 0.5: the green line. We never see p directly; we only see tosses.', '<b>1 · Unmaiyaana probability.</b> Fair coin-ku p = 0.5: green line. p-a naama nera paakka mudiyaadhu; tosses mattum dhaan theriyum.'), tex: R`p = P(H) = \tfrac12`,
          draw: { hbands: zb(0.5), segs: [], points: [], hlines: [{ y: 0.5, label: 'p = 0.5', color: '#0f766e' }] } },
        { t: L2('<b>2 · The first tosses.</b> After 10 to 30 tosses the share is wild: it can easily be 0.3 or 0.7.', '<b>2 · Modhal tosses.</b> 10–30 tosses-ku appuram pangu thaaru-maaru: 0.3 illa 0.7 kooda varalaam.'), tex: R`\hat p_{10} = \tfrac{n_H}{10}`,
          draw: { hbands: zb(0.5), segs: c10.segs.filter(s => s.x2 <= 1.5), hlines: [{ y: 0.5, color: '#0f766e' }], points: [] } },
        { t: L2('<b>3 · More tosses.</b> By 1000 tosses the curve stays inside the amber band most of the time.', '<b>3 · Adhiga tosses.</b> 1000 tosses-la curve perumbaalum amber band-kulla irukkum.'), tex: R`\sqrt{0.25/1000} = 0.0158`,
          draw: { hbands: zb(0.5), segs: c10.segs.filter(s => s.x2 <= 3), hlines: [{ y: 0.5, color: '#0f766e' }], points: [] } },
        { t: L2('<b>4 · The long run.</b> At 10000 tosses the share hugs 0.5. This is the law of large numbers: frequency → probability.', '<b>4 · Long run.</b> 10000 tosses-la pangu 0.5-a ottikkum. Idhu law of large numbers: frequency → probability.'), tex: R`\sqrt{0.25/10000} = 0.005`,
          draw: { hbands: zb(0.5), segs: c10.segs, hlines: [{ y: 0.5, color: '#0f766e' }], points: [{ x: 4, y: c10.last, label: f3(c10.last), color: '#d97706', left: true }] } },
      ], { title: L2('How frequency becomes probability on this graph', 'Frequency epdi probability aagudhu, indha graph-la'), onEnd: go });
    } },

  { t: 'Contingency table explorer: joint, marginal, conditional', tag: 'Step 2',
    intro: { word: 'Conditional probability and independence from a table', plain: 'Change the four counts of the attendance × result table. See the joint, marginal and conditional probabilities, and whether knowing the attendance changes the chance of passing.',
      maths: `${T(R`P(\text{Pass}\mid\text{High}) = \frac{n_{HP}}{n_H}`)}, ${T(R`P(\text{Pass}) = \frac{n_P}{n}`)}. Independent when ${T(R`P(\text{Pass}\mid\text{High}) = P(\text{Pass}\mid\text{Low}) = P(\text{Pass})`)}.`,
      ml: 'If a feature is independent of the label, it is useless for prediction: the tree gains nothing by asking it. Big gaps between the conditional probabilities = a useful feature.',
      eg: 'Our college: 0.85 vs 0.50 vs 0.71 → strongly dependent. Try the "independent" preset.',
      tg: { plain: 'Attendance × result table-oda naalu counts-a maathunga. Joint, marginal, conditional probabilities-um, attendance therinjaa pass chance maarudha nu-um paarunga.',
        maths: `${T(R`P(\text{Pass}\mid\text{High}) = n_{HP} / n_H`)}, ${T(R`P(\text{Pass}) = n_P / n`)}. ${T(R`P(\text{Pass}\mid\text{High}) = P(\text{Pass}\mid\text{Low}) = P(\text{Pass})`)}-na independent.`,
        ml: 'Oru feature label-oda independent-na, prediction-ku useless: adha kettaa tree-ku edhuvum kidaikkaadhu. Conditional probabilities naduvula periya gap = useful feature.',
        eg: 'Namma college: 0.85 vs 0.50 vs 0.71 → romba dependent. "Independent" preset try pannunga.' } },
    say: 'Pick a preset or move the four sliders. The dots show P(Pass | High) and P(Pass | Low); the dashed line is P(Pass). The coloured bands around P(Pass) are the zones: green = gap ≤ 0.02 (independent for practical use), amber ≤ 0.1, red = clearly dependent.',
    say_tg: 'Oru preset choose pannunga illa naalu sliders-a nagatthunga. Dots = P(Pass | High), P(Pass | Low); dashed line = P(Pass). P(Pass)-a sutthi irukura colour bands = zones: green = gap ≤ 0.02 (practical-aa independent), amber ≤ 0.1, red = theliva dependent.',
    widget(el){
      const PRE = [[L2('Our college', 'Namma college'), { HP: 102, HF: 18, LP: 40, LF: 40 }], [L2('Independent', 'Independent'), { HP: 72, HF: 48, LP: 48, LF: 32 }], [L2('Weak link', 'Konjam link'), { HP: 80, HF: 40, LP: 48, LF: 32 }], [L2('Reversed', 'Thalaikeezh'), { HP: 50, HF: 70, LP: 60, LF: 20 }]];
      el.innerHTML = `<div class="chips">${PRE.map((p, i) => `<button data-i="${i}">${p[0]}</button>`).join('')}</div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('gap ≤ 0.02: independent (attendance tells nothing)', 'gap ≤ 0.02: independent (attendance edhuvum sollaadhu)')}</span><span class="z-mid">⚠ ${L2('gap ≤ 0.1: weak link, check with more data', 'gap ≤ 0.1: weak link, innum data vechu check')}</span><span class="z-bad">❌ ${L2('gap > 0.1: dependent, do not treat as independent', 'gap > 0.1: dependent, independent-aa treat pannaadheenga')}</span></div></div><div><div class="tabbox"></div><div class="sl"></div><div class="zv"></div></div></div><div class="mlwork"></div><div class="outlab">${L2('Presets compared with your table (impact table)', 'Presets vs unga table (impact table)')}</div><div class="imp"></div>`;
      let t = Object.assign({}, PRE[0][1]);
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [0, 3], xlabel: 'probability of Pass', ylabel: '' });
      const sls = {};
      const go = () => {
        const c = condOf(t), gap = Math.max(Math.abs(c.pPH - c.pP), Math.abs(c.pPL - c.pP)), z = zoneGap(gap);
        pl.draw({ bands: [{ x1: 0, x2: 1, color: '#c9403a', op: 0.08 }, { x1: c.pP - 0.1, x2: c.pP + 0.1, color: '#d97706', op: 0.18 }, { x1: c.pP - 0.02, x2: c.pP + 0.02, color: '#0f766e', op: 0.3 }],
          vlines: [{ x: c.pP, label: `P(Pass) = ${f3(c.pP)}`, color: '#0f766e' }], points: [{ x: c.pPH, y: 2, label: `P(Pass | High) = ${f3(c.pPH)}`, color: '#2e44b8', left: c.pPH > 0.6 }, { x: c.pPL, y: 1, label: `P(Pass | Low) = ${f3(c.pPL)}`, color: '#6d4bc2', left: c.pPL > 0.6 }] });
        el.querySelector('.tabbox').innerHTML = ctab(t);
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>Independent</b> (largest gap ${f3(gap)}): knowing the attendance does not change the chance of passing.`, `✅ <b>Independent</b> (periya gap ${f3(gap)}): attendance therinjaalum pass chance maaradhu.`)
          : z === 'mid' ? L2(`⚠ <b>Weak dependence</b> (gap ${f3(gap)}). It could be chance; collect more data before deciding.`, `⚠ <b>Konjam dependence</b> (gap ${f3(gap)}). Chance-aa kooda irukkalaam; decide panradhukku munnaadi innum data edunga.`)
          : L2(`❌ <b>Dependent</b> (gap ${f3(gap)}): attendance clearly changes the chance of passing.`, `❌ <b>Dependent</b> (gap ${f3(gap)}): attendance pass chance-a theliva maathudhu.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = !c.n || !c.rH || !c.rL || !c.cP ? `<div class="warn">${L2('A row or column is empty: a conditional probability given an empty group is not defined (division by 0).', 'Oru row illa column empty: empty group given conditional probability define aagaadhu (0-aal divide).')}</div>` :
          tex(`n = ${t.HP} + ${t.HF} + ${t.LP} + ${t.LF} = ${c.n}`) + tex(`P(\\text{Pass}) = ${fr(c.cP, c.n)} = ${f4(c.pP)},\\quad P(\\text{High}) = ${fr(c.rH, c.n)} = ${f4(c.pH)}`) + tex(`P(\\text{High} \\cap \\text{Pass}) = ${fr(t.HP, c.n)} = ${f4(c.jHP)}`) + tex(`P(\\text{Pass}\\mid\\text{High}) = ${fr(t.HP, c.rH)} = ${f4(c.pPH)},\\quad P(\\text{Pass}\\mid\\text{Low}) = ${fr(t.LP, c.rL)} = ${f4(c.pPL)}`) + tex(`P(\\text{High}\\mid\\text{Pass}) = ${fr(t.HP, c.cP)} = ${f4(c.pHP)}`) + tex(`\\text{test: } P(\\text{High} \\cap \\text{Pass}) = ${f4(c.jHP)} \\ \\text{vs}\\ P(\\text{High})P(\\text{Pass}) = ${f4(c.pH * c.pP)}`);
        const row = (name, tt, cur) => { const d = condOf(tt), g = Math.max(Math.abs(d.pPH - d.pP), Math.abs(d.pPL - d.pP)); return `<tr class="${cur ? 'cur' : ''}"><td>${name}</td><td>${tt.HP}, ${tt.HF}, ${tt.LP}, ${tt.LF}</td><td>${f3(d.pP)}</td><td>${f3(d.pPH)}</td><td>${f3(d.pPL)}</td><td>${f3(g)}</td><td>${ZI[zoneGap(g)]}</td></tr>`; };
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('table', 'table')}</th><th>HP, HF, LP, LF</th><th>P(Pass)</th><th>P(Pass | High)</th><th>P(Pass | Low)</th><th>${L2('largest gap', 'periya gap')}</th><th>zone</th></tr>${PRE.map(([nm, tt]) => row(nm, tt, false)).join('')}${row(L2('<b>Your table now</b>', '<b>Ippo unga table</b>'), t, true)}</table>`;
      };
      [['HP', 'High & Pass'], ['HF', 'High & Fail'], ['LP', 'Low & Pass'], ['LF', 'Low & Fail']].forEach(([k, lab]) => { sls[k] = MK.slider(el.querySelector('.sl'), { label: lab, min: 0, max: 150, step: 1, value: t[k], fmt: v => String(v), onInput: v => { t[k] = v; go(); } }); });
      const pick = i => { el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); t = Object.assign({}, PRE[i][1]); Object.keys(sls).forEach(k => sls[k].set(t[k])); go(); };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => pick(+b.dataset.i));
      pick(0);
    } },

  { t: 'Bayes preview: the medical test', tag: 'Preview of Topic 26',
    intro: { word: 'Prior, likelihood and posterior', plain: 'The <b>prior</b> is the chance of disease before the test (how common it is). The test result updates it to the <b>posterior</b>, the chance after the test. A rare disease stays fairly unlikely even after a positive test.',
      maths: `${T(R`P(D\mid +) = \frac{P(+\mid D)P(D)}{P(+\mid D)P(D) + P(+\mid D')P(D')}`)}`,
      ml: 'Naive Bayes classifiers (Unit III) use exactly this update: start from class proportions (priors), multiply by how likely the features are in each class, and normalise.',
      eg: 'Prevalence 0.01, sensitivity 0.9, false positive rate 0.05 → posterior 0.1538.',
      tg: { plain: '<b>Prior</b> = test-ku munnaadi disease chance (adhu evlo common). Test result adha <b>posterior</b>-aa update pannum, test-ku appuram chance. Rare disease positive test-ku appuram kooda konjam unlikely-aave irukkum.',
        maths: `${T(R`P(D\mid +) = \frac{P(+\mid D)P(D)}{P(+)}`)}, keezha total probability.`,
        ml: 'Naive Bayes classifiers (Unit III) idhe update dhaan pannum: class proportions (priors)-la start, ovvoru class-layum features evlo likely nu multiply, normalise.',
        eg: 'Prevalence 0.01, sensitivity 0.9, false positive rate 0.05 → posterior 0.1538.' } },
    say: 'Move the three sliders. The curve shows the posterior P(D | +) for every prevalence (with your sensitivity and false positive rate); the dot is your setting. Zones: green ≥ 0.9 (a positive is reliable), amber 0.5–0.9 (likely, confirm with a second test), red &lt; 0.5 (more likely a false alarm).',
    say_tg: 'Moonu sliders-a nagatthunga. Curve ovvoru prevalence-kkum posterior P(D | +) kaattum (unga sensitivity, false positive rate-oda); dot = unga setting. Zones: green ≥ 0.9 (positive-a nambalaam), amber 0.5–0.9 (likely, second test-aal confirm), red &lt; 0.5 (false alarm-aa irukka adhiga chance).',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('posterior ≥ 0.9: a positive result is reliable', 'posterior ≥ 0.9: positive result-a nambalaam')}</span><span class="z-mid">⚠ ${L2('0.5 to 0.9: careful, confirm with a second test', '0.5–0.9: careful, second test-aal confirm')}</span><span class="z-bad">❌ ${L2('below 0.5: most positives are false alarms', '0.5-ku keezha: perumbaalum positives false alarms')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Posterior for different prevalences, with your test (impact table)', 'Vera vera prevalence-ku posterior, unga test-oda (impact table)')}</div><div class="imp"></div>`;
      let prev = 0.01, sens = 0.9, fpr = 0.05;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 0.5], y: [0, 1], xlabel: 'prevalence P(D)', ylabel: 'P(D | +)' });
      const hb = [{ y1: 0, y2: 0.5, color: '#c9403a', op: 0.1 }, { y1: 0.5, y2: 0.9, color: '#d97706', op: 0.14 }, { y1: 0.9, y2: 1, color: '#0f766e', op: 0.2 }];
      const go = () => {
        const b = bayes(prev, sens, fpr), z = zonePost(b.post);
        pl.draw({ hbands: hb, fns: [{ f: x => bayes(x, sens, fpr).post, color: '#2e44b8' }], points: [{ x: prev, y: b.post, label: f3(b.post), color: '#d97706' }], vlines: [{ x: prev, label: `P(D) = ${prev}` }] });
        const sp = Math.round(10000 * prev * sens), hp = Math.round(10000 * (1 - prev) * fpr);
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ Posterior ${f3(b.post)}: a positive result is reliable here.`, `✅ Posterior ${f3(b.post)}: inga positive result-a nambalaam.`) : z === 'mid' ? L2(`⚠ Posterior ${f3(b.post)}: likely sick, but confirm with a second test.`, `⚠ Posterior ${f3(b.post)}: sick-aa irukka vaaippu adhigam, aana second test-aal confirm pannunga.`) : L2(`❌ Posterior ${f3(b.post)}: even after a positive test, the person is more likely healthy. False alarms outnumber real cases.`, `❌ Posterior ${f3(b.post)}: positive-ku appuram kooda healthy-aa irukka dhaan adhiga chance. False alarms real cases-a vida adhigam.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = tex(`P(+) = ${sens} \\times ${prev} + ${fpr} \\times ${f3(1 - prev)} = ${f4(b.pp)}`) + tex(`P(D\\mid +) = \\frac{${sens} \\times ${prev}}{${f4(b.pp)}} = ${f4(b.post)}`) + `<p class="stepinfo">${L2(`Out of 10,000 people: about ${sp} sick and positive, ${hp} healthy but positive → ${sp} of ${sp + hp} positives are really sick.`, `10,000 perla: kittatthatta ${sp} sick-um positive-um, ${hp} healthy aana positive → ${sp + hp} positives-la ${sp} per nijamaa sick.`)}</p>`;
        const PV = [0.001, 0.01, 0.05, 0.1, 0.2, 0.5], near = PV.reduce((a, v) => Math.abs(v - prev) < Math.abs(a - prev) ? v : a);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>P(D)</th><th>P(+)</th><th>P(D | +)</th><th>zone</th></tr>${PV.map(v => { const r = bayes(v, sens, fpr); return `<tr class="${v === near ? 'cur' : ''}"><td>${v}</td><td>${f4(r.pp)}</td><td>${f4(r.post)}</td><td>${ZI[zonePost(r.post)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2('prevalence P(D)', 'prevalence P(D)'), min: 0.001, max: 0.5, step: 0.001, value: prev, fmt: v => v.toFixed(3), onInput: v => { prev = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: L2('sensitivity P(+ | D)', 'sensitivity P(+ | D)'), min: 0.5, max: 1, step: 0.01, value: sens, fmt: v => v.toFixed(2), onInput: v => { sens = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: L2('false positive rate', 'false positive rate'), min: 0.01, max: 0.3, step: 0.01, value: fpr, fmt: v => v.toFixed(2), onInput: v => { fpr = v; go(); } });
      go();
      const F = x => bayes(x, 0.9, 0.05).post;
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Rare disease.</b> At prevalence 0.01 the posterior is only 0.154: 495 false alarms against 90 real cases in 10,000 people.', '<b>1 · Rare disease.</b> Prevalence 0.01-la posterior 0.154 mattum: 10,000 perla 90 real cases-ku 495 false alarms.'), tex: R`\tfrac{0.009}{0.0585} = 0.1538`,
          draw: { hbands: hb, fns: [{ f: F, color: '#2e44b8' }], points: [{ x: 0.01, y: F(0.01), label: '0.154', color: '#d97706' }], vlines: [] } },
        { t: L2('<b>2 · More common.</b> At prevalence 0.1 the same test gives 0.667: the prior matters a lot.', '<b>2 · Konjam common.</b> Prevalence 0.1-la adhe test 0.667 kudukkum: prior romba mukkiyam.'), tex: R`\tfrac{0.09}{0.09 + 0.045} = 0.6667`,
          draw: { hbands: hb, fns: [{ f: F, color: '#2e44b8' }], points: [{ x: 0.1, y: F(0.1), label: '0.667', color: '#d97706' }], vlines: [] } },
        { t: L2('<b>3 · Half the people sick.</b> At prevalence 0.5 a positive is reliable (0.947).', '<b>3 · Paadhi per sick.</b> Prevalence 0.5-la positive-a nambalaam (0.947).'), tex: R`\tfrac{0.45}{0.45 + 0.025} = 0.9474`,
          draw: { hbands: hb, fns: [{ f: F, color: '#2e44b8' }], points: [{ x: 0.5, y: F(0.5), label: '0.947', color: '#d97706', left: true }], vlines: [] } },
        { t: L2('<b>4 · Lesson.</b> The curve rises with the prior. P(D | +) and P(+ | D) = 0.9 are different numbers; Bayes connects them through the prior.', '<b>4 · Paadam.</b> Prior-oda curve yerudhu. P(D | +)-um P(+ | D) = 0.9-um vera vera; Bayes prior moolama avangala connect pannum.'), tex: R`P(D\mid +) \ne P(+\mid D)`,
          draw: { hbands: hb, fns: [{ f: F, color: '#2e44b8' }], points: [], hlines: [{ y: 0.9, label: 'P(+ | D) = 0.9' }], vlines: [] } },
      ], { title: L2('How the prior changes the posterior', 'Prior posterior-a epdi maathudhu'), onEnd: go });
    } },

  { t: 'Class proportions p<sub>i</sub>, entropy and Gini', tag: 'Link to trees',
    intro: { word: 'Class proportion p<sub>i</sub>', plain: 'In a group of n examples with k of class Yes, p = k / n is the probability that a randomly picked example is Yes. Entropy and Gini turn this p into one "how mixed" number.',
      maths: `${T(R`p = k/n`)}, ${T(R`H(p) = -p\log_2 p - (1-p)\log_2(1-p)`)}, ${T(R`\text{Gini}(p) = 1 - p^2 - (1-p)^2`)}.`,
      ml: 'Decision trees (Topics 12, 16, 17) compute these numbers at every node from the class counts. A pure node (p = 0 or 1) needs no more questions.',
      eg: 'k = 9, n = 14 → p = 0.643, H = 0.940, Gini = 0.459.',
      tg: { plain: 'n examples group-la k Yes-na, p = k / n = random-aa edukkura example Yes-aa irukka probability. Entropy, Gini indha p-a oru "evlo mix" number-aa maathum.',
        maths: `${T(R`p = k/n`)}, ${T(R`H(p) = -p\log_2 p - (1-p)\log_2(1-p)`)}, ${T(R`\text{Gini}(p) = 1 - p^2 - (1-p)^2`)}.`,
        ml: 'Decision trees (Topics 12, 16, 17) ovvoru node-layum class counts-la irundhu indha numbers-a kandupidikkum. Pure node (p = 0 illa 1)-ku innum questions venaam.',
        eg: 'k = 9, n = 14 → p = 0.643, H = 0.940, Gini = 0.459.' } },
    say: 'Move <b>n</b> (group size) and <b>k</b> (number of Yes). The blue curve is entropy, the purple dashed curve is Gini; the dot is your group. Zones: green = nearly pure (p ≤ 0.1 or ≥ 0.9), amber = somewhat mixed, red = very mixed (0.3 to 0.7).',
    say_tg: '<b>n</b> (group size), <b>k</b> (Yes ennikkai)-a nagatthunga. Blue curve = entropy, purple dashed = Gini; dot = unga group. Zones: green = kittatthatta pure (p ≤ 0.1 illa ≥ 0.9), amber = konjam mix, red = romba mix (0.3–0.7).',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('nearly pure: a leaf is fine', 'kittatthatta pure: leaf podhum')}</span><span class="z-mid">⚠ ${L2('somewhat mixed', 'konjam mix')}</span><span class="z-bad">❌ ${L2('very mixed: the tree must ask more', 'romba mix: tree innum kekkanum')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Every possible k for this n (impact table)', 'Indha n-ku ovvoru possible k-um (impact table)')}</div><div class="imp"></div>`;
      let n = 14, k = 9, kSl;
      const zp = p => (p <= 0.1 || p >= 0.9) ? 'ok' : (p < 0.3 || p > 0.7) ? 'mid' : 'bad';
      const BANDS = [{ x1: 0, x2: 0.1, color: '#0f766e' }, { x1: 0.1, x2: 0.3, color: '#d97706' }, { x1: 0.3, x2: 0.7, color: '#c9403a' }, { x1: 0.7, x2: 0.9, color: '#d97706' }, { x1: 0.9, x2: 1, color: '#0f766e' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [0, 1.05], xlabel: 'p = k / n (share of Yes)', ylabel: 'impurity', bands: BANDS, fns: [{ f: H2, color: '#2e44b8', label: 'entropy' }, { f: G2, color: '#6d4bc2', dash: true, label: 'Gini' }] });
      const go = () => {
        if (k > n) k = n;
        const p = k / n, z = zp(p);
        pl.draw({ points: [{ x: p, y: H2(p), label: `H = ${f3(H2(p))}`, color: '#2e44b8', left: p > 0.6 }, { x: p, y: G2(p), label: `Gini = ${f3(G2(p))}`, color: '#6d4bc2', left: p > 0.6 }], vlines: [{ x: p, label: `p = ${f3(p)}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ p = ${f3(p)}: nearly pure. ${p === 0 || p === 1 ? 'Completely pure: entropy and Gini are 0.' : ''}`, `✅ p = ${f3(p)}: kittatthatta pure. ${p === 0 || p === 1 ? 'Muzhusaa pure: entropy, Gini 0.' : ''}`) : z === 'mid' ? L2(`⚠ p = ${f3(p)}: somewhat mixed.`, `⚠ p = ${f3(p)}: konjam mix.`) : L2(`❌ p = ${f3(p)}: very mixed. ${k * 2 === n ? 'Exactly half: entropy 1, Gini 0.5 (the maximum).' : ''}`, `❌ p = ${f3(p)}: romba mix. ${k * 2 === n ? 'Sariyaa paadhi: entropy 1, Gini 0.5 (maximum).' : ''}`)}</div>`;
        el.querySelector('.mlwork').innerHTML = tex(`p_{yes} = ${fr(k, n)} = ${f4(p)},\\quad p_{no} = ${fr(n - k, n)} = ${f4(1 - p)}`) + tex(`H = -${f4(p)}\\log_2 ${f4(p)} - ${f4(1 - p)}\\log_2 ${f4(1 - p)} = ${f4(H2(p))}`) + tex(`\\text{Gini} = 1 - ${f4(p)}^2 - ${f4(1 - p)}^2 = ${f4(G2(p))}`);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>k</th><th>p</th><th>${L2('entropy', 'entropy')}</th><th>Gini</th><th>zone</th></tr>${Array.from({ length: n + 1 }, (_, i) => i).map(i => `<tr class="${i === k ? 'cur' : ''}"><td>${i}</td><td>${f3(i / n)}</td><td>${f3(H2(i / n))}</td><td>${f3(G2(i / n))}</td><td>${ZI[zp(i / n)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2('n (group size)', 'n (group size)'), min: 2, max: 20, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; if (k > n && kSl) kSl.set(n); go(); } });
      kSl = MK.slider(el.querySelector('.sl'), { label: L2('k (Yes)', 'k (Yes)'), min: 0, max: 20, step: 1, value: k, fmt: v => String(v), onInput: v => { k = Math.min(v, n); go(); } });
      go();
    } },

  { t: 'Solve it by hand: type your 2 × 2 table', tag: 'Exam working',
    intro: { word: 'The full exam working for a contingency table', plain: 'An exam question gives a 2 × 2 table of counts and asks for joint, marginal and conditional probabilities, the addition rule, an independence check, the total probability and Bayes. Type your table and every step appears.',
      maths: '(1) totals → (2) marginals P(A), P(B) → (3) joint P(A ∩ B) → (4) conditionals P(A | B), P(B | A) → (5) P(A ∪ B) → (6) independence test → (7) total probability → (8) Bayes check.',
      ml: 'This is what pandas.crosstab with margins and normalize computes in one line.',
      eg: 'The default numbers are our 200 students.',
      tg: { plain: 'Exam question oru 2 × 2 counts table kuduthu joint, marginal, conditional probabilities, addition rule, independence check, total probability, Bayes kekkum. Unga table-a type pannunga, ovvoru step-um varum.',
        maths: '(1) totals → (2) marginals P(A), P(B) → (3) joint P(A ∩ B) → (4) conditionals P(A | B), P(B | A) → (5) P(A ∪ B) → (6) independence test → (7) total probability → (8) Bayes check.',
        ml: 'pandas.crosstab margins, normalize-oda oru line-la idhaye kandupidikkum.',
        eg: 'Default numbers namma 200 students.' } },
    say: 'Type the names of the two events (A = column, B = row) and the four counts. The working below is exactly what you write in the exam, with every fraction.',
    say_tg: 'Rendu events-oda peru (A = column, B = row), naalu counts type pannunga. Keezha varra working exam-la neenga ezhudhuradhu dhaan, ovvoru fraction-oda.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label>A (${L2('column', 'column')})<input data-k="a" value="Pass" style="width:7em"></label><label>B (${L2('row', 'row')})<input data-k="b" value="High" style="width:7em"></label><br><label>B ∩ A<input type="number" min="0" step="1" data-k="ba" value="102"></label><label>B ∩ A′<input type="number" min="0" step="1" data-k="bn" value="18"></label><label>B′ ∩ A<input type="number" min="0" step="1" data-k="na" value="40"></label><label>B′ ∩ A′<input type="number" min="0" step="1" data-k="nn" value="40"></label></div><div class="mlwork"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`), num = k => Math.max(0, Math.floor(+g(k).value || 0));
      const go = () => {
        const A = (g('a').value || 'A').trim().replace(/[{}\\]/g, ''), B = (g('b').value || 'B').trim().replace(/[{}\\]/g, '');
        const ba = num('ba'), bn = num('bn'), na = num('na'), nn = num('nn'), n = ba + bn + na + nn, nB = ba + bn, nNB = na + nn, nA = ba + na;
        const box = el.querySelector('.mlwork'), tA = `\\text{${A}}`, tB = `\\text{${B}}`;
        if (!n || !nB || !nNB || !nA){ box.innerHTML = `<div class="warn">${L2('Every row and the A column need at least one count (otherwise we divide by 0).', 'Ovvoru row-kkum A column-kkum kuraindhadhu oru count venum (illaatti 0-aal divide).')}</div>`; return; }
        const pA = nA / n, pB = nB / n, pAB = ba / n, pA_B = ba / nB, pA_nB = na / nNB, pB_A = ba / nA, uni = pA + pB - pAB, gap = Math.abs(pA_B - pA);
        const st = (en, tg, ...tx) => `<li><div class="mh-st">${L2(en, tg)}</div>${tx.map(x => `<div class="mh-sm">${tex(x)}</div>`).join('')}</li>`;
        box.innerHTML = `<ol class="mh-steps">
          ${st('Totals.', 'Totals.', `n = ${ba} + ${bn} + ${na} + ${nn} = ${n}`, `n_{${tB}} = ${ba} + ${bn} = ${nB},\\quad n_{${tA}} = ${ba} + ${na} = ${nA}`)}
          ${st('Marginal probabilities (margin total ÷ n).', 'Marginal probabilities (margin total ÷ n).', `P(${tA}) = ${fr(nA, n)} = ${f4(pA)},\\quad P(${tB}) = ${fr(nB, n)} = ${f4(pB)}`)}
          ${st('Joint probability (inside cell ÷ n).', 'Joint probability (ulla cell ÷ n).', `P(${tA} \\cap ${tB}) = ${fr(ba, n)} = ${f4(pAB)}`)}
          ${st('Conditional probabilities: shrink the world.', 'Conditional probabilities: ulagatha surukku.', `P(${tA}\\mid ${tB}) = ${fr(ba, nB)} = ${f4(pA_B)}`, `P(${tA}\\mid ${tB}') = ${fr(na, nNB)} = ${f4(pA_nB)}`, `P(${tB}\\mid ${tA}) = ${fr(ba, nA)} = ${f4(pB_A)}`)}
          ${st('Addition rule.', 'Addition rule.', `P(${tA} \\cup ${tB}) = ${f4(pA)} + ${f4(pB)} - ${f4(pAB)} = ${f4(uni)}`)}
          ${st(`Independence test: ${gap <= 0.02 ? 'the gap is tiny → independent (for practical use).' : 'the numbers differ → dependent.'}`, `Independence test: ${gap <= 0.02 ? 'gap romba chinnadhu → independent (practical-aa).' : 'numbers vera → dependent.'}`, `P(${tA}\\mid ${tB}) = ${f4(pA_B)} \\ \\text{vs}\\ P(${tA}) = ${f4(pA)},\\quad |\\text{gap}| = ${f4(gap)}`, `P(${tA})P(${tB}) = ${f4(pA * pB)} \\ \\text{vs}\\ P(${tA} \\cap ${tB}) = ${f4(pAB)}`)}
          ${st('Law of total probability (check: it gives back P(A)).', 'Total probability (check: P(A) thirumba varum).', `P(${tA}) = ${f4(pB)} \\times ${f4(pA_B)} + ${f4(1 - pB)} \\times ${f4(pA_nB)} = ${f4(pB * pA_B + (1 - pB) * pA_nB)}`)}
          ${st('Bayes check: turn the condition around.', 'Bayes check: condition-a thiruppu.', `P(${tB}\\mid ${tA}) = \\frac{P(${tA}\\mid ${tB})P(${tB})}{P(${tA})} = \\frac{${f4(pA_B)} \\times ${f4(pB)}}{${f4(pA)}} = ${f4(pA_B * pB / pA)}`)}
        </ol>`;
      };
      el.querySelectorAll('input').forEach(i => i.addEventListener('input', go));
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Sample space and events with lists and a dictionary', kind: 'Data written in the code',
    say: 'The program <b>builds the sample space</b> of two dice as a list of 36 pairs, picks the events with list comprehensions, and divides counts. At the end a <b>dictionary</b> counts how many ways each sum can happen. Press <b>Trace step by step</b> to watch <code>space</code> fill up.',
    say_tg: 'Program rendu dice-oda <b>sample space</b>-a 36 pairs list-aa <b>kattum</b>, list comprehensions vechu events-a edukkum, counts-a divide pannum. Kadaisiyila oru <b>dictionary</b> ovvoru sum-um evlo vazhiyila varum nu ennum. <code>space</code> fill aagradha paakka <b>Trace step by step</b> press pannunga.',
    code: `space = []
for a in range(1, 7):
    for b in range(1, 7):
        space.append((a, b))
print("Number of outcomes:", len(space))

seven = [o for o in space if o[0] + o[1] == 7]
print("Event 'sum is 7':", seven)
p7 = len(seven) / len(space)
print("P(sum = 7) =", len(seven), "/", len(space), "=", round(p7, 4))
print("P(sum is not 7) =", round(1 - p7, 4))

doubles = [o for o in space if o[0] == o[1]]
both = [o for o in seven if o in doubles]
print("P(double) =", round(len(doubles) / len(space), 4))
print("P(sum 7 and double) =", len(both) / len(space))

counts = {}
for a, b in space:
    s = a + b
    counts[s] = counts.get(s, 0) + 1
print("ways to get each sum:", counts)`,
    vars: [['space', 'the sample space: all 36 (first die, second die) pairs', 'two nested loops append every pair', 'S, |S| = 36'], ['seven', 'the event "sum is 7"', 'list comprehension keeps pairs with a + b == 7', 'A, |A| = 6'], ['p7', 'P(sum = 7)', '<code>len(seven) / len(space)</code>', '6/36 = 0.1667'], ['doubles', 'the event "both dice equal"', 'keeps pairs with o[0] == o[1]', 'B, |B| = 6'], ['both', 'outcomes in both events', 'pairs of seven that are also in doubles', 'A ∩ B = ∅'], ['counts', 'dictionary: sum → number of ways', '<code>counts.get(s, 0) + 1</code> for every pair', '7 → 6 ways (the most)']],
    vars_tg: [['sample space: ella 36 (first die, second die) pairs', 'rendu nested loops ovvoru pair-ayum append pannum'], ['"sum 7" event', 'a + b == 7 pairs-a list comprehension vechukkum'], ['P(sum = 7)', '<code>len(seven) / len(space)</code>'], ['"rendu dice-um same" event', 'o[0] == o[1] pairs-a vechukkum'], ['rendu events-layum irukura outcomes', 'doubles-layum irukura seven pairs'], ['dictionary: sum → evlo vazhi', 'ovvoru pair-kkum <code>counts.get(s, 0) + 1</code>']],
    help: { problem: 'Two fair dice. Find |S|, P(sum = 7), P(not 7), P(double), P(sum 7 and double), and the number of ways of every sum.',
      formulas: [[R`P(A) = \frac{|A|}{|S|}`, L2s('equally likely outcomes', 'equal chance outcomes')], [R`P(A') = 1 - P(A)`, L2s('complement', 'complement')]],
      steps: [['Sample space.', R`|S| = 6 \times 6 = 36`], ['Sum 7.', R`P = \tfrac{6}{36} = 0.1667`], ['Complement.', R`1 - 0.1667 = 0.8333`], ['Doubles.', R`\tfrac{6}{36} = 0.1667`], ['Both: no double has sum 7.', R`P(A \cap B) = 0`], ['Ways for each sum: 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1 for sums 2 … 12.', R`\textstyle\sum = 36`]],
      answer: '|S| = 36, P(7) = 0.1667, P(not 7) = 0.8333, P(double) = 0.1667, P(7 and double) = 0 (mutually exclusive).',
      tg: { problem: 'Rendu fair dice. |S|, P(sum = 7), P(7 illa), P(double), P(sum 7-um double-um), ovvoru sum-kkum evlo vazhi kandupidinga.',
        steps: ['Sample space.', 'Sum 7.', 'Complement.', 'Doubles.', 'Rendum: endha double-um sum 7 illa.', 'Ovvoru sum-kkum vazhigal: sums 2 … 12-ku 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1.'],
        answer: '|S| = 36, P(7) = 0.1667, P(7 illa) = 0.8333, P(double) = 0.1667, P(7-um double-um) = 0 (mutually exclusive).' } } },

  { t: 'Joint, marginal and conditional with collections.Counter', kind: 'Library: collections',
    say: '20 student records (attendance, result) are <b>written into the code</b>. <code>Counter</code> counts the pairs (joint), the attendance values and the results (marginals) in one line each. Conditional probabilities divide a joint count by the count of the condition.',
    say_tg: '20 student records (attendance, result) <b>code-laye ezhudhirukku</b>. <code>Counter</code> pairs (joint), attendance values, results (marginals)-a ovvonnum oru line-la ennum. Conditional probabilities joint count-a condition count-aal divide pannum.',
    code: `from collections import Counter

records = ([("High", "Pass")] * 10 + [("High", "Fail")] * 2 +
           [("Low", "Pass")] * 4 + [("Low", "Fail")] * 4)
n = len(records)
joint = Counter(records)
att = Counter(a for a, r in records)
res = Counter(r for a, r in records)
print("n =", n)
print("joint counts:", dict(joint))
print("attendance counts:", dict(att))
print("result counts:", dict(res))

p_pass = res["Pass"] / n
p_high = att["High"] / n
p_high_pass = joint[("High", "Pass")] / n
print("P(Pass) =", p_pass)
print("P(High) =", p_high)
print("P(High and Pass) =", p_high_pass)
p_pass_given_high = joint[("High", "Pass")] / att["High"]
p_pass_given_low = joint[("Low", "Pass")] / att["Low"]
print("P(Pass | High) =", round(p_pass_given_high, 4))
print("P(Pass | Low) =", round(p_pass_given_low, 4))
print("P(High | Pass) =", round(p_high_pass / p_pass, 4))
print("independent?", abs(p_pass_given_high - p_pass) < 0.01)`,
    vars: [['records', '20 (attendance, result) pairs', 'list repetition: [pair] * count', 'the contingency table 10, 2, 4, 4'], ['joint', 'Counter of the pairs', '<code>Counter(records)</code>', 'n(High, Pass) = 10 …'], ['att', 'Counter of attendance only', 'generator <code>a for a, r in records</code>', 'High 12, Low 8 (row totals)'], ['res', 'Counter of results only', 'generator <code>r for a, r in records</code>', 'Pass 14, Fail 6 (column totals)'], ['p_pass_given_high', 'P(Pass | High)', 'joint count ÷ High count = 10 / 12', '0.8333'], ['p_high_pass', 'P(High ∩ Pass)', '10 / 20', '0.5']],
    vars_tg: [['20 (attendance, result) pairs', 'list repetition: [pair] * count'], ['pairs-oda Counter', '<code>Counter(records)</code>'], ['attendance mattum Counter', 'generator <code>a for a, r in records</code>'], ['results mattum Counter', 'generator <code>r for a, r in records</code>'], ['P(Pass | High)', 'joint count ÷ High count = 10 / 12'], ['P(High ∩ Pass)', '10 / 20']],
    help: { problem: '20 students: High 12 (10 pass, 2 fail), Low 8 (4 pass, 4 fail). Find P(Pass), P(High), P(High ∩ Pass), P(Pass | High), P(Pass | Low), P(High | Pass), and test independence.',
      formulas: [[R`P(A \mid B) = \frac{n_{AB}}{n_B}`, L2s('conditional from counts', 'counts-la irundhu conditional')]],
      steps: [['Marginals.', R`P(\text{Pass}) = \tfrac{14}{20} = 0.7,\ P(\text{High}) = \tfrac{12}{20} = 0.6`], ['Joint.', R`P(\text{High}\cap\text{Pass}) = \tfrac{10}{20} = 0.5`], ['Conditionals.', R`P(\text{Pass}\mid\text{High}) = \tfrac{10}{12} = 0.8333,\ P(\text{Pass}\mid\text{Low}) = \tfrac48 = 0.5`], ['Bayes direction.', R`P(\text{High}\mid\text{Pass}) = \tfrac{0.5}{0.7} = 0.7143`], ['Independence.', R`|0.8333 - 0.7| = 0.1333 > 0.01 \Rightarrow \text{dependent}`]],
      answer: 'P(Pass) = 0.7, P(Pass | High) = 0.8333, P(Pass | Low) = 0.5, P(High | Pass) = 0.7143; dependent.',
      tg: { problem: '20 students: High 12 (10 pass, 2 fail), Low 8 (4 pass, 4 fail). P(Pass), P(High), P(High ∩ Pass), P(Pass | High), P(Pass | Low), P(High | Pass) kandupidichu independence test pannunga.',
        steps: ['Marginals.', 'Joint.', 'Conditionals.', 'Bayes direction.', 'Independence.'],
        answer: 'P(Pass) = 0.7, P(Pass | High) = 0.8333, P(Pass | Low) = 0.5, P(High | Pass) = 0.7143; dependent.' } } },

  { t: 'Simulation with NumPy: frequency → probability', kind: 'Library: numpy + matplotlib',
    say: 'NumPy tosses a coin <b>10,000 times</b> with a <b>fixed seed</b> (so every run gives the same tosses) and prints the share of heads after 10, 100, 1000 and 10000 tosses. It also rolls two dice 10,000 times to estimate P(sum = 7), and draws the running share on a graph. (Use <b>Run</b>; the first run loads NumPy and matplotlib.)',
    say_tg: 'NumPy oru coin-a <b>10,000 thadava</b> <b>fixed seed</b>-oda toss pannum (so ovvoru run-um same tosses), 10, 100, 1000, 10000 tosses-ku appuram heads pangu print pannum. Rendu dice-a 10,000 thadava roll panni P(sum = 7)-a estimate pannum, running pangu-va graph-la varaiyum. (<b>Run</b> use pannunga; first run NumPy, matplotlib load pannum.)',
    code: `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(0)            # fixed seed: the same tosses every run
tosses = rng.integers(0, 2, size=10000)   # 1 = head, 0 = tail
for n in [10, 100, 1000, 10000]:
    share = tosses[:n].mean()
    print(f"after {n:5d} tosses: share of heads = {share:.4f}")

dice = rng.integers(1, 7, size=(10000, 2))  # 10000 rolls of two dice
sevens = (dice.sum(axis=1) == 7).mean()
print(f"simulated P(sum = 7) = {sevens:.4f}   exact = {1/6:.4f}")

running = np.cumsum(tosses) / np.arange(1, 10001)
plt.plot(np.arange(1, 10001), running, label="share of heads")
plt.axhline(0.5, color="red", linestyle="--", label="P(H) = 0.5")
plt.xscale("log")
plt.xlabel("number of tosses")
plt.ylabel("share of heads")
plt.title("Frequency settles near the probability")
plt.legend()
plt.show()`,
    vars: [['rng', 'random number generator with seed 0', '<code>np.random.default_rng(0)</code>', 'same "random" numbers every run'], ['tosses', '10,000 tosses (1 = head)', '<code>rng.integers(0, 2, size=10000)</code>', 'the experiment repeated n times'], ['share', 'relative frequency of heads in the first n tosses', 'mean of 0s and 1s = count of 1s ÷ n', 'n_H / n: 0.4, 0.56, 0.537, 0.503'], ['dice', '10,000 × 2 array of die faces', '<code>rng.integers(1, 7, ...)</code> (7 is not included)', 'two dice per row'], ['sevens', 'share of rolls with sum 7', 'mean of the True/False array', '≈ 6/36 = 0.1667'], ['running', 'share of heads after each toss', 'cumulative sum ÷ toss number', 'the curve that settles at 0.5']],
    vars_tg: [['seed 0-oda random number generator', '<code>np.random.default_rng(0)</code>'], ['10,000 tosses (1 = head)', '<code>rng.integers(0, 2, size=10000)</code>'], ['first n tosses-la heads relative frequency', '0, 1-oda mean = 1-gal count ÷ n'], ['10,000 × 2 die faces array', '<code>rng.integers(1, 7, ...)</code> (7 include aagaadhu)'], ['sum 7 aana rolls pangu', 'True/False array-oda mean'], ['ovvoru toss-kkum appuram heads pangu', 'cumulative sum ÷ toss number']],
    help: { problem: 'Show by simulation that the relative frequency of heads approaches 0.5, and estimate P(sum of two dice = 7).',
      formulas: [[R`\hat p_n = \frac{n_H}{n} \to P(H)`, L2s('law of large numbers', 'law of large numbers')]],
      steps: [['After 10 tosses (seed 0):', R`\hat p = 0.4000`], ['After 100:', R`\hat p = 0.5600`], ['After 1000:', R`\hat p = 0.5370`], ['After 10000:', R`\hat p = 0.5030`], ['Dice:', R`\hat P(7) = 0.1656 \approx \tfrac16 = 0.1667`]],
      answer: 'The share moves 0.40 → 0.56 → 0.537 → 0.503: closer to 0.5 as n grows. Simulated P(7) = 0.1656 vs exact 0.1667.',
      tg: { problem: 'Simulation vechu heads relative frequency 0.5 pakkam pogudhu nu kaattunga; rendu dice sum = 7 probability-a estimate pannunga.',
        steps: ['10 tosses-ku appuram (seed 0):', '100-ku appuram:', '1000-ku appuram:', '10000-ku appuram:', 'Dice:'],
        answer: 'Pangu 0.40 → 0.56 → 0.537 → 0.503: n adhigam aaga 0.5 pakkam varudhu. Simulated P(7) = 0.1656, exact 0.1667.' } } },

  { t: 'Contingency table with pandas.crosstab (normalize)', kind: 'Library: pandas',
    say: 'All 200 students become a <b>pandas DataFrame</b>. <code>pd.crosstab</code> builds the contingency table; <code>margins=True</code> adds the totals; <code>normalize="all"</code> gives joint probabilities, <code>"index"</code> gives P(result | attendance) (each row adds to 1), <code>"columns"</code> gives P(attendance | result).',
    say_tg: 'Ella 200 students-um oru <b>pandas DataFrame</b>. <code>pd.crosstab</code> contingency table kattum; <code>margins=True</code> totals serkkum; <code>normalize="all"</code> joint probabilities, <code>"index"</code> P(result | attendance) (ovvoru row-um add panna 1), <code>"columns"</code> P(attendance | result) kudukkum.',
    code: `import pandas as pd

df = pd.DataFrame({
    "attendance": ["High"] * 120 + ["Low"] * 80,
    "result": ["Pass"] * 102 + ["Fail"] * 18 + ["Pass"] * 40 + ["Fail"] * 40,
})
print("Counts with totals:")
print(pd.crosstab(df["attendance"], df["result"], margins=True))
print()
print("Joint probabilities, normalize='all':")
print(pd.crosstab(df["attendance"], df["result"], normalize="all"))
print()
print("P(result | attendance), normalize='index':")
print(pd.crosstab(df["attendance"], df["result"], normalize="index"))
print()
print("P(attendance | result), normalize='columns':")
print(pd.crosstab(df["attendance"], df["result"], normalize="columns").round(4))`,
    vars: [['df', 'one row per student, two columns', 'lists repeated with * and joined with +', '200 rows'], ['crosstab(...)', 'the contingency table of counts', 'pandas counts every (attendance, result) pair', '102, 18, 40, 40'], ['margins=True', 'adds an "All" row and column', 'row and column totals', '120, 80, 142, 58, 200'], ['normalize="all"', 'every cell ÷ 200', 'joint probabilities', '0.51, 0.09, 0.20, 0.20'], ['normalize="index"', 'every cell ÷ its row total', 'P(result | attendance)', '0.85, 0.15 | 0.50, 0.50'], ['normalize="columns"', 'every cell ÷ its column total', 'P(attendance | result)', 'P(High | Pass) = 0.7183']],
    vars_tg: [['ovvoru student-kkum oru row, rendu columns', 'lists * vechu repeat, + vechu join'], ['counts contingency table', 'pandas ovvoru (attendance, result) pair-ayum ennum'], ['"All" row, column serkkum', 'row, column totals'], ['ovvoru cell ÷ 200', 'joint probabilities'], ['ovvoru cell ÷ adhoda row total', 'P(result | attendance)'], ['ovvoru cell ÷ adhoda column total', 'P(attendance | result)']],
    help: { problem: 'From the 200-student table, produce counts with totals, joint probabilities, P(result | attendance) and P(attendance | result).',
      formulas: [[R`P(A\mid B) = \frac{n_{AB}}{n_B}`, L2s('"index" divides by the row total', '"index" row total-aal divide')]],
      steps: [['Counts and totals.', R`102,\ 18,\ 40,\ 40;\ \ 120,\ 80,\ 142,\ 58,\ 200`], ['normalize="all".', R`0.51,\ 0.09,\ 0.20,\ 0.20`], ['normalize="index".', R`P(\text{Pass}\mid\text{High}) = 0.85,\ P(\text{Pass}\mid\text{Low}) = 0.50`], ['normalize="columns".', R`P(\text{High}\mid\text{Pass}) = 0.7183,\ P(\text{High}\mid\text{Fail}) = 0.3103`]],
      answer: 'pandas reproduces the whole hand working: joint 0.51, P(Pass | High) = 0.85, P(High | Pass) = 0.7183.',
      tg: { problem: '200-student table-la irundhu totals-oda counts, joint probabilities, P(result | attendance), P(attendance | result) edunga.',
        steps: ['Counts, totals.', 'normalize="all".', 'normalize="index".', 'normalize="columns".'],
        answer: 'pandas mottha hand working-ayum tharum: joint 0.51, P(Pass | High) = 0.85, P(High | Pass) = 0.7183.' } } },

  { t: 'Real world: is a positive test worrying? (Bayes with your numbers)', kind: 'Data typed by the user',
    say: 'A health camp wants to know what a positive result really means. The program <b>reads</b> the prevalence, the sensitivity and the false positive rate with <code>input()</code>, counts 10,000 imaginary people, and computes P(+) and P(D | +). Change the input box (try <code>0.1</code>, <code>0.9</code>, <code>0.05</code>) and run again.',
    say_tg: 'Oru health camp positive result-oda unmaiyaana artham theriyanum nu ninaikkudhu. Program prevalence, sensitivity, false positive rate-a <code>input()</code>-la <b>padikkum</b>, 10,000 karpanai makkala ennum, P(+), P(D | +) kandupidikkum. Input box-a maathi (<code>0.1</code>, <code>0.9</code>, <code>0.05</code> try pannunga) thirumba run pannunga.',
    input: '0.01\n0.9\n0.05',
    code: `prev = float(input("Prevalence P(D): "))
sens = float(input("Sensitivity P(+|D): "))
fpr = float(input("False positive rate P(+|healthy): "))

people = 10000
sick = people * prev
healthy = people - sick
sick_pos = sick * sens
healthy_pos = healthy * fpr
print()
print(f"Out of {people} people: {sick:.0f} sick, {healthy:.0f} healthy")
print(f"sick and positive    = {sick_pos:.0f}")
print(f"healthy but positive = {healthy_pos:.0f}")

p_pos = sens * prev + fpr * (1 - prev)
post = sens * prev / p_pos
print(f"P(+) = {p_pos:.4f}")
print(f"P(D | +) = {post:.4f}")
if post < 0.5:
    print("Most positives are false alarms: do a second test.")
else:
    print("A positive result is fairly reliable.")`,
    vars: [['prev', 'prevalence P(D): the prior', 'first input line', '0.01'], ['sens', 'sensitivity P(+ | D)', 'second input line', '0.9'], ['fpr', 'false positive rate P(+ | healthy)', 'third input line', '0.05'], ['sick_pos', 'sick people who test positive', '10000 × prev × sens', '90'], ['healthy_pos', 'healthy people who test positive', '10000 × (1 − prev) × fpr', '495'], ['p_pos', 'P(+), by total probability', 'sens·prev + fpr·(1 − prev)', '0.0585'], ['post', 'P(D | +), by Bayes', 'sens·prev ÷ p_pos', '0.1538']],
    vars_tg: [['prevalence P(D): prior', 'first input line'], ['sensitivity P(+ | D)', 'second input line'], ['false positive rate P(+ | healthy)', 'third input line'], ['positive aana sick makkal', '10000 × prev × sens'], ['positive aana healthy makkal', '10000 × (1 − prev) × fpr'], ['P(+), total probability-aal', 'sens·prev + fpr·(1 − prev)'], ['P(D | +), Bayes-aal', 'sens·prev ÷ p_pos']],
    help: { problem: 'Prevalence 1%, sensitivity 90%, false positive rate 5%. Find P(+) and P(D | +).',
      formulas: [[R`P(D\mid +) = \frac{P(+\mid D)P(D)}{P(+\mid D)P(D) + P(+\mid D')P(D')}`, L2s('Bayes\' rule', 'Bayes rule')]],
      steps: [['Sick and positive.', R`10000 \times 0.01 \times 0.9 = 90`], ['Healthy but positive.', R`10000 \times 0.99 \times 0.05 = 495`], ['Total probability.', R`P(+) = 0.009 + 0.0495 = 0.0585`], ['Bayes.', R`P(D\mid +) = \tfrac{0.009}{0.0585} = 0.1538`]],
      answer: 'P(+) = 0.0585, P(D | +) = 0.1538: most positives are false alarms.',
      tg: { problem: 'Prevalence 1%, sensitivity 90%, false positive rate 5%. P(+), P(D | +) kandupidinga.',
        steps: ['Sick-um positive-um.', 'Healthy aana positive.', 'Total probability.', 'Bayes.'],
        answer: 'P(+) = 0.0585, P(D | +) = 0.1538: perumbaalum positives false alarms.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `from collections import Counter
c = Counter("PPFPF")
print(c["P"], c["F"])`, opts: ['3 2', '2 3', '5 0'], ans: '3 2',
    why: 'Counter counts each character of the string: P appears 3 times, F 2 times. This is how we count outcomes before dividing by the total.',
    why_tg: 'Counter string-la ovvoru character-ayum ennum: P 3 thadava, F 2 thadava. Total-aal divide panradhukku munnaadi outcomes-a ippadi dhaan ennurom.' },
  { lv: 'b', code: `pa, pb, pab = 0.5, 0.4, 0.2
print(round(pa + pb - pab, 2))`, opts: ['0.7', '0.9', '0.2'], ans: '0.7',
    why: 'The addition rule: 0.5 + 0.4 − 0.2 = 0.7. Printing 0.9 would mean the overlap was counted twice.',
    why_tg: 'Addition rule: 0.5 + 0.4 − 0.2 = 0.7. 0.9 vandhaa overlap rendu thadava count aachu nu artham.' },
  { lv: 'b', code: `xs = [0, 1, 2]
ps = [0.25, 0.5, 0.25]
print(sum(x * p for x, p in zip(xs, ps)))`, opts: ['1.0', '1', '0.75'], ans: '1.0',
    why: 'Expected value = 0×0.25 + 1×0.5 + 2×0.25 = 0 + 0.5 + 0.5 = 1.0. It is a float, so Python prints 1.0, not 1.',
    why_tg: 'Expected value = 0×0.25 + 1×0.5 + 2×0.25 = 0 + 0.5 + 0.5 = 1.0. Float, so Python 1.0 print pannum, 1 illa.' },
  { lv: 'a', code: `labels = ["Yes"] * 9 + ["No"] * 5
p = {k: round(labels.count(k) / len(labels), 3) for k in set(labels)}
print(sorted(p.items()))`, opts: ["[('No', 0.357), ('Yes', 0.643)]", "[('Yes', 0.643), ('No', 0.357)]", "[('No', 5), ('Yes', 9)]"], ans: "[('No', 0.357), ('Yes', 0.643)]",
    why: 'The dictionary holds the class proportions p_i = count ÷ 14: Yes 9/14 = 0.643, No 5/14 = 0.357. sorted puts "No" before "Yes" (alphabetical).',
    why_tg: 'Dictionary-la class proportions p_i = count ÷ 14: Yes 9/14 = 0.643, No 5/14 = 0.357. sorted "No"-va "Yes"-ku munnaadi podum (alphabetical).' },
  { lv: 'a', code: `a = 0.1 + 0.2
print(a == 0.3, abs(a - 0.3) < 1e-9)`, opts: ['False True', 'True True', 'True False'], ans: 'False True',
    why: 'Floats are stored in binary, so 0.1 + 0.2 is 0.30000000000000004, not exactly 0.3. Compare probabilities with a tolerance, never with ==.',
    why_tg: 'Floats binary-la store aagum, so 0.1 + 0.2 = 0.30000000000000004, exact-aa 0.3 illa. Probabilities-a tolerance vechu compare pannunga, == vechu eppovum illa.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'Two fair dice are rolled. Find P(sum = 7).', ans: 0.1667, tol: 0.002, unit: '', hint: 'Count the pairs (1,6), (2,5), … out of 36.',
    trap: v => Math.abs(v - 1 / 11) < 0.003 ? 'You used the 11 possible sums as if they were equally likely. They are not: count the 36 pairs.' : '',
    steps: [['Sample space.', R`|S| = 36`], ['Favourable pairs.', R`(1,6),(2,5),(3,4),(4,3),(5,2),(6,1) \Rightarrow 6`], ['Probability.', R`\tfrac{6}{36} = 0.1667`]], answer: '1/6 = 0.1667',
    tg: { q: 'Rendu fair dice roll pannrom. P(sum = 7) kandupidinga.', hint: '36-la (1,6), (2,5), … pairs-a ennunga.', steps: ['Sample space.', 'Favourable pairs.', 'Probability.'], answer: '1/6 = 0.1667', trap: '11 possible sums-a equal chance-aa eduthutteenga. Avai equal illa: 36 pairs-a ennunga.' } },
  { lv: 'b', q: 'One card is drawn from a pack of 52. Find P(King or Heart).', ans: 0.3077, tol: 0.002, unit: '', hint: '4 Kings, 13 Hearts, 1 card is both.',
    trap: v => Math.abs(v - 17 / 52) < 0.003 ? 'You counted the King of Hearts twice. Subtract the overlap: 4 + 13 − 1 = 16.' : '',
    steps: [['Kings and Hearts.', R`\tfrac{4}{52} + \tfrac{13}{52}`], ['Subtract the overlap.', R`- \tfrac{1}{52}`], ['Result.', R`\tfrac{16}{52} = 0.3077`]], answer: '16/52 = 0.3077',
    tg: { q: '52 cards pack-la oru card. P(King illa Heart) kandupidinga.', hint: '4 Kings, 13 Hearts, 1 card rendum.', steps: ['Kings, Hearts.', 'Overlap-a kazhinga.', 'Result.'], answer: '16/52 = 0.3077', trap: 'King of Hearts-a rendu thadava enniteenga. Overlap kazhinga: 4 + 13 − 1 = 16.' } },
  { lv: 'b', q: 'In our table (High: 102 pass, 18 fail; Low: 40 pass, 40 fail), find P(Pass | Low).', ans: 0.5, tol: 0.002, unit: '', hint: 'Shrink the world to the 80 Low-attendance students.',
    trap: v => Math.abs(v - 0.2) < 0.003 ? 'That is the joint P(Low ∩ Pass) = 40/200. For "given Low" divide by the Low row total, 80.' : Math.abs(v - 40 / 142) < 0.003 ? 'That is P(Low | Pass) = 40/142: the condition is turned around.' : '',
    steps: [['World = Low row.', R`n_{\text{Low}} = 40 + 40 = 80`], ['Pass inside it.', R`n_{\text{Low}\cap\text{Pass}} = 40`], ['Divide.', R`\tfrac{40}{80} = 0.5`]], answer: '0.5',
    tg: { q: 'Namma table-la (High: 102 pass, 18 fail; Low: 40 pass, 40 fail) P(Pass | Low) kandupidinga.', hint: 'Ulagatha 80 Low-attendance students-ku surukkunga.', steps: ['Ulagam = Low row.', 'Adhukkulla Pass.', 'Divide.'], answer: '0.5', trap: 'Adhu joint P(Low ∩ Pass) = 40/200. "Given Low"-ku Low row total 80-aal divide pannunga.' } },
  { lv: 'a', q: 'Machine M1 makes 60% of the items with 2% defective; M2 makes 40% with 5% defective. An item is picked at random. Find P(defective).', ans: 0.032, tol: 0.0005, unit: '', hint: 'Law of total probability: add the two paths.',
    trap: v => Math.abs(v - 0.035) < 0.0005 ? 'You averaged 2% and 5% equally. Weight each by its share of production: 0.6 and 0.4.' : Math.abs(v - 0.07) < 0.001 ? 'You added the defect rates. Multiply each by its machine share first.' : '',
    steps: [['M1 path.', R`0.6 \times 0.02 = 0.012`], ['M2 path.', R`0.4 \times 0.05 = 0.020`], ['Add.', R`P(D) = 0.032`]], answer: '0.032',
    tg: { q: 'M1 60% items, 2% defective; M2 40% items, 5% defective. Random-aa oru item. P(defective) kandupidinga.', hint: 'Total probability: rendu paths-ayum add pannunga.', steps: ['M1 path.', 'M2 path.', 'Add.'], answer: '0.032', trap: '2%, 5%-a equal-aa average panniteenga. Production share 0.6, 0.4-aal weight pannunga.' } },
  { lv: 'a', q: 'A disease has prevalence 2%. A test has sensitivity 95% and false positive rate 10%. A person tests positive. Find P(disease | +).', ans: 0.1624, tol: 0.002, unit: '', hint: 'P(+) = 0.95 × 0.02 + 0.10 × 0.98; then divide 0.95 × 0.02 by it.',
    trap: v => Math.abs(v - 0.95) < 0.003 ? '0.95 is P(+ | disease), the sensitivity. The question asks the opposite direction: use Bayes.' : '',
    steps: [['Numerator.', R`0.95 \times 0.02 = 0.019`], ['P(+) by total probability.', R`0.019 + 0.10 \times 0.98 = 0.019 + 0.098 = 0.117`], ['Bayes.', R`\tfrac{0.019}{0.117} = 0.1624`]], answer: '0.1624',
    tg: { q: 'Disease prevalence 2%. Test sensitivity 95%, false positive rate 10%. Oruvarukku positive. P(disease | +) kandupidinga.', hint: 'P(+) = 0.95 × 0.02 + 0.10 × 0.98; appuram 0.95 × 0.02-a adhaal divide.', steps: ['Numerator.', 'Total probability-aal P(+).', 'Bayes.'], answer: '0.1624', trap: '0.95 = P(+ | disease), sensitivity. Question opposite direction kekkudhu: Bayes use pannunga.' } },
  { lv: 'a', q: 'At a college fest stall you pay ₹10, roll a die, and receive ₹30 if it shows a six (nothing otherwise). What is your expected gain per game, in rupees?', ans: -5, tol: 0.01, unit: '₹', hint: 'Gain is +20 with probability 1/6 and −10 with probability 5/6.',
    trap: v => Math.abs(v - 5) < 0.01 ? 'That is the expected prize (30 × 1/6). Subtract the ₹10 you paid.' : Math.abs(v - 10 / 3) < 0.02 ? 'If you win, your gain is 30 − 10 = 20, but if you lose you still lose the ₹10.' : '',
    steps: [['Gains.', R`X = 20 \ (\text{six}),\quad X = -10 \ (\text{otherwise})`], ['Weighted sum.', R`20 \cdot \tfrac16 + (-10)\cdot \tfrac56`], ['Result.', R`\tfrac{20 - 50}{6} = -5`]], answer: '−₹5 per game',
    tg: { q: 'College fest stall-la ₹10 kattunga, die roll, six vandhaa ₹30 (illaatti onnum illa). Game-ku unga expected gain, rupees-la?', hint: 'Gain +20 probability 1/6-la, −10 probability 5/6-la.', steps: ['Gains.', 'Weighted sum.', 'Result.'], answer: 'Game-ku −₹5', trap: 'Adhu expected prize (30 × 1/6). Katna ₹10-a kazhinga.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Conditional probability from the table', q: 'Table: High 102 pass, 18 fail; Low 40 pass, 40 fail (n = 200). Find P(Pass | High) through the probability formula and test independence.',
    steps: [{ l: 'Marginal P(High):', pre: R`P(\text{High}) = \tfrac{120}{200} =`, ans: 0.6, hint: '102 + 18 = 120 High students.' },
      { l: 'Joint P(High ∩ Pass):', pre: R`P(\text{High}\cap\text{Pass}) = \tfrac{102}{200} =`, ans: 0.51, hint: 'Inside cell ÷ grand total.' },
      { l: 'Conditional:', pre: R`P(\text{Pass}\mid\text{High}) = \tfrac{0.51}{0.6} =`, ans: 0.85, hint: 'Joint ÷ marginal of the condition.' },
      { l: 'Marginal P(Pass):', pre: R`P(\text{Pass}) = \tfrac{142}{200} =`, ans: 0.71, hint: '102 + 40 = 142.' },
      { l: 'Gap (0 would mean independent):', pre: R`0.85 - 0.71 =`, ans: 0.14, hint: 'Subtract. A gap this big means dependent.' }],
    answer: 'P(Pass | High) = 0.85 ≠ P(Pass) = 0.71: dependent.',
    tg: { t: 'Table-la irundhu conditional probability', q: 'Table: High 102 pass, 18 fail; Low 40 pass, 40 fail (n = 200). Probability formula vechu P(Pass | High) kandupidichu independence test pannunga.',
      steps: ['Marginal P(High):', 'Joint P(High ∩ Pass):', 'Conditional:', 'Marginal P(Pass):', 'Gap (0-na independent):'],
      hints: ['102 + 18 = 120 High students.', 'Ulla cell ÷ grand total.', 'Joint ÷ condition-oda marginal.', '102 + 40 = 142.', 'Kazhinga. Ivlo periya gap = dependent.'], answer: 'P(Pass | High) = 0.85 ≠ P(Pass) = 0.71: dependent.' } },
  { lv: 'a', t: 'Total probability, then Bayes', q: 'M1 makes 60% of items (2% defective), M2 makes 40% (5% defective). Find P(defective), then the chance a defective item came from M2.',
    steps: [{ l: 'M1 path:', pre: R`0.6 \times 0.02 =`, ans: 0.012, tol: 0.0002, hint: 'Share × defect rate.' },
      { l: 'M2 path:', pre: R`0.4 \times 0.05 =`, ans: 0.02, tol: 0.0002, hint: 'Share × defect rate.' },
      { l: 'Total probability:', pre: R`P(D) = 0.012 + 0.020 =`, ans: 0.032, tol: 0.0002, hint: 'Add the paths.' },
      { l: 'Bayes:', pre: R`P(M_2\mid D) = \tfrac{0.020}{0.032} =`, ans: 0.625, tol: 0.002, hint: 'M2 path ÷ all defective.' }],
    answer: 'P(D) = 0.032; P(M2 | D) = 0.625: M2 makes only 40% of items but 62.5% of the defective ones.',
    tg: { t: 'Total probability, appuram Bayes', q: 'M1 60% items (2% defective), M2 40% (5% defective). P(defective), appuram defective item M2-la irundhu vandha chance kandupidinga.',
      steps: ['M1 path:', 'M2 path:', 'Total probability:', 'Bayes:'],
      hints: ['Share × defect rate.', 'Share × defect rate.', 'Paths-a add pannunga.', 'M2 path ÷ ella defective.'], answer: 'P(D) = 0.032; P(M2 | D) = 0.625: M2 40% items dhaan, aana defective-la 62.5%.' } },
  { lv: 'a', t: 'Expected number of heads in 3 tosses', q: 'X = number of heads in 3 fair coin tosses (8 equally likely outcomes). Find P(X = 1), P(X = 2) and E[X].',
    steps: [{ l: 'P(X = 1): HTT, THT, TTH', pre: R`P(X = 1) = \tfrac38 =`, ans: 0.375, hint: '3 outcomes out of 8.' },
      { l: 'P(X = 2): HHT, HTH, THH', pre: R`P(X = 2) = \tfrac38 =`, ans: 0.375, hint: '3 outcomes out of 8.' },
      { l: 'Expected value (P(0) = P(3) = 1/8):', pre: R`E[X] = 0\cdot\tfrac18 + 1\cdot\tfrac38 + 2\cdot\tfrac38 + 3\cdot\tfrac18 =`, ans: 1.5, hint: '(0 + 3 + 6 + 3) / 8 = 12/8.' }],
    answer: 'E[X] = 1.5 heads (= 3 × 0.5).',
    tg: { t: '3 tosses-la expected heads', q: 'X = 3 fair coin tosses-la heads ennikkai (8 equal outcomes). P(X = 1), P(X = 2), E[X] kandupidinga.',
      steps: ['P(X = 1): HTT, THT, TTH', 'P(X = 2): HHT, HTH, THH', 'Expected value (P(0) = P(3) = 1/8):'],
      hints: ['8-la 3 outcomes.', '8-la 3 outcomes.', '(0 + 3 + 6 + 3) / 8 = 12/8.'], answer: 'E[X] = 1.5 heads (= 3 × 0.5).' } },
];

/* ---------- Try it yourself ---------- */
const TRYIT = [
  { label: 'Basic', title: 'Probability = favourable ÷ total', task: 'Complete <code>prob(outcomes, event)</code>: <code>outcomes</code> is the list of all equally likely outcomes, <code>event</code> is a list of the outcomes we want. Return the share of <code>outcomes</code> that are in <code>event</code>. The checks also try other lists.',
    starter: `def prob(outcomes, event):
    # count the outcomes that are in event, divide by the number of outcomes
    return 0

die = [1, 2, 3, 4, 5, 6]
print(prob(die, [2, 4, 6]))`, input: '',
    tests: [['even number on a die: 0.5', 'prob([1, 2, 3, 4, 5, 6], [2, 4, 6]) == 0.5'], ['one letter of four: 0.25', "prob(['A', 'B', 'C', 'D'], ['A']) == 0.25"], ['repeated outcomes count: prob([1, 1, 2, 3], [1]) is 0.5', 'prob([1, 1, 2, 3], [1]) == 0.5'], ['prints 0.5', /^0\.5$/m]],
    hint: 'fav = 0 → for o in outcomes: if o in event: fav = fav + 1 → return fav / len(outcomes)',
    sol: `def prob(outcomes, event):
    fav = 0
    for o in outcomes:
        if o in event:
            fav = fav + 1
    return fav / len(outcomes)

die = [1, 2, 3, 4, 5, 6]
print(prob(die, [2, 4, 6]))`,
    tg: { task: '<code>prob(outcomes, event)</code>-a complete pannunga: <code>outcomes</code> = ella equal chance outcomes list, <code>event</code> = namakku venumaana outcomes list. <code>outcomes</code>-la <code>event</code>-la irukura pangu-va return pannunga. Checks vera lists-um try pannum.', plan: 'fav = 0-la start → ovvoru outcome-kkum event-la irundhaa fav + 1 → fav / len(outcomes) return.', hint: 'fav = 0 → for o in outcomes: if o in event: fav = fav + 1 → return fav / len(outcomes)' } },

  { label: 'Basic', title: 'Complement and the addition rule', task: 'Write <code>p_not(p)</code> (the complement) and <code>p_union(pa, pb, pab)</code> (the addition rule). The checks use the toss/rain numbers and the cards.',
    starter: `def p_not(p):
    return p

def p_union(pa, pb, pab):
    return pa + pb

print(p_not(0.3), round(p_union(4/52, 13/52, 1/52), 4))`, input: '',
    tests: [['p_not(0.3) is 0.7', 'abs(p_not(0.3) - 0.7) < 1e-9'], ['p_not(1) is 0', 'abs(p_not(1)) < 1e-9'], ['King or Heart: 0.3077', 'abs(p_union(4/52, 13/52, 1/52) - 16/52) < 1e-9'], ['mutually exclusive: p_union(0.2, 0.3, 0) is 0.5', 'abs(p_union(0.2, 0.3, 0) - 0.5) < 1e-9']],
    hint: 'return 1 - p · return pa + pb - pab',
    sol: `def p_not(p):
    return 1 - p

def p_union(pa, pb, pab):
    return pa + pb - pab

print(p_not(0.3), round(p_union(4/52, 13/52, 1/52), 4))`,
    tg: { task: '<code>p_not(p)</code> (complement), <code>p_union(pa, pb, pab)</code> (addition rule) ezhudhunga. Checks toss/rain numbers, cards use pannum.', plan: 'Complement: 1-la irundhu kazhi. Union: rendaiyum add panni overlap-a oru thadava kazhi.', hint: 'return 1 - p · return pa + pb - pab' } },

  { label: 'Basic', title: 'Class proportions p<sub>i</sub> with a dictionary', task: 'Write <code>proportions(labels)</code> that returns a dictionary <b>label → share</b>, e.g. <code>["Yes", "No", "Yes", "Yes"]</code> → <code>{"Yes": 0.75, "No": 0.25}</code>. These are the p<sub>i</sub> a decision tree uses.',
    starter: `def proportions(labels):
    counts = {}
    for lab in labels:
        counts[lab] = counts.get(lab, 0) + 1
    # turn the counts into shares (divide by the number of labels)
    return counts

print(proportions(["Yes", "No", "Yes", "Yes"]))`, input: '',
    tests: [["['Yes','No','Yes','Yes'] → Yes 0.75, No 0.25", "proportions(['Yes', 'No', 'Yes', 'Yes']) == {'Yes': 0.75, 'No': 0.25}"], ['Play Tennis: Yes = 9/14', "abs(proportions(['Yes'] * 9 + ['No'] * 5).get('Yes', 0) - 9/14) < 1e-9"], ['three classes add up to 1', "abs(sum(proportions(['a', 'b', 'c', 'a', 'a']).values()) - 1) < 1e-9"], ['three classes: a = 0.6', "abs(proportions(['a', 'b', 'c', 'a', 'a']).get('a', 0) - 0.6) < 1e-9"]],
    hint: 'n = len(labels); return {lab: c / n for lab, c in counts.items()}',
    sol: `def proportions(labels):
    counts = {}
    for lab in labels:
        counts[lab] = counts.get(lab, 0) + 1
    n = len(labels)
    return {lab: c / n for lab, c in counts.items()}

print(proportions(["Yes", "No", "Yes", "Yes"]))`,
    tg: { task: '<code>proportions(labels)</code> ezhudhunga: <b>label → pangu</b> dictionary return pannanum, e.g. <code>["Yes", "No", "Yes", "Yes"]</code> → <code>{"Yes": 0.75, "No": 0.25}</code>. Decision tree use pannura p<sub>i</sub> idhu dhaan.', plan: 'Counts dictionary already irukku → n = len(labels) → ovvoru count-ayum n-aal divide panni pudhu dictionary.', hint: 'n = len(labels); return {lab: c / n for lab, c in counts.items()}' } },

  { label: 'Challenge', title: 'Conditional probability from records', task: 'Complete <code>cond_prob(rows, a, b)</code>: <code>rows</code> is a list of (attendance, result) pairs. Return <b>P(result = a | attendance = b)</b>: shrink the world to the rows with attendance <code>b</code>, then take the share with result <code>a</code>.',
    starter: `def cond_prob(rows, a, b):
    n_ab = 0
    for att, res in rows:
        if att == b and res == a:
            n_ab = n_ab + 1
    return n_ab / len(rows)       # wrong world!

${PY_ROWS6}
print(cond_prob(rows, "Pass", "High"))`, input: '',
    tests: [['P(Pass | High) = 0.75 on the 6 rows', "abs(cond_prob(rows, 'Pass', 'High') - 0.75) < 1e-9"], ['P(Pass | Low) = 0.5', "abs(cond_prob(rows, 'Pass', 'Low') - 0.5) < 1e-9"], ['other data: 20-student records give P(Pass | High) = 10/12', "abs(cond_prob([('High', 'Pass')] * 10 + [('High', 'Fail')] * 2 + [('Low', 'Pass')] * 4 + [('Low', 'Fail')] * 4, 'Pass', 'High') - 10/12) < 1e-9"], ['prints 0.75', /^0\.75$/m]],
    hint: 'Count n_b (rows with att == b) as well, and return n_ab / n_b.',
    sol: `${PY_COND}

${PY_ROWS6}
print(cond_prob(rows, "Pass", "High"))`,
    tg: { task: '<code>cond_prob(rows, a, b)</code>-a complete pannunga: <code>rows</code> = (attendance, result) pairs list. <b>P(result = a | attendance = b)</b> return pannanum: ulagatha attendance <code>b</code> rows-ku surukki, adhula result <code>a</code> pangu edunga.', plan: 'n_b, n_ab rendu counters → att == b-na n_b + 1, adhula res == a-na n_ab + 1 → n_ab / n_b.', hint: 'n_b (att == b rows)-um ennunga, n_ab / n_b return pannunga.' } },

  { label: 'Challenge', title: 'The independence test', task: 'Write <code>independent(n_ab, n_a, n_b, n, tol=0.01)</code>: given the counts n<sub>AB</sub>, n<sub>A</sub>, n<sub>B</sub> and the total n, return <code>True</code> when |P(A | B) − P(A)| &lt; tol, else <code>False</code>. Never compare floats with <code>==</code>.',
    starter: `def independent(n_ab, n_a, n_b, n, tol=0.01):
    p_a = n_a / n
    p_a_given_b = n_ab / n
    return p_a_given_b == p_a

print(independent(102, 142, 120, 200))`, input: '',
    tests: [['Pass & High (102, 142, 120, 200): dependent', 'independent(102, 142, 120, 200) is False'], ['independent table (72, 120, 120, 200): True', 'independent(72, 120, 120, 200) is True'], ['toss & rain (15, 50, 30, 100): True', 'independent(15, 50, 30, 100) is True'], ['tiny gap 0.001 is within tol: (121, 200, 200, 330) True', 'independent(121, 200, 200, 330) is True']],
    hint: 'p_a_given_b = n_ab / n_b; return abs(p_a_given_b - p_a) < tol',
    sol: `def independent(n_ab, n_a, n_b, n, tol=0.01):
    p_a = n_a / n
    p_a_given_b = n_ab / n_b
    return abs(p_a_given_b - p_a) < tol

print(independent(102, 142, 120, 200))`,
    tg: { task: '<code>independent(n_ab, n_a, n_b, n, tol=0.01)</code> ezhudhunga: counts n<sub>AB</sub>, n<sub>A</sub>, n<sub>B</sub>, total n kuduthaa, |P(A | B) − P(A)| &lt; tol-na <code>True</code>, illaatti <code>False</code>. Floats-a <code>==</code> vechu eppovum compare pannaadheenga.', plan: 'P(A) = n_a / n → P(A | B) = n_ab / n_b (B ulagam!) → abs(difference) < tol.', hint: 'p_a_given_b = n_ab / n_b; return abs(p_a_given_b - p_a) < tol' } },

  { label: 'Real-world', title: 'Health camp: what does a positive mean?', story: 'A health camp in Madurai screens people for a disease. The doctor knows the <b>prevalence</b>, the test\'s <b>sensitivity</b> and its <b>false positive rate</b>, and wants a small program that tells patients what a positive result means.',
    task: 'Read <b>3 lines</b>: prevalence, sensitivity, false positive rate. Print <code>P(+) = …</code> and <code>P(D|+) = …</code> with 4 decimals. (By hand for 0.01, 0.9, 0.05: P(+) = 0.0585, P(D|+) = 0.1538.)',
    starter: `prev = float(input())
sens = float(input())
fpr = float(input())
p_pos = sens * prev
post = sens
print(f"P(+) = {p_pos:.4f}")
print(f"P(D|+) = {post:.4f}")`, input: '0.01\n0.9\n0.05',
    tests: [['P(+) = 0.0585', /P\(\+\) = 0\.0585/], ['P(D|+) = 0.1538', /P\(D\|\+\) = 0\.1538/], ['other input 0.1, 0.9, 0.05: P(+) = 0.1350', /P\(\+\) = 0\.1350/, '0.1\n0.9\n0.05'], ['other input: P(D|+) = 0.6667', /P\(D\|\+\) = 0\.6667/, '0.1\n0.9\n0.05']],
    hint: 'p_pos = sens * prev + fpr * (1 - prev); post = sens * prev / p_pos',
    sol: `prev = float(input())
sens = float(input())
fpr = float(input())
p_pos = sens * prev + fpr * (1 - prev)
post = sens * prev / p_pos
print(f"P(+) = {p_pos:.4f}")
print(f"P(D|+) = {post:.4f}")`,
    tg: { story: 'Madurai-la oru health camp makkala oru disease-ku screen pannudhu. Doctor-ku <b>prevalence</b>, test-oda <b>sensitivity</b>, <b>false positive rate</b> theriyum; positive result-oda artham patients-ku solla oru chinna program venum.',
      task: '<b>3 lines</b> padinga: prevalence, sensitivity, false positive rate. <code>P(+) = …</code>, <code>P(D|+) = …</code> 4 decimals-la print pannunga. (0.01, 0.9, 0.05-ku kaila: P(+) = 0.0585, P(D|+) = 0.1538.)',
      plan: 'Moonu floats padinga → total probability-aal P(+) (rendu paths) → Bayes: sick-positive path ÷ P(+) → print.', hint: 'p_pos = sens * prev + fpr * (1 - prev); post = sens * prev / p_pos' } },

  { label: 'Real-world', title: 'Simulate two dice', story: 'A board-game club argues about how often a total of 7 comes up with two dice. Settle it with a simulation, and compare with the exact answer 6/36.',
    task: 'Use <code>random.seed(42)</code>, roll two dice <b>10,000</b> times with <code>random.randint(1, 6)</code>, count the rolls whose sum is 7, and store the share in <code>est</code>. Print <code>P(sum=7) ~ …</code> with 3 decimals.',
    starter: `import random
random.seed(42)
N = 10000
sevens = 0
# roll two dice N times and count the sums equal to 7
est = sevens / N
print(f"P(sum=7) ~ {est:.3f}")`, input: '',
    tests: [['est is a share close to 1/6 (within 0.02)', "isinstance(est, float) and abs(est - 1/6) < 0.02"], ['sevens counted (more than 1000)', "isinstance(sevens, int) and sevens > 1000"], ['prints P(sum=7) ~ 0.1xx', /P\(sum=7\) ~ 0\.1[5-8]\d/]],
    hint: 'for i in range(N): if random.randint(1, 6) + random.randint(1, 6) == 7: sevens = sevens + 1',
    sol: `import random
random.seed(42)
N = 10000
sevens = 0
for i in range(N):
    if random.randint(1, 6) + random.randint(1, 6) == 7:
        sevens = sevens + 1
est = sevens / N
print(f"P(sum=7) ~ {est:.3f}")`,
    tg: { story: 'Oru board-game club rendu dice-la total 7 evlo adikkadi varum nu sandai podudhu. Simulation vechu mudivu pannunga, exact answer 6/36-oda compare pannunga.',
      task: '<code>random.seed(42)</code> use panni, <code>random.randint(1, 6)</code> vechu rendu dice-a <b>10,000</b> thadava roll pannunga, sum 7 aana rolls-a enni, pangu-va <code>est</code>-la store pannunga. <code>P(sum=7) ~ …</code> 3 decimals-la print.',
      plan: 'N thadava loop → rendu randint add → 7-na sevens + 1 → est = sevens / N → print.', hint: 'for i in range(N): if random.randint(1, 6) + random.randint(1, 6) == 7: sevens = sevens + 1' } },

  { label: 'Project', title: 'Attendance and results report', story: 'The class advisor wants a program for every semester: type the attendance (High / Low) and result (Pass / Fail) of each student, and get the contingency table, the probabilities and a verdict on whether attendance and result are linked.',
    task: 'Read <b>n</b>, then n lines <code>attendance result</code> (e.g. <code>High Pass</code>). Print the table of counts (any neat layout), then <code>P(Pass) = …</code>, <code>P(Pass | High) = …</code>, <code>P(Pass | Low) = …</code>, <code>P(High | Pass) = …</code> (3 decimals; compute the last one with <b>Bayes</b>), and finally <code>Verdict: attendance and result are DEPENDENT</code> or <code>… INDEPENDENT</code> (independent when |P(Pass | High) − P(Pass)| &lt; 0.05).',
    starter: `n = int(input())
rows = []
for i in range(n):
    att, res = input().split()
    rows.append((att, res))
print("read", len(rows), "students")
# 1. count the four cells with a dictionary or Counter
# 2. P(Pass), P(Pass | High), P(Pass | Low)
# 3. P(High | Pass) with Bayes
# 4. the verdict`, input: '10\nHigh Pass\nHigh Pass\nHigh Pass\nHigh Pass\nHigh Pass\nHigh Fail\nLow Pass\nLow Pass\nLow Fail\nLow Fail',
    tests: [['P(Pass) = 0.700', /P\(Pass\) = 0\.700/], ['P(Pass | High) = 0.833', /P\(Pass \| High\) = 0\.833/], ['P(Pass | Low) = 0.500', /P\(Pass \| Low\) = 0\.500/], ['P(High | Pass) = 0.714 (Bayes)', /P\(High \| Pass\) = 0\.714/], ['verdict DEPENDENT', /are DEPENDENT/],
      ['other input (one of each): P(Pass | High) = 0.500', /P\(Pass \| High\) = 0\.500/, '4\nHigh Pass\nHigh Fail\nLow Pass\nLow Fail'], ['other input: verdict INDEPENDENT', /are INDEPENDENT/, '4\nHigh Pass\nHigh Fail\nLow Pass\nLow Fail'],
      ['third input: P(High | Pass) = 0.600', /P\(High \| Pass\) = 0\.600/, '6\nHigh Pass\nHigh Pass\nHigh Pass\nLow Pass\nLow Pass\nLow Fail']],
    hint: 'from collections import Counter; c = Counter(rows); n_h = c[("High","Pass")] + c[("High","Fail")]; p_pass = (c[("High","Pass")] + c[("Low","Pass")]) / n; p_pass_high = c[("High","Pass")] / n_h; p_high_pass = p_pass_high * (n_h / n) / p_pass',
    sol: `from collections import Counter

n = int(input())
rows = []
for i in range(n):
    att, res = input().split()
    rows.append((att, res))
c = Counter(rows)

print(f"{'':6}{'Pass':>6}{'Fail':>6}{'Total':>7}")
for att in ["High", "Low"]:
    p, f = c[(att, "Pass")], c[(att, "Fail")]
    print(f"{att:6}{p:>6}{f:>6}{p + f:>7}")
n_pass = c[("High", "Pass")] + c[("Low", "Pass")]
print(f"{'Total':6}{n_pass:>6}{n - n_pass:>6}{n:>7}")

n_high = c[("High", "Pass")] + c[("High", "Fail")]
n_low = n - n_high
p_pass = n_pass / n
p_high = n_high / n
p_pass_high = c[("High", "Pass")] / n_high
p_pass_low = c[("Low", "Pass")] / n_low
p_high_pass = p_pass_high * p_high / p_pass        # Bayes
print(f"P(Pass) = {p_pass:.3f}")
print(f"P(Pass | High) = {p_pass_high:.3f}")
print(f"P(Pass | Low) = {p_pass_low:.3f}")
print(f"P(High | Pass) = {p_high_pass:.3f}")
if abs(p_pass_high - p_pass) < 0.05:
    print("Verdict: attendance and result are INDEPENDENT")
else:
    print("Verdict: attendance and result are DEPENDENT")`,
    tg: { story: 'Class advisor-ku ovvoru semester-kkum oru program venum: ovvoru student-oda attendance (High / Low), result (Pass / Fail) type panna, contingency table, probabilities, attendance-um result-um link-aa nu verdict varanum.',
      task: '<b>n</b>, appuram n lines <code>attendance result</code> (e.g. <code>High Pass</code>) padinga. Counts table (neat-aa endha layout-um), appuram <code>P(Pass) = …</code>, <code>P(Pass | High) = …</code>, <code>P(Pass | Low) = …</code>, <code>P(High | Pass) = …</code> (3 decimals; kadaisi onna <b>Bayes</b> vechu), kadaisiyila <code>Verdict: attendance and result are DEPENDENT</code> illa <code>… INDEPENDENT</code> (|P(Pass | High) − P(Pass)| &lt; 0.05-na independent) print pannunga.',
      plan: 'Rows-a list of pairs-aa padinga → Counter → naalu cells, row/column totals → marginals, conditionals → Bayes: P(Pass | High)·P(High) / P(Pass) → tolerance vechu verdict.', hint: 'Counter(rows) → c[("High","Pass")] … → p_high_pass = p_pass_high * p_high / p_pass → abs(p_pass_high - p_pass) < 0.05-na INDEPENDENT.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /def cond_prob/, no: /n_b|count_b|nb\b/, en: 'You never count the rows of the condition B. P(A | B) divides by the number of B rows (<code>n_b</code>), not by <code>len(rows)</code>: "given B" shrinks the world to B.', tg: 'Condition B rows-a neenga ennave illa. P(A | B) B rows ennikkai (<code>n_b</code>)-aal divide pannum, <code>len(rows)</code>-aal illa: "given B" ulagatha B-ku surukkum.' },
  { code: /def p_union/, no: /-\s*pab/, en: 'The addition rule must subtract the overlap once: <code>pa + pb - pab</code>. Otherwise outcomes in both events are counted twice.', tg: 'Addition rule overlap-a oru thadava kazhikkanum: <code>pa + pb - pab</code>. Illaatti rendu events-layum irukura outcomes rendu thadava count aagum.' },
  { code: /==\s*p_a\b|p_a\s*==|==\s*0\.\d+\s*$/m, en: 'Comparing probabilities with <code>==</code> fails because of float rounding (0.1 + 0.2 ≠ 0.3). Use <code>abs(x - y) &lt; tol</code>.', tg: 'Probabilities-a <code>==</code> vechu compare panna float rounding-aal fail aagum (0.1 + 0.2 ≠ 0.3). <code>abs(x - y) &lt; tol</code> use pannunga.' },
  { code: /randint\(\s*0\s*,\s*6\s*\)|randint\(\s*1\s*,\s*7\s*\)/, en: 'A die shows 1 to 6: use <code>random.randint(1, 6)</code> (both ends included). NumPy is different: <code>rng.integers(1, 7)</code> excludes 7.', tg: 'Die 1 – 6 kaattum: <code>random.randint(1, 6)</code> use pannunga (rendu ends-um include). NumPy vera: <code>rng.integers(1, 7)</code> 7-a exclude pannum.' },
  { code: /import random/, no: /random\.seed/, en: 'Without <code>random.seed(…)</code> every run gives different numbers, so your output (and the checks) change each time. Fix the seed.', tg: '<code>random.seed(…)</code> illaama ovvoru run-um vera numbers kudukkum, so output-um checks-um maarum. Seed-a fix pannunga.' },
  { err: /ZeroDivisionError|division by zero/, en: '<b>Division by zero</b>: the condition B never happened in your data (n_b = 0), so P(A | B) is not defined. Check the spelling of the labels ("High" vs "high") or guard with <code>if n_b == 0</code>.', tg: '<b>Zero-aal divide</b>: unga data-la condition B nadakkave illa (n_b = 0), so P(A | B) define aagaadhu. Labels spelling ("High" vs "high") check pannunga illa <code>if n_b == 0</code> vechu guard pannunga.' },
  { code: /p_pos\s*=\s*sens\s*\*\s*prev\s*$/m, en: 'P(+) needs <b>both</b> paths (law of total probability): sick and positive, plus healthy but positive: <code>sens * prev + fpr * (1 - prev)</code>.', tg: 'P(+)-ku <b>rendu</b> paths-um venum (total probability): sick-um positive-um, plus healthy aana positive: <code>sens * prev + fpr * (1 - prev)</code>.' },
  { err: /KeyError/, en: '<b>KeyError</b>: you looked up a label that is not in the dictionary. Use <code>counts.get(key, 0)</code> or a <code>Counter</code>, which returns 0 for missing keys.', tg: '<b>KeyError</b>: dictionary-la illaadha label-a theditteenga. <code>counts.get(key, 0)</code> illa missing keys-ku 0 tharura <code>Counter</code> use pannunga.' },
];

/* ---------- Exam prep ---------- */
const CO = '—';
const EXAM = {
  partA: [
    { q: 'Define experiment, outcome and sample space with an example.', co: CO, k: 'K1',
      a: 'An <b>experiment</b> is an action whose result cannot be predicted with certainty (rolling a die). An <b>outcome</b> is one possible result (getting 4). The <b>sample space</b> S is the set of all outcomes: S = {1, 2, 3, 4, 5, 6}.',
      tg: { q: 'Experiment, outcome, sample space-a example-oda define pannunga.', a: 'Experiment = result munnaadiye theriyaadha action (die roll). Outcome = oru result (4). Sample space = ella outcomes set {1, …, 6}. Moonaiyum ore example-oda ezhudhunga.' } },
    { q: 'Two coins are tossed. Write the sample space and find the probability of at least one head.', co: CO, k: 'K2',
      a: `S = {HH, HT, TH, TT}, |S| = 4 (equally likely). A = "at least one head" = {HH, HT, TH}, so ${T(R`P(A) = \tfrac34 = 0.75`)}. (Or by complement: ${T(R`1 - P(TT) = 1 - \tfrac14`)}.)`,
      tg: { q: 'Rendu coins toss. Sample space ezhudhi kuraindhadhu oru head probability kandupidinga.', a: 'S-la 4 outcomes; TT thavira moonu-la head irukku → 3/4. Complement vazhiyum ezhudhalaam: 1 − 1/4.' } },
    { q: 'State the classical and the relative-frequency definitions of probability.', co: CO, k: 'K1',
      a: `<b>Classical:</b> if all outcomes are equally likely, ${T(R`P(A) = \frac{|A|}{|S|}`)} (favourable ÷ total). <b>Relative frequency:</b> repeat the experiment n times; if A occurs n<sub>A</sub> times, ${T(R`P(A) = \lim_{n\to\infty} \frac{n_A}{n}`)}. In ML we estimate probabilities from data as relative frequencies.`,
      tg: { q: 'Probability-oda classical, relative-frequency definitions sollunga.', a: 'Classical: equal outcomes-ku favourable ÷ total. Frequency: niraiya thadava repeat panna n_A / n-oda limit. ML data-la irundhu frequency-aa estimate pannum nu kooda ezhudhunga.' } },
    { q: 'State the basic rules (axioms) that every probability satisfies.', co: CO, k: 'K1',
      a: `(1) ${T(R`0 \le P(A) \le 1`)} for every event A. (2) ${T(R`P(S) = 1`)}. (3) For mutually exclusive events, ${T(R`P(A \cup B) = P(A) + P(B)`)}. Consequences: ${T(R`P(\varnothing) = 0`)} and ${T(R`P(A') = 1 - P(A)`)}.`,
      tg: { q: 'Ella probability-um follow pannura basic rules (axioms) sollunga.', a: 'Moonu: 0 ≤ P ≤ 1; P(S) = 1; mutually exclusive-ku add. Appuram consequences: P(∅) = 0, complement rule.' } },
    { q: 'State the complement rule. Find the probability of at least one six in two rolls of a die.', co: CO, k: 'K2',
      a: `${T(R`P(A') = 1 - P(A)`)}. P(no six in two rolls) = ${T(R`\tfrac56 \times \tfrac56 = \tfrac{25}{36}`)}, so ${T(R`P(\text{at least one six}) = 1 - \tfrac{25}{36} = \tfrac{11}{36} = 0.3056`)}.`,
      tg: { q: 'Complement rule sollunga. Rendu roll-la kuraindhadhu oru six probability kandupidinga.', a: '"Six-e illa" = 25/36, adha 1-la irundhu kazhinga: 11/36 = 0.3056.' } },
    { q: 'State the addition rule of probability. Find P(King or Heart) for one card from a pack of 52.', co: CO, k: 'K2',
      a: `${T(R`P(A \cup B) = P(A) + P(B) - P(A \cap B)`)}. ${T(R`P(K \cup \heartsuit) = \tfrac{4}{52} + \tfrac{13}{52} - \tfrac{1}{52} = \tfrac{16}{52} = 0.3077`)}. The King of Hearts is subtracted once because it was counted in both.`,
      tg: { q: 'Addition rule sollunga. 52 cards-la oru card King illa Heart-aa irukka probability?', a: 'Formula ezhudhi 4 + 13 − 1 = 16, 16/52 = 0.3077. King of Hearts rendu thadava count aagum nu explain pannunga.' } },
    { q: 'Distinguish between mutually exclusive and independent events.', co: CO, k: 'K2',
      a: `<b>Mutually exclusive:</b> cannot occur together, ${T(R`P(A \cap B) = 0`)} (win toss / lose toss). <b>Independent:</b> occurrence of one does not change the probability of the other, ${T(R`P(A \cap B) = P(A)P(B)`)} or ${T(R`P(A\mid B) = P(A)`)} (win toss / rain). The first is about overlap, the second about information.`,
      tg: { q: 'Mutually exclusive, independent events-ku vithiyaasam sollunga.', a: 'ME = serndhu nadakkaadhu, joint = 0. Independent = onnu innonnoda chance-a maathaadhu, joint = product. Cricket examples rendum kudunga.' } },
    { q: 'Can two events with non-zero probabilities be both mutually exclusive and independent? Justify.', co: CO, k: 'K2',
      a: `No. If they are mutually exclusive, ${T(R`P(A \cap B) = 0`)}. Independence needs ${T(R`P(A \cap B) = P(A)P(B) > 0`)} when both probabilities are positive. Contradiction. In fact mutually exclusive events are strongly dependent: if A occurs, ${T(R`P(B \mid A) = 0`)}.`,
      tg: { q: 'Non-zero probabilities irukura rendu events ME-um independent-um aaga mudiyumaa?', a: 'Mudiyaadhu: ME-na joint 0, independent-na joint = P(A)P(B) > 0. A nadandhaa B-oda chance 0 aagudhu, so dependent.' } },
    { q: 'Define joint and marginal probability with the help of a contingency table.', co: CO, k: 'K1',
      a: 'A contingency table counts two variables together. <b>Joint</b> P(A ∩ B) = cell count ÷ grand total, e.g. P(High ∩ Pass) = 102/200 = 0.51. <b>Marginal</b> P(A) = row or column total ÷ grand total = sum of the joints in that row/column, e.g. P(Pass) = (102 + 40)/200 = 0.71.',
      tg: { q: 'Contingency table vechu joint, marginal probability define pannunga.', a: 'Joint = ulla cell ÷ grand total; marginal = margin total ÷ grand total. Namma 200-student table-la irundhu oru number-oda kaattunga.' } },
    { q: 'Define conditional probability. Why is it described as "reducing the sample space"?', co: CO, k: 'K2',
      a: `${T(R`P(A\mid B) = \frac{P(A \cap B)}{P(B)}`)}, P(B) &gt; 0. Knowing B occurred, all outcomes outside B are impossible, so B becomes the new sample space; A is measured inside it: ${T(R`P(A\mid B) = \frac{n_{AB}}{n_B}`)}.`,
      tg: { q: 'Conditional probability define pannunga. Adha yen "sample space-a surukkuradhu" nu solraanga?', a: 'B nadandhadhu theriyum, so B-ku veliya ellam impossible; B dhaan pudhu sample space, adhukkulla A-va measure pannrom: n_AB / n_B.' } },
    { q: 'In a class of 200, 120 have high attendance and 102 of them passed; 142 passed in all. Find P(Pass | High) and P(High | Pass).', co: CO, k: 'K3',
      a: `${T(R`P(\text{Pass}\mid\text{High}) = \tfrac{102}{120} = 0.85`)}; ${T(R`P(\text{High}\mid\text{Pass}) = \tfrac{102}{142} = 0.7183`)}. The two are different: the world (denominator) differs.`,
      tg: { q: '200 perla 120 high attendance, adhula 102 pass; mottham 142 pass. P(Pass | High), P(High | Pass)?', a: 'Modhal onnukku High row (120)-aal, rendaavadhukku Pass column (142)-aal divide pannunga. Order mukkiyam.' } },
    { q: 'State the multiplication rule. Find the probability that two cards drawn without replacement are both aces.', co: CO, k: 'K2',
      a: `${T(R`P(A \cap B) = P(A)\,P(B\mid A)`)}. ${T(R`P(A_1 \cap A_2) = \tfrac{4}{52} \times \tfrac{3}{51} = \tfrac{1}{221} = 0.0045`)}. The second factor is conditional because one ace is gone.`,
      tg: { q: 'Multiplication rule sollunga. Thirumba vekkaama edukkura rendu cards-um aces-aa irukka probability?', a: '4/52 × 3/51 = 1/221. Rendaavadhu conditional, yenna oru ace already poiduchu.' } },
    { q: 'How do you test whether two events are independent? Apply it to P(A) = 0.4, P(B) = 0.5, P(A ∩ B) = 0.2.', co: CO, k: 'K2',
      a: `Check ${T(R`P(A \cap B) = P(A)P(B)`)} (equivalently ${T(R`P(A\mid B) = P(A)`)}). Here ${T(R`0.4 \times 0.5 = 0.2 = P(A \cap B)`)}, and ${T(R`P(A\mid B) = 0.2/0.5 = 0.4 = P(A)`)}: independent.`,
      tg: { q: 'Rendu events independent-aa nu epdi test pannuvom? P(A) = 0.4, P(B) = 0.5, P(A ∩ B) = 0.2-ku apply pannunga.', a: 'Product = joint-aa nu paarunga: 0.4 × 0.5 = 0.2, so independent. P(A | B) = 0.4 nu kooda kaattunga.' } },
    { q: 'State the law of total probability.', co: CO, k: 'K1',
      a: `If ${T(R`B_1, \ldots, B_k`)} are mutually exclusive and together cover S (a partition), then for any event A: ${T(R`P(A) = \sum_{i=1}^{k} P(B_i)\,P(A\mid B_i)`)}. Example: ${T(R`P(\text{Pass}) = 0.6(0.85) + 0.4(0.5) = 0.71`)}.`,
      tg: { q: 'Total probability law sollunga.', a: 'Partition B_i (overlap illa, S-a cover) irundhaa P(A) = Σ P(B_i)P(A | B_i). Students example-oda ezhudhunga.' } },
    { q: 'State Bayes\' theorem and name its terms.', co: CO, k: 'K1',
      a: `${T(R`P(B\mid A) = \frac{P(A\mid B)\,P(B)}{P(A)}`)}, with ${T(R`P(A) = \sum_i P(A\mid B_i)P(B_i)`)}. P(B) = <b>prior</b>, P(A | B) = <b>likelihood</b>, P(A) = <b>evidence</b> (normaliser), P(B | A) = <b>posterior</b>. (Detailed study: Unit III, Topics 26–27.)`,
      tg: { q: 'Bayes theorem sollunga, adhoda terms-ku peru vainga.', a: 'Formula + prior, likelihood, evidence, posterior. Denominator total probability nu kooda ezhudhunga.' } },
    { q: 'Explain with an example why P(A | B) is generally not equal to P(B | A).', co: CO, k: 'K2',
      a: `Medical test, prevalence 1%, sensitivity 90%, false positive rate 5%: ${T(R`P(+\mid D) = 0.9`)} but ${T(R`P(D\mid +) = \tfrac{0.009}{0.0585} = 0.1538`)}. They divide the same joint by different worlds: ${T(R`P(A\mid B) = P(A\cap B)/P(B)`)}, ${T(R`P(B\mid A) = P(A\cap B)/P(A)`)}.`,
      tg: { q: 'P(A | B), P(B | A) yen generally equal illa nu example-oda explain pannunga.', a: 'Medical test: 0.9 vs 0.1538. Ore joint-a vera vera ulagathaal divide panradhaala vithiyaasam.' } },
    { q: 'Define a random variable and its expected value. Find the expected value of the score on a fair die.', co: CO, k: 'K2',
      a: `A <b>random variable</b> X assigns a number to each outcome of an experiment. <b>Expected value</b> ${T(R`E[X] = \sum_x x\,P(X = x)`)} is its long-run average. Die: ${T(R`E[X] = \tfrac{1 + 2 + 3 + 4 + 5 + 6}{6} = 3.5`)}.`,
      tg: { q: 'Random variable, expected value define pannunga. Fair die score-oda expected value?', a: 'X = ovvoru outcome-kkum oru number; E[X] = Σ x P(x). Die: 21/6 = 3.5 (oru roll-la varaadhu, average).' } },
    { q: 'Find the expected number of heads in three tosses of a fair coin.', co: CO, k: 'K2',
      a: `P(X = 0, 1, 2, 3) = 1/8, 3/8, 3/8, 1/8. ${T(R`E[X] = 0\cdot\tfrac18 + 1\cdot\tfrac38 + 2\cdot\tfrac38 + 3\cdot\tfrac18 = \tfrac{12}{8} = 1.5`)}.`,
      tg: { q: 'Moonu fair coin tosses-la expected heads ennikkai?', a: '8 outcomes-la distribution 1, 3, 3, 1; weighted sum 12/8 = 1.5.' } },
    { q: 'What are class proportions p<sub>i</sub>? How are they used in decision trees?', co: CO, k: 'K2',
      a: `In a group of n examples with n<sub>i</sub> of class i, ${T(R`p_i = n_i / n`)}, the probability that a random example of the group is class i; ${T(R`\sum p_i = 1`)}. Decision trees compute impurity from them: entropy ${T(R`-\sum p_i\log_2 p_i`)} and Gini ${T(R`1 - \sum p_i^2`)}. Play Tennis (9 Yes, 5 No): p = 0.643, 0.357.`,
      tg: { q: 'Class proportions p_i enna? Decision trees-la epdi use aagudhu?', a: 'p_i = n_i / n; add panna 1. Entropy, Gini formulas p_i-la irundhu dhaan. Play Tennis example kudunga.' } },
    { q: 'What is the law of large numbers? Why do we fix a random seed in a simulation?', co: CO, k: 'K2',
      a: 'As the number of trials grows, the relative frequency n<sub>A</sub>/n gets closer to P(A) (e.g. share of heads → 0.5). A <b>fixed seed</b> makes the pseudo-random numbers repeat exactly, so results are reproducible and can be checked (e.g. <code>np.random.default_rng(0)</code>).',
      tg: { q: 'Law of large numbers enna? Simulation-la yen random seed fix pannrom?', a: 'Trials adhigam aaga frequency probability pakkam pogum. Seed fix panna ore numbers thirumba varum, result reproducible.' } },
  ],
  partB: [
    { q: 'Explain sample space, events, the axioms of probability, the complement rule and the addition rule. Derive the addition rule and illustrate each idea with dice and cards.', marks: 13, co: CO, k: 'K2',
      a: `<ol>
        <li><b>Definitions</b> <span class="mk">3 marks</span> Experiment, outcome, sample space (two dice: |S| = 36), event (sum 7: 6 outcomes), ${T(R`P(A) = |A|/|S| = 6/36 = 0.1667`)}.</li>
        <li><b>Axioms</b> <span class="mk">2 marks</span> ${T(R`0 \le P(A) \le 1,\ P(S) = 1`)}, additivity for mutually exclusive events.</li>
        <li><b>Complement</b> <span class="mk">2 marks</span> ${T(R`P(A') = 1 - P(A)`)}; at least one six in two rolls ${T(R`= 1 - 25/36 = 11/36 = 0.3056`)}.</li>
        <li><b>Derivation of the addition rule</b> <span class="mk">4 marks</span> Split ${T(R`A \cup B`)} into A only, A ∩ B, B only; ${T(R`|A| + |B| = |A \cup B| + |A \cap B|`)}; divide by |S|: ${T(R`P(A \cup B) = P(A) + P(B) - P(A \cap B)`)}. Venn diagram.</li>
        <li><b>Example</b> <span class="mk">2 marks</span> ${T(R`P(K \cup \heartsuit) = 4/52 + 13/52 - 1/52 = 16/52 = 0.3077`)}.</li></ol>`,
      tg: { q: 'Sample space, events, axioms, complement, addition rule explain panni addition rule derive pannunga; dice, cards examples.', a: 'Plan: definitions (dice) → 3 axioms → complement (at least one six) → Venn vechu derivation (3 parts) → King or Heart. Mark split-a follow pannunga.' } },
    { q: 'In a college, 200 students were classified: High attendance — 102 passed, 18 failed; Low attendance — 40 passed, 40 failed. Find (i) P(Pass), P(High) (ii) P(High ∩ Pass) (iii) P(Pass | High), P(Pass | Low) (iv) P(High | Pass) (v) P(Pass ∪ High). (vi) Are attendance and result independent? (vii) Verify the law of total probability.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Table with totals</b> <span class="mk">2 marks</span> rows 120, 80; columns 142, 58; n = 200.</li>
        <li><b>Marginals</b> <span class="mk">2 marks</span> ${T(R`P(\text{Pass}) = 142/200 = 0.71,\ P(\text{High}) = 120/200 = 0.60`)}.</li>
        <li><b>Joint</b> <span class="mk">1 mark</span> ${T(R`102/200 = 0.51`)}.</li>
        <li><b>Conditionals</b> <span class="mk">3 marks</span> ${T(R`P(\text{Pass}\mid\text{High}) = 102/120 = 0.85,\ P(\text{Pass}\mid\text{Low}) = 40/80 = 0.50,\ P(\text{High}\mid\text{Pass}) = 102/142 = 0.7183`)}.</li>
        <li><b>Union</b> <span class="mk">1 mark</span> ${T(R`0.71 + 0.60 - 0.51 = 0.80`)}.</li>
        <li><b>Independence</b> <span class="mk">2 marks</span> ${T(R`P(\text{High})P(\text{Pass}) = 0.426 \ne 0.51`)}; ${T(R`0.85 \ne 0.71`)} → dependent.</li>
        <li><b>Total probability</b> <span class="mk">2 marks</span> ${T(R`0.6 \times 0.85 + 0.4 \times 0.5 = 0.51 + 0.20 = 0.71`)} ✓.</li></ol>`,
      tg: { q: '200 students table-la irundhu ella probabilities-um, independence, total probability check.', a: 'Plan: totals → marginals → joint → moonu conditionals (ovvonnukkum sariyaana denominator) → union → product vs joint → tree diagram-oda total probability.' } },
    { q: 'Define conditional probability and derive the multiplication rule. Explain independence of events. Using cricket examples, show that mutually exclusive events with non-zero probabilities are dependent.', marks: 13, co: CO, k: 'K2',
      a: `<ol>
        <li><b>Definition and meaning</b> <span class="mk">3 marks</span> ${T(R`P(A\mid B) = P(A \cap B)/P(B)`)}; reduced sample space B; counts form ${T(R`n_{AB}/n_B`)}.</li>
        <li><b>Multiplication rule</b> <span class="mk">2 marks</span> ${T(R`P(A \cap B) = P(B)P(A\mid B) = P(A)P(B\mid A)`)}; two aces without replacement ${T(R`= 4/52 \cdot 3/51 = 0.0045`)}.</li>
        <li><b>Independence</b> <span class="mk">3 marks</span> ${T(R`P(A\mid B) = P(A) \iff P(A\cap B) = P(A)P(B)`)}; toss and rain: ${T(R`0.5 \times 0.3 = 0.15`)}.</li>
        <li><b>Mutually exclusive ⇒ dependent</b> <span class="mk">3 marks</span> win/lose toss: ${T(R`P(W \cap L) = 0 \ne 0.25 = P(W)P(L)`)}; ${T(R`P(L\mid W) = 0 \ne 0.5`)}.</li>
        <li><b>Summary table</b> <span class="mk">2 marks</span> overlap vs information.</li></ol>`,
      tg: { q: 'Conditional probability define, multiplication rule derive, independence explain; ME events dependent nu cricket vechu kaattunga.', a: 'Plan: definition + shrink idea → formula-va thiruppi multiplication rule (aces) → independence test (toss, rain) → win/lose toss contradiction → comparison table.' } },
    { q: 'State and prove the law of total probability. Three machines A, B, C produce 50%, 30% and 20% of the items, with 1%, 2% and 3% defective respectively. Find the probability that a random item is defective and, if it is defective, the probability that it came from C.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Statement</b> <span class="mk">2 marks</span> For a partition ${T(R`B_1, \ldots, B_k`)}: ${T(R`P(A) = \sum P(B_i)P(A\mid B_i)`)}.</li>
        <li><b>Proof</b> <span class="mk">4 marks</span> ${T(R`A = \bigcup_i (A \cap B_i)`)}, pieces mutually exclusive, so ${T(R`P(A) = \sum P(A \cap B_i)`)}; multiplication rule on each term.</li>
        <li><b>Tree diagram</b> <span class="mk">2 marks</span> three branches with their defect rates.</li>
        <li><b>P(D)</b> <span class="mk">3 marks</span> ${T(R`0.5(0.01) + 0.3(0.02) + 0.2(0.03) = 0.005 + 0.006 + 0.006 = 0.017`)}.</li>
        <li><b>Bayes</b> <span class="mk">2 marks</span> ${T(R`P(C\mid D) = 0.006/0.017 = 0.3529`)} (C makes 20% of items but 35% of defectives).</li></ol>`,
      tg: { q: 'Total probability law state, prove; moonu machines problem, P(D), P(C | D).', a: 'Plan: statement → A-va partition pieces-aa pirichu proof → tree → moonu paths add (0.017) → Bayes 0.006/0.017 = 0.3529.' } },
    { q: 'State Bayes\' theorem. A disease affects 1% of a population. A test detects it in 90% of sick people and gives a false positive for 5% of healthy people. Find the probability that a person who tests positive has the disease. Explain the result using natural frequencies and discuss the effect of prevalence.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Statement</b> <span class="mk">2 marks</span> ${T(R`P(D\mid +) = \frac{P(+\mid D)P(D)}{P(+\mid D)P(D) + P(+\mid D')P(D')}`)}; prior, likelihood, evidence, posterior.</li>
        <li><b>Computation</b> <span class="mk">4 marks</span> ${T(R`P(+) = 0.9(0.01) + 0.05(0.99) = 0.009 + 0.0495 = 0.0585`)}; ${T(R`P(D\mid +) = 0.009/0.0585 = 0.1538`)}.</li>
        <li><b>Natural frequencies</b> <span class="mk">3 marks</span> 10,000 people: 100 sick → 90 positive; 9900 healthy → 495 positive; ${T(R`90/585 = 0.1538`)}.</li>
        <li><b>Interpretation</b> <span class="mk">2 marks</span> false alarms outnumber real cases because the disease is rare (base-rate effect); ${T(R`P(D\mid +) \ne P(+\mid D)`)}.</li>
        <li><b>Prevalence</b> <span class="mk">2 marks</span> at 10%: ${T(R`0.09/0.135 = 0.6667`)}; at 50%: 0.9474. A second test is advised for rare diseases.</li></ol>`,
      tg: { q: 'Bayes theorem + medical test problem, natural frequencies, prevalence effect.', a: 'Plan: formula → P(+) total probability-aal → posterior 0.1538 → 10,000 per table (90 vs 495) → yen kammi → prevalence 0.1, 0.5-ku compare.' } },
    { q: 'Define a random variable, its probability distribution and expected value. (i) Find the distribution and expected value of the number of heads in two tosses. (ii) Find E for a fair die. (iii) A fest stall charges ₹10 and pays ₹30 for a six: find the expected gain and interpret it.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Definitions</b> <span class="mk">3 marks</span> random variable, distribution ${T(R`P(X = x)`)} with ${T(R`\sum P(X = x) = 1`)}, ${T(R`E[X] = \sum x P(X = x)`)}.</li>
        <li><b>(i)</b> <span class="mk">4 marks</span> X = 0, 1, 2 with 1/4, 1/2, 1/4 (TT; HT, TH; HH); ${T(R`E[X] = 0 + 0.5 + 0.5 = 1`)}.</li>
        <li><b>(ii)</b> <span class="mk">2 marks</span> ${T(R`E = 21/6 = 3.5`)}; an average, not a possible roll.</li>
        <li><b>(iii)</b> <span class="mk">3 marks</span> gain 20 w.p. 1/6, −10 w.p. 5/6: ${T(R`E = (20 - 50)/6 = -5`)} rupees.</li>
        <li><b>Interpretation</b> <span class="mk">1 mark</span> over many games the player loses ₹5 per game on average; the stall profits. In ML, expected loss is minimised.</li></ol>`,
      tg: { q: 'Random variable, distribution, expected value; 2 tosses, die, fest stall problems.', a: 'Plan: definitions → 2 tosses table + E = 1 → die 3.5 → stall gains table, E = −5 → long-run artham.' } },
    { q: 'Write Python programs to (i) compute joint, marginal and conditional probabilities from a list of (attendance, result) records using collections.Counter, and (ii) simulate 10,000 coin tosses with NumPy and show the frequency approaching the probability. Explain each step.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Program (i)</b> <span class="mk">5 marks</span> <code>joint = Counter(records)</code>; <code>att = Counter(a for a, r in records)</code>; <code>res = Counter(r for a, r in records)</code>; <code>p_pass = res["Pass"] / n</code>; <code>p_pass_given_high = joint[("High", "Pass")] / att["High"]</code>; independence by <code>abs(p_pass_given_high - p_pass) &lt; 0.01</code>.</li>
        <li><b>Explanation (i)</b> <span class="mk">2 marks</span> Counter = dictionary of counts; dividing by n gives P(A), by the condition count gives P(A | B). For 20 records (10, 2, 4, 4): 0.7, 0.8333, dependent.</li>
        <li><b>Program (ii)</b> <span class="mk">4 marks</span> <code>rng = np.random.default_rng(0)</code>; <code>tosses = rng.integers(0, 2, size=10000)</code>; <code>tosses[:n].mean()</code> for n = 10, 100, 1000, 10000 → 0.40, 0.56, 0.537, 0.503; running share plotted with <code>np.cumsum</code>.</li>
        <li><b>Explanation (ii)</b> <span class="mk">2 marks</span> mean of 0/1 values = relative frequency; fixed seed = reproducible; law of large numbers.</li></ol>`,
      tg: { q: 'Counter vechu probabilities, NumPy vechu coin toss simulation; programs + explanation.', a: 'Plan: Counter program (joint, att, res, divide) → output numbers → NumPy program (seed, integers, mean, cumsum plot) → law of large numbers.' } },
    { q: 'Explain how pandas.crosstab builds a contingency table. Describe the options margins=True and normalize = "all", "index", "columns", and interpret each output for the 200-student attendance data.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>DataFrame and crosstab</b> <span class="mk">3 marks</span> one row per student; <code>pd.crosstab(df["attendance"], df["result"])</code> counts each pair: 102, 18, 40, 40.</li>
        <li><b>margins=True</b> <span class="mk">2 marks</span> "All" row/column: 120, 80, 142, 58, 200 (marginal counts).</li>
        <li><b>normalize="all"</b> <span class="mk">2 marks</span> joint probabilities 0.51, 0.09, 0.20, 0.20 (sum 1).</li>
        <li><b>normalize="index"</b> <span class="mk">3 marks</span> each row ÷ row total = P(result | attendance): High 0.85/0.15, Low 0.50/0.50 (each row sums to 1).</li>
        <li><b>normalize="columns"</b> <span class="mk">2 marks</span> P(attendance | result): P(High | Pass) = 0.7183, P(High | Fail) = 0.3103.</li>
        <li><b>Interpretation</b> <span class="mk">1 mark</span> rows differ strongly → attendance and result are dependent; useful feature for a classifier.</li></ol>`,
      tg: { q: 'pandas.crosstab, margins, normalize options explain panni 200-student data-ku interpret pannunga.', a: 'Plan: DataFrame → counts → margins (totals) → all = joint → index = row conditional → columns = column conditional → rows vera vera, so dependent.' } },
    { q: 'Explain class proportions p<sub>i</sub> and show how they lead to entropy and Gini. Compute p<sub>i</sub>, entropy and Gini for (i) the Play Tennis data (9 Yes, 5 No) and (ii) the 200 students before and after splitting on attendance. Find the information gain of the split.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>p<sub>i</sub></b> <span class="mk">2 marks</span> ${T(R`p_i = n_i/n`)}, a probability; ${T(R`\sum p_i = 1`)}; inside a branch it is a conditional probability.</li>
        <li><b>Formulas</b> <span class="mk">2 marks</span> ${T(R`H = -\sum p_i \log_2 p_i`)}, ${T(R`\text{Gini} = 1 - \sum p_i^2`)}.</li>
        <li><b>(i)</b> <span class="mk">3 marks</span> p = 0.643, 0.357; H = 0.940; Gini ${T(R`= 1 - (81 + 25)/196 = 0.459`)}.</li>
        <li><b>(ii) before</b> <span class="mk">2 marks</span> p = 0.71, 0.29: H = 0.869, Gini = 0.412.</li>
        <li><b>(ii) after</b> <span class="mk">3 marks</span> High (0.85): H = 0.610, Gini = 0.255; Low (0.5): H = 1, Gini = 0.5. Weighted: ${T(R`H = 0.6(0.610) + 0.4(1) = 0.766`)}, Gini ${T(R`= 0.6(0.255) + 0.4(0.5) = 0.353`)}.</li>
        <li><b>Gain</b> <span class="mk">1 mark</span> ${T(R`0.869 - 0.766 = 0.103`)} bits (Gini drop 0.059).</li></ol>`,
      tg: { q: 'p_i → entropy, Gini; Play Tennis, students before/after split, information gain.', a: 'Plan: p_i definition → rendu formulas → Play Tennis numbers → 0.71 group → High, Low groups → weighted (total probability maadhiri) → gain 0.103.' } },
    { q: 'An email service examined 300 messages: of those containing the word "free", 60 were spam and 15 were not; of those without "free", 30 were spam and 195 were not. Find P(spam), P(free), P(spam | free), P(free | spam), P(spam ∪ free). Are "spam" and "free" independent? Verify P(spam | free) using Bayes\' theorem and explain why such probabilities are useful in ML.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Table</b> <span class="mk">2 marks</span> free: 60 spam, 15 ham (75); no free: 30, 195 (225); spam total 90, ham 210, n = 300.</li>
        <li><b>Marginals</b> <span class="mk">2 marks</span> ${T(R`P(\text{spam}) = 90/300 = 0.3,\ P(\text{free}) = 75/300 = 0.25`)}.</li>
        <li><b>Conditionals</b> <span class="mk">3 marks</span> ${T(R`P(\text{spam}\mid\text{free}) = 60/75 = 0.8,\ P(\text{free}\mid\text{spam}) = 60/90 = 0.6667`)}.</li>
        <li><b>Union</b> <span class="mk">1 mark</span> ${T(R`0.3 + 0.25 - 0.2 = 0.35`)}.</li>
        <li><b>Independence</b> <span class="mk">2 marks</span> ${T(R`0.8 \ne 0.3`)} (or ${T(R`0.2 \ne 0.3 \times 0.25 = 0.075`)}) → dependent.</li>
        <li><b>Bayes</b> <span class="mk">2 marks</span> ${T(R`\frac{0.6667 \times 0.3}{0.25} = 0.8`)} ✓.</li>
        <li><b>ML use</b> <span class="mk">1 mark</span> spam filters (naive Bayes, Topic 27) combine such conditional probabilities of words.</li></ol>`,
      tg: { q: '300 emails table-la spam, "free" probabilities, independence, Bayes check, ML use.', a: 'Plan: totals → marginals → rendu conditionals (vera denominators) → union → test → Bayes vechu 0.8 thirumba → spam filter connection.' } },
  ],
};

/* ---------- animations ---------- */
const ANIMS = {
  /* NEW WORD: sample space and event, on the 36 outcomes of two dice */
  samplespace(el){
    const cell = (a, b, bg, bold) => `<div style="height:30px;display:flex;align-items:center;justify-content:center;border-radius:6px;border:1px solid #d0d5dd;background:${bg || '#fff'};${bold ? 'font-weight:700;' : ''}">${a},${b}</div>`;
    const grid = colour => `<div style="display:grid;grid-template-columns:34px repeat(6,46px);gap:3px;font-family:var(--mono);font-size:.8em"><div></div>${[1, 2, 3, 4, 5, 6].map(b => `<div style="text-align:center;font-weight:700">${b}</div>`).join('')}${[1, 2, 3, 4, 5, 6].map(a => `<div style="font-weight:700;display:flex;align-items:center">${a}</div>${[1, 2, 3, 4, 5, 6].map(b => { const c = colour(a, b); return cell(a, b, c, !!c && c !== '#eef4ff'); }).join('')}`).join('')}</div>`;
    const lines = [
      L2s('Experiment: roll two fair dice', 'Experiment: rendu fair dice roll'),
      L2s('Outcome: one result, e.g. (3, 4)', 'Outcome: oru result, e.g. (3, 4)'),
      T(R`S = \{(a,b)\},\ |S| = 6 \times 6 = 36`),
      T(R`A = \text{"sum is 7"},\ |A| = 6`),
      T(R`P(A) = \tfrac{6}{36} = \tfrac16 = 0.1667`),
      T(R`P(A') = 1 - \tfrac16 = \tfrac{30}{36} = 0.8333`),
      T(R`B = \text{"double"},\ |B| = 6,\ P(B) = 0.1667`),
      T(R`A \cap B = \varnothing \Rightarrow \text{mutually exclusive}`)];
    const G = '#c7f0d8', R_ = '#fde2e1', Pp = '#e9ddff', S = '#eef4ff';
    const seven = (a, b) => a + b === 7, dbl = (a, b) => a === b;
    const frames = [
      { pic: grid(() => ''), upto: 1, on: 0, vars: [lv(L2s('experiment', 'experiment'), L2s('the action whose result we cannot know in advance', 'result munnaadiye theriyaadha action'), L2s('roll 2 dice', '2 dice roll'), L2s('row = first die, column = second die', 'row = first die, column = second die'), true)],
        cap: ['The <b>experiment</b>: roll two dice. Every box is one possible result: the row is the first die, the column the second.', '<b>Experiment</b>: rendu dice roll. Ovvoru box-um oru possible result: row = first die, column = second die.'] },
      { pic: grid((a, b) => a === 3 && b === 4 ? '#fcd34d' : ''), upto: 2, on: 1, vars: [lv(L2s('outcome', 'outcome'), L2s('one result of one roll', 'oru roll-oda oru result'), '(3, 4)', L2s('first die 3, second die 4', 'first die 3, second die 4'), true)],
        cap: ['One roll gives one <b>outcome</b>, for example first die 3 and second die 4. Note that (3, 4) and (4, 3) are different boxes.', 'Oru roll oru <b>outcome</b> kudukkum, udhaaranam first die 3, second die 4. (3, 4), (4, 3) vera vera boxes nu gavaninga.'] },
      { pic: grid(() => S), upto: 3, on: 2, vars: [lv('|S|', L2s('number of outcomes in the sample space', 'sample space-la outcomes ennikkai'), '36', '6 × 6', true), lv(L2s('equally likely', 'equal chance'), L2s('fair dice: every box has the same chance', 'fair dice: ovvoru box-kkum same chance'), '1/36', '1 ÷ 36')],
        cap: ['The <b>sample space</b> S is all 36 boxes: 6 choices for the first die times 6 for the second. Fair dice make all 36 equally likely.', '<b>Sample space</b> S = ella 36 boxes: first die-ku 6 × second-ku 6. Fair dice-na 36-um equal chance.'] },
      { pic: grid((a, b) => seven(a, b) ? G : ''), upto: 4, on: 3, vars: [lv('A', L2s('the event "sum is 7"', '"sum 7" event'), '(1,6) (2,5) (3,4) (4,3) (5,2) (6,1)', L2s('the diagonal', 'diagonal'), true), lv('|A|', L2s('outcomes in A', 'A-la outcomes'), '6', L2s('count the green boxes', 'green boxes-a ennunga'))],
        cap: ['An <b>event</b> is a group of outcomes. A = "sum is 7" is the green diagonal: 6 boxes.', '<b>Event</b> = outcomes-oda group. A = "sum 7" = green diagonal: 6 boxes.'] },
      { pic: grid((a, b) => seven(a, b) ? G : ''), upto: 5, on: 4, vars: [lv('|A|', 'outcomes in A', '6', 'green boxes'), lv('|S|', 'all outcomes', '36', '6 × 6'), lv('P(A)', L2s('probability of A = favourable ÷ total', 'A probability = favourable ÷ total'), '0.1667', '6 ÷ 36', true)],
        cap: ['Probability = favourable ÷ total = 6 / 36 = 1/6 = 0.1667. Sum 7 is the most likely sum of two dice.', 'Probability = favourable ÷ total = 6 / 36 = 1/6 = 0.1667. Rendu dice-la 7 dhaan adhigama vara sum.'] },
      { pic: grid((a, b) => seven(a, b) ? G : R_), upto: 6, on: 5, vars: [lv("A′", L2s('complement: sum is not 7', 'complement: sum 7 illa'), '30 boxes', '36 − 6'), lv("P(A′)", L2s('chance that A does not happen', 'A nadakkaama irukka chance'), '0.8333', '1 − 0.1667', true)],
        cap: ['The <b>complement</b> A′ is every box that is not green (red): 30 boxes, P = 1 − 1/6 = 0.8333.', '<b>Complement</b> A′ = green illaadha ovvoru box-um (red): 30 boxes, P = 1 − 1/6 = 0.8333.'] },
      { pic: grid((a, b) => dbl(a, b) ? Pp : ''), upto: 7, on: 6, vars: [lv('B', L2s('the event "a double"', '"double" event'), '(1,1) … (6,6)', L2s('the other diagonal', 'innoru diagonal'), true), lv('P(B)', L2s('probability of a double', 'double probability'), '0.1667', '6 ÷ 36')],
        cap: ['Event B = "a double" is the purple diagonal: 6 boxes, P(B) = 6/36 = 0.1667.', 'Event B = "double" = purple diagonal: 6 boxes, P(B) = 6/36 = 0.1667.'] },
      { pic: grid((a, b) => seven(a, b) ? G : dbl(a, b) ? Pp : ''), upto: 8, on: 7, vars: [lv('A ∩ B', L2s('boxes that are both green and purple', 'green-um purple-um aana boxes'), L2s('none', 'onnum illa'), L2s('a double always has an even sum', 'double sum eppovum even'), true), lv('P(A ∩ B)', L2s('joint probability', 'joint probability'), '0', '0 ÷ 36'), lv('P(A ∪ B)', L2s('sum 7 or a double', 'sum 7 illa double'), '0.3333', '6/36 + 6/36 − 0')],
        cap: ['No box is both green and purple: A ∩ B = ∅. A and B are <b>mutually exclusive</b>, so P(A ∪ B) = 6/36 + 6/36 = 0.3333 with nothing to subtract.', 'Endha box-um green-um purple-um illa: A ∩ B = ∅. A, B <b>mutually exclusive</b>, so P(A ∪ B) = 6/36 + 6/36 = 0.3333, kazhikka onnum illa.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* NEW WORD: probability as long-run frequency, with seeded coin tosses */
  frequency(el){
    const r = rng(11), N = 1000, toss = [], run = [];
    let h = 0; for (let i = 0; i < N; i++){ const x = r() < 0.5 ? 1 : 0; toss.push(x); h += x; run.push(h / (i + 1)); }
    const heads = n => toss.slice(0, n).reduce((a, b) => a + b, 0);
    const coins = n => `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px">${toss.slice(Math.max(0, n - 20), n).map(x => `<span class="ball ${x ? 'g' : 'n'}" style="width:26px;height:26px;line-height:26px;font-size:.75em">${x ? 'H' : 'T'}</span>`).join('')}${n > 20 ? `<span class="stepinfo">${L2s(`(last 20 of ${n})`, `(${n}-la kadaisi 20)`)}</span>` : ''}</div>`;
    const pic = n => `${coins(n)}<div class="mini"></div>`;
    const after = n => picEl => { const segs = []; const step = Math.max(1, Math.floor(n / 200)); for (let i = step; i < n; i += step){ segs.push({ x1: i - step + 1, y1: run[i - step], x2: i + 1, y2: run[i], color: '#2e44b8', width: 2 }); }
      MK.plot(picEl.querySelector('.mini'), { w: 560, h: 230, x: [1, Math.max(n, 2)], y: [0, 1], xlabel: 'tosses', ylabel: 'share of heads', hlines: [{ y: 0.5, label: 'P(H) = 0.5', color: '#0f766e' }], segs, points: [{ x: n, y: run[n - 1], label: f3(run[n - 1]), color: '#d97706', left: true }] }); };
    const lines = [T(R`P(H) = \tfrac12 \ \text{(fair coin)}`), T(R`\hat p_n = \frac{\text{heads}}{n}`), L2s('Few tosses: the share jumps around', 'Konjam tosses: pangu thaavudhu'), L2s('Many tosses: the share settles near 0.5', 'Niraiya tosses: pangu 0.5 pakkam settle'), L2s('Probability = long-run relative frequency', 'Probability = long-run relative frequency')];
    const NS = [1, 2, 3, 5, 10, 20, 50, 100, 300, 1000];
    const frames = NS.map((n, i) => { const k = heads(n), p = k / n;
      return { pic: pic(n), after: after(n), upto: n <= 1 ? 2 : n <= 20 ? 3 : n < 1000 ? 4 : 5, on: n <= 1 ? 1 : n <= 20 ? 2 : n < 1000 ? 3 : 4,
        vars: [lv('n', L2s('tosses so far', 'ippo varaikkum tosses'), String(n), L2s('one more each step', 'ovvoru step-um innum')), lv(L2s('heads', 'heads'), L2s('number of H so far', 'ippo varaikkum H ennikkai'), String(k), L2s('count the green coins', 'green coins-a ennunga')), lv('p̂', L2s('relative frequency of heads', 'heads relative frequency'), f3(p), `${k} ÷ ${n}`, true), lv(L2s('error', 'error'), L2s('distance from the true 0.5', 'unmaiyaana 0.5-la irundhu dhooram'), f3(Math.abs(p - 0.5)), `|${f3(p)} − 0.5|`)],
        cap: n === 1 ? [`First toss: ${k ? 'heads' : 'tails'}. The share is ${k} ÷ 1 = ${f3(p)}: one toss tells us almost nothing.`, `First toss: ${k ? 'heads' : 'tails'}. Pangu ${k} ÷ 1 = ${f3(p)}: oru toss kittatthatta edhuvum sollaadhu.`]
          : n <= 20 ? [`After ${n} tosses: ${k} heads, share ${k} ÷ ${n} = ${f3(p)}. With few tosses the share jumps a lot.`, `${n} tosses-ku appuram: ${k} heads, pangu ${k} ÷ ${n} = ${f3(p)}. Konjam tosses-la pangu romba thaavum.`]
          : n < 1000 ? [`After ${n} tosses: ${k} heads, share ${f3(p)}. The curve is calming down near the green line.`, `${n} tosses-ku appuram: ${k} heads, pangu ${f3(p)}. Curve green line pakkam amaidhi aagudhu.`]
          : [`After ${n} tosses: ${k} heads, share ${f3(p)}, only ${f3(Math.abs(p - 0.5))} from 0.5. This is the law of large numbers: probability = long-run relative frequency.`, `${n} tosses-ku appuram: ${k} heads, pangu ${f3(p)}, 0.5-la irundhu ${f3(Math.abs(p - 0.5))} mattum. Idhu law of large numbers: probability = long-run relative frequency.`] }; });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The idea', 'Idea'), speed: 2600 });
  },

  /* NEW WORD: conditional probability = shrink the world */
  shrink(el){
    const lines = [
      T(R`\text{World} = 200:\ P(\text{Pass}) = \tfrac{142}{200} = 0.71`),
      L2s('Given High: keep only the High row (120 students)', 'Given High: High row mattum (120 students)'),
      T(R`P(\text{Pass}\mid\text{High}) = \tfrac{102}{120} = 0.85`),
      T(R`= \tfrac{P(\text{High}\cap\text{Pass})}{P(\text{High})} = \tfrac{0.51}{0.60} = 0.85`),
      T(R`P(\text{Pass}\mid\text{Low}) = \tfrac{40}{80} = 0.50`),
      T(R`P(\text{High}\mid\text{Pass}) = \tfrac{102}{142} = 0.7183`),
      T(R`P(\text{Pass}\mid\text{High}) \ne P(\text{High}\mid\text{Pass})`)];
    const W = (v, calc, hot) => lv(L2s('world', 'ulagam'), L2s('who we are allowed to look at', 'yaarai paakkalaam'), v, calc, hot);
    const frames = [
      { pic: ctab(TB, { hi: ['cP', 'n'] }), upto: 1, on: 0, vars: [W('200', L2s('everybody', 'ellarum'), true), lv('n(Pass)', L2s('students who passed', 'pass aana students'), '142', '102 + 40'), lv('P(Pass)', L2s('chance of passing, no extra information', 'pass chance, extra information illa'), '0.71', '142 ÷ 200', true)],
        cap: ['With no extra information the world is all 200 students: P(Pass) = 142 / 200 = 0.71.', 'Extra information illaatti ulagam = ella 200 students: P(Pass) = 142 / 200 = 0.71.'] },
      { pic: ctab(TB, { dimRow: 'H', hi: ['rH'] }), upto: 2, on: 1, vars: [W('120', L2s('only High-attendance students', 'High-attendance students mattum'), true), lv(L2s('thrown away', 'thookki potadhu'), L2s('outcomes impossible now', 'ippo nadakka mudiyaadha outcomes'), '80 Low', L2s('we know the student is High', 'student High nu theriyum'))],
        cap: ['"Given High": we already know the student has high attendance. The Low row is now impossible: it fades away. The new world has 120 students.', '"Given High": student high attendance nu munnaadiye theriyum. Low row ippo impossible: mangidudhu. Pudhu ulagathula 120 students.'] },
      { pic: ctab(TB, { dimRow: 'H', hi: ['HP', 'rH'] }), upto: 3, on: 2, vars: [W('120', 'High row total'), lv('n(High ∩ Pass)', L2s('passed, inside the new world', 'pudhu ulagathukkulla pass'), '102', L2s('the lit cell', 'light aana cell')), lv('P(Pass | High)', L2s('chance of passing given High', 'High given pass chance'), '0.85', '102 ÷ 120', true)],
        cap: ['Inside the new world, 102 of 120 passed: P(Pass | High) = 102 / 120 = 0.85. Knowing the attendance raised the chance from 0.71 to 0.85.', 'Pudhu ulagathukkulla 120-la 102 pass: P(Pass | High) = 102 / 120 = 0.85. Attendance therinjadhum chance 0.71-la irundhu 0.85-ku yeriduchu.'] },
      { pic: ctab(TB, { dimRow: 'H', hi: ['HP', 'rH'], prob: true }), upto: 4, on: 3, vars: [lv('P(High ∩ Pass)', L2s('joint, out of all 200', 'joint, 200-la'), '0.51', '102 ÷ 200'), lv('P(High)', L2s('size of the new world, as a probability', 'pudhu ulaga size, probability-aa'), '0.60', '120 ÷ 200'), lv('P(Pass | High)', 'joint ÷ P(High)', '0.85', '0.51 ÷ 0.60', true)],
        cap: ['The same with probabilities: divide every cell by 200, then joint ÷ marginal = 0.51 / 0.60 = 0.85. That is the formula P(A | B) = P(A ∩ B) / P(B).', 'Probabilities vechu adhe: ovvoru cell-ayum 200-aal divide, appuram joint ÷ marginal = 0.51 / 0.60 = 0.85. Adhu dhaan P(A | B) = P(A ∩ B) / P(B).'] },
      { pic: ctab(TB, { dimRow: 'L', hi: ['LP', 'rL'] }), upto: 5, on: 4, vars: [W('80', L2s('only Low-attendance students', 'Low-attendance students mattum'), true), lv('n(Low ∩ Pass)', 'passed, inside this world', '40', 'lit cell'), lv('P(Pass | Low)', L2s('chance of passing given Low', 'Low given pass chance'), '0.50', '40 ÷ 80', true)],
        cap: ['"Given Low": keep only the Low row (80). 40 passed: P(Pass | Low) = 0.50, lower than 0.71.', '"Given Low": Low row mattum (80). 40 pass: P(Pass | Low) = 0.50, 0.71-a vida kammi.'] },
      { pic: ctab(TB, { dimCol: 'P', hi: ['HP', 'cP'] }), upto: 6, on: 5, vars: [W('142', L2s('only the students who passed', 'pass aana students mattum'), true), lv('n(High ∩ Pass)', 'High, inside this world', '102', 'lit cell'), lv('P(High | Pass)', L2s('chance of high attendance given Pass', 'Pass given high attendance chance'), '0.7183', '102 ÷ 142', true)],
        cap: ['Turn it around: "given Pass" keeps the Pass column (142). 102 had high attendance: P(High | Pass) = 102 / 142 = 0.7183.', 'Thiruppunga: "given Pass" Pass column-a vechukkum (142). 102 per high attendance: P(High | Pass) = 102 / 142 = 0.7183.'] },
      { pic: ctab(TB, { hi: ['HP'] }), upto: 7, on: 6, vars: [lv('P(Pass | High)', 'world = High row', '0.85', '102 ÷ 120', true), lv('P(High | Pass)', 'world = Pass column', '0.7183', '102 ÷ 142', true), lv('P(Pass)', 'world = everybody', '0.71', '142 ÷ 200')],
        cap: ['Same top number (102), different worlds (120, 142, 200) → different answers. The condition after the bar decides the world.', 'Mela ore number (102), vera vera ulagam (120, 142, 200) → vera vera answers. Bar-ku appuram irukura condition dhaan ulagatha decide pannum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* code trace: cond_prob on six records */
  codetrace(el){
    const code = PY_COND.split('\n').concat([''], PY_ROWS6.split('\n'), ['print(cond_prob(rows, "Pass", "High"))']).map(esc);
    const L = { def: 0, nb0: 1, nab0: 2, loop: 3, ifb: 4, nb: 5, ifa: 6, nab: 7, ret: 8, rows: 10, print: 12 };
    const R6 = [['High', 'Pass'], ['Low', 'Fail'], ['High', 'Pass'], ['High', 'Fail'], ['Low', 'Pass'], ['High', 'Pass']];
    const pic = (cur, seen, nb, nab, out) => `<table class="t mini"><tr><th>#</th><th>att</th><th>res</th><th>${L2s('in world B?', 'B ulagathula?')}</th></tr>${R6.map((r, i) => `<tr style="${i === cur ? 'background:#fff3c4;font-weight:700;' : ''}${i < seen && r[0] !== 'High' ? 'opacity:.35;' : ''}"><td>${i + 1}</td><td>${r[0]}</td><td>${r[1]}</td><td>${i < seen || i === cur ? (r[0] === 'High' ? (r[1] === 'Pass' ? '✔ B, ✔ A' : '✔ B') : L2s('skip', 'skip')) : ''}</td></tr>`).join('')}</table><div style="margin-top:6px"><b>n_b</b> = ${nb} &nbsp; <b>n_ab</b> = ${nab}</div>${out ? `<div class="lhead">Output</div><div class="out">${esc(out)}</div>` : ''}`;
    const vNb = (v, calc, hot) => lv('n_b', L2s('rows with att == b (size of the world B)', 'att == b rows (B ulaga size)'), String(v), calc, hot);
    const vNab = (v, calc, hot) => lv('n_ab', L2s('rows in B that also have res == a', 'B-la res == a-vum irukura rows'), String(v), calc, hot);
    const vRow = (i, hot) => lv('att, res', L2s('the record handled now', 'ippo handle aagura record'), `"${R6[i][0]}", "${R6[i][1]}"`, L2s(`row ${i + 1}`, `row ${i + 1}`), hot);
    const frames = [];
    const F = (on, cur, seen, nb, nab, vars, cap, out) => frames.push({ on, pic: pic(cur, seen, nb, nab, out), vars, cap });
    F([L.rows, L.rows + 1], -1, 0, 0, 0, [lv('rows', L2s('six (attendance, result) records', 'aaru (attendance, result) records'), '6 pairs', L2s('written in the code', 'code-la ezhudhirukku'), true)], ['Six records: 4 High (rows 1, 3, 4, 6) and 2 Low.', 'Aaru records: 4 High (rows 1, 3, 4, 6), 2 Low.']);
    F(L.print, -1, 0, 0, 0, [lv('a', L2s('the event we measure', 'measure pannura event'), '"Pass"', 'argument'), lv('b', L2s('the condition (the new world)', 'condition (pudhu ulagam)'), '"High"', 'argument', true)], ['Call cond_prob(rows, "Pass", "High"): we want P(Pass | High).', 'cond_prob(rows, "Pass", "High") call: P(Pass | High) venum.']);
    F(L.nb0, -1, 0, 0, 0, [vNb(0, L2s('start at 0', '0-la start'), true)], ['n_b will count the rows of the world B.', 'n_b B ulaga rows-a ennum.']);
    F(L.nab0, -1, 0, 0, 0, [vNb(0, ''), vNab(0, L2s('start at 0', '0-la start'), true)], ['n_ab will count the rows inside B that are also A.', 'n_ab B-kulla A-vum aana rows-a ennum.']);
    let nb = 0, nab = 0;
    R6.forEach((r, i) => {
      F(L.loop, i, i, nb, nab, [vRow(i, true), vNb(nb, ''), vNab(nab, '')], [`Row ${i + 1}: att = "${r[0]}", res = "${r[1]}".`, `Row ${i + 1}: att = "${r[0]}", res = "${r[1]}".`]);
      if (r[0] !== 'High'){ F(L.ifb, i, i, nb, nab, [vRow(i), lv('att == b', L2s('is this row in the world B?', 'indha row B ulagathula irukkaa?'), 'False', `"${r[0]}" ≠ "High"`, true)], [`att is "${r[0]}", not "High": this row is outside the world. Skip it; no counter changes.`, `att "${r[0]}", "High" illa: indha row ulagathukku veliya. Skip; endha counter-um maaradhu.`]); return; }
      nb++;
      F([L.ifb, L.nb], i, i, nb, nab, [vRow(i), vNb(nb, `${nb - 1} + 1`, true), vNab(nab, '')], [`att is "High": the row is in the world B, so n_b becomes ${nb}.`, `att "High": row B ulagathula irukku, so n_b = ${nb}.`]);
      if (r[1] === 'Pass'){ nab++; F([L.ifa, L.nab], i, i, nb, nab, [vRow(i), vNb(nb, ''), vNab(nab, `${nab - 1} + 1`, true)], [`res is "Pass": also in A, so n_ab becomes ${nab}.`, `res "Pass": A-layum irukku, so n_ab = ${nab}.`]); }
      else F(L.ifa, i, i, nb, nab, [vRow(i), vNb(nb, ''), vNab(nab, L2s('unchanged', 'maaradhu')), lv('res == a', L2s('is it Pass?', 'Pass-aa?'), 'False', '"Fail"', true)], ['res is "Fail": in B but not in A. n_ab stays the same.', 'res "Fail": B-la irukku, A-la illa. n_ab maaradhu.']);
    });
    F(L.ret, -1, 6, nb, nab, [vNb(nb, L2s('rows 1, 3, 4, 6', 'rows 1, 3, 4, 6')), vNab(nab, L2s('rows 1, 3, 6', 'rows 1, 3, 6')), lv('return', 'n_ab / n_b = P(Pass | High)', f2(nab / nb), `${nab} ÷ ${nb}`, true)], [`Loop finished. return n_ab / n_b = ${nab} / ${nb} = ${f2(nab / nb)}. We divided by n_b (4), not by len(rows) (6): that is "shrink the world to B".`, `Loop mudinjudhu. return n_ab / n_b = ${nab} / ${nb} = ${f2(nab / nb)}. len(rows) (6)-aal illa, n_b (4)-aal divide pannom: adhu dhaan "ulagatha B-ku surukku".`]);
    F(L.print, -1, 6, nb, nab, [lv(L2s('printed', 'print aanadhu'), 'P(Pass | High)', '0.75', '3 ÷ 4', true)], ['Printed 0.75: the same as counting by hand (3 passes among the 4 High rows).', '0.75 print aanadhu: kaila enniyadhu maadhiriye (4 High rows-la 3 pass).'], '0.75');
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Probability (equally likely)', R`P(A) = \frac{|A|}{|S|} = \frac{\text{favourable}}{\text{total}}`, 'Long run: P(A) is the limit of the relative frequency n_A / n.'],
  ['Complement', R`P(A') = 1 - P(A)`, 'Use it for "at least one" questions.'],
  ['Addition rule', R`P(A \cup B) = P(A) + P(B) - P(A \cap B)`, 'Subtract the overlap once; it is 0 for mutually exclusive events.'],
  ['Conditional probability', R`P(A \mid B) = \frac{P(A \cap B)}{P(B)} = \frac{n_{AB}}{n_B}`, 'Shrink the world to B, then measure A inside it.'],
  ['Multiplication rule', R`P(A \cap B) = P(B)\,P(A \mid B)`, 'Independent events: P(A ∩ B) = P(A) P(B), i.e. P(A | B) = P(A).'],
  ['Law of total probability', R`P(A) = \sum_i P(B_i)\,P(A \mid B_i)`, 'B_i do not overlap and cover everything; add every path of the tree.'],
  ['Bayes\' rule (preview)', R`P(B \mid A) = \frac{P(A \mid B)\,P(B)}{P(A)}`, 'Turns the condition around. Details in Unit III, Topics 26–27.'],
  ['Expected value', R`E[X] = \sum_x x\,P(X = x)`, 'Probability-weighted average; class proportions p_i = n_i / n feed entropy and Gini.'],
];
const PH_TG = {
  'Long run: P(A) is the limit of the relative frequency n_A / n.': `Long run: P(A) = relative frequency n_A / n-oda limit.`,
  'Use it for "at least one" questions.': `"Kuraindhadhu onnu" questions-ku idha use pannunga.`,
  'Subtract the overlap once; it is 0 for mutually exclusive events.': `Overlap-a oru thadava kazhinga; mutually exclusive events-ku adhu 0.`,
  'Shrink the world to B, then measure A inside it.': `Ulagatha B-ku surukki, adhukkulla A-va measure pannunga.`,
  'Independent events: P(A ∩ B) = P(A) P(B), i.e. P(A | B) = P(A).': `Independent events: P(A ∩ B) = P(A) P(B), adhaavadhu P(A | B) = P(A).`,
  'B_i do not overlap and cover everything; add every path of the tree.': `B_i overlap aagaadhu, ellathayum cover pannum; tree-oda ovvoru path-ayum add pannunga.`,
  'Turns the condition around. Details in Unit III, Topics 26–27.': `Condition-a thiruppum. Vivaram Unit III, Topics 26–27-la.`,
  'Probability-weighted average; class proportions p_i = n_i / n feed entropy and Gini.': `Probability-aal weight panna average; class proportions p_i = n_i / n entropy, Gini-ku pogum.`,
};

LESSONS.push({
 num: 2, co: '—', k: 'K2', title: 'Probability and conditional probability',
 sub: 'Count, compute and simulate probabilities; read joint, marginal and conditional probabilities from a table; test independence; preview Bayes',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
