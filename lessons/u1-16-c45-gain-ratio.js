/* Topic 16 · C4.5: gain ratio (Unit I · Decision trees · CO1) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
/* Play Tennis (Mitchell, Machine Learning, Table 3.2): 14 days, 9 Yes and 5 No.  [yes, no] per value */
const PT = {
  Outlook:  { Sunny: [2, 3], Overcast: [4, 0], Rain: [3, 2] },
  Temp:     { Hot: [2, 2], Mild: [4, 2], Cool: [3, 1] },
  Humidity: { High: [3, 4], Normal: [6, 1] },
  Wind:     { Weak: [6, 2], Strong: [3, 3] },
};
const PLAY = ['No','No','Yes','Yes','Yes','No','Yes','No','Yes','Yes','Yes','Yes','Yes','No'];
const DAYSPLIT = Object.fromEntries(PLAY.map((p, i) => ['D' + (i + 1), p === 'Yes' ? [1, 0] : [0, 1]]));
/* the numeric weather data (Quinlan): Temperature and Humidity as numbers, same Play column */
const TEMPN = [85, 80, 83, 70, 68, 65, 64, 72, 69, 75, 75, 72, 81, 71];
const HUMN  = [85, 90, 86, 96, 80, 70, 65, 95, 70, 80, 70, 90, 75, 91];
/* "Temp > 84?" on the numeric data: only D1 (85, No) is on the right */
const HOT84 = { 'T ≤ 84': [9, 4], 'T > 84': [0, 1] };
const ALL = Object.assign({}, PT, { Day: DAYSPLIT, 'Temp>84': HOT84 });
/* Mitchell's continuous example (section 3.7.2) */
const T6 = [40, 48, 60, 72, 80, 90], L6 = ['No', 'No', 'Yes', 'Yes', 'Yes', 'No'];

const sum = a => a.reduce((x, y) => x + y, 0);
const H = c => { const t = sum(c); return t ? c.reduce((e, x) => x ? e - x / t * Math.log2(x / t) : e, 0) : 0; };
const gainOf = groups => { const par = groups.reduce((a, g) => a.map((v, i) => v + g[i]), groups[0].map(() => 0)), n = sum(par); return H(par) - groups.reduce((s, g) => s + sum(g) / n * H(g), 0); };
const siOf = groups => H(groups.map(sum));
const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const fr = (a, b) => `\\tfrac{${a}}{${b}}`;
const attrStats = name => { const g = Object.values(ALL[name]), G = gainOf(g), S = siOf(g); return { name, groups: g, sizes: g.map(sum), gain: G, si: S, ratio: S ? G / S : 0 }; };
/* split a numeric column at threshold t: counts [yes, no] on each side */
const cut = (vals, labs, t) => {
  const le = [0, 0], gt = [0, 0];
  vals.forEach((v, i) => { const side = v <= t ? le : gt; side[labs[i] === 'Yes' ? 0 : 1]++; });
  const par = [le[0] + gt[0], le[1] + gt[1]], n = sum(par);
  const after = sum(le) / n * H(le) + sum(gt) / n * H(gt), g = H(par) - after, si = H([sum(le), sum(gt)]);
  return { le, gt, after, gain: g, si, ratio: si ? g / si : 0, before: H(par) };
};
/* candidate thresholds: midpoints between neighbours (after sorting) whose classes differ */
const candidates = (vals, labs) => {
  const p = vals.map((v, i) => [v, labs[i]]).sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1)), out = [];
  for (let i = 0; i < p.length - 1; i++) if (p[i][1] !== p[i + 1][1] && p[i][0] !== p[i + 1][0]) out.push((p[i][0] + p[i + 1][0]) / 2);
  return out;
};
/* SplitInfo written out: -5/14 log 5/14 - ... */
const siTex = sizes => { const n = sum(sizes); return sizes.length > 6 ? `${sizes.length} \\times \\left(-${fr(1, n)}\\log_2 ${fr(1, n)}\\right)` : sizes.map(k => `-${fr(k, n)}\\log_2 ${fr(k, n)}`).join(' '); };
const siNum = sizes => { const n = sum(sizes); return sizes.length > 6 ? `${sizes.length} \\times ${f4(-1 / n * Math.log2(1 / n))}` : sizes.filter(k => k).map(k => f4(-k / n * Math.log2(k / n))).join(' + '); };

const TABLE = `<table class="t"><tr><th>Day</th><th>Outlook</th><th>Temp</th><th>Humidity</th><th>Wind</th><th>Play?</th></tr>${[
  ['Sunny','Hot','High','Weak'],['Sunny','Hot','High','Strong'],['Overcast','Hot','High','Weak'],['Rain','Mild','High','Weak'],
  ['Rain','Cool','Normal','Weak'],['Rain','Cool','Normal','Strong'],['Overcast','Cool','Normal','Strong'],['Sunny','Mild','High','Weak'],
  ['Sunny','Cool','Normal','Weak'],['Rain','Mild','Normal','Weak'],['Sunny','Mild','Normal','Strong'],['Overcast','Mild','High','Strong'],
  ['Overcast','Hot','Normal','Weak'],['Rain','Mild','High','Strong']].map((r, i) => `<tr><td>D${i + 1}</td>${r.map(x => `<td>${x}</td>`).join('')}<td><b style="color:${PLAY[i] === 'Yes' ? 'var(--acc)' : 'var(--red)'}">${PLAY[i]}</b></td></tr>`).join('')}</table>`;

const ENT_PY = `import math

def entropy(counts):
    total = sum(counts)
    e = 0
    for c in counts:
        if c > 0:
            p = c / total
            e = e - p * math.log2(p)
    return e

def gain(parent, groups):
    n = sum(parent)
    after = 0
    for g in groups:
        after = after + sum(g) / n * entropy(g)
    return entropy(parent) - after`;
const SI_PY = `def split_info(groups):
    n = sum(sum(g) for g in groups)
    s = 0
    for g in groups:
        q = sum(g) / n
        if q > 0:
            s = s - q * math.log2(q)
    return s

def gain_ratio(parent, groups):
    si = split_info(groups)
    if si == 0:
        return 0
    return gain(parent, groups) / si`;

/* word box: the Thanglish is given directly */
const wordBox = (w, plain, maths, ml, tg) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const yn = (y, n) => '<div class="balls">' + Array.from({ length: y }, () => '<span class="ball y">Y</span>').join('') + Array.from({ length: n }, () => '<span class="ball n">N</span>').join('') + '</div>';
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const W = (en, tg) => L2s(en, tg);   // short alias for word / symbol meanings

/* ---------- Idea 1: real life first ---------- */
const STORY_EN = `
    <p class="big">A mobile shop wrote down <b>12 customers</b>: <b>6 bought</b> a phone (<b style="color:var(--acc)">Y</b>) and <b>6 did not</b> (<b style="color:var(--red)">N</b>). The owner wants a rule for the next customer. Which first question is better?</p>
    <div class="story2">
      <div class="sq bad"><b>Question A: "What is your mobile number?"</b>
        <div class="grp2"><div>12 answers, one person each${yn(1, 0)}${yn(0, 1)}… every group "pure"</div></div>
        <p class="stepinfo">Every group has one person, so every group is pure. <b>Information gain = 1.000</b> (the maximum!). But a new customer has a <b>new</b> number: the rule cannot be used at all.</p></div>
      <div class="sq good"><b>Question B: "Is your budget above ₹15,000?"</b>
        <div class="grp2"><div>Yes (6 people)${yn(5, 1)}mostly buy</div><div>No (6 people)${yn(1, 5)}mostly do not</div></div>
        <p class="stepinfo">Two groups, both almost pure, and the question works for every new customer. <b>Information gain = 0.350</b>.</p></div>
    </div>
    <div class="remember"><b>The problem:</b> information gain picks Question A (1.000 &gt; 0.350). It is fooled by questions with <b>many answers</b>. <b>C4.5</b> divides the gain by how many ways (and how evenly) the question splits the people, the <b>split information</b>: A gets 1.000 ÷ 3.585 = <b>0.279</b>, B gets 0.350 ÷ 1 = <b>0.350</b>. Now B wins. That ratio is the <b>gain ratio</b>.</div>
    <p style="margin:12px 0 4px"><b>The same trap in real data:</b></p>
    <div class="uses"><div>🏦 <b>Bank</b>: account number, PAN number</div><div>🏥 <b>Hospital</b>: patient ID, admission date</div><div>🎓 <b>College</b>: roll number</div><div>🛒 <b>Shop</b>: bill number, phone number</div></div>`;
const STORY_TG = `
    <p class="big">Oru mobile shop <b>12 customers</b>-a ezhudhi vechirukku: <b>6 per</b> phone vaanginaanga (<b style="color:var(--acc)">Y</b>), <b>6 per</b> vaangala (<b style="color:var(--red)">N</b>). Adutha customer-ku owner-ku oru rule venum. Endha first question nalladhu?</p>
    <div class="story2">
      <div class="sq bad"><b>Question A: "Unga mobile number enna?"</b>
        <div class="grp2"><div>12 answers, ovvonnukkum oru aal${yn(1, 0)}${yn(0, 1)}… ella group-um "pure"</div></div>
        <p class="stepinfo">Ovvoru group-layum oru aal dhaan, so ella group-um pure. <b>Information gain = 1.000</b> (maximum!). Aana pudhu customer-ku <b>pudhu</b> number: indha rule-a use panna-ve mudiyaadhu.</p></div>
      <div class="sq good"><b>Question B: "Unga budget ₹15,000-ku mela-yaa?"</b>
        <div class="grp2"><div>Aamaa (6 per)${yn(5, 1)}perumbaalum vaanguvaanga</div><div>Illa (6 per)${yn(1, 5)}perumbaalum vaanga maattaanga</div></div>
        <p class="stepinfo">Rendu groups, rendum kittatthatta pure, ovvoru pudhu customer-kkum indha question work aagum. <b>Information gain = 0.350</b>.</p></div>
    </div>
    <div class="remember"><b>Problem:</b> information gain Question A-va choose pannum (1.000 &gt; 0.350). <b>Niraiya answers</b> irukura questions-aal adhu emaandhudum. <b>C4.5</b> gain-a, question makkala evlo vazhi-la (evlo samamaa) pirikkudhu nu solra <b>split information</b>-aal divide pannum: A = 1.000 ÷ 3.585 = <b>0.279</b>, B = 0.350 ÷ 1 = <b>0.350</b>. Ippo B jeyikkudhu. Andha ratio dhaan <b>gain ratio</b>.</div>
    <p style="margin:12px 0 4px"><b>Real data-la idhe trap:</b></p>
    <div class="uses"><div>🏦 <b>Bank</b>: account number, PAN number</div><div>🏥 <b>Hospital</b>: patient ID, admission date</div><div>🎓 <b>College</b>: roll number</div><div>🛒 <b>Shop</b>: bill number, phone number</div></div>`;
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? The mobile shop\'s first question', b: STORY_EN, tb: STORY_TG,
  help: { say: 'A question with a different answer for every person splits the data into groups of one. Such groups are always pure, so information gain loves them, but they are useless for new people. Dividing by the split information punishes questions with many answers.',
    words: [['Many-valued attribute', W('a column with many different values (phone number, roll number, date)', 'niraiya vera vera values irukura column (phone number, roll number, date)')], ['Split information', W('how many ways, and how evenly, a question splits the examples', 'question examples-a evlo vazhi-la, evlo samamaa pirikkudhu')], ['Gain ratio', W('information gain ÷ split information', 'information gain ÷ split information')]],
    steps: [['Before any question: 6 buy, 6 do not.', R`H([6,6]) = 1`], ['Question A: 12 groups of 1, each pure.', R`H(S\mid A) = 0,\quad \text{Gain}(A) = 1 - 0 = 1`], ['Question B: groups [5, 1] and [1, 5].', R`H([5,1]) = H([1,5]) = 0.650,\quad \text{Gain}(B) = 1 - 0.650 = 0.350`], ['Split information = entropy of the group sizes.', R`\text{SI}(A) = \log_2 12 = 3.585,\quad \text{SI}(B) = H([6,6]) = 1`], ['Gain ratio = gain ÷ split information.', R`\text{GR}(A) = \tfrac{1}{3.585} = 0.279,\quad \text{GR}(B) = \tfrac{0.350}{1} = 0.350`]],
    answer: 'Gain picks A (the phone number), which is useless. The gain ratio picks B (the budget): 0.350 > 0.279.',
    tg: { say: 'Ovvoru aalukkum vera answer kudukura question data-va oru aal groups-aa pirikkum. Andha groups eppovum pure, so information gain-ku adhu romba pidikkum, aana pudhu aalukku useless. Split information-aal divide panna niraiya answers irukura questions-ku thandanai kidaikkum.',
      steps: ['Endha question-um kekkuradhukku munnaadi: 6 vaanguvaanga, 6 illa.', 'Question A: 12 groups, ovvonnulayum 1 aal, ellam pure.', 'Question B: groups [5, 1], [1, 5].', 'Split information = group sizes-oda entropy.', 'Gain ratio = gain ÷ split information.'],
      answer: 'Gain A-va (phone number) choose pannum, adhu useless. Gain ratio B-ya (budget) choose pannum: 0.350 > 0.279.' } },
  check: { q: 'Which question does the gain ratio choose here?', opts: [['A: mobile number (ratio 0.279)', 'A: mobile number (ratio 0.279)'], ['B: budget (ratio 0.350)', 'B: budget (ratio 0.350)'], ['Both are equal', 'Rendum same']], ans: 1,
    why: 'B has the larger gain ratio (0.350 > 0.279), even though A has the larger gain.', hint: 'Compare the ratios, not the gains.',
    tg: { q: 'Inga gain ratio endha question-a choose pannum?', why: 'A-ku gain adhigam-naalum, B-ku gain ratio adhigam (0.350 > 0.279).', hint: 'Gains-a illa, ratios-a compare pannunga.' } } };

/* ---------- Idea 2: maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`\dfrac{|S_v|}{|S|}`, 'q = sum(g) / n', 'share of the examples that go to branch v (the size of the group, not its classes)', 'branch v-ku pogura examples pangu (group size; classes illa)'],
  ['#6d4bc2', R`\sum_{v}`, 'for g in groups:', '"for every branch": the Σ becomes a loop', '"ovvoru branch-ukkum": Σ loop aagudhu'],
  ['#0f766e', R`-\,\tfrac{|S_v|}{|S|}\log_2\tfrac{|S_v|}{|S|}`, 's = s - q * math.log2(q)', 'one term of the split information; note the minus', 'split information-oda oru term; minus-a gavaninga'],
  ['#0f766e', R`\text{SplitInfo}(S, A)`, 'return s', 'the finished sum: the entropy of the group sizes', 'mudinja sum: group sizes-oda entropy'],
  ['#c9403a', R`\text{SplitInfo} = 0`, 'if si == 0: return 0', 'one branch only: the ratio is undefined, so give 0 (never divide by 0)', 'oru branch mattum: ratio undefined, so 0 kudu (0-aal divide pannaadheenga)'],
  ['#d97706', R`\dfrac{\text{Gain}(S,A)}{\text{SplitInfo}(S,A)}`, 'return gain(parent, groups) / si', 'the gain ratio', 'gain ratio'],
  ['#2e44b8', R`t = \tfrac{a_i + a_{i+1}}{2}`, 't = (v[i] + v[i + 1]) / 2', 'a candidate threshold: the midpoint of two neighbours after sorting', 'candidate threshold: sort panna appuram rendu pakkathu values-oda naduvula'],
  ['#6d4bc2', R`c_i \ne c_{i+1}`, 'if labs[i] != labs[i + 1]:', 'only where the class changes', 'class maarura idathula mattum'],
  ['#d97706', R`\text{Gain}(A) \ge \overline{\text{Gain}}`, 'ok = [a for a in gains if gains[a] >= avg]', 'C4.5: keep only attributes with at least average gain', 'C4.5: average gain-ku mela irukura attributes mattum'],
  ['#0f766e', R`\arg\max_{A \in \text{ok}} \text{GainRatio}(A)`, 'best = max(ok, key=ratios.get)', 'among those, pick the largest gain ratio', 'adhula periya gain ratio-va edu'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every part of the formula is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the formulas with the line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, formula-voda ovvoru piece-ayum adha kandupidikura line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Notice:</b> <code>split_info</code> is the <b>same loop</b> as <code>entropy</code>; only the input changes: the <b>group sizes</b> instead of the class counts. So you can even write <code>split_info = entropy([sum(g) for g in groups])</code>.', '<b>Gavaninga:</b> <code>split_info</code>-um <code>entropy</code>-um <b>ore loop</b> dhaan; input mattum maarudhu: class counts-ku badhila <b>group sizes</b>. Adhanaala <code>split_info = entropy([sum(g) for g in groups])</code> nu kooda ezhudhalaam.')}</div>`,
  help: { say: 'Each symbol of the formulas has a matching piece of code. A fraction becomes a division, a Σ becomes a loop that adds, "do not divide by zero" becomes an if, and "choose the largest" becomes max.',
    steps: [['Share of examples in a branch:', R`q = \tfrac{|S_v|}{|S|} = \tfrac{5}{14} = 0.3571`], ['One term of SplitInfo:', R`-q\log_2 q = -0.3571 \times (-1.4854) = 0.5305`], ['Add the terms for Sunny, Overcast, Rain:', R`0.5305 + 0.5164 + 0.5305 = 1.5774`], ['Guard, then divide:', R`\text{si} \ne 0 \Rightarrow \tfrac{0.2467}{1.5774} = 0.1564`]],
    answer: 'split_info([[2,3],[4,0],[3,2]]) = 1.5774 and gain_ratio = 0.1564.',
    tg: { say: 'Formula-la ovvoru symbol-ukkum oru code piece irukku. Fraction → division, Σ → add panra loop, "0-aal divide pannaadhe" → if, "periyadha choose pannu" → max.',
      steps: ['Oru branch-la examples pangu:', 'SplitInfo-oda oru term:', 'Sunny, Overcast, Rain terms-a add pannunga:', 'Guard, appuram divide:'],
      answer: 'split_info([[2,3],[4,0],[3,2]]) = 1.5774, gain_ratio = 0.1564.' } },
  check: { q: 'In <code>split_info</code>, what is <code>q</code> for the Overcast branch of Outlook (4 of 14 days, all Yes)?', opts: ['4 / 14 = 0.2857', '4 / 4 = 1', '0 / 4 = 0'], ans: 0,
    why: 'Split information uses only the size of the branch: 4 of the 14 days go to Overcast, so q = 4/14. The classes inside do not matter.', hint: 'SplitInfo looks at group sizes, not at Yes / No.',
    tg: { q: '<code>split_info</code>-la Outlook-oda Overcast branch-ku (14-la 4 days, ellame Yes) <code>q</code> enna?', why: 'Split information branch size-a mattum dhaan paakkum: 14-la 4 days Overcast-ku pogudhu, so q = 4/14. Ulla irukura classes mukkiyam illa.', hint: 'SplitInfo group sizes-a paakkum, Yes / No-va illa.' } } };

/* ---------- Idea 3: fill in the working, box by box ---------- */
const FILL = [
  { lv: 'b', t: 'Gain ratio of Outlook', q: 'Outlook splits the 14 days into Sunny (5), Overcast (4) and Rain (5). Gain(Outlook) = 0.2467. Find the gain ratio (4 decimal places).',
    steps: [{ l: 'Share of the Sunny branch:', pre: R`q = \tfrac{5}{14} =`, ans: 0.3571, hint: '5 ÷ 14.' },
      { l: 'Term for Sunny (Rain is the same):', pre: R`-0.3571\log_2 0.3571 =`, ans: 0.5305, tol: 0.0006, hint: 'log₂ 0.3571 = −1.4854. Multiply by −0.3571.' },
      { l: 'Term for Overcast (q = 4/14 = 0.2857):', pre: R`-0.2857\log_2 0.2857 =`, ans: 0.5164, tol: 0.0006, hint: 'log₂ 0.2857 = −1.8074. Multiply by −0.2857.' },
      { l: 'Split information:', pre: R`0.5305 + 0.5164 + 0.5305 =`, ans: 1.5774, tol: 0.0006, hint: 'Add the three terms.' },
      { l: 'Gain ratio:', pre: R`\tfrac{0.2467}{1.5774} =`, ans: 0.1564, tol: 0.0006, hint: 'Gain ÷ split information.' }],
    answer: 'SplitInfo(Outlook) = 1.5774, GainRatio(Outlook) = 0.1564.',
    tg: { t: 'Outlook-oda gain ratio', q: 'Outlook 14 days-a Sunny (5), Overcast (4), Rain (5)-aa pirikkudhu. Gain(Outlook) = 0.2467. Gain ratio kandupidinga (4 decimal places).',
      steps: ['Sunny branch pangu:', 'Sunny term (Rain-um adhe):', 'Overcast term (q = 4/14 = 0.2857):', 'Split information:', 'Gain ratio:'],
      hints: ['5 ÷ 14.', 'log₂ 0.3571 = −1.4854. −0.3571-aal multiply pannunga.', 'log₂ 0.2857 = −1.8074. −0.2857-aal multiply pannunga.', 'Moonu terms-ayum add pannunga.', 'Gain ÷ split information.'], answer: 'SplitInfo(Outlook) = 1.5774, GainRatio(Outlook) = 0.1564.' } },
  { lv: 'a', t: 'Threshold 85 on Mitchell\'s temperatures', q: 'Temperature 40 48 60 72 80 90, PlayTennis No No Yes Yes Yes No. Test the threshold <b>t = 85</b>: left (≤ 85) = [3 Yes, 2 No], right (&gt; 85) = [0 Yes, 1 No]. Find its gain and gain ratio.',
    steps: [{ l: 'Entropy of the left side:', pre: R`H([3,2]) =`, ans: 0.971, tol: 0.0006, hint: '−0.6 log₂ 0.6 − 0.4 log₂ 0.4 = 0.4422 + 0.5288.' },
      { l: 'Weighted entropy after (right side is pure):', pre: R`\tfrac{5}{6}(0.9710) + \tfrac{1}{6}(0) =`, ans: 0.8091, tol: 0.0006, hint: '5/6 = 0.8333; multiply by 0.9710.' },
      { l: 'Gain (the parent [3, 3] has H = 1):', pre: R`1 - 0.8091 =`, ans: 0.1909, tol: 0.0006, hint: 'Before − after.' },
      { l: 'Split information of sizes 5 and 1:', pre: R`H([5,1]) =`, ans: 0.65, tol: 0.0006, hint: '−(5/6) log₂(5/6) − (1/6) log₂(1/6) = 0.2192 + 0.4308.' },
      { l: 'Gain ratio:', pre: R`\tfrac{0.1909}{0.6500} =`, ans: 0.2937, tol: 0.0012, hint: 'Gain ÷ split information.' }],
    answer: 'Gain(t = 85) = 0.1909, ratio 0.294. Compare t = 54: gain 0.4591, so 54 is the better threshold.',
    tg: { t: 'Mitchell temperatures-la threshold 85', q: 'Temperature 40 48 60 72 80 90, PlayTennis No No Yes Yes Yes No. <b>t = 85</b> threshold-a test pannunga: left (≤ 85) = [3 Yes, 2 No], right (&gt; 85) = [0 Yes, 1 No]. Gain-um gain ratio-vum kandupidinga.',
      steps: ['Left side entropy:', 'Appuram weighted entropy (right side pure):', 'Gain (parent [3, 3], H = 1):', 'Sizes 5, 1-oda split information:', 'Gain ratio:'],
      hints: ['−0.6 log₂ 0.6 − 0.4 log₂ 0.4 = 0.4422 + 0.5288.', '5/6 = 0.8333; 0.9710-aal multiply.', 'Munnaadi − appuram.', '−(5/6) log₂(5/6) − (1/6) log₂(1/6) = 0.2192 + 0.4308.', 'Gain ÷ split information.'], answer: 'Gain(t = 85) = 0.1909, ratio 0.294. t = 54-oda compare: gain 0.4591, so 54 dhaan nalla threshold.' } },
  { lv: 'a', t: 'Gain with a missing value (C4.5)', q: 'Humidity of D1 is missing. The 13 known days are [9 Yes, 4 No]; High = [3, 3], Normal = [6, 1]. Find C4.5\'s gain = F × (gain on the known days).',
    steps: [{ l: 'Entropy of the known days:', pre: R`H([9,4]) =`, ans: 0.8905, tol: 0.0006, hint: '−(9/13) log₂(9/13) − (4/13) log₂(4/13) = 0.3673 + 0.5232.' },
      { l: 'Weighted entropy after (H([3,3]) = 1, H([6,1]) = 0.5917):', pre: R`\tfrac{6}{13}(1) + \tfrac{7}{13}(0.5917) =`, ans: 0.7801, tol: 0.0006, hint: '0.4615 + 0.3186.' },
      { l: 'Gain on the known days:', pre: R`0.8905 - 0.7801 =`, ans: 0.1104, tol: 0.0006, hint: 'Before − after.' },
      { l: 'Fraction of days whose value is known:', pre: R`F = \tfrac{13}{14} =`, ans: 0.9286, tol: 0.0006, hint: '13 ÷ 14.' },
      { l: 'C4.5 gain:', pre: R`0.9286 \times 0.1104 =`, ans: 0.1025, tol: 0.0006, hint: 'Multiply F by the gain on the known days.' }],
    answer: 'Gain(Humidity) = 0.1025 with one missing value (0.1518 when nothing is missing).',
    tg: { t: 'Missing value irukkum bodhu gain (C4.5)', q: 'D1-oda Humidity missing. Therinja 13 days [9 Yes, 4 No]; High = [3, 3], Normal = [6, 1]. C4.5 gain = F × (therinja days-la gain) kandupidinga.',
      steps: ['Therinja days-oda entropy:', 'Appuram weighted entropy (H([3,3]) = 1, H([6,1]) = 0.5917):', 'Therinja days-la gain:', 'Value therinja days-oda fraction:', 'C4.5 gain:'],
      hints: ['−(9/13) log₂(9/13) − (4/13) log₂(4/13) = 0.3673 + 0.5232.', '0.4615 + 0.3186.', 'Munnaadi − appuram.', '13 ÷ 14.', 'F-a known gain-aal multiply pannunga.'], answer: 'Oru missing value-oda Gain(Humidity) = 0.1025 (edhuvum missing illaama 0.1518).' } },
];

/* ---------- Idea 4: the project, a C4.5 root chooser ---------- */
const C45_HEAD = `import math

names = ["Day", "Outlook", "Temp", "Humidity", "Wind"]
rows = [
    ["D1", "Sunny", 85, 85, "Weak", "No"],
    ["D2", "Sunny", 80, 90, "Strong", "No"],
    ["D3", "Overcast", 83, 86, "Weak", "Yes"],
    ["D4", "Rain", 70, 96, "Weak", "Yes"],
    ["D5", "Rain", 68, 80, "Weak", "Yes"],
    ["D6", "Rain", 65, 70, "Strong", "No"],
    ["D7", "Overcast", 64, 65, "Strong", "Yes"],
    ["D8", "Sunny", 72, 95, "Weak", "No"],
    ["D9", "Sunny", 69, 70, "Weak", "Yes"],
    ["D10", "Rain", 75, 80, "Weak", "Yes"],
    ["D11", "Sunny", 75, 70, "Strong", "Yes"],
    ["D12", "Overcast", 72, 90, "Strong", "Yes"],
    ["D13", "Overcast", 81, 75, "Weak", "Yes"],
    ["D14", "Rain", 71, 91, "Strong", "No"],
]
numeric = [2, 3]          # Temp and Humidity are numbers

def entropy(labels):
    e = 0
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        e = e - p * math.log2(p)
    return e

def gain_of_parts(parts):
    labels = [lab for part in parts for lab in part]
    n = len(labels)
    return entropy(labels) - sum(len(p) / n * entropy(p) for p in parts)
`;
const C45_TAIL = `
def parts_for(col):
    labels = [r[-1] for r in rows]
    if col in numeric:
        t, g = best_threshold([r[col] for r in rows], labels)
        if t is None:
            return None, []
        left = [r[-1] for r in rows if r[col] <= t]
        right = [r[-1] for r in rows if r[col] > t]
        return f"{names[col]} <= {t:g}", [left, right]
    values = sorted(set(r[col] for r in rows))
    return names[col], [[r[-1] for r in rows if r[col] == v] for v in values]

report = []
for col in range(len(names)):
    test, parts = parts_for(col)
    if not parts:
        continue
    sizes = [len(p) for p in parts]
    g = gain_of_parts(parts)
    si = split_info(sizes)
    ratio = g / si if si else 0
    report.append({"name": test, "gain": g, "ratio": ratio, "sizes": sizes})
    print(f"{test:16} gain {g:.4f}  split {si:.4f}  ratio {ratio:.4f}")
print("Root:", choose(report))`;
const PROJECT = { label: 'Project', title: 'A C4.5 root chooser for the numeric weather data',
  story: 'This is how C4.5 chooses the first question. The data has an ID column (<b>Day</b>), two categorical columns (<b>Outlook</b>, <b>Wind</b>) and two <b>numeric</b> columns (<b>Temp</b>, <b>Humidity</b>). <code>entropy</code>, <code>gain_of_parts</code>, the report and the printing are written for you.',
  task: 'Complete three functions. (1) <code>split_info(sizes)</code>: the entropy of the group sizes. (2) <code>best_threshold(values, labels, min_cases=2)</code>: sort, try the midpoints where the class changes (and the value changes), keep only cuts with at least <code>min_cases</code> examples on each side, and return <code>(t, gain)</code> with the largest gain, or <code>(None, 0)</code>. (3) <code>choose(report)</code>: keep tests where at least two branches have ≥ 2 examples, then keep tests with gain ≥ the average gain of those, and return the name with the largest ratio. The program should end with <code>Root: Outlook</code>.',
  starter: `${C45_HEAD}
def split_info(sizes):
    # entropy of the group sizes (sizes is a list like [5, 4, 5])
    return 1

def best_threshold(values, labels, min_cases=2):
    # 1. sort the (value, label) pairs
    # 2. for each neighbour pair where the label AND the value change:
    #    t = midpoint; skip it if a side has fewer than min_cases examples
    # 3. return (best t, its gain), or (None, 0) if there is no cut
    return None, 0

def choose(report):
    # report: list of {"name", "gain", "ratio", "sizes"}
    # 1. keep tests where at least two branches have >= 2 examples
    # 2. keep tests whose gain >= the average gain of the tests from step 1
    # 3. return the name with the largest ratio
    return "?"
${C45_TAIL}`,
  sol: `${C45_HEAD}
def split_info(sizes):
    n = sum(sizes)
    s = 0
    for k in sizes:
        if k > 0:
            s = s - k / n * math.log2(k / n)
    return s

def best_threshold(values, labels, min_cases=2):
    pairs = sorted(zip(values, labels))
    n = len(pairs)
    best_t, best_g = None, 0
    for i in range(n - 1):
        if pairs[i][1] != pairs[i + 1][1] and pairs[i][0] != pairs[i + 1][0]:
            if i + 1 < min_cases or n - i - 1 < min_cases:
                continue
            t = (pairs[i][0] + pairs[i + 1][0]) / 2
            left = [lab for v, lab in pairs[:i + 1]]
            right = [lab for v, lab in pairs[i + 1:]]
            g = gain_of_parts([left, right])
            if best_t is None or g > best_g:
                best_t, best_g = t, g
    return best_t, best_g

def choose(report):
    ok = [r for r in report if sum(1 for k in r["sizes"] if k >= 2) >= 2]
    if not ok:
        return None
    avg = sum(r["gain"] for r in ok) / len(ok)
    good = [r for r in ok if r["gain"] >= avg]
    return max(good, key=lambda r: r["ratio"])["name"]
${C45_TAIL}`,
  input: '',
  tests: [['split_info([5, 4, 5]) = 1.5774', 'abs(split_info([5, 4, 5]) - 1.5774) < 0.001'],
    ['split_info([14]) = 0 and split_info([1] * 14) = log₂ 14', 'split_info([14]) == 0 and abs(split_info([1] * 14) - 3.8074) < 0.001'],
    ['Mitchell: best_threshold([40,48,60,72,80,90], …) = (54, 0.459)', "(lambda r: isinstance(r, tuple) and r[0] == 54 and abs(r[1] - 0.4591) < 0.001)(best_threshold([40, 48, 60, 72, 80, 90], ['No', 'No', 'Yes', 'Yes', 'Yes', 'No']))"],
    ['Humidity: best threshold 82.5; Temp: 70.5 (84 has only 1 day on one side)', "best_threshold([r[3] for r in rows], [r[-1] for r in rows])[0] == 82.5 and best_threshold([r[2] for r in rows], [r[-1] for r in rows])[0] == 70.5"],
    ['choose on another report gives B (filter, then the best ratio)', "choose([{'name': 'A', 'gain': 0.30, 'ratio': 0.10, 'sizes': [5, 5]}, {'name': 'B', 'gain': 0.25, 'ratio': 0.30, 'sizes': [6, 4]}, {'name': 'C', 'gain': 0.05, 'ratio': 0.50, 'sizes': [5, 5]}, {'name': 'S', 'gain': 0.20, 'ratio': 0.90, 'sizes': [9, 1]}, {'name': 'ID', 'gain': 0.90, 'ratio': 0.27, 'sizes': [1] * 10}]) == 'B'"],
    ['prints Root: Outlook', /Root:\s*Outlook/]],
  hint: 'split_info: the entropy loop over sizes. best_threshold: pairs = sorted(zip(values, labels)); for i in range(n - 1) check the label and value change and the sizes i + 1 and n - i - 1; left / right = the labels before / after i + 1. choose: ok = [r for r in report if sum(1 for k in r["sizes"] if k >= 2) >= 2]; avg = mean gain of ok; good = gain ≥ avg; max(good, key=lambda r: r["ratio"])["name"].',
  tg: { story: 'C4.5 first question-a epdi choose pannudhu nu idhu dhaan. Data-la oru ID column (<b>Day</b>), rendu categorical columns (<b>Outlook</b>, <b>Wind</b>), rendu <b>numeric</b> columns (<b>Temp</b>, <b>Humidity</b>). <code>entropy</code>, <code>gain_of_parts</code>, report, printing ellam already ezhudhirukku.',
    task: 'Moonu functions-a complete pannunga. (1) <code>split_info(sizes)</code>: group sizes-oda entropy. (2) <code>best_threshold(values, labels, min_cases=2)</code>: sort panni, class maarura (value-um maarura) idathula midpoints try panni, rendu pakkamum kurainjadhu <code>min_cases</code> examples irukura cuts mattum vechu, periya gain irukura <code>(t, gain)</code>-a return pannunga, illa-na <code>(None, 0)</code>. (3) <code>choose(report)</code>: kurainjadhu rendu branches-la ≥ 2 examples irukura tests mattum, appuram avangaloda average gain-ku mela irukura tests mattum, adhula periya ratio name-a return. Program kadaisiya <code>Root: Outlook</code> nu print pannanum.',
    plan: '(1) split_info = entropy loop, ana class counts-ku badhila sizes. (2) sorted(zip(...)) → neighbour pairs → label, value rendum maaranum → rendu side size check → midpoint → gain_of_parts([left, right]) → periyadha vechukko. (3) min-cases filter → average gain → gain ≥ avg → max ratio.',
    hint: 'split_info: sizes mela entropy loop. best_threshold: pairs = sorted(zip(values, labels)); for i in range(n - 1)-la label, value change, sizes i + 1, n - i - 1 check; left / right = i + 1-ku munnaadi / appuram labels. choose: ok = [r for r in report if sum(1 for k in r["sizes"] if k >= 2) >= 2]; avg = ok-oda mean gain; good = gain ≥ avg; max(good, key=lambda r: r["ratio"])["name"].' } };

