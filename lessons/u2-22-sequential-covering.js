/* Topic 22 · Sequential covering (Unit II · Rule-based learning · CO2) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* Placement data (made up, Tamil Nadu college): 12 students, 5 placed (Yes) and 7 not (No).
   The hidden truth is "any 2 of the 3 strengths": CGPA = High, Intern = Yes, Comm = Good. */
const PL_N = ['CGPA', 'Intern', 'Comm'];
const PL_V = { CGPA: ['High', 'Medium', 'Low'], Intern: ['Yes', 'No'], Comm: ['Good', 'Poor'] };
const PL_RAW = [['High','Yes','Good','Yes'],['High','Yes','Poor','Yes'],['High','No','Good','Yes'],['High','No','Poor','No'],
  ['Medium','Yes','Good','Yes'],['Medium','Yes','Poor','No'],['Medium','No','Good','No'],['Medium','No','Poor','No'],
  ['Low','Yes','Good','Yes'],['Low','No','Good','No'],['Low','Yes','Poor','No'],['Low','No','Poor','No']];
const PL = PL_RAW.map((r, i) => ({ id: 'S' + (i + 1), CGPA: r[0], Intern: r[1], Comm: r[2], y: r[3] }));
/* Contact lenses (Cendrowska 1987): 24 patients, classes hard (4), soft (5), none (15) */
const CL_N = ['age', 'spectacle', 'astigmatism', 'tears'];
const CL_V = { age: ['young', 'pre-presbyopic', 'presbyopic'], spectacle: ['myope', 'hypermetrope'], astigmatism: ['no', 'yes'], tears: ['reduced', 'normal'] };
const CL_Y = ['none','soft','none','hard','none','soft','none','hard','none','soft','none','hard','none','soft','none','none','none','none','none','hard','none','soft','none','none'];
const CL = CL_Y.map((y, i) => ({ id: 'P' + (i + 1), age: CL_V.age[Math.floor(i / 8)], spectacle: CL_V.spectacle[Math.floor(i / 4) % 2], astigmatism: CL_V.astigmatism[Math.floor(i / 2) % 2], tears: CL_V.tears[i % 2], y }));

const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const covers = (rule, r) => rule.every(([a, v]) => r[a] === v);
const countP = (rows, target) => rows.filter(r => r.y === target).length;
/* is candidate c (p, t) better than b by PRISM's rule: larger p/t, ties by larger p (exact, with cross products) */
const betterPT = (c, b) => !b || c.p * b.t > b.p * c.t || (c.p * b.t === b.p * c.t && c.p > b.p);
const foil = (p0, n0, p1, n1) => p1 > 0 ? p1 * (Math.log2(p1 / (p1 + n1)) - Math.log2(p0 / (p0 + n0))) : 0;
const lap = (p, t, k = 2) => (p + 1) / (t + k);
/* all candidate conditions for the next step: attributes not in the rule, values present in the covered rows */
const candsOf = (rows, rule, names, V, target, sorted) => {
  const used = rule.map(c => c[0]), out = [];
  names.forEach(a => {
    if (used.includes(a)) return;
    let vs = V[a].filter(v => rows.some(r => r[a] === v));
    if (sorted) vs = vs.slice().sort();
    vs.forEach(v => { const cov = rows.filter(r => r[a] === v); out.push({ a, v, p: countP(cov, target), t: cov.length }); });
  });
  return out;
};
/* grow one rule (greedy, general-to-specific). measure 'pt' (PRISM) or 'foil' */
const learnOne = (rows, target, names, V, measure = 'pt', sorted = false) => {
  const rule = [], steps = [];
  let cov = rows;
  while (cov.some(r => r.y !== target) && rule.length < names.length){
    const p0 = countP(cov, target), n0 = cov.length - p0;
    const cs = candsOf(cov, rule, names, V, target, sorted);
    cs.forEach(c => { c.g = foil(p0, n0, c.p, c.t - c.p); });
    let best = null;
    cs.forEach(c => { if (measure === 'foil' ? (!best || c.g > best.g + 1e-12) : betterPT(c, best)) best = c; });
    steps.push({ cov, cands: cs, best, p0, n0 });
    rule.push([best.a, best.v]);
    cov = cov.filter(r => covers(rule, r));
  }
  return { rule, steps, cov };
};
/* the outer covering loop (PRISM for one class): learn a rule, remove the rows it covers, repeat */
const covering = (rows, target, names, V, measure = 'pt') => {
  let left = rows; const out = [];
  while (left.some(r => r.y === target)){
    const r = learnOne(left, target, names, V, measure);
    const cov = left.filter(x => covers(r.rule, x));
    out.push({ rule: r.rule, steps: r.steps, before: left, covered: cov, p: countP(cov, target), t: cov.length });
    left = left.filter(x => !covers(r.rule, x));
  }
  return out;
};
const PL_RULES = covering(PL, 'Yes', PL_N, PL_V);            // 3 rules: 2/2, 2/2, 1/1
const PL_FOIL = covering(PL, 'Yes', PL_N, PL_V, 'foil');
const CL_HARD = covering(CL, 'hard', CL_N, CL_V);            // 2 rules: 3/3, 1/1
/* beam search for one rule (Mitchell's LEARN-ONE-RULE with width k), scored by (p/t, p) */
const beamSearch = (rows, target, names, k) => {
  let beam = [[]], best = null, scored = 0; const steps = [];
  while (beam.length){
    const seen = new Set(), cs = [];
    beam.forEach(rule => {
      const cov = rows.filter(r => covers(rule, r)), used = rule.map(c => c[0]);
      names.forEach(a => { if (used.includes(a)) return; [...new Set(cov.map(r => r[a]))].sort().forEach(v => {
        const nr = rule.concat([[a, v]]), key = nr.map(c => c.join('=')).sort().join('&');
        if (seen.has(key)) return; seen.add(key); scored++;
        const cc = rows.filter(r => covers(nr, r)); cs.push({ rule: nr, p: countP(cc, target), t: cc.length });
      }); });
    });
    cs.sort((x, y) => (y.p * x.t - x.p * y.t) || (y.p - x.p));
    cs.forEach(c => { if (betterPT(c, best)) best = c; });
    const top = cs.slice(0, k);
    steps.push({ cands: cs, top });
    beam = top.filter(c => c.p < c.t && c.rule.length < names.length).map(c => c.rule);
  }
  return { best, scored, steps };
};
const ruleTxt = (rule, target, html = true) => (html ? '<b>IF</b> ' : 'IF ') + (rule.length ? rule.map(([a, v]) => `${a} = ${v}`).join(html ? ' <b>AND</b> ' : ' AND ') : 'true') + (html ? ' <b>THEN</b> ' : ' THEN ') + target;
const ptTxt = c => `${c.p}/${c.t}`;
const yc = y => `<b style="color:${y === 'Yes' || y === 'hard' ? 'var(--acc)' : y === 'soft' ? 'var(--blue)' : 'var(--red)'}">${y}</b>`;
/* tables */
const plTable = (opt = {}) => `<table class="t mini"><tr><th>${L2s('Student', 'Student')}</th>${PL_N.map(n => `<th>${n}</th>`).join('')}<th>Placed</th></tr>${PL.map(r => {
  const gone = opt.gone && opt.gone[r.id], hi = opt.hi && opt.hi.includes(r.id);
  return `<tr style="${gone ? 'opacity:.35;text-decoration:line-through' : hi ? 'background:#fef3c7' : ''}"><td>${r.id}${gone ? ` <span class="stepinfo">${gone}</span>` : ''}</td>${PL_N.map(n => `<td>${r[n]}</td>`).join('')}<td>${yc(r.y)}</td></tr>`; }).join('')}</table>`;
const clTable = () => `<table class="t mini"><tr><th>#</th><th>age</th><th>spectacle</th><th>astigmatism</th><th>tears</th><th>lens</th></tr>${CL.map(r => `<tr><td>${r.id}</td><td>${r.age}</td><td>${r.spectacle}</td><td>${r.astigmatism}</td><td>${r.tears}</td><td>${yc(r.y)}</td></tr>`).join('')}</table>`;
/* candidate table of one growing step: every condition with p/t (and optionally FOIL / Laplace) */
const candTable = (step, opt = {}) => `<table class="t mini"><tr><th>${L2s('Condition', 'Condition')}</th><th>p</th><th>t</th><th>p/t</th>${opt.lap ? '<th>Laplace</th>' : ''}${opt.foil ? '<th>FOIL gain</th>' : ''}</tr>${step.cands.map(c => {
  const win = c === step.best, fw = opt.foilBest && c === opt.foilBest;
  return `<tr style="${win ? 'background:#dcfce7;font-weight:700' : fw ? 'background:#e0e7ff;font-weight:700' : ''}"><td>${c.a} = ${c.v}</td><td>${c.p}</td><td>${c.t}</td><td>${f3(c.p / c.t)}</td>${opt.lap ? `<td>${f3(lap(c.p, c.t))}</td>` : ''}${opt.foil ? `<td>${f3(c.g)}</td>` : ''}</tr>`; }).join('')}</table>`;
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const ruleCard = (n, rule, target, p, t, extra = '') => `<div class="gcard on" style="min-width:220px"><div class="gt">${L2s('Rule', 'Rule')} ${n}</div><div style="font-family:var(--mono);font-size:.92em">${ruleTxt(rule, target)}</div><div class="gs">${L2s('covers', 'cover pannudhu')} ${t}, ${L2s('correct', 'correct')} ${p} → ${p}/${t}${extra}</div></div>`;

/* Python shared by the examples and tasks (no backslashes inside, so it is safe in a JS template) */
const PY_DATA = `names = ["CGPA", "Intern", "Comm", "class"]
table = [
    "High Yes Good Yes",      # S1
    "High Yes Poor Yes",      # S2
    "High No Good Yes",       # S3
    "High No Poor No",        # S4
    "Medium Yes Good Yes",    # S5
    "Medium Yes Poor No",     # S6
    "Medium No Good No",      # S7
    "Medium No Poor No",      # S8
    "Low Yes Good Yes",       # S9
    "Low No Good No",         # S10
    "Low Yes Poor No",        # S11
    "Low No Poor No",         # S12
]
rows = [dict(zip(names, line.split())) for line in table]
attrs = names[:-1]`;
const PY_COVERS = `def covers(rule, row):
    return all(row[a] == v for a, v in rule)`;
const PY_LEARN = `def learn_one_rule(rows, target, attrs):
    rule = []
    covered = rows
    while len(rule) < len(attrs) and any(r["class"] != target for r in covered):
        best, best_key = None, (-1, -1)
        for a in attrs:
            if a in [c[0] for c in rule]:
                continue
            for v in sorted(set(r[a] for r in covered)):
                t = sum(1 for r in covered if r[a] == v)
                p = sum(1 for r in covered if r[a] == v and r["class"] == target)
                if (p / t, p) > best_key:
                    best, best_key = (a, v), (p / t, p)
        rule.append(best)
        covered = [r for r in covered if covers(rule, r)]
    return rule`;
const PY_SEQ = `def sequential_covering(rows, target, attrs):
    rules = []
    left = rows
    while any(r["class"] == target for r in left):
        rule = learn_one_rule(left, target, attrs)
        rules.append(rule)
        left = [r for r in left if not covers(rule, r)]
    return rules

def show(rule, target):
    return "IF " + " AND ".join(a + " = " + v for a, v in rule) + " THEN " + target

def classify(rules, row, target, default):
    for rule in rules:
        if covers(rule, row):
            return target
    return default`;
const PY_FOIL = `def foil_gain(p0, n0, p1, n1):
    if p1 == 0:
        return 0
    return p1 * (math.log2(p1 / (p1 + n1)) - math.log2(p0 / (p0 + n0)))`;

