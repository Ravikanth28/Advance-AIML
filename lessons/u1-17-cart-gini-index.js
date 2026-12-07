/* Topic 17 · CART: Gini index (Unit I · Decision trees · CO1) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text
/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* Play Tennis (Mitchell, Table 3.2): 14 days, 9 Yes and 5 No.  [yes, no] per value */
const PT = {
  Outlook:  { Sunny: [2, 3], Overcast: [4, 0], Rain: [3, 2] },
  Temp:     { Hot: [2, 2], Mild: [4, 2], Cool: [3, 1] },
  Humidity: { High: [3, 4], Normal: [6, 1] },
  Wind:     { Weak: [6, 2], Strong: [3, 3] },
};
const PLAY = ['No','No','Yes','Yes','Yes','No','Yes','No','Yes','Yes','Yes','Yes','Yes','No'];
const sum = a => a.reduce((x, y) => x + y, 0);
const gini = c => { const t = sum(c); return t ? 1 - c.reduce((s, x) => s + (x / t) * (x / t), 0) : 0; };
const ent = c => { const t = sum(c); return t ? c.reduce((e, x) => x ? e - x / t * Math.log2(x / t) : e, 0) : 0; };
const wg = gs => { const n = sum(gs.map(sum)); return gs.reduce((s, g) => s + sum(g) / n * gini(g), 0); };
const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const fr = (a, b) => `\\tfrac{${a}}{${b}}`;
const n2 = x => String(Math.round(x * 100) / 100);
const G0 = gini([9, 5]);
/* every binary split CART tries on Play Tennis: the question asks for the smaller side ("Outlook = Overcast?") */
const groupings = vals => { const out = [], rest = vals.slice(1); for (let m = 0; m < 1 << rest.length; m++){ const left = [vals[0]].concat(rest.filter((_, i) => m >> i & 1)); if (left.length < vals.length) out.push(left); } return out; };
const SPLITS = [];
Object.entries(PT).forEach(([a, tab]) => { const vals = Object.keys(tab); groupings(vals).forEach(left => {
  const right = vals.filter(v => !left.includes(v)), q = left.length <= right.length ? left : right, rest = vals.filter(v => !q.includes(v));
  const Y = [sum(q.map(v => tab[v][0])), sum(q.map(v => tab[v][1]))], N = [9 - Y[0], 5 - Y[1]], w = wg([Y, N]);
  SPLITS.push({ a, q, rest, Y, N, gy: gini(Y), gn: gini(N), w, gain: G0 - w, label: `${a} = ${q.join(' or ')}?` }); }); });
const BEST = SPLITS.reduce((b, s) => s.w < b.w ? s : b);
/* numeric attribute: monthly income (thousand rupees) of 8 loan applicants */
const INC = [15, 20, 25, 30, 40, 50, 60, 80], INCL = ['No','No','No','No','Yes','No','Yes','Yes'];
const cntYN = ls => [ls.filter(x => x === 'Yes').length, ls.filter(x => x === 'No').length];
const THR = INC.slice(0, -1).map((x, i) => { const t = (x + INC[i + 1]) / 2, L = cntYN(INCL.slice(0, i + 1)), R = cntYN(INCL.slice(i + 1)); return { t, L, R, gl: gini(L), gr: gini(R), w: wg([L, R]) }; });
const GINC = gini(cntYN(INCL));
/* regression: hours studied → marks */
const RX = [1, 2, 3, 4, 5, 6], RY = [40, 45, 50, 70, 75, 80];
const mean = a => sum(a) / a.length, mse = a => { const m = mean(a); return sum(a.map(v => (v - m) * (v - m))) / a.length; };
const RSPL = RX.slice(0, -1).map((x, i) => { const l = RY.slice(0, i + 1), r = RY.slice(i + 1); return { t: x + 0.5, l, r, ml: mean(l), mr: mean(r), el: mse(l), er: mse(r), w: l.length / 6 * mse(l) + r.length / 6 * mse(r) }; });
const MSE0 = mse(RY);
const TABLE = `<table class="t"><tr><th>Day</th><th>Outlook</th><th>Temp</th><th>Humidity</th><th>Wind</th><th>Play?</th></tr>${[
  ['Sunny','Hot','High','Weak'],['Sunny','Hot','High','Strong'],['Overcast','Hot','High','Weak'],['Rain','Mild','High','Weak'],
  ['Rain','Cool','Normal','Weak'],['Rain','Cool','Normal','Strong'],['Overcast','Cool','Normal','Strong'],['Sunny','Mild','High','Weak'],
  ['Sunny','Cool','Normal','Weak'],['Rain','Mild','Normal','Weak'],['Sunny','Mild','Normal','Strong'],['Overcast','Mild','High','Strong'],
  ['Overcast','Hot','Normal','Weak'],['Rain','Mild','High','Strong']].map((r, i) => `<tr><td>D${i + 1}</td>${r.map(x => `<td>${x}</td>`).join('')}<td><b style="color:${PLAY[i] === 'Yes' ? 'var(--acc)' : 'var(--red)'}">${PLAY[i]}</b></td></tr>`).join('')}</table>`;
const GINI_PY = `def gini(counts):
    total = sum(counts)
    g = 1
    for c in counts:
        p = c / total
        g = g - p ** 2
    return g`;
const WG_PY = `def weighted_gini(groups):
    n = sum(sum(grp) for grp in groups)
    w = 0
    for grp in groups:
        w = w + sum(grp) / n * gini(grp)
    return w`;
const PY_DATA = `data = pd.DataFrame({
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
})`;

