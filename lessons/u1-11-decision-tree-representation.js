/* Topic 11 · Decision tree representation (Unit I · Decision trees · CO1) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text
/* ── data and helpers used by the slides, the Maths lab and the animations ── */
/* Play Tennis (Mitchell, Machine Learning, Table 3.2): 14 days.  [Outlook, Temp, Humidity, Wind, Play] */
const ROWS = [
  ['Sunny', 'Hot', 'High', 'Weak', 'No'], ['Sunny', 'Hot', 'High', 'Strong', 'No'], ['Overcast', 'Hot', 'High', 'Weak', 'Yes'],
  ['Rain', 'Mild', 'High', 'Weak', 'Yes'], ['Rain', 'Cool', 'Normal', 'Weak', 'Yes'], ['Rain', 'Cool', 'Normal', 'Strong', 'No'],
  ['Overcast', 'Cool', 'Normal', 'Strong', 'Yes'], ['Sunny', 'Mild', 'High', 'Weak', 'No'], ['Sunny', 'Cool', 'Normal', 'Weak', 'Yes'],
  ['Rain', 'Mild', 'Normal', 'Weak', 'Yes'], ['Sunny', 'Mild', 'Normal', 'Strong', 'Yes'], ['Overcast', 'Mild', 'High', 'Strong', 'Yes'],
  ['Overcast', 'Hot', 'Normal', 'Weak', 'Yes'], ['Rain', 'Mild', 'High', 'Strong', 'No']];
const ATTRS = ['Outlook', 'Temp', 'Humidity', 'Wind'];
const VALUES = { Outlook: ['Sunny', 'Overcast', 'Rain'], Temp: ['Hot', 'Mild', 'Cool'], Humidity: ['High', 'Normal'], Wind: ['Strong', 'Weak'] };
/* the Play Tennis tree (Mitchell, Fig. 3.1) */
const TREE = { Outlook: { Sunny: { Humidity: { High: 'No', Normal: 'Yes' } }, Overcast: 'Yes', Rain: { Wind: { Strong: 'No', Weak: 'Yes' } } } };
/* boolean functions as trees (keys '0' / '1') */
const BT = {
  AND: { A: { 0: '0', 1: { B: { 0: '0', 1: '1' } } } },
  OR: { A: { 0: { B: { 0: '0', 1: '1' } }, 1: '1' } },
  ANDNOT: { A: { 0: '0', 1: { B: { 0: '1', 1: '0' } } } },
  XOR: { A: { 0: { B: { 0: '0', 1: '1' } }, 1: { B: { 0: '1', 1: '0' } } } },
};
const LOAN = { Job: { No: 'Reject', Yes: { Credit: { Good: 'Approve', Poor: { Income: { High: 'Approve', Low: 'Reject' } } } } } };
const isLeaf = t => t === null || typeof t !== 'object';
const rootOf = t => Object.keys(t)[0];
const kids = t => Object.entries(t[rootOf(t)]);
const nLeaves = t => isLeaf(t) ? 1 : kids(t).reduce((s, [, c]) => s + nLeaves(c), 0);
const nInternal = t => isLeaf(t) ? 0 : 1 + kids(t).reduce((s, [, c]) => s + nInternal(c), 0);
const depthOf = t => isLeaf(t) ? 0 : 1 + Math.max(...kids(t).map(([, c]) => depthOf(c)));
/* every root-to-leaf path: { conds: [[attr, value]], label, p: '/v1/v2' } */
const pathsOf = (t, conds = [], p = '') => isLeaf(t) ? [{ conds, label: String(t), p }] : kids(t).reduce((a, [v, c]) => a.concat(pathsOf(c, conds.concat([[rootOf(t), v]]), p + '/' + v)), []);
/* walk an example down: returns { label (or null), steps: [{ attr, value, p }], stuck } */
const walk = (t, ex) => {
  const steps = []; let p = '';
  while (!isLeaf(t)){
    const a = rootOf(t), v = ex[a];
    steps.push({ attr: a, value: v, p });
    if (v === undefined || v === '?' || !(v in t[a])) return { label: null, steps, stuck: v === undefined || v === '?' ? 'missing' : 'unseen', p };
    t = t[a][v]; p += '/' + v;
  }
  return { label: String(t), steps, p };
};
const support = conds => ROWS.map((r, i) => [r, i]).filter(([r]) => conds.every(([a, v]) => r[ATTRS.indexOf(a)] === v));
const ruleText = (conds, label, cls = 'Play') => `IF ${conds.length ? conds.map(([a, v]) => `${a} = ${v}`).join(' AND ') : 'TRUE'} THEN ${cls} = ${label}`;
const ruleTex = conds => conds.length ? conds.map(([a, v]) => `(\\text{${a}} = \\text{${v}})`).join(' \\wedge ') : '\\text{true}';
const boolTex = conds => conds.length ? conds.map(([a, v]) => v === '1' ? a : `\\lnot ${a}`).join(' \\wedge ') : '1';
/* draw a tree with the usual .tree classes; lit = list of node paths ('' = root, '/Sunny', '/Sunny/High') */
const LIT = 'box-shadow:0 0 0 4px #f5b041;background:#fff4dc;';
const treeHtml = (t, lit = [], path = '', o = {}) => {
  const on = lit.includes(path), dim = o.dim && lit.length && !on ? 'opacity:.42;' : '';
  if (isLeaf(t)){ const s = String(t); const cls = /^(Yes|1|Approve|Paddy)$/.test(s) ? ' yes' : /^(No|0|Reject)$/.test(s) ? ' no' : ''; return `<div class="tnode leaf${cls}" style="${on ? LIT : dim}">${s}${on && o.mark ? ' ' + o.mark : ''}</div>`; }
  const a = rootOf(t);
  return `<div class="tree" style="margin:${path ? 2 : 8}px 0"><div class="tnode" style="${on ? LIT : dim}">${a}?</div><div class="tkids">${kids(t).map(([v, c]) => { const cp = path + '/' + v; return `<div class="tbranch"><span class="elab" style="${lit.includes(cp) ? 'color:#b45309;font-weight:700;border-left-color:#f5b041;' : dim}">${v}</span>${treeHtml(c, lit, cp, o)}</div>`; }).join('')}</div></div>`;
};
const pathNodes = p => { const parts = p.split('/').slice(1), out = ['']; parts.forEach((x, i) => out.push('/' + parts.slice(0, i + 1).join('/'))); return out; };
const TABLE = `<table class="t mini"><tr><th>Day</th><th>Outlook</th><th>Temp</th><th>Humidity</th><th>Wind</th><th>Play?</th></tr>${ROWS.map((r, i) => `<tr><td>D${i + 1}</td>${r.slice(0, 4).map(x => `<td>${x}</td>`).join('')}<td><b style="color:${r[4] === 'Yes' ? 'var(--acc)' : 'var(--red)'}">${r[4]}</b></td></tr>`).join('')}</table>`;
const TT = (f, hi = -1) => `<table class="t mini mat"><tr><th>A</th><th>B</th><th>f</th></tr>${[[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b], i) => `<tr style="${i === hi ? 'background:#fff4dc' : ''}"><td>${a}</td><td>${b}</td><td><b style="color:${f[i] ? 'var(--acc)' : 'var(--red)'}">${f[i]}</b></td></tr>`).join('')}</table>`;
const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3);
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${L2s(maths, tg.maths)}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const TREE_PY = `tree = {"Outlook": {
            "Sunny":    {"Humidity": {"High": "No", "Normal": "Yes"}},
            "Overcast": "Yes",
            "Rain":     {"Wind": {"Strong": "No", "Weak": "Yes"}}}}`;
const CLASSIFY_PY = `def classify(tree, example):
    if not isinstance(tree, dict):     # a leaf: the answer
        return tree
    attr = list(tree)[0]               # the attribute this node tests
    value = example[attr]              # the example's value for it
    subtree = tree[attr][value]        # follow that branch
    return classify(subtree, example)  # repeat from the child`;
const RULES_PY = `def to_rules(tree, conds=()):
    if not isinstance(tree, dict):
        return [(list(conds), tree)]
    attr = list(tree)[0]
    rules = []
    for value, sub in tree[attr].items():
        rules = rules + to_rules(sub, conds + (attr + " = " + value,))
    return rules

def count_leaves(tree):
    if not isinstance(tree, dict):
        return 1
    attr = list(tree)[0]
    return sum(count_leaves(sub) for sub in tree[attr].values())

def depth(tree):
    if not isinstance(tree, dict):
        return 0
    attr = list(tree)[0]
    return 1 + max(depth(sub) for sub in tree[attr].values())`;
const XOR_PY = `xor_tree = {"A": {"0": {"B": {"0": "0", "1": "1"}},
                  "1": {"B": {"0": "1", "1": "0"}}}}`;
const ROWS_PY = `rows = [
    ["Sunny", "Hot", "High", "Weak", "No"], ["Sunny", "Hot", "High", "Strong", "No"],
    ["Overcast", "Hot", "High", "Weak", "Yes"], ["Rain", "Mild", "High", "Weak", "Yes"],
    ["Rain", "Cool", "Normal", "Weak", "Yes"], ["Rain", "Cool", "Normal", "Strong", "No"],
    ["Overcast", "Cool", "Normal", "Strong", "Yes"], ["Sunny", "Mild", "High", "Weak", "No"],
    ["Sunny", "Cool", "Normal", "Weak", "Yes"], ["Rain", "Mild", "Normal", "Weak", "Yes"],
    ["Sunny", "Mild", "Normal", "Strong", "Yes"], ["Overcast", "Mild", "High", "Strong", "Yes"],
    ["Overcast", "Hot", "Normal", "Weak", "Yes"], ["Rain", "Mild", "High", "Strong", "No"],
]
names = ["Outlook", "Temp", "Humidity", "Wind"]`;
/* formula-sheet notes in Thanglish (looked up by the app) */
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, {
  'Each path is an AND of tests; the tree is the OR of the paths that end in Yes.': 'Ovvoru path-um tests-oda AND; tree = Yes-la mudiyura paths-oda OR.',
  'The Play Tennis tree written as one logical formula.': 'Play Tennis tree-a oru logical formula-vaa ezhudhinadhu.',
  'One rule per leaf.': 'Ovvoru leaf-ukkum oru rule.',
  'b = most branches at a node, d = depth (questions on the longest path).': 'b = oru node-la adhigabatcha branches, d = depth (neelamaana path-la questions).',
  'Every split turns one leaf into two: one more leaf, one more internal node.': 'Ovvoru split-um oru leaf-a rendu aakkum: oru leaf, oru internal node adhigam.',
  'n boolean attributes give 2ⁿ truth-table rows, each row 0 or 1.': 'n boolean attributes → 2ⁿ truth-table rows, ovvoru row-um 0 illa 1.',
  'Parity (XOR of n inputs) must test every input on every path.': 'Parity (n inputs XOR) ovvoru path-layum ella input-ayum test pannanum.',
  'A regression tree predicts the mean of the training targets in the leaf.': 'Regression tree leaf-la irukura training targets-oda mean-a predict pannum.',
});

/* ---------- Idea 1: real life first ---------- */
const LOAN_TABLE = `<table class="t mini"><tr><th>Applicant</th><th>Steady job?</th><th>Credit score</th><th>Income</th><th>Questions asked</th><th>Decision</th></tr>
  <tr><td>Arun</td><td>No</td><td>Good</td><td>High</td><td>1</td><td><b style="color:var(--red)">Reject</b></td></tr>
  <tr><td>Priya</td><td>Yes</td><td>Good</td><td>Low</td><td>2</td><td><b style="color:var(--acc)">Approve</b></td></tr>
  <tr><td>Meena</td><td>Yes</td><td>Poor</td><td>High</td><td>3</td><td><b style="color:var(--acc)">Approve</b></td></tr></table>`;
const STORY_EN = `
    <p class="big">A bank in Madurai gets hundreds of two-wheeler loan applications every week. The manager does not do long calculations. She asks <b>a few questions, one after another</b>, and every answer decides the <b>next</b> question:</p>
    ${treeHtml(LOAN)}
    ${LOAN_TABLE}
    <div class="remember"><b>This flow chart of questions is a decision tree.</b> Arun is rejected after only 1 question; Meena needs all 3. Each path is a rule the manager can explain to the customer: "Rejected, because there is no steady job." In this topic you learn how such a tree is <b>drawn, read, written as rules and coded in Python</b>.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🏦 <b>Bank</b>: approve or reject a loan</div><div>🩺 <b>Hospital triage</b>: fever? → breathing difficulty? → emergency ward</div><div>📞 <b>Customer care menu</b>: press 1, then press 3 …</div><div>🎾 <b>Our data</b>: will they play tennis today?</div></div>`;
const STORY_TG = `
    <p class="big">Madurai-la oru bank-ku ovvoru vaaramum nooru-kanakkula two-wheeler loan applications varum. Manager periya calculation edhuvum pannaradhu illa. <b>Konjam questions, onnukku appuram onnu</b> kekkaraanga; ovvoru answer-um <b>adutha</b> question enna nu decide pannum:</p>
    ${treeHtml(LOAN)}
    ${LOAN_TABLE}
    <div class="remember"><b>Indha questions flow chart dhaan decision tree.</b> Arun-ku 1 question-laye Reject; Meena-ku moonu question-um venum. Ovvoru path-um manager customer-ku explain panna mudiyura oru rule: "Steady job illa, adhanaala reject." Indha topic-la andha maadhiri tree-a epdi <b>varaiyaradhu, padikkaradhu, rules-aa ezhudhuradhu, Python-la code panradhu</b> nu kathukkuveenga.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🏦 <b>Bank</b>: loan approve-aa reject-aa</div><div>🩺 <b>Hospital triage</b>: fever? → moochu thinaral? → emergency ward</div><div>📞 <b>Customer care menu</b>: 1 press pannunga, appuram 3 …</div><div>🎾 <b>Namma data</b>: inniku tennis vilaiyaaduvaangalaa?</div></div>`;
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? The bank manager\'s questions', b: STORY_EN, tb: STORY_TG,
  help: { say: 'A decision tree is a set of questions arranged so that each answer leads either to the next question or to the final decision. Different people take different paths, and some people need fewer questions.',
    words: [['Decision tree', L2s('a flow chart of questions; each answer leads to the next question or to a decision', 'questions-oda flow chart; ovvoru answer-um adutha question-ku illa decision-ku kootitu pogum')], ['Path', L2s('the questions and answers from the top to one decision', 'top-la irundhu oru decision varaikkum questions + answers')]],
    steps: [['Meena: first question, steady job?', R`\text{Job} = \text{Yes} \Rightarrow \text{go to the Credit question}`], ['Second question, credit score?', R`\text{Credit} = \text{Poor} \Rightarrow \text{go to the Income question}`], ['Third question, income?', R`\text{Income} = \text{High} \Rightarrow \textbf{Approve}`], ['Arun: the first answer already gives a decision.', R`\text{Job} = \text{No} \Rightarrow \textbf{Reject}\ \ (1 \text{ question})`]],
    answer: 'Meena is approved after 3 questions; Arun is rejected after 1. The tree asks only the questions that are needed.',
    tg: { say: 'Decision tree = questions-a arrange panra murai: ovvoru answer-um adutha question-ku illa final decision-ku kootitu pogum. Ovvoruthar-um vera vera path-la poraanga; silarukku kammi questions podhum.',
      steps: ['Meena: first question, steady job irukka?', 'Rendaavadhu question, credit score?', 'Moonaavadhu question, income?', 'Arun: first answer-laye decision vandhuduchu.'],
      answer: 'Meena 3 questions-ku appuram approve; Arun 1 question-la reject. Tree thevaiyaana questions-a mattum dhaan kekkum.' } },
  check: { q: 'How many questions does the manager ask Priya (job Yes, credit Good, income Low)?', opts: ['1', '2', '3'], ans: 1,
    why: 'Job = Yes leads to the credit question; Credit = Good is already a leaf (Approve). Income is never asked.', hint: 'Follow the tree from the top: which answers lead straight to a decision?',
    tg: { q: 'Priya-kitta (job Yes, credit Good, income Low) manager evlo questions kekkaraanga?', why: 'Job = Yes → credit question; Credit = Good udane leaf (Approve). Income kekkave illa.', hint: 'Mela irundhu tree-a follow pannunga: endha answer neraa decision-ku pogudhu?' } } };

/* ---------- Idea 2: maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`\text{node: test } A`, '{"Outlook": {...}}', 'an internal node is a dictionary with one key: the attribute it tests', 'internal node = oru key irukura dictionary: adhu test panra attribute'],
  ['#6d4bc2', R`\text{branch } A = v`, 'tree[attr][value]', 'a branch is a key of the inner dictionary; its value is the child', 'branch = ulla dictionary-oda key; adhoda value = child'],
  ['#0f766e', R`\text{leaf: class}`, '"Yes"', 'a leaf is a plain string (not a dictionary)', 'leaf = sadharana string (dictionary illa)'],
  ['#c9403a', R`\text{root} \to \text{leaf}`, 'return classify(subtree, example)', 'walking down = the function calls itself on the child (recursion)', 'keezha poradhu = function child-oda thannaiye call pannum (recursion)'],
  ['#d97706', R`(A_1 = v_1) \wedge (A_2 = v_2)`, 'conds + (attr + " = " + value,)', 'a rule collects the tests along one path: AND', 'rule oru path-la irukura tests-a serkkum: AND'],
  ['#d97706', R`\textstyle\bigvee_{\text{paths}}`, 'rules = rules + to_rules(sub, ...)', 'the tree is the list (OR) of all its path rules', 'tree = ella path rules-oda list (OR)'],
  ['#2e44b8', R`L = \textstyle\sum_{\text{children}} L(\text{child})`, 'sum(count_leaves(sub) for sub in ...)', 'leaves of a tree = leaves of all its subtrees added', 'tree leaves = ella subtrees leaves add panna'],
  ['#6d4bc2', R`d = 1 + \max_{\text{children}} d(\text{child})`, '1 + max(depth(sub) for sub in ...)', 'depth = one question here + the deepest child', 'depth = inga oru question + romba deep-aana child'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every part of the tree is one piece of Python', b: `
    <p>${L2s('Before we trace the code, match each part of the tree (and of its formula) with the Python that stores or computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, tree-oda (adhoda formula-voda) ovvoru part-ayum adha store panra / kandupidikura Python-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to code any tree:</b> a node is a dictionary <code>{attribute: {value: child}}</code>, a leaf is a string, and every job on a tree (classify, rules, leaves, depth) is a function that handles the leaf case first and then <b>calls itself</b> on the children.', '<b>Endha tree-vaiyum code panna:</b> node = <code>{attribute: {value: child}}</code> dictionary, leaf = string. Tree mela endha velai-yum (classify, rules, leaves, depth) — modhalla leaf case-a handle panni, appuram children mela <b>thannaiye call</b> pannura function.')}</div>`,
  help: { say: 'The nested dictionary has exactly the shape of the tree: keys are attributes and values, the innermost strings are the leaves. Recursion follows the tree the same way your finger does.',
    words: [['Nested dictionary', L2s('a dictionary whose values can be dictionaries again', 'values-um thirumba dictionary-aa irukka mudiyura dictionary')], ['Recursion', L2s('a function that calls itself on a smaller part of the problem', 'problem-oda chinna part mela thannaiye call pannura function')], ['Base case', L2s('the case that stops the recursion: here, a leaf', 'recursion-a niruthura case: inga leaf')]],
    steps: [['The root node:', R`\texttt{list(tree)[0]} = \text{Outlook}`], ['The Sunny branch:', R`\texttt{tree["Outlook"]["Sunny"]} = \{\text{Humidity}: \ldots\}`], ['A leaf:', R`\texttt{tree["Outlook"]["Overcast"]} = \text{"Yes"}`], ['Leaves by recursion:', R`L = (1 + 1) + 1 + (1 + 1) = 5`], ['Depth by recursion:', R`d = 1 + \max(1, 0, 1) = 2`]],
    answer: 'Node = dictionary, branch = key, leaf = string; classify, rules, leaves and depth are all recursive functions.',
    tg: { say: 'Nested dictionary tree-oda shape-laye irukku: keys = attributes, values; ulla irukura strings = leaves. Unga viral tree-a follow panra maadhiriye recursion-um follow pannum.',
      steps: ['Root node:', 'Sunny branch:', 'Oru leaf:', 'Recursion-aal leaves:', 'Recursion-aal depth:'],
      answer: 'Node = dictionary, branch = key, leaf = string; classify, rules, leaves, depth ellame recursive functions.' } },
  check: { q: 'In the Python tree, how do you know you have reached a leaf?', opts: [['The value is a dictionary', 'Value dictionary-aa irukkum'], ['The value is not a dictionary (a string like "Yes")', 'Value dictionary illa ("Yes" maadhiri string)'], ['The key is "leaf"', 'Key "leaf"-nu irukkum']], ans: 1,
    why: 'Internal nodes are dictionaries; a leaf is stored as a plain string. That is why classify starts with if not isinstance(tree, dict).', hint: 'Look at "Overcast": "Yes" in the dictionary.',
    tg: { q: 'Python tree-la leaf-a reach pannitom nu epdi theriyum?', why: 'Internal nodes dictionaries; leaf sadharana string. Adhanaala dhaan classify if not isinstance(tree, dict)-la start aagudhu.', hint: 'Dictionary-la "Overcast": "Yes"-a paarunga.' } } };

/* ---------- Idea 3: fill in the working, box by box ---------- */
const FILL = [
  { lv: 'b', t: 'Size of the Play Tennis tree', q: 'Count the parts of the Play Tennis tree (Outlook at the root; Sunny → Humidity; Overcast → Yes; Rain → Wind).',
    steps: [{ l: 'Internal nodes (attribute tests):', pre: R`\text{Outlook, Humidity, Wind} \Rightarrow`, ans: 3, hint: 'Count the boxes that ask a question.' },
      { l: 'Leaves (class labels):', pre: R`\text{No, Yes, Yes, No, Yes} \Rightarrow`, ans: 5, hint: 'Count the rounded boxes at the bottom.' },
      { l: 'Total nodes:', pre: R`3 + 5 =`, ans: 8, hint: 'Internal nodes + leaves.' },
      { l: 'Branches (edges):', pre: R`8 - 1 =`, ans: 7, hint: 'Every node except the root has exactly one branch coming into it.' },
      { l: 'Depth (questions on the longest path):', pre: R`\text{Outlook} \to \text{Humidity} \to \text{leaf} \Rightarrow d =`, ans: 2, hint: 'Count the questions, not the boxes, on the longest path.' }],
    answer: '3 internal nodes, 5 leaves, 8 nodes, 7 branches, depth 2 (and 5 rules, one per leaf).',
    tg: { t: 'Play Tennis tree-oda size', q: 'Play Tennis tree-oda parts-a count pannunga (root Outlook; Sunny → Humidity; Overcast → Yes; Rain → Wind).',
      steps: ['Internal nodes (attribute tests):', 'Leaves (class labels):', 'Mottha nodes:', 'Branches (edges):', 'Depth (neelamaana path-la questions):'],
      hints: ['Question kekkura boxes-a count pannunga.', 'Keezha irukura round boxes-a count pannunga.', 'Internal nodes + leaves.', 'Root thavira ovvoru node-kkum ulla vara oru branch irukku.', 'Neelamaana path-la boxes illa, questions-a count pannunga.'],
      answer: '3 internal nodes, 5 leaves, 8 nodes, 7 branches, depth 2 (5 rules, ovvoru leaf-ukkum onnu).' } },
  { lv: 'a', t: 'How many boolean functions?', q: 'Count the boolean functions of n boolean attributes, for n = 3 and then n = 4.',
    steps: [{ l: 'Rows of the truth table for n = 3:', pre: R`2^3 =`, ans: 8, hint: 'Each attribute is 0 or 1: 2 × 2 × 2.' },
      { l: 'Functions for n = 3 (each row 0 or 1):', pre: R`2^{8} =`, ans: 256, hint: '2 choices for each of the 8 rows.' },
      { l: 'Rows for n = 4:', pre: R`2^4 =`, ans: 16, hint: 'One more attribute doubles the rows.' },
      { l: 'Functions for n = 4:', pre: R`2^{16} =`, ans: 65536, hint: '2 × 2 × … (16 times). Also 256² = 65536.' }],
    answer: 'n = 3: 8 rows, 256 functions. n = 4: 16 rows, 65 536 functions.',
    tg: { t: 'Evlo boolean functions?', q: 'n boolean attributes-ku evlo boolean functions? n = 3, appuram n = 4-ku count pannunga.',
      steps: ['n = 3-ku truth table rows:', 'n = 3-ku functions (ovvoru row-um 0 illa 1):', 'n = 4-ku rows:', 'n = 4-ku functions:'],
      hints: ['Ovvoru attribute-um 0 illa 1: 2 × 2 × 2.', '8 rows-la ovvonnukkum 2 choice.', 'Innoru attribute rows-a double pannum.', '2 × 2 × … (16 thadava). 256² = 65536-um kooda.'],
      answer: 'n = 3: 8 rows, 256 functions. n = 4: 16 rows, 65 536 functions.' } },
  { lv: 'a', t: 'Tree for 3-input parity', q: 'f(A, B, C) = A ⊕ B ⊕ C is 1 when an odd number of inputs are 1. Find the size of its smallest decision tree.',
    steps: [{ l: 'Rows of the truth table:', pre: R`2^3 =`, ans: 8, hint: '3 boolean inputs.' },
      { l: 'Rows with output 1 (odd number of 1s):', pre: R`001, 010, 100, 111 \Rightarrow`, ans: 4, hint: 'Count the rows with one or three 1s.' },
      { l: 'Leaves (every path must test all 3 inputs):', pre: R`2^3 =`, ans: 8, hint: 'Changing any one input flips the answer, so no path can stop early.' },
      { l: 'Internal nodes (full binary tree):', pre: R`8 - 1 =`, ans: 7, hint: 'Internal = leaves − 1 for a full binary tree.' },
      { l: 'Depth:', pre: R`d =`, ans: 3, hint: 'A, then B, then C on every path.' }],
    answer: '8 rows, 4 of them 1; the tree needs 8 leaves, 7 internal nodes, depth 3: parity is the worst case for trees.',
    tg: { t: '3-input parity-ku tree', q: 'f(A, B, C) = A ⊕ B ⊕ C: odd ennikkai inputs 1-aa irundha 1. Adhoda chinna decision tree size kandupidinga.',
      steps: ['Truth table rows:', 'Output 1 varra rows (odd ennikkai 1s):', 'Leaves (ovvoru path-um 3 inputs-ayum test pannanum):', 'Internal nodes (full binary tree):', 'Depth:'],
      hints: ['3 boolean inputs.', 'Oru 1 illa moonu 1 irukura rows-a count pannunga.', 'Endha oru input maarinaalum answer maarum, so endha path-um seekiram nikka mudiyaadhu.', 'Full binary tree-ku internal = leaves − 1.', 'Ovvoru path-layum A, appuram B, appuram C.'],
      answer: '8 rows, adhula 4 = 1; tree-ku 8 leaves, 7 internal nodes, depth 3: trees-ku parity dhaan worst case.' } },
];

/* ---------- Idea 4: mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /\.keys\(\)\s*\[/, en: '<code>tree.keys()[0]</code> does not work in Python 3 (dict_keys cannot be indexed). Use <code>list(tree)[0]</code> to get the attribute of the node.', tg: '<code>tree.keys()[0]</code> Python 3-la work aagaadhu (dict_keys-a index panna mudiyaadhu). Node-oda attribute-ku <code>list(tree)[0]</code> use pannunga.' },
  { code: /^\s+classify\s*\(/m, en: 'You call <code>classify(...)</code> but do not <b>return</b> its answer, so the function gives <code>None</code>. Write <code>return classify(subtree, example)</code>.', tg: '<code>classify(...)</code>-a call pannreenga, aana adhoda answer-a <b>return</b> pannala, so function <code>None</code> kudukkum. <code>return classify(subtree, example)</code> nu ezhudhunga.' },
  { err: /KeyError/, en: '<b>KeyError</b>: the example has a value with no branch (for example "Foggy"), or the attribute name is spelt differently ("outlook" vs "Outlook"). Check the spelling, or use <code>.get(value)</code> and return "Unknown" when it is missing.', tg: '<b>KeyError</b>: example-la branch illaadha value irukku ("Foggy" maadhiri), illa attribute name spelling vera ("outlook" vs "Outlook"). Spelling check pannunga, illa <code>.get(value)</code> use panni illaatti "Unknown" return pannunga.' },
  { err: /string indices must be integers|object is not subscriptable/, en: 'You used a <b>leaf</b> (a string like "Yes") as if it were a dictionary. Check <code>if not isinstance(tree, dict): return tree</code> <b>before</b> looking inside the node.', tg: 'Oru <b>leaf</b>-a ("Yes" maadhiri string) dictionary maadhiri use pannirukeenga. Node-kulla paakkuradhukku <b>munnaadi</b> <code>if not isinstance(tree, dict): return tree</code> check pannunga.' },
  { err: /RecursionError/, en: '<b>RecursionError</b>: the function calls itself with the <b>same</b> tree again and again. Pass the <b>child</b> (<code>subtree</code>), not <code>tree</code>, in the recursive call.', tg: '<b>RecursionError</b>: function <b>adhe</b> tree-oda thirumba thirumba call pannudhu. Recursive call-la <code>tree</code> illa, <b>child</b> (<code>subtree</code>) anuppunga.' },
  { code: /return\s+"\?"/, en: 'The function still returns <code>"?"</code>: fill in the steps marked by the comments.', tg: 'Function innum <code>"?"</code> dhaan return pannudhu: comments-la sonna steps-a fill pannunga.' },
  { code: /def depth/, no: /1\s*\+\s*max|max\s*\([^)]*\)\s*\+\s*1/, en: 'Depth must add <b>1</b> for the question at this node: <code>return 1 + max(depth(sub) for sub in ...)</code>. Without the +1 every tree gets depth 0.', tg: 'Inga irukura question-ku depth-la <b>1</b> add pannanum: <code>return 1 + max(depth(sub) for sub in ...)</code>. +1 illaama ella tree-kkum depth 0 varum.' },
];

/* ---------- Idea 5: the project ---------- */
const PROJECT_HEAD = `${TREE_PY}

${ROWS_PY}

${RULES_PY}
`;
const PROJECT_TAIL = `
def accuracy(tree, rows):
    # fraction of rows whose prediction equals the last column
    correct = 0
    for r in rows:
        example = dict(zip(names, r[:4]))
        if classify(tree, example) == r[4]:
            correct = correct + 1
    return correct / len(rows)

print("Leaves:", count_leaves(tree))
print("Depth:", depth(tree))
for conds, label in to_rules(tree):
    print("IF", " AND ".join(conds), "THEN Play =", label)
print(f"Training accuracy: {accuracy(tree, rows) * 100:.0f}%")
foggy = {"Outlook": "Foggy", "Temp": "Mild", "Humidity": "High", "Wind": "Weak"}
print("Foggy day ->", classify(tree, foggy))`;
const PROJECT = { label: 'Project', title: 'A safe decision-tree toolkit',
  story: 'A real system must not crash when a new day has a value the tree has never seen (Outlook = "Foggy"), or when a value is missing. Your toolkit classifies safely, measures its accuracy on the 14 training days, and prints the tree as rules. <code>to_rules</code>, <code>count_leaves</code> and <code>depth</code> are already written (you wrote them in the earlier tasks).',
  task: 'Complete <code>classify(tree, example)</code> so it returns the leaf, but returns <code>"Unknown"</code> when the example\'s value has no branch or the attribute is missing. The program then prints the size, the 5 rules, the training accuracy (100%) and the answer for the foggy day. The checks also call your function on other trees and days.',
  starter: `${PROJECT_HEAD}
def classify(tree, example):
    # 1. a leaf (not a dict): return it
    # 2. attr = the attribute of this node; value = example.get(attr)
    # 3. if value is not one of the branches: return "Unknown"
    # 4. otherwise call classify on the child and return its answer
    return "?"
${PROJECT_TAIL}`,
  sol: `${PROJECT_HEAD}
def classify(tree, example):
    if not isinstance(tree, dict):
        return tree
    attr = list(tree)[0]
    value = example.get(attr)
    if value not in tree[attr]:
        return "Unknown"
    return classify(tree[attr][value], example)
${PROJECT_TAIL}`,
  input: '',
  tests: [['training accuracy is 100%', /Training accuracy:\s*100%/],
    ['the foggy day gives Unknown', /Foggy day -> Unknown/],
    ['classify works on a Rain + Weak day', "classify(tree, {'Outlook': 'Rain', 'Temp': 'Cool', 'Humidity': 'High', 'Wind': 'Weak'}) == 'Yes'"],
    ['a missing attribute gives Unknown', "classify(tree, {'Outlook': 'Sunny', 'Temp': 'Hot'}) == 'Unknown'"],
    ['works on another tree (XOR)', "classify({'A': {'0': {'B': {'0': '0', '1': '1'}}, '1': {'B': {'0': '1', '1': '0'}}}}, {'A': '1', 'B': '0'}) == '1'"],
    ['accuracy on 3 rows with one wrong label is 2/3', "abs(accuracy(tree, rows[:2] + [['Sunny', 'Hot', 'High', 'Weak', 'Yes']]) - 2/3) < 1e-9"]],
  hint: 'if not isinstance(tree, dict): return tree · attr = list(tree)[0] · value = example.get(attr) · if value not in tree[attr]: return "Unknown" · return classify(tree[attr][value], example)',
  tg: { story: 'Real system-la, tree paakkaadha value (Outlook = "Foggy") vandhaalum, illa value missing-aa irundhaalum crash aaga koodaadhu. Unga toolkit safe-aa classify pannum, 14 training days-la accuracy measure pannum, tree-a rules-aa print pannum. <code>to_rules</code>, <code>count_leaves</code>, <code>depth</code> already ezhudhirukku (munnaadi tasks-la neenga ezhudhuneenga).',
    task: '<code>classify(tree, example)</code>-a complete pannunga: leaf-a return pannanum, aana example value-ku branch illa-na illa attribute missing-na <code>"Unknown"</code> return pannanum. Appuram program size, 5 rules, training accuracy (100%), foggy day answer print pannum. Checks vera trees, vera days-la-yum unga function-a call pannum.',
    plan: '(1) leaf-aa? → return. (2) attr = list(tree)[0], value = example.get(attr). (3) value branches-la illa-na → "Unknown". (4) illaatti child mela classify call panni adhoda answer-a return.',
    hint: 'if not isinstance(tree, dict): return tree · attr = list(tree)[0] · value = example.get(attr) · if value not in tree[attr]: return "Unknown" · return classify(tree[attr][value], example)' } };

