/* Topic 18 · Incremental tree induction (Unit I · Decision trees · CO1) */
(() => {
const T = s => tex(s, false);
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a;
/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* Play Tennis (Mitchell, Table 3.2): Outlook, Temp, Humidity, Wind, Play */
const ROWS = [
  ['Sunny','Hot','High','Weak','No'], ['Sunny','Hot','High','Strong','No'], ['Overcast','Hot','High','Weak','Yes'], ['Rain','Mild','High','Weak','Yes'],
  ['Rain','Cool','Normal','Weak','Yes'], ['Rain','Cool','Normal','Strong','No'], ['Overcast','Cool','Normal','Strong','Yes'], ['Sunny','Mild','High','Weak','No'],
  ['Sunny','Cool','Normal','Weak','Yes'], ['Rain','Mild','Normal','Weak','Yes'], ['Sunny','Mild','Normal','Strong','Yes'], ['Overcast','Mild','High','Strong','Yes'],
  ['Overcast','Hot','Normal','Weak','Yes'], ['Rain','Mild','High','Strong','No']];
const NAMES = ['Outlook', 'Temp', 'Humidity', 'Wind'];
const ACOL = { Outlook: '#d97706', Temp: '#2e44b8', Humidity: '#6d4bc2', Wind: '#0f766e' };
/* the order in which the 14 days ARRIVE in our story (a fixed shuffle: random.Random(508)) */
const ARR = [5, 10, 4, 6, 1, 12, 3, 14, 2, 8, 7, 11, 13, 9];
const TABORD = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
const sum = a => a.reduce((x, y) => x + y, 0);
const H = c => { const t = sum(c); return t ? c.reduce((e, x) => x ? e - x / t * Math.log2(x / t) : e, 0) : 0; };
const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const gainTable = (cls, tab) => { const n = sum(cls); return H(cls) - Object.values(tab).reduce((s, c) => s + sum(c) / n * H(c), 0); };
/* feed the days one at a time; after every day keep the class counts, the count table of every attribute and the gains */
const stream = order => {
  const cls = [0, 0], cnt = Object.fromEntries(NAMES.map(a => [a, {}])), out = [];
  let prev = null;
  order.forEach((d, i) => {
    const r = ROWS[d - 1], y = r[4] === 'Yes' ? 0 : 1;
    cls[y]++;
    NAMES.forEach((a, j) => { (cnt[a][r[j]] = cnt[a][r[j]] || [0, 0])[y]++; });
    const h = H(cls), g = Object.fromEntries(NAMES.map(a => [a, Math.max(0, gainTable(cls, cnt[a]))]));
    const best = h > 1e-12 ? NAMES.reduce((b, a) => g[a] > g[b] + 1e-12 ? a : b) : null;
    const sorted = NAMES.map(a => g[a]).sort((p, q) => q - p);
    out.push({ d, row: r, y, n: i + 1, cls: cls.slice(), cnt: JSON.parse(JSON.stringify(cnt)), h, g, best, margin: best ? sorted[0] - sorted[1] : 0,
      first: !!best && !prev, changed: !!best && !!prev && best !== prev });
    if (best) prev = best;
  });
  return out;
};
const SA = stream(ARR), ST = stream(TABORD);
/* Hoeffding bound and the number of examples needed */
const hoeff = (R, d, n) => Math.sqrt(R * R * Math.log(1 / d) / (2 * n));
const nNeed = (R, d, g) => Math.ceil(R * R * Math.log(1 / d) / (2 * g * g));
const fr = (a, b) => `\\tfrac{${a}}{${b}}`;
const esc2 = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const DAYTABLE = `<table class="t mini"><tr><th>Day</th><th>Outlook</th><th>Temp</th><th>Humidity</th><th>Wind</th><th>Play</th></tr>${ROWS.map((r, i) => `<tr><td>D${i + 1}</td>${r.slice(0, 4).map(x => `<td>${x}</td>`).join('')}<td><b style="color:${r[4] === 'Yes' ? 'var(--acc)' : 'var(--red)'}">${r[4]}</b></td></tr>`).join('')}</table>`;
/* the count table of one moment, as HTML; hot = the attribute/value cells that just changed */
const countHtml = (st, hotRow) => `<table class="t mini"><tr><th>${L2s('Attribute', 'Attribute')}</th><th>${L2s('value: [Yes, No]', 'value: [Yes, No]')}</th><th>Gain</th></tr>${NAMES.map((a, j) => `<tr${st.best === a ? ' style="background:#fff4e0"' : ''}><td><b style="color:${ACOL[a]}">${a}</b></td><td>${Object.entries(st.cnt[a]).map(([v, c]) => `<span style="${hotRow && hotRow[j] === v ? 'background:#fde68a;border-radius:4px;padding:0 3px;' : ''}">${v} [${c[0]}, ${c[1]}]</span>`).join(' · ')}</td><td>${f4(st.g[a])}${st.best === a ? ' ★' : ''}</td></tr>`).join('')}</table>`;
const gainBars = (g, best, mx) => `<div class="chart" style="height:130px">${NAMES.map(a => `<div class="bar"><span>${f3(g[a])}</span><div style="height:${Math.max(1, g[a] / (mx || 1) * 100)}px;background:${a === best ? '#d97706' : '#98a2b3'}"></div></div>`).join('')}</div><div class="chartx">${NAMES.map(a => `<span>${a}</span>`).join('')}</div>`;
const yn = (y, n) => '<div class="balls">' + Array.from({ length: y }, () => '<span class="ball y">Y</span>').join('') + Array.from({ length: n }, () => '<span class="ball n">N</span>').join('') + '</div>';

/* shared Python pieces */
const ENTROPY_PY = `def entropy(counts):
    total = sum(counts)
    e = 0
    for c in counts:
        if c > 0:
            p = c / total
            e = e - p * math.log2(p)
    return e`;
const DAYS_PY = `days = {
    1: ["Sunny", "Hot", "High", "Weak", "No"],
    2: ["Sunny", "Hot", "High", "Strong", "No"],
    3: ["Overcast", "Hot", "High", "Weak", "Yes"],
    4: ["Rain", "Mild", "High", "Weak", "Yes"],
    5: ["Rain", "Cool", "Normal", "Weak", "Yes"],
    6: ["Rain", "Cool", "Normal", "Strong", "No"],
    7: ["Overcast", "Cool", "Normal", "Strong", "Yes"],
    8: ["Sunny", "Mild", "High", "Weak", "No"],
    9: ["Sunny", "Cool", "Normal", "Weak", "Yes"],
    10: ["Rain", "Mild", "Normal", "Weak", "Yes"],
    11: ["Sunny", "Mild", "Normal", "Strong", "Yes"],
    12: ["Overcast", "Mild", "High", "Strong", "Yes"],
    13: ["Overcast", "Hot", "Normal", "Weak", "Yes"],
    14: ["Rain", "Mild", "High", "Strong", "No"],
}`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const wordBox = (w, plain, maths, ml, tg) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg && tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg && tg.ml)}</td></tr></table></div>`;

/* ---------- Real life first ---------- */
const STORY_EN = `
    <p class="big">A bank's fraud detector checks every <b>UPI payment</b>. New payments arrive <b>every second</b>, day and night. The detector is a decision tree. How should it learn from the new payments?</p>
    <div class="story2">
      <div class="sq bad"><b>Team Batch: rebuild the tree from scratch</b>
        <p>Every time a new payment arrives, read <b>all</b> past payments again and build a fresh tree.</p>
        <p class="stepinfo">After 1,000 payments with 4 attributes: 4 × (1 + 2 + … + 1000) = <b>2,002,000</b> count updates. After a million payments it is hopeless.</p></div>
      <div class="sq good"><b>Team Incremental: update a small count table</b>
        <p>Keep a table "how many fraud / ok payments had each value". A new payment adds <b>1</b> to one cell per attribute; then the gains are recomputed from the table.</p>
        <p class="stepinfo">After 1,000 payments: 4 × 1000 = <b>4,000</b> count updates. The old payments never need to be read again.</p></div>
    </div>
    <div class="remember"><b>Incremental tree induction</b> = growing and correcting a decision tree <b>one example at a time</b>, from counts. In this topic: ID4 (replace a test when another attribute becomes best), ID5R / ITI (restructure instead of throwing away) and the Hoeffding tree (VFDT), which decides <b>when it has seen enough</b> examples to split.</div>
    <p style="margin:12px 0 4px"><b>Where the data arrives as a stream:</b></p>
    <div class="uses"><div>🏦 <b>Bank / UPI</b>: fraud checks on every transaction</div><div>🏭 <b>Sensors</b>: machine vibration and temperature every second</div><div>🛒 <b>Shopping site</b>: every click and purchase</div><div>🌐 <b>Network</b>: every packet, for intrusion detection</div></div>`;
const STORY_TG = `
    <p class="big">Oru bank-oda fraud detector ovvoru <b>UPI payment</b>-ayum check pannudhu. Pudhu payments <b>ovvoru second-um</b> varudhu, pagal-um raathiri-um. Detector oru decision tree. Pudhu payments-la irundhu adhu epdi kathukkanum?</p>
    <div class="story2">
      <div class="sq bad"><b>Team Batch: tree-a scratch-la irundhu thirumba kattu</b>
        <p>Ovvoru pudhu payment varum bodhum, <b>ella</b> pazhaya payments-ayum thirumba padichu pudhu tree kattuvaanga.</p>
        <p class="stepinfo">4 attributes, 1,000 payments-ku appuram: 4 × (1 + 2 + … + 1000) = <b>2,002,000</b> count updates. Oru million payments-na mudiyave mudiyaadhu.</p></div>
      <div class="sq good"><b>Team Incremental: chinna count table-a update pannu</b>
        <p>"Ovvoru value-kkum evlo fraud / ok payments" nu oru table vechukko. Pudhu payment ovvoru attribute-layum oru cell-la <b>1</b> add pannum; appuram table-la irundhu gains thirumba kandupidikkalaam.</p>
        <p class="stepinfo">1,000 payments-ku appuram: 4 × 1000 = <b>4,000</b> count updates dhaan. Pazhaya payments-a thirumba padikka vendiyadhe illa.</p></div>
    </div>
    <div class="remember"><b>Incremental tree induction</b> = decision tree-a <b>oru example oru example-aa</b>, counts vechu valarthu, correct panradhu. Indha topic-la: ID4 (vera attribute best aanaa test-a maathu), ID5R / ITI (thookki podaama restructure pannu), Hoeffding tree (VFDT) — split panna <b>podhumaana</b> examples paathaacha nu adhu decide pannum.</div>
    <p style="margin:12px 0 4px"><b>Data stream-aa varra idangal:</b></p>
    <div class="uses"><div>🏦 <b>Bank / UPI</b>: ovvoru transaction-um fraud check</div><div>🏭 <b>Sensors</b>: machine vibration, temperature ovvoru second-um</div><div>🛒 <b>Shopping site</b>: ovvoru click, purchase</div><div>🌐 <b>Network</b>: ovvoru packet-um, intrusion detection-ku</div></div>`;
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? A fraud detector that never stops learning', b: STORY_EN, tb: STORY_TG,
  help: { say: 'When data keeps arriving, rebuilding the tree from all old data every time costs more and more. Keeping counts and updating them costs the same small amount for every new example.',
    words: [['Stream', L2s('data that keeps arriving, one example after another, with no end', 'mudivu illaama oru example appuram oru example-aa varra data')], ['Count table', L2s('for every attribute value, how many examples of each class have been seen', 'ovvoru attribute value-kkum, ovvoru class-layum evlo examples paathom')]],
    steps: [['Rebuild after every payment: at payment i we read all i payments, for each of the 4 attributes.', R`4 \times i \text{ updates at step } i`], ['Add over i = 1 … 1000:', R`4 \times (1 + 2 + \cdots + 1000) = 4 \times \tfrac{1000 \times 1001}{2} = 2{,}002{,}000`], ['Update the counts: each payment touches one cell per attribute.', R`4 \text{ updates per payment}`], ['Add over 1000 payments:', R`4 \times 1000 = 4{,}000`], ['How many times more work is rebuilding?', R`\tfrac{2{,}002{,}000}{4{,}000} = 500.5 = \tfrac{n+1}{2}`]],
    answer: 'Updating counts: 4,000 operations. Rebuilding every time: 2,002,000, about 500 times more, and the gap keeps growing with n.',
    eg: 'One new payment "High amount, Night, Abroad, fraud" adds 1 to the cells Amount=High/fraud, Time=Night/fraud and Place=Abroad/fraud. Nothing else changes.',
    tg: { say: 'Data vandhutte irundha, ovvoru thadavaiyum ella pazhaya data-vaiyum vechu tree kattuna selavu adhigam aagitte pogum. Counts vechu update panna, ovvoru pudhu example-kkum ore chinna selavu dhaan.',
      steps: ['Ovvoru payment-kkum appuram rebuild: payment i-la, 4 attributes-kkum, ella i payments-ayum padikkanum.', 'i = 1 … 1000 varaikkum add pannunga:', 'Counts update: ovvoru payment-um ovvoru attribute-la oru cell-a mattum thodum.', '1000 payments-kkum add pannunga:', 'Rebuild evlo madangu adhiga velai?'],
      answer: 'Counts update: 4,000 operations. Ovvoru thadavaiyum rebuild: 2,002,000 — kittatthatta 500 madangu adhigam, n valara valara gap-um valarum.',
      eg: '"High amount, Night, Abroad, fraud" nu oru pudhu payment: Amount=High/fraud, Time=Night/fraud, Place=Abroad/fraud cells-la 1 add aagum. Vera edhuvum maaradhu.' } },
  check: { q: 'Why is Team Incremental faster?', opts: [['It uses a smaller tree', 'Adhu chinna tree use pannudhu'], ['It never reads old examples again: it only adds 1 to a few counts', 'Pazhaya examples-a thirumba padikkaadhu: sila counts-la 1 add pannum avlo dhaan'], ['It ignores the new payments', 'Pudhu payments-a ignore pannudhu']], ans: 1,
    why: 'The gains can be computed from the count table alone, so a new example only changes one cell per attribute.', hint: 'What does each team have to read when a new payment arrives?',
    tg: { q: 'Team Incremental yen fast?', why: 'Gains-a count table-la irundhe kandupidikkalaam, so pudhu example ovvoru attribute-layum oru cell-a mattum maathum.', hint: 'Pudhu payment vandha ovvoru team-um enna padikkanum?' } } };

/* ---------- Maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#0f766e', R`n_{A=v,\,k} \leftarrow n_{A=v,\,k} + 1`, 'counts[a][v][label] += 1', 'the new example adds 1 to one cell of each count table', 'pudhu example ovvoru count table-layum oru cell-la 1 add pannum'],
  ['#2e44b8', R`n = \sum_k n_k`, 'n = sum(cls)', 'number of examples seen so far', 'ippo varaikkum paatha examples ennikkai'],
  ['#6d4bc2', R`H(S) = -\sum_k \tfrac{n_k}{n}\log_2\tfrac{n_k}{n}`, 'entropy(cls)', 'entropy from the class counts only', 'class counts-la irundhe entropy'],
  ['#d97706', R`\sum_v \tfrac{n_v}{n} H(S_v)`, 'after = after + sum(c) / n * entropy(c)', 'weighted entropy after the split, read from the count table', 'split-ku appuram weighted entropy, count table-la irundhu'],
  ['#d97706', R`\text{Gain}(A) = H(S) - H(S\mid A)`, 'g[a] = entropy(cls) - after', 'gain of attribute a, recomputed after every example', 'attribute a-oda gain, ovvoru example-kkum appuram thirumba'],
  ['#c9403a', R`A^* = \arg\max_A \text{Gain}(A)`, 'best = max(g, key=g.get)', 'the attribute the node should test now', 'node ippo test panna vendiya attribute'],
  ['#c9403a', R`A^*_t \ne A^*_{t-1}`, 'if best != prev:', 'the best test changed: ID4 replaces, ID5R restructures', 'best test maaridichu: ID4 replace, ID5R restructure'],
  ['#2e44b8', R`\varepsilon = \sqrt{\tfrac{R^2 \ln(1/\delta)}{2n}}`, 'math.sqrt(R * R * math.log(1 / delta) / (2 * n))', 'Hoeffding bound (natural log!)', 'Hoeffding bound (natural log!)'],
  ['#0f766e', R`\Delta G = G_1 - G_2 > \varepsilon`, 'if g1 - g2 > eps:', 'split only when the best beats the second best by more than ε', 'best, second best-a ε-ku mela jeyichaa mattum split'],
  ['#6d4bc2', R`n^* = \Big\lceil \tfrac{R^2\ln(1/\delta)}{2\,\Delta G^2} \Big\rceil`, 'math.ceil(R * R * math.log(1 / delta) / (2 * gap ** 2))', 'examples needed before we may split (round up)', 'split panna munnaadi venum examples (round up)'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${esc2(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every piece of the maths is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each formula with the line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru formula-vaiyum adha kandupidikura line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>The incremental idea in code:</b> the only line that touches a new example is <code>counts[a][v][label] += 1</code>. Everything else (entropy, gain, best, Hoeffding) is computed from the counts.', '<b>Incremental idea code-la:</b> pudhu example-a thodura ore line <code>counts[a][v][label] += 1</code> dhaan. Matha ellam (entropy, gain, best, Hoeffding) counts-la irundhu kandupidikkurom.')}</div>`,
  help: { say: 'Each formula of this topic becomes one or two lines of Python. Updating is a "+= 1", a sum Σ is a loop, the best attribute is a max, and the Hoeffding bound is one square root.',
    formula: [[R`\varepsilon = \sqrt{\frac{R^2\ln(1/\delta)}{2n}}`, L2s('uses the natural log ln: math.log in Python', 'natural log ln use pannudhu: Python-la math.log')]],
    steps: [['A new example (Sunny, Hot, High, Weak, No) arrives:', R`n_{\text{Outlook=Sunny, No}}: 0 \to 1`], ['The class counts become [3, 2], so n = 5:', R`H(S) = H([3,2]) = 0.9710`], ['Temp table after the update: Cool [1,1], Mild [2,0], Hot [0,1]:', R`H(S\mid\text{Temp}) = \tfrac25(1) + \tfrac25(0) + \tfrac15(0) = 0.4`], ['Gain and best:', R`\text{Gain(Temp)} = 0.9710 - 0.4 = 0.5710 = \max \Rightarrow A^* = \text{Temp}`]],
    answer: 'counts += 1 → entropy(cls) → after → gain → max: the same five pieces as the formulas.',
    tg: { say: 'Indha topic-oda ovvoru formula-vum Python-la oru rendu lines. Update = "+= 1", Σ = loop, best attribute = max, Hoeffding bound = oru square root.',
      steps: ['Pudhu example (Sunny, Hot, High, Weak, No) varudhu:', 'Class counts [3, 2] aagudhu, so n = 5:', 'Update-ku appuram Temp table: Cool [1,1], Mild [2,0], Hot [0,1]:', 'Gain, best:'],
      answer: 'counts += 1 → entropy(cls) → after → gain → max: formulas-la irukura adhe anju pieces.' } },
  check: { q: 'Which line is the ONLY one that looks at the new example?', opts: ['<code>best = max(g, key=g.get)</code>', '<code>counts[a][v][label] += 1</code>', '<code>after = after + sum(c) / n * entropy(c)</code>'], ans: 1,
    why: 'The example only changes the counts; gains and the best test are recomputed from the counts.', hint: 'Which line uses v and label, the values of the new example?',
    tg: { q: 'Pudhu example-a paakkura ORE line edhu?', why: 'Example counts-a mattum maathum; gains, best test counts-la irundhu thirumba kandupidikkurom.', hint: 'Pudhu example-oda values v, label-a endha line use pannudhu?' } } };

const WB_ID4 = wordBox('ID4 (Schlimmer and Fisher, 1986)', 'An incremental version of ID3: every node keeps a count table; after each example the gains are recomputed, and if a different attribute is now best, the test is <b>replaced</b> and the subtree below is <b>thrown away</b>.', `At node ${T(R`\nu`)} after example ${T('t')}: if ${T(R`\arg\max_A \text{Gain}_t(S_\nu, A) \ne \text{test}(\nu)`)} then ${T(R`\text{test}(\nu) \leftarrow`)} the new best and the children restart from empty counts.`, 'The first incremental decision tree learner. Cheap (counts only), but the subtree is lost at every change, and it can <b>thrash</b>.', { plain: 'ID3-oda incremental version: ovvoru node-um count table vechukkum; ovvoru example-kkum appuram gains thirumba kandupidikkum, vera attribute ippo best-na test <b>maathapadum</b>, keezha irukura subtree <b>thookki podapadum</b>.', ml: 'Modhal incremental decision tree learner. Selavu kammi (counts mattum), aana ovvoru maattrathilum subtree poyidum, <b>thrash</b> aagalaam.' });
const WB_INC = wordBox('Incremental (online) learning', 'Learning a little from <b>each new example</b> as it arrives, instead of waiting for all the data and learning once.', `After example ${T('t')}: ${T(R`\text{model}_t = \text{update}(\text{model}_{t-1},\ x_t)`)}. The old examples ${T(R`x_1, \ldots, x_{t-1}`)} are not needed, only a small summary (counts).`, 'Fraud detection, sensor monitoring, recommendation and spam filters must learn while data flows in. Batch learners (ID3) must be re-run on everything.', { plain: '<b>Ovvoru pudhu example</b> varum bodhum konjam konjam kathukkuradhu — ella data-vum vara wait panni ore thadava kathukkaama.', ml: 'Fraud detection, sensor monitoring, recommendation, spam filters — data varum bodhe kathukkanum. Batch learners (ID3) ellathu mela-yum thirumba run aaganum.' });

/* the Project (last tryit) */
const PROJ_HEAD = `import math

names = ["Outlook", "Temp", "Humidity", "Wind"]
${DAYS_PY}

${ENTROPY_PY}

def hoeffding(R, delta, n):
    return math.sqrt(R * R * math.log(1 / delta) / (2 * n))
`;
const PROJ_TAIL = `
arrival = [5, 10, 4, 6, 1, 12, 3, 14, 2, 8, 7, 11, 13, 9]
root, changes, gains = learn([days[d] for d in arrival])
print("Changes (step, new best):", changes)
print("Final root:", root)
for a in names:
    print(f"  Gain({a}) = {gains.get(a, 0):.4f}")
g = sorted(gains.values(), reverse=True) + [0, 0]
eps = hoeffding(1, 1e-7, len(arrival))
print(f"Hoeffding check: gap = {g[0] - g[1]:.4f}, eps = {eps:.4f} ->", "split" if g[0] - g[1] > eps else "wait")`;
const PROJECT = { label: 'Project', title: 'An incremental root learner (ID4/ID5R style) with a Hoeffding check',
  story: 'Put the topic together. Your function receives the days <b>in the order they arrive</b>. It keeps the class counts and a count table for every attribute, recomputes all gains after every day, and records every time the best root test changes. At the end it must agree with ID3 (Outlook, 0.2467), and a Hoeffding check says whether 14 days are enough.',
  task: 'Complete <code>learn(stream)</code>. <code>stream</code> is a list of rows <code>[Outlook, Temp, Humidity, Wind, Play]</code>. Return <code>(root, changes, gains)</code>: <code>root</code> = best attribute after the last row, <code>changes</code> = list of <code>(step, attribute)</code> each time the best attribute differs from the best of the previous step (a pure step has no best; the first test counts as a change), <code>gains</code> = dictionary of the final gains. Follow the comments.',
  starter: `${PROJ_HEAD}
def learn(stream):
    cls = [0, 0]                       # [Yes, No]
    counts = {a: {} for a in names}    # counts[a][value] = [Yes, No]
    changes = []
    prev = None
    gains = {}
    for step, row in enumerate(stream, start=1):
        # 1. label = 0 for Yes, 1 for No; add 1 to cls and to one cell of every table
        # 2. gains[a] = entropy(cls) - weighted entropy, for every attribute
        # 3. best = attribute with the largest gain (None if entropy(cls) == 0)
        # 4. if best is not None and best != prev: record (step, best) and set prev = best
        pass
    return "?", changes, gains
${PROJ_TAIL}`,
  sol: `${PROJ_HEAD}
def learn(stream):
    cls = [0, 0]
    counts = {a: {} for a in names}
    changes = []
    prev = None
    gains = {}
    for step, row in enumerate(stream, start=1):
        *values, play = row
        label = 0 if play == "Yes" else 1
        cls[label] += 1
        for a, v in zip(names, values):
            counts[a].setdefault(v, [0, 0])
            counts[a][v][label] += 1
        n = sum(cls)
        gains = {}
        for a in names:
            after = 0
            for c in counts[a].values():
                after = after + sum(c) / n * entropy(c)
            gains[a] = entropy(cls) - after
        best = max(gains, key=gains.get) if entropy(cls) > 0 else None
        if best is not None and best != prev:
            changes.append((step, best))
            prev = best
    return prev, changes, gains
${PROJ_TAIL}`,
  input: '',
  tests: [['final root is Outlook (same as ID3)', "root == 'Outlook'"],
    ['arrival order: changes at steps 4 (Wind), 5 (Temp), 7 (Outlook)', "changes == [(4, 'Wind'), (5, 'Temp'), (7, 'Outlook')]"],
    ['final gains equal ID3 (Outlook 0.2467, Humidity 0.1518)', "isinstance(gains, dict) and abs(gains.get('Outlook', 0) - 0.2467) < 0.0005 and abs(gains.get('Humidity', 0) - 0.1518) < 0.0005"],
    ['table order D1…D14: only one change, (3, Outlook)', "learn([days[d] for d in range(1, 15)])[1] == [(3, 'Outlook')]"],
    ['another order: Temp at 7, Humidity at 8, Outlook at 13', "learn([days[d] for d in [10, 11, 9, 3, 4, 5, 1, 14, 8, 13, 2, 12, 6, 7]])[1] == [(7, 'Temp'), (8, 'Humidity'), (13, 'Outlook')]"],
    ['prints the Hoeffding verdict: wait', /Hoeffding check: gap = 0\.0949, eps = 0\.7587 -> wait/]],
  hint: '*values, play = row; label = 0 if play == "Yes" else 1; cls[label] += 1; for a, v in zip(names, values): counts[a].setdefault(v, [0, 0]); counts[a][v][label] += 1 · then the gains loop as in Example 1 · best = max(gains, key=gains.get) if entropy(cls) > 0 else None · return prev, changes, gains',
  tg: { story: 'Topic-a serthu podunga. Unga function days-a <b>vara order-laye</b> vaangum. Class counts-um ovvoru attribute-kkum count table-um vechu, ovvoru day-kkum appuram ella gains-um thirumba kandupidichu, best root test maarura ovvoru thadavaiyum record pannum. Kadaisiya ID3-oda (Outlook, 0.2467) match aaganum; 14 days podhumaa nu Hoeffding check sollum.',
    task: '<code>learn(stream)</code>-a complete pannunga. <code>stream</code> = <code>[Outlook, Temp, Humidity, Wind, Play]</code> rows list. <code>(root, changes, gains)</code> return pannunga: <code>root</code> = kadaisi row-ku appuram best attribute, <code>changes</code> = best attribute munnaadi step best-la irundhu vera-aa aagura ovvoru thadavaiyum <code>(step, attribute)</code> (pure step-ku best illa; first test-um maattram dhaan), <code>gains</code> = final gains dictionary. Comments-a follow pannunga.',
    plan: '(1) row-la irundhu values, play pirichu label kandupidi → cls, ovvoru table-layum +1. (2) Example 1 maadhiri gains loop. (3) entropy(cls) > 0-na max, illa None. (4) best maarina (step, best) append, prev update. Kadaisiya prev, changes, gains return.',
    hint: '*values, play = row; label = 0 if play == "Yes" else 1; cls[label] += 1; counts update · Example 1 gains loop · best = max(gains, key=gains.get) if entropy(cls) > 0 else None · return prev, changes, gains' } };

