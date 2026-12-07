/* Topic 23 · Association rules: support, confidence, lift (Unit II · Rule-based learning · CO2) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ---------- data: Selvi akka's kirana shop, 10 bills ---------- */
const ITEMS = ['Bread', 'Milk', 'Eggs', 'Tea', 'Sugar', 'Biscuits'];
const BILLS = [
  ['Bread', 'Milk', 'Eggs'],
  ['Bread', 'Milk'],
  ['Milk', 'Tea', 'Sugar'],
  ['Bread', 'Milk', 'Tea', 'Sugar'],
  ['Tea', 'Sugar', 'Biscuits'],
  ['Bread', 'Eggs'],
  ['Milk', 'Tea', 'Sugar', 'Biscuits'],
  ['Bread', 'Milk', 'Biscuits'],
  ['Milk', 'Tea', 'Biscuits'],
  ['Bread', 'Milk', 'Eggs', 'Sugar'],
];
const N = BILLS.length;
const ICON = { Bread: '🍞', Milk: '🥛', Eggs: '🥚', Tea: '🍵', Sugar: '🍚', Biscuits: '🍪' };
const COL = { Bread: '#b45309', Milk: '#2e44b8', Eggs: '#a16207', Tea: '#0f766e', Sugar: '#6d4bc2', Biscuits: '#c9403a' };
const ord = X => ITEMS.filter(i => X.includes(i));                    // items in shop order
const sig = X => BILLS.filter(b => X.every(i => b.includes(i))).length; // support count σ(X)
const sup = X => sig(X) / N;                                          // support s(X)
const uni = (X, Y) => ord([...new Set([...X, ...Y])]);
const confOf = (X, Y) => sig(X) ? sig(uni(X, Y)) / sig(X) : 0;
const liftOf = (X, Y) => sup(Y) ? confOf(X, Y) / sup(Y) : 0;
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const fr = (a, b) => `\\tfrac{${a}}{${b}}`;
const setTex = X => `\\{\\text{${ord(X).join(', ')}}\\}`;
const setTxt = X => `{${ord(X).join(', ')}}`;
const combos = (arr, k) => k === 0 ? [[]] : arr.flatMap((x, i) => combos(arr.slice(i + 1), k - 1).map(c => [x, ...c]));
const ALLSETS = [1, 2, 3, 4, 5, 6].flatMap(k => combos(ITEMS, k));    // all 63 non-empty itemsets
const SEEN = ALLSETS.filter(X => sig(X) > 0);                          // the ones that appear in at least one bill
const freqAt = minsup => ALLSETS.filter(X => sig(X) >= minsup * N - 1e-9);
const rulesFrom = freq => freq.filter(Z => Z.length > 1).flatMap(Z => [1, 2, 3].filter(r => r < Z.length).flatMap(r => combos(Z, r).map(X => { const Y = Z.filter(i => !X.includes(i)); return { X, Y, Z, s: sup(Z), c: confOf(X, Y), l: liftOf(X, Y), lev: sup(Z) - sup(X) * sup(Y) }; })));
const RULES30 = rulesFrom(freqAt(0.3));                                // 20 rules from the 14 frequent itemsets
const zoneLift = l => l > 1.05 ? 'ok' : l >= 0.95 ? 'mid' : 'bad';   // positive / about independent / negative
const chip = (i, hot) => `<span style="display:inline-block;padding:1px 7px;margin:1px;border-radius:10px;font-size:.85em;border:1.5px solid ${COL[i]};color:${hot === false ? '#98a2b3' : COL[i]};background:${hot ? COL[i] + '22' : '#fff'};${hot === false ? 'opacity:.45;' : ''}font-weight:${hot ? 700 : 500}">${ICON[i]} ${i}</span>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });

/* the 10 bills as a one-hot table; hi = bills to light, cols = columns to light */
const billTable = (hi, cols, mark) => `<table class="t mini"><tr><th>${L2s('Bill', 'Bill')}</th>${ITEMS.map(i => `<th${cols && cols.includes(i) ? ' style="color:#b45309"' : ''}>${ICON[i]} ${i}</th>`).join('')}${mark ? `<th>${mark}</th>` : ''}</tr>${BILLS.map((b, k) => `<tr${hi && hi.includes(k) ? ' style="background:#fff7e6;font-weight:700"' : ''}><td>T${k + 1}</td>${ITEMS.map(i => `<td style="text-align:center${cols && cols.includes(i) && b.includes(i) ? ';color:#b45309' : ''}">${b.includes(i) ? '✔' : ''}</td>`).join('')}${mark ? `<td>${hi && hi.includes(k) ? '✔' : ''}</td>` : ''}</tr>`).join('')}</table>`;
const BILL_LIST = `<table class="t"><tr><th>${L2s('Bill', 'Bill')}</th><th>${L2s('Items bought (one transaction)', 'Vaangina items (oru transaction)')}</th></tr>${BILLS.map((b, k) => `<tr><td>T${k + 1}</td><td>${b.map(i => chip(i)).join(' ')}</td></tr>`).join('')}</table>`;
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const RULE_ROWS = (rs, minconf) => rs.map(r => `<tr${minconf !== undefined && r.c >= minconf - 1e-9 ? '' : minconf !== undefined ? ' style="opacity:.55"' : ''}><td>${setTxt(r.X)} → ${setTxt(r.Y)}</td><td>${f2(r.s)}</td><td>${f4(r.c)}</td><td>${f4(r.l)}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[zoneLift(r.l)]}</td></tr>`).join('');

/* ---------- Python pieces shared by the examples and tasks ---------- */
const PY_BILLS = `transactions = [
    ["Bread", "Milk", "Eggs"],             # T1
    ["Bread", "Milk"],                     # T2
    ["Milk", "Tea", "Sugar"],              # T3
    ["Bread", "Milk", "Tea", "Sugar"],     # T4
    ["Tea", "Sugar", "Biscuits"],          # T5
    ["Bread", "Eggs"],                     # T6
    ["Milk", "Tea", "Sugar", "Biscuits"],  # T7
    ["Bread", "Milk", "Biscuits"],         # T8
    ["Milk", "Tea", "Biscuits"],           # T9
    ["Bread", "Milk", "Eggs", "Sugar"],    # T10
]
T = [set(t) for t in transactions]
N = len(T)`;
const PY_TRACE = `T = [{"Tea", "Sugar"}, {"Tea", "Milk"},
     {"Tea", "Sugar", "Milk"}, {"Milk"}]

def support(X, T):
    count = 0
    for t in T:
        if X <= t:
            count = count + 1
    return count / len(T)

X, Y = {"Tea"}, {"Sugar"}
s_xy = support(X | Y, T)
s_x = support(X, T)
conf = s_xy / s_x
lift = conf / support(Y, T)
print(s_xy, s_x, round(conf, 3), round(lift, 3))`;

/* ---------- Real life first: Selvi akka's bill book ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? Selvi akka\'s bill book', b: `
    <p class="big">Selvi akka runs a small <b>kirana shop</b> near a college in Tiruchi. Every evening she looks at the day's bills. One day she notices: <b>"Whoever buys tea powder usually buys sugar too."</b></p>
    <div class="story2"><div>
      <p>She checks the last 10 bills:</p>
      <ul class="pts">
        <li>5 bills have <b>tea powder</b>; 4 of those 5 also have <b>sugar</b> (80%).</li>
        <li>Only half of all bills (5 of 10) have sugar. So tea buyers take sugar <b>much more often</b> than an average customer.</li>
        <li>She moves the sugar packets <b>next to</b> the tea powder and offers "tea + sugar combo" in the morning. Sales go up.</li>
      </ul></div>
      <div>${BILL_LIST}</div></div>
    <div class="remember"><b>This is association rule mining:</b> from a pile of bills, find statements like <b>"tea → sugar"</b> ("if a bill has tea, it probably has sugar"), and measure how often (<b>support</b>), how reliably (<b>confidence</b>) and how much more than chance (<b>lift</b>).</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🛒 <b>Supermarket</b>: which items to keep side by side, which combos to offer</div><div>📦 <b>Shopping apps</b>: "frequently bought together"</div><div>🏥 <b>Hospital records</b>: symptoms that appear together</div><div>🎬 <b>OTT / music</b>: people who watched A also watched B</div></div>`,
  tb: `
    <p class="big">Selvi akka Tiruchi-la oru college pakkatthula chinna <b>kirana kadai</b> nadathuraanga. Daily saayangaalam andha naal bills-a paappaanga. Oru naal kavanichaanga: <b>"Tea powder vaangura aalunga perumbaalum sugar-um vaanguraanga."</b></p>
    <div class="story2"><div>
      <p>Kadaisi 10 bills-a check panraanga:</p>
      <ul class="pts">
        <li>5 bills-la <b>tea powder</b> irukku; andha 5-la 4-la <b>sugar</b>-um irukku (80%).</li>
        <li>Mottha bills-la paadhi (10-la 5) dhaan sugar irukku. So tea vaangravanga oru saadharana customer-a vida <b>romba adhigama</b> sugar edukkuraanga.</li>
        <li>Sugar packets-a tea powder <b>pakkatthula</b> vekkuraanga, kaalaila "tea + sugar combo" kudukkuraanga. Sales yerudhu.</li>
      </ul></div>
      <div>${BILL_LIST}</div></div>
    <div class="remember"><b>Idhu dhaan association rule mining:</b> bills kuviyal-la irundhu <b>"tea → sugar"</b> ("bill-la tea irundha, sugar-um irukka chance adhigam") maadhiri statements kandupidichu, evlo adikkadi (<b>support</b>), evlo nambagama (<b>confidence</b>), chance-a vida evlo adhigam (<b>lift</b>) nu measure panradhu.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🛒 <b>Supermarket</b>: endha items-a pakkam pakkam vekkanum, endha combos kudukkanum</div><div>📦 <b>Shopping apps</b>: "frequently bought together"</div><div>🏥 <b>Hospital records</b>: serndhu varra symptoms</div><div>🎬 <b>OTT / music</b>: A paathavanga B-um paathaanga</div></div>`,
  help: { say: 'Selvi akka compares two numbers: how often tea buyers take sugar (4 of 5) and how often anybody takes sugar (5 of 10). The rule is interesting because the first is bigger than the second.',
    words: [['Transaction', L2s('one bill: the set of items bought together', 'oru bill: serndhu vaangina items set')], ['Rule', L2s('"if X is in the bill, then Y is likely in the bill too"', '"bill-la X irundha, Y-um irukka chance adhigam"')]],
    steps: [['Bills with tea:', R`\sigma(\text{Tea}) = 5`], ['Bills with tea and sugar:', R`\sigma(\text{Tea, Sugar}) = 4`], ['Share of tea bills that also have sugar (confidence):', R`\tfrac{4}{5} = 0.8`], ['Share of all bills that have sugar:', R`\tfrac{5}{10} = 0.5`], ['How many times more likely than an average bill (lift):', R`\tfrac{0.8}{0.5} = 1.6`]],
    answer: 'Tea buyers take sugar 1.6 times as often as an average customer: a real, useful pattern.',
    tg: { say: 'Selvi akka rendu numbers-a compare panraanga: tea vaangravanga evlo thadava sugar edukkuraanga (5-la 4), yaar vaanginaalum evlo thadava sugar (10-la 5). Mudhal number periyadhaa irukkuradhaala dhaan indha rule interesting.',
      steps: ['Tea irukura bills:', 'Tea-um sugar-um irukura bills:', 'Tea bills-la sugar-um irukura pangu (confidence):', 'Ella bills-la sugar irukura pangu:', 'Saadharana bill-a vida evlo madangu adhigam (lift):'],
      answer: 'Tea vaangravanga saadharana customer-a vida 1.6 madangu adhigama sugar edukkuraanga: nijamaana, useful pattern.' } },
  check: { q: 'Of the 5 tea bills, 4 have sugar. Of all 10 bills, 5 have sugar. What does this tell Selvi akka?', opts: [['Tea buyers take sugar more often than customers in general', 'Tea vaangravanga mathavangala vida adhigama sugar edukkuraanga'], ['Tea and sugar have nothing to do with each other', 'Tea-kkum sugar-kkum sambandham illa'], ['Every sugar buyer buys tea', 'Sugar vaangura ellarum tea vaanguraanga']], ans: 0,
    why: '80% of tea bills have sugar, but only 50% of all bills do. Knowing "tea is in the bill" raises the chance of sugar from 0.5 to 0.8.', hint: 'Compare 4/5 with 5/10.',
    tg: { q: '5 tea bills-la 4-la sugar irukku. Mottha 10 bills-la 5-la sugar. Idhu Selvi akka-kku enna solludhu?', why: 'Tea bills-la 80%-la sugar, aana ella bills-la 50% dhaan. "Bill-la tea irukku" nu therinja sugar chance 0.5-la irundhu 0.8-ku yerudhu.', hint: '4/5-a 5/10-oda compare pannunga.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`X \subseteq t`, 'X <= t', 'every item of X is in the bill t (subset test)', 'X-oda ella items-um bill t-la irukku (subset test)'],
  ['#0f766e', R`\sigma(X) = |\{t \in T : X \subseteq t\}|`, 'sum(1 for t in T if X <= t)', 'support count: number of bills that contain X', 'support count: X irukura bills ennikkai'],
  ['#0f766e', R`s(X) = \sigma(X) / N`, 'support(X) = count / len(T)', 'support: the fraction of bills that contain X', 'support: X irukura bills-oda fraction'],
  ['#6d4bc2', R`X \cup Y`, 'X | Y', 'the union: all items of the rule together', 'union: rule-oda ella items-um serndhu'],
  ['#c9403a', R`X \cap Y = \varnothing`, 'X.isdisjoint(Y)', 'antecedent and consequent share no item', 'antecedent, consequent-ku common item illa'],
  ['#d97706', R`c = s(X \cup Y)/s(X)`, 'conf = support(X | Y) / support(X)', 'confidence = P(Y | X)', 'confidence = P(Y | X)'],
  ['#b45309', R`\text{lift} = c / s(Y)`, 'lift = conf / support(Y)', 'how many times more likely than chance', 'chance-a vida evlo madangu adhigam'],
  ['#2e44b8', R`\binom{d}{k} \text{ itemsets of size } k`, 'combinations(items, k)', 'every k-itemset, one by one', 'ovvoru k-itemset-um, onnu onnaa'],
  ['#0f766e', R`s(X) = \text{mean of the one-hot column}`, 'df[cols].all(axis=1).mean()', 'one-hot table: support is a column mean', 'one-hot table: support = column mean'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every formula of this topic is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each formula with the Python line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru formula-vayum adha kandupidikkura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Why sets?</b> A bill is a <b>set</b> of items (order does not matter, no item twice). Python sets give the two operations we need for free: <code>X &lt;= t</code> ("is X inside the bill?") and <code>X | Y</code> ("all items of the rule"). Sets print in any order, so use <code>sorted(...)</code> before printing.', '<b>Yen sets?</b> Oru bill = items-oda <b>set</b> (order mukkiyam illa, ore item rendu thadava illa). Namakku venum rendu operations Python sets-la free-aa irukku: <code>X &lt;= t</code> ("X bill-kulla irukka?"), <code>X | Y</code> ("rule-oda ella items"). Sets endha order-layum print aagum, so print panradhukku munnaadi <code>sorted(...)</code> use pannunga.')}</div>`,
  help: { say: 'Support is a count divided by N; confidence is a ratio of two supports; lift divides the confidence by the support of Y. Each is one line of Python.',
    formula: [[R`\text{lift}(X \to Y) = \frac{s(X \cup Y)}{s(X)\, s(Y)}`, L2s('the three measures in one formula', 'moonu measures-um oru formula-la')]],
    steps: [['Subset test for one bill.', R`\{\text{Tea, Sugar}\} \subseteq T_4 \;\checkmark`], ['Count over all bills, then divide by N.', R`\sigma = 4,\quad s = \tfrac{4}{10} = 0.4`], ['Confidence from two supports.', R`c = \tfrac{0.4}{0.5} = 0.8`], ['Lift from the confidence.', R`\text{lift} = \tfrac{0.8}{0.5} = 1.6`]],
    answer: 'X <= t → count → ÷ N → ratio of supports → ÷ s(Y).',
    tg: { say: 'Support = oru count ÷ N; confidence = rendu supports-oda ratio; lift = confidence ÷ s(Y). Ovvonnum oru Python line.',
      steps: ['Oru bill-ku subset test.', 'Ella bills-layum count, appuram N-aal divide.', 'Rendu supports-la irundhu confidence.', 'Confidence-la irundhu lift.'],
      answer: 'X <= t → count → ÷ N → supports ratio → ÷ s(Y).' } },
  check: { q: 'Which Python expression is True when the bill <code>t</code> contains every item of <code>X</code>?', opts: ['<code>X in t</code>', '<code>X &lt;= t</code>', '<code>X == t</code>'], ans: 1,
    why: '<code>X &lt;= t</code> is the subset test: all items of X are in t (t may have more). <code>X in t</code> asks whether the set X itself is one element of t, and <code>X == t</code> needs the bill to be exactly X.', hint: 'The bill may contain extra items.',
    tg: { q: 'Bill <code>t</code>-la <code>X</code>-oda ella items-um irundha endha Python expression True aagum?', why: '<code>X &lt;= t</code> = subset test: X-oda ella items-um t-la irukku (t-la extra irukkalaam). <code>X in t</code> X set-e t-oda oru element-aa nu kekkum; <code>X == t</code>-ku bill sariyaa X-aa irukkanum.', hint: 'Bill-la extra items irukkalaam.' } } };

/* ---------- the slides ---------- */
const PAIRS = combos(ITEMS, 2);
const PAIR_TABLE = (en) => `<table class="t mini"><tr><th>${en ? '2-itemset' : '2-itemset'}</th><th>σ</th><th>s</th><th>${en ? 'frequent? (s ≥ 0.3)' : 'frequent-aa? (s ≥ 0.3)'}</th></tr>${PAIRS.map(P => `<tr${sig(P) >= 3 ? ' style="background:#e7f6ef;font-weight:700"' : ''}><td>${setTxt(P)}</td><td>${sig(P)}</td><td>${f2(sup(P))}</td><td>${sig(P) >= 3 ? '✅' : '—'}</td></tr>`).join('')}</table>`;
const SINGLE_TABLE = `<table class="t mini"><tr><th>1-itemset</th>${ITEMS.map(i => `<th>${ICON[i]} ${i}</th>`).join('')}</tr><tr><td>σ</td>${ITEMS.map(i => `<td>${sig([i])}</td>`).join('')}</tr><tr><td>s</td>${ITEMS.map(i => `<td>${f2(sup([i]))}</td>`).join('')}</tr></table>`;
const RULE_HEAD = (en) => `<tr><th>${en ? 'Rule' : 'Rule'}</th><th>s</th><th>c</th><th>lift</th><th>${en ? 'lift zone' : 'lift zone'}</th></tr>`;
const SIZE_ROWS = [1, 2, 3, 4, 5, 6, 10, 20].map(d => `<tr${d === 6 ? ' class="cur" style="background:#fff7e6;font-weight:700"' : ''}><td>${d}</td><td>${(2 ** d - 1).toLocaleString('en-IN')}</td><td>${(3 ** d - 2 ** (d + 1) + 1).toLocaleString('en-IN')}</td></tr>`).join('');

