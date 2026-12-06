/* Topic 22 · ECLAT: equivalence class transformation (Unit II · Rule-based learning · CO2) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)
const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* Han & Kamber, Data Mining (3rd ed.), Table 6.1: 9 transactions, items I1..I5, minimum support count 2 */
const HK = [['T100', ['I1', 'I2', 'I5']], ['T200', ['I2', 'I4']], ['T300', ['I2', 'I3']], ['T400', ['I1', 'I2', 'I4']], ['T500', ['I1', 'I3']],
  ['T600', ['I2', 'I3']], ['T700', ['I1', 'I3']], ['T800', ['I1', 'I2', 'I3', 'I5']], ['T900', ['I1', 'I2', 'I3']]];
/* Murugan's kirana shop: 6 bills (used in the story, the code trace and the real-world task) */
const SHOP = [[1, ['bread', 'milk', 'tea']], [2, ['bread', 'milk']], [3, ['milk', 'tea', 'sugar']], [4, ['bread', 'milk', 'sugar']], [5, ['bread', 'tea']], [6, ['bread', 'milk', 'tea', 'sugar']]];
const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const vert = tr => { const v = {}; tr.forEach(([t, its]) => its.forEach(i => { (v[i] = v[i] || []).push(t); })); Object.keys(v).forEach(k => v[k].sort(cmp)); return v; };
const inter = (a, b) => a.filter(x => b.includes(x));
const minus = (a, b) => a.filter(x => !b.includes(x));
const nm = s => s.join('');                                   // ['I1','I2'] → I1I2
const brace = s => '{' + s.join(', ') + '}';                  // ['I1','I2'] → {I1, I2}
const tl = a => a.length ? '{' + a.join(', ') + '}' : '∅';     // a TID-set as text
const ttex = a => a.length ? `\\{${a.join(',\\,')}\\}` : '\\varnothing';
/* ECLAT in JavaScript, in exactly the order of the Python on the slides; every step is recorded for the animations */
const eclatJS = (tr, minsup) => {
  const v = vert(tr), items = Object.keys(v).sort(cmp).filter(i => v[i].length >= minsup).map(i => [i, v[i]]);
  const found = [], ev = [];
  const rec = (prefix, its, depth) => {
    its.forEach(([it, tids], i) => {
      const nw = prefix.concat(it);
      found.push([nw, tids]); ev.push({ type: 'found', set: nw, tids, depth });
      const suf = [];
      its.slice(i + 1).forEach(([o, ot]) => { const t = inter(tids, ot), ok = t.length >= minsup; ev.push({ type: 'inter', a: nw, b: o, ta: tids, tb: ot, t, ok, depth }); if (ok) suf.push([o, t]); });
      if (suf.length){ ev.push({ type: 'call', set: nw, items: suf.map(s => s[0]), cls: suf, depth }); rec(nw, suf, depth + 1); }
    });
    ev.push({ type: 'ret', set: prefix, depth });
  };
  rec([], items, 0);
  return { v, items, found, ev, nInter: ev.filter(e => e.type === 'inter').length, nPruned: ev.filter(e => e.type === 'inter' && !e.ok).length };
};
const HKV = vert(HK), HKR = eclatJS(HK, 2);
const bySize = arr => arr.slice().sort((a, b) => a[0].length - b[0].length || cmp(nm(a[0]), nm(b[0])));
/* merge-style intersection of two sorted TID lists, step by step (cost ≤ |A| + |B| comparisons) */
const mergeSteps = (A, B) => {
  const st = []; let i = 0, j = 0; const out = [];
  while (i < A.length && j < B.length){
    const a = A[i], b = B[j], eq = a === b, lt = cmp(a, b) < 0;
    st.push({ i, j, a, b, eq, lt, out: out.slice() });
    if (eq){ out.push(a); i++; j++; } else if (lt) i++; else j++;
  }
  return { st, out, i, j };
};
const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const HTABLE = `<table class="t mini"><tr><th>TID</th><th>${L2s('Items bought', 'Vaangina items')}</th></tr>${HK.map(([t, its]) => `<tr><td>${t}</td><td>${its.join(', ')}</td></tr>`).join('')}</table>`;
const VTABLE = `<table class="t mini"><tr><th>${L2s('Item', 'Item')}</th><th>TID-set t(item)</th><th>${L2s('support count', 'support count')}</th></tr>${Object.keys(HKV).sort(cmp).map(i => `<tr><td><b>${i}</b></td><td>${tl(HKV[i])}</td><td><b>${HKV[i].length}</b></td></tr>`).join('')}</table>`;
const SHOPV = vert(SHOP);
const SHOP_H = `<table class="t mini"><tr><th>Bill</th><th>Items</th></tr>${SHOP.map(([t, its]) => `<tr><td>${t}</td><td>${its.join(', ')}</td></tr>`).join('')}</table>`;
const SHOP_V = `<table class="t mini"><tr><th>Item</th><th>Bills</th></tr>${Object.keys(SHOPV).sort(cmp).map(i => `<tr><td><b>${i}</b></td><td>${tl(SHOPV[i])}</td></tr>`).join('')}</table>`;
/* the prefix tree of the Han & Kamber run as an indented outline (used on a slide and in the animation) */
const outline = (upto, cur) => {
  const rows = [`<div class="pt-row" style="font-weight:700">{ } ${L2s('(empty prefix: the root)', '(empty prefix: root)')}</div>`];
  HKR.ev.slice(0, upto).forEach((e, k) => {
    if (e.type === 'found') rows.push(`<div class="pt-row" style="padding-left:${12 + 22 * (e.set.length - 1)}px;${k === cur ? 'background:#fef3c7;border-radius:6px;' : ''}">└ <b style="color:#0f766e">${brace(e.set)}</b> <span class="stepinfo">sup ${e.tids.length}</span></div>`);
    if (e.type === 'inter' && !e.ok) rows.push(`<div class="pt-row" style="padding-left:${12 + 22 * e.a.length}px;color:#c9403a;${k === cur ? 'background:#fee2e2;border-radius:6px;' : ''}">✗ <s>${brace(e.a.concat(e.b))}</s> <span class="stepinfo">sup ${e.t.length} &lt; 2: ${L2s('pruned', 'prune')}</span></div>`);
  });
  return `<div class="ptree" style="font-family:var(--mono);font-size:.86em;line-height:1.55;max-height:330px;overflow:auto;border:1px solid #e5e7eb;border-radius:10px;padding:8px 10px;background:#fff">${rows.join('')}</div>`;
};
const FULL_OUTLINE = outline(HKR.ev.length, -1);

/* ── Python shared by the examples and the tasks (no backslashes inside, so it is safe in a JS template) ── */
const PY_HK = `transactions = {
    "T100": ["I1", "I2", "I5"],
    "T200": ["I2", "I4"],
    "T300": ["I2", "I3"],
    "T400": ["I1", "I2", "I4"],
    "T500": ["I1", "I3"],
    "T600": ["I2", "I3"],
    "T700": ["I1", "I3"],
    "T800": ["I1", "I2", "I3", "I5"],
    "T900": ["I1", "I2", "I3"],
}`;
const PY_VERT = `def to_vertical(transactions):
    vertical = {}
    for tid, items in transactions.items():
        for item in items:
            vertical.setdefault(item, set()).add(tid)
    return vertical`;
const PY_ECLAT = `def eclat(prefix, items, minsup, found):
    for i in range(len(items)):
        item, tids = items[i]
        new = prefix + [item]
        found[tuple(new)] = len(tids)
        suffix = []
        for other, otids in items[i + 1:]:
            t = tids & otids
            if len(t) >= minsup:
                suffix.append((other, t))
        if suffix:
            eclat(new, suffix, minsup, found)
    return found`;

/* ── Thanglish for short phrases: word meanings, symbol meanings and formula notes (looked up by the app) ── */
const PH_TG = {
  /* formula sheet notes */
  'TID-set of X: the IDs of the transactions that contain every item of X.': 'X-oda TID-set: X-la irukura ella items-um irukura transactions-oda IDs.',
  'Support count = size of the TID-set. No scan of the database is needed.': 'Support count = TID-set size. Database-a thirumba scan panna vendaam.',
  'A transaction contains X ∪ Y exactly when it contains X and contains Y.': 'Oru transaction-la X-um Y-um irundha dhaan X ∪ Y irukkum.',
  'Adding items can only shrink the TID-set, so support never goes up (Apriori property).': 'Items add panna TID-set chinnadhaa dhaan aagum, so support yeraadhu (Apriori property).',
  'All itemsets that share the prefix P form one class; each class is mined on its own.': 'Ore prefix P irukura itemsets ellam oru class; ovvoru class-um thaniyaa mine aagum.',
  'dEclat stores only the TIDs that are lost; support drops by the size of the diffset.': 'dEclat poana TIDs-a mattum store pannum; diffset size alavukku support korayum.',
  'Rules come from the frequent itemsets exactly as in Apriori (Topic 21).': 'Rules frequent itemsets-la irundhu Apriori (Topic 21) maadhiriye varum.',
  /* word meanings */
  'one row of the data: one bill, one basket': 'data-la oru row: oru bill, oru basket',
  'transaction ID: the bill number': 'transaction ID: bill number',
  'the set of TIDs of the transactions that contain the itemset': 'andha itemset irukura transactions-oda TIDs set',
  'each row is a transaction with its list of items (TID → items)': 'ovvoru row-um oru transaction, adhoda items list (TID → items)',
  'each row is an item with its TID-set (item → TIDs)': 'ovvoru row-um oru item, adhoda TID-set (item → TIDs)',
  'the elements that are in both sets': 'rendu set-layum irukura elements',
  'the first items of an itemset, written in a fixed (sorted) order': 'itemset-oda first items, oru fixed (sorted) order-la',
  'all itemsets with the same prefix; mined separately': 'ore prefix irukura ella itemsets; thaniyaa mine aagum',
  'go deep along one branch first, then come back (like a stack)': 'modhalla oru branch-la aazhamaa ponga, appuram thirumba vaanga (stack maadhiri)',
  'finish a whole level before starting the next (Apriori)': 'oru level full-aa mudichu appuram adutha level (Apriori)',
  'the TIDs that are lost when one more item is added': 'innoru item add pannumbodhu poana TIDs',
  'an itemset whose support count is at least minsup': 'support count minsup-ku mela (illa equal) irukura itemset',
  'cutting a branch because its support is below minsup': 'support minsup-ku keezha irukradhaala branch-a vettradhu',
  'reading every transaction of the database once': 'database-la ovvoru transaction-ayum oru thadava padikkuradhu',
  'support of a superset ≤ support of any of its subsets': 'superset support ≤ adhoda endha subset support-um',
  'a number whose binary digits mark which TIDs are present': 'binary digits-la endha TIDs irukku nu mark panra number',
  'the minimum support count an itemset needs to be frequent': 'frequent aaga oru itemset-ku venum minimum support count',
  'the share of transactions with X that also have Y': 'X irukura transactions-la Y-um irukura pangu',
  /* symbol meanings */
  'TID-set of the itemset X': 'itemset X-oda TID-set',
  'size of a set: how many elements': 'set-oda size: evlo elements',
  'intersection: TIDs present in both': 'intersection: rendulayum irukura TIDs',
  'set difference: TIDs in the first set but not in the second': 'set difference: first set-la irukku, second-la illaadha TIDs',
  'support count of X': 'X-oda support count',
  'minimum support count': 'minimum support count',
  'number of transactions': 'transactions ennikkai',
  'the common prefix of a class': 'oru class-oda common prefix',
  'the class of itemsets with prefix P': 'prefix P irukura itemsets class',
  'diffset of PXY relative to PX': 'PX-oda compare panna PXY-oda diffset',
  'support count of PX (the parent)': 'PX-oda support count (parent)',
  'confidence of the rule X → Y': 'X → Y rule-oda confidence',
  'the vertical layout: item → set of TIDs': 'vertical layout: item → TIDs set',
  'the current prefix (a list of items)': 'ippo irukura prefix (items list)',
  'the class: list of (item, TID-set) pairs': 'class: (item, TID-set) pairs list',
  'one item of the class and its TID-set': 'class-la oru item, adhoda TID-set',
  'prefix + [item]: the itemset found now': 'prefix + [item]: ippo kidaicha itemset',
  'TID-set of new ∪ other (an intersection)': 'new ∪ other-oda TID-set (oru intersection)',
  'the new class [new] for the next level': 'adutha level-ku pudhu class [new]',
  'dictionary: itemset → support count': 'dictionary: itemset → support count',
  'an integer whose bit k is 1 when TID k has the item': 'TID k-la item irundha bit k = 1 aagura integer',
  'bitwise AND: 1 only where both have 1': 'bitwise AND: rendulayum 1 irukura idathula mattum 1',
  'number of 1 bits = support count': '1 bits ennikkai = support count',
  'TIDs that a bill-book page lists for an item': 'oru item page-la irukura bill numbers',
  'the common bills of bread and milk': 'bread, milk rendukkum common bills',
  'number of bills': 'bills ennikkai',
  'TID-set of I1': 'I1-oda TID-set', 'TID-set of I2': 'I2-oda TID-set',
  'the common TIDs of I1 and I2': 'I1, I2 rendukkum common TIDs',
  'support count of {I1, I2}': '{I1, I2}-oda support count',
  'TID-set of the prefix PX': 'prefix PX-oda TID-set', 'TID-set of PY': 'PY-oda TID-set',
  'TIDs lost when Y joins PX': 'PX-la Y serumbodhu poana TIDs',
  'support count of PXY': 'PXY-oda support count',
  'Apriori: scans of the database': 'Apriori: database scans',
  'ECLAT: scans of the database': 'ECLAT: database scans',
  'total length of all TID-sets': 'ella TID-sets-oda mottha length',
  'intersections done by ECLAT': 'ECLAT panna intersections',
  'longest frequent itemset': 'romba neelamaana frequent itemset',
  'support of the whole rule X ∪ Y': 'full rule X ∪ Y-oda support',
  'how much more often Y comes with X than alone': 'Y thaniyaa varradha vida X-oda evlo adhigama varudhu',
};

/* ---------- Idea 1: real life first (a story slide before the theory) ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? Two notebooks in a kirana shop', b: `
    <p class="big">Murugan runs a kirana shop in Madurai. He writes every bill in a notebook, <b>one line per bill</b>. His son Karthik keeps a <b>second notebook</b>: one page per item, and on it he writes the <b>bill numbers</b> in which that item was sold.</p>
    <div class="story2">
      <div class="sq bad"><b>Father's notebook (bill → items)</b>${SHOP_H}
        <p class="stepinfo">"How many bills had <b>bread and milk</b>?" He must read <b>all 6 bills</b> again, one by one. For bread, milk <b>and</b> tea he reads all 6 bills <b>again</b>.</p></div>
      <div class="sq good"><b>Son's notebook (item → bills)</b>${SHOP_V}
        <p class="stepinfo">Karthik opens two pages and keeps the <b>common</b> bill numbers: bread {1, 2, 4, 5, 6} and milk {1, 2, 3, 4, 6} → <b>{1, 2, 4, 6}: 4 bills</b>. With tea {1, 3, 5, 6} → <b>{1, 6}: 2 bills</b>. No bill is read again.</p></div>
    </div>
    <div class="remember"><b>This is ECLAT.</b> Apriori (Topic 21) works like the father: it scans the whole database again at every level. ECLAT works like the son: it turns the data <b>sideways</b> once (item → list of transaction IDs) and then finds every support by <b>keeping the common IDs</b> of two lists.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🛒 <b>Supermarket combos</b>: which items to put on one offer?</div><div>🍛 <b>Food apps</b>: "frequently ordered together"</div><div>🩺 <b>Hospitals</b>: which symptoms appear together in patient records?</div><div>🌐 <b>Websites</b>: which pages are visited in the same session?</div></div>`,
  tb: `
    <p class="big">Murugan Madurai-la oru kirana kadai vechirukkaaru. Ovvoru bill-ayum notebook-la <b>oru bill-ku oru line</b>-aa ezhudhuvaaru. Avaroda paiyan Karthik <b>innoru notebook</b> vechirukkaan: ovvoru item-ukkum oru page, adhula andha item vitha <b>bill numbers</b>-a ezhudhuvaan.</p>
    <div class="story2">
      <div class="sq bad"><b>Appa notebook (bill → items)</b>${SHOP_H}
        <p class="stepinfo">"<b>Bread-um milk-um</b> evlo bills-la?" Avar <b>ella 6 bills-ayum</b> thirumba onnu onnaa padikkanum. Bread, milk <b>kooda</b> tea-ku <b>thirumba</b> 6 bills-um padikkanum.</p></div>
      <div class="sq good"><b>Paiyan notebook (item → bills)</b>${SHOP_V}
        <p class="stepinfo">Karthik rendu pages open panni <b>common</b> bill numbers-a mattum edukkuraan: bread {1, 2, 4, 5, 6}, milk {1, 2, 3, 4, 6} → <b>{1, 2, 4, 6}: 4 bills</b>. Tea {1, 3, 5, 6} kooda → <b>{1, 6}: 2 bills</b>. Endha bill-um thirumba padikkala.</p></div>
    </div>
    <div class="remember"><b>Idhu dhaan ECLAT.</b> Apriori (Topic 21) appa maadhiri: ovvoru level-layum full database-a thirumba scan pannum. ECLAT paiyan maadhiri: data-va oru thadava <b>pakkavaatula</b> thiruppum (item → transaction IDs list), appuram rendu lists-la <b>common IDs</b>-a vechu ella support-um kandupidikkum.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🛒 <b>Supermarket combos</b>: endha items-a oru offer-la podalaam?</div><div>🍛 <b>Food apps</b>: "frequently ordered together"</div><div>🩺 <b>Hospitals</b>: patient records-la endha symptoms serndhu varudhu?</div><div>🌐 <b>Websites</b>: ore session-la endha pages visit aagudhu?</div></div>`,
  help: { say: 'Turning the data sideways (item → bill numbers) lets you find "how many bills had both" by keeping only the common numbers of two short lists, instead of reading every bill again.',
    steps: [['Bread page and milk page:', R`t(\text{bread}) = \{1,2,4,5,6\},\quad t(\text{milk}) = \{1,2,3,4,6\}`], ['Keep the common bill numbers:', R`t(\text{bread}) \cap t(\text{milk}) = \{1,2,4,6\}`], ['The support count is the size of that list:', R`\text{sup}(\{\text{bread},\text{milk}\}) = |\{1,2,4,6\}| = 4`], ['Add tea: intersect the answer with the tea page.', R`\{1,2,4,6\} \cap \{1,3,5,6\} = \{1,6\} \Rightarrow \text{sup} = 2`]],
    answer: 'Bread and milk: 4 bills. Bread, milk and tea: 2 bills. Found from the item pages only, without reading the bills again.',
    tg: { say: 'Data-va pakkavaatula thiruppuna (item → bill numbers), "rendum evlo bills-la" nu kandupidikka ovvoru bill-ayum thirumba padikka vendaam; rendu chinna lists-la common numbers-a mattum eduthaa podhum.',
      steps: ['Bread page, milk page:', 'Common bill numbers-a mattum vechukonga:', 'Support count = andha list-oda size:', 'Tea add pannunga: answer-a tea page-oda intersect pannunga.'],
      answer: 'Bread, milk: 4 bills. Bread, milk, tea: 2 bills. Item pages-la irundhe kandupidichom, bills-a thirumba padikkala.' } },
  check: { q: 'Which notebook answers "how many bills had both bread and milk?" without reading every bill again?', opts: [['The father\'s notebook (bill → items)', 'Appa notebook (bill → items)'], ['The son\'s notebook (item → bills)', 'Paiyan notebook (item → bills)'], ['Neither: you always read every bill', 'Rendum illa: eppovum ella bill-um padikkanum']], ans: 1,
    why: 'The son only intersects two lists of bill numbers: {1,2,4,5,6} ∩ {1,2,3,4,6} = {1,2,4,6}. That is the vertical layout used by ECLAT.', hint: 'Which notebook already groups the bill numbers by item?',
    tg: { q: '"Bread-um milk-um evlo bills-la?" — ella bill-ayum thirumba padikkaama endha notebook answer sollum?', why: 'Paiyan rendu bill-number lists-a mattum intersect pannuraan: {1,2,4,5,6} ∩ {1,2,3,4,6} = {1,2,4,6}. Idhu dhaan ECLAT use panra vertical layout.', hint: 'Endha notebook already item vaariyaa bill numbers-a group pannirukku?' } } };

/* ---------- Idea 2: maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`t(i) = \{\,tid : i \in T_{tid}\,\}`, 'vertical.setdefault(item, set()).add(tid)', 'build the TID-set of every item in one scan', 'oru scan-la ovvoru item-oda TID-set-um kattrom'],
  ['#0f766e', R`\text{sup}(X) = |t(X)|`, 'found[tuple(new)] = len(tids)', 'the support count is the size of the TID-set', 'support count = TID-set size'],
  ['#6d4bc2', R`[P] = \{PX_1, PX_2, \ldots\}`, 'items  (list of (item, tids) pairs)', 'one equivalence class: the items that extend the prefix P', 'oru equivalence class: prefix P-a extend panra items'],
  ['#d97706', R`Y \text{ after } X`, 'for other, otids in items[i + 1:]:', 'only items after X: every itemset is made once', 'X-ku appuram vara items mattum: ovvoru itemset-um oru thadava dhaan'],
  ['#c9403a', R`t(PXY) = t(PX) \cap t(PY)`, 't = tids & otids', 'the support of the bigger itemset by one intersection', 'periya itemset support oru intersection-la'],
  ['#0f766e', R`|t(PXY)| \ge \text{minsup}`, 'if len(t) >= minsup:', 'keep only frequent extensions; the rest are pruned', 'frequent extensions mattum; meedhi prune'],
  ['#2e44b8', R`\text{ECLAT}([PX])`, 'eclat(new, suffix, minsup, found)', 'go deeper into the new class first (depth-first)', 'pudhu class-kulla modhalla aazhamaa ponga (depth-first)'],
  ['#6d4bc2', R`d(PXY) = t(PX) - t(PY)`, 'd = tids - otids', 'dEclat: keep only the lost TIDs', 'dEclat: poana TIDs mattum'],
  ['#d97706', R`|t(X)| \text{ as bits}`, 'bin(a & b).count("1")', 'bitset: AND the bits, count the 1s', 'bitset: bits-a AND panni 1-a count pannunga'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escH(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every piece of ECLAT is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the maths with the line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, maths-oda ovvoru piece-ayum adha kandupidikura line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>The whole algorithm in four ideas:</b> a dictionary of sets is the vertical layout, <code>&amp;</code> is the intersection, <code>len</code> is the support, and a function that calls itself on the new class is the depth-first search.', '<b>Full algorithm naalu ideas-la:</b> dictionary of sets = vertical layout, <code>&amp;</code> = intersection, <code>len</code> = support, pudhu class mela thannaiye call panra function = depth-first search.')}</div>`,
  help: { say: 'Each piece of the maths has exactly one line of Python: a set per item, & for the intersection, len for the support, a slice for "only later items", and a recursive call for depth-first search.',
    symbols: [['<code>vertical</code>', 'the vertical layout: item → set of TIDs', "{'I1': {...}, ...}"], ['<code>&amp;</code>', 'intersection: TIDs present in both', 'tids &amp; otids'], ['<code>len(tids)</code>', 'support count of X', '4 for {I1, I2}']],
    steps: [['Vertical layout:', R`t(i) \to \texttt{vertical[i]}`], ['Intersection:', R`t(PX) \cap t(PY) \to \texttt{tids \& otids}`], ['Support:', R`|t(PXY)| \to \texttt{len(t)}`], ['Depth-first step:', R`\text{ECLAT}([PX]) \to \texttt{eclat(new, suffix, minsup, found)}`]],
    answer: 'set ↔ TID-set, & ↔ ∩, len ↔ |·|, items[i + 1:] ↔ "Y after X", recursive call ↔ depth-first.',
    tg: { say: 'Maths-oda ovvoru piece-ukkum sariyaa oru Python line: item-ku oru set, intersection-ku &, support-ku len, "adutha items mattum"-ku slice, depth-first-ku recursive call.',
      steps: ['Vertical layout:', 'Intersection:', 'Support:', 'Depth-first step:'],
      answer: 'set ↔ TID-set, & ↔ ∩, len ↔ |·|, items[i + 1:] ↔ "X-ku appuram Y", recursive call ↔ depth-first.' } },
  check: { q: 'Which Python line computes t(PXY) = t(PX) ∩ t(PY)?', opts: ['<code>new = prefix + [item]</code>', '<code>t = tids &amp; otids</code>', '<code>suffix = []</code>'], ans: 1,
    why: '<code>&amp;</code> on two Python sets keeps only the elements present in both: the intersection.', hint: 'Which operator keeps the common elements of two sets?',
    tg: { q: 't(PXY) = t(PX) ∩ t(PY)-a endha Python line kandupidikkudhu?', why: 'Rendu Python sets mela <code>&amp;</code> rendulayum irukura elements-a mattum vechukkum: adhu dhaan intersection.', hint: 'Rendu sets-oda common elements-a endha operator vechukkum?' } } };

/* ---------- the intersection table of the full Han & Kamber run (slide 10 and the exam) ---------- */
const INTER_ROWS = HKR.ev.filter(e => e.type === 'inter');
const INTER_TABLE = `<table class="t mini"><tr><th>#</th><th>${L2s('Class', 'Class')}</th><th>${L2s('Intersection', 'Intersection')}</th><th>${L2s('Result', 'Result')}</th><th>sup</th><th>${L2s('Verdict', 'Mudivu')}</th></tr>${INTER_ROWS.map((e, k) => `<tr${e.ok ? '' : ' style="color:#c9403a"'}><td>${k + 1}</td><td>[${nm(e.a.slice(0, -1)) || '∅'}]</td><td>t(${nm(e.a)}) ∩ t(${nm(e.a.slice(0, -1).concat(e.b))})</td><td>${tl(e.t)}</td><td><b>${e.t.length}</b></td><td>${e.ok ? '✓ ' + brace(e.a.concat(e.b)) : '✗ ' + L2s('pruned', 'prune')}</td></tr>`).join('')}</table>`;
const FREQ_TABLE = `<table class="t mini"><tr><th>${L2s('Size', 'Size')}</th><th>${L2s('Frequent itemsets (support count)', 'Frequent itemsets (support count)')}</th></tr>${[1, 2, 3].map(k => `<tr><td>${k}</td><td>${bySize(HKR.found).filter(f => f[0].length === k).map(f => `${brace(f[0])}: ${f[1].length}`).join(' · ')}</td></tr>`).join('')}</table>`;