/* helpers for word boxes, balls and the linked animations */
const GC = x => `\\textcolor{#0f766e}{${x}}`, RC = x => `\\textcolor{#c9403a}{${x}}`;
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const yn = (y, n, ty = 'Y', tn = 'N') => '<div class="balls">' + Array.from({ length: y }, () => `<span class="ball y">${ty}</span>`).join('') + Array.from({ length: n }, () => `<span class="ball n">${tn}</span>`).join('') + '</div>';
const gr = (g, r, pick) => '<div class="balls">' + Array.from({ length: g }, (_, i) => `<span class="ball g${pick === 'g' && i === 0 ? ' pick' : ''}">G</span>`).join('') + Array.from({ length: r }, (_, i) => `<span class="ball r${pick === 'r' && i === 0 ? ' pick' : ''}">R</span>`).join('') + '</div>';
const bag = (title, g, r, on, pick) => `<div class="bag${on ? ' on' : ''}"><div class="bt">${title}</div>${gr(g, r, pick)}</div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
/* Gini of [yes, no] written out with coloured counts */
const gTex = (name, c) => { const t = sum(c); return `G(${name}) = 1 - \\left(\\tfrac{${GC(c[0])}}{${t}}\\right)^2 - \\left(\\tfrac{${RC(c[1])}}{${t}}\\right)^2 = ${f4(gini(c))}${!c[0] || !c[1] ? '\\ \\text{(pure)}' : ''}`; };

/* ---------- Real life first ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? The nurse who may ask only yes/no questions', b: `
    <p class="big">A clinic has <b>20 patients</b> waiting. <b>10</b> must be admitted (<b style="color:var(--acc)">A</b>) and <b>10</b> can go home (<b style="color:var(--red)">H</b>). The triage nurse may ask <b>only yes/no questions</b>, one at a time. Which question should she ask first?</p>
    <div class="story2">
      <div class="sq bad"><b>Question A: "Is the patient older than 60?"</b>
        <div class="grp2"><div>Yes (10)${yn(6, 4, 'A', 'H')}still mixed</div><div>No (10)${yn(4, 6, 'A', 'H')}still mixed</div></div>
        <p class="stepinfo">Pick any two patients from one group: very often one needs admission and the other does not. <b>Gini after = 0.48</b> (before: 0.50). Gain only 0.02.</p></div>
      <div class="sq good"><b>Question B: "Is the oxygen level below 94%?"</b>
        <div class="grp2"><div>Yes (10)${yn(9, 1, 'A', 'H')}almost all admit</div><div>No (10)${yn(1, 9, 'A', 'H')}almost all home</div></div>
        <p class="stepinfo">Two patients from the same group are almost always the same kind. <b>Gini after = 0.18</b>. Gain 0.32.</p></div>
    </div>
    <div class="remember"><b>This is exactly what CART does:</b> it asks only <b>yes/no</b> questions (a <b>binary</b> tree), and it scores each question with the <b>Gini index</b>: "pick two examples from a group: how often are they of different classes?" Lower Gini after the question = better question.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real ML systems:</b></p>
    <div class="uses"><div>🏦 <b>Credit scoring</b>: income above ₹35,000?</div><div>🛒 <b>Online shop</b>: will this customer return the item?</div><div>🏏 <b>Cricket analytics</b>: run rate above 8? (a regression tree predicts the final score)</div><div>🧪 <b>scikit-learn</b>: <code>DecisionTreeClassifier()</code> uses Gini by default</div></div>`,
  tb: `
    <p class="big">Oru clinic-la <b>20 patients</b> wait pannraanga. <b>10</b> per admit aaganum (<b style="color:var(--acc)">A</b>), <b>10</b> per veetukku pogalaam (<b style="color:var(--red)">H</b>). Triage nurse <b>yes/no questions mattum</b> dhaan kekkalaam, onnu onnaa. Modhalla endha question kekkanum?</p>
    <div class="story2">
      <div class="sq bad"><b>Question A: "Patient-ku vayasu 60-ku mela-aa?"</b>
        <div class="grp2"><div>Aamaa (10)${yn(6, 4, 'A', 'H')}innum mix</div><div>Illa (10)${yn(4, 6, 'A', 'H')}innum mix</div></div>
        <p class="stepinfo">Oru group-la irundhu rendu patients edunga: niraiya thadava oruthar admit, innoruthar illa. <b>Gini after = 0.48</b> (munnaadi 0.50). Gain 0.02 dhaan.</p></div>
      <div class="sq good"><b>Question B: "Oxygen level 94%-ku keezha-aa?"</b>
        <div class="grp2"><div>Aamaa (10)${yn(9, 1, 'A', 'H')}kittatthatta ellarum admit</div><div>Illa (10)${yn(1, 9, 'A', 'H')}kittatthatta ellarum veedu</div></div>
        <p class="stepinfo">Ore group-la irundhu rendu per eduthaa kittatthatta eppovum same type. <b>Gini after = 0.18</b>. Gain 0.32.</p></div>
    </div>
    <div class="remember"><b>CART pannuradhum idhe dhaan:</b> <b>yes/no</b> questions mattum kekkum (<b>binary</b> tree), ovvoru question-ayum <b>Gini index</b> vechu score pannum: "oru group-la irundhu rendu examples edutha, evlo thadava vera vera class-aa irukkum?" Question-ku appuram Gini kammi = nalla question.</div>
    <p style="margin:12px 0 4px"><b>Real ML systems-la idhe idea:</b></p>
    <div class="uses"><div>🏦 <b>Credit scoring</b>: income ₹35,000-ku mela-aa?</div><div>🛒 <b>Online shop</b>: indha customer item-a return pannuvaangalaa?</div><div>🏏 <b>Cricket analytics</b>: run rate 8-ku mela-aa? (regression tree final score predict pannum)</div><div>🧪 <b>scikit-learn</b>: <code>DecisionTreeClassifier()</code> default-aa Gini use pannum</div></div>`,
  help: { say: 'Each yes/no question splits the patients into two groups. The Gini index of a group is the chance that two patients picked from it are of different kinds. A good question makes both groups nearly pure, so the weighted Gini after the question is small.',
    steps: [['Before any question: 10 admit, 10 home.', R`G = 1 - 0.5^2 - 0.5^2 = 0.50`], ['Question A gives [6, 4] and [4, 6].', R`G([6,4]) = 1 - 0.6^2 - 0.4^2 = 0.48 = G([4,6])`], ['Weighted Gini after A, and the gain:', R`\tfrac{10}{20}(0.48) + \tfrac{10}{20}(0.48) = 0.48,\quad \Delta G = 0.50 - 0.48 = 0.02`], ['Question B gives [9, 1] and [1, 9].', R`G([9,1]) = 1 - 0.9^2 - 0.1^2 = 0.18`], ['Weighted Gini after B, and the gain:', R`\tfrac{10}{20}(0.18) + \tfrac{10}{20}(0.18) = 0.18,\quad \Delta G = 0.50 - 0.18 = 0.32`]],
    answer: 'Question B (oxygen) leaves Gini 0.18 and gains 0.32; question A gains only 0.02. Ask B first.',
    tg: { say: 'Ovvoru yes/no question-um patients-a rendu group-aa pirikkum. Oru group-oda Gini = adhula irundhu edukkura rendu patients vera vera type-aa irukka chance. Nalla question rendu group-ayum kittatthatta pure aakkum, so question-ku appuram weighted Gini kammi.',
      steps: ['Endha question-um kekkuradhukku munnaadi: 10 admit, 10 veedu.', 'Question A [6, 4], [4, 6] kudukkum.', 'A-ku appuram weighted Gini, gain:', 'Question B [9, 1], [1, 9] kudukkum.', 'B-ku appuram weighted Gini, gain:'],
      answer: 'Question B (oxygen) Gini-a 0.18-ku kondu varum, gain 0.32; A-ku gain 0.02 dhaan. Modhalla B kelunga.' } },
  check: { q: 'Which first question would CART choose here?', opts: [['Question A (age), Gini after 0.48', 'Question A (vayasu), Gini after 0.48'], ['Question B (oxygen), Gini after 0.18', 'Question B (oxygen), Gini after 0.18'], ['Both are equally good', 'Rendum same']], ans: 1,
    why: 'CART picks the split with the smallest weighted Gini after the split (the largest Gini gain): question B.', hint: 'Lower Gini = purer groups. Which question leaves the lower Gini?',
    tg: { q: 'Inga CART endha first question-a choose pannum?', why: 'CART split-ku appuram weighted Gini romba kammi-aa (gain adhigam-aa) irukura split-a choose pannum: question B.', hint: 'Gini kammi = innum pure groups. Endha question Gini-a kammi aakkudhu?' } } };

/* ---------- Maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`p_i = \dfrac{\text{count}_i}{|S|}`, 'p = c / total', 'fraction of one class', 'oru class-oda fraction'],
  ['#6d4bc2', R`\sum_{i=1}^{c}`, 'for c in counts:', '"for every class": the Σ becomes a loop', '"ovvoru class-ukkum": Σ loop aagudhu'],
  ['#0f766e', R`1 - \ldots`, 'g = 1', 'start from 1, then subtract', '1-la start panni subtract pannrom'],
  ['#0f766e', R`-\,p_i^2`, 'g = g - p ** 2', 'subtract the chance that both picks are class i', 'rendu pick-um class i aagura chance-a subtract'],
  ['#0f766e', R`G(S)`, 'return g', 'the finished value is the Gini impurity', 'mudinja value dhaan Gini impurity'],
  ['#d97706', R`\dfrac{|S_v|}{|S|}`, 'sum(grp) / n', 'weight of a group = its size ÷ all', 'group weight = adhoda size ÷ mottham'],
  ['#d97706', R`\sum_v \tfrac{|S_v|}{|S|}\,G(S_v)`, 'w = w + sum(grp) / n * gini(grp)', 'weighted Gini after the split, one group at a time', 'split-ku appuram weighted Gini, oru group oru group-aa'],
  ['#2e44b8', R`\Delta G = G(S) - G_{\text{split}}`, 'gain = gini(parent) - w', 'Gini gain = before − after', 'Gini gain = munnaadi − appuram'],
  ['#6d4bc2', R`\arg\min_{\text{split}} G_{\text{split}}`, 'if best is None or w < best[0]:', 'keep the split with the SMALLEST weighted Gini', 'weighted Gini ROMBA KAMMI split-a vechukko'],
  ['#c9403a', R`t = \tfrac{x_i + x_{i+1}}{2}`, 't = (xs[i] + xs[i + 1]) / 2', 'numeric attribute: a threshold half-way between two sorted values', 'numeric attribute: sort panna rendu values naduvula threshold'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;

/* ---------- slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'The problem', t: 'CART: a binary tree scored with the Gini index', b: `
    <p class="big">${L2s('We use the same 14 Play Tennis days as in Topic 12. This time we build the tree the <b>CART</b> way (Breiman, Friedman, Olshen and Stone, 1984): every node asks a <b>yes/no</b> question, and questions are compared with the <b>Gini index</b> instead of entropy.', 'Topic 12-la paatha adhe 14 Play Tennis days. Indha thadava tree-a <b>CART</b> vazhiyila kattuvom (Breiman, Friedman, Olshen, Stone, 1984): ovvoru node-um <b>yes/no</b> question kekkum, questions-a entropy-ku badhila <b>Gini index</b> vechu compare pannuvom.')}</p>
    <div style="max-height:230px;overflow:auto">${TABLE}</div>
    <p style="margin:12px 0 4px"><b>${L2s('Words we use in this topic', 'Indha topic-la use panra words')}</b> ${L2s('(each one is explained again before we use it):', '(ovvonnaiyum use panradhukku munnaadi thirumba explain pannuvom):')}</p>
    <div class="glossary">
      <div><b>CART</b>${L2s('Classification And Regression Trees: one method that grows binary trees for classes (Gini) and for numbers (variance).', 'Classification And Regression Trees: classes-ku (Gini), numbers-ku (variance) binary trees valarkura oru method.')}</div>
      <div><b>Gini impurity</b>${L2s('The chance that two examples picked at random from a node have different classes. 0 = pure.', 'Oru node-la random-aa edukkura rendu examples vera vera class-aa irukka chance. 0 = pure.')}</div>
      <div><b>Binary split</b>${L2s('A question with exactly two answers: yes or no.', 'Sariyaa rendu answers irukura question: yes illa no.')}</div>
      <div><b>Grouping</b>${L2s('For a categorical attribute: put its values into two sets, e.g. {Overcast} vs {Sunny, Rain}.', 'Categorical attribute-ku: values-a rendu sets-aa pirikkuradhu, e.g. {Overcast} vs {Sunny, Rain}.')}</div>
      <div><b>Threshold</b>${L2s('For a numeric attribute: a cut point t; the question is "x ≤ t?".', 'Numeric attribute-ku: oru cut point t; question "x ≤ t?".')}</div>
      <div><b>Weighted Gini</b>${L2s('The Gini of the two children, each weighted by its size.', 'Rendu children-oda Gini, ovvonnum adhoda size-aal weight pannadhu.')}</div>
      <div><b>Gini gain</b>${L2s('Gini before − weighted Gini after: how much the question purified the data.', 'Munnaadi Gini − appuram weighted Gini: question data-va evlo pure aakkudhu.')}</div>
      <div><b>Regression tree</b>${L2s('A tree whose leaves predict a number (the mean of the leaf); splits reduce the variance.', 'Leaves oru number-a predict pannura tree (leaf-oda mean); splits variance-a korakkum.')}</div>
    </div>
    <div class="remember">${L2s('<b>Our goal:</b> compute the Gini index by hand, find the best yes/no question for categorical and numeric attributes, grow a regression tree, and do all of it in Python and scikit-learn.', '<b>Namma goal:</b> Gini index-a kaila kandupidikkanum, categorical-ukkum numeric-ukkum best yes/no question kandupidikkanum, regression tree valarkkanum — ellathaiyum Python, scikit-learn-layum pannanum.')}</div>`,
    help: { say: 'CART builds a binary decision tree. At every node it tries yes/no questions and keeps the one that leaves the groups purest, measured by the Gini index.',
      words: [['CART', L2s('Classification And Regression Trees (Breiman et al., 1984)', 'Classification And Regression Trees (Breiman et al., 1984)')], ['Binary tree', L2s('every inside node has exactly two children', 'ovvoru ulla node-kkum sariyaa rendu children')], ['Gini impurity', L2s('chance that two random picks from a node differ in class', 'node-la rendu random picks vera class-aa irukka chance')], ['Pure node', L2s('all examples have the same class; Gini = 0', 'ella examples-um ore class; Gini = 0')]],
      steps: [['Count the classes of all 14 days.', R`\text{Yes} = 9,\quad \text{No} = 5`], ['ID3 (Topic 12) asked "Outlook?" with 3 answers. CART asks a yes/no question instead:', R`\text{Outlook} = \text{Overcast?}\ \ \text{yes: } [4,0],\ \ \text{no: } [5,5]`], ['The yes group is pure; the no group is half and half. We need a number for "how mixed": the Gini index.', R`G([4,0]) = 0,\quad G([5,5]) = 0.5`]],
      answer: 'CART = binary yes/no questions + Gini index to score them.',
      tg: { say: 'CART binary decision tree kattum. Ovvoru node-layum yes/no questions try panni, groups-a romba pure aakkura question-a vechukkum — Gini index vechu measure pannum.',
        steps: ['Ella 14 days-oda classes count pannunga.', 'ID3 (Topic 12) "Outlook?" nu 3 answers-oda kettuchu. CART adhukku badhila yes/no question kekkum:', 'Yes group pure; no group half-half. "Evlo mix" nu solla oru number venum: Gini index.'],
        answer: 'CART = binary yes/no questions + avangala score panna Gini index.' } } },

  { k: 'New word', t: 'Gini impurity: pick two balls, are they different?', b: `
    ${wordBox('Gini impurity (Gini index)', 'Pick one ball from a bag, put it back, pick again. The Gini index is the chance that the two balls have <b>different colours</b>. A one-colour bag never gives different colours: Gini 0.', `${T(R`G = 1 - \sum_{i=1}^{c} p_i^2`)}, where ${T(R`p_i`)} is the fraction of class i. Two classes: ${T(R`G = 2p(1-p)`)}.`, 'CART measures the impurity of every node with Gini and chooses the yes/no question that lowers it most. It is the default criterion of scikit-learn\'s DecisionTreeClassifier.',
      { plain: 'Bag-la irundhu oru ball edunga, thirumba ulla podunga, innoru thadava edunga. Rendu balls <b>vera vera colour</b>-aa irukka chance dhaan Gini index. Ore colour bag-la eppovum same colour: Gini 0.', ml: 'CART ovvoru node-oda impurity-ayum Gini vechu measure pannum, adha romba korakkura yes/no question-a choose pannum. scikit-learn DecisionTreeClassifier-oda default criterion idhu dhaan.' })}
    <div class="anim" data-anim="pickTwo"></div>`,
    help: { say: 'Gini answers one simple question: if I pick two examples at random (putting the first back), how likely is it that they belong to different classes? Pure node → never different → 0.',
      formula: [[R`G = 1 - \sum_i p_i^2`, L2s('1 minus the chance that both picks are the same class', '1 − rendu pick-um same class aagura chance')]],
      symbols: [[T(R`p_i`), L2s('fraction of class i in the node = count ÷ total', 'node-la class i fraction = count ÷ total'), R`\tfrac34,\ \tfrac14`], [T(R`p_i^2`), L2s('chance that BOTH picks are class i', 'rendu pick-um class i aagura chance'), '0.5625, 0.0625'], [T('G'), L2s('chance that the two picks differ', 'rendu picks vera vera aagura chance'), '0.375']],
      steps: [['Bag with 3 green, 1 red. Fractions:', R`p_g = \tfrac34 = 0.75,\quad p_r = \tfrac14 = 0.25`], ['Both picks green (put the ball back in between):', R`p_g^2 = 0.75 \times 0.75 = 0.5625`], ['Both picks red:', R`p_r^2 = 0.25 \times 0.25 = 0.0625`], ['Same colour, and different colour:', R`P(\text{same}) = 0.625,\quad G = 1 - 0.625 = 0.375`], ['Check directly: green-then-red or red-then-green:', R`2 \times 0.75 \times 0.25 = 0.375\ \checkmark`]],
      answer: 'G([3 green, 1 red]) = 0.375. Pure bag → 0; half-and-half bag → 0.5.',
      tg: { say: 'Gini oru simple question-ku answer: rendu examples random-aa edutha (first-a thirumba pottu), avanga vera vera class-aa irukka evlo chance? Pure node → eppovum same → 0.',
        steps: ['3 green, 1 red bag. Fractions:', 'Rendu pick-um green (naduvula ball-a thirumba podunga):', 'Rendu pick-um red:', 'Same colour, vera colour:', 'Direct-aa check: green appuram red, illa red appuram green:'],
        answer: 'G([3 green, 1 red]) = 0.375. Pure bag → 0; half-half bag → 0.5.' } },
    check: { q: 'A bag has 2 green and 2 red balls. What is its Gini index?', opts: ['0.25', '0.5', '1'], ans: 1,
      why: 'p = ½ each: G = 1 − ¼ − ¼ = 0.5, the largest value for two classes.', hint: 'Use G = 1 − p_g² − p_r² with p_g = p_r = ½.',
      tg: { q: 'Bag-la 2 green, 2 red. Gini index enna?', why: 'Rendukkum p = ½: G = 1 − ¼ − ¼ = 0.5, rendu classes-ku idhu dhaan maximum.', hint: 'G = 1 − p_g² − p_r², p_g = p_r = ½.' } } },

  { k: 'Step 1 of the theory', t: 'Where does 1 − Σ p² come from?', b: `
    <p>${L2s('A node has c classes with fractions', 'Oru node-la c classes, fractions')} ${T(R`p_1, \ldots, p_c`)} ${L2s('(they add up to 1). There are two ways to read the Gini index, and both give the same formula:', '(ellam serthaa 1). Gini index-a rendu vazhiyila padikkalaam, rendum ore formula kudukkum:')}</p>
    <div class="fbox">${tex(R`G(S) = 1 - \sum_{i=1}^{c} p_i^2 = \sum_{i=1}^{c} p_i\,(1 - p_i)`)}</div>
    <table class="t"><tr><th>${L2s('Reading', 'Padikkura vazhi')}</th><th>${L2s('Story', 'Kadhai')}</th><th>${L2s('Formula', 'Formula')}</th></tr>
      <tr><td>${L2s('Two picks differ', 'Rendu picks vera')}</td><td>${L2s('Pick two examples with replacement. Gini = chance their classes differ.', 'Rendu examples edunga (replacement-oda). Gini = classes vera aagura chance.')}</td><td>${T(R`1 - \sum p_i^2`)}</td></tr>
      <tr><td>${L2s('Random labelling', 'Random label')}</td><td>${L2s('Label an example by drawing a class at random from the node\'s own mix. Gini = chance the label is wrong.', 'Node-oda mix-la irundhu random-aa oru class eduthu label pannunga. Gini = label thappa irukka chance.')}</td><td>${T(R`\sum p_i (1 - p_i)`)}</td></tr></table>
    <div class="remember">${L2s('<b>Remember:</b> Gini needs no logarithm, only squares. That is why it is fast, and why CART and scikit-learn use it by default.', '<b>Nyaabagam vechukko:</b> Gini-ku log venaam, squares mattum podhum. Adhanaala fast; CART-um scikit-learn-um default-aa idha use pannum.')}</div>`,
    derive: { title: 'Derive the Gini formula from "two picks differ"', steps: [
      ['Pick one example at random: it is class i with probability p<sub>i</sub>. Put it back and pick again: again p<sub>i</sub>. The two picks are independent, so', R`P(\text{both are class } i) = p_i \cdot p_i = p_i^2`],
      ['"Both the same" means both class 1, or both class 2, …: these cases cannot happen together, so add them:', R`P(\text{same}) = \sum_{i=1}^{c} p_i^2`],
      ['The two picks either match or differ, so', R`G = P(\text{different}) = 1 - \sum_{i=1}^{c} p_i^2`],
      ['Second reading: we label with class i with probability p<sub>i</sub>; that label is wrong with probability 1 − p<sub>i</sub>:', R`P(\text{wrong}) = \sum_i p_i(1 - p_i) = \sum_i p_i - \sum_i p_i^2 = 1 - \sum_i p_i^2`],
      ['Both readings give the same G. A pure node has one p<sub>i</sub> = 1:', R`G = 1 - 1^2 = 0`],
    ], tg: { title: '"Rendu picks vera" idea-la irundhu Gini formula derive pannalaam', steps: [
      'Random-aa oru example edunga: adhu class i aaga chance p<sub>i</sub>. Thirumba pottu innonnu edunga: thirumba p<sub>i</sub>. Rendu picks independent, so',
      '"Rendum same" na rendum class 1, illa rendum class 2, …: ivai ore nerathula nadakkaadhu, so add pannunga:',
      'Rendu picks match aagum illa vera aagum, so',
      'Rendaavadhu vazhi: p<sub>i</sub> chance-la class i nu label podrom; adhu thappaaga chance 1 − p<sub>i</sub>:',
      'Rendu vazhiyum ore G. Pure node-la oru p<sub>i</sub> = 1:'] } },
    help: { say: 'The chance that both picks are class i is p_i squared. Add over the classes to get "same"; one minus that is "different", which is the Gini index.',
      words: [['With replacement', L2s('the first ball is put back before the second pick', 'second pick-ku munnaadi first ball-a thirumba ulla podradhu')], ['Independent', L2s('the first pick does not change the chance of the second', 'first pick second pick-oda chance-a maathaadhu')], ['Mutually exclusive', L2s('two cases that cannot both happen, so their chances add', 'rendum ore nerathula nadakkaadha cases; so chances add aagum')]],
      formula: [[R`G = 1 - \sum_i p_i^2 = \sum_i p_i(1-p_i)`, L2s('two readings, one formula', 'rendu vazhi, ore formula')]],
      steps: [['Node [6 Yes, 2 No]. Fractions:', R`p_{yes} = 0.75,\quad p_{no} = 0.25`], ['Squares (both picks the same class):', R`0.75^2 = 0.5625,\quad 0.25^2 = 0.0625`], ['Gini from the first reading:', R`G = 1 - (0.5625 + 0.0625) = 0.375`], ['Gini from the second reading:', R`0.75 \times 0.25 + 0.25 \times 0.75 = 0.1875 + 0.1875 = 0.375\ \checkmark`]],
      answer: 'G([6, 2]) = 0.375 either way.',
      tg: { say: 'Rendu pick-um class i aagura chance p_i square. Classes ellam add panna "same"; 1 − adhu = "vera" = Gini index.',
        steps: ['Node [6 Yes, 2 No]. Fractions:', 'Squares (rendu pick-um same class):', 'First vazhi-la Gini:', 'Rendaavadhu vazhi-la Gini:'],
        answer: 'Endha vazhiyilum G([6, 2]) = 0.375.' } },
    check: { q: 'What is the Gini index of a pure node (all examples one class)?', opts: ['0', '0.5', '1'], ans: 0,
      why: 'One class has p = 1, so G = 1 − 1² = 0: two picks can never differ.', hint: 'If every ball is green, can two picks ever have different colours?',
      tg: { q: 'Pure node-oda (ellame ore class) Gini index enna?', why: 'Oru class-ku p = 1, so G = 1 − 1² = 0: rendu picks eppovum vera aagaadhu.', hint: 'Ella ball-um green-na, rendu picks vera colour aaga mudiyumaa?' } } },

  { k: 'Step 2 of the theory', t: 'Two classes: G = 2p(1 − p), largest at p = ½', b: `
    <p>${L2s('For two classes write', 'Rendu classes-ku')} ${T(R`p = p_{yes}`)}, ${L2s('so', 'so')} ${T(R`p_{no} = 1 - p`)}:</p>
    <div class="fbox">${tex(R`G(p) = 1 - p^2 - (1-p)^2 = 2p(1-p)`)}</div>
    <p>${L2s('It is a hill-shaped parabola: 0 at both ends (pure), highest in the middle. Calculus finds the top; a neat inequality gives the top for c classes.', 'Idhu malai maadhiri parabola: rendu end-layum 0 (pure), naduvula highest. Calculus top-a kandupidikkum; c classes-ku oru inequality top-a kudukkum.')}</p>
    <table class="t"><tr><th>${L2s('classes c', 'classes c')}</th><th>2</th><th>3</th><th>4</th><th>5</th></tr><tr><td>${L2s('maximum Gini', 'maximum Gini')} ${T(R`1 - \tfrac1c`)}</td><td>0.5</td><td>0.667</td><td>0.75</td><td>0.8</td></tr></table>`,
    derive: { title: 'Find the maximum of G(p), and of G for c classes', steps: [
      ['Expand the two-class formula:', R`G(p) = 1 - p^2 - (1 - 2p + p^2) = 2p - 2p^2 = 2p(1-p)`],
      ['Differentiate and set the slope to zero:', R`G'(p) = 2 - 4p = 0 \;\Rightarrow\; p = \tfrac12`],
      ['The second derivative is negative, so this is a maximum:', R`G''(p) = -4 < 0`],
      ['The maximum value:', R`G(\tfrac12) = 2 \cdot \tfrac12 \cdot \tfrac12 = \tfrac12`],
      ['For c classes use the Cauchy–Schwarz inequality on (p<sub>1</sub>, …, p<sub>c</sub>) and (1, …, 1):', R`1 = \Big(\sum_i p_i \cdot 1\Big)^2 \le \Big(\sum_i p_i^2\Big)\Big(\sum_i 1^2\Big) = c\sum_i p_i^2`],
      ['So the sum of squares is at least 1/c, with equality when all p<sub>i</sub> = 1/c:', R`\sum_i p_i^2 \ge \tfrac1c \;\Rightarrow\; G = 1 - \sum_i p_i^2 \le 1 - \tfrac1c`],
    ], tg: { title: 'G(p)-oda maximum-um, c classes-ku G-oda maximum-um kandupidikkalaam', steps: [
      'Two-class formula-va expand pannunga:',
      'Differentiate panni slope-a zero-ku equal pannunga:',
      'Second derivative negative, so idhu maximum:',
      'Maximum value:',
      'c classes-ku (p<sub>1</sub>, …, p<sub>c</sub>), (1, …, 1) mela Cauchy–Schwarz inequality use pannunga:',
      'So squares sum kuraindhadhu 1/c; ella p<sub>i</sub> = 1/c aa irundha equality:'] } },
    help: { say: 'The Gini curve for two classes is the parabola 2p(1 − p). Its slope 2 − 4p is zero only at p = ½, where G = 0.5. With c classes the most mixed node has all classes equal and G = 1 − 1/c.',
      words: [['Parabola', L2s('the curve of a quadratic like 2p − 2p²; here it opens downwards (a hill)', '2p − 2p² maadhiri quadratic-oda curve; inga keezha thirumbina malai')], ['Derivative (slope)', L2s('how fast G changes with p; zero at the top', 'p maarum bodhu G evlo vegama maarudhu; top-la zero')], ['Cauchy–Schwarz', L2s('(Σ aᵢbᵢ)² ≤ (Σ aᵢ²)(Σ bᵢ²) for any numbers', 'endha numbers-ukkum (Σ aᵢbᵢ)² ≤ (Σ aᵢ²)(Σ bᵢ²)')]],
      formula: [[R`G(p) = 2p(1-p),\quad G'(p) = 2 - 4p`, L2s('two classes', 'rendu classes')], [R`0 \le G \le 1 - \tfrac1c`, L2s('bounds for c classes', 'c classes-ku bounds')]],
      symbols: [[T('p'), L2s('fraction of Yes', 'Yes fraction'), '0 to 1'], [T(R`G'(p)`), L2s('slope of the Gini curve', 'Gini curve slope'), '+1 at p = 0.25, 0 at p = 0.5'], [T('c'), L2s('number of classes', 'classes ennikkai'), '2, 3, 4 …']],
      steps: [['Slope at p = 0.25:', R`G'(0.25) = 2 - 1 = 1 > 0\ (\text{going up})`], ['Slope at p = 0.75:', R`G'(0.75) = 2 - 3 = -1 < 0\ (\text{going down})`], ['Slope zero at p = 0.5, the top:', R`G(0.5) = 2(0.5)(0.5) = 0.5`], ['Three classes, all equal (p = 1/3):', R`G = 1 - 3 \times \tfrac19 = \tfrac23 = 0.667 = 1 - \tfrac13`], ['Symmetry:', R`G(0.1) = G(0.9) = 2(0.1)(0.9) = 0.18`]],
      answer: 'Two classes: maximum 0.5 at p = ½. c classes: maximum 1 − 1/c when all classes are equally likely.',
      tg: { say: 'Rendu classes-ku Gini curve = 2p(1 − p) parabola. Slope 2 − 4p, p = ½-la mattum zero, anga G = 0.5. c classes-ku ella class-um equal-aa irundha full mix, G = 1 − 1/c.',
        steps: ['p = 0.25-la slope:', 'p = 0.75-la slope:', 'p = 0.5-la slope zero, adhu top:', 'Moonu classes, ellam equal (p = 1/3):', 'Symmetry:'],
        answer: 'Rendu classes: p = ½-la maximum 0.5. c classes: ella class-um equal-na maximum 1 − 1/c.' } },
    check: { q: 'What is the largest possible Gini index for 4 classes?', opts: ['0.5', '0.75', '1'], ans: 1,
      why: 'Maximum = 1 − 1/c = 1 − ¼ = 0.75, when each class has p = ¼.', hint: 'Use 1 − 1/c.',
      tg: { q: '4 classes-ku mudinja periya Gini index enna?', why: 'Maximum = 1 − 1/c = 1 − ¼ = 0.75, ovvoru class-um p = ¼ aa irundha.', hint: '1 − 1/c use pannunga.' } } },

  { k: 'Worked example', t: 'Gini of all 14 days', b: `
    <p class="big">${L2s('9 days are Yes and 5 are No.', '9 days Yes, 5 days No.')}</p>
    <table class="t"><tr><th>Class</th><th>Count</th><th>p</th><th>p²</th></tr>
      <tr><td>Yes</td><td>9</td><td>9/14 = 0.6429</td><td>0.4133</td></tr>
      <tr><td>No</td><td>5</td><td>5/14 = 0.3571</td><td>0.1276</td></tr>
      <tr><td colspan="3"><b>Σ p²</b></td><td><b>0.5408</b></td></tr>
      <tr><td colspan="3"><b>G(S) = 1 − Σ p²</b></td><td><b>0.4592</b></td></tr></table>
    <div class="fbox">${tex(R`G(S) = 1 - \left(\tfrac{9}{14}\right)^2 - \left(\tfrac{5}{14}\right)^2 = 1 - \tfrac{81 + 25}{196} = \tfrac{90}{196} = 0.4592`)}</div>
    <div class="remember">${L2s('<b>Exam tip:</b> with counts, use the fraction form 1 − Σ n<sub>i</sub>² / n² : no rounding until the end. Compare: the entropy of the same node is 0.940 bits (Topic 12), on a different scale (max 1 instead of 0.5).', '<b>Exam tip:</b> counts irundha 1 − Σ n<sub>i</sub>² / n² fraction form use pannunga: kadaisi varaikkum rounding illa. Compare: adhe node-oda entropy 0.940 bits (Topic 12), vera scale (max 0.5-ku badhila 1).')}</div>`,
    help: { say: 'Square each class fraction, add the squares, and subtract from 1. With counts you can work in whole numbers: 1 − (81 + 25)/196.',
      formula: [[R`G(S) = 1 - \sum_i \left(\frac{n_i}{n}\right)^2 = 1 - \frac{\sum_i n_i^2}{n^2}`, L2s('the count form, no decimals until the end', 'count form, kadaisi varaikkum decimals illa')]],
      symbols: [[T(R`n_i`), L2s('number of examples in class i', 'class i-la examples ennikkai'), '9 and 5'], [T('n'), L2s('number of examples in the node', 'node-la mottha examples'), '14']],
      steps: [['Fractions:', R`p_{yes} = \tfrac{9}{14} = 0.6429,\quad p_{no} = \tfrac{5}{14} = 0.3571`], ['Squares:', R`0.6429^2 = 0.4133,\quad 0.3571^2 = 0.1276`], ['Add and subtract from 1:', R`G = 1 - (0.4133 + 0.1276) = 1 - 0.5408 = 0.4592`], ['Same with whole numbers:', R`1 - \tfrac{81 + 25}{196} = \tfrac{90}{196} = 0.4592`]],
      answer: 'G(S) = 0.459.',
      tg: { say: 'Ovvoru class fraction-ayum square panni, add panni, 1-la irundhu subtract pannunga. Counts irundha whole numbers-laye pannalaam: 1 − (81 + 25)/196.',
        steps: ['Fractions:', 'Squares:', 'Add panni 1-la irundhu subtract:', 'Whole numbers-la adhe:'],
        answer: 'G(S) = 0.459.' } },
    check: { q: 'If the 14 days were 7 Yes and 7 No, the Gini index would be…', opts: ['0.459', '0.5', '1'], ans: 1,
      why: '7/7 is half and half: G = 1 − ¼ − ¼ = 0.5, the two-class maximum.', hint: 'Half and half is the most mixed.',
      tg: { q: '14 days 7 Yes, 7 No-aa irundha Gini index…', why: '7/7 half-half: G = 1 − ¼ − ¼ = 0.5, rendu classes maximum.', hint: 'Half-half dhaan full mix.' } } },

  { k: 'New word + Step 3', t: 'Weighted Gini and Gini gain', b: `
    ${wordBox('Gini gain (decrease in impurity)', 'How much a yes/no question <b>cleans up</b> the node: Gini before the question minus the Gini left after it (each child weighted by its size).', `${T(R`\Delta G = G(S) - \Big(\tfrac{|S_L|}{|S|}G(S_L) + \tfrac{|S_R|}{|S|}G(S_R)\Big)`)}`, 'CART tries every candidate split and keeps the one with the <b>largest gain</b>, which is the same as the <b>smallest weighted Gini</b>.',
      { plain: 'Oru yes/no question node-a evlo <b>clean</b> pannudhu: question-ku munnaadi Gini − appuram meedhi irukura Gini (ovvoru child-um adhoda size-aal weight).', ml: 'CART ella candidate split-ayum try panni, <b>gain adhigam</b> irukuradha vechukkum — adhuvum <b>weighted Gini kammi</b>-yum ore vishayam dhaan.' })}
    <div class="fbox">${tex(R`G_{\text{split}} = \frac{|S_L|}{|S|}G(S_L) + \frac{|S_R|}{|S|}G(S_R), \qquad \Delta G = G(S) - G_{\text{split}}`)}</div>
    <table class="t"><tr><th>${L2s('Question "Outlook = Overcast?"', 'Question "Outlook = Overcast?"')}</th><th>Days</th><th>Yes / No</th><th>Gini</th><th>${L2s('weight × Gini', 'weight × Gini')}</th></tr>
      <tr><td>${L2s('yes (Overcast)', 'yes (Overcast)')}</td><td>4</td><td>4 / 0</td><td>0</td><td>4/14 × 0 = 0</td></tr>
      <tr><td>${L2s('no (Sunny or Rain)', 'no (Sunny illa Rain)')}</td><td>10</td><td>5 / 5</td><td>0.5</td><td>10/14 × 0.5 = 0.3571</td></tr>
      <tr><td colspan="4"><b>${L2s('Weighted Gini after the split', 'Split-ku appuram weighted Gini')}</b></td><td><b>0.3571</b></td></tr></table>
    <div class="fbox">${tex(R`\Delta G = 0.4592 - 0.3571 = 0.1020`)}</div>`,
    derive: { title: 'Why weights, and why the gain is never negative', steps: [
      ['A random example falls into the left child with probability |S<sub>L</sub>|/|S|. So the expected Gini after the question is the weighted average:', R`G_{\text{split}} = P(L)\,G(S_L) + P(R)\,G(S_R)`],
      ['G is a <b>concave</b> function of the class fractions (a hill: second derivative −4 for two classes).', R`G''(p) = -4 < 0`],
      ['The parent mix is the weighted mixture of the two children. For a concave G (Jensen\'s inequality), the value at the mixture is at least the average of the values:', R`G(S) = G\big(P(L)\,\mathbf{p}_L + P(R)\,\mathbf{p}_R\big) \ge P(L)\,G(\mathbf{p}_L) + P(R)\,G(\mathbf{p}_R)`],
      ['So the Gini gain is never negative, and it is 0 when both children have the same mix as the parent:', R`\Delta G = G(S) - G_{\text{split}} \ge 0`],
    ], tg: { title: 'Yen weights? Gain yen negative aagaadhu?', steps: [
      'Oru random example left child-la vizhura chance |S<sub>L</sub>|/|S|. So question-ku appuram expected Gini = weighted average:',
      'G class fractions-oda <b>concave</b> function (malai: rendu classes-ku second derivative −4).',
      'Parent mix = rendu children-oda weighted mixture. Concave G-ku (Jensen inequality), mixture-la value ≥ values-oda average:',
      'So Gini gain eppovum negative illa; rendu children-um parent maadhiriye same mix-na gain 0.'] } },
    help: { say: 'After a yes/no question we have two children. Each child\'s Gini is weighted by its share of the examples; the sum is the weighted Gini. The Gini gain is how much lower this is than the parent\'s Gini.',
      words: [['Child node', L2s('one of the two groups made by a split', 'split pannuna rendu groups-la onnu')], ['Weighted Gini', L2s('Σ (child size ÷ parent size) × child Gini', 'Σ (child size ÷ parent size) × child Gini')], ['Concave', L2s('hill-shaped; the curve lies above every chord', 'malai maadhiri; curve ovvoru chord-ukkum mela')]],
      formula: [[R`\Delta G = G(S) - \sum_{v \in \{L,R\}} \frac{|S_v|}{|S|} G(S_v)`, L2s('Gini gain of a binary split', 'binary split-oda Gini gain')]],
      symbols: [[T(R`S_L, S_R`), L2s('the yes child and the no child', 'yes child, no child'), '[4, 0] and [5, 5]'], [T(R`|S_L|/|S|`), L2s('weight of the yes child', 'yes child weight'), '4/14'], [T(R`G_{\text{split}}`), L2s('weighted Gini after the split', 'split-ku appuram weighted Gini'), '0.3571'], [T(R`\Delta G`), L2s('Gini gain', 'Gini gain'), '0.1020']],
      steps: [['Before:', R`G([9,5]) = 0.4592`], ['Yes child (Overcast), pure:', R`G([4,0]) = 1 - 1^2 - 0^2 = 0`], ['No child (Sunny or Rain), half and half:', R`G([5,5]) = 1 - 0.25 - 0.25 = 0.5`], ['Weighted Gini:', R`\tfrac{4}{14}(0) + \tfrac{10}{14}(0.5) = 0.3571`], ['Gain:', R`0.4592 - 0.3571 = 0.1020`]],
      answer: 'Outlook = Overcast? gives weighted Gini 0.3571 and Gini gain 0.1020.',
      tg: { say: 'Yes/no question-ku appuram rendu children. Ovvoru child Gini-ayum adhoda examples share-aal weight pannunga; sum = weighted Gini. Parent Gini-a vida idhu evlo kammi nu solradhu Gini gain.',
        steps: ['Munnaadi:', 'Yes child (Overcast), pure:', 'No child (Sunny illa Rain), half-half:', 'Weighted Gini:', 'Gain:'],
        answer: 'Outlook = Overcast? → weighted Gini 0.3571, Gini gain 0.1020.' } },
    check: { q: 'Gini before = 0.5, weighted Gini after = 0.18. The Gini gain is…', opts: ['0.32', '0.68', '0.18'], ans: 0,
      why: 'Gain = before − after = 0.5 − 0.18 = 0.32 (the oxygen question in the story).', hint: 'Gain is a subtraction: before minus after.',
      tg: { q: 'Munnaadi Gini = 0.5, appuram weighted Gini = 0.18. Gini gain…', why: 'Gain = munnaadi − appuram = 0.5 − 0.18 = 0.32 (kadhaiyila oxygen question).', hint: 'Gain oru subtraction: munnaadi − appuram.' } } },

  { k: 'New word', t: 'Binary split: CART tries every yes/no question', b: `
    ${wordBox('Binary split', 'A question with only two answers. For a <b>categorical</b> attribute CART tries every way to put its values into two groups; for a <b>numeric</b> attribute it tries every cut point "x ≤ t?".', `${L2s('k values give', 'k values-ku')} ${T(R`2^{k-1} - 1`)} ${L2s('groupings; n distinct sorted numbers give', 'groupings; n distinct sorted numbers-ku')} ${T(R`n - 1`)} ${L2s('thresholds (midpoints)', 'thresholds (midpoints)')}.`, 'Binary trees are simple to store and to read, every node is a single if/else, and a numeric attribute can be reused with a new threshold deeper down.',
      { plain: 'Rendu answers mattum irukura question. <b>Categorical</b> attribute-ku adhoda values-a rendu group-aa pirikkura ella vazhiyum CART try pannum; <b>numeric</b> attribute-ku ella cut point "x ≤ t?"-um try pannum.', ml: 'Binary trees store panna, padikka easy; ovvoru node-um oru if/else; numeric attribute-a keezha pudhu threshold-oda thirumba use pannalaam.' })}
    <div class="anim" data-anim="binsearch"></div>`,
    help: { say: 'CART does not ask "Outlook?" with three answers. It asks yes/no questions like "Outlook = Overcast?". It tries every such question for every attribute and keeps the one with the smallest weighted Gini.',
      words: [['Grouping', L2s('a way of putting the values of an attribute into two non-empty sets', 'attribute values-a rendu non-empty sets-aa pirikkura vazhi')], ['Threshold', L2s('a cut point t for a numeric attribute; usually the midpoint of two neighbouring sorted values', 'numeric attribute-ku cut point t; pakkathu pakkathu sorted values naduvula')], ['Candidate split', L2s('one question CART tries before choosing', 'CART choose panradhukku munnaadi try panra oru question')]],
      formula: [[R`\#\text{groupings} = 2^{k-1} - 1`, L2s('each value goes left or right (2^k), swap left/right gives the same question (÷2), remove "all on one side" (−1)', 'ovvoru value-um left illa right (2^k), left/right swap = same question (÷2), "ellam ore pakkam" remove (−1)')], [R`\#\text{thresholds} = n - 1`, L2s('one between each pair of neighbouring distinct values', 'pakkathu pakkathu distinct values ovvoru jodi-kkum onnu')]],
      steps: [['Outlook has k = 3 values:', R`2^{2} - 1 = 3:\ \{\text{Sunny}\},\ \{\text{Overcast}\},\ \{\text{Rain}\}\ \text{vs the rest}`], ['Temp has 3 values (3 splits); Humidity and Wind have 2 values (1 split each):', R`3 + 3 + 1 + 1 = 8 \text{ candidate splits}`], ['A numeric attribute with 8 distinct values:', R`8 - 1 = 7 \text{ thresholds}`], ['For each candidate compute the weighted Gini; keep the smallest:', R`\text{best} = \arg\min G_{\text{split}}`]],
      answer: 'Play Tennis has 8 candidate binary splits; the best is Outlook = Overcast? (weighted Gini 0.357).',
      tg: { say: 'CART "Outlook?" nu moonu answers-oda kekkaadhu. "Outlook = Overcast?" maadhiri yes/no questions kekkum. Ovvoru attribute-ukkum ellaa questions-um try panni, weighted Gini kammi-aa irukuradha vechukkum.',
        steps: ['Outlook-ku k = 3 values:', 'Temp-ku 3 values (3 splits); Humidity, Wind-ku 2 values (ovvonnukkum 1 split):', '8 distinct values irukura numeric attribute:', 'Ovvoru candidate-ukkum weighted Gini kandupidichu, kammi-aanadha vechukko:'],
        answer: 'Play Tennis-la 8 candidate binary splits; best = Outlook = Overcast? (weighted Gini 0.357).' } },
    check: { q: 'How many binary groupings does CART try for an attribute with 4 values?', opts: ['4', '7', '15'], ans: 1,
      why: '2^(k−1) − 1 = 2³ − 1 = 7.', hint: 'Use 2^(k−1) − 1 with k = 4.',
      tg: { q: '4 values irukura attribute-ku CART evlo binary groupings try pannum?', why: '2^(k−1) − 1 = 2³ − 1 = 7.', hint: 'k = 4 vechu 2^(k−1) − 1.' } } },

  { k: 'Worked example', t: 'All 8 candidate splits of Play Tennis', b: `
    <p>${L2s('Root: [9 Yes, 5 No], G = 0.4592. Every row is one yes/no question; the counts are [Yes, No].', 'Root: [9 Yes, 5 No], G = 0.4592. Ovvoru row-um oru yes/no question; counts [Yes, No].')}</p>
    <table class="t"><tr><th>${L2s('Question', 'Question')}</th><th>yes</th><th>no</th><th>G(yes)</th><th>G(no)</th><th>${L2s('weighted G', 'weighted G')}</th><th>${L2s('gain', 'gain')}</th></tr>
      ${SPLITS.slice().sort((a, b) => a.w - b.w).map(s => `<tr${s === BEST ? ' style="font-weight:700;background:#ecfdf3"' : ''}><td>${s.label}</td><td>[${s.Y}]</td><td>[${s.N}]</td><td>${f4(s.gy)}</td><td>${f4(s.gn)}</td><td>${f4(s.w)}</td><td>${f4(s.gain)}${s === BEST ? ' ✓' : ''}</td></tr>`).join('')}</table>
    <div class="tree"><div class="tnode">Outlook = Overcast?</div><div class="tkids"><div class="tbranch"><span class="elab">yes</span><div class="tnode leaf yes">Yes [4, 0]</div></div><div class="tbranch"><span class="elab">no</span><div class="tnode leaf" style="border-style:dashed">Humidity = High? [5, 5]</div></div></div></div>
    <p class="stepinfo">${L2s('In the no branch [5, 5] CART repeats the search; the best question there is Humidity = High? (weighted Gini 0.32). ID3 (Topic 12) made 3 branches for Outlook; CART makes 2 and may ask about Outlook again lower down.', 'No branch [5, 5]-la CART thirumba search pannum; anga best question Humidity = High? (weighted Gini 0.32). ID3 (Topic 12) Outlook-ku 3 branches pottuchu; CART 2 dhaan podum, keezha thirumba Outlook pathi kekkalaam.')}</p>`,
    help: { say: 'List every yes/no question, compute the Gini of the two children, weight them, and pick the smallest weighted Gini. Overcast vs not wins because its yes-child is pure.',
      formula: [[R`G_{\text{split}} = \tfrac{|S_{yes}|}{14}G(S_{yes}) + \tfrac{|S_{no}|}{14}G(S_{no})`, L2s('the same formula for every candidate', 'ella candidate-ukkum ore formula')]],
      steps: [['Outlook = Overcast?  yes [4, 0], no [5, 5]:', R`\tfrac{4}{14}(0) + \tfrac{10}{14}(0.5) = 0.3571`], ['Humidity = High?  yes [3, 4], no [6, 1]:', R`\tfrac{7}{14}(0.4898) + \tfrac{7}{14}(0.2449) = 0.3673`], ['Outlook = Sunny?  yes [2, 3], no [7, 2]:', R`\tfrac{5}{14}(0.48) + \tfrac{9}{14}(0.3457) = 0.3937`], ['Wind = Weak?  yes [6, 2], no [3, 3]:', R`\tfrac{8}{14}(0.375) + \tfrac{6}{14}(0.5) = 0.4286`], ['The other four (Temp groupings, Outlook = Rain?) are all above 0.44. Smallest:', R`0.3571 \Rightarrow \text{Outlook = Overcast?},\ \Delta G = 0.1020`]],
      answer: 'Root question: Outlook = Overcast? (weighted Gini 0.3571, gain 0.1020). Humidity = High? is second (0.3673).',
      tg: { say: 'Ella yes/no question-ayum list panni, rendu children Gini kandupidichu, weight panni, weighted Gini kammi-aanadha edunga. Overcast vs matha jeyikkudhu, yenna adhoda yes-child pure.',
        steps: ['Outlook = Overcast?  yes [4, 0], no [5, 5]:', 'Humidity = High?  yes [3, 4], no [6, 1]:', 'Outlook = Sunny?  yes [2, 3], no [7, 2]:', 'Wind = Weak?  yes [6, 2], no [3, 3]:', 'Matha naalu (Temp groupings, Outlook = Rain?) ellam 0.44-ku mela. Kammi:'],
        answer: 'Root question: Outlook = Overcast? (weighted Gini 0.3571, gain 0.1020). Rendaavadhu Humidity = High? (0.3673).' } },
    check: { q: 'Which question does CART put at the root of the Play Tennis tree?', opts: [['Humidity = High?', 'Humidity = High?'], ['Outlook = Overcast?', 'Outlook = Overcast?'], ['Wind = Weak?', 'Wind = Weak?']], ans: 1,
      why: 'Its weighted Gini 0.3571 is the smallest of the 8 candidates (gain 0.1020).', hint: 'Look for the smallest weighted Gini in the table.',
      tg: { q: 'Play Tennis tree root-la CART endha question-a vekkum?', why: 'Adhoda weighted Gini 0.3571, 8 candidates-la kammi (gain 0.1020).', hint: 'Table-la weighted Gini kammi-aanadha thedunga.' } } },

  { k: 'Numeric attributes', t: 'Numeric attribute: try every threshold', b: `
    <p>${L2s('A bank has 8 past applicants with monthly income (thousand ₹) and the loan decision. CART <b>sorts</b> the values and tries a threshold half-way between each pair of neighbours: "income ≤ t?".', 'Oru bank-la 8 pazhaya applicants: monthly income (aayiram ₹), loan decision. CART values-a <b>sort</b> panni, pakkathu pakkathu values naduvula threshold vechu try pannum: "income ≤ t?".')}</p>
    <table class="t"><tr><th>Income</th>${INC.map(x => `<td>${x}</td>`).join('')}</tr><tr><th>Loan</th>${INCL.map(x => `<td><b style="color:${x === 'Yes' ? 'var(--acc)' : 'var(--red)'}">${x}</b></td>`).join('')}</tr></table>
    <table class="t"><tr><th>t</th><th>≤ t [Y, N]</th><th>&gt; t [Y, N]</th><th>G(≤)</th><th>G(&gt;)</th><th>${L2s('weighted G', 'weighted G')}</th></tr>
      ${THR.map(r => `<tr${r.t === 35 ? ' style="font-weight:700;background:#ecfdf3"' : ''}><td>${r.t}</td><td>[${r.L}]</td><td>[${r.R}]</td><td>${f4(r.gl)}</td><td>${f4(r.gr)}</td><td>${f4(r.w)}${r.t === 35 ? ' ✓' : ''}</td></tr>`).join('')}</table>
    <div class="fbox">${tex(R`G(\text{root}) = 1 - \left(\tfrac38\right)^2 - \left(\tfrac58\right)^2 = 0.4688,\qquad \Delta G(t = 35) = 0.4688 - 0.1875 = 0.28125`)}</div>`,
    help: { say: 'Sort the numbers, put a threshold between every two neighbours, and compute the weighted Gini of "≤ t" and "> t". The smallest wins. Here every applicant earning 30 or less was refused, so t = 35 makes a pure left child.',
      words: [['Midpoint', L2s('half-way between two numbers: (a + b) ÷ 2', 'rendu numbers naduvula: (a + b) ÷ 2')], ['Sorted', L2s('arranged from smallest to largest', 'chinnadhu-la irundhu periyadhu varaikkum arrange pannadhu')]],
      formula: [[R`t_i = \frac{x_{(i)} + x_{(i+1)}}{2}`, L2s('candidate thresholds from the sorted values', 'sorted values-la irundhu candidate thresholds')]],
      steps: [['Root [3 Yes, 5 No]:', R`G = 1 - \tfrac{9 + 25}{64} = \tfrac{30}{64} = 0.4688`], ['t = 35: ≤ 35 gives [0, 4] (pure), > 35 gives [3, 1]:', R`G([0,4]) = 0,\quad G([3,1]) = 1 - \tfrac{9+1}{16} = 0.375`], ['Weighted:', R`\tfrac48(0) + \tfrac48(0.375) = 0.1875`], ['The runner-up, t = 55: [1, 5] and [2, 0]:', R`\tfrac68(0.2778) + \tfrac28(0) = 0.2083`], ['Best threshold and gain:', R`t = 35,\quad \Delta G = 0.4688 - 0.1875 = 0.28125`]],
      answer: 'Question: income ≤ 35? (weighted Gini 0.1875, gain 0.281).',
      tg: { say: 'Numbers-a sort panni, ovvoru pakkathu jodi naduvula threshold vechu, "≤ t", "> t" weighted Gini kandupidinga. Kammi-aanadhu jeyikkum. Inga 30 illa adhukku kammi sambaadhichavanga ellarum refuse aanaanga, so t = 35 pure left child kudukkum.',
        steps: ['Root [3 Yes, 5 No]:', 't = 35: ≤ 35 → [0, 4] (pure), > 35 → [3, 1]:', 'Weighted:', 'Rendaavadhu, t = 55: [1, 5], [2, 0]:', 'Best threshold, gain:'],
        answer: 'Question: income ≤ 35? (weighted Gini 0.1875, gain 0.281).' } },
    check: { q: 'A numeric attribute has 8 different values. How many thresholds does CART try?', opts: ['7', '8', '255'], ans: 0,
      why: 'One threshold between each pair of neighbouring sorted values: n − 1 = 7.', hint: 'Count the gaps between 8 sorted numbers.',
      tg: { q: 'Oru numeric attribute-ku 8 vera vera values. CART evlo thresholds try pannum?', why: 'Sorted values-la ovvoru pakkathu jodi naduvula onnu: n − 1 = 7.', hint: '8 sorted numbers naduvula evlo gaps?' } } },

  { k: 'Compare', t: 'Gini vs entropy vs misclassification error', b: `
    <p>${L2s('Three impurity measures for two classes (p = share of Yes). To compare them on one scale, entropy is multiplied by ½ (then all three peak at 0.5).', 'Rendu classes-ku moonu impurity measures (p = Yes share). Ore scale-la compare panna entropy-a ½-aal multiply pannrom (appo moonum 0.5-la peak).')}</p>
    <table class="t"><tr><th>p</th><th>${L2s('error', 'error')} min(p, 1−p)</th><th>Gini 2p(1−p)</th><th>½ entropy</th></tr>
      ${[0.1, 0.25, 0.5, 0.75, 0.9].map(p => `<tr><td>${p}</td><td>${f4(Math.min(p, 1 - p))}</td><td>${f4(2 * p * (1 - p))}</td><td>${f4(ent([p, 1 - p]) / 2)}</td></tr>`).join('')}</table>
    <div class="fbox">${tex(R`\min(p, 1-p) \;\le\; 2p(1-p) \;\le\; \tfrac12 H(p) \qquad (0 \le p \le 1)`)}</div>
    <p><b>${L2s('Why not grow trees with the error rate?', 'Yen error rate vechu tree valarkka koodaadhu?')}</b> ${L2s('Parent [400, 400]. Split A gives [300, 100] + [100, 300]; split B gives [200, 400] + [200, 0]. Both have error 0.25, so error cannot choose. Gini prefers B (0.333 &lt; 0.375) because B makes a <b>pure</b> node that needs no more work.', 'Parent [400, 400]. Split A → [300, 100] + [100, 300]; split B → [200, 400] + [200, 0]. Rendukkum error 0.25, so error-aal choose panna mudiyaadhu. Gini B-a prefer pannum (0.333 &lt; 0.375), yenna B oru <b>pure</b> node kudukkudhu, adhukku innum velai venaam.')}</p>
    <div class="remember">${L2s('<b>In practice</b> Gini and entropy choose the same split most of the time. Gini is a little faster (no log). Error is used for <b>pruning</b>, not for growing.', '<b>Practice-la</b> Gini-um entropy-um perumbaalum ore split-a choose pannum. Gini konjam fast (log illa). Error <b>pruning</b>-ku use pannuvaanga, valarkka illa.')}</div>`,
    help: { say: 'All three measures are 0 for a pure node and largest at p = ½. Gini and entropy are curved (strictly concave), so they reward splits that make purer children; the error rate is made of straight lines and often cannot tell two splits apart.',
      words: [['Misclassification error', L2s('share of examples that are not in the majority class: 1 − max pᵢ', 'majority class-la illaadha examples share: 1 − max pᵢ')], ['Strictly concave', L2s('curved like a hill everywhere, with no straight pieces', 'ella idathulayum malai maadhiri curve, straight pieces illa')]],
      formula: [[R`E = 1 - \max_i p_i,\quad G = 1 - \sum p_i^2,\quad H = -\sum p_i\log_2 p_i`, L2s('the three impurity measures', 'moonu impurity measures')]],
      steps: [['At p = 0.25:', R`E = 0.25,\quad G = 0.375,\quad \tfrac12 H = 0.4056`], ['Split A [300,100] + [100,300]: error and Gini', R`E = 0.25,\quad G_{\text{split}} = \tfrac12(0.375) + \tfrac12(0.375) = 0.375`], ['Split B [200,400] + [200,0]: error and Gini', R`E = \tfrac{600}{800}\cdot\tfrac13 + 0 = 0.25,\quad G_{\text{split}} = \tfrac{600}{800}\cdot\tfrac49 + 0 = 0.3333`], ['Gini chooses B; error sees a tie.', R`0.3333 < 0.375`]],
      answer: 'Error ≤ Gini ≤ ½ entropy; Gini and entropy can separate splits that error rates the same.',
      tg: { say: 'Moonu measures-um pure node-ku 0, p = ½-la maximum. Gini, entropy curve (strictly concave), so purer children kudukkura splits-ku reward kudukkum; error straight lines-aala aanadhu, rendu splits-a pirichu paakka mudiyaadhu.',
        steps: ['p = 0.25-la:', 'Split A [300,100] + [100,300]: error, Gini', 'Split B [200,400] + [200,0]: error, Gini', 'Gini B-a choose pannum; error-ku tie.'],
        answer: 'Error ≤ Gini ≤ ½ entropy; error same nu sollura splits-a Gini, entropy pirichu kaattum.' } },
    check: { q: 'Two splits have the same misclassification error. Which measure can still prefer the split that makes a pure child?', opts: [['Only the error rate', 'Error rate mattum'], ['Gini (and entropy)', 'Gini (and entropy)'], ['None of them', 'Edhuvum illa']], ans: 1,
      why: 'Gini and entropy are strictly concave, so a pure child lowers them more; the error rate is piecewise linear and sees a tie.', hint: 'Look at the 400/400 example.',
      tg: { q: 'Rendu splits-ku same misclassification error. Pure child kudukkura split-a endha measure innum prefer pannum?', why: 'Gini, entropy strictly concave, so pure child avangala adhigam korakkum; error piecewise linear, tie-nu paakkum.', hint: '400/400 example-a paarunga.' } } },

  { k: 'Regression trees', t: 'Regression trees: split by variance, predict the mean', b: `
    <p>${L2s('When the target is a <b>number</b> (marks, price, run total), CART grows a <b>regression tree</b>. Impurity = the <b>variance</b> (mean squared error around the mean) of the node; a leaf predicts the <b>mean</b> of its examples.', 'Target oru <b>number</b>-aa irundha (marks, price, runs), CART <b>regression tree</b> valarkkum. Impurity = node-oda <b>variance</b> (mean-a sutthi mean squared error); leaf adhoda examples-oda <b>mean</b>-a predict pannum.')}</p>
    <div class="fbox">${tex(R`\text{MSE}(S) = \frac{1}{|S|}\sum_{j \in S} (y_j - \bar y_S)^2,\qquad \Delta = \text{MSE}(S) - \Big(\tfrac{|S_L|}{|S|}\text{MSE}(S_L) + \tfrac{|S_R|}{|S|}\text{MSE}(S_R)\Big)`)}</div>
    <table class="t"><tr><th>${L2s('Hours studied x', 'Padicha hours x')}</th>${RX.map(x => `<td>${x}</td>`).join('')}</tr><tr><th>${L2s('Marks y', 'Marks y')}</th>${RY.map(y => `<td>${y}</td>`).join('')}</tr></table>
    <table class="t"><tr><th>t</th><th>${L2s('left mean', 'left mean')}</th><th>${L2s('right mean', 'right mean')}</th><th>MSE(L)</th><th>MSE(R)</th><th>${L2s('weighted MSE', 'weighted MSE')}</th><th>${L2s('reduction', 'reduction')}</th></tr>
      ${RSPL.map(r => `<tr${r.t === 3.5 ? ' style="font-weight:700;background:#ecfdf3"' : ''}><td>${r.t}</td><td>${n2(r.ml)}</td><td>${n2(r.mr)}</td><td>${n2(r.el)}</td><td>${n2(r.er)}</td><td>${n2(r.w)}</td><td>${n2(MSE0 - r.w)}${r.t === 3.5 ? ' ✓' : ''}</td></tr>`).join('')}</table>
    <div class="tree"><div class="tnode">hours ≤ 3.5?</div><div class="tkids"><div class="tbranch"><span class="elab">yes</span><div class="tnode leaf yes">${L2s('predict 45', '45 predict')}</div></div><div class="tbranch"><span class="elab">no</span><div class="tnode leaf yes">${L2s('predict 75', '75 predict')}</div></div></div></div>`,
    derive: { title: 'Why does a leaf predict the mean?', steps: [
      ['A leaf predicts one constant c for all its examples. Its squared error is', R`E(c) = \sum_{j} (y_j - c)^2`],
      ['Differentiate with respect to c and set to zero:', R`E'(c) = -2\sum_j (y_j - c) = 0 \;\Rightarrow\; \sum_j y_j = n\,c`],
      ['So the best constant is the mean, and E″(c) = 2n &gt; 0 confirms a minimum:', R`c = \bar y = \frac1n \sum_j y_j`],
      ['With c = ȳ, the average squared error of the leaf is exactly its variance, which is why variance is the impurity:', R`\tfrac1n E(\bar y) = \tfrac1n \sum_j (y_j - \bar y)^2 = \text{MSE}(S)`],
    ], tg: { title: 'Leaf yen mean-a predict pannudhu?', steps: [
      'Leaf adhoda ella examples-ukkum ore constant c predict pannum. Adhoda squared error:',
      'c-a vechu differentiate panni zero-ku equal pannunga:',
      'So best constant = mean; E″(c) = 2n &gt; 0, so minimum:',
      'c = ȳ vechaa, leaf-oda average squared error = adhoda variance; adhanaala dhaan variance impurity.'] } },
    help: { say: 'For numbers we cannot count classes, so CART measures how spread out the targets are (variance). The best split leaves two children whose values are close to their own means. Each leaf then predicts its mean.',
      words: [['Variance / MSE', L2s('average of (value − mean)²: how spread out the numbers are', '(value − mean)²-oda average: numbers evlo parandhu irukku')], ['Variance reduction', L2s('MSE of the parent − weighted MSE of the children', 'parent MSE − children weighted MSE')], ['Leaf value', L2s('the mean of the target values in the leaf', 'leaf-la irukura target values-oda mean')]],
      formula: [[R`\Delta = \text{MSE}(S) - \sum_{v}\tfrac{|S_v|}{|S|}\text{MSE}(S_v)`, L2s('variance reduction (the regression version of Gini gain)', 'variance reduction (Gini gain-oda regression version)')]],
      symbols: [[T(R`\bar y_S`), L2s('mean of the targets in S', 'S-la targets mean'), '60'], [T(R`\text{MSE}(S)`), L2s('variance of the targets in S', 'S-la targets variance'), '241.67']],
      steps: [['Parent mean and MSE:', R`\bar y = 60,\quad \text{MSE} = \tfrac{400 + 225 + 100 + 100 + 225 + 400}{6} = \tfrac{1450}{6} = 241.67`], ['Split x ≤ 3.5: left 40, 45, 50; right 70, 75, 80.', R`\bar y_L = 45,\quad \bar y_R = 75`], ['MSE of each child:', R`\tfrac{25 + 0 + 25}{3} = 16.67 \text{ (both)}`], ['Weighted MSE and reduction:', R`\tfrac36(16.67) + \tfrac36(16.67) = 16.67,\quad \Delta = 241.67 - 16.67 = 225`], ['Prediction for a student who studied 2.5 hours:', R`2.5 \le 3.5 \Rightarrow \hat y = 45`]],
      answer: 'Best split hours ≤ 3.5 (reduction 225); leaves predict 45 and 75.',
      tg: { say: 'Numbers-ku classes count panna mudiyaadhu, so CART targets evlo parandhu irukku (variance) nu measure pannum. Best split-la rendu children-oda values avanga mean-ku kitta irukkum. Appuram ovvoru leaf-um adhoda mean-a predict pannum.',
        steps: ['Parent mean, MSE:', 'Split x ≤ 3.5: left 40, 45, 50; right 70, 75, 80.', 'Ovvoru child MSE:', 'Weighted MSE, reduction:', '2.5 hours padicha student-ku prediction:'],
        answer: 'Best split hours ≤ 3.5 (reduction 225); leaves 45, 75 predict pannum.' } },
    check: { q: 'A leaf of a regression tree holds the targets 40, 45 and 50. What does it predict?', opts: ['40', '45', '50'], ans: 1,
      why: 'A leaf predicts the mean: (40 + 45 + 50) ÷ 3 = 45. The mean minimises the squared error.', hint: 'The leaf value is the mean of its targets.',
      tg: { q: 'Regression tree leaf-la targets 40, 45, 50. Adhu enna predict pannum?', why: 'Leaf mean-a predict pannum: (40 + 45 + 50) ÷ 3 = 45. Mean dhaan squared error-a minimum aakkum.', hint: 'Leaf value = adhoda targets mean.' } } },

  { k: 'The whole algorithm', t: 'CART from start to finish (and in scikit-learn)', b: `
    <ol class="pts">
      <li>${L2s('<b>Grow:</b> at a node, try every binary split of every attribute (groupings for categorical, thresholds for numeric). Keep the split with the smallest weighted Gini (classification) or weighted MSE (regression).', '<b>Valar:</b> oru node-la ovvoru attribute-oda ella binary split-um try pannu (categorical-ku groupings, numeric-ku thresholds). Weighted Gini (classification) illa weighted MSE (regression) kammi-aana split-a vechukko.')}</li>
      <li>${L2s('<b>Recurse:</b> repeat in the yes child and the no child.', '<b>Recurse:</b> yes child-layum no child-layum repeat pannu.')}</li>
      <li>${L2s('<b>Stop</b> when a node is pure, too small (min_samples_split / min_samples_leaf) or deep enough (max_depth).', 'Node pure-aa irundha, romba chinnadha irundha (min_samples_split / min_samples_leaf), illa podhumaana depth vandha (max_depth) <b>nirutthu</b>.')}</li>
      <li>${L2s('<b>Prune:</b> grow a large tree, then cut it back with <b>cost-complexity pruning</b> (Topic 15): minimise', '<b>Prune:</b> periya tree valarthu, appuram <b>cost-complexity pruning</b> (Topic 15) vechu vettunga: minimise pannunga')} ${T(R`R_\alpha(T) = R(T) + \alpha\,|T|`)} ${L2s('(error + α × number of leaves); choose α by cross-validation.', '(error + α × leaves ennikkai); α-a cross-validation vechu choose pannunga.')}</li>
    </ol>
    <table class="t"><tr><th></th><th>ID3</th><th>C4.5</th><th>CART</th></tr>
      <tr><td>${L2s('Split measure', 'Split measure')}</td><td>${L2s('information gain', 'information gain')}</td><td>${L2s('gain ratio', 'gain ratio')}</td><td>${L2s('Gini (class) / MSE (number)', 'Gini (class) / MSE (number)')}</td></tr>
      <tr><td>${L2s('Branches', 'Branches')}</td><td>${L2s('one per value', 'value-ku onnu')}</td><td>${L2s('one per value (2 for numeric)', 'value-ku onnu (numeric-ku 2)')}</td><td>${L2s('always 2', 'eppovum 2')}</td></tr>
      <tr><td>${L2s('Numeric attributes', 'Numeric attributes')}</td><td>${L2s('no', 'illa')}</td><td>${L2s('yes (threshold)', 'aamaa (threshold)')}</td><td>${L2s('yes (threshold)', 'aamaa (threshold)')}</td></tr>
      <tr><td>${L2s('Regression', 'Regression')}</td><td>${L2s('no', 'illa')}</td><td>${L2s('no', 'illa')}</td><td>${L2s('yes', 'aamaa')}</td></tr>
      <tr><td>${L2s('Pruning', 'Pruning')}</td><td>—</td><td>${L2s('error-based', 'error-based')}</td><td>${L2s('cost-complexity', 'cost-complexity')}</td></tr></table>
    <div class="remember">${L2s('<b>scikit-learn</b> implements an optimised CART: <code>DecisionTreeClassifier(criterion="gini")</code> is the default (also "entropy", "log_loss"); <code>DecisionTreeRegressor(criterion="squared_error")</code>; trees are always binary; features must be numbers, so categorical columns are one-hot encoded (each dummy column gives a "value = v?" question); pruning via <code>ccp_alpha</code>.', '<b>scikit-learn</b> optimise panna CART: <code>DecisionTreeClassifier(criterion="gini")</code> default (kooda "entropy", "log_loss"); <code>DecisionTreeRegressor(criterion="squared_error")</code>; trees eppovum binary; features numbers-aa irukkanum, so categorical columns one-hot encode pannuvom (ovvoru dummy column-um "value = v?" question); pruning-ku <code>ccp_alpha</code>.')}</div>`,
    help: { say: 'CART grows a binary tree greedily, stops on simple rules, and then prunes with a penalty on the number of leaves. scikit-learn\'s trees are CART trees with Gini as the default.',
      words: [['Greedy', L2s('choose the best split now, without looking ahead', 'ippo best split-a choose pannu, munnaadi yosikkaama')], ['Cost-complexity pruning', L2s('remove subtrees when the error saved is worth less than α per leaf', 'α per leaf-a vida kammi error save pannura subtrees-a remove')], ['One-hot encoding', L2s('turn a column with k values into k 0/1 columns', 'k values column-a k 0/1 columns-aa maathuradhu')]],
      formula: [[R`R_\alpha(T) = R(T) + \alpha\,|\tilde T|`, L2s('error of the tree + α × number of leaves', 'tree error + α × leaves ennikkai')]],
      steps: [['Root: try 8 splits, best Outlook = Overcast? (0.3571).', R`[9,5] \to [4,0] \mid [5,5]`], ['Yes child [4, 0] is pure: leaf Yes.', R`G = 0`], ['No child [5, 5]: best Humidity = High? (0.32).', R`[5,5] \to [1,4] \mid [4,1]`], ['Continue until pure or a stopping rule; then prune with α.', R`\min_T\ R(T) + \alpha|\tilde T|`]],
      answer: 'Grow (best binary split) → recurse → stop → cost-complexity prune.',
      tg: { say: 'CART binary tree-a greedy-aa valarkkum, simple rules-la nirutthum, appuram leaves ennikkai mela penalty vechu prune pannum. scikit-learn trees CART trees dhaan, default Gini.',
        steps: ['Root: 8 splits try, best Outlook = Overcast? (0.3571).', 'Yes child [4, 0] pure: leaf Yes.', 'No child [5, 5]: best Humidity = High? (0.32).', 'Pure aagura varaikkum illa stopping rule varaikkum; appuram α vechu prune.'],
        answer: 'Valar (best binary split) → recurse → nirutthu → cost-complexity prune.' } },
    check: { q: 'What is the default criterion of scikit-learn\'s DecisionTreeClassifier?', opts: ["'entropy'", "'gini'", "'squared_error'"], ans: 1,
      why: 'criterion="gini" is the default; "entropy" and "log_loss" are the alternatives. "squared_error" is for the regressor.', hint: 'This whole topic is about it.',
      tg: { q: 'scikit-learn DecisionTreeClassifier-oda default criterion enna?', why: 'criterion="gini" default; "entropy", "log_loss" alternatives. "squared_error" regressor-ku.', hint: 'Indha topic muzhukka adhu pathi dhaan.' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>${L2s('You write', 'Neenga ezhudhuradhu')}</th><th>${L2s('What happens', 'Enna aagum')}</th><th>Fix</th></tr>
    <tr><td><code>g = g - p</code></td><td>${L2s('Subtracting p instead of p²: always 0.', 'p²-ku badhila p subtract: eppovum 0.')}</td><td><code>g = g - p ** 2</code></td></tr>
    <tr><td><code>g = 0</code> ${L2s('then add p²', 'appuram p² add')}</td><td>${L2s('That is Σp² = chance of SAME class (0.541), not Gini.', 'Adhu Σp² = SAME class chance (0.541), Gini illa.')}</td><td>${L2s('start at 1 and subtract', '1-la start panni subtract')}</td></tr>
    <tr><td>${L2s('Plain average of the child Ginis', 'Children Gini-oda plain average')}</td><td>${L2s('A child of 1 example counts as much as a child of 100.', '1 example child-um 100 example child-um same-aa count aagum.')}</td><td>${L2s('weight by size:', 'size-aal weight:')} <code>sum(grp) / n</code></td></tr>
    <tr><td>${L2s('Choosing the LARGEST weighted Gini', 'Weighted Gini PERIYADHA choose panradhu')}</td><td>${L2s('The worst question at the root.', 'Root-la mosamaana question.')}</td><td>${L2s('smallest weighted Gini = largest gain', 'weighted Gini kammi = gain adhigam')}</td></tr>
    <tr><td>${L2s('Thresholds without sorting', 'Sort pannaama thresholds')}</td><td>${L2s('"≤ t" groups are wrong.', '"≤ t" groups thappu.')}</td><td>${L2s('sort first, then midpoints', 'modhalla sort, appuram midpoints')}</td></tr>
    <tr><td>${L2s('Counting groupings as 2^k', 'Groupings-a 2^k nu ennuradhu')}</td><td>${L2s('Counts each question twice and includes "all vs nothing".', 'Ovvoru question-um rendu thadava, "ellam vs onnum illa"-vum serthu.')}</td><td>${T(R`2^{k-1} - 1`)}</td></tr>
    <tr><td>${L2s('Regression leaf = median or the last value', 'Regression leaf = median illa kadaisi value')}</td><td>${L2s('Not the squared-error minimiser.', 'Squared error-a minimum aakkaadhu.')}</td><td>${L2s('leaf = mean', 'leaf = mean')}</td></tr></table>`,
    help: { say: 'Gini starts at 1 and subtracts squares. Weight children by size. Choose the smallest weighted Gini. Sort before making thresholds. A regression leaf predicts the mean.',
      steps: [['Forgetting to subtract from 1, for [9, 5]:', R`\sum p_i^2 = 0.5408 \ (\text{wrong: this is "same"})`], ['Correct:', R`G = 1 - 0.5408 = 0.4592`], ['Plain average for Overcast vs rest (wrong):', R`\tfrac12(0 + 0.5) = 0.25`], ['Weighted (right):', R`\tfrac{4}{14}(0) + \tfrac{10}{14}(0.5) = 0.3571`]],
      answer: 'Start at 1, subtract p², weight by size, pick the smallest weighted Gini.',
      tg: { say: 'Gini 1-la start aagi squares-a subtract pannum. Children-a size-aal weight pannunga. Weighted Gini kammi-aanadha choose pannunga. Thresholds-ku munnaadi sort pannunga. Regression leaf mean-a predict pannum.',
        steps: ['[9, 5]-ku 1-la irundhu subtract panna marandhaa:', 'Correct:', 'Overcast vs matha-ku plain average (thappu):', 'Weighted (sari):'],
        answer: '1-la start, p² subtract, size-aal weight, weighted Gini kammi-aanadha edu.' } } },

  { k: 'Maths ↔ code', t: 'Every part of the formula is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the formula with the line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, formula-voda ovvoru piece-ayum adha kandupidikura line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to write any ML formula in code:</b> a fraction becomes a division, Σ becomes a <code>for</code> loop that adds to (or subtracts from) a variable, "1 − …" means start the variable at 1, and "choose the smallest" becomes a comparison that keeps the best so far.', '<b>Endha ML formula-vaiyum code-aa ezhudha:</b> fraction → division, Σ → oru variable-la add (illa subtract) panra <code>for</code> loop, "1 − …" → variable-a 1-la start, "kammi-aanadha choose" → ippo varaikkum best-a vechukura comparison.')}</div>`,
    help: { say: 'Each symbol of the Gini formula maps to one line: the fraction to a division, Σ to a loop, "1 −" to starting at 1, and −p² to the subtraction inside the loop.',
      steps: [['Fraction of a class:', R`p_i = c_i / |S| \;\to\; \texttt{p = c / total}`], ['Start at 1:', R`1 - \ldots \;\to\; \texttt{g = 1}`], ['One term per class:', R`-p_i^2 \;\to\; \texttt{g = g - p ** 2}`], ['Weighted sum over children:', R`\sum \tfrac{|S_v|}{|S|}G(S_v) \;\to\; \texttt{w = w + sum(grp) / n * gini(grp)}`]],
      answer: 'gini() is 1 − Σp²; weighted_gini() is Σ weight × gini.',
      tg: { say: 'Gini formula-voda ovvoru symbol-um oru line: fraction → division, Σ → loop, "1 −" → 1-la start, −p² → loop-kulla subtraction.',
        steps: ['Oru class fraction:', '1-la start:', 'Class-ku oru term:', 'Children mela weighted sum:'],
        answer: 'gini() = 1 − Σp²; weighted_gini() = Σ weight × gini.' } },
    check: { q: 'In gini(), which line makes the "1 −" of the formula?', opts: ['<code>g = 1</code>', '<code>p = c / total</code>', '<code>return g</code>'], ans: 0,
      why: 'Starting g at 1 and subtracting p² for every class gives 1 − Σ p².', hint: 'Where does g start?',
      tg: { q: 'gini()-la endha line formula-voda "1 −"-a pannudhu?', why: 'g-a 1-la start panni ovvoru class-ukkum p² subtract panna 1 − Σ p² varum.', hint: 'g enga start aagudhu?' } } },

  { k: 'In Python', t: 'Trace gini and weighted_gini, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('<b>Left:</b> the code, the lit line runs now. <b>Middle:</b> what that line means in maths. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>. We compute the weighted Gini of the split Outlook = Overcast? : groups [4, 0] and [5, 5].', '<b>Code:</b> light aana line ippo run aagudhu. <b>Maths:</b> andha line maths-la enna. <b>Values:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga. Outlook = Overcast? split-oda weighted Gini kandupidikrom: groups [4, 0], [5, 5].')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'weighted_gini loops over the two groups. For each group it calls gini, which starts at 1 and subtracts p² for each class. Each Gini is weighted by the group size ÷ 14 and added to w.',
      formula: [[R`G_{\text{split}} = \sum_{\text{grp}} \frac{|\text{grp}|}{n}\Big(1 - \sum_i p_i^2\Big)`, L2s('what the code computes', 'code kandupidikkuradhu')]],
      symbols: [['<code>groups</code>', L2s('class counts of each child', 'ovvoru child-oda class counts'), '[[4, 0], [5, 5]]'], ['<code>n</code>', L2s('number of examples in the parent', 'parent-la examples ennikkai'), '14'], ['<code>grp</code>', L2s('the child handled now', 'ippo handle panra child'), '[4, 0], then [5, 5]'], ['<code>g</code>', L2s('Gini inside gini(), starts at 1', 'gini()-kulla Gini, 1-la start'), '1 → 0 → 0;  1 → 0.75 → 0.5'], ['<code>w</code>', L2s('weighted Gini so far', 'ippo varaikkum weighted Gini'), '0 → 0 → 0.3571']],
      steps: [['n = 4 + 0 + 5 + 5', R`n = 14`], ['grp = [4, 0]: gini gives 1 − 1² − 0² = 0', R`w = 0 + \tfrac{4}{14}(0) = 0`], ['grp = [5, 5]: gini gives 1 − 0.25 − 0.25 = 0.5', R`w = 0 + \tfrac{10}{14}(0.5) = 0.3571`], ['return w', R`G_{\text{split}} = 0.3571`]],
      answer: 'weighted_gini([[4, 0], [5, 5]]) = 0.3571, the same as the hand working.',
      tg: { say: 'weighted_gini rendu groups mela loop pannum. Ovvoru group-ukkum gini call pannum; adhu 1-la start aagi ovvoru class-ukkum p² subtract pannum. Ovvoru Gini-um group size ÷ 14-aal weight aagi w-la add aagum.',
        steps: ['n = 4 + 0 + 5 + 5', 'grp = [4, 0]: gini 1 − 1² − 0² = 0 kudukkum', 'grp = [5, 5]: gini 1 − 0.25 − 0.25 = 0.5 kudukkum', 'return w'],
        answer: 'weighted_gini([[4, 0], [5, 5]]) = 0.3571 — hand working-la vandha adhe.' } } },
];
/* ---------- Maths lab ---------- */
const MATHLAB = [
  { t: 'Gini, entropy and error curves', tag: 'Steps 1–2',
    intro: { word: 'Gini impurity of two classes, and its two rivals', plain: 'How mixed a node of Yes and No is. All Yes or all No = 0. Half and half = most mixed (0.5).',
      maths: `${T(R`G(p) = 2p(1-p)`)}, slope ${T(R`G'(p) = 2 - 4p`)}: positive left of ½, zero at ½ (the top), negative right of ½. For comparison: misclassification error ${T(R`\min(p, 1-p)`)} and half the entropy ${T(R`\tfrac12 H(p)`)}.`,
      ml: 'Every CART node has a share p of Yes. Good questions push p in the children towards 0 or 1, where the Gini is small.',
      eg: '9 Yes and 5 No: p = 9/14 = 0.643, G = 2(0.643)(0.357) = 0.459.',
      tg: { plain: 'Yes, No node evlo mix nu solradhu. Ellame Yes illa ellame No = 0. Half-half = full mix (0.5).',
        maths: `${T(R`G(p) = 2p(1-p)`)}, slope ${T(R`G'(p) = 2 - 4p`)}: ½-ku left positive, ½-la zero (top), right negative. Compare panna: misclassification error ${T(R`\min(p, 1-p)`)}, entropy-la paadhi ${T(R`\tfrac12 H(p)`)}.`,
        ml: 'Ovvoru CART node-layum Yes share p irukku. Nalla questions children-la p-ya 0 illa 1 pakkam thallum, anga Gini kammi.',
        eg: '9 Yes, 5 No: p = 9/14 = 0.643, G = 2(0.643)(0.357) = 0.459.' } },
    say: 'Move <b>p</b> (the share of Yes). Watch the three curves, the orange <b>tangent</b> of the Gini curve (its slope), the coloured zone and the verdict: is it <b>safe to stop</b> and make a leaf? Then take the tour to see the derivation of the maximum on the graph.',
    say_tg: '<b>p</b>-ya (Yes share) nagatthunga. Moonu curves, Gini curve-oda orange <b>tangent</b> (slope), colour zone, verdict — inga nirutthi leaf aakkuradhu <b>safe-aa</b>? Appuram tour-la maximum-oda derivation-a graph-la paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Almost pure (G &lt; 0.2): safe to make a leaf', 'Kittatthatta pure (G &lt; 0.2): leaf aakkalaam')}</span><span class="z-mid">⚠ ${L2('Mixed (0.2 to 0.4): careful', 'Mix (0.2–0.4): care-aa')}</span><span class="z-bad">❌ ${L2('Very mixed (G ≥ 0.4): not safe, ask another question', 'Romba mix (G ≥ 0.4): safe illa, innoru question')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when p changes (impact table)', 'p maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const Gp = p => 2 * p * (1 - p), Hh = p => ent([p, 1 - p]) / 2, Er = p => Math.min(p, 1 - p);
      const BANDS = [{ x1: 0, x2: 0.113, color: '#0f766e', label: '✅' }, { x1: 0.113, x2: 0.276, color: '#d97706', label: '⚠' }, { x1: 0.276, x2: 0.724, color: '#c9403a', label: '❌ very mixed' }, { x1: 0.724, x2: 0.887, color: '#d97706', label: '⚠' }, { x1: 0.887, x2: 1, color: '#0f766e', label: '✅' }];
      const FNS = [{ f: Gp, color: '#0f766e', width: 3.5, label: 'Gini 2p(1−p)' }, { f: Hh, color: '#2e44b8', width: 2.5, dash: true, label: '½ entropy' }, { f: Er, color: '#c9403a', width: 2.5, label: 'error min(p,1−p)' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [0, 0.62], xlabel: 'p = share of Yes in the node', ylabel: 'impurity', fns: FNS, bands: BANDS, hlines: [{ y: 0.5, label: 'max = 0.5' }] });
      const tan = (p, d = 0.12) => ({ x1: Math.max(0, p - d), y1: Gp(p) - (2 - 4 * p) * Math.min(d, p), x2: Math.min(1, p + d), y2: Gp(p) + (2 - 4 * p) * Math.min(d, 1 - p), color: '#d97706', width: 3 });
      const verdict = g => g < 0.2 ? `<div class="zverdict z-ok">${L2('✅ <b>Almost pure</b> (G &lt; 0.2): two random examples are rarely different. Safe to stop and make a leaf.', '✅ <b>Kittatthatta pure</b> (G &lt; 0.2): rendu random examples vera aagaradhu rare. Nirutthi leaf aakkalaam.')}</div>`
        : g < 0.4 ? `<div class="zverdict z-mid">${L2('⚠ <b>Mixed</b> (0.2 ≤ G &lt; 0.4): a leaf here makes many mistakes; another question usually helps.', '⚠ <b>Mix</b> (0.2 ≤ G &lt; 0.4): inga leaf vecha mistakes adhigam; innoru question kekkuradhu nalladhu.')}</div>`
        : `<div class="zverdict z-bad">${L2('❌ <b>Very mixed</b> (G ≥ 0.4): <b>not safe to stop</b>. CART must ask another yes/no question here.', '❌ <b>Romba mix</b> (G ≥ 0.4): <b>nirutthuradhu safe illa</b>. CART inga innoru yes/no question kekkanum.')}</div>`;
      const ROWS = [[0, 'all No: pure', 'ellame No: pure'], [0.1, 'almost pure', 'kittatthatta pure'], [0.25, '1 Yes in 4', '4-la 1 Yes'], [0.5, 'half and half: maximum', 'half-half: maximum'], [0.643, 'Play Tennis (9 of 14)', 'Play Tennis (14-la 9)'], [0.75, '3 Yes in 4', '4-la 3 Yes'], [0.9, 'almost pure', 'kittatthatta pure'], [1, 'all Yes: pure', 'ellame Yes: pure']];
      let cur = 0.64;
      const go = () => {
        const p = cur, g = Gp(p), q = 1 - p;
        pl.draw({ points: [{ x: p, y: g, label: `G = ${f3(g)}` }, { x: p, y: Hh(p), color: '#2e44b8' }, { x: p, y: Er(p), color: '#c9403a' }], segs: [tan(p)] });
        el.querySelector('.zv').innerHTML = verdict(g);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">G = ${f3(g)}</div>${tex(`G(${MK.nice(p)}) = 1 - ${MK.nice(p)}^2 - ${MK.nice(q)}^2 = 2(${MK.nice(p)})(${MK.nice(q)}) = ${f4(g)}`)}`
          + tex(`G'(${MK.nice(p)}) = 2 - 4(${MK.nice(p)}) = ${f4(2 - 4 * p)}`)
          + `<p class="stepinfo">${Math.abs(2 - 4 * p) < 0.05 ? L2('<b>Slope ≈ 0: this is the maximum.</b>', '<b>Slope ≈ 0: idhu dhaan maximum.</b>') : 2 - 4 * p > 0 ? L2('Slope &gt; 0: the curve still goes up; the node gets more mixed towards ½.', 'Slope &gt; 0: curve innum mela pogudhu; ½ pakkam mix adhigam.') : L2('Slope &lt; 0: the curve goes down; the node gets purer towards 1.', 'Slope &lt; 0: curve keezha irangudhu; 1 pakkam pure aagudhu.')}</p>`
          + tex(`\\text{error} = ${f4(Er(p))} \\;\\le\\; G = ${f4(g)} \\;\\le\\; \\tfrac12 H = ${f4(Hh(p))}`);
        const near = ROWS.reduce((b, r) => Math.abs(r[0] - p) < Math.abs(b[0] - p) ? r : b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>p</th><th>G = 2p(1−p)</th><th>½ H(p)</th><th>error</th><th>${L2('meaning', 'artham')}</th><th>${L2('safe to stop?', 'nirutthalaamaa?')}</th></tr>${ROWS.map(r => `<tr class="${r === near ? 'cur' : ''}"><td>${r[0]}</td><td>${f3(Gp(r[0]))}</td><td>${f3(Hh(r[0]))}</td><td>${f3(Er(r[0]))}</td><td>${L2(r[1], r[2])}</td><td>${Gp(r[0]) < 0.2 ? '✅' : Gp(r[0]) < 0.4 ? '⚠' : '❌'}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'p (share of Yes)', min: 0, max: 1, step: 0.01, value: cur, onInput: v => { cur = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · The ends are pure.</b> p = 0 (all No) or p = 1 (all Yes): two picks can never differ, so G = 0.', '<b>1 · Rendu end-um pure.</b> p = 0 (ellame No) illa p = 1 (ellame Yes): rendu picks vera aagave aagaadhu, G = 0.'), tex: R`G(0) = 1 - 0 - 1 = 0,\quad G(1) = 1 - 1 - 0 = 0`,
          draw: { points: [{ x: 0, y: 0, label: 'all No: 0' }, { x: 1, y: 0, label: 'all Yes: 0', left: true }], segs: [] } },
        { t: L2('<b>2 · Two picks differ.</b> "Yes then No" or "No then Yes": p(1 − p) + (1 − p)p = 2p(1 − p). At p = 0.25 that is 0.375.', '<b>2 · Rendu picks vera.</b> "Yes appuram No" illa "No appuram Yes": p(1 − p) + (1 − p)p = 2p(1 − p). p = 0.25-la 0.375.'), tex: R`G = 1 - p^2 - (1-p)^2 = 2p(1-p),\quad G(0.25) = 0.375`,
          draw: { points: [{ x: 0.25, y: 0.375, label: '0.375', left: true }], segs: [] } },
        { t: L2('<b>3 · Left side goes up.</b> The slope G′(p) = 2 − 4p is +1 at p = 0.25 (orange tangent).', '<b>3 · Left side mela pogudhu.</b> Slope G′(p) = 2 − 4p, p = 0.25-la +1 (orange tangent).'), tex: R`G'(0.25) = 2 - 1 = +1`,
          draw: { points: [{ x: 0.25, y: 0.375, left: true }], segs: [tan(0.25)] } },
        { t: L2('<b>4 · The top: slope = 0.</b> 2 − 4p = 0 gives p = ½; the tangent is flat and G = 0.5, the maximum.', '<b>4 · Top: slope = 0.</b> 2 − 4p = 0 → p = ½; tangent flat, G = 0.5 — maximum.'), tex: R`G'(p) = 2 - 4p = 0 \Rightarrow p = \tfrac12,\quad G(\tfrac12) = \tfrac12`,
          draw: { points: [{ x: 0.5, y: 0.5, label: 'max 0.5' }], segs: [{ x1: 0.36, y1: 0.5, x2: 0.64, y2: 0.5, color: '#d97706', width: 3 }] } },
        { t: L2('<b>5 · A hill, and symmetric.</b> G″ = −4 &lt; 0 (concave, so splitting never raises the weighted Gini). Swapping Yes and No changes nothing: G(0.1) = G(0.9) = 0.18.', '<b>5 · Malai, symmetric.</b> G″ = −4 &lt; 0 (concave, so split panna weighted Gini yeraadhu). Yes, No swap pannaalum maaradhu: G(0.1) = G(0.9) = 0.18.'), tex: R`G''(p) = -4 < 0,\qquad G(p) = G(1-p)`,
          draw: { points: [{ x: 0.1, y: 0.18, label: '0.18' }, { x: 0.9, y: 0.18, label: '0.18', left: true }], segs: [{ x1: 0.1, y1: 0.18, x2: 0.9, y2: 0.18, color: '#6d4bc2', width: 2, dash: true }] } },
        { t: L2('<b>6 · The three measures.</b> At p = 0.25: error 0.25 ≤ Gini 0.375 ≤ ½ entropy 0.406. All are 0 when pure and 0.5 at p = ½. The error curve is two straight lines, so it often cannot tell two splits apart.', '<b>6 · Moonu measures.</b> p = 0.25-la: error 0.25 ≤ Gini 0.375 ≤ ½ entropy 0.406. Pure-na ellam 0, p = ½-la 0.5. Error curve rendu straight lines, so rendu splits-a pirichu paakka mudiyaadhu.'), tex: R`\min(p,1-p) \le 2p(1-p) \le \tfrac12 H(p)`,
          draw: { points: [{ x: 0.25, y: 0.25, color: '#c9403a', label: '0.25', left: true }, { x: 0.25, y: 0.375, label: '0.375', left: true }, { x: 0.25, y: 0.4056, color: '#2e44b8', label: '0.406' }], segs: [] } },
        { t: L2('<b>7 · Our 14 days.</b> p = 9/14 = 0.643 gives G = 0.459: in the ❌ zone, so the root cannot be a leaf; CART must ask a question.', '<b>7 · Namma 14 days.</b> p = 9/14 = 0.643 → G = 0.459: ❌ zone, so root leaf aaga mudiyaadhu; CART question kekkanum.'), tex: R`G(\tfrac{9}{14}) = \tfrac{90}{196} = 0.459`,
          draw: { points: [{ x: 0.643, y: 0.459, label: 'Play Tennis: 0.459' }], segs: [tan(0.643)] } },
      ], { title: L2('How the derivation works on this graph (maximum at p = ½)', 'Derivation graph-la epdi work aagudhu (p = ½-la maximum)'), onEnd: go });
    } },

  { t: 'Gini for 3 classes', tag: 'Bounds',
    intro: { word: 'Gini with many classes, and its maximum', plain: 'With more classes a node can be even more mixed. Picking two examples, the chance they differ is highest when every class has the same number of examples.',
      maths: `${T(R`G = 1 - \sum_{i=1}^{c} p_i^2`)} and ${T(R`0 \le G \le 1 - \tfrac1c`)}. The maximum is reached when all ${T(R`p_i = 1/c`)}.`,
      ml: 'Multi-class problems (3 kinds of flowers, 3 grades) use the same formula; scikit-learn computes it for any number of classes.',
      eg: '5 apples, 3 oranges, 2 bananas: G = 1 − (0.25 + 0.09 + 0.04) = 0.62; the maximum for 3 classes is 0.667.',
      tg: { plain: 'Classes adhigam na node innum adhigama mix aagalaam. Rendu examples edutha, ella class-um same count-aa irundha dhaan vera aagura chance maximum.',
        maths: `${T(R`G = 1 - \sum_i p_i^2`)}, ${T(R`0 \le G \le 1 - \tfrac1c`)}. Ella p_i = 1/c aa irundha maximum.`,
        ml: 'Multi-class problems (3 vagai flowers, 3 grades) idhe formula; scikit-learn endha number of classes-ukkum kandupidikkum.',
        eg: '5 apple, 3 orange, 2 banana: G = 1 − (0.25 + 0.09 + 0.04) = 0.62; 3 classes-ku maximum 0.667.' } },
    say: 'Set how many examples are in each of 3 classes. You see P(same) = Σp², the Gini = P(different), and how close it is to the maximum 1 − 1/c. The verdict says whether the node is safe to stop.',
    say_tg: '3 classes-la ovvonnulayum evlo examples nu set pannunga. P(same) = Σp², Gini = P(vera), maximum 1 − 1/c-ku evlo kitta nu paarunga. Verdict: node-la nirutthalaamaa nu sollum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="sl"></div><div class="barsh"></div></div><div><div class="zv"></div><div class="mlwork"></div></div></div><div class="zlegend"><span class="z-ok">✅ ${L2('below 35% of the maximum: almost pure', 'maximum-oda 35%-ku kammi: kittatthatta pure')}</span><span class="z-mid">⚠ ${L2('35% to 80%: mixed', '35%–80%: mix')}</span><span class="z-bad">❌ ${L2('above 80%: very mixed, not safe to stop', '80%-ku mela: romba mix, nirutthuradhu safe illa')}</span></div><div class="outlab">${L2('Example mixes (impact table)', 'Example mixes (impact table)')}</div><div class="imp"></div>`;
      const c = [5, 3, 2], names = ['Class A', 'Class B', 'Class C'], cols = ['#0f766e', '#2e44b8', '#d97706'];
      const MIX = [[10, 0, 0], [8, 1, 1], [6, 3, 1], [5, 3, 2], [4, 3, 3], [5, 5, 0], [4, 4, 4]];
      const zone = r => r < 0.35 ? 0 : r < 0.8 ? 1 : 2;
      const go = () => {
        const t = sum(c), g = gini(c), k = c.filter(x => x > 0).length, r = g / (2 / 3);
        el.querySelector('.barsh').innerHTML = `<div class="chart" style="height:150px">${c.map((x, i) => `<div class="bar"><span>${t ? f3(x / t) : 0}</span><div style="height:${t ? x / t * 120 : 0}px;background:${cols[i]}"></div></div>`).join('')}</div><div class="chartx">${names.map(n => `<span>${n}</span>`).join('')}</div>`;
        if (!t){ el.querySelector('.zv').innerHTML = ''; el.querySelector('.mlwork').innerHTML = `<p>${L2('Add some examples.', 'Konjam examples add pannunga.')}</p>`; return; }
        const z = zone(r);
        el.querySelector('.zv').innerHTML = [`<div class="zverdict z-ok">${L2('✅ Almost pure: safe to make a leaf.', '✅ Kittatthatta pure: leaf aakkalaam.')}</div>`, `<div class="zverdict z-mid">${L2('⚠ Mixed: a leaf here makes many mistakes.', '⚠ Mix: inga leaf vecha mistakes adhigam.')}</div>`, `<div class="zverdict z-bad">${L2('❌ Very mixed (close to the maximum): not safe to stop.', '❌ Romba mix (maximum kitta): nirutthuradhu safe illa.')}</div>`][z];
        const sq = c.map(x => x / t * (x / t));
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">G = ${f3(g)}</div>${tex(`P(\\text{same}) = ${c.map(x => `(${fr(x, t)})^2`).join(' + ')} = ${sq.map(f4).join(' + ')} = ${f4(sum(sq))}`)}${tex(`G = 1 - ${f4(sum(sq))} = ${f4(g)}`)}
          <p>${L2('Non-empty classes', 'Non-empty classes')}: c = ${k}, ${L2('so the maximum is', 'so maximum')} ${tex(`1 - \\tfrac{1}{${k}} = ${f4(1 - 1 / Math.max(k, 1))}`, false)}.</p><div class="emeter" style="width:100%"><span style="width:${k > 1 ? g / (1 - 1 / k) * 100 : 0}%"></span></div><p class="stepinfo">${k <= 1 ? L2('Only one class: pure, G = 0.', 'Oru class mattum: pure, G = 0.') : Math.abs(g - (1 - 1 / k)) < 1e-9 ? L2('<b>All non-empty classes are equal: the maximum.</b>', '<b>Ella non-empty classes-um equal: maximum.</b>') : L2(`G is ${(g / (1 - 1 / k) * 100).toFixed(1)}% of the maximum for ${k} classes.`, `G, ${k} classes maximum-oda ${(g / (1 - 1 / k) * 100).toFixed(1)}%.`)}</p>`;
        const key = c.join(',');
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>A, B, C</th><th>Σp²</th><th>G</th><th>${L2('share of the maximum 0.667', 'maximum 0.667-la evlo')}</th><th>${L2('safe to stop?', 'nirutthalaamaa?')}</th></tr>${MIX.map(m => { const gg = gini(m), rr = gg / (2 / 3); return `<tr class="${m.join(',') === key ? 'cur' : ''}"><td>${m.join(', ')}</td><td>${f3(1 - gg)}</td><td>${f3(gg)}</td><td>${(rr * 100).toFixed(0)}%</td><td>${['✅', '⚠', '❌'][zone(rr)]}</td></tr>`; }).join('')}</table>`;
      };
      names.forEach((n, i) => MK.slider(el.querySelector('.sl'), { label: n, min: 0, max: 10, step: 1, value: c[i], fmt: v => String(v), onInput: v => { c[i] = v; go(); } }));
      go();
    } },

  { t: 'Binary split explorer (Play Tennis)', tag: 'Step 3',
    intro: { word: 'Candidate binary splits and their weighted Gini', plain: 'CART tries every yes/no question it can make from the attributes and scores each one by how mixed the two answers are.',
      maths: `${T(R`G_{\text{split}} = \tfrac{|S_{yes}|}{|S|}G(S_{yes}) + \tfrac{|S_{no}|}{|S|}G(S_{no})`)}, ${T(R`\Delta G = G(S) - G_{\text{split}}`)}. A k-valued attribute gives ${T(R`2^{k-1}-1`)} questions.`,
      ml: 'This is exactly the inner loop of a CART library: for every attribute, for every grouping or threshold, compute the weighted impurity and keep the minimum.',
      eg: 'Outlook = Overcast?  yes [4, 0], no [5, 5]: 4/14 × 0 + 10/14 × 0.5 = 0.357, the best of 8.',
      tg: { plain: 'Attributes-la irundhu panna mudiyura ella yes/no question-ayum CART try pannum, rendu answers evlo mix nu vechu ovvonnaiyum score pannum.',
        maths: `${T(R`G_{\text{split}} = \tfrac{|S_{yes}|}{|S|}G(S_{yes}) + \tfrac{|S_{no}|}{|S|}G(S_{no})`)}, ${T(R`\Delta G = G(S) - G_{\text{split}}`)}. k values attribute-ku ${T(R`2^{k-1}-1`)} questions.`,
        ml: 'CART library-oda ulla loop idhu dhaan: ovvoru attribute-ukkum, ovvoru grouping / threshold-ukkum weighted impurity kandupidichu minimum-a vechukkum.',
        eg: 'Outlook = Overcast?  yes [4, 0], no [5, 5]: 4/14 × 0 + 10/14 × 0.5 = 0.357, 8-la best.' } },
    say: 'Click any of the 8 yes/no questions. You see both children, their Gini, their weights, the weighted Gini and the gain, written as in the exam, with a verdict. The bars and the table compare all 8; the lit row is your choice.',
    say_tg: '8 yes/no questions-la edhaavadhu click pannunga. Rendu children, avanga Gini, weights, weighted Gini, gain — exam-la ezhudhura maadhiriye — verdict-oda varum. Bars-um table-um 8-aiyum compare pannum; light aana row unga choice.',
    widget(el){
      el.innerHTML = `<div class="chips">${SPLITS.map((s, i) => `<button data-i="${i}">${s.label}</button>`).join('')}</div><div class="mlgrid"><div class="tbl"></div><div class="mlwork"></div></div><div class="outlab">${L2('Weighted Gini of every candidate (smaller is better)', 'Ovvoru candidate weighted Gini (kammi = nalladhu)')}</div><div class="gbars"></div><div class="zlegend"><span class="z-ok">✅ ${L2('gain ≥ 0.09: good question', 'gain ≥ 0.09: nalla question')}</span><span class="z-mid">⚠ ${L2('0.03 to 0.09: weak', '0.03–0.09: weak')}</span><span class="z-bad">❌ ${L2('below 0.03: poor, the children are as mixed as the parent', '0.03-ku kammi: mosam, children parent maadhiriye mix')}</span></div><div class="imp"></div>`;
      const verdict = s => s.gain >= 0.09 ? `<div class="zverdict z-ok">${L2(`✅ <b>Good question</b> (gain ${f4(s.gain)}).${s === BEST ? ' The smallest weighted Gini of all 8: <b>CART puts it at the root</b>.' : ''}`, `✅ <b>Nalla question</b> (gain ${f4(s.gain)}).${s === BEST ? ' 8-la weighted Gini kammi: <b>CART idha root-la vekkum</b>.' : ''}`)}</div>`
        : s.gain >= 0.03 ? `<div class="zverdict z-mid">${L2(`⚠ <b>Weak question</b> (gain ${f4(s.gain)}): it helps a little.`, `⚠ <b>Weak question</b> (gain ${f4(s.gain)}): konjam dhaan help pannum.`)}</div>`
        : `<div class="zverdict z-bad">${L2(`❌ <b>Poor question</b> (gain ${f4(s.gain)}): the children are almost as mixed as the 14 days.`, `❌ <b>Mosamaana question</b> (gain ${f4(s.gain)}): children kittatthatta 14 days maadhiriye mix.`)}</div>`;
      const sorted = SPLITS.slice().sort((a, b) => a.w - b.w);
      const pick = i => {
        const s = SPLITS[i];
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
        el.querySelector('.tbl').innerHTML = `<table class="t mini"><tr><th>${L2('answer', 'answer')}</th><th>${L2('values', 'values')}</th><th>Yes/No</th><th>G</th><th>weight</th><th>weight × G</th></tr><tr><td>yes</td><td>${s.q.join(', ')}</td><td>${s.Y[0]} / ${s.Y[1]}</td><td>${f4(s.gy)}</td><td>${sum(s.Y)}/14</td><td>${f4(sum(s.Y) / 14 * s.gy)}</td></tr><tr><td>no</td><td>${s.rest.join(', ')}</td><td>${s.N[0]} / ${s.N[1]}</td><td>${f4(s.gn)}</td><td>${sum(s.N)}/14</td><td>${f4(sum(s.N) / 14 * s.gn)}</td></tr><tr><td colspan="5"><b>${L2('weighted Gini', 'weighted Gini')}</b></td><td><b>${f4(s.w)}</b></td></tr></table>`;
        el.querySelector('.mlwork').innerHTML = `${tex(`G(S) = 1 - (\\tfrac{9}{14})^2 - (\\tfrac{5}{14})^2 = ${f4(G0)}`)}${tex(gTex('\\text{yes}', s.Y))}${tex(gTex('\\text{no}', s.N))}${tex(`G_{\\text{split}} = ${fr(sum(s.Y), 14)}(${f4(s.gy)}) + ${fr(sum(s.N), 14)}(${f4(s.gn)}) = ${f4(s.w)}`)}${tex(`\\Delta G = ${f4(G0)} - ${f4(s.w)} = ${f4(s.gain)}`)}<div class="mlbig">${L2('gain', 'gain')} = ${f4(s.gain)}</div>${verdict(s)}`;
        const mx = Math.max(...SPLITS.map(x => x.w));
        el.querySelector('.gbars').innerHTML = `<div class="chart" style="height:150px">${SPLITS.map(x => `<div class="bar"><span>${f3(x.w)}</span><div style="height:${x.w / mx * 120}px;background:${x === s ? '#d97706' : x === BEST ? '#0f766e' : '#2e44b8'}"></div></div>`).join('')}</div><div class="chartx">${SPLITS.map(x => `<span style="font-size:.7em">${x.a}=${x.q.join('/')}</span>`).join('')}</div>`;
        el.querySelector('.imp').innerHTML = `<div class="outlab">${L2('All candidates, best first (impact table)', 'Ella candidates, best modhalla (impact table)')}</div><table class="impact"><tr><th>${L2('question', 'question')}</th><th>yes</th><th>no</th><th>${L2('weighted G', 'weighted G')}</th><th>gain</th><th>zone</th></tr>${sorted.map(x => `<tr class="${x === s ? 'cur' : ''}"><td>${x.label}</td><td>[${x.Y}]</td><td>[${x.N}]</td><td>${f4(x.w)}</td><td>${f4(x.gain)}</td><td>${x.gain >= 0.09 ? '✅' : x.gain >= 0.03 ? '⚠' : '❌'}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => pick(+b.dataset.i));
      pick(SPLITS.indexOf(BEST));
    } },

  { t: 'Regression split explorer', tag: 'Regression',
    intro: { word: 'Variance (MSE) reduction', plain: 'For a number target, a good split puts similar numbers together, so each side is close to its own average.',
      maths: `${T(R`\text{MSE}(S) = \tfrac{1}{|S|}\sum (y - \bar y)^2`)}, ${T(R`\Delta = \text{MSE}(S) - \big(\tfrac{|S_L|}{|S|}\text{MSE}(S_L) + \tfrac{|S_R|}{|S|}\text{MSE}(S_R)\big)`)}. Each leaf predicts its mean ${T(R`\bar y`)}.`,
      ml: 'DecisionTreeRegressor (criterion="squared_error") chooses every threshold by this reduction; the prediction of a leaf is the mean of its training targets.',
      eg: 'Marks 40, 45, 50 | 70, 75, 80 split at 3.5 hours: MSE 241.67 → 16.67, reduction 225.',
      tg: { plain: 'Target number-aa irundha, nalla split similar numbers-a ore pakkam vekkum; so ovvoru pakkamum adhoda average-ku kitta irukkum.',
        maths: `${T(R`\text{MSE}(S) = \tfrac{1}{|S|}\sum (y - \bar y)^2`)}; reduction = parent MSE − children weighted MSE. Ovvoru leaf-um adhoda mean ${T(R`\bar y`)} predict pannum.`,
        ml: 'DecisionTreeRegressor (criterion="squared_error") ovvoru threshold-ayum indha reduction vechu choose pannum; leaf prediction = adhoda training targets mean.',
        eg: 'Marks 40, 45, 50 | 70, 75, 80, 3.5 hours-la split: MSE 241.67 → 16.67, reduction 225.' } },
    say: 'Move the threshold <b>t</b>. The two orange lines are the leaf predictions (the means); the grey lines are the errors. Watch the weighted MSE, the reduction, the zone and the table. Then take the tour.',
    say_tg: 'Threshold <b>t</b>-ya nagatthunga. Rendu orange lines = leaf predictions (means); grey lines = errors. Weighted MSE, reduction, zone, table — paarunga. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('reduction ≥ 80% of the MSE: good split', 'reduction ≥ MSE-oda 80%: nalla split')}</span><span class="z-mid">⚠ ${L2('50% to 80%: fair', '50%–80%: paravaayilla')}</span><span class="z-bad">❌ ${L2('below 50%: poor split', '50%-ku kammi: mosamaana split')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Every threshold (impact table)', 'Ovvoru threshold (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: 0.5, x2: 2, color: '#c9403a', label: '❌' }, { x1: 2, x2: 3, color: '#d97706', label: '⚠' }, { x1: 3, x2: 4, color: '#0f766e', label: '✅ best' }, { x1: 4, x2: 5, color: '#d97706', label: '⚠' }, { x1: 5, x2: 6.5, color: '#c9403a', label: '❌' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.5, 6.5], y: [30, 90], xlabel: 'hours studied', ylabel: 'marks', bands: BANDS });
      const pts = RX.map((x, i) => ({ x, y: RY[i], color: '#2e44b8' }));
      const drawSplit = r => ({ points: pts, vlines: [{ x: r.t, label: `t = ${r.t}` }], segs: [{ x1: 0.5, y1: r.ml, x2: r.t, y2: r.ml, color: '#d97706', width: 3.5 }, { x1: r.t, y1: r.mr, x2: 6.5, y2: r.mr, color: '#d97706', width: 3.5 }].concat(RX.map((x, i) => ({ x1: x, y1: RY[i], x2: x, y2: x <= r.t ? r.ml : r.mr, color: '#98a2b3', width: 1.5, dash: true }))) });
      const zone = r => { const s = (MSE0 - r.w) / MSE0; return s >= 0.8 ? 0 : s >= 0.5 ? 1 : 2; };
      let ti = 2;
      const go = () => {
        const r = RSPL[ti], red = MSE0 - r.w, z = zone(r);
        pl.draw(drawSplit(r));
        el.querySelector('.zv').innerHTML = [`<div class="zverdict z-ok">${L2(`✅ <b>Good split</b>: it removes ${(red / MSE0 * 100).toFixed(0)}% of the squared error. Each side is close to its own mean.`, `✅ <b>Nalla split</b>: squared error-la ${(red / MSE0 * 100).toFixed(0)}% remove pannudhu. Ovvoru pakkamum adhoda mean-ku kitta.`)}</div>`, `<div class="zverdict z-mid">${L2(`⚠ <b>Fair split</b>: it removes ${(red / MSE0 * 100).toFixed(0)}% of the error; one side still mixes low and high marks.`, `⚠ <b>Paravaayilla</b>: error-la ${(red / MSE0 * 100).toFixed(0)}% remove; oru pakkam innum low, high marks mix.`)}</div>`, `<div class="zverdict z-bad">${L2(`❌ <b>Poor split</b>: only ${(red / MSE0 * 100).toFixed(0)}% of the error removed. A leaf with one point is "pure", but the other side is very spread out.`, `❌ <b>Mosamaana split</b>: error-la ${(red / MSE0 * 100).toFixed(0)}% dhaan remove. Oru point leaf "pure", aana matha pakkam romba parandhu irukku.`)}</div>`][z];
        el.querySelector('.mlwork').innerHTML = `${tex(`\\bar y_L = \\tfrac{${r.l.join(' + ')}}{${r.l.length}} = ${n2(r.ml)},\\quad \\bar y_R = \\tfrac{${r.r.join(' + ')}}{${r.r.length}} = ${n2(r.mr)}`)}${tex(`\\text{MSE}_L = ${n2(r.el)},\\quad \\text{MSE}_R = ${n2(r.er)}`)}${tex(`\\text{weighted} = \\tfrac{${r.l.length}}{6}(${n2(r.el)}) + \\tfrac{${r.r.length}}{6}(${n2(r.er)}) = ${n2(r.w)}`)}${tex(`\\Delta = ${n2(MSE0)} - ${n2(r.w)} = ${n2(red)}`)}<div class="mlbig">${L2('reduction', 'reduction')} = ${n2(red)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>t</th><th>${L2('left mean', 'left mean')}</th><th>${L2('right mean', 'right mean')}</th><th>${L2('weighted MSE', 'weighted MSE')}</th><th>${L2('reduction', 'reduction')}</th><th>zone</th></tr>${RSPL.map(x => `<tr class="${x === r ? 'cur' : ''}"><td>${x.t}</td><td>${n2(x.ml)}</td><td>${n2(x.mr)}</td><td>${n2(x.w)}</td><td>${n2(MSE0 - x.w)}</td><td>${['✅', '⚠', '❌'][zone(x)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 't (threshold, hours)', min: 1.5, max: 5.5, step: 1, value: 3.5, onInput: v => { ti = Math.round(v - 1.5); go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · No split: one leaf.</b> It predicts the mean of all six marks, 60. The grey lines are the errors.', '<b>1 · Split illa: oru leaf.</b> Ella aaru marks-oda mean 60-a predict pannum. Grey lines = errors.'), tex: R`\bar y = \tfrac{40+45+50+70+75+80}{6} = 60`,
          draw: { points: pts, vlines: [], segs: [{ x1: 0.5, y1: 60, x2: 6.5, y2: 60, color: '#d97706', width: 3.5 }].concat(RX.map((x, i) => ({ x1: x, y1: RY[i], x2: x, y2: 60, color: '#98a2b3', width: 1.5, dash: true }))) } },
        { t: L2('<b>2 · Impurity = variance.</b> Square each error and average: the MSE of the parent.', '<b>2 · Impurity = variance.</b> Ovvoru error-ayum square panni average: parent MSE.'), tex: R`\text{MSE} = \tfrac{400+225+100+100+225+400}{6} = 241.67`,
          draw: { points: pts, vlines: [], segs: [{ x1: 0.5, y1: 60, x2: 6.5, y2: 60, color: '#d97706', width: 3.5 }].concat(RX.map((x, i) => ({ x1: x, y1: RY[i], x2: x, y2: 60, color: '#c9403a', width: 2.5 }))) } },
        { t: L2('<b>3 · Why the mean?</b> The constant c that makes Σ(y − c)² smallest has derivative −2Σ(y − c) = 0, so c = ȳ.', '<b>3 · Yen mean?</b> Σ(y − c)²-a minimum aakkura constant c-ku derivative −2Σ(y − c) = 0, so c = ȳ.'), tex: R`\frac{d}{dc}\sum (y - c)^2 = -2\sum (y - c) = 0 \Rightarrow c = \bar y`,
          draw: drawSplit(RSPL[2]) },
        { t: L2('<b>4 · Best split: t = 3.5.</b> Left mean 45, right mean 75; each side has MSE 16.67, so the reduction is 241.67 − 16.67 = 225.', '<b>4 · Best split: t = 3.5.</b> Left mean 45, right mean 75; rendu pakkamum MSE 16.67, so reduction 241.67 − 16.67 = 225.'), tex: R`\Delta = 241.67 - \big(\tfrac36 16.67 + \tfrac36 16.67\big) = 225`,
          draw: drawSplit(RSPL[2]) },
        { t: L2('<b>5 · A poor split: t = 1.5.</b> The left leaf (one point) is perfect, but the right leaf mixes 45 with 80: reduction only 80.', '<b>5 · Mosamaana split: t = 1.5.</b> Left leaf (oru point) perfect, aana right leaf 45-um 80-um mix: reduction 80 dhaan.'), tex: R`\bar y_R = 64,\ \text{MSE}_R = 194,\ \Delta = 241.67 - \tfrac56(194) = 80`,
          draw: drawSplit(RSPL[0]) },
        { t: L2('<b>6 · Predict.</b> A student who studied 2.5 hours goes left (2.5 ≤ 3.5): the tree predicts 45 marks; 5 hours goes right: 75.', '<b>6 · Predict.</b> 2.5 hours padicha student left pogum (2.5 ≤ 3.5): tree 45 marks predict pannum; 5 hours right: 75.'), tex: R`\hat y(2.5) = 45,\qquad \hat y(5) = 75`,
          draw: Object.assign(drawSplit(RSPL[2]), { points: pts.concat([{ x: 2.5, y: 45, color: '#6d4bc2', label: '2.5 h → 45' }, { x: 5, y: 75, color: '#6d4bc2', label: '5 h → 75', left: true }]) }) },
      ], { title: L2('How a regression split works on this graph', 'Regression split indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Solve it by hand: your numbers', tag: 'Exam working',
    intro: { word: 'The 5-step exam method for Gini gain', plain: 'Every Gini question is solved the same way. Type the counts from your question and check each step.',
      maths: '(1) G(parent) → (2) G of each child → (3) weights = child size ÷ total → (4) G_split = Σ weight × G → (5) ΔG = G(parent) − G_split.',
      ml: 'scikit-learn (criterion="gini") does exactly this calculation for every candidate split at every node; it reports the node Gini in export_graphviz / plot_tree.',
      eg: 'Parent [9, 5], children [3, 4] and [6, 1] (Humidity): G_split = 0.3673, gain = 0.0918.',
      tg: { plain: 'Ella Gini question-um ore maadhiri dhaan solve pannanum. Unga question-la irukura counts type panni ovvoru step-um check pannunga.',
        maths: '(1) G(parent) → (2) ovvoru child G → (3) weights = child size ÷ total → (4) G_split = Σ weight × G → (5) ΔG = G(parent) − G_split.',
        ml: 'scikit-learn (criterion="gini") ovvoru node-layum ovvoru candidate split-ukkum idhe calculation pannum; node Gini-a plot_tree-la kaattum.',
        eg: 'Parent [9, 5], children [3, 4], [6, 1] (Humidity): G_split = 0.3673, gain = 0.0918.' } },
    say: 'Type the class counts of the parent node and of the two children (yes / no answers of the question). Every step of the exam working appears below, in the fraction form and with decimals.',
    say_tg: 'Parent node, rendu children (question-oda yes / no answers) class counts type pannunga. Exam working-oda ovvoru step-um keezha varum, fraction form-laiyum decimals-laiyum.',
    widget(el){
      const F = [['Parent: Yes', 9], ['Parent: No', 5], ['Yes-child: Yes', 3], ['Yes-child: No', 4], ['No-child: Yes', 6], ['No-child: No', 1]];
      el.innerHTML = `<div class="calcin">${F.map(([l, v], i) => `<label>${l}<input type="number" min="0" step="1" value="${v}" data-i="${i}"></label>`).join('')}</div><div class="mlwork"></div>`;
      const step = c => { const t = sum(c); return `1 - ${c.map(x => `\\left(\\tfrac{${x}}{${t}}\\right)^2`).join(' - ')} = 1 - \\tfrac{${c.map(x => x * x).join(' + ')}}{${t * t}} = ${f4(gini(c))}`; };
      const go = () => {
        const v = [...el.querySelectorAll('.calcin input')].map(x => Math.max(0, Math.floor(+x.value || 0)));
        const par = [v[0], v[1]], kids = [[v[2], v[3]], [v[4], v[5]]], n = sum(par), box = el.querySelector('.mlwork');
        if (!n || !sum(kids[0]) || !sum(kids[1])){ box.innerHTML = `<p>${L2('Enter the parent counts and both children.', 'Parent counts-um rendu children-um enter pannunga.')}</p>`; return; }
        const ks = [kids[0][0] + kids[1][0], kids[0][1] + kids[1][1]];
        const warn = ks[0] !== par[0] || ks[1] !== par[1] ? `<div class="warn">${L2(`The children add up to ${ks[0]} Yes / ${ks[1]} No, but the parent has ${par[0]} / ${par[1]}. Every example must go to exactly one child.`, `Children serthaa ${ks[0]} Yes / ${ks[1]} No, aana parent ${par[0]} / ${par[1]}. Ovvoru example-um sariyaa oru child-ku dhaan pogaNum.`)}</div>` : '';
        const w = wg(kids), g0 = gini(par);
        box.innerHTML = `${warn}<ol class="mh-steps"><li><div class="mh-st">${L2(`Gini of the parent (${n} examples):`, `Parent Gini (${n} examples):`)}</div><div class="mh-sm">${tex(`G(S) = ${step(par)}`)}</div></li>`
          + kids.map((c, i) => `<li><div class="mh-st">${L2(`${i ? 'No' : 'Yes'}-child: ${c[0]} Yes, ${c[1]} No (${sum(c)} examples)`, `${i ? 'No' : 'Yes'}-child: ${c[0]} Yes, ${c[1]} No (${sum(c)} examples)`)}</div><div class="mh-sm">${tex(`G(S_${i ? 'R' : 'L'}) = ${step(c)}`)}</div></li>`).join('')
          + `<li><div class="mh-st">${L2('Weights and the weighted Gini:', 'Weights, weighted Gini:')}</div><div class="mh-sm">${tex(`G_{\\text{split}} = ${fr(sum(kids[0]), n)}(${f4(gini(kids[0]))}) + ${fr(sum(kids[1]), n)}(${f4(gini(kids[1]))}) = ${f4(w)}`)}</div></li>`
          + `<li><div class="mh-st">${L2('Gini gain:', 'Gini gain:')}</div><div class="mh-sm">${tex(`\\Delta G = ${f4(g0)} - ${f4(w)} = ${f4(g0 - w)}`)}</div></li></ol><div class="mh-ans">${L2('Weighted Gini', 'Weighted Gini')} = ${f4(w)}, ${L2('gain', 'gain')} = ${f4(g0 - w)}</div>`;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Gini of a node, weighted Gini and Gini gain', kind: 'Data written in the code',
    say: 'The counts are <b>written into the code</b>. <code>gini</code> starts at 1 and subtracts p² for each class; <code>weighted_gini</code> weights each child by its size. Press <b>Trace step by step</b> to watch <code>p</code> and <code>g</code> change: 0.5867 after the Yes class, 0.4592 after the No class.',
    say_tg: 'Counts <b>code-laye ezhudhirukku</b>. <code>gini</code> 1-la start aagi ovvoru class-ukkum p² subtract pannum; <code>weighted_gini</code> ovvoru child-ayum adhoda size-aal weight pannum. <b>Trace step by step</b> press panni <code>p</code>, <code>g</code> maaradha paarunga: Yes class-ku appuram 0.5867, No class-ku appuram 0.4592.',
    code: `${GINI_PY}

${WG_PY}

print(f"Gini of the 14 days [9, 5] = {gini([9, 5]):.4f}")
print(f"Pure node [4, 0]           = {gini([4, 0]):.4f}")
print(f"Half and half [5, 5]       = {gini([5, 5]):.4f}")
print(f"3 equal classes [2, 2, 2]  = {gini([2, 2, 2]):.4f}")

w = weighted_gini([[4, 0], [5, 5]])          # Outlook = Overcast?
print(f"Weighted Gini after Outlook = Overcast? = {w:.4f}")
print(f"Gini gain = {gini([9, 5]) - w:.4f}")`,
    vars: [['counts', 'the number of examples in each class', 'the argument of gini()', '[9, 5]'], ['total', 'the number of examples |S|', '<code>sum(counts)</code> = 14', '|S| = 14'], ['p', 'the fraction of the class handled now', '<code>c / total</code>: 0.6429, then 0.3571', 'p<sub>yes</sub>, p<sub>no</sub>'], ['g', 'the Gini, built by subtracting p²', 'starts at 1: 1 → 0.5867 → 0.4592', 'G = 1 − 0.4133 − 0.1276'], ['w', 'the weighted Gini of the split', '4/14 × 0 + 10/14 × 0.5', 'G_split = 0.3571']],
    vars_tg: [['ovvoru class-layum evlo examples', 'gini()-oda argument'], ['mottha examples |S|', '<code>sum(counts)</code> = 14'], ['ippo handle panra class fraction', '<code>c / total</code>: 0.6429, appuram 0.3571'], ['p² subtract panni varra Gini', '1-la start: 1 → 0.5867 → 0.4592'], ['split-oda weighted Gini', '4/14 × 0 + 10/14 × 0.5']],
    help: { problem: 'Find the Gini of [9, 5], [4, 0], [5, 5] and [2, 2, 2], then the weighted Gini and the gain of the split Outlook = Overcast? (children [4, 0] and [5, 5]).',
      formulas: [[R`G = 1 - \sum_i p_i^2`, L2s('Gini of one node', 'oru node Gini')], [R`G_{\text{split}} = \sum \tfrac{|S_v|}{|S|} G(S_v)`, L2s('weighted Gini of a split', 'split-oda weighted Gini')]],
      symbols: [['counts', L2s('class counts of one node', 'oru node-oda class counts'), '[9, 5]'], ['g', L2s('the Gini being built', 'build aagura Gini'), 'starts at 1'], ['w', L2s('weighted Gini', 'weighted Gini'), '0.3571']],
      steps: [['[9, 5]:', R`1 - 0.4133 - 0.1276 = 0.4592`], ['[4, 0] and [5, 5]:', R`0 \text{ and } 1 - 0.25 - 0.25 = 0.5`], ['[2, 2, 2]:', R`1 - 3 \times \tfrac19 = 0.6667`], ['Weighted Gini:', R`\tfrac{4}{14}(0) + \tfrac{10}{14}(0.5) = 0.3571`], ['Gain:', R`0.4592 - 0.3571 = 0.1020`]],
      answer: '0.4592, 0.0000, 0.5000, 0.6667; weighted Gini 0.3571, gain 0.1020.',
      tg: { problem: '[9, 5], [4, 0], [5, 5], [2, 2, 2]-oda Gini kandupidinga; appuram Outlook = Overcast? split-oda (children [4, 0], [5, 5]) weighted Gini, gain.',
        steps: ['[9, 5]:', '[4, 0], [5, 5]:', '[2, 2, 2]:', 'Weighted Gini:', 'Gain:'],
        answer: '0.4592, 0.0000, 0.5000, 0.6667; weighted Gini 0.3571, gain 0.1020.' } } },

  { t: 'Search every binary split of Play Tennis', kind: 'Data written in the code',
    say: 'The Yes/No counts of every attribute value are <b>written into the code</b>. <code>groupings</code> makes every way to split the values into two sets (each set once), and the loop scores each yes/no question with the weighted Gini, keeping the smallest. Compare the printout with the table on the slide.',
    say_tg: 'Ovvoru attribute value-oda Yes/No counts <b>code-laye ezhudhirukku</b>. <code>groupings</code> values-a rendu sets-aa pirikkura ella vazhiyum (ovvonnum oru thadava) kudukkum; loop ovvoru yes/no question-ayum weighted Gini vechu score panni kammi-aanadha vechukkum. Printout-a slide table-oda compare pannunga.',
    code: `counts = {
    "Outlook":  {"Sunny": [2, 3], "Overcast": [4, 0], "Rain": [3, 2]},
    "Temp":     {"Hot": [2, 2], "Mild": [4, 2], "Cool": [3, 1]},
    "Humidity": {"High": [3, 4], "Normal": [6, 1]},
    "Wind":     {"Weak": [6, 2], "Strong": [3, 3]},
}

${GINI_PY}

def groupings(values):
    first, rest = values[0], values[1:]
    out = []
    for mask in range(2 ** len(rest)):
        left = [first] + [rest[i] for i in range(len(rest)) if mask >> i & 1]
        if len(left) < len(values):          # both sides must be non-empty
            out.append(left)
    return out

parent = [9, 5]
best = None
for attr, table in counts.items():
    for left in groupings(list(table)):
        yes = [sum(table[v][0] for v in left), sum(table[v][1] for v in left)]
        no = [parent[0] - yes[0], parent[1] - yes[1]]
        w = sum(yes) / 14 * gini(yes) + sum(no) / 14 * gini(no)
        print(f"{attr:8} in {str(left):20} {yes} | {no}  weighted Gini = {w:.4f}")
        if best is None or w < best[0]:
            best = (w, attr, left)
print("Best:", best[1], "in", best[2], f"-> weighted Gini {best[0]:.4f}, gain {gini(parent) - best[0]:.4f}")`,
    vars: [['counts', 'Yes/No counts of every value of every attribute', 'written in the code', 'the 4 attribute tables'], ['groupings(values)', 'every way to put the values into two non-empty sets', 'binary masks over the values after the first', '2^(k−1) − 1 sets'], ['left', 'the values that answer "yes"', 'one grouping', 'e.g. [Sunny, Rain]'], ['yes, no', 'class counts of the two children', 'add the counts of the values on each side', '[5, 5] and [4, 0]'], ['w', 'weighted Gini of this question', 'size/14 × gini for each child', 'G_split'], ['best', '(smallest w, attribute, grouping) so far', 'replaced when a smaller w appears', 'Outlook, 0.3571']],
    vars_tg: [['ovvoru attribute-oda ovvoru value Yes/No counts', 'code-la ezhudhirukku'], ['values-a rendu non-empty sets-aa pirikkura ella vazhiyum', 'first-ku appuram irukura values mela binary masks'], ['"yes" nu answer pannura values', 'oru grouping'], ['rendu children class counts', 'ovvoru pakkam values counts add'], ['indha question-oda weighted Gini', 'ovvoru child-ukkum size/14 × gini'], ['ippo varaikkum (kammi w, attribute, grouping)', 'kammi w vandha maathidum']],
    help: { problem: 'Try every binary split of the four Play Tennis attributes and find the one with the smallest weighted Gini.',
      formulas: [[R`G_{\text{split}} = \tfrac{|S_{yes}|}{14}G(S_{yes}) + \tfrac{|S_{no}|}{14}G(S_{no})`, L2s('score of one yes/no question', 'oru yes/no question score')]],
      symbols: [['left', L2s('values on the yes side', 'yes pakkam values'), '[Sunny, Rain]'], ['w', L2s('weighted Gini', 'weighted Gini'), '0.3571']],
      steps: [['Outlook groupings (3):', R`0.3937,\ 0.4571,\ 0.3571`], ['Temp groupings (3):', R`0.4429,\ 0.4500,\ 0.4583`], ['Humidity, Wind (1 each):', R`0.3673,\ 0.4286`], ['Smallest:', R`\{\text{Sunny, Rain}\} \text{ vs } \{\text{Overcast}\}:\ 0.3571`]],
      answer: 'Best: Outlook, Overcast vs {Sunny, Rain}; weighted Gini 0.3571, gain 0.1020.',
      tg: { problem: 'Naalu Play Tennis attributes-oda ella binary split-um try panni, weighted Gini kammi-aanadha kandupidinga.',
        steps: ['Outlook groupings (3):', 'Temp groupings (3):', 'Humidity, Wind (ovvonnum 1):', 'Kammi:'],
        answer: 'Best: Outlook, Overcast vs {Sunny, Rain}; weighted Gini 0.3571, gain 0.1020.' } } },

  { t: 'Gini, entropy and error curves (numpy + plot)', kind: 'Library: numpy and matplotlib',
    say: 'With <b>numpy</b> we compute the three impurity measures for 101 values of p at once, print a few of them, and draw them with <b>matplotlib</b>. Entropy is halved so that all three peak at 0.5. The first run loads the libraries (a few seconds).',
    say_tg: '<b>numpy</b> vechu 101 p values-ukkum moonu impurity measures-um ore nerathula kandupidichu, sila values print panni, <b>matplotlib</b>-la varaiyrom. Moonum 0.5-la peak aaga entropy-a paadhi aakkurom. First run-la libraries load aaga konjam seconds aagum.',
    code: `import numpy as np
import matplotlib.pyplot as plt

p = np.linspace(0, 1, 101)
gini = 2 * p * (1 - p)
q = np.clip(p, 1e-12, 1 - 1e-12)          # avoid log(0)
half_entropy = -(q * np.log2(q) + (1 - q) * np.log2(1 - q)) / 2
error = np.minimum(p, 1 - p)

for i in [10, 25, 50, 75, 90]:
    print(f"p = {p[i]:.2f}: error = {error[i]:.4f}, Gini = {gini[i]:.4f}, half entropy = {half_entropy[i]:.4f}")
print("Gini is largest at p =", p[np.argmax(gini)], "with value", gini.max())
print("error <= Gini <= half entropy everywhere:", bool(np.all(error <= gini + 1e-12) and np.all(gini <= half_entropy + 1e-12)))

plt.figure(figsize=(6, 3.5))
plt.plot(p, gini, label="Gini 2p(1-p)", linewidth=3)
plt.plot(p, half_entropy, "--", label="entropy / 2")
plt.plot(p, error, label="misclassification error")
plt.xlabel("p = share of Yes")
plt.ylabel("impurity")
plt.legend()
plt.show()`,
    vars: [['p', '101 values from 0 to 1', '<code>np.linspace(0, 1, 101)</code>', 'share of Yes'], ['gini', 'Gini for every p', '<code>2 * p * (1 - p)</code>, element by element', 'G(p) = 2p(1 − p)'], ['q', 'p moved slightly away from 0 and 1', '<code>np.clip</code>, so log2 never sees 0', '0·log 0 = 0'], ['half_entropy', 'entropy ÷ 2 for every p', 'the entropy formula, then / 2', '½ H(p)'], ['error', 'misclassification error for every p', '<code>np.minimum(p, 1 - p)</code>', '1 − max p<sub>i</sub>']],
    vars_tg: [['0 to 1 varaikkum 101 values', '<code>np.linspace(0, 1, 101)</code>'], ['ovvoru p-kkum Gini', '<code>2 * p * (1 - p)</code>, element by element'], ['0, 1-la irundhu konjam thalli vecha p', '<code>np.clip</code>, so log2-ku 0 varaadhu'], ['ovvoru p-kkum entropy ÷ 2', 'entropy formula, appuram / 2'], ['ovvoru p-kkum misclassification error', '<code>np.minimum(p, 1 - p)</code>']],
    help: { problem: 'Compare Gini, half entropy and misclassification error for two classes, and find where the Gini is largest.',
      formulas: [[R`G = 2p(1-p),\quad \tfrac12H = -\tfrac12\big(p\log_2 p + (1-p)\log_2(1-p)\big),\quad E = \min(p, 1-p)`, L2s('the three curves', 'moonu curves')]],
      symbols: [['p', L2s('share of Yes', 'Yes share'), '0 … 1']],
      steps: [['p = 0.10:', R`E = 0.1,\ G = 0.18,\ \tfrac12H = 0.2345`], ['p = 0.25:', R`E = 0.25,\ G = 0.375,\ \tfrac12H = 0.4056`], ['p = 0.50:', R`E = G = \tfrac12H = 0.5`], ['Maximum of G:', R`G'(p) = 2 - 4p = 0 \Rightarrow p = 0.5,\ G = 0.5`]],
      answer: 'error ≤ Gini ≤ half entropy; all three peak at p = 0.5 with value 0.5.',
      tg: { problem: 'Rendu classes-ku Gini, half entropy, misclassification error compare panni, Gini enga maximum nu kandupidinga.',
        steps: ['p = 0.10:', 'p = 0.25:', 'p = 0.50:', 'G-oda maximum:'],
        answer: 'error ≤ Gini ≤ half entropy; moonum p = 0.5-la 0.5 peak.' } } },

  { t: 'scikit-learn: Gini vs entropy, and a regression tree', kind: 'Library: pandas and scikit-learn',
    say: 'scikit-learn trees are <b>CART</b> trees. Features must be numbers, so <code>get_dummies</code> makes one 0/1 column per value (each column is a "value = v?" question). We fit <code>criterion="gini"</code> and <code>"entropy"</code>, print both trees with <code>export_text</code>, then fit a <b>DecisionTreeRegressor</b> on hours → marks. The first run loads scikit-learn (several seconds).',
    say_tg: 'scikit-learn trees <b>CART</b> trees dhaan. Features numbers-aa irukkanum, so <code>get_dummies</code> ovvoru value-kkum oru 0/1 column podum (ovvoru column-um "value = v?" question). <code>criterion="gini"</code>, <code>"entropy"</code> rendaiyum fit panni <code>export_text</code>-la print pannrom; appuram hours → marks-ku <b>DecisionTreeRegressor</b>. First run-la scikit-learn load aaga konjam seconds aagum.',
    code: `import pandas as pd
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor, export_text

${PY_DATA}

X = pd.get_dummies(data.drop(columns="Play"), dtype=int)   # one 0/1 column per value
y = data["Play"]

for crit in ["gini", "entropy"]:
    model = DecisionTreeClassifier(criterion=crit, max_depth=2, random_state=0)
    model.fit(X, y)
    print("criterion =", crit, "| root impurity =", round(model.tree_.impurity[0], 4))
    print(export_text(model, feature_names=list(X.columns)))

hours = [[1], [2], [3], [4], [5], [6]]
marks = [40, 45, 50, 70, 75, 80]
reg = DecisionTreeRegressor(max_depth=1)     # criterion="squared_error"
reg.fit(hours, marks)
print(export_text(reg, feature_names=["hours"]))
print("Predicted marks for 2.5 h and 5 h:", reg.predict([[2.5], [5]]))`,
    vars: [['data', 'the Play Tennis table', 'a pandas DataFrame written in the code', 'the 14 days'], ['X', 'one 0/1 column per attribute value', '<code>pd.get_dummies</code>', 'e.g. Outlook_Overcast'], ['y', 'the class labels', 'the Play column', '9 Yes, 5 No'], ['model', 'a CART classifier', '<code>DecisionTreeClassifier(criterion=crit)</code>', 'root impurity 0.4592 (gini) / 0.9403 (entropy)'], ['reg', 'a CART regression tree of depth 1', '<code>DecisionTreeRegressor(max_depth=1)</code>', 'hours ≤ 3.5 → 45, else 75']],
    vars_tg: [['Play Tennis table', 'code-la ezhudhuna pandas DataFrame'], ['ovvoru attribute value-kkum oru 0/1 column', '<code>pd.get_dummies</code>'], ['class labels', 'Play column'], ['oru CART classifier', '<code>DecisionTreeClassifier(criterion=crit)</code>'], ['depth 1 CART regression tree', '<code>DecisionTreeRegressor(max_depth=1)</code>']],
    help: { problem: 'Fit CART classifiers with Gini and with entropy on Play Tennis and compare the trees; fit a regression tree on hours → marks.',
      formulas: [[R`G(\text{root}) = 0.4592,\quad H(\text{root}) = 0.9403`, L2s('the root impurities scikit-learn reports', 'scikit-learn kaattura root impurities')], [R`\hat y_{\text{leaf}} = \bar y_{\text{leaf}}`, L2s('regression leaf value', 'regression leaf value')]],
      symbols: [['Outlook_Overcast', L2s('1 if the day is Overcast, else 0', 'Overcast-na 1, illa-na 0'), '"Outlook = Overcast?"'], ['max_depth', L2s('largest number of questions on a path', 'oru path-la max questions'), '2']],
      steps: [['Root question (both criteria):', R`\text{Outlook\_Overcast} \le 0.5 \;\Leftrightarrow\; \text{Outlook} \ne \text{Overcast}`], ['Second question in the not-Overcast branch [5, 5]:', R`\text{Humidity\_Normal} \le 0.5`], ['Regression split and leaves:', R`\text{hours} \le 3.5:\ 45,\quad \text{else } 75`], ['Predictions:', R`\hat y(2.5) = 45,\quad \hat y(5) = 75`]],
      answer: 'Both criteria give the same depth-2 tree here (Outlook = Overcast?, then Humidity); the regressor splits at 3.5 hours with leaves 45 and 75.',
      tg: { problem: 'Play Tennis-la Gini-um entropy-um vechu CART classifiers fit panni trees-a compare pannunga; hours → marks-ku regression tree fit pannunga.',
        steps: ['Root question (rendu criteria-kkum):', 'Not-Overcast branch [5, 5]-la rendaavadhu question:', 'Regression split, leaves:', 'Predictions:'],
        answer: 'Inga rendu criteria-um ore depth-2 tree kudukkudhu (Outlook = Overcast?, appuram Humidity); regressor 3.5 hours-la split, leaves 45, 75.' } } },

  { t: 'Real world: the best income threshold for loans', kind: 'Data typed by the user',
    say: 'A bank types its past applicants: <b>monthly income</b> (thousand ₹) and whether the loan was approved. The program sorts them, tries every midpoint threshold "income ≤ t?", prints the weighted Gini of each, and reports the best question. Change a row in the Input box and run again.',
    say_tg: 'Oru bank pazhaya applicants-a type pannudhu: <b>monthly income</b> (aayiram ₹), loan approve aachaa. Program sort panni, ovvoru midpoint threshold "income ≤ t?"-um try panni, ovvonnoda weighted Gini print panni, best question-a sollum. Input box-la oru row maathi thirumba run pannunga.',
    table: `<table class="t"><tr><th>Income</th>${INC.map(x => `<td>${x}</td>`).join('')}</tr><tr><th>Approved</th>${INCL.map(x => `<td>${x}</td>`).join('')}</tr></table>`,
    input: '8\n15 No\n20 No\n25 No\n30 No\n40 Yes\n50 No\n60 Yes\n80 Yes',
    code: `def gini(labels):
    g = 1
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        g = g - p ** 2
    return g

n = int(input("Number of applicants: "))
rows = []
for i in range(n):
    income, label = input().split()
    rows.append((float(income), label))
rows.sort()

xs = [r[0] for r in rows]
labels = [r[1] for r in rows]
print(f"Gini of all applicants = {gini(labels):.4f}")
best = None
for i in range(n - 1):
    if xs[i] == xs[i + 1]:
        continue
    t = (xs[i] + xs[i + 1]) / 2
    left, right = labels[:i + 1], labels[i + 1:]
    w = len(left) / n * gini(left) + len(right) / n * gini(right)
    print(f"income <= {t:5.1f}: weighted Gini = {w:.4f}")
    if best is None or w < best[0]:
        best = (w, t)
print(f"Ask: income <= {best[1]}?  (weighted Gini {best[0]:.4f}, gain {gini(labels) - best[0]:.4f})")`,
    vars: [['n', 'the number of applicants', 'first input line: <code>int(input())</code>', '8'], ['rows', 'list of (income, label), sorted by income', 'n input lines, then <code>rows.sort()</code>', 'the table'], ['t', 'the threshold tried now', 'midpoint of two neighbouring incomes', '17.5, 22.5, …, 70'], ['left, right', 'labels with income ≤ t and &gt; t', 'list slicing at position i + 1', '[0 Yes, 4 No] and [3, 1] at t = 35'], ['w', 'weighted Gini of "income ≤ t?"', 'size/n × gini for each side', '0.1875 at t = 35'], ['best', '(smallest w, its threshold)', 'replaced when a smaller w appears', '(0.1875, 35.0)']],
    vars_tg: [['applicants ennikkai', 'first input line: <code>int(input())</code>'], ['(income, label) list, income-aal sort', 'n input lines, appuram <code>rows.sort()</code>'], ['ippo try panra threshold', 'pakkathu pakkathu incomes-oda midpoint'], ['income ≤ t, &gt; t labels', 'position i + 1-la list slicing'], ['"income ≤ t?"-oda weighted Gini', 'ovvoru pakkathukkum size/n × gini'], ['(kammi w, adhoda threshold)', 'kammi w vandha maathidum']],
    help: { problem: '8 applicants (income, approved). Find the threshold t for "income ≤ t?" with the smallest weighted Gini.',
      formulas: [[R`t_i = \tfrac{x_{(i)} + x_{(i+1)}}{2}`, L2s('midpoint thresholds', 'midpoint thresholds')], [R`G_{\text{split}} = \tfrac{|L|}{n}G(L) + \tfrac{|R|}{n}G(R)`, L2s('score of each threshold', 'ovvoru threshold score')]],
      symbols: [['xs', L2s('sorted incomes', 'sort panna incomes'), '15 … 80'], ['t', L2s('threshold', 'threshold'), '35']],
      steps: [['Root [3 Yes, 5 No]:', R`G = 0.4688`], ['t = 27.5: [0, 3] | [3, 2]:', R`\tfrac38(0) + \tfrac58(0.48) = 0.3`], ['t = 35: [0, 4] | [3, 1]:', R`\tfrac48(0) + \tfrac48(0.375) = 0.1875`], ['t = 55: [1, 5] | [2, 0]:', R`\tfrac68(0.2778) + 0 = 0.2083`], ['Best and gain:', R`t = 35,\ \Delta G = 0.4688 - 0.1875 = 0.28125`]],
      answer: 'Ask "income ≤ 35?": weighted Gini 0.1875, gain 0.2812.',
      tg: { problem: '8 applicants (income, approved). "income ≤ t?"-ku weighted Gini kammi-aana threshold t kandupidinga.',
        steps: ['Root [3 Yes, 5 No]:', 't = 27.5: [0, 3] | [3, 2]:', 't = 35: [0, 4] | [3, 1]:', 't = 55: [1, 5] | [2, 0]:', 'Best, gain:'],
        answer: '"income ≤ 35?" kelunga: weighted Gini 0.1875, gain 0.2812.' } } },
];
/* ---------- Practice ---------- */
const PREDICT = [
  { lv: 'b', code: `p = 0.5
print(round(1 - p**2 - (1 - p)**2, 2))`, opts: ['0.5', '0.25', '1.0'], ans: '0.5',
    why: '1 − 0.25 − 0.25 = 0.5: a half-and-half node has the largest two-class Gini.', why_tg: '1 − 0.25 − 0.25 = 0.5: half-half node-ku rendu classes-la periya Gini.' },
  { lv: 'b', code: `${GINI_PY}

print(gini([4, 0]))`, opts: ['0.0', '1.0', '0.5'], ans: '0.0',
    why: 'p = 1.0 for the first class, so g = 1 − 1 = 0.0; the second class has p = 0.0 and subtracts 0. A pure node has Gini 0.', why_tg: 'First class-ku p = 1.0, so g = 1 − 1 = 0.0; second class p = 0.0, 0 dhaan subtract. Pure node Gini 0.' },
  { lv: 'b', code: `${GINI_PY}

print(round(gini([2, 2, 2]), 3))`, opts: ['0.667', '0.333', '0.5'], ans: '0.667',
    why: 'Each p = 1/3, so g = 1 − 3 × (1/9) = 2/3 = 0.667, the maximum 1 − 1/c for 3 classes.', why_tg: 'Ovvoru p = 1/3, so g = 1 − 3 × (1/9) = 2/3 = 0.667 — 3 classes-ku maximum 1 − 1/c.' },
  { lv: 'a', code: `sizes = [4, 6]
ginis = [0.0, 0.5]
n = sum(sizes)
w = 0
for s, g in zip(sizes, ginis):
    w = w + s / n * g
print(w)`, opts: ['0.3', '0.25', '0.5'], ans: '0.3',
    why: 'Weighted Gini = 4/10 × 0 + 6/10 × 0.5 = 0 + 0.3 = 0.3. A plain average would give 0.25 (wrong).', why_tg: 'Weighted Gini = 4/10 × 0 + 6/10 × 0.5 = 0 + 0.3 = 0.3. Plain average-na 0.25 varum (thappu).' },
  { lv: 'a', code: `xs = [15, 20, 25, 30]
ts = [(xs[i] + xs[i + 1]) / 2 for i in range(len(xs) - 1)]
print(ts)`, opts: ['[17.5, 22.5, 27.5]', '[15, 20, 25, 30]', '[17.5, 22.5, 27.5, 30.0]'], ans: '[17.5, 22.5, 27.5]',
    why: 'Thresholds are the midpoints of neighbouring sorted values: 4 values give 3 thresholds, and / always gives floats.', why_tg: 'Thresholds = pakkathu pakkathu sorted values midpoints: 4 values-ku 3 thresholds; / eppovum float kudukkum.' },
];

const NUMERIC = [
  { lv: 'b', q: `A node has <b>9 Yes</b> and <b>5 No</b>. Find its Gini index.`, ans: 0.4592, tol: 0.0015, unit: '', hint: 'G = 1 − (9/14)² − (5/14)². With counts: 1 − (81 + 25)/196.',
    trap: v => Math.abs(v - 0.5408) < 0.002 ? 'That is Σp², the chance of the SAME class. Gini is 1 minus it.' : '',
    steps: [['Squares.', R`\left(\tfrac{9}{14}\right)^2 = 0.4133,\quad \left(\tfrac{5}{14}\right)^2 = 0.1276`], ['Subtract from 1.', R`G = 1 - 0.5408 = 0.4592`]], answer: '0.459',
    tg: { q: `Oru node-la <b>9 Yes</b>, <b>5 No</b>. Adhoda Gini index kandupidinga.`, hint: 'G = 1 − (9/14)² − (5/14)². Counts-la: 1 − (81 + 25)/196.', steps: ['Squares.', '1-la irundhu subtract.'], answer: '0.459', trap: 'Adhu Σp², SAME class chance. Gini = 1 − adhu.' } },
  { lv: 'b', q: `A node has <b>7 Yes</b> and <b>1 No</b>. Find its Gini index.`, ans: 0.21875, tol: 0.0015, unit: '', hint: 'p = 7/8 and 1/8. G = 1 − 49/64 − 1/64.',
    steps: [['Squares.', R`\tfrac{49}{64} = 0.7656,\quad \tfrac{1}{64} = 0.0156`], ['Gini.', R`G = 1 - \tfrac{50}{64} = \tfrac{14}{64} = 0.2188`], ['Check with 2p(1 − p).', R`2 \times \tfrac78 \times \tfrac18 = \tfrac{14}{64}\ \checkmark`]], answer: '0.219',
    tg: { q: `Oru node-la <b>7 Yes</b>, <b>1 No</b>. Gini index kandupidinga.`, hint: 'p = 7/8, 1/8. G = 1 − 49/64 − 1/64.', steps: ['Squares.', 'Gini.', '2p(1 − p) vechu check.'], answer: '0.219' } },
  { lv: 'b', q: `What is the <b>largest possible Gini index</b> of a node with <b>4 classes</b>?`, ans: 0.75, tol: 0.001, unit: '', hint: 'All classes equal: G = 1 − 1/c.',
    trap: v => Math.abs(v - 0.5) < 0.002 ? '0.5 is the maximum for 2 classes. With 4 classes use 1 − 1/4.' : '',
    steps: [['Equal classes.', R`p_i = \tfrac14`], ['Gini.', R`G = 1 - 4 \times \tfrac{1}{16} = 1 - \tfrac14 = 0.75`]], answer: '0.75',
    tg: { q: `<b>4 classes</b> irukura node-ku <b>mudinja periya Gini index</b> enna?`, hint: 'Ella classes-um equal: G = 1 − 1/c.', steps: ['Equal classes.', 'Gini.'], answer: '0.75', trap: '0.5 rendu classes-oda maximum. 4 classes-ku 1 − 1/4.' } },
  { lv: 'a', q: `Root [9 Yes, 5 No]. The question <b>Humidity = High?</b> gives yes-child <b>[3, 4]</b> and no-child <b>[6, 1]</b>. Find the <b>Gini gain</b>.`, ans: 0.0918, tol: 0.0015, unit: '', hint: 'G(root) = 0.4592. G([3,4]) = 24/49, G([6,1]) = 12/49. Both children have weight 7/14.',
    steps: [['Children.', R`G([3,4]) = 1 - \tfrac{9 + 16}{49} = 0.4898,\quad G([6,1]) = 1 - \tfrac{36 + 1}{49} = 0.2449`], ['Weighted Gini.', R`\tfrac{7}{14}(0.4898) + \tfrac{7}{14}(0.2449) = 0.3673`], ['Gain.', R`0.4592 - 0.3673 = 0.0918`]], answer: '0.092',
    tg: { q: `Root [9 Yes, 5 No]. <b>Humidity = High?</b> question yes-child <b>[3, 4]</b>, no-child <b>[6, 1]</b> kudukkudhu. <b>Gini gain</b> kandupidinga.`, hint: 'G(root) = 0.4592. G([3,4]) = 24/49, G([6,1]) = 12/49. Rendu children weight-um 7/14.', steps: ['Children.', 'Weighted Gini.', 'Gain.'], answer: '0.092' } },
  { lv: 'a', q: `Marks of 6 students: <b>40, 45, 50, 70, 75, 80</b> (sorted by hours 1 to 6). A regression tree splits at <b>hours ≤ 3.5</b>. Find the <b>variance (MSE) reduction</b>.`, ans: 225, tol: 0.5, unit: '', hint: 'Parent mean 60, MSE = 1450/6. Each child has 3 values around 45 or 75 with MSE 50/3.',
    steps: [['Parent.', R`\bar y = 60,\quad \text{MSE} = \tfrac{1450}{6} = 241.67`], ['Children.', R`\bar y_L = 45,\ \bar y_R = 75,\quad \text{MSE}_L = \text{MSE}_R = \tfrac{25 + 0 + 25}{3} = 16.67`], ['Weighted.', R`\tfrac36(16.67) + \tfrac36(16.67) = 16.67`], ['Reduction.', R`241.67 - 16.67 = 225`]], answer: '225',
    tg: { q: `6 students marks: <b>40, 45, 50, 70, 75, 80</b> (hours 1 to 6 order-la). Regression tree <b>hours ≤ 3.5</b>-la split pannudhu. <b>Variance (MSE) reduction</b> kandupidinga.`, hint: 'Parent mean 60, MSE = 1450/6. Ovvoru child-um 3 values, 45 illa 75 sutthi, MSE 50/3.', steps: ['Parent.', 'Children.', 'Weighted.', 'Reduction.'], answer: '225' } },
  { lv: 'a', q: `A categorical attribute <b>City</b> has <b>5 values</b>. How many different binary splits (groupings into two non-empty sets) does CART try?`, ans: 15, tol: 0, unit: 'splits', hint: '2^(k−1) − 1.',
    trap: v => v === 32 || v === 31 ? 'Each question is counted twice that way (left/right swap) or "all vs none" is included. Use 2^(k−1) − 1.' : v === 30 ? 'Swapping the two sides gives the same question: divide by 2 before subtracting.' : '',
    steps: [['Each value goes left or right.', R`2^5 = 32`], ['Swap left/right = same question; drop "all on one side".', R`\tfrac{32}{2} - 1 = 2^{4} - 1 = 15`]], answer: '15',
    tg: { q: `Oru categorical attribute <b>City</b>-ku <b>5 values</b>. CART evlo vera vera binary splits (rendu non-empty sets-aa groupings) try pannum?`, hint: '2^(k−1) − 1.', steps: ['Ovvoru value-um left illa right.', 'Left/right swap = same question; "ellam ore pakkam" remove.'], answer: '15', trap: 'Appadi ennuna ovvoru question-um rendu thadava (left/right swap), illa "ellam vs onnum illa" serndhudum. 2^(k−1) − 1 use pannunga.' } },
];

const FILL = [
  { lv: 'b', t: 'Gini of [6 Yes, 2 No]', q: 'A node has <b>6 Yes</b> and <b>2 No</b>. Find its Gini index, one step at a time (4 decimal places).',
    steps: [{ l: 'Fraction of Yes:', pre: R`p_{yes} = \tfrac{6}{8} =`, ans: 0.75, hint: 'Yes count ÷ total = 6 ÷ 8.' },
      { l: 'Fraction of No:', pre: R`p_{no} = \tfrac{2}{8} =`, ans: 0.25, hint: 'No count ÷ total = 2 ÷ 8.' },
      { l: 'Square of the Yes fraction:', pre: R`p_{yes}^2 = 0.75^2 =`, ans: 0.5625, hint: '0.75 × 0.75.' },
      { l: 'Square of the No fraction:', pre: R`p_{no}^2 = 0.25^2 =`, ans: 0.0625, hint: '0.25 × 0.25.' },
      { l: 'Gini:', pre: R`G = 1 - 0.5625 - 0.0625 =`, ans: 0.375, hint: '1 minus both squares.' }],
    answer: 'G([6, 2]) = 0.375.',
    tg: { t: '[6 Yes, 2 No]-oda Gini', q: 'Oru node-la <b>6 Yes</b>, <b>2 No</b>. Gini index-a step by step kandupidinga (4 decimal places).',
      steps: ['Yes fraction:', 'No fraction:', 'Yes fraction square:', 'No fraction square:', 'Gini:'],
      hints: ['Yes count ÷ total = 6 ÷ 8.', 'No count ÷ total = 2 ÷ 8.', '0.75 × 0.75.', '0.25 × 0.25.', '1 − rendu squares.'], answer: 'G([6, 2]) = 0.375.' } },
  { lv: 'a', t: 'Gini gain of Humidity = High?', q: 'Root [9 Yes, 5 No], G = 0.4592. <b>Humidity = High?</b> gives yes [3, 4] and no [6, 1]. Find the gain.',
    steps: [{ l: 'Gini of the yes-child [3, 4]:', pre: R`1 - \tfrac{9 + 16}{49} =`, ans: 0.4898, tol: 0.001, hint: '25/49 = 0.5102; 1 − 0.5102.' },
      { l: 'Gini of the no-child [6, 1]:', pre: R`1 - \tfrac{36 + 1}{49} =`, ans: 0.2449, tol: 0.001, hint: '37/49 = 0.7551; 1 − 0.7551.' },
      { l: 'Weighted Gini:', pre: R`\tfrac{7}{14}(0.4898) + \tfrac{7}{14}(0.2449) =`, ans: 0.3673, tol: 0.001, hint: 'Both weights are 0.5.' },
      { l: 'Gini gain:', pre: R`0.4592 - 0.3673 =`, ans: 0.0918, tol: 0.001, hint: 'Before − after.' }],
    answer: 'Gini gain = 0.092 (second best after Outlook = Overcast?, 0.102).',
    tg: { t: 'Humidity = High?-oda Gini gain', q: 'Root [9 Yes, 5 No], G = 0.4592. <b>Humidity = High?</b> yes [3, 4], no [6, 1] kudukkum. Gain kandupidinga.',
      steps: ['Yes-child [3, 4] Gini:', 'No-child [6, 1] Gini:', 'Weighted Gini:', 'Gini gain:'],
      hints: ['25/49 = 0.5102; 1 − 0.5102.', '37/49 = 0.7551; 1 − 0.7551.', 'Rendu weights-um 0.5.', 'Munnaadi − appuram.'], answer: 'Gini gain = 0.092 (Outlook = Overcast? (0.102)-ku appuram rendaavadhu).' } },
  { lv: 'a', t: 'A regression split at 2.5 hours', q: 'Marks 40, 45 | 50, 70, 75, 80 (split hours ≤ 2.5). Parent MSE = 241.67. Find the variance reduction.',
    steps: [{ l: 'Left mean:', pre: R`\bar y_L = \tfrac{40 + 45}{2} =`, ans: 42.5, hint: 'Add and divide by 2.' },
      { l: 'Right mean:', pre: R`\bar y_R = \tfrac{50 + 70 + 75 + 80}{4} =`, ans: 68.75, hint: '275 ÷ 4.' },
      { l: 'Left MSE:', pre: R`\tfrac{2.5^2 + 2.5^2}{2} =`, ans: 6.25, hint: 'Each value is 2.5 from the mean.' },
      { l: 'Right MSE:', pre: R`\tfrac{18.75^2 + 1.25^2 + 6.25^2 + 11.25^2}{4} =`, ans: 129.6875, tol: 0.05, hint: '(351.5625 + 1.5625 + 39.0625 + 126.5625) ÷ 4.' },
      { l: 'Weighted MSE:', pre: R`\tfrac26(6.25) + \tfrac46(129.6875) =`, ans: 88.5417, tol: 0.05, hint: '2.0833 + 86.4583.' },
      { l: 'Reduction:', pre: R`241.6667 - 88.5417 =`, ans: 153.125, tol: 0.05, hint: 'Parent MSE − weighted MSE.' }],
    answer: 'Reduction = 153.1, less than 225 for the split at 3.5, so 3.5 is better.',
    tg: { t: '2.5 hours-la regression split', q: 'Marks 40, 45 | 50, 70, 75, 80 (split hours ≤ 2.5). Parent MSE = 241.67. Variance reduction kandupidinga.',
      steps: ['Left mean:', 'Right mean:', 'Left MSE:', 'Right MSE:', 'Weighted MSE:', 'Reduction:'],
      hints: ['Add panni 2-aal divide.', '275 ÷ 4.', 'Ovvoru value-um mean-la irundhu 2.5 dhooram.', '(351.5625 + 1.5625 + 39.0625 + 126.5625) ÷ 4.', '2.0833 + 86.4583.', 'Parent MSE − weighted MSE.'], answer: 'Reduction = 153.1, 3.5 split-oda 225-a vida kammi, so 3.5 dhaan better.' } },
];

/* ---------- Try it yourself ---------- */
const CART_HEAD = `names = ["Outlook", "Temp", "Humidity", "Wind"]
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
]

def gini(labels):
    g = 1
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        g = g - p ** 2
    return g

def groupings(values):
    first, rest = values[0], values[1:]
    out = []
    for mask in range(2 ** len(rest)):
        left = [first] + [rest[i] for i in range(len(rest)) if mask >> i & 1]
        if len(left) < len(values):
            out.append(left)
    return out
`;
const CART_TAIL = `
def predict(tree, row):
    while isinstance(tree, dict):
        col = names.index(tree["attr"])
        tree = tree["yes"] if row[col] in tree["values"] else tree["no"]
    return tree

def show(tree, indent=""):
    if not isinstance(tree, dict):
        print(indent + "-> " + str(tree))
        return
    print(indent + tree["attr"] + " in " + str(tree["values"]) + "?")
    print(indent + "  yes:")
    show(tree["yes"], indent + "    ")
    print(indent + "  no:")
    show(tree["no"], indent + "    ")

tree = cart(rows, [0, 1, 2, 3])
show(tree)
print("Training accuracy:", sum(predict(tree, r) == r[-1] for r in rows), "/ 14")`;
const TRYIT = [
  { label: 'Basic', task: 'A node has 3 Yes and 1 No. The fractions are given. Write one line that stores the Gini index in <code>g</code>, so the program prints <code>Gini = 0.375</code>.',
    starter: `p_yes = 3 / 4
p_no = 1 / 4
# g = ...

print(f"Gini = {g:.3f}")`, input: '', tests: [['prints Gini = 0.375', /Gini\s*=\s*0\.375\b/], ['the variable g is 0.375', "isinstance(g, float) and abs(g - 0.375) < 1e-9"]],
    hint: 'g = 1 - p_yes ** 2 - p_no ** 2',
    sol: `p_yes = 3 / 4
p_no = 1 / 4
g = 1 - p_yes ** 2 - p_no ** 2
print(f"Gini = {g:.3f}")`,
    tg: { task: 'Oru node-la 3 Yes, 1 No. Fractions kuduthirukku. Gini index-a <code>g</code>-la store panra oru line ezhudhunga, appo program <code>Gini = 0.375</code> print pannum.', plan: 'Formula-va appadiye ezhudhunga: 1 − rendu squares. Python-la square = <code>** 2</code>.', hint: 'g = 1 - p_yes ** 2 - p_no ** 2' } },
  { label: 'Basic', task: 'Complete <code>gini(counts)</code> so it works for <b>any number of classes</b>. The checks call it with <code>[9, 5]</code>, <code>[4, 0]</code> and <code>[1, 1, 1]</code>.',
    starter: `def gini(counts):
    total = sum(counts)
    g = 1
    # subtract p ** 2 for every class

    return g

print(gini([9, 5]))`, input: '', tests: [['gini([9, 5]) is 0.459', 'abs(gini([9, 5]) - 0.4592) < 0.001'], ['gini([4, 0]) is 0 (pure)', 'abs(gini([4, 0])) < 1e-12'], ['gini([1, 1, 1]) is 2/3 (3 equal classes)', 'abs(gini([1, 1, 1]) - 2 / 3) < 1e-9']],
    hint: 'for c in counts: → p = c / total → g = g - p ** 2',
    sol: `${GINI_PY}

print(gini([9, 5]))`,
    tg: { task: '<code>gini(counts)</code>-a complete pannunga — <b>endha number of classes</b>-ukkum work aaganum. Checks <code>[9, 5]</code>, <code>[4, 0]</code>, <code>[1, 1, 1]</code>-oda call pannum.', plan: 'Ovvoru count-ukkum loop → p = c / total → g-la irundhu p ** 2 subtract.', hint: 'for c in counts: → p = c / total → g = g - p ** 2' } },
  { label: 'Challenge', task: 'Write <code>weighted_gini(groups)</code> (each group is a list of class counts) and <code>gini_gain(parent, groups)</code>. The checks use Outlook = Overcast? (0.3571), Humidity = High? (gain 0.0918) and a perfect split (gain 0.5).',
    starter: `${GINI_PY}

def weighted_gini(groups):
    # sum over the groups of (group size / n) * gini(group)
    pass

def gini_gain(parent, groups):
    # gini before - weighted gini after
    pass

print(weighted_gini([[4, 0], [5, 5]]))`, input: '',
    tests: [['weighted_gini([[4,0],[5,5]]) = 0.3571', "isinstance(weighted_gini([[4, 0], [5, 5]]), float) and abs(weighted_gini([[4, 0], [5, 5]]) - 0.3571) < 0.001"], ['gini_gain([9,5], [[3,4],[6,1]]) = 0.0918', "isinstance(gini_gain([9, 5], [[3, 4], [6, 1]]), float) and abs(gini_gain([9, 5], [[3, 4], [6, 1]]) - 0.0918) < 0.001"], ['perfect split: gini_gain([4,4], [[4,0],[0,4]]) = 0.5', "isinstance(gini_gain([4, 4], [[4, 0], [0, 4]]), float) and abs(gini_gain([4, 4], [[4, 0], [0, 4]]) - 0.5) < 1e-9"]],
    hint: 'n = sum(sum(grp) for grp in groups); w = 0; for grp in groups: w = w + sum(grp) / n * gini(grp); return w.  gini_gain: return gini(parent) - weighted_gini(groups)',
    sol: `${GINI_PY}

${WG_PY}

def gini_gain(parent, groups):
    return gini(parent) - weighted_gini(groups)

print(weighted_gini([[4, 0], [5, 5]]))`,
    tg: { task: '<code>weighted_gini(groups)</code> (ovvoru group-um class counts list), <code>gini_gain(parent, groups)</code> ezhudhunga. Checks Outlook = Overcast? (0.3571), Humidity = High? (gain 0.0918), perfect split (gain 0.5) use pannum.', plan: 'n = ella groups size sum. w = 0; ovvoru group-ukkum w-la (size ÷ n) × gini add. Gain = gini(parent) − weighted_gini(groups).', hint: 'n = sum(sum(grp) for grp in groups); w = 0; for grp in groups: w = w + sum(grp) / n * gini(grp); return w.  gini_gain: return gini(parent) - weighted_gini(groups)' } },
  { label: 'Challenge', task: 'Write <code>best_threshold(xs, labels)</code> for a numeric attribute: sort the pairs, try every midpoint t, and return <code>(t, weighted Gini)</code> of the best "x ≤ t?". Checks: the loan data gives <code>(35.0, 0.1875)</code>; unsorted data <code>[4, 1, 3, 2]</code> with <code>B A B A</code> gives <code>(2.5, 0.0)</code>.',
    starter: `def gini(labels):
    g = 1
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        g = g - p ** 2
    return g

def best_threshold(xs, labels):
    # 1. sort the (x, label) pairs by x
    # 2. for every pair of neighbours: t = midpoint, left = labels up to i, right = the rest
    # 3. keep the t with the smallest weighted Gini
    return (None, None)

print(best_threshold([15, 20, 25, 30, 40, 50, 60, 80], ["No", "No", "No", "No", "Yes", "No", "Yes", "Yes"]))`, input: '',
    tests: [['loan data: t = 35.0, weighted Gini 0.1875', "isinstance(best_threshold([15, 20, 25, 30, 40, 50, 60, 80], ['No', 'No', 'No', 'No', 'Yes', 'No', 'Yes', 'Yes']), tuple) and best_threshold([15, 20, 25, 30, 40, 50, 60, 80], ['No', 'No', 'No', 'No', 'Yes', 'No', 'Yes', 'Yes'])[0] == 35.0 and abs(best_threshold([15, 20, 25, 30, 40, 50, 60, 80], ['No', 'No', 'No', 'No', 'Yes', 'No', 'Yes', 'Yes'])[1] - 0.1875) < 1e-9"],
      ['unsorted data [4, 1, 3, 2]: t = 2.5, weighted Gini 0', "isinstance(best_threshold([4, 1, 3, 2], ['B', 'A', 'B', 'A']), tuple) and best_threshold([4, 1, 3, 2], ['B', 'A', 'B', 'A'])[0] == 2.5 and abs(best_threshold([4, 1, 3, 2], ['B', 'A', 'B', 'A'])[1]) < 1e-12"]],
    hint: 'pairs = sorted(zip(xs, labels)); xs = [a for a, b in pairs]; labs = [b for a, b in pairs]; loop i in range(len(xs) - 1): t = (xs[i] + xs[i + 1]) / 2; left = labs[:i + 1]; right = labs[i + 1:]; w = len(left) / n * gini(left) + len(right) / n * gini(right).',
    sol: `def gini(labels):
    g = 1
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        g = g - p ** 2
    return g

def best_threshold(xs, labels):
    pairs = sorted(zip(xs, labels))
    xs = [a for a, b in pairs]
    labs = [b for a, b in pairs]
    n = len(xs)
    best = None
    for i in range(n - 1):
        if xs[i] == xs[i + 1]:
            continue
        t = (xs[i] + xs[i + 1]) / 2
        left, right = labs[:i + 1], labs[i + 1:]
        w = len(left) / n * gini(left) + len(right) / n * gini(right)
        if best is None or w < best[1]:
            best = (t, w)
    return best

print(best_threshold([15, 20, 25, 30, 40, 50, 60, 80], ["No", "No", "No", "No", "Yes", "No", "Yes", "Yes"]))`,
    tg: { task: 'Numeric attribute-ku <code>best_threshold(xs, labels)</code> ezhudhunga: pairs-a sort panni, ovvoru midpoint t-um try panni, best "x ≤ t?"-oda <code>(t, weighted Gini)</code> return pannunga. Checks: loan data <code>(35.0, 0.1875)</code>; sort aagaadha <code>[4, 1, 3, 2]</code>, <code>B A B A</code> → <code>(2.5, 0.0)</code>.', plan: 'sorted(zip(...)) → rendu lists-aa piringa → ovvoru i-kkum midpoint, left / right slices → weighted Gini → kammi-aanadha vechukko.', hint: 'pairs = sorted(zip(xs, labels)); ovvoru i-kkum t = (xs[i] + xs[i + 1]) / 2; left = labs[:i + 1]; right = labs[i + 1:]; w = len(left) / n * gini(left) + len(right) / n * gini(right).' } },
  { label: 'Challenge', task: 'Regression: write <code>best_reg_split(xs, ys)</code> that returns <code>(t, weighted MSE)</code> of the best threshold, where MSE is the mean of (y − mean)². Checks: hours/marks give <code>(3.5, 16.67)</code>; <code>[1, 2, 3, 4]</code> with <code>[10, 10, 30, 50]</code> gives <code>(2.5, 50.0)</code>.',
    starter: `def mse(values):
    m = sum(values) / len(values)
    return sum((v - m) ** 2 for v in values) / len(values)

def best_reg_split(xs, ys):
    # same as best_threshold, but score = len(left)/n * mse(left) + len(right)/n * mse(right)
    return (None, None)

print(best_reg_split([1, 2, 3, 4, 5, 6], [40, 45, 50, 70, 75, 80]))`, input: '',
    tests: [['hours → marks: t = 3.5, weighted MSE 16.67', "isinstance(best_reg_split([1, 2, 3, 4, 5, 6], [40, 45, 50, 70, 75, 80]), tuple) and best_reg_split([1, 2, 3, 4, 5, 6], [40, 45, 50, 70, 75, 80])[0] == 3.5 and abs(best_reg_split([1, 2, 3, 4, 5, 6], [40, 45, 50, 70, 75, 80])[1] - 50 / 3) < 1e-6"],
      ['other data: t = 2.5, weighted MSE 50', "isinstance(best_reg_split([4, 3, 2, 1], [50, 30, 10, 10]), tuple) and best_reg_split([4, 3, 2, 1], [50, 30, 10, 10])[0] == 2.5 and abs(best_reg_split([4, 3, 2, 1], [50, 30, 10, 10])[1] - 50) < 1e-6"]],
    hint: 'pairs = sorted(zip(xs, ys)); for each i: t = midpoint; left = ys[:i + 1]; right = ys[i + 1:]; w = len(left) / n * mse(left) + len(right) / n * mse(right); keep the smallest.',
    sol: `def mse(values):
    m = sum(values) / len(values)
    return sum((v - m) ** 2 for v in values) / len(values)

def best_reg_split(xs, ys):
    pairs = sorted(zip(xs, ys))
    xs = [a for a, b in pairs]
    ys = [b for a, b in pairs]
    n = len(xs)
    best = None
    for i in range(n - 1):
        if xs[i] == xs[i + 1]:
            continue
        t = (xs[i] + xs[i + 1]) / 2
        left, right = ys[:i + 1], ys[i + 1:]
        w = len(left) / n * mse(left) + len(right) / n * mse(right)
        if best is None or w < best[1]:
            best = (t, w)
    return best

print(best_reg_split([1, 2, 3, 4, 5, 6], [40, 45, 50, 70, 75, 80]))`,
    tg: { task: 'Regression: best threshold-oda <code>(t, weighted MSE)</code> return panra <code>best_reg_split(xs, ys)</code> ezhudhunga; MSE = (y − mean)²-oda mean. Checks: hours/marks <code>(3.5, 16.67)</code>; <code>[1, 2, 3, 4]</code>, <code>[10, 10, 30, 50]</code> → <code>(2.5, 50.0)</code>.', plan: 'best_threshold maadhiriye, aana gini-ku badhila mse. Sort → midpoints → weighted MSE → kammi.', hint: 'pairs = sorted(zip(xs, ys)); ovvoru i-kkum t = midpoint; left = ys[:i + 1]; right = ys[i + 1:]; w = len(left) / n * mse(left) + len(right) / n * mse(right); kammi-aanadha vechukko.' } },
  { label: 'Real-world', title: 'House prices: where to cut?', story: 'An estate agent has 6 recent sales: <b>area</b> (sq. ft) and <b>price</b> (lakh ₹). A one-question regression tree ("area ≤ t?") should give a quick price guide for small and large flats.',
    table: `<table class="t"><tr><th>Area</th><td>600</td><td>800</td><td>1000</td><td>1200</td><td>1500</td><td>1800</td></tr><tr><th>Price</th><td>30</td><td>34</td><td>36</td><td>60</td><td>64</td><td>70</td></tr></table>`,
    task: 'Read <b>n</b>, then n lines <code>area price</code>. Find the threshold with the smallest weighted MSE and print <code>Split: area &lt;= …</code>, <code>Left mean = …</code> and <code>Right mean = …</code> (means with 2 decimals). (By hand: t = 1100, means 33.33 and 64.67.)',
    starter: `def mse(values):
    m = sum(values) / len(values)
    return sum((v - m) ** 2 for v in values) / len(values)

n = int(input())
pairs = []
for i in range(n):
    a, p = input().split()
    pairs.append((float(a), float(p)))
pairs.sort()
# try every midpoint, keep the best, then print the three lines

`, input: '6\n600 30\n800 34\n1000 36\n1200 60\n1500 64\n1800 70',
    tests: [['Given input: Split: area <= 1100', /Split:\s*area\s*<=\s*1100(\.0)?\b/], ['Given input: Left mean = 33.33', /Left mean\s*=\s*33\.33\b/], ['Given input: Right mean = 64.67', /Right mean\s*=\s*64\.67\b/], ['Other input (1 10 / 2 10 / 3 30 / 4 50): area <= 2.5, right mean 40.00', /area\s*<=\s*2\.5[\s\S]*Right mean\s*=\s*40\.00/, '4\n1 10\n2 10\n3 30\n4 50']],
    hint: 'xs = [a for a, p in pairs]; ys = [p for a, p in pairs]; loop over i, t = (xs[i] + xs[i + 1]) / 2, w = len(left) / n * mse(left) + len(right) / n * mse(right); keep (w, t, left, right) with the smallest w; print(f"Left mean = {sum(left) / len(left):.2f}").',
    sol: `def mse(values):
    m = sum(values) / len(values)
    return sum((v - m) ** 2 for v in values) / len(values)

n = int(input())
pairs = []
for i in range(n):
    a, p = input().split()
    pairs.append((float(a), float(p)))
pairs.sort()
xs = [a for a, p in pairs]
ys = [p for a, p in pairs]
best = None
for i in range(n - 1):
    t = (xs[i] + xs[i + 1]) / 2
    left, right = ys[:i + 1], ys[i + 1:]
    w = len(left) / n * mse(left) + len(right) / n * mse(right)
    if best is None or w < best[0]:
        best = (w, t, left, right)
w, t, left, right = best
print(f"Split: area <= {t}")
print(f"Left mean = {sum(left) / len(left):.2f}")
print(f"Right mean = {sum(right) / len(right):.2f}")`,
    tg: { story: 'Oru estate agent-kitta 6 recent sales: <b>area</b> (sq. ft), <b>price</b> (lakh ₹). Oru question regression tree ("area ≤ t?") chinna, periya flats-ku quick price guide kudukkanum.',
      task: '<b>n</b>, appuram n lines <code>area price</code> padinga. Weighted MSE kammi-aana threshold kandupidichu <code>Split: area &lt;= …</code>, <code>Left mean = …</code>, <code>Right mean = …</code> (means 2 decimals) print pannunga. (Kaila: t = 1100, means 33.33, 64.67.)',
      plan: 'Pairs sort aagirukku → xs, ys lists → ovvoru midpoint-ukkum weighted MSE → best (w, t, left, right) vechukko → moonu lines print.', hint: 'xs = [a for a, p in pairs]; ys = [p for a, p in pairs]; ovvoru i-kkum t = (xs[i] + xs[i + 1]) / 2, w = len(left) / n * mse(left) + len(right) / n * mse(right); kammi w irukura (w, t, left, right) vechukko; print(f"Left mean = {sum(left) / len(left):.2f}").' } },
  { label: 'Project', title: 'Grow the whole CART tree (Gini, binary splits)',
    story: 'This is how a CART library works inside. <code>gini</code> and <code>groupings</code> are given. Write <code>best_split</code> (try every grouping of every attribute, smallest weighted Gini) and <code>cart</code>, a function that <b>calls itself</b> on the yes-rows and the no-rows until every leaf is pure.',
    task: 'Complete <code>best_split(rows, cols)</code> → <code>(weighted Gini, col, left_values)</code> or <code>None</code>, and <code>cart(rows, cols)</code> → a leaf label or a dictionary <code>{"attr": …, "values": […], "yes": subtree, "no": subtree}</code>. The program then prints the tree and its training accuracy.',
    starter: `${CART_HEAD}
def best_split(rows, cols):
    # for every col, for every grouping of its sorted values:
    #   L = labels of rows whose value is in the grouping, R = the other labels
    #   w = len(L)/len(rows) * gini(L) + len(R)/len(rows) * gini(R)
    # return (w, col, grouping) with the smallest w, or None if no attribute can split
    return None

def cart(rows, cols):
    labels = [r[-1] for r in rows]
    # 1. pure group -> return the label (a leaf)
    # 2. best = best_split(rows, cols); if None -> return the most common label
    # 3. split rows into yes-rows and no-rows and call cart on each
    return "?"
${CART_TAIL}`,
    sol: `${CART_HEAD}
def best_split(rows, cols):
    best = None
    for col in cols:
        values = sorted(set(r[col] for r in rows))
        if len(values) < 2:
            continue
        for left in groupings(values):
            L = [r[-1] for r in rows if r[col] in left]
            R = [r[-1] for r in rows if r[col] not in left]
            w = len(L) / len(rows) * gini(L) + len(R) / len(rows) * gini(R)
            if best is None or w < best[0]:
                best = (w, col, left)
    return best

def cart(rows, cols):
    labels = [r[-1] for r in rows]
    if len(set(labels)) == 1:
        return labels[0]
    best = best_split(rows, cols)
    if best is None:
        return max(set(labels), key=labels.count)
    w, col, left = best
    yes = [r for r in rows if r[col] in left]
    no = [r for r in rows if r[col] not in left]
    return {"attr": names[col], "values": left, "yes": cart(yes, cols), "no": cart(no, cols)}
${CART_TAIL}`,
    input: '',
    tests: [['the root asks Outlook in [Overcast]?', "isinstance(tree, dict) and tree.get('attr') == 'Outlook' and tree.get('values') == ['Overcast']"],
      ['the yes branch (Overcast) is a pure leaf: Yes', "isinstance(tree, dict) and tree.get('yes') == 'Yes'"],
      ['the no branch asks Humidity next', "isinstance(tree, dict) and isinstance(tree.get('no'), dict) and tree['no'].get('attr') == 'Humidity'"],
      ['the tree classifies all 14 training days correctly', 'sum(predict(tree, r) == r[-1] for r in rows) == 14'],
      ['a pure set of rows gives a leaf', "cart([r for r in rows if r[0] == 'Overcast'], [0, 1, 2, 3]) == 'Yes'"],
      ['prints the tree', /Outlook in \['Overcast'\]\?/]],
    hint: 'best_split: two loops (col, then left in groupings(values)); keep (w, col, left) when w is smaller. cart: if len(set(labels)) == 1: return labels[0]; best = best_split(rows, cols); if best is None: return max(set(labels), key=labels.count); then yes / no row lists and return {"attr": names[col], "values": left, "yes": cart(yes, cols), "no": cart(no, cols)}.',
    tg: { story: 'CART library ulla epdi work aagudhu nu idhu dhaan. <code>gini</code>, <code>groupings</code> kuduthirukku. <code>best_split</code> (ovvoru attribute-oda ovvoru grouping-um try, weighted Gini kammi) ezhudhunga, appuram <code>cart</code> — yes-rows, no-rows mela <b>thannaiye call pannikkura</b> function, ovvoru leaf-um pure aagura varaikkum.',
      task: '<code>best_split(rows, cols)</code> → <code>(weighted Gini, col, left_values)</code> illa <code>None</code>, <code>cart(rows, cols)</code> → leaf label illa <code>{"attr": …, "values": […], "yes": subtree, "no": subtree}</code> dictionary — complete pannunga. Appuram program tree-um training accuracy-um print pannum.',
      plan: '(1) best_split: col loop → groupings loop → L, R labels → w → kammi-aanadha vechukko. (2) cart: pure-na label return; best None-na majority label; illa-na yes / no rows pirichu cart-a rendu thadava call (recursion).',
      hint: 'best_split: rendu loops (col, appuram groupings(values)-la left); w kammi-na (w, col, left) vechukko. cart: if len(set(labels)) == 1: return labels[0]; best = best_split(rows, cols); if best is None: return max(set(labels), key=labels.count); appuram yes / no row lists, return {"attr": names[col], "values": left, "yes": cart(yes, cols), "no": cart(no, cols)}.' } },

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'A question that moves one patient wins',
    story: 'The oxygen meter of the clinic is broken today, so the triage nurse must choose between three other yes/no questions for her 20 patients (10 admit A, 10 home H). "Older than 60?" gives [6 A, 4 H] and [4 A, 6 H]. "Fever?" gives [8, 2] and [2, 8]. "Came by ambulance?" sends 1 patient (A) to Yes and the other 19 [9 A, 10 H] to No. CART should ask "Fever?" first: its split Gini, 0.32, is the smallest. Run the code: it picks "Came by ambulance?", a question that leaves 19 of the 20 patients as mixed as before.',
    task: 'Make <code>split_gini(yes, no)</code> correct: given the class counts on each side, it returns the Gini of the yes/no split, as CART computes it. Change only the line that is wrong.',
    starter: `def gini(counts):
    n = sum(counts)
    return 1 - sum((c / n) ** 2 for c in counts)

def split_gini(yes, no):
    w = 0.5
    return w * gini(yes) + (1 - w) * gini(no)

questions = {"Older than 60?": ([6, 4], [4, 6]),
             "Fever?": ([8, 2], [2, 8]),
             "Came by ambulance?": ([1, 0], [9, 10])}
for q, (yes, no) in questions.items():
    print(f"{q:20} {split_gini(yes, no):.3f}")
best = min(questions, key=lambda q: split_gini(*questions[q]))
print("Ask first:", best)`, input: '',
    tests: [['Came by ambulance? ([1, 0] and [9, 10]) → 0.4737', '(lambda r: isinstance(r, (int, float)) and abs(r - 9 / 19) < 1e-9)(split_gini([1, 0], [9, 10]))'],
      ['the nurse asks Fever? first', "best == 'Fever?'"],
      ['other numbers: [3, 0] and [1, 4] → 0.2', '(lambda r: isinstance(r, (int, float)) and abs(r - 0.2) < 1e-9)(split_gini([3, 0], [1, 4]))'],
      ['three classes: [2, 2, 0] and [0, 0, 2] → 0.3333', '(lambda r: isinstance(r, (int, float)) and abs(r - 1 / 3) < 1e-9)(split_gini([2, 2, 0], [0, 0, 2]))']],
    hint: 'Should a side with 1 patient count as much as a side with 19? CART weights each side by its share of the rows: <code>w = sum(yes) / (sum(yes) + sum(no))</code>.',
    sol: `def gini(counts):
    n = sum(counts)
    return 1 - sum((c / n) ** 2 for c in counts)

def split_gini(yes, no):
    w = sum(yes) / (sum(yes) + sum(no))     # share of the rows
    return w * gini(yes) + (1 - w) * gini(no)

questions = {"Older than 60?": ([6, 4], [4, 6]),
             "Fever?": ([8, 2], [2, 8]),
             "Came by ambulance?": ([1, 0], [9, 10])}
for q, (yes, no) in questions.items():
    print(f"{q:20} {split_gini(yes, no):.3f}")
best = min(questions, key=lambda q: split_gini(*questions[q]))
print("Ask first:", best)`,
    why: 'With <code>w = 0.5</code> both sides counted half, even when one side held 1 patient and the other 19. The tiny pure side (Gini 0) pulled the score down to 0.249, so the ambulance question beat "Fever?" (0.32), although 19 patients stayed almost 50/50 (Gini 0.499). CART weights each side by its share of the rows: (1/20)·0 + (19/20)·0.499 = 0.474, the worst of the three questions. <b>Rule:</b> score a split with the size-weighted average of its children. A plain average favours splits that cut off one or two odd rows, and a tree built that way overfits.',
    tg: { story: 'Indru clinic-oda oxygen meter work aagala, so triage nurse avanga 20 patients-ku (10 admit A, 10 veedu H) vera moonu yes/no questions-la onna choose pannanum. "Older than 60?" [6 A, 4 H], [4 A, 6 H] kudukkum. "Fever?" [8, 2], [2, 8] kudukkum. "Came by ambulance?" 1 patient-a (A) Yes-ku, meedhi 19 per-a [9 A, 10 H] No-ku anuppum. CART modhalla "Fever?" kekkanum: adhoda split Gini 0.32 dhaan romba kammi. Code-a run pannunga: adhu "Came by ambulance?"-a choose pannudhu, 20-la 19 patients-a munnaadi maadhiriye mix-aa vidura question.',
      task: '<code>split_gini(yes, no)</code>-a sariyaakkunga: rendu side-oda class counts kudutha, CART kandupidikura maadhiri yes/no split-oda Gini return pannanum. Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → moonu scores-a paarunga → ambulance question-ku 0.249 epdi vandhuchu nu kaila kandupidinga → 1 patient side-um 19 patients side-um evlo weight vaangudhu nu paarunga.',
      hint: '1 patient irukura side, 19 patients irukura side alavukku count aaganumaa? CART ovvoru side-ayum rows-la adhoda share-aal weight pannum: <code>w = sum(yes) / (sum(yes) + sum(no))</code>.',
      why: '<code>w = 0.5</code>-naala rendu side-um paadhi paadhi count aachu, oru side-la 1 patient, innoru side-la 19 irundhaalum. Chinna pure side (Gini 0) score-a 0.249-ku izhuthuduchu, so ambulance question "Fever?" (0.32)-a jeyichudhu, 19 patients kittatthatta 50/50-aave (Gini 0.499) irundhaalum. CART ovvoru side-ayum rows share-aal weight pannum: (1/20)·0 + (19/20)·0.499 = 0.474, moonu questions-la idhu dhaan mosam. <b>Rule:</b> split-a children-oda size-weighted average vechu score pannunga. Plain average oru rendu odd rows-a vetti edukkura splits-a pidikkum, appadi valara tree overfit aagum.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /g\s*=\s*g\s*-\s*p\s*(#.*)?$/m, en: 'You subtract <code>p</code>, not <code>p ** 2</code>. Gini subtracts the <b>square</b> of every fraction: <code>g = g - p ** 2</code>.', tg: '<code>p ** 2</code>-ku badhila <code>p</code> subtract pannirukeenga. Gini ovvoru fraction-oda <b>square</b>-a subtract pannum: <code>g = g - p ** 2</code>.' },
  { code: /\bg\s*=\s*0\s*$/m, no: /g\s*=\s*1\b|1\s*-/, en: 'You start <code>g</code> at 0 and add squares: that is Σp², the chance of the SAME class. Gini = 1 − Σp²: start at <code>g = 1</code> and subtract.', tg: '<code>g</code>-a 0-la start panni squares add pannirukeenga: adhu Σp², SAME class chance. Gini = 1 − Σp²: <code>g = 1</code>-la start panni subtract pannunga.' },
  { code: /\/\s*len\s*\(\s*groups\s*\)/, en: 'You divide by the <b>number of groups</b>: that is a plain average. Weight each child by its size: <code>sum(grp) / n</code>.', tg: '<b>Groups ennikkai</b>-aal divide pannirukeenga: adhu plain average. Ovvoru child-ayum adhoda size-aal weight pannunga: <code>sum(grp) / n</code>.' },
  { code: /w\s*>\s*best\s*\[\s*\d\s*\]|best\s*\[\s*\d\s*\]\s*<\s*w\b/, en: 'You keep the split with the <b>largest</b> weighted Gini: that is the worst question. Keep the <b>smallest</b>: <code>if best is None or w &lt; best[...]</code>.', tg: 'Weighted Gini <b>periya</b> split-a vechukkureenga: adhu mosamaana question. <b>Kammi</b>-aanadha vechukonga: <code>if best is None or w &lt; best[...]</code>.' },
  { code: /\w\s*\/\/\s*\w/, en: '<code>//</code> is <b>integer division</b>: 9 // 14 = 0. Use <code>/</code> to get a fraction.', tg: '<code>//</code> = <b>integer division</b>: 9 // 14 = 0. Fraction venum-na <code>/</code> use pannunga.' },
  { code: /def (best_threshold|best_reg_split)/, no: /sort/, en: 'Thresholds only make sense on <b>sorted</b> values. Sort the (x, label) pairs first: <code>pairs = sorted(zip(xs, labels))</code>.', tg: '<b>Sort</b> panna values-la dhaan thresholds artham. Modhalla (x, label) pairs-a sort pannunga: <code>pairs = sorted(zip(xs, labels))</code>.' },
  { code: /return\s+"\?"/, en: 'The function still returns <code>"?"</code>: fill in the steps marked by the comments.', tg: 'Function innum <code>"?"</code> dhaan return pannudhu: comments-la sonna steps-a fill pannunga.' },
  { code: /def cart/, no: /cart\s*\(\s*(yes|no|left|right|sub)/, en: 'Inside <code>cart</code> you must call <code>cart</code> again on the yes-rows and on the no-rows (recursion); otherwise the tree stops after one question.', tg: '<code>cart</code>-kulla yes-rows-ukkum no-rows-ukkum <code>cart</code>-a thirumba call pannanum (recursion); illaatti tree oru question-oda nikkum.' },
];
/* ---------- Exam prep ---------- */
const TREE_ROOT = `<div class="tree"><div class="tnode">Outlook = Overcast?</div><div class="tkids"><div class="tbranch"><span class="elab">yes</span><div class="tnode leaf yes">Yes [4+, 0−]</div></div><div class="tbranch"><span class="elab">no</span><div class="tnode leaf" style="border-style:dashed">? [5+, 5−]</div></div></div></div>`;
const EXAM = {
  partA: [
    { q: 'Define the Gini index (Gini impurity).', co: 'CO1', k: 'K1',
      a: `For a node S with c classes and class fractions ${T(R`p_i`)}, ${T(R`G(S) = 1 - \sum_{i=1}^{c} p_i^2`)}. It measures the impurity of the node: 0 when all examples belong to one class, maximum ${T(R`1 - 1/c`)} when all classes are equally frequent. It equals the probability that two examples drawn at random (with replacement) have different classes.`,
      tg: { q: 'Gini index (Gini impurity)-a define pannunga.', a: `Formula ${T(R`G = 1 - \sum p_i^2`)} ezhudhunga; pure-na 0, ellam equal-na maximum 1 − 1/c; "rendu random picks vera class-aa irukka chance" nu artham sollunga.` } },
    { q: 'Compute the Gini index of a node with 9 positive and 5 negative examples.', co: 'CO1', k: 'K3',
      a: `${T(R`G = 1 - \left(\tfrac{9}{14}\right)^2 - \left(\tfrac{5}{14}\right)^2 = 1 - \tfrac{81 + 25}{196} = \tfrac{90}{196} = 0.459`)}`,
      tg: { q: '9 positive, 5 negative node-oda Gini index kandupidinga.', a: 'Counts form: 1 − (81 + 25)/196 = 90/196 = 0.459. Decimals venaam, fraction-laye mudikkalaam.' } },
    { q: 'What are the minimum and maximum values of the Gini index for a two-class problem? When does each occur?', co: 'CO1', k: 'K2',
      a: 'Minimum 0, for a pure node (p = 0 or 1). Maximum 0.5, when both classes are equally likely (p = ½), since G = 2p(1 − p) and 2 · ½ · ½ = ½.',
      tg: { q: 'Rendu class problem-ku Gini minimum, maximum enna? Eppo varum?', a: 'Minimum 0 — pure node. Maximum 0.5 — rendu classes-um equal (p = ½); G = 2p(1 − p) vechu kaattunga.' } },
    { q: 'What is the maximum Gini index for a node with 4 classes? When is it reached?', co: 'CO1', k: 'K3',
      a: `${T(R`G_{max} = 1 - \tfrac1c = 1 - \tfrac14 = 0.75`)}, reached when each class has fraction ¼.`,
      tg: { q: '4 classes node-ku maximum Gini enna? Eppo varum?', a: '1 − 1/c = 0.75; naalu classes-um ¼ ¼ aa irundha.' } },
    { q: 'Give the probabilistic interpretation of the Gini index.', co: 'CO1', k: 'K2',
      a: `(i) Draw two examples from the node with replacement: they are both class i with probability ${T(R`p_i^2`)}, so P(same) = ${T(R`\sum p_i^2`)} and P(different) = ${T(R`1 - \sum p_i^2 = G`)}. (ii) Label an example by a class drawn at random from the node's distribution: the error probability is ${T(R`\sum p_i(1 - p_i) = G`)}.`,
      tg: { q: 'Gini index-oda probability artham sollunga.', a: 'Rendu vazhi: (i) rendu picks (replacement-oda) vera class aagura chance = 1 − Σp²; (ii) node mix-la irundhu random label pottaa thappaagura chance = Σp(1 − p). Rendum ore G.' } },
    { q: 'Define Gini gain.', co: 'CO1', k: 'K1',
      a: `${T(R`\Delta G = G(S) - \sum_{v} \frac{|S_v|}{|S|} G(S_v)`)}: the decrease in Gini impurity achieved by splitting S into the children S<sub>v</sub>. CART chooses the split with the largest Gini gain (equivalently the smallest weighted Gini).`,
      tg: { q: 'Gini gain-a define pannunga.', a: 'Gain = munnaadi Gini − children weighted Gini. CART gain adhigam (weighted Gini kammi) split-a choose pannum nu mudinga.' } },
    { q: 'Expand CART. Who proposed it? State two of its features.', co: 'CO1', k: 'K1',
      a: 'Classification And Regression Trees, proposed by Breiman, Friedman, Olshen and Stone (1984). Features: (i) strictly binary splits; (ii) Gini index for classification and squared error (variance) for regression; (iii) handles numeric attributes with thresholds; (iv) cost-complexity pruning.',
      tg: { q: 'CART expand pannunga. Yaar propose pannaanga? Rendu features sollunga.', a: 'Classification And Regression Trees, Breiman et al. 1984. Features: binary splits, Gini / variance, numeric thresholds, cost-complexity pruning — idhula rendu podhum.' } },
    { q: 'Why does CART use only binary splits? Give two advantages.', co: 'CO1', k: 'K2',
      a: 'Any multi-way split can be written as a sequence of binary splits. Advantages: (i) every node is a simple yes/no test, so trees are easy to store, read and implement; (ii) the data are not fragmented into many small branches at once, and the same attribute (e.g. a numeric one with a new threshold) can be tested again lower down.',
      tg: { q: 'CART yen binary splits mattum use pannudhu? Rendu advantages.', a: 'Multi-way split-a binary splits-oda sequence-aa ezhudhalaam. Advantages: simple yes/no node; data romba chinna branches-aa piriyaadhu, adhe attribute-a keezha thirumba use pannalaam.' } },
    { q: 'How many binary splits does CART consider for a categorical attribute with k values? Find the number for k = 4.', co: 'CO1', k: 'K3',
      a: `${T(R`2^{k-1} - 1`)}: each value goes to one of two sides (2<sup>k</sup>), swapping the sides gives the same split (÷ 2), and the split with an empty side is excluded (− 1). For k = 4: ${T(R`2^3 - 1 = 7`)}.`,
      tg: { q: 'k values categorical attribute-ku CART evlo binary splits paakkum? k = 4-ku kandupidinga.', a: '2^(k−1) − 1 formula-vum adhoda reason-um (2^k, ÷ 2, − 1) ezhudhunga; k = 4 → 7.' } },
    { q: 'How does CART split a numeric (continuous) attribute?', co: 'CO1', k: 'K2',
      a: 'It sorts the distinct values, takes the midpoints between neighbouring values as candidate thresholds (n − 1 of them), evaluates the binary question "x ≤ t?" for each with the weighted Gini, and keeps the threshold with the smallest weighted Gini.',
      tg: { q: 'Numeric attribute-a CART epdi split pannum?', a: 'Sort → pakkathu values midpoints (n − 1 thresholds) → ovvoru "x ≤ t?"-kkum weighted Gini → kammi-aanadhu.' } },
    { q: 'A split produces children [4+, 0−] and [5+, 5−] from a node [9+, 5−]. Find the weighted Gini and the Gini gain.', co: 'CO1', k: 'K3',
      a: `${T(R`G_{\text{split}} = \tfrac{4}{14}(0) + \tfrac{10}{14}(0.5) = 0.357,\quad \Delta G = 0.459 - 0.357 = 0.102`)}`,
      tg: { q: '[9+, 5−] node [4+, 0−], [5+, 5−]-aa split aagudhu. Weighted Gini, Gini gain kandupidinga.', a: 'G([4,0]) = 0, G([5,5]) = 0.5 → weighted 10/14 × 0.5 = 0.357 → gain 0.459 − 0.357 = 0.102.' } },
    { q: 'Differentiate the Gini index and entropy.', co: 'CO1', k: 'K2',
      a: `Gini ${T(R`1 - \sum p_i^2`)} uses squares (faster, no logarithm), two-class maximum 0.5; used by CART. Entropy ${T(R`-\sum p_i\log_2 p_i`)} uses logarithms, measured in bits, two-class maximum 1; used by ID3 / C4.5. Both are 0 for pure nodes, both are concave, and they usually choose the same split.`,
      tg: { q: 'Gini index, entropy — vidhyaasam sollunga.', a: 'Gini: squares, log illa, max 0.5, CART. Entropy: log, bits, max 1, ID3/C4.5. Rendum pure-ku 0, concave, perumbaalum ore split.' } },
    { q: 'Why is misclassification error not preferred for growing a decision tree?', co: 'CO1', k: 'K2',
      a: 'It is piecewise linear and not sensitive enough: different splits often get the same error. Example: [400, 400] split into [300, 100] + [100, 300] or into [200, 400] + [200, 0] both have error 0.25, but Gini (0.375 vs 0.333) prefers the second, which creates a pure node. Error is used for pruning instead.',
      tg: { q: 'Tree valarkka misclassification error yen prefer pannala?', a: 'Adhu piecewise linear, sensitive illa: vera vera splits-ku same error. 400/400 example: rendukkum 0.25, Gini pure node kudukkura split-a prefer pannum. Error pruning-ku dhaan.' } },
    { q: 'Find the Gini index of a node with 3 positive and 1 negative example.', co: 'CO1', k: 'K3',
      a: `${T(R`G = 1 - \left(\tfrac34\right)^2 - \left(\tfrac14\right)^2 = 1 - 0.5625 - 0.0625 = 0.375`)} (also ${T(R`2 \cdot \tfrac34 \cdot \tfrac14 = 0.375`)}).`,
      tg: { q: '3 positive, 1 negative node Gini kandupidinga.', a: '1 − 0.5625 − 0.0625 = 0.375; 2p(1 − p) vechu check pannunga.' } },
    { q: 'What splitting criterion and leaf value does a CART regression tree use?', co: 'CO1', k: 'K2',
      a: `Splitting criterion: reduction in variance (mean squared error), ${T(R`\Delta = \text{MSE}(S) - \sum_v \frac{|S_v|}{|S|}\text{MSE}(S_v)`)}. Leaf value: the mean of the target values in the leaf, which minimises the squared error.`,
      tg: { q: 'CART regression tree endha splitting criterion, leaf value use pannum?', a: 'Criterion: variance (MSE) reduction. Leaf value: leaf targets-oda mean (squared error-a minimum aakkum).' } },
    { q: 'A regression-tree leaf contains the targets 40, 45 and 50. Find its prediction and its MSE.', co: 'CO1', k: 'K3',
      a: `Prediction ${T(R`\bar y = \tfrac{40 + 45 + 50}{3} = 45`)}. ${T(R`\text{MSE} = \tfrac{(-5)^2 + 0^2 + 5^2}{3} = \tfrac{50}{3} = 16.67`)}.`,
      tg: { q: 'Regression leaf-la 40, 45, 50. Prediction, MSE kandupidinga.', a: 'Mean 45 = prediction. MSE = (25 + 0 + 25)/3 = 16.67.' } },
    { q: 'Show that for two classes the Gini index is 2p(1 − p).', co: 'CO1', k: 'K2',
      a: `${T(R`G = 1 - p^2 - (1-p)^2 = 1 - p^2 - 1 + 2p - p^2 = 2p - 2p^2 = 2p(1-p)`)}.`,
      tg: { q: 'Rendu classes-ku Gini = 2p(1 − p) nu kaattunga.', a: '(1 − p)² expand panni simplify pannunga: 1 − p² − 1 + 2p − p² = 2p(1 − p).' } },
    { q: 'What is the default splitting criterion of scikit-learn\'s DecisionTreeClassifier? How do you change it? What does DecisionTreeRegressor use?', co: 'CO1', k: 'K1',
      a: 'Default criterion="gini". Change with DecisionTreeClassifier(criterion="entropy") (or "log_loss"). DecisionTreeRegressor uses criterion="squared_error" (variance reduction) by default. Both build binary CART trees.',
      tg: { q: 'scikit-learn DecisionTreeClassifier default criterion enna? Epdi maathuradhu? Regressor enna use pannum?', a: 'Default "gini"; criterion="entropy" kuduthu maathalaam; regressor "squared_error". Rendum binary CART trees.' } },
    { q: 'State the cost-complexity criterion used for pruning in CART.', co: 'CO1', k: 'K2',
      a: `${T(R`R_\alpha(T) = R(T) + \alpha\,|\tilde T|`)}, where R(T) is the misclassification (or squared) error of tree T, ${T(R`|\tilde T|`)} its number of leaves and α ≥ 0 the complexity parameter. For each α the subtree minimising R<sub>α</sub> is kept; α is chosen by cross-validation (ccp_alpha in scikit-learn).`,
      tg: { q: 'CART pruning-la use panra cost-complexity criterion sollunga.', a: 'R_α(T) = error + α × leaves ennikkai. Ovvoru α-kkum idha minimum aakkura subtree; α-a cross-validation vechu choose (scikit-learn ccp_alpha).' } },
    { q: 'Can the Gini gain of a split be negative? Justify.', co: 'CO1', k: 'K2',
      a: `No. G is a concave function of the class proportions (G″ = −4 for two classes). The parent distribution is the size-weighted mixture of the children, so by Jensen's inequality ${T(R`G(S) \ge \sum_v \frac{|S_v|}{|S|}G(S_v)`)}, hence ΔG ≥ 0; it is 0 when every child has the parent's class proportions.`,
      tg: { q: 'Split-oda Gini gain negative aagumaa? Justify pannunga.', a: 'Aagaadhu: G concave, parent = children mixture, Jensen inequality → G(S) ≥ weighted Gini → gain ≥ 0. Children parent maadhiriye same ratio-na gain 0.' } },
  ],
  partB: [
    { q: 'For the Play Tennis data (14 days, 9 Yes / 5 No; Outlook, Temperature, Humidity, Wind), compute the Gini index of the root and the weighted Gini of every candidate binary split considered by CART. Determine the root split and draw the first level of the tree.', marks: 13, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Root</b> <span class="mk">2 marks</span> ${tex(R`G(S) = 1 - \left(\tfrac{9}{14}\right)^2 - \left(\tfrac{5}{14}\right)^2 = \tfrac{90}{196} = 0.4592`)}</li>
        <li><b>Number of candidates</b> <span class="mk">1 mark</span> Outlook, Temp: 2<sup>2</sup> − 1 = 3 each; Humidity, Wind: 1 each; total 8.</li>
        <li><b>Outlook</b> <span class="mk">3 marks</span> ${tex(R`\text{Overcast?}\ [4,0]\,|\,[5,5]:\ \tfrac{4}{14}(0) + \tfrac{10}{14}(0.5) = 0.3571`)}${tex(R`\text{Sunny?}\ [2,3]\,|\,[7,2]:\ \tfrac{5}{14}(0.48) + \tfrac{9}{14}(0.3457) = 0.3937;\quad \text{Rain?}\ [3,2]\,|\,[6,3]:\ 0.4571`)}</li>
        <li><b>Temperature</b> <span class="mk">2 marks</span> ${tex(R`\text{Hot?}\ [2,2]\,|\,[7,3]: 0.4429;\quad \text{Cool?}\ [3,1]\,|\,[6,4]: 0.4500;\quad \text{Mild?}\ [4,2]\,|\,[5,3]: 0.4583`)}</li>
        <li><b>Humidity, Wind</b> <span class="mk">2 marks</span> ${tex(R`\text{High?}\ [3,4]\,|\,[6,1]:\ \tfrac{7}{14}(0.4898) + \tfrac{7}{14}(0.2449) = 0.3673;\quad \text{Weak?}\ [6,2]\,|\,[3,3]: 0.4286`)}</li>
        <li><b>Decision</b> <span class="mk">2 marks</span> Smallest weighted Gini 0.3571 → root question <b>Outlook = Overcast?</b>, Gini gain ${T(R`0.4592 - 0.3571 = 0.1020`)} (next best Humidity, 0.0918).</li>
        <li><b>Tree</b> <span class="mk">1 mark</span> ${TREE_ROOT} The no branch [5, 5] is split next by Humidity = High? (weighted Gini 0.32).</li></ol>`,
      tg: { q: 'Play Tennis data-ku root Gini-um CART paakkura ella binary split-oda weighted Gini-um kandupidichu, root split-a decide panni first level tree varaiyunga.', a: 'Plan: (1) root G = 90/196 = 0.459 → (2) 8 candidates nu count pannunga → (3) ovvoru candidate-ukkum yes/no counts, rendu Gini, weighted → (4) kammi = Outlook = Overcast? (0.357), gain 0.102 → (5) tree: yes → leaf Yes, no → [5,5] Humidity. Ovvoru step-ukkum marks irukku.' } },
    { q: 'Define the Gini index and give two probabilistic interpretations of it. Prove that for two classes it is maximum when the classes are equally likely, and that for c classes G ≤ 1 − 1/c. Illustrate with the node [5, 3, 2].', marks: 13, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">2 marks</span> ${tex(R`G(S) = 1 - \sum_{i=1}^{c} p_i^2`)} with p<sub>i</sub> the class fractions; 0 for a pure node.</li>
        <li><b>Interpretations</b> <span class="mk">3 marks</span> Two draws with replacement: ${T(R`P(\text{same}) = \sum p_i^2`)}, so ${T(R`G = P(\text{different})`)}. Random labelling by the node's distribution: ${T(R`P(\text{error}) = \sum p_i(1-p_i) = 1 - \sum p_i^2`)}.</li>
        <li><b>Two classes</b> <span class="mk">3 marks</span> ${tex(R`G(p) = 2p(1-p),\quad G'(p) = 2 - 4p = 0 \Rightarrow p = \tfrac12,\quad G''(p) = -4 < 0,\quad G_{max} = \tfrac12`)}</li>
        <li><b>c classes</b> <span class="mk">3 marks</span> Cauchy–Schwarz: ${tex(R`1 = \Big(\sum_i p_i\Big)^2 \le c\sum_i p_i^2 \Rightarrow \sum_i p_i^2 \ge \tfrac1c \Rightarrow G \le 1 - \tfrac1c`)} with equality iff all p<sub>i</sub> = 1/c.</li>
        <li><b>Illustration</b> <span class="mk">2 marks</span> ${tex(R`G([5,3,2]) = 1 - (0.25 + 0.09 + 0.04) = 0.62 \le 1 - \tfrac13 = 0.667`)}</li></ol>`,
      tg: { q: 'Gini index define panni rendu probability arthangal kudunga. Rendu classes-ku equal-la maximum, c classes-ku G ≤ 1 − 1/c nu prove pannunga. [5, 3, 2] node vechu kaattunga.', a: 'Plan: definition → rendu picks / random label → 2p(1 − p), derivative 2 − 4p = 0, G″ = −4 → max 0.5 → Cauchy–Schwarz Σp² ≥ 1/c → [5,3,2]: 0.62 ≤ 0.667.' } },
    { q: 'Compare the Gini index, entropy and misclassification error as impurity measures. Tabulate their values for p = 0.1, 0.25 and 0.5, sketch the curves, and use a node [400, 400] split as (A) [300, 100] + [100, 300] and (B) [200, 400] + [200, 0] to explain which measures are preferred for growing trees.', marks: 13, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Formulas</b> <span class="mk">2 marks</span> ${tex(R`E = 1 - \max_i p_i,\qquad G = 1 - \sum p_i^2,\qquad H = -\sum p_i\log_2 p_i`)}</li>
        <li><b>Table</b> <span class="mk">3 marks</span> p = 0.1: E = 0.1, G = 0.18, H/2 = 0.2345; p = 0.25: E = 0.25, G = 0.375, H/2 = 0.4056; p = 0.5: all 0.5 (H = 1).</li>
        <li><b>Sketch</b> <span class="mk">2 marks</span> All three are 0 at p = 0 and 1 and peak at p = ½; the error is a triangle (two straight lines), Gini a parabola, H/2 the highest curve: ${T(R`E \le G \le \tfrac12 H`)}.</li>
        <li><b>Example</b> <span class="mk">4 marks</span> Error: A ${T(R`= \tfrac12(0.25) + \tfrac12(0.25) = 0.25`)}, B ${T(R`= \tfrac34\cdot\tfrac13 + 0 = 0.25`)}: a tie. Gini: A ${T(R`= 0.375`)}, B ${T(R`= \tfrac34\cdot\tfrac49 = 0.333`)}: B preferred (it creates a pure node). Entropy also prefers B (A: 0.811, B: 0.689).</li>
        <li><b>Conclusion</b> <span class="mk">2 marks</span> Gini and entropy are strictly concave and differentiable, so they reward purer children; they are used for growing (CART: Gini, ID3/C4.5: entropy). Error is used for pruning / evaluation.</li></ol>`,
      tg: { q: 'Gini, entropy, misclassification error compare pannunga; p = 0.1, 0.25, 0.5-ku values table, curves sketch, [400, 400] A/B splits vechu edhu valarkka nalladhu nu explain pannunga.', a: 'Plan: moonu formulas → table → sketch (error triangle, Gini parabola, H/2 mela) → A, B: error rendukkum 0.25 tie, Gini 0.375 vs 0.333 → B → conclusion: Gini/entropy growing-ku, error pruning-ku.' } },
    { q: 'A bank has 8 applicants with monthly income (thousand ₹) 15, 20, 25, 30, 40, 50, 60, 80 and loan decisions No, No, No, No, Yes, No, Yes, Yes. Explain how CART handles a numeric attribute and find the best binary split on income using the Gini index.', marks: 13, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Method</b> <span class="mk">2 marks</span> Sort the values; candidate thresholds are midpoints of neighbours (7 here); evaluate "income ≤ t?" by weighted Gini; choose the minimum.</li>
        <li><b>Root</b> <span class="mk">1 mark</span> ${tex(R`G([3,5]) = 1 - \tfrac{9 + 25}{64} = 0.4688`)}</li>
        <li><b>Candidates</b> <span class="mk">6 marks</span> ${tex(R`t = 17.5: 0.4286,\ 22.5: 0.375,\ 27.5: 0.3,\ 35: 0.1875,\ 45: 0.3667,\ 55: 0.2083,\ 70: 0.3571`)} e.g. ${T(R`t = 35: [0,4]\,|\,[3,1] \Rightarrow \tfrac48(0) + \tfrac48(0.375) = 0.1875`)}; ${T(R`t = 55: [1,5]\,|\,[2,0] \Rightarrow \tfrac68(0.2778) = 0.2083`)}.</li>
        <li><b>Decision</b> <span class="mk">2 marks</span> Best: <b>income ≤ 35?</b>, weighted Gini 0.1875, gain ${T(R`0.4688 - 0.1875 = 0.28125`)}.</li>
        <li><b>Tree</b> <span class="mk">2 marks</span> yes → leaf No [0, 4]; no → [3, 1] (majority Yes, may be split further, e.g. at 45).</li></ol>`,
      tg: { q: '8 applicants income, loan decisions kuduthirukku. Numeric attribute-a CART epdi handle pannum nu solli, Gini vechu income-la best binary split kandupidinga.', a: 'Plan: method (sort, midpoints, weighted Gini) → root 0.4688 → 7 thresholds table → kammi t = 35 (0.1875) → gain 0.281 → tree: yes leaf No, no [3,1].' } },
    { q: 'Six students studied 1, 2, 3, 4, 5, 6 hours and scored 40, 45, 50, 70, 75, 80 marks. Build a one-split CART regression tree: compute the variance reduction of every threshold, choose the best, give the leaf values, predict the marks for 2.5 hours, and prove that the leaf value should be the mean.', marks: 13, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Parent</b> <span class="mk">2 marks</span> ${tex(R`\bar y = 60,\quad \text{MSE} = \tfrac{400 + 225 + 100 + 100 + 225 + 400}{6} = 241.67`)}</li>
        <li><b>Thresholds</b> <span class="mk">5 marks</span> ${tex(R`\begin{array}{c|c|c|c} t & \bar y_L,\ \bar y_R & \text{weighted MSE} & \Delta \\ \hline 1.5 & 40,\ 64 & 161.67 & 80.00 \\ 2.5 & 42.5,\ 68.75 & 88.54 & 153.13 \\ 3.5 & 45,\ 75 & 16.67 & 225.00 \\ 4.5 & 51.25,\ 77.5 & 88.54 & 153.13 \\ 5.5 & 56,\ 80 & 161.67 & 80.00 \end{array}`)}</li>
        <li><b>Best split and leaves</b> <span class="mk">2 marks</span> hours ≤ 3.5 (reduction 225); leaves 45 and 75.</li>
        <li><b>Prediction</b> <span class="mk">1 mark</span> 2.5 ≤ 3.5 → 45 marks.</li>
        <li><b>Proof</b> <span class="mk">3 marks</span> ${tex(R`E(c) = \sum_j (y_j - c)^2,\quad E'(c) = -2\sum_j (y_j - c) = 0 \Rightarrow c = \bar y,\quad E''(c) = 2n > 0`)} so the mean minimises the squared error, and the leaf's MSE is then its variance.</li></ol>`,
      tg: { q: 'Hours 1–6, marks 40…80. Oru split CART regression tree kattunga: ovvoru threshold variance reduction, best, leaf values, 2.5 hours prediction, leaf mean aaganum nu proof.', a: 'Plan: parent mean 60, MSE 241.67 → 5 thresholds table → 3.5 best (225) → leaves 45, 75 → 2.5 h → 45 → proof: E(c) derivative = 0 → c = mean.' } },
    { q: 'Explain the CART algorithm for growing and pruning decision trees. Compare ID3, C4.5 and CART.', marks: 13, co: 'CO1', k: 'K2',
      a: `<ol>
        <li><b>Growing</b> <span class="mk">4 marks</span> Start with all data at the root. For every attribute generate all binary splits (2<sup>k−1</sup> − 1 groupings for categorical, n − 1 midpoint thresholds for numeric); score each by weighted Gini (classification) or weighted MSE (regression); choose the best; recurse on both children.</li>
        <li><b>Stopping</b> <span class="mk">2 marks</span> Node pure, too few samples (min_samples_split / min_samples_leaf), maximum depth, or no gain.</li>
        <li><b>Pruning</b> <span class="mk">3 marks</span> Grow a large tree T<sub>0</sub>, then minimise ${T(R`R_\alpha(T) = R(T) + \alpha|\tilde T|`)}: weakest-link pruning gives a nested sequence of subtrees for increasing α; choose α (and the subtree) by cross-validation.</li>
        <li><b>Comparison</b> <span class="mk">4 marks</span> ID3: information gain, multi-way splits, categorical only, no pruning. C4.5: gain ratio, multi-way (binary thresholds for numeric), handles missing values, error-based pruning. CART: Gini / MSE, always binary, classification and regression, cost-complexity pruning; scikit-learn implements CART.</li></ol>`,
      tg: { q: 'Decision trees valarkka, prune panna CART algorithm explain pannunga. ID3, C4.5, CART compare pannunga.', a: 'Plan: growing (ella binary splits, weighted Gini/MSE, recurse) → stopping rules → cost-complexity pruning (R_α, cross-validation) → 3 algorithms table (measure, branches, numeric, regression, pruning).' } },
    { q: 'A clinic has 20 patients (10 to be admitted, 10 to go home). Question A ("age > 60?") splits them into [6, 4] and [4, 6]; question B ("oxygen < 94%?") into [9, 1] and [1, 9]. Compute the Gini gain and the information gain of both questions. Which question does CART choose? Do the two measures agree?', marks: 13, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Root</b> <span class="mk">2 marks</span> ${tex(R`G([10,10]) = 0.5,\qquad H([10,10]) = 1`)}</li>
        <li><b>Question A</b> <span class="mk">4 marks</span> ${tex(R`G([6,4]) = 1 - 0.36 - 0.16 = 0.48,\ G_{\text{split}} = 0.48,\ \Delta G = 0.02`)}${tex(R`H([6,4]) = 0.971,\ \text{Gain} = 1 - 0.971 = 0.029`)}</li>
        <li><b>Question B</b> <span class="mk">4 marks</span> ${tex(R`G([9,1]) = 1 - 0.81 - 0.01 = 0.18,\ G_{\text{split}} = 0.18,\ \Delta G = 0.32`)}${tex(R`H([9,1]) = 0.469,\ \text{Gain} = 1 - 0.469 = 0.531`)}</li>
        <li><b>Decision</b> <span class="mk">3 marks</span> CART chooses B (larger Gini gain). Entropy also chooses B: the measures agree, as they usually do; only the scale differs (Gini max 0.5, entropy max 1).</li></ol>`,
      tg: { q: 'Clinic 20 patients, question A, B splits kuduthirukku. Rendukkum Gini gain, information gain kandupidinga. CART edha choose pannum? Rendu measures-um agree pannudha?', a: 'Plan: root G 0.5, H 1 → A: G 0.48 gain 0.02, H 0.971 gain 0.029 → B: G 0.18 gain 0.32, H 0.469 gain 0.531 → B; rendum agree, scale mattum vera.' } },
    { q: 'Write Python functions to compute the Gini index of a list of class counts, the weighted Gini of a split, and the best binary split of a categorical attribute. Explain each function and trace them for Humidity (High [3, 4], Normal [6, 1]).', marks: 13, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Code</b> <span class="mk">5 marks</span><pre class="cb">${GINI_PY}

${WG_PY}

def best_grouping(table):          # table: value -> [yes, no]
    values = list(table)
    best = None
    for mask in range(1, 2 ** (len(values) - 1)):
        left = [v for i, v in enumerate(values[1:]) if mask >> i & 1]
        right = [v for v in values if v not in left]
        L = [sum(table[v][k] for v in left) for k in range(2)]
        R = [sum(table[v][k] for v in right) for k in range(2)]
        w = weighted_gini([L, R])
        if best is None or w &lt; best[0]:
            best = (w, left, right)
    return best</pre></li>
        <li><b>Explanation</b> <span class="mk">3 marks</span> gini: g starts at 1, subtracts p² for each class. weighted_gini: n = total size; adds (size/n) × gini for each child. best_grouping: each mask chooses a non-empty proper subset (all 2<sup>k−1</sup> − 1 groupings), computes the two children's counts and keeps the smallest weighted Gini.</li>
        <li><b>Trace gini</b> <span class="mk">2 marks</span> [3, 4]: total 7, g = 1 − 0.1837 − 0.3265 = 0.4898; [6, 1]: g = 1 − 0.7347 − 0.0204 = 0.2449.</li>
        <li><b>Trace weighted_gini</b> <span class="mk">2 marks</span> n = 14; w = 7/14 × 0.4898 = 0.2449; w = 0.2449 + 7/14 × 0.2449 = 0.3673.</li>
        <li><b>Result</b> <span class="mk">1 mark</span> Gini gain = 0.4592 − 0.3673 = 0.0918.</li></ol>`,
      tg: { q: 'Class counts Gini, split weighted Gini, categorical attribute best binary split — Python functions ezhudhi, explain panni, Humidity-ku trace pannunga.', a: 'Plan: moonu functions code → ovvonnum enna pannudhu → [3,4] → 0.4898, [6,1] → 0.2449 → weighted 0.3673 → gain 0.0918.' } },
    { q: 'A node has 10 examples of three classes, [5, 3, 2]. Split S1 gives [5, 0, 0] and [0, 3, 2]; split S2 gives [4, 1, 0] and [1, 2, 2]. Compute the Gini index of the node, the weighted Gini and Gini gain of both splits, and choose the better split. What is the largest possible Gini for this node?', marks: 13, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Node</b> <span class="mk">2 marks</span> ${tex(R`G = 1 - (0.5^2 + 0.3^2 + 0.2^2) = 1 - 0.38 = 0.62`)}</li>
        <li><b>S1</b> <span class="mk">4 marks</span> ${tex(R`G([5,0,0]) = 0,\quad G([0,3,2]) = 1 - 0.36 - 0.16 = 0.48`)}${tex(R`G_{\text{split}} = \tfrac{5}{10}(0) + \tfrac{5}{10}(0.48) = 0.24,\quad \Delta G = 0.38`)}</li>
        <li><b>S2</b> <span class="mk">4 marks</span> ${tex(R`G([4,1,0]) = 1 - 0.64 - 0.04 = 0.32,\quad G([1,2,2]) = 1 - 0.04 - 0.16 - 0.16 = 0.64`)}${tex(R`G_{\text{split}} = \tfrac{5}{10}(0.32) + \tfrac{5}{10}(0.64) = 0.48,\quad \Delta G = 0.14`)}</li>
        <li><b>Choice</b> <span class="mk">2 marks</span> S1 (smaller weighted Gini, larger gain; it isolates class 1 completely).</li>
        <li><b>Maximum</b> <span class="mk">1 mark</span> ${T(R`1 - \tfrac13 = 0.667`)} for 3 equally frequent classes.</li></ol>`,
      tg: { q: '3 classes node [5, 3, 2]; S1, S2 splits. Node Gini, rendu splits weighted Gini, gain kandupidichu nalla split choose pannunga. Maximum Gini enna?', a: 'Plan: node 0.62 → S1: 0, 0.48 → 0.24, gain 0.38 → S2: 0.32, 0.64 → 0.48, gain 0.14 → S1 → max 0.667.' } },
    { q: 'Write a scikit-learn program that trains decision trees on the Play Tennis data with criterion="gini" and criterion="entropy", prints them with export_text, and fits a DecisionTreeRegressor on hours → marks. Explain the encoding, the output and the main parameters.', marks: 13, co: 'CO1', k: 'K3',
      a: `<ol>
        <li><b>Program</b> <span class="mk">5 marks</span><pre class="cb">import pandas as pd
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor, export_text
# data = DataFrame with Outlook, Temp, Humidity, Wind, Play (14 rows)
X = pd.get_dummies(data.drop(columns="Play"), dtype=int)
y = data["Play"]
for crit in ["gini", "entropy"]:
    model = DecisionTreeClassifier(criterion=crit, max_depth=2, random_state=0)
    model.fit(X, y)
    print(export_text(model, feature_names=list(X.columns)))
reg = DecisionTreeRegressor(max_depth=1).fit([[1], [2], [3], [4], [5], [6]], [40, 45, 50, 70, 75, 80])
print(export_text(reg, feature_names=["hours"]))</pre></li>
        <li><b>Encoding</b> <span class="mk">2 marks</span> scikit-learn needs numeric features, so get_dummies makes one 0/1 column per value; the binary test "Outlook_Overcast ≤ 0.5" means "Outlook ≠ Overcast".</li>
        <li><b>Output</b> <span class="mk">3 marks</span> Both criteria: root Outlook_Overcast (root impurity 0.4592 for gini, 0.9403 for entropy); the not-Overcast branch splits on Humidity_Normal; Overcast → Yes. Regressor: hours ≤ 3.5 → 45, else 75.</li>
        <li><b>Parameters</b> <span class="mk">3 marks</span> criterion (gini / entropy / log_loss; squared_error for regression), max_depth, min_samples_split, min_samples_leaf (stopping), ccp_alpha (cost-complexity pruning), random_state (tie-breaking).</li></ol>`,
      tg: { q: 'Play Tennis-la gini, entropy criteria-oda trees train panni export_text-la print panra, hours → marks-ku DecisionTreeRegressor fit panra scikit-learn program ezhudhunga. Encoding, output, parameters explain pannunga.', a: 'Plan: program → get_dummies yen (numbers venum; dummy ≤ 0.5 = "≠ value") → output: rendu criteria-kkum Outlook_Overcast root, appuram Humidity; regressor 3.5 → 45 / 75 → parameters list.' } },
  ],
};

/* ---------- Animations ---------- */
const ANIMS = {
  /* NEW WORD: Gini as "pick two balls: are they different?" */
  pickTwo(el){
    const lines = [L2('<b>Gini</b> = chance that two picks are <b>different</b>', '<b>Gini</b> = rendu picks <b>vera vera</b> aagura chance'), T(R`p_g = \tfrac34 = 0.75,\quad p_r = \tfrac14 = 0.25`), T(R`P(\text{green, green}) = 0.75 \times 0.75 = 0.5625`), T(R`P(\text{red, red}) = 0.25 \times 0.25 = 0.0625`),
      T(R`P(\text{same}) = 0.5625 + 0.0625 = 0.625`), T(R`G = 1 - P(\text{same}) = 1 - 0.625 = 0.375`), T(R`\text{check: } P(\text{G,R}) + P(\text{R,G}) = 2(0.75)(0.25) = 0.375`),
      T(R`\text{pure bag: } P(\text{same}) = 1 \Rightarrow G = 0`), T(R`\text{half bag: } P(\text{same}) = 0.25 + 0.25 = 0.5 \Rightarrow G = 0.5`)];
    const ball = (c, t) => `<div style="text-align:center"><div class="bigball ${c}">${t}</div></div>`;
    const meter = g => `<div class="smeter"><div class="lhead">${L2('Gini meter (chance of different)', 'Gini meter (vera aagura chance)')}</div><div class="smv">${g === null ? 'G = ?' : 'G = ' + f3(g)}</div><div class="smbar"><div class="smfill" style="width:${g === null ? 0 : g / 0.5 * 100}%"></div></div><div class="smlab"><span>0 pure</span><span>0.25</span><span>0.5 max</span></div></div>`;
    const row = (bagHtml, a, b, g) => `<div class="pickrow">${bagHtml}<span class="arrow">→</span><div><div class="lhead">${L2('pick 1, put back, pick 2', 'pick 1, thirumba podu, pick 2')}</div><div style="display:flex;gap:8px">${a}${b}</div></div><span class="arrow">→</span>${meter(g)}<div class="miniplot"><div class="lhead">${L2('On the graph of G(p) = 2p(1 − p)', 'G(p) = 2p(1 − p) graph-la')}</div><div class="mp"></div></div></div>`;
    const mini = pts => host => MK.plot(host.querySelector('.mp'), { x: [0, 1], y: [0, 0.6], w: 320, h: 200, xlabel: 'p = share of green', ylabel: 'G', fns: [{ f: p => 2 * p * (1 - p), color: '#0f766e', width: 3 }], points: pts });
    const Q = ball('q', '?'), BG = ball('g', 'G'), BR = ball('r', 'R');
    const A = bag(L2('Bag: 3 green, 1 red', 'Bag: 3 green, 1 red'), 3, 1, true);
    const PG = (h) => lv('p_g', L2('chance of green in one pick', 'oru pick-la green chance'), '0.75', '3 green ÷ 4 balls', h), PR = (h) => lv('p_r', L2('chance of red in one pick', 'oru pick-la red chance'), '0.25', '1 red ÷ 4 balls', h);
    const frames = [
      { pic: row(A, Q, Q, null), after: mini([]), upto: 1, on: 0, vars: [Object.assign(lv('G', L2('chance the two balls differ', 'rendu balls vera aagura chance'), '?', L2('pick first', 'modhalla pick pannunga')), { ghost: true })],
        cap: ['A bag has <b>3 green</b> and <b>1 red</b> ball. Pick one, <b>put it back</b>, pick again. How often are the two balls of <b>different</b> colours? That chance is the <b>Gini index</b>.', 'Bag-la <b>3 green</b>, <b>1 red</b>. Onnu edunga, <b>thirumba ulla podunga</b>, innonnu edunga. Rendu balls evlo thadava <b>vera vera</b> colour-aa irukkum? Andha chance dhaan <b>Gini index</b>.'] },
      { pic: row(bag(L2('Bag: 3 green, 1 red', 'Bag: 3 green, 1 red'), 3, 1, true, 'g'), BG, Q, null), after: mini([]), upto: 2, on: 1, vars: [PG(true), PR(true)],
        cap: ['First pick: 3 of the 4 balls are green, so <b>p<sub>g</sub> = 0.75</b> and <b>p<sub>r</sub> = 0.25</b>.', 'First pick: 4-la 3 green, so <b>p<sub>g</sub> = 0.75</b>, <b>p<sub>r</sub> = 0.25</b>.'] },
      { pic: row(bag(L2('Bag: 3 green, 1 red (ball put back)', 'Bag: 3 green, 1 red (ball thirumba ulla)'), 3, 1, true, 'g'), BG, BG, null), after: mini([]), upto: 3, on: 2, vars: [PG(), lv('P(G,G)', L2('both picks green', 'rendu pick-um green'), '0.5625', '0.75 × 0.75', true)],
        cap: ['The ball was put back, so the second pick is again green with chance 0.75. Both green: <b>0.75 × 0.75 = 0.5625</b> (that is p<sub>g</sub>²).', 'Ball thirumba ulla pottaachu, so second pick-um 0.75 chance-la green. Rendum green: <b>0.75 × 0.75 = 0.5625</b> (adhu p<sub>g</sub>²).'] },
      { pic: row(bag(L2('Bag: 3 green, 1 red', 'Bag: 3 green, 1 red'), 3, 1, true, 'r'), BR, BR, null), after: mini([]), upto: 4, on: 3, vars: [PR(), lv('P(R,R)', L2('both picks red', 'rendu pick-um red'), '0.0625', '0.25 × 0.25', true)],
        cap: ['Both red: <b>0.25 × 0.25 = 0.0625</b> (p<sub>r</sub>²). Rare, because red is rare.', 'Rendum red: <b>0.25 × 0.25 = 0.0625</b> (p<sub>r</sub>²). Red rare, so idhuvum rare.'] },
      { pic: row(A, BG, BG, null), after: mini([]), upto: 5, on: 4, vars: [lv('P(G,G)', L2('both green', 'rendum green'), '0.5625', 'p_g²'), lv('P(R,R)', L2('both red', 'rendum red'), '0.0625', 'p_r²'), lv('P(same)', L2('the two balls match', 'rendu balls match'), '0.625', '0.5625 + 0.0625 = Σ p²', true)],
        cap: ['"Same colour" = both green <b>or</b> both red. These cannot happen together, so add: <b>P(same) = Σ p² = 0.625</b>.', '"Same colour" = rendum green <b>illa</b> rendum red. Rendum ore nerathula nadakkaadhu, so add: <b>P(same) = Σ p² = 0.625</b>.'] },
      { pic: row(A, BG, BR, 0.375), after: mini([{ x: 0.75, y: 0.375, label: 'G = 0.375' }]), upto: 6, on: 5, vars: [lv('P(same)', L2('the two balls match', 'rendu balls match'), '0.625', 'Σ p²'), lv('G', L2('Gini: the two balls differ', 'Gini: rendu balls vera'), '0.375', '1 − 0.625', true)],
        cap: ['The balls either match or differ, so <b>G = 1 − Σ p² = 1 − 0.625 = 0.375</b>. That is the Gini formula. See the point on the curve.', 'Balls match aagum illa vera aagum, so <b>G = 1 − Σ p² = 1 − 0.625 = 0.375</b>. Idhu dhaan Gini formula. Curve-la point paarunga.'] },
      { pic: row(A, BG, BR, 0.375), after: mini([{ x: 0.75, y: 0.375, label: '2(0.75)(0.25)' }]), upto: 7, on: 6, vars: [lv('P(G,R)', L2('green then red', 'green appuram red'), '0.1875', '0.75 × 0.25'), lv('P(R,G)', L2('red then green', 'red appuram green'), '0.1875', '0.25 × 0.75'), lv('G', L2('the two balls differ', 'rendu balls vera'), '0.375', '0.1875 + 0.1875 = 2p(1 − p)', true)],
        cap: ['Check it directly: green-then-red or red-then-green = 0.1875 + 0.1875 = <b>0.375</b> ✓. For two classes this is <b>2p(1 − p)</b>.', 'Direct-aa check: green-appuram-red illa red-appuram-green = 0.1875 + 0.1875 = <b>0.375</b> ✓. Rendu classes-ku idhu <b>2p(1 − p)</b>.'] },
      { pic: row(bag(L2('Pure bag: 4 green', 'Pure bag: 4 green'), 4, 0, true, 'g'), BG, BG, 0), after: mini([{ x: 1, y: 0, label: 'pure: 0', left: true }]), upto: 8, on: 7, vars: [lv('P(same)', L2('the two balls match', 'rendu balls match'), '1', '1²'), lv('G', 'Gini', '0', '1 − 1', true)],
        cap: ['A <b>pure</b> bag (all green): the two balls always match, so <b>G = 0</b>. A pure tree node has Gini 0.', '<b>Pure</b> bag (ellame green): rendu balls eppovum match, so <b>G = 0</b>. Pure tree node Gini 0.'] },
      { pic: row(bag(L2('Half bag: 2 green, 2 red', 'Half bag: 2 green, 2 red'), 2, 2, true), BG, BR, 0.5), after: mini([{ x: 1, y: 0, color: '#98a2b3' }, { x: 0.75, y: 0.375, color: '#98a2b3' }, { x: 0.5, y: 0.5, label: 'max 0.5' }]), upto: 9, on: 8, vars: [lv('P(same)', L2('the two balls match', 'rendu balls match'), '0.5', '0.25 + 0.25'), lv('G', 'Gini', '0.5', '1 − 0.5', true)],
        cap: ['A <b>half-and-half</b> bag: match and differ are equally likely, <b>G = 0.5</b>, the largest Gini for two colours (the top of the curve).', '<b>Half-half</b> bag: match-um vera-um equal chance, <b>G = 0.5</b> — rendu colours-ku periya Gini (curve top).'] },
      { pic: `<div class="pickrow"><table class="t mini"><tr><th>Bag</th><th>P(same) = Σp²</th><th>G = 1 − Σp²</th></tr><tr><td>4 : 0</td><td>1</td><td><b>0</b> ✅ pure</td></tr><tr><td>3 : 1</td><td>0.625</td><td>0.375</td></tr><tr><td>2 : 2</td><td>0.5</td><td><b>0.5</b> ❌ most mixed</td></tr></table><div class="miniplot"><div class="lhead">G(p)</div><div class="mp"></div></div></div>`,
        after: mini([{ x: 1, y: 0, left: true }, { x: 0.75, y: 0.375 }, { x: 0.5, y: 0.5 }]), upto: 9, on: [], vars: [],
        cap: ['<b>More mixed → higher Gini.</b> In CART every node is a "bag" of examples; a good yes/no question makes both children closer to pure (Gini near 0).', '<b>Mix adhigam → Gini adhigam.</b> CART-la ovvoru node-um examples "bag"; nalla yes/no question rendu children-ayum pure pakkam (Gini 0 kitta) kondu pogum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The working', 'Working'), speed: 3400 });
  },

  /* binary-split search: every grouping (Play Tennis) or every threshold (loan income), with its weighted Gini */
  binsearch(el){
    el.innerHTML = `<div class="chips anim-chips"><button data-m="cat">${L2('Categorical: Play Tennis groupings', 'Categorical: Play Tennis groupings')}</button><button data-m="num">${L2('Numeric: loan income thresholds', 'Numeric: loan income thresholds')}</button></div><div class="shost"></div>`;
    const host = el.querySelector('.shost');
    const card = (title, c, showG) => `<div class="gcard on"><div class="gt">${title} <span class="stepinfo">(${sum(c)})</span></div>${yn(c[0], c[1])}<div class="gs">${c[0]} Yes · ${c[1]} No${showG ? ` · G = ${f4(gini(c))}` : ''}</div></div>`;
    const catFrames = () => {
      const lines = [T(`G(\\text{root}) = G([${GC(9)},${RC(5)}]) = ${f4(G0)}`)].concat(SPLITS.map(s => T(`\\text{${s.label.replace(/\?$/, '')}}?\\ \\ [${s.Y}]\\,|\\,[${s.N}] \\to ${f4(s.w)}`)), [L2('<b>Keep the SMALLEST weighted Gini</b>', '<b>Weighted Gini KAMMI-aanadha vechukko</b>')]);
      const fr = [{ pic: card(L2('All 14 days', 'Ella 14 days'), [9, 5], true), upto: 1, on: 0, vars: [lv('G(root)', L2('Gini before any question', 'endha question-um munnaadi Gini'), f4(G0), '1 − (81 + 25)/196', true)],
        cap: ['Start: all 14 days, G = 0.4592. CART will now try all <b>8</b> yes/no questions: 3 for Outlook, 3 for Temp, 1 for Humidity, 1 for Wind.', 'Start: ella 14 days, G = 0.4592. CART ippo <b>8</b> yes/no questions-um try pannum: Outlook 3, Temp 3, Humidity 1, Wind 1.'] }];
      let best = null;
      SPLITS.forEach((s, k) => {
        if (!best || s.w < best.w) best = s;
        const isBest = best === s;
        fr.push({ pic: `<div style="font-weight:700;margin-bottom:6px">${s.label}</div>${card('yes: ' + s.q.join(', '), s.Y, true)}${card('no: ' + s.rest.join(', '), s.N, true)}<div class="stepinfo" style="margin-top:6px">${L2('Best so far', 'Ippo varaikkum best')}: <b>${best.label}</b> (${f4(best.w)})</div>`, upto: k + 2, on: k + 1,
          vars: [lv('G(yes)', L2('Gini of the yes-child', 'yes-child Gini'), f4(s.gy), `1 − (${s.Y[0]}/${sum(s.Y)})² − (${s.Y[1]}/${sum(s.Y)})²`), lv('G(no)', L2('Gini of the no-child', 'no-child Gini'), f4(s.gn), `1 − (${s.N[0]}/${sum(s.N)})² − (${s.N[1]}/${sum(s.N)})²`), lv('G_split', L2('weighted Gini of this question', 'indha question weighted Gini'), f4(s.w), `${sum(s.Y)}/14 × ${f4(s.gy)} + ${sum(s.N)}/14 × ${f4(s.gn)}`, true), lv('best', L2('smallest weighted Gini so far', 'ippo varaikkum kammi weighted Gini'), f4(best.w), best.label, isBest)],
          cap: [`<b>${s.label}</b> yes [${s.Y}], no [${s.N}]. Weighted Gini = ${sum(s.Y)}/14 × ${f3(s.gy)} + ${sum(s.N)}/14 × ${f3(s.gn)} = <b>${f4(s.w)}</b>. ${isBest ? 'New best!' : `Not better than ${f4(best.w)}.`}`,
            `<b>${s.label}</b> yes [${s.Y}], no [${s.N}]. Weighted Gini = ${sum(s.Y)}/14 × ${f3(s.gy)} + ${sum(s.N)}/14 × ${f3(s.gn)} = <b>${f4(s.w)}</b>. ${isBest ? 'Pudhu best!' : `${f4(best.w)}-a vida better illa.`}`] });
      });
      fr.push({ pic: `<div class="tree"><div class="tnode">Outlook = Overcast?</div><div class="tkids"><div class="tbranch"><span class="elab">yes</span><div class="tnode leaf yes">Yes [4, 0]</div></div><div class="tbranch"><span class="elab">no</span><div class="tnode leaf" style="border-style:dashed">? [5, 5]</div></div></div></div>`, upto: SPLITS.length + 2, on: [SPLITS.indexOf(BEST) + 1, SPLITS.length + 1],
        vars: [lv('best', L2('the root question', 'root question'), 'Outlook = Overcast?', 'weighted Gini 0.3571', true), lv('ΔG', L2('Gini gain', 'Gini gain'), f4(BEST.gain), '0.4592 − 0.3571')],
        cap: ['The smallest weighted Gini is <b>0.3571</b>: the root asks <b>Outlook = Overcast?</b> (gain 0.1020). The yes-child is pure (leaf Yes); the no-child [5, 5] is searched again.', 'Kammi weighted Gini <b>0.3571</b>: root <b>Outlook = Overcast?</b> kekkum (gain 0.1020). Yes-child pure (leaf Yes); no-child [5, 5]-la thirumba search.'] });
      return fr.map(x => Object.assign({ lines }, x));
    };
    const numFrames = () => {
      const lines = [T(R`G([3,5]) = 1 - \tfrac{9 + 25}{64} = 0.4688`)].concat(THR.map(r => T(`\\text{income} \\le ${r.t}?\\ \\ [${r.L}]\\,|\\,[${r.R}] \\to ${f4(r.w)}`)), [L2('<b>Keep the SMALLEST weighted Gini</b>', '<b>Weighted Gini KAMMI-aanadha vechukko</b>')]);
      const strip = cut => `<div class="balls" style="flex-wrap:wrap">${INC.map((x, i) => `${i === cut ? '<span style="border-left:3px dashed #d97706;margin:0 6px;height:34px"></span>' : ''}<span class="ball ${INCL[i] === 'Yes' ? 'y' : 'n'}" style="width:auto;padding:0 6px">${x}</span>`).join('')}</div>`;
      const fr = [{ pic: `<div class="lhead">${L2('Incomes sorted (green = approved)', 'Incomes sort aagirukku (green = approve)')}</div>${strip(-1)}`, upto: 1, on: 0, vars: [lv('G(root)', L2('Gini of all 8 applicants', '8 applicants Gini'), '0.4688', '3 Yes, 5 No', true)],
        cap: ['The 8 incomes are <b>sorted</b>. CART tries a cut half-way between every pair of neighbours: 7 thresholds.', '8 incomes <b>sort</b> aagirukku. CART ovvoru pakkathu jodi naduvula cut vechu try pannum: 7 thresholds.'] }];
      let best = null;
      THR.forEach((r, k) => {
        if (!best || r.w < best.w) best = r;
        const isBest = best === r;
        fr.push({ pic: `<div class="lhead">income ≤ ${r.t}?</div>${strip(k + 1)}<div style="display:flex;gap:8px;margin-top:8px">${card('≤ ' + r.t, r.L, true)}${card('> ' + r.t, r.R, true)}</div>`, upto: k + 2, on: k + 1,
          vars: [lv('t', L2('threshold = midpoint', 'threshold = midpoint'), String(r.t), `(${INC[k]} + ${INC[k + 1]}) ÷ 2`), lv('G_split', L2('weighted Gini of "income ≤ t?"', '"income ≤ t?" weighted Gini'), f4(r.w), `${sum(r.L)}/8 × ${f4(r.gl)} + ${sum(r.R)}/8 × ${f4(r.gr)}`, true), lv('best', L2('smallest so far', 'ippo varaikkum kammi'), f4(best.w), `t = ${best.t}`, isBest)],
          cap: [`t = ${r.t}: left [${r.L}], right [${r.R}], weighted Gini <b>${f4(r.w)}</b>. ${isBest ? 'New best!' : `Not better than ${f4(best.w)}.`}`, `t = ${r.t}: left [${r.L}], right [${r.R}], weighted Gini <b>${f4(r.w)}</b>. ${isBest ? 'Pudhu best!' : `${f4(best.w)}-a vida better illa.`}`] });
      });
      fr.push({ pic: `<div class="tree"><div class="tnode">income ≤ 35?</div><div class="tkids"><div class="tbranch"><span class="elab">yes</span><div class="tnode leaf">No [0, 4]</div></div><div class="tbranch"><span class="elab">no</span><div class="tnode leaf yes">Yes? [3, 1]</div></div></div></div>`, upto: THR.length + 2, on: [4, THR.length + 1],
        vars: [lv('best t', L2('the chosen threshold', 'choose panna threshold'), '35', 'weighted Gini 0.1875', true), lv('ΔG', L2('Gini gain', 'Gini gain'), '0.28125', '0.4688 − 0.1875')],
        cap: ['Best question: <b>income ≤ 35?</b> Everyone at or below 30 was refused, so the yes-child is pure. Gain = 0.4688 − 0.1875 = 0.281.', 'Best question: <b>income ≤ 35?</b> 30 illa kammi irundha ellarum refuse, so yes-child pure. Gain = 0.4688 − 0.1875 = 0.281.'] });
      return fr.map(x => Object.assign({ lines }, x));
    };
    let stop = null;
    const pick = m => {
      el.querySelectorAll('.anim-chips button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
      if (stop) stop();
      stop = MK.linked(host, m === 'cat' ? catFrames() : numFrames(), { title: L2('Every candidate split', 'Ovvoru candidate split'), speed: 3000 });
    };
    el.querySelectorAll('.anim-chips button').forEach(b => b.onclick = () => pick(b.dataset.m));
    pick('cat');
    return () => { if (stop) stop(); };
  },

  /* code trace: weighted_gini([[4, 0], [5, 5]]) with both calls of gini, line by line */
  codetrace(el){
    const code = (GINI_PY + '\n\n' + WG_PY + '\n\nprint(weighted_gini([[4, 0], [5, 5]]))').split('\n').map(esc);
    const bx = (items, hi) => typeof boxes === 'function' ? boxes('groups', items, hi) : '';
    const pic = (maths, hi, out) => `${bx(['[4, 0]', '[5, 5]'], hi)}<div class="lhead" style="margin-top:8px">${L2('What this line means in maths', 'Indha line maths-la enna')}</div><div class="fbox">${maths}</div>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const f = (on, maths, vars, cap, hi, out) => ({ on, pic: pic(maths, hi, out), vars, cap });
    const GR = (v, h) => lv('groups', L2('class counts of the two children', 'rendu children class counts'), '[[4, 0], [5, 5]]', 'the argument', h);
    const N = h => lv('n', L2('examples in the parent', 'parent examples'), '14', '4 + 0 + 5 + 5', h);
    const W = (v, calc, h) => lv('w', L2('weighted Gini so far', 'ippo varaikkum weighted Gini'), v, calc, h);
    const GP = (v, calc, h) => lv('grp', L2('the child handled now', 'ippo handle panra child'), v, calc, h);
    const TOT = (v, h) => lv('total', L2('size of this child (inside gini)', 'indha child size (gini-kulla)'), v, 'sum(counts)', h);
    const C = (v, h) => lv('c', L2('count of the class handled now', 'ippo handle panra class count'), v, 'loop over counts', h);
    const P = (v, calc, h) => lv('p', L2('fraction of this class = c ÷ total', 'indha class fraction = c ÷ total'), v, calc, h);
    const G = (v, calc, h) => lv('g', L2('Gini of this child so far (starts at 1)', 'indha child Gini ippo varaikkum (1-la start)'), v, calc, h);
    const frames = [
      f(0, T(R`G = 1 - \sum_i p_i^2`), [], ['Define <code>gini(counts)</code>: it starts at 1 and subtracts p² for every class.', '<code>gini(counts)</code> define pannrom: 1-la start aagi ovvoru class-ukkum p² subtract pannum.']),
      f(8, T(R`G_{\text{split}} = \sum_{\text{grp}} \tfrac{|\text{grp}|}{n}\,G(\text{grp})`), [], ['Define <code>weighted_gini(groups)</code>: the size-weighted sum of the children\'s Gini.', '<code>weighted_gini(groups)</code> define pannrom: children Gini-oda size-weighted sum.']),
      f(15, L2('Split "Outlook = Overcast?": yes [4, 0], no [5, 5]', 'Split "Outlook = Overcast?": yes [4, 0], no [5, 5]'), [GR(0, true)], ['Call <code>weighted_gini</code> with the two children of Outlook = Overcast?.', 'Outlook = Overcast?-oda rendu children-oda <code>weighted_gini</code> call pannrom.']),
      f(9, T(R`n = 4 + 0 + 5 + 5 = 14`), [GR(), N(true)], ['<code>n</code> adds the sizes of all children: <b>14</b> days.', '<code>n</code> ella children sizes-um add pannum: <b>14</b> days.']),
      f(10, T(R`G_{\text{split}} = 0 + \ldots`), [GR(), N(), W('0', 'start at 0', true)], ['<code>w = 0</code>: we will add one weighted Gini per child.', '<code>w = 0</code>: ovvoru child-ukkum oru weighted Gini add pannuvom.']),
      f(11, L2('Child 1: Overcast [4, 0]', 'Child 1: Overcast [4, 0]'), [N(), W('0', 'start'), GP('[4, 0]', 'first child', true)], ['The loop takes the first child: <b>grp = [4, 0]</b>.', 'Loop first child-a edukkudhu: <b>grp = [4, 0]</b>.'], 0),
      f(12, T(R`\tfrac{4}{14} \times G([4,0])`) + L2(' — first we need G([4, 0]): jump into gini', ' — modhalla G([4, 0]) venum: gini-kulla pogrom'), [N(), W('0', 'start'), GP('[4, 0]', 'first child')], ['To compute this line Python first calls <b>gini([4, 0])</b>.', 'Indha line-a kandupidikka Python modhalla <b>gini([4, 0])</b> call pannum.'], 0),
      f(1, T(R`|S_v| = 4 + 0 = 4`), [GP('[4, 0]', 'counts'), TOT('4', true)], ['Inside gini: <code>total = 4</code>.', 'gini-kulla: <code>total = 4</code>.'], 0),
      f(2, T(R`G = 1 - \ldots`), [TOT('4'), G('1', 'start at 1', true)], ['<code>g = 1</code>: the "1 −" of the formula.', '<code>g = 1</code>: formula-voda "1 −".'], 0),
      f(4, T(R`p = \tfrac44 = 1`), [TOT('4'), C('4'), P('1.0', '4 / 4', true), G('1', 'start')], ['First class: c = 4, <b>p = 1.0</b>.', 'First class: c = 4, <b>p = 1.0</b>.'], 0),
      f(5, T(R`G = 1 - 1^2 = 0`), [C('4'), P('1.0', '4 / 4'), G('0.0', '1 − 1.0²', true)], ['<code>g = g - p ** 2</code> = 1 − 1 = <b>0.0</b>.', '<code>g = g - p ** 2</code> = 1 − 1 = <b>0.0</b>.'], 0),
      f(5, T(R`p = \tfrac04 = 0,\quad G = 0 - 0^2 = 0`), [C('0'), P('0.0', '0 / 4'), G('0.0', '0 − 0²', true)], ['Second class: c = 0, p = 0.0, so nothing is subtracted: g stays <b>0.0</b>.', 'Second class: c = 0, p = 0.0, so edhuvum subtract aagala: g <b>0.0</b>-laye.'], 0),
      f(6, T(R`G([4,0]) = 0\ \text{(pure)}`), [G('0.0', 'pure child', true)], ['<code>return g</code>: gini([4, 0]) = <b>0.0</b>, a pure child.', '<code>return g</code>: gini([4, 0]) = <b>0.0</b>, pure child.'], 0),
      f(12, T(R`w = 0 + \tfrac{4}{14}(0) = 0`), [N(), GP('[4, 0]', 'first child'), W('0.0', '0 + 4/14 × 0.0', true)], ['Back in weighted_gini: w = 0 + 4/14 × 0.0 = <b>0.0</b>.', 'weighted_gini-ku thirumbi: w = 0 + 4/14 × 0.0 = <b>0.0</b>.'], 0),
      f(11, L2('Child 2: Sunny or Rain [5, 5]', 'Child 2: Sunny illa Rain [5, 5]'), [N(), W('0.0', 'child 1'), GP('[5, 5]', 'second child', true)], ['Next child: <b>grp = [5, 5]</b>.', 'Adutha child: <b>grp = [5, 5]</b>.'], 1),
      f(1, T(R`|S_v| = 10`), [GP('[5, 5]', 'counts'), TOT('10', true)], ['gini([5, 5]) starts: <code>total = 10</code>.', 'gini([5, 5]) start: <code>total = 10</code>.'], 1),
      f(2, T(R`G = 1 - \ldots`), [TOT('10'), G('1', 'start at 1', true)], ['<code>g = 1</code> again (a fresh call).', 'Thirumba <code>g = 1</code> (pudhu call).'], 1),
      f(5, T(R`p = \tfrac{5}{10} = 0.5,\quad G = 1 - 0.25 = 0.75`), [C('5'), P('0.5', '5 / 10'), G('0.75', '1 − 0.5²', true)], ['Yes class: p = 0.5, g = 1 − 0.25 = <b>0.75</b>.', 'Yes class: p = 0.5, g = 1 − 0.25 = <b>0.75</b>.'], 1),
      f(5, T(R`p = 0.5,\quad G = 0.75 - 0.25 = 0.5`), [C('5'), P('0.5', '5 / 10'), G('0.5', '0.75 − 0.5²', true)], ['No class: p = 0.5, g = 0.75 − 0.25 = <b>0.5</b>.', 'No class: p = 0.5, g = 0.75 − 0.25 = <b>0.5</b>.'], 1),
      f(6, T(R`G([5,5]) = 0.5\ \text{(most mixed)}`), [G('0.5', 'half and half', true)], ['<code>return g</code>: gini([5, 5]) = <b>0.5</b>, the two-class maximum.', '<code>return g</code>: gini([5, 5]) = <b>0.5</b>, rendu classes maximum.'], 1),
      f(12, T(R`w = 0 + \tfrac{10}{14}(0.5) = 0.3571`), [N(), GP('[5, 5]', 'second child'), W('0.3571', '0.0 + 10/14 × 0.5', true)], ['w = 0.0 + 10/14 × 0.5 = <b>0.3571</b>.', 'w = 0.0 + 10/14 × 0.5 = <b>0.3571</b>.'], 1),
      f(13, T(R`G_{\text{split}} = 0.3571`), [N(), W('0.3571', 'both children', true)], ['No more children: <code>return w</code> gives <b>0.3571</b>.', 'Innum children illa: <code>return w</code> <b>0.3571</b> kudukkum.']),
      f(15, T(R`G_{\text{split}} = 0.357,\quad \Delta G = 0.4592 - 0.3571 = 0.1020`), [], ['Printed: the weighted Gini of Outlook = Overcast?, the same as the hand working. Gain = 0.4592 − 0.3571 = 0.102.', 'Print aanadhu Outlook = Overcast?-oda weighted Gini — hand working-la vandha adhe. Gain = 0.4592 − 0.3571 = 0.102.'], undefined, '0.35714285714285715'),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* formula-sheet notes in Thanglish */
const FORMULA_TG = {
  'Chance that two examples drawn at random (with replacement) have different classes. Pure node → 0.': 'Random-aa (replacement-oda) edukkura rendu examples vera class aagura chance. Pure node → 0.',
  'Largest (0.5) at p = ½, zero when p = 0 or 1.': 'p = ½-la maximum (0.5), p = 0 illa 1-la zero.',
  'Maximum when all c classes are equally likely.': 'Ella c classes-um equal chance-na maximum.',
  'Size-weighted Gini of the children of a binary split.': 'Binary split children-oda size-weighted Gini.',
  'CART chooses the split with the largest gain (smallest weighted Gini). Always ≥ 0.': 'CART gain adhigam (weighted Gini kammi) split-a choose pannum. Eppovum ≥ 0.',
  'Categorical attribute with k values; numeric attribute with n distinct values.': 'k values categorical attribute; n distinct values numeric attribute.',
  'Regression tree: impurity = variance; a leaf predicts the mean.': 'Regression tree: impurity = variance; leaf mean-a predict pannum.',
  'Cost-complexity pruning: error + α × number of leaves (Topic 15).': 'Cost-complexity pruning: error + α × leaves ennikkai (Topic 15).',
};
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, FORMULA_TG);

LESSONS.push({
 num: 17, co: 'CO1', k: 'K3', title: 'CART: Gini index', sub: 'Measure node impurity with the Gini index, find the best binary split (groupings and thresholds), and grow classification and regression trees by hand and in Python',
 formulas: [
  ['Gini impurity', R`G(S) = 1 - \sum_{i=1}^{c} p_i^2`, 'Chance that two examples drawn at random (with replacement) have different classes. Pure node → 0.'],
  ['Two classes', R`G(p) = 2p(1-p)`, 'Largest (0.5) at p = ½, zero when p = 0 or 1.'],
  ['Bounds', R`0 \le G(S) \le 1 - \tfrac{1}{c}`, 'Maximum when all c classes are equally likely.'],
  ['Weighted Gini', R`G_{\text{split}} = \frac{|S_L|}{|S|}G(S_L) + \frac{|S_R|}{|S|}G(S_R)`, 'Size-weighted Gini of the children of a binary split.'],
  ['Gini gain', R`\Delta G = G(S) - G_{\text{split}}`, 'CART chooses the split with the largest gain (smallest weighted Gini). Always ≥ 0.'],
  ['Candidate splits', R`2^{k-1} - 1 \ \text{groupings},\qquad n - 1 \ \text{thresholds}`, 'Categorical attribute with k values; numeric attribute with n distinct values.'],
  ['Variance (MSE) reduction', R`\Delta = \text{MSE}(S) - \sum_v \frac{|S_v|}{|S|}\text{MSE}(S_v),\quad \hat y_{\text{leaf}} = \bar y`, 'Regression tree: impurity = variance; a leaf predicts the mean.'],
  ['Cost-complexity', R`R_\alpha(T) = R(T) + \alpha\,|\tilde T|`, 'Cost-complexity pruning: error + α × number of leaves (Topic 15).'],
 ],
 slides: SLIDES,
 mathlab: MATHLAB,
 examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS,
 exam: EXAM,
 anims: ANIMS,
});
})();