/* ---------- Idea 5: mistakes this topic's code often has ---------- */
const ALERTS = [
  { code: /math\.log\s*\(/, en: 'You used <code>math.log</code>: that is the <b>natural log</b> (ln). Split information and entropy use <b>log base 2</b>: <code>math.log2(q)</code>.', tg: '<code>math.log</code> use pannirukeenga: adhu <b>natural log</b> (ln). Split information, entropy rendukkum <b>log base 2</b>: <code>math.log2(q)</code>.' },
  { code: /\/\s*(si|split_info\s*\(|split\b)/, no: /==\s*0|<=\s*0|if\s+not\s+si|if\s+si\b|else\s+0/, en: 'You divide by the split information without checking for <b>0</b>. An attribute with one value has SplitInfo = 0 → <b>ZeroDivisionError</b>. Write <code>if si == 0: return 0</code> first.', tg: 'Split information 0-aa nu check pannaama divide pannirukeenga. Oru value mattum irukura attribute-ku SplitInfo = 0 → <b>ZeroDivisionError</b>. Modhalla <code>if si == 0: return 0</code> ezhudhunga.' },
  { code: /def (best_threshold|candidates)/, no: /sort/, en: 'Thresholds are found on the <b>sorted</b> values. Sort the (value, label) pairs first: <code>pairs = sorted(zip(values, labels))</code>.', tg: 'Thresholds <b>sort</b> panna values-la dhaan kandupidikkanum. Modhalla (value, label) pairs-a sort pannunga: <code>pairs = sorted(zip(values, labels))</code>.' },
  { code: /def (best_threshold|candidates)/, no: /\/\s*2/, en: 'A candidate threshold is the <b>midpoint</b> of two neighbours: <code>(a + b) / 2</code>, for example (48 + 60) / 2 = 54.', tg: 'Candidate threshold = rendu pakkathu values-oda <b>naduvu</b>: <code>(a + b) / 2</code>, udhaaranam (48 + 60) / 2 = 54.' },
  { code: /\w\s*\/\/\s*\w/, en: '<code>//</code> is <b>integer division</b>: 5 // 14 = 0. Use <code>/</code> to get a fraction.', tg: '<code>//</code> = <b>integer division</b>: 5 // 14 = 0. Fraction venum-na <code>/</code> use pannunga.' },
  { code: /return\s+"\?"|return\s+1\s*$|return\s+None,\s*0\s*$/m, en: 'A function still returns its placeholder value (<code>"?"</code>, <code>1</code> or <code>None, 0</code>): fill in the steps given in the comments.', tg: 'Oru function innum placeholder value dhaan return pannudhu (<code>"?"</code>, <code>1</code>, illa <code>None, 0</code>): comments-la sonna steps-a fill pannunga.' },
  { code: /def choose/, no: />=\s*avg|>=\s*average|>=\s*mean/, en: 'C4.5 first keeps the attributes whose gain is <b>at least the average</b> (<code>gain &gt;= avg</code>), and only then picks the largest ratio. Without the filter a tiny split with SplitInfo ≈ 0 can win.', tg: 'C4.5 modhalla gain <b>average-ku mela</b> irukura attributes-a mattum vechukkum (<code>gain &gt;= avg</code>), appuram dhaan periya ratio-va edukkum. Filter illaama SplitInfo ≈ 0 irukura chinna split jeyichidum.' },
];

LESSONS.push({
 num: 16, co: 'CO1', k: 'K3', title: 'C4.5: gain ratio', sub: 'Why information gain is fooled by many-valued attributes, and how C4.5 fixes it with the gain ratio, thresholds for numbers and missing values',

 formulas: [
  ['Split information', R`\text{SplitInfo}(S,A) = -\sum_{v=1}^{k} \frac{|S_v|}{|S|}\log_2\frac{|S_v|}{|S|}`, L2s('The entropy of the group sizes made by A (classes are not used). k = number of values of A.', 'A pannura group sizes-oda entropy (classes use pannala). k = A-oda values ennikkai.')],
  ['Gain ratio', R`\text{GainRatio}(S,A) = \frac{\text{Gain}(S,A)}{\text{SplitInfo}(S,A)}`, L2s('C4.5 divides the gain by the split information to punish attributes with many values.', 'Niraiya values attributes-ku thandanai kudukka C4.5 gain-a split information-aal divide pannum.')],
  ['Largest split information', R`0 \le \text{SplitInfo}(S,A) \le \log_2 k`, L2s('Equal to log₂ k when all k groups have the same size (Day: log₂ 14 = 3.807); 0 when there is one group.', 'Ella k groups-um same size-na log₂ k (Day: log₂ 14 = 3.807); oru group mattum-na 0.')],
  ['C4.5 choice rule', R`A^* = \arg\max_{A:\ \text{Gain}(A) \ge \overline{\text{Gain}}} \text{GainRatio}(S,A)`, L2s('Keep attributes with at least average gain (avoids SplitInfo ≈ 0), then take the largest ratio.', 'Average gain-ku mela irukura attributes mattum vechu (SplitInfo ≈ 0 thavirkka), periya ratio-va edunga.')],
  ['Threshold for a number', R`t = \frac{a_i + a_{i+1}}{2},\quad c_i \ne c_{i+1}`, L2s('Sort the values; try midpoints where the class changes; keep the t with the largest Gain(S, A ≤ t).', 'Values-a sort pannunga; class maarura idathula midpoints try pannunga; periya Gain(S, A ≤ t) irukura t-a vechukkonga.')],
  ['Gain with missing values', R`\text{Gain}(S,A) = F \times \Big(H(S_{\text{known}}) - \sum_v \frac{|S_v|}{|S_{\text{known}}|}H(S_v)\Big)`, L2s('F = fraction of examples whose value of A is known (C4.5).', 'F = A-oda value therinja examples fraction (C4.5).')],
  ['Attribute cost', R`\frac{\text{Gain}^2(S,A)}{\text{Cost}(A)},\qquad \frac{2^{\text{Gain}(S,A)} - 1}{(\text{Cost}(A) + 1)^w}`, L2s('Tan & Schlimmer; Nunez (0 ≤ w ≤ 1). Prefer cheap attributes when gains are close.', 'Tan & Schlimmer; Nunez (0 ≤ w ≤ 1). Gains kittatthatta same-na cheap attributes-a prefer pannum.')],
 ],

 slides: [
  STORY_SLIDE,
  { k: 'The problem', t: 'Information gain loves the Day column', b: `
    <p class="big">In Topic 12 we found the information gain of every attribute of the Play Tennis data (9 Yes, 5 No, H(S) = 0.940). Now add the column <b>Day</b> (D1 … D14) as if it were an attribute.</p>
    <div style="max-height:200px;overflow:auto">${TABLE}</div>
    <table class="t"><tr><th>Attribute</th><th>Number of values</th><th>Gain</th></tr>
      <tr><td>Outlook</td><td>3</td><td>0.247</td></tr><tr><td>Humidity</td><td>2</td><td>0.152</td></tr><tr><td>Wind</td><td>2</td><td>0.048</td></tr><tr><td>Temp</td><td>3</td><td>0.029</td></tr>
      <tr><td><b>Day</b></td><td><b>14</b></td><td><b style="color:var(--red)">0.940 ✗</b> (the maximum)</td></tr></table>
    <p style="margin:12px 0 4px"><b>Words we use in this topic</b> (each is explained again before we use it):</p>
    <div class="glossary">
      <div><b>Many-valued attribute</b>A column with many different values: Day, roll number, phone number, date.</div>
      <div><b>Split information</b>How many ways, and how evenly, an attribute splits the examples. It is the entropy of the group sizes.</div>
      <div><b>Gain ratio</b>Information gain ÷ split information. C4.5 chooses with it.</div>
      <div><b>C4.5</b>Quinlan's improved version of ID3 (1993): gain ratio, numbers, missing values, pruning.</div>
      <div><b>Continuous attribute</b>A column of numbers (Temperature 64 … 85), not a few names.</div>
      <div><b>Threshold</b>A cut point t that turns a number into a yes / no question: "Temp ≤ t?".</div>
      <div><b>Missing value</b>An empty cell: the value was not recorded for that example.</div>
      <div><b>Attribute cost</b>The price of measuring an attribute (a blood test costs more than a thermometer).</div>
    </div>
    <div class="remember"><b>Our goal:</b> a score that still likes pure groups, but does not reward an attribute just for having many values. That score is the <b>gain ratio</b>.</div>`,
    tb: `
    <p class="big">Topic 12-la Play Tennis data-voda (9 Yes, 5 No, H(S) = 0.940) ovvoru attribute-kkum information gain kandupidichom. Ippo <b>Day</b> column-ayum (D1 … D14) oru attribute maadhiri serthu paarunga.</p>
    <div style="max-height:200px;overflow:auto">${TABLE}</div>
    <table class="t"><tr><th>Attribute</th><th>Values ennikkai</th><th>Gain</th></tr>
      <tr><td>Outlook</td><td>3</td><td>0.247</td></tr><tr><td>Humidity</td><td>2</td><td>0.152</td></tr><tr><td>Wind</td><td>2</td><td>0.048</td></tr><tr><td>Temp</td><td>3</td><td>0.029</td></tr>
      <tr><td><b>Day</b></td><td><b>14</b></td><td><b style="color:var(--red)">0.940 ✗</b> (maximum)</td></tr></table>
    <p style="margin:12px 0 4px"><b>Indha topic-la use panra words</b> (use panradhukku munnaadi thirumba explain pannuvom):</p>
    <div class="glossary">
      <div><b>Many-valued attribute</b>Niraiya vera vera values irukura column: Day, roll number, phone number, date.</div>
      <div><b>Split information</b>Oru attribute examples-a evlo vazhi-la, evlo samamaa pirikkudhu. Adhu group sizes-oda entropy.</div>
      <div><b>Gain ratio</b>Information gain ÷ split information. C4.5 idha vechu dhaan choose pannum.</div>
      <div><b>C4.5</b>Quinlan-oda improved ID3 (1993): gain ratio, numbers, missing values, pruning.</div>
      <div><b>Continuous attribute</b>Numbers irukura column (Temperature 64 … 85), konja names illa.</div>
      <div><b>Threshold</b>Oru number-a yes / no question-aa maathura cut point t: "Temp ≤ t?".</div>
      <div><b>Missing value</b>Kaali cell: andha example-ku value record pannala.</div>
      <div><b>Attribute cost</b>Oru attribute-a measure panna aagura selavu (blood test thermometer-a vida costly).</div>
    </div>
    <div class="remember"><b>Namma goal:</b> pure groups-a innum pidikkura, aana niraiya values irukku nu mattum reward kudukkaadha oru score. Adhu dhaan <b>gain ratio</b>.</div>`,
    help: { say: 'Day puts every day in its own group. A group of one is always pure, so the gain is the largest possible, 0.940. But Day cannot predict a new day (D15). Information gain is biased towards attributes with many values.',
      words: [['Bias', W('a tendency to prefer some answers for the wrong reason', 'thappaana reason-ukkaaga sila answers-a prefer panra pazhakkam')], ['Overfitting', W('learning the training examples by heart, so new examples are predicted badly', 'training examples-a mugappaadam pannradhu; pudhu examples-ku mosamaana prediction')]],
      steps: [['Each day is its own group of size 1:', R`|S_{D_k}| = 1,\quad k = 1 \ldots 14`], ['A group of one example is pure:', R`H(S_{D_k}) = 0`], ['Weighted entropy after the split:', R`H(S\mid\text{Day}) = 14 \times \tfrac{1}{14} \times 0 = 0`], ['Gain = everything:', R`\text{Gain}(\text{Day}) = 0.940 - 0 = 0.940`], ['A new day D15 matches none of the 14 branches.', R`\text{D15} \notin \{D_1, \ldots, D_{14}\}`]],
      answer: 'Gain(Day) = 0.940, the largest, but useless. We need a score that punishes many values.',
      tg: { say: 'Day ovvoru day-ayum thani group-la podudhu. Oru example group eppovum pure, so gain maximum, 0.940. Aana Day pudhu day-a (D15) predict panna mudiyaadhu. Information gain niraiya values irukura attributes pakkam biased.',
        steps: ['Ovvoru day-um size 1 group:', 'Oru example group pure:', 'Split-ku appuram weighted entropy:', 'Gain = full entropy:', 'Pudhu day D15 14 branches-la edhulayum match aagaadhu.'],
        answer: 'Gain(Day) = 0.940, adhigam, aana useless. Niraiya values-ku thandanai kudukkura score venum.' } } },

  { k: 'New word', t: 'Split information: how widely does an attribute split?', b: `
    ${wordBox('Split information', 'How many groups an attribute makes and how even they are. Two equal halves → 1 bit. Fourteen groups of one → 3.807 bits. One big group → 0.', `${T(R`\text{SplitInfo}(S,A) = -\sum_v \frac{|S_v|}{|S|}\log_2\frac{|S_v|}{|S|}`)}: the <b>entropy of the group sizes</b>. Only sizes are used, not Yes / No.`, 'C4.5 divides the gain by it. An attribute that splits into many small groups gets a big split information, so its score drops.', { plain: 'Oru attribute evlo groups pannudhu, adhu evlo samamaa irukku. Rendu equal half → 1 bit. 14 groups of 1 → 3.807 bits. Oru periya group → 0.', ml: 'C4.5 gain-a idhaal divide pannum. Niraiya chinna groups pannura attribute-ku split information periyadhu, so adhoda score kora-yum.' })}
    <p class="stepinfo">${L2s('Watch the bars: each bar is one group, its height is the share of the 14 days in it. More bars and more even bars → bigger split information.', 'Bars-a paarunga: ovvoru bar-um oru group, height = 14 days-la adhoda pangu. Bars adhigam, samamaana bars → split information adhigam.')}</p>
    <div class="anim" data-anim="splitinfo"></div>`,
    help: { say: 'Split information is the entropy formula applied to the group sizes. It measures how much the attribute scatters the data, ignoring the classes.',
      formula: [[R`\text{SplitInfo}(S,A) = -\sum_{v} \frac{|S_v|}{|S|}\log_2\frac{|S_v|}{|S|}`, W('entropy of the group sizes', 'group sizes-oda entropy')]],
      symbols: [[T(R`|S_v|`), W('number of examples with value v (the group size)', 'value v irukura examples ennikkai (group size)'), 'Sunny: 5'], [T(R`|S|`), W('number of all examples', 'mottha examples ennikkai'), '14'], [T(R`\frac{|S_v|}{|S|}`), W('share of the examples in group v', 'group v-la examples pangu'), '5/14 = 0.357']],
      steps: [['Humidity: High 7, Normal 7 (two equal halves).', R`-\tfrac{7}{14}\log_2\tfrac{7}{14} - \tfrac{7}{14}\log_2\tfrac{7}{14} = 0.5 + 0.5 = 1`], ['Outlook: 5, 4, 5.', R`0.5305 + 0.5164 + 0.5305 = 1.5774`], ['Day: 14 groups of 1.', R`14 \times \left(-\tfrac{1}{14}\log_2\tfrac{1}{14}\right) = \log_2 14 = 3.807`], ['A split 13 and 1 (very uneven).', R`H([13,1]) = 0.0993 + 0.2720 = 0.3712`]],
      answer: 'More groups and more even groups → larger split information: 0.371 < 1 < 1.577 < 3.807.',
      tg: { say: 'Split information = group sizes-ku entropy formula. Classes-a paakkaama attribute data-va evlo sidharudhu nu measure pannum.',
        steps: ['Humidity: High 7, Normal 7 (rendu equal half).', 'Outlook: 5, 4, 5.', 'Day: 14 groups, ovvonnulayum 1.', '13, 1 split (romba unequal).'],
        answer: 'Groups adhigam, samamaana groups → split information adhigam: 0.371 < 1 < 1.577 < 3.807.' } } },

  { k: 'Step 1 of the theory', t: 'Split information is the entropy of the group sizes', b: `
    <p>Write ${T(R`q_v = |S_v| / |S|`)}, the share of the examples that go to branch v. These shares add up to 1, exactly like class probabilities, so:</p>
    <div class="fbox">${tex(R`\text{SplitInfo}(S,A) = -\sum_{v=1}^{k} q_v \log_2 q_v = H(q_1, q_2, \ldots, q_k)`)}</div>
    <table class="t"><tr><th>Split</th><th>Group sizes</th><th>SplitInfo</th></tr>
      <tr><td>one group (A has one value)</td><td>14</td><td><b>0</b></td></tr>
      <tr><td>very uneven</td><td>13, 1</td><td>0.371</td></tr>
      <tr><td>two equal halves</td><td>7, 7</td><td><b>1</b> = log₂ 2</td></tr>
      <tr><td>three groups</td><td>5, 4, 5</td><td>1.577 (≤ log₂ 3 = 1.585)</td></tr>
      <tr><td>an ID column</td><td>1, 1, …, 1 (14 groups)</td><td><b>3.807</b> = log₂ 14</td></tr></table>
    <div class="remember"><b>Remember:</b> entropy uses the <b>class counts</b> inside a group; split information uses the <b>sizes</b> of the groups. Same formula, different input.</div>`,
    tb: `
    <p>${T(R`q_v = |S_v| / |S|`)} nu ezhudhunga: branch v-ku pogura examples pangu. Indha pangu ellam serthaa 1, class probabilities maadhiriye, so:</p>
    <div class="fbox">${tex(R`\text{SplitInfo}(S,A) = -\sum_{v=1}^{k} q_v \log_2 q_v = H(q_1, q_2, \ldots, q_k)`)}</div>
    <table class="t"><tr><th>Split</th><th>Group sizes</th><th>SplitInfo</th></tr>
      <tr><td>oru group (A-ku oru value)</td><td>14</td><td><b>0</b></td></tr>
      <tr><td>romba unequal</td><td>13, 1</td><td>0.371</td></tr>
      <tr><td>rendu equal half</td><td>7, 7</td><td><b>1</b> = log₂ 2</td></tr>
      <tr><td>moonu groups</td><td>5, 4, 5</td><td>1.577 (≤ log₂ 3 = 1.585)</td></tr>
      <tr><td>ID column</td><td>1, 1, …, 1 (14 groups)</td><td><b>3.807</b> = log₂ 14</td></tr></table>
    <div class="remember"><b>Nyaabagam vechukko:</b> entropy oru group-kulla irukura <b>class counts</b>-a use pannum; split information groups-oda <b>sizes</b>-a use pannum. Ore formula, vera input.</div>`,
    derive: { title: 'Bounds of the split information, and why it punishes many values', steps: [
      ['The shares are non-negative and add up to 1, so they behave like probabilities:', R`q_v = \frac{|S_v|}{|S|} \ge 0,\qquad \sum_{v=1}^{k} q_v = 1`],
      ['So split information is an entropy, and the entropy bounds of Topic 12 hold:', R`0 \le \text{SplitInfo}(S,A) \le \log_2 k`],
      ['Equal groups give the maximum. Put every q_v = 1/k:', R`-\sum_{v=1}^{k}\tfrac{1}{k}\log_2\tfrac{1}{k} = -k\cdot\tfrac{1}{k}\cdot(-\log_2 k) = \log_2 k`],
      ['An ID column with n examples makes n groups of one, so it gets the largest value possible for n examples:', R`\text{SplitInfo}(\text{Day}) = \log_2 14 = 3.807`],
      ['Gain can never be more than H(S), and for two classes H(S) ≤ 1. So for an attribute with k equal groups the ratio is at most:', R`\text{GainRatio} \le \frac{H(S)}{\log_2 k} \le \frac{1}{\log_2 k} \;\xrightarrow{\,k\to\infty\,}\; 0`],
      ['One group (all examples have the same value) gives SplitInfo = 0 and the ratio is undefined; such an attribute is useless anyway (gain 0).', R`q_1 = 1 \Rightarrow \text{SplitInfo} = -1\cdot\log_2 1 = 0`],
    ], tg: { title: 'Split information-oda bounds, adhu yen niraiya values-ku thandanai kudukkudhu', steps: [
      'Pangu ellam ≥ 0, serthaa 1, so adhu probabilities maadhiri:',
      'Adhanaala split information oru entropy; Topic 12 entropy bounds inga-yum correct:',
      'Equal groups-ku maximum. Ella q_v = 1/k podunga:',
      'n examples irukura ID column n groups of 1 pannum, so n examples-ku mudinja periya value kidaikkum:',
      'Gain H(S)-a thaandaadhu, rendu classes-ku H(S) ≤ 1. So k equal groups attribute-ku ratio idhukku mela pogaadhu:',
      'Oru group mattum (ella examples-um same value) → SplitInfo = 0, ratio undefined; andha attribute-ku gain-um 0, so adhu useless.'] } },
    help: { say: 'The group shares behave like probabilities, so split information is just the entropy of the shares. It is 0 for one group and log₂ k for k equal groups.',
      words: [['Share (proportion)', W('part of the whole: group size ÷ total', 'mottham-la oru part: group size ÷ total')], ['k', W('the number of values (branches) of the attribute', 'attribute-oda values (branches) ennikkai')]],
      formula: [[R`\text{SplitInfo} = H(q_1, \ldots, q_k),\quad q_v = \tfrac{|S_v|}{|S|}`, W('entropy of the shares', 'pangugal-oda entropy')], [R`0 \le \text{SplitInfo} \le \log_2 k`, W('bounds', 'bounds')]],
      symbols: [[T(R`q_v`), W('share of examples in branch v', 'branch v-la examples pangu'), '7/14 = 0.5'], [T('k'), W('number of branches', 'branches ennikkai'), '2 for Humidity']],
      steps: [['Humidity shares:', R`q = \tfrac{7}{14} = 0.5,\ \tfrac{7}{14} = 0.5`], ['Its split information:', R`-0.5\log_2 0.5 - 0.5\log_2 0.5 = 1 = \log_2 2`], ['Maximum for 3 values:', R`\log_2 3 = 1.585`], ['Outlook (5, 4, 5) is close to equal, so close to the maximum:', R`1.5774 < 1.585`]],
      answer: 'SplitInfo(Humidity) = 1 (the maximum for 2 values); SplitInfo(Outlook) = 1.577, just below log₂ 3.',
      tg: { say: 'Group pangugal probabilities maadhiri, so split information = andha pangugal-oda entropy. Oru group-ku 0, k equal groups-ku log₂ k.',
        steps: ['Humidity pangu:', 'Adhoda split information:', '3 values-ku maximum:', 'Outlook (5, 4, 5) kittatthatta equal, so maximum kitta:'],
        answer: 'SplitInfo(Humidity) = 1 (2 values-ku maximum); SplitInfo(Outlook) = 1.577, log₂ 3-ku konjam keezha.' } },
    check: { q: 'An attribute splits 16 examples into 4 groups of 4. Its split information is…', opts: ['1 bit', '2 bits', '4 bits'], ans: 1,
      why: 'Four equal groups: SplitInfo = log₂ 4 = 2 bits.', hint: 'Equal groups give log₂ k.',
      tg: { q: 'Oru attribute 16 examples-a 4 groups-aa (ovvonnum 4) pirikkudhu. Split information…', why: 'Naalu equal groups: SplitInfo = log₂ 4 = 2 bits.', hint: 'Equal groups → log₂ k.' } } },

  { k: 'Worked example', t: 'Split information of every Play Tennis attribute', b: `
    <table class="t"><tr><th>Attribute</th><th>Group sizes</th><th>Working</th><th>SplitInfo</th></tr>
      <tr><td>Outlook</td><td>5, 4, 5</td><td>0.5305 + 0.5164 + 0.5305</td><td><b>1.5774</b></td></tr>
      <tr><td>Temp</td><td>4, 6, 4</td><td>0.5164 + 0.5239 + 0.5164</td><td><b>1.5567</b></td></tr>
      <tr><td>Humidity</td><td>7, 7</td><td>0.5 + 0.5</td><td><b>1.0000</b></td></tr>
      <tr><td>Wind</td><td>8, 6</td><td>0.4613 + 0.5239</td><td><b>0.9852</b></td></tr>
      <tr><td>Day</td><td>1 × 14</td><td>14 × 0.2720</td><td><b>3.8074</b></td></tr></table>
    <div class="fbox">${tex(R`\text{SplitInfo(Outlook)} = -\tfrac{5}{14}\log_2\tfrac{5}{14} - \tfrac{4}{14}\log_2\tfrac{4}{14} - \tfrac{5}{14}\log_2\tfrac{5}{14} = 1.5774`)}</div>
    <p class="stepinfo">Notice: Outlook's groups are [2 Yes, 3 No], [4, 0], [3, 2], but SplitInfo only needs 5, 4, 5. Wind (8, 6) is a little below 1 because its halves are not equal.</p>`,
    tb: `
    <table class="t"><tr><th>Attribute</th><th>Group sizes</th><th>Working</th><th>SplitInfo</th></tr>
      <tr><td>Outlook</td><td>5, 4, 5</td><td>0.5305 + 0.5164 + 0.5305</td><td><b>1.5774</b></td></tr>
      <tr><td>Temp</td><td>4, 6, 4</td><td>0.5164 + 0.5239 + 0.5164</td><td><b>1.5567</b></td></tr>
      <tr><td>Humidity</td><td>7, 7</td><td>0.5 + 0.5</td><td><b>1.0000</b></td></tr>
      <tr><td>Wind</td><td>8, 6</td><td>0.4613 + 0.5239</td><td><b>0.9852</b></td></tr>
      <tr><td>Day</td><td>1 × 14</td><td>14 × 0.2720</td><td><b>3.8074</b></td></tr></table>
    <div class="fbox">${tex(R`\text{SplitInfo(Outlook)} = -\tfrac{5}{14}\log_2\tfrac{5}{14} - \tfrac{4}{14}\log_2\tfrac{4}{14} - \tfrac{5}{14}\log_2\tfrac{5}{14} = 1.5774`)}</div>
    <p class="stepinfo">Gavaninga: Outlook groups [2 Yes, 3 No], [4, 0], [3, 2], aana SplitInfo-ku 5, 4, 5 mattum podhum. Wind (8, 6) halves equal illa, so 1-ku konjam keezha.</p>`,
    help: { say: 'For each attribute write the group sizes, turn them into shares of 14, compute −q log₂ q for each share and add.',
      formula: [[R`\text{SplitInfo} = -\sum_v q_v\log_2 q_v`, W('the same for every attribute', 'ella attribute-ukkum ore formula')]],
      symbols: [[T(R`q_v`), W('group size ÷ 14', 'group size ÷ 14'), '5/14, 4/14, 5/14']],
      steps: [['Outlook shares:', R`\tfrac{5}{14} = 0.3571,\ \tfrac{4}{14} = 0.2857,\ \tfrac{5}{14} = 0.3571`], ['Terms (log₂ 0.3571 = −1.4854, log₂ 0.2857 = −1.8074):', R`0.3571 \times 1.4854 = 0.5305,\quad 0.2857 \times 1.8074 = 0.5164`], ['Add:', R`0.5305 + 0.5164 + 0.5305 = 1.5774`], ['Wind (8, 6):', R`-\tfrac{8}{14}\log_2\tfrac{8}{14} - \tfrac{6}{14}\log_2\tfrac{6}{14} = 0.4613 + 0.5239 = 0.9852`], ['Day (14 × 1):', R`14 \times \tfrac{1}{14}\log_2 14 = \log_2 14 = 3.8074`]],
      answer: 'SplitInfo: Outlook 1.5774, Temp 1.5567, Humidity 1, Wind 0.9852, Day 3.8074.',
      tg: { say: 'Ovvoru attribute-kkum group sizes ezhudhi, 14-la pangu-aa maathi, ovvoru pangu-kkum −q log₂ q kandupidichu add pannunga.',
        steps: ['Outlook pangu:', 'Terms (log₂ 0.3571 = −1.4854, log₂ 0.2857 = −1.8074):', 'Add:', 'Wind (8, 6):', 'Day (14 × 1):'],
        answer: 'SplitInfo: Outlook 1.5774, Temp 1.5567, Humidity 1, Wind 0.9852, Day 3.8074.' } },
    check: { q: 'Which numbers do you need to compute SplitInfo(Outlook)?', opts: [['9 Yes and 5 No', '9 Yes, 5 No'], ['The group sizes 5, 4, 5', 'Group sizes 5, 4, 5'], ['The gains of all attributes', 'Ella attributes gain']], ans: 1,
      why: 'Split information uses only how many examples go to each branch.', hint: 'It is the entropy of the group sizes.',
      tg: { q: 'SplitInfo(Outlook) kandupidikka endha numbers venum?', why: 'Split information ovvoru branch-kkum evlo examples pogudhu nu mattum dhaan use pannum.', hint: 'Adhu group sizes-oda entropy.' } } },

  { k: 'New word', t: 'Gain ratio: gain per bit of splitting', b: `
    ${wordBox('Gain ratio', 'The information gain, made fair: how much purity a question gives <b>for each bit of splitting</b> it costs.', `${T(R`\text{GainRatio}(S,A) = \dfrac{\text{Gain}(S,A)}{\text{SplitInfo}(S,A)}`)}`, 'C4.5 uses it instead of the plain gain, so columns like IDs, dates and names are no longer chosen just for having many values.', { plain: 'Information gain-a fair aakkuradhu: question kudukkura purity-a, adhu split panna aagura <b>ovvoru bit-kkum</b> evlo nu paakkuradhu.', ml: 'C4.5 plain gain-ku badhila idha use pannum, so IDs, dates, names maadhiri columns niraiya values irukku nu mattum choose aagaadhu.' })}
    <p class="stepinfo">${L2s('For each attribute: the green bar is the gain, the blue bar is the split information, the orange bar is their ratio. Watch Day: the tallest gain, but also the tallest split information.', 'Ovvoru attribute-kkum: green bar = gain, blue bar = split information, orange bar = ratio. Day-a paarunga: gain romba uyaram, aana split information-um romba uyaram.')}</p>
    <div class="anim" data-anim="ratio"></div>`,
    help: { say: 'Divide the gain by the split information. A big gain bought with a very wide split is worth less.',
      formula: [[R`\text{GainRatio}(S,A) = \frac{\text{Gain}(S,A)}{\text{SplitInfo}(S,A)}`, W('gain per bit of splitting', 'ovvoru split bit-kkum gain')]],
      symbols: [[T(R`\text{Gain}(S,A)`), W('drop in entropy (Topic 12)', 'entropy kora-ndhadhu (Topic 12)'), '0.2467 for Outlook'], [T(R`\text{SplitInfo}(S,A)`), W('entropy of the group sizes', 'group sizes-oda entropy'), '1.5774 for Outlook']],
      steps: [['Outlook:', R`\tfrac{0.2467}{1.5774} = 0.1564`], ['Humidity:', R`\tfrac{0.1518}{1.0000} = 0.1518`], ['Wind:', R`\tfrac{0.0481}{0.9852} = 0.0488`], ['Temp:', R`\tfrac{0.0292}{1.5567} = 0.0188`], ['Day:', R`\tfrac{0.9403}{3.8074} = 0.2470`]],
      answer: 'The ratio cuts Day from 0.940 to 0.247 (about a quarter), while Humidity keeps all its gain (SplitInfo = 1).',
      tg: { say: 'Gain-a split information-aal divide pannunga. Romba wide split-aal vandha periya gain-ku mathippu kammi.',
        steps: ['Outlook:', 'Humidity:', 'Wind:', 'Temp:', 'Day:'],
        answer: 'Ratio Day-a 0.940-la irundhu 0.247-ku (kittatthatta naalula oru pangu) korachidudhu; Humidity (SplitInfo = 1) gain muzhusaa vechukkudhu.' } },
    check: { q: 'Gain = 0.30 and SplitInfo = 1.5. The gain ratio is…', opts: ['0.20', '0.45', '1.80'], ans: 0,
      why: 'GainRatio = 0.30 ÷ 1.5 = 0.20.', hint: 'Divide the gain by the split information.',
      tg: { q: 'Gain = 0.30, SplitInfo = 1.5. Gain ratio…', why: 'GainRatio = 0.30 ÷ 1.5 = 0.20.', hint: 'Gain-a split information-aal divide pannunga.' } } },

  { k: 'Worked example', t: 'Gain ratio of every attribute, and what C4.5 does with Day', b: `
    <table class="t"><tr><th>Attribute</th><th>Gain</th><th>SplitInfo</th><th>Gain ratio</th></tr>
      <tr><td>Outlook</td><td>0.2467</td><td>1.5774</td><td><b>0.1564</b> ✓</td></tr>
      <tr><td>Humidity</td><td>0.1518</td><td>1.0000</td><td>0.1518</td></tr>
      <tr><td>Wind</td><td>0.0481</td><td>0.9852</td><td>0.0488</td></tr>
      <tr><td>Temp</td><td>0.0292</td><td>1.5567</td><td>0.0188</td></tr>
      <tr><td>Day</td><td>0.9403</td><td>3.8074</td><td style="color:var(--red)">0.2470 (!)</td></tr></table>
    <ul class="pts">
      <li>Among the four weather attributes the winner is still <b>Outlook</b> (0.156), just ahead of Humidity (0.152).</li>
      <li>The ratio shrinks Day from 0.940 to 0.247, yet 0.247 is <b>still the largest</b>. The gain ratio <b>reduces</b> the bias; it does not remove it.</li>
      <li>C4.5 also refuses a test unless <b>at least two branches have at least 2 examples</b> (default). Day has 14 branches of 1, so it is never used. In practice ID columns are deleted before training.</li>
    </ul>
    <div class="remember"><b>Exam point:</b> GainRatio(Day) = 0.940 / log₂ 14 = 0.247. Say clearly: the ratio penalises Day heavily; ID-like columns are also removed by C4.5's minimum-cases rule (or by hand).</div>`,
    tb: `
    <table class="t"><tr><th>Attribute</th><th>Gain</th><th>SplitInfo</th><th>Gain ratio</th></tr>
      <tr><td>Outlook</td><td>0.2467</td><td>1.5774</td><td><b>0.1564</b> ✓</td></tr>
      <tr><td>Humidity</td><td>0.1518</td><td>1.0000</td><td>0.1518</td></tr>
      <tr><td>Wind</td><td>0.0481</td><td>0.9852</td><td>0.0488</td></tr>
      <tr><td>Temp</td><td>0.0292</td><td>1.5567</td><td>0.0188</td></tr>
      <tr><td>Day</td><td>0.9403</td><td>3.8074</td><td style="color:var(--red)">0.2470 (!)</td></tr></table>
    <ul class="pts">
      <li>Naalu weather attributes-la innum <b>Outlook</b> dhaan jeyikkudhu (0.156), Humidity-a (0.152) konjam mundhi.</li>
      <li>Ratio Day-a 0.940-la irundhu 0.247-ku korachidudhu, aana 0.247 <b>innum periyadhu</b>. Gain ratio bias-a <b>korakkum</b>; muzhusaa edukkaadhu.</li>
      <li>C4.5 innoru rule-um vechirukku: <b>kurainjadhu rendu branches-la kurainjadhu 2 examples</b> irukkanum (default). Day-ku 14 branches, ovvonnulayum 1, so adhu use aagaadhu. Practice-la ID columns-a training-ku munnaadiye delete pannuvaanga.</li>
    </ul>
    <div class="remember"><b>Exam point:</b> GainRatio(Day) = 0.940 / log₂ 14 = 0.247. Clear-aa ezhudhunga: ratio Day-ku periya penalty kudukkudhu; ID maadhiri columns C4.5 minimum-cases rule-aal (illa kaila) remove aagum.</div>`,
    help: { say: 'Compute gain ÷ split information for each attribute. Outlook wins among the real attributes. Day is pushed down hard but not to the bottom, so C4.5 needs one more guard: every test must have at least two branches with enough examples.',
      words: [['Minimum cases (MINOBJS)', W('C4.5 option: a test is used only if at least two of its branches have at least this many examples (default 2)', 'C4.5 option: kurainjadhu rendu branches-la ivlo examples irundha dhaan test use aagum (default 2)')]],
      formula: [[R`\text{GainRatio} = \tfrac{\text{Gain}}{\text{SplitInfo}}`, W('for every attribute', 'ovvoru attribute-kkum')]],
      steps: [['Outlook:', R`0.2467 / 1.5774 = 0.1564`], ['Humidity:', R`0.1518 / 1 = 0.1518`], ['Outlook vs Humidity:', R`0.1564 > 0.1518 \Rightarrow \text{Outlook}`], ['Day:', R`0.9403 / 3.8074 = 0.2470 \;(> 0.1564)`], ['Day fails the minimum-cases rule (every branch has 1 example):', R`\#\{v : |S_v| \ge 2\} = 0 < 2 \Rightarrow \text{rejected}`]],
      answer: 'C4.5 root = Outlook (gain ratio 0.156). Day is rejected by the minimum-cases rule.',
      tg: { say: 'Ovvoru attribute-kkum gain ÷ split information kandupidinga. Real attributes-la Outlook jeyikkudhu. Day romba keezha thallappadudhu, aana kadaisi-ku illa; so C4.5-ku innoru guard venum: ovvoru test-layum kurainjadhu rendu branches-la podhumaana examples irukkanum.',
        steps: ['Outlook:', 'Humidity:', 'Outlook vs Humidity:', 'Day:', 'Day minimum-cases rule-la fail (ovvoru branch-layum 1 example):'],
        answer: 'C4.5 root = Outlook (gain ratio 0.156). Day minimum-cases rule-aal reject aagum.' } },
    check: { q: 'Which attribute has the larger gain ratio: Outlook (gain 0.2467, SplitInfo 1.5774) or Humidity (gain 0.1518, SplitInfo 1)?', opts: [['Outlook: 0.1564', 'Outlook: 0.1564'], ['Humidity: 0.1518', 'Humidity: 0.1518'], ['They are equal', 'Rendum equal']], ans: 0,
      why: '0.2467 ÷ 1.5774 = 0.1564 is a little more than 0.1518 ÷ 1 = 0.1518.', hint: 'Do both divisions.',
      tg: { q: 'Endha attribute-ku gain ratio adhigam: Outlook (gain 0.2467, SplitInfo 1.5774) illa Humidity (gain 0.1518, SplitInfo 1)?', why: '0.2467 ÷ 1.5774 = 0.1564, adhu 0.1518 ÷ 1 = 0.1518-a vida konjam adhigam.', hint: 'Rendu division-um pannunga.' } } },

  { k: 'New word', t: 'Continuous attributes: turn a number into a yes / no question', b: `
    ${wordBox('Threshold (for a continuous attribute)', 'A number column (Temperature 40, 48, 60 …) has too many values to give one branch each. Instead we pick a <b>cut point</b> t and ask "is it ≤ t?": two branches.', `Sort the values ${T(R`a_1 \le a_2 \le \ldots`)}; candidates ${T(R`t = \frac{a_i + a_{i+1}}{2}`)} where the class changes; choose the t with the largest ${T(R`\text{Gain}(S, A \le t)`)}.`, 'C4.5 does this at every node for every numeric column, so the same column can be cut again lower in the tree (Temp ≤ 54, later Temp ≤ 85).', { plain: 'Number column-la (Temperature 40, 48, 60 …) ovvoru value-kkum oru branch kudukka mudiyaadhu, values romba adhigam. Adhukku badhila oru <b>cut point</b> t eduthu "≤ t-aa?" nu kekkurom: rendu branches.', ml: 'C4.5 ovvoru node-layum ovvoru numeric column-kkum idha pannum, so adhe column tree-la keezha thirumba cut aagalaam (Temp ≤ 54, appuram Temp ≤ 85).' })}
    <p class="stepinfo">${L2s('The dashed line is the threshold. It slides along the sorted temperatures; for each position we count Yes / No on each side and compute the gain (the small graph collects them).', 'Dashed line = threshold. Sort panna temperatures mela adhu nagarudhu; ovvoru position-kkum rendu pakkamum Yes / No count panni gain kandupidikkurom (chinna graph adha serthu kaattum).')}</p>
    <div class="anim" data-anim="threshold"></div>`,
    help: { say: 'A number column is turned into a two-way question "value ≤ t?". We only need to try the midpoints between neighbours whose classes differ, and keep the one with the best gain.',
      words: [['Continuous attribute', W('an attribute whose values are numbers on a scale', 'scale-la numbers-aa irukura attribute')], ['Midpoint', W('the number half-way between two numbers: (a + b) / 2', 'rendu numbers-ku nadu-la irukura number: (a + b) / 2')], ['Boundary', W('a place in the sorted list where the class changes', 'sort panna list-la class maarura idam')]],
      formula: [[R`t = \frac{a_i + a_{i+1}}{2}`, W('candidate threshold', 'candidate threshold')], [R`\text{Gain}(S, A \le t) = H(S) - \tfrac{|S_{\le t}|}{|S|}H(S_{\le t}) - \tfrac{|S_{>t}|}{|S|}H(S_{>t})`, W('gain of the two-way split', 'rendu-vazhi split-oda gain')]],
      symbols: [[T(R`a_i`), W('the i-th value after sorting', 'sort panna appuram i-th value'), '48'], [T('t'), W('the threshold', 'threshold'), '54'], [T(R`S_{\le t}`), W('examples with value ≤ t', 'value ≤ t irukura examples'), '40, 48']],
      steps: [['Sort (already sorted) with the classes:', R`40^N\ 48^N\ 60^Y\ 72^Y\ 80^Y\ 90^N`], ['The class changes between 48 and 60, and between 80 and 90:', R`t_1 = \tfrac{48 + 60}{2} = 54,\quad t_2 = \tfrac{80 + 90}{2} = 85`], ['Parent [3 Yes, 3 No]:', R`H(S) = 1`], ['t = 54: [0, 2] and [3, 1].', R`1 - \tfrac{4}{6}(0.8113) = 0.4591`], ['t = 85: [3, 2] and [0, 1].', R`1 - \tfrac{5}{6}(0.9710) = 0.1909`]],
      answer: 'Best threshold t = 54 (gain 0.459): the test "Temperature ≤ 54?".',
      tg: { say: 'Number column "value ≤ t?" nu rendu-vazhi question-aa maarudhu. Class maarura pakkathu values-ku nadu-la irukura midpoints-a mattum try panni, best gain-a vechukkonga.',
        steps: ['Classes-oda sort (already sorted):', '48, 60-ku naduvula, 80, 90-ku naduvula class maarudhu:', 'Parent [3 Yes, 3 No]:', 't = 54: [0, 2], [3, 1].', 't = 85: [3, 2], [0, 1].'],
        answer: 'Best threshold t = 54 (gain 0.459): "Temperature ≤ 54?" test.' } },
    check: { q: 'Sorted values 40 48 60 72 80 90 with classes N N Y Y Y N. Which numbers are the candidate thresholds?', opts: ['44, 54, 66, 76, 85', '54 and 85', '48 and 80'], ans: 1,
      why: 'Only midpoints where the class changes: between 48 (N) and 60 (Y) → 54, between 80 (Y) and 90 (N) → 85.', hint: 'Look where N turns into Y or Y into N.',
      tg: { q: 'Sort panna values 40 48 60 72 80 90, classes N N Y Y Y N. Candidate thresholds edhu?', why: 'Class maarura idathula mattum midpoints: 48 (N) – 60 (Y) → 54, 80 (Y) – 90 (N) → 85.', hint: 'N Y-aa maarura, Y N-aa maarura idatha paarunga.' } } },

  { k: 'Worked example', t: 'Mitchell\'s temperatures: thresholds 54 and 85', b: `
    <table class="t"><tr><th>Temperature</th><td>40</td><td>48</td><td>60</td><td>72</td><td>80</td><td>90</td></tr><tr><th>PlayTennis</th><td>No</td><td>No</td><td>Yes</td><td>Yes</td><td>Yes</td><td>No</td></tr></table>
    <table class="t"><tr><th>Threshold t</th><th>Boundary?</th><th>≤ t</th><th>&gt; t</th><th>H after</th><th>Gain</th></tr>
      <tr><td>44</td><td>no</td><td>[0, 1]</td><td>[3, 2]</td><td>0.8091</td><td>0.1909</td></tr>
      <tr><td><b>54</b></td><td>✓</td><td>[0, 2]</td><td>[3, 1]</td><td>0.5409</td><td><b>0.4591</b> ✓ best</td></tr>
      <tr><td>66</td><td>no</td><td>[1, 2]</td><td>[2, 1]</td><td>0.9183</td><td>0.0817</td></tr>
      <tr><td>76</td><td>no</td><td>[2, 2]</td><td>[1, 1]</td><td>1.0000</td><td>0.0000</td></tr>
      <tr><td><b>85</b></td><td>✓</td><td>[3, 2]</td><td>[0, 1]</td><td>0.8091</td><td>0.1909</td></tr></table>
    <div class="fbox">${tex(R`\text{Gain}(S, T \le 54) = 1 - \left(\tfrac{2}{6}\cdot 0 + \tfrac{4}{6}\cdot 0.8113\right) = 1 - 0.5409 = 0.4591`)}</div>
    <p class="stepinfo">The non-boundary cuts (44, 66, 76) never beat the best boundary cut, so C4.5 only tests the boundaries. On the 14-day numeric weather data the best cuts are Humidity ≤ 82.5 (gain 0.152) and Temp ≤ 84 (gain 0.113, but only 1 day on one side: see the next slide).</p>`,
    tb: `
    <table class="t"><tr><th>Temperature</th><td>40</td><td>48</td><td>60</td><td>72</td><td>80</td><td>90</td></tr><tr><th>PlayTennis</th><td>No</td><td>No</td><td>Yes</td><td>Yes</td><td>Yes</td><td>No</td></tr></table>
    <table class="t"><tr><th>Threshold t</th><th>Boundary-aa?</th><th>≤ t</th><th>&gt; t</th><th>H appuram</th><th>Gain</th></tr>
      <tr><td>44</td><td>illa</td><td>[0, 1]</td><td>[3, 2]</td><td>0.8091</td><td>0.1909</td></tr>
      <tr><td><b>54</b></td><td>✓</td><td>[0, 2]</td><td>[3, 1]</td><td>0.5409</td><td><b>0.4591</b> ✓ best</td></tr>
      <tr><td>66</td><td>illa</td><td>[1, 2]</td><td>[2, 1]</td><td>0.9183</td><td>0.0817</td></tr>
      <tr><td>76</td><td>illa</td><td>[2, 2]</td><td>[1, 1]</td><td>1.0000</td><td>0.0000</td></tr>
      <tr><td><b>85</b></td><td>✓</td><td>[3, 2]</td><td>[0, 1]</td><td>0.8091</td><td>0.1909</td></tr></table>
    <div class="fbox">${tex(R`\text{Gain}(S, T \le 54) = 1 - \left(\tfrac{2}{6}\cdot 0 + \tfrac{4}{6}\cdot 0.8113\right) = 1 - 0.5409 = 0.4591`)}</div>
    <p class="stepinfo">Boundary illaadha cuts (44, 66, 76) best boundary cut-a eppovum jeyikkaadhu, so C4.5 boundaries-a mattum test pannum. 14-day numeric weather data-la best cuts: Humidity ≤ 82.5 (gain 0.152), Temp ≤ 84 (gain 0.113, aana oru pakkam 1 day dhaan: adutha slide paarunga).</p>`,
    derive: { title: 'Why only the boundaries need to be tested', steps: [
      ['With n sorted distinct values there are n − 1 possible cuts. Every cut gives a two-way split, so we could test all of them:', R`n = 6 \Rightarrow 5 \text{ cuts: } 44,\ 54,\ 66,\ 76,\ 85`],
      ['Fayyad and Irani (1992) proved: the cut with the largest information gain always lies on a <b>boundary</b>, between two neighbours of different classes. Inside a run of the same class, moving the cut only mixes one side more.', R`\text{best } t \in \{\, \tfrac{a_i + a_{i+1}}{2} : c_i \ne c_{i+1} \,\}`],
      ['Check it on our data. Inside the run "N N", the cut 44 is worse than the boundary 54:', R`\text{Gain}(44) = 0.1909 < \text{Gain}(54) = 0.4591`],
      ['Inside the run "Y Y Y", the cuts 66 and 76 are worse still:', R`\text{Gain}(66) = 0.0817,\quad \text{Gain}(76) = 0`],
      ['So only 2 of the 5 cuts need to be computed. With thousands of rows this saves a lot of work.', R`\text{candidates} = \{54, 85\},\quad t^* = 54`],
    ], tg: { title: 'Yen boundaries-a mattum test panna podhum', steps: [
      'n sort panna distinct values-ku n − 1 cuts possible. Ovvoru cut-um rendu-vazhi split, so ellathaiyum test pannalaam:',
      'Fayyad, Irani (1992) prove pannaanga: periya information gain kudukkura cut eppovum oru <b>boundary</b>-la dhaan irukkum, vera vera class irukura rendu pakkathu values-ku naduvula. Ore class run-kulla cut-a nagatthuna oru pakkam innum mix aagum, avlo dhaan.',
      'Namma data-la check pannunga. "N N" run-kulla 44 cut, boundary 54-a vida mosam:',
      '"Y Y Y" run-kulla 66, 76 cuts innum mosam:',
      'So 5 cuts-la 2 dhaan compute pannanum. Aayiram rows irundha idhu niraiya velai-ya mitchapadutthum.'] } },
    help: { say: 'For each candidate threshold count Yes / No on each side, find the weighted entropy after the cut and subtract it from the entropy before. The largest gain gives the test.',
      formula: [[R`\text{Gain}(S, A\le t) = H(S) - \tfrac{|S_{\le t}|}{|S|}H(S_{\le t}) - \tfrac{|S_{>t}|}{|S|}H(S_{>t})`, W('gain of a threshold', 'oru threshold-oda gain')]],
      symbols: [[T(R`S_{\le t}`), W('examples on the left of the cut', 'cut-ku left-la irukura examples'), '[0, 2] for t = 54'], [T(R`S_{>t}`), W('examples on the right of the cut', 'cut-ku right-la irukura examples'), '[3, 1] for t = 54']],
      steps: [['Before: 3 Yes, 3 No.', R`H(S) = 1`], ['t = 54, left [0, 2] is pure, right [3, 1]:', R`H([3,1]) = 0.8113`], ['Weighted after:', R`\tfrac{2}{6}(0) + \tfrac{4}{6}(0.8113) = 0.5409`], ['Gain at 54:', R`1 - 0.5409 = 0.4591`], ['t = 85, left [3, 2], right [0, 1]:', R`1 - \tfrac{5}{6}(0.9710) = 1 - 0.8091 = 0.1909`], ['Compare:', R`0.4591 > 0.1909 \Rightarrow t = 54`]],
      answer: 'Temperature ≤ 54 (gain 0.4591) is chosen; 85 gives only 0.1909.',
      tg: { say: 'Ovvoru candidate threshold-kkum rendu pakkamum Yes / No count panni, cut-ku appuram weighted entropy kandupidichu, munnaadi entropy-la irundhu kazhinga. Periya gain dhaan test.',
        steps: ['Munnaadi: 3 Yes, 3 No.', 't = 54, left [0, 2] pure, right [3, 1]:', 'Appuram weighted:', '54-la gain:', 't = 85, left [3, 2], right [0, 1]:', 'Compare:'],
        answer: 'Temperature ≤ 54 (gain 0.4591) choose aagum; 85-ku 0.1909 dhaan.' } },
    check: { q: 'At t = 54 the two sides are [0 Yes, 2 No] and [3 Yes, 1 No]. Why is the left side\'s entropy 0?', opts: [['It has only 2 examples', 'Adhula 2 examples dhaan'], ['It is pure: all No', 'Adhu pure: ellame No'], ['Thresholds always give 0', 'Thresholds eppovum 0 kudukkum']], ans: 1,
      why: 'Both days at 40 and 48 are No: a pure group has entropy 0.', hint: 'Look at the classes on the left.',
      tg: { q: 't = 54-la rendu pakkam [0 Yes, 2 No], [3 Yes, 1 No]. Left side entropy yen 0?', why: '40, 48 rendu days-um No: pure group entropy 0.', hint: 'Left-la classes-a paarunga.' } } },

  { k: 'A warning', t: 'When the split information is almost 0: C4.5\'s average-gain rule', b: `
    <p>On the numeric weather data the cut <b>Temp ≤ 84</b> puts 13 days on the left and only <b>D1</b> (85°, No) on the right:</p>
    <div class="fbox">${tex(R`\text{Gain} = 0.9403 - \tfrac{13}{14}H([9,4]) = 0.1134,\quad \text{SplitInfo} = H([13,1]) = 0.3712,\quad \text{GainRatio} = \tfrac{0.1134}{0.3712} = 0.3055`)}</div>
    <p>0.3055 is <b>almost twice</b> Outlook's 0.1564, yet this test only separates one hot day. A tiny SplitInfo in the denominator <b>blows up</b> the ratio.</p>
    <table class="t"><tr><th>Test</th><th>Gain</th><th>Gain ≥ average 0.140?</th><th>Gain ratio</th></tr>
      <tr><td>Outlook</td><td>0.2467</td><td>✓</td><td><b>0.1564</b> ✓ chosen</td></tr>
      <tr><td>Humidity ≤ 82.5</td><td>0.1518</td><td>✓</td><td>0.1518</td></tr>
      <tr><td>Temp ≤ 84</td><td>0.1134</td><td>✗ (filtered out)</td><td style="color:var(--red)">0.3055</td></tr>
      <tr><td>Wind</td><td>0.0481</td><td>✗</td><td>0.0488</td></tr></table>
    <div class="remember"><b>C4.5's rule (Quinlan):</b> first compute the gain of every test; keep only the tests whose gain is <b>at least the average gain</b>; among them choose the largest <b>gain ratio</b>. (The minimum-cases rule also blocks Temp ≤ 84, since one side has a single day.)</div>`,
    tb: `
    <p>Numeric weather data-la <b>Temp ≤ 84</b> cut 13 days-a left-la, <b>D1</b> (85°, No) mattum right-la podudhu:</p>
    <div class="fbox">${tex(R`\text{Gain} = 0.9403 - \tfrac{13}{14}H([9,4]) = 0.1134,\quad \text{SplitInfo} = H([13,1]) = 0.3712,\quad \text{GainRatio} = \tfrac{0.1134}{0.3712} = 0.3055`)}</div>
    <p>0.3055, Outlook-oda 0.1564-a vida <b>kittatthatta rendu madangu</b>, aana indha test oru hot day-a mattum dhaan pirikkudhu. Denominator-la chinna SplitInfo ratio-va <b>periyadhaakkidum</b>.</p>
    <table class="t"><tr><th>Test</th><th>Gain</th><th>Gain ≥ average 0.140?</th><th>Gain ratio</th></tr>
      <tr><td>Outlook</td><td>0.2467</td><td>✓</td><td><b>0.1564</b> ✓ choose aagum</td></tr>
      <tr><td>Humidity ≤ 82.5</td><td>0.1518</td><td>✓</td><td>0.1518</td></tr>
      <tr><td>Temp ≤ 84</td><td>0.1134</td><td>✗ (filter aagidum)</td><td style="color:var(--red)">0.3055</td></tr>
      <tr><td>Wind</td><td>0.0481</td><td>✗</td><td>0.0488</td></tr></table>
    <div class="remember"><b>C4.5 rule (Quinlan):</b> modhalla ella test-kkum gain kandupidinga; gain <b>average gain-ku mela</b> irukura tests-a mattum vechukkonga; adhula periya <b>gain ratio</b>-va choose pannunga. (Minimum-cases rule-um Temp ≤ 84-a block pannum, oru pakkam oru day dhaan.)</div>`,
    derive: { title: 'Why a small split information is dangerous', steps: [
      ['A two-way split with m examples on one side and n − m on the other:', R`\text{SplitInfo} = H\big(\tfrac{m}{n}, \tfrac{n-m}{n}\big)`],
      ['As m → 0 (almost everything on one side), the split information goes to 0:', R`m = 1,\ n = 14:\quad H\big(\tfrac{1}{14}, \tfrac{13}{14}\big) = 0.3712;\qquad m \to 0 \Rightarrow \text{SplitInfo} \to 0`],
      ['Dividing by a number close to 0 makes even a small gain look big:', R`\frac{0.1134}{0.3712} = 0.3055 \;>\; \frac{0.2467}{1.5774} = 0.1564`],
      ['C4.5 protects the ratio by first asking for a reasonable gain. Average gain of the four tests:', R`\overline{\text{Gain}} = \tfrac{0.2467 + 0.1518 + 0.1134 + 0.0481}{4} = 0.1400`],
      ['Temp ≤ 84 has 0.1134 < 0.1400, so it is dropped; the ratio then chooses between Outlook and Humidity:', R`\max(0.1564,\ 0.1518) \Rightarrow \text{Outlook}`],
    ], tg: { title: 'Chinna split information yen aabathu', steps: [
      'Oru pakkam m examples, innoru pakkam n − m irukura rendu-vazhi split:',
      'm → 0 aana (kittatthatta ellame oru pakkam), split information 0-ku pogum:',
      '0 kitta irukura number-aal divide panna chinna gain kooda periyadha theriyum:',
      'C4.5 modhalla oru reasonable gain kettu ratio-va protect pannum. Naalu tests-oda average gain:',
      'Temp ≤ 84-ku 0.1134 < 0.1400, so adhu drop aagum; appuram ratio Outlook, Humidity-la choose pannum:'] } },
    help: { say: 'If almost all examples go to one branch, the split information is close to 0 and the ratio becomes huge for no good reason. C4.5 only looks at the ratio of tests whose gain is at least the average.',
      words: [['Average gain', W('the mean of the gains of all candidate tests at the node', 'node-la ella candidate tests gain-oda mean')], ['Inflated ratio', W('a ratio made big by a tiny denominator, not by a big gain', 'periya gain-aal illa, chinna denominator-aal periyadhaana ratio')]],
      formula: [[R`A^* = \arg\max_{A:\,\text{Gain}(A) \ge \overline{\text{Gain}}}\ \text{GainRatio}(A)`, W('the C4.5 choice rule', 'C4.5 choice rule')]],
      symbols: [[T(R`\overline{\text{Gain}}`), W('average gain of the candidate tests', 'candidate tests average gain'), '0.140']],
      steps: [['Gains of the four tests:', R`0.2467,\ 0.1518,\ 0.1134,\ 0.0481`], ['Average:', R`0.5600 / 4 = 0.1400`], ['Tests that pass:', R`\text{Outlook } (0.2467),\ \text{Humidity} \le 82.5\ (0.1518)`], ['Their ratios:', R`0.1564,\ 0.1518`], ['Choose:', R`\text{Outlook}`]],
      answer: 'Without the filter Temp ≤ 84 (ratio 0.306) would win; with C4.5\'s rule Outlook is chosen.',
      tg: { say: 'Kittatthatta ella examples-um oru branch-ku pona, split information 0 kitta, ratio kaaranam illaama periyadhaagum. C4.5 gain average-ku mela irukura tests-oda ratio-va mattum paakkum.',
        steps: ['Naalu tests gain:', 'Average:', 'Pass aagura tests:', 'Avangaloda ratios:', 'Choose:'],
        answer: 'Filter illaama Temp ≤ 84 (ratio 0.306) jeyichidum; C4.5 rule-oda Outlook choose aagum.' } },
    check: { q: 'Why does C4.5 not simply pick the test with the largest gain ratio?', opts: [['Gain ratio is always wrong', 'Gain ratio eppovum thappu'], ['A tiny SplitInfo can make a weak test\'s ratio very large', 'Chinna SplitInfo oru weak test-oda ratio-va romba periyadhaakkum'], ['The ratio cannot be computed for numbers', 'Numbers-ku ratio kandupidikka mudiyaadhu']], ans: 1,
      why: 'Temp ≤ 84 has gain 0.113 but ratio 0.306 because SplitInfo is only 0.371. The average-gain filter removes such tests.', hint: 'What happens when you divide by a number close to 0?',
      tg: { q: 'C4.5 yen periya gain ratio test-a straight-aa edukkaadhu?', why: 'Temp ≤ 84-ku gain 0.113, aana SplitInfo 0.371 dhaan, so ratio 0.306. Average-gain filter andha maadhiri tests-a remove pannum.', hint: '0 kitta irukura number-aal divide panna enna aagum?' } } },

  { k: 'New idea', t: 'Missing values: three ways to handle an empty cell', b: `
    <p>Suppose the <b>Humidity of D1 is missing</b> (D1 is a No day). The 13 known days: High [3 Yes, 3 No], Normal [6 Yes, 1 No].</p>
    <table class="t"><tr><th>Method</th><th>What happens to D1</th><th>Gain(Humidity)</th></tr>
      <tr><td>1 · Most common value at the node</td><td>Normal (7 known days) &gt; High (6) → D1 = Normal</td><td>0.0481</td></tr>
      <tr><td>2 · Most common value among days of the <b>same class</b></td><td>Known No days: 3 High, 1 Normal → D1 = High</td><td>0.1518</td></tr>
      <tr><td>3 · <b>C4.5: fractional examples</b></td><td>D1 goes down <b>both</b> branches: 6/13 = 0.46 of a day to High, 7/13 = 0.54 to Normal</td><td>13/14 × 0.1104 = <b>0.1025</b></td></tr></table>
    <div class="fbox">${tex(R`\text{Gain}(S,A) = F \times \Big(H(S_{\text{known}}) - \sum_v \tfrac{|S_v|}{|S_{\text{known}}|}H(S_v)\Big) = \tfrac{13}{14}\big(0.8905 - 0.7801\big) = 0.1025`)}</div>
    <ul class="pts">
      <li>C4.5 counts "missing" as one more group in the split information: ${T(R`H([6, 7, 1]) = 1.2958`)}, ratio 0.1025 / 1.2958 = 0.0791.</li>
      <li>When a <b>new</b> example with a missing value is classified, it also goes down every branch with these weights, and the class probabilities from the leaves are added up.</li>
    </ul>
    <div class="remember"><b>Why not just delete D1?</b> Deleting rows with any empty cell can throw away most of a real dataset. Method 3 uses every known value and is honest about the unknown one (the factor F).</div>`,
    tb: `
    <p><b>D1-oda Humidity missing</b> nu vechukkonga (D1 oru No day). Therinja 13 days: High [3 Yes, 3 No], Normal [6 Yes, 1 No].</p>
    <table class="t"><tr><th>Method</th><th>D1-ku enna aagum</th><th>Gain(Humidity)</th></tr>
      <tr><td>1 · Node-la adhigama vara value</td><td>Normal (7 days) &gt; High (6) → D1 = Normal</td><td>0.0481</td></tr>
      <tr><td>2 · <b>Same class</b> days-la adhigama vara value</td><td>Therinja No days: 3 High, 1 Normal → D1 = High</td><td>0.1518</td></tr>
      <tr><td>3 · <b>C4.5: fractional examples</b></td><td>D1 <b>rendu</b> branches-kkum pogum: 6/13 = 0.46 day High-ku, 7/13 = 0.54 Normal-ku</td><td>13/14 × 0.1104 = <b>0.1025</b></td></tr></table>
    <div class="fbox">${tex(R`\text{Gain}(S,A) = F \times \Big(H(S_{\text{known}}) - \sum_v \tfrac{|S_v|}{|S_{\text{known}}|}H(S_v)\Big) = \tfrac{13}{14}\big(0.8905 - 0.7801\big) = 0.1025`)}</div>
    <ul class="pts">
      <li>C4.5 split information-la "missing"-a innoru group-aa count pannum: ${T(R`H([6, 7, 1]) = 1.2958`)}, ratio 0.1025 / 1.2958 = 0.0791.</li>
      <li>Missing value irukura <b>pudhu</b> example-a classify pannum bodhum, adhu indha weights-oda ella branch-kkum pogum; leaves-la irundhu varra class probabilities add aagum.</li>
    </ul>
    <div class="remember"><b>D1-a delete pannidalaamae?</b> Edhaavadhu oru kaali cell irukura rows-a delete panna, real dataset-la perumbaalum pogidum. Method 3 therinja ella values-ayum use pannum, theriyaadha value-ku F factor vechu honest-aa irukkum.</div>`,
    help: { say: 'An empty cell can be filled with the most common value, or with the most common value of the same class, or (C4.5) the example can be split into fractions that go down every branch. C4.5 computes the gain on the known examples and multiplies it by the fraction known.',
      words: [['Missing value', W('a value that was not recorded (shown as ? or empty)', 'record pannaadha value (? illa kaali)')], ['Fractional example', W('one example split into weighted pieces, one piece per branch', 'oru example-a weight-oda pieces-aa pirichu, ovvoru branch-kkum oru piece')], ['F', W('fraction of examples whose value is known', 'value therinja examples fraction')]],
      formula: [[R`\text{Gain} = F\big(H(S_{\text{known}}) - H(S_{\text{known}}\mid A)\big)`, W('C4.5 gain with missing values', 'missing values-oda C4.5 gain')]],
      symbols: [[T(R`S_{\text{known}}`), W('examples whose value of A is known', 'A-oda value therinja examples'), '13 days, [9, 4]'], [T('F'), W('|S_known| ÷ |S|', '|S_known| ÷ |S|'), '13/14 = 0.9286']],
      steps: [['Known days and their entropy:', R`[9, 4]:\quad H = 0.8905`], ['Groups among the known days:', R`\text{High } [3,3]: H = 1,\quad \text{Normal } [6,1]: H = 0.5917`], ['Weighted after:', R`\tfrac{6}{13}(1) + \tfrac{7}{13}(0.5917) = 0.7801`], ['Gain on the known days:', R`0.8905 - 0.7801 = 0.1104`], ['Multiply by F:', R`\tfrac{13}{14} \times 0.1104 = 0.1025`], ['Weights for D1 going down the branches:', R`\tfrac{6}{13} = 0.4615 \text{ (High)},\quad \tfrac{7}{13} = 0.5385 \text{ (Normal)}`]],
      answer: 'C4.5: Gain(Humidity) = 0.1025; D1 goes to High with weight 0.46 and to Normal with weight 0.54.',
      tg: { say: 'Kaali cell-a adhigama vara value-aal fill pannalaam, illa same class-la adhigama vara value-aal, illa (C4.5) example-a fractions-aa pirichu ella branch-kkum anuppalaam. C4.5 therinja examples-la gain kandupidichu, therinja fraction-aal multiply pannum.',
        steps: ['Therinja days, avangaloda entropy:', 'Therinja days-la groups:', 'Appuram weighted:', 'Therinja days-la gain:', 'F-aal multiply:', 'D1 branches-ku pogura weights:'],
        answer: 'C4.5: Gain(Humidity) = 0.1025; D1 High-ku 0.46 weight, Normal-ku 0.54 weight-oda pogum.' } },
    check: { q: 'In C4.5, 13 of 14 values are known and the gain on the known examples is 0.20. The gain used is…', opts: ['0.20', '0.186', '0.215'], ans: 1,
      why: 'Gain = F × 0.20 = (13/14) × 0.20 = 0.186.', hint: 'Multiply by the fraction of known values.',
      tg: { q: 'C4.5-la 14-la 13 values theriyum, therinja examples-la gain 0.20. Use aagura gain…', why: 'Gain = F × 0.20 = (13/14) × 0.20 = 0.186.', hint: 'Therinja values fraction-aal multiply pannunga.' } } },

  { k: 'New idea', t: 'Attribute costs: a cheap question first', b: `
    <p>In medicine or robotics, measuring an attribute costs money or time. A doctor can read the <b>temperature</b> (cost 1) or order a <b>blood test</b> (cost 10). Suppose their gains are 0.20 and 0.50.</p>
    <table class="t"><tr><th>Measure</th><th>Thermometer (gain 0.20, cost 1)</th><th>Blood test (gain 0.50, cost 10)</th><th>Chosen</th></tr>
      <tr><td>Gain only</td><td>0.20</td><td>0.50</td><td>blood test</td></tr>
      <tr><td>${T(R`\frac{\text{Gain}^2}{\text{Cost}}`)} (Tan &amp; Schlimmer)</td><td>0.04 / 1 = 0.0400</td><td>0.25 / 10 = 0.0250</td><td><b>thermometer</b></td></tr>
      <tr><td>${T(R`\frac{2^{\text{Gain}} - 1}{(\text{Cost} + 1)^w}`)}, w = 1 (Nunez)</td><td>0.1487 / 2 = 0.0743</td><td>0.4142 / 11 = 0.0377</td><td><b>thermometer</b></td></tr>
      <tr><td>same, w = 0 (cost ignored)</td><td>0.1487</td><td>0.4142</td><td>blood test</td></tr></table>
    <div class="remember"><b>Remember:</b> w (between 0 and 1) says how much the cost matters. These measures replace the gain when choosing the attribute; the rest of the tree-building is unchanged.</div>`,
    tb: `
    <p>Medicine, robotics-la oru attribute-a measure panna panam illa time selavaagum. Doctor <b>temperature</b> paakkalaam (cost 1) illa <b>blood test</b> edukkalaam (cost 10). Avangaloda gains 0.20, 0.50 nu vechukkonga.</p>
    <table class="t"><tr><th>Measure</th><th>Thermometer (gain 0.20, cost 1)</th><th>Blood test (gain 0.50, cost 10)</th><th>Choose aagradhu</th></tr>
      <tr><td>Gain mattum</td><td>0.20</td><td>0.50</td><td>blood test</td></tr>
      <tr><td>${T(R`\frac{\text{Gain}^2}{\text{Cost}}`)} (Tan &amp; Schlimmer)</td><td>0.04 / 1 = 0.0400</td><td>0.25 / 10 = 0.0250</td><td><b>thermometer</b></td></tr>
      <tr><td>${T(R`\frac{2^{\text{Gain}} - 1}{(\text{Cost} + 1)^w}`)}, w = 1 (Nunez)</td><td>0.1487 / 2 = 0.0743</td><td>0.4142 / 11 = 0.0377</td><td><b>thermometer</b></td></tr>
      <tr><td>adhe, w = 0 (cost kandukkala)</td><td>0.1487</td><td>0.4142</td><td>blood test</td></tr></table>
    <div class="remember"><b>Nyaabagam vechukko:</b> w (0-la irundhu 1 varai) cost evlo mukkiyam nu sollum. Indha measures attribute choose pannum bodhu gain-ku badhila varum; tree kattura matha ellam adhe dhaan.</div>`,
    help: { say: 'When attributes have different costs, divide (a function of) the gain by (a function of) the cost, so a cheap attribute with a decent gain is preferred to an expensive one with a slightly bigger gain.',
      words: [['Cost', W('price, time or risk of measuring an attribute', 'oru attribute-a measure panna aagura vilai, time, illa risk')], ['w', W('importance of the cost, from 0 (ignore) to 1 (full)', 'cost-oda mukkiyathuvam, 0 (kandukkaadhe) to 1 (full)')]],
      formula: [[R`\frac{\text{Gain}^2}{\text{Cost}}`, W('Tan and Schlimmer (robot perception)', 'Tan, Schlimmer (robot perception)')], [R`\frac{2^{\text{Gain}} - 1}{(\text{Cost}+1)^w}`, W('Nunez (medical diagnosis)', 'Nunez (medical diagnosis)')]],
      steps: [['Tan & Schlimmer, thermometer:', R`0.20^2 / 1 = 0.0400`], ['Tan & Schlimmer, blood test:', R`0.50^2 / 10 = 0.0250`], ['Nunez (w = 1), thermometer:', R`(2^{0.2} - 1)/2 = 0.1487 / 2 = 0.0743`], ['Nunez (w = 1), blood test:', R`(2^{0.5} - 1)/11 = 0.4142 / 11 = 0.0377`]],
      answer: 'Both cost-sensitive measures choose the thermometer first; plain gain would choose the blood test.',
      tg: { say: 'Attributes-ku vera vera cost irundha, gain-a (gain-oda oru function-a) cost-aal divide pannunga, appo konjam kammi gain-oda cheap attribute, konjam adhiga gain-oda costly attribute-a vida prefer aagum.',
        steps: ['Tan & Schlimmer, thermometer:', 'Tan & Schlimmer, blood test:', 'Nunez (w = 1), thermometer:', 'Nunez (w = 1), blood test:'],
        answer: 'Rendu cost-sensitive measures-um modhalla thermometer-a choose pannum; plain gain blood test-a choose pannum.' } },
    check: { q: 'With Gain²/Cost, attribute A has gain 0.4 and cost 4; B has gain 0.2 and cost 1. Which is chosen?', opts: [['A: 0.04', 'A: 0.04'], ['B: 0.04', 'B: 0.04'], ['They tie at 0.04', 'Rendum 0.04, tie']], ans: 2,
      why: 'A: 0.16 / 4 = 0.04. B: 0.04 / 1 = 0.04. A tie.', hint: 'Square the gain, then divide by the cost.',
      tg: { q: 'Gain²/Cost-la A-ku gain 0.4, cost 4; B-ku gain 0.2, cost 1. Edhu choose aagum?', why: 'A: 0.16 / 4 = 0.04. B: 0.04 / 1 = 0.04. Tie.', hint: 'Gain-a square panni cost-aal divide pannunga.' } } },

  { k: 'Summary', t: 'C4.5 vs ID3, C5.0 and scikit-learn', b: `
    <table class="t"><tr><th>Feature</th><th>ID3 (Topic 13)</th><th>C4.5</th></tr>
      <tr><td>Choosing the attribute</td><td>information gain</td><td><b>gain ratio</b>, among tests with ≥ average gain</td></tr>
      <tr><td>Numeric attributes</td><td>not handled</td><td><b>thresholds</b> "A ≤ t" (binary split)</td></tr>
      <tr><td>Missing values</td><td>not handled</td><td><b>fractional examples</b>, gain × F</td></tr>
      <tr><td>Overfitting</td><td>grows until pure</td><td><b>pruning</b> (error-based / rule post-pruning, Topic 15)</td></tr>
      <tr><td>Output</td><td>a tree</td><td>a tree, or a set of <b>if-then rules</b></td></tr>
      <tr><td>Tiny or ID-like tests</td><td>accepted</td><td>need ≥ 2 branches with ≥ 2 examples</td></tr></table>
    <ul class="pts">
      <li><b>C5.0</b> (Quinlan's successor): much faster and uses less memory, gives smaller trees, adds <b>boosting</b>, <b>winnowing</b> (drops useless attributes) and different costs for different mistakes.</li>
      <li><b>scikit-learn</b> <code>DecisionTreeClassifier</code> is CART-style: every split is <b>binary</b> (numbers: "x ≤ t"; categories must be encoded, e.g. one-hot). <code>criterion="entropy"</code> gives information gain, but there is <b>no gain ratio</b>: with only two branches per split the many-values bias is much smaller, so it is not needed. Pruning: <code>max_depth</code>, <code>min_samples_leaf</code>, <code>ccp_alpha</code>.</li>
    </ul>`,
    tb: `
    <table class="t"><tr><th>Feature</th><th>ID3 (Topic 13)</th><th>C4.5</th></tr>
      <tr><td>Attribute choose panradhu</td><td>information gain</td><td><b>gain ratio</b>, ≥ average gain tests-la</td></tr>
      <tr><td>Numeric attributes</td><td>handle pannaadhu</td><td><b>thresholds</b> "A ≤ t" (binary split)</td></tr>
      <tr><td>Missing values</td><td>handle pannaadhu</td><td><b>fractional examples</b>, gain × F</td></tr>
      <tr><td>Overfitting</td><td>pure aagura varaikkum valarum</td><td><b>pruning</b> (error-based / rule post-pruning, Topic 15)</td></tr>
      <tr><td>Output</td><td>tree</td><td>tree, illa <b>if-then rules</b></td></tr>
      <tr><td>Chinna / ID maadhiri tests</td><td>accept pannum</td><td>≥ 2 examples-oda ≥ 2 branches venum</td></tr></table>
    <ul class="pts">
      <li><b>C5.0</b> (Quinlan-oda adutha version): romba fast, kammi memory, chinna trees, kooda <b>boosting</b>, <b>winnowing</b> (useless attributes-a thookidum), vera vera mistakes-ku vera vera cost.</li>
      <li><b>scikit-learn</b> <code>DecisionTreeClassifier</code> CART maadhiri: ovvoru split-um <b>binary</b> (numbers: "x ≤ t"; categories-a encode pannanum, udhaaranam one-hot). <code>criterion="entropy"</code> information gain kudukkum, aana <b>gain ratio illa</b>: oru split-ku rendu branches dhaan, so many-values bias romba kammi, adhanaala adhu thevai illa. Pruning: <code>max_depth</code>, <code>min_samples_leaf</code>, <code>ccp_alpha</code>.</li>
    </ul>`,
    help: { say: 'C4.5 = ID3 + gain ratio + thresholds for numbers + fractional examples for missing values + pruning + rules. C5.0 makes it faster and adds boosting. scikit-learn builds binary trees, so it does not need the gain ratio.',
      words: [['CART', W('Classification And Regression Trees: binary splits, Gini or entropy', 'Classification And Regression Trees: binary splits, Gini illa entropy')], ['Boosting', W('building many trees, each one focusing on the mistakes of the earlier ones', 'niraiya trees kattradhu, ovvonnum munnaadi trees-oda mistakes-la focus pannum')], ['Winnowing', W('removing attributes that do not help before building the tree', 'tree kattradhukku munnaadi help pannaadha attributes-a remove panradhu')]],
      steps: [['Many values: ID3 takes the largest gain, C4.5 the largest gain ratio.', R`\text{Day: } 0.940 \to 0.247`], ['Numbers: C4.5 cuts at the best threshold.', R`T \le 54:\ \text{gain } 0.459`], ['Missing: C4.5 multiplies the gain by the fraction known.', R`\tfrac{13}{14} \times 0.1104 = 0.1025`], ['Binary splits (scikit-learn) have SplitInfo ≤ 1, so the bias is small.', R`\text{SplitInfo} \le \log_2 2 = 1`]],
      answer: 'C4.5 improves ID3 in four ways: gain ratio, numeric thresholds, missing values, pruning (plus rules).',
      tg: { say: 'C4.5 = ID3 + gain ratio + numbers-ku thresholds + missing values-ku fractional examples + pruning + rules. C5.0 adha fast aakki boosting serkkum. scikit-learn binary trees kattum, so adhukku gain ratio thevai illa.',
        steps: ['Niraiya values: ID3 periya gain, C4.5 periya gain ratio.', 'Numbers: C4.5 best threshold-la cut pannum.', 'Missing: C4.5 gain-a therinja fraction-aal multiply pannum.', 'Binary splits (scikit-learn)-ku SplitInfo ≤ 1, so bias kammi.'],
        answer: 'C4.5 ID3-a naalu vazhi-la improve pannum: gain ratio, numeric thresholds, missing values, pruning (kooda rules).' } },
    check: { q: 'Why does scikit-learn\'s decision tree not need the gain ratio?', opts: [['It never uses entropy', 'Adhu entropy use pannave pannaadhu'], ['Every split is binary, so SplitInfo ≤ 1 and the many-values bias is small', 'Ovvoru split-um binary, so SplitInfo ≤ 1, many-values bias kammi'], ['It deletes all categorical columns', 'Ella categorical columns-ayum delete pannum']], ans: 1,
      why: 'With two branches the split information is at most log₂ 2 = 1, so an attribute cannot win just by having many branches.', hint: 'How many branches does a CART split have?',
      tg: { q: 'scikit-learn decision tree-ku yen gain ratio thevai illa?', why: 'Rendu branches-ku split information max log₂ 2 = 1, so niraiya branches irukku nu mattum oru attribute jeyikka mudiyaadhu.', hint: 'CART split-ku evlo branches?' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write</th><th>What happens</th><th>Fix</th></tr>
    <tr><td>SplitInfo from the class counts [9, 5]</td><td>You get 0.940 (that is H(S)), not the split information.</td><td>Use the <b>group sizes</b> 5, 4, 5.</td></tr>
    <tr><td><code>gain / si</code> with no check</td><td><b>ZeroDivisionError</b> for an attribute with one value.</td><td><code>if si == 0: return 0</code></td></tr>
    <tr><td>Pick the largest ratio straight away</td><td>A tiny split (Temp ≤ 84, ratio 0.306) wins.</td><td>First keep tests with gain ≥ average.</td></tr>
    <tr><td>"Gain ratio removes ID columns"</td><td>Not fully: Day still has ratio 0.247 &gt; 0.156.</td><td>Delete ID columns; C4.5's minimum-cases rule.</td></tr>
    <tr><td>Thresholds on unsorted values, or at the values themselves</td><td>Wrong groups, or a cut that is not between two examples.</td><td>Sort, then midpoints (a + b) / 2.</td></tr>
    <tr><td>Deleting every row with a missing value</td><td>Loses data and can change the tree.</td><td>C4.5: fractional examples, gain × F.</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td>Class counts [9, 5]-la irundhu SplitInfo</td><td>0.940 varum (adhu H(S)), split information illa.</td><td><b>Group sizes</b> 5, 4, 5 use pannunga.</td></tr>
    <tr><td>Check illaama <code>gain / si</code></td><td>Oru value attribute-ku <b>ZeroDivisionError</b>.</td><td><code>if si == 0: return 0</code></td></tr>
    <tr><td>Periya ratio-va straight-aa edukkuradhu</td><td>Chinna split (Temp ≤ 84, ratio 0.306) jeyikkum.</td><td>Modhalla gain ≥ average tests-a mattum vechukkonga.</td></tr>
    <tr><td>"Gain ratio ID columns-a remove pannum"</td><td>Muzhusaa illa: Day ratio 0.247 &gt; 0.156.</td><td>ID columns-a delete pannunga; C4.5 minimum-cases rule.</td></tr>
    <tr><td>Sort pannaama thresholds, illa values-laye cut</td><td>Thappu groups, illa rendu examples-ku naduvula illaadha cut.</td><td>Sort panni, midpoints (a + b) / 2.</td></tr>
    <tr><td>Missing value irukura ella rows-ayum delete</td><td>Data poyidum, tree maaridum.</td><td>C4.5: fractional examples, gain × F.</td></tr></table>`,
    help: { say: 'Use group sizes for the split information, guard against dividing by zero, apply the average-gain filter before the ratio, sort before choosing thresholds, and do not throw away rows with missing values.',
      steps: [['Wrong input (class counts):', R`H([9,5]) = 0.940 \ne \text{SplitInfo(Outlook)}`], ['Right input (group sizes):', R`H([5,4,5]) = 1.5774`], ['Ratio without the filter:', R`\max(0.1564,\ 0.1518,\ 0.3055,\ 0.0488) = 0.3055\ (\text{Temp} \le 84)`], ['With the filter (gain ≥ 0.140):', R`\max(0.1564,\ 0.1518) = 0.1564\ (\text{Outlook})`]],
      answer: 'Sizes not classes; guard 0; filter, then ratio; sort and use midpoints; keep rows with missing values (fractions).',
      tg: { say: 'Split information-ku group sizes, 0-aal divide pannaama guard, ratio-ku munnaadi average-gain filter, threshold-ku munnaadi sort, missing values rows-a thookki podaadheenga.',
        steps: ['Thappu input (class counts):', 'Correct input (group sizes):', 'Filter illaama ratio:', 'Filter-oda (gain ≥ 0.140):'],
        answer: 'Classes illa sizes; 0 guard; filter appuram ratio; sort panni midpoints; missing values rows-a vechukkonga (fractions).' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace split_info and gain_ratio, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('<b>Left:</b> the code, the lit line runs now. <b>Middle:</b> what that line means in maths. <b>Right:</b> every variable, what it means and how it got its value. <code>gain</code> is the function you traced in Topic 12. Press <b>Play</b> or <b>Next step</b>.', '<b>Left:</b> code, light aana line ippo run aagudhu. <b>Middle:</b> andha line maths-la enna. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <code>gain</code> Topic 12-la trace panna function. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'split_info is the entropy loop run on the group sizes. gain_ratio calls it, refuses to divide by zero, and divides the gain by it.',
      formula: [[R`\text{GainRatio} = \frac{\text{Gain}}{-\sum_v q_v\log_2 q_v},\qquad q_v = \frac{|S_v|}{|S|}`, W('what the code computes', 'code kandupidikkuradhu')]],
      symbols: [['<code>groups</code>', W('class counts of each branch', 'ovvoru branch class counts'), '[[2,3],[4,0],[3,2]]'], ['<code>n</code>', W('number of examples', 'examples ennikkai'), '14'], ['<code>q</code>', W('share of the branch = sum(g) / n', 'branch pangu = sum(g) / n'), '0.3571, 0.2857, 0.3571'], ['<code>s</code>', W('split information so far', 'ippo varaikkum split information'), '0 → 0.5305 → 1.0469 → 1.5774'], ['<code>si</code>', W('the split information', 'split information'), '1.5774']],
      steps: [['n = 14, s = 0', R`|S| = 14`], ['g = [2, 3]: q = 5/14', R`s = 0 + 0.5305 = 0.5305`], ['g = [4, 0]: q = 4/14', R`s = 0.5305 + 0.5164 = 1.0469`], ['g = [3, 2]: q = 5/14', R`s = 1.0469 + 0.5305 = 1.5774`], ['si ≠ 0, so divide:', R`0.2467 / 1.5774 = 0.1564`]],
      answer: 'gain_ratio([9, 5], Outlook groups) = 0.1564.',
      tg: { say: 'split_info = group sizes mela run aagura entropy loop. gain_ratio adha call panni, 0-aal divide panna maattengudhu, gain-a adhaal divide pannudhu.',
        steps: ['n = 14, s = 0', 'g = [2, 3]: q = 5/14', 'g = [4, 0]: q = 4/14', 'g = [3, 2]: q = 5/14', 'si ≠ 0, so divide:'],
        answer: 'gain_ratio([9, 5], Outlook groups) = 0.1564.' } } },
 ],

 mathlab: [
  { t: 'Split information vs number of branches', tag: 'Step 1',
    intro: { word: 'Split information of k equal branches', plain: 'How widely an attribute scatters the examples. Two equal halves give 1 bit; every doubling of the number of equal branches adds 1 bit.',
      maths: `For k equal groups ${T(R`\text{SplitInfo} = \log_2 k`)}; for any k groups ${T(R`0 \le \text{SplitInfo} \le \log_2 k`)}. Since ${T(R`\text{Gain} \le H(S)`)}, the ratio is at most ${T(R`H(S)/\log_2 k`)}.`,
      ml: 'A column with many values (an ID, a date) has a huge split information, so C4.5 divides its gain by a big number and its score falls.',
      eg: 'Day: 14 groups of 1 → log₂ 14 = 3.807, so its ratio is at most 0.940 / 3.807 = 0.247.',
      tg: { plain: 'Oru attribute examples-a evlo wide-aa sidharudhu nu solradhu. Rendu equal half → 1 bit; equal branches ennikkai double aana ovvoru thadavaiyum 1 bit add aagum.',
        maths: `k equal groups-ku ${T(R`\text{SplitInfo} = \log_2 k`)}; endha k groups-kkum ${T(R`0 \le \text{SplitInfo} \le \log_2 k`)}. ${T(R`\text{Gain} \le H(S)`)}, so ratio max ${T(R`H(S)/\log_2 k`)}.`,
        ml: 'Niraiya values irukura column-ku (ID, date) split information romba periyadhu, so C4.5 adhoda gain-a periya number-aal divide pannum, score kora-yum.',
        eg: 'Day: 14 groups of 1 → log₂ 14 = 3.807, so adhoda ratio max 0.940 / 3.807 = 0.247.' } },
    say: 'Move <b>k</b> (the number of equal branches). Watch the point on the blue curve (split information), the purple curve (the largest ratio a Play Tennis attribute could get), the zone and the table row. Then take the tour.',
    say_tg: '<b>k</b>-va (equal branches ennikkai) nagatthunga. Blue curve-la point (split information), purple curve (Play Tennis attribute-ku kidaikka koodiya periya ratio), zone, table row — ellathaiyum paarunga. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('2–4 branches: safe', '2–4 branches: safe')}</span><span class="z-mid">⚠ ${L2('5–8 branches: careful', '5–8 branches: care-aa')}</span><span class="z-bad">❌ ${L2('1 branch, or more than 8 (ID-like): not safe', '1 branch, illa 8-ku mela (ID maadhiri): safe illa')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when k changes (impact table)', 'k maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: 1, x2: 1.5, color: '#c9403a', label: '❌' }, { x1: 1.5, x2: 4.5, color: '#0f766e', label: '✅' }, { x1: 4.5, x2: 8.5, color: '#d97706', label: '⚠' }, { x1: 8.5, x2: 20, color: '#c9403a', label: '❌ ID-like' }];
      const HS = H([9, 5]);
      const pl = MK.plot(el.querySelector('.plothost'), { x: [1, 20], y: [0, 4.6], xlabel: 'k = number of equal branches', ylabel: 'bits', bands: BANDS,
        fns: [{ f: k => Math.log2(k), color: '#2e44b8', width: 3.5, label: 'SplitInfo = log₂ k' }, { f: k => k > 1.2 ? HS / Math.log2(k) : NaN, color: '#6d4bc2', width: 2.5, dash: true, label: 'max ratio = 0.940 / log₂ k' }] });
      const zone = k => k < 2 ? 'bad' : k <= 4 ? 'ok' : k <= 8 ? 'mid' : 'bad';
      const verdict = k => k < 2 ? `<div class="zverdict z-bad">${L2('❌ <b>One branch:</b> SplitInfo = 0, the ratio is undefined (division by 0). The attribute does not split at all: useless.', '❌ <b>Oru branch:</b> SplitInfo = 0, ratio undefined (0-aal division). Attribute split-e pannala: useless.')}</div>`
        : k <= 4 ? `<div class="zverdict z-ok">${L2('✅ <b>Few branches:</b> SplitInfo ≤ 2, the gain is divided by a small number. A normal attribute like Outlook or Wind: <b>safe</b>.', '✅ <b>Konja branches:</b> SplitInfo ≤ 2, gain chinna number-aal divide aagum. Outlook, Wind maadhiri normal attribute: <b>safe</b>.')}</div>`
        : k <= 8 ? `<div class="zverdict z-mid">${L2('⚠ <b>Many branches:</b> each branch gets few examples; the gain ratio cuts the score a lot. Check that the attribute really means something.', '⚠ <b>Niraiya branches:</b> ovvoru branch-kkum konja examples; gain ratio score-a romba korakkum. Attribute-ku unmaiyaa artham irukka nu check pannunga.')}</div>`
        : `<div class="zverdict z-bad">${L2('❌ <b>ID-like:</b> almost one example per branch. Even a perfect gain is divided by more than 3 bits. <b>Not safe</b>: remove such columns.', '❌ <b>ID maadhiri:</b> kittatthatta oru branch-ku oru example. Perfect gain-um 3 bits-ku mela-aal divide aagum. <b>Safe illa</b>: indha columns-a remove pannunga.')}</div>`;
      const ROWS = [[1, 'one value', 'oru value'], [2, 'Humidity, Wind', 'Humidity, Wind'], [3, 'Outlook, Temp', 'Outlook, Temp'], [4, 'four seasons', 'naalu seasons'], [8, 'eight values', 'ettu values'], [14, 'Day (ID)', 'Day (ID)'], [20, 'roll numbers', 'roll numbers']];
      let k = 3;
      const go = () => {
        const si = Math.log2(k);
        pl.draw({ points: [{ x: k, y: si, label: `SI = ${f3(si)}` }].concat(k > 1 ? [{ x: k, y: HS / si, color: '#6d4bc2', label: `max ratio ${f3(HS / si)}` }] : []) });
        el.querySelector('.zv').innerHTML = verdict(k);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">SplitInfo = ${f3(si)} bits</div>${tex(`\\text{SplitInfo} = ${k} \\times \\left(-\\tfrac{1}{${k}}\\log_2\\tfrac{1}{${k}}\\right) = \\log_2 ${k} = ${f4(si)}`)}`
          + (k > 1 ? `<p class="stepinfo">${L2('Even if every branch were pure (gain = H(S) = 0.940), the ratio could be at most:', 'Ovvoru branch-um pure-aa irundhaalum (gain = H(S) = 0.940), ratio max:')}</p>${tex(`\\text{GainRatio} \\le \\frac{0.940}{${f4(si)}} = ${f4(HS / si)}`)}` : `<p class="stepinfo">${L2('One branch: nothing is split, gain = 0 and the ratio 0 / 0 is undefined.', 'Oru branch: edhuvum split aagala, gain = 0, ratio 0 / 0 undefined.')}</p>`);
        const near = ROWS.reduce((b, r) => Math.abs(r[0] - k) < Math.abs(b[0] - k) ? r : b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>k</th><th>SplitInfo = log₂ k</th><th>${L2('largest ratio (0.940 / SI)', 'periya ratio (0.940 / SI)')}</th><th>${L2('example', 'udhaaranam')}</th><th>zone</th></tr>${ROWS.map(r => `<tr class="${r === near ? 'cur' : ''}"><td>${r[0]}</td><td>${f3(Math.log2(r[0]))}</td><td>${r[0] > 1 ? f3(HS / Math.log2(r[0])) : '—'}</td><td>${L2(r[1], r[2])}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[zone(r[0])]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'k (equal branches)', min: 1, max: 20, step: 1, value: k, fmt: v => String(v), onInput: v => { k = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · One branch → 0.</b> If every example has the same value, nothing is split: SplitInfo = −1·log₂ 1 = 0.', '<b>1 · Oru branch → 0.</b> Ella examples-kkum same value-na edhuvum split aagala: SplitInfo = −1·log₂ 1 = 0.'), tex: R`\text{SplitInfo} = -1 \cdot \log_2 1 = 0`,
          draw: { points: [{ x: 1, y: 0, label: 'k = 1: 0' }] } },
        { t: L2('<b>2 · Two equal halves → 1 bit.</b> Humidity (7, 7).', '<b>2 · Rendu equal half → 1 bit.</b> Humidity (7, 7).'), tex: R`-\tfrac12\log_2\tfrac12 - \tfrac12\log_2\tfrac12 = 1`,
          draw: { points: [{ x: 2, y: 1, label: 'Humidity: 1' }] } },
        { t: L2('<b>3 · Double the branches → add 1 bit.</b> 2 → 1, 4 → 2, 8 → 3, 16 → 4.', '<b>3 · Branches double → 1 bit add.</b> 2 → 1, 4 → 2, 8 → 3, 16 → 4.'), tex: R`\log_2(2k) = \log_2 k + 1`,
          draw: { points: [{ x: 2, y: 1, label: '1' }, { x: 4, y: 2, label: '2' }, { x: 8, y: 3, label: '3' }, { x: 16, y: 4, label: '4' }] } },
        { t: L2('<b>4 · Unequal groups give less than log₂ k.</b> Outlook (5, 4, 5) is almost equal: 1.577, just under log₂ 3 = 1.585. A 13 / 1 split gives only 0.371, far under log₂ 2 = 1.', '<b>4 · Unequal groups → log₂ k-ku keezha.</b> Outlook (5, 4, 5) kittatthatta equal: 1.577, log₂ 3 = 1.585-ku konjam keezha. 13 / 1 split 0.371 dhaan, log₂ 2 = 1-ku romba keezha.'), tex: R`H([5,4,5]) = 1.577 < 1.585,\qquad H([13,1]) = 0.371 < 1`,
          draw: { points: [{ x: 3, y: 1.577, label: 'Outlook 1.577' }, { x: 2, y: 0.371, color: '#c9403a', label: '13/1: 0.371' }] } },
        { t: L2('<b>5 · Day: 14 groups of 1.</b> SplitInfo = log₂ 14 = 3.807, so even its perfect gain 0.940 becomes a ratio of 0.247.', '<b>5 · Day: 14 groups of 1.</b> SplitInfo = log₂ 14 = 3.807, so adhoda perfect gain 0.940 kooda ratio 0.247 aagum.'), tex: R`\frac{0.940}{\log_2 14} = \frac{0.940}{3.807} = 0.247`,
          draw: { points: [{ x: 14, y: 3.807, label: 'Day: 3.807' }, { x: 14, y: 0.247, color: '#6d4bc2', label: 'ratio ≤ 0.247' }] } },
        { t: L2('<b>6 · The purple curve falls.</b> The more branches, the smaller the best possible ratio: this is how C4.5 punishes many-valued attributes.', '<b>6 · Purple curve irangudhu.</b> Branches adhigam aaga aaga, kidaikka koodiya periya ratio kora-yudhu: idhu dhaan C4.5 niraiya values attributes-ku kudukkura thandanai.'), tex: R`\text{GainRatio} \le \frac{H(S)}{\log_2 k} \to 0`,
          draw: { points: [{ x: 2, y: 0.940, color: '#6d4bc2', label: '0.940' }, { x: 4, y: 0.470, color: '#6d4bc2', label: '0.470' }, { x: 16, y: 0.235, color: '#6d4bc2', label: '0.235' }] } },
      ], { title: L2('How split information grows (step by step on the graph)', 'Split information epdi valarudhu (graph-la step by step)'), onEnd: go });
    } },

  { t: 'Gain-ratio explorer (Play Tennis)', tag: 'Steps 2–3',
    intro: { word: 'Gain ratio of each attribute', plain: 'For each attribute: how much purity it gives (gain), how widely it splits (split information), and the fair score (gain ratio).',
      maths: `${T(R`\text{GainRatio} = \text{Gain} / \text{SplitInfo}`)}. C4.5 keeps tests with ${T(R`\text{Gain} \ge \overline{\text{Gain}}`)} and at least two branches with ≥ 2 examples, then takes the largest ratio.`,
      ml: 'This is exactly the choice C4.5 makes at the root of the Play Tennis tree.',
      eg: 'Outlook: 0.2467 / 1.5774 = 0.1564, the C4.5 root.',
      tg: { plain: 'Ovvoru attribute-kkum: evlo purity kudukkudhu (gain), evlo wide-aa split pannudhu (split information), fair score (gain ratio).',
        maths: `${T(R`\text{GainRatio} = \text{Gain} / \text{SplitInfo}`)}. C4.5 ${T(R`\text{Gain} \ge \overline{\text{Gain}}`)} irukura, kurainjadhu rendu branches-la ≥ 2 examples irukura tests-a vechu, periya ratio-va edukkum.`,
        ml: 'Play Tennis tree root-la C4.5 pannura choice idhe dhaan.',
        eg: 'Outlook: 0.2467 / 1.5774 = 0.1564, C4.5 root.' } },
    say: 'Choose an attribute. You see its groups, the full working of gain, split information and ratio, three bars, and a verdict. The table at the bottom applies both C4.5 rules to all six tests (Day and the numeric cut Temp ≤ 84 included).',
    say_tg: 'Oru attribute choose pannunga. Adhoda groups, gain, split information, ratio-voda full working, moonu bars, verdict varum. Keezha irukura table rendu C4.5 rules-ayum aaru tests-kkum (Day, numeric cut Temp ≤ 84 serthu) apply pannum.',
    widget(el){
      const NAMES = ['Outlook', 'Temp', 'Humidity', 'Wind', 'Day', 'Temp>84'];
      el.innerHTML = `<div class="chips">${NAMES.map(a => `<button data-a="${a}">${a === 'Temp>84' ? 'Temp ≤ 84 (numeric)' : a}</button>`).join('')}</div><div class="mlgrid"><div><div class="tbl"></div><div class="bars"></div></div><div><div class="zv"></div><div class="mlwork"></div></div></div><div class="zlegend"><span class="z-ok">✅ ${L2('passes both C4.5 rules: a real candidate', 'rendu C4.5 rules-um pass: unmaiyaana candidate')}</span><span class="z-mid">⚠ ${L2('gain below average: ratio not trusted', 'gain average-ku keezha: ratio-va nambakkoodaadhu')}</span><span class="z-bad">❌ ${L2('fewer than 2 branches with ≥ 2 examples: not safe', '≥ 2 examples-oda 2 branches illa: safe illa')}</span></div><div class="outlab">${L2('All tests under the C4.5 rules (impact table)', 'C4.5 rules-la ella tests (impact table)')}</div><div class="imp"></div>`;
      const S = Object.fromEntries(NAMES.map(a => [a, attrStats(a)]));
      const minOk = a => S[a].sizes.filter(x => x >= 2).length >= 2;
      const pool = NAMES.filter(minOk), avg = sum(pool.map(a => S[a].gain)) / pool.length;
      const pass = a => minOk(a) && S[a].gain >= avg - 1e-12;
      const best = pool.filter(pass).reduce((b, a) => S[a].ratio > S[b].ratio ? a : b, pool.filter(pass)[0]);
      const label = a => a === 'Temp>84' ? 'Temp ≤ 84' : a;
      const verdict = a => !minOk(a) ? `<div class="zverdict z-bad">${L2(`❌ <b>Not safe:</b> fewer than two branches have 2 or more examples (${a === 'Day' ? '14 branches of 1' : 'sizes 13 and 1'}). C4.5 never uses this test, whatever its ratio (${f3(S[a].ratio)}).`, `❌ <b>Safe illa:</b> 2-ku mela examples irukura branches rendu kooda illa (${a === 'Day' ? '14 branches, ovvonnulayum 1' : 'sizes 13, 1'}). Ratio evlo irundhaalum (${f3(S[a].ratio)}) C4.5 indha test-a use pannaadhu.`)}</div>`
        : !pass(a) ? `<div class="zverdict z-mid">${L2(`⚠ <b>Gain ${f3(S[a].gain)} is below the average ${f3(avg)}:</b> C4.5 drops it before looking at the ratio.`, `⚠ <b>Gain ${f3(S[a].gain)} average ${f3(avg)}-ku keezha:</b> ratio paakkuradhukku munnaadiye C4.5 idha drop pannum.`)}</div>`
        : `<div class="zverdict z-ok">${L2(`✅ <b>Candidate:</b> gain ${f3(S[a].gain)} ≥ average ${f3(avg)}. Ratio ${f4(S[a].ratio)}${a === best ? ' is the largest: <b>C4.5 chooses ' + label(a) + '</b>.' : ' (the winner is ' + label(best) + ').'}`, `✅ <b>Candidate:</b> gain ${f3(S[a].gain)} ≥ average ${f3(avg)}. Ratio ${f4(S[a].ratio)}${a === best ? ' dhaan periyadhu: <b>C4.5 ' + label(a) + '-a choose pannum</b>.' : ' (jeyikkiradhu ' + label(best) + ').'}`)}</div>`;
      const pick = a => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', b.dataset.a === a));
        const s = S[a], ent = Object.entries(ALL[a]);
        el.querySelector('.tbl').innerHTML = `<table class="t mini"><tr><th>${label(a)}</th><th>Yes/No</th><th>size</th><th>q = size/14</th><th>−q log₂ q</th></tr>${(ent.length > 6 ? ent.slice(0, 3) : ent).map(([v, c]) => `<tr><td>${v}</td><td>${c[0]} / ${c[1]}</td><td>${sum(c)}</td><td>${f4(sum(c) / 14)}</td><td>${f4(-sum(c) / 14 * Math.log2(sum(c) / 14))}</td></tr>`).join('')}${ent.length > 6 ? `<tr><td colspan="5">… ${L2('and 11 more groups of 1', 'innum 11 groups of 1')}</td></tr>` : ''}<tr><td colspan="4"><b>SplitInfo</b></td><td><b>${f4(s.si)}</b></td></tr></table>`;
        const after = H([9, 5]) - s.gain;
        el.querySelector('.mlwork').innerHTML = `${tex(`\\text{Gain} = 0.9403 - ${f4(after)} = ${f4(s.gain)}`)}${tex(`\\text{SplitInfo} = ${siTex(s.sizes)}`)}${tex(`= ${siNum(s.sizes)} = ${f4(s.si)}`)}${tex(`\\text{GainRatio} = \\frac{${f4(s.gain)}}{${f4(s.si)}} = ${f4(s.ratio)}`)}<div class="mlbig">GainRatio = ${f3(s.ratio)}</div>`;
        el.querySelector('.zv').innerHTML = verdict(a);
        const bar = (lab, v, col) => `<div class="bar"><span>${f3(v)}</span><div style="height:${Math.min(1, v / 4) * 130}px;background:${col}"></div></div>`;
        el.querySelector('.bars').innerHTML = `<div class="chart" style="height:160px">${bar('Gain', s.gain, '#0f766e')}${bar('SplitInfo', s.si, '#2e44b8')}${bar('Ratio', s.ratio, '#d97706')}</div><div class="chartx"><span>Gain</span><span>SplitInfo</span><span>${L2('Ratio', 'Ratio')}</span></div><p class="stepinfo">${L2('Bars on the same scale (0 to 4 bits).', 'Ella bars-um ore scale (0 to 4 bits).')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('test', 'test')}</th><th>Gain</th><th>SplitInfo</th><th>Ratio</th><th>${L2('≥ 2 branches with ≥ 2?', '≥ 2-oda ≥ 2 branches?')}</th><th>${L2(`gain ≥ avg ${f3(avg)}?`, `gain ≥ avg ${f3(avg)}?`)}</th><th>zone</th></tr>${NAMES.map(b => `<tr class="${b === a ? 'cur' : ''}"><td>${label(b)}${b === best ? ' ✓' : ''}</td><td>${f4(S[b].gain)}</td><td>${f4(S[b].si)}</td><td>${f4(S[b].ratio)}</td><td>${minOk(b) ? '✓' : '✗'}</td><td>${minOk(b) ? (pass(b) ? '✓' : '✗') : '—'}</td><td>${!minOk(b) ? '❌' : pass(b) ? '✅' : '⚠'}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => pick(b.dataset.a));
      pick('Outlook');
    } },

  { t: 'Threshold explorer (numbers)', tag: 'Continuous',
    intro: { word: 'Threshold for a continuous attribute', plain: 'Slide a cut point along the sorted numbers. Each position splits the examples into "≤ t" and "&gt; t"; the best position gives the purest two sides.',
      maths: `${T(R`\text{Gain}(S, A\le t) = H(S) - \tfrac{|S_{\le t}|}{|S|}H(S_{\le t}) - \tfrac{|S_{>t}|}{|S|}H(S_{>t})`)}. The best t is always at a class boundary ${T(R`t = (a_i + a_{i+1})/2,\ c_i \ne c_{i+1}`)}.`,
      ml: 'C4.5 (and scikit-learn) do this for every numeric column at every node.',
      eg: 'Mitchell: 40 48 | 60 72 80 | 90 with N N Y Y Y N: t = 54 gives gain 0.459, t = 85 gives 0.191.',
      tg: { plain: 'Sort panna numbers mela oru cut point-a nagatthunga. Ovvoru position-um examples-a "≤ t", "&gt; t"-aa pirikkum; best position rendu pakkamum romba pure aakkum.',
        maths: `${T(R`\text{Gain}(S, A\le t)`)} = munnaadi entropy − rendu pakkam weighted entropy. Best t eppovum class boundary-la: ${T(R`t = (a_i + a_{i+1})/2,\ c_i \ne c_{i+1}`)}.`,
        ml: 'C4.5 (scikit-learn-um) ovvoru node-layum ovvoru numeric column-kkum idha pannum.',
        eg: 'Mitchell: 40 48 | 60 72 80 | 90, N N Y Y Y N: t = 54 → gain 0.459, t = 85 → 0.191.' } },
    say: 'Choose a dataset, then slide <b>t</b>. The step-shaped curve is the gain at every t; the orange points are the candidate thresholds (class boundaries); green / red dots on the axis are the Yes / No examples. Read the working and the verdict, then take the tour.',
    say_tg: 'Oru dataset choose panni <b>t</b>-ya nagatthunga. Padi maadhiri curve = ovvoru t-kkum gain; orange points = candidate thresholds (class boundaries); axis-la green / red dots = Yes / No examples. Working, verdict padichu tour edunga.',
    widget(el){
      const DS = { Mitchell: { v: T6, l: L6, x: [36, 94], name: 'Temperature (6 days)' }, Humidity: { v: HUMN, l: PLAY, x: [62, 99], name: 'Humidity (14 days)' }, Temp: { v: TEMPN, l: PLAY, x: [62, 88], name: 'Temperature (14 days)' } };
      el.innerHTML = `<div class="chips">${Object.keys(DS).map(d => `<button data-d="${d}">${DS[d].name}</button>`).join('')}</div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('gain ≥ 80% of the best', 'best-oda 80%-ku mela gain')}</span><span class="z-mid">⚠ ${L2('40–80% of the best', 'best-oda 40–80%')}</span><span class="z-bad">❌ ${L2('below 40%: a poor cut', '40%-ku keezha: mosamaana cut')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Every candidate threshold (impact table)', 'Ella candidate thresholds (impact table)')}</div><div class="imp"></div>`;
      const setup = d => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', b.dataset.d === d));
        const D = DS[d], cands = candidates(D.v, D.l), cg = cands.map(t => cut(D.v, D.l, t)), bestI = cg.reduce((b, c, i) => c.gain > cg[b].gain ? i : b, 0), bestG = cg[bestI].gain;
        const ymax = Math.max(0.25, bestG * 1.3);
        const HB = [{ y1: 0.8 * bestG, y2: ymax, color: '#0f766e' }, { y1: 0.4 * bestG, y2: 0.8 * bestG, color: '#d97706' }, { y1: 0, y2: 0.4 * bestG, color: '#c9403a' }];
        const dots = D.v.map((v, i) => ({ x: v, y: 0, r: 5, color: D.l[i] === 'Yes' ? '#0f766e' : '#c9403a' }));
        const candPts = cands.map((t, i) => ({ x: t, y: cg[i].gain, color: '#d97706', label: `${t}: ${f3(cg[i].gain)}` }));
        const pl = MK.plot(el.querySelector('.plothost'), { x: D.x, y: [0, ymax], xlabel: `threshold t (${D.name})`, ylabel: 'Gain(S, A ≤ t)', hbands: HB, fns: [{ f: t => cut(D.v, D.l, t).gain, color: '#2e44b8', width: 3 }] });
        let t = cands[bestI];
        const go = () => {
          const c = cut(D.v, D.l, t), isC = cands.some(x => Math.abs(x - t) < 1e-9), r = bestG ? c.gain / bestG : 0;
          pl.draw({ points: dots.concat(candPts, [{ x: t, y: c.gain, color: '#6d4bc2', label: `t = ${t}` }]), vlines: [{ x: t, color: '#6d4bc2' }] });
          el.querySelector('.zv').innerHTML = r >= 0.8 ? `<div class="zverdict z-ok">${L2(`✅ <b>Good cut</b> (gain ${f3(c.gain)})${Math.abs(t - cands[bestI]) < 1e-9 ? ': <b>the best threshold</b>, C4.5 uses "≤ ' + t + '"' : ''}.${sum(c.le) < 2 || sum(c.gt) < 2 ? ' But one side has only 1 example: C4.5 needs at least 2 on each side.' : ''}`, `✅ <b>Nalla cut</b> (gain ${f3(c.gain)})${Math.abs(t - cands[bestI]) < 1e-9 ? ': <b>best threshold</b>, C4.5 "≤ ' + t + '" use pannum' : ''}.${sum(c.le) < 2 || sum(c.gt) < 2 ? ' Aana oru pakkam 1 example dhaan: C4.5-ku ovvoru pakkamum kurainjadhu 2 venum.' : ''}`)}</div>`
            : r >= 0.4 ? `<div class="zverdict z-mid">${L2(`⚠ <b>Medium cut</b> (gain ${f3(c.gain)}): one side is still mixed.`, `⚠ <b>Medium cut</b> (gain ${f3(c.gain)}): oru pakkam innum mix.`)}</div>`
            : `<div class="zverdict z-bad">${L2(`❌ <b>Poor cut</b> (gain ${f3(c.gain)}): both sides are about as mixed as before.${isC ? '' : ' This t is not at a class boundary.'}`, `❌ <b>Mosamaana cut</b> (gain ${f3(c.gain)}): rendu pakkamum munnaadi maadhiriye mix.${isC ? '' : ' Indha t class boundary-la illa.'}`)}</div>`;
          el.querySelector('.mlwork').innerHTML = `${tex(`S_{\\le ${t}} = [${c.le[0]}\\,Y, ${c.le[1]}\\,N],\\quad S_{> ${t}} = [${c.gt[0]}\\,Y, ${c.gt[1]}\\,N]`)}${tex(`H(S) = ${f4(c.before)},\\ H(S_{\\le}) = ${f4(H(c.le))},\\ H(S_{>}) = ${f4(H(c.gt))}`)}${tex(`\\text{after} = \\tfrac{${sum(c.le)}}{${D.v.length}}(${f4(H(c.le))}) + \\tfrac{${sum(c.gt)}}{${D.v.length}}(${f4(H(c.gt))}) = ${f4(c.after)}`)}${tex(`\\text{Gain} = ${f4(c.before)} - ${f4(c.after)} = ${f4(c.gain)}`)}${tex(`\\text{SplitInfo} = H([${sum(c.le)}, ${sum(c.gt)}]) = ${f4(c.si)},\\quad \\text{ratio} = ${f4(c.ratio)}`)}<p class="stepinfo">${isC ? L2('t is a candidate (the class changes here).', 't oru candidate (inga class maarudhu).') : L2('t is not a candidate threshold.', 't candidate threshold illa.')}</p>`;
          const near = cands.reduce((b, x, i) => Math.abs(x - t) < Math.abs(cands[b] - t) ? i : b, 0);
          el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>t</th><th>≤ t</th><th>&gt; t</th><th>Gain</th><th>SplitInfo</th><th>Ratio</th><th>zone</th></tr>${cands.map((x, i) => { const q = cg[i], rr = bestG ? q.gain / bestG : 0; return `<tr class="${i === near ? 'cur' : ''}"><td>${x}${i === bestI ? ' ✓' : ''}</td><td>[${q.le}]</td><td>[${q.gt}]</td><td>${f4(q.gain)}</td><td>${f4(q.si)}</td><td>${f4(q.ratio)}</td><td>${rr >= 0.8 ? '✅' : rr >= 0.4 ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
        };
        el.querySelector('.sl').innerHTML = '';
        MK.slider(el.querySelector('.sl'), { label: 't (threshold)', min: D.x[0], max: D.x[1], step: 0.5, value: t, onInput: v => { t = v; go(); } });
        go();
        const c54 = cut(T6, L6, 54), c85 = cut(T6, L6, 85), c66 = cut(T6, L6, 66);
        MK.tour(el.querySelector('.tourh'), pl, d === 'Mitchell' ? [
          { t: L2('<b>1 · Sort and colour.</b> 40 N, 48 N, 60 Y, 72 Y, 80 Y, 90 N. The class changes twice.', '<b>1 · Sort panni colour.</b> 40 N, 48 N, 60 Y, 72 Y, 80 Y, 90 N. Class rendu thadava maarudhu.'), tex: R`40^N\ 48^N \mid 60^Y\ 72^Y\ 80^Y \mid 90^N`, draw: { points: dots, vlines: [] } },
          { t: L2('<b>2 · Candidates at the boundaries.</b> (48 + 60)/2 = 54 and (80 + 90)/2 = 85.', '<b>2 · Boundaries-la candidates.</b> (48 + 60)/2 = 54, (80 + 90)/2 = 85.'), tex: R`t \in \{54,\ 85\}`, draw: { points: dots, vlines: [{ x: 54, label: '54' }, { x: 85, label: '85' }] } },
          { t: L2('<b>3 · t = 54.</b> Left [0, 2] is pure, right [3, 1]: gain 0.459.', '<b>3 · t = 54.</b> Left [0, 2] pure, right [3, 1]: gain 0.459.'), tex: R`1 - \tfrac46(0.811) = 0.4591`, draw: { points: dots.concat([{ x: 54, y: c54.gain, label: '0.459' }]), vlines: [{ x: 54 }] } },
          { t: L2('<b>4 · t = 85.</b> Left [3, 2], right [0, 1]: gain 0.191.', '<b>4 · t = 85.</b> Left [3, 2], right [0, 1]: gain 0.191.'), tex: R`1 - \tfrac56(0.971) = 0.1909`, draw: { points: dots.concat([{ x: 85, y: c85.gain, label: '0.191' }]), vlines: [{ x: 85 }] } },
          { t: L2('<b>5 · A cut inside a run is never better.</b> t = 66 splits the Y run: [1, 2] | [2, 1], gain only 0.082.', '<b>5 · Run-kulla cut eppovum better illa.</b> t = 66 Y run-a pirikkudhu: [1, 2] | [2, 1], gain 0.082 dhaan.'), tex: R`\text{Gain}(66) = 0.0817 < 0.4591`, draw: { points: dots.concat([{ x: 66, y: c66.gain, color: '#c9403a', label: '0.082' }]), vlines: [{ x: 66, color: '#c9403a' }] } },
          { t: L2('<b>6 · Choose the largest.</b> The test is "Temperature ≤ 54?". The right side [3, 1] can be cut again later (at 85).', '<b>6 · Periyadha choose pannunga.</b> Test "Temperature ≤ 54?". Right side [3, 1] appuram thirumba cut aagalaam (85-la).'), tex: R`t^* = 54,\quad \text{Gain} = 0.4591`, draw: { points: dots.concat(candPts), vlines: [{ x: 54, label: 'best' }] } },
        ] : [
          { t: L2('<b>1 · The 14 days, sorted.</b> Green = Yes, red = No. Orange points: every class boundary and its gain.', '<b>1 · 14 days, sort panni.</b> Green = Yes, red = No. Orange points: ovvoru class boundary, adhoda gain.'), tex: R`\text{candidates} = \{\tfrac{a_i + a_{i+1}}{2} : c_i \ne c_{i+1}\}`, draw: { points: dots.concat(candPts), vlines: [] } },
          { t: L2(`<b>2 · The best cut</b> is t = ${cands[bestI]} with gain ${f3(bestG)}.`, `<b>2 · Best cut</b> t = ${cands[bestI]}, gain ${f3(bestG)}.`), tex: `t^* = ${cands[bestI]},\\quad \\text{Gain} = ${f4(bestG)}`, draw: { points: dots.concat(candPts), vlines: [{ x: cands[bestI], label: 'best' }] } },
          { t: L2(d === 'Temp' ? '<b>3 · Careful:</b> t = 84 puts only one day (85°) on the right. Its SplitInfo is 0.371, so its ratio (0.306) looks great. C4.5 rejects it: one side has fewer than 2 examples, and its gain is below average.' : '<b>3 · Same split as the category:</b> Humidity ≤ 82.5 gives exactly the gain of High / Normal (0.152).', d === 'Temp' ? '<b>3 · Gavanam:</b> t = 84 right-la oru day (85°) mattum podudhu. SplitInfo 0.371, so ratio (0.306) nalla maadhiri theriyum. C4.5 adha reject pannum: oru pakkam 2-ku kammi examples, gain average-ku keezha.' : '<b>3 · Category maadhiriye split:</b> Humidity ≤ 82.5, High / Normal-oda adhe gain (0.152) kudukkudhu.'), tex: d === 'Temp' ? R`\text{SplitInfo}([13,1]) = 0.371,\quad \tfrac{0.113}{0.371} = 0.306` : R`\text{Gain}(\text{Humidity} \le 82.5) = 0.1518`, draw: { points: dots.concat(candPts), vlines: [{ x: cands[bestI] }] } },
        ], { title: L2('Finding the threshold, step by step on the graph', 'Threshold kandupidikkuradhu, graph-la step by step'), onEnd: go });
      };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => setup(b.dataset.d));
      setup('Mitchell');
    } },

  { t: 'Average-gain filter (the SplitInfo ≈ 0 trap)', tag: 'C4.5 rule',
    intro: { word: 'The average-gain filter', plain: 'A split that sends almost every example one way has a split information close to 0, so its ratio can look huge even when it hardly helps. C4.5 first throws out tests with below-average gain.',
      maths: `Two branches of sizes m and 14 − m: ${T(R`\text{SplitInfo} = H(\tfrac{m}{14}, \tfrac{14-m}{14}) \to 0`)} as m → 0. Rule: ${T(R`\arg\max_{\text{Gain} \ge \overline{\text{Gain}}}\text{GainRatio}`)}.`,
      ml: 'Without the filter C4.5 would build trees full of tiny, useless splits that peel off one example at a time.',
      eg: 'Temp ≤ 84 (13 / 1): gain 0.113, ratio 0.306 > Outlook 0.156, but 0.113 < average 0.140, so it is filtered out.',
      tg: { plain: 'Kittatthatta ella examples-ayum oru pakkam anuppura split-ku split information 0 kitta, so adhu konjam dhaan help pannaalum ratio periyadha theriyum. C4.5 modhalla average-ku keezha gain irukura tests-a thookidum.',
        maths: `m, 14 − m sizes irukura rendu branches: m → 0 aana ${T(R`\text{SplitInfo} \to 0`)}. Rule: ${T(R`\arg\max_{\text{Gain} \ge \overline{\text{Gain}}}\text{GainRatio}`)}.`,
        ml: 'Filter illaama C4.5 oru oru example-aa pirikkura chinna, useless splits niraiya irukura trees kattum.',
        eg: 'Temp ≤ 84 (13 / 1): gain 0.113, ratio 0.306 > Outlook 0.156, aana 0.113 < average 0.140, so filter aagidum.' } },
    say: 'You add a new two-way test X to the four Play Tennis attributes. Set the size <b>m</b> of its small branch and its <b>gain</b>. Watch the split information (blue), the ratio (purple) against Outlook\'s ratio (dashed), and who wins with and without C4.5\'s filter.',
    say_tg: 'Naalu Play Tennis attributes-oda pudhu rendu-vazhi test X-a serkkureenga. Adhoda chinna branch size <b>m</b>, adhoda <b>gain</b>-a set pannunga. Split information (blue), ratio (purple), Outlook ratio (dashed) — filter-oda, filter illaama yaaru jeyikkiraanga nu paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('SplitInfo ≥ 0.75: ratio is fair', 'SplitInfo ≥ 0.75: ratio fair')}</span><span class="z-mid">⚠ ${L2('0.45–0.75: ratio is boosted', '0.45–0.75: ratio konjam yeriyirukku')}</span><span class="z-bad">❌ ${L2('below 0.45: ratio inflated, not safe', '0.45-ku keezha: ratio romba yeriyirukku, safe illa')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Who wins for each m (impact table, same gain)', 'Ovvoru m-kkum yaaru jeyikkiraanga (impact table, adhe gain)')}</div><div class="imp"></div>`;
      const OTH = [['Outlook', 0.2467, 1.5774], ['Humidity', 0.1518, 1], ['Wind', 0.0481, 0.9852], ['Temp', 0.0292, 1.5567]];
      const SIm = m => H([m, 14 - m]);
      const BANDS = [{ x1: 0.5, x2: 1.5, color: '#c9403a', label: '❌' }, { x1: 1.5, x2: 3.5, color: '#d97706', label: '⚠' }, { x1: 3.5, x2: 7, color: '#0f766e', label: '✅' }];
      let m = 1, g = 0.1134;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.5, 7], y: [0, 1.3], xlabel: 'm = examples in the small branch (of 14)', ylabel: 'bits / ratio', bands: BANDS, hlines: [{ y: 0.1564, color: '#d97706', label: 'Outlook ratio 0.156' }] });
      const decide = (mm, gg) => {
        const all = OTH.map(([n, a, s]) => ({ n, g: a, r: a / s, ok: true })).concat([{ n: 'X', g: gg, r: gg / SIm(mm), ok: mm >= 2 }]);
        const avg = sum(all.map(x => x.g)) / all.length;
        const byRatio = all.reduce((b, x) => x.r > b.r ? x : b).n;
        const cand = all.filter(x => x.ok && x.g >= avg - 1e-12), c45 = cand.reduce((b, x) => x.r > b.r ? x : b, cand[0]).n;
        return { avg, byRatio, c45, ratio: gg / SIm(mm) };
      };
      const go = () => {
        const si = SIm(m), d = decide(m, g);
        pl.draw({ fns: [{ f: SIm, color: '#2e44b8', width: 3.5, label: 'SplitInfo(m)' }, { f: x => Math.min(1.3, g / SIm(x)), color: '#6d4bc2', width: 2.5, label: 'ratio of X' }], points: [{ x: m, y: si, label: `SI ${f3(si)}` }, { x: m, y: Math.min(1.3, d.ratio), color: '#6d4bc2', label: `ratio ${f3(d.ratio)}` }] });
        el.querySelector('.zv').innerHTML = si < 0.45 ? `<div class="zverdict z-bad">${L2(`❌ <b>Inflated:</b> SplitInfo is only ${f3(si)}, so the ratio ${f3(d.ratio)} is ${f3(1 / si)} times the gain. Ratio alone picks <b>${d.byRatio}</b>; C4.5 picks <b>${d.c45}</b>.`, `❌ <b>Romba yeriyirukku:</b> SplitInfo ${f3(si)} dhaan, so ratio ${f3(d.ratio)} = gain-oda ${f3(1 / si)} madangu. Ratio mattum <b>${d.byRatio}</b>-a edukkum; C4.5 <b>${d.c45}</b>-a edukkum.`)}</div>`
          : si < 0.75 ? `<div class="zverdict z-mid">${L2(`⚠ <b>Boosted:</b> SplitInfo ${f3(si)} still raises the ratio. Ratio alone: <b>${d.byRatio}</b>; C4.5: <b>${d.c45}</b>.`, `⚠ <b>Konjam yeriyirukku:</b> SplitInfo ${f3(si)} innum ratio-va yethudhu. Ratio mattum: <b>${d.byRatio}</b>; C4.5: <b>${d.c45}</b>.`)}</div>`
          : `<div class="zverdict z-ok">${L2(`✅ <b>Fair:</b> SplitInfo ${f3(si)} is close to 1, the ratio is honest. Ratio alone: <b>${d.byRatio}</b>; C4.5: <b>${d.c45}</b>.`, `✅ <b>Fair:</b> SplitInfo ${f3(si)} 1 kitta, ratio honest. Ratio mattum: <b>${d.byRatio}</b>; C4.5: <b>${d.c45}</b>.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `${tex(`\\text{SplitInfo}(X) = H([${m}, ${14 - m}]) = ${f4(si)}`)}${tex(`\\text{GainRatio}(X) = \\frac{${f4(g)}}{${f4(si)}} = ${f4(d.ratio)}`)}${tex(`\\overline{\\text{Gain}} = \\tfrac{0.2467 + 0.1518 + 0.0481 + 0.0292 + ${f4(g)}}{5} = ${f4(d.avg)}`)}<p>${L2(`X's gain ${f4(g)} is ${g >= d.avg ? '<b>at least</b>' : '<b>below</b>'} the average${m < 2 ? ', and its small branch has only 1 example (minimum-cases rule fails)' : ''}.`, `X-oda gain ${f4(g)} average-ku ${g >= d.avg ? '<b>mela</b>' : '<b>keezha</b>'}${m < 2 ? ', adhoda chinna branch-la 1 example dhaan (minimum-cases rule fail)' : ''}.`)}</p><div class="mlbig">${L2('C4.5 chooses', 'C4.5 choose pannuradhu')}: ${d.c45}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>m</th><th>SplitInfo</th><th>${L2('ratio of X', 'X ratio')}</th><th>${L2('ratio alone picks', 'ratio mattum')}</th><th>${L2('C4.5 picks', 'C4.5')}</th><th>zone</th></tr>${[1, 2, 3, 4, 5, 6, 7].map(mm => { const dd = decide(mm, g), s = SIm(mm); return `<tr class="${mm === m ? 'cur' : ''}"><td>${mm}</td><td>${f4(s)}</td><td>${f4(dd.ratio)}</td><td>${dd.byRatio}</td><td>${dd.c45}</td><td>${s < 0.45 ? '❌' : s < 0.75 ? '⚠' : '✅'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'm (small branch size)', min: 1, max: 7, step: 1, value: m, fmt: v => String(v), onInput: v => { m = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'gain of X', min: 0.01, max: 0.3, step: 0.0005, value: g, fmt: v => v.toFixed(4), onInput: v => { g = v; go(); } });
      go();
    } },

  { t: 'Solve it by hand: your numbers', tag: 'Exam working',
    intro: { word: 'The 7-step exam method for the gain ratio', plain: 'Every gain-ratio question is solved the same way. Type the counts from your question and check each step.',
      maths: '(1) H(S) → (2) H of each group → (3) H(S | A) = Σ weight × H → (4) Gain → (5) shares q = size ÷ total → (6) SplitInfo = −Σ q log₂ q → (7) GainRatio = Gain ÷ SplitInfo.',
      ml: 'C4.5 does exactly this for every attribute at every node; you do it once by hand in the exam.',
      eg: 'Parent [9, 5], groups [2, 3], [4, 0], [3, 2]: gain 0.2467, SplitInfo 1.5774, ratio 0.1564.',
      tg: { plain: 'Ella gain-ratio question-um ore maadhiri solve pannanum. Unga question counts type panni ovvoru step-um check pannunga.',
        maths: '(1) H(S) → (2) ovvoru group H → (3) H(S | A) = Σ weight × H → (4) Gain → (5) pangu q = size ÷ total → (6) SplitInfo = −Σ q log₂ q → (7) GainRatio = Gain ÷ SplitInfo.',
        ml: 'C4.5 ovvoru node-layum ovvoru attribute-kkum idhe pannum; exam-la neenga oru thadava kaila pannuveenga.',
        eg: 'Parent [9, 5], groups [2, 3], [4, 0], [3, 2]: gain 0.2467, SplitInfo 1.5774, ratio 0.1564.' } },
    say: 'Type the Yes / No counts of up to 4 groups (leave a group at 0 0 if not needed). The parent is the sum of the groups. Every step of the exam working appears below.',
    say_tg: '4 groups varaikkum Yes / No counts type pannunga (venaam-na 0 0 vidunga). Parent = groups-oda sum. Exam working-oda ovvoru step-um keezha varum.',
    widget(el){
      const F = [['Group 1: Yes', 2], ['Group 1: No', 3], ['Group 2: Yes', 4], ['Group 2: No', 0], ['Group 3: Yes', 3], ['Group 3: No', 2], ['Group 4: Yes', 0], ['Group 4: No', 0]];
      el.innerHTML = `<div class="calcin">${F.map(([l, v], i) => `<label>${l}<input type="number" min="0" step="1" value="${v}" data-i="${i}"></label>`).join('')}</div><div class="mlwork"></div>`;
      const ent = c => { const t = sum(c), nz = c.filter(x => x > 0); return nz.length <= 1 ? '0\\ (\\text{pure})' : nz.map(x => f4(-x / t * Math.log2(x / t))).join(' + ') + ' = ' + f4(H(c)); };
      const go = () => {
        const v = [...el.querySelectorAll('.calcin input')].map(x => Math.max(0, Math.floor(+x.value || 0)));
        const gs = [[v[0], v[1]], [v[2], v[3]], [v[4], v[5]], [v[6], v[7]]].filter(g => sum(g) > 0), box = el.querySelector('.mlwork');
        if (!gs.length){ box.innerHTML = `<p>${L2('Enter at least one group.', 'Kurainjadhu oru group type pannunga.')}</p>`; return; }
        const par = gs.reduce((a, g) => [a[0] + g[0], a[1] + g[1]], [0, 0]), n = sum(par), sizes = gs.map(sum);
        const after = gs.reduce((s, g) => s + sum(g) / n * H(g), 0), gain = H(par) - after, si = H(sizes);
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2(`Entropy before (parent ${par[0]} Yes, ${par[1]} No):`, `Munnaadi entropy (parent ${par[0]} Yes, ${par[1]} No):`)}</div><div class="mh-sm">${tex(`H(S) = ${ent(par)}`)}</div></li>`;
        gs.forEach((g, i) => { h += `<li><div class="mh-st">${L2(`Group ${i + 1}: ${g[0]} Yes, ${g[1]} No`, `Group ${i + 1}: ${g[0]} Yes, ${g[1]} No`)}</div><div class="mh-sm">${tex(`H(S_${i + 1}) = ${ent(g)}`)}</div></li>`; });
        h += `<li><div class="mh-st">${L2('Weighted entropy after the split:', 'Split-ku appuram weighted entropy:')}</div><div class="mh-sm">${tex(`H(S\\mid A) = ${gs.map(g => `${fr(sum(g), n)}(${f4(H(g))})`).join(' + ')} = ${f4(after)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Information gain:', 'Information gain:')}</div><div class="mh-sm">${tex(`\\text{Gain} = ${f4(H(par))} - ${f4(after)} = ${f4(gain)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Shares of the groups (sizes only):', 'Groups pangu (sizes mattum):')}</div><div class="mh-sm">${tex(sizes.map(k => `${fr(k, n)} = ${f4(k / n)}`).join(',\\ '))}</div></li>`;
        h += `<li><div class="mh-st">${L2('Split information:', 'Split information:')}</div><div class="mh-sm">${tex(`\\text{SplitInfo} = ${sizes.map(k => `-${fr(k, n)}\\log_2 ${fr(k, n)}`).join(' ')} = ${si > 0 ? sizes.map(k => f4(-k / n * Math.log2(k / n))).join(' + ') + ' = ' : ''}${f4(si)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Gain ratio:', 'Gain ratio:')}</div><div class="mh-sm">${si > 0 ? tex(`\\text{GainRatio} = \\frac{${f4(gain)}}{${f4(si)}} = ${f4(gain / si)}`) : `<div class="warn">${L2('SplitInfo = 0 (only one group): the ratio is undefined. Add a second group.', 'SplitInfo = 0 (oru group mattum): ratio undefined. Innoru group serunga.')}</div>`}</div></li></ol>`;
        h += si > 0 ? `<div class="mh-ans">Gain = ${f3(gain)}, SplitInfo = ${f3(si)}, GainRatio = ${f3(gain / si)}</div>` : '';
        box.innerHTML = h;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },
 ],

 examples: [
  { t: 'Gain, split information and gain ratio of every attribute', kind: 'Data written in the code',
    say: 'The class counts of every Play Tennis attribute are <b>written into the code</b>. <code>split_info</code> is the entropy loop run on the <b>group sizes</b>; <code>gain_ratio</code> divides the gain by it (and refuses to divide by 0). The last line adds the Day column. Press <b>Trace step by step</b> to watch <code>q</code> and <code>s</code> inside <code>split_info</code>.',
    say_tg: 'Ovvoru Play Tennis attribute-oda class counts <b>code-laye ezhudhirukku</b>. <code>split_info</code> = <b>group sizes</b> mela run aagura entropy loop; <code>gain_ratio</code> gain-a adhaal divide pannum (0-aal divide panna maattengum). Kadaisi line Day column-a serkkum. <code>split_info</code>-kulla <code>q</code>, <code>s</code> maaradha paakka <b>Trace step by step</b> press pannunga.',
    code: `${ENT_PY}

${SI_PY}

play = [9, 5]
attrs = {
    "Outlook": [[2, 3], [4, 0], [3, 2]],
    "Temp": [[2, 2], [4, 2], [3, 1]],
    "Humidity": [[3, 4], [6, 1]],
    "Wind": [[6, 2], [3, 3]],
}
print("Attribute    Gain  SplitInfo   Ratio")
for name, groups in attrs.items():
    print(f"{name:9} {gain(play, groups):7.4f} {split_info(groups):10.4f} {gain_ratio(play, groups):7.4f}")

day = [[1, 0] if c == "Y" else [0, 1] for c in "NNYYYNYNYYYYYN"]
print(f"{'Day':9} {gain(play, day):7.4f} {split_info(day):10.4f} {gain_ratio(play, day):7.4f}")`,
    vars: [['play', 'class counts of all 14 days', 'written in the code: [9, 5]', '9 Yes, 5 No'], ['groups', 'class counts of each branch of one attribute', 'the dictionary attrs, one attribute per loop round', 'Outlook: [2,3], [4,0], [3,2]'], ['n', 'number of examples (inside split_info)', '<code>sum(sum(g) for g in groups)</code> = 14', '|S| = 14'], ['q', 'share of one branch', '<code>sum(g) / n</code>: 5/14, 4/14, 5/14', 'q<sub>v</sub> = |S<sub>v</sub>| / |S|'], ['s', 'split information added up so far', 'starts at 0; each branch subtracts q·log₂q', '0.5305 + 0.5164 + 0.5305 = 1.5774'], ['si', 'the split information (inside gain_ratio)', '<code>split_info(groups)</code>', 'SplitInfo(Outlook) = 1.5774'], ['day', '14 groups of one day each', 'a list comprehension over the letters N / Y', 'SplitInfo = log₂ 14']],
    vars_tg: [['ella 14 days class counts', 'code-la ezhudhirukku: [9, 5]'], ['oru attribute-oda ovvoru branch class counts', 'attrs dictionary, loop round-ku oru attribute'], ['examples ennikkai (split_info-kulla)', '<code>sum(sum(g) for g in groups)</code> = 14'], ['oru branch pangu', '<code>sum(g) / n</code>: 5/14, 4/14, 5/14'], ['ippo varaikkum add aana split information', '0-la start; ovvoru branch-um q·log₂q subtract pannum'], ['split information (gain_ratio-kulla)', '<code>split_info(groups)</code>'], ['14 groups, ovvonnulayum oru day', 'N / Y letters mela list comprehension']],
    help: { problem: 'For the Play Tennis data find the gain, split information and gain ratio of Outlook, Temp, Humidity, Wind and Day.',
      formulas: [[R`\text{SplitInfo} = -\sum_v \tfrac{|S_v|}{|S|}\log_2\tfrac{|S_v|}{|S|}`, W('entropy of the group sizes', 'group sizes-oda entropy')], [R`\text{GainRatio} = \tfrac{\text{Gain}}{\text{SplitInfo}}`, W('C4.5\'s score', 'C4.5 score')]],
      symbols: [['groups', W('class counts of each branch', 'ovvoru branch class counts'), '[[2,3],[4,0],[3,2]]'], ['q', W('branch share', 'branch pangu'), '5/14'], ['s', W('split information so far', 'ippo varaikkum split information'), '0 → 1.5774']],
      steps: [['Outlook (5, 4, 5):', R`\tfrac{0.2467}{1.5774} = 0.1564`], ['Temp (4, 6, 4):', R`\tfrac{0.0292}{1.5567} = 0.0188`], ['Humidity (7, 7):', R`\tfrac{0.1518}{1.0000} = 0.1518`], ['Wind (8, 6):', R`\tfrac{0.0481}{0.9852} = 0.0488`], ['Day (14 × 1):', R`\tfrac{0.9403}{3.8074} = 0.2470`]],
      answer: 'Ratios: Outlook 0.1564, Temp 0.0188, Humidity 0.1518, Wind 0.0488, Day 0.2470.',
      tg: { problem: 'Play Tennis data-ku Outlook, Temp, Humidity, Wind, Day — ellathukkum gain, split information, gain ratio kandupidinga.',
        steps: ['Outlook (5, 4, 5):', 'Temp (4, 6, 4):', 'Humidity (7, 7):', 'Wind (8, 6):', 'Day (14 × 1):'],
        answer: 'Ratios: Outlook 0.1564, Temp 0.0188, Humidity 0.1518, Wind 0.0488, Day 0.2470.' } } },

  { t: 'Best threshold for a number column', kind: 'Data typed by the user',
    say: 'The program <b>reads two lines</b>: the numbers and their class labels. It sorts the pairs, tries the midpoint wherever the class changes, prints the gain of each candidate and keeps the best. Try other numbers in the Input box (for example the 14 humidities of the weather data).',
    say_tg: 'Program <b>rendu lines padikkum</b>: numbers, avangaloda class labels. Pairs-a sort panni, class maarura idathula ellam midpoint try panni, ovvoru candidate gain-um print panni, best-a vechukkum. Input box-la vera numbers try pannunga (udhaaranam weather data-voda 14 humidities).',
    input: '40 48 60 72 80 90\nNo No Yes Yes Yes No',
    code: `import math

def entropy(labels):
    e = 0
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        e = e - p * math.log2(p)
    return e

values = [float(x) for x in input("Values: ").split()]
labels = input("Labels: ").split()
pairs = sorted(zip(values, labels))
n = len(pairs)
all_labels = [lab for v, lab in pairs]

best_t, best_gain = None, -1
for i in range(n - 1):
    if pairs[i][1] != pairs[i + 1][1] and pairs[i][0] != pairs[i + 1][0]:
        t = (pairs[i][0] + pairs[i + 1][0]) / 2
        left = all_labels[:i + 1]
        right = all_labels[i + 1:]
        after = len(left) / n * entropy(left) + len(right) / n * entropy(right)
        g = entropy(all_labels) - after
        print(f"t = {t:g}: left {len(left)}, right {len(right)}, gain = {g:.4f}")
        if g > best_gain:
            best_t, best_gain = t, g
print(f"Best threshold: {best_t:g}  (test: value <= {best_t:g}, gain {best_gain:.4f})")`,
    vars: [['values', 'the numbers typed on the first line', '<code>float(x)</code> for each word', '40, 48, 60, 72, 80, 90'], ['labels', 'the class of each number', 'second input line, split at spaces', 'No No Yes Yes Yes No'], ['pairs', '(value, label) pairs in increasing order', '<code>sorted(zip(values, labels))</code>', 'sorted examples'], ['i', 'position of the left neighbour', 'loop over 0 … n − 2', 'between a<sub>i</sub> and a<sub>i+1</sub>'], ['t', 'candidate threshold', 'midpoint (a<sub>i</sub> + a<sub>i+1</sub>) / 2, only where the label changes', '54, then 85'], ['left, right', 'labels on each side of the cut', 'slices before and after position i + 1', 'S<sub>≤t</sub>, S<sub>&gt;t</sub>'], ['g', 'gain of this cut', 'entropy before − weighted entropy after', '0.4591 at 54'], ['best_t', 'the threshold with the largest gain so far', 'replaced when g is bigger', '54']],
    vars_tg: [['first line-la type panna numbers', 'ovvoru word-kkum <code>float(x)</code>'], ['ovvoru number-oda class', 'rendaavadhu input line, spaces-la split'], ['(value, label) pairs, yerum order-la', '<code>sorted(zip(values, labels))</code>'], ['left neighbour position', '0 … n − 2 mela loop'], ['candidate threshold', 'label maarura idathula mattum midpoint (a<sub>i</sub> + a<sub>i+1</sub>) / 2'], ['cut-oda rendu pakkam labels', 'position i + 1-ku munnaadi, appuram slices'], ['indha cut-oda gain', 'munnaadi entropy − appuram weighted entropy'], ['ippo varaikkum periya gain threshold', 'g periyadhaa irundha maathum']],
    help: { problem: 'Temperatures 40 48 60 72 80 90 with PlayTennis No No Yes Yes Yes No. Find the candidate thresholds, their gains and the best one.',
      formulas: [[R`t = \tfrac{a_i + a_{i+1}}{2},\ c_i \ne c_{i+1}`, W('candidates', 'candidates')], [R`\text{Gain}(S, A \le t) = H(S) - \sum_{\text{side}} \tfrac{|S_{side}|}{|S|}H(S_{side})`, W('gain of a cut', 'oru cut-oda gain')]],
      symbols: [['pairs', W('sorted (value, label) pairs', 'sort panna (value, label) pairs'), '(40, No) … (90, No)'], ['t', W('candidate threshold', 'candidate threshold'), '54, 85']],
      steps: [['Class changes between 48 → 60 and 80 → 90:', R`t = 54,\ 85`], ['Before:', R`H([3,3]) = 1`], ['t = 54:', R`1 - \tfrac46(0.8113) = 0.4591`], ['t = 85:', R`1 - \tfrac56(0.9710) = 0.1909`], ['Best:', R`t^* = 54`]],
      answer: 't = 54: gain 0.4591; t = 85: gain 0.1909. Best threshold: 54.',
      tg: { problem: 'Temperatures 40 48 60 72 80 90, PlayTennis No No Yes Yes Yes No. Candidate thresholds, avangaloda gains, best threshold kandupidinga.',
        steps: ['48 → 60, 80 → 90-la class maarudhu:', 'Munnaadi:', 't = 54:', 't = 85:', 'Best:'],
        answer: 't = 54: gain 0.4591; t = 85: gain 0.1909. Best threshold: 54.' } } },

  { t: 'Missing values: three ways', kind: 'Data written in the code',
    say: 'The Humidity of D1 is <b>missing</b> (<code>None</code>). The program fills it with (1) the most common value, (2) the most common value among days of the same class, and (3) does what C4.5 does: the gain on the known days times the fraction known, with D1 sent down both branches as fractions.',
    say_tg: 'D1-oda Humidity <b>missing</b> (<code>None</code>). Program adha (1) adhigama vara value-aal, (2) same class days-la adhigama vara value-aal fill pannum, (3) C4.5 pannuradha pannum: therinja days-la gain × therinja fraction, D1 rendu branches-kkum fractions-aa pogum.',
    code: `import math

def entropy(counts):
    total = sum(counts)
    e = 0
    for c in counts:
        if c > 0:
            p = c / total
            e = e - p * math.log2(p)
    return e

hum = [None, "High", "High", "High", "Normal", "Normal", "Normal",
       "High", "Normal", "Normal", "Normal", "High", "Normal", "High"]
play = ["No", "No", "Yes", "Yes", "Yes", "No", "Yes",
        "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"]

def yes_no(labels):
    return [labels.count("Yes"), labels.count("No")]

def gain_of(hum, play):
    groups = [yes_no([p for h, p in zip(hum, play) if h == v]) for v in ["High", "Normal"]]
    n = len(play)
    return entropy(yes_no(play)) - sum(sum(g) / n * entropy(g) for g in groups)

# 1. the most common value of Humidity
known = [h for h in hum if h is not None]
common = max(["High", "Normal"], key=known.count)
fill1 = [common if h is None else h for h in hum]
print(f"1. most common value ({common}): gain = {gain_of(fill1, play):.4f}")

# 2. the most common value among days of the same class as D1
same = [h for h, p in zip(hum, play) if h is not None and p == play[0]]
common2 = max(["High", "Normal"], key=same.count)
fill2 = [common2 if h is None else h for h in hum]
print(f"2. same class ({common2}): gain = {gain_of(fill2, play):.4f}")

# 3. C4.5: gain on the known days, times the fraction known
k_hum = [h for h in hum if h is not None]
k_play = [p for h, p in zip(hum, play) if h is not None]
F = len(k_hum) / len(hum)
print(f"3. C4.5: F = {F:.4f}, gain = {F:.4f} x {gain_of(k_hum, k_play):.4f} = {F * gain_of(k_hum, k_play):.4f}")
for v in ["High", "Normal"]:
    print(f"   D1 goes to {v} with weight {k_hum.count(v) / len(k_hum):.4f}")`,
    vars: [['hum', 'Humidity of the 14 days; D1 is None (missing)', 'written in the code', 'one missing value'], ['play', 'the class of each day', 'written in the code', '9 Yes, 5 No'], ['known', 'the 13 Humidity values that are not missing', 'list comprehension with <code>is not None</code>', '6 High, 7 Normal'], ['common', 'most common known value', '<code>max([...], key=known.count)</code>', 'Normal'], ['same', 'known Humidity of the days with D1\'s class (No)', 'filter by <code>p == play[0]</code>', 'High, Normal, High, High'], ['F', 'fraction of days whose Humidity is known', '<code>len(k_hum) / len(hum)</code> = 13 / 14', 'F = 0.9286'], ['k_hum, k_play', 'the 13 known days only', 'zip and filter', '[9 Yes, 4 No]']],
    vars_tg: [['14 days Humidity; D1 None (missing)', 'code-la ezhudhirukku'], ['ovvoru day class', 'code-la ezhudhirukku'], ['missing illaadha 13 Humidity values', '<code>is not None</code>-oda list comprehension'], ['adhigama vara therinja value', '<code>max([...], key=known.count)</code>'], ['D1-oda class (No) days-oda therinja Humidity', '<code>p == play[0]</code>-aal filter'], ['Humidity therinja days fraction', '<code>len(k_hum) / len(hum)</code> = 13 / 14'], ['therinja 13 days mattum', 'zip panni filter']],
    help: { problem: 'The Humidity of D1 (a No day) is missing. Find Gain(Humidity) with three methods.',
      formulas: [[R`\text{Gain} = F\big(H(S_{\text{known}}) - H(S_{\text{known}}\mid A)\big)`, W('C4.5 with missing values', 'missing values-oda C4.5')]],
      symbols: [['F', W('fraction known', 'therinja fraction'), '13/14'], [T(R`S_{\text{known}}`), W('the 13 known days', 'therinja 13 days'), '[9, 4]']],
      steps: [['Method 1: D1 = Normal (7 > 6). Groups High [3,3], Normal [6,2]:', R`0.9403 - \left(\tfrac{6}{14}(1) + \tfrac{8}{14}(0.8113)\right) = 0.0481`], ['Method 2: known No days are 3 High, 1 Normal → D1 = High (the true table):', R`0.9403 - \left(\tfrac{7}{14}(0.9852) + \tfrac{7}{14}(0.5917)\right) = 0.1518`], ['Method 3, gain on the known days:', R`0.8905 - \left(\tfrac{6}{13}(1) + \tfrac{7}{13}(0.5917)\right) = 0.1104`], ['Times F:', R`\tfrac{13}{14} \times 0.1104 = 0.1025`], ['Weights for D1:', R`\tfrac{6}{13} = 0.4615,\quad \tfrac{7}{13} = 0.5385`]],
      answer: 'Method 1: 0.0481, method 2: 0.1518, C4.5: 0.1025 (D1 split 0.46 / 0.54).',
      tg: { problem: 'D1-oda (No day) Humidity missing. Moonu methods-la Gain(Humidity) kandupidinga.',
        steps: ['Method 1: D1 = Normal (7 > 6). Groups High [3,3], Normal [6,2]:', 'Method 2: therinja No days 3 High, 1 Normal → D1 = High (unmaiyaana table):', 'Method 3, therinja days-la gain:', 'F-aal multiply:', 'D1-ku weights:'],
        answer: 'Method 1: 0.0481, method 2: 0.1518, C4.5: 0.1025 (D1 0.46 / 0.54-aa piriyum).' } } },

  { t: 'What scikit-learn does instead', kind: 'Library: numpy, pandas and scikit-learn',
    say: 'scikit-learn\'s <code>DecisionTreeClassifier</code> with <code>criterion="entropy"</code> uses information gain, but every split is <b>binary</b>: a number becomes "x ≤ t" (it finds 54 by itself), and categories must be one-hot encoded into 0/1 columns. There is <b>no gain ratio</b> option: with two branches per split SplitInfo ≤ 1, so the many-values bias is small. The first run loads the libraries (a few seconds).',
    say_tg: 'scikit-learn <code>DecisionTreeClassifier</code>, <code>criterion="entropy"</code>-oda information gain use pannum, aana ovvoru split-um <b>binary</b>: number "x ≤ t" aagum (54-a adhuve kandupidikkum), categories-a one-hot encode panni 0/1 columns-aa maathanum. <b>Gain ratio option illa</b>: split-ku rendu branches, so SplitInfo ≤ 1, many-values bias kammi. First run-la libraries load aaga konjam seconds aagum.',
    code: `import numpy as np
import pandas as pd
from sklearn.tree import DecisionTreeClassifier, export_text

# 1. a numeric column: scikit-learn finds the threshold itself
temp = np.array([[40], [48], [60], [72], [80], [90]])
play = np.array(["No", "No", "Yes", "Yes", "Yes", "No"])
tree = DecisionTreeClassifier(criterion="entropy", random_state=0)
tree.fit(temp, play)
print(export_text(tree, feature_names=["Temp"]))
print("Root threshold:", tree.tree_.threshold[0])

# 2. categories become 0/1 columns (one-hot); every split is still binary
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
print("One-hot columns:", list(X.columns))
tree2 = DecisionTreeClassifier(criterion="entropy", max_depth=2, random_state=0)
tree2.fit(X, data["Play"])
print(export_text(tree2, feature_names=list(X.columns)))`,
    vars: [['temp', 'the 6 temperatures as a column (a 2-D array)', '<code>np.array([[40], …])</code>: one row per day', 'Mitchell\'s example'], ['tree', 'a tree that splits with information gain', '<code>criterion="entropy"</code>, then <code>fit</code>', 'root: Temp ≤ 54'], ['tree.tree_.threshold[0]', 'the threshold chosen at the root', 'read from the fitted tree', '54.0'], ['X', 'one 0/1 column per category value', '<code>pd.get_dummies(...)</code>', 'Outlook_Overcast, Outlook_Rain, …'], ['tree2', 'a tree of depth 2 on the one-hot columns', '<code>max_depth=2</code> (pre-pruning)', 'binary questions only']],
    vars_tg: [['6 temperatures oru column-aa (2-D array)', '<code>np.array([[40], …])</code>: oru day-ku oru row'], ['information gain-aal split pannura tree', '<code>criterion="entropy"</code>, appuram <code>fit</code>'], ['root-la choose aana threshold', 'fit aana tree-la irundhu padikkurom'], ['ovvoru category value-kkum oru 0/1 column', '<code>pd.get_dummies(...)</code>'], ['one-hot columns mela depth 2 tree', '<code>max_depth=2</code> (pre-pruning)']],
    help: { problem: 'Let scikit-learn find the threshold for Mitchell\'s temperatures, and see how it treats categorical attributes.',
      formulas: [[R`\text{Gain}(S, x \le t)`, W('scikit-learn maximises this over all t (binary splits)', 'scikit-learn ella t-kkum idha maximise pannum (binary splits)')], [R`\text{SplitInfo} \le \log_2 2 = 1`, W('why no gain ratio is needed', 'yen gain ratio thevai illa')]],
      symbols: [['criterion', W('"gini" (default) or "entropy" (information gain)', '"gini" (default) illa "entropy" (information gain)'), '"entropy"'], ['max_depth', W('largest depth of the tree (pre-pruning)', 'tree-oda periya depth (pre-pruning)'), '2']],
      steps: [['Best cut found by scikit-learn:', R`\text{Temp} \le 54:\ \text{gain } 0.4591`], ['The right side [3, 1] is cut again:', R`\text{Temp} \le 85`], ['One-hot: Outlook becomes three 0/1 columns.', R`\text{Outlook} \to \text{Outlook\_Overcast},\ \text{Outlook\_Rain},\ \text{Outlook\_Sunny}`], ['Every question is "column ≤ 0.5?", i.e. two branches.', R`k = 2 \Rightarrow \text{SplitInfo} \le 1`]],
      answer: 'scikit-learn picks Temp ≤ 54 then Temp ≤ 85, and asks only yes / no questions on one-hot columns. It has no gain-ratio option.',
      tg: { problem: 'Mitchell temperatures-ku scikit-learn threshold kandupidikkattum; categorical attributes-a adhu epdi handle pannudhu nu paarunga.',
        steps: ['scikit-learn kandupidicha best cut:', 'Right side [3, 1] thirumba cut aagum:', 'One-hot: Outlook moonu 0/1 columns aagum.', 'Ovvoru question-um "column ≤ 0.5?", adhaavadhu rendu branches.'],
        answer: 'scikit-learn Temp ≤ 54, appuram Temp ≤ 85 edukkum; one-hot columns mela yes / no questions mattum kekkum. Gain-ratio option illa.' } } },

  { t: 'Real world: campus placement', kind: 'Data typed by the user',
    say: 'A college placement cell has 10 students: <b>roll number</b>, <b>department</b>, <b>CGPA</b> and whether they were <b>placed</b>. The program computes gain, split information and ratio for the roll number (an ID), the department, and the best CGPA threshold, applies C4.5\'s two rules and prints the root. Change a row and run again.',
    say_tg: 'Oru college placement cell-la 10 students: <b>roll number</b>, <b>department</b>, <b>CGPA</b>, <b>placed</b> aanaangala. Program roll number (ID), department, best CGPA threshold — moonukkum gain, split information, ratio kandupidichu, C4.5-oda rendu rules-ayum apply panni root-a print pannum. Oru row maathi thirumba run pannunga.',
    table: `<table class="t"><tr><th>Roll</th><th>Dept</th><th>CGPA</th><th>Placed</th></tr>${[['R01','CSE','8.2','Yes'],['R02','ECE','6.1','No'],['R03','MECH','7.4','Yes'],['R04','CSE','5.9','No'],['R05','ECE','7.8','Yes'],['R06','MECH','6.5','No'],['R07','CSE','9.0','Yes'],['R08','ECE','7.0','No'],['R09','MECH','8.5','Yes'],['R10','CSE','6.8','Yes']].map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`,
    input: '10\nR01 CSE 8.2 Yes\nR02 ECE 6.1 No\nR03 MECH 7.4 Yes\nR04 CSE 5.9 No\nR05 ECE 7.8 Yes\nR06 MECH 6.5 No\nR07 CSE 9.0 Yes\nR08 ECE 7.0 No\nR09 MECH 8.5 Yes\nR10 CSE 6.8 Yes',
    code: `import math

def entropy(labels):
    e = 0
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        e = e - p * math.log2(p)
    return e

def split_info(sizes):
    n = sum(sizes)
    return -sum(k / n * math.log2(k / n) for k in sizes if k > 0)

def report(name, parts):
    labels = [lab for part in parts for lab in part]
    n = len(labels)
    g = entropy(labels) - sum(len(p) / n * entropy(p) for p in parts)
    sizes = [len(p) for p in parts]
    si = split_info(sizes)
    ok = sum(1 for k in sizes if k >= 2) >= 2
    print(f"{name:12} gain {g:.4f}  split {si:.4f}  ratio {g / si:.4f}  {'ok' if ok else 'rejected: branches too small'}")
    return g, g / si, ok

n = int(input("Number of students: "))
rows = [input().split() for i in range(n)]
labels = [r[3] for r in rows]

results = {}
results["Roll no"] = report("Roll no", [[r[3]] for r in rows])
depts = sorted(set(r[1] for r in rows))
results["Dept"] = report("Dept", [[r[3] for r in rows if r[1] == d] for d in depts])

pairs = sorted((float(r[2]), r[3]) for r in rows)
best = None
for i in range(n - 1):
    if pairs[i][1] != pairs[i + 1][1] and pairs[i][0] != pairs[i + 1][0]:
        t = (pairs[i][0] + pairs[i + 1][0]) / 2
        left = [lab for v, lab in pairs[:i + 1]]
        right = [lab for v, lab in pairs[i + 1:]]
        g = entropy(labels) - len(left) / n * entropy(left) - len(right) / n * entropy(right)
        if best is None or g > best[1]:
            best = (t, g, left, right)
name = f"CGPA <= {best[0]:g}"
results[name] = report(name, [best[2], best[3]])

ok = {k: v for k, v in results.items() if v[2]}
avg = sum(v[0] for v in ok.values()) / len(ok)
good = {k: v for k, v in ok.items() if v[0] >= avg}
root = max(good, key=lambda k: good[k][1])
print(f"Average gain {avg:.4f} -> C4.5 root: {root}")`,
    vars: [['rows', 'one list per student: [roll, dept, cgpa, placed]', 'n input lines, split at spaces', 'the table'], ['labels', 'placed? for every student', '<code>[r[3] for r in rows]</code>', '6 Yes, 4 No'], ['report()', 'prints gain, split info, ratio and the minimum-cases check', 'called once per test', 'one line per test'], ['pairs', '(CGPA, placed) sorted by CGPA', '<code>sorted(...)</code>', '5.9 No … 9.0 Yes'], ['best', '(threshold, gain, left, right) of the best cut', 'replaced when a cut has a bigger gain', 'CGPA ≤ 7.2, gain 0.61'], ['ok', 'tests that pass the minimum-cases rule', 'dictionary filter on v[2]', 'Dept, CGPA ≤ 7.2'], ['avg', 'average gain of those tests', 'mean of v[0]', '0.3527'], ['root', 'the test with the largest ratio among good ones', '<code>max(good, key=…)</code>', 'CGPA ≤ 7.2']],
    vars_tg: [['ovvoru student-kkum oru list: [roll, dept, cgpa, placed]', 'n input lines, spaces-la split'], ['ovvoru student-um placed-aa', '<code>[r[3] for r in rows]</code>'], ['gain, split info, ratio, minimum-cases check print pannum', 'ovvoru test-kkum oru thadava call'], ['CGPA-aal sort panna (CGPA, placed)', '<code>sorted(...)</code>'], ['best cut-oda (threshold, gain, left, right)', 'periya gain cut vandha maathum'], ['minimum-cases rule pass aana tests', 'v[2]-la dictionary filter'], ['andha tests average gain', 'v[0]-oda mean'], ['good tests-la periya ratio test', '<code>max(good, key=…)</code>']],
    help: { problem: '10 students (6 placed). Compare Roll no (ID), Dept (CSE [3,1], ECE [1,2], MECH [2,1]) and the best CGPA threshold with C4.5\'s rules.',
      formulas: [[R`\text{GainRatio} = \tfrac{\text{Gain}}{\text{SplitInfo}}`, W('score of each test', 'ovvoru test score')], [R`\text{Gain} \ge \overline{\text{Gain}}`, W('average-gain filter', 'average-gain filter')]],
      symbols: [['Roll no', W('10 branches of 1 student', '10 branches, ovvonnulayum 1 student'), 'SplitInfo = log₂ 10 = 3.32'], ['CGPA ≤ 7.2', W('the best threshold', 'best threshold'), '[1 Yes, 4 No] | [5 Yes, 0 No]']],
      steps: [['Before:', R`H([6,4]) = 0.9710`], ['Roll no: gain 0.971, SplitInfo log₂ 10, but no branch has 2 students:', R`\tfrac{0.9710}{3.3219} = 0.2923\ \text{(rejected)}`], ['Dept:', R`0.9710 - \left(\tfrac{4}{10}0.8113 + \tfrac{3}{10}0.9183 + \tfrac{3}{10}0.9183\right) = 0.0955,\ \ \tfrac{0.0955}{1.5710} = 0.0608`], ['CGPA ≤ 7.2: left [1,4], right [5,0]:', R`0.9710 - \tfrac{5}{10}(0.7219) = 0.6100,\ \ \tfrac{0.6100}{1} = 0.6100`], ['Average gain of Dept and CGPA, then the ratio:', R`\tfrac{0.0955 + 0.6100}{2} = 0.3527 \Rightarrow \text{CGPA} \le 7.2`]],
      answer: 'Root: CGPA ≤ 7.2 (gain 0.61, ratio 0.61). Roll no is rejected; Dept is below the average gain.',
      tg: { problem: '10 students (6 placed). Roll no (ID), Dept (CSE [3,1], ECE [1,2], MECH [2,1]), best CGPA threshold — C4.5 rules vechu compare pannunga.',
        steps: ['Munnaadi:', 'Roll no: gain 0.971, SplitInfo log₂ 10, aana endha branch-layum 2 students illa:', 'Dept:', 'CGPA ≤ 7.2: left [1,4], right [5,0]:', 'Dept, CGPA average gain, appuram ratio:'],
        answer: 'Root: CGPA ≤ 7.2 (gain 0.61, ratio 0.61). Roll no reject; Dept average gain-ku keezha.' } } },
 ],

 predict: [
  { lv: 'b', code: `import math
sizes = [7, 7]
n = sum(sizes)
s = -sum(k / n * math.log2(k / n) for k in sizes)
print(s)`, opts: ['1.0', '0.5', '2.0'], ans: '1.0', why: 'Two equal halves: each term is −0.5 × log₂ 0.5 = 0.5, so SplitInfo = 0.5 + 0.5 = 1.0.', why_tg: 'Rendu equal half: ovvoru term-um −0.5 × log₂ 0.5 = 0.5, so SplitInfo = 0.5 + 0.5 = 1.0.' },
  { lv: 'b', code: `import math
print(round(math.log2(14), 3))`, opts: ['3.807', '14', '0.94'], ans: '3.807', why: '14 equal groups of one day: SplitInfo(Day) = log₂ 14 = 3.807.', why_tg: '14 equal groups, ovvonnulayum oru day: SplitInfo(Day) = log₂ 14 = 3.807.' },
  { lv: 'b', code: `def ratio(gain, si):
    if si == 0:
        return 0
    return gain / si

print(ratio(0.2, 0), ratio(0.5, 2))`, opts: ['0 0.25', 'ZeroDivisionError', '0.0 0.25'], ans: '0 0.25', why: 'The first call hits the guard and returns the integer 0 (no division happens). The second is 0.5 / 2 = 0.25.', why_tg: 'First call guard-la maattikittu integer 0 return pannum (division nadakkala). Rendaavadhu 0.5 / 2 = 0.25.' },
  { lv: 'a', code: `vals = [40, 48, 60, 72, 80, 90]
labs = ["N", "N", "Y", "Y", "Y", "N"]
cuts = [(vals[i] + vals[i + 1]) / 2 for i in range(5) if labs[i] != labs[i + 1]]
print(cuts)`, opts: ['[54.0, 85.0]', '[44.0, 54.0, 66.0, 76.0, 85.0]', '[54, 85]'], ans: '[54.0, 85.0]', why: 'Only the neighbours with different labels: (48 + 60)/2 = 54.0 and (80 + 90)/2 = 85.0. The / operator always gives a float.', why_tg: 'Labels vera-aa irukura neighbours mattum: (48 + 60)/2 = 54.0, (80 + 90)/2 = 85.0. / operator eppovum float kudukkum.' },
  { lv: 'a', code: `gains = {"A": 0.30, "B": 0.06, "C": 0.24}
ratios = {"A": 0.15, "B": 0.40, "C": 0.25}
avg = sum(gains.values()) / len(gains)
ok = [a for a in gains if gains[a] >= avg]
print(max(ok, key=ratios.get))`, opts: ['C', 'B', 'A'], ans: 'C', why: 'avg = 0.60 / 3 = 0.20. B (0.06) is filtered out even though its ratio is the largest. Between A (0.15) and C (0.25), C has the larger ratio.', why_tg: 'avg = 0.60 / 3 = 0.20. B (0.06)-ku ratio periyadhu-naalum filter aagidum. A (0.15), C (0.25)-la C-ku ratio adhigam.' },
 ],

 numeric: [
  { lv: 'b', q: `Outlook splits the 14 days into groups of <b>5, 4 and 5</b>. Find ${tex(R`\text{SplitInfo}(S, \text{Outlook})`, false)}.`, ans: 1.5774, tol: 0.002, unit: 'bits', hint: 'Shares 5/14, 4/14, 5/14. Add −q log₂ q for each.',
    trap: v => Math.abs(v - 0.9403) < 0.002 ? 'That is H(S) from the class counts [9, 5]. Split information uses the group sizes 5, 4, 5.' : '',
    steps: [['Shares.', R`\tfrac{5}{14} = 0.3571,\ \tfrac{4}{14} = 0.2857,\ \tfrac{5}{14} = 0.3571`], ['Terms.', R`0.5305,\ 0.5164,\ 0.5305`], ['Add.', R`1.5774`]], answer: '1.577 bits',
    tg: { q: `Outlook 14 days-a <b>5, 4, 5</b> groups-aa pirikkudhu. ${tex(R`\text{SplitInfo}(S, \text{Outlook})`, false)} kandupidinga.`, hint: 'Pangu 5/14, 4/14, 5/14. Ovvonnukkum −q log₂ q add pannunga.', steps: ['Pangu.', 'Terms.', 'Add.'], answer: '1.577 bits', trap: 'Adhu class counts [9, 5]-oda H(S). Split information group sizes 5, 4, 5-a use pannum.' } },
  { lv: 'b', q: `Gain(Wind) = 0.0481 and Wind splits the days into <b>8 Weak</b> and <b>6 Strong</b>. Find the gain ratio of Wind.`, ans: 0.0488, tol: 0.0006, unit: '', hint: 'SplitInfo = H([8, 6]) = 0.4613 + 0.5239.',
    steps: [['Split information.', R`-\tfrac{8}{14}\log_2\tfrac{8}{14} - \tfrac{6}{14}\log_2\tfrac{6}{14} = 0.9852`], ['Ratio.', R`\tfrac{0.0481}{0.9852} = 0.0488`]], answer: '0.0488',
    tg: { q: `Gain(Wind) = 0.0481, Wind days-a <b>8 Weak</b>, <b>6 Strong</b>-aa pirikkudhu. Wind-oda gain ratio kandupidinga.`, hint: 'SplitInfo = H([8, 6]) = 0.4613 + 0.5239.', steps: ['Split information.', 'Ratio.'], answer: '0.0488' } },
  { lv: 'a', q: `Gain(Day) = 0.9403 for the 14 days (every day its own branch). Find ${tex(R`\text{GainRatio}(S, \text{Day})`, false)}.`, ans: 0.247, tol: 0.0012, unit: '', hint: '14 equal groups: SplitInfo = log₂ 14.',
    steps: [['Split information.', R`\log_2 14 = 3.8074`], ['Ratio.', R`\tfrac{0.9403}{3.8074} = 0.2470`]], answer: '0.247: still above Outlook (0.156); C4.5\'s minimum-cases rule removes Day',
    tg: { q: `14 days-ku Gain(Day) = 0.9403 (ovvoru day-um thani branch). ${tex(R`\text{GainRatio}(S, \text{Day})`, false)} kandupidinga.`, hint: '14 equal groups: SplitInfo = log₂ 14.', steps: ['Split information.', 'Ratio.'], answer: '0.247: innum Outlook-a (0.156) vida adhigam; C4.5 minimum-cases rule Day-a remove pannum' } },
  { lv: 'a', q: `Temperature 40 48 60 72 80 90, PlayTennis No No Yes Yes Yes No. Find the information gain of the test <b>Temperature ≤ 54</b>.`, ans: 0.4591, tol: 0.0012, unit: 'bits', hint: 'Left [0, 2] is pure; right [3, 1] has H = 0.8113; the parent [3, 3] has H = 1.',
    steps: [['Before.', R`H([3,3]) = 1`], ['After.', R`\tfrac{2}{6}(0) + \tfrac{4}{6}(0.8113) = 0.5409`], ['Gain.', R`1 - 0.5409 = 0.4591`]], answer: '0.459 bits',
    tg: { q: `Temperature 40 48 60 72 80 90, PlayTennis No No Yes Yes Yes No. <b>Temperature ≤ 54</b> test-oda information gain kandupidinga.`, hint: 'Left [0, 2] pure; right [3, 1] H = 0.8113; parent [3, 3] H = 1.', steps: ['Munnaadi.', 'Appuram.', 'Gain.'], answer: '0.459 bits' } },
  { lv: 'a', q: `Humidity is missing for 1 of the 14 days. On the 13 known days the gain is <b>0.1104</b>. What gain does C4.5 use?`, ans: 0.1025, tol: 0.0008, unit: 'bits', hint: 'Multiply by F = known ÷ all = 13/14.',
    trap: v => Math.abs(v - 0.1104) < 0.0008 ? 'You forgot to multiply by F = 13/14.' : '',
    steps: [['Fraction known.', R`F = \tfrac{13}{14} = 0.9286`], ['C4.5 gain.', R`0.9286 \times 0.1104 = 0.1025`]], answer: '0.1025 bits',
    tg: { q: `14 days-la 1 day-ku Humidity missing. Therinja 13 days-la gain <b>0.1104</b>. C4.5 endha gain-a use pannum?`, hint: 'F = therinjadhu ÷ mottham = 13/14-aal multiply pannunga.', steps: ['Therinja fraction.', 'C4.5 gain.'], answer: '0.1025 bits', trap: 'F = 13/14-aal multiply panna marandhuteenga.' } },
  { lv: 'a', q: `A blood test has gain <b>0.5</b> and cost <b>10</b>. Find Nunez's measure ${tex(R`\frac{2^{\text{Gain}} - 1}{(\text{Cost} + 1)^w}`, false)} with <b>w = 1</b>.`, ans: 0.0377, tol: 0.0006, unit: '', hint: '2^0.5 = 1.4142.',
    steps: [['Top.', R`2^{0.5} - 1 = 0.4142`], ['Bottom.', R`(10 + 1)^1 = 11`], ['Divide.', R`0.4142 / 11 = 0.0377`]], answer: '0.0377 (a thermometer with gain 0.2, cost 1 scores 0.0743, so it is asked first)',
    tg: { q: `Blood test-ku gain <b>0.5</b>, cost <b>10</b>. <b>w = 1</b>-oda Nunez measure ${tex(R`\frac{2^{\text{Gain}} - 1}{(\text{Cost} + 1)^w}`, false)} kandupidinga.`, hint: '2^0.5 = 1.4142.', steps: ['Mela.', 'Keezha.', 'Divide.'], answer: '0.0377 (gain 0.2, cost 1 thermometer 0.0743, so adhu modhalla kekkappadum)' } },
 ],

 fill: FILL,

 tryit: [
  { label: 'Basic', title: 'Split information in one line', task: 'Outlook splits the 14 days into groups of 5, 4 and 5. Write one line that stores the split information in <code>si</code>, so the program prints <code>SplitInfo = 1.577</code>.',
    starter: `import math
sizes = [5, 4, 5]          # Sunny, Overcast, Rain
n = sum(sizes)
# si = ...   (the entropy of the sizes)

print(f"SplitInfo = {si:.3f}")`, input: '',
    tests: [['prints SplitInfo = 1.577', /SplitInfo\s*=\s*1\.577\b/], ['the variable si is 1.5774', "isinstance(si, float) and abs(si - 1.5774) < 0.001"]],
    hint: 'si = -sum(k / n * math.log2(k / n) for k in sizes)',
    sol: `import math
sizes = [5, 4, 5]
n = sum(sizes)
si = -sum(k / n * math.log2(k / n) for k in sizes)
print(f"SplitInfo = {si:.3f}")`,
    tg: { task: 'Outlook 14 days-a 5, 4, 5 groups-aa pirikkudhu. Split information-a <code>si</code>-la store panra oru line ezhudhunga, appo program <code>SplitInfo = 1.577</code> print pannum.', plan: 'Ovvoru size-kkum q = k / n, appuram −q log₂ q, ellathaiyum add. sum(...) generator-la oru line-la mudiyum.', hint: 'si = -sum(k / n * math.log2(k / n) for k in sizes)' } },
  { label: 'Basic', title: 'A split_info function', task: 'Complete <code>split_info(sizes)</code> so it works for <b>any list of group sizes</b>. The checks call it with <code>[5, 4, 5]</code>, <code>[7, 7]</code>, <code>[14]</code> (one group → 0) and <code>[1] * 14</code> (Day).',
    starter: `import math

def split_info(sizes):
    n = sum(sizes)
    s = 0
    # add -q * log2(q) for every group, where q = size / n

    return s

print(split_info([5, 4, 5]))`, input: '',
    tests: [['split_info([5, 4, 5]) = 1.5774', 'abs(split_info([5, 4, 5]) - 1.5774) < 0.001'], ['split_info([7, 7]) = 1', 'abs(split_info([7, 7]) - 1) < 1e-9'], ['split_info([14]) = 0 and split_info([1] * 14) = 3.807', 'split_info([14]) == 0 and abs(split_info([1] * 14) - 3.8074) < 0.001']],
    hint: 'for k in sizes: → if k &gt; 0: → q = k / n → s = s - q * math.log2(q)',
    sol: `import math

def split_info(sizes):
    n = sum(sizes)
    s = 0
    for k in sizes:
        if k > 0:
            q = k / n
            s = s - q * math.log2(q)
    return s

print(split_info([5, 4, 5]))`,
    tg: { task: '<code>split_info(sizes)</code>-a <b>endha group sizes list-kkum</b> work aagura maadhiri complete pannunga. Checks <code>[5, 4, 5]</code>, <code>[7, 7]</code>, <code>[14]</code> (oru group → 0), <code>[1] * 14</code> (Day)-oda call pannum.', plan: 'Entropy function maadhiriye: ovvoru size-kkum loop → 0-a skip → q = k / n → s-la −q log₂ q add.', hint: 'for k in sizes: → if k &gt; 0: → q = k / n → s = s - q * math.log2(q)' } },
  { label: 'Basic', title: 'Gain ratio with a zero guard', task: 'Write <code>gain_ratio(gain, sizes)</code>: divide the gain by the split information, but return <b>0</b> when the split information is 0. <code>split_info</code> is given. Checks: Outlook (0.2467, [5, 4, 5]) → 0.1564, one group (0.5, [10]) → 0, Day (0.9403, [1] * 14) → 0.247.',
    starter: `import math

def split_info(sizes):
    n = sum(sizes)
    return -sum(k / n * math.log2(k / n) for k in sizes if k > 0)

def gain_ratio(gain, sizes):
    # divide by the split information, but never by 0
    return gain

print(round(gain_ratio(0.2467, [5, 4, 5]), 4))`, input: '',
    tests: [['gain_ratio(0.2467, [5, 4, 5]) = 0.1564', 'abs(gain_ratio(0.2467, [5, 4, 5]) - 0.1564) < 0.0005'], ['gain_ratio(0.5, [10]) = 0 (no ZeroDivisionError)', 'gain_ratio(0.5, [10]) == 0'], ['gain_ratio(0.9403, [1] * 14) = 0.247', 'abs(gain_ratio(0.9403, [1] * 14) - 0.247) < 0.001']],
    hint: 'si = split_info(sizes); if si == 0: return 0; return gain / si',
    sol: `import math

def split_info(sizes):
    n = sum(sizes)
    return -sum(k / n * math.log2(k / n) for k in sizes if k > 0)

def gain_ratio(gain, sizes):
    si = split_info(sizes)
    if si == 0:
        return 0
    return gain / si

print(round(gain_ratio(0.2467, [5, 4, 5]), 4))`,
    tg: { task: '<code>gain_ratio(gain, sizes)</code> ezhudhunga: gain-a split information-aal divide pannunga, aana split information 0-na <b>0</b> return pannunga. <code>split_info</code> kuduthirukku. Checks: Outlook (0.2467, [5, 4, 5]) → 0.1564, oru group (0.5, [10]) → 0, Day (0.9403, [1] * 14) → 0.247.', plan: 'Modhalla si = split_info(sizes). si 0-na 0 return. Illa-na gain / si.', hint: 'si = split_info(sizes); if si == 0: return 0; return gain / si' } },
  { label: 'Challenge', title: 'Candidate thresholds', task: 'Write <code>candidates(values, labels)</code>: sort the pairs and return the list of midpoints between neighbours whose labels differ (and whose values differ). The checks use Mitchell\'s data, the same data shuffled, and <code>[1, 2, 3, 4]</code> with labels <code>a b a b</code>.',
    starter: `def candidates(values, labels):
    # 1. sort the (value, label) pairs
    # 2. midpoint of every neighbour pair whose labels differ
    return []

print(candidates([40, 48, 60, 72, 80, 90], ["No", "No", "Yes", "Yes", "Yes", "No"]))`, input: '',
    tests: [["Mitchell: [54.0, 85.0]", "candidates([40, 48, 60, 72, 80, 90], ['No', 'No', 'Yes', 'Yes', 'Yes', 'No']) == [54.0, 85.0]"], ['works on unsorted input', "candidates([90, 40, 60, 48, 80, 72], ['No', 'No', 'Yes', 'No', 'Yes', 'Yes']) == [54.0, 85.0]"], ['a b a b → [1.5, 2.5, 3.5]', "candidates([1, 2, 3, 4], ['a', 'b', 'a', 'b']) == [1.5, 2.5, 3.5]"]],
    hint: 'pairs = sorted(zip(values, labels)); return [(pairs[i][0] + pairs[i + 1][0]) / 2 for i in range(len(pairs) - 1) if pairs[i][1] != pairs[i + 1][1] and pairs[i][0] != pairs[i + 1][0]]',
    sol: `def candidates(values, labels):
    pairs = sorted(zip(values, labels))
    out = []
    for i in range(len(pairs) - 1):
        if pairs[i][1] != pairs[i + 1][1] and pairs[i][0] != pairs[i + 1][0]:
            out.append((pairs[i][0] + pairs[i + 1][0]) / 2)
    return out

print(candidates([40, 48, 60, 72, 80, 90], ["No", "No", "Yes", "Yes", "Yes", "No"]))`,
    tg: { task: '<code>candidates(values, labels)</code> ezhudhunga: pairs-a sort panni, labels vera-aa irukura (values-um vera-aa irukura) neighbours-oda midpoints list-a return pannunga. Checks Mitchell data, adhe data shuffle panni, <code>[1, 2, 3, 4]</code> labels <code>a b a b</code>-oda.', plan: 'sorted(zip(values, labels)) → i = 0 … n − 2 loop → label maarudhaa, value maarudhaa check → (a + b) / 2 append.', hint: 'pairs = sorted(zip(values, labels)); appuram i mela loop, pairs[i][1] != pairs[i + 1][1] aana (pairs[i][0] + pairs[i + 1][0]) / 2 append.' } },
  { label: 'Challenge', title: 'The best threshold', task: 'Write <code>best_threshold(values, labels)</code> that returns <code>(t, gain)</code> for the candidate with the largest information gain. <code>entropy(labels)</code> is given. Checks: Mitchell → (54.0, 0.4591), the 14 humidities of the weather data → 82.5, and <code>[1, 2, 3, 4]</code> with <code>a a b b</code> → (2.5, 1.0).',
    starter: `import math

def entropy(labels):
    e = 0
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        e = e - p * math.log2(p)
    return e

def best_threshold(values, labels):
    # try every midpoint where the class changes; keep the largest gain
    return None, 0

hum = [85, 90, 86, 96, 80, 70, 65, 95, 70, 80, 70, 90, 75, 91]
play = ["No", "No", "Yes", "Yes", "Yes", "No", "Yes", "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"]
print(best_threshold(hum, play))`, input: '',
    tests: [['Mitchell: (54.0, 0.4591)', "(lambda r: isinstance(r, tuple) and r[0] == 54.0 and abs(r[1] - 0.4591) < 0.001)(best_threshold([40, 48, 60, 72, 80, 90], ['No', 'No', 'Yes', 'Yes', 'Yes', 'No']))"], ['Humidity of the weather data: 82.5', "best_threshold(hum, play)[0] == 82.5"], ['a a b b → (2.5, 1.0)', "(lambda r: r[0] == 2.5 and abs(r[1] - 1) < 1e-9)(best_threshold([1, 2, 3, 4], ['a', 'a', 'b', 'b']))"]],
    hint: 'pairs = sorted(zip(values, labels)); all_l = [l for v, l in pairs]; for each boundary i: left = all_l[:i + 1], right = all_l[i + 1:], g = entropy(all_l) − len(left)/n·entropy(left) − len(right)/n·entropy(right); keep the largest.',
    sol: `import math

def entropy(labels):
    e = 0
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        e = e - p * math.log2(p)
    return e

def best_threshold(values, labels):
    pairs = sorted(zip(values, labels))
    n = len(pairs)
    all_l = [lab for v, lab in pairs]
    best_t, best_g = None, 0
    for i in range(n - 1):
        if pairs[i][1] != pairs[i + 1][1] and pairs[i][0] != pairs[i + 1][0]:
            t = (pairs[i][0] + pairs[i + 1][0]) / 2
            left, right = all_l[:i + 1], all_l[i + 1:]
            g = entropy(all_l) - len(left) / n * entropy(left) - len(right) / n * entropy(right)
            if best_t is None or g > best_g:
                best_t, best_g = t, g
    return best_t, best_g

hum = [85, 90, 86, 96, 80, 70, 65, 95, 70, 80, 70, 90, 75, 91]
play = ["No", "No", "Yes", "Yes", "Yes", "No", "Yes", "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"]
print(best_threshold(hum, play))`,
    tg: { task: 'Periya information gain irukura candidate-oda <code>(t, gain)</code>-a return panra <code>best_threshold(values, labels)</code> ezhudhunga. <code>entropy(labels)</code> kuduthirukku. Checks: Mitchell → (54.0, 0.4591), weather data-voda 14 humidities → 82.5, <code>[1, 2, 3, 4]</code> <code>a a b b</code>-oda → (2.5, 1.0).', plan: 'Sort → ovvoru boundary-kkum left / right labels → gain = entropy(ellam) − weighted entropies → periya gain-a vechukko.', hint: 'pairs = sorted(zip(values, labels)); all_l = [l for v, l in pairs]; ovvoru boundary i-kkum: left = all_l[:i + 1], right = all_l[i + 1:], gain kandupidichu periyadha vechukkonga.' } },
  { label: 'Real-world', title: 'Flu or cold? (typed data)', story: 'A clinic records patients: <b>fever</b> (yes / no), <b>cough</b> (none / mild / severe) and the diagnosis (<b>flu</b> / <b>cold</b>). Which symptom should the doctor\'s decision tree ask about first, by gain ratio?',
    task: 'Read <b>n</b>, then n lines <code>fever cough result</code>. Print <code>GainRatio(Fever) = …</code> and <code>GainRatio(Cough) = …</code> with 3 decimals, then <code>Best: …</code> (the larger ratio). Given input: Fever 0.549, Cough 0.170. A second check uses other patients where Cough wins.',
    starter: `import math

def entropy(labels):
    e = 0
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        e = e - p * math.log2(p)
    return e

n = int(input())
rows = [input().split() for i in range(n)]     # e.g. ['yes', 'severe', 'flu']

# write gain_ratio(rows, col), then print both ratios and the best symptom
`, input: '8\nyes severe flu\nyes mild flu\nno none cold\nyes none flu\nno mild cold\nno severe flu\nyes mild flu\nno none cold',
    tests: [['Given input: GainRatio(Fever) = 0.549', /Fever\)?\s*=\s*0\.549\b/], ['Given input: GainRatio(Cough) = 0.170', /Cough\)?\s*=\s*0\.170\b/], ['Given input: Best: Fever', /Best[^\n]*Fever/i], ['Other patients: Best: Cough', /Best[^\n]*Cough/i, '6\nyes none cold\nno none cold\nyes severe flu\nno severe flu\nyes mild cold\nno mild flu']],
    hint: 'gain_ratio(rows, col): labels = [r[2] for r in rows]; for each value: part = labels of rows with r[col] == value; after += len(part)/n · entropy(part); sizes.append(len(part)). gain = entropy(labels) − after; si = entropy-like sum over sizes; return gain / si.',
    sol: `import math

def entropy(labels):
    e = 0
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        e = e - p * math.log2(p)
    return e

def gain_ratio(rows, col):
    labels = [r[2] for r in rows]
    n = len(rows)
    after, si = 0, 0
    for value in set(r[col] for r in rows):
        part = [r[2] for r in rows if r[col] == value]
        after = after + len(part) / n * entropy(part)
        q = len(part) / n
        si = si - q * math.log2(q)
    if si == 0:
        return 0
    return (entropy(labels) - after) / si

n = int(input())
rows = [input().split() for i in range(n)]
r_fever = gain_ratio(rows, 0)
r_cough = gain_ratio(rows, 1)
print(f"GainRatio(Fever) = {r_fever:.3f}")
print(f"GainRatio(Cough) = {r_cough:.3f}")
print("Best:", "Fever" if r_fever > r_cough else "Cough")`,
    tg: { story: 'Oru clinic patients-a record pannudhu: <b>fever</b> (yes / no), <b>cough</b> (none / mild / severe), diagnosis (<b>flu</b> / <b>cold</b>). Doctor-oda decision tree gain ratio padi modhalla endha symptom-a kekkanum?',
      task: '<b>n</b>, appuram n lines <code>fever cough result</code> padinga. <code>GainRatio(Fever) = …</code>, <code>GainRatio(Cough) = …</code> 3 decimals-la print panni, <code>Best: …</code> (periya ratio) print pannunga. Kudutha input: Fever 0.549, Cough 0.170. Rendaavadhu check Cough jeyikkura vera patients-oda.',
      plan: 'gain_ratio(rows, col) function: ovvoru value-kkum part labels → after (weighted entropy), si (−q log₂ q) rendaiyum add → (entropy − after) / si. Appuram col 0, col 1-ku call panni compare.',
      hint: 'gain_ratio(rows, col): labels = [r[2] for r in rows]; ovvoru value-kkum part = andha value rows-oda labels; after += len(part)/n · entropy(part); q = len(part)/n; si -= q·log₂ q. (entropy(labels) − after) / si return.' } },
  PROJECT,
 ],

 bridge: BRIDGE,
 alerts: ALERTS,

 exam: {
  partA: [
   { q: 'Define split information.', co: 'CO1', k: 'K1',
     a: `${T(R`\text{SplitInfo}(S,A) = -\sum_{v=1}^{k}\frac{|S_v|}{|S|}\log_2\frac{|S_v|}{|S|}`)}, where S_v is the subset of S with value v of attribute A. It is the entropy of S with respect to the values of A (the group sizes), and measures how broadly and evenly A splits the data.`,
     tg: { q: 'Split information-a define pannunga.', a: 'Formula ezhudhi, "group sizes-oda entropy; A data-va evlo wide-aa, samamaa pirikkudhu nu measure pannum" nu sollunga. Classes use aagala nu mention pannunga.' } },
   { q: 'Define gain ratio. Why does C4.5 use it?', co: 'CO1', k: 'K1',
     a: `${T(R`\text{GainRatio}(S,A) = \text{Gain}(S,A) / \text{SplitInfo}(S,A)`)}. Information gain is biased towards attributes with many values; dividing by the split information penalises such attributes, so C4.5 selects attributes more fairly.`,
     tg: { q: 'Gain ratio-va define pannunga. C4.5 yen adha use pannudhu?', a: 'Gain ÷ SplitInfo. Reason: information gain niraiya values attributes pakkam biased; SplitInfo-aal divide panna avangalukku penalty.' } },
   { q: 'What is the bias of information gain? Give an example.', co: 'CO1', k: 'K2',
     a: 'Information gain favours attributes with many distinct values, because they split the data into many small, often pure subsets. Example: Day (D1 … D14) in Play Tennis gives 14 pure groups and Gain = H(S) = 0.940, the maximum, yet it cannot classify a new day.',
     tg: { q: 'Information gain-oda bias enna? Udhaaranam kudunga.', a: 'Niraiya values irukura attribute-ku chinna pure groups varum, gain maximum. Day: 14 pure groups, gain 0.940, aana pudhu day-a predict panna mudiyaadhu.' } },
   { q: 'An attribute splits 14 examples into two groups of 7. Find its split information.', co: 'CO1', k: 'K3',
     a: `${T(R`\text{SplitInfo} = -\tfrac{7}{14}\log_2\tfrac{7}{14} - \tfrac{7}{14}\log_2\tfrac{7}{14} = 0.5 + 0.5 = 1`)} bit.`,
     tg: { q: '14 examples-a 7, 7-aa pirikkura attribute-oda split information kandupidinga.', a: 'Rendu equal half: 0.5 + 0.5 = 1 bit (= log₂ 2).' } },
   { q: 'Outlook splits the 14 Play Tennis days into 5 Sunny, 4 Overcast and 5 Rain. Compute SplitInfo(S, Outlook).', co: 'CO1', k: 'K3',
     a: `${T(R`-\tfrac{5}{14}\log_2\tfrac{5}{14} - \tfrac{4}{14}\log_2\tfrac{4}{14} - \tfrac{5}{14}\log_2\tfrac{5}{14} = 0.5305 + 0.5164 + 0.5305 = 1.5774`)} bits.`,
     tg: { q: 'Outlook 14 days-a 5 Sunny, 4 Overcast, 5 Rain-aa pirikkudhu. SplitInfo(S, Outlook) kandupidinga.', a: 'Moonu terms: 0.5305 + 0.5164 + 0.5305 = 1.5774 bits.' } },
   { q: 'Gain(S, Outlook) = 0.2467 and SplitInfo(S, Outlook) = 1.5774. Find the gain ratio.', co: 'CO1', k: 'K3',
     a: `${T(R`\text{GainRatio} = 0.2467 / 1.5774 = 0.1564`)}.`,
     tg: { q: 'Gain = 0.2467, SplitInfo = 1.5774. Gain ratio kandupidinga.', a: '0.2467 ÷ 1.5774 = 0.1564.' } },
   { q: 'Compute the gain ratio of the attribute Day for the Play Tennis data.', co: 'CO1', k: 'K3',
     a: `Every day is a pure group of one, so ${T(R`\text{Gain} = H(S) = 0.9403`)}. ${T(R`\text{SplitInfo} = \log_2 14 = 3.8074`)}. ${T(R`\text{GainRatio} = 0.9403 / 3.8074 = 0.2470`)}.`,
     tg: { q: 'Play Tennis data-ku Day attribute-oda gain ratio kandupidinga.', a: 'Gain 0.9403 (ellam pure), SplitInfo log₂ 14 = 3.8074, ratio 0.247.' } },
   { q: 'What is the maximum value of split information for an attribute with k values? When is it reached?', co: 'CO1', k: 'K2',
     a: `${T(R`\log_2 k`)} bits, reached when all k values have the same number of examples (${T(R`|S_v|/|S| = 1/k`)}). It is 0 when all examples have the same value.`,
     tg: { q: 'k values irukura attribute-ku split information maximum enna? Eppo varum?', a: 'log₂ k, ella values-kkum same number of examples irundha. Ella examples-kkum same value-na 0.' } },
   { q: 'Why can the gain ratio be misleading when the split information is close to 0? How does C4.5 handle it?', co: 'CO1', k: 'K2',
     a: 'If almost all examples take one value, SplitInfo ≈ 0 and the ratio becomes very large (or undefined) even for a small gain. C4.5 first computes the gain of every attribute and considers only those with at least the average gain; among them it chooses the largest gain ratio.',
     tg: { q: 'Split information 0 kitta irukkum bodhu gain ratio yen thappaa kaattum? C4.5 adha epdi handle pannum?', a: 'Chinna denominator → ratio romba periyadhu. C4.5: average gain-ku mela irukura attributes mattum, adhula periya ratio.' } },
   { q: 'How does C4.5 handle continuous-valued attributes?', co: 'CO1', k: 'K2',
     a: 'It sorts the examples by the attribute, considers candidate thresholds at the midpoints between adjacent values whose classes differ, computes the information gain of each binary test "A ≤ t", and uses the threshold with the best gain. The new boolean attribute then competes with the other attributes.',
     tg: { q: 'C4.5 continuous attributes-a epdi handle pannum?', a: 'Sort → class maarura idathula midpoints → ovvoru "A ≤ t"-kkum gain → best t. Adhu oru boolean attribute-aa matha attributes-oda compete pannum.' } },
   { q: 'Temperature: 40 48 60 72 80 90 with PlayTennis: No No Yes Yes Yes No. List the candidate thresholds.', co: 'CO1', k: 'K3',
     a: 'The class changes between 48 and 60, and between 80 and 90, so the candidates are (48 + 60)/2 = <b>54</b> and (80 + 90)/2 = <b>85</b>.',
     tg: { q: 'Temperature 40 48 60 72 80 90, PlayTennis No No Yes Yes Yes No. Candidate thresholds ezhudhunga.', a: '48 → 60, 80 → 90-la class maarudhu: 54, 85.' } },
   { q: 'For the data of the previous question, compute the information gain of the test Temperature ≤ 54.', co: 'CO1', k: 'K3',
     a: `Left [0+, 2−] (pure), right [3+, 1−] with H = 0.8113. ${T(R`\text{Gain} = 1 - \tfrac{4}{6}(0.8113) = 1 - 0.5409 = 0.4591`)}.`,
     tg: { q: 'Adhe data-ku Temperature ≤ 54 test-oda information gain kandupidinga.', a: 'Left pure, right H = 0.8113. Gain = 1 − (4/6)(0.8113) = 0.4591.' } },
   { q: 'Why is it enough to test thresholds only at class boundaries?', co: 'CO1', k: 'K2',
     a: 'Fayyad and Irani (1992) showed that the threshold maximising information gain always lies between two adjacent sorted examples of different classes. Moving a cut inside a run of the same class only makes one side more mixed, so non-boundary cuts can never be better (e.g. Gain(66) = 0.082 < Gain(54) = 0.459).',
     tg: { q: 'Yen class boundaries-la mattum thresholds test panna podhum?', a: 'Fayyad–Irani: best gain threshold eppovum vera class irukura rendu pakkathu examples-ku naduvula. Ore class run-kulla cut oru pakkatha innum mix aakkum.' } },
   { q: 'State three ways of handling missing attribute values in decision-tree learning.', co: 'CO1', k: 'K1',
     a: '(1) Assign the most common value of the attribute among the examples at the node. (2) Assign the most common value among examples at the node with the same class. (3) C4.5: assign a probability to each value and split the example into fractional examples that go down every branch (and multiply the gain by the fraction of known values).',
     tg: { q: 'Missing attribute values-a handle panna moonu vazhigal sollunga.', a: '(1) node-la adhigama vara value, (2) same class-la adhigama vara value, (3) C4.5 fractional examples (gain × F).' } },
   { q: 'Humidity is missing for 1 of 14 examples; the gain on the 13 known examples is 0.1104. Find the gain used by C4.5.', co: 'CO1', k: 'K3',
     a: `${T(R`F = 13/14 = 0.9286,\quad \text{Gain} = 0.9286 \times 0.1104 = 0.1025`)}.`,
     tg: { q: '14-la 1 example-ku Humidity missing; therinja 13-la gain 0.1104. C4.5 use pannura gain kandupidinga.', a: 'F = 13/14; 0.9286 × 0.1104 = 0.1025.' } },
   { q: 'Write two measures used when attributes have different costs.', co: 'CO1', k: 'K1',
     a: `Tan and Schlimmer: ${T(R`\text{Gain}^2(S,A)/\text{Cost}(A)`)}. Nunez: ${T(R`(2^{\text{Gain}(S,A)} - 1)/(\text{Cost}(A) + 1)^w`)}, where w ∈ [0, 1] sets the importance of cost.`,
     tg: { q: 'Attributes-ku vera vera cost irukkum bodhu use pannura rendu measures ezhudhunga.', a: 'Gain²/Cost (Tan & Schlimmer), (2^Gain − 1)/(Cost + 1)^w (Nunez), w cost-oda mukkiyathuvam.' } },
   { q: 'List four improvements of C4.5 over ID3.', co: 'CO1', k: 'K1',
     a: '(1) Gain ratio for attribute selection; (2) continuous attributes through thresholds; (3) missing values through fractional examples; (4) pruning (error-based / rule post-pruning) to avoid overfitting. Also: conversion of the tree to rules.',
     tg: { q: 'ID3-a vida C4.5-la irukura naalu improvements ezhudhunga.', a: 'Gain ratio, numeric thresholds, missing values, pruning (kooda rules).' } },
   { q: 'What is C5.0? Give two of its advantages over C4.5.', co: 'CO1', k: 'K1',
     a: 'C5.0 is Quinlan\'s successor to C4.5. It is much faster and uses less memory, builds smaller trees and rule sets, and adds boosting, winnowing of attributes and variable misclassification costs.',
     tg: { q: 'C5.0 enna? C4.5-a vida adhoda rendu advantages sollunga.', a: 'C4.5-oda adutha version: fast, kammi memory, chinna trees, boosting, winnowing, misclassification costs.' } },
   { q: 'Does scikit-learn\'s DecisionTreeClassifier use the gain ratio? Explain.', co: 'CO1', k: 'K2',
     a: 'No. It builds CART-style binary trees; with criterion="entropy" it maximises information gain. Since every split has only two branches, SplitInfo ≤ 1 and the bias towards many-valued attributes is small, so no gain ratio is used. Categorical attributes must be encoded (e.g. one-hot).',
     tg: { q: 'scikit-learn DecisionTreeClassifier gain ratio use pannudhaa? Explain pannunga.', a: 'Illa. Binary (CART) splits, criterion="entropy" = information gain. Rendu branches dhaan, SplitInfo ≤ 1, so bias kammi. Categories-a one-hot encode pannanum.' } },
   { q: 'Differentiate information gain and gain ratio.', co: 'CO1', k: 'K2',
     a: '<b>Information gain</b> = H(S) − H(S | A): the reduction in entropy; used by ID3; biased towards many-valued attributes. <b>Gain ratio</b> = Gain / SplitInfo: the gain normalised by the entropy of the split sizes; used by C4.5; reduces that bias, but can over-favour very uneven splits (SplitInfo ≈ 0).',
     tg: { q: 'Information gain, gain ratio vidhyaasam sollunga.', a: 'Gain = entropy kora-ndhadhu (ID3, bias irukku). Gain ratio = Gain / SplitInfo (C4.5, bias kammi, aana SplitInfo ≈ 0 problem).' } },
  ],
  partB: [
   { q: 'Explain why information gain is biased towards attributes with many values. Define split information and gain ratio. For the Play Tennis data (9 Yes, 5 No; Outlook: Sunny [2+,3−], Overcast [4+,0−], Rain [3+,2−]; Temperature: Hot [2+,2−], Mild [4+,2−], Cool [3+,1−]; Humidity: High [3+,4−], Normal [6+,1−]; Wind: Weak [6+,2−], Strong [3+,3−]) compute the gain ratio of every attribute and of Day, and state the root chosen by C4.5.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Bias</b> <span class="mk">2 marks</span> Many values → many small subsets, often pure by chance → small H(S | A) → large gain. Extreme: Day gives 14 pure subsets and Gain = H(S) = 0.940, but cannot classify a new day.</li>
       <li><b>Definitions</b> <span class="mk">2 marks</span> ${tex(R`\text{SplitInfo}(S,A) = -\sum_v \tfrac{|S_v|}{|S|}\log_2\tfrac{|S_v|}{|S|},\qquad \text{GainRatio}(S,A) = \tfrac{\text{Gain}(S,A)}{\text{SplitInfo}(S,A)}`)}</li>
       <li><b>Gains</b> (from H(S) = 0.9403) <span class="mk">2 marks</span> Outlook 0.2467, Temperature 0.0292, Humidity 0.1518, Wind 0.0481, Day 0.9403.</li>
       <li><b>Split information</b> <span class="mk">3 marks</span> ${tex(R`\text{Outlook } H([5,4,5]) = 1.5774,\ \text{Temp } H([4,6,4]) = 1.5567,\ \text{Humidity } H([7,7]) = 1,\ \text{Wind } H([8,6]) = 0.9852,\ \text{Day } \log_2 14 = 3.8074`)}</li>
       <li><b>Gain ratios</b> <span class="mk">2 marks</span> Outlook 0.1564, Temperature 0.0188, Humidity 0.1518, Wind 0.0488, Day 0.2470.</li>
       <li><b>Decision</b> <span class="mk">2 marks</span> Day's score drops from 0.940 to 0.247 but is still the highest; C4.5 rejects it because no branch has at least 2 examples (and ID columns are removed in practice). Among the real attributes Outlook (0.1564) beats Humidity (0.1518): <b>root = Outlook</b>.</li></ol>`,
     tg: { q: 'Information gain yen niraiya values pakkam biased nu explain panni, SplitInfo, GainRatio define panni, ella attribute-kkum Day-kkum gain ratio kandupidichu C4.5 root sollunga.', a: 'Plan: bias (Day example) → rendu formulas → gains (Topic 12 values) → ovvoru attribute-kkum SplitInfo (group sizes) → ratios → Day 0.247 innum periyadhu aana minimum-cases rule-aal reject → Outlook 0.1564 > Humidity 0.1518 → root Outlook.' } },
   { q: 'Prove that 0 ≤ SplitInfo(S, A) ≤ log₂ k for an attribute with k values, and state when each bound is reached. Show that for a two-class problem GainRatio ≤ 1 / log₂ k when all k groups are equal. Explain, with an example, the difficulty that arises when SplitInfo is close to 0 and how C4.5 overcomes it.', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol>
       <li><b>SplitInfo is an entropy</b> <span class="mk">2 marks</span> With ${T(R`q_v = |S_v|/|S| \ge 0`)} and ${T(R`\sum q_v = 1`)}, ${T(R`\text{SplitInfo} = -\sum q_v\log_2 q_v = H(q_1, \ldots, q_k)`)}.</li>
       <li><b>Lower bound</b> <span class="mk">2 marks</span> Each term ${T(R`-q_v\log_2 q_v \ge 0`)} because ${T(R`0 \le q_v \le 1`)}; SplitInfo = 0 only when one q_v = 1 (all examples have one value).</li>
       <li><b>Upper bound</b> <span class="mk">3 marks</span> log₂ is concave; by Jensen's inequality ${tex(R`\sum_v q_v\log_2\tfrac{1}{q_v} \le \log_2\Big(\sum_v q_v\cdot\tfrac{1}{q_v}\Big) = \log_2 k`)} with equality iff all ${T(R`q_v = 1/k`)} (equal groups).</li>
       <li><b>Ratio bound</b> <span class="mk">2 marks</span> ${T(R`\text{Gain} \le H(S) \le \log_2 2 = 1`)}, so with equal groups ${T(R`\text{GainRatio} \le 1/\log_2 k`)}; e.g. Day: ${T(R`0.940/\log_2 14 = 0.247`)}.</li>
       <li><b>SplitInfo ≈ 0</b> <span class="mk">2 marks</span> On the numeric weather data the cut Temp ≤ 84 has sizes 13 / 1: Gain = 0.1134, SplitInfo = 0.3712, ratio 0.3055, larger than Outlook's 0.1564, although it separates only one day.</li>
       <li><b>C4.5's remedy</b> <span class="mk">2 marks</span> Consider only tests with gain ≥ average gain (average of Outlook 0.2467, Humidity ≤ 82.5 0.1518, Temp ≤ 84 0.1134, Wind 0.0481 = 0.140), then choose the largest ratio: Temp ≤ 84 is filtered out and Outlook is chosen. The minimum-cases rule (≥ 2 branches with ≥ 2 examples) also blocks it.</li></ol>`,
     tg: { q: '0 ≤ SplitInfo ≤ log₂ k prove panni, eppo equality nu solli, GainRatio ≤ 1/log₂ k kaatti, SplitInfo ≈ 0 problem-um C4.5 theervum example-oda explain pannunga.', a: 'Plan: SplitInfo = H(q) → ovvoru term ≥ 0 → Jensen (log concave) → log₂ k, equal groups-la equality → Gain ≤ 1 so ratio ≤ 1/log₂ k (Day 0.247) → Temp ≤ 84 example (0.3055) → average-gain filter (0.140) → Outlook.' } },
   { q: 'Explain how C4.5 handles a continuous attribute. For Temperature 40, 48, 60, 72, 80, 90 with PlayTennis No, No, Yes, Yes, Yes, No, find the candidate thresholds, compute the gain and gain ratio of each, and choose the test. Justify why only boundary points need to be examined.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Method</b> <span class="mk">3 marks</span> Sort the examples by the attribute; at each midpoint ${T(R`t = (a_i + a_{i+1})/2`)} where the class changes form the boolean test A ≤ t; compute its gain; keep the best t; the test then competes with the other attributes. The same attribute can be cut again lower in the tree.</li>
       <li><b>Candidates</b> <span class="mk">2 marks</span> Class changes at 48 → 60 and 80 → 90: t = 54 and t = 85. H(S) = H([3,3]) = 1.</li>
       <li><b>t = 54</b> <span class="mk">3 marks</span> ${tex(R`[0,2] \mid [3,1]:\ \ \text{Gain} = 1 - \tfrac46(0.8113) = 0.4591,\ \ \text{SplitInfo} = H([2,4]) = 0.9183,\ \ \text{GR} = 0.5000`)}</li>
       <li><b>t = 85</b> <span class="mk">2 marks</span> ${tex(R`[3,2] \mid [0,1]:\ \ \text{Gain} = 1 - \tfrac56(0.9710) = 0.1909,\ \ \text{SplitInfo} = H([5,1]) = 0.6500,\ \ \text{GR} = 0.2936`)}</li>
       <li><b>Choice</b> <span class="mk">1 mark</span> Temperature ≤ 54 (larger gain and ratio).</li>
       <li><b>Why boundaries</b> <span class="mk">2 marks</span> Fayyad &amp; Irani: the gain-maximising cut lies at a class boundary. Check: non-boundary cuts 44, 66, 76 give 0.1909, 0.0817, 0 — all below 0.4591.</li></ol>`,
     tg: { q: 'C4.5 continuous attribute-a epdi handle pannum nu explain panni, Mitchell temperatures-ku candidates, gains, ratios kandupidichu test choose panni, boundaries mattum yen podhum nu justify pannunga.', a: 'Plan: sort → boundaries → midpoints 54, 85 → ovvonnukkum left/right counts, gain, SplitInfo, ratio (0.4591 / 0.5; 0.1909 / 0.294) → 54 choose → Fayyad–Irani + non-boundary gains (0.191, 0.082, 0) kaatti justify.' } },
   { q: 'Describe three methods of handling missing attribute values. In the Play Tennis data the Humidity of D1 (a "No" day) is missing; the 13 known days give High [3+, 3−] and Normal [6+, 1−]. Compute Gain(Humidity) under each method, the C4.5 split information (treating "missing" as an extra group) and the gain ratio. How is a new example with a missing value classified?', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Methods</b> <span class="mk">3 marks</span> (1) most common value at the node; (2) most common value among examples of the same class; (3) C4.5: probabilities for each value, the example is split into fractional examples, and the gain is computed on the known examples and multiplied by F, the fraction known.</li>
       <li><b>Method 1</b> <span class="mk">2 marks</span> Normal (7) &gt; High (6) → D1 = Normal: High [3,3], Normal [6,2]: ${T(R`0.9403 - (\tfrac{6}{14}\cdot 1 + \tfrac{8}{14}\cdot 0.8113) = 0.0481`)}.</li>
       <li><b>Method 2</b> <span class="mk">2 marks</span> Known No days: 3 High, 1 Normal → D1 = High: High [3,4], Normal [6,1]: ${T(R`0.9403 - (\tfrac{7}{14}0.9852 + \tfrac{7}{14}0.5917) = 0.1518`)}.</li>
       <li><b>Method 3</b> <span class="mk">3 marks</span> ${tex(R`H([9,4]) = 0.8905,\ \ H(S_k\mid A) = \tfrac{6}{13}(1) + \tfrac{7}{13}(0.5917) = 0.7801,\ \ \text{Gain} = \tfrac{13}{14}(0.1104) = 0.1025`)}</li>
       <li><b>Split information and ratio</b> <span class="mk">2 marks</span> ${T(R`\text{SplitInfo} = H([6, 7, 1]) = 1.2958`)}, ${T(R`\text{GainRatio} = 0.1025/1.2958 = 0.0791`)}.</li>
       <li><b>Classification</b> <span class="mk">1 mark</span> The new example is sent down every branch with weights 6/13 = 0.46 (High) and 7/13 = 0.54 (Normal); the class distributions reached are combined with these weights and the most probable class is predicted.</li></ol>`,
     tg: { q: 'Missing values handle panna moonu methods solli, D1 Humidity missing example-ku ovvoru method-layum gain, C4.5 SplitInfo, ratio kandupidichu, pudhu example epdi classify aagum nu sollunga.', a: 'Plan: moonu methods → M1: Normal fill → 0.0481 → M2: High fill → 0.1518 → M3: known gain 0.1104 × 13/14 = 0.1025 → SplitInfo H([6,7,1]) = 1.2958 → ratio 0.0791 → classification: weights 0.46 / 0.54-oda ella branch-kkum.' } },
   { q: 'For the numeric weather data (14 days, 9 Yes, 5 No) the candidate tests at the root are: Outlook (Sunny [2+,3−], Overcast [4+,0−], Rain [3+,2−]), Wind (Weak [6+,2−], Strong [3+,3−]), Humidity ≤ 82.5 ([6+,1−] | [3+,4−]) and Temp ≤ 84 ([9+,4−] | [0+,1−]). Compute gain, split information and gain ratio of each test, and determine the test chosen (a) by the gain ratio alone and (b) by C4.5.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>H(S)</b> <span class="mk">1 mark</span> 0.9403.</li>
       <li><b>Outlook</b> <span class="mk">2 marks</span> Gain 0.2467, SplitInfo H([5,4,5]) = 1.5774, ratio 0.1564.</li>
       <li><b>Wind</b> <span class="mk">2 marks</span> Gain 0.0481, SplitInfo H([8,6]) = 0.9852, ratio 0.0488.</li>
       <li><b>Humidity ≤ 82.5</b> <span class="mk">2 marks</span> ${T(R`0.9403 - (\tfrac{7}{14}0.5917 + \tfrac{7}{14}0.9852) = 0.1518`)}, SplitInfo 1, ratio 0.1518.</li>
       <li><b>Temp ≤ 84</b> <span class="mk">2 marks</span> ${T(R`0.9403 - \tfrac{13}{14}(0.8905) = 0.1134`)}, SplitInfo H([13,1]) = 0.3712, ratio 0.3055.</li>
       <li><b>(a) Ratio alone</b> <span class="mk">1 mark</span> Temp ≤ 84 (0.3055): a split that isolates a single day.</li>
       <li><b>(b) C4.5</b> <span class="mk">3 marks</span> Average gain = (0.2467 + 0.0481 + 0.1518 + 0.1134)/4 = 0.1400. Passing: Outlook, Humidity ≤ 82.5. Ratios 0.1564 vs 0.1518 → <b>Outlook</b>. (Temp ≤ 84 also fails the minimum of 2 examples per side.)</li></ol>`,
     tg: { q: 'Numeric weather data-la naalu root tests-kkum gain, SplitInfo, ratio kandupidichu, (a) ratio mattum, (b) C4.5 — endha test choose aagum nu sollunga.', a: 'Plan: H(S) → naalu tests gain / SplitInfo / ratio → ratio mattum: Temp ≤ 84 (0.3055) → average gain 0.140 → Outlook, Humidity mattum pass → Outlook 0.1564 > 0.1518 → C4.5: Outlook.' } },
   { q: 'Compare ID3, C4.5 and CART (scikit-learn) decision-tree algorithms under the headings: splitting criterion, type of splits, numeric attributes, missing values, pruning and output. Briefly describe C5.0.', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol>
       <li><b>Splitting criterion</b> <span class="mk">2 marks</span> ID3: information gain. C4.5: gain ratio among tests with ≥ average gain. CART: Gini index (or entropy in scikit-learn).</li>
       <li><b>Type of splits</b> <span class="mk">2 marks</span> ID3, C4.5: one branch per value (multi-way) for categorical attributes. CART: always binary.</li>
       <li><b>Numeric attributes</b> <span class="mk">2 marks</span> ID3: no (must be discretised). C4.5 and CART: thresholds A ≤ t chosen by the criterion.</li>
       <li><b>Missing values</b> <span class="mk">2 marks</span> ID3: no. C4.5: fractional examples, gain × F. CART: surrogate splits (scikit-learn: recent versions send missing values to the better side).</li>
       <li><b>Pruning</b> <span class="mk">2 marks</span> ID3: none (grows until pure). C4.5: error-based pruning / rule post-pruning. CART: cost-complexity pruning (ccp_alpha) and limits such as max_depth.</li>
       <li><b>Output</b> <span class="mk">1 mark</span> ID3, CART: a tree. C4.5: a tree or a set of if-then rules.</li>
       <li><b>C5.0</b> <span class="mk">2 marks</span> Successor of C4.5: faster, less memory, smaller trees and rule sets, boosting, winnowing of attributes, misclassification costs.</li></ol>`,
     tg: { q: 'ID3, C4.5, CART-a criterion, splits, numeric, missing, pruning, output headings-la compare panni, C5.0 pathi sollunga.', a: 'Plan: table maadhiri ovvoru heading-kkum moonu algorithms → ID3 gain / multi-way / numbers illa / missing illa / pruning illa → C4.5 gain ratio / thresholds / fractional / pruning / rules → CART Gini / binary / ccp_alpha → C5.0 features.' } },
   { q: 'Explain how attribute costs can be included in attribute selection. A doctor can measure Temperature (gain 0.20, cost 1), an X-ray (gain 0.35, cost 5) or a blood test (gain 0.50, cost 10). Rank the three tests using (i) information gain, (ii) Gain²/Cost and (iii) (2^Gain − 1)/(Cost + 1)^w for w = 1 and w = 0.5. Comment on the effect of w.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Idea</b> <span class="mk">2 marks</span> When measuring attributes has a cost (money, time, risk), replace the gain by a measure that grows with the gain and falls with the cost, so cheap informative tests are asked first. The tree-building algorithm is otherwise unchanged.</li>
       <li><b>(i) Gain</b> <span class="mk">1 mark</span> Blood test 0.50 &gt; X-ray 0.35 &gt; Temperature 0.20.</li>
       <li><b>(ii) Gain²/Cost</b> <span class="mk">3 marks</span> ${tex(R`\tfrac{0.04}{1} = 0.0400,\quad \tfrac{0.1225}{5} = 0.0245,\quad \tfrac{0.25}{10} = 0.0250`)} Temperature &gt; blood test &gt; X-ray.</li>
       <li><b>(iii) w = 1</b> <span class="mk">3 marks</span> ${tex(R`\tfrac{2^{0.2}-1}{2} = 0.0743,\quad \tfrac{2^{0.35}-1}{6} = 0.0458,\quad \tfrac{2^{0.5}-1}{11} = 0.0377`)} Temperature &gt; X-ray &gt; blood test.</li>
       <li><b>w = 0.5</b> <span class="mk">2 marks</span> ${tex(R`\tfrac{0.1487}{\sqrt2} = 0.1051,\quad \tfrac{0.2746}{\sqrt6} = 0.1121,\quad \tfrac{0.4142}{\sqrt{11}} = 0.1249`)} Blood test &gt; X-ray &gt; Temperature.</li>
       <li><b>Effect of w</b> <span class="mk">2 marks</span> w = 0 ignores cost (ranking by gain); w = 1 weighs cost fully (cheap tests first). The designer chooses w to balance accuracy against cost.</li></ol>`,
     tg: { q: 'Attribute costs-a attribute selection-la epdi serkkalaam nu solli, moonu medical tests-a gain, Gain²/Cost, Nunez (w = 1, 0.5) vechu rank panni, w-oda effect sollunga.', a: 'Plan: idea → gain ranking → Gain²/Cost (0.04, 0.0245, 0.025) → Nunez w=1 (0.0743, 0.0458, 0.0377) → w=0.5 (0.1051, 0.1121, 0.1249) → w 0 = cost kandukkala, 1 = full cost.' } },
   { q: 'Write a Python program with functions split_info and gain_ratio (using an entropy/gain function). Explain each step and trace it for Wind of the Play Tennis data (Weak [6+, 2−], Strong [3+, 3−]).', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Program</b> <span class="mk">5 marks</span><pre class="cb">import math

def entropy(counts):
    total = sum(counts)
    e = 0
    for c in counts:
        if c > 0:
            p = c / total
            e = e - p * math.log2(p)
    return e

def gain(parent, groups):
    n = sum(parent)
    return entropy(parent) - sum(sum(g) / n * entropy(g) for g in groups)

def split_info(groups):
    return entropy([sum(g) for g in groups])    # entropy of the sizes

def gain_ratio(parent, groups):
    si = split_info(groups)
    if si == 0:
        return 0
    return gain(parent, groups) / si

print(gain_ratio([9, 5], [[6, 2], [3, 3]]))</pre></li>
       <li><b>Explanation</b> <span class="mk">3 marks</span> split_info passes the group sizes to entropy (the same formula on different input). gain_ratio guards against SplitInfo = 0 (one value) and divides.</li>
       <li><b>Trace: gain</b> <span class="mk">2 marks</span> H([9,5]) = 0.9403; H([6,2]) = 0.8113, H([3,3]) = 1; after = 8/14 × 0.8113 + 6/14 × 1 = 0.8922; gain = 0.0481.</li>
       <li><b>Trace: split_info</b> <span class="mk">2 marks</span> sizes [8, 6]: ${T(R`-\tfrac{8}{14}\log_2\tfrac{8}{14} - \tfrac{6}{14}\log_2\tfrac{6}{14} = 0.4613 + 0.5239 = 0.9852`)}.</li>
       <li><b>Output</b> <span class="mk">1 mark</span> 0.0481 / 0.9852 = 0.0488.</li></ol>`,
     tg: { q: 'split_info, gain_ratio functions-oda Python program ezhudhi, ovvoru step-um explain panni Wind-ku trace pannunga.', a: 'Plan: entropy, gain code → split_info = entropy(sizes) → gain_ratio with 0 guard → Wind trace: gain 0.0481, sizes [8,6] → SplitInfo 0.9852 → ratio 0.0488.' } },
   { q: 'A placement cell has 10 students (6 placed, 4 not). Attributes: Roll number (all different), Department (CSE [3 placed, 1 not], ECE [1, 2], MECH [2, 1]) and CGPA (5.9 N, 6.1 N, 6.5 N, 6.8 Y, 7.0 N, 7.4 Y, 7.8 Y, 8.2 Y, 8.5 Y, 9.0 Y). Using C4.5, find the best CGPA threshold and the root of the tree. Show gain, split information and gain ratio for each test.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>H(S)</b> <span class="mk">1 mark</span> H([6,4]) = 0.9710.</li>
       <li><b>Roll number</b> <span class="mk">2 marks</span> Gain = 0.9710 (10 pure groups), SplitInfo = log₂ 10 = 3.3219, ratio 0.2923; rejected — no branch has ≥ 2 examples.</li>
       <li><b>Department</b> <span class="mk">3 marks</span> ${tex(R`0.9710 - \left(\tfrac{4}{10}0.8113 + \tfrac{3}{10}0.9183 + \tfrac{3}{10}0.9183\right) = 0.0955,\ \ \text{SplitInfo} = H([4,3,3]) = 1.5710,\ \ \text{GR} = 0.0608`)}</li>
       <li><b>CGPA candidates</b> <span class="mk">3 marks</span> Boundaries at 6.65, 6.9, 7.2. Gains: 6.65 → 0.5568, 6.9 → 0.2564, 7.2 → 0.6100. Best: <b>CGPA ≤ 7.2</b> ([1 Y, 4 N] | [5 Y, 0 N]).</li>
       <li><b>CGPA ≤ 7.2</b> <span class="mk">2 marks</span> ${T(R`\text{Gain} = 0.9710 - \tfrac{5}{10}(0.7219) = 0.6100`)}, SplitInfo H([5,5]) = 1, ratio 0.6100.</li>
       <li><b>Root</b> <span class="mk">2 marks</span> Average gain of the valid tests (Dept, CGPA) = 0.3527; only CGPA ≤ 7.2 passes → <b>root: CGPA ≤ 7.2</b>; the right branch is pure (Placed).</li></ol>`,
     tg: { q: 'Placement data-la Roll number, Department, CGPA — C4.5 vechu best CGPA threshold, root kandupidinga; ovvoru test-kkum gain, SplitInfo, ratio kaattunga.', a: 'Plan: H = 0.971 → Roll no (ratio 0.292, min-cases reject) → Dept (0.0955 / 1.571 = 0.061) → CGPA boundaries 6.65, 6.9, 7.2 → best 7.2 (0.61) → average gain 0.353 → root CGPA ≤ 7.2.' } },
   { q: 'Using C4.5 (gain ratio with the average-gain rule), build the decision tree for the Play Tennis data up to the second level. In the Sunny branch: Humidity High [0+,3−], Normal [2+,0−]; Temperature Hot [0+,2−], Mild [1+,1−], Cool [1+,0−]; Wind Weak [1+,2−], Strong [1+,1−]. In the Rain branch: Wind Weak [3+,0−], Strong [0+,2−]; Humidity High [1+,1−], Normal [2+,1−]; Temperature Mild [2+,1−], Cool [1+,1−].', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Root</b> <span class="mk">3 marks</span> Gain ratios: Outlook 0.1564, Humidity 0.1518, Wind 0.0488, Temperature 0.0188; average gain 0.119 → Outlook and Humidity pass → <b>Outlook</b>. Overcast [4+,0−] → leaf Yes.</li>
       <li><b>Sunny [2+,3−], H = 0.971</b> <span class="mk">4 marks</span> Humidity: gain 0.971, SplitInfo H([3,2]) = 0.971, ratio 1.000. Temperature: gain 0.571, SplitInfo H([2,2,1]) = 1.522, ratio 0.375. Wind: gain 0.020, SplitInfo 0.971, ratio 0.021. Average gain 0.521 → Humidity, Temperature pass → <b>Humidity</b> (High → No, Normal → Yes).</li>
       <li><b>Rain [3+,2−], H = 0.971</b> <span class="mk">4 marks</span> Wind: gain 0.971, SplitInfo 0.971, ratio 1.000. Humidity: gain 0.020, ratio 0.021. Temperature: gain 0.020, ratio 0.021. Average 0.337 → only Wind passes → <b>Wind</b> (Weak → Yes, Strong → No).</li>
       <li><b>Tree</b> <span class="mk">2 marks</span> Outlook? Sunny → Humidity? (High → No, Normal → Yes); Overcast → Yes; Rain → Wind? (Weak → Yes, Strong → No). Same tree as ID3 here, because the winners are clear.</li></ol>`,
     tg: { q: 'C4.5 (gain ratio + average-gain rule) vechu Play Tennis tree-a second level varaikkum kattunga.', a: 'Plan: root ratios → Outlook → Overcast leaf → Sunny: Humidity 1.0, Temp 0.375, Wind 0.021, average 0.521 → Humidity → Rain: Wind 1.0, matha rendum 0.021, average 0.337 → Wind → tree varaiyunga (ID3 tree maadhiriye).' } },
  ],
 },

 anims: {
  /* NEW WORD: split information. Bars = group shares; more and more even bars → bigger SplitInfo; mini graph of log2 k */
  splitinfo(el){
    const CASES = [
      ['Humidity', [7, 7], ['High', 'Normal']], ['Wind', [8, 6], ['Weak', 'Strong']], ['Outlook', [5, 4, 5], ['Sunny', 'Overcast', 'Rain']],
      ['Day', Array(14).fill(1), Array.from({ length: 14 }, (_, i) => 'D' + (i + 1))], ['Temp ≤ 84', [13, 1], ['≤ 84', '> 84']]];
    const lines = ['<b>Split information</b> = entropy of the group sizes', T(R`q_v = \frac{|S_v|}{|S|},\qquad \text{SplitInfo} = -\sum_v q_v\log_2 q_v`)]
      .concat(CASES.map(([n, s]) => T(`${n === 'Temp ≤ 84' ? '\\text{Temp} \\le 84' : '\\text{' + n + '}'}\\ (${s.length > 6 ? '14 \\times 1' : s.join(', ')}):\\ ${s.length > 6 ? '\\log_2 14' : siNum(s)} = ${f4(H(s))}`)), ['<b>More groups, more even → larger</b>']);
    const bars = (s, names, col) => `<div class="chart" style="height:190px;max-width:520px">${s.map(k => `<div class="bar"><span>${s.length > 6 ? '' : f3(k / 14)}</span><div style="height:${k / 14 * 170}px;background:${col}"></div></div>`).join('')}</div><div class="chartx" style="max-width:520px">${names.map(x => `<span>${s.length > 6 ? x.replace('D', '') : x}</span>`).join('')}</div>`;
    const meter = v => `<div class="smeter" style="max-width:300px"><div class="lhead">${L2('Split information', 'Split information')}</div><div class="smv">${v === null ? '? bits' : f3(v) + ' bits'}</div><div class="smbar"><div class="smfill" style="width:${v === null ? 0 : Math.min(1, v / 4) * 100}%"></div></div><div class="smlab"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span></div></div>`;
    const row = (s, names, col, v) => `<div class="pickrow"><div style="flex:1;min-width:260px">${bars(s, names, col)}</div>${meter(v)}<div class="miniplot"><div class="lhead">${L2('Compared with log₂ k', 'log₂ k-oda compare')}</div><div class="mp"></div></div></div>`;
    const mini = pts => host => MK.plot(host.querySelector('.mp'), { x: [1, 15], y: [0, 4.2], w: 320, h: 200, xlabel: 'k = number of groups', ylabel: 'bits', fns: [{ f: k => Math.log2(k), color: '#2e44b8', width: 3 }], points: pts });
    const done = [];
    const frames = [{ pic: row([14], ['all 14 days'], '#98a2b3', 0), after: mini([{ x: 1, y: 0, label: 'one group: 0' }]), upto: 2, on: [0, 1], vars: [lv('|S|', L2('number of days', 'days ennikkai'), '14', L2('rows of the table', 'table rows')), lv('SplitInfo', L2('one group only', 'oru group mattum'), '0', '−1 · log₂ 1', true)],
      cap: ['Split information looks only at <b>how many examples go to each branch</b>. If all 14 days stay in one group, nothing is split: SplitInfo = 0.', 'Split information <b>ovvoru branch-kkum evlo examples pogudhu</b> nu mattum paakkum. 14 days-um oru group-laye irundha, edhuvum split aagala: SplitInfo = 0.'] }];
    CASES.forEach(([n, s, names], i) => {
      const v = H(s), k = s.length, col = n === 'Day' ? '#c9403a' : n.startsWith('Temp') ? '#d97706' : '#2e44b8';
      done.push({ x: k, y: v, label: `${n} ${f3(v)}`, color: col, left: k > 12 });
      const pts = done.slice();
      const capE = { Humidity: 'Two equal halves (7 and 7): each share is 0.5, each term 0.5, so SplitInfo = <b>1 bit</b>, exactly log₂ 2.', Wind: 'Two halves that are not equal (8 and 6): <b>0.985</b>, a little less than 1. Unequal groups give less than log₂ k.', Outlook: 'Three groups (5, 4, 5), almost equal: <b>1.577</b>, just under log₂ 3 = 1.585.', Day: 'Fourteen groups of one day: the largest possible for 14 examples, <b>log₂ 14 = 3.807</b>. This is the number that will divide Day\'s gain.', 'Temp ≤ 84': 'Two groups, very uneven (13 and 1): only <b>0.371</b>. A small SplitInfo will make a ratio look big — remember this for later.' }[n];
      const capT = { Humidity: 'Rendu equal half (7, 7): ovvoru pangu 0.5, ovvoru term 0.5, so SplitInfo = <b>1 bit</b>, sariyaa log₂ 2.', Wind: 'Equal illaadha rendu half (8, 6): <b>0.985</b>, 1-ku konjam kammi. Unequal groups → log₂ k-ku keezha.', Outlook: 'Moonu groups (5, 4, 5), kittatthatta equal: <b>1.577</b>, log₂ 3 = 1.585-ku konjam keezha.', Day: '14 groups, ovvonnulayum oru day: 14 examples-ku mudinja maximum, <b>log₂ 14 = 3.807</b>. Day-oda gain-a divide panna poradhu indha number dhaan.', 'Temp ≤ 84': 'Rendu groups, romba unequal (13, 1): <b>0.371</b> dhaan. Chinna SplitInfo ratio-va periyadha kaattum — idha nyaabagam vechukkonga.' }[n];
      frames.push({ pic: row(s, names, col, v), after: mini(pts), upto: 3 + i, on: 2 + i,
        vars: [lv('sizes', L2(`group sizes of ${n}`, `${n}-oda group sizes`), k > 6 ? '1 × 14' : s.join(', '), L2('count the days in each group', 'ovvoru group-layum days-a ennunga')), lv('q', L2('share of each group', 'ovvoru group pangu'), k > 6 ? '1/14 = 0.0714' : s.map(x => f3(x / 14)).join(', '), 'size ÷ 14'), lv('SplitInfo', L2('entropy of the sizes', 'sizes-oda entropy'), f4(v), k > 6 ? '14 × 0.2720' : siNum(s), true), lv('log₂ k', L2('largest possible for k groups', 'k groups-ku maximum'), f4(Math.log2(k)), `k = ${k}`)],
        cap: [capE, capT] });
    });
    frames.push({ pic: `<table class="t mini"><tr><th>Split</th><th>sizes</th><th>SplitInfo</th></tr>${CASES.map(([n, s]) => `<tr><td>${n}</td><td>${s.length > 6 ? '14 × 1' : s.join(', ')}</td><td>${f4(H(s))}</td></tr>`).join('')}</table>`, upto: lines.length, on: lines.length - 1, vars: [],
      cap: ['<b>More groups and more even groups → bigger split information.</b> C4.5 divides the gain by it, so an attribute that scatters the data (like Day) loses most of its score.', '<b>Groups adhigam, samamaana groups → split information adhigam.</b> C4.5 gain-a idhaal divide pannum, so data-va sidharura attribute (Day maadhiri) score-la perumbaalum izhakkum.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The working', 'Working'), speed: 3600 });
  },

  /* NEW WORD: gain ratio. Bars: gain, split information, ratio for each attribute; ratios collected on the right */
  ratio(el){
    const NAMES = ['Outlook', 'Humidity', 'Wind', 'Temp', 'Day'];
    const S = Object.fromEntries(NAMES.map(a => [a, attrStats(a)]));
    const lines = ['<b>Gain ratio</b> = gain ÷ split information', T(R`\text{GainRatio}(S,A) = \frac{\text{Gain}(S,A)}{\text{SplitInfo}(S,A)}`)]
      .concat(NAMES.map(a => T(`\\text{${a}}:\\ \\frac{${f4(S[a].gain)}}{${f4(S[a].si)}} = ${f4(S[a].ratio)}`)), ['<b>Winner among real attributes: Outlook</b> (Day is rejected: branches of 1)']);
    const three = a => { const s = S[a], b = (v, c) => `<div class="bar"><span>${f3(v)}</span><div style="height:${Math.min(1, v / 4) * 150}px;background:${c}"></div></div>`; return `<div class="lhead">${a}</div><div class="chart" style="height:180px;max-width:300px">${b(s.gain, '#0f766e')}${b(s.si, '#2e44b8')}${b(s.ratio, '#d97706')}</div><div class="chartx" style="max-width:300px"><span>Gain</span><span>SplitInfo</span><span>Ratio</span></div>`; };
    const ratios = upto => `<div class="lhead">${L2('Gain ratios so far', 'Ippo varaikkum gain ratios')}</div><div class="chart" style="height:180px;max-width:320px">${NAMES.slice(0, upto).map(a => `<div class="bar"><span>${f3(S[a].ratio)}</span><div style="height:${S[a].ratio / 0.25 * 140}px;background:${a === 'Day' ? '#c9403a' : a === 'Outlook' ? '#d97706' : '#2e44b8'}"></div></div>`).join('')}</div><div class="chartx" style="max-width:320px">${NAMES.slice(0, upto).map(a => `<span>${a}</span>`).join('')}</div>`;
    const pic = (a, upto) => `<div class="pickrow"><div>${three(a)}</div><div>${ratios(upto)}</div></div>`;
    const CAP = {
      Outlook: ['<b>Outlook:</b> gain 0.247, but it splits three ways (SplitInfo 1.577). Ratio = 0.247 ÷ 1.577 = <b>0.156</b>.', '<b>Outlook:</b> gain 0.247, aana moonu vazhi split (SplitInfo 1.577). Ratio = 0.247 ÷ 1.577 = <b>0.156</b>.'],
      Humidity: ['<b>Humidity:</b> two equal halves, SplitInfo = 1, so the ratio equals the gain: <b>0.152</b>. Very close to Outlook now.', '<b>Humidity:</b> rendu equal half, SplitInfo = 1, so ratio = gain: <b>0.152</b>. Ippo Outlook-ku romba kitta.'],
      Wind: ['<b>Wind:</b> small gain (0.048), SplitInfo 0.985: ratio <b>0.049</b>.', '<b>Wind:</b> chinna gain (0.048), SplitInfo 0.985: ratio <b>0.049</b>.'],
      Temp: ['<b>Temp:</b> tiny gain (0.029) and a three-way split: ratio only <b>0.019</b>.', '<b>Temp:</b> romba chinna gain (0.029), moonu vazhi split: ratio <b>0.019</b> dhaan.'],
      Day: ['<b>Day:</b> the biggest gain (0.940) but also the biggest split (3.807). The ratio falls to <b>0.247</b>: a quarter of its gain. Still the tallest ratio, so C4.5 also needs its minimum-cases rule (every Day branch has 1 example → rejected).', '<b>Day:</b> periya gain (0.940), aana periya split-um (3.807). Ratio <b>0.247</b>-ku vizhudhu: gain-oda naalula oru pangu. Innum uyaramaana ratio, so C4.5-ku minimum-cases rule-um venum (ovvoru Day branch-layum 1 example → reject).'],
    };
    const frames = NAMES.map((a, i) => ({ pic: pic(a, i + 1), upto: 3 + i, on: [1, 2 + i],
      vars: [lv('Gain', L2('drop in entropy (Topic 12)', 'entropy kora-ndhadhu (Topic 12)'), f4(S[a].gain), a === 'Day' ? '0.9403 − 0' : L2('before − after', 'munnaadi − appuram')), lv('SplitInfo', L2('entropy of the group sizes', 'group sizes-oda entropy'), f4(S[a].si), S[a].sizes.length > 6 ? 'log₂ 14' : `H([${S[a].sizes}])`), lv('GainRatio', L2('gain per bit of splitting', 'split bit-ku gain'), f4(S[a].ratio), `${f4(S[a].gain)} ÷ ${f4(S[a].si)}`, true)],
      cap: CAP[a] }));
    frames.push({ pic: `<div class="pickrow"><div>${ratios(5)}</div><div class="tree"><div class="tnode">Outlook?</div><div class="tkids">${['Sunny', 'Overcast', 'Rain'].map(v => `<div class="tbranch"><span class="elab">${v}</span>${v === 'Overcast' ? '<div class="tnode leaf yes">Yes</div>' : '<div class="tnode leaf" style="border-style:dashed">?</div>'}</div>`).join('')}</div></div></div>`, upto: lines.length, on: lines.length - 1,
      vars: NAMES.map(a => lv(a, a === 'Day' ? L2('rejected: branches of 1', 'reject: 1 example branches') : L2('gain ratio', 'gain ratio'), f4(S[a].ratio), '', a === 'Outlook')),
      cap: ['Day is rejected (no branch with 2 examples). Of the real attributes, <b>Outlook</b> has the largest ratio (0.156 &gt; 0.152), so C4.5 puts it at the root, the same root as ID3.', 'Day reject (2 examples irukura branch illa). Real attributes-la <b>Outlook</b>-ku periya ratio (0.156 &gt; 0.152), so C4.5 adha root-la vaikkum — ID3-oda adhe root.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The working', 'Working'), speed: 3600 });
  },

  /* NEW WORD: threshold. A cut slides along the sorted temperatures; gain at each position; best = 54 */
  threshold(el){
    const POS = v => (v - 34) / 62 * 100;
    const line = (t, cands) => `<div style="position:relative;height:120px;margin:6px 18px 4px;min-width:280px">
      <div style="position:absolute;left:0;right:0;top:62px;border-top:2px solid var(--line)"></div>
      ${t === null ? '' : `<div style="position:absolute;left:0;width:${POS(t)}%;top:18px;height:60px;background:rgba(46,68,184,.08)"></div><div style="position:absolute;left:${POS(t)}%;top:6px;height:84px;border-left:3px dashed var(--amber)"></div><div style="position:absolute;left:calc(${POS(t)}% + 4px);top:0;font-size:.8em;font-weight:700;color:#92400e">t = ${t}</div>`}
      ${(cands || []).map(c => `<div style="position:absolute;left:calc(${POS(c)}% - 4px);top:92px;font-size:.75em;color:#92400e">▲${c}</div>`).join('')}
      ${T6.map((v, i) => `<span class="ball ${L6[i] === 'Yes' ? 'y' : 'n'}" style="position:absolute;left:calc(${POS(v)}% - 13px);top:48px">${L6[i] === 'Yes' ? 'Y' : 'N'}</span><span style="position:absolute;left:calc(${POS(v)}% - 9px);top:78px;font-size:.78em;font-family:var(--mono)">${v}</span>`).join('')}</div>`;
    const TS = [44, 54, 66, 76, 85];
    const lines = ['<b>1 · Sort</b> ' + T(R`40^N\ 48^N\ 60^Y\ 72^Y\ 80^Y\ 90^N`), '<b>2 · Candidates</b> (class changes) ' + T(R`\tfrac{48+60}{2} = 54,\ \ \tfrac{80+90}{2} = 85`), T(R`H(S) = H([3,3]) = 1`)]
      .concat(TS.map(t => { const c = cut(T6, L6, t); return T(`t = ${t}${t === 54 || t === 85 ? '' : '\\ (\\text{not a boundary})'}:\\ [${c.le}] \\mid [${c.gt}] \\Rightarrow \\text{Gain} = ${f4(c.gain)}`); }), ['<b>Best: t = 54 → test "Temperature ≤ 54?"</b>']);
    const mini = upto => host => MK.plot(host.querySelector('.mp'), { x: [36, 94], y: [0, 0.55], w: 320, h: 200, xlabel: 't', ylabel: 'Gain', fns: [{ f: t => cut(T6, L6, t).gain, color: '#98a2b3', width: 1.5, dash: true }], points: TS.slice(0, upto).map(t => ({ x: t, y: cut(T6, L6, t).gain, color: t === 54 || t === 85 ? '#d97706' : '#c9403a', label: f3(cut(T6, L6, t).gain) })) });
    const row = (t, cands) => `<div class="pickrow"><div style="flex:1">${line(t, cands)}</div><div class="miniplot"><div class="lhead">${L2('Gain at each cut', 'Ovvoru cut-layum gain')}</div><div class="mp"></div></div></div>`;
    const frames = [
      { pic: row(null), after: mini(0), upto: 1, on: 0, vars: [lv('values', L2('temperatures, sorted', 'temperatures, sort panni'), '40 … 90', L2('Mitchell, section 3.7.2', 'Mitchell, section 3.7.2')), lv('classes', 'PlayTennis', 'N N Y Y Y N', L2('one per day', 'oru day-ku onnu'))],
        cap: ['Six days with a <b>number</b> (Temperature) instead of a name. First <b>sort</b> them and write the class above each one.', 'Peyar illaama <b>number</b> (Temperature) irukura aaru days. Modhalla <b>sort</b> panni ovvonnu mela class ezhudhunga.'] },
      { pic: row(null, [54, 85]), after: mini(0), upto: 3, on: [1, 2], vars: [lv('t₁', L2('first boundary', 'first boundary'), '54', '(48 + 60) / 2', true), lv('t₂', L2('second boundary', 'rendaavadhu boundary'), '85', '(80 + 90) / 2', true), lv('H(S)', L2('entropy before', 'munnaadi entropy'), '1', '3 Yes, 3 No')],
        cap: ['The class changes between 48 → 60 and 80 → 90. The <b>candidate thresholds</b> are the midpoints: <b>54</b> and <b>85</b>. Before any cut, H(S) = 1.', '48 → 60, 80 → 90-la class maarudhu. <b>Candidate thresholds</b> = midpoints: <b>54</b>, <b>85</b>. Cut-ku munnaadi H(S) = 1.'] },
    ];
    TS.forEach((t, i) => {
      const c = cut(T6, L6, t), bnd = t === 54 || t === 85;
      frames.push({ pic: row(t, [54, 85]), after: mini(i + 1), upto: 4 + i, on: 3 + i,
        vars: [lv('≤ t', L2('Yes, No on the left', 'left-la Yes, No'), `[${c.le}]`, L2(`days ≤ ${t}`, `≤ ${t} days`)), lv('> t', L2('Yes, No on the right', 'right-la Yes, No'), `[${c.gt}]`, L2(`days > ${t}`, `> ${t} days`)), lv('after', L2('weighted entropy after the cut', 'cut-ku appuram weighted entropy'), f4(c.after), `${sum(c.le)}/6·${f4(H(c.le))} + ${sum(c.gt)}/6·${f4(H(c.gt))}`), lv('Gain', L2('drop in entropy', 'entropy kora-ndhadhu'), f4(c.gain), '1 − after', true)],
        cap: bnd ? [`<b>t = ${t}</b> (a boundary): left [${c.le}], right [${c.gt}]. Gain = 1 − ${f4(c.after)} = <b>${f4(c.gain)}</b>.${t === 54 ? ' The left side is pure!' : ''}`, `<b>t = ${t}</b> (boundary): left [${c.le}], right [${c.gt}]. Gain = 1 − ${f4(c.after)} = <b>${f4(c.gain)}</b>.${t === 54 ? ' Left side pure!' : ''}`]
          : [`<b>t = ${t}</b> is <b>not</b> a boundary (same class on both sides of the cut). Gain = <b>${f4(c.gain)}</b>, lower than the best boundary. This is why C4.5 skips such cuts.`, `<b>t = ${t}</b> boundary <b>illa</b> (cut-oda rendu pakkamum same class). Gain = <b>${f4(c.gain)}</b>, best boundary-a vida kammi. Adhanaala C4.5 indha cuts-a skip pannum.`] });
    });
    frames.push({ pic: row(54, [54, 85]), after: mini(5), upto: lines.length, on: lines.length - 1, vars: [lv('t*', L2('best threshold', 'best threshold'), '54', 'largest gain', true), lv('Gain(54)', L2('its gain', 'adhoda gain'), '0.4591', '1 − 0.5409'), lv('Gain(85)', L2('the other boundary', 'innoru boundary'), '0.1909', '1 − 0.8091')],
      cap: ['The best cut is <b>t = 54</b>: the new yes / no attribute "Temperature ≤ 54" (gain 0.459) now competes with the other attributes. The right side can be cut again later, at 85.', 'Best cut <b>t = 54</b>: pudhu yes / no attribute "Temperature ≤ 54" (gain 0.459) ippo matha attributes-oda compete pannum. Right side-a appuram 85-la thirumba cut pannalaam.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The working', 'Working'), speed: 3400 });
  },

  /* code trace: gain_ratio([9, 5], Outlook groups) line by line */
  codetrace(el){
    const code = ['def split_info(groups):', '    n = sum(sum(g) for g in groups)', '    s = 0', '    for g in groups:', '        q = sum(g) / n', '        if q > 0:', '            s = s - q * math.log2(q)', '    return s', '', 'def gain_ratio(parent, groups):', '    si = split_info(groups)', '    if si == 0:', '        return 0', '    return gain(parent, groups) / si', '', 'print(gain_ratio([9, 5], [[2, 3], [4, 0], [3, 2]]))'].map(esc);
    const GR = ['[2, 3]', '[4, 0]', '[3, 2]'];
    const box = hi => typeof boxes === 'function' ? boxes('groups', GR, hi) : '';
    const pic = (maths, hi, out) => `${hi === undefined ? '' : box(hi)}<div class="lhead" style="margin-top:8px">${L2('What this line means in maths', 'Indha line maths-la enna')}</div><div class="fbox">${maths}</div>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const f = (on, maths, vars, cap, hi, out) => ({ on, pic: pic(maths, hi, out), vars, cap });
    const GV = lv('groups', L2('class counts of each branch (Outlook)', 'ovvoru branch class counts (Outlook)'), '[[2,3],[4,0],[3,2]]', L2('the argument', 'argument'));
    const N = lv('n', L2('number of examples |S|', 'examples ennikkai |S|'), '14', '5 + 4 + 5');
    const G = (v, hot) => lv('g', L2('the branch handled now', 'ippo handle panra branch'), v, L2('next item of groups', 'groups-la adutha item'), hot);
    const Q = (v, calc, hot) => lv('q', L2('share of this branch = sum(g) ÷ n', 'indha branch pangu = sum(g) ÷ n'), v, calc, hot);
    const Sv = (v, calc, hot) => lv('s', L2('split information so far', 'ippo varaikkum split information'), v, calc, hot);
    const frames = [
      f(0, T(R`\text{SplitInfo} = -\sum_v q_v\log_2 q_v`), [], ['Define <code>split_info(groups)</code>. It runs only when it is <b>called</b>.', '<code>split_info(groups)</code>-a define pannrom. <b>Call</b> pannum bodhu dhaan run aagum.']),
      f(9, T(R`\text{GainRatio} = \text{Gain} / \text{SplitInfo}`), [], ['Define <code>gain_ratio(parent, groups)</code>. <code>gain</code> is the function from Topic 12.', '<code>gain_ratio(parent, groups)</code>-a define pannrom. <code>gain</code> Topic 12 function.']),
      f(15, T(R`\text{parent} = [9, 5],\ \text{groups} = \text{Sunny, Overcast, Rain}`), [lv('parent', L2('class counts of all days', 'ella days class counts'), '[9, 5]', L2('the argument', 'argument'), true), GV], ['Call <code>gain_ratio</code> with all 14 days and the three Outlook branches.', 'Ella 14 days, moonu Outlook branches-oda <code>gain_ratio</code>-a call pannrom.'], -1),
      f(10, T(R`\text{si} = \text{SplitInfo}(S, \text{Outlook})`), [GV], ['The first line of <code>gain_ratio</code> calls <code>split_info</code>: we jump into it.', '<code>gain_ratio</code>-oda first line <code>split_info</code>-a call pannudhu: adhukkulla poroom.'], -1),
      f(1, T(R`|S| = 5 + 4 + 5 = 14`), [GV, Object.assign({}, N, { hot: true })], ['<code>n</code> = total number of examples = sizes 5 + 4 + 5 = <b>14</b>.', '<code>n</code> = mottha examples = sizes 5 + 4 + 5 = <b>14</b>.'], -1),
      f(2, T(R`\text{SplitInfo} = 0 + \ldots`), [GV, N, Sv('0', L2('start the sum at 0', 'sum-a 0-la start'), true)], ['<code>s = 0</code>: one term will be added for each branch.', '<code>s = 0</code>: ovvoru branch-kkum oru term add aagum.'], -1),
      f(3, L2('Branch 1: Sunny', 'Branch 1: Sunny'), [GV, N, Sv('0', 'start'), G('[2, 3]', true)], ['The loop takes the first branch: <b>g = [2, 3]</b> (Sunny).', 'Loop first branch-a edukkudhu: <b>g = [2, 3]</b> (Sunny).'], 0),
      f(4, T(R`q = \tfrac{5}{14} = 0.3571`), [GV, N, Sv('0', 'start'), G('[2, 3]'), Q('0.3571', '(2 + 3) / 14', true)], ['<code>q = sum(g) / n</code> = 5 / 14 = <b>0.3571</b>. Only the <b>size</b> 5 matters, not the 2 Yes / 3 No.', '<code>q = sum(g) / n</code> = 5 / 14 = <b>0.3571</b>. <b>Size</b> 5 mattum dhaan, 2 Yes / 3 No illa.'], 0),
      f(5, T(R`0.3571 > 0\ \checkmark`), [GV, N, G('[2, 3]'), Q('0.3571', '5 / 14')], ['Is q &gt; 0? <b>Yes</b> (an empty branch would be skipped).', 'q &gt; 0-aa? <b>Aamaa</b> (kaali branch skip aagum).'], 0),
      f(6, T(R`-0.3571\log_2 0.3571 = 0.3571 \times 1.4854 = 0.5305`), [GV, N, G('[2, 3]'), Q('0.3571', '5 / 14'), Sv('0.5305', '0 − 0.3571 × (−1.4854)', true)], ['<code>s = s - q * math.log2(q)</code>: log₂ 0.3571 = −1.4854, so s = <b>0.5305</b>.', '<code>s = s - q * math.log2(q)</code>: log₂ 0.3571 = −1.4854, so s = <b>0.5305</b>.'], 0),
      f(3, L2('Branch 2: Overcast', 'Branch 2: Overcast'), [GV, N, Sv('0.5305', 'Sunny'), G('[4, 0]', true)], ['Next branch: <b>g = [4, 0]</b> (Overcast). It is pure, but that does not matter here.', 'Adutha branch: <b>g = [4, 0]</b> (Overcast). Adhu pure, aana inga adhu mukkiyam illa.'], 1),
      f(4, T(R`q = \tfrac{4}{14} = 0.2857`), [GV, N, Sv('0.5305', 'Sunny'), G('[4, 0]'), Q('0.2857', '(4 + 0) / 14', true)], ['q = 4 / 14 = <b>0.2857</b>.', 'q = 4 / 14 = <b>0.2857</b>.'], 1),
      f(6, T(R`-0.2857\log_2 0.2857 = 0.5164,\quad s = 0.5305 + 0.5164 = 1.0469`), [GV, N, G('[4, 0]'), Q('0.2857', '4 / 14'), Sv('1.0469', '0.5305 + 0.5164', true)], ['log₂ 0.2857 = −1.8074, the term is 0.5164: <b>s = 1.0469</b>.', 'log₂ 0.2857 = −1.8074, term 0.5164: <b>s = 1.0469</b>.'], 1),
      f(3, L2('Branch 3: Rain', 'Branch 3: Rain'), [GV, N, Sv('1.0469', 'Sunny + Overcast'), G('[3, 2]', true)], ['Last branch: <b>g = [3, 2]</b> (Rain).', 'Kadaisi branch: <b>g = [3, 2]</b> (Rain).'], 2),
      f(6, T(R`q = \tfrac{5}{14},\ \ s = 1.0469 + 0.5305 = 1.5774`), [GV, N, G('[3, 2]'), Q('0.3571', '5 / 14'), Sv('1.5774', '1.0469 + 0.5305', true)], ['Same size as Sunny, same term 0.5305: <b>s = 1.5774</b>.', 'Sunny-oda adhe size, adhe term 0.5305: <b>s = 1.5774</b>.'], 2),
      f(7, T(R`\text{SplitInfo(Outlook)} = 1.5774`), [GV, N, Sv('1.5774', L2('all three branches', 'moonu branches-um'), true)], ['The loop is over. <code>return s</code> sends <b>1.5774</b> back to <code>gain_ratio</code>.', 'Loop mudinjudhu. <code>return s</code> <b>1.5774</b>-a <code>gain_ratio</code>-ku thirumba anuppudhu.']),
      f(10, T(R`\text{si} = 1.5774`), [lv('si', L2('the split information', 'split information'), '1.5774', 'split_info(groups)', true)], ['Back in <code>gain_ratio</code>: <b>si = 1.5774</b>.', '<code>gain_ratio</code>-ku thirumba: <b>si = 1.5774</b>.']),
      f(11, T(R`1.5774 \ne 0`), [lv('si', L2('the split information', 'split information'), '1.5774', 'split_info(groups)')], ['Is si == 0? <b>No</b>, so we can divide safely. (For a one-value attribute we would return 0 here.)', 'si == 0-aa? <b>Illa</b>, so safe-aa divide pannalaam. (Oru value attribute-ku inga 0 return aagum.)']),
      f(13, T(R`\frac{0.2467}{1.5774} = 0.1564`), [lv('si', L2('the split information', 'split information'), '1.5774', 'split_info(groups)'), lv('gain(...)', L2('information gain of Outlook', 'Outlook information gain'), '0.2467', '0.9403 − 0.6935 (Topic 12)'), lv('return', L2('gain ratio', 'gain ratio'), '0.1564', '0.2467 ÷ 1.5774', true)], ['<code>gain(parent, groups)</code> = 0.2467 (Topic 12). Divided by si: <b>0.1564</b>.', '<code>gain(parent, groups)</code> = 0.2467 (Topic 12). si-aal divide: <b>0.1564</b>.']),
      f(15, T(R`\text{GainRatio}(S, \text{Outlook}) = 0.156`), [], ['Printed: the gain ratio of Outlook, the same as the hand working (0.1564).', 'Print aanadhu Outlook gain ratio — hand working-la vandha adhe (0.1564).'], undefined, '0.15642756242117528'),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
 },
});
})();
