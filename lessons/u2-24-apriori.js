/* Topic 24 · The Apriori algorithm (Unit II · Rule-based learning · CO2) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* Han & Kamber, Data Mining (3rd ed.), Table 6.1: 9 transactions over the items I1 … I5, minimum support count 2 */
const TID = ['T100', 'T200', 'T300', 'T400', 'T500', 'T600', 'T700', 'T800', 'T900'];
const HK = [['I1', 'I2', 'I5'], ['I2', 'I4'], ['I2', 'I3'], ['I1', 'I2', 'I4'], ['I1', 'I3'], ['I2', 'I3'], ['I1', 'I3'], ['I1', 'I2', 'I3', 'I5'], ['I1', 'I2', 'I3']];
const ITEMS = ['I1', 'I2', 'I3', 'I4', 'I5'];
/* a small Indian shop (kirana): 8 bills, used by the practice and the tasks */
const SHOP = [['Milk', 'Bread', 'Butter'], ['Milk', 'Bread'], ['Bread', 'Tea'], ['Milk', 'Bread', 'Tea'], ['Milk', 'Tea', 'Sugar'], ['Bread', 'Butter'], ['Milk', 'Bread', 'Butter', 'Tea'], ['Tea', 'Sugar']];
const sum = a => a.reduce((x, y) => x + y, 0);
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const pct = x => (Math.round(x * 1000) / 10).toFixed(1) + '%';
const keyOf = c => c.join(',');
const showSet = c => '{' + c.join(', ') + '}';
const cmpSet = (a, b) => { for (let i = 0; i < Math.min(a.length, b.length); i++){ if (a[i] < b[i]) return -1; if (a[i] > b[i]) return 1; } return a.length - b.length; };
/* all r-item combinations of a sorted list, in the same order as itertools.combinations */
const combos = (arr, r) => { const out = [], cur = []; const rec = s => { if (cur.length === r){ out.push(cur.slice()); return; } for (let i = s; i < arr.length; i++){ cur.push(arr[i]); rec(i + 1); cur.pop(); } }; rec(0); return out; };
/* support count σ(c): the number of transactions that contain every item of c */
const supOf = (c, D) => D.filter(t => c.every(i => t.includes(i))).length;
/* Apriori in JavaScript (the same rules as the Python on the slides): level k keeps joined, pruned, counted candidates and L_k */
const aprioriJS = (D, ms) => {
  const items = [...new Set(D.flat())].sort();
  const levels = [], freq = new Map();
  let k = 1, joined = items.map(i => [i]), pruned = [], C = joined.slice();
  for (;;){
    const counted = C.map(c => ({ c, n: supOf(c, D) })), L = counted.filter(o => o.n >= ms);
    levels.push({ k, joined, pruned, C: counted, L });
    L.forEach(o => freq.set(keyOf(o.c), o.n));
    if (!C.length) break;
    const Lk = new Set(L.map(o => keyOf(o.c))), prev = L.map(o => o.c).sort(cmpSet);
    k++; joined = []; pruned = []; C = [];
    for (let i = 0; i < prev.length; i++) for (let j = i + 1; j < prev.length; j++){
      const a = prev[i], b = prev[j];
      if (keyOf(a.slice(0, k - 2)) === keyOf(b.slice(0, k - 2))){
        const c = a.concat([b[b.length - 1]]); joined.push(c);
        const bad = combos(c, k - 1).filter(s => !Lk.has(keyOf(s)));
        if (bad.length) pruned.push({ c, bad }); else C.push(c);
      }
    }
    if (!joined.length) break;
  }
  return { levels, freq, scans: levels.filter(l => l.C.length).length, counted: sum(levels.map(l => l.C.length)), total: freq.size };
};
/* every rule A ⇒ B from one itemset X: all non-empty proper subsets A */
const rulesOf = (X, D, minconf) => { const nX = supOf(X, D), out = []; for (let r = 1; r < X.length; r++) combos(X, r).forEach(A => { const B = X.filter(i => !A.includes(i)), nA = supOf(A, D), nB = supOf(B, D), conf = nA ? nX / nA : 0; out.push({ A, B, nX, nA, nB, conf, lift: nB ? conf / (nB / D.length) : 0, ok: conf >= minconf - 1e-12 }); }); return out; };
const RUN = aprioriJS(HK, 2);
const LV = RUN.levels;          // LV[0] = level 1 … LV[3] = level 4 (joined, pruned, nothing counted)

/* tables used on the slides */
const DB_TABLE = `<table class="t"><tr><th>TID</th><th>Items bought</th></tr>${HK.map((t, i) => `<tr><td>${TID[i]}</td><td>${t.join(', ')}</td></tr>`).join('')}</table>`;
const DB_TABLE_TG = DB_TABLE.replace('Items bought', 'Vaangina items');
const mark = (n, ms) => n >= ms ? '<b style="color:var(--acc)">✓ frequent</b>' : '<b style="color:var(--red)">✗ (&lt; 2)</b>';
const cTab = (lv, h1, h2) => `<table class="t mini"><tr><th>${h1}</th><th>${h2}</th><th></th></tr>${lv.C.map(o => `<tr><td>${showSet(o.c)}</td><td>${o.n}</td><td>${mark(o.n, 2)}</td></tr>`).join('')}</table>`;
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });

/* ── Python shared by the examples and tasks (no backslashes inside, so it is safe in a JS template) ── */
const PY_DATA = `D = [
    ["I1", "I2", "I5"],          # T100
    ["I2", "I4"],                # T200
    ["I2", "I3"],                # T300
    ["I1", "I2", "I4"],          # T400
    ["I1", "I3"],                # T500
    ["I2", "I3"],                # T600
    ["I1", "I3"],                # T700
    ["I1", "I2", "I3", "I5"],    # T800
    ["I1", "I2", "I3"],          # T900
]`;
const PY_SHOP = `bills = [
    ["Milk", "Bread", "Butter"],
    ["Milk", "Bread"],
    ["Bread", "Tea"],
    ["Milk", "Bread", "Tea"],
    ["Milk", "Tea", "Sugar"],
    ["Bread", "Butter"],
    ["Milk", "Bread", "Butter", "Tea"],
    ["Tea", "Sugar"],
]`;
const PY_SUP = `def support_count(itemset, transactions):
    return sum(1 for t in transactions if set(itemset) <= t)`;
const PY_GEN = `def apriori_gen(L_prev, k):
    prev = sorted(L_prev)
    C = []
    for i in range(len(prev)):
        for j in range(i + 1, len(prev)):
            a, b = prev[i], prev[j]
            if a[:k-2] == b[:k-2]:          # join: same first k-2 items
                c = a + (b[-1],)
                if all(s in L_prev for s in combinations(c, k - 1)):   # prune
                    C.append(c)
    return C`;
const PY_APR = `def apriori(D, minsup):
    T = [set(t) for t in D]
    items = sorted(set().union(*T))
    C = [(i,) for i in items]                     # C1: every single item
    k = 1
    frequent = {}
    while C:
        counts = {c: support_count(c, T) for c in C}          # one scan of D
        L = {c: n for c, n in counts.items() if n >= minsup}  # L_k
        frequent.update(L)
        k = k + 1
        C = apriori_gen(L, k)                     # C_k from L_(k-1)
    return frequent`;
const PY_RULES = `def rules_from(X, sup, minconf):
    out = []
    for r in range(1, len(X)):                    # every non-empty proper subset A
        for A in combinations(X, r):
            B = tuple(i for i in X if i not in A)
            conf = sup[X] / sup[A]
            if conf >= minconf:
                out.append((A, B, conf))
    return out`;
const PY_HEAD = `from itertools import combinations

${PY_SUP}

${PY_GEN}

${PY_APR}`;

/* ---------- Real life first: the supermarket in Madurai ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? Which items go together in the bill?', b: `
    <p class="big">Murugan runs a supermarket in Madurai. His billing computer has stored <b>1 lakh bills</b>. He wants to know <b>which items people buy together</b>, so that he can keep them on nearby shelves and make combo offers ("bread + butter at ₹10 less").</p>
    <ul class="pts">
      <li>In Topic 23 we learnt to <b>score</b> one group of items: support (how many bills contain it) and confidence (how often B comes with A).</li>
      <li>But <b>which groups</b> should he score? With 50 items there are ${T(R`2^{50} - 1 \approx 1.13 \times 10^{15}`)} possible groups. Counting each one in 1 lakh bills would take years.</li>
      <li>The trick: if only 3 bills contain {ghee, paneer}, then <b>at most 3 bills</b> can contain {ghee, paneer, sweets}. A bigger group can never be more common than a smaller group inside it. So once {ghee, paneer} is rare, he <b>never needs to count</b> any group that contains it.</li>
    </ul>
    <div class="remember"><b>This is the Apriori algorithm</b> (Agrawal and Srikant, 1994): count single items, then pairs, then triples, … and at every level throw away, <b>without counting</b>, every group that has a rare smaller group inside it. From the frequent groups it then writes rules like {bread, milk} ⇒ {butter}.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🛒 <b>Flipkart / Amazon</b>: "frequently bought together"</div><div>🥬 <b>BigBasket</b>: combo packs and shelf layout</div><div>💊 <b>Pharmacy</b>: medicines prescribed together</div><div>🎓 <b>College</b>: electives students choose together</div></div>`,
  tb: `
    <p class="big">Murugan Madurai-la oru supermarket nadathuraaru. Avaroda billing computer-la <b>1 lakh bills</b> store aagirukku. <b>Makkal endha items-a serndhu vaanguraanga</b> nu therinjukka virumburaaru; appo avangala pakkathu pakkathu shelf-la vekkalaam, combo offer podalaam ("bread + butter ₹10 kammi").</p>
    <ul class="pts">
      <li>Topic 23-la oru items group-a <b>score</b> panna kathukittom: support (evlo bills-la adhu irukku), confidence (A vandha B evlo thadava varudhu).</li>
      <li>Aana <b>endha groups</b>-a score pannuradhu? 50 items-ku ${T(R`2^{50} - 1 \approx 1.13 \times 10^{15}`)} possible groups. Ovvonnaiyum 1 lakh bills-la count panna varusha kanakkula aagum.</li>
      <li>Trick: 3 bills-la mattum {ghee, paneer} irundhaa, {ghee, paneer, sweets} <b>maximum 3 bills</b>-la dhaan irukka mudiyum. Periya group, adhukkulla irukura chinna group-a vida adhigamaa vara mudiyaadhu. So {ghee, paneer} rare-nu therinjaa, adha contain pannura endha group-ayum <b>count panna vendiyadhe illa</b>.</li>
    </ul>
    <div class="remember"><b>Idhu dhaan Apriori algorithm</b> (Agrawal, Srikant, 1994): single items count pannu, appuram pairs, appuram triples, … ovvoru level-layum, ulla oru rare chinna group irukura ella group-ayum <b>count pannaama</b> thookki podu. Frequent groups-la irundhu {bread, milk} ⇒ {butter} maadhiri rules ezhudhum.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🛒 <b>Flipkart / Amazon</b>: "frequently bought together"</div><div>🥬 <b>BigBasket</b>: combo packs, shelf layout</div><div>💊 <b>Pharmacy</b>: serndhu ezhudhura medicines</div><div>🎓 <b>College</b>: students serndhu edukkura electives</div></div>`,
  help: { say: 'There are far too many groups of items to count them all. Apriori counts small groups first and skips every bigger group that contains a rare small group, because a bigger group can never be in more bills.',
    steps: [['Number of non-empty groups that can be made from d items:', R`2^{d} - 1`], ['With 5 items:', R`2^5 - 1 = 31`], ['With 50 items:', R`2^{50} - 1 = 1\,125\,899\,906\,842\,623 \approx 1.13 \times 10^{15}`], ['Every bill with {ghee, paneer, sweets} also has {ghee, paneer}:', R`\sigma(\{g, p, s\}) \le \sigma(\{g, p\}) = 3`], ['So if 3 is below the minimum support, the bigger group is skipped without counting.', R`\sigma(\{g, p\}) < \text{minsup} \Rightarrow \sigma(\{g, p, s\}) < \text{minsup}`]],
    answer: 'Brute force needs 2^d − 1 counts; Apriori skips every superset of a rare itemset.',
    tg: { say: 'Ella items groups-ayum count panna mudiyaadha alavukku romba adhigam. Apriori chinna groups-a modhalla count pannum; rare chinna group-a contain pannura periya group-a skip pannum, yenna periya group adhigama bills-la vara mudiyaadhu.',
      steps: ['d items-la irundhu panna mudiyura non-empty groups ennikkai:', '5 items-ku:', '50 items-ku:', '{ghee, paneer, sweets} irukura ovvoru bill-layum {ghee, paneer} irukkum:', 'So 3 minimum support-ku kammi-na, periya group count pannaama skip aagum.'],
      answer: 'Brute force-ku 2^d − 1 counts venum; Apriori rare itemset-oda ella supersets-ayum skip pannum.' } },
  check: { q: 'Only 3 of the 1 lakh bills contain {ghee, paneer}. Without counting, what can you say about {ghee, paneer, sweets}?', opts: [['It is in at most 3 bills', 'Maximum 3 bills-la dhaan irukkum'], ['It is in at least 3 bills', 'Minimum 3 bills-la irukkum'], ['It is in exactly 3 bills', 'Sariyaa 3 bills-la irukkum']], ans: 0,
    why: 'Every bill that contains all three items also contains ghee and paneer, so the bigger group can only be in the same 3 bills or fewer.', hint: 'Can a bill contain {ghee, paneer, sweets} without containing {ghee, paneer}?',
    tg: { q: '1 lakh bills-la 3-la mattum {ghee, paneer} irukku. Count pannaama {ghee, paneer, sweets} pathi enna sollalaam?', why: 'Moonu items-um irukura ovvoru bill-layum ghee, paneer irukkum, so periya group adhe 3 bills illa adhukku kammi-la dhaan irukka mudiyum.', hint: '{ghee, paneer} illaama {ghee, paneer, sweets} oru bill-la irukka mudiyumaa?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`C_1 = \{\{i\} : i \in I\}`, 'C = [(i,) for i in items]', 'level 1: every single item is a candidate', 'level 1: ovvoru single item-um candidate'],
  ['#0f766e', R`\sigma(X) = |\{t \in D : X \subseteq t\}|`, 'sum(1 for t in transactions if set(itemset) <= t)', 'support count: transactions that contain all of X', 'support count: X muzhusaa irukura transactions'],
  ['#d97706', R`L_k = \{X \in C_k : \sigma(X) \ge \text{minsup}\}`, 'L = {c: n for c, n in counts.items() if n >= minsup}', 'keep the candidates with enough support', 'podhumaana support irukura candidates-a vechukko'],
  ['#6d4bc2', R`p_{1..k-2} = q_{1..k-2}`, 'if a[:k-2] == b[:k-2]:', 'join: two sorted (k−1)-itemsets that share the first k−2 items', 'join: modhal k−2 items same-aa irukura rendu sorted (k−1)-itemsets'],
  ['#6d4bc2', R`c = p \cup \{q_{k-1}\}`, 'c = a + (b[-1],)', 'the new k-itemset: a plus the last item of b', 'pudhu k-itemset: a + b-oda kadaisi item'],
  ['#c9403a', R`\forall s \subset c,\ |s| = k-1:\ s \in L_{k-1}`, 'all(s in L_prev for s in combinations(c, k - 1))', 'prune: every (k−1)-subset must be frequent (Apriori principle)', 'prune: ovvoru (k−1)-subset-um frequent-aa irukkanum (Apriori principle)'],
  ['#2e44b8', R`\text{repeat while } C_k \ne \varnothing`, 'while C:', 'stop when no candidate is left', 'candidate onnum illa-na nirutthu'],
  ['#0f766e', R`\varnothing \ne A \subset X`, 'for r in range(1, len(X)): for A in combinations(X, r):', 'every non-empty proper subset A gives one rule A ⇒ X − A', 'ovvoru non-empty proper subset A-um oru rule A ⇒ X − A kudukkum'],
  ['#d97706', R`\text{conf}(A \Rightarrow B) = \frac{\sigma(A \cup B)}{\sigma(A)}`, 'conf = sup[X] / sup[A]', 'confidence from the stored counts (no new scan)', 'store panna counts-la irundhu confidence (pudhu scan venaam)'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of Apriori is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the algorithm with the Python line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, algorithm-oda ovvoru piece-ayum adha pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Why tuples, not sets, for itemsets?</b> A Python <code>set</code> has no order and cannot be a dictionary key. We keep every itemset as a <b>sorted tuple</b>: it can be a key of the counting dictionary, and "the first k−2 items" (<code>a[:k-2]</code>) has a meaning. Transactions stay as <code>set</code>s so that <code>set(c) &lt;= t</code> (subset test) is fast. Always <code>sorted(...)</code> before printing.', '<b>Itemsets-ku yen set illa, tuple?</b> Python <code>set</code>-ku order illa, adhu dictionary key-aa irukka mudiyaadhu. Ovvoru itemset-ayum <b>sorted tuple</b>-aa vechukkurom: counting dictionary-la key-aa irukkalaam, "modhal k−2 items" (<code>a[:k-2]</code>)-ku artham irukku. Transactions <code>set</code>-aave irukkum, appo <code>set(c) &lt;= t</code> (subset test) fast. Print panradhukku munnaadi eppovum <code>sorted(...)</code>.')}</div>`,
  help: { say: 'Apriori in code is three small functions: count support with a subset test, build the next candidates with join + prune, and loop level by level until no candidate is left.',
    formula: [[R`L_k = \{c \in \text{apriori\_gen}(L_{k-1}) : \sigma(c) \ge \text{minsup}\}`, L2s('the whole algorithm in one line', 'mottha algorithm oru line-la')]],
    steps: [['Support count is a subset test inside a sum.', R`\sigma(X) = \sum_{t \in D} [X \subseteq t]`], ['Join: same prefix of length k − 2.', R`a_{1..k-2} = b_{1..k-2},\ a_{k-1} < b_{k-1}`], ['Prune: all k subsets of size k − 1 must be in L_{k−1}.', R`\binom{k}{k-1} = k \text{ checks}`], ['Loop until the candidate list is empty.', R`C_k = \varnothing \Rightarrow \text{stop}`]],
    answer: 'support_count → apriori_gen (join, prune) → apriori (loop, filter by minsup) → rules_from (confidence).',
    tg: { say: 'Code-la Apriori moonu chinna functions: subset test vechu support count, join + prune vechu adutha candidates, candidate illaadha varaikkum level by level loop.',
      steps: ['Support count = sum-kulla oru subset test.', 'Join: k − 2 length prefix same.', 'Prune: k − 1 size irukura k subsets-um L_{k−1}-la irukkanum.', 'Candidate list empty aagura varaikkum loop.'],
      answer: 'support_count → apriori_gen (join, prune) → apriori (loop, minsup filter) → rules_from (confidence).' } },
  check: { q: 'Which Python line is the prune step?', opts: ['<code>if a[:k-2] == b[:k-2]:</code>', '<code>all(s in L_prev for s in combinations(c, k - 1))</code>', '<code>L = {c: n for c, n in counts.items() if n >= minsup}</code>'], ans: 1,
    why: 'Prune checks that every (k−1)-subset of the new candidate is frequent. combinations(c, k − 1) makes those subsets, and all(...) checks each one is in L_prev.', hint: 'Prune looks at the subsets of the candidate, before any counting.',
    tg: { q: 'Endha Python line prune step?', why: 'Pudhu candidate-oda ovvoru (k−1)-subset-um frequent-aa nu prune check pannum. combinations(c, k − 1) andha subsets-a pannum, all(...) ovvonnum L_prev-la irukka nu paakkum.', hint: 'Prune count pannradhukku munnaadi candidate-oda subsets-a paakkum.' } } };

/* ---------- the slides ---------- */
const PSEUDO_EN = `<pre class="cb">Apriori(D, minsup)
 1  C1 ← every single item;  scan D and count σ(c) for each c in C1
 2  L1 ← { c in C1 : σ(c) ≥ minsup }
 3  k ← 2
 4  while L(k−1) is not empty:
 5      Ck ← apriori_gen(L(k−1))                 // join + prune (no scan)
 6      for each transaction t in D:             // ONE scan of the database
 7          for each candidate c in Ck with c ⊆ t:  σ(c) ← σ(c) + 1
 8      Lk ← { c in Ck : σ(c) ≥ minsup }
 9      k ← k + 1
10  return L1 ∪ L2 ∪ … ∪ L(k−1)

apriori_gen(L(k−1)):
    JOIN : for every pair p, q in L(k−1) (items sorted) with
           p[1..k−2] = q[1..k−2] and p[k−1] &lt; q[k−1]:  c ← p ∪ {q[k−1]}
    PRUNE: drop c if some (k−1)-subset of c is not in L(k−1)</pre>`;
const PSEUDO_TG = `<pre class="cb">Apriori(D, minsup)
 1  C1 ← ovvoru single item;  D-a scan panni C1-la ovvoru c-kkum σ(c) count pannu
 2  L1 ← { C1-la σ(c) ≥ minsup irukura c }
 3  k ← 2
 4  L(k−1) empty illaadha varaikkum:
 5      Ck ← apriori_gen(L(k−1))                 // join + prune (scan illa)
 6      D-la ovvoru transaction t-kkum:          // database-a ORU scan
 7          c ⊆ t aana Ck-la ovvoru candidate c-kkum:  σ(c) ← σ(c) + 1
 8      Lk ← { Ck-la σ(c) ≥ minsup irukura c }
 9      k ← k + 1
10  L1 ∪ L2 ∪ … ∪ L(k−1)-a return pannu

apriori_gen(L(k−1)):
    JOIN : L(k−1)-la (items sorted) p[1..k−2] = q[1..k−2], p[k−1] &lt; q[k−1]
           aana ovvoru jodi p, q-kkum:  c ← p ∪ {q[k−1]}
    PRUNE: c-oda edhaavadhu (k−1)-subset L(k−1)-la illa-na c-a thookku</pre>`;
