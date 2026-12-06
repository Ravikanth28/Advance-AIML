/* Topic 18 · One Rule (OneR) (Unit II · Rule-based learning · CO2) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)
const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ── data: Play Tennis (Mitchell Table 3.2 = the "weather" data of Witten & Frank), 14 days ── */
const NAMES = ['Outlook', 'Temp', 'Humidity', 'Wind'];
const NAMES5 = NAMES.concat(['Day']);
const VALS = [['Sunny', 'Overcast', 'Rain'], ['Hot', 'Mild', 'Cool'], ['High', 'Normal'], ['Weak', 'Strong']];
const RAW = [['Sunny','Hot','High','Weak','No'],['Sunny','Hot','High','Strong','No'],['Overcast','Hot','High','Weak','Yes'],['Rain','Mild','High','Weak','Yes'],
  ['Rain','Cool','Normal','Weak','Yes'],['Rain','Cool','Normal','Strong','No'],['Overcast','Cool','Normal','Strong','Yes'],['Sunny','Mild','High','Weak','No'],
  ['Sunny','Cool','Normal','Weak','Yes'],['Rain','Mild','Normal','Weak','Yes'],['Sunny','Mild','Normal','Strong','Yes'],['Overcast','Mild','High','Strong','Yes'],
  ['Overcast','Hot','Normal','Weak','Yes'],['Rain','Mild','High','Strong','No']];
const ROWS = RAW.map((r, i) => ({ d: 'D' + (i + 1), a: r.slice(0, 4).concat(['D' + (i + 1)]), y: r[4] }));
/* five new days that were not used for training (same as Topic 10) */
const TESTRAW = [['Sunny','Mild','High','Strong','No'],['Rain','Hot','Normal','Weak','Yes'],['Overcast','Cool','High','Strong','Yes'],['Sunny','Cool','Normal','Strong','No'],['Rain','Mild','Normal','Strong','No']];
const TEST = TESTRAW.map((r, i) => ({ d: 'T' + (i + 1), a: r.slice(0, 4).concat(['T' + (i + 1)]), y: r[4] }));
/* the numeric weather data (Witten & Frank): the same 14 days, temperature and humidity as numbers */
const TEMP = [85, 80, 83, 70, 68, 65, 64, 72, 69, 75, 75, 72, 81, 71];
const HUM = [85, 90, 86, 96, 80, 70, 65, 95, 70, 80, 70, 90, 75, 91];
const PLAY = RAW.map(r => r[4]);
/* the shop of the story: 12 customers */
const SHOP = [['Alone','Morning','Yes','Yes'],['Family','Evening','Yes','Yes'],['Alone','Evening','No','No'],['Family','Morning','Yes','Yes'],
  ['Alone','Morning','No','No'],['Family','Evening','No','Yes'],['Alone','Evening','Yes','Yes'],['Family','Morning','No','No'],
  ['Alone','Evening','No','No'],['Family','Evening','Yes','Yes'],['Alone','Morning','Yes','No'],['Family','Morning','No','No']];
const SHOPN = ['Came', 'Time', 'Asked', 'Buys'];

/* ── maths helpers (JS copies of the Python functions) ── */
const sum = a => a.reduce((x, y) => x + y, 0);
const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3);
const fr = (a, b) => `\\tfrac{${a}}{${b}}`;
const cntL = (labs, c) => labs.filter(x => x === c).length;
/* majority = max(sorted(set(labels)), key=labels.count): on a tie the alphabetically first label wins ("No" before "Yes") */
const majL = labs => [...new Set(labs)].sort().reduce((b, c) => cntL(labs, c) > cntL(labs, b) ? c : b);
/* the OneR table of one attribute: for each value, counts [Yes, No], majority m, errors e */
const ruleOf = (rows, a, vals) => {
  vals = vals || (a < 4 ? VALS[a] : [...new Set(rows.map(r => r.a[a]))]);
  const parts = vals.map(v => { const labs = rows.filter(r => r.a[a] === v).map(r => r.y); if (!labs.length) return null;
    const m = majL(labs); return { v, c: [cntL(labs, 'Yes'), cntL(labs, 'No')], n: labs.length, m, e: labs.length - cntL(labs, m), tie: cntL(labs, 'Yes') === cntL(labs, 'No') }; }).filter(Boolean);
  return { a, parts, E: sum(parts.map(p => p.e)), rule: Object.fromEntries(parts.map(p => [p.v, p.m])) };
};
const TAB = [0, 1, 2, 3].map(a => ruleOf(ROWS, a));
const DAYTAB = ruleOf(ROWS, 4);
const BASE_E = ROWS.length - Math.max(cntL(PLAY, 'Yes'), cntL(PLAY, 'No'));   // ZeroR errors = 5
const predRule = (t, row, def) => t.rule[row.a[t.a]] !== undefined ? t.rule[row.a[t.a]] : def;
const testOK = (t, def = 'Yes') => TEST.filter(r => predRule(t, r, def) === r.y).length;
/* numeric attributes: Holte's buckets. Sort (value, label); close a bucket when its majority has >= B examples,
   the next example has another class and another value. Then merge neighbours with the same majority. */
const bucketsJS = (vals, labs, B) => {
  const p = vals.map((v, i) => [v, labs[i]]).sort((x, y) => x[0] - y[0] || (x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0));
  const raw = []; let cur = [];
  p.forEach(([v, y], i) => {
    cur.push([v, y]); const ls = cur.map(q => q[1]), m = majL(ls), nx = p[i + 1];
    if (nx && cntL(ls, m) >= B && nx[1] !== m && nx[0] !== v){ raw.push(cur); cur = []; }
  });
  if (cur.length) raw.push(cur);
  const mg = [];
  raw.forEach(b => { if (mg.length && majL(mg[mg.length - 1].map(q => q[1])) === majL(b.map(q => q[1]))) mg[mg.length - 1] = mg[mg.length - 1].concat(b); else mg.push(b.slice()); });
  const info = bs => bs.map(b => { const ls = b.map(q => q[1]), m = majL(ls); return { lo: b[0][0], hi: b[b.length - 1][0], pts: b, c: [cntL(ls, 'Yes'), cntL(ls, 'No')], m, e: ls.length - cntL(ls, m) }; });
  const M = info(mg), cuts = M.slice(1).map((b, i) => (M[i].hi + b.lo) / 2);
  return { sorted: p, raw: info(raw), merged: M, cuts, E: sum(M.map(b => b.e)) };
};

/* ── HTML helpers ── */
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const yn = (y, n, crossY, crossN) => '<div class="balls">' + Array.from({ length: y }, () => `<span class="ball y"${crossY ? ' style="outline:3px solid #c9403a;opacity:.55"' : ''}>Y</span>`).join('') + Array.from({ length: n }, () => `<span class="ball n"${crossN ? ' style="outline:3px solid #c9403a;opacity:.55"' : ''}>N</span>`).join('') + '</div>';
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const cc = c => `[${c[0]} Yes, ${c[1]} No]`;
const colY = y => `<b style="color:${y === 'Yes' ? 'var(--acc)' : 'var(--red)'}">${y}</b>`;
const TABLE = `<table class="t"><tr><th>Day</th><th>Outlook</th><th>Temp</th><th>Humidity</th><th>Wind</th><th>Play?</th></tr>${ROWS.map(r => `<tr><td>${r.d}</td>${r.a.slice(0, 4).map(x => `<td>${x}</td>`).join('')}<td>${colY(r.y)}</td></tr>`).join('')}</table>`;
const SHOP_TABLE = `<table class="t mini"><tr><th>#</th><th>Came</th><th>Time</th><th>Asked price?</th><th>Buys?</th></tr>${SHOP.map((r, i) => `<tr><td>C${i + 1}</td>${r.slice(0, 3).map(x => `<td>${x}</td>`).join('')}<td>${colY(r[3])}</td></tr>`).join('')}</table>`;
/* the error table of OneR (rows: attributes) */
const errTable = (tabs, hi, best) => `<table class="t"><tr><th>${L2s('Attribute', 'Attribute')}</th><th>${L2s('Rule (value → majority)', 'Rule (value → majority)')}</th><th>${L2s('Errors per value', 'Ovvoru value errors')}</th><th>${L2s('Total errors', 'Mottha errors')}</th></tr>${tabs.map((t, i) => `<tr${i === hi ? ' style="background:#fff7e6"' : ''}${NAMES5[t.a] === best ? ' style="background:#e6f6f2;font-weight:700"' : ''}><td><b>${NAMES5[t.a]}</b></td><td>${t.parts.map(p => `${p.v} → ${p.m}${p.tie ? '*' : ''}`).join('<br>')}</td><td>${t.parts.map(p => `${p.e}/${p.n}`).join('<br>')}</td><td><b>${t.E}/14</b></td></tr>`).join('')}</table>`;
const chipStrip = (pts, cuts, rawCuts) => { /* sorted values as coloured chips; | = bucket edge */
  let h = '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:3px;font-family:var(--mono);font-size:.85em">';
  pts.forEach((q, i) => {
    h += `<span style="display:inline-block;padding:3px 6px;border-radius:6px;background:${q[1] === 'Yes' ? '#d1fae5' : '#fde2e1'};border:1px solid ${q[1] === 'Yes' ? '#0f766e' : '#c9403a'}">${q[0]}<sub>${q[1] === 'Yes' ? 'Y' : 'N'}</sub></span>`;
    const nx = pts[i + 1];
    if (nx){ const mid = (q[0] + nx[0]) / 2; if (cuts.some(c => Math.abs(c - mid) < 1e-9 && q[0] !== nx[0])) h += '<span style="border-left:3px solid #d97706;height:28px;margin:0 3px"></span>'; else if (rawCuts && rawCuts.some(c => Math.abs(c - mid) < 1e-9 && q[0] !== nx[0])) h += '<span style="border-left:2px dashed #98a2b3;height:28px;margin:0 3px"></span>'; }
  });
  return h + '</div>';
};

/* ── Python shown in the lesson ── */
const PY_DATA = `cols = ["Outlook", "Temp", "Humidity", "Wind", "Play"]
data = [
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
rows = [dict(zip(cols, d)) for d in data]`;
const PY_SHOP = `shop_cols = ["Came", "Time", "Asked", "Buys"]
shop_data = [
    ["Alone", "Morning", "Yes", "Yes"], ["Family", "Evening", "Yes", "Yes"],
    ["Alone", "Evening", "No", "No"], ["Family", "Morning", "Yes", "Yes"],
    ["Alone", "Morning", "No", "No"], ["Family", "Evening", "No", "Yes"],
    ["Alone", "Evening", "Yes", "Yes"], ["Family", "Morning", "No", "No"],
    ["Alone", "Evening", "No", "No"], ["Family", "Evening", "Yes", "Yes"],
    ["Alone", "Morning", "Yes", "No"], ["Family", "Morning", "No", "No"],
]
shop = [dict(zip(shop_cols, d)) for d in shop_data]`;
const PY_ONER = `def majority(labels):
    return max(sorted(set(labels)), key=labels.count)

def one_r(rows, attrs, target):
    best = None
    for a in attrs:
        rule = {}
        errors = 0
        for v in sorted(set(r[a] for r in rows)):
            labels = [r[target] for r in rows if r[a] == v]
            m = majority(labels)
            rule[v] = m
            errors = errors + len(labels) - labels.count(m)
        print(a, rule, "errors:", errors)
        if best is None or errors < best[2]:
            best = (a, rule, errors)
    return best`;
const PY_ONER_QUIET = PY_ONER.replace('        print(a, rule, "errors:", errors)\n', '');
const PY_BUCKETS = `def make_buckets(values, labels, B):
    pairs = sorted(zip(values, labels))
    buckets, cur = [], []
    for i, (v, y) in enumerate(pairs):
        cur.append((v, y))
        labs = [c for _, c in cur]
        m = majority(labs)
        nxt = pairs[i + 1] if i + 1 < len(pairs) else None
        if nxt and labs.count(m) >= B and nxt[1] != m and nxt[0] != v:
            buckets.append(cur)
            cur = []
    if cur:
        buckets.append(cur)
    return buckets

def merge(buckets):
    out = []
    for b in buckets:
        if out and majority([c for _, c in out[-1]]) == majority([c for _, c in b]):
            out[-1] = out[-1] + b
        else:
            out.append(b)
    return out`;

/* ── the story slide ── */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? The shopkeeper\'s one clue', b: `
    <p class="big">Murugan runs a saree shop in Madurai. When a customer walks in, he wants to guess quickly: <b>will this person buy?</b> If yes, he calls his best salesman. He has no time for a long checklist, so he looks for <b>one clue</b> that is usually right.</p>
    <div class="story2"><div>${SHOP_TABLE}</div><div>
      <p>For 12 customers he wrote three clues and the result. He tries <b>one clue at a time</b> and counts how often the clue would have fooled him:</p>
      <table class="t mini"><tr><th>Clue</th><th>Rule from the clue</th><th>Wrong guesses</th></tr>
        <tr><td>Came alone / with family</td><td>Alone → No, Family → Yes</td><td>4 of 12</td></tr>
        <tr><td>Morning / evening</td><td>Evening → Yes, Morning → No</td><td>4 of 12</td></tr>
        <tr style="background:#e6f6f2"><td><b>Asked the price?</b></td><td><b>Yes → buys, No → does not</b></td><td><b>2 of 12</b></td></tr></table>
      <p>"Asked the price?" fools him only twice, so that is the clue he keeps: right 10 times out of 12.</p></div></div>
    <div class="remember"><b>This is the OneR (One Rule) method.</b> For every attribute, make a rule "value → most common answer", count the mistakes, and keep the attribute with the <b>fewest mistakes</b>. One attribute, one rule, and it is often surprisingly good.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real life:</b></p>
    <div class="uses"><div>🏥 <b>Triage nurse</b>: one quick check (oxygen level) decides who goes first</div><div>🏦 <b>Bank</b>: "missed a payment before?" as a first filter for loans</div><div>📧 <b>Spam</b>: "is the sender in my contacts?"</div><div>📊 <b>Data scientist</b>: run OneR first, so every fancy model has a <b>baseline</b> to beat</div></div>`,
  tb: `
    <p class="big">Murugan Madurai-la oru saree kadai vechirukkaaru. Oru customer ulla vandha udane avar seekiram guess panna virumbuvaaru: <b>indha aal vaanguvaangala?</b> Aamaa-na, best salesman-a koopiduvaaru. Periya checklist-ku neram illa, so <b>oru clue</b> mattum paakkuraaru, adhu perumbaalum correct-aa irukkanum.</p>
    <div class="story2"><div>${SHOP_TABLE}</div><div>
      <p>12 customers-ku moonu clues-um result-um ezhudhi vechirukkaaru. <b>Oru oru clue-aa</b> try panni, andha clue evlo thadava ematthirukkum nu ennuraaru:</p>
      <table class="t mini"><tr><th>Clue</th><th>Clue-la irundhu rule</th><th>Thappu guess</th></tr>
        <tr><td>Thaniyaa / family-oda vandhaanga</td><td>Alone → No, Family → Yes</td><td>12-la 4</td></tr>
        <tr><td>Kaalai / saayangaalam</td><td>Evening → Yes, Morning → No</td><td>12-la 4</td></tr>
        <tr style="background:#e6f6f2"><td><b>Vilai kettaangala?</b></td><td><b>Yes → vaanguvaanga, No → vaanga maattaanga</b></td><td><b>12-la 2</b></td></tr></table>
      <p>"Vilai kettaangala?" rendu thadava mattum dhaan ematthum, so adha dhaan vechukkuraaru: 12-la 10 thadava correct.</p></div></div>
    <div class="remember"><b>Idhu dhaan OneR (One Rule) method.</b> Ovvoru attribute-kkum "value → adhigama vara answer" nu oru rule pottu, mistakes-a ennunga, <b>kammi mistakes</b> irukura attribute-a vechukkonga. Oru attribute, oru rule, aana adhu romba nalla work aagum.</div>
    <p style="margin:12px 0 4px"><b>Real life-la idhe idea:</b></p>
    <div class="uses"><div>🏥 <b>Triage nurse</b>: oru quick check (oxygen level) yaaru modhalla pogalaam nu decide pannum</div><div>🏦 <b>Bank</b>: "munnaadi payment miss pannirukkaangala?" loan-ku first filter</div><div>📧 <b>Spam</b>: "sender en contacts-la irukkaangala?"</div><div>📊 <b>Data scientist</b>: modhalla OneR run pannuvaanga, appo ovvoru fancy model-um beat panna oru <b>baseline</b> irukkum</div></div>`,
  help: { say: 'For each clue, Murugan makes the best rule that clue allows (each value predicts its most common result), counts the wrong guesses, and keeps the clue with the fewest.',
    steps: [['Clue "Came": Alone customers bought 2, did not buy 4 → predict No (2 wrong). Family: 4 bought, 2 did not → predict Yes (2 wrong).', R`E(\text{Came}) = 2 + 2 = 4`], ['Clue "Time": Evening 4 bought, 2 not → Yes (2 wrong). Morning 2 bought, 4 not → No (2 wrong).', R`E(\text{Time}) = 2 + 2 = 4`], ['Clue "Asked price": Yes 5 bought, 1 not → Yes (1 wrong). No: 1 bought, 5 not → No (1 wrong).', R`E(\text{Asked}) = 1 + 1 = 2`], ['Keep the clue with the fewest errors.', R`\min(4, 4, 2) = 2 \Rightarrow \text{Asked}`], ['Accuracy of the chosen rule on these 12 customers.', R`\tfrac{12 - 2}{12} = \tfrac{10}{12} = 0.833`]],
    answer: 'Rule: IF asked the price THEN buys ELSE does not buy. 2 errors out of 12, accuracy 0.833.',
    tg: { say: 'Ovvoru clue-kkum, Murugan andha clue tharra best rule-a podraaru (ovvoru value-um adhoda adhigama vara result-a sollum), thappu guess-a ennuraaru, kammi thappu irukura clue-a vechukkuraaru.',
      steps: ['"Came" clue: thaniyaa vandhavanga 2 vaanginaanga, 4 vaangala → No (2 thappu). Family: 4 vaanginaanga, 2 illa → Yes (2 thappu).', '"Time" clue: Evening 4 vaanginaanga, 2 illa → Yes (2 thappu). Morning 2 vaanginaanga, 4 illa → No (2 thappu).', '"Asked price" clue: Yes-la 5 vaanginaanga, 1 illa → Yes (1 thappu). No-la 1 vaanginaanga, 5 illa → No (1 thappu).', 'Kammi errors irukura clue-a vechukkonga.', 'Choose panna rule-oda accuracy indha 12 per-la.'],
      answer: 'Rule: vilai kettaa vaanguvaanga, illaatti vaanga maattaanga. 12-la 2 errors, accuracy 0.833.' } },
  check: { q: 'Murugan\'s "Came" clue makes 4 mistakes and "Asked price" makes 2. Which clue does OneR keep?', opts: [['Came (it has more values to look at)', 'Came (adhula paakka adhiga values)'], ['Asked price (fewest mistakes)', 'Asked price (kammi mistakes)'], ['Both, joined with AND', 'Rendum, AND pottu']], ans: 1,
    why: 'OneR keeps exactly one attribute: the one whose rule makes the fewest mistakes on the training data. 2 < 4, so "Asked price".', hint: 'One rule, chosen by the smallest error count.',
    tg: { q: 'Murugan-oda "Came" clue 4 mistakes, "Asked price" 2 mistakes pannudhu. OneR endha clue-a vechukkum?', why: 'OneR sariyaa oru attribute-a mattum vechukkum: training data-la kammi mistakes panra rule irukura attribute. 2 < 4, so "Asked price".', hint: 'Oru rule, chinna error count-aal choose aagum.' } } };

