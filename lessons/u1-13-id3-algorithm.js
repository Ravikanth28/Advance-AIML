/* Topic 13 · The ID3 algorithm (Unit I · Decision trees · CO1) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* Play Tennis (Mitchell, Machine Learning, Table 3.2): 14 days, 9 Yes and 5 No */
const NAMES = ['Outlook', 'Temp', 'Humidity', 'Wind'];
const VALS = [['Sunny', 'Overcast', 'Rain'], ['Hot', 'Mild', 'Cool'], ['High', 'Normal'], ['Weak', 'Strong']];
const RAW = [['Sunny','Hot','High','Weak','No'],['Sunny','Hot','High','Strong','No'],['Overcast','Hot','High','Weak','Yes'],['Rain','Mild','High','Weak','Yes'],
  ['Rain','Cool','Normal','Weak','Yes'],['Rain','Cool','Normal','Strong','No'],['Overcast','Cool','Normal','Strong','Yes'],['Sunny','Mild','High','Weak','No'],
  ['Sunny','Cool','Normal','Weak','Yes'],['Rain','Mild','Normal','Weak','Yes'],['Sunny','Mild','Normal','Strong','Yes'],['Overcast','Mild','High','Strong','Yes'],
  ['Overcast','Hot','Normal','Weak','Yes'],['Rain','Mild','High','Strong','No']];
const ROWS = RAW.map((r, i) => ({ d: 'D' + (i + 1), a: r.slice(0, 4), y: r[4] }));
/* five new days with their real answers (a small test set) */
const TEST = [['Sunny','Mild','High','Strong','No'],['Rain','Hot','Normal','Weak','Yes'],['Overcast','Cool','High','Strong','Yes'],['Sunny','Cool','Normal','Strong','No'],['Rain','Mild','Normal','Strong','No']]
  .map((r, i) => ({ d: 'T' + (i + 1), a: r.slice(0, 4), y: r[4] }));
const sum = a => a.reduce((x, y) => x + y, 0);
const H = c => { const t = sum(c); return t ? c.reduce((e, x) => x ? e - x / t * Math.log2(x / t) : e, 0) : 0; };
const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const fr = (a, b) => `\\tfrac{${a}}{${b}}`;
const cnt = rs => [rs.filter(r => r.y === 'Yes').length, rs.filter(r => r.y === 'No').length];
const maj = c => c[0] > c[1] ? 'Yes' : 'No';        // a tie goes to "No", the same as max(sorted(set(labels)), key=labels.count) in Python
const cc = c => `[${c[0]}+, ${c[1]}−]`;
/* split rows on attribute a: every value (also empty ones), entropies, weights, gain */
const split = (rs, a) => {
  const parts = VALS[a].map(v => { const s = rs.filter(r => r.a[a] === v), c = cnt(s); return { v, rows: s, c, h: H(c), w: rs.length ? s.length / rs.length : 0 }; });
  const before = H(cnt(rs)), after = parts.reduce((t, p) => t + p.w * p.h, 0);
  return { a, parts, before, after, gain: before - after };
};
/* ID3 in JavaScript (same rules as the Python on the slides): pure → leaf, no attributes → majority, empty branch → majority of the parent */
const id3js = (rs, cols, depth = 0, maxD = Infinity, parentC = null) => {
  const c = cnt(rs);
  if (!rs.length) return { leaf: maj(parentC), c, why: 'empty', rows: rs };
  if (!c[0] || !c[1]) return { leaf: c[0] ? 'Yes' : 'No', c, why: 'pure', rows: rs };
  if (!cols.length) return { leaf: maj(c), c, why: 'noattr', rows: rs };
  if (depth >= maxD) return { leaf: maj(c), c, why: 'depth', rows: rs };
  const sp = cols.map(a => split(rs, a)), best = sp.reduce((b, s) => s.gain > b.gain + 1e-12 ? s : b);
  return { attr: best.a, c, sp, best, rows: rs, kids: best.parts.map(p => [p.v, id3js(p.rows, cols.filter(x => x !== best.a), depth + 1, maxD, c)]) };
};
const stats = n => n.leaf !== undefined ? { nodes: 1, leaves: 1, depth: 0 } : n.kids.map(([, k]) => stats(k)).reduce((s, k) => ({ nodes: s.nodes + k.nodes, leaves: s.leaves + k.leaves, depth: Math.max(s.depth, k.depth + 1) }), { nodes: 1, leaves: 0, depth: 0 });
const predictJS = (n, a, path = []) => { path.push(n); if (n.leaf !== undefined) return { y: n.leaf, path }; const v = a[n.attr], k = n.kids.find(([x]) => x === v); return k ? predictJS(k[1], a, path) : { y: 'Yes', path, unseen: true }; };
const accJS = (n, rs) => rs.filter(r => predictJS(n, r.a).y === r.y).length / rs.length;
const FULL = id3js(ROWS, [0, 1, 2, 3]);
/* tree drawing (uses the .tree / .tnode classes of the lab). Spec nodes: { q, kids: [[edge, node]] } · { leaf, note } · { pend } */
const HLS = ' style="box-shadow:0 0 0 4px #fcd34d"';
const drawT = (n, hl) => {
  const on = hl && hl.has(n) ? HLS : '';
  if (n.pend) return `<div class="tnode leaf" style="border-style:dashed"${on}>? ${n.pend}</div>`;
  if (n.leaf) return `<div class="tnode leaf ${n.cls || (n.leaf === 'Yes' ? 'yes' : 'no')}"${on}>${n.leaf}${n.note ? `<div style="font-size:.72em;font-weight:400">${n.note}</div>` : ''}</div>`;
  return `<div class="tree"><div class="tnode"${on}>${n.q}?${n.note ? `<div style="font-size:.72em;font-weight:400">${n.note}</div>` : ''}</div><div class="tkids">${n.kids.map(([v, k]) => `<div class="tbranch"><span class="elab"${hl && hl.has(k) ? ' style="color:#b45309;font-weight:700"' : ''}>${v}</span>${drawT(k, hl)}</div>`).join('')}</div></div>`;
};
const toSpec = n => n.leaf !== undefined ? { leaf: n.leaf, note: n.why === 'empty' ? 'empty → majority' : cc(n.c), src: n } : { q: NAMES[n.attr], note: cc(n.c), kids: n.kids.map(([v, k]) => [v, toSpec(k)]), src: n };
const FULL_SPEC = toSpec(FULL);
const TREE_HTML = drawT(FULL_SPEC);
const TABLE = `<table class="t"><tr><th>Day</th><th>Outlook</th><th>Temp</th><th>Humidity</th><th>Wind</th><th>Play?</th></tr>${ROWS.map(r => `<tr><td>${r.d}</td>${r.a.map(x => `<td>${x}</td>`).join('')}<td><b style="color:${r.y === 'Yes' ? 'var(--acc)' : 'var(--red)'}">${r.y}</b></td></tr>`).join('')}</table>`;
const subTable = (rs, hiCol) => `<table class="t mini"><tr><th>Day</th>${NAMES.map((n, i) => `<th${i === hiCol ? ' style="color:#b45309"' : ''}>${n}</th>`).join('')}<th>Play</th></tr>${rs.map(r => `<tr><td>${r.d}</td>${r.a.map((x, i) => `<td${i === hiCol ? ' style="font-weight:700;color:#b45309"' : ''}>${x}</td>`).join('')}<td><b style="color:${r.y === 'Yes' ? 'var(--acc)' : 'var(--red)'}">${r.y}</b></td></tr>`).join('')}</table>`;
const SUNNY = ROWS.filter(r => r.a[0] === 'Sunny'), RAIN = ROWS.filter(r => r.a[0] === 'Rain'), OVER = ROWS.filter(r => r.a[0] === 'Overcast');
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const yn = (y, n) => '<div class="balls">' + Array.from({ length: y }, () => '<span class="ball y">Y</span>').join('') + Array.from({ length: n }, () => '<span class="ball n">N</span>').join('') + '</div>';
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const gbars = (items, bestName, mx) => { mx = mx || Math.max(...items.map(i => i[1]), 1e-9); return `<div class="chart" style="height:140px;max-width:440px">${items.map(([n, g]) => `<div class="bar"><span>${f3(g)}</span><div style="height:${Math.max(2, g / mx * 110)}px;background:${n === bestName ? '#d97706' : '#2e44b8'}"></div></div>`).join('')}</div><div class="chartx" style="max-width:440px">${items.map(([n]) => `<span>${n}</span>`).join('')}</div>`; };

/* ── Python shared by the examples and tasks (no backslashes inside, so it is safe in a JS template) ── */
const PY_ROWS = `names = ["Outlook", "Temp", "Humidity", "Wind"]
VALUES = [["Sunny", "Overcast", "Rain"], ["Hot", "Mild", "Cool"],
          ["High", "Normal"], ["Weak", "Strong"]]
rows = [
    ["Sunny", "Hot", "High", "Weak", "No"],
    ["Sunny", "Hot", "High", "Strong", "No"],
    ["Overcast", "Hot", "High", "Weak", "Yes"],
    ["Rain", "Mild", "High", "Weak", "Yes"],
    ["Rain", "Cool", "Normal", "Weak", "Yes"],
    ["Rain", "Cool", "Normal", "Strong", "No"],
    ["Overcast", "Cool", "Normal", "Strong", "Yes"],
    ["Sunny", "Mild", "High", "Weak", "No"],
    ["Sunny", "Cool", "Normal", "Weak", "Yes"],
    ["Rain", "Mild", "Normal", "Weak", "Yes"],
    ["Sunny", "Mild", "Normal", "Strong", "Yes"],
    ["Overcast", "Mild", "High", "Strong", "Yes"],
    ["Overcast", "Hot", "Normal", "Weak", "Yes"],
    ["Rain", "Mild", "High", "Strong", "No"],
]`;
const PY_FUN = `def entropy(labels):
    e = 0
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        e = e - p * math.log2(p)
    return e

def gain(rows, col):
    labels = [r[-1] for r in rows]
    after = 0
    for value in set(r[col] for r in rows):
        part = [r[-1] for r in rows if r[col] == value]
        after = after + len(part) / len(rows) * entropy(part)
    return entropy(labels) - after

def majority(labels):
    return max(sorted(set(labels)), key=labels.count)`;
const PY_HEAD = `import math

${PY_ROWS}

${PY_FUN}`;
const PY_ID3 = `def id3(rows, cols):
    labels = [r[-1] for r in rows]
    if len(set(labels)) == 1:              # stop 1: pure group
        return labels[0]
    if not cols:                           # stop 2: no attributes left
        return majority(labels)
    best = max(cols, key=lambda c: gain(rows, c))
    tree = {names[best]: {}}
    rest = [c for c in cols if c != best]  # Attributes - {A}
    for value in VALUES[best]:
        subset = [r for r in rows if r[best] == value]
        if not subset:                     # stop 3: empty branch
            tree[names[best]][value] = majority(labels)
        else:
            tree[names[best]][value] = id3(subset, rest)
    return tree`;
const PY_PRED = `def predict(tree, x, default="Yes"):
    if not isinstance(tree, dict):         # a leaf: the answer
        return tree
    attr = list(tree)[0]                   # the question at this node
    value = x[names.index(attr)]
    if value not in tree[attr]:            # a value never seen in training
        return default
    return predict(tree[attr][value], x, default)`;
const PY_TEST = `test = [
    ["Sunny", "Mild", "High", "Strong", "No"],
    ["Rain", "Hot", "Normal", "Weak", "Yes"],
    ["Overcast", "Cool", "High", "Strong", "Yes"],
    ["Sunny", "Cool", "Normal", "Strong", "No"],
    ["Rain", "Mild", "Normal", "Strong", "No"],
]`;
const PY_TREE = `TREE = {"Outlook": {"Sunny": {"Humidity": {"High": "No", "Normal": "Yes"}},
                    "Overcast": "Yes",
                    "Rain": {"Wind": {"Weak": "Yes", "Strong": "No"}}}}`;

/* ---------- Real life first: the doctor keeps asking ---------- */
const STORY_TREE = (en) => drawT({ q: en ? 'Platelets low' : 'Platelets kammi', note: '[8 Y, 12 N]', kids: [
  [en ? 'yes' : 'aamaa', { q: en ? 'Rash' : 'Rash irukka', note: '[7 Y, 1 N]', kids: [[en ? 'yes' : 'aamaa', { leaf: 'Dengue', cls: 'yes', note: en ? '[5, 0] pure' : '[5, 0] pure' }], [en ? 'no' : 'illa', { leaf: 'Dengue', cls: 'yes', note: en ? '[2, 1] no tests left → majority' : '[2, 1] test illa → majority' }]] }],
  [en ? 'no' : 'illa', { q: en ? 'Fever > 3 days' : 'Fever > 3 naal', note: '[1 Y, 11 N]', kids: [[en ? 'yes' : 'aamaa', { leaf: en ? 'Not dengue' : 'Dengue illa', cls: 'no', note: en ? '[1, 2] no tests left → majority' : '[1, 2] test illa → majority' }], [en ? 'no' : 'illa', { leaf: en ? 'Not dengue' : 'Dengue illa', cls: 'no', note: '[0, 9] pure' }]] }]] });
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? The doctor keeps asking', b: `
    <p class="big">In Topic 12 the fever-camp doctor found the best <b>first</b> question for her 20 patients (8 dengue, 12 not): <b>"Is the platelet count low?"</b> But after one question some groups are <b>still mixed</b>. What does she do next?</p>
    <div style="overflow-x:auto">${STORY_TREE(true)}</div>
    <ul class="pts">
      <li>Inside the "platelets low" group (7 dengue, 1 not) she asks the best question <b>again</b>, only for these 8 people: "Is there a rash?"</li>
      <li>Inside the "platelets normal" group (1 dengue, 11 not) the best question is a different one: "Fever for more than 3 days?"</li>
      <li>She <b>stops</b> when a group is pure (all dengue or all not), or when she has <b>no more tests</b> to ask; then she goes with the <b>majority</b> of that group.</li>
    </ul>
    <div class="remember"><b>This is exactly the ID3 algorithm:</b> the same rule ("ask the question with the highest information gain") is applied again and again, inside every group, until each group can be answered. A rule that repeats itself on smaller and smaller groups is called <b>recursion</b>.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🏦 <b>Loan desk</b>: job? → income? → old loans?</div><div>🌾 <b>Crop doctor app</b>: leaf colour? → spots? → season?</div><div>📱 <b>Telecom</b>: will this customer leave? plan? → complaints?</div><div>🎾 <b>Our data</b>: Outlook? → Humidity or Wind?</div></div>`,
  tb: `
    <p class="big">Topic 12-la fever camp doctor 20 patients-ku (8 dengue, 12 illa) best <b>first</b> question kandupidichaanga: <b>"Platelet count kammi-aa?"</b> Aana oru question-ku appuram sila groups <b>innum mix</b>-aa irukku. Adutha enna pannuvaanga?</p>
    <div style="overflow-x:auto">${STORY_TREE(false)}</div>
    <ul class="pts">
      <li>"Platelets kammi" group-kulla (7 dengue, 1 illa) best question-a <b>thirumba</b> kekkuraanga, indha 8 perukku mattum: "Rash irukka?"</li>
      <li>"Platelets normal" group-kulla (1 dengue, 11 illa) best question vera: "3 naal-ku mela fever-aa?"</li>
      <li>Group pure aanaa (ellarum dengue illa ellarum illa), illa kekka <b>vera test illa</b>-na <b>nirutthuraanga</b>; appo andha group-oda <b>majority</b> answer-a solluvaanga.</li>
    </ul>
    <div class="remember"><b>Idhu dhaan ID3 algorithm:</b> ore rule ("highest information gain question-a kelu") ovvoru group-kullayum thirumba thirumba apply aagudhu, ovvoru group-ukkum answer solla mudiyura varaikkum. Chinna chinna groups-la thannaiye repeat pannura rule-ku peru <b>recursion</b>.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🏦 <b>Loan desk</b>: job? → income? → pazhaya loans?</div><div>🌾 <b>Crop doctor app</b>: ilai colour? → pulli? → season?</div><div>📱 <b>Telecom</b>: indha customer poiduvaangala? plan? → complaints?</div><div>🎾 <b>Namma data</b>: Outlook? → Humidity illa Wind?</div></div>`,
  help: { say: 'After the first question, the doctor treats each group as a new, smaller problem and solves it with the same rule. She stops a group when it is pure or when no tests are left.',
    steps: [['First question (Topic 12): platelets, on all 20 patients.', R`\text{Gain} = 0.971 - \left(\tfrac{8}{20}(0.544) + \tfrac{12}{20}(0.414)\right) = 0.505`], ['"Platelets low" group [7, 1] is still mixed. Best question there: rash, splitting it into [5, 0] and [2, 1].', R`\text{Gain} = 0.544 - \tfrac{3}{8}(0.918) = 0.199`], ['"Platelets normal" group [1, 11]. Best question there: fever > 3 days, splitting it into [1, 2] and [0, 9].', R`\text{Gain} = 0.414 - \tfrac{3}{12}(0.918) = 0.184`], ['Pure groups ([5, 0] and [0, 9]) need no more questions: they become leaves.', R`H = 0`], ['Groups [2, 1] and [1, 2] are mixed but no tests are left: answer with the majority.', R`[2,1] \to \text{Dengue},\quad [1,2] \to \text{Not dengue}`]],
    answer: 'Repeat the best question inside every mixed group; stop at pure groups or when no questions are left (majority answer). That is ID3.',
    tg: { say: 'First question-ku appuram, doctor ovvoru group-ayum oru pudhu chinna problem-aa eduthu ore rule-aala solve pannuraanga. Group pure aanaa illa test mudinjaa nirutthuraanga.',
      steps: ['First question (Topic 12): platelets, ella 20 perukkum.', '"Platelets kammi" group [7, 1] innum mix. Anga best question: rash, adhu [5, 0], [2, 1]-aa pirikkudhu.', '"Platelets normal" group [1, 11]. Anga best question: 3 naal-ku mela fever, [1, 2], [0, 9]-aa pirikkudhu.', 'Pure groups ([5, 0], [0, 9])-ku innum question venaam: leaves aagum.', '[2, 1], [1, 2] groups mix, aana test illa: majority answer.'],
      answer: 'Ovvoru mix group-kullayum best question-a repeat pannu; pure group-la illa questions mudinjaa nirutthu (majority answer). Adhu dhaan ID3.' } },
  check: { q: 'The group [2 dengue, 1 not] is mixed, but the doctor has no tests left. What should she answer?', opts: [['Dengue (the majority)', 'Dengue (majority)'], ['Not dengue', 'Dengue illa'], ['Ask the platelet question again', 'Platelet question-a thirumba kelu']], ans: 0,
    why: 'With no questions left, the answer that makes the fewest mistakes is the most common one: dengue (only 1 mistake out of 3).', hint: 'Which answer would be right for more of the 3 people?',
    tg: { q: '[2 dengue, 1 illa] group mix, aana doctor-kitta test illa. Enna answer solluvaanga?', why: 'Question illaadha bodhu, kammi mistakes panra answer = adhigama vara answer: dengue (3-la 1 mistake mattum).', hint: '3 perla adhiga perukku endha answer correct-aa irukkum?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#0f766e', R`S \text{ is pure}`, 'if len(set(labels)) == 1: return labels[0]', 'stop 1: every example has the same class → leaf', 'stop 1: ella example-um ore class → leaf'],
  ['#c9403a', R`\text{Attributes} = \varnothing`, 'if not cols: return majority(labels)', 'stop 2: no questions left → majority leaf', 'stop 2: questions illa → majority leaf'],
  ['#d97706', R`\arg\max_{c}\ |S_c|`, 'max(sorted(set(labels)), key=labels.count)', 'the most common label (the majority)', 'adhigama vara label (majority)'],
  ['#2e44b8', R`A^{*} = \arg\max_{A} \text{Gain}(S, A)`, 'best = max(cols, key=lambda c: gain(rows, c))', 'the greedy choice: the attribute with the largest gain', 'greedy choice: periya gain attribute'],
  ['#6d4bc2', R`\forall\, v \in \text{Values}(A^{*})`, 'for value in VALUES[best]:', 'one branch for every possible value', 'ovvoru possible value-ukkum oru branch'],
  ['#2e44b8', R`S_v = \{x \in S : A^{*}(x) = v\}`, 'subset = [r for r in rows if r[best] == value]', 'the examples that go down this branch', 'indha branch-la pogura examples'],
  ['#c9403a', R`S_v = \varnothing`, 'if not subset: ... = majority(labels)', 'stop 3: empty branch → majority of the parent', 'stop 3: empty branch → parent-oda majority'],
  ['#6d4bc2', R`\text{Attributes} - \{A^{*}\}`, 'rest = [c for c in cols if c != best]', 'the used attribute is removed for the subtree', 'use panna attribute subtree-ku remove'],
  ['#0f766e', R`\text{ID3}(S_v,\ \text{Attributes} - \{A^{*}\})`, 'tree[names[best]][value] = id3(subset, rest)', 'recursion: build the subtree with the same function', 'recursion: adhe function-aal subtree kattu'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every line of the pseudocode is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the algorithm with the Python line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, algorithm-oda ovvoru piece-ayum adha pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to turn a recursive algorithm into code:</b> each stopping condition becomes an <code>if … return</code> at the top, "choose the best" becomes <code>max(…, key=…)</code>, "for each value" becomes a <code>for</code> loop, and "build the subtree" becomes a call of the <b>same function</b> on the smaller data.', '<b>Recursive algorithm-a code-aa maatha:</b> ovvoru stopping condition-um top-la oru <code>if … return</code>, "best-a choose pannu" → <code>max(…, key=…)</code>, "ovvoru value-ukkum" → <code>for</code> loop, "subtree kattu" → chinna data-la <b>adhe function</b>-a call pannu.')}</div>`,
  help: { say: 'The Python function is the pseudocode written line by line: three stops at the top, then choose, split, and call itself.',
    formula: [[R`\text{ID3}(S, \mathcal{A}) = \begin{cases} \text{leaf}(c) & S \text{ pure} \\ \text{leaf}(\text{majority}) & \mathcal{A} = \varnothing \\ A^{*} \to \{\, v : \text{ID3}(S_v, \mathcal{A} - \{A^{*}\}) \,\} & \text{otherwise} \end{cases}`, L2s('the whole algorithm in one line', 'mottha algorithm oru line-la')]],
    steps: [['Stops come first, so the recursion always ends.', R`\text{pure} \;\lor\; \mathcal{A} = \varnothing \;\Rightarrow\; \text{return a leaf}`], ['The greedy choice uses the gain from Topic 12.', R`A^{*} = \arg\max_{A \in \mathcal{A}} \text{Gain}(S, A)`], ['The branch loop and the subset filter.', R`S_v = \{x \in S : A^{*}(x) = v\}`], ['The recursive call gets fewer examples and one attribute less.', R`|S_v| \le |S|,\quad |\mathcal{A} - \{A^{*}\}| = |\mathcal{A}| - 1`]],
    answer: 'Stops → choose → loop over values → filter → call itself with Attributes − {A}.',
    tg: { say: 'Python function = pseudocode-a line by line ezhudhunadhu: top-la moonu stops, appuram choose, split, thannaiye call.',
      steps: ['Stops modhalla varum, so recursion eppovum mudiyum.', 'Greedy choice Topic 12 gain-a use pannudhu.', 'Branch loop-um subset filter-um.', 'Recursive call-ku kammi examples, oru attribute kammi.'],
      answer: 'Stops → choose → values mela loop → filter → Attributes − {A}-oda thannaiye call.' } },
  check: { q: 'Which Python line makes ID3 recursive?', opts: ['<code>best = max(cols, key=…)</code>', '<code>tree[names[best]][value] = id3(subset, rest)</code>', '<code>return labels[0]</code>'], ans: 1,
    why: 'A function is recursive when it calls itself. id3(subset, rest) builds each subtree with the same function.', hint: 'Look for the line where id3 appears on the right-hand side.',
    tg: { q: 'Endha Python line ID3-a recursive aakkudhu?', why: 'Function thannaiye call pannaa adhu recursive. id3(subset, rest) ovvoru subtree-ayum adhe function-aal kattudhu.', hint: 'id3 right side-la vara line-a paarunga.' } } };