const C3_ROWS = (en) => `<table class="t mini"><tr><th>${en ? 'Joined from' : 'Join panna jodi'}</th><th>${en ? 'Candidate' : 'Candidate'}</th><th>${en ? '2-subsets' : '2-subsets'}</th><th>${en ? 'Result' : 'Mudivu'}</th></tr>${LV[2].joined.map(c => { const p = LV[2].pruned.find(x => keyOf(x.c) === keyOf(c)); const subs = combos(c, 2).map(s => p && p.bad.some(b => keyOf(b) === keyOf(s)) ? `<b style="color:var(--red)">${showSet(s)} ✗</b>` : `${showSet(s)} ✓`).join(' '); const cnt = p ? '' : supOf(c, HK); return `<tr><td>${showSet(c.slice(0, 2))} + ${showSet([c[0], c[2]])}</td><td><b>${showSet(c)}</b></td><td>${subs}</td><td>${p ? `<b style="color:var(--red)">${en ? 'pruned (not counted)' : 'prune (count illa)'}</b>` : `<b style="color:var(--acc)">${en ? 'kept → σ = ' : 'vechukko → σ = '}${cnt}</b>`}</td></tr>`; }).join('')}</table>`;
const RULE_ROWS = (en) => `<table class="t mini"><tr><th>${en ? 'Rule' : 'Rule'}</th><th>σ(X)</th><th>σ(A)</th><th>${en ? 'Confidence' : 'Confidence'}</th><th>≥ 70%?</th></tr>${rulesOf(['I1', 'I2', 'I5'], HK, 0.7).map(r => `<tr><td>${showSet(r.A)} ⇒ ${showSet(r.B)}</td><td>${r.nX}</td><td>${r.nA}</td><td>${r.nX}/${r.nA} = ${pct(r.conf)}</td><td>${r.ok ? `<b style="color:var(--acc)">✓ ${en ? 'strong' : 'strong'}</b>` : '<b style="color:var(--red)">✗</b>'}</td></tr>`).join('')}</table>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'The shop data, and the words of this topic', b: `
    <p class="big">Our worked example is the classic table of Han and Kamber: <b>9 transactions</b> (bills) over <b>5 items</b> I1 … I5, with <b>minimum support count = 2</b>.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${DB_TABLE}</div>
    <div class="glossary">
      <div><b>Transaction t</b>One bill: the set of items bought together (T100 = {I1, I2, I5}).</div>
      <div><b>Itemset, k-itemset</b>Any group of items; a k-itemset has k items ({I1, I2} is a 2-itemset).</div>
      <div><b>Support count σ(X)</b>How many transactions contain <b>all</b> items of X. σ({I1, I2}) = 4.</div>
      <div><b>minsup</b>The smallest support count we care about (here 2).</div>
      <div><b>Frequent itemset</b>An itemset with σ(X) ≥ minsup. L<sub>k</sub> = all frequent k-itemsets.</div>
      <div><b>Candidate C<sub>k</sub></b>k-itemsets that <b>might</b> be frequent, so we count them.</div>
      <div><b>Join / Prune</b>Make C<sub>k</sub> from L<sub>k−1</sub> / remove a candidate with a rare subset.</div>
      <div><b>Scan</b>One pass over all transactions to count supports.</div>
      <div><b>Strong rule</b>A rule A ⇒ B with support ≥ minsup and confidence ≥ minconf.</div>
    </div></div>
    <div class="remember"><b>Our goal:</b> find <b>every</b> frequent itemset of this table by hand, level by level, counting as few candidates as possible; then write the strong rules, and do the same in Python.</div>`,
    tb: `
    <p class="big">Namma worked example Han, Kamber-oda classic table: <b>9 transactions</b> (bills), <b>5 items</b> I1 … I5, <b>minimum support count = 2</b>.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${DB_TABLE_TG}</div>
    <div class="glossary">
      <div><b>Transaction t</b>Oru bill: serndhu vaangina items-oda set (T100 = {I1, I2, I5}).</div>
      <div><b>Itemset, k-itemset</b>Endha items group-um; k-itemset-la k items ({I1, I2} oru 2-itemset).</div>
      <div><b>Support count σ(X)</b>X-oda <b>ella</b> items-um irukura transactions ennikkai. σ({I1, I2}) = 4.</div>
      <div><b>minsup</b>Naama kavanikkura minimum support count (inga 2).</div>
      <div><b>Frequent itemset</b>σ(X) ≥ minsup irukura itemset. L<sub>k</sub> = ella frequent k-itemsets.</div>
      <div><b>Candidate C<sub>k</sub></b>Frequent-aa <b>irukkalaam</b> nu nenaikkura k-itemsets; avangala count pannrom.</div>
      <div><b>Join / Prune</b>L<sub>k−1</sub>-la irundhu C<sub>k</sub> pannu / rare subset irukura candidate-a thookku.</div>
      <div><b>Scan</b>Supports count panna ella transactions-ayum oru thadava paakkuradhu.</div>
      <div><b>Strong rule</b>Support ≥ minsup, confidence ≥ minconf irukura rule A ⇒ B.</div>
    </div></div>
    <div class="remember"><b>Namma goal:</b> indha table-oda <b>ella</b> frequent itemsets-ayum kaila level by level kandupidikkanum, mudinja alavu kammi candidates count panni; appuram strong rules ezhudhanum, adhe Python-la-um pannanum.</div>`,
    help: { say: 'The support count of an itemset is found by going down the table and counting the bills that contain every item of it. An itemset is frequent when that count reaches minsup.',
      words: [['Support count σ(X)', L2s('number of transactions that contain every item of X', 'X-oda ella items-um irukura transactions ennikkai')], ['Relative support', L2s('σ(X) ÷ number of transactions, often given as a percentage', 'σ(X) ÷ transactions ennikkai, perumbaalum percentage-aa')], ['Frequent', L2s('σ(X) ≥ minsup', 'σ(X) ≥ minsup')]],
      symbols: [[T('D'), L2s('the database: the list of transactions', 'database: transactions list'), '9 bills'], [T(R`\sigma(X)`), L2s('support count of itemset X', 'itemset X-oda support count'), R`σ({I1, I2}) = 4`], [T(R`L_k`), L2s('the frequent k-itemsets', 'frequent k-itemsets'), 'L1 … L3'], [T(R`C_k`), L2s('the candidate k-itemsets (to be counted)', 'candidate k-itemsets (count panna vendiyadhu)'), 'C1 … C4']],
      steps: [['σ({I1}): I1 is in T100, T400, T500, T700, T800, T900.', R`\sigma(\{I1\}) = 6`], ['σ({I1, I2}): both in T100, T400, T800, T900.', R`\sigma(\{I1, I2\}) = 4`], ['σ({I1, I2, I5}): all three in T100, T800.', R`\sigma(\{I1, I2, I5\}) = 2`], ['Relative support of {I1, I2, I5}.', R`\tfrac{2}{9} = 0.222 = 22.2\%`], ['Frequent? Compare with minsup = 2.', R`2 \ge 2 \Rightarrow \text{frequent}`]],
      answer: 'σ({I1}) = 6, σ({I1, I2}) = 4, σ({I1, I2, I5}) = 2 (22.2%): all three are frequent.',
      tg: { say: 'Oru itemset-oda support count kandupidikka table-la keezha ponga, adhoda ella items-um irukura bills-a ennunga. Andha count minsup-a thottaa itemset frequent.',
        steps: ['σ({I1}): I1 T100, T400, T500, T700, T800, T900-la irukku.', 'σ({I1, I2}): rendum T100, T400, T800, T900-la.', 'σ({I1, I2, I5}): moonum T100, T800-la.', '{I1, I2, I5}-oda relative support.', 'Frequent-aa? minsup = 2-oda compare pannunga.'],
        answer: 'σ({I1}) = 6, σ({I1, I2}) = 4, σ({I1, I2, I5}) = 2 (22.2%): moonum frequent.' } },
    check: { q: 'What is σ({I2, I3}) in the table?', opts: ['4', '6', '2'], ans: 0,
      why: 'I2 and I3 are together in T300, T600, T800 and T900: 4 transactions.', hint: 'Go down the table and count the rows that have both I2 and I3.',
      tg: { q: 'Table-la σ({I2, I3}) enna?', why: 'I2, I3 serndhu T300, T600, T800, T900-la irukku: 4 transactions.', hint: 'Table-la keezha ponga, I2-um I3-um irukura rows-a ennunga.' } } },

  { k: 'New word', t: 'The Apriori principle: every subset of a frequent itemset is frequent', b: `
    ${wordBox('Apriori principle (anti-monotone support)', 'A group can never be bought more often than a smaller group inside it. So: if a group is frequent, every part of it is frequent; if a part is rare, every bigger group containing it is rare.', `${T(R`X \subseteq Y \Rightarrow \sigma(Y) \le \sigma(X)`)}. Equivalently: ${T(R`X \text{ infrequent} \Rightarrow \text{every } Y \supseteq X \text{ infrequent}`)}.`, 'Apriori uses it to <b>prune</b>: a candidate with even one rare subset is removed <b>before</b> counting, so most of the 2<sup>d</sup> − 1 itemsets are never counted.', { plain: 'Oru group, adhukkulla irukura chinna group-a vida adhigamaa vaangapada mudiyaadhu. So: group frequent-na, adhoda ovvoru part-um frequent; oru part rare-na, adha contain pannura ovvoru periya group-um rare.', ml: 'Apriori idha <b>prune</b> panna use pannum: oru rare subset irundhaale andha candidate count panradhukku <b>munnaadiye</b> remove aagum, so 2<sup>d</sup> − 1 itemsets-la perumbaalum count aagave aagaadhu.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the itemset lattice of I1 … I5 (31 boxes, one row per size); green = frequent, red = counted but rare, grey with a line = pruned without counting. <b>Left:</b> the working. <b>Right:</b> every number and where it comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> I1 … I5-oda itemset lattice (31 boxes, ovvoru size-kkum oru row); green = frequent, red = count panni rare, grey + line = count pannaama prune. <b>Left:</b> working. <b>Right:</b> ovvoru number-um enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="lattice"></div>`,
    help: { say: 'Bigger itemsets live in fewer transactions. So rare itemsets "infect" everything above them in the lattice, and Apriori never counts those.',
      words: [['Itemset lattice', L2s('all itemsets arranged by size; a line joins X and X ∪ {one item}', 'ella itemsets-um size-padi arrange; X-um X ∪ {oru item}-um line-aal inaikkapadum')], ['Superset', L2s('Y is a superset of X when Y contains every item of X', 'X-oda ella items-um Y-la irundhaa Y, X-oda superset')], ['Anti-monotone', L2s('goes down (or stays) when the set grows', 'set periyadhaagum bodhu kammi aagum (illa same-aa irukkum)')]],
      formula: [[R`X \subseteq Y \;\Rightarrow\; \sigma(Y) \le \sigma(X)`, L2s('support is anti-monotone', 'support anti-monotone')]],
      steps: [['Lattice of 5 items: rows of size 1 to 5.', R`5 + 10 + 10 + 5 + 1 = 31 = 2^5 - 1`], ['Along one chain, support only goes down.', R`\sigma(\{I1\}) = 6 \ge \sigma(\{I1,I2\}) = 4 \ge \sigma(\{I1,I2,I5\}) = 2 \ge \sigma(\{I1,I2,I3,I5\}) = 1`], ['{I3, I5} is rare (σ = 1). Its supersets of size 3:', R`\{I1,I3,I5\},\ \{I2,I3,I5\},\ \{I3,I4,I5\}`], ['All of them must be rare too, so they are skipped.', R`\sigma(\{I1,I3,I5\}) \le \sigma(\{I3,I5\}) = 1 < 2`], ['In the end Apriori counts only 17 of the 31 itemsets.', R`31 - 17 = 14 \text{ never counted}`]],
      answer: 'Rare itemsets make all their supersets rare; Apriori counts 17 of 31 itemsets on this table.',
      tg: { say: 'Periya itemsets kammi transactions-la dhaan irukkum. So rare itemsets lattice-la avangalukku mela irukura ellathaiyum "thottu" rare aakkum; Apriori avangala count pannave pannaadhu.',
        steps: ['5 items lattice: size 1 to 5 rows.', 'Oru chain-la support keezha dhaan pogum.', '{I3, I5} rare (σ = 1). Adhoda size-3 supersets:', 'Avanga ellam rare-aa dhaan irukkanum, so skip.', 'Kadaisila Apriori 31-la 17 itemsets mattum count pannum.'],
        answer: 'Rare itemsets adhoda ella supersets-ayum rare aakkum; indha table-la Apriori 31-la 17 itemsets mattum count pannum.' } },
    check: { q: '{I3, I5} has σ = 1 < 2. Which itemset can Apriori skip because of this?', opts: ['{I1, I3, I5}', '{I1, I2, I3}', '{I1, I2}'], ans: 0,
      why: '{I1, I3, I5} contains {I3, I5}, so its support is at most 1: it cannot be frequent. The other two do not contain {I3, I5}.', hint: 'Which option contains both I3 and I5?',
      tg: { q: '{I3, I5}-ku σ = 1 < 2. Idhanaala Apriori endha itemset-a skip pannalaam?', why: '{I1, I3, I5}-la {I3, I5} irukku, so adhoda support maximum 1: frequent aaga mudiyaadhu. Matha rendulayum {I3, I5} illa.', hint: 'Endha option-la I3-um I5-um rendum irukku?' } } },

  { k: 'Theory', t: 'Why is it true? A one-line proof', b: `
    <div class="fbox big">${T(R`X \subseteq Y \;\Rightarrow\; \{t : Y \subseteq t\} \subseteq \{t : X \subseteq t\} \;\Rightarrow\; \sigma(Y) \le \sigma(X)`)}</div>
    <p><b>In words:</b> every transaction that contains all of Y also contains all of X (X is inside Y). So the transactions counted for Y are some of the transactions counted for X, never more.</p>
    <table class="t"><tr><th>Form</th><th>Statement</th><th>How Apriori uses it</th></tr>
      <tr><td>Direct</td><td>If Y is frequent, every subset X of Y is frequent.</td><td>A frequent k-itemset is always built from frequent (k−1)-itemsets: <b>join</b> only L<sub>k−1</sub>.</td></tr>
      <tr><td>Contrapositive</td><td>If X is not frequent, no superset Y of X is frequent.</td><td>A candidate with a rare (k−1)-subset is dropped: <b>prune</b>.</td></tr></table>
    <div class="remember"><b>Anti-monotone</b> means: when the set grows, the value can only stay the same or go down. Support is anti-monotone; this one property is what makes Apriori work. (Confidence of rules is <b>not</b> anti-monotone in general; we will see a special case on slide 12.)</div>`,
    tb: `
    <div class="fbox big">${T(R`X \subseteq Y \;\Rightarrow\; \{t : Y \subseteq t\} \subseteq \{t : X \subseteq t\} \;\Rightarrow\; \sigma(Y) \le \sigma(X)`)}</div>
    <p><b>Vaarthaiyila:</b> Y muzhusaa irukura ovvoru transaction-layum X muzhusaa irukkum (X, Y-kulla irukku). So Y-ku count aagura transactions, X-ku count aagura transactions-la sila dhaan; adhigam illa.</p>
    <table class="t"><tr><th>Form</th><th>Statement</th><th>Apriori epdi use pannudhu</th></tr>
      <tr><td>Direct</td><td>Y frequent-na, Y-oda ovvoru subset X-um frequent.</td><td>Frequent k-itemset eppovum frequent (k−1)-itemsets-la irundhu dhaan varum: L<sub>k−1</sub>-a mattum <b>join</b> pannu.</td></tr>
      <tr><td>Contrapositive</td><td>X frequent illa-na, X-oda endha superset Y-um frequent illa.</td><td>Rare (k−1)-subset irukura candidate thookkapadum: <b>prune</b>.</td></tr></table>
    <div class="remember"><b>Anti-monotone</b> na: set periyadhaagum bodhu value same-aa irukkum illa keezha pogum. Support anti-monotone; indha oru property dhaan Apriori-a work panna vekkudhu. (Rules-oda confidence general-aa anti-monotone <b>illa</b>; oru special case slide 12-la paarpom.)</div>`,
    derive: { title: 'Proof that support is anti-monotone', steps: [
      ['Take two itemsets with X inside Y.', R`X \subseteq Y`],
      ['Take any transaction t that contains Y. Since X ⊆ Y ⊆ t:', R`Y \subseteq t \Rightarrow X \subseteq t`],
      ['So the set of transactions that contain Y is inside the set that contain X.', R`\{t \in D : Y \subseteq t\} \subseteq \{t \in D : X \subseteq t\}`],
      ['A subset never has more elements. Counting both sets:', R`\sigma(Y) \le \sigma(X)`],
      ['Contrapositive (used for pruning): if X is rare, then Y is rare.', R`\sigma(X) < \text{minsup} \Rightarrow \sigma(Y) \le \sigma(X) < \text{minsup}`]],
      tg: { title: 'Support anti-monotone nu proof', steps: [
        'X, Y-kulla irukura rendu itemsets edunga.',
        'Y irukura endha transaction t-ayum edunga. X ⊆ Y ⊆ t, so:',
        'So Y irukura transactions set, X irukura transactions set-kulla irukku.',
        'Subset-la eppovum adhiga elements irukkaadhu. Rendu set-ayum count panna:',
        'Contrapositive (prune-ku use aagudhu): X rare-na Y-um rare.'] } },
    help: { say: 'A transaction that has all of Y automatically has all of X, because X is a part of Y. So Y can be counted in at most as many transactions as X.',
      steps: [['X = {I1, I2}, Y = {I1, I2, I5}; transactions with Y:', R`\{T100, T800\}`], ['Transactions with X:', R`\{T100, T400, T800, T900\}`], ['The first list is inside the second.', R`\{T100, T800\} \subseteq \{T100, T400, T800, T900\}`], ['So the counts obey:', R`\sigma(Y) = 2 \le 4 = \sigma(X)`]],
      answer: 'σ(Y) ≤ σ(X) whenever X ⊆ Y; here 2 ≤ 4.',
      tg: { say: 'Y muzhusaa irukura transaction-la X thaanaave irukkum, yenna X, Y-oda oru part. So Y, X-a vida adhiga transactions-la count aaga mudiyaadhu.',
        steps: ['X = {I1, I2}, Y = {I1, I2, I5}; Y irukura transactions:', 'X irukura transactions:', 'First list rendaavadhu list-kulla irukku.', 'So counts:'],
        answer: 'X ⊆ Y-na eppovum σ(Y) ≤ σ(X); inga 2 ≤ 4.' } },
    check: { q: 'σ({I1, I2}) = 4. Which value is impossible for σ({I1, I2, I3})?', opts: ['2', '4', '5'], ans: 2,
      why: '{I1, I2, I3} contains {I1, I2}, so its support can be at most 4. 5 is impossible. (The real value is 2.)', hint: 'A superset can never have a larger support.',
      tg: { q: 'σ({I1, I2}) = 4. σ({I1, I2, I3})-ku endha value impossible?', why: '{I1, I2, I3}-la {I1, I2} irukku, so adhoda support maximum 4. 5 impossible. (Unmaiyaana value 2.)', hint: 'Superset-ku eppovum adhiga support vara mudiyaadhu.' } } },

  { k: 'The algorithm', t: 'Level by level: C1 → L1 → C2 → L2 → …', b: `
    ${PSEUDO_EN}
    <table class="t"><tr><th>Lines</th><th>What they do</th></tr>
      <tr><td>1 – 2</td><td>Level 1: count every single item in one scan; keep the frequent ones (L1).</td></tr>
      <tr><td>5</td><td><b>Candidate generation</b> from the previous level only: join, then prune. No database access.</td></tr>
      <tr><td>6 – 7</td><td><b>One scan</b> per level: every transaction adds 1 to each candidate it contains.</td></tr>
      <tr><td>8</td><td>Keep candidates with σ ≥ minsup.</td></tr>
      <tr><td>4</td><td>Stop when a level has no frequent itemset (then no candidate can be made).</td></tr></table>`,
    tb: `
    ${PSEUDO_TG}
    <table class="t"><tr><th>Lines</th><th>Enna pannudhu</th></tr>
      <tr><td>1 – 2</td><td>Level 1: oru scan-la ovvoru single item-ayum count pannu; frequent-aanadha vechukko (L1).</td></tr>
      <tr><td>5</td><td>Munnaadi level-la irundhu mattum <b>candidate generation</b>: join, appuram prune. Database-a thodave illa.</td></tr>
      <tr><td>6 – 7</td><td>Ovvoru level-kkum <b>oru scan</b>: ovvoru transaction-um adhula irukura ovvoru candidate-kkum 1 add pannum.</td></tr>
      <tr><td>8</td><td>σ ≥ minsup irukura candidates-a vechukko.</td></tr>
      <tr><td>4</td><td>Oru level-la frequent itemset onnum illa-na nirutthu (appo candidate panna mudiyaadhu).</td></tr></table>`,
    help: { say: 'Apriori climbs the lattice one row at a time. Each row costs one scan of the database, and the candidates of a row come only from the frequent itemsets of the row below.',
      words: [['Level-wise (breadth-first) search', L2s('finish all itemsets of size k before any of size k + 1', 'size k itemsets ellathaiyum mudichu appuram dhaan size k + 1')], ['Scan', L2s('one pass over every transaction', 'ella transactions-ayum oru thadava paakkuradhu')]],
      steps: [['Level 1 on our table: 5 candidates, all frequent.', R`|C_1| = 5,\ |L_1| = 5`], ['Level 2: 10 candidates, 6 frequent.', R`|C_2| = \binom{5}{2} = 10,\ |L_2| = 6`], ['Level 3: 6 joined, 4 pruned, 2 counted, 2 frequent.', R`|C_3| = 2,\ |L_3| = 2`], ['Level 4: 1 joined, 1 pruned, nothing to count: stop.', R`C_4 = \varnothing`], ['Scans and counts.', R`3 \text{ scans},\ 5 + 10 + 2 = 17 \text{ candidates counted}`]],
      answer: '3 scans, 17 candidates counted, 13 frequent itemsets (5 + 6 + 2).',
      tg: { say: 'Apriori lattice-la oru oru row-aa mela erum. Ovvoru row-kkum database-a oru scan; oru row-oda candidates keezha row-oda frequent itemsets-la irundhu mattum varum.',
        steps: ['Namma table-la Level 1: 5 candidates, ellam frequent.', 'Level 2: 10 candidates, 6 frequent.', 'Level 3: 6 join, 4 prune, 2 count, 2 frequent.', 'Level 4: 1 join, 1 prune, count panna onnum illa: stop.', 'Scans, counts.'],
        answer: '3 scans, 17 candidates count, 13 frequent itemsets (5 + 6 + 2).' } },
    check: { q: 'How many database scans does Apriori make on our 9 transactions (minsup 2)?', opts: ['3', '4', '31'], ans: 0,
      why: 'Scans happen for C1, C2 and C3. C4 is empty after pruning, so there is nothing to count and no fourth scan.', hint: 'A scan is needed only when the candidate list is not empty.',
      tg: { q: 'Namma 9 transactions-la (minsup 2) Apriori evlo database scans pannum?', why: 'C1, C2, C3-ku scans. Prune-ku appuram C4 empty, so count panna onnum illa, naalaavadhu scan illa.', hint: 'Candidate list empty illa-na mattum scan venum.' } } },

  { k: 'New word', t: 'Candidate generation: join, then prune', b: `
    ${wordBox('Self-join and prune (apriori_gen)', 'To make the k-item candidates, glue together two frequent (k−1)-item groups that agree on everything except their last item. Then throw away a glued group if any of its parts of size k−1 is not frequent.', `Keep items sorted. Join ${T(R`p, q \in L_{k-1}`)} when ${T(R`p_1 = q_1, \ldots, p_{k-2} = q_{k-2}`)} and ${T(R`p_{k-1} < q_{k-1}`)}: ${T(R`c = \{p_1, \ldots, p_{k-1}, q_{k-1}\}`)}. Prune ${T('c')} if ${T(R`\exists\, s \subset c,\ |s| = k-1,\ s \notin L_{k-1}`)}.`, 'Join makes sure every frequent k-itemset is generated exactly once (completeness, no duplicates); prune removes, without any scan, candidates that the Apriori principle proves rare.', { plain: 'k-item candidates panna, kadaisi item thavira ellathulayum same-aa irukura rendu frequent (k−1)-item groups-a ottunga. Appuram ottuna group-oda edhaavadhu k−1 size part frequent illa-na adha thookki podunga.', ml: 'Join ovvoru frequent k-itemset-um sariyaa oru thadava generate aaga vekkum (complete, duplicate illa); prune, Apriori principle rare nu prove pannura candidates-a scan illaama remove pannum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. We build C3 from L2 = {I1,I2}, {I1,I3}, {I1,I5}, {I2,I3}, {I2,I4}, {I2,I5}. <b>Top:</b> the pair being joined and the 2-subsets of the new candidate (✓ in L2, ✗ not in L2).', '<b>Play</b> illa <b>Next step</b> press pannunga. L2 = {I1,I2}, {I1,I3}, {I1,I5}, {I2,I3}, {I2,I4}, {I2,I5}-la irundhu C3 kattrom. <b>Mela:</b> join aagura jodi, pudhu candidate-oda 2-subsets (✓ L2-la irukku, ✗ L2-la illa).')}</p>
    <div class="anim" data-anim="joinprune"></div>`,
    help: { say: 'Join only pairs that share the first k − 2 items; the new candidate is the first itemset plus the last item of the second. Then check all its (k − 1)-subsets against the previous level.',
      words: [['Self-join', L2s('joining L(k−1) with itself', 'L(k−1)-a adhoda serthu join pannuradhu')], ['Prefix', L2s('the first k − 2 items of a sorted itemset', 'sorted itemset-oda modhal k − 2 items')], ['(k−1)-subset', L2s('the itemset with one item left out; a k-itemset has k of them', 'oru item vittutta itemset; k-itemset-ku k irukkum')]],
      steps: [['k = 3, so the prefix is the first 1 item. Pairs with prefix I1:', R`\{I1,I2\},\{I1,I3\},\{I1,I5\} \Rightarrow \{I1,I2,I3\},\{I1,I2,I5\},\{I1,I3,I5\}`], ['Pairs with prefix I2:', R`\{I2,I3\},\{I2,I4\},\{I2,I5\} \Rightarrow \{I2,I3,I4\},\{I2,I3,I5\},\{I2,I4,I5\}`], ['Prune {I1, I3, I5}: {I3, I5} is not in L2.', R`\{I3, I5\} \notin L_2`], ['Prune {I2, I3, I4}, {I2, I3, I5}, {I2, I4, I5}.', R`\{I3,I4\},\ \{I3,I5\},\ \{I4,I5\} \notin L_2`], ['What is left:', R`C_3 = \{\{I1,I2,I3\},\ \{I1,I2,I5\}\}`]],
      answer: 'Join gives 6 candidates, prune removes 4, C3 = {I1,I2,I3}, {I1,I2,I5}.',
      tg: { say: 'Modhal k − 2 items same-aa irukura jodigala mattum join pannunga; pudhu candidate = first itemset + rendaavadhu itemset-oda kadaisi item. Appuram adhoda ella (k − 1)-subsets-ayum munnaadi level-oda check pannunga.',
        steps: ['k = 3, so prefix = modhal 1 item. Prefix I1 irukura jodigal:', 'Prefix I2 irukura jodigal:', '{I1, I3, I5} prune: {I3, I5} L2-la illa.', '{I2, I3, I4}, {I2, I3, I5}, {I2, I4, I5} prune.', 'Meedhi irukuradhu:'],
        answer: 'Join 6 candidates kudukkum, prune 4-a remove pannum, C3 = {I1,I2,I3}, {I1,I2,I5}.' } },
    check: { q: 'For k = 3, which two 2-itemsets of L2 can be joined?', opts: ['{I1, I2} and {I1, I5}', '{I1, I2} and {I2, I5}', '{I1, I3} and {I2, I4}'], ans: 0,
      why: 'For k = 3 the first k − 2 = 1 item must be the same. {I1, I2} and {I1, I5} both start with I1, giving {I1, I2, I5}.', hint: 'Compare the first items of the two sorted pairs.',
      tg: { q: 'k = 3-ku L2-la endha rendu 2-itemsets-a join pannalaam?', why: 'k = 3-ku modhal k − 2 = 1 item same-aa irukkanum. {I1, I2}, {I1, I5} rendum I1-la start aagudhu, {I1, I2, I5} kidaikkum.', hint: 'Rendu sorted pairs-oda first items-a compare pannunga.' } } },

  { k: 'Worked example · level 1', t: 'C1 and L1: count every single item', b: `
    <div class="pickrow" style="align-items:flex-start"><div>${DB_TABLE}</div><div><p><b>C1</b> = every item. One scan of the 9 transactions counts each one:</p>${cTab(LV[0], 'C1 itemset', 'σ')}
    <p><b>L1</b> = items with σ ≥ 2: <b>all five</b> are frequent.</p></div></div>
    <div class="remember"><b>How to count fast by hand:</b> go down the table <b>once</b> and make a tally mark for each item in each row (this is exactly one scan). I1 appears in T100, T400, T500, T700, T800, T900: six marks.</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div>${DB_TABLE_TG}</div><div><p><b>C1</b> = ovvoru item-um. 9 transactions-a oru scan panni ovvonnaiyum count pannrom:</p>${cTab(LV[0], 'C1 itemset', 'σ')}
    <p><b>L1</b> = σ ≥ 2 irukura items: <b>anju-um</b> frequent.</p></div></div>
    <div class="remember"><b>Kaila fast-aa count panna:</b> table-la <b>oru thadava</b> keezha ponga, ovvoru row-la ovvoru item-kkum oru tally mark podunga (idhu sariyaa oru scan). I1 T100, T400, T500, T700, T800, T900-la varudhu: aaru marks.</div>`,
    help: { say: 'Level 1 is simply counting each item. Here every item reaches the minimum of 2, so L1 has all five items.',
      steps: [['I1: T100, T400, T500, T700, T800, T900.', R`\sigma(\{I1\}) = 6`], ['I2: T100, T200, T300, T400, T600, T800, T900.', R`\sigma(\{I2\}) = 7`], ['I3: T300, T500, T600, T700, T800, T900.', R`\sigma(\{I3\}) = 6`], ['I4: T200, T400. I5: T100, T800.', R`\sigma(\{I4\}) = \sigma(\{I5\}) = 2`], ['Check: the counts add up to the total number of items in all bills.', R`6 + 7 + 6 + 2 + 2 = 23`]],
      answer: 'L1 = {I1}:6, {I2}:7, {I3}:6, {I4}:2, {I5}:2.',
      tg: { say: 'Level 1 = ovvoru item-ayum count panradhu. Inga ovvoru item-um minimum 2-a thodudhu, so L1-la anju items-um.',
        steps: ['I1: T100, T400, T500, T700, T800, T900.', 'I2: T100, T200, T300, T400, T600, T800, T900.', 'I3: T300, T500, T600, T700, T800, T900.', 'I4: T200, T400. I5: T100, T800.', 'Check: counts ellam serthaa ella bills-la irukura items mottham.'],
        answer: 'L1 = {I1}:6, {I2}:7, {I3}:6, {I4}:2, {I5}:2.' } },
    check: { q: 'If minsup were 3 instead of 2, which items would leave L1?', opts: [['I4 and I5', 'I4, I5'], ['Only I4', 'I4 mattum'], ['None', 'Onnum illa']], ans: 0,
      why: 'I4 and I5 each have σ = 2 < 3. Every pair containing them would then be skipped at level 2.', hint: 'Look for counts below 3 in the C1 table.',
      tg: { q: 'minsup 2-ku badhila 3-na, endha items L1-la irundhu poidum?', why: 'I4, I5 rendukkum σ = 2 < 3. Appo avanga irukura ella pairs-um level 2-la skip aagum.', hint: 'C1 table-la 3-ku kammi counts-a paarunga.' } } },

  { k: 'Worked example · level 2', t: 'C2 and L2: all pairs of frequent items', b: `
    <p>Join L1 with itself (for k = 2 the prefix is empty, so every pair joins): ${T(R`|C_2| = \binom{5}{2} = 10`)}. Prune removes nothing, because both 1-subsets of each pair are in L1. One scan counts all 10:</p>
    <div class="pickrow" style="align-items:flex-start"><div>${cTab(LV[1], 'C2 itemset', 'σ')}</div><div>
    <p><b>L2</b> (6 itemsets): {I1,I2}:4, {I1,I3}:4, {I1,I5}:2, {I2,I3}:4, {I2,I4}:2, {I2,I5}:2.</p>
    <p><b>Rare</b> (4 itemsets): {I1,I4}:1, {I3,I4}:0, {I3,I5}:1, {I4,I5}:0. These four will prune level 3.</p></div></div>
    <div class="remember"><b>Counting a pair by hand:</b> a transaction adds 1 to {a, b} only if it contains <b>both</b> a and b. T800 = {I1, I2, I3, I5} adds 1 to six pairs at once: {I1,I2}, {I1,I3}, {I1,I5}, {I2,I3}, {I2,I5}, {I3,I5}.</div>`,
    tb: `
    <p>L1-a adhoda serthu join pannunga (k = 2-ku prefix empty, so ella jodiyum join aagum): ${T(R`|C_2| = \binom{5}{2} = 10`)}. Prune edhaiyum remove pannaadhu, yenna ovvoru pair-oda rendu 1-subsets-um L1-la irukku. Oru scan 10-aiyum count pannum:</p>
    <div class="pickrow" style="align-items:flex-start"><div>${cTab(LV[1], 'C2 itemset', 'σ')}</div><div>
    <p><b>L2</b> (6 itemsets): {I1,I2}:4, {I1,I3}:4, {I1,I5}:2, {I2,I3}:4, {I2,I4}:2, {I2,I5}:2.</p>
    <p><b>Rare</b> (4 itemsets): {I1,I4}:1, {I3,I4}:0, {I3,I5}:1, {I4,I5}:0. Indha naalu level 3-la prune pannum.</p></div></div>
    <div class="remember"><b>Kaila oru pair count panna:</b> oru transaction-la a, b <b>rendum</b> irundhaa mattum {a, b}-ku 1 add aagum. T800 = {I1, I2, I3, I5} ore neraththula aaru pairs-ku 1 add pannum: {I1,I2}, {I1,I3}, {I1,I5}, {I2,I3}, {I2,I5}, {I3,I5}.</div>`,
    help: { say: 'With five frequent items there are ten pairs. Count each pair by checking which bills have both items; keep the pairs that reach 2.',
      formula: [[R`|C_2| = \binom{|L_1|}{2} = \frac{|L_1|(|L_1| - 1)}{2}`, L2s('number of candidate pairs', 'candidate pairs ennikkai')]],
      steps: [['Number of candidates.', R`\binom{5}{2} = \frac{5 \times 4}{2} = 10`], ['{I1, I2}: T100, T400, T800, T900.', R`\sigma = 4`], ['{I1, I4}: only T400. {I3, I5}: only T800.', R`\sigma = 1 < 2`], ['{I3, I4} and {I4, I5}: no transaction.', R`\sigma = 0`], ['Keep the 6 pairs with σ ≥ 2.', R`|L_2| = 6`]],
      answer: 'L2 = {I1,I2}:4, {I1,I3}:4, {I1,I5}:2, {I2,I3}:4, {I2,I4}:2, {I2,I5}:2.',
      tg: { say: 'Anju frequent items-ku pathu pairs. Ovvoru pair-ayum, rendu items-um irukura bills-a paathu count pannunga; 2-a thodura pairs-a vechukkonga.',
        steps: ['Candidates ennikkai.', '{I1, I2}: T100, T400, T800, T900.', '{I1, I4}: T400 mattum. {I3, I5}: T800 mattum.', '{I3, I4}, {I4, I5}: endha transaction-um illa.', 'σ ≥ 2 irukura 6 pairs-a vechukko.'],
        answer: 'L2 = {I1,I2}:4, {I1,I3}:4, {I1,I5}:2, {I2,I3}:4, {I2,I4}:2, {I2,I5}:2.' } },
    check: { q: 'How many candidates are in C2 when L1 has 5 items?', opts: ['10', '25', '5'], ans: 0,
      why: 'C2 has one candidate for every unordered pair of frequent items: 5 × 4 / 2 = 10. {I1, I2} and {I2, I1} are the same itemset.', hint: 'Choose 2 out of 5, order does not matter.',
      tg: { q: 'L1-la 5 items irundhaa C2-la evlo candidates?', why: 'Frequent items-oda ovvoru unordered pair-kkum oru candidate: 5 × 4 / 2 = 10. {I1, I2}, {I2, I1} ore itemset.', hint: '5-la 2 choose pannunga, order mukkiyam illa.' } } },

  { k: 'Worked example · levels 3 and 4', t: 'C3: join, prune, count; then C4 is empty', b: `
    <p><b>Join</b> L2 with itself (pairs with the same first item) gives 6 candidates. <b>Prune</b> checks the three 2-subsets of each against L2:</p>
    ${C3_ROWS(true)}
    <p>Only 2 candidates are counted in the third scan: σ({I1,I2,I3}) = 2 (T800, T900) and σ({I1,I2,I5}) = 2 (T100, T800). Both are frequent: <b>L3 = {I1,I2,I3}, {I1,I2,I5}</b>.</p>
    <p><b>Level 4.</b> Join L3: {I1,I2,I3} and {I1,I2,I5} share the first two items → {I1,I2,I3,I5}. Prune: its subset {I1,I3,I5} is not in L3 (also {I2,I3,I5}) → removed. <b>C4 = ∅: stop.</b></p>
    <div class="remember"><b>Result:</b> 13 frequent itemsets = 5 (L1) + 6 (L2) + 2 (L3), found with 3 scans and only 17 counted candidates instead of 31.</div>`,
    tb: `
    <p>L2-a adhoda serthu <b>join</b> (first item same irukura jodigal) panna 6 candidates. <b>Prune</b> ovvonnoda moonu 2-subsets-ayum L2-oda check pannum:</p>
    ${C3_ROWS(false)}
    <p>Moonaavadhu scan-la 2 candidates mattum count aagum: σ({I1,I2,I3}) = 2 (T800, T900), σ({I1,I2,I5}) = 2 (T100, T800). Rendum frequent: <b>L3 = {I1,I2,I3}, {I1,I2,I5}</b>.</p>
    <p><b>Level 4.</b> L3 join: {I1,I2,I3}, {I1,I2,I5} modhal rendu items same → {I1,I2,I3,I5}. Prune: adhoda subset {I1,I3,I5} L3-la illa ({I2,I3,I5}-um illa) → remove. <b>C4 = ∅: stop.</b></p>
    <div class="remember"><b>Result:</b> 13 frequent itemsets = 5 (L1) + 6 (L2) + 2 (L3); 3 scans, 31-ku badhila 17 candidates mattum count.</div>`,
    help: { say: 'Level 3 shows the power of pruning: 6 candidates are made, but 4 have a rare 2-subset and are dropped without counting. At level 4 the only candidate is pruned too, so the algorithm stops.',
      symbols: [[T(R`C_3`), L2s('candidates of size 3 after the prune', 'prune-ku appuram size-3 candidates'), '{I1,I2,I3}, {I1,I2,I5}'], [T(R`L_3`), L2s('frequent 3-itemsets', 'frequent 3-itemsets'), 'same two, σ = 2 each'], [T(R`C_4`), L2s('candidates of size 4', 'size-4 candidates'), '∅ (pruned)']],
      steps: [['Join (first item equal): 3 from prefix I1, 3 from prefix I2.', R`6 \text{ joined}`], ['Prune: each of these has a rare 2-subset.', R`\{I1,I3,I5\},\{I2,I3,I4\},\{I2,I3,I5\},\{I2,I4,I5\}`], ['Count the 2 survivors in scan 3.', R`\sigma(\{I1,I2,I3\}) = 2,\ \sigma(\{I1,I2,I5\}) = 2`], ['Join L3 → {I1,I2,I3,I5}; prune it.', R`\{I1,I3,I5\} \notin L_3 \Rightarrow C_4 = \varnothing`], ['Total frequent itemsets.', R`5 + 6 + 2 = 13`]],
      answer: 'L3 = {I1,I2,I3}:2, {I1,I2,I5}:2; C4 = ∅; 13 frequent itemsets in all.',
      tg: { say: 'Level 3 prune-oda sakthiya kaattudhu: 6 candidates varum, aana 4-ku rare 2-subset irukku, count pannaama thookkapadum. Level 4-la ore candidate-um prune aagum, so algorithm nikkum.',
        steps: ['Join (first item same): prefix I1-la 3, prefix I2-la 3.', 'Prune: ivanga ovvonnukkum oru rare 2-subset irukku.', 'Scan 3-la meedhi 2-a count pannu.', 'L3 join → {I1,I2,I3,I5}; adha prune pannu.', 'Mottha frequent itemsets.'],
        answer: 'L3 = {I1,I2,I3}:2, {I1,I2,I5}:2; C4 = ∅; mottham 13 frequent itemsets.' } },
    check: { q: 'Why is {I2, I3, I4} removed from C3?', opts: [['Its subset {I3, I4} is not in L2', 'Adhoda subset {I3, I4} L2-la illa'], ['Its support count is 1', 'Adhoda support count 1'], ['I4 is not frequent', 'I4 frequent illa']], ans: 0,
      why: 'It is pruned before counting: {I3, I4} has σ = 0, so it is not in L2, and by the Apriori principle {I2, I3, I4} cannot be frequent. I4 itself is frequent (σ = 2).', hint: 'Pruning happens before the scan, using only L2.',
      tg: { q: '{I2, I3, I4} yen C3-la irundhu remove aagudhu?', why: 'Count-ku munnaadiye prune aagudhu: {I3, I4}-ku σ = 0, so L2-la illa; Apriori principle-padi {I2, I3, I4} frequent aaga mudiyaadhu. I4 thaniyaa frequent dhaan (σ = 2).', hint: 'Prune scan-ku munnaadi, L2-a mattum vechu nadakkum.' } } },

  { k: 'The whole run', t: 'Watch Apriori climb the levels', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the candidate table of the current level (green = frequent, red = rare, grey = pruned before counting) and the frequent itemsets found so far. <b>Left:</b> the level-wise steps. <b>Right:</b> sizes, scans and where every number comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> ippo irukura level-oda candidate table (green = frequent, red = rare, grey = count-ku munnaadi prune), ippo varaikkum kidaicha frequent itemsets. <b>Left:</b> level-wise steps. <b>Right:</b> sizes, scans, ovvoru number-um enga irundhu.')}</p>
    <div class="anim" data-anim="levels"></div>`,
    help: { say: 'The run alternates two moves: make candidates from the last level (no scan), then count them (one scan) and keep the frequent ones.',
      steps: [['Scan 1: C1 (5) → L1 (5).', R`|C_1| = 5,\ |L_1| = 5`], ['Join L1 → C2 (10); scan 2 → L2 (6).', R`|C_2| = 10,\ |L_2| = 6`], ['Join L2 → 6, prune 4 → C3 (2); scan 3 → L3 (2).', R`|C_3| = 2,\ |L_3| = 2`], ['Join L3 → 1, prune 1 → C4 empty: stop.', R`C_4 = \varnothing`], ['Compare with brute force.', R`17 \text{ counted vs } 2^5 - 1 = 31`]],
      answer: '13 frequent itemsets; 17 candidates counted in 3 scans.',
      tg: { say: 'Run rendu moves-a maari maari pannum: kadaisi level-la irundhu candidates pannu (scan illa), appuram avangala count pannu (oru scan), frequent-aanadha vechukko.',
        steps: ['Scan 1: C1 (5) → L1 (5).', 'L1 join → C2 (10); scan 2 → L2 (6).', 'L2 join → 6, prune 4 → C3 (2); scan 3 → L3 (2).', 'L3 join → 1, prune 1 → C4 empty: stop.', 'Brute force-oda compare.'],
        answer: '13 frequent itemsets; 3 scans-la 17 candidates count.' } },
    check: { q: 'How many itemsets did Apriori count (find the support of) in all?', opts: ['17', '31', '13'], ans: 0,
      why: 'It counted C1 (5) + C2 (10) + C3 (2) = 17. 31 is every possible itemset (brute force); 13 is the number that turned out frequent.', hint: 'Add the sizes of the candidate sets that were scanned.',
      tg: { q: 'Mottham evlo itemsets-ku Apriori support count pannuchu?', why: 'C1 (5) + C2 (10) + C3 (2) = 17 count pannuchu. 31 = ella possible itemsets (brute force); 13 = frequent-aa vandhadhu.', hint: 'Scan aana candidate sets-oda sizes-a add pannunga.' } } },

  { k: 'Rules', t: 'From frequent itemsets to strong rules', b: `
    <div class="fbox">${T(R`\text{for every frequent } X,\ \text{every } \varnothing \ne A \subset X:\quad A \Rightarrow X - A \ \text{ is strong if } \ \frac{\sigma(X)}{\sigma(A)} \ge \text{minconf}`)}</div>
    <p>Every subset of a frequent X is frequent (Apriori principle), so its support is <b>already stored</b>: rule generation needs <b>no new scan</b>. A k-itemset gives ${T(R`2^k - 2`)} rules. For X = {I1, I2, I5} (σ = 2) and minconf = 70%:</p>
    ${RULE_ROWS(true)}
    <p><b>3 strong rules</b>: {I5} ⇒ {I1, I2}, {I1, I5} ⇒ {I2}, {I2, I5} ⇒ {I1}. Every rule from X has the same support (2/9 = 22.2%) because it uses the same items.</p>`,
    tb: `
    <div class="fbox">${T(R`\text{for every frequent } X,\ \text{every } \varnothing \ne A \subset X:\quad A \Rightarrow X - A \ \text{ is strong if } \ \frac{\sigma(X)}{\sigma(A)} \ge \text{minconf}`)}</div>
    <p>Frequent X-oda ovvoru subset-um frequent (Apriori principle), so adhoda support <b>already store aagirukku</b>: rule generation-ku <b>pudhu scan venaam</b>. Oru k-itemset ${T(R`2^k - 2`)} rules kudukkum. X = {I1, I2, I5} (σ = 2), minconf = 70%-ku:</p>
    ${RULE_ROWS(false)}
    <p><b>3 strong rules</b>: {I5} ⇒ {I1, I2}, {I1, I5} ⇒ {I2}, {I2, I5} ⇒ {I1}. X-la irundhu vara ovvoru rule-kkum ore support (2/9 = 22.2%), yenna ore items.</p>`,
    help: { say: 'Pick a frequent itemset, split it into a left side A and a right side B in every possible way, and keep the splits whose confidence σ(X) / σ(A) reaches minconf.',
      formula: [[R`\text{conf}(A \Rightarrow B) = \frac{\sigma(A \cup B)}{\sigma(A)}`, L2s('confidence from support counts', 'support counts-la irundhu confidence')], [R`\#\text{rules from a } k\text{-itemset} = 2^k - 2`, L2s('all subsets except ∅ and X itself', '∅, X thavira ella subsets')]],
      steps: [['Non-empty proper subsets of {I1, I2, I5}.', R`2^3 - 2 = 6`], ['{I1} ⇒ {I2, I5}, {I2} ⇒ {I1, I5}.', R`\tfrac26 = 33.3\%,\quad \tfrac27 = 28.6\%`], ['{I5} ⇒ {I1, I2}.', R`\tfrac22 = 100\%`], ['{I1, I2} ⇒ {I5}.', R`\tfrac24 = 50\%`], ['{I1, I5} ⇒ {I2}, {I2, I5} ⇒ {I1}.', R`\tfrac22 = 100\%,\quad \tfrac22 = 100\%`]],
      answer: '3 strong rules at minconf 70%: I5 ⇒ I1∧I2, I1∧I5 ⇒ I2, I2∧I5 ⇒ I1 (all 100%).',
      tg: { say: 'Oru frequent itemset edunga, adha left side A, right side B-aa ella vazhiyilum piringa; confidence σ(X) / σ(A) minconf-a thodura splits-a vechukkonga.',
        steps: ['{I1, I2, I5}-oda non-empty proper subsets.', '{I1} ⇒ {I2, I5}, {I2} ⇒ {I1, I5}.', '{I5} ⇒ {I1, I2}.', '{I1, I2} ⇒ {I5}.', '{I1, I5} ⇒ {I2}, {I2, I5} ⇒ {I1}.'],
        answer: 'minconf 70%-la 3 strong rules: I5 ⇒ I1∧I2, I1∧I5 ⇒ I2, I2∧I5 ⇒ I1 (ellam 100%).' } },
    check: { q: 'What is the confidence of {I1, I2} ⇒ {I5}?', opts: ['50%', '100%', '22.2%'], ans: 0,
      why: 'conf = σ({I1, I2, I5}) / σ({I1, I2}) = 2 / 4 = 50%. 22.2% is the support of the rule (2 / 9); 100% is {I5} ⇒ {I1, I2}.', hint: 'Divide by the support of the left side.',
      tg: { q: '{I1, I2} ⇒ {I5}-oda confidence enna?', why: 'conf = σ({I1, I2, I5}) / σ({I1, I2}) = 2 / 4 = 50%. 22.2% rule-oda support (2 / 9); 100% {I5} ⇒ {I1, I2}-ku.', hint: 'Left side-oda support-aal divide pannunga.' } } },

  { k: 'Theory', t: 'A second Apriori trick: pruning rules', b: `
    <p>For the <b>same</b> frequent itemset X, move items from the left side to the right side. The left side A gets smaller, so σ(A) gets bigger (or stays), and the confidence σ(X) / σ(A) gets smaller (or stays):</p>
    <div class="fbox">${T(R`A' \subseteq A \subset X \;\Rightarrow\; \sigma(A') \ge \sigma(A) \;\Rightarrow\; \text{conf}(A' \Rightarrow X - A') \le \text{conf}(A \Rightarrow X - A)`)}</div>
    <p>So confidence is <b>anti-monotone in the consequent</b> (for one X). If {I1, I2} ⇒ {I5} fails minconf (50% &lt; 70%), every rule from X whose right side contains {I5} and more items fails too: {I1} ⇒ {I2, I5} (33.3%) and {I2} ⇒ {I1, I5} (28.6%) need not be checked.</p>
    <table class="t"><tr><th>Right side size 1</th><th>conf</th><th>Right side size 2</th><th>conf</th></tr>
      <tr><td>{I1, I5} ⇒ {I2}</td><td>100%</td><td>{I5} ⇒ {I1, I2}</td><td>100% (≤ 100% ✓)</td></tr>
      <tr><td>{I1, I2} ⇒ {I5}</td><td><b style="color:var(--red)">50%</b></td><td>{I1} ⇒ {I2, I5}, {I2} ⇒ {I1, I5}</td><td>33.3%, 28.6% (≤ 50% ✓)</td></tr></table>
    <div class="remember"><b>Careful:</b> this works only inside <b>one</b> itemset X. Across different itemsets confidence is not anti-monotone: {I1} ⇒ {I2} has 66.7% but {I1, I5} ⇒ {I2} has 100%.</div>`,
    tb: `
    <p><b>Ore</b> frequent itemset X-kulla, items-a left side-la irundhu right side-ku nagatthunga. Left side A chinnadhaagum, so σ(A) periyadhaagum (illa same), confidence σ(X) / σ(A) chinnadhaagum (illa same):</p>
    <div class="fbox">${T(R`A' \subseteq A \subset X \;\Rightarrow\; \sigma(A') \ge \sigma(A) \;\Rightarrow\; \text{conf}(A' \Rightarrow X - A') \le \text{conf}(A \Rightarrow X - A)`)}</div>
    <p>So confidence <b>consequent-la anti-monotone</b> (oru X-kku). {I1, I2} ⇒ {I5} minconf-la fail aanaa (50% &lt; 70%), right side-la {I5} + innum items irukura X-oda ovvoru rule-um fail: {I1} ⇒ {I2, I5} (33.3%), {I2} ⇒ {I1, I5} (28.6%) check panna vendaam.</p>
    <table class="t"><tr><th>Right side size 1</th><th>conf</th><th>Right side size 2</th><th>conf</th></tr>
      <tr><td>{I1, I5} ⇒ {I2}</td><td>100%</td><td>{I5} ⇒ {I1, I2}</td><td>100% (≤ 100% ✓)</td></tr>
      <tr><td>{I1, I2} ⇒ {I5}</td><td><b style="color:var(--red)">50%</b></td><td>{I1} ⇒ {I2, I5}, {I2} ⇒ {I1, I5}</td><td>33.3%, 28.6% (≤ 50% ✓)</td></tr></table>
    <div class="remember"><b>Gavanam:</b> idhu <b>oru</b> itemset X-kulla mattum dhaan work aagum. Vera vera itemsets-la confidence anti-monotone illa: {I1} ⇒ {I2}-ku 66.7%, aana {I1, I5} ⇒ {I2}-ku 100%.</div>`,
    derive: { title: 'Why moving items to the right lowers confidence', steps: [
      ['Fix a frequent itemset X and two left sides, one inside the other.', R`A' \subseteq A \subset X`],
      ['Support is anti-monotone (slide 4):', R`\sigma(A') \ge \sigma(A)`],
      ['Both rules use the same numerator σ(X):', R`\text{conf}(A' \Rightarrow X - A') = \frac{\sigma(X)}{\sigma(A')},\quad \text{conf}(A \Rightarrow X - A) = \frac{\sigma(X)}{\sigma(A)}`],
      ['Same numerator, bigger denominator → smaller fraction.', R`\frac{\sigma(X)}{\sigma(A')} \le \frac{\sigma(X)}{\sigma(A)}`],
      ['Example with X = {I1, I2, I5}, A = {I1, I2}, A′ = {I1}:', R`\tfrac26 = 0.333 \le \tfrac24 = 0.5`]],
      tg: { title: 'Right side-ku items nagatthuna confidence yen korayudhu', steps: [
        'Oru frequent itemset X, onnukkulla onnu irukura rendu left sides edunga.',
        'Support anti-monotone (slide 4):',
        'Rendu rules-kkum ore numerator σ(X):',
        'Ore numerator, periya denominator → chinna fraction.',
        'X = {I1, I2, I5}, A = {I1, I2}, A′ = {I1} oda example:'] } },
    help: { say: 'Inside one frequent itemset, a rule with a smaller left side (bigger right side) can never have higher confidence. So rules can be generated level by level on the right side, and a failed rule prunes all rules with bigger right sides that contain its right side.',
      steps: [['Rules of X = {I1, I2, I5} with a 1-item right side.', R`\{I2,I5\} \Rightarrow I1:\ 100\%,\ \{I1,I5\} \Rightarrow I2:\ 100\%,\ \{I1,I2\} \Rightarrow I5:\ 50\%`], ['{I1, I2} ⇒ {I5} fails 70%, so every right side containing I5 with 2 items is skipped.', R`\{I1\} \Rightarrow \{I2, I5\},\ \{I2\} \Rightarrow \{I1, I5\}`], ['Only {I1, I2} as a right side remains to check.', R`\{I5\} \Rightarrow \{I1, I2\}:\ \tfrac22 = 100\%`], ['Checked 4 rules instead of 6, same answer.', R`3 \text{ strong rules}`]],
      answer: 'Rule pruning: 4 of the 6 confidences were needed; the 3 strong rules are unchanged.',
      tg: { say: 'Oru frequent itemset-kulla, chinna left side (periya right side) rule-ku eppovum adhiga confidence vara mudiyaadhu. So rules-a right side-la level by level generate pannalaam; fail aana rule, adhoda right side-a contain pannura periya right side rules ellathaiyum prune pannum.',
        steps: ['X = {I1, I2, I5}-oda 1-item right side rules.', '{I1, I2} ⇒ {I5} 70%-la fail, so I5 irukura 2-item right sides ellam skip.', 'Right side-aa {I1, I2} mattum check panna meedhi.', '6-ku badhila 4 rules check, adhe answer.'],
        answer: 'Rule pruning: 6-la 4 confidences dhaan venum; 3 strong rules maaradhu.' } },
    check: { q: '{I1, I2} ⇒ {I5} has confidence 50% < 70%. Without computing, which rule must also fail?', opts: ['{I1} ⇒ {I2, I5}', '{I1, I5} ⇒ {I2}', '{I5} ⇒ {I1, I2}'], ans: 0,
      why: '{I1} ⇒ {I2, I5} comes from the same X, its left side {I1} is inside {I1, I2}, so its confidence is at most 50%. The other two have left sides that are not inside {I1, I2}.', hint: 'Look for a left side that is a subset of {I1, I2}.',
      tg: { q: '{I1, I2} ⇒ {I5}-ku confidence 50% < 70%. Calculate pannaama, endha rule-um fail aaganum?', why: '{I1} ⇒ {I2, I5} adhe X-la irundhu varudhu, adhoda left side {I1}, {I1, I2}-kulla irukku, so confidence maximum 50%. Matha rendoda left sides {I1, I2}-kulla illa.', hint: '{I1, I2}-oda subset-aa irukura left side-a paarunga.' } } },

  { k: 'Cost and improvements', t: 'Where Apriori is slow, and how people fix it', b: `
    <table class="t"><tr><th>Bottleneck</th><th>Why</th><th>Example</th></tr>
      <tr><td><b>Too many candidates</b></td><td>|C2| grows like m²/2 for m frequent items; long frequent itemsets have huge numbers of frequent subsets.</td><td>10<sup>4</sup> frequent items → 49,995,000 candidate pairs. A frequent 100-itemset has 2<sup>100</sup> − 1 ≈ 1.27 × 10<sup>30</sup> frequent subsets.</td></tr>
      <tr><td><b>Too many scans</b></td><td>One full pass over the database per level.</td><td>Longest frequent itemset of size 10 → about 10 scans of maybe crores of bills.</td></tr>
      <tr><td><b>Costly counting</b></td><td>Every transaction is matched against every candidate.</td><td>Real systems store C<sub>k</sub> in a hash tree to find the candidates inside t quickly.</td></tr></table>
    <p><b>Improvements (names you should know):</b></p>
    <ul class="pts">
      <li><b>Hash-based (DHP):</b> while scanning for L1, hash every pair of each transaction into buckets; a bucket with count &lt; minsup cannot hold a frequent pair → much smaller C2.</li>
      <li><b>Transaction reduction:</b> a transaction with no frequent k-itemset cannot help at level k + 1 → skip it later. Here at level 3 only the 4 bills with ≥ 3 items (T100, T400, T800, T900) can contain a 3-itemset.</li>
      <li><b>Partitioning:</b> split D into parts that fit in memory; an itemset frequent in D must be frequent in at least one part → only <b>2 scans</b>.</li>
      <li><b>Sampling:</b> mine a random sample with a lower minsup, then check on the full D (fast, may miss a few).</li>
      <li><b>FP-growth (preview):</b> compress D into an FP-tree in 2 scans and grow patterns from it with <b>no candidate generation</b> at all.</li>
    </ul>
    <div class="remember"><b>Next topic (25) · ECLAT:</b> store each item with the list of transactions that contain it (vertical format). Support = size of an intersection: I1 → {T100, T400, T500, T700, T800, T900}, I2 → {T100, T200, T300, T400, T600, T800, T900}; I1 ∩ I2 = {T100, T400, T800, T900} → σ({I1, I2}) = 4, with no database scan.</div>`,
    tb: `
    <table class="t"><tr><th>Bottleneck</th><th>Yen</th><th>Example</th></tr>
      <tr><td><b>Romba candidates</b></td><td>m frequent items-ku |C2| m²/2 maadhiri valarum; neelamaana frequent itemsets-ku romba frequent subsets.</td><td>10<sup>4</sup> frequent items → 49,995,000 candidate pairs. Oru frequent 100-itemset-ku 2<sup>100</sup> − 1 ≈ 1.27 × 10<sup>30</sup> frequent subsets.</td></tr>
      <tr><td><b>Romba scans</b></td><td>Ovvoru level-kkum database muzhusaa oru pass.</td><td>Periya frequent itemset size 10 → crores bills-la kittatthatta 10 scans.</td></tr>
      <tr><td><b>Count panna selavu</b></td><td>Ovvoru transaction-um ovvoru candidate-oda match aaganum.</td><td>Real systems C<sub>k</sub>-a hash tree-la vechu, t-kulla irukura candidates-a fast-aa kandupidikkum.</td></tr></table>
    <p><b>Improvements (theriyanum-na peru):</b></p>
    <ul class="pts">
      <li><b>Hash-based (DHP):</b> L1-ku scan pannum bodhe ovvoru transaction-oda ovvoru pair-ayum buckets-la hash pannu; count &lt; minsup irukura bucket-la frequent pair irukka mudiyaadhu → romba chinna C2.</li>
      <li><b>Transaction reduction:</b> frequent k-itemset illaadha transaction level k + 1-la help pannaadhu → appuram skip. Inga level 3-la ≥ 3 items irukura 4 bills (T100, T400, T800, T900) mattum dhaan 3-itemset vechirukka mudiyum.</li>
      <li><b>Partitioning:</b> D-a memory-la fit aagura parts-aa piringa; D-la frequent itemset kandippa oru part-laavadhu frequent → <b>2 scans</b> mattum.</li>
      <li><b>Sampling:</b> random sample-la kammi minsup-oda mine panni, full D-la check pannu (fast, sila miss aagalaam).</li>
      <li><b>FP-growth (preview):</b> D-a 2 scans-la FP-tree-aa compress panni, adhula irundhu patterns valarkkum; <b>candidate generation-e illa</b>.</li>
    </ul>
    <div class="remember"><b>Adutha topic (25) · ECLAT:</b> ovvoru item-ayum adhu irukura transactions list-oda store pannu (vertical format). Support = intersection size: I1 → {T100, T400, T500, T700, T800, T900}, I2 → {T100, T200, T300, T400, T600, T800, T900}; I1 ∩ I2 = {T100, T400, T800, T900} → σ({I1, I2}) = 4, database scan illaama.</div>`,
    help: { say: 'Apriori pays twice: it may create a huge number of candidates, and it reads the whole database once per level. The improvements either make fewer candidates, read less data, or avoid candidates completely.',
      steps: [['Candidate pairs for m frequent items.', R`|C_2| = \tfrac{m(m-1)}{2}`], ['For m = 10 000 items:', R`\tfrac{10^4 \times 9999}{2} = 49\,995\,000`], ['Subsets of one frequent 100-itemset (all frequent by the Apriori principle):', R`2^{100} - 1 \approx 1.27 \times 10^{30}`], ['Transaction reduction at level 3 on our table: bills with at least 3 items.', R`\{T100, T400, T800, T900\}:\ 4 \text{ of } 9`], ['ECLAT support by intersection.', R`|\text{tid}(I1) \cap \text{tid}(I2)| = |\{T100,T400,T800,T900\}| = 4`]],
      answer: 'Bottlenecks: candidates (m²/2 pairs) and scans (one per level). Fixes: hashing, transaction reduction, partitioning (2 scans), sampling, FP-growth (no candidates), ECLAT (TID-list intersections).',
      tg: { say: 'Apriori rendu thadava vela kodukkum: romba candidates pannalaam, ovvoru level-kkum database muzhusaa padikkum. Improvements kammi candidates pannum, kammi data padikkum, illa candidates-e illaama pannum.',
        steps: ['m frequent items-ku candidate pairs.', 'm = 10 000 items-ku:', 'Oru frequent 100-itemset-oda subsets (Apriori principle-padi ellam frequent):', 'Namma table-la level 3 transaction reduction: minimum 3 items irukura bills.', 'ECLAT intersection-aal support.'],
        answer: 'Bottlenecks: candidates (m²/2 pairs), scans (level-ku onnu). Fixes: hashing, transaction reduction, partitioning (2 scans), sampling, FP-growth (candidates illa), ECLAT (TID-list intersections).' } },
    check: { q: 'Which method finds frequent itemsets with no candidate generation at all?', opts: ['FP-growth', ['Hash-based (DHP)', 'Hash-based (DHP)'], ['Sampling', 'Sampling']], ans: 0,
      why: 'FP-growth compresses the database into an FP-tree and grows patterns from it directly. Hashing and sampling still generate and count candidates, only fewer of them.', hint: 'Which one replaces the join step completely?',
      tg: { q: 'Candidate generation-e illaama frequent itemsets kandupidikkura method edhu?', why: 'FP-growth database-a FP-tree-aa compress panni adhula irundhu nera patterns valarkkum. Hashing, sampling innum candidates generate panni count pannum, konjam kammiyaa.', hint: 'Endha method join step-a muzhusaa maathudhu?' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write / do</th><th>What happens</th><th>Fix</th></tr>
    <tr><td>Join on the first k−1 items: <code>a[:k-1] == b[:k-1]</code></td><td>Two different (k−1)-itemsets never agree on all k−1 items: C<sub>k</sub> is always empty.</td><td>Compare the first <b>k−2</b> items: <code>a[:k-2] == b[:k-2]</code></td></tr>
    <tr><td>Itemsets as <code>set</code> keys: <code>counts[{"I1","I2"}]</code></td><td><b>TypeError: unhashable type: 'set'</b></td><td>Use a sorted <code>tuple</code> (or <code>frozenset</code>) as the key</td></tr>
    <tr><td>Items not sorted inside an itemset</td><td>("I2","I1") and ("I1","I2") counted as different; join misses candidates.</td><td><code>tuple(sorted(...))</code> everywhere</td></tr>
    <tr><td>Prune with <code>combinations(c, k)</code></td><td>That is c itself, always "frequent": nothing is pruned.</td><td>Subsets of size <b>k − 1</b></td></tr>
    <tr><td><code>n &gt; minsup</code></td><td>Itemsets with exactly minsup are lost ({I4}, {I5}, {I1,I5} … here).</td><td><code>n &gt;= minsup</code></td></tr>
    <tr><td>Confidence ÷ σ(B) or ÷ N</td><td>Wrong rules: that is "reverse confidence" or support.</td><td><code>sup[X] / sup[A]</code>, A = left side</td></tr>
    <tr><td>By hand: counting a pruned candidate</td><td>Extra work; and an exam answer that does not show the prune loses marks.</td><td>List pruned candidates with the rare subset, then count only the rest</td></tr>
    <tr><td>Printing a <code>set</code> of items</td><td>Order changes from run to run: output does not match.</td><td><code>sorted(...)</code> before printing</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu / pannuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td>Modhal k−1 items-la join: <code>a[:k-1] == b[:k-1]</code></td><td>Rendu vera vera (k−1)-itemsets k−1 items-layum same-aa irukkave mudiyaadhu: C<sub>k</sub> eppovum empty.</td><td>Modhal <b>k−2</b> items compare: <code>a[:k-2] == b[:k-2]</code></td></tr>
    <tr><td>Itemsets-a <code>set</code> keys-aa: <code>counts[{"I1","I2"}]</code></td><td><b>TypeError: unhashable type: 'set'</b></td><td>Sorted <code>tuple</code> (illa <code>frozenset</code>) key-aa use pannunga</td></tr>
    <tr><td>Itemset-kulla items sort pannala</td><td>("I2","I1"), ("I1","I2") vera vera-aa count aagum; join candidates-a miss pannum.</td><td>Ellaa idathulayum <code>tuple(sorted(...))</code></td></tr>
    <tr><td><code>combinations(c, k)</code>-oda prune</td><td>Adhu c-ye dhaan, eppovum "frequent": edhuvum prune aagaadhu.</td><td>Size <b>k − 1</b> subsets</td></tr>
    <tr><td><code>n &gt; minsup</code></td><td>Sariyaa minsup irukura itemsets poidum (inga {I4}, {I5}, {I1,I5} …).</td><td><code>n &gt;= minsup</code></td></tr>
    <tr><td>Confidence ÷ σ(B) illa ÷ N</td><td>Thappaana rules: adhu "reverse confidence" illa support.</td><td><code>sup[X] / sup[A]</code>, A = left side</td></tr>
    <tr><td>Kaila: prune aana candidate-a count panradhu</td><td>Extra vela; prune kaattaadha exam answer-ku marks kora-yum.</td><td>Prune aana candidates-a rare subset-oda list pannunga, meedhiya mattum count</td></tr>
    <tr><td>Items-oda <code>set</code>-a print panradhu</td><td>Ovvoru run-layum order maarum: output match aagaadhu.</td><td>Print-ku munnaadi <code>sorted(...)</code></td></tr></table>`,
    help: { say: 'Most Apriori bugs break the join (wrong prefix length, unsorted items), the prune (wrong subset size), or the threshold (> instead of ≥).',
      steps: [['Join with k − 1 for k = 3: compare both items of each pair.', R`\{I1,I2\}[:2] = \{I1,I3\}[:2]\ ?\ \text{never for different pairs} \Rightarrow C_3 = \varnothing`], ['Correct join: compare only the first item.', R`I1 = I1 \Rightarrow \{I1, I2, I3\}`], ['Strict > with minsup 2 loses seven frequent itemsets.', R`\{I4\}, \{I5\}, \{I1,I5\}, \{I2,I4\}, \{I2,I5\}, \{I1,I2,I3\}, \{I1,I2,I5\}`], ['Wrong confidence for {I1, I2} ⇒ {I5}: dividing by σ({I5}).', R`\tfrac22 = 100\% \ne \tfrac24 = 50\%`]],
      answer: 'Join on k − 2 items, prune with (k − 1)-subsets, keep σ ≥ minsup, confidence = σ(X) / σ(A).',
      tg: { say: 'Perumbaalum Apriori bugs join (thappaana prefix length, sort pannaadha items), prune (thappaana subset size), illa threshold (≥-ku badhila >)-a udaikkum.',
        steps: ['k = 3-ku k − 1 vechu join: ovvoru pair-oda rendu items-ayum compare.', 'Correct join: first item mattum compare.', 'minsup 2-oda strict > ezhu frequent itemsets-a izhakkum.', '{I1, I2} ⇒ {I5}-ku thappaana confidence: σ({I5})-aal divide.'],
        answer: 'k − 2 items-la join, (k − 1)-subsets-oda prune, σ ≥ minsup vechukko, confidence = σ(X) / σ(A).' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace apriori_gen, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('We run <code>apriori_gen(L2, 3)</code> on the 6 frequent pairs of our table. <b>Left:</b> the code, the lit line runs now. <b>Top:</b> the sorted list <code>prev</code> with <code>a</code> and <code>b</code> marked, and C built so far. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', 'Namma table-oda 6 frequent pairs-la <code>apriori_gen(L2, 3)</code> run pannrom. <b>Left:</b> code, light aana line ippo run aagudhu. <b>Mela:</b> sorted list <code>prev</code>, <code>a</code>, <code>b</code> mark pannirukku, ippo varaikkum katna C. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The function sorts L2, tries every pair (i < j), joins the pairs with the same first item, and keeps a joined candidate only if all its 2-subsets are keys of L2.',
      symbols: [['<code>prev</code>', L2s('the frequent (k−1)-itemsets, sorted', 'sorted frequent (k−1)-itemsets'), '6 pairs'], ['<code>a, b</code>', L2s('the pair being compared (i &lt; j)', 'compare aagura jodi (i &lt; j)'), '(I1,I2), (I1,I3) …'], ['<code>a[:k-2]</code>', L2s('the prefix: first k − 2 items', 'prefix: modhal k − 2 items'), "('I1',)"], ['<code>c</code>', L2s('the joined candidate', 'join aana candidate'), "('I1','I2','I3')"], ['<code>C</code>', L2s('the candidates that survived the prune', 'prune-la thappicha candidates'), '2 at the end']],
      steps: [['15 pairs (i < j) are compared.', R`\binom{6}{2} = 15`], ['6 pairs share the first item and are joined.', R`3 \ (\text{prefix } I1) + 3 \ (\text{prefix } I2)`], ['For each joined c, combinations(c, 2) gives 3 subsets to look up.', R`6 \times 3 = 18 \text{ look-ups (at most)}`], ['2 candidates pass.', R`C_3 = [(I1,I2,I3),\ (I1,I2,I5)]`]],
      answer: "apriori_gen(L2, 3) returns [('I1', 'I2', 'I3'), ('I1', 'I2', 'I5')].",
      tg: { say: 'Function L2-a sort panni, ovvoru jodi (i < j)-ayum try panni, first item same irukura jodigala join pannum; join aana candidate-oda ella 2-subsets-um L2 keys-aa irundhaa mattum vechukkum.',
        steps: ['15 jodigal (i < j) compare aagum.', '6 jodigal first item share panni join aagum.', 'Join aana ovvoru c-kkum combinations(c, 2) 3 subsets kudukkum.', '2 candidates pass aagum.'],
        answer: "apriori_gen(L2, 3) [('I1', 'I2', 'I3'), ('I1', 'I2', 'I5')] return pannum." } } },
];

/* ---------- Maths lab ---------- */
const SWEEP = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(ms => { const r = aprioriJS(HK, ms); const by = [1, 2, 3, 4].map(k => [...r.freq.keys()].filter(x => x.split(',').length === k).length); return { ms, r, by, total: r.total, counted: r.counted, scans: r.scans }; });
const zoneOfMs = ms => ms <= 1 ? 'bad' : ms <= 4 ? 'ok' : ms <= 6 ? 'mid' : 'bad';
const pow2 = m => { if (m <= 30) return String(Math.pow(2, m) - 1); const e = m * Math.LOG10E * Math.LN2, ex = Math.floor(e); return `${(Math.pow(10, e - ex)).toFixed(2)} × 10^${ex}`; };
const pow2tex = m => { if (m <= 30) return String(Math.pow(2, m) - 1); const e = m * Math.LOG10E * Math.LN2, ex = Math.floor(e); return `${(Math.pow(10, e - ex)).toFixed(2)} \\times 10^{${ex}}`; };
const big = n => n.toLocaleString('en-IN');

const MATHLAB = [
  { t: 'minsup: how many itemsets survive?', tag: 'Choosing minsup',
    intro: { word: 'Minimum support (minsup)', plain: 'minsup is the bar an itemset must cross to be called frequent. A low bar lets almost everything through (too many itemsets, slow, mostly noise); a high bar lets almost nothing through (no interesting pattern).',
      maths: `${T(R`L = \{X : \sigma(X) \ge \text{minsup}\}`)}. Raising minsup can only <b>remove</b> itemsets: ${T(R`\text{minsup}_1 < \text{minsup}_2 \Rightarrow L(\text{minsup}_2) \subseteq L(\text{minsup}_1)`)}.`,
      ml: 'minsup is the main setting of every frequent-pattern library (mlxtend: <code>min_support</code>). In practice it is tuned until the number of itemsets is small enough to read but still shows real patterns.',
      eg: 'Our table: minsup 1 → 19 frequent itemsets, minsup 2 → 13, minsup 5 → only 3 single items, minsup 8 → none.',
      tg: { plain: 'Oru itemset frequent nu sollapada cross panna vendiya bar dhaan minsup. Bar kammi-na kittatthatta ellam ulla varum (romba itemsets, slow, perumbaalum noise); bar adhigam-na kittatthatta edhuvum varaadhu (interesting pattern illa).',
        maths: `${T(R`L = \{X : \sigma(X) \ge \text{minsup}\}`)}. minsup-a yetthuna itemsets <b>remove</b> mattum dhaan aagum: periya minsup-oda L, chinna minsup-oda L-kulla irukkum.`,
        ml: 'Ovvoru frequent-pattern library-layum minsup dhaan main setting (mlxtend: <code>min_support</code>). Practice-la, padikka mudiyura alavu chinna number of itemsets varum varaikkum, aana real patterns theriyura maadhiri tune pannuvaanga.',
        eg: 'Namma table: minsup 1 → 19 frequent itemsets, minsup 2 → 13, minsup 5 → 3 single items mattum, minsup 8 → onnum illa.' } },
    say: 'Move <b>minsup</b> (a support count on our 9 transactions). The graph shows how many itemsets are frequent (teal) and how many candidates Apriori had to count (blue) for every minsup; the table shows the sizes of L1, L2, L3, L4. Then take the tour.',
    say_tg: '<b>minsup</b>-a nagatthunga (namma 9 transactions-la support count). Ovvoru minsup-kkum evlo itemsets frequent (teal), Apriori evlo candidates count pannuchu (blue) nu graph kaattum; L1, L2, L3, L4 sizes table kaattum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('2 to 4: pairs and triples survive, a readable list', '2–4: pairs, triples thappikkum, padikka mudiyura list')}</span><span class="z-mid">⚠ ${L2('5 to 6: only single items survive', '5–6: single items mattum thappikkum')}</span><span class="z-bad">❌ ${L2('1: explosion (every itemset seen once) · 7 to 9: almost nothing', '1: explosion (oru thadava paatha ellam) · 7–9: kittatthatta onnum illa')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when minsup changes (impact table)', 'minsup maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: 0.5, x2: 1.5, color: '#c9403a', label: '❌' }, { x1: 1.5, x2: 4.5, color: '#0f766e', label: '✅' }, { x1: 4.5, x2: 6.5, color: '#d97706', label: '⚠' }, { x1: 6.5, x2: 9.5, color: '#c9403a', label: '❌' }];
      const ptsF = SWEEP.map(s => ({ x: s.ms, y: s.total, color: '#0f766e' })), ptsC = SWEEP.map(s => ({ x: s.ms, y: s.counted, color: '#2e44b8' }));
      const segs = SWEEP.slice(1).flatMap((s, i) => [{ x1: SWEEP[i].ms, y1: SWEEP[i].total, x2: s.ms, y2: s.total, color: '#0f766e', width: 2.5 }, { x1: SWEEP[i].ms, y1: SWEEP[i].counted, x2: s.ms, y2: s.counted, color: '#2e44b8', width: 2, dash: true }]);
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.5, 9.5], y: [0, 24], xlabel: 'minsup (support count)', ylabel: 'number of itemsets', bands: BANDS, segs, points: ptsF.concat(ptsC) });
      let cur = 2;
      const go = () => {
        const s = SWEEP[cur - 1], z = zoneOfMs(cur);
        pl.draw({ segs, points: ptsF.concat(ptsC).concat([{ x: cur, y: s.total, r: 8, color: '#0f766e', label: `${s.total} frequent` }, { x: cur, y: s.counted, r: 8, color: '#2e44b8', label: `${s.counted} counted`, left: true }]), vlines: [{ x: cur, label: `minsup = ${cur}` }] });
        const lists = s.r.levels.filter(l => l.L.length).map(l => `L${l.k}: ${l.L.map(o => `${showSet(o.c)}:${o.n}`).join(', ')}`);
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>minsup = ${cur}</b>: ${s.total} frequent itemsets, ${s.by[1]} pairs and ${s.by[2]} triples. A short list a shop owner can read and act on.`, `✅ <b>minsup = ${cur}</b>: ${s.total} frequent itemsets, ${s.by[1]} pairs, ${s.by[2]} triples. Shop owner padichu act panna mudiyura chinna list.`)
          : z === 'mid' ? L2(`⚠ <b>minsup = ${cur}</b>: only ${s.by[0]} single items are frequent and no pair. No rule can be made (a rule needs at least 2 items).`, `⚠ <b>minsup = ${cur}</b>: ${s.by[0]} single items mattum frequent, pair illa. Rule panna mudiyaadhu (rule-ku minimum 2 items venum).`)
          : cur === 1 ? L2(`❌ <b>minsup = 1</b>: every itemset that appears even once is "frequent" (${s.total} here, including the 4-itemset {I1, I2, I3, I5} from one bill). On real data one bill with 20 items alone gives 2<sup>20</sup> − 1 = 10,48,575 itemsets: an explosion of noise.`, `❌ <b>minsup = 1</b>: oru thadava vandha ella itemset-um "frequent" (inga ${s.total}, oru bill-la irundhu vandha 4-itemset {I1, I2, I3, I5} uttpada). Real data-la 20 items irukura oru bill-e 2<sup>20</sup> − 1 = 10,48,575 itemsets kudukkum: noise explosion.`)
          : L2(`❌ <b>minsup = ${cur}</b>: ${s.total ? 'only ' + s.total + ' item is' : 'no itemset is'} frequent. The bar is too high to find any pattern.`, `❌ <b>minsup = ${cur}</b>: ${s.total ? s.total + ' item mattum' : 'endha itemset-um'} frequent. Pattern kandupidikka bar romba uyaram.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${s.total} ${L2('frequent', 'frequent')} · ${s.counted} ${L2('counted', 'count')} · ${s.scans} ${L2('scans', 'scans')}</div>${tex(`|L| = ${s.by.map((b, i) => `|L_${i + 1}|`).join(' + ')} = ${s.by.join(' + ')} = ${s.total}`)}${tex(`\\text{counted} = ${s.r.levels.filter(l => l.C.length).map(l => l.C.length).join(' + ') || '0'} = ${s.counted} \\ \\text{of}\\ 2^5 - 1 = 31`)}<p class="stepinfo">${lists.join('<br>') || L2('No frequent itemset.', 'Frequent itemset illa.')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>minsup</th><th>|L1|</th><th>|L2|</th><th>|L3|</th><th>|L4|</th><th>${L2('frequent', 'frequent')}</th><th>${L2('counted', 'count')}</th><th>${L2('scans', 'scans')}</th><th>zone</th></tr>${SWEEP.map(r => `<tr class="${r.ms === cur ? 'cur' : ''}"><td>${r.ms}</td>${r.by.map(b => `<td>${b}</td>`).join('')}<td>${r.total}</td><td>${r.counted}</td><td>${r.scans}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[zoneOfMs(r.ms)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'minsup', min: 1, max: 9, step: 1, value: cur, fmt: v => String(v), onInput: v => { cur = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · minsup = 1.</b> Anything bought once is frequent: 19 itemsets, Apriori counts 21 candidates. Still far below 31 only because the table is tiny.', '<b>1 · minsup = 1.</b> Oru thadava vaangunadhu ellam frequent: 19 itemsets, Apriori 21 candidates count pannum. Table romba chinnadhu, adhanaala dhaan 31-ku kammi.'), tex: R`|L| = 5 + 8 + 5 + 1 = 19`,
          draw: { segs: [], points: [{ x: 1, y: 19, label: '19 frequent', color: '#0f766e' }, { x: 1, y: 21, label: '21 counted', color: '#2e44b8' }] } },
        { t: L2('<b>2 · minsup = 2 (our worked example).</b> 13 frequent itemsets, 17 counted, 3 scans.', '<b>2 · minsup = 2 (namma worked example).</b> 13 frequent itemsets, 17 count, 3 scans.'), tex: R`|L| = 5 + 6 + 2 = 13`,
          draw: { segs: segs.slice(0, 2), points: [{ x: 1, y: 19, color: '#0f766e' }, { x: 2, y: 13, label: '13', color: '#0f766e' }, { x: 2, y: 17, label: '17 counted', color: '#2e44b8' }] } },
        { t: L2('<b>3 · minsup = 3 or 4.</b> I4 and I5 drop out of L1, so every pair with them is never made: 3 items, 3 pairs.', '<b>3 · minsup = 3 illa 4.</b> I4, I5 L1-la irundhu poidum, so avanga irukura pair panave padaadhu: 3 items, 3 pairs.'), tex: R`|L| = 3 + 3 = 6,\quad \text{counted} = 5 + 3 + 1 = 9`,
          draw: { segs: segs.slice(0, 6), points: [{ x: 3, y: 6, label: '6', color: '#0f766e' }, { x: 3, y: 9, label: '9 counted', color: '#2e44b8' }] } },
        { t: L2('<b>4 · minsup = 5 or 6.</b> All pairs have σ ≤ 4, so only single items are left: no rule possible.', '<b>4 · minsup = 5 illa 6.</b> Ella pairs-kkum σ ≤ 4, so single items mattum meedhi: rule panna mudiyaadhu.'), tex: R`\max \sigma(\text{pair}) = 4 < 5`,
          draw: { segs: segs.slice(0, 10), points: [{ x: 5, y: 3, label: '3', color: '#0f766e' }] } },
        { t: L2('<b>5 · Monotone.</b> The teal line never goes up: raising minsup only removes itemsets. Pick the lowest minsup whose list you can still read.', '<b>5 · Monotone.</b> Teal line mela pogave pogaadhu: minsup yetthuna itemsets remove mattum aagum. Padikka mudiyura list kudukkura kammi minsup-a choose pannunga.'), tex: R`19 \ge 13 \ge 6 = 6 \ge 3 = 3 \ge 1 \ge 0 = 0`,
          draw: { segs, points: ptsF.concat(ptsC) } },
      ], { title: L2('How minsup works on this graph', 'minsup indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Candidate explosion', tag: 'Why pruning matters',
    intro: { word: 'Candidate explosion', plain: 'Even if only single items are frequent, the number of pairs to count grows like the square of the number of items, and the number of all itemsets doubles with every new item.',
      maths: `${T(R`|C_2| = \binom{m}{2} = \frac{m(m-1)}{2}`)} for ${T('m')} frequent items; brute force ${T(R`2^m - 1`)}.`,
      ml: 'This is why real shops (lakhs of products) cannot use plain Apriori with a low minsup: C2 alone would not fit in memory. Hashing (DHP), partitioning and FP-growth were invented for this.',
      eg: 'm = 10 000 → 49,995,000 candidate pairs, but 2^10 000 − 1 (about 10^3010) itemsets in all.',
      tg: { plain: 'Single items mattum frequent-aa irundhaalum, count panna vendiya pairs ennikkai items ennikkai-oda square maadhiri valarum; ella itemsets ennikkai ovvoru pudhu item-kkum double aagum.',
        maths: `m frequent items-ku ${T(R`|C_2| = \frac{m(m-1)}{2}`)}; brute force ${T(R`2^m - 1`)}.`,
        ml: 'Adhanaala dhaan real shops (lakhs products) kammi minsup-oda plain Apriori use panna mudiyaadhu: C2 mattume memory-la fit aagaadhu. Idhukkaaga dhaan hashing (DHP), partitioning, FP-growth vandhuchu.',
        eg: 'm = 10 000 → 49,995,000 candidate pairs, aana mottham 2^10 000 − 1 (kittatthatta 10^3010) itemsets.' } },
    say: 'Move <b>m</b>, the number of frequent single items (L1). The curve shows the candidate pairs |C2| in millions. The verdict says whether one scan can still count them, and the table compares Apriori level 2 with brute force. Then take the tour.',
    say_tg: '<b>m</b>-a nagatthunga, frequent single items (L1) ennikkai. Curve candidate pairs |C2|-a millions-la kaattum. Oru scan-la innum count panna mudiyumaa nu verdict sollum; table Apriori level 2-a brute force-oda compare pannum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('m ≤ 1000: at most 5 lakh pairs, easy', 'm ≤ 1000: maximum 5 lakh pairs, easy')}</span><span class="z-mid">⚠ ${L2('1000 to 4000: up to 80 lakh pairs, slow', '1000–4000: 80 lakh pairs varaikkum, slow')}</span><span class="z-bad">❌ ${L2('m > 4000: crores of pairs, memory trouble', 'm > 4000: crores pairs, memory problem')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Pairs to count vs all itemsets (impact table)', 'Count panna vendiya pairs vs ella itemsets (impact table)')}</div><div class="imp"></div>`;
      const c2 = m => m * (m - 1) / 2;
      const BANDS = [{ x1: 0, x2: 1000, color: '#0f766e', label: '✅' }, { x1: 1000, x2: 4000, color: '#d97706', label: '⚠' }, { x1: 4000, x2: 10000, color: '#c9403a', label: '❌' }];
      const FN = [{ f: m => c2(m) / 1e6, color: '#2e44b8', width: 3, label: '|C2| = m(m−1)/2 (millions)' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 10000], y: [0, 52], xlabel: 'm = number of frequent single items', ylabel: 'candidate pairs (millions)', fns: FN, bands: BANDS });
      let m = 500;
      const ROWS = [5, 10, 100, 1000, 4000, 10000];
      const go = () => {
        const v = c2(m), z = m <= 1000 ? 'ok' : m <= 4000 ? 'mid' : 'bad';
        pl.draw({ points: [{ x: m, y: v / 1e6, label: `${big(v)} pairs` }], vlines: [{ x: m, label: `m = ${m}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>${big(v)} candidate pairs</b>: one scan with a counter for each is easy.`, `✅ <b>${big(v)} candidate pairs</b>: ovvonnukkum oru counter-oda oru scan easy.`) : z === 'mid' ? L2(`⚠ <b>${big(v)} candidate pairs</b>: possible, but every transaction must be matched against lakhs of candidates. Use hashing to shrink C2.`, `⚠ <b>${big(v)} candidate pairs</b>: mudiyum, aana ovvoru transaction-um lakhs candidates-oda match aaganum. C2-a chinnadha panna hashing use pannunga.`) : L2(`❌ <b>${big(v)} candidate pairs</b>: crores of counters for level 2 alone. Plain Apriori struggles; use DHP, partitioning or FP-growth, or raise minsup so that fewer items are frequent.`, `❌ <b>${big(v)} candidate pairs</b>: level 2-ku mattume crores counters. Plain Apriori kashtapadum; DHP, partitioning, FP-growth use pannunga, illa minsup-a yetthi kammi items frequent aaga vechunga.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">|C2| = ${big(v)}</div>${tex(`|C_2| = \\frac{${m} \\times ${m - 1}}{2} = ${v}`)}${tex(`2^{${m}} - 1 \\approx ${pow2tex(m)}`)}<p class="stepinfo">${L2('Brute force would need every one of the 2^m − 1 itemsets; Apriori at level 2 needs only the pairs, and pruning keeps later levels small.', 'Brute force-ku 2^m − 1 itemsets ellam venum; Apriori level 2-la pairs mattum; prune adutha levels-a chinnadha vechukkum.')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>m</th><th>|C2| = m(m−1)/2</th><th>${L2('all itemsets', 'ella itemsets')} 2^m − 1</th><th>zone</th></tr>${ROWS.map(r => `<tr class="${Math.abs(r - m) < 1 ? 'cur' : ''}"><td>${big(r)}</td><td>${big(c2(r))}</td><td>${pow2(r)}</td><td>${r <= 1000 ? '✅' : r <= 4000 ? '⚠' : '❌'}</td></tr>`).join('')}<tr class="cur"><td>${big(m)}</td><td>${big(v)}</td><td>${pow2(m)}</td><td>${z === 'ok' ? '✅' : z === 'mid' ? '⚠' : '❌'}</td></tr></table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'm (frequent items)', min: 10, max: 10000, step: 10, value: m, fmt: v => String(v), onInput: v => { m = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Our table: m = 5.</b> 10 pairs, 31 itemsets in all: brute force is fine for toy data.', '<b>1 · Namma table: m = 5.</b> 10 pairs, mottham 31 itemsets: toy data-ku brute force paravaa illa.'), tex: R`\tfrac{5 \times 4}{2} = 10,\quad 2^5 - 1 = 31`, draw: { points: [{ x: 5, y: 0, label: 'm = 5' }] } },
        { t: L2('<b>2 · A small shop: m = 1000.</b> Half a million pairs, easy for a computer. But 2^1000 itemsets is a number with 302 digits.', '<b>2 · Chinna kadai: m = 1000.</b> Arai million pairs, computer-ku easy. Aana 2^1000 itemsets 302 digits number.'), tex: R`\tfrac{1000 \times 999}{2} = 499\,500`, draw: { points: [{ x: 1000, y: 0.4995, label: '0.5 M' }] } },
        { t: L2('<b>3 · The curve is a parabola.</b> Doubling m makes about 4 times more pairs.', '<b>3 · Curve oru parabola.</b> m-a double panna kittatthatta 4 madangu pairs.'), tex: R`|C_2|(2m) \approx 4\,|C_2|(m)`, draw: { points: [{ x: 4000, y: 7.998, label: '8.0 M' }, { x: 8000, y: 31.996, label: '32.0 M' }] } },
        { t: L2('<b>4 · Han and Kamber\'s example: m = 10 000.</b> About 5 crore candidate pairs before a single pair is counted. This is the first bottleneck of Apriori.', '<b>4 · Han, Kamber example: m = 10 000.</b> Oru pair count panradhukku munnaadiye kittatthatta 5 crore candidate pairs. Idhu Apriori-oda first bottleneck.'), tex: R`\tfrac{10^4 \times 9999}{2} = 49\,995\,000`, draw: { points: [{ x: 10000, y: 49.995, label: '50 M', left: true }] } },
      ], { title: L2('How the explosion grows on this graph', 'Explosion indha graph-la epdi valarudhu'), onEnd: go });
    } },

  { t: 'Join and prune lab', tag: 'apriori_gen',
    intro: { word: 'Candidate generation by join and prune', plain: 'Tick the pairs you call frequent (L2). The lab joins every two ticked pairs with the same first item, then prunes a triple if any of its three pairs is not ticked. What is left (C3) is counted in the real table.',
      maths: `${T(R`c = p \cup \{q_2\}`)} when ${T(R`p_1 = q_1`)}; keep ${T('c')} only if ${T(R`\binom{c}{2} \subseteq L_2`)}.`,
      ml: 'This is the function apriori_gen. Pruning never removes a frequent itemset (Apriori principle) but saves one support count for each removed candidate.',
      eg: 'The real L2 gives 6 joined triples, 4 pruned, 2 counted, and both counted ones are frequent.',
      tg: { plain: 'Frequent nu neenga sollura pairs-a (L2) tick pannunga. Lab, first item same irukura ovvoru rendu tick pairs-ayum join pannum; triple-oda moonu pairs-la onnu tick illa-na adha prune pannum. Meedhi (C3) real table-la count aagum.',
        maths: `${T(R`p_1 = q_1`)}-na ${T(R`c = p \cup \{q_2\}`)}; ${T('c')}-oda ella pairs-um ${T(R`L_2`)}-la irundhaa mattum vechukko.`,
        ml: 'Idhu dhaan apriori_gen function. Prune frequent itemset-a eppovum remove pannaadhu (Apriori principle), aana remove aana ovvoru candidate-kkum oru support count save aagum.',
        eg: 'Real L2: 6 triples join, 4 prune, 2 count, count aana rendum frequent.' } },
    say: 'Tick or untick pairs. You see the join (which pairs meet), the prune (which subset is missing), and the real support of every survivor in our 9 transactions. Try ticking {I3, I5} (really σ = 1) and see a candidate that survives the prune but fails the count.',
    say_tg: 'Pairs-a tick / untick pannunga. Join (endha jodigal serudhu), prune (endha subset illa), meedhi irukura ovvonnoda real support (namma 9 transactions-la) theriyum. {I3, I5}-a tick pannunga (unmaiyila σ = 1): prune-la thappichu count-la fail aagura candidate theriyum.',
    widget(el){
      const PAIRS = combos(ITEMS, 2), TRUE = new Set(LV[1].L.map(o => keyOf(o.c)));
      el.innerHTML = `<div class="calcin">${PAIRS.map((p, i) => `<label><span>${showSet(p)} (σ = ${supOf(p, HK)})</span><input type="checkbox" data-p="${i}"${TRUE.has(keyOf(p)) ? ' checked' : ''}></label>`).join('')}</div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('kept and really frequent', 'vechukko, unmaiyilum frequent')}</span><span class="z-mid">⚠ ${L2('kept, but the count shows it is rare (one wasted count)', 'vechukko, aana count rare nu kaattudhu (oru count waste)')}</span><span class="z-bad">❌ ${L2('pruned: never counted', 'prune: count-e illa')}</span></div><div class="outlab">${L2('Every joined candidate (impact table)', 'Join aana ovvoru candidate (impact table)')}</div><div class="imp"></div>`;
      const go = () => {
        const on = [...el.querySelectorAll('input[type=checkbox]')].filter(x => x.checked).map(x => PAIRS[+x.dataset.p]).sort(cmpSet);
        const Lk = new Set(on.map(keyOf)), joined = [];
        for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) if (on[i][0] === on[j][0]) joined.push({ a: on[i], b: on[j], c: [on[i][0], on[i][1], on[j][1]] });
        joined.forEach(o => { o.bad = combos(o.c, 2).filter(s => !Lk.has(keyOf(s))); o.n = o.bad.length ? null : supOf(o.c, HK); });
        const kept = joined.filter(o => !o.bad.length), fr = kept.filter(o => o.n >= 2), waste = kept.length - fr.length;
        const same = on.length === TRUE.size && on.every(p => TRUE.has(keyOf(p)));
        const z = !joined.length ? 'bad' : waste ? 'mid' : 'ok';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${!joined.length ? L2('❌ <b>No two ticked pairs share a first item</b>: the join makes no triple, so Apriori stops after level 2.', '❌ <b>Endha rendu tick pairs-um first item share pannala</b>: join triple pannaadhu, so Apriori level 2-oda nikkum.')
          : waste ? L2(`⚠ Join ${joined.length}, prune ${joined.length - kept.length}, count ${kept.length}: <b>${waste}</b> counted candidate${waste > 1 ? 's turn' : ' turns'} out rare. Pruning only uses L2; a triple whose pairs are all frequent can still be rare.`, `⚠ Join ${joined.length}, prune ${joined.length - kept.length}, count ${kept.length}: <b>${waste}</b> count aana candidate rare-aa varudhu. Prune L2-a mattum use pannum; ella pairs-um frequent-aa irundhaalum triple rare-aa irukkalaam.`)
          : L2(`✅ Join ${joined.length}, prune ${joined.length - kept.length}, count ${kept.length}: every counted candidate is frequent. Pruning saved ${joined.length - kept.length} support count${joined.length - kept.length === 1 ? '' : 's'}.`, `✅ Join ${joined.length}, prune ${joined.length - kept.length}, count ${kept.length}: count aana ovvoru candidate-um frequent. Prune ${joined.length - kept.length} support counts save pannuchu.`)}${same ? '' : `<br><span class="stepinfo">${L2('Note: your ticks are not the real L2 of the table (real L2 = the pairs with σ ≥ 2).', 'Note: unga ticks table-oda real L2 illa (real L2 = σ ≥ 2 irukura pairs).')}</span>`}</div>`;
        el.querySelector('.mlwork').innerHTML = `${tex(`L_2 = \\{${on.map(p => `\\{${p.join(',')}\\}`).join(',\\ ') || '\\ '}\\}`)}${tex(`C_3 = \\{${kept.map(o => `\\{${o.c.join(',')}\\}`).join(',\\ ') || '\\ '}\\}`)}<div class="mlbig">L3 = ${fr.map(o => showSet(o.c)).join(', ') || '∅'}</div>`;
        el.querySelector('.imp').innerHTML = joined.length ? `<table class="impact"><tr><th>${L2('joined from', 'join jodi')}</th><th>${L2('candidate', 'candidate')}</th><th>${L2('2-subsets', '2-subsets')}</th><th>${L2('result', 'mudivu')}</th><th>σ</th><th>zone</th></tr>${joined.map(o => `<tr class="${o.bad.length ? '' : 'cur'}"><td>${showSet(o.a)} + ${showSet(o.b)}</td><td>${showSet(o.c)}</td><td>${combos(o.c, 2).map(s => Lk.has(keyOf(s)) ? showSet(s) + ' ✓' : `<b style="color:var(--red)">${showSet(s)} ✗</b>`).join(' ')}</td><td>${o.bad.length ? L2('pruned', 'prune') : L2('counted', 'count')}</td><td>${o.n === null ? '—' : o.n}</td><td>${o.bad.length ? '❌' : o.n >= 2 ? '✅' : '⚠'}</td></tr>`).join('')}</table>` : `<p class="stepinfo">${L2('Nothing joined.', 'Edhuvum join aagala.')}</p>`;
      };
      el.querySelectorAll('input[type=checkbox]').forEach(x => x.onchange = go);
      go();
    } },

  { t: 'Rule confidence explorer', tag: 'Rules',
    intro: { word: 'Strong association rules', plain: 'From one frequent itemset you can write a rule for every way of splitting it into a left side (if a customer buys these) and a right side (they also buy those). A rule is strong when its confidence reaches minconf.',
      maths: `${T(R`\text{conf}(A \Rightarrow X - A) = \frac{\sigma(X)}{\sigma(A)}`)}, ${T(R`\text{lift} = \frac{\text{conf}}{\sigma(X - A)/N}`)}; a ${T('k')}-itemset gives ${T(R`2^k - 2`)} rules.`,
      ml: 'Rules are the final output shown to a shop manager or used by a recommender. Lift > 1 means the items really go together (more than by chance).',
      eg: '{I1, I2, I5}: 6 rules; at minconf 70% three are strong, all with confidence 100% and lift 1.29 to 2.25.',
      tg: { plain: 'Oru frequent itemset-la irundhu, adha left side (customer idha vaangunaa) + right side (adhaiyum vaanguvaanga)-aa pirikkura ovvoru vazhikkum oru rule ezhudhalaam. Confidence minconf-a thottaa rule strong.',
        maths: `${T(R`\text{conf}(A \Rightarrow X - A) = \frac{\sigma(X)}{\sigma(A)}`)}, ${T(R`\text{lift} = \frac{\text{conf}}{\sigma(X - A)/N}`)}; ${T('k')}-itemset ${T(R`2^k - 2`)} rules kudukkum.`,
        ml: 'Shop manager-ku kaattura illa recommender use pannura final output rules dhaan. Lift > 1 na items unmaiyaave serndhu varudhu (chance-a vida adhigam).',
        eg: '{I1, I2, I5}: 6 rules; minconf 70%-la moonu strong, ellam confidence 100%, lift 1.29 to 2.25.' } },
    say: 'Pick a frequent itemset and move <b>minconf</b>. Each dot is one rule; the band above the line is the strong zone. The table gives the working of every confidence and shows which rules the rule-pruning trick (slide 12) could skip.',
    say_tg: 'Oru frequent itemset choose panni <b>minconf</b>-a nagatthunga. Ovvoru dot-um oru rule; line-ku mela irukura band strong zone. Table ovvoru confidence-oda working-um, rule-pruning trick (slide 12) endha rules-a skip pannalaam nu-um kaattum.',
    widget(el){
      const SETS = [...RUN.freq.keys()].map(k => k.split(',')).filter(c => c.length >= 2).sort((a, b) => b.length - a.length || cmpSet(a, b));
      el.innerHTML = `<div class="chips">${SETS.map((c, i) => `<button data-i="${i}">${showSet(c)}</button>`).join('')}</div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('confidence ≥ minconf: strong rule', 'confidence ≥ minconf: strong rule')}</span><span class="z-mid">⚠ ${L2('within 20 points below minconf: almost', 'minconf-ku 20 points keezha: kittatthatta')}</span><span class="z-bad">❌ ${L2('far below: a weak rule', 'romba keezha: weak rule')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Every rule of this itemset (impact table)', 'Indha itemset-oda ovvoru rule (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.5, 6.5], y: [0, 1.1], xlabel: 'rule number', ylabel: 'confidence' });
      let si = 0, mc = 0.7;
      const go = () => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', +b.dataset.i === si));
        const X = SETS[si], R_ = rulesOf(X, HK, mc), n = R_.length;
        const failed = R_.filter(r => !r.ok), skip = R_.filter(r => failed.some(f => f !== r && f.B.length < r.B.length && f.B.every(i => r.B.includes(i))));
        const zoneOf = r => r.ok ? 'ok' : r.conf >= mc - 0.2 ? 'mid' : 'bad';
        pl.draw({ x: [0.5, n + 0.5], hbands: [{ y1: mc, y2: 1.1, color: '#0f766e', label: '✅' }, { y1: Math.max(0, mc - 0.2), y2: mc, color: '#d97706', label: '⚠' }, { y1: 0, y2: Math.max(0, mc - 0.2), color: '#c9403a', label: '❌' }], hlines: [{ y: mc, label: `minconf ${Math.round(mc * 100)}%` }], points: R_.map((r, i) => ({ x: i + 1, y: r.conf, label: `${r.A.join(',')}⇒${r.B.join(',')}`, color: r.ok ? '#0f766e' : '#c9403a', left: i + 1 > n / 2 + 0.5 })) });
        const strong = R_.filter(r => r.ok).length;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${strong ? 'ok' : R_.some(r => zoneOf(r) === 'mid') ? 'mid' : 'bad'}">${strong ? L2(`✅ <b>${strong} of ${n}</b> rules from ${showSet(X)} are strong at minconf ${Math.round(mc * 100)}%.`, `✅ ${showSet(X)}-la <b>${n}-la ${strong}</b> rules minconf ${Math.round(mc * 100)}%-la strong.`) : L2(`❌ <b>No strong rule</b> from ${showSet(X)} at minconf ${Math.round(mc * 100)}%.`, `❌ minconf ${Math.round(mc * 100)}%-la ${showSet(X)}-la <b>strong rule illa</b>.`)}${skip.length ? `<br><span class="stepinfo">${L2(`Rule pruning: ${skip.length} rule${skip.length > 1 ? 's' : ''} need not be computed, because a rule with a smaller right side already failed.`, `Rule pruning: ${skip.length} rules calculate panna vendaam, yenna chinna right side rule already fail.`)}</span>` : ''}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">σ(${X.join(', ')}) = ${supOf(X, HK)}</div>${tex(`2^{${X.length}} - 2 = ${n} \\text{ rules}`)}${R_.filter(r => r.ok).map(r => tex(`\\{${r.A.join(',')}\\} \\Rightarrow \\{${r.B.join(',')}\\}:\\ \\tfrac{${r.nX}}{${r.nA}} = ${f3(r.conf)}`)).join('')}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>#</th><th>${L2('rule', 'rule')}</th><th>σ(X) / σ(A)</th><th>conf</th><th>lift</th><th>${L2('verdict', 'verdict')}</th></tr>${R_.map((r, i) => `<tr class="${r.ok ? 'cur' : ''}"><td>${i + 1}</td><td>${showSet(r.A)} ⇒ ${showSet(r.B)}</td><td>${r.nX} / ${r.nA}</td><td>${pct(r.conf)}</td><td>${f2(r.lift)}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[zoneOf(r)]}${skip.includes(r) ? ' ' + L2('(skippable)', '(skip pannalaam)') : ''}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'minconf', min: 0, max: 1, step: 0.05, value: mc, fmt: v => Math.round(v * 100) + '%', onInput: v => { mc = v; go(); } });
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { si = +b.dataset.i; go(); });
      go();
    } },

  { t: 'Solve it by hand: your transactions', tag: 'Exam working',
    intro: { word: 'A full Apriori run, the exam way', plain: 'An exam question gives a small transaction table, a minimum support and a minimum confidence. You write C1, L1, C2, L2, … with the join, the pruned candidates and every count, then the strong rules.',
      maths: '(1) C1 counts → L1 → (2) join L(k−1), list pruned candidates with the missing subset → (3) count Ck → Lk → repeat until Ck = ∅ → (4) rules A ⇒ X − A with σ(X)/σ(A) ≥ minconf.',
      ml: 'This is exactly what the apriori and rules_from functions do; the tool prints it in the order you should write it in the exam.',
      eg: 'The default table is the kirana shop (8 bills) with minsup 3: the only triple that survives the prune, {Bread, Milk, Tea}, has σ = 2 and fails the count.',
      tg: { plain: 'Exam question oru chinna transaction table, minimum support, minimum confidence kudukkum. C1, L1, C2, L2, … join, prune aana candidates, ovvoru count-oda ezhudhanum; appuram strong rules.',
        maths: '(1) C1 counts → L1 → (2) L(k−1) join, prune aana candidates-a missing subset-oda list → (3) Ck count → Lk → Ck = ∅ aagura varaikkum repeat → (4) σ(X)/σ(A) ≥ minconf aana rules A ⇒ X − A.',
        ml: 'apriori, rules_from functions pannuradhu idhe dhaan; exam-la ezhudha vendiya order-laye tool print pannum.',
        eg: 'Default table kirana shop (8 bills), minsup 3: prune-la thappura ore triple {Bread, Milk, Tea}, adhoda σ = 2, count-la fail.' } },
    say: 'Type one transaction per line (items separated by commas or spaces), the minimum support <b>count</b> and minconf in %. Every exam step appears below: each Ck with its counts, the join and the pruned candidates, each Lk, then all rules of the frequent itemsets with confidence.',
    say_tg: 'Line-ku oru transaction type pannunga (items comma illa space vittu), minimum support <b>count</b>, minconf % la. Exam steps ellam keezha varum: ovvoru Ck counts-oda, join, prune aana candidates, ovvoru Lk, appuram frequent itemsets-oda ella rules confidence-oda.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label style="grid-column:1/-1">${L2('Transactions (one per line)', 'Transactions (line-ku onnu)')}<textarea data-k="db" rows="8" style="font:inherit;font-family:var(--mono);padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:#fffdf3">${SHOP.map(t => t.join(', ')).join('\n')}</textarea></label><label>${L2('minsup (count)', 'minsup (count)')}<input type="number" min="1" step="1" data-k="ms" value="3"></label><label>minconf (%)<input type="number" min="0" max="100" step="5" data-k="mc" value="60"></label></div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('1 to 40 frequent itemsets: a good exam-size answer', '1–40 frequent itemsets: nalla exam-size answer')}</span><span class="z-mid">⚠ ${L2('only single items frequent: no rule possible', 'single items mattum frequent: rule illa')}</span><span class="z-bad">❌ ${L2('none frequent, or more than 40 (minsup too low)', 'onnum frequent illa, illa 40-ku mela (minsup romba kammi)')}</span></div><div class="outlab">${L2('Level by level (impact table)', 'Level by level (impact table)')}</div><div class="imp"></div>`;
      const g = k => el.querySelector(`[data-k="${k}"]`);
      const go = () => {
        const D = String(g('db').value || '').split(/\r?\n/).map(l => [...new Set(l.split(/[\s,]+/).map(x => x.trim().replace(/[<>&"']/g, '')).filter(Boolean))].sort()).filter(t => t.length);
        const ms = Math.max(1, Math.floor(+g('ms').value || 1)), mc = Math.min(1, Math.max(0, (+g('mc').value || 0) / 100));
        const box = el.querySelector('.mlwork');
        if (!D.length){ box.innerHTML = `<p>${L2('Type some transactions.', 'Konjam transactions type pannunga.')}</p>`; el.querySelector('.zv').innerHTML = ''; el.querySelector('.imp').innerHTML = ''; return; }
        const items = [...new Set(D.flat())];
        if (items.length > 12){ box.innerHTML = `<div class="warn">${L2(`${items.length} different items: keep it to 12 or fewer for a hand calculation.`, `${items.length} vera vera items: kaila calculate panna 12 illa kammi vechukkonga.`)}</div>`; return; }
        const run = aprioriJS(D, ms), N = D.length;
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2(`${N} transactions, ${items.length} items, minsup = ${ms} (${pct(ms / N)}), minconf = ${Math.round(mc * 100)}%.`, `${N} transactions, ${items.length} items, minsup = ${ms} (${pct(ms / N)}), minconf = ${Math.round(mc * 100)}%.`)}</div></li>`;
        run.levels.forEach(l => {
          h += `<li><div class="mh-st"><b>${L2('Level', 'Level')} ${l.k}</b></div>`;
          if (l.k > 1) h += `<div class="mh-sm">${L2(`Join L${l.k - 1} (same first ${l.k - 2} item${l.k - 2 === 1 ? '' : 's'}):`, `L${l.k - 1} join (modhal ${l.k - 2} items same):`)} ${l.joined.map(showSet).join(', ') || '—'}</div>`;
          if (l.pruned.length) h += `<div class="mh-sm">${L2('Pruned (a subset is not frequent):', 'Prune (oru subset frequent illa):')} ${l.pruned.map(p => `${showSet(p.c)} ← ${p.bad.map(showSet).join(', ')} ∉ L${l.k - 1}`).join('; ')}</div>`;
          h += l.C.length ? `<div class="mh-sm">C${l.k}: ${l.C.map(o => `${showSet(o.c)} = ${o.n}`).join(', ')}</div><div class="mh-sm"><b>L${l.k}</b>: ${l.L.map(o => `${showSet(o.c)}:${o.n}`).join(', ') || '∅'}</div>` : `<div class="mh-sm">C${l.k} = ∅ → ${L2('stop', 'stop')}</div>`;
          h += '</li>';
        });
        const big2 = [...run.freq.keys()].map(k => k.split(',')).filter(c => c.length >= 2).sort((a, b) => b.length - a.length || cmpSet(a, b));
        const rules = big2.flatMap(X => rulesOf(X, D, mc)), strong = rules.filter(r => r.ok);
        h += `<li><div class="mh-st"><b>${L2('Rules', 'Rules')}</b> ${L2(`(${rules.length} possible from ${big2.length} frequent itemsets with ≥ 2 items)`, `(${big2.length} frequent itemsets (≥ 2 items)-la irundhu ${rules.length} possible)`)}</div>${rules.slice(0, 40).map(r => `<div class="mh-sm">${esc(showSet(r.A))} ⇒ ${esc(showSet(r.B))}: ${r.nX}/${r.nA} = ${f3(r.conf)} ${r.ok ? '<b style="color:var(--acc)">✓</b>' : '<b style="color:var(--red)">✗</b>'}</div>`).join('')}${rules.length > 40 ? `<p class="stepinfo">${L2('… only the first 40 rules are shown.', '… modhal 40 rules mattum.')}</p>` : ''}</li></ol><div class="mh-ans">${L2(`${run.total} frequent itemsets, ${strong.length} strong rules`, `${run.total} frequent itemsets, ${strong.length} strong rules`)}</div>`;
        box.innerHTML = h;
        const z = !run.total || run.total > 40 ? 'bad' : !big2.length ? 'mid' : 'ok';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ ${run.total} frequent itemsets in ${run.scans} scans (${run.counted} candidates counted, ${pow2(items.length)} by brute force).`, `✅ ${run.scans} scans-la ${run.total} frequent itemsets (${run.counted} candidates count, brute force-la ${pow2(items.length)}).`) : z === 'mid' ? L2('⚠ Only single items are frequent: lower minsup to get pairs and rules.', '⚠ Single items mattum frequent: pairs, rules kidaikka minsup-a korainga.') : !run.total ? L2('❌ Nothing is frequent: minsup is higher than every item count.', '❌ Edhuvum frequent illa: ovvoru item count-a vida minsup adhigam.') : L2(`❌ ${run.total} frequent itemsets: too many to write by hand. Raise minsup.`, `❌ ${run.total} frequent itemsets: kaila ezhudha romba adhigam. minsup-a yetthunga.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>k</th><th>${L2('joined', 'join')}</th><th>${L2('pruned', 'prune')}</th><th>|C<sub>k</sub>| ${L2('counted', 'count')}</th><th>|L<sub>k</sub>|</th></tr>${run.levels.map(l => `<tr class="${l.L.length ? 'cur' : ''}"><td>${l.k}</td><td>${l.k > 1 ? l.joined.length : '—'}</td><td>${l.pruned.length}</td><td>${l.C.length}</td><td>${l.L.length}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.calcin input, .calcin textarea').forEach(x => x.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Support counts with a dictionary', kind: 'Data written in the code',
    say: 'The 9 transactions are <b>written into the code</b>. The program counts every single item with a dictionary whose keys are <code>frozenset</code>s (a set that can be a key), then counts every pair that occurs in some transaction, and keeps the pairs with count ≥ 2: this is L2. Press <b>Trace step by step</b> and watch <code>counts</code> grow one transaction at a time (one scan).',
    say_tg: '9 transactions <b>code-laye ezhudhirukku</b>. Program ovvoru single item-ayum <code>frozenset</code> keys irukura dictionary-la count pannum (key-aa irukka mudiyura set), appuram edhaavadhu transaction-la vara ovvoru pair-ayum count panni, count ≥ 2 pairs-a vechukkum: idhu dhaan L2. <b>Trace step by step</b> press panni <code>counts</code> oru oru transaction-aa valarradha paarunga (oru scan).',
    code: `from itertools import combinations

${PY_DATA}
T = [set(t) for t in D]

counts = {}
for t in T:                        # one scan of the database
    for item in t:
        key = frozenset([item])
        counts[key] = counts.get(key, 0) + 1

print("C1 counts:")
for key in sorted(counts, key=sorted):
    print(" ", sorted(key), counts[key])

pairs = {}
for t in T:
    for p in combinations(sorted(t), 2):
        pairs[p] = pairs.get(p, 0) + 1
L2 = {p: n for p, n in pairs.items() if n >= 2}
print("pairs seen at least once:", len(pairs))
print("L2:", sorted(L2.items()))`,
    vars: [['T', 'the 9 transactions as Python sets', '<code>[set(t) for t in D]</code>', 'D'], ['key', 'one item as a frozenset (a set that can be a dictionary key)', '<code>frozenset([item])</code>', '{i}'], ['counts', 'dictionary: 1-itemset → support count', '+1 for every transaction containing the item', 'σ({I1}) = 6, σ({I2}) = 7, …'], ['p', 'one pair of items of the transaction, in sorted order', '<code>combinations(sorted(t), 2)</code>', '{a, b} ⊆ t'], ['pairs', 'dictionary: pair → support count', '+1 for every transaction containing the pair', 'σ({I1, I2}) = 4, …'], ['L2', 'the frequent pairs', 'keep n ≥ 2', 'L<sub>2</sub> (6 pairs)']],
    vars_tg: [['9 transactions Python sets-aa', '<code>[set(t) for t in D]</code>'], ['oru item frozenset-aa (dictionary key-aa irukka mudiyura set)', '<code>frozenset([item])</code>'], ['dictionary: 1-itemset → support count', 'item irukura ovvoru transaction-kkum +1'], ['transaction-oda oru pair, sorted order-la', '<code>combinations(sorted(t), 2)</code>'], ['dictionary: pair → support count', 'pair irukura ovvoru transaction-kkum +1'], ['frequent pairs', 'n ≥ 2 vechukko']],
    help: { problem: 'Find the support count of every item and of every pair in the 9 transactions, and the frequent pairs L2 for minsup = 2.',
      formulas: [[R`\sigma(X) = |\{t \in D : X \subseteq t\}|`, L2s('support count', 'support count')]],
      steps: [['Single items in one scan.', R`I1{:}6,\ I2{:}7,\ I3{:}6,\ I4{:}2,\ I5{:}2`], ['A transaction with n items contains n(n−1)/2 pairs; T800 has 4 items.', R`\tfrac{4 \times 3}{2} = 6 \text{ pairs from T800}`], ['Pairs that occur at least once (8 of the 10 possible).', R`\{I3,I4\},\ \{I4,I5\} \text{ never occur}`], ['Keep σ ≥ 2.', R`L_2 = \{I1I2{:}4,\ I1I3{:}4,\ I1I5{:}2,\ I2I3{:}4,\ I2I4{:}2,\ I2I5{:}2\}`]],
      answer: 'C1 counts 6, 7, 6, 2, 2; 8 pairs occur; L2 has 6 pairs.',
      tg: { problem: '9 transactions-la ovvoru item, ovvoru pair-oda support count, minsup = 2-ku frequent pairs L2 kandupidinga.',
        steps: ['Oru scan-la single items.', 'n items irukura transaction-la n(n−1)/2 pairs; T800-la 4 items.', 'Kammiyaa oru thadava vara pairs (10-la 8).', 'σ ≥ 2 vechukko.'],
        answer: 'C1 counts 6, 7, 6, 2, 2; 8 pairs varudhu; L2-la 6 pairs.' } } },

  { t: 'Join and prune: building C3 from L2', kind: 'Data written in the code',
    say: 'L2 is <b>written into the code</b> as a dictionary (pair → count). The program joins every two pairs with the same first item, prints which candidates are pruned and <b>which subset is missing</b>, and finally counts only the survivors in the 9 transactions. This is level 3 of the worked example.',
    say_tg: 'L2 <b>code-laye</b> dictionary-aa (pair → count) ezhudhirukku. Program first item same irukura ovvoru rendu pairs-ayum join panni, endha candidates prune aagudhu, <b>endha subset illa</b> nu print pannum; kadaisiya meedhi irukuradha mattum 9 transactions-la count pannum. Idhu worked example-oda level 3.',
    code: `from itertools import combinations

L2 = {("I1", "I2"): 4, ("I1", "I3"): 4, ("I1", "I5"): 2,
      ("I2", "I3"): 4, ("I2", "I4"): 2, ("I2", "I5"): 2}
k = 3
prev = sorted(L2)
C3 = []
for i in range(len(prev)):
    for j in range(i + 1, len(prev)):
        a, b = prev[i], prev[j]
        if a[:k-2] == b[:k-2]:                    # join
            c = a + (b[-1],)
            missing = [s for s in combinations(c, k - 1) if s not in L2]
            if missing:                           # prune
                print("join", c, "-> pruned, missing", missing)
            else:
                print("join", c, "-> kept")
                C3.append(c)
print("C3 =", C3)

${PY_DATA}
T = [set(t) for t in D]
for c in C3:
    print(c, "support count =", sum(1 for t in T if set(c) <= t))`,
    vars: [['prev', 'the frequent pairs in sorted order', '<code>sorted(L2)</code> sorts the keys', 'L<sub>2</sub>'], ['a, b', 'the two pairs being compared (i &lt; j)', '<code>prev[i], prev[j]</code>', 'p, q'], ['a[:k-2]', 'the prefix: the first k − 2 = 1 item', 'slice of the tuple', 'p<sub>1</sub>'], ['c', 'the joined 3-itemset', '<code>a + (b[-1],)</code>', 'p ∪ {q<sub>2</sub>}'], ['missing', 'the 2-subsets of c that are not frequent', '<code>combinations(c, 2)</code> not in L2', 'rare subsets'], ['C3', 'the candidates that survive the prune', 'appended when missing is empty', 'C<sub>3</sub>']],
    vars_tg: [['sorted order-la frequent pairs', '<code>sorted(L2)</code> keys-a sort pannum'], ['compare aagura rendu pairs (i &lt; j)', '<code>prev[i], prev[j]</code>'], ['prefix: modhal k − 2 = 1 item', 'tuple slice'], ['join aana 3-itemset', '<code>a + (b[-1],)</code>'], ['c-oda frequent illaadha 2-subsets', 'L2-la illaadha <code>combinations(c, 2)</code>'], ['prune-la thappicha candidates', 'missing empty-na append']],
    help: { problem: 'From L2 build C3 by join and prune, then count the survivors.',
      formulas: [[R`C_3 = \{p \cup \{q_2\} : p_1 = q_1,\ \binom{p \cup \{q_2\}}{2} \subseteq L_2\}`, L2s('join and prune for k = 3', 'k = 3-ku join, prune')]],
      steps: [['Pairs compared.', R`\binom{6}{2} = 15`], ['Joined (same first item).', R`\{I1,I2,I3\},\{I1,I2,I5\},\{I1,I3,I5\},\{I2,I3,I4\},\{I2,I3,I5\},\{I2,I4,I5\}`], ['Pruned with the missing subset.', R`(I3,I5),\ (I3,I4),\ (I3,I5),\ (I4,I5)`], ['Counted.', R`\sigma(\{I1,I2,I3\}) = 2,\ \sigma(\{I1,I2,I5\}) = 2`]],
      answer: "C3 = [('I1', 'I2', 'I3'), ('I1', 'I2', 'I5')], both with support count 2.",
      tg: { problem: 'L2-la irundhu join, prune vechu C3 katti, meedhiya count pannunga.',
        steps: ['Compare aana jodigal.', 'Join (first item same).', 'Missing subset-oda prune.', 'Count.'],
        answer: "C3 = [('I1', 'I2', 'I3'), ('I1', 'I2', 'I5')], rendukkum support count 2." } } },

  { t: 'Apriori from scratch, level by level, with rules', kind: 'Data written in the code',
    say: 'The whole algorithm: <code>support_count</code>, <code>apriori_gen</code> (join + prune) and the level loop, printing every C<sub>k</sub> with its counts and every L<sub>k</sub>; then <code>rules_from</code> writes the strong rules at minconf = 0.7. Compare every printed number with the worked-example slides. (If the step tracer stops at 1500 steps, use <b>Run</b>.)',
    say_tg: 'Mottha algorithm: <code>support_count</code>, <code>apriori_gen</code> (join + prune), level loop; ovvoru C<sub>k</sub>-um counts-oda, ovvoru L<sub>k</sub>-um print aagum; appuram <code>rules_from</code> minconf = 0.7-la strong rules ezhudhum. Print aagura ovvoru number-ayum worked-example slides-oda compare pannunga. (Step tracer 1500 steps-la ninnaa <b>Run</b> use pannunga.)',
    code: `from itertools import combinations

${PY_SUP}

${PY_GEN}

${PY_RULES}

${PY_DATA}

minsup = 2
T = [set(t) for t in D]
C = [(i,) for i in sorted(set().union(*T))]
k = 1
frequent = {}
while C:
    counts = {c: support_count(c, T) for c in C}
    L = {c: n for c, n in counts.items() if n >= minsup}
    print(f"C{k}:", counts)
    print(f"L{k}:", sorted(L))
    frequent.update(L)
    k = k + 1
    C = apriori_gen(L, k)
print("frequent itemsets:", len(frequent))

for X in sorted(frequent):
    if len(X) >= 2:
        for A, B, conf in rules_from(X, frequent, 0.7):
            print(A, "=>", B, f"conf = {conf:.2f}")`,
    vars: [['C', 'the candidates of the current level', 'C1 = single items; then apriori_gen(L, k)', 'C<sub>k</sub>'], ['counts', 'dictionary: candidate → support count', 'one scan: support_count(c, T) for every c', 'σ(c)'], ['L', 'the frequent itemsets of this level', 'keep n ≥ minsup', 'L<sub>k</sub>'], ['frequent', 'all frequent itemsets so far, with counts', '<code>frequent.update(L)</code>', 'L<sub>1</sub> ∪ L<sub>2</sub> ∪ …'], ['k', 'the size of the next candidates', '+1 after every level', 'k'], ['X, A, B', 'a frequent itemset, the left side, the right side', 'combinations(X, r), r = 1 … len(X) − 1', 'A ⇒ X − A'], ['conf', 'confidence of the rule', '<code>sup[X] / sup[A]</code>', 'σ(X) / σ(A)']],
    vars_tg: [['ippo irukura level-oda candidates', 'C1 = single items; appuram apriori_gen(L, k)'], ['dictionary: candidate → support count', 'oru scan: ovvoru c-kkum support_count(c, T)'], ['indha level-oda frequent itemsets', 'n ≥ minsup vechukko'], ['ippo varaikkum ella frequent itemsets, counts-oda', '<code>frequent.update(L)</code>'], ['adutha candidates-oda size', 'ovvoru level-kkum appuram +1'], ['frequent itemset, left side, right side', 'combinations(X, r), r = 1 … len(X) − 1'], ['rule-oda confidence', '<code>sup[X] / sup[A]</code>']],
    help: { problem: 'Run Apriori on the 9 transactions with minsup 2 and list the strong rules with minconf 70%.',
      formulas: [[R`L_k = \{c \in C_k : \sigma(c) \ge 2\},\quad \text{conf} = \frac{\sigma(X)}{\sigma(A)} \ge 0.7`, L2s('levels and rules', 'levels, rules')]],
      steps: [['C1 → L1: 5 items, all frequent.', R`|L_1| = 5`], ['C2 (10) → L2 (6).', R`|L_2| = 6`], ['C3 (2 after prune) → L3 (2); C4 empty.', R`|L_3| = 2`], ['Frequent itemsets.', R`5 + 6 + 2 = 13`], ['Strong rules (all with confidence 1.00).', R`I5 \Rightarrow I1;\ I4 \Rightarrow I2;\ I5 \Rightarrow I2;\ I5 \Rightarrow I1I2;\ I1I5 \Rightarrow I2;\ I2I5 \Rightarrow I1`]],
      answer: '13 frequent itemsets; 6 strong rules, each with confidence 1.00.',
      tg: { problem: '9 transactions-la minsup 2-oda Apriori run panni, minconf 70%-la strong rules list pannunga.',
        steps: ['C1 → L1: 5 items, ellam frequent.', 'C2 (10) → L2 (6).', 'C3 (prune-ku appuram 2) → L3 (2); C4 empty.', 'Frequent itemsets.', 'Strong rules (ellam confidence 1.00).'],
        answer: '13 frequent itemsets; 6 strong rules, ovvonnum confidence 1.00.' } } },

  { t: 'A pandas results table and a bar chart', kind: 'Library: pandas, matplotlib',
    say: 'The same <code>apriori</code> function, but the results go into <b>pandas DataFrames</b>: one row per frequent itemset (size, count, support) and one row per rule (support, confidence, lift), sorted. A <b>bar chart</b> shows the support of every frequent itemset. Itemsets are printed as sorted, comma-joined text so the order never changes. The first run loads pandas and matplotlib (a few seconds).',
    say_tg: 'Adhe <code>apriori</code> function, aana results <b>pandas DataFrames</b>-ku pogudhu: ovvoru frequent itemset-kkum oru row (size, count, support), ovvoru rule-kkum oru row (support, confidence, lift), sort panni. Ovvoru frequent itemset-oda support-a <b>bar chart</b> kaattum. Itemsets sorted, comma-join text-aa print aagum, so order maaradhu. First run-la pandas, matplotlib load aaga konjam seconds aagum.',
    code: `import pandas as pd
import matplotlib.pyplot as plt
${PY_HEAD}

${PY_RULES}

${PY_DATA}

N = len(D)
freq = apriori(D, 2)
items = pd.DataFrame({
    "itemset": [", ".join(X) for X in freq],
    "size": [len(X) for X in freq],
    "count": list(freq.values()),
})
items["support"] = (items["count"] / N).round(3)
items = items.sort_values(["size", "itemset"]).reset_index(drop=True)
print(items)

rows = []
for X in freq:
    if len(X) >= 2:
        for A, B, conf in rules_from(X, freq, 0.5):
            lift = conf / (freq[B] / N)
            rows.append([", ".join(A), ", ".join(B), round(freq[X] / N, 3), round(conf, 3), round(lift, 3)])
rules = pd.DataFrame(rows, columns=["if", "then", "support", "confidence", "lift"])
rules = rules.sort_values(["confidence", "lift", "if"], ascending=[False, False, True]).reset_index(drop=True)
print(rules)

plt.bar(items["itemset"], items["count"], color="teal")
plt.axhline(2, color="red", linestyle="--", label="minsup = 2")
plt.xticks(rotation=60)
plt.ylabel("support count")
plt.title("Frequent itemsets (Han and Kamber data)")
plt.legend()
plt.tight_layout()
plt.show()`,
    vars: [['freq', 'dictionary: frequent itemset (sorted tuple) → count', 'apriori(D, 2)', 'L<sub>1</sub> ∪ L<sub>2</sub> ∪ L<sub>3</sub>'], ['items', 'table of frequent itemsets', 'pd.DataFrame from three lists', '13 rows'], ['support', 'relative support = count ÷ N', '<code>items["count"] / N</code>', 'σ(X) / 9'], ['rows', 'one list per rule', 'rules_from with minconf 0.5', 'A ⇒ B'], ['lift', 'confidence ÷ support of the right side', '<code>conf / (freq[B] / N)</code>', 'conf / P(B)'], ['rules', 'table of rules sorted by confidence then lift', '<code>sort_values</code>', 'strong rules first']],
    vars_tg: [['dictionary: frequent itemset (sorted tuple) → count', 'apriori(D, 2)'], ['frequent itemsets table', 'moonu lists-la irundhu pd.DataFrame'], ['relative support = count ÷ N', '<code>items["count"] / N</code>'], ['ovvoru rule-kkum oru list', 'minconf 0.5-oda rules_from'], ['confidence ÷ right side support', '<code>conf / (freq[B] / N)</code>'], ['confidence, appuram lift-padi sort aana rules table', '<code>sort_values</code>']],
    help: { problem: 'Tabulate all frequent itemsets with their relative support, and all rules with confidence ≥ 50% with their lift.',
      formulas: [[R`\text{lift}(A \Rightarrow B) = \frac{\text{conf}(A \Rightarrow B)}{\sigma(B)/N}`, L2s('how many times more often B comes with A than in general', 'B general-aa varradha vida A-oda evlo madangu adhigam varudhu')]],
      steps: [['Relative support of {I1, I2}.', R`\tfrac49 = 0.444`], ['Rule {I5} ⇒ {I1, I2}: confidence and lift.', R`\tfrac22 = 1,\quad \text{lift} = \frac{1}{4/9} = 2.25`], ['Rule {I1} ⇒ {I3}.', R`\tfrac46 = 0.667,\quad \text{lift} = \frac{0.667}{6/9} = 1.0`], ['Rule {I2} ⇒ {I1, I3} is below 50%, so not listed.', R`\tfrac27 = 0.286 < 0.5`]],
      answer: '13 itemset rows; rules with confidence ≥ 0.5, the top ones having confidence 1.0 and lift 2.25.',
      tg: { problem: 'Ella frequent itemsets-ayum relative support-oda, confidence ≥ 50% ella rules-ayum lift-oda table pannunga.',
        steps: ['{I1, I2}-oda relative support.', 'Rule {I5} ⇒ {I1, I2}: confidence, lift.', 'Rule {I1} ⇒ {I3}.', 'Rule {I2} ⇒ {I1, I3} 50%-ku keezha, so list-la illa.'],
        answer: '13 itemset rows; confidence ≥ 0.5 rules, top-la irukuradhu confidence 1.0, lift 2.25.' } } },

  { t: 'Kirana shop: rules from bills typed in', kind: 'Data typed by the user',
    say: 'A real-world use. The program reads the number of bills, the bills themselves (items separated by spaces), the minimum support count and minconf, all with <code>input()</code>. It prints the frequent itemsets (sorted by size, then name) and the strong rules with confidence and lift. Change the input box (add bills, change minsup to 2) and run again.',
    say_tg: 'Real-world use. Program bills ennikkai, bills (items space vittu), minimum support count, minconf ellathaiyum <code>input()</code>-la padikkum. Frequent itemsets (size, appuram name-padi sort) + strong rules confidence, lift-oda print pannum. Input box-a maathi (bills add pannunga, minsup-a 2 aakkunga) thirumba run pannunga.',
    input: `8
Milk Bread Butter
Milk Bread
Bread Tea
Milk Bread Tea
Milk Tea Sugar
Bread Butter
Milk Bread Butter Tea
Tea Sugar
3
0.6`,
    code: `${PY_HEAD}

${PY_RULES}

n = int(input("Number of bills: "))
bills = []
for _ in range(n):
    bills.append(input().split())
minsup = int(input("Minimum support count: "))
minconf = float(input("Minimum confidence: "))
print()

freq = apriori(bills, minsup)
print("Frequent itemsets:")
for X in sorted(freq, key=lambda x: (len(x), x)):
    print(" ", ", ".join(X), "->", freq[X])

print("Strong rules:")
for X in sorted(freq, key=lambda x: (len(x), x)):
    if len(X) >= 2:
        for A, B, conf in rules_from(X, freq, minconf):
            lift = conf / (freq[B] / n)
            print(f"  {', '.join(A)} => {', '.join(B)}  conf {conf:.2f}  lift {lift:.2f}")`,
    vars: [['n', 'number of bills', 'first input line: <code>int(input())</code>', 'N'], ['bills', 'list of bills, each a list of items', 'n lines, each <code>input().split()</code>', 'D'], ['minsup', 'minimum support count', '<code>int(input())</code>', 'minsup = 3'], ['minconf', 'minimum confidence', '<code>float(input())</code>', '0.6'], ['freq', 'frequent itemsets with counts', 'apriori(bills, minsup)', 'L<sub>1</sub> ∪ L<sub>2</sub>'], ['lift', 'confidence ÷ support of the right side', '<code>conf / (freq[B] / n)</code>', 'lift']],
    vars_tg: [['bills ennikkai', 'first input line: <code>int(input())</code>'], ['bills list, ovvonnum items list', 'n lines, ovvonnum <code>input().split()</code>'], ['minimum support count', '<code>int(input())</code>'], ['minimum confidence', '<code>float(input())</code>'], ['counts-oda frequent itemsets', 'apriori(bills, minsup)'], ['confidence ÷ right side support', '<code>conf / (freq[B] / n)</code>']],
    help: { problem: '8 kirana bills, minsup = 3, minconf = 60%. Find the frequent itemsets and the strong rules.',
      formulas: [[R`\text{conf} = \frac{\sigma(A \cup B)}{\sigma(A)},\quad \text{lift} = \frac{\text{conf}}{\sigma(B)/8}`, L2s('rule measures', 'rule measures')]],
      steps: [['L1 (Sugar has σ = 2 < 3, so it drops out).', R`\text{Bread}{:}6,\ \text{Butter}{:}3,\ \text{Milk}{:}5,\ \text{Tea}{:}5`], ['C2 = 6 pairs; L2 keeps 4.', R`\{B,Bu\}{:}3,\ \{B,M\}{:}4,\ \{B,T\}{:}3,\ \{M,T\}{:}3`], ['C3: join gives 3; {Bread, Butter, Milk} and {Bread, Butter, Tea} pruned; {Bread, Milk, Tea} counted.', R`\sigma(\{B, M, T\}) = 2 < 3 \Rightarrow L_3 = \varnothing`], ['Strongest rule.', R`\text{Butter} \Rightarrow \text{Bread}:\ \tfrac33 = 1.00,\ \text{lift} = \frac{1}{6/8} = 1.33`], ['Other strong rules (≥ 0.6).', R`M \Rightarrow B\ 0.80,\ B \Rightarrow M\ 0.67,\ T \Rightarrow B\ 0.60,\ M \Rightarrow T\ 0.60,\ T \Rightarrow M\ 0.60`]],
      answer: '8 frequent itemsets (4 items + 4 pairs); 6 strong rules, the best Butter ⇒ Bread (1.00, lift 1.33).',
      tg: { problem: '8 kirana bills, minsup = 3, minconf = 60%. Frequent itemsets, strong rules kandupidinga.',
        steps: ['L1 (Sugar-ku σ = 2 < 3, so poidum).', 'C2 = 6 pairs; L2 4-a vechukkum.', 'C3: join 3; {Bread, Butter, Milk}, {Bread, Butter, Tea} prune; {Bread, Milk, Tea} count.', 'Best rule.', 'Matha strong rules (≥ 0.6).'],
        answer: '8 frequent itemsets (4 items + 4 pairs); 6 strong rules, best Butter ⇒ Bread (1.00, lift 1.33).' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `from itertools import combinations
print(list(combinations(("I1", "I2", "I3"), 2)))`, opts: ["[('I1', 'I2'), ('I1', 'I3'), ('I2', 'I3')]", "[('I1', 'I2'), ('I2', 'I3')]", "[('I1', 'I2'), ('I2', 'I1'), ('I1', 'I3'), ('I3', 'I1'), ('I2', 'I3'), ('I3', 'I2')]"], ans: "[('I1', 'I2'), ('I1', 'I3'), ('I2', 'I3')]",
    why: 'combinations gives every unordered choice of 2 items, keeping the original order: 3 choose 2 = 3 pairs. These are exactly the 2-subsets the prune step checks for a 3-itemset.',
    why_tg: 'combinations 2 items-oda ovvoru unordered choice-ayum original order-la kudukkum: 3-la 2 = 3 pairs. 3-itemset-ku prune step check pannura 2-subsets sariyaa ivanga dhaan.' },
  { lv: 'b', code: `T = [{"a", "b"}, {"a"}, {"a", "b", "c"}, {"b", "c"}]
print(sum(1 for t in T if {"a", "b"} <= t))`, opts: ['2', '3', '4'], ans: '2',
    why: '<= between sets means "is a subset of". {a, b} is inside the 1st and 3rd transactions only, so the support count is 2.',
    why_tg: 'Sets naduvula <= na "subset-aa". {a, b} 1st, 3rd transactions-la mattum irukku, so support count 2.' },
  { lv: 'b', code: `a = ("I1", "I2")
b = ("I1", "I5")
k = 3
if a[:k-2] == b[:k-2]:
    print(a + (b[-1],))
else:
    print("no join")`, opts: ["('I1', 'I2', 'I5')", 'no join', "('I1', 'I2', 'I1', 'I5')"], ans: "('I1', 'I2', 'I5')",
    why: 'k − 2 = 1, so the prefixes a[:1] = (\'I1\',) and b[:1] = (\'I1\',) are equal: join. The candidate is a plus the last item of b.',
    why_tg: 'k − 2 = 1, so prefixes a[:1] = (\'I1\',), b[:1] = (\'I1\',) equal: join. Candidate = a + b-oda kadaisi item.' },
  { lv: 'a', code: `from itertools import combinations
L2 = {("I1", "I2"), ("I1", "I3"), ("I2", "I5")}
c = ("I1", "I2", "I3")
print([s for s in combinations(c, 2) if s not in L2])`, opts: ["[('I2', 'I3')]", '[]', "[('I1', 'I2'), ('I1', 'I3')]"], ans: "[('I2', 'I3')]",
    why: 'The three 2-subsets are (I1,I2), (I1,I3), (I2,I3). Only (I2,I3) is not in this L2, so the candidate would be pruned because of it.',
    why_tg: 'Moonu 2-subsets (I1,I2), (I1,I3), (I2,I3). Indha L2-la (I2,I3) mattum illa, so adhanaala candidate prune aagum.' },
  { lv: 'a', code: `sup = {("I1",): 6, ("I1", "I2"): 4, ("I1", "I2", "I5"): 2}
X = ("I1", "I2", "I5")
print(sup[X] / sup[("I1", "I2")], round(sup[X] / sup[("I1",)], 2))`, opts: ['0.5 0.33', '2.0 3.0', '0.5 0.5'], ans: '0.5 0.33',
    why: 'Confidence = σ(X) ÷ σ(left side): {I1, I2} ⇒ {I5} is 2/4 = 0.5 and {I1} ⇒ {I2, I5} is 2/6 = 0.33. The smaller left side gives the smaller confidence, as slide 12 says.',
    why_tg: 'Confidence = σ(X) ÷ σ(left side): {I1, I2} ⇒ {I5} = 2/4 = 0.5, {I1} ⇒ {I2, I5} = 2/6 = 0.33. Chinna left side chinna confidence kudukkum, slide 12 sonna maadhiri.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'A shop sells <b>6 items</b>. How many non-empty itemsets would a brute-force method have to count?', ans: 63, tol: 0, unit: 'itemsets', hint: 'Every item is either in or out: 2^6 ways, minus the empty set.',
    trap: v => v === 64 ? 'That includes the empty itemset. Subtract 1.' : v === 36 ? '6² is not the number of subsets. Use 2^6 − 1.' : '',
    steps: [['Subsets of 6 items.', R`2^6 = 64`], ['Remove the empty set.', R`64 - 1 = 63`]], answer: '63 itemsets',
    tg: { q: 'Oru kadai <b>6 items</b> vikkudhu. Brute-force method evlo non-empty itemsets count pannanum?', hint: 'Ovvoru item-um ulla illa veliya: 2^6 vazhi, empty set kazhichu.', steps: ['6 items-oda subsets.', 'Empty set-a remove pannunga.'], answer: '63 itemsets', trap: 'Adhula empty itemset-um irukku. 1 kazhinga.' } },
  { lv: 'b', q: 'L1 has <b>8 frequent items</b>. How many candidates are in C2?', ans: 28, tol: 0, unit: 'pairs', hint: 'Every unordered pair of frequent items: 8 × 7 ÷ 2.',
    trap: v => v === 56 ? 'You counted ordered pairs ({a, b} and {b, a}). Divide by 2.' : v === 64 ? '8 × 8 also pairs an item with itself. Use 8 × 7 ÷ 2.' : '',
    steps: [['Formula.', R`|C_2| = \binom{8}{2} = \frac{8 \times 7}{2}`], ['Value.', R`28`]], answer: '28 candidate pairs',
    tg: { q: 'L1-la <b>8 frequent items</b>. C2-la evlo candidates?', hint: 'Frequent items-oda ovvoru unordered pair: 8 × 7 ÷ 2.', steps: ['Formula.', 'Value.'], answer: '28 candidate pairs', trap: 'Ordered pairs ({a, b}, {b, a}) count pannirukeenga. 2-aal divide pannunga.' } },
  { lv: 'b', q: `In the Han & Kamber table (9 transactions) find the <b>relative support</b> of {I2, I4} as a fraction (for example 0.5).`, ans: 0.2222, tol: 0.002, unit: '', hint: '{I2, I4} is in T200 and T400. Divide by the number of transactions.',
    trap: v => Math.abs(v - 22.22) < 0.1 ? 'That is the percentage. Give the fraction: 2/9 = 0.222.' : v === 2 ? 'That is the support count. Divide by 9.' : '',
    steps: [['Support count.', R`\sigma(\{I2, I4\}) = 2 \ (T200, T400)`], ['Relative support.', R`\tfrac29 = 0.2222`]], answer: '2/9 = 0.222 (22.2%)',
    tg: { q: 'Han & Kamber table-la (9 transactions) {I2, I4}-oda <b>relative support</b>-a fraction-aa kandupidinga (0.5 maadhiri).', hint: '{I2, I4} T200, T400-la irukku. Transactions ennikkai-aal divide pannunga.', steps: ['Support count.', 'Relative support.'], answer: '2/9 = 0.222 (22.2%)', trap: 'Adhu percentage. Fraction kudunga: 2/9 = 0.222.' } },
  { lv: 'a', q: `Kirana bills (8): σ({Milk}) = 5, σ({Milk, Bread}) = 4, σ({Bread}) = 6. Find the <b>confidence</b> of {Milk} ⇒ {Bread} (a fraction).`, ans: 0.8, tol: 0.002, unit: '', hint: 'conf = σ(both) ÷ σ(left side).',
    trap: v => Math.abs(v - 4 / 6) < 0.003 ? 'You divided by σ({Bread}), the right side. Divide by σ({Milk}).' : Math.abs(v - 0.5) < 0.003 ? 'That is the support 4/8. Confidence divides by σ({Milk}) = 5.' : '',
    steps: [['Formula.', R`\text{conf}(M \Rightarrow B) = \frac{\sigma(\{M, B\})}{\sigma(\{M\})}`], ['Value.', R`\tfrac45 = 0.8`]], answer: '0.8 (80%)',
    tg: { q: `Kirana bills (8): σ({Milk}) = 5, σ({Milk, Bread}) = 4, σ({Bread}) = 6. {Milk} ⇒ {Bread}-oda <b>confidence</b> kandupidinga (fraction).`, hint: 'conf = σ(rendum) ÷ σ(left side).', steps: ['Formula.', 'Value.'], answer: '0.8 (80%)', trap: 'Right side σ({Bread})-aal divide pannirukeenga. σ({Milk})-aal divide pannunga.' } },
  { lv: 'a', q: 'On the Han & Kamber table (minsup 2), the join of L2 makes 6 candidate 3-itemsets. <b>How many of them are pruned</b> before counting?', ans: 4, tol: 0, unit: 'candidates', hint: 'Check each candidate\'s three 2-subsets against L2 = {I1,I2}, {I1,I3}, {I1,I5}, {I2,I3}, {I2,I4}, {I2,I5}.',
    trap: v => v === 2 ? '2 is the number that survive (C3). The question asks how many are removed.' : '',
    steps: [['Joined.', R`\{I1,I2,I3\},\{I1,I2,I5\},\{I1,I3,I5\},\{I2,I3,I4\},\{I2,I3,I5\},\{I2,I4,I5\}`], ['Rare subsets found.', R`\{I3,I5\},\ \{I3,I4\},\ \{I3,I5\},\ \{I4,I5\}`], ['Pruned.', R`4`]], answer: '4 pruned (2 remain in C3)',
    tg: { q: 'Han & Kamber table-la (minsup 2), L2 join 6 candidate 3-itemsets pannum. Count-ku munnaadi <b>evlo prune aagum</b>?', hint: 'Ovvoru candidate-oda moonu 2-subsets-ayum L2 = {I1,I2}, {I1,I3}, {I1,I5}, {I2,I3}, {I2,I4}, {I2,I5}-oda check pannunga.', steps: ['Join.', 'Kidaicha rare subsets.', 'Prune.'], answer: '4 prune (C3-la 2 meedhi)', trap: '2 = thappikkuradhu (C3). Question evlo remove aagudhu nu kekkudhu.' } },
  { lv: 'a', q: 'A frequent <b>4-itemset</b> is found. How many association rules (non-empty left and right sides) can be generated from it?', ans: 14, tol: 0, unit: 'rules', hint: 'Every non-empty proper subset can be the left side: 2^4 − 2.',
    trap: v => v === 16 ? '16 includes the empty set and the full set as left side. Subtract 2.' : v === 15 ? 'Subtract both the empty set and the full itemset: 2^4 − 2.' : '',
    steps: [['Subsets of 4 items.', R`2^4 = 16`], ['Left side cannot be ∅ or the whole itemset.', R`16 - 2 = 14`]], answer: '14 rules',
    tg: { q: 'Oru frequent <b>4-itemset</b> kidaichudhu. Adhula irundhu evlo association rules (non-empty left, right sides) generate pannalaam?', hint: 'Ovvoru non-empty proper subset-um left side aagalaam: 2^4 − 2.', steps: ['4 items-oda subsets.', 'Left side ∅ illa mottha itemset-aa irukka koodaadhu.'], answer: '14 rules', trap: '16-la empty set-um full set-um left side-aa irukku. 2 kazhinga.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Level 3 of the worked example', q: 'L2 = {I1,I2}:4, {I1,I3}:4, {I1,I5}:2, {I2,I3}:4, {I2,I4}:2, {I2,I5}:2 (minsup 2). Build C3 and L3, box by box.',
    steps: [{ l: 'Number of candidates made by the join (same first item):', pre: R`|\text{joined}| =`, ans: 6, tol: 0, hint: '3 pairs start with I1 → 3 triples; 3 pairs start with I2 → 3 triples.' },
      { l: 'Number pruned (a 2-subset not in L2):', pre: R`|\text{pruned}| =`, ans: 4, tol: 0, hint: '{I1,I3,I5}, {I2,I3,I4}, {I2,I3,I5}, {I2,I4,I5}.' },
      { l: 'Support count of {I1, I2, I3}:', pre: R`\sigma(\{I1,I2,I3\}) =`, ans: 2, tol: 0, hint: 'T800 and T900.' },
      { l: 'Support count of {I1, I2, I5}:', pre: R`\sigma(\{I1,I2,I5\}) =`, ans: 2, tol: 0, hint: 'T100 and T800.' },
      { l: 'Size of L3:', pre: R`|L_3| =`, ans: 2, tol: 0, hint: 'Both counts reach minsup 2.' }],
    answer: 'Join 6, prune 4, C3 = {I1,I2,I3}, {I1,I2,I5}, both σ = 2, so L3 = both.',
    tg: { t: 'Worked example-oda level 3', q: 'L2 = {I1,I2}:4, {I1,I3}:4, {I1,I5}:2, {I2,I3}:4, {I2,I4}:2, {I2,I5}:2 (minsup 2). C3, L3-a box by box kattunga.',
      steps: ['Join (first item same) panna candidates ennikkai:', 'Prune aanadhu (L2-la illaadha 2-subset):', '{I1, I2, I3}-oda support count:', '{I1, I2, I5}-oda support count:', 'L3 size:'],
      hints: ['I1-la start aagura 3 pairs → 3 triples; I2-la start aagura 3 pairs → 3 triples.', '{I1,I3,I5}, {I2,I3,I4}, {I2,I3,I5}, {I2,I4,I5}.', 'T800, T900.', 'T100, T800.', 'Rendu counts-um minsup 2-a thodudhu.'], answer: 'Join 6, prune 4, C3 = {I1,I2,I3}, {I1,I2,I5}, rendum σ = 2, so L3 = rendum.' } },
  { lv: 'a', t: 'Rules from {I1, I2, I5}', q: 'σ({I1,I2,I5}) = 2, σ({I1}) = 6, σ({I5}) = 2, σ({I1,I2}) = 4. Find the confidences and count the strong rules at minconf 70%.',
    steps: [{ l: 'Confidence of {I1} ⇒ {I2, I5}:', pre: R`\tfrac{2}{6} =`, ans: 0.3333, tol: 0.003, hint: 'σ(X) ÷ σ({I1}).' },
      { l: 'Confidence of {I5} ⇒ {I1, I2}:', pre: R`\tfrac{2}{2} =`, ans: 1, tol: 0.001, hint: 'Every bill with I5 has I1 and I2.' },
      { l: 'Confidence of {I1, I2} ⇒ {I5}:', pre: R`\tfrac{2}{4} =`, ans: 0.5, tol: 0.001, hint: 'σ(X) ÷ σ({I1, I2}).' },
      { l: 'Number of strong rules (of the 6) at 70%:', pre: R`\#\text{strong} =`, ans: 3, tol: 0, hint: 'The three rules whose left side contains I5 have confidence 1.' }],
    answer: '0.333, 1, 0.5; 3 strong rules: I5 ⇒ I1∧I2, I1∧I5 ⇒ I2, I2∧I5 ⇒ I1.',
    tg: { t: '{I1, I2, I5}-la irundhu rules', q: 'σ({I1,I2,I5}) = 2, σ({I1}) = 6, σ({I5}) = 2, σ({I1,I2}) = 4. Confidences kandupidichu minconf 70%-la strong rules ennunga.',
      steps: ['{I1} ⇒ {I2, I5}-oda confidence:', '{I5} ⇒ {I1, I2}-oda confidence:', '{I1, I2} ⇒ {I5}-oda confidence:', '70%-la strong rules ennikkai (6-la):'],
      hints: ['σ(X) ÷ σ({I1}).', 'I5 irukura ovvoru bill-layum I1, I2 irukku.', 'σ(X) ÷ σ({I1, I2}).', 'Left side-la I5 irukura moonu rules-kkum confidence 1.'], answer: '0.333, 1, 0.5; 3 strong rules: I5 ⇒ I1∧I2, I1∧I5 ⇒ I2, I2∧I5 ⇒ I1.' } },
  { lv: 'a', t: 'Kirana shop with minsup 3', q: '8 bills: {Milk, Bread, Butter}, {Milk, Bread}, {Bread, Tea}, {Milk, Bread, Tea}, {Milk, Tea, Sugar}, {Bread, Butter}, {Milk, Bread, Butter, Tea}, {Tea, Sugar}. minsup = 3.',
    steps: [{ l: 'Size of L1 (items with σ ≥ 3):', pre: R`|L_1| =`, ans: 4, tol: 0, hint: 'Bread 6, Butter 3, Milk 5, Tea 5, Sugar 2.' },
      { l: 'Size of C2:', pre: R`\binom{4}{2} =`, ans: 6, tol: 0, hint: 'Pairs of the 4 frequent items.' },
      { l: 'Size of L2:', pre: R`|L_2| =`, ans: 4, tol: 0, hint: '{Bread,Butter} 3, {Bread,Milk} 4, {Bread,Tea} 3, {Milk,Tea} 3; {Butter,Milk} 2 and {Butter,Tea} 1 fail.' },
      { l: 'Support count of the only C3 candidate {Bread, Milk, Tea}:', pre: R`\sigma(\{B, M, T\}) =`, ans: 2, tol: 0, hint: 'Bills 4 and 7 only.' },
      { l: 'Lift of {Butter} ⇒ {Bread} (confidence 3/3):', pre: R`\frac{1}{6/8} =`, ans: 1.3333, tol: 0.003, hint: 'Confidence 1 divided by the support of Bread, 6/8.' }],
    answer: 'L1 = 4, C2 = 6, L2 = 4; {Bread, Milk, Tea} has σ = 2 < 3 so L3 = ∅; Butter ⇒ Bread has lift 1.33.',
    tg: { t: 'minsup 3-oda kirana kadai', q: '8 bills: {Milk, Bread, Butter}, {Milk, Bread}, {Bread, Tea}, {Milk, Bread, Tea}, {Milk, Tea, Sugar}, {Bread, Butter}, {Milk, Bread, Butter, Tea}, {Tea, Sugar}. minsup = 3.',
      steps: ['L1 size (σ ≥ 3 items):', 'C2 size:', 'L2 size:', 'Ore C3 candidate {Bread, Milk, Tea}-oda support count:', '{Butter} ⇒ {Bread}-oda lift (confidence 3/3):'],
      hints: ['Bread 6, Butter 3, Milk 5, Tea 5, Sugar 2.', '4 frequent items-oda pairs.', '{Bread,Butter} 3, {Bread,Milk} 4, {Bread,Tea} 3, {Milk,Tea} 3; {Butter,Milk} 2, {Butter,Tea} 1 fail.', 'Bills 4, 7 mattum.', 'Confidence 1-a Bread support 6/8-aal divide.'], answer: 'L1 = 4, C2 = 6, L2 = 4; {Bread, Milk, Tea}-ku σ = 2 < 3 so L3 = ∅; Butter ⇒ Bread lift 1.33.' } },
];

/* ---------- Try it yourself ---------- */
const HK_SETS = "[set(t) for t in D]";
const SHOP_IN1 = `8
Milk Bread Butter
Milk Bread
Bread Tea
Milk Bread Tea
Milk Tea Sugar
Bread Butter
Milk Bread Butter Tea
Tea Sugar
3`;
const SHOP_IN2 = `5
Idli Dosa Chutney
Idli Chutney
Dosa Chutney Sambar
Idli Dosa Chutney Sambar
Idli Sambar
2`;
const PROJ_TAIL = `
freq = apriori(D, 2)
for k in range(1, 4):
    Lk = sorted(X for X in freq if len(X) == k)
    print(f"L{k}:", Lk)
print("Frequent itemsets:", len(freq))
strong = all_rules(freq, 0.7)
for A, B, conf in strong:
    print(A, "=>", B, f"{conf:.2f}")
print("Strong rules:", len(strong))`;

const TRYIT = [
  { label: 'Basic', title: 'Support count of an itemset', task: 'Complete <code>support_count(itemset, transactions)</code>: return how many transactions (each a Python <code>set</code>) contain <b>every</b> item of <code>itemset</code>. The checks also call it with other data.',
    starter: `${PY_DATA}

def support_count(itemset, transactions):
    # count the transactions t with set(itemset) <= t
    return 0

T = [set(t) for t in D]
print("support count of ('I1', 'I2') =", support_count(("I1", "I2"), T))`, input: '',
    tests: [["σ({I1, I2}) = 4 on the table", `support_count(("I1", "I2"), ${HK_SETS}) == 4`], ["σ({I1, I2, I5}) = 2", `support_count(("I1", "I2", "I5"), ${HK_SETS}) == 2`], ["other data: σ({b, c}) = 2", "support_count(('b', 'c'), [{'a', 'b', 'c'}, {'b'}, {'c', 'b'}]) == 2"], ["a single item: σ({I2}) = 7", `support_count(("I2",), ${HK_SETS}) == 7`], ['prints ... = 4', /=\s*4\s*$/]],
    hint: 'return sum(1 for t in transactions if set(itemset) <= t)',
    sol: `${PY_DATA}

def support_count(itemset, transactions):
    return sum(1 for t in transactions if set(itemset) <= t)

T = [set(t) for t in D]
print("support count of ('I1', 'I2') =", support_count(("I1", "I2"), T))`,
    tg: { task: '<code>support_count(itemset, transactions)</code>-a complete pannunga: <code>itemset</code>-oda <b>ella</b> items-um irukura transactions (ovvonnum Python <code>set</code>) ennikkai-a return pannanum. Checks vera data-oda-um call pannum.', plan: 'Ovvoru transaction t-kkum set(itemset) <= t check pannunga → True-va count pannunga → return.', hint: 'return sum(1 for t in transactions if set(itemset) <= t)' } },

  { label: 'Basic', title: 'Level 1: C1 and L1', task: 'Write <code>frequent_items(transactions, minsup)</code> that returns a <b>dictionary</b> <code>{(item,): count}</code> for every single item whose count is <b>≥ minsup</b>. Keys are 1-item tuples. The program prints L1 sorted.',
    starter: `${PY_DATA}

def frequent_items(transactions, minsup):
    # 1. count every item (a dictionary item -> count)
    # 2. keep the items with count >= minsup, as {(item,): count}
    return {}

T = [set(t) for t in D]
print(sorted(frequent_items(T, 2).items()))`, input: '',
    tests: [['minsup 2: all 5 items', `frequent_items(${HK_SETS}, 2) == {('I1',): 6, ('I2',): 7, ('I3',): 6, ('I4',): 2, ('I5',): 2}`], ['minsup 3: I4 and I5 drop out (≥, not >)', `frequent_items(${HK_SETS}, 3) == {('I1',): 6, ('I2',): 7, ('I3',): 6}`], ['other data', "frequent_items([{'tea', 'milk'}, {'tea'}, {'bun'}], 2) == {('tea',): 2}"], ['prints L1', /\('I4',\), 2\)/]],
    hint: 'counts = {} → for t in transactions: for item in t: counts[item] = counts.get(item, 0) + 1 → return {(i,): n for i, n in counts.items() if n >= minsup}',
    sol: `${PY_DATA}

def frequent_items(transactions, minsup):
    counts = {}
    for t in transactions:
        for item in t:
            counts[item] = counts.get(item, 0) + 1
    return {(i,): n for i, n in counts.items() if n >= minsup}

T = [set(t) for t in D]
print(sorted(frequent_items(T, 2).items()))`,
    tg: { task: '<code>frequent_items(transactions, minsup)</code> ezhudhunga: count <b>≥ minsup</b> irukura ovvoru single item-kkum <code>{(item,): count}</code> <b>dictionary</b> return pannanum. Keys 1-item tuples. Program L1-a sort panni print pannum.', plan: 'Empty dictionary → ovvoru transaction, ovvoru item-kkum +1 → count ≥ minsup aanadha (item,) key-oda vechukko.', hint: 'counts = {} → for t in transactions: for item in t: counts[item] = counts.get(item, 0) + 1 → return {(i,): n for i, n in counts.items() if n >= minsup}' } },

  { label: 'Basic', title: 'The prune check', task: 'Write <code>has_infrequent_subset(c, L_prev)</code>: return <code>True</code> if some subset of <code>c</code> with one item fewer is <b>not</b> in <code>L_prev</code> (so c must be pruned), else <code>False</code>. Use <code>itertools.combinations</code>.',
    starter: `from itertools import combinations

L2 = {("I1", "I2"): 4, ("I1", "I3"): 4, ("I1", "I5"): 2,
      ("I2", "I3"): 4, ("I2", "I4"): 2, ("I2", "I5"): 2}

def has_infrequent_subset(c, L_prev):
    # look at every subset of size len(c) - 1
    return None

print(has_infrequent_subset(("I1", "I3", "I5"), L2))`, input: '',
    tests: [['{I1, I3, I5} must be pruned ({I3, I5} missing)', "has_infrequent_subset(('I1', 'I3', 'I5'), L2) is True"], ['{I1, I2, I3} is kept', "has_infrequent_subset(('I1', 'I2', 'I3'), L2) is False"], ['{I2, I4, I5} must be pruned', "has_infrequent_subset(('I2', 'I4', 'I5'), L2) is True"], ['works for size 4 too', "has_infrequent_subset(('a', 'b', 'c', 'd'), {('a', 'b', 'c'), ('a', 'b', 'd'), ('a', 'c', 'd')}) is True and has_infrequent_subset(('a', 'b', 'c', 'd'), {('a', 'b', 'c'), ('a', 'b', 'd'), ('a', 'c', 'd'), ('b', 'c', 'd')}) is False"], ['prints True', /^True\s*$/]],
    hint: 'for s in combinations(c, len(c) - 1): if s not in L_prev: return True · after the loop: return False',
    sol: `from itertools import combinations

L2 = {("I1", "I2"): 4, ("I1", "I3"): 4, ("I1", "I5"): 2,
      ("I2", "I3"): 4, ("I2", "I4"): 2, ("I2", "I5"): 2}

def has_infrequent_subset(c, L_prev):
    for s in combinations(c, len(c) - 1):
        if s not in L_prev:
            return True
    return False

print(has_infrequent_subset(("I1", "I3", "I5"), L2))`,
    tg: { task: '<code>has_infrequent_subset(c, L_prev)</code> ezhudhunga: <code>c</code>-oda oru item kammiyaana edhaavadhu subset <code>L_prev</code>-la <b>illa</b>-na <code>True</code> (appo c prune aaganum), illaatti <code>False</code>. <code>itertools.combinations</code> use pannunga.', plan: 'combinations(c, len(c) − 1)-la ovvoru subset-ayum paarunga → L_prev-la illa-na udane True → loop mudinjaa False.', hint: 'for s in combinations(c, len(c) - 1): if s not in L_prev: return True · loop-ku appuram: return False' } },

  { label: 'Challenge', title: 'apriori_gen: join and prune', task: 'Write <code>apriori_gen(L_prev, k)</code>: <code>L_prev</code> holds sorted (k−1)-item tuples (a dict or a set). Join every two of them that share the first <b>k − 2</b> items, prune a candidate if any (k−1)-subset is not in <code>L_prev</code>, and return the candidates as a <b>sorted list</b> of tuples.',
    starter: `from itertools import combinations

L2 = {("I1", "I2"): 4, ("I1", "I3"): 4, ("I1", "I5"): 2,
      ("I2", "I3"): 4, ("I2", "I4"): 2, ("I2", "I5"): 2}

def apriori_gen(L_prev, k):
    # prev = sorted(L_prev); for every pair i < j:
    #   join if prev[i][:k-2] == prev[j][:k-2]  ->  c = prev[i] + (prev[j][-1],)
    #   keep c only if every subset in combinations(c, k - 1) is in L_prev
    return []

print(apriori_gen(L2, 3))`, input: '',
    tests: [['C3 of the table', "apriori_gen(L2, 3) == [('I1', 'I2', 'I3'), ('I1', 'I2', 'I5')]"], ['k = 2 joins every pair of items', "apriori_gen({('a',): 3, ('b',): 2, ('c',): 5}, 2) == [('a', 'b'), ('a', 'c'), ('b', 'c')]"], ['kirana L2 (minsup 2): {Bread, Butter, Tea} is pruned', "apriori_gen({('Bread', 'Butter'): 3, ('Bread', 'Milk'): 4, ('Bread', 'Tea'): 3, ('Butter', 'Milk'): 2, ('Milk', 'Tea'): 3, ('Sugar', 'Tea'): 2}, 3) == [('Bread', 'Butter', 'Milk'), ('Bread', 'Milk', 'Tea')]"], ['level 4 of the table is pruned away; a full triangle joins', "apriori_gen({('I1', 'I2', 'I3'): 2, ('I1', 'I2', 'I5'): 2}, 4) == [] and apriori_gen({('a', 'b'), ('a', 'c'), ('b', 'c')}, 3) == [('a', 'b', 'c')]"], ['prints C3', /\[\('I1', 'I2', 'I3'\), \('I1', 'I2', 'I5'\)\]/]],
    hint: 'prev = sorted(L_prev) · two loops i, j with j > i · if a[:k-2] == b[:k-2]: c = a + (b[-1],) · if all(s in L_prev for s in combinations(c, k - 1)): C.append(c) · return sorted(C)',
    sol: `from itertools import combinations

L2 = {("I1", "I2"): 4, ("I1", "I3"): 4, ("I1", "I5"): 2,
      ("I2", "I3"): 4, ("I2", "I4"): 2, ("I2", "I5"): 2}

def apriori_gen(L_prev, k):
    prev = sorted(L_prev)
    C = []
    for i in range(len(prev)):
        for j in range(i + 1, len(prev)):
            a, b = prev[i], prev[j]
            if a[:k-2] == b[:k-2]:
                c = a + (b[-1],)
                if all(s in L_prev for s in combinations(c, k - 1)):
                    C.append(c)
    return sorted(C)

print(apriori_gen(L2, 3))`,
    tg: { task: '<code>apriori_gen(L_prev, k)</code> ezhudhunga: <code>L_prev</code>-la sorted (k−1)-item tuples (dict illa set). Modhal <b>k − 2</b> items share pannura ovvoru rendaiyum join pannunga, edhaavadhu (k−1)-subset <code>L_prev</code>-la illa-na candidate-a prune pannunga, candidates-a tuples-oda <b>sorted list</b>-aa return pannunga.', plan: 'prev = sorted(L_prev) → i < j jodigal → prefix a[:k-2] == b[:k-2]-na c = a + (b[-1],) → combinations(c, k − 1) ellam L_prev-la irundhaa append → sorted(C) return.', hint: 'prev = sorted(L_prev) · i, j rendu loops, j > i · if a[:k-2] == b[:k-2]: c = a + (b[-1],) · if all(s in L_prev for s in combinations(c, k - 1)): C.append(c) · return sorted(C)' } },

  { label: 'Challenge', title: 'Rules from one frequent itemset', task: 'Write <code>rules_from(X, sup, minconf)</code>: <code>X</code> is a sorted tuple, <code>sup</code> a dictionary of support counts (it has every subset of X). For every non-empty proper subset A (in the order of <code>combinations(X, 1)</code>, then <code>combinations(X, 2)</code>, …) make B = the other items of X; keep <code>(A, B, conf)</code> when conf = sup[X] / sup[A] ≥ minconf.',
    starter: `from itertools import combinations

SUP = {("I1",): 6, ("I2",): 7, ("I5",): 2, ("I1", "I2"): 4, ("I1", "I5"): 2,
       ("I2", "I5"): 2, ("I1", "I2", "I5"): 2}

def rules_from(X, sup, minconf):
    # for r in 1 .. len(X) - 1, for A in combinations(X, r):
    #   B = items of X not in A;  conf = sup[X] / sup[A];  keep (A, B, conf) if conf >= minconf
    return []

for A, B, conf in rules_from(("I1", "I2", "I5"), SUP, 0.7):
    print(A, "=>", B, round(conf, 2))`, input: '',
    tests: [['3 strong rules at 70%', "isinstance(rules_from(('I1', 'I2', 'I5'), SUP, 0.7), list) and len(rules_from(('I1', 'I2', 'I5'), SUP, 0.7)) == 3"], ["contains (('I5',), ('I1', 'I2'), 1.0)", "(('I5',), ('I1', 'I2'), 1.0) in rules_from(('I1', 'I2', 'I5'), SUP, 0.7)"], ['minconf 0 gives all 2^3 − 2 = 6 rules, the first is I1 ⇒ I2, I5', "len(rules_from(('I1', 'I2', 'I5'), SUP, 0)) == 6 and rules_from(('I1', 'I2', 'I5'), SUP, 0)[0][:2] == (('I1',), ('I2', 'I5'))"], ['other data: Milk ⇒ Bread 0.8', "rules_from(('Bread', 'Milk'), {('Bread',): 6, ('Milk',): 5, ('Bread', 'Milk'): 4}, 0.7) == [(('Milk',), ('Bread',), 0.8)]"], ['prints three rules', /I5',\) => \('I1', 'I2'\) 1\.0/]],
    hint: 'out = [] · for r in range(1, len(X)): for A in combinations(X, r): B = tuple(i for i in X if i not in A); conf = sup[X] / sup[A]; if conf >= minconf: out.append((A, B, conf)) · return out',
    sol: `from itertools import combinations

SUP = {("I1",): 6, ("I2",): 7, ("I5",): 2, ("I1", "I2"): 4, ("I1", "I5"): 2,
       ("I2", "I5"): 2, ("I1", "I2", "I5"): 2}

${PY_RULES}

for A, B, conf in rules_from(("I1", "I2", "I5"), SUP, 0.7):
    print(A, "=>", B, round(conf, 2))`,
    tg: { task: '<code>rules_from(X, sup, minconf)</code> ezhudhunga: <code>X</code> sorted tuple, <code>sup</code> support counts dictionary (X-oda ella subsets-um irukku). Ovvoru non-empty proper subset A-kkum (<code>combinations(X, 1)</code>, appuram <code>combinations(X, 2)</code>, … order-la) B = X-oda matha items; conf = sup[X] / sup[A] ≥ minconf-na <code>(A, B, conf)</code> vechukko.', plan: 'r = 1 to len(X) − 1 → combinations(X, r)-la ovvoru A → B = A-la illaadha items → conf → minconf check → list-la serthu return.', hint: 'out = [] · for r in range(1, len(X)): for A in combinations(X, r): B = tuple(i for i in X if i not in A); conf = sup[X] / sup[A]; if conf >= minconf: out.append((A, B, conf)) · return out' } },

  { label: 'Real-world', title: 'Kirana shop: which pairs sell together?', story: 'Selvi runs a kirana shop in Coimbatore. She types the day\'s bills into a small program and wants to see which <b>pairs</b> of items are bought together often enough to keep side by side.',
    task: 'Read <b>n</b>, then n lines (one bill, items separated by spaces), then the minimum support count. Print every <b>frequent pair</b> in sorted order as <code>Bread, Milk: 4</code> (items sorted inside the pair), then <code>Frequent pairs: …</code>. Use Apriori: only pairs of <b>frequent items</b> are candidates.',
    starter: `n = int(input())
bills = [set(input().split()) for _ in range(n)]
minsup = int(input())

# 1. count single items; keep the frequent ones (sorted)
# 2. candidate pairs = combinations of the frequent items
# 3. count each pair in the bills; print the frequent ones as "A, B: count"
print("Frequent pairs: 0")`, input: SHOP_IN1,
    tests: [['Bread, Milk: 4', /Bread, Milk: 4/], ['Bread, Butter: 3 and Milk, Tea: 3', /Bread, Butter: 3[\s\S]*Milk, Tea: 3/], ['Butter, Milk (count 2) is not printed', /^(?![\s\S]*Butter, Milk)[\s\S]*Frequent pairs/], ['Frequent pairs: 4', /Frequent pairs: 4/], ['another shop: Chutney, Idli: 3 and Frequent pairs: 6', /Chutney, Idli: 3[\s\S]*Frequent pairs: 6/, SHOP_IN2]],
    hint: 'items = sorted(i for i in set().union(*bills) if sum(1 for b in bills if i in b) >= minsup) · for p in combinations(items, 2): n = sum(1 for b in bills if set(p) <= b) · if n >= minsup: print(f"{p[0]}, {p[1]}: {n}")',
    sol: `from itertools import combinations

n = int(input())
bills = [set(input().split()) for _ in range(n)]
minsup = int(input())

items = sorted(i for i in set().union(*bills) if sum(1 for b in bills if i in b) >= minsup)
found = 0
for p in combinations(items, 2):
    cnt = sum(1 for b in bills if set(p) <= b)
    if cnt >= minsup:
        print(f"{p[0]}, {p[1]}: {cnt}")
        found = found + 1
print("Frequent pairs:", found)`,
    tg: { story: 'Selvi Coimbatore-la oru kirana kadai nadathuraanga. Andha naal bills-a oru chinna program-la type panraanga; endha <b>pairs</b> items pakkathu pakkathu vekkura alavukku adhigama serndhu vaangapadudhu nu paakka virumburaanga.',
      task: '<b>n</b>, appuram n lines (oru bill, items space vittu), appuram minimum support count padinga. Ovvoru <b>frequent pair</b>-ayum sorted order-la <code>Bread, Milk: 4</code> maadhiri print pannunga (pair-kulla items sorted), appuram <code>Frequent pairs: …</code>. Apriori use pannunga: <b>frequent items</b>-oda pairs mattum dhaan candidates.',
      plan: 'Bills-a sets-aa padinga → ovvoru item count, frequent items sorted → combinations(items, 2) → ovvoru pair count → ≥ minsup-na print → mottham print.', hint: 'items = sorted(i for i in set().union(*bills) if sum(1 for b in bills if i in b) >= minsup) · for p in combinations(items, 2): n = sum(1 for b in bills if set(p) <= b) · if n >= minsup: print(f"{p[0]}, {p[1]}: {n}")' } },

  { label: 'Project', title: 'A complete Apriori miner', story: 'Put the whole topic together into one program, like a small version of a real frequent-pattern library: <b>mine</b> all frequent itemsets level by level (join, prune, count), then <b>explain</b> them as strong rules. <code>support_count</code> and the data are given.',
    task: 'Complete <code>apriori_gen(L_prev, k)</code> (join + prune, sorted list), <code>apriori(D, minsup)</code> (returns a dict: sorted tuple → count, for <b>all</b> levels) and <code>all_rules(freq, minconf)</code> (a list of <code>(A, B, conf)</code> for every frequent itemset with ≥ 2 items, itemsets taken in <code>sorted(freq)</code> order, subsets in <code>combinations</code> order). The program then prints L1, L2, L3, the number of frequent itemsets and the strong rules.',
    starter: `from itertools import combinations

${PY_DATA}

${PY_SUP}

def apriori_gen(L_prev, k):
    # join pairs with the same first k-2 items, prune with combinations(c, k - 1)
    return []

def apriori(D, minsup):
    # T = sets; C = [(i,) for i in sorted items]; loop: count, keep >= minsup,
    # add to the result, k += 1, C = apriori_gen(L, k); stop when C is empty
    return {}

def all_rules(freq, minconf):
    # for X in sorted(freq) with len(X) >= 2: every non-empty proper subset A,
    # B = X without A, conf = freq[X] / freq[A]; keep (A, B, conf) if conf >= minconf
    return []
${PROJ_TAIL}`,
    sol: `from itertools import combinations

${PY_DATA}

${PY_SUP}

def apriori_gen(L_prev, k):
    prev = sorted(L_prev)
    C = []
    for i in range(len(prev)):
        for j in range(i + 1, len(prev)):
            a, b = prev[i], prev[j]
            if a[:k-2] == b[:k-2]:
                c = a + (b[-1],)
                if all(s in L_prev for s in combinations(c, k - 1)):
                    C.append(c)
    return sorted(C)

def apriori(D, minsup):
    T = [set(t) for t in D]
    C = [(i,) for i in sorted(set().union(*T))]
    k = 1
    frequent = {}
    while C:
        counts = {c: support_count(c, T) for c in C}
        L = {c: n for c, n in counts.items() if n >= minsup}
        frequent.update(L)
        k = k + 1
        C = apriori_gen(L, k)
    return frequent

def all_rules(freq, minconf):
    out = []
    for X in sorted(freq):
        if len(X) < 2:
            continue
        for r in range(1, len(X)):
            for A in combinations(X, r):
                B = tuple(i for i in X if i not in A)
                conf = freq[X] / freq[A]
                if conf >= minconf:
                    out.append((A, B, conf))
    return out
${PROJ_TAIL}`,
    input: '',
    tests: [['13 frequent itemsets on the table', "isinstance(apriori(D, 2), dict) and len(apriori(D, 2)) == 13"], ['L3 = {I1,I2,I3}:2 and {I1,I2,I5}:2', "isinstance(apriori(D, 2), dict) and {X: n for X, n in apriori(D, 2).items() if len(X) == 3} == {('I1', 'I2', 'I3'): 2, ('I1', 'I2', 'I5'): 2}"], ['minsup 3 on the table: 6 itemsets, none of size 3', "isinstance(apriori(D, 3), dict) and len(apriori(D, 3)) == 6 and max(len(X) for X in apriori(D, 3)) == 2"], ['kirana bills, minsup 3: 8 itemsets ({Bread, Milk, Tea} fails the count)', "isinstance(apriori([['Milk', 'Bread', 'Butter'], ['Milk', 'Bread'], ['Bread', 'Tea'], ['Milk', 'Bread', 'Tea'], ['Milk', 'Tea', 'Sugar'], ['Bread', 'Butter'], ['Milk', 'Bread', 'Butter', 'Tea'], ['Tea', 'Sugar']], 3), dict) and len(apriori([['Milk', 'Bread', 'Butter'], ['Milk', 'Bread'], ['Bread', 'Tea'], ['Milk', 'Bread', 'Tea'], ['Milk', 'Tea', 'Sugar'], ['Bread', 'Butter'], ['Milk', 'Bread', 'Butter', 'Tea'], ['Tea', 'Sugar']], 3)) == 8"], ['apriori_gen prunes level 4 to nothing', "apriori_gen({('I1', 'I2', 'I3'): 2, ('I1', 'I2', 'I5'): 2}, 4) == [] and apriori_gen({('a', 'b'), ('a', 'c'), ('b', 'c')}, 3) == [('a', 'b', 'c')]"], ['6 strong rules at 70%, including I5 ⇒ I1, I2', "isinstance(all_rules(apriori(D, 2), 0.7), list) and len(all_rules(apriori(D, 2), 0.7)) == 6 and (('I5',), ('I1', 'I2'), 1.0) in all_rules(apriori(D, 2), 0.7)"], ['prints Frequent itemsets: 13 and Strong rules: 6', /Frequent itemsets: 13[\s\S]*Strong rules: 6/]],
    hint: 'apriori_gen: sorted prev, two loops, prefix test, prune with all(...). apriori: the while C loop of slide 5. all_rules: loop over sorted(freq), skip size 1, then the rules_from loops.',
    tg: { story: 'Mottha topic-ayum oru working program-aa serunga, real frequent-pattern library-oda chinna version maadhiri: ella frequent itemsets-ayum level by level <b>mine</b> pannunga (join, prune, count), appuram avangala strong rules-aa <b>explain</b> pannunga. <code>support_count</code>, data kuduthirukku.',
      task: '<code>apriori_gen(L_prev, k)</code> (join + prune, sorted list), <code>apriori(D, minsup)</code> (<b>ella</b> levels-kkum sorted tuple → count dict return), <code>all_rules(freq, minconf)</code> (≥ 2 items irukura ovvoru frequent itemset-kkum <code>(A, B, conf)</code> list; itemsets <code>sorted(freq)</code> order-la, subsets <code>combinations</code> order-la) — moonaiyum complete pannunga. Appuram program L1, L2, L3, frequent itemsets ennikkai, strong rules print pannum.',
      plan: '(1) apriori_gen: sorted prev, i < j, prefix same-na join, ella (k−1)-subsets-um irundhaa vechukko. (2) apriori: C1 = single items; while C: count, ≥ minsup filter, result-la serthu, k + 1, C = apriori_gen. (3) all_rules: sorted(freq), size 1 skip, ovvoru A-kkum conf check.', hint: 'apriori_gen: sorted prev, rendu loops, prefix test, all(...)-oda prune. apriori: slide 5-oda while C loop. all_rules: sorted(freq) mela loop, size 1 skip, appuram rules_from loops.' } },

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'Every item is frequent, even Sugar in 2 of 8 bills',
    story: 'Selvi sets the minimum support to 0.4: an item is frequent only if it is in at least 40 % of her 8 bills, so in at least 4 bills (0.4 × 8 = 3.2). Bread is in 6 bills, Milk and Tea in 5, Butter in 3 and Sugar in only 2. So L1 should hold only Bread (0.75), Milk (0.625) and Tea (0.625). Run the code: all 5 items come out as frequent, even Sugar with support 0.25.',
    task: 'Make <code>frequent_items(bills, min_support)</code> correct: <code>min_support</code> is a fraction of the bills (0.4 = 40 %), and it returns a dictionary <code>{item: support}</code> of the items whose support is at least <code>min_support</code>. Change only the line that is wrong.',
    starter: `bills = [["Milk", "Bread", "Butter"], ["Milk", "Bread"],
         ["Bread", "Tea"], ["Milk", "Bread", "Tea"],
         ["Milk", "Tea", "Sugar"], ["Bread", "Butter"],
         ["Milk", "Bread", "Butter", "Tea"], ["Tea", "Sugar"]]

def frequent_items(bills, min_support):
    n = len(bills)
    counts = {}
    for b in bills:
        for item in b:
            counts[item] = counts.get(item, 0) + 1
    return {i: c / n for i, c in counts.items()
            if c >= min_support}

print("L1:", frequent_items(bills, 0.4))`, input: '',
    tests: [["Selvi's 8 bills at 0.4: L1 = Bread 0.75, Milk 0.625, Tea 0.625", "(lambda r: isinstance(r, dict) and sorted(r) == ['Bread', 'Milk', 'Tea'] and abs(r['Bread'] - 0.75) < 1e-9 and abs(r['Milk'] - 0.625) < 1e-9)(frequent_items(bills, 0.4))"],
      ['at 0.3, Butter (3 of 8 = 0.375) joins; Sugar (0.25) stays out', "(lambda r: isinstance(r, dict) and sorted(r) == ['Bread', 'Butter', 'Milk', 'Tea'])(frequent_items(bills, 0.3))"],
      ['other bills at 0.5: a (0.75) and b (exactly 0.5) are frequent, c (0.25) is not', "(lambda r: isinstance(r, dict) and sorted(r) == ['a', 'b'] and abs(r['a'] - 0.75) < 1e-9 and abs(r['b'] - 0.5) < 1e-9)(frequent_items([['a', 'b'], ['a'], ['a', 'c'], ['b']], 0.5))"],
      ['min_support 1.0 keeps only an item that is in every bill', "(lambda r: isinstance(r, dict) and list(r) == ['x'] and abs(r['x'] - 1) < 1e-9)(frequent_items([['x', 'y'], ['x'], ['x', 'z']], 1.0))"]],
    hint: 'min_support is a share of the bills, but c is a number of bills. Compare like with like: c / n >= min_support.',
    sol: `bills = [["Milk", "Bread", "Butter"], ["Milk", "Bread"],
         ["Bread", "Tea"], ["Milk", "Bread", "Tea"],
         ["Milk", "Tea", "Sugar"], ["Bread", "Butter"],
         ["Milk", "Bread", "Butter", "Tea"], ["Tea", "Sugar"]]

def frequent_items(bills, min_support):
    n = len(bills)
    counts = {}
    for b in bills:
        for item in b:
            counts[item] = counts.get(item, 0) + 1
    return {i: c / n for i, c in counts.items()
            if c / n >= min_support}        # a share, like 0.4

print("L1:", frequent_items(bills, 0.4))`,
    why: 'The threshold 0.4 is a <b>fraction</b> of the bills, but the code compared it with the raw <b>count</b> c. Every item that appears even once has c ≥ 1 &gt; 0.4, so all 5 items passed. At level 2 Apriori would then join all 10 pairs instead of 3, and its pruning would save nothing: "frequent" would just mean "seen at least once". <b>Rule:</b> compare like with like: the relative support σ(X) / n with a fractional minsup (0.4 = 40 %), or the count σ(X) with a count minsup (here 0.4 × 8 = 3.2, so at least 4 bills).',
    tg: { story: 'Selvi minimum support-a 0.4 nu vechaanga: oru item avanga 8 bills-la kammiyaa 40 %-la irundhaa dhaan frequent, adhaavadhu kammiyaa 4 bills-la (0.4 × 8 = 3.2). Bread 6 bills-la, Milk, Tea 5-la, Butter 3-la, Sugar 2-la mattum. So L1-la Bread (0.75), Milk (0.625), Tea (0.625) mattum dhaan irukkanum. Code-a run pannunga: 5 items-um frequent-aa varudhu, support 0.25 irukura Sugar kooda.',
      task: '<code>frequent_items(bills, min_support)</code>-a sariyaakkunga: <code>min_support</code> bills-oda oru fraction (0.4 = 40 %); support <code>min_support</code>-ku samam illa adhukku mela irukura items-oda <code>{item: support}</code> dictionary-a return pannanum. Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → L1-la 0.25, 0.375 maadhiri 0.4-ku keezha irukura supports-a paarunga → if condition endha number-a min_support-oda compare pannudhu nu paarunga → adha fraction-aa maathunga.',
      hint: 'min_support bills-oda pangu, aana c bills ennikkai. Ore maadhiri numbers-a compare pannunga: c / n >= min_support.',
      why: 'Threshold 0.4 bills-oda <b>fraction</b>, aana code adha raw <b>count</b> c-oda compare pannuchu. Oru thadava vandha item-kku kooda c ≥ 1 &gt; 0.4, so 5 items-um pass aayiduchu. Level 2-la Apriori 3 pairs-ku badhila 10 pairs-ayum join pannum, pruning edhuvum save pannaadhu: "frequent" na "oru thadava paathadhu" nu aayidum. <b>Rule:</b> ore maadhiri numbers-a compare pannunga: relative support σ(X) / n-a fraction minsup-oda (0.4 = 40 %), illa count σ(X)-a count minsup-oda (inga 0.4 × 8 = 3.2, so kammiyaa 4 bills).' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { err: /unhashable type: 'set'/, en: '<b>unhashable type: \'set\'</b>: a <code>set</code> cannot be a dictionary key (it can change). Use a sorted <code>tuple</code> (<code>tuple(sorted(items))</code>) or a <code>frozenset</code> as the key for an itemset.', tg: '<b>unhashable type: \'set\'</b>: <code>set</code> dictionary key-aa irukka mudiyaadhu (adhu maaralaam). Itemset-ku key-aa sorted <code>tuple</code> (<code>tuple(sorted(items))</code>) illa <code>frozenset</code> use pannunga.' },
  { code: /\[\s*:\s*k\s*-\s*1\s*\]\s*==/, en: 'The join compares the first <b>k − 2</b> items (<code>a[:k-2] == b[:k-2]</code>), not k − 1. Two different (k−1)-itemsets never agree on all k − 1 items, so your C<sub>k</sub> stays empty.', tg: 'Join modhal <b>k − 2</b> items-a compare pannum (<code>a[:k-2] == b[:k-2]</code>), k − 1 illa. Rendu vera vera (k−1)-itemsets k − 1 items-layum same-aa irukkave mudiyaadhu, so unga C<sub>k</sub> empty-aave irukkum.' },
  { code: /combinations\(\s*c\s*,\s*k\s*\)/, en: 'For the prune use subsets of size <b>k − 1</b>: <code>combinations(c, k - 1)</code>. <code>combinations(c, k)</code> is only c itself, so nothing is ever pruned.', tg: 'Prune-ku size <b>k − 1</b> subsets use pannunga: <code>combinations(c, k - 1)</code>. <code>combinations(c, k)</code> c mattum dhaan, so edhuvum prune aagaadhu.' },
  { code: /[\w)\]]\s*>\s*min_?sup\b/, en: 'An itemset is frequent when its count is <b>≥ minsup</b>. With <code>&gt;</code> you lose every itemset whose count is exactly minsup ({I4}, {I5}, {I1, I5}, … in our table).', tg: 'Count <b>≥ minsup</b>-na itemset frequent. <code>&gt;</code> use panna sariyaa minsup count irukura ellaa itemsets-um poidum (namma table-la {I4}, {I5}, {I1, I5}, …).' },
  { code: /\/\s*\w*\[\s*(B|rhs|cons\w*)\s*\]/, en: 'Confidence divides by the support of the <b>left</b> side: <code>sup[X] / sup[A]</code>. Dividing by the right side B gives the confidence of the reverse rule.', tg: 'Confidence <b>left</b> side support-aal divide aagum: <code>sup[X] / sup[A]</code>. Right side B-aal divide panna reverse rule-oda confidence varum.' },
  { code: /\bt\s*<=\s*set\(|\bt\.issubset\(/, en: 'The subset test is the wrong way round. A transaction t contains itemset c when <code>set(c) &lt;= t</code> (c is inside t), not <code>t &lt;= set(c)</code>.', tg: 'Subset test thalaikeezha irukku. Transaction t-la itemset c irukka <code>set(c) &lt;= t</code> (c, t-kulla), <code>t &lt;= set(c)</code> illa.' },
  { err: /KeyError/, en: '<b>KeyError</b> while computing a confidence: <code>sup</code> must contain the support of every subset A. Keep the counts of <b>all</b> levels (<code>frequent.update(L)</code> at every level), and make sure A is a sorted tuple like the keys.', tg: 'Confidence kandupidikkum bodhu <b>KeyError</b>: <code>sup</code>-la ovvoru subset A-oda support-um irukkanum. <b>Ella</b> levels counts-ayum vechukkonga (ovvoru level-layum <code>frequent.update(L)</code>), A keys maadhiri sorted tuple-aa irukka nu paarunga.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define support count and frequent itemset.', co: 'CO2', k: 'K1',
      a: 'The <b>support count</b> σ(X) of an itemset X is the number of transactions in D that contain every item of X. X is a <b>frequent itemset</b> if σ(X) ≥ minsup (the user-given minimum support). Example: σ({I1, I2}) = 4 ≥ 2, so {I1, I2} is frequent.',
      tg: { q: 'Support count, frequent itemset define pannunga.', a: 'σ(X) = X-oda ella items-um irukura transactions ennikkai; σ(X) ≥ minsup-na frequent. Oru example ({I1, I2}: 4 ≥ 2) ezhudhunga.' } },
    { q: 'State the Apriori principle.', co: 'CO2', k: 'K1',
      a: '<b>All non-empty subsets of a frequent itemset must also be frequent.</b> Equivalently, if an itemset is infrequent, all its supersets are infrequent. It holds because support is anti-monotone: X ⊆ Y ⇒ σ(Y) ≤ σ(X).',
      tg: { q: 'Apriori principle sollunga.', a: 'Frequent itemset-oda ella subsets-um frequent; infrequent itemset-oda ella supersets-um infrequent. Reason: X ⊆ Y ⇒ σ(Y) ≤ σ(X) nu serthu ezhudhunga.' } },
    { q: 'What is meant by the anti-monotone property of support?', co: 'CO2', k: 'K2',
      a: 'A measure f is anti-monotone if X ⊆ Y implies f(Y) ≤ f(X): when the set grows the value can only stay or decrease. Support is anti-monotone, e.g. σ({I1}) = 6 ≥ σ({I1, I2}) = 4 ≥ σ({I1, I2, I5}) = 2. This lets Apriori prune supersets of infrequent itemsets.',
      tg: { q: 'Support-oda anti-monotone property na enna?', a: 'Set periyadhaagum bodhu value same illa kammi. Chain example 6 ≥ 4 ≥ 2 kudunga, prune-ku use aagudhu nu sollunga.' } },
    { q: 'Prove in one line that X ⊆ Y implies σ(Y) ≤ σ(X).', co: 'CO2', k: 'K2',
      a: `${tex(R`X \subseteq Y \Rightarrow \{t : Y \subseteq t\} \subseteq \{t : X \subseteq t\} \Rightarrow \sigma(Y) \le \sigma(X)`)} Every transaction containing Y also contains X, so the transactions counted for Y are a subset of those counted for X.`,
      tg: { q: 'X ⊆ Y-na σ(Y) ≤ σ(X) nu oru line-la prove pannunga.', a: 'Y irukura transactions set, X irukura transactions set-kulla; subset-la kammi elements. Andha oru line-a ezhudhunga.' } },
    { q: 'Why is the algorithm called "Apriori"?', co: 'CO2', k: 'K1',
      a: 'Because it uses <b>prior knowledge</b> of frequent-itemset properties: the frequent (k−1)-itemsets found in the previous pass are used to generate and prune the k-itemset candidates before the database is scanned again (Agrawal and Srikant, 1994).',
      tg: { q: 'Indha algorithm-ku yen "Apriori" nu peru?', a: 'Munnaadi pass-la kidaicha frequent itemsets-oda "prior knowledge" vechu adutha candidates generate / prune pannum. Agrawal–Srikant 1994 nu mention pannunga.' } },
    { q: 'Distinguish between C<sub>k</sub> and L<sub>k</sub> in Apriori.', co: 'CO2', k: 'K1',
      a: '<b>C<sub>k</sub></b> = candidate k-itemsets: generated from L<sub>k−1</sub> by join and prune, they <i>might</i> be frequent and are counted in a scan. <b>L<sub>k</sub></b> = frequent k-itemsets: the members of C<sub>k</sub> with σ ≥ minsup. Always L<sub>k</sub> ⊆ C<sub>k</sub>. Example: C<sub>2</sub> has 10 pairs, L<sub>2</sub> has 6.',
      tg: { q: 'C_k, L_k vithyaasam sollunga.', a: 'C_k = count panna vendiya candidates (join + prune); L_k = adhula σ ≥ minsup aanadhu. L_k ⊆ C_k; example 10 vs 6.' } },
    { q: 'Explain the join step of Apriori. Why are the items kept sorted?', co: 'CO2', k: 'K2',
      a: 'L<sub>k−1</sub> is joined with itself: two (k−1)-itemsets p, q are joined if their first k−2 items are equal and p<sub>k−1</sub> &lt; q<sub>k−1</sub>; the candidate is p ∪ {q<sub>k−1</sub>}. Sorting (lexicographic order) makes every k-itemset generated <b>exactly once</b> and makes the prefix test meaningful. E.g. {I1, I2} ⋈ {I1, I5} = {I1, I2, I5}.',
      tg: { q: 'Join step explain pannunga. Items yen sorted-aa irukkanum?', a: 'Modhal k−2 items same, kadaisi item p < q → p ∪ {q_last}. Sort panna ovvoru candidate-um oru thadava mattum varum. {I1, I2} ⋈ {I1, I5} example.' } },
    { q: 'Explain the prune step of Apriori with an example.', co: 'CO2', k: 'K2',
      a: 'After the join, a candidate c is removed if any of its (k−1)-subsets is not in L<sub>k−1</sub>; by the Apriori principle it cannot be frequent, so it is never counted. Example: {I1, I3, I5} is pruned because {I3, I5} ∉ L<sub>2</sub> (σ = 1).',
      tg: { q: 'Prune step-a example-oda explain pannunga.', a: 'Join-ku appuram, edhaavadhu (k−1)-subset L_(k−1)-la illa-na c-a thookku (count illa). {I1, I3, I5} ← {I3, I5} σ = 1 example.' } },
    { q: 'If L<sub>1</sub> contains 6 items, how many candidates does C<sub>2</sub> contain? How many itemsets would brute force consider?', co: 'CO2', k: 'K3',
      a: `${tex(R`|C_2| = \binom{6}{2} = \frac{6 \times 5}{2} = 15`)} <span class="mk">1 mark</span> Brute force: ${tex(R`2^6 - 1 = 63`)} non-empty itemsets. <span class="mk">1 mark</span>`,
      tg: { q: 'L1-la 6 items-na C2-la evlo candidates? Brute force evlo itemsets paakkum?', a: '6C2 = 15; 2^6 − 1 = 63. Rendu formula-vum ezhudhunga.' } },
    { q: 'How many database scans does Apriori need? Illustrate.', co: 'CO2', k: 'K2',
      a: 'One scan for every level whose candidate set C<sub>k</sub> is non-empty: about k<sub>max</sub> (or k<sub>max</sub> + 1) scans, where k<sub>max</sub> is the size of the largest frequent itemset. On the 9-transaction table with minsup 2: scans for C1, C2, C3 = <b>3</b>; C4 is empty after pruning.',
      tg: { q: 'Apriori evlo database scans pannum? Example kudunga.', a: 'Non-empty C_k irukura ovvoru level-kkum oru scan; periya frequent itemset size alavukku. 9-transaction table: 3 scans (C4 prune-la empty).' } },
    { q: 'L<sub>2</sub> = {A,B}, {A,C}, {A,D}, {B,C}. Which candidates are in C<sub>3</sub> after join and prune?', co: 'CO2', k: 'K3',
      a: 'Join (same first item A): {A,B,C}, {A,B,D}, {A,C,D}. <span class="mk">1 mark</span> Prune: {A,B,D} needs {B,D} ∉ L<sub>2</sub> → pruned; {A,C,D} needs {C,D} ∉ L<sub>2</sub> → pruned; {A,B,C} has {A,B}, {A,C}, {B,C} all in L<sub>2</sub>. <b>C<sub>3</sub> = {A,B,C}</b>. <span class="mk">1 mark</span>',
      tg: { q: 'L2 = {A,B}, {A,C}, {A,D}, {B,C}. Join, prune-ku appuram C3-la enna?', a: 'Join: ABC, ABD, ACD. Prune: BD, CD L2-la illa. C3 = {A,B,C}.' } },
    { q: 'How are association rules generated from frequent itemsets?', co: 'CO2', k: 'K2',
      a: 'For each frequent itemset X and each non-empty proper subset A of X, output A ⇒ X − A if conf = σ(X) / σ(A) ≥ minconf. All the supports needed are already known from the Apriori run (every subset of a frequent itemset is frequent), so <b>no extra scan</b> is needed; every such rule automatically satisfies minsup.',
      tg: { q: 'Frequent itemsets-la irundhu association rules epdi generate pannuvaanga?', a: 'Ovvoru frequent X, ovvoru non-empty proper subset A: σ(X)/σ(A) ≥ minconf-na A ⇒ X − A. Supports already theriyum, scan venaam nu sollunga.' } },
    { q: 'How many rules can be formed from a frequent k-itemset? Why need not all of them be checked?', co: 'CO2', k: 'K2',
      a: '2<sup>k</sup> − 2 rules (every subset except ∅ and X itself as the left side); e.g. 6 for k = 3. <span class="mk">1 mark</span> For the same X, confidence is anti-monotone in the consequent: if A ⇒ X − A fails minconf, every rule A′ ⇒ X − A′ with A′ ⊂ A fails too, so those need not be computed. <span class="mk">1 mark</span>',
      tg: { q: 'Frequent k-itemset-la irundhu evlo rules? Ellathaiyum yen check panna vendaam?', a: '2^k − 2 (k = 3 → 6). Ore X-kulla, oru rule fail aanaa chinna left side rules-um fail (consequent-la anti-monotone).' } },
    { q: 'In the 9-transaction table σ({I5}) = 2 and σ({I1, I2, I5}) = 2. Find the confidence of {I5} ⇒ {I1, I2} and its support.', co: 'CO2', k: 'K3',
      a: `${tex(R`\text{conf} = \frac{\sigma(\{I1, I2, I5\})}{\sigma(\{I5\})} = \frac22 = 100\%`)} <span class="mk">1 mark</span> ${tex(R`\text{support} = \frac{2}{9} = 22.2\%`)} <span class="mk">1 mark</span> It is a strong rule for minsup 2 and minconf 70%.`,
      tg: { q: '{I5} ⇒ {I1, I2}-oda confidence, support kandupidinga.', a: 'conf = 2/2 = 100%; support = 2/9 = 22.2%. Strong rule nu mudinga.' } },
    { q: 'List the main bottlenecks of the Apriori algorithm.', co: 'CO2', k: 'K1',
      a: '(1) It may generate a <b>huge number of candidates</b>: 10<sup>4</sup> frequent items give about 5 × 10<sup>7</sup> candidate pairs, and a frequent 100-itemset has 2<sup>100</sup> − 1 ≈ 1.27 × 10<sup>30</sup> frequent subsets. (2) It needs <b>repeated scans</b> of the database, one per level, and costly subset matching of every transaction against the candidates.',
      tg: { q: 'Apriori-oda main bottlenecks list pannunga.', a: 'Romba candidates (10^4 items → 5 × 10^7 pairs) + romba scans (level-ku onnu) + count panna selavu. Numbers-oda ezhudhunga.' } },
    { q: 'What is transaction reduction in Apriori?', co: 'CO2', k: 'K2',
      a: 'A transaction that contains no frequent k-itemset cannot contain any frequent (k+1)-itemset, so it is marked or removed and not scanned in later passes. A simple case: transactions with fewer than k + 1 items are skipped at level k + 1 (in our table only 4 of the 9 bills are needed at level 3).',
      tg: { q: 'Transaction reduction na enna?', a: 'Frequent k-itemset illaadha transaction (k+1) level-la help pannaadhu, so adutha scans-la skip. Example: level 3-la 4 bills mattum.' } },
    { q: 'Explain the hash-based technique (DHP) for improving Apriori.', co: 'CO2', k: 'K2',
      a: 'While scanning for L<sub>1</sub>, all 2-itemsets of each transaction are hashed into buckets of a hash table and bucket counts are increased. A 2-itemset whose bucket count is below minsup cannot be frequent, so it is left out of C<sub>2</sub>. This greatly reduces |C<sub>2</sub>|, the most expensive level.',
      tg: { q: 'Hash-based technique (DHP) explain pannunga.', a: 'L1 scan pannum bodhe ovvoru transaction pairs-ayum buckets-la hash; bucket count < minsup-na andha pairs C2-la venaam. C2 romba chinnadhaagum.' } },
    { q: 'What is partitioning in frequent itemset mining?', co: 'CO2', k: 'K2',
      a: 'D is divided into n non-overlapping partitions that fit in memory. Phase 1: find the local frequent itemsets of each partition (local minsup = minsup × partition size / |D|). Any globally frequent itemset must be locally frequent in at least one partition. Phase 2: one more scan counts these candidates in D. Only <b>2 scans</b> in total.',
      tg: { q: 'Partitioning na enna?', a: 'D-a memory-la fit aagura parts-aa piri; ovvoru part-la local frequent itemsets; globally frequent kandippa oru part-la local frequent; rendaavadhu scan-la check. 2 scans mattum.' } },
    { q: 'How does FP-growth differ from Apriori?', co: 'CO2', k: 'K2',
      a: 'Apriori generates candidates level by level and scans D once per level. FP-growth scans D only <b>twice</b> to build a compressed FP-tree and then mines frequent patterns from the tree by divide and conquer, with <b>no candidate generation</b>. It is usually much faster on dense data.',
      tg: { q: 'FP-growth Apriori-la irundhu epdi vera?', a: 'Apriori: candidates + level-ku oru scan. FP-growth: 2 scans-la FP-tree, candidate generation illa, fast.' } },
    { q: 'What is the vertical data format used by ECLAT? Give an example.', co: 'CO2', k: 'K2',
      a: 'Instead of TID → items (horizontal), each item is stored with its <b>TID-set</b> (the transactions containing it). The support of an itemset is the size of the intersection of TID-sets. Example: tid(I1) = {T100, T400, T500, T700, T800, T900}, tid(I2) = {T100, T200, T300, T400, T600, T800, T900}; tid(I1) ∩ tid(I2) = {T100, T400, T800, T900} → σ({I1, I2}) = 4.',
      tg: { q: 'ECLAT use pannura vertical data format enna? Example kudunga.', a: 'Item → TID-set; support = TID-sets intersection size. I1 ∩ I2 = {T100, T400, T800, T900} → 4 example.' } },
  ],
  partB: [
    { q: 'Explain the Apriori algorithm for mining frequent itemsets. Give the pseudocode, explain the join and prune steps, and state how the Apriori principle makes the algorithm efficient.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Problem and principle</b> <span class="mk">3 marks</span> Find all X with σ(X) ≥ minsup. Brute force needs 2<sup>d</sup> − 1 counts. Apriori principle: every subset of a frequent itemset is frequent (X ⊆ Y ⇒ σ(Y) ≤ σ(X)).</li>
        <li><b>Pseudocode</b> <span class="mk">4 marks</span> C1 = items; scan → L1; for k = 2, 3, … while L<sub>k−1</sub> ≠ ∅: C<sub>k</sub> = apriori_gen(L<sub>k−1</sub>); scan D, for every t increase σ(c) for c ∈ C<sub>k</sub>, c ⊆ t; L<sub>k</sub> = {c : σ(c) ≥ minsup}; return ∪L<sub>k</sub>.</li>
        <li><b>Join</b> <span class="mk">2 marks</span> p, q ∈ L<sub>k−1</sub> with the same first k−2 items and p<sub>k−1</sub> &lt; q<sub>k−1</sub> → p ∪ {q<sub>k−1</sub>}; e.g. {I1,I2} ⋈ {I1,I5} = {I1,I2,I5}.</li>
        <li><b>Prune</b> <span class="mk">2 marks</span> Remove c if some (k−1)-subset ∉ L<sub>k−1</sub>; e.g. {I1,I3,I5} because {I3,I5} ∉ L<sub>2</sub>.</li>
        <li><b>Efficiency</b> <span class="mk">2 marks</span> Candidates come only from frequent itemsets and are pruned before counting; on the 9-transaction example only 17 of 31 itemsets are counted in 3 scans.</li></ol>`,
      tg: { q: 'Apriori algorithm-a pseudocode, join, prune-oda explain pannunga; Apriori principle efficiency-ku epdi help pannudhu nu sollunga.', a: 'Plan: problem + 2^d − 1 → principle → pseudocode (C1, L1, loop) → join example → prune example → 17 vs 31 counts, 3 scans.' } },
    { q: 'Consider the transactions T100 {I1,I2,I5}, T200 {I2,I4}, T300 {I2,I3}, T400 {I1,I2,I4}, T500 {I1,I3}, T600 {I2,I3}, T700 {I1,I3}, T800 {I1,I2,I3,I5}, T900 {I1,I2,I3}. Using Apriori with minimum support count 2, find all frequent itemsets. Show every C<sub>k</sub>, L<sub>k</sub>, the join and the pruned candidates.', marks: 15, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>C1 → L1</b> <span class="mk">2 marks</span> I1:6, I2:7, I3:6, I4:2, I5:2; all frequent, |L1| = 5.</li>
        <li><b>C2</b> <span class="mk">4 marks</span> 10 pairs: I1I2:4, I1I3:4, I1I4:1, I1I5:2, I2I3:4, I2I4:2, I2I5:2, I3I4:0, I3I5:1, I4I5:0. <b>L2</b> = I1I2:4, I1I3:4, I1I5:2, I2I3:4, I2I4:2, I2I5:2.</li>
        <li><b>Join for C3</b> <span class="mk">2 marks</span> {I1,I2,I3}, {I1,I2,I5}, {I1,I3,I5}, {I2,I3,I4}, {I2,I3,I5}, {I2,I4,I5}.</li>
        <li><b>Prune</b> <span class="mk">3 marks</span> {I1,I3,I5} ({I3,I5} ∉ L2), {I2,I3,I4} ({I3,I4} ∉ L2), {I2,I3,I5} ({I3,I5} ∉ L2), {I2,I4,I5} ({I4,I5} ∉ L2). C3 = {I1,I2,I3}, {I1,I2,I5}.</li>
        <li><b>L3</b> <span class="mk">2 marks</span> σ({I1,I2,I3}) = 2 (T800, T900), σ({I1,I2,I5}) = 2 (T100, T800): both frequent.</li>
        <li><b>C4</b> <span class="mk">2 marks</span> Join → {I1,I2,I3,I5}; pruned since {I1,I3,I5} ∉ L3. C4 = ∅, stop. Frequent itemsets: 5 + 6 + 2 = <b>13</b>; 3 scans, 17 candidates counted.</li></ol>`,
      tg: { q: '9 transactions-la minsup count 2-oda Apriori vechu ella frequent itemsets kandupidinga; ovvoru C_k, L_k, join, prune kaattunga.', a: 'Plan: C1 counts → C2 10 counts → L2 6 → join 6 → prune 4 (missing subset-oda) → C3 counts → L3 2 → C4 join + prune → 13 itemsets. Ovvoru table-kkum marks.' } },
    { q: 'For the transaction table of the previous question (minsup count 2), generate all association rules from the frequent itemsets {I1, I2, I5} and {I1, I2, I3} and identify the strong rules for minconf = 70%. Explain why no database scan is needed for rule generation.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Method</b> <span class="mk">2 marks</span> For X frequent, every ∅ ≠ A ⊂ X: A ⇒ X − A, conf = σ(X)/σ(A); 2<sup>3</sup> − 2 = 6 rules per itemset.</li>
        <li><b>{I1, I2, I5}</b> (σ = 2) <span class="mk">4 marks</span> I1 ⇒ I2∧I5: 2/6 = 33.3%; I2 ⇒ I1∧I5: 2/7 = 28.6%; I5 ⇒ I1∧I2: 2/2 = 100% ✓; I1∧I2 ⇒ I5: 2/4 = 50%; I1∧I5 ⇒ I2: 2/2 = 100% ✓; I2∧I5 ⇒ I1: 2/2 = 100% ✓.</li>
        <li><b>{I1, I2, I3}</b> (σ = 2) <span class="mk">4 marks</span> I1 ⇒ I2∧I3: 2/6 = 33.3%; I2 ⇒ I1∧I3: 2/7 = 28.6%; I3 ⇒ I1∧I2: 2/6 = 33.3%; I1∧I2 ⇒ I3: 2/4 = 50%; I1∧I3 ⇒ I2: 2/4 = 50%; I2∧I3 ⇒ I1: 2/4 = 50%. No strong rule.</li>
        <li><b>Strong rules</b> <span class="mk">1 mark</span> I5 ⇒ I1∧I2, I1∧I5 ⇒ I2, I2∧I5 ⇒ I1 (support 22.2%, confidence 100%).</li>
        <li><b>No scan</b> <span class="mk">2 marks</span> Every A ⊂ X is frequent by the Apriori principle, so σ(A) was already counted and stored during mining; confidence is a division of stored counts.</li></ol>`,
      tg: { q: '{I1, I2, I5}, {I1, I2, I3}-la irundhu ella rules generate panni minconf 70%-la strong rules kandupidinga; rule generation-ku yen scan venaam?', a: 'Plan: method + 2^3 − 2 → ovvoru itemset-kkum 6 confidences → 3 strong (ellam I5 left side-la) → subsets supports already store aagirukku, scan venaam.' } },
    { q: 'State and prove the Apriori property. Explain with the itemset lattice of {A, B, C, D} how it is used to prune the search space, and how the join and prune steps of candidate generation depend on it.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Statement</b> <span class="mk">2 marks</span> All non-empty subsets of a frequent itemset are frequent; equivalently, supersets of an infrequent itemset are infrequent.</li>
        <li><b>Proof</b> <span class="mk">3 marks</span> ${tex(R`X \subseteq Y \Rightarrow \{t : Y \subseteq t\} \subseteq \{t : X \subseteq t\} \Rightarrow \sigma(Y) \le \sigma(X)`)} Contrapositive: σ(X) &lt; minsup ⇒ σ(Y) &lt; minsup.</li>
        <li><b>Lattice</b> <span class="mk">4 marks</span> Draw levels: 4 single items, 6 pairs, 4 triples, 1 four-itemset (15 = 2<sup>4</sup> − 1 nodes) with edges X → X ∪ {i}. If {A, B} is infrequent, its supersets {A,B,C}, {A,B,D}, {A,B,C,D} are cut off (shaded) without counting.</li>
        <li><b>Join</b> <span class="mk">2 marks</span> Since every frequent k-itemset has frequent (k−1)-subsets, joining only L<sub>k−1</sub> with itself is complete (no frequent itemset is missed).</li>
        <li><b>Prune</b> <span class="mk">2 marks</span> A candidate with a (k−1)-subset not in L<sub>k−1</sub> is infrequent by the property, so it is dropped before the scan.</li></ol>`,
      tg: { q: 'Apriori property state panni prove pannunga; {A, B, C, D} lattice-la epdi search space-a prune pannudhu, join, prune adha epdi depend pannudhu nu explain pannunga.', a: 'Plan: statement → one-line proof + contrapositive → 15-node lattice diagram, {A,B} rare-na 3 supersets cut → join complete → prune.' } },
    { q: 'A kirana shop has 8 bills: {Milk, Bread, Butter}, {Milk, Bread}, {Bread, Tea}, {Milk, Bread, Tea}, {Milk, Tea, Sugar}, {Bread, Butter}, {Milk, Bread, Butter, Tea}, {Tea, Sugar}. With minimum support 37.5% and minimum confidence 60%, find the frequent itemsets using Apriori and the strong association rules.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>minsup count</b> <span class="mk">1 mark</span> 37.5% × 8 = 3.</li>
        <li><b>C1 → L1</b> <span class="mk">2 marks</span> Bread 6, Butter 3, Milk 5, Tea 5, Sugar 2 → L1 = {Bread, Butter, Milk, Tea}.</li>
        <li><b>C2 → L2</b> <span class="mk">3 marks</span> Bread·Butter 3, Bread·Milk 4, Bread·Tea 3, Butter·Milk 2, Butter·Tea 1, Milk·Tea 3 → L2 = {Bread,Butter}, {Bread,Milk}, {Bread,Tea}, {Milk,Tea}.</li>
        <li><b>C3</b> <span class="mk">3 marks</span> Join: {Bread,Butter,Milk}, {Bread,Butter,Tea}, {Bread,Milk,Tea}. Prune: the first two ({Butter,Milk}, {Butter,Tea} ∉ L2). Count {Bread,Milk,Tea} = 2 &lt; 3 → L3 = ∅. Frequent itemsets: 4 + 4 = 8.</li>
        <li><b>Rules</b> <span class="mk">4 marks</span> Butter ⇒ Bread 3/3 = 100% ✓; Bread ⇒ Butter 3/6 = 50%; Milk ⇒ Bread 4/5 = 80% ✓; Bread ⇒ Milk 4/6 = 66.7% ✓; Tea ⇒ Bread 3/5 = 60% ✓; Bread ⇒ Tea 50%; Milk ⇒ Tea 60% ✓; Tea ⇒ Milk 60% ✓. <b>6 strong rules</b>; the best, Butter ⇒ Bread, has lift 1/(6/8) = 1.33.</li></ol>`,
      tg: { q: '8 kirana bills, minsup 37.5%, minconf 60%: Apriori vechu frequent itemsets, strong rules kandupidinga.', a: 'Plan: 37.5% × 8 = 3 → L1 (Sugar out) → C2 6, L2 4 → C3 join 3, prune 2, {Bread,Milk,Tea} = 2 fail → 8 itemsets → 8 rules-la 6 strong, lift 1.33.' } },
    { q: 'Discuss the bottlenecks of the Apriori algorithm and explain any four techniques to improve its efficiency. Briefly describe how FP-growth avoids candidate generation.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Bottlenecks</b> <span class="mk">3 marks</span> Huge candidate sets (|C2| = m(m−1)/2; 10<sup>4</sup> items → 49,995,000 pairs; a 100-itemset has ≈ 1.27 × 10<sup>30</sup> frequent subsets); one full scan per level; costly support counting.</li>
        <li><b>Hash-based (DHP)</b> <span class="mk">2 marks</span> Hash 2-itemsets into buckets during the first scan; buckets below minsup remove pairs from C2.</li>
        <li><b>Transaction reduction</b> <span class="mk">2 marks</span> Drop transactions that contain no frequent k-itemset from later scans.</li>
        <li><b>Partitioning</b> <span class="mk">2 marks</span> Local frequent itemsets per partition, then one global scan: 2 scans.</li>
        <li><b>Sampling / DIC</b> <span class="mk">2 marks</span> Mine a sample with lower minsup and verify (may miss some); dynamic itemset counting adds candidates at checkpoints during a scan.</li>
        <li><b>FP-growth</b> <span class="mk">2 marks</span> Two scans build an FP-tree (items in frequency order, shared prefixes); patterns are grown from conditional pattern bases, with no candidate generation.</li></ol>`,
      tg: { q: 'Apriori bottlenecks, efficiency improve panna naalu techniques, FP-growth candidates illaama epdi nu explain pannunga.', a: 'Plan: bottlenecks numbers-oda → DHP → transaction reduction → partitioning → sampling / DIC → FP-tree 2 scans, candidates illa.' } },
    { q: 'Write a Python program that implements the Apriori algorithm from scratch (support counting, candidate generation with join and prune, the level-wise loop). Explain each function and trace candidate generation for L<sub>2</sub> = {I1,I2}, {I1,I3}, {I1,I5}, {I2,I3}, {I2,I4}, {I2,I5}.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>support_count</b> <span class="mk">2 marks</span> <code>sum(1 for t in transactions if set(itemset) &lt;= t)</code>: subset test per transaction.</li>
        <li><b>apriori_gen</b> <span class="mk">4 marks</span> <code>prev = sorted(L_prev)</code>; for i &lt; j: if <code>a[:k-2] == b[:k-2]</code>: <code>c = a + (b[-1],)</code>; keep if <code>all(s in L_prev for s in combinations(c, k-1))</code>.</li>
        <li><b>apriori</b> <span class="mk">3 marks</span> T = sets; C = single items; <code>while C</code>: counts (one scan), L = counts ≥ minsup, <code>frequent.update(L)</code>, k += 1, C = apriori_gen(L, k).</li>
        <li><b>Trace</b> <span class="mk">3 marks</span> 15 pairs compared; 6 joined (prefix I1: I1I2I3, I1I2I5, I1I3I5; prefix I2: I2I3I4, I2I3I5, I2I4I5); 4 pruned (missing I3I5, I3I4, I3I5, I4I5); returns [('I1','I2','I3'), ('I1','I2','I5')].</li>
        <li><b>Data structures</b> <span class="mk">1 mark</span> Itemsets are sorted tuples (hashable dict keys, meaningful prefix); transactions are sets for fast subset tests.</li></ol>`,
      tg: { q: 'Apriori-a scratch-la Python-la ezhudhi, ovvoru function-ayum explain panni, L2-ku candidate generation trace pannunga.', a: 'Plan: support_count (subset test) → apriori_gen (sorted, prefix, combinations prune) → apriori (while C loop) → trace 15 → 6 → 2 → tuples vs sets.' } },
    { q: 'Apply the Apriori algorithm to the database T1 {A, C, D}, T2 {B, C, E}, T3 {A, B, C, E}, T4 {B, E} with minimum support 50%. Find all frequent itemsets, then all rules from the largest frequent itemset with minimum confidence 75%.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>minsup count</b> <span class="mk">1 mark</span> 50% × 4 = 2.</li>
        <li><b>C1 → L1</b> <span class="mk">2 marks</span> A 2, B 3, C 3, D 1, E 3 → L1 = {A, B, C, E} (D removed).</li>
        <li><b>C2 → L2</b> <span class="mk">3 marks</span> AB 1, AC 2, AE 1, BC 2, BE 3, CE 2 → L2 = {A,C}, {B,C}, {B,E}, {C,E}.</li>
        <li><b>C3 → L3</b> <span class="mk">3 marks</span> Join: only {B,C} ⋈ {B,E} = {B,C,E} ({A,C} has no partner with prefix A). Prune: {C,E} ∈ L2 → kept. σ({B,C,E}) = 2 (T2, T3) → L3 = {B,C,E}. C4 = ∅.</li>
        <li><b>Rules from {B,C,E}</b> <span class="mk">4 marks</span> B ⇒ CE 2/3 = 66.7%; C ⇒ BE 66.7%; E ⇒ BC 66.7%; BC ⇒ E 2/2 = 100% ✓; BE ⇒ C 2/3 = 66.7%; CE ⇒ B 2/2 = 100% ✓. Strong: <b>B∧C ⇒ E</b> and <b>C∧E ⇒ B</b>.</li></ol>`,
      tg: { q: '4 transactions (A–E), minsup 50%: ella frequent itemsets, appuram periya itemset-la irundhu minconf 75% rules.', a: 'Plan: count 2 → L1 (D out) → C2 6, L2 4 → join BC ⋈ BE = BCE, prune check, σ = 2 → 6 rules-la BC ⇒ E, CE ⇒ B strong.' } },
    { q: 'Explain how the anti-monotone property is used in rule generation. Prove that, for a fixed frequent itemset X, confidence is anti-monotone in the consequent, and show with an example that confidence is not anti-monotone in general.', marks: 13, co: 'CO2', k: 'K2',
      a: `<ol>
        <li><b>Property</b> <span class="mk">2 marks</span> For the same X, if A′ ⊆ A ⊂ X then conf(A′ ⇒ X − A′) ≤ conf(A ⇒ X − A).</li>
        <li><b>Proof</b> <span class="mk">3 marks</span> ${tex(R`A' \subseteq A \Rightarrow \sigma(A') \ge \sigma(A) \Rightarrow \frac{\sigma(X)}{\sigma(A')} \le \frac{\sigma(X)}{\sigma(A)}`)} (same numerator, larger denominator).</li>
        <li><b>Use</b> <span class="mk">3 marks</span> Generate rules level-wise on the consequent; if A ⇒ X − A fails minconf, prune every rule whose consequent is a superset of X − A.</li>
        <li><b>Example</b> <span class="mk">3 marks</span> X = {I1, I2, I5}: {I1,I2} ⇒ {I5} = 50% &lt; 70% → skip {I1} ⇒ {I2,I5} (33.3%) and {I2} ⇒ {I1,I5} (28.6%). 4 confidences computed instead of 6.</li>
        <li><b>Not general</b> <span class="mk">2 marks</span> Across itemsets: {I1} ⇒ {I2} = 4/6 = 66.7% but {I1, I5} ⇒ {I2} = 2/2 = 100%, so adding items can raise confidence.</li></ol>`,
      tg: { q: 'Rule generation-la anti-monotone property epdi use aagudhu? Ore X-ku confidence consequent-la anti-monotone nu prove pannunga; general-aa illa nu example kudunga.', a: 'Plan: property → σ(A′) ≥ σ(A) proof → consequent level-wise pruning → {I1,I2} ⇒ {I5} 50% example → {I1} ⇒ {I2} 66.7% vs {I1, I5} ⇒ {I2} 100%.' } },
    { q: 'For the 9-transaction table (I1 … I5), compare brute-force itemset counting with Apriori. Derive the number of possible itemsets, and tabulate the number of frequent itemsets, candidates counted and scans for minimum support counts 1, 2 and 3. Comment on the choice of minsup.', marks: 13, co: 'CO2', k: 'K3',
      a: `<ol>
        <li><b>Brute force</b> <span class="mk">3 marks</span> Each item is in or out: 2<sup>5</sup> subsets, minus ∅ → 31 itemsets; each needs a count (one scan can count all, but memory and matching grow as 2<sup>d</sup>).</li>
        <li><b>minsup 1</b> <span class="mk">2 marks</span> 19 frequent (5 + 8 + 5 + 1), 21 candidates counted, 4 scans.</li>
        <li><b>minsup 2</b> <span class="mk">2 marks</span> 13 frequent (5 + 6 + 2), 17 counted, 3 scans.</li>
        <li><b>minsup 3</b> <span class="mk">2 marks</span> 6 frequent (3 + 3), 9 counted (5 + 3 + 1: {I1,I2,I3} is counted and fails), 3 scans.</li>
        <li><b>Comment</b> <span class="mk">4 marks</span> Raising minsup can only remove itemsets (monotone), reduces candidates and scans. Too low: explosion of mostly chance patterns (minsup 1 counts a 4-itemset seen in one bill). Too high: only single items, no rules (minsup ≥ 5). Choose the lowest minsup that gives a manageable, meaningful list.</li></ol>`,
      tg: { q: '9-transaction table-la brute force-um Apriori-um compare pannunga; minsup 1, 2, 3-ku frequent itemsets, candidates, scans table pannunga; minsup choice pathi comment.', a: 'Plan: 2^5 − 1 = 31 → table: (19, 21, 4), (13, 17, 3), (6, 9, 3) → romba kammi minsup = explosion, romba adhigam = rules illa.' } },
  ],
};

/* ---------- Animations ---------- */
const COL = { f: ['#0f766e', '#e6f4f1'], r: ['#c9403a', '#fdecea'], p: ['#98a2b3', '#f2f4f7'], c: ['#d97706', '#fff7e6'], '': ['#98a2b3', '#ffffff'] };
const chip = (txt, st, sub) => { const [b, bg] = COL[st] || COL['']; return `<span style="display:inline-block;margin:2px;padding:3px 7px;border:2px solid ${b};background:${bg};border-radius:7px;font-family:var(--mono);font-size:.78em;${st === 'p' ? 'text-decoration:line-through;color:#98a2b3;' : ''}">${txt}${sub !== undefined ? `<br><b>${sub}</b>` : ''}</span>`; };
const LAT_ROWS = [1, 2, 3, 4, 5].map(s => combos(ITEMS, s));
const latPic = (state, cnt) => `<div style="text-align:center">${LAT_ROWS.slice().reverse().map((row, ri) => `<div style="margin:2px 0"><span class="stepinfo" style="display:inline-block;width:52px">${5 - ri}-sets</span>${row.map(c => { const k = keyOf(c); return chip(c.map(x => x.slice(1)).join(''), state[k] || '', cnt[k]); }).join('')}</div>`).reverse().join('')}<p class="stepinfo">${L2s('Labels: 125 = {I1, I2, I5}. Number under a box = its support count.', 'Labels: 125 = {I1, I2, I5}. Box-ku keezha number = support count.')}</p></div>`;
const listPic = (title, rows) => `<div><div class="lhead">${title}</div>${rows}</div>`;

const ANIMS = {
  /* NEW WORD: the Apriori principle on the itemset lattice */
  lattice(el){
    const st = {}, cn = {};
    const lines = [
      L2s('Brute force: count all ', 'Brute force: ellathaiyum count: ') + T(R`2^5 - 1 = 31`) + L2s(' itemsets', ' itemsets'),
      L2s('Level 1: count the 5 single items → all have σ ≥ 2', 'Level 1: 5 single items count → ellathukkum σ ≥ 2'),
      L2s('Level 2: count the 10 pairs → 6 frequent, 4 rare', 'Level 2: 10 pairs count → 6 frequent, 4 rare'),
      L2s('Rare pairs {1,4}, {3,4}, {3,5}, {4,5} ⇒ all their supersets are rare: never counted', 'Rare pairs {1,4}, {3,4}, {3,5}, {4,5} ⇒ avanga supersets ellam rare: count-e illa'),
      L2s('Level 3: count only {1,2,3} and {1,2,5} → both σ = 2', 'Level 3: {1,2,3}, {1,2,5} mattum count → rendukkum σ = 2'),
      L2s('Total: 17 counted, 14 never counted, 13 frequent', 'Mottham: 17 count, 14 count-e illa, 13 frequent')];
    const snap = () => latPic(Object.assign({}, st), Object.assign({}, cn));
    const frames = [];
    frames.push({ pic: snap(), upto: 1, on: 0, vars: [lv(L2s('itemsets', 'itemsets'), L2s('all non-empty subsets of {I1, …, I5}', '{I1, …, I5}-oda ella non-empty subsets'), '31', '5 + 10 + 10 + 5 + 1', true)],
      cap: ['The lattice: one row per size, 31 itemsets in all. A brute-force method would count every box.', 'Lattice: ovvoru size-kkum oru row, mottham 31 itemsets. Brute-force method ovvoru box-ayum count pannum.'] });
    LV[0].C.forEach(o => { st[keyOf(o.c)] = 'f'; cn[keyOf(o.c)] = o.n; });
    frames.push({ pic: snap(), upto: 2, on: 1, vars: [lv('σ', L2s('support counts of the items', 'items-oda support counts'), '6, 7, 6, 2, 2', L2s('one scan of 9 bills', '9 bills-a oru scan'), true), lv('|L1|', L2s('frequent items', 'frequent items'), '5', 'all ≥ 2')],
      cap: ['Scan 1 counts the 5 single items. All are frequent (σ ≥ 2), so all turn green.', 'Scan 1 5 single items-a count pannum. Ellam frequent (σ ≥ 2), so ellam green.'] });
    LV[1].C.forEach(o => { st[keyOf(o.c)] = o.n >= 2 ? 'f' : 'r'; cn[keyOf(o.c)] = o.n; });
    frames.push({ pic: snap(), upto: 3, on: 2, vars: [lv('|C2|', L2s('candidate pairs', 'candidate pairs'), '10', '5 × 4 ÷ 2'), lv('|L2|', L2s('frequent pairs', 'frequent pairs'), '6', 'σ ≥ 2', true), lv(L2s('rare', 'rare'), L2s('pairs with σ < 2', 'σ < 2 pairs'), '{1,4}:1 {3,4}:0 {3,5}:1 {4,5}:0', 'red', true)],
      cap: ['Scan 2 counts the 10 pairs. Six reach 2 (green); four are rare (red).', 'Scan 2 10 pairs-a count pannum. Aaru 2-a thodum (green); naalu rare (red).'] });
    const rare = LV[1].C.filter(o => o.n < 2).map(o => o.c);
    let cut = 0;
    LAT_ROWS.slice(2).flat().forEach(c => { if (rare.some(r => r.every(i => c.includes(i)))){ st[keyOf(c)] = 'p'; cut++; } else st[keyOf(c)] = 'c'; });
    frames.push({ pic: snap(), upto: 4, on: 3, vars: [lv(L2s('cut off', 'cut off'), L2s('supersets of a rare pair (grey)', 'rare pair-oda supersets (grey)'), String(cut), '8 triples + 5 four-sets + 1 five-set', true), lv(L2s('left to count', 'count panna meedhi'), L2s('triples with all pairs frequent (amber)', 'ella pairs-um frequent irukura triples (amber)'), '2', '{1,2,3}, {1,2,5}')],
      cap: [`Every box above a red pair is rare by the Apriori principle: ${cut} boxes are crossed out <b>without counting</b>. Only 2 triples (amber) are still possible.`, `Red pair-ku mela irukura ovvoru box-um Apriori principle-padi rare: ${cut} boxes <b>count pannaama</b> adikkapadum. 2 triples (amber) mattum innum possible.`] });
    LV[2].C.forEach(o => { st[keyOf(o.c)] = o.n >= 2 ? 'f' : 'r'; cn[keyOf(o.c)] = o.n; });
    frames.push({ pic: snap(), upto: 5, on: 4, vars: [lv('σ({I1,I2,I3})', L2s('support count', 'support count'), '2', 'T800, T900', true), lv('σ({I1,I2,I5})', L2s('support count', 'support count'), '2', 'T100, T800', true), lv('|L3|', L2s('frequent triples', 'frequent triples'), '2', 'σ ≥ 2')],
      cap: ['Scan 3 counts only the 2 amber triples. Both have σ = 2: frequent. The 4-sets above them all contain a rare pair, so the run is over.', 'Scan 3 2 amber triples-a mattum count pannum. Rendukkum σ = 2: frequent. Avangalukku mela irukura 4-sets ellathulayum rare pair irukku, so run mudinjudhu.'] });
    frames.push({ pic: snap(), upto: 6, on: 5, vars: [lv(L2s('counted', 'count'), L2s('itemsets whose support was found', 'support kandupidicha itemsets'), String(RUN.counted), '5 + 10 + 2', true), lv(L2s('never counted', 'count-e illa'), L2s('cut off by the principle', 'principle-aal cut'), String(31 - RUN.counted), '31 − 17'), lv(L2s('frequent', 'frequent'), L2s('green boxes', 'green boxes'), String(RUN.total), '5 + 6 + 2', true)],
      cap: ['Apriori counted 17 of the 31 itemsets and found all 13 frequent ones. On real data with hundreds of items the saving is astronomically larger.', 'Apriori 31-la 17 itemsets-a count panni ella 13 frequent-ayum kandupidichudhu. Nooru kanakkula items irukura real data-la saving innum romba romba adhigam.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3600 });
  },

  /* NEW WORD: join and prune, building C3 (and C4) */
  joinprune(el){
    const L2k = new Set(LV[1].L.map(o => keyOf(o.c))), L3k = new Set(LV[2].L.map(o => keyOf(o.c)));
    const prev = LV[1].L.map(o => o.c).sort(cmpSet);
    const lines = [
      L2s('L2 sorted (6 pairs); k = 3, so the prefix is the first k − 2 = 1 item', 'L2 sorted (6 pairs); k = 3, so prefix = modhal k − 2 = 1 item'),
      '{I1,I2} + {I1,I3} → {I1,I2,I3}', '{I1,I2} + {I1,I5} → {I1,I2,I5}', '{I1,I3} + {I1,I5} → {I1,I3,I5}',
      L2s('{I1,I5} + {I2,I3}: prefixes I1 ≠ I2 → no join', '{I1,I5} + {I2,I3}: prefixes I1 ≠ I2 → join illa'),
      '{I2,I3} + {I2,I4} → {I2,I3,I4}', '{I2,I3} + {I2,I5} → {I2,I3,I5}', '{I2,I4} + {I2,I5} → {I2,I4,I5}',
      L2s('C3 = {I1,I2,I3}, {I1,I2,I5}; scan 3: both σ = 2 → L3', 'C3 = {I1,I2,I3}, {I1,I2,I5}; scan 3: rendukkum σ = 2 → L3'),
      L2s('Level 4: {I1,I2,I3} + {I1,I2,I5} → {I1,I2,I3,I5}: pruned → C4 = ∅, stop', 'Level 4: {I1,I2,I3} + {I1,I2,I5} → {I1,I2,I3,I5}: prune → C4 = ∅, stop')];
    const prevPic = (hi, list, Lset) => `<div class="lhead">${L2s('Frequent itemsets of the last level (sorted)', 'Kadaisi level frequent itemsets (sorted)')}</div><div>${(list || prev).map(p => chip(showSet(p), hi && hi.some(h => keyOf(h) === keyOf(p)) ? 'c' : 'f')).join(' ')}</div>`;
    const subPic = (c, Lset, kk) => `<div class="lhead" style="margin-top:8px">${L2s('New candidate and its subsets', 'Pudhu candidate, adhoda subsets')}</div><div>${chip(showSet(c), 'c')} ⇒ ${combos(c, kk).map(s => Lset.has(keyOf(s)) ? chip(showSet(s) + ' ✓', 'f') : chip(showSet(s) + ' ✗', 'r')).join(' ')}</div>`;
    const kept = [];
    const cPic = () => `<div class="lhead" style="margin-top:8px">C3 ${L2s('so far', 'ippo varaikkum')}</div><div>${kept.length ? kept.map(c => chip(showSet(c), 'f')).join(' ') : '<span class="stepinfo">[ ]</span>'}</div>`;
    const frames = [{ pic: prevPic() + cPic(), on: 0, upto: 1, vars: [lv('L2', L2s('frequent pairs, sorted', 'frequent pairs, sorted'), '6', 'from level 2', true), lv('k − 2', L2s('length of the prefix that must match', 'match aaga vendiya prefix length'), '1', 'k = 3')],
      cap: ['We build the 3-item candidates from the 6 frequent pairs. Two pairs can be glued only if their <b>first item</b> is the same.', '6 frequent pairs-la irundhu 3-item candidates kattrom. <b>First item</b> same-aa irundhaa mattum rendu pairs-a ottalaam.'] }];
    LV[2].joined.forEach((c, i) => {
      const a = [c[0], c[1]], b = [c[0], c[2]], p = LV[2].pruned.find(x => keyOf(x.c) === keyOf(c));
      const line = i < 3 ? i + 1 : i + 2;
      if (!p) kept.push(c);
      const sNode = combos(c, 2), bad = p ? p.bad : [];
      frames.push({ pic: prevPic([a, b]) + subPic(c, L2k, 2) + cPic(), on: line, upto: line + 1,
        vars: [lv('a, b', L2s('the two pairs being joined', 'join aagura rendu pairs'), `${showSet(a)}, ${showSet(b)}`, L2s(`same first item ${c[0]}`, `first item ${c[0]} same`)), lv('c', L2s('joined candidate', 'join aana candidate'), showSet(c), 'a ∪ {last of b}', true), lv(L2s('2-subsets', '2-subsets'), L2s('must all be in L2', 'ellam L2-la irukkanum'), sNode.map(s => showSet(s) + (L2k.has(keyOf(s)) ? ' ✓' : ' ✗')).join(' '), bad.length ? L2s(`${showSet(bad[0])} has σ < 2`, `${showSet(bad[0])}-ku σ < 2`) : L2s('all frequent', 'ellam frequent'), true), lv(L2s('result', 'mudivu'), '', p ? L2s('pruned', 'prune') : L2s('kept', 'vechukko'), p ? L2s('never counted', 'count illa') : L2s('goes to C3', 'C3-ku pogum'), true)],
        cap: p ? [`${showSet(a)} + ${showSet(b)} → <b>${showSet(c)}</b>. Its subset <b>${showSet(bad[0])}</b> is not in L2 (rare), so by the Apriori principle c is rare: <b>pruned</b>, no counting.`, `${showSet(a)} + ${showSet(b)} → <b>${showSet(c)}</b>. Adhoda subset <b>${showSet(bad[0])}</b> L2-la illa (rare), so Apriori principle-padi c rare: <b>prune</b>, count illa.`]
          : [`${showSet(a)} + ${showSet(b)} → <b>${showSet(c)}</b>. All three 2-subsets are in L2, so it is <b>kept</b> in C3.`, `${showSet(a)} + ${showSet(b)} → <b>${showSet(c)}</b>. Moonu 2-subsets-um L2-la irukku, so C3-la <b>vechukkurom</b>.`] });
      if (i === 2) frames.push({ pic: prevPic([[ 'I1', 'I5'], ['I2', 'I3']]) + cPic(), on: 4, upto: 5, vars: [lv('a[:1]', L2s('prefix of a', 'a-oda prefix'), "('I1',)", '{I1, I5}'), lv('b[:1]', L2s('prefix of b', 'b-oda prefix'), "('I2',)", '{I2, I3}', true)],
        cap: ['{I1, I5} and {I2, I3} start with different items: no join. Because the list is sorted, no later pair can start with I1 either.', '{I1, I5}, {I2, I3} vera vera items-la start aagudhu: join illa. List sorted, so adhukku appuram endha pair-um I1-la start aagaadhu.'] });
    });
    frames.push({ pic: prevPic() + cPic(), on: 8, upto: 9, vars: [lv(L2s('joined', 'join'), '', '6', '3 + 3'), lv(L2s('pruned', 'prune'), '', '4', L2s('never counted', 'count illa')), lv('C3', L2s('counted in scan 3', 'scan 3-la count'), '{I1,I2,I3}:2, {I1,I2,I5}:2', 'T800 T900 · T100 T800', true)],
      cap: ['Only 2 of the 6 joined candidates are counted. Both reach σ = 2, so L3 = {I1,I2,I3}, {I1,I2,I5}.', '6 join candidates-la 2 mattum count aagum. Rendum σ = 2-a thodum, so L3 = {I1,I2,I3}, {I1,I2,I5}.'] });
    const c4 = ['I1', 'I2', 'I3', 'I5'];
    frames.push({ pic: prevPic([['I1', 'I2', 'I3'], ['I1', 'I2', 'I5']], LV[2].L.map(o => o.c)) + subPic(c4, L3k, 3), on: 9, upto: 10, vars: [lv('k − 2', L2s('prefix length at level 4', 'level 4-la prefix length'), '2', '(I1, I2) = (I1, I2)'), lv('c', L2s('joined 4-itemset', 'join aana 4-itemset'), '{I1,I2,I3,I5}', '', true), lv(L2s('missing', 'illaadhadhu'), L2s('3-subsets not in L3', 'L3-la illaadha 3-subsets'), '{I1,I3,I5}, {I2,I3,I5}', L2s('pruned at level 3', 'level 3-la prune'), true), lv('C4', '', '∅', L2s('stop', 'stop'), true)],
      cap: ['Level 4: the two triples share {I1, I2}, giving {I1, I2, I3, I5}. Two of its 3-subsets are not in L3, so it is pruned. C4 is empty: Apriori stops.', 'Level 4: rendu triples {I1, I2} share pannum, {I1, I2, I3, I5} kidaikkum. Adhoda rendu 3-subsets L3-la illa, so prune. C4 empty: Apriori nikkum.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('Join and prune, pair by pair', 'Join, prune, jodi jodiyaa'), speed: 3400 });
  },

  /* the whole level-wise run with the candidate tables */
  levels(el){
    const tbl = (lv_, showPruned) => `<table class="t mini"><tr><th>C${lv_.k}</th><th>σ</th></tr>${(showPruned ? lv_.pruned.map(p => `<tr><td>${chip(showSet(p.c), 'p')}</td><td class="stepinfo">${L2s('pruned', 'prune')}</td></tr>`).join('') : '')}${lv_.C.map(o => `<tr><td>${chip(showSet(o.c), o.n >= 2 ? 'f' : 'r')}</td><td>${o.n}</td></tr>`).join('')}</table>`;
    const found = upto => { const all = LV.slice(0, upto).flatMap(l => l.L); return `<div class="lhead">${L2s('Frequent so far', 'Ippo varaikkum frequent')} (${all.length})</div><div>${all.map(o => chip(showSet(o.c), 'f', o.n)).join('')}</div>`; };
    const pic = (left, upto) => `<div class="pickrow" style="align-items:flex-start"><div>${left}</div><div style="max-width:360px">${found(upto)}</div></div>`;
    const lines = [
      'C1 ← ' + L2s('every item; scan 1', 'ovvoru item; scan 1'), 'L1 ← { c : σ(c) ≥ 2 }',
      'C2 ← apriori_gen(L1); ' + L2s('scan 2', 'scan 2'), 'L2 ← { c : σ(c) ≥ 2 }',
      'C3 ← apriori_gen(L2); ' + L2s('scan 3', 'scan 3'), 'L3 ← { c : σ(c) ≥ 2 }',
      'C4 ← apriori_gen(L3) = ∅ → ' + L2s('stop', 'stop'), L2s('return L1 ∪ L2 ∪ L3', 'L1 ∪ L2 ∪ L3 return')];
    const S = (v, calc, hot) => lv(L2s('scans', 'scans'), L2s('passes over the 9 transactions', '9 transactions mela passes'), v, calc, hot);
    const frames = [
      { pic: pic(`${DB_TABLE}`, 0), on: 0, upto: 1, vars: [lv('D', L2s('the database', 'database'), '9 transactions', 'T100 … T900'), lv('minsup', L2s('minimum support count', 'minimum support count'), '2', '', true)], cap: ['The database: 9 transactions, minsup = 2. Level 1 starts with every single item as a candidate.', 'Database: 9 transactions, minsup = 2. Level 1 ovvoru single item-ayum candidate-aa vechu start aagum.'] },
      { pic: pic(tbl(LV[0]), 1), on: [0, 1], upto: 2, vars: [S('1', 'C1', true), lv('|C1|', L2s('candidates counted', 'count aana candidates'), '5', 'I1 … I5'), lv('|L1|', L2s('frequent items', 'frequent items'), '5', L2s('all σ ≥ 2', 'ellam σ ≥ 2'), true)], cap: ['Scan 1 counts the 5 items: 6, 7, 6, 2, 2. All are frequent: L1 has 5 itemsets.', 'Scan 1 5 items-a count pannum: 6, 7, 6, 2, 2. Ellam frequent: L1-la 5 itemsets.'] },
      { pic: pic(tbl(LV[1]), 1), on: 2, upto: 3, vars: [lv(L2s('joined', 'join'), L2s('pairs from L1 (prefix empty)', 'L1-la irundhu pairs (prefix empty)'), '10', '5 × 4 ÷ 2'), lv(L2s('pruned', 'prune'), '', '0', L2s('every 1-subset is in L1', 'ovvoru 1-subset-um L1-la')), S('2', 'C2', true)], cap: ['C2 = all 10 pairs of frequent items (nothing to prune at k = 2). Scan 2 counts them.', 'C2 = frequent items-oda ella 10 pairs (k = 2-la prune panna onnum illa). Scan 2 avangala count pannum.'] },
      { pic: pic(tbl(LV[1]), 2), on: 3, upto: 4, vars: [lv('|L2|', L2s('frequent pairs', 'frequent pairs'), '6', L2s('green rows', 'green rows'), true), lv(L2s('rare', 'rare'), L2s('pairs below minsup', 'minsup-ku keezha pairs'), '4', '{I1,I4}, {I3,I4}, {I3,I5}, {I4,I5}')], cap: ['Six pairs reach 2 and form L2. The four red pairs will prune level 3.', 'Aaru pairs 2-a thottu L2 aagum. Naalu red pairs level 3-a prune pannum.'] },
      { pic: pic(tbl(LV[2], true), 2), on: 4, upto: 5, vars: [lv(L2s('joined', 'join'), L2s('same first item', 'first item same'), '6', '3 + 3'), lv(L2s('pruned', 'prune'), L2s('a rare 2-subset (grey)', 'rare 2-subset (grey)'), '4', L2s('not counted', 'count illa'), true), S('3', L2s('only 2 candidates', '2 candidates mattum'), true)], cap: ['Join gives 6 triples; 4 are pruned (grey) because they contain a rare pair. Scan 3 counts only the 2 left.', 'Join 6 triples kudukkum; rare pair irukuradhaala 4 prune (grey). Scan 3 meedhi 2-a mattum count pannum.'] },
      { pic: pic(tbl(LV[2], true), 3), on: 5, upto: 6, vars: [lv('|L3|', L2s('frequent triples', 'frequent triples'), '2', 'σ = 2, 2', true)], cap: ['Both triples have σ = 2: L3 = {I1,I2,I3}, {I1,I2,I5}.', 'Rendu triples-kkum σ = 2: L3 = {I1,I2,I3}, {I1,I2,I5}.'] },
      { pic: pic(`<table class="t mini"><tr><th>C4</th><th></th></tr>${LV[3].pruned.map(p => `<tr><td>${chip(showSet(p.c), 'p')}</td><td class="stepinfo">${p.bad.map(showSet).join(', ')} ∉ L3</td></tr>`).join('')}</table>`, 3), on: 6, upto: 7, vars: [lv(L2s('joined', 'join'), '', '1', '{I1,I2,I3,I5}'), lv(L2s('pruned', 'prune'), '', '1', '{I1,I3,I5} ∉ L3', true), lv('C4', '', '∅', L2s('no scan 4', 'scan 4 illa'), true)], cap: ['C4: the only joined 4-itemset is pruned, so C4 is empty. No fourth scan is needed: stop.', 'C4: join aana ore 4-itemset-um prune, so C4 empty. Naalaavadhu scan venaam: stop.'] },
      { pic: pic(`<div class="lhead">${L2s('Summary', 'Summary')}</div><table class="t mini"><tr><th>k</th><th>${L2s('joined', 'join')}</th><th>${L2s('pruned', 'prune')}</th><th>|C<sub>k</sub>|</th><th>|L<sub>k</sub>|</th></tr>${LV.map(l => `<tr><td>${l.k}</td><td>${l.joined.length}</td><td>${l.pruned.length}</td><td>${l.C.length}</td><td>${l.L.length}</td></tr>`).join('')}</table>`, 3), on: 7, upto: 8, vars: [lv(L2s('frequent', 'frequent'), '', String(RUN.total), '5 + 6 + 2', true), lv(L2s('counted', 'count'), '', String(RUN.counted), '5 + 10 + 2'), S(String(RUN.scans), 'C1, C2, C3')], cap: ['Apriori returns 13 frequent itemsets after 3 scans and 17 support counts.', '3 scans, 17 support counts-ku appuram Apriori 13 frequent itemsets return pannum.'] },
    ];
    return MK.linked(el, frames, { lines, title: L2s('The level-wise steps', 'Level-wise steps'), speed: 3400 });
  },

  /* code trace: apriori_gen(L2, 3) line by line */
  codetrace(el){
    const code = PY_GEN.split('\n').concat(['', 'L2 = {("I1", "I2"): 4, ("I1", "I3"): 4, ("I1", "I5"): 2,', '      ("I2", "I3"): 4, ("I2", "I4"): 2, ("I2", "I5"): 2}', 'print(apriori_gen(L2, 3))']).map(esc);
    const prev = LV[1].L.map(o => o.c).sort(cmpSet), L2k = new Set(prev.map(keyOf));
    const tup = c => '(' + c.map(x => `'${x}'`).join(', ') + ')';
    const pic = (i, j, C, c, out) => `<div class="lhead">prev</div><div>${prev.map((p, n) => chip(`${n}: ${tup(p)}`, n === i ? 'c' : n === j ? 'r' : '')).join('')}</div><p class="stepinfo">${L2s('amber = a = prev[i] · red = b = prev[j]', 'amber = a = prev[i] · red = b = prev[j]')}</p>${c ? `<div class="lhead">c</div><div>${chip(tup(c), 'c')} → ${combos(c, 2).map(s => chip(tup(s) + (L2k.has(keyOf(s)) ? ' ✓' : ' ✗'), L2k.has(keyOf(s)) ? 'f' : 'r')).join('')}</div>` : ''}<div class="lhead" style="margin-top:6px">C</div><div class="out">[${C.map(tup).join(', ')}]</div>${out ? `<div class="lhead">Output</div><div class="out">${esc(out)}</div>` : ''}`;
    const C1 = [prev[0].concat(['I3'])], C2 = C1.concat([['I1', 'I2', 'I5']]);
    const V = {
      Lp: lv('L_prev', L2s('the frequent pairs passed in', 'kudutha frequent pairs'), '6 pairs', 'L2'),
      k: lv('k', L2s('size of the candidates to make', 'panna vendiya candidates size'), '3', 'argument'),
      ij: (i, j, hot) => lv('i, j', L2s('positions of a and b in prev (i < j)', 'prev-la a, b positions (i < j)'), `${i}, ${j}`, L2s('nested loops', 'nested loops'), hot),
      ab: (a, b, hot) => lv('a, b', L2s('the two (k−1)-itemsets compared', 'compare aagura rendu (k−1)-itemsets'), `${tup(a)}, ${tup(b)}`, 'prev[i], prev[j]', hot),
      pre: (a, b, ok) => lv('a[:1] == b[:1]', L2s('do the prefixes (first k−2 items) match?', 'prefixes (modhal k−2 items) match aagudhaa?'), ok ? 'True' : 'False', `${tup(a.slice(0, 1))} vs ${tup(b.slice(0, 1))}`, true),
      c: (c, hot) => lv('c', L2s('the joined candidate', 'join aana candidate'), tup(c), 'a + (b[-1],)', hot),
      all: (c, hot) => { const bad = combos(c, 2).filter(s => !L2k.has(keyOf(s))); return lv('all(...)', L2s('are all 2-subsets keys of L_prev?', 'ella 2-subsets-um L_prev keys-aa?'), bad.length ? 'False' : 'True', bad.length ? `${tup(bad[0])} ${L2s('not in L2', 'L2-la illa')}` : L2s('3 of 3 found', '3-la 3 irukku'), hot); },
      C: (C, hot) => lv('C', L2s('candidates kept so far', 'ippo varaikkum vechukitta candidates'), `[${C.map(tup).join(', ')}]`, L2s(`${C.length} item(s)`, `${C.length} item(s)`), hot),
    };
    const f = (on, i, j, C, c, vars, cap, out) => ({ on, pic: pic(i, j, C, c, out), vars, cap });
    const P = prev;
    const frames = [
      f([12, 13], -1, -1, [], null, [Object.assign({}, V.Lp, { k: 'L2', hot: true })], ['L2 is a dictionary: each frequent pair (a sorted tuple) → its support count.', 'L2 oru dictionary: ovvoru frequent pair (sorted tuple) → adhoda support count.']),
      f(14, -1, -1, [], null, [V.Lp, Object.assign({}, V.k, { hot: true })], ['Call <code>apriori_gen(L2, 3)</code>: make the 3-item candidates.', '<code>apriori_gen(L2, 3)</code> call: 3-item candidates pannu.']),
      f(1, -1, -1, [], null, [lv('prev', L2s('the keys of L_prev in sorted order', 'L_prev keys sorted order-la'), '6 tuples', '<code>sorted(L_prev)</code>', true)], ['<code>sorted(L_prev)</code> sorts the keys (tuples are compared item by item). Sorted order makes the prefix test work.', '<code>sorted(L_prev)</code> keys-a sort pannum (tuples item by item compare aagum). Sorted order dhaan prefix test-a work panna vekkum.']),
      f(2, -1, -1, [], null, [V.C([], true)], ['C starts as an empty list.', 'C empty list-aa start aagudhu.']),
      f([3, 4, 5], 0, 1, [], null, [V.ij(0, 1, true), V.ab(P[0], P[1], true)], ['i = 0, j = 1: a = (I1, I2), b = (I1, I3).', 'i = 0, j = 1: a = (I1, I2), b = (I1, I3).']),
      f(6, 0, 1, [], null, [V.ab(P[0], P[1]), V.pre(P[0], P[1], true)], ['k − 2 = 1: compare the first item. Both start with I1: <b>join</b>.', 'k − 2 = 1: first item compare. Rendum I1-la start: <b>join</b>.']),
      f(7, 0, 1, [], ['I1', 'I2', 'I3'], [V.c(['I1', 'I2', 'I3'], true)], ['c = a + (last item of b,) = (I1, I2, I3).', 'c = a + (b-oda kadaisi item,) = (I1, I2, I3).']),
      f(8, 0, 1, [], ['I1', 'I2', 'I3'], [V.c(['I1', 'I2', 'I3']), V.all(['I1', 'I2', 'I3'], true)], ['Prune check: <code>combinations(c, 2)</code> gives (I1,I2), (I1,I3), (I2,I3). All three are keys of L2 → True.', 'Prune check: <code>combinations(c, 2)</code> (I1,I2), (I1,I3), (I2,I3) kudukkum. Moonum L2 keys → True.']),
      f(9, 0, 1, C1, ['I1', 'I2', 'I3'], [V.C(C1, true)], ['Kept: C = [(I1, I2, I3)].', 'Vechukko: C = [(I1, I2, I3)].']),
      f([4, 5, 6, 7, 8, 9], 0, 2, C2, ['I1', 'I2', 'I5'], [V.ij(0, 2, true), V.ab(P[0], P[2]), V.c(['I1', 'I2', 'I5']), V.all(['I1', 'I2', 'I5'], true), V.C(C2, true)], ['j = 2: b = (I1, I5). Same prefix → c = (I1, I2, I5); (I1,I2), (I1,I5), (I2,I5) are all in L2 → appended.', 'j = 2: b = (I1, I5). Same prefix → c = (I1, I2, I5); (I1,I2), (I1,I5), (I2,I5) ellam L2-la → append.']),
      f([4, 5, 6], 0, 3, C2, null, [V.ij(0, 3, true), V.ab(P[0], P[3]), V.pre(P[0], P[3], false)], ['j = 3, 4, 5: b starts with I2, a with I1 → prefix test False three times; nothing happens.', 'j = 3, 4, 5: b I2-la, a I1-la start → prefix test moonu thadava False; onnum nadakkala.']),
      f([3, 4, 5, 6, 7], 1, 2, C2, ['I1', 'I3', 'I5'], [V.ij(1, 2, true), V.ab(P[1], P[2]), V.pre(P[1], P[2], true), V.c(['I1', 'I3', 'I5'], true)], ['i = 1, j = 2: a = (I1, I3), b = (I1, I5): same prefix → c = (I1, I3, I5).', 'i = 1, j = 2: a = (I1, I3), b = (I1, I5): same prefix → c = (I1, I3, I5).']),
      f(8, 1, 2, C2, ['I1', 'I3', 'I5'], [V.c(['I1', 'I3', 'I5']), V.all(['I1', 'I3', 'I5'], true), V.C(C2)], ['(I3, I5) is not a key of L2 (σ = 1), so <code>all(...)</code> is False: <b>pruned</b>, not appended.', '(I3, I5) L2 key illa (σ = 1), so <code>all(...)</code> False: <b>prune</b>, append illa.']),
      f([4, 5, 6], 2, 3, C2, null, [V.ij(2, 3, true), V.pre(P[2], P[3], false), lv(L2s('pairs skipped', 'skip aana pairs'), '', '6', 'i = 1: j = 3, 4, 5 · i = 2: j = 3, 4, 5')], ['The rest of i = 1 and all of i = 2 pair an I1-pair with an I2-pair: every prefix test is False.', 'i = 1-oda meedhiyum i = 2 muzhusum I1-pair-a I2-pair-oda compare pannum: ellaa prefix test-um False.']),
      f([3, 4, 5, 6, 7], 3, 4, C2, ['I2', 'I3', 'I4'], [V.ij(3, 4, true), V.ab(P[3], P[4]), V.pre(P[3], P[4], true), V.c(['I2', 'I3', 'I4'], true)], ['i = 3, j = 4: (I2, I3) and (I2, I4) share I2 → c = (I2, I3, I4).', 'i = 3, j = 4: (I2, I3), (I2, I4) I2 share → c = (I2, I3, I4).']),
      f(8, 3, 4, C2, ['I2', 'I3', 'I4'], [V.all(['I2', 'I3', 'I4'], true), V.C(C2)], ['(I3, I4) is not in L2 (σ = 0) → pruned.', '(I3, I4) L2-la illa (σ = 0) → prune.']),
      f([4, 5, 6, 7, 8], 3, 5, C2, ['I2', 'I3', 'I5'], [V.ij(3, 5, true), V.c(['I2', 'I3', 'I5']), V.all(['I2', 'I3', 'I5'], true)], ['j = 5: c = (I2, I3, I5); (I3, I5) missing → pruned.', 'j = 5: c = (I2, I3, I5); (I3, I5) illa → prune.']),
      f([3, 4, 5, 6, 7, 8], 4, 5, C2, ['I2', 'I4', 'I5'], [V.ij(4, 5, true), V.c(['I2', 'I4', 'I5']), V.all(['I2', 'I4', 'I5'], true)], ['i = 4, j = 5: c = (I2, I4, I5); (I4, I5) missing (σ = 0) → pruned.', 'i = 4, j = 5: c = (I2, I4, I5); (I4, I5) illa (σ = 0) → prune.']),
      f(3, 5, -1, C2, null, [lv('i', L2s('last position', 'kadaisi position'), '5', L2s('inner loop range(6, 6) is empty', 'inner loop range(6, 6) empty'), true), lv(L2s('pairs compared', 'compare aana pairs'), '', '15', '5 + 4 + 3 + 2 + 1')], ['i = 5 has no j after it. Both loops end after 15 comparisons: 6 joins, 4 prunes.', 'i = 5-ku appuram j illa. 15 comparisons-ku appuram rendu loops-um mudiyum: 6 joins, 4 prunes.']),
      f(10, -1, -1, C2, null, [V.C(C2, true)], ['<code>return C</code>: the two candidates of C3.', '<code>return C</code>: C3-oda rendu candidates.']),
      f(14, -1, -1, C2, null, [], ['Printed: the same C3 we built by hand on the slides.', 'Print aanadhu: slides-la kaila katna adhe C3.'], "[('I1', 'I2', 'I3'), ('I1', 'I2', 'I5')]"),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Support count', R`\sigma(X) = |\{t \in D : X \subseteq t\}|,\qquad X \text{ frequent} \iff \sigma(X) \ge \text{minsup}`, 'Number of transactions that contain every item of X.'],
  ['Apriori principle (anti-monotone support)', R`X \subseteq Y \;\Rightarrow\; \sigma(Y) \le \sigma(X)`, 'Every subset of a frequent itemset is frequent; every superset of an infrequent itemset is infrequent.'],
  ['Join step', R`p, q \in L_{k-1},\ p_{1..k-2} = q_{1..k-2},\ p_{k-1} < q_{k-1} \;\Rightarrow\; c = p \cup \{q_{k-1}\}`, 'Glue two sorted (k−1)-itemsets that share the first k−2 items.'],
  ['Prune step', R`c \in C_k \text{ only if } \forall s \subset c,\ |s| = k-1:\ s \in L_{k-1}`, 'Drop a candidate if any (k−1)-subset is not frequent.'],
  ['Level k', R`L_k = \{c \in C_k : \sigma(c) \ge \text{minsup}\}`, 'One database scan per level; stop when C_k is empty.'],
  ['Confidence of a rule', R`\text{conf}(A \Rightarrow B) = \frac{\sigma(A \cup B)}{\sigma(A)} \ge \text{minconf}`, 'Rules come from frequent itemsets, so their support is already ≥ minsup.'],
  ['Counting', R`2^d - 1 \text{ itemsets},\quad 2^k - 2 \text{ rules},\quad |C_2| = \tfrac{m(m-1)}{2}`, 'd items (brute force); one k-itemset; m frequent items.'],
];
const PH_TG = {
  'Number of transactions that contain every item of X.': `X-oda ella items-um irukura transactions ennikkai.`,
  'Every subset of a frequent itemset is frequent; every superset of an infrequent itemset is infrequent.': `Frequent itemset-oda ovvoru subset-um frequent; infrequent itemset-oda ovvoru superset-um infrequent.`,
  'Glue two sorted (k−1)-itemsets that share the first k−2 items.': `Modhal k−2 items share pannura rendu sorted (k−1)-itemsets-a ottu.`,
  'Drop a candidate if any (k−1)-subset is not frequent.': `Edhaavadhu (k−1)-subset frequent illa-na candidate-a thookku.`,
  'One database scan per level; stop when C_k is empty.': `Level-ku oru database scan; C_k empty aanaa nirutthu.`,
  'Rules come from frequent itemsets, so their support is already ≥ minsup.': `Rules frequent itemsets-la irundhu varudhu, so avanga support already ≥ minsup.`,
  'd items (brute force); one k-itemset; m frequent items.': `d items (brute force); oru k-itemset; m frequent items.`,
};

LESSONS.push({
 num: 24, co: 'CO2', k: 'K2', title: 'The Apriori algorithm',
 sub: 'Find every frequent itemset level by level with join and prune, by hand and in Python, and turn them into strong association rules',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