const SLIDES = [
  { k: 'The problem', t: 'Apriori reads the whole database again and again', b: `
    <p class="big">In Topic 21, Apriori found the frequent itemsets of these 9 transactions (minimum support count = 2) <b>level by level</b>: count all 1-itemsets (scan 1), make 2-itemset candidates and count them (scan 2), then 3-itemsets (scan 3) …</p>
    <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start"><div style="max-height:260px;overflow:auto">${HTABLE}</div>
    <div><table class="t mini"><tr><th>Level</th><th>Candidates counted</th><th>Scan of all 9 rows?</th></tr><tr><td>1</td><td>5</td><td>yes (scan 1)</td></tr><tr><td>2</td><td>10</td><td>yes (scan 2)</td></tr><tr><td>3</td><td>2</td><td>yes (scan 3)</td></tr><tr><td colspan="2"><b>Total</b></td><td><b>3 scans = 27 row reads</b></td></tr></table></div></div>
    <p style="margin:12px 0 4px"><b>Words we use in this topic</b> (each one is explained again before we use it):</p>
    <div class="glossary">
      <div><b>Transaction, TID</b>One bill (one row). Its ID, such as T100, is the TID.</div>
      <div><b>Horizontal layout</b>Each row: a TID and its items (TID → items). The usual way data is stored.</div>
      <div><b>Vertical layout</b>Each row: an item and the set of TIDs that contain it (item → TIDs).</div>
      <div><b>TID-set t(X)</b>The TIDs of the transactions that contain the itemset X. Its size is the support count.</div>
      <div><b>Intersection ∩</b>The TIDs that are in both sets. t(XY) = t(X) ∩ t(Y).</div>
      <div><b>Prefix, equivalence class</b>Itemsets that start with the same items (the prefix) form one class, searched on its own.</div>
      <div><b>Depth-first search</b>Go deep along one branch (I1 → I1I2 → I1I2I3) before trying the next.</div>
      <div><b>Diffset</b>The TIDs that are lost when one more item is added (dEclat).</div>
    </div>
    <div class="remember"><b>Our goal:</b> get the <b>same</b> frequent itemsets as Apriori, but read the database only <b>once</b>, and get every other support from short lists of TIDs.</div>`,
    tb: `
    <p class="big">Topic 21-la Apriori indha 9 transactions-oda frequent itemsets-a (minimum support count = 2) <b>level by level</b>-aa kandupidichuchu: ella 1-itemsets-um count (scan 1), 2-itemset candidates panni count (scan 2), appuram 3-itemsets (scan 3) …</p>
    <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start"><div style="max-height:260px;overflow:auto">${HTABLE}</div>
    <div><table class="t mini"><tr><th>Level</th><th>Count panna candidates</th><th>9 rows-um scan?</th></tr><tr><td>1</td><td>5</td><td>aamaa (scan 1)</td></tr><tr><td>2</td><td>10</td><td>aamaa (scan 2)</td></tr><tr><td>3</td><td>2</td><td>aamaa (scan 3)</td></tr><tr><td colspan="2"><b>Mottham</b></td><td><b>3 scans = 27 row reads</b></td></tr></table></div></div>
    <p style="margin:12px 0 4px"><b>Indha topic-la use panra words</b> (use panradhukku munnaadi ovvonnaiyum thirumba explain pannuvom):</p>
    <div class="glossary">
      <div><b>Transaction, TID</b>Oru bill (oru row). Adhoda ID, T100 maadhiri, dhaan TID.</div>
      <div><b>Horizontal layout</b>Ovvoru row-um: oru TID, adhoda items (TID → items). Vazhakkamaa data ippadi dhaan store aagum.</div>
      <div><b>Vertical layout</b>Ovvoru row-um: oru item, adhu irukura TIDs set (item → TIDs).</div>
      <div><b>TID-set t(X)</b>Itemset X irukura transactions-oda TIDs. Adhoda size dhaan support count.</div>
      <div><b>Intersection ∩</b>Rendu set-layum irukura TIDs. t(XY) = t(X) ∩ t(Y).</div>
      <div><b>Prefix, equivalence class</b>Ore items-la start aagura itemsets (prefix) oru class; adha thaniyaa search pannrom.</div>
      <div><b>Depth-first search</b>Adutha branch-ku pogaradhukku munnaadi oru branch-la aazhamaa ponga (I1 → I1I2 → I1I2I3).</div>
      <div><b>Diffset</b>Innoru item add pannumbodhu poana TIDs (dEclat).</div>
    </div>
    <div class="remember"><b>Namma goal:</b> Apriori kudutha <b>adhe</b> frequent itemsets, aana database-a <b>oru thadava</b> mattum padichu, meedhi ella support-um TIDs-oda chinna lists-la irundhu edukkanum.</div>`,
    help: { say: 'Apriori counts each level by reading every transaction again. With 3 levels that is 3 full scans. ECLAT reads the data once, then works only with lists of TIDs.',
      words: [['Transaction', 'one row of the data: one bill, one basket'], ['TID', 'transaction ID: the bill number'], ['Database scan', 'reading every transaction of the database once'], ['Frequent itemset', 'an itemset whose support count is at least minsup'], ['minsup', 'the minimum support count an itemset needs to be frequent']],
      steps: [['Apriori level 1: count 5 items in one scan of 9 rows.', R`\text{scan 1: } 9 \text{ rows}`], ['Level 2: 10 candidate pairs, counted in a second scan.', R`\binom{5}{2} = 10,\quad \text{scan 2: } 9 \text{ rows}`], ['Level 3: 2 candidates ({I1,I2,I3}, {I1,I2,I5}), a third scan.', R`\text{scan 3: } 9 \text{ rows}`], ['Total work on the database:', R`3 \times 9 = 27 \text{ row reads}`], ['ECLAT reads the 9 rows once and then only intersects TID-sets.', R`1 \times 9 = 9 \text{ row reads}`]],
      answer: 'Apriori: 3 scans (27 row reads) for this small table; on a big database each scan is very slow. ECLAT: 1 scan.',
      tg: { say: 'Apriori ovvoru level-ayum count panna ella transactions-ayum thirumba padikkum. 3 levels na 3 full scans. ECLAT data-va oru thadava padichu, appuram TIDs lists-oda mattum vela seyyum.',
        steps: ['Apriori level 1: 9 rows-oda oru scan-la 5 items count.', 'Level 2: 10 candidate pairs, rendaavadhu scan-la count.', 'Level 3: 2 candidates ({I1,I2,I3}, {I1,I2,I5}), moonaavadhu scan.', 'Database mela mottha vela:', 'ECLAT 9 rows-a oru thadava padichu, appuram TID-sets-a mattum intersect pannum.'],
        answer: 'Apriori: indha chinna table-ku 3 scans (27 row reads); periya database-la ovvoru scan-um romba slow. ECLAT: 1 scan.' } } },

  { k: 'New word', t: 'Horizontal layout and vertical layout', b: `
    ${wordBox('Vertical layout (TID-sets)', 'Turn the table sideways. Instead of "bill → items", write "item → the bills that contain it". That list of bill numbers is the item\'s TID-set.', `${T(R`t(i) = \{\, tid : i \in T_{tid} \,\}`)} and the support count is ${T(R`\text{sup}(i) = |t(i)|`)}.`, 'ECLAT builds the vertical layout in one scan. After that, the support of any itemset comes from TID-sets alone, without touching the database again.', { plain: 'Table-a pakkavaatula thiruppunga. "Bill → items"-ku badhila "item → adhu irukura bills" nu ezhudhunga. Andha bill numbers list dhaan item-oda TID-set.', ml: 'ECLAT oru scan-la vertical layout-a kattum. Appuram endha itemset-oda support-um TID-sets-la irundhe varum, database-a thirumba thoda vendaam.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>: each transaction (left) puts its TID into the list of every item it contains (right).', '<b>Play</b> illa <b>Next step</b> press pannunga: ovvoru transaction-um (left) thannoda TID-a adhula irukura ovvoru item list-layum (right) podum.')}</p>
    <div class="anim" data-anim="layout"></div>`,
    help: { say: 'One pass over the rows is enough: every transaction adds its TID to the list of each of its items. At the end each list is a TID-set and its length is the support count.',
      words: [['Horizontal layout', 'each row is a transaction with its list of items (TID → items)'], ['Vertical layout', 'each row is an item with its TID-set (item → TIDs)'], ['TID-set', 'the set of TIDs of the transactions that contain the itemset']],
      formula: [[R`t(i) = \{\,tid : i \in T_{tid}\,\},\qquad \text{sup}(i) = |t(i)|`, 'TID-set of X: the IDs of the transactions that contain every item of X.']],
      symbols: [[T('t(X)'), 'TID-set of the itemset X', R`t(I4) = \{T200, T400\}`], [T('|\\,\\cdot\\,|'), 'size of a set: how many elements', R`|t(I4)| = 2`]],
      steps: [['T100 has I1, I2, I5: add T100 to those three lists.', R`t(I1) = t(I2) = t(I5) = \{T100\}`], ['T200 has I2, I4:', R`t(I2) = \{T100, T200\},\ t(I4) = \{T200\}`], ['… continue to T900. Final lists:', R`t(I1) = \{T100, T400, T500, T700, T800, T900\}`], ['Support count = length of the list:', R`\text{sup}(I1) = 6,\ \text{sup}(I2) = 7,\ \text{sup}(I3) = 6,\ \text{sup}(I4) = 2,\ \text{sup}(I5) = 2`]],
      answer: 'The vertical layout of the 9 transactions: I1 → 6 TIDs, I2 → 7, I3 → 6, I4 → 2, I5 → 2.',
      tg: { say: 'Rows mela oru pass podhum: ovvoru transaction-um thannoda TID-a adhoda ovvoru item list-layum podum. Kadaisiya ovvoru list-um oru TID-set, adhoda length dhaan support count.',
        steps: ['T100-la I1, I2, I5: andha moonu lists-layum T100 podunga.', 'T200-la I2, I4:', '… T900 varaikkum continue. Final lists:', 'Support count = list length:'],
        answer: '9 transactions-oda vertical layout: I1 → 6 TIDs, I2 → 7, I3 → 6, I4 → 2, I5 → 2.' } },
    check: { q: 'T800 contains I1, I2, I3, I5. How many TID-sets get T800 added?', opts: ['1', '4', '9'], ans: 1,
      why: 'Each item of the transaction gets the TID once: I1, I2, I3 and I5, so 4 lists.', hint: 'One TID is written into the list of every item in that transaction.',
      tg: { q: 'T800-la I1, I2, I3, I5 irukku. Evlo TID-sets-la T800 add aagum?', why: 'Transaction-la irukura ovvoru item-um TID-a oru thadava vaangum: I1, I2, I3, I5, so 4 lists.', hint: 'Oru TID andha transaction-la irukura ovvoru item list-layum ezhudha padum.' } } },

  { k: 'Worked example', t: 'The vertical table of the 9 transactions', b: `
    <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start"><div><p class="stepinfo">Horizontal (TID → items)</p>${HTABLE}</div><div><p class="stepinfo">Vertical (item → TID-set)</p>${VTABLE}</div></div>
    <ul class="pts">
      <li>Every item has support count ≥ 2, so <b>all 5 items are frequent</b> (minsup = 2).</li>
      <li>The vertical table holds <b>23 TIDs</b>: exactly the number of item occurrences in the horizontal table (3 + 2 + 2 + 3 + 2 + 2 + 2 + 4 + 3 = 23). Same data, turned sideways.</li>
      <li>Keep the items in a <b>fixed order</b> (I1 &lt; I2 &lt; … &lt; I5). ECLAT always writes itemsets in this order, so each itemset is made only once.</li>
    </ul>
    <div class="remember"><b>Exam tip:</b> when a question gives horizontal data, first draw this vertical table with the support count of every item. Half the marks are for this table.</div>`,
    tb: `
    <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start"><div><p class="stepinfo">Horizontal (TID → items)</p>${HTABLE}</div><div><p class="stepinfo">Vertical (item → TID-set)</p>${VTABLE}</div></div>
    <ul class="pts">
      <li>Ovvoru item-oda support count-um ≥ 2, so <b>ella 5 items-um frequent</b> (minsup = 2).</li>
      <li>Vertical table-la <b>23 TIDs</b> irukku: horizontal table-la items evlo thadava varudho adhe ennikkai (3 + 2 + 2 + 3 + 2 + 2 + 2 + 4 + 3 = 23). Adhe data, pakkavaatula thiruppinadhu.</li>
      <li>Items-a oru <b>fixed order</b>-la vechukonga (I1 &lt; I2 &lt; … &lt; I5). ECLAT itemsets-a eppovum indha order-la ezhudhum, so ovvoru itemset-um oru thadava dhaan uruvaagum.</li>
    </ul>
    <div class="remember"><b>Exam tip:</b> question horizontal data kuduthaa, modhalla indha vertical table-a ovvoru item support count-oda varaiyunga. Paadhi marks indha table-ku dhaan.</div>`,
    help: { say: 'Write one row per item and list the TIDs in which it appears. The length of each row is the support count of that item.',
      symbols: [[T('t(I2)'), 'TID-set of the itemset X', R`\{T100, T200, T300, T400, T600, T800, T900\}`], [T('N'), 'number of transactions', '9'], [T('\\text{minsup}'), 'minimum support count', '2']],
      steps: [['I1 appears in T100, T400, T500, T700, T800, T900.', R`|t(I1)| = 6`], ['I2 appears in 7 transactions (all except T500, T700).', R`|t(I2)| = 7`], ['I3: T300, T500, T600, T700, T800, T900.', R`|t(I3)| = 6`], ['I4: T200, T400. I5: T100, T800.', R`|t(I4)| = |t(I5)| = 2`], ['Check: the lengths add up to the number of item occurrences.', R`6 + 7 + 6 + 2 + 2 = 23`]],
      answer: 'All 5 items are frequent (support counts 6, 7, 6, 2, 2 ≥ 2). The vertical layout holds 23 TIDs.',
      tg: { say: 'Ovvoru item-ukkum oru row ezhudhi, adhu vara TIDs-a list pannunga. Ovvoru row-oda length dhaan andha item-oda support count.',
        steps: ['I1: T100, T400, T500, T700, T800, T900-la varudhu.', 'I2: 7 transactions-la (T500, T700 thavira ellathulayum).', 'I3: T300, T500, T600, T700, T800, T900.', 'I4: T200, T400. I5: T100, T800.', 'Check: lengths-a add panna items occurrences ennikkai varum.'],
        answer: 'Ella 5 items-um frequent (support counts 6, 7, 6, 2, 2 ≥ 2). Vertical layout-la 23 TIDs.' } } },

  { k: 'New word', t: 'Support = size of the TID-set intersection', b: `
    ${wordBox('TID-set intersection', 'To know how many bills have <b>both</b> I1 and I2, keep only the TIDs that are in <b>both</b> lists. Count them.', `${T(R`t(XY) = t(X) \cap t(Y)`)} and ${T(R`\text{sup}(XY) = |t(X) \cap t(Y)|`)}. Two sorted lists are intersected in at most ${T(R`|A| + |B|`)} comparisons.`, 'This one operation replaces a whole database scan. ECLAT finds the support of every bigger itemset by intersecting two TID-sets it already has.', { plain: 'I1-um I2-um <b>rendum</b> irukura bills evlo nu theriya, <b>rendu</b> lists-layum irukura TIDs-a mattum vechu count pannunga.', ml: 'Indha oru operation oru full database scan-ku badhila. ECLAT periya itemsets support-a, already kaila irukura rendu TID-sets-a intersect panni kandupidikkum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Choose a pair and press <b>Play</b>. Two pointers walk along the two sorted TID lists: equal → keep it and move both; otherwise move the smaller one.', 'Oru pair choose panni <b>Play</b> press pannunga. Rendu pointers rendu sorted TID lists mela nadakkum: equal → vechukko, rendaiyum nagatthu; illaatti chinnadha nagatthu.')}</p>
    <div class="anim" data-anim="intersect"></div>`,
    help: { say: 'A transaction has both items exactly when its TID is in both lists. So the support count of the pair is the number of common TIDs.',
      words: [['Intersection', 'the elements that are in both sets']],
      formula: [[R`\text{sup}(X \cup Y) = |t(X) \cap t(Y)|`, 'Support count = size of the TID-set. No scan of the database is needed.']],
      symbols: [[T(R`t(I1)`), 'TID-set of I1', R`\{T100, T400, T500, T700, T800, T900\}`], [T(R`t(I2)`), 'TID-set of I2', R`\{T100, T200, T300, T400, T600, T800, T900\}`], [T(R`\cap`), 'intersection: TIDs present in both', 'keep the common TIDs'], [T(R`t(I1)\cap t(I2)`), 'the common TIDs of I1 and I2', R`\{T100, T400, T800, T900\}`], [T(R`\text{sup}(I1I2)`), 'support count of {I1, I2}', '4']],
      steps: [['Compare the first TIDs: T100 = T100 → keep, move both.', R`\text{out} = \{T100\}`], ['T400 vs T200: T200 is smaller → move in t(I2). T400 vs T300 → move again. T400 = T400 → keep.', R`\text{out} = \{T100, T400\}`], ['T500 vs T600 → move in t(I1); T700 vs T600 → move in t(I2); T700 vs T800 → move in t(I1).', R`\text{(no new TID)}`], ['T800 = T800 → keep; T900 = T900 → keep. One list is finished: stop.', R`\text{out} = \{T100, T400, T800, T900\}`], ['Count:', R`\text{sup}(\{I1, I2\}) = 4 \ge 2 \Rightarrow \text{frequent}`]],
      answer: 't(I1) ∩ t(I2) = {T100, T400, T800, T900}, so sup({I1, I2}) = 4 (9 comparisons, fewer than 6 + 7 = 13).',
      tg: { say: 'Oru transaction-la rendu items-um irukka na, adhoda TID rendu lists-layum irukkanum. So pair-oda support count = common TIDs ennikkai.',
        steps: ['First TIDs compare: T100 = T100 → vechukko, rendaiyum nagatthu.', 'T400 vs T200: T200 chinnadhu → t(I2)-la nagatthu. T400 vs T300 → thirumba nagatthu. T400 = T400 → vechukko.', 'T500 vs T600 → t(I1)-la nagatthu; T700 vs T600 → t(I2)-la; T700 vs T800 → t(I1)-la.', 'T800 = T800 → vechukko; T900 = T900 → vechukko. Oru list mudinjudhu: stop.', 'Count pannunga:'],
        answer: 't(I1) ∩ t(I2) = {T100, T400, T800, T900}, so sup({I1, I2}) = 4 (9 comparisons, 6 + 7 = 13-a vida kammi).' } },
    check: { q: 't(I1) = {T100, T400, T500, T700, T800, T900}, t(I3) = {T300, T500, T600, T700, T800, T900}. What is sup({I1, I3})?', opts: ['4', '6', '12'], ans: 0,
      why: 'The common TIDs are T500, T700, T800, T900: 4 of them.', hint: 'Keep only the TIDs that appear in both lists, then count.',
      tg: { q: 't(I1) = {T100, T400, T500, T700, T800, T900}, t(I3) = {T300, T500, T600, T700, T800, T900}. sup({I1, I3}) enna?', why: 'Common TIDs T500, T700, T800, T900: 4.', hint: 'Rendu lists-layum irukura TIDs-a mattum vechu count pannunga.' } } },

  { k: 'Step 1 of the theory', t: 'Why the intersection gives the support, and why we can prune', b: `
    <p>A transaction ${T(R`T`)} <b>contains</b> an itemset ${T('X')} when every item of ${T('X')} is in ${T(R`T`)}. The TID-set collects those transactions:</p>
    <div class="fbox">${tex(R`t(X) = \{\, tid : X \subseteq T_{tid} \,\},\qquad \text{sup}(X) = |t(X)|`)}</div>
    <p>Two facts make ECLAT work: the support of a union is an <b>intersection</b>, and an intersection can only <b>shrink</b>.</p>`,
    tb: `
    <p>Oru transaction ${T(R`T`)}-la ${T('X')}-oda ella items-um irundha, adhu ${T('X')}-a <b>contain</b> pannudhu. TID-set andha transactions-a collect pannum:</p>
    <div class="fbox">${tex(R`t(X) = \{\, tid : X \subseteq T_{tid} \,\},\qquad \text{sup}(X) = |t(X)|`)}</div>
    <p>Rendu facts dhaan ECLAT-a work panna vekkudhu: union-oda support oru <b>intersection</b>, intersection eppovum <b>chinnadhaa</b> dhaan aagum.</p>`,
    derive: { title: 'Prove t(X ∪ Y) = t(X) ∩ t(Y), then the pruning rule', steps: [
      ['A transaction contains X ∪ Y exactly when it contains X <b>and</b> contains Y:', R`X \cup Y \subseteq T \iff X \subseteq T \ \text{and}\ Y \subseteq T`],
      ['Collect the TIDs on both sides: "and" between conditions is ∩ between sets.', R`t(X \cup Y) = t(X) \cap t(Y)`],
      ['With a common prefix P: PX ∪ PY = PXY, so two TID-sets of the same class give the next itemset.', R`t(PXY) = t(PX) \cap t(PY)`],
      ['An intersection is a subset of each set, so the support can only go down:', R`t(PXY) \subseteq t(PX) \;\Rightarrow\; \text{sup}(PXY) \le \text{sup}(PX)`],
      ['If PXY is not frequent, no itemset that contains it can be frequent: prune the whole branch.', R`\text{sup}(PXY) < \text{minsup} \Rightarrow \text{sup}(PXYZ) < \text{minsup}`],
    ], tg: { title: 't(X ∪ Y) = t(X) ∩ t(Y) prove pannalaam, appuram pruning rule', steps: [
      'Oru transaction-la X-um <b>Y-um</b> irundha dhaan X ∪ Y irukkum:',
      'Rendu pakkamum TIDs collect pannunga: conditions naduvula "and" = sets naduvula ∩.',
      'Common prefix P irundha: PX ∪ PY = PXY, so ore class-oda rendu TID-sets adutha itemset-a kudukkum.',
      'Intersection ovvoru set-oda subset, so support korayum, yeraadhu:',
      'PXY frequent illa-na, adha contain panra endha itemset-um frequent aagaadhu: full branch-a prune pannunga.'] } },
    help: { say: 'Contains X and contains Y means contains both, so the TIDs of X ∪ Y are the common TIDs. A common part is never bigger than either list, so adding an item never raises the support.',
      words: [['Anti-monotone', 'support of a superset ≤ support of any of its subsets'], ['Pruning', 'cutting a branch because its support is below minsup']],
      formula: [[R`t(X \cup Y) = t(X) \cap t(Y)`, 'A transaction contains X ∪ Y exactly when it contains X and contains Y.'], [R`t(XY) \subseteq t(X) \Rightarrow \text{sup}(XY) \le \text{sup}(X)`, 'Adding items can only shrink the TID-set, so support never goes up (Apriori property).']],
      steps: [['{I1, I4}:', R`t(I1) \cap t(I4) = \{T400\},\ \text{sup} = 1 < 2`], ['So {I1, I4} is pruned.', R`\{I1, I4\} \text{ infrequent}`], ['Any superset, e.g. {I1, I2, I4}, has a TID-set inside {T400}:', R`t(I1I2I4) \subseteq \{T400\} \Rightarrow \text{sup} \le 1`], ['So ECLAT never even builds {I1, I2, I4}.', R`\text{branch cut}`]],
      answer: 'sup(X ∪ Y) = |t(X) ∩ t(Y)|, and since t(XY) ⊆ t(X), an infrequent itemset makes every superset infrequent.',
      tg: { say: 'X irukku, Y irukku na rendum irukku; so X ∪ Y-oda TIDs = common TIDs. Common part endha list-a vida-um periyadhaa irukkaadhu, so item add panna support yeraadhu.',
        steps: ['{I1, I4}:', 'So {I1, I4} prune.', 'Endha superset-um, e.g. {I1, I2, I4}, oda TID-set {T400}-kulla dhaan irukkum:', 'So ECLAT {I1, I2, I4}-a build-e pannaadhu.'],
        answer: 'sup(X ∪ Y) = |t(X) ∩ t(Y)|; t(XY) ⊆ t(X) adhanaala, oru infrequent itemset-oda ella supersets-um infrequent.' } },
    check: { q: 'sup({I1, I4}) = 1 and minsup = 2. Can {I1, I2, I4} be frequent?', opts: [['Yes, if I2 is frequent', 'Aamaa, I2 frequent-na'], ['No: its TID-set is inside t(I1I4) = {T400}', 'Illa: adhoda TID-set t(I1I4) = {T400}-kulla'], ['We must scan the database to know', 'Database scan panni dhaan theriyum']], ans: 1,
      why: 't(I1I2I4) = t(I1I4) ∩ t(I2) ⊆ {T400}, so its support is at most 1 < 2.', hint: 'An intersection can only shrink.',
      tg: { q: 'sup({I1, I4}) = 1, minsup = 2. {I1, I2, I4} frequent aagumaa?', why: 't(I1I2I4) = t(I1I4) ∩ t(I2) ⊆ {T400}, so support ≤ 1 < 2.', hint: 'Intersection chinnadhaa dhaan aagum.' } } },

  { k: 'New word', t: 'Equivalence classes: splitting the search by prefix', b: `
    ${wordBox('Equivalence class [P]', 'Group the itemsets by how they <b>start</b>. All itemsets that start with I1 are in one group, all that start with I1, I2 in a smaller group, and so on. Each group is solved on its own.', `${T(R`[P] = \{PX_1, PX_2, \ldots\}`)}: the itemsets with the same ${T('(k-1)')}-item prefix ${T('P')}. "Same prefix" is an equivalence relation, so the classes do not overlap.`, 'ECLAT = <b>E</b>quivalence <b>CLA</b>ss <b>T</b>ransformation (Zaki, 2000). Only one class at a time needs to be in memory, and different classes could even run on different computers.', { plain: 'Itemsets-a avai epdi <b>start</b> aagudhu nu group pannunga. I1-la start aagura ellam oru group, I1, I2-la start aagura ellam innum chinna group… Ovvoru group-um thaniyaa solve aagum.', ml: 'ECLAT = <b>E</b>quivalence <b>CLA</b>ss <b>T</b>ransformation (Zaki, 2000). Oru neram oru class mattum memory-la irundhaa podhum; vera vera classes vera computers-la kooda run aagalaam.' })}
    <table class="t mini"><tr><th>${L2s('Class', 'Class')}</th><th>${L2s('Members (2-itemsets before pruning)', 'Members (pruning-ku munnaadi 2-itemsets)')}</th><th>${L2s('Frequent members (minsup 2)', 'Frequent members (minsup 2)')}</th></tr>
      <tr><td>[I1]</td><td>I1I2, I1I3, I1I4, I1I5</td><td>I1I2 (4), I1I3 (4), I1I5 (2)</td></tr>
      <tr><td>[I2]</td><td>I2I3, I2I4, I2I5</td><td>I2I3 (4), I2I4 (2), I2I5 (2)</td></tr>
      <tr><td>[I3]</td><td>I3I4, I3I5</td><td>${L2s('none', 'onnum illa')}</td></tr>
      <tr><td>[I4]</td><td>I4I5</td><td>${L2s('none', 'onnum illa')}</td></tr>
      <tr><td>[I1I2]</td><td>I1I2I3, I1I2I5</td><td>I1I2I3 (2), I1I2I5 (2)</td></tr></table>
    <div class="remember">${L2s('<b>Why "after X" only?</b> In the class [I1] we pair I2 with I3, I4, I5, never with I1 again. The class [I2] never looks back at I1, because {I1, I2} was already made in [I1]. So every itemset is made <b>exactly once</b>.', '<b>Yen "X-ku appuram" mattum?</b> [I1] class-la I2-a I3, I4, I5-oda dhaan pair pannrom, I1-oda thirumba illa. [I2] class I1-a thirumbi paakkaadhu, yenna {I1, I2} already [I1]-la uruvaachu. So ovvoru itemset-um <b>sariyaa oru thadava</b> dhaan.')}</div>`,
    help: { say: 'Itemsets with the same first items (the prefix) are placed in one class. ECLAT solves the class [I1] completely, then [I2], and so on. Inside a class it only pairs an item with items that come after it.',
      words: [['Prefix', 'the first items of an itemset, written in a fixed (sorted) order'], ['Equivalence class', 'all itemsets with the same prefix; mined separately']],
      formula: [[R`[P] = \{\, PX : X \text{ an item after } P \,\}`, 'All itemsets that share the prefix P form one class; each class is mined on its own.']],
      symbols: [[T('P'), 'the common prefix of a class', 'I1, or I1I2'], [T('[P]'), 'the class of itemsets with prefix P', R`[I1] = \{I1I2, I1I3, I1I5\}`]],
      steps: [['Classes of size-2 itemsets, one per first item:', R`[I1],\ [I2],\ [I3],\ [I4]`], ['[I1] pairs I1 with every later item:', R`I1I2,\ I1I3,\ I1I4,\ I1I5`], ['After pruning I1I4 (sup 1), the class [I1I2] is built from the members that start with I1I2:', R`[I1I2] = \{I1I2I3,\ I1I2I5\}`], ['Count of all pairs looked at = every pair once:', R`4 + 3 + 2 + 1 = 10 = \binom{5}{2}`]],
      answer: 'Classes: [I1] → {I1I2, I1I3, I1I5}, [I2] → {I2I3, I2I4, I2I5}, [I1I2] → {I1I2I3, I1I2I5}; [I3] and [I4] give nothing.',
      tg: { say: 'Ore first items (prefix) irukura itemsets oru class-la. ECLAT [I1] class-a full-aa mudichu, appuram [I2], ippadiye. Class-kulla oru item-a adhukku appuram vara items-oda mattum pair pannum.',
        steps: ['Size-2 itemsets classes, ovvoru first item-ukkum onnu:', '[I1] I1-a ovvoru adutha item-oda pair pannum:', 'I1I4 (sup 1) prune aana appuram, I1I2-la start aagura members-la irundhu [I1I2] class uruvaagum:', 'Paatha ella pairs-um = ovvoru pair-um oru thadava:'],
        answer: 'Classes: [I1] → {I1I2, I1I3, I1I5}, [I2] → {I2I3, I2I4, I2I5}, [I1I2] → {I1I2I3, I1I2I5}; [I3], [I4]-la onnum illa.' } },
    check: { q: 'Itemsets are written in the order I1 < I2 < I3 < I4 < I5. In which class (prefix of length 2) is {I2, I3, I5}?', opts: ['[I2I3]', '[I3I5]', '[I1I2]'], ans: 0,
      why: 'Its first two items, in order, are I2, I3, so it extends the prefix I2I3: it is made inside [I2I3] as t(I2I3) ∩ t(I2I5).', hint: 'The prefix is the first items of the itemset in sorted order.',
      tg: { q: 'Itemsets I1 < I2 < I3 < I4 < I5 order-la ezhudhurom. {I2, I3, I5} endha class-la (prefix length 2)?', why: 'Adhoda first rendu items I2, I3, so adhu prefix I2I3-a extend pannudhu: [I2I3]-kulla t(I2I3) ∩ t(I2I5)-aa uruvaagum.', hint: 'Prefix = sorted order-la itemset-oda first items.' } } },

  { k: 'See it happen', real: true, t: 'Depth-first search through the prefix tree, every number', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the prefix tree grows in depth-first order (green = frequent, red ✗ = pruned). <b>Left:</b> the ECLAT steps, the lit line runs now. <b>Right:</b> every TID-set, intersection and count.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> prefix tree depth-first order-la valarudhu (green = frequent, red ✗ = prune). <b>Left:</b> ECLAT steps, light aana line ippo run aagudhu. <b>Right:</b> ovvoru TID-set, intersection, count.')}</p>
    <div class="anim" data-anim="dfs"></div>`,
    help: { say: 'ECLAT finishes the deepest branch first: I1, then I1I2, then I1I2I3, before it ever looks at I1I3. Apriori would instead finish all pairs before any triple.',
      words: [['Depth-first search', 'go deep along one branch first, then come back (like a stack)'], ['Breadth-first search', 'finish a whole level before starting the next (Apriori)']],
      steps: [['Class [I1]: 4 intersections, I1I4 pruned (sup 1).', R`I1I2 (4),\ I1I3 (4),\ I1I5 (2)`], ['Go deeper into [I1I2] before touching I1I3:', R`t(I1I2) \cap t(I1I3) = \{T800, T900\},\ \ t(I1I2) \cap t(I1I5) = \{T100, T800\}`], ['Deeper again: [I1I2I3] with I1I2I5:', R`\{T800, T900\} \cap \{T100, T800\} = \{T800\} \Rightarrow \text{pruned}`], ['Back up: [I1I3] with I1I5 gives {T800}: pruned. Then [I2]:', R`I2I3 (4),\ I2I4 (2),\ I2I5 (2)`], ['Inside [I2]: I2I3I4 = ∅, I2I3I5 = {T800}, I2I4I5 = ∅, all pruned. [I3]: I3I4 = ∅, I3I5 = {T800}. [I4]: I4I5 = ∅.', R`17 \text{ intersections},\ 9 \text{ pruned}`]],
      answer: 'Visit order: I1, I1I2, I1I2I3, I1I2I5, I1I3, I1I5, I2, I2I3, I2I4, I2I5, I3, I4, I5 → 13 frequent itemsets.',
      tg: { say: 'ECLAT romba aazhamaana branch-a modhalla mudikkum: I1, appuram I1I2, appuram I1I2I3 — I1I3-a paakkaradhukku munnaadiye. Apriori-na ella pairs-um mudichu dhaan triple-ku pogum.',
        steps: ['Class [I1]: 4 intersections, I1I4 prune (sup 1).', 'I1I3-a thodaradhukku munnaadi [I1I2]-kulla aazhamaa ponga:', 'Innum aazham: [I1I2I3]-la I1I2I5-oda:', 'Mela vaanga: [I1I3]-la I1I5 → {T800}: prune. Appuram [I2]:', '[I2]-kulla: I2I3I4 = ∅, I2I3I5 = {T800}, I2I4I5 = ∅, ellam prune. [I3]: I3I4 = ∅, I3I5 = {T800}. [I4]: I4I5 = ∅.'],
        answer: 'Visit order: I1, I1I2, I1I2I3, I1I2I5, I1I3, I1I5, I2, I2I3, I2I4, I2I5, I3, I4, I5 → 13 frequent itemsets.' } },
    check: { q: 'Which frequent itemset does ECLAT output right after {I1, I2}?', opts: ['{I1, I3}', '{I1, I2, I3}', '{I2, I3}'], ans: 1,
      why: 'Depth-first: ECLAT goes into the class [I1I2] at once and outputs {I1, I2, I3} before coming back to {I1, I3}.', hint: 'Depth-first means "go deeper first".',
      tg: { q: '{I1, I2}-ku udane ECLAT endha frequent itemset-a output pannum?', why: 'Depth-first: ECLAT udane [I1I2] class-kulla poyi {I1, I2, I3}-a output pannum, appuram dhaan {I1, I3}-ku thirumba varum.', hint: 'Depth-first = "modhalla aazhamaa".' } } },

  { k: 'Step 2 of the theory', t: 'The ECLAT algorithm (Zaki, 2000), line by line', b: `
    <pre class="cb">Input: database D (horizontal), minimum support count minsup
1. Scan D once. For every item i build t(i).            ← vertical layout
2. F1 = items with |t(i)| ≥ minsup, in a fixed order.    Call ECLAT(∅, F1).

ECLAT(P, class):                                        ← class = [(X, t(PX)), …]
3.  for each (X, t(PX)) in class, in order:
4.      output PX with support |t(PX)|
5.      new class [PX] = empty
6.      for each (Y, t(PY)) that comes after X in class:
7.          t(PXY) = t(PX) ∩ t(PY)                       ← one intersection
8.          if |t(PXY)| ≥ minsup: add (Y, t(PXY)) to [PX]  ← else pruned
9.      if [PX] is not empty: ECLAT(PX, [PX])           ← go deeper first</pre>
    <ul class="pts">
      <li>Line 1 is the <b>only</b> database scan. Everything after it works on TID-sets.</li>
      <li>Line 7 replaces Apriori's candidate counting; line 8 is the pruning (anti-monotone property).</li>
      <li>Line 9 is a <b>recursive call</b>: it finishes the class [PX] before the loop moves to the next X. That is depth-first search.</li>
      <li>Rules (line 10, not shown) are made from the frequent itemsets exactly as in Apriori (Topic 21).</li>
    </ul>`,
    tb: `
    <pre class="cb">Input: database D (horizontal), minimum support count minsup
1. Scan D once. For every item i build t(i).            ← vertical layout
2. F1 = items with |t(i)| ≥ minsup, in a fixed order.    Call ECLAT(∅, F1).

ECLAT(P, class):                                        ← class = [(X, t(PX)), …]
3.  for each (X, t(PX)) in class, in order:
4.      output PX with support |t(PX)|
5.      new class [PX] = empty
6.      for each (Y, t(PY)) that comes after X in class:
7.          t(PXY) = t(PX) ∩ t(PY)                       ← one intersection
8.          if |t(PXY)| ≥ minsup: add (Y, t(PXY)) to [PX]  ← else pruned
9.      if [PX] is not empty: ECLAT(PX, [PX])           ← go deeper first</pre>
    <ul class="pts">
      <li>Line 1 dhaan <b>ore oru</b> database scan. Adhukku appuram ellam TID-sets mela dhaan.</li>
      <li>Line 7 Apriori-oda candidate counting-ku badhila; line 8 dhaan pruning (anti-monotone property).</li>
      <li>Line 9 oru <b>recursive call</b>: loop adutha X-ku pogaradhukku munnaadi [PX] class-a mudikkum. Idhu dhaan depth-first search.</li>
      <li>Rules (line 10, kaattala) frequent itemsets-la irundhu Apriori (Topic 21) maadhiriye uruvaagum.</li>
    </ul>`,
    help: { say: 'Build the TID-sets once. Then for every item of a class: output it, intersect it with every later item, keep the frequent results as a new class, and solve that new class before moving on.',
      formula: [[R`t(PXY) = t(PX) \cap t(PY),\quad \text{keep if } |t(PXY)| \ge \text{minsup}`, 'All itemsets that share the prefix P form one class; each class is mined on its own.']],
      symbols: [[T('P'), 'the common prefix of a class', R`\varnothing \text{ at the start}`], [T('[PX]'), 'the class of itemsets with prefix P', R`[I1] \text{ after the first item}`], [T('\\text{minsup}'), 'minimum support count', '2']],
      steps: [['Line 1–2: the vertical table; all 5 items are frequent.', R`F_1 = [I1, I2, I3, I4, I5]`], ['Line 3–4 with X = I1: output {I1}, sup 6.', R`\text{output } \{I1\}: 6`], ['Lines 6–8: intersect t(I1) with t(I2), t(I3), t(I4), t(I5).', R`4,\ 4,\ 1\ (\text{pruned}),\ 2`], ['Line 9: recursive call ECLAT(I1, [I1]) with I2, I3, I5.', R`[I1] = [(I2, \{T100, T400, T800, T900\}), \ldots]`], ['When the call returns, the loop continues with X = I2.', R`\text{output } \{I2\}: 7`]],
      answer: 'One scan, then one intersection per pair inside each class, and a recursive call per non-empty class.',
      tg: { say: 'TID-sets-a oru thadava kattunga. Appuram oru class-la ovvoru item-ukkum: output pannunga, adhukku appuram vara ovvoru item-oda intersect pannunga, frequent results-a pudhu class-aa vechu, adutha item-ku pogaradhukku munnaadi andha class-a solve pannunga.',
        steps: ['Line 1–2: vertical table; ella 5 items-um frequent.', 'Line 3–4, X = I1: {I1} output, sup 6.', 'Lines 6–8: t(I1)-a t(I2), t(I3), t(I4), t(I5)-oda intersect.', 'Line 9: I2, I3, I5-oda ECLAT(I1, [I1]) recursive call.', 'Call return aana appuram loop X = I2-oda continue aagum.'],
        answer: 'Oru scan, appuram ovvoru class-kulla ovvoru pair-ukkum oru intersection, ovvoru non-empty class-ukkum oru recursive call.' } },
    check: { q: 'How many times does ECLAT read the horizontal database?', opts: [['Once', 'Oru thadava'], ['Once per level', 'Ovvoru level-kkum oru thadava'], ['Once per itemset', 'Ovvoru itemset-kkum oru thadava']], ans: 0,
      why: 'Line 1 builds the TID-sets in one scan; every later support is the size of an intersection.', hint: 'Look for the word "scan" in the algorithm.',
      tg: { q: 'ECLAT horizontal database-a evlo thadava padikkum?', why: 'Line 1 oru scan-la TID-sets-a kattum; appuram ella support-um oru intersection-oda size.', hint: 'Algorithm-la "scan" word-a thedunga.' } } },

  { k: 'Worked example', t: 'Every intersection and every pruned branch (minsup = 2)', b: `
    <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start"><div style="max-height:360px;overflow:auto">${INTER_TABLE}</div><div style="min-width:240px">${FULL_OUTLINE}</div></div>
    ${FREQ_TABLE}
    <div class="remember"><b>Check with Apriori (Topic 21):</b> Apriori finds exactly these 13 itemsets: L1 = 5 items, L2 = {I1I2, I1I3, I1I5, I2I3, I2I4, I2I5}, L3 = {I1I2I3, I1I2I5}. Same answer, but ECLAT used <b>1 scan + 17 intersections</b> instead of 3 scans.</div>`,
    tb: `
    <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start"><div style="max-height:360px;overflow:auto">${INTER_TABLE}</div><div style="min-width:240px">${FULL_OUTLINE}</div></div>
    ${FREQ_TABLE}
    <div class="remember"><b>Apriori (Topic 21)-oda check:</b> Apriori-um sariyaa indha 13 itemsets dhaan kandupidikkum: L1 = 5 items, L2 = {I1I2, I1I3, I1I5, I2I3, I2I4, I2I5}, L3 = {I1I2I3, I1I2I5}. Adhe answer, aana ECLAT 3 scans-ku badhila <b>1 scan + 17 intersections</b> use pannuchu.</div>`,
    help: { say: 'Go class by class. In each class intersect every pair (earlier item with later item), keep the results with at least 2 TIDs, and go deeper into the kept ones.',
      symbols: [[T(R`[\varnothing]`), 'the class of itemsets with prefix P', 'the 5 single items'], [T('\\text{minsup}'), 'minimum support count', '2'], [T('|t|'), 'size of a set: how many elements', 'support count']],
      steps: [['Class [I1] (4 intersections):', R`I1I2 = \{T100,T400,T800,T900\}: 4,\ I1I3 = \{T500,T700,T800,T900\}: 4,\ I1I4 = \{T400\}: 1\,\text{✗},\ I1I5 = \{T100,T800\}: 2`], ['Class [I1I2] (2) and [I1I2I3] (1):', R`I1I2I3 = \{T800,T900\}: 2,\ I1I2I5 = \{T100,T800\}: 2,\ I1I2I3I5 = \{T800\}: 1\,\text{✗}`], ['Class [I1I3] (1):', R`I1I3I5 = \{T800\}: 1\,\text{✗}`], ['Class [I2] (3) and its sub-classes (3):', R`I2I3: 4,\ I2I4: 2,\ I2I5: 2;\ \ I2I3I4 = \varnothing,\ I2I3I5 = \{T800\},\ I2I4I5 = \varnothing\ \text{✗}`], ['Classes [I3] (2) and [I4] (1):', R`I3I4 = \varnothing,\ I3I5 = \{T800\},\ I4I5 = \varnothing\ \text{✗}`], ['Totals:', R`4 + 2 + 1 + 1 + 3 + 3 + 2 + 1 = 17 \text{ intersections},\ 9 \text{ pruned},\ 13 \text{ frequent}`]],
      answer: '13 frequent itemsets: 5 singles, 6 pairs ({I1,I2}:4, {I1,I3}:4, {I1,I5}:2, {I2,I3}:4, {I2,I4}:2, {I2,I5}:2) and 2 triples ({I1,I2,I3}:2, {I1,I2,I5}:2), the same as Apriori.',
      tg: { say: 'Class class-aa ponga. Ovvoru class-layum ovvoru pair-ayum (munnaadi item, appuram item) intersect panni, 2 TIDs-ku mela irukuradha vechukonga, vechadhukulla aazhamaa ponga.',
        steps: ['Class [I1] (4 intersections):', 'Class [I1I2] (2), [I1I2I3] (1):', 'Class [I1I3] (1):', 'Class [I2] (3), adhoda sub-classes (3):', 'Classes [I3] (2), [I4] (1):', 'Mottham:'],
        answer: '13 frequent itemsets: 5 singles, 6 pairs ({I1,I2}:4, {I1,I3}:4, {I1,I5}:2, {I2,I3}:4, {I2,I4}:2, {I2,I5}:2), 2 triples ({I1,I2,I3}:2, {I1,I2,I5}:2) — Apriori kudutha adhe.' } },
    check: { q: 'How many frequent itemsets (of all sizes) does ECLAT find at minsup = 2?', opts: ['11', '13', '17'], ans: 1,
      why: '5 single items + 6 pairs + 2 triples = 13. (17 is the number of intersections, not of frequent itemsets.)', hint: 'Add the three rows of the frequent-itemset table.',
      tg: { q: 'minsup = 2-la ECLAT evlo frequent itemsets (ella sizes-um) kandupidikkum?', why: '5 single items + 6 pairs + 2 triples = 13. (17 = intersections ennikkai, frequent itemsets illa.)', hint: 'Frequent-itemset table-oda moonu rows-ayum add pannunga.' } } },

  { k: 'Step 3 of the theory', t: 'Why ECLAT is faster, and where it hurts', b: `
    <table class="t"><tr><th></th><th>Apriori (Topic 21)</th><th>ECLAT</th></tr>
      <tr><td>Database scans</td><td>one per level: 3 here</td><td><b>1</b> (to build the TID-sets)</td></tr>
      <tr><td>Support of a candidate</td><td>check it against <b>every</b> transaction</td><td>one intersection, at most ${T(R`|A| + |B|`)} comparisons</td></tr>
      <tr><td>Search order</td><td>breadth-first: keeps all candidates of a level</td><td>depth-first: keeps only the classes on the current path</td></tr>
      <tr><td>Work here</td><td>17 candidates × 9 transactions</td><td>17 intersections of short lists</td></tr></table>
    <ul class="pts">
      <li><b>Faster</b> because a short TID-set already holds the answer: the TID-set of {I1, I2} has 4 TIDs, so every superset of it is found by intersecting lists of at most 4 TIDs. The TID-sets shrink as the search goes deeper.</li>
      <li><b>Weakness: memory.</b> The vertical layout stores one TID per item occurrence. With 1 000 000 transactions and an item bought by 60% of them, that one TID-set has 600 000 TIDs, and early intersections of such long lists are slow.</li>
      <li><b>Fixes:</b> store TID-sets as <b>bitsets</b> (1 bit per transaction, AND is very fast), or store <b>diffsets</b> (next slide), which are short exactly when the data is dense.</li>
    </ul>`,
    tb: `
    <table class="t"><tr><th></th><th>Apriori (Topic 21)</th><th>ECLAT</th></tr>
      <tr><td>Database scans</td><td>ovvoru level-kkum onnu: inga 3</td><td><b>1</b> (TID-sets katta)</td></tr>
      <tr><td>Oru candidate support</td><td><b>ovvoru</b> transaction-oda-um check</td><td>oru intersection, max ${T(R`|A| + |B|`)} comparisons</td></tr>
      <tr><td>Search order</td><td>breadth-first: oru level-oda ella candidates-um vechukkum</td><td>depth-first: ippo irukura path-la irukura classes mattum</td></tr>
      <tr><td>Inga vela</td><td>17 candidates × 9 transactions</td><td>chinna lists-oda 17 intersections</td></tr></table>
    <ul class="pts">
      <li><b>Fast</b> yenna oru chinna TID-set-laye answer irukku: {I1, I2}-oda TID-set-la 4 TIDs, so adhoda ella supersets-um max 4 TIDs lists-a intersect panni kidaikkum. Search aazham aaga aaga TID-sets chinnadhaagum.</li>
      <li><b>Weakness: memory.</b> Vertical layout ovvoru item occurrence-ukkum oru TID store pannum. 10 lakh transactions, 60% per vaangura oru item-na, andha oru TID-set-la 6 lakh TIDs; aarambathula ippadi neelamaana lists-a intersect panradhu slow.</li>
      <li><b>Fixes:</b> TID-sets-a <b>bitsets</b>-aa store pannunga (transaction-ku 1 bit, AND romba fast), illa <b>diffsets</b> (adutha slide) — data dense-aa irukkumbodhu dhaan avai chinnadhaa irukkum.</li>
    </ul>`,
    help: { say: 'ECLAT replaces repeated scans of the whole database by intersections of lists that get shorter and shorter. The price is memory: every item occurrence is stored as a TID.',
      words: [['Bitset', 'a number whose binary digits mark which TIDs are present']],
      symbols: [[T('N'), 'number of transactions', '9'], [T(R`\textstyle\sum_i |t(i)|`), 'total length of all TID-sets', '23']],
      steps: [['Apriori: 3 scans of 9 transactions.', R`3 \times 9 = 27 \text{ transaction reads}`], ['ECLAT: 1 scan, then intersections.', R`9 \text{ reads} + 17 \text{ intersections}`], ['Cost of one intersection of sorted lists A and B:', R`\le |A| + |B|,\ \text{e.g. } t(I1) \cap t(I2): \le 6 + 7 = 13`], ['Memory of the vertical layout = total length of the TID-sets:', R`6 + 7 + 6 + 2 + 2 = 23 \text{ TIDs}`], ['A big dense item:', R`1\,000\,000 \times 0.6 = 600\,000 \text{ TIDs in one list}`]],
      answer: 'Faster: 1 scan and cheap, shrinking intersections. Weakness: long TID-sets need memory and time on dense data; bitsets and diffsets help.',
      tg: { say: 'ECLAT full database-oda repeated scans-ku badhila, chinnadhaagitte pogura lists-oda intersections use pannum. Vilai memory: ovvoru item occurrence-um oru TID-aa store aagum.',
        steps: ['Apriori: 9 transactions-oda 3 scans.', 'ECLAT: 1 scan, appuram intersections.', 'Sorted lists A, B-oda oru intersection cost:', 'Vertical layout memory = TID-sets mottha length:', 'Oru periya dense item:'],
        answer: 'Fast: 1 scan, cheap-aana chinnadhaagura intersections. Weakness: dense data-la neelamaana TID-sets-ku memory, time venum; bitsets, diffsets help pannum.' } },
    check: { q: 'When does ECLAT have the most trouble?', opts: [['Very sparse data with few items per bill', 'Romba sparse data, bill-ku konjam items'], ['Huge dense data where items appear in most transactions', 'Periya dense data, items perumbaalum ella transactions-layum'], ['When minsup is high', 'minsup adhigamaa irukkumbodhu']], ans: 1,
      why: 'Dense data makes the TID-sets very long: lots of memory, and slow early intersections. Diffsets were invented for this case.', hint: 'Think about the length of a TID-set.',
      tg: { q: 'ECLAT-ku eppo romba kashtam?', why: 'Dense data-la TID-sets romba neelam: memory adhigam, aarambathu intersections slow. Indha case-ku dhaan diffsets kandupidichaanga.', hint: 'TID-set-oda length-a yosinga.' } } },

  { k: 'New word', t: 'Diffsets (dEclat): store only what is lost', b: `
    ${wordBox('Diffset', 'Instead of writing all the bills that still have the itemset, write only the few bills that were <b>lost</b> when one more item was added. When most bills are kept, that list is short.', `${T(R`d(PXY) = t(PX) - t(PY)`)} and ${T(R`\text{sup}(PXY) = \text{sup}(PX) - |d(PXY)|`)}. Deeper down only diffsets are needed: ${T(R`d(PXY) = d(PY) - d(PX)`)}.`, 'dEclat (Zaki and Gouda, 2003) uses diffsets for dense data such as census or medical records, where TID-sets are long but diffsets are tiny.', { plain: 'Itemset innum irukura ella bills-ayum ezhudhaama, innoru item add pannumbodhu <b>poana</b> konjam bills-a mattum ezhudhunga. Perumbaalum bills irundhaa andha list chinnadhu.', ml: 'dEclat (Zaki, Gouda, 2003) dense data-ku (census, medical records) diffsets use pannum; anga TID-sets neelam, diffsets romba chinnadhu.' })}
    <table class="t mini"><tr><th>${L2s('Prefix class [I1], sup(I1) = 6', 'Prefix class [I1], sup(I1) = 6')}</th><th>TID-set</th><th>${L2s('Diffset (lost TIDs)', 'Diffset (poana TIDs)')}</th><th>sup</th></tr>
      <tr><td>{I1, I2}</td><td>{T100, T400, T800, T900}</td><td>d = t(I1) − t(I2) = {T500, T700}</td><td>6 − 2 = <b>4</b></td></tr>
      <tr><td>{I1, I3}</td><td>{T500, T700, T800, T900}</td><td>d = t(I1) − t(I3) = {T100, T400}</td><td>6 − 2 = <b>4</b></td></tr>
      <tr><td>{I1, I2, I3}</td><td>{T800, T900}</td><td>d = t(I1I2) − t(I1I3) = {T100, T400}<br>= d(I1I3) − d(I1I2) = {T100, T400} − {T500, T700}</td><td>4 − 2 = <b>2</b> ✓</td></tr></table>
    <p class="stepinfo">${L2s('Here the diffsets have 2 TIDs where the TID-sets have 4: half the memory. On dense data the saving is much bigger.', 'Inga TID-sets-la 4 TIDs, diffsets-la 2 dhaan: paadhi memory. Dense data-la saving innum romba adhigam.')}</p>`,
    derive: { title: 'Why the diffset formulas are right', steps: [
      ['Define the diffset of PXY as the TIDs of PX that are lost when Y is added:', R`d(PXY) = t(PX) - t(PXY)`],
      ['Since t(PXY) = t(PX) ∩ t(PY), removing it from t(PX) removes exactly the TIDs that are also in t(PY):', R`d(PXY) = t(PX) - t(PY)`],
      ['t(PXY) and d(PXY) split t(PX) into two parts with no overlap, so the sizes add up:', R`\text{sup}(PX) = \text{sup}(PXY) + |d(PXY)| \Rightarrow \text{sup}(PXY) = \text{sup}(PX) - |d(PXY)|`],
      ['Deeper levels use diffsets only. With d(PX) = t(P) − t(PX) and t(PX) ⊆ t(P):', R`d(PY) - d(PX) = \big(t(P) - t(PY)\big) - \big(t(P) - t(PX)\big) = t(PX) - t(PY) = d(PXY)`],
      ['Example: P = I1, X = I2, Y = I3.', R`d(I1I2I3) = \{T100, T400\} - \{T500, T700\} = \{T100, T400\},\ \ \text{sup} = 4 - 2 = 2`],
    ], tg: { title: 'Diffset formulas yen correct', steps: [
      'PXY-oda diffset = Y add pannumbodhu PX-la poana TIDs:',
      't(PXY) = t(PX) ∩ t(PY), adhanaala adha t(PX)-la irundhu edutha, t(PY)-la-um irukura TIDs-a mattum dhaan edukkurom:',
      't(PXY), d(PXY) rendum t(PX)-a overlap illaama rendaa pirikkudhu, so sizes add aagum:',
      'Aazhamaana levels diffsets-a mattum use pannum. d(PX) = t(P) − t(PX), t(PX) ⊆ t(P) vechu:',
      'Udhaaranam: P = I1, X = I2, Y = I3.'] } },
    help: { say: 'A diffset keeps the TIDs that were lost. The support of the new itemset is the parent\'s support minus the number of lost TIDs.',
      words: [['Diffset', 'the TIDs that are lost when one more item is added']],
      formula: [[R`d(PXY) = t(PX) - t(PY),\quad \text{sup}(PXY) = \text{sup}(PX) - |d(PXY)|`, 'dEclat stores only the TIDs that are lost; support drops by the size of the diffset.']],
      symbols: [[T(R`t(PX)`), 'TID-set of the prefix PX', R`t(I1I2) = \{T100, T400, T800, T900\}`], [T(R`t(PY)`), 'TID-set of PY', R`t(I1I3) = \{T500, T700, T800, T900\}`], [T(R`-`), 'set difference: TIDs in the first set but not in the second', ''], [T(R`d(PXY)`), 'TIDs lost when Y joins PX', R`\{T100, T400\}`], [T(R`\text{sup}(PXY)`), 'support count of PXY', '2']],
      steps: [['Parent: PX = {I1, I2}, support 4.', R`t(I1I2) = \{T100, T400, T800, T900\}`], ['Remove every TID that is also in t(I1I3):', R`d(I1I2I3) = \{T100, T400, T800, T900\} - \{T500, T700, T800, T900\} = \{T100, T400\}`], ['Subtract the size:', R`\text{sup}(I1I2I3) = 4 - 2 = 2`], ['Check with the TID-set:', R`t(I1I2) \cap t(I1I3) = \{T800, T900\} \Rightarrow 2\ \checkmark`]],
      answer: 'd(I1I2I3) = {T100, T400}, so sup({I1, I2, I3}) = 4 − 2 = 2, the same as the intersection.',
      tg: { say: 'Diffset poana TIDs-a vechukkum. Pudhu itemset support = parent support − poana TIDs ennikkai.',
        steps: ['Parent: PX = {I1, I2}, support 4.', 't(I1I3)-la-um irukura ovvoru TID-ayum remove pannunga:', 'Size-a subtract pannunga:', 'TID-set vechu check:'],
        answer: 'd(I1I2I3) = {T100, T400}, so sup({I1, I2, I3}) = 4 − 2 = 2, intersection kudutha adhe.' } },
    check: { q: 'sup(PX) = 10 and the diffset d(PXY) has 3 TIDs. What is sup(PXY)?', opts: ['3', '7', '13'], ans: 1,
      why: 'sup(PXY) = sup(PX) − |d(PXY)| = 10 − 3 = 7.', hint: 'The diffset holds the TIDs that were lost.',
      tg: { q: 'sup(PX) = 10, diffset d(PXY)-la 3 TIDs. sup(PXY) enna?', why: 'sup(PXY) = sup(PX) − |d(PXY)| = 10 − 3 = 7.', hint: 'Diffset-la poana TIDs irukku.' } } },

  { k: 'Compare', t: 'Apriori vs ECLAT vs FP-growth, and the rules', b: `
    <table class="t mini"><tr><th></th><th>Apriori</th><th>ECLAT</th><th>FP-growth</th></tr>
      <tr><td>Data layout</td><td>horizontal (TID → items)</td><td>vertical (item → TID-set)</td><td>compressed prefix tree (FP-tree)</td></tr>
      <tr><td>Search</td><td>breadth-first, level by level</td><td>depth-first, one prefix class at a time</td><td>depth-first, divide and conquer on conditional trees</td></tr>
      <tr><td>Candidates</td><td>generate, prune by subsets, then count</td><td>pairs inside a class, counted by intersection</td><td>no candidate generation</td></tr>
      <tr><td>Database scans</td><td>one per level (k + 1 for longest size k)</td><td>1</td><td>2</td></tr>
      <tr><td>Support counting</td><td>subset test on every transaction</td><td>size of a TID-set intersection</td><td>counts stored on tree paths</td></tr>
      <tr><td>Memory</td><td>candidate sets (big at level 2)</td><td>TID-sets (long for dense data; diffsets help)</td><td>FP-tree (small when baskets share prefixes)</td></tr>
      <tr><td>Best for</td><td>small, sparse data; easy to explain</td><td>data whose TID-sets fit in memory</td><td>large, dense data</td></tr></table>
    <p style="margin-top:10px"><b>Rule generation is the same as Topic 21.</b> From the frequent itemset {I1, I2, I5} (support 2), every non-empty proper subset ${T('X')} gives ${T(R`X \Rightarrow \{I1,I2,I5\} - X`)} with ${T(R`\text{conf} = \text{sup}(\{I1,I2,I5\}) / \text{sup}(X)`)}:</p>
    <table class="t mini"><tr><th>Rule</th><th>conf</th><th>≥ 70%?</th></tr>
      <tr><td>I1 ∧ I2 ⇒ I5</td><td>2/4 = 50%</td><td>✗</td></tr><tr><td>I1 ∧ I5 ⇒ I2</td><td>2/2 = 100%</td><td>✓</td></tr><tr><td>I2 ∧ I5 ⇒ I1</td><td>2/2 = 100%</td><td>✓</td></tr>
      <tr><td>I1 ⇒ I2 ∧ I5</td><td>2/6 = 33.3%</td><td>✗</td></tr><tr><td>I2 ⇒ I1 ∧ I5</td><td>2/7 = 28.6%</td><td>✗</td></tr><tr><td>I5 ⇒ I1 ∧ I2</td><td>2/2 = 100%</td><td>✓</td></tr></table>
    <p class="stepinfo">With TID-sets: ${T(R`\text{conf}(X \Rightarrow Y) = |t(X) \cap t(Y)| \,/\, |t(X)|`)}. Lift of I5 ⇒ I1 ∧ I2 = 1 ÷ (4/9) = 2.25.</p>`,
    tb: `
    <table class="t mini"><tr><th></th><th>Apriori</th><th>ECLAT</th><th>FP-growth</th></tr>
      <tr><td>Data layout</td><td>horizontal (TID → items)</td><td>vertical (item → TID-set)</td><td>compressed prefix tree (FP-tree)</td></tr>
      <tr><td>Search</td><td>breadth-first, level level-aa</td><td>depth-first, oru neram oru prefix class</td><td>depth-first, conditional trees mela divide and conquer</td></tr>
      <tr><td>Candidates</td><td>generate, subsets vechu prune, appuram count</td><td>class-kulla pairs, intersection-aal count</td><td>candidate generation illa</td></tr>
      <tr><td>Database scans</td><td>ovvoru level-kkum onnu (longest size k-ku k + 1)</td><td>1</td><td>2</td></tr>
      <tr><td>Support counting</td><td>ovvoru transaction-layum subset test</td><td>TID-set intersection size</td><td>tree paths-la store aana counts</td></tr>
      <tr><td>Memory</td><td>candidate sets (level 2-la periyadhu)</td><td>TID-sets (dense data-la neelam; diffsets help)</td><td>FP-tree (baskets prefix share panna chinnadhu)</td></tr>
      <tr><td>Best for</td><td>chinna, sparse data; explain panna easy</td><td>TID-sets memory-la fit aagura data</td><td>periya, dense data</td></tr></table>
    <p style="margin-top:10px"><b>Rule generation Topic 21 maadhiriye.</b> Frequent itemset {I1, I2, I5} (support 2)-la, ovvoru non-empty proper subset ${T('X')}-um ${T(R`X \Rightarrow \{I1,I2,I5\} - X`)} rule kudukkum, ${T(R`\text{conf} = \text{sup}(\{I1,I2,I5\}) / \text{sup}(X)`)}:</p>
    <table class="t mini"><tr><th>Rule</th><th>conf</th><th>≥ 70%?</th></tr>
      <tr><td>I1 ∧ I2 ⇒ I5</td><td>2/4 = 50%</td><td>✗</td></tr><tr><td>I1 ∧ I5 ⇒ I2</td><td>2/2 = 100%</td><td>✓</td></tr><tr><td>I2 ∧ I5 ⇒ I1</td><td>2/2 = 100%</td><td>✓</td></tr>
      <tr><td>I1 ⇒ I2 ∧ I5</td><td>2/6 = 33.3%</td><td>✗</td></tr><tr><td>I2 ⇒ I1 ∧ I5</td><td>2/7 = 28.6%</td><td>✗</td></tr><tr><td>I5 ⇒ I1 ∧ I2</td><td>2/2 = 100%</td><td>✓</td></tr></table>
    <p class="stepinfo">TID-sets vechu: ${T(R`\text{conf}(X \Rightarrow Y) = |t(X) \cap t(Y)| \,/\, |t(X)|`)}. I5 ⇒ I1 ∧ I2-oda lift = 1 ÷ (4/9) = 2.25.</p>`,
    help: { say: 'All three algorithms give the same frequent itemsets; they differ in how the data is stored and how the search moves. After the itemsets are found, rules are made exactly as in Apriori.',
      words: [['Confidence', 'the share of transactions with X that also have Y']],
      formula: [[R`\text{conf}(X \Rightarrow Y) = \frac{|t(X) \cap t(Y)|}{|t(X)|},\qquad \text{lift} = \frac{\text{conf}}{\text{sup}(Y)/N}`, 'Rules come from the frequent itemsets exactly as in Apriori (Topic 21).']],
      symbols: [[T(R`\text{conf}(X \Rightarrow Y)`), 'confidence of the rule X → Y', '100% for I5 ⇒ I1 ∧ I2'], [T(R`|t(X) \cap t(Y)|`), 'support of the whole rule X ∪ Y', '2'], [T('\\text{lift}'), 'how much more often Y comes with X than alone', '2.25'], [T('N'), 'number of transactions', '9']],
      steps: [['Support of the whole itemset:', R`\text{sup}(\{I1,I2,I5\}) = |\{T100, T800\}| = 2`], ['I5 ⇒ I1 ∧ I2:', R`\text{conf} = \tfrac{2}{\text{sup}(I5)} = \tfrac22 = 100\%`], ['I1 ∧ I2 ⇒ I5:', R`\text{conf} = \tfrac{2}{\text{sup}(I1I2)} = \tfrac24 = 50\%`], ['Lift of I5 ⇒ I1 ∧ I2:', R`\frac{1}{4/9} = 2.25`]],
      answer: 'With min_conf 70%: I1 ∧ I5 ⇒ I2, I2 ∧ I5 ⇒ I1 and I5 ⇒ I1 ∧ I2 (all 100%).',
      tg: { say: 'Moonu algorithms-um adhe frequent itemsets kudukkum; data epdi store aagudhu, search epdi nagarudhu nu dhaan vidhyaasam. Itemsets kidaicha appuram rules Apriori maadhiriye.',
        steps: ['Full itemset support:', 'I5 ⇒ I1 ∧ I2:', 'I1 ∧ I2 ⇒ I5:', 'I5 ⇒ I1 ∧ I2-oda lift:'],
        answer: 'min_conf 70%-la: I1 ∧ I5 ⇒ I2, I2 ∧ I5 ⇒ I1, I5 ⇒ I1 ∧ I2 (ellam 100%).' } },
    check: { q: 'How many database scans does FP-growth need?', opts: ['1', '2', [ 'One per level', 'Ovvoru level-kkum onnu']], ans: 1,
      why: 'FP-growth scans once to count the items and once more to build the FP-tree. ECLAT needs 1, Apriori one per level.', hint: 'One scan to count, one to build the tree.',
      tg: { q: 'FP-growth-ku evlo database scans venum?', why: 'FP-growth items count panna oru scan, FP-tree katta innoru scan. ECLAT-ku 1, Apriori-ku ovvoru level-kkum onnu.', hint: 'Count panna oru scan, tree katta onnu.' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write</th><th>What happens</th><th>Fix</th></tr>
    <tr><td><code>t = tids | otids</code></td><td>Union: the TIDs of either item. The "support" grows instead of shrinking.</td><td>Intersection: <code>tids &amp; otids</code></td></tr>
    <tr><td><code>if len(t) &gt; minsup:</code></td><td>Itemsets with support exactly minsup are lost ({I1, I5}, {I1, I2, I3} …).</td><td><code>&gt;=</code> minsup</td></tr>
    <tr><td><code>for other, otids in items:</code></td><td>Pairs an item with itself and with earlier items: duplicates such as {I2, I1}.</td><td>Only later items: <code>items[i + 1:]</code></td></tr>
    <tr><td>Lists instead of sets: <code>[...] &amp; [...]</code></td><td><b>TypeError</b>: unsupported operand type(s) for &amp;.</td><td><code>set()</code> and <code>.add(tid)</code></td></tr>
    <tr><td><code>prefix.append(item)</code></td><td>The same list is changed for every branch: wrong prefixes.</td><td>A new list: <code>prefix + [item]</code></td></tr>
    <tr><td>Support as a fraction vs count mixed up</td><td>Comparing 4/9 with minsup = 2 keeps nothing.</td><td>Use counts everywhere, or divide minsup by N.</td></tr>
    <tr><td>By hand: forgetting to write the pruned branches</td><td>Marks lost: the examiner wants every intersection.</td><td>Write every intersection with its size and ✓ / ✗.</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td><code>t = tids | otids</code></td><td>Union: edhaavadhu oru item irukura TIDs. "Support" korayaama yerudhu.</td><td>Intersection: <code>tids &amp; otids</code></td></tr>
    <tr><td><code>if len(t) &gt; minsup:</code></td><td>Support sariyaa minsup irukura itemsets poayidum ({I1, I5}, {I1, I2, I3} …).</td><td><code>&gt;=</code> minsup</td></tr>
    <tr><td><code>for other, otids in items:</code></td><td>Item-a adhoda-vum, munnaadi items-oda-vum pair pannum: {I2, I1} maadhiri duplicates.</td><td>Appuram vara items mattum: <code>items[i + 1:]</code></td></tr>
    <tr><td>Sets-ku badhila lists: <code>[...] &amp; [...]</code></td><td><b>TypeError</b>: unsupported operand type(s) for &amp;.</td><td><code>set()</code>, <code>.add(tid)</code></td></tr>
    <tr><td><code>prefix.append(item)</code></td><td>Ovvoru branch-kkum ore list maarudhu: thappu prefixes.</td><td>Pudhu list: <code>prefix + [item]</code></td></tr>
    <tr><td>Support fraction-aa count-aa nu kozhappam</td><td>4/9-a minsup = 2-oda compare panna onnum nikkaadhu.</td><td>Ellaa idathulayum counts, illa minsup-a N-aal divide pannunga.</td></tr>
    <tr><td>Kaila: pruned branches ezhudha marandhuttaa</td><td>Marks poagum: examiner ovvoru intersection-um ethirpaarppaanga.</td><td>Ovvoru intersection-um size, ✓ / ✗ oda ezhudhunga.</td></tr></table>`,
    help: { say: 'Use the intersection (&), keep supports that are equal to minsup, pair only with later items, use sets, and build a new prefix list for each branch.',
      steps: [['Union by mistake for I1 and I4:', R`t(I1) \cup t(I4) = 7 \text{ TIDs (wrong)}`], ['Intersection (right):', R`t(I1) \cap t(I4) = \{T400\} \Rightarrow 1`], ['Strict > drops the border itemsets:', R`\text{sup}(I1I5) = 2 \not> 2 \Rightarrow \text{lost}`], ['With ≥ they stay:', R`2 \ge 2 \Rightarrow \text{frequent}\ \checkmark`]],
      answer: 'Always &, always ≥, only later items, sets not lists, prefix + [item].',
      tg: { say: 'Intersection (&) use pannunga, minsup-ku equal-aa irukura supports-a vechukonga, appuram vara items-oda mattum pair pannunga, sets use pannunga, ovvoru branch-kkum pudhu prefix list kattunga.',
        steps: ['I1, I4-ku thappa union:', 'Intersection (correct):', 'Strict > border itemsets-a vittudum:', '≥ vechaa irukkum:'],
        answer: 'Eppovum &, eppovum ≥, appuram vara items mattum, lists illa sets, prefix + [item].' } } },

  { k: 'In Python (1)', real: true, t: 'Trace the recursive eclat function, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('Murugan\'s 6 bills, minsup = 3. <b>Left:</b> the code, the lit line runs now. <b>Middle:</b> the call stack and the class being solved. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', 'Murugan-oda 6 bills, minsup = 3. <b>Left:</b> code, light aana line ippo run aagudhu. <b>Naduvula:</b> call stack, solve aagura class. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The function takes a class (pairs of item and TID-set). For each item it records the support, intersects with every later item, keeps the frequent ones as a new class and calls itself on it.',
      symbols: [['<code>prefix</code>', 'the current prefix (a list of items)', "[] then ['bread']"], ['<code>items</code>', 'the class: list of (item, TID-set) pairs', "[('bread', {1,2,4,5,6}), …]"], ['<code>item, tids</code>', 'one item of the class and its TID-set', "'bread', {1, 2, 4, 5, 6}"], ['<code>new</code>', 'prefix + [item]: the itemset found now', "['bread', 'milk']"], ['<code>t</code>', 'TID-set of new ∪ other (an intersection)', '{1, 2, 4, 6}'], ['<code>suffix</code>', 'the new class [new] for the next level', "[('milk', {1,2,4,6}), ('tea', {1,5,6})]"], ['<code>found</code>', 'dictionary: itemset → support count', '8 itemsets at the end']],
      steps: [['Vertical layout of the 6 bills:', R`\text{bread}\{1,2,4,5,6\},\ \text{milk}\{1,2,3,4,6\},\ \text{sugar}\{3,4,6\},\ \text{tea}\{1,3,5,6\}`], ['item = bread: intersect with milk, sugar, tea.', R`\{1,2,4,6\}: 4\ \checkmark,\ \{4,6\}: 2\ \text{✗},\ \{1,5,6\}: 3\ \checkmark`], ['Recursive call on [bread] = (milk, tea):', R`\{1,2,4,6\} \cap \{1,5,6\} = \{1,6\}: 2\ \text{✗}`], ['item = milk: with sugar and tea, then [milk]:', R`\{3,4,6\}: 3\ \checkmark,\ \{1,3,6\}: 3\ \checkmark,\ \{3,6\}: 2\ \text{✗}`], ['item = sugar: with tea.', R`\{3,6\}: 2\ \text{✗}`], ['item = tea: nothing after it.', R`8 \text{ frequent itemsets}`]],
      answer: 'found = bread 5, milk 5, sugar 3, tea 4, bread+milk 4, bread+tea 3, milk+sugar 3, milk+tea 3.',
      tg: { say: 'Function oru class (item, TID-set pairs) edukkum. Ovvoru item-ukkum support record panni, appuram vara ovvoru item-oda intersect panni, frequent-a pudhu class-aa vechu, adhu mela thannaiye call pannum.',
        steps: ['6 bills-oda vertical layout:', 'item = bread: milk, sugar, tea-oda intersect.', '[bread] = (milk, tea) mela recursive call:', 'item = milk: sugar, tea-oda, appuram [milk]:', 'item = sugar: tea-oda.', 'item = tea: adhukku appuram onnum illa.'],
        answer: 'found = bread 5, milk 5, sugar 3, tea 4, bread+milk 4, bread+tea 3, milk+sugar 3, milk+tea 3.' } } },

  { k: 'In Python (2)', t: 'TID-sets as bits: one AND instead of a loop', b: `
    <p>Give every transaction a bit position: T100 → bit 1, T200 → bit 2, …, T900 → bit 9. A TID-set becomes one Python <b>int</b>:</p>
    <table class="t mini"><tr><th>Item</th><th>TIDs</th><th>bits (bit 9 … bit 1, 0)</th><th>int</th></tr>
      <tr><td>I1</td><td>1, 4, 5, 7, 8, 9</td><td><code>0b1110110010</code></td><td>946</td></tr>
      <tr><td>I2</td><td>1, 2, 3, 4, 6, 8, 9</td><td><code>0b1101011110</code></td><td>862</td></tr>
      <tr><td><b>I1 &amp; I2</b></td><td>1, 4, 8, 9</td><td><code>0b1100010010</code></td><td><b>786</b> → four 1s → sup 4</td></tr></table>
    <pre class="cb">bits = {}
for tid, items in transactions.items():
    k = int(tid[1:]) // 100            # "T800" → 8
    for item in items:
        bits[item] = bits.get(item, 0) | (1 &lt;&lt; k)
both = bits["I1"] &amp; bits["I2"]        # 946 &amp; 862 = 786
print(bin(both).count("1"))          # 4   (Python 3.10+: both.bit_count())</pre>
    <div class="remember"><b>Why bits?</b> The computer ANDs 64 transactions in one step, and a bitset of N transactions always takes N bits, however dense the data. Real ECLAT libraries use this trick.</div>`,
    tb: `
    <p>Ovvoru transaction-ukkum oru bit position kudunga: T100 → bit 1, T200 → bit 2, …, T900 → bit 9. Oru TID-set oru Python <b>int</b> aagidum:</p>
    <table class="t mini"><tr><th>Item</th><th>TIDs</th><th>bits (bit 9 … bit 1, 0)</th><th>int</th></tr>
      <tr><td>I1</td><td>1, 4, 5, 7, 8, 9</td><td><code>0b1110110010</code></td><td>946</td></tr>
      <tr><td>I2</td><td>1, 2, 3, 4, 6, 8, 9</td><td><code>0b1101011110</code></td><td>862</td></tr>
      <tr><td><b>I1 &amp; I2</b></td><td>1, 4, 8, 9</td><td><code>0b1100010010</code></td><td><b>786</b> → naalu 1s → sup 4</td></tr></table>
    <pre class="cb">bits = {}
for tid, items in transactions.items():
    k = int(tid[1:]) // 100            # "T800" → 8
    for item in items:
        bits[item] = bits.get(item, 0) | (1 &lt;&lt; k)
both = bits["I1"] &amp; bits["I2"]        # 946 &amp; 862 = 786
print(bin(both).count("1"))          # 4   (Python 3.10+: both.bit_count())</pre>
    <div class="remember"><b>Yen bits?</b> Computer oru step-la 64 transactions-a AND pannum; N transactions-oda bitset data evlo dense-aa irundhaalum eppovum N bits dhaan. Real ECLAT libraries indha trick use pannum.</div>`,
    help: { say: 'A bitset stores a TID-set as the binary digits of one integer. The bitwise AND keeps only the bits that are 1 in both, and the number of 1 bits is the support count.',
      words: [['Bitset', 'a number whose binary digits mark which TIDs are present']],
      symbols: [['<code>bits[i]</code>', 'an integer whose bit k is 1 when TID k has the item', 'I1 → 946'], ['<code>&amp;</code>', 'bitwise AND: 1 only where both have 1', '946 &amp; 862 = 786'], ['<code>bin(x).count("1")</code>', 'number of 1 bits = support count', '4']],
      steps: [['I1 is in T100, T400, T500, T700, T800, T900 → bits 1, 4, 5, 7, 8, 9:', R`2 + 16 + 32 + 128 + 256 + 512 = 946`], ['I2 → bits 1, 2, 3, 4, 6, 8, 9:', R`2 + 4 + 8 + 16 + 64 + 256 + 512 = 862`], ['AND keeps the common bits 1, 4, 8, 9:', R`2 + 16 + 256 + 512 = 786`], ['Count the 1s:', R`786 = 1100010010_2 \Rightarrow 4 \text{ ones} \Rightarrow \text{sup} = 4`]],
      answer: '946 & 862 = 786 = 0b1100010010, four 1 bits, so sup({I1, I2}) = 4.',
      tg: { say: 'Bitset oru TID-set-a oru integer-oda binary digits-aa store pannum. Bitwise AND rendulayum 1 irukura bits-a mattum vechukkum; 1 bits ennikkai dhaan support count.',
        steps: ['I1: T100, T400, T500, T700, T800, T900 → bits 1, 4, 5, 7, 8, 9:', 'I2 → bits 1, 2, 3, 4, 6, 8, 9:', 'AND common bits 1, 4, 8, 9-a vechukkum:', '1s-a count pannunga:'],
        answer: '946 & 862 = 786 = 0b1100010010, naalu 1 bits, so sup({I1, I2}) = 4.' } },
    check: { q: 'What does <code>bin(0b1011 &amp; 0b0110).count("1")</code> give?', opts: ['1', '2', '3'], ans: 0,
      why: '1011 AND 0110 = 0010: only one bit is 1 in both numbers.', hint: 'AND each column of bits: 1 only if both are 1.',
      tg: { q: '<code>bin(0b1011 &amp; 0b0110).count("1")</code> enna kudukkum?', why: '1011 AND 0110 = 0010: rendu numbers-layum ore oru bit dhaan 1.', hint: 'Ovvoru bit column-ayum AND pannunga: rendum 1-na dhaan 1.' } } },
];