const SPLIT_TABLE = `<table class="t mini"><tr><th>Leaf (path)</th><th>Training days that reach it</th><th>Their labels</th></tr>
  <tr><td>Sunny → High</td><td>D1, D2, D8</td><td>No, No, No</td></tr><tr><td>Sunny → Normal</td><td>D9, D11</td><td>Yes, Yes</td></tr>
  <tr><td>Overcast</td><td>D3, D7, D12, D13</td><td>Yes × 4</td></tr><tr><td>Rain → Strong</td><td>D6, D14</td><td>No, No</td></tr>
  <tr><td>Rain → Weak</td><td>D4, D5, D10</td><td>Yes × 3</td></tr></table>`;
const NEWDAYS = `<table class="t"><tr><th>Day</th><th>Outlook</th><th>Temp</th><th>Humidity</th><th>Wind</th><th>Path</th><th>Questions</th><th>Play?</th></tr>
  <tr><td>D15</td><td>Sunny</td><td>Hot</td><td>High</td><td>Strong</td><td>Outlook → Humidity</td><td>2</td><td><b style="color:var(--red)">No</b></td></tr>
  <tr><td>D16</td><td>Overcast</td><td>Cool</td><td>High</td><td>Strong</td><td>Outlook</td><td>1</td><td><b style="color:var(--acc)">Yes</b></td></tr>
  <tr><td>D17</td><td>Rain</td><td>Mild</td><td>Normal</td><td>Weak</td><td>Outlook → Wind</td><td>2</td><td><b style="color:var(--acc)">Yes</b></td></tr>
  <tr><td>D18</td><td>Sunny</td><td>Cool</td><td>Normal</td><td>Strong</td><td>Outlook → Humidity</td><td>2</td><td><b style="color:var(--acc)">Yes</b></td></tr></table>`;
const RULES_TABLE = `<table class="t"><tr><th>#</th><th>Path</th><th>Rule</th></tr>${pathsOf(TREE).map((p, i) => `<tr><td>R${i + 1}</td><td>${p.conds.map(c => c[1]).join(' → ')}</td><td><code>${ruleText(p.conds, p.label)}</code></td></tr>`).join('')}</table>`;
const PY_FORMULA = R`\text{Play} = \text{Yes} \iff (\text{Outlook} = \text{Sunny} \wedge \text{Humidity} = \text{Normal}) \vee (\text{Outlook} = \text{Overcast}) \vee (\text{Outlook} = \text{Rain} \wedge \text{Wind} = \text{Weak})`;
const SIZE_TABLE = `<table class="t"><tr><th>Tree</th><th>Depth d</th><th>Internal nodes</th><th>Leaves L</th><th>Rules</th></tr>
  <tr><td>Play Tennis (Mitchell)</td><td>2</td><td>3</td><td>5</td><td>5</td></tr>
  <tr><td>A ∧ B</td><td>2</td><td>2</td><td>3</td><td>3</td></tr>
  <tr><td>A ⊕ B (XOR)</td><td>2</td><td>3</td><td>4</td><td>4</td></tr>
  <tr><td>A ⊕ B ⊕ C (parity)</td><td>3</td><td>7</td><td>8</td><td>8</td></tr>
  <tr><td>Loan tree (story)</td><td>3</td><td>3</td><td>4</td><td>4</td></tr></table>`;
const COUNT_TABLE = `<table class="t"><tr><th>n attributes</th><th>Rows 2ⁿ</th><th>Boolean functions 2<sup>2ⁿ</sup></th></tr>
  <tr><td>1</td><td>2</td><td>4</td></tr><tr><td>2</td><td>4</td><td>16</td></tr><tr><td>3</td><td>8</td><td>256</td></tr>
  <tr><td>4</td><td>16</td><td>65 536</td></tr><tr><td>5</td><td>32</td><td>4 294 967 296</td></tr><tr><td>6</td><td>64</td><td>≈ 1.84 × 10¹⁹</td></tr></table>`;