/* ---------- the slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'The problem', t: 'From one question to a whole tree', b: `
    <p class="big">Topic 12 ended here: Outlook is the root, the <b>Overcast</b> branch is pure, but <b>Sunny</b> and <b>Rain</b> are still mixed.</p>
    <div style="overflow-x:auto">${drawT({ q: 'Outlook', note: '[9+, 5−]', kids: [['Sunny', { pend: '[2+, 3−]' }], ['Overcast', { leaf: 'Yes', note: '[4+, 0−]' }], ['Rain', { pend: '[3+, 2−]' }]] })}</div>
    <p style="margin:12px 0 4px"><b>Words we use in this topic</b> (each one is explained again, with a picture, before we use it):</p>
    <div class="glossary">
      <div><b>ID3</b>"Iterative Dichotomiser 3" (Ross Quinlan, 1986): the algorithm that builds the whole tree with information gain.</div>
      <div><b>Recursion</b>A function that calls itself on a smaller piece of the problem.</div>
      <div><b>Base case (stop)</b>A case so simple that the function answers at once, without calling itself.</div>
      <div><b>Subset S<sub>v</sub></b>The examples that go down one branch (all with value v).</div>
      <div><b>Majority leaf</b>A leaf that answers with the most common class of its examples.</div>
      <div><b>Empty branch</b>A branch with no training example; it gets the majority of its parent.</div>
      <div><b>Greedy</b>Takes the best-looking choice now and never goes back to change it.</div>
      <div><b>Depth</b>The number of questions on the longest path from the root to a leaf.</div>
    </div>
    <div class="remember"><b>Our goal:</b> finish the tree for all 14 days by hand, level by level, with every gain; then write ID3 in Python, use the tree to classify new days, and measure its accuracy.</div>`,
    tb: `
    <p class="big">Topic 12 inga mudinjudhu: Outlook root, <b>Overcast</b> branch pure, aana <b>Sunny</b>, <b>Rain</b> innum mix.</p>
    <div style="overflow-x:auto">${drawT({ q: 'Outlook', note: '[9+, 5−]', kids: [['Sunny', { pend: '[2+, 3−]' }], ['Overcast', { leaf: 'Yes', note: '[4+, 0−]' }], ['Rain', { pend: '[3+, 2−]' }]] })}</div>
    <p style="margin:12px 0 4px"><b>Indha topic-la use panra words</b> (ovvonnaiyum use panradhukku munnaadi picture-oda thirumba explain pannuvom):</p>
    <div class="glossary">
      <div><b>ID3</b>"Iterative Dichotomiser 3" (Ross Quinlan, 1986): information gain vechu mottha tree-ayum kattura algorithm.</div>
      <div><b>Recursion</b>Problem-oda chinna piece-la thannaiye call pannikkura function.</div>
      <div><b>Base case (stop)</b>Romba simple case: function thannaiye call pannaama udane answer sollidum.</div>
      <div><b>Subset S<sub>v</sub></b>Oru branch-la pogura examples (ellathukkum value v).</div>
      <div><b>Majority leaf</b>Adhoda examples-la adhigama vara class-a answer-aa sollura leaf.</div>
      <div><b>Empty branch</b>Oru training example-um illaadha branch; adhukku parent-oda majority kidaikkum.</div>
      <div><b>Greedy</b>Ippo best-aa theriyura choice-a edukkum, thirumbi poi maathaadhu.</div>
      <div><b>Depth</b>Root-la irundhu leaf varaikkum longest path-la evlo questions.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> 14 days-kkum tree-a kaila level by level, ovvoru gain-oda mudikkanum; appuram Python-la ID3 ezhudhi, pudhu days-a classify panni, accuracy measure pannanum.</div>`,
    help: { say: 'The root is decided. The two mixed branches are two new, smaller problems of exactly the same kind. ID3 solves them with the same steps it used for the root.',
      words: [['ID3', L2s('Iterative Dichotomiser 3: builds a decision tree top-down with information gain', 'Iterative Dichotomiser 3: information gain vechu top-down-aa decision tree kattum')], ['Recursion', L2s('solving a problem by solving smaller copies of the same problem', 'adhe problem-oda chinna copies-a solve panni problem-a solve panradhu')], ['Base case', L2s('the simplest case, answered directly (here: a pure group)', 'romba simple case, nera answer (inga: pure group)')]],
      steps: [['Root (Topic 12): Outlook has the largest gain.', R`\text{Gain}(S, \text{Outlook}) = 0.2467`], ['Overcast days: all Yes.', R`S_{Overcast} = [4+, 0-] \Rightarrow \text{leaf Yes}`], ['Sunny days: mixed, a new problem with 5 days.', R`S_{Sunny} = [2+, 3-],\ H = 0.971`], ['Rain days: mixed, another new problem with 5 days.', R`S_{Rain} = [3+, 2-],\ H = 0.971`], ['In each new problem, Outlook is no longer a candidate (it was used).', R`\text{Attributes} = \{\text{Temp, Humidity, Wind}\}`]],
      answer: 'Two sub-problems remain: Sunny [2+, 3−] and Rain [3+, 2−], each with the 3 unused attributes.',
      tg: { say: 'Root decide aagiduchu. Rendu mix branches = adhe maadhiri rendu pudhu chinna problems. Root-ku use panna adhe steps-aal ID3 avangala solve pannum.',
        steps: ['Root (Topic 12): Outlook-ku periya gain.', 'Overcast days: ellame Yes.', 'Sunny days: mix, 5 days-oda pudhu problem.', 'Rain days: mix, innoru 5 days problem.', 'Ovvoru pudhu problem-layum Outlook candidate illa (already use aagiduchu).'],
        answer: 'Rendu sub-problems meedhi: Sunny [2+, 3−], Rain [3+, 2−], ovvonnukkum use pannaadha 3 attributes.' } } },

  { k: 'New word', real: true, t: 'Recursion: a function that calls itself', b: `
    ${wordBox('Recursion', 'Solving a big problem by handing smaller pieces of the <b>same</b> problem to yourself, until a piece is so small that the answer is obvious (the <b>base case</b>).', `${T(R`n! = n \times (n-1)!`)} with base case ${T(R`1! = 1`)}. For trees: ${T(R`\text{ID3}(S) = \{ v: \text{ID3}(S_v) \}`)} with base case "S is pure".`, 'ID3 builds the subtree of every branch by calling itself on that branch\'s examples. The computer keeps a <b>call stack</b> to remember where to come back.', { plain: 'Periya problem-a solve panna, <b>adhe</b> problem-oda chinna pieces-a thannukke kudukkuradhu; oru piece romba chinnadha aagi answer theliva theriyura varaikkum (<b>base case</b>).', ml: 'ID3 ovvoru branch-oda subtree-ayum andha branch examples-la thannaiye call panni kattum. Enga thirumba varanum nu nyaabagam vechukka computer oru <b>call stack</b> vechukkum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Left:</b> the calls in order (the lit line is running now). <b>Middle:</b> the call stack (top box = the call running now) and the tree built so far. <b>Right:</b> every value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Left:</b> calls order-la (light aana line ippo run aagudhu). <b>Naduvula:</b> call stack (mela irukura box = ippo run aagura call), ippo varaikkum katna tree. <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.')}</p>
    <div class="anim" data-anim="callstack"></div>`,
    help: { say: 'Recursion means a function solves a problem by calling itself on smaller versions of it. It must always have a base case, or it would never stop.',
      words: [['Call stack', L2s('the list of calls that are waiting; the newest call is on top', 'wait pannura calls list; pudhu call mela irukkum')], ['Base case', L2s('the simplest input, answered without another call', 'romba simple input, innoru call illaama answer')], ['Return', L2s('a call finishes and hands its answer to the call below it', 'oru call mudinju adhoda answer-a keezha irukura call-ku kudukkum')]],
      formula: [[R`n! = n \times (n-1)!,\qquad 1! = 1`, L2s('a classic recursion with its base case', 'base case-oda oru classic recursion')]],
      steps: [['Factorial: 3! asks for 2!, which asks for 1!.', R`3! = 3 \times 2!,\quad 2! = 2 \times 1!`], ['Base case answers directly.', R`1! = 1`], ['The answers come back up the stack.', R`2! = 2 \times 1 = 2,\quad 3! = 3 \times 2 = 6`], ['ID3 on 14 days asks for the Sunny, Overcast and Rain subtrees.', R`\text{ID3}(S) \to \text{ID3}(S_{Sunny}),\ \text{ID3}(S_{Overcast}),\ \text{ID3}(S_{Rain})`], ['Count the calls: one per node of the final tree.', R`1 + (1 + 2) + 1 + (1 + 2) = 8 \text{ calls}`]],
      answer: 'ID3 makes 8 calls on Play Tennis; the stack is at most 3 calls deep (root → branch → leaf).',
      tg: { say: 'Recursion na oru function problem-oda chinna versions-la thannaiye call panni solve pannum. Eppovum oru base case venum, illaatti adhu nikkave nikkaadhu.',
        steps: ['Factorial: 3! 2!-a kekkum, 2! 1!-a kekkum.', 'Base case nera answer pannum.', 'Answers stack-la mela thirumbi varum.', '14 days-la ID3 Sunny, Overcast, Rain subtrees-a kekkum.', 'Calls ennunga: final tree-la ovvoru node-kkum oru call.'],
        answer: 'Play Tennis-la ID3 8 calls pannum; stack maximum 3 calls aazham (root → branch → leaf).' } } },

  { k: 'Step 1 of the theory', t: 'The ID3 algorithm, line by line (Mitchell, Table 3.1)', b: `
    <pre class="cb">ID3(Examples, Target, Attributes)
 1  Create a Root node for the tree.
 2  If all Examples are positive  → return Root with label +
 3  If all Examples are negative  → return Root with label −
 4  If Attributes is empty         → return Root with label = most common Target value in Examples
 5  Otherwise:
 6     A ← the attribute in Attributes with the highest information gain
 7     the decision attribute for Root ← A
 8     for each possible value v of A:
 9         add a new branch below Root for the test A = v
10         Examples_v ← the Examples that have value v for A
11         if Examples_v is empty:
12             below this branch add a leaf with label = most common Target value in Examples
13         else:
14             below this branch add the subtree ID3(Examples_v, Target, Attributes − {A})
15  Return Root.</pre>
    <table class="t"><tr><th>Lines</th><th>What they do</th></tr>
      <tr><td>2 – 4</td><td><b>Stopping conditions</b> (base cases): pure → leaf; no attributes → majority leaf.</td></tr>
      <tr><td>6</td><td>The <b>greedy</b> choice: information gain from Topic 12.</td></tr>
      <tr><td>8 – 10</td><td>One branch and one subset for <b>every</b> value of A.</td></tr>
      <tr><td>11 – 12</td><td>An <b>empty branch</b> gets the majority of the parent.</td></tr>
      <tr><td>14</td><td><b>Recursion</b> with one attribute less: A is never asked again below.</td></tr></table>`,
    tb: `
    <pre class="cb">ID3(Examples, Target, Attributes)
 1  Tree-ku oru Root node create pannu.
 2  Ella Examples-um positive-aa  → Root-a label + oda return
 3  Ella Examples-um negative-aa  → Root-a label − oda return
 4  Attributes empty-aa           → Root-a label = Examples-la adhigama vara Target value oda return
 5  Illaatti:
 6     A ← Attributes-la highest information gain irukura attribute
 7     Root-oda decision attribute ← A
 8     A-oda ovvoru possible value v-kkum:
 9         Root-ku keezha A = v test-ku oru pudhu branch podu
10         Examples_v ← A-ku value v irukura Examples
11         Examples_v empty-aa irundhaa:
12             indha branch-ku keezha label = Examples-la adhigama vara Target value oda oru leaf podu
13         illaatti:
14             indha branch-ku keezha ID3(Examples_v, Target, Attributes − {A}) subtree podu
15  Root-a return pannu.</pre>
    <table class="t"><tr><th>Lines</th><th>Enna pannudhu</th></tr>
      <tr><td>2 – 4</td><td><b>Stopping conditions</b> (base cases): pure → leaf; attributes illa → majority leaf.</td></tr>
      <tr><td>6</td><td><b>Greedy</b> choice: Topic 12 information gain.</td></tr>
      <tr><td>8 – 10</td><td>A-oda <b>ovvoru</b> value-kkum oru branch, oru subset.</td></tr>
      <tr><td>11 – 12</td><td><b>Empty branch</b>-ku parent-oda majority.</td></tr>
      <tr><td>14</td><td>Oru attribute kammi-aa <b>recursion</b>: A keezha thirumba kekkapadaadhu.</td></tr></table>`,
    help: { say: 'ID3 is a short recursive procedure: check the stopping conditions, choose the attribute with the highest gain, make one branch per value, and build every branch with the same procedure on its own examples.',
      words: [['Target', L2s('the class we predict (PlayTennis)', 'naama predict panra class (PlayTennis)')], ['Examples_v', L2s('the examples whose value of A is v', 'A-oda value v-aa irukura examples')], ['Most common value', L2s('the majority class of a set of examples', 'oru examples set-oda majority class')]],
      formula: [[R`A^{*} = \arg\max_{A \in \text{Attributes}} \text{Gain}(S, A)`, L2s('line 6: the greedy choice', 'line 6: greedy choice')], [R`S_v = \{x \in S : A(x) = v\}`, L2s('line 10: the subset for one branch', 'line 10: oru branch-oda subset')]],
      steps: [['Call ID3(all 14 days, PlayTennis, {Outlook, Temp, Humidity, Wind}).', R`S = [9+, 5-]`], ['Lines 2 – 4: not pure, attributes left, so go on.', R`9 > 0,\ 5 > 0,\ |\text{Attributes}| = 4`], ['Line 6: compare the gains.', R`0.2467 > 0.1518 > 0.0481 > 0.0292 \Rightarrow A = \text{Outlook}`], ['Lines 8 – 10: three branches with their subsets.', R`S_{Sunny} = [2+,3-],\ S_{Overcast} = [4+,0-],\ S_{Rain} = [3+,2-]`], ['Line 14: three recursive calls with 3 attributes each.', R`\text{ID3}(S_v, \{\text{Temp, Humidity, Wind}\})`]],
      answer: 'One call at the root starts the whole process; lines 2 – 4 end it in every branch.',
      tg: { say: 'ID3 oru chinna recursive procedure: stopping conditions check pannu, highest gain attribute-a choose pannu, ovvoru value-kkum oru branch, ovvoru branch-ayum adhoda examples-la adhe procedure-aal kattu.',
        steps: ['ID3(ella 14 days, PlayTennis, {Outlook, Temp, Humidity, Wind}) call pannunga.', 'Lines 2 – 4: pure illa, attributes irukku, so continue.', 'Line 6: gains compare pannunga.', 'Lines 8 – 10: moonu branches, avanga subsets.', 'Line 14: ovvonnukkum 3 attributes-oda moonu recursive calls.'],
        answer: 'Root-la oru call mottha process-ayum start pannum; lines 2 – 4 ovvoru branch-layum adha mudikkum.' } },
    check: { q: 'In line 14, which attributes does the recursive call receive?', opts: [['All the attributes again', 'Ella attributes-um thirumba'], ['Attributes − {A}: all except the one just used', 'Attributes − {A}: ippo use pannadha thavira ellam'], ['Only A', 'A mattum']], ans: 1,
      why: 'Below the test A = v every example has the same value of A, so A cannot help again; it is removed.', hint: 'Look at the last part of line 14.',
      tg: { q: 'Line 14-la recursive call-ku endha attributes kidaikkum?', why: 'A = v test-ku keezha ella example-kkum A-oda value same, so A thirumba help pannaadhu; adha remove pannuvom.', hint: 'Line 14-oda kadaisi part-a paarunga.' } } },

  { k: 'Step 2 of the theory', t: 'Three ways the recursion stops', b: `
    <table class="t"><tr><th>Stop</th><th>When</th><th>Leaf label</th><th>Play Tennis example</th></tr>
      <tr><td><b>1 · Pure</b></td><td>all examples have the same class</td><td>that class</td><td>Overcast [4+, 0−] → <b>Yes</b></td></tr>
      <tr><td><b>2 · No attributes left</b></td><td>still mixed, but every attribute is used on this path</td><td>majority of the examples</td><td>two days with the same weather but different answers (noise)</td></tr>
      <tr><td><b>3 · Empty branch</b></td><td>a value of A has no training example here</td><td>majority of the <b>parent</b></td><td>splitting Rain on Temp: no Rain day is Hot → leaf <b>Yes</b> (Rain is [3+, 2−])</td></tr></table>
    <div class="fbox">${tex(R`\text{leaf label} = \arg\max_{c} |S_c| \qquad \text{error of the leaf} = \frac{\min(n_{+},\, n_{-})}{n_{+} + n_{-}}`)}</div>
    <div class="remember"><b>Remember:</b> stop 3 uses the parent's examples (the branch itself has none). Stops 1 and 2 use the node's own examples. A fourth, optional stop is a <b>depth limit</b> (slide 13): it also makes a majority leaf.</div>`,
    tb: `
    <table class="t"><tr><th>Stop</th><th>Eppo</th><th>Leaf label</th><th>Play Tennis udhaaranam</th></tr>
      <tr><td><b>1 · Pure</b></td><td>ella examples-um ore class</td><td>andha class</td><td>Overcast [4+, 0−] → <b>Yes</b></td></tr>
      <tr><td><b>2 · Attributes illa</b></td><td>innum mix, aana indha path-la ella attribute-um use aagiduchu</td><td>examples-oda majority</td><td>ore weather, aana vera vera answer irukura rendu days (noise)</td></tr>
      <tr><td><b>3 · Empty branch</b></td><td>A-oda oru value-kku inga training example illa</td><td><b>parent</b>-oda majority</td><td>Rain-a Temp-aal split panna: endha Rain day-um Hot illa → leaf <b>Yes</b> (Rain = [3+, 2−])</td></tr></table>
    <div class="fbox">${tex(R`\text{leaf label} = \arg\max_{c} |S_c| \qquad \text{error of the leaf} = \frac{\min(n_{+},\, n_{-})}{n_{+} + n_{-}}`)}</div>
    <div class="remember"><b>Nyaabagam vechukko:</b> stop 3 parent-oda examples-a use pannum (branch-la edhuvum illa). Stops 1, 2 node-oda sondha examples. Naalaavadhu optional stop <b>depth limit</b> (slide 13): adhuvum majority leaf podum.</div>`,
    derive: { title: 'Why does a stopped node take the majority label?', steps: [
      ['A leaf answers the same label for every example that reaches it. If it says <b>Yes</b>, every No example is a mistake:', R`\text{errors(Yes)} = n_{-}`],
      ['If it says <b>No</b>, every Yes example is a mistake:', R`\text{errors(No)} = n_{+}`],
      ['Choose the label with fewer mistakes: that is the majority label.', R`\text{errors} = \min(n_{+}, n_{-}) \;\Rightarrow\; \text{label} = \arg\max_c |S_c|`],
      ['As a fraction of the node, with p the share of Yes, the error is never above one half:', R`\text{error rate} = \min(p,\, 1-p) \le \tfrac12`],
      ['Example: if we stopped at the Sunny node [2+, 3−], the leaf says No and makes 2 mistakes out of 5.', R`\min(2, 3) = 2,\quad \tfrac{2}{5} = 0.4`],
    ], tg: { title: 'Nirutthuna node yen majority label edukkudhu?', steps: [
      'Leaf adhukku vara ella example-kkum ore label sollum. <b>Yes</b> sonna, ovvoru No example-um mistake:',
      '<b>No</b> sonna, ovvoru Yes example-um mistake:',
      'Kammi mistakes irukura label-a choose pannunga: adhu dhaan majority label.',
      'Node-oda fraction-aa (p = Yes share) error eppovum paadhi-ku mela pogaadhu:',
      'Udhaaranam: Sunny node [2+, 3−]-la nirutthuna leaf No sollum, 5-la 2 mistakes.'] } },
    help: { say: 'The recursion stops in three situations. In each one ID3 makes a leaf. A pure node is labelled by its class; the other two are labelled by a majority, because the majority makes the fewest mistakes.',
      words: [['Noise', L2s('wrong or random labels in the data; two identical inputs with different answers', 'data-la thappaana illa random labels; ore input-ku vera vera answers')], ['Parent node', L2s('the node just above a branch', 'oru branch-ku nera mela irukura node')]],
      symbols: [[T(R`n_{+}, n_{-}`), L2s('number of Yes and No examples at the node', 'node-la Yes, No examples ennikkai'), 'Sunny: 2, 3'], [T('p'), L2s('share of Yes at the node', 'node-la Yes share'), '2/5 = 0.4']],
      steps: [['Stop 1 at Overcast: all 4 days are Yes.', R`[4+, 0-] \Rightarrow \text{Yes},\ 0 \text{ errors}`], ['Stop 3: if Rain [3+, 2−] were split on Temp, the Hot branch would be empty (no Rain day is Hot).', R`S_{Rain,\,Hot} = \varnothing \Rightarrow \text{majority of } [3+,2-] = \text{Yes}`], ['Stop 2: three identical days [2+, 1−] with every attribute used.', R`\text{majority} = \text{Yes},\ \text{error} = \tfrac13`], ['Majority error in general.', R`\min(p, 1-p)`]],
      answer: 'Pure → its class; no attributes → majority of the node; empty branch → majority of the parent.',
      tg: { say: 'Recursion moonu situations-la nikkum. Ovvonnulayum ID3 oru leaf podum. Pure node-ku adhoda class; matha rendukkum majority, yenna majority dhaan kammi mistakes pannum.',
        steps: ['Overcast-la stop 1: 4 days-um Yes.', 'Stop 3: Rain [3+, 2−]-a Temp-aal split panna Hot branch empty (endha Rain day-um Hot illa).', 'Stop 2: ella attribute-um use aana moonu ore maadhiri days [2+, 1−].', 'Generally majority error.'],
        answer: 'Pure → adhoda class; attributes illa → node-oda majority; empty branch → parent-oda majority.' } },
    check: { q: 'A branch has no training examples at all. What label does ID3 give its leaf?', opts: [['The majority class of the parent node', 'Parent node-oda majority class'], ['Always Yes', 'Eppovum Yes'], ['No leaf: the branch is deleted', 'Leaf illa: branch delete aagum']], ans: 0,
      why: 'The branch has nothing to count, so ID3 uses the examples of the node above it (Mitchell, line 12).', hint: 'An empty branch has no examples of its own. Whose examples can we count?',
      tg: { q: 'Oru branch-la training example onnum illa. ID3 adhoda leaf-ku enna label kudukkum?', why: 'Branch-la ennuradhukku edhuvum illa, so ID3 mela irukura node-oda examples-a use pannum (Mitchell, line 12).', hint: 'Empty branch-ku sondha examples illa. Yaaroda examples-a ennalaam?' } } },

  { k: 'See it happen', real: true, t: 'Growing the Play Tennis tree, level by level', b: `
    ${wordBox('Greedy choice', 'At every node, take the question that looks best <b>right now</b> (the largest gain) and never come back to change it.', `${T(R`A^{*} = \arg\max_{A} \text{Gain}(S_{node}, A)`)}, computed on the examples <b>of that node only</b>.`, 'Greedy makes ID3 fast (no search over all possible trees), but it can miss a smaller tree that a full search would find (Topic 14: inductive bias).', { plain: 'Ovvoru node-layum <b>ippo</b> best-aa theriyura question-a (periya gain) edukkum; thirumbi vandhu maathaadhu.', ml: 'Greedy ID3-a fast aakkudhu (ella possible trees-ayum thedaadhu), aana full search kandupidikkura chinna tree-a miss pannalaam (Topic 14: inductive bias).' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Left:</b> the gains of every candidate at the node being built (the best one is lit). <b>Middle:</b> the gain bars and the tree so far (the amber node is being built). <b>Right:</b> every value and where it comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Left:</b> ippo katra node-la ovvoru candidate-oda gain (best light aagum). <b>Naduvula:</b> gain bars, ippo varaikkum tree (amber node ippo katradhu). <b>Right:</b> ovvoru value-um, adhu enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="grow"></div>`,
    help: { say: 'The tree grows one node at a time. At each node only that node\'s days are used, only the unused attributes are candidates, and the largest gain wins.',
      formula: [[R`\text{Gain}(S_{node}, A) = H(S_{node}) - \sum_v \frac{|S_{node,v}|}{|S_{node}|} H(S_{node,v})`, L2s('the same gain formula, on the node\'s own examples', 'adhe gain formula, node-oda sondha examples-la')]],
      symbols: [[T(R`S_{node}`), L2s('the examples that reached this node', 'indha node-ku vandha examples'), 'Sunny: D1, D2, D8, D9, D11'], [T(R`A^{*}`), L2s('the winning attribute at this node', 'indha node-la jeyicha attribute'), 'Humidity']],
      steps: [['Level 0 (14 days): Outlook wins.', R`0.2467,\ 0.1518,\ 0.0481,\ 0.0292`], ['Overcast [4+, 0−] is pure: leaf Yes, no gains needed.', R`H = 0`], ['Level 1, Sunny [2+, 3−]: Humidity wins.', R`\text{Humidity } 0.9710,\ \text{Temp } 0.5710,\ \text{Wind } 0.0200`], ['Level 1, Rain [3+, 2−]: Wind wins.', R`\text{Wind } 0.9710,\ \text{Temp } 0.0200,\ \text{Humidity } 0.0200`], ['Level 2: all four groups are pure: leaves.', R`[0+,3-],\ [2+,0-],\ [3+,0-],\ [0+,2-]`]],
      answer: 'Outlook at the root, Humidity under Sunny, Wind under Rain; 10 gains were computed in all (4 + 3 + 3).',
      tg: { say: 'Tree oru node oru node-aa valarum. Ovvoru node-layum andha node days mattum, use pannaadha attributes mattum candidates, periya gain jeyikkum.',
        steps: ['Level 0 (14 days): Outlook jeyikkudhu.', 'Overcast [4+, 0−] pure: leaf Yes, gains venaam.', 'Level 1, Sunny [2+, 3−]: Humidity jeyikkudhu.', 'Level 1, Rain [3+, 2−]: Wind jeyikkudhu.', 'Level 2: naalu groups-um pure: leaves.'],
        answer: 'Root-la Outlook, Sunny keezha Humidity, Rain keezha Wind; mottham 10 gains kandupidichom (4 + 3 + 3).' } } },

  { k: 'Worked example', t: 'Level 2: the Sunny branch, every gain', b: `
    <p><b>Level 1 (recap of Topic 12):</b> on all 14 days, Gain(Outlook) = <b>0.2467</b> &gt; Humidity 0.1518 &gt; Wind 0.0481 &gt; Temp 0.0292, so Outlook is the root.</p>
    <p><b>Level 2:</b> only the 5 Sunny days, ${T(R`S_{Sunny} = [2+, 3-]`)}, ${T(R`H(S_{Sunny}) = -\tfrac25\log_2\tfrac25 - \tfrac35\log_2\tfrac35 = 0.9710`)}. Candidates: Temp, Humidity, Wind.</p>
    ${subTable(SUNNY, 2)}
    <table class="t"><tr><th>Candidate</th><th>Groups (Yes / No)</th><th>Weighted entropy after</th><th>Gain</th></tr>
      <tr><td>Temp</td><td>Hot [0, 2] · Mild [1, 1] · Cool [1, 0]</td><td>2/5 (0) + 2/5 (1) + 1/5 (0) = 0.4000</td><td>0.9710 − 0.4000 = <b>0.5710</b></td></tr>
      <tr style="background:var(--acc-bg)"><td><b>Humidity</b></td><td>High [0, 3] · Normal [2, 0]</td><td>3/5 (0) + 2/5 (0) = 0</td><td>0.9710 − 0 = <b>0.9710</b> ✓</td></tr>
      <tr><td>Wind</td><td>Weak [1, 2] · Strong [1, 1]</td><td>3/5 (0.9183) + 2/5 (1) = 0.9510</td><td>0.9710 − 0.9510 = <b>0.0200</b></td></tr></table>
    <div class="remember"><b>Humidity</b> splits the Sunny days into two <b>pure</b> groups, so its gain equals all of H(S<sub>Sunny</sub>), the largest possible. Both children are leaves: High → <b>No</b>, Normal → <b>Yes</b>.</div>`,
    tb: `
    <p><b>Level 1 (Topic 12 recap):</b> ella 14 days-la Gain(Outlook) = <b>0.2467</b> &gt; Humidity 0.1518 &gt; Wind 0.0481 &gt; Temp 0.0292, so Outlook root.</p>
    <p><b>Level 2:</b> 5 Sunny days mattum, ${T(R`S_{Sunny} = [2+, 3-]`)}, ${T(R`H(S_{Sunny}) = -\tfrac25\log_2\tfrac25 - \tfrac35\log_2\tfrac35 = 0.9710`)}. Candidates: Temp, Humidity, Wind.</p>
    ${subTable(SUNNY, 2)}
    <table class="t"><tr><th>Candidate</th><th>Groups (Yes / No)</th><th>Appuram weighted entropy</th><th>Gain</th></tr>
      <tr><td>Temp</td><td>Hot [0, 2] · Mild [1, 1] · Cool [1, 0]</td><td>2/5 (0) + 2/5 (1) + 1/5 (0) = 0.4000</td><td>0.9710 − 0.4000 = <b>0.5710</b></td></tr>
      <tr style="background:var(--acc-bg)"><td><b>Humidity</b></td><td>High [0, 3] · Normal [2, 0]</td><td>3/5 (0) + 2/5 (0) = 0</td><td>0.9710 − 0 = <b>0.9710</b> ✓</td></tr>
      <tr><td>Wind</td><td>Weak [1, 2] · Strong [1, 1]</td><td>3/5 (0.9183) + 2/5 (1) = 0.9510</td><td>0.9710 − 0.9510 = <b>0.0200</b></td></tr></table>
    <div class="remember"><b>Humidity</b> Sunny days-a rendu <b>pure</b> groups-aa pirikkudhu, so adhoda gain = mottha H(S<sub>Sunny</sub>), mudinja periya gain. Rendu children-um leaves: High → <b>No</b>, Normal → <b>Yes</b>.</div>`,
    help: { say: 'At the Sunny node we repeat Topic 12\'s five steps, but only with the 5 Sunny days and only with the 3 unused attributes.',
      symbols: [[T(R`S_{Sunny}`), L2s('the 5 Sunny days: D1, D2, D8, D9, D11', '5 Sunny days: D1, D2, D8, D9, D11'), '[2+, 3−]'], [T(R`H(S_{Sunny})`), L2s('entropy before the question at this node', 'indha node-la question-ku munnaadi entropy'), '0.9710']],
      steps: [['Entropy of the Sunny node.', R`H = -\tfrac25\log_2\tfrac25 - \tfrac35\log_2\tfrac35 = 0.5288 + 0.4422 = 0.9710`], ['Temp: Hot [0, 2] and Cool [1, 0] are pure; Mild [1, 1] has H = 1.', R`\tfrac25(0) + \tfrac25(1) + \tfrac15(0) = 0.4,\quad 0.9710 - 0.4 = 0.5710`], ['Humidity: High [0, 3] and Normal [2, 0] are both pure.', R`\tfrac35(0) + \tfrac25(0) = 0,\quad 0.9710 - 0 = 0.9710`], ['Wind: Weak [1, 2] has H = 0.9183, Strong [1, 1] has H = 1.', R`\tfrac35(0.9183) + \tfrac25(1) = 0.9510,\quad 0.9710 - 0.9510 = 0.0200`], ['Choose the largest.', R`0.9710 > 0.5710 > 0.0200 \Rightarrow \text{Humidity}`]],
      answer: 'Sunny → Humidity (gain 0.971); High → No, Normal → Yes.',
      tg: { say: 'Sunny node-la Topic 12-oda 5 steps-a repeat pannrom, aana 5 Sunny days mattum, use pannaadha 3 attributes mattum.',
        steps: ['Sunny node-oda entropy.', 'Temp: Hot [0, 2], Cool [1, 0] pure; Mild [1, 1]-ku H = 1.', 'Humidity: High [0, 3], Normal [2, 0] rendum pure.', 'Wind: Weak [1, 2]-ku H = 0.9183, Strong [1, 1]-ku H = 1.', 'Periyadha choose pannunga.'],
        answer: 'Sunny → Humidity (gain 0.971); High → No, Normal → Yes.' } },
    check: { q: 'Why is Outlook not a candidate at the Sunny node?', opts: [['Its gain is too small', 'Adhoda gain romba kammi'], ['It is already used on this path: every Sunny day has Outlook = Sunny', 'Indha path-la already use aagiduchu: ella Sunny day-kkum Outlook = Sunny'], ['It has three values', 'Adhukku moonu values']], ans: 1,
      why: 'Inside the Sunny branch Outlook has only one value, so splitting on it again gives zero gain. ID3 passes Attributes − {Outlook}.', hint: 'What value of Outlook do the 5 days in this branch have?',
      tg: { q: 'Sunny node-la Outlook yen candidate illa?', why: 'Sunny branch-kulla Outlook-ku ore value dhaan, so thirumba split panna gain zero. ID3 Attributes − {Outlook} anuppum.', hint: 'Indha branch-la irukura 5 days-kkum Outlook value enna?' } } },

  { k: 'Worked example', t: 'Level 2: the Rain branch, and a tie', b: `
    <p>Only the 5 Rain days: ${T(R`S_{Rain} = [3+, 2-]`)}, ${T(R`H(S_{Rain}) = 0.9710`)} (the same mix as Sunny, the other way round).</p>
    ${subTable(RAIN, 3)}
    <table class="t"><tr><th>Candidate</th><th>Groups (Yes / No)</th><th>Weighted entropy after</th><th>Gain</th></tr>
      <tr><td>Temp</td><td>Hot [0, 0] · Mild [2, 1] · Cool [1, 1]</td><td>0 + 3/5 (0.9183) + 2/5 (1) = 0.9510</td><td><b>0.0200</b></td></tr>
      <tr><td>Humidity</td><td>High [1, 1] · Normal [2, 1]</td><td>2/5 (1) + 3/5 (0.9183) = 0.9510</td><td><b>0.0200</b></td></tr>
      <tr style="background:var(--acc-bg)"><td><b>Wind</b></td><td>Weak [3, 0] · Strong [0, 2]</td><td>3/5 (0) + 2/5 (0) = 0</td><td><b>0.9710</b> ✓</td></tr></table>
    <ul class="pts">
      <li><b>Wind</b> wins and makes two pure leaves: Weak → <b>Yes</b>, Strong → <b>No</b>.</li>
      <li><b>A tie:</b> Temp and Humidity both give exactly 0.0200 (they make the same group sizes and mixes). A tie only matters when it is for the <b>top</b> place; then ID3 takes the first attribute in a fixed order (Python's <code>max</code> returns the first largest). Here Wind is far ahead, so the tie changes nothing.</li>
      <li>Temp has <b>no Hot Rain day</b>: if Temp had won, its Hot branch would be <b>empty</b> → leaf = majority of Rain = Yes (stop 3).</li>
    </ul>`,
    tb: `
    <p>5 Rain days mattum: ${T(R`S_{Rain} = [3+, 2-]`)}, ${T(R`H(S_{Rain}) = 0.9710`)} (Sunny-oda adhe mix, thalaikeezha).</p>
    ${subTable(RAIN, 3)}
    <table class="t"><tr><th>Candidate</th><th>Groups (Yes / No)</th><th>Appuram weighted entropy</th><th>Gain</th></tr>
      <tr><td>Temp</td><td>Hot [0, 0] · Mild [2, 1] · Cool [1, 1]</td><td>0 + 3/5 (0.9183) + 2/5 (1) = 0.9510</td><td><b>0.0200</b></td></tr>
      <tr><td>Humidity</td><td>High [1, 1] · Normal [2, 1]</td><td>2/5 (1) + 3/5 (0.9183) = 0.9510</td><td><b>0.0200</b></td></tr>
      <tr style="background:var(--acc-bg)"><td><b>Wind</b></td><td>Weak [3, 0] · Strong [0, 2]</td><td>3/5 (0) + 2/5 (0) = 0</td><td><b>0.9710</b> ✓</td></tr></table>
    <ul class="pts">
      <li><b>Wind</b> jeyichu rendu pure leaves podudhu: Weak → <b>Yes</b>, Strong → <b>No</b>.</li>
      <li><b>Tie:</b> Temp, Humidity rendum sariyaa 0.0200 (ore group sizes, ore mix). <b>Top</b> place-ku tie vandhaa mattum dhaan prachanai; appo ID3 fixed order-la first attribute-a edukkum (Python <code>max</code> first periyadha return pannum). Inga Wind romba munnaadi, so tie edhaiyum maathala.</li>
      <li>Temp-la <b>Hot Rain day illa</b>: Temp jeyichirundhaa adhoda Hot branch <b>empty</b> → leaf = Rain majority = Yes (stop 3).</li>
    </ul>`,
    help: { say: 'The Rain node is solved the same way. Two candidates tie, but the winner is clear. Notice the empty Hot group: it carries weight 0, so it changes nothing in the gain.',
      steps: [['Entropy of the Rain node.', R`H([3,2]) = 0.4422 + 0.5288 = 0.9710`], ['Temp: Hot is empty (weight 0), Mild [2, 1], Cool [1, 1].', R`0 + \tfrac35(0.9183) + \tfrac25(1) = 0.9510,\quad \text{Gain} = 0.0200`], ['Humidity: High [1, 1], Normal [2, 1].', R`\tfrac25(1) + \tfrac35(0.9183) = 0.9510,\quad \text{Gain} = 0.0200`], ['Wind: Weak [3, 0] and Strong [0, 2] are pure.', R`\text{Gain} = 0.9710 - 0 = 0.9710`], ['Choose the largest; the tie is only between the losers.', R`0.9710 > 0.0200 = 0.0200 \Rightarrow \text{Wind}`]],
      answer: 'Rain → Wind (gain 0.971); Weak → Yes, Strong → No.',
      tg: { say: 'Rain node-um adhe maadhiri solve aagudhu. Rendu candidates tie, aana jeyikkuradhu theliva theriyudhu. Empty Hot group-a gavaninga: adhoda weight 0, so gain-la edhuvum maathaadhu.',
        steps: ['Rain node-oda entropy.', 'Temp: Hot empty (weight 0), Mild [2, 1], Cool [1, 1].', 'Humidity: High [1, 1], Normal [2, 1].', 'Wind: Weak [3, 0], Strong [0, 2] pure.', 'Periyadha choose pannunga; tie thoathavanga naduvula mattum.'],
        answer: 'Rain → Wind (gain 0.971); Weak → Yes, Strong → No.' } },
    check: { q: 'Temp and Humidity tie at 0.020 at the Rain node. What does ID3 do?', opts: [['Stops and makes a leaf', 'Nirutthi leaf podum'], ['Asks Wind, because 0.971 is the largest; the tie does not matter', 'Wind kekkum, yenna 0.971 dhaan periyadhu; tie mukkiyam illa'], ['Asks Temp and Humidity together', 'Temp, Humidity rendaiyum serthu kekkum']], ans: 1,
      why: 'ID3 only needs the single largest gain. A tie for second place is never used.', hint: 'Which gain is the largest of the three?',
      tg: { q: 'Rain node-la Temp, Humidity 0.020-la tie. ID3 enna pannum?', why: 'ID3-ku ore oru periya gain dhaan venum. Second place tie use aagaadhu.', hint: 'Moonula endha gain periyadhu?' } } },

  { k: 'The result', t: 'The finished tree, and the same tree as rules', b: `
    <div style="overflow-x:auto">${TREE_HTML}</div>
    <table class="t"><tr><th>#</th><th>Rule (one per leaf: follow the path from the root)</th><th>Training days</th></tr>
      <tr><td>1</td><td>IF Outlook = Sunny AND Humidity = High THEN Play = <b>No</b></td><td>3 (D1, D2, D8)</td></tr>
      <tr><td>2</td><td>IF Outlook = Sunny AND Humidity = Normal THEN Play = <b>Yes</b></td><td>2 (D9, D11)</td></tr>
      <tr><td>3</td><td>IF Outlook = Overcast THEN Play = <b>Yes</b></td><td>4 (D3, D7, D12, D13)</td></tr>
      <tr><td>4</td><td>IF Outlook = Rain AND Wind = Weak THEN Play = <b>Yes</b></td><td>3 (D4, D5, D10)</td></tr>
      <tr><td>5</td><td>IF Outlook = Rain AND Wind = Strong THEN Play = <b>No</b></td><td>2 (D6, D14)</td></tr></table>
    <div class="fbox">${tex(R`\text{Play} = \text{Yes} \iff (\text{Sunny} \land \text{Normal}) \lor \text{Overcast} \lor (\text{Rain} \land \text{Weak})`)}</div>
    <div class="remember"><b>Size:</b> 3 decision nodes + 5 leaves = 8 nodes (= 8 calls of ID3), depth 2. Every leaf is pure, so the tree classifies all 14 training days correctly. <b>Temp is never used</b>: ID3 asks only the questions it needs.</div>`,
    tb: `
    <div style="overflow-x:auto">${TREE_HTML}</div>
    <table class="t"><tr><th>#</th><th>Rule (ovvoru leaf-kkum onnu: root-la irundhu path-a follow pannunga)</th><th>Training days</th></tr>
      <tr><td>1</td><td>IF Outlook = Sunny AND Humidity = High THEN Play = <b>No</b></td><td>3 (D1, D2, D8)</td></tr>
      <tr><td>2</td><td>IF Outlook = Sunny AND Humidity = Normal THEN Play = <b>Yes</b></td><td>2 (D9, D11)</td></tr>
      <tr><td>3</td><td>IF Outlook = Overcast THEN Play = <b>Yes</b></td><td>4 (D3, D7, D12, D13)</td></tr>
      <tr><td>4</td><td>IF Outlook = Rain AND Wind = Weak THEN Play = <b>Yes</b></td><td>3 (D4, D5, D10)</td></tr>
      <tr><td>5</td><td>IF Outlook = Rain AND Wind = Strong THEN Play = <b>No</b></td><td>2 (D6, D14)</td></tr></table>
    <div class="fbox">${tex(R`\text{Play} = \text{Yes} \iff (\text{Sunny} \land \text{Normal}) \lor \text{Overcast} \lor (\text{Rain} \land \text{Weak})`)}</div>
    <div class="remember"><b>Size:</b> 3 decision nodes + 5 leaves = 8 nodes (= ID3-oda 8 calls), depth 2. Ella leaf-um pure, so tree 14 training days-ayum correct-aa classify pannum. <b>Temp use-e aagala</b>: ID3 thevaiyaana questions mattum kekkum.</div>`,
    help: { say: 'Every path from the root to a leaf is one IF–THEN rule: the tests on the path are joined with AND, and the leaf gives the THEN part. All the Yes rules joined with OR describe when to play.',
      words: [['Rule', L2s('IF (tests on one path, joined by AND) THEN (the leaf label)', 'IF (oru path-la tests, AND-aal serthu) THEN (leaf label)')], ['Disjunction of conjunctions', L2s('an OR of AND-groups: how a tree describes a class', 'AND groups-oda OR: tree oru class-a epdi describe pannudhu')]],
      steps: [['Count the decision nodes and leaves.', R`3 + 5 = 8 \text{ nodes},\ \text{depth} = 2`], ['One rule per leaf.', R`5 \text{ leaves} \Rightarrow 5 \text{ rules}`], ['Each training day reaches exactly one leaf; add the supports.', R`3 + 2 + 4 + 3 + 2 = 14`], ['All leaves pure, so training accuracy:', R`\tfrac{14}{14} = 100\%`], ['The Yes leaves as one formula.', R`(\text{Sunny}\land\text{Normal}) \lor \text{Overcast} \lor (\text{Rain}\land\text{Weak})`]],
      answer: '5 rules; 8 nodes; depth 2; 100% on the training days; Temp not used.',
      tg: { say: 'Root-la irundhu leaf varaikkum ovvoru path-um oru IF–THEN rule: path-la irukura tests AND-aal serum, leaf THEN part-a kudukkum. Ella Yes rules-ayum OR-aal serthaa eppo vilaiyaadalaam nu theriyum.',
        steps: ['Decision nodes, leaves ennunga.', 'Ovvoru leaf-kkum oru rule.', 'Ovvoru training day-um sariyaa oru leaf-ku pogum; supports add pannunga.', 'Ella leaf-um pure, so training accuracy:', 'Yes leaves oru formula-aa.'],
        answer: '5 rules; 8 nodes; depth 2; training days-la 100%; Temp use aagala.' } },
    check: { q: 'How many IF–THEN rules does the finished tree give?', opts: ['3', '5', '8'], ans: 1,
      why: 'One rule per leaf, and the tree has 5 leaves. (8 is the number of all nodes, 3 the number of decision nodes.)', hint: 'Count the leaves (the round boxes).',
      tg: { q: 'Mudinja tree evlo IF–THEN rules kudukkum?', why: 'Ovvoru leaf-kkum oru rule, tree-la 5 leaves. (8 = ella nodes, 3 = decision nodes.)', hint: 'Leaves-a (round boxes) ennunga.' } } },

  { k: 'New word', real: true, t: 'Classifying a new day with the tree', b: `
    ${wordBox('Classify (predict)', 'Start at the root, answer its question for the new day, follow that branch, and repeat until you reach a leaf. The leaf is the prediction.', `Follow the path: ${T(R`x \to \text{leaf}(x)`)}. Only the attributes on the path are looked at. Accuracy ${T(R`= \frac{\#\text{correct}}{\#\text{days}}`)}.`, 'This is how the trained model is used. On days it has never seen (a test set) we measure its <b>accuracy</b>. An attribute value never seen in training needs a default answer.', { plain: 'Root-la start pannunga, pudhu day-ku adhoda question-ku answer pannunga, andha branch-la ponga, leaf varra varaikkum repeat. Leaf dhaan prediction.', ml: 'Train panna model-a idhu maadhiri dhaan use pannuvom. Paakkaadha days-la (test set) adhoda <b>accuracy</b> measure pannuvom. Training-la paakkaadha value-ku oru default answer venum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. The amber path shows where the new day goes. <b>Left:</b> the questions asked. <b>Right:</b> the values of the day and the answer.', '<b>Play</b> illa <b>Next step</b> press pannunga. Amber path pudhu day enga pogudhu nu kaattum. <b>Left:</b> ketta questions. <b>Right:</b> day-oda values, answer.')}</p>
    <div class="anim" data-anim="classify"></div>`,
    help: { say: 'To classify, walk down the tree. Each node asks one question; the answer picks the branch. A leaf gives the class. Then compare the predictions with the true answers to get the accuracy.',
      formula: [[R`\text{accuracy} = \frac{\text{number of correct predictions}}{\text{number of examples}}`, L2s('how often the tree is right', 'tree evlo thadava correct')]],
      steps: [['Mitchell\'s new day ⟨Sunny, Cool, High, Strong⟩: Outlook = Sunny → Humidity node.', R`\text{Outlook} = \text{Sunny}`], ['Humidity = High → leaf No. Temp and Wind are never looked at.', R`\hat{y} = \text{No}`], ['Our 5 test days: predictions No, Yes, Yes, Yes, No; true No, Yes, Yes, No, No.', R`4 \text{ correct out of } 5`], ['Test accuracy.', R`\tfrac45 = 0.8 = 80\%`], ['A value never seen (Outlook = Foggy): no branch, so use a default (the majority Yes).', R`\hat{y} = \text{Yes (default)}`]],
      answer: '⟨Sunny, Cool, High, Strong⟩ → No. Test accuracy 4/5 = 0.8 (T4 is the mistake).',
      tg: { say: 'Classify panna tree-la keezha nadandhu ponga. Ovvoru node-um oru question kekkum; answer branch-a choose pannum. Leaf class-a kudukkum. Appuram predictions-a true answers-oda compare panni accuracy kandupidinga.',
        steps: ['Mitchell-oda pudhu day ⟨Sunny, Cool, High, Strong⟩: Outlook = Sunny → Humidity node.', 'Humidity = High → leaf No. Temp, Wind-a paakkave illa.', 'Namma 5 test days: predictions No, Yes, Yes, Yes, No; true No, Yes, Yes, No, No.', 'Test accuracy.', 'Paakkaadha value (Outlook = Foggy): branch illa, so default (majority Yes).'],
        answer: '⟨Sunny, Cool, High, Strong⟩ → No. Test accuracy 4/5 = 0.8 (T4 dhaan mistake).' } } },

  { k: 'Step 3 of the theory', t: 'Why each attribute is used at most once on a path', b: `
    <p>Line 14 passes ${T(R`\text{Attributes} - \{A\}`)} to the subtree. This is not just a rule we obey: asking A again would give <b>zero gain</b>.</p>
    <div class="fbox">${tex(R`x \in S_v \Rightarrow A(x) = v \quad\Rightarrow\quad \text{Gain}(S_v, A) = 0`)}</div>
    <ul class="pts">
      <li>So on any path from the root to a leaf, each attribute appears <b>at most once</b>.</li>
      <li>Every level removes one attribute, so with ${T('m')} attributes the tree has <b>depth ≤ m</b>. Play Tennis: m = 4, actual depth 2.</li>
      <li>This also proves that ID3 always <b>stops</b>: after at most m levels the attribute list is empty and stop 2 fires.</li>
      <li>Different paths may use the same attribute (in a bigger tree Humidity could appear under Sunny <b>and</b> under Rain).</li>
    </ul>`,
    tb: `
    <p>Line 14 subtree-ku ${T(R`\text{Attributes} - \{A\}`)} anuppudhu. Idhu verum rule illa: A-va thirumba ketta <b>gain zero</b>.</p>
    <div class="fbox">${tex(R`x \in S_v \Rightarrow A(x) = v \quad\Rightarrow\quad \text{Gain}(S_v, A) = 0`)}</div>
    <ul class="pts">
      <li>So root-la irundhu leaf varaikkum endha path-layum ovvoru attribute-um <b>maximum oru thadava</b> dhaan varum.</li>
      <li>Ovvoru level-um oru attribute-a remove pannum, so ${T('m')} attributes-ku tree <b>depth ≤ m</b>. Play Tennis: m = 4, actual depth 2.</li>
      <li>ID3 eppovum <b>nikkum</b> nu idhu prove pannudhu: maximum m levels-ku appuram attribute list empty, stop 2 varum.</li>
      <li>Vera vera paths ore attribute-a use pannalaam (periya tree-la Humidity Sunny keezhayum Rain keezhayum varalaam).</li>
    </ul>`,
    derive: { title: 'Prove: splitting again on a used attribute gives zero gain', steps: [
      ['Inside the branch A = v, every example has the same value of A:', R`\forall x \in S_v:\ A(x) = v`],
      ['Split S_v on A again. One group gets all the examples, every other group is empty:', R`(S_v)_v = S_v,\qquad (S_v)_{u} = \varnothing \ \ (u \ne v)`],
      ['The weighted entropy after the split is just the entropy before:', R`H(S_v \mid A) = \tfrac{|S_v|}{|S_v|}H(S_v) + \sum_{u \ne v} 0 \cdot H(\varnothing) = H(S_v)`],
      ['So the gain is zero: the question tells us nothing new.', R`\text{Gain}(S_v, A) = H(S_v) - H(S_v) = 0`],
      ['Each recursive call has one attribute fewer, so the depth is bounded and the recursion must end:', R`|\mathcal{A}_{\text{depth } d}| = m - d \;\Rightarrow\; \text{depth} \le m`],
    ], tg: { title: 'Prove: use panna attribute-la thirumba split panna gain zero', steps: [
      'A = v branch-kulla ella example-kkum A-oda value same:',
      'S_v-a A-aal thirumba split pannunga. Oru group-ku ella examples-um, matha groups empty:',
      'Split-ku appuram weighted entropy = munnaadi irundha entropy-ye:',
      'So gain zero: question pudhusa edhuvum sollala.',
      'Ovvoru recursive call-kkum oru attribute kammi, so depth-ku limit irukku, recursion kandippaa mudiyum:'] } },
    help: { say: 'Inside a branch, the attribute that made the branch has only one value left. A question with only one possible answer cannot separate anything, so its gain is 0. Removing it also guarantees that the recursion ends.',
      symbols: [[T(R`S_v`), L2s('the examples in the branch A = v', 'A = v branch-la irukura examples'), 'the 5 Sunny days'], [T('m'), L2s('number of attributes', 'attributes ennikkai'), '4']],
      steps: [['Sunny branch: all 5 days have Outlook = Sunny.', R`S_{Sunny} \text{ split on Outlook} \to \text{Sunny } [2,3],\ \text{Overcast } \varnothing,\ \text{Rain } \varnothing`], ['After = before.', R`\tfrac55(0.9710) + 0 + 0 = 0.9710`], ['Gain.', R`0.9710 - 0.9710 = 0`], ['Depth bound.', R`\text{depth} \le m = 4 \quad (\text{actual } 2)`]],
      answer: 'Gain of a used attribute = 0, so ID3 drops it; therefore depth ≤ m and ID3 always terminates.',
      tg: { say: 'Oru branch-kulla, andha branch-a uruvaakkuna attribute-ku ore value dhaan meedhi. Ore answer dhaan irukura question edhaiyum pirikka mudiyaadhu, so gain 0. Adha remove panradhaala recursion kandippaa mudiyum.',
        steps: ['Sunny branch: 5 days-kkum Outlook = Sunny.', 'Appuram = munnaadi.', 'Gain.', 'Depth bound.'],
        answer: 'Use panna attribute gain = 0, so ID3 adha vittudum; adhanaala depth ≤ m, ID3 eppovum mudiyum.' } },
    check: { q: 'A dataset has 6 attributes. What is the largest possible depth of an ID3 tree?', opts: ['3', '6', ['No limit', 'Limit illa']], ans: 1,
      why: 'Each level uses up one attribute and an attribute is never repeated on a path, so the depth is at most 6.', hint: 'How many attributes are removed per level?',
      tg: { q: 'Oru dataset-la 6 attributes. ID3 tree-oda mudinja periya depth enna?', why: 'Ovvoru level-um oru attribute-a use pannum, path-la attribute repeat aagaadhu, so depth maximum 6.', hint: 'Ovvoru level-layum evlo attributes remove aagudhu?' } } },

  { k: 'Step 4 of the theory', t: 'How much work does ID3 do?', b: `
    <p>Let ${T('n')} = number of training examples and ${T('m')} = number of attributes.</p>
    <table class="t"><tr><th>Part</th><th>Cost</th><th>Play Tennis</th></tr>
      <tr><td>One gain at a node with |S| examples</td><td>one pass over the examples: ${T(R`O(|S|)`)}</td><td>14 looks at the root</td></tr>
      <tr><td>All candidates at the node (k attributes left)</td><td>${T(R`O(k\,|S|)`)}</td><td>4 × 14 = 56</td></tr>
      <tr><td>One whole level (the nodes hold different examples)</td><td>${T(R`O(m\,n)`)}</td><td>level 1: 3 × 5 + 3 × 5 = 30</td></tr>
      <tr><td>All levels (depth ≤ m)</td><td>${T(R`O(n\,m^2)`)}</td><td>56 + 30 = <b>86</b> ≤ 14 × 4² = 224</td></tr></table>
    <div class="remember"><b>Tree size:</b> each training example ends in exactly one leaf, so the number of non-empty leaves is at most n; the depth is at most m. Play Tennis: 10 gains, 86 example-looks, 8 nodes, 5 leaves. ID3 is fast because it is <b>greedy</b>: it never searches over all possible trees (there are far too many).</div>`,
    tb: `
    <p>${T('n')} = training examples ennikkai, ${T('m')} = attributes ennikkai.</p>
    <table class="t"><tr><th>Part</th><th>Cost</th><th>Play Tennis</th></tr>
      <tr><td>|S| examples irukura node-la oru gain</td><td>examples mela oru pass: ${T(R`O(|S|)`)}</td><td>root-la 14 looks</td></tr>
      <tr><td>Node-la ella candidates (k attributes meedhi)</td><td>${T(R`O(k\,|S|)`)}</td><td>4 × 14 = 56</td></tr>
      <tr><td>Oru mottha level (nodes-la vera vera examples)</td><td>${T(R`O(m\,n)`)}</td><td>level 1: 3 × 5 + 3 × 5 = 30</td></tr>
      <tr><td>Ella levels (depth ≤ m)</td><td>${T(R`O(n\,m^2)`)}</td><td>56 + 30 = <b>86</b> ≤ 14 × 4² = 224</td></tr></table>
    <div class="remember"><b>Tree size:</b> ovvoru training example-um sariyaa oru leaf-la mudiyum, so non-empty leaves maximum n; depth maximum m. Play Tennis: 10 gains, 86 example-looks, 8 nodes, 5 leaves. ID3 <b>greedy</b> adhanaala fast: ella possible trees-ayum thedaadhu (adhu romba romba adhigam).</div>`,
    derive: { title: 'Derive the running time O(n·m²)', steps: [
      ['To get one gain at a node, count Yes / No for every value of A: one pass over the node\'s examples.', R`\text{cost}(\text{Gain}(S, A)) = O(|S|)`],
      ['A node with k unused attributes computes k gains.', R`\text{cost(node)} = O(k\,|S|) \le O(m\,|S|)`],
      ['The nodes on one level hold <b>disjoint</b> subsets of the training data, so their sizes add up to at most n.', R`\sum_{\text{nodes on a level}} |S_{node}| \le n \;\Rightarrow\; \text{cost(level)} = O(m\,n)`],
      ['There are at most m levels (one attribute is used per level).', R`\text{total} = O(m\,n) \times m = O(n\,m^2)`],
      ['Play Tennis: count the example-looks exactly.', R`4 \times 14 + 3 \times 5 + 3 \times 5 = 56 + 15 + 15 = 86 \;\le\; 14 \times 4^2 = 224`],
    ], tg: { title: 'Running time O(n·m²)-a derive pannalaam', steps: [
      'Oru node-la oru gain kandupidikka, A-oda ovvoru value-kkum Yes / No count pannanum: node examples mela oru pass.',
      'k unused attributes irukura node k gains kandupidikkum.',
      'Oru level-la irukura nodes training data-oda <b>vera vera</b> (overlap illaadha) subsets vechirukku, so avanga sizes add panna maximum n.',
      'Maximum m levels (ovvoru level-kkum oru attribute).',
      'Play Tennis: example-looks-a sariyaa ennunga.'] } },
    help: { say: 'The work is counting. Each gain counts the examples of one node once. On one level the nodes share out the examples, so one level costs about m·n, and there are at most m levels.',
      words: [['Big-O', L2s('how the work grows with the input size, ignoring constant factors', 'input size-oda work epdi valarudhu; constant factors-a vittudrom')], ['Disjoint', L2s('no example is in two groups at once', 'endha example-um rendu groups-la irukkaadhu')]],
      symbols: [[T('n'), L2s('number of training examples', 'training examples ennikkai'), '14'], [T('m'), L2s('number of attributes', 'attributes ennikkai'), '4'], [T('k'), L2s('attributes still unused at a node', 'oru node-la innum use aagaadha attributes'), '4 at the root, 3 below']],
      steps: [['Root: 4 gains on 14 days.', R`4 \times 14 = 56`], ['Sunny: 3 gains on 5 days. Rain: 3 gains on 5 days. Overcast is pure: 0.', R`3 \times 5 + 3 \times 5 = 30`], ['Total and the bound.', R`56 + 30 = 86 \le n\,m^2 = 224`], ['Number of gains.', R`4 + 3 + 3 = 10`]],
      answer: 'O(n·m²) in the worst case; Play Tennis needs 10 gains and 86 example-looks.',
      tg: { say: 'Work = counting. Ovvoru gain-um oru node examples-a oru thadava count pannum. Oru level-la nodes examples-a pangu pottukkum, so oru level ≈ m·n, maximum m levels.',
        steps: ['Root: 14 days-la 4 gains.', 'Sunny: 5 days-la 3 gains. Rain: 5 days-la 3 gains. Overcast pure: 0.', 'Total, bound.', 'Gains ennikkai.'],
        answer: 'Worst case O(n·m²); Play Tennis-ku 10 gains, 86 example-looks.' } },
    check: { q: 'Why does ID3 compute no gains at the Overcast node?', opts: [['Overcast has too few days', 'Overcast-la days kammi'], ['It is pure, so stop 1 makes a leaf before any gain is computed', 'Adhu pure, so endha gain-um kandupidikkradhukku munnaadiye stop 1 leaf podudhu'], ['All attributes are used', 'Ella attributes-um use aagiduchu']], ans: 1,
      why: 'The stopping conditions are checked first. [4+, 0−] is pure, so the call returns "Yes" immediately.', hint: 'Which comes first in the algorithm: the stops or the gains?',
      tg: { q: 'Overcast node-la ID3 yen endha gain-um kandupidikkala?', why: 'Stopping conditions modhalla check aagum. [4+, 0−] pure, so call udane "Yes" return pannum.', hint: 'Algorithm-la edhu modhalla: stops-aa gains-aa?' } } },

  { k: 'Step 5 of the theory', t: 'Stopping early: a depth limit', b: `
    <p>We can add one more stop: <b>if depth = max_depth, make a majority leaf</b>. This keeps the tree small (it is called <b>pre-pruning</b>; Topic 15 studies it).</p>
    <table class="t"><tr><th>max_depth</th><th>Tree</th><th>Nodes</th><th>Leaves</th><th>Training accuracy</th><th>Test accuracy (5 new days)</th></tr>
      <tr><td>0</td><td>one leaf: Yes (majority of [9+, 5−])</td><td>1</td><td>1</td><td>9/14 = 0.643</td><td>2/5 = 0.4</td></tr>
      <tr><td>1</td><td>Outlook → Sunny: <b>No</b> [2+, 3−], Overcast: Yes, Rain: <b>Yes</b> [3+, 2−]</td><td>4</td><td>3</td><td>10/14 = 0.714</td><td>4/5 = 0.8</td></tr>
      <tr><td>2 (full)</td><td>the finished tree</td><td>8</td><td>5</td><td>14/14 = 1.000</td><td>4/5 = 0.8</td></tr></table>
    <div class="remember"><b>Look:</b> going from depth 1 to depth 2 makes the training accuracy perfect, but the test accuracy does not improve. A tree that fits the training days perfectly is not always better on new days: this is the first sign of <b>overfitting</b> (Topic 15).</div>`,
    tb: `
    <p>Innoru stop podalaam: <b>depth = max_depth aanaa majority leaf podu</b>. Idhu tree-a chinnadha vechukkum (<b>pre-pruning</b> nu peru; Topic 15-la paarpom).</p>
    <table class="t"><tr><th>max_depth</th><th>Tree</th><th>Nodes</th><th>Leaves</th><th>Training accuracy</th><th>Test accuracy (5 pudhu days)</th></tr>
      <tr><td>0</td><td>oru leaf: Yes ([9+, 5−] majority)</td><td>1</td><td>1</td><td>9/14 = 0.643</td><td>2/5 = 0.4</td></tr>
      <tr><td>1</td><td>Outlook → Sunny: <b>No</b> [2+, 3−], Overcast: Yes, Rain: <b>Yes</b> [3+, 2−]</td><td>4</td><td>3</td><td>10/14 = 0.714</td><td>4/5 = 0.8</td></tr>
      <tr><td>2 (full)</td><td>mudinja tree</td><td>8</td><td>5</td><td>14/14 = 1.000</td><td>4/5 = 0.8</td></tr></table>
    <div class="remember"><b>Paarunga:</b> depth 1-la irundhu 2-ku pogum bodhu training accuracy perfect aagudhu, aana test accuracy improve aagala. Training days-ku perfect-aa fit aagura tree pudhu days-la eppovum better illa: idhu <b>overfitting</b>-oda first sign (Topic 15).</div>`,
    help: { say: 'A depth limit stops the recursion early and turns the node into a majority leaf. Small trees make more training mistakes; the full tree makes none. On new days the extra level did not help here.',
      words: [['Pre-pruning', L2s('stopping the growth of the tree early (depth limit, minimum examples)', 'tree valarradha seekiram nirutthuradhu (depth limit, minimum examples)')], ['Test set', L2s('labelled examples not used for training, used to measure accuracy', 'training-ku use pannaadha labelled examples, accuracy measure panna')]],
      steps: [['Depth 0: one leaf, the majority of all days is Yes; the 5 No days are mistakes.', R`\tfrac{9}{14} = 0.643`], ['Depth 1: Sunny leaf No (2 mistakes), Overcast Yes (0), Rain leaf Yes (2 mistakes).', R`\tfrac{14 - 4}{14} = \tfrac{10}{14} = 0.714`], ['Depth 2: every leaf pure.', R`\tfrac{14}{14} = 1`], ['Test, depth 1: only T5 (Rain, Strong, No) is wrong.', R`\tfrac45 = 0.8`], ['Test, depth 2: only T4 (Sunny, Normal, No) is wrong.', R`\tfrac45 = 0.8`]],
      answer: 'Training accuracy 0.643 → 0.714 → 1.000; test accuracy 0.4 → 0.8 → 0.8.',
      tg: { say: 'Depth limit recursion-a seekiram nirutthi node-a majority leaf aakkum. Chinna trees training-la adhiga mistakes pannum; full tree onnum pannaadhu. Pudhu days-la extra level inga help pannala.',
        steps: ['Depth 0: oru leaf, ella days majority Yes; 5 No days mistakes.', 'Depth 1: Sunny leaf No (2 mistakes), Overcast Yes (0), Rain leaf Yes (2 mistakes).', 'Depth 2: ella leaf-um pure.', 'Test, depth 1: T5 (Rain, Strong, No) mattum thappu.', 'Test, depth 2: T4 (Sunny, Normal, No) mattum thappu.'],
        answer: 'Training accuracy 0.643 → 0.714 → 1.000; test accuracy 0.4 → 0.8 → 0.8.' } },
    check: { q: 'With max_depth = 1, what does the Sunny leaf say, and why?', opts: [['Yes, because Outlook = Sunny', 'Yes, yenna Outlook = Sunny'], ['No, the majority of the Sunny days [2+, 3−]', 'No, Sunny days [2+, 3−]-oda majority'], ['Nothing: the branch is empty', 'Onnum illa: branch empty']], ans: 1,
      why: 'At the depth limit the node becomes a majority leaf: 3 No against 2 Yes → No.', hint: 'Count Yes and No among the 5 Sunny days.',
      tg: { q: 'max_depth = 1-la Sunny leaf enna sollum, yen?', why: 'Depth limit-la node majority leaf aagum: 3 No vs 2 Yes → No.', hint: '5 Sunny days-la Yes, No ennunga.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', real: true, t: 'Trace the id3 function, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('We run <code>id3</code> on the 5 <b>Sunny</b> days with the columns Temp, Humidity, Wind. <b>Left:</b> the code, the lit line runs now. <b>Middle:</b> the rows and the call depth (an inner call is shaded). <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', '<code>id3</code>-a 5 <b>Sunny</b> days-la Temp, Humidity, Wind columns-oda run pannrom. <b>Left:</b> code, light aana line ippo run aagudhu. <b>Naduvula:</b> rows, call depth (ulla irukura call shade aagum). <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The function follows the pseudocode: compute the labels, check the two stops, pick the best column, then for each value filter the rows and call itself. Each inner call here returns a leaf at once because its rows are pure.',
      symbols: [['<code>rows</code>', L2s('the examples given to this call', 'indha call-ku kudutha examples'), 'the 5 Sunny days'], ['<code>cols</code>', L2s('the attribute numbers still allowed', 'innum allow aagura attribute numbers'), '[1, 2, 3]'], ['<code>best</code>', L2s('the column with the largest gain', 'periya gain column'), '2 (Humidity)'], ['<code>rest</code>', L2s('cols without best: Attributes − {A}', 'best illaadha cols: Attributes − {A}'), '[1, 3]'], ['<code>subset</code>', L2s('the rows with one value of best', 'best-oda oru value irukura rows'), 'D1, D2, D8 (High)']],
      steps: [['labels = No, No, No, Yes, Yes: not pure; cols is not empty.', R`[2+, 3-]`], ['best = max over the gains.', R`\text{Temp } 0.571,\ \text{Humidity } 0.971,\ \text{Wind } 0.020 \Rightarrow 2`], ['value = High: subset D1, D2, D8 → id3 returns "No" (pure).', R`[0+, 3-]`], ['value = Normal: subset D9, D11 → id3 returns "Yes" (pure).', R`[2+, 0-]`], ['return the dictionary.', R`\{\text{Humidity}: \{\text{High}: \text{No},\ \text{Normal}: \text{Yes}\}\}`]],
      answer: "id3(sunny, [1, 2, 3]) = {'Humidity': {'High': 'No', 'Normal': 'Yes'}} with 3 calls in all.",
      tg: { say: 'Function pseudocode-a follow pannudhu: labels kandupidi, rendu stops check pannu, best column choose pannu, appuram ovvoru value-kkum rows filter panni thannaiye call pannu. Inga ulla irukura ovvoru call-um udane leaf return pannum, yenna adhoda rows pure.',
          steps: ['labels = No, No, No, Yes, Yes: pure illa; cols empty illa.', 'best = gains mela max.', 'value = High: subset D1, D2, D8 → id3 "No" return (pure).', 'value = Normal: subset D9, D11 → id3 "Yes" return (pure).', 'Dictionary-a return pannu.'],
          answer: "id3(sunny, [1, 2, 3]) = {'Humidity': {'High': 'No', 'Normal': 'Yes'}}, mottham 3 calls." } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write / do</th><th>What happens</th><th>Fix</th></tr>
    <tr><td><code>id3(subset, cols)</code>: passing the same attributes down</td><td>The used attribute is tried again (gain 0) and the code may loop; with noisy data it never ends: <b>RecursionError</b>.</td><td>Pass <code>rest = [c for c in cols if c != best]</code></td></tr>
    <tr><td>No "pure" check at the top</td><td>A pure node is split again and again, or the function crashes.</td><td><code>if len(set(labels)) == 1: return labels[0]</code> first</td></tr>
    <tr><td>Calling <code>id3</code> on an empty subset</td><td><b>ZeroDivisionError</b> in entropy, or an empty label list.</td><td><code>if not subset:</code> → majority of the <b>parent</b></td></tr>
    <tr><td>Computing gains on all 14 days at every node</td><td>Every node picks Outlook again.</td><td>Use only the node's own <code>rows</code></td></tr>
    <tr><td><code>tree[attr][value]</code> for an unseen value</td><td><b>KeyError</b> when classifying a new day.</td><td>Check <code>if value not in tree[attr]</code> → default</td></tr>
    <tr><td>Choosing with <code>min</code></td><td>The worst question at every node.</td><td><code>max(cols, key=…)</code></td></tr>
    <tr><td>By hand: forgetting the weights in a subset</td><td>Wrong gains at level 2.</td><td>Weights are group size ÷ <b>node</b> size (÷ 5 for Sunny, not ÷ 14).</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu / pannuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td><code>id3(subset, cols)</code>: adhe attributes-a keezha anuppuradhu</td><td>Use panna attribute thirumba try aagum (gain 0), code loop aagalaam; noisy data-la nikkave nikkaadhu: <b>RecursionError</b>.</td><td><code>rest = [c for c in cols if c != best]</code> anuppunga</td></tr>
    <tr><td>Top-la "pure" check illa</td><td>Pure node thirumba thirumba split aagum, illa function crash aagum.</td><td>Modhalla <code>if len(set(labels)) == 1: return labels[0]</code></td></tr>
    <tr><td>Empty subset-la <code>id3</code> call panradhu</td><td>Entropy-la <b>ZeroDivisionError</b>, illa empty label list.</td><td><code>if not subset:</code> → <b>parent</b>-oda majority</td></tr>
    <tr><td>Ovvoru node-layum 14 days-la gains kandupidikkuradhu</td><td>Ovvoru node-um thirumba Outlook-a edukkum.</td><td>Node-oda sondha <code>rows</code> mattum</td></tr>
    <tr><td>Paakkaadha value-ku <code>tree[attr][value]</code></td><td>Pudhu day classify pannum bodhu <b>KeyError</b>.</td><td><code>if value not in tree[attr]</code> → default</td></tr>
    <tr><td><code>min</code> vechu choose panradhu</td><td>Ovvoru node-layum mosamaana question.</td><td><code>max(cols, key=…)</code></td></tr>
    <tr><td>Kaila: subset-la weights marandhudradhu</td><td>Level 2 gains thappu.</td><td>Weight = group size ÷ <b>node</b> size (Sunny-ku ÷ 5, ÷ 14 illa).</td></tr></table>`,
    help: { say: 'Most ID3 bugs break one of the three ideas: remove the used attribute, stop at pure or empty groups, and compute everything on the node\'s own examples.',
      steps: [['Wrong weights at the Sunny node (÷ 14 instead of ÷ 5) for Humidity:', R`0.9710 - (\tfrac{3}{14} \cdot 0 + \tfrac{2}{14} \cdot 0) = 0.9710 \ (\text{lucky: both groups pure})`], ['But for Wind it gives a wrong number:', R`0.9710 - (\tfrac{3}{14}(0.9183) + \tfrac{2}{14}(1)) = 0.6313 \ne 0.0200`], ['Right weights for Wind:', R`0.9710 - (\tfrac35(0.9183) + \tfrac25(1)) = 0.0200`], ['Gains on all 14 days at the Sunny node would just repeat the root:', R`\text{Outlook } 0.2467 \text{ again}`]],
      answer: 'Remove the used attribute, stop at pure / empty, and always use the node\'s own examples and size.',
      tg: { say: 'Perumbaalum ID3 bugs moonu ideas-la onna udaikkum: use panna attribute-a remove pannu, pure / empty groups-la nirutthu, ellathaiyum node-oda sondha examples-la kandupidi.',
        steps: ['Sunny node-la thappu weights (÷ 5-ku badhila ÷ 14) Humidity-ku:', 'Aana Wind-ku thappu number varum:', 'Wind-ku correct weights:', 'Sunny node-la 14 days-la gains kandupidicha root-a thirumba repeat pannum:'],
        answer: 'Use panna attribute-a remove pannu, pure / empty-la nirutthu, eppovum node-oda sondha examples, size.' } } },
];

/* entropy working for a list of counts: { sym, num, val } as TeX (same helper as Topic 12) */
const entTex = c => {
  const t = sum(c), nz = c.filter(x => x > 0);
  if (!t) return { sym: '0', num: '0', val: 0 };
  if (nz.length === 1) return { sym: `-${fr(t, t)}\\log_2 ${fr(t, t)}`, num: '0', val: 0 };
  const sym = c.filter(x => x > 0).map(x => `-${fr(x, t)}\\log_2 ${fr(x, t)}`).join(' ');
  return { sym, num: nz.map(x => f4(-x / t * Math.log2(x / t))).join(' + '), val: H(c) };
};
const zoneOfGain = g => g >= 0.2 ? 'ok' : g >= 0.05 ? 'mid' : 'bad';