const ALERTS = [
  { code: /math\.log2\s*\(\s*1\s*\/\s*delta/, en: 'In the Hoeffding bound use the <b>natural log</b>: <code>math.log(1 / delta)</code>. <code>math.log2</code> makes ε too big (0.341 instead of 0.284 at n = 100).', tg: 'Hoeffding bound-la <b>natural log</b> use pannunga: <code>math.log(1 / delta)</code>. <code>math.log2</code> ε-a romba periyadhaakkum (n = 100-la 0.284-ku badhila 0.341).' },
  { code: /math\.log\s*\(\s*delta\s*\)/, en: '<code>math.log(delta)</code> is negative (δ &lt; 1), so the square root fails. Write <code>math.log(1 / delta)</code>.', tg: '<code>math.log(delta)</code> negative (δ &lt; 1), so square root fail aagum. <code>math.log(1 / delta)</code> nu ezhudhunga.' },
  { code: /sqrt\s*\(\s*R\s*\*\s*math\.log/, en: 'The bound has <b>R²</b>: write <code>R * R * math.log(1 / delta)</code>, not <code>R * math.log(…)</code>.', tg: 'Bound-la <b>R²</b> irukku: <code>R * math.log(…)</code> illa, <code>R * R * math.log(1 / delta)</code> nu ezhudhunga.' },
  { code: /return\s+int\s*\(/, en: '<code>int()</code> rounds <b>down</b> (805.9 → 805). The number of examples needed must be rounded <b>up</b>: <code>math.ceil(...)</code>.', tg: '<code>int()</code> <b>round down</b> pannum (805.9 → 805). Venum examples <b>round up</b> aaganum: <code>math.ceil(...)</code>.' },
  { code: /for [^\n]*:\s*\n\s+(counts|cls)\s*=\s*[\[{]/, en: 'You create the count table <b>inside</b> the loop, so it forgets all earlier examples. Create <code>counts</code> and <code>cls</code> once, before the loop.', tg: 'Count table-a loop-<b>kkulla</b> create pannirukeenga, so munnaadi vandha examples ellam marandhidum. <code>counts</code>, <code>cls</code>-a loop-ku munnaadi ore thadava create pannunga.' },
  { code: /\bg1\s*>\s*eps\b/, en: 'Compare the <b>gap</b> <code>g1 - g2</code> with ε, not the best gain alone. The question is whether the best is really better than the second best.', tg: 'Best gain mattum illa, <b>gap</b> <code>g1 - g2</code>-a ε-oda compare pannunga. Best nijamaave second best-a vida nalladhaa nu dhaan kelvi.' },
  { code: /sum\s*\(\s*c\s*\)\s*\/\/\s*n/, en: '<code>//</code> is integer division: 3 // 5 = 0, so every weight becomes 0. Use <code>/</code>.', tg: '<code>//</code> = integer division: 3 // 5 = 0, so ella weight-um 0 aagum. <code>/</code> use pannunga.' },
  { code: /return\s+"\?"/, en: 'The function still returns <code>"?"</code>: fill in the four commented steps and return <code>prev</code>.', tg: 'Function innum <code>"?"</code> dhaan return pannudhu: comment panna naalu steps-a fill panni <code>prev</code>-a return pannunga.' },
];

/* the 14-step table (gains after every arriving day) */
const stepTable = (S, hiChange) => `<div style="max-height:330px;overflow:auto"><table class="t mini"><tr><th>${L2s('Step', 'Step')}</th><th>${L2s('Day', 'Day')}</th><th>Play</th><th>[Yes, No]</th>${NAMES.map(a => `<th style="color:${ACOL[a]}">${a}</th>`).join('')}<th>${L2s('Best', 'Best')}</th></tr>${S.map(s => `<tr${hiChange && (s.changed || s.first) ? ' style="background:#fff4e0"' : ''}><td>${s.n}</td><td>D${s.d}</td><td>${s.row[4]}</td><td>[${s.cls.join(', ')}]</td>${NAMES.map(a => `<td>${s.best === a ? `<b>${f4(s.g[a])}</b>` : f4(s.g[a])}</td>`).join('')}<td>${s.best ? `<b style="color:${ACOL[s.best]}">${s.best}</b>${s.changed ? ' ⟵ ' + L2s('changed', 'maarichu') : s.first ? ' ⟵ ' + L2s('first test', 'first test') : ''}` : '— ' + L2s('(pure)', '(pure)')}</td></tr>`).join('')}</table></div>`;

LESSONS.push({
 num: 18, co: 'CO1', k: 'K2', title: 'Incremental tree induction', sub: 'Grow a decision tree one example at a time from count tables (ID4, ID5R / ITI), and decide when a stream has given enough examples to split (Hoeffding tree)',

 formulas: [
  ['Count update', R`n_{A=v,\,k} \leftarrow n_{A=v,\,k} + 1`, L2s('A new example of class k with A = v adds 1 to one cell of each attribute\'s count table.', 'Class k, A = v irukura pudhu example ovvoru attribute count table-layum oru cell-la 1 add pannum.')],
  ['Gain from counts', R`\text{Gain}(A) = H\Big(\tfrac{n_k}{n}\Big) - \sum_{v} \frac{n_v}{n}\, H\Big(\tfrac{n_{v,k}}{n_v}\Big)`, L2s('Needs only the counts, never the old examples. Recomputed after every example.', 'Counts mattum podhum, pazhaya examples venaam. Ovvoru example-kkum appuram thirumba kandupidi.')],
  ['Cost of n examples', R`\text{rebuild: } A\,\tfrac{n(n+1)}{2} \qquad \text{update: } A\,n`, L2s('A attributes. Rebuilding is (n + 1)/2 times more work.', 'A attributes. Rebuild (n + 1)/2 madangu adhiga velai.')],
  ['Hoeffding bound', R`\varepsilon = \sqrt{\frac{R^2 \ln(1/\delta)}{2n}}`, L2s('With probability 1 − δ, the true mean is within ε of the mean of n examples. ln = natural log.', '1 − δ probability-la, n examples mean-ku ε-kkulla dhaan true mean irukkum. ln = natural log.')],
  ['Split rule (VFDT)', R`\Delta G = \bar G(X_a) - \bar G(X_b) > \varepsilon`, L2s('Split on the best attribute X_a when it beats the second best X_b by more than ε.', 'Best X_a, second best X_b-a ε-ku mela jeyichaa adhula split.')],
  ['Examples needed', R`n \ge \frac{R^2 \ln(1/\delta)}{2\,\Delta G^2}`, L2s('Round up. R = log₂ c for information gain (R = 1 for two classes).', 'Round up pannunga. Information gain-ku R = log₂ c (rendu classes-ku R = 1).')],
 ],

 slides: [
  STORY_SLIDE,

  { k: 'The problem', t: 'Data that keeps arriving: the words of this topic', b: `
    <p class="big">In Topic 13 (ID3) all 14 Play Tennis days were on the table at once. Now the days <b>arrive one at a time</b>, in this order: <b>${ARR.map(d => 'D' + d).join(', ')}</b>. After every day we want the tree that ID3 would build on the days seen so far, without starting again.</p>
    <div style="max-height:200px;overflow:auto">${DAYTABLE}</div>
    <p style="margin:12px 0 4px"><b>Words we use in this topic</b> (each is explained again, with an example, before we use it):</p>
    <div class="glossary">
      <div><b>Batch learning</b>Learn from the whole dataset at once (ID3, C4.5, CART).</div>
      <div><b>Incremental (online) learning</b>Update the model after every new example, without the old data.</div>
      <div><b>Data stream</b>Examples that keep arriving with no end (transactions, sensor readings).</div>
      <div><b>Count table</b>For each attribute value: how many examples of each class. Also called <i>sufficient statistics</i>.</div>
      <div><b>ID4</b>Schlimmer and Fisher (1986): keep counts, replace a test when another attribute becomes best, discarding the subtree.</div>
      <div><b>Thrashing</b>The best test keeps flipping, so subtrees are thrown away again and again.</div>
      <div><b>ID5R / ITI</b>Utgoff (1989, 1997): restructure the tree (pull the new best attribute up) instead of discarding.</div>
      <div><b>Hoeffding bound / VFDT</b>Domingos and Hulten (2000): split a leaf only when enough examples prove the best attribute really is best.</div>
    </div>
    <div class="remember"><b>Our goal:</b> keep a small count table, update it with each new day, recompute the gains, and change the tree only when the counts say so.</div>`,
   tb: `
    <p class="big">Topic 13 (ID3)-la 14 Play Tennis days-um ore nerathula table-la irundhuchu. Ippo days <b>oru oru-aa varudhu</b>, indha order-la: <b>${ARR.map(d => 'D' + d).join(', ')}</b>. Ovvoru day-kkum appuram, ippo varaikkum vandha days-la ID3 kattura adhe tree venum — thirumba modhal-la irundhu aarambikkaama.</p>
    <div style="max-height:200px;overflow:auto">${DAYTABLE}</div>
    <p style="margin:12px 0 4px"><b>Indha topic-la use panra words</b> (ovvonnaiyum use panradhukku munnaadi example-oda thirumba explain pannuvom):</p>
    <div class="glossary">
      <div><b>Batch learning</b>Mottha dataset-um ore thadava vechu kathukkuradhu (ID3, C4.5, CART).</div>
      <div><b>Incremental (online) learning</b>Ovvoru pudhu example-kkum appuram model-a update panradhu, pazhaya data illaama.</div>
      <div><b>Data stream</b>Mudivu illaama vandhutte irukura examples (transactions, sensor readings).</div>
      <div><b>Count table</b>Ovvoru attribute value-kkum: ovvoru class-layum evlo examples. <i>Sufficient statistics</i> nu-um solluvaanga.</div>
      <div><b>ID4</b>Schlimmer, Fisher (1986): counts vechukko, vera attribute best aanaa test-a maathu, subtree-a thookki podu.</div>
      <div><b>Thrashing</b>Best test maari maari varudhu, so subtrees thirumba thirumba thookki podapadudhu.</div>
      <div><b>ID5R / ITI</b>Utgoff (1989, 1997): thookki podaama tree-a restructure pannu (pudhu best attribute-a mela izhu).</div>
      <div><b>Hoeffding bound / VFDT</b>Domingos, Hulten (2000): best attribute nijamaave best nu podhumaana examples prove panna dhaan leaf-a split pannu.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> chinna count table vechukkanum, ovvoru pudhu day-kkum update pannanum, gains thirumba kandupidikkanum, counts sonna mattum tree-a maathanum.</div>`,
   help: { say: 'Same Play Tennis data as before, but now it arrives one day at a time. We must keep a tree that is right for the days seen so far, and we do not want to re-read old days.',
     words: [['Batch', L2s('all data at once', 'ella data-vum ore thadava')], ['Incremental', L2s('one example at a time; the model is updated after each', 'oru example oru example-aa; ovvonnukkum appuram model update')], ['Count table', L2s('class counts for every attribute value; enough to compute every gain', 'ovvoru attribute value-kkum class counts; ella gain-um kandupidikka idhu podhum')]],
     steps: [['First 3 arrivals: D5, D10, D4 are all Yes.', R`[3 \text{ Yes},\ 0 \text{ No}] \Rightarrow H = 0`], ['A pure node needs no test: the tree is the leaf "Yes".', R`\text{tree} = \text{Yes}`], ['D6 (No) arrives: the node is mixed now.', R`[3, 1] \Rightarrow H = 0.8113`], ['Now a test is needed: compute the gains from the counts (next slides).', R`\text{Gain(Wind)} = 0.8113 \text{ is the largest}`]],
     answer: 'After 3 days the tree is just "Yes". After the 4th day (D6, No) it needs a test: Wind.',
     tg: { say: 'Munnaadi paatha adhe Play Tennis data, aana ippo oru naal oru naal-aa varudhu. Ippo varaikkum vandha days-ku sariyaana tree vechukkanum, pazhaya days-a thirumba padikka koodaadhu.',
       steps: ['Modhal 3 arrivals: D5, D10, D4 — moonum Yes.', 'Pure node-ku test venaam: tree = leaf "Yes".', 'D6 (No) varudhu: ippo node mix.', 'Ippo test venum: counts-la irundhu gains (adutha slides).'],
       answer: '3 days-ku appuram tree verum "Yes". 4-aavadhu day (D6, No)-ku appuram test venum: Wind.' } } },

  { k: 'New word', t: 'Batch learning vs incremental (online) learning', b: `
    ${WB_INC}
    <table class="t"><tr><th></th><th>Batch (ID3)</th><th>Incremental (ID4, ID5R, VFDT)</th></tr>
      <tr><td>Data</td><td>All examples available at the start</td><td>Examples arrive one by one (a stream)</td></tr>
      <tr><td>New example</td><td>Rebuild the whole tree</td><td>Update counts, change the tree only if needed</td></tr>
      <tr><td>Memory</td><td>Stores every example</td><td>Stores counts (ID4, VFDT) or counts + examples at leaves (ID5R)</td></tr>
      <tr><td>Cost of n examples</td><td>${T(R`A\,\tfrac{n(n+1)}{2}`)} if rebuilt each time</td><td>${T(R`A\,n`)} count updates</td></tr>
      <tr><td>Use</td><td>Fixed dataset, offline</td><td>Banking, sensors, clicks, network traffic</td></tr></table>`,
   tb: `
    ${WB_INC}
    <table class="t"><tr><th></th><th>Batch (ID3)</th><th>Incremental (ID4, ID5R, VFDT)</th></tr>
      <tr><td>Data</td><td>Aarambathulaye ella examples-um irukku</td><td>Examples oru oru-aa varudhu (stream)</td></tr>
      <tr><td>Pudhu example</td><td>Mottha tree-ayum thirumba kattu</td><td>Counts update, thevai-na mattum tree maathu</td></tr>
      <tr><td>Memory</td><td>Ella example-um store</td><td>Counts mattum (ID4, VFDT) illa counts + leaves-la examples (ID5R)</td></tr>
      <tr><td>n examples selavu</td><td>Ovvoru thadavaiyum rebuild-na ${T(R`A\,\tfrac{n(n+1)}{2}`)}</td><td>${T(R`A\,n`)} count updates</td></tr>
      <tr><td>Use</td><td>Fixed dataset, offline</td><td>Banking, sensors, clicks, network traffic</td></tr></table>`,
   help: { say: 'Batch learning waits for all the data; incremental learning improves the model a little with every example. For a stream there is no "all the data", so we must learn incrementally.',
     words: [['Online', L2s('another name for incremental: learning while data arrives', 'incremental-oda innoru peyar: data varum bodhe kathukkuradhu')], ['Update rule', L2s('how the model changes when one example arrives', 'oru example vandha model epdi maarudhu')]],
     formula: [[R`\text{model}_t = \text{update}(\text{model}_{t-1}, x_t)`, L2s('the incremental learning rule', 'incremental learning rule')]],
     steps: [['Batch: after example t, train on all t examples.', R`\text{model}_t = \text{train}(x_1, \ldots, x_t)`], ['Incremental: only the old model and the new example are used.', R`\text{model}_t = \text{update}(\text{model}_{t-1}, x_t)`], ['For a tree, the "model" includes the count table; update = add 1 to a few cells.', R`n_{A=v,k} \mathrel{+}= 1`], ['Requirement for ID5R: after every example, the tree must equal the batch tree on the same examples.', R`\text{tree}_t = \text{ID3}(x_1, \ldots, x_t)`]],
     answer: 'Incremental = update(model, new example). For decision trees the summary that makes this possible is the count table.',
     tg: { say: 'Batch learning ella data-vukkum wait pannum; incremental learning ovvoru example-laiyum model-a konjam improve pannum. Stream-la "ella data" nu onnu illa, so incremental-aa dhaan kathukkanum.',
       steps: ['Batch: example t-ku appuram ella t examples-laiyum train.', 'Incremental: pazhaya model, pudhu example — rendu mattum use.', 'Tree-ku "model"-la count table-um irukku; update = sila cells-la 1 add.', 'ID5R-ku requirement: ovvoru example-kkum appuram tree = adhe examples-la batch tree.'],
       answer: 'Incremental = update(model, pudhu example). Decision trees-ku idha saathiyam aakkura summary = count table.' } },
   check: { q: 'A sensor sends one reading every second, forever. Which kind of learning fits?', opts: [['Batch: wait until all readings have arrived', 'Batch: ella readings-um vara wait pannu'], ['Incremental: update the model with each reading', 'Incremental: ovvoru reading-kkum model update'], ['Neither', 'Rendum illa']], ans: 1,
     why: 'A stream never ends, so "all the data" never arrives. The model must learn from each reading as it comes.', hint: 'Will "all the readings" ever be available?',
     tg: { q: 'Oru sensor ovvoru second-um oru reading anuppudhu, eppovum. Endha learning porundhum?', why: 'Stream mudiyave mudiyaadhu, so "ella data" eppovum varaadhu. Ovvoru reading varum bodhe model kathukkanum.', hint: '"Ella readings-um" eppovaavadhu kidaikkumaa?' } } },

  { k: 'New word', t: 'The count table: all a tree needs to remember', b: `
    ${wordBox('Count table (sufficient statistics)', 'A small table at a node: for every attribute and every value, how many <b>Yes</b> and how many <b>No</b> examples have reached the node.', `Cells ${T(R`n_{A=v,\,k}`)}. A new example of class ${T('k')} adds 1 to ${T(R`n_{A=v,\,k}`)} for its value ${T('v')} of each attribute ${T('A')}. Entropy and gain use only these counts.`, 'ID4, ID5R, ITI and VFDT all keep count tables. That is why they can recompute every gain after each example without reading the old data.', { plain: 'Node-la oru chinna table: ovvoru attribute, ovvoru value-kkum, node-ku evlo <b>Yes</b>, evlo <b>No</b> examples vandhuchu.', ml: 'ID4, ID5R, ITI, VFDT ellame count tables vechukkum. Adhanaala pazhaya data padikkaama ovvoru example-kkum appuram ella gain-um thirumba kandupidikka mudiyum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>: the days arrive in our order. <b>Top:</b> the arriving day, the root count table (yellow = the cells that just got +1) and the gain bars (orange = best). <b>Left:</b> the working. <b>Right:</b> every value and where it comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga: days namma order-la varudhu. <b>Mela:</b> vandha day, root count table (yellow = ippo +1 aana cells), gain bars (orange = best). <b>Left:</b> working. <b>Right:</b> ovvoru value-um, adhu engirundhu vandhuchu.')}</p>
    <div class="anim" data-anim="stream"></div>`,
   derive: { title: 'Why the counts are enough (and why the order does not matter)', steps: [
     ['Entropy of the node uses only the class counts:', R`H(S) = -\sum_k \frac{n_k}{n}\log_2\frac{n_k}{n}`],
     ['The group S_v of value v has size n_v and class counts n_{v,k}, which are cells of the count table:', R`H(S_v) = -\sum_k \frac{n_{v,k}}{n_v}\log_2\frac{n_{v,k}}{n_v},\qquad n_v = \sum_k n_{v,k}`],
     ['So the gain is a function of the count table only:', R`\text{Gain}(A) = H(S) - \sum_v \frac{n_v}{n}H(S_v) = f(\text{counts})`],
     ['Adding an example changes exactly one cell per attribute (and one class count). Addition is commutative, so the final counts are the same in any arrival order:', R`n_{v,k} = \#\{\, i : A(x_i) = v,\ y_i = k \,\}`],
     ['Same counts ⇒ same gains ⇒ after all 14 days the root is Outlook, exactly as ID3:', R`\text{Gain(Outlook)} = 0.2467 \text{ in every order}`],
   ], tg: { title: 'Counts yen podhum (order yen mukkiyam illa)', steps: [
     'Node entropy class counts-a mattum use pannudhu:',
     'Value v-oda group S_v-ku size n_v, class counts n_{v,k} — ivai count table cells dhaan:',
     'So gain count table-oda function mattum dhaan:',
     'Oru example add panna ovvoru attribute-layum ore oru cell (oru class count-um) maarum. Addition-la order mukkiyam illa, so endha arrival order-laiyum final counts same:',
     'Same counts ⇒ same gains ⇒ 14 days-kkum appuram root Outlook, sariyaa ID3 maadhiriye:'] } },
   help: { say: 'A count table remembers how many Yes and No examples had each value. Every entropy and every gain can be computed from it, so the old examples can be forgotten.',
     formula: [[R`\text{Gain}(A) = H(S) - \sum_v \frac{n_v}{n} H(S_v)`, L2s('all quantities are counts', 'ellame counts dhaan')]],
     symbols: [[T(R`n_{A=v,k}`), L2s('count of class k among examples with A = v', 'A = v examples-la class k count'), 'Wind=Weak, Yes: 3'], [T('n'), L2s('examples seen so far', 'ippo varaikkum paatha examples'), '4'], [T(R`n_v`), L2s('examples with value v', 'value v irukura examples'), 'Weak: 3']],
     steps: [['After D5, D10, D4, D6 the Wind table is:', R`\text{Weak } [3, 0],\quad \text{Strong } [0, 1]`], ['Class counts and entropy:', R`[3, 1] \Rightarrow H(S) = 0.8113`], ['Both groups are pure:', R`H(\text{Weak}) = 0,\quad H(\text{Strong}) = 0`], ['Gain of Wind from the counts alone:', R`\text{Gain(Wind)} = 0.8113 - \left(\tfrac34 \cdot 0 + \tfrac14 \cdot 0\right) = 0.8113`]],
     answer: 'From the count table alone: Gain(Wind) = 0.8113 after 4 examples.',
     tg: { say: 'Count table ovvoru value-kkum evlo Yes, evlo No examples nu nyaabagam vechukkum. Ella entropy, ella gain-um idhula irundhe kandupidikkalaam, so pazhaya examples-a marandhidalaam.',
       steps: ['D5, D10, D4, D6-ku appuram Wind table:', 'Class counts, entropy:', 'Rendu groups-um pure:', 'Counts-la irundhe Wind gain:'],
       answer: 'Count table mattum vechu: 4 examples-ku appuram Gain(Wind) = 0.8113.' } },
   check: { q: 'Day D1 = (Sunny, Hot, High, Weak, No) arrives. How many cells of the four count tables change?', opts: ['1', ['4 (one per attribute)', '4 (ovvoru attribute-kkum onnu)'], ['All of them', 'Ellame']], ans: 1,
     why: 'Outlook=Sunny/No, Temp=Hot/No, Humidity=High/No and Wind=Weak/No each get +1 (plus the class count No).', hint: 'The example has exactly one value for each attribute.',
     tg: { q: 'D1 = (Sunny, Hot, High, Weak, No) varudhu. Naalu count tables-la evlo cells maarum?', why: 'Outlook=Sunny/No, Temp=Hot/No, Humidity=High/No, Wind=Weak/No — ovvonnukkum +1 (kooda class count No).', hint: 'Example-ku ovvoru attribute-kkum ore oru value dhaan.' } } },

  { k: 'Worked example', t: 'Examples 4 and 5 by hand: the best test changes', b: `
    <p class="big">After 4 arrivals (D5, D10, D4, D6) the root has <b>3 Yes, 1 No</b>. Then <b>D1 = (Sunny, Hot, High, Weak, No)</b> arrives.</p>
    <table class="t"><tr><th>Attribute</th><th>Count table after 4</th><th>Gain after 4</th><th>Count table after 5 (D1 added)</th><th>Gain after 5</th></tr>
      <tr><td>Outlook</td><td>Rain [3, 1]</td><td>0.0000</td><td>Rain [3, 1], <b>Sunny [0, 1]</b></td><td>0.3219</td></tr>
      <tr><td>Temp</td><td>Cool [1, 1], Mild [2, 0]</td><td>0.3113</td><td>Cool [1, 1], Mild [2, 0], <b>Hot [0, 1]</b></td><td><b>0.5710 ★</b></td></tr>
      <tr><td>Humidity</td><td>Normal [2, 1], High [1, 0]</td><td>0.1226</td><td>Normal [2, 1], High <b>[1, 1]</b></td><td>0.0200</td></tr>
      <tr><td>Wind</td><td>Weak [3, 0], Strong [0, 1]</td><td><b>0.8113 ★</b></td><td>Weak <b>[3, 1]</b>, Strong [0, 1]</td><td>0.3219</td></tr></table>
    <div class="fbox">${tex(R`\text{after 5: } H(S) = H([3,2]) = 0.9710,\quad H(S\mid\text{Temp}) = \tfrac25(1) + \tfrac25(0) + \tfrac15(0) = 0.4,\quad \text{Gain(Temp)} = 0.5710`)}</div>
    <div class="remember"><b>The best test changed from Wind to Temp.</b> One new example was enough. ID4 now throws away everything below the root and starts again with Temp; ID5R restructures the tree so that Temp is at the root.</div>`,
   tb: `
    <p class="big">4 arrivals-ku (D5, D10, D4, D6) appuram root-la <b>3 Yes, 1 No</b>. Appuram <b>D1 = (Sunny, Hot, High, Weak, No)</b> varudhu.</p>
    <table class="t"><tr><th>Attribute</th><th>4-ku appuram count table</th><th>4-ku appuram gain</th><th>5-ku appuram count table (D1 add)</th><th>5-ku appuram gain</th></tr>
      <tr><td>Outlook</td><td>Rain [3, 1]</td><td>0.0000</td><td>Rain [3, 1], <b>Sunny [0, 1]</b></td><td>0.3219</td></tr>
      <tr><td>Temp</td><td>Cool [1, 1], Mild [2, 0]</td><td>0.3113</td><td>Cool [1, 1], Mild [2, 0], <b>Hot [0, 1]</b></td><td><b>0.5710 ★</b></td></tr>
      <tr><td>Humidity</td><td>Normal [2, 1], High [1, 0]</td><td>0.1226</td><td>Normal [2, 1], High <b>[1, 1]</b></td><td>0.0200</td></tr>
      <tr><td>Wind</td><td>Weak [3, 0], Strong [0, 1]</td><td><b>0.8113 ★</b></td><td>Weak <b>[3, 1]</b>, Strong [0, 1]</td><td>0.3219</td></tr></table>
    <div class="fbox">${tex(R`\text{after 5: } H(S) = H([3,2]) = 0.9710,\quad H(S\mid\text{Temp}) = \tfrac25(1) + \tfrac25(0) + \tfrac15(0) = 0.4,\quad \text{Gain(Temp)} = 0.5710`)}</div>
    <div class="remember"><b>Best test Wind-la irundhu Temp-ku maaridichu.</b> Oru pudhu example podhum. ID4 ippo root-ku keezha irukura ellathaiyum thookki pottu Temp-oda thirumba aarambikkum; ID5R tree-a restructure panni Temp-a root-ku kondu varum.</div>`,
   help: { say: 'Use the count tables: add D1 to one cell per attribute, then recompute each gain with the usual formula. Compare the largest gain before and after.',
     formula: [[R`\text{Gain}(A) = H(S) - \sum_v \tfrac{n_v}{n}H(S_v)`, L2s('recomputed for every attribute after each example', 'ovvoru example-kkum appuram ovvoru attribute-kkum thirumba')]],
     symbols: [[T('n'), L2s('examples seen', 'paatha examples'), '4, then 5'], [T(R`H(S)`), L2s('entropy of the root', 'root entropy'), '0.8113, then 0.9710']],
     steps: [['After 4: H(S) = H([3,1]).', R`H = -\tfrac34\log_2\tfrac34 - \tfrac14\log_2\tfrac14 = 0.8113`], ['After 4, Wind splits into pure groups:', R`\text{Gain(Wind)} = 0.8113 - 0 = 0.8113 \ (\text{best})`], ['Add D1 (No): classes [3, 2].', R`H(S) = -\tfrac35\log_2\tfrac35 - \tfrac25\log_2\tfrac25 = 0.9710`], ['Wind after 5: Weak [3, 1], Strong [0, 1].', R`0.9710 - \tfrac45(0.8113) = 0.9710 - 0.6490 = 0.3219`], ['Temp after 5: Cool [1,1], Mild [2,0], Hot [0,1].', R`0.9710 - \left(\tfrac25 \cdot 1 + 0 + 0\right) = 0.5710`], ['Humidity after 5: Normal [2,1], High [1,1].', R`0.9710 - \left(\tfrac35(0.9183) + \tfrac25(1)\right) = 0.9710 - 0.9510 = 0.0200`], ['Compare:', R`0.5710 > 0.3219 = 0.3219 > 0.0200 \Rightarrow \text{Temp}`]],
     answer: 'After 4 examples the best test is Wind (0.8113); after D1 it is Temp (0.5710). The root test must change.',
     tg: { say: 'Count tables use pannunga: D1-a ovvoru attribute-layum oru cell-la add panni, vazhakkamaana formula-vaal ovvoru gain-um thirumba kandupidinga. Munnaadi, appuram periya gain-a compare pannunga.',
       steps: ['4-ku appuram: H(S) = H([3,1]).', '4-ku appuram Wind pure groups-aa pirikkudhu:', 'D1 (No) add: classes [3, 2].', '5-ku appuram Wind: Weak [3, 1], Strong [0, 1].', '5-ku appuram Temp: Cool [1,1], Mild [2,0], Hot [0,1].', '5-ku appuram Humidity: Normal [2,1], High [1,1].', 'Compare:'],
       answer: '4 examples-ku appuram best test Wind (0.8113); D1-ku appuram Temp (0.5710). Root test maaranum.' } } },

  { k: 'Worked example', t: 'All 14 days, one at a time: the gains after every example', b: `
    <p>${L2s('Rows in orange: the moment the best root test is chosen or changes.', 'Orange rows: best root test choose aagura illa maarura neram.')}</p>
    ${stepTable(SA, true)}
    <div class="remember"><b>Read the table:</b> steps 1–3 are pure (no test). Step 4: <b>Wind</b>. Step 5: <b>Temp</b> (changed). Step 7: <b>Outlook</b> (changed) and it stays. At step 14 the gains are exactly ID3's: Outlook 0.2467, Humidity 0.1518, Wind 0.0481, Temp 0.0292.</div>
    <p class="stepinfo">In the table order D1, D2, …, D14 the root is Outlook from step 3 and never changes. The <b>path</b> depends on the arrival order; the <b>final</b> counts and gains do not.</p>`,
   tb: `
    <p>Orange rows: best root test choose aagura illa maarura neram.</p>
    ${stepTable(SA, true)}
    <div class="remember"><b>Table-a padinga:</b> steps 1–3 pure (test illa). Step 4: <b>Wind</b>. Step 5: <b>Temp</b> (maarichu). Step 7: <b>Outlook</b> (maarichu), appuram adhuve irukku. Step 14-la gains sariyaa ID3 maadhiri: Outlook 0.2467, Humidity 0.1518, Wind 0.0481, Temp 0.0292.</div>
    <p class="stepinfo">Table order D1, D2, …, D14-la root step 3-la irundhe Outlook, maaradhe illa. <b>Path</b> arrival order-a porutthadhu; <b>final</b> counts, gains order-a porutthadhu illa.</p>`,
   help: { say: 'After every arriving day we add it to the counts and recompute the four gains. The root test changes twice (Wind → Temp → Outlook), and at the end the gains equal those of ID3 on all 14 days.',
     steps: [['Step 4 (D6 arrives), classes [3, 1]:', R`\text{Wind } 0.8113 > \text{Temp } 0.3113 \Rightarrow \text{Wind}`], ['Step 5 (D1), classes [3, 2]:', R`\text{Temp } 0.5710 > 0.3219 \Rightarrow \text{Temp (change 1)}`], ['Step 7 (D3), classes [5, 2], H = 0.8631:', R`\text{Outlook} = 0.8631 - \tfrac47(0.8113) = 0.3995 > \text{Temp } 0.2917`], ['Step 14 (D9), classes [9, 5]:', R`\text{Outlook } 0.2467 > \text{Humidity } 0.1518 > \text{Wind } 0.0481 > \text{Temp } 0.0292`], ['ID3 on all 14 days chooses:', R`\text{Outlook (same)}`]],
     answer: 'Changes at steps 5 and 7; final root Outlook with gain 0.2467, the same as ID3.',
     tg: { say: 'Ovvoru day varum bodhum adha counts-la add panni naalu gains-ayum thirumba kandupidikkurom. Root test rendu thadava maarudhu (Wind → Temp → Outlook); kadaisiya gains 14 days-la ID3 gains-oda same.',
       steps: ['Step 4 (D6 varudhu), classes [3, 1]:', 'Step 5 (D1), classes [3, 2]:', 'Step 7 (D3), classes [5, 2], H = 0.8631:', 'Step 14 (D9), classes [9, 5]:', '14 days-la ID3 choose panradhu:'],
       answer: 'Steps 5, 7-la maarudhu; final root Outlook, gain 0.2467 — ID3 maadhiriye.' } },
   check: { q: 'After all 14 days, could a different arrival order give a different root?', opts: [['Yes, the order changes the final gains', 'Aamaa, order final gains-a maathum'], ['No: the final counts, and so the final gains, are the same in every order', 'Illa: endha order-laiyum final counts, adhanaala final gains same'], ['Only if a day arrives twice', 'Oru day rendu thadava vandha mattum']], ans: 1,
     why: 'Counting is addition, and addition does not care about order. Same counts → same gains → Outlook.', hint: 'Does D9 add the same +1 whether it comes first or last?',
     tg: { q: '14 days-kkum appuram, vera arrival order vera root kudukkumaa?', why: 'Count panradhu addition; addition-ku order mukkiyam illa. Same counts → same gains → Outlook.', hint: 'D9 first-la vandhaalum last-la vandhaalum adhe +1 dhaane add pannum?' } } },

  { k: 'New word', t: 'ID4: recompute the gains, replace the test', b: `
    ${WB_ID4}
    <ol class="pts">
      <li>Pass the new example down the tree to a node; at every node on the path <b>update the counts</b>.</li>
      <li>At each node recompute the gains. If the current test is still best, go on to the child.</li>
      <li>If another attribute is now best, <b>replace the test and discard the whole subtree below</b>; the new children start with empty counts.</li>
      <li>A leaf that becomes mixed is expanded with the best attribute (Schlimmer and Fisher used a χ² test to decide when it is worth expanding).</li>
    </ol>
    <table class="t"><tr><th>Arrival</th><th>Best test at the root</th><th>What ID4 does</th></tr>
      <tr><td>Step 4 (D6)</td><td>Wind</td><td>Expand the leaf with Wind</td></tr>
      <tr><td>Step 5 (D1)</td><td>Temp</td><td>Throw away the Wind subtree, test Temp, children empty</td></tr>
      <tr><td>Step 7 (D3)</td><td>Outlook</td><td>Throw away the Temp subtree again</td></tr></table>
    <div class="remember"><b>Thrashing:</b> when two attributes have similar gains, the best test flips back and forth and ID4 keeps discarding what it learnt below. Some concepts that ID3 can learn, ID4 may never settle on.</div>`,
   tb: `
    ${WB_ID4}
    <ol class="pts">
      <li>Pudhu example-a tree vazhiya oru node varaikkum anuppunga; path-la ovvoru node-layum <b>counts update</b>.</li>
      <li>Ovvoru node-layum gains thirumba kandupidinga. Ippo irukura test innum best-na child-ku ponga.</li>
      <li>Vera attribute ippo best-na, <b>test-a maathi keezha irukura mottha subtree-ayum thookki podunga</b>; pudhu children empty counts-oda aarambikkum.</li>
      <li>Mix aana leaf best attribute-aal expand aagum (eppo expand panradhu worth nu Schlimmer, Fisher χ² test use pannaanga).</li>
    </ol>
    <table class="t"><tr><th>Arrival</th><th>Root-la best test</th><th>ID4 enna pannum</th></tr>
      <tr><td>Step 4 (D6)</td><td>Wind</td><td>Leaf-a Wind-aal expand</td></tr>
      <tr><td>Step 5 (D1)</td><td>Temp</td><td>Wind subtree-a thookki podu, Temp test, children empty</td></tr>
      <tr><td>Step 7 (D3)</td><td>Outlook</td><td>Temp subtree-ayum thirumba thookki podu</td></tr></table>
    <div class="remember"><b>Thrashing:</b> rendu attributes-ku gains kittatthatta same-na, best test maari maari varum; ID4 keezha kathukkittadha thirumba thirumba thookki podum. ID3 kathukka mudiyura sila concepts-la ID4 settle aagave aagaadhu.</div>`,
   help: { say: 'ID4 keeps a count table at every node and recomputes the gains after each example. When the test at a node is no longer best, it replaces it and throws away the subtree. Simple, but it can waste work and keep flipping.',
     words: [['ID4', L2s('incremental ID3 by Schlimmer and Fisher (1986)', 'Schlimmer, Fisher (1986)-oda incremental ID3')], ['Discard the subtree', L2s('delete all nodes below; their counts are lost', 'keezha irukura ella nodes-um delete; avanga counts poyidum')], ['Thrashing', L2s('the best test keeps changing back and forth', 'best test maari maari varudhu')]],
     steps: [['Step 4: classes [3, 1], gains Wind 0.8113, Temp 0.3113.', R`\text{test} = \text{Wind}`], ['Step 5: D1 arrives, gains Temp 0.5710, Wind 0.3219.', R`\text{Wind} \to \text{Temp}:\ \text{subtree discarded}`], ['Step 7: D3 arrives, gains Outlook 0.3995, Temp 0.2917.', R`\text{Temp} \to \text{Outlook}:\ \text{subtree discarded again}`], ['The children of Outlook start with empty counts: the 7 days already seen are not in them.', R`\text{lost: } 7 \text{ examples below the root}`]],
     answer: 'ID4 replaced the root test twice and discarded the subtree each time. That waste (and possible endless flipping) is thrashing.',
     tg: { say: 'ID4 ovvoru node-layum count table vechu, ovvoru example-kkum appuram gains thirumba kandupidikkum. Node-la irukura test best illa-na, adha maathi subtree-a thookki podum. Simple, aana velai waste aagum, maari maari varum.',
       steps: ['Step 4: classes [3, 1], gains Wind 0.8113, Temp 0.3113.', 'Step 5: D1 varudhu, gains Temp 0.5710, Wind 0.3219.', 'Step 7: D3 varudhu, gains Outlook 0.3995, Temp 0.2917.', 'Outlook children empty counts-oda aarambikkum: already paatha 7 days avangalukkulla illa.'],
       answer: 'ID4 root test-a rendu thadava maathi, ovvoru thadavaiyum subtree-a thookki pottuchu. Andha waste (mudivillaa flipping-um) dhaan thrashing.' } },
   check: { q: 'What does ID4 do when another attribute becomes best at a node?', opts: [['Keeps the old test forever', 'Pazhaya test-ae eppovum vechukkum'], ['Replaces the test and discards the subtree below it', 'Test-a maathi keezha irukura subtree-a thookki podum'], ['Moves the new attribute up and keeps all counts', 'Pudhu attribute-a mela kondu vandhu ella counts-um vechukkum']], ans: 1,
     why: 'That is ID4. Keeping the counts and moving the attribute up is ID5R.', hint: 'ID4 does not store the examples, so it cannot rebuild the subtree.',
     tg: { q: 'Oru node-la vera attribute best aanaa ID4 enna pannum?', why: 'Adhu dhaan ID4. Counts vechukittu attribute-a mela kondu varradhu ID5R.', hint: 'ID4 examples-a store pannaadhu, so subtree-a thirumba kattave mudiyaadhu.' } } },

  { k: 'New word', t: 'ID5R: pull the best attribute up instead of throwing away', b: `
    ${wordBox('Pull-up (transposition)', 'Swap two levels of the tree: the attribute that is tested <b>below</b> is moved <b>above</b>, and the examples (counts) are just regrouped. Nothing is thrown away.', `If the root tests ${T('A')} and every child tests ${T('B')}, the cell counts ${T(R`n(A=a, B=b, k)`)} are read the other way: root ${T('B')}, children ${T('A')}. The counts of the new nodes are sums of these cells.`, 'ID5R (Utgoff, 1989) and ITI (Utgoff, Berkman and Clouse, 1997) restructure with pull-ups, so after every example the tree equals the ID3 tree on all examples seen so far.', { plain: 'Tree-oda rendu levels-a swap pannu: <b>keezha</b> test aagura attribute-a <b>mela</b> kondu vaa, examples (counts) mattum regroup aagum. Edhuvum thookki podaadhu.', ml: 'ID5R (Utgoff, 1989), ITI (Utgoff, Berkman, Clouse, 1997) pull-ups vechu restructure pannum; so ovvoru example-kkum appuram tree = ippo varaikkum paatha ella examples-laiyum ID3 tree.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('D3 arrives at step 7 and Outlook becomes best at the root (which tests Temp). Watch ID5R pull Outlook up in two moves, then tidy the Rain branch. Compare with ID4, which would throw everything away.', 'Step 7-la D3 varudhu, root (Temp test pannudhu)-la Outlook best aagudhu. ID5R rendu moves-la Outlook-a mela izhukkuradha, appuram Rain branch-a sari panradha paarunga. Ellathaiyum thookki podura ID4-oda compare pannunga.')}</p>
    <div class="anim" data-anim="pullup"></div>`,
   help: { say: 'To put attribute B at the root, ID5R first makes B the test of every child (doing the same trick recursively), then swaps the two levels. The examples below are only regrouped, so the counts stay correct.',
     words: [['Transpose', L2s('swap the two levels A → B into B → A', 'A → B rendu levels-a B → A-aa swap')], ['Recursive', L2s('the same pull-up is done inside the subtrees first', 'adhe pull-up subtrees-kkulla modhalla pannuvom')]],
     steps: [['Before (after 7 days): root Temp. Cells (Temp, Outlook):', R`\text{Cool,Rain }[1,1];\ \text{Mild,Rain }[2,0];\ \text{Mild,Overcast }[1,0];\ \text{Hot,Sunny }[0,1];\ \text{Hot,Overcast }[1,0]`], ['Move 1: under each Temp value, test Outlook.', R`\text{Temp} \to \text{Outlook} \to \text{leaves}`], ['Move 2: transpose. Outlook at the root, Temp below, same cells.', R`\text{Outlook} \to \text{Temp} \to \text{leaves}`], ['New node counts are sums of cells:', R`\text{Rain }[1{+}2, 1{+}0] = [3,1],\ \text{Sunny }[0,1],\ \text{Overcast }[1{+}1, 0] = [2,0]`], ['Tidy: Sunny and Overcast are pure → leaves. Rain [3,1]: best test by its own counts:', R`\text{Wind } 0.8113 > \text{Temp } 0.3113 > \text{Humidity } 0.1226`]],
     answer: 'Final tree: Outlook → Sunny: No, Overcast: Yes, Rain: Wind (Weak: Yes, Strong: No), the same tree ID3 builds from these 7 days.',
     tg: { say: 'Attribute B-a root-ku kondu vara, ID5R modhalla ovvoru child-laiyum B-a test aakkum (adhe trick recursive-aa), appuram rendu levels-a swap pannum. Keezha irukura examples regroup mattum aagum, so counts sariyaave irukkum.',
       steps: ['Munnaadi (7 days-ku appuram): root Temp. Cells (Temp, Outlook):', 'Move 1: ovvoru Temp value-kkum keezha Outlook test.', 'Move 2: transpose. Outlook root, Temp keezha, adhe cells.', 'Pudhu node counts = cells-oda sum:', 'Sari panradhu: Sunny, Overcast pure → leaves. Rain [3,1]: adhoda counts vechu best test:'],
       answer: 'Final tree: Outlook → Sunny: No, Overcast: Yes, Rain: Wind (Weak: Yes, Strong: No) — indha 7 days-la ID3 kattura adhe tree.' } } },

  { k: 'Step of the theory', t: 'Why ID5R ends with exactly the ID3 tree (and what ITI adds)', b: `
    <p>ID5R keeps, at every node, the count table <b>and</b> (at the leaves) the examples themselves. After each new example it makes sure that <b>every node tests the attribute with the largest gain on the examples below it</b>, which is exactly the rule ID3 uses.</p>
    <ol class="pts">
      <li><b>Update:</b> pass the example down, add it to the counts on the path; at a leaf, store it (split the leaf if it becomes mixed).</li>
      <li><b>Check:</b> at each node on the path, find the best attribute from the counts.</li>
      <li><b>Restructure:</b> if the best is not the current test, pull it up (recursively in the subtrees, then transpose).</li>
      <li><b>Recurse:</b> after a pull-up, the subtrees below are checked again the same way.</li>
    </ol>
    <table class="t"><tr><th></th><th>ID4</th><th>ID5R</th><th>ITI</th></tr>
      <tr><td>When the best test changes</td><td>discard the subtree</td><td>pull up, keep all counts</td><td>pull up, keep all counts</td></tr>
      <tr><td>Same tree as ID3?</td><td>not always</td><td><b>yes</b>, after every example</td><td><b>yes</b></td></tr>
      <tr><td>Stores</td><td>counts</td><td>counts + examples at leaves</td><td>counts + examples, numeric thresholds</td></tr>
      <tr><td>Extras</td><td>χ² test to expand</td><td>—</td><td>numeric attributes, missing values, virtual pruning, lazy restructuring</td></tr></table>`,
   tb: `
    <p>ID5R ovvoru node-layum count table-<b>um</b>, (leaves-la) examples-um vechukkum. Ovvoru pudhu example-kkum appuram <b>ovvoru node-um adhukku keezha irukura examples-la periya gain irukura attribute-a test pannudhaa</b> nu uruthi pannum — idhu ID3-oda adhe rule.</p>
    <ol class="pts">
      <li><b>Update:</b> example-a keezha anuppi path-la counts-la add pannu; leaf-la store pannu (mix aanaa leaf-a split pannu).</li>
      <li><b>Check:</b> path-la ovvoru node-layum counts vechu best attribute kandupidi.</li>
      <li><b>Restructure:</b> best-ae ippo irukura test illa-na, adha mela izhu (subtrees-la recursive-aa, appuram transpose).</li>
      <li><b>Recurse:</b> pull-up-ku appuram keezha irukura subtrees-um adhe maadhiri check aagum.</li>
    </ol>
    <table class="t"><tr><th></th><th>ID4</th><th>ID5R</th><th>ITI</th></tr>
      <tr><td>Best test maarum bodhu</td><td>subtree thookki podu</td><td>pull up, ella counts-um irukkum</td><td>pull up, ella counts-um irukkum</td></tr>
      <tr><td>ID3 tree-oda same-aa?</td><td>eppovum illa</td><td><b>aamaa</b>, ovvoru example-kkum appuram</td><td><b>aamaa</b></td></tr>
      <tr><td>Store panradhu</td><td>counts</td><td>counts + leaves-la examples</td><td>counts + examples, numeric thresholds</td></tr>
      <tr><td>Extras</td><td>expand panna χ² test</td><td>—</td><td>numeric attributes, missing values, virtual pruning, lazy restructuring</td></tr></table>`,
   derive: { title: 'Why the restructured tree equals ID3', steps: [
     ['ID3 is defined by one rule, applied top-down: every node tests the attribute with the largest gain on the examples that reach it.', R`\text{test}(\nu) = \arg\max_A \text{Gain}(S_\nu, A)`],
     ['The gain at a node depends only on the count table of that node:', R`\text{Gain}(S_\nu, A) = f\big(n_{A=v,k}(\nu)\big)`],
     ['A transposition does not lose or invent examples: every example still reaches exactly one leaf, so the counts at every node equal the counts of the examples that reach it.', R`\sum_{b} n(A=a, B=b, k) = n(A=a, k)`],
     ['ID5R restores the rule at the root, then recursively in every subtree whose examples changed. When it stops, every node satisfies the ID3 rule.', R`\forall \nu:\ \text{test}(\nu) = \arg\max_A \text{Gain}(S_\nu, A)`],
     ['A tree in which every node satisfies the ID3 rule (with the same tie-breaking) is the ID3 tree. Our check after 7 days and after 14 days:', R`\text{root after 14} = \text{Outlook},\ \text{Gain} = 0.2467 = \text{ID3}`],
   ], tg: { title: 'Restructure aana tree yen ID3 tree-kku samam', steps: [
     'ID3-ku ore rule, mela irundhu keezha: ovvoru node-um adhukku varra examples-la periya gain attribute-a test pannum.',
     'Node-la gain andha node-oda count table-a mattum porutthadhu:',
     'Transposition examples-a izhakkaadhu, pudhusaa urvaakkaadhu: ovvoru example-um ore oru leaf-ku dhaan pogum, so ovvoru node counts = adhukku varra examples counts.',
     'ID5R root-la rule-a sari pannum, appuram examples maarina ovvoru subtree-laiyum recursive-aa. Nikkum bodhu ella node-um ID3 rule-a satisfy pannum.',
     'Ella node-um ID3 rule-a satisfy panra tree (adhe tie-breaking-oda) = ID3 tree. 7 days, 14 days-ku appuram namma check:'] } },
   help: { say: 'ID5R keeps enough information (counts and examples) to rebuild any part of the tree. It changes the tree only by pull-ups, which keep the counts right, until every node tests its best attribute. That is the definition of the ID3 tree.',
     words: [['ITI', L2s('Incremental Tree Inducer (Utgoff et al., 1997): ID5R plus numeric attributes, missing values and pruning', 'Incremental Tree Inducer (Utgoff et al., 1997): ID5R + numeric attributes, missing values, pruning')], ['Virtual pruning', L2s('mark a subtree as pruned but keep its counts, so it can grow back', 'subtree-a pruned nu mark pannu aana counts vechukko, thirumba valaralaam')]],
     steps: [['After 7 days ID5R gives: Outlook → Sunny: No, Overcast: Yes, Rain: Wind.', R`\text{Gain}_\text{root}(\text{Outlook}) = 0.3995 = \max`], ['ID3 on the same 7 days: root gains.', R`0.3995\ (\text{Outlook}) > 0.2917\ (\text{Temp})`], ['ID3 on the Rain days [3, 1]:', R`\text{Wind } 0.8113 = \max \Rightarrow \text{Wind}`], ['The two trees are identical; the same holds after every example.', R`\text{tree}_{\text{ID5R}} = \text{tree}_{\text{ID3}}`]],
     answer: 'Pull-ups keep the counts exact, and ID5R repeats them until each node tests its best attribute: the result is the ID3 tree.',
     tg: { say: 'ID5R tree-oda endha part-ayum thirumba kattura alavukku information (counts, examples) vechukkum. Counts-a sariyaa vechukkura pull-ups mattum vechu tree-a maathum, ovvoru node-um adhoda best attribute-a test panra varaikkum. Adhu dhaan ID3 tree-oda definition.',
       steps: ['7 days-ku appuram ID5R: Outlook → Sunny: No, Overcast: Yes, Rain: Wind.', 'Adhe 7 days-la ID3: root gains.', 'Rain days [3, 1]-la ID3:', 'Rendu trees-um same; ovvoru example-kkum appuram-um idhe.'],
       answer: 'Pull-ups counts-a exact-aa vechukkum; ovvoru node-um best attribute test panra varaikkum ID5R repeat pannum: result ID3 tree.' } },
   check: { q: 'Which algorithm guarantees the same tree as ID3 after every example?', opts: ['ID4', 'ID5R', ['Neither', 'Rendum illa']], ans: 1,
     why: 'ID5R restructures with pull-ups and keeps all counts, so every node ends up testing its best attribute, as in ID3. ID4 discards subtrees and may thrash.', hint: 'Which one never throws information away?',
     tg: { q: 'Ovvoru example-kkum appuram ID3-oda adhe tree-a endha algorithm guarantee pannum?', why: 'ID5R pull-ups vechu restructure panni ella counts-um vechukkum, so ID3 maadhiri ovvoru node-um best attribute-a test pannum. ID4 subtrees-a thookki podum, thrash aagalaam.', hint: 'Endha onnu information-a thookki podave podaadhu?' } } },

  { k: 'Step of the theory', t: 'Cost: rebuild from scratch vs update the counts', b: `
    <p>With ${T('A')} attributes and ${T('n')} examples arriving one at a time:</p>
    <table class="t"><tr><th>n</th><th>Rebuild after each example: ${T(R`A\frac{n(n+1)}{2}`)}</th><th>Update counts: ${T(R`A\,n`)}</th><th>Ratio ${T(R`\frac{n+1}{2}`)}</th></tr>
      <tr><td>14</td><td>420</td><td>56</td><td>7.5</td></tr>
      <tr><td>100</td><td>20,200</td><td>400</td><td>50.5</td></tr>
      <tr><td>1,000</td><td>2,002,000</td><td>4,000</td><td>500.5</td></tr>
      <tr><td>1,000,000</td><td>2,000,002,000,000</td><td>4,000,000</td><td>500,000.5</td></tr></table>
    <p class="stepinfo">(A = 4; counting only the root count table. Recomputing the gains from the table costs the same small amount in both methods.)</p>
    <div class="remember"><b>Rebuilding grows like n², updating like n.</b> For a stream (n → ∞) only updating is possible. ID5R adds the cost of restructuring, but only when the best test changes, which becomes rare as n grows.</div>`,
   tb: `
    <p>${T('A')} attributes, ${T('n')} examples oru oru-aa varum bodhu:</p>
    <table class="t"><tr><th>n</th><th>Ovvoru example-kkum rebuild: ${T(R`A\frac{n(n+1)}{2}`)}</th><th>Counts update: ${T(R`A\,n`)}</th><th>Ratio ${T(R`\frac{n+1}{2}`)}</th></tr>
      <tr><td>14</td><td>420</td><td>56</td><td>7.5</td></tr>
      <tr><td>100</td><td>20,200</td><td>400</td><td>50.5</td></tr>
      <tr><td>1,000</td><td>2,002,000</td><td>4,000</td><td>500.5</td></tr>
      <tr><td>1,000,000</td><td>2,000,002,000,000</td><td>4,000,000</td><td>500,000.5</td></tr></table>
    <p class="stepinfo">(A = 4; root count table mattum count pannrom. Table-la irundhu gains kandupidikkura selavu rendu method-laiyum ore chinna alavu.)</p>
    <div class="remember"><b>Rebuild n² maadhiri valarum, update n maadhiri.</b> Stream-ku (n → ∞) update mattum dhaan mudiyum. ID5R-ku restructuring selavu extra, aana best test maarum bodhu mattum — n valara valara adhu rare aagum.</div>`,
   derive: { title: 'Where n(n + 1)/2 comes from', steps: [
     ['Rebuild after example i: read all i examples and add each to the counts of A attributes.', R`\text{cost}_i = A \cdot i`],
     ['Total over the first n examples:', R`\sum_{i=1}^{n} A\,i = A\,(1 + 2 + \cdots + n)`],
     ['Write the sum forwards and backwards and add (Gauss): each of the n columns adds to n + 1.', R`2(1 + \cdots + n) = n(n+1) \Rightarrow 1 + \cdots + n = \frac{n(n+1)}{2}`],
     ['Updating: each example costs A, so the total is', R`\sum_{i=1}^{n} A = A\,n`],
     ['Ratio:', R`\frac{A\,n(n+1)/2}{A\,n} = \frac{n+1}{2} \quad (= 500.5 \text{ for } n = 1000)`],
   ], tg: { title: 'n(n + 1)/2 enga irundhu varudhu', steps: [
     'Example i-ku appuram rebuild: ella i examples-ayum padichu A attributes counts-la add.',
     'Modhal n examples-kkum total:',
     'Sum-a munnaadi irundhu, pinnaadi irundhu ezhudhi add pannunga (Gauss): n columns ovvonnum n + 1.',
     'Update: ovvoru example-kkum A, so total:',
     'Ratio:'] } },
   help: { say: 'Rebuilding re-reads every old example each time, so the total work is 1 + 2 + … + n, which grows like n². Updating touches each example once.',
     symbols: [[T('A'), L2s('number of attributes', 'attributes ennikkai'), '4'], [T('n'), L2s('number of examples so far', 'ippo varaikkum examples'), '100'], [T(R`\frac{n+1}{2}`), L2s('how many times more work rebuilding is', 'rebuild evlo madangu adhiga velai'), '50.5']],
     steps: [['n = 100, A = 4, rebuild:', R`4 \times \tfrac{100 \times 101}{2} = 4 \times 5050 = 20{,}200`], ['Update:', R`4 \times 100 = 400`], ['Ratio:', R`\tfrac{20200}{400} = 50.5 = \tfrac{101}{2}`]],
     answer: 'For 100 examples: 20,200 vs 400 operations, 50.5 times more work to rebuild.',
     tg: { say: 'Rebuild ovvoru thadavaiyum ella pazhaya examples-ayum thirumba padikkum, so mottha velai 1 + 2 + … + n — n² maadhiri valarum. Update ovvoru example-ayum ore thadava thodum.',
       steps: ['n = 100, A = 4, rebuild:', 'Update:', 'Ratio:'],
       answer: '100 examples-ku: 20,200 vs 400 operations, rebuild 50.5 madangu adhiga velai.' } },
   check: { q: 'n doubles from 1,000 to 2,000. The total rebuild cost becomes about…', opts: [['2 times bigger', '2 madangu'], ['4 times bigger', '4 madangu'], ['the same', 'adhe']], ans: 1,
     why: 'A·n(n + 1)/2 grows like n²: (2n)² = 4n². Updating (A·n) only doubles.', hint: 'Rebuild cost grows like n².',
     tg: { q: 'n 1,000-la irundhu 2,000 aagudhu. Mottha rebuild selavu kittatthatta…', why: 'A·n(n + 1)/2 n² maadhiri valarum: (2n)² = 4n². Update (A·n) rendu madangu mattum.', hint: 'Rebuild selavu n² maadhiri valarum.' } } },

  { k: 'New word', t: 'Hoeffding bound: how many examples are enough?', b: `
    ${wordBox('Hoeffding bound', 'A guarantee from statistics: after seeing <b>n</b> examples, the average you measured is close to the true average, within <b>ε</b>, with high probability. More examples → smaller ε.', `For a quantity with range ${T('R')}, with probability ${T(R`1-\delta`)}: ${T(R`|\bar x_n - \mu| \le \varepsilon,\ \ \varepsilon = \sqrt{\frac{R^2\ln(1/\delta)}{2n}}`)}. It needs no assumption about the distribution.`, 'A stream leaf does not wait for "all" the data. VFDT splits a leaf as soon as the gain of the best attribute beats the second best by more than ε: then, with probability 1 − δ, it chose the same attribute as if it had seen infinitely many examples.', { plain: 'Statistics kudukkura oru guarantee: <b>n</b> examples paatha appuram namma measure panna average, true average-ku <b>ε</b>-kkulla irukkum, adhiga probability-la. Examples adhigam → ε chinnadhu.', ml: 'Stream leaf "ella" data-vukkum wait pannaadhu. Best attribute gain second best-a ε-ku mela jeyichaa udane VFDT split pannum: appo 1 − δ probability-la, infinite examples paathirundhaa choose panniyirukkura adhe attribute-a dhaan choose pannirukkum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>: R = 1 (two classes), δ = 10⁻⁷, and the observed gap between the best two gains is ΔG = 0.1. Watch ε shrink as n grows, until it drops below the gap.', '<b>Play</b> press pannunga: R = 1 (rendu classes), δ = 10⁻⁷, best rendu gains-ku naduvula gap ΔG = 0.1. n valara valara ε korainju gap-ku keezha pogura varaikkum paarunga.')}</p>
    <div class="anim" data-anim="hoeffding"></div>`,
   help: { say: 'The Hoeffding bound says how far the average of n examples can be from the truth. It shrinks like 1/√n. A streaming tree splits when the winner is ahead by more than this possible error.',
     formula: [[R`\varepsilon = \sqrt{\frac{R^2 \ln(1/\delta)}{2n}}`, L2s('the bound', 'bound')]],
     symbols: [[T('R'), L2s('range of the quantity; for information gain R = log₂ c', 'quantity-oda range; information gain-ku R = log₂ c'), '1 (two classes)'], [T(R`\delta`), L2s('allowed chance of being wrong', 'thappa poga allowed chance'), R`10^{-7}`], [T('n'), L2s('examples seen at the leaf', 'leaf-la paatha examples'), '100, 1000'], [T(R`\ln`), L2s('natural log (base e), not log₂', 'natural log (base e), log₂ illa'), R`\ln 10^7 = 16.118`]],
     steps: [['ln(1/δ) for δ = 10⁻⁷:', R`\ln(10^7) = 7 \ln 10 = 16.1181`], ['n = 100:', R`\varepsilon = \sqrt{\tfrac{1 \times 16.1181}{200}} = \sqrt{0.0806} = 0.2839`], ['n = 1000:', R`\varepsilon = \sqrt{\tfrac{16.1181}{2000}} = \sqrt{0.00806} = 0.0898`], ['10 times more examples → ε divided by √10 ≈ 3.16:', R`0.2839 / 3.162 = 0.0898`]],
     answer: 'ε = 0.284 at n = 100 and 0.090 at n = 1000 (R = 1, δ = 10⁻⁷).',
     tg: { say: 'n examples-oda average unmai-la irundhu evlo dhooram irukkalaam nu Hoeffding bound sollum. Adhu 1/√n maadhiri korayum. Jeyikkura attribute indha possible error-a vida adhigama munnaadi irundhaa streaming tree split pannum.',
       steps: ['δ = 10⁻⁷-ku ln(1/δ):', 'n = 100:', 'n = 1000:', '10 madangu examples → ε √10 ≈ 3.16-aal divide:'],
       answer: 'R = 1, δ = 10⁻⁷: n = 100-la ε = 0.284, n = 1000-la 0.090.' } } },

  { k: 'Worked example', t: 'Hoeffding numbers: R = 1, δ = 10⁻⁷', b: `
    <div class="fbox">${tex(R`\varepsilon(n) = \sqrt{\frac{1^2 \times \ln(10^7)}{2n}} = \sqrt{\frac{16.1181}{2n}}`)}</div>
    <table class="t"><tr><th>n</th><th>14</th><th>100</th><th>200</th><th>500</th><th>806</th><th>1,000</th><th>3,224</th><th>10,000</th></tr>
      <tr><td>ε</td><td>0.7587</td><td>0.2839</td><td>0.2007</td><td>0.1270</td><td>0.1000</td><td>0.0898</td><td>0.0500</td><td>0.0284</td></tr></table>
    <table class="t"><tr><th>Observed gap ΔG</th><th>0.5</th><th>0.2</th><th>0.1</th><th>0.0949 (Play Tennis)</th><th>0.05</th><th>0.01</th></tr>
      <tr><td>Examples needed ${T(R`n^* = \lceil 16.1181 / (2\Delta G^2) \rceil`)}</td><td>33</td><td>202</td><td>806</td><td>895</td><td>3,224</td><td>80,591</td></tr></table>
    <div class="remember"><b>Play Tennis check:</b> after 14 days the best two gains are Outlook 0.2467 and Humidity 0.1518, gap 0.0949, but ε(14) = 0.7587. A Hoeffding tree would <b>wait</b>: 14 examples are far too few to be sure. It would need about 895 examples with this gap. Halving the gap needs 4 times as many examples.</div>`,
   tb: `
    <div class="fbox">${tex(R`\varepsilon(n) = \sqrt{\frac{1^2 \times \ln(10^7)}{2n}} = \sqrt{\frac{16.1181}{2n}}`)}</div>
    <table class="t"><tr><th>n</th><th>14</th><th>100</th><th>200</th><th>500</th><th>806</th><th>1,000</th><th>3,224</th><th>10,000</th></tr>
      <tr><td>ε</td><td>0.7587</td><td>0.2839</td><td>0.2007</td><td>0.1270</td><td>0.1000</td><td>0.0898</td><td>0.0500</td><td>0.0284</td></tr></table>
    <table class="t"><tr><th>Paatha gap ΔG</th><th>0.5</th><th>0.2</th><th>0.1</th><th>0.0949 (Play Tennis)</th><th>0.05</th><th>0.01</th></tr>
      <tr><td>Venum examples ${T(R`n^* = \lceil 16.1181 / (2\Delta G^2) \rceil`)}</td><td>33</td><td>202</td><td>806</td><td>895</td><td>3,224</td><td>80,591</td></tr></table>
    <div class="remember"><b>Play Tennis check:</b> 14 days-ku appuram best rendu gains Outlook 0.2467, Humidity 0.1518, gap 0.0949; aana ε(14) = 0.7587. Hoeffding tree <b>wait</b> pannum: uruthiyaa solla 14 examples romba kammi. Indha gap-ku kittatthatta 895 examples venum. Gap-a half pannaa 4 madangu examples venum.</div>`,
   derive: { title: 'How many examples until we can split?', steps: [
     ['Split rule: the observed gap must beat the bound.', R`\Delta G > \varepsilon = \sqrt{\frac{R^2\ln(1/\delta)}{2n}}`],
     ['Both sides are positive, so square them:', R`\Delta G^2 > \frac{R^2\ln(1/\delta)}{2n}`],
     ['Multiply by n and divide by ΔG² (both positive):', R`n > \frac{R^2\ln(1/\delta)}{2\,\Delta G^2}`],
     ['n is a whole number, so round up:', R`n^* = \Big\lceil \frac{R^2\ln(1/\delta)}{2\,\Delta G^2} \Big\rceil`],
     ['Example: R = 1, δ = 10⁻⁷, ΔG = 0.1:', R`n^* = \Big\lceil \frac{16.1181}{2 \times 0.01} \Big\rceil = \lceil 805.9 \rceil = 806`],
     ['Why R = 1? Information gain for c classes lies between 0 and log₂ c. For two classes:', R`R = \log_2 2 = 1;\qquad c = 3:\ R = \log_2 3 = 1.585`],
   ], tg: { title: 'Split panna evlo examples venum?', steps: [
     'Split rule: paatha gap bound-a jeyikkanum.',
     'Rendu pakkamum positive, so square pannunga:',
     'n-aal multiply, ΔG²-aal divide (rendum positive):',
     'n muzhu number, so round up:',
     'Udhaaranam: R = 1, δ = 10⁻⁷, ΔG = 0.1:',
     'Yen R = 1? c classes-ku information gain 0-la irundhu log₂ c varaikkum. Rendu classes-ku:'] } },
   help: { say: 'Put R and δ into the bound, then either compute ε for a given n, or solve for the n that makes ε smaller than the observed gap.',
     symbols: [[T(R`\Delta G`), L2s('gain of the best attribute minus gain of the second best', 'best attribute gain − second best gain'), '0.2467 − 0.1518 = 0.0949'], [T(R`n^*`), L2s('smallest n that allows the split', 'split-a allow panra chinna n'), '895']],
     steps: [['ε at n = 14:', R`\sqrt{16.1181 / 28} = \sqrt{0.5756} = 0.7587`], ['Gap of Play Tennis:', R`0.2467 - 0.1518 = 0.0949 < 0.7587 \Rightarrow \text{wait}`], ['Examples needed for this gap:', R`\frac{16.1181}{2 \times 0.0949^2} = \frac{16.1181}{0.01801} = 894.9 \Rightarrow 895`], ['A gap of 0.05 (half of 0.1):', R`\frac{16.1181}{2 \times 0.0025} = 3223.6 \Rightarrow 3224 \approx 4 \times 806`]],
     answer: 'With 14 days the Hoeffding test says wait (0.0949 < 0.7587). About 895 examples would be needed for a gap of 0.0949.',
     tg: { say: 'R, δ-a bound-la podunga; appuram kudutha n-ku ε kandupidinga, illa ε paatha gap-a vida chinnadhaa aagura n-ku solve pannunga.',
       steps: ['n = 14-la ε:', 'Play Tennis gap:', 'Indha gap-ku venum examples:', '0.05 gap (0.1-oda half):'],
       answer: '14 days-la Hoeffding test wait nu sollum (0.0949 < 0.7587). 0.0949 gap-ku kittatthatta 895 examples venum.' } },
   check: { q: 'R = 1, δ = 10⁻⁷. The observed gap is 0.2 and n = 150. Split or wait?', opts: [['Split: 0.2 > ε', 'Split: 0.2 > ε'], ['Wait: ε(150) ≈ 0.232 > 0.2', 'Wait: ε(150) ≈ 0.232 > 0.2'], ['Cannot tell', 'Solla mudiyaadhu']], ans: 1,
     why: 'ε = √(16.118 / 300) = 0.232, bigger than the gap 0.2. It needs n ≥ 202.', hint: 'Compute √(16.118 / (2 × 150)).',
     tg: { q: 'R = 1, δ = 10⁻⁷. Paatha gap 0.2, n = 150. Split-aa wait-aa?', why: 'ε = √(16.118 / 300) = 0.232, gap 0.2-a vida periyadhu. n ≥ 202 venum.', hint: '√(16.118 / (2 × 150)) kandupidinga.' } } },

  { k: 'Algorithm', t: 'Very Fast Decision Tree (Hoeffding tree) for streams', b: `
    <p>Domingos and Hulten (2000). The tree starts as one leaf. Each example is read <b>once</b> and then forgotten.</p>
    <ol class="pts">
      <li>Sort the new example down the tree to a leaf ${T(R`\ell`)}; update the count table of ${T(R`\ell`)} only.</li>
      <li>Every ${T(R`n_{min}`)} examples (e.g. 200), compute the gain of every attribute at ${T(R`\ell`)} from its counts.</li>
      <li>Let ${T(R`X_a`)} be the best and ${T(R`X_b`)} the second best; ${T(R`\Delta G = \bar G(X_a) - \bar G(X_b)`)}.</li>
      <li>Compute ${T(R`\varepsilon = \sqrt{R^2\ln(1/\delta)/(2n_\ell)}`)}. If ${T(R`\Delta G > \varepsilon`)} (or ${T(R`\varepsilon < \tau`)}, a near tie), <b>split</b> ${T(R`\ell`)} on ${T(R`X_a`)}; the new leaves start with empty counts.</li>
      <li>Otherwise <b>wait</b> for more examples.</li>
    </ol>
    <table class="t"><tr><th>Idea</th><th>Why</th></tr>
      <tr><td>Never restructure; split only when sure</td><td>With probability ${T(R`1-\delta`)} each split is the one a batch learner on infinite data would choose; the whole tree is provably close to that tree.</td></tr>
      <tr><td>${T(R`n_{min}`)}: check only every few hundred examples</td><td>Gains change little per example; saves time.</td></tr>
      <tr><td>Tie threshold ${T(R`\tau`)} (e.g. 0.05)</td><td>If two attributes are equally good, ΔG may never beat ε; once ε &lt; τ, either choice is fine.</td></tr>
      <tr><td>Memory = counts at the leaves</td><td>Independent of the number of examples: millions per hour on a laptop.</td></tr></table>`,
   tb: `
    <p>Domingos, Hulten (2000). Tree oru leaf-aa aarambikkum. Ovvoru example-um <b>ore thadava</b> padichu, appuram marandhidum.</p>
    <ol class="pts">
      <li>Pudhu example-a tree vazhiya oru leaf ${T(R`\ell`)}-ku anuppunga; ${T(R`\ell`)}-oda count table-a mattum update pannunga.</li>
      <li>Ovvoru ${T(R`n_{min}`)} examples-kkum (e.g. 200), ${T(R`\ell`)}-la counts vechu ella attribute gain-um kandupidinga.</li>
      <li>${T(R`X_a`)} = best, ${T(R`X_b`)} = second best; ${T(R`\Delta G = \bar G(X_a) - \bar G(X_b)`)}.</li>
      <li>${T(R`\varepsilon = \sqrt{R^2\ln(1/\delta)/(2n_\ell)}`)} kandupidinga. ${T(R`\Delta G > \varepsilon`)} (illa ${T(R`\varepsilon < \tau`)}, kittatthatta tie)-na ${T(R`X_a`)}-la ${T(R`\ell`)}-a <b>split</b> pannunga; pudhu leaves empty counts-oda aarambikkum.</li>
      <li>Illa-na innum examples-kku <b>wait</b>.</li>
    </ol>
    <table class="t"><tr><th>Idea</th><th>Yen</th></tr>
      <tr><td>Restructure illa; uruthiyaa therinja mattum split</td><td>${T(R`1-\delta`)} probability-la ovvoru split-um infinite data-la batch learner choose panra adhe split; mottha tree-um andha tree-ku kitta irukkum nu prove pannalaam.</td></tr>
      <tr><td>${T(R`n_{min}`)}: sila nooru examples-ku oru thadava check</td><td>Oru example-ku gains konjam dhaan maarum; time michcham.</td></tr>
      <tr><td>Tie threshold ${T(R`\tau`)} (e.g. 0.05)</td><td>Rendu attributes same-aa nalla irundhaa ΔG ε-a eppovum jeyikkaadhu; ε &lt; τ aanaa edhu choose pannaalum paravaala.</td></tr>
      <tr><td>Memory = leaves-la counts</td><td>Examples ennikkai-a porutthadhu illa: laptop-la mani-ku millions.</td></tr></table>`,
   help: { say: 'VFDT reads every example once, keeps counts only at the leaves, and splits a leaf when the Hoeffding bound says the best attribute is really the best. It never goes back to change earlier splits.',
     words: [['VFDT', L2s('Very Fast Decision Tree, a Hoeffding tree (Domingos and Hulten, 2000)', 'Very Fast Decision Tree, oru Hoeffding tree (Domingos, Hulten, 2000)')], [T(R`n_{min}`), L2s('how many new examples between two gain checks', 'rendu gain checks-ku naduvula evlo pudhu examples')], [T(R`\tau`), L2s('tie threshold: split anyway when ε gets this small', 'tie threshold: ε ivlo chinnadha aanaa eppadiyum split')]],
     steps: [['A leaf has seen n = 400 examples; gains: best 0.30, second 0.12.', R`\Delta G = 0.30 - 0.12 = 0.18`], ['Bound with R = 1, δ = 10⁻⁷:', R`\varepsilon = \sqrt{16.1181/800} = 0.1419`], ['Compare:', R`0.18 > 0.1419 \Rightarrow \text{split on the best attribute}`], ['Two equally good attributes, gap 0.01 at n = 6,500:', R`\varepsilon = \sqrt{16.1181/13000} = 0.0352 < \tau = 0.05 \Rightarrow \text{split (tie)}`]],
     answer: 'n = 400, gap 0.18 > ε = 0.142: split. Near ties are broken once ε < τ.',
     tg: { say: 'VFDT ovvoru example-ayum ore thadava padikkum, leaves-la mattum counts vechukkum, best attribute nijamaave best nu Hoeffding bound sonna leaf-a split pannum. Munnaadi panna splits-a maatha thirumba pogaadhu.',
       steps: ['Oru leaf n = 400 examples paathirukku; gains: best 0.30, second 0.12.', 'R = 1, δ = 10⁻⁷-la bound:', 'Compare:', 'Rendu same-aa nalla attributes, n = 6,500-la gap 0.01:'],
       answer: 'n = 400, gap 0.18 > ε = 0.142: split. ε < τ aanaa near ties break aagum.' } },
   check: { q: 'In VFDT, what happens to an example after it updates the leaf counts?', opts: [['It is stored at the leaf', 'Leaf-la store aagum'], ['It is discarded: only the counts are kept', 'Thookki podapadum: counts mattum irukkum'], ['It is sent to every leaf', 'Ella leaf-kkum pogum']], ans: 1,
     why: 'VFDT reads each example once. Memory depends on the counts at the leaves, not on the number of examples.', hint: 'The stream may be millions of examples long.',
     tg: { q: 'VFDT-la, leaf counts-a update panna appuram example-ku enna aagum?', why: 'VFDT ovvoru example-ayum ore thadava padikkum. Memory leaves counts-a porutthadhu, examples ennikkai-a illa.', hint: 'Stream millions examples neelam irukkalaam.' } } },

  { k: 'Summary', t: 'Advantages and limits', b: `
    <table class="t"><tr><th>Method</th><th>Advantages</th><th>Limits</th></tr>
      <tr><td><b>Incremental idea (all)</b></td><td>Learns while data arrives; cost per example small and constant; no need to store or re-read old data (count tables).</td><td>Every node needs a count table: memory grows with attributes × values × classes × nodes.</td></tr>
      <tr><td><b>ID4</b></td><td>Very simple; counts only.</td><td>Discards subtrees; can <b>thrash</b>; may not learn some concepts ID3 learns.</td></tr>
      <tr><td><b>ID5R / ITI</b></td><td>Same tree as ID3 after every example; nothing thrown away; ITI handles numeric and missing values and pruning.</td><td>Stores examples at leaves; restructuring can be expensive when the best test changes often.</td></tr>
      <tr><td><b>VFDT</b></td><td>Reads each example once; memory independent of n; splits come with a probability guarantee (1 − δ).</td><td>Needs many examples before the first split (hundreds or thousands); never revises a split, so it does not follow <b>concept drift</b> (CVFDT, Hulten et al. 2001, adds sliding windows and alternate subtrees).</td></tr></table>
    <div class="remember"><b>Exam line:</b> ID4 = replace and discard; ID5R/ITI = restructure by pull-up (tree equals ID3); VFDT = split when ΔG &gt; ε (Hoeffding bound).</div>`,
   tb: `
    <table class="t"><tr><th>Method</th><th>Advantages</th><th>Limits</th></tr>
      <tr><td><b>Incremental idea (ellam)</b></td><td>Data varum bodhe kathukkum; ovvoru example-kkum selavu chinnadhu, maaradhu; pazhaya data store panna, thirumba padikka venaam (count tables).</td><td>Ovvoru node-kkum count table venum: memory attributes × values × classes × nodes-oda valarum.</td></tr>
      <tr><td><b>ID4</b></td><td>Romba simple; counts mattum.</td><td>Subtrees-a thookki podum; <b>thrash</b> aagalaam; ID3 kathukkura sila concepts-a kathukkaama pogalaam.</td></tr>
      <tr><td><b>ID5R / ITI</b></td><td>Ovvoru example-kkum appuram ID3-oda adhe tree; edhuvum thookki podaadhu; ITI numeric, missing values, pruning handle pannum.</td><td>Leaves-la examples store pannum; best test adikkadi maarina restructuring selavu adhigam.</td></tr>
      <tr><td><b>VFDT</b></td><td>Ovvoru example-um ore thadava; memory n-a porutthadhu illa; splits-ku probability guarantee (1 − δ).</td><td>First split-ku munnaadi niraiya examples venum (nooru, aayiram); split-a eppovum maathaadhu, so <b>concept drift</b>-a follow pannaadhu (CVFDT, Hulten et al. 2001, sliding windows, alternate subtrees serkkum).</td></tr></table>
    <div class="remember"><b>Exam line:</b> ID4 = replace and discard; ID5R/ITI = pull-up-aal restructure (tree = ID3); VFDT = ΔG &gt; ε aanaa split (Hoeffding bound).</div>`,
   help: { say: 'All incremental trees save time by keeping counts. ID4 is simple but wasteful, ID5R/ITI are exact but store more, VFDT is fast and cheap but needs many examples and never revises.',
     words: [['Concept drift', L2s('the rule that links attributes to the class changes over time (new fraud tricks)', 'attributes-a class-oda inaikkura rule kaalathoda maarudhu (pudhu fraud tricks)')], ['CVFDT', L2s('Concept-adapting VFDT: grows alternate subtrees and swaps them in when the data changes', 'Concept-adapting VFDT: alternate subtrees valarthu, data maarina avangala maathum')]],
     steps: [['Memory of one count table: attributes × values × classes cells.', R`4 \text{ attributes},\ \le 3 \text{ values},\ 2 \text{ classes}: (3+3+2+2)\times 2 = 20 \text{ cells}`], ['ID4 cost of a change: lose all counts below the node.', R`\text{after step 7: 7 examples lost}`], ['VFDT: first split needs, for gap 0.1 (δ = 10⁻⁷):', R`n^* = 806 \text{ examples}`]],
     answer: 'Choose ID5R/ITI when you need the exact ID3 tree on a moderate stream, VFDT for huge fast streams, and remember that ID4 can thrash.',
     tg: { say: 'Ella incremental trees-um counts vechu time michcham pannum. ID4 simple aana waste; ID5R/ITI exact aana adhiga store; VFDT fast, cheap aana niraiya examples venum, thirumba maathaadhu.',
       steps: ['Oru count table memory: attributes × values × classes cells.', 'ID4 maattram selavu: node-ku keezha ella counts-um poyidum.', 'VFDT: 0.1 gap-ku (δ = 10⁻⁷) first split-ku:'],
       answer: 'Moderate stream-la exact ID3 tree venum-na ID5R/ITI, periya fast streams-ku VFDT; ID4 thrash aagum nu nyaabagam vechukkonga.' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write / think</th><th>What happens</th><th>Fix</th></tr>
      <tr><td><code>math.log2(1 / delta)</code> in the Hoeffding bound</td><td>ε too big (uses log₂ instead of ln): 0.341 instead of 0.284 at n = 100.</td><td><code>math.log(1 / delta)</code> (natural log). Entropy uses log₂, Hoeffding uses ln.</td></tr>
      <tr><td><code>math.log(delta)</code></td><td>ln δ is negative → <b>ValueError: math domain error</b> in sqrt.</td><td><code>math.log(1 / delta)</code></td></tr>
      <tr><td>Forgetting R²</td><td>Wrong ε when R ≠ 1 (3 classes: R = 1.585).</td><td><code>R * R * math.log(1 / delta)</code></td></tr>
      <tr><td>Compare the <b>best gain</b> with ε</td><td>Splits too early: the question is whether the best is better than the <b>second best</b>.</td><td><code>if g1 - g2 &gt; eps:</code></td></tr>
      <tr><td><code>int(...)</code> for the examples needed</td><td>805 instead of 806: one too few.</td><td><code>math.ceil(...)</code></td></tr>
      <tr><td><code>counts = {}</code> inside the loop</td><td>The table forgets every earlier example: gains of 1 example only.</td><td>Create the table <b>once</b>, before the loop.</td></tr>
      <tr><td>"Order changes the final root"</td><td>Wrong: only the path changes. Final counts are order-free.</td><td>Same counts → same gains.</td></tr></table>`,
   tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu / ninaikkuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
      <tr><td>Hoeffding bound-la <code>math.log2(1 / delta)</code></td><td>ε romba periyadhu (ln-ku badhila log₂): n = 100-la 0.284-ku badhila 0.341.</td><td><code>math.log(1 / delta)</code> (natural log). Entropy log₂, Hoeffding ln.</td></tr>
      <tr><td><code>math.log(delta)</code></td><td>ln δ negative → sqrt-la <b>ValueError: math domain error</b>.</td><td><code>math.log(1 / delta)</code></td></tr>
      <tr><td>R² marandhuttaa</td><td>R ≠ 1-na ε thappu (3 classes: R = 1.585).</td><td><code>R * R * math.log(1 / delta)</code></td></tr>
      <tr><td><b>Best gain</b>-a ε-oda compare</td><td>Seekiram split aagum: best <b>second best</b>-a vida nalladhaa nu dhaan kelvi.</td><td><code>if g1 - g2 &gt; eps:</code></td></tr>
      <tr><td>Venum examples-ku <code>int(...)</code></td><td>806-ku badhila 805: onnu kammi.</td><td><code>math.ceil(...)</code></td></tr>
      <tr><td>Loop-kkulla <code>counts = {}</code></td><td>Table munnaadi vandha ella examples-ayum marandhidum: oru example gains mattum.</td><td>Table-a loop-ku munnaadi <b>ore thadava</b> create pannunga.</td></tr>
      <tr><td>"Order final root-a maathum"</td><td>Thappu: path mattum maarum. Final counts order-a porutthadhu illa.</td><td>Same counts → same gains.</td></tr></table>`,
   help: { say: 'Use ln (not log₂) inside the Hoeffding bound, use 1/δ, square R, compare the gap between the best two gains, round the example count up, and create the count table once.',
     steps: [['log₂ by mistake, n = 100:', R`\sqrt{\log_2(10^7)/200} = \sqrt{23.253/200} = 0.3410`], ['Correct (ln):', R`\sqrt{16.1181/200} = 0.2839`], ['int instead of ceil for ΔG = 0.1:', R`\text{int}(805.9) = 805 \ (\text{wrong}),\quad \lceil 805.9 \rceil = 806`], ['Best gain vs gap (best 0.30, second 0.28, ε = 0.14):', R`0.30 > 0.14 \text{ but } \Delta G = 0.02 < 0.14 \Rightarrow \text{wait}`]],
     answer: 'ln(1/δ), R², the gap g1 − g2, ceil, and one count table created before the loop.',
     tg: { say: 'Hoeffding bound-kkulla ln (log₂ illa), 1/δ, R², best rendu gains naduvula gap, examples count-a round up, count table-a ore thadava create.',
       steps: ['Thappaa log₂, n = 100:', 'Correct (ln):', 'ΔG = 0.1-ku ceil-ku badhila int:', 'Best gain vs gap (best 0.30, second 0.28, ε = 0.14):'],
       answer: 'ln(1/δ), R², gap g1 − g2, ceil, loop-ku munnaadi ore count table.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace one update: add D1, then recompute every gain', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('Four days (D5, D10, D4, D6) are already in the counts. Now D1 = (Sunny, Hot, High, Weak, No) arrives. <b>Left:</b> the code, the lit line runs now. <b>Top:</b> the count table and what the line means in maths. <b>Right:</b> every variable. Press <b>Play</b> or <b>Next step</b>.', 'Naalu days (D5, D10, D4, D6) already counts-la irukku. Ippo D1 = (Sunny, Hot, High, Weak, No) varudhu. <b>Left:</b> code, light aana line ippo run aagudhu. <b>Mela:</b> count table, andha line maths-la enna. <b>Right:</b> ovvoru variable-um. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
   help: { say: 'add_example changes one cell per attribute and one class count. gains then recomputes every gain from the counts, and max picks the best test. Here the best changes from Wind to Temp.',
     symbols: [['<code>cls</code>', L2s('class counts [Yes, No] at the root', 'root-la class counts [Yes, No]'), '[3, 1] → [3, 2]'], ['<code>counts</code>', L2s('count table: attribute → value → [Yes, No]', 'count table: attribute → value → [Yes, No]'), "counts['Temp']['Hot'] = [0, 1]"], ['<code>after</code>', L2s('weighted entropy after splitting on a', 'a-vaal split panna appuram weighted entropy'), 'Temp: 0.4'], ['<code>g</code>', L2s('dictionary attribute → gain', 'dictionary attribute → gain'), "g['Temp'] = 0.5710"]],
     steps: [['cls[1] += 1', R`[3,1] \to [3,2]`], ['Outlook: new value Sunny gets [0, 1]', R`n_{\text{Sunny,No}} = 1`], ['Temp: new value Hot gets [0, 1]; Humidity High [1,0] → [1,1]; Wind Weak [3,0] → [3,1]', R`\text{one cell each}`], ['gains: n = 5, H([3,2]) = 0.9710', R`n = 5`], ['Temp: after = 2/5·1 + 2/5·0 + 1/5·0', R`0.4 \Rightarrow g = 0.5710`], ['Outlook and Wind: after = 4/5 · 0.8113', R`0.6490 \Rightarrow g = 0.3219`], ['Humidity: after = 3/5 · 0.9183 + 2/5 · 1', R`0.9510 \Rightarrow g = 0.0200`], ['best = max(g, key=g.get)', R`\text{Temp}`]],
     answer: 'After D1: gains Outlook 0.3219, Temp 0.5710, Humidity 0.0200, Wind 0.3219; best = Temp.',
     tg: { say: 'add_example ovvoru attribute-layum oru cell-um oru class count-um maathum. Appuram gains counts-la irundhu ella gain-um thirumba kandupidikkum, max best test-a edukkum. Inga best Wind-la irundhu Temp-ku maarudhu.',
       steps: ['cls[1] += 1', 'Outlook: pudhu value Sunny-ku [0, 1]', 'Temp: pudhu value Hot-ku [0, 1]; Humidity High [1,0] → [1,1]; Wind Weak [3,0] → [3,1]', 'gains: n = 5, H([3,2]) = 0.9710', 'Temp: after = 2/5·1 + 2/5·0 + 1/5·0', 'Outlook, Wind: after = 4/5 · 0.8113', 'Humidity: after = 3/5 · 0.9183 + 2/5 · 1', 'best = max(g, key=g.get)'],
       answer: 'D1-ku appuram: gains Outlook 0.3219, Temp 0.5710, Humidity 0.0200, Wind 0.3219; best = Temp.' } } },
 ],

 mathlab: [
  { t: 'Stream simulator (Play Tennis)', tag: 'Count table',
    intro: { word: 'Incremental gains', plain: 'The days arrive one by one. After each day the count table gets +1 in a few cells and all gains are recomputed. The attribute with the largest gain is the test the root should use now.',
      maths: `${T(R`\text{Gain}_t(A) = H(S_t) - \sum_v \frac{n_{v}}{n_t} H(S_{t,v})`)} after ${T('t')} examples. The root test is ${T(R`A^*_t = \arg\max_A \text{Gain}_t(A)`)}; it can change when ${T('t')} grows.`,
      ml: 'ID4 and ID5R do exactly this at every node. A small gap between the best two gains means the choice may flip again (thrashing).',
      eg: 'Arrival order: Wind at step 4, Temp at step 5, Outlook from step 7 on. Final: Outlook 0.2467.',
      tg: { plain: 'Days oru oru-aa varudhu. Ovvoru day-kkum appuram count table-la sila cells-la +1 aagum, ella gains-um thirumba kandupidikkapadum. Periya gain attribute = root ippo use panna vendiya test.',
        maths: `${T('t')} examples-ku appuram ${T(R`\text{Gain}_t(A)`)}. Root test ${T(R`A^*_t = \arg\max_A \text{Gain}_t(A)`)}; ${T('t')} valara valara adhu maaralaam.`,
        ml: 'ID4, ID5R ovvoru node-layum idhe dhaan pannum. Best rendu gains naduvula gap chinnadhaa irundhaa choice thirumba flip aagalaam (thrashing).',
        eg: 'Arrival order: step 4-la Wind, step 5-la Temp, step 7-la irundhu Outlook. Final: Outlook 0.2467.' } },
    say: 'Choose an order, then move the slider <b>examples seen</b>. The graph shows every gain so far (the coloured background is the zone of the root choice: how safe it is from flipping). The count table, the verdict and the impact table follow the slider. Then take the tour.',
    say_tg: 'Oru order choose panni <b>examples seen</b> slider-a nagatthunga. Graph ippo varaikkum ella gains-um kaattum (background colour = root choice-oda zone: flip aagaama evlo safe). Count table, verdict, impact table slider-a follow pannum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="chips"><button data-o="arr">${L2('Arrival order (D5, D10, …)', 'Arrival order (D5, D10, …)')}</button><button data-o="tab">${L2('Table order (D1, D2, …)', 'Table order (D1, D2, …)')}</button></div>
        <div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('gap ≥ 0.1: root choice stable', 'gap ≥ 0.1: root choice stable')}</span><span class="z-mid">⚠ ${L2('gap 0.03–0.1: careful, may flip', 'gap 0.03–0.1: care-aa, flip aagalaam')}</span><span class="z-bad">❌ ${L2('gap &lt; 0.03 or pure: not safe / no test', 'gap &lt; 0.03 illa pure: safe illa / test illa')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Every step (impact table)', 'Ovvoru step-um (impact table)')}</div><div class="imp"></div>`;
      let S = SA, k = 7;
      const zone = s => !s || !s.best ? 'bad' : s.margin >= 0.1 ? 'ok' : s.margin >= 0.03 ? 'mid' : 'bad';
      const zc = { ok: '#0f766e', mid: '#d97706', bad: '#c9403a' };
      const opts = (S, k, extra) => {
        const segs = [], points = [];
        NAMES.forEach(a => { for (let i = 1; i < k; i++) segs.push({ x1: i, y1: S[i - 1].g[a], x2: i + 1, y2: S[i].g[a], color: ACOL[a], width: 2.5 }); if (k > 0) points.push({ x: k, y: S[k - 1].g[a], color: ACOL[a], r: 5, label: S[k - 1].best === a ? a + ' ★' : '' }); });
        const bands = S.slice(0, Math.max(k, 0)).map(s => ({ x1: s.n - 0.5, x2: s.n + 0.5, color: zc[zone(s)] }));
        return Object.assign({ segs, points, bands, vlines: k ? [{ x: k, label: 'step ' + k }] : [] }, extra || {});
      };
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 14.5], y: [0, 1.05], xlabel: 'examples seen (step)', ylabel: 'gain at the root', fns: NAMES.map(a => ({ f: () => NaN, color: ACOL[a], label: a })) });
      const go = () => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', (b.dataset.o === 'arr') === (S === SA)));
        pl.draw(opts(S, k));
        const s = S[k - 1];
        const z = zone(s);
        el.querySelector('.zv').innerHTML = !s ? `<div class="zverdict z-bad">${L2('❌ No examples yet: the tree is empty.', '❌ Innum examples illa: tree empty.')}</div>`
          : !s.best ? `<div class="zverdict z-bad">${L2('❌ The node is <b>pure</b> (all one class): no test is needed yet, the tree is a single leaf.', '❌ Node <b>pure</b> (ellam ore class): innum test venaam, tree oru leaf dhaan.')}</div>`
          : z === 'ok' ? `<div class="zverdict z-ok">${L2(`✅ <b>${s.best}</b> leads by ${f3(s.margin)}: the root choice is fairly <b>stable</b>.`, `✅ <b>${s.best}</b> ${f3(s.margin)} munnaadi irukku: root choice konjam <b>stable</b>.`)}</div>`
          : z === 'mid' ? `<div class="zverdict z-mid">${L2(`⚠ <b>${s.best}</b> leads by only ${f3(s.margin)}: a few more examples could <b>flip</b> the test (ID4 would thrash).`, `⚠ <b>${s.best}</b> ${f3(s.margin)} mattum munnaadi: innum sila examples test-a <b>flip</b> pannalaam (ID4 thrash aagum).`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ Gap ${f3(s.margin)}: almost a tie, <b>not safe</b> to trust the choice.`, `❌ Gap ${f3(s.margin)}: kittatthatta tie, choice-a nambuvadhu <b>safe illa</b>.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = !s ? '' : `<div class="mlbig">${L2('Step', 'Step')} ${k}: D${s.d} (${s.row[4]})</div>${countHtml(s, s.row)}${tex(`H(S) = H([${s.cls.join(',')}]) = ${f4(s.h)}`)}${s.best ? tex(`\\text{Gain}(\\text{${s.best}}) = ${f4(s.h)} - ${f4(s.h - s.g[s.best])} = ${f4(s.g[s.best])}`) : ''}${s.changed ? `<p><b style="color:var(--red)">${L2('The best test CHANGED at this step.', 'Indha step-la best test MAARICHU.')}</b></p>` : ''}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>step</th><th>day</th><th>[Y, N]</th>${NAMES.map(a => `<th>${a}</th>`).join('')}<th>best</th><th>zone</th></tr>${S.map(r => `<tr class="${r.n === k ? 'cur' : ''}"><td>${r.n}</td><td>D${r.d}</td><td>${r.cls.join(', ')}</td>${NAMES.map(a => `<td>${f3(r.g[a])}</td>`).join('')}<td>${r.best || '—'}${r.changed ? ' ⟵' : ''}</td><td>${zone(r) === 'ok' ? '✅' : zone(r) === 'mid' ? '⚠' : '❌'}</td></tr>`).join('')}</table>`;
      };
      const sl = MK.slider(el.querySelector('.sl'), { label: 'examples seen', min: 0, max: 14, step: 1, value: k, fmt: v => String(v), onInput: v => { k = v; go(); } });
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { S = b.dataset.o === 'arr' ? SA : ST; go(); });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Pure start.</b> D5, D10, D4 are all Yes: H = 0, every gain is 0, the tree is the leaf "Yes".', '<b>1 · Pure aarambam.</b> D5, D10, D4 moonum Yes: H = 0, ella gain-um 0, tree = leaf "Yes".'), tex: R`[3, 0] \Rightarrow H = 0`, draw: opts(SA, 3) },
        { t: L2('<b>2 · D6 (No) arrives.</b> Wind splits the 4 days into pure groups: gain = H = 0.8113. First test: Wind.', '<b>2 · D6 (No) varudhu.</b> Wind 4 days-a pure groups-aa pirikkudhu: gain = H = 0.8113. First test: Wind.'), tex: R`\text{Gain(Wind)} = 0.8113 - 0 = 0.8113`, draw: opts(SA, 4) },
        { t: L2('<b>3 · D1 arrives: the test changes.</b> Temp jumps to 0.5710, Wind falls to 0.3219. ID4 throws away the Wind subtree; ID5R pulls Temp up.', '<b>3 · D1 varudhu: test maarudhu.</b> Temp 0.5710-ku yerudhu, Wind 0.3219-ku irangudhu. ID4 Wind subtree-a thookki podum; ID5R Temp-a mela izhukkum.'), tex: R`0.5710 > 0.3219 \Rightarrow \text{Temp}`, draw: opts(SA, 5) },
        { t: L2('<b>4 · D3 arrives: changes again.</b> Outlook 0.3995 beats Temp 0.2917.', '<b>4 · D3 varudhu: thirumba maarudhu.</b> Outlook 0.3995 Temp 0.2917-a jeyikkudhu.'), tex: R`0.8631 - \tfrac47(0.8113) = 0.3995`, draw: opts(SA, 7) },
        { t: L2('<b>5 · The end equals ID3.</b> After 14 days: Outlook 0.2467 &gt; Humidity 0.1518 &gt; Wind 0.0481 &gt; Temp 0.0292.', '<b>5 · Mudivu = ID3.</b> 14 days-ku appuram: Outlook 0.2467 &gt; Humidity 0.1518 &gt; Wind 0.0481 &gt; Temp 0.0292.'), tex: R`\text{Gain}_{14}(\text{Outlook}) = 0.9403 - 0.6935 = 0.2467`, draw: opts(SA, 14) },
        { t: L2('<b>6 · Another order, same end.</b> In table order Outlook leads from step 3 and never changes. The path depends on the order; the final counts do not.', '<b>6 · Vera order, adhe mudivu.</b> Table order-la step 3-la irundhe Outlook munnaadi, maaradhe illa. Path order-a porutthadhu; final counts illa.'), tex: R`\text{same final counts} \Rightarrow \text{same gains}`, draw: opts(ST, 14) },
      ], { title: L2('How the root choice moves as the days arrive', 'Days varum bodhu root choice epdi nagarudhu'), onEnd: go });
    } },

  { t: 'Hoeffding bound explorer', tag: 'VFDT',
    intro: { word: 'Hoeffding bound ε', plain: 'How far the gains measured on n examples can be from the true gains. It shrinks as n grows. A streaming tree may split only when the best attribute leads the second by more than ε.',
      maths: `${T(R`\varepsilon = \sqrt{\frac{R^2\ln(1/\delta)}{2n}}`)}, falls like ${T(R`1/\sqrt n`)}. Split when ${T(R`\Delta G > \varepsilon`)}, i.e. ${T(R`n > n^* = \frac{R^2\ln(1/\delta)}{2\Delta G^2}`)}.`,
      ml: 'VFDT (Hoeffding tree) checks this at every leaf every n_min examples. δ is the risk of a wrong split; R = log₂ c for information gain.',
      eg: 'R = 1, δ = 10⁻⁷, ΔG = 0.1: n* = 806.',
      tg: { plain: 'n examples-la measure panna gains, unmaiyaana gains-la irundhu evlo dhooram irukkalaam. n valara valara korayum. Best attribute second-a ε-ku mela munnaadi irundhaa mattum streaming tree split pannalaam.',
        maths: `${T(R`\varepsilon = \sqrt{\frac{R^2\ln(1/\delta)}{2n}}`)}, ${T(R`1/\sqrt n`)} maadhiri korayum. ${T(R`\Delta G > \varepsilon`)} aanaa split, adhaavadhu ${T(R`n > n^*`)}.`,
        ml: 'VFDT (Hoeffding tree) ovvoru leaf-layum ovvoru n_min examples-kkum idha check pannum. δ = thappaana split risk; information gain-ku R = log₂ c.',
        eg: 'R = 1, δ = 10⁻⁷, ΔG = 0.1: n* = 806.' } },
    say: 'Set the observed gap <b>ΔG</b>, the risk <b>δ</b>, the number of classes (R = log₂ c) and <b>n</b>. The curve is ε(n); the orange line is the gap. Left of n* you must <b>wait</b> (red), just after it the split is allowed but only just (orange), far right it is safe (green). Take the tour for the derivation of n*.',
    say_tg: 'Paatha gap <b>ΔG</b>, risk <b>δ</b>, classes ennikkai (R = log₂ c), <b>n</b> set pannunga. Curve = ε(n); orange line = gap. n*-ku left-la <b>wait</b> (red), adhukku konjam appuram split allowed aana just-aa (orange), romba right-la safe (green). n* derivation-ku tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('n ≥ 2n*: safe to split', 'n ≥ 2n*: split panna safe')}</span><span class="z-mid">⚠ ${L2('n* ≤ n &lt; 2n*: split allowed, only just', 'n* ≤ n &lt; 2n*: split allowed, just-aa')}</span><span class="z-bad">❌ ${L2('n &lt; n*: not safe, wait', 'n &lt; n*: safe illa, wait')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('ε for some n (impact table)', 'Sila n-ku ε (impact table)')}</div><div class="imp"></div>`;
      let n = 300, gap = 0.1, de = 7, c = 2;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 4000], y: [0, 0.6], xlabel: 'n = examples seen at the leaf', ylabel: 'Hoeffding bound ε' });
      const opts = (n, gap, de, c, extra) => {
        const R = Math.log2(c), d = Math.pow(10, -de), ns = R * R * Math.log(1 / d) / (2 * gap * gap), nst = Math.ceil(ns);
        return Object.assign({ fns: [{ f: x => x > 0 ? hoeff(R, d, x) : NaN, color: '#2e44b8', width: 3.5 }], hlines: [{ y: gap, label: 'ΔG = ' + gap }],
          bands: [{ x1: 0, x2: nst, color: '#c9403a', label: '❌ wait' }, { x1: nst, x2: 2 * nst, color: '#d97706', label: '⚠' }, { x1: 2 * nst, x2: 1e9, color: '#0f766e', label: '✅ split' }],
          points: [{ x: n, y: hoeff(R, d, n), label: 'ε = ' + f3(hoeff(R, d, n)) }], vlines: [{ x: nst, label: 'n* = ' + nst }] }, extra || {});
      };
      const go = () => {
        const R = Math.log2(c), d = Math.pow(10, -de), e = hoeff(R, d, n), nst = nNeed(R, d, gap), L = Math.log(1 / d);
        pl.draw(opts(n, gap, de, c));
        el.querySelector('.zv').innerHTML = n < nst ? `<div class="zverdict z-bad">${L2(`❌ <b>Wait.</b> ε = ${f3(e)} ≥ ΔG = ${gap}: the lead of the best attribute could be luck. Need n ≥ ${nst}.`, `❌ <b>Wait.</b> ε = ${f3(e)} ≥ ΔG = ${gap}: best attribute-oda munnilai luck-aa irukkalaam. n ≥ ${nst} venum.`)}</div>`
          : n < 2 * nst ? `<div class="zverdict z-mid">${L2(`⚠ <b>Split allowed, only just:</b> ε = ${f3(e)} &lt; ${gap}. The guarantee holds with probability 1 − δ, but with little room.`, `⚠ <b>Split allowed, just-aa:</b> ε = ${f3(e)} &lt; ${gap}. 1 − δ probability guarantee irukku, aana konjam dhaan idam.`)}</div>`
          : `<div class="zverdict z-ok">${L2(`✅ <b>Safe to split:</b> ε = ${f3(e)} is well below the gap ${gap}.`, `✅ <b>Split panna safe:</b> ε = ${f3(e)} gap ${gap}-a vida nalla keezha.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">ε = ${f4(e)}</div>${tex(`R = \\log_2 ${c} = ${f4(R)},\\quad \\ln(1/\\delta) = \\ln(10^{${de}}) = ${f4(L)}`)}${tex(`\\varepsilon = \\sqrt{\\frac{${f4(R * R)} \\times ${f4(L)}}{2 \\times ${n}}} = \\sqrt{${(R * R * L / (2 * n)).toFixed(5)}} = ${f4(e)}`)}${tex(`n^* = \\Big\\lceil \\frac{${f4(R * R * L)}}{2 \\times ${gap}^2} \\Big\\rceil = \\lceil ${(R * R * L / (2 * gap * gap)).toFixed(1)} \\rceil = ${nst}`)}`;
        const NS = [14, 100, 200, 500, 806, 1000, 2000, 3224, 4000];
        const near = NS.reduce((b, x) => Math.abs(x - n) < Math.abs(b - n) ? x : b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>n</th><th>ε</th><th>ε &lt; ΔG = ${gap}?</th><th>${L2('verdict', 'verdict')}</th></tr>${NS.map(x => { const ee = hoeff(R, d, x); return `<tr class="${x === near ? 'cur' : ''}"><td>${x}</td><td>${f4(ee)}</td><td>${ee < gap ? 'yes' : 'no'}</td><td>${x < nst ? '❌ wait' : x < 2 * nst ? '⚠ just' : '✅ split'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'n (examples)', min: 10, max: 4000, step: 2, value: n, fmt: v => String(v), onInput: v => { n = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'ΔG (gap)', min: 0.05, max: 0.5, step: 0.005, value: gap, onInput: v => { gap = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'δ = 10^−k, k', min: 1, max: 9, step: 1, value: de, fmt: v => '10^-' + v, onInput: v => { de = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'classes c (R = log₂ c)', min: 2, max: 4, step: 1, value: c, fmt: v => String(v), onInput: v => { c = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · ε falls like 1/√n.</b> R = 1, δ = 10⁻⁷: n = 100 gives 0.284; 4 times more examples (400) halves it to 0.142.', '<b>1 · ε 1/√n maadhiri korayum.</b> R = 1, δ = 10⁻⁷: n = 100 → 0.284; 4 madangu examples (400) → paadhi, 0.142.'), tex: R`\varepsilon(100) = \sqrt{16.118/200} = 0.284,\quad \varepsilon(400) = 0.142`, draw: opts(100, 0.1, 7, 2, { points: [{ x: 100, y: 0.2839, label: '0.284' }, { x: 400, y: 0.1419, label: '0.142' }] }) },
        { t: L2('<b>2 · The rule.</b> Split when the observed gap is above the curve: ΔG &gt; ε(n).', '<b>2 · Rule.</b> Paatha gap curve-ku mela irundhaa split: ΔG &gt; ε(n).'), tex: R`\Delta G > \sqrt{\frac{R^2\ln(1/\delta)}{2n}}`, draw: opts(806, 0.1, 7, 2) },
        { t: L2('<b>3 · Square and solve for n.</b> Both sides are positive, so squaring keeps the inequality.', '<b>3 · Square panni n-ku solve.</b> Rendu pakkamum positive, so square panna inequality maaradhu.'), tex: R`\Delta G^2 > \frac{R^2\ln(1/\delta)}{2n} \iff n > \frac{R^2\ln(1/\delta)}{2\Delta G^2}`, draw: opts(806, 0.1, 7, 2) },
        { t: L2('<b>4 · Numbers.</b> ΔG = 0.1: 16.118 / 0.02 = 805.9, round up → 806.', '<b>4 · Numbers.</b> ΔG = 0.1: 16.118 / 0.02 = 805.9, round up → 806.'), tex: R`n^* = \lceil 805.9 \rceil = 806`, draw: opts(806, 0.1, 7, 2, { points: [{ x: 806, y: 0.1, label: 'n* = 806' }] }) },
        { t: L2('<b>5 · Half the gap → 4 × the examples.</b> ΔG = 0.05 needs 3,224.', '<b>5 · Gap paadhi → 4 × examples.</b> ΔG = 0.05-ku 3,224 venum.'), tex: R`n^* \propto \frac{1}{\Delta G^2}:\quad \lceil 16.118/0.005 \rceil = 3224`, draw: opts(3224, 0.05, 7, 2) },
        { t: L2('<b>6 · More classes → bigger R → wait longer.</b> c = 3: R = 1.585, R² = 2.512, so n* grows 2.5 times.', '<b>6 · Classes adhigam → R periyadhu → adhiga wait.</b> c = 3: R = 1.585, R² = 2.512, so n* 2.5 madangu.'), tex: R`c = 3,\ \Delta G = 0.1:\ n^* = \lceil 2.512 \times 805.9 \rceil = 2025`, draw: opts(2025, 0.1, 7, 3) },
      ], { title: L2('How n* is derived on this graph', 'Indha graph-la n* epdi derive aagudhu'), onEnd: go });
    } },

  { t: 'Rebuild vs update: cost graph', tag: 'Cost',
    intro: { word: 'Cumulative cost', plain: 'Total work after n examples. Rebuilding re-reads every old example each time; updating touches each example once.',
      maths: `${T(R`C_{\text{rebuild}}(n) = A\frac{n(n+1)}{2}`)} (a parabola), ${T(R`C_{\text{update}}(n) = A\,n`)} (a straight line). Ratio ${T(R`\frac{n+1}{2}`)}.`,
      ml: 'This is why streams need incremental learners: the batch cost explodes, the incremental cost per example stays constant.',
      eg: 'A = 4, n = 1000: 2,002,000 vs 4,000.',
      tg: { plain: 'n examples-ku appuram mottha velai. Rebuild ovvoru thadavaiyum ella pazhaya examples-ayum thirumba padikkum; update ovvoru example-ayum ore thadava thodum.',
        maths: `${T(R`C_{\text{rebuild}}(n) = A\frac{n(n+1)}{2}`)} (parabola), ${T(R`C_{\text{update}}(n) = A\,n`)} (straight line). Ratio ${T(R`\frac{n+1}{2}`)}.`,
        ml: 'Adhanaala dhaan streams-ku incremental learners venum: batch selavu vedikkum, incremental selavu ovvoru example-kkum maaraadhu.',
        eg: 'A = 4, n = 1000: 2,002,000 vs 4,000.' } },
    say: 'Move <b>n</b> (examples so far) and <b>A</b> (attributes). The red curve is rebuilding after every example, the green line is updating counts. The zone says how much extra work rebuilding costs. Take the tour to see where n(n + 1)/2 comes from.',
    say_tg: '<b>n</b> (ippo varaikkum examples), <b>A</b> (attributes) nagatthunga. Red curve = ovvoru example-kkum rebuild, green line = counts update. Rebuild evlo extra velai nu zone sollum. n(n + 1)/2 enga irundhu varudhu nu paakka tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('ratio &lt; 5: rebuilding is acceptable', 'ratio &lt; 5: rebuild paravaala')}</span><span class="z-mid">⚠ ${L2('5–50: rebuilding is wasteful', '5–50: rebuild waste')}</span><span class="z-bad">❌ ${L2('&gt; 50: rebuilding is not practical', '&gt; 50: rebuild practical illa')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Costs for some n (impact table)', 'Sila n-ku selavu (impact table)')}</div><div class="imp"></div>`;
      let n = 100, A = 4;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 200], y: [0, 100], xlabel: 'n = examples so far', ylabel: 'total count updates (thousands)' });
      const opts = (n, A, extra) => Object.assign({ y: [0, Math.max(1, A * 200 * 201 / 2 / 1000 * 1.05)],
        fns: [{ f: x => A * x * (x + 1) / 2 / 1000, color: '#c9403a', width: 3.5, label: 'rebuild' }, { f: x => A * x / 1000, color: '#0f766e', width: 3.5, label: 'update' }],
        bands: [{ x1: 0, x2: 9, color: '#0f766e' }, { x1: 9, x2: 99, color: '#d97706' }, { x1: 99, x2: 200, color: '#c9403a' }],
        points: [{ x: n, y: A * n * (n + 1) / 2 / 1000, color: '#c9403a', label: (A * n * (n + 1) / 2).toLocaleString('en-IN') }, { x: n, y: A * n / 1000, color: '#0f766e', label: String(A * n) }], vlines: [{ x: n }] }, extra || {});
      const go = () => {
        const rb = A * n * (n + 1) / 2, up = A * n, r = (n + 1) / 2;
        pl.draw(opts(n, A));
        el.querySelector('.zv').innerHTML = r < 5 ? `<div class="zverdict z-ok">${L2(`✅ Ratio ${r}: with so few examples rebuilding is still fine.`, `✅ Ratio ${r}: ivlo kammi examples-ku rebuild paravaala.`)}</div>` : r <= 50 ? `<div class="zverdict z-mid">${L2(`⚠ Ratio ${r}: rebuilding already costs ${r} times more.`, `⚠ Ratio ${r}: rebuild already ${r} madangu adhigam.`)}</div>` : `<div class="zverdict z-bad">${L2(`❌ Ratio ${r}: rebuilding after every example is <b>not practical</b>; use incremental updates.`, `❌ Ratio ${r}: ovvoru example-kkum rebuild <b>practical illa</b>; incremental update use pannunga.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `${tex(`C_{\\text{rebuild}} = ${A} \\times \\frac{${n} \\times ${n + 1}}{2} = ${rb}`)}${tex(`C_{\\text{update}} = ${A} \\times ${n} = ${up}`)}${tex(`\\frac{C_{\\text{rebuild}}}{C_{\\text{update}}} = \\frac{${n + 1}}{2} = ${r}`)}`;
        const NS = [5, 14, 100, 1000, 10000, 1000000];
        const near = NS.reduce((b, x) => Math.abs(Math.log(x) - Math.log(n)) < Math.abs(Math.log(b) - Math.log(n)) ? x : b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>n</th><th>rebuild</th><th>update</th><th>ratio</th><th>zone</th></tr>${NS.map(x => { const rr = (x + 1) / 2; return `<tr class="${x === near ? 'cur' : ''}"><td>${x.toLocaleString('en-IN')}</td><td>${(A * x * (x + 1) / 2).toLocaleString('en-IN')}</td><td>${(A * x).toLocaleString('en-IN')}</td><td>${rr}</td><td>${rr < 5 ? '✅' : rr <= 50 ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'n (examples)', min: 1, max: 200, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'A (attributes)', min: 1, max: 20, step: 1, value: A, fmt: v => String(v), onInput: v => { A = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Rebuild at step i costs A · i.</b> At step 50 with A = 4: 200 updates for that step alone.', '<b>1 · Step i-la rebuild selavu A · i.</b> A = 4, step 50: andha step-ku mattum 200 updates.'), tex: R`\text{cost}_i = A\,i`, draw: opts(50, 4) },
        { t: L2('<b>2 · Add all steps (Gauss).</b> 1 + 2 + … + n written forwards and backwards gives n columns of n + 1.', '<b>2 · Ella steps-ayum add (Gauss).</b> 1 + 2 + … + n-a munnaadi, pinnaadi ezhudhinaa n columns, ovvonnum n + 1.'), tex: R`1 + 2 + \cdots + n = \frac{n(n+1)}{2}`, draw: opts(100, 4) },
        { t: L2('<b>3 · A parabola vs a line.</b> n = 200, A = 4: rebuild 80,400, update 800.', '<b>3 · Parabola vs line.</b> n = 200, A = 4: rebuild 80,400, update 800.'), tex: R`4 \times \tfrac{200 \times 201}{2} = 80400,\quad 4 \times 200 = 800`, draw: opts(200, 4) },
        { t: L2('<b>4 · The ratio does not depend on A.</b> It is (n + 1)/2: 7.5 for 14 days, 500.5 for 1000 examples.', '<b>4 · Ratio A-a porutthadhu illa.</b> Adhu (n + 1)/2: 14 days-ku 7.5, 1000 examples-ku 500.5.'), tex: R`\frac{A\,n(n+1)/2}{A\,n} = \frac{n+1}{2}`, draw: opts(14, 4) },
      ], { title: L2('Where the rebuild cost comes from', 'Rebuild selavu enga irundhu varudhu'), onEnd: go });
    } },

  { t: 'Count-table calculator: add one example', tag: 'Exam working',
    intro: { word: 'One incremental step, by hand', plain: 'Type the count table of one attribute at a node, and the new example (its value and class). See the table before and after the +1, and the gain before and after, with every exam step.',
      maths: '(1) add 1 to the cell (value, class) and to the class count → (2) H(parent) → (3) H of each value group → (4) weighted sum → (5) gain = H(parent) − weighted sum.',
      ml: 'This is the work ID4, ID5R, ITI and VFDT do for every attribute at every node on the path of a new example.',
      eg: 'Wind: Weak [3, 0], Strong [0, 1]; new example Weak, No → gain 0.8113 → 0.3219.',
      tg: { plain: 'Oru node-la oru attribute-oda count table-ayum, pudhu example-ayum (adhoda value, class) type pannunga. +1-ku munnaadi, appuram table-um gain-um, exam steps ellam-oda paarunga.',
        maths: '(1) cell (value, class)-la-yum class count-layum 1 add → (2) H(parent) → (3) ovvoru value group H → (4) weighted sum → (5) gain = H(parent) − weighted sum.',
        ml: 'Pudhu example-oda path-la ovvoru node-layum, ovvoru attribute-kkum ID4, ID5R, ITI, VFDT pannura velai idhu dhaan.',
        eg: 'Wind: Weak [3, 0], Strong [0, 1]; pudhu example Weak, No → gain 0.8113 → 0.3219.' } },
    say: 'Type the Yes and No counts of up to 3 values (leave 0 0 for unused values), then choose the value and class of the new example. The working shows the gain before and after the update, as you would write it in the exam.',
    say_tg: '3 values varaikkum Yes, No counts type pannunga (thevai illaadha values-ku 0 0), appuram pudhu example-oda value, class choose pannunga. Update-ku munnaadi, appuram gain-a exam-la ezhudhura maadhiriye working kaattum.',
    widget(el){
      const F = [['Value 1 name', 'Weak', 'text'], ['Value 1: Yes', 3], ['Value 1: No', 0], ['Value 2 name', 'Strong', 'text'], ['Value 2: Yes', 0], ['Value 2: No', 1], ['Value 3 name', 'Other', 'text'], ['Value 3: Yes', 0], ['Value 3: No', 0]];
      el.innerHTML = `<div class="calcin">${F.map(([l, v, ty], i) => `<label>${l}<input type="${ty || 'number'}" ${ty ? '' : 'min="0" step="1"'} value="${v}" data-i="${i}"></label>`).join('')}<label>${L2('New example: value', 'Pudhu example: value')}<select data-s="v"><option value="0">1</option><option value="1">2</option><option value="2">3</option></select></label><label>${L2('New example: class', 'Pudhu example: class')}<select data-s="k"><option value="1">No</option><option value="0">Yes</option></select></label></div><div class="zv"></div><div class="mlwork"></div>`;
      const ent = c => { const t = sum(c); if (!t) return '0'; const nz = c.filter(x => x > 0); if (nz.length === 1) return `0 \\ (\\text{pure})`; return c.map(x => x ? `-${fr(x, t)}\\log_2 ${fr(x, t)}` : '').filter(Boolean).join(' ') + ` = ${f4(H(c))}`; };
      const work = (vals, title) => {
        const par = [sum(vals.map(v => v.c[0])), sum(vals.map(v => v.c[1]))], n = sum(par), gs = vals.filter(v => sum(v.c) > 0);
        if (!n) return { html: `<p>${title}: ${L2('no examples', 'examples illa')}</p>`, g: 0 };
        const after = gs.reduce((s, v) => s + sum(v.c) / n * H(v.c), 0), g = H(par) - after;
        let h = `<div class="lhead">${title}</div><ol class="mh-steps"><li><div class="mh-st">${L2('Table', 'Table')}: ${gs.map(v => `${esc2(v.name)} [${v.c.join(', ')}]`).join(' · ')}; ${L2('parent', 'parent')} [${par.join(', ')}], n = ${n}</div></li>`;
        h += `<li><div class="mh-st">${L2('Entropy of the node', 'Node entropy')}</div><div class="mh-sm">${tex(`H(S) = ${ent(par)}`)}</div></li>`;
        gs.forEach(v => { h += `<li><div class="mh-st">${esc2(v.name)}</div><div class="mh-sm">${tex(`H(S_{\\text{${esc2(v.name).replace(/[{}\\]/g, '')}}}) = ${ent(v.c)}`)}</div></li>`; });
        h += `<li><div class="mh-st">${L2('Weighted entropy after the split', 'Split-ku appuram weighted entropy')}</div><div class="mh-sm">${tex(`H(S\\mid A) = ${gs.map(v => `${fr(sum(v.c), n)}(${f4(H(v.c))})`).join(' + ')} = ${f4(after)}`)}</div></li>`;
        h += `<li><div class="mh-st">Gain</div><div class="mh-sm">${tex(`\\text{Gain} = ${f4(H(par))} - ${f4(after)} = ${f4(g)}`)}</div></li></ol>`;
        return { html: h, g };
      };
      const go = () => {
        const inp = [...el.querySelectorAll('.calcin input')].map(x => x.value);
        const vals = [0, 1, 2].map(i => ({ name: inp[3 * i] || ('v' + (i + 1)), c: [Math.max(0, Math.floor(+inp[3 * i + 1] || 0)), Math.max(0, Math.floor(+inp[3 * i + 2] || 0))] }));
        const vi = +el.querySelector('[data-s="v"]').value, ki = +el.querySelector('[data-s="k"]').value;
        const after = vals.map((v, i) => ({ name: v.name, c: i === vi ? v.c.map((x, j) => j === ki ? x + 1 : x) : v.c.slice() }));
        const A = work(vals, L2('BEFORE the new example', 'Pudhu example-ku MUNNAADI')), B = work(after, L2(`AFTER adding (${esc2(vals[vi].name)}, ${ki ? 'No' : 'Yes'})`, `(${esc2(vals[vi].name)}, ${ki ? 'No' : 'Yes'}) add panna APPURAM`));
        const d = B.g - A.g;
        el.querySelector('.zv').innerHTML = Math.abs(d) < 0.03 ? `<div class="zverdict z-ok">${L2(`✅ The gain hardly moved (${d >= 0 ? '+' : ''}${f3(d)}): this attribute's ranking is stable.`, `✅ Gain konjam kooda nagarala (${d >= 0 ? '+' : ''}${f3(d)}): indha attribute ranking stable.`)}</div>` : Math.abs(d) < 0.2 ? `<div class="zverdict z-mid">${L2(`⚠ The gain changed by ${f3(d)}: compare again with the other attributes.`, `⚠ Gain ${f3(d)} maarichu: matha attributes-oda thirumba compare pannunga.`)}</div>` : `<div class="zverdict z-bad">${L2(`❌ The gain changed a lot (${f3(d)}): with few examples one example can change the best test. Do not trust it yet.`, `❌ Gain romba maarichu (${f3(d)}): kammi examples-la oru example best test-a maathalaam. Innum nambaadheenga.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = A.html + B.html + `<div class="mh-ans">Gain: ${f4(A.g)} → ${f4(B.g)}</div>`;
      };
      el.querySelectorAll('.calcin input, .calcin select').forEach(x => { x.oninput = go; x.onchange = go; });
      go();
    } },

  { t: 'Hoeffding by hand: your numbers', tag: 'Exam working',
    intro: { word: 'The Hoeffding test, step by step', plain: 'Type R (or the number of classes), δ, n and the two largest gains. Every exam step appears: ln(1/δ), the fraction, the square root, the gap, the decision and the examples needed.',
      maths: '(1) ln(1/δ) → (2) R² ln(1/δ) / (2n) → (3) ε = square root → (4) ΔG = G₁ − G₂ → (5) split if ΔG > ε → (6) n* = ⌈R² ln(1/δ) / (2ΔG²)⌉.',
      ml: 'A Hoeffding-tree leaf does this check every n_min examples.',
      eg: 'R = 1, δ = 10⁻⁷, n = 14, G₁ = 0.2467, G₂ = 0.1518: ε = 0.7587 > 0.0949 → wait; n* = 895.',
      tg: { plain: 'R (illa classes ennikkai), δ, n, rendu periya gains type pannunga. Ovvoru exam step-um varum: ln(1/δ), fraction, square root, gap, decision, venum examples.',
        maths: '(1) ln(1/δ) → (2) R² ln(1/δ) / (2n) → (3) ε = square root → (4) ΔG = G₁ − G₂ → (5) ΔG > ε-na split → (6) n* = ⌈R² ln(1/δ) / (2ΔG²)⌉.',
        ml: 'Hoeffding-tree leaf ovvoru n_min examples-kkum indha check pannum.',
        eg: 'R = 1, δ = 10⁻⁷, n = 14, G₁ = 0.2467, G₂ = 0.1518: ε = 0.7587 > 0.0949 → wait; n* = 895.' } },
    say: 'Type the numbers from your question. The working below is what you write in the exam; the verdict tells you whether to split.',
    say_tg: 'Unga question-la irukura numbers type pannunga. Keezha varra working-a exam-la ezhudhunga; split pannalaamaa nu verdict sollum.',
    widget(el){
      const F = [['Classes c (R = log₂ c)', 2], ['δ', 1e-7], ['n', 14], ['Best gain G₁', 0.2467], ['Second gain G₂', 0.1518]];
      el.innerHTML = `<div class="calcin">${F.map(([l, v], i) => `<label>${l}<input type="number" step="any" value="${v}" data-i="${i}"></label>`).join('')}</div><div class="zv"></div><div class="mlwork"></div>`;
      const go = () => {
        const v = [...el.querySelectorAll('.calcin input')].map(x => +x.value);
        const c = Math.max(2, Math.round(v[0] || 2)), d = v[1], n = Math.max(1, Math.round(v[2] || 1)), g1 = v[3], g2 = v[4];
        const box = el.querySelector('.mlwork');
        if (!(d > 0 && d < 1)){ box.innerHTML = `<p>${L2('δ must be between 0 and 1 (for example 0.0000001).', 'δ 0-kkum 1-kkum naduvula irukkanum (udhaaranam 0.0000001).')}</p>`; el.querySelector('.zv').innerHTML = ''; return; }
        const R = Math.log2(c), L = Math.log(1 / d), fracv = R * R * L / (2 * n), e = Math.sqrt(fracv), gap = g1 - g2;
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2('Range of information gain', 'Information gain range')}</div><div class="mh-sm">${tex(`R = \\log_2 ${c} = ${f4(R)},\\quad R^2 = ${f4(R * R)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Natural log', 'Natural log')}</div><div class="mh-sm">${tex(`\\ln(1/\\delta) = \\ln(${MK.nice(1 / d)}) = ${f4(L)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Inside the root', 'Root-kkulla')}</div><div class="mh-sm">${tex(`\\frac{R^2\\ln(1/\\delta)}{2n} = \\frac{${f4(R * R * L)}}{${2 * n}} = ${fracv.toFixed(5)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Hoeffding bound', 'Hoeffding bound')}</div><div class="mh-sm">${tex(`\\varepsilon = \\sqrt{${fracv.toFixed(5)}} = ${f4(e)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Gap between the best two gains', 'Best rendu gains naduvula gap')}</div><div class="mh-sm">${tex(`\\Delta G = ${g1} - ${g2} = ${f4(gap)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Decision', 'Decision')}</div><div class="mh-sm">${tex(`${f4(gap)} ${gap > e ? '>' : '\\le'} ${f4(e)} \\Rightarrow \\text{${gap > e ? 'split' : 'wait'}}`)}</div></li>`;
        if (gap > 0) h += `<li><div class="mh-st">${L2('Examples needed for this gap', 'Indha gap-ku venum examples')}</div><div class="mh-sm">${tex(`n^* = \\Big\\lceil \\frac{${f4(R * R * L)}}{2 \\times ${f4(gap)}^2} \\Big\\rceil = \\lceil ${(R * R * L / (2 * gap * gap)).toFixed(1)} \\rceil = ${nNeed(R, d, gap)}`)}</div></li>`;
        box.innerHTML = h + `</ol><div class="mh-ans">ε = ${f4(e)}, ΔG = ${f4(gap)}: ${gap > e ? 'SPLIT' : 'WAIT'}</div>`;
        el.querySelector('.zv').innerHTML = gap <= 0 ? `<div class="zverdict z-bad">${L2('❌ G₁ must be larger than G₂.', '❌ G₁ G₂-a vida periyadhaa irukkanum.')}</div>` : gap <= e ? `<div class="zverdict z-bad">${L2(`❌ <b>Wait:</b> the lead ${f3(gap)} could be chance (ε = ${f3(e)}).`, `❌ <b>Wait:</b> munnilai ${f3(gap)} chance-aa irukkalaam (ε = ${f3(e)}).`)}</div>` : gap < 2 * e ? `<div class="zverdict z-mid">${L2('⚠ <b>Split allowed, only just.</b>', '⚠ <b>Split allowed, just-aa.</b>')}</div>` : `<div class="zverdict z-ok">${L2('✅ <b>Split:</b> the best attribute is clearly ahead.', '✅ <b>Split:</b> best attribute theliva munnaadi.')}</div>`;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },
 ],

 examples: [
  { t: 'Count tables, one example at a time', kind: 'Data written in the code', say: 'The 14 days are <b>written into the code</b> and arrive in the order <code>order</code>. For every arriving day the program adds 1 to the count tables, recomputes the four gains <b>from the counts only</b>, and prints one row per step. It marks when the best root test is first chosen and when it changes. Press <b>Trace step by step</b> to watch <code>counts</code> grow.',
    code: `import math

names = ["Outlook", "Temp", "Humidity", "Wind"]
${DAYS_PY}
order = [5, 10, 4, 6, 1, 12, 3, 14, 2, 8, 7, 11, 13, 9]   # the order the days arrive

${ENTROPY_PY}

cls = [0, 0]                        # [Yes, No] at the root
counts = {a: {} for a in names}     # counts[a][value] = [Yes, No]
prev = "-"
print("step day  Yes No   Outlook     Temp Humidity     Wind  best")
for step, d in enumerate(order, start=1):
    *values, play = days[d]
    label = 0 if play == "Yes" else 1
    cls[label] += 1
    for a, v in zip(names, values):
        counts[a].setdefault(v, [0, 0])
        counts[a][v][label] += 1
    n = sum(cls)
    g = {}
    for a in names:
        after = 0
        for c in counts[a].values():
            after = after + sum(c) / n * entropy(c)
        g[a] = entropy(cls) - after
    best = max(g, key=g.get) if entropy(cls) > 0 else "-"
    note = ""
    if best != "-" and prev == "-":
        note = "  <- first test"
    elif best != "-" and best != prev:
        note = "  <- best changed"
    print(f"{step:4d} D{d:<3d}{cls[0]:3d}{cls[1]:3d}" + "".join(f"{abs(g[a]):9.4f}" for a in names) + f"  {best}{note}")
    if best != "-":
        prev = best
print("Final Outlook table:", counts["Outlook"])`,
    vars: [['order', 'the arrival order of the days', 'written in the code (a fixed shuffle)', 'D5, D10, D4, D6, D1, …'], ['cls', 'class counts [Yes, No] at the root', '<code>cls[label] += 1</code> for each day', '[3, 1] after step 4, [9, 5] at the end'], ['counts', 'count table: attribute → value → [Yes, No]', '<code>counts[a][v][label] += 1</code>, one cell per attribute', 'Wind: Weak [3, 0], Strong [0, 1] after step 4'], ['n', 'examples seen so far', '<code>sum(cls)</code>', 'n = step'], ['after', 'weighted entropy after splitting on a', 'sum of sum(c) / n × entropy(c) over the values', 'H(S | A)'], ['g', 'gain of every attribute at this step', '<code>entropy(cls) - after</code>', 'Wind 0.8113 at step 4'], ['best', 'the attribute with the largest gain', '<code>max(g, key=g.get)</code>, "-" while the node is pure', 'Wind → Temp → Outlook'], ['prev', 'the best test of the last mixed step', 'kept to detect a change', 'compare best != prev']],
    help: { problem: 'The Play Tennis days arrive in the order D5, D10, D4, D6, D1, D12, D3, D14, D2, D8, D7, D11, D13, D9. Keep the root count table, print the gains after each day, and find when the best root attribute changes.',
      formulas: [[R`n_{A=v,k} \leftarrow n_{A=v,k} + 1`, L2s('update one cell per attribute', 'ovvoru attribute-layum oru cell update')], [R`\text{Gain}(A) = H(S) - \sum_v \frac{n_v}{n}H(S_v)`, L2s('recompute from the counts', 'counts-la irundhu thirumba kandupidi')]],
      symbols: [['cls', L2s('class counts at the root', 'root-la class counts'), '[9, 5] at the end'], ['counts', L2s('count table per attribute', 'ovvoru attribute-kkum count table'), "Outlook: Rain [3,2], Sunny [2,3], Overcast [4,0]"]],
      steps: [['Steps 1–3 (D5, D10, D4, all Yes): pure.', R`H = 0,\ \text{best} = -`], ['Step 4 (D6, No):', R`\text{Wind} = 0.8113 \ (\text{first test})`], ['Step 5 (D1, No):', R`\text{Temp} = 0.5710 > \text{Wind } 0.3219 \ (\text{changed})`], ['Step 7 (D3, Yes):', R`\text{Outlook} = 0.3995 > \text{Temp } 0.2917 \ (\text{changed})`], ['Step 14 (D9, Yes):', R`\text{Outlook } 0.2467,\ \text{Temp } 0.0292,\ \text{Humidity } 0.1518,\ \text{Wind } 0.0481`]],
      answer: 'First test Wind at step 4; changes to Temp at step 5 and to Outlook at step 7; final gains equal ID3 (Outlook 0.2467).',
      tg: { problem: 'Play Tennis days D5, D10, D4, D6, D1, D12, D3, D14, D2, D8, D7, D11, D13, D9 order-la varudhu. Root count table vechu, ovvoru day-kkum appuram gains print panni, best root attribute eppo maarudhu nu kandupidinga.',
        steps: ['Steps 1–3 (D5, D10, D4, ellam Yes): pure.', 'Step 4 (D6, No):', 'Step 5 (D1, No):', 'Step 7 (D3, Yes):', 'Step 14 (D9, Yes):'],
        answer: 'Step 4-la first test Wind; step 5-la Temp, step 7-la Outlook-ku maarudhu; final gains ID3 maadhiri (Outlook 0.2467).' } },
    say_tg: '14 days <b>code-laye ezhudhirukku</b>, <code>order</code>-la irukura order-la varudhu. Ovvoru day-kkum program count tables-la 1 add panni, naalu gains-ayum <b>counts-la irundhe</b> thirumba kandupidichu, ovvoru step-kkum oru row print pannum. Best root test first choose aagura, maarura idangalai mark pannum. <code>counts</code> valarradha paakka <b>Trace step by step</b> press pannunga.',
    vars_tg: [['days vara order', 'code-la ezhudhirukku (fixed shuffle)'], ['root-la class counts [Yes, No]', 'ovvoru day-kkum <code>cls[label] += 1</code>'], ['count table: attribute → value → [Yes, No]', '<code>counts[a][v][label] += 1</code>, ovvoru attribute-kkum oru cell'], ['ippo varaikkum paatha examples', '<code>sum(cls)</code>'], ['a-vaal split panna appuram weighted entropy', 'values mela sum(c) / n × entropy(c)-oda sum'], ['indha step-la ovvoru attribute gain', '<code>entropy(cls) - after</code>'], ['periya gain attribute', '<code>max(g, key=g.get)</code>, node pure-aa irukkura varaikkum "-"'], ['kadaisi mix step-oda best test', 'maattram kandupidikka vechukkurom']] },

  { t: 'Hoeffding bound: ε and "how many examples until we can split"', kind: 'Library: math and matplotlib', say: 'Two small functions: <code>hoeffding(R, delta, n)</code> gives ε, and <code>n_needed(R, delta, gap)</code> gives the smallest n with ε &lt; gap (rounded <b>up</b>). The program prints tables and draws ε against n with the gap 0.1 and n* = 806. Note: <code>math.log</code> is the natural log ln.',
    code: `import math
import matplotlib.pyplot as plt

def hoeffding(R, delta, n):
    return math.sqrt(R * R * math.log(1 / delta) / (2 * n))

def n_needed(R, delta, gap):
    return math.ceil(R * R * math.log(1 / delta) / (2 * gap ** 2))

R, delta = 1, 1e-7
print(f"ln(1/delta) = {math.log(1 / delta):.4f}")
for n in [14, 100, 1000, 10000]:
    print(f"n = {n:6d}   eps = {hoeffding(R, delta, n):.4f}")
for gap in [0.5, 0.2, 0.1, 0.05]:
    print(f"gap = {gap:4.2f}   examples needed = {n_needed(R, delta, gap)}")
print("3 classes, n = 500: eps =", round(hoeffding(math.log2(3), delta, 500), 4))

ns = list(range(50, 3001, 25))
plt.figure(figsize=(6, 3))
plt.plot(ns, [hoeffding(R, delta, n) for n in ns], label="epsilon(n)")
plt.axhline(0.1, color="orange", linestyle="--", label="gap = 0.1")
plt.axvline(n_needed(R, delta, 0.1), color="green", linestyle=":", label="n* = 806")
plt.xlabel("n (examples at the leaf)")
plt.ylabel("epsilon")
plt.legend()
plt.show()`,
    vars: [['R', 'range of information gain', 'log₂ c: 1 for two classes', 'R = 1'], ['delta', 'allowed probability of a wrong split', 'chosen: 1e-7', 'δ = 10⁻⁷'], ['n', 'examples seen at the leaf', 'the loop values 14, 100, 1000, 10000', 'n'], ['eps', 'the Hoeffding bound for that n', '<code>hoeffding(R, delta, n)</code>', 'ε = 0.2839 at n = 100'], ['gap', 'observed difference of the best two gains', 'the loop values 0.5 … 0.05', 'ΔG'], ['n_needed', 'smallest n that allows a split', '<code>math.ceil(R² ln(1/δ) / (2 gap²))</code>', '806 for gap 0.1']],
    help: { problem: 'For R = 1 and δ = 10⁻⁷, find ε for n = 14, 100, 1000, 10000, the examples needed for gaps 0.5, 0.2, 0.1, 0.05, and ε for 3 classes at n = 500.',
      formulas: [[R`\varepsilon = \sqrt{\frac{R^2 \ln(1/\delta)}{2n}}`, L2s('Hoeffding bound', 'Hoeffding bound')], [R`n^* = \Big\lceil\frac{R^2\ln(1/\delta)}{2\Delta G^2}\Big\rceil`, L2s('examples needed', 'venum examples')]],
      symbols: [['R', L2s('range', 'range'), '1'], ['delta', L2s('risk', 'risk'), '1e-7']],
      steps: [['ln(1/δ):', R`\ln 10^7 = 16.1181`], ['ε values:', R`0.7587,\ 0.2839,\ 0.0898,\ 0.0284`], ['Examples needed:', R`\lceil 32.2 \rceil = 33,\ \lceil 201.5 \rceil = 202,\ \lceil 805.9 \rceil = 806,\ \lceil 3223.6 \rceil = 3224`], ['3 classes:', R`R = \log_2 3 = 1.585,\ \varepsilon = 1.585\sqrt{16.1181/1000} = 0.2012`]],
      answer: 'ε = 0.7587, 0.2839, 0.0898, 0.0284; n* = 33, 202, 806, 3224; 3 classes at n = 500: 0.2012.',
      tg: { problem: 'R = 1, δ = 10⁻⁷-ku n = 14, 100, 1000, 10000-la ε, gaps 0.5, 0.2, 0.1, 0.05-ku venum examples, 3 classes n = 500-la ε kandupidinga.',
        steps: ['ln(1/δ):', 'ε values:', 'Venum examples:', '3 classes:'],
        answer: 'ε = 0.7587, 0.2839, 0.0898, 0.0284; n* = 33, 202, 806, 3224; 3 classes n = 500-la: 0.2012.' } },
    say_tg: 'Rendu chinna functions: <code>hoeffding(R, delta, n)</code> ε kudukkum, <code>n_needed(R, delta, gap)</code> ε &lt; gap aagura chinna n kudukkum (<b>round up</b>). Program tables print panni, gap 0.1, n* = 806-oda ε vs n graph varaiyum. Gavaninga: <code>math.log</code> = natural log ln.',
    vars_tg: [['information gain range', 'log₂ c: rendu classes-ku 1'], ['thappaana split-ku allowed probability', 'choose pannadhu: 1e-7'], ['leaf-la paatha examples', 'loop values 14, 100, 1000, 10000'], ['andha n-ku Hoeffding bound', '<code>hoeffding(R, delta, n)</code>'], ['best rendu gains-oda paatha vidhyaasam', 'loop values 0.5 … 0.05'], ['split-a allow panra chinna n', '<code>math.ceil(R² ln(1/δ) / (2 gap²))</code>']] },

  { t: 'A Hoeffding-style split on a stream (fixed seed)', kind: 'Library: random (seed 15)', say: 'A stream of generated examples with three 0/1 attributes: <b>x1</b> agrees with the class 90% of the time, <b>x2</b> 65%, <b>x3</b> is noise. The leaf keeps only counts. Every 10 examples it computes the gains, the gap between the best two and ε, and splits when gap &gt; ε. The seed 15 makes the stream the same every run.',
    code: `import math
import random

rng = random.Random(15)          # fixed seed: the same stream every run

${ENTROPY_PY}

def hoeffding(R, delta, n):
    return math.sqrt(R * R * math.log(1 / delta) / (2 * n))

def next_example():
    y = rng.randint(0, 1)                         # the class (0 or 1)
    x1 = y if rng.random() < 0.9 else 1 - y       # strong: agrees 90%
    x2 = y if rng.random() < 0.65 else 1 - y      # weak: agrees 65%
    x3 = rng.randint(0, 1)                        # noise
    return [x1, x2, x3], y

counts = [[[0, 0], [0, 0]] for a in range(3)]     # counts[a][value] = [class 0, class 1]
cls = [0, 0]
delta, R, n_min = 1e-7, 1, 10
for n in range(1, 101):
    x, y = next_example()
    cls[y] += 1
    for a in range(3):
        counts[a][x[a]][y] += 1
    if n % n_min == 0:
        g = [entropy(cls) - sum(sum(c) / n * entropy(c) for c in counts[a]) for a in range(3)]
        order = sorted(range(3), key=lambda a: g[a], reverse=True)
        gap = g[order[0]] - g[order[1]]
        eps = hoeffding(R, delta, n)
        verdict = "SPLIT on x%d" % (order[0] + 1) if gap > eps else "wait"
        print(f"n={n:3d}  gains={[round(v, 3) for v in g]}  gap={gap:.3f}  eps={eps:.3f}  {verdict}")
        if gap > eps:
            break`,
    vars: [['rng', 'random number generator with seed 15', '<code>random.Random(15)</code>', 'same stream every run'], ['x, y', 'one generated example and its class', '<code>next_example()</code>', 'x1 agrees with y 90% of the time'], ['counts', 'leaf count table: attribute → value → [class 0, class 1]', '+1 in one cell per attribute', 'the only memory of the stream'], ['g', 'gains of x1, x2, x3 at the check', 'from the counts', '[0.61, 0.005, 0.001] at n = 40'], ['gap', 'best gain − second best gain', 'after sorting the gains', '0.605 at n = 40'], ['eps', 'Hoeffding bound for this n', '<code>hoeffding(1, 1e-7, n)</code>', '0.449 at n = 40']],
    help: { problem: 'Simulate a leaf of a Hoeffding tree on a stream (seed 15). Check every 10 examples and split when the gap of the best two gains exceeds ε (R = 1, δ = 10⁻⁷).',
      formulas: [[R`\Delta G = G_1 - G_2 > \varepsilon(n)`, L2s('split rule', 'split rule')]],
      symbols: [['n_min', L2s('examples between checks', 'checks naduvula examples'), '10'], ['gap', L2s('lead of the best attribute', 'best attribute munnilai'), '']],
      steps: [['n = 10:', R`\varepsilon = \sqrt{16.118/20} = 0.898,\ \text{gap } 0.432 \Rightarrow \text{wait}`], ['n = 20:', R`\varepsilon = 0.635,\ \text{gap } 0.439 \Rightarrow \text{wait}`], ['n = 30:', R`\varepsilon = 0.518,\ \text{gap } 0.516 \Rightarrow \text{wait (just!)}`], ['n = 40:', R`\varepsilon = \sqrt{16.118/80} = 0.449,\ \text{gap } 0.605 \Rightarrow \text{split on x1}`]],
      answer: 'The leaf splits on x1 after 40 examples (gap 0.605 > ε 0.449). At n = 30 it missed by 0.002.',
      tg: { problem: 'Oru stream-la (seed 15) Hoeffding tree leaf-a simulate pannunga. Ovvoru 10 examples-kkum check panni, best rendu gains gap ε-a thaandinaa split (R = 1, δ = 10⁻⁷).',
        steps: ['n = 10:', 'n = 20:', 'n = 30:', 'n = 40:'],
        answer: '40 examples-ku appuram leaf x1-la split aagudhu (gap 0.605 > ε 0.449). n = 30-la 0.002-la miss aachu.' } },
    say_tg: 'Moonu 0/1 attributes irukura generated examples stream: <b>x1</b> class-oda 90% agree pannum, <b>x2</b> 65%, <b>x3</b> noise. Leaf counts mattum vechukkum. Ovvoru 10 examples-kkum gains, best rendu gap, ε kandupidichu, gap &gt; ε aanaa split pannum. Seed 15 — ovvoru run-um adhe stream.',
    vars_tg: [['seed 15 random number generator', '<code>random.Random(15)</code>'], ['oru generated example, adhoda class', '<code>next_example()</code>'], ['leaf count table: attribute → value → [class 0, class 1]', 'ovvoru attribute-layum oru cell-la +1'], ['check-la x1, x2, x3 gains', 'counts-la irundhu'], ['best gain − second best gain', 'gains sort panna appuram'], ['indha n-ku Hoeffding bound', '<code>hoeffding(1, 1e-7, n)</code>']] },

  { t: 'scikit-learn: partial_fit, and why trees are rebuilt', kind: 'Library: scikit-learn and pandas', say: 'scikit-learn models that can learn incrementally have a <code>partial_fit</code> method (SGDClassifier, naive Bayes…). <b>DecisionTreeClassifier does not</b>: to "update" it you must refit on all data seen so far, as Team Batch does. The program checks which models have <code>partial_fit</code>, rebuilds a tree after 4, 7, 10 and 14 arriving days, and updates a CategoricalNB in two chunks. (First run loads scikit-learn: a few seconds.)',
    code: `import pandas as pd
from sklearn.tree import DecisionTreeClassifier
from sklearn.linear_model import SGDClassifier
from sklearn.naive_bayes import GaussianNB, CategoricalNB
from sklearn.preprocessing import OrdinalEncoder

for model in [DecisionTreeClassifier(), SGDClassifier(), GaussianNB(), CategoricalNB()]:
    print(f"{type(model).__name__:24s} partial_fit: {hasattr(model, 'partial_fit')}")

${DAYS_PY}
df = pd.DataFrame([days[d] for d in range(1, 15)], columns=["Outlook", "Temp", "Humidity", "Wind", "Play"])
X = pd.get_dummies(df.drop(columns="Play"))      # one 0/1 column per value
y = df["Play"]
order = [5, 10, 4, 6, 1, 12, 3, 14, 2, 8, 7, 11, 13, 9]

for k in [4, 7, 10, 14]:
    seen = [d - 1 for d in order[:k]]
    tree = DecisionTreeClassifier(criterion="entropy", random_state=0)
    tree.fit(X.iloc[seen], y.iloc[seen])          # rebuilt from scratch on all k days
    root = X.columns[tree.tree_.feature[0]].split("_")[0]
    print(f"after {k:2d} days: tree rebuilt from {k} rows, root attribute = {root}")

enc = OrdinalEncoder().fit(df.drop(columns="Play"))
Xc = enc.transform(df.drop(columns="Play"))
nb = CategoricalNB()
for start in [0, 7]:
    idx = [d - 1 for d in order[start:start + 7]]
    nb.partial_fit(Xc[idx], y.iloc[idx], classes=["No", "Yes"])
    print("CategoricalNB.partial_fit on 7 new days; class counts [No, Yes] =", nb.class_count_.tolist())`,
    vars: [['model', 'one scikit-learn model', 'the four models in the list', 'tree, SGD, two naive Bayes'], ['X', 'one-hot table: one 0/1 column per attribute value', '<code>pd.get_dummies</code>', 'Outlook_Sunny, Outlook_Rain, …'], ['seen', 'row numbers of the first k arriving days', '<code>order[:k]</code> minus 1', 'k = 4: D5, D10, D4, D6'], ['tree', 'a NEW tree fitted on all k days', '<code>fit</code> from scratch each time', 'no partial_fit for trees'], ['root', 'attribute tested at the root', '<code>tree_.feature[0]</code> → column name → part before "_"', 'Wind, Outlook, Outlook, Outlook'], ['nb', 'naive Bayes that learns in chunks', '<code>partial_fit</code> on 7 days, then 7 more', 'class counts [2, 5] → [5, 9]']],
    help: { problem: 'Check which scikit-learn models support partial_fit, rebuild a decision tree as days arrive, and update a naive Bayes model incrementally.',
      formulas: [[R`\text{tree}_k = \text{fit}(x_1, \ldots, x_k)`, L2s('a tree is refitted on all data', 'tree ella data-laiyum thirumba fit')], [R`\text{model}_k = \text{partial\_fit}(\text{model}_{k-1}, \text{chunk})`, L2s('incremental models', 'incremental models')]],
      symbols: [['partial_fit', L2s('scikit-learn method for incremental learning', 'incremental learning-ku scikit-learn method'), 'SGD, naive Bayes'], ['tree_.feature[0]', L2s('index of the column tested at the root', 'root-la test aagura column index'), '']],
      steps: [['partial_fit check:', R`\text{DecisionTree: False};\ \text{SGD, GaussianNB, CategoricalNB: True}`], ['After 4 days the root is Wind (the binary split on Wind has gain 0.8113, as in our table).', R`\text{root} = \text{Wind}`], ['After 7, 10 and 14 days: an Outlook column at the root.', R`\text{root} = \text{Outlook}`], ['Naive Bayes counts after 7 and 14 days:', R`[2, 5] \to [5, 9]`]],
      answer: 'Trees in scikit-learn are rebuilt (no partial_fit); naive Bayes and SGD can be updated with partial_fit. For incremental trees use ID5R/ITI or a Hoeffding tree library (for example river).',
      tg: { problem: 'Endha scikit-learn models partial_fit support pannum nu check panni, days varum bodhu decision tree-a rebuild panni, naive Bayes-a incremental-aa update pannunga.',
        steps: ['partial_fit check:', '4 days-ku appuram root Wind (Wind binary split gain 0.8113, namma table maadhiri).', '7, 10, 14 days-ku appuram: root-la oru Outlook column.', '7, 14 days-ku appuram naive Bayes counts:'],
        answer: 'scikit-learn trees rebuild aagum (partial_fit illa); naive Bayes, SGD partial_fit-aal update aagum. Incremental trees-ku ID5R/ITI illa Hoeffding tree library (udhaaranam river) use pannunga.' } },
    say_tg: 'Incremental-aa kathukka mudiyura scikit-learn models-ku <code>partial_fit</code> method irukku (SGDClassifier, naive Bayes…). <b>DecisionTreeClassifier-ku illa</b>: adha "update" panna ippo varaikkum paatha ella data-laiyum thirumba fit pannanum, Team Batch maadhiri. Program endha models-ku <code>partial_fit</code> irukku nu check panni, 4, 7, 10, 14 days-ku appuram tree-a rebuild panni, CategoricalNB-a rendu chunks-la update pannum. (First run scikit-learn load aaga konjam seconds.)',
    vars_tg: [['oru scikit-learn model', 'list-la irukura naalu models'], ['one-hot table: ovvoru value-kkum oru 0/1 column', '<code>pd.get_dummies</code>'], ['modhal k days-oda row numbers', '<code>order[:k]</code> − 1'], ['ella k days-laiyum fit panna PUDHU tree', 'ovvoru thadavaiyum scratch-la <code>fit</code>'], ['root-la test aagura attribute', '<code>tree_.feature[0]</code> → column name → "_"-ku munnaadi part'], ['chunks-la kathukkura naive Bayes', '7 days-la <code>partial_fit</code>, appuram innum 7']] },

  { t: 'Real world: a bank watches transactions arrive', kind: 'Data typed by the user', say: 'A bank logs each transaction as <b>Amount</b> (High / Low), <b>Time</b> (Night / Day), <b>Place</b> (Abroad / Local) and whether it was <b>fraud</b>. The program reads them one at a time with <code>input()</code>, updates the count tables, prints the gains and the best test after each one, marks every change, and finally asks the Hoeffding bound whether 12 transactions are enough. Change the input and run again.',
    table: `<table class="t"><tr><th>#</th><th>Amount</th><th>Time</th><th>Place</th><th>Label</th></tr>${[['Low','Night','Abroad','ok'],['High','Night','Abroad','fraud'],['Low','Day','Local','ok'],['Low','Night','Local','ok'],['Low','Night','Local','ok'],['Low','Day','Abroad','fraud'],['Low','Night','Local','fraud'],['Low','Day','Local','ok'],['High','Night','Local','ok'],['High','Day','Abroad','ok'],['Low','Day','Local','ok'],['Low','Day','Local','ok']].map((r, i) => `<tr><td>${i + 1}</td>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`,
    input: '12\nLow Night Abroad ok\nHigh Night Abroad fraud\nLow Day Local ok\nLow Night Local ok\nLow Night Local ok\nLow Day Abroad fraud\nLow Night Local fraud\nLow Day Local ok\nHigh Night Local ok\nHigh Day Abroad ok\nLow Day Local ok\nLow Day Local ok',
    code: `import math

${ENTROPY_PY}

names = ["Amount", "Time", "Place"]
n = int(input("How many transactions? "))
counts = {a: {} for a in names}
cls = {"fraud": 0, "ok": 0}
best_before = None
for i in range(1, n + 1):
    *values, label = input().split()
    cls[label] += 1
    for a, v in zip(names, values):
        counts[a].setdefault(v, {"fraud": 0, "ok": 0})
        counts[a][v][label] += 1
    parent = list(cls.values())
    gains = {}
    for a in names:
        after = sum(sum(c.values()) / i * entropy(list(c.values())) for c in counts[a].values())
        gains[a] = entropy(parent) - after
    best = max(gains, key=gains.get) if entropy(parent) > 0 else None
    note = "  <- best test changed" if best != best_before and best_before is not None else ""
    print(f"#{i:2d} {label:5s} " + "  ".join(f"{a}={abs(gains[a]):.3f}" for a in names) + f"  best={best}{note}")
    best_before = best

g = sorted(gains.values(), reverse=True)
eps = math.sqrt(math.log(1 / 1e-7) / (2 * n))
print(f"gap = {g[0] - g[1]:.3f}, Hoeffding eps (R=1, delta=1e-7, n={n}) = {eps:.3f}")
print("Enough data to fix the split:", "yes" if g[0] - g[1] > eps else "no, keep counting")`,
    vars: [['n', 'number of transactions to read', 'first input line', '12'], ['values, label', 'the three attribute values and fraud/ok of one transaction', '<code>*values, label = input().split()</code>', "['Low', 'Night', 'Abroad'], 'ok'"], ['cls', 'class counts {fraud, ok}', '+1 for each transaction', '{fraud: 3, ok: 9} at the end'], ['counts', 'count tables: attribute → value → {fraud, ok}', '+1 in one cell per attribute', "Place: Abroad {2, 2}, Local {1, 7}"], ['gains', 'gain of each attribute after transaction i', 'entropy(parent) − weighted entropy', 'Place 0.116 at the end'], ['best', 'attribute with the largest gain', '<code>max(gains, key=gains.get)</code>', 'Amount → Place → Amount → Place'], ['eps', 'Hoeffding bound for n = 12', '√(ln(10⁷) / 24)', '0.820']],
    help: { problem: '12 transactions arrive one by one. After each, update the counts, find the best attribute, and report changes. Then decide with the Hoeffding bound (R = 1, δ = 10⁻⁷) whether 12 examples are enough to fix the split.',
      formulas: [[R`\text{Gain}(A) = H(S) - \sum_v \tfrac{n_v}{n}H(S_v)`, L2s('after every transaction', 'ovvoru transaction-kkum appuram')], [R`\varepsilon = \sqrt{\tfrac{\ln(1/\delta)}{2n}}`, 'R = 1']],
      symbols: [['Place', L2s('Abroad / Local', 'Abroad / Local'), 'final: Abroad [2 fraud, 2 ok], Local [1, 7]']],
      steps: [['#2: one fraud, one ok; only Amount separates them.', R`\text{Gain(Amount)} = 1 \Rightarrow \text{Amount}`], ['#6: Place takes over.', R`\text{Place } 0.459 > \text{Amount } 0.317`], ['#7: back to Amount; #9: Place again (thrashing).', R`0.198 > 0.128;\quad 0.179 > 0.025`], ['End: [3 fraud, 9 ok], H = 0.8113; Place: Abroad [2,2], Local [1,7].', R`0.8113 - \left(\tfrac{4}{12}(1) + \tfrac{8}{12}(0.5436)\right) = 0.8113 - 0.6957 = 0.1156`], ['Hoeffding check:', R`\Delta G = 0.1156 - 0.0271 = 0.0885 < \varepsilon = \sqrt{16.118/24} = 0.820`]],
      answer: 'The best test flips Amount → Place → Amount → Place (an ID4 tree would thrash). Final best: Place (0.116), but 12 transactions are not enough to fix the split (0.088 < 0.820).',
      tg: { problem: '12 transactions oru oru-aa varudhu. Ovvonnukkum appuram counts update panni, best attribute kandupidichu, maattrangalai sollunga. Appuram Hoeffding bound (R = 1, δ = 10⁻⁷) vechu 12 examples split-a fix panna podhumaa nu decide pannunga.',
        steps: ['#2: oru fraud, oru ok; Amount mattum dhaan avangala pirikkudhu.', '#6: Place munnaadi varudhu.', '#7: thirumba Amount; #9: thirumba Place (thrashing).', 'Mudivu: [3 fraud, 9 ok], H = 0.8113; Place: Abroad [2,2], Local [1,7].', 'Hoeffding check:'],
        answer: 'Best test Amount → Place → Amount → Place nu flip aagudhu (ID4 tree thrash aagum). Final best: Place (0.116), aana split-a fix panna 12 transactions podhaadhu (0.088 < 0.820).' } },
    say_tg: 'Bank ovvoru transaction-ayum <b>Amount</b> (High / Low), <b>Time</b> (Night / Day), <b>Place</b> (Abroad / Local), <b>fraud</b>-aa nu log pannudhu. Program <code>input()</code>-la oru oru-aa padichu, count tables update panni, ovvonnukkum appuram gains, best test print panni, ovvoru maattrathaiyum mark panni, kadaisiya 12 transactions podhumaa nu Hoeffding bound-a kekkum. Input maathi thirumba run pannunga.',
    vars_tg: [['padikka vendiya transactions ennikkai', 'first input line'], ['oru transaction-oda moonu attribute values, fraud/ok', '<code>*values, label = input().split()</code>'], ['class counts {fraud, ok}', 'ovvoru transaction-kkum +1'], ['count tables: attribute → value → {fraud, ok}', 'ovvoru attribute-layum oru cell-la +1'], ['transaction i-ku appuram ovvoru attribute gain', 'entropy(parent) − weighted entropy'], ['periya gain attribute', '<code>max(gains, key=gains.get)</code>'], ['n = 12-ku Hoeffding bound', '√(ln(10⁷) / 24)']] },
 ],

 predict: [
  { lv: 'b', code: `counts = {"Weak": [3, 0]}
counts.setdefault("Strong", [0, 0])
counts["Strong"][1] += 1
print(counts)`, opts: ["{'Weak': [3, 0], 'Strong': [0, 1]}", "{'Weak': [3, 0], 'Strong': [1, 0]}", "{'Weak': [3, 1], 'Strong': [0, 0]}"], ans: "{'Weak': [3, 0], 'Strong': [0, 1]}",
    why: 'setdefault creates Strong with [0, 0] because it is missing; then index 1 (the No count) gets +1. Weak is untouched.',
    why_tg: 'Strong illaadhadhaala setdefault adha [0, 0]-oda create pannum; appuram index 1 (No count)-ku +1. Weak-a thodave illa.' },
  { lv: 'b', code: `g = {"Outlook": 0.32, "Temp": 0.57, "Humidity": 0.02, "Wind": 0.32}
print(max(g, key=g.get))`, opts: ['Temp', 'Outlook', 'Wind'], ans: 'Temp',
    why: 'max with key=g.get returns the KEY whose value is largest: Temp (0.57). These are the gains after step 5.',
    why_tg: 'key=g.get-oda max, periya value irukura KEY-a return pannum: Temp (0.57). Idhu step 5-ku appuram gains.' },
  { lv: 'b', code: `import math
print(round(math.sqrt(math.log(1 / 1e-7) / (2 * 100)), 3))`, opts: ['0.284', '0.341', '0.028'], ans: '0.284',
    why: 'ln(10⁷) = 16.118; 16.118 / 200 = 0.0806; √0.0806 = 0.2839 → 0.284. (0.341 would be the wrong answer with log₂.)',
    why_tg: 'ln(10⁷) = 16.118; 16.118 / 200 = 0.0806; √0.0806 = 0.2839 → 0.284. (log₂ use panniyirundhaa thappaana 0.341 varum.)' },
  { lv: 'a', code: `A, n = 4, 10
rebuild = A * n * (n + 1) // 2
update = A * n
print(rebuild, update)`, opts: ['220 40', '400 40', '200 40'], ans: '220 40',
    why: 'Rebuild: 4 × 10 × 11 / 2 = 220. Update: 4 × 10 = 40. Ratio 5.5 = (10 + 1)/2.',
    why_tg: 'Rebuild: 4 × 10 × 11 / 2 = 220. Update: 4 × 10 = 40. Ratio 5.5 = (10 + 1)/2.' },
  { lv: 'a', code: `bests = ["Wind", "Temp", "Temp", "Outlook", "Outlook"]
changes = 0
for i in range(1, len(bests)):
    if bests[i] != bests[i - 1]:
        changes += 1
print(changes)`, opts: ['2', '3', '4'], ans: '2',
    why: 'Wind → Temp is one change, Temp → Outlook is the second. Equal neighbours do not count.',
    why_tg: 'Wind → Temp oru maattram, Temp → Outlook rendaavadhu. Pakkathula same-aa irundhaa count aagaadhu.' },
 ],

 numeric: [
  { lv: 'b', q: `Hoeffding bound with ${tex(R`R = 1`, false)}, ${tex(R`\delta = 10^{-7}`, false)} and <b>n = 1000</b> examples. Find ${tex(R`\varepsilon`, false)}.`, ans: 0.0898, tol: 0.0015, unit: '', hint: 'ln(10⁷) = 16.118. ε = √(16.118 / 2000).',
    trap: v => Math.abs(v - 0.1078) < 0.002 ? 'That uses log₂ instead of ln. The Hoeffding bound uses the natural log.' : '',
    steps: [['ln(1/δ).', R`\ln 10^7 = 16.1181`], ['Fraction.', R`\frac{1 \times 16.1181}{2 \times 1000} = 0.008059`], ['Square root.', R`\varepsilon = \sqrt{0.008059} = 0.0898`]], answer: 'ε = 0.0898',
    tg: { q: `${tex(R`R = 1`, false)}, ${tex(R`\delta = 10^{-7}`, false)}, <b>n = 1000</b> examples-ku Hoeffding bound ${tex(R`\varepsilon`, false)} kandupidinga.`, hint: 'ln(10⁷) = 16.118. ε = √(16.118 / 2000).', steps: ['ln(1/δ).', 'Fraction.', 'Square root.'], answer: 'ε = 0.0898', trap: 'Idhu ln-ku badhila log₂. Hoeffding bound natural log use pannum.' } },
  { lv: 'b', q: `R = 1, δ = 10⁻⁷. The best attribute leads the second by <b>ΔG = 0.1</b>. How many examples are needed before a Hoeffding tree may split?`, ans: 806, tol: 0.5, unit: 'examples', hint: 'n ≥ R² ln(1/δ) / (2ΔG²); round up.',
    trap: v => Math.abs(v - 805) < 0.6 ? 'Round UP: 805.9 → 806. With 805 examples ε is still 0.10006 > 0.1.' : '',
    steps: [['Formula.', R`n \ge \frac{R^2\ln(1/\delta)}{2\Delta G^2}`], ['Numbers.', R`\frac{16.1181}{2 \times 0.01} = 805.9`], ['Round up.', R`n^* = 806`]], answer: '806 examples',
    tg: { q: 'R = 1, δ = 10⁻⁷. Best attribute second-a <b>ΔG = 0.1</b> munnaadi irukku. Hoeffding tree split panna evlo examples venum?', hint: 'n ≥ R² ln(1/δ) / (2ΔG²); round up.', steps: ['Formula.', 'Numbers.', 'Round up.'], answer: '806 examples', trap: 'Round UP pannunga: 805.9 → 806. 805 examples-la ε innum 0.10006 > 0.1.' } },
  { lv: 'b', q: `After 4 arrivals the root has <b>[3 Yes, 1 No]</b>; Wind: <b>Weak [3, 0]</b>, <b>Strong [0, 1]</b>. Find Gain(Wind).`, ans: 0.8113, tol: 0.0015, unit: 'bits', hint: 'Both groups are pure, so the gain equals H([3, 1]).',
    steps: [['Root entropy.', R`H([3,1]) = 0.3113 + 0.5 = 0.8113`], ['Groups.', R`H([3,0]) = H([0,1]) = 0`], ['Gain.', R`0.8113 - 0 = 0.8113`]], answer: '0.8113 bits',
    tg: { q: '4 arrivals-ku appuram root-la <b>[3 Yes, 1 No]</b>; Wind: <b>Weak [3, 0]</b>, <b>Strong [0, 1]</b>. Gain(Wind) kandupidinga.', hint: 'Rendu groups-um pure, so gain = H([3, 1]).', steps: ['Root entropy.', 'Groups.', 'Gain.'], answer: '0.8113 bits' } },
  { lv: 'a', q: `With A = 4 attributes and <b>n = 100</b> examples arriving one at a time, how many times more count updates does "rebuild after every example" need than "update the counts"?`, ans: 50.5, tol: 0.05, unit: 'times', hint: 'Rebuild: A·n(n + 1)/2. Update: A·n. Divide.',
    steps: [['Rebuild.', R`4 \times \tfrac{100 \times 101}{2} = 20200`], ['Update.', R`4 \times 100 = 400`], ['Ratio.', R`\tfrac{20200}{400} = 50.5 = \tfrac{n+1}{2}`]], answer: '50.5 times',
    tg: { q: 'A = 4 attributes, <b>n = 100</b> examples oru oru-aa varum bodhu, "ovvoru example-kkum rebuild" "counts update"-a vida evlo madangu adhiga count updates venum?', hint: 'Rebuild: A·n(n + 1)/2. Update: A·n. Divide pannunga.', steps: ['Rebuild.', 'Update.', 'Ratio.'], answer: '50.5 madangu' } },
  { lv: 'a', q: `With R = 1 and δ = 10⁻⁷, ε(1000) = 0.0898. Without recomputing ln, find ε(4000).`, ans: 0.0449, tol: 0.001, unit: '', hint: 'ε is proportional to 1/√n; 4 times the examples → divide by √4 = 2.',
    steps: [['Scaling.', R`\varepsilon(4n) = \frac{\varepsilon(n)}{\sqrt 4}`], ['Numbers.', R`\frac{0.0898}{2} = 0.0449`]], answer: 'ε(4000) = 0.0449',
    tg: { q: 'R = 1, δ = 10⁻⁷-ku ε(1000) = 0.0898. ln-a thirumba kandupidikkaama ε(4000) kandupidinga.', hint: 'ε 1/√n-ku proportional; 4 madangu examples → √4 = 2-aal divide.', steps: ['Scaling.', 'Numbers.'], answer: 'ε(4000) = 0.0449' } },
  { lv: 'a', q: `A stream has <b>3 classes</b>. With δ = 10⁻⁷ and <b>n = 500</b>, find the Hoeffding bound for information gain.`, ans: 0.2012, tol: 0.0015, unit: '', hint: 'R = log₂ 3 = 1.585, so R² = 2.512.',
    trap: v => Math.abs(v - 0.127) < 0.002 ? 'That is R = 1. With 3 classes information gain can reach log₂ 3, so R = 1.585.' : '',
    steps: [['Range.', R`R = \log_2 3 = 1.585,\quad R^2 = 2.5121`], ['Fraction.', R`\frac{2.5121 \times 16.1181}{1000} = 0.04049`], ['Root.', R`\varepsilon = \sqrt{0.04049} = 0.2012`]], answer: 'ε = 0.2012',
    tg: { q: 'Oru stream-la <b>3 classes</b>. δ = 10⁻⁷, <b>n = 500</b>-ku information gain-oda Hoeffding bound kandupidinga.', hint: 'R = log₂ 3 = 1.585, so R² = 2.512.', steps: ['Range.', 'Fraction.', 'Root.'], answer: 'ε = 0.2012', trap: 'Idhu R = 1. 3 classes-na information gain log₂ 3 varaikkum pogum, so R = 1.585.' } },
 ],

 fill: [
  { lv: 'b', t: 'Hoeffding bound, step by step', q: 'R = 1, δ = 10⁻⁷, n = 200. The best two gains are 0.45 and 0.20. Compute ε and decide (4 decimal places).',
    steps: [{ l: 'ln(1/δ):', pre: R`\ln(10^7) =`, ans: 16.1181, tol: 0.002, hint: '7 × ln 10 = 7 × 2.302585.' },
      { l: 'Inside the root:', pre: R`\frac{1 \times 16.1181}{2 \times 200} =`, ans: 0.0403, tol: 0.0002, hint: '16.1181 ÷ 400.' },
      { l: 'The bound:', pre: R`\varepsilon = \sqrt{0.0403} =`, ans: 0.2007, tol: 0.0006, hint: 'Square root of 0.040295.' },
      { l: 'The gap:', pre: R`\Delta G = 0.45 - 0.20 =`, ans: 0.25, tol: 0.0005, hint: 'Best minus second best.' },
      { l: 'Gap minus ε (positive → split):', pre: R`0.25 - 0.2007 =`, ans: 0.0493, tol: 0.0008, hint: 'Subtract.' }],
    answer: 'ε = 0.2007 < ΔG = 0.25: split.',
    tg: { t: 'Hoeffding bound, step by step', q: 'R = 1, δ = 10⁻⁷, n = 200. Best rendu gains 0.45, 0.20. ε kandupidichu decide pannunga (4 decimal places).',
      steps: ['ln(1/δ):', 'Root-kkulla:', 'Bound:', 'Gap:', 'Gap − ε (positive → split):'],
      hints: ['7 × ln 10 = 7 × 2.302585.', '16.1181 ÷ 400.', '0.040295-oda square root.', 'Best − second best.', 'Subtract pannunga.'], answer: 'ε = 0.2007 < ΔG = 0.25: split.' } },
  { lv: 'a', t: 'One incremental update of the Wind table', q: 'Before: root [3 Yes, 1 No], Wind: Weak [3, 0], Strong [0, 1]. Day D1 = (Weak, No) arrives. Recompute Gain(Wind).',
    steps: [{ l: 'New root entropy H([3, 2]):', pre: R`H([3,2]) =`, ans: 0.971, tol: 0.001, hint: '−0.6 log₂ 0.6 − 0.4 log₂ 0.4 = 0.4422 + 0.5288.' },
      { l: 'Weak becomes [3, 1]; its entropy:', pre: R`H([3,1]) =`, ans: 0.8113, tol: 0.001, hint: '0.3113 + 0.5.' },
      { l: 'Strong [0, 1] is pure:', pre: R`H([0,1]) =`, ans: 0, tol: 0.0005, hint: 'One class only.' },
      { l: 'Weighted entropy after:', pre: R`\tfrac45(0.8113) + \tfrac15(0) =`, ans: 0.649, tol: 0.001, hint: '0.8 × 0.8113.' },
      { l: 'New gain:', pre: R`0.9710 - 0.6490 =`, ans: 0.3219, tol: 0.001, hint: 'Before − after. It fell from 0.8113.' }],
    answer: 'Gain(Wind) falls from 0.8113 to 0.3219; Temp (0.5710) becomes the best test.',
    tg: { t: 'Wind table-oda oru incremental update', q: 'Munnaadi: root [3 Yes, 1 No], Wind: Weak [3, 0], Strong [0, 1]. D1 = (Weak, No) varudhu. Gain(Wind) thirumba kandupidinga.',
      steps: ['Pudhu root entropy H([3, 2]):', 'Weak [3, 1] aagudhu; adhoda entropy:', 'Strong [0, 1] pure:', 'Appuram weighted entropy:', 'Pudhu gain:'],
      hints: ['−0.6 log₂ 0.6 − 0.4 log₂ 0.4 = 0.4422 + 0.5288.', '0.3113 + 0.5.', 'Ore class dhaan.', '0.8 × 0.8113.', 'Munnaadi − appuram. 0.8113-la irundhu korainjudhu.'], answer: 'Gain(Wind) 0.8113-la irundhu 0.3219-ku korayudhu; Temp (0.5710) best test aagudhu.' } },
  { lv: 'a', t: 'Examples needed before a split', q: 'R = 1, δ = 10⁻⁶ and an expected gap ΔG = 0.05. How many examples must a leaf see?',
    steps: [{ l: 'ln(1/δ):', pre: R`\ln(10^6) =`, ans: 13.8155, tol: 0.002, hint: '6 × 2.302585.' },
      { l: 'ΔG²:', pre: R`0.05^2 =`, ans: 0.0025, tol: 0.00001, hint: '0.05 × 0.05.' },
      { l: 'Denominator 2ΔG²:', pre: R`2 \times 0.0025 =`, ans: 0.005, tol: 0.00001, hint: 'Double it.' },
      { l: 'Divide:', pre: R`\frac{13.8155}{0.005} =`, ans: 2763.1, tol: 0.5, hint: '13.8155 × 200.' },
      { l: 'Round up:', pre: R`n^* =`, ans: 2764, tol: 0.4, hint: 'Always round up: the next whole number.' }],
    answer: 'n* = 2764 examples.',
    tg: { t: 'Split-ku munnaadi venum examples', q: 'R = 1, δ = 10⁻⁶, expected gap ΔG = 0.05. Leaf evlo examples paakkanum?',
      steps: ['ln(1/δ):', 'ΔG²:', 'Denominator 2ΔG²:', 'Divide:', 'Round up:'],
      hints: ['6 × 2.302585.', '0.05 × 0.05.', 'Rendu madangu.', '13.8155 × 200.', 'Eppovum round up: adutha muzhu number.'], answer: 'n* = 2764 examples.' } },
 ],

 tryit: [
  { label: 'Basic', title: 'Add one example to a count table', task: 'Complete <code>add(counts, value, label)</code>: it must add 1 to <code>counts[value][label]</code> (label 0 = Yes, 1 = No), creating <code>[0, 0]</code> first if the value is new. The checks call it on new dictionaries.',
    starter: `def add(counts, value, label):
    # create [0, 0] for a new value, then add 1 to the right class
    pass

wind = {"Weak": [3, 0], "Strong": [0, 1]}
add(wind, "Weak", 1)
print(wind)`, input: '',
    tests: [['Weak gets a No: {Weak: [3, 1], Strong: [0, 1]}', "wind == {'Weak': [3, 1], 'Strong': [0, 1]}"], ['a new value is created', "(lambda c: (add(c, 'Hot', 1), c)[-1])({}) == {'Hot': [0, 1]}"], ['several updates', "(lambda c: (add(c, 'Rain', 0), add(c, 'Rain', 0), add(c, 'Sunny', 1), c)[-1])({}) == {'Rain': [2, 0], 'Sunny': [0, 1]}"]],
    hint: 'counts.setdefault(value, [0, 0]) then counts[value][label] += 1',
    sol: `def add(counts, value, label):
    counts.setdefault(value, [0, 0])
    counts[value][label] += 1

wind = {"Weak": [3, 0], "Strong": [0, 1]}
add(wind, "Weak", 1)
print(wind)`,
    tg: { task: '<code>add(counts, value, label)</code>-a complete pannunga: <code>counts[value][label]</code>-la 1 add pannanum (label 0 = Yes, 1 = No); value pudhusu-na modhalla <code>[0, 0]</code> create pannanum. Checks pudhu dictionaries-oda call pannum.', plan: 'setdefault vechu illaadha value-ku [0, 0] podunga → appuram andha class index-la += 1.', hint: 'counts.setdefault(value, [0, 0]) appuram counts[value][label] += 1' } },
  { label: 'Basic', title: 'The Hoeffding bound', task: 'Write <code>hoeffding(R, delta, n)</code> that returns ε = √(R² ln(1/δ) / (2n)). Use the <b>natural</b> log. The checks use n = 1000, n = 4000 and 3 classes.',
    starter: `import math

def hoeffding(R, delta, n):
    return 0

print(f"eps = {hoeffding(1, 1e-7, 100):.4f}")`, input: '',
    tests: [['prints eps = 0.2839', /eps\s*=\s*0\.2839\b/], ['n = 1000 gives 0.0898', 'abs(hoeffding(1, 1e-7, 1000) - 0.0898) < 0.0005'], ['n = 4000 gives 0.0449', 'abs(hoeffding(1, 1e-7, 4000) - 0.0449) < 0.0005'], ['3 classes (R = log2 3), n = 500: 0.2012', 'abs(hoeffding(math.log2(3), 1e-7, 500) - 0.2012) < 0.0005']],
    hint: 'return math.sqrt(R * R * math.log(1 / delta) / (2 * n))',
    sol: `import math

def hoeffding(R, delta, n):
    return math.sqrt(R * R * math.log(1 / delta) / (2 * n))

print(f"eps = {hoeffding(1, 1e-7, 100):.4f}")`,
    tg: { task: 'ε = √(R² ln(1/δ) / (2n)) return panra <code>hoeffding(R, delta, n)</code> ezhudhunga. <b>Natural</b> log use pannunga. Checks n = 1000, n = 4000, 3 classes use pannum.', plan: 'Formula-va appadiye: R * R * math.log(1 / delta), adha 2 * n-aal divide, math.sqrt.', hint: 'return math.sqrt(R * R * math.log(1 / delta) / (2 * n))' } },
  { label: 'Basic', title: 'How many examples until we can split?', task: 'Write <code>n_needed(R, delta, gap)</code>: the smallest whole n with ε(n) &lt; gap, i.e. ⌈R² ln(1/δ) / (2·gap²)⌉. The checks try three gaps and two δ values.',
    starter: `import math

def n_needed(R, delta, gap):
    return int(R * R * math.log(1 / delta) / (2 * gap ** 2))

print(n_needed(1, 1e-7, 0.1))`, input: '',
    tests: [['gap 0.1 needs 806', 'n_needed(1, 1e-7, 0.1) == 806'], ['gap 0.5 needs 33', 'n_needed(1, 1e-7, 0.5) == 33'], ['delta 1e-6, gap 0.05 needs 2764', 'n_needed(1, 1e-6, 0.05) == 2764'], ['prints 806', /^806\s*$/m]],
    hint: 'int() cuts 805.9 down to 805. Use math.ceil to round up.',
    sol: `import math

def n_needed(R, delta, gap):
    return math.ceil(R * R * math.log(1 / delta) / (2 * gap ** 2))

print(n_needed(1, 1e-7, 0.1))`,
    tg: { task: '<code>n_needed(R, delta, gap)</code> ezhudhunga: ε(n) &lt; gap aagura chinna muzhu n, adhaavadhu ⌈R² ln(1/δ) / (2·gap²)⌉. Checks moonu gaps, rendu δ values try pannum.', plan: 'Starter int() use pannudhu — adhu round down. math.ceil-ku maathunga.', hint: 'int() 805.9-a 805-aa vettidum. Round up panna math.ceil use pannunga.' } },
  { label: 'Challenge', title: 'Gain from a count table', task: 'Write <code>gain_from_table(table)</code>: <code>table</code> maps each value to <code>[yes, no]</code>. Compute the parent counts by adding the cells, then return the information gain. The checks use the 14-day Outlook table, the Wind table after step 5 and a useless split.',
    starter: `import math

${ENTROPY_PY}

def gain_from_table(table):
    # 1. parent = [total yes, total no]   2. n = examples   3. gain = H(parent) - weighted sum
    return 0

print(round(gain_from_table({"Sunny": [2, 3], "Overcast": [4, 0], "Rain": [3, 2]}), 4))`, input: '',
    tests: [['Outlook (14 days) = 0.2467', "abs(gain_from_table({'Sunny': [2, 3], 'Overcast': [4, 0], 'Rain': [3, 2]}) - 0.2467) < 0.0005"], ['Wind after step 5 = 0.3219', "abs(gain_from_table({'Weak': [3, 1], 'Strong': [0, 1]}) - 0.3219) < 0.0005"], ['same proportions in both groups → gain 0', "abs(gain_from_table({'a': [2, 1], 'b': [4, 2]})) < 1e-9"], ['prints 0.2467', /0\.2467/]],
    hint: 'parent = [sum(c[0] for c in table.values()), sum(c[1] for c in table.values())]; n = sum(parent); return entropy(parent) - sum(sum(c) / n * entropy(c) for c in table.values())',
    sol: `import math

${ENTROPY_PY}

def gain_from_table(table):
    parent = [sum(c[0] for c in table.values()), sum(c[1] for c in table.values())]
    n = sum(parent)
    after = 0
    for c in table.values():
        after = after + sum(c) / n * entropy(c)
    return entropy(parent) - after

print(round(gain_from_table({"Sunny": [2, 3], "Overcast": [4, 0], "Rain": [3, 2]}), 4))`,
    tg: { task: '<code>gain_from_table(table)</code> ezhudhunga: <code>table</code> ovvoru value-ayum <code>[yes, no]</code>-ku map pannum. Cells-a add panni parent counts kandupidichu, information gain return pannunga. Checks 14-day Outlook table, step 5-ku appuram Wind table, oru useless split use pannum.', plan: 'Yes cells-a add → parent[0], No cells → parent[1] → n = sum(parent) → ovvoru value-kkum sum(c)/n × entropy(c) add → entropy(parent) − adhu.', hint: 'parent = [sum(c[0] for c in table.values()), sum(c[1] for c in table.values())]; n = sum(parent); entropy(parent) − weighted sum return pannunga.' } },
  { label: 'Challenge', title: 'When does the best attribute change?', task: 'Write <code>change_steps(history)</code>. <code>history</code> is a list, one dictionary of gains per step (step 1 first). Return the list of step numbers where the best attribute is <b>different from the previous step\'s best</b> (step 1 never counts). The checks use the gains of steps 4–7 and other lists.',
    starter: `def change_steps(history):
    steps = []
    # for each step from the second one: compare its best with the best of the step before
    return steps

h = [{"Outlook": 0.0, "Temp": 0.3113, "Humidity": 0.1226, "Wind": 0.8113},
     {"Outlook": 0.3219, "Temp": 0.5710, "Humidity": 0.0200, "Wind": 0.3219},
     {"Outlook": 0.3774, "Temp": 0.5850, "Humidity": 0.0, "Wind": 0.0441},
     {"Outlook": 0.3995, "Temp": 0.2917, "Humidity": 0.0060, "Wind": 0.0617}]
print(change_steps(h))`, input: '',
    tests: [['steps 4–7 of the arrival order: changes at list steps 2 and 4', 'change_steps(h) == [2, 4]'], ['no change', "change_steps([{'a': 1, 'b': 0}, {'a': 2, 'b': 1}]) == []"], ['three changes', "change_steps([{'a': 1, 'b': 0}, {'a': 0, 'b': 1}, {'a': 1, 'b': 0}, {'a': 0, 'b': 2}]) == [2, 3, 4]"], ['prints [2, 4]', /\[2, 4\]/]],
    hint: 'best = [max(g, key=g.get) for g in history]; then for i in range(1, len(best)): if best[i] != best[i - 1]: steps.append(i + 1)',
    sol: `def change_steps(history):
    steps = []
    best = [max(g, key=g.get) for g in history]
    for i in range(1, len(best)):
        if best[i] != best[i - 1]:
            steps.append(i + 1)
    return steps

h = [{"Outlook": 0.0, "Temp": 0.3113, "Humidity": 0.1226, "Wind": 0.8113},
     {"Outlook": 0.3219, "Temp": 0.5710, "Humidity": 0.0200, "Wind": 0.3219},
     {"Outlook": 0.3774, "Temp": 0.5850, "Humidity": 0.0, "Wind": 0.0441},
     {"Outlook": 0.3995, "Temp": 0.2917, "Humidity": 0.0060, "Wind": 0.0617}]
print(change_steps(h))`,
    tg: { task: '<code>change_steps(history)</code> ezhudhunga. <code>history</code> = ovvoru step-kkum oru gains dictionary irukura list (step 1 first). Best attribute <b>munnaadi step-oda best-la irundhu vera</b>-aa irukura step numbers list-a return pannunga (step 1 count aagaadhu). Checks steps 4–7 gains-um vera lists-um use pannum.', plan: 'Ovvoru dictionary-kkum max(g, key=g.get) → best list → i = 1-la irundhu pakkathu values compare → maarina i + 1-a append.', hint: 'best = [max(g, key=g.get) for g in history]; appuram for i in range(1, len(best)): best[i] != best[i - 1]-na steps.append(i + 1)' } },
  { label: 'Real-world', title: 'Factory sensors: split or wait?', story: 'A factory monitors machines with sensors. A Hoeffding tree leaf has been collecting readings; every few hundred readings it compares the two best attributes (for example vibration and temperature) and must decide whether it is safe to split.',
    task: 'Read the first line <code>R delta</code>, then a line with <code>k</code>, then k lines <code>n g1 g2</code> (examples seen, best gain, second gain). For each line print <code>n=… eps=0.xxxx gap=0.xxxx SPLIT</code> or <code>… WAIT</code> (4 decimals). Split when gap &gt; eps.',
    table: '<table class="t"><tr><th>n</th><th>best gain</th><th>second gain</th></tr><tr><td>100</td><td>0.30</td><td>0.12</td></tr><tr><td>400</td><td>0.30</td><td>0.12</td></tr><tr><td>1000</td><td>0.21</td><td>0.15</td></tr></table>',
    starter: `import math

R, delta = [float(x) for x in input().split()]
k = int(input())
for i in range(k):
    n, g1, g2 = input().split()
    # compute eps and the gap, then print the line

`, input: '1 1e-7\n3\n100 0.30 0.12\n400 0.30 0.12\n1000 0.21 0.15',
    tests: [['n=100: eps 0.2839, WAIT', /n=100 eps=0\.2839 gap=0\.1800 WAIT/], ['n=400: eps 0.1419, SPLIT', /n=400 eps=0\.1419 gap=0\.1800 SPLIT/], ['n=1000: gap 0.06 < 0.0898, WAIT', /n=1000 eps=0\.0898 gap=0\.0600 WAIT/], ['other input (3 classes, delta 0.001): SPLIT at n=2000', /n=2000 eps=0\.0659 gap=0\.1000 SPLIT/, '1.585 0.001\n1\n2000 0.40 0.30']],
    hint: 'n = int(n); g1 = float(g1); g2 = float(g2); eps = math.sqrt(R * R * math.log(1 / delta) / (2 * n)); gap = g1 - g2; print(f"n={n} eps={eps:.4f} gap={gap:.4f} {\'SPLIT\' if gap > eps else \'WAIT\'}")',
    sol: `import math

R, delta = [float(x) for x in input().split()]
k = int(input())
for i in range(k):
    n, g1, g2 = input().split()
    n, g1, g2 = int(n), float(g1), float(g2)
    eps = math.sqrt(R * R * math.log(1 / delta) / (2 * n))
    gap = g1 - g2
    verdict = "SPLIT" if gap > eps else "WAIT"
    print(f"n={n} eps={eps:.4f} gap={gap:.4f} {verdict}")`,
    tg: { story: 'Oru factory machines-a sensors vechu monitor pannudhu. Oru Hoeffding tree leaf readings collect pannitu irukku; sila nooru readings-ku oru thadava best rendu attributes-a (udhaaranam vibration, temperature) compare panni, split panna safe-aa nu decide pannanum.', task: 'First line <code>R delta</code>, appuram <code>k</code> line, appuram k lines <code>n g1 g2</code> (paatha examples, best gain, second gain) padinga. Ovvoru line-kkum <code>n=… eps=0.xxxx gap=0.xxxx SPLIT</code> illa <code>… WAIT</code> print pannunga (4 decimals). gap &gt; eps-na split.', plan: 'Ovvoru line-layum n-a int, g1, g2-a float aakkunga → eps formula → gap = g1 − g2 → verdict → f-string print.', hint: 'eps = math.sqrt(R * R * math.log(1 / delta) / (2 * n)); gap = g1 - g2; gap > eps-na "SPLIT" illa "WAIT".' } },
  PROJECT,
 ],

 bridge: BRIDGE, alerts: ALERTS,

 exam: {
  partA: [
   { q: 'Distinguish between batch learning and incremental (online) learning.', co: 'CO1', k: 'K2',
     a: `<b>Batch</b>: the model is built once from the whole training set (ID3, C4.5); a new example means re-training on all data. <span class="mk">1 mark</span> <b>Incremental</b>: the model is updated after each new example using only the old model (and a summary such as counts), without re-reading old data: ${T(R`\text{model}_t = \text{update}(\text{model}_{t-1}, x_t)`)}. <span class="mk">1 mark</span>`,
     tg: { q: 'Batch learning, incremental (online) learning — vidhyaasam sollunga.', a: 'Batch = mottha data-vaiyum vechu ore thadava model; pudhu example vandha ellathu mela-yum thirumba train. Incremental = ovvoru example-kkum appuram pazhaya model + summary (counts) vechu update, pazhaya data padikkaama.' } },
   { q: 'What is a data stream? Give two examples.', co: 'CO1', k: 'K1',
     a: `A data stream is a sequence of examples that arrives continuously, possibly without end, so it cannot be stored and re-read in full. <span class="mk">1 mark</span> Examples: bank / UPI transactions, sensor readings from machines, web clicks, network packets. <span class="mk">1 mark</span>`,
     tg: { q: 'Data stream enna? Rendu udhaaranam.', a: 'Mudivu illaama thodarndhu varra examples; muzhusaa store panni thirumba padikka mudiyaadhu. Udhaaranam: UPI transactions, machine sensor readings, clicks, network packets.' } },
   { q: 'What is a count table (sufficient statistics) in incremental tree induction?', co: 'CO1', k: 'K2',
     a: `At a node, the table of counts ${T(R`n_{A=v,k}`)}: for every attribute A, value v and class k, the number of examples seen with A = v and class k. <span class="mk">1 mark</span> Entropy and information gain can be computed from these counts alone, so old examples need not be stored. <span class="mk">1 mark</span>`,
     tg: { q: 'Incremental tree induction-la count table (sufficient statistics) enna?', a: 'Node-la n(A=v, k) counts table: ovvoru attribute, value, class-kkum evlo examples. Entropy, gain idhula irundhe kandupidikkalaam, so pazhaya examples store panna venaam.' } },
   { q: 'Why can information gain be recomputed after each new example without reading old examples?', co: 'CO1', k: 'K2',
     a: `${T(R`\text{Gain}(A) = H(S) - \sum_v \frac{n_v}{n}H(S_v)`)} uses only class counts at the node and in each value group, i.e. the cells of the count table. <span class="mk">1 mark</span> A new example changes only one cell per attribute (+1), so the gains are recomputed from the updated table. <span class="mk">1 mark</span>`,
     tg: { q: 'Pazhaya examples padikkaama ovvoru pudhu example-kkum appuram gain-a yen thirumba kandupidikka mudiyum?', a: 'Gain formula node-um value groups-um class counts-a mattum use pannum — adhu count table cells. Pudhu example ovvoru attribute-layum oru cell-a +1 pannum, so updated table-la irundhu gains.' } },
   { q: 'State the main idea of the ID4 algorithm.', co: 'CO1', k: 'K1',
     a: `ID4 (Schlimmer and Fisher, 1986) keeps a count table at every node. <span class="mk">1 mark</span> After each example it updates the counts on the path and recomputes the gains; if another attribute becomes best at a node, it replaces the test and <b>discards the subtree</b> below. <span class="mk">1 mark</span>`,
     tg: { q: 'ID4 algorithm-oda main idea sollunga.', a: 'Ovvoru node-layum count table. Ovvoru example-kkum path-la counts update, gains thirumba; vera attribute best aanaa test-a maathi keezha subtree-a thookki podum.' } },
   { q: 'What is thrashing in ID4?', co: 'CO1', k: 'K2',
     a: `When two or more attributes have similar gains, the best test at a node keeps changing as examples arrive. <span class="mk">1 mark</span> Each change makes ID4 discard the subtree, so it repeatedly throws away what it learnt and may never settle on a stable tree. <span class="mk">1 mark</span>`,
     tg: { q: 'ID4-la thrashing enna?', a: 'Gains kittatthatta same-aa irukura attributes-naala best test maari maari varum; ovvoru maattrathilum ID4 subtree-a thookki podum, so stable tree-ku varave varaadhu.' } },
   { q: 'How does ID5R differ from ID4?', co: 'CO1', k: 'K2',
     a: `ID4 discards the subtree when the best test changes; ID5R (Utgoff, 1989) instead <b>restructures</b> the tree by pulling the new best attribute up (transposition), keeping all counts and examples. <span class="mk">1 mark</span> Hence ID5R always gives the same tree as ID3 on the examples seen so far; ID4 does not. <span class="mk">1 mark</span>`,
     tg: { q: 'ID5R ID4-la irundhu epdi vera?', a: 'ID4 subtree-a thookki podum; ID5R pudhu best attribute-a mela izhuthu (transposition) restructure pannum, counts ellam irukkum. So ID5R eppovum ID3 tree-a kudukkum; ID4 illa.' } },
   { q: 'What is a pull-up (transposition) in ID5R?', co: 'CO1', k: 'K2',
     a: `If a node tests A and attribute B should be tested there, B is first made the test of every child (recursively), then the two levels are swapped: B at the node, A in the children. <span class="mk">1 mark</span> The examples are only regrouped; the counts of the new nodes are sums of the old cell counts ${T(R`n(A=a, B=b, k)`)}. <span class="mk">1 mark</span>`,
     tg: { q: 'ID5R-la pull-up (transposition) enna?', a: 'Node A test pannudhu, aana B venum-na: modhalla ovvoru child-laiyum B test aakki (recursive), appuram rendu levels swap — B node-la, A children-la. Examples regroup mattum; pudhu counts = pazhaya cells-oda sum.' } },
   { q: 'Name the incremental tree inducer that extends ID5R, and list two of its extras.', co: 'CO1', k: 'K1',
     a: `ITI, the Incremental Tree Inducer (Utgoff, Berkman and Clouse, 1997). <span class="mk">1 mark</span> Extras: numeric attributes (thresholds), missing values, virtual pruning, lazy restructuring, tree-to-tree transformation. <span class="mk">1 mark</span>`,
     tg: { q: 'ID5R-a extend panra incremental tree inducer peyar, adhoda rendu extras.', a: 'ITI (Utgoff, Berkman, Clouse, 1997). Extras: numeric attributes, missing values, virtual pruning, lazy restructuring.' } },
   { q: 'Compare the cost of rebuilding a tree after every example with updating counts, for n examples and A attributes.', co: 'CO1', k: 'K3',
     a: `Rebuild after example i reads i examples: total ${T(R`A(1 + 2 + \cdots + n) = A\frac{n(n+1)}{2}`)}. <span class="mk">1 mark</span> Updating costs A per example: ${T(R`A\,n`)}. Ratio ${T(R`(n+1)/2`)}, e.g. 500.5 for n = 1000. <span class="mk">1 mark</span>`,
     tg: { q: 'n examples, A attributes-ku ovvoru example-kkum rebuild vs counts update selavu compare pannunga.', a: 'Rebuild: A·n(n+1)/2 (Gauss sum). Update: A·n. Ratio (n+1)/2 — n = 1000-ku 500.5.' } },
   { q: 'State the Hoeffding bound and explain its symbols.', co: 'CO1', k: 'K1',
     a: `${T(R`\varepsilon = \sqrt{\frac{R^2\ln(1/\delta)}{2n}}`)}: with probability ${T(R`1-\delta`)}, the true mean of a variable with range R lies within ε of the mean of n independent observations. <span class="mk">1 mark</span> R = range (log₂ c for information gain), δ = allowed error probability, n = number of examples, ln = natural log. <span class="mk">1 mark</span>`,
     tg: { q: 'Hoeffding bound-a state panni symbols explain pannunga.', a: 'ε = √(R² ln(1/δ) / 2n): 1 − δ probability-la true mean n observations mean-ku ε-kkulla. R = range, δ = error probability, n = examples, ln = natural log.' } },
   { q: 'Compute the Hoeffding bound for R = 1, δ = 10⁻⁷ and n = 100.', co: 'CO1', k: 'K3',
     a: `${T(R`\ln(10^7) = 16.1181`)} <span class="mk">1 mark</span> ${T(R`\varepsilon = \sqrt{16.1181/200} = \sqrt{0.0806} = 0.2839`)} <span class="mk">1 mark</span>`,
     tg: { q: 'R = 1, δ = 10⁻⁷, n = 100-ku Hoeffding bound kandupidinga.', a: 'ln(10⁷) = 16.1181; 16.1181 / 200 = 0.0806; √ = 0.2839.' } },
   { q: 'Why is R = 1 used in the Hoeffding bound for information gain with two classes?', co: 'CO1', k: 'K2',
     a: `Information gain lies between 0 and H(S) ≤ log₂ c. <span class="mk">1 mark</span> For c = 2 classes the range is log₂ 2 = 1, so R = 1 (for 3 classes R = log₂ 3 = 1.585). <span class="mk">1 mark</span>`,
     tg: { q: 'Rendu classes information gain-ku Hoeffding bound-la yen R = 1?', a: 'Gain 0-la irundhu log₂ c varaikkum. c = 2-ku log₂ 2 = 1, so R = 1 (3 classes-ku 1.585).' } },
   { q: 'State the split rule of a Hoeffding tree (VFDT).', co: 'CO1', k: 'K1',
     a: `At a leaf with n examples, let ${T(R`X_a, X_b`)} be the attributes with the highest and second highest gain, ${T(R`\Delta G = \bar G(X_a) - \bar G(X_b)`)}. <span class="mk">1 mark</span> Split on ${T(R`X_a`)} if ${T(R`\Delta G > \varepsilon`)} (or if ${T(R`\varepsilon < \tau`)}, a tie); otherwise wait for more examples. <span class="mk">1 mark</span>`,
     tg: { q: 'Hoeffding tree (VFDT)-oda split rule sollunga.', a: 'Leaf-la best, second best gains X_a, X_b; ΔG = vidhyaasam. ΔG > ε (illa ε < τ tie)-na X_a-la split; illa-na wait.' } },
   { q: 'How many examples are needed before a split if R = 1, δ = 10⁻⁷ and the expected gap is 0.1?', co: 'CO1', k: 'K3',
     a: `${T(R`n \ge \frac{R^2\ln(1/\delta)}{2\Delta G^2} = \frac{16.1181}{2 \times 0.01} = 805.9`)} <span class="mk">1 mark</span> Rounding up, n* = <b>806</b> examples. <span class="mk">1 mark</span>`,
     tg: { q: 'R = 1, δ = 10⁻⁷, expected gap 0.1-na split-ku munnaadi evlo examples venum?', a: 'n ≥ 16.1181 / 0.02 = 805.9 → round up 806.' } },
   { q: 'What happens to the required number of examples if the gap ΔG is halved?', co: 'CO1', k: 'K2',
     a: `${T(R`n^* \propto 1/\Delta G^2`)}. <span class="mk">1 mark</span> Halving ΔG multiplies n* by 4 (gap 0.1 → 806, gap 0.05 → 3,224 for R = 1, δ = 10⁻⁷). <span class="mk">1 mark</span>`,
     tg: { q: 'Gap ΔG paadhi aanaa venum examples enna aagum?', a: 'n* 1/ΔG²-ku proportional; ΔG paadhi → n* 4 madangu (806 → 3,224).' } },
   { q: 'Give two advantages of VFDT for data streams.', co: 'CO1', k: 'K2',
     a: `(1) Each example is read once and discarded; memory depends only on the counts at the leaves, not on n. <span class="mk">1 mark</span> (2) Each split is, with probability 1 − δ, the one a batch learner with infinite data would choose; it processes millions of examples quickly. <span class="mk">1 mark</span>`,
     tg: { q: 'Data streams-ku VFDT-oda rendu advantages.', a: '(1) Ovvoru example-um ore thadava, memory leaves counts-a mattum porutthadhu. (2) 1 − δ probability-la batch learner (infinite data) choose panra adhe split; fast.' } },
   { q: 'State two limitations of the Hoeffding tree.', co: 'CO1', k: 'K2',
     a: `(1) It needs many examples (hundreds or thousands) before the first split, so it is poor on small data. <span class="mk">1 mark</span> (2) It never revises a split, so it cannot follow concept drift (CVFDT adds sliding windows and alternate subtrees for that). <span class="mk">1 mark</span>`,
     tg: { q: 'Hoeffding tree-oda rendu limitations.', a: '(1) First split-ku niraiya examples venum — chinna data-la mosam. (2) Split-a maathaadhu, so concept drift follow pannaadhu (CVFDT fix).' } },
   { q: 'Play Tennis days arrive one at a time. Does the final root depend on the arrival order? Justify.', co: 'CO1', k: 'K2',
     a: `No. The count table after all 14 days is the same in every order, because counting is addition. <span class="mk">1 mark</span> Same counts give the same gains (Outlook 0.2467, Humidity 0.1518, Wind 0.0481, Temp 0.0292), so the root is Outlook. Only the intermediate trees depend on the order. <span class="mk">1 mark</span>`,
     tg: { q: 'Play Tennis days oru oru-aa varudhu. Final root arrival order-a porutthadhaa? Justify.', a: 'Illa. 14 days-ku appuram count table endha order-laiyum same (addition). Same counts → same gains → Outlook. Naduvula trees mattum order-a porutthadhu.' } },
   { q: 'What is concept drift? Why is it a problem for incremental trees?', co: 'CO1', k: 'K2',
     a: `Concept drift is a change over time in the relation between the attributes and the class (e.g. fraudsters change their tricks). <span class="mk">1 mark</span> A tree grown on old counts keeps old tests; ID4/ID5R/VFDT weigh all past examples equally, so they adapt slowly unless old data is forgotten (windows, CVFDT). <span class="mk">1 mark</span>`,
     tg: { q: 'Concept drift enna? Incremental trees-ku yen problem?', a: 'Attributes-kkum class-kkum naduvula irukura relation kaalathoda maarudhu (pudhu fraud tricks). Pazhaya counts-la valarndha tree pazhaya tests-a vechukkum; windows / CVFDT illaama metha-aa dhaan maarum.' } },
  ],
  partB: [
   { q: 'Explain batch and incremental learning. Why is incremental tree induction needed for data streams? Explain the role of the count table, and show that information gain can be computed from it alone.', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol>
       <li><b>Batch learning</b> <span class="mk">2 marks</span> All examples are available; the tree (ID3) is built once. A new example requires re-running ID3 on all data.</li>
       <li><b>Incremental learning</b> <span class="mk">2 marks</span> ${T(R`\text{model}_t = \text{update}(\text{model}_{t-1}, x_t)`)}: the model is revised after each example without re-reading old data.</li>
       <li><b>Why for streams</b> <span class="mk">3 marks</span> A stream (transactions, sensors, clicks) never ends and is too large to store; rebuilding after each example costs ${T(R`A\,n(n+1)/2`)} in total (2,002,000 updates for n = 1000, A = 4) versus ${T(R`A\,n`)} = 4,000 for updating; the model must be available at any time.</li>
       <li><b>Count table</b> <span class="mk">2 marks</span> At each node, counts ${T(R`n_{A=v,k}`)} for every attribute value and class; a new example adds 1 to one cell per attribute.</li>
       <li><b>Gain from counts</b> <span class="mk">4 marks</span> ${tex(R`H(S) = -\sum_k \tfrac{n_k}{n}\log_2\tfrac{n_k}{n},\quad H(S_v) = -\sum_k \tfrac{n_{v,k}}{n_v}\log_2\tfrac{n_{v,k}}{n_v},\quad \text{Gain}(A) = H(S) - \sum_v \tfrac{n_v}{n}H(S_v)`)} Every quantity is a cell or a sum of cells. Example: after 4 arrivals, Wind Weak [3,0], Strong [0,1], root [3,1]: Gain = 0.8113 − 0 = 0.8113.</li></ol>`,
     tg: { q: 'Batch, incremental learning explain pannunga. Data streams-ku incremental tree induction yen venum? Count table-oda role, gain adhula irundhe kandupidikkalaam nu kaattunga.', a: 'Plan: batch definition → incremental update rule → streams-ku yen (mudivu illa, cost n² vs n, numbers) → count table definition, +1 update → gain formula ellame counts nu kaatti, Wind 0.8113 udhaaranam.' } },
   { q: 'Describe the ID4 algorithm. Apply it to the Play Tennis days arriving in the order D5, D10, D4, D6, D1, D12, D3: give the root test after each arrival with the gains at steps 4, 5 and 7. Explain thrashing.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Algorithm</b> <span class="mk">3 marks</span> Each node keeps a count table. For a new example: update counts along its path; at each node recompute gains; if the current test is not the best, replace it with the best attribute and discard the subtree (children restart empty); expand a mixed leaf with the best attribute (χ² test in the original).</li>
       <li><b>Steps 1–3</b> (D5, D10, D4 all Yes) <span class="mk">1 mark</span> pure: leaf Yes.</li>
       <li><b>Step 4</b> (D6, No), [3, 1] <span class="mk">2 marks</span> ${tex(R`H = 0.8113;\ \text{Wind: Weak }[3,0],\ \text{Strong }[0,1] \Rightarrow 0.8113;\ \text{Temp } 0.3113,\ \text{Humidity } 0.1226,\ \text{Outlook } 0`)} test = Wind.</li>
       <li><b>Step 5</b> (D1, No), [3, 2] <span class="mk">2 marks</span> ${tex(R`H = 0.9710;\ \text{Temp} = 0.9710 - \tfrac25(1) = 0.5710;\ \text{Wind} = \text{Outlook} = 0.3219;\ \text{Humidity} = 0.0200`)} Temp replaces Wind; Wind subtree discarded.</li>
       <li><b>Step 6</b> (D12) Temp stays (0.5850). <b>Step 7</b> (D3), [5, 2] <span class="mk">2 marks</span> ${tex(R`H = 0.8631;\ \text{Outlook} = 0.8631 - \tfrac47(0.8113) = 0.3995 > \text{Temp } 0.2917`)} Outlook replaces Temp; subtree discarded again.</li>
       <li><b>Thrashing</b> <span class="mk">3 marks</span> When gains are close, the best test changes back and forth; ID4 discards subtrees each time, wasting the examples seen below (they are not stored) and possibly never converging; some concepts learnable by ID3 are not learnt by ID4. ID5R removes this problem by restructuring.</li></ol>`,
     tg: { q: 'ID4 algorithm describe pannunga. D5, D10, D4, D6, D1, D12, D3 order-la varra days-ku apply panni, steps 4, 5, 7 gains-oda root test sollunga. Thrashing explain pannunga.', a: 'Plan: algorithm steps (counts, recompute, replace + discard) → steps 1–3 pure → step 4 Wind 0.8113 → step 5 Temp 0.5710 (discard) → step 7 Outlook 0.3995 (discard) → thrashing definition, effects, ID5R theervu.' } },
   { q: 'Explain how ID5R restructures a tree by pulling an attribute up. Illustrate with the 7 days D5, D10, D4, D6, D1, D12, D3, where the root tests Temp and Outlook becomes best. Why is the result the same as the ID3 tree?', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol>
       <li><b>ID5R idea</b> <span class="mk">2 marks</span> Keep counts at every node and examples at leaves; after each example ensure every node tests its best attribute, restructuring instead of discarding.</li>
       <li><b>Pull-up</b> <span class="mk">3 marks</span> To install B at a node testing A: recursively make B the test at each child of A; then transpose: B at the node, A below each B branch. Counts at new nodes are sums of the cells n(A=a, B=b, k).</li>
       <li><b>Illustration</b> <span class="mk">4 marks</span> Cells (Temp, Outlook): Cool-Rain [1,1], Mild-Rain [2,0], Mild-Overcast [1,0], Hot-Sunny [0,1], Hot-Overcast [1,0]. After transposition: Outlook root; Rain → Temp (Cool [1,1], Mild [2,0]) = [3,1]; Sunny [0,1] → leaf No; Overcast [2,0] → leaf Yes. In Rain, ${T(R`\text{Wind } 0.8113 > \text{Temp } 0.3113 > \text{Humidity } 0.1226`)}, so Wind is pulled up: Weak → Yes, Strong → No.</li>
       <li><b>Equals ID3</b> <span class="mk">3 marks</span> ID3's tree is defined by "each node tests the attribute of maximum gain on the examples reaching it". Gains depend only on counts; transpositions preserve counts; ID5R stops only when every node satisfies the rule, which yields the ID3 tree (same tie-breaking). Check: ID3 on the 7 days gives root Outlook (0.3995) and Wind under Rain.</li>
       <li><b>Cost</b> <span class="mk">1 mark</span> No example is re-read from scratch; restructuring happens only when the best test changes.</li></ol>`,
     tg: { q: 'ID5R oru attribute-a mela izhuthu tree-a epdi restructure pannum nu explain pannunga. 7 days udhaaranam (root Temp, Outlook best aagudhu). Result yen ID3 tree-oda same?', a: 'Plan: ID5R idea → pull-up steps (recursive + transpose, cells sum) → cells table → transpose panna tree → Rain-la Wind pull-up → ID3 rule + counts preserve → same tree → cost point.' } },
   { q: 'The Play Tennis days arrive in the order D5, D10, D4, D6, D1. Maintain the root count table and compute the information gain of all four attributes after the 4th and the 5th example. Show that the best root attribute changes.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Count table after 4</b> (D5, D10, D4, D6) <span class="mk">2 marks</span> classes [3, 1]; Outlook: Rain [3,1]; Temp: Cool [1,1], Mild [2,0]; Humidity: Normal [2,1], High [1,0]; Wind: Weak [3,0], Strong [0,1].</li>
       <li><b>Gains after 4</b> <span class="mk">4 marks</span> ${tex(R`H = 0.8113;\ \text{Outlook} = 0;\ \text{Temp} = 0.8113 - \tfrac24(1) = 0.3113;\ \text{Humidity} = 0.8113 - \tfrac34(0.9183) = 0.1226;\ \text{Wind} = 0.8113`)} Best: Wind.</li>
       <li><b>Update with D1</b> (Sunny, Hot, High, Weak, No) <span class="mk">2 marks</span> classes [3, 2]; Sunny [0,1] new; Hot [0,1] new; High [1,1]; Weak [3,1].</li>
       <li><b>Gains after 5</b> <span class="mk">4 marks</span> ${tex(R`H = 0.9710;\ \text{Outlook} = 0.9710 - \tfrac45(0.8113) = 0.3219;\ \text{Temp} = 0.9710 - \tfrac25(1) = 0.5710`)}${tex(R`\text{Humidity} = 0.9710 - (\tfrac35 \cdot 0.9183 + \tfrac25 \cdot 1) = 0.0200;\ \text{Wind} = 0.9710 - \tfrac45(0.8113) = 0.3219`)}</li>
       <li><b>Conclusion</b> <span class="mk">1 mark</span> Best changes from Wind (0.8113) to Temp (0.5710): ID4 would discard the subtree, ID5R would pull Temp up.</li></ol>`,
     tg: { q: 'D5, D10, D4, D6, D1 order-la days varudhu. Root count table vechu 4, 5-aavadhu example-ku appuram naalu attribute gains kandupidinga. Best root attribute maarudhu nu kaattunga.', a: 'Plan: 4-ku appuram table → naalu gains (Wind 0.8113 best) → D1 update (4 cells + class) → 5-ku appuram gains (Temp 0.5710 best) → conclusion ID4 / ID5R.' } },
   { q: 'Derive the total cost of (a) rebuilding a decision tree after every example and (b) updating count tables, for n examples and A attributes. Compute both for n = 14, 100 and 1000 with A = 4, and discuss the consequences for data streams.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>(a) Rebuild</b> <span class="mk">3 marks</span> After example i, all i examples are counted for A attributes: cost A·i. Total ${tex(R`\sum_{i=1}^n A\,i = A\frac{n(n+1)}{2}`)} (Gauss: write the sum forwards and backwards, n columns of n + 1).</li>
       <li><b>(b) Update</b> <span class="mk">2 marks</span> ${T(R`A`)} per example: total ${T(R`A\,n`)}.</li>
       <li><b>Ratio</b> <span class="mk">1 mark</span> ${T(R`\frac{n+1}{2}`)}.</li>
       <li><b>Numbers</b> <span class="mk">4 marks</span> n = 14: 420 vs 56 (7.5 ×); n = 100: 20,200 vs 400 (50.5 ×); n = 1000: 2,002,000 vs 4,000 (500.5 ×).</li>
       <li><b>Consequences</b> <span class="mk">3 marks</span> Rebuild cost grows as n², impossible for unbounded streams; incremental methods keep a constant cost per example and do not store the stream. ID5R adds restructuring only when the best test changes; VFDT avoids restructuring entirely by splitting only when the Hoeffding bound allows.</li></ol>`,
     tg: { q: 'n examples, A attributes-ku (a) ovvoru example-kkum rebuild (b) count tables update — mottha selavu derive pannunga. A = 4, n = 14, 100, 1000-ku kandupidichu streams-ku vilaivugal sollunga.', a: 'Plan: rebuild A·i → Gauss sum A n(n+1)/2 → update A n → ratio (n+1)/2 → moonu n-kkum numbers → n² vs n, streams-ku incremental mattum; ID5R, VFDT points.' } },
   { q: 'State the Hoeffding bound and explain how a Hoeffding tree uses it. For R = 1 and δ = 10⁻⁷ compute ε for n = 100, 1000 and 10000, and the number of examples needed for gaps 0.2, 0.1 and 0.05. What changes for 3 classes?', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Bound</b> <span class="mk">2 marks</span> ${tex(R`P\big(|\bar x_n - \mu| > \varepsilon\big) \le \delta,\qquad \varepsilon = \sqrt{\frac{R^2\ln(1/\delta)}{2n}}`)} for n independent observations of a variable with range R; distribution-free.</li>
       <li><b>Use in VFDT</b> <span class="mk">3 marks</span> At a leaf, ΔG = gain of best − gain of second best. If ΔG &gt; ε, then with probability 1 − δ the best attribute on the stream is also best on infinite data, so split; else wait. Ties: split when ε &lt; τ.</li>
       <li><b>ε values</b> <span class="mk">3 marks</span> ln(10⁷) = 16.1181: ${tex(R`\varepsilon(100) = 0.2839,\quad \varepsilon(1000) = 0.0898,\quad \varepsilon(10000) = 0.0284`)}</li>
       <li><b>Examples needed</b> <span class="mk">3 marks</span> ${tex(R`n^* = \Big\lceil\frac{16.1181}{2\Delta G^2}\Big\rceil:\quad 0.2 \to 202,\quad 0.1 \to 806,\quad 0.05 \to 3224`)}</li>
       <li><b>3 classes</b> <span class="mk">2 marks</span> R = log₂ 3 = 1.585, R² = 2.512: every ε is 1.585 times larger and every n* 2.512 times larger (gap 0.1 → 2025).</li></ol>`,
     tg: { q: 'Hoeffding bound state panni, Hoeffding tree adha epdi use pannum nu explain pannunga. R = 1, δ = 10⁻⁷-ku n = 100, 1000, 10000-ku ε, gaps 0.2, 0.1, 0.05-ku venum examples. 3 classes-ku enna maarum?', a: 'Plan: bound formula, meaning → VFDT split rule (ΔG > ε, tie τ) → ln 10⁷ = 16.1181 → moonu ε → moonu n* (ceil) → 3 classes R = 1.585, ε × 1.585, n* × 2.512.' } },
   { q: 'Write the VFDT (Hoeffding tree) algorithm. Explain the roles of n_min, δ and the tie threshold τ, and discuss its advantages and limitations compared with ID5R.', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol>
       <li><b>Algorithm</b> <span class="mk">5 marks</span> Start with a single leaf with empty counts. For each example (x, y): sort x to a leaf ℓ; update n_ℓ(A=v, y) for all A; if n_ℓ mod n_min = 0 and ℓ is mixed: compute Ḡ for all attributes, X_a best, X_b second, ΔG = Ḡ(X_a) − Ḡ(X_b), ε = √(R² ln(1/δ)/(2n_ℓ)); if ΔG &gt; ε or ε &lt; τ: replace ℓ by a node testing X_a with new empty leaves.</li>
       <li><b>n_min</b> <span class="mk">1 mark</span> gains change little per example; checking every n_min (e.g. 200) saves time.</li>
       <li><b>δ</b> <span class="mk">1 mark</span> the risk of a wrong split; smaller δ → larger ε → more examples before splitting.</li>
       <li><b>τ</b> <span class="mk">1 mark</span> if two attributes are equally good, ΔG may never exceed ε; once ε &lt; τ either choice is acceptable.</li>
       <li><b>Advantages</b> <span class="mk">3 marks</span> one pass, constant time per example, memory independent of n, probabilistic guarantee of closeness to the batch tree on infinite data; ID5R must store examples and restructure.</li>
       <li><b>Limitations</b> <span class="mk">2 marks</span> needs many examples before splitting; never revises a split (no concept drift handling without CVFDT); ID5R gives the exact ID3 tree even on small data.</li></ol>`,
     tg: { q: 'VFDT algorithm ezhudhunga. n_min, δ, τ role explain panni, ID5R-oda compare panni advantages, limitations sollunga.', a: 'Plan: algorithm steps (leaf, counts, every n_min check, ΔG vs ε, τ) → n_min, δ, τ ovvonnum oru line → advantages (one pass, memory, guarantee) → limitations (niraiya examples, drift) → ID5R compare.' } },
   { q: 'Compare ID3, ID4, ID5R/ITI and VFDT in a table: data assumed, what is stored, behaviour when the best test changes, result guaranteed, cost per example, and typical use.', marks: 13, co: 'CO1', k: 'K2',
     a: `<table class="t"><tr><th></th><th>ID3</th><th>ID4</th><th>ID5R / ITI</th><th>VFDT</th></tr>
       <tr><td>Data <span class="mk">2 marks</span></td><td>fixed set</td><td>sequence</td><td>sequence</td><td>unbounded stream</td></tr>
       <tr><td>Stores <span class="mk">2 marks</span></td><td>all examples</td><td>counts at nodes</td><td>counts + examples at leaves</td><td>counts at leaves only</td></tr>
       <tr><td>Best test changes <span class="mk">3 marks</span></td><td>(rebuild)</td><td>replace, discard subtree</td><td>pull up, keep everything</td><td>never revises; splits only when ΔG &gt; ε</td></tr>
       <tr><td>Guarantee <span class="mk">2 marks</span></td><td>ID3 tree</td><td>none; may thrash</td><td>same as ID3 after every example</td><td>close to batch tree on infinite data w.p. 1 − δ</td></tr>
       <tr><td>Cost per example <span class="mk">2 marks</span></td><td>rebuild: grows with n</td><td>small</td><td>small + occasional restructuring</td><td>constant, tiny</td></tr>
       <tr><td>Use <span class="mk">2 marks</span></td><td>offline datasets</td><td>historical</td><td>moderate streams needing the exact tree</td><td>huge fast streams (clicks, sensors)</td></tr></table>`,
     tg: { q: 'ID3, ID4, ID5R/ITI, VFDT-a table-la compare pannunga: data, store panradhu, best test maarum bodhu, guarantee, selavu, use.', a: 'Plan: 6 rows × 4 columns table. Key points: ID4 discard/thrash, ID5R pull-up = ID3, VFDT ΔG > ε, counts at leaves, 1 − δ guarantee.' } },
   { q: 'Write a Python program that receives examples one at a time, updates count tables, recomputes the information gain of every attribute after each example and reports when the best attribute changes. Add a function for the Hoeffding bound and the number of examples needed. Trace your program for the arrival of D1 after D5, D10, D4, D6.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Program</b> <span class="mk">5 marks</span><pre class="cb">import math

def entropy(c):
    t = sum(c); e = 0
    for x in c:
        if x > 0:
            e -= x / t * math.log2(x / t)
    return e

def hoeffding(R, delta, n):
    return math.sqrt(R * R * math.log(1 / delta) / (2 * n))

def n_needed(R, delta, gap):
    return math.ceil(R * R * math.log(1 / delta) / (2 * gap ** 2))

names = ["Outlook", "Temp", "Humidity", "Wind"]
cls = [0, 0]
counts = {a: {} for a in names}
prev = None
def add(row):
    global prev
    *values, play = row
    k = 0 if play == "Yes" else 1
    cls[k] += 1
    for a, v in zip(names, values):
        counts[a].setdefault(v, [0, 0])[k] += 1
    n = sum(cls)
    g = {a: entropy(cls) - sum(sum(c) / n * entropy(c)
         for c in counts[a].values()) for a in names}
    best = max(g, key=g.get) if entropy(cls) > 0 else None
    if best and best != prev:
        print("best test is now", best)
        prev = best
    return g</pre></li>
       <li><b>Explanation</b> <span class="mk">2 marks</span> counts = sufficient statistics; one cell per attribute changes; gains from counts; change detected by comparing with prev; Hoeffding uses ln.</li>
       <li><b>Trace before D1</b> <span class="mk">2 marks</span> cls = [3, 1]; Wind Weak [3,0], Strong [0,1]; best = Wind (0.8113).</li>
       <li><b>Trace D1</b> <span class="mk">3 marks</span> cls → [3, 2]; Sunny [0,1], Hot [0,1], High [1,1], Weak [3,1]; n = 5; gains Outlook 0.3219, Temp 0.4 → 0.5710, Humidity 0.0200, Wind 0.3219; prints "best test is now Temp".</li>
       <li><b>Hoeffding</b> <span class="mk">1 mark</span> hoeffding(1, 1e-7, 100) = 0.2839; n_needed(1, 1e-7, 0.1) = 806.</li></ol>`,
     tg: { q: 'Examples oru oru-aa vaangi, count tables update panni, ovvoru example-kkum appuram ella attribute gain-um kandupidichu, best maarina sollura Python program ezhudhunga. Hoeffding bound, venum examples functions serunga. D5, D10, D4, D6-ku appuram D1 varradha trace pannunga.', a: 'Plan: entropy, hoeffding (ln!), n_needed (ceil) functions → add(row): cls, counts +1, gains, best vs prev → explanation → trace: before [3,1] Wind → D1 update → gains → Temp print → Hoeffding numbers.' } },
   { q: 'For the full Play Tennis data (14 days) the gains are Outlook 0.2467, Humidity 0.1518, Wind 0.0481 and Temp 0.0292. (a) Would a Hoeffding tree with R = 1 and δ = 10⁻⁷ split the root after these 14 days? (b) How many examples with the same gains would it need? (c) Repeat (a) and (b) with δ = 0.05. (d) Discuss what this shows about Hoeffding trees versus ID3 and ID5R on small data.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Gap</b> <span class="mk">1 mark</span> ${T(R`\Delta G = 0.2467 - 0.1518 = 0.0949`)} (Outlook vs Humidity).</li>
       <li><b>(a)</b> <span class="mk">3 marks</span> ${tex(R`\varepsilon(14) = \sqrt{\frac{16.1181}{28}} = \sqrt{0.5756} = 0.7587 > 0.0949 \Rightarrow \text{wait}`)}</li>
       <li><b>(b)</b> <span class="mk">3 marks</span> ${tex(R`n^* = \Big\lceil \frac{16.1181}{2 \times 0.0949^2} \Big\rceil = \lceil 894.9 \rceil = 895`)}</li>
       <li><b>(c)</b> <span class="mk">3 marks</span> ${tex(R`\ln 20 = 2.9957,\quad \varepsilon(14) = \sqrt{2.9957/28} = 0.3271 > 0.0949 \Rightarrow \text{wait};\quad n^* = \lceil 2.9957 / 0.01801 \rceil = 167`)}</li>
       <li><b>(d)</b> <span class="mk">3 marks</span> ID3 and ID5R choose Outlook from 14 examples, with no guarantee that it is right for the population. The Hoeffding tree refuses to split until the evidence is strong: it is designed for large streams and wastes nothing there, but on small data it may never split. Larger δ (more risk) lowers the requirement.</li></ol>`,
     tg: { q: '14 days Play Tennis gains Outlook 0.2467, Humidity 0.1518, Wind 0.0481, Temp 0.0292. (a) R = 1, δ = 10⁻⁷ Hoeffding tree root-a split pannumaa? (b) Same gains-oda evlo examples venum? (c) δ = 0.05-ku (a), (b). (d) Chinna data-la Hoeffding tree vs ID3, ID5R discuss.', a: 'Plan: gap 0.0949 → ε(14) = 0.7587 > gap → wait → n* = 895 → δ = 0.05: ln 20 = 2.9957, ε = 0.3271, n* = 167 → discussion: ID3/ID5R guarantee illaama choose; Hoeffding uruthi varum varaikkum wait; δ trade-off.' } },
  ],
 },

 anims: {
  /* NEW WORD: count table. The days arrive one by one; the root count table and the gain bars update; changes of the best test are lit */
  stream(el){
    const lines = ['<b>1 · Day t arrives</b>: read its values and its class', T(R`n_k \leftarrow n_k + 1 \quad (\text{class count})`), T(R`n_{A=v,\,k} \leftarrow n_{A=v,\,k} + 1 \quad \text{for every attribute } A`),
      T(R`H(S) = -\sum_k \tfrac{n_k}{n}\log_2\tfrac{n_k}{n}`), T(R`\text{Gain}(A) = H(S) - \sum_v \tfrac{n_v}{n}H(S_v) \quad \text{for every } A`), T(R`A^* = \arg\max_A \text{Gain}(A)`),
      '<b>If A* changed</b>: ID4 replaces the test (discards the subtree); ID5R pulls A* up'];
    const dayCard = s => `<div class="gcard on" style="min-width:150px"><div class="gt">${L2s('Arriving', 'Varudhu')}: D${s.d}</div><div class="gs">${s.row.slice(0, 4).join(' · ')}</div>${yn(s.y === 0 ? 1 : 0, s.y === 1 ? 1 : 0)}<div class="gs">${L2s('class', 'class')}: <b style="color:${s.y ? 'var(--red)' : 'var(--acc)'}">${s.row[4]}</b></div></div>`;
    const pic = s => `<div class="pickrow" style="align-items:flex-start;flex-wrap:wrap">${dayCard(s)}<div>${countHtml(s, s.row)}</div><div style="min-width:240px"><div class="lhead">${L2s('Gains at the root', 'Root-la gains')}</div>${gainBars(s.g, s.best, 1)}${s.changed ? `<div class="zverdict z-bad" style="margin-top:6px">${L2s(`Best test CHANGED to <b>${s.best}</b>`, `Best test <b>${s.best}</b>-ku MAARICHU`)}</div>` : s.first ? `<div class="zverdict z-mid" style="margin-top:6px">${L2s(`First test: <b>${s.best}</b>`, `First test: <b>${s.best}</b>`)}</div>` : ''}</div></div>`;
    const frames = [{ pic: `<div class="pickrow">${L2s('The root starts with empty count tables. The days will arrive in the order', 'Root empty count tables-oda aarambikkudhu. Days varra order')}: <b>${ARR.map(d => 'D' + d).join(', ')}</b></div>`, upto: 1, on: 0, vars: [lv('n', L2s('examples seen', 'paatha examples'), '0', L2s('nothing yet', 'innum edhuvum illa'), true)],
      cap: ['Before any example the tree knows nothing. Press <b>Next step</b>: each step is one arriving day.', 'Endha example-um varaadha munnaadi tree-ku onnum theriyaadhu. <b>Next step</b> press pannunga: ovvoru step-um oru vandha day.'] }];
    SA.forEach(s => {
      const prevBest = s.n > 1 ? SA.slice(0, s.n - 1).reverse().find(x => x.best) : null;
      const vars = [lv('n', L2s('examples seen', 'paatha examples'), String(s.n), L2s('one more than before', 'munnaadi-a vida onnu adhigam')), lv('[Yes, No]', L2s('class counts at the root', 'root-la class counts'), `[${s.cls.join(', ')}]`, `${s.row[4]} +1`, true), lv('H(S)', L2s('entropy of the root', 'root entropy'), f4(s.h), `H([${s.cls.join(',')}])`)]
        .concat(NAMES.map(a => lv(`Gain(${a})`, L2s('from the count table', 'count table-la irundhu'), f4(s.g[a]), Object.entries(s.cnt[a]).map(([v, c]) => `${v}[${c.join(',')}]`).join(' '), s.best === a)));
      const capEn = !s.best ? `D${s.d} (${s.row[4]}) arrives. All examples so far are ${s.row[4]}: the node is <b>pure</b> (H = 0), so every gain is 0 and no test is needed.`
        : s.first ? `D${s.d} (${s.row[4]}) makes the node mixed: H = ${f4(s.h)}. The counts give <b>${s.best}</b> the largest gain (${f4(s.g[s.best])}): the first test.`
        : s.changed ? `D${s.d} (${s.row[4]}) arrives. Now <b>${s.best}</b> (${f4(s.g[s.best])}) beats ${prevBest.best} (${f4(s.g[prevBest.best])}): <b>the best test changes</b>. ID4 would discard the subtree; ID5R pulls ${s.best} up.`
        : `D${s.d} (${s.row[4]}) arrives: +1 in four cells. <b>${s.best}</b> is still best (${f4(s.g[s.best])}), so the tree keeps its root test.${s.n === 14 ? ' These are exactly the ID3 gains on all 14 days.' : ''}`;
      const capTg = !s.best ? `D${s.d} (${s.row[4]}) varudhu. Ippo varaikkum ellame ${s.row[4]}: node <b>pure</b> (H = 0), so ella gain-um 0, test venaam.`
        : s.first ? `D${s.d} (${s.row[4]}) node-a mix aakkudhu: H = ${f4(s.h)}. Counts padi <b>${s.best}</b>-ku periya gain (${f4(s.g[s.best])}): first test.`
        : s.changed ? `D${s.d} (${s.row[4]}) varudhu. Ippo <b>${s.best}</b> (${f4(s.g[s.best])}) ${prevBest.best}-a (${f4(s.g[prevBest.best])}) jeyikkudhu: <b>best test maarudhu</b>. ID4 subtree-a thookki podum; ID5R ${s.best}-a mela izhukkum.`
        : `D${s.d} (${s.row[4]}) varudhu: naalu cells-la +1. <b>${s.best}</b> innum best (${f4(s.g[s.best])}), so root test maaradhu.${s.n === 14 ? ' Idhu sariyaa 14 days-la ID3 gains.' : ''}`;
      frames.push({ pic: pic(s), upto: s.best ? (s.changed || s.first ? 7 : 6) : 4, on: s.changed || s.first ? [5, 6] : s.best ? [1, 2, 4] : [1, 2, 3], vars, cap: [capEn, capTg] });
    });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3600 });
  },

  /* ID5R pull-up at step 7: Temp root → Outlook root by transposition, then the Rain branch is tidied (Wind) */
  pullup(el){
    const node = (t, cls) => `<div class="tnode${cls ? ' ' + cls : ''}">${t}</div>`;
    const tree = (root, kids) => `<div class="tree">${node(root.t, root.c)}<div class="tkids">${kids.map(k => `<div class="tbranch"><span class="elab">${k.e}</span>${k.sub || node(k.t, k.c)}</div>`).join('')}</div></div>`;
    const leafY = t => ({ t, c: 'leaf yes' }), leafN = t => ({ t, c: 'leaf' });
    const lines = ['<b>Before D3</b> (6 days): root Temp, ' + T(R`\text{Gain(Temp)} = 0.5850`), '<b>D3 arrives</b> (Overcast, Hot, High, Weak, Yes): counts on its path +1', T(R`\text{root: Outlook } 0.3995 > \text{Temp } 0.2917`),
      '<b>ID4</b>: replace Temp by Outlook, discard everything below', '<b>ID5R move 1</b>: under every Temp branch, test Outlook', '<b>ID5R move 2</b>: transpose the two levels (same cells)',
      T(R`\text{Rain} = [1{+}2,\ 1{+}0] = [3,1],\ \text{Sunny} = [0,1],\ \text{Overcast} = [2,0]`), '<b>Tidy</b>: pure branches become leaves; Rain picks its own best test', T(R`\text{Rain: Wind } 0.8113 > \text{Temp } 0.3113 > \text{Humidity } 0.1226`), '<b>Result = ID3 tree on the 7 days</b>'];
    const cellGrid = `<table class="t mini"><tr><th>Temp \\ Outlook</th><th>Rain</th><th>Sunny</th><th>Overcast</th></tr><tr><td>Cool</td><td>[1, 1]</td><td>—</td><td>—</td></tr><tr><td>Mild</td><td>[2, 0]</td><td>—</td><td>[1, 0]</td></tr><tr><td>Hot</td><td>—</td><td>[0, 1]</td><td>[1, 0]</td></tr></table>`;
    const before = tree({ t: 'Temp? [4,2]' }, [{ e: 'Cool', sub: tree({ t: 'Wind? [1,1]' }, [{ e: 'Weak', ...leafY('Yes') }, { e: 'Strong', ...leafN('No') }]) }, { e: 'Mild', ...leafY('Yes [3,0]') }, { e: 'Hot', ...leafN('No [0,1]') }]);
    const afterD3 = tree({ t: 'Temp? [5,2]' }, [{ e: 'Cool', sub: tree({ t: 'Wind? [1,1]' }, [{ e: 'Weak', ...leafY('Yes') }, { e: 'Strong', ...leafN('No') }]) }, { e: 'Mild', ...leafY('Yes [3,0]') }, { e: 'Hot', t: 'mixed [1,1] ← D3', c: 'leaf' }]);
    const id4 = tree({ t: 'Outlook? [5,2]' }, [{ e: 'Sunny', t: '? (empty)', c: 'leaf' }, { e: 'Overcast', t: '? (empty)', c: 'leaf' }, { e: 'Rain', t: '? (empty)', c: 'leaf' }]);
    const move1 = tree({ t: 'Temp?' }, [{ e: 'Cool', sub: tree({ t: 'Outlook?' }, [{ e: 'Rain', t: '[1,1]', c: 'leaf' }]) }, { e: 'Mild', sub: tree({ t: 'Outlook?' }, [{ e: 'Rain', ...leafY('[2,0]') }, { e: 'Overcast', ...leafY('[1,0]') }]) }, { e: 'Hot', sub: tree({ t: 'Outlook?' }, [{ e: 'Sunny', ...leafN('[0,1]') }, { e: 'Overcast', ...leafY('[1,0]') }]) }]);
    const move2 = tree({ t: 'Outlook? [5,2]' }, [{ e: 'Rain [3,1]', sub: tree({ t: 'Temp?' }, [{ e: 'Cool', t: '[1,1]', c: 'leaf' }, { e: 'Mild', ...leafY('[2,0]') }]) }, { e: 'Sunny [0,1]', sub: tree({ t: 'Temp?' }, [{ e: 'Hot', ...leafN('[0,1]') }]) }, { e: 'Overcast [2,0]', sub: tree({ t: 'Temp?' }, [{ e: 'Mild', ...leafY('[1,0]') }, { e: 'Hot', ...leafY('[1,0]') }]) }]);
    const tidy = tree({ t: 'Outlook? [5,2]' }, [{ e: 'Sunny', ...leafN('No [0,1]') }, { e: 'Overcast', ...leafY('Yes [2,0]') }, { e: 'Rain [3,1]', sub: tree({ t: 'Temp? (to be replaced)' }, [{ e: 'Cool', t: '[1,1]', c: 'leaf' }, { e: 'Mild', ...leafY('[2,0]') }]) }]);
    const final = tree({ t: 'Outlook? [5,2]' }, [{ e: 'Sunny', ...leafN('No') }, { e: 'Overcast', ...leafY('Yes') }, { e: 'Rain', sub: tree({ t: 'Wind? [3,1]' }, [{ e: 'Weak', ...leafY('Yes [3,0]') }, { e: 'Strong', ...leafN('No [0,1]') }]) }]);
    const P = (t, extra) => `<div class="pickrow" style="align-items:flex-start;flex-wrap:wrap"><div>${t}</div>${extra ? `<div>${extra}</div>` : ''}</div>`;
    const gv = (o, t, hot) => [lv('Gain(Outlook)', L2s('root gain from the counts', 'counts-la irundhu root gain'), o, '', hot), lv('Gain(Temp)', L2s('root gain from the counts', 'counts-la irundhu root gain'), t, '')];
    const frames = [
      { pic: P(before), upto: 1, on: 0, vars: gv('0.3774', '0.5850').concat([lv('[Yes, No]', L2s('root class counts', 'root class counts'), '[4, 2]', 'D5 D10 D4 D6 D1 D12')]),
        cap: ['After 6 days ID5R has the ID3 tree: root <b>Temp</b>; Cool [1,1] is split by Wind; Mild is all Yes; Hot is No.', '6 days-ku appuram ID5R-kitta ID3 tree irukku: root <b>Temp</b>; Cool [1,1] Wind-aal split; Mild ellam Yes; Hot No.'] },
      { pic: P(afterD3), upto: 3, on: [1, 2], vars: gv('0.3995', '0.2917', true).concat([lv('[Yes, No]', L2s('root class counts', 'root class counts'), '[5, 2]', '+1 Yes (D3)')]),
        cap: ['<b>D3 = (Overcast, Hot, High, Weak, Yes)</b> goes down the Hot branch, which becomes mixed. At the root the counts now give Outlook 0.3995 &gt; Temp 0.2917: Outlook should be the root.', '<b>D3 = (Overcast, Hot, High, Weak, Yes)</b> Hot branch vazhiya pogudhu, adhu mix aagudhu. Root-la ippo counts padi Outlook 0.3995 &gt; Temp 0.2917: Outlook root aaganum.'] },
      { pic: P(id4), upto: 4, on: 3, vars: [lv(L2s('lost', 'poyidichu'), L2s('examples whose information below the root is thrown away', 'root-ku keezha information thookki podapatta examples'), '7', L2s('ID4 does not store examples', 'ID4 examples store pannaadhu'), true)],
        cap: ['<b>ID4</b> would simply put Outlook at the root and start every branch empty: everything learnt below the root from 7 days is lost.', '<b>ID4</b> Outlook-a root-la vechu ovvoru branch-ayum empty-aa aarambikkum: 7 days-la root-ku keezha kathukkittadhu ellam poyidum.'] },
      { pic: P(move1, cellGrid), upto: 5, on: 4, vars: [lv('cells', L2s('counts n(Temp, Outlook, class)', 'counts n(Temp, Outlook, class)'), '5 cells', L2s('read from the leaves', 'leaves-la irundhu'), true)],
        cap: ['<b>ID5R, move 1:</b> inside every Temp branch, make Outlook the test (the same pull-up, done recursively). The leaves now hold the cells of the Temp × Outlook table.', '<b>ID5R, move 1:</b> ovvoru Temp branch-kkulla-yum Outlook-a test aakkudhu (adhe pull-up, recursive-aa). Ippo leaves-la Temp × Outlook table cells irukku.'] },
      { pic: P(move2, cellGrid), upto: 7, on: [5, 6], vars: [lv('Rain', L2s('sum of the Rain cells', 'Rain cells sum'), '[3, 1]', '[1,1] + [2,0]', true), lv('Sunny', L2s('sum of the Sunny cells', 'Sunny cells sum'), '[0, 1]', '[0,1]'), lv('Overcast', L2s('sum of the Overcast cells', 'Overcast cells sum'), '[2, 0]', '[1,0] + [1,0]')],
        cap: ['<b>Move 2: transpose.</b> Swap the two levels: Outlook on top, Temp below. Read the same table by columns instead of rows. No example is lost; the new node counts are sums of cells.', '<b>Move 2: transpose.</b> Rendu levels-a swap: Outlook mela, Temp keezha. Adhe table-a rows-ku badhila columns-aa padikkurom. Endha example-um poagala; pudhu node counts = cells sum.'] },
      { pic: P(tidy), upto: 9, on: [7, 8], vars: [lv('Rain: Wind', L2s('gain inside the Rain branch', 'Rain branch-kkulla gain'), '0.8113', 'Weak [3,0], Strong [0,1]', true), lv('Rain: Temp', L2s('gain inside the Rain branch', 'Rain branch-kkulla gain'), '0.3113', 'Cool [1,1], Mild [2,0]'), lv('Rain: Humidity', L2s('gain inside the Rain branch', 'Rain branch-kkulla gain'), '0.1226', 'Normal [2,1], High [1,0]')],
        cap: ['<b>Tidy:</b> Sunny [0,1] and Overcast [2,0] are pure → leaves. In Rain [3,1] the test Temp is not the best: Wind (0.8113) is. So ID5R pulls Wind up inside Rain, the same way.', '<b>Sari panradhu:</b> Sunny [0,1], Overcast [2,0] pure → leaves. Rain [3,1]-la Temp best illa: Wind (0.8113) dhaan. So ID5R Rain-kkulla Wind-a adhe maadhiri mela izhukkum.'] },
      { pic: P(final), upto: 10, on: 9, vars: [lv('root', L2s('test at the root', 'root test'), 'Outlook', 'Gain 0.3995 (max)', true), lv('Rain', L2s('test in the Rain branch', 'Rain branch test'), 'Wind', 'Gain 0.8113 (max)')],
        cap: ['<b>Result:</b> Outlook → Sunny: No, Overcast: Yes, Rain: Wind. This is exactly the tree ID3 builds from these 7 days, and nothing had to be re-read or thrown away.', '<b>Result:</b> Outlook → Sunny: No, Overcast: Yes, Rain: Wind. Indha 7 days-la ID3 kattura sariyaana adhe tree; edhaiyum thirumba padikkavo thookki podavo vendiyadhilla.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 4000 });
  },

  /* NEW WORD: Hoeffding bound. ε shrinks as n grows; split when it drops below the gap 0.1 */
  hoeffding(el){
    const L = Math.log(1e7);
    const lines = [T(R`\varepsilon(n) = \sqrt{\frac{R^2\ln(1/\delta)}{2n}},\quad R = 1,\ \delta = 10^{-7}`), T(R`\ln(10^7) = 16.1181`), T(R`n = 14:\ \varepsilon = \sqrt{16.1181/28} = 0.7587`), T(R`n = 100:\ \varepsilon = \sqrt{16.1181/200} = 0.2839`),
      T(R`n = 500:\ \varepsilon = \sqrt{16.1181/1000} = 0.1270`), T(R`n = 805:\ \varepsilon = 0.10006 > 0.1 \ \text{(still wait)}`), T(R`n = 806:\ \varepsilon = 0.09999 < 0.1 \Rightarrow \text{split}`), T(R`n^* = \lceil 16.1181 / (2 \times 0.1^2) \rceil = 806`)];
    const mini = n => host => MK.plot(host.querySelector('.mp'), { x: [0, 1200], y: [0, 0.8], w: 420, h: 230, xlabel: 'n', ylabel: 'ε', fns: [{ f: x => x > 0 ? hoeff(1, 1e-7, x) : NaN, color: '#2e44b8', width: 3 }], hlines: [{ y: 0.1, label: 'gap 0.1' }],
      bands: [{ x1: 0, x2: 806, color: '#c9403a' }, { x1: 806, x2: 1200, color: '#0f766e' }], points: n ? [{ x: n, y: hoeff(1, 1e-7, n), label: 'ε = ' + f4(hoeff(1, 1e-7, n)) }] : [] });
    const pic = (n, verdict) => `<div class="pickrow"><div class="miniplot"><div class="lhead">${L2s('ε against n (red: wait, green: split)', 'ε vs n (red: wait, green: split)')}</div><div class="mp"></div></div>${verdict ? `<div class="zverdict ${verdict[0]}" style="max-width:260px">${verdict[1]}</div>` : ''}</div>`;
    const V = (n, hot) => [lv('n', L2s('examples seen at the leaf', 'leaf-la paatha examples'), String(n), ''), lv('ε', L2s('Hoeffding bound', 'Hoeffding bound'), f4(hoeff(1, 1e-7, n)), `√(16.1181 / ${2 * n})`, hot), lv('ΔG', L2s('observed gap of the best two gains', 'best rendu gains paatha gap'), '0.1', L2s('given', 'kuduthadhu'))];
    const frames = [
      { pic: pic(0), after: mini(0), upto: 2, on: [0, 1], vars: [lv('ln(1/δ)', L2s('natural log of 10⁷', '10⁷-oda natural log'), '16.1181', '7 × 2.302585', true)],
        cap: ['The bound for two classes (R = 1) and risk δ = 10⁻⁷. First compute ln(1/δ) = 16.1181 (natural log).', 'Rendu classes (R = 1), risk δ = 10⁻⁷-ku bound. Modhalla ln(1/δ) = 16.1181 (natural log).'] },
      { pic: pic(14, ['z-bad', L2s('❌ ε = 0.759 ≫ 0.1: wait', '❌ ε = 0.759 ≫ 0.1: wait')]), after: mini(14), upto: 3, on: 2, vars: V(14, true),
        cap: ['With only 14 examples (like Play Tennis) ε = 0.7587: a lead of 0.1 could easily be luck. <b>Wait.</b>', '14 examples (Play Tennis maadhiri)-la ε = 0.7587: 0.1 munnilai easy-aa luck-aa irukkalaam. <b>Wait.</b>'] },
      { pic: pic(100, ['z-bad', L2s('❌ ε = 0.284 > 0.1: wait', '❌ ε = 0.284 > 0.1: wait')]), after: mini(100), upto: 4, on: 3, vars: V(100, true),
        cap: ['n = 100: ε = 0.2839. Still bigger than the gap.', 'n = 100: ε = 0.2839. Innum gap-a vida periyadhu.'] },
      { pic: pic(500, ['z-bad', L2s('❌ ε = 0.127 > 0.1: wait', '❌ ε = 0.127 > 0.1: wait')]), after: mini(500), upto: 5, on: 4, vars: V(500, true),
        cap: ['n = 500: ε = 0.1270. Getting close.', 'n = 500: ε = 0.1270. Kitta varudhu.'] },
      { pic: pic(805, ['z-mid', L2s('⚠ ε = 0.10006: just above 0.1, still wait', '⚠ ε = 0.10006: 0.1-ku konjam mela, innum wait')]), after: mini(805), upto: 6, on: 5, vars: V(805, true),
        cap: ['n = 805: ε = 0.10006, a hair above the gap. Still <b>wait</b>.', 'n = 805: ε = 0.10006, gap-ku konjam mela. Innum <b>wait</b>.'] },
      { pic: pic(806, ['z-ok', L2s('✅ ε = 0.09999 < 0.1: split!', '✅ ε = 0.09999 < 0.1: split!')]), after: mini(806), upto: 8, on: [6, 7], vars: V(806, true).concat([lv('n*', L2s('first n that allows the split', 'split-a allow panra first n'), '806', '⌈805.9⌉')]),
        cap: ['n = 806: ε drops below 0.1. With probability 1 − 10⁻⁷ the best attribute is truly best: <b>split</b>. The formula gives the same n* directly: ⌈16.1181 / 0.02⌉ = 806.', 'n = 806: ε 0.1-ku keezha pogudhu. 1 − 10⁻⁷ probability-la best attribute nijamaave best: <b>split</b>. Formula-vum adhe n* kudukkum: ⌈16.1181 / 0.02⌉ = 806.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3600 });
  },

  /* code trace: add_example(D1) and gains() line by line */
  codetrace(el){
    const code = ['def add_example(cls, counts, row, label):', '    cls[label] += 1', '    for a, v in zip(names, row):', '        counts[a].setdefault(v, [0, 0])', '        counts[a][v][label] += 1', '',
      'def gains(cls, counts):', '    n = sum(cls)', '    g = {}', '    for a in names:', '        after = 0', '        for c in counts[a].values():', '            after = after + sum(c) / n * entropy(c)', '        g[a] = entropy(cls) - after', '    return g', '',
      'add_example(cls, counts, ["Sunny", "Hot", "High", "Weak"], 1)', 'g = gains(cls, counts)', 'best = max(g, key=g.get)'].map(esc2);
    const T0 = { Outlook: { Rain: [3, 1] }, Temp: { Cool: [1, 1], Mild: [2, 0] }, Humidity: { Normal: [2, 1], High: [1, 0] }, Wind: { Weak: [3, 0], Strong: [0, 1] } };
    const T1 = { Outlook: { Rain: [3, 1], Sunny: [0, 1] }, Temp: { Cool: [1, 1], Mild: [2, 0], Hot: [0, 1] }, Humidity: { Normal: [2, 1], High: [1, 1] }, Wind: { Weak: [3, 1], Strong: [0, 1] } };
    const tbl = (t, hot) => `<table class="t mini"><tr><th>a</th><th>counts[a]</th></tr>${NAMES.map(a => `<tr${hot && hot[0] === a ? ' style="background:#fde68a"' : ''}><td>${a}</td><td>${Object.entries(t[a]).map(([v, c]) => `${v} [${c.join(', ')}]`).join(' · ')}</td></tr>`).join('')}</table>`;
    const mid = (a) => { const t = {}; NAMES.forEach((x, i) => { t[x] = NAMES.indexOf(a) >= i ? T1[x] : T0[x]; }); return t; };
    const pic = (t, maths, hot, out) => `${tbl(t, hot)}<div class="lhead" style="margin-top:8px">${L2s('What this line means in maths', 'Indha line maths-la enna')}</div><div class="fbox">${maths}</div>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const f = (on, t, maths, vars, cap, hot, out) => ({ on, pic: pic(t, maths, hot, out), vars, cap });
    const CLS = (v, c, hot) => lv('cls', L2s('class counts [Yes, No]', 'class counts [Yes, No]'), v, c, hot);
    const A = (a, v, hot) => lv('a, v', L2s('attribute and the value of D1 for it', 'attribute, adhukku D1-oda value'), `${a}, ${v}`, 'zip(names, row)', hot);
    const N = lv('n', L2s('examples seen', 'paatha examples'), '5', 'sum([3, 2])');
    const AF = (v, calc, hot) => lv('after', L2s('weighted entropy after splitting on a', 'a-vaal split panna appuram weighted entropy'), v, calc, hot);
    const G = (s, hot) => lv('g', L2s('gains so far', 'ippo varaikkum gains'), s, '', hot);
    const frames = [
      f(16, T0, T(R`\text{D1} = (\text{Sunny, Hot, High, Weak}),\ \text{label} = 1 \ (\text{No})`), [CLS('[3, 1]', 'after D5, D10, D4, D6'), lv('label', L2s('class of D1: 1 = No', 'D1 class: 1 = No'), '1', 'Play = No', true)], ['Call <code>add_example</code> with D1. Its class is No, so <code>label = 1</code>.', 'D1-oda <code>add_example</code> call. Class No, so <code>label = 1</code>.']),
      f(1, T0, T(R`n_{No}: 1 \to 2`), [CLS('[3, 2]', '[3, 1] + No', true)], ['<code>cls[label] += 1</code>: the No count goes from 1 to 2. Classes are now [3, 2].', '<code>cls[label] += 1</code>: No count 1-la irundhu 2. Ippo classes [3, 2].']),
      f(4, mid('Outlook'), T(R`n_{\text{Outlook=Sunny, No}}: 0 \to 1`), [CLS('[3, 2]', ''), A('Outlook', 'Sunny', true)], ['Outlook = Sunny is a new value: <code>setdefault</code> creates [0, 0], then the No cell becomes 1.', 'Outlook = Sunny pudhu value: <code>setdefault</code> [0, 0] create pannum, appuram No cell 1 aagum.'], ['Outlook']),
      f(4, mid('Temp'), T(R`n_{\text{Temp=Hot, No}}: 0 \to 1`), [CLS('[3, 2]', ''), A('Temp', 'Hot', true)], ['Temp = Hot is also new: Hot [0, 1].', 'Temp = Hot-um pudhusu: Hot [0, 1].'], ['Temp']),
      f(4, mid('Humidity'), T(R`n_{\text{Humidity=High, No}}: 0 \to 1`), [CLS('[3, 2]', ''), A('Humidity', 'High', true)], ['Humidity = High already exists: [1, 0] → [1, 1].', 'Humidity = High already irukku: [1, 0] → [1, 1].'], ['Humidity']),
      f(4, T1, T(R`n_{\text{Wind=Weak, No}}: 0 \to 1`), [CLS('[3, 2]', ''), A('Wind', 'Weak', true)], ['Wind = Weak: [3, 0] → [3, 1]. Four cells changed, one per attribute; nothing else was read.', 'Wind = Weak: [3, 0] → [3, 1]. Naalu cells maarichu, ovvoru attribute-kkum onnu; vera edhuvum padikkala.'], ['Wind']),
      f(7, T1, T(R`n = 3 + 2 = 5,\quad H(S) = H([3,2]) = 0.9710`), [CLS('[3, 2]', ''), Object.assign({}, N, { hot: true })], ['Now <code>gains</code>: <code>n = sum(cls)</code> = 5. The entropy of the root is H([3, 2]) = 0.9710.', 'Ippo <code>gains</code>: <code>n = sum(cls)</code> = 5. Root entropy H([3, 2]) = 0.9710.']),
      f(12, T1, T(R`\text{Outlook: } \tfrac45(0.8113) + \tfrac15(0) = 0.6490`), [N, lv('a', 'attribute', 'Outlook', ''), AF('0.6490', 'Rain 4/5 × 0.8113 + Sunny 1/5 × 0', true)], ['a = Outlook: Rain [3, 1] adds 4/5 × 0.8113 = 0.6490; Sunny [0, 1] is pure and adds 0.', 'a = Outlook: Rain [3, 1] 4/5 × 0.8113 = 0.6490 add; Sunny [0, 1] pure, 0 add.'], ['Outlook']),
      f(13, T1, T(R`\text{Gain(Outlook)} = 0.9710 - 0.6490 = 0.3219`), [N, AF('0.6490', ''), G('{Outlook: 0.3219}', true)], ['<code>g["Outlook"] = 0.9710 − 0.6490 = 0.3219</code>.', '<code>g["Outlook"] = 0.9710 − 0.6490 = 0.3219</code>.'], ['Outlook']),
      f(12, T1, T(R`\text{Temp: } \tfrac25(1) + \tfrac25(0) + \tfrac15(0) = 0.4`), [N, lv('a', 'attribute', 'Temp', ''), AF('0.4', 'Cool 2/5 × 1 + Mild 0 + Hot 0', true)], ['a = Temp: Cool [1, 1] adds 2/5 × 1 = 0.4; Mild [2, 0] and Hot [0, 1] are pure. after = 0.4.', 'a = Temp: Cool [1, 1] 2/5 × 1 = 0.4 add; Mild [2, 0], Hot [0, 1] pure. after = 0.4.'], ['Temp']),
      f(13, T1, T(R`\text{Gain(Temp)} = 0.9710 - 0.4 = 0.5710`), [N, AF('0.4', ''), G('{Outlook: 0.3219, Temp: 0.5710}', true)], ['<code>g["Temp"] = 0.5710</code>: much higher.', '<code>g["Temp"] = 0.5710</code>: romba adhigam.'], ['Temp']),
      f(13, T1, T(R`\text{Humidity: } 0.9710 - \big(\tfrac35(0.9183) + \tfrac25(1)\big) = 0.0200`), [N, AF('0.9510', '0.5510 + 0.4'), G('… Humidity: 0.0200', true)], ['a = Humidity: after = 3/5 × 0.9183 + 2/5 × 1 = 0.9510, gain 0.0200.', 'a = Humidity: after = 3/5 × 0.9183 + 2/5 × 1 = 0.9510, gain 0.0200.'], ['Humidity']),
      f(13, T1, T(R`\text{Wind: } 0.9710 - \tfrac45(0.8113) = 0.3219`), [N, AF('0.6490', 'Weak 4/5 × 0.8113'), G('… Wind: 0.3219', true)], ['a = Wind: Weak [3, 1] gives after = 0.6490; gain 0.3219 (it was 0.8113 before D1).', 'a = Wind: Weak [3, 1] → after = 0.6490; gain 0.3219 (D1-ku munnaadi 0.8113).'], ['Wind']),
      f(14, T1, T(R`g = \{0.3219,\ 0.5710,\ 0.0200,\ 0.3219\}`), [G('{Outlook: 0.3219, Temp: 0.5710, Humidity: 0.0200, Wind: 0.3219}', true)], ['<code>return g</code>: all four gains, computed only from the counts.', '<code>return g</code>: naalu gains-um, counts-la irundhu mattum.']),
      f(18, T1, T(R`A^* = \arg\max = \text{Temp}\ \ (\text{was Wind})`), [lv('best', L2s('attribute with the largest gain', 'periya gain attribute'), 'Temp', 'max(g, key=g.get)', true)], ['<code>best = max(g, key=g.get)</code> = <b>Temp</b>. Before D1 it was Wind, so the root test must change: ID4 replaces, ID5R pulls Temp up.', '<code>best = max(g, key=g.get)</code> = <b>Temp</b>. D1-ku munnaadi Wind, so root test maaranum: ID4 replace, ID5R Temp-a mela izhukkum.'], undefined, 'best = Temp'),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 3000 });
  },
 },
});
})();