LESSONS.push({
 num: 11, co: 'CO1', k: 'K2', title: 'Decision tree representation', sub: 'Read, draw and code a decision tree: classify by walking root to leaf, write it as rules and logic, and count its size',

 formulas: [
  ['Tree = disjunction of conjunctions', R`\text{class} = c \iff \bigvee_{\text{paths} \to c}\ \bigwedge_{\text{tests on path}} (A_i = v_i)`, 'Each path is an AND of tests; the tree is the OR of the paths that end in Yes.'],
  ['Play Tennis tree', PY_FORMULA, 'The Play Tennis tree written as one logical formula.'],
  ['Rules', R`\#\text{rules} = \#\text{leaves} = L`, 'One rule per leaf.'],
  ['Leaves bound', R`L \le b^{\,d}`, 'b = most branches at a node, d = depth (questions on the longest path).'],
  ['Full binary tree', R`\#\text{internal} = L - 1,\qquad \#\text{nodes} = 2L - 1`, 'Every split turns one leaf into two: one more leaf, one more internal node.'],
  ['Boolean functions', R`\#\{f : \{0,1\}^n \to \{0,1\}\} = 2^{2^n}`, 'n boolean attributes give 2ⁿ truth-table rows, each row 0 or 1.'],
  ['Parity tree', R`L = 2^n,\quad \#\text{internal} = 2^n - 1`, 'Parity (XOR of n inputs) must test every input on every path.'],
  ['Regression leaf', R`\hat y_{\text{leaf}} = \frac{1}{m}\sum_{j=1}^{m} y_j`, 'A regression tree predicts the mean of the training targets in the leaf.'],
 ],

 slides: [
  STORY_SLIDE,

  { k: 'The problem', t: 'The Play Tennis data and its tree', b: `
    <p class="big">A club recorded the weather on 14 days and whether they played tennis. Someone has already drawn a <b>decision tree</b> for this data (Mitchell, Fig. 3.1). How do we read it, and what can it represent?</p>
    <div class="cols" style="display:grid;grid-template-columns:1fr 1fr;gap:14px"><div style="max-height:260px;overflow:auto">${TABLE}</div><div>${treeHtml(TREE)}</div></div>
    <p style="margin:12px 0 4px"><b>Words we use in this topic</b> (each one is explained again before we use it):</p>
    <div class="glossary">
      <div><b>Attribute</b>A column we can ask about: Outlook, Temp, Humidity, Wind.</div>
      <div><b>Value</b>One possible answer of an attribute: Sunny, Overcast, Rain.</div>
      <div><b>Class (label)</b>What we predict: Play = Yes or No.</div>
      <div><b>Root</b>The first question at the top (Outlook).</div>
      <div><b>Internal node</b>A box that tests an attribute (Outlook, Humidity, Wind).</div>
      <div><b>Branch</b>A line for one value of the tested attribute (Sunny, High …).</div>
      <div><b>Leaf</b>An end box that gives the class (Yes / No).</div>
      <div><b>Path</b>The route from the root to one leaf.</div>
      <div><b>Rule</b>A path written as IF … AND … THEN class.</div>
      <div><b>Depth</b>The number of questions on the longest path (2 here).</div>
    </div>
    <div class="remember"><b>In this topic</b> the tree is given. We learn to <b>read</b> it (classify), <b>rewrite</b> it (rules, logic), <b>measure</b> it (depth, leaves) and <b>code</b> it. <b>Next topic:</b> how to choose the questions (entropy and information gain).</div>`,
    tb: `
    <p class="big">Oru club 14 days-oda weather-um, tennis vilaiyaadunaangala nu record pannirukku. Indha data-ku already oru <b>decision tree</b> varainjirukkaanga (Mitchell, Fig. 3.1). Adha epdi padikkaradhu, adhu enna-ellam represent pannum?</p>
    <div class="cols" style="display:grid;grid-template-columns:1fr 1fr;gap:14px"><div style="max-height:260px;overflow:auto">${TABLE}</div><div>${treeHtml(TREE)}</div></div>
    <p style="margin:12px 0 4px"><b>Indha topic-la use panra words</b> (use panradhukku munnaadi ovvonnaiyum thirumba explain pannuvom):</p>
    <div class="glossary">
      <div><b>Attribute</b>Naama kekka mudiyura column: Outlook, Temp, Humidity, Wind.</div>
      <div><b>Value</b>Oru attribute-oda oru possible answer: Sunny, Overcast, Rain.</div>
      <div><b>Class (label)</b>Naama predict panradhu: Play = Yes illa No.</div>
      <div><b>Root</b>Top-la irukura first question (Outlook).</div>
      <div><b>Internal node</b>Oru attribute-a test panra box (Outlook, Humidity, Wind).</div>
      <div><b>Branch</b>Test panra attribute-oda oru value-ku oru line (Sunny, High …).</div>
      <div><b>Leaf</b>Class-a solra kadaisi box (Yes / No).</div>
      <div><b>Path</b>Root-la irundhu oru leaf varaikkum pora vazhi.</div>
      <div><b>Rule</b>Path-a IF … AND … THEN class-aa ezhudhinadhu.</div>
      <div><b>Depth</b>Neelamaana path-la evlo questions (inga 2).</div>
    </div>
    <div class="remember"><b>Indha topic-la</b> tree kuduthirukku. Adha <b>padikka</b> (classify), <b>maathi ezhudha</b> (rules, logic), <b>alakka</b> (depth, leaves), <b>code panna</b> kathukkurom. <b>Adutha topic:</b> questions-a epdi choose panradhu (entropy, information gain).</div>`,
    help: { say: 'The table is the training data; the tree is a compact summary of it. Every box of the tree either asks about one attribute or gives the answer.',
      words: [['Attribute', L2s('a column we can ask about', 'kekka mudiyura column')], ['Value', L2s('one possible answer of an attribute', 'attribute-oda oru answer')], ['Class', L2s('the answer we predict (Yes / No)', 'naama predict panra answer (Yes / No)')], ['Leaf', L2s('an end box that gives the class', 'class solra kadaisi box')]],
      steps: [['Count the days and the classes.', R`14 \text{ days: } 9 \text{ Yes},\ 5 \text{ No}`], ['Count the questions in the tree.', R`\text{Outlook, Humidity, Wind} = 3 \text{ internal nodes}`], ['Count the answers at the bottom.', R`5 \text{ leaves}`], ['Which attribute is not used?', R`\text{Temp is never asked}`]],
      answer: '14 days (9 Yes, 5 No); the tree has 3 internal nodes, 5 leaves, depth 2, and does not use Temp.',
      eg: 'D9 (Sunny, Cool, Normal, Weak) goes Outlook → Sunny → Humidity → Normal → Yes, which matches its label Yes.',
      tg: { say: 'Table = training data; tree = adhoda chinna summary. Tree-la ovvoru box-um oru attribute pathi kekkum, illa answer sollum.',
        steps: ['Days, classes-a count pannunga.', 'Tree-la questions-a count pannunga.', 'Keezha irukura answers-a count pannunga.', 'Endha attribute use aagala?'],
        answer: '14 days (9 Yes, 5 No); tree-la 3 internal nodes, 5 leaves, depth 2; Temp use aagala.',
        eg: 'D9 (Sunny, Cool, Normal, Weak): Outlook → Sunny → Humidity → Normal → Yes; adhoda label-um Yes dhaan.' } } },

  { k: 'New word', t: 'Decision tree: nodes, branches and leaves', b: `
    ${wordBox('Decision tree', 'A flow chart of questions. Start at the top, answer the question, follow the line for your answer, and repeat until you reach an answer box.', `A tree whose <b>internal nodes</b> test an attribute ${T('A')}, whose <b>branches</b> are the values ${T(R`v \in \text{Values}(A)`)}, and whose <b>leaves</b> hold a class ${T('c')}.`, 'A classifier that is easy to read: it predicts by asking at most d questions, and every prediction comes with a reason (its path).', { plain: 'Questions-oda flow chart. Top-la start panni, question-ku answer panni, unga answer-oda line-a follow panni, answer box varra varaikkum repeat pannunga.', maths: `<b>Internal nodes</b> oru attribute ${T('A')}-a test pannum, <b>branches</b> = adhoda values ${T(R`v \in \text{Values}(A)`)}, <b>leaves</b>-la oru class ${T('c')}.`, ml: 'Padikka easy-aana classifier: adhigabatcham d questions kettu predict pannum; ovvoru prediction-ukkum oru reason (adhoda path) irukku.' })}
    <table class="t"><tr><th>Part</th><th>What it does</th><th>In the Play Tennis tree</th></tr>
      <tr><td><b>Root</b></td><td>the first test</td><td>Outlook?</td></tr>
      <tr><td><b>Internal node</b></td><td>tests one attribute</td><td>Outlook?, Humidity?, Wind?</td></tr>
      <tr><td><b>Branch</b></td><td>one value of that attribute</td><td>Sunny, Overcast, Rain, High, Normal, Strong, Weak</td></tr>
      <tr><td><b>Leaf</b></td><td>gives the class</td><td>Yes / No (5 leaves)</td></tr></table>`,
    tb: `
    ${wordBox('Decision tree', 'A flow chart of questions. Start at the top, answer the question, follow the line for your answer, and repeat until you reach an answer box.', `A tree whose <b>internal nodes</b> test an attribute ${T('A')}, whose <b>branches</b> are the values ${T(R`v \in \text{Values}(A)`)}, and whose <b>leaves</b> hold a class ${T('c')}.`, 'A classifier that is easy to read: it predicts by asking at most d questions, and every prediction comes with a reason (its path).', { plain: 'Questions-oda flow chart. Top-la start panni, question-ku answer panni, unga answer-oda line-a follow panni, answer box varra varaikkum repeat pannunga.', maths: `<b>Internal nodes</b> oru attribute ${T('A')}-a test pannum, <b>branches</b> = adhoda values ${T(R`v \in \text{Values}(A)`)}, <b>leaves</b>-la oru class ${T('c')}.`, ml: 'Padikka easy-aana classifier: adhigabatcham d questions kettu predict pannum; ovvoru prediction-ukkum oru reason (adhoda path) irukku.' })}
    <table class="t"><tr><th>Part</th><th>Enna pannum</th><th>Play Tennis tree-la</th></tr>
      <tr><td><b>Root</b></td><td>first test</td><td>Outlook?</td></tr>
      <tr><td><b>Internal node</b></td><td>oru attribute-a test pannum</td><td>Outlook?, Humidity?, Wind?</td></tr>
      <tr><td><b>Branch</b></td><td>andha attribute-oda oru value</td><td>Sunny, Overcast, Rain, High, Normal, Strong, Weak</td></tr>
      <tr><td><b>Leaf</b></td><td>class-a sollum</td><td>Yes / No (5 leaves)</td></tr></table>`,
    help: { say: 'Three kinds of parts: boxes that ask (internal nodes), lines that carry one answer (branches) and boxes that decide (leaves). The root is just the first internal node.',
      words: [['Internal node', L2s('a test on one attribute', 'oru attribute mela test')], ['Branch', L2s('one outcome (value) of the test', 'test-oda oru outcome (value)')], ['Leaf', L2s('the class given to every example that arrives there', 'anga varra ella example-kkum kudukkura class')]],
      symbols: [[T('A'), L2s('an attribute tested at a node', 'node-la test panra attribute'), 'Outlook'], [T(R`\text{Values}(A)`), L2s('the set of values of A', 'A-oda values set'), '{Sunny, Overcast, Rain}'], [T('c'), L2s('a class label at a leaf', 'leaf-la irukura class'), 'Yes']],
      steps: [['Root: the first attribute tested.', R`\text{Outlook}`], ['Branches out of the root = values of Outlook.', R`|\text{Values(Outlook)}| = 3`], ['Other internal nodes.', R`\text{Humidity (under Sunny)},\ \text{Wind (under Rain)}`], ['Leaves.', R`\text{No, Yes, Yes, No, Yes} \Rightarrow 5`]],
      answer: 'Root Outlook, 3 internal nodes, 7 branches, 5 leaves.',
      tg: { say: 'Moonu vagai parts: kekkura boxes (internal nodes), oru answer-a kondu pora lines (branches), decide panra boxes (leaves). Root = first internal node, avlo dhaan.',
        steps: ['Root: first test panra attribute.', 'Root-la irundhu varra branches = Outlook values.', 'Matha internal nodes.', 'Leaves.'],
        answer: 'Root Outlook, 3 internal nodes, 7 branches, 5 leaves.' } },
    check: { q: 'In the Play Tennis tree, what is "Humidity?"', opts: [['The root', 'Root'], ['An internal node', 'Oru internal node'], ['A leaf', 'Oru leaf']], ans: 1,
      why: 'Humidity tests an attribute and is not at the top, so it is an internal node (not the root). Leaves give Yes or No.', hint: 'Does it ask a question or give an answer? Is it at the top?',
      tg: { q: 'Play Tennis tree-la "Humidity?" enna?', why: 'Humidity oru attribute-a test pannudhu, top-la illa, so adhu internal node (root illa). Leaves Yes / No dhaan sollum.', hint: 'Adhu question kekkudhaa, answer solludhaa? Top-la irukkaa?' } } },

  { k: 'New word', t: 'Classify: walk from the root to a leaf', b: `
    ${wordBox('Classify (sort an example down the tree)', 'Give a new example to the tree. At each box, look at the example\'s value for that attribute and take that branch. The leaf you land on is the prediction.', `Start at the root. At a node testing ${T('A')}, follow the branch ${T(R`A = x_A`)}. Stop at a leaf ${T('c')}: ${T(R`\hat y = c`)}.`, 'This is how a trained tree predicts. It costs at most d questions, so it is very fast, even for millions of examples.', { plain: 'Pudhu example-a tree-kitta kudunga. Ovvoru box-layum andha attribute-ku example-oda value enna nu paathu, andha branch-la ponga. Endha leaf-la nikkareengalo adhu dhaan prediction.', ml: 'Train aana tree ippadi dhaan predict pannum. Adhigabatcham d questions dhaan, so romba fast — millions of examples-kkum.' })}
    <p class="stepinfo" style="margin:4px 0 8px">${L2s('Choose a day, then press <b>Play</b> or <b>Next step</b>. <b>Picture:</b> the lit box is the node being tested; the lit line is the branch taken. <b>Working:</b> one line per step. <b>Values:</b> each value, and where it comes from.', 'Oru day choose panni <b>Play</b> illa <b>Next step</b> press pannunga. <b>Picture:</b> light aana box = ippo test aagura node; light aana line = edutha branch. <b>Working:</b> ovvoru step-ukkum oru line. <b>Values:</b> ovvoru value-um, adhu enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="walk"></div>`,
    help: { say: 'To classify, you never look at all the attributes at once. You answer only the question at the current node, follow that branch, and repeat until a leaf.',
      words: [['Classify', L2s('give an example its class by walking the tree', 'tree-la nadandhu example-ku class kudukkuradhu')], ['Instance / example', L2s('one row: a value for every attribute', 'oru row: ovvoru attribute-kkum oru value')]],
      symbols: [[T(R`x_A`), L2s('the example\'s value for attribute A', 'attribute A-ku example-oda value'), R`x_{\text{Outlook}} = \text{Sunny}`], [T(R`\hat y`), L2s('the predicted class', 'predict panna class'), 'No']],
      steps: [['New day D15: Sunny, Hot, High, Strong. Root asks Outlook.', R`x_{\text{Outlook}} = \text{Sunny} \Rightarrow \text{Sunny branch}`], ['The Sunny branch leads to Humidity.', R`x_{\text{Humidity}} = \text{High} \Rightarrow \text{High branch}`], ['The High branch is a leaf.', R`\hat y = \text{No}`], ['Temp and Wind were never looked at.', R`2 \text{ questions} \le d = 2`]],
      answer: 'D15 = (Sunny, Hot, High, Strong) is classified No after 2 questions (Mitchell\'s example).',
      tg: { say: 'Classify panna ella attributes-ayum orey nerathula paakka vendaam. Ippo irukura node-oda question-ku mattum answer panni, andha branch-la poi, leaf varra varaikkum repeat pannunga.',
        steps: ['Pudhu day D15: Sunny, Hot, High, Strong. Root Outlook kekkudhu.', 'Sunny branch Humidity-ku kootitu pogudhu.', 'High branch oru leaf.', 'Temp, Wind-a paakkave illa.'],
        answer: 'D15 = (Sunny, Hot, High, Strong) 2 questions-ku appuram No (Mitchell example).' } },
    check: { q: 'What does the Play Tennis tree predict for (Rain, Hot, High, Strong)?', opts: ['Yes', 'No', ['It cannot decide', 'Decide panna mudiyaadhu']], ans: 1,
      why: 'Outlook = Rain → Wind; Wind = Strong → leaf No. Temp and Humidity are not asked on this path.', hint: 'Outlook first. Which node is under the Rain branch?',
      tg: { q: '(Rain, Hot, High, Strong)-ku Play Tennis tree enna predict pannum?', why: 'Outlook = Rain → Wind; Wind = Strong → leaf No. Indha path-la Temp, Humidity kekkala.', hint: 'Modhalla Outlook. Rain branch-ku keezha endha node?' } } },

  { k: 'Worked example', t: 'Classify four new days by hand', b: `
    <p class="big">Walk each new day down the tree. Write the path, count the questions, read the leaf.</p>
    ${NEWDAYS}
    <p>${L2s('The tree also gets every one of the 14 training days right. Each leaf collects the training days that follow its path:', 'Tree 14 training days-ayum correct-aa classify pannum. Ovvoru leaf-um adhoda path-a follow panra training days-a serkkum:')}</p>
    ${SPLIT_TABLE}
    <div class="remember">${L2s('<b>Notice:</b> Temp is never asked. A tree uses only the attributes it needs, and different examples can take paths of different lengths (1 or 2 questions here).', '<b>Gavaninga:</b> Temp-a kekkave illa. Tree thevaiyaana attributes-a mattum use pannum; vera vera examples vera vera neelam paths-la pogalaam (inga 1 illa 2 questions).')}</div>`,
    help: { say: 'For each day: start at Outlook, follow its value, answer the next question if there is one, and stop at the leaf.',
      steps: [['D15: Sunny → Humidity = High.', R`\hat y = \text{No}`], ['D16: Overcast is already a leaf.', R`\hat y = \text{Yes}\ \ (1 \text{ question})`], ['D17: Rain → Wind = Weak.', R`\hat y = \text{Yes}`], ['D18: Sunny → Humidity = Normal.', R`\hat y = \text{Yes}`], ['Training accuracy: every training day reaches a leaf with its own label.', R`\tfrac{14}{14} = 100\%`]],
      answer: 'D15 No, D16 Yes, D17 Yes, D18 Yes; the tree fits all 14 training days.',
      tg: { say: 'Ovvoru day-kkum: Outlook-la start, adhoda value-va follow, adutha question irundha answer, leaf-la nillunga.',
        steps: ['D15: Sunny → Humidity = High.', 'D16: Overcast udane leaf.', 'D17: Rain → Wind = Weak.', 'D18: Sunny → Humidity = Normal.', 'Training accuracy: ovvoru training day-um adhoda label irukura leaf-ku pogudhu.'],
        answer: 'D15 No, D16 Yes, D17 Yes, D18 Yes; tree 14 training days-kkum fit aagudhu.' } },
    check: { q: 'Which attribute is never tested by the Play Tennis tree?', opts: ['Humidity', 'Temp', 'Wind'], ans: 1,
      why: 'The tree tests Outlook, Humidity (under Sunny) and Wind (under Rain). Temp does not appear anywhere, so its value never changes the answer.', hint: 'List the boxes that ask a question.',
      tg: { q: 'Play Tennis tree endha attribute-a test pannave illa?', why: 'Tree Outlook, Humidity (Sunny keezha), Wind (Rain keezha) test pannum. Temp enga-yum illa, so adhoda value answer-a maathaadhu.', hint: 'Question kekkura boxes-a list pannunga.' } } },

  { k: 'New word', t: 'Rule: one path = one IF-THEN rule', b: `
    ${wordBox('Rule (a conjunction of tests)', 'Read one path from the root to a leaf aloud: "IF Outlook is Sunny AND Humidity is High THEN No." That sentence is a rule.', `A path gives ${T(R`(A_1 = v_1) \wedge (A_2 = v_2) \wedge \cdots \Rightarrow c`)}. ${T(R`\wedge`)} means AND: every test must be true.`, 'Rules make a model explainable: a bank must tell a customer why a loan was refused. Rule learners (Topic 17) and C4.5 rule post-pruning start from these rules.', { plain: 'Root-la irundhu oru leaf varaikkum oru path-a sathama padinga: "IF Outlook Sunny AND Humidity High THEN No." Andha sentence dhaan rule.', ml: 'Rules model-a explain panna vaikkum: loan yen reject aachu nu bank customer-kitta sollanum. Rule learners (Topic 17), C4.5 rule post-pruning indha rules-la irundhu dhaan start aagum.' })}
    <p class="stepinfo" style="margin:4px 0 8px">${L2s('Press <b>Play</b>: each path lights up in turn and becomes one rule on the left; at the end the Yes rules are joined with OR into one formula.', '<b>Play</b> press pannunga: ovvoru path-um light aagi left-la oru rule aagudhu; kadaisiya Yes rules ellam OR-aal serndhu oru formula aagudhu.')}</p>
    <div class="anim" data-anim="rules"></div>`,
    help: { say: 'Every leaf gives exactly one rule: the tests on its path joined by AND, and the leaf class after THEN.',
      words: [['Conjunction', L2s('tests joined by AND; true only if every test is true', 'AND-aal serndha tests; ella test-um true-na mattum true')], ['Rule', L2s('IF conditions THEN class', 'IF conditions THEN class')]],
      symbols: [[T(R`\wedge`), 'AND', ''], [T(R`\Rightarrow`), L2s('then (implies)', 'appo (implies)'), '']],
      steps: [['Path 1: Sunny, High.', R`(\text{Outlook} = \text{Sunny}) \wedge (\text{Humidity} = \text{High}) \Rightarrow \text{No}`], ['Path 2: Sunny, Normal.', R`(\text{Outlook} = \text{Sunny}) \wedge (\text{Humidity} = \text{Normal}) \Rightarrow \text{Yes}`], ['Path 3: Overcast (only one test).', R`(\text{Outlook} = \text{Overcast}) \Rightarrow \text{Yes}`], ['Paths 4, 5: Rain with Strong / Weak.', R`(\text{Rain} \wedge \text{Strong}) \Rightarrow \text{No},\ \ (\text{Rain} \wedge \text{Weak}) \Rightarrow \text{Yes}`], ['Count.', R`5 \text{ leaves} \Rightarrow 5 \text{ rules } (3 \text{ Yes},\ 2 \text{ No})`]],
      answer: '5 rules: 3 give Yes, 2 give No.',
      tg: { say: 'Ovvoru leaf-um sariyaa oru rule kudukkum: adhoda path-la irukura tests AND-aal serndhu, THEN-ku appuram leaf class.',
        steps: ['Path 1: Sunny, High.', 'Path 2: Sunny, Normal.', 'Path 3: Overcast (oru test mattum).', 'Paths 4, 5: Rain + Strong / Weak.', 'Count.'],
        answer: '5 rules: 3 Yes kudukkum, 2 No kudukkum.' } },
    check: { q: 'How many IF-THEN rules does the Play Tennis tree give?', opts: ['3', '5', '14'], ans: 1,
      why: 'One rule per leaf, and the tree has 5 leaves (3 Yes, 2 No). 14 is the number of training days, not rules.', hint: 'Count the leaves.',
      tg: { q: 'Play Tennis tree evlo IF-THEN rules kudukkum?', why: 'Ovvoru leaf-ukkum oru rule, tree-la 5 leaves (3 Yes, 2 No). 14 = training days, rules illa.', hint: 'Leaves-a count pannunga.' } } },

  { k: 'Theory', t: 'A tree is a disjunction of conjunctions', b: `
    <p>${'Collect the paths that end in <b>Yes</b>. A day is Yes if it follows <b>path 2 OR path 3 OR path 5</b>, and following a path means passing <b>every test on it</b> (AND):'}</p>
    <div class="fbox">${tex(PY_FORMULA)}</div>
    ${RULES_TABLE}
    <table class="t"><tr><th>Symbol</th><th>Read it as</th><th>Meaning</th></tr>
      <tr><td>${T(R`\wedge`)}</td><td>AND (conjunction)</td><td>all tests on one path</td></tr>
      <tr><td>${T(R`\vee`)}</td><td>OR (disjunction)</td><td>any one of the paths</td></tr>
      <tr><td>${T(R`\lnot`)}</td><td>NOT</td><td>the opposite</td></tr></table>
    <div class="remember"><b>Remember (Mitchell):</b> "decision trees represent a <b>disjunction of conjunctions</b> of constraints on the attribute values". This form is called <b>disjunctive normal form (DNF)</b>.</div>`,
    tb: `
    <p><b>Yes</b>-la mudiyura paths-a serthukonga. Oru day <b>path 2 OR path 3 OR path 5</b>-a follow pannaa Yes; oru path-a follow panna na adhula irukura <b>ella test-um</b> pass aaganum (AND):</p>
    <div class="fbox">${tex(PY_FORMULA)}</div>
    ${RULES_TABLE}
    <table class="t"><tr><th>Symbol</th><th>Epdi padikkanum</th><th>Artham</th></tr>
      <tr><td>${T(R`\wedge`)}</td><td>AND (conjunction)</td><td>oru path-la ella tests-um</td></tr>
      <tr><td>${T(R`\vee`)}</td><td>OR (disjunction)</td><td>paths-la edhaavadhu onnu</td></tr>
      <tr><td>${T(R`\lnot`)}</td><td>NOT</td><td>opposite</td></tr></table>
    <div class="remember"><b>Nyaabagam (Mitchell):</b> "decision trees attribute values mela irukura constraints-oda <b>disjunction of conjunctions</b>-a represent pannum". Indha form-ku per <b>disjunctive normal form (DNF)</b>.</div>`,
    derive: { title: 'From a tree to one logical formula', steps: [
      ['A day reaches a leaf only if it passes <b>every</b> test on that path, so one path is an AND:', R`\text{path}_5 = (\text{Outlook} = \text{Rain}) \wedge (\text{Wind} = \text{Weak})`],
      ['Every day reaches <b>exactly one</b> leaf (each node sends it down one branch), so the paths are mutually exclusive and cover every day:', R`\text{path}_1 \vee \cdots \vee \text{path}_5 = \text{true},\qquad \text{path}_i \wedge \text{path}_j = \text{false}\ (i \ne j)`],
      ['A day is Yes if it follows any Yes path, so the class is an OR of the Yes paths:', R`\text{Yes} \iff \text{path}_2 \vee \text{path}_3 \vee \text{path}_5`],
      ['The same for No:', R`\text{No} \iff (\text{Sunny} \wedge \text{High}) \vee (\text{Rain} \wedge \text{Strong})`],
      ['Because exactly one path is true, the No formula is the negation of the Yes formula:', R`\text{No} \iff \lnot(\text{path}_2 \vee \text{path}_3 \vee \text{path}_5)`],
      ['In general, for any tree and any class c:', R`\text{class} = c \iff \bigvee_{\text{leaves labelled } c}\ \bigwedge_{\text{tests on the path}} (A_i = v_i)`],
    ], tg: { title: 'Tree-la irundhu oru logical formula', steps: [
      'Oru day oru leaf-ku poga, andha path-la irukura <b>ella</b> test-um pass aaganum, so oru path = AND:',
      'Ovvoru day-um <b>sariyaa oru</b> leaf-ku dhaan pogum (ovvoru node-um adha oru branch-la anuppum), so paths onnukkonnu overlap aagaadhu, ella days-ayum cover pannum:',
      'Edhaavadhu oru Yes path-a follow pannaa Yes, so class = Yes paths-oda OR:',
      'No-kkum adhe maadhiri:',
      'Sariyaa oru path dhaan true, so No formula = Yes formula-oda negation:',
      'Pothuvaa, endha tree-kkum endha class c-kkum:'] } },
    help: { say: 'AND inside a path, OR across the paths. To check a day, test each bracket: the day is Yes if at least one bracket is completely true.',
      words: [['Disjunction', L2s('statements joined by OR; true if at least one is true', 'OR-aal serndha statements; onnu true-na podhum')], ['DNF', L2s('disjunctive normal form: an OR of ANDs', 'disjunctive normal form: ANDs-oda OR')]],
      formula: [[PY_FORMULA, L2s('the Play Tennis tree as logic', 'Play Tennis tree logic-aa')]],
      steps: [['Check D17 = (Rain, Mild, Normal, Weak). Bracket 1 (Sunny ∧ Normal):', R`\text{false} \wedge \text{true} = \text{false}`], ['Bracket 2 (Overcast):', R`\text{false}`], ['Bracket 3 (Rain ∧ Weak):', R`\text{true} \wedge \text{true} = \text{true}`], ['OR of the brackets:', R`\text{false} \vee \text{false} \vee \text{true} = \text{true} \Rightarrow \text{Yes}`]],
      answer: 'D17 satisfies the third bracket, so the formula says Yes, the same as walking the tree.',
      tg: { say: 'Path-kulla AND, paths-kku naduvula OR. Oru day-a check panna ovvoru bracket-ayum test pannunga: kuraindhadhu oru bracket full-aa true-na Yes.',
        steps: ['D17 = (Rain, Mild, Normal, Weak) check. Bracket 1 (Sunny ∧ Normal):', 'Bracket 2 (Overcast):', 'Bracket 3 (Rain ∧ Weak):', 'Brackets-oda OR:'],
        answer: 'D17 moonaavadhu bracket-a satisfy pannudhu, so formula Yes sollum — tree-la nadandhaalum adhe answer.' } },
    check: { q: 'In the tree formula, which symbol joins the tests along ONE path?', opts: [[`${T(R`\wedge`)} (AND)`, `${T(R`\wedge`)} (AND)`], [`${T(R`\vee`)} (OR)`, `${T(R`\vee`)} (OR)`], [`${T(R`\lnot`)} (NOT)`, `${T(R`\lnot`)} (NOT)`]], ans: 0,
      why: 'To follow one path every test on it must be true, so its tests are joined by AND. The paths are then joined by OR.', hint: 'To reach Rain → Weak you need Rain and also Weak.',
      tg: { q: 'Tree formula-la ORU path-oda tests-a endha symbol serkkudhu?', why: 'Oru path-a follow panna adhula irukura ella test-um true aaganum, so AND. Appuram paths OR-aal serum.', hint: 'Rain → Weak-ku poga Rain-um venum, Weak-um venum.' } } },

  { k: 'New word', t: 'Boolean functions as trees', b: `
    ${wordBox('Boolean function', 'A rule that takes yes/no inputs (1/0) and gives a yes/no answer. A truth table lists the answer for every combination of inputs.', `${T(R`f : \{0,1\}^n \to \{0,1\}`)}, e.g. ${T(R`A \wedge B`)} (AND), ${T(R`A \vee B`)} (OR), ${T(R`A \oplus B`)} (XOR: 1 when exactly one input is 1).`, 'When all attributes are yes/no, every decision tree is a boolean function, and every boolean function can be drawn as a tree. Mitchell\'s exercise 3.1 asks you to draw them.', { plain: 'Yes/no inputs (1/0) eduthu yes/no answer kudukkura rule. Truth table ella input combinations-kkum answer-a list pannum.', maths: `${T(R`f : \{0,1\}^n \to \{0,1\}`)}; udhaaranam ${T(R`A \wedge B`)} (AND), ${T(R`A \vee B`)} (OR), ${T(R`A \oplus B`)} (XOR: sariyaa oru input 1-na 1).`, ml: 'Ella attributes-um yes/no-na, ovvoru decision tree-um oru boolean function; ovvoru boolean function-ayum tree-aa varaiyalaam. Mitchell exercise 3.1 idha varaiya sollum.' })}
    <p class="stepinfo" style="margin:4px 0 8px">${L2s('Press <b>Play</b>: the truth table on the left of the picture, the tree on the right. Watch how AND and OR can stop after one question on one side, but XOR cannot.', '<b>Play</b> press pannunga: picture-la left truth table, right tree. AND, OR oru pakkam oru question-laye nikkalaam, aana XOR mudiyaadhu — paarunga.')}</p>
    <div class="anim" data-anim="booltree"></div>`,
    help: { say: 'Read the truth table one input at a time. Split on A: if one side has the same output in every row, that side is a leaf; otherwise ask B there.',
      words: [['Truth table', L2s('a table with the output for every input combination', 'ovvoru input combination-kkum output irukura table')], ['XOR', L2s('exclusive OR: 1 when the inputs differ', 'exclusive OR: inputs vera vera-na 1')]],
      steps: [['A ∧ B. A = 0: rows 00, 01 both give 0.', R`A = 0 \Rightarrow \text{leaf } 0`], ['A ∧ B. A = 1: rows 10, 11 give 0, 1: still mixed, so ask B.', R`A = 1 \Rightarrow B:\ 0 \to 0,\ 1 \to 1`], ['A ∨ B. A = 1: both rows give 1.', R`A = 1 \Rightarrow \text{leaf } 1;\ \ A = 0 \Rightarrow B`], ['A ∧ ¬B. A = 0 gives 0; A = 1 asks B and gives 1 only when B = 0.', R`A = 1 \Rightarrow B:\ 0 \to 1,\ 1 \to 0`], ['A ⊕ B. Both sides of A are mixed.', R`A = 0: (0, 1),\ \ A = 1: (1, 0) \Rightarrow \text{ask } B \text{ on both sides}`]],
      answer: 'AND, OR and A ∧ ¬B need 3 leaves; XOR needs 4 (a full tree).',
      tg: { say: 'Truth table-a oru input oru input-aa padinga. A-vaal split pannunga: oru pakkam ella rows-um same output-na adhu leaf; illaatti anga B-a kelunga.',
        steps: ['A ∧ B. A = 0: rows 00, 01 rendum 0.', 'A ∧ B. A = 1: rows 10, 11 → 0, 1: innum mix, so B kelunga.', 'A ∨ B. A = 1: rendu rows-um 1.', 'A ∧ ¬B. A = 0 → 0; A = 1 B kekkum, B = 0-na mattum 1.', 'A ⊕ B. A-oda rendu pakkamum mix.'],
        answer: 'AND, OR, A ∧ ¬B-ku 3 leaves; XOR-ku 4 (full tree).' } },
    check: { q: 'In the tree for A ∨ B, what happens when A = 1?', opts: [['It asks B next', 'Adutha B kekkum'], ['It reaches the leaf 1 at once', 'Udane leaf 1'], ['It reaches the leaf 0', 'Leaf 0']], ans: 1,
      why: 'If A = 1 then A ∨ B = 1 whatever B is, so that branch is a leaf 1. Only the A = 0 branch needs to ask B.', hint: 'Look at the rows 10 and 11 of the OR truth table.',
      tg: { q: 'A ∨ B tree-la A = 1-na enna aagum?', why: 'A = 1-na B enna-vaa irundhaalum A ∨ B = 1, so andha branch leaf 1. A = 0 branch mattum dhaan B kekkanum.', hint: 'OR truth table-la rows 10, 11-a paarunga.' } } },

  { k: 'Theory', t: 'Why XOR needs a bigger tree', b: `
    <div style="display:grid;grid-template-columns:auto 1fr 1fr;gap:16px;align-items:start"><div>${TT([0, 1, 1, 0])}</div><div><b>A ∧ B</b>${treeHtml(BT.AND)}</div><div><b>A ⊕ B</b>${treeHtml(BT.XOR)}</div></div>
    <p>${'For XOR, knowing A alone tells you <b>nothing</b>: whatever A is, the answer is still 0 or 1 with equal chance. So <b>every</b> path must also ask B.'}</p>
    <div class="fbox">${tex(R`\text{XOR: } L = 4,\ \text{internal} = 3 \qquad\quad n\text{-input parity: } L = 2^n,\ \text{internal} = 2^n - 1`)}</div>
    <div class="remember"><b>Lesson:</b> a tree is small when one attribute can settle the answer on some branch early. Functions like parity, where every input matters on every path, need the <b>largest possible</b> tree.</div>`,
    tb: `
    <div style="display:grid;grid-template-columns:auto 1fr 1fr;gap:16px;align-items:start"><div>${TT([0, 1, 1, 0])}</div><div><b>A ∧ B</b>${treeHtml(BT.AND)}</div><div><b>A ⊕ B</b>${treeHtml(BT.XOR)}</div></div>
    <p>XOR-la A-vai mattum therinjaa <b>onnum</b> theriyaadhu: A enna-vaa irundhaalum answer 0 illa 1 equal chance. So <b>ovvoru</b> path-um B-ayum kekkanum.</p>
    <div class="fbox">${tex(R`\text{XOR: } L = 4,\ \text{internal} = 3 \qquad\quad n\text{-input parity: } L = 2^n,\ \text{internal} = 2^n - 1`)}</div>
    <div class="remember"><b>Paadam:</b> oru attribute sila branch-la seekiram answer-a mudivu panna mudinjaa tree chinnadhaa irukkum. Parity maadhiri — ovvoru path-layum ella input-um mukkiyam — functions-ku <b>mudinja periya</b> tree venum.</div>`,
    derive: { title: 'Why every XOR path must test both inputs', steps: [
      ['Split on A. The A = 0 rows are 00 → 0 and 01 → 1: mixed. The A = 1 rows are 10 → 1 and 11 → 0: mixed.', R`f\,|_{A=0} = B,\qquad f\,|_{A=1} = \lnot B`],
      ['Chance of output 1 before and after knowing A: the same, so A alone gives no information.', R`P(f = 1) = \tfrac24 = \tfrac12,\quad P(f = 1 \mid A = 0) = P(f = 1 \mid A = 1) = \tfrac12`],
      ['Both branches still depend on B, so both need a B node: 1 + 2 = 3 internal nodes and 2 + 2 = 4 leaves.', R`L_{\text{XOR}} = 4 = 2^2`],
      ['Splitting on B first gives the same picture (XOR is symmetric), so no smaller tree exists.', R`f\,|_{B=0} = A,\qquad f\,|_{B=1} = \lnot A`],
      ['For n-input parity, fixing any inputs leaves a parity (or its negation) of the rest, which is never constant until all n are fixed. So every path has length n:', R`L = 2^n,\qquad \text{internal} = 1 + 2 + \cdots + 2^{n-1} = 2^n - 1`],
    ], tg: { title: 'Yen ovvoru XOR path-um rendu inputs-ayum test pannanum', steps: [
      'A-vaal split pannunga. A = 0 rows 00 → 0, 01 → 1: mix. A = 1 rows 10 → 1, 11 → 0: mix.',
      'A therinjadhukku munnaadi-yum appuram-um output 1 chance same, so A mattum information kudukkaadhu.',
      'Rendu branches-um innum B-a depend pannudhu, so rendukkum B node venum: 1 + 2 = 3 internal nodes, 2 + 2 = 4 leaves.',
      'Modhalla B-vaal split pannaalum adhe picture (XOR symmetric), so idha vida chinna tree illa.',
      'n-input parity-la, sila inputs-a fix pannaalum meedhi irukuradhu parity (illa adhoda negation) dhaan; ella n-um fix aagura varaikkum constant aagaadhu. So ovvoru path-um neelam n:'] } },
    help: { say: 'A branch can become a leaf only when every row that reaches it has the same output. For XOR that never happens after one question.',
      words: [['Parity', L2s('1 when an odd number of inputs are 1 (XOR of all inputs)', 'odd ennikkai inputs 1-na 1 (ella inputs-oda XOR)')], ['Full tree', L2s('every path tests every attribute', 'ovvoru path-um ella attribute-ayum test pannum')]],
      steps: [['AND after A: the A = 0 side is constant.', R`f|_{A=0} = 0 \Rightarrow \text{leaf}`], ['XOR after A: neither side is constant.', R`f|_{A=0} = B,\ f|_{A=1} = \lnot B`], ['Count for XOR.', R`L = 4,\ \text{internal} = 3`], ['3-input parity.', R`L = 2^3 = 8,\ \text{internal} = 7`]],
      answer: 'XOR needs 4 leaves (AND needs 3); n-input parity needs 2ⁿ leaves.',
      tg: { say: 'Oru branch leaf aaganumna, adhukku varra ella rows-um same output-aa irukkanum. XOR-la oru question-ku appuram adhu nadakkave nadakkaadhu.',
        steps: ['AND, A-ku appuram: A = 0 pakkam constant.', 'XOR, A-ku appuram: rendu pakkamum constant illa.', 'XOR count.', '3-input parity.'],
        answer: 'XOR-ku 4 leaves (AND-ku 3); n-input parity-ku 2ⁿ leaves.' } },
    check: { q: 'How many leaves does the smallest tree for 3-input parity (A ⊕ B ⊕ C) have?', opts: ['3', '6', '8'], ans: 2,
      why: 'Every path must test all 3 inputs, so the tree is full: 2³ = 8 leaves (and 7 internal nodes).', hint: 'Can any path stop before all three inputs are known?',
      tg: { q: '3-input parity (A ⊕ B ⊕ C)-ku chinna tree-la evlo leaves?', why: 'Ovvoru path-um 3 inputs-ayum test pannanum, so full tree: 2³ = 8 leaves (7 internal nodes).', hint: 'Moonu inputs-um theriyaradhukku munnaadi endha path-aavadhu nikka mudiyumaa?' } } },

  { k: 'Theory', t: 'Measuring a tree: depth, leaves, rules', b: `
    <ul class="pts">
      <li><b>Depth d</b> = number of questions on the longest root-to-leaf path (a single leaf has depth 0).</li>
      <li><b>Leaves L</b> = number of answer boxes = number of <b>rules</b>.</li>
      <li><b>Internal nodes</b> = number of questions in the tree; <b>nodes</b> = internal + leaves; <b>branches</b> = nodes − 1.</li>
    </ul>
    <div class="fbox">${tex(R`L \le b^{\,d} \qquad\qquad \text{full binary tree: } \#\text{internal} = L - 1,\ \ \#\text{nodes} = 2L - 1`)}</div>
    ${SIZE_TABLE}
    <p class="stepinfo">scikit-learn asks only yes/no questions (binary splits), so on the same data it builds a deeper tree: depth 4 and 7 leaves instead of depth 2 and 5 leaves (Example 3).</p>`,
    tb: `
    <ul class="pts">
      <li><b>Depth d</b> = root-la irundhu leaf varaikkum neelamaana path-la evlo questions (oru leaf mattum-na depth 0).</li>
      <li><b>Leaves L</b> = answer boxes ennikkai = <b>rules</b> ennikkai.</li>
      <li><b>Internal nodes</b> = tree-la evlo questions; <b>nodes</b> = internal + leaves; <b>branches</b> = nodes − 1.</li>
    </ul>
    <div class="fbox">${tex(R`L \le b^{\,d} \qquad\qquad \text{full binary tree: } \#\text{internal} = L - 1,\ \ \#\text{nodes} = 2L - 1`)}</div>
    ${SIZE_TABLE}
    <p class="stepinfo">scikit-learn yes/no questions mattum dhaan kekkum (binary splits), so adhe data-ku innum deep-aana tree kattum: depth 2, 5 leaves-ku badhila depth 4, 7 leaves (Example 3).</p>`,
    derive: { title: 'Two counting facts about trees', steps: [
      ['Level 0 (the root) has 1 node. Each node has at most b children, so level k has at most b<sup>k</sup> nodes:', R`1,\ b,\ b^2,\ \ldots,\ b^{d}`],
      ['All leaves are at level d or above, and a leaf at a higher level uses up the space of its missing subtree, so:', R`L \le b^{\,d}`],
      ['Full binary tree (every internal node has 2 children). Start with a single leaf: L = 1, internal = 0.', R`L - \#\text{internal} = 1 - 0 = 1`],
      ['Each split replaces one leaf by an internal node with 2 leaves: L goes up by 1 and internal goes up by 1, so the difference stays 1:', R`(L + 1) - (\#\text{internal} + 1) = L - \#\text{internal} = 1`],
      ['Hence, for every full binary tree:', R`\#\text{internal} = L - 1,\qquad \#\text{nodes} = L + (L - 1) = 2L - 1`],
      ['Check with XOR: L = 4, internal = 3, nodes = 7. Play Tennis (b = 3, d = 2): L = 5 ≤ 3² = 9.', R`4 - 1 = 3,\quad 2(4) - 1 = 7,\quad 5 \le 9`],
    ], tg: { title: 'Trees pathi rendu counting facts', steps: [
      'Level 0 (root)-la 1 node. Ovvoru node-kkum adhigabatcham b children, so level k-la adhigabatcham b<sup>k</sup> nodes:',
      'Ella leaves-um level d illa adhukku mela; mela irukura leaf adhoda illaadha subtree idathaiyum eduthukkum, so:',
      'Full binary tree (ovvoru internal node-kkum 2 children). Oru leaf-la start: L = 1, internal = 0.',
      'Ovvoru split-um oru leaf-a 2 leaves irukura internal node-aa maathum: L 1 yerum, internal 1 yerum, so vidhyaasam 1-laye irukkum:',
      'Adhanaala, ovvoru full binary tree-kkum:',
      'XOR-la check: L = 4, internal = 3, nodes = 7. Play Tennis (b = 3, d = 2): L = 5 ≤ 3² = 9.'] } },
    help: { say: 'Depth counts questions on the longest path; leaves count answers, and each leaf is one rule. The bound L ≤ b^d says how big a tree of a given depth can get.',
      words: [['Depth', L2s('questions on the longest root-to-leaf path', 'neelamaana root-to-leaf path-la questions')], ['Full binary tree', L2s('every internal node has exactly 2 children', 'ovvoru internal node-kkum sariyaa 2 children')], ['Branching factor b', L2s('the most branches out of one node', 'oru node-la irundhu adhigabatcha branches')]],
      symbols: [[T('d'), L2s('depth', 'depth'), '2'], [T('L'), L2s('number of leaves', 'leaves ennikkai'), '5'], [T('b'), L2s('most branches at a node', 'oru node-la adhigabatcha branches'), '3 (Outlook)']],
      steps: [['Play Tennis depth: Outlook → Humidity → leaf.', R`d = 2`], ['Leaves and rules.', R`L = 5 = \#\text{rules}`], ['Nodes and branches.', R`3 + 5 = 8 \text{ nodes},\ 8 - 1 = 7 \text{ branches}`], ['Bound with b = 3.', R`L = 5 \le 3^2 = 9`], ['A full binary tree with 7 leaves.', R`\#\text{internal} = 6,\ \#\text{nodes} = 13`]],
      answer: 'Play Tennis: d = 2, L = 5 rules, 8 nodes, 7 branches. Full binary tree with 7 leaves: 6 internal, 13 nodes.',
      tg: { say: 'Depth neelamaana path-la questions-a ennum; leaves answers-a ennum, ovvoru leaf-um oru rule. L ≤ b^d — oru depth-la tree evlo periyadhaa aagalaam nu sollum.',
        steps: ['Play Tennis depth: Outlook → Humidity → leaf.', 'Leaves, rules.', 'Nodes, branches.', 'b = 3-oda bound.', '7 leaves irukura full binary tree.'],
        answer: 'Play Tennis: d = 2, L = 5 rules, 8 nodes, 7 branches. 7 leaves full binary tree: 6 internal, 13 nodes.' } },
    check: { q: 'A full binary decision tree has 7 leaves. How many internal nodes does it have?', opts: ['6', '7', '14'], ans: 0,
      why: 'For a full binary tree, internal = L − 1 = 7 − 1 = 6 (and nodes = 2L − 1 = 13).', hint: 'Each split adds one leaf and one internal node, starting from 1 leaf and 0 internal nodes.',
      tg: { q: 'Oru full binary decision tree-la 7 leaves. Evlo internal nodes?', why: 'Full binary tree-ku internal = L − 1 = 7 − 1 = 6 (nodes = 2L − 1 = 13).', hint: '1 leaf, 0 internal-la start; ovvoru split-um oru leaf, oru internal node add pannum.' } } },

  { k: 'Theory', t: 'How many boolean functions? 2 to the power 2ⁿ', b: `
    <p class="big">With n yes/no attributes, how many different boolean functions (concepts) could the true answer be?</p>
    <div class="fbox">${tex(R`\underbrace{2^n}_{\text{rows of the truth table}} \qquad\Rightarrow\qquad \underbrace{2^{\,2^n}}_{\text{ways to fill the output column}}`)}</div>
    ${COUNT_TABLE}
    <div class="remember"><b>Why it matters:</b> any of these functions can be drawn as a decision tree (a full tree of depth n can store any truth table). So trees can represent <b>every</b> target concept: the hypothesis space is <b>complete</b>. The hard part is choosing <b>one</b> tree from so many with only a few training examples; that needs a smart search (ID3) and a preference for small trees (inductive bias, Topics 12–14).</div>`,
    tb: `
    <p class="big">n yes/no attributes irundha, unmaiyaana answer evlo vera vera boolean functions (concepts)-la onnaa irukkalaam?</p>
    <div class="fbox">${tex(R`\underbrace{2^n}_{\text{rows of the truth table}} \qquad\Rightarrow\qquad \underbrace{2^{\,2^n}}_{\text{ways to fill the output column}}`)}</div>
    ${COUNT_TABLE}
    <div class="remember"><b>Yen mukkiyam:</b> indha functions ellathaiyum decision tree-aa varaiyalaam (depth n full tree endha truth table-ayum store pannum). So trees <b>ella</b> target concept-ayum represent pannum: hypothesis space <b>complete</b>. Kashtamaana part: konjam training examples vechu ivlo trees-la <b>onna</b> choose panradhu; adhukku smart search (ID3), chinna trees-a prefer panra pazhakkam (inductive bias, Topics 12–14) venum.</div>`,
    derive: { title: 'Counting the boolean functions of n attributes', steps: [
      ['Each attribute is 0 or 1. By the product rule, the number of different inputs (truth-table rows) is:', R`\underbrace{2 \times 2 \times \cdots \times 2}_{n} = 2^n`],
      ['A boolean function is fixed by its output column: one 0 or 1 for each row, chosen independently:', R`\underbrace{2 \times 2 \times \cdots \times 2}_{2^n \text{ rows}} = 2^{2^n}`],
      ['n = 2: 4 rows, so 16 functions (AND, OR, XOR, NAND, … and the two constants).', R`2^{2^2} = 2^4 = 16`],
      ['One more attribute <b>squares</b> the count, because the number of rows doubles:', R`2^{2^{n+1}} = 2^{2 \cdot 2^n} = \left(2^{2^n}\right)^2`],
      ['Play Tennis is not boolean, but the same idea works: 3 × 3 × 2 × 2 = 36 possible days, and each day can be Yes or No:', R`2^{36} = 68\,719\,476\,736 \text{ possible target concepts}`],
    ], tg: { title: 'n attributes-oda boolean functions-a count panradhu', steps: [
      'Ovvoru attribute-um 0 illa 1. Product rule-aal, vera vera inputs (truth-table rows) ennikkai:',
      'Boolean function adhoda output column-aal fix aagum: ovvoru row-kkum oru 0 illa 1, thani thaniyaa choose:',
      'n = 2: 4 rows, so 16 functions (AND, OR, XOR, NAND, … rendu constants-um).',
      'Innoru attribute count-a <b>square</b> pannum, yenna rows double aagudhu:',
      'Play Tennis boolean illa, aana adhe idea: 3 × 3 × 2 × 2 = 36 possible days, ovvoru day-um Yes illa No:'] } },
    help: { say: 'First count the inputs (rows), then count the ways to give each row an answer. It is a product rule used twice.',
      words: [['Product rule', L2s('k independent choices with m options each give mᵏ combinations', 'ovvonnukkum m options irukura k thani choices → mᵏ combinations')], ['Hypothesis space', L2s('all the functions the learner is allowed to output', 'learner kudukka mudiyura ella functions-um')], ['Complete', L2s('contains every possible target function', 'ella possible target function-um adhula irukku')]],
      symbols: [[T('n'), L2s('number of boolean attributes', 'boolean attributes ennikkai'), '3'], [T(R`2^n`), L2s('number of truth-table rows', 'truth-table rows ennikkai'), '8'], [T(R`2^{2^n}`), L2s('number of boolean functions', 'boolean functions ennikkai'), '256']],
      steps: [['n = 3 rows.', R`2^3 = 8`], ['n = 3 functions.', R`2^8 = 256`], ['n = 4.', R`2^4 = 16 \text{ rows},\ 2^{16} = 65\,536`], ['Squaring check.', R`256^2 = 65\,536 \ \checkmark`], ['n = 6.', R`2^{64} \approx 1.84 \times 10^{19}`]],
      answer: 'n = 3 gives 256 functions; n = 4 gives 65 536; n = 6 already about 1.84 × 10¹⁹.',
      tg: { say: 'Modhalla inputs (rows)-a count pannunga, appuram ovvoru row-kkum answer kudukka evlo vazhigal nu count pannunga. Product rule rendu thadava.',
        steps: ['n = 3 rows.', 'n = 3 functions.', 'n = 4.', 'Square check.', 'n = 6.'],
        answer: 'n = 3 → 256 functions; n = 4 → 65 536; n = 6 already kittatthatta 1.84 × 10¹⁹.' } },
    check: { q: 'How many different boolean functions of 3 boolean attributes are there?', opts: ['8', '64', '256'], ans: 2,
      why: '3 attributes give 2³ = 8 rows; each row is 0 or 1, so 2⁸ = 256 functions. 8 is the number of rows, not functions.', hint: 'First rows = 2ⁿ, then functions = 2^(rows).',
      tg: { q: '3 boolean attributes-ku evlo vera vera boolean functions?', why: '3 attributes → 2³ = 8 rows; ovvoru row-um 0 illa 1, so 2⁸ = 256 functions. 8 = rows, functions illa.', hint: 'Modhalla rows = 2ⁿ, appuram functions = 2^(rows).' } } },

  { k: 'When to use', t: 'Problems that suit decision trees', b: `
    <table class="t"><tr><th>Characteristic (Mitchell 3.3)</th><th>What it means</th><th>Example</th></tr>
      <tr><td><b>Attribute-value pairs</b></td><td>each example is described by a fixed set of attributes, each with a (preferably small) set of values</td><td>Outlook ∈ {Sunny, Overcast, Rain}; temperature can be split into Hot / Mild / Cool</td></tr>
      <tr><td><b>Discrete output</b></td><td>the target is a class (Yes / No, or a few classes)</td><td>Approve / Reject; disease A / B / C</td></tr>
      <tr><td><b>Disjunctive descriptions</b></td><td>the answer may be an OR of several conditions</td><td>"Overcast, or Sunny with Normal humidity, or Rain with Weak wind"</td></tr>
      <tr><td><b>Noisy training data</b></td><td>some labels or attribute values may be wrong; trees are robust (with pruning)</td><td>a clerk typed one loan decision wrongly</td></tr>
      <tr><td><b>Missing attribute values</b></td><td>some examples have unknown values</td><td>a patient's blood test was not done</td></tr></table>
    <p><b>Typical uses:</b> medical diagnosis, equipment fault diagnosis, credit risk of loan applicants (classification problems). <b>Less suitable:</b> raw pixels or sound (thousands of tiny numeric attributes), or smooth numeric functions where a step-shaped tree is a poor fit.</p>
    <div class="remember"><b>Next topic:</b> how to choose the question at each node, using <b>entropy</b> and <b>information gain</b>.</div>`,
    tb: `
    <table class="t"><tr><th>Characteristic (Mitchell 3.3)</th><th>Artham</th><th>Udhaaranam</th></tr>
      <tr><td><b>Attribute-value pairs</b></td><td>ovvoru example-um fixed attributes-aal describe aagum, ovvonnukkum (chinna) set of values</td><td>Outlook ∈ {Sunny, Overcast, Rain}; temperature-a Hot / Mild / Cool-aa pirikkalaam</td></tr>
      <tr><td><b>Discrete output</b></td><td>target oru class (Yes / No, illa konjam classes)</td><td>Approve / Reject; disease A / B / C</td></tr>
      <tr><td><b>Disjunctive descriptions</b></td><td>answer pala conditions-oda OR-aa irukkalaam</td><td>"Overcast, illa Sunny + Normal humidity, illa Rain + Weak wind"</td></tr>
      <tr><td><b>Noisy training data</b></td><td>sila labels illa values thappaa irukkalaam; trees thaangum (pruning-oda)</td><td>clerk oru loan decision-a thappaa type pannitaar</td></tr>
      <tr><td><b>Missing attribute values</b></td><td>sila examples-la values theriyaadhu</td><td>patient-ku blood test edukkala</td></tr></table>
    <p><b>Vazhakkamaana uses:</b> medical diagnosis, machine fault diagnosis, loan applicants credit risk (classification problems). <b>Konjam porundhaadhu:</b> raw pixels, sound (aayirakkanakkaana chinna numeric attributes), illa smooth numeric functions — step maadhiri irukura tree sariyaa fit aagaadhu.</p>
    <div class="remember"><b>Adutha topic:</b> ovvoru node-layum question-a epdi choose panradhu — <b>entropy</b>, <b>information gain</b> vechu.</div>`,
    help: { say: 'Trees like data that looks like a table of categories with a class to predict. They cope with OR-shaped answers, a few wrong labels and some missing values.',
      words: [['Noise', L2s('errors in the training data (wrong labels or values)', 'training data-la thappu (thappaana labels illa values)')], ['Missing value', L2s('an attribute value that is not known for an example', 'oru example-ku theriyaadha attribute value')], ['Disjunctive', L2s('made of ORs', 'ORs-aal aanadhu')]],
      steps: [['Loan data: job, credit, income are attribute-value pairs.', R`\checkmark \text{ attribute-value}`], ['Output Approve / Reject is discrete.', R`\checkmark \text{ discrete}`], ['Approve = (Job ∧ Good) ∨ (Job ∧ Poor ∧ High): an OR.', R`\checkmark \text{ disjunctive}`], ['Face recognition from 10 000 pixel values: each pixel alone means little.', R`\times \text{ poor fit}`]],
      answer: 'Loan approval fits all the characteristics; raw-pixel face recognition does not.',
      tg: { say: 'Categories table maadhiri irukura data, predict panna oru class — idhu trees-ku pidikkum. OR shape answers, sila thappaana labels, sila missing values-ayum samaalikkum.',
        steps: ['Loan data: job, credit, income attribute-value pairs.', 'Approve / Reject output discrete.', 'Approve = (Job ∧ Good) ∨ (Job ∧ Poor ∧ High): OR.', '10 000 pixel values-la irundhu face recognition: oru pixel thaniyaa onnum sollaadhu.'],
        answer: 'Loan approval ella characteristics-kkum porundhum; raw-pixel face recognition porundhaadhu.' } },
    check: { q: 'Which problem suits a decision tree best?', opts: [['Approving loans from job, credit score and income', 'Job, credit score, income vechu loan approve panradhu'], ['Recognising faces from raw pixel values', 'Raw pixel values-la irundhu face recognise panradhu'], ['Generating a new song', 'Pudhu paattu create panradhu']], ans: 0,
      why: 'Loan data is attribute-value pairs with a discrete output and an OR-shaped rule. Pixels are thousands of low-level numbers; song generation is not classification.', hint: 'Look for a table of attributes and a class to predict.',
      tg: { q: 'Endha problem decision tree-ku romba porundhum?', why: 'Loan data attribute-value pairs, discrete output, OR shape rule. Pixels aayirakkanakkaana low-level numbers; paattu create panradhu classification illa.', hint: 'Attributes table + predict panna oru class irukka nu paarunga.' } } },

  { k: 'Compare', t: 'Classification trees and regression trees', b: `
    <table class="t"><tr><th></th><th>Classification tree</th><th>Regression tree</th></tr>
      <tr><td>Predicts</td><td>a class (Yes / No, Approve / Reject)</td><td>a number (price, rainfall, marks)</td></tr>
      <tr><td>Leaf holds</td><td>the majority class of its training examples</td><td>the <b>mean</b> of its training targets</td></tr>
      <tr><td>Splits chosen by</td><td>entropy / information gain, Gini</td><td>variance (squared error) reduction</td></tr>
      <tr><td>Example</td><td>Play Tennis, loan approval</td><td>house price, crop yield</td></tr>
      <tr><td>scikit-learn</td><td><code>DecisionTreeClassifier</code></td><td><code>DecisionTreeRegressor</code></td></tr></table>
    <div class="fbox">${tex(R`\text{Leaf with prices } 42, 48, 55, 63 \text{ lakh:}\quad \hat y = \frac{42 + 48 + 55 + 63}{4} = \frac{208}{4} = 52 \text{ lakh}`)}</div>
    <p class="stepinfo">The representation (nodes test attributes, branches are values, leaves give the answer) is the same; only what the leaf stores changes. This course (Mitchell ch. 3) studies classification trees.</p>`,
    tb: `
    <table class="t"><tr><th></th><th>Classification tree</th><th>Regression tree</th></tr>
      <tr><td>Predict pannum</td><td>oru class (Yes / No, Approve / Reject)</td><td>oru number (price, mazhai alavu, marks)</td></tr>
      <tr><td>Leaf-la</td><td>adhoda training examples-la adhigamaa irukura class</td><td>adhoda training targets-oda <b>mean</b></td></tr>
      <tr><td>Splits choose panradhu</td><td>entropy / information gain, Gini</td><td>variance (squared error) kuraippu</td></tr>
      <tr><td>Udhaaranam</td><td>Play Tennis, loan approval</td><td>veedu price, crop yield</td></tr>
      <tr><td>scikit-learn</td><td><code>DecisionTreeClassifier</code></td><td><code>DecisionTreeRegressor</code></td></tr></table>
    <div class="fbox">${tex(R`\text{Leaf with prices } 42, 48, 55, 63 \text{ lakh:}\quad \hat y = \frac{42 + 48 + 55 + 63}{4} = \frac{208}{4} = 52 \text{ lakh}`)}</div>
    <p class="stepinfo">Representation same (nodes attributes-a test pannum, branches values, leaves answer); leaf enna store pannudhu nu mattum maarum. Indha course (Mitchell ch. 3) classification trees-a padikkudhu.</p>`,
    help: { say: 'Both kinds of tree walk an example from the root to a leaf in the same way. A classification leaf answers with a class; a regression leaf answers with the average of the numbers that reached it in training.',
      words: [['Regression', L2s('predicting a number', 'oru number-a predict panradhu')], ['Mean', L2s('sum ÷ count', 'sum ÷ count')], ['Majority class', L2s('the class that appears most often', 'adhigama varra class')]],
      formula: [[R`\hat y_{\text{leaf}} = \frac{1}{m}\sum_{j=1}^{m} y_j`, L2s('regression leaf prediction', 'regression leaf prediction')]],
      symbols: [[T('m'), L2s('training examples in the leaf', 'leaf-la training examples'), '4'], [T(R`y_j`), L2s('their target values', 'avangaloda target values'), '42, 48, 55, 63'], [T(R`\hat y`), L2s('the leaf\'s prediction', 'leaf prediction'), '52']],
      steps: [['Add the targets.', R`42 + 48 + 55 + 63 = 208`], ['Divide by the count.', R`208 \div 4 = 52`], ['Classification leaf with labels Yes, Yes, No: majority.', R`\hat y = \text{Yes}`]],
      answer: 'The regression leaf predicts 52 lakh; the classification leaf predicts Yes.',
      tg: { say: 'Rendu vagai tree-um example-a root-la irundhu leaf-ku adhe maadhiri dhaan kondu pogum. Classification leaf oru class sollum; regression leaf training-la anga vandha numbers-oda average sollum.',
        steps: ['Targets-a add pannunga.', 'Count-aal divide pannunga.', 'Labels Yes, Yes, No irukura classification leaf: majority.'],
        answer: 'Regression leaf 52 lakh predict pannum; classification leaf Yes predict pannum.' } },
    check: { q: 'A regression-tree leaf contains the training targets 10, 20 and 30. What does it predict?', opts: ['10', '20', '60'], ans: 1,
      why: 'A regression leaf predicts the mean: (10 + 20 + 30) ÷ 3 = 20.', hint: 'Mean = sum ÷ count.',
      tg: { q: 'Oru regression-tree leaf-la training targets 10, 20, 30. Adhu enna predict pannum?', why: 'Regression leaf mean-a predict pannum: (10 + 20 + 30) ÷ 3 = 20.', hint: 'Mean = sum ÷ count.' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write / think</th><th>What is wrong</th><th>Fix</th></tr>
      <tr><td>Depth of Play Tennis = 3 (counting the boxes)</td><td>Depth counts <b>questions</b> (edges) on the longest path, not boxes.</td><td>Outlook → Humidity → leaf: d = 2</td></tr>
      <tr><td>Rules = number of internal nodes</td><td>Each <b>leaf</b> gives a rule.</td><td>Rules = leaves = 5</td></tr>
      <tr><td>Joining the tests of one path with OR</td><td>All tests on a path must hold.</td><td>AND inside a path, OR between paths</td></tr>
      <tr><td>Number of boolean functions of n attributes = 2ⁿ</td><td>2ⁿ is the number of <b>rows</b>.</td><td>Functions = 2^(2ⁿ): n = 3 → 256</td></tr>
      <tr><td>XOR tree with 3 leaves</td><td>After A, both sides are still mixed.</td><td>Both branches ask B: 4 leaves</td></tr>
      <tr><td><code>tree.keys()[0]</code> in Python</td><td>TypeError in Python 3.</td><td><code>list(tree)[0]</code></td></tr>
      <tr><td><code>classify(subtree, ex)</code> without <code>return</code></td><td>The function returns None.</td><td><code>return classify(subtree, ex)</code></td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu / ninaikkiradhu</th><th>Enna thappu</th><th>Fix</th></tr>
      <tr><td>Play Tennis depth = 3 (boxes-a count panni)</td><td>Depth neelamaana path-la <b>questions</b> (edges)-a ennum, boxes illa.</td><td>Outlook → Humidity → leaf: d = 2</td></tr>
      <tr><td>Rules = internal nodes ennikkai</td><td>Ovvoru <b>leaf</b>-um oru rule.</td><td>Rules = leaves = 5</td></tr>
      <tr><td>Oru path-oda tests-a OR-aal serkkuradhu</td><td>Path-la ella test-um true aaganum.</td><td>Path-kulla AND, paths naduvula OR</td></tr>
      <tr><td>n attributes-ku boolean functions = 2ⁿ</td><td>2ⁿ = <b>rows</b> ennikkai.</td><td>Functions = 2^(2ⁿ): n = 3 → 256</td></tr>
      <tr><td>XOR tree 3 leaves-oda</td><td>A-ku appuram rendu pakkamum innum mix.</td><td>Rendu branches-um B kekkum: 4 leaves</td></tr>
      <tr><td>Python-la <code>tree.keys()[0]</code></td><td>Python 3-la TypeError.</td><td><code>list(tree)[0]</code></td></tr>
      <tr><td><code>return</code> illaama <code>classify(subtree, ex)</code></td><td>Function None return pannum.</td><td><code>return classify(subtree, ex)</code></td></tr></table>`,
    help: { say: 'Count questions for depth and leaves for rules; AND inside a path, OR across paths; rows are 2ⁿ but functions are 2^(2ⁿ).',
      steps: [['Depth: count edges on the longest path.', R`\text{Outlook} \to \text{Humidity} \to \text{No}: d = 2`], ['Rules: count leaves.', R`L = 5 \Rightarrow 5 \text{ rules}`], ['Rows vs functions for n = 3.', R`2^3 = 8 \text{ rows},\ \ 2^8 = 256 \text{ functions}`], ['XOR leaves.', R`2 + 2 = 4`]],
      answer: 'd = 2, 5 rules, 256 functions for n = 3, XOR needs 4 leaves.',
      tg: { say: 'Depth-ku questions-a ennunga, rules-ku leaves-a ennunga; path-kulla AND, paths naduvula OR; rows 2ⁿ, aana functions 2^(2ⁿ).',
        steps: ['Depth: neelamaana path-la edges-a ennunga.', 'Rules: leaves-a ennunga.', 'n = 3-ku rows vs functions.', 'XOR leaves.'],
        answer: 'd = 2, 5 rules, n = 3-ku 256 functions, XOR-ku 4 leaves.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python (1)', t: 'Trace the classify function, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('<b>Left:</b> the code, the lit line runs now. <b>Picture:</b> the tree with the node being visited, and the <b>call stack</b> (each call of classify is one box). <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', '<b>Left:</b> code, light aana line ippo run aagudhu. <b>Picture:</b> ippo visit panra node-oda tree, kooda <b>call stack</b> (classify-oda ovvoru call-um oru box). <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'classify does one step of the walk and then calls itself on the child. When it reaches a leaf (a string) it returns it, and every waiting call passes that answer back up.',
      words: [['Recursion', L2s('a function calling itself on a smaller tree', 'chinna tree mela function thannaiye call panradhu')], ['Call stack', L2s('the list of calls still waiting for an answer', 'innum answer-kkaaga kaathirukura calls list')]],
      symbols: [['<code>tree</code>', L2s('the (sub)tree handled by this call', 'indha call handle panra (sub)tree'), 'whole tree, then Humidity subtree, then "No"'], ['<code>attr</code>', L2s('attribute tested at this node', 'indha node test panra attribute'), 'Outlook, then Humidity'], ['<code>value</code>', L2s('the example\'s value for attr', 'attr-ku example-oda value'), 'Sunny, then High'], ['<code>subtree</code>', L2s('the child on that branch', 'andha branch-la irukura child'), '{Humidity: …}, then "No"']],
      steps: [['Call 1: tree is a dict, attr = Outlook.', R`x_{\text{Outlook}} = \text{Sunny}`], ['Follow Sunny and call again.', R`\text{subtree} = \{\text{Humidity}: \ldots\}`], ['Call 2: attr = Humidity, value = High.', R`\text{subtree} = \text{"No"}`], ['Call 3: "No" is not a dict, return it.', R`\text{return "No"}`], ['Calls 2 and 1 pass it back; print shows No.', R`\hat y = \text{No}`]],
      answer: 'classify(tree, D15) makes 3 calls and returns "No".',
      tg: { say: 'classify walk-oda oru step panni, child mela thannaiye call pannum. Leaf (string) vandhaa adha return pannum; kaathirukura ovvoru call-um andha answer-a mela anuppum.',
        steps: ['Call 1: tree dict, attr = Outlook.', 'Sunny-a follow panni thirumba call.', 'Call 2: attr = Humidity, value = High.', 'Call 3: "No" dict illa, adha return.', 'Calls 2, 1 adha thirumba anuppum; print No kaattum.'],
        answer: 'classify(tree, D15) 3 calls panni "No" return pannum.' } } },

  { k: 'In Python (2)', t: 'Tree to rules, leaves and depth: the same recursion', b: `
    <pre class="cb">${esc(RULES_PY)}</pre>
    <table class="t"><tr><th>Call</th><th>count_leaves</th><th>depth</th></tr>
      <tr><td>leaf "No", "Yes" …</td><td>1</td><td>0</td></tr>
      <tr><td>Humidity subtree</td><td>1 + 1 = 2</td><td>1 + max(0, 0) = 1</td></tr>
      <tr><td>Wind subtree</td><td>1 + 1 = 2</td><td>1 + max(0, 0) = 1</td></tr>
      <tr><td>whole tree (Outlook)</td><td>2 + 1 + 2 = <b>5</b></td><td>1 + max(1, 0, 1) = <b>2</b></td></tr></table>
    <p>Every function has the same shape: <b>if leaf → simple answer</b>; <b>else → combine the answers of the children</b> (list them, add them, or take 1 + max).</p>`,
    tb: `
    <pre class="cb">${esc(RULES_PY)}</pre>
    <table class="t"><tr><th>Call</th><th>count_leaves</th><th>depth</th></tr>
      <tr><td>leaf "No", "Yes" …</td><td>1</td><td>0</td></tr>
      <tr><td>Humidity subtree</td><td>1 + 1 = 2</td><td>1 + max(0, 0) = 1</td></tr>
      <tr><td>Wind subtree</td><td>1 + 1 = 2</td><td>1 + max(0, 0) = 1</td></tr>
      <tr><td>full tree (Outlook)</td><td>2 + 1 + 2 = <b>5</b></td><td>1 + max(1, 0, 1) = <b>2</b></td></tr></table>
    <p>Ella function-um ore shape: <b>leaf-na → simple answer</b>; <b>illaatti → children answers-a serthu</b> (list panni, add panni, illa 1 + max).</p>`,
    help: { say: 'to_rules carries the conditions collected so far down the tree and outputs one rule at each leaf. count_leaves adds the children; depth takes the deepest child and adds 1 for the question at this node.',
      words: [['Base case', L2s('the leaf: the answer is known without recursion', 'leaf: recursion illaama answer theriyum')], ['Tuple', L2s('an unchangeable list, used for the conditions so far', 'maatha mudiyaadha list; ippo varaikkum conditions-ku')]],
      steps: [['Leaves of the Humidity subtree.', R`1 + 1 = 2`], ['Leaves of the whole tree.', R`2 + 1 + 2 = 5`], ['Depth of the Humidity subtree.', R`1 + \max(0, 0) = 1`], ['Depth of the whole tree.', R`1 + \max(1, 0, 1) = 2`], ['Rule at the Sunny–High leaf.', R`\text{conds} = (\text{Outlook = Sunny},\ \text{Humidity = High}) \Rightarrow \text{No}`]],
      answer: 'count_leaves(tree) = 5, depth(tree) = 2, to_rules(tree) gives 5 rules.',
      tg: { say: 'to_rules ippo varaikkum serththa conditions-a tree keezha kondu poi, ovvoru leaf-layum oru rule kudukkum. count_leaves children-a add pannum; depth romba deep-aana child-a eduthu inga irukura question-ku 1 add pannum.',
        steps: ['Humidity subtree leaves.', 'Full tree leaves.', 'Humidity subtree depth.', 'Full tree depth.', 'Sunny–High leaf-la rule.'],
        answer: 'count_leaves(tree) = 5, depth(tree) = 2, to_rules(tree) 5 rules kudukkum.' } } },
 ],

 mathlab: [
  { t: 'Rule and path explorer', tag: 'Classify + rules',
    intro: { word: 'Path, rule and the logical formula', plain: 'Give the tree a day. It walks from the root to one leaf; that path is one IF-THEN rule. The whole tree is the OR of the Yes rules.',
      maths: `${T(R`\text{Yes} \iff (\text{Sunny} \wedge \text{Normal}) \vee \text{Overcast} \vee (\text{Rain} \wedge \text{Weak})`)}. Exactly one path is true for a day.`,
      ml: 'A prediction is trustworthy when its leaf was reached by several training examples that all agree. A value the tree has never seen (or a missing value) has no branch: a real system must handle it.',
      eg: '(Sunny, Hot, High, Strong) → Outlook → Humidity → No, by rule R1; 3 training days (D1, D2, D8) support that leaf.',
      tg: { plain: 'Tree-kitta oru day kudunga. Adhu root-la irundhu oru leaf-ku nadakkum; andha path = oru IF-THEN rule. Full tree = Yes rules-oda OR.',
        maths: `${T(R`\text{Yes} \iff (\text{Sunny} \wedge \text{Normal}) \vee \text{Overcast} \vee (\text{Rain} \wedge \text{Weak})`)}. Oru day-kku sariyaa oru path dhaan true.`,
        ml: 'Oru leaf-ku pala training examples vandhu, ellam agree pannaa andha prediction-a nambalaam. Tree paakkaadha value (illa missing value)-ku branch illa: real system adha handle pannanum.',
        eg: '(Sunny, Hot, High, Strong) → Outlook → Humidity → No, rule R1; andha leaf-ku 3 training days (D1, D2, D8) support.' } },
    say: 'Click a value for each attribute. The tree lights the path, the formula shows which bracket is true, and the verdict says how safe the prediction is. Try <b>Foggy</b> (a value never seen) and <b>?</b> (a missing value).',
    say_tg: 'Ovvoru attribute-kkum oru value click pannunga. Tree path-a light pannum, formula-la endha bracket true nu kaattum, verdict prediction evlo safe nu sollum. <b>Foggy</b> (paakkaadha value), <b>?</b> (missing value) try pannunga.',
    widget(el){
      const OPTS = { Outlook: ['Sunny', 'Overcast', 'Rain', 'Foggy'], Temp: ['Hot', 'Mild', 'Cool'], Humidity: ['High', 'Normal', '?'], Wind: ['Strong', 'Weak', '?'] };
      const ex = { Outlook: 'Sunny', Temp: 'Hot', Humidity: 'High', Wind: 'Strong' };
      el.innerHTML = `${ATTRS.map(a => `<div class="chips" data-a="${a}"><b style="min-width:84px;align-self:center">${a}</b>${OPTS[a].map(v => `<button data-v="${v}">${v}</button>`).join('')}</div>`).join('')}
        <div class="mlgrid"><div class="treeh"></div><div><div class="zv"></div><div class="mlwork"></div></div></div>
        <div class="zlegend"><span class="z-ok">✅ ${L2('leaf backed by 3 or more training days', '3-ku mela training days support irukura leaf')}</span><span class="z-mid">⚠ ${L2('leaf backed by only 2 days: careful', '2 days support mattum: care-aa')}</span><span class="z-bad">❌ ${L2('no branch for the value (unseen or missing): not safe', 'value-ku branch illa (paakkaadhadhu / missing): safe illa')}</span></div>
        <div class="outlab">${L2('All 5 rules of the tree (impact table)', 'Tree-oda 5 rules-um (impact table)')}</div><div class="imp"></div>`;
      const P = pathsOf(TREE);
      const go = () => {
        el.querySelectorAll('.chips').forEach(c => c.querySelectorAll('button').forEach(b => b.classList.toggle('on', ex[c.dataset.a] === b.dataset.v)));
        const w = walk(TREE, ex), lit = pathNodes(w.p);
        el.querySelector('.treeh').innerHTML = treeHtml(TREE, lit, '', { dim: true, mark: w.label !== null ? '◀' : '' });
        const k = w.label !== null ? P.findIndex(p => p.p === w.p) : -1, sup = k >= 0 ? support(P[k].conds) : [];
        el.querySelector('.zv').innerHTML = w.label === null
          ? `<div class="zverdict z-bad">${L2(`❌ <b>Not safe:</b> the node <b>${w.steps[w.steps.length - 1].attr}?</b> has no branch for "${w.steps[w.steps.length - 1].value}" (${w.stuck === 'missing' ? 'the value is missing' : 'a value never seen in training'}). The tree cannot reach a leaf. Real systems use the most common value at that node, or send the example down every branch with weights (C4.5).`, `❌ <b>Safe illa:</b> <b>${w.steps[w.steps.length - 1].attr}?</b> node-la "${w.steps[w.steps.length - 1].value}"-ku branch illa (${w.stuck === 'missing' ? 'value missing' : 'training-la paakkaadha value'}). Tree leaf-ku poga mudiyaadhu. Real systems anga adhigama varra value-va use pannum, illa ella branch-laiyum weight-oda anuppum (C4.5).`)}</div>`
          : sup.length >= 3 ? `<div class="zverdict z-ok">${L2(`✅ <b>Safe:</b> ${sup.length} training days (${sup.map(([, i]) => 'D' + (i + 1)).join(', ')}) reach this leaf and all say <b>${w.label}</b>.`, `✅ <b>Safe:</b> ${sup.length} training days (${sup.map(([, i]) => 'D' + (i + 1)).join(', ')}) indha leaf-ku varudhu, ellam <b>${w.label}</b> solludhu.`)}</div>`
          : `<div class="zverdict z-mid">${L2(`⚠ <b>Careful:</b> only ${sup.length} training days (${sup.map(([, i]) => 'D' + (i + 1)).join(', ')}) reach this leaf. The answer <b>${w.label}</b> rests on very little evidence.`, `⚠ <b>Care-aa:</b> ${sup.length} training days (${sup.map(([, i]) => 'D' + (i + 1)).join(', ')}) mattum dhaan indha leaf-ku varudhu. <b>${w.label}</b> answer-ku evidence romba kammi.`)}</div>`;
        const yesP = P.filter(p => p.label === 'Yes');
        const br = yesP.map(p => { const vals = p.conds.map(([a, v]) => ex[a] === v); return { tex: ruleTex(p.conds), vals, ok: vals.every(Boolean) }; });
        const anyYes = br.some(b => b.ok);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${w.label === null ? '?' : 'Play = ' + w.label}</div>
          <p class="stepinfo">${L2('Path', 'Path')}: ${w.steps.map(s => `${s.attr} = ${s.value}`).join(' → ')}${w.label !== null ? ' → <b>' + w.label + '</b>' : ' → ✗'}</p>
          ${w.label !== null ? `<p><code>${ruleText(P[k].conds, w.label)}</code></p>` : ''}
          <p class="stepinfo">${L2('The Yes formula, bracket by bracket:', 'Yes formula, bracket by bracket:')}</p>
          ${br.map(b => tex(`${b.tex} = ${b.vals.map(v => v ? '\\text{T}' : '\\text{F}').join(' \\wedge ')} = ${b.ok ? '\\textcolor{#0f766e}{\\text{T}}' : '\\textcolor{#c9403a}{\\text{F}}'}`)).join('')}
          ${tex(`\\text{Yes} = ${br.map(b => b.ok ? '\\text{T}' : '\\text{F}').join(' \\vee ')} = ${anyYes ? '\\text{T}' : '\\text{F}'}`)}
          <p class="stepinfo">${w.label === null ? L2('The formula treats an unknown value as "not equal", so it says No here; the tree itself is stuck.', 'Theriyaadha value-va formula "equal illa" nu eduthukkum, so inga No sollum; tree-ye stuck aagidum.') : L2('The formula and the walk always agree.', 'Formula-um walk-um eppovum agree pannum.')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>#</th><th>${L2('rule', 'rule')}</th><th>${L2('training days', 'training days')}</th><th>zone</th></tr>${P.map((p, i) => { const s = support(p.conds); return `<tr class="${i === k ? 'cur' : ''}"><td>R${i + 1}</td><td><code>${ruleText(p.conds, p.label)}</code></td><td>${s.map(([, j]) => 'D' + (j + 1)).join(', ')} (${s.length})</td><td>${s.length >= 3 ? '✅' : '⚠'}</td></tr>`; }).join('')}<tr class="${k < 0 ? 'cur' : ''}"><td>—</td><td>${L2('unseen / missing value', 'paakkaadha / missing value')}</td><td>0</td><td>❌</td></tr></table>`;
      };
      el.querySelectorAll('.chips').forEach(c => c.querySelectorAll('button').forEach(b => b.onclick = () => { ex[c.dataset.a] = b.dataset.v; go(); }));
      go();
    } },

  { t: 'Boolean function builder', tag: 'Truth table ↔ tree',
    intro: { word: 'Boolean function and its smallest tree', plain: 'Fill the answer column of a truth table with two inputs A and B. The tool draws the smallest decision tree for it and reads the tree back as a formula.',
      maths: `There are ${T(R`2^{2^2} = 16`)} functions of two inputs. A tree splits on one input; a branch becomes a leaf when all its rows agree. Leaves: 1 (constant), 2 (one input), 3 (AND-like) or 4 (XOR-like).`,
      ml: 'A small tree means the function is simple for a tree learner. XOR-like functions need full trees, and greedy learners (ID3) find them hard because no single attribute looks useful at first.',
      eg: 'Output column 0, 1, 1, 0 is XOR: 4 leaves, formula (¬A ∧ B) ∨ (A ∧ ¬B).',
      tg: { plain: 'A, B rendu inputs irukura truth table-oda answer column-a fill pannunga. Tool adhukkaana chinna decision tree-a varainju, tree-a thirumba formula-vaa padikkum.',
        maths: `Rendu inputs-ku ${T(R`2^{2^2} = 16`)} functions. Tree oru input-aal split pannum; oru branch-la ella rows-um agree pannaa adhu leaf. Leaves: 1 (constant), 2 (oru input), 3 (AND maadhiri), 4 (XOR maadhiri).`,
        ml: 'Chinna tree na tree learner-ku andha function easy. XOR maadhiri functions-ku full tree venum; greedy learners (ID3)-ku kashtam, yenna modhalla endha oru attribute-um useful-aa theriyaadhu.',
        eg: 'Output column 0, 1, 1, 0 = XOR: 4 leaves, formula (¬A ∧ B) ∨ (A ∧ ¬B).' } },
    say: 'Click an output cell to flip it between 0 and 1, or pick a named function. Watch the tree, the formula, the number of leaves and the zone. The impact table lists all 16 functions.',
    say_tg: 'Output cell-a click panni 0 / 1 maathunga, illa per irukura function-a choose pannunga. Tree, formula, leaves ennikkai, zone — paarunga. Impact table 16 functions-ayum list pannum.',
    widget(el){
      const NAMES = { '0000': 'FALSE', '0001': 'A ∧ B (AND)', '0010': 'A ∧ ¬B', '0011': 'A', '0100': '¬A ∧ B', '0101': 'B', '0110': 'A ⊕ B (XOR)', '0111': 'A ∨ B (OR)', '1000': '¬(A ∨ B) (NOR)', '1001': 'A ↔ B (XNOR)', '1010': '¬B', '1011': 'A ∨ ¬B', '1100': '¬A', '1101': '¬A ∨ B', '1110': '¬(A ∧ B) (NAND)', '1111': 'TRUE' };
      const PRE = [['AND', '0001'], ['OR', '0111'], ['XOR', '0110'], ['A ∧ ¬B', '0010'], ['NAND', '1110'], ['A', '0011']];
      let f = [0, 1, 1, 0];
      const sub = (fa) => fa[0] === fa[1] ? String(fa[0]) : null;
      const best = g => {
        if (g.every(x => x === g[0])) return String(g[0]);
        const mk = (V, W, idx) => { const t = {}; t[V] = {}; [0, 1].forEach(a => { const h = idx(a); const c = sub(h); t[V][a] = c !== null ? c : { [W]: { 0: String(h[0]), 1: String(h[1]) } }; }); return t; };
        const tA = mk('A', 'B', a => [g[2 * a], g[2 * a + 1]]), tB = mk('B', 'A', b => [g[b], g[2 + b]]);
        return nLeaves(tB) < nLeaves(tA) ? tB : tA;
      };
      const formula = t => { if (isLeaf(t)) return t === '1' ? '1' : '0'; const ps = pathsOf(t).filter(p => p.label === '1'); return ps.length ? ps.map(p => ps.length > 1 && p.conds.length > 1 ? `(${boolTex(p.conds)})` : boolTex(p.conds)).join(' \\vee ') : '0'; };
      el.innerHTML = `<div class="chips">${PRE.map(([n, b]) => `<button data-b="${b}">${n}</button>`).join('')}</div><div class="mlgrid"><div><div class="tth"></div><p class="stepinfo">${L2('Click a value in the f column to flip it.', 'f column-la oru value-va click panni maathunga.')}</p></div><div><div class="treeh"></div><div class="zv"></div><div class="mlwork"></div></div></div>
        <div class="zlegend"><span class="z-ok">✅ ${L2('1–2 leaves: settled by at most one question', '1–2 leaves: adhigabatcham oru question-la mudivu')}</span><span class="z-mid">⚠ ${L2('3 leaves: one branch needs the second input', '3 leaves: oru branch-ku rendaavadhu input venum')}</span><span class="z-bad">❌ ${L2('4 leaves: full tree, the first question alone tells nothing', '4 leaves: full tree, first question mattum onnum sollaadhu')}</span></div>
        <div class="outlab">${L2('All 16 boolean functions of A, B (impact table)', 'A, B-oda 16 boolean functions-um (impact table)')}</div><div class="imp"></div>`;
      const go = () => {
        const key = f.join(''), t = best(f), L = nLeaves(t);
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', b.dataset.b === key));
        el.querySelector('.tth').innerHTML = `<table class="t mini mat"><tr><th>A</th><th>B</th><th>f</th></tr>${[[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b], i) => `<tr><td>${a}</td><td>${b}</td><td><button class="btn" data-i="${i}" style="min-width:40px;font-weight:700;color:${f[i] ? 'var(--acc)' : 'var(--red)'}">${f[i]}</button></td></tr>`).join('')}</table>`;
        el.querySelectorAll('.tth button').forEach(b => b.onclick = () => { const i = +b.dataset.i; f[i] = 1 - f[i]; go(); });
        el.querySelector('.treeh').innerHTML = isLeaf(t) ? `<div class="tree"><div class="tnode leaf ${t === '1' ? 'yes' : 'no'}">${t}</div></div>` : treeHtml(t);
        el.querySelector('.zv').innerHTML = L <= 2 ? `<div class="zverdict z-ok">${L2(`✅ <b>Easy</b> (${L} leaf${L > 1 ? 'ves' : ''}): ${L === 1 ? 'a constant, no question needed' : 'one question decides everything'}.`, `✅ <b>Easy</b> (${L} leaves): ${L === 1 ? 'constant, question-e venaam' : 'oru question-laye ellam mudivu'}.`)}</div>`
          : L === 3 ? `<div class="zverdict z-mid">${L2('⚠ <b>Medium</b> (3 leaves): one branch is settled at once, the other must ask the second input.', '⚠ <b>Medium</b> (3 leaves): oru branch udane mudivu, innonnu rendaavadhu input kekkanum.')}</div>`
          : `<div class="zverdict z-bad">${L2('❌ <b>Hardest</b> (4 leaves): knowing one input tells nothing; every path must ask both. A greedy learner sees zero gain at the root.', '❌ <b>Romba kashtam</b> (4 leaves): oru input therinjaa onnum theriyaadhu; ovvoru path-um rendaiyum kekkanum. Greedy learner root-la zero gain paakkum.')}</div>`;
        const idx = parseInt(key, 2);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${NAMES[key]}</div>${tex(`f = ${formula(t)}`)}
          <p class="stepinfo">${L2(`Leaves = rules = ${L}; internal nodes = ${nInternal(t)}; depth = ${depthOf(t)}. Output column ${key} is function number ${idx} of 2^(2^2) = 16.`, `Leaves = rules = ${L}; internal nodes = ${nInternal(t)}; depth = ${depthOf(t)}. Output column ${key} = 16-la function number ${idx}.`)}</p>`;
        const all = Array.from({ length: 16 }, (_, i) => i.toString(2).padStart(4, '0'));
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>f(00) f(01) f(10) f(11)</th><th>${L2('function', 'function')}</th><th>${L2('leaves', 'leaves')}</th><th>zone</th></tr>${all.map(b => { const l = nLeaves(best(b.split('').map(Number))); return `<tr class="${b === key ? 'cur' : ''}"><td>${b.split('').join(' ')}</td><td>${NAMES[b]}</td><td>${l}</td><td>${l <= 2 ? '✅' : l === 3 ? '⚠' : '❌'}</td></tr>`; }).join('')}</table><p class="stepinfo">${L2('Count: 2 functions need 1 leaf, 4 need 2, 8 need 3, and only 2 (XOR, XNOR) need 4.', 'Count: 2 functions-ku 1 leaf, 4-ku 2, 8-ku 3, 2 mattum (XOR, XNOR) 4 leaves.')}</p>`;
      };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { f = b.dataset.b.split('').map(Number); go(); });
      go();
    } },

  { t: 'Growth of 2^(2ⁿ)', tag: 'Counting',
    intro: { word: 'Number of boolean functions', plain: 'Each new yes/no attribute doubles the rows of the truth table, and squares the number of possible functions. It explodes very fast.',
      maths: `${T(R`\#\text{rows} = 2^n`)}, ${T(R`\#\text{functions} = 2^{2^n}`)}, and ${T(R`2^{2^{n+1}} = (2^{2^n})^2`)}. We plot the number of <b>digits</b>, ${T(R`\log_{10} 2^{2^n} = 2^n \log_{10} 2`)}.`,
      ml: 'Decision trees can represent all of these functions (a complete hypothesis space). No learner can try them all, so ID3 searches greedily and prefers small trees.',
      eg: 'n = 4: 16 rows, 65 536 functions. n = 6: 64 rows, about 1.84 × 10¹⁹ functions (20 digits).',
      tg: { plain: 'Ovvoru pudhu yes/no attribute-um truth table rows-a double pannum, possible functions-a square pannum. Romba vegamaa vedikkum.',
        maths: `${T(R`\#\text{rows} = 2^n`)}, ${T(R`\#\text{functions} = 2^{2^n}`)}, ${T(R`2^{2^{n+1}} = (2^{2^n})^2`)}. Graph-la <b>digits</b> ennikkai: ${T(R`2^n \log_{10} 2`)}.`,
        ml: 'Decision trees indha ella functions-ayum represent pannum (complete hypothesis space). Endha learner-um ellathaiyum try panna mudiyaadhu, so ID3 greedy-aa thedum, chinna trees-a prefer pannum.',
        eg: 'n = 4: 16 rows, 65 536 functions. n = 6: 64 rows, kittatthatta 1.84 × 10¹⁹ functions (20 digits).' } },
    say: 'Move <b>n</b>, the number of boolean attributes. The point shows how many digits the number of functions has; the zone says whether you could still list them all. Then take the tour for the derivation.',
    say_tg: '<b>n</b>-a (boolean attributes ennikkai) nagatthunga. Point functions ennikkai-ku evlo digits nu kaattum; zone ellathaiyum list panna mudiyumaa nu sollum. Appuram tour-la derivation paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('n ≤ 3: you can list every function', 'n ≤ 3: ella function-ayum list pannalaam')}</span><span class="z-mid">⚠ ${L2('n = 4, 5: only a computer can list them', 'n = 4, 5: computer mattum list pannum')}</span><span class="z-bad">❌ ${L2('n ≥ 6: impossible to try them all', 'n ≥ 6: ellathaiyum try panna mudiyaadhu')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when n grows (impact table)', 'n yerum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const dig = n => Math.pow(2, n) * Math.log10(2);
      const big = n => n <= 6 ? (2n ** (2n ** BigInt(n))).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : (() => { const e = Math.floor(dig(n)); return `${Math.pow(10, dig(n) - e).toFixed(3)} × 10^${e}`; })();
      const BANDS = [{ x1: 1, x2: 3.5, color: '#0f766e', label: '✅' }, { x1: 3.5, x2: 5.5, color: '#d97706', label: '⚠' }, { x1: 5.5, x2: 8, color: '#c9403a', label: '❌' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [1, 8], y: [0, 80], xlabel: 'n = number of boolean attributes', ylabel: 'digits in 2^(2^n)', fns: [{ f: dig, color: '#6d4bc2', width: 3 }], bands: BANDS });
      let n = 3;
      const go = () => {
        pl.draw({ points: [1, 2, 3, 4, 5, 6, 7, 8].map(k => ({ x: k, y: dig(k), r: k === n ? 7 : 4, color: k === n ? '#d97706' : '#98a2b3', label: k === n ? `${Math.floor(dig(k)) + 1} digits` : '' })) });
        el.querySelector('.zv').innerHTML = n <= 3 ? `<div class="zverdict z-ok">${L2(`✅ <b>Small:</b> ${big(n)} functions. You could write every truth table on paper.`, `✅ <b>Chinnadhu:</b> ${big(n)} functions. Ella truth table-um paper-la ezhudhalaam.`)}</div>`
          : n <= 5 ? `<div class="zverdict z-mid">${L2(`⚠ <b>Large:</b> ${big(n)} functions. A computer can still list them, a person cannot.`, `⚠ <b>Periyadhu:</b> ${big(n)} functions. Computer list pannum, manushan mudiyaadhu.`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ <b>Astronomical:</b> about ${big(n).split(' ').slice(0, 3).join(' ')}… (${Math.floor(dig(n)) + 1} digits). No computer can try them all; a learner must search cleverly and prefer simple trees.`, `❌ <b>Kanakku illaadha alavu:</b> kittatthatta ${Math.floor(dig(n)) + 1} digits. Endha computer-um ellathaiyum try panna mudiyaadhu; learner smart-aa thedanum, simple trees-a prefer pannanum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">2^(2^${n})</div>${tex(`\\#\\text{rows} = 2^{${n}} = ${Math.pow(2, n)}`)}${tex(`\\#\\text{functions} = 2^{${Math.pow(2, n)}}`)}<p class="stepinfo">= ${big(n)}</p>${n > 1 ? tex(`\\text{check: } \\left(2^{2^{${n - 1}}}\\right)^2 = 2^{2 \\cdot ${Math.pow(2, n - 1)}} = 2^{${Math.pow(2, n)}}\\ \\checkmark`) : ''}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>n</th><th>${L2('rows 2ⁿ', 'rows 2ⁿ')}</th><th>${L2('functions 2^(2ⁿ)', 'functions 2^(2ⁿ)')}</th><th>${L2('digits', 'digits')}</th><th>zone</th></tr>${[1, 2, 3, 4, 5, 6, 7, 8].map(k => `<tr class="${k === n ? 'cur' : ''}"><td>${k}</td><td>${Math.pow(2, k)}</td><td>${big(k)}</td><td>${Math.floor(dig(k)) + 1}</td><td>${k <= 3 ? '✅' : k <= 5 ? '⚠' : '❌'}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'n (attributes)', min: 1, max: 8, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · n = 1: two rows.</b> A is 0 or 1. The output column has 2 cells, so 2² = 4 functions: always 0, A, ¬A, always 1.', '<b>1 · n = 1: rendu rows.</b> A 0 illa 1. Output column-la 2 cells, so 2² = 4 functions: eppovum 0, A, ¬A, eppovum 1.'), tex: R`2^{2^1} = 2^2 = 4`,
          draw: { points: [{ x: 1, y: dig(1), label: '4 (1 digit)' }] } },
        { t: L2('<b>2 · Rows double.</b> Each new attribute can be 0 or 1 for every old row: 2, 4, 8, 16 … rows.', '<b>2 · Rows double aagum.</b> Ovvoru pudhu attribute-um ovvoru pazhaya row-kkum 0 illa 1: 2, 4, 8, 16 … rows.'), tex: R`\#\text{rows} = 2^n`,
          draw: { points: [1, 2, 3, 4].map(k => ({ x: k, y: dig(k), label: `${Math.pow(2, k)} rows` })) } },
        { t: L2('<b>3 · Functions = ways to fill the column.</b> Each of the 2ⁿ rows gets 0 or 1 independently.', '<b>3 · Functions = column-a fill panra vazhigal.</b> 2ⁿ rows-la ovvonnukkum thani-yaa 0 illa 1.'), tex: R`\#\text{functions} = 2 \times 2 \times \cdots \times 2 = 2^{2^n}`,
          draw: { points: [{ x: 2, y: dig(2), label: '16' }, { x: 3, y: dig(3), label: '256' }] } },
        { t: L2('<b>4 · One more attribute squares the count.</b> The digits double each step: that is why the curve bends up so sharply.', '<b>4 · Innoru attribute count-a square pannum.</b> Ovvoru step-layum digits double aagum: adhanaala dhaan curve ivlo vegamaa mela valayudhu.'), tex: R`2^{2^{n+1}} = \left(2^{2^n}\right)^2,\qquad 256^2 = 65\,536`,
          draw: { points: [{ x: 3, y: dig(3), label: '256' }, { x: 4, y: dig(4), label: '65 536' }, { x: 5, y: dig(5), label: '4.3 × 10⁹' }] } },
        { t: L2('<b>5 · n = 6 already has 20 digits.</b> 2⁶⁴ ≈ 1.84 × 10¹⁹, more than the grains of rice anyone could count. n = 8 has 78 digits.', '<b>5 · n = 6-ke 20 digits.</b> 2⁶⁴ ≈ 1.84 × 10¹⁹. n = 8-ku 78 digits.'), tex: R`2^{64} \approx 1.84 \times 10^{19},\qquad 2^{256} \approx 1.16 \times 10^{77}`,
          draw: { points: [{ x: 6, y: dig(6), label: '20 digits' }, { x: 8, y: dig(8), label: '78 digits', left: true }] } },
        { t: L2('<b>6 · What it means for learning.</b> A decision tree can represent every one of these functions (complete space). With 14 training days we cannot pin down one function among 2^36 Play Tennis concepts by trying them all: we need a smart search and a bias towards small trees (Topics 12–14).', '<b>6 · Learning-ku idhu enna artham.</b> Decision tree indha ella function-ayum represent pannum (complete space). 14 training days vechu 2^36 Play Tennis concepts-la onna ellathaiyum try panni kandupidikka mudiyaadhu: smart search-um chinna trees pakkam bias-um venum (Topics 12–14).'), tex: R`3 \cdot 3 \cdot 2 \cdot 2 = 36 \text{ days} \Rightarrow 2^{36} = 68\,719\,476\,736 \text{ concepts}`,
          draw: { points: [{ x: Math.log2(36), y: 36 * Math.log10(2), label: '2^36: 11 digits' }] } },
      ], { title: L2('How the count grows on this graph (the derivation, step by step)', 'Indha graph-la count epdi valarudhu (derivation, step by step)'), onEnd: go });
    } },

  { t: 'Depth and leaves calculator', tag: 'Tree size',
    intro: { word: 'Depth, leaves and examples per leaf', plain: 'A deeper tree can have many more leaves. But every leaf needs training examples to back it up; if there are more leaves than examples, the tree is just memorising.',
      maths: `${T(R`L_{\max} = b^{\,d}`)}, ${T(R`\#\text{internal}_{\max} = 1 + b + \cdots + b^{d-1} = \frac{b^d - 1}{b - 1}`)}, examples per leaf ${T(R`= N / L`)}.`,
      ml: 'Limiting depth (max_depth in scikit-learn) keeps enough examples in each leaf, which helps the tree work on new data (overfitting and pruning come in Topic 15).',
      eg: 'Binary tree (b = 2), depth 3: at most 8 leaves and 7 internal nodes. With N = 14 days, 14 / 8 = 1.75 examples per leaf.',
      tg: { plain: 'Deep-aana tree-ku romba adhiga leaves irukkalaam. Aana ovvoru leaf-kkum training examples support venum; examples-a vida leaves adhigam-na tree mugappaadam pannudhu, avlo dhaan.',
        maths: `${T(R`L_{\max} = b^{\,d}`)}, ${T(R`\#\text{internal}_{\max} = \frac{b^d - 1}{b - 1}`)}, oru leaf-ku examples ${T(R`= N / L`)}.`,
        ml: 'Depth-a limit pannaa (scikit-learn max_depth) ovvoru leaf-layum podhumaana examples irukkum; pudhu data-la tree nalla work aagum (overfitting, pruning Topic 15-la).',
        eg: 'Binary tree (b = 2), depth 3: adhigabatcham 8 leaves, 7 internal nodes. N = 14 days-na 14 / 8 = 1.75 examples per leaf.' } },
    say: 'Choose the branching factor <b>b</b>, the depth <b>d</b> and the number of training examples <b>N</b>. The curve is the most leaves a tree of each depth can have; the coloured bands compare it with N. Take the tour for the derivations.',
    say_tg: 'Branching factor <b>b</b>, depth <b>d</b>, training examples <b>N</b> choose pannunga. Curve = ovvoru depth-kkum adhigabatcha leaves; colour bands adha N-oda compare pannum. Derivations-ku tour paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('5 or more examples per leaf', 'oru leaf-ku 5 illa adhiga examples')}</span><span class="z-mid">⚠ ${L2('1 to 5 examples per leaf: careful', '1–5 examples per leaf: care-aa')}</span><span class="z-bad">❌ ${L2('more leaves than examples: memorising', 'examples-a vida leaves adhigam: mugappaadam')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Depth by depth (impact table)', 'Depth by depth (impact table)')}</div><div class="imp"></div>`;
      let b = 3, d = 2, N = 14;
      const host = el.querySelector('.plothost');
      let pl = null;
      const opts = () => { const top = Math.max(1.3 * N, 1.15 * Math.pow(b, d), 8); return { x: [0, 6], y: [0, top], xlabel: 'depth d', ylabel: 'leaves', fns: [{ f: x => Math.pow(b, x), color: '#2e44b8', width: 3 }], hbands: [{ y1: 0, y2: N / 5, color: '#0f766e', label: '✅' }, { y1: N / 5, y2: N, color: '#d97706', label: '⚠' }, { y1: N, y2: top, color: '#c9403a', label: '❌' }], hlines: [{ y: N, label: `N = ${N}` }] }; };
      const zone = L => N / L >= 5 ? 'ok' : L <= N ? 'mid' : 'bad';
      const go = () => {
        const L = Math.pow(b, d), I = b === 1 ? d : (L - 1) / (b - 1), per = N / L, z = zone(L);
        pl = MK.plot(host, opts());
        pl.draw({ points: [{ x: d, y: L, label: `${L} leaves` }].concat(b === 3 && d === 2 ? [{ x: 2, y: 5, color: '#0f766e', label: 'Play Tennis: 5', left: true }] : []) });
        el.querySelector('.zv').innerHTML = z === 'ok' ? `<div class="zverdict z-ok">${L2(`✅ <b>Safe:</b> even a full tree leaves ${per.toFixed(2)} examples per leaf (≥ 5), so each leaf is backed by evidence.`, `✅ <b>Safe:</b> full tree-la kooda oru leaf-ku ${per.toFixed(2)} examples (≥ 5), so ovvoru leaf-kkum evidence irukku.`)}</div>`
          : z === 'mid' ? `<div class="zverdict z-mid">${L2(`⚠ <b>Careful:</b> a full tree has only ${per.toFixed(2)} examples per leaf. Some leaves will rest on 1 or 2 examples (like the Sunny–Normal leaf with D9, D11).`, `⚠ <b>Care-aa:</b> full tree-la oru leaf-ku ${per.toFixed(2)} examples mattum. Sila leaves 1 illa 2 examples mela dhaan nikkum (Sunny–Normal leaf D9, D11 maadhiri).`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ <b>Not safe:</b> ${L} possible leaves but only ${N} examples. Many leaves would be empty or hold one example: the tree memorises instead of learning. Limit the depth.`, `❌ <b>Safe illa:</b> ${L} possible leaves, aana ${N} examples mattum. Niraiya leaves kaali-yaa illa oru example-oda irukkum: tree kathukkaama mugappaadam pannum. Depth-a limit pannunga.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">L ≤ ${L}</div>${tex(`L_{\\max} = b^{d} = ${b}^{${d}} = ${L}`)}${tex(`\\#\\text{internal}_{\\max} = \\frac{${b}^{${d}} - 1}{${b} - 1} = ${I}`)}${tex(`\\#\\text{nodes}_{\\max} = ${L} + ${I} = ${L + I},\\quad \\#\\text{rules}_{\\max} = ${L}`)}${tex(`\\frac{N}{L} = \\frac{${N}}{${L}} = ${per.toFixed(2)} \\text{ examples per leaf}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>d</th><th>${L2('max leaves', 'max leaves')}</th><th>${L2('max internal', 'max internal')}</th><th>N / L</th><th>zone</th></tr>${[0, 1, 2, 3, 4, 5, 6].map(k => { const l = Math.pow(b, k), z2 = zone(l); return `<tr class="${k === d ? 'cur' : ''}"><td>${k}</td><td>${l}</td><td>${(l - 1) / (b - 1)}</td><td>${(N / l).toFixed(2)}</td><td>${z2 === 'ok' ? '✅' : z2 === 'mid' ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'b (branches per node)', min: 2, max: 4, step: 1, value: b, fmt: v => String(v), onInput: v => { b = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'd (depth)', min: 0, max: 6, step: 1, value: d, fmt: v => String(v), onInput: v => { d = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'N (training examples)', min: 5, max: 200, step: 1, value: N, fmt: v => String(v), onInput: v => { N = v; go(); } });
      go();
      const tp = { draw: o => { if (pl) pl.draw(o); } };
      MK.tour(el.querySelector('.tourh'), tp, [
        { t: L2('<b>1 · Depth 0: one leaf.</b> A tree with no question just predicts one class for everybody.', '<b>1 · Depth 0: oru leaf.</b> Question illaadha tree ellarukkum ore class predict pannum.'), tex: R`d = 0 \Rightarrow L = b^0 = 1`,
          draw: { points: [{ x: 0, y: 1, label: '1 leaf' }] } },
        { t: L2('<b>2 · Each level multiplies by b.</b> Every leaf can be replaced by a question with b branches.', '<b>2 · Ovvoru level-um b-aal multiply.</b> Ovvoru leaf-ayum b branches irukura question-aa maathalaam.'), tex: R`1 \to b \to b^2 \to \cdots \to b^d`,
          draw: { points: [0, 1, 2, 3].map(k => ({ x: k, y: Math.pow(b, k), label: String(Math.pow(b, k)) })) } },
        { t: L2('<b>3 · Internal nodes: a geometric series.</b> Levels 0 to d − 1 are full of questions.', '<b>3 · Internal nodes: geometric series.</b> Levels 0 muthal d − 1 varaikkum ellam questions.'), tex: R`1 + b + \cdots + b^{d-1} = \frac{b^d - 1}{b - 1}\quad (b = 2: 2^d - 1)`,
          draw: { points: [{ x: d, y: Math.pow(b, d), label: `${Math.pow(b, d)} leaves` }] } },
        { t: L2('<b>4 · Play Tennis.</b> b = 3 (Outlook), d = 2: at most 9 leaves, but the real tree has only 5, because Overcast stops early and Humidity, Wind have 2 values.', '<b>4 · Play Tennis.</b> b = 3 (Outlook), d = 2: adhigabatcham 9 leaves, aana unmaiyaana tree-la 5 dhaan; Overcast seekiram nikkudhu, Humidity, Wind-ku 2 values.'), tex: R`L = 5 \le 3^2 = 9`,
          draw: { points: [{ x: 2, y: 9, label: 'max 9' }, { x: 2, y: 5, color: '#0f766e', label: 'actual 5', left: true }] } },
        { t: L2('<b>5 · Compare with N.</b> With N = 14 days, 5 leaves give 2.8 days per leaf (⚠). A depth-6 binary tree has 64 leaves: far more than 14 days (❌).', '<b>5 · N-oda compare.</b> N = 14 days, 5 leaves → oru leaf-ku 2.8 days (⚠). Depth-6 binary tree-ku 64 leaves: 14 days-a vida romba adhigam (❌).'), tex: R`\tfrac{14}{5} = 2.8,\qquad 2^6 = 64 > 14`,
          draw: { points: [{ x: 2, y: 5, label: '14/5 = 2.8' }] } },
      ], { title: L2('How the size formulas work on this graph', 'Size formulas indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Solve it by hand: your tree', tag: 'Exam working',
    intro: { word: 'Reading any tree: nodes, leaves, depth, rules, formula', plain: 'Type any tree in a short text form. The tool does the exam working: it lists the internal nodes and leaves, finds the depth, writes every rule and the formula for one class.',
      maths: 'Write a node as <code>Attribute(value: child, value: child)</code> and a leaf as a word. Rules = leaves; depth = questions on the longest path; formula = OR over the paths to the class of the AND of their tests.',
      ml: 'This is exactly what <code>export_text</code> in scikit-learn prints, and what you write when the exam says "convert the tree into rules".',
      eg: 'Outlook(Sunny: Humidity(High: No, Normal: Yes), Overcast: Yes, Rain: Wind(Strong: No, Weak: Yes)) → 3 internal, 5 leaves, depth 2, 5 rules.',
      tg: { plain: 'Endha tree-vaiyum chinna text form-la type pannunga. Tool exam working pannum: internal nodes, leaves list, depth, ovvoru rule, oru class-ku formula.',
        maths: 'Node-a <code>Attribute(value: child, value: child)</code>-aa, leaf-a oru word-aa ezhudhunga. Rules = leaves; depth = neelamaana path-la questions; formula = class-ku pora paths-oda tests AND, adhellam OR.',
        ml: 'scikit-learn <code>export_text</code> print panradhum idhe dhaan; exam-la "tree-a rules-aa maathu" nu kettaa neenga ezhudhuradhum idhe.',
        eg: 'Outlook(Sunny: Humidity(High: No, Normal: Yes), Overcast: Yes, Rain: Wind(Strong: No, Weak: Yes)) → 3 internal, 5 leaves, depth 2, 5 rules.' } },
    say: 'Edit the tree text (or pick an example), and choose the class for the formula. Every step of the working appears below, ready to copy into your answer.',
    say_tg: 'Tree text-a maathunga (illa oru example choose pannunga), formula-ku class choose pannunga. Working-oda ovvoru step-um keezha varum, unga answer-la copy panna ready.',
    widget(el){
      const EXS = [['Play Tennis', 'Outlook(Sunny: Humidity(High: No, Normal: Yes), Overcast: Yes, Rain: Wind(Strong: No, Weak: Yes))'], ['A ∧ B', 'A(0: 0, 1: B(0: 0, 1: 1))'], ['A ⊕ B', 'A(0: B(0: 0, 1: 1), 1: B(0: 1, 1: 0))'], ['A ∨ (B ∧ C)', 'A(1: 1, 0: B(0: 0, 1: C(0: 0, 1: 1)))'], ['Loan', 'Job(No: Reject, Yes: Credit(Good: Approve, Poor: Income(High: Approve, Low: Reject)))']];
      const parse = s => {
        let i = 0;
        const ws = () => { while (i < s.length && /\s/.test(s[i])) i++; };
        const word = () => { ws(); const j = i; while (i < s.length && /[^(),:\s]/.test(s[i])) i++; if (j === i) throw new Error(`a name was expected at character ${i + 1}`); return s.slice(j, i); };
        const node = () => { const w = word(); ws(); if (s[i] !== '(') return w; i++; const br = {}; for (;;){ const v = word(); ws(); if (s[i] !== ':') throw new Error(`":" was expected after "${v}"`); i++; br[v] = node(); ws(); if (s[i] === ',') { i++; continue; } if (s[i] === ')') { i++; break; } throw new Error(`"," or ")" was expected at character ${i + 1}`); } return { [w]: br }; };
        const t = node(); ws(); if (i < s.length) throw new Error('there is extra text after the tree'); return t;
      };
      el.innerHTML = `<div class="chips">${EXS.map(([n], k) => `<button data-k="${k}">${n}</button>`).join('')}</div><textarea class="tin" rows="3" style="width:100%;font-family:var(--mono);font-size:.92em;padding:8px;border-radius:8px;border:1px solid var(--line)">${EXS[0][1]}</textarea>
        <div class="mlgrid"><div class="treeh"></div><div><label class="stepinfo">${L2('Formula for class', 'Formula-ku class')} <select class="cls"></select></label><div class="zv"></div></div></div><div class="mlwork"></div>
        <div class="zlegend"><span class="z-ok">✅ ${L2('up to 8 rules: easy to read and explain', '8 rules varaikkum: padikka, explain panna easy')}</span><span class="z-mid">⚠ ${L2('9–20 rules: readable with care', '9–20 rules: care-aa padikkalaam')}</span><span class="z-bad">❌ ${L2('more than 20 rules: too big to explain', '20-ku mela rules: explain panna romba periyadhu')}</span></div>
        <div class="outlab">${L2('Size of your tree (impact table)', 'Unga tree size (impact table)')}</div><div class="imp"></div>`;
      const ta = el.querySelector('.tin'), sel = el.querySelector('.cls');
      let cls = null;
      const go = () => {
        const box = el.querySelector('.mlwork');
        let t;
        try { t = parse(ta.value); } catch (e){ box.innerHTML = `<div class="warn">${L2('Cannot read the tree: ' + e.message + '. Use the form Attribute(value: child, value: child).', 'Tree-a padikka mudiyala: ' + e.message + '. Attribute(value: child, value: child) form use pannunga.')}</div>`; el.querySelector('.treeh').innerHTML = ''; el.querySelector('.imp').innerHTML = ''; el.querySelector('.zv').innerHTML = ''; return; }
        const P = pathsOf(t), labels = [...new Set(P.map(p => p.label))];
        if (!labels.includes(cls)) cls = labels.includes('Yes') ? 'Yes' : labels.includes('1') ? '1' : labels[0];
        sel.innerHTML = labels.map(l => `<option${l === cls ? ' selected' : ''}>${l}</option>`).join('');
        el.querySelector('.treeh').innerHTML = isLeaf(t) ? `<div class="tree"><div class="tnode leaf">${t}</div></div>` : treeHtml(t);
        const internals = []; const collect = (x, d) => { if (isLeaf(x)) return; internals.push([rootOf(x), d, kids(x).length]); kids(x).forEach(([, c]) => collect(c, d + 1)); }; collect(t, 0);
        const L = P.length, I = internals.length, D = depthOf(t), longest = P.reduce((a, p) => p.conds.length > a.conds.length ? p : a, P[0]);
        const binary = internals.every(x => x[2] === 2), mine = P.filter(p => p.label === cls);
        const isBool = P.every(p => p.conds.every(([, v]) => v === '0' || v === '1'));
        const term = p => isBool ? boolTex(p.conds) : ruleTex(p.conds);
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2('Internal nodes (attribute tests):', 'Internal nodes (attribute tests):')}</div><div class="mh-sm">${tex(`${internals.map(x => `\\text{${x[0]}}`).join(',\\ ') || '\\text{none}'} \\Rightarrow ${I}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Leaves (class labels), one rule each:', 'Leaves (class labels), ovvonnukkum oru rule:')}</div><div class="mh-sm">${tex(`${P.map(p => `\\text{${p.label}}`).join(',\\ ')} \\Rightarrow L = ${L}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Depth = questions on the longest path:', 'Depth = neelamaana path-la questions:')}</div><div class="mh-sm">${tex(`${longest.conds.map(c => `\\text{${c[0]}}`).concat([`\\text{${longest.label}}`]).join(' \\to ')} \\Rightarrow d = ${D}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Nodes and branches:', 'Nodes, branches:')}</div><div class="mh-sm">${tex(`${I} + ${L} = ${I + L} \\text{ nodes},\\quad ${I + L} - 1 = ${I + L - 1} \\text{ branches}${binary && I ? `,\\quad \\text{binary: } ${I} = ${L} - 1\\ \\checkmark` : ''}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('The rules:', 'Rules:')}</div><div class="mh-sm" style="padding:6px 12px">${P.map((p, k) => `<div><code>R${k + 1}: ${ruleText(p.conds, p.label, 'class')}</code></div>`).join('')}</div></li>`;
        h += `<li><div class="mh-st">${L2(`Formula for class ${cls} (OR of its ${mine.length} path${mine.length > 1 ? 's' : ''}):`, `Class ${cls}-ku formula (adhoda ${mine.length} paths-oda OR):`)}</div><div class="mh-sm">${tex(`\\text{class} = \\text{${cls}} \\iff ${mine.map(p => mine.length > 1 && p.conds.length > 1 ? `(${term(p)})` : term(p)).join(' \\vee ')}`)}</div></li></ol>`;
        box.innerHTML = h;
        el.querySelector('.zv').innerHTML = L <= 8 ? `<div class="zverdict z-ok">${L2(`✅ <b>${L} rules:</b> small enough to read and explain to a person.`, `✅ <b>${L} rules:</b> padikka, oruthar-kitta explain panna podhumaana chinnadhu.`)}</div>` : L <= 20 ? `<div class="zverdict z-mid">${L2(`⚠ <b>${L} rules:</b> still readable, with care.`, `⚠ <b>${L} rules:</b> care-aa padikkalaam.`)}</div>` : `<div class="zverdict z-bad">${L2(`❌ <b>${L} rules:</b> too many to explain; a simpler (pruned) tree is better.`, `❌ <b>${L} rules:</b> explain panna romba adhigam; simple (pruned) tree nalladhu.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('measure', 'measure')}</th><th>${L2('how to count', 'epdi count panradhu')}</th><th>${L2('value', 'value')}</th></tr>
          <tr><td>${L2('internal nodes', 'internal nodes')}</td><td>${L2('boxes that ask', 'kekkura boxes')}</td><td>${I}</td></tr><tr class="cur"><td>${L2('leaves = rules', 'leaves = rules')}</td><td>${L2('answer boxes', 'answer boxes')}</td><td>${L}</td></tr>
          <tr><td>${L2('depth', 'depth')}</td><td>${L2('questions on the longest path', 'neelamaana path-la questions')}</td><td>${D}</td></tr><tr><td>${L2('branches', 'branches')}</td><td>nodes − 1</td><td>${I + L - 1}</td></tr>
          <tr><td>${L2(`paths to ${cls}`, `${cls}-ku paths`)}</td><td>${L2('terms in the formula', 'formula-la terms')}</td><td>${mine.length}</td></tr></table>`;
      };
      ta.oninput = go; sel.onchange = () => { cls = sel.value; go(); };
      el.querySelectorAll('.chips button').forEach(bt => bt.onclick = () => { ta.value = EXS[+bt.dataset.k][1]; cls = null; go(); });
      go();
    } },
 ],

 examples: [
  { t: 'Classify new days with a nested dictionary', kind: 'Data written in the code',
    say: 'The Play Tennis tree is <b>written into the code</b> as a nested dictionary. <code>classify</code> looks at the attribute of the current node, takes the branch for the day\'s value and <b>calls itself</b> on the child until it reaches a leaf. Press <b>Trace step by step</b> and watch <code>tree</code>, <code>attr</code> and <code>value</code> change in each call.',
    say_tg: 'Play Tennis tree <b>code-laye</b> nested dictionary-aa ezhudhirukku. <code>classify</code> ippo irukura node-oda attribute-a paathu, day-oda value-ku branch-a eduthu, leaf varra varaikkum child mela <b>thannaiye call</b> pannum. <b>Trace step by step</b> press panni ovvoru call-layum <code>tree</code>, <code>attr</code>, <code>value</code> maaradha paarunga.',
    code: `${TREE_PY}

${CLASSIFY_PY}

day = {"Outlook": "Sunny", "Temp": "Hot", "Humidity": "High", "Wind": "Strong"}
print("D15 ->", classify(tree, day))
print("D16 ->", classify(tree, {"Outlook": "Overcast", "Temp": "Cool", "Humidity": "High", "Wind": "Strong"}))
print("D17 ->", classify(tree, {"Outlook": "Rain", "Temp": "Mild", "Humidity": "Normal", "Wind": "Weak"}))`,
    vars: [['tree', 'the (sub)tree handled by this call', 'first the whole dictionary, then the child on the chosen branch', 'the node you are standing on'], ['example', 'the day to classify (a dictionary attribute → value)', 'passed in; it never changes', 'D15 = (Sunny, Hot, High, Strong)'], ['attr', 'the attribute tested at this node', '<code>list(tree)[0]</code>: the only key of the node', 'Outlook, then Humidity'], ['value', "the day's value for attr", '<code>example[attr]</code>', 'Sunny, then High'], ['subtree', 'the child on that branch', '<code>tree[attr][value]</code>', '{Humidity: …}, then "No"']],
    vars_tg: [['indha call handle panra (sub)tree', 'modhalla full dictionary, appuram choose panna branch-oda child'], ['classify panna vendiya day (attribute → value dictionary)', 'ulla anuppurom; adhu maaradhu'], ['indha node test panra attribute', '<code>list(tree)[0]</code>: node-oda ore key'], ['attr-ku day-oda value', '<code>example[attr]</code>'], ['andha branch-la irukura child', '<code>tree[attr][value]</code>']],
    help: { problem: 'Classify D15 = (Sunny, Hot, High, Strong), D16 = (Overcast, Cool, High, Strong) and D17 = (Rain, Mild, Normal, Weak) with the Play Tennis tree.',
      formulas: [[R`\hat y = \text{leaf reached by following } A = x_A \text{ at every node}`, L2s('Classification by walking the tree.', 'Tree-la nadandhu classify panradhu.')]],
      symbols: [['tree', L2s('current (sub)tree', 'ippo irukura (sub)tree'), 'dict or leaf'], ['attr', L2s('attribute of the node', 'node-oda attribute'), 'Outlook'], ['value', L2s('example value for attr', 'attr-ku example value'), 'Sunny']],
      steps: [['D15: Outlook = Sunny → Humidity = High.', R`\hat y = \text{No}`], ['D16: Outlook = Overcast is a leaf.', R`\hat y = \text{Yes}`], ['D17: Outlook = Rain → Wind = Weak.', R`\hat y = \text{Yes}`]],
      answer: 'D15 -> No, D16 -> Yes, D17 -> Yes',
      tg: { problem: 'Play Tennis tree vechu D15 = (Sunny, Hot, High, Strong), D16 = (Overcast, Cool, High, Strong), D17 = (Rain, Mild, Normal, Weak)-a classify pannunga.',
        steps: ['D15: Outlook = Sunny → Humidity = High.', 'D16: Outlook = Overcast udane leaf.', 'D17: Outlook = Rain → Wind = Weak.'],
        answer: 'D15 -> No, D16 -> Yes, D17 -> Yes' } } },

  { t: 'Tree to rules, leaves and depth', kind: 'Data written in the code',
    say: 'Three recursive functions read the same dictionary: <code>to_rules</code> collects the tests along each path, <code>count_leaves</code> adds up the leaves of the children, <code>depth</code> takes 1 + the deepest child. The last line joins the Yes rules with OR: the tree as a logical formula.',
    say_tg: 'Moonu recursive functions adhe dictionary-a padikkum: <code>to_rules</code> ovvoru path-la irukura tests-a serkkum, <code>count_leaves</code> children leaves-a add pannum, <code>depth</code> 1 + romba deep child. Kadaisi line Yes rules-a OR-aal serkkum: tree oru logical formula-vaa.',
    code: `${TREE_PY}

${RULES_PY}

for conds, label in to_rules(tree):
    print("IF", " AND ".join(conds), "THEN Play =", label)
print("Leaves:", count_leaves(tree), " Depth:", depth(tree))
yes = [" AND ".join(c) for c, lab in to_rules(tree) if lab == "Yes"]
print("Play = Yes  <=>  (" + ") OR (".join(yes) + ")")`,
    vars: [['conds', 'the tests collected on the path so far (a tuple)', 'starts empty; each level adds "attr = value"', 'the AND part of a rule'], ['rules', 'the list of (conditions, class) pairs', 'the rules of all children joined together', 'the 5 rules'], ['label', 'the class at the end of a path', 'the leaf string', 'Yes / No'], ['count_leaves(tree)', 'number of leaves', 'leaf → 1; else the sum over the children', '2 + 1 + 2 = 5'], ['depth(tree)', 'questions on the longest path', 'leaf → 0; else 1 + max over the children', '1 + max(1, 0, 1) = 2'], ['yes', 'the conditions of the Yes rules', 'kept only when lab == "Yes"', 'the three brackets of the formula']],
    vars_tg: [['ippo varaikkum path-la serththa tests (tuple)', 'empty-aa start; ovvoru level-um "attr = value" add pannum'], ['(conditions, class) pairs list', 'ella children rules-um serththu'], ['path kadaisi-la irukura class', 'leaf string'], ['leaves ennikkai', 'leaf → 1; illaatti children-oda sum'], ['neelamaana path-la questions', 'leaf → 0; illaatti 1 + children max'], ['Yes rules-oda conditions', 'lab == "Yes"-na mattum vechukkum']],
    help: { problem: 'Write the Play Tennis tree as IF-THEN rules and as one logical formula, and find its leaves and depth.',
      formulas: [[R`L(t) = \sum_{\text{children}} L(c),\qquad d(t) = 1 + \max_{\text{children}} d(c)`, L2s('Leaf: L = 1, d = 0.', 'Leaf: L = 1, d = 0.')]],
      symbols: [['conds', L2s('tests on the path so far', 'ippo varaikkum path tests'), '("Outlook = Sunny",)'], ['label', L2s('class of the leaf', 'leaf class'), 'No']],
      steps: [['Rules: one per leaf.', R`R_1 \ldots R_5`], ['Leaves.', R`(1 + 1) + 1 + (1 + 1) = 5`], ['Depth.', R`1 + \max(1, 0, 1) = 2`], ['Formula.', R`(\text{Sunny} \wedge \text{Normal}) \vee \text{Overcast} \vee (\text{Rain} \wedge \text{Weak})`]],
      answer: '5 rules (3 Yes, 2 No), Leaves: 5, Depth: 2, and the OR of the three Yes brackets.',
      tg: { problem: 'Play Tennis tree-a IF-THEN rules-aa-vum oru logical formula-vaa-vum ezhudhi, adhoda leaves, depth kandupidinga.',
        steps: ['Rules: ovvoru leaf-ukkum onnu.', 'Leaves.', 'Depth.', 'Formula.'],
        answer: '5 rules (3 Yes, 2 No), Leaves: 5, Depth: 2, moonu Yes brackets-oda OR.' } } },

  { t: 'scikit-learn: train, print and draw a tree', kind: 'Library: scikit-learn, pandas and matplotlib',
    say: 'scikit-learn needs numbers, so <code>get_dummies</code> turns each attribute value into a 0/1 column (one-hot encoding). <code>DecisionTreeClassifier</code> learns the tree, <code>export_text</code> prints it as nested rules and <code>plot_tree</code> draws it. scikit-learn asks only yes/no questions ("Outlook_Overcast &lt;= 0.5?"), so its tree is deeper than Mitchell\'s, but it predicts the same classes. The first run loads the libraries (a few seconds).',
    say_tg: 'scikit-learn-ku numbers venum, so <code>get_dummies</code> ovvoru attribute value-vaiyum 0/1 column-aa maathum (one-hot encoding). <code>DecisionTreeClassifier</code> tree-a kathukkum, <code>export_text</code> adha nested rules-aa print pannum, <code>plot_tree</code> varaiyum. scikit-learn yes/no questions mattum dhaan kekkum ("Outlook_Overcast &lt;= 0.5?"), so adhoda tree Mitchell tree-a vida deep, aana adhe classes predict pannum. First run-la libraries load aaga konjam seconds aagum.',
    code: `import pandas as pd
import matplotlib.pyplot as plt
from sklearn.tree import DecisionTreeClassifier, export_text, plot_tree

data = pd.DataFrame({
    "Outlook": ["Sunny", "Sunny", "Overcast", "Rain", "Rain", "Rain", "Overcast",
                "Sunny", "Sunny", "Rain", "Sunny", "Overcast", "Overcast", "Rain"],
    "Humidity": ["High", "High", "High", "High", "Normal", "Normal", "Normal",
                 "High", "Normal", "Normal", "Normal", "High", "Normal", "High"],
    "Wind": ["Weak", "Strong", "Weak", "Weak", "Weak", "Strong", "Strong",
             "Weak", "Weak", "Weak", "Strong", "Strong", "Weak", "Strong"],
    "Play": ["No", "No", "Yes", "Yes", "Yes", "No", "Yes",
             "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"],
})
X = pd.get_dummies(data[["Outlook", "Humidity", "Wind"]]).astype(int)
y = data["Play"]
print("Columns:", list(X.columns))

model = DecisionTreeClassifier(criterion="entropy", random_state=0)
model.fit(X, y)
print(export_text(model, feature_names=list(X.columns)))
print("Depth:", model.get_depth(), " Leaves:", model.get_n_leaves())
print("Training accuracy:", model.score(X, y))

new = pd.DataFrame([{"Outlook": "Sunny", "Humidity": "High", "Wind": "Strong"}])
new_X = pd.get_dummies(new).reindex(columns=X.columns, fill_value=0).astype(int)
print("D15 ->", model.predict(new_X)[0])

plt.figure(figsize=(11, 5))
plot_tree(model, feature_names=list(X.columns), class_names=list(model.classes_), filled=True)
plt.show()`,
    vars: [['data', 'the Play Tennis table (Temp left out: the tree does not use it)', 'a pandas DataFrame written in the code', '14 days'], ['X', 'the attributes as 0/1 columns (one-hot)', '<code>pd.get_dummies(...)</code>: 3 + 2 + 2 = 7 columns', 'Outlook_Sunny = 1 for a Sunny day'], ['y', 'the class column', '<code>data["Play"]</code>', '9 Yes, 5 No'], ['model', 'the decision tree', '<code>DecisionTreeClassifier(...).fit(X, y)</code>', 'binary splits'], ['get_depth(), get_n_leaves()', 'size of the learnt tree', 'methods of the fitted model', 'depth 4, 7 leaves (Mitchell: 2 and 5)'], ['new_X', 'D15 encoded with the same 7 columns', '<code>reindex(columns=X.columns, fill_value=0)</code>', 'Sunny, High, Strong → No']],
    vars_tg: [['Play Tennis table (Temp vittuttom: tree adha use pannala)', 'code-la ezhudhuna pandas DataFrame'], ['attributes 0/1 columns-aa (one-hot)', '<code>pd.get_dummies(...)</code>: 3 + 2 + 2 = 7 columns'], ['class column', '<code>data["Play"]</code>'], ['decision tree', '<code>DecisionTreeClassifier(...).fit(X, y)</code>'], ['kathukitta tree-oda size', 'fit aana model-oda methods'], ['adhe 7 columns-la encode panna D15', '<code>reindex(columns=X.columns, fill_value=0)</code>']],
    help: { problem: 'Train a decision tree on the Play Tennis data with scikit-learn, print it, measure its size and classify D15.',
      formulas: [[R`\text{Outlook} \in \{S, O, R\} \;\to\; (\text{Outlook\_Sunny}, \text{Outlook\_Overcast}, \text{Outlook\_Rain}) \in \{0,1\}^3`, L2s('One-hot encoding of a 3-valued attribute.', '3 values attribute-oda one-hot encoding.')]],
      symbols: [['X', L2s('0/1 attribute columns', '0/1 attribute columns'), '14 × 7'], ['model', L2s('the fitted tree', 'fit aana tree'), 'DecisionTreeClassifier']],
      steps: [['Encode: 3 + 2 + 2 columns.', R`7 \text{ binary columns}`], ['Fit and print: every node asks "column ≤ 0.5?" (is the value absent?).', R`\text{binary splits only}`], ['Size of the binary tree.', R`d = 4,\ L = 7 \ \ (\text{Mitchell's multiway tree: } d = 2,\ L = 5)`], ['Accuracy on the training days.', R`14 / 14 = 1.0`], ['D15 (Sunny, High, Strong).', R`\hat y = \text{No}`]],
      answer: 'Training accuracy 1.0 and D15 -> No. With this scikit-learn version the tree has depth 4 and 7 leaves (ties may be broken differently in other versions).',
      tg: { problem: 'scikit-learn vechu Play Tennis data-la decision tree train panni, print panni, size alandhu, D15-a classify pannunga.',
        steps: ['Encode: 3 + 2 + 2 columns.', 'Fit, print: ovvoru node-um "column ≤ 0.5?" (value illaya?) nu kekkum.', 'Binary tree size.', 'Training days-la accuracy.', 'D15 (Sunny, High, Strong).'],
        answer: 'Training accuracy 1.0, D15 -> No. Indha scikit-learn version-la tree depth 4, 7 leaves (vera versions-la ties vera maadhiri break aagalaam).' } } },

  { t: 'Boolean functions: why XOR needs a bigger tree', kind: 'Library: scikit-learn',
    say: 'scikit-learn learns a tree for each truth table: AND, OR, A AND NOT B, and XOR. Compare the number of leaves: XOR needs 4, the others 3. The last loop prints how fast the number of boolean functions 2^(2ⁿ) grows.',
    say_tg: 'scikit-learn ovvoru truth table-kkum oru tree kathukkum: AND, OR, A AND NOT B, XOR. Leaves ennikkai compare pannunga: XOR-ku 4, matthadhukku 3. Kadaisi loop boolean functions 2^(2ⁿ) evlo vegamaa valarudhu nu print pannum.',
    code: `from sklearn.tree import DecisionTreeClassifier, export_text

X = [[0, 0], [0, 1], [1, 0], [1, 1]]          # all rows of the truth table (A, B)
functions = {
    "A AND B":     [0, 0, 0, 1],
    "A OR B":      [0, 1, 1, 1],
    "A AND NOT B": [0, 0, 1, 0],
    "A XOR B":     [0, 1, 1, 0],
}
for name, y in functions.items():
    model = DecisionTreeClassifier(random_state=0).fit(X, y)
    print(f"{name:12s} leaves = {model.get_n_leaves()}, depth = {model.get_depth()}")

xor_model = DecisionTreeClassifier(random_state=0).fit(X, functions["A XOR B"])
print(export_text(xor_model, feature_names=["A", "B"]))

for n in range(1, 6):
    print(f"n = {n}: rows = {2 ** n:2d}, boolean functions = {2 ** (2 ** n)}")`,
    vars: [['X', 'the 4 rows of the truth table', 'written in the code', '00, 01, 10, 11'], ['functions', 'output column of each function', 'dictionary name → 4 outputs', 'AND = 0, 0, 0, 1'], ['model', 'the tree learnt for one function', '<code>fit(X, y)</code>', 'AND: 3 leaves'], ['get_n_leaves()', 'number of leaves = rules', 'method of the fitted tree', 'XOR: 4'], ['n', 'number of boolean attributes', 'loop 1 … 5', 'n = 3 → 256 functions']],
    vars_tg: [['truth table-oda 4 rows', 'code-la ezhudhirukku'], ['ovvoru function-oda output column', 'dictionary name → 4 outputs'], ['oru function-ku kathukitta tree', '<code>fit(X, y)</code>'], ['leaves ennikkai = rules', 'fit aana tree-oda method'], ['boolean attributes ennikkai', 'loop 1 … 5']],
    help: { problem: 'Find the size of the smallest tree for AND, OR, A ∧ ¬B and XOR, and count the boolean functions for n = 1 … 5.',
      formulas: [[R`\#\text{functions} = 2^{2^n}`, L2s('Boolean functions of n attributes.', 'n attributes-oda boolean functions.')]],
      symbols: [['n', L2s('boolean attributes', 'boolean attributes'), '1 … 5'], ['L', L2s('leaves', 'leaves'), '3 or 4']],
      steps: [['AND, OR, A ∧ ¬B: one side of the root is already constant.', R`L = 1 + 2 = 3,\ d = 2`], ['XOR: both sides of the root are mixed.', R`L = 2 + 2 = 4,\ d = 2`], ['Counting.', R`4,\ 16,\ 256,\ 65\,536,\ 4\,294\,967\,296`]],
      answer: 'AND, OR, A AND NOT B: 3 leaves; XOR: 4 leaves; n = 1 … 5 gives 4, 16, 256, 65536, 4294967296 functions.',
      tg: { problem: 'AND, OR, A ∧ ¬B, XOR-ku chinna tree size kandupidichu, n = 1 … 5-ku boolean functions count pannunga.',
        steps: ['AND, OR, A ∧ ¬B: root-oda oru pakkam already constant.', 'XOR: root-oda rendu pakkamum mix.', 'Counting.'],
        answer: 'AND, OR, A AND NOT B: 3 leaves; XOR: 4 leaves; n = 1 … 5 → 4, 16, 256, 65536, 4294967296 functions.' } } },

  { t: 'Real world: a loan desk that asks only what it needs', kind: 'Data typed by the user',
    say: 'The bank\'s tree from the story is a dictionary. The program walks it and <b>asks only the question at the current node</b> with <code>input()</code>, so different applicants answer a different number of questions. The Input box answers Yes, Poor, High (Meena). Try <code>No</code> alone (Arun), or <code>Yes</code> then <code>Good</code> (Priya).',
    say_tg: 'Story-la vandha bank tree oru dictionary. Program adhula nadandhu, <code>input()</code>-aal <b>ippo irukura node-oda question-a mattum</b> kekkum; so ovvoru applicant-um vera vera ennikkai questions-ku answer pannuvaanga. Input box: Yes, Poor, High (Meena). <code>No</code> mattum (Arun), illa <code>Yes</code> appuram <code>Good</code> (Priya) try pannunga.',
    input: 'Yes\nPoor\nHigh',
    table: `<table class="t mini"><tr><th>Node</th><th>Branches</th></tr><tr><td>Job?</td><td>No → Reject · Yes → Credit?</td></tr><tr><td>Credit?</td><td>Good → Approve · Poor → Income?</td></tr><tr><td>Income?</td><td>High → Approve · Low → Reject</td></tr></table>`,
    code: `loan_tree = {"Job": {"No": "Reject",
                     "Yes": {"Credit": {"Good": "Approve",
                                        "Poor": {"Income": {"High": "Approve",
                                                            "Low": "Reject"}}}}}}

node = loan_tree
asked = 0
while isinstance(node, dict):
    attr = list(node)[0]
    options = list(node[attr])
    answer = input(attr + " " + str(options) + "? ")
    asked = asked + 1
    if answer not in node[attr]:
        print("Unknown answer:", answer)
        break
    print("  ", attr, "=", answer)
    node = node[attr][answer]

if not isinstance(node, dict):
    print("Decision:", node, "after", asked, "questions")`,
    vars: [['loan_tree', 'the bank\'s decision tree', 'a nested dictionary written in the code', '3 internal nodes, 4 leaves'], ['node', 'where we are in the tree now', 'starts at the root; becomes the child after each answer', 'Job? → Credit? → Income? → "Approve"'], ['attr', 'the question at this node', '<code>list(node)[0]</code>', 'Job, Credit, Income'], ['answer', 'what the applicant typed', '<code>input()</code>', 'Yes, Poor, High'], ['asked', 'number of questions asked so far', '+1 for every input', '3 for Meena, 1 for Arun']],
    vars_tg: [['bank-oda decision tree', 'code-la ezhudhuna nested dictionary'], ['ippo tree-la enga irukkom', 'root-la start; ovvoru answer-kkum appuram child aagum'], ['indha node-oda question', '<code>list(node)[0]</code>'], ['applicant type pannadhu', '<code>input()</code>'], ['ippo varaikkum ketta questions', 'ovvoru input-kkum +1']],
    help: { problem: 'Meena answers Job = Yes, Credit = Poor, Income = High. Walk the loan tree and count the questions.',
      formulas: [[R`\text{Approve} \iff (\text{Job} \wedge \text{Good}) \vee (\text{Job} \wedge \text{Poor} \wedge \text{High})`, L2s('The Approve rules of the loan tree.', 'Loan tree-oda Approve rules.')]],
      symbols: [['node', L2s('current position in the tree', 'tree-la ippo irukura idam'), 'root'], ['asked', L2s('questions asked', 'ketta questions'), '3']],
      steps: [['Job = Yes → Credit?', R`1 \text{ question}`], ['Credit = Poor → Income?', R`2 \text{ questions}`], ['Income = High → leaf.', R`\text{Approve after } 3 \text{ questions}`], ['Arun: Job = No is a leaf at once.', R`\text{Reject after } 1 \text{ question}`]],
      answer: 'Decision: Approve after 3 questions (Meena). Arun would get Reject after 1.',
      tg: { problem: 'Meena: Job = Yes, Credit = Poor, Income = High. Loan tree-la nadandhu questions-a count pannunga.',
        steps: ['Job = Yes → Credit?', 'Credit = Poor → Income?', 'Income = High → leaf.', 'Arun: Job = No udane leaf.'],
        answer: 'Decision: Approve, 3 questions-ku appuram (Meena). Arun-ku 1 question-la Reject.' } } },
 ],

 predict: [
  { lv: 'b', code: `tree = {"Outlook": {"Sunny": "No", "Overcast": "Yes", "Rain": "Yes"}}
print(list(tree)[0])`, opts: ['Outlook', 'Sunny', "['Outlook']"], ans: 'Outlook',
    why: 'list(tree) is the list of keys, ["Outlook"]; [0] takes the first key. That is the attribute tested at the root.',
    why_tg: 'list(tree) = keys list, ["Outlook"]; [0] first key-a edukkum. Adhu root-la test aagura attribute.' },
  { lv: 'b', code: `${TREE_PY}
print(tree["Outlook"]["Overcast"])`, opts: ['Yes', 'No', 'Overcast'], ans: 'Yes',
    why: 'tree["Outlook"] is the dictionary of branches; its "Overcast" entry is the leaf "Yes". print shows a string without quotes.',
    why_tg: 'tree["Outlook"] = branches dictionary; adhula "Overcast" entry = leaf "Yes". print string-a quotes illaama kaattum.' },
  { lv: 'b', code: `${TREE_PY}
node = tree["Outlook"]["Rain"]
print(list(node)[0], node["Wind"]["Strong"])`, opts: ['Wind No', 'Rain No', 'Wind Strong'], ans: 'Wind No',
    why: 'Under Rain the node tests Wind, so list(node)[0] is "Wind"; its Strong branch is the leaf "No". print puts a space between the two.',
    why_tg: 'Rain keezha node Wind-a test pannum, so list(node)[0] = "Wind"; adhoda Strong branch = leaf "No". print rendukkum naduvula space podum.' },
  { lv: 'a', code: `def count_leaves(t):
    if not isinstance(t, dict):
        return 1
    a = list(t)[0]
    return sum(count_leaves(s) for s in t[a].values())

${XOR_PY}
print(count_leaves(xor_tree))`, opts: ['2', '3', '4'], ans: '4',
    why: 'Each B node has 2 leaves, and both branches of A have a B node: 2 + 2 = 4. XOR needs a full tree.',
    why_tg: 'Ovvoru B node-kkum 2 leaves, A-oda rendu branches-layum B node irukku: 2 + 2 = 4. XOR-ku full tree venum.' },
  { lv: 'a', code: `n = 3
print(2 ** n, 2 ** (2 ** n))`, opts: ['8 256', '6 64', '8 64'], ans: '8 256',
    why: '2 ** 3 = 8 rows of the truth table; 2 ** 8 = 256 boolean functions. ** is power in Python (not ^).',
    why_tg: '2 ** 3 = 8 truth table rows; 2 ** 8 = 256 boolean functions. Python-la ** = power (^ illa).' },
 ],

 numeric: [
  { lv: 'b', q: 'How many <b>leaves</b> does the Play Tennis tree (Outlook; Sunny → Humidity; Overcast → Yes; Rain → Wind) have?', ans: 5, tol: 0, unit: 'leaves', hint: 'Count the answer boxes: Humidity has 2, Overcast is 1, Wind has 2.',
    steps: [['Leaves under each branch of Outlook.', R`2 + 1 + 2 = 5`]], answer: '5 leaves (= 5 rules)',
    trap: v => v === 3 ? 'That is the number of internal nodes (questions). Count the leaves (answers).' : v === 8 ? 'That is the total number of nodes. Count only the leaves.' : '',
    tg: { q: 'Play Tennis tree-la (Outlook; Sunny → Humidity; Overcast → Yes; Rain → Wind) evlo <b>leaves</b>?', hint: 'Answer boxes-a ennunga: Humidity-ku 2, Overcast 1, Wind-ku 2.', steps: ['Outlook-oda ovvoru branch keezha leaves.'], answer: '5 leaves (= 5 rules)', trap: 'Adhu internal nodes / mottha nodes ennikkai. Leaves-a mattum ennunga.' } },
  { lv: 'b', q: 'How many different <b>boolean functions</b> of <b>3</b> boolean attributes are there?', ans: 256, tol: 0, unit: 'functions', hint: 'Rows = 2³; each row can be 0 or 1.',
    trap: v => v === 8 ? 'That is the number of truth-table rows (2³). Each row can be 0 or 1: 2⁸.' : '',
    steps: [['Rows.', R`2^3 = 8`], ['Functions.', R`2^8 = 256`]], answer: '256 functions',
    tg: { q: '<b>3</b> boolean attributes-ku evlo vera vera <b>boolean functions</b>?', hint: 'Rows = 2³; ovvoru row-um 0 illa 1.', steps: ['Rows.', 'Functions.'], answer: '256 functions', trap: 'Adhu truth-table rows (2³). Ovvoru row-um 0 illa 1: 2⁸.' } },
  { lv: 'b', q: 'Outlook has 3 values, Temp 3, Humidity 2 and Wind 2. How many <b>different days</b> (instances) can be described?', ans: 36, tol: 0, unit: 'instances', hint: 'Product rule: multiply the numbers of values.',
    trap: v => v === 10 ? 'You added the numbers of values. Combinations multiply: 3 × 3 × 2 × 2.' : '',
    steps: [['Product rule.', R`3 \times 3 \times 2 \times 2 = 36`]], answer: '36 instances (so 2³⁶ possible Yes/No concepts)',
    tg: { q: 'Outlook-ku 3 values, Temp 3, Humidity 2, Wind 2. Evlo <b>vera vera days</b> (instances) describe pannalaam?', hint: 'Product rule: values ennikkai-ellam multiply pannunga.', steps: ['Product rule.'], answer: '36 instances (so 2³⁶ possible Yes/No concepts)', trap: 'Values-a add pannirukeenga. Combinations multiply aagum: 3 × 3 × 2 × 2.' } },
  { lv: 'a', q: 'A <b>full binary</b> decision tree has <b>9 leaves</b>. How many <b>nodes</b> does it have in total?', ans: 17, tol: 0, unit: 'nodes', hint: 'Internal = L − 1, nodes = internal + leaves = 2L − 1.',
    trap: v => v === 8 ? 'That is the number of internal nodes only. Add the 9 leaves.' : '',
    steps: [['Internal nodes.', R`9 - 1 = 8`], ['Total nodes.', R`8 + 9 = 17 = 2(9) - 1`]], answer: '17 nodes (8 internal + 9 leaves)',
    tg: { q: 'Oru <b>full binary</b> decision tree-la <b>9 leaves</b>. Mottham evlo <b>nodes</b>?', hint: 'Internal = L − 1, nodes = internal + leaves = 2L − 1.', steps: ['Internal nodes.', 'Mottha nodes.'], answer: '17 nodes (8 internal + 9 leaves)', trap: 'Adhu internal nodes mattum. 9 leaves-ayum add pannunga.' } },
  { lv: 'a', q: `Mitchell, exercise 3.1(d): how many <b>leaves</b> does the smallest decision tree for ${tex(R`(A \wedge B) \vee (C \wedge D)`, false)} have?`, ans: 7, tol: 0, unit: 'leaves', hint: 'Root A. If A = 1, ask B; if B = 0 you still need C ∧ D. If A = 0 you need C ∧ D.',
    steps: [['A = 1 branch: B = 1 → 1; B = 0 → C (C = 0 → 0; C = 1 → D: 2 leaves).', R`1 + 1 + 2 = 4`], ['A = 0 branch: the subtree for C ∧ D.', R`1 + 2 = 3`], ['Total.', R`4 + 3 = 7 \ \ (\text{the } C \wedge D \text{ subtree appears twice: replication})`]], answer: '7 leaves (6 internal nodes, depth 4)',
    tg: { q: `Mitchell exercise 3.1(d): ${tex(R`(A \wedge B) \vee (C \wedge D)`, false)}-ku chinna decision tree-la evlo <b>leaves</b>?`, hint: 'Root A. A = 1-na B kelunga; B = 0-na innum C ∧ D venum. A = 0-na C ∧ D venum.', steps: ['A = 1 branch: B = 1 → 1; B = 0 → C (C = 0 → 0; C = 1 → D: 2 leaves).', 'A = 0 branch: C ∧ D subtree.', 'Mottham.'], answer: '7 leaves (6 internal nodes, depth 4)' } },
  { lv: 'b', q: 'A <b>regression tree</b> leaf for crop yield contains the training targets 18, 22, 26, 30 and 34 quintals. What does the leaf predict?', ans: 26, tol: 0.01, unit: 'quintals', hint: 'A regression leaf predicts the mean: sum ÷ count.',
    steps: [['Sum.', R`18 + 22 + 26 + 30 + 34 = 130`], ['Mean.', R`130 \div 5 = 26`]], answer: '26 quintals',
    tg: { q: 'Crop yield-ku oru <b>regression tree</b> leaf-la training targets 18, 22, 26, 30, 34 quintals. Leaf enna predict pannum?', hint: 'Regression leaf mean-a predict pannum: sum ÷ count.', steps: ['Sum.', 'Mean.'], answer: '26 quintals' } },
 ],

 fill: FILL,

 tryit: [
  { label: 'Basic', title: 'The tree as if-else', task: 'Write <code>play(outlook, humidity, wind)</code> with <code>if / elif / else</code> so that it gives exactly the answers of the Play Tennis tree. The checks call it with 5 different days.',
    starter: `def play(outlook, humidity, wind):
    # Overcast -> "Yes"
    # Sunny: High humidity -> "No", Normal -> "Yes"
    # Rain: Strong wind -> "No", Weak -> "Yes"
    return "?"

print(play("Sunny", "High", "Weak"))`,
    sol: `def play(outlook, humidity, wind):
    if outlook == "Overcast":
        return "Yes"
    elif outlook == "Sunny":
        if humidity == "High":
            return "No"
        return "Yes"
    else:
        if wind == "Strong":
            return "No"
        return "Yes"

print(play("Sunny", "High", "Weak"))`, input: '',
    tests: [['Sunny + High gives No', "play('Sunny', 'High', 'Weak') == 'No'"], ['Sunny + Normal gives Yes', "play('Sunny', 'Normal', 'Strong') == 'Yes'"], ['Overcast gives Yes whatever the rest', "play('Overcast', 'High', 'Strong') == 'Yes'"], ['Rain + Strong gives No', "play('Rain', 'Normal', 'Strong') == 'No'"], ['Rain + Weak gives Yes', "play('Rain', 'High', 'Weak') == 'Yes'"]],
    hint: 'if outlook == "Overcast": return "Yes" · elif outlook == "Sunny": return "No" if humidity == "High" else "Yes" · else: return "No" if wind == "Strong" else "Yes"',
    tg: { task: '<code>if / elif / else</code> vechu <code>play(outlook, humidity, wind)</code> ezhudhunga — Play Tennis tree kudukkura adhe answers kudukkanum. Checks 5 vera days-oda call pannum.',
      plan: 'Root question = first if (outlook). Ovvoru branch-kkulla adutha question (humidity illa wind) inner if-aa. Leaf = return.',
      hint: 'if outlook == "Overcast": return "Yes" · elif outlook == "Sunny": humidity == "High"-na "No" illaatti "Yes" · else: wind == "Strong"-na "No" illaatti "Yes"' } },

  { label: 'Basic', title: 'Recursive classify', task: 'Complete <code>classify(tree, example)</code> for a tree stored as a nested dictionary. It must work for <b>any</b> tree: the checks also use an XOR tree with values "0" and "1".',
    starter: `${TREE_PY}

def classify(tree, example):
    # 1. if tree is not a dict, it is a leaf: return it
    # 2. attr = the only key of tree; value = example[attr]
    # 3. return classify(child on that branch, example)
    return "?"

print(classify(tree, {"Outlook": "Sunny", "Temp": "Hot", "Humidity": "High", "Wind": "Strong"}))`,
    sol: `${TREE_PY}

${CLASSIFY_PY}

print(classify(tree, {"Outlook": "Sunny", "Temp": "Hot", "Humidity": "High", "Wind": "Strong"}))`, input: '',
    tests: [['D15 (Sunny, High) gives No', "classify(tree, {'Outlook': 'Sunny', 'Temp': 'Hot', 'Humidity': 'High', 'Wind': 'Strong'}) == 'No'"], ['Overcast gives Yes', "classify(tree, {'Outlook': 'Overcast', 'Temp': 'Cool', 'Humidity': 'High', 'Wind': 'Strong'}) == 'Yes'"], ['Rain + Weak gives Yes', "classify(tree, {'Outlook': 'Rain', 'Temp': 'Mild', 'Humidity': 'High', 'Wind': 'Weak'}) == 'Yes'"], ['XOR tree: A = 1, B = 1 gives 0', "classify({'A': {'0': {'B': {'0': '0', '1': '1'}}, '1': {'B': {'0': '1', '1': '0'}}}}, {'A': '1', 'B': '1'}) == '0'"], ['a leaf on its own is returned', "classify('Yes', {}) == 'Yes'"]],
    hint: 'if not isinstance(tree, dict): return tree · attr = list(tree)[0] · value = example[attr] · return classify(tree[attr][value], example)',
    tg: { task: 'Nested dictionary-aa store panna tree-ku <code>classify(tree, example)</code>-a complete pannunga. <b>Endha</b> tree-kkum work aaganum: checks "0", "1" values irukura XOR tree-ayum use pannum.',
      plan: 'Base case: leaf-na return. Illaatti attr = list(tree)[0], value = example[attr], child = tree[attr][value], child mela classify-a return pannunga.',
      hint: 'if not isinstance(tree, dict): return tree · attr = list(tree)[0] · value = example[attr] · return classify(tree[attr][value], example)' } },

  { label: 'Basic', title: 'Count the leaves', task: 'Write <code>count_leaves(tree)</code>: a leaf counts 1; a node counts the leaves of all its children. The checks use the Play Tennis tree (5), the XOR tree (4), the AND tree (3) and a single leaf (1).',
    starter: `${TREE_PY}

def count_leaves(tree):
    # a leaf -> 1; otherwise add count_leaves of every child
    return 0

print("Leaves:", count_leaves(tree))`,
    sol: `${TREE_PY}

def count_leaves(tree):
    if not isinstance(tree, dict):
        return 1
    attr = list(tree)[0]
    return sum(count_leaves(sub) for sub in tree[attr].values())

print("Leaves:", count_leaves(tree))`, input: '',
    tests: [['Play Tennis tree has 5 leaves', 'count_leaves(tree) == 5'], ['XOR tree has 4 leaves', "count_leaves({'A': {'0': {'B': {'0': '0', '1': '1'}}, '1': {'B': {'0': '1', '1': '0'}}}}) == 4"], ['AND tree has 3 leaves', "count_leaves({'A': {'0': '0', '1': {'B': {'0': '0', '1': '1'}}}}) == 3"], ['a single leaf counts 1', "count_leaves('Yes') == 1"], ['prints Leaves: 5', /Leaves:\s*5/]],
    hint: 'if not isinstance(tree, dict): return 1 · attr = list(tree)[0] · return sum(count_leaves(sub) for sub in tree[attr].values())',
    tg: { task: '<code>count_leaves(tree)</code> ezhudhunga: leaf = 1; node = adhoda ella children leaves-oda sum. Checks Play Tennis tree (5), XOR tree (4), AND tree (3), oru leaf (1) use pannum.',
      plan: 'Leaf-aa? → 1. Illaatti attr edunga, tree[attr].values() mela count_leaves call panni sum pannunga.',
      hint: 'if not isinstance(tree, dict): return 1 · attr = list(tree)[0] · return sum(count_leaves(sub) for sub in tree[attr].values())' } },

  { label: 'Challenge', title: 'Depth of a tree', task: 'Write <code>depth(tree)</code> = the number of questions on the longest root-to-leaf path. A leaf has depth 0. The checks use Play Tennis (2), a leaf (0) and the tree for A ∨ (B ∧ C) (3).',
    starter: `${TREE_PY}

def depth(tree):
    # a leaf -> 0; otherwise 1 + the largest depth among the children
    return 0

print("Depth:", depth(tree))`,
    sol: `${TREE_PY}

def depth(tree):
    if not isinstance(tree, dict):
        return 0
    attr = list(tree)[0]
    return 1 + max(depth(sub) for sub in tree[attr].values())

print("Depth:", depth(tree))`, input: '',
    tests: [['Play Tennis tree has depth 2', 'depth(tree) == 2'], ['a leaf has depth 0', "depth('No') == 0"], ['A or (B and C) has depth 3', "depth({'A': {'1': '1', '0': {'B': {'0': '0', '1': {'C': {'0': '0', '1': '1'}}}}}}) == 3"], ['prints Depth: 2', /Depth:\s*2/]],
    hint: 'if not isinstance(tree, dict): return 0 · attr = list(tree)[0] · return 1 + max(depth(sub) for sub in tree[attr].values())',
    tg: { task: '<code>depth(tree)</code> = neelamaana root-to-leaf path-la questions ennikkai ezhudhunga. Leaf depth 0. Checks Play Tennis (2), oru leaf (0), A ∨ (B ∧ C) tree (3) use pannum.',
      plan: 'Leaf → 0. Illaatti children ovvonnoda depth kandupidichu max eduthu, inga irukura question-ku 1 add pannunga.',
      hint: 'if not isinstance(tree, dict): return 0 · attr = list(tree)[0] · return 1 + max(depth(sub) for sub in tree[attr].values())' } },

  { label: 'Challenge', title: 'Tree to IF-THEN rules', task: 'Write <code>to_rules(tree, conds=())</code> that returns a list of <code>(conditions, label)</code> pairs, one per leaf, where conditions is a list like <code>["Outlook = Sunny", "Humidity = High"]</code>. The program prints each rule as <code>IF … AND … THEN Play = …</code>.',
    starter: `${TREE_PY}

def to_rules(tree, conds=()):
    # leaf: return [(list(conds), tree)]
    # node: for each value and child, add the rules of the child
    #       with conds + (attr + " = " + value,)
    return []

for c, label in to_rules(tree):
    print("IF", " AND ".join(c), "THEN Play =", label)`,
    sol: `${TREE_PY}

def to_rules(tree, conds=()):
    if not isinstance(tree, dict):
        return [(list(conds), tree)]
    attr = list(tree)[0]
    rules = []
    for value, sub in tree[attr].items():
        rules = rules + to_rules(sub, conds + (attr + " = " + value,))
    return rules

for c, label in to_rules(tree):
    print("IF", " AND ".join(c), "THEN Play =", label)`, input: '',
    tests: [['prints the Sunny–High rule', /IF Outlook = Sunny AND Humidity = High THEN Play = No/], ['5 rules for Play Tennis', 'len(to_rules(tree)) == 5'], ['labels: 3 Yes and 2 No', "sorted(lab for c, lab in to_rules(tree)) == ['No', 'No', 'Yes', 'Yes', 'Yes']"], ['4 rules for the XOR tree', "len(to_rules({'A': {'0': {'B': {'0': '0', '1': '1'}}, '1': {'B': {'0': '1', '1': '0'}}}})) == 4"], ['a single leaf is one rule with no conditions', "to_rules('Yes') == [([], 'Yes')]"]],
    hint: 'if not isinstance(tree, dict): return [(list(conds), tree)] · attr = list(tree)[0] · rules = [] · for value, sub in tree[attr].items(): rules = rules + to_rules(sub, conds + (attr + " = " + value,)) · return rules',
    tg: { task: '<code>to_rules(tree, conds=())</code> ezhudhunga: ovvoru leaf-kkum oru <code>(conditions, label)</code> pair irukura list return pannanum; conditions = <code>["Outlook = Sunny", "Humidity = High"]</code> maadhiri list. Program ovvoru rule-ayum <code>IF … AND … THEN Play = …</code>-aa print pannum.',
      plan: 'Leaf → [(list(conds), tree)]. Node → ovvoru (value, child)-kkum conds-la "attr = value" serthu child-oda rules-a list-la add pannunga.',
      hint: 'if not isinstance(tree, dict): return [(list(conds), tree)] · attr = list(tree)[0] · rules = [] · for value, sub in tree[attr].items(): rules = rules + to_rules(sub, conds + (attr + " = " + value,)) · return rules' } },

  { label: 'Real-world', title: 'Crop advisor', story: 'An agriculture officer uses a small decision tree to suggest a crop: first <b>water availability</b>, then either the <b>soil</b> (if water is high) or the <b>season</b> (if water is low).',
    table: `<table class="t mini"><tr><th>Node</th><th>Branches</th></tr><tr><td>Water?</td><td>High → Soil? · Low → Season?</td></tr><tr><td>Soil?</td><td>Clay → Paddy · Loam → Sugarcane</td></tr><tr><td>Season?</td><td>Kharif → Groundnut · Rabi → Millet</td></tr></table>`,
    task: 'The program reads <b>3 lines</b>: water, soil, season. Use the tree to print <code>Crop: …</code>. Note: only the attributes on the path matter (soil is ignored when water is Low). The checks try 4 farms.',
    starter: `crop_tree = {"Water": {"High": {"Soil": {"Clay": "Paddy", "Loam": "Sugarcane"}},
                       "Low": {"Season": {"Kharif": "Groundnut", "Rabi": "Millet"}}}}

farm = {"Water": input(), "Soil": input(), "Season": input()}
# walk crop_tree with farm and print "Crop: ..."
print("Crop: ?")`,
    sol: `crop_tree = {"Water": {"High": {"Soil": {"Clay": "Paddy", "Loam": "Sugarcane"}},
                       "Low": {"Season": {"Kharif": "Groundnut", "Rabi": "Millet"}}}}

farm = {"Water": input(), "Soil": input(), "Season": input()}
node = crop_tree
while isinstance(node, dict):
    attr = list(node)[0]
    node = node[attr][farm[attr]]
print("Crop:", node)`, input: 'High\nClay\nRabi',
    tests: [['High water, Clay soil → Paddy', /Crop:\s*Paddy/], ['Low water, Rabi → Millet (soil ignored)', /Crop:\s*Millet/, 'Low\nLoam\nRabi'], ['Low water, Kharif → Groundnut', /Crop:\s*Groundnut/, 'Low\nClay\nKharif'], ['High water, Loam → Sugarcane', /Crop:\s*Sugarcane/, 'High\nLoam\nKharif']],
    hint: 'node = crop_tree · while isinstance(node, dict): attr = list(node)[0]; node = node[attr][farm[attr]] · print("Crop:", node)',
    tg: { story: 'Oru agriculture officer crop suggest panna chinna decision tree use pannuraar: modhalla <b>thanneer vasadhi</b>, appuram (thanneer adhigam-na) <b>mann</b> illa (thanneer kammi-na) <b>season</b>.',
      task: 'Program <b>3 lines</b> padikkum: water, soil, season. Tree vechu <code>Crop: …</code> print pannunga. Gavaninga: path-la irukura attributes mattum dhaan mukkiyam (water Low-na soil-a paakkaadhu). Checks 4 farms try pannum.',
      plan: 'node = crop_tree-la start. node dict-aa irukura varaikkum: attr = list(node)[0], node = node[attr][farm[attr]]. Loop mudinja node = crop.',
      hint: 'node = crop_tree · while isinstance(node, dict): attr = list(node)[0]; node = node[attr][farm[attr]] · print("Crop:", node)' } },
  PROJECT,
 ],

 bridge: BRIDGE, alerts: ALERTS,

 exam: {
  partA: [
   { q: 'Define a decision tree. Name its parts.', co: 'CO1', k: 'K1',
     a: 'A decision tree is a tree-structured classifier in which each <b>internal node</b> tests an attribute, each <b>branch</b> corresponds to one value of that attribute, and each <b>leaf</b> assigns a class. The topmost internal node is the <b>root</b>.',
     tg: { q: 'Decision tree-a define panni adhoda parts-a sollunga.', a: 'Internal node = attribute test, branch = adhoda oru value, leaf = class, top node = root. Indha naalu words-um answer-la kandippaa varanum.' } },
   { q: 'What do an internal node, a branch and a leaf represent in a decision tree?', co: 'CO1', k: 'K1',
     a: 'Internal node: a test on one attribute (e.g. Outlook?). Branch: one outcome/value of that test (e.g. Sunny). Leaf: the class label given to every instance that reaches it (e.g. Play = Yes).',
     tg: { q: 'Decision tree-la internal node, branch, leaf edha represent pannum?', a: 'Moonaiyum Play Tennis udhaaranam-oda sollunga: Outlook? (node), Sunny (branch), Yes (leaf).' } },
   { q: 'How does a decision tree classify a new instance?', co: 'CO1', k: 'K2',
     a: 'The instance is sorted down the tree from the root to a leaf: at each node the attribute is tested and the branch matching the instance\'s value is followed. The class at the leaf reached is the prediction.',
     tg: { q: 'Decision tree pudhu instance-a epdi classify pannum?', a: 'Root-la start → node attribute-a test → matching branch-la ponga → leaf class = prediction. "Sorted down the tree" nu Mitchell words use pannunga.' } },
   { q: 'Classify the instance ⟨Outlook = Sunny, Temperature = Hot, Humidity = High, Wind = Strong⟩ using the Play Tennis tree.', co: 'CO1', k: 'K3',
     a: 'Root Outlook = Sunny → Sunny branch leads to Humidity; Humidity = High → leaf <b>No</b>. So PlayTennis = No (Temperature and Wind are not tested on this path).',
     tg: { q: 'Play Tennis tree vechu ⟨Sunny, Hot, High, Strong⟩-a classify pannunga.', a: 'Outlook = Sunny → Humidity = High → No. Path-a arrow-oda ezhudhi, Temp / Wind test aagala nu sollunga.' } },
   { q: 'Write the Play Tennis decision tree as a logical expression.', co: 'CO1', k: 'K3',
     a: `${T(R`(\text{Outlook} = \text{Sunny} \wedge \text{Humidity} = \text{Normal}) \vee (\text{Outlook} = \text{Overcast}) \vee (\text{Outlook} = \text{Rain} \wedge \text{Wind} = \text{Weak})`)}: PlayTennis = Yes exactly when this expression is true.`,
     tg: { q: 'Play Tennis tree-a logical expression-aa ezhudhunga.', a: 'Moonu Yes paths: ovvonnum AND bracket, moonaiyum OR-aal serunga.' } },
   { q: '"Decision trees represent a disjunction of conjunctions." Explain.', co: 'CO1', k: 'K2',
     a: 'Each root-to-leaf path is a <b>conjunction</b> (AND) of attribute tests. The tree as a whole is the <b>disjunction</b> (OR) of the paths that end in a given class. Hence the tree is a formula in disjunctive normal form.',
     tg: { q: '"Decision trees disjunction of conjunctions-a represent pannum" — explain.', a: 'Path = tests-oda AND (conjunction); tree = andha class paths-oda OR (disjunction). Play Tennis formula-va example-aa podunga.' } },
   { q: 'Convert the Rain branch of the Play Tennis tree into IF-THEN rules.', co: 'CO1', k: 'K3',
     a: 'IF Outlook = Rain AND Wind = Strong THEN PlayTennis = No.<br>IF Outlook = Rain AND Wind = Weak THEN PlayTennis = Yes.',
     tg: { q: 'Play Tennis tree-oda Rain branch-a IF-THEN rules-aa maathunga.', a: 'Rain keezha Wind-ku rendu leaves, so rendu rules: Strong → No, Weak → Yes.' } },
   { q: 'Draw a decision tree for the boolean function A ∧ B.', co: 'CO1', k: 'K3',
     a: 'Root A. A = 0 → leaf 0. A = 1 → node B: B = 0 → leaf 0, B = 1 → leaf 1. (3 leaves, 2 internal nodes, depth 2.)',
     tg: { q: 'A ∧ B boolean function-ku decision tree varaiyunga.', a: 'A = 0 udane 0; A = 1-na B kettu B-ye answer. 3 leaves nu size-um ezhudhunga.' } },
   { q: 'Draw a decision tree for the boolean function A ∨ B.', co: 'CO1', k: 'K3',
     a: 'Root A. A = 1 → leaf 1. A = 0 → node B: B = 0 → leaf 0, B = 1 → leaf 1. (3 leaves.)',
     tg: { q: 'A ∨ B-ku decision tree varaiyunga.', a: 'A = 1 udane 1; A = 0-na B kelunga. 3 leaves.' } },
   { q: 'Draw a decision tree for A ∧ ¬B (Mitchell exercise 3.1a).', co: 'CO1', k: 'K3',
     a: 'Root A. A = 0 → leaf 0. A = 1 → node B: B = 0 → leaf <b>1</b>, B = 1 → leaf 0. (3 leaves.)',
     tg: { q: 'A ∧ ¬B-ku decision tree varaiyunga (Mitchell 3.1a).', a: 'AND maadhiriye, aana B = 0-na dhaan 1. Leaves-a gavanamaa label pannunga.' } },
   { q: 'Why does the XOR function need a larger decision tree than AND?', co: 'CO1', k: 'K2',
     a: 'For AND, the branch A = 0 is already constant (0), so it becomes a leaf. For XOR, both branches of A remain mixed (A = 0 gives f = B, A = 1 gives f = ¬B), so both must test B: 4 leaves and 3 internal nodes, the full tree. Knowing A alone gives no information about A ⊕ B.',
     tg: { q: 'XOR-ku AND-a vida yen periya tree venum?', a: 'AND-la A = 0 pakkam constant → leaf. XOR-la rendu pakkamum mix, so rendu pakkamum B: 4 leaves vs 3.' } },
   { q: 'How many distinct boolean functions can be defined over n boolean attributes? Find the value for n = 3.', co: 'CO1', k: 'K3',
     a: `There are ${T(R`2^n`)} truth-table rows and each can be 0 or 1, so ${T(R`2^{2^n}`)} functions. For n = 3: ${T(R`2^{2^3} = 2^8 = 256`)}.`,
     tg: { q: 'n boolean attributes-ku evlo boolean functions? n = 3-ku value kandupidinga.', a: 'Rows 2ⁿ, ovvonnum 0/1, so 2^(2ⁿ). n = 3: 8 rows → 256.' } },
   { q: 'Define the depth of a decision tree. Find the depth and number of leaves of the Play Tennis tree.', co: 'CO1', k: 'K3',
     a: 'Depth = number of tests (edges) on the longest root-to-leaf path; a single leaf has depth 0. Play Tennis: Outlook → Humidity (or Wind) → leaf, so <b>depth 2</b>; leaves: No, Yes, Yes, No, Yes = <b>5</b>.',
     tg: { q: 'Decision tree depth-a define pannunga. Play Tennis tree depth, leaves kandupidinga.', a: 'Depth = neelamaana path-la tests (boxes illa). Play Tennis: depth 2, 5 leaves.' } },
   { q: 'What is the relation between the leaves of a decision tree and the rules extracted from it?', co: 'CO1', k: 'K2',
     a: 'Exactly one rule is obtained for each leaf: the conjunction of the tests on its path is the IF part and the leaf class is the THEN part. Hence number of rules = number of leaves (5 for Play Tennis).',
     tg: { q: 'Leaves-kkum extract panna rules-kkum enna sambandham?', a: 'Ovvoru leaf-kkum oru rule: path tests = IF, leaf class = THEN. Rules = leaves.' } },
   { q: 'A full binary decision tree has 9 leaves. Find the number of internal nodes and the total number of nodes.', co: 'CO1', k: 'K3',
     a: `For a full binary tree ${T(R`\#\text{internal} = L - 1 = 8`)} and ${T(R`\#\text{nodes} = 2L - 1 = 17`)}.`,
     tg: { q: '9 leaves irukura full binary tree-ku internal nodes, mottha nodes kandupidinga.', a: 'Internal = L − 1 = 8, nodes = 2L − 1 = 17. Formula-va modhalla ezhudhunga.' } },
   { q: 'List the characteristics of problems appropriate for decision tree learning.', co: 'CO1', k: 'K1',
     a: '(1) Instances are represented by attribute-value pairs. (2) The target function has discrete output values. (3) Disjunctive descriptions may be required. (4) The training data may contain errors (noise). (5) The training data may contain missing attribute values.',
     tg: { q: 'Decision tree learning-ku porundhura problems-oda characteristics list pannunga.', a: 'Mitchell 3.3-oda 5 points: attribute-value, discrete output, disjunctive, noise, missing values. Ovvonnukkum oru chinna example.' } },
   { q: 'Give two applications of decision trees and state why trees suit them.', co: 'CO1', k: 'K2',
     a: 'Medical diagnosis (symptoms and test results are attribute values; the diagnosis is a discrete class) and credit-risk / loan approval (job, credit score, income → approve / reject). In both, the tree\'s rules can be explained to a doctor or customer, and some values may be missing or noisy.',
     tg: { q: 'Decision trees-oda rendu applications solli, yen porundhum nu sollunga.', a: 'Medical diagnosis, loan approval. Reason: attribute-value data, discrete class, explain panna mudiyura rules.' } },
   { q: 'Differentiate a classification tree and a regression tree.', co: 'CO1', k: 'K2',
     a: 'A <b>classification tree</b> predicts a discrete class; each leaf holds the majority class; splits are chosen by entropy / Gini. A <b>regression tree</b> predicts a continuous value; each leaf holds the mean of its training targets; splits reduce the variance (squared error).',
     tg: { q: 'Classification tree, regression tree — vidhyaasam.', a: 'Output (class vs number), leaf (majority vs mean), split criterion (entropy/Gini vs variance) — moonu points.' } },
   { q: 'A leaf of a regression tree contains the training targets 42, 48, 55 and 63 (lakh). What value does it predict?', co: 'CO1', k: 'K3',
     a: `${T(R`\hat y = \frac{42 + 48 + 55 + 63}{4} = \frac{208}{4} = 52`)} lakh.`,
     tg: { q: 'Regression tree leaf-la targets 42, 48, 55, 63. Adhu enna predict pannum?', a: 'Mean = 208 ÷ 4 = 52 lakh.' } },
   { q: 'State two advantages and one limitation of decision trees.', co: 'CO1', k: 'K2',
     a: 'Advantages: easy to understand and convert into rules (interpretable); fast to classify (at most d tests); handle discrete attributes and missing values. Limitation: some functions such as parity / XOR need very large trees (2ⁿ leaves), and deep trees can overfit the training data.',
     tg: { q: 'Decision trees-oda rendu advantages, oru limitation sollunga.', a: 'Advantage: interpretable rules, fast. Limitation: XOR/parity-ku periya tree, deep tree overfit aagum.' } },
  ],
  partB: [
   { q: 'Explain the decision tree representation with the Play Tennis example. Describe the role of internal nodes, branches and leaves, show how an instance is classified, and list the rules of the tree.', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol>
       <li><b>Representation</b> <span class="mk">3 marks</span> Internal node: tests an attribute; branch: one value of the attribute; leaf: class label; root: first test. A tree is a hierarchy of tests learnt from data.</li>
       <li><b>Diagram</b> <span class="mk">3 marks</span> Root Outlook. Sunny → Humidity (High → No, Normal → Yes); Overcast → Yes; Rain → Wind (Strong → No, Weak → Yes).</li>
       <li><b>Classification</b> <span class="mk">3 marks</span> The instance is sorted from the root to a leaf. ⟨Sunny, Hot, High, Strong⟩: Outlook = Sunny → Humidity = High → <b>No</b>. ⟨Rain, Mild, Normal, Weak⟩: Outlook = Rain → Wind = Weak → <b>Yes</b>. Temperature is never tested.</li>
       <li><b>Rules</b> <span class="mk">3 marks</span> R1: Sunny ∧ High → No; R2: Sunny ∧ Normal → Yes; R3: Overcast → Yes; R4: Rain ∧ Strong → No; R5: Rain ∧ Weak → Yes (one rule per leaf).</li>
       <li><b>Size</b> <span class="mk">1 mark</span> 3 internal nodes, 5 leaves (= 5 rules), depth 2; it classifies all 14 training days correctly.</li></ol>`,
     tg: { q: 'Play Tennis example-oda decision tree representation-a explain pannunga: nodes, branches, leaves, classification, rules.', a: 'Plan: (1) moonu parts definition → (2) tree diagram → (3) rendu instances-a arrow path-oda classify → (4) 5 rules → (5) size (3 internal, 5 leaves, depth 2).' } },
   { q: 'Show that a decision tree represents a disjunction of conjunctions of constraints on attribute values. Write the rules and the logical expression for the Play Tennis tree, and verify the expression for two instances.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Paths are conjunctions</b> <span class="mk">3 marks</span> An instance reaches a leaf only if it satisfies every test on the path, e.g. ${T(R`(\text{Outlook} = \text{Rain}) \wedge (\text{Wind} = \text{Weak})`)}.</li>
       <li><b>Tree is a disjunction</b> <span class="mk">3 marks</span> Every instance follows exactly one path (paths are mutually exclusive and exhaustive). It is positive if it follows any positive path, so Yes = OR of the Yes paths; No = ¬Yes.</li>
       <li><b>Rules</b> <span class="mk">2 marks</span> the 5 IF-THEN rules (3 Yes, 2 No).</li>
       <li><b>Expression</b> <span class="mk">2 marks</span> ${tex(PY_FORMULA)}</li>
       <li><b>Verification</b> <span class="mk">3 marks</span> ⟨Sunny, Hot, High, Strong⟩: F ∨ F ∨ F = F → No (tree: No ✓). ⟨Rain, Mild, Normal, Weak⟩: F ∨ F ∨ (T ∧ T) = T → Yes (tree: Yes ✓).</li></ol>`,
     tg: { q: 'Decision tree disjunction of conjunctions nu kaatti, Play Tennis rules, expression ezhudhi, rendu instances-la verify pannunga.', a: 'Plan: path = AND (ella test-um pass aaganum) → ovvoru instance-um oru path mattum → Yes = Yes paths OR → 5 rules → formula → rendu instances-ku bracket by bracket T/F.' } },
   { q: 'Give decision trees to represent the boolean functions (a) A ∧ ¬B, (b) A ∨ (B ∧ C), (c) A XOR B, (d) (A ∧ B) ∨ (C ∧ D). State the number of leaves and depth of each and comment on (c) and (d).', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>(a) A ∧ ¬B</b> <span class="mk">2 marks</span> A = 0 → 0; A = 1 → B (B = 0 → 1, B = 1 → 0). 3 leaves, depth 2.</li>
       <li><b>(b) A ∨ (B ∧ C)</b> <span class="mk">3 marks</span> A = 1 → 1; A = 0 → B (B = 0 → 0; B = 1 → C (C = 0 → 0, C = 1 → 1)). 4 leaves, depth 3.</li>
       <li><b>(c) A XOR B</b> <span class="mk">3 marks</span> A = 0 → B (0 → 0, 1 → 1); A = 1 → B (0 → 1, 1 → 0). 4 leaves, depth 2: both branches must test B because ${T(R`f|_{A=0} = B`)} and ${T(R`f|_{A=1} = \lnot B`)} are not constant.</li>
       <li><b>(d) (A ∧ B) ∨ (C ∧ D)</b> <span class="mk">3 marks</span> A = 1 → B (B = 1 → 1; B = 0 → C (0 → 0; 1 → D (0 → 0, 1 → 1))); A = 0 → C (0 → 0; 1 → D (0 → 0, 1 → 1)). 7 leaves, 6 internal nodes, depth 4.</li>
       <li><b>Comment</b> <span class="mk">2 marks</span> XOR (parity) is the worst case: every path tests every input (2ⁿ leaves). In (d) the subtree for C ∧ D is <b>replicated</b> in two places: trees can be larger than the equivalent rule set.</li></ol>`,
     tg: { q: 'Mitchell 3.1: (a) A ∧ ¬B, (b) A ∨ (B ∧ C), (c) A XOR B, (d) (A ∧ B) ∨ (C ∧ D)-ku trees, leaves, depth, comment.', a: 'Plan: ovvonnukkum root A eduthu, constant aagura branch leaf, illaatti adutha variable. Leaves: 3, 4, 4, 7; depth 2, 3, 2, 4. Comment: XOR full tree; (d)-la C ∧ D subtree rendu idathula replicate aagudhu.' } },
   { q: 'Derive the number of distinct boolean functions over n boolean attributes. Tabulate it for n = 1 to 5, apply the idea to the Play Tennis instance space, and explain what it implies for decision tree learning.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Rows</b> <span class="mk">2 marks</span> each attribute is 0 or 1; by the product rule there are ${T(R`2^n`)} distinct instances (truth-table rows).</li>
       <li><b>Functions</b> <span class="mk">3 marks</span> a function assigns 0 or 1 to every row independently: ${T(R`2 \times \cdots \times 2 = 2^{2^n}`)}. Adding one attribute squares the count: ${T(R`2^{2^{n+1}} = (2^{2^n})^2`)}.</li>
       <li><b>Table</b> <span class="mk">2 marks</span> n = 1: 4; n = 2: 16; n = 3: 256; n = 4: 65 536; n = 5: 4 294 967 296.</li>
       <li><b>Play Tennis</b> <span class="mk">2 marks</span> 3 × 3 × 2 × 2 = 36 instances, so ${T(R`2^{36} = 68\,719\,476\,736`)} possible target concepts.</li>
       <li><b>Implication</b> <span class="mk">4 marks</span> every such function can be represented by a decision tree (a full tree of depth n), so the hypothesis space of trees is <b>complete</b> and the target is surely representable. But the space is far too large to search exhaustively and the training data cannot single out one function; ID3 therefore searches greedily and prefers shorter trees (its inductive bias).</li></ol>`,
     tg: { q: 'n boolean attributes-ku boolean functions count-a derive panni, n = 1–5 table, Play Tennis instance space, learning-ku implication sollunga.', a: 'Plan: rows 2ⁿ (product rule) → functions 2^(2ⁿ) → square property → table → 36 instances, 2³⁶ concepts → complete hypothesis space, aana search panna mudiyaadhu → greedy ID3 + chinna trees bias.' } },
   { q: 'Discuss the characteristics of problems for which decision tree learning is best suited. Give an example for each and name problems where trees are less suitable.', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol>
       <li><b>Attribute-value pairs</b> <span class="mk">2 marks</span> fixed attributes with small sets of values (Outlook ∈ {Sunny, Overcast, Rain}); real values can be discretised (Temperature → Hot / Mild / Cool).</li>
       <li><b>Discrete target</b> <span class="mk">2 marks</span> e.g. Yes / No, Approve / Reject; extensions handle real outputs (regression trees).</li>
       <li><b>Disjunctive descriptions</b> <span class="mk">2 marks</span> trees naturally represent ORs of conjunctions, e.g. the Play Tennis formula.</li>
       <li><b>Noisy data</b> <span class="mk">2 marks</span> errors in labels or attribute values; trees are robust, especially with pruning.</li>
       <li><b>Missing values</b> <span class="mk">2 marks</span> e.g. a test not done for a patient; handled by the most common value or fractional examples (C4.5).</li>
       <li><b>Applications and limits</b> <span class="mk">3 marks</span> medical diagnosis, equipment fault diagnosis, credit risk. Less suitable: raw images / audio (many low-level numeric features), smooth numeric functions, parity-like targets that need huge trees.</li></ol>`,
     tg: { q: 'Decision tree learning-ku porundhura problems-oda characteristics, examples, porundhaadha problems.', a: 'Plan: Mitchell-oda 5 characteristics, ovvonnukkum oru line + example → applications (diagnosis, credit risk) → limits (images, smooth functions, parity).' } },
   { q: 'Define depth, number of leaves, internal nodes and rules of a decision tree. Prove that L ≤ b^d and that a full binary tree has L − 1 internal nodes. Apply the results to the Play Tennis tree and to n-input parity.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Definitions</b> <span class="mk">3 marks</span> depth d = tests on the longest root-to-leaf path; L = leaves = rules; internal nodes = tests; nodes = internal + L; branches = nodes − 1.</li>
       <li><b>L ≤ b^d</b> <span class="mk">3 marks</span> level k has at most b<sup>k</sup> nodes (each node has ≤ b children); all leaves lie at levels ≤ d and a leaf above level d blocks its descendants, so ${T(R`L \le b^d`)}.</li>
       <li><b>Internal = L − 1</b> <span class="mk">3 marks</span> induction: a single leaf has L − I = 1; each split replaces a leaf by an internal node with 2 leaves, raising both L and I by 1, so L − I stays 1. Hence I = L − 1 and nodes = 2L − 1.</li>
       <li><b>Play Tennis</b> <span class="mk">2 marks</span> d = 2, L = 5 ≤ 3² = 9, I = 3, nodes 8, branches 7, rules 5 (not binary, so I ≠ L − 1).</li>
       <li><b>Parity</b> <span class="mk">2 marks</span> every path tests all n inputs: L = 2ⁿ, I = 2ⁿ − 1 (n = 3: 8 leaves, 7 internal nodes, depth 3).</li></ol>`,
     tg: { q: 'Depth, leaves, internal nodes, rules define panni, L ≤ b^d, full binary-ku internal = L − 1 prove panni, Play Tennis, parity-ku apply pannunga.', a: 'Plan: definitions → level k-la ≤ bᵏ nodes → induction (split: L +1, I +1) → Play Tennis numbers (d 2, L 5, I 3) → parity 2ⁿ, 2ⁿ − 1.' } },
   { q: 'Compare classification trees and regression trees. A regression tree on house data splits on Area ≤ 1000 sq ft: the left leaf has prices 30, 34, 38 lakh and the right leaf 55, 60, 65, 72 lakh. Find the leaf predictions and predict a 1200 sq ft house.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Comparison</b> <span class="mk">5 marks</span> output (class vs real number); leaf value (majority class vs mean of targets); split criterion (entropy / information gain / Gini vs variance or squared-error reduction); evaluation (accuracy vs MSE); scikit-learn (DecisionTreeClassifier vs DecisionTreeRegressor). The representation (tests, branches, leaves, paths as rules) is the same.</li>
       <li><b>Left leaf</b> <span class="mk">2 marks</span> ${T(R`\hat y = \frac{30 + 34 + 38}{3} = \frac{102}{3} = 34`)} lakh.</li>
       <li><b>Right leaf</b> <span class="mk">2 marks</span> ${T(R`\hat y = \frac{55 + 60 + 65 + 72}{4} = \frac{252}{4} = 63`)} lakh.</li>
       <li><b>Prediction</b> <span class="mk">2 marks</span> 1200 &gt; 1000, so the house goes to the right leaf: <b>63 lakh</b>.</li>
       <li><b>Rules</b> <span class="mk">2 marks</span> IF Area ≤ 1000 THEN price = 34; IF Area &gt; 1000 THEN price = 63.</li></ol>`,
     tg: { q: 'Classification, regression trees compare panni, house data regression leaves-oda predictions, 1200 sq ft house prediction.', a: 'Plan: comparison table (output, leaf, criterion, evaluation, sklearn) → left mean 34 → right mean 63 → 1200 > 1000 so 63 lakh → rendu rules.' } },
   { q: 'Write a Python program that stores a decision tree as a nested dictionary and contains recursive functions to classify an instance, list the rules, count the leaves and find the depth. Trace the classification of ⟨Sunny, Hot, High, Strong⟩.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Tree</b> <span class="mk">2 marks</span><pre>${esc(TREE_PY)}</pre></li>
       <li><b>Functions</b> <span class="mk">5 marks</span><pre>${esc(CLASSIFY_PY)}

${esc(RULES_PY)}</pre></li>
       <li><b>Explanation</b> <span class="mk">2 marks</span> every function handles the leaf (string) as the base case, otherwise uses attr = list(tree)[0] and recurses on the children: classify follows one branch; to_rules adds "attr = value" to the conditions; count_leaves sums; depth takes 1 + max.</li>
       <li><b>Trace</b> <span class="mk">3 marks</span> call 1: attr = Outlook, value = Sunny → subtree = {Humidity: …}; call 2: attr = Humidity, value = High → subtree = "No"; call 3: "No" is not a dict → return "No"; the answer is passed back up and printed.</li>
       <li><b>Outputs</b> <span class="mk">1 mark</span> classify → No; 5 rules; count_leaves = 5; depth = 2.</li></ol>`,
     tg: { q: 'Nested dictionary tree + classify, rules, leaves, depth recursive functions Python program ezhudhi, ⟨Sunny, Hot, High, Strong⟩ trace pannunga.', a: 'Plan: dictionary → 4 functions (ovvonnulayum leaf base case) → explanation → 3 calls trace (Outlook → Humidity → "No") → outputs (No, 5 rules, 5, 2).' } },
   { q: 'Explain how a decision tree is trained and inspected with scikit-learn on the Play Tennis data: encoding, training, export_text, plot_tree and prediction. Why does the scikit-learn tree differ from Mitchell\'s tree?', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Encoding</b> <span class="mk">3 marks</span> scikit-learn needs numbers: <code>pd.get_dummies</code> makes one 0/1 column per value (Outlook_Sunny, Outlook_Overcast, Outlook_Rain, Humidity_High, Humidity_Normal, Wind_Strong, Wind_Weak).</li>
       <li><b>Training</b> <span class="mk">2 marks</span> <code>model = DecisionTreeClassifier(criterion="entropy", random_state=0).fit(X, y)</code>.</li>
       <li><b>Inspection</b> <span class="mk">3 marks</span> <code>export_text(model, feature_names=...)</code> prints nested tests such as "Outlook_Overcast &lt;= 0.50"; <code>plot_tree(..., filled=True)</code> draws the tree; <code>get_depth()</code> and <code>get_n_leaves()</code> give its size.</li>
       <li><b>Prediction</b> <span class="mk">2 marks</span> encode the new day with the same columns (<code>reindex(columns=X.columns, fill_value=0)</code>) and call <code>predict</code>: D15 → No; training accuracy 1.0.</li>
       <li><b>Why it differs</b> <span class="mk">3 marks</span> scikit-learn (CART) makes only <b>binary</b> splits on one-hot columns, so a 3-valued Outlook test becomes two yes/no tests; the tree is deeper (here depth 4, 7 leaves) than Mitchell's multiway tree (depth 2, 5 leaves), yet both represent the same classification of the training data.</li></ol>`,
     tg: { q: 'scikit-learn-la Play Tennis-ku decision tree train panni inspect panradhu (encoding, fit, export_text, plot_tree, predict) explain pannunga; Mitchell tree-la irundhu yen vera?', a: 'Plan: one-hot encoding → fit → export_text / plot_tree / size → pudhu day encode panni predict → binary splits (CART) so deep tree (4, 7) vs multiway (2, 5), aana adhe classification.' } },
   { q: 'A bank records 8 applicants (Job, Credit, Income → Decision): (No, Good, High, Reject), (No, Poor, Low, Reject), (Yes, Good, Low, Approve), (Yes, Good, High, Approve), (Yes, Poor, High, Approve), (Yes, Poor, Low, Reject), (No, Good, Low, Reject), (Yes, Poor, High, Approve). Draw a decision tree consistent with the data, write its rules and the logical expression for Approve, classify (Yes, Poor, Low) and (No, Good, High), and state why a tree suits this problem.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Tree</b> <span class="mk">4 marks</span> Job = No covers applicants 1, 2, 7, all Reject → leaf Reject. Job = Yes: Credit = Good (3, 4) → Approve; Credit = Poor (5, 6, 8) → Income: High (5, 8) → Approve, Low (6) → Reject. 3 internal nodes, 4 leaves, depth 3; all 8 applicants are classified correctly.</li>
       <li><b>Rules</b> <span class="mk">3 marks</span> IF Job = No THEN Reject; IF Job = Yes ∧ Credit = Good THEN Approve; IF Job = Yes ∧ Credit = Poor ∧ Income = High THEN Approve; IF Job = Yes ∧ Credit = Poor ∧ Income = Low THEN Reject.</li>
       <li><b>Expression</b> <span class="mk">2 marks</span> ${T(R`\text{Approve} \iff (\text{Job} = \text{Yes} \wedge \text{Credit} = \text{Good}) \vee (\text{Job} = \text{Yes} \wedge \text{Credit} = \text{Poor} \wedge \text{Income} = \text{High})`)}</li>
       <li><b>Classification</b> <span class="mk">2 marks</span> (Yes, Poor, Low) → Job → Credit → Income = Low → <b>Reject</b>. (No, Good, High) → Job = No → <b>Reject</b> (1 test).</li>
       <li><b>Suitability</b> <span class="mk">2 marks</span> attribute-value data, discrete decision, disjunctive rule for Approve, and rules that can be explained to the customer.</li></ol>`,
     tg: { q: '8 loan applicants data-ku consistent decision tree, rules, Approve expression, rendu pudhu applicants classification, yen tree porundhum.', a: 'Plan: Job = No ellam Reject → leaf; Job = Yes-la Credit, Poor-la Income → 4 rules → Approve = rendu brackets OR → (Yes, Poor, Low) Reject, (No, Good, High) Reject → suitability points.' } },
  ],
 },

 anims: {
  /* NEW WORD: classify. A new day walks from the root to a leaf; each frame lights the node tested and the branch taken */
  walk(el){
    const DAYS = [['D15', { Outlook: 'Sunny', Temp: 'Hot', Humidity: 'High', Wind: 'Strong' }], ['D16', { Outlook: 'Overcast', Temp: 'Cool', Humidity: 'High', Wind: 'Strong' }], ['D17', { Outlook: 'Rain', Temp: 'Mild', Humidity: 'Normal', Wind: 'Weak' }]];
    el.innerHTML = `<div class="chips anim-chips">${DAYS.map(([n, ex]) => `<button data-n="${n}">${n}: ${ATTRS.map(a => ex[a]).join(', ')}</button>`).join('')}</div><div class="shost"></div>`;
    const host = el.querySelector('.shost');
    const card = (name, ex, hi, done) => `<div class="lhead">${L2s('The new day', 'Pudhu day')} ${name}</div><table class="t mini"><tr>${ATTRS.map(a => `<th>${a}</th>`).join('')}</tr><tr>${ATTRS.map(a => `<td style="${a === hi ? 'background:#fff4dc;font-weight:700;' : done.includes(a) ? 'color:var(--acc-ink);font-weight:600;' : ''}">${ex[a]}</td>`).join('')}</tr></table>`;
    const framesFor = (name, ex) => {
      const w = walk(TREE, ex), nodes = pathNodes(w.p), rule = pathsOf(TREE).find(p => p.p === w.p);
      const lines = [`<b>${name}</b>: ${ATTRS.map(a => `${a} = ${ex[a]}`).join(', ')}`];
      w.steps.forEach(s => { lines.push(L2s(`Node <b>${s.attr}?</b> → the day has ${s.attr} = <b>${s.value}</b>`, `Node <b>${s.attr}?</b> → day-la ${s.attr} = <b>${s.value}</b>`)); lines.push(L2s(`Follow the <b>${s.value}</b> branch`, `<b>${s.value}</b> branch-la ponga`)); });
      lines.push(L2s(`Leaf reached: <b>Play = ${w.label}</b>`, `Leaf vandhaachu: <b>Play = ${w.label}</b>`));
      lines.push(`<code>${ruleText(rule.conds, w.label)}</code>`);
      const pic = (lit, hi, done, mark) => `${card(name, ex, hi, done)}${treeHtml(TREE, lit, '', { dim: true, mark })}`;
      const asked = w.steps.map(s => s.attr), unused = ATTRS.filter(a => !asked.includes(a));
      const fr = [{ pic: pic([], null, []), upto: 1, on: 0, vars: [lv('day', L2s('the example to classify', 'classify panna vendiya example'), name, L2s('given', 'kuduthadhu'), true)],
        cap: [`A new day <b>${name}</b> arrives: ${ATTRS.map(a => ex[a]).join(', ')}. We do not look at all four values at once. We start at the <b>root</b> and answer one question at a time.`, `Pudhu day <b>${name}</b> vandhirukku: ${ATTRS.map(a => ex[a]).join(', ')}. Naalu values-ayum orey nerathula paakka maattom. <b>Root</b>-la start panni oru nerathula oru question-ku answer pannuvom.`] }];
      w.steps.forEach((s, i) => {
        fr.push({ pic: pic(nodes.slice(0, i + 1), s.attr, asked.slice(0, i)), upto: 2 + 2 * i, on: 1 + 2 * i,
          vars: [lv('node', L2s('the attribute tested here', 'inga test aagura attribute'), s.attr, i === 0 ? L2s('the root', 'root') : L2s('reached by the last branch', 'munnaadi branch-la vandhom'), true), lv(s.attr, L2s("the day's value for it", 'adhukku day-oda value'), s.value, L2s(`read from the ${s.attr} column of the day`, `day-oda ${s.attr} column-la padichadhu`))],
          cap: [`The ${i === 0 ? 'root' : 'next node'} asks <b>${s.attr}?</b> Look at the day: ${s.attr} = <b>${s.value}</b>.`, `${i === 0 ? 'Root' : 'Adutha node'} <b>${s.attr}?</b> nu kekkudhu. Day-a paarunga: ${s.attr} = <b>${s.value}</b>.`] });
        const child = i + 1 < w.steps.length ? `${L2s('the node', 'node')} ${w.steps[i + 1].attr}?` : L2s(`the leaf ${w.label}`, `leaf ${w.label}`);
        fr.push({ pic: pic(nodes.slice(0, i + 2), null, asked.slice(0, i + 1)), upto: 3 + 2 * i, on: 2 + 2 * i,
          vars: [lv('branch', L2s('the branch followed', 'follow panna branch'), s.value, `${s.attr} = ${s.value}`, true), lv('questions', L2s('questions asked so far', 'ippo varaikkum ketta questions'), String(i + 1), L2s('one per node visited', 'visit panna ovvoru node-kkum onnu'))],
          cap: [`Follow the <b>${s.value}</b> branch. It leads to ${child}.`, `<b>${s.value}</b> branch-la ponga. Adhu ${child}-ku kootitu pogudhu.`] });
      });
      fr.push({ pic: pic(nodes, null, asked, '◀'), upto: lines.length - 1, on: lines.length - 2,
        vars: [lv('ŷ', L2s('the predicted class', 'predict panna class'), w.label, L2s('the label of the leaf reached', 'reach panna leaf-oda label'), true), lv('questions', L2s('questions asked', 'ketta questions'), String(w.steps.length), `≤ depth 2`), lv(L2s('not asked', 'kekkala'), L2s('attributes never looked at', 'paakkave illaadha attributes'), unused.join(', '), L2s('not on this path', 'indha path-la illa'))],
        cap: [`A <b>leaf</b>: the answer is <b>Play = ${w.label}</b> after ${w.steps.length} question${w.steps.length > 1 ? 's' : ''}. ${unused.join(' and ')} ${unused.length > 1 ? 'were' : 'was'} never looked at.`, `<b>Leaf</b> vandhaachu: ${w.steps.length} question-ku appuram <b>Play = ${w.label}</b>. ${unused.join(', ')}-a paakkave illa.`] });
      fr.push({ pic: pic(nodes, null, asked, '◀'), upto: lines.length, on: lines.length - 1,
        vars: [lv('rule', L2s('the path written as a rule', 'path-a rule-aa ezhudhinadhu'), `R${pathsOf(TREE).indexOf(rule) + 1}`, L2s('tests on the path joined by AND', 'path tests AND-aal serndhu'), true)],
        cap: ['The path we walked is one IF-THEN rule: the tests on the path joined by AND, the leaf after THEN. That is why every prediction of a tree has a reason.', 'Naama nadandha path = oru IF-THEN rule: path tests AND-aal serndhu, THEN-ku appuram leaf. Adhanaala dhaan tree-oda ovvoru prediction-kkum oru reason irukku.'] });
      return fr.map(x => Object.assign({ lines }, x));
    };
    let stop = null;
    const pick = n => {
      el.querySelectorAll('.anim-chips button').forEach(b => b.classList.toggle('on', b.dataset.n === n));
      if (stop) stop();
      const d = DAYS.find(x => x[0] === n);
      stop = MK.linked(host, framesFor(d[0], d[1]), { title: L2s('The working', 'Working'), speed: 3000 });
    };
    el.querySelectorAll('.anim-chips button').forEach(b => b.onclick = () => pick(b.dataset.n));
    pick('D15');
    return () => { if (stop) stop(); };
  },

  /* NEW WORD: rule. Each path lights up and becomes one rule; then the Yes rules are joined with OR */
  rules(el){
    const P = pathsOf(TREE), yes = P.map((p, i) => [p, i]).filter(([p]) => p.label === 'Yes'), no = P.map((p, i) => [p, i]).filter(([p]) => p.label === 'No');
    const lines = P.map((p, i) => `R${i + 1}: ${T(ruleTex(p.conds) + ` \\Rightarrow \\text{${p.label}}`)}`)
      .concat([`<b>Yes</b> ⟺ R2 ∨ R3 ∨ R5: ${T(yes.map(([p]) => p.conds.length > 1 ? `(${ruleTex(p.conds)})` : ruleTex(p.conds)).join(' \\vee '))}`, `<b>No</b> ⟺ R1 ∨ R4: ${T(no.map(([p]) => `(${ruleTex(p.conds)})`).join(' \\vee '))}`]);
    const union = ps => [...new Set([].concat(...ps.map(([p]) => pathNodes(p.p))))];
    const frames = [{ pic: treeHtml(TREE), upto: 0, on: [], vars: [lv(L2s('leaves', 'leaves'), L2s('answer boxes = rules to write', 'answer boxes = ezhudha vendiya rules'), '5', L2s('count the leaves', 'leaves-a ennunga'), true)],
      cap: ['The tree has 5 leaves, so it will give 5 rules. Each rule is one path from the root to a leaf.', 'Tree-la 5 leaves, so 5 rules varum. Ovvoru rule-um root-la irundhu oru leaf-ku oru path.'] }];
    P.forEach((p, i) => {
      const s = support(p.conds);
      frames.push({ pic: treeHtml(TREE, pathNodes(p.p), '', { dim: true, mark: '◀' }), upto: i + 1, on: i,
        vars: [lv('path', L2s('the branches followed', 'follow panna branches'), p.conds.map(c => c[1]).join(' → '), L2s('read from the root down', 'root-la irundhu keezha padichadhu')), lv(L2s('tests', 'tests'), L2s('tests on the path, joined by AND', 'path-la tests, AND-aal serndhu'), String(p.conds.length), p.conds.map(c => `${c[0]} = ${c[1]}`).join(' ∧ '), true), lv(L2s('class', 'class'), L2s('label of the leaf (after THEN)', 'leaf label (THEN-ku appuram)'), p.label, L2s('the leaf', 'leaf')), lv(L2s('support', 'support'), L2s('training days that reach this leaf', 'indha leaf-ku varra training days'), s.map(([, j]) => 'D' + (j + 1)).join(', '), `${s.length} ${L2s('days', 'days')}`)],
        cap: [`Path ${i + 1}: ${p.conds.map(c => `${c[0]} = ${c[1]}`).join(' AND ')} → <b>${p.label}</b>. ${p.conds.length === 1 ? 'Only one test: Overcast days are always Yes.' : 'Both tests must be true, so they are joined by AND.'}`, `Path ${i + 1}: ${p.conds.map(c => `${c[0]} = ${c[1]}`).join(' AND ')} → <b>${p.label}</b>. ${p.conds.length === 1 ? 'Oru test mattum: Overcast days eppovum Yes.' : 'Rendu test-um true aaganum, so AND-aal serkkurom.'}`] });
    });
    frames.push({ pic: treeHtml(TREE, union(yes), '', { dim: true, mark: '✓' }), upto: 6, on: [1, 2, 4, 5],
      vars: [lv(L2s('Yes paths', 'Yes paths'), L2s('rules that end in Yes', 'Yes-la mudiyura rules'), 'R2, R3, R5', L2s('3 of the 5 leaves', '5 leaves-la 3'), true), lv('∨', L2s('OR: any one path is enough', 'OR: edhaavadhu oru path podhum'), '', '')],
      cap: ['A day is Yes if it follows <b>any</b> Yes path: join the Yes rules with <b>OR</b>. AND inside a path, OR across paths: a <b>disjunction of conjunctions</b>.', 'Edhaavadhu oru Yes path-a follow pannaa Yes: Yes rules-a <b>OR</b>-aal serunga. Path-kulla AND, paths naduvula OR: <b>disjunction of conjunctions</b>.'] });
    frames.push({ pic: treeHtml(TREE, union(no), '', { dim: true, mark: '✗' }), upto: 7, on: [0, 3, 6],
      vars: [lv(L2s('No paths', 'No paths'), L2s('rules that end in No', 'No-la mudiyura rules'), 'R1, R4', L2s('the other 2 leaves', 'matha 2 leaves'), true), lv(L2s('check', 'check'), L2s('every day follows exactly one path', 'ovvoru day-um sariyaa oru path'), 'No = ¬Yes', '')],
      cap: ['The No formula uses the other two paths. Every day follows exactly one path, so No is exactly NOT Yes.', 'No formula matha rendu paths-a use pannum. Ovvoru day-um sariyaa oru path-a dhaan follow pannum, so No = NOT Yes.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The rules', 'Rules'), speed: 3200 });
  },

  /* NEW WORD: boolean function. Truth table on the left, tree on the right: AND, OR, A ∧ ¬B, XOR */
  booltree(el){
    const FN = [['A ∧ B', 'AND', [0, 0, 0, 1]], ['A ∨ B', 'OR', [0, 1, 1, 1]], ['A ∧ ¬B', 'ANDNOT', [0, 0, 1, 0]], ['A ⊕ B', 'XOR', [0, 1, 1, 0]]];
    const allP = (t, p = '') => isLeaf(t) ? [p] : [p].concat(...kids(t).map(([v, c]) => allP(c, p + '/' + v)));
    const TTh = (f, rows) => `<table class="t mini mat"><tr><th>A</th><th>B</th><th>f</th></tr>${[[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b], i) => `<tr style="${rows.includes(i) ? 'background:#fff4dc' : ''}"><td>${a}</td><td>${b}</td><td><b style="color:${f[i] ? 'var(--acc)' : 'var(--red)'}">${f[i]}</b></td></tr>`).join('')}</table>`;
    const lines = [L2s('Split on A; a side whose rows all agree becomes a leaf', 'A-vaal split; rows ellam agree panra pakkam leaf aagum'),
      'A ∧ B: A = 0 → 0;  A = 1 → B (0 → 0, 1 → 1)  ⇒ 3 leaves', 'A ∨ B: A = 1 → 1;  A = 0 → B (0 → 0, 1 → 1)  ⇒ 3 leaves', 'A ∧ ¬B: A = 0 → 0;  A = 1 → B (0 → 1, 1 → 0)  ⇒ 3 leaves', 'A ⊕ B: A = 0 → B;  A = 1 → B  ⇒ 4 leaves (full tree)'];
    const pic = (f, t, rows, lit) => `<div style="display:flex;gap:22px;align-items:flex-start;flex-wrap:wrap"><div>${TTh(f, rows)}</div><div>${treeHtml(t, lit, '', { dim: true })}</div></div>`;
    const frames = [];
    FN.forEach(([nm, key, f], i) => {
      const t = BT[key], P = allP(t), s0 = [f[0], f[1]], s1 = [f[2], f[3]];
      const side = s => s[0] === s[1] ? L2s(`both ${s[0]} → a leaf`, `rendum ${s[0]} → leaf`) : L2s(`${s[0]} and ${s[1]}: mixed → ask B`, `${s[0]}, ${s[1]}: mix → B kelu`);
      frames.push({ pic: pic(f, t, [0, 1], P.filter(p => p === '' || p.startsWith('/0'))), upto: i + 2, on: [0, i + 1],
        vars: [lv('f', L2s('the boolean function', 'boolean function'), nm, L2s('its truth table on the left', 'left-la adhoda truth table')), lv('A = 0', L2s('outputs of rows 00, 01', 'rows 00, 01 outputs'), s0.join(', '), side(s0), true)],
        cap: [`<b>${nm}</b>. Split on A. The rows with A = 0 (lit) give ${s0.join(' and ')}: ${s0[0] === s0[1] ? `the same answer, so this branch is the leaf <b>${s0[0]}</b>.` : 'still mixed, so this branch must ask B.'}`, `<b>${nm}</b>. A-vaal split. A = 0 rows (light) ${s0.join(', ')} kudukkudhu: ${s0[0] === s0[1] ? `same answer, so indha branch leaf <b>${s0[0]}</b>.` : 'innum mix, so indha branch B kekkanum.'}`] });
      frames.push({ pic: pic(f, t, [2, 3], P.filter(p => p === '' || p.startsWith('/1'))), upto: i + 2, on: i + 1,
        vars: [lv('A = 1', L2s('outputs of rows 10, 11', 'rows 10, 11 outputs'), s1.join(', '), side(s1), true), lv(L2s('leaves', 'leaves'), L2s('size of the tree = rules', 'tree size = rules'), String(nLeaves(t)), `${s0[0] === s0[1] ? 1 : 2} + ${s1[0] === s1[1] ? 1 : 2}`, true)],
        cap: [`The rows with A = 1 give ${s1.join(' and ')}: ${s1[0] === s1[1] ? `a leaf <b>${s1[0]}</b>.` : 'mixed, so ask B.'} Total: <b>${nLeaves(t)} leaves</b>.${key === 'XOR' ? ' For XOR <b>both</b> sides are mixed: knowing A alone tells nothing, so the tree is full.' : ''}`, `A = 1 rows ${s1.join(', ')} kudukkudhu: ${s1[0] === s1[1] ? `leaf <b>${s1[0]}</b>.` : 'mix, so B kelunga.'} Mottham: <b>${nLeaves(t)} leaves</b>.${key === 'XOR' ? ' XOR-la <b>rendu</b> pakkamum mix: A mattum therinjaa onnum theriyaadhu, so full tree.' : ''}`] });
    });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('Truth table → tree', 'Truth table → tree'), speed: 3200 });
  },

  /* code trace: classify(tree, D15) line by line, with the call stack */
  codetrace(el){
    const code = ['tree = {"Outlook": {...}}          # the Play Tennis tree', '', 'def classify(tree, example):', '    if not isinstance(tree, dict):', '        return tree', '    attr = list(tree)[0]', '    value = example[attr]', '    subtree = tree[attr][value]', '    return classify(subtree, example)', '', 'day = {"Outlook": "Sunny", "Temp": "Hot", "Humidity": "High", "Wind": "Strong"}', 'print(classify(tree, day))'].map(esc);
    const SUB = '{"Humidity": {"High": "No", "Normal": "Yes"}}';
    const stack = calls => `<div class="lhead" style="margin-top:6px">${L2s('Call stack (newest at the bottom)', 'Call stack (pudhusu keezha)')}</div>${calls.length ? calls.map((c, i) => `<div style="border:2px solid ${i === calls.length - 1 ? '#f5b041' : 'var(--line)'};border-radius:8px;padding:4px 10px;margin:3px 0 3px ${i * 18}px;font-family:var(--mono);font-size:.86em;background:${i === calls.length - 1 ? '#fff4dc' : '#fff'}">${esc(c)}</div>`).join('') : `<p class="stepinfo">${L2s('no call running', 'endha call-um run aagala')}</p>`}`;
    const pic = (lit, calls, maths, out) => `${treeHtml(TREE, lit, '', { dim: true })}${stack(calls)}<div class="lhead" style="margin-top:6px">${L2s('What this line means', 'Indha line artham')}</div><div class="fbox">${maths}</div>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const C1 = 'call 1: classify(tree, day)', C2 = 'call 2: classify(Humidity subtree, day)', C3 = 'call 3: classify("No", day)';
    const TR = (v, calc, hot) => lv('tree', L2s('the (sub)tree of this call', 'indha call-oda (sub)tree'), v, calc, hot);
    const A = (v, hot) => lv('attr', L2s('attribute tested at this node', 'indha node test panra attribute'), v, 'list(tree)[0]', hot);
    const V = (v, a, hot) => lv('value', L2s("the day's value for attr", 'attr-ku day-oda value'), v, `example["${a}"]`, hot);
    const S = (v, calc, hot) => lv('subtree', L2s('the child on that branch', 'andha branch-la irukura child'), v, calc, hot);
    const DAY = lv('example', L2s('the day being classified', 'classify aagura day'), 'Sunny, Hot, High, Strong', 'D15');
    const f = (on, lit, calls, maths, vars, cap, out) => ({ on, pic: pic(lit, calls, maths, out), vars, cap });
    const frames = [
      f(0, [], [], L2s('the tree as a nested dictionary', 'tree oru nested dictionary-aa'), [TR('{"Outlook": {...}}', L2s('3 internal nodes, 5 leaves', '3 internal nodes, 5 leaves'), true)], ['The Play Tennis tree is stored as a nested dictionary (the full version is on the Maths ↔ code slide).', 'Play Tennis tree nested dictionary-aa store aagirukku (full version Maths ↔ code slide-la).']),
      f(2, [], [], T(R`\hat y = \text{leaf reached from the root}`), [], ['Define <code>classify</code>. Its lines run only when it is <b>called</b>.', '<code>classify</code>-a define pannrom. <b>Call</b> pannum bodhu dhaan ulla lines run aagum.']),
      f(10, [], [], 'D15 = (Sunny, Hot, High, Strong)', [Object.assign({}, DAY, { hot: true })], ['The new day D15 is a dictionary: attribute → value.', 'Pudhu day D15 oru dictionary: attribute → value.']),
      f(11, [''], [C1], L2s('start at the root', 'root-la start'), [DAY, TR(L2s('whole tree', 'full tree'), L2s('passed in', 'ulla anuppinadhu'), true)], ['<code>classify(tree, day)</code> is called: <b>call 1</b> starts, with the whole tree.', '<code>classify(tree, day)</code> call aagudhu: full tree-oda <b>call 1</b> start.']),
      f(3, [''], [C1], L2s('Is this node a leaf? No, it is a dict.', 'Indha node leaf-aa? Illa, adhu dict.'), [DAY, TR(L2s('whole tree (a dict)', 'full tree (dict)'), 'isinstance → True')], ['<code>not isinstance(tree, dict)</code> is <b>False</b>: the root is a dictionary, not a leaf, so we do not return yet.', '<code>not isinstance(tree, dict)</code> <b>False</b>: root dictionary, leaf illa, so ippo return illa.']),
      f(5, [''], [C1], T(R`\text{node tests Outlook}`), [DAY, TR(L2s('whole tree', 'full tree'), ''), A('Outlook', true)], ['<code>attr = list(tree)[0]</code>: the only key of the root is <b>Outlook</b>.', '<code>attr = list(tree)[0]</code>: root-oda ore key <b>Outlook</b>.']),
      f(6, [''], [C1], T(R`x_{\text{Outlook}} = \text{Sunny}`), [DAY, A('Outlook'), V('Sunny', 'Outlook', true)], ['<code>value = example["Outlook"]</code> = <b>Sunny</b>.', '<code>value = example["Outlook"]</code> = <b>Sunny</b>.']),
      f(7, ['', '/Sunny'], [C1], L2s('follow the Sunny branch', 'Sunny branch-la ponga'), [A('Outlook'), V('Sunny', 'Outlook'), S(SUB, 'tree["Outlook"]["Sunny"]', true)], ['<code>subtree = tree["Outlook"]["Sunny"]</code>: the Humidity node.', '<code>subtree = tree["Outlook"]["Sunny"]</code>: Humidity node.']),
      f(8, ['/Sunny'], [C1, C2], L2s('repeat from the child', 'child-la irundhu repeat'), [S(SUB, L2s('passed to call 2', 'call 2-ku anuppinadhu'), true)], ['<code>return classify(subtree, example)</code>: call 1 <b>waits</b> while <b>call 2</b> starts on the Humidity subtree.', '<code>return classify(subtree, example)</code>: call 1 <b>kaathirukkum</b>, Humidity subtree-oda <b>call 2</b> start.']),
      f(3, ['/Sunny'], [C1, C2], L2s('Leaf? No, still a dict.', 'Leaf-aa? Illa, innum dict.'), [DAY, TR(L2s('Humidity subtree', 'Humidity subtree'), 'isinstance → True', true)], ['Call 2: the Humidity node is a dictionary too, so we keep going.', 'Call 2: Humidity node-um dictionary, so thodarndhu porom.']),
      f(5, ['/Sunny'], [C1, C2], T(R`\text{node tests Humidity}`), [DAY, A('Humidity', true)], ['<code>attr</code> = <b>Humidity</b>.', '<code>attr</code> = <b>Humidity</b>.']),
      f(6, ['/Sunny'], [C1, C2], T(R`x_{\text{Humidity}} = \text{High}`), [A('Humidity'), V('High', 'Humidity', true)], ['<code>value = example["Humidity"]</code> = <b>High</b>.', '<code>value = example["Humidity"]</code> = <b>High</b>.']),
      f(7, ['/Sunny', '/Sunny/High'], [C1, C2], L2s('follow the High branch', 'High branch-la ponga'), [A('Humidity'), V('High', 'Humidity'), S('"No"', 'tree["Humidity"]["High"]', true)], ['<code>subtree</code> = <b>"No"</b>: a string, i.e. a leaf.', '<code>subtree</code> = <b>"No"</b>: string, adhaavadhu leaf.']),
      f(8, ['/Sunny/High'], [C1, C2, C3], L2s('call again on the leaf', 'leaf mela thirumba call'), [S('"No"', L2s('passed to call 3', 'call 3-ku anuppinadhu'), true)], ['Call 2 waits; <b>call 3</b> starts with the leaf "No".', 'Call 2 kaathirukkum; leaf "No"-oda <b>call 3</b> start.']),
      f(3, ['/Sunny/High'], [C1, C2, C3], L2s('Leaf? Yes: "No" is not a dict.', 'Leaf-aa? Aamaa: "No" dict illa.'), [TR('"No"', 'isinstance → False', true)], ['<code>not isinstance("No", dict)</code> is <b>True</b>: this is the <b>base case</b>.', '<code>not isinstance("No", dict)</code> <b>True</b>: idhu dhaan <b>base case</b>.']),
      f(4, ['/Sunny/High'], [C1, C2, C3], T(R`\hat y = \text{No}`), [lv('return', L2s('value given back', 'thirumba kudukkura value'), '"No"', 'the leaf', true)], ['Call 3 <b>returns "No"</b> and ends.', 'Call 3 <b>"No" return</b> panni mudiyudhu.']),
      f(8, ['/Sunny/High'], [C1, C2], L2s('pass the answer up', 'answer-a mela anuppu'), [lv('return', L2s('value given back', 'thirumba kudukkura value'), '"No"', L2s('from call 3', 'call 3-la irundhu'), true)], ['Call 2 was waiting at <code>return classify(...)</code>: it returns the same "No".', 'Call 2 <code>return classify(...)</code>-la kaathirundhuchu: adhe "No"-a return pannum.']),
      f(8, ['/Sunny/High'], [C1], L2s('pass the answer up again', 'thirumba mela anuppu'), [lv('return', L2s('value given back', 'thirumba kudukkura value'), '"No"', L2s('from call 2', 'call 2-la irundhu'), true)], ['Call 1 returns "No" too. Every waiting call simply passes the leaf\'s answer back.', 'Call 1-um "No" return pannum. Kaathirukura ovvoru call-um leaf answer-a thirumba anuppum, avlo dhaan.']),
      f(11, ['', '/Sunny', '/Sunny/High'], [], T(R`\text{D15} \to \text{No}`), [lv('ŷ', L2s('predicted class', 'predict panna class'), 'No', L2s('3 calls, 2 questions', '3 calls, 2 questions'), true)], ['<code>print</code> shows <b>No</b>: the same answer as walking the tree by hand.', '<code>print</code> <b>No</b> kaattum: kaila tree-la nadandha adhe answer.'], 'No'),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
 },
});
})();
