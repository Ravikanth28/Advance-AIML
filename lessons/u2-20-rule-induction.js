/* Topic 20 · Rule induction (Unit II · Rule-based learning · CO2) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* Play Tennis (Mitchell, Machine Learning, Table 3.2): 14 days, 9 Yes and 5 No */
const ATTR = ['Outlook', 'Temp', 'Humidity', 'Wind'];
const VALS = { Outlook: ['Sunny', 'Overcast', 'Rain'], Temp: ['Hot', 'Mild', 'Cool'], Humidity: ['High', 'Normal'], Wind: ['Weak', 'Strong'] };
const RAW = [['Sunny','Hot','High','Weak','No'],['Sunny','Hot','High','Strong','No'],['Overcast','Hot','High','Weak','Yes'],['Rain','Mild','High','Weak','Yes'],
  ['Rain','Cool','Normal','Weak','Yes'],['Rain','Cool','Normal','Strong','No'],['Overcast','Cool','Normal','Strong','Yes'],['Sunny','Mild','High','Weak','No'],
  ['Sunny','Cool','Normal','Weak','Yes'],['Rain','Mild','Normal','Weak','Yes'],['Sunny','Mild','Normal','Strong','Yes'],['Overcast','Mild','High','Strong','Yes'],
  ['Overcast','Hot','Normal','Weak','Yes'],['Rain','Mild','High','Strong','No']];
const mkRow = (r, d) => ({ d, Outlook: r[0], Temp: r[1], Humidity: r[2], Wind: r[3], y: r[4] });
const ROWS = RAW.map((r, i) => mkRow(r, 'D' + (i + 1)));
/* five new days with their real answers (the same small test set as Topic 13) */
const TEST = [['Sunny','Mild','High','Strong','No'],['Rain','Hot','Normal','Weak','Yes'],['Overcast','Cool','High','Strong','Yes'],['Sunny','Cool','Normal','Strong','No'],['Rain','Mild','Normal','Strong','No']].map((r, i) => mkRow(r, 'T' + (i + 1)));
/* Indian example: 12 old loan applications of a cooperative bank (Income, Credit history, Property papers → Approve) */
const LATTR = ['Income', 'Credit', 'Property'];
const LVALS = { Income: ['High', 'Medium', 'Low'], Credit: ['Good', 'Bad'], Property: ['Yes', 'No'] };
const LOAN = [['High','Good','Yes','Yes'],['High','Good','No','Yes'],['High','Bad','Yes','Yes'],['High','Bad','No','No'],
  ['Medium','Good','Yes','Yes'],['Medium','Good','No','Yes'],['Medium','Bad','Yes','No'],['Medium','Bad','No','No'],
  ['Low','Good','Yes','Yes'],['Low','Good','No','No'],['Low','Bad','Yes','No'],['Low','Bad','No','No']].map((r, i) => ({ d: 'A' + (i + 1), Income: r[0], Credit: r[1], Property: r[2], y: r[3] }));

const sum = a => a.reduce((x, y) => x + y, 0);
const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const fr = (a, b) => `\\tfrac{${a}}{${b}}`;
/* a rule = { c: { attr: value, … }, y: class }. covers = every condition is true for the row */
const covers = (c, r) => Object.entries(c).every(([a, v]) => r[a] === v);
const stats = (rule, data) => { const cv = data.filter(r => covers(rule.c, r)); const p = cv.filter(r => r.y === rule.y).length; return { cv, p, n: cv.length - p }; };
const acc = (p, n) => p + n ? p / (p + n) : 0;
const lap = (p, n, k = 2) => (p + 1) / (p + n + k);
const mest = (p, n, m, P) => (p + m * P) / (p + n + m);
const condTxt = c => Object.entries(c).map(([a, v]) => `${a} = ${v}`).join(' AND ') || 'true';
const ruleTxt = rule => `IF ${condTxt(rule.c)} THEN ${rule.y}`;
const ruleHTML = rule => `<b>IF</b> ${Object.entries(rule.c).map(([a, v]) => `<span style="color:#2e44b8">${a} = ${v}</span>`).join(' <b>AND</b> ') || '<i>true</i>'} <b>THEN</b> <b style="color:${rule.y === 'Yes' ? 'var(--acc)' : 'var(--red)'}">${rule.y}</b>`;
/* decision list: the first rule that fires gives the answer; if none fires, the default */
const runDL = (list, def, r) => { for (let i = 0; i < list.length; i++) if (covers(list[i].c, r)) return { y: list[i].y, i }; return { y: def, i: -1 }; };
const TREE_RULES = [{ c: { Outlook: 'Sunny', Humidity: 'High' }, y: 'No' }, { c: { Outlook: 'Sunny', Humidity: 'Normal' }, y: 'Yes' }, { c: { Outlook: 'Overcast' }, y: 'Yes' },
  { c: { Outlook: 'Rain', Wind: 'Weak' }, y: 'Yes' }, { c: { Outlook: 'Rain', Wind: 'Strong' }, y: 'No' }];
const DL = [{ c: { Outlook: 'Overcast' }, y: 'Yes' }, { c: { Humidity: 'High' }, y: 'No' }, { c: { Wind: 'Strong' }, y: 'No' }];
const LOAN_DL = [{ c: { Credit: 'Good', Property: 'Yes' }, y: 'Yes' }, { c: { Credit: 'Bad' }, y: 'No' }, { c: { Income: 'Low' }, y: 'No' }];
/* an unordered rule set (for conflict resolution) */
const RSET = [{ c: { Outlook: 'Overcast' }, y: 'Yes' }, { c: { Humidity: 'Normal' }, y: 'Yes' }, { c: { Outlook: 'Sunny', Humidity: 'High' }, y: 'No' }, { c: { Wind: 'Strong' }, y: 'No' }];
const yc = y => y === 'Yes' ? 'var(--acc)' : 'var(--red)';
const dataTable = (rows, attrs, opt = {}) => `<table class="t mini"><tr><th>#</th>${attrs.map(a => `<th>${a}</th>`).join('')}<th>${opt.cls || 'Play'}</th>${opt.extra ? `<th>${opt.extra[0]}</th>` : ''}</tr>${rows.map(r => `<tr${opt.hi && opt.hi.includes(r.d) ? ` style="background:${opt.hc || '#fff7e6'};font-weight:700"` : ''}${opt.dim && opt.dim.includes(r.d) ? ' style="opacity:.45"' : ''}><td>${r.d}</td>${attrs.map(a => `<td${opt.mark && opt.mark[a] === r[a] ? ' style="color:#2e44b8;font-weight:700"' : ''}>${r[a]}</td>`).join('')}<td><b style="color:${yc(r.y)}">${r.y}</b></td>${opt.extra ? `<td>${opt.extra[1](r)}</td>` : ''}</tr>`).join('')}</table>`;
const TABLE = dataTable(ROWS, ATTR);
const LOAN_TABLE = dataTable(LOAN, LATTR, { cls: 'Approve' });
/* tree drawing (uses the .tree / .tnode classes of the lab). Spec nodes: { q, kids: [[edge, node]] } · { leaf, note } */
const HLS = ' style="box-shadow:0 0 0 4px #fcd34d"';
const drawT = (n, hl) => {
  const on = hl && hl.has(n) ? HLS : '';
  if (n.leaf) return `<div class="tnode leaf ${n.cls || (n.leaf === 'Yes' ? 'yes' : 'no')}"${on}>${n.leaf}${n.note ? `<div style="font-size:.72em;font-weight:400">${n.note}</div>` : ''}</div>`;
  return `<div class="tree"><div class="tnode"${on}>${n.q}?${n.note ? `<div style="font-size:.72em;font-weight:400">${n.note}</div>` : ''}</div><div class="tkids">${n.kids.map(([v, k]) => `<div class="tbranch"><span class="elab"${hl && hl.has(k) ? ' style="color:#b45309;font-weight:700"' : ''}>${v}</span>${drawT(k, hl)}</div>`).join('')}</div></div>`;
};
const L_SH = { leaf: 'No', note: '[0+, 3−]' }, L_SN = { leaf: 'Yes', note: '[2+, 0−]' }, L_OV = { leaf: 'Yes', note: '[4+, 0−]' }, L_RW = { leaf: 'Yes', note: '[3+, 0−]' }, L_RS = { leaf: 'No', note: '[0+, 2−]' };
const N_HUM = { q: 'Humidity', kids: [['High', L_SH], ['Normal', L_SN]] }, N_WIND = { q: 'Wind', kids: [['Weak', L_RW], ['Strong', L_RS]] };
const PT_TREE = { q: 'Outlook', kids: [['Sunny', N_HUM], ['Overcast', L_OV], ['Rain', N_WIND]] };
const LEAF_PATHS = [[PT_TREE, N_HUM, L_SH], [PT_TREE, N_HUM, L_SN], [PT_TREE, L_OV], [PT_TREE, N_WIND, L_RW], [PT_TREE, N_WIND, L_RS]];
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const ruleCard = (rules, def, hiIdx, note) => `<div style="border:2px solid #98a2b3;border-radius:10px;padding:8px 12px;background:#fcfcfd;max-width:560px">${rules.map((r, i) => `<div style="padding:3px 6px;border-radius:6px;${i === hiIdx ? 'background:#fff7e6;box-shadow:0 0 0 2px #fcd34d;' : ''}">${i + 1}. ${ruleHTML(r)}</div>`).join('')}${def ? `<div style="padding:3px 6px;border-radius:6px;${hiIdx === -1 ? 'background:#fff7e6;box-shadow:0 0 0 2px #fcd34d;' : ''}"><b>ELSE</b> (default) <b style="color:${yc(def)}">${def}</b></div>` : ''}${note ? `<div class="stepinfo">${note}</div>` : ''}</div>`;

/* ── Python shared by the examples and tasks (no backslashes inside, so it is safe in a JS template) ── */
const PY_DATA = `names = ["Outlook", "Temp", "Humidity", "Wind", "class"]
table = [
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
]
data = [dict(zip(names, r)) for r in table]`;
const PY_TEST = `test = [dict(zip(names, r)) for r in [
    ["Sunny", "Mild", "High", "Strong", "No"],
    ["Rain", "Hot", "Normal", "Weak", "Yes"],
    ["Overcast", "Cool", "High", "Strong", "Yes"],
    ["Sunny", "Cool", "Normal", "Strong", "No"],
    ["Rain", "Mild", "Normal", "Strong", "No"],
]]`;
const PY_COVERS = `def covers(rule, row):
    for attr, val in rule["if"].items():
        if row[attr] != val:
            return False
    return True`;
const PY_STATS = `def stats(rule, data):
    p = n = 0
    for row in data:
        if covers(rule, row):
            if row["class"] == rule["then"]:
                p = p + 1
            else:
                n = n + 1
    return p, n`;
const PY_QUAL = `def accuracy(p, n):
    return p / (p + n) if p + n > 0 else 0

def laplace(p, n, k=2):
    return (p + 1) / (p + n + k)

def m_estimate(p, n, m, prior):
    return (p + m * prior) / (p + n + m)`;
const PY_CLASSIFY = `def classify(dlist, default, row):
    for rule in dlist:
        if covers(rule, row):
            return rule["then"]
    return default`;
const PY_T2R = `def tree_to_rules(tree, conds=None):
    if conds is None:
        conds = {}
    if not isinstance(tree, dict):            # a leaf: one finished rule
        return [{"if": conds, "then": tree}]
    attr = list(tree)[0]                      # the question at this node
    out = []
    for value, sub in tree[attr].items():
        new = dict(conds)
        new[attr] = value                     # add one condition for this branch
        out = out + tree_to_rules(sub, new)
    return out`;
const PY_SHOW = `def show(rule):
    conds = " AND ".join(a + " = " + v for a, v in rule["if"].items())
    return "IF " + (conds or "true") + " THEN " + rule["then"]`;
const PY_TREE = `TREE = {"Outlook": {"Sunny": {"Humidity": {"High": "No", "Normal": "Yes"}},
                    "Overcast": "Yes",
                    "Rain": {"Wind": {"Weak": "Yes", "Strong": "No"}}}}`;
const PY_LOAN = `lnames = ["Income", "Credit", "Property", "class"]
loan = [dict(zip(lnames, r)) for r in [
    ["High", "Good", "Yes", "Yes"], ["High", "Good", "No", "Yes"],
    ["High", "Bad", "Yes", "Yes"], ["High", "Bad", "No", "No"],
    ["Medium", "Good", "Yes", "Yes"], ["Medium", "Good", "No", "Yes"],
    ["Medium", "Bad", "Yes", "No"], ["Medium", "Bad", "No", "No"],
    ["Low", "Good", "Yes", "Yes"], ["Low", "Good", "No", "No"],
    ["Low", "Bad", "Yes", "No"], ["Low", "Bad", "No", "No"],
]]`;