/* ── maths ↔ code bridge ── */
const BRIDGE_ROWS = [
  ['#2e44b8', R`S_{A=v}`, 'labels = [r[target] for r in rows if r[a] == v]', 'the class labels of the examples with value v', 'value v irukura examples-oda class labels'],
  ['#0f766e', R`\hat c(v) = \arg\max_c\ n_{v,c}`, 'm = majority(labels)', 'the most common class among them (the prediction for v)', 'avangalla adhigama vara class (v-ku prediction)'],
  ['#d97706', R`\text{rule}_A : v \mapsto \hat c(v)`, 'rule[v] = m', 'one line of the rule: IF A = v THEN class m', 'rule-oda oru line: A = v-na class m'],
  ['#c9403a', R`e(v) = n_v - n_{v,\hat c}`, 'len(labels) - labels.count(m)', 'mistakes for this value: the examples that are not m', 'indha value-oda mistakes: m illaadha examples'],
  ['#6d4bc2', R`E(A) = \sum_v e(v)`, 'errors = errors + len(labels) - labels.count(m)', 'total mistakes of the attribute', 'attribute-oda mottha mistakes'],
  ['#0f766e', R`A^{*} = \arg\min_A E(A)`, 'if best is None or errors < best[2]:', 'keep the attribute with the fewest errors (strict <: the first one wins a tie)', 'kammi errors attribute-a vechukko (strict <: tie-na first-aa vandhadhu jeyikkum)'],
  ['#2e44b8', R`\text{acc} = 1 - \tfrac{E(A^{*})}{N}`, '1 - best[2] / len(rows)', 'training accuracy of the chosen rule', 'choose panna rule-oda training accuracy'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escH(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of OneR is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the maths with the Python line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, maths-oda ovvoru piece-ayum adha pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Two loops and one comparison.</b> The outer loop runs over attributes, the inner loop over the values of one attribute. Inside: filter, majority, count the mistakes. After the inner loop: compare with the best so far.', '<b>Rendu loops, oru comparison.</b> Veliya loop attributes mela, ulla loop oru attribute-oda values mela. Ulla: filter, majority, mistakes ennu. Ulla loop mudinja appuram: ippo varaikkum best-oda compare.')}</div>`,
  help: { say: 'The Python function is the formula written line by line: filter the examples of a value, take the majority, add up the mistakes, keep the smallest total.',
    formula: [[R`A^{*} = \arg\min_{A} \sum_{v \in \text{Values}(A)} \Big( n_v - \max_c n_{v,c} \Big)`, L2s('the whole of OneR in one line', 'mottha OneR oru line-la')]],
    steps: [['Inner part: the errors of one value.', R`e(v) = n_v - \max_c n_{v,c}`], ['Middle: add over the values of A.', R`E(A) = \sum_v e(v)`], ['Outer: choose the smallest total.', R`A^{*} = \arg\min_A E(A)`], ['On Play Tennis.', R`E = (4, 5, 4, 5) \Rightarrow A^{*} = \text{Outlook}`]],
    answer: 'filter → majority → count mistakes → add → keep the minimum.',
    tg: { say: 'Python function = formula-va line by line ezhudhunadhu: oru value-oda examples-a filter pannu, majority edu, mistakes-a add pannu, chinna total-a vechukko.',
      steps: ['Ulla part: oru value-oda errors.', 'Naduvula: A-oda values mela add.', 'Veliya: chinna total-a choose.', 'Play Tennis-la.'],
      answer: 'filter → majority → mistakes ennu → add → minimum-a vechukko.' } },
  check: { q: 'Which Python line decides what happens when two attributes have the same number of errors?', opts: ['<code>m = majority(labels)</code>', '<code>if best is None or errors &lt; best[2]:</code>', '<code>rule[v] = m</code>'], ans: 1,
    why: 'The comparison errors < best[2] is strict: an attribute with the same error count as the best so far does not replace it, so the first attribute in the list wins the tie.', hint: 'Which line compares one attribute with another?',
    tg: { q: 'Rendu attributes-ku same errors irundhaa enna aagum nu endha Python line decide pannudhu?', why: 'errors < best[2] strict comparison: best-ku same error count irukura attribute adha replace pannaadhu, so list-la first-aa vandha attribute tie-la jeyikkum.', hint: 'Oru attribute-a innonnoda compare panra line edhu?' } } };

/* ---------- the slides ---------- */
const OUT_T = TAB[0], TEMP_T = TAB[1], HUM_T = TAB[2], WIND_T = TAB[3];
const testTable = (t, def) => `<table class="t mini"><tr><th>Day</th>${NAMES.map(n => `<th>${n}</th>`).join('')}<th>${L2s('true', 'unmai')}</th><th>${L2s('rule says', 'rule solradhu')}</th><th></th></tr>${TEST.map(r => { const p = predRule(t, r, def); return `<tr><td>${r.d}</td>${r.a.slice(0, 4).map((x, i) => `<td${i === t.a ? ' style="font-weight:700;color:#b45309"' : ''}>${x}</td>`).join('')}<td>${colY(r.y)}</td><td>${colY(p)}</td><td>${p === r.y ? '✅' : '❌'}</td></tr>`; }).join('')}</table>`;
const MISS = ruleOf(ROWS.map((r, i) => i < 2 ? Object.assign({}, r, { a: ['?'].concat(r.a.slice(1)) }) : r), 0, ['?', 'Sunny', 'Overcast', 'Rain']);

const SLIDES = [
  STORY_SLIDE,

  { k: 'The problem', t: 'One attribute, one rule: is that enough?', b: `
    <p class="big">Topic 17 introduced <b>rules</b> ("IF Outlook = Overcast THEN Play = Yes") and measured each rule by its <b>coverage</b> and <b>accuracy</b>. Now we ask the simplest possible question: what if the whole classifier is a set of rules on <b>just one attribute</b>?</p>
    <div style="max-height:220px;overflow:auto">${TABLE}</div>
    <p style="margin:12px 0 4px"><b>Words we use in this topic</b> (each one is explained again, with a picture, before we use it):</p>
    <div class="glossary">
      <div><b>OneR (1R)</b>"One Rule" (Robert Holte, 1993): build one rule set per attribute, keep the attribute whose rules make the fewest errors.</div>
      <div><b>Majority class</b>The class that appears most often in a group of examples.</div>
      <div><b>Error count</b>How many training examples the rule gets wrong.</div>
      <div><b>Error rate</b>Error count ÷ number of examples. Accuracy = 1 − error rate.</div>
      <div><b>Tie</b>Two classes (or two attributes) with exactly the same count; we need a fixed rule to break it.</div>
      <div><b>Baseline</b>A very simple method whose score every better method must beat. ZeroR (always the majority class) is the simplest.</div>
      <div><b>Bucket</b>A range of a numeric attribute (for example 64–75 °F) treated like one value.</div>
      <div><b>Decision stump</b>A decision tree with only one question (depth 1).</div>
    </div>
    <div class="remember"><b>Our goal:</b> do OneR by hand on Play Tennis (the full error table), handle ties, numeric attributes and missing values, see why it can be fooled by an ID column, compare it with a decision stump, and write it in Python.</div>`,
    tb: `
    <p class="big">Topic 17 <b>rules</b> ("Outlook = Overcast-na Play = Yes") kaattuchu, ovvoru rule-ayum adhoda <b>coverage</b>, <b>accuracy</b> vechu measure pannuchu. Ippo romba simple-aana question kekkurom: mottha classifier-um <b>oru attribute</b> mela mattum irukura rules-aa irundhaa?</p>
    <div style="max-height:220px;overflow:auto">${TABLE}</div>
    <p style="margin:12px 0 4px"><b>Indha topic-la use panra words</b> (ovvonnaiyum use panradhukku munnaadi picture-oda thirumba explain pannuvom):</p>
    <div class="glossary">
      <div><b>OneR (1R)</b>"One Rule" (Robert Holte, 1993): ovvoru attribute-kkum oru rule set kattu, kammi errors panra rules irukura attribute-a vechukko.</div>
      <div><b>Majority class</b>Oru group examples-la adhigama vara class.</div>
      <div><b>Error count</b>Rule evlo training examples-a thappaa solludhu.</div>
      <div><b>Error rate</b>Error count ÷ examples ennikkai. Accuracy = 1 − error rate.</div>
      <div><b>Tie</b>Rendu classes (illa rendu attributes)-ku sariyaa same count; adha break panna oru fixed rule venum.</div>
      <div><b>Baseline</b>Romba simple method; idha vida nalla method ellam idhoda score-a beat pannanum. ZeroR (eppovum majority class) dhaan romba simple.</div>
      <div><b>Bucket</b>Numeric attribute-oda oru range (udhaaranam 64–75 °F), oru value maadhiri use pannrom.</div>
      <div><b>Decision stump</b>Ore oru question irukura decision tree (depth 1).</div>
    </div>
    <div class="remember"><b>Namma goal:</b> Play Tennis-la OneR-a kaila pannanum (full error table), ties, numeric attributes, missing values handle pannanum, ID column adha epdi emaathum nu paakkanum, decision stump-oda compare pannanum, Python-la ezhudhanum.</div>`,
    help: { say: 'OneR turns each attribute into a small rule set (one rule per value) and keeps the attribute whose rule set is right most often on the training data.',
      words: [['OneR', L2s('One Rule: a classifier that uses a single attribute', 'One Rule: oru attribute mattum use panra classifier')], ['Coverage', L2s('how many examples a rule applies to (Topic 17)', 'oru rule evlo examples-ku apply aagudhu (Topic 17)')], ['Accuracy of a rule', L2s('of the covered examples, the share it gets right (Topic 17)', 'cover panna examples-la evlo pangu correct (Topic 17)')]],
      steps: [['One attribute gives one rule per value. Outlook has 3 values → 3 rules.', R`\text{IF Outlook} = v \text{ THEN class } \hat c(v),\quad v \in \{\text{Sunny, Overcast, Rain}\}`], ['The rules of one attribute together cover every example exactly once.', R`5 + 4 + 5 = 14`], ['Errors of the rule set = sum of the errors of its rules.', R`E(\text{Outlook}) = 2 + 0 + 2 = 4`], ['Do this for all 4 attributes and keep the smallest.', R`\min E(A)`]],
      answer: 'The rules of one attribute cover all 14 days; OneR compares the 4 attributes by their total errors.',
      tg: { say: 'OneR ovvoru attribute-ayum oru chinna rule set-aa maathum (ovvoru value-kkum oru rule), training data-la adhigama correct-aa irukura rule set-oda attribute-a vechukkum.',
        steps: ['Oru attribute ovvoru value-kkum oru rule tharum. Outlook-ku 3 values → 3 rules.', 'Oru attribute-oda rules serndhu ovvoru example-ayum sariyaa oru thadava cover pannum.', 'Rule set errors = adhoda rules errors-oda sum.', 'Naalu attributes-kkum idhe maadhiri panni chinnadha vechukkonga.'],
        answer: 'Oru attribute-oda rules 14 days-ayum cover pannum; OneR 4 attributes-ayum mottha errors vechu compare pannum.' } } },

  { k: 'New word', t: 'Majority class and the errors of one value', b: `
    ${wordBox('Majority class and error count', 'In a group of examples, the <b>majority class</b> is the answer that appears most often. If you always say that answer for the group, the <b>errors</b> are all the examples that have a different answer.', `For value ${T('v')}: ${T(R`\hat c(v) = \arg\max_c n_{v,c}`)} and ${T(R`e(v) = n_v - n_{v,\hat c}`)}, where ${T(R`n_{v,c}`)} = examples with value ${T('v')} and class ${T('c')}.`, 'OneR makes one rule per value: "IF A = v THEN predict the majority class of v". Saying the majority gives the <b>fewest</b> possible mistakes for that value.', { plain: 'Oru group examples-la <b>majority class</b> = adhigama vara answer. Andha group-ku eppovum adha sonna, <b>errors</b> = vera answer irukura ella examples-um.', ml: 'OneR ovvoru value-kkum oru rule podum: "A = v-na v-oda majority class-a predict pannu". Majority sonna andha value-ku <b>kammi</b> mistakes dhaan varum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the days of each Outlook value as balls (Y = Play Yes, N = Play No; a crossed ball is a mistake). <b>Left:</b> the working, line by line. <b>Right:</b> every value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> ovvoru Outlook value-oda days balls-aa (Y = Play Yes, N = Play No; adicha ball = mistake). <b>Left:</b> working line by line. <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.')}</p>
    <div class="anim" data-anim="valuecount"></div>`,
    help: { say: 'For each value we count Yes and No, predict the bigger one, and the smaller one is the number of mistakes.',
      words: [['n_v', L2s('number of examples with value v', 'value v irukura examples ennikkai')], ['n_{v,c}', L2s('examples with value v and class c', 'value v-um class c-um irukura examples')], ['arg max', L2s('the c that gives the largest count (not the count itself)', 'periya count tharra c (count illa, andha c)')]],
      formula: [[R`e(v) = n_v - \max_c n_{v,c}`, L2s('errors of one value', 'oru value-oda errors')]],
      symbols: [[T('v'), L2s('one value of the attribute', 'attribute-oda oru value'), 'Sunny'], [T(R`n_v`), L2s('days with that value', 'andha value days'), '5'], [T(R`n_{v,\text{No}}`), L2s('of them, days with Play = No', 'adhula Play = No days'), '3'], [T(R`e(v)`), L2s('mistakes when we always say No', 'eppovum No sonna mistakes'), '2']],
      steps: [['Sunny days: count the classes.', R`n_{Sunny} = 5:\ 2 \text{ Yes},\ 3 \text{ No}`], ['Majority and errors.', R`\hat c = \text{No},\quad e = 5 - 3 = 2`], ['Overcast days: all Yes.', R`4 \text{ Yes},\ 0 \text{ No} \Rightarrow \text{Yes},\ e = 0`], ['Rain days.', R`3 \text{ Yes},\ 2 \text{ No} \Rightarrow \text{Yes},\ e = 2`], ['Add the errors of the three values.', R`E(\text{Outlook}) = 2 + 0 + 2 = 4 \ \ (\tfrac{4}{14} = 0.286)`]],
      answer: 'Outlook rule: Sunny → No, Overcast → Yes, Rain → Yes; 4 errors out of 14 (error rate 0.286).',
      tg: { say: 'Ovvoru value-kkum Yes, No ennunga, periyadha predict pannunga; chinnadhu dhaan mistakes ennikkai.',
        steps: ['Sunny days: classes-a ennunga.', 'Majority-um errors-um.', 'Overcast days: ellame Yes.', 'Rain days.', 'Moonu values-oda errors-a add pannunga.'],
        answer: 'Outlook rule: Sunny → No, Overcast → Yes, Rain → Yes; 14-la 4 errors (error rate 0.286).' } },
    check: { q: 'A value has 6 Yes days and 2 No days. What does its rule predict, and how many errors does it make?', opts: [['Yes, 2 errors', 'Yes, 2 errors'], ['Yes, 6 errors', 'Yes, 6 errors'], ['No, 2 errors', 'No, 2 errors']], ans: 0,
      why: 'The majority is Yes (6 > 2). The rule is wrong only on the 2 No days.', hint: 'Predict the bigger count; the errors are the smaller count.',
      tg: { q: 'Oru value-la 6 Yes days, 2 No days. Adhoda rule enna predict pannum, evlo errors?', why: 'Majority Yes (6 > 2). Rule 2 No days-la mattum thappu.', hint: 'Periya count-a predict pannunga; errors = chinna count.' } } },

  { k: 'Step 1 of the theory', t: 'The OneR algorithm (Holte, 1993), line by line', b: `
    <pre class="cb">OneR(Examples, Target, Attributes)
 1  for each attribute A in Attributes:
 2      for each value v of A:
 3          count how often each class appears among the examples with A = v
 4          find the most frequent class c(v)            (a tie: break it by a fixed rule)
 5          make the rule  IF A = v THEN Target = c(v)
 6      E(A) ← number of examples that the rules of A get wrong
 7  choose the attribute A* with the smallest E(A)       (a tie: break it by a fixed rule)
 8  return the rules of A*</pre>
    <table class="t"><tr><th>Lines</th><th>What they do</th></tr>
      <tr><td>2 – 5</td><td>One rule per value: predict the <b>majority class</b> of that value.</td></tr>
      <tr><td>6</td><td>Score the attribute by its <b>error count</b> (or error rate E/N) on the training data.</td></tr>
      <tr><td>7</td><td>Keep the attribute with the <b>fewest errors</b>. Nothing is combined: one attribute only.</td></tr>
      <tr><td>4, 7</td><td><b>Ties</b> are broken by a fixed rule (Witten &amp; Frank: arbitrarily; our code: alphabetical class, first attribute).</td></tr></table>
    <p class="stepinfo">${L2s('Source: R. C. Holte, "Very simple classification rules perform well on most commonly used datasets", Machine Learning 11 (1993) 63–91. Witten &amp; Frank (Data Mining, ch. 4) call it 1R.', 'Source: R. C. Holte, "Very simple classification rules perform well on most commonly used datasets", Machine Learning 11 (1993) 63–91. Witten &amp; Frank (Data Mining, ch. 4) idha 1R nu solraanga.')}</p>`,
    tb: `
    <pre class="cb">OneR(Examples, Target, Attributes)
 1  Attributes-la ovvoru attribute A-kkum:
 2      A-oda ovvoru value v-kkum:
 3          A = v irukura examples-la ovvoru class-um evlo thadava varudhu nu ennu
 4          adhigama vara class c(v)-a kandupidi             (tie: oru fixed rule-aal break pannu)
 5          rule podu:  A = v-na Target = c(v)
 6      E(A) ← A-oda rules thappaa sollura examples ennikkai
 7  chinna E(A) irukura attribute A*-a choose pannu      (tie: oru fixed rule-aal break pannu)
 8  A*-oda rules-a return pannu</pre>
    <table class="t"><tr><th>Lines</th><th>Enna pannudhu</th></tr>
      <tr><td>2 – 5</td><td>Ovvoru value-kkum oru rule: andha value-oda <b>majority class</b>-a predict pannu.</td></tr>
      <tr><td>6</td><td>Training data-la attribute-a adhoda <b>error count</b> (illa error rate E/N) vechu score pannu.</td></tr>
      <tr><td>7</td><td><b>Kammi errors</b> irukura attribute-a vechukko. Edhaiyum combine pannala: oru attribute mattum.</td></tr>
      <tr><td>4, 7</td><td><b>Ties</b> oru fixed rule-aal break aagum (Witten &amp; Frank: arbitrary-aa; namma code: alphabetical class, first attribute).</td></tr></table>
    <p class="stepinfo">Source: R. C. Holte, "Very simple classification rules perform well on most commonly used datasets", Machine Learning 11 (1993) 63–91. Witten &amp; Frank (Data Mining, ch. 4) idha 1R nu solraanga.</p>`,
    derive: { title: 'Why the majority class is the best prediction for each value', steps: [
      ['Suppose the rule for value v predicts some class c. It is right on the examples of class c and wrong on all the others.', R`e_c(v) = n_v - n_{v,c}`],
      ['n_v is fixed, so the errors are smallest when n_{v,c} is largest: that is the majority class.', R`\min_c e_c(v) = n_v - \max_c n_{v,c}\quad\text{at}\quad c = \hat c(v)`],
      ['The values of one attribute split the examples into separate groups, so the errors simply add.', R`E(A) = \sum_v \big(n_v - \max_c n_{v,c}\big)`],
      ['So for each attribute OneR builds the best possible rule set on that attribute, and then compares attributes fairly.', R`A^{*} = \arg\min_A E(A)`],
      ['With k classes, the majority is at least 1/k of the group, so one value never errs on more than (1 − 1/k) of its examples.', R`\max_c n_{v,c} \ge \tfrac{n_v}{k} \Rightarrow e(v) \le \big(1 - \tfrac1k\big) n_v`]],
      tg: { title: 'Ovvoru value-kkum majority class yen best prediction', steps: [
        'Value v-ku rule oru class c-a predict pannudhu nu vechukkonga. Class c examples-la correct, matha ellathulayum thappu.',
        'n_v maaradhu, so n_{v,c} periyadha irundhaa errors kammi: adhu dhaan majority class.',
        'Oru attribute-oda values examples-a thani thani groups-aa pirikkum, so errors simple-aa add aagum.',
        'So ovvoru attribute-kkum OneR andha attribute-la mudinja best rule set kattum, appuram attributes-a fair-aa compare pannum.',
        'k classes irundhaa, majority group-la kuraindhadhu 1/k, so oru value adhoda examples-la (1 − 1/k)-ku mela thappu pannaadhu.'] } },
    help: { say: 'OneR has two loops: over attributes and over values. Each value gets its majority class; each attribute gets an error count; the smallest error count wins.',
      formula: [[R`E(A) = \sum_{v} \big(n_v - \max_c n_{v,c}\big),\qquad A^{*} = \arg\min_A E(A)`, L2s('the two formulas of OneR', 'OneR-oda rendu formulas')]],
      steps: [['Line 3: count the classes for one value (Sunny).', R`[2 \text{ Yes}, 3 \text{ No}]`], ['Lines 4–5: majority → rule.', R`\text{IF Outlook = Sunny THEN No}`], ['Line 6: add the mistakes of all values of Outlook.', R`E(\text{Outlook}) = 2 + 0 + 2 = 4`], ['Repeat for Temp, Humidity, Wind.', R`E = 5,\ 4,\ 5`], ['Line 7: smallest error count (a tie between Outlook and Humidity at 4).', R`\min(4, 5, 4, 5) = 4`]],
      answer: 'Outlook and Humidity both have 4 errors; the tie-break picks Outlook (first in the list), as in Witten & Frank.',
      tg: { say: 'OneR-la rendu loops: attributes mela, values mela. Ovvoru value-kkum majority class; ovvoru attribute-kkum oru error count; chinna error count jeyikkum.',
        steps: ['Line 3: oru value (Sunny)-ku classes-a ennunga.', 'Lines 4–5: majority → rule.', 'Line 6: Outlook-oda ella values mistakes-ayum add pannunga.', 'Temp, Humidity, Wind-kkum repeat pannunga.', 'Line 7: chinna error count (Outlook, Humidity 4-la tie).'],
        answer: 'Outlook, Humidity rendukkum 4 errors; tie-break Outlook-a edukkum (list-la first), Witten & Frank maadhiriye.' } },
    check: { q: 'In OneR, how many attributes does the final classifier use?', opts: [['Exactly one', 'Sariyaa onnu'], ['All attributes with fewer than half errors', 'Paadhi-ku kammi errors irukura ella attributes'], ['As many as needed to reach 0 errors', '0 errors varaikkum evlo venumo avlo']], ans: 0,
      why: 'OneR chooses a single attribute (the one with the fewest training errors) and uses only its rules.', hint: 'Look at the name: One Rule.',
      tg: { q: 'OneR-la final classifier evlo attributes use pannum?', why: 'OneR oru attribute-a mattum choose pannum (kammi training errors irukuradhu), adhoda rules-a mattum use pannum.', hint: 'Peyar-a paarunga: One Rule.' } } },

  { k: 'Worked example', t: 'The full OneR error table for Play Tennis', b: `
    <p>${L2s('Do the same counting for <b>every</b> attribute. Watch the error table fill up row by row; then compare the totals.', '<b>Ovvoru</b> attribute-kkum idhe counting pannunga. Error table row by row fill aagradha paarunga; appuram totals-a compare pannunga.')}</p>
    <div class="anim" data-anim="errortable"></div>
    <div style="overflow-x:auto;margin-top:10px">${errTable(TAB, -1, 'Outlook')}</div>
    <p class="stepinfo">${L2s('* = a tie inside the value (2 Yes, 2 No or 3 Yes, 3 No); the class was chosen by our fixed rule ("No" comes first alphabetically), the same choice as the asterisks in Witten &amp; Frank, Table 4.1.', '* = value-kulla tie (2 Yes, 2 No illa 3 Yes, 3 No); namma fixed rule-aal class choose aachu ("No" alphabetical-aa modhalla), Witten &amp; Frank Table 4.1 asterisks maadhiriye.')}</p>`,
    help: { say: 'Four attributes, one table. Outlook and Humidity tie with 4 errors; Temp and Wind have 5.',
      steps: [['Outlook: Sunny [2, 3] → No (2), Overcast [4, 0] → Yes (0), Rain [3, 2] → Yes (2).', R`E = 2 + 0 + 2 = 4`], ['Temp: Hot [2, 2] → No* (2), Mild [4, 2] → Yes (2), Cool [3, 1] → Yes (1).', R`E = 2 + 2 + 1 = 5`], ['Humidity: High [3, 4] → No (3), Normal [6, 1] → Yes (1).', R`E = 3 + 1 = 4`], ['Wind: Weak [6, 2] → Yes (2), Strong [3, 3] → No* (3).', R`E = 2 + 3 = 5`], ['Smallest: a tie of Outlook and Humidity. Witten & Frank break it arbitrarily and take Outlook; our code keeps the first attribute in the list, also Outlook.', R`A^{*} = \text{Outlook},\ \ \text{error rate } \tfrac{4}{14} = 0.286`]],
      answer: 'OneR rule: IF Outlook = Sunny THEN No; IF Overcast THEN Yes; IF Rain THEN Yes. Training accuracy 10/14 = 0.714.',
      tg: { say: 'Naalu attributes, oru table. Outlook, Humidity 4 errors-la tie; Temp, Wind-ku 5.',
        steps: ['Outlook: Sunny [2, 3] → No (2), Overcast [4, 0] → Yes (0), Rain [3, 2] → Yes (2).', 'Temp: Hot [2, 2] → No* (2), Mild [4, 2] → Yes (2), Cool [3, 1] → Yes (1).', 'Humidity: High [3, 4] → No (3), Normal [6, 1] → Yes (1).', 'Wind: Weak [6, 2] → Yes (2), Strong [3, 3] → No* (3).', 'Chinnadhu: Outlook, Humidity tie. Witten & Frank arbitrary-aa Outlook edukkuraanga; namma code list-la first attribute-a vechukkum, adhuvum Outlook.'],
        answer: 'OneR rule: Outlook = Sunny-na No; Overcast-na Yes; Rain-na Yes. Training accuracy 10/14 = 0.714.' } },
    check: { q: 'What is the total error count of the Wind rule (Weak [6 Yes, 2 No], Strong [3 Yes, 3 No])?', opts: ['5', '3', '8'], ans: 0,
      why: 'Weak → Yes is wrong on the 2 No days; Strong is a 3–3 tie, so whichever class it predicts, it is wrong on 3 days. 2 + 3 = 5.', hint: 'A tie still costs the size of the other half.',
      tg: { q: 'Wind rule-oda mottha errors evlo (Weak [6 Yes, 2 No], Strong [3 Yes, 3 No])?', why: 'Weak → Yes 2 No days-la thappu; Strong 3–3 tie, endha class sonnaalum 3 days thappu. 2 + 3 = 5.', hint: 'Tie-la kooda innoru paadhi size alavu cost aagum.' } } },

  { k: 'Step 2 of the theory', t: 'Ties: inside a value, and between attributes', b: `
    <p class="big">OneR meets <b>two kinds of ties</b> on Play Tennis. Both need a <b>fixed</b> rule, so that the same data always gives the same answer.</p>
    <table class="t"><tr><th>Tie</th><th>Where</th><th>Does it change the errors?</th><th>Our rule</th></tr>
      <tr><td><b>Class tie</b> inside one value</td><td>Temp = Hot [2 Yes, 2 No]; Wind = Strong [3, 3]</td><td><b>No</b>: either class makes the same number of mistakes (2 or 3)</td><td>take the class that comes first alphabetically: <b>No</b> (Python: <code>max(sorted(set(labels)), key=labels.count)</code>)</td></tr>
      <tr><td><b>Attribute tie</b></td><td>Outlook = 4 errors, Humidity = 4 errors</td><td>No on the training data, <b>but the two rules predict differently</b> on new days</td><td>keep the attribute that comes first in the list (strict <code>&lt;</code>): <b>Outlook</b></td></tr></table>
    <div class="remember"><b>What the textbook does:</b> Witten &amp; Frank mark the class ties with an asterisk ("chosen at random") and, for the attribute tie, say that they choose Outlook <b>arbitrarily</b>. We use a fixed rule that gives the same choice, so our numbers match the book.</div>
    <p>A tie between attributes is a warning: the training data cannot tell them apart. A <b>test set</b> can (next slide): Outlook gets 4 of 5 new days right, Humidity only 2 of 5.</p>`,
    tb: `
    <p class="big">Play Tennis-la OneR <b>rendu vagai ties</b>-a paakkum. Rendukkum oru <b>fixed</b> rule venum, appo same data eppovum same answer kudukkum.</p>
    <table class="t"><tr><th>Tie</th><th>Enga</th><th>Errors maarumaa?</th><th>Namma rule</th></tr>
      <tr><td>Oru value-kulla <b>class tie</b></td><td>Temp = Hot [2 Yes, 2 No]; Wind = Strong [3, 3]</td><td><b>Illa</b>: endha class sonnaalum same mistakes (2 illa 3)</td><td>alphabetical-aa modhalla vara class: <b>No</b> (Python: <code>max(sorted(set(labels)), key=labels.count)</code>)</td></tr>
      <tr><td><b>Attribute tie</b></td><td>Outlook = 4 errors, Humidity = 4 errors</td><td>Training data-la illa, <b>aana rendu rules pudhu days-la vera vera predict pannum</b></td><td>list-la modhalla vara attribute-a vechukko (strict <code>&lt;</code>): <b>Outlook</b></td></tr></table>
    <div class="remember"><b>Textbook enna pannudhu:</b> Witten &amp; Frank class ties-a asterisk-aal mark panraanga ("random-aa choose"), attribute tie-ku Outlook-a <b>arbitrary</b>-aa choose pannrom nu solraanga. Naama adhe choice tharra oru fixed rule use pannrom, so namma numbers book-oda match aagum.</div>
    <p>Attributes-kulla tie = oru warning: training data avangala pirichu solla mudiyaadhu. <b>Test set</b> mudiyum (adutha slide): Outlook 5 pudhu days-la 4 correct, Humidity 5-la 2 mattum.</p>`,
    help: { say: 'A class tie does not change the error count. An attribute tie does not change the training errors either, but it changes the rule and therefore the predictions on new data.',
      steps: [['Class tie, Temp = Hot [2, 2]: predict No → 2 wrong; predict Yes → 2 wrong.', R`e = 4 - 2 = 2 \text{ either way}`], ['Class tie, Wind = Strong [3, 3].', R`e = 6 - 3 = 3 \text{ either way}`], ['Attribute tie.', R`E(\text{Outlook}) = E(\text{Humidity}) = 4`], ['Break it by order: strict < keeps the first.', R`4 < 4 \text{ is False} \Rightarrow \text{keep Outlook}`], ['Test days decide which tie-break was lucky.', R`\text{Outlook } \tfrac45 = 0.8,\quad \text{Humidity } \tfrac25 = 0.4`]],
      answer: 'Class ties: any choice, same errors (we take "No"). Attribute tie: keep the first (Outlook); the test set shows it was the better choice here.',
      tg: { say: 'Class tie error count-a maathaadhu. Attribute tie-um training errors-a maathaadhu, aana rule-a maathum, adhanaala pudhu data-la predictions maarum.',
        steps: ['Class tie, Temp = Hot [2, 2]: No sonna 2 thappu; Yes sonna 2 thappu.', 'Class tie, Wind = Strong [3, 3].', 'Attribute tie.', 'Order vechu break: strict < first-a vechukkum.', 'Endha tie-break lucky nu test days sollum.'],
        answer: 'Class ties: endha choice-um same errors (naama "No" edukkurom). Attribute tie: first-a vechukko (Outlook); inga adhu dhaan better nu test set kaattudhu.' } },
    check: { q: 'Temp = Hot has 2 Yes and 2 No. If the rule says Yes instead of No, what happens to E(Temp)?', opts: [['It stays 5', '5-aave irukkum'], ['It drops to 3', '3-ku kuraiyum'], ['It rises to 7', '7-ku yerum']], ans: 0,
      why: 'Either way 2 of the 4 Hot days are wrong, so the total stays 2 + 2 + 1 = 5. A class tie never changes the error count.', hint: 'Count the mistakes for each choice.',
      tg: { q: 'Temp = Hot-la 2 Yes, 2 No. Rule No-ku badhil Yes sonnaa E(Temp) enna aagum?', why: 'Rendu vazhiyilum 4 Hot days-la 2 thappu, so total 2 + 2 + 1 = 5-aave irukkum. Class tie error count-a eppovum maathaadhu.', hint: 'Ovvoru choice-kkum mistakes-a ennunga.' } } },

  { k: 'Step 3 of the theory', t: 'Using the rule: training accuracy, a baseline, and a test set', b: `
    <p class="big">A rule is only useful if it beats the simplest guess and works on <b>new</b> days.</p>
    <table class="t"><tr><th>Method</th><th>Training errors (14 days)</th><th>Training accuracy</th><th>Test accuracy (5 new days)</th></tr>
      <tr><td><b>ZeroR</b> (always say the majority class, Yes)</td><td>5</td><td>9/14 = 0.643</td><td>2/5 = 0.4</td></tr>
      <tr style="background:#e6f6f2"><td><b>OneR on Outlook</b></td><td>4</td><td>10/14 = 0.714</td><td><b>4/5 = 0.8</b></td></tr>
      <tr><td>OneR on Humidity (the other side of the tie)</td><td>4</td><td>10/14 = 0.714</td><td>2/5 = 0.4</td></tr></table>
    <div style="overflow-x:auto">${testTable(OUT_T, 'Yes')}</div>
    <div class="remember"><b>Train / test split:</b> learn the rule on the training rows only, then count how many <b>unseen</b> rows it gets right. A value never seen in training (e.g. Outlook = Foggy) gets a default: the majority class of the training data.</div>`,
    tb: `
    <p class="big">Oru rule simple guess-a beat pannaa, <b>pudhu</b> days-la work aanaa mattum dhaan useful.</p>
    <table class="t"><tr><th>Method</th><th>Training errors (14 days)</th><th>Training accuracy</th><th>Test accuracy (5 pudhu days)</th></tr>
      <tr><td><b>ZeroR</b> (eppovum majority class, Yes)</td><td>5</td><td>9/14 = 0.643</td><td>2/5 = 0.4</td></tr>
      <tr style="background:#e6f6f2"><td><b>Outlook-la OneR</b></td><td>4</td><td>10/14 = 0.714</td><td><b>4/5 = 0.8</b></td></tr>
      <tr><td>Humidity-la OneR (tie-oda innoru pakkam)</td><td>4</td><td>10/14 = 0.714</td><td>2/5 = 0.4</td></tr></table>
    <div style="overflow-x:auto">${testTable(OUT_T, 'Yes')}</div>
    <div class="remember"><b>Train / test split:</b> training rows-la mattum rule kattunga, appuram <b>paakkaadha</b> rows-la evlo correct nu ennunga. Training-la paakkaadha value-ku (udhaaranam Outlook = Foggy) oru default: training data-oda majority class.</div>`,
    help: { say: 'Training accuracy tells how well the rule fits the 14 days; test accuracy tells how well it predicts new days; the baseline tells whether the rule learned anything at all.',
      words: [['ZeroR', L2s('the "zero rule" baseline: always predict the majority class', '"zero rule" baseline: eppovum majority class predict')], ['Test set', L2s('examples kept aside; never used to build the rule', 'thani-aa vecha examples; rule katta use pannave koodaadhu')]],
      steps: [['ZeroR on the training data: 9 Yes of 14.', R`\text{acc}_0 = \tfrac{9}{14} = 0.643`], ['OneR (Outlook) on the training data.', R`\tfrac{14 - 4}{14} = 0.714`], ['Gain over the baseline.', R`0.714 - 0.643 = 0.071`], ['Test: only T5 (Rain, but No) is wrong.', R`\tfrac{4}{5} = 0.8`], ['The Humidity rule fits training equally well but fails T3, T4, T5.', R`\tfrac25 = 0.4`]],
      answer: 'OneR (Outlook): train 0.714, test 0.8, against ZeroR 0.643 / 0.4. Same training errors can hide very different test accuracy.',
      tg: { say: 'Training accuracy = rule 14 days-oda evlo fit aagudhu; test accuracy = pudhu days-a evlo nalla predict pannudhu; baseline = rule edhaavadhu kathukittudhaa illaiyaa.',
        steps: ['Training data-la ZeroR: 14-la 9 Yes.', 'Training data-la OneR (Outlook).', 'Baseline-a vida evlo adhigam.', 'Test: T5 (Rain, aana No) mattum thappu.', 'Humidity rule training-la same fit, aana T3, T4, T5-la thappu.'],
        answer: 'OneR (Outlook): train 0.714, test 0.8; ZeroR 0.643 / 0.4. Same training errors-kulla romba vera test accuracy olinjirukkalaam.' } },
    check: { q: 'Why must the test days NOT be used when OneR counts its errors and chooses the attribute?', opts: [['Python cannot read them', 'Python-aal padikka mudiyaadhu'], ['Then the test accuracy would no longer measure performance on unseen data', 'Appo test accuracy paakkaadha data-la performance-a measure pannaadhu'], ['OneR only works with 14 rows', 'OneR 14 rows-la mattum work aagum']], ans: 1,
      why: 'If the test days help choose the rule, the rule has already "seen" them, and the test score becomes too optimistic.', hint: 'What is a test set supposed to imitate?',
      tg: { q: 'OneR errors ennum bodhum attribute choose pannum bodhum test days-a yen use pannakoodaadhu?', why: 'Test days rule-a choose panna help pannaa, rule avangala already "paathiruchu", test score romba optimistic aagidum.', hint: 'Test set edha imitate pannanum?' } } },

  { k: 'New word', t: 'Numeric attributes: sort the values, then cut them into buckets', b: `
    ${wordBox('Bucket (discretisation)', 'A numeric attribute like temperature has many different values. We sort them and cut the number line into a few <b>ranges</b> ("buckets"); each bucket then acts like one value with its own majority class.', `Cut points ${T(R`t_1 < t_2 < \dots`)} at midpoints ${T(R`t = \tfrac{x_i + x_{i+1}}{2}`)}; rule: ${T(R`x \le t_1 \Rightarrow c_1,\ t_1 < x \le t_2 \Rightarrow c_2, \dots`)}`, 'OneR (and every tree learner, Topic 13) must turn numbers into a few groups. Too many buckets = memorising (one bucket per example); Holte asks every bucket to hold at least <b>B</b> examples of its majority class.', { plain: 'Temperature maadhiri numeric attribute-la niraiya vera vera values. Avangala sort panni number line-a sila <b>ranges</b>-aa ("buckets") cut pannrom; appuram ovvoru bucket-um thani majority class-oda oru value maadhiri.', ml: 'OneR (ella tree learners-um, Topic 13) numbers-a sila groups-aa maathanum. Romba buckets = mugappaadam (ovvoru example-kkum oru bucket); Holte ovvoru bucket-layum adhoda majority class-la kuraindhadhu <b>B</b> examples venum nu solraaru.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>. <b>Top:</b> the 14 temperatures sorted, green = Play Yes, red = Play No; an orange bar is a bucket edge. <b>Left:</b> the rule applied, step by step, with B = 3. <b>Right:</b> the values.', '<b>Play</b> press pannunga. <b>Mela:</b> 14 temperatures sort aagi, green = Play Yes, red = Play No; orange bar = bucket edge. <b>Left:</b> B = 3-oda rule step by step. <b>Right:</b> values.')}</p>
    <div class="anim" data-anim="buckets"></div>`,
    help: { say: 'Sort the numbers, walk from small to large, and close a bucket when its majority class has at least B examples and the next example has a different class (and a different value).',
      words: [['Discretisation', L2s('turning a numeric attribute into a few ranges', 'numeric attribute-a sila ranges-aa maathuradhu')], ['Cut point', L2s('the boundary between two buckets, halfway between neighbouring values', 'rendu buckets-kku naduvula irukura ellai, pakkatthu values-oda naduvula')], ['B', L2s('minimum number of majority-class examples in a bucket', 'oru bucket-la majority class examples minimum ennikkai')]],
      steps: [['Sort the temperatures with their classes.', R`64_Y\ 65_N\ 68_Y\ 69_Y\ 70_Y\ 71_N\ 72_N\ 72_Y\ 75_Y\ 75_Y\ 80_N\ 81_Y\ 83_Y\ 85_N`], ['Bucket 1: Yes reaches 3 at 69; 70 is Yes too, so keep it; 71 is No → close.', R`[64 \dots 70]:\ 4\,Y, 1\,N \to \text{Yes}`], ['Bucket 2: Yes reaches 3 at the second 75; 80 is No → close.', R`[71 \dots 75]:\ 3\,Y, 2\,N \to \text{Yes}`], ['Bucket 3: the rest (the last bucket may be smaller).', R`[80 \dots 85]:\ 2\,Y, 2\,N \to \text{No (tie)}`], ['Merge buckets 1 and 2 (both Yes); cut halfway between 75 and 80.', R`t = \tfrac{75 + 80}{2} = 77.5,\quad E = 3 + 2 = 5`]],
      answer: 'Temperature rule (B = 3): ≤ 77.5 → Yes, > 77.5 → No; 5 errors of 14.',
      tg: { say: 'Numbers-a sort pannunga, chinnadhu-la irundhu periyadhu-ku nadandhu, bucket-oda majority class-la kuraindhadhu B examples vandhu, adutha example vera class (vera value)-aa irundhaa bucket-a close pannunga.',
        steps: ['Temperatures-a avanga classes-oda sort pannunga.', 'Bucket 1: 69-la Yes 3 aagudhu; 70-um Yes, so serththukko; 71 No → close.', 'Bucket 2: rendaavadhu 75-la Yes 3 aagudhu; 80 No → close.', 'Bucket 3: meedhi (kadaisi bucket chinnadha irukkalaam).', 'Buckets 1, 2 merge (rendum Yes); 75, 80 naduvula cut.'],
        answer: 'Temperature rule (B = 3): ≤ 77.5 → Yes, > 77.5 → No; 14-la 5 errors.' } } },

  { k: 'Step 4 of the theory', t: 'The minimum bucket size B, and merging neighbours', b: `
    <p class="big">Without a minimum, every change of class starts a new bucket and OneR <b>memorises</b> the training data. Holte used <b>B = 6</b> in most of his experiments; on our tiny 14-day table Witten &amp; Frank use <b>B = 3</b>.</p>
    <table class="t"><tr><th>B</th><th>Temperature: buckets after merging</th><th>errors</th><th>Humidity: buckets after merging</th><th>errors</th></tr>
      <tr><td>1</td><td>8 buckets (64.5, 66.5, 70.5, 73.5, 77.5, 80.5, 84)</td><td>1</td><td>5 buckets (82.5, 85.5, 88, 95.5)</td><td>2</td></tr>
      <tr><td>2</td><td>4 buckets (70.5, 73.5, 84)</td><td>3</td><td>3 buckets (82.5, 95.5)</td><td>3</td></tr>
      <tr style="background:#e6f6f2"><td><b>3</b></td><td><b>≤ 77.5 → Yes, &gt; 77.5 → No</b></td><td><b>5</b></td><td><b>≤ 82.5 → Yes, 82.5–95.5 → No, &gt; 95.5 → Yes</b></td><td><b>3</b></td></tr>
      <tr><td>6</td><td>≤ 77.5 → Yes, &gt; 77.5 → No</td><td>5</td><td>≤ 82.5 → Yes, &gt; 82.5 → No</td><td>4</td></tr></table>
    <ul class="pts">
      <li><b>Merge:</b> two neighbouring buckets with the same majority class become one (their rules say the same thing), so the cut between them disappears.</li>
      <li><b>Equal values stay together:</b> we never cut between two days with the same temperature (72 No and 72 Yes).</li>
      <li><b>The last bucket</b> may hold fewer than B examples (Humidity 96 → Yes, one day): a small sign of overfitting.</li></ul>
    <div class="remember">B is a <b>knob against overfitting</b>: small B → many buckets, few training errors, poor on new data; large B → few buckets, more training errors, more stable.</div>`,
    tb: `
    <p class="big">Minimum illaatti, class maarum ovvoru idathulayum pudhu bucket start aagum, OneR training data-va <b>mugappaadam</b> pannidum. Holte perumbaalum <b>B = 6</b> use pannaaru; namma chinna 14-day table-la Witten &amp; Frank <b>B = 3</b> use panraanga.</p>
    <table class="t"><tr><th>B</th><th>Temperature: merge-ku appuram buckets</th><th>errors</th><th>Humidity: merge-ku appuram buckets</th><th>errors</th></tr>
      <tr><td>1</td><td>8 buckets (64.5, 66.5, 70.5, 73.5, 77.5, 80.5, 84)</td><td>1</td><td>5 buckets (82.5, 85.5, 88, 95.5)</td><td>2</td></tr>
      <tr><td>2</td><td>4 buckets (70.5, 73.5, 84)</td><td>3</td><td>3 buckets (82.5, 95.5)</td><td>3</td></tr>
      <tr style="background:#e6f6f2"><td><b>3</b></td><td><b>≤ 77.5 → Yes, &gt; 77.5 → No</b></td><td><b>5</b></td><td><b>≤ 82.5 → Yes, 82.5–95.5 → No, &gt; 95.5 → Yes</b></td><td><b>3</b></td></tr>
      <tr><td>6</td><td>≤ 77.5 → Yes, &gt; 77.5 → No</td><td>5</td><td>≤ 82.5 → Yes, &gt; 82.5 → No</td><td>4</td></tr></table>
    <ul class="pts">
      <li><b>Merge:</b> same majority class irukura rendu pakkatthu buckets onnaa aagum (avanga rules same dhaan solludhu), so naduvula irukura cut poidum.</li>
      <li><b>Same values serndhe irukkum:</b> same temperature irukura rendu days naduvula (72 No, 72 Yes) cut panna maattom.</li>
      <li><b>Kadaisi bucket</b>-la B-ku kammi examples irukkalaam (Humidity 96 → Yes, oru day): overfitting-oda chinna adaiyaalam.</li></ul>
    <div class="remember">B = <b>overfitting-ku edhiraana knob</b>: chinna B → niraiya buckets, kammi training errors, pudhu data-la mosam; periya B → kammi buckets, adhiga training errors, stable.</div>`,
    help: { say: 'B controls how fine the buckets are. Merging removes cuts that do not change any prediction.',
      steps: [['B = 1 on Temperature: a new bucket at almost every change of class.', R`8 \text{ buckets},\ E = 1`], ['B = 3: three raw buckets Yes, Yes, No(tie).', R`[64\!-\!70]\,Y,\ [71\!-\!75]\,Y,\ [80\!-\!85]\,N`], ['Merge the two Yes buckets.', R`x \le 77.5 \Rightarrow Y,\ \ x > 77.5 \Rightarrow N,\ \ E = 3 + 2 = 5`], ['Humidity, B = 3.', R`[65\!-\!80]\ 6Y1N,\ [85\!-\!95]\ 2Y4N,\ [96]\ 1Y \Rightarrow E = 1 + 2 + 0 = 3`], ['Humidity, B = 6: the 96 day joins the middle bucket.', R`[65\!-\!80]\ 6Y1N,\ [85\!-\!96]\ 3Y4N \Rightarrow E = 1 + 3 = 4`]],
      answer: 'B = 3: Temperature 5 errors (cut 77.5), Humidity 3 errors (cuts 82.5 and 95.5). With B = 6 Humidity rises to 4.',
      tg: { say: 'Buckets evlo nunukkamaa irukkanum nu B control pannum. Endha prediction-ayum maathaadha cuts-a merge remove pannum.',
        steps: ['Temperature-la B = 1: class maarum kittatthatta ovvoru idathulayum pudhu bucket.', 'B = 3: moonu raw buckets Yes, Yes, No(tie).', 'Rendu Yes buckets-a merge pannunga.', 'Humidity, B = 3.', 'Humidity, B = 6: 96 day nadu bucket-la serudhu.'],
        answer: 'B = 3: Temperature 5 errors (cut 77.5), Humidity 3 errors (cuts 82.5, 95.5). B = 6-la Humidity 4-ku yerum.' } },
    check: { q: 'What happens to the number of buckets and the training errors when B goes down from 3 to 1?', opts: [['More buckets, fewer training errors (risk of overfitting)', 'Adhiga buckets, kammi training errors (overfitting risk)'], ['Fewer buckets, fewer errors', 'Kammi buckets, kammi errors'], ['Nothing changes', 'Edhuvum maaradhu']], ans: 0,
      why: 'A smaller B lets a bucket close earlier, so there are more buckets and the rule fits the training days more closely (Temperature: 2 → 8 buckets, 5 → 1 errors). That is memorising.', hint: 'Look at the B = 1 and B = 3 rows of the table.',
      tg: { q: 'B 3-la irundhu 1-ku kuraindhaa buckets ennikkai-um training errors-um enna aagum?', why: 'Chinna B-la bucket seekiram close aagum, so adhiga buckets, rule training days-oda romba fit aagum (Temperature: 2 → 8 buckets, 5 → 1 errors). Adhu mugappaadam.', hint: 'Table-la B = 1, B = 3 rows-a paarunga.' } } },

  { k: 'Worked example', t: 'OneR on the numeric weather data: Humidity wins', b: `
    <p class="big">Now use the version of the data where Temperature and Humidity are <b>numbers</b> (Witten &amp; Frank), with B = 3.</p>
    <table class="t"><tr><th>Attribute</th><th>Rules</th><th>Errors</th></tr>
      <tr><td>Outlook</td><td>Sunny → No, Overcast → Yes, Rain → Yes</td><td>4/14</td></tr>
      <tr><td>Temperature</td><td>≤ 77.5 → Yes, &gt; 77.5 → No*</td><td>5/14</td></tr>
      <tr style="background:#e6f6f2"><td><b>Humidity</b></td><td><b>≤ 82.5 → Yes, 82.5 &lt; h ≤ 95.5 → No, &gt; 95.5 → Yes</b></td><td><b>3/14</b></td></tr>
      <tr><td>Wind</td><td>Weak → Yes, Strong → No*</td><td>5/14</td></tr></table>
    <div class="fbox">${T(R`\text{Humidity} \le 82.5:\ [65\dots80]\ 6\,Y, 1\,N \to Y\ (1)\qquad 82.5 < h \le 95.5:\ [85\dots95]\ 2\,Y, 4\,N \to N\ (2)\qquad h > 95.5:\ [96]\ 1\,Y \to Y\ (0)`)}</div>
    <div class="remember">With numbers, Humidity can be cut where the data change, so it beats Outlook (3 &lt; 4). But look at the last bucket: <b>one</b> day (96 %). The rule "&gt; 95.5 → Yes" is built on a single example: it is the kind of detail that rarely holds on new days. With Holte's B = 6 that bucket disappears and Humidity goes back to 4 errors (a tie again; Outlook comes first).</div>`,
    tb: `
    <p class="big">Ippo Temperature, Humidity <b>numbers</b>-aa irukura data version-a (Witten &amp; Frank) B = 3-oda use pannunga.</p>
    <table class="t"><tr><th>Attribute</th><th>Rules</th><th>Errors</th></tr>
      <tr><td>Outlook</td><td>Sunny → No, Overcast → Yes, Rain → Yes</td><td>4/14</td></tr>
      <tr><td>Temperature</td><td>≤ 77.5 → Yes, &gt; 77.5 → No*</td><td>5/14</td></tr>
      <tr style="background:#e6f6f2"><td><b>Humidity</b></td><td><b>≤ 82.5 → Yes, 82.5 &lt; h ≤ 95.5 → No, &gt; 95.5 → Yes</b></td><td><b>3/14</b></td></tr>
      <tr><td>Wind</td><td>Weak → Yes, Strong → No*</td><td>5/14</td></tr></table>
    <div class="fbox">${T(R`\text{Humidity} \le 82.5:\ [65\dots80]\ 6\,Y, 1\,N \to Y\ (1)\qquad 82.5 < h \le 95.5:\ [85\dots95]\ 2\,Y, 4\,N \to N\ (2)\qquad h > 95.5:\ [96]\ 1\,Y \to Y\ (0)`)}</div>
    <div class="remember">Numbers-aa irundhaa, data maarura idathula Humidity-a cut pannalaam, so adhu Outlook-a beat pannum (3 &lt; 4). Aana kadaisi bucket-a paarunga: <b>oru</b> day (96 %). "&gt; 95.5 → Yes" rule oru example mela kattinadhu: pudhu days-la apdi details perumbaalum nikkaadhu. Holte-oda B = 6-la andha bucket poidum, Humidity thirumba 4 errors (thirumba tie; Outlook modhalla varum).</div>`,
    help: { say: 'Numeric attributes are bucketed first; then they compete with the nominal ones by error count exactly as before.',
      steps: [['Outlook and Wind are nominal: same as before.', R`E = 4,\ 5`], ['Temperature, B = 3 (previous slide).', R`E = 5`], ['Humidity, B = 3: three buckets.', R`E = 1 + 2 + 0 = 3`], ['Choose the minimum.', R`\min(4, 5, 3, 5) = 3 \Rightarrow \text{Humidity}`], ['Error rate and accuracy.', R`\tfrac{3}{14} = 0.214,\quad 1 - 0.214 = 0.786`]],
      answer: 'Numeric OneR (B = 3) picks Humidity with 3 errors (accuracy 0.786); one bucket rests on a single day.',
      tg: { say: 'Numeric attributes-a modhalla bucket pannrom; appuram munnaadi maadhiriye error count vechu nominal attributes-oda pottiyidum.',
        steps: ['Outlook, Wind nominal: munnaadi maadhiriye.', 'Temperature, B = 3 (munnaadi slide).', 'Humidity, B = 3: moonu buckets.', 'Minimum-a choose pannunga.', 'Error rate-um accuracy-um.'],
        answer: 'Numeric OneR (B = 3) Humidity-a 3 errors-oda edukkum (accuracy 0.786); oru bucket oru day mela nikkudhu.' } } },

  { k: 'Step 5 of the theory', t: 'Missing values: just another value', b: `
    <p class="big">Real data has holes. OneR's answer is simple: treat "missing" (<code>?</code>) as <b>one more value</b> of the attribute, with its own majority class.</p>
    <p>Suppose the Outlook sensor failed on D1 and D2 (both Play = No):</p>
    <table class="t"><tr><th>Outlook value</th><th>Days [Yes, No]</th><th>Majority</th><th>Errors</th></tr>${MISS.parts.map(p => `<tr${p.v === '?' ? ' style="background:#fff7e6"' : ''}><td><b>${p.v}</b></td><td>[${p.c[0]}, ${p.c[1]}]</td><td>${p.m}</td><td>${p.e}</td></tr>`).join('')}<tr><td colspan="3"><b>Total</b></td><td><b>${MISS.E}</b></td></tr></table>
    <ul class="pts">
      <li><b>Why this works:</b> sometimes a value is missing <i>for a reason</i> (a sensor fails in storms, a patient skips a test because they feel fine). Then "missing" really carries information about the class.</li>
      <li><b>The danger:</b> here "?" became a perfect little group [0, 2] and the error count fell from 4 to 3. Two days are not evidence; this can be overfitting too.</li>
      <li><b>At prediction time:</b> a new day with Outlook = ? simply uses the rule for "?".</li></ul>`,
    tb: `
    <p class="big">Real data-la ottaigal irukkum. OneR-oda answer simple: "missing" (<code>?</code>)-a attribute-oda <b>innoru value</b>-aa eduthukko, adhukkunu thani majority class.</p>
    <p>D1, D2 days-la (rendum Play = No) Outlook sensor fail aachu nu vechukkonga:</p>
    <table class="t"><tr><th>Outlook value</th><th>Days [Yes, No]</th><th>Majority</th><th>Errors</th></tr>${MISS.parts.map(p => `<tr${p.v === '?' ? ' style="background:#fff7e6"' : ''}><td><b>${p.v}</b></td><td>[${p.c[0]}, ${p.c[1]}]</td><td>${p.m}</td><td>${p.e}</td></tr>`).join('')}<tr><td colspan="3"><b>Total</b></td><td><b>${MISS.E}</b></td></tr></table>
    <ul class="pts">
      <li><b>Yen idhu work aagudhu:</b> sila neram value <i>oru kaaranatthukkaaga</i> missing (puyal-la sensor fail aagum, nalla irukkuradhaala patient test skip pannuvaanga). Appo "missing" class pathi nijamaave information kudukkum.</li>
      <li><b>Aabatthu:</b> inga "?" oru perfect chinna group [0, 2] aagi, error count 4-la irundhu 3-ku kuraindhudhu. Rendu days evidence illa; idhuvum overfitting-aa irukkalaam.</li>
      <li><b>Prediction neraththula:</b> Outlook = ? irukura pudhu day "?"-oda rule-a use pannum.</li></ul>`,
    help: { say: 'Missing is handled by giving "?" its own rule. The counting does not change at all.',
      steps: [['New value "?": D1, D2.', R`[0 \text{ Yes}, 2 \text{ No}] \to \text{No},\ e = 0`], ['Sunny lost two No days.', R`[2, 1] \to \text{Yes},\ e = 1`], ['Overcast and Rain are unchanged.', R`e = 0,\ e = 2`], ['Total.', R`E = 0 + 1 + 0 + 2 = 3`], ['Compare with the complete data.', R`3 < 4:\ \text{"missing" helped, but on only 2 days}`]],
      answer: 'With "?" as a value: ? → No, Sunny → Yes, Overcast → Yes, Rain → Yes; 3 errors.',
      tg: { say: '"?"-ku thani rule kuduthu missing-a handle pannrom. Counting konjam kooda maaradhu.',
        steps: ['Pudhu value "?": D1, D2.', 'Sunny rendu No days-a izhandhudhu.', 'Overcast, Rain maaradhu.', 'Total.', 'Full data-oda compare pannunga.'],
        answer: '"?" oru value-aa: ? → No, Sunny → Yes, Overcast → Yes, Rain → Yes; 3 errors.' } },
    check: { q: 'How does OneR handle a missing Outlook value in a training row?', opts: [['It deletes the row', 'Row-a delete pannum'], ['It treats "?" as one more value with its own majority class', '"?"-a innoru value-aa, thani majority class-oda eduthukkum'], ['It replaces it with Sunny', 'Adha Sunny-aa maathum']], ans: 1,
      why: 'In OneR "missing" is simply another attribute value; it gets a rule like any other value.', hint: 'Think of "?" as a new word in the Outlook column.',
      tg: { q: 'Training row-la Outlook value missing-na OneR adha epdi handle pannum?', why: 'OneR-la "missing" innoru attribute value dhaan; matha value maadhiriye adhukkum oru rule kidaikkum.', hint: '"?"-a Outlook column-la oru pudhu word-aa nenachukkonga.' } } },

  { k: 'Watch out', t: 'The ID trap: an attribute with a different value for every row', b: `
    <p class="big">Add the column <b>Day</b> (D1 … D14) as an attribute. Every value covers exactly one day, so every rule is "right":</p>
    <div class="fbox">${T(R`E(\text{Day}) = \sum_{i=1}^{14} \big(1 - 1\big) = 0 \quad < \quad E(\text{Outlook}) = 4`)}</div>
    <p>OneR would choose <b>Day</b>, with 0 training errors. On a new day (T1 … T5) the rule has no branch at all, so it falls back to the default "Yes": <b>2 of 5</b> right, no better than ZeroR.</p>
    <table class="t"><tr><th></th><th>Values</th><th>Training errors</th><th>Test accuracy</th></tr>
      <tr><td>Outlook</td><td>3</td><td>4</td><td>0.8</td></tr><tr style="background:#fde2e1"><td>Day (ID)</td><td>14</td><td>0</td><td>0.4</td></tr></table>
    <div class="remember"><b>The same trap twice before:</b> in Topic 12 this is <b>overfitting</b> (perfect on training, useless on new data); in Topic 13 information gain also loved Day (Gain = 0.940, the maximum), which is why C4.5 uses the gain ratio. OneR's error count has the <b>same bias toward many-valued attributes</b>. Cures: remove ID-like columns, demand a minimum number of examples per value (like B), and always judge on a test set.</div>`,
    tb: `
    <p class="big"><b>Day</b> (D1 … D14) column-a oru attribute-aa serunga. Ovvoru value-um sariyaa oru day-a cover pannum, so ovvoru rule-um "correct":</p>
    <div class="fbox">${T(R`E(\text{Day}) = \sum_{i=1}^{14} \big(1 - 1\big) = 0 \quad < \quad E(\text{Outlook}) = 4`)}</div>
    <p>OneR <b>Day</b>-a 0 training errors-oda choose pannum. Pudhu day-la (T1 … T5) rule-ku branch-e illa, so default "Yes"-ku pogum: <b>5-la 2</b> correct, ZeroR-a vida better illa.</p>
    <table class="t"><tr><th></th><th>Values</th><th>Training errors</th><th>Test accuracy</th></tr>
      <tr><td>Outlook</td><td>3</td><td>4</td><td>0.8</td></tr><tr style="background:#fde2e1"><td>Day (ID)</td><td>14</td><td>0</td><td>0.4</td></tr></table>
    <div class="remember"><b>Idhe trap munnaadi rendu thadava:</b> Topic 12-la idhu <b>overfitting</b> (training-la perfect, pudhu data-la useless); Topic 13-la information gain-um Day-a virumbuchu (Gain = 0.940, maximum), adhanaala dhaan C4.5 gain ratio use pannudhu. OneR error count-kkum <b>niraiya values irukura attributes mela adhe bias</b>. Theervu: ID maadhiri columns-a remove pannunga, ovvoru value-kkum minimum examples kelunga (B maadhiri), eppovum test set-la judge pannunga.</div>`,
    help: { say: 'An attribute with one value per example lets OneR memorise the training data perfectly and predict nothing.',
      steps: [['Each Day value has one example, so its majority is that example\'s class.', R`n_v = 1,\ \max_c n_{v,c} = 1`], ['So every value has zero errors.', R`e(v) = 1 - 1 = 0`], ['Total errors.', R`E(\text{Day}) = 0`], ['A new day has an unseen ID → default (majority of training = Yes).', R`\text{test: } \tfrac25 = 0.4`], ['Information gain had the same bias (Topic 13).', R`\text{Gain}(S, \text{Day}) = H(S) = 0.940`]],
      answer: 'Day: 0 training errors but test accuracy 0.4. More values → fewer training errors, not better predictions.',
      tg: { say: 'Ovvoru example-kkum oru value irukura attribute OneR-a training data-va perfect-aa mugappaadam panna vidum, aana edhaiyum predict pannaadhu.',
        steps: ['Ovvoru Day value-kkum oru example, so majority = andha example-oda class.', 'So ovvoru value-kkum zero errors.', 'Mottha errors.', 'Pudhu day-ku paakkaadha ID → default (training majority = Yes).', 'Information gain-kkum idhe bias irundhudhu (Topic 13).'],
        answer: 'Day: 0 training errors, aana test accuracy 0.4. Adhiga values → kammi training errors, better predictions illa.' } },
    check: { q: 'A "Roll number" column gives OneR 0 training errors. What should you do?', opts: [['Use it: 0 errors is the best possible', 'Use pannunga: 0 errors dhaan best'], ['Remove it: it memorises students and cannot predict new ones', 'Remove pannunga: adhu students-a mugappaadam pannum, pudhusa predict panna mudiyaadhu'], ['Make the bucket size 1', 'Bucket size-a 1 aakkunga']], ans: 1,
      why: 'Each roll number appears once, so its rule is "right" by construction. A new student has a new roll number and the rule says nothing. Classic overfitting.', hint: 'Will a new student have a roll number seen in training?',
      tg: { q: '"Roll number" column OneR-ku 0 training errors kudukkudhu. Enna pannanum?', why: 'Ovvoru roll number-um oru thadava dhaan varum, so adhoda rule thaanaave "correct". Pudhu student-ku pudhu roll number, rule edhuvum sollaadhu. Classic overfitting.', hint: 'Pudhu student-ku training-la paatha roll number irukkumaa?' } } },

  { k: 'Big idea', t: 'Simplicity first: OneR as a baseline, and why it is so accurate', b: `
    <p class="big">Holte (1993) ran 1R on <b>16</b> datasets that researchers commonly used. On most of them its <b>one</b> attribute was only a few percentage points less accurate than the full decision trees of C4 (the forerunner of C4.5).</p>
    <table class="t"><tr><th>Ladder of methods on Play Tennis</th><th>Training accuracy</th><th>Test accuracy (5 days)</th></tr>
      <tr><td>ZeroR (always Yes)</td><td>0.643</td><td>0.4</td></tr><tr style="background:#e6f6f2"><td><b>OneR (Outlook)</b></td><td>0.714</td><td><b>0.8</b></td></tr><tr><td>ID3 tree (Topic 10)</td><td>1.000</td><td>0.8</td></tr></table>
    <ul class="pts">
      <li><b>Why it works:</b> in many real problems one attribute carries most of the signal (oxygen level for triage, "missed payment" for loans).</li>
      <li><b>Low variance:</b> one attribute and a few rules cannot fit much noise, so the training score is an honest guide.</li>
      <li><b>Readable:</b> a doctor or a shopkeeper can check the rule in one look.</li>
      <li><b>"Simplicity first":</b> always run ZeroR and OneR before a complex model. If the complex model cannot beat them clearly, its extra complexity is not paying off.</li></ul>`,
    tb: `
    <p class="big">Holte (1993) researchers vazhakkamaa use panra <b>16</b> datasets-la 1R run pannaaru. Perumbaalaana datasets-la adhoda <b>oru</b> attribute, C4 (C4.5-oda munnodi) full decision trees-a vida sila percentage points mattum dhaan kammi accurate.</p>
    <table class="t"><tr><th>Play Tennis-la methods ladder</th><th>Training accuracy</th><th>Test accuracy (5 days)</th></tr>
      <tr><td>ZeroR (eppovum Yes)</td><td>0.643</td><td>0.4</td></tr><tr style="background:#e6f6f2"><td><b>OneR (Outlook)</b></td><td>0.714</td><td><b>0.8</b></td></tr><tr><td>ID3 tree (Topic 10)</td><td>1.000</td><td>0.8</td></tr></table>
    <ul class="pts">
      <li><b>Yen work aagudhu:</b> niraiya real problems-la oru attribute-laye signal perumbaalum irukkum (triage-ku oxygen level, loan-ku "missed payment").</li>
      <li><b>Low variance:</b> oru attribute, sila rules adhiga noise-a fit panna mudiyaadhu, so training score nermaiyaana guide.</li>
      <li><b>Padikka easy:</b> doctor illa kadaikkaarar rule-a oru paarvai-la check pannalaam.</li>
      <li><b>"Simplicity first":</b> complex model-ku munnaadi eppovum ZeroR, OneR run pannunga. Complex model avangala theliva beat pannalaina, adhoda extra complexity-ku palan illa.</li></ul>`,
    help: { say: 'OneR is the first serious baseline: ZeroR shows what you get with no attribute, OneR what you get with the single best attribute.',
      words: [['Baseline', L2s('a simple reference score that a new method must beat', 'pudhu method beat panna vendiya simple reference score')], ['Variance', L2s('how much a model changes when the training data change a little', 'training data konjam maarinaa model evlo maarum')]],
      steps: [['ZeroR: no attribute.', R`\tfrac{9}{14} = 0.643`], ['OneR: one attribute, 3 rules.', R`\tfrac{10}{14} = 0.714`], ['ID3: all attributes, 5 leaves; perfect on training.', R`\tfrac{14}{14} = 1`], ['On the 5 test days OneR and ID3 are equal.', R`\tfrac45 = 0.8 \text{ for both}`], ['So the extra 0.286 of training accuracy bought nothing on these test days.', R`1 - 0.714 = 0.286`]],
      answer: 'ZeroR 0.643 → OneR 0.714 → ID3 1.0 on training, but OneR = ID3 = 0.8 on the test days: simplicity first.',
      tg: { say: 'OneR first serious baseline: attribute illaama enna kidaikkum nu ZeroR kaattum, best single attribute-oda enna kidaikkum nu OneR kaattum.',
        steps: ['ZeroR: attribute illa.', 'OneR: oru attribute, 3 rules.', 'ID3: ella attributes, 5 leaves; training-la perfect.', '5 test days-la OneR-um ID3-um equal.', 'So extra 0.286 training accuracy indha test days-la edhuvum vaangala.'],
        answer: 'Training-la ZeroR 0.643 → OneR 0.714 → ID3 1.0, aana test days-la OneR = ID3 = 0.8: simplicity first.' } } },

  { k: 'Compare', t: 'OneR and the decision stump (a depth-1 tree)', b: `
    <p class="big">A <b>decision stump</b> is a decision tree with one question. OneR is a stump too, with two differences:</p>
    <table class="t"><tr><th></th><th>OneR</th><th>Stump in scikit-learn <code>DecisionTreeClassifier(max_depth=1)</code></th></tr>
      <tr><td>Branches</td><td>one per value (multi-way: Sunny / Overcast / Rain; or several buckets)</td><td>always <b>two</b> (column ≤ threshold?)</td></tr>
      <tr><td>Chosen by</td><td>fewest <b>errors</b></td><td>largest drop in <b>Gini</b> (or entropy, Topic 13/14)</td></tr>
      <tr><td>Play Tennis (one-hot)</td><td>Outlook: train 0.714, test 0.8</td><td>"Outlook_Overcast ≤ 0.5?": the other side is [5 Yes, 5 No] → No; train 9/14 = 0.643, test 0.8</td></tr>
      <tr><td>Iris flowers (3 classes, 70/30 split)</td><td>petal length, 3 buckets: train 99/105 = 0.943, <b>test 41/45 = 0.911</b></td><td>petal width ≤ 0.75: two leaves for 3 classes, <b>test 27/45 = 0.600</b></td></tr></table>
    <div class="remember">A binary stump can never separate 3 classes; OneR's multi-way rule can. That is why OneR is a fair baseline even for multi-class data. The full tree on iris reaches 0.978, so OneR leaves only a small gap.</div>`,
    tb: `
    <p class="big"><b>Decision stump</b> = oru question mattum irukura decision tree. OneR-um oru stump dhaan, rendu vithyaasangal-oda:</p>
    <table class="t"><tr><th></th><th>OneR</th><th>scikit-learn stump <code>DecisionTreeClassifier(max_depth=1)</code></th></tr>
      <tr><td>Branches</td><td>ovvoru value-kkum onnu (multi-way: Sunny / Overcast / Rain; illa pala buckets)</td><td>eppovum <b>rendu</b> (column ≤ threshold?)</td></tr>
      <tr><td>Choose panradhu</td><td>kammi <b>errors</b></td><td><b>Gini</b> (illa entropy, Topic 13/14) periya drop</td></tr>
      <tr><td>Play Tennis (one-hot)</td><td>Outlook: train 0.714, test 0.8</td><td>"Outlook_Overcast ≤ 0.5?": innoru pakkam [5 Yes, 5 No] → No; train 9/14 = 0.643, test 0.8</td></tr>
      <tr><td>Iris flowers (3 classes, 70/30 split)</td><td>petal length, 3 buckets: train 99/105 = 0.943, <b>test 41/45 = 0.911</b></td><td>petal width ≤ 0.75: 3 classes-ku rendu leaves, <b>test 27/45 = 0.600</b></td></tr></table>
    <div class="remember">Binary stump 3 classes-a eppovum pirikka mudiyaadhu; OneR multi-way rule mudiyum. Adhanaala multi-class data-kkum OneR oru fair baseline. Iris-la full tree 0.978 reach pannudhu, so OneR chinna gap mattum vidudhu.</div>`,
    help: { say: 'OneR = a multi-way stump chosen by error count. A scikit-learn stump = a binary stump chosen by impurity.',
      steps: [['Play Tennis stump: best binary question by Gini.', R`\text{Outlook\_Overcast}:\ [4,0]\ \text{vs}\ [5,5]`], ['The [5, 5] side is a tie; scikit-learn predicts the first class, No.', R`\text{train} = \tfrac{4 + 5}{14} = 0.643`], ['OneR keeps all three Outlook branches.', R`\text{train} = \tfrac{10}{14} = 0.714`], ['Iris: a stump has 2 leaves for 3 classes, so one class is always wrong.', R`\text{test} = \tfrac{27}{45} = 0.600`], ['OneR on petal length uses 3 buckets.', R`\text{test} = \tfrac{41}{45} = 0.911`]],
      answer: 'OneR is a multi-way stump. On iris it beats the binary stump 0.911 to 0.600 on the test set.',
      tg: { say: 'OneR = error count-aal choose aana multi-way stump. scikit-learn stump = impurity-aal choose aana binary stump.',
        steps: ['Play Tennis stump: Gini-aal best binary question.', '[5, 5] pakkam tie; scikit-learn first class No-va predict pannum.', 'OneR moonu Outlook branches-ayum vechukkum.', 'Iris: stump-ku 3 classes-ku 2 leaves, so oru class eppovum thappu.', 'Petal length-la OneR 3 buckets use pannum.'],
        answer: 'OneR oru multi-way stump. Iris test set-la binary stump-a 0.911 vs 0.600-la beat pannum.' } },
    check: { q: 'Why does the scikit-learn stump score only 0.600 on the 3-class iris data?', opts: [['It uses Gini instead of errors', 'Errors-ku badhil Gini use pannudhu'], ['It has only two leaves, so one of the three classes is never predicted', 'Rendu leaves mattum, so moonu classes-la onnu predict aagave aagaadhu'], ['The test set is too big', 'Test set romba periyadhu']], ans: 1,
      why: 'max_depth=1 gives one binary split → two leaves → at most two classes are ever predicted; the third class (about a third of the flowers) is always wrong.', hint: 'Count the leaves and the classes.',
      tg: { q: '3-class iris data-la scikit-learn stump yen 0.600 mattum?', why: 'max_depth=1 oru binary split → rendu leaves → maximum rendu classes dhaan predict aagum; moonaavadhu class (kittatthatta moonula oru pangu flowers) eppovum thappu.', hint: 'Leaves-ayum classes-ayum ennunga.' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>Mistake</th><th>What you see</th><th>Fix</th></tr>
      <tr><td>Counting the <b>correct</b> examples as errors</td><td>The worst attribute wins</td><td>errors = n<sub>v</sub> − (majority count), not the majority count</td></tr>
      <tr><td>Using the <b>least</b> common class (<code>min</code>)</td><td>Huge error counts</td><td>Predict the <b>majority</b>: <code>max(…, key=labels.count)</code></td></tr>
      <tr><td>Comparing with <code>&lt;=</code></td><td>Humidity instead of Outlook on the tie</td><td>Strict <code>&lt;</code> keeps the first attribute (textbook choice)</td></tr>
      <tr><td>Not resetting <code>errors = 0</code> for each attribute</td><td>Totals keep growing: 4, 9, 13, 18</td><td>Reset <code>rule</code> and <code>errors</code> inside the attribute loop</td></tr>
      <tr><td>Keeping an ID column</td><td>0 training errors, poor test accuracy</td><td>Drop ID-like attributes; check on a test set</td></tr>
      <tr><td>Sorting numbers read as <b>strings</b></td><td>"100" &lt; "64"</td><td>Convert with <code>float()</code> before sorting and bucketing</td></tr>
      <tr><td>A test value never seen in training</td><td><code>KeyError</code></td><td><code>rule.get(value, default)</code> with the training majority</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Thappu</th><th>Enna theriyum</th><th>Fix</th></tr>
      <tr><td><b>Correct</b> examples-a errors-aa ennuradhu</td><td>Mosamaana attribute jeyikkum</td><td>errors = n<sub>v</sub> − (majority count), majority count illa</td></tr>
      <tr><td><b>Kammi</b>-aa vara class-a use panradhu (<code>min</code>)</td><td>Periya error counts</td><td><b>Majority</b>-a predict pannunga: <code>max(…, key=labels.count)</code></td></tr>
      <tr><td><code>&lt;=</code>-oda compare panradhu</td><td>Tie-la Outlook-ku badhil Humidity</td><td>Strict <code>&lt;</code> first attribute-a vechukkum (textbook choice)</td></tr>
      <tr><td>Ovvoru attribute-kkum <code>errors = 0</code> reset pannaadhadhu</td><td>Totals yeritte pogum: 4, 9, 13, 18</td><td>Attribute loop-kulla <code>rule</code>, <code>errors</code> reset pannunga</td></tr>
      <tr><td>ID column-a vechukkuradhu</td><td>0 training errors, mosamaana test accuracy</td><td>ID maadhiri attributes-a drop pannunga; test set-la check pannunga</td></tr>
      <tr><td><b>Strings</b>-aa padicha numbers-a sort panradhu</td><td>"100" &lt; "64"</td><td>Sort, bucket panradhukku munnaadi <code>float()</code>-aal maathunga</td></tr>
      <tr><td>Training-la paakkaadha test value</td><td><code>KeyError</code></td><td>Training majority-oda <code>rule.get(value, default)</code></td></tr></table>`,
    help: { say: 'Most OneR bugs are in three places: the error count, the comparison between attributes, and values that the training data never showed.',
      steps: [['Wrong error count: using the majority count.', R`\text{Sunny: } 3 \text{ (wrong)} \;\text{vs}\; 5 - 3 = 2 \text{ (right)}`], ['Not resetting the total.', R`4,\ 4+5 = 9,\ 9+4 = 13,\ 13+5 = 18`], ['<= on the tie.', R`4 \le 4 \Rightarrow \text{Humidity replaces Outlook}`], ['Strings sort letter by letter.', R`\text{"100"} < \text{"64"} \text{ because } \text{"1"} < \text{"6"}`]],
      answer: 'errors = n_v − majority count; reset per attribute; strict <; float() for numbers; rule.get for unseen values.',
      tg: { say: 'Perumbaalaana OneR bugs moonu idathula: error count, attributes compare, training data kaattaadha values.',
        steps: ['Thappaana error count: majority count use panradhu.', 'Total reset pannaadhadhu.', 'Tie-la <=.', 'Strings letter by letter sort aagum.'],
        answer: 'errors = n_v − majority count; ovvoru attribute-kkum reset; strict <; numbers-ku float(); paakkaadha values-ku rule.get.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace one_r, line by line', b: `
    <p>${L2s('The function below runs OneR on Murugan\'s 12 customers with two attributes, <b>Came</b> and <b>Asked</b>. Follow the lit line, the rows that match the current value (shaded), and every variable on the right.', 'Keezha irukura function Murugan-oda 12 customers-la <b>Came</b>, <b>Asked</b> rendu attributes-oda OneR run pannudhu. Light aana line, ippo value-ku match aagura rows (shade), right-la ovvoru variable-ayum follow pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The trace shows the two loops: attributes outside, values inside. After each attribute the total is compared with the best so far.',
      steps: [['Came = Alone: 6 customers, 2 Yes, 4 No.', R`\text{No},\ e = 6 - 4 = 2`], ['Came = Family: 4 Yes, 2 No.', R`\text{Yes},\ e = 2 \Rightarrow E(\text{Came}) = 4`], ['best is None, so Came becomes the best.', R`\text{best} = (\text{Came}, \dots, 4)`], ['Asked = No: 1 Yes, 5 No; Asked = Yes: 5 Yes, 1 No.', R`E(\text{Asked}) = 1 + 1 = 2`], ['2 < 4, so Asked replaces Came.', R`\text{best} = (\text{Asked}, \{\text{No}: \text{No}, \text{Yes}: \text{Yes}\}, 2)`]],
      answer: "one_r returns ('Asked', {'No': 'No', 'Yes': 'Yes'}, 2).",
      tg: { say: 'Trace rendu loops-a kaattum: veliya attributes, ulla values. Ovvoru attribute mudinjaa total ippo varaikkum best-oda compare aagum.',
        steps: ['Came = Alone: 6 customers, 2 Yes, 4 No.', 'Came = Family: 4 Yes, 2 No.', 'best None, so Came best aagudhu.', 'Asked = No: 1 Yes, 5 No; Asked = Yes: 5 Yes, 1 No.', '2 < 4, so Asked Came-a replace pannudhu.'],
        answer: "one_r ('Asked', {'No': 'No', 'Yes': 'Yes'}, 2) return pannum." } } },
];

/* ---------- Maths lab ---------- */
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const BASE_RATE = BASE_E / 14;                       // 5/14 = 0.357
const zoneOfRule = t => t.parts.length >= 10 ? 'bad' : t.E / 14 >= BASE_RATE - 1e-9 ? 'bad' : t.E / 14 > 0.30 ? 'mid' : 'ok';
const zoneOfB = B => B <= 2 ? 'bad' : B <= 5 ? 'ok' : 'mid';
const zoneOfTest = a => a >= 0.75 ? 'ok' : a >= 0.5 ? 'mid' : 'bad';
const ZEROR = { a: -1, parts: [{ v: L2s('(any day)', '(endha day-um)'), c: [9, 5], n: 14, m: 'Yes', e: 5, tie: false }], E: 5, rule: {} };

const MATHLAB = [
  { t: 'Error-table explorer', tag: 'Step 1',
    intro: { word: 'Error count of an attribute', plain: 'For one attribute, give each value its majority class and count how many training days the rules get wrong. The attribute with the fewest wrong days wins.',
      maths: `${T(R`E(A) = \sum_v \big(n_v - \max_c n_{v,c}\big)`)}, error rate ${T(R`E(A)/N`)}; baseline ZeroR ${T(R`E_0 = N - \max_c n_c = 14 - 9 = 5`)}.`,
      ml: 'This is the whole scoring step of OneR. Comparing with ZeroR tells whether the attribute adds anything; looking at the number of values warns about the ID trap.',
      eg: 'Outlook 4/14 = 0.286, Humidity 4/14, Temp 5/14, Wind 5/14, Day 0/14 (14 values!).',
      tg: { plain: 'Oru attribute-kkum, ovvoru value-kkum adhoda majority class kuduthu, rules evlo training days-a thappaa solludhu nu ennunga. Kammi thappu days irukura attribute jeyikkum.',
        maths: `${T(R`E(A) = \sum_v \big(n_v - \max_c n_{v,c}\big)`)}, error rate ${T(R`E(A)/N`)}; baseline ZeroR ${T(R`E_0 = 14 - 9 = 5`)}.`,
        ml: 'Idhu dhaan OneR-oda mottha scoring step. ZeroR-oda compare panna attribute edhaavadhu serkkudhaa nu theriyum; values ennikkai ID trap pathi warn pannum.',
        eg: 'Outlook 4/14 = 0.286, Humidity 4/14, Temp 5/14, Wind 5/14, Day 0/14 (14 values!).' } },
    say: 'Pick an attribute. You see its value table, the rule, the error working, a verdict, and its point on the graph (x = error rate, y = number of values). The dashed line is ZeroR. Then take the tour.',
    say_tg: 'Oru attribute choose pannunga. Adhoda value table, rule, error working, verdict, graph-la adhoda point (x = error rate, y = values ennikkai) theriyum. Dashed line = ZeroR. Appuram tour edunga.',
    widget(el){
      const ALLT = TAB.concat([DAYTAB]);
      el.innerHTML = `<div class="chips">${ALLT.map((t, i) => `<button data-i="${i}">${NAMES5[t.a]}</button>`).join('')}</div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('clearly fewer errors than ZeroR', 'ZeroR-a vida theliva kammi errors')}</span><span class="z-mid">⚠ ${L2('only a little better than ZeroR', 'ZeroR-a vida konjam mattum better')}</span><span class="z-bad">❌ ${L2('no better than ZeroR, or an ID-like attribute', 'ZeroR-a vida better illa, illa ID maadhiri attribute')}</span></div></div><div><div class="zv"></div><div class="rowsbox"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('All attributes side by side (impact table)', 'Ella attributes-um pakkam pakkam (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: 0, x2: 0.05, color: '#c9403a', label: '❌ ID' }, { x1: 0.05, x2: 0.30, color: '#0f766e', label: '✅' }, { x1: 0.30, x2: BASE_RATE, color: '#d97706', label: '⚠' }, { x1: BASE_RATE, x2: 0.6, color: '#c9403a', label: '❌ ≥ ZeroR' }];
      const ptsAll = ALLT.map(t => ({ x: t.E / 14, y: t.parts.length, color: '#2e44b8', label: NAMES5[t.a], left: t.a === 2 || t.a === 3 }));
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 0.6], y: [0, 15], xlabel: 'error rate E/14', ylabel: L2s('number of values', 'values ennikkai'), bands: BANDS, points: ptsAll, vlines: [{ x: BASE_RATE, label: 'ZeroR 5/14', color: '#c9403a' }] });
      let cur = 0;
      const go = () => {
        const t = ALLT[cur], z = zoneOfRule(t), nm = NAMES5[t.a];
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', +b.dataset.i === cur));
        pl.draw({ points: ptsAll.map((p, i) => i === cur ? Object.assign({}, p, { r: 9, color: '#d97706', label: `${p.label} ${t.E}/14` }) : p) });
        el.querySelector('.rowsbox').innerHTML = `<table class="t mini"><tr><th>${nm}</th><th>[Yes, No]</th><th>${L2('majority', 'majority')}</th><th>${L2('errors', 'errors')}</th></tr>${t.parts.map(p => `<tr><td>${p.v}</td><td>[${p.c[0]}, ${p.c[1]}]</td><td>${p.m}${p.tie ? '*' : ''}</td><td>${p.e}</td></tr>`).join('')}</table>`;
        el.querySelector('.mlwork').innerHTML = (t.parts.length <= 4 ? t.parts.map(p => tex(`e(\\text{${p.v}}) = ${p.n} - ${Math.max(p.c[0], p.c[1])} = ${p.e}`)).join('') : tex(`e(D_i) = 1 - 1 = 0 \\ \\text{for all 14 days}`))
          + tex(`E(\\text{${nm}}) = ${t.parts.length <= 4 ? t.parts.map(p => p.e).join(' + ') : '0 + 0 + \\dots + 0'} = ${t.E},\\quad \\tfrac{${t.E}}{14} = ${f3(t.E / 14)}`)
          + `<div class="mlbig">${L2('test accuracy', 'test accuracy')}: ${testOK(t)}/5</div>`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${t.a === 4 ? L2('❌ <b>ID trap.</b> 14 values, one day each: 0 training errors, but every new day is unseen and gets the default Yes (2/5 on the test days). Never use an ID column.', '❌ <b>ID trap.</b> 14 values, ovvonnukkum oru day: 0 training errors, aana ovvoru pudhu day-um paakkaadhadhu, default Yes kidaikkum (test days-la 2/5). ID column-a eppovum use pannaadheenga.')
          : z === 'ok' ? L2(`✅ <b>${nm}</b> makes ${t.E} errors, ${BASE_E - t.E} fewer than ZeroR (5). A useful single rule.${t.E === 4 ? ' It ties with ' + (t.a === 0 ? 'Humidity' : 'Outlook') + '; OneR keeps the first in the list, Outlook.' : ''}`, `✅ <b>${nm}</b> ${t.E} errors pannudhu, ZeroR (5)-a vida ${BASE_E - t.E} kammi. Useful single rule.${t.E === 4 ? ' ' + (t.a === 0 ? 'Humidity' : 'Outlook') + '-oda tie; OneR list-la first-a, Outlook-a vechukkum.' : ''}`)
          : z === 'mid' ? L2(`⚠ <b>${nm}</b> is only slightly better than always saying Yes.`, `⚠ <b>${nm}</b> eppovum Yes solradha vida konjam dhaan better.`)
          : L2(`❌ <b>${nm}</b> makes ${t.E} errors, exactly as many as ZeroR: knowing ${nm} does not help this rule at all.`, `❌ <b>${nm}</b> ${t.E} errors, ZeroR alavu dhaan: ${nm} therinjaalum indha rule-ku help illa.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('Attribute', 'Attribute')}</th><th>${L2('values', 'values')}</th><th>${L2('rule', 'rule')}</th><th>E</th><th>E/14</th><th>${L2('test', 'test')}</th><th>zone</th></tr><tr><td>ZeroR</td><td>—</td><td>${L2('always Yes', 'eppovum Yes')}</td><td>5</td><td>${f3(5 / 14)}</td><td>2/5</td><td>${L2('baseline', 'baseline')}</td></tr>${ALLT.map((r, i) => `<tr class="${i === cur ? 'cur' : ''}"><td>${NAMES5[r.a]}</td><td>${r.parts.length}</td><td>${r.parts.length <= 4 ? r.parts.map(p => `${p.v}→${p.m}`).join(', ') : L2('each day → its own class', 'ovvoru day → adhoda class')}</td><td>${r.E}</td><td>${f3(r.E / 14)}</td><td>${testOK(r)}/5</td><td>${ZI[zoneOfRule(r)]}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { cur = +b.dataset.i; go(); });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · The ZeroR line.</b> Always saying Yes is wrong on the 5 No days. A rule on or to the right of this line has learned nothing.', '<b>1 · ZeroR line.</b> Eppovum Yes sonna 5 No days-la thappu. Indha line-la illa adhoda right-la irukura rule edhuvum kathukkala.'), tex: R`E_0 = 14 - 9 = 5,\quad \tfrac{5}{14} = 0.357`, draw: { points: [] } },
        { t: L2('<b>2 · Temp and Wind sit on the line.</b> Each makes 5 errors: the same as ZeroR.', '<b>2 · Temp, Wind line mela.</b> Ovvonnum 5 errors: ZeroR alavu.'), tex: R`E(\text{Temp}) = E(\text{Wind}) = 5`, draw: { points: [ptsAll[1], ptsAll[3]] } },
        { t: L2('<b>3 · Outlook and Humidity tie.</b> Both make 4 errors (0.286). The fixed tie-break keeps Outlook, the first in the list.', '<b>3 · Outlook, Humidity tie.</b> Rendum 4 errors (0.286). Fixed tie-break list-la first-aana Outlook-a vechukkum.'), tex: R`E(\text{Outlook}) = E(\text{Humidity}) = 4`, draw: { points: [ptsAll[0], ptsAll[2]] } },
        { t: L2('<b>4 · Day: the ID trap.</b> 14 values pull it to 0 errors, top-left of the graph. More values → fewer training errors, not better rules.', '<b>4 · Day: ID trap.</b> 14 values adha 0 errors-ku, graph-oda top-left-ku izhukkudhu. Adhiga values → kammi training errors, better rules illa.'), tex: R`E(\text{Day}) = 0,\ \ 14 \text{ values}`, draw: { points: ptsAll } },
      ], { title: L2('How OneR\'s score works on this graph', 'OneR score indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Bucket size B for numeric attributes', tag: 'Numbers',
    intro: { word: 'Minimum bucket size B', plain: 'When OneR cuts a numeric attribute into buckets, each bucket must contain at least B examples of its majority class. Small B gives many tiny buckets; large B gives a few big ones.',
      maths: `Close a bucket when ${T(R`\max_c n_{b,c} \ge B`)}, the next example has another class and another value; merge neighbours with the same majority; cut at ${T(R`t = \tfrac{x_i + x_{i+1}}{2}`)}.`,
      ml: 'B is OneR\'s only setting, and it fights overfitting, just like min_samples_leaf in scikit-learn trees. Holte used B = 6.',
      eg: 'Temperature, B = 3: ≤ 77.5 → Yes, > 77.5 → No, 5 errors. B = 1: 8 buckets, 1 error.',
      tg: { plain: 'OneR numeric attribute-a buckets-aa cut pannum bodhu, ovvoru bucket-layum adhoda majority class-la kuraindhadhu B examples irukkanum. Chinna B → niraiya chinna buckets; periya B → sila periya buckets.',
        maths: `${T(R`\max_c n_{b,c} \ge B`)} aagi, adutha example vera class, vera value-aa irundhaa bucket close; same majority irukura pakkatthu buckets merge; ${T(R`t = \tfrac{x_i + x_{i+1}}{2}`)}-la cut.`,
        ml: 'B dhaan OneR-oda ore setting, adhu overfitting-oda sandai podum, scikit-learn trees-la min_samples_leaf maadhiri. Holte B = 6 use pannaaru.',
        eg: 'Temperature, B = 3: ≤ 77.5 → Yes, > 77.5 → No, 5 errors. B = 1: 8 buckets, 1 error.' } },
    say: 'Choose Temperature or Humidity and move <b>B</b>. The strip shows the sorted values (dashed = raw bucket edge, orange = edge after merging), the working lists every bucket, and the graph shows training errors (teal) and the number of buckets (purple) for every B.',
    say_tg: 'Temperature illa Humidity choose panni <b>B</b>-a nagatthunga. Strip sort aana values kaattum (dashed = raw bucket edge, orange = merge-ku appuram edge), working ovvoru bucket-ayum kaattum, graph ovvoru B-kkum training errors (teal), buckets ennikkai (purple) kaattum.',
    widget(el){
      const COLS = [['Temperature', TEMP], ['Humidity', HUM]];
      el.innerHTML = `<div class="chips">${COLS.map((c, i) => `<button data-i="${i}">${c[0]}</button>`).join('')}</div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('B = 3 to 5: a sensible size for 14 days', 'B = 3 – 5: 14 days-ku sariyaana size')}</span><span class="z-mid">⚠ ${L2('B ≥ 6: Holte\'s value for big data; here only 2 buckets', 'B ≥ 6: periya data-ku Holte value; inga 2 buckets mattum')}</span><span class="z-bad">❌ ${L2('B ≤ 2: tiny buckets, the rule memorises', 'B ≤ 2: kutti buckets, rule mugappaadam pannum')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="strip" style="margin:8px 0"></div><div class="tourh"></div><div class="outlab">${L2('What happens when B changes (impact table)', 'B maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      let col = 0, B = 3;
      const BS = [1, 2, 3, 4, 5, 6, 7];
      const res = () => BS.map(b => bucketsJS(COLS[col][1], PLAY, b));
      const BANDS = [{ x1: 0.5, x2: 2.5, color: '#c9403a', label: '❌' }, { x1: 2.5, x2: 5.5, color: '#0f766e', label: '✅' }, { x1: 5.5, x2: 7.5, color: '#d97706', label: '⚠' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.5, 7.5], y: [0, 9], xlabel: 'B', ylabel: L2s('count', 'ennikkai'), bands: BANDS });
      const series = R0 => { const e = R0.map((r, i) => ({ x: BS[i], y: r.E, color: '#0f766e' })), k = R0.map((r, i) => ({ x: BS[i], y: r.merged.length, color: '#6d4bc2' }));
        const segs = BS.slice(1).flatMap((b, i) => [{ x1: BS[i], y1: R0[i].E, x2: b, y2: R0[i + 1].E, color: '#0f766e', width: 2.5 }, { x1: BS[i], y1: R0[i].merged.length, x2: b, y2: R0[i + 1].merged.length, color: '#6d4bc2', width: 2.5, dash: true }]);
        return { e, k, segs }; };
      const go = () => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', +b.dataset.i === col));
        const R0 = res(), r = R0[B - 1], s = series(R0), z = zoneOfB(B), nm = COLS[col][0];
        pl.draw({ segs: s.segs, points: s.e.concat(s.k).concat([{ x: B, y: r.E, r: 9, color: '#0f766e', label: `${L2s('errors', 'errors')} ${r.E}` }, { x: B, y: r.merged.length, r: 9, color: '#6d4bc2', label: `${L2s('buckets', 'buckets')} ${r.merged.length}` }]), vlines: [{ x: B, label: `B = ${B}` }] });
        el.querySelector('.strip').innerHTML = chipStrip(r.sorted, r.cuts, r.raw.slice(1).map((b, i) => (r.raw[i].hi + b.lo) / 2));
        el.querySelector('.mlwork').innerHTML = `<p class="stepinfo">${L2(`${r.raw.length} raw buckets → ${r.merged.length} after merging`, `${r.raw.length} raw buckets → merge-ku appuram ${r.merged.length}`)}</p>` + r.merged.map(b => tex(`[${b.lo} \\dots ${b.hi}]:\\ ${b.c[0]}\\,Y, ${b.c[1]}\\,N \\to \\text{${b.m}}\\ (e = ${b.e})`)).join('')
          + tex(`E(\\text{${nm}}) = ${r.merged.map(b => b.e).join(' + ')} = ${r.E}`) + `<div class="mlbig">${r.cuts.length ? L2('cuts', 'cuts') + ': ' + r.cuts.join(', ') : L2('no cut', 'cut illa')}</div>`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'bad' ? L2(`❌ <b>B = ${B} is too small.</b> ${r.merged.length} buckets for 14 days: the rule follows almost every Yes/No change and memorises noise (only ${r.E} training error${r.E === 1 ? '' : 's'}).`, `❌ <b>B = ${B} romba chinnadhu.</b> 14 days-ku ${r.merged.length} buckets: rule kittatthatta ovvoru Yes/No maatratthaiyum follow panni noise-a mugappaadam pannum (${r.E} training errors mattum).`)
          : z === 'ok' ? L2(`✅ <b>B = ${B}</b>: ${r.merged.length} buckets, ${r.E} errors. Each bucket rests on several days.`, `✅ <b>B = ${B}</b>: ${r.merged.length} buckets, ${r.E} errors. Ovvoru bucket-um pala days mela nikkudhu.`)
          : L2(`⚠ <b>B = ${B}</b> (Holte used 6 on datasets with hundreds of rows). With 14 days only ${r.merged.length} buckets remain; safe, but it may hide a real pattern.`, `⚠ <b>B = ${B}</b> (nooru kanakkaana rows irukura datasets-la Holte 6 use pannaaru). 14 days-la ${r.merged.length} buckets mattum; safe, aana oru nijamaana pattern-a maraikkalaam.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>B</th><th>${L2('raw buckets', 'raw buckets')}</th><th>${L2('after merging', 'merge-ku appuram')}</th><th>${L2('cuts', 'cuts')}</th><th>${L2('training errors', 'training errors')}</th><th>zone</th></tr>${R0.map((q, i) => `<tr class="${BS[i] === B ? 'cur' : ''}"><td>${BS[i]}</td><td>${q.raw.length}</td><td>${q.merged.length}</td><td>${q.cuts.join(', ') || '—'}</td><td>${q.E}</td><td>${ZI[zoneOfB(BS[i])]}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { col = +b.dataset.i; go(); });
      MK.slider(el.querySelector('.sl'), { label: 'B', min: 1, max: 7, step: 1, value: B, fmt: v => String(v), onInput: v => { B = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · B = 1.</b> A bucket can close after a single example, so Temperature splits into 8 buckets and only the tied 72 °F days are wrong.', '<b>1 · B = 1.</b> Oru example-kke bucket close aagalaam, so Temperature 8 buckets aagudhu, tie aana 72 °F days mattum thappu.'), tex: R`B = 1:\ 8 \text{ buckets},\ E = 1`, draw: { segs: [], points: [{ x: 1, y: 1, color: '#0f766e', label: 'E = 1' }, { x: 1, y: 8, color: '#6d4bc2', label: '8 buckets' }] } },
        { t: L2('<b>2 · B = 3 (Witten &amp; Frank).</b> Temperature: 2 buckets, cut 77.5, 5 errors. Humidity: 3 buckets, 3 errors.', '<b>2 · B = 3 (Witten &amp; Frank).</b> Temperature: 2 buckets, cut 77.5, 5 errors. Humidity: 3 buckets, 3 errors.'), tex: R`\text{Temp: } E = 5,\qquad \text{Humidity: } E = 3`, draw: { segs: [], points: [{ x: 3, y: 5, color: '#0f766e', label: 'Temp E = 5' }, { x: 3, y: 3, color: '#6d4bc2', label: 'Humidity E = 3' }] } },
        { t: L2('<b>3 · B = 6 (Holte).</b> Humidity loses its one-day bucket (96 → Yes) and rises to 4 errors, tying with Outlook again.', '<b>3 · B = 6 (Holte).</b> Humidity adhoda oru-day bucket-a (96 → Yes) izhandhu 4 errors-ku yerudhu, thirumba Outlook-oda tie.'), tex: R`[65\dots80]\ 6Y1N,\ [85\dots96]\ 3Y4N:\ E = 1 + 3 = 4`, draw: { segs: [], points: [{ x: 6, y: 4, color: '#0f766e', label: 'Humidity E = 4' }] } },
        { t: L2('<b>4 · The trade-off.</b> As B grows, buckets (purple) fall and training errors (teal) rise. Fewer training errors is not the goal; rules that hold on new days are.', '<b>4 · Trade-off.</b> B valara valara buckets (purple) kuraiyum, training errors (teal) yerum. Kammi training errors goal illa; pudhu days-la nikkura rules dhaan goal.'), tex: R`B \uparrow \;\Rightarrow\; \#\text{buckets} \downarrow,\ \ E_{train} \uparrow`, draw: {} },
      ], { title: L2('How B works on this graph', 'B indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Train vs test for every rule', tag: 'Evaluation',
    intro: { word: 'Train / test split', plain: 'Build the rule on the training days only, then count how many new (test) days it gets right. A good rule is right on new days, not just on the days it was built from.',
      maths: `${T(R`\text{acc}_{train} = 1 - \tfrac{E}{14}`)}, ${T(R`\text{acc}_{test} = \tfrac{\#\text{correct test days}}{5}`)}; an unseen value gets the default (training majority, Yes).`,
      ml: 'Every ML model is judged this way. Two rules with the same training score can behave very differently on the test set (Outlook vs Humidity), and a perfect training score can hide a useless rule (Day).',
      eg: 'Outlook: train 0.714, test 0.8. Humidity: train 0.714, test 0.4. Day: train 1.0, test 0.4.',
      tg: { plain: 'Training days-la mattum rule kattunga, appuram pudhu (test) days-la evlo correct nu ennunga. Nalla rule pudhu days-la correct-aa irukkum, katna days-la mattum illa.',
        maths: `${T(R`\text{acc}_{train} = 1 - \tfrac{E}{14}`)}, ${T(R`\text{acc}_{test} = \tfrac{\#\text{correct test days}}{5}`)}; paakkaadha value-ku default (training majority, Yes).`,
        ml: 'Ella ML model-um ippadi dhaan judge aagum. Same training score irukura rendu rules test set-la romba vera maadhiri nadakkalaam (Outlook vs Humidity), perfect training score oru useless rule-a maraikkalaam (Day).',
        eg: 'Outlook: train 0.714, test 0.8. Humidity: train 0.714, test 0.4. Day: train 1.0, test 0.4.' } },
    say: 'Pick a rule. The table shows the 5 test days with the rule\'s prediction; the graph places every rule by training accuracy (x) and test accuracy (y). Points below the diagonal do worse on new days than on old ones.',
    say_tg: 'Oru rule choose pannunga. Table 5 test days-ayum rule prediction-oda kaattum; graph ovvoru rule-ayum training accuracy (x), test accuracy (y) vechu vekkum. Diagonal-ku keezha irukura points pazhaya days-a vida pudhu days-la mosam.',
    widget(el){
      const RULES = [ZEROR].concat(TAB).concat([DAYTAB]);
      const nameOf = t => t.a < 0 ? 'ZeroR' : NAMES5[t.a];
      const accs = RULES.map(t => ({ tr: (14 - t.E) / 14, te: t.a < 0 ? TEST.filter(r => r.y === 'Yes').length / 5 : testOK(t) / 5 }));
      el.innerHTML = `<div class="chips">${RULES.map((t, i) => `<button data-i="${i}">${nameOf(t)}</button>`).join('')}</div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('test accuracy ≥ 0.75', 'test accuracy ≥ 0.75')}</span><span class="z-mid">⚠ ${L2('0.5 to 0.75', '0.5 – 0.75')}</span><span class="z-bad">❌ ${L2('below 0.5: worse than a coin', '0.5-ku kammi: coin-a vida mosam')}</span></div></div><div><div class="zv"></div><div class="rowsbox" style="overflow-x:auto"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Every rule on training and test days (impact table)', 'Ovvoru rule-um training, test days-la (impact table)')}</div><div class="imp"></div>`;
      const pts = RULES.map((t, i) => ({ x: accs[i].tr, y: accs[i].te, color: '#2e44b8', label: nameOf(t), left: t.a === 2 || t.a === 1 }));
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.55, 1.05], y: [0, 1.05], xlabel: 'training accuracy', ylabel: 'test accuracy', hbands: [{ y1: 0, y2: 0.5, color: '#c9403a', label: '❌' }, { y1: 0.5, y2: 0.75, color: '#d97706', label: '⚠' }, { y1: 0.75, y2: 1.05, color: '#0f766e', label: '✅' }], segs: [{ x1: 0.55, y1: 0.55, x2: 1.05, y2: 1.05, color: '#98a2b3', dash: true }], points: pts });
      let cur = 1;
      const go = () => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', +b.dataset.i === cur));
        const t = RULES[cur], a = accs[cur], z = zoneOfTest(a.te), nm = nameOf(t), ok = Math.round(a.te * 5);
        pl.draw({ points: pts.map((p, i) => i === cur ? Object.assign({}, p, { r: 9, color: '#d97706' }) : p) });
        el.querySelector('.rowsbox').innerHTML = t.a < 0 ? `<table class="t mini"><tr><th>Day</th><th>${L2('true', 'unmai')}</th><th>ZeroR</th><th></th></tr>${TEST.map(r => `<tr><td>${r.d}</td><td>${colY(r.y)}</td><td>${colY('Yes')}</td><td>${r.y === 'Yes' ? '✅' : '❌'}</td></tr>`).join('')}</table>` : testTable(t, 'Yes');
        el.querySelector('.mlwork').innerHTML = tex(`\\text{train} = \\tfrac{14 - ${t.E}}{14} = ${f3(a.tr)},\\qquad \\text{test} = \\tfrac{${ok}}{5} = ${f3(a.te)}`) + `<div class="mlbig">${L2('gap', 'gap')} = ${f3(a.tr - a.te)}</div>`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${t.a === 4 ? L2('❌ <b>Day</b>: perfect on training (1.0), but every test day has an unseen ID, so it always answers the default Yes: 0.4. The biggest gap of all.', '❌ <b>Day</b>: training-la perfect (1.0), aana ovvoru test day-kkum paakkaadha ID, so eppovum default Yes: 0.4. Ellaathilayum periya gap.')
          : z === 'ok' ? L2(`✅ <b>${nm}</b> gets ${ok} of 5 new days right.${t.a === 3 ? ' Wind made 5 training errors (same as ZeroR), yet it does well here: 5 test days are a very small sample.' : ''}`, `✅ <b>${nm}</b> 5 pudhu days-la ${ok} correct.${t.a === 3 ? ' Wind 5 training errors (ZeroR alavu), aanaalum inga nalla pannudhu: 5 test days romba chinna sample.' : ''}`)
          : z === 'mid' ? L2(`⚠ <b>${nm}</b>: ${ok} of 5.`, `⚠ <b>${nm}</b>: 5-la ${ok}.`)
          : L2(`❌ <b>${nm}</b> gets only ${ok} of 5 new days right.${t.a === 2 ? ' Same training errors as Outlook (the tie!), but much worse on new days.' : ''}`, `❌ <b>${nm}</b> 5 pudhu days-la ${ok} mattum correct.${t.a === 2 ? ' Outlook alavu training errors (tie!), aana pudhu days-la romba mosam.' : ''}`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('rule', 'rule')}</th><th>${L2('training errors', 'training errors')}</th><th>${L2('train acc.', 'train acc.')}</th><th>${L2('test correct', 'test correct')}</th><th>${L2('test acc.', 'test acc.')}</th><th>zone</th></tr>${RULES.map((r, i) => `<tr class="${i === cur ? 'cur' : ''}"><td>${nameOf(r)}</td><td>${r.E}</td><td>${f3(accs[i].tr)}</td><td>${Math.round(accs[i].te * 5)}/5</td><td>${f3(accs[i].te)}</td><td>${ZI[zoneOfTest(accs[i].te)]}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { cur = +b.dataset.i; go(); });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · ZeroR.</b> Always Yes: 9 of 14 training days, but only 2 of the 5 test days are Yes.', '<b>1 · ZeroR.</b> Eppovum Yes: 14-la 9 training days, aana 5 test days-la 2 mattum Yes.'), tex: R`(0.643,\ 0.4)`, draw: { points: [pts[0]] } },
        { t: L2('<b>2 · OneR\'s choice, Outlook.</b> One error on the test days (T5: Rain but No).', '<b>2 · OneR choice, Outlook.</b> Test days-la oru error (T5: Rain aana No).'), tex: R`(0.714,\ 0.8)`, draw: { points: [pts[0], pts[1]] } },
        { t: L2('<b>3 · The other side of the tie, Humidity.</b> Same x, much lower y: the tie-break mattered.', '<b>3 · Tie-oda innoru pakkam, Humidity.</b> Same x, romba keezha y: tie-break mukkiyam.'), tex: R`(0.714,\ 0.4)`, draw: { points: [pts[0], pts[1], pts[3]] } },
        { t: L2('<b>4 · Day.</b> Far right (perfect training), low on test: the furthest below the diagonal. That distance is overfitting.', '<b>4 · Day.</b> Romba right (perfect training), test-la keezha: diagonal-ku romba keezha. Andha dhooram dhaan overfitting.'), tex: R`(1.0,\ 0.4)`, draw: { points: pts } },
      ], { title: L2('How train and test compare on this graph', 'Train, test indha graph-la epdi compare aagudhu'), onEnd: go });
    } },

  { t: 'Solve OneR by hand: type your counts', tag: 'Exam working',
    intro: { word: 'OneR, the exam way', plain: 'An exam question gives a table (or the counts per value). You make one rule per value, count the errors, add them for each attribute, pick the smallest, and state the final rule and its accuracy.',
      maths: '(1) for each value: majority class, e = n − max → (2) E(A) = sum → (3) A* = arg min E(A), say how a tie is broken → (4) accuracy = 1 − E/N → (5) compare with ZeroR: N − max class count.',
      ml: 'This is exactly the one_r function, done on paper.',
      eg: 'Default numbers: Outlook, Humidity and Wind of Play Tennis. Outlook and Humidity tie at 4; Outlook is listed first.',
      tg: { plain: 'Exam question oru table (illa ovvoru value-oda counts) kudukkum. Ovvoru value-kkum oru rule pottu, errors ennu, ovvoru attribute-kkum add pannu, chinnadha edu, final rule-um adhoda accuracy-um sollu.',
        maths: '(1) ovvoru value-kkum: majority class, e = n − max → (2) E(A) = sum → (3) A* = arg min E(A), tie epdi break nu sollu → (4) accuracy = 1 − E/N → (5) ZeroR-oda compare: N − max class count.',
        ml: 'Idhu sariyaa one_r function, paper-la pannadhu.',
        eg: 'Default numbers: Play Tennis-oda Outlook, Humidity, Wind. Outlook, Humidity 4-la tie; Outlook modhalla list aagirukku.' } },
    say: 'Type the Yes / No counts of each value for up to 3 attributes (leave unused values at 0 0). Every exam step appears below.',
    say_tg: '3 attributes varaikkum ovvoru value-oda Yes / No counts type pannunga (use pannaadha values-a 0 0-la vidunga). Exam steps ellam keezha varum.',
    widget(el){
      const DEF = [['Outlook', [['Sunny', 2, 3], ['Overcast', 4, 0], ['Rain', 3, 2]]], ['Humidity', [['High', 3, 4], ['Normal', 6, 1], ['', 0, 0]]], ['Wind', [['Weak', 6, 2], ['Strong', 3, 3], ['', 0, 0]]]];
      el.innerHTML = `<div class="calcin">${DEF.map(([an, vs], i) => `<label>${L2('Attribute', 'Attribute')} ${i + 1}<input data-k="n${i}" value="${an}"></label>${vs.map(([v, y, n], j) => `<label>${L2('value', 'value')}<input data-k="v${i}${j}" value="${v}" style="width:7em"></label><label>Yes<input type="number" min="0" step="1" data-k="y${i}${j}" value="${y}"></label><label>No<input type="number" min="0" step="1" data-k="o${i}${j}" value="${n}"></label>`).join('')}`).join('<br>')}</div><div class="zv"></div><div class="mlwork"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`), num = k => Math.max(0, Math.floor(+g(k).value || 0));
      const go = () => {
        const atts = [0, 1, 2].map(i => ({ name: (g('n' + i).value || `A${i + 1}`).trim(), parts: [0, 1, 2].map(j => ({ v: (g(`v${i}${j}`).value || `v${j + 1}`).trim(), c: [num(`y${i}${j}`), num(`o${i}${j}`)] })).filter(p => sum(p.c) > 0) })).filter(a => a.parts.length);
        const box = el.querySelector('.mlwork'), zv = el.querySelector('.zv');
        if (!atts.length){ box.innerHTML = `<p>${L2('Type some counts.', 'Konjam counts type pannunga.')}</p>`; zv.innerHTML = ''; return; }
        const tot = atts[0].parts.reduce((a, p) => [a[0] + p.c[0], a[1] + p.c[1]], [0, 0]), N = sum(tot);
        const bad = atts.filter(a => { const t = a.parts.reduce((s, p) => [s[0] + p.c[0], s[1] + p.c[1]], [0, 0]); return t[0] !== tot[0] || t[1] !== tot[1]; });
        let h = bad.length ? `<div class="warn">${L2(`The counts of ${bad.map(a => a.name).join(', ')} do not add up to [${tot[0]} Yes, ${tot[1]} No] (taken from ${atts[0].name}). Every example must fall into exactly one value of every attribute.`, `${bad.map(a => a.name).join(', ')}-oda counts [${tot[0]} Yes, ${tot[1]} No]-ku (${atts[0].name}-la irundhu) add aagala. Ovvoru example-um ovvoru attribute-layum sariyaa oru value-la vizhanum.`)}</div>` : '';
        h += `<ol class="mh-steps">`;
        const res = atts.map(a => {
          const rows = a.parts.map(p => { const m = p.c[0] > p.c[1] ? 'Yes' : 'No', tie = p.c[0] === p.c[1]; return { p, m, tie, e: sum(p.c) - Math.max(p.c[0], p.c[1]) }; });
          return { a, rows, E: sum(rows.map(r => r.e)) };
        });
        res.forEach(r => {
          h += `<li><div class="mh-st">${L2(`Attribute <b>${escH(r.a.name)}</b>: one rule per value`, `Attribute <b>${escH(r.a.name)}</b>: ovvoru value-kkum oru rule`)}</div>${r.rows.map(q => `<div class="mh-sm">${tex(`\\text{${escH(q.p.v)}}:\\ [${q.p.c[0]}\\,Y, ${q.p.c[1]}\\,N] \\to \\text{${q.m}}${q.tie ? '^{*}' : ''},\\quad e = ${sum(q.p.c)} - ${Math.max(q.p.c[0], q.p.c[1])} = ${q.e}`)}</div>`).join('')}<div class="mh-sm">${tex(`E(\\text{${escH(r.a.name)}}) = ${r.rows.map(q => q.e).join(' + ')} = ${r.E}`)}</div></li>`;
        });
        const minE = Math.min(...res.map(r => r.E)), winners = res.filter(r => r.E === minE), best = winners[0];
        h += `<li><div class="mh-st">${L2('Choose the attribute with the fewest errors:', 'Kammi errors attribute-a choose pannunga:')}</div><div class="mh-sm">${tex(`\\min(${res.map(r => r.E).join(', ')}) = ${minE}`)}</div>${winners.length > 1 ? `<div class="mh-sm">${L2(`Tie between ${winners.map(w => escH(w.a.name)).join(' and ')}: break it by a fixed rule (first in the list) → <b>${escH(best.a.name)}</b>. Say this in the exam.`, `${winners.map(w => escH(w.a.name)).join(', ')} naduvula tie: fixed rule-aal break (list-la first) → <b>${escH(best.a.name)}</b>. Exam-la idha sollunga.`)}</div>` : ''}</li>`;
        const base = N - Math.max(tot[0], tot[1]);
        h += `<li><div class="mh-st">${L2('Final rule, accuracy, and the ZeroR baseline:', 'Final rule, accuracy, ZeroR baseline:')}</div><div class="mh-sm">${best.rows.map(q => `IF ${escH(best.a.name)} = ${escH(q.p.v)} THEN ${q.m}`).join('<br>')}</div><div class="mh-sm">${tex(`\\text{acc} = 1 - \\tfrac{${minE}}{${N}} = ${f3(1 - minE / N)},\\qquad \\text{ZeroR: } 1 - \\tfrac{${base}}{${N}} = ${f3(1 - base / N)}`)}</div></li></ol>`;
        h += `<p class="stepinfo">${L2('* = a class tie; either class gives the same errors. This calculator writes "No" (alphabetical), like our Python.', '* = class tie; endha class-um same errors. Indha calculator "No" ezhudhum (alphabetical), namma Python maadhiri.')}</p>`;
        box.innerHTML = h;
        const gain = (base - minE) / N, z = gain >= 0.05 ? 'ok' : gain > 0 ? 'mid' : 'bad';
        zv.innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>${escH(best.a.name)}</b> beats ZeroR by ${base - minE} example(s) (${f3(gain)} in accuracy): a useful one-attribute rule.`, `✅ <b>${escH(best.a.name)}</b> ZeroR-a ${base - minE} example(s) (accuracy-la ${f3(gain)}) beat pannudhu: useful one-attribute rule.`)
          : z === 'mid' ? L2(`⚠ <b>${escH(best.a.name)}</b> is only slightly better than ZeroR.`, `⚠ <b>${escH(best.a.name)}</b> ZeroR-a vida konjam dhaan better.`)
          : L2('❌ No attribute beats ZeroR: on this data one attribute tells you nothing more than the majority class.', '❌ Endha attribute-um ZeroR-a beat pannala: indha data-la majority class-a vida oru attribute edhuvum solla maattenguthu.')}</div>`;
      };
      el.querySelectorAll('input').forEach(i => i.addEventListener('input', go));
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EX1 = `data = [("Sunny", "No"), ("Sunny", "No"), ("Overcast", "Yes"), ("Rain", "Yes"),
        ("Rain", "Yes"), ("Rain", "No"), ("Overcast", "Yes"), ("Sunny", "No"),
        ("Sunny", "Yes"), ("Rain", "Yes"), ("Sunny", "Yes"), ("Overcast", "Yes"),
        ("Overcast", "Yes"), ("Rain", "No")]

counts = {}
for value, label in data:
    if value not in counts:
        counts[value] = {}
    counts[value][label] = counts[value].get(label, 0) + 1
print(counts)

total = 0
for value in counts:
    c = counts[value]
    best = max(sorted(c), key=c.get)
    errors = sum(c.values()) - c[best]
    total = total + errors
    print(f"{value}: {c} -> predict {best}, errors {errors}")
print("Total errors for Outlook:", total, "out of", len(data))`;
const EX2 = `${PY_DATA}

${PY_ONER}

best = one_r(rows, ["Outlook", "Temp", "Humidity", "Wind"], "Play")
print("OneR chooses:", best[0])
print("Rule:", best[1])
print(f"Training errors: {best[2]}/{len(rows)}, accuracy {1 - best[2] / len(rows):.3f}")`;
const EX3 = `def majority(labels):
    return max(sorted(set(labels)), key=labels.count)

${PY_BUCKETS}

temp = [85, 80, 83, 70, 68, 65, 64, 72, 69, 75, 75, 72, 81, 71]
play = ["No", "No", "Yes", "Yes", "Yes", "No", "Yes",
        "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"]

raw = make_buckets(temp, play, 3)
print("Raw buckets (B = 3):")
for b in raw:
    print("  ", [v for v, _ in b], "->", majority([c for _, c in b]))
final = merge(raw)
cuts = [(final[i][-1][0] + final[i + 1][0][0]) / 2 for i in range(len(final) - 1)]
errors = 0
for b in final:
    labs = [c for _, c in b]
    errors = errors + len(labs) - labs.count(majority(labs))
print("After merging:", len(final), "buckets, cut points", cuts)
print("Rule: temp <=", cuts[0], "->", majority([c for _, c in final[0]]),
      "| temp >", cuts[0], "->", majority([c for _, c in final[1]]))
print("Training errors:", errors, "of", len(temp))`;
const EX4 = `import pandas as pd
import matplotlib.pyplot as plt

${PY_DATA}
df = pd.DataFrame(data, columns=cols)

errors = {}
for a in cols[:-1]:
    table = pd.crosstab(df[a], df["Play"])
    print(table)
    print()
    errors[a] = int((table.sum(axis=1) - table.max(axis=1)).sum())

print("Errors:", errors)
best = min(errors, key=errors.get)
print("OneR attribute:", best)
rule = pd.crosstab(df[best], df["Play"]).idxmax(axis=1)
print(rule.to_dict())

plt.bar(list(errors.keys()), list(errors.values()),
        color=["#d97706" if a == best else "#2e44b8" for a in errors])
plt.axhline(5, color="red", linestyle="--", label="ZeroR (always Yes): 5 errors")
plt.ylabel("training errors (of 14)")
plt.title("OneR error count of each attribute")
plt.legend()
plt.show()`;
const EX5 = `from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

def majority(labels):
    return max(sorted(set(labels)), key=labels.count)

${PY_BUCKETS}

iris = load_iris()
X = iris.data
y = [str(iris.target_names[t]) for t in iris.target]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0)

# OneR with buckets (B = 6, as Holte) on each of the 4 numeric attributes
best = None
for j, name in enumerate(iris.feature_names):
    final = merge(make_buckets(list(X_tr[:, j]), y_tr, 6))
    cuts = [round(float(final[i][-1][0] + final[i + 1][0][0]) / 2, 2) for i in range(len(final) - 1)]
    classes = [majority([c for _, c in b]) for b in final]
    err = sum(len(b) - [c for _, c in b].count(majority([c for _, c in b])) for b in final)
    print(f"{name}: {len(final)} buckets, training errors {err}/{len(y_tr)}")
    if best is None or err < best[3]:
        best = (j, cuts, classes, err)

j, cuts, classes, err = best
def one_r_predict(x):
    k = sum(x[j] > c for c in cuts)
    return classes[k]

print("OneR uses:", iris.feature_names[j], "cuts", cuts, "->", classes)
test_ok = sum(one_r_predict(x) == t for x, t in zip(X_te, y_te))
print(f"OneR   train {1 - err / len(y_tr):.3f}   test {test_ok / len(y_te):.3f}")

stump = DecisionTreeClassifier(max_depth=1, random_state=0).fit(X_tr, y_tr)
print(f"Stump  train {stump.score(X_tr, y_tr):.3f}   test {stump.score(X_te, y_te):.3f}")
print("Stump question:", iris.feature_names[stump.tree_.feature[0]], "<=", round(stump.tree_.threshold[0], 2))`;

const EXAMPLES = [
  { t: 'Count one attribute with a dictionary', kind: 'Data written in the code',
    say: 'The (Outlook, Play) pairs of the 14 days are <b>written into the code</b>. A dictionary of dictionaries counts the classes of each value; then each value predicts its majority and we add the mistakes. Press <b>Trace step by step</b> and watch <code>counts</code> fill up.',
    say_tg: '14 days-oda (Outlook, Play) pairs <b>code-laye ezhudhirukku</b>. Dictionary-kulla dictionary ovvoru value-oda classes-a ennum; appuram ovvoru value-um adhoda majority-a predict pannum, mistakes-a add pannrom. <b>Trace step by step</b> press panni <code>counts</code> fill aagradha paarunga.',
    code: EX1,
    vars: [['data', 'the 14 (Outlook, Play) pairs', 'written in the code', 'the Outlook and Play columns'], ['counts', 'value → {class → how many}', 'counts[value][label] += 1 for every pair', "{'Sunny': {'No': 3, 'Yes': 2}, …}"], ['c', 'the class counts of one value', 'counts[value]', 'n<sub>v,c</sub>'], ['best', 'the majority class of the value', '<code>max(sorted(c), key=c.get)</code>', 'ĉ(v): No, Yes, Yes'], ['errors', 'mistakes for this value', 'sum(c.values()) − c[best]', 'e(v): 2, 0, 2'], ['total', 'mistakes of the whole attribute', 'adds every errors', 'E(Outlook) = 4']],
    vars_tg: [['14 (Outlook, Play) pairs', 'code-la ezhudhirukku'], ['value → {class → evlo}', 'ovvoru pair-kkum counts[value][label] += 1'], ['oru value-oda class counts', 'counts[value]'], ['value-oda majority class', '<code>max(sorted(c), key=c.get)</code>'], ['indha value-oda mistakes', 'sum(c.values()) − c[best]'], ['mottha attribute-oda mistakes', 'ovvoru errors-ayum add pannum']],
    help: { problem: 'Count the classes of each Outlook value and find the total number of errors of the Outlook rule.',
      formulas: [[R`e(v) = n_v - \max_c n_{v,c},\quad E = \sum_v e(v)`, L2s('errors of a value and of the attribute', 'value-oda, attribute-oda errors')]],
      steps: [['Sunny: 3 No, 2 Yes.', R`\to \text{No},\ e = 5 - 3 = 2`], ['Overcast: 4 Yes.', R`\to \text{Yes},\ e = 0`], ['Rain: 3 Yes, 2 No.', R`\to \text{Yes},\ e = 2`], ['Total.', R`E = 2 + 0 + 2 = 4`]],
      answer: 'Total errors for Outlook: 4 out of 14.',
      tg: { problem: 'Ovvoru Outlook value-oda classes-a ennu, Outlook rule-oda mottha errors kandupidinga.',
        steps: ['Sunny: 3 No, 2 Yes.', 'Overcast: 4 Yes.', 'Rain: 3 Yes, 2 No.', 'Total.'],
        answer: 'Outlook-oda mottha errors: 14-la 4.' } } },

  { t: 'one_r from scratch on Play Tennis', kind: 'Data written in the code',
    say: 'The whole table is written into the code as dictionaries. <code>one_r</code> builds the rule of every attribute, prints its errors and keeps the best (strict <code>&lt;</code>, so Outlook wins the tie with Humidity). If the step tracer stops (1500 steps), press <b>Run</b>.',
    say_tg: 'Mottha table-um dictionaries-aa code-la ezhudhirukku. <code>one_r</code> ovvoru attribute-oda rule-ayum kattum, adhoda errors print pannum, best-a vechukkum (strict <code>&lt;</code>, so Humidity-oda tie-la Outlook jeyikkum). Step tracer (1500 steps) nirutthinaa <b>Run</b> press pannunga.',
    code: EX2,
    vars: [['rows', 'the 14 days, each a dictionary', '<code>dict(zip(cols, d))</code>', 'the training table'], ['a', 'the attribute being scored', 'the outer loop', 'A'], ['v', 'one value of a', '<code>sorted(set(r[a] for r in rows))</code>', 'v'], ['labels', 'Play of the days with r[a] == v', 'list comprehension', 'S<sub>A=v</sub>'], ['m', 'majority class of labels', 'majority(labels)', 'ĉ(v)'], ['errors', 'running total for attribute a', 'adds len(labels) − labels.count(m)', 'E(A): 4, 5, 4, 5'], ['best', '(attribute, rule, errors) with the fewest errors so far', 'replaced only if errors &lt; best[2]', "('Outlook', …, 4)"]],
    vars_tg: [['14 days, ovvonnum oru dictionary', '<code>dict(zip(cols, d))</code>'], ['score aagura attribute', 'veliya loop'], ['a-oda oru value', '<code>sorted(set(r[a] for r in rows))</code>'], ['r[a] == v irukura days-oda Play', 'list comprehension'], ['labels-oda majority class', 'majority(labels)'], ['attribute a-ku running total', 'len(labels) − labels.count(m) add pannum'], ['ippo varaikkum kammi errors (attribute, rule, errors)', 'errors &lt; best[2]-na mattum replace']],
    help: { problem: 'Run OneR on the 14 days with the 4 attributes and report the rule and its training accuracy.',
      formulas: [[R`A^{*} = \arg\min_A \sum_v \big(n_v - \max_c n_{v,c}\big)`, L2s('OneR', 'OneR')]],
      steps: [['Outlook.', R`E = 4`], ['Temp.', R`E = 5`], ['Humidity.', R`E = 4 \ (\text{not} < 4)`], ['Wind.', R`E = 5`], ['Result.', R`\text{Outlook},\ \ 1 - \tfrac{4}{14} = 0.714`]],
      answer: "OneR chooses Outlook: {'Overcast': 'Yes', 'Rain': 'Yes', 'Sunny': 'No'}, 4/14 errors, accuracy 0.714.",
      tg: { problem: '4 attributes-oda 14 days-la OneR run panni rule-um training accuracy-um sollunga.',
        steps: ['Outlook.', 'Temp.', 'Humidity.', 'Wind.', 'Result.'],
        answer: "OneR Outlook-a choose pannum: {'Overcast': 'Yes', 'Rain': 'Yes', 'Sunny': 'No'}, 4/14 errors, accuracy 0.714." } } },

  { t: 'Buckets for a numeric attribute (Temperature)', kind: 'Data written in the code',
    say: 'Temperature is a number. <code>make_buckets</code> sorts the (value, class) pairs and closes a bucket when its majority class has at least B = 3 examples and the next example has another class and value. <code>merge</code> joins neighbours with the same majority. Trace it and watch <code>cur</code> grow and reset.',
    say_tg: 'Temperature oru number. <code>make_buckets</code> (value, class) pairs-a sort panni, bucket-oda majority class-la kuraindhadhu B = 3 examples vandhu, adutha example vera class, vera value-aa irundhaa bucket-a close pannum. <code>merge</code> same majority irukura pakkatthu buckets-a serkkum. Trace panni <code>cur</code> valarndhu reset aagradha paarunga.',
    code: EX3,
    vars: [['pairs', '(temperature, class) sorted by temperature', '<code>sorted(zip(values, labels))</code>', '64Y 65N 68Y …'], ['cur', 'the bucket being filled', 'append each pair; reset after closing', 'e.g. [64, 65, 68, 69, 70]'], ['m', 'majority class of cur', 'majority(labs)', 'Yes'], ['nxt', 'the next pair (or None at the end)', 'pairs[i + 1]', 'closing test'], ['raw', 'buckets before merging', 'make_buckets(temp, play, 3)', '3 buckets: Yes, Yes, No'], ['final', 'buckets after merging', 'merge(raw)', '2 buckets'], ['cuts', 'boundaries halfway between buckets', '(last of one + first of next) / 2', '77.5'], ['errors', 'training mistakes of the rule', 'adds len − majority count per bucket', '3 + 2 = 5']],
    vars_tg: [['temperature vechu sort aana (temperature, class)', '<code>sorted(zip(values, labels))</code>'], ['fill aagura bucket', 'ovvoru pair-ayum append; close aanaa reset'], ['cur-oda majority class', 'majority(labs)'], ['adutha pair (kadaisila None)', 'pairs[i + 1]'], ['merge-ku munnaadi buckets', 'make_buckets(temp, play, 3)'], ['merge-ku appuram buckets', 'merge(raw)'], ['buckets naduvula ellai', '(onnoda kadaisi + adhoda first) / 2'], ['rule-oda training mistakes', 'ovvoru bucket-kkum len − majority count add']],
    help: { problem: 'Bucket the temperatures with B = 3, merge, and find the rule and its errors.',
      formulas: [[R`t = \tfrac{x_i + x_{i+1}}{2}`, L2s('cut point between two buckets', 'rendu buckets naduvula cut point')]],
      steps: [['Bucket 1.', R`[64 \dots 70]:\ 4Y, 1N \to Y`], ['Bucket 2.', R`[71 \dots 75]:\ 3Y, 2N \to Y`], ['Bucket 3 (rest).', R`[80 \dots 85]:\ 2Y, 2N \to N`], ['Merge 1 + 2, cut.', R`\tfrac{75 + 80}{2} = 77.5`], ['Errors.', R`3 + 2 = 5`]],
      answer: 'temp ≤ 77.5 → Yes, temp > 77.5 → No; 5 training errors.',
      tg: { problem: 'B = 3-oda temperatures-a bucket panni, merge panni, rule-um errors-um kandupidinga.',
        steps: ['Bucket 1.', 'Bucket 2.', 'Bucket 3 (meedhi).', '1 + 2 merge, cut.', 'Errors.'],
        answer: 'temp ≤ 77.5 → Yes, temp > 77.5 → No; 5 training errors.' } } },

  { t: 'The error table with pandas crosstab', kind: 'Library: pandas + matplotlib',
    say: 'With <b>pandas</b>, <code>pd.crosstab(df[a], df["Play"])</code> gives the value × class count table in one line. Errors of each row = row total − row maximum. A <b>bar chart</b> compares the attributes with the ZeroR line. (pandas and matplotlib take a few seconds to load the first time.)',
    say_tg: '<b>pandas</b>-la <code>pd.crosstab(df[a], df["Play"])</code> oru line-la value × class count table kudukkum. Ovvoru row errors = row total − row maximum. <b>Bar chart</b> attributes-a ZeroR line-oda compare pannum. (Modhal thadava pandas, matplotlib load aaga sila seconds aagum.)',
    code: EX4,
    vars: [['df', 'the 14 days as a DataFrame', 'pd.DataFrame(data, columns=cols)', 'the table'], ['a', 'attribute name', 'loop over cols[:-1]', 'A'], ['table', 'value × class counts', 'pd.crosstab(df[a], df["Play"])', 'n<sub>v,c</sub>'], ['table.sum(axis=1) − table.max(axis=1)', 'errors of each value', 'row total − row max', 'e(v)'], ['errors', 'attribute → total errors', '.sum() of the rows', '{Outlook: 4, Temp: 5, Humidity: 4, Wind: 5}'], ['best', 'attribute with the fewest errors', 'min(errors, key=errors.get) (first on a tie)', 'Outlook'], ['rule', 'value → majority class', 'crosstab(...).idxmax(axis=1)', 'Overcast→Yes, Rain→Yes, Sunny→No']],
    vars_tg: [['14 days DataFrame-aa', 'pd.DataFrame(data, columns=cols)'], ['attribute peyar', 'cols[:-1] mela loop'], ['value × class counts', 'pd.crosstab(df[a], df["Play"])'], ['ovvoru value-oda errors', 'row total − row max'], ['attribute → mottha errors', 'rows-oda .sum()'], ['kammi errors attribute', 'min(errors, key=errors.get) (tie-na first)'], ['value → majority class', 'crosstab(...).idxmax(axis=1)']],
    help: { problem: 'Use pandas to build the error table of all four attributes and draw it.',
      formulas: [[R`e(v) = \textstyle\sum_c n_{v,c} - \max_c n_{v,c}`, L2s('row total minus row maximum', 'row total minus row maximum')]],
      steps: [['Outlook crosstab: rows Overcast [0, 4], Rain [2, 3], Sunny [3, 2] (No, Yes).', R`0 + 2 + 2 = 4`], ['Temp: Cool [1, 3], Hot [2, 2], Mild [2, 4].', R`1 + 2 + 2 = 5`], ['Humidity: High [4, 3], Normal [1, 6].', R`3 + 1 = 4`], ['Wind: Strong [3, 3], Weak [2, 6].', R`3 + 2 = 5`], ['min keeps the first of the tie.', R`\text{Outlook}`]],
      answer: "Errors {'Outlook': 4, 'Temp': 5, 'Humidity': 4, 'Wind': 5}; OneR attribute Outlook.",
      tg: { problem: 'pandas vechu naalu attributes-oda error table kattu, adha varainjukaattu.',
        steps: ['Outlook crosstab: rows Overcast [0, 4], Rain [2, 3], Sunny [3, 2] (No, Yes).', 'Temp: Cool [1, 3], Hot [2, 2], Mild [2, 4].', 'Humidity: High [4, 3], Normal [1, 6].', 'Wind: Strong [3, 3], Weak [2, 6].', 'Tie-la min first-a vechukkum.'],
        answer: "Errors {'Outlook': 4, 'Temp': 5, 'Humidity': 4, 'Wind': 5}; OneR attribute Outlook." } } },

  { t: 'Real flowers: OneR vs a decision stump, with a train/test split', kind: 'Library: scikit-learn',
    say: 'The <b>iris</b> data: 150 flowers, 4 measurements, 3 species. We split 70 % / 30 %, run OneR with buckets (B = 6) on the training flowers and compare with scikit-learn\'s <b>decision stump</b> <code>DecisionTreeClassifier(max_depth=1)</code>. This program is too long for the step tracer: press <b>Run</b>.',
    say_tg: '<b>Iris</b> data: 150 flowers, 4 measurements, 3 species. 70 % / 30 % split panni, training flowers-la buckets (B = 6)-oda OneR run panni, scikit-learn <b>decision stump</b> <code>DecisionTreeClassifier(max_depth=1)</code>-oda compare pannrom. Step tracer-ku indha program romba periyadhu: <b>Run</b> press pannunga.',
    code: EX5,
    vars: [['X, y', '150 flowers: 4 numbers each, and the species name', 'load_iris()', 'N = 150'], ['X_tr, X_te', '105 training and 45 test flowers', 'train_test_split(test_size=0.3, random_state=0)', 'train / test split'], ['final', 'merged buckets of one attribute', 'merge(make_buckets(..., 6))', 'Holte\'s B = 6'], ['err', 'training errors of that attribute', 'sum of (bucket size − majority count)', 'E(A)'], ['best', '(attribute, cuts, classes, errors) of the winner', 'kept when err &lt; best[3]', 'petal length, 6 errors'], ['test_ok', 'test flowers OneR gets right', 'one_r_predict on X_te', '41 of 45'], ['stump', 'a depth-1 binary tree', 'DecisionTreeClassifier(max_depth=1)', 'petal width ≤ 0.75']],
    vars_tg: [['150 flowers: ovvonnukkum 4 numbers, species peyar', 'load_iris()'], ['105 training, 45 test flowers', 'train_test_split(test_size=0.3, random_state=0)'], ['oru attribute-oda merge aana buckets', 'merge(make_buckets(..., 6))'], ['andha attribute-oda training errors', '(bucket size − majority count)-oda sum'], ['jeyichadhu (attribute, cuts, classes, errors)', 'err &lt; best[3]-na vechukkum'], ['OneR correct-aa sollura test flowers', 'X_te-la one_r_predict'], ['depth-1 binary tree', 'DecisionTreeClassifier(max_depth=1)']],
    help: { problem: 'Compare OneR (buckets, B = 6) with a depth-1 decision tree on iris, using 105 training and 45 test flowers.',
      formulas: [[R`\text{acc}_{test} = \tfrac{\#\text{correct}}{45}`, L2s('test accuracy', 'test accuracy')]],
      steps: [['Training errors of each attribute: sepal length 27, sepal width 46, petal length 6, petal width 11.', R`\min = 6 \Rightarrow \text{petal length}`], ['Rule on petal length.', R`\le 2.35 \to \text{setosa},\ \le 5.05 \to \text{versicolor},\ > 5.05 \to \text{virginica}`], ['OneR accuracy.', R`\text{train } \tfrac{99}{105} = 0.943,\quad \text{test } \tfrac{41}{45} = 0.911`], ['Stump: one binary question, two leaves for three classes.', R`\text{train } 0.695,\quad \text{test } \tfrac{27}{45} = 0.600`], ['Why: the stump can never predict the third species.', R`0.911 - 0.600 = 0.311`]],
      answer: 'OneR (petal length, 3 buckets): test 0.911. Decision stump: test 0.600.',
      tg: { problem: 'Iris-la 105 training, 45 test flowers vechu OneR (buckets, B = 6)-a depth-1 decision tree-oda compare pannunga.',
        steps: ['Ovvoru attribute training errors: sepal length 27, sepal width 46, petal length 6, petal width 11.', 'Petal length mela rule.', 'OneR accuracy.', 'Stump: oru binary question, moonu classes-ku rendu leaves.', 'Yen: stump moonaavadhu species-a eppovum predict pannaadhu.'],
        answer: 'OneR (petal length, 3 buckets): test 0.911. Decision stump: test 0.600.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `labels = ["Yes", "No", "Yes", "Yes", "No"]
m = max(sorted(set(labels)), key=labels.count)
print(m, len(labels) - labels.count(m))`, opts: ['Yes 2', 'Yes 3', 'No 2'], ans: 'Yes 2',
    why: 'Yes appears 3 times, No 2 times, so the majority is Yes. The errors are the labels that are not Yes: 5 − 3 = 2.',
    why_tg: 'Yes 3 thadava, No 2 thadava, so majority Yes. Errors = Yes illaadha labels: 5 − 3 = 2.' },
  { lv: 'b', code: `labels = ["Yes", "No", "No", "Yes"]
print(max(sorted(set(labels)), key=labels.count))`, opts: ['No', 'Yes', 'Yes No'], ans: 'No',
    why: 'A 2–2 tie. sorted gives ["No", "Yes"], and max returns the FIRST item with the largest count: No. That is our fixed tie-break.',
    why_tg: '2–2 tie. sorted ["No", "Yes"] kudukkum, max periya count irukura FIRST item-a return pannum: No. Adhu dhaan namma fixed tie-break.' },
  { lv: 'b', code: `rows = [{"Outlook": "Sunny"}, {"Outlook": "Rain"}, {"Outlook": "Overcast"}, {"Outlook": "Sunny"}]
print(sorted(set(r["Outlook"] for r in rows)))`, opts: ["['Overcast', 'Rain', 'Sunny']", "['Sunny', 'Rain', 'Overcast']", "['Sunny', 'Rain', 'Overcast', 'Sunny']"], ans: "['Overcast', 'Rain', 'Sunny']",
    why: 'set removes the repeated Sunny; sorted puts the strings in alphabetical order. This is the order in which one_r visits the values.',
    why_tg: 'set repeat aana Sunny-a remove pannum; sorted strings-a alphabetical order-la vekkum. one_r values-a indha order-la dhaan paakkum.' },
  { lv: 'a', code: `errors = {"Outlook": 4, "Temp": 5, "Humidity": 4, "Wind": 5}
print(min(errors, key=errors.get))`, opts: ['Outlook', 'Humidity', '4'], ans: 'Outlook',
    why: 'min returns a key (not the value). Outlook and Humidity both have 4; min keeps the first one it meets, Outlook (dictionaries keep insertion order).',
    why_tg: 'min oru key-a return pannum (value illa). Outlook, Humidity rendukkum 4; min modhalla paakkuradha vechukkum, Outlook (dictionaries insertion order-a vechukkum).' },
  { lv: 'a', code: `rule = {"Sunny": "No", "Overcast": "Yes", "Rain": "Yes"}
test = ["Sunny", "Foggy", "Rain"]
print([rule.get(v, "Yes") for v in test])`, opts: ["['No', 'Yes', 'Yes']", "['No', 'No', 'Yes']", 'KeyError'], ans: "['No', 'Yes', 'Yes']",
    why: '"Foggy" is not a key of rule, so .get returns the default "Yes" instead of raising KeyError. This is how an unseen value is handled.',
    why_tg: '"Foggy" rule-la key illa, so .get KeyError podaama default "Yes" return pannum. Paakkaadha value-a ippadi dhaan handle pannrom.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: `Outlook on Play Tennis: Sunny [2 Yes, 3 No], Overcast [4 Yes, 0 No], Rain [3 Yes, 2 No]. How many training errors does the OneR rule for Outlook make?`, ans: 4, tol: 0.01, unit: 'errors', hint: 'Each value predicts its majority; its errors are the smaller count. Add over the three values.',
    steps: [['Sunny → No.', R`e = 5 - 3 = 2`], ['Overcast → Yes.', R`e = 4 - 4 = 0`], ['Rain → Yes.', R`e = 5 - 3 = 2`], ['Total.', R`E = 2 + 0 + 2 = 4`]], answer: '4 errors',
    trap: v => Math.abs(v - 10) < 0.01 ? 'You counted the correct days (3 + 4 + 3 = 10). Errors are the days the rule gets WRONG: 14 − 10 = 4.' : '',
    tg: { q: `Play Tennis-la Outlook: Sunny [2 Yes, 3 No], Overcast [4 Yes, 0 No], Rain [3 Yes, 2 No]. Outlook OneR rule evlo training errors pannum?`, hint: 'Ovvoru value-um adhoda majority-a predict pannum; errors = chinna count. Moonu values-ayum add pannunga.', steps: ['Sunny → No.', 'Overcast → Yes.', 'Rain → Yes.', 'Total.'], answer: '4 errors', trap: 'Neenga correct days-a (3 + 4 + 3 = 10) ennirukkeenga. Errors = rule THAPPAA sollura days: 14 − 10 = 4.' } },
  { lv: 'b', q: `Humidity: High [3 Yes, 4 No], Normal [6 Yes, 1 No]. What is the <b>error rate</b> of its OneR rule on the 14 days?`, ans: 0.286, tol: 0.002, unit: '', hint: 'Errors = 3 + 1. Error rate = errors ÷ 14.',
    steps: [['High → No, Normal → Yes.', R`e = 3,\ e = 1`], ['Total.', R`E = 4`], ['Rate.', R`\tfrac{4}{14} = 0.286`]], answer: '0.286 (accuracy 0.714)',
    trap: v => Math.abs(v - 0.714) < 0.002 ? 'That is the accuracy. The error rate is 1 − 0.714 = 0.286.' : '',
    tg: { q: `Humidity: High [3 Yes, 4 No], Normal [6 Yes, 1 No]. 14 days-la adhoda OneR rule-oda <b>error rate</b> enna?`, hint: 'Errors = 3 + 1. Error rate = errors ÷ 14.', steps: ['High → No, Normal → Yes.', 'Total.', 'Rate.'], answer: '0.286 (accuracy 0.714)', trap: 'Adhu accuracy. Error rate = 1 − 0.714 = 0.286.' } },
  { lv: 'b', q: `Wind: Weak [6 Yes, 2 No], Strong [3 Yes, 3 No]. Find the total errors of the Wind rule. (Strong is a tie.)`, ans: 5, tol: 0.01, unit: 'errors', hint: 'Whatever the tie value predicts, it is wrong on half of its 6 days.',
    steps: [['Weak → Yes.', R`e = 8 - 6 = 2`], ['Strong: tie, either class.', R`e = 6 - 3 = 3`], ['Total.', R`E = 2 + 3 = 5`]], answer: '5 errors (the same as ZeroR)',
    tg: { q: `Wind: Weak [6 Yes, 2 No], Strong [3 Yes, 3 No]. Wind rule-oda mottha errors kandupidinga. (Strong tie.)`, hint: 'Tie value enna predict pannaalum, adhoda 6 days-la paadhi thappu.', steps: ['Weak → Yes.', 'Strong: tie, endha class-um.', 'Total.'], answer: '5 errors (ZeroR alavu)' } },
  { lv: 'a', q: `The Outlook sensor failed on D1 and D2 (both Play = No), so their Outlook is "?". With "?" as its own value: ? [0, 2], Sunny [2, 1], Overcast [4, 0], Rain [3, 2]. Total errors?`, ans: 3, tol: 0.01, unit: 'errors', hint: 'Treat "?" as a value; count the minority in each of the four groups.',
    steps: [['? → No.', R`e = 0`], ['Sunny → Yes.', R`e = 1`], ['Overcast → Yes.', R`e = 0`], ['Rain → Yes.', R`e = 2`], ['Total.', R`E = 0 + 1 + 0 + 2 = 3`]], answer: '3 errors',
    tg: { q: `D1, D2 days-la (rendum Play = No) Outlook sensor fail aachu, so avanga Outlook "?". "?"-a thani value-aa: ? [0, 2], Sunny [2, 1], Overcast [4, 0], Rain [3, 2]. Mottha errors?`, hint: '"?"-a oru value-aa eduthukkonga; naalu groups-layum minority-a ennunga.', steps: ['? → No.', 'Sunny → Yes.', 'Overcast → Yes.', 'Rain → Yes.', 'Total.'], answer: '3 errors' } },
  { lv: 'a', q: `Numeric Temperature with B = 3 gives the buckets [64 … 70] Yes, [71 … 75] Yes, [80 … 85] No. After merging, where is the cut point?`, ans: 77.5, tol: 0.01, unit: '°F', hint: 'The two Yes buckets merge. The cut is halfway between the last value of the merged bucket and the first value of the next one.',
    steps: [['Merge the two Yes buckets.', R`[64 \dots 75] \to \text{Yes}`], ['Neighbouring values.', R`75 \text{ and } 80`], ['Midpoint.', R`\tfrac{75 + 80}{2} = 77.5`]], answer: '77.5',
    trap: v => Math.abs(v - 70.5) < 0.01 ? '70.5 is the cut between the raw buckets 1 and 2; they merge because both say Yes.' : '',
    tg: { q: `B = 3-oda numeric Temperature buckets: [64 … 70] Yes, [71 … 75] Yes, [80 … 85] No. Merge-ku appuram cut point enga?`, hint: 'Rendu Yes buckets merge aagum. Cut = merge aana bucket-oda kadaisi value-kkum adutha bucket first value-kkum naduvula.', steps: ['Rendu Yes buckets-a merge.', 'Pakkatthu values.', 'Midpoint.'], answer: '77.5', trap: '70.5 raw buckets 1, 2 naduvula cut; rendum Yes solradhaala merge aagum.' } },
  { lv: 'b', q: `The OneR rule (Outlook: Sunny → No, Overcast → Yes, Rain → Yes) is tested on 5 new days: (Sunny, No), (Rain, Yes), (Overcast, Yes), (Sunny, No), (Rain, No). What is its test accuracy?`, ans: 0.8, tol: 0.001, unit: '', hint: 'Apply the rule to each day and compare with the true class.',
    steps: [['Sunny → No ✓, Rain → Yes ✓, Overcast → Yes ✓, Sunny → No ✓.', R`4 \text{ correct}`], ['Rain → Yes, but the day was No ✗.', R`1 \text{ wrong}`], ['Accuracy.', R`\tfrac45 = 0.8`]], answer: '0.8',
    tg: { q: `OneR rule (Outlook: Sunny → No, Overcast → Yes, Rain → Yes) 5 pudhu days-la test aagudhu: (Sunny, No), (Rain, Yes), (Overcast, Yes), (Sunny, No), (Rain, No). Test accuracy enna?`, hint: 'Ovvoru day-kkum rule apply panni unmaiyaana class-oda compare pannunga.', steps: ['Sunny → No ✓, Rain → Yes ✓, Overcast → Yes ✓, Sunny → No ✓.', 'Rain → Yes, aana day No ✗.', 'Accuracy.'], answer: '0.8' } },
];

/* ---------- Practice C: fill the working ---------- */
const FILL = [
  { lv: 'b', t: 'The error count of Temperature', q: 'Temp: Hot [2 Yes, 2 No], Mild [4 Yes, 2 No], Cool [3 Yes, 1 No]. Find E(Temp) and its error rate, box by box.',
    steps: [{ l: 'Errors of Hot (a tie):', pre: R`e(\text{Hot}) = 4 - 2 =`, ans: 2, hint: 'Either class is wrong on 2 of the 4 days.' },
      { l: 'Errors of Mild:', pre: R`e(\text{Mild}) = 6 - 4 =`, ans: 2, hint: 'Majority Yes (4); the 2 No days are wrong.' },
      { l: 'Errors of Cool:', pre: R`e(\text{Cool}) = 4 - 3 =`, ans: 1, hint: 'Majority Yes (3).' },
      { l: 'Total:', pre: R`E(\text{Temp}) = 2 + 2 + 1 =`, ans: 5, hint: 'Add the three.' },
      { l: 'Error rate:', pre: R`\tfrac{5}{14} =`, ans: 0.357, tol: 0.002, hint: '5 ÷ 14.' }],
    answer: 'E(Temp) = 5, error rate 0.357: exactly as bad as ZeroR.',
    tg: { t: 'Temperature-oda error count', q: 'Temp: Hot [2 Yes, 2 No], Mild [4 Yes, 2 No], Cool [3 Yes, 1 No]. E(Temp)-um error rate-um box by box kandupidinga.',
      steps: ['Hot errors (tie):', 'Mild errors:', 'Cool errors:', 'Total:', 'Error rate:'],
      hints: ['Endha class-um 4 days-la 2 thappu.', 'Majority Yes (4); 2 No days thappu.', 'Majority Yes (3).', 'Moonaiyum add pannunga.', '5 ÷ 14.'],
      answer: 'E(Temp) = 5, error rate 0.357: sariyaa ZeroR alavu mosam.' } },
  { lv: 'a', t: 'Numeric Humidity with B = 3', q: 'Sorted humidity with classes: 65Y 70N 70Y 70Y 75Y 80Y 80Y | 85N 86Y 90N 90Y 91N 95N | 96Y. Find the errors of each bucket, the total, and the first cut point.',
    steps: [{ l: 'Errors of [65 … 80] (6 Yes, 1 No):', pre: R`e_1 =`, ans: 1, hint: 'Majority Yes; one No day.' },
      { l: 'Errors of [85 … 95] (2 Yes, 4 No):', pre: R`e_2 =`, ans: 2, hint: 'Majority No; two Yes days.' },
      { l: 'Errors of [96] (1 Yes):', pre: R`e_3 =`, ans: 0, hint: 'A single day is always "right".' },
      { l: 'Total errors:', pre: R`E(\text{Humidity}) =`, ans: 3, hint: '1 + 2 + 0.' },
      { l: 'First cut point:', pre: R`t_1 = \tfrac{80 + 85}{2} =`, ans: 82.5, tol: 0.01, hint: 'Halfway between 80 and 85.' }],
    answer: 'E = 3 (cuts 82.5 and 95.5): Humidity beats Outlook (4) on the numeric data.',
    tg: { t: 'B = 3-oda numeric Humidity', q: 'Sort aana humidity classes-oda: 65Y 70N 70Y 70Y 75Y 80Y 80Y | 85N 86Y 90N 90Y 91N 95N | 96Y. Ovvoru bucket errors, total, first cut point kandupidinga.',
      steps: ['[65 … 80] errors (6 Yes, 1 No):', '[85 … 95] errors (2 Yes, 4 No):', '[96] errors (1 Yes):', 'Mottha errors:', 'First cut point:'],
      hints: ['Majority Yes; oru No day.', 'Majority No; rendu Yes days.', 'Oru day eppovum "correct".', '1 + 2 + 0.', '80, 85 naduvula.'],
      answer: 'E = 3 (cuts 82.5, 95.5): numeric data-la Humidity Outlook (4)-a beat pannum.' } },
  { lv: 'b', t: 'Is OneR better than the baseline?', q: 'Play Tennis: 9 Yes, 5 No. OneR (Outlook) makes 4 training errors and gets 4 of 5 test days right. ZeroR always says Yes.',
    steps: [{ l: 'ZeroR training accuracy:', pre: R`\tfrac{9}{14} =`, ans: 0.643, tol: 0.002, hint: 'ZeroR is right on every Yes day.' },
      { l: 'OneR training accuracy:', pre: R`1 - \tfrac{4}{14} =`, ans: 0.714, tol: 0.002, hint: '10 ÷ 14.' },
      { l: 'Improvement over ZeroR on training:', pre: R`0.714 - 0.643 =`, ans: 0.071, tol: 0.002, hint: 'Subtract.' },
      { l: 'OneR test accuracy:', pre: R`\tfrac{4}{5} =`, ans: 0.8, tol: 0.001, hint: '4 correct of 5.' }],
    answer: 'ZeroR 0.643, OneR 0.714 (+0.071) on training; OneR 0.8 on the test days.',
    tg: { t: 'OneR baseline-a vida better-aa?', q: 'Play Tennis: 9 Yes, 5 No. OneR (Outlook) 4 training errors pannudhu, 5 test days-la 4 correct. ZeroR eppovum Yes sollum.',
      steps: ['ZeroR training accuracy:', 'OneR training accuracy:', 'Training-la ZeroR-a vida improvement:', 'OneR test accuracy:'],
      hints: ['ZeroR ovvoru Yes day-layum correct.', '10 ÷ 14.', 'Kazhinga.', '5-la 4 correct.'],
      answer: 'Training-la ZeroR 0.643, OneR 0.714 (+0.071); test days-la OneR 0.8.' } },
];

/* ---------- Try it yourself ---------- */
const PY_TEST = `test = [
    {"Outlook": "Sunny", "Temp": "Mild", "Humidity": "High", "Wind": "Strong", "Play": "No"},
    {"Outlook": "Rain", "Temp": "Hot", "Humidity": "Normal", "Wind": "Weak", "Play": "Yes"},
    {"Outlook": "Overcast", "Temp": "Cool", "Humidity": "High", "Wind": "Strong", "Play": "Yes"},
    {"Outlook": "Sunny", "Temp": "Cool", "Humidity": "Normal", "Wind": "Strong", "Play": "No"},
    {"Outlook": "Rain", "Temp": "Mild", "Humidity": "Normal", "Wind": "Strong", "Play": "No"},
]`;
const SHOP_IN_A = `12
Alone Morning Yes Yes
Family Evening Yes Yes
Alone Evening No No
Family Morning Yes Yes
Alone Morning No No
Family Evening No Yes
Alone Evening Yes Yes
Family Morning No No
Alone Evening No No
Family Evening Yes Yes
Alone Morning Yes No
Family Morning No No`;
const SHOP_IN_B = `8
Alone Morning ? No
Family Evening Yes Yes
Alone Evening ? Yes
Family Morning No No
Alone Evening Yes Yes
Family Morning ? No
Alone Morning No No
Family Evening No Yes`;
const PROJ_IN_A = ['Outlook Temp Humidity Wind Play', '14'].concat(RAW.map(r => r.join(' '))).concat(['5']).concat(TESTRAW.map(r => r.join(' '))).join('\n');
const PROJ_IN_B = ['Came Time Asked Buys', '12'].concat(SHOP.map(r => r.join(' '))).concat(['4', 'Family Morning Yes Yes', 'Alone Evening No No', 'Alone Morning Yes No', 'Family Evening ? Yes']).join('\n');
const OUT_RULE = "{'Overcast': 'Yes', 'Rain': 'Yes', 'Sunny': 'No'}";
const ATTRS4 = "['Outlook', 'Temp', 'Humidity', 'Wind']";
const PY_TEMP_HUM = `temp = [85, 80, 83, 70, 68, 65, 64, 72, 69, 75, 75, 72, 81, 71]
hum = [85, 90, 86, 96, 80, 70, 65, 95, 70, 80, 70, 90, 75, 91]
play = ["No", "No", "Yes", "Yes", "Yes", "No", "Yes",
        "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"]`;
const PROJECT_SOL = `def majority(labels):
    return max(sorted(set(labels)), key=labels.count)

names = input().split()
target = names[-1]
n = int(input())
train = [dict(zip(names, input().split())) for _ in range(n)]
m = int(input())
test = [dict(zip(names, input().split())) for _ in range(m)]

best = None
for a in names[:-1]:
    rule = {}
    errors = 0
    for v in sorted(set(r[a] for r in train)):
        labels = [r[target] for r in train if r[a] == v]
        rule[v] = majority(labels)
        errors = errors + len(labels) - labels.count(rule[v])
    print(f"{a}: {errors} errors")
    if best is None or errors < best[2]:
        best = (a, rule, errors)

a, rule, errors = best
default = majority([r[target] for r in train])
print("Chosen:", a)
for v in rule:
    print(f"  {v} -> {rule[v]}")
ok = sum(rule.get(r[a], default) == r[target] for r in test)
base = sum(default == r[target] for r in test)
print(f"Training accuracy: {1 - errors / n:.3f}")
print(f"Test accuracy: {ok / m:.3f}")
print(f"Baseline test accuracy: {base / m:.3f}")`;

const TRYIT = [
  { label: 'Basic', title: 'Majority and errors of one value', task: 'Complete <code>majority_errors(labels)</code>: return a pair <code>(m, e)</code> where <code>m</code> is the most common label (on a tie, the one that comes first alphabetically) and <code>e</code> is how many labels are <b>not</b> <code>m</code>. The checks call it with other lists too.',
    starter: `def majority_errors(labels):
    # m = the most common label (tie: alphabetically first)
    # e = how many labels are not m
    return None, None

print(majority_errors(["No", "No", "Yes", "No", "Yes"]))`, input: '',
    tests: [["majority_errors(['No','No','Yes','No','Yes']) is ('No', 2)", "majority_errors(['No','No','Yes','No','Yes']) == ('No', 2)"], ["a pure list: majority_errors(['Yes','Yes','Yes']) is ('Yes', 0)", "majority_errors(['Yes','Yes','Yes']) == ('Yes', 0)"], ["a tie: majority_errors(['Yes','No','Yes','No']) is ('No', 2)", "majority_errors(['Yes','No','Yes','No']) == ('No', 2)"], ["any labels: majority_errors(['a','b','c','b','b','c']) is ('b', 3)", "majority_errors(['a','b','c','b','b','c']) == ('b', 3)"], ["prints ('No', 2)", /\('No', 2\)/]],
    hint: 'm = max(sorted(set(labels)), key=labels.count) · e = len(labels) - labels.count(m) · return m, e',
    sol: `def majority_errors(labels):
    m = max(sorted(set(labels)), key=labels.count)
    e = len(labels) - labels.count(m)
    return m, e

print(majority_errors(["No", "No", "Yes", "No", "Yes"]))`,
    tg: { task: '<code>majority_errors(labels)</code>-a complete pannunga: <code>(m, e)</code> pair return pannanum; <code>m</code> = adhigama vara label (tie-na alphabetical-aa first), <code>e</code> = <code>m</code> <b>illaadha</b> labels ennikkai. Checks vera lists-oda-um call pannum.', plan: 'sorted(set(labels)) mela max, key=labels.count → m. len(labels) − labels.count(m) → e. Rendaiyum return.', hint: 'm = max(sorted(set(labels)), key=labels.count) · e = len(labels) - labels.count(m) · return m, e' } },

  { label: 'Basic', title: 'Total errors of one attribute', task: 'Write <code>attribute_errors(rows, a, target)</code>: for every value of attribute <code>a</code>, predict the majority <code>target</code> of those rows and count the mistakes; return the total. Play Tennis is given as a list of dictionaries. The checks try all four attributes and a different table.',
    starter: `${PY_DATA}

def attribute_errors(rows, a, target):
    # for every value v of a:
    #     labels = [r[target] for r in rows if r[a] == v]
    #     add len(labels) - (count of the most common label)
    return 0

print(attribute_errors(rows, "Outlook", "Play"))`, input: '',
    tests: [['Outlook has 4 errors', "attribute_errors(rows, 'Outlook', 'Play') == 4"], ['Temp has 5 errors', "attribute_errors(rows, 'Temp', 'Play') == 5"], ['Humidity has 4 errors', "attribute_errors(rows, 'Humidity', 'Play') == 4"], ['Wind has 5 errors', "attribute_errors(rows, 'Wind', 'Play') == 5"], ['works on another table (answer 1)', "attribute_errors([{'x': 'a', 'y': 1}, {'x': 'a', 'y': 2}, {'x': 'a', 'y': 2}, {'x': 'b', 'y': 1}], 'x', 'y') == 1"], ['prints 4', /^4\s*$/]],
    hint: 'total = 0 · for v in set(r[a] for r in rows): labels = [...]; m = max(sorted(set(labels)), key=labels.count); total += len(labels) - labels.count(m) · return total',
    sol: `${PY_DATA}

def attribute_errors(rows, a, target):
    total = 0
    for v in set(r[a] for r in rows):
        labels = [r[target] for r in rows if r[a] == v]
        m = max(sorted(set(labels)), key=labels.count)
        total = total + len(labels) - labels.count(m)
    return total

print(attribute_errors(rows, "Outlook", "Play"))`,
    tg: { task: '<code>attribute_errors(rows, a, target)</code> ezhudhunga: attribute <code>a</code>-oda ovvoru value-kkum, andha rows-oda majority <code>target</code>-a predict panni mistakes-a ennunga; total-a return pannunga. Play Tennis dictionaries list-aa kuduthirukku. Checks naalu attributes-ayum, vera oru table-ayum try pannum.', plan: 'total = 0 → a-oda distinct values mela loop → andha rows-oda labels → majority → total-la len − count add → return.', hint: 'total = 0 · for v in set(r[a] for r in rows): labels = [...]; m = max(sorted(set(labels)), key=labels.count); total += len(labels) - labels.count(m) · return total' } },

  { label: 'Challenge', title: 'one_r from scratch', task: 'Write <code>one_r(rows, attrs, target)</code> that returns a tuple <code>(best_attribute, rule, errors)</code>, where <code>rule</code> is a dictionary value → majority class. On a tie keep the attribute that comes <b>first</b> in <code>attrs</code>. Checks: Play Tennis (Outlook, 4), the tie in another order, and Murugan\'s shop data.',
    starter: `${PY_DATA}

${PY_SHOP}

def one_r(rows, attrs, target):
    # for each attribute: build {value: majority} and count its errors
    # keep the attribute with the fewest errors (strict <, so the first wins a tie)
    # return (attribute, rule, errors)
    return None

print(one_r(rows, ["Outlook", "Temp", "Humidity", "Wind"], "Play"))`, input: '',
    tests: [['Play Tennis gives Outlook with 4 errors', `isinstance(one_r(rows, ${ATTRS4}, 'Play'), tuple) and one_r(rows, ${ATTRS4}, 'Play') == ('Outlook', ${OUT_RULE}, 4)`], ['the tie goes to the first in attrs: Humidity before Outlook', "isinstance(one_r(rows, ['Wind', 'Humidity', 'Outlook'], 'Play'), tuple) and one_r(rows, ['Wind', 'Humidity', 'Outlook'], 'Play')[0] == 'Humidity'"], ["shop data: ('Asked', {'No': 'No', 'Yes': 'Yes'}, 2)", "isinstance(one_r(shop, ['Came', 'Time', 'Asked'], 'Buys'), tuple) and one_r(shop, ['Came', 'Time', 'Asked'], 'Buys') == ('Asked', {'No': 'No', 'Yes': 'Yes'}, 2)"], ['one attribute only: Temp gives 5 errors', "isinstance(one_r(rows, ['Temp'], 'Play'), tuple) and one_r(rows, ['Temp'], 'Play')[2] == 5"], ['prints the Outlook result', /\('Outlook'/]],
    hint: 'best = None; for a in attrs: rule = {}; errors = 0; for v in sorted(set(r[a] for r in rows)): labels = …; m = majority(labels); rule[v] = m; errors += len(labels) - labels.count(m) · if best is None or errors < best[2]: best = (a, rule, errors)',
    sol: `${PY_DATA}

${PY_SHOP}

${PY_ONER_QUIET}

print(one_r(rows, ["Outlook", "Temp", "Humidity", "Wind"], "Play"))`,
    tg: { task: '<code>one_r(rows, attrs, target)</code> ezhudhunga: <code>(best_attribute, rule, errors)</code> tuple return pannanum; <code>rule</code> = value → majority class dictionary. Tie-na <code>attrs</code>-la <b>modhalla</b> vara attribute-a vechukkonga. Checks: Play Tennis (Outlook, 4), vera order-la tie, Murugan shop data.', plan: 'majority function → best = None → ovvoru attribute-kkum rule, errors = 0 → ovvoru value-kkum labels, majority, errors add → errors < best[2]-na best maathu → return best.', hint: 'best = None; for a in attrs: rule = {}; errors = 0; for v in sorted(set(r[a] for r in rows)): labels = …; m = majority(labels); rule[v] = m; errors += len(labels) - labels.count(m) · errors < best[2]-na best = (a, rule, errors)' } },

  { label: 'Challenge', title: 'OneR on a numeric attribute', task: 'Write <code>one_r_numeric(values, labels, B)</code>: make Holte\'s buckets (close a bucket when its majority has ≥ B examples and the next pair has another class <b>and</b> another value), merge neighbours with the same majority, and return <code>(cuts, classes, errors)</code>. Checks: Temperature and Humidity with B = 3, 6 and 1.',
    starter: `def majority(labels):
    return max(sorted(set(labels)), key=labels.count)

${PY_TEMP_HUM}

def one_r_numeric(values, labels, B):
    # 1. pairs = sorted(zip(values, labels)); build the buckets
    # 2. merge neighbouring buckets with the same majority
    # 3. cuts = midpoints between buckets, classes = majority of each bucket
    # 4. errors = sum of (bucket size - majority count)
    return [], [], 0

print(one_r_numeric(temp, play, 3))`, input: '',
    tests: [['Temperature, B = 3: ([77.5], [Yes, No], 5)', "one_r_numeric(temp, play, 3) == ([77.5], ['Yes', 'No'], 5)"], ['Humidity, B = 3: ([82.5, 95.5], [Yes, No, Yes], 3)', "one_r_numeric(hum, play, 3) == ([82.5, 95.5], ['Yes', 'No', 'Yes'], 3)"], ['Humidity, B = 6: ([82.5], [Yes, No], 4)', "one_r_numeric(hum, play, 6) == ([82.5], ['Yes', 'No'], 4)"], ['Temperature, B = 1: 7 cuts and 1 error', "len(one_r_numeric(temp, play, 1)[0]) == 7 and one_r_numeric(temp, play, 1)[2] == 1"], ['prints the cut 77.5', /\[77\.5\]/]],
    hint: 'Copy make_buckets and merge from the lesson (Example 3). Then cuts = [(f[i][-1][0] + f[i+1][0][0]) / 2 …], classes = [majority([c for _, c in b]) for b in f], errors = sum(len(b) − count of the majority).',
    sol: `def majority(labels):
    return max(sorted(set(labels)), key=labels.count)

${PY_TEMP_HUM}

def one_r_numeric(values, labels, B):
    pairs = sorted(zip(values, labels))
    buckets, cur = [], []
    for i, (v, y) in enumerate(pairs):
        cur.append((v, y))
        labs = [c for _, c in cur]
        m = majority(labs)
        nxt = pairs[i + 1] if i + 1 < len(pairs) else None
        if nxt and labs.count(m) >= B and nxt[1] != m and nxt[0] != v:
            buckets.append(cur)
            cur = []
    if cur:
        buckets.append(cur)
    final = []
    for b in buckets:
        if final and majority([c for _, c in final[-1]]) == majority([c for _, c in b]):
            final[-1] = final[-1] + b
        else:
            final.append(b)
    cuts = [(final[i][-1][0] + final[i + 1][0][0]) / 2 for i in range(len(final) - 1)]
    classes = [majority([c for _, c in b]) for b in final]
    errors = sum(len(b) - [c for _, c in b].count(majority([c for _, c in b])) for b in final)
    return cuts, classes, errors

print(one_r_numeric(temp, play, 3))`,
    tg: { task: '<code>one_r_numeric(values, labels, B)</code> ezhudhunga: Holte buckets podunga (majority ≥ B aagi, adutha pair vera class <b>um</b> vera value-um-aa irundhaa bucket close), same majority irukura pakkatthu buckets merge pannunga, <code>(cuts, classes, errors)</code> return pannunga. Checks: Temperature, Humidity B = 3, 6, 1-oda.', plan: 'sorted pairs → cur-la serththu close condition check → kadaisi cur → merge loop → cuts midpoints → classes → errors.', hint: 'Lesson-la irundhu (Example 3) make_buckets, merge copy pannunga. Appuram cuts = midpoints, classes = ovvoru bucket majority, errors = sum(len(b) − majority count).' } },

  { label: 'Real-world', title: 'Murugan\'s shop: which clue?', story: 'Murugan types his customers into a program, one per line: <code>came time asked buys</code>. Sometimes he forgets whether the customer asked the price and types <code>?</code>.',
    task: 'Read <b>n</b>, then n lines of 4 words. For the attributes Came, Time, Asked (columns 0, 1, 2) print <code>&lt;name&gt; errors &lt;E&gt;/&lt;n&gt;</code>, then <code>Best: &lt;name&gt;</code> and one line <code>&lt;value&gt; -&gt; &lt;class&gt;</code> per value of the best attribute (values in sorted order). Treat <code>?</code> as an ordinary value. On a tie keep the first attribute.',
    starter: `n = int(input())
rows = []
for i in range(n):
    rows.append(input().split())
names = ["Came", "Time", "Asked"]
# for each column 0, 1, 2: build the OneR rule, count its errors, print "<name> errors <E>/<n>"
# then print "Best: <name>" and "<value> -> <class>" for each value of the best attribute
print("Best: ?")`, input: SHOP_IN_A,
    tests: [['Came errors 4/12', /Came errors 4\/12/], ['Time errors 4/12', /Time errors 4\/12/], ['Asked errors 2/12', /Asked errors 2\/12/], ['Best: Asked', /Best: Asked/], ['rule line Yes -> Yes', /Yes -> Yes/],
      ['second shop: Time errors 0/8', /Time errors 0\/8/, SHOP_IN_B], ['second shop: Asked errors 2/8 ("?" is a value)', /Asked errors 2\/8/, SHOP_IN_B], ['second shop: Best: Time', /Best: Time/, SHOP_IN_B], ['second shop: Evening -> Yes', /Evening -> Yes/, SHOP_IN_B]],
    hint: 'For col in range(3): rule = {}; errors = 0; for v in sorted(set(r[col] for r in rows)): labels = [r[3] for r in rows if r[col] == v]; … Keep (col, rule) when errors < best errors.',
    sol: `def majority(labels):
    return max(sorted(set(labels)), key=labels.count)

n = int(input())
rows = []
for i in range(n):
    rows.append(input().split())
names = ["Came", "Time", "Asked"]
best = None
for col in range(3):
    rule = {}
    errors = 0
    for v in sorted(set(r[col] for r in rows)):
        labels = [r[3] for r in rows if r[col] == v]
        rule[v] = majority(labels)
        errors = errors + len(labels) - labels.count(rule[v])
    print(f"{names[col]} errors {errors}/{n}")
    if best is None or errors < best[2]:
        best = (col, rule, errors)
print("Best:", names[best[0]])
for v in best[1]:
    print(f"  {v} -> {best[1][v]}")`,
    tg: { story: 'Murugan customers-a oru program-la oru line-ku oruthar-aa type pannuraaru: <code>came time asked buys</code>. Sila neram customer vilai kettaangala nu marandhu <code>?</code> type pannuvaaru.',
      task: '<b>n</b>, appuram 4 words irukura n lines padinga. Came, Time, Asked (columns 0, 1, 2) attributes-ku <code>&lt;name&gt; errors &lt;E&gt;/&lt;n&gt;</code> print pannunga, appuram <code>Best: &lt;name&gt;</code>, best attribute-oda ovvoru value-kkum (sorted order) <code>&lt;value&gt; -&gt; &lt;class&gt;</code> oru line. <code>?</code>-a saadhaarana value-aa eduthukkonga. Tie-na first attribute.',
      plan: 'Rows padinga → majority function → 3 columns mela loop → ovvoru value-kkum labels, majority, errors → print → best maathu → Best-um rule lines-um print.', hint: 'col in range(3)-kku: rule = {}; errors = 0; sorted(set(r[col] for r in rows))-la ovvoru v-kkum labels = [r[3] for r in rows if r[col] == v]; … errors < best errors-na (col, rule) vechukkonga.' } },

  { label: 'Real-world', title: 'Test the rule on new days', story: 'A rule learned on 14 days is used on 5 new days. One of them could even have a value the rule has never seen.',
    task: 'Write <code>accuracy(attr, rule, default, test, target)</code>: for each test row predict <code>rule[row[attr]]</code>, or <code>default</code> if that value is not in the rule; return the share of correct predictions. Then print <code>Test accuracy: …</code> (3 decimals) for the Outlook rule.',
    starter: `${PY_TEST}

def accuracy(attr, rule, default, test, target):
    # count the rows where the prediction (rule value, or default) equals row[target]
    return 0

outlook_rule = {"Sunny": "No", "Overcast": "Yes", "Rain": "Yes"}
print("Test accuracy:", accuracy("Outlook", outlook_rule, "Yes", test, "Play"))`, input: '',
    tests: [['Outlook rule: 0.8', "abs(accuracy('Outlook', {'Sunny': 'No', 'Overcast': 'Yes', 'Rain': 'Yes'}, 'Yes', test, 'Play') - 0.8) < 1e-9"], ['Humidity rule: 0.4', "abs(accuracy('Humidity', {'High': 'No', 'Normal': 'Yes'}, 'Yes', test, 'Play') - 0.4) < 1e-9"], ['Temp rule: 0.2', "abs(accuracy('Temp', {'Hot': 'No', 'Mild': 'Yes', 'Cool': 'Yes'}, 'Yes', test, 'Play') - 0.2) < 1e-9"], ['unseen values use the default (answer 0.6)', "abs(accuracy('Outlook', {'Sunny': 'No'}, 'No', test, 'Play') - 0.6) < 1e-9"], ['prints Test accuracy: 0.800', /Test accuracy: 0\.800/]],
    hint: 'ok = 0 · for r in test: if rule.get(r[attr], default) == r[target]: ok += 1 · return ok / len(test). Print with f"{acc:.3f}".',
    sol: `${PY_TEST}

def accuracy(attr, rule, default, test, target):
    ok = 0
    for r in test:
        if rule.get(r[attr], default) == r[target]:
            ok = ok + 1
    return ok / len(test)

outlook_rule = {"Sunny": "No", "Overcast": "Yes", "Rain": "Yes"}
print(f"Test accuracy: {accuracy('Outlook', outlook_rule, 'Yes', test, 'Play'):.3f}")`,
    tg: { story: '14 days-la kathukitta rule 5 pudhu days-la use aagudhu. Adhula onnu rule paakkaadha value-oda kooda irukkalaam.',
      task: '<code>accuracy(attr, rule, default, test, target)</code> ezhudhunga: ovvoru test row-kkum <code>rule[row[attr]]</code> predict pannunga, andha value rule-la illana <code>default</code>; correct predictions pangu-va return pannunga. Appuram Outlook rule-ku <code>Test accuracy: …</code> (3 decimals) print pannunga.',
      plan: 'ok = 0 → test rows mela loop → rule.get(value, default) == row[target]-na ok + 1 → ok / len(test) → f-string-la 3 decimals.', hint: 'ok = 0 · for r in test: if rule.get(r[attr], default) == r[target]: ok += 1 · return ok / len(test). f"{acc:.3f}"-oda print.' } },

  { label: 'Project', title: 'A complete OneR program: train, choose, test', story: 'Put the whole topic together: a program that reads any small table (training rows and test rows), runs OneR, and reports how good the rule is compared with ZeroR.',
    task: 'Input: a line of column names (the last is the target), then <b>n</b> and n training rows, then <b>m</b> and m test rows (words separated by spaces). Print <code>&lt;attr&gt;: &lt;E&gt; errors</code> for each attribute, <code>Chosen: &lt;attr&gt;</code>, the rule lines <code>&lt;value&gt; -&gt; &lt;class&gt;</code>, then <code>Training accuracy: …</code>, <code>Test accuracy: …</code> and <code>Baseline test accuracy: …</code> (ZeroR = training majority), all with 3 decimals. Unseen test values get the training majority. Ties: alphabetical class, first attribute. Checked on Play Tennis and on Murugan\'s shop.',
    starter: `names = input().split()
n = int(input())
train = [input().split() for _ in range(n)]
m = int(input())
test = [input().split() for _ in range(m)]
# 1. for every attribute (all columns but the last): build the OneR rule, count and print its errors
# 2. keep the attribute with the fewest errors and print "Chosen: ..." and its rule lines
# 3. print the training accuracy, the test accuracy and the ZeroR (baseline) test accuracy
print("Chosen: ?")`, input: PROJ_IN_A,
    tests: [['Outlook: 4 errors', /Outlook: 4 errors/], ['Humidity: 4 errors', /Humidity: 4 errors/], ['Chosen: Outlook (first of the tie)', /Chosen: Outlook/], ['rule line Sunny -> No', /Sunny -> No/], ['Training accuracy: 0.714', /Training accuracy: 0\.714/], ['Test accuracy: 0.800', /Test accuracy: 0\.800/], ['Baseline test accuracy: 0.400', /Baseline test accuracy: 0\.400/],
      ['shop: Asked: 2 errors', /Asked: 2 errors/, PROJ_IN_B], ['shop: Chosen: Asked', /Chosen: Asked/, PROJ_IN_B], ['shop: Training accuracy: 0.833', /Training accuracy: 0\.833/, PROJ_IN_B], ['shop: Test accuracy: 0.500 (an unseen "?" gets the default)', /Test accuracy: 0\.500/, PROJ_IN_B]],
    hint: 'Turn each row into a dictionary with dict(zip(names, row)). Reuse one_r from task 3; default = majority of the training targets; test accuracy = sum(rule.get(r[a], default) == r[target]) / m.',
    sol: PROJECT_SOL,
    tg: { story: 'Mottha topic-ayum onnaa serunga: endha chinna table-ayum (training rows, test rows) padichu, OneR run panni, rule ZeroR-oda compare panna evlo nalla nu sollura program.',
      task: 'Input: column names line (kadaisi = target), appuram <b>n</b>, n training rows, appuram <b>m</b>, m test rows (space vittu words). Ovvoru attribute-kkum <code>&lt;attr&gt;: &lt;E&gt; errors</code>, <code>Chosen: &lt;attr&gt;</code>, rule lines <code>&lt;value&gt; -&gt; &lt;class&gt;</code>, appuram <code>Training accuracy: …</code>, <code>Test accuracy: …</code>, <code>Baseline test accuracy: …</code> (ZeroR = training majority), ellam 3 decimals. Paakkaadha test values-ku training majority. Ties: alphabetical class, first attribute. Play Tennis-layum Murugan shop-layum check aagum.',
      plan: 'Input padinga, rows-a dictionaries aakkunga → ovvoru attribute-kkum rule, errors, print → best → default = training majority → rule lines → training acc = 1 − E/n → test acc → baseline acc.', hint: 'dict(zip(names, row))-aal ovvoru row-ayum dictionary aakkunga. Task 3 one_r-a reuse pannunga; default = training targets majority; test accuracy = sum(rule.get(r[a], default) == r[target]) / m.' } },
];

/* ---------- typical mistakes in this topic's code ---------- */
const ALERTS = [
  { code: /\bmin\s*\(\s*(sorted\s*\(\s*)?set\s*\(/, en: 'You use <code>min</code> to pick the class: that gives the <b>least</b> common label. OneR predicts the majority: <code>max(sorted(set(labels)), key=labels.count)</code>.', tg: 'Class-a pick panna <code>min</code> use pannureenga: adhu <b>kammi</b>-aa vara label-a kudukkum. OneR majority-a predict pannum: <code>max(sorted(set(labels)), key=labels.count)</code>.' },
  { code: /(errors|total|e)\s*(\+=|=\s*(errors|total|e)\s*\+)\s*labels\.count\(\s*m\s*\)/, en: 'You add <code>labels.count(m)</code>: those are the <b>correct</b> predictions. The errors of a value are <code>len(labels) - labels.count(m)</code>.', tg: '<code>labels.count(m)</code>-a add pannureenga: adhu <b>correct</b> predictions. Oru value-oda errors <code>len(labels) - labels.count(m)</code>.' },
  { code: /errors\s*<=\s*best/, en: 'With <code>&lt;=</code> a later attribute with the <b>same</b> error count replaces the earlier one (Humidity instead of Outlook). Use the strict <code>errors &lt; best[2]</code> so the first attribute wins a tie.', tg: '<code>&lt;=</code>-la <b>same</b> error count irukura pinnaadi attribute munnaadi irukuradha replace pannum (Outlook-ku badhil Humidity). Strict <code>errors &lt; best[2]</code> use pannunga, appo tie-la first attribute jeyikkum.' },
  { err: /KeyError/, en: '<b>KeyError</b>: a test value (or a "?") never appeared in training, so the rule has no entry for it. Use <code>rule.get(value, default)</code> with the training majority as the default.', tg: '<b>KeyError</b>: oru test value (illa "?") training-la varave illa, so rule-la adhukku entry illa. Training majority-a default-aa vechu <code>rule.get(value, default)</code> use pannunga.' },
  { err: /'<' not supported|'>' not supported|unsupported operand type|can only concatenate str/, en: 'The numbers are still <b>strings</b> (input() always gives text). Convert with <code>float(...)</code> before sorting, comparing or averaging them.', tg: 'Numbers innum <b>strings</b>-aave irukku (input() eppovum text dhaan kudukkum). Sort, compare, average panradhukku munnaadi <code>float(...)</code>-aal maathunga.' },
  { code: /errors\s*=\s*0[\s\S]*for\s+(a|col|attr)\s+in/, no: /for\s+(a|col|attr)\s+in[\s\S]*errors\s*=\s*0/, en: 'You set <code>errors = 0</code> only once, before the attribute loop, so the totals keep adding up (4, 9, 13, 18). Reset <code>rule = {}</code> and <code>errors = 0</code> <b>inside</b> the loop over attributes.', tg: '<code>errors = 0</code>-a attribute loop-ku munnaadi oru thadava mattum set pannureenga, so totals add aagitte pogum (4, 9, 13, 18). Attributes loop-<b>kulla</b> <code>rule = {}</code>, <code>errors = 0</code> reset pannunga.' },
  { code: /return\s+(None|0|None,\s*None|\[\],\s*\[\],\s*0)\s*(\n|$)|print\("(Best|Chosen): \?"\)/, en: 'The function or program still has the placeholder from the starter. Fill in the steps written in the comments.', tg: 'Function illa program-la innum starter placeholder irukku. Comments-la ezhudhuna steps-a fill pannunga.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'What is the OneR (1R) algorithm? Who proposed it?', co: 'CO2', k: 'K1',
      a: 'OneR ("One Rule") is a rule-based classifier proposed by <b>Robert C. Holte (1993)</b>. For every attribute it makes one rule per value (predict the majority class of that value), counts the training errors, and keeps the attribute whose rules make the <b>fewest errors</b>. The final classifier tests only that one attribute.',
      tg: { q: 'OneR (1R) algorithm enna? Yaar kondu vandhaanga?', a: 'Holte 1993. Ovvoru attribute-kkum value-ku oru rule (majority class), errors ennu, kammi errors attribute-a vechukko. Final classifier oru attribute mattum check pannum nu ezhudhunga.' } },
    { q: 'Define the majority class of an attribute value. Why does OneR predict it?', co: 'CO2', k: 'K1',
      a: 'The majority class of value v is the class that occurs most often among the training examples with that value: ĉ(v) = arg max<sub>c</sub> n<sub>v,c</sub>. Predicting it gives the fewest possible errors for that value, n<sub>v</sub> − max<sub>c</sub> n<sub>v,c</sub>, because any other class is right on fewer examples.',
      tg: { q: 'Oru attribute value-oda majority class-a define pannunga. OneR yen adha predict pannudhu?', a: 'Andha value irukura examples-la adhigama vara class. Adha predict panna andha value-ku kammi errors varum nu formula-oda ezhudhunga.' } },
    { q: 'Write the formula for the total error count E(A) of an attribute in OneR.', co: 'CO2', k: 'K1',
      a: `${T(R`E(A) = \sum_{v \in \text{Values}(A)} \big(n_v - \max_c n_{v,c}\big)`)}, where n<sub>v</sub> = examples with value v and n<sub>v,c</sub> = those of class c. Error rate = E(A)/N; OneR chooses ${T(R`A^{*} = \arg\min_A E(A)`)}.`,
      tg: { q: 'OneR-la oru attribute-oda mottha error count E(A)-ku formula ezhudhunga.', a: 'Ovvoru value-kkum (n_v − max count)-a add pannu. Error rate = E/N, A* = arg min. Symbols-a explain pannunga.' } },
    { q: 'State the OneR algorithm in four steps.', co: 'CO2', k: 'K1',
      a: '(1) For each attribute A and each value v: count the classes among the examples with A = v. (2) Make the rule IF A = v THEN majority class. (3) E(A) = number of training examples these rules get wrong. (4) Choose the attribute with the smallest E(A) (break ties by a fixed rule) and return its rules.',
      tg: { q: 'OneR algorithm-a naalu steps-la sollunga.', a: 'Count → majority rule → E(A) → min E(A) choose (tie rule). Pseudocode maadhiri numbers pottu ezhudhunga.' } },
    { q: 'On Play Tennis, Outlook has Sunny [2 Yes, 3 No], Overcast [4, 0], Rain [3, 2]. Give the OneR rule for Outlook and its errors.', co: 'CO2', k: 'K3',
      a: 'Sunny → No (2 errors), Overcast → Yes (0), Rain → Yes (2). E(Outlook) = 2 + 0 + 2 = <b>4</b> of 14 (error rate 0.286, accuracy 0.714).',
      tg: { q: 'Play Tennis-la Outlook: Sunny [2 Yes, 3 No], Overcast [4, 0], Rain [3, 2]. Outlook OneR rule-um errors-um sollunga.', a: 'Ovvoru value-kkum majority, chinna count = errors: 2 + 0 + 2 = 4. Rate 0.286.' } },
    { q: 'Which attributes tie in OneR on Play Tennis, and how is the tie broken?', co: 'CO2', k: 'K2',
      a: '<b>Outlook</b> and <b>Humidity</b> both make 4 errors out of 14 (Temp and Wind make 5). Witten &amp; Frank break the tie arbitrarily and choose Outlook; a program usually keeps the first attribute in its list (strict &lt;), which is also Outlook. The tie-break matters: on 5 test days Outlook scores 0.8, Humidity 0.4.',
      tg: { q: 'Play Tennis OneR-la endha attributes tie aagudhu, tie epdi break aagudhu?', a: 'Outlook, Humidity 4/14. Arbitrary / list-la first → Outlook. Test-la 0.8 vs 0.4 nu sollunga.' } },
    { q: 'What is the ZeroR baseline? Give its accuracy on Play Tennis.', co: 'CO2', k: 'K2',
      a: 'ZeroR ignores all attributes and always predicts the majority class of the training data. Play Tennis has 9 Yes and 5 No, so ZeroR says Yes: accuracy 9/14 = <b>0.643</b> (5 errors). Any useful rule must beat it.',
      tg: { q: 'ZeroR baseline enna? Play Tennis-la adhoda accuracy?', a: 'Attributes illaama eppovum majority. 9/14 = 0.643. Edhuvum idha beat pannanum.' } },
    { q: 'Why is OneR called a baseline method? ("simplicity first")', co: 'CO2', k: 'K2',
      a: 'OneR is fast, has almost nothing to tune and is often surprisingly accurate (Holte: on most of 16 common datasets it was only a few percentage points behind C4 decision trees). So it is run first: a complex model is worth its complexity only if it clearly beats OneR (and ZeroR).',
      tg: { q: 'OneR-a yen baseline method nu solraanga?', a: 'Simple, fast, nalla accuracy (Holte 16 datasets). Complex model OneR-a theliva beat pannanum, illaatti complexity waste.' } },
    { q: 'How does OneR handle a numeric attribute?', co: 'CO2', k: 'K2',
      a: 'It <b>discretises</b> it: sort the examples by the value, cut the sorted list into buckets (each bucket must contain at least B examples of its majority class; never cut between equal values), merge neighbouring buckets with the same majority, and place cut points halfway between neighbouring values. Each bucket then acts like one nominal value.',
      tg: { q: 'Numeric attribute-a OneR epdi handle pannum?', a: 'Sort → buckets (min B) → same majority merge → midpoint cuts. Ovvoru bucket oru value maadhiri.' } },
    { q: 'What is the minimum bucket size in OneR and why is it needed? What value did Holte use?', co: 'CO2', k: 'K1',
      a: 'Every bucket must contain at least B examples of its majority class. Without it, a new bucket starts at almost every change of class and the rule memorises noise (Temperature with B = 1: 8 buckets, 1 error). Holte used <b>B = 6</b> in most experiments; for the 14-day weather data Witten &amp; Frank use B = 3.',
      tg: { q: 'OneR-la minimum bucket size enna, yen venum? Holte enna value use pannaaru?', a: 'Bucket-la majority ≥ B. Illaatti overfitting (B = 1 → 8 buckets). Holte 6, chinna data-la 3.' } },
    { q: 'Why are adjacent buckets with the same majority class merged?', co: 'CO2', k: 'K2',
      a: 'Two neighbouring buckets that predict the same class give exactly the same predictions as one big bucket, so the cut between them adds complexity without changing any answer. Merging gives a shorter, more readable rule (Temperature: three buckets Yes, Yes, No → "≤ 77.5 → Yes, > 77.5 → No").',
      tg: { q: 'Same majority irukura pakkatthu buckets yen merge aagudhu?', a: 'Rendum same class sonna naduvula cut edhaiyum maathaadhu; merge panna chinna rule. Temperature example.' } },
    { q: 'How does OneR treat missing values?', co: 'CO2', k: 'K1',
      a: 'Missing ("?") is treated as just <b>another value</b> of the attribute; it gets its own rule with its own majority class. This is useful when the fact that a value is missing is related to the class; at prediction time a missing value uses the "?" rule.',
      tg: { q: 'OneR missing values-a epdi treat pannum?', a: '"?" = innoru value, adhukku thani majority rule. Missing-ku kaaranam irundhaa information kudukkum.' } },
    { q: 'Why would an ID attribute (e.g. Day or Roll number) get zero errors in OneR? Why is it useless?', co: 'CO2', k: 'K2',
      a: 'Each ID value covers exactly one example, so its majority class is that example\'s class and every value has 0 errors: E(ID) = 0, the best possible. But a new example has a new ID that the rule has never seen, so it can only answer a default (Play Tennis: test accuracy 2/5 = 0.4). It is <b>overfitting</b>, the same bias as information gain toward many-valued attributes.',
      tg: { q: 'ID attribute-ku OneR-la yen zero errors? Adhu yen useless?', a: 'Ovvoru value-um oru example → 0 errors. Pudhu example-ku pudhu ID → default mattum. Overfitting, information gain bias maadhiri.' } },
    { q: 'What is a decision stump? How is OneR related to it?', co: 'CO2', k: 'K2',
      a: 'A decision stump is a decision tree of depth 1: a single test at the root with leaves below it. OneR is a stump with <b>one branch per value (or bucket)</b>, chosen by the smallest <b>error count</b>; a scikit-learn stump (max_depth=1) has two branches and is chosen by Gini or entropy.',
      tg: { q: 'Decision stump enna? OneR adhoda epdi related?', a: 'Depth-1 tree. OneR = multi-way stump, error count-aal choose; sklearn stump = binary, Gini-aal.' } },
    { q: 'Differentiate training accuracy and test accuracy. Give the values for the OneR Outlook rule.', co: 'CO2', k: 'K2',
      a: 'Training accuracy is measured on the examples used to build the rule; test accuracy on examples kept aside and never used for learning. Outlook rule: training 10/14 = <b>0.714</b>; on 5 new days 4/5 = <b>0.8</b>. Only the test accuracy estimates performance on new data.',
      tg: { q: 'Training accuracy, test accuracy vithyaasam sollunga. Outlook rule-ku values?', a: 'Training = katta use panna data, test = thani-aa vecha data. 0.714, 0.8.' } },
    { q: 'Give the OneR rule for Humidity on Play Tennis and its error rate.', co: 'CO2', k: 'K3',
      a: 'High [3 Yes, 4 No] → No (3 errors); Normal [6 Yes, 1 No] → Yes (1 error). E = 4, error rate 4/14 = <b>0.286</b>.',
      tg: { q: 'Play Tennis-la Humidity OneR rule-um error rate-um.', a: 'High → No (3), Normal → Yes (1). 4/14 = 0.286.' } },
    { q: 'Write a Python expression that returns the majority label of a list, breaking ties alphabetically.', co: 'CO2', k: 'K3',
      a: '<code>max(sorted(set(labels)), key=labels.count)</code>. set gives the distinct labels, sorted orders them alphabetically, and max returns the first label with the largest count, so a tie goes to the alphabetically first label ("No" before "Yes").',
      tg: { q: 'Oru list-oda majority label-a, tie-na alphabetical-aa, return panra Python expression ezhudhunga.', a: 'max(sorted(set(labels)), key=labels.count). set, sorted, max ovvonnum enna pannudhu nu sollunga.' } },
    { q: 'What happens when a test example has an attribute value that never appeared in training? How is it handled?', co: 'CO2', k: 'K2',
      a: 'The rule has no entry for that value (in Python: KeyError). OneR then predicts a <b>default</b>, usually the majority class of the training data: <code>rule.get(value, default)</code>. Example: Outlook = Foggy → Yes.',
      tg: { q: 'Training-la varaadha value test example-la vandhaa enna aagum? Epdi handle pannrom?', a: 'Rule-la entry illa → default (training majority). rule.get(value, default).' } },
    { q: 'The sorted temperatures 75 (Yes) and 80 (No) lie on two sides of a bucket edge. Find the cut point and state the rule.', co: 'CO2', k: 'K3',
      a: `Cut point = ${T(R`\tfrac{75 + 80}{2} = 77.5`)}. Rule (B = 3, after merging): temperature ≤ 77.5 → Yes; temperature &gt; 77.5 → No. Errors 3 + 2 = 5 of 14.`,
      tg: { q: 'Sort aana temperatures 75 (Yes), 80 (No) bucket edge-oda rendu pakkam. Cut point kandupidichu rule sollunga.', a: 'Midpoint 77.5. ≤ 77.5 → Yes, > 77.5 → No, 5 errors.' } },
    { q: 'State two advantages and two limitations of OneR.', co: 'CO2', k: 'K2',
      a: 'Advantages: (1) very simple and fast, the rule is easy to read and explain; (2) often close to complex models, so it is a strong baseline. Limitations: (1) uses only one attribute, so it cannot capture interactions between attributes; (2) favours many-valued attributes (ID trap) and depends on the bucket size for numeric data.',
      tg: { q: 'OneR-oda rendu advantages, rendu limitations sollunga.', a: 'Simple/fast/readable, strong baseline. Oru attribute mattum (interactions illa), many-valued bias + bucket size dependence.' } },
  ],
  partB: [
    { q: 'Explain the OneR algorithm. Apply it to the Play Tennis data (14 days: Outlook, Temp, Humidity, Wind → Play) showing the complete error table, the handling of ties, the final rule and its training accuracy.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Algorithm</b> <span class="mk">3 marks</span> For each attribute A, for each value v: count classes, predict the majority ĉ(v); ${T(R`E(A) = \sum_v (n_v - \max_c n_{v,c})`)}; choose ${T(R`\arg\min_A E(A)`)}.</li>
        <li><b>Outlook</b> <span class="mk">2 marks</span> Sunny [2,3] → No (2), Overcast [4,0] → Yes (0), Rain [3,2] → Yes (2): E = 4.</li>
        <li><b>Temp</b> <span class="mk">2 marks</span> Hot [2,2] → No* (2), Mild [4,2] → Yes (2), Cool [3,1] → Yes (1): E = 5.</li>
        <li><b>Humidity and Wind</b> <span class="mk">2 marks</span> High [3,4] → No (3), Normal [6,1] → Yes (1): E = 4. Weak [6,2] → Yes (2), Strong [3,3] → No* (3): E = 5.</li>
        <li><b>Ties</b> <span class="mk">2 marks</span> Class ties (Hot, Strong) do not change errors; the attribute tie Outlook/Humidity (4 each) is broken arbitrarily → Outlook (first listed).</li>
        <li><b>Result</b> <span class="mk">2 marks</span> IF Outlook = Sunny THEN No; Overcast → Yes; Rain → Yes. Training accuracy ${T(R`1 - \tfrac{4}{14} = 0.714`)} vs ZeroR 0.643.</li></ol>`,
      tg: { q: 'OneR algorithm explain panni Play Tennis-la full error table, ties, final rule, training accuracy-oda apply pannunga.', a: 'Plan: algorithm + formula → naalu attributes table (4, 5, 4, 5) → class ties, attribute tie → Outlook rule → 0.714 vs 0.643.' } },
    { q: 'Explain how OneR discretises a numeric attribute. Using the temperatures 64 Y, 65 N, 68 Y, 69 Y, 70 Y, 71 N, 72 N, 72 Y, 75 Y, 75 Y, 80 N, 81 Y, 83 Y, 85 N, build the buckets with B = 3, merge, find the cut point and the errors. Repeat for humidity (65 Y, 70 N, 70 Y, 70 Y, 75 Y, 80 Y, 80 Y, 85 N, 86 Y, 90 N, 90 Y, 91 N, 95 N, 96 Y) and comment on B = 6.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Procedure</b> <span class="mk">3 marks</span> Sort; grow a bucket until its majority has ≥ B examples, then keep adding while the next example has the same class (or the same value); close; merge neighbours with the same majority; cuts at midpoints.</li>
        <li><b>Temperature</b> <span class="mk">3 marks</span> [64–70] 4Y1N → Y; [71–75] 3Y2N → Y; [80–85] 2Y2N → N (tie). Merge the Y buckets: cut ${T(R`\tfrac{75 + 80}{2} = 77.5`)}; E = 3 + 2 = 5.</li>
        <li><b>Humidity</b> <span class="mk">3 marks</span> [65–80] 6Y1N → Y (1); [85–95] 2Y4N → N (2); [96] 1Y → Y (0). Cuts 82.5, 95.5; E = 3.</li>
        <li><b>Numeric OneR</b> <span class="mk">2 marks</span> Outlook 4, Temp 5, Humidity 3, Wind 5 → Humidity chosen (accuracy 11/14 = 0.786).</li>
        <li><b>B = 6</b> <span class="mk">2 marks</span> Humidity: [65–80] 6Y1N, [85–96] 3Y4N → cut 82.5, E = 4; the one-day bucket (96) disappears. Larger B = fewer buckets, less overfitting.</li></ol>`,
      tg: { q: 'Numeric attribute discretisation explain panni temperature, humidity-la B = 3 buckets, merge, cut, errors; B = 6 comment.', a: 'Plan: procedure → Temp 3 buckets → merge 77.5, E 5 → Humidity 82.5/95.5, E 3 → Humidity jeyikkum → B = 6-la E 4.' } },
    { q: 'Discuss overfitting in OneR. Show with the Day (ID) attribute and with a minimum bucket size of 1 how OneR can memorise the training data, relate this to the bias of information gain (Topic 13) and to the overfitting of decision trees (Topic 12), and suggest remedies.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Overfitting</b> <span class="mk">2 marks</span> A hypothesis that fits the training data better than another but does worse on new data.</li>
        <li><b>ID attribute</b> <span class="mk">3 marks</span> Day has 14 values with one example each: ${T(R`E(\text{Day}) = 0`)} &lt; 4, so OneR would choose it; on new days every ID is unseen → default Yes → test 2/5 = 0.4 vs Outlook 0.8.</li>
        <li><b>B = 1</b> <span class="mk">2 marks</span> Temperature splits into 8 buckets with 1 training error; the rule follows noise.</li>
        <li><b>Link to Topics 12, 13</b> <span class="mk">3 marks</span> Information gain also maximised Day (Gain = H(S) = 0.940); the cure there was the gain ratio. Full ID3 trees reach 100 % training accuracy but not on test data; the cure is pruning.</li>
        <li><b>Remedies</b> <span class="mk">3 marks</span> drop ID-like attributes; minimum bucket size (B = 6); minimum examples per value; evaluate on a held-out test set or with cross-validation; prefer simpler rules on ties.</li></ol>`,
      tg: { q: 'OneR-la overfitting: Day attribute, B = 1, information gain bias, tree overfitting link, remedies.', a: 'Plan: definition → Day E = 0, test 0.4 → B = 1 8 buckets → Gain(Day) 0.940, pruning → remedies list.' } },
    { q: 'Write a Python program, from scratch, that implements OneR for nominal attributes (functions majority and one_r). Explain each part and give its output on the Play Tennis data.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Data</b> <span class="mk">2 marks</span> rows as dictionaries: <code>rows = [dict(zip(cols, d)) for d in data]</code>.</li>
        <li><b>Code</b> <span class="mk">6 marks</span><pre class="cb">${escH(PY_ONER_QUIET)}</pre></li>
        <li><b>Explanation</b> <span class="mk">3 marks</span> majority: alphabetical tie-break; inner loop: one rule per value and errors = len − count; outer loop: strict &lt; keeps the first attribute on a tie.</li>
        <li><b>Output</b> <span class="mk">2 marks</span> <code>('Outlook', {'Overcast': 'Yes', 'Rain': 'Yes', 'Sunny': 'No'}, 4)</code>; accuracy 1 − 4/14 = 0.714.</li></ol>`,
      tg: { q: 'OneR-ku scratch-la Python program (majority, one_r) ezhudhi explain panni Play Tennis output sollunga.', a: 'Plan: data dictionaries → majority → one_r rendu loops → strict < tie → output Outlook, 4, 0.714.' } },
    { q: '"Simplicity first." Explain Holte\'s study of very simple classification rules, why OneR is surprisingly accurate, the role of ZeroR and OneR as baselines, and how a train/test split is used to compare methods. Use Play Tennis numbers for ZeroR, OneR and ID3.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Holte 1993</b> <span class="mk">3 marks</span> 1R on 16 commonly used datasets; minimum bucket size 6; on most datasets only a few percentage points less accurate than C4 trees.</li>
        <li><b>Why</b> <span class="mk">3 marks</span> one attribute often carries most of the signal; few parameters → low variance, little overfitting; the rule is easy to check.</li>
        <li><b>Baselines</b> <span class="mk">2 marks</span> ZeroR (majority) and OneR give the minimum scores a complex model must beat.</li>
        <li><b>Train / test</b> <span class="mk">2 marks</span> learn on training rows only; measure accuracy on held-out rows; unseen values get the default.</li>
        <li><b>Numbers</b> <span class="mk">3 marks</span> training: ZeroR 9/14 = 0.643, OneR 10/14 = 0.714, ID3 14/14 = 1.0; test (5 days): ZeroR 0.4, OneR 0.8, ID3 0.8. The complex tree gains nothing on the test days.</li></ol>`,
      tg: { q: '"Simplicity first": Holte study, OneR yen accurate, ZeroR/OneR baselines, train/test split; Play Tennis numbers.', a: 'Plan: Holte 16 datasets, B 6 → kaaranangal → baselines → split → table 0.643/0.4, 0.714/0.8, 1.0/0.8.' } },
    { q: 'Compare OneR with a decision stump and with ID3. Explain what scikit-learn\'s DecisionTreeClassifier(max_depth=1) does on the Play Tennis data (one-hot encoded) and on the iris data, and why OneR does better than the stump on iris.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Definitions</b> <span class="mk">2 marks</span> stump = depth-1 tree; OneR = multi-way stump chosen by error count; ID3 = full multi-way tree chosen by information gain.</li>
        <li><b>Differences</b> <span class="mk">3 marks</span> branches (one per value vs two), criterion (errors vs Gini/entropy), depth (1 vs many), interactions (none vs yes).</li>
        <li><b>Play Tennis stump</b> <span class="mk">3 marks</span> best binary split "Outlook_Overcast ≤ 0.5": [4,0] vs [5,5]; the tie side predicts No → training 9/14 = 0.643 (same as ZeroR), test 4/5; OneR 0.714 / 0.8.</li>
        <li><b>Iris</b> <span class="mk">3 marks</span> 105 train / 45 test: stump petal width ≤ 0.75 → test 27/45 = 0.600; OneR petal length, 3 buckets → train 99/105 = 0.943, test 41/45 = 0.911; full tree 0.978.</li>
        <li><b>Why</b> <span class="mk">2 marks</span> two leaves can predict only two of the three species; OneR's multi-way buckets cover all three.</li></ol>`,
      tg: { q: 'OneR, stump, ID3 compare; sklearn max_depth=1 Play Tennis, iris-la; iris-la OneR yen better.', a: 'Plan: definitions → vithyaasangal → Overcast split 0.643 → iris 0.600 vs 0.911 → 2 leaves 3 classes.' } },
    { q: 'A shopkeeper records 12 customers: Came (Alone/Family), Time (Morning/Evening), Asked price (Yes/No) and Buys (Yes/No). The counts are: Came — Alone [2 Yes, 4 No], Family [4 Yes, 2 No]; Time — Morning [2, 4], Evening [4, 2]; Asked — Yes [5, 1], No [1, 5]. Construct the OneR rule, give its accuracy and coverage per rule, and predict for (Family, Morning, Asked = No).', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Came</b> <span class="mk">2 marks</span> Alone → No (2), Family → Yes (2): E = 4.</li>
        <li><b>Time</b> <span class="mk">2 marks</span> Morning → No (2), Evening → Yes (2): E = 4.</li>
        <li><b>Asked</b> <span class="mk">2 marks</span> Yes → Yes (1), No → No (1): E = 2 → chosen.</li>
        <li><b>Accuracy</b> <span class="mk">2 marks</span> ${T(R`\tfrac{12 - 2}{12} = 0.833`)}; ZeroR (6–6 tie) = 0.5.</li>
        <li><b>Per rule</b> <span class="mk">3 marks</span> IF Asked = Yes THEN buys: coverage 6/12, accuracy 5/6 = 0.833; IF Asked = No THEN not: coverage 6/12, accuracy 5/6.</li>
        <li><b>Prediction</b> <span class="mk">2 marks</span> only Asked is used: Asked = No → does not buy.</li></ol>`,
      tg: { q: 'Kadai 12 customers counts kuduthu OneR rule, accuracy, rule-wise coverage, oru pudhu customer prediction.', a: 'Plan: Came 4, Time 4, Asked 2 → Asked → 0.833 vs 0.5 → coverage 6/12, accuracy 5/6 → Asked = No → vaanga maattaanga.' } },
    { q: 'Explain the handling of missing values and of unseen values in OneR. In the Play Tennis data, suppose Outlook is missing ("?") on D1 and D2 (both No). Build the OneR rule for Outlook, compare its errors with the complete data, and discuss when "missing as a value" helps and when it misleads. Compare with two other ways to handle missing data.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Missing</b> <span class="mk">2 marks</span> "?" is another value with its own majority rule; at prediction a "?" uses that rule.</li>
        <li><b>Worked</b> <span class="mk">4 marks</span> ? [0,2] → No (0); Sunny [2,1] → Yes (1); Overcast [4,0] → Yes (0); Rain [3,2] → Yes (2); E = 3 vs 4 with complete data.</li>
        <li><b>When it helps / misleads</b> <span class="mk">3 marks</span> helps when missingness is linked to the class (sensor fails in storms); misleads when it is random or rare: here "?" is a perfect group of only 2 days, a small overfit.</li>
        <li><b>Unseen values</b> <span class="mk">2 marks</span> value absent from training → default (training majority), e.g. Foggy → Yes.</li>
        <li><b>Alternatives</b> <span class="mk">2 marks</span> delete rows with missing values (loses data); fill with the most common value (mode) of the attribute (hides the pattern).</li></ol>`,
      tg: { q: 'OneR-la missing, unseen values handling; D1, D2 missing-oda Outlook rule; eppo help, eppo emaathum; vera rendu vazhigal.', a: 'Plan: "?" = value → table, E = 3 vs 4 → missingness-ku kaaranam irundhaa help, random-na mislead → default → delete / mode fill.' } },
    { q: 'The OneR rules learned on the 14 Play Tennis days are tested on 5 new days: (Sunny, Mild, High, Strong, No), (Rain, Hot, Normal, Weak, Yes), (Overcast, Cool, High, Strong, Yes), (Sunny, Cool, Normal, Strong, No), (Rain, Mild, Normal, Strong, No). Compute the test accuracy of ZeroR, of the single-attribute rules of Outlook, Temp, Humidity and Wind, and of the Day rule. Discuss what these numbers say about tie-breaking, overfitting and the size of the test set.', marks: 15, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>ZeroR</b> <span class="mk">2 marks</span> always Yes → 2/5 = 0.4 (train 0.643).</li>
        <li><b>Outlook</b> <span class="mk">2 marks</span> No, Yes, Yes, No, Yes → only T5 wrong → 4/5 = 0.8 (train 0.714).</li>
        <li><b>Temp</b> <span class="mk">2 marks</span> Hot → No, Mild/Cool → Yes: Yes, No, Yes, Yes, Yes → only T3 right → 1/5 = 0.2 (train 0.643).</li>
        <li><b>Humidity</b> <span class="mk">2 marks</span> High → No, Normal → Yes: No, Yes, No, Yes, Yes → 2/5 = 0.4 (train 0.714).</li>
        <li><b>Wind</b> <span class="mk">2 marks</span> Weak → Yes, Strong → No: No, Yes, No, No, No → 4/5 = 0.8 (train 0.643).</li>
        <li><b>Day</b> <span class="mk">2 marks</span> all IDs unseen → default Yes → 0.4 (train 1.0).</li>
        <li><b>Discussion</b> <span class="mk">3 marks</span> the Outlook/Humidity tie hides a 0.8 vs 0.4 difference; Day shows overfitting (largest train–test gap, 0.6); Wind is no better than ZeroR on training but 0.8 on test: with only 5 test days one example changes accuracy by 0.2, so larger test sets or cross-validation are needed.</li></ol>`,
      tg: { q: '5 test days-la ZeroR, Outlook, Temp, Humidity, Wind, Day rules test accuracy kandupidichu tie, overfitting, test set size pathi discuss pannunga.', a: 'Plan: ovvoru rule-kkum 5 predictions → 0.4, 0.8, 0.2, 0.4, 0.8, 0.4 → tie 0.8 vs 0.4, Day gap 0.6, 5 days chinna sample.' } },
    { q: 'Rule-based learning (Topic 17) measures each rule by coverage and accuracy. Write the OneR classifier for Play Tennis as an ordered set of IF–THEN rules, compute the coverage and accuracy of each rule, show how the overall accuracy follows from them, and explain how OneR differs from a covering (sequential) rule learner.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Rules</b> <span class="mk">2 marks</span> R1: IF Outlook = Sunny THEN No; R2: IF Outlook = Overcast THEN Yes; R3: IF Outlook = Rain THEN Yes.</li>
        <li><b>Coverage</b> <span class="mk">3 marks</span> R1 5/14 = 0.357, R2 4/14 = 0.286, R3 5/14 = 0.357; together 14/14 (every day is covered by exactly one rule).</li>
        <li><b>Accuracy</b> <span class="mk">3 marks</span> R1 3/5 = 0.6, R2 4/4 = 1.0, R3 3/5 = 0.6.</li>
        <li><b>Overall</b> <span class="mk">2 marks</span> coverage-weighted average: ${T(R`\tfrac{5}{14}(0.6) + \tfrac{4}{14}(1) + \tfrac{5}{14}(0.6) = \tfrac{10}{14} = 0.714`)}.</li>
        <li><b>OneR vs covering</b> <span class="mk">3 marks</span> OneR's rules all test one attribute and never overlap; a covering learner (e.g. sequential covering) grows rules with several conditions one at a time, removes the covered examples and repeats, so its rules can use many attributes.</li></ol>`,
      tg: { q: 'Play Tennis OneR-a IF–THEN rules-aa ezhudhi ovvoru rule coverage, accuracy, overall accuracy, covering learner-oda vithyaasam.', a: 'Plan: 3 rules → coverage 5/14, 4/14, 5/14 → accuracy 0.6, 1, 0.6 → weighted average 0.714 → OneR oru attribute, overlap illa; covering pala conditions.' } },
  ],
};

/* ---------- Animations ---------- */
const ANIMS = {
  /* NEW WORD: majority class and errors, value by value, for Outlook */
  valuecount(el){
    const G = OUT_T.parts;   // Sunny, Overcast, Rain
    const lines = [
      T(R`\text{Sunny}: [2\,Y, 3\,N] \to \text{No},\ \ e = 5 - 3 = 2`),
      T(R`\text{Overcast}: [4\,Y, 0\,N] \to \text{Yes},\ \ e = 4 - 4 = 0`),
      T(R`\text{Rain}: [3\,Y, 2\,N] \to \text{Yes},\ \ e = 5 - 3 = 2`),
      T(R`E(\text{Outlook}) = 2 + 0 + 2 = 4 \;\Rightarrow\; \tfrac{4}{14} = 0.286`)];
    const pic = (hi, crossed) => `<div class="pickrow" style="align-items:flex-start;gap:14px;flex-wrap:wrap">${G.map((p, i) => `<div style="border:2px solid ${i === hi ? '#d97706' : '#d0d5dd'};background:${i === hi ? '#fff7e6' : 'transparent'};border-radius:10px;padding:6px 10px;min-width:150px"><div class="lhead">Outlook = ${p.v} (${p.n} ${L2s('days', 'days')})</div>${yn(p.c[0], p.c[1], crossed[i] && p.m === 'No', crossed[i] && p.m === 'Yes')}${crossed[i] ? `<div style="margin-top:4px">${L2s('predict', 'predict')} ${colY(p.m)}, ${L2s('errors', 'errors')} <b>${p.e}</b></div>` : ''}</div>`).join('')}</div>`;
    const nv = p => lv(T(`n_{\\text{${p.v}}}`), L2s(`days with Outlook = ${p.v}`, `Outlook = ${p.v} days`), String(p.n), `${p.c[0]} Yes + ${p.c[1]} No`);
    const mv = (p, hot) => lv(T(R`\hat c`), L2s('majority class: the bigger count', 'majority class: periya count'), p.m, `${Math.max(p.c[0], p.c[1])} > ${Math.min(p.c[0], p.c[1])}`, hot);
    const ev = (p, hot) => lv(T('e'), L2s('mistakes when we always say the majority', 'eppovum majority sonna mistakes'), String(p.e), `${p.n} − ${Math.max(p.c[0], p.c[1])}`, hot);
    const frames = [
      { pic: pic(-1, [0, 0, 0]), upto: 0, vars: [lv('N', L2s('all training days', 'ella training days'), '14', '9 Yes + 5 No', true), lv('A', L2s('the attribute we test', 'test panra attribute'), 'Outlook', L2s('3 values', '3 values'))],
        cap: ['Take one attribute, <b>Outlook</b>, and put the 14 days into groups by its value: Sunny, Overcast, Rain.', 'Oru attribute, <b>Outlook</b>-a eduthu, 14 days-ayum adhoda value vechu groups-aa podunga: Sunny, Overcast, Rain.'] },
      { pic: pic(0, [0, 0, 0]), upto: 1, on: 0, vars: [nv(G[0]), lv('Yes', L2s('Sunny days with Play = Yes', 'Play = Yes Sunny days'), '2', 'D9, D11'), lv('No', L2s('Sunny days with Play = No', 'Play = No Sunny days'), '3', 'D1, D2, D8', true)],
        cap: ['Sunny: 5 days, 2 Yes and 3 No. Which single answer is right most often for these 5 days?', 'Sunny: 5 days, 2 Yes, 3 No. Indha 5 days-ku endha ore answer adhigama correct?'] },
      { pic: pic(0, [1, 0, 0]), upto: 1, on: 0, vars: [nv(G[0]), mv(G[0], true), ev(G[0], true)],
        cap: ['Say <b>No</b> (3 > 2). The rule IF Sunny THEN No is wrong only on the 2 Yes days (crossed): <b>e = 5 − 3 = 2</b>.', '<b>No</b> sollunga (3 > 2). Sunny-na No rule 2 Yes days-la mattum thappu (adichadhu): <b>e = 5 − 3 = 2</b>.'] },
      { pic: pic(1, [1, 1, 0]), upto: 2, on: 1, vars: [nv(G[1]), mv(G[1], true), ev(G[1], true)],
        cap: ['Overcast: all 4 days are Yes. The rule IF Overcast THEN Yes makes <b>no mistake</b>.', 'Overcast: 4 days-um Yes. Overcast-na Yes rule <b>oru mistake-um</b> pannaadhu.'] },
      { pic: pic(2, [1, 1, 1]), upto: 3, on: 2, vars: [nv(G[2]), mv(G[2], true), ev(G[2], true)],
        cap: ['Rain: 3 Yes, 2 No → say <b>Yes</b>; the 2 No days (D6, D14) are the mistakes.', 'Rain: 3 Yes, 2 No → <b>Yes</b> sollunga; 2 No days (D6, D14) dhaan mistakes.'] },
      { pic: pic(-1, [1, 1, 1]), upto: 4, on: 3, vars: [lv('E(Outlook)', L2s('total mistakes of the Outlook rule', 'Outlook rule-oda mottha mistakes'), '4', '2 + 0 + 2', true), lv(L2s('error rate', 'error rate'), L2s('share of days the rule gets wrong', 'rule thappaa sollura days pangu'), '0.286', '4 ÷ 14'), lv(L2s('accuracy', 'accuracy'), L2s('share of days it gets right', 'correct-aa sollura days pangu'), '0.714', '10 ÷ 14')],
        cap: ['Add the mistakes of the three values: <b>E(Outlook) = 4</b>. This one number is the score OneR gives to Outlook.', 'Moonu values-oda mistakes-a add pannunga: <b>E(Outlook) = 4</b>. Indha oru number dhaan OneR Outlook-ku kudukkura score.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* the error table of all four attributes, then the tie and the choice */
  errortable(el){
    const lines = [
      T(R`\text{Outlook}: 2 + 0 + 2 = 4`), T(R`\text{Temp}: 2 + 2 + 1 = 5`), T(R`\text{Humidity}: 3 + 1 = 4`), T(R`\text{Wind}: 2 + 3 = 5`),
      T(R`\min(4, 5, 4, 5) = 4:\ \text{Outlook} = \text{Humidity}`), T(R`\text{tie} \Rightarrow \text{keep the first: Outlook}`)];
    const bars = (k, best) => `<div class="chart" style="height:120px;max-width:360px">${TAB.slice(0, k).map(t => `<div class="bar"><span>${t.E}</span><div style="height:${t.E * 20}px;background:${NAMES[t.a] === best ? '#d97706' : t.E === 4 ? '#0f766e' : '#2e44b8'}"></div></div>`).join('')}</div><div class="chartx" style="max-width:360px">${TAB.slice(0, k).map(t => `<span>${NAMES[t.a]}</span>`).join('')}</div>`;
    const pic = (k, hi, best) => `<div class="pickrow" style="align-items:flex-start;flex-wrap:wrap"><div style="overflow-x:auto">${errTable(TAB.slice(0, k), hi, best)}</div><div><div class="lhead">${L2s('Total errors', 'Mottha errors')}</div>${bars(k, best)}</div></div>`;
    const E = (t, hot) => lv(`E(${NAMES[t.a]})`, L2s(`mistakes of the ${NAMES[t.a]} rule`, `${NAMES[t.a]} rule mistakes`), `${t.E}/14`, t.parts.map(p => `${p.v} ${p.e}`).join(', '), hot);
    const frames = [
      { pic: pic(1, 0), upto: 1, on: 0, vars: [E(TAB[0], true)], cap: ['Outlook (previous slide): 4 errors.', 'Outlook (munnaadi slide): 4 errors.'] },
      { pic: pic(2, 1), upto: 2, on: 1, vars: [E(TAB[0]), E(TAB[1], true), lv('Hot', L2s('a class tie [2 Yes, 2 No]', 'class tie [2 Yes, 2 No]'), 'No*', L2s('either answer: 2 errors', 'endha answer-um: 2 errors'))],
        cap: ['Temp: Hot is a 2–2 tie (we write No*, it costs 2 either way), Mild → Yes (2), Cool → Yes (1): <b>5</b>.', 'Temp: Hot 2–2 tie (No* ezhudhurom, epdiyum 2 cost), Mild → Yes (2), Cool → Yes (1): <b>5</b>.'] },
      { pic: pic(3, 2), upto: 3, on: 2, vars: [E(TAB[0]), E(TAB[1]), E(TAB[2], true)],
        cap: ['Humidity: High [3, 4] → No (3), Normal [6, 1] → Yes (1): <b>4</b>, the same as Outlook.', 'Humidity: High [3, 4] → No (3), Normal [6, 1] → Yes (1): <b>4</b>, Outlook alavu.'] },
      { pic: pic(4, 3), upto: 4, on: 3, vars: [E(TAB[0]), E(TAB[1]), E(TAB[2]), E(TAB[3], true)],
        cap: ['Wind: Weak [6, 2] → Yes (2), Strong is a 3–3 tie → No* (3): <b>5</b>. Temp and Wind are no better than ZeroR (5).', 'Wind: Weak [6, 2] → Yes (2), Strong 3–3 tie → No* (3): <b>5</b>. Temp, Wind ZeroR (5)-a vida better illa.'] },
      { pic: pic(4, -1), upto: 5, on: 4, vars: [lv('min E', L2s('smallest total', 'chinna total'), '4', 'Outlook, Humidity', true), lv(L2s('tie', 'tie'), L2s('two attributes with the same score', 'same score irukura rendu attributes'), 'Outlook = Humidity', '4 = 4')],
        cap: ['The smallest total is 4, and <b>two</b> attributes have it: a tie between Outlook and Humidity.', 'Chinna total 4, adhu <b>rendu</b> attributes-ku irukku: Outlook, Humidity naduvula tie.'] },
      { pic: pic(4, -1, 'Outlook'), upto: 6, on: 5, vars: [lv('A*', L2s('the attribute OneR keeps', 'OneR vechukkura attribute'), 'Outlook', L2s('first in the list (Witten & Frank: arbitrary)', 'list-la first (Witten & Frank: arbitrary)'), true), lv(L2s('accuracy', 'accuracy'), L2s('training accuracy of the rule', 'rule-oda training accuracy'), '0.714', '10 ÷ 14')],
        cap: ['Break the tie by a fixed rule: keep the first attribute, <b>Outlook</b> (the textbook also picks Outlook). Final rule: Sunny → No, Overcast → Yes, Rain → Yes.', 'Fixed rule-aal tie break: first attribute, <b>Outlook</b> (textbook-um Outlook dhaan). Final rule: Sunny → No, Overcast → Yes, Rain → Yes.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The totals', 'Totals'), speed: 3400 });
  },

  /* NEW WORD: buckets for numeric Temperature, B = 3 */
  buckets(el){
    const P = bucketsJS(TEMP, PLAY, 3).sorted;   // 14 sorted (value, class) pairs
    const strip = (cur, edges, dashed) => `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:3px;font-family:var(--mono);font-size:.9em">${P.map((q, i) => `<span style="display:inline-block;padding:4px 7px;border-radius:6px;background:${q[1] === 'Yes' ? '#d1fae5' : '#fde2e1'};border:${cur && i >= cur[0] && i <= cur[1] ? '3px solid #d97706' : '1px solid ' + (q[1] === 'Yes' ? '#0f766e' : '#c9403a')}">${q[0]}<sub>${q[1] === 'Yes' ? 'Y' : 'N'}</sub></span>${edges.includes(i) ? '<span style="border-left:3px solid #d97706;height:30px;margin:0 4px"></span>' : (dashed || []).includes(i) ? '<span style="border-left:2px dashed #98a2b3;height:30px;margin:0 4px"></span>' : ''}`).join('')}</div>`;
    const lines = [
      L2s('Sort the (value, class) pairs', '(value, class) pairs-a sort pannu'),
      L2s('Bucket 1: Yes reaches 3 at 69; 70 is Yes too → add it', 'Bucket 1: 69-la Yes 3; 70-um Yes → serththukko'),
      L2s('Next is 71 No → close [64 … 70]: 4 Y, 1 N → Yes', 'Adutha 71 No → close [64 … 70]: 4 Y, 1 N → Yes'),
      L2s('Bucket 2: 71 N, 72 N, 72 Y: majority has only 2 → go on', 'Bucket 2: 71 N, 72 N, 72 Y: majority 2 mattum → thodaru'),
      L2s('75 Y, 75 Y: Yes reaches 3; next 80 is No → close [71 … 75]: 3 Y, 2 N → Yes', '75 Y, 75 Y: Yes 3; adutha 80 No → close [71 … 75]: 3 Y, 2 N → Yes'),
      L2s('Bucket 3 (the rest, may be small): [80 … 85]: 2 Y, 2 N → No (tie)', 'Bucket 3 (meedhi, chinnadha irukkalaam): [80 … 85]: 2 Y, 2 N → No (tie)'),
      L2s('Merge buckets 1 and 2 (both Yes); cut = (75 + 80) / 2 = 77.5', 'Buckets 1, 2 merge (rendum Yes); cut = (75 + 80) / 2 = 77.5'),
      L2s('Rule: ≤ 77.5 → Yes, > 77.5 → No; E = 3 + 2 = 5', 'Rule: ≤ 77.5 → Yes, > 77.5 → No; E = 3 + 2 = 5')];
    const Bv = lv('B', L2s('minimum examples of the majority class per bucket', 'oru bucket-la majority class minimum examples'), '3', 'Witten & Frank (Holte: 6)');
    const cnt = (k, v, calc, hot) => lv(k, L2s('count of the bucket being filled', 'fill aagura bucket count'), v, calc, hot);
    const frames = [
      { pic: strip(null, []), upto: 1, on: 0, vars: [Bv, lv('N', L2s('days', 'days'), '14', '9 Yes, 5 No')], cap: ['Sort the 14 temperatures and keep each day\'s class with it (green = Yes, red = No).', '14 temperatures-a sort panni, ovvoru day-oda class-ayum kooda vechukkonga (green = Yes, red = No).'] },
      { pic: strip([0, 3], []), upto: 2, on: 1, vars: [Bv, cnt('Yes', '3', '64, 68, 69', true), cnt('No', '1', '65')], cap: ['Fill bucket 1 from the left. At 69 the majority (Yes) has 3 = B examples, but the next day, 70, is also Yes, so we keep it.', 'Left-la irundhu bucket 1-a fill pannunga. 69-la majority (Yes)-ku 3 = B examples, aana adutha day 70-um Yes, so adhaiyum serkkurom.'] },
      { pic: strip([0, 4], [4]), upto: 3, on: 2, vars: [Bv, lv(L2s('bucket 1', 'bucket 1'), L2s('closed bucket', 'close aana bucket'), '[64 … 70] → Yes', '4 Y, 1 N', true)], cap: ['The next day, 71, is No (another class, another value): <b>close</b> bucket 1 → Yes.', 'Adutha day 71 No (vera class, vera value): bucket 1-a <b>close</b> → Yes.'] },
      { pic: strip([5, 7], [4]), upto: 4, on: 3, vars: [Bv, cnt('No', '2', '71, 72'), cnt('Yes', '1', '72')], cap: ['Bucket 2 starts: 71 N, 72 N, 72 Y. The majority has only 2 &lt; 3, so we cannot close. (We could never cut between the two 72s anyway.)', 'Bucket 2 start: 71 N, 72 N, 72 Y. Majority 2 &lt; 3 mattum, so close panna mudiyaadhu. (Rendu 72 naduvula eppovum cut panna mudiyaadhu.)'] },
      { pic: strip([5, 9], [4, 9]), upto: 5, on: 4, vars: [Bv, cnt('Yes', '3', '72, 75, 75', true), lv(L2s('bucket 2', 'bucket 2'), L2s('closed bucket', 'close aana bucket'), '[71 … 75] → Yes', '3 Y, 2 N', true)], cap: ['After the two 75s, Yes has 3 = B, and the next day, 80, is No: <b>close</b> bucket 2 → Yes.', 'Rendu 75-ku appuram Yes-ku 3 = B, adutha day 80 No: bucket 2-a <b>close</b> → Yes.'] },
      { pic: strip([10, 13], [4, 9]), upto: 6, on: 5, vars: [Bv, lv(L2s('bucket 3', 'bucket 3'), L2s('the rest of the days', 'meedhi days'), '[80 … 85] → No', '2 Y, 2 N (tie → No)', true)], cap: ['The remaining 4 days form the last bucket. It is a 2–2 tie; our fixed rule says No.', 'Meedhi 4 days kadaisi bucket. 2–2 tie; namma fixed rule No sollum.'] },
      { pic: strip(null, [9], [4]), upto: 7, on: 6, vars: [lv('cut', L2s('boundary of the merged buckets', 'merge aana buckets ellai'), '77.5', '(75 + 80) ÷ 2', true)], cap: ['Buckets 1 and 2 both say Yes, so <b>merge</b> them: the dashed edge disappears. The only cut is halfway between 75 and 80.', 'Buckets 1, 2 rendum Yes, so <b>merge</b>: dashed edge poidum. 75, 80 naduvula ore cut.'] },
      { pic: strip(null, [9], [4]), upto: 8, on: 7, vars: [lv('E', L2s('training errors of the Temperature rule', 'Temperature rule training errors'), '5', '3 (No days ≤ 77.5) + 2 (tie bucket)', true), lv(L2s('rate', 'rate'), L2s('error rate', 'error rate'), '0.357', '5 ÷ 14')], cap: ['Rule: temperature ≤ 77.5 → Yes, &gt; 77.5 → No. Errors: 3 No days below the cut and 2 in the tie bucket: <b>5</b>, as many as ZeroR.', 'Rule: temperature ≤ 77.5 → Yes, &gt; 77.5 → No. Errors: cut-ku keezha 3 No days, tie bucket-la 2: <b>5</b>, ZeroR alavu.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('Holte\'s rule, step by step (B = 3)', 'Holte rule, step by step (B = 3)'), speed: 3600 });
  },

  /* trace one_r on the shop data with two attributes */
  codetrace(el){
    const code = PY_ONER.split('\n').concat(['', 'print(one_r(shop, ["Came", "Asked"], "Buys"))']).map(s => typeof esc === 'function' ? esc(s) : escH(s));
    const L = { maj: 1, best0: 4, loopA: 5, rule: 6, err0: 7, loopV: 8, labels: 9, m: 10, rulev: 11, err: 12, print: 13, cmp: 14, best: 15, ret: 16, call: 18 };
    const COL = { Came: 0, Asked: 2 };
    const tbl = (a, v) => `<table class="t mini"><tr><th>#</th><th>Came</th><th>Asked</th><th>Buys</th></tr>${SHOP.map((r, i) => { const on = a && r[COL[a]] === v; return `<tr${on ? ' style="background:#fff7e6;font-weight:700"' : ''}><td>C${i + 1}</td><td>${r[0]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`; }).join('')}</table>`;
    const OUT1 = "Came {'Alone': 'No', 'Family': 'Yes'} errors: 4", OUT2 = "Asked {'No': 'No', 'Yes': 'Yes'} errors: 2", OUT3 = "('Asked', {'No': 'No', 'Yes': 'Yes'}, 2)";
    const pic = (a, v, out) => `<div class="pickrow" style="align-items:flex-start;flex-wrap:wrap"><div>${tbl(a, v)}</div>${out && out.length ? `<div><div class="lhead">Output</div><div class="out">${out.map(escH).join('<br>')}</div></div>` : ''}</div>`;
    const labOf = (a, v) => SHOP.filter(r => r[COL[a]] === v).map(r => r[3]);
    const showL = (a, v) => '[' + labOf(a, v).map(x => `'${x}'`).join(', ') + ']';
    const A = (v, hot) => lv('a', L2s('the attribute being scored', 'score aagura attribute'), `"${v}"`, 'attrs', hot);
    const V = (v, a, hot) => lv('v', L2s('the value handled now', 'ippo handle aagura value'), `"${v}"`, `sorted(set(...)) of ${a}`, hot);
    const LB = (a, v, hot) => lv('labels', L2s('Buys of the matching rows (shaded)', 'match aagura rows-oda Buys (shade)'), showL(a, v), `${labOf(a, v).filter(x => x === 'Yes').length} Yes, ${labOf(a, v).filter(x => x === 'No').length} No`, hot);
    const M = (m, calc, hot) => lv('m', L2s('majority of labels', 'labels majority'), `"${m}"`, calc, hot);
    const R_ = (v, hot) => lv('rule', L2s('value → majority, so far', 'ippo varaikkum value → majority'), v, '', hot);
    const EE = (v, calc, hot) => lv('errors', L2s('mistakes of this attribute so far', 'ippo varaikkum indha attribute mistakes'), String(v), calc, hot);
    const BB = (v, calc, hot) => lv('best', L2s('(attribute, rule, errors) with the fewest errors', 'kammi errors (attribute, rule, errors)'), v, calc, hot);
    const f = (on, a, v, out, vars, cap) => ({ on, pic: pic(a, v, out), vars, cap });
    const frames = [
      f(L.call, null, null, [], [lv('attrs', L2s('the attributes to try', 'try panna vendiya attributes'), '["Came", "Asked"]', L2s('given in the call', 'call-la kuduthadhu'), true), lv('target', L2s('the class column', 'class column'), '"Buys"', '')], ['Call <code>one_r</code> on the 12 customers, trying two attributes: Came and Asked.', '12 customers-la Came, Asked rendu attributes-oda <code>one_r</code> call.']),
      f(L.best0, null, null, [], [BB('None', L2s('nothing chosen yet', 'innum edhuvum choose aagala'), true)], ['<code>best</code> starts empty: no attribute has been scored yet.', '<code>best</code> empty-aa start: innum endha attribute-um score aagala.']),
      f(L.loopA, null, null, [], [A('Came', true), BB('None', '')], ['Outer loop: first attribute <b>Came</b>.', 'Veliya loop: first attribute <b>Came</b>.']),
      f(L.err0, null, null, [], [A('Came'), R_('{}', true), EE(0, L2s('reset for each attribute', 'ovvoru attribute-kkum reset'), true)], ['A fresh <code>rule</code> and <code>errors = 0</code> for this attribute.', 'Indha attribute-ku pudhu <code>rule</code>, <code>errors = 0</code>.']),
      f(L.loopV, 'Came', 'Alone', [], [A('Came'), V('Alone', 'Came', true)], ['Inner loop over the values of Came in sorted order: first <b>Alone</b>.', 'Came values mela sorted order-la ulla loop: first <b>Alone</b>.']),
      f(L.labels, 'Came', 'Alone', [], [V('Alone', 'Came'), LB('Came', 'Alone', true)], ['Collect Buys of the 6 customers who came alone (shaded): 2 Yes, 4 No.', 'Thaniyaa vandha 6 customers-oda Buys (shade): 2 Yes, 4 No.']),
      f(L.m, 'Came', 'Alone', [], [LB('Came', 'Alone'), M('No', '4 > 2', true)], ['<code>majority</code> → <b>"No"</b>.', '<code>majority</code> → <b>"No"</b>.']),
      f(L.err, 'Came', 'Alone', [], [M('No', '4 > 2'), R_("{'Alone': 'No'}"), EE(2, '0 + 6 − 4', true)], ['Store Alone → No and add its mistakes: 6 − 4 = <b>2</b>.', 'Alone → No store panni mistakes add: 6 − 4 = <b>2</b>.']),
      f(L.loopV, 'Came', 'Family', [], [V('Family', 'Came', true), EE(2, '')], ['Next value: <b>Family</b>.', 'Adutha value: <b>Family</b>.']),
      f(L.labels, 'Came', 'Family', [], [V('Family', 'Came'), LB('Came', 'Family', true)], ['Buys of the 6 family customers: 4 Yes, 2 No.', '6 family customers Buys: 4 Yes, 2 No.']),
      f(L.err, 'Came', 'Family', [], [M('Yes', '4 > 2', true), R_("{'Alone': 'No', 'Family': 'Yes'}"), EE(4, '2 + 6 − 4', true)], ['m = "Yes"; errors = 2 + 2 = <b>4</b>.', 'm = "Yes"; errors = 2 + 2 = <b>4</b>.']),
      f(L.print, null, null, [OUT1], [R_("{'Alone': 'No', 'Family': 'Yes'}"), EE(4, 'E(Came)', true)], ['The value loop is over. Print the rule of Came and its 4 errors.', 'Value loop mudinjudhu. Came rule-um 4 errors-um print.']),
      f(L.best, null, null, [OUT1], [lv('best is None', L2s('first attribute?', 'first attribute-aa?'), 'True', '', true), BB("('Came', {...}, 4)", L2s('first attribute → best so far', 'first attribute → ippo varaikkum best'), true)], ['<code>best is None</code> is True, so Came becomes the best so far.', '<code>best is None</code> True, so Came ippo varaikkum best.']),
      f(L.loopA, null, null, [OUT1], [A('Asked', true), BB("('Came', {...}, 4)", '')], ['Outer loop: next attribute <b>Asked</b>.', 'Veliya loop: adutha attribute <b>Asked</b>.']),
      f(L.err0, null, null, [OUT1], [A('Asked'), R_('{}', true), EE(0, L2s('reset', 'reset'), true)], ['Reset rule and errors for Asked.', 'Asked-ku rule, errors reset.']),
      f(L.labels, 'Asked', 'No', [OUT1], [V('No', 'Asked', true), LB('Asked', 'No', true)], ['Value <b>No</b> (sorted: "No" before "Yes"): 1 Yes, 5 No.', 'Value <b>No</b> (sorted: "No" "Yes"-ku munnaadi): 1 Yes, 5 No.']),
      f(L.err, 'Asked', 'No', [OUT1], [M('No', '5 > 1', true), R_("{'No': 'No'}"), EE(1, '0 + 6 − 5', true)], ['m = "No"; errors = 6 − 5 = <b>1</b>.', 'm = "No"; errors = 6 − 5 = <b>1</b>.']),
      f(L.labels, 'Asked', 'Yes', [OUT1], [V('Yes', 'Asked', true), LB('Asked', 'Yes', true)], ['Value <b>Yes</b>: 5 Yes, 1 No (C11 asked but did not buy).', 'Value <b>Yes</b>: 5 Yes, 1 No (C11 kettaanga, aana vaangala).']),
      f(L.err, 'Asked', 'Yes', [OUT1], [M('Yes', '5 > 1', true), R_("{'No': 'No', 'Yes': 'Yes'}"), EE(2, '1 + 6 − 5', true)], ['m = "Yes"; errors = 1 + 1 = <b>2</b>.', 'm = "Yes"; errors = 1 + 1 = <b>2</b>.']),
      f(L.print, null, null, [OUT1, OUT2], [EE(2, 'E(Asked)', true)], ['Print the rule of Asked and its 2 errors.', 'Asked rule-um 2 errors-um print.']),
      f(L.cmp, null, null, [OUT1, OUT2], [lv('errors < best[2]', L2s('fewer errors than the best so far?', 'ippo best-a vida kammi errors-aa?'), 'True', '2 < 4', true)], ['Compare: 2 &lt; 4 is True.', 'Compare: 2 &lt; 4 True.']),
      f(L.best, null, null, [OUT1, OUT2], [BB("('Asked', {'No': 'No', 'Yes': 'Yes'}, 2)", L2s('Asked replaces Came', 'Asked Came-a replace pannudhu'), true)], ['Asked replaces Came as the best.', 'Asked Came-a replace panni best aagudhu.']),
      f(L.ret, null, null, [OUT1, OUT2], [BB("('Asked', {'No': 'No', 'Yes': 'Yes'}, 2)", L2s('returned', 'return aachu'), true)], ['No attributes left: return <code>best</code>.', 'Attributes mudinjiduchu: <code>best</code> return.']),
      f(L.call, null, null, [OUT1, OUT2, OUT3], [lv(L2s('result', 'result'), L2s('the OneR rule for the shop', 'kadai-ku OneR rule'), 'Asked', L2s('2 errors of 12, accuracy 0.833', '12-la 2 errors, accuracy 0.833'), true)], ['Printed: the same answer Murugan found by hand on the first slide.', 'Print aanadhu: first slide-la Murugan kaila kandupidicha adhe answer.']),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Majority class of a value', R`\hat c(v) = \arg\max_{c}\ n_{v,c}`, 'The class seen most often among the examples with A = v; the rule predicts it.'],
  ['Errors of one value', R`e(v) = n_v - \max_c n_{v,c}`, 'Examples of value v that are not of the majority class.'],
  ['Errors of an attribute', R`E(A) = \sum_{v \in \text{Values}(A)} e(v)`, 'Total training mistakes of the rule set of attribute A.'],
  ['OneR choice', R`A^{*} = \arg\min_{A} E(A)`, 'Keep the attribute with the fewest errors; break ties by a fixed rule (first attribute).'],
  ['Error rate and accuracy', R`\text{err} = \frac{E(A)}{N},\qquad \text{acc} = 1 - \frac{E(A)}{N}`, 'Play Tennis, Outlook: 4/14 = 0.286 and 0.714.'],
  ['ZeroR baseline', R`E_0 = N - \max_c n_c,\qquad \text{acc}_0 = \frac{\max_c n_c}{N}`, 'Always predict the majority class: 9/14 = 0.643 on Play Tennis.'],
  ['Numeric buckets', R`\max_c n_{b,c} \ge B,\qquad t = \frac{x_i + x_{i+1}}{2}`, 'Each bucket holds at least B majority examples (Holte: B = 6); cuts lie halfway between neighbours.'],
];
const PH_TG = {
  'The class seen most often among the examples with A = v; the rule predicts it.': `A = v irukura examples-la adhigama vara class; rule adha predict pannum.`,
  'Examples of value v that are not of the majority class.': `Value v-la majority class illaadha examples.`,
  'Total training mistakes of the rule set of attribute A.': `Attribute A-oda rule set-oda mottha training mistakes.`,
  'Keep the attribute with the fewest errors; break ties by a fixed rule (first attribute).': `Kammi errors attribute-a vechukko; tie-a fixed rule-aal break pannu (first attribute).`,
  'Play Tennis, Outlook: 4/14 = 0.286 and 0.714.': `Play Tennis, Outlook: 4/14 = 0.286, 0.714.`,
  'Always predict the majority class: 9/14 = 0.643 on Play Tennis.': `Eppovum majority class predict: Play Tennis-la 9/14 = 0.643.`,
  'Each bucket holds at least B majority examples (Holte: B = 6); cuts lie halfway between neighbours.': `Ovvoru bucket-layum kuraindhadhu B majority examples (Holte: B = 6); cuts pakkatthu values naduvula.`,
};

LESSONS.push({
 num: 18, co: 'CO2', k: 'K2', title: 'One Rule (OneR)',
 sub: 'Build the best one-attribute rule by counting errors, by hand and in Python, handle ties, numbers and missing values, and use it as a baseline',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