/* ---------- Real life first: the placement officer's rule cards ---------- */
const STORY_CARDS = PL_RULES.map((r, i) => ruleCard(i + 1, r.rule, 'Placed', r.p, r.t)).join('') + `<div class="gcard" style="min-width:160px"><div class="gt">${L2s('Default', 'Default')}</div><div style="font-family:var(--mono)">ELSE Not placed</div><div class="gs">${L2s('the 7 students left', 'meedhi 7 students')}</div></div>`;
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? The placement officer\'s rule cards', b: `
    <p class="big">A placement officer in a Coimbatore college looks at last year's <b>12 students</b>: <b>5 got placed</b>, 7 did not. Juniors keep asking her "what gets you placed?". She does not want a big tree diagram. She wants a few short <b>IF–THEN cards</b> that she can pin on the notice board.</p>
    <ul class="pts">
      <li>She first writes <b>one</b> card that is <b>always right</b> for some placed students: "IF CGPA = High AND Intern = Yes THEN placed" (2 students, both placed).</li>
      <li>She puts those 2 files <b>aside</b>: they are explained. Then she writes the next card <b>only for the files that are left</b>.</li>
      <li>She repeats until <b>every placed student</b> is explained by some card. Anyone who matches no card: "not placed yet".</li>
    </ul>
    <div style="display:flex;flex-wrap:wrap;gap:10px;margin:10px 0">${STORY_CARDS}</div>
    <div class="remember"><b>This is sequential covering:</b> learn one rule, remove the examples it covers, repeat on the rest. Each card is a <b>rule</b>, the cards in order are a <b>decision list</b>. In this topic you will grow such rules by hand (PRISM, FOIL gain) and in Python.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🏦 <b>Bank loans</b>: rules the officer can explain to the customer and to the RBI auditor</div><div>🩺 <b>Hospital triage</b>: IF fever AND low platelets THEN test for dengue</div><div>💳 <b>Card fraud alerts</b>: IF new device AND night AND large amount THEN block</div><div>📧 <b>Mail filters</b>: IF sender unknown AND "lottery" THEN spam</div></div>`,
  tb: `
    <p class="big">Coimbatore college-la oru placement officer pona varusham <b>12 students</b>-a paakkuraanga: <b>5 per placed</b>, 7 per illa. Juniors "placement kidaikka enna venum?" nu kettutte irukkaanga. Avangalukku periya tree diagram venaam. Notice board-la ottura maadhiri konjam chinna <b>IF–THEN cards</b> venum.</p>
    <ul class="pts">
      <li>Modhalla, sila placed students-ku <b>eppovum correct</b>-aa irukura <b>oru</b> card ezhudhuraanga: "IF CGPA = High AND Intern = Yes THEN placed" (2 students, rendu perum placed).</li>
      <li>Andha 2 files-a <b>orama</b> vechidraanga: avanga explain aagitaanga. Appuram <b>meedhi irukura files-ku mattum</b> adutha card ezhudhuraanga.</li>
      <li><b>Ella placed student</b>-um edho oru card-aala explain aagura varaikkum repeat. Endha card-um match aagaadhavanga: "innum placed illa".</li>
    </ul>
    <div style="display:flex;flex-wrap:wrap;gap:10px;margin:10px 0">${STORY_CARDS}</div>
    <div class="remember"><b>Idhu dhaan sequential covering:</b> oru rule kathukko, adhu cover panra examples-a remove pannu, meedhi-la repeat pannu. Ovvoru card-um oru <b>rule</b>, order-la irukura cards = <b>decision list</b>. Indha topic-la indha maadhiri rules-a kaila-yum (PRISM, FOIL gain) Python-layum valarppeenga.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🏦 <b>Bank loans</b>: customer-kkum RBI auditor-kkum officer explain panna mudiyura rules</div><div>🩺 <b>Hospital triage</b>: IF fever AND platelets kammi THEN dengue test</div><div>💳 <b>Card fraud alerts</b>: IF pudhu device AND raathiri AND periya amount THEN block</div><div>📧 <b>Mail filters</b>: IF theriyaadha sender AND "lottery" THEN spam</div></div>`,
  help: { say: 'Instead of splitting all students at once (a tree), the officer explains one group of placed students with one perfect rule, sets them aside, and repeats on the rest.',
    steps: [['Start: 12 students, 5 placed.', R`p = 5,\ t = 12,\ \tfrac{p}{t} = 0.417`], ['Card 1 covers S1, S2: both placed.', R`\text{CGPA}=\text{High} \wedge \text{Intern}=\text{Yes}:\ \tfrac{2}{2} = 1`], ['Set S1, S2 aside. Left: 10 students, 3 placed.', R`12 - 2 = 10`], ['Card 2 covers S5, S9; card 3 covers S3.', R`\tfrac22,\ \tfrac11`], ['No placed student is left, so she stops. Everyone else: default "not placed".', R`5 = 2 + 2 + 1`]],
    answer: '3 cards + 1 default explain all 12 students with no mistake on this data.',
    tg: { say: 'Ella students-ayum ore nerathula split panradhukku (tree) badhilaa, officer oru group placed students-a oru perfect rule-aal explain panni, orama vechu, meedhi-la repeat pannuraanga.',
      steps: ['Start: 12 students, 5 placed.', 'Card 1 S1, S2-a cover pannudhu: rendu perum placed.', 'S1, S2-a orama vechaa: 10 students, 3 placed meedhi.', 'Card 2 S5, S9-a cover pannudhu; card 3 S3-a.', 'Placed student yaarum meedhi illa, so nirutthuraanga. Matthavanga: default "not placed".'],
      answer: '3 cards + 1 default ella 12 students-ayum indha data-la oru mistake-um illaama explain pannudhu.' } },
  check: { q: 'After writing card 1, which students does the officer look at for card 2?', opts: [['All 12 students again', 'Ella 12 students-um thirumba'], ['Only the 10 students not covered by card 1', 'Card 1 cover pannaadha 10 students mattum'], ['Only the 2 students of card 1', 'Card 1-oda 2 students mattum']], ans: 1,
    why: 'Covered students are already explained, so they are removed ("separate"). The next rule is learnt on what is left ("conquer").', hint: 'Why would she explain S1 and S2 a second time?',
    tg: { q: 'Card 1 ezhudhuna appuram, card 2-ku officer endha students-a paappaanga?', why: 'Cover aanavanga already explain aagitaanga, so remove ("separate"). Adutha rule meedhi irukuravanga mela ("conquer").', hint: 'S1, S2-a yen rendaavadhu thadava explain pannanum?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`R = c_1 \wedge c_2 \wedge \dots`, 'rule = [("CGPA", "High"), ("Intern", "Yes")]', 'a rule is a list of (attribute, value) conditions joined by AND', 'rule = (attribute, value) conditions list, AND-aal serndhadhu'],
  ['#0f766e', R`R \text{ covers } x`, 'all(row[a] == v for a, v in rule)', 'every condition is true for the row', 'row-ku ella condition-um true'],
  ['#d97706', R`t,\ p`, 't = sum(1 for r in covered if r[a] == v)', 'count the covered rows (t) and the covered rows of the target class (p)', 'cover aana rows (t), adhula target class rows (p) count'],
  ['#6d4bc2', R`\arg\max_c \big(\tfrac{p}{t},\ p\big)`, 'if (p / t, p) > best_key:', 'largest accuracy; a tie goes to the larger p (tuple comparison)', 'periya accuracy; tie-na periya p (tuple comparison)'],
  ['#c9403a', R`n = 0 \ \text{(rule is pure)}`, 'while ... any(r["class"] != target for r in covered):', 'keep adding conditions while the rule still covers a negative', 'rule innum negative-a cover pannina condition add pannite iru'],
  ['#2e44b8', R`E \leftarrow E - \text{covered}(R)`, 'left = [r for r in left if not covers(rule, r)]', 'separate: remove the rows the new rule covers', 'separate: pudhu rule cover panra rows-a remove'],
  ['#0f766e', R`\exists\, x \in E: y(x) = \text{target}`, 'while any(r["class"] == target for r in left):', 'outer stop: no positive row is left', 'outer stop: positive row edhuvum meedhi illa'],
  ['#d97706', R`p_1\!\left(\log_2\tfrac{p_1}{t_1} - \log_2\tfrac{p_0}{t_0}\right)`, 'p1 * (math.log2(p1 / (p1 + n1)) - math.log2(p0 / (p0 + n0)))', 'FOIL gain of adding one condition', 'oru condition add panna FOIL gain'],
  ['#6d4bc2', R`\text{first rule that fires}`, 'for rule in rules: if covers(rule, row): return target', 'decision list: try the rules in order, else the default', 'decision list: rules-a order-la try pannu, illaatti default'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every line of the algorithm is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the algorithm with the Python line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, algorithm-oda ovvoru piece-ayum adha pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to turn a covering algorithm into code:</b> a rule is a list of pairs, "covers" is <code>all(...)</code>, "count" is <code>sum(1 for ...)</code>, "best by p/t then p" is a <b>tuple comparison</b>, "repeat until" is a <code>while</code> loop, and "remove covered" is a list comprehension with <code>not covers</code>.', '<b>Covering algorithm-a code-aa maatha:</b> rule = pairs list, "covers" = <code>all(...)</code>, "count" = <code>sum(1 for ...)</code>, "p/t appuram p-aal best" = <b>tuple comparison</b>, "varaikkum repeat" = <code>while</code> loop, "covered remove" = <code>not covers</code>-oda list comprehension.')}</div>`,
  help: { say: 'The two loops of the algorithm become two while loops: the inner one adds conditions to one rule, the outer one adds rules to the list.',
    formula: [[R`(a_1, b_1) > (a_2, b_2) \iff a_1 > a_2 \ \lor\ (a_1 = a_2 \wedge b_1 > b_2)`, L2s('Python compares tuples item by item: this is the PRISM tie-break', 'Python tuples-a item by item compare pannum: idhu dhaan PRISM tie-break')]],
    steps: [['Inner loop (LEARN-ONE-RULE): add the best condition while the rule covers a negative.', R`n > 0 \Rightarrow R \leftarrow R \wedge c^{*}`], ['Best condition by accuracy, ties by p.', R`(1.0, 3) > (1.0, 2)`], ['Outer loop: keep the rule and remove what it covers.', R`E \leftarrow E - \text{covered}(R)`], ['Stop when no positive row is left.', R`p(E) = 0`]],
    answer: 'covers → count p, t → tuple max → inner while (grow) → outer while (cover and remove).',
    tg: { say: 'Algorithm-oda rendu loops rendu while loops aagum: ulla irukuradhu oru rule-ku conditions add pannum, veliya irukuradhu list-ku rules add pannum.',
      steps: ['Inner loop (LEARN-ONE-RULE): rule negative-a cover panra varaikkum best condition add.', 'Best condition accuracy-aal, tie-na p-aal.', 'Outer loop: rule-a vechukko, adhu cover panradha remove pannu.', 'Positive row meedhi illa-na nirutthu.'],
      answer: 'covers → p, t count → tuple max → inner while (grow) → outer while (cover, remove).' } },
  check: { q: 'In Python, which is True?', opts: ['<code>(1.0, 2) > (1.0, 3)</code>', '<code>(1.0, 3) > (1.0, 2)</code>', '<code>(0.75, 3) > (1.0, 2)</code>'], ans: 1,
    why: 'Tuples are compared item by item: the first items are equal (1.0), so the second decides: 3 > 2. This is exactly PRISM\'s tie-break by larger p.', hint: 'Compare the first numbers; only if they are equal look at the second.',
    tg: { q: 'Python-la edhu True?', why: 'Tuples item by item compare aagum: first items equal (1.0), so second decide pannum: 3 > 2. Idhu dhaan PRISM-oda "periya p" tie-break.', hint: 'First numbers compare pannunga; equal-aa irundha mattum second-a paarunga.' } } };

/* ---------- the slides ---------- */
const H1 = CL_HARD[0].steps, H2 = CL_HARD[1].steps, P1 = PL_RULES[0].steps;
const SPEC_TREE = (en) => `<div class="tree"><div class="tnode">IF true THEN Yes <span class="stepinfo">5/12</span></div><div class="tkids">${P1[0].cands.map(c => `<div class="tbranch"><span class="elab">+ ${c.a} = ${c.v}</span>${c === P1[0].best ? `<div class="tree"><div class="tnode" style="box-shadow:0 0 0 4px #fcd34d">${ptTxt(c)} ★</div><div class="tkids">${P1[1].cands.map(d => `<div class="tbranch"><span class="elab">+ ${d.a} = ${d.v}</span><div class="tnode${d === P1[1].best ? ' leaf yes' : ''}">${ptTxt(d)}${d === P1[1].best ? ' ★' : ''}</div></div>`).join('')}</div></div>` : `<div class="tnode" style="opacity:.6">${ptTxt(c)}</div>`}</div>`).join('')}</div></div><p class="stepinfo">${en ? '★ = the condition kept (largest p/t). Faded nodes are never specialised: greedy search follows only one path.' : '★ = vechukonda condition (periya p/t). Mangalaana nodes specialise aagaadhu: greedy search oru path mattum follow pannum.'}</p>`;
const MITCHELL_EN = `<pre class="cb">SEQUENTIAL-COVERING(Target_attribute, Attributes, Examples, Threshold)
  Learned_rules ← { }
  Rule ← LEARN-ONE-RULE(Target_attribute, Attributes, Examples)
  while PERFORMANCE(Rule, Examples) &gt; Threshold do
      Learned_rules ← Learned_rules + Rule
      Examples ← Examples − {examples correctly classified by Rule}
      Rule ← LEARN-ONE-RULE(Target_attribute, Attributes, Examples)
  Learned_rules ← sort Learned_rules by PERFORMANCE over Examples
  return Learned_rules</pre>`;
const PRISM_EN = `<pre class="cb">PRISM (Cendrowska, 1987)
for each class C:
    E ← all training examples
    while E contains examples of class C:
        R ← "IF (empty) THEN C"
        until R is perfect (or no attributes are left):
            for each attribute A not in R, and each value v:
                consider adding the condition A = v to R
            add the A = v with the largest p / t
                (tie: the one with the larger p)
        remove the examples covered by R from E</pre>`;
const PRISM_TG = `<pre class="cb">PRISM (Cendrowska, 1987)
ovvoru class C-kkum:
    E ← ella training examples
    E-la class C examples irukura varaikkum:
        R ← "IF (empty) THEN C"
        R perfect aagura varaikkum (illa attributes mudiyura varaikkum):
            R-la illaadha ovvoru attribute A, ovvoru value v-kkum:
                A = v condition-a R-la add panna enna nu paaru
            periya p / t irukura A = v-a add pannu
                (tie-na: periya p irukuradhu)
        R cover panra examples-a E-la irundhu remove pannu</pre>`;
const DL_EN = `<pre class="cb">1. IF CGPA = High AND Intern = Yes  THEN Yes
2. ELSE IF Comm = Good AND Intern = Yes THEN Yes
3. ELSE IF CGPA = High AND Comm = Good  THEN Yes
4. ELSE No                              (default rule)</pre>`;
const NEW_ROWS = [['N1', 'Medium', 'Yes', 'Good'], ['N2', 'High', 'No', 'Poor'], ['N3', 'Low', 'Yes', 'Good'], ['N4', 'High', 'Yes', 'Poor']];
const firstFire = r => { const o = { CGPA: r[1], Intern: r[2], Comm: r[3] }; const i = PL_RULES.findIndex(x => covers(x.rule, o)); return i; };
const NEW_TABLE = en => `<table class="t mini"><tr><th>${en ? 'New student' : 'Pudhu student'}</th><th>CGPA</th><th>Intern</th><th>Comm</th><th>${en ? 'First rule that fires' : 'Fire aagura first rule'}</th><th>${en ? 'Answer' : 'Answer'}</th></tr>${NEW_ROWS.map(r => { const i = firstFire(r); return `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${i < 0 ? (en ? 'none → default' : 'edhuvum illa → default') : 'rule ' + (i + 1)}</td><td>${yc(i < 0 ? 'No' : 'Yes')}</td></tr>`; }).join('')}</table>`;
const CMP_TABLE = en => `<table class="t"><tr><th></th><th>${en ? 'Sequential covering (rules)' : 'Sequential covering (rules)'}</th><th>${en ? 'Decision tree (ID3, C4.5)' : 'Decision tree (ID3, C4.5)'}</th></tr>
  <tr><td><b>${en ? 'Strategy' : 'Strategy'}</b></td><td><b>separate-and-conquer</b>: ${en ? 'explain some positives, remove them, repeat' : 'konjam positives-a explain pannu, remove pannu, repeat'}</td><td><b>divide-and-conquer</b>: ${en ? 'split <b>all</b> rows by one attribute, recurse in every branch' : '<b>ella</b> rows-ayum oru attribute-aal split, ovvoru branch-layum recurse'}</td></tr>
  <tr><td><b>${en ? 'One step chooses' : 'Oru step choose pannuradhu'}</b></td><td>${en ? 'one condition A = v (one branch only)' : 'oru condition A = v (oru branch mattum)'}</td><td>${en ? 'one attribute with <b>all</b> its values' : 'oru attribute, adhoda <b>ella</b> values-um'}</td></tr>
  <tr><td><b>${en ? 'Output' : 'Output'}</b></td><td>${en ? 'a list of IF–THEN rules (may overlap)' : 'IF–THEN rules list (overlap aagalaam)'}</td><td>${en ? 'a tree; leaves never overlap' : 'tree; leaves overlap aagaadhu'}</td></tr>
  <tr><td><b>${en ? 'Our placement data' : 'Namma placement data'}</b></td><td>${en ? '3 rules + default (6 conditions)' : '3 rules + default (6 conditions)'}</td><td>${en ? '8 leaves, depth 3; the Comm and CGPA tests are <b>repeated</b> in two branches' : '8 leaves, depth 3; Comm, CGPA tests rendu branches-la <b>thirumba</b> varudhu'}</td></tr>
  <tr><td><b>${en ? 'Speed' : 'Speed'}</b></td><td>${en ? 'slower: the data is scanned again for every rule and every condition' : 'slow: ovvoru rule, ovvoru condition-kkum data thirumba scan'}</td><td>${en ? 'faster: every example goes down one branch per level' : 'fast: ovvoru level-layum example oru branch-la mattum pogum'}</td></tr>
  <tr><td><b>${en ? 'Good for' : 'Edhukku nalladhu'}</b></td><td>${en ? 'disjunctive concepts ("any 2 of 3"), one interesting class, readable rules' : 'disjunctive concepts ("3-la edhavadhu 2"), oru mukkiya class, padikka easy rules'}</td><td>${en ? 'many classes at once, numeric splits, very large data' : 'pala classes ore nerathula, numeric splits, romba periya data'}</td></tr></table>`;
const PRUNE = [{ c: 'Salary = High', tr: [30, 10], va: [14, 6] }, { c: 'Job = Govt', tr: [24, 3], va: [12, 2] }, { c: 'Age = 30–40', tr: [18, 1], va: [8, 2] }, { c: 'City = Chennai', tr: [12, 0], va: [5, 2] }];
const pm = ([p, n]) => (p - n) / (p + n), acc = ([p, n]) => p / (p + n);
const PRUNE_TABLE = en => `<table class="t mini"><tr><th>${en ? 'Rule keeps' : 'Rule-la irukuradhu'}</th><th>${en ? 'train p / n' : 'train p / n'}</th><th>${en ? 'train acc' : 'train acc'}</th><th>${en ? 'validation p / n' : 'validation p / n'}</th><th>${en ? 'validation acc' : 'validation acc'}</th><th>(p − n)/(p + n)</th></tr>${PRUNE.map((s, i) => `<tr style="${i === 1 ? 'background:#dcfce7;font-weight:700' : ''}"><td>${PRUNE.slice(0, i + 1).map(x => x.c).join(' ∧ ')}</td><td>${s.tr[0]} / ${s.tr[1]}</td><td>${f3(acc(s.tr))}</td><td>${s.va[0]} / ${s.va[1]}</td><td>${f3(acc(s.va))}</td><td>${f3(pm(s.va))}</td></tr>`).join('')}</table>`;
const MIST = en => `<table class="t"><tr><th>${en ? 'You write / do' : 'Neenga pannuradhu'}</th><th>${en ? 'What goes wrong' : 'Enna thappu aagum'}</th><th>Fix</th></tr>
  <tr><td>${en ? 'Count p and t on <b>all</b> rows at step 2' : 'Step 2-la p, t-a <b>ella</b> rows-layum count'}</td><td>${en ? 'Wrong p/t: step 2 must use only the rows the rule-so-far covers (e.g. the 12 astigmatic patients).' : 'p/t thappu: step 2 ippo varaikkum rule cover panra rows-la mattum (e.g. 12 astigmatic patients).'}</td><td><code>covered = [r for r in covered if covers(rule, r)]</code></td></tr>
  <tr><td>${en ? 'Choose by p (or by t) alone' : 'p (illa t) mattum vechu choose'}</td><td>${en ? 'Picks big but impure rules (tears = normal 4/12 → many lens-free patients).' : 'Periya aana impure rules (tears = normal 4/12).'}</td><td>${en ? 'Use p/t; break ties with p' : 'p/t use pannunga; tie-ku p'}</td></tr>
  <tr><td>${en ? 'Forget the tie-break' : 'Tie-break marandhudradhu'}</td><td>${en ? 'young 2/2 chosen over myope 3/3: a rule that explains fewer patients.' : 'myope 3/3-a vida young 2/2: kammi patients-a explain panra rule.'}</td><td><code>(p / t, p) &gt; best_key</code></td></tr>
  <tr><td>${en ? 'Do not remove the covered rows' : 'Covered rows-a remove pannaadhadhu'}</td><td>${en ? 'The same rule is learnt again and again: an <b>infinite loop</b>.' : 'Adhe rule thirumba thirumba: <b>infinite loop</b>.'}</td><td><code>left = [r for r in left if not covers(rule, r)]</code></td></tr>
  <tr><td>${en ? 'Use an attribute twice in one rule' : 'Oru rule-la oru attribute rendu thadava'}</td><td>${en ? 'CGPA = High ∧ CGPA = Low covers nothing (t = 0, division by zero).' : 'CGPA = High ∧ CGPA = Low edhaiyum cover pannaadhu (t = 0, division by zero).'}</td><td>${en ? 'Skip attributes already in the rule' : 'Rule-la irukura attributes skip'}</td></tr>
  <tr><td>${en ? 'FOIL gain with p<sub>1</sub> = 0' : 'p<sub>1</sub> = 0-oda FOIL gain'}</td><td><code>math.log2(0)</code>: ValueError</td><td>${en ? 'Return 0 when p1 == 0' : 'p1 == 0-na 0 return'}</td></tr>
  <tr><td>${en ? 'Read a decision list in any order' : 'Decision list-a endha order-layum padikkradhu'}</td><td>${en ? 'Later rules were learnt only on rows the earlier rules missed; out of order they misfire.' : 'Pinnaadi rules munnaadi rules miss panna rows-la mattum kathukittadhu; order maarinaa thappa fire aagum.'}</td><td>${en ? 'First rule that fires wins; else default' : 'Fire aagura first rule; illaatti default'}</td></tr>
  <tr><td>${en ? 'Trust a 1/1 rule' : '1/1 rule-a nambradhu'}</td><td>${en ? '100% on one row is luck: overfitting.' : 'Oru row-la 100% = luck: overfitting.'}</td><td>${en ? 'Laplace, FOIL, pruning on a validation set' : 'Laplace, FOIL, validation set-la pruning'}</td></tr></table>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'The problem', t: 'Learning a set of rules, one rule at a time', b: `
    <p class="big">Topic 20 showed what a <b>rule</b> is and how to score it (coverage, accuracy, Laplace). Topic 21 (OneR) used <b>one</b> attribute. Now we learn a whole <b>set of rules</b>, each with as many conditions as it needs.</p>
    ${plTable()}
    <p style="margin:12px 0 4px"><b>Words we use in this topic</b> (each one is explained again before we use it):</p>
    <div class="glossary">
      <div><b>Sequential covering</b>Learn one rule, remove the examples it covers, repeat on the rest.</div>
      <div><b>Separate-and-conquer</b>Another name for it: "separate" the covered examples, "conquer" the rest.</div>
      <div><b>Condition</b>One test <i>attribute = value</i>, e.g. CGPA = High. A rule joins conditions with AND.</div>
      <div><b>Covers</b>A rule covers a row when every condition is true for that row.</div>
      <div><b>p, n, t</b>Covered rows of the target class (p), of other classes (n), and all covered rows t = p + n.</div>
      <div><b>Accuracy p/t</b>The share of covered rows the rule gets right (PRISM's measure).</div>
      <div><b>General-to-specific</b>Start with the empty rule (covers everything) and add conditions.</div>
      <div><b>PRISM</b>Cendrowska's covering algorithm: add the condition with the largest p/t.</div>
      <div><b>FOIL gain</b>A better measure: rewards accuracy <b>and</b> keeping many positives.</div>
      <div><b>Beam search</b>Keep the best k partial rules at each step instead of only one.</div>
      <div><b>Decision list</b>Rules used in order: the first rule that fires gives the answer.</div>
      <div><b>Pruning</b>Removing conditions that only fit the training data, checked on a validation set.</div>
    </div>
    <div class="remember"><b>Our goal:</b> grow rules by hand with PRISM (every candidate p/t), compare with FOIL gain and beam search, build a decision list, prune it, and write the whole algorithm in Python.</div>`,
    tb: `
    <p class="big">Topic 20-la <b>rule</b> na enna, adha epdi score panradhu (coverage, accuracy, Laplace) nu paathom. Topic 21 (OneR) <b>oru</b> attribute mattum use pannudhu. Ippo mottha <b>rules set</b>-a kathukrom, ovvoru rule-kkum evlo conditions venumo avlo.</p>
    ${plTable()}
    <p style="margin:12px 0 4px"><b>Indha topic-la use panra words</b> (use panradhukku munnaadi ovvonnaiyum thirumba explain pannuvom):</p>
    <div class="glossary">
      <div><b>Sequential covering</b>Oru rule kathukko, adhu cover panra examples-a remove pannu, meedhi-la repeat.</div>
      <div><b>Separate-and-conquer</b>Adhukku innoru peru: cover aanadha "separate" pannu, meedhiya "conquer" pannu.</div>
      <div><b>Condition</b>Oru test <i>attribute = value</i>, e.g. CGPA = High. Rule conditions-a AND-aal serkkum.</div>
      <div><b>Covers</b>Oru row-ku ella condition-um true-na rule andha row-a cover pannudhu.</div>
      <div><b>p, n, t</b>Cover aana rows-la target class (p), matha classes (n), mottham t = p + n.</div>
      <div><b>Accuracy p/t</b>Cover aana rows-la rule correct-aa sollura pangu (PRISM measure).</div>
      <div><b>General-to-specific</b>Empty rule-la (ellathaiyum cover pannum) start panni conditions add pannradhu.</div>
      <div><b>PRISM</b>Cendrowska-oda covering algorithm: periya p/t condition-a add pannum.</div>
      <div><b>FOIL gain</b>Innum nalla measure: accuracy-kkum, niraiya positives-a vechukkuradhukkum reward.</div>
      <div><b>Beam search</b>Ovvoru step-layum oru rule mattum illaama best k partial rules-a vechukkum.</div>
      <div><b>Decision list</b>Order-la use panra rules: fire aagura first rule answer kudukkum.</div>
      <div><b>Pruning</b>Training data-ku mattum fit aagura conditions-a remove pannradhu, validation set-la check panni.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> PRISM-aal kaila rules valarkkanum (ovvoru candidate p/t-um), FOIL gain, beam search-oda compare pannanum, decision list kattanum, prune pannanum, mottha algorithm-ayum Python-la ezhudhanum.</div>`,
    help: { say: 'A rule-set learner must decide two things: which conditions go into one rule (inner loop) and when to stop adding rules (outer loop). Sequential covering answers both.',
      words: [['Rule', L2s('IF condition AND condition … THEN class', 'IF condition AND condition … THEN class')], ['Positive example', L2s('a row of the class we are writing rules for (here Placed = Yes)', 'naama rules ezhudhura class-oda row (inga Placed = Yes)')], ['Negative example', L2s('a row of any other class', 'matha class row')]],
      steps: [['Count the classes.', R`p = 5 \ (\text{Yes}),\quad n = 7 \ (\text{No}),\quad t = 12`], ['The empty rule "IF true THEN Yes" covers everything.', R`\tfrac{p}{t} = \tfrac{5}{12} = 0.417`], ['A condition makes the rule cover fewer rows, hopefully purer.', R`\text{CGPA} = \text{High}:\ \tfrac34 = 0.75`], ['Two conditions: pure.', R`\text{High} \wedge \text{Intern} = \text{Yes}:\ \tfrac22 = 1`]],
      answer: 'Adding conditions moves a rule from general (5/12) to specific and pure (2/2). Covering then repeats on the uncovered rows.',
      tg: { say: 'Rule-set learner rendu vishayam decide pannanum: oru rule-la endha conditions (inner loop), eppo rules add panradha nirutthanum (outer loop). Sequential covering rendukkum answer.',
        steps: ['Classes count pannunga.', '"IF true THEN Yes" empty rule ellathaiyum cover pannum.', 'Oru condition rule-a kammi rows cover panna vekkum, pure aagalaam.', 'Rendu conditions: pure.'],
        answer: 'Conditions add panna rule general (5/12)-la irundhu specific, pure (2/2)-ku pogum. Appuram covering uncovered rows-la repeat.' } } },

  { k: 'New word', t: 'Separate-and-conquer: grow one rule, remove what it covers', b: `
    ${wordBox('Sequential covering (separate-and-conquer)', 'Explain the positives <b>one group at a time</b>: write one rule that is right for some of them, set those rows aside, and write the next rule for the rows that are left.', `${T(R`\text{Rules} = [\,R_1, R_2, \dots\,]`)} where ${T(R`R_{i}`)} is learnt on ${T(R`E_i = E - \text{covered}(R_1) - \dots - \text{covered}(R_{i-1})`)}. Stop when ${T(R`E_i`)} has no positive row.`, 'Rule learners such as PRISM, CN2, RIPPER and FOIL all use this outer loop. They differ in how they grow one rule (the inner loop) and how they prune it.', { plain: 'Positives-a <b>oru group oru group-aa</b> explain pannu: sila per-ku correct-aana oru rule ezhudhu, andha rows-a orama vechu, meedhi rows-ku adutha rule ezhudhu.', ml: 'PRISM, CN2, RIPPER, FOIL ellam indha outer loop-a dhaan use pannum. Oru rule-a epdi valarkkuradhu (inner loop), epdi prune panradhu nu dhaan vidhyaasam.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Picture:</b> the 12 students; yellow = rows the growing rule covers, struck out = rows already removed. <b>Left:</b> the algorithm, current line lit. <b>Right:</b> every number, what it means and where it comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Picture:</b> 12 students; manjal = valarra rule cover panra rows, adichu-vitta rows = already remove aanadhu. <b>Left:</b> algorithm, ippo run aagura line light. <b>Right:</b> ovvoru number-um enna, enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="covering"></div>`,
    help: { say: 'The outer loop never splits the whole data. It only removes the rows that the newest rule covers, and learns the next rule on the rest.',
      words: [['Separate', L2s('take the covered rows out of the training set', 'cover aana rows-a training set-la irundhu veliya edu')], ['Conquer', L2s('learn the next rule on the remaining rows', 'meedhi rows-la adutha rule kathukko')]],
      steps: [['Rule 1 is learnt on all 12 rows and covers S1, S2.', R`R_1 = \text{High} \wedge \text{Intern=Yes}:\ \tfrac22`], ['Remove them.', R`|E_2| = 12 - 2 = 10,\ \ p = 3`], ['Rule 2 is learnt on the 10 rows and covers S5, S9.', R`R_2 = \text{Good} \wedge \text{Intern=Yes}:\ \tfrac22`], ['Remove them.', R`|E_3| = 10 - 2 = 8,\ \ p = 1`], ['Rule 3 covers S3; no positive is left.', R`R_3 = \text{High} \wedge \text{Good}:\ \tfrac11,\ \ |E_4| = 7,\ p = 0`]],
      answer: 'Three rules cover all 5 placed students: 2 + 2 + 1 = 5. The 7 rows left are all No: default rule "ELSE No".',
      tg: { say: 'Outer loop mottha data-va split pannaadhu. Pudhu rule cover panra rows-a mattum remove panni, meedhi-la adutha rule kathukkum.',
        steps: ['Rule 1 ella 12 rows-la kathukittu S1, S2-a cover pannudhu.', 'Avangala remove pannunga.', 'Rule 2 10 rows-la kathukittu S5, S9-a cover pannudhu.', 'Avangala remove pannunga.', 'Rule 3 S3-a cover pannudhu; positive edhuvum meedhi illa.'],
        answer: 'Moonu rules 5 placed students-ayum cover pannudhu: 2 + 2 + 1 = 5. Meedhi 7 rows ellam No: default rule "ELSE No".' } },
    check: { q: 'Rule 2 is grown on how many rows of the placement data?', opts: ['12', '10', '5'], ans: 1,
      why: 'Rule 1 covered S1 and S2, and they were removed: 12 − 2 = 10 rows (3 of them placed).', hint: 'Separate first: which rows did rule 1 take away?',
      tg: { q: 'Placement data-la rule 2 evlo rows mela valarkkapadudhu?', why: 'Rule 1 S1, S2-a cover pannuchu, avanga remove aanaanga: 12 − 2 = 10 rows (adhula 3 placed).', hint: 'Modhalla separate: rule 1 endha rows-a eduthuchu?' } } },

  { k: 'Step 1 of the theory', t: 'Mitchell\'s SEQUENTIAL-COVERING and when it stops', b: `
    ${MITCHELL_EN}
    <table class="t"><tr><th>Line</th><th>What it does</th></tr>
      <tr><td>LEARN-ONE-RULE</td><td>The <b>inner loop</b>: grows one rule with high accuracy; it may cover only a few examples.</td></tr>
      <tr><td>while PERFORMANCE &gt; Threshold</td><td>Keep a rule only if it is good enough; a weak rule ends the learning.</td></tr>
      <tr><td>Examples ← Examples − …</td><td><b>Separate</b>: the examples this rule handles are taken out.</td></tr>
      <tr><td>sort</td><td>Mitchell sorts the rules so the most accurate is tried first (a decision list).</td></tr></table>
    <p style="margin:10px 0 4px"><b>Stopping criteria</b></p>
    <table class="t"><tr><th>Loop</th><th>Stop when …</th></tr>
      <tr><td><b>Outer</b> (add rules)</td><td>no positive example is left · the new rule's performance is below the threshold · (RIPPER) the rule set's description length grows too much (MDL)</td></tr>
      <tr><td><b>Inner</b> (add conditions)</td><td>the rule is pure (n = 0) · no attribute is left · no condition improves the measure · the rule would cover fewer than a minimum number of rows</td></tr></table>`,
    tb: `
    ${MITCHELL_EN}
    <table class="t"><tr><th>Line</th><th>Enna pannudhu</th></tr>
      <tr><td>LEARN-ONE-RULE</td><td><b>Inner loop</b>: high accuracy irukura oru rule valarkkum; adhu konjam examples-a mattum cover pannalaam.</td></tr>
      <tr><td>while PERFORMANCE &gt; Threshold</td><td>Rule nalla irundhaa mattum vechukko; weak rule vandhaa learning mudiyum.</td></tr>
      <tr><td>Examples ← Examples − …</td><td><b>Separate</b>: indha rule handle panra examples veliya edukkapadum.</td></tr>
      <tr><td>sort</td><td>Mitchell rules-a sort pannuvaar, romba accurate rule modhalla try aagum (decision list).</td></tr></table>
    <p style="margin:10px 0 4px"><b>Stopping criteria (eppo nirutthanum)</b></p>
    <table class="t"><tr><th>Loop</th><th>Eppo nikkum …</th></tr>
      <tr><td><b>Outer</b> (rules add)</td><td>positive example meedhi illa · pudhu rule performance threshold-ku keezha · (RIPPER) rule set description length romba yerudhu (MDL)</td></tr>
      <tr><td><b>Inner</b> (conditions add)</td><td>rule pure (n = 0) · attribute meedhi illa · endha condition-um measure-a improve pannala · rule minimum rows-ku kammi-aa cover pannum</td></tr></table>`,
    help: { say: 'Sequential covering is a loop around LEARN-ONE-RULE. Each learnt rule is kept if it is good enough, the examples it handles are removed, and the loop runs again.',
      words: [['Threshold', L2s('the smallest performance a rule must have to be kept', 'oru rule vechukka venum na minimum performance')], ['PERFORMANCE', L2s('the score of a rule, e.g. accuracy p/t, Laplace or −entropy', 'rule score, e.g. accuracy p/t, Laplace, −entropy')]],
      formula: [[R`E_{i+1} = E_i - \{x \in E_i : R_i \text{ covers } x\}`, L2s('the separate step', 'separate step')]],
      steps: [['Placement data, threshold = 0.5 accuracy. Rule 1:', R`\tfrac22 = 1 > 0.5 \ \checkmark`], ['Remove covered rows.', R`|E_2| = 10`], ['Rule 2 and rule 3 are also perfect.', R`\tfrac22,\ \tfrac11`], ['Outer stop: no positive is left.', R`p(E_4) = 0`]],
      answer: 'The loop learns 3 rules and stops because no placed student is left uncovered.',
      tg: { say: 'Sequential covering = LEARN-ONE-RULE-a suththi oru loop. Kathukitta rule nalla irundhaa vechukkum, adhu handle panra examples remove aagum, loop thirumba odum.',
        steps: ['Placement data, threshold = 0.5 accuracy. Rule 1:', 'Covered rows remove.', 'Rule 2, rule 3-um perfect.', 'Outer stop: positive meedhi illa.'],
        answer: 'Loop 3 rules kathukittu, cover aagaadha placed student yaarum illaadhadhaala nikkudhu.' } },
    check: { q: 'What would happen if the line "Examples ← Examples − …" were deleted?', opts: [['The rules would be more accurate', 'Rules innum accurate aagum'], ['LEARN-ONE-RULE would find the same rule again and again', 'LEARN-ONE-RULE adhe rule-a thirumba thirumba kandupidikkum'], ['The loop would stop after one rule', 'Oru rule-oda loop nikkum']], ans: 1,
      why: 'The data would not change, so the greedy search would make exactly the same choices: the same rule forever (an infinite loop).', hint: 'If the input of a deterministic function does not change, can its output change?',
      tg: { q: '"Examples ← Examples − …" line-a delete pannaa enna aagum?', why: 'Data maaraadhu, so greedy search adhe choices pannum: adhe rule eppovum (infinite loop).', hint: 'Oru function-oda input maaralaina, output maarumaa?' } } },

  { k: 'Step 2 of the theory', t: 'LEARN-ONE-RULE: a general-to-specific greedy search', b: `
    <p class="big">Start from the most <b>general</b> rule, "IF true THEN Yes" (it covers all 12 rows, 5/12 right). At each step, try every condition you could add and keep the one that <b>improves the rule the most</b>. Stop when the rule is pure.</p>
    <div style="overflow-x:auto">${SPEC_TREE(true)}</div>
    <div class="fbox">${tex(R`R_0 = \varnothing \ \to\ R_1 = R_0 \wedge c_1^{*} \ \to\ R_2 = R_1 \wedge c_2^{*} \ \to \dots \qquad c^{*} = \arg\max_{c} \text{Perf}(R \wedge c)`)}</div>
    <div class="remember"><b>Greedy</b> = once a condition is added it is never taken back. Mitchell's LEARN-ONE-RULE uses a <b>beam</b> of k rules and PERFORMANCE = −entropy of the covered rows; PRISM uses k = 1 and p/t. The idea is the same: <b>specialise</b> step by step.</div>`,
    tb: `
    <p class="big">Romba <b>general</b> rule-la start pannunga: "IF true THEN Yes" (12 rows-um cover, 5/12 correct). Ovvoru step-layum add panna mudiyura ovvoru condition-ayum try panni, rule-a <b>romba improve pannuradha</b> vechukonga. Rule pure aanaa nirutthunga.</p>
    <div style="overflow-x:auto">${SPEC_TREE(false)}</div>
    <div class="fbox">${tex(R`R_0 = \varnothing \ \to\ R_1 = R_0 \wedge c_1^{*} \ \to\ R_2 = R_1 \wedge c_2^{*} \ \to \dots \qquad c^{*} = \arg\max_{c} \text{Perf}(R \wedge c)`)}</div>
    <div class="remember"><b>Greedy</b> = oru condition add aanaa thirumba edukkave maattom. Mitchell-oda LEARN-ONE-RULE k rules <b>beam</b>-um, PERFORMANCE = covered rows-oda −entropy-um use pannum; PRISM k = 1, p/t. Idea ore maadhiri: step by step <b>specialise</b>.</div>`,
    help: { say: 'Every added condition makes the rule more specific: it covers fewer rows, and we choose the condition that leaves the purest set.',
      words: [['General', L2s('covers many rows (few conditions)', 'niraiya rows cover (kammi conditions)')], ['Specific', L2s('covers few rows (many conditions)', 'kammi rows cover (niraiya conditions)')], ['Specialise', L2s('add one condition to a rule', 'rule-la oru condition add')]],
      steps: [['Empty rule.', R`\tfrac{5}{12} = 0.417`], ['Step 1 candidates (best three).', R`\text{High } \tfrac34 = 0.75,\ \ \text{Intern=Yes } \tfrac46 = 0.667,\ \ \text{Good } \tfrac46 = 0.667`], ['Keep CGPA = High. Step 2 only looks at the 4 High rows.', R`\text{Intern=Yes } \tfrac22,\ \text{No } \tfrac12,\ \text{Good } \tfrac22,\ \text{Poor } \tfrac12`], ['Tie between Intern = Yes and Comm = Good (both 2/2): equal p, so take the first.', R`R = \text{High} \wedge \text{Intern=Yes},\ \tfrac22`], ['Inner stop: pure.', R`n = 0`]],
      answer: 'LEARN-ONE-RULE returns IF CGPA = High AND Intern = Yes THEN Yes (2/2).',
      tg: { say: 'Add aagura ovvoru condition-um rule-a specific aakkum: kammi rows cover pannum; romba pure set-a vidura condition-a choose pannrom.',
        steps: ['Empty rule.', 'Step 1 candidates (best moonu).', 'CGPA = High vechukonga. Step 2 4 High rows-a mattum paakkum.', 'Intern = Yes, Comm = Good tie (rendum 2/2): p equal, so first-a edunga.', 'Inner stop: pure.'],
        answer: 'LEARN-ONE-RULE IF CGPA = High AND Intern = Yes THEN Yes (2/2) return pannum.' } },
    check: { q: 'At step 2 of this rule, p/t is counted on which rows?', opts: [['All 12 students', 'Ella 12 students'], ['Only the 4 students with CGPA = High', 'CGPA = High irukura 4 students mattum'], ['Only the 5 placed students', '5 placed students mattum']], ans: 1,
      why: 'The rule already says CGPA = High, so only those 4 rows are covered; a new condition can only shrink that set.', hint: 'Which rows does "IF CGPA = High AND …" still cover?',
      tg: { q: 'Indha rule-oda step 2-la p/t endha rows-la count pannuvom?', why: 'Rule already CGPA = High nu solludhu, so andha 4 rows mattum cover; pudhu condition adha innum chinnadha dhaan aakkum.', hint: '"IF CGPA = High AND …" innum endha rows-a cover pannum?' } } },

  { k: 'Step 3 of the theory', t: 'PRISM (Cendrowska): accuracy p/t, ties broken by larger p', b: `
    ${PRISM_EN}
    <div class="fbox">${tex(R`\text{choose } A = v \text{ that maximises } \frac{p}{t};\quad \text{if two are equal, the larger } p`)}</div>
    <table class="t"><tr><th>Symbol</th><th>Meaning (for the rule with the new condition)</th></tr>
      <tr><td>t</td><td>rows covered (still in E)</td></tr><tr><td>p</td><td>covered rows of class C (correct)</td></tr><tr><td>p/t</td><td>accuracy of the new rule</td></tr></table>
    <div class="remember"><b>Why break ties by p?</b> Two perfect rules 2/2 and 3/3 are both 100% accurate, but 3/3 explains more examples, so fewer rules are needed later. <b>Note:</b> PRISM learns rules for every class separately and grows each rule until it is <b>perfect</b>, so it fits noise easily (we fix that with pruning later).</div>`,
    tb: `
    ${PRISM_TG}
    <div class="fbox">${tex(R`\text{choose } A = v \text{ that maximises } \frac{p}{t};\quad \text{if two are equal, the larger } p`)}</div>
    <table class="t"><tr><th>Symbol</th><th>Artham (pudhu condition-oda rule-ku)</th></tr>
      <tr><td>t</td><td>cover aagura rows (innum E-la irukuradhu)</td></tr><tr><td>p</td><td>cover aagura class C rows (correct)</td></tr><tr><td>p/t</td><td>pudhu rule-oda accuracy</td></tr></table>
    <div class="remember"><b>Tie-ku yen p?</b> Rendu perfect rules 2/2, 3/3 rendum 100% accurate, aana 3/3 adhiga examples-a explain pannudhu, so appuram kammi rules podhum. <b>Note:</b> PRISM ovvoru class-kkum thaniya rules kathukkum, ovvoru rule-ayum <b>perfect</b> aagura varaikkum valarkkum, so noise-ku easy-aa fit aagum (appuram pruning-aal sari pannuvom).</div>`,
    help: { say: 'PRISM is sequential covering with one simple measure: the accuracy p/t of the rule after adding the condition. Ties go to the condition with more correct rows.',
      formula: [[R`\text{acc}(R \wedge c) = \frac{p_c}{t_c}`, L2s('accuracy of the rule with condition c added', 'c add panna rule-oda accuracy')]],
      symbols: [[T('t'), L2s('rows covered by the new rule', 'pudhu rule cover panra rows'), '4 (High)'], [T('p'), L2s('covered rows of the target class', 'cover aana target class rows'), '3'], [T(R`p/t`), L2s('accuracy', 'accuracy'), '0.75']],
      steps: [['Two candidates are perfect: young 2/2 and myope 3/3 (contact lenses, step 3).', R`\tfrac22 = \tfrac33 = 1`], ['Accuracy ties, so compare p.', R`3 > 2`], ['PRISM adds spectacle = myope.', R`(1, 3) > (1, 2)`]],
      answer: 'Largest p/t; on a tie, largest p. That is the whole selection rule of PRISM.',
      tg: { say: 'PRISM = oru simple measure-oda sequential covering: condition add panna appuram rule-oda accuracy p/t. Tie-na adhiga correct rows irukura condition.',
        steps: ['Rendu candidates perfect: young 2/2, myope 3/3 (contact lenses, step 3).', 'Accuracy tie, so p compare pannunga.', 'PRISM spectacle = myope add pannum.'],
        answer: 'Periya p/t; tie-na periya p. PRISM-oda mottha selection rule idhu dhaan.' } } },

  { k: 'Worked example', t: 'PRISM by hand on the contact-lens data: step 1', b: `
    <p>Cendrowska's 24 patients: which lens (<b>hard</b>, soft, none)? We learn rules for class <b>hard</b> (4 patients: P4, P8, P12, P20).</p>
    <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start"><div style="max-height:360px;overflow:auto">${clTable()}</div>
    <div><p><b>Step 1</b>: rule "IF ? THEN hard" on all 24 rows. Every possible condition:</p>${candTable(H1[0])}</div></div>
    <div class="remember">Two conditions tie at <b>4/12 = 0.333</b> with the same p = 4 (astigmatism = yes and tears = normal). With a full tie we take the <b>first</b> one in the attribute order: <b>astigmatism = yes</b>. Rule so far: IF astigmatism = yes THEN hard (covers 12, right on 4).</div>`,
    tb: `
    <p>Cendrowska-oda 24 patients: endha lens (<b>hard</b>, soft, none)? Class <b>hard</b>-ku rules kathukrom (4 patients: P4, P8, P12, P20).</p>
    <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start"><div style="max-height:360px;overflow:auto">${clTable()}</div>
    <div><p><b>Step 1</b>: ella 24 rows-la "IF ? THEN hard" rule. Mudinja ovvoru condition-um:</p>${candTable(H1[0])}</div></div>
    <div class="remember">Rendu conditions <b>4/12 = 0.333</b>-la, adhe p = 4-oda tie (astigmatism = yes, tears = normal). Full tie-na attribute order-la <b>first</b>-a edukrom: <b>astigmatism = yes</b>. Ippo varaikkum rule: IF astigmatism = yes THEN hard (12 cover, 4 correct).</div>`,
    help: { say: 'For each of the 9 possible conditions, count how many patients it covers (t) and how many of those wear hard lenses (p). Choose the largest p/t.',
      steps: [['age: young covers 8 rows, 2 hard; the other ages 1 each.', R`\tfrac28 = 0.25,\ \tfrac18,\ \tfrac18`], ['spectacle: myope 3 of 12, hypermetrope 1 of 12.', R`\tfrac{3}{12} = 0.25,\ \tfrac{1}{12} = 0.083`], ['astigmatism: no has no hard patient; yes has all 4.', R`\tfrac{0}{12},\ \tfrac{4}{12} = 0.333`], ['tears: reduced has none; normal has all 4.', R`\tfrac{0}{12},\ \tfrac{4}{12} = 0.333`], ['Tie (0.333, p = 4): take the first attribute.', R`\text{astigmatism} = \text{yes}`]],
      answer: 'Step 1 adds astigmatism = yes (4/12).',
      tg: { say: '9 conditions ovvonnukkum, evlo patients cover pannudhu (t), adhula evlo per hard lens (p) nu count pannunga. Periya p/t choose pannunga.',
        steps: ['age: young 8 rows, 2 hard; matha ages 1 dhaan.', 'spectacle: myope 12-la 3, hypermetrope 12-la 1.', 'astigmatism: no-la hard illa; yes-la 4-um.', 'tears: reduced-la illa; normal-la 4-um.', 'Tie (0.333, p = 4): first attribute edunga.'],
        answer: 'Step 1 astigmatism = yes (4/12) add pannum.' } },
    check: { q: 'Why is "tears = normal" (4/12) not chosen at step 1?', opts: [['Its p/t is smaller', 'Adhoda p/t kammi'], ['It ties with astigmatism = yes in p/t and p; the first one is taken', 'p/t, p rendulayum astigmatism = yes-oda tie; first edukrom'], ['PRISM never uses tears', 'PRISM tears use pannaadhu']], ans: 1,
      why: 'Both are 4/12 with p = 4: a complete tie. Our convention keeps the first condition met in attribute order. tears = normal is added at step 2 anyway.', hint: 'Compare both p/t and p for the two conditions.',
      tg: { q: 'Step 1-la "tears = normal" (4/12) yen choose aagala?', why: 'Rendum 4/12, p = 4: full tie. Attribute order-la first vara condition-a vechukrom. tears = normal step 2-la add aagum.', hint: 'Rendu conditions-kkum p/t, p rendaiyum compare pannunga.' } } },

  { k: 'Worked example', t: 'PRISM steps 2 and 3, then remove and repeat', b: `
    <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start">
      <div><p><b>Step 2</b>: only the 12 patients with astigmatism = yes.</p>${candTable(H1[1])}<p class="stepinfo">tears = normal: 4/6 = 0.667 is best.</p></div>
      <div><p><b>Step 3</b>: only the 6 with astigmatism = yes ∧ tears = normal.</p>${candTable(H1[2])}<p class="stepinfo">young 2/2 and myope 3/3 are both 1.000 → <b>larger p wins: myope</b>.</p></div></div>
    <div style="display:flex;flex-wrap:wrap;gap:10px;margin:8px 0">${CL_HARD.map((r, i) => ruleCard(i + 1, r.rule, 'hard', r.p, r.t)).join('')}</div>
    <ul class="pts"><li><b>Rule 1</b> covers P4, P12, P20 (3/3, perfect). Remove those 3 rows: 21 rows are left with <b>1</b> hard patient (P8).</li>
      <li><b>Rule 2</b> on the 21 rows: young 1/7 → astigmatism = yes 1/3 (ties with tears = normal 1/3, first wins) → tears = normal 1/1. Remove P8: no hard patient is left, so PRISM stops for class hard.</li>
      <li>Running PRISM for the other classes gives 3 rules for <b>soft</b> and 4 for <b>none</b> (e.g. IF tears = reduced THEN none, 12/12).</li></ul>`,
    tb: `
    <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start">
      <div><p><b>Step 2</b>: astigmatism = yes irukura 12 patients mattum.</p>${candTable(H1[1])}<p class="stepinfo">tears = normal: 4/6 = 0.667 dhaan best.</p></div>
      <div><p><b>Step 3</b>: astigmatism = yes ∧ tears = normal irukura 6 per mattum.</p>${candTable(H1[2])}<p class="stepinfo">young 2/2, myope 3/3 rendum 1.000 → <b>periya p jeyikkum: myope</b>.</p></div></div>
    <div style="display:flex;flex-wrap:wrap;gap:10px;margin:8px 0">${CL_HARD.map((r, i) => ruleCard(i + 1, r.rule, 'hard', r.p, r.t)).join('')}</div>
    <ul class="pts"><li><b>Rule 1</b> P4, P12, P20-a cover pannudhu (3/3, perfect). Andha 3 rows remove: 21 rows meedhi, adhula <b>1</b> hard patient (P8).</li>
      <li><b>Rule 2</b> 21 rows-la: young 1/7 → astigmatism = yes 1/3 (tears = normal 1/3-oda tie, first jeyikkum) → tears = normal 1/1. P8 remove: hard patient meedhi illa, so class hard-ku PRISM nikkum.</li>
      <li>Matha classes-ku PRISM odinaa <b>soft</b>-ku 3 rules, <b>none</b>-ku 4 rules (e.g. IF tears = reduced THEN none, 12/12).</li></ul>`,
    help: { say: 'Each step counts only on the rows the rule-so-far covers. When the rule is perfect, its rows are removed and a new empty rule starts on the rest.',
      steps: [['Step 2 (12 rows): tears = normal is best.', R`\tfrac46 = 0.667 > \tfrac36 = 0.5 > \tfrac24 = 0.5`], ['Step 3 (6 rows): two perfect conditions.', R`\text{young } \tfrac22,\quad \text{myope } \tfrac33`], ['Tie-break by p.', R`3 > 2 \Rightarrow \text{myope}`], ['Rule 1 is perfect; remove its rows.', R`24 - 3 = 21 \text{ rows},\ \ p = 1`], ['Rule 2: young, then astigmatism = yes, then tears = normal.', R`\tfrac17 \to \tfrac13 \to \tfrac11`]],
      answer: 'Class hard: IF astigmatism = yes ∧ tears = normal ∧ spectacle = myope THEN hard (3/3); IF age = young ∧ astigmatism = yes ∧ tears = normal THEN hard (1/1).',
      tg: { say: 'Ovvoru step-um ippo varaikkum rule cover panra rows-la mattum count pannum. Rule perfect aanaa, adhoda rows remove aagi, meedhi-la pudhu empty rule start aagum.',
        steps: ['Step 2 (12 rows): tears = normal best.', 'Step 3 (6 rows): rendu perfect conditions.', 'p-aal tie-break.', 'Rule 1 perfect; adhoda rows remove.', 'Rule 2: young, appuram astigmatism = yes, appuram tears = normal.'],
        answer: 'Class hard: IF astigmatism = yes ∧ tears = normal ∧ spectacle = myope THEN hard (3/3); IF age = young ∧ astigmatism = yes ∧ tears = normal THEN hard (1/1).' } },
    check: { q: 'At step 3, young = 2/2 and myope = 3/3. Which does PRISM add, and why?', opts: [['young, it comes first', 'young, adhu first varudhu'], ['myope, same accuracy but larger p', 'myope, accuracy same aana p periyadhu'], ['Both', 'Rendum']], ans: 1,
      why: 'Both have p/t = 1. The tie-break is the larger p, so myope (3 patients) beats young (2 patients).', hint: 'Accuracy first; if equal, compare p.',
      tg: { q: 'Step 3-la young = 2/2, myope = 3/3. PRISM edha add pannum, yen?', why: 'Rendukkum p/t = 1. Tie-break = periya p, so myope (3 patients) young (2)-a jeyikkum.', hint: 'Modhalla accuracy; equal-na p compare.' } } },

  { k: 'New word', t: 'FOIL gain: accuracy that also counts the positives kept', b: `
    ${wordBox('FOIL gain', 'A score for adding one condition: how many <b>bits</b> it saves for every positive example, times the number of positives the rule <b>still covers</b>. Big when the rule gets purer <b>and</b> keeps many positives.', `${T(R`\text{FOIL}(R \to R \wedge c) = p_1\left(\log_2\frac{p_1}{p_1+n_1} - \log_2\frac{p_0}{p_0+n_0}\right)`)}, with ${T(R`p_0, n_0`)} before and ${T(R`p_1, n_1`)} after adding c.`, 'Used by FOIL (Quinlan, 1990) and by RIPPER to grow rules. It avoids PRISM\'s habit of picking tiny pure rules.', { plain: 'Oru condition add panradhukku score: ovvoru positive example-kkum adhu evlo <b>bits</b> save pannudhu × rule <b>innum cover panra</b> positives ennikkai. Rule pure aagi, <b>kooda</b> niraiya positives-a vechukkitta periyadhu.', ml: 'FOIL (Quinlan, 1990), RIPPER rules valarkka use pannum. PRISM-oda chinna pure rules edukkura pazhakkatha thadukkum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>: the gain of two candidate first conditions on the placement data is computed piece by piece.', '<b>Play</b> press pannunga: placement data-la rendu candidate first conditions-oda gain piece by piece kandupidikkapadum.')}</p>
    <div class="anim" data-anim="foil"></div>`,
    derive: { title: 'Where does the FOIL gain formula come from?', steps: [
      ['Pick a covered row at random. The chance that it is positive is the rule\'s precision:', R`P_0 = \frac{p_0}{p_0 + n_0}`],
      ['The surprise (Topic 12) of "this covered row is positive" is the number of bits needed to say it:', R`I_0 = -\log_2 P_0 \text{ bits per positive}`],
      ['After adding condition c the rule covers p₁ positives and n₁ negatives:', R`I_1 = -\log_2\frac{p_1}{p_1 + n_1}`],
      ['Bits saved for every positive that is still covered:', R`I_0 - I_1 = \log_2\frac{p_1}{p_1+n_1} - \log_2\frac{p_0}{p_0+n_0}`],
      ['Multiply by the p₁ positives that keep the saving: that is the gain.', R`\text{FOIL} = p_1\,(I_0 - I_1)`],
      ['If the new rule is less precise than the old one the bracket is negative: the condition hurts.', R`\tfrac{p_1}{t_1} < \tfrac{p_0}{t_0} \Rightarrow \text{FOIL} < 0`],
    ], tg: { title: 'FOIL gain formula enga irundhu varudhu?', steps: [
      'Cover aana oru row-a random-aa edunga. Adhu positive-aa irukka chance = rule precision:',
      '"Indha covered row positive" nu solla venum na bits = adhoda surprise (Topic 12):',
      'c add panna appuram rule p₁ positives, n₁ negatives cover pannum:',
      'Innum cover aagura ovvoru positive-kkum save aagura bits:',
      'Andha saving-a vechukkura p₁ positives-aal multiply: adhu dhaan gain.',
      'Pudhu rule pazhaya rule-a vida kammi precise-na bracket negative: condition kedudhal.'] } },
    help: { say: 'FOIL gain multiplies "how much purer" (in bits per positive) by "how many positives are still covered". A condition that keeps 4 positives at 67% can beat one that keeps 3 at 75%.',
      formula: [[R`\text{FOIL} = p_1\left(\log_2\tfrac{p_1}{p_1+n_1} - \log_2\tfrac{p_0}{p_0+n_0}\right)`, L2s('gain of adding one condition', 'oru condition add panna gain')]],
      symbols: [[T(R`p_0, n_0`), L2s('positives, negatives covered before adding the condition', 'condition-ku munnaadi cover aana positives, negatives'), '5, 7'], [T(R`p_1, n_1`), L2s('positives, negatives covered after adding it', 'add panna appuram'), 'Intern=Yes: 4, 2']],
      steps: [['Before (empty rule): precision and its log.', R`\tfrac{5}{12} = 0.4167,\ \ \log_2 0.4167 = -1.2630`], ['CGPA = High: 3 positives, 1 negative.', R`\log_2\tfrac34 = -0.4150`], ['Gain of High.', R`3\,(-0.4150 + 1.2630) = 3 \times 0.8480 = 2.5440`], ['Intern = Yes: 4 positives, 2 negatives.', R`\log_2\tfrac46 = -0.5850`], ['Gain of Intern = Yes.', R`4\,(-0.5850 + 1.2630) = 4 \times 0.6781 = 2.7123`]],
      answer: 'FOIL prefers Intern = Yes (2.712) over CGPA = High (2.544), although High has the higher p/t (0.75 vs 0.667).',
      tg: { say: 'FOIL gain "evlo pure aachu" (positive-ku bits)-a "innum evlo positives cover aagudhu"-aal multiply pannum. 67%-la 4 positives vechukkura condition, 75%-la 3 vechukkuradha jeyikkalaam.',
        steps: ['Munnaadi (empty rule): precision, adhoda log.', 'CGPA = High: 3 positives, 1 negative.', 'High-oda gain.', 'Intern = Yes: 4 positives, 2 negatives.', 'Intern = Yes-oda gain.'],
        answer: 'FOIL Intern = Yes (2.712)-a CGPA = High (2.544)-a vida prefer pannum, High-ku p/t adhigam (0.75 vs 0.667) irundhaalum.' } },
    check: { q: 'A condition gives p₁ = 1, n₁ = 5 when the rule had p₀ = 5, n₀ = 7. Its FOIL gain is…', opts: [['positive', 'positive'], ['zero', 'zero'], ['negative', 'negative']], ans: 2,
      why: 'Precision falls from 5/12 = 0.417 to 1/6 = 0.167, so the bracket is negative: 1 × (−2.585 + 1.263) = −1.322.', hint: 'Compare the precision after (1/6) with the precision before (5/12).',
      tg: { q: 'Rule-ku p₀ = 5, n₀ = 7 irundhappo oru condition p₁ = 1, n₁ = 5 kudukkudhu. FOIL gain…', why: 'Precision 5/12 = 0.417-la irundhu 1/6 = 0.167-ku korayudhu, so bracket negative: 1 × (−2.585 + 1.263) = −1.322.', hint: 'Appuram precision (1/6)-a munnaadi precision (5/12)-oda compare pannunga.' } } },

  { k: 'Compare', t: 'p/t, Laplace and FOIL gain choose different first conditions', b: `
    <p>Placement data, first condition of the first rule (p₀ = 5, n₀ = 7). Green = PRISM's choice, blue = FOIL's choice.</p>
    ${candTable(P1[0], { lap: true, foil: true, foilBest: P1[0].cands.find(c => c.a === 'Intern' && c.v === 'Yes') })}
    <ul class="pts"><li><b>p/t (PRISM)</b> takes CGPA = High (0.75). Its finished rule is High ∧ Intern = Yes: <b>2/2</b>.</li>
      <li><b>Laplace</b> (p + 1)/(t + 2) also takes High (0.667 vs 0.625).</li>
      <li><b>FOIL gain</b> takes Intern = Yes (2.712; ties with Comm = Good, first wins). Step 2: Comm = Good (3/3, gain 1.755) beats High (2/2, gain 1.170). Its rule is Intern = Yes ∧ Comm = Good: <b>3/3</b>, one more student with the same perfect accuracy.</li></ul>
    <div class="remember"><b>Lesson:</b> p/t looks only at purity, so it happily picks small groups. FOIL gain weighs purity by the positives kept, so it builds <b>fewer, more general</b> rules. With FOIL the placement data needs rules covering 3 + 1 + 1 students instead of 2 + 2 + 1.</div>`,
    tb: `
    <p>Placement data, first rule-oda first condition (p₀ = 5, n₀ = 7). Green = PRISM choice, blue = FOIL choice.</p>
    ${candTable(P1[0], { lap: true, foil: true, foilBest: P1[0].cands.find(c => c.a === 'Intern' && c.v === 'Yes') })}
    <ul class="pts"><li><b>p/t (PRISM)</b> CGPA = High (0.75) edukkum. Mudinja rule High ∧ Intern = Yes: <b>2/2</b>.</li>
      <li><b>Laplace</b> (p + 1)/(t + 2)-um High edukkum (0.667 vs 0.625).</li>
      <li><b>FOIL gain</b> Intern = Yes edukkum (2.712; Comm = Good-oda tie, first jeyikkum). Step 2: Comm = Good (3/3, gain 1.755) High (2/2, gain 1.170)-a jeyikkum. Rule: Intern = Yes ∧ Comm = Good: <b>3/3</b>, adhe perfect accuracy-la innum oru student.</li></ul>
    <div class="remember"><b>Paadam:</b> p/t purity-a mattum paakkum, so chinna groups-a santhoshamaa edukkum. FOIL gain purity-a vechukkura positives-aal weight pannum, so <b>kammi, general</b> rules kattum. FOIL-oda placement data-ku 2 + 2 + 1 badhilaa 3 + 1 + 1 students cover panra rules.</div>`,
    help: { say: 'Three measures, one data set: p/t and Laplace prefer the purer small group (High, 3/4); FOIL gain prefers the larger group that keeps more positives (Intern = Yes, 4/6).',
      formula: [[R`\text{Lap} = \tfrac{p+1}{t+2}`, L2s('Laplace for two classes (Topic 20)', 'rendu classes-ku Laplace (Topic 20)')], [R`\text{FOIL} = p_1\big(\log_2\tfrac{p_1}{t_1} - \log_2\tfrac{p_0}{t_0}\big)`, L2s('FOIL gain', 'FOIL gain')]],
      steps: [['p/t of the best three.', R`\tfrac34 = 0.750,\ \ \tfrac46 = 0.667,\ \ \tfrac46 = 0.667`], ['Laplace of the same.', R`\tfrac46 = 0.667,\ \ \tfrac58 = 0.625,\ \ \tfrac58 = 0.625`], ['FOIL gain of the same.', R`2.544,\ \ 2.712,\ \ 2.712`], ['FOIL step 2 inside Intern = Yes (p₀ = 4, n₀ = 2).', R`\text{Good: } 3(0 - \log_2\tfrac46) = 1.755,\ \ \text{High: } 2(0.585) = 1.170`], ['FOIL\'s rule.', R`\text{Intern=Yes} \wedge \text{Comm=Good}:\ \tfrac33`]],
      answer: 'PRISM: High ∧ Intern = Yes (2/2). FOIL: Intern = Yes ∧ Comm = Good (3/3).',
      tg: { say: 'Moonu measures, ore data: p/t, Laplace pure chinna group-a (High, 3/4) prefer pannum; FOIL gain adhiga positives vechukkura periya group-a (Intern = Yes, 4/6).',
        steps: ['Best moonu-oda p/t.', 'Adhe moonu-oda Laplace.', 'Adhe moonu-oda FOIL gain.', 'Intern = Yes-kulla FOIL step 2 (p₀ = 4, n₀ = 2).', 'FOIL-oda rule.'],
        answer: 'PRISM: High ∧ Intern = Yes (2/2). FOIL: Intern = Yes ∧ Comm = Good (3/3).' } } },

  { k: 'Search', t: 'Beam search (width k) versus greedy search', b: `
    ${L2s(`<p>Greedy search (k = 1) keeps only the single best partial rule. If its first choice is a little wrong, it can never recover. <b>Beam search</b> keeps the <b>k best</b> partial rules at every step, specialises all of them, and again keeps the k best.</p>`, `<p>Greedy search (k = 1) best partial rule onnai mattum vechukkum. Adhoda first choice konjam thappaa irundhaa, thirumba sari panna mudiyaadhu. <b>Beam search</b> ovvoru step-layum <b>k best</b> partial rules-a vechu, ellathaiyum specialise panni, thirumba k best-a vechukkum.</p>`)}
    <div class="fbox">${tex(R`\text{Beam}_{i+1} = \text{top}_k\Big(\{\,R \wedge c \;:\; R \in \text{Beam}_i,\ c \notin R\,\}\Big),\qquad \text{Beam}_0 = \{\varnothing\}`)}</div>
    <div class="anim" data-anim="beam"></div>
    ${L2s(`<div class="remember">On the placement data greedy finds High ∧ Intern = Yes (2/2) after scoring 11 rules; a beam of k = 2 scores 15 rules and finds Intern = Yes ∧ Comm = Good (3/3). Bigger k = better rules but more work (and, with very large k, more chance of finding rules that fit the training data only by luck). Mitchell's LEARN-ONE-RULE and CN2 use beam search.</div>`, `<div class="remember">Placement data-la greedy 11 rules score panni High ∧ Intern = Yes (2/2) kandupidikkum; k = 2 beam 15 rules score panni Intern = Yes ∧ Comm = Good (3/3) kandupidikkum. Periya k = nalla rules, aana adhiga vela (romba periya k-la luck-aala mattum training data-ku fit aagura rules kidaikkura chance-um adhigam). Mitchell-oda LEARN-ONE-RULE, CN2 beam search use pannum.</div>`)}`,
    help: { say: 'Beam search is greedy search that keeps a short list of the k best candidates instead of one, so a slightly worse first step can still lead to the best rule.',
      words: [['Beam width k', L2s('how many partial rules are kept after each step', 'ovvoru step-kkum appuram evlo partial rules vechukrom')]],
      steps: [['Step 1, all 7 conditions sorted by (p/t, p).', R`\text{High } \tfrac34,\ \text{Intern=Yes } \tfrac46,\ \text{Good } \tfrac46,\ \dots`], ['k = 1 keeps High; k = 2 keeps High and Intern = Yes.', R`\text{Beam}_1 = \{\text{High},\ \text{Intern=Yes}\}`], ['Step 2 specialises both (duplicates counted once).', R`\text{High}\wedge\text{Yes } \tfrac22,\ \ \text{Yes}\wedge\text{Good } \tfrac33,\ \dots`], ['Best by (p/t, p).', R`(1, 3) > (1, 2) \Rightarrow \text{Intern=Yes} \wedge \text{Comm=Good}`], ['Cost: rules scored.', R`k=1: 7 + 4 = 11,\quad k=2: 7 + 8 = 15`]],
      answer: 'k = 2 finds the 3/3 rule that greedy misses, for 4 extra evaluations.',
      tg: { say: 'Beam search = oru candidate illaama k best candidates-oda chinna list vechukkura greedy search; first step konjam mosamaa irundhaalum best rule-ku pogalaam.',
        steps: ['Step 1, 7 conditions-um (p/t, p)-aal sort.', 'k = 1 High vechukkum; k = 2 High, Intern = Yes vechukkum.', 'Step 2 rendaiyum specialise pannum (duplicates oru thadava).', '(p/t, p)-aal best.', 'Cost: score aana rules.'],
        answer: 'Greedy miss panra 3/3 rule-a k = 2 kandupidikkum, 4 extra evaluations-la.' } },
    check: { q: 'Beam search with k = 1 is the same as…', opts: [['exhaustive search of all rules', 'ella rules-ayum exhaustive search'], ['greedy general-to-specific search', 'greedy general-to-specific search'], ['random search', 'random search']], ans: 1,
      why: 'Keeping only the single best partial rule at each step is exactly greedy search.', hint: 'How many partial rules survive each step when k = 1?',
      tg: { q: 'k = 1 beam search edhukku samam?', why: 'Ovvoru step-layum best partial rule onnai mattum vechukkuradhu = greedy search.', hint: 'k = 1-la ovvoru step-layum evlo partial rules survive aagum?' } } },

  { k: 'Using the rules', t: 'Ordered decision list or unordered rule set; RIPPER and CN2', b: `
    <p><b>Ordered decision list</b> (what covering naturally builds): try the rules <b>top to bottom</b>; the first rule that fires answers; if none fires, the <b>default rule</b>.</p>
    ${DL_EN}
    ${NEW_TABLE(true)}
    <table class="t" style="margin-top:10px"><tr><th></th><th>Ordered decision list</th><th>Unordered rule set</th></tr>
      <tr><td>Meaning of a rule</td><td>only valid if the rules above did <b>not</b> fire</td><td>each rule stands alone</td></tr>
      <tr><td>Two rules fire</td><td>impossible to conflict: the first wins</td><td>conflict → vote, or the most accurate / Laplace-best rule wins</td></tr>
      <tr><td>No rule fires</td><td>default rule</td><td>default (majority class)</td></tr>
      <tr><td>Readability</td><td>harder: rule 3 depends on rules 1–2</td><td>easier: read any rule alone</td></tr>
      <tr><td>Who uses it</td><td>CN2 (ordered), RIPPER</td><td>PRISM, CN2 (unordered)</td></tr></table>
    <div class="remember"><b>Preview of real systems.</b> <b>CN2</b> (Clark &amp; Niblett, 1989): beam search, entropy or Laplace measure, a significance test to stop weak rules. <b>RIPPER</b> (Cohen, 1995): split the data 2 : 1 into a grow set and a prune set; <b>grow</b> each rule with FOIL gain until pure, <b>prune</b> it on the prune set with (p − n)/(p + n), and <b>stop</b> adding rules by the MDL principle (when the description length gets 64 bits longer than the best so far), then optimise the whole list.</div>`,
    tb: `
    <p><b>Ordered decision list</b> (covering iyalbaa kattuvadhu): rules-a <b>mela irundhu keezha</b> try pannunga; fire aagura first rule answer sollum; edhuvum fire aagalaina <b>default rule</b>.</p>
    ${DL_EN}
    ${NEW_TABLE(false)}
    <table class="t" style="margin-top:10px"><tr><th></th><th>Ordered decision list</th><th>Unordered rule set</th></tr>
      <tr><td>Rule-oda artham</td><td>mela irukura rules fire <b>aagalaina</b> mattum valid</td><td>ovvoru rule-um thaniyaa nikkum</td></tr>
      <tr><td>Rendu rules fire</td><td>conflict varaadhu: first jeyikkum</td><td>conflict → vote, illa romba accurate / Laplace-best rule jeyikkum</td></tr>
      <tr><td>Edhuvum fire aagala</td><td>default rule</td><td>default (majority class)</td></tr>
      <tr><td>Padikka</td><td>kashtam: rule 3 rules 1–2-a depend pannum</td><td>easy: endha rule-ayum thaniyaa padikkalaam</td></tr>
      <tr><td>Yaar use pannuvaanga</td><td>CN2 (ordered), RIPPER</td><td>PRISM, CN2 (unordered)</td></tr></table>
    <div class="remember"><b>Real systems preview.</b> <b>CN2</b> (Clark &amp; Niblett, 1989): beam search, entropy illa Laplace measure, weak rules-a nirutha significance test. <b>RIPPER</b> (Cohen, 1995): data-va 2 : 1-aa grow set, prune set-aa pirikkum; ovvoru rule-ayum FOIL gain-aal pure aagura varaikkum <b>grow</b>, prune set-la (p − n)/(p + n)-aal <b>prune</b>, MDL principle-aal rules add panradha <b>stop</b> (description length best-a vida 64 bits adhigam aanaa), appuram mottha list-ayum optimise pannum.</div>`,
    help: { say: 'A decision list is read in order and the first matching rule answers. Because each rule was learnt after removing the rows of the earlier rules, the order is part of the meaning.',
      steps: [['N1 = (Medium, Yes, Good): rule 1 needs High, fails; rule 2 (Good ∧ Yes) fires.', R`\text{Yes}`], ['N2 = (High, No, Poor): rules 1, 2, 3 all fail.', R`\text{default} = \text{No}`], ['N3 = (Low, Yes, Good): rule 2 fires.', R`\text{Yes}`], ['N4 = (High, Yes, Poor): rule 1 fires at once.', R`\text{Yes}`]],
      answer: 'N1 Yes (rule 2), N2 No (default), N3 Yes (rule 2), N4 Yes (rule 1).',
      tg: { say: 'Decision list-a order-la padippom, first match aagura rule answer sollum. Ovvoru rule-um munnaadi rules-oda rows remove aana appuram kathukittadhaala, order-um artham-oda part.',
        steps: ['N1 = (Medium, Yes, Good): rule 1-ku High venum, fail; rule 2 (Good ∧ Yes) fire.', 'N2 = (High, No, Poor): rules 1, 2, 3 ellam fail.', 'N3 = (Low, Yes, Good): rule 2 fire.', 'N4 = (High, Yes, Poor): rule 1 udane fire.'],
        answer: 'N1 Yes (rule 2), N2 No (default), N3 Yes (rule 2), N4 Yes (rule 1).' } },
    check: { q: 'In RIPPER, what is the prune set used for?', opts: [['To grow the rules with FOIL gain', 'FOIL gain-aal rules grow panna'], ['To decide which final conditions of a rule to delete', 'Rule-oda endha kadaisi conditions-a delete pannanum nu decide panna'], ['To sort the classes', 'Classes-a sort panna']], ans: 1,
      why: 'Rules are grown on the grow set (2/3 of the data) and then pruned on the unseen prune set (1/3) with (p − n)/(p + n).', hint: 'Grow on one part, check on the other part.',
      tg: { q: 'RIPPER-la prune set edhukku?', why: 'Rules grow set-la (data-la 2/3) valarum, appuram paakkaadha prune set-la (1/3) (p − n)/(p + n)-aal prune aagum.', hint: 'Oru part-la grow, innoru part-la check.' } } },

  { k: 'Compare', t: 'Sequential covering versus decision trees', b: `
    ${CMP_TABLE(true)}
    <ul class="pts"><li><b>Pros of covering:</b> each rule can use different attributes; no forced split of every branch; compact for "OR" concepts (no <b>replication</b> of subtrees); rules are easy to read and edit; good when one class matters most (fraud, disease).</li>
      <li><b>Cons:</b> slower (many passes over the data); rules can overlap or leave gaps (need ordering or a default); a decision list must be read in order; PRISM-style perfect rules overfit noisy data.</li></ul>
    <div class="remember">Every tree can be written as rules (one rule per leaf: Topic 11), but covering learns rules <b>directly</b> and can give a much shorter description, as the "any 2 of 3" placement data shows.</div>`,
    tb: `
    ${CMP_TABLE(false)}
    <ul class="pts"><li><b>Covering-oda pros:</b> ovvoru rule-um vera vera attributes use pannalaam; ovvoru branch-ayum force-aa split panna venaam; "OR" concepts-ku compact (subtrees <b>replication</b> illa); rules padikka, maatha easy; oru class mattum mukkiyam-na nalladhu (fraud, disease).</li>
      <li><b>Cons:</b> slow (data mela pala thadava); rules overlap aagalaam illa gaps vidalaam (ordering illa default venum); decision list-a order-la dhaan padikkanum; PRISM maadhiri perfect rules noisy data-la overfit aagum.</li></ul>
    <div class="remember">Ovvoru tree-ayum rules-aa ezhudhalaam (oru leaf-ku oru rule: Topic 11), aana covering rules-a <b>nera</b> kathukkum, "3-la edhavadhu 2" placement data kaattura maadhiri romba chinna description kudukkalaam.</div>`,
    help: { say: 'A tree divides all the data at every node (divide-and-conquer); covering explains one part, removes it and moves on (separate-and-conquer). On "OR" concepts covering is shorter.',
      words: [['Replication problem', L2s('the same subtree has to be repeated in several branches of a tree', 'ore subtree tree-oda pala branches-la thirumba varanum')]],
      steps: [['ID3 on the placement data: root gains.', R`\text{CGPA } 0.1686,\ \ \text{Intern } 0.1957,\ \ \text{Comm } 0.1957`], ['Root = Intern (first of the tie). Both branches still need Comm and CGPA tests.', R`\text{tree: 8 leaves, depth } 3`], ['Covering on the same data.', R`3 \text{ rules } (6 \text{ conditions}) + \text{default}`], ['Both are 100% right on the 12 students.', R`\tfrac{12}{12}`]],
      answer: 'Same accuracy, but the rule list is about half the size of the tree for this "any 2 of 3" concept.',
      tg: { say: 'Tree ovvoru node-layum mottha data-va pirikkum (divide-and-conquer); covering oru part-a explain panni, remove panni, munnaadi pogum (separate-and-conquer). "OR" concepts-la covering chinnadhu.',
        steps: ['Placement data-la ID3: root gains.', 'Root = Intern (tie-la first). Rendu branches-kkum innum Comm, CGPA tests venum.', 'Adhe data-la covering.', 'Rendum 12 students-la 100% correct.'],
        answer: 'Accuracy same, aana indha "3-la edhavadhu 2" concept-ku rule list tree-oda paadhi size dhaan.' } },
    check: { q: '"Separate-and-conquer" describes which learner?', opts: [['ID3', 'ID3'], ['Sequential covering (PRISM, RIPPER)', 'Sequential covering (PRISM, RIPPER)'], ['k-means', 'k-means']], ans: 1,
      why: 'Covering separates the examples one rule explains and conquers the rest. ID3 is divide-and-conquer.', hint: 'Which one removes examples instead of splitting all of them?',
      tg: { q: '"Separate-and-conquer" endha learner-a solludhu?', why: 'Covering oru rule explain panra examples-a separate panni meedhiya conquer pannum. ID3 divide-and-conquer.', hint: 'Edhu ella examples-ayum split pannaama, examples-a remove pannudhu?' } } },

  { k: 'Overfitting', t: 'Rules overfit too: prune them with a validation set', b: `
    <p>A rule grown until it is <b>perfect on the training data</b> often has a last condition that only fits a few lucky rows. Example: a bank grows a rule for "loan repaid" on 100 training customers and checks it on 40 <b>validation</b> customers it has never seen.</p>
    ${PRUNE_TABLE(true)}
    <div class="fbox">${tex(R`v(R) = \frac{p - n}{p + n}\ \text{ on the validation (prune) set};\quad \text{delete final conditions while } v \text{ does not fall}`)}</div>
    <ul class="pts"><li>Training accuracy always rises with more conditions (0.75 → 1.0) but validation accuracy peaks at <b>2 conditions</b> (0.857) and then falls: the last two conditions are noise.</li>
      <li><b>Reduced-error pruning</b> of a rule: delete the last condition, then the one before, and keep the version with the best validation score: here Salary = High ∧ Job = Govt (v = 0.714).</li>
      <li>Other guards: stop growing when a rule covers fewer than a minimum number of rows; use Laplace instead of p/t; RIPPER's MDL stop for the whole list.</li></ul>`,
    tb: `
    <p><b>Training data-la perfect</b> aagura varaikkum valartha rule-la kadaisi condition sila luck rows-ku mattum fit aagum. Udhaaranam: oru bank 100 training customers-la "loan repaid"-ku rule valarthu, adhu paakkaadha 40 <b>validation</b> customers-la check pannudhu.</p>
    ${PRUNE_TABLE(false)}
    <div class="fbox">${tex(R`v(R) = \frac{p - n}{p + n}\ \text{ on the validation (prune) set};\quad \text{delete final conditions while } v \text{ does not fall}`)}</div>
    <ul class="pts"><li>Conditions adhigam aanaa training accuracy eppovum yerum (0.75 → 1.0), aana validation accuracy <b>2 conditions</b>-la uchcham (0.857), appuram korayudhu: kadaisi rendu conditions noise.</li>
      <li>Rule-oda <b>reduced-error pruning</b>: kadaisi condition-a delete, appuram adhukku munnaadi irukuradha, best validation score version-a vechukko: inga Salary = High ∧ Job = Govt (v = 0.714).</li>
      <li>Matha safety: rule minimum rows-ku kammi cover panna valarpadha nirutthu; p/t badhilaa Laplace; mottha list-ku RIPPER MDL stop.</li></ul>`,
    help: { say: 'Training accuracy can only go up as conditions are added, so it cannot tell us when to stop. A separate validation set can: keep the rule length where the validation score is highest.',
      words: [['Validation (prune) set', L2s('labelled rows kept aside, never used to grow rules', 'orama vecha labelled rows, rules grow panna use pannaadhadhu')], ['Reduced-error pruning', L2s('delete parts of the model while the validation error does not increase', 'validation error yeraadha varaikkum model parts-a delete')]],
      formula: [[R`v = \tfrac{p-n}{p+n}`, L2s('RIPPER\'s pruning metric', 'RIPPER pruning metric')]],
      steps: [['1 condition on validation.', R`\tfrac{14-6}{20} = 0.400`], ['2 conditions.', R`\tfrac{12-2}{14} = 0.714`], ['3 conditions.', R`\tfrac{8-2}{10} = 0.600`], ['4 conditions (the grown rule).', R`\tfrac{5-2}{7} = 0.429`], ['Keep the best.', R`\max = 0.714 \Rightarrow \text{Salary=High} \wedge \text{Job=Govt}`]],
      answer: 'Prune the rule back to 2 conditions: validation accuracy 0.857, v = 0.714.',
      tg: { say: 'Conditions add aanaa training accuracy yerum mattum dhaan, so eppo nirutthanum nu adhu sollaadhu. Thani validation set sollum: validation score uchcham-aa irukura rule length-a vechukkonga.',
        steps: ['Validation-la 1 condition.', '2 conditions.', '3 conditions.', '4 conditions (valartha rule).', 'Best-a vechukko.'],
        answer: 'Rule-a 2 conditions-ku prune pannunga: validation accuracy 0.857, v = 0.714.' } },
    check: { q: 'Why can\'t training accuracy decide how many conditions to keep?', opts: [['It never changes', 'Adhu maaradhu'], ['It only goes up as conditions are added, even when they fit noise', 'Conditions add aanaa yerum mattum, noise-ku fit aanaalum'], ['It is always 50%', 'Eppovum 50%']], ans: 1,
      why: 'A more specific rule can always be made purer on the rows it was grown on (0.75 → 0.889 → 0.947 → 1.0). Only unseen rows reveal the overfitting.', hint: 'Look at the train acc column of the table.',
      tg: { q: 'Evlo conditions vechukkanum nu training accuracy yen decide panna mudiyaadhu?', why: 'Valartha rows-la specific rule-a eppovum innum pure aakkalaam (0.75 → 0.889 → 0.947 → 1.0). Paakkaadha rows mattum dhaan overfitting-a kaattum.', hint: 'Table-la train acc column-a paarunga.' } } },

  { k: 'Watch out', t: 'Common mistakes with sequential covering', b: MIST(true), tb: MIST(false),
    help: { say: 'Count on the covered rows only, use p/t with the p tie-break (or FOIL gain), never reuse an attribute in one rule, always remove covered rows, guard log₂ 0, and read a decision list in order.',
      steps: [['Wrong: step 2 of the hard rule counted on all 24 rows.', R`\text{tears=normal: } \tfrac{4}{12} \ (\text{wrong})`], ['Right: only the 12 astigmatic rows.', R`\tfrac{4}{6} = 0.667`], ['Wrong tie-break chooses young.', R`\tfrac22 \text{ (young)}`], ['Right: larger p.', R`\tfrac33 \text{ (myope)}`]],
      answer: 'Covered rows only · p/t then p · remove covered rows · no attribute twice · p₁ = 0 → gain 0 · first rule that fires.',
      tg: { say: 'Covered rows-la mattum count, p/t + p tie-break (illa FOIL gain), oru rule-la attribute thirumba illa, covered rows eppovum remove, log₂ 0 guard, decision list-a order-la padi.',
        steps: ['Thappu: hard rule step 2 ella 24 rows-la count.', 'Correct: 12 astigmatic rows mattum.', 'Thappaana tie-break young-a edukkum.', 'Correct: periya p.'],
        answer: 'Covered rows mattum · p/t appuram p · covered rows remove · attribute rendu thadava illa · p₁ = 0 → gain 0 · fire aagura first rule.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python (1)', t: 'Tracing learn_one_rule on the placement data', b: `
    ${L2s('<p>The inner loop in Python. Every candidate condition is counted (t, p) and compared with the best so far using the tuple <code>(p / t, p)</code>. Watch <code>best_key</code> change only when a strictly better tuple appears.</p>', '<p>Python-la inner loop. Ovvoru candidate condition-um count aagi (t, p), <code>(p / t, p)</code> tuple-aal ippo varaikkum best-oda compare aagum. Strictly better tuple vandhaa mattum <code>best_key</code> maarudhu paarunga.</p>')}
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'learn_one_rule keeps adding the best condition (by p/t, then p) and shrinks covered after each one, until covered has no negative row.',
      steps: [['Round 1 on 12 rows: the best tuple is High.', R`(0.75, 3)`], ['Intern = Yes (0.667, 4) and Comm = Good (0.667, 4) are not better.', R`(0.667, 4) < (0.75, 3)`], ['covered becomes the 4 High rows.', R`|\text{covered}| = 4`], ['Round 2: Intern = Yes (1.0, 2); Comm = Good (1.0, 2) is equal, not greater.', R`(1.0, 2) \not> (1.0, 2)`], ['covered = S1, S2: no negative, the loop ends.', R`[(\text{CGPA}, \text{High}), (\text{Intern}, \text{Yes})]`]],
      answer: "learn_one_rule returns [('CGPA', 'High'), ('Intern', 'Yes')].",
      tg: { say: 'learn_one_rule best condition-a (p/t, appuram p) add pannite irukkum, ovvonnukkum appuram covered-a chinnadha aakkum, covered-la negative row illaadha varaikkum.',
        steps: ['12 rows-la round 1: best tuple High.', 'Intern = Yes (0.667, 4), Comm = Good (0.667, 4) better illa.', 'covered 4 High rows aagum.', 'Round 2: Intern = Yes (1.0, 2); Comm = Good (1.0, 2) equal, greater illa.', 'covered = S1, S2: negative illa, loop mudiyum.'],
        answer: "learn_one_rule [('CGPA', 'High'), ('Intern', 'Yes')] return pannum." } },
    check: { q: 'Why does Comm = Good (1.0, 2) not replace Intern = Yes (1.0, 2) in round 2?', opts: [['Its p is smaller', 'Adhoda p kammi'], ['The test is >, and equal tuples are not greater', 'Test >, equal tuples greater illa'], ['Comm is skipped', 'Comm skip aagudhu']], ans: 1,
      why: 'With a strict >, the first of two completely tied conditions is kept. That is our "first in attribute order" convention.', hint: 'Is (1.0, 2) > (1.0, 2) True or False?',
      tg: { q: 'Round 2-la Comm = Good (1.0, 2) yen Intern = Yes (1.0, 2)-a replace pannala?', why: 'Strict > irukkradhaala, full tie-la first condition-a vechukkum. Adhu dhaan namma "attribute order-la first" convention.', hint: '(1.0, 2) > (1.0, 2) True-aa False-aa?' } } },

  { k: 'In Python (2)', t: 'The outer covering loop, the decision list and new rows', b: `
    <pre class="cb">${PY_SEQ.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}

rules = sequential_covering(rows, "Yes", attrs)
for i, rule in enumerate(rules, 1):
    print(i, show(rule, "Yes"))
print("ELSE No")</pre>
    <div class="lhead">Output</div><div class="out">${PL_RULES.map((r, i) => `${i + 1} ${ruleTxt(r.rule, 'Yes', false)}`).join('<br>')}<br>ELSE No</div>
    ${L2s('<p><code>classify</code> walks the list in order and returns the target for the first rule that covers the row, else the default. N1 (Medium, Yes, Good) → Yes, N2 (High, No, Poor) → No.</p>', '<p><code>classify</code> list-a order-la nadandhu, row-a cover panra first rule-ku target return pannum, illaatti default. N1 (Medium, Yes, Good) → Yes, N2 (High, No, Poor) → No.</p>')}`,
    help: { say: 'The outer loop calls learn_one_rule on the rows that are left, stores the rule, removes the rows it covers, and stops when no positive row remains.',
      steps: [['Call 1 on 12 rows.', R`R_1 = [(\text{CGPA},\text{High}), (\text{Intern},\text{Yes})]`], ['left = 10 rows (3 Yes). Call 2.', R`R_2 = [(\text{Comm},\text{Good}), (\text{Intern},\text{Yes})]`], ['left = 8 rows (1 Yes). Call 3.', R`R_3 = [(\text{CGPA},\text{High}), (\text{Comm},\text{Good})]`], ['left = 7 rows, 0 Yes: the while condition is False.', R`\texttt{any(...)} = \text{False}`]],
      answer: 'Three rules, printed as a decision list ending with ELSE No.',
      tg: { say: 'Outer loop meedhi rows-la learn_one_rule-a call panni, rule-a store panni, adhu cover panra rows-a remove panni, positive row illaadha bodhu nikkum.',
        steps: ['12 rows-la call 1.', 'left = 10 rows (3 Yes). Call 2.', 'left = 8 rows (1 Yes). Call 3.', 'left = 7 rows, 0 Yes: while condition False.'],
        answer: 'Moonu rules, ELSE No-oda mudiyura decision list-aa print aagum.' } },
    check: { q: 'In <code>sequential_covering</code>, what guarantees the loop ends?', opts: [['Each rule covers at least one positive row, which is then removed', 'Ovvoru rule-um kuraindhadhu oru positive row-a cover pannum, adhu remove aagum'], ['The rules list has a maximum length', 'Rules list-ku maximum length irukku'], ['Python stops after 100 loops', 'Python 100 loops-la nikkum']], ans: 0,
      why: 'learn_one_rule always picks conditions with p > 0, so each rule covers a positive row; removing it makes the number of positives fall every round until it reaches 0.', hint: 'What must shrink every time round the loop?',
      tg: { q: '<code>sequential_covering</code>-la loop mudiyum nu edhu guarantee?', why: 'learn_one_rule eppovum p > 0 conditions edukkum, so ovvoru rule-um oru positive row-a cover pannum; adha remove panna positives ennikkai ovvoru round-um korainju 0 aagum.', hint: 'Loop ovvoru thadava suththum bodhum edhu kurayanum?' } } },
];

/* ---------- Maths lab ---------- */
const MATHLAB = [
  { t: 'Rule accuracy p/t and Laplace', tag: 'Step 1',
    intro: { word: 'Accuracy of a rule, and why tiny rules are risky', plain: 'Accuracy p/t = the share of covered rows the rule gets right. A rule that covers only 1 or 2 rows can be 100% right by luck.',
      maths: `${T(R`\text{acc} = \frac{p}{t}`)} and the Laplace estimate ${T(R`\frac{p+1}{t+2}`)} (two classes). Laplace pulls small rules towards ½ and approaches p/t when t is large.`,
      ml: 'PRISM chooses conditions by p/t. CN2 uses Laplace so that big, almost pure rules beat tiny pure ones.',
      eg: '1/1 has p/t = 1 but Laplace = 2/3 = 0.667; 9/10 has p/t = 0.9 and Laplace = 10/12 = 0.833, so Laplace prefers 9/10.',
      tg: { plain: 'Accuracy p/t = cover aana rows-la rule correct-aa sollura pangu. 1 illa 2 rows mattum cover panra rule luck-aala 100% correct-aa irukkalaam.',
        maths: `${T(R`\text{acc} = \frac{p}{t}`)}, Laplace ${T(R`\frac{p+1}{t+2}`)} (rendu classes). Laplace chinna rules-a ½ pakkam izhukkum; t periyadha aanaa p/t kitta pogum.`,
        ml: 'PRISM p/t-aal conditions choose pannum. CN2 Laplace use pannum, appo periya kittatthatta pure rules chinna pure rules-a jeyikkum.',
        eg: '1/1-ku p/t = 1, aana Laplace = 2/3 = 0.667; 9/10-ku p/t = 0.9, Laplace = 10/12 = 0.833, so Laplace 9/10-a prefer pannum.' } },
    say: 'Move <b>t</b> (rows the rule covers) and <b>p</b> (of them correct). The blue line is p/t, the green curve is Laplace for the same accuracy as t grows. Watch the zone (how many rows support the rule), the verdict and the impact table.',
    say_tg: '<b>t</b> (rule cover panra rows), <b>p</b> (adhula correct) nagatthunga. Blue line p/t, green curve adhe accuracy-ku t valara valara Laplace. Zone (rule-a evlo rows support pannudhu), verdict, impact table paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Well supported: safe to keep', 'Nalla support: vechukkalaam')}</span><span class="z-mid">⚠ ${L2('Few rows: careful', 'Kammi rows: care-aa')}</span><span class="z-bad">❌ ${L2('1–2 rows or weak: not safe', '1–2 rows illa weak: safe illa')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Some rules side by side (impact table)', 'Sila rules pakkathula (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: 0, x2: 3, color: '#c9403a', label: '❌ luck' }, { x1: 3, x2: 10, color: '#d97706', label: '⚠ few rows' }, { x1: 10, x2: 30, color: '#0f766e', label: '✅ supported' }];
      let p = 3, t = 4;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 30], y: [0, 1.05], xlabel: 't = rows covered by the rule', ylabel: 'score of the rule', bands: BANDS });
      const zone = (p, t) => t < 3 || p / t < 0.6 ? 'bad' : t < 10 || p / t < 0.85 ? 'mid' : 'ok';
      const ROWS = [[1, 1], [2, 2], [3, 3], [3, 4], [4, 6], [9, 10], [18, 20], [4, 12]];
      const go = () => {
        const pp = Math.min(p, t), a = pp / t, L = lap(pp, t), z = zone(pp, t);
        pl.draw({ fns: [{ f: () => a, color: '#2e44b8', width: 3, label: 'p/t' }, { f: x => (a * x + 1) / (x + 2), color: '#0f766e', width: 3, label: 'Laplace' }], points: [{ x: t, y: a, label: `p/t = ${f3(a)}`, color: '#2e44b8' }, { x: t, y: L, label: `Laplace = ${f3(L)}`, color: '#0f766e', left: true }], hlines: [{ y: 0.5, label: '½', color: '#98a2b3' }] });
        el.querySelector('.zv').innerHTML = z === 'ok' ? `<div class="zverdict z-ok">${L2(`✅ <b>${pp}/${t}</b>: accurate and supported by ${t} rows. Safe to keep this rule.`, `✅ <b>${pp}/${t}</b>: accurate, ${t} rows support. Indha rule-a vechukkalaam.`)}</div>`
          : z === 'mid' ? `<div class="zverdict z-mid">${L2(`⚠ <b>${pp}/${t}</b>: either few rows or not very accurate. Keep it with care, or grow / prune it.`, `⚠ <b>${pp}/${t}</b>: kammi rows illa romba accurate illa. Care-aa vechukkonga, illa grow / prune pannunga.`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ <b>${pp}/${t}</b>: ${t < 3 ? 'supported by only ' + t + ' row(s): 100% could be pure luck' : 'too many mistakes'}. Not safe to trust.`, `❌ <b>${pp}/${t}</b>: ${t < 3 ? t + ' row(s) mattum support: 100% luck-aa irukkalaam' : 'romba mistakes'}. Nambradhu safe illa.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">p/t = ${f3(a)}</div>${tex(`\\text{acc} = \\frac{p}{t} = \\frac{${pp}}{${t}} = ${f4(a)}`)}${tex(`\\text{Laplace} = \\frac{p+1}{t+2} = \\frac{${pp + 1}}{${t + 2}} = ${f4(L)}`)}<p class="stepinfo">${L2(`Laplace is ${L < a ? 'lower' : L > a ? 'higher' : 'equal'} than p/t by ${f3(Math.abs(a - L))}: the fewer the rows, the bigger the pull towards ½.`, `Laplace p/t-a vida ${f3(Math.abs(a - L))} ${L < a ? 'kammi' : L > a ? 'adhigam' : 'samam'}: rows kammi-na ½ pakkam izhuppu adhigam.`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>p/t</th><th>${L2('accuracy', 'accuracy')}</th><th>Laplace</th><th>zone</th></tr>${ROWS.map(([a1, b1]) => `<tr class="${a1 === pp && b1 === t ? 'cur' : ''}"><td>${a1}/${b1}</td><td>${f3(a1 / b1)}</td><td>${f3(lap(a1, b1))}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[zone(a1, b1)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 't (rows covered)', min: 1, max: 30, step: 1, value: t, fmt: v => String(v), onInput: v => { t = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'p (correct, ≤ t)', min: 0, max: 30, step: 1, value: p, fmt: v => String(v), onInput: v => { p = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · A 1/1 rule.</b> p/t = 1, but one row proves almost nothing. Laplace says 2/3.', '<b>1 · 1/1 rule.</b> p/t = 1, aana oru row edhaiyum prove pannaadhu. Laplace 2/3 sollum.'), tex: R`\tfrac{1+1}{1+2} = 0.667`,
          draw: { fns: [{ f: () => 1, color: '#2e44b8', width: 3 }, { f: x => (x + 1) / (x + 2), color: '#0f766e', width: 3 }], points: [{ x: 1, y: 1, label: 'p/t = 1' }, { x: 1, y: 0.667, label: '0.667', color: '#0f766e' }] } },
        { t: L2('<b>2 · More pure rows → more trust.</b> For a pure rule Laplace = (t + 1)/(t + 2) climbs towards 1.', '<b>2 · Adhiga pure rows → adhiga nambikkai.</b> Pure rule-ku Laplace = (t + 1)/(t + 2) 1 pakkam yerum.'), tex: R`\tfrac{4}{5} = 0.8\ (3/3),\quad \tfrac{11}{12} = 0.917\ (10/10)`,
          draw: { fns: [{ f: () => 1, color: '#2e44b8', width: 3 }, { f: x => (x + 1) / (x + 2), color: '#0f766e', width: 3 }], points: [{ x: 3, y: 0.8, label: '3/3: 0.8', color: '#0f766e' }, { x: 10, y: 11 / 12, label: '10/10: 0.917', color: '#0f766e' }] } },
        { t: L2('<b>3 · Laplace can prefer a rule with a mistake.</b> 9/10 (0.833) beats 3/3 (0.8) because it is supported by many more rows.', '<b>3 · Oru mistake irukura rule-a Laplace prefer pannalaam.</b> 9/10 (0.833) 3/3 (0.8)-a jeyikkum, adhiga rows support irukku.'), tex: R`\tfrac{9+1}{10+2} = 0.833 > \tfrac{3+1}{3+2} = 0.8`,
          draw: { fns: [{ f: () => 0.9, color: '#2e44b8', width: 3 }, { f: x => (0.9 * x + 1) / (x + 2), color: '#0f766e', width: 3 }], points: [{ x: 10, y: 0.833, label: '9/10: 0.833', color: '#0f766e' }, { x: 3, y: 0.8, label: '3/3: 0.8', color: '#d97706' }] } },
        { t: L2('<b>4 · Large t: both agree.</b> As t grows, (p + 1)/(t + 2) → p/t. Laplace matters only for small rules.', '<b>4 · Periya t: rendum ore maadhiri.</b> t valara (p + 1)/(t + 2) → p/t. Chinna rules-ku mattum Laplace mukkiyam.'), tex: R`\lim_{t\to\infty} \frac{a t + 1}{t + 2} = a`,
          draw: { fns: [{ f: () => 0.75, color: '#2e44b8', width: 3 }, { f: x => (0.75 * x + 1) / (x + 2), color: '#0f766e', width: 3 }], points: [{ x: 28, y: (0.75 * 28 + 1) / 30, label: '21/28 → 0.733', left: true, color: '#0f766e' }] } },
      ], { title: L2('Why Laplace distrusts tiny rules (step by step on the graph)', 'Laplace yen chinna rules-a nambaadhu (graph-la step by step)'), onEnd: go });
    } },

  { t: 'FOIL gain explorer', tag: 'Step 2',
    intro: { word: 'FOIL gain of one condition', plain: 'How good is it to add this condition? It must make the rule purer, and it should keep as many positives as possible.',
      maths: `${T(R`\text{FOIL} = p_1\left(\log_2\tfrac{p_1}{p_1+n_1} - \log_2\tfrac{p_0}{p_0+n_0}\right)`)}. Zero when the precision does not change; negative when it falls.`,
      ml: 'FOIL and RIPPER grow each rule with the condition of largest FOIL gain.',
      eg: 'Placement, empty rule p₀ = 5, n₀ = 7: Intern = Yes (4, 2) gives 2.712; CGPA = High (3, 1) gives 2.544.',
      tg: { plain: 'Indha condition-a add panradhu evlo nalladhu? Rule-a pure aakkanum, mudinja varaikkum adhiga positives-a vechukkanum.',
        maths: `${T(R`\text{FOIL} = p_1\left(\log_2\tfrac{p_1}{p_1+n_1} - \log_2\tfrac{p_0}{p_0+n_0}\right)`)}. Precision maaralaina zero; koraindhaa negative.`,
        ml: 'FOIL, RIPPER ovvoru rule-ayum periya FOIL gain condition-aal valarkkum.',
        eg: 'Placement, empty rule p₀ = 5, n₀ = 7: Intern = Yes (4, 2) → 2.712; CGPA = High (3, 1) → 2.544.' } },
    say: 'Set the current rule (p₀, n₀) and the negatives n₁ the new condition still lets in. The curve is the gain for every possible p₁. The zones show where the condition hurts (❌), helps a little (⚠) or helps a lot (✅).',
    say_tg: 'Ippo irukura rule (p₀, n₀), pudhu condition innum ulla vidura negatives n₁ set pannunga. Curve ovvoru p₁-kkum gain. Zones: condition kedudhal (❌), konjam help (⚠), romba help (✅).',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Gain ≥ 1 bit: a good condition', 'Gain ≥ 1 bit: nalla condition')}</span><span class="z-mid">⚠ ${L2('0 to 1 bit: small help', '0 – 1 bit: konjam help')}</span><span class="z-bad">❌ ${L2('Gain ≤ 0: makes the rule worse', 'Gain ≤ 0: rule-a mosamaakkum')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Gain for every p₁ (impact table)', 'Ovvoru p₁-kkum gain (impact table)')}</div><div class="imp"></div>`;
      let p0 = 5, n0 = 7, p1 = 4, n1 = 2;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 5], y: [-3, 4], xlabel: 'p₁ = positives still covered', ylabel: 'FOIL gain (bits)' });
      const zoneOf = g => g >= 1 ? 'ok' : g > 1e-9 ? 'mid' : 'bad';
      const bandsFor = (P0, N0, N1) => { const out = [], col = { ok: '#0f766e', mid: '#d97706', bad: '#c9403a' }; let cur = null, start = 0; const n = 200;
        for (let i = 0; i <= n; i++){ const x = P0 * i / n, z = zoneOf(foil(P0, N0, x, N1)); if (z !== cur){ if (cur) out.push({ x1: start, x2: x, color: col[cur] }); cur = z; start = x; } }
        out.push({ x1: start, x2: P0, color: col[cur] }); return out; };
      const go = () => {
        const P1 = Math.min(p1, p0), N1 = Math.min(n1, n0), g = foil(p0, n0, P1, N1), z = zoneOf(g);
        const ys = Array.from({ length: 41 }, (_, i) => foil(p0, n0, p0 * i / 40, N1)).filter(Number.isFinite), lo = Math.min(-1, ...ys), hi = Math.max(1, ...ys);
        pl.draw({ x: [0, p0], y: [Math.floor(lo) - 0.5, Math.ceil(hi) + 0.5], bands: bandsFor(p0, n0, N1), fns: [{ f: x => foil(p0, n0, x, N1), color: '#6d4bc2', width: 3.5 }], hlines: [{ y: 0, color: '#667085', label: 'gain 0' }], vlines: N1 > 0 ? [{ x: N1 * p0 / n0, label: 'same precision' }] : [], points: [{ x: P1, y: g, label: `gain = ${f3(g)}` }] });
        el.querySelector('.zv').innerHTML = z === 'ok' ? `<div class="zverdict z-ok">${L2(`✅ <b>Good condition</b>: the rule gets purer and keeps ${P1} positives.`, `✅ <b>Nalla condition</b>: rule pure aagi ${P1} positives-a vechukkudhu.`)}</div>`
          : z === 'mid' ? `<div class="zverdict z-mid">${L2('⚠ <b>Small gain</b>: it helps a little; look for a better condition first.', '⚠ <b>Chinna gain</b>: konjam help; modhalla innum nalla condition thedunga.')}</div>`
          : `<div class="zverdict z-bad">${L2('❌ <b>Not safe to add</b>: the precision does not rise (or no positive is left).', '❌ <b>Add panna safe illa</b>: precision yeralai (illa positive meedhi illa).')}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">FOIL = ${f3(g)}</div>` + (P1 > 0 ? tex(`${P1}\\left(\\log_2\\tfrac{${P1}}{${P1 + N1}} - \\log_2\\tfrac{${p0}}{${p0 + n0}}\\right) = ${P1}\\,(${f4(Math.log2(P1 / (P1 + N1)))} - (${f4(Math.log2(p0 / (p0 + n0)))})) = ${f4(g)}`) : `<p>${L2('p₁ = 0: no positive is covered, the gain is 0 (we never take log₂ 0).', 'p₁ = 0: positive cover aagala, gain 0 (log₂ 0 edukka maattom).')}</p>`)
          + `<p class="stepinfo">${L2(`Precision before ${f3(p0 / (p0 + n0))}, after ${P1 ? f3(P1 / (P1 + N1)) : '—'}.`, `Munnaadi precision ${f3(p0 / (p0 + n0))}, appuram ${P1 ? f3(P1 / (P1 + N1)) : '—'}.`)}</p>`;
        const ks = p0 <= 12 ? Array.from({ length: p0 + 1 }, (_, i) => i) : Array.from({ length: 11 }, (_, i) => Math.round(p0 * i / 10));
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>p₁</th><th>n₁</th><th>${L2('precision after', 'appuram precision')}</th><th>FOIL gain</th><th>zone</th></tr>${ks.map(k => { const gg = foil(p0, n0, k, N1); return `<tr class="${k === P1 ? 'cur' : ''}"><td>${k}</td><td>${N1}</td><td>${k ? f3(k / (k + N1)) : '—'}</td><td>${f3(gg)}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[zoneOf(gg)]}</td></tr>`; }).join('')}</table>`;
      };
      const S = el.querySelector('.sl');
      MK.slider(S, { label: 'p₀ (positives before)', min: 1, max: 20, step: 1, value: p0, fmt: v => String(v), onInput: v => { p0 = v; go(); } });
      MK.slider(S, { label: 'n₀ (negatives before)', min: 1, max: 20, step: 1, value: n0, fmt: v => String(v), onInput: v => { n0 = v; go(); } });
      MK.slider(S, { label: 'p₁ (positives after, ≤ p₀)', min: 0, max: 20, step: 1, value: p1, fmt: v => String(v), onInput: v => { p1 = v; go(); } });
      MK.slider(S, { label: 'n₁ (negatives after, ≤ n₀)', min: 0, max: 20, step: 1, value: n1, fmt: v => String(v), onInput: v => { n1 = v; go(); } });
      go();
      const cur = N1 => ({ x: [0, 5], y: [-3.5, 4.5], bands: bandsFor(5, 7, N1), fns: [{ f: x => foil(5, 7, x, N1), color: '#6d4bc2', width: 3.5 }], vlines: [] });
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · The empty rule.</b> p₀ = 5, n₀ = 7: precision 5/12 = 0.417. This is the level a condition must beat.', '<b>1 · Empty rule.</b> p₀ = 5, n₀ = 7: precision 5/12 = 0.417. Condition idha jeyikkanum.'), tex: R`\log_2\tfrac{5}{12} = -1.263`,
          draw: Object.assign(cur(2), { points: [] }) },
        { t: L2('<b>2 · Intern = Yes</b> keeps 4 positives and 2 negatives: gain 2.712.', '<b>2 · Intern = Yes</b> 4 positives, 2 negatives vechukkum: gain 2.712.'), tex: R`4\,(\log_2\tfrac46 + 1.263) = 2.712`,
          draw: Object.assign(cur(2), { points: [{ x: 4, y: 2.712, label: 'Intern=Yes 2.712' }] }) },
        { t: L2('<b>3 · CGPA = High</b> keeps 3 positives and 1 negative: purer (0.75), but gain only 2.544.', '<b>3 · CGPA = High</b> 3 positives, 1 negative: innum pure (0.75), aana gain 2.544 dhaan.'), tex: R`3\,(\log_2\tfrac34 + 1.263) = 2.544`,
          draw: Object.assign(cur(1), { points: [{ x: 3, y: 2.544, label: 'High 2.544' }] }) },
        { t: L2('<b>4 · A bad condition.</b> Intern = No keeps 1 positive and 5 negatives: precision falls to 1/6, gain is negative.', '<b>4 · Mosamaana condition.</b> Intern = No 1 positive, 5 negatives: precision 1/6-ku korayum, gain negative.'), tex: R`1\,(\log_2\tfrac16 + 1.263) = -1.322`,
          draw: Object.assign(cur(5), { points: [{ x: 1, y: -1.322, label: 'Intern=No −1.322', color: '#c9403a' }] }) },
        { t: L2('<b>5 · Where the gain is zero.</b> When the new precision equals the old one: p₁/(p₁ + n₁) = 5/12, e.g. p₁ = 5, n₁ = 7 (the condition changes nothing).', '<b>5 · Gain zero aagura idam.</b> Pudhu precision = pazhaya precision: p₁/(p₁ + n₁) = 5/12, e.g. p₁ = 5, n₁ = 7 (condition edhaiyum maathala).'), tex: R`\tfrac{p_1}{p_1+n_1} = \tfrac{p_0}{p_0+n_0} \Rightarrow \text{FOIL} = 0`,
          draw: Object.assign(cur(7), { points: [{ x: 5, y: 0, label: 'p₁ = 5, n₁ = 7: 0', left: true }] }) },
      ], { title: L2('The placement example on the gain curve', 'Placement example gain curve-la'), onEnd: go });
    } },

  { t: 'Grow one step by hand: your numbers', tag: 'Exam working',
    intro: { word: 'One step of PRISM (and FOIL), the exam way', plain: 'An exam question gives the rows the rule covers now and asks which condition to add. You list every candidate with p and t, compute p/t, break ties by p, and say whether the rule is finished.',
      maths: '(1) for each candidate: p, t, p/t → (2) largest p/t, tie → larger p → (3) if the chosen p/t = 1 the rule is perfect: stop; else add it and repeat on the covered rows. FOIL: p₁(log₂(p₁/t₁) − log₂(p₀/t₀)).',
      ml: 'This is exactly one round of the while loop in learn_one_rule, done by hand.',
      eg: 'Default numbers: step 1 on the placement data. PRISM chooses CGPA = High (3/4); FOIL chooses Intern = Yes (2.712).',
      tg: { plain: 'Exam question rule ippo cover panra rows-a kuduthu endha condition add pannanum nu kekkum. Ovvoru candidate-kkum p, t list panni, p/t kandupidichu, tie-ku p, rule mudinjudha nu sollanum.',
        maths: '(1) ovvoru candidate-kkum: p, t, p/t → (2) periya p/t, tie → periya p → (3) choose panna p/t = 1-na rule perfect: stop; illaatti add panni covered rows-la repeat. FOIL: p₁(log₂(p₁/t₁) − log₂(p₀/t₀)).',
        ml: 'Idhu learn_one_rule while loop-oda oru round, kaila pannadhu.',
        eg: 'Default numbers: placement data step 1. PRISM CGPA = High (3/4); FOIL Intern = Yes (2.712).' } },
    say: 'Type p₀ and n₀ (positives and negatives the rule covers now) and, for up to 7 candidate conditions, p (correct rows) and t (all rows covered). Every exam step appears below, with the PRISM choice, the FOIL choice and a verdict.',
    say_tg: 'p₀, n₀ (rule ippo cover panra positives, negatives), 7 candidate conditions varaikkum p (correct rows), t (cover aana ella rows) type pannunga. Exam steps ellam keezha varum: PRISM choice, FOIL choice, verdict.',
    widget(el){
      const DEF = P1[0].cands.map(c => [`${c.a}=${c.v}`, c.p, c.t]);
      el.innerHTML = `<div class="calcin"><label>p₀<input type="number" min="1" step="1" data-k="p0" value="5"></label><label>n₀<input type="number" min="0" step="1" data-k="n0" value="7"></label><br>${DEF.map(([nm, p, t], i) => `<label>${L2('condition', 'condition')} ${i + 1}<input data-k="c${i}" value="${nm}" style="width:9em"></label><label>p<input type="number" min="0" step="1" data-k="p${i}" value="${p}"></label><label>t<input type="number" min="0" step="1" data-k="t${i}" value="${t}"></label>`).join('<br>')}</div><div class="zv"></div><div class="mlwork"></div><div class="outlab">${L2('Your candidates (impact table: the PRISM choice is lit)', 'Unga candidates (impact table: PRISM choice light aagum)')}</div><div class="imp"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`), num = k => Math.max(0, Math.floor(+g(k).value || 0));
      const go = () => {
        const p0 = Math.max(1, num('p0')), n0 = num('n0');
        const cs = DEF.map((_, i) => ({ name: (g('c' + i).value || `c${i + 1}`).trim(), p: num('p' + i), t: num('t' + i) })).filter(c => c.t > 0);
        const box = el.querySelector('.mlwork');
        if (!cs.length){ box.innerHTML = `<p>${L2('Type some candidates (t > 0).', 'Konjam candidates type pannunga (t > 0).')}</p>`; el.querySelector('.zv').innerHTML = ''; el.querySelector('.imp').innerHTML = ''; return; }
        const bad = cs.filter(c => c.p > c.t || c.p > p0 || c.t - c.p > n0);
        cs.forEach(c => { c.g = foil(p0, n0, Math.min(c.p, c.t), Math.max(0, c.t - c.p)); });
        let best = null; cs.forEach(c => { if (betterPT(c, best)) best = c; });
        let fb = null; cs.forEach(c => { if (!fb || c.g > fb.g + 1e-12) fb = c; });
        const ties = cs.filter(c => c !== best && c.p * best.t === best.p * c.t);
        let h = bad.length ? `<div class="warn">${L2(`Check ${bad.map(c => c.name).join(', ')}: p must be ≤ t, p ≤ p₀ and t − p ≤ n₀.`, `${bad.map(c => c.name).join(', ')} check pannunga: p ≤ t, p ≤ p₀, t − p ≤ n₀ irukkanum.`)}</div>` : '';
        h += `<ol class="mh-steps"><li><div class="mh-st">${L2('The rule now:', 'Ippo rule:')}</div><div class="mh-sm">${tex(`\\tfrac{p_0}{p_0+n_0} = \\tfrac{${p0}}{${p0 + n0}} = ${f4(p0 / (p0 + n0))}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Accuracy of every candidate:', 'Ovvoru candidate-oda accuracy:')}</div>${cs.map(c => `<div class="mh-sm">${tex(`\\text{${c.name.replace(/[_{}\\]/g, ' ')}}:\\ \\tfrac{${c.p}}{${c.t}} = ${f4(c.p / c.t)}`)}</div>`).join('')}</li>`;
        h += `<li><div class="mh-st">${L2('Largest p/t (PRISM):', 'Periya p/t (PRISM):')}</div><div class="mh-sm">${esc(best.name)} = ${best.p}/${best.t}${ties.length ? ` — ${L2(`ties with ${ties.map(c => esc(c.name) + ' ' + c.p + '/' + c.t).join(', ')}: ${ties.some(c => c.p === best.p) ? 'equal p too, so the first is kept' : 'the larger p wins'}`, `${ties.map(c => esc(c.name) + ' ' + c.p + '/' + c.t).join(', ')}-oda tie: ${ties.some(c => c.p === best.p) ? 'p-um equal, so first-a vechukrom' : 'periya p jeyikkum'}`)}` : ''}</div></li>`;
        h += `<li><div class="mh-st">${L2('FOIL gain of every candidate:', 'Ovvoru candidate-oda FOIL gain:')}</div>${cs.map(c => `<div class="mh-sm">${esc(c.name)}: ${c.p ? tex(`${c.p}\\left(\\log_2\\tfrac{${c.p}}{${c.t}} - \\log_2\\tfrac{${p0}}{${p0 + n0}}\\right) = ${f4(c.g)}`, false) : L2('p = 0 → gain 0', 'p = 0 → gain 0')}</div>`).join('')}<div class="mh-sm">${L2('Largest FOIL gain:', 'Periya FOIL gain:')} <b>${esc(fb.name)}</b> (${f3(fb.g)})</div></li></ol>`;
        h += `<div class="mh-ans">PRISM: ${L2('add', 'add')} ${esc(best.name)} (${best.p}/${best.t}) · FOIL: ${L2('add', 'add')} ${esc(fb.name)}</div>`;
        box.innerHTML = h;
        const a = best.p / best.t;
        el.querySelector('.zv').innerHTML = a === 1 ? `<div class="zverdict z-ok">${L2(`✅ The chosen condition makes the rule <b>perfect</b> (${best.p}/${best.t}): PRISM stops growing this rule${best.t < 3 ? ', but it rests on very few rows, so check it on validation data' : ''}.`, `✅ Choose panna condition rule-a <b>perfect</b> aakkudhu (${best.p}/${best.t}): PRISM indha rule-a valarpadha nirutthum${best.t < 3 ? ', aana romba kammi rows, validation data-la check pannunga' : ''}.`)}</div>`
          : a >= 0.6 ? `<div class="zverdict z-mid">${L2(`⚠ Accuracy ${f3(a)} &lt; 1: add the condition and grow again on the ${best.t} covered rows.`, `⚠ Accuracy ${f3(a)} &lt; 1: condition add panni ${best.t} covered rows-la thirumba valarkkanum.`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ Even the best condition is only ${f3(a)} accurate: the rule is far from finished (or the data is noisy).`, `❌ Best condition-um ${f3(a)} accurate dhaan: rule mudiya romba dhooram (illa data noisy).`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('condition', 'condition')}</th><th>p/t</th><th>Laplace</th><th>FOIL</th><th>${L2('choice', 'choice')}</th></tr>${cs.map(c => `<tr class="${c === best ? 'cur' : ''}"><td>${esc(c.name)}</td><td>${c.p}/${c.t} = ${f3(c.p / c.t)}</td><td>${f3(lap(c.p, c.t))}</td><td>${f3(c.g)}</td><td>${c === best ? 'PRISM' : ''}${c === fb ? (c === best ? ' + ' : '') + 'FOIL' : ''}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },

  { t: 'Beam width k', tag: 'Search',
    intro: { word: 'Beam search for one rule', plain: 'Instead of following only the best partial rule (greedy), keep the k best ones, grow all of them, and keep the k best again.',
      maths: `${T(R`\text{Beam}_{i+1} = \text{top}_k\{R \wedge c\}`)}. k = 1 is greedy. The work grows roughly in proportion to k.`,
      ml: 'CN2 and Mitchell\'s LEARN-ONE-RULE use a beam (k around 5–10 in practice).',
      eg: 'Placement data: k = 1 finds High ∧ Intern = Yes (2/2, 11 rules scored); k = 2 finds Intern = Yes ∧ Comm = Good (3/3, 15 scored).',
      tg: { plain: 'Best partial rule onnai mattum follow pannaama (greedy), k best-a vechu, ellathaiyum valarthu, thirumba k best-a vechukkradhu.',
        maths: `${T(R`\text{Beam}_{i+1} = \text{top}_k\{R \wedge c\}`)}. k = 1 = greedy. Vela kittatthatta k-ku proportional-aa yerum.`,
        ml: 'CN2, Mitchell-oda LEARN-ONE-RULE beam use pannum (practice-la k 5–10 maadhiri).',
        eg: 'Placement data: k = 1 High ∧ Intern = Yes (2/2, 11 rules score); k = 2 Intern = Yes ∧ Comm = Good (3/3, 15 score).' } },
    say: 'Move <b>k</b>. The beam search runs on the 12 students; you see the beam after each step, the best rule found, and how many rules had to be scored. The zones say when the beam is too narrow or needlessly wide.',
    say_tg: '<b>k</b>-a nagatthunga. 12 students-la beam search odum; ovvoru step-kkum appuram beam, kidaicha best rule, evlo rules score pannanum nu paappeenga. Beam romba narrow-aa illa thevai illaama wide-aa nu zones sollum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('k = 2–3: finds the best rule cheaply', 'k = 2–3: best rule-a cheap-aa kandupidikkum')}</span><span class="z-mid">⚠ ${L2('k = 1 (greedy): may miss it', 'k = 1 (greedy): miss pannalaam')}</span><span class="z-bad">❌ ${L2('k large: more work, no better rule here', 'periya k: adhiga vela, inga nalla rule illa')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Beam width and its effect (impact table)', 'Beam width-um adhoda effect-um (impact table)')}</div><div class="imp"></div>`;
      const RES = [1, 2, 3, 4].map(k => Object.assign({ k }, beamSearch(PL, 'Yes', PL_N, k)));
      const zone = k => k === 1 ? 'mid' : k <= 3 ? 'ok' : 'bad';
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.5, 4.5], y: [0, 26], xlabel: 'beam width k', ylabel: 'candidate rules scored', bands: [{ x1: 0.5, x2: 1.5, color: '#d97706', label: '⚠ greedy' }, { x1: 1.5, x2: 3.5, color: '#0f766e', label: '✅' }, { x1: 3.5, x2: 4.5, color: '#c9403a', label: '❌ costly' }] });
      let k = 2;
      const go = () => {
        const r = RES[k - 1];
        pl.draw({ segs: RES.slice(1).map((x, i) => ({ x1: RES[i].k, y1: RES[i].scored, x2: x.k, y2: x.scored, color: '#2e44b8', width: 2.5 })), points: RES.map(x => ({ x: x.k, y: x.scored, color: x.k === k ? '#d97706' : '#2e44b8', label: `${x.scored} → ${ptTxt(x.best)}` })) });
        el.querySelector('.zv').innerHTML = zone(k) === 'ok' ? `<div class="zverdict z-ok">${L2(`✅ k = ${k} finds the best rule (${ptTxt(r.best)}) after scoring ${r.scored} rules.`, `✅ k = ${k} ${r.scored} rules score panni best rule (${ptTxt(r.best)}) kandupidikkum.`)}</div>`
          : zone(k) === 'mid' ? `<div class="zverdict z-mid">${L2(`⚠ Greedy: only ${r.scored} rules scored, but its rule covers ${r.best.p} students instead of 3.`, `⚠ Greedy: ${r.scored} rules dhaan score, aana adhoda rule 3 badhilaa ${r.best.p} students-a dhaan cover pannum.`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ k = ${k}: ${r.scored} rules scored for the same rule as k = 2. On big data a very wide beam is slow and can find rules that fit by luck.`, `❌ k = ${k}: k = 2-oda adhe rule-ku ${r.scored} rules score. Periya data-la romba wide beam slow, luck-aala fit aagura rules kidaikkalaam.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = r.steps.map((s, i) => `<p><b>${L2('Step', 'Step')} ${i + 1}</b> — ${L2(`${s.cands.length} new rules scored, keep the best ${s.top.length}:`, `${s.cands.length} pudhu rules score, best ${s.top.length} vechukko:`)}<br>${s.top.map(c => `<code>${c.rule.map(x => x.join('=')).join(' ∧ ')}</code> ${ptTxt(c)}`).join('<br>')}</p>`).join('') + `<div class="mh-ans">${L2('Best rule', 'Best rule')}: ${ruleTxt(r.best.rule, 'Yes')} (${ptTxt(r.best)})</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>k</th><th>${L2('rules scored', 'score aana rules')}</th><th>${L2('best rule found', 'kidaicha best rule')}</th><th>p/t</th><th>zone</th></tr>${RES.map(x => `<tr class="${x.k === k ? 'cur' : ''}"><td>${x.k}</td><td>${x.scored}</td><td>${x.best.rule.map(c => c.join(' = ')).join(' ∧ ')}</td><td>${ptTxt(x.best)}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[zone(x.k)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'k (beam width)', min: 1, max: 4, step: 1, value: k, fmt: v => String(v), onInput: v => { k = v; go(); } });
      go();
    } },

  { t: 'Prune a rule with a validation set', tag: 'Overfitting',
    intro: { word: 'Rule pruning (reduced-error pruning)', plain: 'Cut the last conditions of a rule if they make it worse on rows it has never seen.',
      maths: `Score on the validation (prune) set ${T(R`v = \frac{p-n}{p+n}`)}; keep the prefix of the rule with the largest v.`,
      ml: 'RIPPER grows every rule on 2/3 of the data and prunes it on the other 1/3 with exactly this score.',
      eg: 'Loan rule with 4 conditions: v = 0.400, 0.714, 0.600, 0.429 for 1, 2, 3, 4 conditions → keep 2.',
      tg: { plain: 'Rule paakkaadha rows-la rule-a mosamaakkura kadaisi conditions-a vettidunga.',
        maths: `Validation (prune) set-la score ${T(R`v = \frac{p-n}{p+n}`)}; periya v irukura rule prefix-a vechukkonga.`,
        ml: 'RIPPER ovvoru rule-ayum data-la 2/3-la valarthu, matha 1/3-la idhe score-aal prune pannum.',
        eg: '4 conditions loan rule: 1, 2, 3, 4 conditions-ku v = 0.400, 0.714, 0.600, 0.429 → 2 vechukko.' } },
    say: 'Move the slider to keep 1, 2, 3 or all 4 conditions of the grown loan rule. Blue = training accuracy (always rising), orange = validation accuracy, purple = the pruning score v. The zones show under-fitting, the sweet spot and over-fitting.',
    say_tg: 'Valartha loan rule-la 1, 2, 3 illa 4 conditions-um vechukka slider-a nagatthunga. Blue = training accuracy (eppovum yerum), orange = validation accuracy, purple = pruning score v. Zones: under-fitting, sweet spot, over-fitting.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Best validation score: keep', 'Best validation score: vechukko')}</span><span class="z-mid">⚠ ${L2('Too general: many mistakes', 'Romba general: niraiya mistakes')}</span><span class="z-bad">❌ ${L2('Too specific: fits noise', 'Romba specific: noise-ku fit')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Every length of the rule (impact table)', 'Rule-oda ovvoru length-um (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.5, 4.5], y: [0.3, 1.05], xlabel: 'conditions kept', ylabel: 'score', bands: [{ x1: 0.5, x2: 1.5, color: '#d97706', label: '⚠ too general' }, { x1: 1.5, x2: 2.5, color: '#0f766e', label: '✅ best' }, { x1: 2.5, x2: 4.5, color: '#c9403a', label: '❌ overfit' }] });
      const line = (vals, color) => vals.slice(1).map((v, i) => ({ x1: i + 1, y1: vals[i], x2: i + 2, y2: v, color, width: 2.5 }));
      const TR = PRUNE.map(s => acc(s.tr)), VA = PRUNE.map(s => acc(s.va)), VM = PRUNE.map(s => pm(s.va));
      let L = 4;
      const go = () => {
        const s = PRUNE[L - 1];
        pl.draw({ segs: [...line(TR, '#2e44b8'), ...line(VA, '#d97706'), ...line(VM, '#6d4bc2')], points: [...TR.map((v, i) => ({ x: i + 1, y: v, color: '#2e44b8', r: i + 1 === L ? 7 : 4 })), ...VA.map((v, i) => ({ x: i + 1, y: v, color: '#d97706', r: i + 1 === L ? 7 : 4 })), ...VM.map((v, i) => ({ x: i + 1, y: v, color: '#6d4bc2', r: i + 1 === L ? 7 : 4, label: i + 1 === L ? `v = ${f3(v)}` : '' }))], texts: [{ x: 4.4, y: 1.0, t: 'train', color: '#2e44b8', anchor: 'end' }, { x: 4.4, y: 0.76, t: 'validation', color: '#d97706', anchor: 'end' }, { x: 4.4, y: 0.47, t: 'v = (p−n)/(p+n)', color: '#6d4bc2', anchor: 'end' }] });
        el.querySelector('.zv').innerHTML = L === 2 ? `<div class="zverdict z-ok">${L2('✅ <b>Best</b>: validation accuracy 0.857 and v = 0.714 are the highest. Keep this rule.', '✅ <b>Best</b>: validation accuracy 0.857, v = 0.714 dhaan adhigam. Indha rule-a vechukkonga.')}</div>`
          : L === 1 ? `<div class="zverdict z-mid">${L2('⚠ <b>Too general</b>: 6 mistakes in 20 validation customers. Adding Job = Govt helps.', '⚠ <b>Romba general</b>: 20 validation customers-la 6 mistakes. Job = Govt add panna help aagum.')}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ <b>Over-fitted</b>: training accuracy ${f3(TR[L - 1])} looks great, but validation falls to ${f3(VA[L - 1])}. Prune the last ${L - 2} condition(s).`, `❌ <b>Over-fit</b>: training accuracy ${f3(TR[L - 1])} super-aa theriyudhu, aana validation ${f3(VA[L - 1])}-ku korayudhu. Kadaisi ${L - 2} condition(s)-a prune pannunga.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<p><b>IF</b> ${PRUNE.slice(0, L).map(x => x.c).join(' <b>AND</b> ')} <b>THEN</b> repaid</p>${tex(`\\text{train acc} = \\tfrac{${s.tr[0]}}{${s.tr[0] + s.tr[1]}} = ${f4(TR[L - 1])}`)}${tex(`\\text{validation acc} = \\tfrac{${s.va[0]}}{${s.va[0] + s.va[1]}} = ${f4(VA[L - 1])}`)}${tex(`v = \\tfrac{${s.va[0]} - ${s.va[1]}}{${s.va[0]} + ${s.va[1]}} = ${f4(VM[L - 1])}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('conditions', 'conditions')}</th><th>train p/n</th><th>train acc</th><th>val p/n</th><th>val acc</th><th>v</th><th>zone</th></tr>${PRUNE.map((x, i) => `<tr class="${i + 1 === L ? 'cur' : ''}"><td>${i + 1}</td><td>${x.tr.join(' / ')}</td><td>${f3(TR[i])}</td><td>${x.va.join(' / ')}</td><td>${f3(VA[i])}</td><td>${f3(VM[i])}</td><td>${i === 1 ? '✅' : i === 0 ? '⚠' : '❌'}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'conditions kept', min: 1, max: 4, step: 1, value: L, fmt: v => String(v), onInput: v => { L = v; go(); } });
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'covers() and the p/t of every first condition', kind: 'Data written in the code',
    say: 'The 12 students are <b>written into the code</b>. First <code>covers</code> is tried on one student, then the program counts p and t for every possible first condition and keeps the best by <code>(p / t, p)</code>, exactly step 1 of PRISM. Press <b>Trace step by step</b> to watch <code>best_key</code> change.',
    say_tg: '12 students <b>code-laye ezhudhirukku</b>. Modhalla oru student mela <code>covers</code> try pannum, appuram ovvoru first condition-kkum p, t count panni <code>(p / t, p)</code>-aal best-a vechukkum: sariyaa PRISM step 1. <code>best_key</code> maaradha paakka <b>Trace step by step</b> press pannunga.',
    code: `${PY_DATA}

${PY_COVERS}

print(covers([("CGPA", "High"), ("Intern", "Yes")], rows[0]))   # S1
print(covers([("CGPA", "High"), ("Intern", "Yes")], rows[2]))   # S3

target = "Yes"
best, best_key = None, (-1, -1)
for a in attrs:
    for v in sorted(set(r[a] for r in rows)):
        t = sum(1 for r in rows if r[a] == v)
        p = sum(1 for r in rows if r[a] == v and r["class"] == target)
        print(f"{a} = {v}: p = {p}, t = {t}, p/t = {p / t:.3f}")
        if (p / t, p) > best_key:
            best, best_key = (a, v), (p / t, p)
print("PRISM adds:", best[0], "=", best[1])`,
    vars: [['rows', 'the 12 students as dictionaries', '<code>dict(zip(names, line.split()))</code>', 'S1 … S12'], ['a, v', 'the condition being tried: attribute a = value v', 'two loops: every attribute, every value seen', 'A = v'], ['t', 'rows covered by the condition', '<code>sum(1 for r in rows if r[a] == v)</code>', 't, e.g. High: 4'], ['p', 'covered rows that are placed', 'the same sum with <code>r["class"] == target</code>', 'p, e.g. High: 3'], ['best_key', 'the best (p/t, p) so far', 'replaced only by a strictly larger tuple', '(0.75, 3)'], ['best', 'the condition PRISM adds', 'kept together with best_key', 'CGPA = High']],
    vars_tg: [['12 students dictionaries-aa', '<code>dict(zip(names, line.split()))</code>'], ['try aagura condition: attribute a = value v', 'rendu loops: ovvoru attribute, paatha ovvoru value'], ['condition cover panra rows', '<code>sum(1 for r in rows if r[a] == v)</code>'], ['cover aana rows-la placed', 'adhe sum, <code>r["class"] == target</code>-oda'], ['ippo varaikkum best (p/t, p)', 'strictly periya tuple vandhaa mattum maarum'], ['PRISM add panra condition', 'best_key-oda serndhu vechukkapadum']],
    help: { problem: 'Placement data, target Yes. Does the rule High ∧ Intern = Yes cover S1 and S3? Then find p, t and p/t for every first condition and the one PRISM adds.',
      formulas: [[R`\text{acc} = \tfrac{p}{t},\quad c^{*} = \arg\max (\tfrac{p}{t}, p)`, L2s('PRISM\'s choice', 'PRISM choice')]],
      steps: [['S1 = (High, Yes, Good): both conditions true.', R`\text{covers} = \text{True}`], ['S3 = (High, No, Good): Intern fails.', R`\text{covers} = \text{False}`], ['CGPA values (sorted: High, Low, Medium).', R`\tfrac34 = 0.750,\ \tfrac14,\ \tfrac14`], ['Intern and Comm.', R`\text{No } \tfrac16,\ \text{Yes } \tfrac46,\ \text{Good } \tfrac46,\ \text{Poor } \tfrac16`], ['Largest tuple.', R`(0.75, 3) \Rightarrow \text{CGPA} = \text{High}`]],
      answer: 'True, False; PRISM adds CGPA = High (3/4 = 0.750).',
      tg: { problem: 'Placement data, target Yes. High ∧ Intern = Yes rule S1, S3-a cover pannudha? Appuram ovvoru first condition-kkum p, t, p/t, PRISM add panra condition kandupidinga.',
        steps: ['S1 = (High, Yes, Good): rendu condition-um true.', 'S3 = (High, No, Good): Intern fail.', 'CGPA values (sorted: High, Low, Medium).', 'Intern, Comm.', 'Periya tuple.'],
        answer: 'True, False; PRISM CGPA = High (3/4 = 0.750) add pannum.' } } },

  { t: 'PRISM: the whole covering loop and a decision list', kind: 'Data written in the code',
    say: 'The complete algorithm: <code>learn_one_rule</code> (inner loop) inside <code>sequential_covering</code> (outer loop). The program prints each rule with its p/t on the rows it was learnt on, the decision list, and the answers for four new students. (This program is long for the step tracer; press <b>Run</b>.)',
    say_tg: 'Mottha algorithm: <code>sequential_covering</code> (outer loop)-kulla <code>learn_one_rule</code> (inner loop). Program ovvoru rule-ayum adhu kathukitta rows-la p/t-oda, decision list-a, naalu pudhu students-oda answers-a print pannum. (Step tracer-ku idhu periya program; <b>Run</b> press pannunga.)',
    code: `${PY_DATA}

${PY_COVERS}

${PY_LEARN}

def sequential_covering(rows, target, attrs):
    rules = []
    left = rows
    while any(r["class"] == target for r in left):
        rule = learn_one_rule(left, target, attrs)
        cov = [r for r in left if covers(rule, r)]
        p = sum(1 for r in cov if r["class"] == target)
        print(f"learnt on {len(left)} rows: {rule}  ({p}/{len(cov)})")
        rules.append(rule)
        left = [r for r in left if not covers(rule, r)]
    return rules

def show(rule, target):
    return "IF " + " AND ".join(a + " = " + v for a, v in rule) + " THEN " + target

def classify(rules, row, target, default):
    for rule in rules:
        if covers(rule, row):
            return target
    return default

rules = sequential_covering(rows, "Yes", attrs)
print()
for i, rule in enumerate(rules, 1):
    print(f"{i}. {show(rule, 'Yes')}")
print(f"{len(rules) + 1}. ELSE No")
print()
new = [("N1", "Medium", "Yes", "Good"), ("N2", "High", "No", "Poor"),
       ("N3", "Low", "Yes", "Good"), ("N4", "High", "Yes", "Poor")]
for sid, c, i, m in new:
    row = {"CGPA": c, "Intern": i, "Comm": m}
    print(sid, "->", classify(rules, row, "Yes", "No"))`,
    vars: [['left', 'rows not yet covered by any rule', 'starts as all rows; covered rows removed after each rule', 'E: 12 → 10 → 8 → 7'], ['rule', 'one rule = list of (attribute, value)', '<code>learn_one_rule(left, ...)</code>', 'R₁, R₂, R₃'], ['cov, p', 'rows the new rule covers, and how many are placed', 'list comprehension + sum', '2/2, 2/2, 1/1'], ['rules', 'the decision list', '<code>rules.append(rule)</code>', '3 rules'], ['row', 'a new student', 'a dictionary built from the tuple', 'N1 … N4'], ['classify(...)', 'answer of the first rule that fires, else the default', 'loop over rules in order', 'Yes, No, Yes, Yes']],
    vars_tg: [['endha rule-um innum cover pannaadha rows', 'ella rows-la start; ovvoru rule-kkum appuram covered rows remove'], ['oru rule = (attribute, value) list', '<code>learn_one_rule(left, ...)</code>'], ['pudhu rule cover panra rows, adhula placed evlo', 'list comprehension + sum'], ['decision list', '<code>rules.append(rule)</code>'], ['oru pudhu student', 'tuple-la irundhu dictionary'], ['fire aagura first rule answer, illaatti default', 'rules mela order-la loop']],
    help: { problem: 'Run PRISM for class Yes on the placement data, print the decision list, and classify N1 … N4.',
      formulas: [[R`E_{i+1} = E_i - \text{covered}(R_i)`, L2s('remove the covered rows', 'covered rows remove')]],
      steps: [['Rule 1 on 12 rows.', R`\text{High} \wedge \text{Intern=Yes}:\ \tfrac22`], ['Rule 2 on 10 rows.', R`\text{Good} \wedge \text{Intern=Yes}:\ \tfrac22`], ['Rule 3 on 8 rows.', R`\text{High} \wedge \text{Good}:\ \tfrac11`], ['7 rows left, none placed: stop.', R`p(E_4) = 0`], ['New students.', R`N1 \to R_2,\ N2 \to \text{default},\ N3 \to R_2,\ N4 \to R_1`]],
      answer: '3 rules + ELSE No; N1 Yes, N2 No, N3 Yes, N4 Yes.',
      tg: { problem: 'Placement data-la class Yes-ku PRISM odavittu, decision list print panni, N1 … N4-a classify pannunga.',
        steps: ['12 rows-la rule 1.', '10 rows-la rule 2.', '8 rows-la rule 3.', '7 rows meedhi, placed yaarum illa: stop.', 'Pudhu students.'],
        answer: '3 rules + ELSE No; N1 Yes, N2 No, N3 Yes, N4 Yes.' } } },

  { t: 'FOIL gain instead of p/t', kind: 'Data written in the code',
    say: 'Same covering loop, but every condition is scored with <b>FOIL gain</b>. The program prints the gains of the first step (compare them with p/t) and the rules FOIL learns. FOIL needs only one rule for 3 of the 5 placed students. (Press <b>Run</b>.)',
    say_tg: 'Adhe covering loop, aana ovvoru condition-um <b>FOIL gain</b>-aal score aagum. Program first step gains-a (p/t-oda compare pannunga), FOIL kathukkura rules-a print pannum. 5 placed-la 3 perukku FOIL-ku oru rule podhum. (<b>Run</b> press pannunga.)',
    code: `import math

${PY_DATA}

${PY_COVERS}

${PY_FOIL}

def learn_one_rule_foil(rows, target, attrs):
    rule = []
    covered = rows
    while len(rule) < len(attrs) and any(r["class"] != target for r in covered):
        p0 = sum(1 for r in covered if r["class"] == target)
        n0 = len(covered) - p0
        best, best_gain = None, None
        for a in attrs:
            if a in [c[0] for c in rule]:
                continue
            for v in sorted(set(r[a] for r in covered)):
                p1 = sum(1 for r in covered if r[a] == v and r["class"] == target)
                n1 = sum(1 for r in covered if r[a] == v) - p1
                g = foil_gain(p0, n0, p1, n1)
                if not rule:
                    print(f"  {a} = {v}: p1 = {p1}, n1 = {n1}, gain = {g:.4f}")
                if best_gain is None or g > best_gain:
                    best, best_gain = (a, v), g
        rule.append(best)
        covered = [r for r in covered if covers(rule, r)]
    return rule

left, rules = rows, []
while any(r["class"] == "Yes" for r in left):
    print("rows left:", len(left))
    rule = learn_one_rule_foil(left, "Yes", attrs)
    print("  rule:", rule)
    rules.append(rule)
    left = [r for r in left if not covers(rule, r)]
print("FOIL learnt", len(rules), "rules")`,
    vars: [['p0, n0', 'positives and negatives the rule covers before the new condition', 'counted on <code>covered</code>', '5, 7 for the empty rule'], ['p1, n1', 'positives and negatives after adding a = v', 'two sums', 'Intern = Yes: 4, 2'], ['g', 'FOIL gain of a = v', '<code>foil_gain(p0, n0, p1, n1)</code>', '2.7123'], ['best_gain', 'largest gain so far', 'replaced only when g is larger', '2.7123'], ['rules', 'the rules FOIL learns', 'outer covering loop', '3 rules']],
    vars_tg: [['pudhu condition-ku munnaadi rule cover panra positives, negatives', '<code>covered</code>-la count'], ['a = v add panna appuram positives, negatives', 'rendu sums'], ['a = v-oda FOIL gain', '<code>foil_gain(p0, n0, p1, n1)</code>'], ['ippo varaikkum periya gain', 'g periyadha irundhaa mattum maarum'], ['FOIL kathukkura rules', 'outer covering loop']],
    help: { problem: 'Learn rules for Yes on the placement data with FOIL gain. Compare the first-step gains with p/t.',
      formulas: [[R`\text{FOIL} = p_1\left(\log_2\tfrac{p_1}{p_1+n_1} - \log_2\tfrac{p_0}{p_0+n_0}\right)`, L2s('FOIL gain', 'FOIL gain')]],
      steps: [['Empty rule.', R`\log_2\tfrac{5}{12} = -1.2630`], ['CGPA = High.', R`3(-0.4150 + 1.2630) = 2.5440`], ['Intern = Yes and Comm = Good.', R`4(-0.5850 + 1.2630) = 2.7123`], ['Step 2 inside Intern = Yes: Comm = Good.', R`3(0 + 0.5850) = 1.7549`], ['First FOIL rule.', R`\text{Intern=Yes} \wedge \text{Comm=Good}:\ \tfrac33`]],
      answer: 'FOIL\'s first rule covers 3 placed students (S1, S5, S9); the remaining 2 (S2, S3) need two more rules.',
      tg: { problem: 'Placement data-la Yes-ku FOIL gain vechu rules kathukkonga. First step gains-a p/t-oda compare pannunga.',
        steps: ['Empty rule.', 'CGPA = High.', 'Intern = Yes, Comm = Good.', 'Intern = Yes-kulla step 2: Comm = Good.', 'First FOIL rule.'],
        answer: 'FOIL-oda first rule 3 placed students-a (S1, S5, S9) cover pannum; meedhi 2 perukku (S2, S3) innum rendu rules.' } } },

  { t: 'Contact lenses with pandas: rules for every class', kind: 'Library: pandas',
    say: 'The 24 contact-lens patients in a <b>pandas DataFrame</b>. PRISM is run once <b>for each class</b> (hard, soft, none) using boolean masks; the program prints every rule with its p/t. Compare the hard rules with the slides. (First run loads pandas; press <b>Run</b>.)',
    say_tg: '24 contact-lens patients oru <b>pandas DataFrame</b>-la. Boolean masks vechu <b>ovvoru class-kkum</b> (hard, soft, none) PRISM oru thadava odum; ovvoru rule-ayum p/t-oda print pannum. Hard rules-a slides-oda compare pannunga. (First run pandas load aagum; <b>Run</b> press pannunga.)',
    code: `import pandas as pd

ages = ["young"] * 8 + ["pre-presbyopic"] * 8 + ["presbyopic"] * 8
spec = (["myope"] * 4 + ["hypermetrope"] * 4) * 3
astig = (["no"] * 2 + ["yes"] * 2) * 6
tears = ["reduced", "normal"] * 12
lens = ["none", "soft", "none", "hard", "none", "soft", "none", "hard",
        "none", "soft", "none", "hard", "none", "soft", "none", "none",
        "none", "none", "none", "hard", "none", "soft", "none", "none"]
df = pd.DataFrame({"age": ages, "spectacle": spec, "astigmatism": astig,
                   "tears": tears, "lens": lens})
attrs = ["age", "spectacle", "astigmatism", "tears"]
print(df["lens"].value_counts().to_dict())

def learn_one_rule(data, target):
    rule = []
    covered = data
    while len(rule) < len(attrs) and (covered["lens"] != target).any():
        best, best_key = None, (-1, -1)
        for a in attrs:
            if a in [c[0] for c in rule]:
                continue
            for v in sorted(covered[a].unique()):
                part = covered[covered[a] == v]
                t = len(part)
                p = int((part["lens"] == target).sum())
                if (p / t, p) > best_key:
                    best, best_key = (a, v), (p / t, p)
        rule.append(best)
        covered = covered[covered[best[0]] == best[1]]
    return rule

def mask(data, rule):
    m = pd.Series(True, index=data.index)
    for a, v in rule:
        m = m & (data[a] == v)
    return m

for target in ["hard", "soft", "none"]:
    left = df
    print("class", target)
    while (left["lens"] == target).any():
        rule = learn_one_rule(left, target)
        cov = left[mask(left, rule)]
        p = int((cov["lens"] == target).sum())
        print("   IF", " AND ".join(a + " = " + v for a, v in rule), f"THEN {target}  ({p}/{len(cov)})")
        left = left[~mask(left, rule)]`,
    vars: [['df', 'the 24 patients (5 columns)', 'built from lists with pandas', 'Cendrowska\'s table'], ['covered', 'rows the rule-so-far covers', 'filtered with <code>covered[a] == v</code>', '24 → 12 → 6 → 3 (hard)'], ['part', 'covered rows with a = v', 'boolean mask', 't'], ['p', 'rows of part with the target lens', '<code>(part["lens"] == target).sum()</code>', 'p'], ['mask(left, rule)', 'True for every row the rule covers', 'AND of one mask per condition', 'covered rows'], ['left', 'rows not yet covered for this class', '<code>left[~mask(left, rule)]</code>', '24 → 21 → 20']],
    vars_tg: [['24 patients (5 columns)', 'pandas-la lists-la irundhu'], ['ippo varaikkum rule cover panra rows', '<code>covered[a] == v</code>-aal filter'], ['a = v irukura covered rows', 'boolean mask'], ['part-la target lens rows', '<code>(part["lens"] == target).sum()</code>'], ['rule cover panra ovvoru row-kkum True', 'ovvoru condition-kkum oru mask, AND'], ['indha class-ku innum cover aagaadha rows', '<code>left[~mask(left, rule)]</code>']],
    help: { problem: 'Learn PRISM rules for hard, soft and none on the contact-lens data.',
      formulas: [[R`\arg\max_c \left(\tfrac{p}{t}, p\right)`, L2s('PRISM choice at every step', 'ovvoru step-layum PRISM choice')]],
      steps: [['Class counts.', R`\text{none } 15,\ \text{soft } 5,\ \text{hard } 4`], ['hard: 2 rules.', R`\tfrac33,\ \tfrac11`], ['soft: 3 rules, the first is astigmatism = no ∧ tears = normal ∧ spectacle = hypermetrope.', R`\tfrac33,\ \tfrac11,\ \tfrac11`], ['none: the first rule is a single condition.', R`\text{tears} = \text{reduced}:\ \tfrac{12}{12}`], ['Total.', R`2 + 3 + 4 = 9 \text{ rules}`]],
      answer: '9 rules in all; IF tears = reduced THEN none covers half of the patients on its own.',
      tg: { problem: 'Contact-lens data-la hard, soft, none-ku PRISM rules kathukkonga.',
        steps: ['Class counts.', 'hard: 2 rules.', 'soft: 3 rules, first astigmatism = no ∧ tears = normal ∧ spectacle = hypermetrope.', 'none: first rule oru condition dhaan.', 'Mottham.'],
        answer: 'Mottham 9 rules; IF tears = reduced THEN none thaniyaave paadhi patients-a cover pannum.' } } },

  { t: 'Real-world: farm loans typed by the officer', kind: 'Data typed by the user',
    say: 'A cooperative bank officer <b>types</b> past farm loans: the column names, the number of rows, each row (values and the result), the class to explain, and a new farmer. The program learns a decision list with PRISM and classifies the new farmer. Change the input box (try a new farmer <code>Lease No Paddy</code>) and run again. (Press <b>Run</b>.)',
    say_tg: 'Oru cooperative bank officer pazhaya farm loans-a <b>type</b> pannuraanga: column names, rows ennikkai, ovvoru row (values, result), explain panna vendiya class, oru pudhu farmer. Program PRISM-aal decision list kathukittu pudhu farmer-a classify pannum. Input box-a maathi (pudhu farmer <code>Lease No Paddy</code> try pannunga) thirumba run pannunga. (<b>Run</b> press pannunga.)',
    input: `Land Irrigation Crop
8
Own Yes Paddy Repaid
Own Yes Cotton Repaid
Own No Paddy Repaid
Own No Cotton Repaid
Lease Yes Paddy Repaid
Lease Yes Cotton Default
Lease No Paddy Default
Lease No Cotton Default
Repaid
Lease Yes Paddy`,
    code: `${PY_COVERS}

${PY_LEARN}

attrs = input().split()
n = int(input())
rows = []
for i in range(n):
    parts = input().split()
    row = dict(zip(attrs, parts[:-1]))
    row["class"] = parts[-1]
    rows.append(row)
target = input().strip()
new = dict(zip(attrs, input().split()))

others = [r["class"] for r in rows if r["class"] != target]
default = max(set(others), key=others.count) if others else target
left, rules = rows, []
while any(r["class"] == target for r in left):
    rule = learn_one_rule(left, target, attrs)
    rules.append(rule)
    left = [r for r in left if not covers(rule, r)]

for i, rule in enumerate(rules, 1):
    print(f"{i}. IF", " AND ".join(a + " = " + v for a, v in rule), "THEN", target)
print(f"{len(rules) + 1}. ELSE", default)
answer = default
for rule in rules:
    if covers(rule, new):
        answer = target
        break
print("New farmer", new, "->", answer)`,
    vars: [['attrs', 'the column names typed on line 1', '<code>input().split()</code>', 'Land, Irrigation, Crop'], ['rows', 'the past loans as dictionaries', 'n lines; the last word is the class', '8 loans'], ['target', 'the class the rules explain', 'typed line', 'Repaid'], ['default', 'the most common other class', '<code>max(set(others), key=others.count)</code>', 'Default'], ['rules', 'the decision list', 'covering loop', 'Own (4/4); Yes ∧ Paddy (1/1)'], ['answer', 'prediction for the new farmer', 'first rule that covers it, else default', 'Repaid (rule 2)']],
    vars_tg: [['line 1-la type panna column names', '<code>input().split()</code>'], ['pazhaya loans dictionaries-aa', 'n lines; kadaisi word class'], ['rules explain panra class', 'type panna line'], ['adhigama vara matha class', '<code>max(set(others), key=others.count)</code>'], ['decision list', 'covering loop'], ['pudhu farmer-ku prediction', 'adha cover panra first rule, illaatti default']],
    help: { problem: '8 farm loans: Land (Own / Lease), Irrigation (Yes / No), Crop (Paddy / Cotton) → Repaid or Default. Learn rules for Repaid and classify Lease, Yes, Paddy.',
      steps: [['Step 1 on 8 rows: Land = Own is perfect.', R`\tfrac44 = 1`], ['Remove the 4 Own rows: 4 left, 1 Repaid.', R`8 - 4 = 4`], ['Rule 2, step 1: Irrigation = Yes 1/2 ties with Crop = Paddy 1/2 (same p), first wins.', R`\text{Irrigation} = \text{Yes}`], ['Step 2: Crop = Paddy.', R`\tfrac11`], ['New farmer (Lease, Yes, Paddy): rule 1 fails, rule 2 fires.', R`\text{Repaid}`]],
      answer: '1. IF Land = Own THEN Repaid; 2. IF Irrigation = Yes AND Crop = Paddy THEN Repaid; 3. ELSE Default. The new farmer → Repaid.',
      tg: { problem: '8 farm loans: Land (Own / Lease), Irrigation (Yes / No), Crop (Paddy / Cotton) → Repaid illa Default. Repaid-ku rules kathukittu Lease, Yes, Paddy-a classify pannunga.',
        steps: ['8 rows-la step 1: Land = Own perfect.', '4 Own rows remove: 4 meedhi, 1 Repaid.', 'Rule 2, step 1: Irrigation = Yes 1/2, Crop = Paddy 1/2 tie (adhe p), first jeyikkum.', 'Step 2: Crop = Paddy.', 'Pudhu farmer (Lease, Yes, Paddy): rule 1 fail, rule 2 fire.'],
        answer: '1. IF Land = Own THEN Repaid; 2. IF Irrigation = Yes AND Crop = Paddy THEN Repaid; 3. ELSE Default. Pudhu farmer → Repaid.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `def covers(rule, row):
    return all(row[a] == v for a, v in rule)

row = {"CGPA": "High", "Intern": "No", "Comm": "Good"}
print(covers([("CGPA", "High"), ("Comm", "Good")], row), covers([("Intern", "Yes")], row))`, opts: ['True False', 'True True', 'False False'], ans: 'True False',
    why: 'The first rule needs CGPA = High and Comm = Good: both true. The second needs Intern = Yes, but the row has No.',
    why_tg: 'First rule-ku CGPA = High, Comm = Good venum: rendum true. Rendaavadhu Intern = Yes kekkudhu, row-la No.' },
  { lv: 'b', code: `print(all([]), any([]))`, opts: ['True False', 'False False', 'True True'], ans: 'True False',
    why: 'all() of an empty list is True (no condition fails), any() of an empty list is False. So the empty rule [] covers every row: the most general rule.',
    why_tg: 'Empty list-ku all() True (endha condition-um fail aagala), any() False. Adhanaala empty rule [] ella row-ayum cover pannum: romba general rule.' },
  { lv: 'b', code: `cands = {"young": (1.0, 2), "myope": (1.0, 3), "normal": (0.667, 4)}
print(max(cands, key=cands.get))`, opts: ['myope', 'young', 'normal'], ans: 'myope',
    why: 'Tuples compare item by item: young and myope tie on accuracy 1.0, so p decides: 3 > 2. This is PRISM\'s tie-break.',
    why_tg: 'Tuples item by item compare aagum: young, myope accuracy 1.0-la tie, so p decide pannum: 3 > 2. Idhu PRISM tie-break.' },
  { lv: 'a', code: `rules = [[("CGPA", "High"), ("Intern", "Yes")], [("Comm", "Good"), ("Intern", "Yes")]]
row = {"CGPA": "Low", "Intern": "Yes", "Comm": "Good"}
answer = "No"
for i, rule in enumerate(rules, 1):
    if all(row[a] == v for a, v in rule):
        answer = "Yes (rule " + str(i) + ")"
        break
print(answer)`, opts: ['Yes (rule 2)', 'Yes (rule 1)', 'No'], ans: 'Yes (rule 2)',
    why: 'Rule 1 needs CGPA = High, so it fails. Rule 2 (Comm = Good and Intern = Yes) fires; break stops the search. A decision list is read in order.',
    why_tg: 'Rule 1-ku CGPA = High venum, fail. Rule 2 (Comm = Good, Intern = Yes) fire aagum; break search-a nirutthum. Decision list-a order-la padippom.' },
  { lv: 'a', code: `import math
p0, n0, p1, n1 = 4, 20, 4, 8
print(round(p1 * (math.log2(p1 / (p1 + n1)) - math.log2(p0 / (p0 + n0))), 3))`, opts: ['4.0', '1.0', '0.333'], ans: '4.0',
    why: 'Precision goes from 4/24 = 1/6 to 4/12 = 1/3: log₂(1/3) − log₂(1/6) = 1 bit saved per positive, times p₁ = 4 → 4.0. This is astigmatism = yes for class hard.',
    why_tg: 'Precision 4/24 = 1/6-la irundhu 4/12 = 1/3: log₂(1/3) − log₂(1/6) = positive-ku 1 bit save, × p₁ = 4 → 4.0. Idhu class hard-ku astigmatism = yes.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: `On the contact-lens data the rule <b>IF astigmatism = yes AND tears = normal THEN hard</b> covers 6 patients, 4 of them hard. What is its accuracy p/t? (3 decimals)`, ans: 0.667, tol: 0.002, unit: '', hint: 'p = 4 correct rows, t = 6 covered rows.',
    trap: v => Math.abs(v - 4 / 24) < 0.003 ? 'You divided by all 24 patients. t is only the rows the rule covers (6).' : '',
    steps: [['Count.', R`p = 4,\ t = 6`], ['Accuracy.', R`\tfrac{4}{6} = 0.667`]], answer: '0.667',
    tg: { q: `Contact-lens data-la <b>IF astigmatism = yes AND tears = normal THEN hard</b> rule 6 patients-a cover pannudhu, adhula 4 hard. Adhoda accuracy p/t enna? (3 decimals)`, hint: 'p = 4 correct rows, t = 6 covered rows.', steps: ['Count.', 'Accuracy.'], answer: '0.667', trap: 'Ella 24 patients-aal divide pannirukeenga. t = rule cover panra rows mattum (6).' } },
  { lv: 'b', q: `A rule covers <b>3 rows, all correct</b> (3/3). What is its Laplace estimate ${T(R`\tfrac{p+1}{t+2}`)} for two classes?`, ans: 0.8, tol: 0.002, unit: '', hint: '(3 + 1) / (3 + 2).',
    steps: [['Add 1 on top, 2 below.', R`\tfrac{3+1}{3+2} = \tfrac45`], ['Divide.', R`0.8`]], answer: '0.8 (less than 1, because 3 rows are little evidence)',
    tg: { q: `Oru rule <b>3 rows-a cover pannudhu, ellam correct</b> (3/3). Rendu classes-ku adhoda Laplace estimate ${T(R`\tfrac{p+1}{t+2}`)} enna?`, hint: '(3 + 1) / (3 + 2).', steps: ['Mela 1, keezha 2 add.', 'Divide.'], answer: '0.8 (1-a vida kammi, 3 rows kammi evidence)' } },
  { lv: 'a', q: `Contact lenses, class hard: the empty rule covers ${T(R`p_0 = 4,\ n_0 = 20`)}. Adding <b>astigmatism = yes</b> gives ${T(R`p_1 = 4,\ n_1 = 8`)}. Find the FOIL gain.`, ans: 4, tol: 0.01, unit: 'bits', hint: 'Precision 4/24 → 4/12. log₂(1/3) − log₂(1/6) = 1.',
    steps: [['Before.', R`\log_2\tfrac{4}{24} = -2.5850`], ['After.', R`\log_2\tfrac{4}{12} = -1.5850`], ['Gain.', R`4\,(-1.5850 + 2.5850) = 4.0`]], answer: '4.0 bits',
    tg: { q: `Contact lenses, class hard: empty rule ${T(R`p_0 = 4,\ n_0 = 20`)} cover pannudhu. <b>astigmatism = yes</b> add panna ${T(R`p_1 = 4,\ n_1 = 8`)}. FOIL gain kandupidinga.`, hint: 'Precision 4/24 → 4/12. log₂(1/3) − log₂(1/6) = 1.', steps: ['Munnaadi.', 'Appuram.', 'Gain.'], answer: '4.0 bits' } },
  { lv: 'a', q: `Placement data: empty rule ${T(R`p_0 = 5,\ n_0 = 7`)}. The condition <b>CGPA = High</b> covers 3 placed and 1 not placed. Find its FOIL gain (3 decimals).`, ans: 2.544, tol: 0.003, unit: 'bits', hint: 'log₂(3/4) = −0.4150, log₂(5/12) = −1.2630.',
    trap: v => Math.abs(v - 0.848) < 0.003 ? 'That is the bracket only. Multiply by p₁ = 3.' : Math.abs(v - 0.75) < 0.003 ? 'That is p/t, not the FOIL gain.' : '',
    steps: [['Before.', R`\log_2\tfrac{5}{12} = -1.2630`], ['After.', R`\log_2\tfrac34 = -0.4150`], ['Gain.', R`3\,(-0.4150 + 1.2630) = 2.544`]], answer: '2.544 bits',
    tg: { q: `Placement data: empty rule ${T(R`p_0 = 5,\ n_0 = 7`)}. <b>CGPA = High</b> condition 3 placed, 1 not placed-a cover pannudhu. Adhoda FOIL gain (3 decimals) kandupidinga.`, hint: 'log₂(3/4) = −0.4150, log₂(5/12) = −1.2630.', steps: ['Munnaadi.', 'Appuram.', 'Gain.'], answer: '2.544 bits', trap: 'Adhu bracket mattum. p₁ = 3-aal multiply pannunga.' } },
  { lv: 'a', q: `Same empty rule (${T(R`p_0 = 5,\ n_0 = 7`)}). The condition <b>Intern = No</b> covers 1 placed and 5 not placed. Find its FOIL gain (3 decimals, with sign).`, ans: -1.322, tol: 0.003, unit: 'bits', hint: 'log₂(1/6) = −2.5850. The precision falls, so the answer is negative.',
    trap: v => Math.abs(v - 1.322) < 0.003 ? 'Check the sign: precision falls from 0.417 to 0.167, so the gain is negative.' : '',
    steps: [['After.', R`\log_2\tfrac16 = -2.5850`], ['Bracket.', R`-2.5850 + 1.2630 = -1.3219`], ['Gain.', R`1 \times (-1.3219) = -1.322`]], answer: '−1.322 bits: never add this condition',
    tg: { q: `Adhe empty rule (${T(R`p_0 = 5,\ n_0 = 7`)}). <b>Intern = No</b> condition 1 placed, 5 not placed-a cover pannudhu. FOIL gain (3 decimals, sign-oda) kandupidinga.`, hint: 'log₂(1/6) = −2.5850. Precision korayudhu, so answer negative.', steps: ['Appuram.', 'Bracket.', 'Gain.'], answer: '−1.322 bits: indha condition-a add pannave koodaadhu', trap: 'Sign check pannunga: precision 0.417-la irundhu 0.167-ku korayudhu, so gain negative.' } },
  { lv: 'b', q: `A pruned rule covers <b>12 positive and 2 negative</b> rows of the validation (prune) set. Find RIPPER's pruning metric ${T(R`\tfrac{p-n}{p+n}`)} (3 decimals).`, ans: 0.714, tol: 0.002, unit: '', hint: '(12 − 2) / (12 + 2).',
    trap: v => Math.abs(v - 12 / 14) < 0.003 ? 'That is the accuracy p/(p + n). The metric subtracts n on top: (p − n)/(p + n).' : '',
    steps: [['Top.', R`12 - 2 = 10`], ['Bottom.', R`12 + 2 = 14`], ['Divide.', R`\tfrac{10}{14} = 0.714`]], answer: '0.714',
    tg: { q: `Prune panna oru rule validation (prune) set-la <b>12 positive, 2 negative</b> rows-a cover pannudhu. RIPPER pruning metric ${T(R`\tfrac{p-n}{p+n}`)} (3 decimals) kandupidinga.`, hint: '(12 − 2) / (12 + 2).', steps: ['Mela.', 'Keezha.', 'Divide.'], answer: '0.714', trap: 'Adhu accuracy p/(p + n). Metric mela n-a subtract pannum: (p − n)/(p + n).' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'PRISM step 3 for class hard', q: 'The rule is IF astigmatism = yes AND tears = normal (6 patients, 4 hard). Candidates: young 2/2, pre-presbyopic 1/2, myope 3/3, hypermetrope 1/3. Fill the boxes.',
    steps: [{ l: 'Accuracy of age = young:', pre: R`\tfrac22 =`, ans: 1, hint: '2 ÷ 2.' },
      { l: 'Accuracy of spectacle = myope:', pre: R`\tfrac33 =`, ans: 1, hint: '3 ÷ 3.' },
      { l: 'Accuracy of spectacle = hypermetrope:', pre: R`\tfrac13 =`, ans: 0.3333, tol: 0.001, hint: '1 ÷ 3.' },
      { l: 'Two candidates tie at 1. The tie-break compares p. p of the winner:', pre: R`\max(2,\ 3) =`, ans: 3, hint: 'The larger p wins: myope has 3.' }],
    answer: 'Add spectacle = myope: IF astigmatism = yes ∧ tears = normal ∧ spectacle = myope THEN hard (3/3).',
    tg: { t: 'Class hard-ku PRISM step 3', q: 'Rule IF astigmatism = yes AND tears = normal (6 patients, 4 hard). Candidates: young 2/2, pre-presbyopic 1/2, myope 3/3, hypermetrope 1/3. Boxes-a fill pannunga.',
      steps: ['age = young accuracy:', 'spectacle = myope accuracy:', 'spectacle = hypermetrope accuracy:', 'Rendu candidates 1-la tie. Tie-break p-a compare pannum. Jeyikkuradhoda p:'],
      hints: ['2 ÷ 2.', '3 ÷ 3.', '1 ÷ 3.', 'Periya p jeyikkum: myope-ku 3.'], answer: 'spectacle = myope add: IF astigmatism = yes ∧ tears = normal ∧ spectacle = myope THEN hard (3/3).' } },
  { lv: 'a', t: 'FOIL gain of Intern = Yes', q: 'Placement data, empty rule p₀ = 5, n₀ = 7. Intern = Yes covers p₁ = 4, n₁ = 2. Find the FOIL gain box by box (4 decimals).',
    steps: [{ l: 'Precision before:', pre: R`\tfrac{5}{12} =`, ans: 0.4167, tol: 0.0006, hint: '5 ÷ 12.' },
      { l: 'Its log base 2:', pre: R`\log_2 0.4167 =`, ans: -1.263, tol: 0.0015, hint: 'ln 0.4167 ÷ ln 2 = −0.8755 ÷ 0.6931.' },
      { l: 'Precision after:', pre: R`\tfrac{4}{6} =`, ans: 0.6667, tol: 0.0006, hint: '4 ÷ 6.' },
      { l: 'Its log base 2:', pre: R`\log_2 0.6667 =`, ans: -0.585, tol: 0.0015, hint: 'ln 0.6667 ÷ ln 2 = −0.4055 ÷ 0.6931.' },
      { l: 'FOIL gain:', pre: R`4\,(-0.5850 + 1.2630) =`, ans: 2.7123, tol: 0.003, hint: '4 × 0.6781.' }],
    answer: 'FOIL gain(Intern = Yes) = 2.712 bits, larger than CGPA = High (2.544).',
    tg: { t: 'Intern = Yes-oda FOIL gain', q: 'Placement data, empty rule p₀ = 5, n₀ = 7. Intern = Yes p₁ = 4, n₁ = 2 cover pannudhu. FOIL gain-a box by box kandupidinga (4 decimals).',
      steps: ['Munnaadi precision:', 'Adhoda log base 2:', 'Appuram precision:', 'Adhoda log base 2:', 'FOIL gain:'],
      hints: ['5 ÷ 12.', 'ln 0.4167 ÷ ln 2 = −0.8755 ÷ 0.6931.', '4 ÷ 6.', 'ln 0.6667 ÷ ln 2 = −0.4055 ÷ 0.6931.', '4 × 0.6781.'], answer: 'FOIL gain(Intern = Yes) = 2.712 bits, CGPA = High (2.544)-a vida adhigam.' } },
  { lv: 'a', t: 'Prune the loan rule', q: 'Validation counts (p / n) for the rule with 1, 2, 3, 4 conditions: 14/6, 12/2, 8/2, 5/2. Compute v = (p − n)/(p + n) for each and choose the length to keep.',
    steps: [{ l: 'v with 1 condition:', pre: R`\tfrac{14-6}{20} =`, ans: 0.4, tol: 0.002, hint: '8 ÷ 20.' },
      { l: 'v with 2 conditions:', pre: R`\tfrac{12-2}{14} =`, ans: 0.7143, tol: 0.002, hint: '10 ÷ 14.' },
      { l: 'v with 3 conditions:', pre: R`\tfrac{8-2}{10} =`, ans: 0.6, tol: 0.002, hint: '6 ÷ 10.' },
      { l: 'v with 4 conditions:', pre: R`\tfrac{5-2}{7} =`, ans: 0.4286, tol: 0.002, hint: '3 ÷ 7.' },
      { l: 'Number of conditions to keep:', pre: R`\arg\max v =`, ans: 2, hint: 'The largest v is 0.714.' }],
    answer: 'Keep 2 conditions (Salary = High ∧ Job = Govt): v = 0.714.',
    tg: { t: 'Loan rule-a prune pannunga', q: '1, 2, 3, 4 conditions rule-ku validation counts (p / n): 14/6, 12/2, 8/2, 5/2. Ovvonnukkum v = (p − n)/(p + n) kandupidichu, evlo length vechukkanum nu sollunga.',
      steps: ['1 condition v:', '2 conditions v:', '3 conditions v:', '4 conditions v:', 'Vechukka vendiya conditions:'],
      hints: ['8 ÷ 20.', '10 ÷ 14.', '6 ÷ 10.', '3 ÷ 7.', 'Periya v = 0.714.'], answer: '2 conditions vechukkonga (Salary = High ∧ Job = Govt): v = 0.714.' } },
];

/* ---------- Try it yourself ---------- */
const PY_VAL = `RULE = [("Salary", "High"), ("Job", "Govt"), ("Age", "30-40"), ("City", "Chennai")]
val = []
def add(n, s, j, a, c, label):
    for i in range(n):
        val.append({"Salary": s, "Job": j, "Age": a, "City": c, "class": label})
add(5, "High", "Govt", "30-40", "Chennai", "Yes")
add(2, "High", "Govt", "30-40", "Chennai", "No")
add(3, "High", "Govt", "30-40", "Madurai", "Yes")
add(4, "High", "Govt", "20-30", "Chennai", "Yes")
add(2, "High", "Private", "30-40", "Chennai", "Yes")
add(4, "High", "Private", "20-30", "Madurai", "No")
add(6, "Low", "Govt", "30-40", "Chennai", "Yes")
add(14, "Low", "Private", "20-30", "Madurai", "No")`;
const RULES_PY = `RULES = [[("CGPA", "High"), ("Intern", "Yes")],
         [("Comm", "Good"), ("Intern", "Yes")],
         [("CGPA", "High"), ("Comm", "Good")]]`;
const TIE_ROWS = `[{"A": "1", "B": "1", "class": "Y"}, {"A": "1", "B": "1", "class": "Y"}, {"A": "1", "B": "2", "class": "N"}, {"A": "2", "B": "1", "class": "Y"}]`;
const TRYIT = [
  { label: 'Basic', title: 'Does the rule cover the row?', task: 'Complete <code>covers(rule, row)</code>: return <code>True</code> when <b>every</b> (attribute, value) pair of the rule matches the row, else <code>False</code>. The empty rule <code>[]</code> covers every row. The checks also call it with other rules.',
    starter: `def covers(rule, row):
    # True if EVERY (attribute, value) pair of the rule matches the row
    return None

row = {"CGPA": "High", "Intern": "Yes", "Comm": "Poor"}
print(covers([("CGPA", "High"), ("Intern", "Yes")], row))`, input: '',
    tests: [['prints True for S2', /True/], ['two matching conditions → True', "covers([('CGPA', 'High'), ('Intern', 'Yes')], {'CGPA': 'High', 'Intern': 'Yes', 'Comm': 'Poor'}) is True"], ['one wrong condition → False', "covers([('CGPA', 'High'), ('Comm', 'Good')], {'CGPA': 'High', 'Intern': 'Yes', 'Comm': 'Poor'}) is False"], ['the empty rule covers everything', "covers([], {'CGPA': 'Low', 'Intern': 'No', 'Comm': 'Poor'}) is True"]],
    hint: 'return all(row[a] == v for a, v in rule)',
    sol: `def covers(rule, row):
    return all(row[a] == v for a, v in rule)

row = {"CGPA": "High", "Intern": "Yes", "Comm": "Poor"}
print(covers([("CGPA", "High"), ("Intern", "Yes")], row))`,
    tg: { task: '<code>covers(rule, row)</code>-a complete pannunga: rule-oda <b>ella</b> (attribute, value) pair-um row-oda match aanaa <code>True</code>, illaatti <code>False</code>. Empty rule <code>[]</code> ella row-ayum cover pannum. Checks vera rules-oda-um call pannum.', plan: 'Rule-la ovvoru (a, v)-kkum row[a] == v-a check pannunga; ellam true-aa nu all() sollum.', hint: 'return all(row[a] == v for a, v in rule)' } },

  { label: 'Basic', title: 'Count p and t for a rule', task: 'Write <code>count_pt(rule, rows, target)</code> that returns the pair <code>(p, t)</code>: t = rows the rule covers, p = covered rows whose <code>"class"</code> is <code>target</code>. <code>covers</code> is given. Print the pair for CGPA = High.',
    starter: `${PY_DATA}

${PY_COVERS}

def count_pt(rule, rows, target):
    # t = covered rows, p = covered rows of the target class
    return (0, 0)

print(count_pt([("CGPA", "High")], rows, "Yes"))`, input: '',
    tests: [['CGPA = High → (3, 4)', "count_pt([('CGPA', 'High')], rows, 'Yes') == (3, 4)"], ['Intern = Yes ∧ Comm = Good → (3, 3)', "count_pt([('Intern', 'Yes'), ('Comm', 'Good')], rows, 'Yes') == (3, 3)"], ['empty rule, class No → (7, 12)', "count_pt([], rows, 'No') == (7, 12)"], ['prints (3, 4)', /\(3, 4\)/]],
    hint: 'cov = [r for r in rows if covers(rule, r)]; p = sum(1 for r in cov if r["class"] == target); return (p, len(cov))',
    sol: `${PY_DATA}

${PY_COVERS}

def count_pt(rule, rows, target):
    cov = [r for r in rows if covers(rule, r)]
    p = sum(1 for r in cov if r["class"] == target)
    return (p, len(cov))

print(count_pt([("CGPA", "High")], rows, "Yes"))`,
    tg: { task: '<code>count_pt(rule, rows, target)</code> ezhudhunga, <code>(p, t)</code> pair return pannanum: t = rule cover panra rows, p = covered rows-la <code>"class"</code> = <code>target</code>. <code>covers</code> kuduthirukku. CGPA = High-ku pair print pannunga.', plan: 'Covered rows list edunga → adhula target class ennunga → (p, len(cov)) return.', hint: 'cov = [r for r in rows if covers(rule, r)]; p = sum(1 for r in cov if r["class"] == target); return (p, len(cov))' } },

  { label: 'Basic', title: 'FOIL gain', task: 'Write <code>foil_gain(p0, n0, p1, n1)</code> = p₁ (log₂(p₁/(p₁ + n₁)) − log₂(p₀/(p₀ + n₀))). If p₁ is 0 return 0 (there is no log₂ 0). Print the gain of Intern = Yes (5, 7 → 4, 2) to 4 decimals.',
    starter: `import math

def foil_gain(p0, n0, p1, n1):
    # p1 * (log2 of precision after - log2 of precision before); 0 when p1 == 0
    return None

print(f"{foil_gain(5, 7, 4, 2):.4f}" if foil_gain(5, 7, 4, 2) is not None else "None")`, input: '',
    tests: [['Intern = Yes: 2.7123', 'isinstance(foil_gain(5, 7, 4, 2), (int, float)) and abs(foil_gain(5, 7, 4, 2) - 2.7123) < 0.001'], ['astigmatism = yes: 4.0', 'isinstance(foil_gain(4, 20, 4, 8), (int, float)) and abs(foil_gain(4, 20, 4, 8) - 4) < 0.001'], ['a worse condition is negative: −1.3219', 'isinstance(foil_gain(5, 7, 1, 5), (int, float)) and abs(foil_gain(5, 7, 1, 5) + 1.3219) < 0.001'], ['p1 = 0 → 0', 'foil_gain(5, 7, 0, 3) == 0'], ['prints 2.7123', /2\.7123/]],
    hint: 'if p1 == 0: return 0 · return p1 * (math.log2(p1 / (p1 + n1)) - math.log2(p0 / (p0 + n0)))',
    sol: `import math

def foil_gain(p0, n0, p1, n1):
    if p1 == 0:
        return 0
    return p1 * (math.log2(p1 / (p1 + n1)) - math.log2(p0 / (p0 + n0)))

print(f"{foil_gain(5, 7, 4, 2):.4f}" if foil_gain(5, 7, 4, 2) is not None else "None")`,
    tg: { task: '<code>foil_gain(p0, n0, p1, n1)</code> = p₁ (log₂(p₁/(p₁ + n₁)) − log₂(p₀/(p₀ + n₀))) ezhudhunga. p₁ = 0-na 0 return (log₂ 0 illa). Intern = Yes (5, 7 → 4, 2) gain-a 4 decimals-la print pannunga.', plan: 'Modhalla p1 == 0 guard → appuram rendu precisions → rendu log2 → difference × p1.', hint: 'if p1 == 0: return 0 · return p1 * (math.log2(p1 / (p1 + n1)) - math.log2(p0 / (p0 + n0)))' } },

  { label: 'Challenge', title: 'Choose the best condition (PRISM)', task: 'Write <code>best_condition(rows, rule, target, attrs)</code>: look only at the rows the rule covers, try every attribute <b>not already in the rule</b> with every value seen, and return the <code>(attr, value)</code> with the largest p/t; on a tie the <b>larger p</b> wins (on a full tie keep the first). The checks use other rules, the class No, and a small tie data set.',
    starter: `${PY_DATA}

${PY_COVERS}

def best_condition(rows, rule, target, attrs):
    covered = [r for r in rows if covers(rule, r)]
    # try every (a, v) with a not in the rule; keep the largest (p / t, p)
    return None

print(best_condition(rows, [], "Yes", attrs))`, input: '',
    tests: [['step 1 → (CGPA, High)', "best_condition(rows, [], 'Yes', attrs) == ('CGPA', 'High')"], ['inside CGPA = High → (Intern, Yes)', "best_condition(rows, [('CGPA', 'High')], 'Yes', attrs) == ('Intern', 'Yes')"], ['inside Comm = Good → (Intern, Yes) with 3/3', "best_condition(rows, [('Comm', 'Good')], 'Yes', attrs) == ('Intern', 'Yes')"], ['class No → (Intern, No)', "best_condition(rows, [], 'No', attrs) == ('Intern', 'No')"], ['tie-break by larger p: B = 1 (3/3) beats A = 2 (1/1)', `best_condition(${TIE_ROWS}, [], 'Y', ['A', 'B']) == ('B', '1')`]],
    hint: 'best, best_key = None, (-1, -1) · for a in attrs: skip if a in [c[0] for c in rule] · for v in sorted(set(r[a] for r in covered)): count t and p · if (p / t, p) > best_key: best, best_key = (a, v), (p / t, p)',
    sol: `${PY_DATA}

${PY_COVERS}

def best_condition(rows, rule, target, attrs):
    covered = [r for r in rows if covers(rule, r)]
    best, best_key = None, (-1, -1)
    for a in attrs:
        if a in [c[0] for c in rule]:
            continue
        for v in sorted(set(r[a] for r in covered)):
            t = sum(1 for r in covered if r[a] == v)
            p = sum(1 for r in covered if r[a] == v and r["class"] == target)
            if (p / t, p) > best_key:
                best, best_key = (a, v), (p / t, p)
    return best

print(best_condition(rows, [], "Yes", attrs))`,
    tg: { task: '<code>best_condition(rows, rule, target, attrs)</code> ezhudhunga: rule cover panra rows-a mattum paarunga, rule-la <b>illaadha</b> ovvoru attribute-ayum paatha ovvoru value-oda try panni, periya p/t <code>(attr, value)</code>-a return pannunga; tie-na <b>periya p</b> (full tie-na first). Checks vera rules, class No, chinna tie data set use pannum.', plan: 'covered list → rendu loops (attribute, value) → t, p count → (p / t, p) tuple-a best_key-oda compare → best return.', hint: 'best, best_key = None, (-1, -1) · for a in attrs: a rule-la irundhaa skip · for v in sorted(set(r[a] for r in covered)): t, p count · if (p / t, p) > best_key: best, best_key = (a, v), (p / t, p)' } },

  { label: 'Challenge', title: 'Grow one rule (LEARN-ONE-RULE)', task: 'Write <code>learn_one_rule(rows, target, attrs)</code>: start with <code>[]</code>; <b>while</b> the covered rows still contain a row of another class (and attributes are left), add the best condition (largest p/t, tie → larger p) and shrink the covered rows. Return the rule.',
    starter: `${PY_DATA}

${PY_COVERS}

def learn_one_rule(rows, target, attrs):
    rule = []
    covered = rows
    # while covered has a negative row and len(rule) < len(attrs):
    #     find the best (a, v) on covered, append it, shrink covered
    return rule

print(learn_one_rule(rows, "Yes", attrs))`, input: '',
    tests: [['first rule for Yes', "learn_one_rule(rows, 'Yes', attrs) == [('CGPA', 'High'), ('Intern', 'Yes')]"], ['after removing S1, S2', "learn_one_rule(rows[2:], 'Yes', attrs) == [('Comm', 'Good'), ('Intern', 'Yes')]"], ['first rule for No', "learn_one_rule(rows, 'No', attrs) == [('Intern', 'No'), ('Comm', 'Poor')]"], ['a pure set needs no condition', "learn_one_rule([r for r in rows if r['class'] == 'Yes'], 'Yes', attrs) == []"], ['prints the rule', /\('CGPA', 'High'\), \('Intern', 'Yes'\)/]],
    hint: 'Inside the while: best, best_key = None, (-1, -1); loop over unused attributes and their values on covered; compare (p / t, p); then rule.append(best) and covered = [r for r in covered if covers(rule, r)].',
    sol: `${PY_DATA}

${PY_COVERS}

${PY_LEARN}

print(learn_one_rule(rows, "Yes", attrs))`,
    tg: { task: '<code>learn_one_rule(rows, target, attrs)</code> ezhudhunga: <code>[]</code>-la start; covered rows-la innum vera class row irukkura <b>varaikkum</b> (attributes meedhi irundhaa), best condition-a (periya p/t, tie → periya p) add panni covered rows-a chinnadha aakkunga. Rule-a return pannunga.', plan: 'while condition: any(r["class"] != target for r in covered) → ulla best_condition maadhiri search → rule.append(best) → covered filter.', hint: 'while-kulla: best, best_key = None, (-1, -1); covered-la use pannaadha attributes, values mela loop; (p / t, p) compare; appuram rule.append(best), covered = [r for r in covered if covers(rule, r)].' } },

  { label: 'Real-world', title: 'Use the decision list on new students', story: 'The placement officer has the 3 rules learnt in class. Every week she types the new students\' details and wants an answer for each.',
    task: 'Complete <code>classify(rules, row, target, default)</code>: return <code>target</code> for the <b>first</b> rule that covers the row, else <code>default</code>. The program reads <b>n</b>, then n lines <code>name CGPA Intern Comm</code>, and prints <code>name: Yes</code> or <code>name: No</code>.',
    starter: `${PY_COVERS}

${RULES_PY}

def classify(rules, row, target, default):
    # try the rules in order; the first that covers the row gives target
    return default

n = int(input())
for i in range(n):
    name, c, it, cm = input().split()
    row = {"CGPA": c, "Intern": it, "Comm": cm}
    print(f"{name}: {classify(RULES, row, 'Yes', 'No')}")`, input: '4\nN1 Medium Yes Good\nN2 High No Poor\nN3 Low Yes Good\nN4 High Yes Poor',
    tests: [['N1 → Yes (rule 2)', /N1: Yes/], ['N2 → No (no rule fires)', /N2: No/], ['N4 → Yes (rule 1)', /N4: Yes/], ['classify works for High, No, Good (rule 3)', "classify(RULES, {'CGPA': 'High', 'Intern': 'No', 'Comm': 'Good'}, 'Yes', 'No') == 'Yes'"], ['other input: Kavin → Yes, Divya → No', /Kavin: Yes[\s\S]*Divya: No/, '2\nKavin High No Good\nDivya Medium No Good']],
    hint: 'for rule in rules: if covers(rule, row): return target · after the loop: return default',
    sol: `${PY_COVERS}

${RULES_PY}

def classify(rules, row, target, default):
    for rule in rules:
        if covers(rule, row):
            return target
    return default

n = int(input())
for i in range(n):
    name, c, it, cm = input().split()
    row = {"CGPA": c, "Intern": it, "Comm": cm}
    print(f"{name}: {classify(RULES, row, 'Yes', 'No')}")`,
    tg: { story: 'Class-la kathukitta 3 rules placement officer-kitta irukku. Ovvoru vaaramum pudhu students details type panni ovvoruthar-kkum answer venum nu ninaikkuraanga.',
      task: '<code>classify(rules, row, target, default)</code>-a complete pannunga: row-a cover panra <b>first</b> rule-ku <code>target</code>, illaatti <code>default</code>. Program <b>n</b>, appuram n lines <code>name CGPA Intern Comm</code> padichu <code>name: Yes</code> illa <code>name: No</code> print pannum.', plan: 'Rules mela order-la loop → covers aanaa udane target return → loop mudinjaa default.', hint: 'for rule in rules: if covers(rule, row): return target · loop-ku appuram: return default' } },

  { label: 'Real-world', title: 'Prune a loan rule on validation data', story: 'A bank grew the rule IF Salary = High AND Job = Govt AND Age = 30-40 AND City = Chennai THEN repaid on its training customers. 40 validation customers were kept aside to check it.',
    task: 'Write <code>score(rule, rows, target)</code> = (p − n)/(p + n) on the covered rows (0 if the rule covers nothing), and <code>prune(rule, rows, target)</code> that tries every prefix <code>rule[:k]</code> (k = 1 … len) and returns the one with the <b>largest score</b> (on a tie, the shorter). Print the pruned rule.',
    starter: `${PY_COVERS}

${PY_VAL}

def score(rule, rows, target):
    # (p - n) / (p + n) on the rows the rule covers
    return 0

def prune(rule, rows, target):
    # try rule[:1], rule[:2], ... and keep the prefix with the largest score
    return []

print(prune(RULE, val, "Yes"))`, input: '',
    tests: [['score of the full rule = 3/7', 'isinstance(score(RULE, val, "Yes"), (int, float)) and abs(score(RULE, val, "Yes") - 3 / 7) < 0.001'], ['score of 2 conditions = 10/14', 'isinstance(score(RULE[:2], val, "Yes"), (int, float)) and abs(score(RULE[:2], val, "Yes") - 10 / 14) < 0.001'], ['prune keeps Salary and Job', 'prune(RULE, val, "Yes") == RULE[:2]'], ['a 1-condition rule stays as it is', 'prune(RULE[:1], val, "Yes") == RULE[:1]'], ['prints the pruned rule', /\[\('Salary', 'High'\), \('Job', 'Govt'\)\]/]],
    hint: 'score: cov = [r for r in rows if covers(rule, r)]; p = sum(...); n = len(cov) - p; return (p - n) / (p + n) if cov else 0 · prune: best = rule[:1]; for k in range(2, len(rule) + 1): if score(rule[:k], ...) > score(best, ...): best = rule[:k]',
    sol: `${PY_COVERS}

${PY_VAL}

def score(rule, rows, target):
    cov = [r for r in rows if covers(rule, r)]
    if not cov:
        return 0
    p = sum(1 for r in cov if r["class"] == target)
    n = len(cov) - p
    return (p - n) / (p + n)

def prune(rule, rows, target):
    best = rule[:1]
    for k in range(2, len(rule) + 1):
        if score(rule[:k], rows, target) > score(best, rows, target):
            best = rule[:k]
    return best

print(prune(RULE, val, "Yes"))`,
    tg: { story: 'Oru bank training customers mela IF Salary = High AND Job = Govt AND Age = 30-40 AND City = Chennai THEN repaid rule-a valarthuchu. Adha check panna 40 validation customers-a orama vechirundhaanga.',
      task: 'Covered rows-la <code>score(rule, rows, target)</code> = (p − n)/(p + n) (rule edhaiyum cover pannalaina 0), <code>prune(rule, rows, target)</code> ezhudhunga: ovvoru prefix <code>rule[:k]</code> (k = 1 … len) try panni <b>periya score</b> prefix-a return (tie-na chinnadhu). Prune panna rule-a print pannunga.', plan: 'score: covered → p, n → formula. prune: rule[:1]-la start, k = 2 … len-ku strictly periya score vandhaa mattum maathu.', hint: 'score: cov = [r for r in rows if covers(rule, r)]; p = sum(...); n = len(cov) - p; return (p - n) / (p + n) if cov else 0 · prune: best = rule[:1]; for k in range(2, len(rule) + 1): if score(rule[:k], ...) > score(best, ...): best = rule[:k]' } },
];
const PROJ_HEAD = `${PY_DATA}

${PY_COVERS}
`;
const PROJ_TAIL = `
rules = sequential_covering(rows, "Yes", attrs)
for i, rule in enumerate(rules, 1):
    print(f"{i}. IF", " AND ".join(a + " = " + v for a, v in rule), "THEN Yes")
print(f"{len(rules) + 1}. ELSE No")
for name, c, it, cm in [("N1", "Medium", "Yes", "Good"), ("N2", "High", "No", "Poor")]:
    print(name, "->", classify(rules, {"CGPA": c, "Intern": it, "Comm": cm}, "Yes", "No"))`;
const PROJECT = { label: 'Project', title: 'The complete PRISM learner: rules, decision list, predictions',
  story: 'Put the whole topic together. This is how a rule-learning library works inside: an inner loop that grows one rule, an outer loop that covers the data rule by rule, and a decision list that classifies new rows. Only <code>covers</code> and the data are given.',
  task: 'Write <b>three functions</b>: <code>learn_one_rule(rows, target, attrs)</code> (PRISM: largest p/t, tie → larger p, grow until pure), <code>sequential_covering(rows, target, attrs)</code> (learn a rule on the rows left, store it, remove the rows it covers, repeat while a target row is left) and <code>classify(rules, row, target, default)</code>. The program then prints the decision list and two predictions.',
  starter: `${PROJ_HEAD}
def learn_one_rule(rows, target, attrs):
    # grow one rule: add the best (a, v) by (p / t, p) until the covered rows are pure
    return []

def sequential_covering(rows, target, attrs):
    # learn a rule on the rows left, append it, remove the rows it covers; repeat
    return []

def classify(rules, row, target, default):
    # first rule that covers the row gives target, else default
    return default
${PROJ_TAIL}`,
  sol: `${PROJ_HEAD}
${PY_LEARN}

${PY_SEQ.split('\n\ndef show')[0]}

def classify(rules, row, target, default):
    for rule in rules:
        if covers(rule, row):
            return target
    return default
${PROJ_TAIL}`,
  input: '',
  tests: [['three rules for Yes', "sequential_covering(rows, 'Yes', attrs) == [[('CGPA', 'High'), ('Intern', 'Yes')], [('Comm', 'Good'), ('Intern', 'Yes')], [('CGPA', 'High'), ('Comm', 'Good')]]"],
    ['the first rule for No', "(sequential_covering(rows, 'No', attrs) or [None])[0] == [('Intern', 'No'), ('Comm', 'Poor')]"],
    ['five rules for No cover all 7 No rows', "len(sequential_covering(rows, 'No', attrs)) == 5"],
    ['every Yes row is covered by some rule', "all(any(covers(r_, x) for r_ in sequential_covering(rows, 'Yes', attrs)) for x in rows if x['class'] == 'Yes')"],
    ['classify N1 (Medium, Yes, Good) → Yes', "classify(sequential_covering(rows, 'Yes', attrs), {'CGPA': 'Medium', 'Intern': 'Yes', 'Comm': 'Good'}, 'Yes', 'No') == 'Yes'"],
    ['prints the decision list', /1\. IF CGPA = High AND Intern = Yes THEN Yes[\s\S]*4\. ELSE No/]],
  hint: 'learn_one_rule: copy the PRISM inner loop (while a negative is covered: best (a, v) by (p / t, p), append, shrink covered). sequential_covering: left = rows; while any(r["class"] == target for r in left): rule = learn_one_rule(left, ...); rules.append(rule); left = [r for r in left if not covers(rule, r)].',
  tg: { story: 'Mottha topic-ayum serthu podunga. Rule-learning library ulla epdi work aagudhu nu idhu: oru rule valarkkura inner loop, data-va rule by rule cover panra outer loop, pudhu rows-a classify panra decision list. <code>covers</code>, data mattum kuduthirukku.',
    task: '<b>Moonu functions</b> ezhudhunga: <code>learn_one_rule(rows, target, attrs)</code> (PRISM: periya p/t, tie → periya p, pure aagura varaikkum grow), <code>sequential_covering(rows, target, attrs)</code> (meedhi rows-la rule kathukko, store pannu, adhu cover panra rows remove, target row irukkura varaikkum repeat), <code>classify(rules, row, target, default)</code>. Appuram program decision list-um rendu predictions-um print pannum.',
    plan: '(1) learn_one_rule: Challenge task-oda inner loop. (2) sequential_covering: left = rows; target row irukkura varaikkum: rule kathukko → append → covered remove. (3) classify: order-la first match.',
    hint: 'learn_one_rule: PRISM inner loop (negative cover aagura varaikkum: (p / t, p)-aal best (a, v), append, covered chinnadhu). sequential_covering: left = rows; while any(r["class"] == target for r in left): rule = learn_one_rule(left, ...); rules.append(rule); left = [r for r in left if not covers(rule, r)].' } };
TRYIT.push(PROJECT);

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /def learn_one_rule/, err: /ZeroDivisionError|division by zero/, en: '<b>Division by zero</b> in p / t: a value with t = 0 was tried. Take the values from the <b>covered</b> rows (<code>sorted(set(r[a] for r in covered))</code>) and skip attributes already in the rule.', tg: 'p / t-la <b>division by zero</b>: t = 0 irukura value try aachu. Values-a <b>covered</b> rows-la irundhu edunga (<code>sorted(set(r[a] for r in covered))</code>), rule-la irukura attributes-a skip pannunga.' },
  { code: /def sequential_covering/, no: /not\s+covers/, en: 'The outer loop never removes the covered rows, so the same rule is learnt again and again. Add <code>left = [r for r in left if not covers(rule, r)]</code> after storing the rule.', tg: 'Outer loop covered rows-a remove pannala, so adhe rule thirumba thirumba varum. Rule store panna appuram <code>left = [r for r in left if not covers(rule, r)]</code> podunga.' },
  { code: /p\s*\/\s*t\s*>\s*best/, en: 'You compare only p / t, so a tie keeps the first condition even when another has a larger p. Compare the tuple <code>(p / t, p) &gt; best_key</code>.', tg: 'p / t mattum compare pannureenga, so vera condition-ku periya p irundhaalum tie-la first-a vechukkum. <code>(p / t, p) &gt; best_key</code> tuple-a compare pannunga.' },
  { err: /ValueError: math domain error/, en: '<b>math domain error</b>: <code>math.log2(0)</code> was called. In FOIL gain return 0 when <code>p1 == 0</code>, before taking any log.', tg: '<b>math domain error</b>: <code>math.log2(0)</code> call aachu. FOIL gain-la log edukkradhukku munnaadi <code>p1 == 0</code>-na 0 return pannunga.' },
  { code: /def covers/, no: /all\s*\(|for\s+a\s*,\s*v\s+in/, en: '<code>covers</code> must check <b>every</b> condition of the rule: <code>return all(row[a] == v for a, v in rule)</code>.', tg: '<code>covers</code> rule-oda <b>ella</b> condition-ayum check pannanum: <code>return all(row[a] == v for a, v in rule)</code>.' },
  { code: /def classify/, no: /return\s+target/, en: '<code>classify</code> must return the target as soon as a rule covers the row (inside the loop), and the default only after the loop.', tg: '<code>classify</code> oru rule row-a cover pannina udane (loop-kulla) target return pannanum, loop mudinja appuram dhaan default.' },
  { code: /covered\s*=\s*rows\b[\s\S]*while/, no: /covered\s*=\s*\[\s*r\s+for\s+r\s+in\s+covered/, en: 'Inside the while loop <code>covered</code> is never shrunk, so p and t are always counted on all rows. After appending the condition write <code>covered = [r for r in covered if covers(rule, r)]</code>.', tg: 'While loop-kulla <code>covered</code> chinnadha aagala, so p, t eppovum ella rows-layum count aagudhu. Condition append panna appuram <code>covered = [r for r in covered if covers(rule, r)]</code> ezhudhunga.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'What is sequential covering?', co: 'CO2', k: 'K1',
      a: 'A strategy for learning a <b>set of rules</b>: learn one rule that covers some positive examples with high accuracy, <b>remove the examples it covers</b>, and repeat on the remaining examples until no positive example is left (or the new rule is not good enough).',
      tg: { q: 'Sequential covering na enna?', a: 'Oru rule kathukko, adhu cover panra examples-a remove pannu, meedhi-la repeat: positive meedhi illa-na nirutthu. "Learn one rule, remove covered, repeat" nu ezhudhunga.' } },
    { q: 'Why is sequential covering called "separate-and-conquer"?', co: 'CO2', k: 'K2',
      a: 'Each rule <b>separates</b> the examples it explains from the training set; the algorithm then <b>conquers</b> the remaining examples with new rules. Decision-tree learners, in contrast, are divide-and-conquer: every split partitions all the examples.',
      tg: { q: 'Sequential covering-a yen "separate-and-conquer" nu solraanga?', a: 'Rule explain panra examples-a separate pannum, meedhiya pudhu rules conquer pannum. Tree divide-and-conquer nu compare panni ezhudhunga.' } },
    { q: 'Define the coverage and accuracy of a rule.', co: 'CO2', k: 'K1',
      a: `Coverage t = number of examples whose attributes satisfy all the rule's conditions. Accuracy = p/t where p is the number of covered examples of the predicted class. ${T(R`\text{acc} = p/t`)}.`,
      tg: { q: 'Rule-oda coverage, accuracy define pannunga.', a: 't = ella conditions-um satisfy aagura examples; p = adhula predicted class; accuracy = p/t.' } },
    { q: 'State the selection criterion of PRISM, including its tie-break.', co: 'CO2', k: 'K1',
      a: 'At each step PRISM adds the condition A = v that gives the <b>largest accuracy p/t</b> on the examples still covered. If two conditions have the same p/t, the one with the <b>larger p</b> (more correct examples) is chosen.',
      tg: { q: 'PRISM selection criterion-a tie-break-oda sollunga.', a: 'Periya p/t; tie-na periya p. Udhaaranam: 2/2 vs 3/3 → 3/3.' } },
    { q: 'Why does PRISM break ties by the larger p?', co: 'CO2', k: 'K2',
      a: 'Two conditions with the same accuracy are equally reliable, but the one with larger p explains more positive examples, so the final rule covers more of the class and fewer rules are needed. Example: young 2/2 vs myope 3/3 → myope.',
      tg: { q: 'PRISM yen periya p-aal tie break pannudhu?', a: 'Accuracy same-na rendum ore alavu nambikkai; periya p adhiga positives-a explain pannum, kammi rules podhum.' } },
    { q: 'What is meant by general-to-specific search in LEARN-ONE-RULE?', co: 'CO2', k: 'K2',
      a: 'The search starts from the most general rule (empty precondition, covers every example) and <b>specialises</b> it by adding one condition at a time, each time choosing the condition that most improves the rule\'s performance, until the rule is accurate enough.',
      tg: { q: 'LEARN-ONE-RULE-la general-to-specific search na enna?', a: 'Empty rule (ellathaiyum cover)-la start panni, oru oru condition-aa add panni specialise pannum; ovvoru thadavaiyum best improvement condition.' } },
    { q: 'Write the FOIL gain formula and explain its symbols.', co: 'CO2', k: 'K1',
      a: `${T(R`\text{FOIL} = p_1\left(\log_2\frac{p_1}{p_1+n_1} - \log_2\frac{p_0}{p_0+n_0}\right)`)}, where p₀, n₀ are the positive and negative examples covered by the rule before adding the condition, and p₁, n₁ after adding it.`,
      tg: { q: 'FOIL gain formula ezhudhi symbols-a explain pannunga.', a: 'p₀, n₀ = munnaadi, p₁, n₁ = condition add panna appuram positives, negatives. Formula-va correct-aa ezhudhunga.' } },
    { q: 'Compute the FOIL gain when p₀ = 4, n₀ = 20, p₁ = 4, n₁ = 8.', co: 'CO2', k: 'K3',
      a: `${T(R`4\left(\log_2\tfrac{4}{12} - \log_2\tfrac{4}{24}\right) = 4(-1.585 + 2.585) = 4 \times 1 = 4.0 \text{ bits}`)}.`,
      tg: { q: 'p₀ = 4, n₀ = 20, p₁ = 4, n₁ = 8-ku FOIL gain kandupidinga.', a: 'Precision 1/6 → 1/3, log difference 1 bit, × 4 = 4.0.' } },
    { q: 'A rule covers 6 examples, 4 of the target class. Find its accuracy and Laplace estimate (2 classes).', co: 'CO2', k: 'K3',
      a: `Accuracy ${T(R`= 4/6 = 0.667`)}. Laplace ${T(R`= (4+1)/(6+2) = 5/8 = 0.625`)}.`,
      tg: { q: '6 examples cover, 4 target class. Accuracy, Laplace kandupidinga.', a: '4/6 = 0.667; (4 + 1)/(6 + 2) = 0.625.' } },
    { q: 'What is beam search? How does it differ from greedy search in rule learning?', co: 'CO2', k: 'K2',
      a: 'Beam search keeps the <b>k best</b> partial rules at every step and specialises all of them, then keeps the k best again. Greedy search is beam search with k = 1: it keeps only one rule and cannot recover from a poor early choice. Beam search costs about k times more work.',
      tg: { q: 'Beam search na enna? Greedy-la irundhu epdi vidhyaasam?', a: 'k best partial rules vechukkum; greedy = k = 1. Beam mosamaana early choice-la irundhu thappikkum, aana k madangu vela.' } },
    { q: 'What is an ordered decision list?', co: 'CO2', k: 'K1',
      a: 'A sequence of rules R₁, R₂, … followed by a default rule. To classify, the rules are tried in order and the <b>first</b> rule whose conditions are satisfied gives the class; if none fires, the default class is used.',
      tg: { q: 'Ordered decision list na enna?', a: 'Rules order-la + default. First fire aagura rule answer; edhuvum illa-na default.' } },
    { q: 'Differentiate an ordered decision list and an unordered rule set.', co: 'CO2', k: 'K2',
      a: 'In a decision list the rules are applied in order and the first match wins, so a rule is valid only when earlier rules did not fire; no conflicts arise. In an unordered set each rule is independent; several rules may fire (conflict resolved by voting or by rule accuracy) and a default handles uncovered examples.',
      tg: { q: 'Ordered decision list, unordered rule set vidhyaasam.', a: 'List: order, first match, conflict illa. Set: thani rules, conflict-ku voting / accuracy, default.' } },
    { q: 'List the stopping criteria of the inner and outer loops of sequential covering.', co: 'CO2', k: 'K1',
      a: 'Inner (growing one rule): the rule is pure (n = 0); no attributes remain; no condition improves the measure; the rule would cover fewer than a minimum number of examples. Outer: no positive example remains; the new rule\'s performance is below a threshold; (RIPPER) the description length grows too much (MDL).',
      tg: { q: 'Inner, outer loops-oda stopping criteria list pannunga.', a: 'Inner: pure, attributes illa, improvement illa, min coverage. Outer: positives illa, threshold-ku keezha, MDL.' } },
    { q: 'Why do rules learnt by PRISM overfit noisy data?', co: 'CO2', k: 'K2',
      a: 'PRISM keeps adding conditions until each rule is <b>perfect</b> (p/t = 1) on the training data. With noise, the last conditions only fit a few unusual examples, giving many small, very specific rules that perform worse on new data.',
      tg: { q: 'PRISM rules noisy data-la yen overfit aagum?', a: 'Ovvoru rule-um training-la perfect aagura varaikkum conditions add; noise rows-ku fit aagura chinna specific rules.' } },
    { q: 'How is a rule pruned using a validation set?', co: 'CO2', k: 'K2',
      a: 'Grow the rule on the training (grow) set. Then delete its final conditions one by one, measuring a score such as accuracy or (p − n)/(p + n) on the separate validation (prune) set, and keep the version with the best score (reduced-error pruning).',
      tg: { q: 'Validation set vechu rule-a epdi prune pannuvom?', a: 'Grow set-la valarthu, kadaisi conditions-a oru oru-aa delete panni validation score paathu, best version-a vechukko.' } },
    { q: 'Compute RIPPER\'s pruning metric for a rule covering p = 8 positives and n = 2 negatives in the prune set.', co: 'CO2', k: 'K3',
      a: `${T(R`v = \frac{p-n}{p+n} = \frac{8-2}{8+2} = 0.6`)}.`,
      tg: { q: 'Prune set-la p = 8, n = 2 rule-ku RIPPER pruning metric.', a: '(8 − 2)/(8 + 2) = 0.6.' } },
    { q: 'Name the three phases of RIPPER.', co: 'CO2', k: 'K1',
      a: '(1) <b>Grow</b> a rule with FOIL gain on the grow set (2/3 of the data) until it covers no negative; (2) <b>prune</b> it on the prune set (1/3) with (p − n)/(p + n); (3) <b>stop</b> adding rules by the MDL principle, then <b>optimise</b> the rule set.',
      tg: { q: 'RIPPER-oda moonu phases.', a: 'Grow (FOIL gain), prune ((p − n)/(p + n)), MDL stop + optimise.' } },
    { q: 'What is CN2? Mention two of its features.', co: 'CO2', k: 'K1',
      a: 'CN2 (Clark and Niblett, 1989) is a sequential covering rule learner. It uses <b>beam search</b> for each rule, scores rules by entropy (later Laplace accuracy), applies a <b>significance test</b> to reject weak rules, and can produce an ordered decision list or an unordered rule set.',
      tg: { q: 'CN2 na enna? Rendu features.', a: 'Clark & Niblett 1989; beam search, entropy / Laplace, significance test, ordered / unordered.' } },
    { q: 'Why is sequential covering usually slower than decision-tree induction?', co: 'CO2', k: 'K2',
      a: 'A tree uses every example once per level: each split sends every example into one branch. Covering learns one rule at a time and, for every rule and every candidate condition, rescans the remaining data, so the examples are processed many more times.',
      tg: { q: 'Sequential covering yen tree-a vida slow?', a: 'Tree ovvoru level-layum example-a oru thadava; covering ovvoru rule, ovvoru condition-kkum data-va thirumba scan.' } },
    { q: 'What is the replication problem of decision trees, and how do rules avoid it?', co: 'CO2', k: 'K2',
      a: 'For disjunctive concepts such as "any 2 of 3 conditions", a tree must repeat the same subtree in several branches (8 leaves for the placement data). A rule learner writes each disjunct once as its own rule (3 rules + default), because rules need not share a root test.',
      tg: { q: 'Tree-oda replication problem enna, rules adha epdi thavirkkum?', a: 'OR concepts-ku tree ore subtree-a pala branches-la repeat pannum; rules ovvoru disjunct-ayum oru thadava ezhudhum.' } },
  ],
  partB: [
    { q: 'Write Mitchell\'s SEQUENTIAL-COVERING and LEARN-ONE-RULE algorithms. Explain the general-to-specific search, the role of PERFORMANCE and the stopping criteria, with a small example.', marks: 13, co: 'CO2', k: 'K2',
      a: `<b>SEQUENTIAL-COVERING</b> (4 marks): Learned_rules ← {}; Rule ← LEARN-ONE-RULE(Target, Attributes, Examples); while PERFORMANCE(Rule, Examples) &gt; Threshold: add Rule; Examples ← Examples − {examples correctly classified by Rule}; Rule ← LEARN-ONE-RULE(…); sort Learned_rules by PERFORMANCE; return. <span class="mk">4 marks</span><br>
        <b>LEARN-ONE-RULE</b>: start with the most general hypothesis (empty precondition); keep a beam of the k best; at each step generate all specialisations by adding one attribute = value constraint, evaluate them with PERFORMANCE (Mitchell: −entropy of the covered examples), keep the best k, remember the best hypothesis seen; stop when no candidates remain; return "IF best THEN most common class of the covered examples". <span class="mk">4 marks</span><br>
        <b>Stopping</b>: inner – pure / no attributes / no improvement / minimum coverage; outer – no positive left / performance below threshold. <span class="mk">2 marks</span><br>
        <b>Example</b> (placement data, k = 1, p/t): empty 5/12 → CGPA = High 3/4 → ∧ Intern = Yes 2/2; remove S1, S2; then Comm = Good ∧ Intern = Yes 2/2; then High ∧ Good 1/1; stop. <span class="mk">3 marks</span>`,
      tg: { q: 'Mitchell-oda SEQUENTIAL-COVERING, LEARN-ONE-RULE algorithms ezhudhi, general-to-specific search, PERFORMANCE, stopping criteria-va example-oda explain pannunga.', a: 'Plan: (1) rendu pseudocodes; (2) empty rule-la start, specialise, beam k; (3) PERFORMANCE = −entropy / p/t; (4) inner + outer stops; (5) placement example 3 rules.' } },
    { q: 'Explain the PRISM algorithm. Apply it to the contact-lens data for the class "hard", showing p/t for every candidate condition at every step.', marks: 15, co: 'CO2', k: 'K3',
      a: `<b>Algorithm</b>: for each class C: E ← all examples; while E has class C: R ← empty rule; until R perfect: add A = v with largest p/t (tie: larger p); remove examples covered by R. <span class="mk">4 marks</span><br>
        <b>Rule 1, step 1</b> (24 rows): young 2/8, pre 1/8, presbyopic 1/8, myope 3/12, hypermetrope 1/12, astig no 0/12, astig yes 4/12, tears reduced 0/12, tears normal 4/12 → astigmatism = yes (tie with tears = normal, first). <span class="mk">3 marks</span><br>
        <b>Step 2</b> (12 rows): young 2/4, pre 1/4, presb 1/4, myope 3/6, hyper 1/6, reduced 0/6, normal 4/6 → tears = normal. <span class="mk">2 marks</span><br>
        <b>Step 3</b> (6 rows): young 2/2, pre 1/2, presb 1/2, myope 3/3, hyper 1/3 → myope (tie with young broken by p = 3 &gt; 2). Rule 1: IF astigmatism = yes ∧ tears = normal ∧ spectacle = myope THEN hard (3/3). <span class="mk">3 marks</span><br>
        <b>Remove</b> 3 rows → 21 rows, 1 hard. <b>Rule 2</b>: young 1/7 → astigmatism = yes 1/3 → tears = normal 1/1: IF age = young ∧ astigmatism = yes ∧ tears = normal THEN hard. No hard left: stop. <span class="mk">3 marks</span>`,
      tg: { q: 'PRISM algorithm explain panni, contact-lens data-la class "hard"-ku ovvoru step-layum ovvoru candidate p/t-oda apply pannunga.', a: 'Plan: (1) algorithm; (2) step 1 table 9 candidates, tie; (3) step 2 table; (4) step 3 table, p tie-break → myope; (5) remove, rule 2; (6) final 2 rules.' } },
    { q: 'Derive the FOIL gain measure. Using the placement data (12 students, 5 placed), compute the FOIL gain and p/t of CGPA = High (3 placed, 1 not) and Intern = Yes (4 placed, 2 not), and explain why the two measures choose differently.', marks: 13, co: 'CO2', k: 'K3',
      a: `<b>Derivation</b>: bits to signal that a covered example is positive = −log₂(p/(p+n)); saving per positive after the condition = log₂(p₁/t₁) − log₂(p₀/t₀); multiplied by the p₁ positives still covered → ${T(R`\text{FOIL} = p_1(\log_2\tfrac{p_1}{t_1} - \log_2\tfrac{p_0}{t_0})`)}. <span class="mk">4 marks</span><br>
        <b>Before</b>: ${T(R`\log_2\tfrac{5}{12} = -1.2630`)}. <b>High</b>: p/t = 0.75; ${T(R`3(-0.4150 + 1.2630) = 2.544`)}. <b>Intern = Yes</b>: p/t = 0.667; ${T(R`4(-0.5850 + 1.2630) = 2.712`)}. <span class="mk">5 marks</span><br>
        <b>Discussion</b>: p/t rewards purity only and picks High; FOIL weighs purity by positives kept and picks Intern = Yes, whose finished rule (∧ Comm = Good) covers 3 placed students instead of 2. FOIL tends to give fewer, more general rules. <span class="mk">4 marks</span>`,
      tg: { q: 'FOIL gain derive panni, placement data-la CGPA = High, Intern = Yes-ku FOIL gain, p/t kandupidichu, yen vera vera choice nu explain pannunga.', a: 'Plan: (1) surprise bits idea → formula; (2) log₂(5/12); (3) rendu gains + p/t; (4) purity vs coverage discussion, 3/3 vs 2/2.' } },
    { q: 'Compare sequential covering (separate-and-conquer) with decision-tree induction (divide-and-conquer). Give advantages and disadvantages of each, with an example of a concept that suits rules better.', marks: 13, co: 'CO2', k: 'K2',
      a: `<b>Strategy</b>: covering learns one rule at a time and removes the covered examples; trees split all examples on one attribute at each node and recurse. <span class="mk">3 marks</span><br>
        <b>Covering – pros</b>: rules may use different attributes, compact for disjunctive concepts (no replication), readable and modular, good for one important class. <b>Cons</b>: slower, overlapping rules / gaps need ordering or defaults, decision lists must be read in order, perfect rules overfit. <span class="mk">4 marks</span><br>
        <b>Trees – pros</b>: fast, handle many classes and numeric attributes, mutually exclusive leaves. <b>Cons</b>: replication of subtrees, a poor root affects the whole tree, large trees are hard to read. <span class="mk">3 marks</span><br>
        <b>Example</b>: placement "any 2 of CGPA = High, Intern = Yes, Comm = Good": ID3 tree 8 leaves, depth 3, repeated subtrees; covering 3 rules + default, both 100% accurate. <span class="mk">3 marks</span>`,
      tg: { q: 'Sequential covering-a decision tree induction-oda compare pannunga; pros, cons, rules-ku suit aagura concept example.', a: 'Plan: (1) separate vs divide; (2) covering pros/cons; (3) tree pros/cons; (4) 2-of-3 example: 8 leaves vs 3 rules.' } },
    { q: 'Explain beam search for learning one rule. Trace greedy search (k = 1) and beam search (k = 2) on the placement data and compare the rules found and the number of candidates evaluated.', marks: 13, co: 'CO2', k: 'K3',
      a: `<b>Beam search</b>: Beam₀ = {empty rule}; at each step form all specialisations R ∧ c of the rules in the beam, score them, remember the best seen, keep the top k; stop when the beam is empty (all pure or no attributes). <span class="mk">4 marks</span><br>
        <b>k = 1</b>: step 1 scores 7 conditions; High 3/4 best. Step 2 scores 4: Intern = Yes 2/2 (tie with Comm = Good). Rule High ∧ Intern = Yes (2/2), 11 evaluations. <span class="mk">4 marks</span><br>
        <b>k = 2</b>: beam {High 3/4, Intern = Yes 4/6}. Step 2 scores 4 + 4 new rules (High ∧ Intern counted once): Intern = Yes ∧ Comm = Good 3/3 is best. 15 evaluations. <span class="mk">3 marks</span><br>
        <b>Comparison</b>: the wider beam finds a rule covering 3 instead of 2 positives at the cost of 4 extra evaluations; very wide beams cost more and can overfit. <span class="mk">2 marks</span>`,
      tg: { q: 'Oru rule kathukka beam search explain panni, placement data-la k = 1, k = 2 trace panni compare pannunga.', a: 'Plan: (1) beam definition; (2) k = 1: 7 + 4 = 11, 2/2; (3) k = 2: 7 + 8 = 15, 3/3; (4) trade-off.' } },
    { q: 'What is an ordered decision list? Learn a decision list for "Placed = Yes" from the placement data with PRISM and classify the students (Medium, Yes, Good), (High, No, Poor), (Low, Yes, Good) and (High, Yes, Poor). Contrast with an unordered rule set.', marks: 13, co: 'CO2', k: 'K3',
      a: `<b>Definition</b>: rules applied in order, the first that fires gives the class, a default at the end. <span class="mk">2 marks</span><br>
        <b>Learning</b>: R₁ = High ∧ Intern = Yes (step 1: High 3/4; step 2: Intern = Yes 2/2); remove S1, S2. R₂ on 10 rows: Comm = Good 3/5, then Intern = Yes 2/2 (beats High 1/1 by p); remove S5, S9. R₃ on 8 rows: High 1/2, then Comm = Good 1/1; remove S3. Default: No. <span class="mk">6 marks</span><br>
        <b>Classify</b>: (Medium, Yes, Good) → R₂ Yes; (High, No, Poor) → default No; (Low, Yes, Good) → R₂ Yes; (High, Yes, Poor) → R₁ Yes. <span class="mk">3 marks</span><br>
        <b>Unordered</b>: rules independent, conflicts resolved by voting / accuracy; easier to read individually. <span class="mk">2 marks</span>`,
      tg: { q: 'Ordered decision list na enna? Placement data-la PRISM-aal decision list kathukittu naalu students-a classify pannunga; unordered set-oda contrast.', a: 'Plan: (1) definition; (2) 3 rules with every p/t; (3) 4 classifications; (4) unordered contrast.' } },
    { q: 'Discuss overfitting in rule learning. Explain reduced-error pruning of rules with a validation set and apply it to a rule whose prefixes of length 1–4 have validation counts (p/n) 14/6, 12/2, 8/2, 5/2 and training counts 30/10, 24/3, 18/1, 12/0.', marks: 13, co: 'CO2', k: 'K3',
      a: `<b>Overfitting</b>: growing rules until perfect on training data adds conditions that fit noise; training accuracy keeps rising while accuracy on new data falls. <span class="mk">3 marks</span><br>
        <b>Pruning</b>: split data into grow and prune (validation) sets; grow on the first; delete final conditions while the score on the prune set does not fall; RIPPER score (p − n)/(p + n). <span class="mk">3 marks</span><br>
        <b>Training accuracy</b>: 0.750, 0.889, 0.947, 1.000 (always rising). <b>Validation accuracy</b>: 0.700, 0.857, 0.800, 0.714. <b>v</b>: 0.400, 0.714, 0.600, 0.429. <span class="mk">5 marks</span><br>
        <b>Decision</b>: keep 2 conditions (v = 0.714); the last two conditions are noise. Other guards: minimum coverage, Laplace, MDL. <span class="mk">2 marks</span>`,
      tg: { q: 'Rule learning-la overfitting; validation set-oda reduced-error pruning explain panni kudutha counts-ku apply pannunga.', a: 'Plan: (1) overfitting idea; (2) grow/prune split, metric; (3) moonu columns compute; (4) 2 conditions vechukko.' } },
    { q: 'Describe RIPPER and CN2 as practical sequential covering algorithms. Explain grow, prune and the MDL stopping rule of RIPPER, and the search and evaluation used by CN2.', marks: 13, co: 'CO2', k: 'K2',
      a: `<b>RIPPER</b> (Cohen 1995): classes handled from the rarest; data split 2 : 1 into grow and prune sets. <b>Grow</b>: add conditions with the largest FOIL gain until no negative is covered. <b>Prune</b>: delete any final sequence of conditions that maximises (p − n)/(p + n) on the prune set. <b>Stop</b>: after each rule compute the description length of rules + exceptions; stop when it exceeds the smallest so far by 64 bits (MDL), or when a rule's error on the prune set is ≥ 50%. <b>Optimise</b>: replacement and revision rules for each rule. <span class="mk">7 marks</span><br>
        <b>CN2</b> (Clark &amp; Niblett 1989): beam search over conjunctions (general-to-specific); evaluation by entropy (original) or Laplace accuracy (later version); a likelihood-ratio significance test removes rules that are not statistically better than chance; produces an ordered decision list (or an unordered set in the later version). <span class="mk">6 marks</span>`,
      tg: { q: 'RIPPER, CN2-a practical sequential covering algorithms-aa describe pannunga.', a: 'Plan: RIPPER: 2 : 1 split, FOIL grow, (p − n)/(p + n) prune, MDL 64 bits, optimise. CN2: beam, entropy / Laplace, significance test, ordered / unordered.' } },
    { q: 'Write a Python program that learns rules by sequential covering (PRISM) from a list of dictionaries, prints them as a decision list and classifies a new example. Explain each function.', marks: 13, co: 'CO2', k: 'K3',
      a: `<b>covers(rule, row)</b>: <code>return all(row[a] == v for a, v in rule)</code>. <span class="mk">2 marks</span><br>
        <b>learn_one_rule(rows, target, attrs)</b>: rule = [], covered = rows; while covered has a negative and attributes remain: for every unused a and value v in covered compute t and p, keep the largest (p / t, p); append it; covered = rows covered by the rule; return rule. <span class="mk">5 marks</span><br>
        <b>sequential_covering</b>: left = rows; while a target row is in left: rule = learn_one_rule(left, …); append; left = [r for r in left if not covers(rule, r)]. <span class="mk">3 marks</span><br>
        <b>classify</b>: for rule in rules: if covers(rule, row): return target; return default. Printing: "IF a = v AND … THEN target", then "ELSE default". <span class="mk">3 marks</span>`,
      tg: { q: 'Sequential covering (PRISM) Python program ezhudhi ovvoru function-ayum explain pannunga.', a: 'Plan: covers, learn_one_rule (tuple comparison), sequential_covering (remove covered), classify (first match), print format.' } },
    { q: 'For the contact-lens data, the empty rule for class hard covers p₀ = 4, n₀ = 20. Compute the FOIL gain of all nine first conditions, choose the best, and compare the result with PRISM\'s choice.', marks: 13, co: 'CO2', k: 'K3',
      a: `${T(R`\log_2\tfrac{4}{24} = -2.585`)}. <span class="mk">1 mark</span><br>
        young (2, 6): ${T(R`2(\log_2\tfrac28 + 2.585) = 2(0.585) = 1.170`)}; pre-presbyopic (1, 7) and presbyopic (1, 7): ${T(R`1(-3 + 2.585) = -0.415`)}; myope (3, 9): ${T(R`3(-2 + 2.585) = 1.755`)}; hypermetrope (1, 11): ${T(R`-3.585 + 2.585 = -1.0`)}; astigmatism = no and tears = reduced (p₁ = 0): 0; astigmatism = yes (4, 8) and tears = normal (4, 8): ${T(R`4(-1.585 + 2.585) = 4.0`)}. <span class="mk">8 marks</span><br>
        <b>Best</b>: astigmatism = yes and tears = normal tie at 4.0; the first (astigmatism = yes) is taken — the same choice as PRISM (4/12, tie broken the same way). Conditions that lower precision get negative gain and are never chosen. <span class="mk">4 marks</span>`,
      tg: { q: 'Contact-lens data, class hard: p₀ = 4, n₀ = 20. Ombadhu first conditions-kkum FOIL gain kandupidichu best choose panni PRISM-oda compare pannunga.', a: 'Plan: (1) log₂(1/6); (2) ombadhu gains (p₁ = 0 → 0, negatives); (3) tie 4.0 → astigmatism = yes; (4) PRISM-um adhe.' } },
  ],
};

const FORMULAS = [
  ['Rule accuracy (PRISM)', R`\text{acc}(R) = \frac{p}{t},\qquad t = p + n`, 'p = covered rows of the target class, n = covered rows of other classes.'],
  ['PRISM choice', R`c^{*} = \arg\max_{c}\ \Big(\frac{p_c}{t_c},\ p_c\Big)`, 'Largest accuracy; a tie goes to the larger p.'],
  ['Laplace estimate', R`\text{Lap}(R) = \frac{p + 1}{t + k}`, 'k classes (k = 2 for yes / no). Pulls small rules towards 1/k.'],
  ['FOIL gain', R`\text{FOIL} = p_1\left(\log_2\frac{p_1}{p_1+n_1} - \log_2\frac{p_0}{p_0+n_0}\right)`, 'Before (p₀, n₀) and after (p₁, n₁) adding one condition; 0 when p₁ = 0.'],
  ['Covering step', R`E_{i+1} = E_i - \{x \in E_i : R_i \text{ covers } x\}`, 'Separate: remove the rows the new rule covers; stop when no positive is left.'],
  ['Beam step', R`\text{Beam}_{i+1} = \text{top}_k\{R \wedge c : R \in \text{Beam}_i\}`, 'k = 1 is greedy search.'],
  ['RIPPER pruning metric', R`v(R) = \frac{p - n}{p + n}`, 'Computed on the prune (validation) set; delete final conditions while v does not fall.'],
];
const FORMULA_TG = {
  'p = covered rows of the target class, n = covered rows of other classes.': 'p = cover aana target class rows, n = cover aana matha class rows.',
  'Largest accuracy; a tie goes to the larger p.': 'Periya accuracy; tie-na periya p.',
  'k classes (k = 2 for yes / no). Pulls small rules towards 1/k.': 'k classes (yes / no-ku k = 2). Chinna rules-a 1/k pakkam izhukkum.',
  'Before (p₀, n₀) and after (p₁, n₁) adding one condition; 0 when p₁ = 0.': 'Oru condition add panradhukku munnaadi (p₀, n₀), appuram (p₁, n₁); p₁ = 0-na 0.',
  'Separate: remove the rows the new rule covers; stop when no positive is left.': 'Separate: pudhu rule cover panra rows remove; positive meedhi illa-na stop.',
  'k = 1 is greedy search.': 'k = 1 = greedy search.',
  'Computed on the prune (validation) set; delete final conditions while v does not fall.': 'Prune (validation) set-la kandupidikkanum; v koraiyaadha varaikkum kadaisi conditions delete.',
};
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, FORMULA_TG);

/* ---------- animations ---------- */
const yn = (y, n) => '<div class="balls">' + Array.from({ length: y }, () => '<span class="ball y">Y</span>').join('') + Array.from({ length: n }, () => '<span class="ball n">N</span>').join('') + '</div>';
const cname = c => `${c.a} = ${c.v}`;
/* a sentence (en, tg) that explains why the best candidate of a step won */
const whyBest = st => {
  const b = st.best, rivals = st.cands.filter(c => c !== b && c.p * b.t === b.p * c.t);
  const second = st.cands.filter(c => c !== b).reduce((m, c) => (!m || betterPT(c, m) ? c : m), null);
  let en = `<b>${cname(b)}</b> covers ${b.t} row${b.t > 1 ? 's' : ''}, ${b.p} placed → <b>${b.p}/${b.t} = ${f3(b.p / b.t)}</b>, the largest p/t.`;
  let tg = `<b>${cname(b)}</b> ${b.t} row${b.t > 1 ? 's' : ''} cover pannudhu, ${b.p} placed → <b>${b.p}/${b.t} = ${f3(b.p / b.t)}</b>, periya p/t.`;
  if (rivals.length){
    const r = rivals[0];
    if (r.p === b.p){ en += ` ${cname(r)} ties (${r.p}/${r.t}, same p), so the first one is kept.`; tg += ` ${cname(r)} tie (${r.p}/${r.t}, adhe p), so first-a vechukrom.`; }
    else { en += ` ${cname(r)} has the same accuracy (${r.p}/${r.t}) but a smaller p, so the <b>larger p wins</b>.`; tg += ` ${cname(r)}-ku adhe accuracy (${r.p}/${r.t}), aana p kammi, so <b>periya p jeyikkum</b>.`; }
  } else if (second){ en += ` Next best: ${cname(second)} ${second.p}/${second.t} = ${f3(second.p / second.t)}.`; tg += ` Adutha best: ${cname(second)} ${second.p}/${second.t} = ${f3(second.p / second.t)}.`; }
  return [en, tg];
};

const ANIMS = {
  /* NEW WORD: separate-and-conquer. The whole PRISM covering run on the 12 students */
  covering(el){
    const lines = ['left ← all 12 students', '<b>while</b> left has a placed (Yes) student:', '    rule ← IF (empty) THEN Yes', '    <b>while</b> rule covers a No student:', '        try every A = v not in rule: count p, t on covered rows', '        add the A = v with the largest p/t (tie → larger p)', '    save rule; <b>left ← left − rows covered by rule</b>', 'ELSE No   (default rule)'];
    const gone = {}, saved = [], frames = [];
    const pic = (hi, side) => `<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start"><div>${plTable({ gone: Object.assign({}, gone), hi })}</div><div style="max-width:340px">${side}</div></div>`;
    const cards = () => saved.map((r, i) => ruleCard(i + 1, r.rule, 'Yes', r.p, r.t)).join('');
    frames.push({ pic: pic([], `<div class="lhead">${L2('All students', 'Ella students')}</div>${yn(5, 7)}<p class="stepinfo">5 Yes · 7 No</p>`), on: 0, upto: 2,
      vars: [lv('left', L2('students not yet explained', 'innum explain aagaadha students'), '12', L2('count the rows', 'rows ennunga'), true), lv('Yes in left', L2('placed students still to explain', 'explain panna vendiya placed students'), '5', 'S1, S2, S3, S5, S9')],
      cap: ['Start with all <b>12 students</b>: 5 placed (Yes), 7 not. Goal: rules that explain every placed student.', 'Ella <b>12 students</b>-oda start: 5 placed (Yes), 7 illa. Goal: ovvoru placed student-ayum explain panra rules.'] });
    PL_RULES.forEach((R, ri) => {
      const left = R.before, pl = countP(left, 'Yes');
      frames.push({ pic: pic(left.map(r => r.id), `<div class="lhead">${L2('Rule', 'Rule')} ${ri + 1}</div><div style="font-family:var(--mono)">IF (empty) THEN Yes</div><p class="stepinfo">${L2('covers every row left', 'meedhi ella row-ayum cover pannum')}: ${pl}/${left.length}</p>`), on: [1, 2], upto: 6,
        vars: [lv('left', L2('students not yet explained', 'innum explain aagaadha students'), String(left.length), ri ? L2('after removing earlier rules', 'munnaadi rules remove panna appuram') : L2('all rows', 'ella rows')), lv('rule', L2('the rule being grown', 'valarra rule'), '[ ]', L2('empty: covers everything', 'empty: ellathaiyum cover')), lv('p/t', L2('accuracy of the empty rule', 'empty rule accuracy'), `${pl}/${left.length}`, `${pl} Yes ÷ ${left.length} ${L2('rows', 'rows')}`, true)],
        cap: [`${pl} placed student${pl > 1 ? 's are' : ' is'} still unexplained, so grow <b>rule ${ri + 1}</b>. It starts empty and covers all ${left.length} rows left (${pl}/${left.length}).`, `${pl} placed student${pl > 1 ? 's' : ''} innum explain aagala, so <b>rule ${ri + 1}</b> valarkkalaam. Empty-aa start aagi meedhi ${left.length} rows-ayum cover pannum (${pl}/${left.length}).`] });
      let partial = [];
      R.steps.forEach((st, si) => {
        partial = partial.concat([[st.best.a, st.best.v]]);
        const cov = st.cov.filter(r => covers(partial, r)), w = whyBest(st);
        frames.push({ pic: pic(cov.map(r => r.id), `<div class="lhead">${L2('Step', 'Step')} ${si + 1}: ${L2(`counted on the ${st.cov.length} covered rows`, `${st.cov.length} covered rows-la count`)}</div>${candTable(st)}<div style="font-family:var(--mono);margin-top:6px">${ruleTxt(partial, 'Yes')}</div>`), on: [3, 4, 5], upto: 6,
          vars: [lv('covered', L2('rows the rule covered before this step', 'indha step-ku munnaadi rule cover panna rows'), String(st.cov.length), si ? L2('rows that pass the earlier conditions', 'munnaadi conditions pass aana rows') : L2('all rows left', 'meedhi ella rows')), lv(cname(st.best), L2('the condition added', 'add aana condition'), `${st.best.p}/${st.best.t}`, `${st.best.p} Yes ÷ ${st.best.t} ${L2('rows', 'rows')}`, true), lv('rule', L2('the rule so far', 'ippo varaikkum rule'), partial.map(c => c.join('=')).join(' ∧ '), L2(`${si + 1} condition(s)`, `${si + 1} condition(s)`)), lv('n', L2('No rows still covered', 'innum cover aagura No rows'), String(st.best.t - st.best.p), `${st.best.t} − ${st.best.p}`)],
          cap: [w[0] + (st.best.p === st.best.t ? ' The rule is now <b>pure</b>: stop growing.' : ` It still covers ${st.best.t - st.best.p} No row(s): add another condition.`), w[1] + (st.best.p === st.best.t ? ' Rule ippo <b>pure</b>: valarpadha nirutthu.' : ` Innum ${st.best.t - st.best.p} No row(s) cover pannudhu: innoru condition add pannu.`)] });
      });
      saved.push(R);
      frames.push({ pic: pic(R.covered.map(r => r.id), `<div style="display:flex;flex-direction:column;gap:8px">${cards()}</div>`), on: 6, upto: 7,
        vars: [lv(`R${ri + 1}`, L2('the finished rule', 'mudinja rule'), `${R.p}/${R.t}`, R.covered.map(r => r.id).join(', '), true), lv('rules', L2('rules saved so far', 'ippo varaikkum save aana rules'), String(ri + 1), '')],
        cap: [`Rule ${ri + 1} is saved: it covers ${R.covered.map(r => r.id).join(', ')}, all placed (${R.p}/${R.t}).`, `Rule ${ri + 1} save aachu: ${R.covered.map(r => r.id).join(', ')}-a cover pannudhu, ellarum placed (${R.p}/${R.t}).`] });
      R.covered.forEach(r => { gone[r.id] = 'R' + (ri + 1); });
      const after = left.filter(r => !covers(R.rule, r)), pa = countP(after, 'Yes');
      frames.push({ pic: pic([], `<div style="display:flex;flex-direction:column;gap:8px">${cards()}</div>`), on: [6, 1], upto: 7,
        vars: [lv('left', L2('students not yet explained', 'innum explain aagaadha students'), String(after.length), `${left.length} − ${R.covered.length}`, true), lv('Yes in left', L2('placed students still to explain', 'explain panna vendiya placed students'), String(pa), pa ? after.filter(r => r.y === 'Yes').map(r => r.id).join(', ') : L2('none: stop', 'illa: stop'), true)],
        cap: [`<b>Separate:</b> the ${R.covered.length} covered row(s) are struck out. ${after.length} rows are left with ${pa} placed. ${pa ? 'Conquer them with the next rule.' : 'No placed student is left, so the outer loop stops.'}`, `<b>Separate:</b> cover aana ${R.covered.length} row(s) adichu vidapadudhu. ${after.length} rows meedhi, adhula ${pa} placed. ${pa ? 'Adutha rule-aal avangala conquer pannu.' : 'Placed student yaarum meedhi illa, so outer loop nikkum.'}`] });
    });
    frames.push({ pic: pic([], `<div class="lhead">${L2('The decision list', 'Decision list')}</div>${DL_EN}`), on: 7, upto: 8,
      vars: [lv('rules', L2('rules learnt', 'kathukitta rules'), '3', '2 + 2 + 1 = 5 Yes'), lv('default', L2('answer when no rule fires', 'endha rule-um fire aagalaina answer'), 'No', L2('the 7 rows left are all No', 'meedhi 7 rows ellam No'), true)],
      cap: ['Three rules explain all 5 placed students; everyone else gets the <b>default</b> No. Read top to bottom, this is a <b>decision list</b>.', 'Moonu rules 5 placed students-ayum explain pannudhu; matthavangalukku <b>default</b> No. Mela irundhu keezha padichaa idhu oru <b>decision list</b>.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The algorithm', 'Algorithm'), speed: 3800 });
  },

  /* NEW WORD: FOIL gain, piece by piece for two first conditions */
  foil(el){
    const lines = [T(R`\text{FOIL} = p_1\Big(\log_2\tfrac{p_1}{p_1+n_1} - \log_2\tfrac{p_0}{p_0+n_0}\Big)`), T(R`\text{before: } p_0 = 5,\ n_0 = 7,\ \tfrac{5}{12} = 0.4167`), T(R`\log_2 0.4167 = -1.2630`),
      T(R`\text{High: } p_1 = 3,\ n_1 = 1,\ \tfrac34 = 0.75`), T(R`\log_2 0.75 = -0.4150`), T(R`\text{gain} = 3\,(-0.4150 + 1.2630) = 3 \times 0.8480 = 2.544`),
      T(R`\text{Intern=Yes: } p_1 = 4,\ n_1 = 2,\ \tfrac46 = 0.6667`), T(R`\log_2 0.6667 = -0.5850`), T(R`\text{gain} = 4\,(-0.5850 + 1.2630) = 4 \times 0.6781 = 2.712`),
      T(R`2.712 > 2.544 \Rightarrow \text{FOIL adds Intern = Yes}`)];
    const grp = (t, y, n, on, extra = '') => `<div class="gcard${on ? ' on' : ''}"><div class="gt">${t}</div>${yn(y, n)}<div class="gs">${y} Yes · ${n} No${extra}</div></div>`;
    const pic = (a, b, c) => `<div style="display:flex;flex-wrap:wrap;gap:10px">${grp(L2('Empty rule', 'Empty rule'), 5, 7, a, a ? ' · 0.417' : '')}${grp('CGPA = High', 3, 1, b, b ? ' · 0.75' : '')}${grp('Intern = Yes', 4, 2, c, c ? ' · 0.667' : '')}</div>`;
    const P0 = lv('p₀/t₀', L2('precision before the condition', 'condition-ku munnaadi precision'), '0.4167', '5 ÷ 12'), LG0 = lv('log₂ before', L2('minus the bits needed per positive', 'positive-ku venum bits (minus)'), '−1.2630', 'log₂ 0.4167');
    const frames = [
      { pic: pic(false, false, false), on: 0, upto: 1, vars: [], cap: ['FOIL gain scores one condition: <b>how many bits it saves per positive</b> × <b>how many positives remain</b>. We compare two first conditions on the 12 students.', 'FOIL gain oru condition-a score pannum: <b>positive-ku evlo bits save</b> × <b>evlo positives meedhi</b>. 12 students-la rendu first conditions-a compare pannrom.'] },
      { pic: pic(true, false, false), on: 1, upto: 2, vars: [lv('p₀, n₀', L2('positives, negatives covered now', 'ippo cover aagura positives, negatives'), '5, 7', L2('the empty rule covers all 12', 'empty rule 12-um cover')), Object.assign({}, P0, { hot: true })], cap: ['Before any condition the rule covers all 12 students: 5 placed, 7 not. Precision = 5/12 = 0.4167.', 'Endha condition-um illaama rule 12 students-ayum cover pannum: 5 placed, 7 illa. Precision = 5/12 = 0.4167.'] },
      { pic: pic(true, false, false), on: 2, upto: 3, vars: [P0, Object.assign({}, LG0, { hot: true })], cap: ['log₂ 0.4167 = −1.2630: to say "this covered student is placed" costs 1.263 bits now.', 'log₂ 0.4167 = −1.2630: "indha covered student placed" nu solla ippo 1.263 bits aagum.'] },
      { pic: pic(true, true, false), on: [3, 4], upto: 5, vars: [P0, LG0, lv('p₁, n₁', L2('after adding CGPA = High', 'CGPA = High add panna appuram'), '3, 1', L2('the 4 High students', '4 High students')), lv('log₂ after', L2('bits per positive after (minus)', 'appuram positive-ku bits (minus)'), '−0.4150', 'log₂ 0.75', true)], cap: ['CGPA = High keeps 3 placed and 1 not: precision 0.75, log₂ 0.75 = −0.4150. Each positive now costs only 0.415 bits.', 'CGPA = High 3 placed, 1 illa vechukkum: precision 0.75, log₂ 0.75 = −0.4150. Ovvoru positive-kkum ippo 0.415 bits dhaan.'] },
      { pic: pic(true, true, false), on: 5, upto: 6, vars: [lv('saving', L2('bits saved per positive', 'positive-ku save aana bits'), '0.8480', '−0.4150 + 1.2630'), lv('FOIL(High)', L2('gain = saving × p₁', 'gain = saving × p₁'), '2.544', '3 × 0.8480', true)], cap: ['Saving per positive = −0.4150 − (−1.2630) = 0.848 bits; 3 positives keep it: <b>gain 2.544</b>.', 'Positive-ku saving = −0.4150 − (−1.2630) = 0.848 bits; 3 positives adha vechukkum: <b>gain 2.544</b>.'] },
      { pic: pic(true, false, true), on: [6, 7], upto: 8, vars: [P0, LG0, lv('p₁, n₁', L2('after adding Intern = Yes', 'Intern = Yes add panna appuram'), '4, 2', L2('the 6 interns', '6 interns')), lv('log₂ after', L2('bits per positive after (minus)', 'appuram positive-ku bits (minus)'), '−0.5850', 'log₂ 0.6667', true)], cap: ['Intern = Yes keeps 4 placed and 2 not: precision 0.667 (less pure than High), log₂ = −0.5850.', 'Intern = Yes 4 placed, 2 illa vechukkum: precision 0.667 (High-a vida kammi pure), log₂ = −0.5850.'] },
      { pic: pic(true, false, true), on: 8, upto: 9, vars: [lv('saving', L2('bits saved per positive', 'positive-ku save aana bits'), '0.6781', '−0.5850 + 1.2630'), lv('FOIL(Intern=Yes)', L2('gain = saving × p₁', 'gain = saving × p₁'), '2.712', '4 × 0.6781', true)], cap: ['Smaller saving (0.678) but <b>4</b> positives keep it: <b>gain 2.712</b>.', 'Saving kammi (0.678), aana <b>4</b> positives vechukkum: <b>gain 2.712</b>.'] },
      { pic: pic(false, true, true), on: 9, upto: 10, vars: [lv('FOIL(High)', '', '2.544', 'p/t 0.75'), lv('FOIL(Intern=Yes)', '', '2.712', 'p/t 0.667', true)], cap: ['FOIL chooses <b>Intern = Yes</b>, PRISM (p/t) chooses <b>CGPA = High</b>. FOIL rewards keeping more positives; its finished rule covers 3 placed students instead of 2.', 'FOIL <b>Intern = Yes</b> choose pannum, PRISM (p/t) <b>CGPA = High</b>. Adhiga positives vechukkuradhukku FOIL reward kudukkum; adhoda mudinja rule 2 badhilaa 3 placed students-a cover pannum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The working', 'Working'), speed: 3400 });
  },

  /* beam search k = 2 against greedy k = 1 on the placement data */
  beam(el){
    const G = beamSearch(PL, 'Yes', PL_N, 1), B = beamSearch(PL, 'Yes', PL_N, 2);
    const lines = ['Beam ← { IF (empty) THEN Yes }', '<b>repeat</b>:', '    specialise every rule in Beam by one condition', '    score each new rule by (p/t, p); remember the best', '    Beam ← the <b>k</b> best new rules that are not pure', '<b>until</b> Beam is empty', 'return the best rule seen'];
    const rr = c => `${c.rule.map(x => x.join('=')).join(' ∧ ')}`;
    const list = (cs, keep, mark) => `<table class="t mini"><tr><th>${L2('rule', 'rule')}</th><th>p/t</th></tr>${cs.map(c => `<tr style="${keep.includes(c) ? 'background:#dcfce7;font-weight:700' : mark && c === mark ? 'background:#e0e7ff;font-weight:700' : ''}"><td>${rr(c)}</td><td>${ptTxt(c)} = ${f3(c.p / c.t)}</td></tr>`).join('')}</table>`;
    const two = (a, b) => `<div style="display:flex;flex-wrap:wrap;gap:14px"><div><div class="lhead">${L2('Greedy (k = 1)', 'Greedy (k = 1)')}</div>${a}</div><div><div class="lhead">${L2('Beam (k = 2)', 'Beam (k = 2)')}</div>${b}</div></div>`;
    const s1 = G.steps[0].cands;
    const frames = [
      { pic: list(s1, []), on: [0, 1, 2, 3], upto: 4, vars: [lv('new rules', L2('one-condition rules scored', 'score aana one-condition rules'), String(s1.length), '3 + 2 + 2'), lv('best', L2('best so far', 'ippo varaikkum best'), 'CGPA=High 3/4', '0.75', true)], cap: ['Step 1 is the same for both: all 7 one-condition rules, sorted by (p/t, p).', 'Step 1 rendukkum ore maadhiri: 7 one-condition rules-um, (p/t, p)-aal sort.'] },
      { pic: two(list(s1, G.steps[0].top), list(s1, B.steps[0].top)), on: 4, upto: 5, vars: [lv('greedy beam', L2('kept by k = 1', 'k = 1 vechukkuradhu'), 'High', L2('top 1', 'top 1')), lv('k = 2 beam', L2('kept by k = 2', 'k = 2 vechukkuradhu'), 'High, Intern=Yes', L2('top 2 (Intern before Comm on the tie)', 'top 2 (tie-la Intern, Comm-ku munnaadi)'), true)], cap: ['Greedy keeps only High (3/4). The beam also keeps the runner-up Intern = Yes (4/6), which covers more placed students.', 'Greedy High (3/4) mattum vechukkum. Beam runner-up Intern = Yes (4/6)-ayum vechukkum, adhu adhiga placed students-a cover pannum.'] },
      { pic: two(list(G.steps[1].cands, G.steps[1].top.slice(0, 1)), '<p class="stepinfo">…</p>'), on: [2, 3], upto: 4, vars: [lv('new rules', L2('greedy step 2', 'greedy step 2'), String(G.steps[1].cands.length), L2('specialisations of High', 'High-oda specialisations')), lv('best', L2('greedy result', 'greedy result'), 'High ∧ Intern=Yes 2/2', L2('pure: stop', 'pure: stop'), true)], cap: ['Greedy specialises High only: 4 new rules. High ∧ Intern = Yes is pure (2/2) and ends the search. Total scored: 7 + 4 = <b>11</b>.', 'Greedy High-a mattum specialise pannum: 4 pudhu rules. High ∧ Intern = Yes pure (2/2), search mudiyum. Mottham score: 7 + 4 = <b>11</b>.'] },
      { pic: two(list(G.steps[1].cands, G.steps[1].top.slice(0, 1)), list(B.steps[1].cands, B.steps[1].top.slice(0, 1))), on: [2, 3], upto: 4, vars: [lv('new rules', L2('beam step 2 (High ∧ Intern counted once)', 'beam step 2 (High ∧ Intern oru thadava)'), String(B.steps[1].cands.length), '4 + 4'), lv('best', L2('beam result', 'beam result'), 'Intern=Yes ∧ Comm=Good 3/3', '(1, 3) > (1, 2)', true)], cap: ['The beam specialises both rules: 8 new rules. <b>Intern = Yes ∧ Comm = Good</b> is pure and covers 3, beating 2/2 on p. Total scored: 7 + 8 = <b>15</b>.', 'Beam rendu rules-ayum specialise pannum: 8 pudhu rules. <b>Intern = Yes ∧ Comm = Good</b> pure, 3 cover, p-la 2/2-a jeyikkum. Mottham score: 7 + 8 = <b>15</b>.'] },
      { pic: `<div style="display:flex;flex-wrap:wrap;gap:10px">${ruleCard('k = 1', G.best.rule, 'Yes', G.best.p, G.best.t, ` · ${G.scored} ${L2('scored', 'score')}`)}${ruleCard('k = 2', B.best.rule, 'Yes', B.best.p, B.best.t, ` · ${B.scored} ${L2('scored', 'score')}`)}</div>`, on: 6, upto: 7, vars: [lv('k = 1', '', `${G.best.p}/${G.best.t}`, `${G.scored} ${L2('rules scored', 'rules score')}`), lv('k = 2', '', `${B.best.p}/${B.best.t}`, `${B.scored} ${L2('rules scored', 'rules score')}`, true)], cap: ['For 4 more evaluations the beam finds a perfect rule that explains one more student. Greedy can never undo its first choice.', '4 extra evaluations-la beam innum oru student-a explain panra perfect rule kandupidikkum. Greedy adhoda first choice-a maatha mudiyaadhu.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The search', 'Search'), speed: 3600 });
  },

  /* code trace: learn_one_rule(rows, "Yes", attrs) line by line (values in sorted order, as in Python) */
  codetrace(el){
    const code = PY_LEARN.split('\n').concat(['', 'print(learn_one_rule(rows, "Yes", attrs))']).map(esc);
    const run = learnOne(PL, 'Yes', PL_N, PL_V, 'pt', true);
    const notIn = (cov, ids) => Object.fromEntries(PL.filter(r => !cov.includes(r)).map(r => [r.id, '–']));
    const pic = (cov, hi, maths, out) => `<div style="max-height:300px;overflow:auto">${(() => { const g = notIn(cov); return `<table class="t mini"><tr><th></th>${PL_N.map(n => `<th>${n}</th>`).join('')}<th>class</th></tr>${PL.map(r => `<tr style="${g[r.id] ? 'opacity:.3' : hi.includes(r.id) ? 'background:#fef3c7' : ''}"><td>${r.id}</td>${PL_N.map(n => `<td>${r[n]}</td>`).join('')}<td>${yc(r.y)}</td></tr>`).join('')}</table>`; })()}</div><div class="lhead" style="margin-top:6px">${L2('What this line means', 'Indha line-oda artham')}</div><div class="fbox">${maths}</div>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const frames = [], ruleS = r => '[' + r.map(c => `('${c[0]}', '${c[1]}')`).join(', ') + ']';
    const F = (on, cov, hi, maths, vars, cap, out) => frames.push({ on, pic: pic(cov, hi, maths, out), vars, cap });
    const V = { rows: lv('rows', L2('the 12 students', '12 students'), '12 rows', L2('argument', 'argument')), target: lv('target', L2('the class the rule predicts', 'rule predict panra class'), '"Yes"', L2('argument', 'argument')) };
    F(code.length - 1, PL, [], T(R`\text{learn one rule for class Yes}`), [V.rows, V.target, lv('attrs', L2('attributes we may test', 'test panna mudiyura attributes'), "['CGPA', 'Intern', 'Comm']", L2('argument', 'argument'))], ['Call <code>learn_one_rule(rows, "Yes", attrs)</code> on all 12 students.', 'Ella 12 students mela <code>learn_one_rule(rows, "Yes", attrs)</code> call pannrom.']);
    F(1, PL, [], T(R`R = \varnothing \ (\text{IF true THEN Yes})`), [V.rows, lv('rule', L2('the rule being grown', 'valarra rule'), '[]', L2('empty: the most general rule', 'empty: romba general rule'), true)], ['<code>rule = []</code>: the empty rule covers everyone.', '<code>rule = []</code>: empty rule ellaraiyum cover pannum.']);
    F(2, PL, [], T(R`\text{covered} = E,\ \ 5/12`), [lv('rule', L2('the rule being grown', 'valarra rule'), '[]', ''), lv('covered', L2('rows the rule covers now', 'rule ippo cover panra rows'), '12 rows', 'rows', true)], ['<code>covered = rows</code>: all 12 rows, 5 Yes and 7 No.', '<code>covered = rows</code>: 12 rows-um, 5 Yes, 7 No.']);
    let rule = [];
    run.steps.forEach((st, si) => {
      const negs = st.cov.length - countP(st.cov, 'Yes');
      F(3, st.cov, [], T(`${si} < 3 \\ \\wedge\\ ${negs} \\text{ No rows covered} \\Rightarrow \\text{True}`), [lv('rule', L2('the rule so far', 'ippo varaikkum rule'), ruleS(rule), ''), lv('covered', L2('rows the rule covers now', 'rule ippo cover panra rows'), `${st.cov.length} rows`, `${countP(st.cov, 'Yes')} Yes + ${negs} No`, true)], [`The while test: the rule has ${si} condition(s) and still covers <b>${negs} No</b> row(s), so we grow it.`, `While test: rule-la ${si} condition(s), innum <b>${negs} No</b> row(s) cover pannudhu, so valarkkalaam.`]);
      F(4, st.cov, [], T(R`\text{best} = \text{None},\ \text{best\_key} = (-1, -1)`), [lv('best_key', L2('best (p/t, p) so far', 'ippo varaikkum best (p/t, p)'), '(-1, -1)', L2('smaller than any real tuple', 'endha real tuple-um idha vida periyadhu'), true)], ['Reset the best: (−1, −1) is beaten by any real (p/t, p).', 'Best-a reset: endha real (p/t, p)-um (−1, −1)-a jeyikkum.']);
      let bk = null, bestC = null, lastA = null;
      PL_N.forEach(a => { if (rule.some(c => c[0] === a)) F([5, 6, 7], st.cov, [], T(`\\text{${a}} \\in R \\Rightarrow \\text{skip}`), [lv('a', L2('attribute being tried', 'try aagura attribute'), `'${a}'`, ''), lv('rule', L2('the rule so far', 'ippo varaikkum rule'), ruleS(rule), '', true)], [`<code>${a}</code> is already in the rule, so <code>continue</code> skips it (a rule never tests an attribute twice).`, `<code>${a}</code> already rule-la irukku, so <code>continue</code> skip pannum (rule oru attribute-a rendu thadava test pannaadhu).`]); });
      st.cands.forEach(c => {
        const hi = st.cov.filter(r => r[c.a] === c.v).map(r => r.id), upd = betterPT(c, bestC);
        const keyS = `(${f3(c.p / c.t)}, ${c.p})`, oldS = bk || '(-1, -1)';
        if (upd){ bestC = c; bk = keyS; }
        F(upd ? [8, 9, 10, 11, 12] : [8, 9, 10, 11], st.cov, hi, T(`\\text{${c.a}} = \\text{${c.v}}:\\ t = ${c.t},\\ p = ${c.p},\\ (\\tfrac{${c.p}}{${c.t}}, ${c.p}) = ${keyS.replace(/[()]/g, '')}` + (upd ? '\\ \\checkmark' : '')),
          [lv('a, v', L2('the condition being tried', 'try aagura condition'), `'${c.a}', '${c.v}'`, ''), lv('t', L2('covered rows with a = v', 'a = v irukura covered rows'), String(c.t), L2('yellow rows', 'manjal rows')), lv('p', L2('of them placed', 'adhula placed'), String(c.p), L2('yellow rows with Yes', 'Yes irukura manjal rows')), lv('best', L2('best condition so far', 'ippo varaikkum best condition'), `('${bestC.a}', '${bestC.v}')`, `best_key = ${bk}`, upd)],
          upd ? [`<b>${c.a} = ${c.v}</b>: t = ${c.t}, p = ${c.p}. ${keyS} &gt; ${oldS}, so it becomes the new best.`, `<b>${c.a} = ${c.v}</b>: t = ${c.t}, p = ${c.p}. ${keyS} &gt; ${oldS}, so idhu pudhu best.`]
            : [`<b>${c.a} = ${c.v}</b>: t = ${c.t}, p = ${c.p}. ${keyS} is not greater than ${bk}${keyS === bk ? ' (equal, and > needs strictly bigger)' : ''}: best stays.`, `<b>${c.a} = ${c.v}</b>: t = ${c.t}, p = ${c.p}. ${keyS} ${bk}-a vida periyadhu illa${keyS === bk ? ' (equal, > ku strictly periyadhu venum)' : ''}: best maaradhu.`]);
      });
      rule = rule.concat([[st.best.a, st.best.v]]);
      F(13, st.cov, st.cov.filter(r => r[st.best.a] === st.best.v).map(r => r.id), T(`R \\leftarrow R \\wedge (\\text{${st.best.a}} = \\text{${st.best.v}})`), [lv('rule', L2('the rule so far', 'ippo varaikkum rule'), ruleS(rule), L2('best appended', 'best append aachu'), true)], [`Append the winner <b>${st.best.a} = ${st.best.v}</b> to the rule.`, `Jeyichadha <b>${st.best.a} = ${st.best.v}</b> rule-la append pannrom.`]);
      const nc = st.cov.filter(r => covers(rule, r));
      F(14, nc, [], T(`|\\text{covered}| = ${nc.length},\\ \\ ${countP(nc, 'Yes')} \\text{ Yes}`), [lv('covered', L2('rows the rule covers now', 'rule ippo cover panra rows'), `${nc.length} rows`, nc.map(r => r.id).join(', '), true)], [`Keep only the rows the longer rule covers: ${nc.map(r => r.id).join(', ')} (${countP(nc, 'Yes')} Yes, ${nc.length - countP(nc, 'Yes')} No).`, `Neelamaana rule cover panra rows mattum: ${nc.map(r => r.id).join(', ')} (${countP(nc, 'Yes')} Yes, ${nc.length - countP(nc, 'Yes')} No).`]);
    });
    F(3, run.cov, [], T(R`0 \text{ No rows covered} \Rightarrow \text{False}`), [lv('covered', L2('rows the rule covers now', 'rule ippo cover panra rows'), `${run.cov.length} rows`, L2('all Yes', 'ellam Yes'), true)], ['The while test is False: every covered row is placed. The rule is pure.', 'While test False: cover aana ella row-um placed. Rule pure.']);
    F(15, run.cov, [], T(R`R = \text{CGPA}{=}\text{High} \wedge \text{Intern}{=}\text{Yes}`), [lv('return', L2('the learnt rule', 'kathukitta rule'), ruleS(rule), '2/2', true)], ['<code>return rule</code>.', '<code>return rule</code>.']);
    F(code.length - 1, run.cov, [], T(R`\text{IF CGPA = High AND Intern = Yes THEN Yes}`), [], ['Printed: the same rule 1 we found by hand.', 'Print aanadhu: kaila kandupidicha adhe rule 1.'], esc(ruleS(rule)));
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2600 });
  },
};


LESSONS.push({
 num: 22, co: 'CO2', k: 'K2', title: 'Sequential covering',
 sub: 'Learn a set of IF–THEN rules one rule at a time (PRISM, FOIL gain, beam search), prune them, and use them as a decision list, by hand and in Python',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
})();