/* ---------- Real life first: the bank officer's rulebook ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? The loan officer\'s rulebook', b: `
    <p class="big">Kavitha madam has approved or rejected loans at a cooperative bank near Thanjavur for 20 years. She is retiring. The new officer asks: <b>"Teach me how you decide."</b> She cannot hand over her brain, but the bank has her old register. Can we turn the register into a short <b>rulebook</b> that anyone can read?</p>
    ${ruleCard(LOAN_DL, 'Yes', null, 'The rulebook learnt from 12 old applications (read top to bottom, the first rule that matches decides).')}
    <ul class="pts">
      <li><b>Rule 1</b> matched 3 old applications (A1, A5, A9); all 3 were approved.</li>
      <li><b>Rule 2</b> matched 6 applications; 5 of them were really rejected (one, A3, was approved).</li>
      <li>Following the rulebook on all 12 old applications gives the right decision <b>11 times out of 12</b>.</li>
      <li>Each rule can be read <b>on its own</b>, checked by an auditor, and explained to a customer: "Rejected because the credit history is bad."</li>
    </ul>
    <div class="remember"><b>Rule induction</b> = learning such IF–THEN rules automatically from examples. A decision tree (Unit I) also gives an answer, but a list of rules is easier to read, to check and to edit one rule at a time.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🏦 <b>Banks</b>: credit rules that an auditor can check</div><div>🌾 <b>Agri officer</b>: IF soil = clay AND rain = high THEN paddy</div><div>🏥 <b>Hospital triage</b>: IF fever AND low BP THEN urgent</div><div>📧 <b>Spam filter</b>: IF "lottery" AND unknown sender THEN spam</div></div>`,
  tb: `
    <p class="big">Kavitha madam Thanjavur pakkathula oru cooperative bank-la 20 varusham loans approve / reject pannirukaanga. Ippo retire aaguraanga. Pudhu officer kekkuraaru: <b>"Neenga epdi decide pannureenga nu sollikudunga."</b> Avanga moolaiya kudukka mudiyaadhu, aana bank-kitta avanga pazhaya register irukku. Andha register-a yaar venaalum padikkura oru chinna <b>rulebook</b>-aa maatha mudiyumaa?</p>
    ${ruleCard(LOAN_DL, 'Yes', null, '12 pazhaya applications-la irundhu kathukitta rulebook (mela irundhu keezha padinga, first match aagura rule decide pannum).')}
    <ul class="pts">
      <li><b>Rule 1</b> 3 pazhaya applications-ku match aachu (A1, A5, A9); moonum approve aanadhu.</li>
      <li><b>Rule 2</b> 6 applications-ku match aachu; adhula 5 nijamaave reject (onnu, A3, approve aanadhu).</li>
      <li>12 pazhaya applications-layum rulebook-a follow panna <b>12-la 11 thadava</b> correct decision varum.</li>
      <li>Ovvoru rule-ayum <b>thaniyaa</b> padikkalaam, auditor check pannalaam, customer-ku explain pannalaam: "Credit history bad, adhanaala reject."</li>
    </ul>
    <div class="remember"><b>Rule induction</b> = examples-la irundhu indha maadhiri IF–THEN rules-a thaanaa kathukradhu. Decision tree (Unit I)-um answer kudukkum, aana rules list-a padikka, check panna, oru oru rule-aa edit panna easy.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🏦 <b>Banks</b>: auditor check pannura credit rules</div><div>🌾 <b>Agri officer</b>: IF soil = clay AND mazhai = high THEN paddy</div><div>🏥 <b>Hospital triage</b>: IF fever AND low BP THEN urgent</div><div>📧 <b>Spam filter</b>: IF "lottery" AND theriyaadha sender THEN spam</div></div>`,
  help: { say: 'The register has 12 old applications (6 approved, 6 rejected). We check the rulebook on each one: the first rule that matches gives the decision, and we count how often it agrees with what really happened.',
    words: [['Rule', L2s('a sentence IF conditions THEN decision', 'IF conditions THEN decision nu oru vaakkiyam')], ['Rule induction', L2s('learning rules from examples', 'examples-la irundhu rules kathukradhu')]],
    steps: [['Rule 1 (Credit = Good AND Property = Yes → Yes) matches A1, A5, A9: all approved.', R`3 \text{ correct of } 3`], ['Rule 2 (Credit = Bad → No) matches the 6 bad-credit applications; A3 was approved.', R`5 \text{ correct of } 6`], ['Rule 3 (Income = Low → No) now sees only A2, A6, A10 (the rest are already decided); it matches A10, rejected.', R`1 \text{ correct of } 1`], ['Nothing matched A2 and A6: the default says Yes; both were approved.', R`2 \text{ correct of } 2`], ['Total.', R`\tfrac{3 + 5 + 1 + 2}{12} = \tfrac{11}{12} = 0.917`]],
    answer: 'The 3-rule rulebook (plus a default) reproduces 11 of Kavitha madam\'s 12 decisions (91.7%), and every rule can be read and checked on its own.',
    tg: { say: 'Register-la 12 pazhaya applications (6 approve, 6 reject). Ovvonnukkum rulebook-a check pannrom: first match aagura rule decision kudukkum, adhu nijamaa nadandhadhoda evlo thadava match aagudhu nu ennurom.',
      steps: ['Rule 1 (Credit = Good AND Property = Yes → Yes) A1, A5, A9-ku match: ellam approve.', 'Rule 2 (Credit = Bad → No) 6 bad-credit applications-ku match; A3 approve aanadhu.', 'Rule 3 (Income = Low → No) ippo A2, A6, A10 mattum paakkum (meedhi already decide aagiduchu); A10-ku match, reject.', 'A2, A6-ku edhuvum match aagala: default Yes sollum; rendum approve aanadhu.', 'Mottham.'],
      answer: '3-rule rulebook (+ default) Kavitha madam-oda 12 decisions-la 11-a (91.7%) apdiye kudukkudhu, ovvoru rule-ayum thaniyaa padichu check pannalaam.' } },
  check: { q: 'A new applicant: Income = Medium, Credit = Bad, Property = Yes. Reading the rulebook from the top, what is the decision?', opts: [['Approve (rule 1)', 'Approve (rule 1)'], ['Reject (rule 2)', 'Reject (rule 2)'], ['Approve (default)', 'Approve (default)']], ans: 1,
    why: 'Rule 1 needs Credit = Good, so it does not match. Rule 2 (Credit = Bad) matches, so the answer is Reject, and we stop reading.', hint: 'Check rule 1 first: are both of its conditions true?',
    tg: { q: 'Pudhu applicant: Income = Medium, Credit = Bad, Property = Yes. Rulebook-a mela irundhu padicha decision enna?', why: 'Rule 1-ku Credit = Good venum, so match aagala. Rule 2 (Credit = Bad) match aagudhu, so answer Reject, padikkradha nirutthidrom.', hint: 'Modhalla rule 1 check pannunga: adhoda rendu conditions-um true-aa?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`r:\ A_1 = v_1 \wedge A_2 = v_2 \Rightarrow c`, 'rule = {"if": {"A1": "v1", "A2": "v2"}, "then": "c"}', 'a rule: conditions (a dictionary) and a class', 'oru rule: conditions (dictionary), oru class'],
  ['#0f766e', R`\text{covers}(r, x) \iff \forall (A, v):\ x_A = v`, 'if row[attr] != val: return False … return True', 'the rule fires only if every condition is true', 'ella condition-um true-na mattum rule fire aagum'],
  ['#d97706', R`p = |\{x \text{ covered} : y(x) = c\}|`, 'if row["class"] == rule["then"]: p = p + 1', 'covered examples of the rule\'s class', 'rule class-oda covered examples'],
  ['#c9403a', R`n = |\{x \text{ covered} : y(x) \ne c\}|`, 'else: n = n + 1', 'covered examples of another class (mistakes)', 'vera class covered examples (mistakes)'],
  ['#6d4bc2', R`\text{coverage} = \frac{p + n}{N}`, '(p + n) / len(data)', 'share of all examples the rule fires on', 'rule fire aagura examples share'],
  ['#0f766e', R`\text{acc} = \frac{p}{p + n}`, 'p / (p + n) if p + n > 0 else 0', 'accuracy (confidence) of the rule', 'rule-oda accuracy (confidence)'],
  ['#2e44b8', R`\text{Laplace} = \frac{p + 1}{p + n + k}`, '(p + 1) / (p + n + k)', 'accuracy that does not trust tiny coverage', 'chinna coverage-a nambaadha accuracy'],
  ['#d97706', R`\hat{y} = c_{i^*},\ i^* = \min\{i : r_i \text{ covers } x\}`, 'for rule in dlist: if covers(rule, row): return rule["then"]', 'decision list: the first rule that fires wins', 'decision list: first fire aagura rule jeyikkum'],
  ['#c9403a', R`\text{no rule fires} \Rightarrow \hat{y} = c_{\text{default}}`, 'return default', 'the default rule at the end of the list', 'list kadaisila default rule'],
  ['#6d4bc2', R`\text{path root} \to \text{leaf} \Rightarrow \bigwedge (A = v) \Rightarrow \text{leaf class}`, 'new[attr] = value; tree_to_rules(sub, new)', 'tree → rules: one condition per edge, one rule per leaf', 'tree → rules: ovvoru edge-kkum oru condition, ovvoru leaf-kkum oru rule'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of a rule is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the maths with the Python line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, maths-oda ovvoru piece-ayum adha pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to turn rule maths into code:</b> a rule is a dictionary of conditions plus a class; "covers" is a loop that returns <code>False</code> at the first wrong condition; p and n are two counters; every quality measure is one line of arithmetic on p and n; a decision list is a loop that <code>return</code>s at the first rule that fires.', '<b>Rule maths-a code-aa maatha:</b> rule = conditions dictionary + oru class; "covers" = first thappaana condition-la <code>False</code> return pannura loop; p, n = rendu counters; ovvoru quality measure-um p, n mela oru line arithmetic; decision list = first fire aagura rule-la <code>return</code> pannura loop.')}</div>`,
  help: { say: 'The Python functions are the definitions written line by line: covers checks each condition, stats counts p and n, the measures are formulas in p and n, and classify walks the list.',
    formula: [[R`\text{Laplace}(r) = \frac{p + 1}{p + n + k}`, L2s('the main quality measure of this topic', 'indha topic-oda main quality measure')]],
    steps: [['A rule with 2 conditions is a dictionary with 2 keys.', R`\{\text{Outlook: Sunny, Humidity: High}\} \Rightarrow \text{No}`], ['covers is an AND of all conditions: one wrong condition is enough to say False.', R`\text{True} \wedge \text{False} = \text{False}`], ['stats on Play Tennis for that rule.', R`p = 3,\ n = 0`], ['The measures.', R`\text{acc} = \tfrac33 = 1,\quad \text{Laplace} = \tfrac{4}{5} = 0.8`]],
    answer: 'Rule = dict + class; covers = AND loop; stats = two counters; measures = formulas in p, n; decision list = loop with return.',
    tg: { say: 'Python functions = definitions-a line by line ezhudhunadhu: covers ovvoru condition-ayum check pannum, stats p, n-a ennum, measures p, n-la formulas, classify list-la nadakkum.',
      steps: ['2 conditions rule = 2 keys irukura dictionary.', 'covers = ella conditions-oda AND: oru condition thappaa irundhaale False.', 'Play Tennis-la andha rule-ku stats.', 'Measures.'],
      answer: 'Rule = dict + class; covers = AND loop; stats = rendu counters; measures = p, n formulas; decision list = return irukura loop.' } },
  check: { q: 'Which Python line makes a decision list stop at the first rule that fires?', opts: ['<code>return default</code>', '<code>if covers(rule, row): return rule["then"]</code>', '<code>p = p + 1</code>'], ans: 1,
    why: '<code>return</code> leaves the function at once, so later rules are never looked at. That is exactly "the first rule that fires wins".', hint: 'Which line leaves the loop as soon as a rule matches?',
    tg: { q: 'Endha Python line decision list-a first fire aagura rule-la nirutha vaikkum?', why: '<code>return</code> udane function-a vittu veliya varum, so adutha rules-a paakkave paakkaadhu. Adhu dhaan "first fire aagura rule jeyikkum".', hint: 'Rule match aanadhum loop-a vittu veliya vara line endhu?' } } };

/* ---------- the slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'The words', t: 'Words we use in this topic', b: `
    <p class="big">Unit I learnt <b>trees</b>. Unit II learns <b>rules</b>: short IF–THEN sentences. Here are the new words. Each one gets its own slide, with a picture, before we use it.</p>
    <div class="glossary">
      <div><b>Rule</b>A sentence "IF conditions THEN class", e.g. IF Outlook = Sunny AND Humidity = High THEN Play = No.</div>
      <div><b>Condition (literal)</b>One test of one attribute, such as Humidity = High. It is true or false for each example.</div>
      <div><b>Antecedent (body)</b>The IF part: one or more conditions joined by AND (a <b>conjunction</b>).</div>
      <div><b>Consequent (head)</b>The THEN part: the class the rule predicts.</div>
      <div><b>Covers / fires</b>A rule covers an example when <b>all</b> its conditions are true for that example.</div>
      <div><b>Coverage</b>How many examples a rule covers (or that number ÷ all examples).</div>
      <div><b>p and n</b>Covered examples of the rule's class (p, correct) and of other classes (n, mistakes).</div>
      <div><b>Accuracy (confidence)</b>p ÷ (p + n): how often the rule is right when it fires.</div>
      <div><b>Laplace estimate</b>(p + 1) ÷ (p + n + k): an accuracy that does not trust rules that cover very few examples.</div>
      <div><b>Rule set</b>A collection of rules used together, in any order (unordered).</div>
      <div><b>Decision list</b>An <b>ordered</b> list of rules ending in a <b>default rule</b>; the first rule that fires decides.</div>
      <div><b>Rule induction</b>Learning a rule set or decision list from training examples.</div>
    </div>
    <div class="remember"><b>Our goal:</b> read and write rules, measure each rule (coverage, accuracy, Laplace), use rule sets and decision lists to classify, turn a decision tree into rules, and evaluate rules on a test set, by hand and in Python. Topics 21 and 22 then learn rules automatically (OneR, sequential covering).</div>`,
    tb: `
    <p class="big">Unit I-la <b>trees</b> kathukittom. Unit II-la <b>rules</b> kathukkurom: chinna IF–THEN vaakkiyangal. Inga pudhu words. Ovvonnukkum use panradhukku munnaadi picture-oda thani slide varum.</p>
    <div class="glossary">
      <div><b>Rule</b>"IF conditions THEN class" nu oru vaakkiyam, e.g. IF Outlook = Sunny AND Humidity = High THEN Play = No.</div>
      <div><b>Condition (literal)</b>Oru attribute-oda oru test, Humidity = High maadhiri. Ovvoru example-kkum true illa false.</div>
      <div><b>Antecedent (body)</b>IF part: AND-aal serndha onno pala conditions (oru <b>conjunction</b>).</div>
      <div><b>Consequent (head)</b>THEN part: rule predict pannura class.</div>
      <div><b>Covers / fires</b>Oru example-ku rule-oda <b>ella</b> conditions-um true-na, rule andha example-a cover pannudhu.</div>
      <div><b>Coverage</b>Rule evlo examples-a cover pannudhu (illa andha number ÷ ella examples).</div>
      <div><b>p and n</b>Rule class-oda covered examples (p, correct), vera class covered examples (n, mistakes).</div>
      <div><b>Accuracy (confidence)</b>p ÷ (p + n): rule fire aagum bodhu evlo thadava correct.</div>
      <div><b>Laplace estimate</b>(p + 1) ÷ (p + n + k): romba kammi examples cover pannura rules-a nambaadha accuracy.</div>
      <div><b>Rule set</b>Serndhu use pannura rules collection, endha order-um illa (unordered).</div>
      <div><b>Decision list</b><b>Order</b> irukura rules list, kadaisila <b>default rule</b>; first fire aagura rule decide pannum.</div>
      <div><b>Rule induction</b>Training examples-la irundhu rule set illa decision list kathukradhu.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> rules padikka, ezhudha, ovvoru rule-ayum measure panna (coverage, accuracy, Laplace), rule sets, decision lists vechu classify panna, decision tree-a rules-aa maatha, test set-la rules-a evaluate panna — kaila-yum Python-layum. Appuram Topics 21, 22-la rules-a thaanaa kathukkum (OneR, sequential covering).</div>`,
    help: { say: 'All the words describe one simple object, an IF–THEN rule, and a few numbers about it. The numbers come from counting the examples the rule fires on.',
      words: [['Literal', L2s('one condition, attribute = value', 'oru condition, attribute = value')], ['Conjunction', L2s('conditions joined by AND; all must be true', 'AND-aal serndha conditions; ellam true aaganum')], ['Default rule', L2s('the answer when no rule fires (usually the majority class)', 'endha rule-um fire aagaadha bodhu answer (perumbaalum majority class)')]],
      steps: [['A rule from the Play Tennis tree.', R`\text{Outlook} = \text{Sunny} \wedge \text{Humidity} = \text{High} \Rightarrow \text{No}`], ['It has 2 literals in its antecedent.', R`|\text{body}| = 2`], ['It covers D1, D2, D8; all three are No.', R`p = 3,\ n = 0`], ['Its accuracy and Laplace estimate.', R`\tfrac33 = 1,\qquad \tfrac{3+1}{3+0+2} = 0.8`]],
      answer: 'A rule = conjunction of literals ⇒ class; we judge it by coverage, accuracy and Laplace.',
      tg: { say: 'Ella words-um oru simple vishayatha pathi: oru IF–THEN rule, adhu pathi konjam numbers. Rule fire aagura examples-a ennuna andha numbers varum.',
        steps: ['Play Tennis tree-la irundhu oru rule.', 'Adhoda antecedent-la 2 literals.', 'Adhu D1, D2, D8-a cover pannudhu; moonum No.', 'Adhoda accuracy, Laplace estimate.'],
        answer: 'Rule = literals-oda conjunction ⇒ class; coverage, accuracy, Laplace vechu judge pannrom.' } } },

  { k: 'New word', t: 'A rule: IF conditions THEN class', b: `
    ${wordBox('Rule (IF–THEN rule)', 'A sentence that says: <b>if</b> these things are all true about an example, <b>then</b> it belongs to this class. The IF part is a list of <b>conditions</b> joined by AND; the THEN part is the <b>class</b>.', `${T(R`r:\ (A_1 = v_1) \wedge (A_2 = v_2) \wedge \cdots \wedge (A_j = v_j) \Rightarrow y = c`)}. Each ${T(R`(A_i = v_i)`)} is a <b>literal</b>; their AND is the <b>antecedent</b>; ${T('y = c')} is the <b>consequent</b>.`, 'A classifier made of rules is easy to read and to explain. A rule with no conditions (empty body, written true ⇒ c) fires on every example: that is the <b>default rule</b>.', { plain: 'Oru vaakkiyam: oru example pathi <b>indha ellame</b> true-na, <b>appo</b> adhu indha class. IF part = AND-aal serndha <b>conditions</b>; THEN part = <b>class</b>.', ml: 'Rules-aal aana classifier padikka, explain panna easy. Condition-e illaadha rule (empty body) ovvoru example-layum fire aagum: adhu dhaan <b>default rule</b>.' })}
    <div style="margin:12px 0;padding:10px 14px;border:2px dashed #98a2b3;border-radius:10px;max-width:720px;font-size:1.05em">
      <b>IF</b> <span style="background:#e8edff;padding:2px 6px;border-radius:5px">Outlook = Sunny</span> <b>AND</b> <span style="background:#e8edff;padding:2px 6px;border-radius:5px">Humidity = High</span> <b>THEN</b> <span style="background:#fde8e7;padding:2px 6px;border-radius:5px">Play = No</span>
      <div class="stepinfo">blue boxes = literals (conditions) · both together = antecedent (body) · red box = consequent (head)</div></div>
    <table class="t"><tr><th>Part</th><th>Here</th><th>Meaning</th></tr>
      <tr><td>Literal 1</td><td>Outlook = Sunny</td><td>true for D1, D2, D8, D9, D11</td></tr>
      <tr><td>Literal 2</td><td>Humidity = High</td><td>true for D1, D2, D3, D4, D8, D12, D14</td></tr>
      <tr><td>Antecedent (AND)</td><td>both literals</td><td>true only where <b>both</b> are true: D1, D2, D8</td></tr>
      <tr><td>Consequent</td><td>Play = No</td><td>what the rule predicts for D1, D2, D8</td></tr></table>
    <div class="remember"><b>AND makes a rule narrower.</b> Every extra condition can only keep or remove examples, never add them. That is why "Sunny AND High" fires on 3 days, while "Sunny" alone fires on 5.</div>`,
    tb: `
    ${wordBox('Rule (IF–THEN rule)', 'A sentence that says: <b>if</b> these things are all true about an example, <b>then</b> it belongs to this class. The IF part is a list of <b>conditions</b> joined by AND; the THEN part is the <b>class</b>.', `${T(R`r:\ (A_1 = v_1) \wedge (A_2 = v_2) \wedge \cdots \wedge (A_j = v_j) \Rightarrow y = c`)}. Ovvoru ${T(R`(A_i = v_i)`)}-um oru <b>literal</b>; avanga AND = <b>antecedent</b>; ${T('y = c')} = <b>consequent</b>.`, 'A classifier made of rules is easy to read and to explain. A rule with no conditions (empty body) fires on every example: that is the <b>default rule</b>.', { plain: 'Oru vaakkiyam: oru example pathi <b>indha ellame</b> true-na, <b>appo</b> adhu indha class. IF part = AND-aal serndha <b>conditions</b>; THEN part = <b>class</b>.', ml: 'Rules-aal aana classifier padikka, explain panna easy. Condition-e illaadha rule (empty body) ovvoru example-layum fire aagum: adhu dhaan <b>default rule</b>.' })}
    <div style="margin:12px 0;padding:10px 14px;border:2px dashed #98a2b3;border-radius:10px;max-width:720px;font-size:1.05em">
      <b>IF</b> <span style="background:#e8edff;padding:2px 6px;border-radius:5px">Outlook = Sunny</span> <b>AND</b> <span style="background:#e8edff;padding:2px 6px;border-radius:5px">Humidity = High</span> <b>THEN</b> <span style="background:#fde8e7;padding:2px 6px;border-radius:5px">Play = No</span>
      <div class="stepinfo">blue boxes = literals (conditions) · rendum serndhu = antecedent (body) · red box = consequent (head)</div></div>
    <table class="t"><tr><th>Part</th><th>Inga</th><th>Artham</th></tr>
      <tr><td>Literal 1</td><td>Outlook = Sunny</td><td>D1, D2, D8, D9, D11-ku true</td></tr>
      <tr><td>Literal 2</td><td>Humidity = High</td><td>D1, D2, D3, D4, D8, D12, D14-ku true</td></tr>
      <tr><td>Antecedent (AND)</td><td>rendu literals-um</td><td><b>rendum</b> true aagura idathula mattum true: D1, D2, D8</td></tr>
      <tr><td>Consequent</td><td>Play = No</td><td>D1, D2, D8-ku rule predict pannuradhu</td></tr></table>
    <div class="remember"><b>AND rule-a narrow aakkum.</b> Ovvoru extra condition-um examples-a vechukkalaam illa remove pannalaam, pudhusa add pannave mudiyaadhu. Adhanaala dhaan "Sunny AND High" 3 days-la fire aagudhu, "Sunny" mattum 5 days-la.</div>`,
    help: { say: 'A rule is an AND of simple tests. An example satisfies the rule only when every test is true for it; then the rule predicts its class.',
      words: [['Antecedent', L2s('the IF part (body)', 'IF part (body)')], ['Consequent', L2s('the THEN part (head)', 'THEN part (head)')], ['Literal', L2s('attribute = value', 'attribute = value')]],
      symbols: [[T(R`\wedge`), L2s('AND: both sides must be true', 'AND: rendu pakkamum true aaganum'), 'Sunny ∧ High'], [T(R`\Rightarrow`), L2s('then (implies)', 'appo (implies)'), '⇒ No'], [T('j'), L2s('number of literals in the body', 'body-la literals ennikkai'), '2']],
      steps: [['Literal 1 is true on 5 days.', R`\{D1, D2, D8, D9, D11\}`], ['Literal 2 is true on 7 days.', R`\{D1, D2, D3, D4, D8, D12, D14\}`], ['The AND keeps only days in both lists (the intersection).', R`\{D1, D2, D8\}`], ['All three are No, so the rule is right every time it fires.', R`3 \text{ of } 3`]],
      answer: 'IF Outlook = Sunny AND Humidity = High THEN No: 2 literals, fires on D1, D2, D8, correct on all 3.',
      tg: { say: 'Rule = simple tests-oda AND. Ovvoru test-um true-na mattum example rule-a satisfy pannum; appo rule adhoda class-a predict pannum.',
        steps: ['Literal 1 5 days-la true.', 'Literal 2 7 days-la true.', 'AND rendu list-layum irukura days-a mattum vechukkum (intersection).', 'Moonum No, so fire aagura ovvoru thadavaiyum rule correct.'],
        answer: 'IF Outlook = Sunny AND Humidity = High THEN No: 2 literals, D1, D2, D8-la fire, moonulayum correct.' } },
    check: { q: 'How many literals (conditions) does the rule IF Outlook = Rain AND Wind = Weak THEN Play = Yes have?', opts: ['1', '2', '3'], ans: 1,
      why: 'Two tests: Outlook = Rain and Wind = Weak. The THEN part (Play = Yes) is the consequent, not a literal of the body.', hint: 'Count only the tests in the IF part.',
      tg: { q: 'IF Outlook = Rain AND Wind = Weak THEN Play = Yes rule-la evlo literals (conditions)?', why: 'Rendu tests: Outlook = Rain, Wind = Weak. THEN part (Play = Yes) consequent, body literal illa.', hint: 'IF part-la irukura tests-a mattum ennunga.' } } },

  { k: 'New word', t: 'Covering: on which examples does a rule fire?', b: `
    ${wordBox('Cover / coverage', 'A rule <b>covers</b> (fires on) an example when every condition of the rule is true for it. The <b>coverage</b> is how many examples it covers.', `${T(R`\text{Cov}(r) = \{x \in S : x \text{ satisfies body}(r)\}`)}, ${T(R`|\text{Cov}(r)| = p + n`)}; as a share ${T(R`\text{coverage}(r) = \frac{p + n}{N}`)}.`, 'Covering does <b>not</b> look at the class. It only asks "is the IF part true?". Whether the rule is right is decided afterwards, by comparing its THEN class with the true class (p and n).', { plain: 'Rule-oda ovvoru condition-um oru example-ku true-na, rule andha example-a <b>cover</b> pannudhu (fire aagudhu). <b>Coverage</b> = evlo examples-a cover pannudhu.', ml: 'Cover panna class-a paakkaadhu. "IF part true-aa?" nu mattum kekkum. Rule correct-aa nu appuram, THEN class-a true class-oda compare panni decide pannrom (p, n).' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. The rule <b>IF Outlook = Sunny AND Humidity = High THEN No</b> checks the 14 days one by one. <b>Left:</b> the two condition checks (the lit one is being tested). <b>Middle:</b> the table (covered days turn yellow). <b>Right:</b> the counters.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>IF Outlook = Sunny AND Humidity = High THEN No</b> rule 14 days-ayum onnu onnaa check pannum. <b>Left:</b> rendu condition checks (light aanadhu ippo test aagudhu). <b>Naduvula:</b> table (cover aana days yellow aagum). <b>Right:</b> counters.')}</p>
    <div class="anim" data-anim="fire"></div>
    <div class="remember">${L2s('<b>Result:</b> the rule covers D1, D2, D8 (coverage 3 of 14 = 0.214). All three are No, so p = 3 and n = 0. A day that fails the <b>first</b> condition is rejected at once; the second condition is never checked.', '<b>Result:</b> rule D1, D2, D8-a cover pannudhu (coverage 14-la 3 = 0.214). Moonum No, so p = 3, n = 0. <b>First</b> condition-laye fail aagura day udane reject; second condition check-e aagaadhu.')}</div>`,
    help: { say: 'Go through the examples one by one. For each, test the conditions in order; stop at the first false one. If all are true, the example is covered; then compare classes to add it to p or n.',
      formula: [[R`\text{coverage}(r) = \frac{|\text{Cov}(r)|}{N} = \frac{p + n}{N}`, L2s('share of the data the rule fires on', 'rule fire aagura data share')]],
      symbols: [[T('N'), L2s('number of examples', 'mottha examples'), '14'], [T('p'), L2s('covered and of the rule\'s class', 'cover aagi rule class'), '3'], [T('n'), L2s('covered but of another class', 'cover aagi vera class'), '0']],
      steps: [['Days with Outlook = Sunny (first condition true).', R`D1, D2, D8, D9, D11`], ['Of these, Humidity = High (second condition true).', R`D1, D2, D8`], ['Covered days and their classes.', R`\text{No, No, No} \Rightarrow p = 3,\ n = 0`], ['Coverage as a share.', R`\tfrac{3}{14} = 0.214`]],
      answer: 'Cov(r) = {D1, D2, D8}: 3 days, coverage 0.214, p = 3, n = 0.',
      tg: { say: 'Examples-a onnu onnaa paarunga. Ovvonnukkum conditions-a order-la test pannunga; first false-la nirutthunga. Ellam true-na example cover aagudhu; appuram class compare panni p illa n-la serunga.',
        steps: ['Outlook = Sunny days (first condition true).', 'Ivangalla Humidity = High (second condition true).', 'Cover aana days, avanga classes.', 'Coverage share-aa.'],
        answer: 'Cov(r) = {D1, D2, D8}: 3 days, coverage 0.214, p = 3, n = 0.' } },
    check: { q: 'The rule IF Humidity = Normal THEN Play = Yes. On how many of the 14 days does it fire?', opts: ['6', '7', '14'], ans: 1,
      why: 'Humidity = Normal on D5, D6, D7, D9, D10, D11, D13: 7 days. (6 of them are Yes and 1, D6, is No, but covering does not look at the class.)', hint: 'Count the Normal days in the Humidity column; ignore the Play column.',
      tg: { q: 'IF Humidity = Normal THEN Play = Yes rule. 14 days-la evlo days-la fire aagum?', why: 'D5, D6, D7, D9, D10, D11, D13-la Humidity = Normal: 7 days. (Adhula 6 Yes, 1 (D6) No, aana cover class-a paakkaadhu.)', hint: 'Humidity column-la Normal days-a ennunga; Play column-a vidunga.' } } },

  { k: 'Theory', t: 'Accuracy of a rule: p correct, n wrong', b: `
    <p class="big">When a rule fires, it is right on the <b>p</b> covered examples of its class and wrong on the <b>n</b> others. Its <b>accuracy</b> (also called <b>confidence</b>) is the share of right answers.</p>
    <div class="fbox">${T(R`\text{accuracy}(r) = \frac{p}{p + n}\qquad\qquad \text{coverage}(r) = \frac{p + n}{N}`)}</div>
    <table class="t"><tr><th>Rule (Play Tennis, N = 14)</th><th>covered</th><th>p</th><th>n</th><th>coverage</th><th>accuracy</th></tr>
      <tr><td>IF Outlook = Overcast THEN Yes</td><td>4</td><td>4</td><td>0</td><td>0.286</td><td><b>1.000</b></td></tr>
      <tr><td>IF Humidity = Normal THEN Yes</td><td>7</td><td>6</td><td>1</td><td>0.500</td><td>0.857</td></tr>
      <tr><td>IF Wind = Weak THEN Yes</td><td>8</td><td>6</td><td>2</td><td>0.571</td><td>0.750</td></tr>
      <tr><td>IF Outlook = Sunny THEN No</td><td>5</td><td>3</td><td>2</td><td>0.357</td><td>0.600</td></tr>
      <tr><td>IF Humidity = High THEN No</td><td>7</td><td>4</td><td>3</td><td>0.500</td><td>0.571</td></tr>
      <tr><td>IF Wind = Strong THEN No</td><td>6</td><td>3</td><td>3</td><td>0.429</td><td>0.500</td></tr>
      <tr><td>IF true THEN Yes (default)</td><td>14</td><td>9</td><td>5</td><td>1.000</td><td>0.643</td></tr></table>
    <div class="remember"><b>Coverage and accuracy pull in opposite directions.</b> The empty rule covers everything but is right only 64% of the time. Adding conditions usually raises accuracy and lowers coverage. A good rule has <b>both</b>: it is right most of the time <b>and</b> it fires on enough examples to be trusted.</div>`,
    tb: `
    <p class="big">Rule fire aagum bodhu, adhoda class-la irukura <b>p</b> covered examples-la correct, meedhi <b>n</b>-la thappu. Adhoda <b>accuracy</b> (<b>confidence</b>-num solluvaanga) = correct answers share.</p>
    <div class="fbox">${T(R`\text{accuracy}(r) = \frac{p}{p + n}\qquad\qquad \text{coverage}(r) = \frac{p + n}{N}`)}</div>
    <table class="t"><tr><th>Rule (Play Tennis, N = 14)</th><th>covered</th><th>p</th><th>n</th><th>coverage</th><th>accuracy</th></tr>
      <tr><td>IF Outlook = Overcast THEN Yes</td><td>4</td><td>4</td><td>0</td><td>0.286</td><td><b>1.000</b></td></tr>
      <tr><td>IF Humidity = Normal THEN Yes</td><td>7</td><td>6</td><td>1</td><td>0.500</td><td>0.857</td></tr>
      <tr><td>IF Wind = Weak THEN Yes</td><td>8</td><td>6</td><td>2</td><td>0.571</td><td>0.750</td></tr>
      <tr><td>IF Outlook = Sunny THEN No</td><td>5</td><td>3</td><td>2</td><td>0.357</td><td>0.600</td></tr>
      <tr><td>IF Humidity = High THEN No</td><td>7</td><td>4</td><td>3</td><td>0.500</td><td>0.571</td></tr>
      <tr><td>IF Wind = Strong THEN No</td><td>6</td><td>3</td><td>3</td><td>0.429</td><td>0.500</td></tr>
      <tr><td>IF true THEN Yes (default)</td><td>14</td><td>9</td><td>5</td><td>1.000</td><td>0.643</td></tr></table>
    <div class="remember"><b>Coverage-um accuracy-um ethir ethir pakkam izhukkum.</b> Empty rule ellathaiyum cover pannum, aana 64% mattum correct. Conditions add panna perumbaalum accuracy yerum, coverage kuraiyum. Nalla rule-ku <b>rendum</b> venum: adhigama correct-aa irukkanum <b>and</b> nambura alavukku examples-la fire aaganum.</div>`,
    help: { say: 'Count the covered examples, split them by class into p (same class as the rule) and n (other classes), then divide.',
      formula: [[R`\text{accuracy} = \frac{p}{p+n}`, L2s('right answers ÷ times the rule fires', 'correct answers ÷ rule fire aana thadavai')], [R`\text{error} = \frac{n}{p+n} = 1 - \text{accuracy}`, L2s('share of wrong answers', 'thappu answers share')]],
      symbols: [[T('p'), L2s('covered, rule\'s class', 'covered, rule class'), '6 (Wind = Weak)'], [T('n'), L2s('covered, other class', 'covered, vera class'), '2'], [T('N'), L2s('all examples', 'ella examples'), '14']],
      steps: [['Wind = Weak days: D1, D3, D4, D5, D8, D9, D10, D13.', R`p + n = 8`], ['Yes among them: all except D1 and D8.', R`p = 6,\ n = 2`], ['Accuracy.', R`\tfrac{6}{8} = 0.750`], ['Coverage.', R`\tfrac{8}{14} = 0.571`], ['Compare with Overcast → Yes: more accurate, less coverage.', R`1.000 \text{ vs } 0.750,\quad 0.286 \text{ vs } 0.571`]],
      answer: 'IF Wind = Weak THEN Yes: p = 6, n = 2, accuracy 0.75, coverage 0.571.',
      tg: { say: 'Covered examples-a enni, class vechu p (rule class), n (vera class)-aa pirichu, divide pannunga.',
        steps: ['Wind = Weak days: D1, D3, D4, D5, D8, D9, D10, D13.', 'Adhula Yes: D1, D8 thavira ellam.', 'Accuracy.', 'Coverage.', 'Overcast → Yes-oda compare: accuracy adhigam, coverage kammi.'],
        answer: 'IF Wind = Weak THEN Yes: p = 6, n = 2, accuracy 0.75, coverage 0.571.' } },
    check: { q: 'IF Temp = Cool THEN Yes covers D5, D6, D7, D9; only D6 is No. What is its accuracy?', opts: ['0.25', '0.75', '0.286'], ans: 1,
      why: 'p = 3 (D5, D7, D9 are Yes), n = 1 (D6). Accuracy = 3 / 4 = 0.75. (0.286 = 4/14 is its coverage.)', hint: 'p ÷ (p + n), not covered ÷ 14.',
      tg: { q: 'IF Temp = Cool THEN Yes D5, D6, D7, D9-a cover pannudhu; D6 mattum No. Accuracy enna?', why: 'p = 3 (D5, D7, D9 Yes), n = 1 (D6). Accuracy = 3 / 4 = 0.75. (0.286 = 4/14 adhoda coverage.)', hint: 'p ÷ (p + n), covered ÷ 14 illa.' } } },

  { k: 'Theory', t: 'Do not trust tiny rules: Laplace and m-estimate', b: `
    <p class="big">Take day D9 and write it as a rule with all four conditions: <b>IF Sunny AND Cool AND Normal AND Weak THEN Yes</b>. It covers only D9, and D9 is Yes, so its accuracy is <b>1/1 = 100%</b>. Is it really a perfect rule? No: one lucky example proves very little.</p>
    <div class="fbox">${T(R`\text{Laplace}(r) = \frac{p + 1}{p + n + k}\qquad\qquad m\text{-estimate}(r) = \frac{p + m\,P_0}{p + n + m}`)}</div>
    <p>${T('k')} = number of classes (2 for Yes / No). ${T('P_0')} = share of the rule's class in the whole data (the <b>prior</b>, 9/14 for Yes). ${T('m')} = how many imaginary examples we add (here m = 2).</p>
    <table class="t"><tr><th>Rule → Yes</th><th>p</th><th>n</th><th>accuracy</th><th>Laplace (k = 2)</th><th>m-estimate (m = 2, P₀ = 9/14)</th></tr>
      <tr><td>Sunny ∧ Cool ∧ Normal ∧ Weak</td><td>1</td><td>0</td><td>1.000</td><td>0.667</td><td>0.762</td></tr>
      <tr><td>Sunny ∧ Normal</td><td>2</td><td>0</td><td>1.000</td><td>0.750</td><td>0.821</td></tr>
      <tr><td>Overcast</td><td>4</td><td>0</td><td>1.000</td><td><b>0.833</b></td><td><b>0.881</b></td></tr>
      <tr><td>Humidity = Normal</td><td>6</td><td>1</td><td>0.857</td><td>0.778</td><td>0.810</td></tr>
      <tr><td>Wind = Weak</td><td>6</td><td>2</td><td>0.750</td><td>0.700</td><td>0.729</td></tr></table>
    <div class="remember"><b>Read the table:</b> by accuracy the first three rules tie at 1.000. Laplace separates them: 4 out of 4 (0.833) beats 2 out of 2 (0.750) beats 1 out of 1 (0.667). With more evidence, Laplace moves towards the true accuracy; with no evidence (p = n = 0) it says ${T(R`\tfrac1k`)}, a pure guess. With ${T(R`m = k`)} and ${T(R`P_0 = \tfrac1k`)} the m-estimate <b>is</b> the Laplace estimate.</div>`,
    tb: `
    <p class="big">D9 day-a eduthu naalu conditions-oda oru rule-aa ezhudhunga: <b>IF Sunny AND Cool AND Normal AND Weak THEN Yes</b>. Adhu D9-a mattum cover pannum, D9 Yes, so accuracy <b>1/1 = 100%</b>. Nijamaave perfect rule-aa? Illa: oru lucky example romba konjam dhaan prove pannum.</p>
    <div class="fbox">${T(R`\text{Laplace}(r) = \frac{p + 1}{p + n + k}\qquad\qquad m\text{-estimate}(r) = \frac{p + m\,P_0}{p + n + m}`)}</div>
    <p>${T('k')} = classes ennikkai (Yes / No-ku 2). ${T('P_0')} = mottha data-la rule class share (<b>prior</b>, Yes-ku 9/14). ${T('m')} = evlo imaginary examples add pannrom (inga m = 2).</p>
    <table class="t"><tr><th>Rule → Yes</th><th>p</th><th>n</th><th>accuracy</th><th>Laplace (k = 2)</th><th>m-estimate (m = 2, P₀ = 9/14)</th></tr>
      <tr><td>Sunny ∧ Cool ∧ Normal ∧ Weak</td><td>1</td><td>0</td><td>1.000</td><td>0.667</td><td>0.762</td></tr>
      <tr><td>Sunny ∧ Normal</td><td>2</td><td>0</td><td>1.000</td><td>0.750</td><td>0.821</td></tr>
      <tr><td>Overcast</td><td>4</td><td>0</td><td>1.000</td><td><b>0.833</b></td><td><b>0.881</b></td></tr>
      <tr><td>Humidity = Normal</td><td>6</td><td>1</td><td>0.857</td><td>0.778</td><td>0.810</td></tr>
      <tr><td>Wind = Weak</td><td>6</td><td>2</td><td>0.750</td><td>0.700</td><td>0.729</td></tr></table>
    <div class="remember"><b>Table-a padinga:</b> accuracy-la modhal moonu rules-um 1.000-la tie. Laplace avangala pirikkudhu: 4-la 4 (0.833) &gt; 2-la 2 (0.750) &gt; 1-la 1 (0.667). Evidence adhigam aaga aaga Laplace true accuracy pakkam pogum; evidence-e illa-na (p = n = 0) ${T(R`\tfrac1k`)} sollum, verum guess. ${T(R`m = k`)}, ${T(R`P_0 = \tfrac1k`)}-na m-estimate-um Laplace-um <b>ore</b> formula.</div>`,
    derive: { title: 'Where (p + 1) / (p + n + k) comes from',
      steps: [['Before seeing any example, every class is equally likely: the guess for a rule is 1/k.', R`\text{no data} \Rightarrow \tfrac{1}{k}`], ['Pretend we already saw k imaginary examples covered by the rule, one of each class.', R`\text{imaginary: } 1 \text{ of class } c,\ k - 1 \text{ of others}`], ['Add them to the real counts: the rule\'s class gets p + 1, the total becomes p + n + k.', R`\frac{p + 1}{p + n + k}`], ['Few real examples: the imaginary ones pull the estimate towards 1/k.', R`p = 1,\ n = 0:\ \tfrac{2}{3} = 0.667`], ['Many real examples: the imaginary ones hardly matter.', R`p = 100,\ n = 0:\ \tfrac{101}{102} = 0.990`]],
      tg: { title: '(p + 1) / (p + n + k) enga irundhu varudhu', steps: ['Endha example-um paakkaradhukku munnaadi ella class-um equal chance: rule-ku guess 1/k.', 'Rule cover panna k imaginary examples already paathom nu vechukkonga, ovvoru class-layum onnu.', 'Real counts-oda add pannunga: rule class-ku p + 1, total p + n + k.', 'Real examples kammi-na: imaginary examples estimate-a 1/k pakkam izhukkum.', 'Real examples adhigam-na: imaginary examples kittatthatta matter aagaadhu.'] } },
    help: { say: 'Accuracy treats 1 out of 1 the same as 100 out of 100. Laplace adds one imaginary example of each class, so small rules get a fair, lower score; the m-estimate adds m imaginary examples shared like the class prior.',
      formula: [[R`\text{Laplace} = \frac{p+1}{p+n+k}`, L2s('k = number of classes', 'k = classes ennikkai')], [R`m\text{-est} = \frac{p + m P_0}{p+n+m}`, L2s('P₀ = prior share of the rule\'s class', 'P₀ = rule class-oda prior share')]],
      symbols: [[T('k'), L2s('number of classes', 'classes ennikkai'), '2'], [T('m'), L2s('number of imaginary examples', 'imaginary examples ennikkai'), '2'], [T('P_0'), L2s('prior of the rule\'s class', 'rule class prior'), '9/14 = 0.643']],
      steps: [['Overcast → Yes: p = 4, n = 0. Laplace.', R`\tfrac{4 + 1}{4 + 0 + 2} = \tfrac{5}{6} = 0.833`], ['The one-day rule (D9): p = 1, n = 0.', R`\tfrac{1 + 1}{1 + 0 + 2} = \tfrac{2}{3} = 0.667`], ['Humidity = Normal → Yes: p = 6, n = 1.', R`\tfrac{7}{9} = 0.778`], ['m-estimate for Overcast with m = 2, P₀ = 9/14.', R`\tfrac{4 + 2(0.6429)}{4 + 0 + 2} = \tfrac{5.2857}{6} = 0.881`], ['Laplace is the m-estimate with m = k, P₀ = 1/k.', R`\tfrac{p + 2 \cdot \frac12}{p + n + 2} = \tfrac{p + 1}{p + n + 2}`]],
      answer: 'Laplace ranks Overcast (0.833) above Normal (0.778) above the one-day rule (0.667), even though two of them have accuracy 1.',
      tg: { say: 'Accuracy 1-la 1-um 100-la 100-um ore maadhiri paakkum. Laplace ovvoru class-layum oru imaginary example add pannum, so chinna rules-ku fair-aana, kammi score kidaikkum; m-estimate class prior maadhiri share aana m imaginary examples add pannum.',
        steps: ['Overcast → Yes: p = 4, n = 0. Laplace.', 'Oru day rule (D9): p = 1, n = 0.', 'Humidity = Normal → Yes: p = 6, n = 1.', 'm = 2, P₀ = 9/14-oda Overcast m-estimate.', 'm = k, P₀ = 1/k-na Laplace = m-estimate.'],
        answer: 'Laplace Overcast (0.833) &gt; Normal (0.778) &gt; oru day rule (0.667) nu rank pannum, rendu rules-ku accuracy 1 irundhaalum.' } },
    check: { q: 'A rule covers 4 examples, all of its class (p = 4, n = 0), with k = 2 classes. What is its Laplace estimate?', opts: ['1.000', '0.833', '0.667'], ans: 1,
      why: '(4 + 1) / (4 + 0 + 2) = 5/6 = 0.833. Accuracy would be 1.000; Laplace is lower because 4 examples are not a lot of evidence.', hint: 'Add 1 on top and k = 2 at the bottom.',
      tg: { q: 'Oru rule 4 examples-a cover pannudhu, ellam adhoda class (p = 4, n = 0), k = 2 classes. Laplace estimate enna?', why: '(4 + 1) / (4 + 0 + 2) = 5/6 = 0.833. Accuracy 1.000 aagum; 4 examples periya evidence illa, adhanaala Laplace kammi.', hint: 'Mela 1 add, keezha k = 2 add.' } } },

  { k: 'New word', t: 'Decision list: ordered rules with a default', b: `
    ${wordBox('Decision list', 'Rules written in a fixed <b>order</b>. To classify an example, read from the top; the <b>first</b> rule that fires gives the answer and you stop. If no rule fires, the last line, the <b>default rule</b>, answers (usually the majority class).', `${T(R`\hat{y}(x) = c_{i^*}`)} with ${T(R`i^* = \min\{\, i : r_i \text{ covers } x \,\}`)}; if no ${T('r_i')} covers ${T('x')}, ${T(R`\hat{y}(x) = c_{\text{default}}`)}.`, 'Order solves overlaps: if two rules fire, the earlier one wins. A later rule only sees the examples that all earlier rules did <b>not</b> cover, so each rule means "IF this AND none of the rules above fired".', { plain: 'Fixed <b>order</b>-la ezhudhuna rules. Oru example-a classify panna mela irundhu padinga; <b>first</b> fire aagura rule answer kudukkum, nirutthidunga. Endha rule-um fire aagala-na, kadaisi line, <b>default rule</b>, answer sollum (perumbaalum majority class).', ml: 'Order overlaps-a solve pannum: rendu rules fire aanaa, munnaadi irukuradhu jeyikkum. Pinnaadi irukura rule-ku, mela irukura rules cover <b>pannaadha</b> examples mattum dhaan varum, so ovvoru rule-um "IF idhu AND mela endha rule-um fire aagala" nu artham.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>. Our decision list for Play Tennis has 3 rules and a default. Each of the 5 test days walks down the list until a rule fires. <b>Left:</b> the list (the rule being tested is lit). <b>Middle:</b> the day. <b>Right:</b> the result so far.', '<b>Play</b> press pannunga. Namma Play Tennis decision list-la 3 rules, oru default. 5 test days ovvonnum oru rule fire aagura varaikkum list-la keezha varum. <b>Left:</b> list (test aagura rule light). <b>Naduvula:</b> day. <b>Right:</b> ippo varaikkum result.')}</p>
    <div class="anim" data-anim="declist"></div>
    <div class="remember">${L2s('<b>Order matters.</b> On the 14 training days this list is right 12 times (D4 and D11 are wrong). Swap rules 1 and 2 (Humidity = High first) and the Overcast-and-humid days D3 and D12 get No: only 10 of 14 are right.', '<b>Order mukkiyam.</b> 14 training days-la indha list 12 thadava correct (D4, D11 thappu). Rules 1, 2-a maathunga (Humidity = High modhalla), appo Overcast-um humid-um aana D3, D12-ku No varum: 14-la 10 mattum correct.')}</div>`,
    help: { say: 'Walk down the list for each day; the first rule whose conditions are all true answers. Then count, rule by rule, how many training days each rule decided and how many it got right.',
      formula: [[R`i^* = \min\{ i : r_i \text{ covers } x \}`, L2s('the position of the first rule that fires', 'first fire aagura rule-oda position')]],
      steps: [['Rule 1 (Overcast → Yes) decides D3, D7, D12, D13.', R`4 \text{ fired},\ 4 \text{ right}`], ['Rule 2 (High → No) sees the 10 other days and decides D1, D2, D4, D8, D14; D4 is Yes.', R`5 \text{ fired},\ 4 \text{ right}`], ['Rule 3 (Strong → No) sees D5, D6, D9, D10, D11 and decides D6, D11; D11 is Yes.', R`2 \text{ fired},\ 1 \text{ right}`], ['Default Yes decides D5, D9, D10: all Yes.', R`3 \text{ fired},\ 3 \text{ right}`], ['Training accuracy.', R`\tfrac{4 + 4 + 1 + 3}{14} = \tfrac{12}{14} = 0.857`]],
      answer: 'The decision list gets 12 of 14 training days right (0.857); with rules 1 and 2 swapped, only 10 of 14 (0.714).',
      tg: { say: 'Ovvoru day-kkum list-la keezha nadandhu ponga; ella conditions-um true aagura first rule answer sollum. Appuram rule by rule, ovvonnum evlo training days decide pannuchu, evlo correct nu ennunga.',
        steps: ['Rule 1 (Overcast → Yes) D3, D7, D12, D13-a decide pannudhu.', 'Rule 2 (High → No) meedhi 10 days-a paakkudhu, D1, D2, D4, D8, D14-a decide pannudhu; D4 Yes.', 'Rule 3 (Strong → No) D5, D6, D9, D10, D11-a paakkudhu, D6, D11-a decide pannudhu; D11 Yes.', 'Default Yes D5, D9, D10-a decide pannudhu: ellam Yes.', 'Training accuracy.'],
        answer: 'Decision list 14-la 12 training days correct (0.857); rules 1, 2 maathuna 14-la 10 mattum (0.714).' } },
    check: { q: 'D4 = (Rain, Mild, High, Weak), true class Yes. Using the list (1) Overcast → Yes, (2) Humidity = High → No, (3) Wind = Strong → No, (else) Yes: which line decides D4, and is it right?', opts: [['Rule 2, wrong (says No)', 'Rule 2, thappu (No sollum)'], ['The default, right (says Yes)', 'Default, correct (Yes sollum)'], ['Rule 1, right', 'Rule 1, correct']], ans: 0,
      why: 'Rule 1 fails (Outlook is Rain). Rule 2 fires (Humidity = High) and says No, so we stop there: the default is never reached. D4 is really Yes, so this is one of the 2 training mistakes.', hint: 'Test the rules strictly from the top and stop at the first that fires.',
      tg: { q: 'D4 = (Rain, Mild, High, Weak), true class Yes. (1) Overcast → Yes, (2) Humidity = High → No, (3) Wind = Strong → No, (else) Yes list-la endha line D4-a decide pannum, adhu correct-aa?', why: 'Rule 1 fail (Outlook Rain). Rule 2 fire aagudhu (Humidity = High), No sollum, anga nirutthidrom: default-ku poga maattom. D4 nijamaa Yes, so idhu 2 training mistakes-la onnu.', hint: 'Rules-a strict-aa mela irundhu test pannunga, first fire aagura idathula nirutthunga.' } } },

  { k: 'Theory', t: 'Unordered rule sets: overlaps, conflicts and gaps', b: `
    <p class="big">In a <b>rule set</b> the rules have no order. Each rule is read on its own, which is nice for people, but two problems appear: an example can be covered by <b>several</b> rules that disagree (a <b>conflict</b>), or by <b>no</b> rule at all (a <b>gap</b>).</p>
    ${ruleCard(RSET, null, null, 'Unordered rule set (the numbers are only names, not an order).')}
    <table class="t"><tr><th>Day</th><th>rules that fire</th><th>what they say</th><th>situation</th><th>Laplace of each</th><th>answer</th><th>true</th></tr>
      <tr><td>D5</td><td>2</td><td>Yes</td><td>one rule: easy</td><td>0.778</td><td>Yes</td><td>Yes ✓</td></tr>
      <tr><td>D7</td><td>1, 2, 4</td><td>Yes, Yes, No</td><td><b>conflict</b></td><td>0.833, 0.778, 0.500</td><td>Yes (rule 1)</td><td>Yes ✓</td></tr>
      <tr><td>D6</td><td>2, 4</td><td>Yes, No</td><td><b>conflict</b></td><td>0.778, 0.500</td><td>Yes (rule 2)</td><td>No ✗</td></tr>
      <tr><td>D4</td><td>none</td><td>—</td><td><b>gap</b></td><td>—</td><td>default Yes</td><td>Yes ✓</td></tr></table>
    <ul class="pts">
      <li><b>Conflict resolution 1 (best rule wins):</b> among the rules that fire, use the one with the highest quality (Laplace, or accuracy).</li>
      <li><b>Conflict resolution 2 (voting):</b> every firing rule votes with the class counts it covered in training. D6: rule 2 has [6 Yes, 1 No], rule 4 has [3 Yes, 3 No], total [9 Yes, 4 No] → Yes.</li>
      <li><b>Gap:</b> no rule fires → use a <b>default</b> class (the majority class of the training data, Yes).</li>
    </ul>
    <div class="remember">With "highest Laplace wins" and default Yes, this set is right on <b>13 of 14</b> training days (only D6 is wrong). A decision list avoids conflicts by order; a rule set needs an explicit resolution strategy.</div>`,
    tb: `
    <p class="big"><b>Rule set</b>-la rules-ku order illa. Ovvoru rule-um thaniyaa padikkalaam, adhu manushangalukku nalladhu, aana rendu problems varum: oru example-a <b>pala</b> rules cover panni vera vera answer sollalaam (<b>conflict</b>), illa <b>endha</b> rule-um cover pannaama irukkalaam (<b>gap</b>).</p>
    ${ruleCard(RSET, null, null, 'Unordered rule set (numbers verum peru, order illa).')}
    <table class="t"><tr><th>Day</th><th>fire aagura rules</th><th>avanga solradhu</th><th>situation</th><th>ovvonnoda Laplace</th><th>answer</th><th>true</th></tr>
      <tr><td>D5</td><td>2</td><td>Yes</td><td>oru rule: easy</td><td>0.778</td><td>Yes</td><td>Yes ✓</td></tr>
      <tr><td>D7</td><td>1, 2, 4</td><td>Yes, Yes, No</td><td><b>conflict</b></td><td>0.833, 0.778, 0.500</td><td>Yes (rule 1)</td><td>Yes ✓</td></tr>
      <tr><td>D6</td><td>2, 4</td><td>Yes, No</td><td><b>conflict</b></td><td>0.778, 0.500</td><td>Yes (rule 2)</td><td>No ✗</td></tr>
      <tr><td>D4</td><td>edhuvum illa</td><td>—</td><td><b>gap</b></td><td>—</td><td>default Yes</td><td>Yes ✓</td></tr></table>
    <ul class="pts">
      <li><b>Conflict resolution 1 (best rule jeyikkum):</b> fire aagura rules-la highest quality (Laplace, illa accuracy) irukuradha use pannunga.</li>
      <li><b>Conflict resolution 2 (voting):</b> fire aagura ovvoru rule-um training-la cover panna class counts-oda vote podum. D6: rule 2 [6 Yes, 1 No], rule 4 [3 Yes, 3 No], mottham [9 Yes, 4 No] → Yes.</li>
      <li><b>Gap:</b> endha rule-um fire aagala → <b>default</b> class (training data majority class, Yes).</li>
    </ul>
    <div class="remember">"Highest Laplace jeyikkum" + default Yes-oda, indha set <b>14-la 13</b> training days correct (D6 mattum thappu). Decision list order vechu conflicts-a thavirkkum; rule set-ku thaniyaa oru resolution strategy venum.</div>`,
    help: { say: 'For each day, list every rule that fires. One rule or agreeing rules: done. Disagreeing rules: pick by quality or vote. No rule: default.',
      words: [['Conflict', L2s('two firing rules predict different classes', 'fire aagura rendu rules vera vera class sollum')], ['Gap', L2s('no rule fires', 'endha rule-um fire aagala')], ['Default class', L2s('the majority class, used for gaps', 'majority class, gaps-ku use')]],
      steps: [['Laplace of the 4 rules (p, n from training).', R`\tfrac56 = 0.833,\ \tfrac79 = 0.778,\ \tfrac45 = 0.800,\ \tfrac48 = 0.500`], ['D7 (Overcast, Normal, Strong): rules 1, 2, 4 fire; best Laplace is rule 1.', R`\max(0.833, 0.778, 0.500) \Rightarrow \text{Yes}`], ['D6 (Rain, Normal, Strong): rules 2, 4 fire; rule 2 wins, but D6 is No.', R`0.778 > 0.500 \Rightarrow \text{Yes} \ (\text{wrong})`], ['D6 by voting.', R`[6+3 \text{ Yes},\ 1+3 \text{ No}] = [9, 4] \Rightarrow \text{Yes}`], ['Whole training set with "highest Laplace" and default Yes.', R`\tfrac{13}{14} = 0.929`]],
      answer: 'Conflicts are resolved by the best rule or by voting; gaps by the default class. This set scores 13/14 on training.',
      tg: { say: 'Ovvoru day-kkum fire aagura ella rules-ayum list pannunga. Oru rule illa ore answer sollura rules: mudinjudhu. Vera vera answer: quality vechu choose illa vote. Rule illa: default.',
        steps: ['4 rules-oda Laplace (training-la p, n).', 'D7 (Overcast, Normal, Strong): rules 1, 2, 4 fire; best Laplace rule 1.', 'D6 (Rain, Normal, Strong): rules 2, 4 fire; rule 2 jeyikkum, aana D6 No.', 'D6 voting-la.', '"Highest Laplace" + default Yes-oda mottha training set.'],
        answer: 'Conflicts-a best rule illa voting vechu solve pannrom; gaps-a default class vechu. Indha set training-la 13/14.' } },
    check: { q: 'For a day, two rules fire: rule A (Laplace 0.78) says Yes, rule B (Laplace 0.50) says No. With "highest Laplace wins", what is predicted?', opts: [['Yes', 'Yes'], ['No', 'No'], ['The default class', 'Default class']], ans: 0,
      why: 'Both rules fire, so it is a conflict, not a gap. The rule with the higher Laplace estimate (A, 0.78) decides: Yes.', hint: 'The default is only for days where no rule fires.',
      tg: { q: 'Oru day-ku rendu rules fire: rule A (Laplace 0.78) Yes, rule B (Laplace 0.50) No. "Highest Laplace jeyikkum"-la enna predict aagum?', why: 'Rendu rules-um fire aagudhu, so idhu conflict, gap illa. Periya Laplace (A, 0.78) decide pannum: Yes.', hint: 'Default endha rule-um fire aagaadha days-ku mattum.' } } },

  { k: 'Theory', t: 'From a decision tree to rules: one rule per leaf', b: `
    <p class="big">${L2s('Topic 11 said it already: every path from the root to a leaf is an AND of tests, and the whole tree is an OR of its paths. So a tree <b>is</b> a rule set: walk each root-to-leaf path, write each edge as one condition, and the leaf as the class.', 'Topic 11-laye sonnom: root-la irundhu leaf varaikkum ovvoru path-um tests-oda AND, mottha tree paths-oda OR. So tree = oru rule set: ovvoru root-to-leaf path-layum nadandhu, ovvoru edge-ayum oru condition-aa, leaf-a class-aa ezhudhunga.')}</p>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>. The ID3 tree of Topic 13 is walked leaf by leaf; the lit path becomes the rule on the left. <b>Right:</b> the rule\'s p, n and accuracy on the 14 days.', '<b>Play</b> press pannunga. Topic 13 ID3 tree leaf by leaf-aa nadakkapadudhu; light aana path left-la rule aagudhu. <b>Right:</b> 14 days-la rule-oda p, n, accuracy.')}</p>
    <div class="anim" data-anim="tree2rules"></div>
    <div class="remember">${L2s('<b>Rules from a tree never overlap and never leave a gap:</b> every example follows exactly one path, so exactly one rule fires and no default is needed. <b>Topic 15 (rule post-pruning)</b> starts here: convert the tree to rules, then remove from each rule any condition whose removal does not lower its estimated accuracy, and sort the pruned rules by accuracy. After pruning, rules may overlap, so they are used as a <b>sorted list</b>.', '<b>Tree-la irundhu vara rules overlap aagaadhu, gap-um vidaadhu:</b> ovvoru example-um sariyaa oru path-la pogum, so sariyaa oru rule fire aagum, default venaam. <b>Topic 15 (rule post-pruning)</b> inga dhaan start aagudhu: tree-a rules-aa maathi, ovvoru rule-layum remove pannaa estimated accuracy kuraiyaadha condition-a remove panni, pruned rules-a accuracy vechu sort pannunga. Pruning-ku appuram rules overlap aagalaam, so <b>sorted list</b>-aa use pannrom.')}</div>`,
    help: { say: 'Follow each path from the root to a leaf. Each edge "attribute = value" becomes one condition; the AND of the conditions is the IF part; the leaf label is the THEN part.',
      formula: [[R`\text{path } A_1{=}v_1 \to A_2{=}v_2 \to \text{leaf } c \ \Rightarrow\ (A_1{=}v_1) \wedge (A_2{=}v_2) \Rightarrow c`, L2s('one rule per leaf', 'ovvoru leaf-kkum oru rule')]],
      steps: [['Leaf 1: Outlook = Sunny, Humidity = High → No.', R`p = 3,\ n = 0`], ['Leaf 2: Outlook = Sunny, Humidity = Normal → Yes.', R`p = 2,\ n = 0`], ['Leaf 3: Outlook = Overcast → Yes (a path with one edge gives a rule with one condition).', R`p = 4,\ n = 0`], ['Leaves 4, 5: Rain ∧ Weak → Yes, Rain ∧ Strong → No.', R`p = 3,\ n = 0;\quad p = 2,\ n = 0`], ['Count: 5 leaves → 5 rules, 2 + 2 + 1 + 2 + 2 conditions.', R`9 \text{ literals};\ \ 3 + 2 + 4 + 3 + 2 = 14 \text{ days}`]],
      answer: '5 leaves → 5 rules with 9 conditions in all; together they cover each of the 14 days exactly once, all correctly.',
      tg: { say: 'Root-la irundhu leaf varaikkum ovvoru path-ayum follow pannunga. Ovvoru edge "attribute = value"-um oru condition; conditions-oda AND = IF part; leaf label = THEN part.',
        steps: ['Leaf 1: Outlook = Sunny, Humidity = High → No.', 'Leaf 2: Outlook = Sunny, Humidity = Normal → Yes.', 'Leaf 3: Outlook = Overcast → Yes (oru edge path = oru condition rule).', 'Leaves 4, 5: Rain ∧ Weak → Yes, Rain ∧ Strong → No.', 'Ennikkai: 5 leaves → 5 rules, 2 + 2 + 1 + 2 + 2 conditions.'],
        answer: '5 leaves → mottham 9 conditions-oda 5 rules; serndhu 14 days-ayum sariyaa oru thadava cover pannum, ellam correct.' } },
    check: { q: 'A decision tree has 7 leaves and depth 3. How many rules do you get when you convert it (one rule per path)?', opts: ['3', '7', '21'], ans: 1,
      why: 'One rule per root-to-leaf path, and there is one path per leaf: 7 rules. The depth only limits how many conditions a rule can have (at most 3).', hint: 'Count leaves, not levels.',
      tg: { q: 'Oru decision tree-la 7 leaves, depth 3. Convert pannaa (ovvoru path-kkum oru rule) evlo rules kidaikkum?', why: 'Ovvoru root-to-leaf path-kkum oru rule, ovvoru leaf-kkum oru path: 7 rules. Depth oru rule-la maximum evlo conditions (3) nu mattum sollum.', hint: 'Leaves-a ennunga, levels illa.' } } },

  { k: 'Theory', t: 'Rules vs trees: the replication problem', b: `
    <p class="big">Every tree can be written as rules, but not every small rule set is a small tree. Look at the target concept <b>"Yes if (A and B) or (C and D)"</b> for four yes/no attributes.</p>
    <div class="pickrow" style="align-items:flex-start;gap:24px;flex-wrap:wrap">
      <div>${ruleCard([{ c: { A: 'yes', B: 'yes' }, y: 'Yes' }, { c: { C: 'yes', D: 'yes' }, y: 'Yes' }], 'No', null, 'Rule form: 2 rules + default, 4 conditions.')}</div>
      <div style="overflow-x:auto">${drawT({ q: 'A', kids: [['yes', { q: 'B', kids: [['yes', { leaf: 'Yes' }], ['no', { q: 'C', note: 'copy 1', kids: [['yes', { q: 'D', kids: [['yes', { leaf: 'Yes' }], ['no', { leaf: 'No' }]] }], ['no', { leaf: 'No' }]] }]] }], ['no', { q: 'C', note: 'copy 2', kids: [['yes', { q: 'D', kids: [['yes', { leaf: 'Yes' }], ['no', { leaf: 'No' }]] }], ['no', { leaf: 'No' }]] }]] })}</div>
    </div>
    <p>The tree must test C and D <b>twice</b> (once under B = no, once under A = no): the same subtree is <b>replicated</b>. It has 7 leaves, so it gives 7 rules with 2 + 4 + 4 + 3 + 3 + 3 + 2 = 21 conditions, where 2 rules with 4 conditions were enough.</p>
    <table class="t"><tr><th></th><th>Decision tree</th><th>Rule set / decision list</th></tr>
      <tr><td>Reading</td><td>Start at the root, follow a whole path</td><td>Each rule can be read on its own</td></tr>
      <tr><td>Overlap</td><td>Never: exactly one leaf per example</td><td>Rules may overlap (conflicts) and leave gaps (default)</td></tr>
      <tr><td>Shape</td><td>Every rule must start with the root test</td><td>Each rule picks its own conditions</td></tr>
      <tr><td>Replication</td><td>Same subtree copied in many places</td><td>No replication: one rule per idea</td></tr>
      <tr><td>Editing</td><td>Changing a node changes many paths</td><td>Add, delete or edit one rule</td></tr>
      <tr><td>Learning</td><td>Divide and conquer (split all data)</td><td>Separate and conquer (cover some, remove, repeat: Topic 22)</td></tr></table>`,
    tb: `
    <p class="big">Ovvoru tree-ayum rules-aa ezhudhalaam, aana ovvoru chinna rule set-um chinna tree illa. Naalu yes/no attributes-ku <b>"(A and B) or (C and D)-na Yes"</b> nu oru target concept-a paarunga.</p>
    <div class="pickrow" style="align-items:flex-start;gap:24px;flex-wrap:wrap">
      <div>${ruleCard([{ c: { A: 'yes', B: 'yes' }, y: 'Yes' }, { c: { C: 'yes', D: 'yes' }, y: 'Yes' }], 'No', null, 'Rule form: 2 rules + default, 4 conditions.')}</div>
      <div style="overflow-x:auto">${drawT({ q: 'A', kids: [['yes', { q: 'B', kids: [['yes', { leaf: 'Yes' }], ['no', { q: 'C', note: 'copy 1', kids: [['yes', { q: 'D', kids: [['yes', { leaf: 'Yes' }], ['no', { leaf: 'No' }]] }], ['no', { leaf: 'No' }]] }]] }], ['no', { q: 'C', note: 'copy 2', kids: [['yes', { q: 'D', kids: [['yes', { leaf: 'Yes' }], ['no', { leaf: 'No' }]] }], ['no', { leaf: 'No' }]] }]] })}</div>
    </div>
    <p>Tree C, D-a <b>rendu thadava</b> test pannanum (B = no keezha onnu, A = no keezha onnu): ore subtree <b>replicate</b> aagudhu. Adhula 7 leaves, so 7 rules, 2 + 4 + 4 + 3 + 3 + 3 + 2 = 21 conditions; aana 4 conditions-oda 2 rules podhum.</p>
    <table class="t"><tr><th></th><th>Decision tree</th><th>Rule set / decision list</th></tr>
      <tr><td>Padikkradhu</td><td>Root-la start panni mottha path-a follow pannanum</td><td>Ovvoru rule-ayum thaniyaa padikkalaam</td></tr>
      <tr><td>Overlap</td><td>Eppovum illa: ovvoru example-kkum sariyaa oru leaf</td><td>Rules overlap aagalaam (conflicts), gaps vidalaam (default)</td></tr>
      <tr><td>Shape</td><td>Ovvoru rule-um root test-la dhaan start aaganum</td><td>Ovvoru rule-um sondha conditions choose pannum</td></tr>
      <tr><td>Replication</td><td>Ore subtree pala idathula copy</td><td>Replication illa: oru idea-ku oru rule</td></tr>
      <tr><td>Editing</td><td>Oru node maathuna pala paths maarum</td><td>Oru rule add, delete, edit pannalaam</td></tr>
      <tr><td>Learning</td><td>Divide and conquer (ella data-vum split)</td><td>Separate and conquer (konjam cover, remove, repeat: Topic 22)</td></tr></table>`,
    help: { say: 'Count the leaves of the smallest tree for (A ∧ B) ∨ (C ∧ D) and compare it with the 2-rule set. The extra size comes from copying the C–D test.',
      words: [['Replication problem', L2s('a tree has to repeat the same subtree in several branches', 'tree ore subtree-a pala branches-la repeat pannanum')]],
      steps: [['A = yes, B = yes: one leaf Yes.', R`1 \text{ leaf}`], ['A = yes, B = no: test C, then D: leaves No, Yes, No.', R`3 \text{ leaves}`], ['A = no: the same C–D subtree again.', R`3 \text{ leaves}`], ['Total leaves = rules from the tree.', R`1 + 3 + 3 = 7`], ['Rule form.', R`(A \wedge B) \Rightarrow \text{Yes};\ (C \wedge D) \Rightarrow \text{Yes};\ \text{else No}`]],
      answer: 'Tree: 7 leaves (C–D subtree replicated). Rules: 2 rules + default. Rules can be much more compact.',
      tg: { say: '(A ∧ B) ∨ (C ∧ D)-ku chinna tree-oda leaves-a enni 2-rule set-oda compare pannunga. Extra size C–D test-a copy pannuradhaala varudhu.',
        steps: ['A = yes, B = yes: oru leaf Yes.', 'A = yes, B = no: C, appuram D test: leaves No, Yes, No.', 'A = no: adhe C–D subtree thirumba.', 'Mottha leaves = tree-la irundhu rules.', 'Rule form.'],
        answer: 'Tree: 7 leaves (C–D subtree replicate). Rules: 2 rules + default. Rules romba compact-aa irukkalaam.' } },
    check: { q: 'Which statement about rules and trees is TRUE?', opts: [['Rules taken straight from a tree can overlap', 'Tree-la irundhu nera edutha rules overlap aagalaam'], ['A rule set can avoid repeating the same test in several places, unlike a tree', 'Tree maadhiri illaama, rule set ore test-a pala idathula repeat pannaama irukkalaam'], ['Every rule set needs a root attribute', 'Ovvoru rule set-kkum root attribute venum']], ans: 1,
      why: 'Rules from a tree never overlap (one path per example). Rules have no root: each picks its own conditions, so the replication problem disappears.', hint: 'Think of the (A ∧ B) ∨ (C ∧ D) example.',
      tg: { q: 'Rules, trees pathi endha statement TRUE?', why: 'Tree rules overlap aagaadhu (oru example-ku oru path). Rules-ku root illa: ovvonnum sondha conditions choose pannum, so replication problem illa.', hint: '(A ∧ B) ∨ (C ∧ D) example-a yosinga.' } } },

  { k: 'Theory', t: 'Searching for one good rule: general-to-specific or specific-to-general', b: `
    <p class="big">${L2s('How does a learner <b>find</b> a good rule? It searches the space of rules in one of two directions:', 'Learner oru nalla rule-a epdi <b>kandupidikkum</b>? Rules space-la rendu direction-la onnula theadum:')}</p>
    <ul class="pts">
      <li>${L2s('<b>General-to-specific (top-down):</b> start with the empty rule "IF true THEN c" (covers everything) and <b>add</b> the best condition, again and again, until the rule is accurate enough. Each step <b>specialises</b> (narrows) the rule. Used by sequential covering, CN2, FOIL.', '<b>General-to-specific (top-down):</b> empty rule "IF true THEN c" (ellathaiyum cover pannum)-la start panni, rule pothumaana accuracy varra varaikkum best condition-a thirumba thirumba <b>add</b> pannunga. Ovvoru step-um rule-a <b>specialise</b> (narrow) pannum. Sequential covering, CN2, FOIL idha use pannum.')}</li>
      <li>${L2s('<b>Specific-to-general (bottom-up):</b> start from one positive example written as a rule with <b>all</b> its attribute values, and <b>drop</b> conditions while the rule stays accurate. Each step <b>generalises</b> (widens) the rule. (Find-S of Topic 14 also moves from specific to general.)', '<b>Specific-to-general (bottom-up):</b> oru positive example-a adhoda <b>ella</b> attribute values-oda rule-aa ezhudhi start panni, rule accurate-aa irukkura varaikkum conditions-a <b>drop</b> pannunga. Ovvoru step-um rule-a <b>generalise</b> (widen) pannum. (Topic 14 Find-S-um specific-la irundhu general pakkam pogum.)')}</li>
    </ul>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>. First a top-down search for a <b>No</b> rule, then a bottom-up search for a <b>Yes</b> rule, both on the 14 days. <b>Middle:</b> the candidates of each step with p, n, accuracy and Laplace (the chosen one is lit).', '<b>Play</b> press pannunga. Modhalla <b>No</b> rule-ku top-down search, appuram <b>Yes</b> rule-ku bottom-up search, rendum 14 days-la. <b>Naduvula:</b> ovvoru step candidates p, n, accuracy, Laplace-oda (choose aanadhu light).')}</p>
    <div class="anim" data-anim="search"></div>
    <div class="remember">${L2s('<b>Adding a condition can only shrink coverage; dropping one can only grow it.</b> Ties in accuracy are broken by Laplace: under Sunny, "Humidity = High" (3 of 3, Laplace 0.8) beats "Temp = Hot" (2 of 2, Laplace 0.75). Topics 21 and 22 turn this search into full algorithms (OneR, sequential covering).', '<b>Condition add panna coverage kuraiyum illa adhe; drop panna yerum illa adhe.</b> Accuracy tie-a Laplace break pannum: Sunny keezha "Humidity = High" (3-la 3, Laplace 0.8) "Temp = Hot"-a (2-la 2, Laplace 0.75) jeyikkum. Topics 21, 22 indha search-a full algorithms-aa maathum (OneR, sequential covering).')}</div>`,
    help: { say: 'Top-down: score every possible extra condition, keep the best, repeat until n = 0 (or good enough). Bottom-up: start from one example, try removing each condition, keep a removal that does not add mistakes, repeat.',
      steps: [['Top-down, step 1 (class No): best single condition by accuracy.', R`\text{Sunny: } \tfrac35 = 0.600 \ \ (\text{High: } \tfrac47 = 0.571)`], ['Step 2, inside Sunny: Humidity = High and Temp = Hot both reach accuracy 1; Laplace breaks the tie.', R`\tfrac{3+1}{3+2} = 0.80 > \tfrac{2+1}{2+2} = 0.75`], ['Result of the top-down search.', R`\text{Sunny} \wedge \text{High} \Rightarrow \text{No}\ \ (3, 0)`], ['Bottom-up from D9 = (Sunny, Cool, Normal, Weak) → Yes: drop Outlook (2 of 2), then Temp (4 of 4).', R`\text{Normal} \wedge \text{Weak} \Rightarrow \text{Yes}\ \ (4, 0)`], ['Dropping one more condition adds mistakes, so stop.', R`\text{Weak: } \tfrac68,\quad \text{Normal: } \tfrac67`]],
      answer: 'Top-down finds IF Sunny AND High THEN No (3/3); bottom-up from D9 finds IF Normal AND Weak THEN Yes (4/4).',
      tg: { say: 'Top-down: ovvoru possible extra condition-ayum score panni, best-a vechu, n = 0 aagura varaikkum (illa podhum varaikkum) repeat. Bottom-up: oru example-la start panni, ovvoru condition-ayum remove panni paarunga, mistakes add aagaadha removal-a vechukkonga, repeat.',
        steps: ['Top-down, step 1 (class No): accuracy-la best single condition.', 'Step 2, Sunny-kulla: Humidity = High, Temp = Hot rendum accuracy 1; Laplace tie-a break pannum.', 'Top-down search result.', 'D9 = (Sunny, Cool, Normal, Weak) → Yes-la irundhu bottom-up: Outlook drop (2-la 2), appuram Temp (4-la 4).', 'Innum oru condition drop panna mistakes varum, so nirutthu.'],
        answer: 'Top-down IF Sunny AND High THEN No (3/3) kandupidikkum; D9-la irundhu bottom-up IF Normal AND Weak THEN Yes (4/4) kandupidikkum.' } },
    check: { q: 'In a general-to-specific search, you add one more condition to a rule. What happens to its coverage?', opts: [['It can only stay the same or get smaller', 'Adhe-aa irukkum illa kuraiyum, vera illa'], ['It always gets bigger', 'Eppovum yerum'], ['It can go either way', 'Endha pakkamum pogalaam']], ans: 0,
      why: 'The new condition is ANDed to the old ones, so an example must now pass one more test. Examples can only be removed, never added.', hint: 'AND = all conditions must be true.',
      tg: { q: 'General-to-specific search-la oru rule-ku innum oru condition add pannreenga. Coverage-ku enna aagum?', why: 'Pudhu condition pazhaya conditions-oda AND aagudhu, so example innum oru test pass pannanum. Examples remove mattum aagum, add aagaadhu.', hint: 'AND = ella conditions-um true aaganum.' } } },

  { k: 'Worked example', t: 'Indian example: the cooperative bank\'s loan rules', b: `
    <p class="big">The 12 old applications from the story. Attributes: <b>Income</b> (High / Medium / Low), <b>Credit</b> history (Good / Bad), <b>Property</b> papers as security (Yes / No). Class: <b>Approve</b> (6 Yes, 6 No).</p>
    ${LOAN_TABLE}
    <table class="t"><tr><th>Rule</th><th>covers</th><th>p</th><th>n</th><th>accuracy</th><th>Laplace (k = 2)</th></tr>
      <tr><td>IF Credit = Good THEN Yes</td><td>A1, A2, A5, A6, A9, A10</td><td>5</td><td>1</td><td>0.833</td><td>0.750</td></tr>
      <tr><td>IF Credit = Bad THEN No</td><td>A3, A4, A7, A8, A11, A12</td><td>5</td><td>1</td><td>0.833</td><td>0.750</td></tr>
      <tr><td>IF Income = Low THEN No</td><td>A9 – A12</td><td>3</td><td>1</td><td>0.750</td><td>0.667</td></tr>
      <tr><td>IF Credit = Good AND Property = Yes THEN Yes</td><td>A1, A5, A9</td><td>3</td><td>0</td><td>1.000</td><td><b>0.800</b></td></tr>
      <tr><td>IF Income = High AND Credit = Good THEN Yes</td><td>A1, A2</td><td>2</td><td>0</td><td>1.000</td><td>0.750</td></tr></table>
    <p><b>The bank's decision list</b> (from the story): (1) Credit = Good ∧ Property = Yes → Yes; (2) Credit = Bad → No; (3) Income = Low → No; (else) Yes.</p>
    <table class="t"><tr><th>Line</th><th>decides</th><th>right</th></tr><tr><td>Rule 1</td><td>A1, A5, A9</td><td>3</td></tr><tr><td>Rule 2</td><td>A3, A4, A7, A8, A11, A12</td><td>5 (A3 was approved)</td></tr><tr><td>Rule 3</td><td>A10</td><td>1</td></tr><tr><td>Default Yes</td><td>A2, A6</td><td>2</td></tr><tr><td colspan="2"><b>Training accuracy</b></td><td><b>11 / 12 = 0.917</b></td></tr></table>
    <div class="remember">With 2 classes and a 50/50 prior (6 Yes, 6 No), the m-estimate with m = 2 gives exactly the Laplace numbers: ${T(R`\tfrac{3 + 2(0.5)}{3 + 0 + 2} = 0.8`)}.</div>`,
    tb: `
    <p class="big">Story-la vandha 12 pazhaya applications. Attributes: <b>Income</b> (High / Medium / Low), <b>Credit</b> history (Good / Bad), security-ku <b>Property</b> papers (Yes / No). Class: <b>Approve</b> (6 Yes, 6 No).</p>
    ${LOAN_TABLE}
    <table class="t"><tr><th>Rule</th><th>covers</th><th>p</th><th>n</th><th>accuracy</th><th>Laplace (k = 2)</th></tr>
      <tr><td>IF Credit = Good THEN Yes</td><td>A1, A2, A5, A6, A9, A10</td><td>5</td><td>1</td><td>0.833</td><td>0.750</td></tr>
      <tr><td>IF Credit = Bad THEN No</td><td>A3, A4, A7, A8, A11, A12</td><td>5</td><td>1</td><td>0.833</td><td>0.750</td></tr>
      <tr><td>IF Income = Low THEN No</td><td>A9 – A12</td><td>3</td><td>1</td><td>0.750</td><td>0.667</td></tr>
      <tr><td>IF Credit = Good AND Property = Yes THEN Yes</td><td>A1, A5, A9</td><td>3</td><td>0</td><td>1.000</td><td><b>0.800</b></td></tr>
      <tr><td>IF Income = High AND Credit = Good THEN Yes</td><td>A1, A2</td><td>2</td><td>0</td><td>1.000</td><td>0.750</td></tr></table>
    <p><b>Bank-oda decision list</b> (story-la irundhu): (1) Credit = Good ∧ Property = Yes → Yes; (2) Credit = Bad → No; (3) Income = Low → No; (else) Yes.</p>
    <table class="t"><tr><th>Line</th><th>decide pannudhu</th><th>correct</th></tr><tr><td>Rule 1</td><td>A1, A5, A9</td><td>3</td></tr><tr><td>Rule 2</td><td>A3, A4, A7, A8, A11, A12</td><td>5 (A3 approve aanadhu)</td></tr><tr><td>Rule 3</td><td>A10</td><td>1</td></tr><tr><td>Default Yes</td><td>A2, A6</td><td>2</td></tr><tr><td colspan="2"><b>Training accuracy</b></td><td><b>11 / 12 = 0.917</b></td></tr></table>
    <div class="remember">2 classes, 50/50 prior (6 Yes, 6 No)-na, m = 2 m-estimate sariyaa Laplace numbers-e kudukkum: ${T(R`\tfrac{3 + 2(0.5)}{3 + 0 + 2} = 0.8`)}.</div>`,
    help: { say: 'For each rule: list the covered applications, count p (class matches) and n, then accuracy and Laplace. For the list: let each line decide only the applications the earlier lines did not take.',
      formula: [[R`\text{Laplace} = \frac{p+1}{p+n+2}`, L2s('two classes: Yes / No', 'rendu classes: Yes / No')]],
      steps: [['Credit = Good covers A1, A2, A5, A6, A9, A10; only A10 is No.', R`p = 5,\ n = 1,\ \tfrac56 = 0.833,\ \tfrac68 = 0.750`], ['Credit = Good ∧ Property = Yes covers A1, A5, A9, all Yes.', R`p = 3,\ n = 0,\ 1.000,\ \tfrac45 = 0.800`], ['Income = Low covers A9 – A12; A9 is Yes.', R`p = 3,\ n = 1,\ 0.750,\ \tfrac46 = 0.667`], ['Decision list, line by line.', R`3 + 5 + 1 + 2 = 11`], ['Training accuracy.', R`\tfrac{11}{12} = 0.917`]],
      answer: 'Best single rule by Laplace: Credit = Good ∧ Property = Yes → Yes (0.800). The decision list is right on 11 of 12 (0.917).',
      tg: { say: 'Ovvoru rule-kkum: cover aana applications-a list panni, p (class match), n enni, appuram accuracy, Laplace. List-ku: munnaadi lines edukkaadha applications-a mattum ovvoru line-um decide pannanum.',
        steps: ['Credit = Good A1, A2, A5, A6, A9, A10-a cover pannum; A10 mattum No.', 'Credit = Good ∧ Property = Yes A1, A5, A9-a cover pannum, ellam Yes.', 'Income = Low A9 – A12-a cover pannum; A9 Yes.', 'Decision list, line by line.', 'Training accuracy.'],
        answer: 'Laplace-la best single rule: Credit = Good ∧ Property = Yes → Yes (0.800). Decision list 12-la 11 correct (0.917).' } },
    check: { q: 'What is the Laplace estimate (k = 2) of IF Income = High AND Credit = Good THEN Yes (it covers A1, A2, both approved)?', opts: ['1.000', '0.750', '0.500'], ans: 1,
      why: 'p = 2, n = 0: (2 + 1) / (2 + 0 + 2) = 3/4 = 0.75. Its accuracy is 1.000, but it rests on only 2 applications.', hint: '(p + 1) / (p + n + 2).',
      tg: { q: 'IF Income = High AND Credit = Good THEN Yes (A1, A2-a cover pannum, rendum approve)-oda Laplace estimate (k = 2) enna?', why: 'p = 2, n = 0: (2 + 1) / (2 + 0 + 2) = 3/4 = 0.75. Accuracy 1.000, aana 2 applications mela mattum nikkudhu.', hint: '(p + 1) / (p + n + 2).' } } },

  { k: 'Theory', t: 'Evaluating a rule set on a test set', b: `
    <p class="big">A rule set is judged like any classifier: classify examples it has <b>not</b> seen in training and count the right answers. We compare the 5 tree rules (Topic 13) with our 3-rule decision list on the 5 new days.</p>
    <table class="t"><tr><th>Day</th><th>Outlook, Temp, Humidity, Wind</th><th>true</th><th>tree rules (rule used)</th><th>decision list (line used)</th></tr>
      <tr><td>T1</td><td>Sunny, Mild, High, Strong</td><td>No</td><td>No (Sunny ∧ High) ✓</td><td>No (2: High) ✓</td></tr>
      <tr><td>T2</td><td>Rain, Hot, Normal, Weak</td><td>Yes</td><td>Yes (Rain ∧ Weak) ✓</td><td>Yes (default) ✓</td></tr>
      <tr><td>T3</td><td>Overcast, Cool, High, Strong</td><td>Yes</td><td>Yes (Overcast) ✓</td><td>Yes (1: Overcast) ✓</td></tr>
      <tr><td>T4</td><td>Sunny, Cool, Normal, Strong</td><td>No</td><td><b>Yes (Sunny ∧ Normal) ✗</b></td><td>No (3: Strong) ✓</td></tr>
      <tr><td>T5</td><td>Rain, Mild, Normal, Strong</td><td>No</td><td>No (Rain ∧ Strong) ✓</td><td>No (3: Strong) ✓</td></tr></table>
    <table class="t"><tr><th></th><th>rules</th><th>conditions</th><th>training accuracy</th><th>test accuracy</th></tr>
      <tr><td>Tree rules</td><td>5</td><td>9</td><td>14/14 = 1.000</td><td>4/5 = 0.800</td></tr>
      <tr><td>Decision list</td><td>3 + default</td><td>3</td><td>12/14 = 0.857</td><td><b>5/5 = 1.000</b></td></tr></table>
    <div class="remember"><b>Training accuracy is not the goal.</b> The tree rules fit all 14 days perfectly but miss T4; the shorter list makes 2 training mistakes yet is right on all 5 new days. Five test days is far too few to be sure, but the lesson of Topic 15 holds: simpler rules often generalise better. Always report accuracy on a separate <b>test set</b> (or by cross-validation).</div>`,
    tb: `
    <p class="big">Rule set-a endha classifier maadhiriyum judge pannrom: training-la <b>paakkaadha</b> examples-a classify panni correct answers-a ennurom. 5 tree rules (Topic 13)-a namma 3-rule decision list-oda 5 pudhu days-la compare pannrom.</p>
    <table class="t"><tr><th>Day</th><th>Outlook, Temp, Humidity, Wind</th><th>true</th><th>tree rules (use aana rule)</th><th>decision list (use aana line)</th></tr>
      <tr><td>T1</td><td>Sunny, Mild, High, Strong</td><td>No</td><td>No (Sunny ∧ High) ✓</td><td>No (2: High) ✓</td></tr>
      <tr><td>T2</td><td>Rain, Hot, Normal, Weak</td><td>Yes</td><td>Yes (Rain ∧ Weak) ✓</td><td>Yes (default) ✓</td></tr>
      <tr><td>T3</td><td>Overcast, Cool, High, Strong</td><td>Yes</td><td>Yes (Overcast) ✓</td><td>Yes (1: Overcast) ✓</td></tr>
      <tr><td>T4</td><td>Sunny, Cool, Normal, Strong</td><td>No</td><td><b>Yes (Sunny ∧ Normal) ✗</b></td><td>No (3: Strong) ✓</td></tr>
      <tr><td>T5</td><td>Rain, Mild, Normal, Strong</td><td>No</td><td>No (Rain ∧ Strong) ✓</td><td>No (3: Strong) ✓</td></tr></table>
    <table class="t"><tr><th></th><th>rules</th><th>conditions</th><th>training accuracy</th><th>test accuracy</th></tr>
      <tr><td>Tree rules</td><td>5</td><td>9</td><td>14/14 = 1.000</td><td>4/5 = 0.800</td></tr>
      <tr><td>Decision list</td><td>3 + default</td><td>3</td><td>12/14 = 0.857</td><td><b>5/5 = 1.000</b></td></tr></table>
    <div class="remember"><b>Training accuracy goal illa.</b> Tree rules 14 days-kkum perfect-aa fit aagudhu, aana T4-a miss pannudhu; chinna list 2 training mistakes pannudhu, aana 5 pudhu days-layum correct. 5 test days sure-aa solla romba kammi, aana Topic 15 lesson apdiye: simple rules perumbaalum nalla generalise aagum. Eppovum thani <b>test set</b>-la (illa cross-validation-la) accuracy report pannunga.</div>`,
    help: { say: 'Run each classifier on every test day, write down the rule that answered, compare with the true class and divide the number of right answers by 5.',
      formula: [[R`\text{test accuracy} = \frac{\#\text{correct on test}}{\#\text{test examples}}`, L2s('measured only on unseen examples', 'paakkaadha examples-la mattum')]],
      steps: [['Tree rules: T1, T2, T3, T5 right; T4 matches Sunny ∧ Normal → Yes, but it is No.', R`\tfrac45 = 0.800`], ['Decision list: T4 is not Overcast, not High, but Strong → No: right.', R`\tfrac55 = 1.000`], ['T2 is not covered by any of the 3 rules: the default Yes answers (right).', R`\text{default used once}`], ['Size of each classifier.', R`9 \text{ conditions vs } 3`], ['Training accuracies for comparison.', R`\tfrac{14}{14} = 1.000 \text{ vs } \tfrac{12}{14} = 0.857`]],
      answer: 'Tree rules: train 1.000, test 0.800. Decision list: train 0.857, test 1.000 (smaller and better on these new days).',
      tg: { say: 'Ovvoru classifier-ayum ovvoru test day-layum run panni, answer sonna rule-a ezhudhi, true class-oda compare panni, correct answers-a 5-aal divide pannunga.',
        steps: ['Tree rules: T1, T2, T3, T5 correct; T4 Sunny ∧ Normal → Yes-ku match, aana adhu No.', 'Decision list: T4 Overcast illa, High illa, aana Strong → No: correct.', 'T2-a 3 rules-um cover pannala: default Yes answer sollum (correct).', 'Ovvoru classifier size.', 'Compare panna training accuracies.'],
        answer: 'Tree rules: train 1.000, test 0.800. Decision list: train 0.857, test 1.000 (chinnadhu, indha pudhu days-la better).' } },
    check: { q: 'Rule set A: training 14/14, test 4/5. Rule set B: training 12/14, test 5/5. Which number best tells you how each will do on future days?', opts: [['Training accuracy', 'Training accuracy'], ['Test accuracy', 'Test accuracy'], ['Number of rules', 'Rules ennikkai']], ans: 1,
      why: 'Test accuracy is measured on days the rules never saw, so it estimates future performance. Training accuracy can be perfect just by memorising (overfitting).', hint: 'Which data did the learner not see?',
      tg: { q: 'Rule set A: training 14/14, test 4/5. Rule set B: training 12/14, test 5/5. Future days-la epdi irukkum nu endha number nalla sollum?', why: 'Test accuracy rules paakkaadha days-la measure aagudhu, so future performance-a estimate pannum. Training accuracy mugappaadam (overfitting)-aale perfect aagalaam.', hint: 'Learner endha data-va paakkala?' } } },

  { k: 'Preview', t: 'Propositional vs first-order rules (and what comes next)', b: `
    <p class="big">All our rules test <b>attribute = value</b> of one example. These are <b>propositional</b> rules: each literal is simply true or false. Some ideas cannot be said that way.</p>
    <table class="t"><tr><th></th><th>Propositional rule</th><th>First-order rule (Horn clause)</th></tr>
      <tr><td>Example</td><td>IF Outlook = Sunny AND Humidity = High THEN Play = No</td><td>IF Parent(x, y) AND Parent(y, z) THEN Grandparent(x, z)</td></tr>
      <tr><td>Literals</td><td>attribute = constant value</td><td>predicates with <b>variables</b> (x, y, z) that link examples</td></tr>
      <tr><td>Data</td><td>one table, one row per example</td><td>facts about objects and their relations</td></tr>
      <tr><td>Learner</td><td>OneR, sequential covering, CN2 (Topics 21, 22)</td><td>FOIL (later in this unit)</td></tr></table>
    <p>A <b>Horn clause</b> is a rule whose THEN part is a single literal: ${T(R`H \leftarrow L_1 \wedge L_2 \wedge \cdots \wedge L_n`)}. The grandparent rule cannot be written with fixed attribute values, because it talks about <b>whichever</b> y connects x and z. <b>FOIL</b> learns such rules with the same general-to-specific search we saw, adding one literal at a time.</p>
    <div class="remember"><b>Coming next:</b> Topic 21 <b>OneR</b> (the best rule set that tests only one attribute) and Topic 22 <b>sequential covering</b> (learn one rule, remove the examples it covers, repeat). Both use the coverage, accuracy and Laplace ideas of this topic.</div>`,
    tb: `
    <p class="big">Namma ella rules-um oru example-oda <b>attribute = value</b>-a test pannudhu. Idhu <b>propositional</b> rules: ovvoru literal-um simple-aa true illa false. Sila ideas-a apdi solla mudiyaadhu.</p>
    <table class="t"><tr><th></th><th>Propositional rule</th><th>First-order rule (Horn clause)</th></tr>
      <tr><td>Example</td><td>IF Outlook = Sunny AND Humidity = High THEN Play = No</td><td>IF Parent(x, y) AND Parent(y, z) THEN Grandparent(x, z)</td></tr>
      <tr><td>Literals</td><td>attribute = constant value</td><td>examples-a link pannura <b>variables</b> (x, y, z)-oda predicates</td></tr>
      <tr><td>Data</td><td>oru table, oru example-ku oru row</td><td>objects, avanga relations pathi facts</td></tr>
      <tr><td>Learner</td><td>OneR, sequential covering, CN2 (Topics 21, 22)</td><td>FOIL (indha unit-la appuram)</td></tr></table>
    <p><b>Horn clause</b> = THEN part-la ore oru literal irukura rule: ${T(R`H \leftarrow L_1 \wedge L_2 \wedge \cdots \wedge L_n`)}. Grandparent rule-a fixed attribute values-oda ezhudha mudiyaadhu, yenna adhu x-ayum z-ayum connect pannura <b>endha</b> y-a pathiyum pesudhu. <b>FOIL</b> namma paatha adhe general-to-specific search-aal, oru oru literal-aa add panni indha maadhiri rules kathukkum.</p>
    <div class="remember"><b>Adutha topics:</b> Topic 21 <b>OneR</b> (oru attribute-a mattum test pannura best rule set), Topic 22 <b>sequential covering</b> (oru rule kathu, adhu cover panna examples-a remove pannu, repeat). Rendum indha topic-oda coverage, accuracy, Laplace ideas-a use pannum.</div>`,
    help: { say: 'Propositional literals compare one attribute of one example with a constant. First-order literals are predicates with variables, so one rule can describe a relation between several objects.',
      words: [['Propositional', L2s('literals are attribute = value tests', 'literals = attribute = value tests')], ['First-order', L2s('literals are predicates with variables, e.g. Parent(x, y)', 'literals = variables-oda predicates, e.g. Parent(x, y)')], ['Horn clause', L2s('a rule with exactly one literal in the head', 'head-la sariyaa oru literal irukura rule')]],
      steps: [['Facts: Parent(Ravi, Kumar), Parent(Kumar, Anu).', R`x = \text{Ravi},\ y = \text{Kumar},\ z = \text{Anu}`], ['Both body literals are true for this choice of x, y, z.', R`\text{Parent}(x, y) \wedge \text{Parent}(y, z) = \text{True}`], ['So the head is true.', R`\text{Grandparent}(\text{Ravi}, \text{Anu})`], ['The same rule works for every family: the variables are not fixed values.', R`\forall x, y, z`]],
      answer: 'First-order (Horn clause) rules use variables and relations; FOIL learns them. This topic stays with propositional rules.',
      tg: { say: 'Propositional literals oru example-oda oru attribute-a oru constant-oda compare pannum. First-order literals variables irukura predicates, so oru rule pala objects-ku naduvula irukura relation-a sollalaam.',
        steps: ['Facts: Parent(Ravi, Kumar), Parent(Kumar, Anu).', 'Indha x, y, z-ku rendu body literals-um true.', 'So head true.', 'Ore rule ella family-kkum work aagum: variables fixed values illa.'],
        answer: 'First-order (Horn clause) rules variables, relations use pannum; FOIL adha kathukkum. Indha topic propositional rules-oda nikkudhu.' } } },

  { k: 'Watch out', t: 'Common mistakes with rules', b: `
    <table class="t"><tr><th>What you write / do</th><th>What goes wrong</th><th>Fix</th></tr>
    <tr><td>Accuracy = covered ÷ N</td><td>That is the <b>coverage</b>, not the accuracy.</td><td>accuracy = p ÷ (p + n); coverage = (p + n) ÷ N</td></tr>
    <tr><td>Counting covered examples of the wrong class as p</td><td>Every covered example looks "correct"; accuracy is always 1.</td><td>p only when the true class equals the rule's THEN class</td></tr>
    <tr><td>Trusting a rule with 1 of 1 correct</td><td>Tiny rules look perfect and are picked first.</td><td>Use Laplace (p + 1) ÷ (p + n + k)</td></tr>
    <tr><td>Laplace with k = 2 for 3 classes</td><td>Wrong estimate for multi-class data.</td><td>k = number of classes (3 for paddy / cotton / groundnut)</td></tr>
    <tr><td>Using a decision list but reading all rules</td><td>A later rule overrides the first one that fired.</td><td>Stop at the first rule that fires (<code>return</code> in the loop)</td></tr>
    <tr><td>No default rule</td><td>Days not covered by any rule get no answer (None).</td><td>End the list with "ELSE majority class"</td></tr>
    <tr><td><code>covers</code> returns True after the first matching condition</td><td>Works like OR instead of AND.</td><td>Return False at the first <b>wrong</b> condition; True only after the loop</td></tr>
    <tr><td>Judging rules only on training data</td><td>Long, specific rules always win.</td><td>Evaluate on a test set</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu / pannuradhu</th><th>Enna thappu aagum</th><th>Fix</th></tr>
    <tr><td>Accuracy = covered ÷ N</td><td>Adhu <b>coverage</b>, accuracy illa.</td><td>accuracy = p ÷ (p + n); coverage = (p + n) ÷ N</td></tr>
    <tr><td>Thappaana class covered examples-a p-la ennuradhu</td><td>Ovvoru covered example-um "correct" maadhiri theriyum; accuracy eppovum 1.</td><td>True class = rule THEN class-na mattum p</td></tr>
    <tr><td>1-la 1 correct rule-a nambradhu</td><td>Chinna rules perfect maadhiri theriyum, modhalla choose aagum.</td><td>Laplace (p + 1) ÷ (p + n + k) use pannunga</td></tr>
    <tr><td>3 classes-ku k = 2 vechu Laplace</td><td>Multi-class data-ku thappu estimate.</td><td>k = classes ennikkai (paddy / cotton / groundnut-ku 3)</td></tr>
    <tr><td>Decision list use panni ella rules-ayum padikkradhu</td><td>Pinnaadi irukura rule first fire aanadha override pannum.</td><td>First fire aagura rule-la nirutthunga (loop-la <code>return</code>)</td></tr>
    <tr><td>Default rule illa</td><td>Endha rule-um cover pannaadha days-ku answer illa (None).</td><td>List-a "ELSE majority class"-oda mudinga</td></tr>
    <tr><td><code>covers</code> first match aagura condition-laye True return</td><td>AND-ku badhila OR maadhiri work aagum.</td><td>First <b>thappaana</b> condition-la False return; loop mudinjadhum dhaan True</td></tr>
    <tr><td>Training data-la mattum rules-a judge pannradhu</td><td>Neelamaana, specific rules eppovum jeyikkum.</td><td>Test set-la evaluate pannunga</td></tr></table>`,
    help: { say: 'Most mistakes mix up coverage and accuracy, forget the class when counting p, trust tiny rules, or break the "first rule wins" logic of a decision list.',
      steps: [['Humidity = Normal → Yes: coverage vs accuracy.', R`\tfrac{7}{14} = 0.5 \ \text{(coverage)},\quad \tfrac{6}{7} = 0.857 \ \text{(accuracy)}`], ['Laplace for 3 classes, p = 7, n = 1 (a crop rule).', R`\tfrac{7+1}{7+1+3} = \tfrac{8}{11} = 0.727 \ \ne\ \tfrac{8}{10}`], ['An OR-like covers on (Sunny, High) for the day D9 (Sunny, Normal): wrongly True.', R`\text{True} \vee \text{False} = \text{True}`], ['Correct AND.', R`\text{True} \wedge \text{False} = \text{False}`]],
      answer: 'Coverage ≠ accuracy; p needs the class to match; use Laplace with the right k; stop at the first rule; always have a default; covers is an AND.',
      tg: { say: 'Perumbaalum mistakes coverage-um accuracy-um mix pannradhu, p ennum bodhu class-a marandhudradhu, chinna rules-a nambradhu, illa decision list-oda "first rule jeyikkum" logic-a udaikkradhu.',
        steps: ['Humidity = Normal → Yes: coverage vs accuracy.', '3 classes-ku Laplace, p = 7, n = 1 (oru crop rule).', 'D9 (Sunny, Normal) day-ku (Sunny, High) rule-la OR maadhiri covers: thappaa True.', 'Correct AND.'],
        answer: 'Coverage ≠ accuracy; p-ku class match aaganum; sariyaana k-oda Laplace; first rule-la nirutthu; eppovum default; covers = AND.' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Trace stats(): counting p and n line by line', b: `
    <p>${L2s('The key function of this topic counts, for one rule, how many covered examples are right (p) and wrong (n). We trace it on <b>5 loan applications</b> (A1, A4, A7, A9, A10) with the rule <b>IF Credit = Good THEN Yes</b>. Watch <code>covers</code> return early on the bad-credit rows.', 'Indha topic-oda key function, oru rule-ku cover aana examples-la evlo correct (p), evlo thappu (n) nu ennum. <b>5 loan applications</b> (A1, A4, A7, A9, A10)-la <b>IF Credit = Good THEN Yes</b> rule-oda trace pannrom. Bad-credit rows-la <code>covers</code> seekiram return aagradha paarunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>
    <div class="remember">${L2s('<b>Result:</b> p = 2 (A1, A9), n = 1 (A10), so accuracy = 2/3 = 0.667 and Laplace = 3/5 = 0.6. A4 and A7 are not covered: they change neither p nor n.', '<b>Result:</b> p = 2 (A1, A9), n = 1 (A10), so accuracy = 2/3 = 0.667, Laplace = 3/5 = 0.6. A4, A7 cover aagala: p-um n-um maaradhu.')}</div>`,
    help: { say: 'stats loops over the rows; covers checks the one condition; covered rows go to p if the class is Yes, else to n.',
      steps: [['A1: Credit Good → covered; class Yes.', R`p = 1`], ['A4, A7: Credit Bad → covers returns False at once.', R`p, n \text{ unchanged}`], ['A9: covered, Yes.', R`p = 2`], ['A10: covered, but No.', R`n = 1`], ['Measures.', R`\tfrac{2}{3} = 0.667,\quad \tfrac{2+1}{2+1+2} = 0.6`]],
      answer: 'stats returns (2, 1): accuracy 0.667, Laplace 0.600.',
      tg: { say: 'stats rows mela loop pannum; covers oru condition-a check pannum; cover aana rows class Yes-na p-ku, illaatti n-ku.',
        steps: ['A1: Credit Good → cover; class Yes.', 'A4, A7: Credit Bad → covers udane False return.', 'A9: cover, Yes.', 'A10: cover, aana No.', 'Measures.'],
        answer: 'stats (2, 1) return pannum: accuracy 0.667, Laplace 0.600.' } },
    check: { q: 'In stats(), what happens to p and n when covers(rule, row) returns False?', opts: [['n goes up by 1', 'n 1 yerum'], ['Nothing: p and n stay the same', 'Onnum illa: p, n adhe maadhiri'], ['p goes down by 1', 'p 1 kuraiyum']], ans: 1,
      why: 'An uncovered row is simply skipped. n counts only rows that ARE covered but have another class; uncovered rows are neither right nor wrong for this rule.', hint: 'Look at the indentation: both counters are inside "if covers(...)".',
      tg: { q: 'stats()-la covers(rule, row) False return pannaa p, n-ku enna aagum?', why: 'Cover aagaadha row skip aagum. Cover <b>aagi</b> vera class irukura rows-a mattum n ennum; cover aagaadha rows indha rule-ku correct-um illa thappum illa.', hint: 'Indentation paarunga: rendu counters-um "if covers(...)"-kulla irukku.' } } },
];

/* ---------- Maths lab ---------- */
const zoneLap = (l, cov) => cov === 0 ? 'bad' : l >= 0.75 ? 'ok' : l >= 0.6 ? 'mid' : 'bad';
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const DATASETS = {
  tennis: { rows: ROWS, attrs: ATTR, vals: VALS, cls: 'Play', classes: ['Yes', 'No'] },
  loan: { rows: LOAN, attrs: LATTR, vals: LVALS, cls: 'Approve', classes: ['Yes', 'No'] },
};
const MATHLAB = [
  { t: 'Rule builder: coverage, accuracy, Laplace', tag: 'Measure a rule',
    intro: { word: 'Measuring one rule', plain: 'Build a rule by choosing a value (or "any") for each attribute and a class. The lab finds the examples it covers, splits them into right (p) and wrong (n), and gives every quality number.',
      maths: `${T(R`\text{coverage} = \frac{p+n}{N},\ \ \text{acc} = \frac{p}{p+n},\ \ \text{Laplace} = \frac{p+1}{p+n+k},\ \ m\text{-est} = \frac{p + m P_0}{p+n+m}`)}`,
      ml: 'This is the inner step of every rule learner: score a candidate rule, then try adding (specialise) or dropping (generalise) one condition and score again.',
      eg: 'Play Tennis, IF Humidity = Normal THEN Yes: covers 7, p = 6, n = 1, accuracy 0.857, Laplace 0.778.',
      tg: { plain: 'Ovvoru attribute-kkum oru value (illa "any"), oru class choose panni rule kattunga. Lab adhu cover pannura examples-a kandupidichu, correct (p), thappu (n)-aa pirichu, ella quality numbers-um kudukkum.',
        maths: `${T(R`\text{coverage} = \frac{p+n}{N},\ \ \text{acc} = \frac{p}{p+n},\ \ \text{Laplace} = \frac{p+1}{p+n+k}`)}, m-estimate = (p + m P₀) ÷ (p + n + m).`,
        ml: 'Idhu ovvoru rule learner-oda ulla irukura step: oru candidate rule-a score panni, oru condition add (specialise) illa drop (generalise) panni thirumba score pannradhu.',
        eg: 'Play Tennis, IF Humidity = Normal THEN Yes: 7 cover, p = 6, n = 1, accuracy 0.857, Laplace 0.778.' } },
    say: 'Pick the data set, then a value for each attribute ("any" = no condition) and the THEN class. Covered rows light up (green = right, red = wrong). The impact table shows what one more or one fewer condition would do.',
    say_tg: 'Data set choose panni, ovvoru attribute-kkum oru value ("any" = condition illa), THEN class choose pannunga. Cover aana rows light aagum (green = correct, red = thappu). Innum oru condition add pannaa illa onnu remove pannaa enna aagum nu impact table kaattum.',
    widget(el){
      let ds = 'tennis';
      const init = { tennis: { Humidity: 'Normal' }, loan: { Credit: 'Good', Property: 'Yes' } };
      el.innerHTML = `<div class="chips"><button data-ds="tennis">Play Tennis (14)</button><button data-ds="loan">${L2('Loan register (12)', 'Loan register (12)')}</button></div><div class="calcin"></div><div class="mlgrid"><div class="rowsbox"></div><div><div class="zv"></div><div class="mlwork"></div></div></div><div class="zlegend"><span class="z-ok">✅ ${L2('Laplace ≥ 0.75: a trustworthy rule', 'Laplace ≥ 0.75: nambakkoodiya rule')}</span><span class="z-mid">⚠ ${L2('0.6 to 0.75: use with care', '0.6–0.75: care-aa use pannunga')}</span><span class="z-bad">❌ ${L2('below 0.6 (or covers nothing): not safe', '0.6-ku kammi (illa edhuvum cover pannala): safe illa')}</span></div><div class="outlab">${L2('One step more specific or more general (impact table)', 'Oru step specific illa general (impact table)')}</div><div class="imp"></div>`;
      const build = () => {
        const D = DATASETS[ds], c0 = init[ds];
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', b.dataset.ds === ds));
        el.querySelector('.calcin').innerHTML = D.attrs.map(a => `<label>${a}<select data-a="${a}"><option value="">any</option>${D.vals[a].map(v => `<option${c0[a] === v ? ' selected' : ''}>${v}</option>`).join('')}</select></label>`).join('') + `<label>THEN ${D.cls} =<select data-cls="1">${D.classes.map(y => `<option>${y}</option>`).join('')}</select></label>`;
        el.querySelectorAll('.calcin select').forEach(s => s.onchange = go);
        go();
      };
      const go = () => {
        const D = DATASETS[ds], N = D.rows.length, c = {};
        let y = 'Yes';
        el.querySelectorAll('.calcin select').forEach(s => { if (s.dataset.cls) y = s.value || 'Yes'; else if (s.value && s.dataset.a) c[s.dataset.a] = s.value; });
        const rule = { c, y }, st = stats(rule, D.rows), p = st.p, n = st.n, P0 = D.rows.filter(r => r.y === y).length / N;
        const ids = st.cv.map(r => r.d);
        el.querySelector('.rowsbox').innerHTML = `<p>${ruleHTML(rule)}</p>` + dataTable(D.rows, D.attrs, { cls: D.cls, hi: ids, hc: '#fff7e6', mark: c, extra: [L2('rule says', 'rule solradhu'), r => ids.includes(r.d) ? (r.y === y ? `<b style="color:var(--acc)">${y} ✓</b>` : `<b style="color:var(--red)">${y} ✗</b>`) : '—'] });
        const z = zoneLap(lap(p, n), p + n);
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${p + n === 0 ? L2('❌ <b>The rule covers nothing.</b> It can never fire, so it is useless. Remove a condition.', '❌ <b>Rule edhaiyum cover pannala.</b> Fire aagave aagaadhu, useless. Oru condition-a remove pannunga.')
          : z === 'ok' ? L2(`✅ <b>Trustworthy</b>: right ${p} of ${p + n} times, Laplace ${f3(lap(p, n))}.`, `✅ <b>Nambalaam</b>: ${p + n}-la ${p} thadava correct, Laplace ${f3(lap(p, n))}.`)
          : z === 'mid' ? L2(`⚠ <b>Careful</b>: Laplace ${f3(lap(p, n))}. ${p + n <= 2 ? 'It covers only ' + (p + n) + ' example(s): too little evidence.' : 'It makes ' + n + ' mistake(s) out of ' + (p + n) + '.'}`, `⚠ <b>Care-aa</b>: Laplace ${f3(lap(p, n))}. ${p + n <= 2 ? (p + n) + ' example(s) mattum cover: evidence romba kammi.' : (p + n) + '-la ' + n + ' mistake(s).'}`)
          : L2(`❌ <b>Not safe</b>: Laplace ${f3(lap(p, n))}, barely better than a guess (${f3(1 / 2)}).`, `❌ <b>Safe illa</b>: Laplace ${f3(lap(p, n))}, guess-a (${f3(1 / 2)}) vida konjam dhaan better.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">p = ${p}, n = ${n}</div>${tex(`\\text{coverage} = ${fr(p + n, N)} = ${f3((p + n) / N)}`)}${tex(`\\text{accuracy} = ${p + n ? `${fr(p, p + n)} = ${f3(acc(p, n))}` : '\\text{not defined (nothing covered)}'}`)}${tex(`\\text{Laplace} = \\frac{${p} + 1}{${p} + ${n} + 2} = ${fr(p + 1, p + n + 2)} = ${f3(lap(p, n))}`)}${tex(`m\\text{-est}\\ (m = 2,\\ P_0 = ${f3(P0)}) = \\frac{${p} + 2(${f3(P0)})}{${p + n} + 2} = ${f3(mest(p, n, 2, P0))}`)}`;
        /* impact: add one condition / drop one condition */
        const rowsI = [];
        D.attrs.filter(a => !c[a]).forEach(a => D.vals[a].forEach(v => { const c2 = Object.assign({}, c, { [a]: v }), s = stats({ c: c2, y }, D.rows); rowsI.push([L2('add', 'add') + ` ${a} = ${v}`, s.p, s.n]); }));
        Object.keys(c).forEach(a => { const c2 = Object.assign({}, c); delete c2[a]; const s = stats({ c: c2, y }, D.rows); rowsI.push([L2('drop', 'drop') + ` ${a} = ${c[a]}`, s.p, s.n]); });
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('change', 'maatram')}</th><th>${L2('covered', 'covered')}</th><th>p</th><th>n</th><th>${L2('accuracy', 'accuracy')}</th><th>Laplace</th><th>zone</th></tr><tr class="cur"><td>${L2('current rule', 'ippo irukura rule')}</td><td>${p + n}</td><td>${p}</td><td>${n}</td><td>${p + n ? f3(acc(p, n)) : '—'}</td><td>${f3(lap(p, n))}</td><td>${ZI[z]}</td></tr>${rowsI.map(([t, a, b]) => `<tr><td>${t}</td><td>${a + b}</td><td>${a}</td><td>${b}</td><td>${a + b ? f3(acc(a, b)) : '—'}</td><td>${f3(lap(a, b))}</td><td>${ZI[zoneLap(lap(a, b), a + b)]}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { ds = b.dataset.ds || 'tennis'; build(); });
      build();
    } },

  { t: 'Laplace vs accuracy: how much evidence?', tag: 'Rule quality',
    intro: { word: 'Laplace estimate and m-estimate', plain: 'Accuracy says 1 out of 1 is perfect. Laplace adds one imaginary example of each class, so a rule must cover many examples before its score gets close to its accuracy.',
      maths: `${T(R`\text{Laplace} = \frac{p+1}{p+n+k} \xrightarrow{\ p+n \to \infty\ } \frac{p}{p+n}`)}; with no data it is ${T(R`\tfrac1k`)}. ${T(R`m\text{-est} = \frac{p + mP_0}{p+n+m}`)} starts at the prior ${T('P_0')}.`,
      ml: 'Rule learners (CN2, RIPPER-style learners) rank candidate rules with such estimates so that tiny, lucky rules do not win.',
      eg: 'p = 1, n = 0: accuracy 1, Laplace 0.667. p = 30, n = 5: accuracy 0.857, Laplace 0.838.',
      tg: { plain: 'Accuracy 1-la 1 perfect nu sollum. Laplace ovvoru class-layum oru imaginary example add pannum, so oru rule romba examples cover panna dhaan adhoda score accuracy pakkam varum.',
        maths: `${T(R`\text{Laplace} = \frac{p+1}{p+n+k}`)}, examples adhigam aaga aaga accuracy pakkam pogum; data-ve illa-na ${T(R`\tfrac1k`)}. m-estimate prior ${T('P_0')}-la start aagum.`,
        ml: 'Rule learners (CN2, RIPPER maadhiri) indha estimates vechu candidate rules-a rank pannum, chinna lucky rules jeyikkaama irukka.',
        eg: 'p = 1, n = 0: accuracy 1, Laplace 0.667. p = 30, n = 5: accuracy 0.857, Laplace 0.838.' } },
    say: 'Set n (mistakes), k (classes), m and the prior P₀; move p. The red curve is accuracy, the green one Laplace, the purple dashed one the m-estimate, all as p grows. Then take the tour.',
    say_tg: 'n (mistakes), k (classes), m, prior P₀ set pannunga; p-a nagatthunga. Red curve accuracy, green Laplace, purple dashed m-estimate, ellam p yera yera. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('estimate ≥ 0.75', 'estimate ≥ 0.75')}</span><span class="z-mid">⚠ ${L2('0.6 to 0.75', '0.6–0.75')}</span><span class="z-bad">❌ ${L2('below 0.6', '0.6-ku kammi')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Rules of different sizes (impact table)', 'Vera vera size rules (impact table)')}</div><div class="imp"></div>`;
      const s = { p: 4, n: 0, k: 2, m: 2, P: 0.643 };
      const HB = [{ y1: 0.75, y2: 1.05, color: '#0f766e', label: '✅' }, { y1: 0.6, y2: 0.75, color: '#d97706', label: '⚠' }, { y1: 0, y2: 0.6, color: '#c9403a', label: '❌' }];
      const fns = () => [{ f: x => x / (x + s.n), color: '#c9403a', width: 3, label: 'accuracy' }, { f: x => (x + 1) / (x + s.n + s.k), color: '#0f766e', width: 3.5, label: 'Laplace' }, { f: x => (x + s.m * s.P) / (x + s.n + s.m), color: '#6d4bc2', width: 2.5, dash: true, label: 'm-estimate' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 20], y: [0, 1.05], xlabel: 'p = covered examples of the rule\'s class', ylabel: 'estimated accuracy', hbands: HB, fns: fns() });
      const PRE = [[1, 0], [2, 0], [4, 0], [6, 1], [6, 2], [3, 3], [30, 5]];
      const go = () => {
        const { p, n, k, m, P } = s, a = acc(p, n), l = lap(p, n, k), me = mest(p, n, m, P);
        pl.draw({ fns: fns(), points: [{ x: p, y: l, label: `Laplace ${f3(l)}`, color: '#0f766e' }].concat(p + n ? [{ x: p, y: a, label: `acc ${f3(a)}`, color: '#c9403a', left: true }] : []), hlines: [{ y: 1 / k, label: `1/k = ${f3(1 / k)}`, color: '#667085' }] });
        const z = l >= 0.75 ? 'ok' : l >= 0.6 ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ Laplace ${f3(l)}: enough evidence for a good rule.`, `✅ Laplace ${f3(l)}: nalla rule-ku podhumaana evidence.`) : z === 'mid' ? L2(`⚠ Laplace ${f3(l)}${a - l > 0.15 ? `: accuracy (${f3(a)}) looks much better than the evidence supports` : ''}.`, `⚠ Laplace ${f3(l)}${a - l > 0.15 ? `: evidence solradha vida accuracy (${f3(a)}) romba nalla maadhiri theriyudhu` : ''}.`) : L2(`❌ Laplace ${f3(l)}: close to the guess 1/k = ${f3(1 / k)}.`, `❌ Laplace ${f3(l)}: guess 1/k = ${f3(1 / k)} pakkam.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `${tex(`\\text{accuracy} = ${p + n ? `${fr(p, p + n)} = ${f3(a)}` : '\\text{not defined}'}`)}${tex(`\\text{Laplace} = \\frac{${p}+1}{${p}+${n}+${k}} = ${fr(p + 1, p + n + k)} = ${f3(l)}`)}${tex(`m\\text{-est} = \\frac{${p} + ${m}(${f3(P)})}{${p}+${n}+${m}} = ${f3(me)}`)}<p class="stepinfo">${L2(`gap accuracy − Laplace = ${p + n ? f3(a - l) : '—'}`, `gap accuracy − Laplace = ${p + n ? f3(a - l) : '—'}`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>p</th><th>n</th><th>${L2('accuracy', 'accuracy')}</th><th>Laplace (k = ${k})</th><th>m-est (m = ${m})</th><th>zone</th></tr>${PRE.concat([[p, n]]).map(([a1, b1], i) => { const l1 = lap(a1, b1, k); return `<tr class="${i === PRE.length ? 'cur' : ''}"><td>${a1}</td><td>${b1}</td><td>${a1 + b1 ? f3(acc(a1, b1)) : '—'}</td><td>${f3(l1)}</td><td>${f3(mest(a1, b1, m, P))}</td><td>${ZI[l1 >= 0.75 ? 'ok' : l1 >= 0.6 ? 'mid' : 'bad']}${i === PRE.length ? ' ← ' + L2('yours', 'unga rule') : ''}</td></tr>`; }).join('')}</table>`;
      };
      const host = el.querySelector('.sl');
      MK.slider(host, { label: 'p (right)', min: 0, max: 20, step: 1, value: s.p, fmt: v => String(v), onInput: v => { s.p = v; go(); } });
      MK.slider(host, { label: 'n (wrong)', min: 0, max: 10, step: 1, value: s.n, fmt: v => String(v), onInput: v => { s.n = v; go(); } });
      MK.slider(host, { label: 'k (classes)', min: 2, max: 5, step: 1, value: s.k, fmt: v => String(v), onInput: v => { s.k = v; go(); } });
      MK.slider(host, { label: 'm', min: 0, max: 10, step: 1, value: s.m, fmt: v => String(v), onInput: v => { s.m = v; go(); } });
      MK.slider(host, { label: 'P₀ (prior)', min: 0.1, max: 0.9, step: 0.01, value: s.P, fmt: v => v.toFixed(2), onInput: v => { s.P = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · No mistakes, accuracy is flat at 1.</b> With n = 0 every rule, even one covering a single example, has accuracy 1. Accuracy cannot tell big rules from tiny ones.', '<b>1 · Mistakes illa, accuracy 1-la flat.</b> n = 0-na ovvoru rule-um, oru example mattum cover pannaalum, accuracy 1. Accuracy-aal periya, chinna rules-a pirikka mudiyaadhu.'), tex: R`n = 0 \Rightarrow \tfrac{p}{p} = 1`,
          draw: { fns: [{ f: () => 1, color: '#c9403a', width: 3, label: 'accuracy (n = 0)' }], points: [{ x: 1, y: 1, label: '1 of 1' }, { x: 4, y: 1, label: '4 of 4' }] } },
        { t: L2('<b>2 · Laplace grows with evidence.</b> With n = 0 and k = 2: 1 of 1 → 0.667, 4 of 4 → 0.833, 20 of 20 → 0.955.', '<b>2 · Evidence-oda Laplace valarum.</b> n = 0, k = 2: 1-la 1 → 0.667, 4-la 4 → 0.833, 20-la 20 → 0.955.'), tex: R`\tfrac{p+1}{p+2}:\ \tfrac23,\ \tfrac56,\ \tfrac{21}{22}`,
          draw: { fns: [{ f: () => 1, color: '#c9403a', width: 2, label: 'accuracy' }, { f: x => (x + 1) / (x + 2), color: '#0f766e', width: 3.5, label: 'Laplace (n = 0, k = 2)' }], points: [{ x: 1, y: 2 / 3, label: '0.667', color: '#0f766e' }, { x: 4, y: 5 / 6, label: '0.833', color: '#0f766e' }, { x: 20, y: 21 / 22, label: '0.955', color: '#0f766e', left: true }] } },
        { t: L2('<b>3 · No data → a pure guess.</b> At p = n = 0 Laplace equals 1/k: one half for two classes, one third for three.', '<b>3 · Data illa → verum guess.</b> p = n = 0-la Laplace = 1/k: rendu classes-ku paadhi, moonu-ku moonla onnu.'), tex: R`\tfrac{0+1}{0+0+k} = \tfrac1k`,
          draw: { fns: [{ f: x => (x + 1) / (x + 2), color: '#0f766e', width: 3, label: 'k = 2' }, { f: x => (x + 1) / (x + 3), color: '#2e44b8', width: 3, label: 'k = 3' }], points: [{ x: 0, y: 0.5, label: '1/2' }, { x: 0, y: 1 / 3, label: '1/3', color: '#2e44b8' }] } },
        { t: L2('<b>4 · With mistakes, both curves level off below 1.</b> With n = 2, accuracy and Laplace both climb towards 1 as p grows, Laplace staying just below.', '<b>4 · Mistakes irundhaa, rendu curves-um 1-ku keezha flat aagum.</b> n = 2-la, p yera yera accuracy-um Laplace-um 1 pakkam yerum, Laplace konjam keezha.'), tex: R`n = 2:\ \tfrac{p}{p+2} \text{ vs } \tfrac{p+1}{p+4}`,
          draw: { fns: [{ f: x => x / (x + 2), color: '#c9403a', width: 3, label: 'accuracy (n = 2)' }, { f: x => (x + 1) / (x + 4), color: '#0f766e', width: 3.5, label: 'Laplace (n = 2)' }], points: [{ x: 6, y: 0.75, label: '6 of 8: 0.75', color: '#c9403a', left: true }, { x: 6, y: 0.7, label: '0.70', color: '#0f766e' }] } },
        { t: L2('<b>5 · m-estimate starts at the prior.</b> With m = 2 and P₀ = 9/14 (Yes in Play Tennis), the m-estimate starts at 0.643 instead of 0.5, and is 0.881 for Overcast (4 of 4).', '<b>5 · m-estimate prior-la start aagum.</b> m = 2, P₀ = 9/14 (Play Tennis Yes)-na, m-estimate 0.5-ku badhila 0.643-la start aagum; Overcast (4-la 4)-ku 0.881.'), tex: R`\tfrac{4 + 2(0.643)}{4 + 2} = 0.881`,
          draw: { fns: [{ f: x => (x + 2 * 9 / 14) / (x + 2), color: '#6d4bc2', width: 3, dash: true, label: 'm-est (P₀ = 9/14)' }, { f: x => (x + 1) / (x + 2), color: '#0f766e', width: 3, label: 'Laplace' }], points: [{ x: 0, y: 9 / 14, label: '0.643', color: '#6d4bc2' }, { x: 4, y: 0.881, label: '0.881', color: '#6d4bc2' }] } },
      ], { title: L2('How the estimates behave on this graph', 'Indha graph-la estimates epdi nadandhukkum'), onEnd: go });
    } },

  { t: 'Decision list editor: order matters', tag: 'Ordered rules',
    intro: { word: 'Decision list and default rule', plain: 'Rules in order; the first rule that fires answers, the default answers when none fires. Changing the order or the default changes the answers.',
      maths: `${T(R`\hat{y}(x) = c_{i^*},\ i^* = \min\{i : r_i \text{ covers } x\}`)}; ${T(R`\text{train acc} = \frac{\#\text{right}}{14}`)}, ${T(R`\text{test acc} = \frac{\#\text{right}}{5}`)}.`,
      ml: 'RIPPER and CN2 (ordered mode) output decision lists. Each rule only has to be right on the examples that reach it.',
      eg: 'Overcast → Yes, High → No, Strong → No, else Yes: train 12/14, test 5/5.',
      tg: { plain: 'Order-la rules; first fire aagura rule answer sollum, edhuvum fire aagala-na default sollum. Order-a illa default-a maathuna answers maarum.',
        maths: `${T(R`\hat{y}(x) = c_{i^*}`)}, ${T('i^*')} = first cover pannura rule; train acc = correct ÷ 14, test acc = correct ÷ 5.`,
        ml: 'RIPPER, CN2 (ordered mode) decision lists kudukkum. Ovvoru rule-um adhu kitta vara examples-la mattum correct-aa irundhaa podhum.',
        eg: 'Overcast → Yes, High → No, Strong → No, else Yes: train 12/14, test 5/5.' } },
    say: 'Switch rules on or off, move them up or down, and choose the default. For every line you see how many training days it decides and how many it gets right; below, training and test accuracy.',
    say_tg: 'Rules-a on / off pannunga, mela / keezha nagatthunga, default choose pannunga. Ovvoru line-um evlo training days decide pannudhu, evlo correct nu theriyum; keezha training, test accuracy.',
    widget(el){
      const POOL = [{ c: { Outlook: 'Overcast' }, y: 'Yes', on: true }, { c: { Humidity: 'High' }, y: 'No', on: true }, { c: { Wind: 'Strong' }, y: 'No', on: true },
        { c: { Humidity: 'Normal' }, y: 'Yes', on: false }, { c: { Outlook: 'Sunny', Humidity: 'High' }, y: 'No', on: false }, { c: { Outlook: 'Rain', Wind: 'Strong' }, y: 'No', on: false }];
      let def = 'Yes';
      el.innerHTML = `<div class="listbox"></div><div class="chips"><span>${L2('Default', 'Default')}:</span><button data-def="Yes">Yes</button><button data-def="No">No</button></div><div class="mlgrid"><div class="zv"></div><div class="mlwork"></div></div><div class="zlegend"><span class="z-ok">✅ ${L2('test accuracy ≥ 0.8', 'test accuracy ≥ 0.8')}</span><span class="z-mid">⚠ ${L2('0.6 to 0.8', '0.6–0.8')}</span><span class="z-bad">❌ ${L2('below 0.6', '0.6-ku kammi')}</span></div><div class="outlab">${L2('What each line does on the 14 training days (impact table)', '14 training days-la ovvoru line-um enna pannudhu (impact table)')}</div><div class="imp"></div>`;
      const go = () => {
        el.querySelectorAll('[data-def]').forEach(b => b.classList.toggle('on', b.dataset.def === def));
        const list = POOL.filter(r => r.on);
        el.querySelector('.listbox').innerHTML = `<table class="t mini"><tr><th>#</th><th>${L2('on', 'on')}</th><th>${L2('rule', 'rule')}</th><th>${L2('move', 'nagatthu')}</th></tr>${POOL.map((r, i) => `<tr${r.on ? '' : ' style="opacity:.5"'}><td>${r.on ? list.indexOf(r) + 1 : '–'}</td><td><button class="btn" data-tog="${i}">${r.on ? '☑' : '☐'}</button></td><td>${ruleHTML(r)}</td><td><button class="btn" data-up="${i}">↑</button><button class="btn" data-dn="${i}">↓</button></td></tr>`).join('')}<tr><td></td><td></td><td><b>ELSE</b> <b style="color:${yc(def)}">${def}</b></td><td></td></tr></table>`;
        el.querySelectorAll('[data-tog]').forEach(b => b.onclick = () => { const i = +b.dataset.tog; if (POOL[i]) POOL[i].on = !POOL[i].on; go(); });
        el.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const i = +b.dataset.up; if (i > 0 && POOL[i]){ [POOL[i - 1], POOL[i]] = [POOL[i], POOL[i - 1]]; } go(); });
        el.querySelectorAll('[data-dn]').forEach(b => b.onclick = () => { const i = +b.dataset.dn; if (i < POOL.length - 1 && POOL[i]){ [POOL[i + 1], POOL[i]] = [POOL[i], POOL[i + 1]]; } go(); });
        const run = data => data.map(r => ({ r, o: runDL(list, def, r) }));
        const tr = run(ROWS), te = run(TEST);
        const trR = tr.filter(x => x.o.y === x.r.y).length, teR = te.filter(x => x.o.y === x.r.y).length;
        const ta = teR / 5, z = ta >= 0.8 ? 'ok' : ta >= 0.6 ? 'mid' : 'bad';
        const lits = sum(list.map(r => Object.keys(r.c).length));
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ Test accuracy ${teR}/5 with ${list.length} rule(s) and ${lits} condition(s).`, `✅ ${list.length} rule(s), ${lits} condition(s)-oda test accuracy ${teR}/5.`) : z === 'mid' ? L2(`⚠ Test accuracy ${teR}/5: some new days are misclassified. Try another order or default.`, `⚠ Test accuracy ${teR}/5: sila pudhu days thappaa classify aagudhu. Vera order illa default try pannunga.`) : L2(`❌ Test accuracy ${teR}/5: the list is worse than always saying the majority class.`, `❌ Test accuracy ${teR}/5: eppovum majority class solradha vida list mosam.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('train', 'train')} ${trR}/14 · ${L2('test', 'test')} ${teR}/5</div>${tex(`\\text{train} = ${fr(trR, 14)} = ${f3(trR / 14)},\\qquad \\text{test} = ${fr(teR, 5)} = ${f3(ta)}`)}<p class="stepinfo">${L2('Test days', 'Test days')}: ${te.map(x => `${x.r.d} → ${x.o.y} (${x.o.i < 0 ? 'default' : L2('rule', 'rule') + ' ' + (x.o.i + 1)}) ${x.o.y === x.r.y ? '✓' : '✗'}`).join(' · ')}</p>`;
        const lines = list.map((r, i) => ({ name: `${i + 1}. ${ruleTxt(r)}`, f: tr.filter(x => x.o.i === i) })).concat([{ name: `ELSE ${def}`, f: tr.filter(x => x.o.i < 0) }]);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('line', 'line')}</th><th>${L2('decides', 'decide pannudhu')}</th><th>${L2('right', 'correct')}</th><th>${L2('days', 'days')}</th><th>zone</th></tr>${lines.map(L => { const ok = L.f.filter(x => x.o.y === x.r.y).length, a = L.f.length ? ok / L.f.length : 1; return `<tr class="${L.f.length && ok < L.f.length ? 'cur' : ''}"><td>${L.name}</td><td>${L.f.length}</td><td>${ok}</td><td>${L.f.map(x => x.r.d + (x.o.y === x.r.y ? '' : '✗')).join(', ') || '—'}</td><td>${L.f.length ? ZI[a >= 0.8 ? 'ok' : a >= 0.6 ? 'mid' : 'bad'] : '—'}</td></tr>`; }).join('')}</table><p class="stepinfo">${L2('Rows lit in the table are lines that make at least one training mistake.', 'Table-la light aana rows kammiyaa oru training mistake pannura lines.')}</p>`;
      };
      el.querySelectorAll('[data-def]').forEach(b => b.onclick = () => { def = b.dataset.def || 'Yes'; go(); });
      go();
    } },

  { t: 'Unordered rule set: resolve the conflict', tag: 'Conflicts and gaps',
    intro: { word: 'Conflict resolution', plain: 'In a rule set without order, several rules may fire and disagree (conflict) or none may fire (gap). A strategy decides: the best rule, a vote, or the default.',
      maths: `Best rule: ${T(R`\hat{y} = c_{j^*},\ j^* = \arg\max_{j \text{ fires}} \text{Laplace}(r_j)`)}. Vote: add the training class counts ${T(R`[p_j, n_j]`)} of the firing rules. Gap: ${T(R`\hat{y} = \text{majority class}`)}.`,
      ml: 'CN2 in unordered mode uses voting with class counts; other systems pick the rule with the best quality.',
      eg: 'D6 (Rain, Cool, Normal, Strong): rules 2 (Yes, 0.778) and 4 (No, 0.500) fire → Yes by Laplace, Yes by vote [9, 4]. D6 is really No.',
      tg: { plain: 'Order illaadha rule set-la pala rules fire aagi vera vera answer sollalaam (conflict), illa edhuvum fire aagaama irukkalaam (gap). Oru strategy decide pannum: best rule, vote, illa default.',
        maths: `Best rule: fire aagura rules-la periya Laplace. Vote: fire aagura rules-oda training class counts ${T(R`[p_j, n_j]`)}-a add pannu. Gap: majority class.`,
        ml: 'CN2 unordered mode class counts vechu vote pannum; vera systems best quality rule-a edukkum.',
        eg: 'D6 (Rain, Cool, Normal, Strong): rules 2 (Yes, 0.778), 4 (No, 0.500) fire → Laplace-la Yes, vote [9, 4]-la Yes. D6 nijamaa No.' } },
    say: 'Choose a day (training D1–D14 or test T1–T5) and a strategy. You see which rules fire, what each says, its Laplace and votes, and the final answer. The impact table shows the strategy on every day.',
    say_tg: 'Oru day (training D1–D14 illa test T1–T5), oru strategy choose pannunga. Endha rules fire aagudhu, ovvonnum enna solludhu, adhoda Laplace, votes, final answer theriyum. Impact table ella days-layum strategy-a kaattum.',
    widget(el){
      const ALLD = ROWS.concat(TEST), RS = RSET.map(r => Object.assign({}, r, stats(r, ROWS)));
      RS.forEach(r => { r.l = lap(r.p, r.n); r.a = acc(r.p, r.n); r.votes = r.y === 'Yes' ? [r.p, r.n] : [r.n, r.p]; });
      const STRAT = [['lap', L2('highest Laplace', 'highest Laplace')], ['acc', L2('highest accuracy', 'highest accuracy')], ['vote', L2('vote by class counts', 'class counts vote')], ['first', L2('first in the list (as a decision list)', 'list-la first (decision list maadhiri)')]];
      let day = 'D6', strat = 'lap';
      const decide = (r, s) => {
        const f = RS.filter(x => covers(x.c, r));
        if (!f.length) return { f, y: 'Yes', how: 'gap' };
        const ys = new Set(f.map(x => x.y));
        let y;
        if (s === 'lap') y = f.reduce((b, x) => x.l > b.l ? x : b).y;
        else if (s === 'acc') y = f.reduce((b, x) => x.a > b.a ? x : b).y;
        else if (s === 'vote'){ const v = f.reduce((t, x) => [t[0] + x.votes[0], t[1] + x.votes[1]], [0, 0]); y = v[0] >= v[1] ? 'Yes' : 'No'; }
        else y = f[0].y;
        return { f, y, how: ys.size > 1 ? 'conflict' : 'agree' };
      };
      el.innerHTML = `<div class="chips dayc">${ALLD.map(r => `<button data-d="${r.d}">${r.d}</button>`).join('')}</div><div class="chips stc">${STRAT.map(([k, t]) => `<button data-s="${k}">${t}</button>`).join('')}</div><div class="mlgrid"><div class="rsbox"></div><div><div class="zv"></div><div class="mlwork"></div></div></div><div class="zlegend"><span class="z-ok">✅ ${L2('one rule, or all firing rules agree', 'oru rule, illa fire aagura ella rules-um agree')}</span><span class="z-mid">⚠ ${L2('conflict: the strategy decides', 'conflict: strategy decide pannum')}</span><span class="z-bad">❌ ${L2('gap: no rule fires, default used', 'gap: endha rule-um fire aagala, default')}</span></div><div class="outlab">${L2('The strategy on every day (impact table)', 'Ella days-layum strategy (impact table)')}</div><div class="imp"></div>`;
      const go = () => {
        el.querySelectorAll('.dayc button').forEach(b => b.classList.toggle('on', b.dataset.d === day));
        el.querySelectorAll('.stc button').forEach(b => b.classList.toggle('on', b.dataset.s === strat));
        const r = ALLD.find(x => x.d === day) || ROWS[5], o = decide(r, strat);
        el.querySelector('.rsbox').innerHTML = `<p><b>${r.d}</b>: ${ATTR.map(a => r[a]).join(', ')} · ${L2('true', 'true')} <b style="color:${yc(r.y)}">${r.y}</b></p><table class="t mini"><tr><th>#</th><th>${L2('rule', 'rule')}</th><th>${L2('fires?', 'fire?')}</th><th>[p, n]</th><th>Laplace</th><th>${L2('votes [Yes, No]', 'votes [Yes, No]')}</th></tr>${RS.map((x, i) => `<tr${covers(x.c, r) ? ' style="background:#fff7e6;font-weight:700"' : ' style="opacity:.55"'}><td>${i + 1}</td><td>${ruleTxt(x)}</td><td>${covers(x.c, r) ? '✔' : '—'}</td><td>[${x.p}, ${x.n}]</td><td>${f3(x.l)}</td><td>[${x.votes[0]}, ${x.votes[1]}]</td></tr>`).join('')}</table>`;
        const z = o.how === 'gap' ? 'bad' : o.how === 'conflict' ? 'mid' : 'ok';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${o.how === 'gap' ? L2('❌ <b>Gap</b>: no rule fires. The default (majority class Yes) answers.', '❌ <b>Gap</b>: endha rule-um fire aagala. Default (majority class Yes) answer sollum.') : o.how === 'conflict' ? L2(`⚠ <b>Conflict</b>: ${o.f.length} rules fire and disagree. The strategy says <b>${o.y}</b>${o.y === r.y ? ' (right)' : ' (wrong)'}.`, `⚠ <b>Conflict</b>: ${o.f.length} rules fire aagi vera vera solludhu. Strategy <b>${o.y}</b> sollum${o.y === r.y ? ' (correct)' : ' (thappu)'}.`) : L2(`✅ ${o.f.length === 1 ? 'One rule fires' : 'All ' + o.f.length + ' firing rules agree'}: <b>${o.y}</b>${o.y === r.y ? ' (right)' : ' (wrong)'}.`, `✅ ${o.f.length === 1 ? 'Oru rule fire aagudhu' : 'Fire aagura ' + o.f.length + ' rules-um agree'}: <b>${o.y}</b>${o.y === r.y ? ' (correct)' : ' (thappu)'}.`)}</div>`;
        const v = o.f.reduce((t, x) => [t[0] + x.votes[0], t[1] + x.votes[1]], [0, 0]);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('Answer', 'Answer')}: ${o.y}</div>${o.f.length ? tex(`\\text{Laplace of firing rules: } ${o.f.map(x => f3(x.l)).join(',\\ ')}`) + tex(`\\text{votes} = ${o.f.map(x => `[${x.votes[0]}, ${x.votes[1]}]`).join(' + ')} = [${v[0]}, ${v[1]}]`) : tex('\\text{no rule fires} \\Rightarrow \\text{default Yes}')}`;
        const res = ALLD.map(x => ({ x, o: decide(x, strat) }));
        const trR = res.slice(0, 14).filter(q => q.o.y === q.x.y).length, teR = res.slice(14).filter(q => q.o.y === q.x.y).length;
        el.querySelector('.imp').innerHTML = `<p><b>${L2('train', 'train')} ${trR}/14 · ${L2('test', 'test')} ${teR}/5</b></p><table class="impact"><tr><th>${L2('day', 'day')}</th><th>${L2('rules firing', 'fire aagura rules')}</th><th>${L2('situation', 'situation')}</th><th>${L2('answer', 'answer')}</th><th>${L2('true', 'true')}</th><th>zone</th></tr>${res.map(q => `<tr class="${q.x.d === day ? 'cur' : ''}"><td>${q.x.d}</td><td>${q.o.f.map(f => RS.indexOf(f) + 1).join(', ') || '—'}</td><td>${q.o.how}</td><td>${q.o.y}</td><td>${q.x.y} ${q.o.y === q.x.y ? '✓' : '✗'}</td><td>${ZI[q.o.how === 'gap' ? 'bad' : q.o.how === 'conflict' ? 'mid' : 'ok']}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.dayc button').forEach(b => b.onclick = () => { day = b.dataset.d || 'D6'; go(); });
      el.querySelectorAll('.stc button').forEach(b => b.onclick = () => { strat = b.dataset.s || 'lap'; go(); });
      go();
    } },

  { t: 'Solve it by hand: your numbers', tag: 'Exam working',
    intro: { word: 'Rule quality, the exam way', plain: 'An exam question gives N, and for a rule the number of covered examples of its class (p) and of other classes (n). You write coverage, accuracy, Laplace and m-estimate step by step, and compare two rules.',
      maths: '(1) coverage = (p + n) ÷ N → (2) accuracy = p ÷ (p + n), error = n ÷ (p + n) → (3) Laplace = (p + 1) ÷ (p + n + k) → (4) m-estimate = (p + m·P₀) ÷ (p + n + m) → (5) the higher Laplace is the better rule.',
      ml: 'Exactly what stats(), laplace() and m_estimate() compute in the Python of this topic.',
      eg: 'Default numbers: rule A = Humidity = Normal → Yes (p = 6, n = 1), rule B = Overcast → Yes (p = 4, n = 0), N = 14.',
      tg: { plain: 'Exam question N kudukkum, oru rule-ku adhoda class covered examples (p), vera class covered (n). Coverage, accuracy, Laplace, m-estimate step by step ezhudhi, rendu rules-a compare pannanum.',
        maths: '(1) coverage = (p + n) ÷ N → (2) accuracy = p ÷ (p + n), error = n ÷ (p + n) → (3) Laplace = (p + 1) ÷ (p + n + k) → (4) m-estimate = (p + m·P₀) ÷ (p + n + m) → (5) periya Laplace = better rule.',
        ml: 'Indha topic Python-la stats(), laplace(), m_estimate() kandupidikkuradhu sariyaa idhu dhaan.',
        eg: 'Default numbers: rule A = Humidity = Normal → Yes (p = 6, n = 1), rule B = Overcast → Yes (p = 4, n = 0), N = 14.' } },
    say: 'Type N, k, m, P₀ and p, n for two rules. Every exam step appears below, with a verdict for each rule and the winner.',
    say_tg: 'N, k, m, P₀, rendu rules-ku p, n type pannunga. Exam steps ellam keezha varum, ovvoru rule-kkum verdict, jeyikkura rule.',
    widget(el){
      const F = [['N', 14], ['k', 2], ['m', 2], ['P0', 0.643], ['pA', 6], ['nA', 1], ['pB', 4], ['nB', 0]];
      el.innerHTML = `<div class="calcin">${F.map(([k, v]) => `<label>${k === 'P0' ? 'P₀' : k}<input type="number" step="${k === 'P0' ? 0.001 : 1}" min="0" data-k="${k}" value="${v}"></label>`).join('')}</div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Laplace ≥ 0.75', 'Laplace ≥ 0.75')}</span><span class="z-mid">⚠ ${L2('0.6 to 0.75', '0.6–0.75')}</span><span class="z-bad">❌ ${L2('below 0.6', '0.6-ku kammi')}</span></div><div class="outlab">${L2('What if rule A had one more right / one more wrong example? (impact table)', 'Rule A-ku innum oru correct / innum oru thappu example irundhaa? (impact table)')}</div><div class="imp"></div>`;
      const g = k => { const x = el.querySelector(`[data-k="${k}"]`), v = x ? +x.value : 0; return Number.isFinite(v) ? v : 0; };
      const go = () => {
        const N = Math.max(1, Math.round(g('N'))), k = Math.max(2, Math.round(g('k'))), m = Math.max(0, g('m')), P = Math.min(1, Math.max(0, g('P0')));
        const R2 = [['A', Math.max(0, Math.round(g('pA'))), Math.max(0, Math.round(g('nA')))], ['B', Math.max(0, Math.round(g('pB'))), Math.max(0, Math.round(g('nB')))]];
        let h = '';
        const warn = R2.filter(([, p, n]) => p + n > N);
        if (warn.length) h += `<div class="warn">${L2(`Rule ${warn.map(w => w[0]).join(', ')} covers more examples than N = ${N}. p + n can never be bigger than N.`, `Rule ${warn.map(w => w[0]).join(', ')} N = ${N}-a vida adhiga examples cover pannudhu. p + n eppovum N-a vida periyadha irukka koodaadhu.`)}</div>`;
        R2.forEach(([nm, p, n]) => {
          const cov = p + n;
          h += `<h4 style="margin:10px 0 4px">${L2('Rule', 'Rule')} ${nm}: p = ${p}, n = ${n}</h4><ol class="mh-steps">
            <li><div class="mh-st">${L2('Coverage (covered ÷ all):', 'Coverage (covered ÷ ellam):')}</div><div class="mh-sm">${tex(`\\frac{${p} + ${n}}{${N}} = ${fr(cov, N)} = ${f4(cov / N)}`)}</div></li>
            <li><div class="mh-st">${L2('Accuracy and error:', 'Accuracy, error:')}</div><div class="mh-sm">${cov ? tex(`\\frac{${p}}{${cov}} = ${f4(p / cov)},\\qquad \\frac{${n}}{${cov}} = ${f4(n / cov)}`) : L2('not defined: the rule covers nothing', 'not defined: rule edhaiyum cover pannala')}</div></li>
            <li><div class="mh-st">Laplace (k = ${k}):</div><div class="mh-sm">${tex(`\\frac{${p} + 1}{${p} + ${n} + ${k}} = ${fr(p + 1, cov + k)} = ${f4(lap(p, n, k))}`)}</div></li>
            <li><div class="mh-st">m-estimate (m = ${m}, P₀ = ${P}):</div><div class="mh-sm">${cov + m > 0 ? tex(`\\frac{${p} + ${m}(${P})}{${p} + ${n} + ${m}} = \\frac{${f4(p + m * P)}}{${cov + m}} = ${f4(mest(p, n, m, P))}`) : L2('not defined (p + n + m = 0)', 'not defined (p + n + m = 0)')}</div></li></ol>`;
        });
        const lA = lap(R2[0][1], R2[0][2], k), lB = lap(R2[1][1], R2[1][2], k);
        const best = Math.abs(lA - lB) < 1e-12 ? null : lA > lB ? 'A' : 'B';
        h += `<div class="mh-ans">${best ? L2(`Better rule by Laplace: ${best} (${f4(Math.max(lA, lB))} vs ${f4(Math.min(lA, lB))})`, `Laplace-la better rule: ${best} (${f4(Math.max(lA, lB))} vs ${f4(Math.min(lA, lB))})`) : L2('Tie on Laplace: prefer the rule with more coverage.', 'Laplace tie: adhiga coverage rule-a edunga.')}</div>`;
        el.querySelector('.mlwork').innerHTML = h;
        const zA = zoneLap(lA, R2[0][1] + R2[0][2]), zB = zoneLap(lB, R2[1][1] + R2[1][2]);
        const wz = best === 'B' ? zB : zA;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${wz}">${L2(`Rule A: ${ZI[zA]} Laplace ${f3(lA)} · Rule B: ${ZI[zB]} Laplace ${f3(lB)}${R2.some(([, p, n]) => p + n > 0 && p + n <= 2) ? ' · a rule covering 2 or fewer examples is weak evidence' : ''}`, `Rule A: ${ZI[zA]} Laplace ${f3(lA)} · Rule B: ${ZI[zB]} Laplace ${f3(lB)}${R2.some(([, p, n]) => p + n > 0 && p + n <= 2) ? ' · 2 illa kammi examples cover pannura rule-ku evidence kammi' : ''}`)}</div>`;
        const [, pA, nA] = R2[0];
        const W = [[L2('rule A now', 'ippo rule A'), pA, nA], [L2('one more right (p + 1)', 'innum oru correct (p + 1)'), pA + 1, nA], [L2('one more wrong (n + 1)', 'innum oru thappu (n + 1)'), pA, nA + 1], [L2('ten times the data', 'pathu madangu data'), pA * 10, nA * 10]];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('case', 'case')}</th><th>p</th><th>n</th><th>${L2('accuracy', 'accuracy')}</th><th>Laplace</th><th>m-est</th><th>zone</th></tr>${W.map(([t, p, n], i) => `<tr class="${i === 0 ? 'cur' : ''}"><td>${t}</td><td>${p}</td><td>${n}</td><td>${p + n ? f3(acc(p, n)) : '—'}</td><td>${f3(lap(p, n, k))}</td><td>${p + n + m > 0 ? f3(mest(p, n, m, P)) : '—'}</td><td>${ZI[zoneLap(lap(p, n, k), p + n)]}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'A rule as a dictionary: covers, p, n and quality', kind: 'Data written in the code',
    say: 'The 14 Play Tennis days are <b>written into the code</b> as dictionaries. A rule is a dictionary <code>{"if": {...}, "then": ...}</code>. <code>covers</code> checks one row, <code>stats</code> counts p and n, and the program prints coverage, accuracy and Laplace for four rules, including the "perfect" one-day rule. Press <b>Trace step by step</b> to watch <code>p</code> and <code>n</code> grow.',
    say_tg: '14 Play Tennis days <b>code-laye</b> dictionaries-aa ezhudhirukku. Rule = <code>{"if": {...}, "then": ...}</code> dictionary. <code>covers</code> oru row-a check pannum, <code>stats</code> p, n-a ennum, program naalu rules-ku coverage, accuracy, Laplace print pannum, "perfect" oru-day rule-um serthu. <code>p</code>, <code>n</code> valarradha paakka <b>Trace step by step</b> press pannunga.',
    code: `${PY_DATA}

${PY_COVERS}

${PY_STATS}

${PY_QUAL}

${PY_SHOW}

rules = [
    {"if": {"Outlook": "Overcast"}, "then": "Yes"},
    {"if": {"Humidity": "Normal"}, "then": "Yes"},
    {"if": {"Outlook": "Sunny", "Humidity": "High"}, "then": "No"},
    {"if": {"Outlook": "Sunny", "Temp": "Cool", "Humidity": "Normal", "Wind": "Weak"}, "then": "Yes"},
]
N = len(data)
for rule in rules:
    p, n = stats(rule, data)
    print(show(rule))
    print(f"   p = {p}, n = {n}, coverage = {(p + n) / N:.3f}, accuracy = {accuracy(p, n):.3f}, Laplace = {laplace(p, n):.3f}")`,
    vars: [['data', 'the 14 days, each a dictionary attribute → value (plus "class")', '<code>dict(zip(names, r))</code> for every row of the table', 'S, N = 14'], ['rule', 'one rule: conditions and a class', 'written in the list <code>rules</code>', 'r = body ⇒ c'], ['attr, val', 'one condition of the rule', 'the loop over <code>rule["if"].items()</code>', 'a literal A = v'], ['p', 'covered rows whose class equals the THEN class', '+1 inside <code>if covers(...)</code> when the class matches', 'e.g. 6 for Humidity = Normal'], ['n', 'covered rows of another class', '+1 in the <code>else</code> branch', 'e.g. 1 (D6)'], ['laplace(p, n)', 'the Laplace estimate', '(p + 1) / (p + n + 2)', '0.778 for Humidity = Normal']],
    vars_tg: [['14 days, ovvonnum attribute → value dictionary (+ "class")', 'table-oda ovvoru row-kkum <code>dict(zip(names, r))</code>'], ['oru rule: conditions, oru class', '<code>rules</code> list-la ezhudhirukku'], ['rule-oda oru condition', '<code>rule["if"].items()</code> mela loop'], ['THEN class-oda class match aagura covered rows', 'class match aanaa <code>if covers(...)</code>-kulla +1'], ['vera class covered rows', '<code>else</code> branch-la +1'], ['Laplace estimate', '(p + 1) / (p + n + 2)']],
    help: { problem: 'For four rules on Play Tennis, find p, n, coverage, accuracy and the Laplace estimate (k = 2).',
      formulas: [[R`\text{acc} = \frac{p}{p+n},\quad \text{Laplace} = \frac{p+1}{p+n+2}`, L2s('the two scores printed', 'print aagura rendu scores')]],
      steps: [['Overcast → Yes covers D3, D7, D12, D13.', R`p = 4,\ n = 0,\ \tfrac{4}{14} = 0.286,\ 1.000,\ \tfrac56 = 0.833`], ['Humidity = Normal → Yes covers 7 days, D6 is No.', R`p = 6,\ n = 1,\ 0.500,\ 0.857,\ \tfrac79 = 0.778`], ['Sunny ∧ High → No covers D1, D2, D8.', R`p = 3,\ n = 0,\ 0.214,\ 1.000,\ \tfrac45 = 0.800`], ['The one-day rule (all four values of D9).', R`p = 1,\ n = 0,\ 0.071,\ 1.000,\ \tfrac23 = 0.667`], ['Three rules have accuracy 1; Laplace ranks them by evidence.', R`0.833 > 0.800 > 0.667`]],
      answer: 'Overcast 0.833, Normal 0.778, Sunny ∧ High 0.800, one-day rule 0.667 (Laplace). Accuracy alone cannot separate the three perfect rules.',
      tg: { problem: 'Play Tennis-la naalu rules-ku p, n, coverage, accuracy, Laplace estimate (k = 2) kandupidinga.',
        steps: ['Overcast → Yes D3, D7, D12, D13-a cover pannum.', 'Humidity = Normal → Yes 7 days cover, D6 No.', 'Sunny ∧ High → No D1, D2, D8-a cover pannum.', 'Oru-day rule (D9-oda naalu values-um).', 'Moonu rules-ku accuracy 1; Laplace evidence vechu rank pannum.'],
        answer: 'Overcast 0.833, Normal 0.778, Sunny ∧ High 0.800, oru-day rule 0.667 (Laplace). Accuracy mattum moonu perfect rules-a pirikka mudiyaadhu.' } } },

  { t: 'Decision list vs unordered rule set, on training and test days', kind: 'Data written in the code',
    say: 'The same data plus the 5 test days. <code>classify</code> runs a <b>decision list</b> (first rule that fires, else the default); <code>resolve</code> runs an <b>unordered rule set</b> (among the firing rules, the one with the highest Laplace wins; no rule → default). The program prints both accuracies and shows that swapping two rules of the list changes the answers. (This program is longer: press <b>Run</b>.)',
    say_tg: 'Adhe data + 5 test days. <code>classify</code> oru <b>decision list</b>-a run pannum (first fire aagura rule, illaatti default); <code>resolve</code> oru <b>unordered rule set</b>-a run pannum (fire aagura rules-la periya Laplace jeyikkum; rule illa → default). Program rendu accuracies-um print pannum, list-la rendu rules-a maathuna answers maarum nu kaattum. (Indha program neelam: <b>Run</b> press pannunga.)',
    code: `${PY_DATA}
${PY_TEST}

${PY_COVERS}

${PY_STATS}

def laplace(p, n, k=2):
    return (p + 1) / (p + n + k)

${PY_CLASSIFY}

def resolve(rule_set, default, row):
    firing = [r for r in rule_set if covers(r, row)]
    if not firing:
        return default                         # a gap: no rule fires
    best = max(firing, key=lambda r: r["score"])
    return best["then"]                        # conflict or not: the best rule decides

def acc_of(predict, rows):
    right = 0
    for row in rows:
        if predict(row) == row["class"]:
            right = right + 1
    return right / len(rows)

dlist = [
    {"if": {"Outlook": "Overcast"}, "then": "Yes"},
    {"if": {"Humidity": "High"}, "then": "No"},
    {"if": {"Wind": "Strong"}, "then": "No"},
]
for row in test:
    print([row[a] for a in names[:4]], "->", classify(dlist, "Yes", row), "| true", row["class"])
print(f"Decision list: train {acc_of(lambda r: classify(dlist, 'Yes', r), data):.3f}, test {acc_of(lambda r: classify(dlist, 'Yes', r), test):.3f}")
swapped = [dlist[1], dlist[0], dlist[2]]
print(f"Rules 1 and 2 swapped: train {acc_of(lambda r: classify(swapped, 'Yes', r), data):.3f}")

rule_set = [
    {"if": {"Outlook": "Overcast"}, "then": "Yes"},
    {"if": {"Humidity": "Normal"}, "then": "Yes"},
    {"if": {"Outlook": "Sunny", "Humidity": "High"}, "then": "No"},
    {"if": {"Wind": "Strong"}, "then": "No"},
]
for rule in rule_set:
    p, n = stats(rule, data)
    rule["score"] = round(laplace(p, n), 3)
print("Laplace scores:", [r["score"] for r in rule_set])
for i in [3, 5, 6]:
    row = data[i]
    firing = [rule_set.index(r) + 1 for r in rule_set if covers(r, row)]
    print(f"D{i + 1}: rules firing {firing} -> {resolve(rule_set, 'Yes', row)} | true {row['class']}")
print(f"Rule set: train {acc_of(lambda r: resolve(rule_set, 'Yes', r), data):.3f}, test {acc_of(lambda r: resolve(rule_set, 'Yes', r), test):.3f}")`,
    vars: [['dlist', 'the decision list (order matters)', 'written in the code', 'r₁, r₂, r₃ + default Yes'], ['classify(dlist, "Yes", row)', 'answer of the list for one row', 'the first rule whose covers is True, else "Yes"', 'ŷ = c of the first firing rule'], ['swapped', 'the same 3 rules with rules 1 and 2 exchanged', '<code>[dlist[1], dlist[0], dlist[2]]</code>', 'order changed'], ['rule["score"]', 'the Laplace estimate of each rule of the set', 'stats on the training data, then laplace(p, n)', '0.833, 0.778, 0.8, 0.5'], ['firing', 'the rules that cover the row', '<code>[r for r in rule_set if covers(r, row)]</code>', 'D6: rules 2 and 4'], ['acc_of(...)', 'share of rows predicted correctly', 'right / len(rows)', 'train and test accuracy']],
    vars_tg: [['decision list (order mukkiyam)', 'code-la ezhudhirukku'], ['oru row-ku list-oda answer', 'covers True aagura first rule, illaatti "Yes"'], ['adhe 3 rules, rules 1, 2 maathi', '<code>[dlist[1], dlist[0], dlist[2]]</code>'], ['set-la ovvoru rule-oda Laplace estimate', 'training data-la stats, appuram laplace(p, n)'], ['row-a cover pannura rules', '<code>[r for r in rule_set if covers(r, row)]</code>'], ['correct-aa predict aana rows share', 'right / len(rows)']],
    help: { problem: 'Compare a 3-rule decision list and a 4-rule unordered set (resolved by Laplace) on the 14 training days and 5 test days.',
      formulas: [[R`\text{acc} = \frac{\#\text{right}}{\#\text{rows}}`, L2s('the same measure for both classifiers', 'rendu classifiers-kkum ore measure')]],
      steps: [['Decision list on the test days: T1 No, T2 Yes (default), T3 Yes, T4 No, T5 No: all right.', R`\text{train } \tfrac{12}{14} = 0.857,\ \text{test } \tfrac55 = 1.000`], ['Swapping rules 1 and 2 sends D3 and D12 (Overcast and High) to No.', R`\tfrac{10}{14} = 0.714`], ['Laplace of the 4 set rules.', R`0.833,\ 0.778,\ 0.800,\ 0.500`], ['D4: no rule fires → Yes. D6: rules 2, 4 → Yes (wrong). D7: rules 1, 2, 4 → Yes.', R`\text{gap},\ \text{conflict},\ \text{conflict}`], ['Rule set accuracies.', R`\text{train } \tfrac{13}{14} = 0.929,\ \text{test } \tfrac35 = 0.600`]],
      answer: 'Decision list: train 0.857, test 1.000 (swapped: train 0.714). Rule set by Laplace: train 0.929, test 0.600.',
      tg: { problem: '3-rule decision list-ayum Laplace-aal resolve aagura 4-rule unordered set-ayum 14 training days, 5 test days-la compare pannunga.',
        steps: ['Test days-la decision list: T1 No, T2 Yes (default), T3 Yes, T4 No, T5 No: ellam correct.', 'Rules 1, 2 maathuna D3, D12 (Overcast-um High-um) No-ku pogum.', '4 set rules-oda Laplace.', 'D4: rule illa → Yes. D6: rules 2, 4 → Yes (thappu). D7: rules 1, 2, 4 → Yes.', 'Rule set accuracies.'],
        answer: 'Decision list: train 0.857, test 1.000 (swap: train 0.714). Laplace rule set: train 0.929, test 0.600.' } } },

  { t: 'Rules from a tree: a hand-written tree and scikit-learn', kind: 'Library: pandas, scikit-learn',
    say: 'Part 1: the ID3 tree of Topic 13 as a nested dictionary; the recursive <code>tree_to_rules</code> turns every root-to-leaf path into a rule, and <code>stats</code> checks each rule. Part 2: scikit-learn builds an entropy tree for the loan register (attributes turned into 0/1 columns with <code>get_dummies</code>); <code>export_text</code> prints it and a small recursive function reads the rules straight out of <code>clf.tree_</code>. The first run loads the libraries (a few seconds).',
    say_tg: 'Part 1: Topic 13 ID3 tree nested dictionary-aa; recursive <code>tree_to_rules</code> ovvoru root-to-leaf path-ayum rule-aa maathum, <code>stats</code> ovvoru rule-ayum check pannum. Part 2: scikit-learn loan register-ku entropy tree kattum (<code>get_dummies</code>-aal attributes 0/1 columns-aa); <code>export_text</code> adha print pannum, oru chinna recursive function <code>clf.tree_</code>-la irundhu nera rules-a padikkum. First run-la libraries load aaga konjam seconds aagum.',
    code: `import pandas as pd
from sklearn.tree import DecisionTreeClassifier, export_text

${PY_DATA}

${PY_COVERS}

${PY_STATS}

${PY_SHOW}

${PY_T2R}

${PY_TREE}

print("Part 1: rules from the hand-written ID3 tree")
for rule in tree_to_rules(TREE):
    p, n = stats(rule, data)
    print(" ", show(rule), f"(p = {p}, n = {n})")

loan = pd.DataFrame({
    "Income":   ["High", "High", "High", "High", "Medium", "Medium",
                 "Medium", "Medium", "Low", "Low", "Low", "Low"],
    "Credit":   ["Good", "Good", "Bad", "Bad", "Good", "Good",
                 "Bad", "Bad", "Good", "Good", "Bad", "Bad"],
    "Property": ["Yes", "No", "Yes", "No", "Yes", "No",
                 "Yes", "No", "Yes", "No", "Yes", "No"],
    "Approve":  ["Yes", "Yes", "Yes", "No", "Yes", "Yes",
                 "No", "No", "Yes", "No", "No", "No"],
})
X = pd.get_dummies(loan.drop(columns="Approve")).astype(int)
y = loan["Approve"]
clf = DecisionTreeClassifier(criterion="entropy", random_state=0).fit(X, y)
print("Part 2: scikit-learn tree for the loan register")
print(export_text(clf, feature_names=list(X.columns)))

t = clf.tree_
cols = list(X.columns)

def sk_rules(node, conds):
    if t.children_left[node] == -1:                  # a leaf
        label = clf.classes_[t.value[node][0].argmax()]
        return [(conds, label, int(t.n_node_samples[node]))]
    col = cols[t.feature[node]]
    return (sk_rules(t.children_left[node], conds + [col + " = 0"]) +
            sk_rules(t.children_right[node], conds + [col + " = 1"]))

for conds, label, size in sk_rules(0, []):
    print("IF", " AND ".join(conds), "THEN", label, f"(covers {size})")
print("Training accuracy:", clf.score(X, y))`,
    vars: [['TREE', 'the Topic 13 tree as a nested dictionary', 'written in the code', 'Outlook → Humidity / Wind'], ['conds', 'the conditions collected on the way down', 'a new copy with one more condition per edge', 'the path so far'], ['tree_to_rules(TREE)', 'the 5 rules, one per leaf', 'recursion: a leaf returns one rule, a node joins its branches', '5 rules, 9 conditions'], ['X', 'loan attributes as 0/1 columns', '<code>pd.get_dummies(...)</code>', 'Credit_Good, Income_High, …'], ['clf', 'the scikit-learn entropy tree', '<code>DecisionTreeClassifier(criterion="entropy").fit(X, y)</code>', 'binary splits'], ['sk_rules(0, [])', 'rules read from the fitted tree', 'left child = "column = 0", right child = "column = 1"', '6 rules']],
    vars_tg: [['Topic 13 tree nested dictionary-aa', 'code-la ezhudhirukku'], ['keezha varum bodhu serkkura conditions', 'ovvoru edge-kkum innum oru condition-oda pudhu copy'], ['5 rules, ovvoru leaf-kkum onnu', 'recursion: leaf oru rule return, node branches-a join pannum'], ['loan attributes 0/1 columns-aa', '<code>pd.get_dummies(...)</code>'], ['scikit-learn entropy tree', '<code>DecisionTreeClassifier(criterion="entropy").fit(X, y)</code>'], ['fit aana tree-la irundhu padicha rules', 'left child = "column = 0", right child = "column = 1"']],
    help: { problem: 'Convert the Topic 13 tree into rules and check each one; then read the rules of a scikit-learn tree for the loan register.',
      formulas: [[R`\#\text{rules} = \#\text{leaves}`, L2s('one rule per root-to-leaf path', 'ovvoru root-to-leaf path-kkum oru rule')]],
      steps: [['Hand tree: 5 leaves → 5 rules, each with n = 0 on the training days.', R`(3,0),\ (2,0),\ (4,0),\ (3,0),\ (2,0)`], ['scikit-learn asks only yes/no questions on 0/1 columns; its root is Credit_Good.', R`\text{Credit\_Good} \le 0.5`], ['Its tree has 6 leaves, so 6 rules; leaf sizes 4, 1, 1, 4, 1, 1.', R`4 + 1 + 1 + 4 + 1 + 1 = 12`], ['A rule "Credit_Good = 0" means Credit = Bad.', R`\text{one-hot: } 0 \Rightarrow \text{not this value}`], ['The tree fits all 12 applications.', R`\text{training accuracy} = 1.0`]],
      answer: 'Hand tree → 5 rules, all correct on training. scikit-learn loan tree → 6 rules (e.g. IF Credit_Good = 1 AND Income_Low = 0 THEN Yes, covers 4), training accuracy 1.0.',
      tg: { problem: 'Topic 13 tree-a rules-aa maathi ovvonnaiyum check pannunga; appuram loan register-ku scikit-learn tree-oda rules-a padinga.',
        steps: ['Hand tree: 5 leaves → 5 rules, training days-la ovvonnukkum n = 0.', 'scikit-learn 0/1 columns-la yes/no questions mattum kekkum; adhoda root Credit_Good.', 'Adhoda tree-la 6 leaves, so 6 rules; leaf sizes 4, 1, 1, 4, 1, 1.', '"Credit_Good = 0" rule-na Credit = Bad.', 'Tree 12 applications-kkum fit aagudhu.'],
        answer: 'Hand tree → 5 rules, training-la ellam correct. scikit-learn loan tree → 6 rules (e.g. IF Credit_Good = 1 AND Income_Low = 0 THEN Yes, 4 cover), training accuracy 1.0.' } } },

  { t: 'Real world: explain a loan decision with rules', kind: 'Data typed by the user',
    say: 'The bank officer types the old applications (Income, Credit, Property, decision) and one new applicant. The program measures the bank\'s three rules on the register (p, n, accuracy, Laplace), checks the decision list on all old applications, and then decides the new applicant <b>and says which rule decided</b>, the explanation a customer can be given. Change the Input box and run again.',
    say_tg: 'Bank officer pazhaya applications (Income, Credit, Property, decision)-um oru pudhu applicant-um type pannuvaaru. Program bank-oda moonu rules-a register-la measure pannum (p, n, accuracy, Laplace), ella pazhaya applications-layum decision list-a check pannum, appuram pudhu applicant-a decide panni <b>endha rule decide pannuchu nu sollum</b>, customer-ku kudukkura explanation. Input box-a maathi thirumba run pannunga.',
    table: LOAN_TABLE,
    input: '12\nHigh Good Yes Yes\nHigh Good No Yes\nHigh Bad Yes Yes\nHigh Bad No No\nMedium Good Yes Yes\nMedium Good No Yes\nMedium Bad Yes No\nMedium Bad No No\nLow Good Yes Yes\nLow Good No No\nLow Bad Yes No\nLow Bad No No\nLow Good Yes',
    code: `${PY_COVERS}

${PY_STATS}

def laplace(p, n, k=2):
    return (p + 1) / (p + n + k)

${PY_SHOW}

names = ["Income", "Credit", "Property", "class"]
count = int(input("Number of old applications: "))
loan = []
for i in range(count):
    loan.append(dict(zip(names, input().split())))
new = dict(zip(names[:3], input("New applicant: ").split()))

bank_rules = [
    {"if": {"Credit": "Good", "Property": "Yes"}, "then": "Yes"},
    {"if": {"Credit": "Bad"}, "then": "No"},
    {"if": {"Income": "Low"}, "then": "No"},
]
default = "Yes"
print()
for i, rule in enumerate(bank_rules):
    p, n = stats(rule, loan)
    acc = p / (p + n) if p + n else 0
    print(f"Rule {i + 1}: {show(rule)}  p = {p}, n = {n}, accuracy = {acc:.3f}, Laplace = {laplace(p, n):.3f}")

def decide(row):
    for i, rule in enumerate(bank_rules):
        if covers(rule, row):
            return rule["then"], "rule " + str(i + 1)
    return default, "default"

right = sum(1 for row in loan if decide(row)[0] == row["class"])
print(f"Decision list on the register: {right} / {count} = {right / count:.3f}")
answer, why = decide(new)
print("New applicant", new, "->", answer, "because of", why)`,
    vars: [['count', 'how many old applications', 'the first input line', '12'], ['loan', 'the register: a list of dictionaries', 'one input line per application, split at spaces', '12 rows, [6 Yes, 6 No]'], ['new', 'the applicant to decide (no class)', 'the last input line', 'Low, Good, Yes'], ['bank_rules', 'the decision list of the bank', 'written in the code', 'r₁, r₂, r₃ + default Yes'], ['decide(row)', 'the answer and the line that gave it', 'first rule that covers the row, else default', 'explanation'], ['right', 'old applications decided correctly', 'sum over the register', '11']],
    vars_tg: [['evlo pazhaya applications', 'first input line'], ['register: dictionaries list', 'ovvoru application-kkum oru input line, space-la split'], ['decide panna vendiya applicant (class illa)', 'kadaisi input line'], ['bank-oda decision list', 'code-la ezhudhirukku'], ['answer, adha kudutha line', 'row-a cover pannura first rule, illaatti default'], ['correct-aa decide aana pazhaya applications', 'register mela sum']],
    help: { problem: 'Measure the bank\'s 3 rules on 12 old applications, find the training accuracy of the decision list, and decide a new applicant (Low income, Good credit, has property) with a reason.',
      formulas: [[R`\text{Laplace} = \frac{p+1}{p+n+2}`, L2s('quality of each bank rule', 'ovvoru bank rule-oda quality')]],
      steps: [['Rule 1: Credit = Good ∧ Property = Yes → Yes covers A1, A5, A9.', R`p = 3,\ n = 0,\ 1.000,\ 0.800`], ['Rule 2: Credit = Bad → No covers 6, A3 is Yes.', R`p = 5,\ n = 1,\ 0.833,\ 0.750`], ['Rule 3: Income = Low → No covers A9 – A12 (measured on all 12), A9 is Yes.', R`p = 3,\ n = 1,\ 0.750,\ 0.667`], ['Decision list on the register.', R`\tfrac{11}{12} = 0.917`], ['New applicant (Low, Good, Yes): rule 1 fires first.', R`\text{Yes, because of rule 1}`]],
      answer: 'Rules: (3, 0) 0.800; (5, 1) 0.750; (3, 1) 0.667. The list is right on 11/12 = 0.917. New applicant → Yes because of rule 1 (good credit and property papers), even though rule 3 (low income) would also fire.',
      tg: { problem: '12 pazhaya applications-la bank-oda 3 rules-a measure panni, decision list training accuracy kandupidichu, oru pudhu applicant-a (Low income, Good credit, property irukku) reason-oda decide pannunga.',
        steps: ['Rule 1: Credit = Good ∧ Property = Yes → Yes A1, A5, A9-a cover pannum.', 'Rule 2: Credit = Bad → No 6 cover, A3 Yes.', 'Rule 3: Income = Low → No A9 – A12-a cover pannum (ella 12-layum measure), A9 Yes.', 'Register-la decision list.', 'Pudhu applicant (Low, Good, Yes): rule 1 modhalla fire aagum.'],
        answer: 'Rules: (3, 0) 0.800; (5, 1) 0.750; (3, 1) 0.667. List 11/12 = 0.917 correct. Pudhu applicant → Yes, rule 1-aala (good credit, property papers), rule 3 (low income)-um fire aagum-naalum.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `rule = {"if": {"Outlook": "Sunny", "Wind": "Weak"}, "then": "No"}
row = {"Outlook": "Sunny", "Temp": "Hot", "Humidity": "High", "Wind": "Strong"}
print(all(row[a] == v for a, v in rule["if"].items()))`, opts: ['True', 'False', 'No'], ans: 'False',
    why: 'Outlook = Sunny is true, but Wind is Strong, not Weak. A rule covers a row only if ALL conditions hold, so all(...) is False.',
    why_tg: 'Outlook = Sunny true, aana Wind Strong, Weak illa. Ella conditions-um true-na mattum rule cover pannum, so all(...) False.' },
  { lv: 'b', code: `p, n = 4, 0
print(round((p + 1) / (p + n + 2), 3))`, opts: ['1.0', '0.833', '0.667'], ans: '0.833',
    why: 'Laplace with k = 2: (4 + 1) / (4 + 0 + 2) = 5/6 = 0.833. The accuracy would be 1.0.',
    why_tg: 'k = 2 Laplace: (4 + 1) / (4 + 0 + 2) = 5/6 = 0.833. Accuracy 1.0 aagum.' },
  { lv: 'b', code: `dlist = [({"Humidity": "High"}, "No"), ({"Outlook": "Overcast"}, "Yes")]
row = {"Outlook": "Overcast", "Humidity": "High"}
for cond, label in dlist:
    if all(row[a] == v for a, v in cond.items()):
        print(label)
        break
else:
    print("default")`, opts: ['No', 'Yes', 'default'], ans: 'No',
    why: 'Both rules would fire, but in a decision list the first one wins: Humidity = High → No, then break. The else of the for loop runs only when no break happened.',
    why_tg: 'Rendu rules-um fire aagum, aana decision list-la first jeyikkum: Humidity = High → No, appuram break. Break nadakkala-na mattum for loop-oda else run aagum.' },
  { lv: 'a', code: `def paths(t, conds):
    if not isinstance(t, dict):
        return [conds + "-> " + t]
    a = list(t)[0]
    out = []
    for v, sub in t[a].items():
        out = out + paths(sub, conds + a + "=" + v + " ")
    return out

tree = {"Credit": {"Bad": "No", "Good": {"Property": {"Yes": "Yes", "No": "No"}}}}
print(paths(tree, "")[2])`, opts: ['Credit=Good Property=No -> No', 'Credit=Bad -> No', 'Property=No -> No'], ans: 'Credit=Good Property=No -> No',
    why: 'The rules come out in the order of the leaves: [0] Credit=Bad -> No, [1] Credit=Good Property=Yes -> Yes, [2] Credit=Good Property=No -> No. Every rule keeps all conditions from the root.',
    why_tg: 'Leaves order-la rules varum: [0] Credit=Bad -> No, [1] Credit=Good Property=Yes -> Yes, [2] Credit=Good Property=No -> No. Ovvoru rule-um root-la irundhu ella conditions-ayum vechukkum.' },
  { lv: 'a', code: `data = [("Good", "Yes"), ("Good", "No"), ("Bad", "No"), ("Good", "Yes")]
p = n = 0
for credit, label in data:
    if credit == "Good":
        if label == "Yes":
            p += 1
        else:
            n += 1
print(p, n, round(p / (p + n), 2))`, opts: ['2 1 0.67', '3 1 0.75', '2 2 0.5'], ans: '2 1 0.67',
    why: 'The rule Credit = Good → Yes covers rows 1, 2 and 4 (row 3 is Bad, so it is skipped). Two are Yes (p = 2), one is No (n = 1). Accuracy = 2/3 = 0.67.',
    why_tg: 'Credit = Good → Yes rule rows 1, 2, 4-a cover pannum (row 3 Bad, skip). Rendu Yes (p = 2), onnu No (n = 1). Accuracy = 2/3 = 0.67.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'On Play Tennis, the rule IF Humidity = Normal THEN Yes covers 7 days: 6 Yes and 1 No. What is its <b>accuracy</b>?', ans: 0.857, tol: 0.002, unit: '', hint: 'accuracy = p ÷ (p + n), with p = 6 and n = 1.',
    trap: v => Math.abs(v - 0.5) < 0.002 ? 'That is the coverage (7 of 14). Accuracy divides by the covered days only.' : Math.abs(v - 6 / 14) < 0.003 ? 'Divide by the 7 covered days, not by all 14.' : '',
    steps: [['Covered days and classes.', R`p = 6,\ n = 1`], ['Accuracy.', R`\tfrac{6}{6 + 1} = \tfrac67 = 0.857`]], answer: '0.857',
    tg: { q: 'Play Tennis-la IF Humidity = Normal THEN Yes rule 7 days cover pannum: 6 Yes, 1 No. Adhoda <b>accuracy</b> enna?', hint: 'accuracy = p ÷ (p + n), p = 6, n = 1.', steps: ['Covered days, classes.', 'Accuracy.'], answer: '0.857', trap: 'Adhu coverage (14-la 7). Accuracy covered days-aal mattum dhaan divide pannum.' } },
  { lv: 'b', q: 'The rule IF Outlook = Sunny THEN No covers 5 days, 3 of them No. Find its <b>Laplace estimate</b> (k = 2).', ans: 0.5714, tol: 0.002, unit: '', hint: '(p + 1) ÷ (p + n + k) with p = 3, n = 2, k = 2.',
    trap: v => Math.abs(v - 0.6) < 0.002 ? 'That is the plain accuracy 3/5. Laplace adds 1 on top and k = 2 at the bottom.' : '',
    steps: [['Counts.', R`p = 3,\ n = 2,\ k = 2`], ['Laplace.', R`\tfrac{3 + 1}{3 + 2 + 2} = \tfrac47 = 0.5714`]], answer: '4/7 = 0.571',
    tg: { q: 'IF Outlook = Sunny THEN No rule 5 days cover pannum, adhula 3 No. Adhoda <b>Laplace estimate</b> (k = 2) kandupidinga.', hint: '(p + 1) ÷ (p + n + k), p = 3, n = 2, k = 2.', steps: ['Counts.', 'Laplace.'], answer: '4/7 = 0.571', trap: 'Adhu plain accuracy 3/5. Laplace mela 1, keezha k = 2 add pannum.' } },
  { lv: 'a', q: `IF Outlook = Overcast THEN Yes has p = 4, n = 0. In the data 9 of 14 days are Yes. Find its <b>m-estimate</b> with m = 2 (${T(R`P_0 = 9/14`)}).`, ans: 0.881, tol: 0.002, unit: '', hint: '(p + m·P₀) ÷ (p + n + m) = (4 + 2 × 0.6429) ÷ 6.',
    trap: v => Math.abs(v - 5 / 6) < 0.002 ? 'That is the Laplace estimate (P₀ = 1/2). Use the real prior 9/14 for Yes.' : '',
    steps: [['Prior of Yes.', R`P_0 = \tfrac{9}{14} = 0.6429`], ['Numerator.', R`4 + 2(0.6429) = 5.2857`], ['Divide.', R`\tfrac{5.2857}{4 + 0 + 2} = 0.881`]], answer: '0.881',
    tg: { q: `IF Outlook = Overcast THEN Yes-ku p = 4, n = 0. Data-la 14-la 9 days Yes. m = 2 (${T(R`P_0 = 9/14`)})-oda <b>m-estimate</b> kandupidinga.`, hint: '(p + m·P₀) ÷ (p + n + m) = (4 + 2 × 0.6429) ÷ 6.', steps: ['Yes prior.', 'Numerator.', 'Divide.'], answer: '0.881', trap: 'Adhu Laplace estimate (P₀ = 1/2). Yes-ku real prior 9/14 use pannunga.' } },
  { lv: 'a', q: 'An agriculture officer\'s rule: IF Soil = Clay AND Rainfall = High THEN Crop = Paddy. It covers 8 fields: 7 grew paddy, 1 grew groundnut. There are <b>3 crops</b> (paddy, groundnut, cotton). Find the Laplace estimate.', ans: 0.7273, tol: 0.002, unit: '', hint: 'k = number of classes = 3. (7 + 1) ÷ (8 + 3).',
    trap: v => Math.abs(v - 0.8) < 0.002 ? 'You used k = 2. With three crops, k = 3.' : Math.abs(v - 0.875) < 0.002 ? 'That is the accuracy 7/8. Laplace adds 1 and k = 3.' : '',
    steps: [['Counts.', R`p = 7,\ n = 1,\ k = 3`], ['Laplace.', R`\tfrac{7 + 1}{7 + 1 + 3} = \tfrac{8}{11} = 0.7273`]], answer: '8/11 = 0.727',
    tg: { q: 'Oru agriculture officer rule: IF Soil = Clay AND Rainfall = High THEN Crop = Paddy. Adhu 8 fields cover pannum: 7 paddy, 1 groundnut. <b>3 crops</b> irukku (paddy, groundnut, cotton). Laplace estimate kandupidinga.', hint: 'k = classes ennikkai = 3. (7 + 1) ÷ (8 + 3).', steps: ['Counts.', 'Laplace.'], answer: '8/11 = 0.727', trap: 'k = 2 use pannirukeenga. Moonu crops-na k = 3.' } },
  { lv: 'a', q: 'Decision list on Play Tennis: (1) Humidity = High → No, (2) Outlook = Overcast → Yes, (3) Wind = Strong → No, (else) Yes. What is its <b>training accuracy</b> on the 14 days (as a fraction such as 0.5)?', ans: 0.7143, tol: 0.002, unit: '', hint: 'Rule 1 now takes all 7 High days (4 No, 3 Yes, including the Overcast days D3, D12). Then Overcast takes D7, D13; Strong takes D6, D11; the default takes D5, D9, D10.',
    trap: v => Math.abs(v - 12 / 14) < 0.003 ? '12/14 is the list with Overcast first. Here Humidity = High comes first, so D3 and D12 get No.' : '',
    steps: [['Rule 1 (High → No): D1, D2, D3, D4, D8, D12, D14.', R`4 \text{ right}`], ['Rule 2 (Overcast → Yes): D7, D13.', R`2 \text{ right}`], ['Rule 3 (Strong → No): D6, D11.', R`1 \text{ right}`], ['Default Yes: D5, D9, D10.', R`3 \text{ right}`], ['Accuracy.', R`\tfrac{4 + 2 + 1 + 3}{14} = \tfrac{10}{14} = 0.714`]], answer: '10/14 = 0.714',
    tg: { q: 'Play Tennis decision list: (1) Humidity = High → No, (2) Outlook = Overcast → Yes, (3) Wind = Strong → No, (else) Yes. 14 days-la adhoda <b>training accuracy</b> enna (0.5 maadhiri fraction)?', hint: 'Rule 1 ippo ella 7 High days-ayum edukkum (4 No, 3 Yes, Overcast days D3, D12-um serthu). Appuram Overcast D7, D13; Strong D6, D11; default D5, D9, D10.', steps: ['Rule 1 (High → No): D1, D2, D3, D4, D8, D12, D14.', 'Rule 2 (Overcast → Yes): D7, D13.', 'Rule 3 (Strong → No): D6, D11.', 'Default Yes: D5, D9, D10.', 'Accuracy.'], answer: '10/14 = 0.714', trap: '12/14 Overcast modhalla irukura list-oda accuracy. Inga Humidity = High modhalla, so D3, D12-ku No.' } },
  { lv: 'a', q: 'A loan tree: root Credit; Credit = Good → leaf Yes; Credit = Bad → node Income with leaves High → Yes, Medium → No, Low → No. Converting it to rules, how many <b>conditions</b> (literals) are there in all the rules together?', ans: 7, tol: 0, unit: 'conditions', hint: '4 leaves → 4 rules. The Good rule has 1 condition; each of the 3 Bad rules has 2.',
    trap: v => v === 4 ? '4 is the number of rules. Count the conditions inside them.' : v === 5 ? 'Each rule under Credit = Bad keeps the Credit condition as well: 2 conditions each.' : '',
    steps: [['Rules: Good → Yes; Bad ∧ High → Yes; Bad ∧ Medium → No; Bad ∧ Low → No.', R`4 \text{ rules}`], ['Conditions per rule.', R`1 + 2 + 2 + 2`], ['Total.', R`7`]], answer: '7 conditions',
    tg: { q: 'Oru loan tree: root Credit; Credit = Good → leaf Yes; Credit = Bad → Income node, leaves High → Yes, Medium → No, Low → No. Rules-aa maathuna ella rules-layum serthu evlo <b>conditions</b> (literals)?', hint: '4 leaves → 4 rules. Good rule-ku 1 condition; 3 Bad rules-ku ovvonnukkum 2.', steps: ['Rules: Good → Yes; Bad ∧ High → Yes; Bad ∧ Medium → No; Bad ∧ Low → No.', 'Ovvoru rule-kkum conditions.', 'Mottham.'], answer: '7 conditions', trap: '4 = rules ennikkai. Avangalukkulla irukura conditions-a ennunga.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'All the numbers of one loan rule', q: 'Loan register (N = 12). Rule: IF Credit = Good THEN Yes. It covers A1, A2, A5, A6, A9, A10; only A10 was rejected. Fill in each box.',
    steps: [{ l: 'Covered applications:', pre: R`p + n =`, ans: 6, tol: 0, hint: 'Count A1, A2, A5, A6, A9, A10.' },
      { l: 'Coverage:', pre: R`\tfrac{6}{12} =`, ans: 0.5, hint: 'covered ÷ N.' },
      { l: 'Accuracy:', pre: R`\tfrac{5}{6} =`, ans: 0.8333, tol: 0.002, hint: 'p = 5 approved, n = 1 (A10).' },
      { l: 'Laplace estimate (k = 2):', pre: R`\tfrac{5 + 1}{6 + 2} =`, ans: 0.75, hint: '6 ÷ 8.' }],
    answer: 'Covers 6, coverage 0.5, accuracy 0.833, Laplace 0.75.',
    tg: { t: 'Oru loan rule-oda ella numbers-um', q: 'Loan register (N = 12). Rule: IF Credit = Good THEN Yes. Adhu A1, A2, A5, A6, A9, A10-a cover pannum; A10 mattum reject. Ovvoru box-ayum fill pannunga.',
      steps: ['Cover aana applications:', 'Coverage:', 'Accuracy:', 'Laplace estimate (k = 2):'],
      hints: ['A1, A2, A5, A6, A9, A10-a ennunga.', 'covered ÷ N.', 'p = 5 approve, n = 1 (A10).', '6 ÷ 8.'], answer: '6 cover, coverage 0.5, accuracy 0.833, Laplace 0.75.' } },
  { lv: 'a', t: 'm-estimate of a No rule', q: 'Play Tennis: IF Outlook = Sunny AND Humidity = High THEN No covers D1, D2, D8 (all No). 5 of the 14 days are No. Find the m-estimate with m = 2.',
    steps: [{ l: 'Prior of the class No:', pre: R`P_0 = \tfrac{5}{14} =`, ans: 0.3571, tol: 0.002, hint: '5 ÷ 14.' },
      { l: 'Numerator p + m·P₀:', pre: R`3 + 2(0.3571) =`, ans: 3.7143, tol: 0.003, hint: '3 + 0.7143.' },
      { l: 'Denominator p + n + m:', pre: R`3 + 0 + 2 =`, ans: 5, tol: 0, hint: 'Add.' },
      { l: 'm-estimate:', pre: R`\tfrac{3.7143}{5} =`, ans: 0.7429, tol: 0.002, hint: 'Divide.' }],
    answer: 'm-estimate = 0.743 (Laplace would give 4/5 = 0.8; the m-estimate is lower because No is the rarer class).',
    tg: { t: 'Oru No rule-oda m-estimate', q: 'Play Tennis: IF Outlook = Sunny AND Humidity = High THEN No D1, D2, D8-a cover pannum (ellam No). 14 days-la 5 No. m = 2-oda m-estimate kandupidinga.',
      steps: ['No class prior:', 'Numerator p + m·P₀:', 'Denominator p + n + m:', 'm-estimate:'],
      hints: ['5 ÷ 14.', '3 + 0.7143.', 'Add pannunga.', 'Divide pannunga.'], answer: 'm-estimate = 0.743 (Laplace 4/5 = 0.8 kudukkum; No rare class, adhanaala m-estimate kammi).' } },
  { lv: 'a', t: 'Test accuracy of a decision list', q: 'List: (1) Overcast → Yes, (2) Humidity = High → No, (3) Wind = Strong → No, (else) Yes. Test days: T1 (Sunny, Mild, High, Strong, No), T2 (Rain, Hot, Normal, Weak, Yes), T3 (Overcast, Cool, High, Strong, Yes), T4 (Sunny, Cool, Normal, Strong, No), T5 (Rain, Mild, Normal, Strong, No).',
    steps: [{ l: 'How many test days are decided by rule 3?', pre: R`\#(\text{rule } 3) =`, ans: 2, tol: 0, hint: 'Not Overcast, not High, but Strong: T4 and T5.' },
      { l: 'How many test days reach the default?', pre: R`\#(\text{default}) =`, ans: 1, tol: 0, hint: 'T2: Rain, Normal, Weak.' },
      { l: 'How many test days are classified correctly?', pre: R`\#\text{right} =`, ans: 5, tol: 0, hint: 'Check each answer against the true class.' },
      { l: 'Test accuracy:', pre: R`\tfrac{5}{5} =`, ans: 1, tol: 0.001, hint: 'right ÷ 5.' }],
    answer: 'Rule 1: T3; rule 2: T1; rule 3: T4, T5; default: T2. All 5 right: test accuracy 1.0.',
    tg: { t: 'Decision list test accuracy', q: 'List: (1) Overcast → Yes, (2) Humidity = High → No, (3) Wind = Strong → No, (else) Yes. Test days: T1 (Sunny, Mild, High, Strong, No), T2 (Rain, Hot, Normal, Weak, Yes), T3 (Overcast, Cool, High, Strong, Yes), T4 (Sunny, Cool, Normal, Strong, No), T5 (Rain, Mild, Normal, Strong, No).',
      steps: ['Rule 3 evlo test days-a decide pannum?', 'Evlo test days default-ku varum?', 'Evlo test days correct-aa classify aagum?', 'Test accuracy:'],
      hints: ['Overcast illa, High illa, aana Strong: T4, T5.', 'T2: Rain, Normal, Weak.', 'Ovvoru answer-ayum true class-oda check pannunga.', 'correct ÷ 5.'], answer: 'Rule 1: T3; rule 2: T1; rule 3: T4, T5; default: T2. 5-um correct: test accuracy 1.0.' } },
];

/* ---------- Try it yourself ---------- */
const PY_CANDS = `candidates = [
    {"if": {"Income": "Low"}, "then": "No"},
    {"if": {"Credit": "Good"}, "then": "Yes"},
    {"if": {"Credit": "Bad"}, "then": "No"},
    {"if": {"Income": "High", "Credit": "Good"}, "then": "Yes"},
    {"if": {"Credit": "Good", "Property": "Yes"}, "then": "Yes"},
]
new_apps = [dict(zip(lnames, r)) for r in [
    ["High", "Good", "No", "Yes"], ["Medium", "Bad", "Yes", "No"],
    ["Low", "Good", "No", "No"], ["Low", "Bad", "Yes", "No"],
    ["Medium", "Good", "Yes", "Yes"],
]]`;
const PROJ_TAIL = `
dlist, default = make_list(candidates, loan)
for rule in dlist:
    p, n = stats(rule, loan)
    print(f"{show(rule)}   Laplace = {laplace(p, n):.3f}")
print("ELSE", default)
print(f"Training accuracy = {accuracy_of(dlist, default, loan):.3f}")
print(f"Test accuracy = {accuracy_of(dlist, default, new_apps):.3f}")`;
const TRYIT = [
  { label: 'Basic', title: 'Does the rule cover this row?', task: 'Complete <code>covers(rule, row)</code>: return <code>True</code> only if <b>every</b> condition in <code>rule["if"]</code> matches the row, else <code>False</code>. A rule with no conditions covers every row. The checks also use other rules and rows.',
    starter: `def covers(rule, row):
    # for each (attr, val) in rule["if"].items(): if row[attr] != val -> return False
    # after the loop -> return True
    return None

r1 = {"if": {"Outlook": "Sunny", "Humidity": "High"}, "then": "No"}
d1 = {"Outlook": "Sunny", "Temp": "Hot", "Humidity": "High", "Wind": "Weak"}
d9 = {"Outlook": "Sunny", "Temp": "Cool", "Humidity": "Normal", "Wind": "Weak"}
print(covers(r1, d1), covers(r1, d9))`, input: '',
    tests: [['covers(r1, d1) is True', "covers(r1, d1) is True"], ['covers(r1, d9) is False (Humidity differs)', "covers(r1, d9) is False"], ['the empty rule covers every row', "covers({'if': {}, 'then': 'Yes'}, {'A': 'x'}) is True"], ['works for other data: Credit = Bad does not cover a Good row', "covers({'if': {'Credit': 'Bad'}, 'then': 'No'}, {'Credit': 'Good', 'Income': 'Low'}) is False"], ['prints True False', /True\s+False/]],
    hint: 'Loop over rule["if"].items(); return False at the first mismatch; return True after the loop (so an empty rule gives True).',
    sol: `def covers(rule, row):
    for attr, val in rule["if"].items():
        if row[attr] != val:
            return False
    return True

r1 = {"if": {"Outlook": "Sunny", "Humidity": "High"}, "then": "No"}
d1 = {"Outlook": "Sunny", "Temp": "Hot", "Humidity": "High", "Wind": "Weak"}
d9 = {"Outlook": "Sunny", "Temp": "Cool", "Humidity": "Normal", "Wind": "Weak"}
print(covers(r1, d1), covers(r1, d9))`,
    tg: { task: '<code>covers(rule, row)</code>-a complete pannunga: <code>rule["if"]</code>-la irukura <b>ovvoru</b> condition-um row-oda match aanaa mattum <code>True</code>, illaatti <code>False</code>. Condition illaadha rule ella row-ayum cover pannum. Checks vera rules, rows-um use pannum.', plan: 'rule["if"].items() mela loop → row[attr] != val-na udane return False → loop mudinjadhum return True.', hint: 'rule["if"].items() mela loop pannunga; first mismatch-la return False; loop-ku appuram return True (appo empty rule True kudukkum).' } },

  { label: 'Basic', title: 'Count p and n for a rule', task: 'Complete <code>stats(rule, data)</code>: among the rows the rule covers, count <code>p</code> (class equals <code>rule["then"]</code>) and <code>n</code> (any other class) and return <code>(p, n)</code>. <code>covers</code> and the loan register are given.',
    starter: `${PY_COVERS}

${PY_LOAN}

def stats(rule, data):
    # p = covered rows with row["class"] == rule["then"], n = other covered rows
    return 0, 0

good = {"if": {"Credit": "Good"}, "then": "Yes"}
p, n = stats(good, loan)
print(f"p = {p}, n = {n}")`, input: '',
    tests: [['stats(Credit = Good → Yes) = (5, 1)', "stats({'if': {'Credit': 'Good'}, 'then': 'Yes'}, loan) == (5, 1)"], ['stats(Income = Low → No) = (3, 1)', "stats({'if': {'Income': 'Low'}, 'then': 'No'}, loan) == (3, 1)"], ['stats(Credit = Good ∧ Property = Yes → Yes) = (3, 0)', "stats({'if': {'Credit': 'Good', 'Property': 'Yes'}, 'then': 'Yes'}, loan) == (3, 0)"], ['works on other data', "stats({'if': {'x': 1}, 'then': 'a'}, [{'x': 1, 'class': 'a'}, {'x': 1, 'class': 'b'}, {'x': 2, 'class': 'a'}]) == (1, 1)"], ['prints p = 5, n = 1', /p\s*=\s*5,\s*n\s*=\s*1/]],
    hint: 'p = n = 0; for row in data: if covers(rule, row): if row["class"] == rule["then"]: p += 1 else: n += 1; return p, n.',
    sol: `${PY_COVERS}

${PY_LOAN}

def stats(rule, data):
    p = n = 0
    for row in data:
        if covers(rule, row):
            if row["class"] == rule["then"]:
                p = p + 1
            else:
                n = n + 1
    return p, n

good = {"if": {"Credit": "Good"}, "then": "Yes"}
p, n = stats(good, loan)
print(f"p = {p}, n = {n}")`,
    tg: { task: '<code>stats(rule, data)</code>-a complete pannunga: rule cover pannura rows-la <code>p</code> (class = <code>rule["then"]</code>), <code>n</code> (vera class) enni <code>(p, n)</code> return pannunga. <code>covers</code>-um loan register-um kuduthirukku.', plan: 'p = n = 0 → data mela loop → covers True-na class check → p illa n +1 → return p, n.', hint: 'p = n = 0; for row in data: if covers(rule, row): if row["class"] == rule["then"]: p += 1 else: n += 1; return p, n.' } },

  { label: 'Basic', title: 'Accuracy, Laplace and m-estimate', task: 'Write <code>accuracy(p, n)</code> (0 when the rule covers nothing), <code>laplace(p, n, k=2)</code> and <code>m_estimate(p, n, m, prior)</code>. The checks use many numbers, including 3 classes.',
    starter: `def accuracy(p, n):
    return 0

def laplace(p, n, k=2):
    return 0

def m_estimate(p, n, m, prior):
    return 0

print(f"accuracy = {accuracy(4, 0):.3f}, Laplace = {laplace(4, 0):.3f}")`, input: '',
    tests: [['accuracy(6, 1) = 6/7 and accuracy(0, 0) = 0', "abs(accuracy(6, 1) - 6 / 7) < 1e-9 and accuracy(0, 0) == 0"], ['laplace(4, 0) = 5/6', "abs(laplace(4, 0) - 5 / 6) < 1e-9"], ['laplace(7, 1, 3) = 8/11 (three classes)', "abs(laplace(7, 1, 3) - 8 / 11) < 1e-9"], ['m_estimate(4, 0, 2, 9/14) ≈ 0.881', "abs(m_estimate(4, 0, 2, 9 / 14) - 0.880952) < 1e-5"], ['m = k and prior = 1/k gives Laplace', "abs(m_estimate(3, 0, 2, 0.5) - 0.8) < 1e-9 and abs(laplace(3, 0) - 0.8) < 1e-9"], ['prints Laplace = 0.833', /Laplace\s*=\s*0\.833/]],
    hint: 'accuracy: p / (p + n) if p + n > 0 else 0. laplace: (p + 1) / (p + n + k). m_estimate: (p + m * prior) / (p + n + m).',
    sol: `def accuracy(p, n):
    return p / (p + n) if p + n > 0 else 0

def laplace(p, n, k=2):
    return (p + 1) / (p + n + k)

def m_estimate(p, n, m, prior):
    return (p + m * prior) / (p + n + m)

print(f"accuracy = {accuracy(4, 0):.3f}, Laplace = {laplace(4, 0):.3f}")`,
    tg: { task: '<code>accuracy(p, n)</code> (rule edhuvum cover pannala-na 0), <code>laplace(p, n, k=2)</code>, <code>m_estimate(p, n, m, prior)</code> ezhudhunga. Checks pala numbers use pannum, 3 classes-um.', plan: 'Moonu formulas-ayum appadiye one-line return-aa ezhudhunga; accuracy-la p + n = 0 case-a guard pannunga.', hint: 'accuracy: p / (p + n) if p + n > 0 else 0. laplace: (p + 1) / (p + n + k). m_estimate: (p + m * prior) / (p + n + m).' } },

  { label: 'Challenge', title: 'Run a decision list', task: 'Complete <code>classify(dlist, default, row)</code>: go through the rules <b>in order</b>, return the class of the <b>first</b> rule that covers the row; if none does, return <code>default</code>. Then the program counts how many of the 14 days the list gets right.',
    starter: `${PY_DATA}

${PY_COVERS}

def classify(dlist, default, row):
    # loop over dlist in order; first covering rule -> return its "then"
    # nothing covers -> return default
    return None

dlist = [
    {"if": {"Outlook": "Overcast"}, "then": "Yes"},
    {"if": {"Humidity": "High"}, "then": "No"},
    {"if": {"Wind": "Strong"}, "then": "No"},
]
right = sum(1 for row in data if classify(dlist, "Yes", row) == row["class"])
print("right =", right)`, input: '',
    tests: [['D3 (Overcast, High) → Yes: the first rule wins', "classify(dlist, 'Yes', data[2]) == 'Yes'"], ['D1 → No (rule 2)', "classify(dlist, 'Yes', data[0]) == 'No'"], ['D5 → the default', "classify(dlist, 'Yes', data[4]) == 'Yes' and classify(dlist, 'No', data[4]) == 'No'"], ['order matters: with High first, D3 → No', "classify([dlist[1], dlist[0]], 'Yes', data[2]) == 'No'"], ['prints right = 12', /right\s*=\s*12\b/]],
    hint: 'for rule in dlist: if covers(rule, row): return rule["then"]. After the loop: return default.',
    sol: `${PY_DATA}

${PY_COVERS}

def classify(dlist, default, row):
    for rule in dlist:
        if covers(rule, row):
            return rule["then"]
    return default

dlist = [
    {"if": {"Outlook": "Overcast"}, "then": "Yes"},
    {"if": {"Humidity": "High"}, "then": "No"},
    {"if": {"Wind": "Strong"}, "then": "No"},
]
right = sum(1 for row in data if classify(dlist, "Yes", row) == row["class"])
print("right =", right)`,
    tg: { task: '<code>classify(dlist, default, row)</code>-a complete pannunga: rules-a <b>order-la</b> paarunga, row-a cover pannura <b>first</b> rule-oda class-a return pannunga; edhuvum cover pannala-na <code>default</code>. Appuram program 14 days-la list evlo correct nu ennum.', plan: 'dlist mela for loop → covers True-na udane return rule["then"] → loop mudinjaa return default.', hint: 'for rule in dlist: if covers(rule, row): return rule["then"]. Loop-ku appuram: return default.' } },

  { label: 'Challenge', title: 'Turn a decision tree into rules', task: 'Complete the recursive <code>tree_to_rules(tree, conds=None)</code>. A leaf (a string) gives one rule <code>{"if": conds, "then": leaf}</code>. A node <code>{attr: {value: subtree}}</code> adds <code>attr = value</code> to a <b>copy</b> of conds for each branch and joins the rules of all branches. The program prints the 5 rules of the Play Tennis tree.',
    starter: `${PY_SHOW}

${PY_TREE}

def tree_to_rules(tree, conds=None):
    if conds is None:
        conds = {}
    # leaf (not a dict): return [{"if": conds, "then": tree}]
    # node: for each value, sub: copy conds, add attr = value, recurse, join lists
    return []

for rule in tree_to_rules(TREE):
    print(show(rule))`, input: '',
    tests: [['5 rules from the Play Tennis tree', "len(tree_to_rules(TREE)) == 5"], ['the first rule is Sunny ∧ High → No', "tree_to_rules(TREE)[0] == {'if': {'Outlook': 'Sunny', 'Humidity': 'High'}, 'then': 'No'}"], ['a single leaf is one rule with no conditions', "tree_to_rules('Yes') == [{'if': {}, 'then': 'Yes'}]"], ['works on another tree (copies conds for each branch)', "tree_to_rules({'Credit': {'Bad': 'No', 'Good': {'Property': {'Yes': 'Yes', 'No': 'No'}}}}) == [{'if': {'Credit': 'Bad'}, 'then': 'No'}, {'if': {'Credit': 'Good', 'Property': 'Yes'}, 'then': 'Yes'}, {'if': {'Credit': 'Good', 'Property': 'No'}, 'then': 'No'}]"], ['prints IF Outlook = Rain AND Wind = Strong THEN No', /IF Outlook = Rain AND Wind = Strong THEN No/]],
    hint: 'if not isinstance(tree, dict): return [{"if": conds, "then": tree}]. attr = list(tree)[0]; for value, sub in tree[attr].items(): new = dict(conds); new[attr] = value; out = out + tree_to_rules(sub, new).',
    sol: `${PY_SHOW}

${PY_TREE}

${PY_T2R}

for rule in tree_to_rules(TREE):
    print(show(rule))`,
    tg: { task: 'Recursive <code>tree_to_rules(tree, conds=None)</code>-a complete pannunga. Leaf (string) oru rule <code>{"if": conds, "then": leaf}</code> kudukkum. Node <code>{attr: {value: subtree}}</code> ovvoru branch-kkum conds-oda <b>copy</b>-la <code>attr = value</code> add panni, ella branches rules-ayum join pannum. Program Play Tennis tree-oda 5 rules print pannum.', plan: 'Leaf check → oru rule list return. Node: attr = list(tree)[0]; ovvoru value, sub-kkum dict(conds) copy, condition add, recurse, out-la serthu return.', hint: 'if not isinstance(tree, dict): return [{"if": conds, "then": tree}]. attr = list(tree)[0]; for value, sub in tree[attr].items(): new = dict(conds); new[attr] = value; out = out + tree_to_rules(sub, new).' } },

  { label: 'Real-world', title: 'The bank\'s unordered rules: resolve the conflict', story: 'The bank has three rules written by different officers, in no order: <b>Credit = Good → Yes</b>, <b>Income = Low → No</b>, <b>Property = No → No</b>. For one applicant several of them can fire and disagree.',
    task: 'Complete <code>resolve(rule_set, data, default, row)</code>: find the rules that cover the row; if none, return <code>default</code>; otherwise return the class of the firing rule with the <b>highest Laplace estimate</b> measured on <code>data</code>. <code>covers</code>, <code>stats</code> and <code>laplace</code> are given.',
    starter: `${PY_COVERS}

${PY_STATS}

def laplace(p, n, k=2):
    return (p + 1) / (p + n + k)

${PY_LOAN}

bank = [
    {"if": {"Credit": "Good"}, "then": "Yes"},
    {"if": {"Income": "Low"}, "then": "No"},
    {"if": {"Property": "No"}, "then": "No"},
]

def resolve(rule_set, data, default, row):
    # firing = rules that cover row; none -> default
    # else the firing rule with the largest laplace(*stats(rule, data)) decides
    return None

applicant = {"Income": "Low", "Credit": "Good", "Property": "No"}
print("Decision:", resolve(bank, loan, "No", applicant))`, input: '',
    tests: [['Low, Good, No → Yes (Credit = Good has Laplace 0.75, the best of 3 firing rules)', "resolve(bank, loan, 'No', {'Income': 'Low', 'Credit': 'Good', 'Property': 'No'}) == 'Yes'"], ['Low, Bad, No → No (Income = Low 0.667 beats Property = No 0.625)', "resolve(bank, loan, 'Yes', {'Income': 'Low', 'Credit': 'Bad', 'Property': 'No'}) == 'No'"], ['High, Bad, Yes → no rule fires → the default', "resolve(bank, loan, 'No', {'Income': 'High', 'Credit': 'Bad', 'Property': 'Yes'}) == 'No' and resolve(bank, loan, 'Yes', {'Income': 'High', 'Credit': 'Bad', 'Property': 'Yes'}) == 'Yes'"], ['Laplace is measured on the data passed in', "resolve(bank, [{'Income': 'Low', 'Credit': 'Good', 'Property': 'No', 'class': 'No'}] * 3, 'Yes', {'Income': 'Low', 'Credit': 'Good', 'Property': 'No'}) == 'No'"], ['prints Decision: Yes', /Decision:\s*Yes/]],
    hint: 'firing = [r for r in rule_set if covers(r, row)]; if not firing: return default; best = max(firing, key=lambda r: laplace(*stats(r, data))); return best["then"].',
    sol: `${PY_COVERS}

${PY_STATS}

def laplace(p, n, k=2):
    return (p + 1) / (p + n + k)

${PY_LOAN}

bank = [
    {"if": {"Credit": "Good"}, "then": "Yes"},
    {"if": {"Income": "Low"}, "then": "No"},
    {"if": {"Property": "No"}, "then": "No"},
]

def resolve(rule_set, data, default, row):
    firing = [r for r in rule_set if covers(r, row)]
    if not firing:
        return default
    best = max(firing, key=lambda r: laplace(*stats(r, data)))
    return best["then"]

applicant = {"Income": "Low", "Credit": "Good", "Property": "No"}
print("Decision:", resolve(bank, loan, "No", applicant))`,
    tg: { story: 'Bank-la vera vera officers ezhudhuna moonu rules irukku, order illa: <b>Credit = Good → Yes</b>, <b>Income = Low → No</b>, <b>Property = No → No</b>. Oru applicant-ku pala rules fire aagi vera vera answer sollalaam.', task: '<code>resolve(rule_set, data, default, row)</code>-a complete pannunga: row-a cover pannura rules-a kandupidi; edhuvum illa-na <code>default</code>; illaatti <code>data</code>-la measure panna <b>highest Laplace</b> irukura firing rule-oda class-a return pannu. <code>covers</code>, <code>stats</code>, <code>laplace</code> kuduthirukku.', plan: 'firing list → empty-na default → max(firing, key = laplace of stats on data) → adhoda "then".', hint: 'firing = [r for r in rule_set if covers(r, row)]; if not firing: return default; best = max(firing, key=lambda r: laplace(*stats(r, data))); return best["then"].' } },

  { label: 'Project', title: 'A rule-list toolkit for the bank', story: 'Put the whole topic together into one working program, like a tiny rule-learning library: <b>measure</b> candidate rules (p, n, Laplace), <b>build</b> a decision list by sorting them from best to worst with the majority class as the default, <b>use</b> it, and <b>test</b> it on 5 new applicants whose real decisions are known. <code>covers</code>, <code>show</code>, the loan register, the candidates and the new applicants are given.',
    task: 'Complete <code>stats</code>, <code>laplace</code>, <code>make_list(candidates, data)</code> (returns the candidates sorted by Laplace, highest first, keeping the given order for ties, and the majority class of <code>data</code> as the default; for a tie take the first in sorted order), <code>classify</code> and <code>accuracy_of(dlist, default, rows)</code>. The program then prints the list, training and test accuracy.',
    starter: `${PY_COVERS}

${PY_SHOW}

${PY_LOAN}

${PY_CANDS}

def stats(rule, data):
    # (p, n) over the rows the rule covers
    return 0, 0

def laplace(p, n, k=2):
    return 0

def make_list(candidates, data):
    # sorted(candidates, key=Laplace on data, reverse=True), default = majority class
    return candidates, "?"

def classify(dlist, default, row):
    # first rule that covers row, else default
    return default

def accuracy_of(dlist, default, rows):
    # share of rows with classify(...) == row["class"]
    return 0
${PROJ_TAIL}`,
    sol: `${PY_COVERS}

${PY_SHOW}

${PY_LOAN}

${PY_CANDS}

${PY_STATS}

def laplace(p, n, k=2):
    return (p + 1) / (p + n + k)

def make_list(candidates, data):
    labels = [row["class"] for row in data]
    default = max(sorted(set(labels)), key=labels.count)
    dlist = sorted(candidates, key=lambda r: laplace(*stats(r, data)), reverse=True)
    return dlist, default

${PY_CLASSIFY}

def accuracy_of(dlist, default, rows):
    right = 0
    for row in rows:
        if classify(dlist, default, row) == row["class"]:
            right = right + 1
    return right / len(rows)
${PROJ_TAIL}`,
    input: '',
    tests: [['stats and laplace are right', "stats({'if': {'Credit': 'Good'}, 'then': 'Yes'}, loan) == (5, 1) and abs(laplace(3, 0) - 0.8) < 1e-9"], ['the list starts with Credit = Good ∧ Property = Yes and ends with Income = Low', "isinstance(dlist, list) and len(dlist) == 5 and dlist[0] == candidates[4] and dlist[-1] == candidates[0]"], ['ties keep the given order (Credit = Good before Credit = Bad)', "isinstance(dlist, list) and len(dlist) == 5 and dlist[1] == candidates[1] and dlist[2] == candidates[2]"], ['the default is the majority class (a 6–6 tie gives "No")', "default == 'No' and make_list(candidates, loan[:3])[1] == 'Yes'"], ['classify uses the first firing rule', "classify(dlist, default, new_apps[2]) == 'Yes' and classify([], 'No', new_apps[0]) == 'No'"], ['training accuracy 10/12, test accuracy 4/5', "abs(accuracy_of(dlist, default, loan) - 10 / 12) < 1e-9 and abs(accuracy_of(dlist, default, new_apps) - 0.8) < 1e-9"], ['prints Test accuracy = 0.800', /Test accuracy\s*=\s*0\.800/]],
    hint: 'stats: two counters. make_list: labels = [row["class"] for row in data]; default = max(sorted(set(labels)), key=labels.count); sorted(..., key=lambda r: laplace(*stats(r, data)), reverse=True) keeps ties in order. classify: loop with return. accuracy_of: count and divide.',
    tg: { story: 'Mottha topic-ayum oru working program-aa serunga, oru chinna rule-learning library maadhiri: candidate rules-a <b>measure</b> pannu (p, n, Laplace), best-la irundhu worst varaikkum sort panni majority class-a default-aa vechu decision list <b>kattu</b>, adha <b>use</b> pannu, real decisions theriyum 5 pudhu applicants-la <b>test</b> pannu. <code>covers</code>, <code>show</code>, loan register, candidates, new applicants kuduthirukku.',
      task: '<code>stats</code>, <code>laplace</code>, <code>make_list(candidates, data)</code> (candidates-a Laplace-la highest first sort panni, tie-ku kudutha order-a vechu, <code>data</code>-oda majority class-a default-aa return; tie-na sorted order-la first), <code>classify</code>, <code>accuracy_of(dlist, default, rows)</code> complete pannunga. Appuram program list, training, test accuracy print pannum.',
      plan: '(1) stats: rendu counters. (2) laplace: formula. (3) make_list: labels → majority default; sorted(..., reverse=True). (4) classify: first covering rule-la return, illaatti default. (5) accuracy_of: correct ennikkai ÷ len(rows).',
      hint: 'stats: rendu counters. make_list: labels = [row["class"] for row in data]; default = max(sorted(set(labels)), key=labels.count); sorted(..., key=lambda r: laplace(*stats(r, data)), reverse=True) ties-a order-la vechukkum. classify: return irukura loop. accuracy_of: enni divide.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /def covers/, no: /return\s+False/, en: '<code>covers</code> must return <code>False</code> as soon as <b>one</b> condition does not match (AND logic), and <code>True</code> only after checking all of them.', tg: '<code>covers</code> <b>oru</b> condition match aagalainaalum udane <code>False</code> return pannanum (AND logic), ellathaiyum check panna appuram dhaan <code>True</code>.' },
  { code: /\(\s*p\s*\+\s*1\s*\)\s*\/\s*\(\s*p\s*\+\s*n\s*\)/, en: 'Laplace needs <b>k</b> in the denominator: <code>(p + 1) / (p + n + k)</code>. Without it the value can be above 1.', tg: 'Laplace-ku denominator-la <b>k</b> venum: <code>(p + 1) / (p + n + k)</code>. Adhu illaatti value 1-ku mela pogalaam.' },
  { code: /p\s*\/\s*len\s*\(/, en: '<code>p / len(data)</code> mixes coverage and accuracy. Accuracy is <code>p / (p + n)</code> (only the covered rows); coverage is <code>(p + n) / len(data)</code>.', tg: '<code>p / len(data)</code> coverage-um accuracy-um mix pannudhu. Accuracy = <code>p / (p + n)</code> (covered rows mattum); coverage = <code>(p + n) / len(data)</code>.' },
  { err: /ZeroDivisionError|division by zero/, en: 'A rule that covers <b>nothing</b> has p + n = 0. Guard it: <code>p / (p + n) if p + n > 0 else 0</code>.', tg: '<b>Edhuvum</b> cover pannaadha rule-ku p + n = 0. Guard pannunga: <code>p / (p + n) if p + n > 0 else 0</code>.' },
  { code: /def classify/, no: /return\s+default/, en: 'A decision list must end with <code>return default</code> after the loop; otherwise days that no rule covers get <code>None</code>.', tg: 'Decision list loop-ku appuram <code>return default</code>-oda mudiyanum; illaatti endha rule-um cover pannaadha days-ku <code>None</code> varum.' },
  { err: /KeyError: '(if|then|class)'/, en: 'A rule is <code>{"if": {...}, "then": ...}</code> and every row has a <code>"class"</code> key. Check the spelling of these keys.', tg: 'Rule = <code>{"if": {...}, "then": ...}</code>, ovvoru row-layum <code>"class"</code> key irukku. Indha keys spelling-a check pannunga.' },
  { code: /def tree_to_rules/, no: /tree_to_rules\s*\(\s*(sub|tree\[|branch|child|t\[)/, en: 'Inside <code>tree_to_rules</code> call <code>tree_to_rules</code> again on every branch (recursion), with a <b>copy</b> of the conditions plus one more.', tg: '<code>tree_to_rules</code>-kulla ovvoru branch-layum <code>tree_to_rules</code>-a thirumba call pannunga (recursion), conditions-oda <b>copy</b> + innum onnu-oda.' },
  { code: /conds\s*\[\s*attr\s*\]\s*=\s*value/, en: 'You change <code>conds</code> itself, so conditions of one branch leak into the next. Make a copy first: <code>new = dict(conds); new[attr] = value</code>.', tg: '<code>conds</code>-aye maathureenga, so oru branch conditions adutha branch-ku pogudhu. Modhalla copy: <code>new = dict(conds); new[attr] = value</code>.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define a rule in rule-based learning. Give an example.', co: 'CO2', k: 'K1',
      a: 'A rule is an IF–THEN statement: <b>IF</b> a conjunction of conditions on the attributes holds <b>THEN</b> predict a class. Example: IF Outlook = Sunny AND Humidity = High THEN PlayTennis = No.',
      tg: { q: 'Rule-based learning-la rule-ku definition, oru example.', a: 'IF conditions (AND) THEN class nu ezhudhi, Play Tennis example kudunga.' } },
    { q: 'What are the antecedent and the consequent of a rule?', co: 'CO2', k: 'K1',
      a: 'The <b>antecedent</b> (body, IF part) is the conjunction of conditions (literals) that must all be true. The <b>consequent</b> (head, THEN part) is the class predicted when the antecedent is satisfied. In "IF Credit = Bad THEN Approve = No", the antecedent is Credit = Bad and the consequent is Approve = No.',
      tg: { q: 'Rule-oda antecedent, consequent enna?', a: 'Antecedent = IF part (conditions), consequent = THEN part (class). Oru example-la rendaiyum kaattunga.' } },
    { q: 'What is a literal? What does a conjunction of literals mean?', co: 'CO2', k: 'K1',
      a: 'A literal (condition) is a single test on one attribute, e.g. Humidity = High; it is true or false for each example. A conjunction joins literals with AND, so the antecedent is true only when every literal is true.',
      tg: { q: 'Literal enna? Literals conjunction-na enna?', a: 'Literal = oru attribute test (Humidity = High). Conjunction = AND; ella literals-um true-na mattum antecedent true.' } },
    { q: 'Define the coverage of a rule.', co: 'CO2', k: 'K1',
      a: `The coverage of rule r is the set (or number) of examples whose attribute values satisfy its antecedent, i.e. the examples on which the rule fires: ${T(R`|\text{Cov}(r)| = p + n`)}; often given as a share ${T(R`\frac{p + n}{N}`)}.`,
      tg: { q: 'Rule coverage-ku definition.', a: 'Antecedent satisfy aagura examples (rule fire aagura examples) ennikkai p + n, illa share (p + n)/N.' } },
    { q: 'Define the accuracy (confidence) of a rule.', co: 'CO2', k: 'K1',
      a: `Accuracy = fraction of covered examples that belong to the rule's class: ${T(R`\text{acc}(r) = \frac{p}{p + n}`)}, where p = covered examples of the rule's class and n = covered examples of other classes.`,
      tg: { q: 'Rule accuracy (confidence)-ku definition.', a: 'p / (p + n); p, n enna nu sollunga.' } },
    { q: 'A rule covers 8 of 14 training examples and 6 of the covered ones have the predicted class. Find its coverage and accuracy.', co: 'CO2', k: 'K3',
      a: `p = 6, n = 2. Coverage ${T(R`= \tfrac{8}{14} = 0.571`)}; accuracy ${T(R`= \tfrac{6}{8} = 0.75`)}.`,
      tg: { q: '14-la 8 cover, adhula 6 correct. Coverage, accuracy kandupidinga.', a: 'Coverage 8/14 = 0.571, accuracy 6/8 = 0.75.' } },
    { q: 'Write the Laplace estimate of rule accuracy and explain each symbol.', co: 'CO2', k: 'K1',
      a: `${T(R`\text{Laplace}(r) = \frac{p + 1}{p + n + k}`)}; p = covered examples of the rule's class, n = covered examples of other classes, k = number of classes.`,
      tg: { q: 'Laplace estimate formula, symbols.', a: '(p + 1)/(p + n + k); k = classes ennikkai nu marakkaama ezhudhunga.' } },
    { q: 'Compute the Laplace estimate of a rule with p = 3, n = 0 for a two-class problem. Compare it with its accuracy.', co: 'CO2', k: 'K3',
      a: `${T(R`\frac{3 + 1}{3 + 0 + 2} = \frac45 = 0.8`)}; accuracy ${T(R`= \tfrac33 = 1.0`)}. Laplace is lower because 3 examples are limited evidence.`,
      tg: { q: 'p = 3, n = 0, 2 classes: Laplace, accuracy compare.', a: 'Laplace 0.8, accuracy 1.0; evidence kammi, adhanaala Laplace kammi.' } },
    { q: 'Why is the Laplace estimate preferred to plain accuracy for selecting rules?', co: 'CO2', k: 'K2',
      a: 'Plain accuracy rates a rule covering 1 example correctly as 100%, the same as one covering 100 examples correctly; learners would then choose tiny, over-specific rules that overfit. Laplace pulls estimates from small coverage towards 1/k, so rules with more support are preferred.',
      tg: { q: 'Rules select panna accuracy-a vida Laplace yen better?', a: '1/1 = 100% problem; chinna rules overfit; Laplace 1/k pakkam izhukkum, adhiga support rules-a prefer pannum.' } },
    { q: 'Write the m-estimate of rule accuracy. When does it reduce to the Laplace estimate?', co: 'CO2', k: 'K2',
      a: `${T(R`m\text{-est} = \frac{p + m P_0}{p + n + m}`)}, where ${T('P_0')} is the prior probability of the rule's class and m the weight of the prior. With ${T(R`m = k`)} and ${T(R`P_0 = 1/k`)} it becomes ${T(R`\frac{p + 1}{p + n + k}`)}, the Laplace estimate.`,
      tg: { q: 'm-estimate formula; eppo Laplace aagum?', a: '(p + m P₀)/(p + n + m); m = k, P₀ = 1/k-na Laplace.' } },
    { q: 'What is a decision list?', co: 'CO2', k: 'K1',
      a: 'An ordered sequence of IF–THEN rules ending with a default rule. To classify an example the rules are tried in order and the first rule whose antecedent is satisfied gives the class; if none fires, the default class is predicted.',
      tg: { q: 'Decision list enna?', a: 'Order irukura rules + default; first fire aagura rule decide pannum.' } },
    { q: 'What is a default rule and why is it needed?', co: 'CO2', k: 'K2',
      a: 'A rule with an empty antecedent (IF true THEN c), placed last, usually predicting the majority class. It is needed because the learned rules may not cover every possible example; without it some examples would receive no prediction.',
      tg: { q: 'Default rule enna, yen venum?', a: 'Empty antecedent, kadaisila, majority class; cover aagaadha examples-ku answer kudukka.' } },
    { q: 'Distinguish an ordered rule list from an unordered rule set.', co: 'CO2', k: 'K2',
      a: 'Ordered (decision list): rules are applied in sequence, the first firing rule decides, so overlaps cause no conflict, but a rule cannot be read alone (it implicitly assumes earlier rules did not fire). Unordered (rule set): every rule is independent and readable on its own, but overlapping rules may conflict and uncovered examples need a default, so a conflict-resolution strategy is required.',
      tg: { q: 'Ordered rule list vs unordered rule set.', a: 'Ordered: first rule jeyikkum, conflict illa, thaniyaa padikka mudiyaadhu. Unordered: thaniyaa padikkalaam, conflicts, gaps; resolution venum.' } },
    { q: 'What is a rule conflict? Name two ways to resolve it.', co: 'CO2', k: 'K2',
      a: 'A conflict occurs when several rules fire on an example and predict different classes. Resolution: (1) use the firing rule with the highest quality (accuracy or Laplace); (2) voting, adding the training class counts of all firing rules (as in CN2). Ordering the rules (a decision list) also avoids conflicts.',
      tg: { q: 'Rule conflict enna? Rendu resolution methods.', a: 'Pala rules fire aagi vera vera class; best quality rule illa class-count voting.' } },
    { q: 'How is a decision tree converted into a set of rules?', co: 'CO2', k: 'K2',
      a: 'Each path from the root to a leaf becomes one rule: the tests along the path (attribute = value on each edge) are joined by AND to form the antecedent and the leaf label is the consequent. A tree with L leaves gives L mutually exclusive rules that cover every example.',
      tg: { q: 'Decision tree-a rules-aa epdi maathuradhu?', a: 'Ovvoru root-to-leaf path = oru rule; edges AND, leaf = class; L leaves → L rules.' } },
    { q: 'What is the replication problem in decision trees?', co: 'CO2', k: 'K2',
      a: 'When a concept such as (A ∧ B) ∨ (C ∧ D) is represented as a tree, the subtree testing C and D must be repeated (replicated) under several branches, because every path must start with the root test. The tree becomes large (7 leaves here) although 2 rules plus a default describe the concept.',
      tg: { q: 'Decision trees-la replication problem enna?', a: 'Ore subtree pala branches-la copy; (A∧B)∨(C∧D) example: tree 7 leaves, rules 2 + default.' } },
    { q: 'Differentiate general-to-specific and specific-to-general rule search.', co: 'CO2', k: 'K2',
      a: 'General-to-specific (top-down) starts from the most general rule (empty antecedent, covers everything) and adds conditions one at a time, specialising it until it is accurate. Specific-to-general (bottom-up) starts from a specific rule built from one positive example (all its attribute values) and removes conditions, generalising it while it stays accurate.',
      tg: { q: 'General-to-specific vs specific-to-general search.', a: 'Top-down: empty rule-la start, conditions add. Bottom-up: oru example-la start, conditions drop.' } },
    { q: 'What is a Horn clause? Give an example.', co: 'CO2', k: 'K1',
      a: `A Horn clause is a rule whose head is a single literal and whose body is a conjunction of literals: ${T(R`H \leftarrow L_1 \wedge \cdots \wedge L_n`)}. Example: Grandparent(x, z) ← Parent(x, y) ∧ Parent(y, z).`,
      tg: { q: 'Horn clause enna? Example.', a: 'Head-la oru literal, body literals AND; Grandparent example.' } },
    { q: 'Distinguish propositional rules from first-order rules.', co: 'CO2', k: 'K2',
      a: 'Propositional rules test attribute = constant value for a single example (e.g. Outlook = Sunny). First-order rules use predicates with variables that can express relations among objects (e.g. Parent(x, y) ∧ Parent(y, z) → Grandparent(x, z)); they are learned by systems such as FOIL.',
      tg: { q: 'Propositional vs first-order rules.', a: 'Propositional: attribute = value. First-order: variables-oda predicates, relations; FOIL.' } },
    { q: 'A decision list makes 2 errors on 14 training days and 0 errors on 5 test days. Give its training and test accuracy. Which one estimates future performance?', co: 'CO2', k: 'K3',
      a: `Training ${T(R`= \tfrac{12}{14} = 0.857`)}; test ${T(R`= \tfrac{5}{5} = 1.0`)}. The test accuracy estimates future performance, because it is measured on examples not used to build the rules.`,
      tg: { q: 'Training 2 errors / 14, test 0 / 5: accuracies; future-ku endhu?', a: '0.857, 1.0; test accuracy, paakkaadha examples.' } },
  ],
  partB: [
    { q: 'Explain the representation of IF–THEN rules: literals, antecedent, consequent, covering, p, n, coverage and accuracy. For the Play Tennis data compute these for IF Outlook = Overcast THEN Yes, IF Humidity = Normal THEN Yes and IF Wind = Weak THEN Yes.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Representation</b> <span class="mk">4 marks</span> ${T(R`r: (A_1 = v_1) \wedge \cdots \wedge (A_j = v_j) \Rightarrow c`)}; each ${T(R`A_i = v_i`)} is a literal; their conjunction is the antecedent (body); c is the consequent (head). An empty body is the default rule.</li>
        <li><b>Covering</b> <span class="mk">3 marks</span> r covers x when x satisfies every literal; ${T(R`p`)} = covered examples of class c, ${T(R`n`)} = covered examples of other classes; ${T(R`\text{coverage} = \frac{p+n}{N}`)}, ${T(R`\text{accuracy} = \frac{p}{p+n}`)}.</li>
        <li><b>Computation</b> <span class="mk">5 marks</span> Overcast → Yes: D3, D7, D12, D13, p = 4, n = 0, coverage 4/14 = 0.286, accuracy 1.0. Humidity = Normal → Yes: 7 days, p = 6, n = 1 (D6), coverage 0.5, accuracy 0.857. Wind = Weak → Yes: 8 days, p = 6, n = 2 (D1, D8), coverage 0.571, accuracy 0.75.</li>
        <li><b>Comment</b> <span class="mk">1 mark</span> higher coverage tends to come with lower accuracy; a good rule balances both.</li></ol>`,
      tg: { q: 'Rule representation-a explain panni Play Tennis-la moonu rules-ku p, n, coverage, accuracy kandupidinga.', a: 'Plan: (1) rule form, literal, antecedent, consequent; (2) covers, p, n, formulas; (3) moonu rules-ku table (4/0, 6/1, 6/2); (4) coverage vs accuracy trade-off comment.' } },
    { q: 'Discuss rule quality measures: accuracy, coverage, Laplace estimate and m-estimate. Derive the Laplace estimate and compute all measures for rules with (p, n) = (1, 0), (4, 0), (6, 1) on Play Tennis (k = 2, m = 2, P₀ = 9/14). Which rule is best?', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Definitions</b> <span class="mk">3 marks</span> coverage ${T(R`\frac{p+n}{N}`)}, accuracy ${T(R`\frac{p}{p+n}`)}, Laplace ${T(R`\frac{p+1}{p+n+k}`)}, m-estimate ${T(R`\frac{p + mP_0}{p+n+m}`)}.</li>
        <li><b>Derivation</b> <span class="mk">3 marks</span> with no data each class has probability 1/k; add k virtual examples covered by the rule, one per class; the rule's class then has p + 1 of p + n + k examples. Small coverage → near 1/k; large coverage → near p/(p+n). m-estimate: m virtual examples distributed by the prior; m = k, P₀ = 1/k gives Laplace.</li>
        <li><b>Computation</b> <span class="mk">5 marks</span> (1, 0): acc 1.0, Laplace 2/3 = 0.667, m-est (1 + 1.286)/3 = 0.762. (4, 0): acc 1.0, Laplace 5/6 = 0.833, m-est 5.286/6 = 0.881. (6, 1): acc 0.857, Laplace 7/9 = 0.778, m-est 7.286/9 = 0.810.</li>
        <li><b>Conclusion</b> <span class="mk">2 marks</span> by accuracy (1, 0) and (4, 0) tie; Laplace and m-estimate both choose (4, 0) (Outlook = Overcast → Yes): perfect and better supported.</li></ol>`,
      tg: { q: 'Rule quality measures, Laplace derivation, moonu rules-ku ella measures, best rule.', a: 'Plan: formulas; virtual examples derivation; table 3 rules × 3 measures; Overcast (4, 0) best nu conclude.' } },
    { q: 'What is a decision list? Explain how it classifies an example. Evaluate the list (1) Outlook = Overcast → Yes, (2) Humidity = High → No, (3) Wind = Strong → No, (else) Yes on the 14 Play Tennis days, and show the effect of swapping rules 1 and 2.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Definition and procedure</b> <span class="mk">3 marks</span> ordered rules + default; for x try r₁, r₂, … and return the class of the first rule that covers x, else the default class. Each rule effectively means "IF its body AND no earlier rule fired".</li>
        <li><b>Evaluation</b> <span class="mk">5 marks</span> rule 1 decides D3, D7, D12, D13 (4 right); rule 2 decides D1, D2, D4, D8, D14 (4 right, D4 wrong); rule 3 decides D6, D11 (1 right, D11 wrong); default decides D5, D9, D10 (3 right). Accuracy ${T(R`\frac{12}{14} = 0.857`)}.</li>
        <li><b>Swapping</b> <span class="mk">3 marks</span> with High → No first, D3 and D12 (Overcast and High) become No: rule 1 decides 7 days (4 right), Overcast decides D7, D13 (2), Strong D6, D11 (1), default D5, D9, D10 (3): ${T(R`\frac{10}{14} = 0.714`)}.</li>
        <li><b>Conclusion</b> <span class="mk">2 marks</span> order is part of the model; good lists place more accurate rules first.</li></ol>`,
      tg: { q: 'Decision list explain panni Play Tennis-la evaluate pannunga; rules 1, 2 swap effect.', a: 'Plan: definition + first-fire procedure; rule by rule table (4/4, 4/5, 1/2, 3/3 = 12/14); swap-la 10/14; order mukkiyam nu conclude.' } },
    { q: 'Explain unordered rule sets, rule conflicts, gaps and conflict-resolution strategies. Using the rules R1: Overcast → Yes, R2: Humidity = Normal → Yes, R3: Sunny ∧ High → No, R4: Wind = Strong → No, classify D4, D6 and D7 of Play Tennis.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Concepts</b> <span class="mk">3 marks</span> unordered set: rules independent; conflict = several firing rules disagree; gap = no rule fires.</li>
        <li><b>Strategies</b> <span class="mk">3 marks</span> highest quality rule (accuracy / Laplace); voting with training class counts (CN2); default (majority) class for gaps; or impose an order (decision list).</li>
        <li><b>Rule qualities</b> <span class="mk">2 marks</span> (p, n) = (4, 0), (6, 1), (3, 0), (3, 3); Laplace 0.833, 0.778, 0.800, 0.500.</li>
        <li><b>Classification</b> <span class="mk">4 marks</span> D4 (Rain, Mild, High, Weak): no rule fires → default Yes (correct). D6 (Rain, Cool, Normal, Strong): R2 (Yes) and R4 (No) conflict; Laplace 0.778 > 0.5 → Yes; voting [6+3, 1+3] = [9, 4] → Yes; true class No (an error). D7 (Overcast, Cool, Normal, Strong): R1, R2, R4 fire; best R1 → Yes (correct).</li>
        <li><b>Overall</b> <span class="mk">1 mark</span> with highest-Laplace resolution the set is right on 13 of 14 training days.</li></ol>`,
      tg: { q: 'Unordered rule sets, conflicts, gaps, resolution; D4, D6, D7 classify.', a: 'Plan: concepts; strategies; 4 rules Laplace; D4 gap, D6 conflict (thappu), D7 conflict (correct); 13/14.' } },
    { q: 'Explain how a decision tree is converted into rules. Convert the ID3 tree for Play Tennis, compute p and n for each rule, and explain rule post-pruning.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Method</b> <span class="mk">3 marks</span> one rule per root-to-leaf path; each edge A = v is a literal; AND of the path = antecedent; leaf = consequent. Rules are mutually exclusive and exhaustive.</li>
        <li><b>Tree and rules</b> <span class="mk">5 marks</span> Outlook → Sunny: Humidity (High → No, Normal → Yes); Overcast → Yes; Rain: Wind (Weak → Yes, Strong → No). Rules: Sunny ∧ High → No (3, 0); Sunny ∧ Normal → Yes (2, 0); Overcast → Yes (4, 0); Rain ∧ Weak → Yes (3, 0); Rain ∧ Strong → No (2, 0). 5 rules, 9 literals, 14 days covered once each.</li>
        <li><b>Rule post-pruning</b> <span class="mk">4 marks</span> (Topic 15) grow the tree, convert to rules, remove from each rule any precondition whose removal does not reduce its estimated accuracy (on validation data or a pessimistic estimate), sort pruned rules by estimated accuracy and use them in that order. It can prune a test near the root in one rule without affecting other rules.</li>
        <li><b>Benefit</b> <span class="mk">1 mark</span> rules are easier to read and prune than a whole tree.</li></ol>`,
      tg: { q: 'Tree → rules method, Play Tennis ID3 tree-a convert, p, n, rule post-pruning.', a: 'Plan: path = rule; 5 rules table (3,0), (2,0), (4,0), (3,0), (2,0); Topic 15 post-pruning steps; benefit.' } },
    { q: 'Compare decision trees and rule sets. Illustrate the replication problem with the concept (A ∧ B) ∨ (C ∧ D) by drawing the tree and writing the rules.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Comparison</b> <span class="mk">5 marks</span> trees: divide and conquer, one root, mutually exclusive paths, hard to edit locally; rules: separate and conquer, each rule independent and readable, may overlap (conflicts) or leave gaps (default), easy to add or delete a rule, no forced common root.</li>
        <li><b>Tree</b> <span class="mk">4 marks</span> A? yes → B? (yes → Yes; no → C? (yes → D? (yes → Yes, no → No); no → No)); A? no → C? (yes → D? (yes → Yes, no → No); no → No). The C–D subtree appears twice: 7 leaves, 21 literals as rules.</li>
        <li><b>Rules</b> <span class="mk">3 marks</span> IF A ∧ B THEN Yes; IF C ∧ D THEN Yes; ELSE No: 2 rules, 4 literals.</li>
        <li><b>Conclusion</b> <span class="mk">1 mark</span> rules can be far more compact for disjunctive concepts.</li></ol>`,
      tg: { q: 'Trees vs rule sets; (A ∧ B) ∨ (C ∧ D) replication tree, rules.', a: 'Plan: comparison table; tree varaindhu C–D rendu thadava kaattunga (7 leaves); 2 rules + default; compact nu conclude.' } },
    { q: 'Explain general-to-specific and specific-to-general search for a single rule. Trace both on the Play Tennis data: top-down for class No and bottom-up from example D9 for class Yes.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Top-down idea</b> <span class="mk">2 marks</span> start IF true THEN c; repeatedly add the literal giving the best accuracy (ties by Laplace / coverage) until n = 0.</li>
        <li><b>Top-down trace</b> <span class="mk">4 marks</span> IF true THEN No: 5/14 = 0.357. Step 1 candidates: Sunny 3/5 = 0.600, High 4/7 = 0.571, Strong 3/6, Hot 2/4 … → add Outlook = Sunny. Step 2 inside Sunny: Humidity = High 3/3 (Laplace 0.80), Temp = Hot 2/2 (Laplace 0.75), Wind = Weak 2/3 … → add Humidity = High. Result IF Sunny ∧ High THEN No (3, 0).</li>
        <li><b>Bottom-up idea</b> <span class="mk">2 marks</span> start from a positive example with all its values; drop literals while no negative example becomes covered.</li>
        <li><b>Bottom-up trace</b> <span class="mk">4 marks</span> D9: Sunny ∧ Cool ∧ Normal ∧ Weak → Yes (1, 0). Drop Outlook → Cool ∧ Normal ∧ Weak (2, 0). Drop Temp → Normal ∧ Weak (4, 0). Dropping Humidity gives Weak (6, 2), dropping Wind gives Normal (6, 1): both add errors, stop. Result IF Normal ∧ Weak THEN Yes (4, 0).</li>
        <li><b>Note</b> <span class="mk">1 mark</span> adding literals only shrinks coverage; removing only grows it.</li></ol>`,
      tg: { q: 'Top-down, bottom-up rule search explain panni Play Tennis-la trace pannunga.', a: 'Plan: top-down steps (Sunny 0.6, appuram High 0.80 vs Hot 0.75); bottom-up D9-la irundhu Outlook, Temp drop → Normal ∧ Weak (4, 0); coverage note.' } },
    { q: 'A cooperative bank has 12 past loan applications (Income, Credit, Property → Approve; 6 Yes, 6 No). For the rules Credit = Good → Yes, Credit = Bad → No, Income = Low → No and Credit = Good ∧ Property = Yes → Yes, compute p, n, accuracy and Laplace. Evaluate the decision list (Credit = Good ∧ Property = Yes → Yes; Credit = Bad → No; Income = Low → No; else Yes) and explain how it justifies a decision to a customer.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Rule measures</b> <span class="mk">5 marks</span> Credit = Good → Yes: (5, 1), 0.833, 6/8 = 0.750. Credit = Bad → No: (5, 1), 0.833, 0.750. Income = Low → No: (3, 1), 0.750, 4/6 = 0.667. Credit = Good ∧ Property = Yes → Yes: (3, 0), 1.000, 4/5 = 0.800 (best by Laplace).</li>
        <li><b>Decision list</b> <span class="mk">5 marks</span> line 1: A1, A5, A9 (3 right); line 2: A3, A4, A7, A8, A11, A12 (5 right, A3 wrong); line 3: A10 (1 right); default: A2, A6 (2 right). Accuracy ${T(R`\frac{11}{12} = 0.917`)}.</li>
        <li><b>Explanation</b> <span class="mk">3 marks</span> the rule that fired is the reason: e.g. Medium, Bad, Yes → rejected "because the credit history is bad" (rule 2); Low, Good, Yes → approved by rule 1. Such reasons support audit and customer communication, an advantage of rules over black-box models.</li></ol>`,
      tg: { q: 'Loan data-la 4 rules measures, decision list evaluate, customer-ku explanation.', a: 'Plan: 4 rules table; line by line 3 + 5 + 1 + 2 = 11/12; fire aana rule = reason nu example-oda explain.' } },
    { q: 'Why must a rule set be evaluated on a separate test set? Compare the 5 rules from the Play Tennis tree with the decision list (Overcast → Yes; High → No; Strong → No; else Yes) on the 5 test days T1–T5, and discuss size, training accuracy and test accuracy.', marks: 13, co: 'CO2', k: 'K4',
      a: `<ol>
        <li><b>Reason</b> <span class="mk">3 marks</span> rules learned from the training data can fit it perfectly (even noise); only unseen examples estimate future accuracy (hold-out test set or cross-validation).</li>
        <li><b>Test classification</b> <span class="mk">5 marks</span> T1 (Sunny, Mild, High, Strong, No): tree No, list No. T2 (Rain, Hot, Normal, Weak, Yes): tree Yes, list Yes (default). T3 (Overcast, Cool, High, Strong, Yes): both Yes. T4 (Sunny, Cool, Normal, Strong, No): tree Yes ✗, list No (Strong). T5 (Rain, Mild, Normal, Strong, No): both No.</li>
        <li><b>Comparison</b> <span class="mk">4 marks</span> tree rules: 5 rules, 9 literals, training 14/14 = 1.0, test 4/5 = 0.8. Decision list: 3 rules + default, 3 literals, training 12/14 = 0.857, test 5/5 = 1.0.</li>
        <li><b>Discussion</b> <span class="mk">1 mark</span> the simpler list generalises better here (Occam's razor, overfitting of Topic 15), though 5 test days are too few for a firm conclusion.</li></ol>`,
      tg: { q: 'Test set evaluation yen venum; tree rules vs decision list T1–T5-la compare.', a: 'Plan: overfitting reason; 5 days table; size/train/test table (1.0/0.8 vs 0.857/1.0); simple list better, aana 5 days kammi nu discuss.' } },
    { q: 'Write Python functions to (a) represent a rule as a dictionary, (b) test whether a rule covers an example, (c) compute p, n, accuracy and the Laplace estimate, and (d) classify with a decision list and a default. Show the output for the rule IF Credit = Good THEN Yes on the loan applications A1, A4, A7, A9, A10.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Representation</b> <span class="mk">2 marks</span> <code>rule = {"if": {"Credit": "Good"}, "then": "Yes"}</code>; a row is a dict with a "class" key.</li>
        <li><b>covers</b> <span class="mk">3 marks</span> <code>for attr, val in rule["if"].items(): if row[attr] != val: return False</code>; <code>return True</code> (AND of literals; empty body → True).</li>
        <li><b>stats and measures</b> <span class="mk">4 marks</span> loop over rows; if covered, class match → p += 1 else n += 1; <code>accuracy = p / (p + n)</code> (guard p + n = 0); <code>laplace = (p + 1) / (p + n + k)</code>.</li>
        <li><b>classify</b> <span class="mk">2 marks</span> <code>for rule in dlist: if covers(rule, row): return rule["then"]</code>; <code>return default</code>.</li>
        <li><b>Trace</b> <span class="mk">2 marks</span> A1 Good/Yes → p = 1; A4, A7 Bad → not covered; A9 Good/Yes → p = 2; A10 Good/No → n = 1. Output (2, 1); accuracy 2/3 = 0.667; Laplace 3/5 = 0.6.</li></ol>`,
      tg: { q: 'Rule dict, covers, stats, Laplace, decision list classify Python-la ezhudhi 5 loan rows-la trace.', a: 'Plan: dict format; covers AND loop; stats counters + formulas; classify first-fire + default; trace p = 2, n = 1 → 0.667, 0.6.' } },
  ],
};

/* ---------- Animations ---------- */
const ANIMS = {
  /* NEW WORD: cover. The rule Sunny ∧ High → No checks the 14 days one by one */
  fire(el){
    const rule = TREE_RULES[0];
    const lines = ['for each day x of the 14:', '&nbsp;&nbsp;test 1: Outlook = Sunny ?', '&nbsp;&nbsp;test 2: Humidity = High ?', '&nbsp;&nbsp;both true → covered: class No → p + 1, else n + 1', 'coverage = (p + n) / 14,&nbsp; accuracy = p / (p + n)'];
    const pic = (cur, cov) => `<p style="margin:0 0 6px">${ruleHTML(rule)}</p><table class="t mini"><tr><th>#</th>${ATTR.map(a => `<th>${a}</th>`).join('')}<th>Play</th></tr>${ROWS.map(r => `<tr style="${r.d === cur ? 'outline:3px solid #d97706;' : ''}${cov.includes(r.d) ? 'background:#e6f4f1;font-weight:700' : ''}"><td>${r.d}</td>${ATTR.map(a => `<td${(a === 'Outlook' && r[a] === 'Sunny') || (a === 'Humidity' && r[a] === 'High') ? ' style="color:#2e44b8"' : ''}>${r[a]}</td>`).join('')}<td><b style="color:${yc(r.y)}">${r.y}</b></td></tr>`).join('')}</table>`;
    const frames = [];
    let p = 0, n = 0;
    const cov = [];
    const PV = (hot) => [lv('p', L2s('covered and No (right)', 'cover aagi No (correct)'), String(p), 'so far', hot), lv('n', L2s('covered but Yes (wrong)', 'cover aagi Yes (thappu)'), String(n), 'so far')];
    frames.push({ pic: pic(null, []), on: 0, vars: PV(), cap: ['The rule has two conditions joined by AND. It will look at every day; a day is covered only when <b>both</b> tests are true.', 'Rule-la AND-aal serndha rendu conditions. Ovvoru day-ayum paakkum; <b>rendu</b> tests-um true-na mattum day cover aagum.'] });
    ROWS.forEach(r => {
      const t1 = r.Outlook === 'Sunny', t2 = r.Humidity === 'High';
      if (!t1){
        frames.push({ pic: pic(r.d, cov.slice()), on: 1, vars: [lv('x', L2s('the day being checked', 'check aagura day'), r.d, `Outlook = ${r.Outlook}`, true), lv('test 1', 'Outlook = Sunny ?', 'False', `${r.Outlook} ≠ Sunny`, true)].concat(PV()), cap: [`${r.d}: Outlook is ${r.Outlook}, not Sunny. The first test fails, so the rule does <b>not</b> fire; test 2 is not even checked.`, `${r.d}: Outlook ${r.Outlook}, Sunny illa. First test fail, so rule fire <b>aagaadhu</b>; test 2 check-e aagaadhu.`] });
      } else if (!t2){
        frames.push({ pic: pic(r.d, cov.slice()), on: [1, 2], vars: [lv('x', L2s('the day being checked', 'check aagura day'), r.d, `${r.Outlook}, ${r.Humidity}`, true), lv('test 1', 'Outlook = Sunny ?', 'True', '', false), lv('test 2', 'Humidity = High ?', 'False', `${r.Humidity} ≠ High`, true)].concat(PV()), cap: [`${r.d}: Sunny (test 1 true) but Humidity is ${r.Humidity}: test 2 fails. Not covered.`, `${r.d}: Sunny (test 1 true) aana Humidity ${r.Humidity}: test 2 fail. Cover aagala.`] });
      } else {
        cov.push(r.d);
        if (r.y === 'No') p++; else n++;
        frames.push({ pic: pic(r.d, cov.slice()), on: [1, 2, 3], vars: [lv('x', L2s('the day being checked', 'check aagura day'), r.d, `${r.Outlook}, ${r.Humidity}`, true), lv('test 1', 'Outlook = Sunny ?', 'True', ''), lv('test 2', 'Humidity = High ?', 'True', '')].concat(PV(true)), cap: [`${r.d}: both tests true → <b>covered</b>. Its class is ${r.y}, the rule says No → ${r.y === 'No' ? 'right, p = ' + p : 'wrong, n = ' + n}.`, `${r.d}: rendu tests-um true → <b>cover</b>. Adhoda class ${r.y}, rule No sollum → ${r.y === 'No' ? 'correct, p = ' + p : 'thappu, n = ' + n}.`] });
      }
    });
    frames.push({ pic: pic(null, cov.slice()), on: 4, vars: [lv('Cov(r)', L2s('the covered days', 'cover aana days'), cov.join(', '), '3 days', true), lv('p, n', L2s('right, wrong', 'correct, thappu'), `${p}, ${n}`, ''), lv('coverage', '(p + n) / N', f3((p + n) / 14), '3 ÷ 14', true), lv('accuracy', 'p / (p + n)', f3(acc(p, n)), '3 ÷ 3', true)], cap: ['Finished: the rule covers <b>3 of 14</b> days (coverage 0.214) and is right on all 3 (accuracy 1.0).', 'Mudinjudhu: rule 14-la <b>3</b> days-a cover pannudhu (coverage 0.214), moonulayum correct (accuracy 1.0).'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The covering test', 'Covering test'), speed: 2200 });
  },

  /* NEW WORD: decision list. The 5 test days walk down the list */
  declist(el){
    const lines = DL.map((r, i) => `${i + 1}. IF ${condTxt(r.c)} THEN ${r.y}`).concat(['ELSE (default) Yes']);
    const frames = [];
    const done = [];
    const dayCard = (r, hiAttr) => `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">${ATTR.map(a => `<span style="padding:4px 10px;border-radius:8px;border:2px solid ${a === hiAttr ? '#d97706' : '#98a2b3'};background:${a === hiAttr ? '#fff7e6' : '#f8f9fb'}"><b>${a}</b>: ${r[a]}</span>`).join('')}<span style="padding:4px 10px;border-radius:8px;border:2px dashed #98a2b3">${L2s('true', 'true')}: <b style="color:${yc(r.y)}">${r.y}</b></span></div>`;
    const resTable = () => done.length ? `<table class="t mini"><tr><th>day</th><th>${L2s('line used', 'use aana line')}</th><th>${L2s('answer', 'answer')}</th><th>${L2s('true', 'true')}</th></tr>${done.map(d => `<tr><td>${d.d}</td><td>${d.line}</td><td>${d.y}</td><td>${d.t} ${d.y === d.t ? '✓' : '✗'}</td></tr>`).join('')}</table>` : '';
    frames.push({ pic: `<p>${L2s('Five new days (T1–T5) will be classified. For each day we test the lines from the top.', '5 pudhu days (T1–T5) classify aagum. Ovvoru day-kkum lines-a mela irundhu test pannrom.')}</p>`, on: [], vars: [], cap: ['The list: three rules in a fixed order, then the default. The first rule that fires decides.', 'List: fixed order-la moonu rules, appuram default. First fire aagura rule decide pannum.'] });
    TEST.forEach(r => {
      for (let i = 0; i <= DL.length; i++){
        const isDef = i === DL.length;
        const fires = isDef || covers(DL[i].c, r);
        const attr = isDef ? null : Object.keys(DL[i].c)[0];
        const right = done.filter(d => d.y === d.t).length;
        if (fires){
          const y = isDef ? 'Yes' : DL[i].y;
          done.push({ d: r.d, line: isDef ? 'default' : String(i + 1), y, t: r.y });
          frames.push({ pic: dayCard(r, attr) + resTable(), on: i, vars: [lv('x', L2s('the day', 'day'), r.d, ATTR.map(a => r[a]).join(', ')), lv(isDef ? 'default' : `rule ${i + 1}`, L2s('fires?', 'fire aagudha?'), isDef ? L2s('reached', 'vandhaachu') : 'True', isDef ? L2s('no rule fired', 'endha rule-um fire aagala') : `${attr} = ${r[attr]}`, true), lv('ŷ', L2s('answer', 'answer'), y, y === r.y ? '✓ right' : '✗ wrong', true), lv(L2s('right so far', 'ippo varaikkum correct'), '', `${done.filter(d => d.y === d.t).length} / ${done.length}`, '')],
            cap: isDef ? [`${r.d}: no rule fired, so the <b>default</b> answers Yes. True class ${r.y}: ${y === r.y ? 'right' : 'wrong'}.`, `${r.d}: endha rule-um fire aagala, so <b>default</b> Yes sollum. True class ${r.y}: ${y === r.y ? 'correct' : 'thappu'}.`]
              : [`${r.d}: rule ${i + 1} fires (${attr} = ${r[attr]}) → <b>${y}</b>. We stop here; later lines are not read. True class ${r.y}: ${y === r.y ? 'right' : 'wrong'}.`, `${r.d}: rule ${i + 1} fire aagudhu (${attr} = ${r[attr]}) → <b>${y}</b>. Inga nirutthidrom; adutha lines padikka maattom. True class ${r.y}: ${y === r.y ? 'correct' : 'thappu'}.`] });
          break;
        }
        frames.push({ pic: dayCard(r, attr) + resTable(), on: i, vars: [lv('x', L2s('the day', 'day'), r.d, ATTR.map(a => r[a]).join(', ')), lv(`rule ${i + 1}`, L2s('fires?', 'fire aagudha?'), 'False', `${attr} = ${r[attr]}, not ${DL[i].c[attr]}`, true), lv(L2s('right so far', 'ippo varaikkum correct'), '', `${right} / ${done.length}`, '')],
          cap: [`${r.d}: rule ${i + 1} needs ${attr} = ${DL[i].c[attr]}, but the day has ${r[attr]}. It does not fire: go to the next line.`, `${r.d}: rule ${i + 1}-ku ${attr} = ${DL[i].c[attr]} venum, aana day-la ${r[attr]}. Fire aagala: adutha line-ku ponga.`] });
      }
    });
    frames.push({ pic: resTable(), on: [], vars: [lv(L2s('test accuracy', 'test accuracy'), L2s('right ÷ test days', 'correct ÷ test days'), '5 / 5 = 1.000', 'T1–T5', true), lv(L2s('default used', 'default use'), '', '1 day', 'T2')], cap: ['All 5 test days are right. Each day used exactly one line: T3 rule 1, T1 rule 2, T4 and T5 rule 3, T2 the default.', '5 test days-um correct. Ovvoru day-um sariyaa oru line use pannuchu: T3 rule 1, T1 rule 2, T4, T5 rule 3, T2 default.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The decision list', 'Decision list'), speed: 2400 });
  },

  /* tree → rules: one rule per leaf */
  tree2rules(el){
    const rules = TREE_RULES.map(r => ruleHTML(r));
    const frames = [{ pic: `<div style="overflow-x:auto">${drawT(PT_TREE)}</div>`, upto: 0, vars: [lv(L2s('leaves', 'leaves'), L2s('one rule per leaf', 'ovvoru leaf-kkum oru rule'), '5', 'count the coloured boxes')], cap: ['The ID3 tree of Topic 13. It has 5 leaves, so we will get 5 rules. We visit the leaves from left to right.', 'Topic 13 ID3 tree. Adhula 5 leaves, so 5 rules kidaikkum. Leaves-a left-la irundhu right-ku paappom.'] }];
    let lits = 0;
    LEAF_PATHS.forEach((path, i) => {
      const r = TREE_RULES[i], s = stats(r, ROWS), k = Object.keys(r.c).length;
      lits += k;
      frames.push({ pic: `<div style="overflow-x:auto">${drawT(PT_TREE, new Set(path))}</div>`, upto: i + 1, on: i,
        vars: [lv(L2s('path', 'path'), L2s('edges from the root', 'root-la irundhu edges'), Object.entries(r.c).map(([a, v]) => `${a} = ${v}`).join(' → '), `${k} edge(s) → ${k} condition(s)`, true), lv(L2s('leaf', 'leaf'), L2s('becomes the THEN class', 'THEN class aagum'), r.y, ''), lv('p, n', L2s('on the 14 days', '14 days-la'), `${s.p}, ${s.n}`, s.cv.map(x => x.d).join(', '), true), lv(L2s('conditions so far', 'ippo varaikkum conditions'), '', String(lits), '')],
        cap: [`Leaf ${i + 1}: the path ${Object.entries(r.c).map(([a, v]) => `${a} = ${v}`).join(' AND ')} gives the rule → <b>${r.y}</b>. It covers ${s.cv.map(x => x.d).join(', ')}: p = ${s.p}, n = ${s.n}.`, `Leaf ${i + 1}: ${Object.entries(r.c).map(([a, v]) => `${a} = ${v}`).join(' AND ')} path → <b>${r.y}</b> rule. Adhu ${s.cv.map(x => x.d).join(', ')}-a cover pannum: p = ${s.p}, n = ${s.n}.`] });
    });
    frames.push({ pic: `<div style="overflow-x:auto">${drawT(PT_TREE)}</div>`, upto: 5, on: [], vars: [lv(L2s('rules', 'rules'), '', '5', '= leaves', true), lv(L2s('conditions', 'conditions'), '', '9', '2 + 2 + 1 + 2 + 2'), lv(L2s('days covered', 'cover aana days'), L2s('each exactly once', 'ovvonnum sariyaa oru thadava'), '14', '3 + 2 + 4 + 3 + 2', true)], cap: ['Done: 5 rules, 9 conditions. Every day is covered by exactly one rule, so there are no conflicts and no default is needed.', 'Mudinjudhu: 5 rules, 9 conditions. Ovvoru day-um sariyaa oru rule-aal cover aagudhu, so conflicts illa, default venaam.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines: rules }, f)), { title: L2s('Rules written so far', 'Ippo varaikkum ezhudhuna rules'), speed: 3000 });
  },

  /* searching for one rule: top-down for No, bottom-up for Yes */
  search(el){
    const lines = ['<b>TOP-DOWN</b> (class No)', '&nbsp;&nbsp;rule ← IF true THEN No', '&nbsp;&nbsp;add the condition with the best accuracy (tie → Laplace)', '&nbsp;&nbsp;stop when n = 0', '<b>BOTTOM-UP</b> (class Yes)', '&nbsp;&nbsp;rule ← all four values of D9', '&nbsp;&nbsp;drop a condition if n stays 0', '&nbsp;&nbsp;stop when every drop adds mistakes'];
    const cand = (base, y, hiKey, top) => {
      const out = [];
      ATTR.filter(a => !(a in base)).forEach(a => VALS[a].forEach(v => { const c = Object.assign({}, base, { [a]: v }), s = stats({ c, y }, ROWS); if (s.p + s.n) out.push({ a, v, p: s.p, n: s.n }); }));
      out.sort((x, z) => acc(z.p, z.n) - acc(x.p, x.n) || lap(z.p, z.n) - lap(x.p, x.n));
      return `<table class="t mini"><tr><th>${L2s('add', 'add')}</th><th>p</th><th>n</th><th>acc</th><th>Laplace</th></tr>${out.slice(0, top).map(o => `<tr${`${o.a}=${o.v}` === hiKey ? ' style="background:#fff7e6;font-weight:700"' : ''}><td>${o.a} = ${o.v}</td><td>${o.p}</td><td>${o.n}</td><td>${f3(acc(o.p, o.n))}</td><td>${f3(lap(o.p, o.n))}</td></tr>`).join('')}</table>`;
    };
    const ruleBox = (c, y) => { const s = stats({ c, y }, ROWS); return `<p style="margin:0 0 6px">${ruleHTML({ c, y })} &nbsp; <span class="stepinfo">p = ${s.p}, n = ${s.n}</span></p>`; };
    const drops = (c, y) => `<table class="t mini"><tr><th>${L2s('drop', 'drop')}</th><th>${L2s('new rule', 'pudhu rule')}</th><th>p</th><th>n</th></tr>${Object.keys(c).map(a => { const c2 = Object.assign({}, c); delete c2[a]; const s = stats({ c: c2, y }, ROWS); return `<tr${s.n === 0 ? ' style="background:#e6f4f1"' : ''}><td>${a}</td><td>${condTxt(c2)}</td><td>${s.p}</td><td>${s.n}</td></tr>`; }).join('')}</table>`;
    const D9 = { Outlook: 'Sunny', Temp: 'Cool', Humidity: 'Normal', Wind: 'Weak' };
    const frames = [
      { pic: ruleBox({}, 'No'), on: [0, 1], vars: [lv('rule', L2s('the most general rule', 'romba general rule'), 'IF true THEN No', ''), lv('p, n', '', '5, 9', L2s('covers all 14 days', 'ella 14 days-um cover')), lv('acc', 'p / (p + n)', '0.357', '5 ÷ 14', true)], cap: ['Top-down starts with the empty rule: it covers every day, but only 5 of 14 are No (accuracy 0.357).', 'Top-down empty rule-la start aagum: ella days-ayum cover pannum, aana 14-la 5 dhaan No (accuracy 0.357).'] },
      { pic: ruleBox({}, 'No') + cand({}, 'No', 'Outlook=Sunny', 5), on: 2, vars: [lv(L2s('best', 'best'), L2s('highest accuracy', 'highest accuracy'), 'Outlook = Sunny', '3 ÷ 5 = 0.600', true), lv(L2s('runner-up', 'adutha'), '', 'Humidity = High', '4 ÷ 7 = 0.571')], cap: ['Step 1: try every single condition. <b>Outlook = Sunny</b> has the best accuracy (3 of 5 = 0.600). Add it.', 'Step 1: ovvoru single condition-ayum try pannunga. <b>Outlook = Sunny</b>-ku best accuracy (5-la 3 = 0.600). Adha add pannunga.'] },
      { pic: ruleBox({ Outlook: 'Sunny' }, 'No') + cand({ Outlook: 'Sunny' }, 'No', 'Humidity=High', 5), on: 2, vars: [lv('Humidity = High', '', '3, 0', 'acc 1.000, Laplace 0.800', true), lv('Temp = Hot', '', '2, 0', 'acc 1.000, Laplace 0.750'), lv(L2s('tie-break', 'tie-break'), L2s('same accuracy → Laplace', 'ore accuracy → Laplace'), 'Humidity = High', '0.800 > 0.750', true)], cap: ['Step 2, only inside the 5 Sunny days: Humidity = High and Temp = Hot are both perfect. Laplace prefers the one with more evidence: <b>Humidity = High</b> (3 of 3).', 'Step 2, 5 Sunny days-kulla mattum: Humidity = High, Temp = Hot rendum perfect. Laplace adhiga evidence irukuradha prefer pannum: <b>Humidity = High</b> (3-la 3).'] },
      { pic: ruleBox({ Outlook: 'Sunny', Humidity: 'High' }, 'No'), on: 3, vars: [lv('rule', L2s('found by top-down search', 'top-down search kandupidichadhu'), 'Sunny ∧ High → No', '', true), lv('p, n', '', '3, 0', 'D1, D2, D8'), lv('Laplace', '', '0.800', '4 ÷ 5')], cap: ['n = 0, so the top-down search stops: IF Outlook = Sunny AND Humidity = High THEN No.', 'n = 0, so top-down search nikkum: IF Outlook = Sunny AND Humidity = High THEN No.'] },
      { pic: ruleBox(D9, 'Yes') + drops(D9, 'Yes'), on: [4, 5], vars: [lv('rule', L2s('the most specific rule for D9', 'D9-ku romba specific rule'), 'Sunny ∧ Cool ∧ Normal ∧ Weak', '', true), lv('p, n', '', '1, 0', L2s('covers only D9', 'D9 mattum'))], cap: ['Bottom-up starts from one Yes day, D9, with all four of its values: it covers only D9 (1 of 1). Below: what each single drop would give.', 'Bottom-up oru Yes day, D9-la, adhoda naalu values-oda start aagum: D9 mattum cover (1-la 1). Keezha: ovvoru single drop-um enna kudukkum.'] },
      { pic: ruleBox({ Temp: 'Cool', Humidity: 'Normal', Wind: 'Weak' }, 'Yes') + drops({ Temp: 'Cool', Humidity: 'Normal', Wind: 'Weak' }, 'Yes'), on: 6, vars: [lv(L2s('dropped', 'drop aanadhu'), '', 'Outlook', L2s('n stays 0', 'n 0-laye irukku'), true), lv('p, n', '', '2, 0', 'D5, D9')], cap: ['Drop Outlook: Cool ∧ Normal ∧ Weak now covers D5 and D9, both Yes. Still no mistake, so keep the drop.', 'Outlook drop: Cool ∧ Normal ∧ Weak ippo D5, D9-a cover pannum, rendum Yes. Innum mistake illa, so drop-a vechukkonga.'] },
      { pic: ruleBox({ Humidity: 'Normal', Wind: 'Weak' }, 'Yes') + drops({ Humidity: 'Normal', Wind: 'Weak' }, 'Yes'), on: [6, 7], vars: [lv(L2s('dropped', 'drop aanadhu'), '', 'Temp', L2s('n stays 0', 'n 0-laye irukku'), true), lv('p, n', '', '4, 0', 'D5, D9, D10, D13'), lv(L2s('next drops', 'adutha drops'), '', 'Weak (6, 2) · Normal (6, 1)', L2s('both add mistakes → stop', 'rendum mistakes add pannum → stop'), true)], cap: ['Drop Temp: Normal ∧ Weak covers 4 days, all Yes. Dropping either remaining condition would add mistakes, so the bottom-up search stops: IF Humidity = Normal AND Wind = Weak THEN Yes (Laplace 5/6 = 0.833).', 'Temp drop: Normal ∧ Weak 4 days cover, ellam Yes. Meedhi irukura endha condition-a drop pannaalum mistakes varum, so bottom-up search nikkum: IF Humidity = Normal AND Wind = Weak THEN Yes (Laplace 5/6 = 0.833).'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The two searches', 'Rendu searches'), speed: 3400 });
  },

  /* code trace: stats() on 5 loan rows with the rule Credit = Good → Yes */
  codetrace(el){
    const driver = ['', 'rule = {"if": {"Credit": "Good"}, "then": "Yes"}', 'p, n = stats(rule, rows5)      # A1, A4, A7, A9, A10', 'print(p, n)'];
    const code = PY_COVERS.split('\n').concat([''], PY_STATS.split('\n'), driver).map(esc);
    const L = { cdef: 0, cfor: 1, cif: 2, cfalse: 3, ctrue: 4, sdef: 6, init: 7, loop: 8, ifcov: 9, ifcls: 10, pinc: 11, els: 12, ninc: 13, ret: 14, rule: 16, call: 17, print: 18 };
    const R5 = ['A1', 'A4', 'A7', 'A9', 'A10'].map(d => LOAN.find(r => r.d === d));
    const pic = (cur, p, n, out) => `<table class="t mini"><tr><th>#</th><th>Income</th><th>Credit</th><th>Property</th><th>class</th></tr>${R5.map(r => `<tr${r.d === cur ? ' style="background:#fff7e6;font-weight:700"' : ''}><td>${r.d}</td><td>${r.Income}</td><td${r.Credit === 'Good' ? ' style="color:#2e44b8"' : ''}>${r.Credit}</td><td>${r.Property}</td><td><b style="color:${yc(r.y)}">${r.y}</b></td></tr>`).join('')}</table><div style="display:flex;gap:10px;margin-top:8px"><span style="padding:4px 12px;border-radius:8px;background:#e6f4f1;border:2px solid #0f766e">p = ${p}</span><span style="padding:4px 12px;border-radius:8px;background:#fde8e7;border:2px solid #c9403a">n = ${n}</span></div>${out ? `<div class="lhead">Output</div><div class="out">${esc(out)}</div>` : ''}`;
    const frames = [];
    let p = 0, n = 0;
    const F = (on, cur, vars, cap, out) => frames.push({ on, pic: pic(cur, p, n, out), vars, cap });
    const pv = hot => [lv('p', L2s('covered and class Yes', 'cover aagi class Yes'), String(p), '', hot === 'p'), lv('n', L2s('covered but another class', 'cover aagi vera class'), String(n), '', hot === 'n')];
    F(L.rule, null, [lv('rule', L2s('one condition, class Yes', 'oru condition, class Yes'), '{"Credit": "Good"} → "Yes"', 'written in the code', true)], ['The rule is a dictionary: one condition (Credit = Good) and the class Yes.', 'Rule oru dictionary: oru condition (Credit = Good), class Yes.']);
    F(L.call, null, [lv('rows5', L2s('the 5 applications', '5 applications'), 'A1, A4, A7, A9, A10', '', true)], ['Call <code>stats(rule, rows5)</code> with 5 applications.', '5 applications-oda <code>stats(rule, rows5)</code> call.']);
    F(L.init, null, pv('p'), ['Both counters start at 0.', 'Rendu counters-um 0-la start.']);
    R5.forEach(r => {
      const cv = r.Credit === 'Good';
      F(L.loop, r.d, [lv('row', L2s('the application handled now', 'ippo handle aagura application'), r.d, `${r.Income}, ${r.Credit}, ${r.Property}, ${r.y}`, true)].concat(pv()), [`The loop takes <b>${r.d}</b>.`, `Loop <b>${r.d}</b>-a edukkudhu.`]);
      F(L.cfor, r.d, [lv('attr, val', L2s('the condition being checked', 'check aagura condition'), '"Credit", "Good"', 'rule["if"].items()', true), lv('row[attr]', '', `"${r.Credit}"`, r.d)], [`Inside <code>covers</code>: the only condition is Credit = Good; ${r.d} has Credit = ${r.Credit}.`, `<code>covers</code>-kulla: ore condition Credit = Good; ${r.d}-la Credit = ${r.Credit}.`]);
      F(L.cif, r.d, [lv('row[attr] != val', L2s('does the condition fail?', 'condition fail aagudha?'), cv ? 'False' : 'True', `"${r.Credit}" != "Good"`, true)], [cv ? 'Good equals Good, so the condition holds; the loop has no more conditions.' : `${r.Credit} is not Good: the condition fails.`, cv ? 'Good = Good, so condition true; loop-la vera conditions illa.' : `${r.Credit} Good illa: condition fail.`]);
      if (!cv){
        F(L.cfalse, r.d, [lv('covers(...)', L2s('returned value', 'return aana value'), 'False', L2s('first wrong condition', 'first thappaana condition'), true)].concat(pv()), [`<code>return False</code> at once: ${r.d} is <b>not covered</b>. Back in stats, the <code>if</code> is skipped: p and n do not change.`, `Udane <code>return False</code>: ${r.d} <b>cover aagala</b>. stats-la <code>if</code> skip: p, n maaradhu.`]);
        return;
      }
      F(L.ctrue, r.d, [lv('covers(...)', L2s('returned value', 'return aana value'), 'True', L2s('all conditions held', 'ella conditions-um true'), true)], [`All conditions held: <code>return True</code>. ${r.d} is covered.`, `Ella conditions-um true: <code>return True</code>. ${r.d} cover aagudhu.`]);
      F([L.ifcov, L.ifcls], r.d, [lv('row["class"] == rule["then"]', L2s('right class?', 'correct class-aa?'), r.y === 'Yes' ? 'True' : 'False', `"${r.y}" == "Yes"`, true)], [`Compare the class: ${r.d} is ${r.y}, the rule says Yes.`, `Class compare: ${r.d} ${r.y}, rule Yes sollum.`]);
      if (r.y === 'Yes'){ p++; F(L.pinc, r.d, pv('p'), [`Right: <b>p = ${p}</b>.`, `Correct: <b>p = ${p}</b>.`]); }
      else { n++; F([L.els, L.ninc], r.d, pv('n'), [`Covered but wrong (the application was rejected): <b>n = ${n}</b>.`, `Cover aanadhu aana thappu (application reject aanadhu): <b>n = ${n}</b>.`]); }
    });
    F(L.ret, null, pv().concat([lv('return', '', '(2, 1)', 'p, n', true)]), ['The loop is over: <code>return p, n</code> gives (2, 1).', 'Loop mudinjudhu: <code>return p, n</code> (2, 1) kudukkum.']);
    F(L.print, null, [lv('accuracy', 'p / (p + n)', '0.667', '2 ÷ 3', true), lv('Laplace', '(p + 1) / (p + n + 2)', '0.600', '3 ÷ 5', true)], ['Printed: 2 1. From these: accuracy 2/3 = 0.667, Laplace 3/5 = 0.600.', 'Print aanadhu: 2 1. Idhula irundhu: accuracy 2/3 = 0.667, Laplace 3/5 = 0.600.'], '2 1');
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2400 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['A rule', R`r:\ (A_1 = v_1) \wedge \cdots \wedge (A_j = v_j) \Rightarrow y = c`, 'IF a conjunction of literals (antecedent) THEN a class (consequent).'],
  ['Coverage', R`\text{coverage}(r) = \frac{p + n}{N}`, 'Share of all N examples on which the rule fires.'],
  ['Accuracy (confidence)', R`\text{acc}(r) = \frac{p}{p + n}`, 'p = covered examples of the rule\'s class, n = covered examples of other classes.'],
  ['Laplace estimate', R`\text{Laplace}(r) = \frac{p + 1}{p + n + k}`, 'k = number of classes; small rules are pulled towards 1/k.'],
  ['m-estimate', R`m\text{-est}(r) = \frac{p + m P_0}{p + n + m}`, 'P0 = prior of the rule\'s class; m = k and P0 = 1/k give Laplace.'],
  ['Decision list', R`\hat{y}(x) = c_{i^*},\ i^* = \min\{i : r_i \text{ covers } x\};\ \text{none} \Rightarrow c_{\text{default}}`, 'The first rule that fires answers; otherwise the default rule.'],
  ['Tree to rules', R`\#\text{rules} = \#\text{leaves},\quad \text{body} = \bigwedge_{\text{edges}} (A = v)`, 'One rule per root-to-leaf path.'],
  ['Test accuracy', R`\text{acc}_{test} = \frac{\#\text{correct on unseen examples}}{\#\text{test examples}}`, 'The fair estimate of how the rules will do on new data.'],
];
const PH_TG = {
  'IF a conjunction of literals (antecedent) THEN a class (consequent).': `IF literals-oda conjunction (antecedent) THEN oru class (consequent).`,
  'Share of all N examples on which the rule fires.': `Ella N examples-la rule fire aagura share.`,
  'p = covered examples of the rule\'s class, n = covered examples of other classes.': `p = rule class-oda covered examples, n = vera class covered examples.`,
  'k = number of classes; small rules are pulled towards 1/k.': `k = classes ennikkai; chinna rules 1/k pakkam izhukkapadum.`,
  'P0 = prior of the rule\'s class; m = k and P0 = 1/k give Laplace.': `P0 = rule class prior; m = k, P0 = 1/k-na Laplace varum.`,
  'The first rule that fires answers; otherwise the default rule.': `First fire aagura rule answer sollum; illaatti default rule.`,
  'One rule per root-to-leaf path.': `Ovvoru root-to-leaf path-kkum oru rule.`,
  'The fair estimate of how the rules will do on new data.': `Pudhu data-la rules epdi irukkum nu solra fair estimate.`,
};

LESSONS.push({
 num: 20, co: 'CO2', k: 'K2', title: 'Rule induction',
 sub: 'Read, write and measure IF–THEN rules (coverage, accuracy, Laplace), use rule sets and decision lists, turn a tree into rules, and evaluate rules on a test set, by hand and in Python',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