const SLIDES = [
  STORY_SLIDE,

  { k: 'The problem', t: 'From classification rules to association rules', b: `
    <p class="big">Topics 20 – 22 learned <b>classification rules</b>: IF conditions THEN <b>class</b>. The right-hand side was always the one fixed target column (Play = Yes, Loan = Approve). Association rules drop that restriction.</p>
    <table class="t"><tr><th></th><th>Classification rule (Topics 20 – 22)</th><th>Association rule (this topic)</th></tr>
      <tr><td>Example</td><td>IF Outlook = Sunny ∧ Humidity = High THEN Play = No</td><td>{Tea} → {Sugar}</td></tr>
      <tr><td>Right-hand side</td><td>always the <b>class</b> column</td><td><b>any item</b>; an item can be on the left in one rule and on the right in another</td></tr>
      <tr><td>Data</td><td>rows with attributes and a label</td><td><b>transactions</b> (baskets), no label at all</td></tr>
      <tr><td>Kind of learning</td><td>supervised (predict the label)</td><td><b>unsupervised</b> (discover patterns)</td></tr>
      <tr><td>Quality</td><td>accuracy / coverage on the class</td><td><b>support, confidence, lift</b></td></tr></table>
    <p style="margin:12px 0 4px"><b>Words we use in this topic</b> (each one is explained again, with a picture, before we use it):</p>
    <div class="glossary">
      <div><b>Market-basket analysis</b>Studying shop bills to find items that are bought together.</div>
      <div><b>Transaction</b>One bill (basket): the set of items bought together.</div>
      <div><b>Item, itemset</b>One product (Tea); a set of products ({Tea, Sugar}). A k-itemset has k items.</div>
      <div><b>Support</b>The fraction of all bills that contain an itemset.</div>
      <div><b>Frequent itemset</b>An itemset whose support is at least <b>minsup</b>, a threshold we choose.</div>
      <div><b>Association rule X → Y</b>"Bills with X tend to have Y"; X and Y share no item.</div>
      <div><b>Confidence</b>Of the bills with X, the fraction that also have Y: P(Y | X).</div>
      <div><b>Lift</b>Confidence divided by the support of Y: how much X raises the chance of Y.</div>
    </div>
    <div class="remember"><b>Our goal:</b> compute support, confidence and lift by hand for every rule of Selvi akka's 10 bills, understand when a "strong-looking" rule is misleading, count how many rules exist, and do all of it in Python.</div>`,
    tb: `
    <p class="big">Topics 20 – 22-la <b>classification rules</b> kathukittom: IF conditions THEN <b>class</b>. Right side eppovum fix-aana ore target column (Play = Yes, Loan = Approve). Association rules andha restriction-a edutthudum.</p>
    <table class="t"><tr><th></th><th>Classification rule (Topics 20 – 22)</th><th>Association rule (indha topic)</th></tr>
      <tr><td>Udhaaranam</td><td>IF Outlook = Sunny ∧ Humidity = High THEN Play = No</td><td>{Tea} → {Sugar}</td></tr>
      <tr><td>Right side</td><td>eppovum <b>class</b> column</td><td><b>endha item-um</b>; oru rule-la left-la irukura item innoru rule-la right-la varalaam</td></tr>
      <tr><td>Data</td><td>attributes + label irukura rows</td><td><b>transactions</b> (baskets), label-e illa</td></tr>
      <tr><td>Learning vagai</td><td>supervised (label predict)</td><td><b>unsupervised</b> (patterns kandupidi)</td></tr>
      <tr><td>Quality</td><td>class mela accuracy / coverage</td><td><b>support, confidence, lift</b></td></tr></table>
    <p style="margin:12px 0 4px"><b>Indha topic-la use panra words</b> (ovvonnaiyum use panradhukku munnaadi picture-oda thirumba explain pannuvom):</p>
    <div class="glossary">
      <div><b>Market-basket analysis</b>Serndhu vaangura items kandupidikka kadai bills-a study panradhu.</div>
      <div><b>Transaction</b>Oru bill (basket): serndhu vaangina items set.</div>
      <div><b>Item, itemset</b>Oru porul (Tea); porutkal set ({Tea, Sugar}). k-itemset-la k items.</div>
      <div><b>Support</b>Oru itemset irukura bills-oda fraction (ella bills-layum).</div>
      <div><b>Frequent itemset</b>Support ≥ <b>minsup</b> (naama choose panra threshold) irukura itemset.</div>
      <div><b>Association rule X → Y</b>"X irukura bills-la Y-um irukkum"; X, Y-ku common item illa.</div>
      <div><b>Confidence</b>X irukura bills-la Y-um irukura fraction: P(Y | X).</div>
      <div><b>Lift</b>Confidence ÷ Y-oda support: X, Y-oda chance-a evlo yeththudhu.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> Selvi akka-voda 10 bills-la ovvoru rule-kkum support, confidence, lift kaila kandupidikkanum; "strong-aa theriyura" rule eppo emaathum nu purinjukkanum; evlo rules irukku nu ennanum; idhellaam Python-la pannanum.</div>`,
    help: { say: 'Classification rules always predict the class. Association rules have no class: any item may appear on either side, and we judge a rule by how often and how reliably it holds.',
      words: [['Antecedent', L2s('the left side X of a rule (the "if" part)', 'rule-oda left side X ("if" part)')], ['Consequent', L2s('the right side Y of a rule (the "then" part)', 'rule-oda right side Y ("then" part)')], ['Unsupervised', L2s('learning without a label column', 'label column illaama learning')]],
      steps: [['A classification rule from Topic 20 – 22 has the class on the right.', R`\text{IF } A_1 = v_1 \wedge A_2 = v_2 \text{ THEN } \text{class} = c`], ['An association rule has items on both sides.', R`\{\text{Tea}\} \to \{\text{Sugar}\}`], ['The same item can switch sides in another rule.', R`\{\text{Sugar}\} \to \{\text{Tea}\}`], ['The two sides never share an item.', R`X \cap Y = \varnothing`]],
      answer: 'Association rules: no target column, items on both sides, judged by support, confidence and lift.',
      tg: { say: 'Classification rules eppovum class-a predict pannum. Association rules-la class illa: endha item-um endha side-layum varalaam; rule evlo adikkadi, evlo nambagama work aagudhu nu vechu judge pannrom.',
        steps: ['Topic 20 – 22 classification rule-la right side-la class.', 'Association rule-la rendu side-layum items.', 'Ore item innoru rule-la side maaralaam.', 'Rendu sides-kkum common item eppovum illa.'],
        answer: 'Association rules: target column illa, rendu side-layum items, support, confidence, lift-aal judge.' } } },

  { k: 'New word', t: 'Transaction, item, itemset, k-itemset', b: `
    ${wordBox('Itemset', 'A <b>transaction</b> is one bill. An <b>item</b> is one product. An <b>itemset</b> is any group of products, for example {Tea, Sugar}. If it has k products it is a <b>k-itemset</b>.', `Items ${T(R`I = \{i_1, \ldots, i_d\}`)} (here ${T('d = 6')}). A transaction ${T(R`t \subseteq I`)}. An itemset ${T(R`X \subseteq I,\ X \ne \varnothing`)}; ${T(R`|X| = k`)} → k-itemset. A bill with m items contains ${T(R`2^m - 1`)} itemsets.`, 'The shop data is a list of sets. Every pattern we look for is an itemset; every rule is built from one itemset split into two parts.', { plain: 'Oru <b>transaction</b> = oru bill. Oru <b>item</b> = oru porul. <b>Itemset</b> = endha porutkal group-um, udhaaranam {Tea, Sugar}. k porutkal irundha adhu <b>k-itemset</b>.', ml: 'Kadai data = sets-oda list. Naama thedura ovvoru pattern-um oru itemset; ovvoru rule-um oru itemset-a rendu part-aa pirichu varudhu.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> one bill and the itemsets hidden inside it. <b>Left:</b> the working. <b>Right:</b> every value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> oru bill, adhukulla olinjirukura itemsets. <b>Left:</b> working. <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.')}</p>
    <div class="anim" data-anim="basket"></div>`,
    help: { say: 'A bill is a set of items. Every non-empty group of items inside the bill is an itemset that the bill "contains". Bill T1 = {Bread, Milk, Eggs} contains 7 itemsets.',
      words: [['Transaction t', L2s('one bill, written as a set', 'oru bill, set-aa ezhudhunadhu')], ['k-itemset', L2s('an itemset with exactly k items', 'sariyaa k items irukura itemset')], ['Contains', L2s('X ⊆ t: all items of X are in the bill', 'X ⊆ t: X-oda ella items-um bill-la irukku')]],
      formula: [[R`\#\{X : \varnothing \ne X \subseteq t\} = 2^{|t|} - 1`, L2s('itemsets contained in one bill', 'oru bill-kulla irukura itemsets')]],
      steps: [['Bill T1 has 3 items.', R`t = \{\text{Bread, Milk, Eggs}\},\ |t| = 3`], ['1-itemsets inside it.', R`\binom31 = 3`], ['2-itemsets inside it.', R`\binom32 = 3`], ['3-itemsets inside it.', R`\binom33 = 1`], ['Total (each item is either in or out, minus the empty set).', R`3 + 3 + 1 = 7 = 2^3 - 1`]],
      answer: 'T1 contains 7 itemsets; the whole shop (d = 6 items) has 2⁶ − 1 = 63 possible itemsets.',
      tg: { say: 'Oru bill = items set. Bill-kulla irukura ovvoru empty-illaadha items group-um bill "contain" panra oru itemset. Bill T1 = {Bread, Milk, Eggs}-la 7 itemsets.',
        steps: ['Bill T1-la 3 items.', 'Adhukulla 1-itemsets.', 'Adhukulla 2-itemsets.', 'Adhukulla 3-itemsets.', 'Mottham (ovvoru item-um ulla illa veliya, empty set-a kazhichu).'],
        answer: 'T1-la 7 itemsets; mottha kadai-la (d = 6 items) 2⁶ − 1 = 63 possible itemsets.' } } },

  { k: 'New word', t: 'Support count σ(X) and support s(X)', b: `
    ${wordBox('Support', 'Count the bills that contain <b>all</b> the items of X: that is the <b>support count</b> σ(X). Divide by the number of bills: that is the <b>support</b> s(X), a number between 0 and 1.', `${T(R`\sigma(X) = |\{\, t \in T : X \subseteq t \,\}|`)}, ${T(R`s(X) = \dfrac{\sigma(X)}{N}`)}. It is the probability ${T(R`P(X)`)} that a random bill contains X (Topic 2).`, 'Support says how <b>common</b> a pattern is. Rare patterns are not worth a shelf change, and they may be pure chance.', { plain: 'X-oda <b>ella</b> items-um irukura bills-a ennunga: adhu <b>support count</b> σ(X). Mottha bills-aal divide pannunga: adhu <b>support</b> s(X), 0-kkum 1-kkum naduvula oru number.', ml: 'Support oru pattern evlo <b>common</b> nu sollum. Rare patterns-ku shelf maathura alavukku value illa, adhu verum chance-aavum irukkalaam.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Watch the scanner go through the 10 bills and count the ones that contain {Tea, Sugar}. A bill counts only if it has <b>both</b>.', '10 bills-layum scanner pogi {Tea, Sugar} irukura bills-a ennuradha paarunga. <b>Rendum</b> irundha dhaan bill count aagum.')}</p>
    <div class="anim" data-anim="support"></div>`,
    help: { say: 'Support is "favourable bills ÷ all bills", the classical probability of Topic 2 with bills as outcomes. A bigger itemset can never have a bigger support, because a bill that contains it also contains every part of it.',
      words: [['σ (sigma)', L2s('support count: how many bills contain X', 'support count: evlo bills-la X irukku')], ['N', L2s('total number of bills', 'mottha bills ennikkai')], ['s(X)', L2s('support: σ(X) ÷ N', 'support: σ(X) ÷ N')]],
      formula: [[R`s(X) = \frac{\sigma(X)}{N} = P(X)`, L2s('support is a probability', 'support oru probability')], [R`X \subseteq Z \Rightarrow s(Z) \le s(X)`, L2s('adding items can only lower the support', 'items serkka serkka support korayum illa same-aa irukkum')]],
      symbols: [[T(R`\sigma(X)`), L2s('bills containing X', 'X irukura bills'), '4 for {Tea, Sugar}'], [T('N'), L2s('all bills', 'ella bills'), '10']],
      steps: [['Bills with Tea: T3, T4, T5, T7, T9.', R`\sigma(\text{Tea}) = 5,\ s = 0.5`], ['Bills with Sugar: T3, T4, T5, T7, T10.', R`\sigma(\text{Sugar}) = 5,\ s = 0.5`], ['Bills with both: T3, T4, T5, T7.', R`\sigma(\text{Tea, Sugar}) = 4`], ['Support.', R`s(\text{Tea, Sugar}) = \tfrac{4}{10} = 0.4`], ['Check the rule "bigger set, smaller support".', R`0.4 \le \min(0.5,\ 0.5)`]],
      answer: 's({Tea, Sugar}) = 0.4: 40% of the bills contain both.',
      tg: { say: 'Support = "favourable bills ÷ ella bills", Topic 2-la paatha classical probability, bills dhaan outcomes. Periya itemset-ku support eppovum adhigam aagaadhu: adha contain panra bill adhoda ovvoru part-ayum contain pannum.',
        steps: ['Tea irukura bills: T3, T4, T5, T7, T9.', 'Sugar irukura bills: T3, T4, T5, T7, T10.', 'Rendum irukura bills: T3, T4, T5, T7.', 'Support.', '"Periya set, chinna support" rule check.'],
        answer: 's({Tea, Sugar}) = 0.4: 40% bills-la rendum irukku.' } },
    check: { q: 'In the 10 bills, how many contain {Milk, Biscuits}, and what is its support?', opts: [['3 bills, s = 0.3', '3 bills, s = 0.3'], ['4 bills, s = 0.4', '4 bills, s = 0.4'], ['8 bills, s = 0.8', '8 bills, s = 0.8']], ans: 0,
      why: 'Biscuits are in T5, T7, T8, T9; of these, Milk is in T7, T8, T9 (not T5). So σ = 3 and s = 3/10 = 0.3. (8 is the count of Milk alone.)', hint: 'Start from the smaller item (Biscuits, 4 bills) and check Milk in each.',
      tg: { q: '10 bills-la evlo bills-la {Milk, Biscuits} irukku, adhoda support enna?', why: 'Biscuits T5, T7, T8, T9-la; adhula Milk T7, T8, T9-la (T5-la illa). So σ = 3, s = 3/10 = 0.3. (8 = Milk mattum irukura count.)', hint: 'Chinna item-la (Biscuits, 4 bills) start panni ovvonnulayum Milk check pannunga.' } } },

  { k: 'Step 1 of the theory', t: 'Frequent itemsets and minsup', b: `
    <p>We choose a threshold <b>minsup</b>. An itemset with ${T(R`s(X) \ge \text{minsup}`)} is <b>frequent</b>. Selvi akka chooses <b>minsup = 0.3</b> (at least 3 of the 10 bills).</p>
    ${SINGLE_TABLE}
    <p style="margin:8px 0 4px">All six items are frequent. Now all ${T(R`\binom62 = 15`)} pairs:</p>
    <div style="max-height:300px;overflow:auto">${PAIR_TABLE(true)}</div>
    <p>7 pairs are frequent. Of the 3-itemsets, only <b>{Milk, Tea, Sugar}</b> (T3, T4, T7: σ = 3) reaches 0.3. No 4-itemset does. So there are <b>6 + 7 + 1 = 14 frequent itemsets</b>.</p>
    <div class="remember"><b>Downward closure:</b> if {Eggs, Tea} has σ = 0, every bigger set containing Eggs and Tea also has σ = 0. If an itemset is not frequent, no superset of it can be frequent. Apriori (Topic 24) is built on exactly this fact.</div>`,
    tb: `
    <p>Naama oru threshold <b>minsup</b> choose pannrom. ${T(R`s(X) \ge \text{minsup}`)} irukura itemset <b>frequent</b>. Selvi akka <b>minsup = 0.3</b> choose panraanga (10 bills-la kuranjadhu 3).</p>
    ${SINGLE_TABLE}
    <p style="margin:8px 0 4px">Aaru items-um frequent. Ippo ella ${T(R`\binom62 = 15`)} pairs:</p>
    <div style="max-height:300px;overflow:auto">${PAIR_TABLE(false)}</div>
    <p>7 pairs frequent. 3-itemsets-la <b>{Milk, Tea, Sugar}</b> (T3, T4, T7: σ = 3) mattum 0.3-a thodudhu. Endha 4-itemset-um illa. So <b>6 + 7 + 1 = 14 frequent itemsets</b>.</p>
    <div class="remember"><b>Downward closure:</b> {Eggs, Tea}-ku σ = 0-na, Eggs, Tea rendum irukura endha periya set-kkum σ = 0. Oru itemset frequent illa-na, adhoda endha superset-um frequent aaga mudiyaadhu. Apriori (Topic 24) indha fact mela dhaan kattapattirukku.</div>`,
    help: { say: 'minsup is a cut-off we choose. Every itemset at or above it is frequent. Because supports can only fall as itemsets grow, once a set fails, all its supersets fail too.',
      words: [['minsup', L2s('minimum support: the threshold for "frequent"', 'minimum support: "frequent"-ku threshold')], ['Superset', L2s('a bigger set that contains the given set', 'kudutha set-a contain panra periya set')], ['Anti-monotone', L2s('a measure that can only go down as the set grows', 'set valara valara korayura measure')]],
      formula: [[R`X \text{ frequent} \iff s(X) \ge \text{minsup}`, L2s('definition', 'definition')], [R`X \subseteq Z \Rightarrow s(Z) \le s(X)`, L2s('downward closure (anti-monotone support)', 'downward closure')]],
      steps: [['minsup = 0.3 means σ ≥ 0.3 × 10 = 3.', R`\sigma_{\min} = 3`], ['1-itemsets: the smallest is Eggs with 3.', R`\sigma(\text{Eggs}) = 3 \ge 3 \;\checkmark`], ['2-itemsets: 7 of 15 have σ ≥ 3.', R`\text{Bread-Milk } 5,\ \text{Milk-Tea } 4,\ \text{Milk-Sugar } 4,\ \text{Tea-Sugar } 4,\ \ldots`], ['3-itemsets: only one.', R`\sigma(\text{Milk, Tea, Sugar}) = 3`], ['Total frequent itemsets.', R`6 + 7 + 1 = 14`]],
      answer: '14 frequent itemsets at minsup = 0.3.',
      tg: { say: 'minsup = naama choose panra cut-off. Adhukku mela illa equal-aa irukura ella itemsets-um frequent. Itemset valara valara support korayum, so oru set fail aanaa adhoda ella supersets-um fail.',
        steps: ['minsup = 0.3 na σ ≥ 0.3 × 10 = 3.', '1-itemsets: chinnadhu Eggs, 3.', '2-itemsets: 15-la 7-ku σ ≥ 3.', '3-itemsets: onne onnu.', 'Mottha frequent itemsets.'],
        answer: 'minsup = 0.3-la 14 frequent itemsets.' } },
    check: { q: 'If minsup is raised from 0.3 to 0.4, which of these stops being frequent?', opts: ['{Tea, Sugar}', '{Bread, Eggs}', '{Bread, Milk}'], ans: 1,
      why: 'σ(Bread, Eggs) = 3, so s = 0.3 < 0.4. {Tea, Sugar} has 0.4 and {Bread, Milk} 0.5: both stay frequent.', hint: 'Look up σ of each pair in the table.',
      tg: { q: 'minsup 0.3-la irundhu 0.4-ku yethuna, idhula edhu frequent-aa irukkaadhu?', why: 'σ(Bread, Eggs) = 3, so s = 0.3 < 0.4. {Tea, Sugar} 0.4, {Bread, Milk} 0.5: rendum frequent-aave irukkum.', hint: 'Table-la ovvoru pair-oda σ paarunga.' } } },

  { k: 'New word', t: 'Association rule X → Y and its support', b: `
    <p class="big">An <b>association rule</b> ${T(R`X \to Y`)} says: "bills that contain X tend to contain Y as well". X is the <b>antecedent</b> (if-part), Y the <b>consequent</b> (then-part).</p>
    <div class="fbox">${tex(R`X \to Y \quad\text{with}\quad X, Y \subseteq I,\ \ X \ne \varnothing,\ Y \ne \varnothing,\ \ X \cap Y = \varnothing`)}</div>
    <div class="fbox">${tex(R`s(X \to Y) = s(X \cup Y) = \frac{\sigma(X \cup Y)}{N}`)}</div>
    <table class="t"><tr><th>Rule</th><th>Items of the rule X ∪ Y</th><th>Bills with all of them</th><th>Support of the rule</th></tr>
      <tr><td>{Tea} → {Sugar}</td><td>{Tea, Sugar}</td><td>T3, T4, T5, T7</td><td>0.4</td></tr>
      <tr><td>{Sugar} → {Tea}</td><td>{Tea, Sugar}</td><td>T3, T4, T5, T7</td><td>0.4</td></tr>
      <tr><td>{Milk, Tea} → {Sugar}</td><td>{Milk, Tea, Sugar}</td><td>T3, T4, T7</td><td>0.3</td></tr></table>
    <div class="remember"><b>Remember:</b> the support of a rule is the support of <b>all its items together</b>, not of X alone. "Tea → Sugar" and "Sugar → Tea" always have the same support. The arrow means "goes together with", <b>not</b> "causes".</div>`,
    tb: `
    <p class="big"><b>Association rule</b> ${T(R`X \to Y`)} solludhu: "X irukura bills-la Y-um irukka vaaippu adhigam". X = <b>antecedent</b> (if-part), Y = <b>consequent</b> (then-part).</p>
    <div class="fbox">${tex(R`X \to Y \quad\text{with}\quad X, Y \subseteq I,\ \ X \ne \varnothing,\ Y \ne \varnothing,\ \ X \cap Y = \varnothing`)}</div>
    <div class="fbox">${tex(R`s(X \to Y) = s(X \cup Y) = \frac{\sigma(X \cup Y)}{N}`)}</div>
    <table class="t"><tr><th>Rule</th><th>Rule-oda items X ∪ Y</th><th>Ellam irukura bills</th><th>Rule support</th></tr>
      <tr><td>{Tea} → {Sugar}</td><td>{Tea, Sugar}</td><td>T3, T4, T5, T7</td><td>0.4</td></tr>
      <tr><td>{Sugar} → {Tea}</td><td>{Tea, Sugar}</td><td>T3, T4, T5, T7</td><td>0.4</td></tr>
      <tr><td>{Milk, Tea} → {Sugar}</td><td>{Milk, Tea, Sugar}</td><td>T3, T4, T7</td><td>0.3</td></tr></table>
    <div class="remember"><b>Nyaabagam:</b> rule support = adhoda <b>ella items-um serndha</b> support, X mattum illa. "Tea → Sugar", "Sugar → Tea" rendukkum eppovum ore support. Arrow-ku artham "serndhu varum", "<b>kaaranam</b>" illa.</div>`,
    help: { say: 'A rule is two disjoint, non-empty itemsets. Its support counts the bills in which the whole rule is visible: X and Y together.',
      words: [['Antecedent X', L2s('the if-part of the rule', 'rule-oda if-part')], ['Consequent Y', L2s('the then-part of the rule', 'rule-oda then-part')], ['Disjoint', L2s('no common item: X ∩ Y = ∅', 'common item illa: X ∩ Y = ∅')]],
      formula: [[R`s(X \to Y) = s(X \cup Y)`, L2s('support of a rule', 'rule support')]],
      steps: [['Rule {Milk, Tea} → {Sugar}: the items of the rule.', R`X \cup Y = \{\text{Milk, Tea, Sugar}\}`], ['Bills that contain all three.', R`T_3, T_4, T_7 \Rightarrow \sigma = 3`], ['Support of the rule.', R`s = \tfrac{3}{10} = 0.3`], ['Why X ∩ Y = ∅: "{Tea} → {Tea, Sugar}" would say "Tea predicts Tea", which is always true and useless.', R`X \cap Y = \varnothing`]],
      answer: 's({Milk, Tea} → {Sugar}) = 0.3.',
      tg: { say: 'Rule = rendu disjoint, empty-illaadha itemsets. Adhoda support mottha rule-um (X, Y serndhu) theriyura bills-a ennum.',
        steps: ['Rule {Milk, Tea} → {Sugar}: rule-oda items.', 'Moonum irukura bills.', 'Rule support.', 'Yen X ∩ Y = ∅: "{Tea} → {Tea, Sugar}" "Tea Tea-va predict pannum" nu sollum, eppovum true, useless.'],
        answer: 's({Milk, Tea} → {Sugar}) = 0.3.' } },
    check: { q: 'Which of these is NOT a valid association rule?', opts: ['{Bread} → {Milk, Eggs}', '{Tea, Milk} → {Sugar}', '{Tea, Sugar} → {Sugar}'], ans: 2,
      why: 'In {Tea, Sugar} → {Sugar}, Sugar is on both sides, so X ∩ Y = {Sugar} ≠ ∅. The other two have disjoint sides.', hint: 'Check X ∩ Y for each rule.',
      tg: { q: 'Idhula edhu valid association rule ILLA?', why: '{Tea, Sugar} → {Sugar}-la Sugar rendu side-layum irukku, so X ∩ Y = {Sugar} ≠ ∅. Matha rendukkum sides disjoint.', hint: 'Ovvoru rule-kkum X ∩ Y check pannunga.' } } },

  { k: 'New word', t: 'Confidence: P(Y | X)', b: `
    ${wordBox('Confidence', 'Look only at the bills that have X. Of those, what fraction also have Y? That fraction is the <b>confidence</b> of X → Y: how reliable the rule is.', `${T(R`c(X \to Y) = \dfrac{\sigma(X \cup Y)}{\sigma(X)} = \dfrac{s(X \cup Y)}{s(X)} = P(Y \mid X)`)}, the conditional probability of Topic 2.`, 'A rule with confidence 0.8 is right 8 times out of 10 when its if-part is seen. Rule miners keep only the rules with c ≥ minconf.', { plain: 'X irukura bills-a mattum paarunga. Adhula evlo fraction-la Y-um irukku? Adhu dhaan X → Y-oda <b>confidence</b>: rule evlo nambagamaanadhu.', ml: 'Confidence 0.8 irukura rule, adhoda if-part therinja 10-la 8 thadava correct. Rule miners c ≥ minconf irukura rules-a vechukkum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('The animation computes support, confidence and lift for {Tea} → {Sugar}, then for {Biscuits} → {Milk}. Watch which bills are lit at each step: X bills first, then the X ∪ Y bills among them.', 'Animation {Tea} → {Sugar}-ku support, confidence, lift kandupidikkum, appuram {Biscuits} → {Milk}-ku. Ovvoru step-layum endha bills light aagudhu nu paarunga: modhalla X bills, appuram adhula X ∪ Y bills.')}</p>
    <div class="anim" data-anim="ruleanim"></div>`,
    derive: { title: 'Confidence is exactly the conditional probability of Topic 2', steps: [
      ['Topic 2 defined the conditional probability:', R`P(Y \mid X) = \frac{P(X \cap Y)}{P(X)}`],
      ['"The bill has X and has Y" is the event "the bill contains every item of X ∪ Y". (Careful: the union of the <b>item sets</b> is the intersection of the <b>events</b>.)', R`P(X \cap Y) = P(\text{bill} \supseteq X \cup Y) = s(X \cup Y)`],
      ['And P(X) is the support of X:', R`P(X) = s(X)`],
      ['So:', R`c(X \to Y) = \frac{s(X \cup Y)}{s(X)} = \frac{\sigma(X \cup Y)/N}{\sigma(X)/N} = \frac{\sigma(X \cup Y)}{\sigma(X)}`],
      ['N cancels, so confidence can be computed from counts alone. Tea → Sugar:', R`c = \tfrac{4}{5} = 0.8`]],
      tg: { title: 'Confidence = Topic 2 conditional probability dhaan', steps: [
        'Topic 2-la conditional probability define pannom:',
        '"Bill-la X-um irukku, Y-um irukku" = "bill-la X ∪ Y-oda ella items-um irukku" event. (Gavanam: <b>item sets</b>-oda union = <b>events</b>-oda intersection.)',
        'P(X) = X-oda support:',
        'So:',
        'N cancel aagum, so counts vechae confidence kandupidikkalaam. Tea → Sugar:'] } },
    help: { say: 'Confidence narrows the world to the bills with X, then asks how many of those have Y. It is not symmetric: c(X → Y) and c(Y → X) divide by different numbers.',
      words: [['P(Y | X)', L2s('chance of Y when we already know X happened', 'X nadandhuduchu nu therinja Y-oda chance')], ['minconf', L2s('minimum confidence: the threshold for a "strong" rule', 'minimum confidence: "strong" rule-ku threshold')]],
      formula: [[R`c(X \to Y) = \frac{\sigma(X \cup Y)}{\sigma(X)}`, L2s('confidence from counts', 'counts-la irundhu confidence')]],
      symbols: [[T(R`\sigma(X \cup Y)`), L2s('bills with X and Y', 'X-um Y-um irukura bills'), '4 (Tea, Sugar)'], [T(R`\sigma(X)`), L2s('bills with X', 'X irukura bills'), '5 (Tea)']],
      steps: [['Bills with Tea (X).', R`\sigma(\text{Tea}) = 5`], ['Of those, bills with Sugar too.', R`\sigma(\text{Tea, Sugar}) = 4`], ['Confidence of Tea → Sugar.', R`c = \tfrac45 = 0.8`], ['The reverse rule divides by σ(Sugar).', R`c(\text{Sugar} \to \text{Tea}) = \tfrac45 = 0.8`], ['Not always equal: Bread → Milk vs Milk → Bread.', R`\tfrac56 = 0.8333 \quad\text{vs}\quad \tfrac58 = 0.625`]],
      answer: 'c(Tea → Sugar) = 0.8; confidence depends on the direction of the rule.',
      tg: { say: 'Confidence ulagatha X irukura bills-ku surukkum, appuram adhula evlo bills-la Y irukku nu kekkum. Symmetric illa: c(X → Y), c(Y → X) vera vera numbers-aal divide pannum.',
        steps: ['Tea (X) irukura bills.', 'Adhula Sugar-um irukura bills.', 'Tea → Sugar confidence.', 'Reverse rule σ(Sugar)-aal divide pannum.', 'Eppovum equal illa: Bread → Milk vs Milk → Bread.'],
        answer: 'c(Tea → Sugar) = 0.8; confidence rule-oda direction-a porutthadhu.' } },
    check: { q: 'σ(Bread) = 6, σ(Milk) = 8, σ(Bread, Milk) = 5. What is c(Milk → Bread)?', opts: ['5/6 = 0.833', '5/8 = 0.625', '5/10 = 0.5'], ans: 1,
      why: 'For Milk → Bread, X = Milk, so divide by σ(Milk) = 8: 5/8 = 0.625. 5/6 is the other direction, and 5/10 is the support.', hint: 'Divide by the count of the if-part.',
      tg: { q: 'σ(Bread) = 6, σ(Milk) = 8, σ(Bread, Milk) = 5. c(Milk → Bread) enna?', why: 'Milk → Bread-la X = Milk, so σ(Milk) = 8-aal divide: 5/8 = 0.625. 5/6 opposite direction, 5/10 support.', hint: 'If-part count-aal divide pannunga.' } } },

  { k: 'Step 2 of the theory', t: 'Lift: compare with chance (independence, Topic 2)', b: `
    <p>Confidence alone does not say whether X <b>helps</b>. We compare it with how often Y appears anyway, s(Y):</p>
    <div class="fbox">${tex(R`\text{lift}(X \to Y) = \frac{c(X \to Y)}{s(Y)} = \frac{s(X \cup Y)}{s(X)\, s(Y)} = \frac{P(X \cap Y)}{P(X)\,P(Y)}`)}</div>
    <table class="t"><tr><th>lift</th><th>Meaning</th><th>Topic 2 link</th><th>Example from the 10 bills</th></tr>
      <tr><td style="color:var(--acc)"><b>&gt; 1</b></td><td><b>positive</b> association: X raises the chance of Y</td><td>P(Y | X) &gt; P(Y)</td><td>Tea → Sugar: 0.8 / 0.5 = <b>1.6</b></td></tr>
      <tr><td><b>= 1</b></td><td><b>no</b> association: X tells nothing about Y</td><td>independent: P(X ∩ Y) = P(X) P(Y)</td><td>Tea → Milk: 0.8 / 0.8 = <b>1.0</b></td></tr>
      <tr><td style="color:var(--red)"><b>&lt; 1</b></td><td><b>negative</b> association: X lowers the chance of Y</td><td>P(Y | X) &lt; P(Y)</td><td>Biscuits → Milk: 0.75 / 0.8 = <b>0.9375</b></td></tr></table>
    <div class="remember"><b>Lift is symmetric:</b> lift(X → Y) = lift(Y → X), because the formula ${T(R`s(X \cup Y)/(s(X)s(Y))`)} does not change when X and Y swap. Confidence is not symmetric. Lift ranges from 0 to ${T(R`1/\max(s(X), s(Y))`)}.</div>`,
    tb: `
    <p>Confidence mattum X <b>help</b> pannudhaa nu sollaadhu. Y eppadiyum evlo adikkadi varudhu, s(Y)-oda compare pannrom:</p>
    <div class="fbox">${tex(R`\text{lift}(X \to Y) = \frac{c(X \to Y)}{s(Y)} = \frac{s(X \cup Y)}{s(X)\, s(Y)} = \frac{P(X \cap Y)}{P(X)\,P(Y)}`)}</div>
    <table class="t"><tr><th>lift</th><th>Artham</th><th>Topic 2 link</th><th>10 bills-la udhaaranam</th></tr>
      <tr><td style="color:var(--acc)"><b>&gt; 1</b></td><td><b>positive</b> association: X, Y-oda chance-a yeththum</td><td>P(Y | X) &gt; P(Y)</td><td>Tea → Sugar: 0.8 / 0.5 = <b>1.6</b></td></tr>
      <tr><td><b>= 1</b></td><td>association <b>illa</b>: X, Y pathi edhuvum sollaadhu</td><td>independent: P(X ∩ Y) = P(X) P(Y)</td><td>Tea → Milk: 0.8 / 0.8 = <b>1.0</b></td></tr>
      <tr><td style="color:var(--red)"><b>&lt; 1</b></td><td><b>negative</b> association: X, Y-oda chance-a korakkum</td><td>P(Y | X) &lt; P(Y)</td><td>Biscuits → Milk: 0.75 / 0.8 = <b>0.9375</b></td></tr></table>
    <div class="remember"><b>Lift symmetric:</b> lift(X → Y) = lift(Y → X), yenna ${T(R`s(X \cup Y)/(s(X)s(Y))`)} formula X, Y maathunaalum maaradhu. Confidence symmetric illa. Lift range 0 to ${T(R`1/\max(s(X), s(Y))`)}.</div>`,
    derive: { title: 'Why lift = 1 means independence', steps: [
      ['Topic 2: events A and B are independent when the joint probability is the product.', R`P(A \cap B) = P(A)\,P(B)`],
      ['With A = "bill has X", B = "bill has Y":', R`s(X \cup Y) = s(X)\, s(Y)`],
      ['Divide both sides by s(X) s(Y):', R`\frac{s(X \cup Y)}{s(X)\,s(Y)} = 1 \iff \text{lift} = 1`],
      ['Equivalently, knowing X does not change the chance of Y:', R`c(X \to Y) = P(Y \mid X) = P(Y) = s(Y)`],
      ['Tea → Milk in our bills: s(Tea, Milk) = 0.4 and s(Tea) s(Milk) = 0.5 × 0.8 = 0.4.', R`\text{lift} = \tfrac{0.4}{0.4} = 1 \Rightarrow \text{independent}`]],
      tg: { title: 'Lift = 1 na yen independence', steps: [
        'Topic 2: joint probability = product-na events A, B independent.',
        'A = "bill-la X irukku", B = "bill-la Y irukku":',
        'Rendu side-ayum s(X) s(Y)-aal divide pannunga:',
        'Adhe maadhiri, X therinjaalum Y-oda chance maaradhu:',
        'Namma bills-la Tea → Milk: s(Tea, Milk) = 0.4, s(Tea) s(Milk) = 0.5 × 0.8 = 0.4.'] } },
    help: { say: 'Lift asks: compared with an ordinary bill, how many times more likely is Y in a bill that has X? Above 1 is attraction, 1 is independence, below 1 is repulsion.',
      words: [['Independent', L2s('knowing one event does not change the chance of the other (Topic 2)', 'onnu therinjaalum innonnoda chance maaradhu (Topic 2)')], ['Baseline', L2s('s(Y): the chance of Y with no information', 's(Y): edhuvum theriyaama Y-oda chance')]],
      formula: [[R`\text{lift} = \frac{c(X \to Y)}{s(Y)} = \frac{s(X \cup Y)}{s(X)s(Y)}`, L2s('two equal forms', 'rendu equal forms')]],
      symbols: [[T(R`c`), L2s('confidence of the rule', 'rule confidence'), '0.8'], [T(R`s(Y)`), L2s('support of the consequent', 'consequent support'), '0.5 (Sugar)']],
      steps: [['Tea → Sugar: confidence.', R`c = 0.8`], ['Baseline: support of Sugar.', R`s(\text{Sugar}) = 0.5`], ['Lift (first form).', R`\tfrac{0.8}{0.5} = 1.6`], ['Lift (second form) gives the same.', R`\tfrac{0.4}{0.5 \times 0.5} = 1.6`], ['Reverse rule Sugar → Tea: same lift.', R`\tfrac{0.8}{0.5} = 1.6`]],
      answer: 'lift(Tea → Sugar) = 1.6: tea buyers are 1.6 times as likely as an average customer to buy sugar.',
      tg: { say: 'Lift kekkudhu: saadharana bill-oda compare panna, X irukura bill-la Y evlo madangu adhigama varum? 1-ku mela = eerppu, 1 = independence, 1-ku keezha = vilakkam.',
        steps: ['Tea → Sugar: confidence.', 'Baseline: Sugar support.', 'Lift (first form).', 'Lift (second form) adhe answer.', 'Reverse rule Sugar → Tea: adhe lift.'],
        answer: 'lift(Tea → Sugar) = 1.6: tea vaangravanga saadharana customer-a vida 1.6 madangu sugar vaanga chance.' } },
    check: { q: 's(X) = 0.4, s(Y) = 0.5, s(X ∪ Y) = 0.2. What can you say about X and Y?', opts: [['Positive association (lift > 1)', 'Positive association (lift > 1)'], ['Independent (lift = 1)', 'Independent (lift = 1)'], ['Negative association (lift < 1)', 'Negative association (lift < 1)']], ans: 1,
      why: 'lift = 0.2 / (0.4 × 0.5) = 0.2 / 0.2 = 1. The joint support equals the product, which is the definition of independence.', hint: 'Compare s(X ∪ Y) with s(X) × s(Y).',
      tg: { q: 's(X) = 0.4, s(Y) = 0.5, s(X ∪ Y) = 0.2. X, Y pathi enna sollalaam?', why: 'lift = 0.2 / (0.4 × 0.5) = 0.2 / 0.2 = 1. Joint support = product, idhu dhaan independence definition.', hint: 's(X ∪ Y)-a s(X) × s(Y)-oda compare pannunga.' } } },

  { k: 'Warning', t: 'High confidence can mislead: the tea and coffee trap', b: `
    <p class="big">A college canteen in Kumbakonam records 1000 customers: who had <b>tea</b>, who had <b>coffee</b>.</p>
    <table class="t"><tr><th></th><th>Coffee</th><th>No coffee</th><th>Total</th></tr>
      <tr><td><b>Tea</b></td><td>150</td><td>50</td><td>200</td></tr>
      <tr><td><b>No tea</b></td><td>650</td><td>150</td><td>800</td></tr>
      <tr><td><b>Total</b></td><td>800</td><td>200</td><td>1000</td></tr></table>
    <div class="fbox">${tex(R`c(\text{Tea} \to \text{Coffee}) = \tfrac{150}{200} = 0.75 \qquad s(\text{Coffee}) = \tfrac{800}{1000} = 0.8 \qquad \text{lift} = \tfrac{0.75}{0.8} = 0.9375 < 1`)}</div>
    <ul class="pts">
      <li>Confidence 0.75 looks strong: "75% of tea drinkers also take coffee". A rule miner with minconf = 0.7 would keep this rule.</li>
      <li>But <b>80%</b> of <b>all</b> customers take coffee. Among tea drinkers it is only 75%. Tea drinkers are slightly <b>less</b> likely to take coffee: lift &lt; 1.</li>
      <li>The same trap is in our shop: {Biscuits} → {Milk} has confidence 3/4 = 0.75, but Milk is in 80% of bills, so lift = 0.9375.</li>
    </ul>
    <div class="remember"><b>Rule of thumb:</b> when Y is very common (large s(Y)), almost any rule "→ Y" gets a high confidence. Always check the lift (or compare the confidence with s(Y)) before acting on a rule.</div>`,
    tb: `
    <p class="big">Kumbakonam-la oru college canteen 1000 customers-a record pannudhu: yaar <b>tea</b> kudichaanga, yaar <b>coffee</b>.</p>
    <table class="t"><tr><th></th><th>Coffee</th><th>Coffee illa</th><th>Total</th></tr>
      <tr><td><b>Tea</b></td><td>150</td><td>50</td><td>200</td></tr>
      <tr><td><b>Tea illa</b></td><td>650</td><td>150</td><td>800</td></tr>
      <tr><td><b>Total</b></td><td>800</td><td>200</td><td>1000</td></tr></table>
    <div class="fbox">${tex(R`c(\text{Tea} \to \text{Coffee}) = \tfrac{150}{200} = 0.75 \qquad s(\text{Coffee}) = \tfrac{800}{1000} = 0.8 \qquad \text{lift} = \tfrac{0.75}{0.8} = 0.9375 < 1`)}</div>
    <ul class="pts">
      <li>Confidence 0.75 strong-aa theriyudhu: "tea kudikkuravangala 75% coffee-um edukkuraanga". minconf = 0.7 vechirukura rule miner indha rule-a vechukkum.</li>
      <li>Aana <b>ella</b> customers-la <b>80%</b> coffee edukkuraanga. Tea kudikkuravangala 75% dhaan. Tea kudikkuravanga coffee edukka konjam <b>kammi</b> chance: lift &lt; 1.</li>
      <li>Namma kadai-layum idhe trap: {Biscuits} → {Milk} confidence 3/4 = 0.75, aana Milk 80% bills-la irukku, so lift = 0.9375.</li>
    </ul>
    <div class="remember"><b>Rule of thumb:</b> Y romba common-aa irundha (periya s(Y)), "→ Y" nu mudiyura kittatthatta ella rule-kkum confidence adhigama varum. Rule-a vechu action edukkuradhukku munnaadi eppovum lift check pannunga (illa confidence-a s(Y)-oda compare pannunga).</div>`,
    help: { say: 'Confidence 0.75 is below the 0.8 that coffee has anyway. So learning "this customer had tea" actually lowers our estimate of coffee from 0.8 to 0.75. Lift exposes this; confidence hides it.',
      words: [['Contingency table', L2s('a 2 × 2 table of counts for two yes/no events', 'rendu yes/no events-ku 2 × 2 counts table')], ['Misleading rule', L2s('high confidence but lift ≤ 1', 'confidence adhigam aana lift ≤ 1')]],
      formula: [[R`\text{lift} < 1 \iff c(X \to Y) < s(Y)`, L2s('the test for a misleading rule', 'emaathura rule-ku test')]],
      steps: [['Support of the rule.', R`s(\text{Tea, Coffee}) = \tfrac{150}{1000} = 0.15`], ['Support of Tea.', R`s(\text{Tea}) = \tfrac{200}{1000} = 0.2`], ['Confidence.', R`c = \tfrac{0.15}{0.2} = 0.75`], ['Support of Coffee.', R`s(\text{Coffee}) = 0.8`], ['Lift.', R`\tfrac{0.75}{0.8} = 0.9375`], ['Coffee among non-tea drinkers is even higher.', R`P(\text{Coffee} \mid \neg\text{Tea}) = \tfrac{650}{800} = 0.8125`]],
      answer: 'lift = 0.9375 < 1: tea drinkers are slightly less likely to take coffee. Do not promote "tea → coffee".',
      tg: { say: 'Confidence 0.75, coffee-kku eppadiyum irukura 0.8-a vida kammi. So "indha customer tea kudichaar" nu therinja coffee estimate 0.8-la irundhu 0.75-ku koraiyudhu. Lift idha kaattum; confidence maraikkum.',
        steps: ['Rule support.', 'Tea support.', 'Confidence.', 'Coffee support.', 'Lift.', 'Tea kudikkaadhavangala coffee innum adhigam.'],
        answer: 'lift = 0.9375 < 1: tea kudikkuravanga coffee edukka konjam kammi chance. "Tea → coffee"-a promote pannaadheenga.' } },
    check: { q: 'A rule has confidence 0.9. When is it still useless (lift ≤ 1)?', opts: [['When s(Y) ≥ 0.9', 's(Y) ≥ 0.9-na'], ['When s(X) ≥ 0.9', 's(X) ≥ 0.9-na'], ['Never: 0.9 is always good', 'Eppovum illa: 0.9 eppovum nalladhu']], ans: 0,
      why: 'lift = c / s(Y) = 0.9 / s(Y) ≤ 1 exactly when s(Y) ≥ 0.9: Y is so common that 90% of X-bills having it is no surprise.', hint: 'lift = c ÷ s(Y).',
      tg: { q: 'Oru rule-ku confidence 0.9. Eppo adhu innum useless (lift ≤ 1)?', why: 'lift = c / s(Y) = 0.9 / s(Y) ≤ 1 sariyaa s(Y) ≥ 0.9 aagum bodhu: Y avlo common, X-bills-la 90%-la irukkuradhu surprise illa.', hint: 'lift = c ÷ s(Y).' } } },

  { k: 'Step 3 of the theory', t: 'Two more measures: leverage and conviction', b: `
    <table class="t"><tr><th>Measure</th><th>Formula</th><th>No association</th><th>Tea → Sugar</th><th>Biscuits → Milk</th></tr>
      <tr><td><b>Leverage</b> (Piatetsky-Shapiro)</td><td>${T(R`s(X \cup Y) - s(X)\,s(Y)`)}</td><td>0</td><td>0.4 − 0.25 = <b>0.15</b></td><td>0.3 − 0.32 = <b>−0.02</b></td></tr>
      <tr><td><b>Conviction</b></td><td>${T(R`\dfrac{1 - s(Y)}{1 - c(X \to Y)}`)}</td><td>1</td><td>0.5 / 0.2 = <b>2.5</b></td><td>0.2 / 0.25 = <b>0.8</b></td></tr></table>
    <ul class="pts">
      <li><b>Leverage</b> is a <b>difference</b> instead of a ratio: how many more bills (as a fraction of N) contain X and Y together than independence predicts. 0.15 × 10 = 1.5 extra bills. Like lift, it is symmetric.</li>
      <li><b>Conviction</b> looks at the rule's <b>mistakes</b>: ${T(R`1 - c`)} is how often X appears without Y. It compares the mistakes expected under independence, ${T(R`1 - s(Y)`)}, with the mistakes seen. 2.5 means the rule would be wrong 2.5 times as often if X and Y were unrelated. A rule with c = 1 has conviction ∞. It is <b>not</b> symmetric.</li>
    </ul>
    <div class="remember"><b>For the exam:</b> lift &gt; 1 ⇔ leverage &gt; 0 ⇔ conviction &gt; 1. All three say "positive association"; they differ in scale.</div>`,
    tb: `
    <table class="t"><tr><th>Measure</th><th>Formula</th><th>Association illa</th><th>Tea → Sugar</th><th>Biscuits → Milk</th></tr>
      <tr><td><b>Leverage</b> (Piatetsky-Shapiro)</td><td>${T(R`s(X \cup Y) - s(X)\,s(Y)`)}</td><td>0</td><td>0.4 − 0.25 = <b>0.15</b></td><td>0.3 − 0.32 = <b>−0.02</b></td></tr>
      <tr><td><b>Conviction</b></td><td>${T(R`\dfrac{1 - s(Y)}{1 - c(X \to Y)}`)}</td><td>1</td><td>0.5 / 0.2 = <b>2.5</b></td><td>0.2 / 0.25 = <b>0.8</b></td></tr></table>
    <ul class="pts">
      <li><b>Leverage</b> ratio illa, <b>difference</b>: independence predict panradha vida X, Y serndhu evlo adhiga bills-la (N-oda fraction-aa) irukku. 0.15 × 10 = 1.5 extra bills. Lift maadhiri symmetric.</li>
      <li><b>Conviction</b> rule-oda <b>thappugal</b>-a paakkum: ${T(R`1 - c`)} = X irundhum Y illaadha alavu. Independence-la expect panra thappugal ${T(R`1 - s(Y)`)}-a paatha thappugal-oda compare pannum. 2.5 na X, Y-ku sambandham illa-na rule 2.5 madangu adhigama thappu pannum. c = 1 rule-ku conviction ∞. Idhu symmetric <b>illa</b>.</li>
    </ul>
    <div class="remember"><b>Exam-ku:</b> lift &gt; 1 ⇔ leverage &gt; 0 ⇔ conviction &gt; 1. Moonum "positive association" nu sollum; scale mattum vera.</div>`,
    help: { say: 'Leverage subtracts the independence value; conviction divides the expected mistakes by the observed mistakes. Both agree with lift on the direction of the association.',
      words: [['Leverage', L2s('observed joint support minus the independence value', 'paatha joint support − independence value')], ['Conviction', L2s('expected mistakes ÷ observed mistakes of the rule', 'rule-oda expected thappugal ÷ paatha thappugal')]],
      formula: [[R`\text{lev} = s(X \cup Y) - s(X)s(Y)`, L2s('0 under independence', 'independence-la 0')], [R`\text{conv} = \frac{1 - s(Y)}{1 - c}`, L2s('1 under independence, ∞ when c = 1', 'independence-la 1, c = 1-na ∞')]],
      steps: [['Tea → Sugar: leverage.', R`0.4 - 0.5 \times 0.5 = 0.15`], ['Tea → Sugar: conviction.', R`\tfrac{1 - 0.5}{1 - 0.8} = \tfrac{0.5}{0.2} = 2.5`], ['Biscuits → Milk: leverage.', R`0.3 - 0.4 \times 0.8 = -0.02`], ['Biscuits → Milk: conviction.', R`\tfrac{1 - 0.8}{1 - 0.75} = \tfrac{0.2}{0.25} = 0.8`], ['Eggs → Bread has c = 1 (all 3 egg bills have bread).', R`\text{conv} = \tfrac{1 - 0.6}{0} = \infty`]],
      answer: 'Tea → Sugar: leverage 0.15, conviction 2.5 (positive). Biscuits → Milk: −0.02, 0.8 (negative).',
      tg: { say: 'Leverage independence value-a kazhikkum; conviction expected thappugal-a paatha thappugal-aal divide pannum. Rendum association direction-la lift-oda othu pogum.',
        steps: ['Tea → Sugar: leverage.', 'Tea → Sugar: conviction.', 'Biscuits → Milk: leverage.', 'Biscuits → Milk: conviction.', 'Eggs → Bread-ku c = 1 (3 egg bills-layum bread irukku).'],
        answer: 'Tea → Sugar: leverage 0.15, conviction 2.5 (positive). Biscuits → Milk: −0.02, 0.8 (negative).' } } },

  { k: 'Step 4 of the theory', t: 'The two-step framework and the size of the search', b: `
    <ol class="pts">
      <li><b>Frequent itemset generation:</b> find every itemset with ${T(R`s \ge \text{minsup}`)}.</li>
      <li><b>Rule generation:</b> split each frequent itemset Z into ${T(R`X \to Z \setminus X`)} and keep the rules with ${T(R`c \ge \text{minconf}`)}. No new counting of bills is needed: ${T(R`c = \sigma(Z)/\sigma(X)`)} and X, being a subset of Z, is frequent too.</li>
    </ol>
    <p>Why not simply try every rule? Count them for d items:</p>
    <div class="fbox">${tex(R`\#\text{itemsets} = 2^d - 1 \qquad\qquad \#\text{rules} = 3^d - 2^{d+1} + 1`)}</div>
    <table class="t"><tr><th>d (items)</th><th>itemsets 2<sup>d</sup> − 1</th><th>rules 3<sup>d</sup> − 2<sup>d+1</sup> + 1</th></tr>${SIZE_ROWS}</table>
    <div class="remember"><b>Selvi akka's 6 items already give 602 possible rules</b> (we will keep 15). A supermarket with 1000 items has more rules than atoms in the universe. Topic 24 (<b>Apriori</b>) uses downward closure to skip most itemsets; Topic 25 (<b>ECLAT</b>) counts support with lists of bill numbers instead of scanning bills.</div>`,
    tb: `
    <ol class="pts">
      <li><b>Frequent itemset generation:</b> ${T(R`s \ge \text{minsup}`)} irukura ella itemsets-ayum kandupidi.</li>
      <li><b>Rule generation:</b> ovvoru frequent itemset Z-ayum ${T(R`X \to Z \setminus X`)}-aa pirichu, ${T(R`c \ge \text{minconf}`)} irukura rules-a vechukko. Bills-a thirumba enna venaam: ${T(R`c = \sigma(Z)/\sigma(X)`)}, X Z-oda subset, adhuvum frequent.</li>
    </ol>
    <p>Ella rule-ayum try panna enna? d items-ku ennunga:</p>
    <div class="fbox">${tex(R`\#\text{itemsets} = 2^d - 1 \qquad\qquad \#\text{rules} = 3^d - 2^{d+1} + 1`)}</div>
    <table class="t"><tr><th>d (items)</th><th>itemsets 2<sup>d</sup> − 1</th><th>rules 3<sup>d</sup> − 2<sup>d+1</sup> + 1</th></tr>${SIZE_ROWS}</table>
    <div class="remember"><b>Selvi akka-voda 6 items-ke 602 possible rules</b> (naama 15 vechukkuvom). 1000 items supermarket-la universe-la irukura atoms-a vida adhiga rules. Topic 24 (<b>Apriori</b>) downward closure vechu perumbaalum itemsets-a skip pannum; Topic 25 (<b>ECLAT</b>) bills-a scan pannaama bill number lists vechu support ennum.</div>`,
    derive: { title: 'Counting all possible rules: 3^d − 2^(d+1) + 1', steps: [
      ['Itemsets: each of the d items is either in or out: 2 choices each. Remove the empty set.', R`2 \cdot 2 \cdots 2 - 1 = 2^d - 1`],
      ['Rules: each item has <b>3</b> choices: in X, in Y, or in neither.', R`3^d \text{ assignments}`],
      ['Remove the assignments with X empty (each item in Y or neither: 2 choices) and those with Y empty.', R`3^d - 2^d - 2^d`],
      ['The assignment with both X and Y empty was removed twice; add it back once (inclusion–exclusion).', R`3^d - 2 \cdot 2^d + 1 = 3^d - 2^{d+1} + 1`],
      ['Check d = 2 (items a, b): the rules are a → b and b → a.', R`9 - 8 + 1 = 2 \;\checkmark`],
      ['Selvi akka, d = 6:', R`729 - 128 + 1 = 602`]],
      tg: { title: 'Ella possible rules-ayum ennuradhu: 3^d − 2^(d+1) + 1', steps: [
        'Itemsets: d items-la ovvonnum ulla illa veliya: ovvonnukkum 2 choices. Empty set-a edunga.',
        'Rules: ovvoru item-kkum <b>3</b> choices: X-la, Y-la, illa rendulayum illa.',
        'X empty-aa irukura assignments-a (ovvoru item-um Y illa neither: 2 choices) edunga, Y empty-aa irukuradhaiyum.',
        'X, Y rendum empty-aa irukura assignment rendu thadava edukkapattuchu; oru thadava thirumba serunga (inclusion–exclusion).',
        'd = 2 check (items a, b): rules a → b, b → a.',
        'Selvi akka, d = 6:'] } },
    help: { say: 'Every item independently goes to X, to Y or to neither: 3^d ways. Throwing away the ways in which a side is empty leaves 3^d − 2^(d+1) + 1 rules. This explodes, so we first find frequent itemsets and build rules only from them.',
      words: [['Brute force', L2s('trying every possibility one by one', 'ovvoru possibility-ayum onnu onnaa try panradhu')], ['Inclusion–exclusion', L2s('subtract the overlaps you removed twice, add them back once', 'rendu thadava kazhicha overlap-a oru thadava thirumba serkkuradhu')]],
      formula: [[R`R(d) = 3^d - 2^{d+1} + 1`, L2s('number of possible rules', 'possible rules ennikkai')]],
      steps: [['d = 6: itemsets.', R`2^6 - 1 = 63`], ['d = 6: rules.', R`3^6 - 2^7 + 1 = 729 - 128 + 1 = 602`], ['d = 10.', R`59049 - 2048 + 1 = 57002`], ['d = 20: about 3.5 billion rules.', R`3^{20} - 2^{21} + 1 = 3{,}484{,}687{,}250`], ['Our two-step result at minsup 0.3, minconf 0.6.', R`14 \text{ frequent itemsets} \to 20 \text{ rules} \to 15 \text{ strong}`]],
      answer: '63 itemsets and 602 rules for 6 items; the two-step method keeps 15.',
      tg: { say: 'Ovvoru item-um thaniyaa X-ku, Y-ku, illa rendukkum illa: 3^d vazhigal. Oru side empty-aa irukura vazhigal-a thookki pottaa 3^d − 2^(d+1) + 1 rules. Idhu vedikkum, so modhalla frequent itemsets kandupidichu avangala vechu mattum rules kattrom.',
        steps: ['d = 6: itemsets.', 'd = 6: rules.', 'd = 10.', 'd = 20: kittatthatta 3.5 billion rules.', 'minsup 0.3, minconf 0.6-la namma two-step result.'],
        answer: '6 items-ku 63 itemsets, 602 rules; two-step method 15-a vechukkum.' } },
    check: { q: 'How many possible association rules can be formed from d = 4 items?', opts: ['15', '50', '81'], ans: 1,
      why: '3⁴ − 2⁵ + 1 = 81 − 32 + 1 = 50. 15 is the number of itemsets (2⁴ − 1); 81 counts the assignments before removing empty sides.', hint: 'Use 3^d − 2^(d+1) + 1.',
      tg: { q: 'd = 4 items-la irundhu evlo possible association rules?', why: '3⁴ − 2⁵ + 1 = 81 − 32 + 1 = 50. 15 = itemsets ennikkai (2⁴ − 1); 81 = empty sides edukkuradhukku munnaadi assignments.', hint: '3^d − 2^(d+1) + 1 use pannunga.' } } },

  { k: 'Worked example', t: 'Selvi akka\'s 10 bills: step 1, every frequent itemset', b: `
    <div class="story2"><div style="max-height:330px;overflow:auto">${billTable()}</div>
    <div><p><b>minsup = 0.3</b> → σ ≥ 3. Frequent itemsets:</p>
    <table class="t mini"><tr><th>k</th><th>Frequent itemsets (σ)</th><th>count</th></tr>
      <tr><td>1</td><td>Bread 6, Milk 8, Eggs 3, Tea 5, Sugar 5, Biscuits 4</td><td>6</td></tr>
      <tr><td>2</td><td>{Bread, Milk} 5, {Bread, Eggs} 3, {Milk, Tea} 4, {Milk, Sugar} 4, {Milk, Biscuits} 3, {Tea, Sugar} 4, {Tea, Biscuits} 3</td><td>7</td></tr>
      <tr><td>3</td><td>{Milk, Tea, Sugar} 3</td><td>1</td></tr></table>
    <p>Near misses (σ = 2): {Bread, Sugar}, {Milk, Eggs}, {Sugar, Biscuits}, {Bread, Milk, Eggs}, {Bread, Milk, Sugar}, {Milk, Tea, Biscuits}, {Tea, Sugar, Biscuits}.</p></div></div>
    <div class="remember">Each 2-itemset needs one pass over the 10 bills. Brute force checks all 63 itemsets (630 bill checks); we will see in Topic 24 that downward closure lets Apriori skip, for example, every 3-itemset containing {Eggs, Tea}.</div>`,
    tb: `
    <div class="story2"><div style="max-height:330px;overflow:auto">${billTable()}</div>
    <div><p><b>minsup = 0.3</b> → σ ≥ 3. Frequent itemsets:</p>
    <table class="t mini"><tr><th>k</th><th>Frequent itemsets (σ)</th><th>count</th></tr>
      <tr><td>1</td><td>Bread 6, Milk 8, Eggs 3, Tea 5, Sugar 5, Biscuits 4</td><td>6</td></tr>
      <tr><td>2</td><td>{Bread, Milk} 5, {Bread, Eggs} 3, {Milk, Tea} 4, {Milk, Sugar} 4, {Milk, Biscuits} 3, {Tea, Sugar} 4, {Tea, Biscuits} 3</td><td>7</td></tr>
      <tr><td>3</td><td>{Milk, Tea, Sugar} 3</td><td>1</td></tr></table>
    <p>Konjam-la miss aanadhu (σ = 2): {Bread, Sugar}, {Milk, Eggs}, {Sugar, Biscuits}, {Bread, Milk, Eggs}, {Bread, Milk, Sugar}, {Milk, Tea, Biscuits}, {Tea, Sugar, Biscuits}.</p></div></div>
    <div class="remember">Ovvoru 2-itemset-kkum 10 bills mela oru pass venum. Brute force ella 63 itemsets-ayum check pannum (630 bill checks); Topic 24-la downward closure vechu Apriori, udhaaranam {Eggs, Tea} irukura ella 3-itemsets-ayum skip pannum nu paappom.</div>`,
    help: { say: 'Step 1 of the framework on real numbers: count every candidate, keep the ones with σ ≥ 3.',
      steps: [['Count each item down its column.', R`\text{Bread } 6,\ \text{Milk } 8,\ \text{Eggs } 3,\ \text{Tea } 5,\ \text{Sugar } 5,\ \text{Biscuits } 4`], ['Count each pair: rows with both ticks.', R`\sigma(\text{Bread, Milk}) = 5 \ (T_1, T_2, T_4, T_8, T_{10})`], ['Keep pairs with σ ≥ 3.', R`7 \text{ of } 15`], ['3-itemsets: only {Milk, Tea, Sugar} (T3, T4, T7).', R`\sigma = 3`], ['4-itemsets: every one has σ ≤ 1.', R`\text{none frequent}`]],
      answer: '14 frequent itemsets: 6 singles, 7 pairs, 1 triple.',
      tg: { say: 'Framework step 1 nijamaana numbers-la: ovvoru candidate-ayum ennunga, σ ≥ 3 irukuradha vechukkonga.',
        steps: ['Ovvoru item-ayum adhoda column-la ennunga.', 'Ovvoru pair-um: rendu tick irukura rows.', 'σ ≥ 3 pairs-a vechukkonga.', '3-itemsets: {Milk, Tea, Sugar} mattum (T3, T4, T7).', '4-itemsets: ellathukkum σ ≤ 1.'],
        answer: '14 frequent itemsets: 6 singles, 7 pairs, 1 triple.' } } },

  { k: 'Worked example', t: 'Step 2: every rule with support, confidence and lift', b: `
    <p>From the 7 frequent pairs (2 rules each) and the frequent triple (6 rules): <b>20 rules</b>. With <b>minconf = 0.6</b>, the faded rows are dropped.</p>
    <div style="max-height:360px;overflow:auto"><table class="t mini">${RULE_HEAD(true)}${RULE_ROWS(RULES30, 0.6)}</table></div>
    <ul class="pts">
      <li><b>15 strong rules</b> pass minconf = 0.6. Of these, 11 have lift &gt; 1, two have lift exactly 1 (Sugar → Milk, Tea → Milk) and two have lift &lt; 1 (Biscuits → Milk, {Sugar, Tea} → Milk).</li>
      <li>The best rules for Selvi akka: <b>Eggs → Bread</b> (c = 1, lift 1.67), <b>Tea ↔ Sugar</b> (c = 0.8, lift 1.6), <b>Biscuits → Tea</b> (c = 0.75, lift 1.5).</li>
      <li>All rules from the same itemset have the same support (0.3 for the triple). Moving an item from X to Y can only lower the confidence: c({Milk, Tea} → Sugar) = 0.75 ≥ c(Tea → {Milk, Sugar}) = 0.6.</li>
    </ul>`,
    tb: `
    <p>7 frequent pairs-la irundhu (ovvonnukkum 2 rules), frequent triple-la irundhu (6 rules): <b>20 rules</b>. <b>minconf = 0.6</b>-la, mangalaana rows drop aagum.</p>
    <div style="max-height:360px;overflow:auto"><table class="t mini">${RULE_HEAD(false)}${RULE_ROWS(RULES30, 0.6)}</table></div>
    <ul class="pts">
      <li><b>15 strong rules</b> minconf = 0.6-a pass pannudhu. Adhula 11-ku lift &gt; 1, rendukku sariyaa 1 (Sugar → Milk, Tea → Milk), rendukku lift &lt; 1 (Biscuits → Milk, {Sugar, Tea} → Milk).</li>
      <li>Selvi akka-kku best rules: <b>Eggs → Bread</b> (c = 1, lift 1.67), <b>Tea ↔ Sugar</b> (c = 0.8, lift 1.6), <b>Biscuits → Tea</b> (c = 0.75, lift 1.5).</li>
      <li>Ore itemset-la irundhu varra ella rules-kkum ore support (triple-ku 0.3). Oru item-a X-la irundhu Y-ku nagatthuna confidence korayum illa same: c({Milk, Tea} → Sugar) = 0.75 ≥ c(Tea → {Milk, Sugar}) = 0.6.</li>
    </ul>`,
    help: { say: 'Each frequent itemset Z of size k gives 2^k − 2 rules. Confidence uses counts we already have; lift needs only s(Y), also already counted.',
      formula: [[R`\#\text{rules from } Z = 2^{|Z|} - 2`, L2s('every non-empty proper subset can be X', 'empty illaadha ovvoru proper subset-um X aagalaam')]],
      steps: [['Rules from 7 pairs and 1 triple.', R`7 \times (2^2 - 2) + 1 \times (2^3 - 2) = 14 + 6 = 20`], ['Eggs → Bread.', R`c = \tfrac33 = 1,\quad \text{lift} = \tfrac{1}{0.6} = 1.6667`], ['Milk → Bread only just passes minconf.', R`c = \tfrac58 = 0.625 \ge 0.6 \;\checkmark`], ['Milk → Biscuits fails.', R`c = \tfrac38 = 0.375 < 0.6`], ['{Milk, Sugar} → Tea.', R`c = \tfrac34 = 0.75,\quad \text{lift} = \tfrac{0.75}{0.5} = 1.5`], ['{Sugar, Tea} → Milk: high confidence, lift below 1.', R`c = \tfrac34 = 0.75,\quad \text{lift} = \tfrac{0.75}{0.8} = 0.9375`]],
      answer: '20 candidate rules, 15 strong at minconf 0.6, 11 of them with lift > 1.',
      tg: { say: 'Size k frequent itemset Z-la irundhu 2^k − 2 rules. Confidence-ku already irukura counts podhum; lift-ku s(Y) mattum venum, adhuvum already ennirukkom.',
        steps: ['7 pairs, 1 triple-la irundhu rules.', 'Eggs → Bread.', 'Milk → Bread minconf-a (konjam-la) pass pannudhu.', 'Milk → Biscuits fail.', '{Milk, Sugar} → Tea.', '{Sugar, Tea} → Milk: confidence adhigam, lift 1-ku keezha.'],
        answer: '20 candidate rules, minconf 0.6-la 15 strong, adhula 11-ku lift > 1.' } },
    check: { q: 'Which strong rule should Selvi akka NOT use for a combo offer?', opts: ['{Eggs} → {Bread}', '{Tea} → {Sugar}', '{Biscuits} → {Milk}'], ans: 2,
      why: 'Biscuits → Milk passes minconf (0.75) but its lift is 0.9375 < 1: biscuit buyers take milk slightly less often than average. The other two have lift 1.67 and 1.6.', hint: 'Look at the lift column.',
      tg: { q: 'Endha strong rule-a Selvi akka combo offer-ku use pannakkoodaadhu?', why: 'Biscuits → Milk minconf-a pass pannudhu (0.75), aana lift 0.9375 < 1: biscuit vaangravanga saadharanatha vida konjam kammi-aa milk edukkuraanga. Matha rendukkum lift 1.67, 1.6.', hint: 'Lift column-a paarunga.' } } },

  { k: 'Common mistakes', t: 'Mistakes students make (and how to avoid them)', b: `
    <table class="t"><tr><th>Mistake</th><th>Wrong</th><th>Right</th></tr>
      <tr><td>Support of a rule = support of X</td><td>s(Tea → Sugar) = s(Tea) = 0.5</td><td>s(X ∪ Y) = s(Tea, Sugar) = <b>0.4</b></td></tr>
      <tr><td>Confidence divided by N</td><td>c = σ(X ∪ Y) / N = 4/10</td><td>c = σ(X ∪ Y) / σ(X) = 4/5 = <b>0.8</b></td></tr>
      <tr><td>Dividing by the wrong side</td><td>c(Milk → Bread) = 5/6</td><td>divide by σ(<b>Milk</b>): 5/8 = <b>0.625</b></td></tr>
      <tr><td>Lift divided by s(X)</td><td>lift = c / s(X)</td><td>lift = c / s(<b>Y</b>)</td></tr>
      <tr><td>Trusting confidence alone</td><td>Biscuits → Milk (0.75) is a good rule</td><td>lift 0.9375 &lt; 1: <b>not</b> useful</td></tr>
      <tr><td>Reading → as "causes"</td><td>tea makes people buy sugar</td><td>they occur <b>together</b>; the rule shows co-occurrence only</td></tr>
      <tr><td>Counting "any item of X"</td><td>bill with Tea <i>or</i> Sugar counts</td><td>the bill must contain <b>every</b> item of X</td></tr>
      <tr><td>Rules count = 2<sup>d</sup></td><td>6 items → 64 rules</td><td>3<sup>d</sup> − 2<sup>d+1</sup> + 1 = <b>602</b></td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Thappu</th><th>Thappaana vazhi</th><th>Sariyaana vazhi</th></tr>
      <tr><td>Rule support = X support</td><td>s(Tea → Sugar) = s(Tea) = 0.5</td><td>s(X ∪ Y) = s(Tea, Sugar) = <b>0.4</b></td></tr>
      <tr><td>Confidence-a N-aal divide</td><td>c = σ(X ∪ Y) / N = 4/10</td><td>c = σ(X ∪ Y) / σ(X) = 4/5 = <b>0.8</b></td></tr>
      <tr><td>Thappaana side-aal divide</td><td>c(Milk → Bread) = 5/6</td><td>σ(<b>Milk</b>)-aal divide: 5/8 = <b>0.625</b></td></tr>
      <tr><td>Lift-a s(X)-aal divide</td><td>lift = c / s(X)</td><td>lift = c / s(<b>Y</b>)</td></tr>
      <tr><td>Confidence-a mattum nambradhu</td><td>Biscuits → Milk (0.75) nalla rule</td><td>lift 0.9375 &lt; 1: useful <b>illa</b></td></tr>
      <tr><td>→-a "kaaranam" nu padikkuradhu</td><td>tea dhaan sugar vaanga vekkudhu</td><td><b>serndhu</b> varudhu; rule co-occurrence mattum kaattum</td></tr>
      <tr><td>"X-la edhaavadhu oru item" ennuradhu</td><td>Tea <i>illa</i> Sugar irukura bill count</td><td>bill-la X-oda <b>ella</b> items-um irukkanum</td></tr>
      <tr><td>Rules count = 2<sup>d</sup></td><td>6 items → 64 rules</td><td>3<sup>d</sup> − 2<sup>d+1</sup> + 1 = <b>602</b></td></tr></table>`,
    help: { say: 'Most mistakes come from dividing by the wrong number. Support divides by N, confidence by σ(X), lift by s(Y).',
      steps: [['Support of a rule uses all its items.', R`s(X \to Y) = s(X \cup Y)`], ['Confidence divides by the if-part.', R`c = \sigma(X \cup Y) / \sigma(X)`], ['Lift divides the confidence by the then-part.', R`\text{lift} = c / s(Y)`], ['A bill counts only if it has every item.', R`X \subseteq t`]],
      answer: 'N for support, σ(X) for confidence, s(Y) for lift; every item must be present.',
      tg: { say: 'Perumbaalum thappugal thappaana number-aal divide panradhaala varudhu. Support N-aal, confidence σ(X)-aal, lift s(Y)-aal.',
        steps: ['Rule support adhoda ella items-ayum use pannum.', 'Confidence if-part-aal divide pannum.', 'Lift confidence-a then-part-aal divide pannum.', 'Ella item-um irundha dhaan bill count aagum.'],
        answer: 'Support-ku N, confidence-ku σ(X), lift-ku s(Y); ella item-um irukkanum.' } },
    check: { q: 'A student writes c(Tea → Sugar) = 4/10 = 0.4. What went wrong?', opts: [['Divided by N instead of σ(Tea)', 'σ(Tea)-ku badhila N-aal divide pannaar'], ['Used the wrong numerator', 'Thappaana numerator'], ['Nothing, 0.4 is right', 'Thappu illa, 0.4 correct']], ans: 0,
      why: '4/10 is the support of the rule. Confidence divides the same 4 by σ(Tea) = 5: 0.8.', hint: 'Confidence looks only at the bills with X.',
      tg: { q: 'Oru student c(Tea → Sugar) = 4/10 = 0.4 nu ezhudhuraar. Enna thappu?', why: '4/10 = rule support. Confidence adhe 4-a σ(Tea) = 5-aal divide pannum: 0.8.', hint: 'Confidence X irukura bills-a mattum paakkum.' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Tracing support(), confidence and lift line by line', b: `
    <p>${L2s('A tiny shop with 4 bills keeps the trace short. The function <code>support</code> loops over the bills, tests <code>X &lt;= t</code> and counts. Then confidence and lift are one line each.', '4 bills irukura chinna kadai trace-a chinnadha vekkum. <code>support</code> function bills mela loop panni, <code>X &lt;= t</code> test panni, ennum. Appuram confidence, lift ovvonnum oru line.')}</p>
    <p class="stepinfo" style="margin:10px 0">${L2s('<b>Left:</b> the code, with the running line lit. <b>Top:</b> the bills, with the one being tested lit. <b>Right:</b> every variable and how it got its value.', '<b>Left:</b> code, run aagura line light aagum. <b>Mela:</b> bills, test aagura bill light aagum. <b>Right:</b> ovvoru variable-um, adhoda value epdi vandhuchu.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The loop counts the bills that contain X ∪ Y = {Tea, Sugar}: bills 1 and 3, so 2 of 4. Tea is in 3 of 4 bills and Sugar in 2 of 4.',
      steps: [['support({Tea, Sugar}): bills 1 and 3 contain both.', R`\tfrac24 = 0.5`], ['support({Tea}): bills 1, 2, 3.', R`\tfrac34 = 0.75`], ['Confidence.', R`\tfrac{0.5}{0.75} = 0.667`], ['support({Sugar}): bills 1 and 3.', R`\tfrac24 = 0.5`], ['Lift.', R`\tfrac{0.667}{0.5} = 1.333`]],
      answer: 'Printed: 0.5 0.75 0.667 1.333',
      tg: { say: 'Loop X ∪ Y = {Tea, Sugar} irukura bills-a ennum: bills 1, 3, so 4-la 2. Tea 4-la 3 bills-la, Sugar 4-la 2-la.',
        steps: ['support({Tea, Sugar}): bills 1, 3-la rendum irukku.', 'support({Tea}): bills 1, 2, 3.', 'Confidence.', 'support({Sugar}): bills 1, 3.', 'Lift.'],
        answer: 'Print aagum: 0.5 0.75 0.667 1.333' } } },
];

/* ---------- Maths lab ---------- */
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const LIFT_BANDS = (top) => [{ y1: 0, y2: 0.95, color: '#c9403a', label: '❌ lift < 0.95: negative' }, { y1: 0.95, y2: 1.05, color: '#d97706', label: '⚠ ≈ 1: independent' }, { y1: 1.05, y2: top, color: '#0f766e', label: '✅ lift > 1.05: positive' }];
const liftVerdict = l => zoneLift(l) === 'ok'
  ? L2(`✅ <b>Positive association</b> (lift ${f3(l)}): X makes Y about ${f2(l)} times as likely as in an average bill. Worth acting on (shelf, combo offer).`, `✅ <b>Positive association</b> (lift ${f3(l)}): X, Y-a saadharana bill-a vida kittatthatta ${f2(l)} madangu adhiga chance aakkudhu. Action edukkalaam (shelf, combo offer).`)
  : zoneLift(l) === 'mid'
  ? L2(`⚠ <b>About independent</b> (lift ${f3(l)}): knowing X hardly changes the chance of Y. Even a high confidence here only reflects how common Y is.`, `⚠ <b>Kittatthatta independent</b> (lift ${f3(l)}): X therinjaalum Y chance perusaa maaradhu. Inga confidence adhigama irundhaalum adhu Y evlo common nu mattum kaattum.`)
  : L2(`❌ <b>Negative association</b> (lift ${f3(l)}): bills with X have Y <b>less</b> often than average. Do not promote X → Y.`, `❌ <b>Negative association</b> (lift ${f3(l)}): X irukura bills-la Y saadharanatha vida <b>kammi</b>. X → Y-a promote pannaadheenga.`);

const MATHLAB = [
  { t: 'Support and minsup explorer', tag: 'Step 1',
    intro: { word: 'Support and frequent itemsets', plain: 'Support = the share of bills that contain an itemset. minsup is the bar an itemset must clear to be called <b>frequent</b>. Move the bar and see which itemsets survive.',
      maths: `${T(R`s(X) = \sigma(X)/N`)}; ${T(R`X`)} frequent ${T(R`\iff s(X) \ge \text{minsup}`)}. Since ${T(R`X \subseteq Z \Rightarrow s(Z) \le s(X)`)}, bigger itemsets sit lower on the graph.`,
      ml: 'minsup is the first knob of every association-rule miner (mlxtend, Spark FP-Growth, R arules). Too low: thousands of chance patterns and a slow search. Too high: only obvious best-sellers.',
      eg: 'minsup = 0.3 → 14 frequent itemsets → 20 rules → 15 with confidence ≥ 0.6.',
      tg: { plain: 'Support = oru itemset irukura bills-oda pangu. minsup = <b>frequent</b> nu solla oru itemset thaanda vendiya bar. Bar-a nagatthi endha itemsets thappudhu nu paarunga.',
        maths: `${T(R`s(X) = \sigma(X)/N`)}; s(X) ≥ minsup-na X frequent. ${T(R`X \subseteq Z \Rightarrow s(Z) \le s(X)`)}, so periya itemsets graph-la keezha irukkum.`,
        ml: 'minsup ovvoru association-rule miner-oda (mlxtend, Spark FP-Growth, R arules) first knob. Romba kammi: aayiram chance patterns, slow search. Romba adhigam: theriyura best-sellers mattum.',
        eg: 'minsup = 0.3 → 14 frequent itemsets → 20 rules → 15-ku confidence ≥ 0.6.' } },
    say: 'Each bar is one of the 33 itemsets that appear in at least one bill, sorted by support (colour = size: 1, 2, 3 or 4 items). Move <b>minsup</b>: bars in the green zone are frequent, amber ones just miss. The impact table shows how minsup changes the number of itemsets and rules.',
    say_tg: 'Ovvoru bar-um kuranjadhu oru bill-la irukura 33 itemsets-la onnu, support order-la (colour = size: 1, 2, 3, 4 items). <b>minsup</b>-a nagatthunga: green zone bars frequent, amber konjam-la miss. Impact table minsup itemsets, rules ennikkai-a epdi maathudhu nu kaattum.',
    widget(el){
      const SORTED = SEEN.slice().sort((a, b) => sig(b) - sig(a) || a.length - b.length);
      const KC = ['', '#2e44b8', '#0f766e', '#6d4bc2', '#b45309'];
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('s ≥ minsup: frequent', 's ≥ minsup: frequent')}</span><span class="z-mid">⚠ ${L2('within 0.1 below minsup: near miss', 'minsup-ku 0.1 keezha: konjam-la miss')}</span><span class="z-bad">❌ ${L2('far below: infrequent', 'romba keezha: infrequent')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('What minsup does (impact table, minconf = 0.6)', 'minsup enna pannudhu (impact table, minconf = 0.6)')}</div><div class="imp"></div>`;
      const segsOf = () => SORTED.map((X, i) => ({ x1: i + 1, y1: 0, x2: i + 1, y2: sup(X), color: KC[X.length], width: 9 }));
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, SORTED.length + 1], y: [0, 0.9], xlabel: L2s('itemsets, sorted by support', 'itemsets, support order-la'), ylabel: 'support s(X)', segs: segsOf() });
      let ms = 0.3;
      const go = () => {
        const F = freqAt(ms), R = rulesFrom(F), S = R.filter(r => r.c >= 0.6 - 1e-9);
        pl.draw({ segs: segsOf(), hbands: [{ y1: 0, y2: Math.max(0, ms - 0.1), color: '#c9403a' }, { y1: Math.max(0, ms - 0.1), y2: ms, color: '#d97706' }, { y1: ms, y2: 0.9, color: '#0f766e', label: L2s('frequent', 'frequent') }], hlines: [{ y: ms, label: `minsup = ${f2(ms)}` }],
          texts: SORTED.slice(0, 6).map((X, i) => ({ x: i + 1, y: sup(X) + 0.03, t: ord(X).map(w => w[0] + w[1]).join(''), anchor: 'middle' })) });
        const byK = [1, 2, 3, 4].map(k => F.filter(X => X.length === k).length);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${F.length} ${L2('frequent itemsets', 'frequent itemsets')}</div>${tex(`\\sigma_{\\min} = \\lceil ${f2(ms)} \\times ${N} \\rceil = ${Math.ceil(ms * N - 1e-9)}`)}<p>${L2('By size', 'Size vaariyaa')}: ${byK.map((c, k) => `${k + 1}-itemsets: <b>${c}</b>`).join(', ')}</p><p class="stepinfo">${F.filter(X => X.length > 1).map(setTxt).join(' · ') || L2('no frequent itemset with 2 or more items', '2 illa adhiga items irukura frequent itemset illa')}</p>`;
        el.querySelector('.zv').innerHTML = ms <= 0.1 + 1e-9 ? `<div class="zverdict z-mid">${L2(`⚠ <b>minsup = ${f2(ms)} is very low</b>: ${F.length} itemsets and ${R.length} rules. Patterns seen in a single bill are just chance; on a big shop this search would also be very slow.`, `⚠ <b>minsup = ${f2(ms)} romba kammi</b>: ${F.length} itemsets, ${R.length} rules. Oru bill-la mattum paatha patterns verum chance; periya kadai-la indha search romba slow-um aagum.`)}</div>`
          : ms <= 0.4 + 1e-9 ? `<div class="zverdict z-ok">${L2(`✅ <b>minsup = ${f2(ms)} is a sensible choice</b> for 10 bills: ${F.length} frequent itemsets, ${R.length} rules, ${S.length} of them strong (c ≥ 0.6).`, `✅ <b>minsup = ${f2(ms)} 10 bills-ku nalla choice</b>: ${F.length} frequent itemsets, ${R.length} rules, adhula ${S.length} strong (c ≥ 0.6).`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ <b>minsup = ${f2(ms)} is too high</b>: only ${F.length} itemsets and ${R.length} rules survive. Useful patterns such as Tea → Sugar (s = 0.4) are lost.`, `❌ <b>minsup = ${f2(ms)} romba adhigam</b>: ${F.length} itemsets, ${R.length} rules mattum meedhi. Tea → Sugar (s = 0.4) maadhiri useful patterns poidum.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>minsup</th><th>σ ≥</th><th>${L2('frequent itemsets', 'frequent itemsets')}</th><th>${L2('rules', 'rules')}</th><th>${L2('strong (c ≥ 0.6)', 'strong (c ≥ 0.6)')}</th><th>zone</th></tr>${[0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8].map(m => { const f = freqAt(m), r = rulesFrom(f); return `<tr class="${Math.abs(m - ms) < 1e-9 ? 'cur' : ''}"><td>${f2(m)}</td><td>${Math.ceil(m * N - 1e-9)}</td><td>${f.length}</td><td>${r.length}</td><td>${r.filter(x => x.c >= 0.6 - 1e-9).length}</td><td>${m <= 0.1 + 1e-9 ? '⚠' : m <= 0.4 + 1e-9 ? '✅' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'minsup', min: 0.1, max: 0.8, step: 0.1, value: ms, fmt: v => f2(v), onInput: v => { ms = Math.round(v * 10) / 10; go(); } });
      go();
    } },

  { t: 'Lift explorer', tag: 'Step 2',
    intro: { word: 'Lift: association compared with chance', plain: 'Fix how common X and Y are. Then slide how often they appear <b>together</b>. If together-ness equals what chance gives (s(X) × s(Y)), lift = 1. More than that: positive. Less: negative.',
      maths: `${T(R`\text{lift} = \dfrac{s(X \cup Y)}{s(X)\,s(Y)}`)} is a straight line in ${T(R`s(X \cup Y)`)}, through 0, equal to 1 at ${T(R`s(X)s(Y)`)}. It can only live between ${T(R`\max(0, s(X) + s(Y) - 1)`)} and ${T(R`\min(s(X), s(Y))`)}.`,
      ml: 'Lift is the standard ranking score of association rules: mlxtend and Spark both output it. Leverage and conviction are printed next to it.',
      eg: 's(Tea) = 0.5, s(Sugar) = 0.5, s(Tea, Sugar) = 0.4 → lift 1.6 (independence would give 0.25).',
      tg: { plain: 'X, Y evlo common nu fix pannunga. Appuram rendum <b>serndhu</b> evlo adikkadi varudhu nu slide pannunga. Serndhu varradhu chance kudukkura alavu (s(X) × s(Y))-na lift = 1. Adha vida adhigam: positive. Kammi: negative.',
        maths: `${T(R`\text{lift} = \dfrac{s(X \cup Y)}{s(X)\,s(Y)}`)} ${T(R`s(X \cup Y)`)}-la oru straight line, 0 vazhiya pogum, ${T(R`s(X)s(Y)`)}-la 1. Idhu ${T(R`\max(0, s(X) + s(Y) - 1)`)}-kkum ${T(R`\min(s(X), s(Y))`)}-kkum naduvula mattum irukkum.`,
        ml: 'Lift association rules-oda standard ranking score: mlxtend, Spark rendum adha kudukkum. Pakkathula leverage, conviction-um print aagum.',
        eg: 's(Tea) = 0.5, s(Sugar) = 0.5, s(Tea, Sugar) = 0.4 → lift 1.6 (independence-la 0.25 dhaan).' } },
    say: 'Pick a rule from the shop (or the canteen) or set the three supports yourself. The line is the lift for every possible s(X ∪ Y); the dot is your rule. The impact table shows what happens to confidence, lift, leverage and conviction as s(X ∪ Y) moves.',
    say_tg: 'Kadai-la (illa canteen-la) irundhu oru rule choose pannunga, illa moonu supports-ayum neengale set pannunga. Line = ovvoru possible s(X ∪ Y)-kkum lift; dot = unga rule. s(X ∪ Y) nagara nagara confidence, lift, leverage, conviction enna aagudhu nu impact table kaattum.',
    widget(el){
      const PRE = [['Tea → Sugar', 0.5, 0.5, 0.4], ['Tea → Milk', 0.5, 0.8, 0.4], ['Biscuits → Milk', 0.4, 0.8, 0.3], ['Eggs → Bread', 0.3, 0.6, 0.3], ['Tea → Coffee (canteen)', 0.2, 0.8, 0.15]];
      el.innerHTML = `<div class="chips">${PRE.map((p, i) => `<button data-i="${i}">${p[0]}</button>`).join('')}</div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('lift > 1.05: positive association', 'lift > 1.05: positive association')}</span><span class="z-mid">⚠ ${L2('0.95 to 1.05: about independent', '0.95–1.05: kittatthatta independent')}</span><span class="z-bad">❌ ${L2('lift < 0.95: negative association', 'lift < 0.95: negative association')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Same s(X) and s(Y), different s(X ∪ Y) (impact table)', 'Ore s(X), s(Y), vera vera s(X ∪ Y) (impact table)')}</div><div class="imp"></div>`;
      let sx = 0.5, sy = 0.5, sxy = 0.4;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [0, 3.2], xlabel: 's(X ∪ Y)', ylabel: 'lift', hbands: LIFT_BANDS(3.2) });
      const sl = el.querySelector('.sl');
      const lo = () => Math.max(0, Math.round((sx + sy - 1) * 100) / 100), hi = () => Math.min(sx, sy);
      const meas = (a, b, j) => { const c = j / a, l = j / (a * b); return { c, l, lev: j - a * b, conv: c >= 1 - 1e-12 ? Infinity : (1 - b) / (1 - c) }; };
      const fc = v => Number.isFinite(v) ? f3(v) : '∞';
      const go = () => {
        sxy = Math.min(Math.max(sxy, lo()), hi());
        const m = meas(sx, sy, sxy), ind = sx * sy;
        pl.draw({ hbands: LIFT_BANDS(3.2), fns: [{ f: x => x >= lo() - 1e-9 && x <= hi() + 1e-9 ? x / ind : NaN, color: '#2e44b8' }], vlines: [{ x: ind, label: L2s('independence', 'independence'), color: '#667085' }], points: [{ x: sxy, y: Math.min(m.l, 3.15), label: `lift ${f3(m.l)}`, color: '#d97706', r: 8 }] });
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">lift = ${f3(m.l)}</div>${tex(`c = \\frac{s(X\\cup Y)}{s(X)} = \\frac{${f2(sxy)}}{${f2(sx)}} = ${f4(m.c)}`)}${tex(`\\text{lift} = \\frac{c}{s(Y)} = \\frac{${f4(m.c)}}{${f2(sy)}} = ${f4(m.l)}`)}${tex(`\\text{leverage} = ${f2(sxy)} - ${f2(sx)} \\times ${f2(sy)} = ${f4(m.lev)}`)}${tex(Number.isFinite(m.conv) ? `\\text{conviction} = \\frac{1 - ${f2(sy)}}{1 - ${f4(m.c)}} = ${f4(m.conv)}` : `\\text{conviction} = \\frac{1 - ${f2(sy)}}{0} = \\infty`)}<p class="stepinfo">${L2(`Independence would give s(X ∪ Y) = ${f2(sx)} × ${f2(sy)} = ${f4(ind)}. Allowed range: ${f2(lo())} to ${f2(hi())}.`, `Independence-la s(X ∪ Y) = ${f2(sx)} × ${f2(sy)} = ${f4(ind)}. Allowed range: ${f2(lo())} to ${f2(hi())}.`)}</p>`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zoneLift(m.l)}">${liftVerdict(m.l)}${m.c >= 0.7 && m.l <= 1.05 ? L2(' <b>Note:</b> the confidence is high, but lift shows it is not a real association.', ' <b>Gavanam:</b> confidence adhigam, aana idhu nijamaana association illa nu lift kaattudhu.') : ''}</div>`;
        const js = [...new Set([lo(), ind / 2, ind, Math.min(hi(), ind * 1.5), hi(), sxy].map(v => Math.round(Math.min(Math.max(v, lo()), hi()) * 10000) / 10000))].sort((a, b) => a - b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>s(X ∪ Y)</th><th>${L2('confidence', 'confidence')}</th><th>lift</th><th>leverage</th><th>conviction</th><th>zone</th></tr>${js.map(j => { const q = meas(sx, sy, j); return `<tr class="${Math.abs(j - sxy) < 1e-4 ? 'cur' : ''}"><td>${f4(j)}</td><td>${f3(q.c)}</td><td>${f3(q.l)}</td><td>${f4(q.lev)}</td><td>${fc(q.conv)}</td><td>${ZI[zoneLift(q.l)]}</td></tr>`; }).join('')}</table>`;
      };
      const sX = MK.slider(sl, { label: 's(X)', min: 0.1, max: 0.9, step: 0.05, value: sx, fmt: v => f2(v), onInput: v => { sx = v; go(); } });
      const sY = MK.slider(sl, { label: 's(Y)', min: 0.1, max: 0.9, step: 0.05, value: sy, fmt: v => f2(v), onInput: v => { sy = v; go(); } });
      const sJ = MK.slider(sl, { label: 's(X ∪ Y)', min: 0, max: 0.9, step: 0.01, value: sxy, fmt: v => f2(v), onInput: v => { sxy = v; go(); } });
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { const p = PRE[+b.dataset.i]; sx = p[1]; sy = p[2]; sxy = p[3]; el.querySelectorAll('.chips button').forEach(x => x.classList.toggle('on', x === b)); if (sX && sX.set){ sX.set(sx); sY.set(sy); sJ.set(sxy); } go(); });
      go();
    } },

  { t: 'The confidence trap', tag: 'Careful',
    intro: { word: 'Why confidence alone can mislead', plain: 'Keep the confidence of X → Y fixed. Now make Y more and more common. The same confidence goes from impressive to worthless, because Y would have been in the bill anyway.',
      maths: `${T(R`\text{lift} = c / s(Y)`)}: for a fixed ${T('c')} this is a hyperbola in ${T(R`s(Y)`)}. It crosses 1 exactly at ${T(R`s(Y) = c`)}, so a rule is useful only when ${T(R`c > s(Y)`)}.`,
      ml: 'This is why real systems rank by lift (or filter with lift > 1) after the minconf filter: a list ranked only by confidence fills up with "→ milk", "→ bread", "→ carry bag".',
      eg: 'Tea → Coffee: c = 0.75 but s(Coffee) = 0.8, so lift = 0.9375.',
      tg: { plain: 'X → Y confidence-a fix pannunga. Ippo Y-a konjam konjamaa common aakkunga. Ore confidence "super"-la irundhu "waste"-ku pogum, yenna Y eppadiyum bill-la vandhirukkum.',
        maths: `${T(R`\text{lift} = c / s(Y)`)}: fix-aana c-ku idhu ${T(R`s(Y)`)}-la oru hyperbola. Sariyaa ${T(R`s(Y) = c`)}-la 1-a cross pannum, so ${T(R`c > s(Y)`)}-na mattum rule useful.`,
        ml: 'Adhanaala dhaan real systems minconf filter-ku appuram lift-aal rank pannum (illa lift > 1 filter): confidence-aal mattum rank panna list "→ milk", "→ bread", "→ carry bag"-aal nirambidum.',
        eg: 'Tea → Coffee: c = 0.75, aana s(Coffee) = 0.8, so lift = 0.9375.' } },
    say: 'Set the confidence of the rule, then move s(Y), how common the then-item is. The curve shows the lift for every s(Y); the dot is your setting. Take the tour for the tea and coffee story.',
    say_tg: 'Rule confidence-a set pannunga, appuram s(Y)-a (then-item evlo common) nagatthunga. Curve ovvoru s(Y)-kkum lift kaattum; dot = unga setting. Tea, coffee kadhai-kku tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('lift > 1.05: the rule adds information', 'lift > 1.05: rule pudhu information kudukkudhu')}</span><span class="z-mid">⚠ ${L2('c ≈ s(Y): no better than chance', 'c ≈ s(Y): chance-a vida better illa')}</span><span class="z-bad">❌ ${L2('c < s(Y): misleading', 'c < s(Y): emaathum')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Same confidence, more and more common Y (impact table)', 'Ore confidence, Y konjam konjamaa common (impact table)')}</div><div class="imp"></div>`;
      let c = 0.75, sy = 0.8;
      const curve = cc => ({ f: x => x > 0.04 ? cc / x : NaN, color: '#2e44b8' });
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [0, 3], xlabel: 's(Y): how common the then-item is', ylabel: 'lift', hbands: LIFT_BANDS(3), fns: [curve(c)] });
      const go = () => {
        const l = c / sy;
        pl.draw({ hbands: LIFT_BANDS(3), fns: [curve(c)], hlines: [{ y: 1, label: 'lift = 1', color: '#667085' }], vlines: [{ x: c, label: `s(Y) = c = ${f2(c)}` }], points: [{ x: sy, y: Math.min(l, 2.95), label: `lift ${f3(l)}`, color: '#d97706', r: 8 }] });
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">lift = ${f3(l)}</div>${tex(`\\text{lift} = \\frac{c}{s(Y)} = \\frac{${f2(c)}}{${f2(sy)}} = ${f4(l)}`)}<p>${L2(`A random bill has Y with chance ${f2(sy)}. A bill with X has Y with chance ${f2(c)}.`, `Random bill-la Y chance ${f2(sy)}. X irukura bill-la Y chance ${f2(c)}.`)}</p>`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zoneLift(l)}">${zoneLift(l) === 'ok' ? L2(`✅ Confidence ${f2(c)} is well above the baseline ${f2(sy)}: X really raises the chance of Y.`, `✅ Confidence ${f2(c)} baseline ${f2(sy)}-a vida nalla mela: X nijamaave Y chance-a yeththudhu.`) : zoneLift(l) === 'mid' ? L2(`⚠ Confidence ${f2(c)} is about the same as the baseline ${f2(sy)}: the rule only repeats how common Y is.`, `⚠ Confidence ${f2(c)} baseline ${f2(sy)}-kku kittatthatta same: rule Y evlo common nu mattum thirumba solludhu.`) : L2(`❌ Confidence ${f2(c)} looks good, but it is <b>below</b> the baseline ${f2(sy)}. This is the tea and coffee trap.`, `❌ Confidence ${f2(c)} nalla theriyudhu, aana baseline ${f2(sy)}-a vida <b>kammi</b>. Idhu dhaan tea-coffee trap.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>s(Y)</th><th>c</th><th>lift</th><th>${L2('verdict', 'verdict')}</th></tr>${[0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0].map(y => `<tr class="${Math.abs(y - sy) < 1e-9 ? 'cur' : ''}"><td>${f2(y)}</td><td>${f2(c)}</td><td>${f3(c / y)}</td><td>${ZI[zoneLift(c / y)]}</td></tr>`).join('')}</table>`;
      };
      const sC = MK.slider(el.querySelector('.sl'), { label: L2s('confidence c', 'confidence c'), min: 0.3, max: 1, step: 0.05, value: c, fmt: v => f2(v), onInput: v => { c = v; go(); } });
      const sY = MK.slider(el.querySelector('.sl'), { label: 's(Y)', min: 0.1, max: 1, step: 0.05, value: sy, fmt: v => f2(v), onInput: v => { sy = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · A rare consequent.</b> Confidence 0.75 and Y in only half the bills: X raises the chance of Y from 0.5 to 0.75.', '<b>1 · Rare consequent.</b> Confidence 0.75, Y paadhi bills-la mattum: X, Y chance-a 0.5-la irundhu 0.75-ku yeththudhu.'), tex: R`\text{lift} = \tfrac{0.75}{0.5} = 1.5`,
          draw: { fns: [curve(0.75)], points: [{ x: 0.5, y: 1.5, label: 'lift 1.5', color: '#0f766e', r: 8 }] } },
        { t: L2('<b>2 · The break-even point.</b> When Y is in 75% of all bills, a confidence of 0.75 adds nothing: lift = 1.', '<b>2 · Break-even point.</b> Y 75% bills-la irundha, 0.75 confidence edhuvum serkkaadhu: lift = 1.'), tex: R`\text{lift} = \tfrac{0.75}{0.75} = 1`,
          draw: { fns: [curve(0.75)], hlines: [{ y: 1, label: 'lift = 1', color: '#667085' }], points: [{ x: 0.75, y: 1, label: 'lift 1', color: '#d97706', r: 8 }] } },
        { t: L2('<b>3 · Tea → Coffee.</b> In the canteen 80% of everyone takes coffee. 75% of tea drinkers do: slightly less. Lift falls below 1.', '<b>3 · Tea → Coffee.</b> Canteen-la ellarula 80% coffee edukkuraanga. Tea kudikkuravangala 75%: konjam kammi. Lift 1-ku keezha.'), tex: R`\text{lift} = \tfrac{0.75}{0.8} = 0.9375`,
          draw: { fns: [curve(0.75)], points: [{ x: 0.8, y: 0.9375, label: 'Tea → Coffee 0.9375', color: '#c9403a', r: 8 }] } },
        { t: L2('<b>4 · The same numbers in Selvi akka\'s shop.</b> Biscuits → Milk: c = 3/4 and Milk is in 8 of 10 bills.', '<b>4 · Selvi akka kadai-la adhe numbers.</b> Biscuits → Milk: c = 3/4, Milk 10-la 8 bills-la.'), tex: R`\tfrac{3/4}{8/10} = 0.9375`,
          draw: { fns: [curve(0.75)], points: [{ x: 0.8, y: 0.9375, label: 'Biscuits → Milk', color: '#c9403a', r: 8 }] } },
        { t: L2('<b>5 · The rule to remember.</b> Every confidence has its own curve. A rule helps only to the left of s(Y) = c, where the curve is above lift = 1.', '<b>5 · Nyaabagam vechukka vendiya rule.</b> Ovvoru confidence-kkum thani curve. s(Y) = c-ku left-la mattum, curve lift = 1-ku mela irukkum idathula, rule help pannum.'), tex: R`\text{lift} > 1 \iff c > s(Y)`,
          draw: { fns: [curve(0.5), curve(0.75), { f: x => x > 0.04 ? 1 / x : NaN, color: '#6d4bc2' }], hlines: [{ y: 1, label: 'lift = 1', color: '#667085' }], points: [{ x: 0.5, y: 1, label: 'c = 0.5', color: '#2e44b8' }, { x: 0.75, y: 1, label: 'c = 0.75', color: '#2e44b8' }, { x: 1, y: 1, label: 'c = 1', color: '#6d4bc2', left: true }] } },
      ], { title: L2('The trap on this graph', 'Indha graph-la trap'), onEnd: go });
      void sC; void sY;
    } },

  { t: 'How big is the search?', tag: 'Counting',
    intro: { word: 'Number of itemsets and rules', plain: 'With d items, every item can be in or out of an itemset (2 ways), and in X, in Y or in neither for a rule (3 ways). These powers grow so fast that trying everything soon becomes impossible.',
      maths: `${T(R`\#\text{itemsets} = 2^d - 1`)}, ${T(R`\#\text{rules} = 3^d - 2^{d+1} + 1`)}. The graph uses ${T(R`\log_{10}`)} on the vertical axis: each step up is 10 times more.`,
      ml: 'This explosion is the reason for the two-step framework and for clever algorithms: Apriori (Topic 24) prunes with downward closure, ECLAT (Topic 25) counts with bill-id lists, FP-Growth compresses the data into a tree.',
      eg: 'd = 6 → 63 itemsets, 602 rules. d = 20 → about 3.5 billion rules.',
      tg: { plain: 'd items irundha, ovvoru item-um itemset-la ulla illa veliya (2 vazhi), rule-ku X-la, Y-la, illa rendulayum illa (3 vazhi). Indha powers avlo vegama valarum, ellathaiyum try panradhu seekiram mudiyaadhu.',
        maths: `${T(R`\#\text{itemsets} = 2^d - 1`)}, ${T(R`\#\text{rules} = 3^d - 2^{d+1} + 1`)}. Graph-oda vertical axis ${T(R`\log_{10}`)}: ovvoru step mela-um 10 madangu.`,
        ml: 'Indha explosion dhaan two-step framework-kkum smart algorithms-kkum kaaranam: Apriori (Topic 24) downward closure vechu prune pannum, ECLAT (Topic 25) bill-id lists vechu ennum, FP-Growth data-va oru tree-aa surukkum.',
        eg: 'd = 6 → 63 itemsets, 602 rules. d = 20 → kittatthatta 3.5 billion rules.' } },
    say: 'Move <b>d</b>, the number of items in the shop. Teal = log₁₀ of the number of itemsets, purple = log₁₀ of the number of rules. The working shows the formula with your d, and the table estimates the brute-force time if checking one rule on all bills took one microsecond.',
    say_tg: '<b>d</b>-a (kadai-la items ennikkai) nagatthunga. Teal = itemsets ennikkai-oda log₁₀, purple = rules ennikkai-oda log₁₀. Working unga d-oda formula-va kaattum; oru rule-a ella bills-layum check panna oru microsecond aagum na brute force-ku evlo time nu table sollum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('d ≤ 10: brute force is fine', 'd ≤ 10: brute force OK')}</span><span class="z-mid">⚠ ${L2('10 < d ≤ 16: minutes to hours', '10 < d ≤ 16: nimidangal to manineram')}</span><span class="z-bad">❌ ${L2('d > 16: impossible without pruning', 'd > 16: pruning illaama mudiyaadhu')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('How the count grows (impact table)', 'Count epdi valarudhu (impact table)')}</div><div class="imp"></div>`;
      const nI = d => 2 ** d - 1, nR = d => 3 ** d - 2 ** (d + 1) + 1;
      const big = v => v < 1e7 ? Math.round(v).toLocaleString('en-IN') : v.toExponential(2).replace('e+', ' × 10^');
      const time = v => { const s = v * 1e-6; return s < 1 ? L2('under a second', 'oru second-ku kammi') : s < 120 ? `${f2(s)} s` : s < 7200 ? `${f2(s / 60)} min` : s < 2 * 86400 ? `${f2(s / 3600)} ${L2('hours', 'manineram')}` : s < 2 * 31557600 ? `${f2(s / 86400)} ${L2('days', 'naal')}` : `${big(s / 31557600)} ${L2('years', 'varusham')}`; };
      const zoneD = d => d <= 10 ? 'ok' : d <= 16 ? 'mid' : 'bad';
      const pl = MK.plot(el.querySelector('.plothost'), { x: [1, 30], y: [0, 15], xlabel: 'd (items)', ylabel: 'log10(count)', bands: [{ x1: 1, x2: 10, color: '#0f766e', label: '✅' }, { x1: 10, x2: 16, color: '#d97706', label: '⚠' }, { x1: 16, x2: 30, color: '#c9403a', label: '❌' }],
        fns: [{ f: d => Math.log10(2 ** d - 1), color: '#0f766e', label: 'itemsets' }, { f: d => d >= 2 ? Math.log10(3 ** d - 2 ** (d + 1) + 1) : NaN, color: '#6d4bc2', label: 'rules' }] });
      let d = 6;
      const go = () => {
        pl.draw({ points: [{ x: d, y: Math.log10(nI(d)), label: big(nI(d)), color: '#0f766e' }, ...(d >= 2 ? [{ x: d, y: Math.log10(nR(d)), label: big(nR(d)), color: '#6d4bc2' }] : [])], vlines: [{ x: d, label: `d = ${d}` }] });
        el.querySelector('.mlwork').innerHTML = `${tex(`2^{${d}} - 1 = ${nI(d) < 1e15 ? nI(d) : nI(d).toExponential(3)}`)}${tex(`3^{${d}} - 2^{${d + 1}} + 1 = ${3 ** d < 1e15 ? `${3 ** d} - ${2 ** (d + 1)} + 1 = ${nR(d)}` : nR(d).toExponential(3)}`)}<div class="mlbig">${big(nR(d))} ${L2('rules', 'rules')}</div><p class="stepinfo">${L2('Brute force at 1 µs per rule', '1 µs-ku oru rule brute force')}: ${time(nR(d))}</p>`;
        const z = zoneD(d);
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ d = ${d}: only ${big(nR(d))} rules. Trying every rule is quick.`, `✅ d = ${d}: ${big(nR(d))} rules mattum. Ella rule-ayum try panradhu seekiram.`) : z === 'mid' ? L2(`⚠ d = ${d}: ${big(nR(d))} rules, ${time(nR(d))} of brute force. Already slow for a tiny shop.`, `⚠ d = ${d}: ${big(nR(d))} rules, brute force ${time(nR(d))}. Chinna kadai-kke slow.`) : L2(`❌ d = ${d}: ${big(nR(d))} rules (${time(nR(d))}). Only the two-step method with pruning (Apriori, ECLAT, FP-Growth) can work.`, `❌ d = ${d}: ${big(nR(d))} rules (${time(nR(d))}). Pruning-oda two-step method (Apriori, ECLAT, FP-Growth) mattum dhaan work aagum.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>d</th><th>${L2('itemsets', 'itemsets')}</th><th>${L2('rules', 'rules')}</th><th>${L2('brute force time', 'brute force time')}</th><th>zone</th></tr>${[...new Set([2, 4, 6, 8, 10, 12, 16, 20, 30, d])].sort((a, b) => a - b).map(k => `<tr class="${k === d ? 'cur' : ''}"><td>${k}</td><td>${big(nI(k))}</td><td>${big(nR(k))}</td><td>${time(nR(k))}</td><td>${ZI[zoneD(k)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'd', min: 1, max: 30, step: 1, value: d, fmt: v => String(v), onInput: v => { d = Math.round(v); go(); } });
      go();
    } },

  { t: 'Solve it by hand: your numbers', tag: 'Exam working',
    intro: { word: 'Support, confidence, lift, the exam way', plain: 'An exam question gives N and three counts: bills with X, bills with Y, bills with both. You write every step: three supports, confidence, lift, and a verdict against minsup and minconf.',
      maths: '(1) s(X), s(Y), s(X ∪ Y) = counts ÷ N → (2) c = σ(X ∪ Y) ÷ σ(X) → (3) lift = c ÷ s(Y) → (4) leverage, conviction → (5) compare with minsup, minconf and 1.',
      ml: 'These are exactly the columns that a rule-mining library prints for every rule.',
      eg: 'Default: Tea → Sugar in Selvi akka\'s shop: N = 10, σ(X) = 5, σ(Y) = 5, σ(X ∪ Y) = 4.',
      tg: { plain: 'Exam question N-um moonu counts-um kudukkum: X irukura bills, Y irukura bills, rendum irukura bills. Ovvoru step-um ezhudhanum: moonu supports, confidence, lift, minsup, minconf-oda compare panni verdict.',
        maths: '(1) s(X), s(Y), s(X ∪ Y) = counts ÷ N → (2) c = σ(X ∪ Y) ÷ σ(X) → (3) lift = c ÷ s(Y) → (4) leverage, conviction → (5) minsup, minconf, 1-oda compare.',
        ml: 'Rule-mining library ovvoru rule-kkum print panra columns idhe dhaan.',
        eg: 'Default: Selvi akka kadai-la Tea → Sugar: N = 10, σ(X) = 5, σ(Y) = 5, σ(X ∪ Y) = 4.' } },
    say: 'Type the counts from your question (and the thresholds). Every exam step appears below with the numbers put in. Impossible counts (for example σ(X ∪ Y) bigger than σ(X)) are flagged.',
    say_tg: 'Unga question-la irukura counts-um thresholds-um type pannunga. Ovvoru exam step-um numbers pottu keezha varum. Mudiyaadha counts (udhaaranam σ(X ∪ Y) σ(X)-a vida periyadhu) flag aagum.',
    widget(el){
      const F = [['N', L2('bills N', 'bills N'), 10], ['x', 'σ(X)', 5], ['y', 'σ(Y)', 5], ['xy', 'σ(X ∪ Y)', 4], ['ms', 'minsup', 0.3], ['mc', 'minconf', 0.6]];
      el.innerHTML = `<div class="calcin">${F.map(([k, l, v]) => `<label>${l}<input type="number" min="0" step="${k === 'ms' || k === 'mc' ? 0.05 : 1}" data-k="${k}" value="${v}"></label>`).join('')}</div><div class="mlwork"></div>`;
      const g = k => +el.querySelector(`[data-k="${k}"]`).value;
      const go = () => {
        const n = Math.floor(g('N')), a = Math.floor(g('x')), b = Math.floor(g('y')), j = Math.floor(g('xy')), ms = g('ms'), mc = g('mc');
        const box = el.querySelector('.mlwork');
        const errs = [];
        if (!(n > 0)) errs.push(L2('N must be at least 1.', 'N kuranjadhu 1 irukkanum.'));
        if (a > n || b > n) errs.push(L2('σ(X) and σ(Y) cannot be bigger than N.', 'σ(X), σ(Y) N-a vida periyadhaa irukka mudiyaadhu.'));
        if (j > Math.min(a, b)) errs.push(L2('σ(X ∪ Y) cannot be bigger than σ(X) or σ(Y): a bill with all items of X ∪ Y has X and has Y.', 'σ(X ∪ Y) σ(X) illa σ(Y)-a vida periyadhaa irukka mudiyaadhu: X ∪ Y irukura bill-la X-um Y-um irukku.'));
        if (a + b - j > n) errs.push(L2('σ(X) + σ(Y) − σ(X ∪ Y) cannot exceed N (too few bills for these counts).', 'σ(X) + σ(Y) − σ(X ∪ Y) N-a thaanda koodaadhu (indha counts-ku bills podhaadhu).'));
        if (!(a > 0)) errs.push(L2('σ(X) must be at least 1 to compute a confidence.', 'Confidence-ku σ(X) kuranjadhu 1 venum.'));
        if (errs.length){ box.innerHTML = `<div class="warn">${errs.join('<br>')}</div>`; return; }
        const sx = a / n, sy = b / n, sj = j / n, c = j / a, l = sy ? c / sy : 0, lev = sj - sx * sy, conv = c >= 1 ? Infinity : (1 - sy) / (1 - c);
        const okS = sj >= ms - 1e-9, okC = c >= mc - 1e-9, z = zoneLift(l);
        box.innerHTML = `<ol class="mh-steps">
          <li><div class="mh-st">${L2('Supports (count ÷ N):', 'Supports (count ÷ N):')}</div><div class="mh-sm">${tex(`s(X) = ${fr(a, n)} = ${f4(sx)},\\quad s(Y) = ${fr(b, n)} = ${f4(sy)},\\quad s(X \\cup Y) = ${fr(j, n)} = ${f4(sj)}`)}</div></li>
          <li><div class="mh-st">${L2('Support of the rule, against minsup:', 'Rule support, minsup-oda:')}</div><div class="mh-sm">${tex(`s(X \\to Y) = ${f4(sj)} ${okS ? '\\ge' : '<'} ${ms}`)} ${okS ? '✅' : '❌'}</div></li>
          <li><div class="mh-st">${L2('Confidence (divide by the count of X):', 'Confidence (X count-aal divide):')}</div><div class="mh-sm">${tex(`c = \\frac{\\sigma(X \\cup Y)}{\\sigma(X)} = ${fr(j, a)} = ${f4(c)} ${okC ? '\\ge' : '<'} ${mc}`)} ${okC ? '✅' : '❌'}</div></li>
          <li><div class="mh-st">${L2('Lift (divide the confidence by s(Y)):', 'Lift (confidence-a s(Y)-aal divide):')}</div><div class="mh-sm">${tex(sy ? `\\text{lift} = \\frac{c}{s(Y)} = \\frac{${f4(c)}}{${f4(sy)}} = ${f4(l)}` : `s(Y) = 0`)}</div></li>
          <li><div class="mh-st">${L2('Leverage and conviction:', 'Leverage, conviction:')}</div><div class="mh-sm">${tex(`\\text{lev} = ${f4(sj)} - ${f4(sx)} \\times ${f4(sy)} = ${f4(lev)}`)}</div><div class="mh-sm">${tex(Number.isFinite(conv) ? `\\text{conv} = \\frac{1 - ${f4(sy)}}{1 - ${f4(c)}} = ${f4(conv)}` : `\\text{conv} = \\frac{1 - ${f4(sy)}}{0} = \\infty`)}</div></li>
          <li><div class="mh-st">${L2('Conclusion:', 'Mudivu:')}</div><div class="mh-sm">${okS && okC ? L2('Frequent and confident: a <b>strong rule</b>.', 'Frequent-um confident-um: <b>strong rule</b>.') : !okS ? L2('Support below minsup: the itemset is not frequent, the rule is not generated.', 'Support minsup-ku keezha: itemset frequent illa, rule generate aagaadhu.') : L2('Frequent, but the confidence is below minconf: the rule is dropped.', 'Frequent, aana confidence minconf-ku keezha: rule drop.')} ${zoneLift(l) === 'ok' ? L2('Lift > 1: positive association.', 'Lift > 1: positive association.') : z === 'mid' ? L2('Lift ≈ 1: about independent.', 'Lift ≈ 1: kittatthatta independent.') : L2('Lift < 1: negative association.', 'Lift < 1: negative association.')}</div></li></ol>
          <div class="zverdict z-${okS && okC ? z : 'bad'}">${okS && okC ? liftVerdict(l) : L2('❌ Not a strong rule at these thresholds.', '❌ Indha thresholds-la strong rule illa.')}</div>
          <div class="mh-ans">s = ${f3(sj)}, c = ${f3(c)}, lift = ${f3(l)}</div>`;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Counting support with a loop', kind: 'Data written in the code',
    say: 'Selvi akka\'s 10 bills are <b>written into the code</b> as a list of lists, then turned into a list of <b>sets</b>. <code>support_count</code> walks over the bills and counts those that contain X (<code>X &lt;= t</code>). Press <b>Trace step by step</b> and watch <code>count</code> grow for each item.',
    say_tg: 'Selvi akka-voda 10 bills <b>code-laye</b> lists-oda list-aa ezhudhirukku, appuram <b>sets</b> list-aa maathurom. <code>support_count</code> bills mela nadandhu X irukura bills-a (<code>X &lt;= t</code>) ennum. <b>Trace step by step</b> press panni ovvoru item-kkum <code>count</code> valarradha paarunga.',
    code: `${PY_BILLS}

def support_count(X):
    count = 0
    for t in T:
        if X <= t:              # every item of X is in this bill
            count = count + 1
    return count

items = sorted(set().union(*T))
print("Items:", items)
for item in items:
    c = support_count({item})
    print(f"{item:9s} sigma = {c}   s = {c / N:.1f}")

X = {"Tea", "Sugar"}
c = support_count(X)
print("sigma({Sugar, Tea}) =", c, "  s =", c / N)`,
    vars: [['T', 'the 10 bills, each one a set of items', '<code>[set(t) for t in transactions]</code>', 'T = {T1, …, T10}'], ['N', 'number of bills', '<code>len(T)</code>', 'N = 10'], ['items', 'the 6 different items, in alphabetical order', '<code>sorted(set().union(*T))</code>: union of all bills', 'I, d = 6'], ['X', 'the itemset being counted', '<code>{item}</code> in the loop, then {Tea, Sugar}', 'X'], ['count', 'bills that contain X so far', '+1 for every bill with <code>X &lt;= t</code>', 'σ(X)'], ['c', 'the support count returned', '<code>support_count(...)</code>', 'σ(Tea, Sugar) = 4']],
    vars_tg: [['10 bills, ovvonnum items set', '<code>[set(t) for t in transactions]</code>'], ['bills ennikkai', '<code>len(T)</code>'], ['6 vera vera items, alphabet order-la', '<code>sorted(set().union(*T))</code>: ella bills union'], ['ennapadura itemset', 'loop-la <code>{item}</code>, appuram {Tea, Sugar}'], ['ippo varaikkum X irukura bills', '<code>X &lt;= t</code> irukura ovvoru bill-kkum +1'], ['return aana support count', '<code>support_count(...)</code>']],
    help: { problem: 'Count σ and s for every single item, and for {Tea, Sugar}, in the 10 bills.',
      formulas: [[R`\sigma(X) = |\{t : X \subseteq t\}|,\quad s(X) = \sigma(X)/N`, L2s('support count and support', 'support count, support')]],
      steps: [['Items in alphabetical order.', R`\text{Biscuits, Bread, Eggs, Milk, Sugar, Tea}`], ['Single-item counts.', R`4,\ 6,\ 3,\ 8,\ 5,\ 5`], ['Supports (÷ 10).', R`0.4,\ 0.6,\ 0.3,\ 0.8,\ 0.5,\ 0.5`], ['{Tea, Sugar}: T3, T4, T5, T7.', R`\sigma = 4,\ s = 0.4`]],
      answer: 'Milk is the most common item (0.8); {Tea, Sugar} has support 0.4.',
      tg: { problem: '10 bills-la ovvoru item-kkum, {Tea, Sugar}-kkum σ, s kandupidinga.',
        steps: ['Alphabet order-la items.', 'Ovvoru item count.', 'Supports (÷ 10).', '{Tea, Sugar}: T3, T4, T5, T7.'],
        answer: 'Milk dhaan romba common (0.8); {Tea, Sugar} support 0.4.' } } },

  { t: 'All frequent itemsets with itertools.combinations', kind: 'Data written in the code · itertools',
    say: '<code>combinations(items, k)</code> produces every k-itemset exactly once. The program tries k = 1, 2, 3, computes each support and keeps the ones with s ≥ minsup = 0.3. It prints how many candidates each level had and how many survived. (Use <b>Run</b>: 41 candidates × 10 bills is more than the step tracer\'s 1500 steps.)',
    say_tg: '<code>combinations(items, k)</code> ovvoru k-itemset-ayum sariyaa oru thadava kudukkum. Program k = 1, 2, 3 try panni, ovvonnoda support kandupidichu, s ≥ minsup = 0.3 irukuradha vechukkum. Ovvoru level-layum evlo candidates, evlo thappuchu nu print pannum. (<b>Run</b> use pannunga: 41 candidates × 10 bills, step tracer-oda 1500 steps-a thaandum.)',
    code: `${PY_BILLS}
from itertools import combinations

items = sorted(set().union(*T))
minsup = 0.3

def support(X):
    return sum(1 for t in T if set(X) <= t) / N

frequent = {}
for k in range(1, 4):
    found = 0
    for X in combinations(items, k):
        s = support(X)
        if s >= minsup:
            frequent[X] = s
            found = found + 1
    print(f"k = {k}: {len(list(combinations(items, k)))} candidates, {found} frequent")

for X, s in frequent.items():
    print(f"  {', '.join(X):22s} s = {s:.1f}")
print("Frequent itemsets:", len(frequent))`,
    vars: [['items', 'the 6 items, sorted', 'union of all bills, sorted', 'I'], ['k', 'size of the itemsets tried now', '<code>range(1, 4)</code>: 1, 2, 3', 'k'], ['X', 'one candidate itemset (a tuple)', '<code>combinations(items, k)</code>', 'X, e.g. (Sugar, Tea)'], ['s', 'support of X', '<code>support(X)</code> = count ÷ N', 's(X)'], ['frequent', 'dictionary: frequent itemset → support', 'filled when s ≥ minsup', '14 itemsets'], ['found', 'frequent itemsets at this level', '+1 for every survivor', '6, 7, 1']],
    vars_tg: [['6 items, sorted', 'ella bills union, sorted'], ['ippo try panra itemsets size', '<code>range(1, 4)</code>: 1, 2, 3'], ['oru candidate itemset (tuple)', '<code>combinations(items, k)</code>'], ['X-oda support', '<code>support(X)</code> = count ÷ N'], ['dictionary: frequent itemset → support', 's ≥ minsup aanaa fill aagum'], ['indha level-la frequent itemsets', 'thappura ovvonnukkum +1']],
    help: { problem: 'Find every frequent itemset of size 1, 2 or 3 at minsup = 0.3.',
      formulas: [[R`\binom{6}{1} + \binom{6}{2} + \binom{6}{3} = 6 + 15 + 20 = 41 \text{ candidates}`, L2s('itemsets tried by brute force up to size 3', 'size 3 varaikkum brute force try panra itemsets')]],
      steps: [['k = 1: all 6 items have σ ≥ 3.', R`6 \text{ frequent}`], ['k = 2: 7 of 15 pairs.', R`\{\text{Bis, Milk}\}, \{\text{Bis, Tea}\}, \{\text{Bread, Eggs}\}, \{\text{Bread, Milk}\}, \{\text{Milk, Sugar}\}, \{\text{Milk, Tea}\}, \{\text{Sugar, Tea}\}`], ['k = 3: 1 of 20 triples.', R`\{\text{Milk, Sugar, Tea}\}`], ['Total.', R`6 + 7 + 1 = 14`]],
      answer: '14 frequent itemsets (6 + 7 + 1).',
      tg: { problem: 'minsup = 0.3-la size 1, 2, 3 ella frequent itemsets-ayum kandupidinga.',
        steps: ['k = 1: 6 items-kkum σ ≥ 3.', 'k = 2: 15 pairs-la 7.', 'k = 3: 20 triples-la 1.', 'Mottham.'],
        answer: '14 frequent itemsets (6 + 7 + 1).' } } },

  { t: 'A rules table with pandas', kind: 'Library: pandas',
    say: 'The full two-step method. Step 1 keeps the itemsets with σ ≥ 3. Step 2 splits each frequent itemset Z into X → Y in every possible way and stores support, confidence and lift in a list of dictionaries. A <b>pandas DataFrame</b> then filters minconf = 0.6 and sorts by lift. Use <b>Run</b> (the program is longer than the 1500 steps of the step tracer); the first run loads pandas (a few seconds).',
    say_tg: 'Mottha two-step method. Step 1 σ ≥ 3 itemsets-a vechukkum. Step 2 ovvoru frequent itemset Z-ayum ella vazhiyilum X → Y-aa pirichu support, confidence, lift-a dictionaries list-la store pannum. Appuram <b>pandas DataFrame</b> minconf = 0.6 filter panni lift-aal sort pannum. <b>Run</b> use pannunga (program step tracer-oda 1500 steps-a vida periyadhu); first run-la pandas load aaga konjam seconds aagum.',
    code: `${PY_BILLS}
from itertools import combinations
import pandas as pd

items = sorted(set().union(*T))

def sigma(X):
    return sum(1 for t in T if set(X) <= t)

# step 1: frequent itemsets (minsup = 0.3 means sigma >= 3)
frequent = [Z for k in range(1, len(items) + 1)
            for Z in combinations(items, k) if sigma(Z) >= 3]

# step 2: split every frequent itemset Z into X -> Y
rows = []
for Z in frequent:
    for r in range(1, len(Z)):
        for X in combinations(Z, r):
            Y = tuple(i for i in Z if i not in X)
            conf = sigma(Z) / sigma(X)
            rows.append({"rule": ", ".join(X) + " -> " + ", ".join(Y),
                         "support": sigma(Z) / N,
                         "confidence": round(conf, 3),
                         "lift": round(conf / (sigma(Y) / N), 3)})

rules = pd.DataFrame(rows)
print("All rules:", len(rules))
strong = rules[rules["confidence"] >= 0.6].sort_values(["lift", "confidence"], ascending=False)
print("Strong rules (confidence >= 0.6):", len(strong))
print(strong.to_string(index=False))`,
    vars: [['frequent', 'all frequent itemsets (tuples)', 'list comprehension over every size k with σ ≥ 3', '14 itemsets'], ['Z', 'the frequent itemset being split', 'loop over <code>frequent</code>', 'Z = X ∪ Y'], ['X', 'the if-part: r items of Z', '<code>combinations(Z, r)</code>', 'X'], ['Y', 'the then-part: the rest of Z', 'items of Z not in X', 'Y = Z \\ X'], ['conf', 'confidence of X → Y', '<code>sigma(Z) / sigma(X)</code>', 'c = σ(X ∪ Y)/σ(X)'], ['rules', 'DataFrame with one row per rule', '<code>pd.DataFrame(rows)</code>', '20 rules'], ['strong', 'rules with confidence ≥ 0.6, sorted by lift', 'boolean filter + <code>sort_values</code>', '15 rules']],
    vars_tg: [['ella frequent itemsets (tuples)', 'σ ≥ 3 irukura ovvoru size k mela list comprehension'], ['pirikkapadura frequent itemset', '<code>frequent</code> mela loop'], ['if-part: Z-oda r items', '<code>combinations(Z, r)</code>'], ['then-part: Z-la meedhi', 'X-la illaadha Z items'], ['X → Y confidence', '<code>sigma(Z) / sigma(X)</code>'], ['ovvoru rule-kkum oru row irukura DataFrame', '<code>pd.DataFrame(rows)</code>'], ['confidence ≥ 0.6 rules, lift-aal sort', 'boolean filter + <code>sort_values</code>']],
    help: { problem: 'Generate every rule from the frequent itemsets, compute s, c and lift, and list the strong ones (minconf = 0.6) by lift.',
      formulas: [[R`c = \frac{\sigma(Z)}{\sigma(X)},\quad \text{lift} = \frac{c}{\sigma(Y)/N}`, L2s('both from counts already known', 'rendum already therinja counts-la irundhu')]],
      steps: [['Rules: 7 pairs × 2 + 1 triple × 6.', R`14 + 6 = 20`], ['Drop the 5 with c < 0.6.', R`\text{Milk}\to\text{Bis } 0.375,\ \text{Bread}\to\text{Eggs } 0.5,\ \text{Milk}\to\text{Sugar } 0.5,\ \text{Milk}\to\text{Tea } 0.5,\ \text{Milk}\to\{\text{Sugar, Tea}\}\ 0.375`], ['Top of the list.', R`\text{Eggs} \to \text{Bread}:\ c = 1,\ \text{lift} = 1.667`], ['Bottom of the list (lift < 1).', R`\text{Biscuits} \to \text{Milk},\ \{\text{Sugar, Tea}\} \to \text{Milk}:\ 0.938`]],
      answer: '20 rules, 15 strong; the best is Eggs → Bread (lift 1.667). Note 0.9375 rounds to 0.938 (or 0.937, depending on the last bit of the float).',
      tg: { problem: 'Frequent itemsets-la irundhu ella rules-um generate panni s, c, lift kandupidichu strong rules-a (minconf = 0.6) lift order-la list pannunga.',
        steps: ['Rules: 7 pairs × 2 + 1 triple × 6.', 'c < 0.6 irukura 5-a drop.', 'List-oda top.', 'List-oda keezha (lift < 1).'],
        answer: '20 rules, 15 strong; best Eggs → Bread (lift 1.667). 0.9375 float-oda kadaisi bit-a porutthu 0.938 illa 0.937-aa round aagum.' } } },

  { t: 'One-hot matrix: support is a column mean, plus a scatter plot', kind: 'Library: pandas + matplotlib',
    say: 'Each bill becomes a row of True/False, one column per item: the <b>one-hot transaction matrix</b>. The mean of a True/False column is the fraction of True, so <b>support = column mean</b>. A pair\'s support is the mean of <code>col_x &amp; col_y</code>. The scatter plot shows support against confidence, coloured by lift. Use <b>Run</b> to see the table and the plot.',
    say_tg: 'Ovvoru bill-um True/False row aagum, ovvoru item-kkum oru column: <b>one-hot transaction matrix</b>. True/False column mean = True fraction, so <b>support = column mean</b>. Pair support = <code>col_x &amp; col_y</code>-oda mean. Scatter plot support vs confidence, lift-aal colour. Table, plot paakka <b>Run</b> use pannunga.',
    code: `${PY_BILLS}
import pandas as pd
import matplotlib.pyplot as plt

items = ["Bread", "Milk", "Eggs", "Tea", "Sugar", "Biscuits"]
onehot = pd.DataFrame([[item in t for item in items] for t in T], columns=items)
print(onehot.astype(int).to_string())

print("\\nSupport of each item = column mean:")
print(onehot.mean().round(2).to_string())

pairs = [("Tea", "Sugar"), ("Sugar", "Tea"), ("Bread", "Milk"), ("Milk", "Bread"),
         ("Eggs", "Bread"), ("Biscuits", "Tea"), ("Biscuits", "Milk"), ("Tea", "Milk")]
rows = []
for x, y in pairs:
    s_xy = (onehot[x] & onehot[y]).mean()
    conf = s_xy / onehot[x].mean()
    rows.append([x + " -> " + y, s_xy, conf, conf / onehot[y].mean()])
table = pd.DataFrame(rows, columns=["rule", "support", "confidence", "lift"]).round(4)
print()
print(table.to_string(index=False))

plt.scatter(table["support"], table["confidence"], c=table["lift"], cmap="coolwarm", s=120)
for _, r in table.iterrows():
    plt.annotate(r["rule"], (r["support"], r["confidence"]), fontsize=8)
plt.colorbar(label="lift")
plt.xlabel("support")
plt.ylabel("confidence")
plt.title("Rules of the kirana shop")
plt.show()`,
    vars: [['onehot', '10 × 6 table of True/False', 'row = bill, column = item; True if the item is in the bill', 'the one-hot matrix'], ['onehot.mean()', 'mean of each column', 'True counts as 1, False as 0', 's(item)'], ['s_xy', 'support of the pair', '<code>(onehot[x] &amp; onehot[y]).mean()</code>: both True', 's(X ∪ Y)'], ['conf', 'confidence of x → y', 's_xy ÷ mean of column x', 'c'], ['table', 'DataFrame of 8 rules', 'built from <code>rows</code>', 'rule, s, c, lift']],
    vars_tg: [['10 × 6 True/False table', 'row = bill, column = item; bill-la item irundha True'], ['ovvoru column mean', 'True = 1, False = 0'], ['pair support', '<code>(onehot[x] &amp; onehot[y]).mean()</code>: rendum True'], ['x → y confidence', 's_xy ÷ column x mean'], ['8 rules DataFrame', '<code>rows</code>-la irundhu']],
    help: { problem: 'Build the one-hot matrix, read off every item\'s support as a column mean, and compute s, c, lift for 8 rules with column operations.',
      formulas: [[R`s(i) = \frac{1}{N}\sum_{t=1}^{N} x_{t,i}`, L2s('support = mean of a 0/1 column', 'support = 0/1 column mean')], [R`s(\{i, j\}) = \frac{1}{N}\sum_t x_{t,i}\,x_{t,j}`, L2s('AND of two columns, then the mean', 'rendu columns AND, appuram mean')]],
      steps: [['Column means.', R`\text{Bread } 0.6,\ \text{Milk } 0.8,\ \text{Eggs } 0.3,\ \text{Tea } 0.5,\ \text{Sugar } 0.5,\ \text{Biscuits } 0.4`], ['Tea AND Sugar is True in 4 rows.', R`s = 0.4`], ['Tea → Sugar.', R`c = 0.4/0.5 = 0.8,\ \text{lift} = 0.8/0.5 = 1.6`], ['Biscuits → Milk on the plot: high confidence, blue (lift below 1).', R`c = 0.75,\ \text{lift} = 0.9375`]],
      answer: 'Support is a column mean; the scatter plot shows that high confidence does not mean high lift (Biscuits → Milk, Tea → Milk).',
      tg: { problem: 'One-hot matrix katti, ovvoru item support-ayum column mean-aa padichu, 8 rules-ku column operations vechu s, c, lift kandupidinga.',
        steps: ['Column means.', 'Tea AND Sugar 4 rows-la True.', 'Tea → Sugar.', 'Plot-la Biscuits → Milk: confidence adhigam, blue (lift 1-ku keezha).'],
        answer: 'Support = column mean; confidence adhigam-na lift adhigam illa nu scatter plot kaattum (Biscuits → Milk, Tea → Milk).' } } },

  { t: 'Real world: check a rule from typed bills', kind: 'Data typed by the user',
    say: 'A canteen owner types the number of bills, one bill per line (items separated by spaces), then the if-part X and the then-part Y. The program prints the three supports, the confidence, the lift and a verdict (lift above 1.05 positive, below 0.95 negative, otherwise about independent). Change the input box and run again: try <code>tea</code> and <code>sugar</code> as X and Y.',
    say_tg: 'Canteen owner bills ennikkai, oru line-ku oru bill (items space vittu), appuram if-part X, then-part Y type pannuvaar. Program moonu supports, confidence, lift, verdict print pannum (lift 1.05-ku mela positive, 0.95-ku keezha negative, illaatti kittatthatta independent). Input box-a maathi thirumba run pannunga: X, Y-aa <code>tea</code>, <code>sugar</code> try pannunga.',
    input: '8\ncoffee sugar\ncoffee biscuits\ntea sugar\ncoffee sugar milk\ntea biscuits\ncoffee sugar\nmilk\ncoffee milk sugar biscuits\ncoffee\nsugar',
    code: `n = int(input("Number of bills: "))
T = []
for i in range(n):
    T.append(set(input().split()))
X = set(input("If-part (X): ").split())
Y = set(input("Then-part (Y): ").split())

def support(S):
    return sum(1 for t in T if S <= t) / len(T)

s_xy = support(X | Y)
s_x = support(X)
s_y = support(Y)
conf = s_xy / s_x
lift = conf / s_y
print()
print(f"s(X) = {s_x:.3f}, s(Y) = {s_y:.3f}, s(X u Y) = {s_xy:.3f}")
print(f"confidence = {conf:.3f}")
print(f"lift = {lift:.3f}")
if lift > 1.05:
    print("Positive association: keep them together.")
elif lift < 0.95:
    print("Negative association: do not combine.")
else:
    print("About independent: no real association.")`,
    vars: [['n', 'number of bills', 'first input line', 'N = 8'], ['T', 'list of bills (sets)', 'each line split on spaces', 'T'], ['X', 'if-part typed by the user', '<code>set(input().split())</code>', 'X = {coffee}'], ['Y', 'then-part typed by the user', '<code>set(input().split())</code>', 'Y = {sugar}'], ['s_xy', 'support of X ∪ Y', '<code>support(X | Y)</code>', '4/8 = 0.5'], ['conf', 'confidence', 's_xy ÷ s_x', '0.5/0.625 = 0.8'], ['lift', 'lift', 'conf ÷ s_y', '0.8/0.625 = 1.28']],
    vars_tg: [['bills ennikkai', 'first input line'], ['bills list (sets)', 'ovvoru line-um space-la split'], ['user type panna if-part', '<code>set(input().split())</code>'], ['user type panna then-part', '<code>set(input().split())</code>'], ['X ∪ Y support', '<code>support(X | Y)</code>'], ['confidence', 's_xy ÷ s_x'], ['lift', 'conf ÷ s_y']],
    help: { problem: '8 canteen bills. Rule coffee → sugar. Find s(X), s(Y), s(X ∪ Y), confidence and lift.',
      formulas: [[R`c = \frac{s(X \cup Y)}{s(X)},\quad \text{lift} = \frac{c}{s(Y)}`, L2s('confidence and lift', 'confidence, lift')]],
      steps: [['Coffee is in bills 1, 2, 4, 6, 8.', R`s(X) = \tfrac58 = 0.625`], ['Sugar is in bills 1, 3, 4, 6, 8.', R`s(Y) = \tfrac58 = 0.625`], ['Both: bills 1, 4, 6, 8.', R`s(X \cup Y) = \tfrac48 = 0.5`], ['Confidence.', R`c = \tfrac{0.5}{0.625} = 0.8`], ['Lift.', R`\tfrac{0.8}{0.625} = 1.28`]],
      answer: 'c = 0.8, lift = 1.28: coffee drinkers take sugar more often than average. Positive association.',
      tg: { problem: '8 canteen bills. Rule coffee → sugar. s(X), s(Y), s(X ∪ Y), confidence, lift kandupidinga.',
        steps: ['Coffee bills 1, 2, 4, 6, 8-la.', 'Sugar bills 1, 3, 4, 6, 8-la.', 'Rendum: bills 1, 4, 6, 8.', 'Confidence.', 'Lift.'],
        answer: 'c = 0.8, lift = 1.28: coffee kudikkuravanga saadharanatha vida adhigama sugar edukkuraanga. Positive association.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `T = [{"Tea", "Sugar"}, {"Tea"}, {"Milk", "Sugar"}, {"Tea", "Sugar", "Milk"}]
print(sum(1 for t in T if {"Tea", "Sugar"} <= t))`, opts: ['2', '3', '4'], ans: '2',
    why: 'The subset test is True only for bills that contain both Tea and Sugar: bill 1 and bill 4. So σ({Tea, Sugar}) = 2.',
    why_tg: 'Tea, Sugar rendum irukura bills-ku mattum subset test True: bill 1, bill 4. So σ({Tea, Sugar}) = 2.' },
  { lv: 'b', code: `T = [{"Bread", "Milk"}, {"Bread"}, {"Milk"}, {"Bread", "Milk", "Eggs"}, {"Eggs"}]
s_bm = sum(1 for t in T if {"Bread", "Milk"} <= t) / len(T)
s_b = sum(1 for t in T if {"Bread"} <= t) / len(T)
print(round(s_bm / s_b, 3))`, opts: ['0.667', '0.4', '0.5'], ans: '0.667',
    why: 's(Bread, Milk) = 2/5 = 0.4 and s(Bread) = 3/5 = 0.6. Confidence of Bread → Milk = 0.4 / 0.6 = 0.667. (0.4 is the support of the rule.)',
    why_tg: 's(Bread, Milk) = 2/5 = 0.4, s(Bread) = 3/5 = 0.6. Bread → Milk confidence = 0.4 / 0.6 = 0.667. (0.4 = rule support.)' },
  { lv: 'b', code: `X, Y = {"Tea"}, {"Sugar"}
print(sorted(X | Y), X.isdisjoint(Y))`, opts: ["['Sugar', 'Tea'] True", "['Tea', 'Sugar'] True", "['Sugar', 'Tea'] False"], ans: "['Sugar', 'Tea'] True",
    why: 'X | Y is the union {Tea, Sugar}; sorted gives alphabetical order, so Sugar comes first. X and Y share no item, so isdisjoint is True: a valid rule.',
    why_tg: 'X | Y = union {Tea, Sugar}; sorted alphabet order kudukkum, so Sugar modhalla. X, Y-ku common item illa, so isdisjoint True: valid rule.' },
  { lv: 'a', code: `s_x, s_y, s_xy = 0.4, 0.8, 0.3
print(round(s_xy / (s_x * s_y), 4))`, opts: ['0.9375', '0.75', '1.0667'], ans: '0.9375',
    why: 'lift = s(X ∪ Y) / (s(X) s(Y)) = 0.3 / 0.32 = 0.9375. These are the Biscuits → Milk numbers: confidence 0.75 but lift below 1.',
    why_tg: 'lift = s(X ∪ Y) / (s(X) s(Y)) = 0.3 / 0.32 = 0.9375. Biscuits → Milk numbers: confidence 0.75, aana lift 1-ku keezha.' },
  { lv: 'a', code: `d = 6
print(2 ** d - 1, 3 ** d - 2 ** (d + 1) + 1)`, opts: ['63 602', '64 729', '63 729'], ans: '63 602',
    why: '2⁶ − 1 = 63 non-empty itemsets; 3⁶ − 2⁷ + 1 = 729 − 128 + 1 = 602 possible rules for 6 items.',
    why_tg: '2⁶ − 1 = 63 empty-illaadha itemsets; 3⁶ − 2⁷ + 1 = 729 − 128 + 1 = 602 possible rules, 6 items-ku.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: `In Selvi akka's 10 bills, find the <b>support</b> of {Milk, Sugar}.`, ans: 0.4, tol: 0.001, unit: '', hint: 'Find the bills that have both Milk and Sugar, then divide by 10.',
    trap: v => Math.abs(v - 4) < 1e-9 ? 'That is the support count σ. Divide by N = 10.' : Math.abs(v - 0.5) < 1e-9 ? 'That is s(Sugar) alone. The bill must contain Milk as well.' : '',
    steps: [['Bills with both: T3, T4, T7, T10.', R`\sigma = 4`], ['Support.', R`s = \tfrac{4}{10} = 0.4`]], answer: '0.4',
    tg: { q: `Selvi akka-voda 10 bills-la {Milk, Sugar}-oda <b>support</b> kandupidinga.`, hint: 'Milk, Sugar rendum irukura bills kandupidichu 10-aal divide pannunga.', steps: ['Rendum irukura bills: T3, T4, T7, T10.', 'Support.'], answer: '0.4', trap: 'Adhu support count σ. N = 10-aal divide pannunga.' } },
  { lv: 'b', q: `Find the <b>confidence</b> of {Tea} → {Sugar} (σ(Tea) = 5, σ(Tea, Sugar) = 4, N = 10).`, ans: 0.8, tol: 0.001, unit: '', hint: 'Divide the count of the whole rule by the count of the if-part.',
    trap: v => Math.abs(v - 0.4) < 1e-9 ? 'You divided by N. Confidence divides by σ(Tea) = 5.' : '',
    steps: [['Formula.', R`c = \frac{\sigma(\text{Tea, Sugar})}{\sigma(\text{Tea})}`], ['Numbers.', R`\tfrac45 = 0.8`]], answer: '0.8',
    tg: { q: `{Tea} → {Sugar}-oda <b>confidence</b> kandupidinga (σ(Tea) = 5, σ(Tea, Sugar) = 4, N = 10).`, hint: 'Mottha rule count-a if-part count-aal divide pannunga.', steps: ['Formula.', 'Numbers.'], answer: '0.8', trap: 'N-aal divide pannirukeenga. Confidence σ(Tea) = 5-aal divide pannum.' } },
  { lv: 'b', q: `Find the <b>lift</b> of {Tea} → {Sugar}, given c = 0.8 and s(Sugar) = 0.5.`, ans: 1.6, tol: 0.001, unit: '', hint: 'lift = confidence ÷ support of the then-part.',
    trap: v => Math.abs(v - 0.8) < 1e-9 ? 'That is the confidence. Divide it by s(Sugar).' : Math.abs(v - 0.4) < 1e-9 ? 'You multiplied by s(Sugar). Divide instead.' : '',
    steps: [['Formula.', R`\text{lift} = \frac{c}{s(Y)}`], ['Numbers.', R`\tfrac{0.8}{0.5} = 1.6`]], answer: '1.6: positive association',
    tg: { q: `c = 0.8, s(Sugar) = 0.5 kuduthaa {Tea} → {Sugar}-oda <b>lift</b> kandupidinga.`, hint: 'lift = confidence ÷ then-part support.', steps: ['Formula.', 'Numbers.'], answer: '1.6: positive association', trap: 'Adhu confidence. Adha s(Sugar)-aal divide pannunga.' } },
  { lv: 'a', q: `{Biscuits} → {Milk}: σ(Biscuits) = 4, σ(Milk) = 8, σ(Biscuits, Milk) = 3, N = 10. Find the <b>lift</b> (4 decimal places).`, ans: 0.9375, tol: 0.0005, unit: '', hint: 'First c = 3/4. Then divide by s(Milk) = 0.8.',
    trap: v => Math.abs(v - 0.75) < 1e-9 ? 'That is the confidence. Lift divides it by s(Milk) = 0.8.' : Math.abs(v - 1.875) < 1e-3 ? 'You divided by s(Biscuits) = 0.4. Lift divides by the then-part s(Milk).' : '',
    steps: [['Confidence.', R`c = \tfrac34 = 0.75`], ['Support of Milk.', R`s(\text{Milk}) = \tfrac{8}{10} = 0.8`], ['Lift.', R`\tfrac{0.75}{0.8} = 0.9375`]], answer: '0.9375: below 1, a misleading rule despite confidence 0.75',
    tg: { q: `{Biscuits} → {Milk}: σ(Biscuits) = 4, σ(Milk) = 8, σ(Biscuits, Milk) = 3, N = 10. <b>Lift</b> kandupidinga (4 decimal places).`, hint: 'Modhalla c = 3/4. Appuram s(Milk) = 0.8-aal divide.', steps: ['Confidence.', 'Milk support.', 'Lift.'], answer: '0.9375: 1-ku keezha, confidence 0.75 irundhaalum emaathura rule', trap: 'Adhu confidence. Lift adha s(Milk) = 0.8-aal divide pannum.' } },
  { lv: 'a', q: `How many association rules can be formed from <b>d = 5</b> items (brute force, before any threshold)?`, ans: 180, tol: 0, unit: 'rules', hint: 'R = 3^d − 2^(d+1) + 1.',
    trap: v => v === 31 ? 'That is the number of itemsets, 2⁵ − 1.' : v === 243 ? '3⁵ also counts assignments with X or Y empty. Subtract 2 × 2⁵ and add 1.' : v === 179 ? 'Inclusion–exclusion: add 1 back (the both-empty case was subtracted twice).' : '',
    steps: [['3 choices per item.', R`3^5 = 243`], ['Remove X empty and Y empty.', R`2 \times 2^5 = 64`], ['Add back both empty.', R`243 - 64 + 1 = 180`]], answer: '180 rules',
    tg: { q: `<b>d = 5</b> items-la irundhu evlo association rules form pannalaam (brute force, threshold-ku munnaadi)?`, hint: 'R = 3^d − 2^(d+1) + 1.', steps: ['Ovvoru item-kkum 3 choices.', 'X empty, Y empty-a edunga.', 'Rendum empty-a thirumba serunga.'], answer: '180 rules', trap: 'Adhu itemsets ennikkai, 2⁵ − 1.' } },
  { lv: 'a', q: `Find the <b>conviction</b> of {Tea} → {Sugar}: c = 0.8, s(Sugar) = 0.5.`, ans: 2.5, tol: 0.001, unit: '', hint: 'conviction = (1 − s(Y)) ÷ (1 − c).',
    trap: v => Math.abs(v - 0.4) < 1e-9 ? 'You turned the fraction upside down. It is (1 − s(Y)) / (1 − c) = 0.5 / 0.2.' : '',
    steps: [['Expected mistakes if independent.', R`1 - s(Y) = 0.5`], ['Observed mistakes of the rule.', R`1 - c = 0.2`], ['Conviction.', R`\tfrac{0.5}{0.2} = 2.5`]], answer: '2.5: the rule would be wrong 2.5 times as often if Tea and Sugar were unrelated',
    tg: { q: `{Tea} → {Sugar}-oda <b>conviction</b> kandupidinga: c = 0.8, s(Sugar) = 0.5.`, hint: 'conviction = (1 − s(Y)) ÷ (1 − c).', steps: ['Independent-na expect panra thappugal.', 'Rule-oda paatha thappugal.', 'Conviction.'], answer: '2.5: Tea, Sugar-ku sambandham illa-na rule 2.5 madangu adhigama thappu pannum', trap: 'Fraction-a thalaikeezha pottuteenga. (1 − s(Y)) / (1 − c) = 0.5 / 0.2.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Support, confidence and lift of {Milk, Tea} → {Sugar}', q: 'In the 10 bills, σ(Milk, Tea, Sugar) = 3, σ(Milk, Tea) = 4, σ(Sugar) = 5. Find every measure, box by box.',
    steps: [{ l: 'Support of the rule:', pre: R`s(X \cup Y) = \tfrac{3}{10} =`, ans: 0.3, hint: 'Count of all three items ÷ 10.' },
      { l: 'Support of the if-part:', pre: R`s(\text{Milk, Tea}) = \tfrac{4}{10} =`, ans: 0.4, hint: '4 ÷ 10.' },
      { l: 'Confidence:', pre: R`c = \tfrac{0.3}{0.4} =`, ans: 0.75, hint: 's(X ∪ Y) ÷ s(X).' },
      { l: 'Support of the then-part:', pre: R`s(\text{Sugar}) = \tfrac{5}{10} =`, ans: 0.5, hint: '5 ÷ 10.' },
      { l: 'Lift:', pre: R`\text{lift} = \tfrac{0.75}{0.5} =`, ans: 1.5, hint: 'Confidence ÷ s(Y).' }],
    answer: 's = 0.3, c = 0.75, lift = 1.5: a strong, positive rule.',
    tg: { t: '{Milk, Tea} → {Sugar}-oda support, confidence, lift', q: '10 bills-la σ(Milk, Tea, Sugar) = 3, σ(Milk, Tea) = 4, σ(Sugar) = 5. Ovvoru measure-um box by box kandupidinga.',
      steps: ['Rule support:', 'If-part support:', 'Confidence:', 'Then-part support:', 'Lift:'],
      hints: ['Moonu items-um irukura count ÷ 10.', '4 ÷ 10.', 's(X ∪ Y) ÷ s(X).', '5 ÷ 10.', 'Confidence ÷ s(Y).'], answer: 's = 0.3, c = 0.75, lift = 1.5: strong, positive rule.' } },
  { lv: 'a', t: 'The tea and coffee trap', q: '1000 canteen customers: 200 had tea, 800 had coffee, 150 had both. Work out the rule Tea → Coffee.',
    steps: [{ l: 'Support of the rule:', pre: R`s(\text{Tea, Coffee}) = \tfrac{150}{1000} =`, ans: 0.15, hint: '150 ÷ 1000.' },
      { l: 'Support of Tea:', pre: R`s(\text{Tea}) =`, ans: 0.2, hint: '200 ÷ 1000.' },
      { l: 'Confidence:', pre: R`c = \tfrac{0.15}{0.2} =`, ans: 0.75, hint: 's(X ∪ Y) ÷ s(X).' },
      { l: 'Support of Coffee:', pre: R`s(\text{Coffee}) =`, ans: 0.8, hint: '800 ÷ 1000.' },
      { l: 'Lift:', pre: R`\text{lift} = \tfrac{0.75}{0.8} =`, ans: 0.9375, tol: 0.0005, hint: 'Confidence ÷ s(Coffee).' },
      { l: 'Leverage:', pre: R`0.15 - 0.2 \times 0.8 =`, ans: -0.01, tol: 0.0005, hint: '0.15 − 0.16.' }],
    answer: 'c = 0.75 but lift = 0.9375 < 1 and leverage = −0.01 < 0: tea drinkers are slightly less likely to take coffee.',
    tg: { t: 'Tea-coffee trap', q: '1000 canteen customers: 200 tea, 800 coffee, 150 rendum. Tea → Coffee rule-a work out pannunga.',
      steps: ['Rule support:', 'Tea support:', 'Confidence:', 'Coffee support:', 'Lift:', 'Leverage:'],
      hints: ['150 ÷ 1000.', '200 ÷ 1000.', 's(X ∪ Y) ÷ s(X).', '800 ÷ 1000.', 'Confidence ÷ s(Coffee).', '0.15 − 0.16.'], answer: 'c = 0.75, aana lift = 0.9375 < 1, leverage = −0.01 < 0: tea kudikkuravanga coffee edukka konjam kammi chance.' } },
  { lv: 'a', t: 'Size of the search for d = 4 items', q: 'A tiny shop sells 4 items. Count the possible itemsets and rules, box by box.',
    steps: [{ l: 'Itemsets (each item in or out, minus the empty set):', pre: R`2^4 - 1 =`, ans: 15, tol: 0, hint: '16 − 1.' },
      { l: 'Ways to put every item in X, in Y or in neither:', pre: R`3^4 =`, ans: 81, tol: 0, hint: '3 × 3 × 3 × 3.' },
      { l: 'Assignments with X empty plus those with Y empty:', pre: R`2 \times 2^4 =`, ans: 32, tol: 0, hint: 'Each side empty: 2⁴ ways.' },
      { l: 'Rules (add back the both-empty case):', pre: R`81 - 32 + 1 =`, ans: 50, tol: 0, hint: 'Inclusion–exclusion.' }],
    answer: '15 itemsets, 50 rules.',
    tg: { t: 'd = 4 items-ku search size', q: 'Oru chinna kadai 4 items virkkudhu. Possible itemsets, rules-a box by box ennunga.',
      steps: ['Itemsets (ovvoru item-um ulla illa veliya, empty set kazhichu):', 'Ovvoru item-ayum X-la, Y-la, illa rendulayum illa poda vazhigal:', 'X empty assignments + Y empty assignments:', 'Rules (rendum empty case-a thirumba serunga):'],
      hints: ['16 − 1.', '3 × 3 × 3 × 3.', 'Ovvoru side empty: 2⁴ vazhigal.', 'Inclusion–exclusion.'], answer: '15 itemsets, 50 rules.' } },
];

/* ---------- Try it yourself ---------- */
const PY_SMALL = `T = [{"Tea", "Sugar"}, {"Tea"}, {"Milk", "Sugar"}, {"Tea", "Sugar", "Milk"}]`;
const PY_SUP = `def support(X, T):
    return sum(1 for t in T if X <= t) / len(T)`;
const PY_CONF = `def confidence(X, Y, T):
    return support(X | Y, T) / support(X, T)`;
const PY_FREQ = `from itertools import combinations

def frequent_itemsets(T, minsup):
    items = sorted(set().union(*T))
    N = len(T)
    result = {}
    for k in range(1, len(items) + 1):
        for Z in combinations(items, k):
            s = sum(1 for t in T if set(Z) <= t) / N
            if s >= minsup:
                result[Z] = s
    return result`;
const KIRANA_INPUT = '0.3 0.6\n10\nBread Milk Eggs\nBread Milk\nMilk Tea Sugar\nBread Milk Tea Sugar\nTea Sugar Biscuits\nBread Eggs\nMilk Tea Sugar Biscuits\nBread Milk Biscuits\nMilk Tea Biscuits\nBread Milk Eggs Sugar';
const STATIONERY_INPUT = '0.3 0.6\n6\npen notebook\npen notebook eraser\nnotebook eraser\npen\npen notebook\neraser scale';
const CANTEEN_INPUT = '8\ncoffee sugar\ncoffee biscuits\ntea sugar\ncoffee sugar milk\ntea biscuits\ncoffee sugar\nmilk\ncoffee milk sugar biscuits\ncoffee\nsugar';
const PROJ_SOL = `from itertools import combinations

minsup, minconf = map(float, input().split())
n = int(input())
T = [set(input().split()) for _ in range(n)]
N = len(T)
items = sorted(set().union(*T))

def sigma(X):
    return sum(1 for t in T if set(X) <= t)

# step 1: frequent itemsets
frequent = [Z for k in range(1, len(items) + 1)
            for Z in combinations(items, k) if sigma(Z) / N >= minsup]
print("Frequent itemsets:", len(frequent))

# step 2: strong rules
rules = []
for Z in frequent:
    for r in range(1, len(Z)):
        for X in combinations(Z, r):
            Y = tuple(i for i in Z if i not in X)
            conf = sigma(Z) / sigma(X)
            if conf >= minconf:
                lift = conf / (sigma(Y) / N)
                text = " ".join(X) + " -> " + " ".join(Y)
                rules.append((-lift, -conf, text, sigma(Z) / N, conf, lift))
rules.sort()
print("Strong rules:", len(rules))
for _, _, text, s, c, l in rules:
    tag = "positive" if l > 1.05 else "negative" if l < 0.95 else "independent"
    print(f"{text:24s} s={s:.2f} c={c:.2f} lift={l:.2f} {tag}")
if rules:
    print("Best rule:", rules[0][2])`;

const TRYIT = [
  { label: 'Basic', title: 'Support of an itemset', task: 'Complete <code>support(X, T)</code>: return the <b>fraction</b> of bills in <code>T</code> that contain <b>every</b> item of the set <code>X</code>. The checks also call it with other bills.',
    starter: `def support(X, T):
    # fraction of bills t in T that contain every item of X
    return 0

${PY_SMALL}
print(support({"Tea", "Sugar"}, T))`, input: '',
    tests: [['support({"Tea", "Sugar"}, T) is 0.5', 'abs(support({"Tea", "Sugar"}, T) - 0.5) < 1e-9'], ['other bills: support({"a"}, [{"a", "b"}, {"b"}, {"a"}]) is 2/3', 'abs(support({"a"}, [{"a", "b"}, {"b"}, {"a"}]) - 2 / 3) < 1e-9'], ['an item in every bill has support 1', 'abs(support({"x"}, [{"x"}, {"x", "y"}]) - 1) < 1e-9'], ['prints 0.5', /^0\.5\s*$/]],
    hint: 'Count with sum(1 for t in T if X <= t), then divide by len(T).',
    sol: `def support(X, T):
    return sum(1 for t in T if X <= t) / len(T)

${PY_SMALL}
print(support({"Tea", "Sugar"}, T))`,
    tg: { task: '<code>support(X, T)</code>-a complete pannunga: set <code>X</code>-oda <b>ella</b> items-um irukura <code>T</code> bills-oda <b>fraction</b>-a return pannanum. Checks vera bills-oda-um call pannum.', plan: 'Bills mela loop → X &lt;= t-na count + 1 → count / len(T) return.', hint: 'sum(1 for t in T if X <= t)-aal ennunga, appuram len(T)-aal divide.' } },

  { label: 'Basic', title: 'Confidence of a rule', task: '<code>support</code> is given. Fix <code>confidence(X, Y, T)</code> so it returns s(X ∪ Y) / s(X). The starter returns the support of the rule, a common mistake. Print the confidence of {Tea} → {Sugar} rounded to 3 places.',
    starter: `${PY_SUP}

def confidence(X, Y, T):
    # confidence = s(X u Y) / s(X)
    return support(X | Y, T)

${PY_SMALL}
print(round(confidence({"Tea"}, {"Sugar"}, T), 3))`, input: '',
    tests: [['confidence({"Tea"}, {"Sugar"}, T) is 2/3', 'abs(confidence({"Tea"}, {"Sugar"}, T) - 2 / 3) < 1e-9'], ['confidence({"Milk"}, {"Tea"}, T) is 0.5', 'abs(confidence({"Milk"}, {"Tea"}, T) - 0.5) < 1e-9'], ['other bills: confidence({"a"}, {"b"}, [{"a", "b"}, {"a"}, {"b"}]) is 0.5', 'abs(confidence({"a"}, {"b"}, [{"a", "b"}, {"a"}, {"b"}]) - 0.5) < 1e-9'], ['prints 0.667', /^0\.667\s*$/]],
    hint: 'return support(X | Y, T) / support(X, T)',
    sol: `${PY_SUP}

${PY_CONF}

${PY_SMALL}
print(round(confidence({"Tea"}, {"Sugar"}, T), 3))`,
    tg: { task: '<code>support</code> kuduthirukku. <code>confidence(X, Y, T)</code> s(X ∪ Y) / s(X) return panra maadhiri sari pannunga. Starter rule support-a return pannudhu, adhu common thappu. {Tea} → {Sugar} confidence-a 3 places-ku round panni print pannunga.', plan: 'Numerator: support(X | Y, T). Denominator: support(X, T). Divide.', hint: 'return support(X | Y, T) / support(X, T)' } },

  { label: 'Basic', title: 'Lift, and its symmetry', task: '<code>support</code> and <code>confidence</code> are given. Write <code>lift(X, Y, T)</code> = confidence ÷ s(Y). Print <code>Lift = …</code> with 3 decimals for {Tea} → {Sugar}. A check also tests that lift(X → Y) = lift(Y → X).',
    starter: `${PY_SUP}

${PY_CONF}

def lift(X, Y, T):
    # lift = confidence(X -> Y) / s(Y)
    return confidence(X, Y, T)

${PY_SMALL}
print(f"Lift = {lift({'Tea'}, {'Sugar'}, T):.3f}")`, input: '',
    tests: [['lift({"Tea"}, {"Sugar"}, T) is 0.889', 'abs(lift({"Tea"}, {"Sugar"}, T) - 8 / 9) < 1e-9'], ['other bills: lift({"a"}, {"b"}, [{"a", "b"}, {"a", "b"}, {"c"}, {"b"}]) is 4/3', 'abs(lift({"a"}, {"b"}, [{"a", "b"}, {"a", "b"}, {"c"}, {"b"}]) - 4 / 3) < 1e-9'], ['symmetric: lift(Milk → Tea) = lift(Tea → Milk)', 'abs(lift({"Milk"}, {"Tea"}, T) - lift({"Tea"}, {"Milk"}, T)) < 1e-9'], ['prints Lift = 0.889', /Lift = 0\.889/]],
    hint: 'return confidence(X, Y, T) / support(Y, T)',
    sol: `${PY_SUP}

${PY_CONF}

def lift(X, Y, T):
    return confidence(X, Y, T) / support(Y, T)

${PY_SMALL}
print(f"Lift = {lift({'Tea'}, {'Sugar'}, T):.3f}")`,
    tg: { task: '<code>support</code>, <code>confidence</code> kuduthirukku. <code>lift(X, Y, T)</code> = confidence ÷ s(Y) ezhudhunga. {Tea} → {Sugar}-ku <code>Lift = …</code> 3 decimals-la print pannunga. lift(X → Y) = lift(Y → X) nu oru check test pannum.', plan: 'confidence(X, Y, T) eduthu support(Y, T)-aal divide pannunga.', hint: 'return confidence(X, Y, T) / support(Y, T)' } },

  { label: 'Challenge', title: 'All frequent itemsets', task: 'Write <code>frequent_itemsets(T, minsup)</code> that returns a <b>dictionary</b> {itemset: support} for every itemset (of any size) with support ≥ minsup. Use sorted tuples as keys, e.g. <code>("Milk", "Sugar", "Tea")</code>: <code>combinations(sorted_items, k)</code> gives exactly these. Then print <code>Frequent itemsets: …</code> for Selvi akka\'s bills at minsup = 0.3.',
    starter: `from itertools import combinations

${PY_BILLS}

def frequent_itemsets(T, minsup):
    items = sorted(set().union(*T))
    result = {}
    # for every size k, for every Z in combinations(items, k):
    #     compute the support of Z; keep it if it is >= minsup
    return result

print("Frequent itemsets:", len(frequent_itemsets(T, 0.3)))`, input: '',
    tests: [['14 frequent itemsets at minsup 0.3', 'len(frequent_itemsets(T, 0.3)) == 14'], ['the triple ("Milk", "Sugar", "Tea") has support 0.3', 'abs(frequent_itemsets(T, 0.3).get(("Milk", "Sugar", "Tea"), 0) - 0.3) < 1e-9'], ['minsup 0.5 keeps 5 itemsets: Bread, Milk, Sugar, Tea, (Bread, Milk)', 'sorted(frequent_itemsets(T, 0.5)) == [("Bread",), ("Bread", "Milk"), ("Milk",), ("Sugar",), ("Tea",)]'], ['other bills: 3 itemsets in [{a,b}, {a,b,c}, {a}] at minsup 0.6', 'len(frequent_itemsets([{"a", "b"}, {"a", "b", "c"}, {"a"}], 0.6)) == 3'], ['prints Frequent itemsets: 14', /Frequent itemsets: 14/]],
    hint: 'for k in range(1, len(items) + 1): for Z in combinations(items, k): s = sum(1 for t in T if set(Z) <= t) / len(T); if s >= minsup: result[Z] = s',
    sol: `${PY_FREQ}

${PY_BILLS}

print("Frequent itemsets:", len(frequent_itemsets(T, 0.3)))`,
    tg: { task: '<code>frequent_itemsets(T, minsup)</code> ezhudhunga: support ≥ minsup irukura ella itemsets-kkum (endha size-um) {itemset: support} <b>dictionary</b> return pannanum. Keys sorted tuples, udhaaranam <code>("Milk", "Sugar", "Tea")</code>: <code>combinations(sorted_items, k)</code> idhe maadhiri dhaan kudukkum. Appuram minsup = 0.3-la Selvi akka bills-ku <code>Frequent itemsets: …</code> print pannunga.', plan: 'k = 1 to items ennikkai → combinations(items, k) → ovvoru Z-kkum support → minsup-ku mela-na dictionary-la podunga.', hint: 'for k in range(1, len(items) + 1): for Z in combinations(items, k): s = sum(1 for t in T if set(Z) <= t) / len(T); if s >= minsup: result[Z] = s' } },

  { label: 'Challenge', title: 'Generate the strong rules', task: '<code>frequent_itemsets</code> is given. Write <code>rules(T, minsup, minconf)</code> that returns a list of tuples <code>(X, Y, conf, lift)</code> (X and Y are tuples) for every rule X → Y built from a frequent itemset with confidence ≥ minconf. Print <code>Strong rules: …</code> for minsup 0.3, minconf 0.6.',
    starter: `${PY_FREQ}

${PY_BILLS}

def rules(T, minsup, minconf):
    freq = frequent_itemsets(T, minsup)
    out = []
    # for every frequent Z with 2 or more items, for every X in combinations(Z, r):
    #     Y = the items of Z not in X; conf = s(Z) / s(X); lift = conf / s(Y)
    #     keep (X, Y, conf, lift) if conf >= minconf
    return out

print("Strong rules:", len(rules(T, 0.3, 0.6)))`, input: '',
    tests: [['15 strong rules at minsup 0.3, minconf 0.6', 'len(rules(T, 0.3, 0.6)) == 15'], ['the rule with the largest lift is Eggs → Bread', 'len(rules(T, 0.3, 0.6)) > 0 and max(rules(T, 0.3, 0.6), key=lambda r: r[3])[:2] == (("Eggs",), ("Bread",))'], ['minconf 0.8 keeps 6 rules', 'len(rules(T, 0.3, 0.8)) == 6'], ['other bills: 2 rules in [{a,b}, {a,b,c}, {a}] at 0.6, 0.6', 'len(rules([{"a", "b"}, {"a", "b", "c"}, {"a"}], 0.6, 0.6)) == 2'], ['prints Strong rules: 15', /Strong rules: 15/]],
    hint: 'Every subset X of a frequent Z is frequent too, so its support is already in freq: conf = freq[Z] / freq[X], lift = conf / freq[Y]. Compare with a tiny tolerance: conf >= minconf - 1e-9.',
    sol: `${PY_FREQ}

${PY_BILLS}

def rules(T, minsup, minconf):
    freq = frequent_itemsets(T, minsup)
    out = []
    for Z in freq:
        for r in range(1, len(Z)):
            for X in combinations(Z, r):
                Y = tuple(i for i in Z if i not in X)
                conf = freq[Z] / freq[X]
                if conf >= minconf - 1e-9:
                    out.append((X, Y, conf, conf / freq[Y]))
    return out

print("Strong rules:", len(rules(T, 0.3, 0.6)))`,
    tg: { task: '<code>frequent_itemsets</code> kuduthirukku. <code>rules(T, minsup, minconf)</code> ezhudhunga: frequent itemset-la irundhu varra, confidence ≥ minconf irukura ovvoru rule X → Y-kkum <code>(X, Y, conf, lift)</code> tuple list return pannanum (X, Y tuples). minsup 0.3, minconf 0.6-ku <code>Strong rules: …</code> print pannunga.', plan: 'freq dictionary → 2+ items irukura ovvoru Z → ovvoru size r-kkum combinations(Z, r) → Y = meedhi → conf, lift → minconf check → list-la append.', hint: 'Frequent Z-oda ovvoru subset X-um frequent, so adhoda support already freq-la irukku: conf = freq[Z] / freq[X], lift = conf / freq[Y]. Chinna tolerance-oda compare: conf >= minconf - 1e-9.' } },

  { label: 'Real-world', title: 'Is this combo worth it?', story: 'A canteen owner types the day\'s bills and asks about one rule, for example "coffee → sugar". She wants a number and a plain answer.',
    task: 'Read <b>n</b>, then n bills (items separated by spaces), then a line with the if-part X and a line with the then-part Y. Print <code>Lift = …</code> with 3 decimals, then one word: <code>Positive</code> if lift &gt; 1.05, <code>Negative</code> if lift &lt; 0.95, otherwise <code>Independent</code>. The checks run three different inputs.',
    starter: `n = int(input())
T = [set(input().split()) for _ in range(n)]
X = set(input().split())
Y = set(input().split())
# compute s(X), s(Y), s(X u Y), the confidence and the lift
print("Lift =", 0)`, input: CANTEEN_INPUT,
    tests: [['coffee → sugar: Lift = 1.280', /Lift = 1\.280/], ['coffee → sugar is Positive', /Positive/], ['other bills: Lift = 0.667', /Lift = 0\.667/, '4\na b\na\nb\nb\na\nb'], ['and that is Negative', /Negative/, '4\na b\na\nb\nb\na\nb'], ['independent bills give Independent', /Independent/, '4\na b\na\nb\nc\na\nb']],
    hint: 'support = lambda S: sum(1 for t in T if S <= t) / n; conf = support(X | Y) / support(X); lift = conf / support(Y); print(f"Lift = {lift:.3f}") and then an if / elif / else.',
    sol: `n = int(input())
T = [set(input().split()) for _ in range(n)]
X = set(input().split())
Y = set(input().split())

def support(S):
    return sum(1 for t in T if S <= t) / n

conf = support(X | Y) / support(X)
lift = conf / support(Y)
print(f"Lift = {lift:.3f}")
if lift > 1.05:
    print("Positive")
elif lift < 0.95:
    print("Negative")
else:
    print("Independent")`,
    tg: { story: 'Oru canteen owner andha naal bills-a type panni oru rule pathi kekkuraanga, udhaaranam "coffee → sugar". Avangalukku oru number-um simple answer-um venum.',
      task: '<b>n</b>, appuram n bills (items space vittu), appuram if-part X line, then-part Y line padinga. <code>Lift = …</code> 3 decimals-la print panni, appuram oru word: lift &gt; 1.05-na <code>Positive</code>, lift &lt; 0.95-na <code>Negative</code>, illaatti <code>Independent</code>. Checks moonu vera vera inputs run pannum.',
      plan: 'Input padinga → support function → conf = s(X ∪ Y) / s(X) → lift = conf / s(Y) → print → if / elif / else verdict.', hint: 'support = lambda S: sum(1 for t in T if S <= t) / n; conf = support(X | Y) / support(X); lift = conf / support(Y); print(f"Lift = {lift:.3f}"), appuram if / elif / else.' } },

  { label: 'Project', title: 'Kirana rule advisor', story: 'Selvi akka wants a small program for her laptop: she types the thresholds and the bills, and it lists the strong rules, best first, with a plain label for each.',
    task: 'Read <code>minsup minconf</code> on the first line, then <b>n</b>, then n bills. Print <code>Frequent itemsets: …</code>, then <code>Strong rules: …</code>, then one line per strong rule sorted by lift (largest first; ties by confidence, then by text) in the form <code>Eggs -&gt; Bread  s=0.30 c=1.00 lift=1.67 positive</code> (label: positive if lift &gt; 1.05, negative if &lt; 0.95, else independent), and finally <code>Best rule: …</code>. Items inside X and Y are in alphabetical order, joined by spaces.',
    starter: `minsup, minconf = map(float, input().split())
n = int(input())
T = [set(input().split()) for _ in range(n)]
# step 1: frequent itemsets (all sizes, support >= minsup)
# step 2: rules X -> Y with confidence >= minconf, sorted by lift
print("Frequent itemsets:", 0)
print("Strong rules:", 0)`, input: KIRANA_INPUT,
    tests: [['kirana: Frequent itemsets: 14', /Frequent itemsets: 14\b/], ['kirana: Strong rules: 15', /Strong rules: 15\b/], ['kirana: Best rule: Eggs -> Bread', /Best rule: Eggs -> Bread/], ['kirana: Biscuits -> Milk is labelled negative', /Biscuits -> Milk\s+s=0\.30 c=0\.75 lift=0\.94 negative/], ['stationery shop: Frequent itemsets: 5', /Frequent itemsets: 5\b/, STATIONERY_INPUT], ['stationery shop: Strong rules: 3', /Strong rules: 3\b/, STATIONERY_INPUT], ['stationery shop: eraser -> notebook is labelled independent', /eraser -> notebook\s+s=0\.33 c=0\.67 lift=1\.00 independent/, STATIONERY_INPUT], ['stationery shop: Best rule: notebook -> pen', /Best rule: notebook -> pen/, STATIONERY_INPUT]],
    hint: 'Reuse the two steps: frequent = [Z for k ... for Z in combinations(items, k) if sigma(Z) / N >= minsup]; then for every Z and X in combinations(Z, r) compute conf and lift, keep (-lift, -conf, text, s, c, lift) in a list and sort it.',
    sol: PROJ_SOL,
    tg: { story: 'Selvi akka-ku laptop-la oru chinna program venum: thresholds, bills type pannaa, strong rules-a best modhalla, ovvonnukkum oru simple label-oda list pannanum.',
      task: 'First line-la <code>minsup minconf</code>, appuram <b>n</b>, appuram n bills padinga. <code>Frequent itemsets: …</code>, <code>Strong rules: …</code> print panni, appuram ovvoru strong rule-kkum oru line lift order-la (periyadhu modhalla; tie-na confidence, appuram text) <code>Eggs -&gt; Bread  s=0.30 c=1.00 lift=1.67 positive</code> form-la (label: lift &gt; 1.05 positive, &lt; 0.95 negative, illaatti independent), kadaisiya <code>Best rule: …</code>. X, Y-kulla items alphabet order-la, space vittu.',
      plan: '1) Input padinga. 2) sigma(X) function. 3) Step 1: ella sizes-kkum combinations, support ≥ minsup → frequent list, count print. 4) Step 2: ovvoru Z, ovvoru X ⊂ Z → Y, conf, lift; conf ≥ minconf-na (−lift, −conf, text, …) list-la. 5) sort, count print, ovvoru rule print, best print.',
      hint: 'Rendu steps-ayum thirumba use pannunga: frequent = [Z for k ... for Z in combinations(items, k) if sigma(Z) / N >= minsup]; appuram ovvoru Z, combinations(Z, r)-la X-kku conf, lift kandupidichu (-lift, -conf, text, s, c, lift)-a list-la vechu sort pannunga.' } },

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'Every egg bill has bread, yet the confidence is 0.5',
    story: 'Selvi akka wants to know how sure she can be that a customer who buys eggs also buys bread. In her 10 bills, eggs are in 3 bills (T1, T6, T10), and all 3 of them also have bread. So the confidence of {Eggs} → {Bread} should be 1.0. Bread is in 6 bills, and only 3 of them have eggs, so {Bread} → {Eggs} should be 0.5. Run the code: the two numbers come out the other way round.',
    task: 'Make <code>confidence(X, Y, T)</code> correct: it returns the confidence of the rule X → Y on the bills <code>T</code>. <code>support</code> is correct. Change only the line that is wrong.',
    starter: `def support(X, T):
    return sum(1 for t in T if X <= t) / len(T)

def confidence(X, Y, T):
    return support(X | Y, T) / support(Y, T)

bills = ["Bread Milk Eggs", "Bread Milk", "Milk Tea Sugar",
         "Bread Milk Tea Sugar", "Tea Sugar Biscuits", "Bread Eggs",
         "Milk Tea Sugar Biscuits", "Bread Milk Biscuits",
         "Milk Tea Biscuits", "Bread Milk Eggs Sugar"]
T = [set(b.split()) for b in bills]
print("Eggs -> Bread:", round(confidence({"Eggs"}, {"Bread"}, T), 2))
print("Bread -> Eggs:", round(confidence({"Bread"}, {"Eggs"}, T), 2))`, input: '',
    tests: [['Eggs → Bread: all 3 egg bills have bread, so 1.0', '(lambda c: isinstance(c, (int, float)) and abs(c - 1.0) < 1e-9)(confidence({"Eggs"}, {"Bread"}, T))'],
      ['Bread → Eggs: 3 of the 6 bread bills have eggs, so 0.5', '(lambda c: isinstance(c, (int, float)) and abs(c - 0.5) < 1e-9)(confidence({"Bread"}, {"Eggs"}, T))'],
      ['Milk → Tea: 4 of the 8 milk bills have tea, so 0.5', '(lambda c: isinstance(c, (int, float)) and abs(c - 0.5) < 1e-9)(confidence({"Milk"}, {"Tea"}, T))'],
      ['other bills: {a} → {b} on [{a, b}, {a}, {a}, {b}] is 1/3', '(lambda c: isinstance(c, (int, float)) and abs(c - 1 / 3) < 1e-9)(confidence({"a"}, {"b"}, [{"a", "b"}, {"a"}, {"a"}, {"b"}]))']],
    hint: 'Confidence answers: "of the bills that have X, what share also has Y?" So the bottom must be the support of the if-part X: support(X | Y, T) / support(X, T).',
    sol: `def support(X, T):
    return sum(1 for t in T if X <= t) / len(T)

def confidence(X, Y, T):
    return support(X | Y, T) / support(X, T)   # bills with X

bills = ["Bread Milk Eggs", "Bread Milk", "Milk Tea Sugar",
         "Bread Milk Tea Sugar", "Tea Sugar Biscuits", "Bread Eggs",
         "Milk Tea Sugar Biscuits", "Bread Milk Biscuits",
         "Milk Tea Biscuits", "Bread Milk Eggs Sugar"]
T = [set(b.split()) for b in bills]
print("Eggs -> Bread:", round(confidence({"Eggs"}, {"Bread"}, T), 2))
print("Bread -> Eggs:", round(confidence({"Bread"}, {"Eggs"}, T), 2))`,
    why: 'The code divided by s(Y), the support of the <b>then-part</b>. That gives s(X ∪ Y) / s(Y) = P(X | Y), which is the confidence of the <b>opposite</b> rule Y → X. Confidence asks "of the bills that have X, what share also has Y?", so the bottom must be the bills with X: <b>conf(X → Y) = s(X ∪ Y) / s(X) = P(Y | X)</b>. With the wrong bottom, a rule that always holds (Eggs → Bread, 1.0) looked like a coin toss (0.5), and the weaker rule Bread → Eggs looked certain (1.0). <b>Rule:</b> confidence is not symmetric, so always divide by the support of the if-part; only support and lift are the same in both directions.',
    tg: { story: 'Eggs vaangura customer bread-um vaanguvaangalaa nu Selvi akka evlo sure-aa irukkalaam nu therinjukka virumburaanga. Avanga 10 bills-la eggs 3 bills-la irukku (T1, T6, T10), andha 3-laiyum bread-um irukku. So {Eggs} → {Bread}-oda confidence 1.0 aaganum. Bread 6 bills-la irukku, adhula 3-la mattum dhaan eggs, so {Bread} → {Eggs} 0.5 aaganum. Code-a run pannunga: rendu numbers-um maari varudhu.',
      task: '<code>confidence(X, Y, T)</code>-a sariyaakkunga: bills <code>T</code>-la rule X → Y-oda confidence-a return pannanum. <code>support</code> sari dhaan. Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → "Eggs -> Bread" 1.0 illa 0.5 nu paarunga → confidence-la keezha (divide pannura) endha support irukku nu paarunga → adha if-part X-oda support-aa maathunga.',
      hint: 'Confidence kekkuradhu: "X irukura bills-la evlo pangu Y-um irukku?" So keezha if-part X-oda support varanum: support(X | Y, T) / support(X, T).',
      why: 'Code s(Y)-aal, adhaavadhu <b>then-part</b>-oda support-aal divide pannuchu. Adhu s(X ∪ Y) / s(Y) = P(X | Y), <b>opposite</b> rule Y → X-oda confidence. Confidence kekkuradhu "X irukura bills-la evlo pangu Y-um irukku?", so keezha X irukura bills varanum: <b>conf(X → Y) = s(X ∪ Y) / s(X) = P(Y | X)</b>. Thappaana keezha number-aala eppovum nadakkura rule (Eggs → Bread, 1.0) coin toss maadhiri (0.5) therinjuchu, weak rule Bread → Eggs sure-aa (1.0) therinjuchu. <b>Rule:</b> confidence symmetric illa, so eppovum if-part support-aal divide pannunga; support-um lift-um mattum dhaan rendu direction-layum same.' } },
];

/* ---------- typical mistakes in this topic's code ---------- */
const ALERTS = [
  { err: /unhashable type: 'set'/, en: 'A <b>set</b> cannot be put inside another set or used as a dictionary key. Use <code>tuple(sorted(X))</code> or <code>frozenset(X)</code> for itemsets that you store.', tg: 'Oru <b>set</b>-a innoru set-kulla podavo dictionary key-aa use pannavo mudiyaadhu. Store panra itemsets-ku <code>tuple(sorted(X))</code> illa <code>frozenset(X)</code> use pannunga.' },
  { code: /\bif\s+X\s+in\s+t\b/, en: '<code>X in t</code> asks whether the whole set X is <b>one element</b> of the bill. To test "every item of X is in the bill" use the subset test <code>X &lt;= t</code>.', tg: '<code>X in t</code> mottha set X bill-oda <b>oru element</b>-aa nu kekkum. "X-oda ella items-um bill-la irukka" nu test panna subset test <code>X &lt;= t</code> use pannunga.' },
  { code: /conf\w*\s*=[^\n]*\/\s*(len\(\s*T\s*\)|N\b|n\b)/, en: 'Your confidence divides by the number of bills. Confidence divides by the support (or count) of the <b>if-part</b>: <code>support(X | Y) / support(X)</code>.', tg: 'Unga confidence bills ennikkai-aal divide pannudhu. Confidence <b>if-part</b>-oda support (illa count)-aal divide pannanum: <code>support(X | Y) / support(X)</code>.' },
  { code: /lift\w*\s*=[^\n]*\/\s*support\(\s*X\b/, en: 'Lift divides the confidence by the support of the <b>then-part</b> Y, not X: <code>confidence(X, Y, T) / support(Y, T)</code>.', tg: 'Lift confidence-a <b>then-part</b> Y-oda support-aal divide pannum, X illa: <code>confidence(X, Y, T) / support(Y, T)</code>.' },
  { err: /name 'combinations' is not defined/, en: '<code>combinations</code> lives in the itertools module. Add <code>from itertools import combinations</code> at the top.', tg: '<code>combinations</code> itertools module-la irukku. Top-la <code>from itertools import combinations</code> serunga.' },
  { code: /def (confidence|lift)|conf\s*=/, err: /ZeroDivisionError|division by zero/, en: 'Some itemset X appears in <b>no</b> bill, so s(X) = 0 and the confidence cannot be computed. Rules are built only from frequent itemsets, whose parts always have s &gt; 0; or check <code>if support(X) == 0</code> first.', tg: 'Oru itemset X <b>endha</b> bill-layum illa, so s(X) = 0, confidence kandupidikka mudiyaadhu. Rules frequent itemsets-la irundhu mattum varum, avanga parts-ku eppovum s &gt; 0; illa modhalla <code>if support(X) == 0</code> check pannunga.' },
  { code: /print\(\s*(X|Y|X\s*\|\s*Y|items|set\()/, no: /sorted/, en: 'A set prints its items in an <b>arbitrary order</b>, so your output can differ from the expected one. Print <code>sorted(X)</code> (or join a sorted list) instead.', tg: 'Set adhoda items-a <b>endha order-layum</b> print pannum, so unga output expected-la irundhu vera maadhiri varalaam. <code>sorted(X)</code> print pannunga (illa sorted list-a join pannunga).' },
  { code: /return\s+support\(\s*X\s*\|\s*Y\s*,\s*T\s*\)\s*$/, en: 'This returns the <b>support of the rule</b>, s(X ∪ Y). Confidence must divide it by s(X).', tg: 'Idhu <b>rule support</b> s(X ∪ Y)-a return pannudhu. Confidence adha s(X)-aal divide pannanum.' },
];

/* ---------- Exam prep ---------- */
const EXAM_BILLS = `<table class="t mini"><tr><th>TID</th><th>Items</th></tr>${BILLS.map((b, k) => `<tr><td>T${k + 1}</td><td>${b.join(', ')}</td></tr>`).join('')}</table>`;
const EXAM = {
  partA: [
    { q: 'Define an association rule. Give an example.', co: 'CO2', k: 'K1',
      a: `An association rule is an implication ${T(R`X \to Y`)} where X and Y are non-empty itemsets with ${T(R`X \cap Y = \varnothing`)}. It means "transactions that contain X tend to contain Y". Example: {Tea} → {Sugar} in a shop's bills, with support 0.4 and confidence 0.8.`,
      tg: { q: 'Association rule-a define panni oru udhaaranam kudunga.', a: 'X → Y, X, Y empty illaadha, common item illaadha itemsets. "X irukura bills-la Y-um irukkum." Udhaaranam {Tea} → {Sugar}, s = 0.4, c = 0.8 nu ezhudhunga.' } },
    { q: 'Define support count and support of an itemset.', co: 'CO2', k: 'K1',
      a: `Support count ${T(R`\sigma(X) = |\{t \in T : X \subseteq t\}|`)}, the number of transactions containing every item of X. Support ${T(R`s(X) = \sigma(X)/N`)}, the fraction of the N transactions that contain X. E.g. σ({Tea, Sugar}) = 4 of 10 bills, s = 0.4.`,
      tg: { q: 'Itemset-oda support count, support define pannunga.', a: 'σ(X) = X-oda ella items-um irukura transactions ennikkai; s(X) = σ(X)/N, fraction. Udhaaranam 10-la 4 bills, s = 0.4.' } },
    { q: 'Define confidence of a rule. How is it related to conditional probability?', co: 'CO2', k: 'K2',
      a: `${T(R`c(X \to Y) = \dfrac{s(X \cup Y)}{s(X)} = \dfrac{\sigma(X \cup Y)}{\sigma(X)}`)}. It is the conditional probability ${T(R`P(Y \mid X) = P(X \cap Y)/P(X)`)}: among the transactions containing X, the fraction that also contain Y.`,
      tg: { q: 'Rule confidence define panni conditional probability-oda sambandham sollunga.', a: 'c = s(X ∪ Y)/s(X) = P(Y | X): X irukura transactions-la Y-um irukura fraction. Topic 2 formula P(X ∩ Y)/P(X)-oda link pannunga.' } },
    { q: 'Define lift. What do lift > 1, lift = 1 and lift < 1 indicate?', co: 'CO2', k: 'K2',
      a: `${T(R`\text{lift}(X \to Y) = \dfrac{c(X \to Y)}{s(Y)} = \dfrac{s(X \cup Y)}{s(X)s(Y)}`)}. lift &gt; 1: positive association (X raises the chance of Y); lift = 1: X and Y independent; lift &lt; 1: negative association (X lowers the chance of Y).`,
      tg: { q: 'Lift define panni adhoda values-oda artham sollunga.', a: 'lift = c/s(Y) = s(X ∪ Y)/(s(X)s(Y)). > 1 positive, = 1 independent, < 1 negative nu moonaiyum ezhudhunga.' } },
    { q: 'What is a frequent itemset? What is minsup?', co: 'CO2', k: 'K1',
      a: 'minsup is a user-chosen minimum support threshold. An itemset X is <b>frequent</b> if s(X) ≥ minsup. Example: with minsup = 0.3 on 10 bills, an itemset must occur in at least 3 bills; {Milk, Tea, Sugar} (σ = 3) is frequent.',
      tg: { q: 'Frequent itemset na enna? minsup na enna?', a: 'minsup = naama choose panra minimum support. s(X) ≥ minsup-na X frequent. 10 bills, minsup 0.3 → kuranjadhu 3 bills udhaaranam.' } },
    { q: 'Differentiate classification rules and association rules (any four points).', co: 'CO2', k: 'K2',
      a: '(1) Classification rules always have the class label on the right; association rules can have any item on either side. (2) Classification is supervised (labelled data); association mining is unsupervised (transactions, no label). (3) Classification rules are judged by accuracy / coverage; association rules by support, confidence, lift. (4) Classification rules are used to predict; association rules to discover co-occurrence patterns.',
      tg: { q: 'Classification rules-kkum association rules-kkum naalu vithiyaasam.', a: 'Right side: class vs endha item-um; supervised vs unsupervised; accuracy vs support/confidence/lift; predict vs pattern discovery.' } },
    { q: 'What is market-basket analysis? Give two applications.', co: 'CO2', k: 'K1',
      a: 'Market-basket analysis studies customer transactions (baskets) to find items that are frequently bought together, expressed as association rules. Applications: product placement and combo offers in supermarkets; "frequently bought together" recommendations in online shops; also co-occurring symptoms in medical records.',
      tg: { q: 'Market-basket analysis na enna? Rendu applications.', a: 'Customer baskets-la serndhu vaangura items kandupidikkuradhu. Supermarket shelf/combo, online "frequently bought together", medical symptoms.' } },
    { q: 'Why must the antecedent and consequent of an association rule be disjoint?', co: 'CO2', k: 'K2',
      a: `If an item were on both sides, e.g. {Tea, Sugar} → {Sugar}, the rule would predict an item that is already known to be present: its confidence is always 1 and it carries no information. Hence ${T(R`X \cap Y = \varnothing`)}.`,
      tg: { q: 'Antecedent, consequent yen disjoint-aa irukkanum?', a: 'Ore item rendu side-layum irundha, already therinja item-a predict pannum: confidence eppovum 1, information illa.' } },
    { q: 'In 10 transactions, σ(Tea) = 5, σ(Sugar) = 5, σ(Tea, Sugar) = 4. Find the support and confidence of Tea → Sugar.', co: 'CO2', k: 'K3',
      a: `${T(R`s = \tfrac{4}{10} = 0.4`)}; ${T(R`c = \tfrac{4}{5} = 0.8`)}.`,
      tg: { q: 'Tea → Sugar-ku support, confidence kandupidinga.', a: 's = σ(Tea, Sugar)/N = 0.4; c = σ(Tea, Sugar)/σ(Tea) = 0.8.' } },
    { q: 'Explain with an example why a rule with high confidence can be misleading.', co: 'CO2', k: 'K2',
      a: `1000 customers: 200 tea, 800 coffee, 150 both. ${T(R`c(\text{Tea} \to \text{Coffee}) = 150/200 = 0.75`)} looks strong, but ${T(R`s(\text{Coffee}) = 0.8`)}, so ${T(R`\text{lift} = 0.75/0.8 = 0.9375 < 1`)}: tea drinkers are less likely than average to take coffee. Confidence ignores how common Y already is; lift corrects this.`,
      tg: { q: 'Confidence adhigama irundhaalum rule emaathum nu example-oda explain pannunga.', a: 'Tea-coffee: c = 0.75, aana s(Coffee) = 0.8, lift = 0.9375 < 1. Confidence Y evlo common nu paakkaadhu; lift paakkum.' } },
    { q: 'Define leverage of a rule. What is its value when X and Y are independent?', co: 'CO2', k: 'K1',
      a: `${T(R`\text{leverage}(X \to Y) = s(X \cup Y) - s(X)\,s(Y)`)}: how much more often X and Y occur together than independence predicts. Under independence it is 0; positive values mean positive association. Tea → Sugar: 0.4 − 0.25 = 0.15.`,
      tg: { q: 'Leverage define pannunga. Independent-na adhoda value enna?', a: 'lev = s(X ∪ Y) − s(X)s(Y); independent-na 0. Tea → Sugar: 0.15.' } },
    { q: 'Define conviction. What is the conviction of a rule with confidence 1?', co: 'CO2', k: 'K1',
      a: `${T(R`\text{conv}(X \to Y) = \dfrac{1 - s(Y)}{1 - c(X \to Y)}`)}: expected rate of "X without Y" under independence divided by the observed rate. It is 1 under independence, and ∞ when c = 1 (the rule never fails). Unlike lift it is not symmetric.`,
      tg: { q: 'Conviction define pannunga. Confidence 1 rule-ku conviction enna?', a: 'conv = (1 − s(Y))/(1 − c); independent-na 1; c = 1-na ∞ (rule thappe pannaadhu). Symmetric illa.' } },
    { q: 'State the two-step approach used in association rule mining.', co: 'CO2', k: 'K1',
      a: 'Step 1 – frequent itemset generation: find all itemsets with support ≥ minsup. Step 2 – rule generation: from each frequent itemset Z, form rules X → Z − X and keep those with confidence ≥ minconf. Step 1 is the expensive part.',
      tg: { q: 'Association rule mining-oda two-step approach sollunga.', a: 'Step 1: support ≥ minsup frequent itemsets; Step 2: ovvoru frequent Z-la irundhu X → Z − X, confidence ≥ minconf. Step 1 dhaan selavu adhigam.' } },
    { q: 'How many non-empty itemsets can be formed from d items? Compute for d = 5.', co: 'CO2', k: 'K3',
      a: `Each item is either in or out: ${T(R`2^d`)} subsets, minus the empty set: ${T(R`2^d - 1`)}. For d = 5: ${T(R`2^5 - 1 = 31`)}.`,
      tg: { q: 'd items-la irundhu evlo empty illaadha itemsets? d = 5-ku.', a: '2^d − 1; d = 5 → 31.' } },
    { q: 'Write the formula for the total number of possible rules from d items and compute it for d = 4.', co: 'CO2', k: 'K3',
      a: `${T(R`R = 3^d - 2^{d+1} + 1`)}. For d = 4: ${T(R`81 - 32 + 1 = 50`)}.`,
      tg: { q: 'd items-la irundhu possible rules formula, d = 4-ku compute.', a: 'R = 3^d − 2^(d+1) + 1; d = 4 → 81 − 32 + 1 = 50.' } },
    { q: 'State the downward closure (anti-monotone) property of support.', co: 'CO2', k: 'K2',
      a: `If ${T(R`X \subseteq Z`)} then ${T(R`s(Z) \le s(X)`)}, because every transaction containing Z also contains X. Hence every subset of a frequent itemset is frequent, and every superset of an infrequent itemset is infrequent. Apriori uses this to prune candidates.`,
      tg: { q: 'Support-oda downward closure property sollunga.', a: 'X ⊆ Z → s(Z) ≤ s(X). Frequent itemset subsets ellam frequent; infrequent itemset supersets ellam infrequent. Apriori prune panna use pannum.' } },
    { q: 'Show that lift is symmetric but confidence is not, with an example.', co: 'CO2', k: 'K2',
      a: `${T(R`\text{lift} = s(X \cup Y)/(s(X)s(Y))`)} is unchanged when X and Y swap. Confidence divides by s(X): with σ(Bread) = 6, σ(Milk) = 8, σ(Bread, Milk) = 5, ${T(R`c(\text{Bread} \to \text{Milk}) = 5/6 = 0.833`)} but ${T(R`c(\text{Milk} \to \text{Bread}) = 5/8 = 0.625`)}; both lifts are ${T(R`0.5/(0.6 \times 0.8) = 1.042`)}.`,
      tg: { q: 'Lift symmetric, confidence symmetric illa nu example-oda kaattunga.', a: 'Lift formula X, Y maathunaalum maaradhu. Bread/Milk: c 0.833 vs 0.625, rendu lift-um 1.042.' } },
    { q: 'What is a k-itemset? How many 2-itemsets can be formed from 6 items?', co: 'CO2', k: 'K1',
      a: `An itemset containing exactly k items. From 6 items: ${T(R`\binom{6}{2} = 15`)} 2-itemsets.`,
      tg: { q: 'k-itemset na enna? 6 items-la evlo 2-itemsets?', a: 'Sariyaa k items irukura itemset; C(6, 2) = 15.' } },
    { q: 'Given s(X) = 0.4, s(Y) = 0.5 and s(X ∪ Y) = 0.2, compute the lift and interpret it.', co: 'CO2', k: 'K3',
      a: `${T(R`\text{lift} = \dfrac{0.2}{0.4 \times 0.5} = 1`)}. The joint support equals the product of the supports, so X and Y are statistically independent: the rule gives no useful information.`,
      tg: { q: 'Lift kandupidichu interpret pannunga.', a: '0.2/(0.4 × 0.5) = 1 → independent, rule-la useful information illa.' } },
    { q: 'Does an association rule X → Y imply that X causes Y? Explain.', co: 'CO2', k: 'K2',
      a: 'No. A rule only states that X and Y <b>co-occur</b> in the transactions more (or less) often than chance. The cause may be a third factor (both tea and sugar are bought for making tea at home), or the direction may be reversed. Causation needs experiments or domain knowledge.',
      tg: { q: 'X → Y rule X dhaan Y-ku kaaranam nu solludhaa?', a: 'Illa. Serndhu varudhu nu mattum sollum. Moonaavadhu factor irukkalaam (veetla tea podradhu). Causation-ku experiment / domain knowledge venum.' } },
  ],
  partB: [
    { q: 'Define support, confidence and lift of an association rule with formulas. For the transactions below compute them for Tea → Sugar, Bread → Milk and Biscuits → Milk, and interpret each rule.' + EXAM_BILLS, marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Definitions</b> <span class="mk">4 marks</span> ${T(R`s(X \to Y) = \sigma(X \cup Y)/N`)}; ${T(R`c = \sigma(X \cup Y)/\sigma(X) = P(Y \mid X)`)}; ${T(R`\text{lift} = c/s(Y) = s(X \cup Y)/(s(X)s(Y))`)}. lift &gt; 1 positive, = 1 independent, &lt; 1 negative.</li>
        <li><b>Counts</b> <span class="mk">2 marks</span> N = 10; σ: Bread 6, Milk 8, Tea 5, Sugar 5, Biscuits 4; σ(Tea, Sugar) = 4, σ(Bread, Milk) = 5, σ(Biscuits, Milk) = 3.</li>
        <li><b>Tea → Sugar</b> <span class="mk">2 marks</span> ${T(R`s = 0.4,\ c = 4/5 = 0.8,\ \text{lift} = 0.8/0.5 = 1.6`)}: strong positive association.</li>
        <li><b>Bread → Milk</b> <span class="mk">2 marks</span> ${T(R`s = 0.5,\ c = 5/6 = 0.833,\ \text{lift} = 0.833/0.8 = 1.042`)}: high confidence but nearly independent (milk is in 80% of bills).</li>
        <li><b>Biscuits → Milk</b> <span class="mk">2 marks</span> ${T(R`s = 0.3,\ c = 3/4 = 0.75,\ \text{lift} = 0.75/0.8 = 0.9375`)}: negative association despite confidence 0.75.</li>
        <li><b>Conclusion</b> <span class="mk">1 mark</span> Only Tea → Sugar is worth acting on; confidence must always be read together with lift.</li></ol>`,
      tg: { q: 'Support, confidence, lift define panni table-la moonu rules-kku compute panni interpret pannunga.', a: 'Plan: moonu formulas + meaning → counts table → Tea → Sugar (0.4, 0.8, 1.6) → Bread → Milk (0.5, 0.833, 1.042) → Biscuits → Milk (0.3, 0.75, 0.9375) → lift-oda serthu padikkanum nu mudivu.' } },
    { q: 'For the transactions of Q1, find all frequent itemsets with minsup = 30% and generate all association rules with minconf = 60%. Compute the lift of each strong rule.', marks: 15, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>1-itemsets</b> <span class="mk">2 marks</span> σ ≥ 3 needed: Bread 6, Milk 8, Eggs 3, Tea 5, Sugar 5, Biscuits 4: all 6 frequent.</li>
        <li><b>2-itemsets</b> <span class="mk">3 marks</span> 15 pairs counted; frequent: {Bread, Milk} 5, {Bread, Eggs} 3, {Milk, Tea} 4, {Milk, Sugar} 4, {Milk, Biscuits} 3, {Tea, Sugar} 4, {Tea, Biscuits} 3 (7 pairs). Others have σ ≤ 2.</li>
        <li><b>3-itemsets</b> <span class="mk">2 marks</span> only {Milk, Tea, Sugar} σ = 3; no 4-itemset. Total 14 frequent itemsets.</li>
        <li><b>Rules from pairs</b> <span class="mk">4 marks</span> c ≥ 0.6: Eggs → Bread (1.0, lift 1.667), Bread → Milk (0.833, 1.042), Milk → Bread (0.625, 1.042), Tea → Milk (0.8, 1.0), Sugar → Milk (0.8, 1.0), Biscuits → Milk (0.75, 0.9375), Tea → Sugar and Sugar → Tea (0.8, 1.6), Biscuits → Tea (0.75, 1.5), Tea → Biscuits (0.6, 1.5). Rejected: Bread → Eggs 0.5, Milk → Tea 0.5, Milk → Sugar 0.5, Milk → Biscuits 0.375.</li>
        <li><b>Rules from the triple</b> <span class="mk">3 marks</span> {Milk, Tea} → Sugar 0.75 (lift 1.5); {Milk, Sugar} → Tea 0.75 (1.5); {Tea, Sugar} → Milk 0.75 (0.9375); Tea → {Milk, Sugar} 0.6 (1.5); Sugar → {Milk, Tea} 0.6 (1.5); Milk → {Tea, Sugar} 0.375 rejected.</li>
        <li><b>Summary</b> <span class="mk">1 mark</span> 20 candidate rules, 15 strong; 11 have lift &gt; 1. Best: Eggs → Bread, Tea ↔ Sugar.</li></ol>`,
      tg: { q: 'minsup 30%-la frequent itemsets, minconf 60%-la rules, ovvonnukkum lift.', a: 'Plan: σ ≥ 3 → 6 singles → 15 pairs-la 7 → 1 triple (14) → pairs-la irundhu 14 rules, triple-la irundhu 6 → c ≥ 0.6 filter (15) → ovvonnukkum lift = c/s(Y) → summary.' } },
    { q: 'Derive the expressions for the total number of itemsets and the total number of association rules that can be formed from d items. Compute both for d = 6 and d = 10, and explain why association mining uses a two-step framework.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Itemsets</b> <span class="mk">2 marks</span> each item in or out → ${T(R`2^d`)} subsets; drop ∅ → ${T(R`2^d - 1`)}.</li>
        <li><b>Rules</b> <span class="mk">5 marks</span> each item goes to X, Y or neither → ${T(R`3^d`)}. Subtract X = ∅ (${T(R`2^d`)} ways) and Y = ∅ (${T(R`2^d`)}); add back X = Y = ∅ (1), by inclusion–exclusion: ${T(R`R = 3^d - 2^{d+1} + 1`)}. (Alternative: ${T(R`\sum_{k=1}^{d-1}\binom dk \sum_{j=1}^{d-k}\binom{d-k}{j}`)}.) Check d = 2: 2 rules.</li>
        <li><b>Numbers</b> <span class="mk">2 marks</span> d = 6: 63 itemsets, 729 − 128 + 1 = 602 rules. d = 10: 1023 itemsets, 59049 − 2048 + 1 = 57002 rules.</li>
        <li><b>Two-step framework</b> <span class="mk">4 marks</span> exponential growth makes brute force infeasible (d = 20: ≈ 3.5 × 10⁹ rules). Step 1 finds frequent itemsets (support depends only on X ∪ Y, so rules from infrequent itemsets can be skipped together); Step 2 splits each frequent itemset into rules using already known counts. Downward closure (Apriori, Topic 24) and vertical tid-lists (ECLAT, Topic 25) make Step 1 efficient.</li></ol>`,
      tg: { q: 'd items-ku itemsets, rules ennikkai derive panni, d = 6, 10-ku compute panni, two-step framework yen nu explain pannunga.', a: 'Plan: 2 choices → 2^d − 1 → 3 choices → inclusion–exclusion → 3^d − 2^(d+1) + 1 → d = 2 check → 63/602, 1023/57002 → explosion → two-step + Apriori/ECLAT preview.' } },
    { q: 'A college canteen records 1000 customers: 200 drank tea, 800 drank coffee and 150 drank both. Compute support, confidence, lift, leverage and conviction of Tea → Coffee. Explain why the confidence is misleading and relate lift to statistical independence.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Contingency table</b> <span class="mk">2 marks</span> Tea & Coffee 150, Tea & no coffee 50, no tea & coffee 650, neither 150.</li>
        <li><b>Measures</b> <span class="mk">5 marks</span> ${T(R`s = 0.15`)}; ${T(R`c = 0.15/0.2 = 0.75`)}; ${T(R`\text{lift} = 0.75/0.8 = 0.9375`)}; ${T(R`\text{lev} = 0.15 - 0.2 \times 0.8 = -0.01`)}; ${T(R`\text{conv} = (1 - 0.8)/(1 - 0.75) = 0.8`)}.</li>
        <li><b>Why misleading</b> <span class="mk">3 marks</span> 80% of all customers drink coffee, but only 75% of tea drinkers do; among non-tea drinkers it is 650/800 = 81.25%. Knowing "tea" lowers the chance of coffee. All three of lift &lt; 1, leverage &lt; 0, conviction &lt; 1 show a negative association.</li>
        <li><b>Independence</b> <span class="mk">3 marks</span> independence ⇔ ${T(R`P(X \cap Y) = P(X)P(Y)`)} ⇔ ${T(R`s(X \cup Y)/(s(X)s(Y)) = 1`)} ⇔ ${T(R`c = s(Y)`)}. Here 0.15 vs 0.16: close to, slightly below, independence.</li></ol>`,
      tg: { q: 'Tea → Coffee-ku ella measures-um compute panni, confidence yen emaathudhu, lift-um independence-um sambandham explain pannunga.', a: 'Plan: 2 × 2 table → s 0.15, c 0.75, lift 0.9375, lev −0.01, conv 0.8 → 80% vs 75% vs 81.25% → independence derivation → mudivu.' } },
    { q: 'Explain market-basket analysis and the terms transaction, item, itemset, k-itemset, support, frequent itemset and association rule. Compare association rules with the classification rules learnt by sequential covering.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Market-basket analysis</b> <span class="mk">2 marks</span> mining customer baskets for items bought together; uses: placement, combos, recommendations, cross-selling, medical co-occurrence.</li>
        <li><b>Terms</b> <span class="mk">6 marks</span> transaction = set of items bought together (a bill); item = one product; itemset = set of items, k-itemset has k items; ${T(R`\sigma(X)`)} and ${T(R`s(X) = \sigma(X)/N`)}; frequent if s ≥ minsup; rule X → Y, X ∩ Y = ∅, judged by support and confidence (≥ minconf) and lift. Example from the kirana bills for each.</li>
        <li><b>Comparison</b> <span class="mk">5 marks</span> (tabulate) RHS: class vs any item; data: labelled rows vs transactions; learning: supervised vs unsupervised; quality: accuracy, coverage vs support, confidence, lift; algorithm: sequential covering / RIPPER / FOIL vs Apriori, ECLAT, FP-Growth; output: a decision list that predicts vs a set of patterns; an item can be on both sides in different rules.</li></ol>`,
      tg: { q: 'Market-basket analysis, terms explain panni classification rules-oda compare pannunga.', a: 'Plan: definition + uses → ovvoru term-um definition + kirana example → comparison table (RHS, data, supervised, measures, algorithms, output).' } },
    { q: 'Write Python functions to compute the support of an itemset and the confidence and lift of a rule, using sets. Trace your support function for X ∪ Y = {Tea, Sugar} on T = [{Tea, Sugar}, {Tea, Milk}, {Tea, Sugar, Milk}, {Milk}] and give the printed confidence and lift of Tea → Sugar.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Code</b> <span class="mk">5 marks</span> <pre class="cb">def support(X, T):
    count = 0
    for t in T:
        if X &lt;= t:
            count = count + 1
    return count / len(T)

def confidence(X, Y, T):
    return support(X | Y, T) / support(X, T)

def lift(X, Y, T):
    return confidence(X, Y, T) / support(Y, T)</pre></li>
        <li><b>Trace</b> <span class="mk">4 marks</span> t1 {Tea, Sugar}: subset → count 1; t2 {Tea, Milk}: no; t3: yes → 2; t4: no. Return 2/4 = 0.5.</li>
        <li><b>Results</b> <span class="mk">3 marks</span> s(Tea) = 3/4 = 0.75, c = 0.5/0.75 = 0.667, s(Sugar) = 0.5, lift = 1.333.</li>
        <li><b>Notes</b> <span class="mk">1 mark</span> <code>X &lt;= t</code> is the subset test; <code>X | Y</code> the union; sets print in arbitrary order, so sort before printing.</li></ol>`,
      tg: { q: 'Sets vechu support, confidence, lift Python functions ezhudhi 4-bill example-la trace pannunga.', a: 'Plan: moonu functions → loop trace (count 0 → 1 → 1 → 2 → 2) → 0.5 → c 0.667, lift 1.333 → X <= t, X | Y notes.' } },
    { q: 'Prove that lift = 1 if and only if X and Y are independent. Show that lift is symmetric, find its range, and prove that lift > 1 ⇔ leverage > 0 ⇔ conviction > 1.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Independence</b> <span class="mk">3 marks</span> ${T(R`\text{lift} = 1 \iff s(X \cup Y) = s(X)s(Y) \iff P(A \cap B) = P(A)P(B)`)} with A = "contains X", B = "contains Y".</li>
        <li><b>Symmetry</b> <span class="mk">2 marks</span> numerator and denominator are unchanged when X and Y swap.</li>
        <li><b>Range</b> <span class="mk">3 marks</span> ${T(R`0 \le s(X \cup Y) \le \min(s(X), s(Y))`)} ⇒ ${T(R`0 \le \text{lift} \le 1/\max(s(X), s(Y))`)}. E.g. Tea → Sugar: max 1/0.5 = 2.</li>
        <li><b>Leverage</b> <span class="mk">2 marks</span> ${T(R`\text{lev} = s(X)s(Y)(\text{lift} - 1)`)}, and s(X)s(Y) &gt; 0, so lev &gt; 0 ⇔ lift &gt; 1.</li>
        <li><b>Conviction</b> <span class="mk">3 marks</span> conv &gt; 1 ⇔ ${T(R`1 - s(Y) > 1 - c`)} ⇔ ${T(R`c > s(Y)`)} ⇔ ${T(R`c/s(Y) > 1`)} ⇔ lift &gt; 1 (for c &lt; 1; c = 1 gives ∞).</li></ol>`,
      tg: { q: 'Lift = 1 ⇔ independence prove panni, symmetry, range, lift-leverage-conviction sambandham kaattunga.', a: 'Plan: definition-la irundhu independence → symmetry → s(X ∪ Y) ≤ min → range → lev = s(X)s(Y)(lift − 1) → conv > 1 ⇔ c > s(Y) ⇔ lift > 1.' } },
    { q: 'A stationery shop has 6 bills: {pen, notebook}, {pen, notebook, eraser}, {notebook, eraser}, {pen}, {pen, notebook}, {eraser, scale}. With minsup = 0.3 and minconf = 0.6, find the frequent itemsets and the strong rules with their lift.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Threshold</b> <span class="mk">1 mark</span> 0.3 × 6 = 1.8, so σ ≥ 2.</li>
        <li><b>1-itemsets</b> <span class="mk">2 marks</span> pen 4, notebook 4, eraser 3 (frequent); scale 1 (not).</li>
        <li><b>2-itemsets</b> <span class="mk">3 marks</span> {notebook, pen} 3, {eraser, notebook} 2 frequent; {eraser, pen} 1 not. {pen, notebook, eraser} = 1 not frequent. Total 5 frequent itemsets.</li>
        <li><b>Rules</b> <span class="mk">5 marks</span> notebook → pen: c = 3/4 = 0.75, lift = 0.75/0.667 = 1.125; pen → notebook: 0.75, 1.125; eraser → notebook: c = 2/3 = 0.667, lift = 0.667/0.667 = 1.0; notebook → eraser: c = 2/4 = 0.5 rejected.</li>
        <li><b>Interpretation</b> <span class="mk">2 marks</span> 3 strong rules; pen ↔ notebook is a mild positive association; eraser → notebook passes minconf but is independent (lift 1).</li></ol>`,
      tg: { q: 'Stationery 6 bills-la frequent itemsets, strong rules, lift kandupidinga.', a: 'Plan: σ ≥ 2 → singles (3 frequent) → pairs (2 frequent) → 5 → 4 rules check → 3 strong → lift 1.125, 1.125, 1.0 → interpretation.' } },
    { q: 'Explain how a list of transactions is converted into a one-hot transaction matrix using pandas, and how support, confidence and lift are computed from it. Write the code and describe a support–confidence scatter plot coloured by lift.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>One-hot matrix</b> <span class="mk">3 marks</span> one row per transaction, one Boolean column per item: ${T(R`x_{t,i} = 1`)} if item i is in transaction t.</li>
        <li><b>Support as a mean</b> <span class="mk">3 marks</span> ${T(R`s(i) = \frac1N \sum_t x_{t,i}`)} = column mean; ${T(R`s(\{i,j\}) = \frac1N\sum_t x_{t,i}x_{t,j}`)} = mean of <code>df[i] &amp; df[j]</code>; any itemset: <code>df[cols].all(axis=1).mean()</code>.</li>
        <li><b>Code</b> <span class="mk">4 marks</span> <pre class="cb">onehot = pd.DataFrame([[i in t for i in items] for t in T], columns=items)
s = onehot.mean()
s_xy = (onehot["Tea"] &amp; onehot["Sugar"]).mean()
conf = s_xy / s["Tea"]; lift = conf / s["Sugar"]</pre> Kirana: s = 0.4, c = 0.8, lift = 1.6.</li>
        <li><b>Plot</b> <span class="mk">3 marks</span> x = support, y = confidence, colour = lift: rules in the upper area with warm colour are strong and interesting; points high on confidence but cool coloured (Biscuits → Milk, Tea → Milk) show the confidence trap.</li></ol>`,
      tg: { q: 'One-hot transaction matrix, adhula irundhu support/confidence/lift, pandas code, scatter plot explain pannunga.', a: 'Plan: matrix definition → column mean = support → AND for pairs → code → Tea → Sugar numbers → plot reading (confidence trap points).' } },
    { q: 'State and prove the downward closure property of support. Show how many rules a frequent k-itemset generates and prove that, for rules from the same itemset, moving items from the antecedent to the consequent cannot increase the confidence. Briefly preview how Apriori and ECLAT use these ideas.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Downward closure</b> <span class="mk">3 marks</span> ${T(R`X \subseteq Z`)}: every t ⊇ Z also ⊇ X, so σ(Z) ≤ σ(X). Hence subsets of frequent sets are frequent; supersets of infrequent sets are infrequent.</li>
        <li><b>Rules per itemset</b> <span class="mk">3 marks</span> X can be any non-empty proper subset of Z: ${T(R`2^k - 2`)} rules, all with support s(Z). {Milk, Tea, Sugar} gives 6.</li>
        <li><b>Confidence monotonicity</b> <span class="mk">4 marks</span> for ${T(R`X' \subseteq X \subset Z`)}: ${T(R`c(X' \to Z - X') = \sigma(Z)/\sigma(X') \le \sigma(Z)/\sigma(X) = c(X \to Z - X)`)} since σ(X') ≥ σ(X). Example: c({Milk, Tea} → Sugar) = 0.75 ≥ c(Tea → {Milk, Sugar}) = 0.6.</li>
        <li><b>Preview</b> <span class="mk">3 marks</span> Apriori (Topic 24) generates candidate k-itemsets only from frequent (k−1)-itemsets and prunes any with an infrequent subset; it prunes rules the same way using confidence monotonicity. ECLAT (Topic 25) stores for each item the list of transaction ids and gets σ of a union by intersecting lists.</li></ol>`,
      tg: { q: 'Downward closure prove panni, oru k-itemset evlo rules kudukkum, confidence monotonicity prove panni, Apriori, ECLAT preview.', a: 'Plan: σ(Z) ≤ σ(X) proof → 2^k − 2 rules → σ(X′) ≥ σ(X) → confidence korayum → example 0.75 vs 0.6 → Apriori prune, ECLAT tid-list intersection.' } },
  ],
};

/* ---------- Animations ---------- */
const idxOf = X => BILLS.map((b, k) => X.every(i => b.includes(i)) ? k : -1).filter(k => k >= 0);
const tl = ks => ks.map(k => 'T' + (k + 1)).join(', ');
const ANIMS = {
  /* NEW WORD: itemsets hidden inside one bill */
  basket(el){
    const bill = BILLS[0];
    const lines = [
      L2s('Bill T1 as a set', 'Bill T1 oru set-aa') + ': ' + T(R`t = \{\text{Bread, Milk, Eggs}\},\ |t| = 3`),
      L2s('1-itemsets inside t', 't-kulla 1-itemsets') + ': ' + T(R`\binom31 = 3`),
      L2s('2-itemsets inside t', 't-kulla 2-itemsets') + ': ' + T(R`\binom32 = 3`),
      L2s('3-itemsets inside t', 't-kulla 3-itemsets') + ': ' + T(R`\binom33 = 1`),
      L2s('All itemsets contained in t', 't contain panra ella itemsets') + ': ' + T(R`3 + 3 + 1 = 2^3 - 1 = 7`),
      L2s('Whole shop, d = 6 items', 'Mottha kadai, d = 6 items') + ': ' + T(R`2^6 - 1 = 63`)];
    const box = (X, on) => `<span style="display:inline-block;margin:3px;padding:3px 6px;border-radius:8px;border:2px solid ${on ? '#d97706' : '#d0d5dd'};background:${on ? '#fff7e6' : '#fff'}">${X.map(i => chip(i, on)).join('')}</span>`;
    const groups = [1, 2, 3].map(k => combos(bill, k));
    const pic = (upto, hiK) => `<div style="margin-bottom:6px"><b>T1</b> 🧾 ${bill.map(i => chip(i, true)).join(' ')} <span class="stepinfo">${L2s('(order does not matter: a bill is a set)', '(order mukkiyam illa: bill oru set)')}</span></div>${groups.map((g, k) => k < upto ? `<div><span class="stepinfo">${k + 1}-itemsets:</span> ${g.map(X => box(X, hiK === k + 1 || hiK === 'all')).join('')}</div>` : '').join('')}`;
    const C = (k, v, calc, hot) => lv(k, L2s(`number of ${k}`, `${k} ennikkai`), v, calc, hot);
    const frames = [
      { pic: pic(0), on: 0, upto: 1, vars: [lv('t', L2s('the first bill, a set of items', 'first bill, items set'), '{Bread, Milk, Eggs}', 'T1 of the table', true), lv('|t|', L2s('number of items in the bill', 'bill-la items ennikkai'), '3', 'count the items')],
        cap: ['A <b>transaction</b> is one bill. Write it as a <b>set</b>: {Bread, Milk, Eggs}. Each product is an <b>item</b>.', '<b>Transaction</b> = oru bill. Adha <b>set</b>-aa ezhudhunga: {Bread, Milk, Eggs}. Ovvoru porulum oru <b>item</b>.'] },
      { pic: pic(1, 1), on: 1, upto: 2, vars: [lv('|t|', L2s('items in the bill', 'bill-la items'), '3', ''), C('1-itemsets', '3', 'C(3, 1)', true)],
        cap: ['Any single item is a <b>1-itemset</b>. T1 contains 3 of them.', 'Oru item mattum = <b>1-itemset</b>. T1-la 3 irukku.'] },
      { pic: pic(2, 2), on: 2, upto: 3, vars: [C('1-itemsets', '3', 'C(3, 1)'), C('2-itemsets', '3', 'C(3, 2) = 3·2 ÷ 2', true)],
        cap: ['Pairs are <b>2-itemsets</b>: {Bread, Milk}, {Bread, Eggs}, {Milk, Eggs}. The bill "contains" each of them because all their items are in it.', 'Pairs = <b>2-itemsets</b>: {Bread, Milk}, {Bread, Eggs}, {Milk, Eggs}. Avanga ella items-um bill-la irukkuradhaala bill ovvonnaiyum "contain" pannudhu.'] },
      { pic: pic(3, 3), on: 3, upto: 4, vars: [C('2-itemsets', '3', 'C(3, 2)'), C('3-itemsets', '1', 'C(3, 3)', true)],
        cap: ['The whole bill is one <b>3-itemset</b>.', 'Mottha bill-um oru <b>3-itemset</b>.'] },
      { pic: pic(3, 'all'), on: 4, upto: 5, vars: [lv(L2s('itemsets in t', 't-la itemsets'), L2s('all non-empty subsets of the bill', 'bill-oda empty illaadha ella subsets'), '7', '3 + 3 + 1 = 2³ − 1', true)],
        cap: ['Each item is either in or out of an itemset: 2 × 2 × 2 = 8 choices, minus the empty set = <b>7</b>. That is why we write 2<sup>m</sup> − 1.', 'Ovvoru item-um itemset-la ulla illa veliya: 2 × 2 × 2 = 8 choices, empty set kazhichu = <b>7</b>. Adhanaala dhaan 2<sup>m</sup> − 1.'] },
      { pic: pic(3, 'all') + `<p style="margin-top:8px">${ITEMS.map(i => chip(i)).join(' ')}</p>`, on: 5, upto: 6, vars: [lv('d', L2s('items sold in the shop', 'kadai-la virkura items'), '6', 'Bread … Biscuits'), lv(L2s('possible itemsets', 'possible itemsets'), L2s('every non-empty group of the 6 items', '6 items-oda ovvoru empty illaadha group'), '63', '2⁶ − 1', true)],
        cap: ['Selvi akka sells d = 6 items, so there are 2<sup>6</sup> − 1 = <b>63</b> possible itemsets. Support tells us which of them matter.', 'Selvi akka d = 6 items virkuraanga, so 2<sup>6</sup> − 1 = <b>63</b> possible itemsets. Adhula edhu mukkiyam nu support sollum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* NEW WORD: support — scan the 10 bills for {Tea, Sugar} */
  support(el){
    const X = ['Tea', 'Sugar'];
    const lines = ['count = 0', L2s('for each bill t in the 10 bills:', '10 bills-la ovvoru bill t-kkum:'), '&nbsp;&nbsp;' + L2s('if {Tea, Sugar} ⊆ t: count = count + 1', '{Tea, Sugar} ⊆ t-na: count = count + 1'), T(R`s = \sigma / N`)];
    const pic = (cur, hits) => `<div style="display:flex;flex-wrap:wrap;gap:6px">${BILLS.map((b, k) => `<div style="min-width:150px;padding:4px 6px;border-radius:8px;border:2px solid ${k === cur ? '#d97706' : hits.includes(k) ? '#0f766e' : '#d0d5dd'};background:${k === cur ? '#fff7e6' : hits.includes(k) ? '#e7f6ef' : '#fff'}"><b>T${k + 1}</b> ${hits.includes(k) ? '✔' : ''}<br>${b.map(i => chip(i, X.includes(i) ? true : undefined)).join('')}</div>`).join('')}</div>`;
    const frames = [{ pic: pic(-1, []), on: 0, vars: [lv('X', L2s('the itemset we count', 'naama ennura itemset'), '{Tea, Sugar}', '', true), lv('count', L2s('bills containing X so far', 'ippo varaikkum X irukura bills'), '0', L2s('start at zero', 'zero-la start'), true)], cap: ['We want σ({Tea, Sugar}): how many bills have <b>both</b> Tea and Sugar. Start the count at 0.', 'σ({Tea, Sugar}) venum: evlo bills-la Tea, Sugar <b>rendum</b> irukku. Count-a 0-la start pannunga.'] }];
    let count = 0; const hits = [];
    BILLS.forEach((b, k) => {
      const ok = X.every(i => b.includes(i)), miss = X.filter(i => !b.includes(i));
      if (ok){ count++; hits.push(k); }
      frames.push({ pic: pic(k, hits.slice()), on: ok ? 2 : 1, vars: [lv('t', L2s('the bill being checked', 'check aagura bill'), `T${k + 1}`, b.join(', '), true), lv('X ⊆ t ?', L2s('are Tea and Sugar both in it?', 'Tea, Sugar rendum irukka?'), ok ? 'True' : 'False', ok ? L2s('both present', 'rendum irukku') : L2s(`missing: ${miss.join(', ')}`, `illa: ${miss.join(', ')}`)), lv('count', L2s('bills containing X so far', 'ippo varaikkum X irukura bills'), String(count), ok ? '+1' : L2s('unchanged', 'maaradhu'), ok)],
        cap: ok ? [`T${k + 1} has Tea <b>and</b> Sugar: count becomes <b>${count}</b>.`, `T${k + 1}-la Tea-<b>um</b> Sugar-um irukku: count <b>${count}</b> aagudhu.`] : [`T${k + 1} is missing ${miss.join(' and ')}: it does not count.`, `T${k + 1}-la ${miss.join(', ')} illa: count aagaadhu.`] });
    });
    frames.push({ pic: pic(-1, hits), on: 3, vars: [lv('σ(X)', L2s('support count', 'support count'), String(count), tl(hits), true), lv('N', L2s('number of bills', 'bills ennikkai'), '10', ''), lv('s(X)', L2s('support', 'support'), f2(count / N), `${count} ÷ 10`, true)],
      cap: [`σ({Tea, Sugar}) = ${count} (bills ${tl(hits)}). Support s = ${count}/10 = <b>${f2(count / N)}</b>: 40% of all bills contain both.`, `σ({Tea, Sugar}) = ${count} (bills ${tl(hits)}). Support s = ${count}/10 = <b>${f2(count / N)}</b>: ella bills-la 40%-la rendum irukku.`] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('Counting σ(X)', 'σ(X) ennuradhu'), speed: 2200 });
  },

  /* confidence and lift for two rules, lighting the bills used at each step */
  ruleanim(el){
    const lines = [
      '<b>Tea → Sugar</b>',
      T(R`\sigma(\text{Tea}) = 5`),
      T(R`\sigma(\text{Tea, Sugar}) = 4,\ s = 0.4`),
      T(R`c = 4/5 = 0.8`),
      T(R`s(\text{Sugar}) = 5/10 = 0.5`),
      T(R`\text{lift} = 0.8/0.5 = 1.6 > 1`),
      '<b>Biscuits → Milk</b>',
      T(R`\sigma(\text{Bis}) = 4,\ \sigma(\text{Bis, Milk}) = 3`),
      T(R`c = 3/4 = 0.75`),
      T(R`s(\text{Milk}) = 0.8,\ \text{lift} = 0.9375 < 1`)];
    const P = (hi, cols, mark) => `<div style="max-height:330px;overflow:auto">${billTable(hi, cols, mark)}</div>`;
    const fr2 = (hi, cols, mark, on, vars, cap) => ({ pic: P(hi, cols, mark), on, vars, cap });
    const frames = [
      fr2(idxOf(['Tea']), ['Tea'], 'X', [0, 1], [lv('X', L2s('if-part', 'if-part'), '{Tea}', '', true), lv('σ(X)', L2s('bills with Tea', 'Tea irukura bills'), '5', tl(idxOf(['Tea'])), true)],
        ['Rule Tea → Sugar. First light the bills that have the if-part <b>Tea</b>: 5 bills. Confidence will only look at these.', 'Rule Tea → Sugar. Modhalla if-part <b>Tea</b> irukura bills-a light pannunga: 5 bills. Confidence ivangala mattum paakkum.']),
      fr2(idxOf(['Tea', 'Sugar']), ['Tea', 'Sugar'], 'X ∪ Y', 2, [lv('σ(X)', 'bills with Tea', '5', ''), lv('σ(X ∪ Y)', L2s('bills with Tea and Sugar', 'Tea-um Sugar-um irukura bills'), '4', tl(idxOf(['Tea', 'Sugar'])), true), lv('s(X → Y)', L2s('support of the rule', 'rule support'), '0.4', '4 ÷ 10', true)],
        ['Of those 5, the bills that also have <b>Sugar</b>: T3, T4, T5, T7 (T9 has no sugar). σ(X ∪ Y) = 4, so the rule\'s support is 4/10 = 0.4.', 'Andha 5-la <b>Sugar</b>-um irukura bills: T3, T4, T5, T7 (T9-la sugar illa). σ(X ∪ Y) = 4, so rule support 4/10 = 0.4.']),
      fr2(idxOf(['Tea', 'Sugar']), ['Tea', 'Sugar'], 'X ∪ Y', 3, [lv('σ(X ∪ Y)', 'bills with both', '4', ''), lv('σ(X)', 'bills with Tea', '5', ''), lv('c', L2s('confidence = P(Sugar | Tea)', 'confidence = P(Sugar | Tea)'), '0.8', '4 ÷ 5', true)],
        ['Confidence = 4 of the 5 tea bills = <b>0.8</b>. Notice: we divide by the tea bills, not by all 10.', 'Confidence = 5 tea bills-la 4 = <b>0.8</b>. Gavanam: tea bills-aal divide pannrom, ella 10-aal illa.']),
      fr2(idxOf(['Sugar']), ['Sugar'], 'Y', 4, [lv('c', 'confidence', '0.8', ''), lv('s(Y)', L2s('how common Sugar is in ALL bills', 'ELLA bills-la Sugar evlo common'), '0.5', tl(idxOf(['Sugar'])) + ' → 5 ÷ 10', true)],
        ['Now the baseline: Sugar is in 5 of all 10 bills, s(Sugar) = <b>0.5</b>. A random customer takes sugar half the time.', 'Ippo baseline: ella 10 bills-la 5-la Sugar, s(Sugar) = <b>0.5</b>. Random customer paadhi neram sugar edukkuraar.']),
      fr2(idxOf(['Tea', 'Sugar']), ['Tea', 'Sugar'], 'X ∪ Y', 5, [lv('c', 'confidence', '0.8', '4 ÷ 5'), lv('s(Y)', 'support of Sugar', '0.5', '5 ÷ 10'), lv('lift', L2s('confidence ÷ baseline', 'confidence ÷ baseline'), '1.6', '0.8 ÷ 0.5', true)],
        ['Lift = 0.8 / 0.5 = <b>1.6</b>: tea buyers take sugar 1.6 times as often as an average customer. A real, positive association.', 'Lift = 0.8 / 0.5 = <b>1.6</b>: tea vaangravanga saadharana customer-a vida 1.6 madangu sugar edukkuraanga. Nijamaana positive association.']),
      fr2(idxOf(['Biscuits']), ['Biscuits'], 'X', [6, 7], [lv('X', 'if-part', '{Biscuits}', '', true), lv('σ(X)', L2s('bills with Biscuits', 'Biscuits irukura bills'), '4', tl(idxOf(['Biscuits'])), true)],
        ['Second rule: Biscuits → Milk. Biscuits are in 4 bills: T5, T7, T8, T9.', 'Rendaavadhu rule: Biscuits → Milk. Biscuits 4 bills-la: T5, T7, T8, T9.']),
      fr2(idxOf(['Biscuits', 'Milk']), ['Biscuits', 'Milk'], 'X ∪ Y', 8, [lv('σ(X ∪ Y)', L2s('bills with Biscuits and Milk', 'Biscuits-um Milk-um irukura bills'), '3', tl(idxOf(['Biscuits', 'Milk']))), lv('c', 'confidence', '0.75', '3 ÷ 4', true)],
        ['3 of the 4 biscuit bills have Milk: confidence <b>0.75</b>. Looks like a good rule…', '4 biscuit bills-la 3-la Milk: confidence <b>0.75</b>. Nalla rule maadhiri theriyudhu…']),
      fr2(idxOf(['Milk']), ['Milk'], 'Y', 9, [lv('c', 'confidence', '0.75', ''), lv('s(Y)', L2s('how common Milk is in all bills', 'ella bills-la Milk evlo common'), '0.8', '8 ÷ 10', true), lv('lift', 'confidence ÷ baseline', '0.9375', '0.75 ÷ 0.8', true)],
        ['…but Milk is in <b>8 of 10</b> bills anyway. 0.75 is <b>below</b> 0.8, so lift = 0.9375 &lt; 1: biscuit buyers take milk slightly <b>less</b> often. High confidence, useless rule.', '…aana Milk eppadiyum <b>10-la 8</b> bills-la irukku. 0.75, 0.8-a vida <b>kammi</b>, so lift = 0.9375 &lt; 1: biscuit vaangravanga milk konjam <b>kammi</b>-aa edukkuraanga. Confidence adhigam, rule waste.']),
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3600 });
  },

  /* code trace: support(), confidence and lift on 4 bills */
  codetrace(el){
    const code = PY_TRACE.split('\n').map(esc);
    const TB = [['Tea', 'Sugar'], ['Tea', 'Milk'], ['Tea', 'Sugar', 'Milk'], ['Milk']];
    const ic = { Tea: '🍵', Sugar: '🍚', Milk: '🥛' };
    const pic = (cur, hits, txt, out) => `<div class="stepinfo" style="margin-bottom:4px">${txt || ''}</div><div style="display:flex;flex-wrap:wrap;gap:6px">${TB.map((b, k) => `<div style="min-width:120px;padding:4px 8px;border-radius:8px;border:2px solid ${k === cur ? '#d97706' : hits.includes(k) ? '#0f766e' : '#d0d5dd'};background:${k === cur ? '#fff7e6' : hits.includes(k) ? '#e7f6ef' : '#fff'}"><b>t${k + 1}</b> ${hits.includes(k) ? '✔' : ''}<br>${b.map(i => `${ic[i]} ${i}`).join(', ')}</div>`).join('')}</div>${out ? `<div class="lhead">Output</div><div class="out">${esc(out)}</div>` : ''}`;
    const inS = L2s('inside support(X | Y, T), X = {Tea, Sugar}', 'support(X | Y, T)-kulla, X = {Tea, Sugar}');
    const V = (k, name, v, calc, hot) => lv(k, name, v, calc, hot);
    const Xv = V('X', L2s('the itemset inside support()', 'support()-kulla itemset'), "{'Tea', 'Sugar'}", 'X | Y from the call');
    const cnt = (v, calc, hot) => V('count', L2s('bills containing X so far', 'ippo varaikkum X irukura bills'), String(v), calc, hot);
    const tt = (k, hot) => V('t', L2s('the bill handled now', 'ippo handle aagura bill'), `{${TB[k].map(i => `'${i}'`).join(', ')}}`, `T[${k}]`, hot);
    const frames = [
      { on: [0, 1], pic: pic(-1, [], L2s('4 bills, each one a set', '4 bills, ovvonnum oru set')), vars: [V('T', L2s('list of 4 bills (sets)', '4 bills list (sets)'), '4 sets', L2s('written in the code', 'code-la ezhudhirukku'), true)], cap: ['The shop has 4 bills, stored as a list of <b>sets</b>.', 'Kadai-la 4 bills, <b>sets</b> list-aa store aagirukku.'] },
      { on: 10, pic: pic(-1, []), vars: [V('X', L2s('if-part', 'if-part'), "{'Tea'}", '', true), V('Y', L2s('then-part', 'then-part'), "{'Sugar'}", '', true)], cap: ['The rule is Tea → Sugar: X = {Tea}, Y = {Sugar}. (<code>def support</code> was only defined; it runs when called.)', 'Rule Tea → Sugar: X = {Tea}, Y = {Sugar}. (<code>def support</code> define mattum aachu; call pannumbodhu dhaan run aagum.)'] },
      { on: 11, pic: pic(-1, [], inS), vars: [V('X | Y', L2s('union: all items of the rule', 'union: rule-oda ella items'), "{'Tea', 'Sugar'}", "{'Tea'} | {'Sugar'}", true)], cap: ['First call: <code>support(X | Y, T)</code>. Inside the function, X is the union {Tea, Sugar}.', 'First call: <code>support(X | Y, T)</code>. Function-kulla X = union {Tea, Sugar}.'] },
      { on: 4, pic: pic(-1, [], inS), vars: [Xv, cnt(0, L2s('start', 'start'), true)], cap: ['<code>count = 0</code>: no bill counted yet.', '<code>count = 0</code>: innum endha bill-um count aagala.'] },
    ];
    let c = 0; const hits = [];
    TB.forEach((b, k) => {
      const ok = ['Tea', 'Sugar'].every(i => b.includes(i));
      frames.push({ on: 5, pic: pic(k, hits.slice(), inS), vars: [Xv, tt(k, true), cnt(c, '')], cap: [`The loop takes bill t${k + 1} = {${b.join(', ')}}.`, `Loop bill t${k + 1} = {${b.join(', ')}}-a edukkudhu.`] });
      frames.push({ on: 6, pic: pic(k, hits.slice(), inS), vars: [Xv, tt(k), V('X <= t', L2s('is every item of X in t?', 'X-oda ella items-um t-la irukka?'), ok ? 'True' : 'False', ok ? L2s('Tea and Sugar both present', 'Tea, Sugar rendum irukku') : L2s('Sugar is missing', 'Sugar illa'), true), cnt(c, '')], cap: ok ? ['<code>X &lt;= t</code> is <b>True</b>: both Tea and Sugar are in this bill.', '<code>X &lt;= t</code> <b>True</b>: indha bill-la Tea, Sugar rendum irukku.'] : ['<code>X &lt;= t</code> is <b>False</b>: Sugar is not in this bill, so line 8 is skipped.', '<code>X &lt;= t</code> <b>False</b>: indha bill-la Sugar illa, so line 8 skip.'] });
      if (ok){ c++; hits.push(k); frames.push({ on: 7, pic: pic(k, hits.slice(), inS), vars: [Xv, tt(k), cnt(c, `${c - 1} + 1`, true)], cap: [`<code>count = count + 1</code> → <b>${c}</b>.`, `<code>count = count + 1</code> → <b>${c}</b>.`] }); }
    });
    frames.push(
      { on: 8, pic: pic(-1, hits, inS), vars: [cnt(2, 't1, t3'), V('len(T)', L2s('number of bills', 'bills ennikkai'), '4', ''), V('return', L2s('value given back', 'thirumba kudukkura value'), '0.5', '2 / 4', true)], cap: ['The loop is over. <code>return count / len(T)</code> = 2 / 4 = <b>0.5</b>.', 'Loop mudinjudhu. <code>return count / len(T)</code> = 2 / 4 = <b>0.5</b>.'] },
      { on: 11, pic: pic(-1, hits), vars: [V('s_xy', L2s('support of the rule, s(X ∪ Y)', 'rule support, s(X ∪ Y)'), '0.5', 'support({Tea, Sugar})', true)], cap: ['Back in the main program: <code>s_xy = 0.5</code>.', 'Main program-ku thirumba: <code>s_xy = 0.5</code>.'] },
      { on: 12, pic: pic(-1, [0, 1, 2], L2s('support({Tea}, T): Tea is in t1, t2, t3', 'support({Tea}, T): Tea t1, t2, t3-la')), vars: [V('s_xy', 's(X ∪ Y)', '0.5', ''), V('s_x', L2s('support of the if-part', 'if-part support'), '0.75', '3 / 4', true)], cap: ['The same function, now with X = {Tea}: 3 of 4 bills contain Tea, so <code>s_x = 0.75</code>.', 'Adhe function, ippo X = {Tea}: 4-la 3 bills-la Tea, so <code>s_x = 0.75</code>.'] },
      { on: 13, pic: pic(-1, [0, 2], L2s('of the 3 Tea bills, 2 have Sugar', '3 Tea bills-la 2-la Sugar')), vars: [V('s_xy', '', '0.5', ''), V('s_x', '', '0.75', ''), V('conf', L2s('confidence = P(Sugar | Tea)', 'confidence = P(Sugar | Tea)'), '0.6667', '0.5 / 0.75', true)], cap: ['<code>conf = s_xy / s_x</code> = 0.5 / 0.75 = <b>0.667</b>: 2 of the 3 tea bills have sugar.', '<code>conf = s_xy / s_x</code> = 0.5 / 0.75 = <b>0.667</b>: 3 tea bills-la 2-la sugar.'] },
      { on: 14, pic: pic(-1, [0, 2], L2s('support({Sugar}, T): Sugar is in t1, t3', 'support({Sugar}, T): Sugar t1, t3-la')), vars: [V('conf', 'confidence', '0.6667', ''), V('support(Y, T)', L2s('support of Sugar', 'Sugar support'), '0.5', '2 / 4'), V('lift', L2s('confidence ÷ s(Y)', 'confidence ÷ s(Y)'), '1.3333', '0.6667 / 0.5', true)], cap: ['<code>lift = conf / support(Y, T)</code> = 0.667 / 0.5 = <b>1.333</b>: positive association.', '<code>lift = conf / support(Y, T)</code> = 0.667 / 0.5 = <b>1.333</b>: positive association.'] },
      { on: 15, pic: pic(-1, [0, 2], L2s('finished', 'mudinjiduchu'), '0.5 0.75 0.667 1.333'), vars: [V('s_xy', '', '0.5', ''), V('s_x', '', '0.75', ''), V('conf', '', '0.667', 'rounded'), V('lift', '', '1.333', 'rounded', true)], cap: ['Printed: <b>0.5 0.75 0.667 1.333</b>, the same as the hand working.', 'Print aanadhu: <b>0.5 0.75 0.667 1.333</b>, kaila panna working-oda same.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines: code }, f)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Support count and support', R`\sigma(X) = |\{t \in T : X \subseteq t\}|,\qquad s(X) = \frac{\sigma(X)}{N}`, 'Number and fraction of transactions that contain every item of X.'],
  ['Support of a rule', R`s(X \to Y) = s(X \cup Y),\qquad X \cap Y = \varnothing`, 'All items of the rule together; the same for X → Y and Y → X.'],
  ['Confidence', R`c(X \to Y) = \frac{s(X \cup Y)}{s(X)} = \frac{\sigma(X \cup Y)}{\sigma(X)} = P(Y \mid X)`, 'Of the transactions with X, the fraction that also have Y. Not symmetric.'],
  ['Lift', R`\text{lift}(X \to Y) = \frac{c(X \to Y)}{s(Y)} = \frac{s(X \cup Y)}{s(X)\,s(Y)}`, '> 1 positive, = 1 independent, < 1 negative association. Symmetric.'],
  ['Leverage and conviction', R`\text{lev} = s(X \cup Y) - s(X)s(Y),\qquad \text{conv} = \frac{1 - s(Y)}{1 - c}`, 'Leverage 0 and conviction 1 under independence; conviction = ∞ when c = 1.'],
  ['Frequent and strong', R`s(X \cup Y) \ge \text{minsup},\qquad c(X \to Y) \ge \text{minconf}`, 'Step 1 finds frequent itemsets; step 2 keeps confident rules.'],
  ['Size of the search', R`\#\text{itemsets} = 2^d - 1,\qquad \#\text{rules} = 3^d - 2^{d+1} + 1`, 'd = 6 items: 63 itemsets and 602 rules.'],
  ['Downward closure', R`X \subseteq Z \;\Rightarrow\; s(Z) \le s(X)`, 'Every subset of a frequent itemset is frequent (used by Apriori, Topic 24).'],
];
const PH_TG = {
  'Number and fraction of transactions that contain every item of X.': `X-oda ella items-um irukura transactions ennikkai-um fraction-um.`,
  'All items of the rule together; the same for X → Y and Y → X.': `Rule-oda ella items-um serndhu; X → Y-kkum Y → X-kkum ore value.`,
  'Of the transactions with X, the fraction that also have Y. Not symmetric.': `X irukura transactions-la Y-um irukura fraction. Symmetric illa.`,
  '> 1 positive, = 1 independent, < 1 negative association. Symmetric.': `> 1 positive, = 1 independent, < 1 negative association. Symmetric.`,
  'Leverage 0 and conviction 1 under independence; conviction = ∞ when c = 1.': `Independence-la leverage 0, conviction 1; c = 1-na conviction = ∞.`,
  'Step 1 finds frequent itemsets; step 2 keeps confident rules.': `Step 1 frequent itemsets kandupidikkum; step 2 confident rules-a vechukkum.`,
  'd = 6 items: 63 itemsets and 602 rules.': `d = 6 items: 63 itemsets, 602 rules.`,
  'Every subset of a frequent itemset is frequent (used by Apriori, Topic 24).': `Frequent itemset-oda ovvoru subset-um frequent (Apriori, Topic 24 use pannum).`,
};

LESSONS.push({
 num: 23, co: 'CO2', k: 'K2', title: 'Association rules: support, confidence, lift',
 sub: 'Find patterns like "tea → sugar" in shop bills, measure them with support, confidence and lift by hand and in Python, and spot rules that only look strong',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