/* ---------- Maths lab ---------- */
const parseTrans = txt => {
  const out = [];
  String(txt || '').split('\n').forEach((line, k) => {
    const s = line.trim(); if (!s) return;
    let tid = 'T' + (out.length + 1), rest = s;
    const m = s.match(/^([^:]+):(.*)$/); if (m){ tid = m[1].trim(); rest = m[2]; }
    const its = [...new Set(rest.split(/[\s,]+/).map(x => x.trim()).filter(Boolean))];
    if (its.length) out.push([tid, its]);
  });
  return out;
};
const MATHLAB = [
  { t: 'minsup and the size of the search', tag: 'Steps 1–2',
    intro: { word: 'Minimum support and pruning', plain: 'minsup is the bar an itemset must cross to be called frequent. A low bar lets in many itemsets (even ones seen once); a high bar keeps very few.',
      maths: `${T(R`X \text{ frequent} \iff |t(X)| \ge \text{minsup}`)}. Because ${T(R`t(XY) \subseteq t(X)`)}, a branch whose TID-set is too small is cut, with everything below it.`,
      ml: 'In a shop, minsup decides which combinations are worth a rule. Too low: thousands of useless rules from chance. Too high: only the obvious single items.',
      eg: 'Han & Kamber data: minsup 2 → 13 frequent itemsets with 17 intersections; minsup 3 → 6 itemsets with only 4 intersections.',
      tg: { plain: 'minsup = oru itemset frequent nu sollanumna thaanda vendiya bar. Bar kammi-na niraiya itemsets ulla varum (oru thadava vandhadhu kooda); bar adhigam-na romba konjam dhaan.',
        maths: `${T(R`X \text{ frequent} \iff |t(X)| \ge \text{minsup}`)}. ${T(R`t(XY) \subseteq t(X)`)} adhanaala, TID-set romba chinnadha irukura branch keezha irukura ellathoda-um vettappadum.`,
        ml: 'Kadaila endha combinations rule-ku thagudhi nu minsup decide pannum. Romba kammi: chance-la vandha aayiram useless rules. Romba adhigam: theriyura single items mattum.',
        eg: 'Han & Kamber data: minsup 2 → 13 frequent itemsets, 17 intersections; minsup 3 → 6 itemsets, 4 intersections mattum.' } },
    say: 'Move <b>minsup</b>. Watch the number of frequent itemsets (green) and of intersections (blue) on the graph, the zone, the verdict and the impact table. Then press <b>Start the tour</b> to see why a higher minsup cuts whole branches.',
    say_tg: '<b>minsup</b>-a nagatthunga. Graph-la frequent itemsets (green), intersections (blue) ennikkai, zone, verdict, impact table — ellam paarunga. Appuram <b>Start the tour</b> press panni, minsup adhigam aanaa yen full branches vettappadudhu nu paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Useful: real patterns, small search', 'Useful: real patterns, chinna search')}</span><span class="z-mid">⚠ ${L2('Careful: borderline', 'Care-aa: border-la')}</span><span class="z-bad">❌ ${L2('Not safe: noise explodes, or nothing left', 'Safe illa: noise vedikkum, illa onnum illa')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when minsup changes (impact table)', 'minsup maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const RS = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(m => { const r = eclatJS(HK, m); return { m, r, n: r.found.length, ni: r.nInter, np: r.nPruned, mx: r.found.reduce((a, f) => Math.max(a, f[0].length), 0) }; });
      const zone = m => m <= 1 ? 'bad' : m === 2 ? 'mid' : m <= 5 ? 'ok' : m === 6 ? 'mid' : 'bad';
      const BANDS = [{ x1: 0.5, x2: 1.5, color: '#c9403a', label: '❌' }, { x1: 1.5, x2: 2.5, color: '#d97706', label: '⚠' }, { x1: 2.5, x2: 5.5, color: '#0f766e', label: '✅' }, { x1: 5.5, x2: 6.5, color: '#d97706', label: '⚠' }, { x1: 6.5, x2: 9.5, color: '#c9403a', label: '❌' }];
      const segN = RS.slice(1).map((o, i) => ({ x1: RS[i].m, y1: RS[i].n, x2: o.m, y2: o.n, color: '#0f766e', width: 2.5 }));
      const segI = RS.slice(1).map((o, i) => ({ x1: RS[i].m, y1: RS[i].ni, x2: o.m, y2: o.ni, color: '#2e44b8', width: 2, dash: true }));
      const base = RS.flatMap(o => [{ x: o.m, y: o.n, color: '#0f766e' }, { x: o.m, y: o.ni, color: '#2e44b8' }]);
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.5, 9.5], y: [0, 24], xlabel: 'minsup (count)', ylabel: 'how many', bands: BANDS, segs: segN.concat(segI), points: base });
      const V = { bad: m => m <= 1 ? L2('❌ <b>minsup = 1: not safe.</b> Every combination that appeared even once is "frequent", even the 4-itemset {I1, I2, I3, I5} seen only in T800. On real data this explodes into millions of itemsets that are just chance.', '❌ <b>minsup = 1: safe illa.</b> Oru thadava vandha combination kooda "frequent", T800-la mattum vandha {I1, I2, I3, I5} 4-itemset kooda. Real data-la idhu chance-la vandha lakshakkanakkaana itemsets-aa vedikkum.') : L2('❌ <b>Too high: not safe.</b> Almost nothing (or nothing) is frequent, so no rule can be made.', '❌ <b>Romba adhigam: safe illa.</b> Kittatthatta onnum (illa edhuvume) frequent illa, so endha rule-um panna mudiyaadhu.'),
        mid: m => m === 2 ? L2('⚠ <b>minsup = 2: careful.</b> The textbook value for this tiny table. Patterns seen in only 2 of 9 bills (22%) are kept; check them with confidence and lift before trusting them.', '⚠ <b>minsup = 2: care-aa.</b> Indha chinna table-ku textbook value. 9-la 2 bills-la (22%) mattum vandha patterns-um irukku; nambaradhukku munnaadi confidence, lift vechu check pannunga.') : L2('⚠ <b>minsup = 6: careful.</b> Only single items are left; no pair survives, so there are no rules.', '⚠ <b>minsup = 6: care-aa.</b> Single items mattum dhaan; endha pair-um nikkala, so rules illa.'),
        ok: () => L2('✅ <b>Useful range.</b> Only patterns that appear in a good share of the bills survive, and pruning keeps the search small.', '✅ <b>Useful range.</b> Bills-la nalla share-la vara patterns mattum nikkum; pruning search-a chinnadhaa vechukkum.') };
      let cur = 2;
      const go = () => {
        const o = RS[cur - 1], z = zone(cur);
        pl.draw({ points: base.concat([{ x: cur, y: o.n, label: `${o.n} frequent`, color: '#0f766e', r: 8 }, { x: cur, y: o.ni, label: `${o.ni} ∩`, color: '#2e44b8', r: 7 }]), segs: segN.concat(segI), vlines: [{ x: cur, label: `minsup = ${cur}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${V[z](cur)}</div>`;
        const sizes = [1, 2, 3, 4].map(k => bySize(o.r.found).filter(f => f[0].length === k)).filter(a => a.length);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${o.n} ${L2('frequent itemsets', 'frequent itemsets')}</div>${tex(`\\text{minsup} = ${cur} = ${f3(cur / 9)} \\times 9,\\quad ${o.ni}\\ \\text{intersections},\\ ${o.np}\\ \\text{pruned}`)}`
          + (sizes.length ? sizes.map(a => `<p class="stepinfo"><b>${L2('Size', 'Size')} ${a[0][0].length}:</b> ${a.map(f => `${brace(f[0])} ${f[1].length}`).join(' · ')}</p>`).join('') : `<p>${L2('Nothing is frequent.', 'Edhuvum frequent illa.')}</p>`);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>minsup</th><th>${L2('frequent', 'frequent')}</th><th>${L2('intersections', 'intersections')}</th><th>${L2('pruned', 'prune')}</th><th>${L2('longest', 'neelam')}</th><th>zone</th></tr>${RS.map(r => `<tr class="${r.m === cur ? 'cur' : ''}"><td>${r.m}</td><td>${r.n}</td><td>${r.ni}</td><td>${r.np}</td><td>${r.mx}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[zone(r.m)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'minsup (support count)', min: 1, max: 9, step: 1, value: cur, fmt: v => String(v), onInput: v => { cur = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · minsup = 1.</b> Every itemset that occurs at least once: 19 itemsets, 22 intersections. Even {I1, I2, I3, I5} (only T800) counts.', '<b>1 · minsup = 1.</b> Oru thadava-aavadhu vandha ella itemsets-um: 19 itemsets, 22 intersections. {I1, I2, I3, I5} (T800 mattum) kooda count aagudhu.'), tex: R`|t(I1I2I3I5)| = |\{T800\}| = 1 \ge 1`,
          draw: { segs: segN.concat(segI), points: base.concat([{ x: 1, y: 19, label: '19 frequent' }, { x: 1, y: 22, label: '22 ∩', color: '#2e44b8' }]) } },
        { t: L2('<b>2 · minsup = 2 (the textbook).</b> 13 itemsets, 17 intersections, 9 branches pruned.', '<b>2 · minsup = 2 (textbook).</b> 13 itemsets, 17 intersections, 9 branches prune.'), tex: R`|t(I1I4)| = 1 < 2 \Rightarrow \text{cut } \{I1,I4,\ldots\}`,
          draw: { segs: segN.concat(segI), points: base.concat([{ x: 2, y: 13, label: '13' }, { x: 2, y: 17, label: '17 ∩', color: '#2e44b8' }]) } },
        { t: L2('<b>3 · minsup = 3.</b> I4 and I5 (support 2) are dropped at the start, so their whole branches never appear: only 4 intersections.', '<b>3 · minsup = 3.</b> I4, I5 (support 2) aarambathulaye poagudhu, so avanga full branches varave varaadhu: 4 intersections mattum.'), tex: R`|t(I4)| = |t(I5)| = 2 < 3`,
          draw: { segs: segN.concat(segI), points: base.concat([{ x: 3, y: 6, label: '6' }, { x: 3, y: 4, label: '4 ∩', color: '#2e44b8' }]) } },
        { t: L2('<b>4 · Anti-monotone.</b> Both curves only go down as minsup rises: a TID-set that is too small stays too small for every superset.', '<b>4 · Anti-monotone.</b> minsup yera yera rendu curves-um keezha dhaan pogum: romba chinna TID-set ella superset-ukkum chinnadhaave irukkum.'), tex: R`t(XY) \subseteq t(X) \Rightarrow \text{sup}(XY) \le \text{sup}(X)`,
          draw: { segs: segN.concat(segI), points: base } },
        { t: L2('<b>5 · Too high.</b> At minsup 7 only I2 (support 7) is left; from 8 on nothing is frequent.', '<b>5 · Romba adhigam.</b> minsup 7-la I2 (support 7) mattum; 8-la irundhu edhuvum frequent illa.'), tex: R`\text{sup}(I2) = 7 \ge 7,\quad \text{all others} < 7`,
          draw: { segs: segN.concat(segI), points: base.concat([{ x: 7, y: 1, label: 'only I2' }, { x: 8, y: 0, label: '0' }]) } },
      ], { title: L2('How minsup prunes the search (on this graph)', 'minsup search-a epdi prune pannudhu (indha graph-la)'), onEnd: go });
    } },

  { t: 'TID-set playground (bitsets)', tag: 'Step 1',
    intro: { word: 'TID-set intersection with bits', plain: 'Each TID-set is a row of 9 switches, one per transaction: on if the item is in that transaction. Two items are bought together in a transaction when both switches are on.',
      maths: `${T(R`\text{sup}(XY) = |t(X) \cap t(Y)|`)}. As bits: ${T(R`\text{popcount}(b_X \,\&\, b_Y)`)}, the number of 1s after a bitwise AND.`,
      ml: 'This is how fast ECLAT programs store TID-sets: one AND instruction compares 64 transactions at once.',
      eg: 'I1 = 946 = 0b1110110010, I2 = 862 = 0b1101011110, I1 & I2 = 786 = 0b1100010010 → 4 ones → support 4.',
      tg: { plain: 'Ovvoru TID-set-um 9 switches row, transaction-ku onnu: andha transaction-la item irundha on. Rendu switches-um on-na andha transaction-la rendu items-um serndhu vaangirukkaanga.',
        maths: `${T(R`\text{sup}(XY) = |t(X) \cap t(Y)|`)}. Bits-aa: bitwise AND-ku appuram 1s ennikkai.`,
        ml: 'Fast ECLAT programs TID-sets-a ippadi dhaan store pannum: oru AND instruction 64 transactions-a orey neram compare pannum.',
        eg: 'I1 = 946 = 0b1110110010, I2 = 862 = 0b1101011110, I1 & I2 = 786 = 0b1100010010 → naalu 1s → support 4.' } },
    say: 'Pick an item for <b>X</b> and for <b>Y</b>, or click the TID cells to switch them on and off. You see both TID-sets, their bits and integers, the AND, the support and the verdict. Move <b>minsup</b> to see when the pair is pruned.',
    say_tg: '<b>X</b>-ku, <b>Y</b>-ku oru item choose pannunga, illa TID cells-a click panni on/off pannunga. Rendu TID-sets, bits, integers, AND, support, verdict ellam theriyum. Pair eppo prune aagudhu nu paakka <b>minsup</b>-a nagatthunga.',
    widget(el){
      const IT = ['I1', 'I2', 'I3', 'I4', 'I5'], TIDS = HK.map(r => r[0]);
      const setOf = i => new Set(HKV[i].map(t => TIDS.indexOf(t) + 1));
      let X = setOf('I1'), Y = setOf('I2'), xn = 'I1', yn = 'I2', ms = 2;
      el.innerHTML = `<div class="chips"><b style="margin-right:6px">X =</b>${IT.map(i => `<button data-x="${i}">${i}</button>`).join('')}</div><div class="chips"><b style="margin-right:6px">Y =</b>${IT.map(i => `<button data-y="${i}">${i}</button>`).join('')}</div>
        <div class="tidgrid"></div><div class="mlgrid"><div><div class="sl"></div><div class="zv"></div></div><div class="mlwork"></div></div>
        <div class="zlegend"><span class="z-ok">✅ ${L2('support above minsup: frequent, keep', 'support minsup-ku mela: frequent, vechukko')}</span><span class="z-mid">⚠ ${L2('support = minsup: just frequent (border)', 'support = minsup: border-la frequent')}</span><span class="z-bad">❌ ${L2('support below minsup: prune the branch', 'support minsup-ku keezha: branch prune')}</span></div>
        <div class="outlab">${L2('Every pair of items (impact table)', 'Ella item pairs (impact table)')}</div><div class="imp"></div>`;
      const bitsOf = S => [...S].reduce((a, k) => a + 2 ** k, 0);
      const bstr = n => n.toString(2).padStart(10, '0');
      const same = (A, B) => A.size === B.size && [...A].every(k => B.has(k));
      const go = () => {
        el.querySelectorAll('[data-x]').forEach(b => b.classList.toggle('on', same(X, setOf(b.dataset.x))));
        el.querySelectorAll('[data-y]').forEach(b => b.classList.toggle('on', same(Y, setOf(b.dataset.y))));
        const A = [...X].filter(k => Y.has(k)).sort((a, b) => a - b), c = A.length, bx = bitsOf(X), by = bitsOf(Y), ba = bitsOf(new Set(A));
        const cell = (row, S, k) => `<button data-r="${row}" data-k="${k}" style="min-width:44px;margin:2px;border-radius:6px;border:1px solid #cbd5e1;padding:3px 4px;background:${S.has(k) ? (row === 'a' ? '#fde68a' : '#bbf7d0') : '#fff'};font-weight:${S.has(k) ? 700 : 400}">${TIDS[k - 1]}</button>`;
        el.querySelector('.tidgrid').innerHTML = `<div style="overflow-x:auto"><div><b style="display:inline-block;width:70px">t(X)</b>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => cell('x', X, k)).join('')}</div><div><b style="display:inline-block;width:70px">t(Y)</b>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => cell('y', Y, k)).join('')}</div><div><b style="display:inline-block;width:70px">t(X)∩t(Y)</b>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => cell('a', new Set(A), k)).join('')}</div></div>`;
        el.querySelectorAll('.tidgrid [data-r="x"], .tidgrid [data-r="y"]').forEach(b => b.onclick = () => { const S = b.dataset.r === 'x' ? X : Y, k = +b.dataset.k; if (S.has(k)) S.delete(k); else S.add(k); go(); });
        const z = c > ms ? 'ok' : c === ms ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>Frequent</b>: ${c} common transactions ≥ minsup ${ms}. Keep this pair and go deeper into its class.`, `✅ <b>Frequent</b>: ${c} common transactions ≥ minsup ${ms}. Indha pair-a vechu adhoda class-kulla aazhamaa ponga.`) : z === 'mid' ? L2(`⚠ <b>Just frequent</b>: exactly ${c} = minsup. It is kept (≥), but any extra item will probably push it below.`, `⚠ <b>Border-la frequent</b>: sariyaa ${c} = minsup. Vechukkalaam (≥), aana innoru item serndhaa perumbaalum keezha poagum.`) : L2(`❌ <b>Prune</b>: only ${c} common transaction${c === 1 ? '' : 's'} &lt; minsup ${ms}. No superset can be frequent, so the whole branch is cut.`, `❌ <b>Prune</b>: ${c} common transaction${c === 1 ? '' : 's'} mattum &lt; minsup ${ms}. Endha superset-um frequent aagaadhu, so full branch vettu.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">sup = ${c}</div><table class="t mini"><tr><th></th><th>bits</th><th>int</th></tr><tr><td>X</td><td><code>0b${bstr(bx)}</code></td><td>${bx}</td></tr><tr><td>Y</td><td><code>0b${bstr(by)}</code></td><td>${by}</td></tr><tr><td><b>X &amp; Y</b></td><td><code>0b${bstr(ba)}</code></td><td><b>${ba}</b></td></tr></table>`
          + tex(`t(X) \\cap t(Y) = ${ttex(A.map(k => TIDS[k - 1]))},\\quad |\\cdot| = ${c}`) + `<p class="stepinfo"><code>bin(${bx} &amp; ${by}).count("1") = ${c}</code></p>`;
        const pairs = []; IT.forEach((a, i) => IT.slice(i + 1).forEach(b => pairs.push([a, b])));
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('pair', 'pair')}</th><th>t(X) ∩ t(Y)</th><th>sup</th><th>zone (minsup ${ms})</th></tr>${pairs.map(([a, b]) => { const t = inter(HKV[a], HKV[b]), cc = t.length, on = same(X, setOf(a)) && same(Y, setOf(b)); return `<tr class="${on ? 'cur' : ''}"><td>{${a}, ${b}}</td><td>${tl(t)}</td><td>${cc}</td><td>${cc > ms ? '✅' : cc === ms ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { X = setOf(b.dataset.x); xn = b.dataset.x; go(); });
      el.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { Y = setOf(b.dataset.y); yn = b.dataset.y; go(); });
      MK.slider(el.querySelector('.sl'), { label: 'minsup', min: 1, max: 6, step: 1, value: ms, fmt: v => String(v), onInput: v => { ms = v; go(); } });
      go();
    } },

  { t: 'TID-set or diffset? (dEclat memory)', tag: 'Diffsets',
    intro: { word: 'Diffset vs TID-set size', plain: 'When you add item Y to PX, some transactions keep the itemset and some are lost. ECLAT stores the kept ones (TID-set); dEclat stores the lost ones (diffset). Store whichever list is shorter.',
      maths: `${T(R`|t(PXY)| = c\cdot\text{sup}(PX)`)} and ${T(R`|d(PXY)| = (1-c)\cdot\text{sup}(PX)`)}, where ${T(R`c = \text{sup}(PXY)/\text{sup}(PX)`)}. The two lines cross at ${T(R`c = 0.5`)}.`,
      ml: 'Dense data (census, medical tests, long baskets) has c close to 1, so diffsets are tiny while TID-sets are huge. Sparse shop data has small c, so plain TID-sets are fine.',
      eg: 'Class [I1]: sup(I1) = 6, sup(I1I2) = 4 → c = 0.667, TID-set 4 TIDs, diffset 2 TIDs.',
      tg: { plain: 'PX-oda item Y-a serkkumbodhu, sila transactions itemset-a vechukkum, sila poagum. ECLAT irukuradha (TID-set) store pannum; dEclat poanadha (diffset) store pannum. Edhu chinna list-o adha store pannunga.',
        maths: `${T(R`|t(PXY)| = c\cdot\text{sup}(PX)`)}, ${T(R`|d(PXY)| = (1-c)\cdot\text{sup}(PX)`)}; ${T(R`c = \text{sup}(PXY)/\text{sup}(PX)`)}. Rendu lines c = 0.5-la cross aagum.`,
        ml: 'Dense data-la (census, medical tests, neelamaana baskets) c 1 kitta, so diffsets romba chinnadhu, TID-sets romba periyadhu. Sparse shop data-la c chinnadhu, so saadhaarana TID-sets podhum.',
        eg: 'Class [I1]: sup(I1) = 6, sup(I1I2) = 4 → c = 0.667, TID-set 4 TIDs, diffset 2 TIDs.' } },
    say: 'Set the support of the parent <b>PX</b> and the share <b>c</b> of its transactions that also contain Y. The graph shows both list lengths (as a share of sup(PX)); the verdict tells you which one is safe to store.',
    say_tg: 'Parent <b>PX</b>-oda support-um, adhoda transactions-la Y-um irukura share <b>c</b>-yum set pannunga. Graph rendu list lengths-ayum (sup(PX)-oda share-aa) kaattum; verdict edha store panradhu safe nu sollum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('TID-set short: keep TID-sets (ECLAT)', 'TID-set chinnadhu: TID-sets vechukko (ECLAT)')}</span><span class="z-mid">⚠ ${L2('about equal: either works', 'kittatthatta equal: edhuvum ok')}</span><span class="z-bad">❌ ${L2('TID-set long: not safe for memory, use diffsets (dEclat)', 'TID-set neelam: memory-ku safe illa, diffsets (dEclat)')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when c changes (impact table)', 'c maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: 0, x2: 0.4, color: '#0f766e', label: '✅ TID-sets' }, { x1: 0.4, x2: 0.6, color: '#d97706', label: '⚠' }, { x1: 0.6, x2: 1, color: '#c9403a', label: '❌ use diffsets' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [0, 1.05], xlabel: 'c = sup(PXY) / sup(PX)', ylabel: 'list length ÷ sup(PX)', bands: BANDS, fns: [{ f: c => c, color: '#2e44b8', width: 3, label: 'TID-set' }, { f: c => 1 - c, color: '#6d4bc2', width: 3, dash: true, label: 'diffset' }] });
      let s = 100, c = 0.8;
      const zone = x => x < 0.4 ? 'ok' : x <= 0.6 ? 'mid' : 'bad';
      const go = () => {
        const kept = Math.round(c * s), lost = s - kept, z = zone(c);
        pl.draw({ points: [{ x: c, y: kept / s, label: `t: ${kept}`, color: '#2e44b8' }, { x: c, y: lost / s, label: `d: ${lost}`, color: '#6d4bc2' }], vlines: [{ x: c, label: `c = ${MK.nice(c)}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>Keep TID-sets.</b> Only ${kept} of ${s} transactions keep the itemset, so the TID-set (${kept}) is shorter than the diffset (${lost}).`, `✅ <b>TID-sets vechukonga.</b> ${s}-la ${kept} transactions dhaan itemset-a vechirukku, so TID-set (${kept}) diffset (${lost})-a vida chinnadhu.`) : z === 'mid' ? L2(`⚠ <b>About equal</b> (${kept} vs ${lost}). Either list works; ECLAT keeps TID-sets here.`, `⚠ <b>Kittatthatta equal</b> (${kept} vs ${lost}). Edhu vechaalum ok; inga ECLAT TID-sets vechukkum.`) : L2(`❌ <b>TID-sets are not safe for memory here.</b> ${kept} TIDs kept but only ${lost} lost: the diffset is ${(kept / Math.max(lost, 1)).toFixed(1)}× shorter. Switch to dEclat.`, `❌ <b>Inga TID-sets memory-ku safe illa.</b> ${kept} TIDs irukku, ${lost} dhaan poachu: diffset ${(kept / Math.max(lost, 1)).toFixed(1)}× chinnadhu. dEclat-ku maarunga.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">t: ${kept} · d: ${lost}</div>${tex(`|t(PXY)| = ${MK.nice(c)} \\times ${s} = ${kept}`)}${tex(`|d(PXY)| = \\text{sup}(PX) - |t(PXY)| = ${s} - ${kept} = ${lost}`)}${tex(`\\text{sup}(PXY) = \\text{sup}(PX) - |d(PXY)| = ${s} - ${lost} = ${kept}`)}<p class="stepinfo">${L2(`Memory with the shorter list: ${Math.min(kept, lost)} TIDs instead of ${kept}.`, `Chinna list vechaa memory: ${kept}-ku badhila ${Math.min(kept, lost)} TIDs.`)}</p>`;
        const CS = [0.1, 0.3, 0.5, 0.7, 0.9, 0.99];
        const near = CS.reduce((b, x) => Math.abs(x - c) < Math.abs(b - c) ? x : b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>c</th><th>|t(PXY)|</th><th>|d(PXY)|</th><th>${L2('store', 'store')}</th><th>zone</th></tr>${CS.map(x => { const k = Math.round(x * s); return `<tr class="${x === near ? 'cur' : ''}"><td>${x}</td><td>${k}</td><td>${s - k}</td><td>${k <= s - k ? 'TID-set' : 'diffset'}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[zone(x)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'sup(PX)', min: 10, max: 1000, step: 10, value: s, fmt: v => String(v), onInput: v => { s = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'c (share kept)', min: 0, max: 1, step: 0.01, value: c, onInput: v => { c = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Two lists split one set.</b> The TIDs of PX either keep Y (TID-set) or lose it (diffset), so the two lengths always add up to sup(PX).', '<b>1 · Rendu lists oru set-a pirikkudhu.</b> PX-oda TIDs Y-a vechirukkum (TID-set) illa illa (diffset), so rendu lengths eppovum sup(PX)-ku add aagum.'), tex: R`|t(PXY)| + |d(PXY)| = \text{sup}(PX)`,
          draw: { points: [{ x: 0.3, y: 0.3, label: 't = 0.3', color: '#2e44b8' }, { x: 0.3, y: 0.7, label: 'd = 0.7', color: '#6d4bc2' }] } },
        { t: L2('<b>2 · The crossing.</b> At c = 0.5 both lists are equally long; above it the diffset is shorter.', '<b>2 · Cross aagura idam.</b> c = 0.5-la rendu lists-um same length; adhukku mela diffset chinnadhu.'), tex: R`c = 1 - c \Rightarrow c = 0.5`,
          draw: { points: [{ x: 0.5, y: 0.5, label: 'equal' }] } },
        { t: L2('<b>3 · Our data.</b> Class [I1]: sup(I1) = 6 and sup(I1I2) = 4, so c = 0.667: TID-set 4 TIDs, diffset {T500, T700} only 2.', '<b>3 · Namma data.</b> Class [I1]: sup(I1) = 6, sup(I1I2) = 4, so c = 0.667: TID-set 4 TIDs, diffset {T500, T700} 2 dhaan.'), tex: R`d(I1I2) = t(I1) - t(I2) = \{T500, T700\},\ \ \text{sup} = 6 - 2 = 4`,
          draw: { points: [{ x: 0.667, y: 0.667, label: 't: 4 of 6', color: '#2e44b8' }, { x: 0.667, y: 0.333, label: 'd: 2 of 6', color: '#6d4bc2' }] } },
        { t: L2('<b>4 · Dense data.</b> If 95% of the transactions keep the itemset, a parent with 1000 TIDs needs 950 TIDs as a TID-set but only 50 as a diffset.', '<b>4 · Dense data.</b> 95% transactions itemset-a vechirundhaa, 1000 TIDs parent-ku TID-set-aa 950 TIDs, diffset-aa 50 dhaan.'), tex: R`|t| = 950,\quad |d| = 50`,
          draw: { points: [{ x: 0.95, y: 0.95, label: '950', color: '#2e44b8' }, { x: 0.95, y: 0.05, label: '50', color: '#6d4bc2' }] } },
      ], { title: L2('Why diffsets win on dense data (on this graph)', 'Dense data-la diffsets yen jeyikkudhu (indha graph-la)'), onEnd: go });
    } },

  { t: 'Solve it by hand: your transactions', tag: 'Exam working',
    intro: { word: 'The ECLAT exam method', plain: 'Every ECLAT question is solved the same way. Type the transactions from your question and the minimum support count, and check each step of your working.',
      maths: '(1) vertical table t(i) → (2) frequent items → (3) class by class: t(PX) ∩ t(PY), size, ✓ or ✗ → (4) go deeper into each new class → (5) list the frequent itemsets by size.',
      ml: 'A library such as pyECLAT or the eclat in SPMF runs exactly these steps, only on millions of transactions.',
      eg: 'The 9 Han & Kamber transactions with minsup 2: 17 intersections, 9 pruned, 13 frequent itemsets.',
      tg: { plain: 'Ella ECLAT question-um ore maadhiri dhaan solve aagum. Unga question-la irukura transactions, minimum support count type panni, unga working-oda ovvoru step-ayum check pannunga.',
        maths: '(1) vertical table t(i) → (2) frequent items → (3) class class-aa: t(PX) ∩ t(PY), size, ✓ illa ✗ → (4) ovvoru pudhu class-kullayum aazhamaa → (5) frequent itemsets size vaariyaa list.',
        ml: 'pyECLAT, SPMF eclat maadhiri library idhe steps-a dhaan run pannum, lakshakkanakkaana transactions mela.',
        eg: '9 Han & Kamber transactions, minsup 2: 17 intersections, 9 prune, 13 frequent itemsets.' } },
    say: 'Type one transaction per line as <code>TID: item item item</code> (the TID is optional; commas or spaces both work) and the minimum support count. Every step of the exam working appears below: the vertical table, every intersection in depth-first order (green ✓ kept, red ✗ pruned) and the final list.',
    say_tg: 'Line-ku oru transaction <code>TID: item item item</code>-aa type pannunga (TID optional; commas illa spaces rendum ok), minimum support count-um. Exam working-oda ovvoru step-um keezha varum: vertical table, depth-first order-la ovvoru intersection-um (green ✓ vechadhu, red ✗ prune), final list.',
    widget(el){
      const DEF = HK.map(([t, its]) => `${t}: ${its.join(' ')}`).join('\n');
      el.innerHTML = `<div class="calcin" style="display:block"><label style="display:block">${L2('Transactions (one per line)', 'Transactions (line-ku onnu)')}<textarea rows="9" style="width:100%;font-family:var(--mono)">${DEF}</textarea></label><label>minsup (count) <input type="number" min="1" step="1" value="2"></label></div><div class="zlegend"><span class="z-ok">✅ ${L2('frequent: kept, go deeper', 'frequent: vechu aazhamaa')}</span><span class="z-mid">⚠ ${L2('support = minsup: kept on the border', 'support = minsup: border-la vechadhu')}</span><span class="z-bad">❌ ${L2('below minsup: pruned', 'minsup-ku keezha: prune')}</span></div><div class="mlwork"></div><div class="outlab">${L2('Summary by size (impact table)', 'Size vaariyaa summary (impact table)')}</div><div class="imp"></div>`;
      const ta = el.querySelector('textarea'), ms = el.querySelector('input[type="number"]');
      const go = () => {
        const tr = parseTrans(ta.value), m = Math.max(1, Math.floor(+ms.value || 1)), box = el.querySelector('.mlwork'), imp = el.querySelector('.imp');
        if (!tr.length){ box.innerHTML = `<p>${L2('Type at least one transaction.', 'Kuraindhadhu oru transaction type pannunga.')}</p>`; imp.innerHTML = ''; return; }
        const v = vert(tr), items = Object.keys(v).sort(cmp);
        if (items.length > 12 || tr.length > 40){ box.innerHTML = `<div class="warn">${L2('Keep it exam-sized: at most 12 items and 40 transactions.', 'Exam size-la vechukonga: max 12 items, 40 transactions.')}</div>`; imp.innerHTML = ''; return; }
        const r = eclatJS(tr, m);
        const col = n => n > m ? '#0f766e' : n === m ? '#b45309' : '#c9403a';
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2('Vertical layout (one scan):', 'Vertical layout (oru scan):')}</div><div class="mh-sm"><table class="t mini"><tr><th>item</th><th>TID-set</th><th>sup</th></tr>${items.map(i => `<tr style="color:${col(v[i].length)}"><td><b>${escH(i)}</b></td><td>${escH(tl(v[i]))}</td><td><b>${v[i].length}</b> ${v[i].length >= m ? '✓' : '✗'}</td></tr>`).join('')}</table></div></li>`;
        h += `<li><div class="mh-st">${L2('Frequent items (sorted):', 'Frequent items (sorted):')}</div><div class="mh-sm">${r.items.length ? escH(r.items.map(x => x[0]).join(', ')) : L2('none', 'onnum illa')}</div></li>`;
        const ints = r.ev.filter(e => e.type === 'inter');
        h += `<li><div class="mh-st">${L2(`Depth-first, class by class (${ints.length} intersections):`, `Depth-first, class class-aa (${ints.length} intersections):`)}</div><div class="mh-sm" style="font-family:var(--mono);font-size:.86em">${ints.length ? ints.map(e => `<div style="padding-left:${14 * e.depth}px;color:${col(e.t.length)}">[${escH(nm(e.a.slice(0, -1)) || '∅')}] t(${escH(e.a.join(''))}) ∩ t(${escH(e.a.slice(0, -1).concat(e.b).join(''))}) = ${escH(tl(e.t))} → ${e.t.length} ${e.ok ? '✓' : '✗ ' + L2('pruned', 'prune')}</div>`).join('') : L2('no pairs to intersect', 'intersect panna pairs illa')}</div></li>`;
        const fs = bySize(r.found);
        h += `<li><div class="mh-st">${L2('Frequent itemsets:', 'Frequent itemsets:')}</div><div class="mh-sm">${fs.length ? fs.map(f => `${escH(brace(f[0]))}: ${f[1].length}`).join(' · ') : L2('none', 'onnum illa')}</div></li></ol>`;
        h += `<div class="mh-ans">${L2(`${fs.length} frequent itemsets · 1 scan · ${ints.length} intersections · ${r.nPruned} pruned`, `${fs.length} frequent itemsets · 1 scan · ${ints.length} intersections · ${r.nPruned} prune`)}</div>`;
        box.innerHTML = h;
        const mx = fs.reduce((a, f) => Math.max(a, f[0].length), 0), rows = [];
        for (let k = 1; k <= Math.max(1, mx + 1); k++){ const fk = fs.filter(f => f[0].length === k).length, pk = k === 1 ? items.length - r.items.length : ints.filter(e => !e.ok && e.a.length + 1 === k).length; rows.push(`<tr class="${k === mx ? 'cur' : ''}"><td>${k}</td><td>${fk}</td><td>${pk}</td></tr>`); }
        imp.innerHTML = `<table class="impact"><tr><th>${L2('size k', 'size k')}</th><th>${L2('frequent', 'frequent')}</th><th>${L2('pruned', 'prune')}</th></tr>${rows.join('')}</table>`;
      };
      ta.oninput = go; ms.oninput = go;
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const SHOP_INPUT = '6\nbread milk tea\nbread milk\nmilk tea sugar\nbread milk sugar\nbread tea\nbread milk tea sugar\n3\n0.7';
const EXAMPLES = [
  { t: 'Horizontal → vertical, and one intersection', kind: 'Data written in the code',
    say: 'The 9 transactions are <b>written into the code</b> as a dictionary (TID → items). <code>to_vertical</code> turns it sideways into a <b>dictionary of sets</b> (item → TID-set) in one pass. Then one <code>&amp;</code> gives the support of {I1, I2}. Press <b>Trace step by step</b> to watch each TID being added.',
    say_tg: '9 transactions-um <b>code-laye</b> oru dictionary-aa (TID → items) ezhudhirukku. <code>to_vertical</code> adha oru pass-la <b>dictionary of sets</b>-aa (item → TID-set) pakkavaatula thiruppum. Appuram oru <code>&amp;</code> {I1, I2}-oda support-a kudukkum. Ovvoru TID-um add aagradha paakka <b>Trace step by step</b> press pannunga.',
    code: `${PY_HK}

${PY_VERT}

vertical = to_vertical(transactions)
for item in sorted(vertical):
    print(item, sorted(vertical[item]), "support =", len(vertical[item]))

both = vertical["I1"] & vertical["I2"]
print("t(I1) & t(I2) =", sorted(both))
print("support of {I1, I2} =", len(both))`,
    vars: [['transactions', 'the horizontal layout: TID → list of items', 'written in the code', 'the 9 rows of the table'], ['vertical', 'the vertical layout: item → set of TIDs', 'built by <code>to_vertical</code>', 't(I1), …, t(I5)'], ['tid, items', 'one transaction handled in the outer loop', '<code>transactions.items()</code>', 'T100: I1, I2, I5 …'], ['item', 'one item of that transaction', 'inner loop', 'each item gets the TID'], ['both', 'the common TIDs of I1 and I2', '<code>vertical["I1"] &amp; vertical["I2"]</code>', '{T100, T400, T800, T900}']],
    vars_tg: [['horizontal layout: TID → items list', 'code-la ezhudhirukku'], ['vertical layout: item → TIDs set', '<code>to_vertical</code> kattum'], ['outer loop-la handle aagura oru transaction', '<code>transactions.items()</code>'], ['andha transaction-la oru item', 'inner loop'], ['I1, I2 rendukkum common TIDs', '<code>vertical["I1"] &amp; vertical["I2"]</code>']],
    help: { problem: 'Convert the 9 transactions to the vertical layout, give the support of every item, and find sup({I1, I2}) by an intersection.',
      formulas: [[R`t(i) = \{\,tid : i \in T_{tid}\,\}`, 'TID-set of X: the IDs of the transactions that contain every item of X.'], [R`\text{sup}(XY) = |t(X) \cap t(Y)|`, 'Support count = size of the TID-set. No scan of the database is needed.']],
      symbols: [['vertical', 'the vertical layout: item → set of TIDs', "{'I1': {...}, ...}"], ['both', 'the common TIDs of I1 and I2', '4 TIDs']],
      steps: [['One pass: each TID goes into the set of each of its items.', R`t(I1) = \{T100, T400, T500, T700, T800, T900\},\ \ldots`], ['Supports:', R`6,\ 7,\ 6,\ 2,\ 2`], ['Intersection:', R`t(I1) \cap t(I2) = \{T100, T400, T800, T900\}`], ['Size:', R`\text{sup}(\{I1, I2\}) = 4`]],
      answer: 'I1 6, I2 7, I3 6, I4 2, I5 2; t(I1) & t(I2) = [T100, T400, T800, T900]; support 4.',
      tg: { problem: '9 transactions-a vertical layout-aa maatthi, ovvoru item support-um kudutthu, sup({I1, I2})-a intersection vechu kandupidinga.',
        steps: ['Oru pass: ovvoru TID-um adhoda ovvoru item set-layum poagum.', 'Supports:', 'Intersection:', 'Size:'],
        answer: 'I1 6, I2 7, I3 6, I4 2, I5 2; t(I1) & t(I2) = [T100, T400, T800, T900]; support 4.' } } },

  { t: 'The recursive eclat function on the 9 transactions', kind: 'Data written in the code',
    say: 'The full ECLAT: build the vertical layout, keep the frequent items in sorted order, and call the <b>recursive</b> <code>eclat</code>. It fills the dictionary <code>found</code> in depth-first order; we <b>sort</b> the itemsets by size before printing. The 13 itemsets are the same as Apriori\'s in Topic 21.',
    say_tg: 'Full ECLAT: vertical layout katti, frequent items-a sorted order-la vechu, <b>recursive</b> <code>eclat</code>-a call pannrom. Adhu <code>found</code> dictionary-a depth-first order-la fill pannum; print panradhukku munnaadi itemsets-a size vaariyaa <b>sort</b> pannrom. 13 itemsets Topic 21 Apriori kudutha adhe.',
    code: `${PY_HK}

${PY_VERT}

${PY_ECLAT}

vertical = to_vertical(transactions)
minsup = 2
items = sorted((item, tids) for item, tids in vertical.items() if len(tids) >= minsup)
found = eclat([], items, minsup, {})
for itemset in sorted(found, key=lambda s: (len(s), s)):
    print(", ".join(itemset), found[itemset])
print(len(found), "frequent itemsets")`,
    vars: [['items', 'the first class: frequent items with their TID-sets, sorted', '<code>sorted(...)</code> of the pairs with len ≥ minsup', 'I1 … I5'], ['prefix', 'the current prefix (a list of items)', '[] at the start, then [I1], [I1, I2] …', 'P'], ['new', 'prefix + [item]: the itemset found now', '<code>prefix + [item]</code>', 'PX'], ['t', 'TID-set of new ∪ other', '<code>tids &amp; otids</code>', 't(PXY)'], ['suffix', 'the new class for the next level', 'pairs with len(t) ≥ minsup', '[PX]'], ['found', 'dictionary: itemset → support count', 'filled by every call', '13 itemsets']],
    vars_tg: [['first class: frequent items, avanga TID-sets, sorted', 'len ≥ minsup irukura pairs-oda <code>sorted(...)</code>'], ['ippo irukura prefix (items list)', 'aarambathula [], appuram [I1], [I1, I2] …'], ['prefix + [item]: ippo kidaicha itemset', '<code>prefix + [item]</code>'], ['new ∪ other-oda TID-set', '<code>tids &amp; otids</code>'], ['adutha level-ku pudhu class', 'len(t) ≥ minsup irukura pairs'], ['dictionary: itemset → support count', 'ovvoru call-um fill pannum']],
    help: { problem: 'Run ECLAT with minsup = 2 on the 9 transactions and list all frequent itemsets.',
      formulas: [[R`t(PXY) = t(PX) \cap t(PY)`, 'A transaction contains X ∪ Y exactly when it contains X and contains Y.']],
      symbols: [['items', 'the class: list of (item, TID-set) pairs', '5 pairs'], ['found', 'dictionary: itemset → support count', '13 entries']],
      steps: [['Class [∅]: 5 items.', R`I1 (6), I2 (7), I3 (6), I4 (2), I5 (2)`], ['Class [I1]:', R`I1I2 (4), I1I3 (4), I1I5 (2);\ I1I4\ \text{pruned}`], ['Class [I1I2]:', R`I1I2I3 (2), I1I2I5 (2)`], ['Class [I2]:', R`I2I3 (4), I2I4 (2), I2I5 (2)`], ['Total:', R`5 + 6 + 2 = 13`]],
      answer: '13 frequent itemsets, printed from I1 6 to I1, I2, I5 2.',
      tg: { problem: '9 transactions mela minsup = 2-oda ECLAT run panni ella frequent itemsets-um list pannunga.',
        steps: ['Class [∅]: 5 items.', 'Class [I1]:', 'Class [I1I2]:', 'Class [I2]:', 'Mottham:'],
        answer: '13 frequent itemsets, I1 6-la irundhu I1, I2, I5 2 varaikkum print aagum.' } } },

  { t: 'TID-sets as bits (Python ints)', kind: 'Data written in the code',
    say: 'Each TID-set becomes one <b>integer</b>: bit k is 1 when transaction T<i>k</i>00 has the item. <code>|</code> with <code>1 &lt;&lt; k</code> switches a bit on, <code>&amp;</code> intersects, and <code>bin(x).count("1")</code> counts the 1s (in Python 3.10+ also <code>x.bit_count()</code>).',
    say_tg: 'Ovvoru TID-set-um oru <b>integer</b> aagudhu: transaction T<i>k</i>00-la item irundha bit k = 1. <code>1 &lt;&lt; k</code>-oda <code>|</code> oru bit-a on pannum, <code>&amp;</code> intersect pannum, <code>bin(x).count("1")</code> 1s-a count pannum (Python 3.10+-la <code>x.bit_count()</code>-um).',
    code: `${PY_HK}

bits = {}
for tid, items in transactions.items():
    k = int(tid[1:]) // 100          # "T800" -> 8
    for item in items:
        bits[item] = bits.get(item, 0) | (1 << k)

for item in sorted(bits):
    print(item, bits[item], bin(bits[item]))

both = bits["I1"] & bits["I2"]
print("I1 & I2 =", both, bin(both))
print("support of {I1, I2} =", bin(both).count("1"))
trio = bits["I1"] & bits["I2"] & bits["I5"]
print("support of {I1, I2, I5} =", bin(trio).count("1"))`,
    vars: [['k', 'bit position of the transaction', '<code>int(tid[1:]) // 100</code>', 'T800 → 8'], ['bits', 'item → integer bitset', '<code>bits.get(item, 0) | (1 &lt;&lt; k)</code>', 'I1 → 946'], ['both', 'bitwise AND of I1 and I2', '<code>946 &amp; 862</code>', '786 = 0b1100010010'], ['trio', 'AND of three bitsets', 'I1 &amp; I2 &amp; I5', 'T100, T800 → 2']],
    vars_tg: [['transaction-oda bit position', '<code>int(tid[1:]) // 100</code>'], ['item → integer bitset', '<code>bits.get(item, 0) | (1 &lt;&lt; k)</code>'], ['I1, I2-oda bitwise AND', '<code>946 &amp; 862</code>'], ['moonu bitsets-oda AND', 'I1 &amp; I2 &amp; I5']],
    help: { problem: 'Store the TID-sets as bits and find sup({I1, I2}) and sup({I1, I2, I5}) with AND and a count of the 1 bits.',
      formulas: [[R`\text{sup}(XY) = \text{popcount}(b_X \,\&\, b_Y)`, 'Support count = size of the TID-set. No scan of the database is needed.']],
      symbols: [['bits[i]', 'an integer whose bit k is 1 when TID k has the item', '946 for I1'], ['&', 'bitwise AND: 1 only where both have 1', '786'], ['bin(x).count("1")', 'number of 1 bits = support count', '4']],
      steps: [['I1 → bits 1, 4, 5, 7, 8, 9:', R`946 = 1110110010_2`], ['I2 → bits 1, 2, 3, 4, 6, 8, 9:', R`862 = 1101011110_2`], ['AND:', R`786 = 1100010010_2 \Rightarrow 4`], ['Add I5 (bits 1, 8 = 258):', R`786 \,\&\, 258 = 258 = 100000010_2 \Rightarrow 2`]],
      answer: 'sup({I1, I2}) = 4 and sup({I1, I2, I5}) = 2, the same as with sets.',
      tg: { problem: 'TID-sets-a bits-aa store panni, AND, 1 bits count vechu sup({I1, I2}), sup({I1, I2, I5}) kandupidinga.',
        steps: ['I1 → bits 1, 4, 5, 7, 8, 9:', 'I2 → bits 1, 2, 3, 4, 6, 8, 9:', 'AND:', 'I5 serthaa (bits 1, 8 = 258):'],
        answer: 'sup({I1, I2}) = 4, sup({I1, I2, I5}) = 2, sets vechu vandha adhe.' } } },

  { t: 'Apriori vs ECLAT on 600 random baskets (timing + pandas)', kind: 'Library: random, time and pandas',
    say: 'A bigger, <b>seeded random</b> dataset: 600 baskets from 12 shop items (milk usually comes with bread). A from-scratch <b>Apriori</b> scans all 600 baskets once per level; <b>ECLAT</b> builds the TID-sets once and intersects. Both must give the <b>same</b> itemsets; the times depend on your computer. This program is too long to trace: just press <b>Run</b> (pandas loads the first time).',
    say_tg: 'Periya, <b>seed vecha random</b> dataset: 12 kadai items-la 600 baskets (milk perumbaalum bread-oda varum). From-scratch <b>Apriori</b> ovvoru level-kkum 600 baskets-um scan pannum; <b>ECLAT</b> TID-sets-a oru thadava katti intersect pannum. Rendum <b>adhe</b> itemsets kudukkanum; time unga computer-a poruthu maarum. Trace panna romba neelam: <b>Run</b> mattum press pannunga (first time pandas load aagum).',
    code: `import random
import time
import pandas as pd

random.seed(7)
ITEMS = ["milk", "bread", "tea", "sugar", "rice", "dal", "oil", "salt",
         "egg", "curd", "soap", "biscuit"]
trans = []
for t in range(600):
    basket = {it for it in ITEMS if random.random() < 0.3}
    if "milk" in basket and random.random() < 0.6:
        basket.add("bread")
    trans.append(basket)
minsup = 30

def apriori(trans, minsup):
    found = {}
    level = [frozenset([it]) for it in ITEMS]
    k = 1
    scans = 0
    while level:
        scans += 1
        counts = {c: 0 for c in level}
        for basket in trans:              # one full scan of the data
            for c in level:
                if c <= basket:
                    counts[c] += 1
        freq = [c for c in level if counts[c] >= minsup]
        for c in freq:
            found[tuple(sorted(c))] = counts[c]
        k += 1
        level = list({a | b for a in freq for b in freq if len(a | b) == k})
    return found, scans

def eclat(prefix, items, minsup, found):
    for i in range(len(items)):
        item, tids = items[i]
        new = prefix + [item]
        found[tuple(sorted(new))] = len(tids)
        suffix = []
        for other, otids in items[i + 1:]:
            t = tids & otids
            if len(t) >= minsup:
                suffix.append((other, t))
        if suffix:
            eclat(new, suffix, minsup, found)
    return found

start = time.perf_counter()
fa, scans = apriori(trans, minsup)
t_apriori = time.perf_counter() - start

start = time.perf_counter()
vertical = {}
for tid, basket in enumerate(trans):
    for it in basket:
        vertical.setdefault(it, set()).add(tid)
items = sorted((it, s) for it, s in vertical.items() if len(s) >= minsup)
fe = eclat([], items, minsup, {})
t_eclat = time.perf_counter() - start

print("Transactions:", len(trans), " minsup:", minsup)
print("Apriori:", len(fa), "itemsets,", scans, "scans of the data")
print("ECLAT:  ", len(fe), "itemsets, 1 scan + intersections")
print("Same answer?", fa == fe)
print(f"Apriori time {t_apriori*1000:.1f} ms, ECLAT time {t_eclat*1000:.1f} ms")

rows = sorted(fe.items(), key=lambda kv: (-len(kv[0]), -kv[1], kv[0]))
df = pd.DataFrame([(", ".join(s), len(s), n) for s, n in rows],
                  columns=["itemset", "size", "support"])
print(df.head(8).to_string(index=False))`,
    vars: [['trans', '600 random baskets (sets of items)', '<code>random.seed(7)</code> makes them the same every run', 'the database'], ['apriori(…)', 'level-wise search, one scan per level', 'counts every candidate in every basket', '4 scans'], ['vertical', 'item → set of basket numbers', 'one pass over the baskets', 'TID-sets'], ['eclat(…)', 'depth-first search by intersections', 'same function as before', '101 itemsets'], ['t_apriori, t_eclat', 'running time in seconds', '<code>time.perf_counter()</code> before and after', 'ECLAT is several times faster'], ['df', 'a pandas table of the results', 'sorted by size, then support', 'top 8 rows']],
    vars_tg: [['600 random baskets (items sets)', '<code>random.seed(7)</code> ovvoru run-um adhe baskets kudukkum'], ['level-wise search, level-ku oru scan', 'ovvoru basket-layum ovvoru candidate-um count'], ['item → basket numbers set', 'baskets mela oru pass'], ['intersections vechu depth-first search', 'munnaadi paatha adhe function'], ['running time, seconds-la', 'munnaadi-um appuram-um <code>time.perf_counter()</code>'], ['results-oda pandas table', 'size, appuram support vaariyaa sort']],
    help: { problem: 'On 600 seeded random baskets with minsup = 30, compare a from-scratch Apriori with ECLAT: same itemsets, number of scans, running time.',
      formulas: [[R`\text{Apriori: scans} = \text{levels},\qquad \text{ECLAT: scans} = 1`, 'Support count = size of the TID-set. No scan of the database is needed.']],
      symbols: [['scans', 'Apriori: scans of the database', '4'], ['1', 'ECLAT: scans of the database', '1'], ['len(fe)', 'dictionary: itemset → support count', '101']],
      steps: [['Apriori counts levels 1, 2, 3, then finds level 4 empty:', R`4 \text{ scans} \times 600 \text{ baskets}`], ['ECLAT reads the 600 baskets once:', R`1 \text{ scan}`], ['Both find the same itemsets:', R`101 = 101,\ \text{Same answer? True}`], ['Biggest itemsets have size 3, e.g. bread, milk, rice with support 54.', R`\text{sup} = 54 \ge 30`]],
      answer: 'Same 101 itemsets; Apriori 4 scans, ECLAT 1 scan; ECLAT runs several times faster (exact times vary).',
      tg: { problem: '600 seeded random baskets, minsup = 30-la from-scratch Apriori-a ECLAT-oda compare pannunga: adhe itemsets, scans ennikkai, running time.',
        steps: ['Apriori levels 1, 2, 3 count panni, level 4 empty nu kandupidikkum:', 'ECLAT 600 baskets-a oru thadava padikkum:', 'Rendum adhe itemsets kandupidikkum:', 'Periya itemsets size 3, e.g. bread, milk, rice support 54.'],
        answer: 'Adhe 101 itemsets; Apriori 4 scans, ECLAT 1 scan; ECLAT pala madangu fast (exact time maarum).' } } },

  { t: 'Real world: Murugan\'s bills → frequent sets and rules', kind: 'Data typed by the user',
    say: 'Murugan types his bills: the number of bills, one line of items per bill, the minimum support count and the minimum confidence. The program builds the TID-sets, runs ECLAT, and makes rules <b>exactly as in Topic 21</b> (confidence and lift from the supports). Change a bill or the thresholds in the Input box and run again.',
    say_tg: 'Murugan thannoda bills-a type pannuraaru: bills ennikkai, bill-ku oru line items, minimum support count, minimum confidence. Program TID-sets katti, ECLAT run panni, <b>Topic 21 maadhiriye</b> rules pannum (supports-la irundhu confidence, lift). Input box-la oru bill illa thresholds maatthi thirumba run pannunga.',
    table: `<table class="t"><tr><th>Bill</th><th>Items</th></tr>${SHOP.map(([t, its]) => `<tr><td>${t}</td><td>${its.join(', ')}</td></tr>`).join('')}</table>`,
    input: SHOP_INPUT,
    code: `from itertools import combinations

${PY_ECLAT}

n = int(input("Number of bills: "))
vertical = {}
for bill in range(1, n + 1):
    for item in input().split():
        vertical.setdefault(item, set()).add(bill)
minsup = int(input("Minimum support count: "))
minconf = float(input("Minimum confidence: "))

items = sorted((it, t) for it, t in vertical.items() if len(t) >= minsup)
found = eclat([], items, minsup, {})
print("Frequent itemsets:")
for s in sorted(found, key=lambda s: (len(s), s)):
    print("  ", ", ".join(s), found[s])

print("Rules:")
for s in sorted(found, key=lambda s: (len(s), s)):
    for r in range(1, len(s)):
        for lhs in combinations(s, r):
            rhs = tuple(x for x in s if x not in lhs)
            conf = found[s] / found[lhs]
            lift = conf / (found[rhs] / n)
            if conf >= minconf:
                print(f"   {', '.join(lhs)} -> {', '.join(rhs)}  conf {conf:.2f}  lift {lift:.2f}")`,
    vars: [['vertical', 'item → set of bill numbers', 'filled while reading the bills', 'bread → {1, 2, 4, 5, 6}'], ['minsup, minconf', 'the two thresholds', 'last two input lines', '3 and 0.7'], ['found', 'dictionary: itemset → support count', '<code>eclat([], items, minsup, {})</code>', '8 itemsets'], ['lhs, rhs', 'the two sides of a rule', '<code>combinations(s, r)</code> and the rest', 'sugar → milk'], ['conf', 'confidence = sup(itemset) ÷ sup(lhs)', 'from <code>found</code>, no new scan', '3/3 = 1.00'], ['lift', 'confidence ÷ support share of rhs', '<code>conf / (found[rhs] / n)</code>', '1 ÷ (5/6) = 1.20']],
    vars_tg: [['item → bill numbers set', 'bills padikkumbodhe fill aagum'], ['rendu thresholds', 'kadaisi rendu input lines'], ['dictionary: itemset → support count', '<code>eclat([], items, minsup, {})</code>'], ['rule-oda rendu pakkam', '<code>combinations(s, r)</code>, meedhi'], ['confidence = sup(itemset) ÷ sup(lhs)', '<code>found</code>-la irundhu, pudhu scan illa'], ['confidence ÷ rhs support share', '<code>conf / (found[rhs] / n)</code>']],
    help: { problem: '6 bills, minsup = 3, min_conf = 0.7. Find the frequent itemsets with ECLAT and the strong rules.',
      formulas: [[R`\text{conf}(X \Rightarrow Y) = \frac{\text{sup}(X \cup Y)}{\text{sup}(X)},\quad \text{lift} = \frac{\text{conf}}{\text{sup}(Y)/N}`, 'Rules come from the frequent itemsets exactly as in Apriori (Topic 21).']],
      symbols: [['found', 'dictionary: itemset → support count', '8 itemsets'], ['n', 'number of bills', '6']],
      steps: [['TID-sets:', R`\text{bread}\{1,2,4,5,6\},\ \text{milk}\{1,2,3,4,6\},\ \text{sugar}\{3,4,6\},\ \text{tea}\{1,3,5,6\}`], ['Frequent pairs (≥ 3):', R`\text{bread,milk } 4,\ \text{bread,tea } 3,\ \text{milk,sugar } 3,\ \text{milk,tea } 3`], ['bread → milk and milk → bread:', R`\tfrac45 = 0.80`], ['sugar → milk:', R`\tfrac33 = 1.00,\ \text{lift} = \tfrac{1}{5/6} = 1.20`], ['tea → bread, tea → milk:', R`\tfrac34 = 0.75`], ['Too weak: bread → tea, milk → sugar, milk → tea:', R`\tfrac35 = 0.60 < 0.7`]],
      answer: '8 frequent itemsets; 5 rules: bread → milk 0.80, milk → bread 0.80, tea → bread 0.75, sugar → milk 1.00, tea → milk 0.75.',
      tg: { problem: '6 bills, minsup = 3, min_conf = 0.7. ECLAT vechu frequent itemsets, strong rules kandupidinga.',
        steps: ['TID-sets:', 'Frequent pairs (≥ 3):', 'bread → milk, milk → bread:', 'sugar → milk:', 'tea → bread, tea → milk:', 'Weak: bread → tea, milk → sugar, milk → tea:'],
        answer: '8 frequent itemsets; 5 rules: bread → milk 0.80, milk → bread 0.80, tea → bread 0.75, sugar → milk 1.00, tea → milk 0.75.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PRED_ECLAT_ITEMS = `${PY_ECLAT}

items = [("a", {1, 2, 3, 4}), ("b", {1, 2, 4}), ("c", {2, 3, 4})]
found = eclat([], items, 2, {})`;
const PREDICT = [
  { lv: 'b', code: `a = {"T100", "T400", "T800"}
b = {"T400", "T800", "T900"}
print(len(a & b))`, opts: ['2', '4', '6'], ans: '2',
    why: 'a & b keeps the TIDs in both sets: T400 and T800. Its size, the support count, is 2.',
    why_tg: 'a & b rendu set-layum irukura TIDs-a vechukkum: T400, T800. Adhoda size (support count) = 2.' },
  { lv: 'b', code: `t_px = {1, 2, 4, 5, 6}
t_py = {1, 2, 3, 4, 6}
print(sorted(t_px - t_py))`, opts: ['[5]', '[3]', '[3, 5]'], ans: '[5]',
    why: 'The difference keeps what is in t_px but not in t_py: only 5. This is the diffset d(PXY): the one TID lost.',
    why_tg: 'Difference t_px-la irundhu t_py-la illaadhadha vechukkum: 5 mattum. Idhu dhaan diffset d(PXY): poana ore TID.' },
  { lv: 'b', code: `a = 0b1011
b = 0b0110
print(bin(a & b), bin(a & b).count("1"))`, opts: ['0b10 1', '0b1111 4', '0b110 2'], ans: '0b10 1',
    why: 'AND column by column: 1011 & 0110 = 0010, which bin() prints as 0b10. Only one bit is 1, so the count is 1.',
    why_tg: 'Column column-aa AND: 1011 & 0110 = 0010, bin() adha 0b10 nu print pannum. Ore oru bit 1, so count 1.' },
  { lv: 'a', code: `${PRED_ECLAT_ITEMS}
print(len(found))`, opts: ['7', '6', '4'], ans: '7',
    why: 'a 4, a b 3, a b c 2 ({2,4}), a c 3, b 3, b c 2 ({2,4}), c 3: every intersection has at least 2 TIDs, so all 7 itemsets are frequent.',
    why_tg: 'a 4, a b 3, a b c 2 ({2,4}), a c 3, b 3, b c 2 ({2,4}), c 3: ovvoru intersection-layum kuraindhadhu 2 TIDs, so ella 7 itemsets-um frequent.' },
  { lv: 'a', code: `${PRED_ECLAT_ITEMS}
print(list(found)[:3])`, opts: ["[('a',), ('a', 'b'), ('a', 'b', 'c')]", "[('a',), ('b',), ('c',)]", "[('a',), ('a', 'b'), ('a', 'c')]"], ans: "[('a',), ('a', 'b'), ('a', 'b', 'c')]",
    why: 'A dictionary keeps the order of insertion. eclat goes depth-first: after (a,) and (a, b) it calls itself on the class [a b] and stores (a, b, c) before it comes back to (a, c).',
    why_tg: 'Dictionary insert aana order-a vechukkum. eclat depth-first: (a,), (a, b)-ku appuram [a b] class mela thannaiye call panni, (a, c)-ku thirumba varaadhukku munnaadiye (a, b, c)-a store pannum.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: `In the 9 Han &amp; Kamber transactions, ${T(R`t(I2) \cap t(I3) = \{T300, T600, T800, T900\}`)}. What is the <b>support</b> of {I2, I3} as a <b>fraction</b> of all transactions?`, ans: 0.4444, tol: 0.002, unit: '', hint: 'Support count = size of the intersection; the fraction divides by N = 9.',
    trap: v => Math.abs(v - 4) < 1e-9 ? 'That is the support count. The question asks for the fraction: divide by N = 9.' : '',
    steps: [['Support count.', R`|\{T300, T600, T800, T900\}| = 4`], ['Divide by the number of transactions.', R`\text{sup} = \tfrac{4}{9} = 0.4444`]], answer: '4/9 = 0.444 (44.4%)',
    tg: { q: `9 Han &amp; Kamber transactions-la ${T(R`t(I2) \cap t(I3) = \{T300, T600, T800, T900\}`)}. {I2, I3}-oda <b>support</b>-a ella transactions-oda <b>fraction</b>-aa sollunga.`, hint: 'Support count = intersection size; fraction-ku N = 9-aal divide pannunga.', steps: ['Support count.', 'Transactions ennikkai-aal divide.'], answer: '4/9 = 0.444 (44.4%)', trap: 'Adhu support count. Question fraction kekkudhu: N = 9-aal divide pannunga.' } },
  { lv: 'b', q: `${T(R`t(A) = \{1, 2, 4, 5, 7, 8\}`)} and ${T(R`t(B) = \{2, 3, 4, 7, 9\}`)}. Find the support count of {A, B}.`, ans: 3, tol: 0, unit: '', hint: 'Keep only the TIDs that are in both sets.',
    trap: v => Math.abs(v - 11) < 1e-9 || Math.abs(v - 8) < 1e-9 ? 'That counts the union (or adds the sizes). Support needs the intersection: TIDs in both.' : '',
    steps: [['Common TIDs.', R`t(A) \cap t(B) = \{2, 4, 7\}`], ['Size.', R`\text{sup}(\{A, B\}) = 3`]], answer: '3',
    tg: { q: `${T(R`t(A) = \{1, 2, 4, 5, 7, 8\}`)}, ${T(R`t(B) = \{2, 3, 4, 7, 9\}`)}. {A, B}-oda support count kandupidinga.`, hint: 'Rendu set-layum irukura TIDs-a mattum vechukonga.', steps: ['Common TIDs.', 'Size.'], answer: '3', trap: 'Adhu union (illa sizes-a add pannadhu). Support-ku intersection venum: rendulayum irukura TIDs.' } },
  { lv: 'b', q: `In dEclat, ${T(R`\text{sup}(PX) = 12`)} and the diffset ${T(R`d(PXY)`)} has <b>5</b> TIDs. What is ${T(R`\text{sup}(PXY)`)}?`, ans: 7, tol: 0, unit: '', hint: 'The diffset holds the TIDs that are lost; subtract them from the parent\'s support.',
    trap: v => Math.abs(v - 17) < 1e-9 ? 'You added. The diffset holds the LOST TIDs: subtract.' : '',
    steps: [['Formula.', R`\text{sup}(PXY) = \text{sup}(PX) - |d(PXY)|`], ['Substitute.', R`12 - 5 = 7`]], answer: '7',
    tg: { q: `dEclat-la ${T(R`\text{sup}(PX) = 12`)}, diffset ${T(R`d(PXY)`)}-la <b>5</b> TIDs. ${T(R`\text{sup}(PXY)`)} enna?`, hint: 'Diffset-la poana TIDs irukku; adha parent support-la irundhu kazhichudunga.', steps: ['Formula.', 'Substitute.'], answer: '7', trap: 'Add pannitteenga. Diffset-la POANA TIDs: subtract pannunga.' } },
  { lv: 'a', q: 'Running ECLAT on the 9 Han &amp; Kamber transactions with minsup = 2, <b>how many TID-set intersections</b> are computed in total (kept and pruned)?', ans: 17, tol: 0, unit: 'intersections', hint: 'Count class by class: [I1] 4, [I1I2] 2, [I1I2I3] 1, [I1I3] 1, [I2] 3, [I2I3] 2, [I2I4] 1, [I3] 2, [I4] 1.',
    trap: v => Math.abs(v - 13) < 1e-9 ? '13 is the number of frequent itemsets. Count every intersection, including the 9 pruned ones.' : Math.abs(v - 10) < 1e-9 ? '10 is only the level-2 intersections. Add the deeper ones (6 at level 3, 1 at level 4).' : '',
    steps: [['Level 2 (every pair once):', R`4 + 3 + 2 + 1 = 10`], ['Level 3: [I1I2] 2, [I1I3] 1, [I2I3] 2, [I2I4] 1:', R`2 + 1 + 2 + 1 = 6`], ['Level 4: [I1I2I3] with I1I2I5:', R`1`], ['Total:', R`10 + 6 + 1 = 17`]], answer: '17 intersections (9 of them pruned)',
    tg: { q: '9 Han &amp; Kamber transactions mela minsup = 2-oda ECLAT run panna, mottham <b>evlo TID-set intersections</b> (vechadhu, prune aanadhu ellam)?', hint: 'Class class-aa count pannunga: [I1] 4, [I1I2] 2, [I1I2I3] 1, [I1I3] 1, [I2] 3, [I2I3] 2, [I2I4] 1, [I3] 2, [I4] 1.', steps: ['Level 2 (ovvoru pair-um oru thadava):', 'Level 3: [I1I2] 2, [I1I3] 1, [I2I3] 2, [I2I4] 1:', 'Level 4: [I1I2I3]-la I1I2I5-oda:', 'Mottham:'], answer: '17 intersections (adhula 9 prune)', trap: '13 = frequent itemsets ennikkai. Prune aana 9-um serthu ovvoru intersection-ayum count pannunga.' } },
  { lv: 'a', q: 'A shop database has <b>1000 transactions</b> with on average <b>8 items</b> each. How many TIDs are stored in its vertical layout?', ans: 8000, tol: 0, unit: 'TIDs', hint: 'Every item occurrence in a transaction becomes one TID in one list.',
    trap: v => Math.abs(v - 1000) < 1e-9 ? 'That is the number of transactions. Each transaction writes its TID once per item.' : '',
    steps: [['One TID per item occurrence:', R`\textstyle\sum_i |t(i)| = \sum_{tid} |T_{tid}|`], ['Substitute:', R`1000 \times 8 = 8000`]], answer: '8000 TIDs (the same size as the horizontal data)',
    tg: { q: 'Oru kadai database-la <b>1000 transactions</b>, average-aa ovvonnulayum <b>8 items</b>. Adhoda vertical layout-la evlo TIDs store aagum?', hint: 'Transaction-la ovvoru item occurrence-um oru list-la oru TID aagum.', steps: ['Item occurrence-ku oru TID:', 'Substitute:'], answer: '8000 TIDs (horizontal data size-e)', trap: 'Adhu transactions ennikkai. Ovvoru transaction-um ovvoru item-ukkum thannoda TID-a oru thadava ezhudhum.' } },
  { lv: 'a', q: `From the ECLAT output: ${T(R`\text{sup}(\{I1,I2,I5\}) = 2`)}, ${T(R`\text{sup}(\{I5\}) = 2`)}, ${T(R`\text{sup}(\{I1,I2\}) = 4`)}, N = 9. Find the <b>lift</b> of the rule I5 ⇒ I1 ∧ I2.`, ans: 2.25, tol: 0.01, unit: '', hint: 'conf = sup(I1I2I5) ÷ sup(I5); lift = conf ÷ (sup(I1I2) ÷ N).',
    trap: v => Math.abs(v - 1) < 1e-9 ? 'That is the confidence. Lift divides it by the support share of the right side, 4/9.' : '',
    steps: [['Confidence.', R`\text{conf} = \tfrac{2}{2} = 1`], ['Support share of the right side.', R`\tfrac{4}{9} = 0.4444`], ['Lift.', R`\tfrac{1}{0.4444} = 2.25`]], answer: '2.25: buying I5 makes {I1, I2} 2.25 times more likely',
    tg: { q: `ECLAT output: ${T(R`\text{sup}(\{I1,I2,I5\}) = 2`)}, ${T(R`\text{sup}(\{I5\}) = 2`)}, ${T(R`\text{sup}(\{I1,I2\}) = 4`)}, N = 9. I5 ⇒ I1 ∧ I2 rule-oda <b>lift</b> kandupidinga.`, hint: 'conf = sup(I1I2I5) ÷ sup(I5); lift = conf ÷ (sup(I1I2) ÷ N).', steps: ['Confidence.', 'Right side support share.', 'Lift.'], answer: '2.25: I5 vaangina {I1, I2} 2.25 madangu adhiga chance', trap: 'Adhu confidence. Lift adha right side support share 4/9-aal divide pannum.' } },
];

/* ---------- Practice C: fill in the working, box by box ---------- */
const FILL = [
  { lv: 'b', t: 'Support and confidence from TID-sets', q: 't(I1) = {T100, T400, T500, T700, T800, T900}, t(I3) = {T300, T500, T600, T700, T800, T900}, N = 9. Find the support of {I1, I3} and the confidence of I1 ⇒ I3.',
    steps: [{ l: 'Support count of I1:', pre: R`|t(I1)| =`, ans: 6, hint: 'Count the TIDs of I1.' },
      { l: 'Support count of I3:', pre: R`|t(I3)| =`, ans: 6, hint: 'Count the TIDs of I3.' },
      { l: 'Support count of {I1, I3}:', pre: R`|t(I1) \cap t(I3)| =`, ans: 4, hint: 'Common TIDs: T500, T700, T800, T900.' },
      { l: 'Support as a fraction:', pre: R`\tfrac{4}{9} =`, ans: 0.4444, tol: 0.002, hint: 'Divide the count by N = 9.' },
      { l: 'Confidence of I1 ⇒ I3:', pre: R`\tfrac{|t(I1)\cap t(I3)|}{|t(I1)|} = \tfrac46 =`, ans: 0.6667, tol: 0.002, hint: 'Support of the pair ÷ support of the left side.' }],
    answer: 'sup({I1, I3}) = 4 (0.444); conf(I1 ⇒ I3) = 0.667.',
    tg: { t: 'TID-sets-la irundhu support, confidence', q: 't(I1) = {T100, T400, T500, T700, T800, T900}, t(I3) = {T300, T500, T600, T700, T800, T900}, N = 9. {I1, I3} support-um I1 ⇒ I3 confidence-um kandupidinga.',
      steps: ['I1 support count:', 'I3 support count:', '{I1, I3} support count:', 'Support fraction-aa:', 'I1 ⇒ I3 confidence:'],
      hints: ['I1-oda TIDs-a ennunga.', 'I3-oda TIDs-a ennunga.', 'Common TIDs: T500, T700, T800, T900.', 'Count-a N = 9-aal divide pannunga.', 'Pair support ÷ left side support.'], answer: 'sup({I1, I3}) = 4 (0.444); conf(I1 ⇒ I3) = 0.667.' } },
  { lv: 'a', t: 'A diffset step (dEclat)', q: 'Inside a class with prefix P: t(PX) = {1, 2, 3, 5, 8, 9} and t(PY) = {2, 3, 4, 8}. Use the diffset to find sup(PXY), then check it with the intersection.',
    steps: [{ l: 'Support of the parent PX:', pre: R`\text{sup}(PX) = |t(PX)| =`, ans: 6, hint: 'Count the TIDs of PX.' },
      { l: 'Size of the diffset d(PXY) = t(PX) − t(PY) = {1, 5, 9}:', pre: R`|d(PXY)| =`, ans: 3, hint: 'TIDs of PX that are NOT in PY: 1, 5, 9.' },
      { l: 'Support from the diffset:', pre: R`\text{sup}(PXY) = 6 - 3 =`, ans: 3, hint: 'Parent support minus lost TIDs.' },
      { l: 'Check: size of the intersection {2, 3, 8}:', pre: R`|t(PX) \cap t(PY)| =`, ans: 3, hint: 'TIDs in both: 2, 3, 8.' }],
    answer: 'd(PXY) = {1, 5, 9}, sup(PXY) = 6 − 3 = 3 = |{2, 3, 8}| ✓.',
    tg: { t: 'Oru diffset step (dEclat)', q: 'Prefix P irukura class-kulla: t(PX) = {1, 2, 3, 5, 8, 9}, t(PY) = {2, 3, 4, 8}. Diffset vechu sup(PXY) kandupidichu, intersection vechu check pannunga.',
      steps: ['Parent PX support:', 'Diffset d(PXY) = t(PX) − t(PY) = {1, 5, 9} size:', 'Diffset-la irundhu support:', 'Check: intersection {2, 3, 8} size:'],
      hints: ['PX-oda TIDs-a ennunga.', 'PY-la ILLAADHA PX TIDs: 1, 5, 9.', 'Parent support − poana TIDs.', 'Rendulayum irukura TIDs: 2, 3, 8.'], answer: 'd(PXY) = {1, 5, 9}, sup(PXY) = 6 − 3 = 3 = |{2, 3, 8}| ✓.' } },
  { lv: 'a', t: 'A rule from the ECLAT output', q: 'ECLAT found sup({I1, I5}) = 2, sup({I1, I2, I5}) = 2 and sup({I2}) = 7 with N = 9. Find the confidence and the lift of I1 ∧ I5 ⇒ I2.',
    steps: [{ l: 'Support of the left side {I1, I5}:', pre: R`|t(I1) \cap t(I5)| =`, ans: 2, hint: '{T100, T800}.' },
      { l: 'Support of the whole itemset {I1, I2, I5}:', pre: R`\text{sup}(I1I2I5) =`, ans: 2, hint: '{T100, T800} again.' },
      { l: 'Confidence:', pre: R`\tfrac{2}{2} =`, ans: 1, hint: 'Whole itemset ÷ left side.' },
      { l: 'Support share of the right side I2:', pre: R`\tfrac{7}{9} =`, ans: 0.7778, tol: 0.002, hint: '7 ÷ 9.' },
      { l: 'Lift:', pre: R`\tfrac{1}{0.7778} =`, ans: 1.2857, tol: 0.003, hint: 'Confidence ÷ support share of the right side.' }],
    answer: 'conf = 1 (100%), lift = 1.286: a strong rule, I2 is a little more likely with I1 and I5.',
    tg: { t: 'ECLAT output-la irundhu oru rule', q: 'ECLAT sup({I1, I5}) = 2, sup({I1, I2, I5}) = 2, sup({I2}) = 7, N = 9 kandupidichuchu. I1 ∧ I5 ⇒ I2-oda confidence-um lift-um kandupidinga.',
      steps: ['Left side {I1, I5} support:', 'Full itemset {I1, I2, I5} support:', 'Confidence:', 'Right side I2 support share:', 'Lift:'],
      hints: ['{T100, T800}.', 'Thirumba {T100, T800}.', 'Full itemset ÷ left side.', '7 ÷ 9.', 'Confidence ÷ right side support share.'], answer: 'conf = 1 (100%), lift = 1.286: strong rule; I1, I5 oda I2 konjam adhiga chance.' } },
];

/* ---------- Try it yourself ---------- */
const PY_HK_V = `vertical = {
    "I1": {"T100", "T400", "T500", "T700", "T800", "T900"},
    "I2": {"T100", "T200", "T300", "T400", "T600", "T800", "T900"},
    "I3": {"T300", "T500", "T600", "T700", "T800", "T900"},
    "I4": {"T200", "T400"},
    "I5": {"T100", "T800"},
}`;
const PROJ_HEAD = `from itertools import combinations

def to_vertical(bills):
    vertical = {}
    for tid, items in enumerate(bills, start=1):
        for item in items:
            vertical.setdefault(item, set()).add(tid)
    return vertical
`;
const PROJ_TAIL = `
n = int(input())
bills = [input().split() for _ in range(n)]
minsup = int(input())
minconf = float(input())
vertical = to_vertical(bills)
items = sorted((it, t) for it, t in vertical.items() if len(t) >= minsup)
found = eclat([], items, minsup, {})
print("Frequent itemsets:")
for s in sorted(found, key=lambda s: (len(s), s)):
    print(f"  {', '.join(s)}: {found[s]}")
rules = make_rules(found, minconf)
print("Rules:")
for lhs, rhs, conf in rules:
    print(f"  {', '.join(lhs)} -> {', '.join(rhs)} (conf {conf:.2f})")
print(f"Total: {len(found)} itemsets, {len(rules)} rules")`;
const HK_INPUT = '9\nI1 I2 I5\nI2 I4\nI2 I3\nI1 I2 I4\nI1 I3\nI2 I3\nI1 I3\nI1 I2 I3 I5\nI1 I2 I3\n2\n0.7';
const TRYIT = [
  { label: 'Basic', title: 'Build the vertical layout', task: 'Complete <code>to_vertical(transactions)</code>: it gets a dictionary <b>TID → list of items</b> and must return a dictionary <b>item → set of TIDs</b>. The checks also call it with other data.',
    starter: `def to_vertical(transactions):
    vertical = {}
    # for every transaction, add its tid to the set of each of its items

    return vertical

shop = {1: ["bread", "milk", "tea"], 2: ["bread", "milk"], 3: ["milk", "tea", "sugar"]}
v = to_vertical(shop)
for item in sorted(v):
    print(item, sorted(v[item]))`,
    sol: `def to_vertical(transactions):
    vertical = {}
    for tid, items in transactions.items():
        for item in items:
            vertical.setdefault(item, set()).add(tid)
    return vertical

shop = {1: ["bread", "milk", "tea"], 2: ["bread", "milk"], 3: ["milk", "tea", "sugar"]}
v = to_vertical(shop)
for item in sorted(v):
    print(item, sorted(v[item]))`, input: '',
    tests: [['milk is in bills 1, 2, 3', "to_vertical(shop).get('milk') == {1, 2, 3}"], ['works on other data: T1: a b, T2: b', "to_vertical({'T1': ['a', 'b'], 'T2': ['b']}) == {'a': {'T1'}, 'b': {'T1', 'T2'}}"], ['prints tea [1, 3]', /tea \[1, 3\]/]],
    hint: 'for tid, items in transactions.items(): → for item in items: → vertical.setdefault(item, set()).add(tid)',
    tg: { task: '<code>to_vertical(transactions)</code>-a complete pannunga: adhu <b>TID → items list</b> dictionary vaangi, <b>item → TIDs set</b> dictionary-a return pannanum. Checks vera data-voda-um call pannum.', plan: 'Empty dictionary → ovvoru (tid, items)-kkum loop → ovvoru item-kkum adhoda set-la tid add (set illa-na setdefault pudhusaa kattum).', hint: 'for tid, items in transactions.items(): → for item in items: → vertical.setdefault(item, set()).add(tid)' } },

  { label: 'Basic', title: 'Support from TID-sets', task: 'Write <code>support(itemset, vertical)</code>: the support count of a list of items = the size of the <b>intersection</b> of their TID-sets. The checks use pairs, a triple and a pair that never occurs together.',
    starter: `${PY_HK_V}

def support(itemset, vertical):
    # start with the TID-set of the first item, intersect with the others
    pass

print("sup{I1, I2} =", support(["I1", "I2"], vertical))`,
    sol: `${PY_HK_V}

def support(itemset, vertical):
    tids = set(vertical[itemset[0]])
    for item in itemset[1:]:
        tids = tids & vertical[item]
    return len(tids)

print("sup{I1, I2} =", support(["I1", "I2"], vertical))`, input: '',
    tests: [['support(["I1", "I2"]) is 4', "support(['I1', 'I2'], vertical) == 4"], ['support(["I1", "I2", "I5"]) is 2', "support(['I1', 'I2', 'I5'], vertical) == 2"], ['support(["I3", "I4"]) is 0 (never together)', "support(['I3', 'I4'], vertical) == 0"], ['prints sup{I1, I2} = 4', /sup\{I1, I2\} = 4/]],
    hint: 'tids = set(vertical[itemset[0]]) · for item in itemset[1:]: tids = tids & vertical[item] · return len(tids)',
    tg: { task: '<code>support(itemset, vertical)</code> ezhudhunga: items list-oda support count = avanga TID-sets-oda <b>intersection</b> size. Checks pairs, oru triple, serndhu varave varaadha oru pair use pannum.', plan: 'First item-oda TID-set copy → meedhi items-oda & → len return.', hint: 'tids = set(vertical[itemset[0]]) · for item in itemset[1:]: tids = tids & vertical[item] · return len(tids)' } },

  { label: 'Basic', title: 'TID-sets as bits', task: 'Write <code>to_bits(tids)</code>, which turns a set of TID numbers into an integer with <b>bit k</b> set for every k in the set, and <code>support_bits(a, b)</code>, which returns the number of 1 bits in <code>a &amp; b</code>.',
    starter: `def to_bits(tids):
    # switch on bit k for every k in tids
    return 0

def support_bits(a, b):
    # AND the two numbers, then count the 1 bits
    return 0

i1 = to_bits({1, 4, 5, 7, 8, 9})
i2 = to_bits({1, 2, 3, 4, 6, 8, 9})
print(i1, i2, support_bits(i1, i2))`,
    sol: `def to_bits(tids):
    b = 0
    for k in tids:
        b = b | (1 << k)
    return b

def support_bits(a, b):
    return bin(a & b).count("1")

i1 = to_bits({1, 4, 5, 7, 8, 9})
i2 = to_bits({1, 2, 3, 4, 6, 8, 9})
print(i1, i2, support_bits(i1, i2))`, input: '',
    tests: [['to_bits({1, 4, 5, 7, 8, 9}) is 946', 'to_bits({1, 4, 5, 7, 8, 9}) == 946'], ['support_bits(946, 862) is 4', 'support_bits(946, 862) == 4'], ['other numbers: {2, 3} and {3, 5} share 1 TID', 'support_bits(to_bits({2, 3}), to_bits({3, 5})) == 1'], ['prints 946 862 4', /946 862 4/]],
    hint: 'b = 0; for k in tids: b = b | (1 << k); return b · return bin(a & b).count("1")',
    tg: { task: '<code>to_bits(tids)</code> ezhudhunga: TID numbers set-a, set-la irukura ovvoru k-kkum <b>bit k</b> on aana integer-aa maatthanum; <code>support_bits(a, b)</code> <code>a &amp; b</code>-la 1 bits ennikkai-a return pannanum.', plan: 'b = 0-la start → ovvoru k-kkum 1 << k-oda OR → appuram AND panni bin(...).count("1").', hint: 'b = 0; for k in tids: b = b | (1 << k); return b · return bin(a & b).count("1")' } },

  { label: 'Challenge', title: 'Diffsets (dEclat)', task: 'Write <code>diffset(t_px, t_py)</code> = the TIDs of PX that are <b>not</b> in PY, and <code>sup_from_diffset(sup_px, d)</code> = the support of PXY. The checks use the class [I1] and other numbers.',
    starter: `def diffset(t_px, t_py):
    # TIDs lost when Y joins PX
    pass

def sup_from_diffset(sup_px, d):
    # parent support minus the lost TIDs
    pass

t12 = {"T100", "T400", "T800", "T900"}
t13 = {"T500", "T700", "T800", "T900"}
d = diffset(t12, t13)
print(d, sup_from_diffset(len(t12), d))`,
    sol: `def diffset(t_px, t_py):
    return t_px - t_py

def sup_from_diffset(sup_px, d):
    return sup_px - len(d)

t12 = {"T100", "T400", "T800", "T900"}
t13 = {"T500", "T700", "T800", "T900"}
d = diffset(t12, t13)
print(sorted(d), sup_from_diffset(len(t12), d))`, input: '',
    tests: [['d(I1I2I3) = {T100, T400}', "diffset(t12, t13) == {'T100', 'T400'}"], ['sup(I1I2I3) = 4 − 2 = 2', "sup_from_diffset(4, {'T100', 'T400'}) == 2"], ['other sets: {1,2,3,5,8,9} − {2,3,4,8} = {1, 5, 9}', 'diffset({1, 2, 3, 5, 8, 9}, {2, 3, 4, 8}) == {1, 5, 9}'], ['sup_from_diffset(12, a 5-TID diffset) = 7', 'sup_from_diffset(12, {1, 2, 3, 4, 5}) == 7']],
    hint: 'return t_px - t_py · return sup_px - len(d)',
    tg: { task: '<code>diffset(t_px, t_py)</code> = PY-la <b>illaadha</b> PX TIDs, <code>sup_from_diffset(sup_px, d)</code> = PXY-oda support — rendaiyum ezhudhunga. Checks class [I1]-um vera numbers-um use pannum.', plan: 'Set difference (-) oru line; support = parent support − len(diffset).', hint: 'return t_px - t_py · return sup_px - len(d)' } },

  { label: 'Challenge', title: 'Complete the recursive eclat', task: 'The function already records each item. Add the two missing steps: (1) build <code>suffix</code> by intersecting with every <b>later</b> item and keeping the frequent results, (2) call <code>eclat</code> again on <code>suffix</code>. The checks run it at minsup 2 and 3 and on another class.',
    starter: `${PY_HK_V}

def eclat(prefix, items, minsup, found):
    for i in range(len(items)):
        item, tids = items[i]
        new = prefix + [item]
        found[tuple(new)] = len(tids)
        # 1. suffix = (other, t) for every LATER item, t = tids & otids, kept if len(t) >= minsup
        # 2. if suffix is not empty, call eclat on it (go deeper)
    return found

items = sorted(vertical.items())
found = eclat([], items, 2, {})
for s in sorted(found, key=lambda s: (len(s), s)):
    print(", ".join(s), found[s])
print(len(found), "frequent itemsets")`,
    sol: `${PY_HK_V}

${PY_ECLAT}

items = sorted(vertical.items())
found = eclat([], items, 2, {})
for s in sorted(found, key=lambda s: (len(s), s)):
    print(", ".join(s), found[s])
print(len(found), "frequent itemsets")`, input: '',
    tests: [['13 frequent itemsets at minsup 2', 'len(found) == 13'], ['{I1, I2, I5} has support 2', "found.get(('I1', 'I2', 'I5')) == 2"], ['minsup 3: 6 itemsets', 'len(eclat([], [(i, t) for i, t in items if len(t) >= 3], 3, {})) == 6'], ['another class: a, b, c → 7 itemsets', "len(eclat([], [('a', {1, 2, 3, 4}), ('b', {1, 2, 4}), ('c', {2, 3, 4})], 2, {})) == 7"], ['prints 13 frequent itemsets', /13 frequent itemsets/]],
    hint: 'suffix = [] · for other, otids in items[i + 1:]: t = tids & otids; if len(t) >= minsup: suffix.append((other, t)) · if suffix: eclat(new, suffix, minsup, found)',
    tg: { task: 'Function already ovvoru item-ayum record pannudhu. Missing rendu steps-a add pannunga: (1) ovvoru <b>adutha</b> item-oda-um intersect panni frequent results-a vechu <code>suffix</code> kattunga, (2) <code>suffix</code> mela <code>eclat</code>-a thirumba call pannunga. Checks minsup 2, 3-la-um vera class-la-um run pannum.', plan: 'suffix = [] → items[i + 1:] mela loop → t = tids & otids → len(t) ≥ minsup-na append → loop-ku appuram suffix irundha recursive call.', hint: 'suffix = [] · for other, otids in items[i + 1:]: t = tids & otids; if len(t) >= minsup: suffix.append((other, t)) · if suffix: eclat(new, suffix, minsup, found)' } },

  { label: 'Real-world', title: 'Frequent pairs in typed bills', story: 'Murugan wants to know which <b>pairs</b> of items are bought together often, to place them on the same shelf. He types his bills.',
    table: SHOP_H,
    task: 'Read <b>n</b>, then n lines of items (bill 1, 2, …), then <b>minsup</b>. Using the vertical layout and <b>intersections only</b>, print every frequent pair as <code>item1, item2: count</code> (items in sorted order, pairs in sorted order). A second check uses other bills.',
    starter: `n = int(input())
bills = [input().split() for _ in range(n)]
minsup = int(input())
# 1. build vertical: item -> set of bill numbers (1, 2, ...)
# 2. for every pair of items (a < b): t = vertical[a] & vertical[b]
# 3. print "a, b: len(t)" when len(t) >= minsup
`, input: SHOP_INPUT.split('\n').slice(0, 8).join('\n'),
    sol: `n = int(input())
bills = [input().split() for _ in range(n)]
minsup = int(input())
vertical = {}
for tid, items in enumerate(bills, start=1):
    for item in items:
        vertical.setdefault(item, set()).add(tid)
names = sorted(vertical)
for i in range(len(names)):
    for j in range(i + 1, len(names)):
        a, b = names[i], names[j]
        t = vertical[a] & vertical[b]
        if len(t) >= minsup:
            print(f"{a}, {b}: {len(t)}")`,
    tests: [['Given input: bread, milk: 4', /bread, milk: 4/], ['Given input: milk, sugar: 3 and milk, tea: 3', /milk, sugar: 3[\s\S]*milk, tea: 3/], ['Given input: bread, sugar (2 bills) is NOT printed', /^(?![\s\S]*bread, sugar)[\s\S]*bread, tea: 3/], ['Other bills (a b c / a b / b c / a b c, minsup 2): a, b: 3 and b, c: 3', /a, b: 3[\s\S]*a, c: 2[\s\S]*b, c: 3/, '4\na b c\na b\nb c\na b c\n2']],
    hint: 'vertical.setdefault(item, set()).add(tid) for every bill · names = sorted(vertical) · two loops i < j · t = vertical[a] & vertical[b] · print(f"{a}, {b}: {len(t)}") when len(t) >= minsup',
    tg: { story: 'Murugan endha item <b>pairs</b> adikkadi serndhu vaangappadudhu nu therinjukka virumburaaru, avangala ore shelf-la vekka. Bills-a type pannuraaru.', task: '<b>n</b>, appuram n lines items (bill 1, 2, …), appuram <b>minsup</b> padinga. Vertical layout-um <b>intersections mattum</b> vechu, ovvoru frequent pair-ayum <code>item1, item2: count</code>-aa print pannunga (items sorted order, pairs sorted order). Rendaavadhu check vera bills use pannum.', plan: 'Bills padichu enumerate(start=1) vechu vertical kattunga → items-a sort → i < j rendu loops → & → len ≥ minsup-na print.', hint: 'Ovvoru bill-kkum vertical.setdefault(item, set()).add(tid) · names = sorted(vertical) · i < j rendu loops · t = vertical[a] & vertical[b] · len(t) >= minsup-na print(f"{a}, {b}: {len(t)}")' } },

  { label: 'Project', title: 'A complete ECLAT miner with rules', story: 'Put the whole topic together into one program that a shop could really use: read the bills, build the TID-sets, mine every frequent itemset with the recursive ECLAT, and turn them into rules exactly as in Topic 21.',
    task: 'Complete <code>eclat</code> (depth-first, intersections) and <code>make_rules(found, minconf)</code>, which returns a <b>sorted</b> list of <code>(lhs, rhs, conf)</code> for every rule with confidence ≥ minconf. The input is n, the n bills, minsup and minconf. The printing is already written. A second check runs the 9 Han &amp; Kamber transactions.',
    starter: `${PROJ_HEAD}
def eclat(prefix, items, minsup, found):
    # record each item, intersect with every LATER item,
    # keep the frequent ones and go deeper (call eclat again)
    return found

def make_rules(found, minconf):
    rules = []
    # for every itemset s with 2 or more items, every lhs = combinations(s, r):
    #   rhs = the other items, conf = found[s] / found[lhs]; keep if conf >= minconf
    return sorted(rules)
${PROJ_TAIL}`,
    sol: `${PROJ_HEAD}
${PY_ECLAT}

def make_rules(found, minconf):
    rules = []
    for s in found:
        for r in range(1, len(s)):
            for lhs in combinations(s, r):
                rhs = tuple(x for x in s if x not in lhs)
                conf = found[s] / found[lhs]
                if conf >= minconf:
                    rules.append((lhs, rhs, conf))
    return sorted(rules)
${PROJ_TAIL}`, input: SHOP_INPUT,
    tests: [['Given bills: 8 itemsets and 5 rules', /Total:\s*8 itemsets,\s*5 rules/], ['bread, milk: 4 is listed', /bread, milk: 4/], ['sugar -> milk (conf 1.00)', /sugar -> milk \(conf 1\.00\)/], ['make_rules works on its own', "make_rules({('a',): 2, ('b',): 4, ('a', 'b'): 2}, 0.5) == [(('a',), ('b',), 1.0), (('b',), ('a',), 0.5)]"], ['Han & Kamber data (minsup 2, minconf 0.7): 13 itemsets, 6 rules', /Total:\s*13 itemsets,\s*6 rules/, HK_INPUT]],
    hint: 'eclat: the function from the slides (items[i + 1:], tids & otids, len(t) >= minsup, recursive call). make_rules: for s in found → for r in range(1, len(s)) → for lhs in combinations(s, r) → rhs = tuple(x for x in s if x not in lhs) → conf = found[s] / found[lhs] → append when conf >= minconf.',
    tg: { story: 'Full topic-a oru program-aa serunga, oru kadai nijamaave use pannalaam: bills padichu, TID-sets katti, recursive ECLAT vechu ella frequent itemsets-um mine panni, Topic 21 maadhiriye rules-aa maatthunga.', task: '<code>eclat</code> (depth-first, intersections), <code>make_rules(found, minconf)</code> — rendaiyum complete pannunga; make_rules confidence ≥ minconf irukura ovvoru rule-kkum <code>(lhs, rhs, conf)</code>-oda <b>sorted</b> list return pannanum. Input: n, n bills, minsup, minconf. Printing already ezhudhirukku. Rendaavadhu check 9 Han &amp; Kamber transactions run pannum.', plan: '(1) eclat: slides-la paatha function (record → later items-oda & → frequent-a suffix → recursive call). (2) make_rules: ovvoru itemset s-kkum ella proper subsets lhs (combinations) → rhs = meedhi → conf = found[s] / found[lhs] → minconf-ku mela-na append → sorted return.', hint: 'eclat: slides function (items[i + 1:], tids & otids, len(t) >= minsup, recursive call). make_rules: for s in found → for r in range(1, len(s)) → for lhs in combinations(s, r) → rhs = tuple(x for x in s if x not in lhs) → conf = found[s] / found[lhs] → conf >= minconf-na append.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /tids\s*\|\s*otids|vertical\[\w+\]\s*\|\s*vertical/, en: 'You used <code>|</code>: that is the <b>union</b> (TIDs of either item), so the support grows. The support of an itemset needs the <b>intersection</b>: <code>&amp;</code>.', tg: '<code>|</code> use pannirukeenga: adhu <b>union</b> (edhaavadhu oru item irukura TIDs), so support yerudhu. Itemset support-ku <b>intersection</b> venum: <code>&amp;</code>.' },
  { code: /len\(\s*\w+\s*\)\s*>\s*minsup/, en: 'You wrote <code>&gt; minsup</code>. An itemset whose support <b>equals</b> minsup is frequent too ({I1, I5} has support 2 with minsup 2). Use <code>&gt;=</code>.', tg: '<code>&gt; minsup</code> nu ezhudhirukeenga. Support minsup-ku <b>equal</b>-aa irundhaalum frequent dhaan ({I1, I5} support 2, minsup 2). <code>&gt;=</code> use pannunga.' },
  { code: /for\s+other\s*,\s*otids\s+in\s+items\s*:/, en: 'The inner loop goes over <b>all</b> items, so an item is paired with itself and with earlier items (duplicates like {I2, I1}). Loop only over the <b>later</b> items: <code>items[i + 1:]</code>.', tg: 'Inner loop <b>ella</b> items mela pogudhu, so item thannoda-vum munnaadi items-oda-vum pair aagum ({I2, I1} maadhiri duplicates). <b>Adutha</b> items mela mattum loop: <code>items[i + 1:]</code>.' },
  { err: /unsupported operand type\(s\) for &: 'list'/, en: 'The TID-sets are <b>lists</b>; <code>&amp;</code> only works on <b>sets</b>. Build them with <code>set()</code> and <code>.add(tid)</code>, or wrap them with <code>set(...)</code>.', tg: 'TID-sets <b>lists</b>-aa irukku; <code>&amp;</code> <b>sets</b>-la mattum dhaan work aagum. <code>set()</code>, <code>.add(tid)</code> vechu kattunga, illa <code>set(...)</code>-kulla podunga.' },
  { code: /prefix\.append\s*\(/, en: '<code>prefix.append(item)</code> changes the <b>same</b> list for every branch, so the prefixes get mixed up. Make a new list: <code>new = prefix + [item]</code>.', tg: '<code>prefix.append(item)</code> ovvoru branch-kkum <b>ore</b> list-a maatthum, so prefixes kozhambidum. Pudhu list pannunga: <code>new = prefix + [item]</code>.' },
  { code: /bin\(/, err: /must be str, not int/, en: '<code>bin(x).count(1)</code> fails: bin gives a <b>string</b>, so count the character <code>"1"</code>: <code>bin(x).count("1")</code>.', tg: '<code>bin(x).count(1)</code> fail aagum: bin oru <b>string</b> kudukkum, so <code>"1"</code> character-a count pannunga: <code>bin(x).count("1")</code>.' },
  { code: /def eclat/, no: /eclat\s*\(\s*new/, en: 'Inside <code>eclat</code> you must call <code>eclat(new, suffix, minsup, found)</code> again (depth-first recursion); otherwise only the first levels are found.', tg: '<code>eclat</code>-kulla <code>eclat(new, suffix, minsup, found)</code>-a thirumba call pannanum (depth-first recursion); illaatti first levels mattum dhaan kidaikkum.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Expand ECLAT and state its main idea.', co: 'CO2', k: 'K1',
      a: '<b>ECLAT = Equivalence CLAss Transformation</b> (Zaki, 2000). It mines frequent itemsets from the <b>vertical</b> data layout: each item is stored with its TID-set, the support of an itemset is the size of the intersection of TID-sets, and the search space is split into prefix-based equivalence classes explored depth-first.',
      tg: { q: 'ECLAT expand panni adhoda main idea sollunga.', a: 'Equivalence CLAss Transformation. Vertical layout (item → TID-set), support = TID-sets intersection size, prefix classes-a depth-first-aa search — moonaiyum solli mudinga.' } },
    { q: 'Differentiate horizontal and vertical data layouts.', co: 'CO2', k: 'K2',
      a: '<b>Horizontal:</b> each record is a transaction with its items (TID → items); used by Apriori. <b>Vertical:</b> each record is an item with the set of TIDs that contain it (item → TID-set); used by ECLAT. Both store the same data; the vertical layout gives supports by intersection without rescanning.',
      tg: { q: 'Horizontal, vertical data layouts vidhyaasam sollunga.', a: 'Horizontal = TID → items (Apriori). Vertical = item → TID-set (ECLAT). Adhe data; vertical-la rescan illaama intersection-la support.' } },
    { q: 'What is a TID-set? Write t(I4) for the Han & Kamber data.', co: 'CO2', k: 'K1',
      a: `The TID-set ${T(R`t(X) = \{tid : X \subseteq T_{tid}\}`)} is the set of IDs of the transactions that contain itemset X. For the data, ${T(R`t(I4) = \{T200, T400\}`)}, so sup(I4) = 2.`,
      tg: { q: 'TID-set enna? Han & Kamber data-ku t(I4) ezhudhunga.', a: 'X irukura transactions-oda IDs set. t(I4) = {T200, T400}, support 2.' } },
    { q: 'How does ECLAT compute the support of an itemset? Find sup({I1, I2}).', co: 'CO2', k: 'K3',
      a: `${T(R`\text{sup}(XY) = |t(X) \cap t(Y)|`)}. ${T(R`t(I1) \cap t(I2) = \{T100, T400, T800, T900\}`)}, so sup({I1, I2}) = 4.`,
      tg: { q: 'ECLAT oru itemset support-a epdi kandupidikkum? sup({I1, I2}) kandupidinga.', a: 'TID-sets intersection size. Common TIDs T100, T400, T800, T900 → 4.' } },
    { q: 'Prove that t(X ∪ Y) = t(X) ∩ t(Y).', co: 'CO2', k: 'K2',
      a: `A transaction T contains X ∪ Y ⇔ every item of X and every item of Y is in T ⇔ T contains X and T contains Y. Collecting the TIDs: ${T(R`t(X\cup Y) = \{tid: X \subseteq T_{tid}\} \cap \{tid : Y \subseteq T_{tid}\} = t(X) \cap t(Y)`)}.`,
      tg: { q: 't(X ∪ Y) = t(X) ∩ t(Y) prove pannunga.', a: 'X ∪ Y irukka ⇔ X-um irukku, Y-um irukku. "And" = ∩. Rendu line proof podhum.' } },
    { q: 'What is an equivalence class in ECLAT?', co: 'CO2', k: 'K1',
      a: `The set of itemsets that share the same prefix P of length k − 1 (items kept in a fixed order): ${T(R`[P] = \{PX_1, PX_2, \ldots\}`)}. Example: [I1] = {I1I2, I1I3, I1I4, I1I5}. Classes do not overlap, so each can be mined independently.`,
      tg: { q: 'ECLAT-la equivalence class enna?', a: 'Ore prefix P irukura itemsets group. [I1] = {I1I2, I1I3, I1I4, I1I5} udhaaranam. Overlap illa, thaniyaa mine pannalaam.' } },
    { q: 'Why does ECLAT use depth-first search instead of breadth-first?', co: 'CO2', k: 'K2',
      a: 'Depth-first search keeps only the classes on the current path in memory (their TID-sets are reused for the next intersections), while breadth-first search must keep all candidates and their TID-sets of a whole level. The TID-sets shrink as the search goes deeper, so intersections stay cheap.',
      tg: { q: 'ECLAT yen breadth-first illaama depth-first use pannudhu?', a: 'DFS current path classes mattum memory-la vechukkum, TID-sets reuse aagum; BFS full level-oda candidates-um vechukkanum. Aazham aaga aaga TID-sets chinnadhu.' } },
    { q: 'How many database scans does ECLAT need? Compare with Apriori.', co: 'CO2', k: 'K2',
      a: 'ECLAT needs <b>one</b> scan (to build the vertical layout); all later supports come from intersections. Apriori needs one scan per level (3 scans for the Han & Kamber data, k + 1 in general for longest frequent itemset of size k).',
      tg: { q: 'ECLAT-ku evlo database scans venum? Apriori-oda compare pannunga.', a: 'ECLAT 1 scan. Apriori ovvoru level-kkum onnu (inga 3). Numbers-oda ezhudhunga.' } },
    { q: 'State the anti-monotone property and how ECLAT uses it.', co: 'CO2', k: 'K2',
      a: `If X ⊆ Y then sup(Y) ≤ sup(X). In ECLAT, ${T(R`t(PXY) \subseteq t(PX)`)}, so when ${T(R`|t(PXY)| < \text{minsup}`)} the item Y is not added to the class [PX] and no superset of PXY is ever generated (the branch is pruned).`,
      tg: { q: 'Anti-monotone property sollunga; ECLAT adha epdi use pannudhu?', a: 'Superset support ≤ subset support. Intersection minsup-ku keezha-na Y class-la serkka maattom → full branch prune.' } },
    { q: 'What is a diffset? Give the formulas used by dEclat.', co: 'CO2', k: 'K1',
      a: `The diffset of PXY is the set of TIDs lost when Y is added to PX: ${T(R`d(PXY) = t(PX) - t(PY)`)}, and ${T(R`\text{sup}(PXY) = \text{sup}(PX) - |d(PXY)|`)}. At deeper levels ${T(R`d(PXY) = d(PY) - d(PX)`)}.`,
      tg: { q: 'Diffset enna? dEclat formulas kudunga.', a: 'Y serumbodhu PX-la poana TIDs. d(PXY) = t(PX) − t(PY), sup = sup(PX) − |d|, aazhamaa d(PY) − d(PX).' } },
    { q: 'Given sup(PX) = 10 and |d(PXY)| = 4, find sup(PXY).', co: 'CO2', k: 'K3',
      a: `${T(R`\text{sup}(PXY) = \text{sup}(PX) - |d(PXY)| = 10 - 4 = 6`)}.`,
      tg: { q: 'sup(PX) = 10, |d(PXY)| = 4 kuduthaa sup(PXY) kandupidinga.', a: '10 − 4 = 6. Formula ezhudhi substitute.' } },
    { q: 'List two advantages and one disadvantage of ECLAT.', co: 'CO2', k: 'K2',
      a: 'Advantages: (1) only one database scan; (2) support counting by fast intersections of TID-sets that shrink with depth (no subset tests on every transaction). Disadvantage: long TID-sets on large, dense data need a lot of memory and make the first intersections slow.',
      tg: { q: 'ECLAT-oda rendu advantages, oru disadvantage sollunga.', a: '+ oru scan, + fast intersections. − dense data-la neelamaana TID-sets → memory, slow.' } },
    { q: 'Find the support count of {A, B} if t(A) = {1, 3, 5, 7, 9} and t(B) = {3, 4, 5, 9}.', co: 'CO2', k: 'K3',
      a: `${T(R`t(A) \cap t(B) = \{3, 5, 9\}`)}, so sup({A, B}) = 3.`,
      tg: { q: 't(A) = {1, 3, 5, 7, 9}, t(B) = {3, 4, 5, 9}-na {A, B} support count enna?', a: 'Common {3, 5, 9} → 3.' } },
    { q: 'What is the cost of intersecting two sorted TID-lists of lengths m and n?', co: 'CO2', k: 'K2',
      a: 'With a merge (two pointers that always advance the smaller TID), at most m + n comparisons: O(m + n). Example: t(I1) ∩ t(I2) with 6 and 7 TIDs takes 9 comparisons ≤ 13.',
      tg: { q: 'm, n length irukura rendu sorted TID-lists intersect panna cost enna?', a: 'Merge (rendu pointers) → max m + n comparisons, O(m + n). Udhaaranam 9 ≤ 13.' } },
    { q: 'How are association rules generated after ECLAT finds the frequent itemsets?', co: 'CO2', k: 'K2',
      a: `Exactly as in Apriori: for every frequent itemset l and every non-empty proper subset s, output ${T(R`s \Rightarrow l - s`)} if ${T(R`\text{conf} = \text{sup}(l)/\text{sup}(s) \ge \text{min\_conf}`)}. All supports are already known from the TID-sets, so no new scan is needed.`,
      tg: { q: 'ECLAT frequent itemsets kandupidicha appuram rules epdi uruvaagudhu?', a: 'Apriori maadhiriye: ovvoru subset s-kkum s ⇒ l − s, conf = sup(l)/sup(s) ≥ min_conf. Pudhu scan illa.' } },
    { q: 'Why are items kept in a fixed (sorted) order in ECLAT?', co: 'CO2', k: 'K2',
      a: 'So that each itemset is generated exactly once: an item is only combined with items that come after it in the order (PX with PY for Y after X). Without an order {I1, I2} and {I2, I1} would both be produced.',
      tg: { q: 'ECLAT-la items-a yen fixed (sorted) order-la vechukkurom?', a: 'Ovvoru itemset-um oru thadava mattum uruvaaga: item adhukku appuram vara items-oda mattum. Illaatti {I1, I2}, {I2, I1} rendum varum.' } },
    { q: 'What is a bitset representation of a TID-set? Give an example.', co: 'CO2', k: 'K2',
      a: 'A TID-set is stored as an integer whose bit k is 1 when transaction k contains the itemset. Intersection = bitwise AND, support = number of 1 bits. Example: I1 = 0b1110110010 = 946, I2 = 862, 946 AND 862 = 786 = 0b1100010010 → 4 ones → sup 4.',
      tg: { q: 'TID-set-oda bitset representation enna? Udhaaranam kudunga.', a: 'Bit k = 1 if transaction k-la itemset irukku. AND = intersection, 1s count = support. 946 & 862 = 786 → 4.' } },
    { q: 'Compare ECLAT and FP-growth (any two points).', co: 'CO2', k: 'K2',
      a: '(1) Layout: ECLAT uses vertical TID-sets; FP-growth uses a compressed FP-tree. (2) Scans: ECLAT 1, FP-growth 2. (3) Counting: ECLAT intersects TID-sets; FP-growth reads counts from conditional pattern bases. Both are depth-first and give the same itemsets.',
      tg: { q: 'ECLAT, FP-growth compare pannunga (rendu points).', a: 'Layout (TID-sets vs FP-tree), scans (1 vs 2), counting (intersection vs tree counts). Rendum DFS, adhe itemsets.' } },
    { q: 'When are diffsets better than TID-sets?', co: 'CO2', k: 'K2',
      a: `On dense data, where most transactions that contain PX also contain Y. If ${T(R`c = \text{sup}(PXY)/\text{sup}(PX) > 0.5`)}, the diffset ${T(R`(1-c)\,\text{sup}(PX)`)} is shorter than the TID-set ${T(R`c\,\text{sup}(PX)`)}.`,
      tg: { q: 'Diffsets eppo TID-sets-a vida better?', a: 'Dense data: PX irukura perumbaalum transactions-la Y-um irukku (c > 0.5) → diffset chinnadhu.' } },
    { q: 'Convert T1 = {a, b}, T2 = {b, c}, T3 = {a, b, c} to the vertical layout.', co: 'CO2', k: 'K3',
      a: 't(a) = {T1, T3} (sup 2), t(b) = {T1, T2, T3} (sup 3), t(c) = {T2, T3} (sup 2).',
      tg: { q: 'T1 = {a, b}, T2 = {b, c}, T3 = {a, b, c}-a vertical layout-aa maatthunga.', a: 'Ovvoru item-kkum adhu vara TIDs: a {T1, T3}, b {T1, T2, T3}, c {T2, T3}.' } },
  ],
  partB: [
    { q: 'Explain the ECLAT algorithm and apply it to the following database with minimum support count 2: T100 {I1, I2, I5}, T200 {I2, I4}, T300 {I2, I3}, T400 {I1, I2, I4}, T500 {I1, I3}, T600 {I2, I3}, T700 {I1, I3}, T800 {I1, I2, I3, I5}, T900 {I1, I2, I3}. Show every TID-set, every intersection and every pruned branch, and verify the result with Apriori.', marks: 15, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">2 marks</span> Vertical layout; ${T(R`\text{sup}(X) = |t(X)|`)}; ${T(R`t(PXY) = t(PX)\cap t(PY)`)}; prefix classes searched depth-first; prune when the intersection has fewer than minsup TIDs.</li>
        <li><b>Vertical layout</b> <span class="mk">3 marks</span> t(I1) = {T100, T400, T500, T700, T800, T900} (6), t(I2) = {T100, T200, T300, T400, T600, T800, T900} (7), t(I3) = {T300, T500, T600, T700, T800, T900} (6), t(I4) = {T200, T400} (2), t(I5) = {T100, T800} (2). All frequent.</li>
        <li><b>Class [I1]</b> <span class="mk">3 marks</span> I1I2 = {T100, T400, T800, T900}: 4 ✓; I1I3 = {T500, T700, T800, T900}: 4 ✓; I1I4 = {T400}: 1 ✗; I1I5 = {T100, T800}: 2 ✓. [I1I2]: I1I2I3 = {T800, T900}: 2 ✓, I1I2I5 = {T100, T800}: 2 ✓; [I1I2I3]: I1I2I3I5 = {T800}: 1 ✗. [I1I3]: I1I3I5 = {T800}: 1 ✗.</li>
        <li><b>Classes [I2], [I3], [I4]</b> <span class="mk">3 marks</span> I2I3: 4 ✓, I2I4: 2 ✓, I2I5: 2 ✓; [I2I3]: I2I3I4 = ∅ ✗, I2I3I5 = {T800} ✗; [I2I4]: I2I4I5 = ∅ ✗. [I3]: I3I4 = ∅ ✗, I3I5 = {T800} ✗. [I4]: I4I5 = ∅ ✗. Total 17 intersections, 9 pruned.</li>
        <li><b>Result</b> <span class="mk">2 marks</span> L1 = {I1:6, I2:7, I3:6, I4:2, I5:2}; L2 = {I1I2:4, I1I3:4, I1I5:2, I2I3:4, I2I4:2, I2I5:2}; L3 = {I1I2I3:2, I1I2I5:2}: 13 itemsets.</li>
        <li><b>Verification</b> <span class="mk">2 marks</span> Apriori gives the same L1, L2, L3 (C2 = 10 pairs, C3 = {I1I2I3, I1I2I5}) but needs 3 database scans; ECLAT used 1 scan and 17 intersections.</li></ol>`,
      tg: { q: 'ECLAT explain panni, indha 9 transactions (minsup 2)-ku apply pannunga; ovvoru TID-set, intersection, prune-um kaattunga, Apriori-oda verify pannunga.', a: 'Plan: idea (2) → vertical table + supports (3) → class [I1] full, ovvoru intersection result + size + ✓/✗ (3) → [I2], [I3], [I4] (3) → L1, L2, L3 13 itemsets (2) → Apriori adhe, 3 scans vs 1 scan (2). Prefix tree diagram varaindhaa innum nalladhu.' } },
    { q: 'Explain the horizontal and vertical data formats with an example and show how one is converted to the other. Prove that the support of X ∪ Y equals the size of t(X) ∩ t(Y), and prove the pruning property used by ECLAT.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Formats</b> <span class="mk">3 marks</span> Horizontal: TID → items (e.g. T100 → I1, I2, I5). Vertical: item → TID-set (e.g. I5 → {T100, T800}).</li>
        <li><b>Conversion</b> <span class="mk">3 marks</span> One scan: for each transaction, for each of its items, add the TID to that item's set. For the 9-transaction data the vertical table has 23 TIDs = the 23 item occurrences.</li>
        <li><b>Intersection property</b> <span class="mk">4 marks</span> ${tex(R`X\cup Y \subseteq T \iff X \subseteq T \wedge Y \subseteq T \;\Rightarrow\; t(X\cup Y) = t(X)\cap t(Y),\ \ \text{sup}(X\cup Y) = |t(X)\cap t(Y)|`)}</li>
        <li><b>Pruning</b> <span class="mk">3 marks</span> ${tex(R`t(PXY) = t(PX)\cap t(PY) \subseteq t(PX) \Rightarrow \text{sup}(PXY) \le \text{sup}(PX)`)} So if PXY is infrequent every superset is infrequent and the branch is cut. Example: sup(I1I4) = 1 &lt; 2, so {I1, I2, I4} is never built.</li></ol>`,
      tg: { q: 'Horizontal, vertical formats example-oda explain panni, conversion kaattunga. sup(X ∪ Y) = |t(X) ∩ t(Y)| prove panni, pruning property-um prove pannunga.', a: 'Plan: rendu formats (3) → oru scan conversion algorithm + 23 TIDs check (3) → "and" = ∩ proof (4) → subset → support korayum → prune, I1I4 example (3).' } },
    { q: 'Write the ECLAT algorithm (pseudocode). Explain prefix-based equivalence classes and depth-first search with the prefix tree for the items {A, B, C, D}.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Pseudocode</b> <span class="mk">5 marks</span> (1) scan D once, build t(i); (2) F1 = frequent items in order; ECLAT(∅, F1). ECLAT(P, class): for each (X, t(PX)): output PX, sup |t(PX)|; [PX] = ∅; for each (Y, t(PY)) after X: t(PXY) = t(PX) ∩ t(PY); if |t(PXY)| ≥ minsup add (Y, t(PXY)) to [PX]; if [PX] ≠ ∅: ECLAT(PX, [PX]).</li>
        <li><b>Equivalence classes</b> <span class="mk">3 marks</span> [P] = itemsets with prefix P. "Same (k−1)-prefix" is reflexive, symmetric and transitive, so it partitions the itemsets into disjoint classes that can be mined independently (even in parallel, or one at a time in memory).</li>
        <li><b>Prefix tree for {A, B, C, D}</b> <span class="mk">3 marks</span> Root ∅ → A, B, C, D; A → AB, AC, AD; AB → ABC, ABD; ABC → ABCD; AC → ACD; B → BC, BD; BC → BCD; C → CD. 15 non-empty nodes = 2⁴ − 1.</li>
        <li><b>Depth-first order</b> <span class="mk">2 marks</span> A, AB, ABC, ABCD, ABD, AC, ACD, AD, B, BC, BCD, BD, C, CD, D (pruned nodes are skipped with all their children). Apriori would visit by levels: A, B, C, D, AB, AC, ….</li></ol>`,
      tg: { q: 'ECLAT pseudocode ezhudhi, prefix equivalence classes, depth-first search-a {A, B, C, D} prefix tree-oda explain pannunga.', a: 'Plan: pseudocode 9 lines (5) → class definition + equivalence relation → disjoint (3) → tree varaiyunga, 15 nodes (3) → DFS order vs BFS order (2).' } },
    { q: 'What are diffsets? Derive the formulas d(PXY) = t(PX) − t(PY), d(PXY) = d(PY) − d(PX) and sup(PXY) = sup(PX) − |d(PXY)|. Illustrate with the class [I1] of the Han & Kamber data and explain when dEclat is preferred.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">2 marks</span> ${T(R`d(PXY) = t(PX) - t(PXY)`)}: the TIDs lost when Y is added to PX.</li>
        <li><b>First formula</b> <span class="mk">2 marks</span> Since ${T(R`t(PXY) = t(PX) \cap t(PY)`)}, removing it from t(PX) leaves the TIDs not in t(PY): ${T(R`d(PXY) = t(PX) - t(PY)`)}.</li>
        <li><b>Support</b> <span class="mk">2 marks</span> t(PXY) and d(PXY) partition t(PX): ${T(R`\text{sup}(PXY) = \text{sup}(PX) - |d(PXY)|`)}.</li>
        <li><b>Diffsets only</b> <span class="mk">2 marks</span> ${tex(R`d(PY) - d(PX) = (t(P) - t(PY)) - (t(P) - t(PX)) = t(PX) - t(PY) = d(PXY)\quad (t(PX) \subseteq t(P))`)}</li>
        <li><b>Example</b> <span class="mk">3 marks</span> d(I1I2) = t(I1) − t(I2) = {T500, T700} → sup 6 − 2 = 4; d(I1I3) = {T100, T400} → 4; d(I1I2I3) = d(I1I3) − d(I1I2) = {T100, T400} → sup = 4 − 2 = 2 = |{T800, T900}| ✓.</li>
        <li><b>When</b> <span class="mk">2 marks</span> On dense data, where c = sup(PXY)/sup(PX) &gt; 0.5, diffsets are shorter than TID-sets, saving memory and intersection time (dEclat, Zaki and Gouda 2003).</li></ol>`,
      tg: { q: 'Diffsets enna? Moonu formulas derive panni, [I1] class vechu illustrate panni, dEclat eppo use pannuvaanga nu sollunga.', a: 'Plan: definition (2) → t(PXY) = t(PX) ∩ t(PY) vechu first formula (2) → partition → support formula (2) → d(PY) − d(PX) expand (2) → [I1] numbers: {T500, T700}, {T100, T400}, sup 2 check (3) → dense data, c > 0.5 (2).' } },
    { q: 'Compare Apriori, ECLAT and FP-growth in detail (data format, search strategy, candidate generation, number of scans, support counting, memory, suitability) with reference to the Han & Kamber example.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Data format</b> <span class="mk">2 marks</span> Apriori horizontal; ECLAT vertical TID-sets; FP-growth compressed FP-tree.</li>
        <li><b>Search</b> <span class="mk">2 marks</span> Apriori breadth-first (level-wise); ECLAT depth-first over prefix classes; FP-growth depth-first divide-and-conquer on conditional FP-trees.</li>
        <li><b>Candidates</b> <span class="mk">2 marks</span> Apriori joins L(k−1) and prunes by subsets (C2 = 10, C3 = 2 here); ECLAT forms pairs inside a class (17 intersections here); FP-growth generates no candidates.</li>
        <li><b>Scans and counting</b> <span class="mk">3 marks</span> Apriori one scan per level (3 here), subset test per transaction; ECLAT 1 scan, support = |intersection|; FP-growth 2 scans, counts read from tree paths.</li>
        <li><b>Memory</b> <span class="mk">2 marks</span> Apriori: candidate sets (huge at level 2 on big data); ECLAT: TID-sets (23 TIDs here, long on dense data; diffsets help); FP-tree: compact when transactions share prefixes.</li>
        <li><b>Suitability</b> <span class="mk">2 marks</span> Apriori: small sparse data, easy to explain; ECLAT: medium data whose TID-sets fit in memory, very fast; FP-growth: large dense data. All three give the same 13 frequent itemsets for the example.</li></ol>`,
      tg: { q: 'Apriori, ECLAT, FP-growth-a ella aspects-layum detail-aa compare pannunga (Han & Kamber example vechu).', a: 'Plan: oru periya table (7 rows × 3 columns) varaindhu, ovvoru row-kkum example numbers podunga: scans 3 / 1 / 2, C2 = 10 vs 17 intersections, 23 TIDs. Kadaisiya "adhe 13 itemsets" nu mudinga.' } },
    { q: 'A kirana shop has 6 bills: 1 {bread, milk, tea}, 2 {bread, milk}, 3 {milk, tea, sugar}, 4 {bread, milk, sugar}, 5 {bread, tea}, 6 {bread, milk, tea, sugar}. Using ECLAT with minimum support count 3, find all frequent itemsets. Generate the association rules with minimum confidence 70% and compute their lift.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Vertical layout</b> <span class="mk">2 marks</span> bread {1, 2, 4, 5, 6} (5), milk {1, 2, 3, 4, 6} (5), sugar {3, 4, 6} (3), tea {1, 3, 5, 6} (4).</li>
        <li><b>Class [bread]</b> <span class="mk">3 marks</span> bread∩milk = {1, 2, 4, 6}: 4 ✓; bread∩sugar = {4, 6}: 2 ✗; bread∩tea = {1, 5, 6}: 3 ✓; [bread milk]: ∩ tea = {1, 6}: 2 ✗.</li>
        <li><b>Classes [milk], [sugar]</b> <span class="mk">3 marks</span> milk∩sugar = {3, 4, 6}: 3 ✓; milk∩tea = {1, 3, 6}: 3 ✓; [milk sugar]: ∩ tea = {3, 6}: 2 ✗; sugar∩tea = {3, 6}: 2 ✗.</li>
        <li><b>Frequent itemsets</b> <span class="mk">1 mark</span> bread 5, milk 5, sugar 3, tea 4, {bread, milk} 4, {bread, tea} 3, {milk, sugar} 3, {milk, tea} 3 (8 itemsets, 8 intersections, 4 pruned).</li>
        <li><b>Rules ≥ 70%</b> <span class="mk">3 marks</span> bread ⇒ milk 4/5 = 0.80, milk ⇒ bread 0.80, tea ⇒ bread 3/4 = 0.75, sugar ⇒ milk 3/3 = 1.00, tea ⇒ milk 0.75. Rejected: bread ⇒ tea 0.60, milk ⇒ sugar 0.60, milk ⇒ tea 0.60.</li>
        <li><b>Lift</b> <span class="mk">1 mark</span> bread ⇒ milk 0.80 / (5/6) = 0.96; sugar ⇒ milk 1 / (5/6) = 1.20; tea ⇒ bread = tea ⇒ milk = 0.75 / (5/6) = 0.90. Only sugar ⇒ milk has lift &gt; 1 (a real positive association).</li></ol>`,
      tg: { q: '6 kadai bills-ku ECLAT (minsup 3) vechu frequent itemsets kandupidichu, 70% confidence rules-um lift-um kandupidinga.', a: 'Plan: vertical table (2) → [bread] class intersections + prune (3) → [milk], [sugar] (3) → 8 itemsets (1) → rules + conf, rejected-um ezhudhunga (3) → lift, sugar ⇒ milk mattum > 1 (1).' } },
    { q: 'Write a Python program that implements ECLAT: build the vertical layout with a dictionary of sets and mine the frequent itemsets with a recursive function. Explain each part and trace it on the shop data with minsup 3.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Program</b> <span class="mk">5 marks</span><pre class="cb">${escH(PY_VERT)}

${escH(PY_ECLAT)}

vertical = to_vertical(bills)
items = sorted((i, t) for i, t in vertical.items() if len(t) &gt;= 3)
found = eclat([], items, 3, {})</pre></li>
        <li><b>Explanation</b> <span class="mk">3 marks</span> to_vertical: one scan, setdefault creates a set per item. eclat: <code>items</code> is a class; <code>new = prefix + [item]</code> is PX; <code>tids &amp; otids</code> is t(PXY); only later items (items[i + 1:]); frequent ones form <code>suffix</code> = [PX]; the recursive call is the depth-first step.</li>
        <li><b>Trace</b> <span class="mk">4 marks</span> items = bread {1,2,4,5,6}, milk {1,2,3,4,6}, sugar {3,4,6}, tea {1,3,5,6}. bread: ∩milk 4 ✓, ∩sugar 2 ✗, ∩tea 3 ✓ → call [bread]: milk∩tea {1, 6} 2 ✗. milk: ∩sugar 3 ✓, ∩tea 3 ✓ → call [milk]: {3, 6} 2 ✗. sugar: ∩tea 2 ✗. tea: nothing.</li>
        <li><b>Output</b> <span class="mk">1 mark</span> 8 itemsets: bread 5, milk 5, sugar 3, tea 4, bread+milk 4, bread+tea 3, milk+sugar 3, milk+tea 3.</li></ol>`,
      tg: { q: 'Dictionary of sets vertical layout, recursive function vechu ECLAT Python program ezhudhi, explain panni, shop data (minsup 3)-la trace pannunga.', a: 'Plan: to_vertical + eclat code (5) → ovvoru line-um maths-la enna (3) → trace: ovvoru item, ovvoru intersection, recursive calls (4) → 8 itemsets output (1).' } },
    { q: 'Apply ECLAT with minimum support count 3 to: T1 {A, B, C}, T2 {A, C, D}, T3 {A, B, C, E}, T4 {B, C, E}, T5 {A, B, C, D}, T6 {B, E}. Draw the prefix tree showing pruned nodes, and list the frequent itemsets.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Vertical layout</b> <span class="mk">3 marks</span> t(A) = {T1, T2, T3, T5} (4), t(B) = {T1, T3, T4, T5, T6} (5), t(C) = {T1, T2, T3, T4, T5} (5), t(D) = {T2, T5} (2 ✗, dropped), t(E) = {T3, T4, T6} (3).</li>
        <li><b>Class [A]</b> <span class="mk">3 marks</span> AB = {T1, T3, T5}: 3 ✓; AC = {T1, T2, T3, T5}: 4 ✓; AE = {T3}: 1 ✗. [AB]: ABC = {T1, T3, T5}: 3 ✓.</li>
        <li><b>Classes [B], [C]</b> <span class="mk">3 marks</span> BC = {T1, T3, T4, T5}: 4 ✓; BE = {T3, T4, T6}: 3 ✓; [BC]: BCE = {T3, T4}: 2 ✗. CE = {T3, T4}: 2 ✗.</li>
        <li><b>Prefix tree</b> <span class="mk">2 marks</span> ∅ → A(4) → AB(3) → ABC(3); A → AC(4); A → AE ✗; ∅ → B(5) → BC(4) → BCE ✗; B → BE(3); ∅ → C(5) → CE ✗; ∅ → E(3). (D is removed at level 1.)</li>
        <li><b>Result</b> <span class="mk">2 marks</span> A 4, B 5, C 5, E 3, AB 3, AC 4, BC 4, BE 3, ABC 3: <b>9 frequent itemsets</b>, 8 intersections, 3 pruned.</li></ol>`,
      tg: { q: 'Indha 6 transactions-ku minsup 3-oda ECLAT apply panni, pruned nodes-oda prefix tree varaindhu, frequent itemsets list pannunga.', a: 'Plan: vertical table, D drop (3) → [A] class: AB, AC, AE ✗, ABC (3) → [B], [C]: BC, BE, BCE ✗, CE ✗ (3) → tree varaiyunga (2) → 9 itemsets (2).' } },
    { q: 'Explain why ECLAT is usually faster than Apriori and discuss its main weakness. A database has 1 000 000 transactions with on average 10 items. Estimate the size of the vertical layout and of one bitset, and explain how bitsets and diffsets reduce the problem.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Why faster</b> <span class="mk">4 marks</span> One scan instead of one per level; support by intersecting two TID-sets in O(m + n) instead of testing every candidate against every transaction; TID-sets shrink with depth; depth-first search reuses the parent's TID-sets.</li>
        <li><b>Weakness</b> <span class="mk">3 marks</span> TID-sets of frequent items are very long on large or dense data: memory may not suffice and the first intersections are slow.</li>
        <li><b>Estimate</b> <span class="mk">3 marks</span> TIDs stored = item occurrences = 1 000 000 × 10 = 10 000 000; at 4 bytes per TID about 40 MB. A bitset for one item needs 1 000 000 bits = 125 000 bytes ≈ 122 KB, whatever its support.</li>
        <li><b>Remedies</b> <span class="mk">3 marks</span> Bitsets: fixed size N bits per item, intersection = AND of machine words (64 TIDs per step), support = popcount. Diffsets (dEclat): store only the lost TIDs, which are short when c = sup(PXY)/sup(PX) is large (dense data).</li></ol>`,
      tg: { q: 'ECLAT yen Apriori-a vida fast, adhoda weakness enna? 10 lakh transactions × 10 items-ku vertical layout, oru bitset size estimate panni, bitsets, diffsets epdi help pannum nu sollunga.', a: 'Plan: fast reasons 4 points (4) → long TID-sets weakness (3) → 10⁷ TIDs ≈ 40 MB, bitset 10⁶ bits ≈ 122 KB (3) → bitsets AND/popcount, diffsets dense data (3).' } },
    { q: 'For the shop data (bills 1–6 as in Q6), find the support of {milk, sugar, tea} in three ways: (a) TID-set intersections, (b) bitsets with AND and popcount, (c) diffsets in the class [milk]. Show that all three agree.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>(a) TID-sets</b> <span class="mk">4 marks</span> t(milk) = {1, 2, 3, 4, 6}, t(sugar) = {3, 4, 6}, t(tea) = {1, 3, 5, 6}. t(milk sugar) = {3, 4, 6}, t(milk tea) = {1, 3, 6}; t(milk sugar tea) = {3, 4, 6} ∩ {1, 3, 6} = {3, 6} → <b>2</b>.</li>
        <li><b>(b) Bitsets</b> (bill k → bit k) <span class="mk">4 marks</span> milk = 2 + 4 + 8 + 16 + 64 = 94, sugar = 8 + 16 + 64 = 88, tea = 2 + 8 + 32 + 64 = 106. 94 AND 88 AND 106 = 72 = 0b1001000 → two 1 bits → <b>2</b>.</li>
        <li><b>(c) Diffsets</b> <span class="mk">4 marks</span> d(milk sugar) = t(milk) − t(sugar) = {1, 2} → sup 5 − 2 = 3; d(milk tea) = t(milk) − t(tea) = {2, 4} → sup 3; d(milk sugar tea) = d(milk tea) − d(milk sugar) = {2, 4} − {1, 2} = {4} → sup = 3 − 1 = <b>2</b>.</li>
        <li><b>Conclusion</b> <span class="mk">1 mark</span> All three give 2: the representations differ only in memory and speed.</li></ol>`,
      tg: { q: 'Shop data-la {milk, sugar, tea} support-a moonu vazhila kandupidinga: TID-sets, bitsets, diffsets; moonum equal nu kaattunga.', a: 'Plan: (a) rendu intersections → {3, 6} (4) → (b) 94, 88, 106 AND = 72 → 2 (4) → (c) {1, 2}, {2, 4}, {4} → 3 − 1 = 2 (4) → mudivu (1).' } },
  ],
};

/* ---------- Animations ---------- */
const ANIMS = {
  /* NEW WORD: vertical layout. Each transaction drops its TID into the list of every item it contains */
  layout(el){
    const lines = ['<b>for</b> each transaction (TID, items):', '&nbsp;&nbsp;<b>for</b> each item i in items:', '&nbsp;&nbsp;&nbsp;&nbsp;add TID to t(i)', T(R`\text{sup}(i) = |t(i)|`)];
    const order = Object.keys(HKV).sort(cmp);
    const pic = k => {
      const v = vert(HK.slice(0, k)), cur = k > 0 && k <= HK.length ? HK[k - 1] : null;
      const h = `<table class="t mini"><tr><th>TID</th><th>items</th></tr>${HK.map(([t, its], r) => `<tr style="${r === k - 1 ? 'background:#fef3c7;font-weight:700' : r < k ? 'color:#98a2b3' : ''}"><td>${t}</td><td>${its.join(', ')}</td></tr>`).join('')}</table>`;
      const vt = `<table class="t mini"><tr><th>item</th><th>TID-set t(item)</th><th>sup</th></tr>${order.map(i => { const lst = v[i] || [], hot = cur && cur[1].includes(i); return `<tr style="${hot ? 'background:#dcfce7' : ''}"><td><b>${i}</b></td><td>${lst.map(t => cur && t === cur[0] ? `<b style="color:#0f766e">${t}</b>` : t).join(', ') || '—'}</td><td>${lst.length}</td></tr>`; }).join('')}</table>`;
      return `<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start"><div><div class="lhead">${L2s('Horizontal (read once)', 'Horizontal (oru thadava padikkurom)')}</div>${h}</div><div style="font-size:1.6em;align-self:center">→</div><div><div class="lhead">${L2s('Vertical (being built)', 'Vertical (uruvaagudhu)')}</div>${vt}</div></div>`;
    };
    const frames = [{ pic: pic(0), upto: 1, on: 0, vars: [lv('N', L2s('number of transactions', 'transactions ennikkai'), '9', L2s('rows of the table', 'table rows'))],
      cap: ['The data is stored <b>horizontally</b>: one row per transaction. We read it <b>once</b>, top to bottom, and build one list per item.', 'Data <b>horizontal</b>-aa irukku: transaction-ku oru row. Adha mela irundhu keezha <b>oru thadava</b> padichu, item-ku oru list kattrom.'] }];
    HK.forEach(([t, its], r) => {
      const v = vert(HK.slice(0, r + 1));
      frames.push({ pic: pic(r + 1), upto: 3, on: [0, 1, 2], vars: [lv('TID', L2s('the transaction read now', 'ippo padikkura transaction'), t, L2s(`row ${r + 1} of 9`, `9-la row ${r + 1}`), true), lv('items', L2s('its items', 'adhoda items'), its.join(', '), L2s('from the horizontal row', 'horizontal row-la irundhu'))].concat(its.map(i => lv(`t(${i})`, L2s(`TID-set of ${i} so far`, `ippo varaikkum ${i}-oda TID-set`), tl(v[i]), L2s(`${t} added`, `${t} add aachu`), true))),
        cap: [`<b>${t}</b> contains ${its.join(', ')}. Its TID goes into the list of each of these ${its.length} items${r === 7 ? ' (T800 is the longest row: 4 items)' : ''}.`, `<b>${t}</b>-la ${its.join(', ')} irukku. Adhoda TID indha ${its.length} items-oda ovvoru list-layum poagudhu${r === 7 ? ' (T800 dhaan neelamaana row: 4 items)' : ''}.`] });
    });
    frames.push({ pic: pic(HK.length + 1), upto: 4, on: 3, vars: order.map(i => lv(`sup(${i})`, L2s('support count = length of the list', 'support count = list length'), String(HKV[i].length), `|${tl(HKV[i])}|`, true)),
      cap: ['Done after <b>one scan</b>. Each list is a TID-set and its length is the support count: 6, 7, 6, 2, 2. From now on ECLAT never reads the horizontal table again.', '<b>Oru scan</b>-la mudinjudhu. Ovvoru list-um oru TID-set, adhoda length dhaan support count: 6, 7, 6, 2, 2. Ini ECLAT horizontal table-a thirumba padikkave padikkaadhu.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 2600 });
  },

  /* NEW WORD: TID-set intersection, two pointers on two sorted lists */
  intersect(el){
    const P = { 'I1 ∩ I2': [['I1'], ['I2'], HKV.I1, HKV.I2], 'I1 ∩ I4': [['I1'], ['I4'], HKV.I1, HKV.I4], 'I1I2 ∩ I1I3': [['I1', 'I2'], ['I1', 'I3'], inter(HKV.I1, HKV.I2), inter(HKV.I1, HKV.I3)] };
    el.innerHTML = `<div class="chips anim-chips">${Object.keys(P).map(k => `<button data-a="${k}">${k}</button>`).join('')}</div><div class="ihost"></div>`;
    const host = el.querySelector('.ihost');
    const lines = ['i = j = 0;  out = []', '<b>while</b> i &lt; len(A) <b>and</b> j &lt; len(B):', '&nbsp;&nbsp;<b>if</b> A[i] == B[j]: out.append(A[i]); i += 1; j += 1', '&nbsp;&nbsp;<b>elif</b> A[i] &lt; B[j]: i += 1', '&nbsp;&nbsp;<b>else</b>: j += 1', 'support = len(out)'];
    const framesFor = key => {
      const [xa, xb, A, B] = P[key], res = mergeSteps(A, B), un = [...new Set(xa.concat(xb))], nmA = nm(xa), nmB = nm(xb), nmU = nm(un);
      const bx = (i, j, out) => `${boxes('A = t(' + nmA + ')', A, i, i)}${boxes('B = t(' + nmB + ')', B, j, j)}${boxes('out', out.length ? out : ['∅'], -1)}`;
      const fr = [{ pic: bx(-1, -1, []), on: 0, vars: [lv('A', L2s(`TID-set of ${nmA}`, `${nmA}-oda TID-set`), tl(A), `${A.length} TIDs`), lv('B', L2s(`TID-set of ${nmB}`, `${nmB}-oda TID-set`), tl(B), `${B.length} TIDs`), lv('i, j', L2s('the two pointers', 'rendu pointers'), '0, 0', L2s('start at the first TID of each list', 'ovvoru list-oda first TID-la start'), true)],
        cap: [`Both lists are <b>sorted</b>. Pointer i walks along A = t(${nmA}), pointer j along B = t(${nmB}). We want the TIDs that are in both: ${nmU === nmA + nmB ? '' : ''}t(${nmU}).`, `Rendu lists-um <b>sorted</b>. Pointer i A = t(${nmA}) mela, pointer j B = t(${nmB}) mela nadakkum. Rendulayum irukura TIDs venum: t(${nmU}).`] }];
      res.st.forEach((s, k) => {
        const out = s.eq ? s.out.concat(s.a) : s.out;
        fr.push({ pic: bx(s.i, s.j, out), on: [1, s.eq ? 2 : s.lt ? 3 : 4], vars: [lv('A[i]', L2s('current TID in A', 'A-la ippo irukura TID'), s.a, `i = ${s.i}`), lv('B[j]', L2s('current TID in B', 'B-la ippo irukura TID'), s.b, `j = ${s.j}`), lv(L2s('compare', 'compare'), L2s('which is smaller?', 'edhu chinnadhu?'), s.eq ? '=' : s.lt ? '&lt;' : '&gt;', `${s.a} vs ${s.b}`, true), lv('out', L2s('common TIDs found so far', 'ippo varaikkum kidaicha common TIDs'), tl(out), L2s(`after ${k + 1} comparison${k ? 's' : ''}`, `${k + 1} comparison-ku appuram`), s.eq)],
          cap: s.eq ? [`<b>${s.a} = ${s.b}</b>: this transaction has both. Keep it, move <b>both</b> pointers.`, `<b>${s.a} = ${s.b}</b>: indha transaction-la rendum irukku. Vechukko, <b>rendu</b> pointers-ayum nagatthu.`]
            : s.lt ? [`${s.a} &lt; ${s.b}: ${s.a} cannot be in B any more (B is sorted), so move i.`, `${s.a} &lt; ${s.b}: B sorted, so ${s.a} B-la ini varaadhu; i-a nagatthu.`]
              : [`${s.a} &gt; ${s.b}: ${s.b} cannot be in A any more, so move j.`, `${s.a} &gt; ${s.b}: ${s.b} A-la ini varaadhu; j-a nagatthu.`] });
      });
      const sup = res.out.length, ok = sup >= 2;
      fr.push({ pic: bx(res.i, res.j, res.out) + `<div class="fbox">${T(`t(${nmU}) = ${ttex(res.out)},\\quad \\text{sup} = ${sup}`)}</div>`, on: 5, vars: [lv('out', L2s(`TID-set of ${nmU}`, `${nmU}-oda TID-set`), tl(res.out), L2s('the common TIDs', 'common TIDs')), lv('support', L2s(`support count of ${brace(un)}`, `${brace(un)}-oda support count`), String(sup), 'len(out)', true), lv(L2s('comparisons', 'comparisons'), L2s('work done', 'panna vela'), String(res.st.length), `≤ ${A.length} + ${B.length} = ${A.length + B.length}`), lv(L2s('verdict', 'mudivu'), 'minsup = 2', ok ? '✓ frequent' : '✗ pruned', `${sup} ${ok ? '≥' : '&lt;'} 2`, true)],
        cap: [`One list is finished, so stop. <b>sup(${brace(un)}) = ${sup}</b> after only ${res.st.length} comparisons (at most ${A.length} + ${B.length}). ${ok ? 'It is frequent: keep it in the class.' : 'Below minsup 2: <b>prune</b> this branch, no superset can be frequent.'}`, `Oru list mudinjudhu, stop. ${res.st.length} comparisons-la (max ${A.length} + ${B.length}) <b>sup(${brace(un)}) = ${sup}</b>. ${ok ? 'Frequent: class-la vechukko.' : 'minsup 2-ku keezha: indha branch-a <b>prune</b> pannu, endha superset-um frequent aagaadhu.'}`] });
      return fr.map(x => Object.assign({ lines }, x));
    };
    let stop = null;
    const pick = k => {
      el.querySelectorAll('.anim-chips button').forEach(b => b.classList.toggle('on', b.dataset.a === k));
      if (stop) stop();
      stop = MK.linked(host, framesFor(k), { code: true, title: L2s('Merge-style intersection', 'Merge-style intersection'), speed: 2400 });
    };
    el.querySelectorAll('.anim-chips button').forEach(b => b.onclick = () => pick(b.dataset.a));
    pick('I1 ∩ I2');
    return () => { if (stop) stop(); };
  },

  /* the whole ECLAT run on the Han & Kamber data: the prefix tree grows depth-first */
  dfs(el){
    const lines = ['<b>ECLAT</b>(P, class):', '&nbsp;&nbsp;<b>for</b> each item X in class (in order):', '&nbsp;&nbsp;&nbsp;&nbsp;output PX with sup |t(PX)|', '&nbsp;&nbsp;&nbsp;&nbsp;<b>for</b> each item Y after X:', '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' + T(R`t(PXY) = t(PX) \cap t(PY)`), '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>if</b> |t(PXY)| ≥ 2: keep Y in [PX]', '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>else</b>: prune (no superset frequent)', '&nbsp;&nbsp;&nbsp;&nbsp;<b>if</b> [PX] not empty: <b>ECLAT</b>(PX, [PX]) ← deeper first'];
    const stackOf = P => ['∅'].concat(P.map((_, k) => nm(P.slice(0, k + 1)))).map(s => `ECLAT(${s})`).join(' → ');
    let nf = 0, np = 0, ni = 0;
    const frames = [{ pic: outline(0, -1), on: 0, vars: [lv('minsup', L2s('minimum support count', 'minimum support count'), '2', L2s('given', 'kuduthadhu')), lv('class [∅]', L2s('the first class: all frequent items', 'first class: ella frequent items'), 'I1, I2, I3, I4, I5', L2s('from the vertical table', 'vertical table-la irundhu'))],
      cap: ['Start with the empty prefix. Its class holds the 5 frequent items with their TID-sets. Watch the tree grow <b>down</b> one branch before it moves <b>right</b>.', 'Empty prefix-la start. Adhoda class-la 5 frequent items, avanga TID-sets. Tree <b>right</b>-ku pogaradhukku munnaadi oru branch-la <b>keezha</b> valardha paarunga.'] }];
    HKR.ev.forEach((e, k) => {
      if (e.type === 'ret') return;
      const stk = `<div class="stepinfo" style="margin-top:6px"><b>${L2s('Call stack', 'Call stack')}:</b> ${stackOf(e.type === 'found' ? e.set.slice(0, -1) : e.type === 'inter' ? e.a.slice(0, -1) : e.set.slice(0, -1))}</div>`;
      if (e.type === 'found'){
        nf++;
        frames.push({ pic: outline(k + 1, k) + stk, on: [1, 2], vars: [lv('P', L2s('the prefix of this class', 'indha class-oda prefix'), nm(e.set.slice(0, -1)) || '∅', ''), lv('PX', L2s('itemset output now', 'ippo output aagura itemset'), brace(e.set), L2s('next item of the class', 'class-la adutha item'), true), lv('t(PX)', L2s('its TID-set', 'adhoda TID-set'), tl(e.tids), L2s('kept from an earlier intersection', 'munnaadi intersection-la irundhu')), lv('sup', L2s('support count', 'support count'), String(e.tids.length), `|t(PX)|`, true), lv(L2s('found', 'kidaichadhu'), L2s('frequent itemsets so far', 'ippo varaikkum frequent itemsets'), String(nf), '')],
          cap: [`Output <b>${brace(e.set)}</b> with support ${e.tids.length}${e.set.length > 1 ? ', a TID-set we already have: no scan' : ''}. Now pair it with every item after it in the class.`, `<b>${brace(e.set)}</b> output, support ${e.tids.length}${e.set.length > 1 ? '; TID-set already kaila irukku: scan illa' : ''}. Ippo class-la adhukku appuram vara ovvoru item-oda-um pair pannunga.`] });
      } else if (e.type === 'inter'){
        ni++; if (!e.ok) np++;
        const pxy = e.a.concat(e.b), py = e.a.slice(0, -1).concat(e.b);
        frames.push({ pic: outline(k + 1, e.ok ? -1 : k) + stk, on: [3, 4, e.ok ? 5 : 6], vars: [lv('t(PX)', `t(${nm(e.a)})`, tl(e.ta), `${e.ta.length} TIDs`), lv('t(PY)', `t(${nm(py)})`, tl(e.tb), `${e.tb.length} TIDs`), lv('t(PXY)', `t(${nm(pxy)})`, tl(e.t), L2s('common TIDs', 'common TIDs'), true), lv('|t(PXY)|', L2s('support count', 'support count'), String(e.t.length), e.ok ? '≥ 2 ✓' : '&lt; 2 ✗', true), lv(L2s('∩ done', '∩ aachu'), L2s('intersections so far', 'ippo varaikkum intersections'), String(ni), L2s(`${np} pruned`, `${np} prune`))],
          cap: e.ok ? [`t(${nm(e.a)}) ∩ t(${nm(py)}) = ${tl(e.t)}: <b>${e.t.length} ≥ 2</b>, so ${brace(pxy)} is frequent and ${e.b} joins the new class [${nm(e.a)}].`, `t(${nm(e.a)}) ∩ t(${nm(py)}) = ${tl(e.t)}: <b>${e.t.length} ≥ 2</b>, so ${brace(pxy)} frequent; ${e.b} pudhu class [${nm(e.a)}]-la serudhu.`]
            : [`t(${nm(e.a)}) ∩ t(${nm(py)}) = ${tl(e.t)}: only <b>${e.t.length} &lt; 2</b>. ${brace(pxy)} is <b>pruned</b> (red ✗), and nothing that contains it is ever built.`, `t(${nm(e.a)}) ∩ t(${nm(py)}) = ${tl(e.t)}: <b>${e.t.length} &lt; 2</b> dhaan. ${brace(pxy)} <b>prune</b> (red ✗); adha contain panra edhuvum build aagaadhu.`] });
      } else if (e.type === 'call'){
        frames.push({ pic: outline(k + 1, -1) + `<div class="stepinfo" style="margin-top:6px"><b>${L2s('Call stack', 'Call stack')}:</b> ${stackOf(e.set)}</div>`, on: 7, vars: [lv(`[${nm(e.set)}]`, L2s('the new class', 'pudhu class'), e.items.map(y => nm(e.set) + y).join(', '), L2s('the kept extensions', 'vechukitta extensions'), true), lv(L2s('depth', 'aazham'), L2s('level of the recursion', 'recursion level'), String(e.depth + 1), '')],
          cap: [`The class [${nm(e.set)}] is not empty, so ECLAT <b>goes deeper now</b> (a recursive call) and solves it completely before it looks at the next item. That is depth-first search.`, `[${nm(e.set)}] class empty illa, so ECLAT <b>ippove aazhamaa poagudhu</b> (recursive call); adutha item-a paakkaradhukku munnaadi adha full-aa solve pannum. Idhu dhaan depth-first search.`] });
      }
    });
    const dfsOrder = HKR.found.map(f => nm(f[0])).join(', ');
    const bfsOrder = bySize(HKR.found).map(f => nm(f[0])).join(', ');
    frames.push({ pic: FULL_OUTLINE + `<table class="t mini" style="margin-top:8px"><tr><th>ECLAT (depth-first)</th><td>${dfsOrder}</td></tr><tr><th>Apriori (breadth-first)</th><td>${bfsOrder}</td></tr></table>`, on: [], vars: [lv(L2s('frequent', 'frequent'), L2s('frequent itemsets', 'frequent itemsets'), String(nf), '5 + 6 + 2', true), lv(L2s('intersections', 'intersections'), L2s('intersections done by ECLAT', 'ECLAT panna intersections'), String(ni), L2s(`${np} pruned`, `${np} prune`)), lv(L2s('scans', 'scans'), 'ECLAT: scans of the database', '1', L2s('Apriori needs 3', 'Apriori-ku 3'))],
      cap: ['Finished: <b>13 frequent itemsets</b>, the same as Apriori, from 1 scan and 17 intersections. Compare the two visiting orders in the table.', 'Mudinjudhu: <b>13 frequent itemsets</b>, Apriori kudutha adhe; 1 scan, 17 intersections. Table-la rendu visiting orders-ayum compare pannunga.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The ECLAT steps', 'ECLAT steps'), speed: 2300 });
  },

  /* code trace: eclat on Murugan's 6 bills, minsup 3 */
  codetrace(el){
    const code = PY_ECLAT.split('\n').concat(['', 'found = eclat([], items, 3, {})', 'print(len(found))']).map(escH);
    const R3 = eclatJS(SHOP, 3);
    const st = s => '{' + s.join(', ') + '}';
    const nl = s => '[' + s.map(x => `'${x}'`).join(', ') + ']';
    const stack = [{ prefix: [], cls: R3.items, suf: [] }], found = [];
    const pic = (hi, hi2) => {
      const top = stack[stack.length - 1];
      const stk = stack.map((s, k) => `<div style="font-family:var(--mono);font-size:.85em;padding:2px 6px;margin:2px 0;border-radius:6px;background:${k === stack.length - 1 ? '#fef3c7' : '#f3f4f6'}">${k === stack.length - 1 ? '▶ ' : ''}eclat(${escH(nl(s.prefix))}, [${s.cls.map(c => c[0]).join(', ')}])</div>`).join('');
      const cls = top ? `<table class="t mini"><tr><th>item</th><th>tids</th></tr>${top.cls.map(([n, t]) => `<tr style="${n === hi ? 'background:#fef3c7' : n === hi2 ? 'background:#dbeafe' : ''}"><td>${n}</td><td>${st(t)}</td></tr>`).join('')}</table>` : '';
      return `<div class="lhead">${L2s('Call stack (top = running now)', 'Call stack (mela = ippo run aagudhu)')}</div>${stk || '<p class="stepinfo">—</p>'}<div class="lhead" style="margin-top:6px">${L2s('The class (items) of the running call', 'Run aagura call-oda class (items)')}</div>${cls}<div class="lhead" style="margin-top:6px">found</div><div class="out">${found.map(([s, c]) => `${s.join('+')}: ${c}`).join(' · ') || '{}'}</div>`;
    };
    const frames = [{ on: 14, pic: pic(), vars: [lv('items', L2s('the class: list of (item, TID-set) pairs', 'class: (item, TID-set) pairs list'), 'bread, milk, sugar, tea', L2s('frequent items of the 6 bills, sorted', '6 bills-oda frequent items, sorted')), lv('minsup', L2s('minimum support count', 'minimum support count'), '3', L2s('given', 'kuduthadhu'))],
      cap: ['Call <code>eclat([], items, 3, {})</code>: empty prefix, the class of all 4 frequent items (each with its TID-set), and an empty dictionary <code>found</code>.', '<code>eclat([], items, 3, {})</code> call: empty prefix, 4 frequent items-oda class (ovvonnum adhoda TID-set-oda), empty <code>found</code> dictionary.'] }];
    R3.ev.forEach((e, k) => {
      const top = stack[stack.length - 1];
      if (e.type === 'found'){
        found.push([e.set, e.tids.length]); top.suf = [];
        const item = e.set[e.set.length - 1], last = top.cls[top.cls.length - 1][0] === item;
        frames.push({ on: [2, 3, 4, 5], pic: pic(item), vars: [lv('prefix', L2s('the current prefix (a list of items)', 'ippo irukura prefix (items list)'), escH(nl(top.prefix)), ''), lv('item, tids', L2s('one item of the class and its TID-set', 'class-la oru item, adhoda TID-set'), `'${item}', ${st(e.tids)}`, 'items[i]'), lv('new', L2s('prefix + [item]: the itemset found now', 'prefix + [item]: ippo kidaicha itemset'), escH(nl(e.set)), 'prefix + [item]', true), lv('found[...]', L2s('support count stored', 'store aana support count'), String(e.tids.length), 'len(tids)', true), lv('suffix', L2s('the new class [new] for the next level', 'adutha level-ku pudhu class [new]'), '[]', L2s('start empty', 'empty-aa start'))],
          cap: [`<code>new = ${escH(nl(e.set))}</code>, and <code>found</code> gets its support <b>${e.tids.length}</b> = len(tids).${last ? ' It is the last item of this class, so the inner loop has nothing to do and <code>suffix</code> stays empty: no deeper call.' : ' Now intersect with every <b>later</b> item.'}`, `<code>new = ${escH(nl(e.set))}</code>, <code>found</code>-la adhoda support <b>${e.tids.length}</b> = len(tids).${last ? ' Idhu indha class-oda kadaisi item, so inner loop-ku vela illa, <code>suffix</code> empty-aave irukkum: aazhamaana call illa.' : ' Ippo ovvoru <b>adutha</b> item-oda-um intersect pannunga.'}`] });
      } else if (e.type === 'inter'){
        if (e.ok) top.suf.push([e.b, e.t]);
        const item = e.a[e.a.length - 1];
        frames.push({ on: e.ok ? [6, 7, 8, 9] : [6, 7, 8], pic: pic(item, e.b), vars: [lv('new', L2s('prefix + [item]: the itemset found now', 'prefix + [item]: ippo kidaicha itemset'), escH(nl(e.a)), ''), lv('other, otids', L2s('a later item and its TID-set', 'adutha item, adhoda TID-set'), `'${e.b}', ${st(e.tb)}`, 'items[i + 1:]'), lv('t', L2s('TID-set of new ∪ other (an intersection)', 'new ∪ other-oda TID-set (oru intersection)'), st(e.t), `${st(e.ta)} &amp; ${st(e.tb)}`, true), lv('len(t)', L2s('its support count', 'adhoda support count'), String(e.t.length), e.ok ? '≥ 3 ✓' : '&lt; 3 ✗', true), lv('suffix', L2s('the new class [new] for the next level', 'adutha level-ku pudhu class [new]'), '[' + top.suf.map(s => s[0]).join(', ') + ']', e.ok ? L2s(`'${e.b}' appended`, `'${e.b}' append aachu`) : L2s('unchanged', 'maaralai'))],
          cap: e.ok ? [`<code>t = tids &amp; otids</code> = ${st(e.t)}: <b>${e.t.length} ≥ 3</b>, so <code>('${e.b}', ${st(e.t)})</code> is appended to <code>suffix</code>.`, `<code>t = tids &amp; otids</code> = ${st(e.t)}: <b>${e.t.length} ≥ 3</b>, so <code>('${e.b}', ${st(e.t)})</code> <code>suffix</code>-la append aagudhu.`]
            : [`<code>t</code> = ${st(e.t)}: only <b>${e.t.length} &lt; 3</b>. Not appended: ${e.a.concat(e.b).join(' + ')} is pruned with all its supersets.`, `<code>t</code> = ${st(e.t)}: <b>${e.t.length} &lt; 3</b> dhaan. Append illa: ${e.a.concat(e.b).join(' + ')} adhoda supersets-oda prune.`] });
      } else if (e.type === 'call'){
        stack.push({ prefix: e.set, cls: e.cls, suf: [] });
        frames.push({ on: [10, 11], pic: pic(), vars: [lv('new', L2s('the prefix of the new call', 'pudhu call-oda prefix'), escH(nl(e.set)), ''), lv('suffix', L2s('the new class [new] for the next level', 'adutha level-ku pudhu class [new]'), '[' + e.cls.map(c => `('${c[0]}', ${st(c[1])})`).join(', ') + ']', L2s('not empty', 'empty illa'), true), lv(L2s('depth', 'aazham'), L2s('calls on the stack', 'stack-la calls'), String(stack.length), '')],
          cap: [`<code>suffix</code> is not empty, so <code>eclat(${escH(nl(e.set))}, suffix, 3, found)</code> is called <b>now</b>: depth-first. The new call works on the class [${e.set.join('+')}].`, `<code>suffix</code> empty illa, so <code>eclat(${escH(nl(e.set))}, suffix, 3, found)</code> <b>ippove</b> call aagudhu: depth-first. Pudhu call [${e.set.join('+')}] class mela vela seyyum.`] });
      } else if (e.type === 'ret'){
        stack.pop();
        const back = stack[stack.length - 1];
        frames.push({ on: back ? 12 : [12, 14], pic: pic(), vars: [lv('found', L2s('dictionary: itemset → support count', 'dictionary: itemset → support count'), `${found.length} ${L2s('itemsets', 'itemsets')}`, L2s('the same dictionary is shared by all calls', 'ella calls-um ore dictionary-a share pannum'), true)],
          cap: back ? [`The loop of this call is finished: <code>return found</code>. Back in <code>eclat(${escH(nl(back.prefix))}, …)</code>, whose loop continues with its next item.`, `Indha call-oda loop mudinjudhu: <code>return found</code>. <code>eclat(${escH(nl(back.prefix))}, …)</code>-ku thirumba; adhoda loop adutha item-oda continue aagum.`]
            : ['The outer call is finished too: <code>found</code> holds every frequent itemset.', 'Veliya irukura call-um mudinjudhu: <code>found</code>-la ella frequent itemsets-um irukku.'] });
      }
    });
    frames.push({ on: 15, pic: pic() + `<div class="lhead">Output</div><div class="out">${found.length}</div>`, vars: [lv('len(found)', L2s('number of frequent itemsets', 'frequent itemsets ennikkai'), String(found.length), '4 + 4', true)],
      cap: [`<b>${found.length}</b> frequent itemsets: 4 single items and 4 pairs, from ${R3.nInter} intersections (${R3.nPruned} pruned) and no second scan.`, `<b>${found.length}</b> frequent itemsets: 4 single items, 4 pairs; ${R3.nInter} intersections (${R3.nPruned} prune), rendaavadhu scan illa.`] });
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

LESSONS.push({
 num: 22, co: 'CO2', k: 'K2', title: 'ECLAT: equivalence class transformation',
 sub: 'Mine frequent itemsets from the vertical layout: TID-set intersections, prefix classes and depth-first search, by hand and in Python',
 formulas: [
  ['TID-set (vertical layout)', R`t(X) = \{\, tid : X \subseteq T_{tid} \,\}`, 'TID-set of X: the IDs of the transactions that contain every item of X.'],
  ['Support from TID-sets', R`\text{sup}(X) = |t(X)|`, 'Support count = size of the TID-set. No scan of the database is needed.'],
  ['Intersection rule', R`t(X \cup Y) = t(X) \cap t(Y),\qquad t(PXY) = t(PX) \cap t(PY)`, 'A transaction contains X ∪ Y exactly when it contains X and contains Y.'],
  ['Anti-monotone (pruning)', R`t(XY) \subseteq t(X) \;\Rightarrow\; \text{sup}(XY) \le \text{sup}(X)`, 'Adding items can only shrink the TID-set, so support never goes up (Apriori property).'],
  ['Equivalence class', R`[P] = \{\, PX_1, PX_2, \ldots \,\}`, 'All itemsets that share the prefix P form one class; each class is mined on its own.'],
  ['Diffset (dEclat)', R`d(PXY) = t(PX) - t(PY),\quad \text{sup}(PXY) = \text{sup}(PX) - |d(PXY)|`, 'dEclat stores only the TIDs that are lost; support drops by the size of the diffset.'],
  ['Confidence from TID-sets', R`\text{conf}(X \Rightarrow Y) = \frac{|t(X) \cap t(Y)|}{|t(X)|}`, 'Rules come from the frequent itemsets exactly as in Apriori (Topic 21).'],
 ],
 slides: (() => { const s = SLIDES.slice(); s.splice(s.findIndex(x => x.k === 'In Python (1)'), 0, BRIDGE_SLIDE); s.unshift(STORY_SLIDE); return s; })(),
 mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