/* ---------- Maths lab ---------- */
const MATHLAB = [
  { t: 'Subset gain explorer', tag: 'Every node',
    intro: { word: 'Information gain at one node', plain: 'At every node of the tree, ID3 looks only at the days that reached that node and asks: which unused question splits <b>these</b> days best?',
      maths: `${T(R`\text{Gain}(S_{node}, A) = H(S_{node}) - \sum_v \frac{|S_{node,v}|}{|S_{node}|}H(S_{node,v})`)} for every unused ${T('A')}; the node asks ${T(R`\arg\max_A`)}.`,
      ml: 'This is the heart of ID3 (and of every decision-tree library): the same score, recomputed on smaller and smaller subsets.',
      eg: 'Sunny node (5 days): Humidity 0.971, Temp 0.571, Wind 0.020 → ask Humidity.',
      tg: { plain: 'Tree-oda ovvoru node-layum, andha node-ku vandha days-a mattum ID3 paakkum, kekkum: use pannaadha endha question <b>indha</b> days-a nalla pirikkum?',
        maths: `Use pannaadha ovvoru ${T('A')}-kkum ${T(R`\text{Gain}(S_{node}, A)`)}; node ${T(R`\arg\max_A`)}-a kekkum.`,
        ml: 'Idhu dhaan ID3-oda (ella decision-tree library-oda) idhayam: ore score, chinna chinna subsets-la thirumba kandupidikkuradhu.',
        eg: 'Sunny node (5 days): Humidity 0.971, Temp 0.571, Wind 0.020 → Humidity kelu.' } },
    say: 'Pick a node (a path from the root). You see its days, its entropy, the gain of every unused attribute with the full working, the winner, and a verdict. Try the nodes that ID3 really builds, then the "what if" node.',
    say_tg: 'Oru node choose pannunga (root-la irundhu oru path). Adhoda days, entropy, use pannaadha ovvoru attribute gain-um full working-oda, jeyikkuradhu, verdict — ellam theriyum. ID3 nijamaa katra nodes-a try pannunga, appuram "what if" node.',
    widget(el){
      const NODES = [
        ['Root', L2('all 14 days', 'ella 14 days'), () => true, [0, 1, 2, 3]],
        ['Sunny', 'Outlook = Sunny', r => r.a[0] === 'Sunny', [1, 2, 3]],
        ['Overcast', 'Outlook = Overcast', r => r.a[0] === 'Overcast', [1, 2, 3]],
        ['Rain', 'Outlook = Rain', r => r.a[0] === 'Rain', [1, 2, 3]],
        ['Sunny ∧ High', 'Outlook = Sunny, Humidity = High', r => r.a[0] === 'Sunny' && r.a[2] === 'High', [1, 3]],
        ['Rain ∧ Weak', 'Outlook = Rain, Wind = Weak', r => r.a[0] === 'Rain' && r.a[3] === 'Weak', [1, 2]],
        ['What if: Sunny ∧ Weak', L2('a node ID3 does NOT build (Wind under Sunny)', 'ID3 kattaadha node (Sunny keezha Wind)'), r => r.a[0] === 'Sunny' && r.a[3] === 'Weak', [1, 2]],
      ];
      el.innerHTML = `<div class="chips">${NODES.map((n, i) => `<button data-i="${i}">${n[0]}</button>`).join('')}</div><div class="mlgrid"><div class="rowsbox"></div><div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Gain of every candidate at this node (impact table)', 'Indha node-la ovvoru candidate gain (impact table)')}</div><div class="gb"></div><div class="imp"></div><div class="zlegend"><span class="z-ok">✅ ${L2('gain ≥ 0.2: a good question here', 'gain ≥ 0.2: inga nalla question')}</span><span class="z-mid">⚠ ${L2('0.05 to 0.2: weak', '0.05–0.2: weak')}</span><span class="z-bad">❌ ${L2('below 0.05: almost useless here', '0.05-ku kammi: inga kittatthatta useless')}</span></div>`;
      const pick = i => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
        const [nm, desc, f, cols] = NODES[i], rs = ROWS.filter(f), c = cnt(rs), w = entTex(c);
        el.querySelector('.rowsbox').innerHTML = `<p><b>${nm}</b>: ${desc} · ${rs.length} ${L2('days', 'days')} ${cc(c)}</p>${subTable(rs)}`;
        const work = el.querySelector('.mlwork'), zv = el.querySelector('.zv');
        let h = tex(`H(S) = ${w.sym} = ${w.num} = ${f4(w.val)}`);
        if (!c[0] || !c[1]){
          zv.innerHTML = `<div class="zverdict z-ok">${L2(`✅ <b>Pure node</b> ${cc(c)}: stop 1. ID3 makes a leaf <b>${maj(c)}</b> and computes <b>no gains</b>.`, `✅ <b>Pure node</b> ${cc(c)}: stop 1. ID3 leaf <b>${maj(c)}</b> podum, <b>gains kandupidikkaadhu</b>.`)}</div>`;
          work.innerHTML = h; el.querySelector('.gb').innerHTML = ''; el.querySelector('.imp').innerHTML = `<p class="stepinfo">${L2('No candidates: the node is already a leaf.', 'Candidates illa: node already leaf.')}</p>`; return;
        }
        const sp = cols.map(a => split(rs, a)), best = sp.reduce((b, s) => s.gain > b.gain + 1e-12 ? s : b);
        sp.forEach(s => { h += tex(`\\text{Gain}(S,\\text{${NAMES[s.a]}}) = ${f4(s.before)} - \\big(${s.parts.filter(p => p.rows.length).map(p => `${fr(p.rows.length, rs.length)}(${f4(p.h)})`).join(' + ')}\\big) = ${f4(s.gain)}`); });
        work.innerHTML = h + `<div class="mlbig">${L2('Ask', 'Kelu')}: ${NAMES[best.a]} (${f3(best.gain)})</div>`;
        const z = zoneOfGain(best.gain);
        zv.innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>${NAMES[best.a]}</b> is a good question here (gain ${f3(best.gain)} of a possible ${f3(best.before)}).${i === 6 ? ' But ID3 never builds this node: under Sunny it asks Humidity, not Wind.' : ''}`, `✅ <b>${NAMES[best.a]}</b> inga nalla question (mudinja ${f3(best.before)}-la gain ${f3(best.gain)}).${i === 6 ? ' Aana ID3 indha node-a kattave kattaadhu: Sunny keezha Wind illa, Humidity kekkum.' : ''}`)
          : z === 'mid' ? L2(`⚠ The best gain is only ${f3(best.gain)}: the question helps a little.`, `⚠ Best gain ${f3(best.gain)} mattum: question konjam dhaan help pannum.`)
          : L2(`❌ Even the best gain is ${f3(best.gain)}: these days are hard to separate (maybe noise).`, `❌ Best gain-e ${f3(best.gain)}: indha days-a pirikkuradhu kashtam (noise-aa irukkalaam).`)}</div>`;
        el.querySelector('.gb').innerHTML = gbars(sp.map(s => [NAMES[s.a], s.gain]), NAMES[best.a], best.before);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('Candidate', 'Candidate')}</th><th>${L2('groups [Yes, No]', 'groups [Yes, No]')}</th><th>H(S | A)</th><th>Gain</th><th>${L2('verdict', 'verdict')}</th></tr>${sp.map(s => `<tr class="${s === best ? 'cur' : ''}"><td>${NAMES[s.a]}</td><td>${s.parts.map(p => `${p.v} [${p.c[0]}, ${p.c[1]}]`).join(' · ')}</td><td>${f4(s.after)}</td><td>${f4(s.gain)}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[zoneOfGain(s.gain)]}${s === best ? ' ← ' + L2('chosen', 'choose') : ''}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => pick(+b.dataset.i));
      pick(1);
    } },

  { t: 'Depth limit and tree size', tag: 'Recursion depth',
    intro: { word: 'Depth of a tree, and a depth limit', plain: 'Depth = how many questions you may ask before you must answer. A depth limit stops the recursion early and turns the node into a majority leaf.',
      maths: `${T(R`\text{depth} \le m`)} (attributes). Training accuracy ${T(R`= \frac{\#\text{correct training days}}{14}`)}; test accuracy the same on 5 new days.`,
      ml: 'max_depth is one of the most used settings of real tree libraries (scikit-learn: <code>max_depth</code>). Too small: the tree is too simple. Too big: it can memorise noise (Topic 15).',
      eg: 'max_depth = 1: 4 nodes, training 10/14 = 0.714, test 4/5 = 0.8.',
      tg: { plain: 'Depth = answer solradhukku munnaadi evlo questions kekkalaam. Depth limit recursion-a seekiram nirutthi node-a majority leaf aakkum.',
        maths: `${T(R`\text{depth} \le m`)} (attributes). Training accuracy = correct training days ÷ 14; test accuracy-um adhe maadhiri 5 pudhu days-la.`,
        ml: 'Real tree libraries-la max_depth romba use aagura setting (scikit-learn: <code>max_depth</code>). Romba chinnadhu: tree romba simple. Romba periyadhu: noise-a mugappaadam pannalaam (Topic 15).',
        eg: 'max_depth = 1: 4 nodes, training 10/14 = 0.714, test 4/5 = 0.8.' } },
    say: 'Move <b>max_depth</b>. The tree is rebuilt with ID3 and the depth limit; the graph shows training (teal) and test (purple) accuracy for every depth, and the table shows the size. Then take the tour.',
    say_tg: '<b>max_depth</b>-a nagatthunga. Depth limit-oda ID3 tree-a thirumba kattum; graph ovvoru depth-kkum training (teal), test (purple) accuracy kaattum, table size kaattum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('leaves are pure: the tree is finished', 'leaves pure: tree mudinjudhu')}</span><span class="z-mid">⚠ ${L2('small tree, some training mistakes', 'chinna tree, konjam training mistakes')}</span><span class="z-bad">❌ ${L2('too shallow: guesses the majority', 'romba shallow: majority-a guess pannum')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="treebox" style="overflow-x:auto"></div><div class="tourh"></div><div class="outlab">${L2('What happens when max_depth changes (impact table)', 'max_depth maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const D = [0, 1, 2, 3, 4].map(d => { const t = id3js(ROWS, [0, 1, 2, 3], 0, d); return { d, t, s: stats(t), tr: accJS(t, ROWS), te: accJS(t, TEST) }; });
      const BANDS = [{ x1: -0.3, x2: 0.5, color: '#c9403a', label: '❌' }, { x1: 0.5, x2: 1.5, color: '#d97706', label: '⚠' }, { x1: 1.5, x2: 4.3, color: '#0f766e', label: '✅ pure leaves' }];
      const pts = D.flatMap(o => [{ x: o.d, y: o.tr, color: '#0f766e' }, { x: o.d, y: o.te, color: '#6d4bc2' }]);
      const segs = D.slice(1).flatMap((o, i) => [{ x1: D[i].d, y1: D[i].tr, x2: o.d, y2: o.tr, color: '#0f766e', width: 2.5 }, { x1: D[i].d, y1: D[i].te, x2: o.d, y2: o.te, color: '#6d4bc2', width: 2.5, dash: true }]);
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-0.3, 4.3], y: [0, 1.1], xlabel: 'max_depth', ylabel: 'accuracy', bands: BANDS, segs, points: pts, hlines: [{ y: 1, label: '100%' }] });
      let cur = 2;
      const go = () => {
        const o = D[cur];
        pl.draw({ segs, points: pts.concat([{ x: o.d, y: o.tr, label: `train ${f3(o.tr)}`, color: '#0f766e', r: 8 }, { x: o.d, y: o.te, label: `test ${f3(o.te)}`, color: '#6d4bc2', r: 8 }]), vlines: [{ x: o.d, label: `max_depth = ${o.d}` }] });
        el.querySelector('.treebox').innerHTML = drawT(toSpec(o.t));
        el.querySelector('.zv').innerHTML = o.s.depth < cur || cur >= 2 ? `<div class="zverdict z-ok">${L2(`✅ <b>The tree is complete</b> (real depth ${o.s.depth}). All leaves are pure, so a bigger limit changes nothing: ID3 already stopped by itself.`, `✅ <b>Tree mudinjudhu</b> (real depth ${o.s.depth}). Ella leaves-um pure, so periya limit edhaiyum maathaadhu: ID3 thaanaave nirutthiduchu.`)}</div>`
          : cur === 1 ? `<div class="zverdict z-mid">${L2('⚠ <b>Depth 1</b>: Sunny and Rain become majority leaves (No and Yes), 4 training mistakes. Small and still 0.8 on the test days.', '⚠ <b>Depth 1</b>: Sunny, Rain majority leaves aagum (No, Yes), 4 training mistakes. Chinnadhu, aana test days-la innum 0.8.')}</div>`
          : `<div class="zverdict z-bad">${L2('❌ <b>Depth 0</b>: no question at all. The tree always says Yes (the majority) and is wrong on every No day.', '❌ <b>Depth 0</b>: question-e illa. Tree eppovum Yes (majority) sollum, ovvoru No day-layum thappu.')}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${o.s.nodes} ${L2('nodes', 'nodes')} · ${o.s.leaves} ${L2('leaves', 'leaves')}</div>${tex(`\\text{train} = \\tfrac{${Math.round(o.tr * 14)}}{14} = ${f3(o.tr)},\\qquad \\text{test} = \\tfrac{${Math.round(o.te * 5)}}{5} = ${f3(o.te)}`)}<p class="stepinfo">${L2(`ID3 calls = nodes = ${o.s.nodes}; deepest call stack = ${o.s.depth + 1}.`, `ID3 calls = nodes = ${o.s.nodes}; aazhamaana call stack = ${o.s.depth + 1}.`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>max_depth</th><th>${L2('real depth', 'real depth')}</th><th>${L2('nodes', 'nodes')}</th><th>${L2('leaves', 'leaves')}</th><th>${L2('train acc.', 'train acc.')}</th><th>${L2('test acc.', 'test acc.')}</th><th>zone</th></tr>${D.map(r => `<tr class="${r.d === cur ? 'cur' : ''}"><td>${r.d}</td><td>${r.s.depth}</td><td>${r.s.nodes}</td><td>${r.s.leaves}</td><td>${f3(r.tr)}</td><td>${f3(r.te)}</td><td>${r.d === 0 ? '❌' : r.d === 1 ? '⚠' : '✅'}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'max_depth', min: 0, max: 4, step: 1, value: cur, fmt: v => String(v), onInput: v => { cur = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Depth 0: no questions.</b> The single leaf says Yes (9 of 14). Training accuracy 9/14; on the test days only 2 of 5 are Yes.', '<b>1 · Depth 0: questions illa.</b> Oru leaf Yes sollum (14-la 9). Training accuracy 9/14; test days-la 5-la 2 dhaan Yes.'), tex: R`\tfrac{9}{14} = 0.643,\qquad \tfrac25 = 0.4`,
          draw: { segs: [], points: [{ x: 0, y: 0.643, label: 'train 0.643', color: '#0f766e' }, { x: 0, y: 0.4, label: 'test 0.4', color: '#6d4bc2' }] } },
        { t: L2('<b>2 · Depth 1: one question (Outlook).</b> Sunny → No and Rain → Yes are majority leaves; each makes 2 mistakes.', '<b>2 · Depth 1: oru question (Outlook).</b> Sunny → No, Rain → Yes majority leaves; ovvonnum 2 mistakes.'), tex: R`\tfrac{14 - 2 - 2}{14} = \tfrac{10}{14} = 0.714,\qquad \text{test } \tfrac45 = 0.8`,
          draw: { segs: segs.slice(0, 2), points: [{ x: 0, y: 0.643, color: '#0f766e' }, { x: 0, y: 0.4, color: '#6d4bc2' }, { x: 1, y: 0.714, label: 'train 0.714', color: '#0f766e' }, { x: 1, y: 0.8, label: 'test 0.8', color: '#6d4bc2' }] } },
        { t: L2('<b>3 · Depth 2: the full tree.</b> Humidity under Sunny, Wind under Rain: every leaf is pure, so the training accuracy is 1.', '<b>3 · Depth 2: full tree.</b> Sunny keezha Humidity, Rain keezha Wind: ella leaf-um pure, so training accuracy 1.'), tex: R`\tfrac{14}{14} = 1,\qquad \text{test } \tfrac45 = 0.8`,
          draw: { segs: segs.slice(0, 4), points: [{ x: 1, y: 0.714, color: '#0f766e' }, { x: 1, y: 0.8, color: '#6d4bc2' }, { x: 2, y: 1, label: 'train 1.0', color: '#0f766e' }, { x: 2, y: 0.8, label: 'test 0.8', color: '#6d4bc2' }] } },
        { t: L2('<b>4 · Flat after depth 2.</b> ID3 stops by itself when every leaf is pure, so max_depth = 3 or 4 builds the same tree.', '<b>4 · Depth 2-ku appuram flat.</b> Ella leaf-um pure aanaa ID3 thaanaave nikkum, so max_depth = 3, 4 adhe tree-a kattum.'), tex: R`\text{depth} = 2 < m = 4`,
          draw: { segs, points: pts } },
        { t: L2('<b>5 · Train vs test.</b> The extra level lifted training accuracy from 0.714 to 1 but test accuracy stayed 0.8: a perfect fit is not automatically better on new days (overfitting, Topic 15).', '<b>5 · Train vs test.</b> Extra level training-a 0.714-la irundhu 1-ku yeththuchu, aana test 0.8-laye irukku: perfect fit pudhu days-la thaanaa better aagaadhu (overfitting, Topic 15).'), tex: R`1.000 - 0.8 = 0.2 \ \text{gap}`,
          draw: { segs, points: pts, vlines: [{ x: 2, label: 'gap' }] } },
      ], { title: L2('How the depth limit works on this graph', 'Depth limit indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Build one level by hand: your numbers', tag: 'Exam working',
    intro: { word: 'One level of ID3, the exam way', plain: 'An exam question gives a node and the counts for each candidate attribute. You find every gain, choose the largest, and say which children are leaves.',
      maths: '(1) H(node) → (2) for each attribute: H of each group, weights = group size ÷ node size, H(S | A) → (3) Gain = H(node) − H(S | A) → (4) arg max → (5) pure children are leaves, mixed children recurse.',
      ml: 'This is exactly one call of the id3 function, done by hand.',
      eg: 'The default numbers are the Sunny node: Humidity wins with 0.971 and both its children are leaves.',
      tg: { plain: 'Exam question oru node-um, ovvoru candidate attribute-oda counts-um kudukkum. Ovvoru gain-um kandupidichu, periyadha choose panni, endha children leaves nu sollanum.',
        maths: '(1) H(node) → (2) ovvoru attribute-kkum: ovvoru group H, weights = group size ÷ node size, H(S | A) → (3) Gain = H(node) − H(S | A) → (4) arg max → (5) pure children leaves, mix children recurse.',
        ml: 'Idhu sariyaa id3 function-oda oru call, kaila pannadhu.',
        eg: 'Default numbers Sunny node: Humidity 0.971-oda jeyikkum, adhoda rendu children-um leaves.' } },
    say: 'Type the Yes / No counts of each value for up to 3 attributes (leave unused values at 0 0). Every exam step appears below: the node entropy, each group, each weighted sum, each gain, the choice and the leaves.',
    say_tg: '3 attributes varaikkum ovvoru value-oda Yes / No counts type pannunga (use pannaadha values-a 0 0-la vidunga). Exam steps ellam keezha varum: node entropy, ovvoru group, weighted sum, gain, choice, leaves.',
    widget(el){
      const DEF = [['Temp', [['Hot', 0, 2], ['Mild', 1, 1], ['Cool', 1, 0]]], ['Humidity', [['High', 0, 3], ['Normal', 2, 0], ['', 0, 0]]], ['Wind', [['Weak', 1, 2], ['Strong', 1, 1], ['', 0, 0]]]];
      el.innerHTML = `<div class="calcin">${DEF.map(([an, vs], i) => `<label>${L2('Attribute', 'Attribute')} ${i + 1}<input data-k="n${i}" value="${an}"></label>${vs.map(([v, y, n], j) => `<label>${L2('value', 'value')}<input data-k="v${i}${j}" value="${v}" style="width:7em"></label><label>Yes<input type="number" min="0" step="1" data-k="y${i}${j}" value="${y}"></label><label>No<input type="number" min="0" step="1" data-k="o${i}${j}" value="${n}"></label>`).join('')}`).join('<br>')}</div><div class="mlwork"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`), num = k => Math.max(0, Math.floor(+g(k).value || 0));
      const go = () => {
        const atts = [0, 1, 2].map(i => ({ name: (g('n' + i).value || `A${i + 1}`).trim(), parts: [0, 1, 2].map(j => ({ v: (g(`v${i}${j}`).value || `v${j + 1}`).trim(), c: [num(`y${i}${j}`), num(`o${i}${j}`)] })).filter(p => sum(p.c) > 0) })).filter(a => a.parts.length);
        const box = el.querySelector('.mlwork');
        if (!atts.length){ box.innerHTML = `<p>${L2('Type some counts.', 'Konjam counts type pannunga.')}</p>`; return; }
        const node = atts[0].parts.reduce((a, p) => [a[0] + p.c[0], a[1] + p.c[1]], [0, 0]), n = sum(node), wn = entTex(node);
        const bad = atts.filter(a => { const t = a.parts.reduce((s, p) => [s[0] + p.c[0], s[1] + p.c[1]], [0, 0]); return t[0] !== node[0] || t[1] !== node[1]; });
        let h = bad.length ? `<div class="warn">${L2(`The groups of ${bad.map(a => a.name).join(', ')} do not add up to the node ${cc(node)} (taken from ${atts[0].name}). Every example must fall into exactly one group of every attribute.`, `${bad.map(a => a.name).join(', ')}-oda groups node ${cc(node)}-ku (${atts[0].name}-la irundhu) add aagala. Ovvoru example-um ovvoru attribute-layum sariyaa oru group-la vizhanum.`)}</div>` : '';
        h += `<ol class="mh-steps"><li><div class="mh-st">${L2(`Entropy of the node (${n} examples):`, `Node entropy (${n} examples):`)}</div><div class="mh-sm">${tex(`H(S) = ${wn.sym} = ${wn.num} = ${f4(wn.val)}`)}</div></li>`;
        if (!node[0] || !node[1]) h += `<li><div class="mh-st">${L2('The node is pure: ID3 stops here (leaf ' + maj(node) + ') and needs no gains.', 'Node pure: ID3 inga nikkum (leaf ' + maj(node) + '), gains venaam.')}</div></li>`;
        const res = atts.map(a => { const after = a.parts.reduce((s, p) => s + sum(p.c) / n * H(p.c), 0); return { a, after, gain: wn.val - after }; });
        res.forEach(r => {
          h += `<li><div class="mh-st">${L2(`Attribute <b>${r.a.name}</b>: entropy of each group`, `Attribute <b>${r.a.name}</b>: ovvoru group entropy`)}</div>${r.a.parts.map(p => { const w = entTex(p.c); return `<div class="mh-sm">${tex(`H(\\text{${p.v}}) = ${w.sym} = ${w.num} = ${f4(w.val)}`)}</div>`; }).join('')}<div class="mh-sm">${tex(`H(S\\mid \\text{${r.a.name}}) = ${r.a.parts.map(p => `${fr(sum(p.c), n)}(${f4(H(p.c))})`).join(' + ')} = ${f4(r.after)}`)}</div><div class="mh-sm">${tex(`\\text{Gain}(S, \\text{${r.a.name}}) = ${f4(wn.val)} - ${f4(r.after)} = ${f4(r.gain)}`)}</div></li>`;
        });
        const best = res.reduce((b, r) => r.gain > b.gain + 1e-12 ? r : b);
        const ties = res.filter(r => r !== best && Math.abs(r.gain - best.gain) < 1e-9);
        h += `<li><div class="mh-st">${L2('Choose the largest gain:', 'Periya gain-a choose pannunga:')}</div><div class="mh-sm">${tex(res.map(r => `${f4(r.gain)}`).join(',\\ ') + `\\ \\Rightarrow\\ \\text{${best.a.name}}`)}</div>${ties.length ? `<p class="stepinfo">${L2(`Tie with ${ties.map(r => r.a.name).join(', ')}: take the first in the attribute order (${best.a.name}).`, `${ties.map(r => r.a.name).join(', ')}-oda tie: attribute order-la first (${best.a.name}).`)}</p>` : ''}</li>`;
        h += `<li><div class="mh-st">${L2('Children of the chosen node:', 'Choose panna node-oda children:')}</div><div class="mh-sm">${best.a.parts.map(p => !p.c[0] || !p.c[1] ? `${p.v} ${cc(p.c)} → <b>${L2('leaf', 'leaf')} ${maj(p.c)}</b>` : `${p.v} ${cc(p.c)} → ${L2('mixed: call ID3 again here', 'mix: inga ID3-a thirumba call pannu')}`).join('<br>')}</div></li></ol><div class="mh-ans">${L2('Ask', 'Kelu')} ${best.a.name} (gain ${f3(best.gain)})</div>`;
        box.innerHTML = h;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },

  { t: 'Classify a new day', tag: 'Using the tree',
    intro: { word: 'Classification with a decision tree', plain: 'Answer the question at each node for the new day and follow the branch, until a leaf gives the answer.',
      maths: `One path ${T(R`\text{root} \to \ldots \to \text{leaf}`)}: one IF–THEN rule fires. At most depth = 2 questions are asked here.`,
      ml: 'This is prediction ("inference"): the trained tree is used on new data. Leaves supported by more training days are more trustworthy.',
      eg: '⟨Sunny, Cool, High, Strong⟩ → Sunny → High → No (rule 1, supported by 3 training days).',
      tg: { plain: 'Pudhu day-ku ovvoru node question-kkum answer panni branch-a follow pannunga, leaf answer kudukkura varaikkum.',
        maths: `Oru path ${T(R`\text{root} \to \ldots \to \text{leaf}`)}: oru IF–THEN rule fire aagum. Inga maximum depth = 2 questions.`,
        ml: 'Idhu prediction ("inference"): train panna tree-a pudhu data-la use panradhu. Adhiga training days support pannura leaves-a adhigam nambalaam.',
        eg: '⟨Sunny, Cool, High, Strong⟩ → Sunny → High → No (rule 1, 3 training days support).' } },
    say: 'Choose the weather of a new day. The path lights up in the tree, the rule that fires is shown, and the verdict says how much you can trust the answer (how many training days reached that leaf). Try Outlook = Foggy, a value the tree has never seen.',
    say_tg: 'Pudhu day-oda weather choose pannunga. Tree-la path light aagum, fire aagura rule theriyum, verdict answer-a evlo nambalaam nu sollum (andha leaf-ku evlo training days vandhuchu). Outlook = Foggy try pannunga, tree paakkaadha value.',
    widget(el){
      const opts = [VALS[0].concat('Foggy'), VALS[1], VALS[2], VALS[3]];
      el.innerHTML = `<div class="calcin">${NAMES.map((n, i) => `<label>${n}<select data-i="${i}">${opts[i].map(v => `<option${(i === 0 && v === 'Sunny') || (i === 1 && v === 'Cool') || (i === 2 && v === 'High') || (i === 3 && v === 'Strong') ? ' selected' : ''}>${v}</option>`).join('')}</select></label>`).join('')}</div><div class="mlgrid"><div class="treebox" style="overflow-x:auto"></div><div><div class="zv"></div><div class="mlwork"></div></div></div><div class="zlegend"><span class="z-ok">✅ ${L2('leaf reached by ≥ 3 training days', '≥ 3 training days vandha leaf')}</span><span class="z-mid">⚠ ${L2('only 2 training days: less sure', '2 training days mattum: konjam doubt')}</span><span class="z-bad">❌ ${L2('value never seen: a default guess', 'paakkaadha value: default guess')}</span></div><div class="outlab">${L2('The 5 rules of the tree (impact table: the rule that fires is lit)', 'Tree-oda 5 rules (impact table: fire aagura rule light aagum)')}</div><div class="imp"></div><div class="outlab">${L2('The 5 test days', '5 test days')}</div><div class="tst"></div>`;
      const RULES = [];
      const walk = (n, conds) => { if (n.leaf !== undefined) RULES.push({ conds, n }); else n.kids.forEach(([v, k]) => walk(k, conds.concat([[NAMES[n.attr], v]]))); };
      walk(FULL, []);
      el.querySelector('.tst').innerHTML = `<table class="t mini"><tr><th>Day</th>${NAMES.map(n => `<th>${n}</th>`).join('')}<th>${L2('predicted', 'predicted')}</th><th>${L2('actual', 'actual')}</th><th></th></tr>${TEST.map(r => { const p = predictJS(FULL, r.a).y; return `<tr><td>${r.d}</td>${r.a.map(x => `<td>${x}</td>`).join('')}<td>${p}</td><td>${r.y}</td><td>${p === r.y ? '✓' : '✗'}</td></tr>`; }).join('')}<tr><td colspan="7"><b>${L2('Test accuracy', 'Test accuracy')}</b></td><td colspan="2"><b>4/5 = 0.8</b></td></tr></table>`;
      const go = () => {
        const a = [...el.querySelectorAll('select')].map(s => s.value), aa = [0, 1, 2, 3].map(i => VALS[i].indexOf(a[i]) >= 0 ? a[i] : a[i]);
        const res = predictJS(FULL, aa.map((v, i) => v)), set = new Set();
        /* map the JS nodes on the path to the spec nodes for highlighting */
        const find = (s, n) => s.src === n ? s : (s.kids || []).map(([, k]) => find(k, n)).find(Boolean);
        res.path.forEach(n => { const s = find(FULL_SPEC, n); if (s) set.add(s); });
        el.querySelector('.treebox').innerHTML = drawT(FULL_SPEC, set);
        const leaf = res.path[res.path.length - 1], sup = leaf.leaf !== undefined ? sum(leaf.c) : 0;
        el.querySelector('.zv').innerHTML = res.unseen ? `<div class="zverdict z-bad">${L2(`❌ <b>Outlook = ${a[0]}</b> was never seen in training, so the root has no branch for it. The code returns a <b>default</b> (the majority of all days, Yes). Not safe: it is only a guess.`, `❌ <b>Outlook = ${a[0]}</b> training-la paakkave illa, so root-la adhukku branch illa. Code <b>default</b> return pannum (ella days majority, Yes). Safe illa: verum guess.`)}</div>`
          : sup >= 3 ? `<div class="zverdict z-ok">${L2(`✅ <b>${res.y}</b>: this leaf was reached by ${sup} training days, all with the same answer.`, `✅ <b>${res.y}</b>: indha leaf-ku ${sup} training days vandhuchu, ellam same answer.`)}</div>`
          : `<div class="zverdict z-mid">${L2(`⚠ <b>${res.y}</b>, but only ${sup} training days reached this leaf: the answer rests on little evidence.`, `⚠ <b>${res.y}</b>, aana ${sup} training days mattum dhaan indha leaf-ku vandhuchu: answer-ku aadhaaram kammi.`)}</div>`;
        const asked = res.path.filter(n => n.leaf === undefined).map(n => `${NAMES[n.attr]} = ${a[n.attr]}`);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('Prediction', 'Prediction')}: ${res.y}</div><p>${L2('Questions asked', 'Ketta questions')}: ${asked.join(' → ')}${res.unseen ? ' → ?' : ''}</p><p class="stepinfo">${L2(`Never looked at: ${NAMES.filter((_, i) => !res.path.some(n => n.attr === i)).join(', ')}.`, `Paakkave illa: ${NAMES.filter((_, i) => !res.path.some(n => n.attr === i)).join(', ')}.`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>#</th><th>${L2('rule', 'rule')}</th><th>${L2('training days', 'training days')}</th><th>zone</th></tr>${RULES.map((r, i) => `<tr class="${r.n === leaf && !res.unseen ? 'cur' : ''}"><td>${i + 1}</td><td>IF ${r.conds.map(([x, v]) => `${x} = ${v}`).join(' AND ')} THEN ${r.n.leaf}</td><td>${sum(r.n.c)}</td><td>${sum(r.n.c) >= 3 ? '✅' : '⚠'}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('select').forEach(s => s.onchange = go);
      go();
    } },

  { t: 'Majority leaf: when the questions run out', tag: 'Stops 2 and 3',
    intro: { word: 'Majority leaf and its error', plain: 'When ID3 has to stop at a mixed node (no attributes left, an empty branch, or a depth limit), the leaf answers the most common class. Some examples in it will be wrong.',
      maths: `Label ${T(R`= \arg\max_c |S_c|`)}; error rate ${T(R`= \min(p, 1-p)`)} where ${T('p')} is the share of Yes. It is never above ½, and never above ${T(R`\tfrac12 H(p)`)}.`,
      ml: 'Every leaf of a real tree is a majority leaf; the error of the leaves adds up to the training error of the tree.',
      eg: 'Sunny node stopped at depth 1: [2+, 3−] → No, error 2/5 = 0.4.',
      tg: { plain: 'Mix node-la ID3 nirutthanum-na (attributes illa, empty branch, illa depth limit), leaf adhigama vara class-a sollum. Adhula sila examples thappaagum.',
        maths: `Label = adhigama vara class; error rate = min(p, 1 − p), p = Yes share. Idhu eppovum ½-ku mela pogaadhu, ${T(R`\tfrac12 H(p)`)}-ku mela-yum pogaadhu.`,
        ml: 'Real tree-oda ovvoru leaf-um majority leaf dhaan; leaves errors serthaa tree-oda training error.',
        eg: 'Depth 1-la nirutthuna Sunny node: [2+, 3−] → No, error 2/5 = 0.4.' } },
    say: 'Set the number of Yes and No examples that reach a leaf. The graph shows the error of the majority label (red) and half the entropy (green, dashed) against p = share of Yes. Watch the zone and the verdict, then take the tour.',
    say_tg: 'Oru leaf-ku vara Yes, No examples ennikkai set pannunga. Graph p = Yes share-ku majority label error (red), half entropy (green, dashed) kaattum. Zone, verdict paarunga, appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('error < 0.1: a safe leaf', 'error < 0.1: safe leaf')}</span><span class="z-mid">⚠ ${L2('0.1 to 0.3: careful', '0.1–0.3: care-aa')}</span><span class="z-bad">❌ ${L2('> 0.3: close to guessing', '> 0.3: guess maadhiri')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Example leaves (impact table)', 'Example leaves (impact table)')}</div><div class="imp"></div>`;
      const err = p => Math.min(p, 1 - p), Hp = p => H([p, 1 - p]);
      const BANDS = [{ x1: 0, x2: 0.1, color: '#0f766e', label: '✅' }, { x1: 0.1, x2: 0.3, color: '#d97706', label: '⚠' }, { x1: 0.3, x2: 0.7, color: '#c9403a', label: '❌' }, { x1: 0.7, x2: 0.9, color: '#d97706', label: '⚠' }, { x1: 0.9, x2: 1, color: '#0f766e', label: '✅' }];
      const FNS = [{ f: err, color: '#c9403a', width: 3.5, label: 'error = min(p, 1−p)' }, { f: p => Hp(p) / 2, color: '#0f766e', width: 2.5, dash: true, label: '½ H(p)' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [0, 0.6], xlabel: 'p = share of Yes at the leaf', ylabel: 'error rate', fns: FNS, bands: BANDS });
      const c = [2, 3];
      const MIX = [[5, 0], [4, 1], [3, 1], [3, 2], [2, 2], [2, 3], [1, 3], [0, 4]];
      const go = () => {
        const t = sum(c);
        if (!t){ el.querySelector('.mlwork').innerHTML = `<p>${L2('An empty leaf: it takes the majority of its parent (stop 3).', 'Empty leaf: parent-oda majority edukkum (stop 3).')}</p>`; el.querySelector('.zv').innerHTML = ''; return; }
        const p = c[0] / t, e = err(p), lab = maj(c);
        pl.draw({ points: [{ x: p, y: e, label: `error ${f3(e)}` }, { x: p, y: Hp(p) / 2, color: '#0f766e' }] });
        el.querySelector('.zv').innerHTML = e < 0.1 ? `<div class="zverdict z-ok">${L2(`✅ <b>Safe leaf</b>: label ${lab}, error ${f3(e)}.`, `✅ <b>Safe leaf</b>: label ${lab}, error ${f3(e)}.`)}</div>` : e <= 0.3 ? `<div class="zverdict z-mid">${L2(`⚠ <b>Careful</b>: label ${lab}, but ${Math.min(...c)} of ${t} examples are wrong.`, `⚠ <b>Care-aa</b>: label ${lab}, aana ${t}-la ${Math.min(...c)} examples thappu.`)}</div>` : `<div class="zverdict z-bad">${L2(`❌ <b>Close to a coin toss</b>: label ${lab}${c[0] === c[1] ? ' (a tie: our code takes No, the first in sorted order)' : ''}, error ${f3(e)}. Another question would help, if one is left.`, `❌ <b>Coin toss maadhiri</b>: label ${lab}${c[0] === c[1] ? ' (tie: namma code sorted order-la first, No, edukkum)' : ''}, error ${f3(e)}. Question meedhi irundhaa innoru question help pannum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('Leaf', 'Leaf')}: ${lab}</div>${tex(`p = \\tfrac{${c[0]}}{${t}} = ${f3(p)},\\quad \\text{errors} = \\min(${c[0]}, ${c[1]}) = ${Math.min(...c)}`)}${tex(`\\text{error rate} = \\min(${f3(p)}, ${f3(1 - p)}) = ${f3(e)}`)}${tex(`\\tfrac12 H(p) = \\tfrac12 (${f4(Hp(p))}) = ${f4(Hp(p) / 2)} \\ \\ge\\ ${f3(e)}\\ \\checkmark`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>[Yes, No]</th><th>${L2('label', 'label')}</th><th>${L2('errors', 'errors')}</th><th>${L2('error rate', 'error rate')}</th><th>H</th><th>zone</th></tr>${MIX.map(m => { const pp = m[0] / sum(m), ee = err(pp); return `<tr class="${m[0] === c[0] && m[1] === c[1] ? 'cur' : ''}"><td>[${m[0]}, ${m[1]}]</td><td>${maj(m)}</td><td>${Math.min(...m)}</td><td>${f3(ee)}</td><td>${f3(H(m))}</td><td>${ee < 0.1 ? '✅' : ee <= 0.3 ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'Yes examples', min: 0, max: 10, step: 1, value: c[0], fmt: v => String(v), onInput: v => { c[0] = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'No examples', min: 0, max: 10, step: 1, value: c[1], fmt: v => String(v), onInput: v => { c[1] = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Two possible labels, two error lines.</b> Saying Yes is wrong for every No (error 1 − p); saying No is wrong for every Yes (error p).', '<b>1 · Rendu labels, rendu error lines.</b> Yes sonna ovvoru No-vum thappu (error 1 − p); No sonna ovvoru Yes-um thappu (error p).'), tex: R`\text{err(Yes)} = 1 - p,\qquad \text{err(No)} = p`,
          draw: { fns: [{ f: p => 1 - p, color: '#2e44b8', width: 2.5, dash: true, label: 'say Yes: 1−p' }, { f: p => p, color: '#6d4bc2', width: 2.5, dash: true, label: 'say No: p' }], y: [0, 1.05], points: [] } },
        { t: L2('<b>2 · The majority picks the lower line.</b> The red curve is the minimum of the two: the best a single label can do.', '<b>2 · Majority keezha irukura line-a edukkum.</b> Red curve rendula minimum: oru label-aal mudinja best.'), tex: R`\text{error} = \min(p,\, 1-p)`,
          draw: { fns: [{ f: p => 1 - p, color: '#2e44b8', width: 1.5, dash: true }, { f: p => p, color: '#6d4bc2', width: 1.5, dash: true }, { f: err, color: '#c9403a', width: 3.5, label: 'min' }], y: [0, 1.05], points: [] } },
        { t: L2('<b>3 · Pure ends: zero error.</b> At p = 0 or 1 the leaf is pure (stop 1) and never wrong.', '<b>3 · Pure ends: error zero.</b> p = 0 illa 1-la leaf pure (stop 1), eppovum correct.'), tex: R`p \in \{0, 1\} \Rightarrow \text{error} = 0`,
          draw: { points: [{ x: 0, y: 0, label: '[0, n]' }, { x: 1, y: 0, label: '[n, 0]', left: true }] } },
        { t: L2('<b>4 · The worst leaf is a tie.</b> At p = ½ either label is wrong half the time: error ½, entropy 1.', '<b>4 · Mosamaana leaf = tie.</b> p = ½-la endha label-um paadhi time thappu: error ½, entropy 1.'), tex: R`\min(\tfrac12, \tfrac12) = \tfrac12 = \tfrac12 H(\tfrac12)`,
          draw: { points: [{ x: 0.5, y: 0.5, label: 'tie: 0.5' }] } },
        { t: L2('<b>5 · Error ≤ half the entropy.</b> The red curve never rises above the green one: a low-entropy node always makes a good majority leaf.', '<b>5 · Error ≤ paadhi entropy.</b> Red curve green-ku mela pogave pogaadhu: kammi entropy node eppovum nalla majority leaf.'), tex: R`\min(p, 1-p) \le \tfrac12 H(p)`,
          draw: { points: [{ x: 0.25, y: 0.25, label: 'err 0.25' }, { x: 0.25, y: 0.406, color: '#0f766e', label: '½H 0.406' }] } },
        { t: L2('<b>6 · Our depth-1 leaves.</b> Sunny [2+, 3−] → No and Rain [3+, 2−] → Yes: each has error 0.4 (❌ zone), which is why ID3 asks another question there.', '<b>6 · Namma depth-1 leaves.</b> Sunny [2+, 3−] → No, Rain [3+, 2−] → Yes: ovvonnukkum error 0.4 (❌ zone), adhanaala dhaan ID3 anga innoru question kekkudhu.'), tex: R`\min(0.4, 0.6) = 0.4`,
          draw: { points: [{ x: 0.4, y: 0.4, label: 'Sunny 0.4', left: true }, { x: 0.6, y: 0.4, label: 'Rain 0.4' }] } },
      ], { title: L2('How the majority rule works on this graph', 'Majority rule indha graph-la epdi work aagudhu'), onEnd: go });
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Gains at one node: the Sunny branch', kind: 'Data written in the code',
    say: 'The 5 <b>Sunny</b> days are <b>written into the code</b>. The program computes the entropy of this node and the gain of the three unused attributes, then picks the best one, exactly one level of ID3. Press <b>Trace step by step</b> to watch <code>after</code> grow inside <code>gain</code>.',
    say_tg: '5 <b>Sunny</b> days <b>code-laye ezhudhirukku</b>. Program indha node-oda entropy-um, use pannaadha moonu attributes-oda gain-um kandupidichu, best-a choose pannum: sariyaa ID3-oda oru level. <code>gain</code>-kulla <code>after</code> valarradha paakka <b>Trace step by step</b> press pannunga.',
    code: `import math

${PY_FUN.split('\n\ndef majority')[0]}

names = ["Outlook", "Temp", "Humidity", "Wind"]
sunny = [
    ["Sunny", "Hot", "High", "Weak", "No"],       # D1
    ["Sunny", "Hot", "High", "Strong", "No"],     # D2
    ["Sunny", "Mild", "High", "Weak", "No"],      # D8
    ["Sunny", "Cool", "Normal", "Weak", "Yes"],   # D9
    ["Sunny", "Mild", "Normal", "Strong", "Yes"], # D11
]
labels = [r[-1] for r in sunny]
print("Labels at the Sunny node:", labels)
print(f"H(S_sunny) = {entropy(labels):.4f}")
for col in [1, 2, 3]:
    print(f"Gain(S_sunny, {names[col]}) = {gain(sunny, col):.4f}")
best = max([1, 2, 3], key=lambda c: gain(sunny, c))
print("ID3 asks next:", names[best])`,
    vars: [['sunny', 'the 5 Sunny days (each row: 4 attributes + the label)', 'written in the code', 'S<sub>Sunny</sub> = [2+, 3−]'], ['labels', 'the last column of every row', '<code>[r[-1] for r in sunny]</code>', 'No, No, No, Yes, Yes'], ['col', 'the attribute being scored', 'the loop takes 1, 2, 3 (Temp, Humidity, Wind)', 'A'], ['part', 'the labels of the days with one value', 'rows where r[col] == value', 'S<sub>Sunny,v</sub>, e.g. Mild: [1, 1]'], ['after', 'the weighted entropy after the split', 'adds len(part) / 5 × entropy(part)', 'H(S | A): 0.4, 0, 0.951'], ['best', 'the column with the largest gain', '<code>max(..., key=...)</code>', 'Humidity (0.9710)']],
    vars_tg: [['5 Sunny days (ovvoru row: 4 attributes + label)', 'code-la ezhudhirukku'], ['ovvoru row-oda kadaisi column', '<code>[r[-1] for r in sunny]</code>'], ['score pannura attribute', 'loop 1, 2, 3 edukkum (Temp, Humidity, Wind)'], ['oru value irukura days-oda labels', 'r[col] == value irukura rows'], ['split-ku appuram weighted entropy', 'len(part) / 5 × entropy(part) add pannum'], ['periya gain column', '<code>max(..., key=...)</code>']],
    help: { problem: 'The Sunny node has 5 days [2+, 3−]. Find the gain of Temp, Humidity and Wind and the attribute ID3 asks next.',
      formulas: [[R`\text{Gain}(S_{Sunny}, A) = H(S_{Sunny}) - \sum_v \frac{|S_{Sunny,v}|}{5} H(S_{Sunny,v})`, L2s('gain on the node\'s own 5 days', 'node-oda sondha 5 days-la gain')]],
      steps: [['Node entropy.', R`H([2,3]) = 0.9710`], ['Temp: Hot [0,2], Mild [1,1], Cool [1,0].', R`0.9710 - 0.4 = 0.5710`], ['Humidity: High [0,3], Normal [2,0].', R`0.9710 - 0 = 0.9710`], ['Wind: Weak [1,2], Strong [1,1].', R`0.9710 - 0.9510 = 0.0200`], ['Best.', R`\text{Humidity}`]],
      answer: 'H = 0.9710; gains 0.5710, 0.9710, 0.0200; ID3 asks Humidity.',
      tg: { problem: 'Sunny node-la 5 days [2+, 3−]. Temp, Humidity, Wind gain kandupidichu ID3 adutha kekkura attribute-a sollunga.',
        steps: ['Node entropy.', 'Temp: Hot [0,2], Mild [1,1], Cool [1,0].', 'Humidity: High [0,3], Normal [2,0].', 'Wind: Weak [1,2], Strong [1,1].', 'Best.'],
        answer: 'H = 0.9710; gains 0.5710, 0.9710, 0.0200; ID3 Humidity kekkum.' } } },

  { t: 'Recursive ID3 with a printed trace', kind: 'Data written in the code',
    say: 'The full ID3 on all 14 days. Every call <b>prints</b> what it receives and decides; the indentation (<code>|</code>) shows how deep the recursion is. Read the output from top to bottom: it is the tree being built in the same order as the call-stack animation. (Use <b>Run</b>; the step tracer stops after 1500 steps on this bigger program.)',
    say_tg: '14 days-la full ID3. Ovvoru call-um enna vaangudhu, enna decide pannudhu nu <b>print</b> pannum; indentation (<code>|</code>) recursion evlo aazham nu kaattum. Output-a mela irundhu keezha padinga: call-stack animation-la paatha adhe order-la tree kattapadudhu. (<b>Run</b> use pannunga; indha periya program-la step tracer 1500 steps-la nikkum.)',
    code: `${PY_HEAD}

calls = 0

def id3(rows, cols, depth=0):
    global calls
    calls = calls + 1
    pad = "|   " * depth
    labels = [r[-1] for r in rows]
    print(pad + f"id3(): {len(rows)} days [{labels.count('Yes')}+, {labels.count('No')}-]")
    if len(set(labels)) == 1:
        print(pad + "  pure -> leaf " + labels[0])
        return labels[0]
    if not cols:
        print(pad + "  no attributes left -> majority leaf " + majority(labels))
        return majority(labels)
    gains = {names[c]: round(gain(rows, c), 4) for c in cols}
    best = max(cols, key=lambda c: gain(rows, c))
    print(pad + f"  gains {gains} -> ask {names[best]}")
    tree = {names[best]: {}}
    rest = [c for c in cols if c != best]
    for value in VALUES[best]:
        subset = [r for r in rows if r[best] == value]
        print(pad + f"  branch {names[best]} = {value}")
        if not subset:
            tree[names[best]][value] = majority(labels)
        else:
            tree[names[best]][value] = id3(subset, rest, depth + 1)
    return tree

tree = id3(rows, [0, 1, 2, 3])
print("Calls to id3:", calls)
print(tree)`,
    vars: [['rows', 'the days given to this call', 'all 14 at the top; a subset in every inner call', 'S, then S<sub>v</sub>'], ['cols', 'the attribute numbers still allowed', '[0, 1, 2, 3] at the top; one fewer per level', 'Attributes'], ['depth', 'how deep this call is', '0 at the top, +1 for each inner call', 'level of the node'], ['gains', 'dictionary: attribute → gain at this node', 'gain(rows, c) for every c in cols', '0.2467, 0.0292, 0.1518, 0.0481'], ['best', 'the winning column', '<code>max(cols, key=...)</code>', 'Outlook, then Humidity / Wind'], ['rest', 'cols without best', '<code>[c for c in cols if c != best]</code>', 'Attributes − {A}'], ['subset', 'the days of one branch', 'rows with r[best] == value', 'S<sub>v</sub>'], ['calls', 'how many times id3 ran', '+1 at the start of every call', '8 = number of nodes']],
    vars_tg: [['indha call-ku kudutha days', 'top-la ella 14; ulla irukura ovvoru call-layum oru subset'], ['innum allow aagura attribute numbers', 'top-la [0, 1, 2, 3]; ovvoru level-kkum onnu kammi'], ['indha call evlo aazham', 'top-la 0, ovvoru ulla call-kkum +1'], ['dictionary: attribute → indha node-la gain', 'cols-la ovvoru c-kkum gain(rows, c)'], ['jeyicha column', '<code>max(cols, key=...)</code>'], ['best illaadha cols', '<code>[c for c in cols if c != best]</code>'], ['oru branch-oda days', 'r[best] == value irukura rows'], ['id3 evlo thadava run aachu', 'ovvoru call start-la +1']],
    help: { problem: 'Build the full ID3 tree for Play Tennis and follow every recursive call.',
      formulas: [[R`\text{ID3}(S, \mathcal{A}) \to A^{*} = \arg\max_A \text{Gain}(S, A),\ \ \text{ID3}(S_v, \mathcal{A} - \{A^{*}\})`, L2s('one call: choose, then recurse on every branch', 'oru call: choose, appuram ovvoru branch-layum recurse')]],
      steps: [['Call 1 (14 days): gains → Outlook.', R`0.2467 > 0.1518 > 0.0481 > 0.0292`], ['Call 2 (Sunny, 5 days): → Humidity; calls 3 and 4 are pure leaves No and Yes.', R`0.971 > 0.571 > 0.020`], ['Call 5 (Overcast, 4 days): pure → Yes.', R`[4+, 0-]`], ['Call 6 (Rain, 5 days): → Wind; calls 7 and 8 are pure leaves Yes and No.', R`0.971 > 0.020 = 0.020`], ['Total calls.', R`8 = 3 \text{ decision nodes} + 5 \text{ leaves}`]],
      answer: "Calls to id3: 8; tree {'Outlook': {'Sunny': {'Humidity': {...}}, 'Overcast': 'Yes', 'Rain': {'Wind': {...}}}}",
      tg: { problem: 'Play Tennis-ku full ID3 tree kattunga, ovvoru recursive call-ayum follow pannunga.',
        steps: ['Call 1 (14 days): gains → Outlook.', 'Call 2 (Sunny, 5 days): → Humidity; calls 3, 4 pure leaves No, Yes.', 'Call 5 (Overcast, 4 days): pure → Yes.', 'Call 6 (Rain, 5 days): → Wind; calls 7, 8 pure leaves Yes, No.', 'Mottha calls.'],
        answer: "Calls to id3: 8; tree {'Outlook': {'Sunny': {'Humidity': {...}}, 'Overcast': 'Yes', 'Rain': {'Wind': {...}}}}" } } },

  { t: 'Predict new days, accuracy and a depth limit', kind: 'Data written in the code',
    say: 'Now we <b>use</b> the tree. <code>predict</code> walks down the tree (recursively) for one day; <code>accuracy</code> counts the correct predictions. A <code>max_depth</code> stop is added to <code>id3</code>, and the program compares training and test accuracy for depths 0 to 3. A day with Outlook = Foggy shows the default answer.',
    say_tg: 'Ippo tree-a <b>use</b> pannrom. <code>predict</code> oru day-ku tree-la keezha nadakkum (recursive-aa); <code>accuracy</code> correct predictions-a ennum. <code>id3</code>-la <code>max_depth</code> stop add pannirukom, program depth 0 to 3-ku training, test accuracy compare pannum. Outlook = Foggy day default answer-a kaattum.',
    code: `${PY_HEAD}

def id3(rows, cols, depth=0, max_depth=None):
    labels = [r[-1] for r in rows]
    if len(set(labels)) == 1:
        return labels[0]
    if not cols or depth == max_depth:     # no attributes, or the depth limit
        return majority(labels)
    best = max(cols, key=lambda c: gain(rows, c))
    tree = {names[best]: {}}
    rest = [c for c in cols if c != best]
    for value in VALUES[best]:
        subset = [r for r in rows if r[best] == value]
        if not subset:
            tree[names[best]][value] = majority(labels)
        else:
            tree[names[best]][value] = id3(subset, rest, depth + 1, max_depth)
    return tree

${PY_PRED}

def accuracy(tree, data):
    right = 0
    for r in data:
        if predict(tree, r) == r[-1]:
            right = right + 1
    return right / len(data)

${PY_TEST}

tree = id3(rows, [0, 1, 2, 3])
for x in test:
    print(x[:4], "-> predicted", predict(tree, x), "| actual", x[-1])
print("Foggy day ->", predict(tree, ["Foggy", "Mild", "High", "Weak"]))

for d in [0, 1, 2, 3]:
    t = id3(rows, [0, 1, 2, 3], max_depth=d)
    print(f"max_depth={d}: train {accuracy(t, rows):.3f}  test {accuracy(t, test):.3f}")`,
    vars: [['tree', 'the full ID3 tree (a nested dictionary)', 'id3(rows, [0, 1, 2, 3])', 'the finished tree'], ['x', 'one new day (4 attributes + its true label)', 'the loop over test', '⟨Sunny, Mild, High, Strong⟩, …'], ['attr', 'the question at the current node', '<code>list(tree)[0]</code>', 'Outlook, then Humidity / Wind'], ['value', 'the day\'s answer to that question', '<code>x[names.index(attr)]</code>', 'Sunny, High, …'], ['default', 'the answer for a value never seen', 'parameter, "Yes" (majority of all days)', 'Foggy → Yes'], ['right', 'number of correct predictions', '+1 when predict(tree, r) == r[-1]', '4 of the 5 test days'], ['max_depth', 'the depth limit', 'the loop takes 0, 1, 2, 3', 'pre-pruning']],
    vars_tg: [['full ID3 tree (nested dictionary)', 'id3(rows, [0, 1, 2, 3])'], ['oru pudhu day (4 attributes + true label)', 'test mela loop'], ['ippo irukura node-oda question', '<code>list(tree)[0]</code>'], ['andha question-ku day-oda answer', '<code>x[names.index(attr)]</code>'], ['paakkaadha value-ku answer', 'parameter, "Yes" (ella days majority)'], ['correct predictions ennikkai', 'predict(tree, r) == r[-1] aanaa +1'], ['depth limit', 'loop 0, 1, 2, 3 edukkum']],
    help: { problem: 'Classify the 5 test days with the full tree, find the test accuracy, and compare training / test accuracy for max_depth = 0, 1, 2, 3.',
      formulas: [[R`\text{accuracy} = \frac{\#\text{correct}}{\#\text{days}}`, L2s('share of correct predictions', 'correct predictions share')]],
      steps: [['T1 Sunny, High → No ✓; T2 Rain, Weak → Yes ✓; T3 Overcast → Yes ✓.', R`3 \text{ correct}`], ['T4 Sunny, Normal → Yes, but the truth is No ✗; T5 Rain, Strong → No ✓.', R`4 \text{ correct of } 5`], ['Test accuracy of the full tree.', R`\tfrac45 = 0.800`], ['Depth 0, 1, 2, 3 on the training days.', R`0.643,\ 0.714,\ 1.000,\ 1.000`], ['Depth 0, 1, 2, 3 on the test days.', R`0.400,\ 0.800,\ 0.800,\ 0.800`]],
      answer: 'Test accuracy 0.8; Foggy → Yes (default); training 0.643 / 0.714 / 1 / 1, test 0.4 / 0.8 / 0.8 / 0.8.',
      tg: { problem: 'Full tree-aal 5 test days-a classify panni, test accuracy kandupidichu, max_depth = 0, 1, 2, 3-ku training / test accuracy compare pannunga.',
        steps: ['T1 Sunny, High → No ✓; T2 Rain, Weak → Yes ✓; T3 Overcast → Yes ✓.', 'T4 Sunny, Normal → Yes, aana unmai No ✗; T5 Rain, Strong → No ✓.', 'Full tree test accuracy.', 'Training days-la depth 0, 1, 2, 3.', 'Test days-la depth 0, 1, 2, 3.'],
        answer: 'Test accuracy 0.8; Foggy → Yes (default); training 0.643 / 0.714 / 1 / 1, test 0.4 / 0.8 / 0.8 / 0.8.' } } },

  { t: 'pandas ID3 and scikit-learn, side by side', kind: 'Library: pandas, scikit-learn, matplotlib',
    say: 'The same ID3 written with <b>pandas</b> (<code>groupby</code> makes the subsets), then the library tree: <code>DecisionTreeClassifier(criterion="entropy")</code>. scikit-learn only makes <b>yes/no (binary) splits</b> on numbers, so the attributes are turned into 0/1 columns first (<code>get_dummies</code>). <code>export_text</code> prints its tree and <code>plot_tree</code> draws it. The first run loads the libraries (a few seconds).',
    say_tg: 'Adhe ID3 <b>pandas</b>-la ezhudhunadhu (<code>groupby</code> subsets-a pannum), appuram library tree: <code>DecisionTreeClassifier(criterion="entropy")</code>. scikit-learn numbers-la <b>yes/no (binary) splits</b> mattum dhaan pannum, so attributes-a modhalla 0/1 columns-aa maathurom (<code>get_dummies</code>). <code>export_text</code> adhoda tree-a print pannum, <code>plot_tree</code> varaiyum. First run-la libraries load aaga konjam seconds aagum.',
    code: `import math
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.tree import DecisionTreeClassifier, export_text, plot_tree

data = pd.DataFrame({
    "Outlook": ["Sunny", "Sunny", "Overcast", "Rain", "Rain", "Rain", "Overcast",
                "Sunny", "Sunny", "Rain", "Sunny", "Overcast", "Overcast", "Rain"],
    "Temp": ["Hot", "Hot", "Hot", "Mild", "Cool", "Cool", "Cool",
             "Mild", "Cool", "Mild", "Mild", "Mild", "Hot", "Mild"],
    "Humidity": ["High", "High", "High", "High", "Normal", "Normal", "Normal",
                 "High", "Normal", "Normal", "Normal", "High", "Normal", "High"],
    "Wind": ["Weak", "Strong", "Weak", "Weak", "Weak", "Strong", "Strong",
             "Weak", "Weak", "Weak", "Strong", "Strong", "Weak", "Strong"],
    "Play": ["No", "No", "Yes", "Yes", "Yes", "No", "Yes",
             "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"],
})

def entropy(col):
    e = 0
    for p in col.value_counts(normalize=True):
        e = e - p * math.log2(p)
    return e

def gain(df, attr):
    after = 0
    for value, part in df.groupby(attr):
        after = after + len(part) / len(df) * entropy(part["Play"])
    return entropy(df["Play"]) - after

def id3(df, attrs):
    if df["Play"].nunique() == 1:
        return str(df["Play"].iloc[0])
    if not attrs:
        return str(df["Play"].mode()[0])
    best = max(attrs, key=lambda a: gain(df, a))
    rest = [a for a in attrs if a != best]
    tree = {best: {}}
    for value, part in df.groupby(best):
        tree[best][str(value)] = id3(part, rest)
    return tree

hand = id3(data, ["Outlook", "Temp", "Humidity", "Wind"])
print("Our ID3 tree:", hand)

X = pd.get_dummies(data.drop(columns="Play")).astype(int)
y = data["Play"]
clf = DecisionTreeClassifier(criterion="entropy", random_state=0)
clf.fit(X, y)
print(export_text(clf, feature_names=list(X.columns)))
print("sklearn: depth", clf.get_depth(), "| leaves", clf.get_n_leaves(),
      "| training accuracy", clf.score(X, y))

plt.figure(figsize=(10, 5))
plot_tree(clf, feature_names=list(X.columns), class_names=list(clf.classes_),
          filled=True, fontsize=7)
plt.title("scikit-learn tree (binary splits on one-hot columns)")
plt.show()`,
    vars: [['data', 'the Play Tennis table', 'a pandas DataFrame written in the code', 'the 14 days'], ['part', 'the rows with one value of attr', '<code>df.groupby(attr)</code>', 'S<sub>v</sub>'], ['hand', 'our ID3 tree as a dictionary', 'id3(data, [...])', 'the hand tree (values in sorted order)'], ['X', 'the attributes as 0/1 columns (one per value)', '<code>pd.get_dummies(...)</code>', 'Outlook_Sunny, Outlook_Rain, …'], ['clf', 'the scikit-learn tree', '<code>DecisionTreeClassifier(criterion="entropy").fit(X, y)</code>', 'binary splits chosen by entropy'], ['export_text(...)', 'the library tree as text', 'one line per test "column <= 0.5"', 'compare with the hand tree']],
    vars_tg: [['Play Tennis table', 'code-la ezhudhuna pandas DataFrame'], ['attr-oda oru value irukura rows', '<code>df.groupby(attr)</code>'], ['namma ID3 tree dictionary-aa', 'id3(data, [...])'], ['attributes 0/1 columns-aa (ovvoru value-kkum onnu)', '<code>pd.get_dummies(...)</code>'], ['scikit-learn tree', '<code>DecisionTreeClassifier(criterion="entropy").fit(X, y)</code>'], ['library tree text-aa', 'ovvoru test-kkum oru line "column <= 0.5"']],
    help: { problem: 'Build the ID3 tree with pandas and compare it with scikit-learn\'s entropy tree.',
      formulas: [[R`\text{Gain}(S, \text{Outlook}_{Overcast}) = 0.9403 - \tfrac{10}{14}H([5,5]) = 0.9403 - 0.7143 = 0.2260`, L2s('the best yes/no question at the root', 'root-la best yes/no question')]],
      steps: [['pandas ID3 gives our tree (groupby lists the values in sorted order).', R`\text{Outlook} \to \{\text{Overcast: Yes},\ \text{Rain: Wind},\ \text{Sunny: Humidity}\}`], ['scikit-learn can only ask yes/no questions such as "Outlook = Overcast?".', R`\text{one-hot: } 4 \text{ attributes} \to 10 \text{ columns}`], ['Its best first question is "Overcast?": the pure [4, 0] group splits off, as in our tree.', R`\text{Gain} = 0.2260`], ['The remaining 10 days need several yes/no questions where ID3 used one 3-way question, so the tree is deeper.', R`\text{depth } 4,\ 7 \text{ leaves}`], ['Both trees fit the 14 training days perfectly.', R`\text{training accuracy} = 1.0`]],
      answer: 'Same first idea (Overcast is pure), different shape: ID3 multi-way depth 2 (5 leaves) vs scikit-learn binary depth 4 (7 leaves); both 100% on training.',
      tg: { problem: 'pandas-la ID3 tree katti scikit-learn entropy tree-oda compare pannunga.',
        steps: ['pandas ID3 namma tree-a kudukkum (groupby values-a sorted order-la kudukkum).', 'scikit-learn "Outlook = Overcast?" maadhiri yes/no questions mattum kekkum.', 'Adhoda best first question "Overcast?": pure [4, 0] group piriyudhu, namma tree maadhiriye.', 'Meedhi 10 days-ku ID3 oru 3-way question-la pannadha pala yes/no questions venum, so tree aazham adhigam.', 'Rendu trees-um 14 training days-ku perfect-aa fit aagudhu.'],
        answer: 'First idea same (Overcast pure), shape vera: ID3 multi-way depth 2 (5 leaves) vs scikit-learn binary depth 4 (7 leaves); rendum training-la 100%.' } } },

  { t: 'Real world: the campus placement cell', kind: 'Data typed by the user',
    say: 'A placement officer has records of 10 final-year students: <b>CGPA</b> (High / Low), <b>Internship</b> (Yes / No), <b>Communication</b> (Good / Poor) and whether they were <b>placed</b>. The program reads the attribute names, the rows and one new student with <code>input()</code>, builds the tree with ID3 (printing every decision) and predicts the new student. Change the Input box and run again.',
    say_tg: 'Oru placement officer-kitta 10 final-year students records irukku: <b>CGPA</b> (High / Low), <b>Internship</b> (Yes / No), <b>Communication</b> (Good / Poor), <b>placed</b> aanaangala. Program <code>input()</code>-la attribute names, rows, oru pudhu student-a padichu, ID3-aal tree katti (ovvoru decision-um print panni) pudhu student-a predict pannum. Input box-a maathi thirumba run pannunga.',
    table: `<table class="t"><tr><th>#</th><th>CGPA</th><th>Internship</th><th>Communication</th><th>Placed</th></tr>${[['High','Yes','Good','Yes'],['Low','Yes','Poor','Yes'],['High','Yes','Poor','Yes'],['Low','Yes','Good','Yes'],['High','No','Good','Yes'],['High','No','Poor','No'],['Low','No','Good','No'],['Low','No','Poor','No'],['Low','No','Good','No'],['Low','No','Poor','No']].map((r, i) => `<tr><td>${i + 1}</td>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`,
    input: 'CGPA Internship Communication\n10\nHigh Yes Good Yes\nLow Yes Poor Yes\nHigh Yes Poor Yes\nLow Yes Good Yes\nHigh No Good Yes\nHigh No Poor No\nLow No Good No\nLow No Poor No\nLow No Good No\nLow No Poor No\nHigh No Good',
    code: `import math

${PY_FUN}

def id3(rows, cols, depth=0):
    labels = [r[-1] for r in rows]
    pad = "    " * depth
    if len(set(labels)) == 1:
        print(pad + "leaf:", labels[0], f"({len(labels)} students)")
        return labels[0]
    if not cols:
        print(pad + "majority leaf:", majority(labels))
        return majority(labels)
    best = max(cols, key=lambda c: gain(rows, c))
    print(pad + "ask " + names[best] + "  gains:", {names[c]: round(gain(rows, c), 4) for c in cols})
    tree = {names[best]: {}}
    rest = [c for c in cols if c != best]
    for value in sorted(set(r[best] for r in rows)):
        print(pad + "  " + names[best] + " = " + value)
        subset = [r for r in rows if r[best] == value]
        tree[names[best]][value] = id3(subset, rest, depth + 1)
    return tree

def predict(tree, x):
    if not isinstance(tree, dict):
        return tree
    attr = list(tree)[0]
    value = x[names.index(attr)]
    if value not in tree[attr]:
        return "unknown"
    return predict(tree[attr][value], x)

names = input("Attribute names: ").split()
n = int(input("Number of students: "))
rows = []
for i in range(n):
    rows.append(input().split())
new = input("New student: ").split()

tree = id3(rows, list(range(len(names))))
print("Tree:", tree)
print("Prediction for", new, "->", predict(tree, new))`,
    vars: [['names', 'the attribute names typed on the first line', '<code>input().split()</code>', 'CGPA, Internship, Communication'], ['rows', 'the students, each [CGPA, Internship, Communication, Placed]', 'n lines, each split at the spaces', '10 rows, [5+, 5−]'], ['new', 'the student to predict (no label)', 'the last input line', 'High, No, Good'], ['best', 'the winning column at a node', '<code>max(cols, key=...)</code>', 'Internship, then CGPA, then Communication'], ['tree', 'the finished tree', 'id3(rows, [0, 1, 2])', 'depth 3: every attribute is used on one path']],
    vars_tg: [['first line-la type panna attribute names', '<code>input().split()</code>'], ['students, ovvonnum [CGPA, Internship, Communication, Placed]', 'n lines, ovvonnum space-la split'], ['predict panna vendiya student (label illa)', 'kadaisi input line'], ['oru node-la jeyicha column', '<code>max(cols, key=...)</code>'], ['mudinja tree', 'id3(rows, [0, 1, 2])']],
    help: { problem: '10 students [5 placed, 5 not]. Build the ID3 tree and predict a student with High CGPA, no internship and good communication.',
      formulas: [[R`\text{Gain}(S, A) = H(S) - \sum_v \frac{|S_v|}{|S|} H(S_v)`, L2s('used at every node', 'ovvoru node-layum use aagudhu')]],
      steps: [['Root [5, 5], H = 1. Internship: Yes [4, 0], No [1, 5].', R`\text{Gain} = 1 - \tfrac{6}{10}(0.6500) = 0.6100`], ['CGPA: High [3, 1], Low [2, 4]. Communication: Good [3, 2], Poor [2, 3].', R`\text{Gain(CGPA)} = 0.1245,\ \ \text{Gain(Comm.)} = 0.0290`], ['Internship = No [1, 5]: CGPA High [1, 1], Low [0, 4]; Communication Good [1, 2], Poor [0, 3].', R`\text{CGPA } 0.3167 > \text{Comm. } 0.1909`], ['CGPA = High [1, 1]: Communication Good [1, 0], Poor [0, 1].', R`\text{Gain} = 1.0`], ['New student: Internship = No → CGPA = High → Communication = Good.', R`\hat{y} = \text{Yes}`]],
      answer: 'Internship → (Yes: placed; No: CGPA → (Low: not placed; High: Communication → Good: placed, Poor: not)). New student → Yes.',
      tg: { problem: '10 students [5 placed, 5 illa]. ID3 tree katti, High CGPA, internship illa, good communication student-a predict pannunga.',
        steps: ['Root [5, 5], H = 1. Internship: Yes [4, 0], No [1, 5].', 'CGPA: High [3, 1], Low [2, 4]. Communication: Good [3, 2], Poor [2, 3].', 'Internship = No [1, 5]: CGPA High [1, 1], Low [0, 4]; Communication Good [1, 2], Poor [0, 3].', 'CGPA = High [1, 1]: Communication Good [1, 0], Poor [0, 1].', 'Pudhu student: Internship = No → CGPA = High → Communication = Good.'],
        answer: 'Internship → (Yes: placed; No: CGPA → (Low: illa; High: Communication → Good: placed, Poor: illa)). Pudhu student → Yes.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `labels = ["Yes", "No", "Yes", "Yes", "No"]
print(max(sorted(set(labels)), key=labels.count))`, opts: ['Yes', 'No', '3'], ans: 'Yes',
    why: 'max with key=labels.count picks the label that appears most often: Yes appears 3 times, No 2 times. This is the majority label of a leaf.',
    why_tg: 'key=labels.count-oda max adhigama vara label-a edukkum: Yes 3 thadava, No 2 thadava. Idhu dhaan leaf-oda majority label.' },
  { lv: 'b', code: `tree = {"Outlook": {"Sunny": "No", "Overcast": "Yes", "Rain": "Yes"}}
day = {"Outlook": "Rain", "Wind": "Strong"}
print(tree["Outlook"][day["Outlook"]])`, opts: ['Yes', 'No', 'Strong'], ans: 'Yes',
    why: 'day["Outlook"] is "Rain", and tree["Outlook"]["Rain"] is the leaf "Yes". This depth-1 tree never looks at Wind.',
    why_tg: 'day["Outlook"] = "Rain", tree["Outlook"]["Rain"] = leaf "Yes". Indha depth-1 tree Wind-a paakkave paakkaadhu.' },
  { lv: 'b', code: `def id3(labels):
    if len(set(labels)) == 1:
        return labels[0]
    return "split"

print(id3(["No", "No", "No"]), id3(["Yes", "No"]))`, opts: ['No split', 'split split', 'No No'], ans: 'No split',
    why: 'The first list is pure (one distinct label), so the base case returns "No". The second has two labels, so it is not pure: "split".',
    why_tg: 'First list pure (ore label), so base case "No" return pannum. Rendaavadhula rendu labels, pure illa: "split".' },
  { lv: 'a', code: `def leaves(t):
    if not isinstance(t, dict):
        return 1
    attr = list(t)[0]
    return sum(leaves(sub) for sub in t[attr].values())

tree = {"Outlook": {"Sunny": {"Humidity": {"High": "No", "Normal": "Yes"}},
                    "Overcast": "Yes",
                    "Rain": {"Wind": {"Weak": "Yes", "Strong": "No"}}}}
print(leaves(tree))`, opts: ['5', '3', '8'], ans: '5',
    why: 'A recursive count: a leaf (a string) counts 1; a node adds up the leaves of its branches. Sunny gives 2, Overcast 1, Rain 2: 5.',
    why_tg: 'Recursive count: leaf (string) = 1; node adhoda branches leaves-a add pannum. Sunny 2, Overcast 1, Rain 2: 5.' },
  { lv: 'a', code: `cols = [0, 1, 2, 3]
best = 0
rest = [c for c in cols if c != best]
best2 = 2
print([c for c in rest if c != best2])`, opts: ['[1, 3]', '[0, 1, 3]', '[1, 2, 3]'], ans: '[1, 3]',
    why: 'Attributes − {A} twice: Outlook (0) is removed at the root, Humidity (2) under Sunny. Only Temp (1) and Wind (3) are left for the next level.',
    why_tg: 'Attributes − {A} rendu thadava: root-la Outlook (0) remove, Sunny keezha Humidity (2). Adutha level-ku Temp (1), Wind (3) mattum meedhi.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: `The Sunny node has 5 days [2+, 3−]. Humidity splits it into High [0+, 3−] and Normal [2+, 0−]. Find ${tex(R`\text{Gain}(S_{Sunny}, \text{Humidity})`, false)}.`, ans: 0.971, tol: 0.0015, unit: 'bits', hint: 'Both groups are pure, so the entropy after the split is 0. The gain is all of H(S_Sunny).',
    steps: [['Before.', R`H([2,3]) = 0.5288 + 0.4422 = 0.9710`], ['After: both groups pure.', R`\tfrac35(0) + \tfrac25(0) = 0`], ['Gain.', R`0.9710 - 0 = 0.9710`]], answer: '0.971 bits',
    tg: { q: `Sunny node-la 5 days [2+, 3−]. Humidity adha High [0+, 3−], Normal [2+, 0−]-aa pirikkudhu. ${tex(R`\text{Gain}(S_{Sunny}, \text{Humidity})`, false)} kandupidinga.`, hint: 'Rendu groups-um pure, so split-ku appuram entropy 0. Gain = mottha H(S_Sunny).', steps: ['Munnaadi.', 'Appuram: rendu groups-um pure.', 'Gain.'], answer: '0.971 bits' } },
  { lv: 'b', q: `At the Sunny node [2+, 3−], Temp gives Hot [0+, 2−], Mild [1+, 1−], Cool [1+, 0−]. Find ${tex(R`\text{Gain}(S_{Sunny}, \text{Temp})`, false)}.`, ans: 0.571, tol: 0.0015, unit: 'bits', hint: 'Only Mild is mixed (H = 1). Its weight is 2/5. Hot and Cool are pure.',
    trap: v => Math.abs(v - (0.9403 - 2 / 14)) < 0.003 ? 'You used the weight 2/14 and H(S) = 0.940 of all days. At the Sunny node use its own 5 days: weight 2/5 and H = 0.971.' : '',
    steps: [['Groups.', R`H(\text{Hot}) = 0,\ H(\text{Mild}) = 1,\ H(\text{Cool}) = 0`], ['After.', R`\tfrac25(0) + \tfrac25(1) + \tfrac15(0) = 0.4`], ['Gain.', R`0.9710 - 0.4 = 0.5710`]], answer: '0.571 bits',
    tg: { q: `Sunny node [2+, 3−]-la Temp: Hot [0+, 2−], Mild [1+, 1−], Cool [1+, 0−]. ${tex(R`\text{Gain}(S_{Sunny}, \text{Temp})`, false)} kandupidinga.`, hint: 'Mild mattum mix (H = 1). Adhoda weight 2/5. Hot, Cool pure.', steps: ['Groups.', 'Appuram.', 'Gain.'], answer: '0.571 bits', trap: 'Weight 2/14-um ella days H(S) = 0.940-um use pannirukeenga. Sunny node-la adhoda sondha 5 days: weight 2/5, H = 0.971.' } },
  { lv: 'a', q: `At the Sunny node [2+, 3−], Wind gives Weak [1+, 2−] and Strong [1+, 1−]. Find ${tex(R`\text{Gain}(S_{Sunny}, \text{Wind})`, false)} (4 decimal places).`, ans: 0.02, tol: 0.0015, unit: 'bits', hint: 'H([1, 2]) = 0.9183, H([1, 1]) = 1. Weights 3/5 and 2/5.',
    steps: [['Groups.', R`H([1,2]) = 0.9183,\quad H([1,1]) = 1`], ['After.', R`\tfrac35(0.9183) + \tfrac25(1) = 0.5510 + 0.4 = 0.9510`], ['Gain.', R`0.9710 - 0.9510 = 0.0200`]], answer: '0.020 bits: Wind is almost useless at the Sunny node',
    tg: { q: `Sunny node [2+, 3−]-la Wind: Weak [1+, 2−], Strong [1+, 1−]. ${tex(R`\text{Gain}(S_{Sunny}, \text{Wind})`, false)} kandupidinga (4 decimal places).`, hint: 'H([1, 2]) = 0.9183, H([1, 1]) = 1. Weights 3/5, 2/5.', steps: ['Groups.', 'Appuram.', 'Gain.'], answer: '0.020 bits: Sunny node-la Wind kittatthatta useless' } },
  { lv: 'a', q: `The Rain node has 5 days [3+, 2−]. Wind splits it into Weak [3+, 0−] and Strong [0+, 2−]. Find ${tex(R`\text{Gain}(S_{Rain}, \text{Wind})`, false)}.`, ans: 0.971, tol: 0.0015, unit: 'bits', hint: 'Same mix as Sunny (3 and 2), and both groups are pure.',
    steps: [['Before.', R`H([3,2]) = 0.9710`], ['After.', R`\tfrac35(0) + \tfrac25(0) = 0`], ['Gain.', R`0.9710`]], answer: '0.971 bits',
    tg: { q: `Rain node-la 5 days [3+, 2−]. Wind adha Weak [3+, 0−], Strong [0+, 2−]-aa pirikkudhu. ${tex(R`\text{Gain}(S_{Rain}, \text{Wind})`, false)} kandupidinga.`, hint: 'Sunny maadhiriye mix (3, 2), rendu groups-um pure.', steps: ['Munnaadi.', 'Appuram.', 'Gain.'], answer: '0.971 bits' } },
  { lv: 'a', q: `With <b>max_depth = 1</b>, the tree is Outlook → Sunny: No, Overcast: Yes, Rain: Yes (majority leaves). What is its <b>training accuracy</b> on the 14 days? Give a fraction such as 0.5.`, ans: 0.7143, tol: 0.002, unit: '', hint: 'Sunny [2+, 3−] → No is wrong on 2 days; Rain [3+, 2−] → Yes is wrong on 2 days; Overcast is never wrong.',
    trap: v => Math.abs(v - 71.43) < 0.2 ? 'That is the percentage. Give it as a fraction: 10/14 = 0.714.' : Math.abs(v - 9 / 14) < 0.003 ? 'That is the accuracy of depth 0 (always Yes). With one question, Sunny days get No.' : '',
    steps: [['Mistakes.', R`2 \ (\text{Sunny}) + 0 \ (\text{Overcast}) + 2 \ (\text{Rain}) = 4`], ['Correct.', R`14 - 4 = 10`], ['Accuracy.', R`\tfrac{10}{14} = 0.7143`]], answer: '10/14 = 0.714',
    tg: { q: `<b>max_depth = 1</b>-la tree: Outlook → Sunny: No, Overcast: Yes, Rain: Yes (majority leaves). 14 days-la adhoda <b>training accuracy</b> enna? 0.5 maadhiri fraction-aa kudunga.`, hint: 'Sunny [2+, 3−] → No 2 days-la thappu; Rain [3+, 2−] → Yes 2 days-la thappu; Overcast thappe illa.', steps: ['Mistakes.', 'Correct.', 'Accuracy.'], answer: '10/14 = 0.714', trap: 'Adhu percentage. Fraction-aa kudunga: 10/14 = 0.714.' } },
  { lv: 'a', q: `How many <b>information gains</b> does ID3 compute in total while building the full Play Tennis tree?`, ans: 10, tol: 0, unit: 'gains', hint: 'Gains are computed only at nodes that are not pure: the root (4 candidates), Sunny (3) and Rain (3).',
    trap: v => v === 13 ? 'The Overcast node is pure: stop 1 fires before any gain is computed.' : v === 4 ? 'That is only the root. The Sunny and Rain nodes also compute gains.' : '',
    steps: [['Root: 4 attributes.', R`4`], ['Sunny and Rain: 3 attributes each. Overcast and the 4 lower nodes are pure: 0.', R`3 + 3`], ['Total.', R`4 + 3 + 3 = 10`]], answer: '10 gains',
    tg: { q: `Full Play Tennis tree kattum bodhu ID3 mottham evlo <b>information gains</b> kandupidikkum?`, hint: 'Pure illaadha nodes-la mattum gains: root (4 candidates), Sunny (3), Rain (3).', steps: ['Root: 4 attributes.', 'Sunny, Rain: ovvonnukkum 3. Overcast, keezha irukura 4 nodes pure: 0.', 'Mottham.'], answer: '10 gains', trap: 'Overcast node pure: endha gain-um kandupidikkradhukku munnaadiye stop 1 varum.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Gain of Temp at the Sunny node', q: 'Sunny node [2+, 3−]. Temp: Hot [0, 2], Mild [1, 1], Cool [1, 0]. Find Gain(S<sub>Sunny</sub>, Temp), box by box.',
    steps: [{ l: 'Entropy of the Sunny node:', pre: R`H([2,3]) =`, ans: 0.971, hint: '−0.4 log₂ 0.4 − 0.6 log₂ 0.6 = 0.5288 + 0.4422.' },
      { l: 'Entropy of the Mild group:', pre: R`H([1,1]) =`, ans: 1, hint: 'Half and half.' },
      { l: 'Weight of the Mild group:', pre: R`\tfrac{2}{5} =`, ans: 0.4, hint: '2 Mild days out of the 5 Sunny days (not out of 14).' },
      { l: 'Weighted entropy after the split (Hot and Cool are pure):', pre: R`\tfrac25(0) + \tfrac25(1) + \tfrac15(0) =`, ans: 0.4, hint: 'Only the Mild term is not zero.' },
      { l: 'Gain:', pre: R`0.9710 - 0.4 =`, ans: 0.571, hint: 'Before − after.' }],
    answer: 'Gain(S_Sunny, Temp) = 0.571.',
    tg: { t: 'Sunny node-la Temp gain', q: 'Sunny node [2+, 3−]. Temp: Hot [0, 2], Mild [1, 1], Cool [1, 0]. Gain(S<sub>Sunny</sub>, Temp)-a box by box kandupidinga.',
      steps: ['Sunny node entropy:', 'Mild group entropy:', 'Mild group weight:', 'Split-ku appuram weighted entropy (Hot, Cool pure):', 'Gain:'],
      hints: ['−0.4 log₂ 0.4 − 0.6 log₂ 0.6 = 0.5288 + 0.4422.', 'Half-half.', '5 Sunny days-la 2 Mild days (14-la illa).', 'Mild term mattum zero illa.', 'Munnaadi − appuram.'], answer: 'Gain(S_Sunny, Temp) = 0.571.' } },
  { lv: 'a', t: 'Gain of Humidity at the Rain node', q: 'Rain node [3+, 2−]. Humidity: High [1, 1], Normal [2, 1]. Find Gain(S<sub>Rain</sub>, Humidity).',
    steps: [{ l: 'Entropy of the High group:', pre: R`H([1,1]) =`, ans: 1, hint: 'Half and half.' },
      { l: 'Entropy of the Normal group:', pre: R`H([2,1]) =`, ans: 0.9183, hint: '−⅔ log₂ ⅔ − ⅓ log₂ ⅓ = 0.3900 + 0.5283.' },
      { l: 'Weighted entropy after:', pre: R`\tfrac25(1) + \tfrac35(0.9183) =`, ans: 0.951, hint: '0.4 + 0.5510.' },
      { l: 'Gain (H of the Rain node is 0.9710):', pre: R`0.9710 - 0.9510 =`, ans: 0.02, hint: 'Before − after.' }],
    answer: 'Gain(S_Rain, Humidity) = 0.020 (the same as Temp: a tie, but Wind wins with 0.971).',
    tg: { t: 'Rain node-la Humidity gain', q: 'Rain node [3+, 2−]. Humidity: High [1, 1], Normal [2, 1]. Gain(S<sub>Rain</sub>, Humidity) kandupidinga.',
      steps: ['High group entropy:', 'Normal group entropy:', 'Appuram weighted entropy:', 'Gain (Rain node H = 0.9710):'],
      hints: ['Half-half.', '−⅔ log₂ ⅔ − ⅓ log₂ ⅓ = 0.3900 + 0.5283.', '0.4 + 0.5510.', 'Munnaadi − appuram.'], answer: 'Gain(S_Rain, Humidity) = 0.020 (Temp maadhiriye: tie, aana Wind 0.971-oda jeyikkum).' } },
  { lv: 'a', t: 'Training accuracy of the depth-1 tree', q: 'With max_depth = 1: Sunny [2+, 3−] → No, Overcast [4+, 0−] → Yes, Rain [3+, 2−] → Yes. Count the correct training days and find the accuracy.',
    steps: [{ l: 'Correct Sunny days (the No days):', pre: R`\text{Sunny} =`, ans: 3, tol: 0, hint: 'The leaf says No; 3 of the 5 Sunny days are No.' },
      { l: 'Correct Overcast days:', pre: R`\text{Overcast} =`, ans: 4, tol: 0, hint: 'All 4 are Yes and the leaf says Yes.' },
      { l: 'Correct Rain days (the Yes days):', pre: R`\text{Rain} =`, ans: 3, tol: 0, hint: 'The leaf says Yes; 3 of the 5 Rain days are Yes.' },
      { l: 'Total correct:', pre: R`3 + 4 + 3 =`, ans: 10, tol: 0, hint: 'Add the three.' },
      { l: 'Accuracy:', pre: R`\tfrac{10}{14} =`, ans: 0.7143, tol: 0.002, hint: '10 ÷ 14.' }],
    answer: 'Training accuracy = 10/14 = 0.714.',
    tg: { t: 'Depth-1 tree training accuracy', q: 'max_depth = 1: Sunny [2+, 3−] → No, Overcast [4+, 0−] → Yes, Rain [3+, 2−] → Yes. Correct training days-a enni accuracy kandupidinga.',
      steps: ['Correct Sunny days (No days):', 'Correct Overcast days:', 'Correct Rain days (Yes days):', 'Mottham correct:', 'Accuracy:'],
      hints: ['Leaf No sollum; 5 Sunny days-la 3 No.', '4-um Yes, leaf-um Yes.', 'Leaf Yes sollum; 5 Rain days-la 3 Yes.', 'Moonaiyum add pannunga.', '10 ÷ 14.'], answer: 'Training accuracy = 10/14 = 0.714.' } },
];

/* ---------- Try it yourself ---------- */
const PY_PLACE = `PLACE = {"Internship": {"No": {"CGPA": {"High": {"Communication": {"Good": "Yes", "Poor": "No"}},
                                     "Low": "No"}},
                      "Yes": "Yes"}}`;
const T7_FUNS = `import math

${PY_FUN}

def id3(rows, cols):
    labels = [r[-1] for r in rows]
    if len(set(labels)) == 1:
        return labels[0]
    if not cols:
        return majority(labels)
    best = max(cols, key=lambda c: gain(rows, c))
    tree = {names[best]: {}}
    rest = [c for c in cols if c != best]
    for value in sorted(set(r[best] for r in rows)):
        subset = [r for r in rows if r[best] == value]
        tree[names[best]][value] = id3(subset, rest)
    return tree

def predict(tree, x):
    if not isinstance(tree, dict):
        return tree
    attr = list(tree)[0]
    value = x[names.index(attr)]
    if value not in tree[attr]:
        return "unknown"
    return predict(tree[attr][value], x)`;
const PROJ_TAIL = `
tree = id3(rows, [0, 1, 2, 3])
for rule in rules(tree):
    print(rule)
print(f"Training accuracy = {accuracy(tree, rows):.3f}")
print(f"Test accuracy = {accuracy(tree, test):.3f}")
small = id3(rows, [0, 1, 2, 3], max_depth=1)
print("Depth-1 tree:", small)
print(f"Depth-1 test accuracy = {accuracy(small, test):.3f}")`;
const HAND_TREE_PY = "{'Outlook': {'Sunny': {'Humidity': {'High': 'No', 'Normal': 'Yes'}}, 'Overcast': 'Yes', 'Rain': {'Wind': {'Weak': 'Yes', 'Strong': 'No'}}}}";

const TRYIT = [
  { label: 'Basic', title: 'The majority label', task: 'Complete <code>majority(labels)</code> so it returns the label that appears <b>most often</b>. ID3 uses it for stop 2 and stop 3. The checks call it with other lists too.',
    starter: `def majority(labels):
    # return the label that appears most often in the list
    return None

print(majority(["Yes", "No", "Yes"]))`, input: '',
    tests: [["majority(['Yes', 'No', 'Yes']) is 'Yes'", "majority(['Yes', 'No', 'Yes']) == 'Yes'"], ["majority(['No', 'No', 'Yes', 'No']) is 'No'", "majority(['No', 'No', 'Yes', 'No']) == 'No'"], ["works for any labels: majority(['a', 'b', 'b', 'c', 'b']) is 'b'", "majority(['a', 'b', 'b', 'c', 'b']) == 'b'"], ['prints Yes', /^Yes$/m]],
    hint: 'return max(sorted(set(labels)), key=labels.count): try each distinct label and keep the one with the largest count.',
    sol: `def majority(labels):
    return max(sorted(set(labels)), key=labels.count)

print(majority(["Yes", "No", "Yes"]))`,
    tg: { task: '<code>majority(labels)</code>-a complete pannunga: <b>adhigama</b> vara label-a return pannanum. ID3 adha stop 2, stop 3-ku use pannum. Checks vera lists-oda-um call pannum.', plan: 'Distinct labels (set) mela ponga → ovvonnukkum labels.count(lab) → periya count irukura label-a return.', hint: 'return max(sorted(set(labels)), key=labels.count): ovvoru distinct label-ayum try panni periya count-a vechukkonga.' } },

  { label: 'Basic', title: 'The two stopping conditions', task: 'Write <code>stop(labels, cols)</code>: return the leaf label if the labels are <b>pure</b>; return the <b>majority</b> if no columns are left; otherwise return <code>None</code> (ID3 must ask another question).',
    starter: `def majority(labels):
    return max(sorted(set(labels)), key=labels.count)

def stop(labels, cols):
    # 1. all labels the same  -> return that label
    # 2. no columns left      -> return majority(labels)
    # 3. otherwise            -> return None
    return "?"

print(stop(["No", "No", "No"], [1, 3]))`, input: '',
    tests: [["pure: stop(['No', 'No', 'No'], [1, 2]) is 'No'", "stop(['No', 'No', 'No'], [1, 2]) == 'No'"], ["no columns: stop(['Yes', 'No', 'Yes'], []) is 'Yes'", "stop(['Yes', 'No', 'Yes'], []) == 'Yes'"], ["mixed with columns left: stop(['Yes', 'No'], [0, 3]) is None", "stop(['Yes', 'No'], [0, 3]) is None"], ["pure and no columns: stop(['Yes'], []) is 'Yes'", "stop(['Yes'], []) == 'Yes'"]],
    hint: 'if len(set(labels)) == 1: return labels[0] · if not cols: return majority(labels) · return None',
    sol: `def majority(labels):
    return max(sorted(set(labels)), key=labels.count)

def stop(labels, cols):
    if len(set(labels)) == 1:
        return labels[0]
    if not cols:
        return majority(labels)
    return None

print(stop(["No", "No", "No"], [1, 3]))`,
    tg: { task: '<code>stop(labels, cols)</code> ezhudhunga: labels <b>pure</b>-na leaf label-a return; columns illa-na <b>majority</b>; illaatti <code>None</code> (ID3 innoru question kekkanum).', plan: 'Pure check modhalla (set size 1) → appuram cols empty-aa → rendum illa-na None.', hint: 'if len(set(labels)) == 1: return labels[0] · if not cols: return majority(labels) · return None' } },

  { label: 'Basic', title: 'Choose the best attribute', task: 'Write <code>best_attribute(rows, cols)</code> that returns the column (from <code>cols</code>) with the <b>largest gain</b> on these rows. <code>entropy</code> and <code>gain</code> are given. The checks call it at the root, at the Sunny node and at the Rain node.',
    starter: `${PY_HEAD}

def best_attribute(rows, cols):
    # the column in cols with the largest gain(rows, c)
    return None

print(names[best_attribute(rows, [0, 1, 2, 3]) or 0])`, input: '',
    tests: [['root: column 0 (Outlook)', 'best_attribute(rows, [0, 1, 2, 3]) == 0'], ['Sunny node: column 2 (Humidity)', "best_attribute([r for r in rows if r[0] == 'Sunny'], [1, 2, 3]) == 2"], ['Rain node: column 3 (Wind)', "best_attribute([r for r in rows if r[0] == 'Rain'], [1, 2, 3]) == 3"], ['only Temp and Wind allowed: column 3 (Wind, 0.048 > 0.029)', 'best_attribute(rows, [1, 3]) == 3']],
    hint: 'return max(cols, key=lambda c: gain(rows, c))',
    sol: `${PY_HEAD}

def best_attribute(rows, cols):
    return max(cols, key=lambda c: gain(rows, c))

print(names[best_attribute(rows, [0, 1, 2, 3]) or 0])`,
    tg: { task: '<code>best_attribute(rows, cols)</code> ezhudhunga: indha rows-la <b>periya gain</b> irukura column-a (<code>cols</code>-la irundhu) return pannanum. <code>entropy</code>, <code>gain</code> kuduthirukku. Checks root, Sunny node, Rain node-la call pannum.', plan: 'cols-la ovvoru c-kkum gain(rows, c) → periyadhu edhu → adhoda c-a return. max(…, key=…) oru line-la pannidum.', hint: 'return max(cols, key=lambda c: gain(rows, c))' } },

  { label: 'Challenge', title: 'Predict with the tree', task: 'Complete the <b>recursive</b> <code>predict(tree, x, default="Yes")</code>: a leaf is a string (return it); otherwise read the question at the node, take the day\'s value and go down that branch. If the value has no branch, return <code>default</code>.',
    starter: `names = ["Outlook", "Temp", "Humidity", "Wind"]
${PY_TREE}

def predict(tree, x, default="Yes"):
    # 1. a leaf (not a dict) is the answer
    # 2. attr = the question at this node; value = x[names.index(attr)]
    # 3. value not in tree[attr] -> default; else go down: predict(tree[attr][value], x, default)
    return "?"

print(predict(TREE, ["Sunny", "Cool", "High", "Strong"]))`, input: '',
    tests: [["Mitchell's day ⟨Sunny, Cool, High, Strong⟩ → No", "predict(TREE, ['Sunny', 'Cool', 'High', 'Strong']) == 'No'"], ['⟨Rain, Hot, High, Weak⟩ → Yes', "predict(TREE, ['Rain', 'Hot', 'High', 'Weak']) == 'Yes'"], ['⟨Overcast, Hot, High, Strong⟩ → Yes', "predict(TREE, ['Overcast', 'Hot', 'High', 'Strong']) == 'Yes'"], ['an unseen value (Foggy) gives the default', "predict(TREE, ['Foggy', 'Mild', 'High', 'Weak']) == 'Yes' and predict(TREE, ['Foggy', 'Mild', 'High', 'Weak'], default='No') == 'No'"]],
    hint: 'if not isinstance(tree, dict): return tree · attr = list(tree)[0] · value = x[names.index(attr)] · if value not in tree[attr]: return default · return predict(tree[attr][value], x, default)',
    sol: `names = ["Outlook", "Temp", "Humidity", "Wind"]
${PY_TREE}

${PY_PRED}

print(predict(TREE, ["Sunny", "Cool", "High", "Strong"]))`,
    tg: { task: '<b>Recursive</b> <code>predict(tree, x, default="Yes")</code>-a complete pannunga: leaf oru string (adha return); illaatti node-la question padichu, day-oda value eduthu andha branch-la keezha ponga. Value-ku branch illa-na <code>default</code> return.', plan: 'Base case: dict illa-na adhu leaf → return. Illaatti attr = first key, value = x-la andha column → branch irukka check → thannaiye call.', hint: 'if not isinstance(tree, dict): return tree · attr = list(tree)[0] · value = x[names.index(attr)] · if value not in tree[attr]: return default · return predict(tree[attr][value], x, default)' } },

  { label: 'Challenge', title: 'Size of a tree: nodes and depth', task: 'Write two <b>recursive</b> functions: <code>count_nodes(tree)</code> (decision nodes + leaves) and <code>depth(tree)</code> (questions on the longest path; a leaf has depth 0). The checks use the Play Tennis tree (8 nodes, depth 2) and the placement tree (7 nodes, depth 3).',
    starter: `${PY_TREE}
${PY_PLACE}

def count_nodes(tree):
    # a leaf counts 1; a node counts 1 + the nodes of all its branches
    return 0

def depth(tree):
    # a leaf has depth 0; a node has 1 + the largest depth of its branches
    return 0

print(count_nodes(TREE), depth(TREE))`, input: '',
    tests: [['count_nodes(TREE) is 8', 'count_nodes(TREE) == 8'], ['depth(TREE) is 2', 'depth(TREE) == 2'], ["a single leaf: count_nodes('Yes') is 1, depth('Yes') is 0", "count_nodes('Yes') == 1 and depth('Yes') == 0"], ['placement tree: 7 nodes, depth 3', 'count_nodes(PLACE) == 7 and depth(PLACE) == 3'], ['prints 8 2', /^8 2$/m]],
    hint: 'if not isinstance(tree, dict): return 1 (or 0 for depth) · branches = tree[list(tree)[0]].values() · return 1 + sum(count_nodes(b) for b in branches) · return 1 + max(depth(b) for b in branches)',
    sol: `${PY_TREE}
${PY_PLACE}

def count_nodes(tree):
    if not isinstance(tree, dict):
        return 1
    branches = tree[list(tree)[0]].values()
    return 1 + sum(count_nodes(b) for b in branches)

def depth(tree):
    if not isinstance(tree, dict):
        return 0
    branches = tree[list(tree)[0]].values()
    return 1 + max(depth(b) for b in branches)

print(count_nodes(TREE), depth(TREE))`,
    tg: { task: 'Rendu <b>recursive</b> functions ezhudhunga: <code>count_nodes(tree)</code> (decision nodes + leaves), <code>depth(tree)</code> (longest path-la questions; leaf depth 0). Checks Play Tennis tree (8 nodes, depth 2), placement tree (7 nodes, depth 3) use pannum.', plan: 'Rendulayum base case: leaf (dict illa). Node-na branches = tree[first key].values(); count = 1 + sum, depth = 1 + max.', hint: 'if not isinstance(tree, dict): return 1 (depth-ku 0) · branches = tree[list(tree)[0]].values() · return 1 + sum(count_nodes(b) for b in branches) · return 1 + max(depth(b) for b in branches)' } },

  { label: 'Challenge', title: 'Accuracy on a test set', task: 'Write <code>accuracy(tree, data)</code>: the share of rows <code>r</code> for which <code>predict(tree, r)</code> equals the true label <code>r[-1]</code>. Print the test accuracy with 2 decimals as <code>Test accuracy = …</code>.',
    starter: `${PY_ROWS}
${PY_TREE}

${PY_PRED}

${PY_TEST}

def accuracy(tree, data):
    # count the rows where predict(tree, r) == r[-1], divide by len(data)
    return 0

print(f"Test accuracy = {accuracy(TREE, test):.2f}")`, input: '',
    tests: [['test accuracy of the full tree is 0.8', 'abs(accuracy(TREE, test) - 0.8) < 1e-9'], ['training accuracy of the full tree is 1.0', 'abs(accuracy(TREE, rows) - 1.0) < 1e-9'], ['the depth-1 tree on the training days: 10/14', "abs(accuracy({'Outlook': {'Sunny': 'No', 'Overcast': 'Yes', 'Rain': 'Yes'}}, rows) - 10 / 14) < 1e-9"], ['prints Test accuracy = 0.80', /Test accuracy\s*=\s*0\.80\b/]],
    hint: 'right = 0 · for r in data: if predict(tree, r) == r[-1]: right = right + 1 · return right / len(data)',
    sol: `${PY_ROWS}
${PY_TREE}

${PY_PRED}

${PY_TEST}

def accuracy(tree, data):
    right = 0
    for r in data:
        if predict(tree, r) == r[-1]:
            right = right + 1
    return right / len(data)

print(f"Test accuracy = {accuracy(TREE, test):.2f}")`,
    tg: { task: '<code>accuracy(tree, data)</code> ezhudhunga: <code>predict(tree, r)</code> true label <code>r[-1]</code>-oda equal-aa irukura rows-oda share. Test accuracy-a 2 decimals-la <code>Test accuracy = …</code> nu print pannunga.', plan: 'right = 0 → ovvoru row-kkum predict panni r[-1]-oda compare → correct-na +1 → kadaisiya right / len(data).', hint: 'right = 0 · for r in data: if predict(tree, r) == r[-1]: right = right + 1 · return right / len(data)' } },

  { label: 'Real-world', title: 'Placement cell: build and predict', story: 'The placement officer types the attribute names, the student records and one new student. <code>id3</code> and <code>predict</code> are already written (as in Example 5). Your part: read the input, build the tree and report.',
    table: `<table class="t"><tr><th>Input line</th><th>Meaning</th></tr><tr><td><code>CGPA Internship Communication</code></td><td>attribute names</td></tr><tr><td><code>10</code></td><td>number of students</td></tr><tr><td><code>High Yes Good Yes</code> …</td><td>one student per line, the label last</td></tr><tr><td><code>High No Good</code></td><td>the new student (no label)</td></tr></table>`,
    task: 'Read the input in that order, build <code>tree = id3(rows, list(range(len(names))))</code>, then print <code>Root: …</code> (the question at the top) and <code>Prediction: …</code> for the new student. A second check uses a cricket dataset (Ground, Sky, Wind).',
    starter: `${T7_FUNS}

# read: names, n, n rows, the new student
# build the tree, then print "Root: ..." and "Prediction: ..."
`, input: 'CGPA Internship Communication\n10\nHigh Yes Good Yes\nLow Yes Poor Yes\nHigh Yes Poor Yes\nLow Yes Good Yes\nHigh No Good Yes\nHigh No Poor No\nLow No Good No\nLow No Poor No\nLow No Good No\nLow No Poor No\nHigh No Good',
    tests: [['Given input: Root: Internship', /Root:\s*Internship/], ['Given input: Prediction: Yes', /Prediction:\s*Yes/], ['Cricket data: Root: Ground', /Root:\s*Ground/, 'Ground Sky Wind\n10\nDry Clear Calm Yes\nDry Clear Strong Yes\nDry Cloudy Calm Yes\nDry Cloudy Strong No\nWet Clear Calm No\nWet Clear Strong No\nWet Cloudy Calm No\nWet Cloudy Strong No\nDry Clear Strong Yes\nDry Cloudy Strong No\nDry Cloudy Strong'], ['Cricket data: Prediction: No', /Prediction:\s*No/, 'Ground Sky Wind\n10\nDry Clear Calm Yes\nDry Clear Strong Yes\nDry Cloudy Calm Yes\nDry Cloudy Strong No\nWet Clear Calm No\nWet Clear Strong No\nWet Cloudy Calm No\nWet Cloudy Strong No\nDry Clear Strong Yes\nDry Cloudy Strong No\nDry Cloudy Strong']],
    hint: 'names = input().split() · n = int(input()) · rows = [input().split() for i in range(n)] · new = input().split() · tree = id3(rows, list(range(len(names)))) · print("Root:", list(tree)[0]) · print("Prediction:", predict(tree, new))',
    sol: `${T7_FUNS}

names = input().split()
n = int(input())
rows = []
for i in range(n):
    rows.append(input().split())
new = input().split()
tree = id3(rows, list(range(len(names))))
print("Root:", list(tree)[0])
print("Prediction:", predict(tree, new))`,
    tg: { story: 'Placement officer attribute names, student records, oru pudhu student-a type pannuvaanga. <code>id3</code>, <code>predict</code> already ezhudhirukku (Example 5 maadhiri). Unga part: input padichu, tree katti, report pannunga.', task: 'Input-a andha order-la padinga, <code>tree = id3(rows, list(range(len(names))))</code> kattunga, appuram <code>Root: …</code> (top question), pudhu student-ku <code>Prediction: …</code> print pannunga. Rendaavadhu check cricket dataset (Ground, Sky, Wind) use pannum.', plan: 'names → n → loop-la n rows → new → id3 → list(tree)[0] dhaan root → predict(tree, new).', hint: 'names = input().split() · n = int(input()) · rows = [input().split() for i in range(n)] · new = input().split() · tree = id3(rows, list(range(len(names)))) · print("Root:", list(tree)[0]) · print("Prediction:", predict(tree, new))' } },

  { label: 'Project', title: 'Your own ID3 classifier: train, explain, test',
    story: 'Put the whole topic together into one working program, the way a small decision-tree library does it: <b>train</b> (ID3 with all three stops and an optional depth limit), <b>explain</b> (turn the tree into IF–THEN rules) and <b>test</b> (accuracy on new days). <code>entropy</code>, <code>gain</code>, <code>majority</code> and <code>predict</code> are given.',
    task: 'Complete <code>id3(rows, cols, depth=0, max_depth=None)</code> (follow the 4 comments), the recursive <code>rules(tree, conds="")</code> that returns strings like <code>IF Outlook = Sunny AND Humidity = High THEN No</code>, and <code>accuracy(tree, data)</code>. The program then prints the 5 rules, the training and test accuracy, and the depth-1 tree.',
    starter: `${PY_HEAD}

${PY_PRED}

${PY_TEST}

def id3(rows, cols, depth=0, max_depth=None):
    labels = [r[-1] for r in rows]
    # 1. pure -> return the label
    # 2. no cols left, or depth == max_depth -> return majority(labels)
    # 3. best = the column with the largest gain;  tree = {names[best]: {}}
    # 4. for every value in VALUES[best]: subset of rows with that value;
    #    empty subset -> majority(labels), else id3(subset, rest, depth + 1, max_depth)
    return "?"

def rules(tree, conds=""):
    # a leaf: return ["IF " + conds + " THEN " + tree]
    # a node: for each branch, add "attr = value" to conds (joined with " AND ") and recurse
    return []

def accuracy(tree, data):
    # share of rows r with predict(tree, r) == r[-1]
    return 0
${PROJ_TAIL}`,
    sol: `${PY_HEAD}

${PY_PRED}

${PY_TEST}

def id3(rows, cols, depth=0, max_depth=None):
    labels = [r[-1] for r in rows]
    if len(set(labels)) == 1:
        return labels[0]
    if not cols or depth == max_depth:
        return majority(labels)
    best = max(cols, key=lambda c: gain(rows, c))
    tree = {names[best]: {}}
    rest = [c for c in cols if c != best]
    for value in VALUES[best]:
        subset = [r for r in rows if r[best] == value]
        if not subset:
            tree[names[best]][value] = majority(labels)
        else:
            tree[names[best]][value] = id3(subset, rest, depth + 1, max_depth)
    return tree

def rules(tree, conds=""):
    if not isinstance(tree, dict):
        return ["IF " + conds + " THEN " + tree]
    attr = list(tree)[0]
    out = []
    for value, sub in tree[attr].items():
        cond = attr + " = " + value
        out = out + rules(sub, cond if conds == "" else conds + " AND " + cond)
    return out

def accuracy(tree, data):
    right = 0
    for r in data:
        if predict(tree, r) == r[-1]:
            right = right + 1
    return right / len(data)
${PROJ_TAIL}`,
    input: '',
    tests: [['the full tree is the hand tree', `tree == ${HAND_TREE_PY}`], ['max_depth = 1 gives majority leaves Sunny → No, Rain → Yes', "id3(rows, [0, 1, 2, 3], max_depth=1) == {'Outlook': {'Sunny': 'No', 'Overcast': 'Yes', 'Rain': 'Yes'}}"], ['an empty branch gets the parent majority (Rain split on Temp: Hot → Yes)', "isinstance(id3([r for r in rows if r[0] == 'Rain'], [1]), dict) and id3([r for r in rows if r[0] == 'Rain'], [1]).get('Temp', {}).get('Hot') == 'Yes'"], ['rules(tree) gives the 5 rules', "isinstance(rules(tree), list) and len(rules(tree)) == 5 and 'IF Outlook = Sunny AND Humidity = High THEN No' in rules(tree)"], ['rules works on another tree', "rules({'A': {'x': 'Yes', 'y': 'No'}}) == ['IF A = x THEN Yes', 'IF A = y THEN No']"], ['accuracy: 1.0 on training, 0.8 on test', 'abs(accuracy(tree, rows) - 1) < 1e-9 and abs(accuracy(tree, test) - 0.8) < 1e-9'], ['prints Test accuracy = 0.800', /Test accuracy\s*=\s*0\.800/]],
    hint: 'id3: the pure check, then "if not cols or depth == max_depth", then best / tree / rest and the loop over VALUES[best]. rules: a leaf returns a one-item list; a node joins the lists of its branches. accuracy: count and divide.',
    tg: { story: 'Mottha topic-ayum oru working program-aa serunga, oru chinna decision-tree library pannura maadhiri: <b>train</b> (moonu stops-um optional depth limit-um irukura ID3), <b>explain</b> (tree-a IF–THEN rules-aa maathu), <b>test</b> (pudhu days-la accuracy). <code>entropy</code>, <code>gain</code>, <code>majority</code>, <code>predict</code> kuduthirukku.',
      task: '<code>id3(rows, cols, depth=0, max_depth=None)</code> (4 comments follow pannunga), <code>IF Outlook = Sunny AND Humidity = High THEN No</code> maadhiri strings return pannura recursive <code>rules(tree, conds="")</code>, <code>accuracy(tree, data)</code> — moonaiyum complete pannunga. Appuram program 5 rules, training / test accuracy, depth-1 tree print pannum.',
      plan: '(1) id3: pure → label; cols illa illa depth == max_depth → majority; best, tree, rest; VALUES[best] mela loop, empty → majority, illaatti recursive call. (2) rules: leaf-na oru string list; node-na ovvoru branch-kkum cond serthu recurse, lists-a join. (3) accuracy: count / len.',
      hint: 'id3: pure check, appuram "if not cols or depth == max_depth", appuram best / tree / rest, VALUES[best] mela loop. rules: leaf oru item list return; node branches lists-a join. accuracy: enni divide.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /id3\s*\(\s*subset\s*,\s*cols\b/, en: 'You pass <code>cols</code> unchanged to the recursive call. The used attribute must be removed: <code>rest = [c for c in cols if c != best]</code>, then <code>id3(subset, rest, …)</code>.', tg: 'Recursive call-ku <code>cols</code>-a maathaama anuppureenga. Use panna attribute-a remove pannanum: <code>rest = [c for c in cols if c != best]</code>, appuram <code>id3(subset, rest, …)</code>.' },
  { err: /RecursionError|maximum recursion depth/, en: '<b>RecursionError</b>: the function never reaches a stop. Check that the pure / no-columns / depth stops come <b>first</b>, and that every call gets a smaller <code>cols</code> (<code>rest</code>).', tg: '<b>RecursionError</b>: function oru stop-ayum reach pannala. Pure / columns illa / depth stops <b>modhalla</b> varudha, ovvoru call-kkum chinna <code>cols</code> (<code>rest</code>) pogudha nu check pannunga.' },
  { err: /KeyError/, en: '<b>KeyError</b> while walking the tree: the day has a value with no branch (or the attribute name is misspelt). Check <code>if value not in tree[attr]: return default</code>.', tg: 'Tree-la nadakkum bodhu <b>KeyError</b>: day-oda value-ku branch illa (illa attribute name spelling thappu). <code>if value not in tree[attr]: return default</code> check pannunga.' },
  { code: /def id3/, err: /ZeroDivisionError|division by zero|empty/, en: 'An <b>empty subset</b> reached <code>id3</code> or <code>entropy</code>. Before the recursive call write <code>if not subset:</code> and give that branch the majority of the <b>parent</b> labels.', tg: '<b>Empty subset</b> <code>id3</code> illa <code>entropy</code>-ku vandhuduchu. Recursive call-ku munnaadi <code>if not subset:</code> ezhudhi andha branch-ku <b>parent</b> labels-oda majority kudunga.' },
  { code: /\bmin\s*\(\s*cols/, en: 'You choose with <code>min</code>: that picks the attribute with the <b>smallest</b> gain. ID3 needs <code>max(cols, key=lambda c: gain(rows, c))</code>.', tg: '<code>min</code> vechu choose pannureenga: adhu <b>kammi</b> gain attribute-a edukkum. ID3-ku <code>max(cols, key=lambda c: gain(rows, c))</code> venum.' },
  { code: /return\s+"\?"/, en: 'The function still returns <code>"?"</code>: fill in the steps marked by the comments.', tg: 'Function innum <code>"?"</code> dhaan return pannudhu: comments-la sonna steps-a fill pannunga.' },
  { code: /def id3/, no: /id3\s*\(\s*(subset|part|\[)/, en: 'Inside <code>id3</code> you must call <code>id3</code> again on each branch (recursion); otherwise the tree stops after one level.', tg: '<code>id3</code>-kulla ovvoru branch-kkum <code>id3</code>-a thirumba call pannanum (recursion); illaatti tree oru level-oda nikkum.' },
  { code: /def (count_nodes|depth|rules|predict)/, no: /(count_nodes|depth|rules|predict)\s*\(\s*(b|sub|tree\[)/, err: /^$/, en: 'Your function does not call itself on the branches. A tree is recursive: handle the leaf, then call the same function on every branch.', tg: 'Unga function branches-la thannaiye call pannala. Tree recursive: leaf-a handle panni, ovvoru branch-layum adhe function-a call pannunga.' },
];

/* ---------- Exam prep ---------- */
const TREE_SMALL = `<div class="tree"><div class="tnode">Outlook</div><div class="tkids"><div class="tbranch"><span class="elab">Sunny</span><div class="tree"><div class="tnode">Humidity</div><div class="tkids"><div class="tbranch"><span class="elab">High</span><div class="tnode leaf no">No</div></div><div class="tbranch"><span class="elab">Normal</span><div class="tnode leaf yes">Yes</div></div></div></div></div><div class="tbranch"><span class="elab">Overcast</span><div class="tnode leaf yes">Yes</div></div><div class="tbranch"><span class="elab">Rain</span><div class="tree"><div class="tnode">Wind</div><div class="tkids"><div class="tbranch"><span class="elab">Weak</span><div class="tnode leaf yes">Yes</div></div><div class="tbranch"><span class="elab">Strong</span><div class="tnode leaf no">No</div></div></div></div></div></div></div>`;
const EXAM = {
  partA: [
    { q: 'What does ID3 stand for? Who proposed it?', co: 'CO1', k: 'K1',
      a: 'ID3 = <b>Iterative Dichotomiser 3</b>, proposed by <b>J. Ross Quinlan</b> (1986). It builds a decision tree top-down, choosing at each node the attribute with the highest information gain.',
      tg: { q: 'ID3-oda full form enna? Yaar kondu vandhaanga?', a: 'Iterative Dichotomiser 3, Ross Quinlan (1986). Top-down-aa tree kattum, ovvoru node-layum highest information gain attribute-a choose pannum nu ezhudhunga.' } },
    { q: 'State the stopping conditions (base cases) of the ID3 algorithm.', co: 'CO1', k: 'K1',
      a: '(1) All examples at the node have the same class → leaf with that class. (2) No attributes remain → leaf with the majority class of the examples. (3) For a branch whose subset S<sub>v</sub> is empty → leaf with the majority class of the parent\'s examples.',
      tg: { q: 'ID3-oda stopping conditions (base cases) sollunga.', a: 'Moonu: pure → andha class; attributes illa → majority; empty branch → parent majority. Moonaiyum example-oda ezhudhunga.' } },
    { q: 'Why is ID3 called a greedy algorithm?', co: 'CO1', k: 'K2',
      a: 'At each node it picks the attribute with the highest information gain <b>at that moment</b> and never backtracks to reconsider the choice. It does not search all possible trees, so it is fast but may not find the smallest tree.',
      tg: { q: 'ID3-a yen greedy algorithm nu solraanga?', a: 'Ovvoru node-layum appo best-aa theriyura (highest gain) attribute-a edukkum, thirumbi poi maathaadhu (no backtracking). Fast, aana chinna tree-a miss pannalaam.' } },
    { q: 'What is the role of recursion in ID3?', co: 'CO1', k: 'K2',
      a: 'After choosing attribute A, ID3 builds the subtree below each branch A = v by calling itself on S<sub>v</sub> with Attributes − {A}. Each call solves a smaller problem of the same kind; the stopping conditions are the base cases.',
      tg: { q: 'ID3-la recursion-oda vela enna?', a: 'A choose panna appuram ovvoru branch-kkum S_v, Attributes − {A}-oda ID3 thannaiye call pannum. Chinna problem, ore maadhiri; stopping conditions = base cases.' } },
    { q: 'How does ID3 label a leaf when a branch has no training examples?', co: 'CO1', k: 'K2',
      a: 'The branch\'s subset is empty, so nothing can be counted there. ID3 adds a leaf labelled with the <b>most common class of the parent node\'s examples</b> (Mitchell, Table 3.1). Example: splitting Rain [3+, 2−] on Temp gives an empty Hot branch → Yes.',
      tg: { q: 'Training examples illaadha branch-ku ID3 leaf label epdi podum?', a: 'Branch-la ennuradhukku edhuvum illa, so parent node examples-oda majority class. Rain-a Temp-aal split panna Hot empty → Yes nu example kudunga.' } },
    { q: 'Why can an attribute appear at most once on any path from the root to a leaf?', co: 'CO1', k: 'K2',
      a: `Below the test A = v every example has A = v, so splitting again on A puts all examples in one branch: ${T(R`H(S_v \mid A) = H(S_v)`)} and the gain is 0. ID3 therefore passes Attributes − {A}, so the depth is at most the number of attributes.`,
      tg: { q: 'Root-la irundhu leaf varaikkum oru path-la oru attribute yen oru thadava dhaan varum?', a: 'A = v keezha ella example-kkum A = v, so thirumba split panna gain 0. Adhanaala Attributes − {A}; depth ≤ attributes ennikkai.' } },
    { q: 'Compute Gain(S<sub>Sunny</sub>, Humidity) for the Play Tennis data, where S<sub>Sunny</sub> = [2+, 3−], High = [0+, 3−], Normal = [2+, 0−].', co: 'CO1', k: 'K3',
      a: `${T(R`H(S_{Sunny}) = 0.971`)}; both subsets are pure, so ${T(R`H(S_{Sunny}\mid\text{Humidity}) = \tfrac35(0) + \tfrac25(0) = 0`)} and ${T(R`\text{Gain} = 0.971`)}.`,
      tg: { q: 'Play Tennis-la Gain(S_Sunny, Humidity) kandupidinga.', a: 'H = 0.971; rendu subsets-um pure, so after = 0, gain = 0.971 (mudinja maximum).' } },
    { q: 'Compute Gain(S<sub>Sunny</sub>, Temperature): Hot [0+, 2−], Mild [1+, 1−], Cool [1+, 0−].', co: 'CO1', k: 'K3',
      a: `${T(R`H(S_{Sunny}\mid\text{Temp}) = \tfrac25(0) + \tfrac25(1) + \tfrac15(0) = 0.4`)}, so ${T(R`\text{Gain} = 0.971 - 0.4 = 0.571`)}.`,
      tg: { q: 'Gain(S_Sunny, Temperature) kandupidinga.', a: 'Mild mattum mix (H = 1, weight 2/5): after = 0.4, gain = 0.971 − 0.4 = 0.571.' } },
    { q: 'Write the decision rules of the Play Tennis tree built by ID3.', co: 'CO1', k: 'K3',
      a: 'IF Sunny ∧ High → No; IF Sunny ∧ Normal → Yes; IF Overcast → Yes; IF Rain ∧ Weak → Yes; IF Rain ∧ Strong → No. As one expression: Play = Yes ⇔ (Sunny ∧ Normal) ∨ Overcast ∨ (Rain ∧ Weak).',
      tg: { q: 'ID3 katna Play Tennis tree-oda rules ezhudhunga.', a: 'Ovvoru leaf-kkum oru rule (5 rules); path tests AND, Yes rules-a OR panni oru expression.' } },
    { q: 'Classify the instance ⟨Outlook = Sunny, Temp = Cool, Humidity = High, Wind = Strong⟩ using the Play Tennis tree.', co: 'CO1', k: 'K3',
      a: 'Root Outlook = Sunny → Humidity node; Humidity = High → leaf <b>No</b>. PlayTennis = No. Temp and Wind are not tested on this path.',
      tg: { q: '⟨Sunny, Cool, High, Strong⟩-a Play Tennis tree vechu classify pannunga.', a: 'Sunny → Humidity → High → No. Temp, Wind paakkave illa nu sollunga.' } },
    { q: 'What is the maximum depth of a tree built by ID3 on data with m attributes? Why?', co: 'CO1', k: 'K2',
      a: 'At most <b>m</b>: each level uses one attribute and an attribute is never reused on a path (it would give zero gain). This also guarantees that ID3 terminates.',
      tg: { q: 'm attributes data-la ID3 tree-oda maximum depth enna? Yen?', a: 'm: ovvoru level-um oru attribute use pannum, path-la repeat aagaadhu. Adhanaala ID3 kandippaa mudiyum.' } },
    { q: 'State the time complexity of ID3 for n examples and m attributes.', co: 'CO1', k: 'K2',
      a: `Each gain is one pass over a node's examples, O(|S|); one level costs O(m·n) because the nodes of a level hold disjoint examples; there are at most m levels. Total ${T(R`O(n\,m^2)`)}.`,
      tg: { q: 'n examples, m attributes-ku ID3 time complexity sollunga.', a: 'Oru gain O(|S|), oru level O(m·n), maximum m levels → O(n·m²).' } },
    { q: 'How does ID3 break a tie between two attributes with equal gain?', co: 'CO1', k: 'K2',
      a: 'Any fixed rule works; usually the first attribute in the attribute order is taken (Python\'s max returns the first largest). A tie only matters when it is for the largest gain; e.g. at the Rain node Temp and Humidity tie at 0.020, but Wind (0.971) wins.',
      tg: { q: 'Equal gain irukura rendu attributes-la ID3 tie-a epdi break pannum?', a: 'Fixed order-la first attribute. Top place tie-ku mattum mukkiyam; Rain node example: Temp = Humidity = 0.020, aana Wind 0.971 jeyikkum.' } },
    { q: 'How is the label of a leaf decided when its examples are mixed? What is its error?', co: 'CO1', k: 'K2',
      a: `The leaf takes the <b>majority class</b>, because that minimises the number of training mistakes: ${T(R`\text{errors} = \min(n_+, n_-)`)}, error rate ${T(R`\min(p, 1-p) \le \tfrac12`)}.`,
      tg: { q: 'Mix examples irukura leaf-ku label epdi decide aagum? Error enna?', a: 'Majority class, yenna adhu kammi mistakes pannum: errors = min(n+, n−), error rate = min(p, 1 − p).' } },
    { q: 'List four limitations of the basic ID3 algorithm.', co: 'CO1', k: 'K2',
      a: '(1) Handles only categorical attributes (no continuous values). (2) No pruning: grows until pure, so it can overfit noise. (3) Information gain is biased towards attributes with many values. (4) Cannot handle missing values. (Also: greedy, no backtracking.) C4.5 fixes most of these.',
      tg: { q: 'Basic ID3-oda naalu limitations sollunga.', a: 'Categorical mattum, pruning illa (overfit), many-valued bias, missing values handle pannaadhu. C4.5 idhai fix pannum nu mudinga.' } },
    { q: 'How does scikit-learn\'s DecisionTreeClassifier(criterion="entropy") differ from ID3?', co: 'CO1', k: 'K2',
      a: 'scikit-learn (CART style) makes only <b>binary</b> splits on numeric features, so categorical attributes must be one-hot encoded; ID3 makes one <b>multi-way</b> branch per value. Both use entropy, but the trees have different shapes (Play Tennis: depth 4 with 7 leaves vs ID3 depth 2 with 5 leaves).',
      tg: { q: 'scikit-learn DecisionTreeClassifier(criterion="entropy") ID3-la irundhu epdi vera?', a: 'scikit-learn binary splits mattum (one-hot venum); ID3 ovvoru value-kkum branch (multi-way). Rendum entropy, aana shape vera.' } },
    { q: 'What is a depth limit (max_depth)? Why is it used?', co: 'CO1', k: 'K2',
      a: 'An extra stopping condition: when a node reaches the maximum depth it becomes a majority leaf. It keeps the tree small and reduces overfitting (pre-pruning). Play Tennis with max_depth = 1: training accuracy 10/14 = 0.714.',
      tg: { q: 'Depth limit (max_depth) enna? Yen use pannuvom?', a: 'Extra stop: max depth vandhaa majority leaf. Tree chinnadha irukkum, overfitting kammi (pre-pruning). max_depth = 1 → 0.714.' } },
    { q: 'How many decision nodes, leaves and calls of ID3 does the Play Tennis tree have?', co: 'CO1', k: 'K3',
      a: '3 decision nodes (Outlook, Humidity, Wind) + 5 leaves = 8 nodes. ID3 is called once per node: 8 calls. Depth 2.',
      tg: { q: 'Play Tennis tree-la evlo decision nodes, leaves, ID3 calls?', a: '3 decision nodes + 5 leaves = 8 nodes = 8 calls, depth 2.' } },
    { q: 'Why does ID3 compute no information gain at the Overcast node?', co: 'CO1', k: 'K2',
      a: 'The stopping conditions are tested first. Overcast has [4+, 0−], which is pure, so ID3 returns the leaf Yes immediately; no attribute needs to be scored.',
      tg: { q: 'Overcast node-la ID3 yen information gain kandupidikkala?', a: 'Stops modhalla check aagum; [4+, 0−] pure → udane leaf Yes, gains venaam.' } },
    { q: 'Find the training accuracy of the depth-1 Play Tennis tree (Sunny → No, Overcast → Yes, Rain → Yes).', co: 'CO1', k: 'K3',
      a: `Sunny [2+, 3−] → No: 2 errors; Overcast: 0 errors; Rain [3+, 2−] → Yes: 2 errors. Accuracy ${T(R`= \tfrac{14 - 4}{14} = \tfrac{10}{14} = 0.714`)}.`,
      tg: { q: 'Depth-1 Play Tennis tree training accuracy kandupidinga.', a: 'Sunny 2 errors, Overcast 0, Rain 2 → 10/14 = 0.714.' } },
  ],
  partB: [
    { q: 'Write the ID3 algorithm. Explain its stopping conditions, the attribute selection measure and the recursive step. Illustrate the first call on the Play Tennis data.', marks: 13, co: 'CO1', k: 'K2',
      a: `<ol>
        <li><b>Algorithm</b> <span class="mk">4 marks</span> ID3(Examples, Target, Attributes): create Root; if all examples positive → leaf +; if all negative → leaf −; if Attributes empty → leaf = most common Target value; otherwise A ← attribute with highest information gain; for each value v of A: add branch A = v, Examples<sub>v</sub> = examples with A = v; if Examples<sub>v</sub> empty → leaf = most common Target value of Examples, else subtree ID3(Examples<sub>v</sub>, Target, Attributes − {A}); return Root.</li>
        <li><b>Stopping conditions</b> <span class="mk">3 marks</span> pure node → that class; no attributes → majority; empty branch → majority of the parent. They guarantee termination together with Attributes − {A}.</li>
        <li><b>Selection measure</b> <span class="mk">2 marks</span> ${tex(R`A^{*} = \arg\max_A \Big[H(S) - \sum_v \tfrac{|S_v|}{|S|}H(S_v)\Big]`)}</li>
        <li><b>Recursion</b> <span class="mk">2 marks</span> Each branch is a smaller problem of the same kind (fewer examples, one attribute less); greedy, no backtracking.</li>
        <li><b>First call on Play Tennis</b> <span class="mk">2 marks</span> S = [9+, 5−], H = 0.940; gains Outlook 0.247, Humidity 0.152, Wind 0.048, Temp 0.029 → root Outlook; Overcast [4+, 0−] → leaf Yes; recursive calls on Sunny [2+, 3−] and Rain [3+, 2−] with {Temp, Humidity, Wind}.</li></ol>`,
      tg: { q: 'ID3 algorithm ezhudhi, stopping conditions, attribute selection measure, recursive step explain pannunga. Play Tennis first call-a illustrate pannunga.', a: 'Plan: (1) pseudocode full-aa (Mitchell Table 3.1) → (2) moonu stops → (3) gain formula, arg max → (4) recursion: Attributes − {A}, greedy → (5) Play Tennis root: 4 gains, Outlook, Overcast leaf, Sunny/Rain-ku recursive calls.' } },
    { q: 'Construct the complete decision tree for the Play Tennis data using ID3. Show the information gain of every candidate attribute at every node, draw the final tree and write the rules.', marks: 15, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Root</b> <span class="mk">4 marks</span> ${tex(R`H(S) = H([9,5]) = 0.9403`)} Gains: Outlook ${T(R`0.9403 - 0.6935 = 0.2467`)}, Humidity 0.1518, Wind 0.0481, Temp 0.0292 → <b>Outlook</b>.</li>
        <li><b>Overcast</b> <span class="mk">1 mark</span> [4+, 0−] pure → leaf Yes.</li>
        <li><b>Sunny</b> [2+, 3−], H = 0.9710 <span class="mk">4 marks</span> ${tex(R`\text{Temp: } 0.9710 - \big(\tfrac25(0) + \tfrac25(1) + \tfrac15(0)\big) = 0.5710`)}${tex(R`\text{Humidity: } 0.9710 - \big(\tfrac35(0) + \tfrac25(0)\big) = 0.9710`)}${tex(R`\text{Wind: } 0.9710 - \big(\tfrac35(0.9183) + \tfrac25(1)\big) = 0.0200`)} → <b>Humidity</b>; High [0+, 3−] → No, Normal [2+, 0−] → Yes.</li>
        <li><b>Rain</b> [3+, 2−], H = 0.9710 <span class="mk">4 marks</span> ${tex(R`\text{Temp: } 0.9710 - \big(\tfrac35(0.9183) + \tfrac25(1)\big) = 0.0200`)}${tex(R`\text{Humidity: } 0.9710 - \big(\tfrac25(1) + \tfrac35(0.9183)\big) = 0.0200`)}${tex(R`\text{Wind: } 0.9710 - 0 = 0.9710`)} → <b>Wind</b>; Weak [3+, 0−] → Yes, Strong [0+, 2−] → No.</li>
        <li><b>Tree and rules</b> <span class="mk">2 marks</span> ${TREE_SMALL} Rules: (Sunny ∧ High → No), (Sunny ∧ Normal → Yes), (Overcast → Yes), (Rain ∧ Weak → Yes), (Rain ∧ Strong → No). 8 nodes, 5 leaves, depth 2; Temp is not used.</li></ol>`,
      tg: { q: 'Play Tennis-ku ID3 vechu full decision tree kattunga; ovvoru node-layum ovvoru candidate gain-um kaattunga, final tree varaindhu rules ezhudhunga.', a: 'Plan: root 4 gains → Outlook → Overcast pure → Sunny-la 3 gains (Humidity 0.971) → Rain-la 3 gains (Wind 0.971, tie note) → tree diagram → 5 rules. Ovvoru node working-kkum marks.' } },
    { q: 'For the Sunny and Rain subsets of Play Tennis, compute the gains of all remaining attributes. Explain (i) why Outlook is not considered, (ii) the tie at the Rain node, and (iii) what happens to the Hot branch if Temp were chosen at the Rain node.', marks: 13, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Sunny subset</b> (D1, D2, D8, D9, D11) <span class="mk">4 marks</span> H = 0.9710; Temp 0.5710, Humidity 0.9710, Wind 0.0200 → Humidity.</li>
        <li><b>Rain subset</b> (D4, D5, D6, D10, D14) <span class="mk">4 marks</span> H = 0.9710; Temp: Mild [2, 1], Cool [1, 1] → 0.0200; Humidity: High [1, 1], Normal [2, 1] → 0.0200; Wind: Weak [3, 0], Strong [0, 2] → 0.9710 → Wind.</li>
        <li><b>(i) Outlook</b> <span class="mk">2 marks</span> Every example in the subset has the same Outlook, so its gain would be 0; ID3 passes Attributes − {Outlook}.</li>
        <li><b>(ii) Tie</b> <span class="mk">1 mark</span> Temp and Humidity give identical group sizes and mixes (3:[2,1], 2:[1,1]), so equal gains; the tie is below the maximum and does not affect the choice.</li>
        <li><b>(iii) Empty branch</b> <span class="mk">2 marks</span> No Rain day is Hot, so S<sub>Rain,Hot</sub> = ∅ (weight 0 in the gain); ID3 adds a leaf with the majority of the Rain examples [3+, 2−] = <b>Yes</b>.</li></ol>`,
      tg: { q: 'Sunny, Rain subsets-ku meedhi attributes gains kandupidinga. (i) Outlook yen illa, (ii) Rain tie, (iii) Temp choose panna Hot branch enna aagum — explain pannunga.', a: 'Plan: Sunny 3 gains → Humidity; Rain 3 gains → Wind; (i) ore Outlook value → gain 0; (ii) ore group sizes/mix → equal, max illa so problem illa; (iii) Hot Rain day illa → empty → parent majority Yes.' } },
    { q: 'A placement cell has 10 records (CGPA: High/Low, Internship: Yes/No, Communication: Good/Poor; Placed: Yes/No): (High,Yes,Good,Y), (Low,Yes,Poor,Y), (High,Yes,Poor,Y), (Low,Yes,Good,Y), (High,No,Good,Y), (High,No,Poor,N), (Low,No,Good,N), (Low,No,Poor,N), (Low,No,Good,N), (Low,No,Poor,N). Build the decision tree using ID3 and classify a student with High CGPA, no internship and good communication.', marks: 13, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Root</b> [5+, 5−], H = 1 <span class="mk">4 marks</span> Internship: Yes [4, 0], No [1, 5] ${T(R`\Rightarrow 1 - \tfrac{6}{10}(0.6500) = 0.6100`)}; CGPA: High [3, 1], Low [2, 4] ${T(R`\Rightarrow 1 - (0.4 \times 0.8113 + 0.6 \times 0.9183) = 0.1245`)}; Communication: Good [3, 2], Poor [2, 3] ${T(R`\Rightarrow 0.0290`)} → <b>Internship</b>.</li>
        <li><b>Internship = Yes</b> <span class="mk">1 mark</span> [4, 0] pure → Placed = Yes.</li>
        <li><b>Internship = No</b> [1+, 5−], H = 0.6500 <span class="mk">4 marks</span> CGPA: High [1, 1], Low [0, 4] ${T(R`\Rightarrow 0.6500 - \tfrac26(1) = 0.3167`)}; Communication: Good [1, 2], Poor [0, 3] ${T(R`\Rightarrow 0.6500 - \tfrac36(0.9183) = 0.1909`)} → <b>CGPA</b>; Low → No.</li>
        <li><b>CGPA = High</b> [1+, 1−] <span class="mk">2 marks</span> Only Communication is left: Good [1, 0] → Yes, Poor [0, 1] → No (gain 1.0). Depth 3: every attribute is used on this path.</li>
        <li><b>Classification</b> <span class="mk">2 marks</span> Internship = No → CGPA = High → Communication = Good → <b>Placed = Yes</b>.</li></ol>`,
      tg: { q: '10 placement records-ku ID3 tree katti, High CGPA, internship illa, good communication student-a classify pannunga.', a: 'Plan: root 3 gains (Internship 0.610) → Yes pure → No [1,5]-la CGPA 0.317 vs Comm 0.191 → CGPA → High [1,1]-la Communication → classify: No → High → Good → Yes.' } },
    { q: 'A college records 10 days for the cricket match (Ground: Dry/Wet, Sky: Clear/Cloudy, Wind: Calm/Strong; Play: Yes/No): (Dry,Clear,Calm,Y), (Dry,Clear,Strong,Y), (Dry,Cloudy,Calm,Y), (Dry,Cloudy,Strong,N), (Wet,Clear,Calm,N), (Wet,Clear,Strong,N), (Wet,Cloudy,Calm,N), (Wet,Cloudy,Strong,N), (Dry,Clear,Strong,Y), (Dry,Cloudy,Strong,N). Construct the ID3 tree and write its rules.', marks: 13, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Root</b> [4+, 6−], H = 0.9710 <span class="mk">4 marks</span> Ground: Dry [4, 2], Wet [0, 4] ${T(R`\Rightarrow 0.9710 - \tfrac{6}{10}(0.9183) = 0.4200`)}; Sky: Clear [3, 2], Cloudy [1, 4] ${T(R`\Rightarrow 0.9710 - (0.5 \times 0.9710 + 0.5 \times 0.7219) = 0.1245`)}; Wind: Calm [2, 2], Strong [2, 4] ${T(R`\Rightarrow 0.9710 - (0.4 \times 1 + 0.6 \times 0.9183) = 0.0200`)} → <b>Ground</b>.</li>
        <li><b>Wet</b> <span class="mk">1 mark</span> [0, 4] pure → No.</li>
        <li><b>Dry</b> [4+, 2−], H = 0.9183 <span class="mk">4 marks</span> Sky: Clear [3, 0], Cloudy [1, 2] ${T(R`\Rightarrow 0.9183 - \tfrac36(0.9183) = 0.4591`)}; Wind: Calm [2, 0], Strong [2, 2] ${T(R`\Rightarrow 0.9183 - \tfrac46(1) = 0.2516`)} → <b>Sky</b>; Clear → Yes.</li>
        <li><b>Dry ∧ Cloudy</b> [1+, 2−] <span class="mk">2 marks</span> Wind: Calm [1, 0] → Yes, Strong [0, 2] → No (gain 0.9183).</li>
        <li><b>Rules</b> <span class="mk">2 marks</span> Wet → No; Dry ∧ Clear → Yes; Dry ∧ Cloudy ∧ Calm → Yes; Dry ∧ Cloudy ∧ Strong → No.</li></ol>`,
      tg: { q: 'Cricket match 10 days-ku ID3 tree katti rules ezhudhunga.', a: 'Plan: root 3 gains (Ground 0.420) → Wet pure No → Dry [4,2]: Sky 0.459 vs Wind 0.252 → Sky → Clear Yes → Cloudy [1,2]: Wind → Calm Yes, Strong No → 4 rules.' } },
    { q: 'Explain the three stopping conditions of ID3 with examples. Prove that (a) a stopped node should take the majority label, and (b) splitting again on an attribute already used on the path gives zero gain. Hence show that ID3 always terminates with depth ≤ m.', marks: 13, co: 'CO1', k: 'K2',
      a: `<ol>
        <li><b>Stops</b> <span class="mk">4 marks</span> Pure node (Overcast [4+, 0−] → Yes); attributes exhausted (identical examples with different labels → majority); empty branch (Rain split on Temp: Hot empty → majority of parent = Yes).</li>
        <li><b>(a) Majority</b> <span class="mk">3 marks</span> Label Yes errs on every negative: ${T(R`n_-`)} errors; label No errs on ${T(R`n_+`)}. Minimum errors ${T(R`\min(n_+, n_-)`)} with the majority label; error rate ${T(R`\min(p, 1-p) \le \tfrac12`)}.</li>
        <li><b>(b) Zero gain</b> <span class="mk">4 marks</span> ${tex(R`x \in S_v \Rightarrow A(x) = v \;\Rightarrow\; H(S_v \mid A) = \tfrac{|S_v|}{|S_v|}H(S_v) + 0 = H(S_v) \;\Rightarrow\; \text{Gain}(S_v, A) = 0`)}</li>
        <li><b>Termination</b> <span class="mk">2 marks</span> Each recursive call receives Attributes − {A}, one attribute fewer; after at most m levels the list is empty and stop 2 fires. Hence depth ≤ m (Play Tennis: m = 4, depth 2).</li></ol>`,
      tg: { q: 'ID3 moonu stops example-oda explain panni, (a) majority label, (b) use panna attribute zero gain prove panni, depth ≤ m, termination kaattunga.', a: 'Plan: moonu stops + Play Tennis examples → (a) errors(Yes) = n−, errors(No) = n+ → min → majority → (b) S_v-la A ore value → after = before → gain 0 → ovvoru level-um oru attribute kammi → depth ≤ m, mudiyum.' } },
    { q: 'Write a recursive Python function for ID3 (with the three stopping conditions). Trace its execution on the Sunny subset of Play Tennis with the attributes Temp, Humidity, Wind, showing every call and return.', marks: 13, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Program</b> <span class="mk">5 marks</span><pre class="cb">${PY_ID3}</pre></li>
        <li><b>Call 1</b>: id3(Sunny rows, [Temp, Humidity, Wind]) <span class="mk">3 marks</span> labels = [No, No, No, Yes, Yes], not pure, cols not empty; gains Temp 0.571, Humidity 0.971, Wind 0.020 → best = Humidity; tree = {Humidity: {}}; rest = [Temp, Wind].</li>
        <li><b>Call 2</b>: value High, subset D1, D2, D8 <span class="mk">2 marks</span> labels all No → returns "No".</li>
        <li><b>Call 3</b>: value Normal, subset D9, D11 <span class="mk">2 marks</span> labels all Yes → returns "Yes".</li>
        <li><b>Return</b> <span class="mk">1 mark</span> {Humidity: {High: No, Normal: Yes}}; 3 calls, maximum stack depth 2.</li></ol>`,
      tg: { q: 'Moonu stops-oda recursive Python ID3 function ezhudhi, Sunny subset-la (Temp, Humidity, Wind) ovvoru call, return-um trace pannunga.', a: 'Plan: code (stops → best → rest → loop → empty check → recursive call) → call 1 gains, best Humidity → call 2 High pure No → call 3 Normal pure Yes → return dictionary, 3 calls.' } },
    { q: 'Using the Play Tennis tree, classify the five test days T1 ⟨Sunny, Mild, High, Strong⟩ (No), T2 ⟨Rain, Hot, Normal, Weak⟩ (Yes), T3 ⟨Overcast, Cool, High, Strong⟩ (Yes), T4 ⟨Sunny, Cool, Normal, Strong⟩ (No), T5 ⟨Rain, Mild, Normal, Strong⟩ (No). Compute the test accuracy, explain how a day with an unseen value is handled, and write a recursive prediction function.', marks: 13, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Predictions</b> <span class="mk">5 marks</span> T1 Sunny → High → No ✓; T2 Rain → Weak → Yes ✓; T3 Overcast → Yes ✓; T4 Sunny → Normal → Yes ✗ (actual No); T5 Rain → Strong → No ✓.</li>
        <li><b>Accuracy</b> <span class="mk">2 marks</span> ${T(R`\tfrac45 = 0.8`)} (training accuracy 14/14 = 1.0).</li>
        <li><b>Unseen value</b> <span class="mk">2 marks</span> e.g. Outlook = Foggy has no branch; return a default, usually the majority class of the node (Yes), or the most common value of the attribute.</li>
        <li><b>Function</b> <span class="mk">4 marks</span><pre class="cb">${PY_PRED}</pre> Base case: a leaf (a string); recursive case: follow the branch of the day's value.</li></ol>`,
      tg: { q: 'Play Tennis tree vechu 5 test days classify panni, test accuracy, unseen value handling, recursive predict function ezhudhunga.', a: 'Plan: ovvoru day-kkum path (T4 mattum thappu) → 4/5 = 0.8 → Foggy → default majority → predict code (leaf base case, branch recursion).' } },
    { q: 'Derive the time complexity of ID3 and bound the size of the tree. Count the work for Play Tennis. Then explain the effect of a depth limit, using training and test accuracy for max_depth = 0, 1, 2.', marks: 13, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Cost of one gain</b> <span class="mk">2 marks</span> one pass over the node's examples: ${T(R`O(|S|)`)}; a node with k attributes left: ${T(R`O(k|S|)`)}.</li>
        <li><b>Per level and total</b> <span class="mk">3 marks</span> Nodes of one level hold disjoint subsets (sizes add to ≤ n) → ${T(R`O(mn)`)} per level; ≤ m levels → ${T(R`O(n\,m^2)`)}.</li>
        <li><b>Tree size</b> <span class="mk">2 marks</span> depth ≤ m; non-empty leaves ≤ n (each example reaches exactly one leaf).</li>
        <li><b>Play Tennis count</b> <span class="mk">2 marks</span> gains 4 + 3 + 3 = 10; example-looks 4×14 + 3×5 + 3×5 = 86 ≤ 14 × 16 = 224.</li>
        <li><b>Depth limit</b> <span class="mk">4 marks</span> max_depth = 0: leaf Yes, train 9/14 = 0.643, test 2/5 = 0.4; max_depth = 1: Sunny → No, Rain → Yes, train 10/14 = 0.714, test 0.8; max_depth = 2 (full): train 1.0, test 0.8. The extra depth fits training perfectly without improving test accuracy: a sign of overfitting; depth limits are a form of pre-pruning.</li></ol>`,
      tg: { q: 'ID3 time complexity derive panni tree size bound pannunga, Play Tennis work count pannunga, depth limit effect max_depth 0, 1, 2-ku explain pannunga.', a: 'Plan: oru gain O(|S|) → level O(mn) → m levels O(nm²) → depth ≤ m, leaves ≤ n → 10 gains, 86 looks → table 0.643/0.4, 0.714/0.8, 1.0/0.8 → overfitting, pre-pruning.' } },
    { q: 'Compare the tree built by ID3 with the tree built by scikit-learn\'s DecisionTreeClassifier(criterion="entropy") on the Play Tennis data. Explain one-hot encoding, binary versus multi-way splits, compute the gain of the first binary split "Outlook = Overcast?", and state why the trees differ although both reach 100% training accuracy.', marks: 13, co: 'CO1', k: 'K2',
      a: `<ol>
        <li><b>One-hot encoding</b> <span class="mk">2 marks</span> scikit-learn needs numbers: each attribute value becomes a 0/1 column (Outlook_Sunny, Outlook_Overcast, …): 4 attributes → 10 columns.</li>
        <li><b>Binary vs multi-way</b> <span class="mk">3 marks</span> ID3 creates one branch per value (3-way Outlook). scikit-learn (CART) asks only yes/no questions "column ≤ 0.5", so one ID3 question may need several binary questions, and an attribute can be tested again on a path through another column.</li>
        <li><b>First split</b> <span class="mk">3 marks</span> ${tex(R`\text{Overcast} = [4,0],\ \text{not Overcast} = [5,5]:\ \ 0.9403 - \tfrac{10}{14}(1) = 0.2260`)} It is the best binary question (Humidity 0.1518, Outlook_Sunny 0.1022), so both trees first separate the pure Overcast days.</li>
        <li><b>Result</b> <span class="mk">3 marks</span> ID3: depth 2, 5 leaves, 8 nodes. scikit-learn: depth 4, 7 leaves (binary questions on Humidity_Normal, Outlook_Rain, Wind, Temp_Cool). Both are consistent with all 14 days (accuracy 1.0) but generalise differently (on our test days ID3 errs on T4, scikit-learn on T5).</li>
        <li><b>When to use which</b> <span class="mk">2 marks</span> ID3: readable multi-way trees for categorical data, teaching. scikit-learn: numeric data, pruning options (max_depth, min_samples_leaf), speed.</li></ol>`,
      tg: { q: 'Play Tennis-la ID3 tree-um scikit-learn entropy tree-um compare pannunga: one-hot, binary vs multi-way, "Outlook = Overcast?" gain, yen trees vera nu explain pannunga.', a: 'Plan: one-hot (10 columns) → binary vs multi-way → Overcast split gain 0.226 (best binary) → ID3 depth 2 / 5 leaves vs sklearn depth 4 / 7 leaves, rendum 100% training → eppo edhu use pannalaam.' } },
  ],
};

/* ---------- Animations ---------- */
/* a tree spec with some parts still pending; used by the call-stack and growing animations */
const P_SUN = { pend: '[2+, 3−]' }, P_RAIN = { pend: '[3+, 2−]' };
const T_ROOT = { q: 'Outlook', note: '[9+, 5−]', kids: [['Sunny', P_SUN], ['Overcast', { pend: '[4+, 0−]' }], ['Rain', P_RAIN]] };
const L_OV = { leaf: 'Yes', note: '[4+, 0−]' };
const N_SUN = { q: 'Humidity', note: '[2+, 3−]', kids: [['High', { leaf: 'No', note: '[0+, 3−]' }], ['Normal', { leaf: 'Yes', note: '[2+, 0−]' }]] };
const N_RAIN = { q: 'Wind', note: '[3+, 2−]', kids: [['Weak', { leaf: 'Yes', note: '[3+, 0−]' }], ['Strong', { leaf: 'No', note: '[0+, 2−]' }]] };
const sunPart = k => ({ q: 'Humidity', note: '[2+, 3−]', kids: [['High', k > 0 ? N_SUN.kids[0][1] : { pend: '[0+, 3−]' }], ['Normal', k > 1 ? N_SUN.kids[1][1] : { pend: '[2+, 0−]' }]] });
const rainPart = k => ({ q: 'Wind', note: '[3+, 2−]', kids: [['Weak', k > 0 ? N_RAIN.kids[0][1] : { pend: '[3+, 0−]' }], ['Strong', k > 1 ? N_RAIN.kids[1][1] : { pend: '[0+, 2−]' }]] });
const treeAt = (sun, ov, rain) => ({ q: 'Outlook', note: '[9+, 5−]', kids: [['Sunny', sun || P_SUN], ['Overcast', ov ? L_OV : { pend: '[4+, 0−]' }], ['Rain', rain || P_RAIN]] });
const ANIMS = {
  /* NEW WORD: recursion. The 8 calls of ID3 on Play Tennis, with the call stack */
  callstack(el){
    const lines = [
      'id3( all 14 days , {Outlook, Temp, Humidity, Wind} ) → ask <b>Outlook</b>',
      '&nbsp;&nbsp;id3( Sunny: 5 days , {Temp, Humidity, Wind} ) → ask <b>Humidity</b>',
      '&nbsp;&nbsp;&nbsp;&nbsp;id3( Sunny ∧ High: 3 days , {Temp, Wind} ) → <b>No</b> (pure)',
      '&nbsp;&nbsp;&nbsp;&nbsp;id3( Sunny ∧ Normal: 2 days , {Temp, Wind} ) → <b>Yes</b> (pure)',
      '&nbsp;&nbsp;id3( Overcast: 4 days , {Temp, Humidity, Wind} ) → <b>Yes</b> (pure)',
      '&nbsp;&nbsp;id3( Rain: 5 days , {Temp, Humidity, Wind} ) → ask <b>Wind</b>',
      '&nbsp;&nbsp;&nbsp;&nbsp;id3( Rain ∧ Weak: 3 days , {Temp, Humidity} ) → <b>Yes</b> (pure)',
      '&nbsp;&nbsp;&nbsp;&nbsp;id3( Rain ∧ Strong: 2 days , {Temp, Humidity} ) → <b>No</b> (pure)',
      '<b>Finished: 8 calls = 8 nodes</b>'];
    const box = (t, top) => `<div style="border:2px solid ${top ? '#d97706' : '#98a2b3'};background:${top ? '#fff7e6' : '#f2f4f7'};border-radius:8px;padding:4px 10px;margin:3px 0;font-family:var(--mono);font-size:.85em">${t}</div>`;
    const pic = (stack, tree, hl) => `<div class="pickrow" style="align-items:flex-start"><div style="min-width:220px"><div class="lhead">${L2s('Call stack (top = running now)', 'Call stack (mela = ippo run aagudhu)')}</div>${stack.length ? stack.slice().reverse().map((s, i) => box(s, i === 0)).join('') : `<div class="stepinfo">${L2s('empty: all calls have returned', 'empty: ella calls-um return aagiduchu')}</div>`}</div><div style="overflow-x:auto"><div class="lhead">${L2s('Tree built so far', 'Ippo varaikkum tree')}</div>${drawT(tree, hl ? new Set([hl]) : null)}</div></div>`;
    const D = (v, calc, hot) => lv(L2s('depth', 'depth'), L2s('how many calls are waiting on the stack', 'stack-la evlo calls wait pannudhu'), v, calc, hot);
    const C = (v, hot) => lv('calls', L2s('calls of id3 made so far', 'ippo varaikkum id3 calls'), v, L2s('one per node', 'ovvoru node-kkum onnu'), hot);
    const S = (v, calc) => lv('S', L2s('the examples given to this call', 'indha call-ku kudutha examples'), v, calc, true);
    const s1 = 'id3(14 days)', s2 = 'id3(Sunny)', s5 = 'id3(Rain)';
    const t1 = { q: 'Outlook', note: '[9+, 5−]', kids: T_ROOT.kids };
    const sh = sunPart(0), sh1 = sunPart(1), sh2 = sunPart(2), rp0 = rainPart(0), rp1 = rainPart(1), rp2 = rainPart(2);
    const A = treeAt(sh), B = treeAt(sh1), Cc = treeAt(sh2), Dd = treeAt(sh2, true), E = treeAt(sh2, true, rp0), F = treeAt(sh2, true, rp1), G = treeAt(sh2, true, rp2);
    const frames = [
      { pic: pic([s1], { pend: '[9+, 5−]' }), on: 0, vars: [S('[9+, 5−]', L2s('all 14 days', 'ella 14 days')), D('1', L2s('first call', 'first call')), C('1', true)],
        cap: ['We call <b>id3</b> on all 14 days with all 4 attributes. This call goes on the stack. The node is mixed, so it is not a base case.', 'Ella 14 days, 4 attributes-oda <b>id3</b> call pannrom. Indha call stack-la ukkarudhu. Node mix, so base case illa.'] },
      { pic: pic([s1], t1, t1), on: 0, vars: [S('[9+, 5−]', 'all 14 days'), lv('best', L2s('attribute with the largest gain', 'periya gain attribute'), 'Outlook', 'gain 0.2467', true), C('1')],
        cap: ['It computes 4 gains and picks <b>Outlook</b> (0.247). Now it must build a subtree for each branch: it calls <b>itself</b>, one branch at a time.', '4 gains kandupidichu <b>Outlook</b> (0.247) edukkudhu. Ippo ovvoru branch-kkum subtree venum: oru oru branch-aa <b>thannaiye</b> call pannum.'] },
      { pic: pic([s1, s2], t1, P_SUN), on: 1, vars: [S('[2+, 3−]', 'D1, D2, D8, D9, D11'), D('2', 'id3(14 days) waits', true), C('2', true)],
        cap: ['Branch Sunny: a new call with the 5 Sunny days and only 3 attributes (Outlook is used). The first call <b>waits</b> below it on the stack.', 'Sunny branch: 5 Sunny days, 3 attributes mattum (Outlook use aagiduchu) oda pudhu call. First call stack-la keezha <b>wait</b> pannudhu.'] },
      { pic: pic([s1, s2], A, sh), on: 1, vars: [S('[2+, 3−]', 'Sunny days'), lv('best', 'attribute with the largest gain', 'Humidity', 'gain 0.971', true), C('2')],
        cap: ['At Sunny, Humidity has gain 0.971 (Temp 0.571, Wind 0.020), so the Sunny call asks <b>Humidity</b> and again calls itself for each branch.', 'Sunny-la Humidity gain 0.971 (Temp 0.571, Wind 0.020), so Sunny call <b>Humidity</b> kekkudhu, ovvoru branch-kkum thirumba thannaiye call pannudhu.'] },
      { pic: pic([s1, s2, 'id3(Sunny ∧ High)'], B, sh1.kids[0][1]), on: 2, vars: [S('[0+, 3−]', 'D1, D2, D8'), D('3', L2s('deepest point of the stack', 'stack-oda adhiga depth'), true), C('3', true)],
        cap: ['Call 3: Sunny ∧ High has 3 days, all No. <b>Base case</b> (pure): it returns the leaf <b>No</b> at once and leaves the stack. The stack is never deeper than 3.', 'Call 3: Sunny ∧ High-la 3 days, ellame No. <b>Base case</b> (pure): udane leaf <b>No</b> return panni stack-la irundhu poidum. Stack 3-ku mela pogaadhu.'] },
      { pic: pic([s1, s2, 'id3(Sunny ∧ Normal)'], Cc, sh2.kids[1][1]), on: 3, vars: [S('[2+, 0−]', 'D9, D11'), D('3', 'id3(14 days), id3(Sunny) wait'), C('4', true)],
        cap: ['Call 4: Sunny ∧ Normal has 2 days, both Yes. Pure again → returns <b>Yes</b>.', 'Call 4: Sunny ∧ Normal-la 2 days, rendum Yes. Thirumba pure → <b>Yes</b> return.'] },
      { pic: pic([s1], Cc, sh2), on: 1, vars: [lv('return', L2s('what id3(Sunny) gives back', 'id3(Sunny) thirumba kudukkuradhu'), '{Humidity: {High: No, Normal: Yes}}', 'both branches done', true), D('1', 'id3(Sunny) returned'), C('4')],
        cap: ['Both Sunny branches are done, so <b>id3(Sunny) returns</b> its subtree to the first call, which fills the Sunny branch. Back to depth 1.', 'Rendu Sunny branches-um mudinjiduchu, so <b>id3(Sunny) return</b> aagi subtree-a first call-ku kudukkudhu; adhu Sunny branch-a fill pannum. Thirumba depth 1.'] },
      { pic: pic([s1, 'id3(Overcast)'], Dd, L_OV), on: 4, vars: [S('[4+, 0−]', 'D3, D7, D12, D13'), D('2', ''), C('5', true)],
        cap: ['Call 5: Overcast, 4 days all Yes. Base case → leaf <b>Yes</b>. No gain is computed here.', 'Call 5: Overcast, 4 days ellame Yes. Base case → leaf <b>Yes</b>. Inga gain kandupidikkala.'] },
      { pic: pic([s1, s5], E, rp0), on: 5, vars: [S('[3+, 2−]', 'D4, D5, D6, D10, D14'), lv('best', 'attribute with the largest gain', 'Wind', 'gain 0.971 (Temp = Humidity = 0.020)', true), C('6', true)],
        cap: ['Call 6: Rain, 5 mixed days. Wind wins with 0.971 (Temp and Humidity tie at 0.020, far behind). It asks <b>Wind</b>.', 'Call 6: Rain, 5 mix days. Wind 0.971-oda jeyikkudhu (Temp, Humidity 0.020-la tie, romba pinnaadi). <b>Wind</b> kekkudhu.'] },
      { pic: pic([s1, s5, 'id3(Rain ∧ Weak)'], F, rp1.kids[0][1]), on: 6, vars: [S('[3+, 0−]', 'D4, D5, D10'), D('3', ''), C('7', true)],
        cap: ['Call 7: Rain ∧ Weak, 3 days all Yes → returns <b>Yes</b>.', 'Call 7: Rain ∧ Weak, 3 days ellame Yes → <b>Yes</b> return.'] },
      { pic: pic([s1, s5, 'id3(Rain ∧ Strong)'], G, rp2.kids[1][1]), on: 7, vars: [S('[0+, 2−]', 'D6, D14'), D('3', ''), C('8', true)],
        cap: ['Call 8: Rain ∧ Strong, 2 days both No → returns <b>No</b>. Then id3(Rain) returns its subtree.', 'Call 8: Rain ∧ Strong, 2 days rendum No → <b>No</b> return. Appuram id3(Rain) subtree-a return pannum.'] },
      { pic: pic([], G), on: 8, vars: [C('8', true), lv(L2s('max depth', 'max depth'), L2s('largest number of calls waiting at once', 'ore neraththula adhiga calls wait'), '3', L2s('root + 2 levels', 'root + 2 levels')), lv(L2s('leaves', 'leaves'), L2s('calls that stopped at a base case', 'base case-la nikkura calls'), '5', '3, 4, 5, 7, 8')],
        cap: ['The first call returns the whole tree; the stack is empty. <b>8 calls = 8 nodes</b>: 3 asked a question, 5 hit a base case and became leaves.', 'First call mottha tree-ayum return pannudhu; stack empty. <b>8 calls = 8 nodes</b>: 3 question kettudhu, 5 base case-la leaf aachu.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The calls, in order', 'Calls, order-la'), speed: 3400 });
  },

  /* the tree grows: root, Sunny, Rain, with the gain bars at every node */
  grow(el){
    const gl = n => n.sp.map(s => [NAMES[s.a], s.gain]);
    const rootG = gl(FULL), sunN = FULL.kids[0][1], rainN = FULL.kids[2][1], sunG = gl(sunN), rainG = gl(rainN);
    const lines = [
      '<b>Root</b> ' + T(R`S = [9+, 5-],\ H = 0.940`),
      T(R`\text{Outlook } 0.247,\ \text{Humidity } 0.152,\ \text{Wind } 0.048,\ \text{Temp } 0.029`),
      T(R`\Rightarrow \text{Outlook};\ \ \text{Overcast } [4+,0-] \to \text{Yes}`),
      '<b>Sunny</b> ' + T(R`[2+, 3-],\ H = 0.971`),
      T(R`\text{Temp } 0.571,\ \text{Humidity } 0.971,\ \text{Wind } 0.020`),
      T(R`\Rightarrow \text{Humidity: High} \to \text{No},\ \text{Normal} \to \text{Yes}`),
      '<b>Rain</b> ' + T(R`[3+, 2-],\ H = 0.971`),
      T(R`\text{Temp } 0.020,\ \text{Humidity } 0.020,\ \text{Wind } 0.971`),
      T(R`\Rightarrow \text{Wind: Weak} \to \text{Yes},\ \text{Strong} \to \text{No}`),
      '<b>Done:</b> 8 nodes, 5 leaves, depth 2'];
    const pic = (bars, tree, hl) => `<div class="pickrow" style="align-items:flex-start">${bars ? `<div><div class="lhead">${bars[0]}</div>${bars[1]}</div>` : ''}<div style="overflow-x:auto"><div class="lhead">${L2s('The tree so far', 'Ippo varaikkum tree')}</div>${drawT(tree, hl ? new Set(hl) : null)}</div></div>`;
    const G = (name, v, calc, hot) => lv(`Gain(${name})`, L2s(`drop in entropy if we ask ${name} here`, `inga ${name} kettaa entropy evlo korayum`), v, calc, hot);
    const r0 = { pend: '[9+, 5−]' }, sh = sunPart(2), rp = rainPart(2);
    const frames = [
      { pic: pic(null, r0, [r0]), upto: 1, on: 0, vars: [lv('S', L2s('examples at the node', 'node-la examples'), '[9+, 5−]', '14 days'), lv('H(S)', L2s('entropy before any question', 'question-ku munnaadi entropy'), '0.9403', 'H(9/14, 5/14)', true)],
        cap: ['Level 0: all 14 days sit in one node. It is mixed (H = 0.940), so ID3 must ask a question.', 'Level 0: 14 days-um ore node-la. Mix (H = 0.940), so ID3 question kekkanum.'] },
      { pic: pic([L2s('Gains at the root', 'Root-la gains'), gbars(rootG, 'Outlook')], r0, [r0]), upto: 2, on: 1, vars: rootG.map(([n, g]) => G(n, f4(g), L2s('Topic 12', 'Topic 12'), n === 'Outlook')),
        cap: ['Score all 4 attributes on the 14 days. <b>Outlook</b> has the tallest bar (0.247).', '14 days-la 4 attributes-kkum score. <b>Outlook</b>-ku uyaramaana bar (0.247).'] },
      { pic: pic(null, treeAt(null, true), [L_OV]), upto: 3, on: 2, vars: [lv('Overcast', L2s('examples in the Overcast branch', 'Overcast branch examples'), '[4+, 0−]', 'D3, D7, D12, D13', true), lv('Sunny', 'still mixed', '[2+, 3−]', 'H = 0.971'), lv('Rain', 'still mixed', '[3+, 2−]', 'H = 0.971')],
        cap: ['Level 1: split on Outlook. Overcast is pure → leaf <b>Yes</b>. Sunny and Rain are mixed and wait for their own question.', 'Level 1: Outlook-aal split. Overcast pure → leaf <b>Yes</b>. Sunny, Rain mix, avangalukku thani question venum.'] },
      { pic: pic([L2s('Gains at Sunny (5 days)', 'Sunny-la gains (5 days)'), gbars(sunG, 'Humidity', 1)], treeAt(null, true), [P_SUN]), upto: 5, on: [3, 4], vars: sunG.map(([n, g]) => G(n, f4(g), n === 'Temp' ? '0.971 − 0.4' : n === 'Humidity' ? '0.971 − 0' : '0.971 − 0.951', n === 'Humidity')),
        cap: ['Level 2, Sunny node: use <b>only the 5 Sunny days</b> and the 3 unused attributes. Humidity splits them perfectly: gain 0.971, the maximum possible.', 'Level 2, Sunny node: <b>5 Sunny days mattum</b>, use pannaadha 3 attributes. Humidity perfect-aa pirikkum: gain 0.971, mudinja maximum.'] },
      { pic: pic(null, treeAt(sh, true), [sh]), upto: 6, on: 5, vars: [lv('High', L2s('Sunny days with High humidity', 'High humidity Sunny days'), '[0+, 3−]', 'D1, D2, D8 → No', true), lv('Normal', 'Sunny days with Normal humidity', '[2+, 0−]', 'D9, D11 → Yes', true)],
        cap: ['Both Humidity branches are pure, so they become leaves at once: High → No, Normal → Yes.', 'Rendu Humidity branches-um pure, so udane leaves: High → No, Normal → Yes.'] },
      { pic: pic([L2s('Gains at Rain (5 days)', 'Rain-la gains (5 days)'), gbars(rainG, 'Wind', 1)], treeAt(sh, true), [P_RAIN]), upto: 8, on: [6, 7], vars: rainG.map(([n, g]) => G(n, f4(g), n === 'Wind' ? '0.971 − 0' : '0.971 − 0.951 (tie)', n === 'Wind')),
        cap: ['Rain node: 5 Rain days. Temp and Humidity <b>tie</b> at 0.020, but that does not matter: Wind is far ahead with 0.971.', 'Rain node: 5 Rain days. Temp, Humidity 0.020-la <b>tie</b>, aana paravaa illa: Wind 0.971-oda romba munnaadi.'] },
      { pic: pic(null, treeAt(sh, true, rp), [rp]), upto: 9, on: 8, vars: [lv('Weak', L2s('Rain days with Weak wind', 'Weak wind Rain days'), '[3+, 0−]', 'D4, D5, D10 → Yes', true), lv('Strong', 'Rain days with Strong wind', '[0+, 2−]', 'D6, D14 → No', true)],
        cap: ['Wind splits Rain into two pure groups: Weak → Yes, Strong → No. Every leaf is now pure.', 'Wind Rain-a rendu pure groups-aa pirikkudhu: Weak → Yes, Strong → No. Ippo ella leaf-um pure.'] },
      { pic: pic(null, FULL_SPEC), upto: 10, on: 9, vars: [lv('nodes', L2s('all nodes', 'ella nodes'), String(stats(FULL).nodes), '3 questions + 5 leaves', true), lv('depth', L2s('longest root-to-leaf path', 'periya root-leaf path'), String(stats(FULL).depth), 'Outlook → Humidity/Wind'), lv('Temp', L2s('never used', 'use aagala'), '—', L2s('never had the largest gain', 'eppovum periya gain illa'))],
        cap: ['The finished tree: 8 nodes, 5 leaves, depth 2. Temp was never chosen. Every number above came from a gain on <b>that node\'s</b> days only.', 'Mudinja tree: 8 nodes, 5 leaves, depth 2. Temp choose aagave illa. Mela ovvoru number-um <b>andha node</b> days-la mattum kandupidicha gain.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working at each node', 'Ovvoru node-la working'), speed: 3600 });
  },

  /* follow a new day down the tree */
  classify(el){
    const days = [
      { a: ['Sunny', 'Cool', 'High', 'Strong'], name: '⟨Sunny, Cool, High, Strong⟩' },
      { a: ['Rain', 'Hot', 'High', 'Weak'], name: '⟨Rain, Hot, High, Weak⟩' },
      { a: ['Foggy', 'Mild', 'Normal', 'Weak'], name: '⟨Foggy, Mild, Normal, Weak⟩' }];
    const lines = [
      '<b>Day 1</b> ⟨Sunny, Cool, High, Strong⟩', 'Outlook? Sunny → go to Humidity', 'Humidity? High → leaf <b>No</b>',
      '<b>Day 2</b> ⟨Rain, Hot, High, Weak⟩', 'Outlook? Rain → go to Wind', 'Wind? Weak → leaf <b>Yes</b>',
      '<b>Day 3</b> ⟨Foggy, Mild, Normal, Weak⟩', 'Outlook? Foggy → no such branch → default <b>Yes</b>'];
    const specOf = new Map(); const walk = s => { specOf.set(s.src, s); (s.kids || []).forEach(([, k]) => walk(k)); }; walk(FULL_SPEC);
    const hlFor = (a, steps) => { const p = predictJS(FULL, a).path.slice(0, steps).map(n => specOf.get(n)); return new Set(p); };
    const dayCard = d => `<div><div class="lhead">${L2s('New day', 'Pudhu day')}</div><table class="t mini"><tr>${NAMES.map(n => `<th>${n}</th>`).join('')}</tr><tr>${d.a.map(x => `<td>${x}</td>`).join('')}</tr></table></div>`;
    const pic = (d, steps, ans) => `<div class="pickrow" style="align-items:flex-start">${dayCard(d)}<div style="overflow-x:auto">${drawT(FULL_SPEC, hlFor(d.a, steps))}</div>${ans ? `<div class="gcard on"><div class="gt">${L2s('Prediction', 'Prediction')}</div><div class="smv">${ans}</div></div>` : ''}</div>`;
    const V = (k, v, calc, hot) => lv(k, L2s(`value of ${k} for this day`, `indha day-oda ${k} value`), v, calc, hot);
    const frames = [
      { pic: pic(days[0], 1), upto: 2, on: [0, 1], vars: [V('Outlook', 'Sunny', 'read from the day', true)], cap: ['Start at the root. It asks <b>Outlook</b>; the day says <b>Sunny</b>, so we take the Sunny branch.', 'Root-la start. Adhu <b>Outlook</b> kekkudhu; day <b>Sunny</b> nu solludhu, so Sunny branch-la porom.'] },
      { pic: pic(days[0], 3, 'No'), upto: 3, on: 2, vars: [V('Outlook', 'Sunny', 'root'), V('Humidity', 'High', 'read from the day', true), lv(L2s('answer', 'answer'), L2s('the leaf reached', 'reach aana leaf'), 'No', 'Sunny ∧ High', true)], cap: ['The Humidity node: the day says <b>High</b> → leaf <b>No</b>. Temp (Cool) and Wind (Strong) were never looked at.', 'Humidity node: day <b>High</b> nu solludhu → leaf <b>No</b>. Temp (Cool), Wind (Strong) paakkave illa.'] },
      { pic: pic(days[1], 1), upto: 5, on: [3, 4], vars: [V('Outlook', 'Rain', 'read from the day', true)], cap: ['Day 2: Outlook = <b>Rain</b> → go to the Wind node.', 'Day 2: Outlook = <b>Rain</b> → Wind node-ku ponga.'] },
      { pic: pic(days[1], 3, 'Yes'), upto: 6, on: 5, vars: [V('Outlook', 'Rain', 'root'), V('Wind', 'Weak', 'read from the day', true), lv('answer', 'the leaf reached', 'Yes', 'Rain ∧ Weak', true)], cap: ['Wind = <b>Weak</b> → leaf <b>Yes</b>. Even though it is Hot and humid, the tree says play.', 'Wind = <b>Weak</b> → leaf <b>Yes</b>. Hot, humid-aa irundhaalum tree play nu solludhu.'] },
      { pic: pic(days[2], 1, 'Yes (default)'), upto: 8, on: [6, 7], vars: [V('Outlook', 'Foggy', 'read from the day', true), lv('answer', L2s('no branch for Foggy, so a default', 'Foggy-ku branch illa, so default'), 'Yes', L2s('majority of the 14 days (9 Yes)', '14 days majority (9 Yes)'), true)], cap: ['Day 3: Outlook = <b>Foggy</b> was never seen in training: there is no branch. The program returns a <b>default</b>: the majority class Yes.', 'Day 3: Outlook = <b>Foggy</b> training-la paakkave illa: branch illa. Program oru <b>default</b> return pannum: majority class Yes.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The questions asked', 'Ketta questions'), speed: 3400 });
  },

  /* code trace: id3 on the 5 Sunny days with columns Temp, Humidity, Wind */
  codetrace(el){
    const code = PY_ID3.split('\n').concat(['', 'sunny = [r for r in rows if r[0] == "Sunny"]', 'print(id3(sunny, [1, 2, 3]))']).map(esc);
    const L = { def: 0, labels: 1, pure: 2, ret0: 3, nocols: 4, best: 6, tree: 7, rest: 8, loop: 9, subset: 10, empty: 11, call: 14, ret: 15, sunny: 17, print: 18 };
    const rowsPic = (rs, hi) => `<table class="t mini"><tr><th>Day</th><th>Temp</th><th>Humidity</th><th>Wind</th><th>Play</th></tr>${rs.map(r => `<tr${hi && hi.includes(r.d) ? ' style="background:#fff7e6;font-weight:700"' : ''}><td>${r.d}</td>${r.a.slice(1).map(x => `<td>${x}</td>`).join('')}<td>${r.y}</td></tr>`).join('')}</table>`;
    const depthBox = (d, txt) => `<div style="margin:6px 0;padding:6px 10px;border-radius:8px;border:2px solid ${d > 1 ? '#7c3aed' : '#d97706'};background:${d > 1 ? '#efe7ff' : '#fff7e6'}"><b>${d > 1 ? L2s('Inner call (depth 2)', 'Ulla irukura call (depth 2)') : L2s('Outer call (depth 1)', 'Veliya irukura call (depth 1)')}</b> ${txt}</div>`;
    const pic = (d, txt, hi, out) => `${depthBox(d, txt)}${rowsPic(SUNNY, hi)}${out ? `<div class="lhead">Output</div><div class="out">${esc(out)}</div>` : ''}`;
    const all = SUNNY.map(r => r.d), high = ['D1', 'D2', 'D8'], norm = ['D9', 'D11'];
    const V = {
      rows5: lv('rows', L2s('the examples of this call', 'indha call-oda examples'), '5 Sunny rows', 'D1, D2, D8, D9, D11'),
      cols: lv('cols', L2s('attribute columns still allowed', 'innum allowed columns'), '[1, 2, 3]', 'Temp, Humidity, Wind'),
      lab: lv('labels', L2s('the Play column of rows', 'rows-oda Play column'), "['No','No','No','Yes','Yes']", 'r[-1] for each row'),
      best: lv('best', L2s('column with the largest gain', 'periya gain column'), '2', 'Humidity, gain 0.971'),
      rest: lv('rest', L2s('columns for the children: cols minus best', 'children-ku columns: cols − best'), '[1, 3]', 'remove 2'),
    };
    const H_ = (v, hot) => Object.assign({}, V.lab, { hot });
    const tr = (v, hot) => lv('tree', L2s('the subtree built by the outer call', 'veliya call katra subtree'), v, '', hot);
    const val = (v, hot) => lv('value', L2s('the branch handled now', 'ippo handle aagura branch'), `"${v}"`, 'VALUES[2]', hot);
    const sub = (v, calc, hot) => lv('subset', L2s('rows with Humidity = value', 'Humidity = value rows'), v, calc, hot);
    const f = (on, d, txt, hi, vars, cap, out) => ({ on, pic: pic(d, txt, hi, out), vars, cap });
    const frames = [
      f(L.sunny, 1, L2s('not started yet', 'innum start aagala'), all, [Object.assign({}, V.rows5, { k: 'sunny', hot: true })], ['First keep only the Sunny rows: <b>5 days</b>, 2 Yes and 3 No.', 'Mudhalla Sunny rows mattum: <b>5 days</b>, 2 Yes, 3 No.']),
      f(L.print, 1, 'id3(sunny, [1, 2, 3])', all, [V.rows5, Object.assign({}, V.cols, { hot: true })], ['Call <code>id3</code> with the Sunny rows and columns 1, 2, 3 (Outlook, column 0, is already used).', 'Sunny rows, columns 1, 2, 3-oda <code>id3</code> call (Outlook, column 0, already use aagiduchu).']),
      f(L.labels, 1, 'id3(sunny, [1, 2, 3])', all, [V.rows5, V.cols, H_(0, true)], ['<code>labels</code> collects the last column of each row: 3 No and 2 Yes.', '<code>labels</code> ovvoru row-oda kadaisi column-a edukkudhu: 3 No, 2 Yes.']),
      f(L.pure, 1, 'id3(sunny, [1, 2, 3])', all, [V.cols, V.lab, lv('len(set(labels))', L2s('number of different classes', 'evlo vera vera classes'), '2', "{'No', 'Yes'}", true)], ['Stop 1? <code>set(labels)</code> has 2 classes, so the rows are <b>not pure</b>. Skip the return.', 'Stop 1? <code>set(labels)</code>-la 2 classes, so <b>pure illa</b>. Return skip.']),
      f(L.nocols, 1, 'id3(sunny, [1, 2, 3])', all, [V.cols, V.lab, lv('not cols', L2s('is the column list empty?', 'column list empty-aa?'), 'False', '3 columns left', true)], ['Stop 2? <code>cols</code> still has 3 columns, so we continue.', 'Stop 2? <code>cols</code>-la innum 3 columns, so continue.']),
      f(L.best, 1, 'id3(sunny, [1, 2, 3])', all, [V.cols, lv('gain(rows, 1)', 'Temp', '0.5710', '0.971 − 0.4'), lv('gain(rows, 2)', 'Humidity', '0.9710', '0.971 − 0', true), lv('gain(rows, 3)', 'Wind', '0.0200', '0.971 − 0.951'), Object.assign({}, V.best, { hot: true })], ['<code>max(cols, key=gain)</code> computes 3 gains and returns the column with the largest: <b>2 (Humidity)</b>.', '<code>max(cols, key=gain)</code> 3 gains kandupidichu periyadha return pannum: <b>2 (Humidity)</b>.']),
      f(L.tree, 1, 'id3(sunny, [1, 2, 3])', all, [V.best, tr("{'Humidity': {}}", true)], ['Start the subtree: a dictionary with the question Humidity and no branches yet.', 'Subtree start: Humidity question-oda dictionary, innum branches illa.']),
      f(L.rest, 1, 'id3(sunny, [1, 2, 3])', all, [V.best, tr("{'Humidity': {}}"), Object.assign({}, V.rest, { hot: true })], ['<code>rest</code> = cols without Humidity = <b>[1, 3]</b>. This is "Attributes − {A}" of the pseudocode.', '<code>rest</code> = Humidity illaadha cols = <b>[1, 3]</b>. Pseudocode-la "Attributes − {A}".']),
      f(L.loop, 1, 'id3(sunny, [1, 2, 3])', high, [V.rest, tr("{'Humidity': {}}"), val('High', true)], ['The loop takes the first value of Humidity: <b>High</b>.', 'Loop Humidity-oda first value edukkudhu: <b>High</b>.']),
      f(L.subset, 1, 'id3(sunny, [1, 2, 3])', high, [val('High'), sub('3 rows', 'D1, D2, D8', true)], ['<code>subset</code> = rows with Humidity = High: D1, D2, D8.', '<code>subset</code> = Humidity = High rows: D1, D2, D8.']),
      f(L.empty, 1, 'id3(sunny, [1, 2, 3])', high, [val('High'), sub('3 rows', 'D1, D2, D8'), lv('not subset', L2s('is the branch empty?', 'branch empty-aa?'), 'False', '3 rows', true)], ['Stop 3? The subset is not empty, so go to the <code>else</code> part.', 'Stop 3? Subset empty illa, so <code>else</code> part-ku.']),
      f(L.call, 2, 'id3(subset, [1, 3]) — High', high, [sub('3 rows', 'D1, D2, D8'), lv('cols', 'columns for the inner call', '[1, 3]', 'rest', true)], ['<b>Recursive call</b>: id3(subset, [1, 3]). The outer call waits; a new copy of the function starts (shaded).', '<b>Recursive call</b>: id3(subset, [1, 3]). Veliya call wait pannum; function-oda pudhu copy start (shade).']),
      f(L.labels, 2, 'id3(subset, [1, 3]) — High', high, [lv('labels', 'labels of the inner call', "['No','No','No']", 'D1, D2, D8', true)], ['Inside the inner call: labels = No, No, No.', 'Ulla irukura call-la: labels = No, No, No.']),
      f(L.ret0, 2, 'id3(subset, [1, 3]) — High', high, [lv('len(set(labels))', 'different classes', '1', "{'No'}"), lv('return', L2s('what the inner call gives back', 'ulla call thirumba kudukkuradhu'), '"No"', 'labels[0]', true)], ['Only one class: <b>stop 1</b>. The inner call returns the leaf <b>"No"</b> and ends.', 'Ore class: <b>stop 1</b>. Ulla call leaf <b>"No"</b> return panni mudiyudhu.']),
      f(L.call, 1, 'id3(sunny, [1, 2, 3])', high, [val('High'), tr("{'Humidity': {'High': 'No'}}", true)], ['Back in the outer call: the answer "No" is stored under the High branch.', 'Thirumba veliya call-la: "No" High branch-la store aagudhu.']),
      f(L.loop, 1, 'id3(sunny, [1, 2, 3])', norm, [tr("{'Humidity': {'High': 'No'}}"), val('Normal', true)], ['Next value: <b>Normal</b>.', 'Adutha value: <b>Normal</b>.']),
      f(L.subset, 1, 'id3(sunny, [1, 2, 3])', norm, [val('Normal'), sub('2 rows', 'D9, D11', true)], ['subset = D9, D11 (both Yes). Not empty.', 'subset = D9, D11 (rendum Yes). Empty illa.']),
      f(L.call, 2, 'id3(subset, [1, 3]) — Normal', norm, [sub('2 rows', 'D9, D11'), lv('cols', 'columns for the inner call', '[1, 3]', 'rest', true)], ['Second recursive call: id3(subset, [1, 3]) for Normal.', 'Rendaavadhu recursive call: Normal-ku id3(subset, [1, 3]).']),
      f(L.ret0, 2, 'id3(subset, [1, 3]) — Normal', norm, [lv('labels', 'labels of the inner call', "['Yes','Yes']", 'D9, D11'), lv('return', 'what the inner call gives back', '"Yes"', 'pure → labels[0]', true)], ['labels = Yes, Yes: pure, so it returns <b>"Yes"</b>.', 'labels = Yes, Yes: pure, so <b>"Yes"</b> return.']),
      f(L.call, 1, 'id3(sunny, [1, 2, 3])', norm, [tr("{'Humidity': {'High': 'No', 'Normal': 'Yes'}}", true)], ['Stored under Normal. Both branches are filled.', 'Normal-la store. Rendu branches-um fill aagiduchu.']),
      f(L.loop, 1, 'id3(sunny, [1, 2, 3])', null, [tr("{'Humidity': {'High': 'No', 'Normal': 'Yes'}}")], ['Humidity has no more values, so the loop ends.', 'Humidity-ku innum values illa, so loop mudiyudhu.']),
      f(L.ret, 1, 'id3(sunny, [1, 2, 3])', null, [tr("{'Humidity': {'High': 'No', 'Normal': 'Yes'}}", true), lv('calls', L2s('id3 calls in this run', 'indha run-la id3 calls'), '3', '1 outer + 2 inner')], ['<code>return tree</code>: the outer call hands back the whole Sunny subtree. 3 calls in all.', '<code>return tree</code>: veliya call mottha Sunny subtree-a thirumba kudukkudhu. Mottham 3 calls.']),
      f(L.print, 1, L2s('finished', 'mudinjiduchu'), null, [], ['Printed: the same subtree we built by hand on the Sunny slide.', 'Print aanadhu: Sunny slide-la kaila katna adhe subtree.'], "{'Humidity': {'High': 'No', 'Normal': 'Yes'}}"),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Best attribute (greedy)', R`A^{*} = \arg\max_{A \in \text{Attributes}} \text{Gain}(S, A)`, 'At every node, ID3 asks the attribute with the largest information gain on that node\'s examples.'],
  ['Information gain', R`\text{Gain}(S, A) = H(S) - \sum_{v} \frac{|S_v|}{|S|} H(S_v)`, 'Entropy before the split minus the weighted entropy after it.'],
  ['Recursive step', R`\text{ID3}(S, \mathcal{A}) = \big\{\, v \mapsto \text{ID3}(S_v,\ \mathcal{A} \setminus \{A^{*}\}) \,\big\}`, 'One subtree per value; the used attribute is removed.'],
  ['Stopping conditions', R`S \text{ pure} \Rightarrow \text{class};\ \ \mathcal{A} = \varnothing \Rightarrow \text{majority}(S);\ \ S_v = \varnothing \Rightarrow \text{majority}(S)`, 'Pure node, no attributes left, empty branch (majority of the parent).'],
  ['Majority leaf error', R`\text{errors} = \min(n_+, n_-),\quad \text{rate} = \min(p, 1-p) \le \tfrac12`, 'The majority label makes the fewest training mistakes.'],
  ['Depth and complexity', R`\text{depth} \le m,\qquad \text{time} = O(n\,m^2)`, 'n examples, m attributes: one attribute per level, O(mn) work per level.'],
  ['Accuracy', R`\text{accuracy} = \frac{\#\text{correct predictions}}{\#\text{examples}}`, 'Training accuracy on the 14 days; test accuracy on new days.'],
];
const PH_TG = {
  'At every node, ID3 asks the attribute with the largest information gain on that node\'s examples.': `Ovvoru node-layum, andha node examples-la periya information gain irukura attribute-a ID3 kekkum.`,
  'Entropy before the split minus the weighted entropy after it.': `Split-ku munnaadi entropy minus appuram weighted entropy.`,
  'One subtree per value; the used attribute is removed.': `Ovvoru value-kkum oru subtree; use panna attribute remove aagum.`,
  'Pure node, no attributes left, empty branch (majority of the parent).': `Pure node, attributes illa, empty branch (parent majority).`,
  'The majority label makes the fewest training mistakes.': `Majority label dhaan kammi training mistakes pannum.`,
  'n examples, m attributes: one attribute per level, O(mn) work per level.': `n examples, m attributes: ovvoru level-kkum oru attribute, level-ku O(mn) vela.`,
  'Training accuracy on the 14 days; test accuracy on new days.': `14 days-la training accuracy; pudhu days-la test accuracy.`,
};

LESSONS.push({
 num: 13, co: 'CO1', k: 'K3', title: 'The ID3 algorithm',
 sub: 'Build a whole decision tree by recursion, by hand and in Python, and use it to classify new examples',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
