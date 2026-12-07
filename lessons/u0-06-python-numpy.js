/* Topic 6 · Python and NumPy essentials (Unit 0 · Maths and Python foundations · —) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data used by the slides, the Maths lab and the animations ── */
const MARKS = [78, 45, 92, 66, 85, 39, 71, 92, 58, 80];          // 10 students, one test (sum 706, mean 70.6)
const NAMES = ['Anu', 'Bala', 'Chitra', 'Dinesh', 'Ezhil', 'Farah', 'Gokul', 'Hema', 'Ilango', 'Janani'];
const M2 = [[78, 65, 90], [45, 52, 60], [92, 88, 95], [66, 70, 58]]; // 4 students × 3 subjects
const SUBJ = ['Maths', 'Physics', 'Python'], STU = ['Anu', 'Bala', 'Chitra', 'Dinesh'];
const PLAY = ['No', 'No', 'Yes', 'Yes', 'Yes', 'No', 'Yes', 'No', 'Yes', 'Yes', 'Yes', 'Yes', 'Yes', 'No']; // Play Tennis labels: 9 Yes, 5 No
const AGES = [25, 52, 47, 33, 61, 29, 55, 40, 68, 36, 58, 44];
const DIAB = ['No', 'Yes', 'Yes', 'No', 'Yes', 'No', 'Yes', 'No', 'Yes', 'No', 'No', 'Yes'];
const sum = a => a.reduce((x, y) => x + y, 0);
const mean = a => a.length ? sum(a) / a.length : 0;
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3);
const g4 = x => String(Math.round(x * 10000) / 10000);             // short number, like Python's print
const argmax = a => a.reduce((b, v, i) => v > a[b] ? i : b, 0);
const npPrint = a => '[' + a.map(v => typeof v === 'boolean' ? (v ? ' True' : 'False') : String(v)).join(' ') + ']';
const colAgg = (M, f) => M[0].map((_, c) => f(M.map(r => r[c])));
const rowAgg = (M, f) => M.map(r => f(r));
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* array boxes (index under each box). o: { name, hi: [i], done: [i], dim: [i], neg: true for negative indices, labels: [text under] } */
const boxes = (arr, o = {}) => `<div class="arr">${o.name ? `<span class="nm">${o.name}</span>` : ''}${arr.map((v, i) => `<div class="cell${(o.hi || []).includes(i) ? ' hi' : ''}${(o.done || []).includes(i) ? ' done' : ''}"${(o.dim || []).includes(i) ? ' style="opacity:.35"' : ''}><span class="v"${o.col ? ` style="${o.col(v, i)}"` : ''}>${v}</span><span class="i">${o.labels ? o.labels[i] : o.neg ? `${i} / ${i - arr.length}` : i}</span></div>`).join('')}</div>`;
const TF = v => v ? 'border-color:#0f766e;color:#0f766e;background:#e6f4f1' : 'border-color:#c9403a;color:#c9403a;background:#fdecea';
/* 2-D grid of marks. o: { col: c, row: r, cells: ['r,c'], foot: [..] (row under), side: [..] (column right), footLab, sideLab } */
const grid = (M, o = {}) => `<table class="t mini" style="width:auto;text-align:center"><tr><th></th>${SUBJ.map((s, c) => `<th style="text-align:center${o.col === c ? ';color:#b45309' : ''}">${s}<br><span style="font-weight:400">col ${c}</span></th>`).join('')}${o.side ? `<th style="color:#6d4bc2">${o.sideLab || ''}</th>` : ''}</tr>${M.map((r, i) => `<tr><th${o.row === i ? ' style="color:#6d4bc2"' : ''}>${STU[i]} <span style="font-weight:400">row ${i}</span></th>${r.map((v, c) => { const on = o.col === c || o.row === i || (o.cells || []).includes(i + ',' + c); return `<td style="font-family:var(--mono);font-weight:700;${on ? (o.row === i ? 'background:#efe7ff;color:#6d4bc2' : 'background:#fff3d6;color:#92400e') : ''}">${v}</td>`; }).join('')}${o.side ? `<td style="font-family:var(--mono);font-weight:700;color:#6d4bc2">${o.side[i] ?? ''}</td>` : ''}</tr>`).join('')}${o.foot ? `<tr><th style="color:#b45309">${o.footLab || ''}</th>${o.foot.map(v => `<td style="font-family:var(--mono);font-weight:700;color:#b45309">${v ?? ''}</td>`).join('')}</tr>` : ''}</table>`;
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const MARKS_TABLE = `<table class="t mini"><tr><th>i</th>${NAMES.map((n, i) => `<th>${i}</th>`).join('')}</tr><tr><td><b>name</b></td>${NAMES.map(n => `<td>${n}</td>`).join('')}</tr><tr><td><b>mark</b></td>${MARKS.map(m => `<td><b style="color:${m >= 50 ? 'var(--acc)' : 'var(--red)'}">${m}</b></td>`).join('')}</tr></table>`;

/* Python programs reused by slides, examples and the code trace */
const PY_COUNT = `def count_labels(labels):
    counts = {}
    for y in labels:
        if y in counts:
            counts[y] = counts[y] + 1
        else:
            counts[y] = 1
    return counts`;

/* ---------- Real life first: the class teacher and the marks register ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? The teacher and the marks register', b: `
    <p class="big">Kala Miss teaches a class of 10 students in a Coimbatore college. After the internal test she must tell the HOD three things: the <b>class average</b>, the <b>topper</b>, and <b>how many passed</b> (pass mark 50).</p>
    ${MARKS_TABLE}
    <div class="cols"><div class="story2"><b>📝 By hand</b><ul class="pts"><li>Add 10 numbers: 78 + 45 + 92 + … = 706. One slip and the total is wrong.</li><li>Divide: 706 ÷ 10 = 70.6.</li><li>Scan for the biggest: 92 (twice! Chitra and Hema).</li><li>Count the marks ≥ 50: 8 of 10 = 80%.</li><li>Next week: 60 students, 5 subjects… 300 numbers. 😩</li></ul></div>
    <div class="story2"><b>💻 With Python + NumPy</b><pre class="cb">import numpy as np
marks = np.array([78, 45, 92, 66, 85, 39, 71, 92, 58, 80])
print(marks.mean())          # 70.6
print(marks.max())           # 92
print((marks >= 50).sum())   # 8
print((marks >= 50).mean())  # 0.8</pre>Four lines. 10 students or 10 lakh students: the <b>same</b> four lines.</div></div>
    <div class="remember"><b>Why this topic comes first:</b> every ML program you write in this course does the same three jobs on data: <b>add and average</b> (mean), <b>count classes</b> (how many Yes, how many No) and <b>split by a condition</b> (age ≥ 45? like a decision-tree question). Python lists, dicts and loops do it step by step; NumPy does it on whole arrays at once.</div>
    <p style="margin:12px 0 4px"><b>The same jobs in real systems:</b></p>
    <div class="uses"><div>🏥 <b>Hospital</b>: what share of patients over 45 are diabetic?</div><div>🏦 <b>Bank</b>: average balance, count of loan defaulters</div><div>🏏 <b>Cricket</b>: strike rate = runs ÷ balls, top scorer = argmax</div><div>🌾 <b>Agri app</b>: mean rainfall per district (axis!)</div></div>`,
  tb: `
    <p class="big">Kala Miss Coimbatore college-la 10 students class-ku paadam edukkuraanga. Internal test mudinjadhum HOD-kitta moonu vishayam sollanum: <b>class average</b>, <b>topper</b> yaaru, <b>evlo per pass</b> (pass mark 50).</p>
    ${MARKS_TABLE}
    <div class="cols"><div class="story2"><b>📝 Kaila</b><ul class="pts"><li>10 numbers add pannanum: 78 + 45 + 92 + … = 706. Oru slip aanaalum total thappu.</li><li>Divide: 706 ÷ 10 = 70.6.</li><li>Periya mark-a thedanum: 92 (rendu peru! Chitra, Hema).</li><li>Marks ≥ 50 ennanum: 10-la 8 = 80%.</li><li>Adutha vaaram: 60 students, 5 subjects… 300 numbers. 😩</li></ul></div>
    <div class="story2"><b>💻 Python + NumPy-la</b><pre class="cb">import numpy as np
marks = np.array([78, 45, 92, 66, 85, 39, 71, 92, 58, 80])
print(marks.mean())          # 70.6
print(marks.max())           # 92
print((marks >= 50).sum())   # 8
print((marks >= 50).mean())  # 0.8</pre>Naalu lines. 10 students-o 10 lakh students-o: <b>adhe</b> naalu lines.</div></div>
    <div class="remember"><b>Indha topic yen modhalla varudhu:</b> indha course-la neenga ezhudhura ovvoru ML program-um data-la moonu vela dhaan pannum: <b>add panni average</b> (mean), <b>classes ennuradhu</b> (evlo Yes, evlo No), <b>oru condition-aal pirikkuradhu</b> (age ≥ 45? decision-tree question maadhiri). Python lists, dicts, loops idha step by step pannum; NumPy mottha array-laiyum ore thadava pannum.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe vela:</b></p>
    <div class="uses"><div>🏥 <b>Hospital</b>: 45-ku mela irukura patients-la evlo pangu diabetic?</div><div>🏦 <b>Bank</b>: average balance, loan kattaadhavanga count</div><div>🏏 <b>Cricket</b>: strike rate = runs ÷ balls, top scorer = argmax</div><div>🌾 <b>Agri app</b>: district-wise mean rainfall (axis!)</div></div>`,
  help: { say: 'The teacher needs a mean, a maximum and a count. By hand it is slow and error-prone; in code it is one line each, and the same line works for any number of students.',
    formula: [[R`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i`, L2s('the mean (class average)', 'mean (class average)')], [R`p = \frac{\#\{i : x_i \ge 50\}}{n}`, L2s('the proportion that passed', 'pass aanavanga pangu')]],
    steps: [['Add the 10 marks.', R`\sum x_i = 78+45+92+66+85+39+71+92+58+80 = 706`], ['Divide by the number of students.', R`\bar{x} = \tfrac{706}{10} = 70.6`], ['The largest mark (two students have it).', R`\max = 92 \ (\text{Chitra, Hema})`], ['Count the marks that are at least 50 (45 and 39 fail).', R`\#\{x_i \ge 50\} = 8`], ['Proportion that passed.', R`p = \tfrac{8}{10} = 0.8 = 80\%`]],
    answer: 'Average 70.6, topper mark 92, 8 passed (proportion 0.8). The code prints exactly these.',
    tg: { say: 'Teacher-ku mean, maximum, count venum. Kaila slow, thappu varalaam; code-la ovvonnum oru line, endha number of students-kkum adhe line work aagum.',
      steps: ['10 marks-a add pannunga.', 'Students ennikkai-aal divide pannunga.', 'Periya mark (rendu perukku irukku).', 'Kuraindhadhu 50 irukura marks-a ennunga (45, 39 fail).', 'Pass aanavanga pangu.'],
      answer: 'Average 70.6, topper mark 92, 8 pass (pangu 0.8). Code idhe numbers-a print pannum.' } },
  check: { q: 'Out of the 10 marks, 8 are at least 50. What does <code>(marks >= 50).mean()</code> print?', opts: ['8', '0.8', '80'], ans: 1,
    why: 'marks >= 50 gives 10 True/False values. True counts as 1, False as 0, so the mean is 8 ÷ 10 = 0.8: the proportion that passed.', hint: 'mean = sum ÷ how many. The sum of the True values is 8.',
    tg: { q: '10 marks-la 8 marks kuraindhadhu 50. <code>(marks >= 50).mean()</code> enna print pannum?', why: 'marks >= 50 10 True/False values tharum. True = 1, False = 0, so mean = 8 ÷ 10 = 0.8: pass aanavanga pangu.', hint: 'mean = sum ÷ ennikkai. True values-oda sum 8.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`n`, 'n = len(marks)', 'how many values (students, rows, examples)', 'evlo values (students, rows, examples)'],
  ['#0f766e', R`\sum_{i=1}^{n} x_i`, 'total = 0\nfor x in marks: total = total + x', 'add every value: the accumulator pattern (or sum(marks), np.sum(x))', 'ovvoru value-ayum add: accumulator pattern (illa sum(marks), np.sum(x))'],
  ['#d97706', R`\bar{x} = \frac{1}{n}\sum x_i`, 'mean = total / n      # x.mean()', 'the mean: use / (true division), never //', 'mean: / (true division) use pannunga, // kooda illa'],
  ['#c9403a', R`x_i`, 'marks[i]      # i from 0 to n-1', 'one value; Python counts from 0, so i runs 0 … n−1', 'oru value; Python 0-la irundhu ennum, so i = 0 … n−1'],
  ['#6d4bc2', R`n_c = \#\{i : y_i = c\}`, 'counts[y] = counts.get(y, 0) + 1', 'count of class c: one dict entry per class', 'class c count: ovvoru class-kkum oru dict entry'],
  ['#2e44b8', R`p_c = \frac{n_c}{n}`, 'counts["Yes"] / len(labels)', 'proportion (probability estimate) of a class', 'oru class-oda pangu (probability estimate)'],
  ['#0f766e', R`\{i : x_i \ge t\}`, 'mask = x >= t', 'the condition, as a True/False array (a tree question!)', 'condition, True/False array-aa (tree question!)'],
  ['#d97706', R`|S_{\text{left}}|,\ \tfrac{|S_{\text{left}}|}{n}`, 'mask.sum(), mask.mean()', 'how many pass the condition, and what share', 'evlo per condition-a pass pannuraanga, evlo pangu'],
  ['#c9403a', R`\arg\max_i x_i`, 'x.argmax()', 'the index (position) of the largest value', 'periya value-oda index (position)'],
  ['#6d4bc2', R`\bar{x}_j = \frac{1}{n}\sum_i X_{ij}`, 'X.mean(axis=0)', 'mean of every column (go down the rows)', 'ovvoru column-oda mean (rows vazhiya keezha)'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escH(py).replace(/\n/g, '<br>')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of the formula is one line of Python', b: `
    <p>${L2s('Exam formulas and Python programs say the same thing in two languages. Match each piece of maths with the Python that computes it. The colour of the maths is the colour of the meaning.', 'Exam formulas-um Python programs-um ore vishayatha rendu language-la solludhu. Ovvoru maths piece-ayum adha kandupidikkura Python-oda match pannunga. Maths colour = artham colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to read a formula as code:</b> Σ becomes a <code>for</code> loop with an accumulator (or <code>sum</code> / <code>np.sum</code>); n becomes <code>len(…)</code>; "the number of i such that …" becomes a dict count or <code>mask.sum()</code>; a fraction becomes <code>/</code>.', '<b>Formula-va code-aa padikka:</b> Σ → accumulator-oda <code>for</code> loop (illa <code>sum</code> / <code>np.sum</code>); n → <code>len(…)</code>; "… nu irukura i-kalin ennikkai" → dict count illa <code>mask.sum()</code>; fraction → <code>/</code>.')}</div>`,
  help: { say: 'Every symbol has a Python twin. Σ is a loop that adds, n is len, a count is a dict or a mask sum, and the fraction bar is /.',
    formula: [[R`p_{\text{Yes}} = \frac{n_{\text{Yes}}}{n} = \frac{9}{14} = 0.643`, L2s('the class proportion of the Play Tennis labels', 'Play Tennis labels-oda class pangu')]],
    steps: [['n is the length of the list.', R`n = \texttt{len(labels)} = 14`], ['The count of a class is a dict entry.', R`n_{\text{Yes}} = \texttt{counts["Yes"]} = 9`], ['The fraction bar is true division.', R`9 / 14 = 0.6429`], ['The same with NumPy: a mask and its mean.', R`\texttt{(y == "Yes").mean()} = 0.6429`]],
    answer: 'Formula and code agree: p(Yes) = 9/14 = 0.643.',
    tg: { say: 'Ovvoru symbol-kkum oru Python jodi irukku. Σ = add pannura loop, n = len, count = dict illa mask sum, fraction kodu = /.',
      steps: ['n = list-oda length.', 'Oru class count = oru dict entry.', 'Fraction kodu = true division.', 'NumPy-la adhe: mask-um adhoda mean-um.'],
      answer: 'Formula-um code-um ore answer: p(Yes) = 9/14 = 0.643.' } },
  check: { q: 'Which Python line computes <b>n<sub>c</sub></b>, the count of one class, while looping over the labels?', opts: ['<code>n = len(labels)</code>', '<code>counts[y] = counts.get(y, 0) + 1</code>', '<code>mask = x >= t</code>'], ans: 1,
    why: 'counts.get(y, 0) reads the count so far (0 if the class is new) and adds 1. After the loop counts[c] = n_c.', hint: 'Which line adds 1 for the label it sees?',
    tg: { q: 'Labels mela loop pannum bodhu oru class-oda count <b>n<sub>c</sub></b>-a endha Python line kandupidikkum?', why: 'counts.get(y, 0) ippo varaikkum count-a padikkum (pudhu class-na 0), 1 add pannum. Loop mudinjadhum counts[c] = n_c.', hint: 'Paakkura label-ku 1 add pannura line edhu?' } } };

/* ---------- the slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'The words', t: 'Words we use in this topic', b: `
    <p class="big">You already know C. Python is the same ideas with <b>less typing</b>; NumPy is Python with <b>maths on whole arrays</b>.</p>
    <div class="glossary">
      <div><b>Variable</b>A name for a value. In Python you do not declare the type: <code>n = 10</code>.</div>
      <div><b>Type</b>The kind of value: <code>int</code> (10), <code>float</code> (70.6), <code>str</code> ("Anu"), <code>bool</code> (True / False).</div>
      <div><b>f-string</b>A string with values inside braces: <code>f"mean = {m:.2f}"</code>, like printf.</div>
      <div><b>List</b>An ordered row of values: <code>[78, 45, 92]</code>. Like a C array, but it can grow.</div>
      <div><b>Index / slice</b><code>a[i]</code> is one item (counting from 0); <code>a[i:j]</code> is items i … j−1.</div>
      <div><b>Dictionary (dict)</b>Pairs key → value: <code>{"Yes": 9, "No": 5}</code>. Perfect for counting classes.</div>
      <div><b>Loop / accumulator</b><code>for x in a:</code> visits every item; a variable that keeps adding is an accumulator (this is Σ).</div>
      <div><b>Function</b><code>def name(args): … return value</code>: a reusable piece of code.</div>
      <div><b>NumPy array</b>A fast grid of numbers of one type; <code>+ − × ÷</code> work on every element at once.</div>
      <div><b>shape / axis</b>The size of each dimension, e.g. (4, 3); <code>axis=0</code> goes down the rows, <code>axis=1</code> goes across the columns.</div>
      <div><b>Boolean mask</b>An array of True / False from a condition (<code>x >= 50</code>); used to filter rows.</div>
      <div><b>Broadcasting</b>NumPy stretching a smaller array (or a single number) to match a bigger one.</div>
    </div>
    <div class="remember"><b>Our goal:</b> by the end you can read a list of marks or labels, compute the mean, the maximum and its position, count every class, find a proportion, and split the data by a condition, first with plain Python, then with NumPy.</div>`,
    tb: `
    <p class="big">Ungalukku C theriyum. Python = adhe ideas, <b>kammi typing</b>; NumPy = <b>mottha arrays mela maths</b> pannura Python.</p>
    <div class="glossary">
      <div><b>Variable</b>Oru value-ku peru. Python-la type declare panna vendaam: <code>n = 10</code>.</div>
      <div><b>Type</b>Value-oda vagai: <code>int</code> (10), <code>float</code> (70.6), <code>str</code> ("Anu"), <code>bool</code> (True / False).</div>
      <div><b>f-string</b>Braces-kulla values irukura string: <code>f"mean = {m:.2f}"</code>, printf maadhiri.</div>
      <div><b>List</b>Values-oda order-aana varisai: <code>[78, 45, 92]</code>. C array maadhiri, aana valaralaam.</div>
      <div><b>Index / slice</b><code>a[i]</code> = oru item (0-la irundhu ennanum); <code>a[i:j]</code> = items i … j−1.</div>
      <div><b>Dictionary (dict)</b>Key → value jodigal: <code>{"Yes": 9, "No": 5}</code>. Classes ennuradhukku super.</div>
      <div><b>Loop / accumulator</b><code>for x in a:</code> ovvoru item-ayum paakkum; add panni vechukkura variable = accumulator (idhu dhaan Σ).</div>
      <div><b>Function</b><code>def name(args): … return value</code>: thirumba use pannura code piece.</div>
      <div><b>NumPy array</b>Ore type numbers-oda fast grid; <code>+ − × ÷</code> ovvoru element-layum ore thadava work aagum.</div>
      <div><b>shape / axis</b>Ovvoru dimension-oda size, eg (4, 3); <code>axis=0</code> rows vazhiya keezha, <code>axis=1</code> columns vazhiya kurukka.</div>
      <div><b>Boolean mask</b>Oru condition-la (<code>x >= 50</code>) irundhu varra True / False array; rows-a filter panna.</div>
      <div><b>Broadcasting</b>Chinna array-a (illa oru number-a) periya array-ku match aaga NumPy neettuvadhu.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> mudivula marks illa labels list-a padichu, mean, maximum, adhoda position, ovvoru class count, pangu (proportion), oru condition-aal data-va pirikkuradhu — modhalla plain Python-la, appuram NumPy-la.</div>`,
    help: { say: 'Twelve words cover everything an ML-from-scratch program needs: values and types, lists and dicts, loops and functions, and NumPy arrays with masks and axes.',
      words: [['list', L2s('ordered values, index from 0', 'order-aana values, index 0-la irundhu')], ['dict', L2s('key → value pairs; counts of classes', 'key → value jodigal; class counts')], ['mask', L2s('True/False array from a condition', 'condition-la irundhu True/False array')]],
      steps: [['A list of 10 marks has indices 0 to 9.', R`\text{indices} = 0, 1, \dots, n-1 = 9`], ['A dict of counts for the Play Tennis labels.', R`\{\text{Yes}: 9,\ \text{No}: 5\}`], ['A mask turns a condition into 0/1 values; their sum is a count.', R`\sum [x_i \ge 50] = 8`]],
      answer: 'Lists hold data, dicts count it, masks filter it, and NumPy does the maths on whole arrays.',
      tg: { say: 'Indha 12 words-la oru ML-from-scratch program-ku venum ellam irukku: values, types, lists, dicts, loops, functions, masks-um axes-um irukura NumPy arrays.',
        steps: ['10 marks list-ku indices 0 to 9.', 'Play Tennis labels-ku counts dict.', 'Mask condition-a 0/1 values-aa maathum; avanga sum = count.'],
        answer: 'Lists data-va vechukkum, dicts ennum, masks filter pannum, NumPy mottha arrays-la maths pannum.' } },
    check: { q: 'A list has 10 items. What is the index of the <b>last</b> item?', opts: ['10', '9', '1'], ans: 1,
      why: 'Python (like C) counts from 0, so the indices are 0, 1, …, 9. The last index is n − 1 = 9. a[10] gives IndexError.', hint: 'The first item is a[0].',
      tg: { q: 'Oru list-la 10 items. <b>Kadaisi</b> item-oda index enna?', why: 'Python (C maadhiri) 0-la irundhu ennum, so indices 0, 1, …, 9. Kadaisi index n − 1 = 9. a[10] IndexError tharum.', hint: 'First item a[0].' } } },

  { k: 'New word', t: 'Variables, types, print and f-strings (C → Python)', b: `
    <table class="t"><tr><th>Job</th><th>C</th><th>Python</th></tr>
      <tr><td>whole number</td><td><code>int n = 10;</code></td><td><code>n = 10</code> &nbsp; → <code>int</code></td></tr>
      <tr><td>decimal</td><td><code>float m = 70.6;</code></td><td><code>m = 70.6</code> &nbsp; → <code>float</code></td></tr>
      <tr><td>text</td><td><code>char s[] = "Anu";</code></td><td><code>s = "Anu"</code> &nbsp; → <code>str</code></td></tr>
      <tr><td>true / false</td><td><code>int ok = 1;</code></td><td><code>ok = True</code> &nbsp; → <code>bool</code></td></tr>
      <tr><td>print</td><td><code>printf("%.1f\\n", m);</code></td><td><code>print(f"{m:.1f}")</code></td></tr>
      <tr><td>read a number</td><td><code>scanf("%d", &amp;n);</code></td><td><code>n = int(input())</code></td></tr>
      <tr><td>block</td><td><code>{ … }</code></td><td>a colon <code>:</code> and <b>4 spaces of indentation</b></td></tr></table>
    <div class="cols"><div><pre class="cb">name = "Chitra"
mark = 92
avg = 706 / 10
print(name, mark)          # Chitra 92
print(f"{name} got {mark}")  # Chitra got 92
print(f"avg = {avg:.2f}")  # avg = 70.60
print(type(avg))           # &lt;class 'float'&gt;</pre></div>
    <div><pre class="cb">print(7 / 2)    # 3.5  true division
print(7 // 2)   # 3    floor division
print(7 % 2)    # 1    remainder
s = input()     # user types 45
print(s + "5")  # 455  (text joined!)
print(int(s) + 5)  # 50</pre></div></div>
    <div class="remember"><b>Two traps from C:</b> (1) in Python <code>/</code> <b>always</b> gives a float (7 / 2 = 3.5); use <code>//</code> only when you really want the floor. (2) <code>input()</code> <b>always</b> returns a <code>str</code>; convert it with <code>int(…)</code> or <code>float(…)</code> before doing maths.</div>`,
    tb: `
    <table class="t"><tr><th>Vela</th><th>C</th><th>Python</th></tr>
      <tr><td>muzhu number</td><td><code>int n = 10;</code></td><td><code>n = 10</code> &nbsp; → <code>int</code></td></tr>
      <tr><td>decimal</td><td><code>float m = 70.6;</code></td><td><code>m = 70.6</code> &nbsp; → <code>float</code></td></tr>
      <tr><td>text</td><td><code>char s[] = "Anu";</code></td><td><code>s = "Anu"</code> &nbsp; → <code>str</code></td></tr>
      <tr><td>true / false</td><td><code>int ok = 1;</code></td><td><code>ok = True</code> &nbsp; → <code>bool</code></td></tr>
      <tr><td>print</td><td><code>printf("%.1f\\n", m);</code></td><td><code>print(f"{m:.1f}")</code></td></tr>
      <tr><td>number padikka</td><td><code>scanf("%d", &amp;n);</code></td><td><code>n = int(input())</code></td></tr>
      <tr><td>block</td><td><code>{ … }</code></td><td>colon <code>:</code> appuram <b>4 spaces indentation</b></td></tr></table>
    <div class="cols"><div><pre class="cb">name = "Chitra"
mark = 92
avg = 706 / 10
print(name, mark)          # Chitra 92
print(f"{name} got {mark}")  # Chitra got 92
print(f"avg = {avg:.2f}")  # avg = 70.60
print(type(avg))           # &lt;class 'float'&gt;</pre></div>
    <div><pre class="cb">print(7 / 2)    # 3.5  true division
print(7 // 2)   # 3    floor division
print(7 % 2)    # 1    remainder
s = input()     # user 45 type pannuraanga
print(s + "5")  # 455  (text join aagudhu!)
print(int(s) + 5)  # 50</pre></div></div>
    <div class="remember"><b>C-la irundhu varra rendu traps:</b> (1) Python-la <code>/</code> <b>eppovum</b> float tharum (7 / 2 = 3.5); floor nijamaa venumna mattum <code>//</code>. (2) <code>input()</code> <b>eppovum</b> <code>str</code> dhaan return pannum; maths pannradhukku munnaadi <code>int(…)</code> illa <code>float(…)</code>-aal maathunga.</div>`,
    help: { say: 'A variable is just a name stuck on a value; Python works out the type itself. The four types you need are int, float, str and bool. f-strings put values into text, with :.2f for two decimals.',
      words: [['int', L2s('whole number: 10, −3', 'muzhu number: 10, −3')], ['float', L2s('number with a decimal point: 70.6', 'decimal point irukura number: 70.6')], ['str', L2s('text in quotes: "Anu"', 'quotes-kulla text: "Anu"')], ['bool', L2s('True or False (acts like 1 or 0 in sums)', 'True illa False (sum-la 1 illa 0 maadhiri)')]],
      steps: [['True division always gives a float.', R`7 / 2 = 3.5`], ['Floor division drops the fraction (rounds down).', R`7 \,/\!/\, 2 = \lfloor 3.5 \rfloor = 3`], ['Remainder.', R`7 \bmod 2 = 1 \quad (7 = 2 \times 3 + 1)`], ['input() gives text, so + joins text.', R`\texttt{"45"} + \texttt{"5"} = \texttt{"455"}`], ['Convert first, then add.', R`\texttt{int("45")} + 5 = 50`]],
      answer: 'Use / for averages (70.6, not 70), and convert input() with int() or float() before maths.',
      tg: { say: 'Variable = oru value mela otti vecha peru; type-a Python thaane kandupidikkum. Venumna naalu types: int, float, str, bool. f-strings values-a text-kulla podum, rendu decimals-ku :.2f.',
        steps: ['True division eppovum float.', 'Floor division fraction-a vittudum (keezha round).', 'Remainder (meedhi).', 'input() text tharum, so + text-a join pannum.', 'Modhalla convert, appuram add.'],
        answer: 'Averages-ku / use pannunga (70.6, 70 illa); maths-ku munnaadi input()-a int() illa float()-aal maathunga.' } },
    check: { q: 'What does <code>print(706 // 10, 706 / 10)</code> show?', opts: ['70 70.6', '70.6 70.6', '70 70'], ans: 0,
      why: '// is floor division: 70 (the .6 is dropped). / is true division: 70.6. For a class average you want /.', hint: 'One of them keeps the decimal part.',
      tg: { q: '<code>print(706 // 10, 706 / 10)</code> enna kaattum?', why: '// = floor division: 70 (.6 poidum). / = true division: 70.6. Class average-ku / dhaan venum.', hint: 'Onnu decimal part-a vechukkum.' } } },

  { k: 'New word', t: 'Lists: index, slice, append, len', b: `
    ${wordBox('List', 'A numbered row of boxes holding values. You reach a box by its <b>index</b> (starting at 0) and a run of boxes by a <b>slice</b> <code>a[i:j]</code>: from i up to, but <b>not including</b>, j.', `A sequence ${T(R`x_0, x_1, \dots, x_{n-1}`)}; the slice ${T(R`a[i:j] = (x_i, \dots, x_{j-1})`)} has ${T(R`j - i`)} items.`, 'A dataset column (all the marks, all the labels) is a list before it becomes a NumPy array. Train / test splits are slices: <code>X[:80]</code>, <code>X[80:]</code>.', { plain: 'Values vecha number pottu irukura boxes varisai. Oru box-a <b>index</b> (0-la start) vechu, boxes-oda oru paguthiya <b>slice</b> <code>a[i:j]</code> vechu edukkalaam: i-la irundhu j varaikkum, aana j <b>serkkaama</b>.', ml: 'Dataset column (ella marks, ella labels) NumPy array aagradhukku munnaadi list dhaan. Train / test split = slices: <code>X[:80]</code>, <code>X[80:]</code>.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the list as boxes (index under each box, negative index after the slash). <b>Left:</b> the code, the lit line runs now. <b>Right:</b> each value and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> list boxes-aa (ovvoru box keezha index, slash-ku appuram negative index). <b>Left:</b> code, light aana line ippo run aagudhu. <b>Right:</b> ovvoru value-um epdi vandhuchu.')}</p>
    <div class="anim" data-anim="listindex"></div>`,
    help: { say: 'Indices start at 0. A negative index counts from the end (−1 is the last). A slice a[i:j] takes i, i+1, …, j−1, so it has j − i items. append adds one item at the end and len counts the items.',
      words: [['index', L2s('position of a box, from 0', 'box-oda position, 0-la irundhu')], ['slice', L2s('a[i:j]: items i … j−1', 'a[i:j]: items i … j−1')], ['append', L2s('add one item at the end', 'kadaisila oru item serkka')], ['len', L2s('number of items', 'items ennikkai')]],
      steps: [['Length of the marks list.', R`\texttt{len(marks)} = 10`], ['Third box (index 2).', R`\texttt{marks[2]} = 92`], ['Last box.', R`\texttt{marks[-1]} = \texttt{marks[9]} = 80`], ['Slice 2 to 5: indices 2, 3, 4.', R`\texttt{marks[2:5]} = [92, 66, 85],\ 5 - 2 = 3 \text{ items}`], ['After append(88) the list grows.', R`\texttt{len(marks)} = 11`]],
      answer: 'marks[2] = 92, marks[-1] = 80, marks[2:5] = [92, 66, 85], and after append the length is 11.',
      tg: { say: 'Indices 0-la start. Negative index kadaisila irundhu ennum (−1 = kadaisi). Slice a[i:j] i, i+1, …, j−1 edukkum, so j − i items. append kadaisila oru item serkkum, len items-a ennum.',
        steps: ['Marks list length.', 'Moonaavadhu box (index 2).', 'Kadaisi box.', 'Slice 2 to 5: indices 2, 3, 4.', 'append(88)-ku appuram list valarudhu.'],
        answer: 'marks[2] = 92, marks[-1] = 80, marks[2:5] = [92, 66, 85], append-ku appuram length 11.' } },
    check: { q: 'For <code>marks = [78, 45, 92, 66, 85, 39, 71, 92, 58, 80]</code>, what is <code>marks[-3:]</code>?', opts: ['[92, 58, 80]', '[58, 80]', '[71, 92, 58]'], ans: 0,
      why: '−3 is the third box from the end (index 7). The slice runs from there to the end: indices 7, 8, 9 → 92, 58, 80. "The last 3 items".', hint: '−1 is the last box, −3 is two boxes before it.',
      tg: { q: '<code>marks = [78, 45, 92, 66, 85, 39, 71, 92, 58, 80]</code>-ku <code>marks[-3:]</code> enna?', why: '−3 = kadaisila irundhu moonaavadhu box (index 7). Anga irundhu kadaisi varaikkum: indices 7, 8, 9 → 92, 58, 80. "Kadaisi 3 items".', hint: '−1 kadaisi box, −3 adhukku rendu box munnaadi.' } } },

  { k: 'New word', t: 'Loops, if / elif / else, and the accumulator (this is Σ)', b: `
    ${wordBox('Accumulator', 'A variable that starts at 0 and <b>keeps adding</b> as a loop visits each item, like the running total on a shop bill.', `${T(R`\sum_{i=0}^{n-1} x_i`)} is exactly <code>total = 0</code> then <code>total = total + x</code> for every ${T('x')}. The mean is ${T(R`\bar{x} = \text{total} / n`)}.`, 'Loss = sum of errors, accuracy = count of correct ÷ n, entropy = sum of −p log p: every one is an accumulator loop.', { plain: 'Loop ovvoru item-ayum paakkum bodhu 0-la start aagi <b>add panniye pogura</b> variable — kadai bill-la running total maadhiri.', ml: 'Loss = errors sum, accuracy = correct count ÷ n, entropy = −p log p sum: ellame accumulator loop dhaan.' })}
    <div class="cols"><div><pre class="cb">for m in marks:        # each value
    ...
for i in range(len(marks)):  # each index 0..n-1
    ...
for k in counts:       # each key of a dict
    ...
for name, m in zip(NAMES, marks):  # pairs
    ...</pre></div><div><pre class="cb">if m >= 75:
    grade = "Distinction"
elif m >= 50:
    grade = "Pass"
else:
    grade = "Fail"</pre><p class="stepinfo">${L2s('No braces: the <b>indentation</b> (4 spaces) shows what is inside the loop or the if. <code>elif</code> = else if.', 'Braces illa: <b>indentation</b> (4 spaces) dhaan loop-kulla illa if-kulla enna nu kaattum. <code>elif</code> = else if.')}</p></div></div>
    <p class="stepinfo" style="margin:10px 0">${L2s('Watch <code>total</code> and <code>best</code> change at every pass of the loop.', 'Loop ovvoru thadava suthum bodhum <code>total</code>, <code>best</code> maaradha paarunga.')}</p>
    <div class="anim" data-anim="loopsum"></div>`,
    help: { say: 'A for loop hands you each item in turn. The accumulator adds them up (Σ); a "best so far" variable with an if keeps the maximum. Divide the total by len to get the mean.',
      words: [['for', L2s('repeat the block once per item', 'ovvoru item-kkum block-a oru thadava repeat')], ['range(n)', L2s('the numbers 0, 1, …, n−1', '0, 1, …, n−1 numbers')], ['elif', L2s('else if: checked only when the earlier tests failed', 'else if: munnaadi irukura tests fail aanaa mattum check')]],
      steps: [['Start the total at 0.', R`\text{total} = 0`], ['Add each of the 5 marks in turn.', R`0 + 78 + 45 + 92 + 66 + 85 = 366`], ['Best so far changes only when a bigger mark comes.', R`78 \to 92`], ['Mean.', R`\bar{x} = \tfrac{366}{5} = 73.2`]],
      answer: 'For [78, 45, 92, 66, 85]: total 366, mean 73.2, best 92.',
      tg: { say: 'for loop ovvoru item-ayum varisaiyaa kudukkum. Accumulator avangala add pannum (Σ); if-oda "ippo varaikkum best" variable maximum-a vechukkum. Total-a len-aal divide panna mean.',
        steps: ['Total 0-la start.', '5 marks-ayum varisaiyaa add pannunga.', 'Periya mark varum bodhu mattum best maarum.', 'Mean.'],
        answer: '[78, 45, 92, 66, 85]-ku: total 366, mean 73.2, best 92.' } },
    check: { q: 'Which loop visits every index of a list of length n <b>without</b> missing or overrunning?', opts: ['<code>for i in range(1, n):</code>', '<code>for i in range(n):</code>', '<code>for i in range(n + 1):</code>'], ans: 1,
      why: 'range(n) gives 0, 1, …, n−1: exactly the valid indices. range(1, n) misses index 0 (off-by-one); range(n + 1) reaches n and a[n] gives IndexError.', hint: 'Valid indices are 0 to n − 1.',
      tg: { q: 'Length n list-oda ovvoru index-ayum <b>vidaama, thaandaama</b> endha loop paakkum?', why: 'range(n) = 0, 1, …, n−1: sariyaana indices. range(1, n) index 0-a vittudum (off-by-one); range(n + 1) n-a thodum, a[n] IndexError.', hint: 'Sariyaana indices 0 to n − 1.' } } },

  { k: 'Step 1 of the theory', t: 'Functions, list comprehensions and zip', b: `
    <div class="cols"><div><p><b>A function</b> packs a formula so you can use it again with any data:</p>
    <pre class="cb">def average(values):
    total = 0
    for v in values:
        total = total + v
    return total / len(values)

print(average([78, 45, 92]))   # 71.66666666666667
print(average([10, 20]))       # 15.0</pre></div>
    <div><p><b>A list comprehension</b> builds a new list in one line: <code>[expression for x in list if condition]</code>.</p>
    <pre class="cb">passed = [m for m in marks if m >= 50]
# [78, 92, 66, 85, 71, 92, 58, 80]
bonus = [m + 5 for m in marks]
# [83, 50, 97, ...]</pre>
    <p><b>zip</b> walks two lists side by side, in pairs:</p>
    <pre class="cb">for name, m in zip(NAMES, marks):
    if m == max(marks):
        print(name)      # Chitra, Hema</pre></div></div>
    <div class="remember"><b>Read a comprehension right to left:</b> "for each m in marks, if m ≥ 50, keep m". It is the set-builder notation of maths: ${T(R`\{\, m \in \text{marks} : m \ge 50 \,\}`)}.</div>`,
    tb: `
    <div class="cols"><div><p><b>Function</b> oru formula-va pack pannum; endha data-voda-um thirumba use pannalaam:</p>
    <pre class="cb">def average(values):
    total = 0
    for v in values:
        total = total + v
    return total / len(values)

print(average([78, 45, 92]))   # 71.66666666666667
print(average([10, 20]))       # 15.0</pre></div>
    <div><p><b>List comprehension</b> oru line-la pudhu list kattum: <code>[expression for x in list if condition]</code>.</p>
    <pre class="cb">passed = [m for m in marks if m >= 50]
# [78, 92, 66, 85, 71, 92, 58, 80]
bonus = [m + 5 for m in marks]
# [83, 50, 97, ...]</pre>
    <p><b>zip</b> rendu lists-a pakkathula pakkathula, jodi jodiyaa nadakkum:</p>
    <pre class="cb">for name, m in zip(NAMES, marks):
    if m == max(marks):
        print(name)      # Chitra, Hema</pre></div></div>
    <div class="remember"><b>Comprehension-a right-la irundhu left padinga:</b> "marks-la ovvoru m-kkum, m ≥ 50-na, m-a vechukko". Idhu maths-oda set-builder notation: ${T(R`\{\, m \in \text{marks} : m \ge 50 \,\}`)}.</div>`,
    help: { say: 'def gives a name to a piece of code with inputs (parameters) and an output (return). A comprehension is a loop that builds a list. zip pairs up two lists so names and marks travel together.',
      words: [['def / return', L2s('define a function / send the answer back', 'function define / answer-a thirumba anuppu')], ['comprehension', L2s('[expr for x in a if cond]: a loop that makes a list', '[expr for x in a if cond]: list kattura loop')], ['zip', L2s('pairs (a[0], b[0]), (a[1], b[1]), …', 'jodigal (a[0], b[0]), (a[1], b[1]), …')]],
      steps: [['average([78, 45, 92]).', R`\tfrac{78 + 45 + 92}{3} = \tfrac{215}{3} = 71.667`], ['average([10, 20]): / gives a float even when it divides exactly.', R`\tfrac{30}{2} = 15.0`], ['Filter with a comprehension: drop 45 and 39.', R`|\{m : m \ge 50\}| = 8`], ['zip with max: the names whose mark is 92.', R`\{\text{Chitra}, \text{Hema}\}`]],
      answer: 'Functions reuse formulas, comprehensions filter or transform lists, zip keeps two columns in step.',
      tg: { say: 'def oru code piece-ku peru kudukkum: inputs (parameters), output (return). Comprehension = list kattura loop. zip rendu lists-a jodi serkkum, so names-um marks-um serndhe pogum.',
        steps: ['average([78, 45, 92]).', 'average([10, 20]): sariyaa divide aanaalum / float tharum.', 'Comprehension-aal filter: 45, 39 poidum.', 'zip + max: mark 92 irukura names.'],
        answer: 'Functions formulas-a thirumba use pannum, comprehensions lists-a filter/maathum, zip rendu columns-a serndhe nadattum.' } },
    check: { q: 'What is <code>[m for m in [45, 60, 39, 90] if m >= 50]</code>?', opts: ['[60, 90]', '[45, 39]', '[True, False, True, False]'], ans: 0,
      why: 'The comprehension keeps only the m that pass the if: 60 and 90. It keeps the values themselves, not True/False.', hint: 'Which of the four are at least 50?',
      tg: { q: '<code>[m for m in [45, 60, 39, 90] if m >= 50]</code> enna?', why: 'Comprehension if-a pass pannura m-a mattum vechukkum: 60, 90. Values-a dhaan vechukkum, True/False illa.', hint: 'Naalula edhu kuraindhadhu 50?' } } },

  { k: 'New word', t: 'Dictionaries: counting classes, the pattern of every ML program', b: `
    ${wordBox('Dictionary (dict)', 'A table of <b>key → value</b> pairs. You look up a value by its key, not by a number: <code>counts["Yes"]</code>.', `A function from a finite set of keys to values; for counting, ${T(R`c \mapsto n_c = \#\{i : y_i = c\}`)}.`, 'Naive Bayes, ID3, k-NN voting and the confusion matrix all start with "count how many of each class": a dict of counts.', { plain: '<b>Key → value</b> jodigal irukura table. Value-a number vechu illa, key vechu edukkalaam: <code>counts["Yes"]</code>.', ml: 'Naive Bayes, ID3, k-NN voting, confusion matrix — ellame "ovvoru class-um evlo" nu ennuradhula dhaan start aagum: counts dict.' })}
    <div class="cols"><div><pre class="cb">${PY_COUNT}

labels = ["Yes", "No", "Yes", "Yes", "No"]
print(count_labels(labels))
# {'Yes': 3, 'No': 2}</pre></div>
    <div><table class="t"><tr><th>${L2s('label seen', 'paatha label')}</th><th>${L2s('dict after', 'appuram dict')}</th></tr>
      <tr><td>—</td><td><code>{}</code></td></tr><tr><td>Yes</td><td><code>{'Yes': 1}</code></td></tr><tr><td>No</td><td><code>{'Yes': 1, 'No': 1}</code></td></tr>
      <tr><td>Yes</td><td><code>{'Yes': 2, 'No': 1}</code></td></tr><tr><td>Yes</td><td><code>{'Yes': 3, 'No': 1}</code></td></tr><tr><td>No</td><td><code>{'Yes': 3, 'No': 2}</code></td></tr></table>
    <p>${L2s('Short form of the if / else: <code>counts[y] = counts.get(y, 0) + 1</code>. Loop over a dict: <code>for c, n in counts.items():</code>', 'if / else-oda short form: <code>counts[y] = counts.get(y, 0) + 1</code>. Dict mela loop: <code>for c, n in counts.items():</code>')}</p></div></div>
    <div class="remember">${L2s('<b>Proportion of a class</b> = its count ÷ the total: for the 14 Play Tennis labels, counts = {"No": 5, "Yes": 9}, so p(Yes) = 9/14 = 0.643. This one number is the start of entropy, Gini and Naive Bayes.', '<b>Oru class-oda pangu</b> = adhoda count ÷ mottham: 14 Play Tennis labels-ku counts = {"No": 5, "Yes": 9}, so p(Yes) = 9/14 = 0.643. Indha oru number dhaan entropy, Gini, Naive Bayes-oda start.')}</div>`,
    help: { say: 'Make an empty dict. For each label: if it is already a key, add 1; if not, start it at 1. At the end every class has its count, and count ÷ total is its proportion.',
      words: [['key', L2s('the name you look up ("Yes")', 'thedura peru ("Yes")')], ['value', L2s('what is stored under it (3)', 'adhukku keezha store aanadhu (3)')], ['get(k, 0)', L2s('the value of k, or 0 if k is missing', 'k-oda value, illa k illa-na 0')]],
      steps: [['Start empty.', R`\{\}`], ['First time a class is seen: set it to 1.', R`\{\text{Yes}: 1\}`], ['Seen again: add 1.', R`\{\text{Yes}: 2, \text{No}: 1\}`], ['After all 5 labels.', R`\{\text{Yes}: 3, \text{No}: 2\},\ 3 + 2 = 5 = n`], ['Proportion of Yes.', R`p_{\text{Yes}} = \tfrac{3}{5} = 0.6`]],
      answer: '{"Yes": 3, "No": 2}; the counts add up to n = 5; p(Yes) = 0.6.',
      tg: { say: 'Empty dict. Ovvoru label-kkum: already key-aa irundhaa 1 add; illa-na 1-la start. Mudivula ovvoru class-kkum count, count ÷ mottham = pangu.',
        steps: ['Empty-aa start.', 'Oru class first thadava: 1 vai.', 'Thirumba vandhaa: 1 add.', '5 labels-um mudinjadhum.', 'Yes pangu.'],
        answer: '{"Yes": 3, "No": 2}; counts add panna n = 5; p(Yes) = 0.6.' } },
    check: { q: 'Without the <code>if y in counts</code> test, <code>counts[y] = counts[y] + 1</code> on an empty dict gives…', opts: ['0', 'KeyError', '1'], ans: 1,
      why: 'Reading counts[y] for a key that is not there yet raises KeyError. Either test with if/else, or use counts.get(y, 0) + 1.', hint: 'Can Python read a key that does not exist?',
      tg: { q: '<code>if y in counts</code> test illaama, empty dict-la <code>counts[y] = counts[y] + 1</code>…', why: 'Innum illaadha key-ku counts[y] padichaa KeyError. if/else test pannunga, illa counts.get(y, 0) + 1 use pannunga.', hint: 'Illaadha key-a Python padikka mudiyumaa?' } } },

  { k: 'Watch out', t: 'Common mistakes (and the error message you will see)', b: `
    <table class="t"><tr><th>Mistake</th><th>Code</th><th>What happens</th><th>Fix</th></tr>
      <tr><td><b>Indentation</b></td><td><code>for m in marks:<br>total = total + m</code></td><td><code>IndentationError: expected an indented block</code></td><td>4 spaces inside every block</td></tr>
      <tr><td><b>Off-by-one</b></td><td><code>for i in range(1, len(a)):</code></td><td>no error, but a[0] is skipped: sum 628 instead of 706</td><td><code>range(len(a))</code> or <code>for x in a</code></td></tr>
      <tr><td><b>Index past the end</b></td><td><code>a[len(a)]</code></td><td><code>IndexError: list index out of range</code></td><td>last index is <code>len(a) - 1</code> or <code>a[-1]</code></td></tr>
      <tr><td><b>Floor vs true division</b></td><td><code>706 // 10</code></td><td>70 instead of 70.6 (silent!)</td><td>use <code>/</code> for means and proportions</td></tr>
      <tr><td><b>Text from input()</b></td><td><code>input() + 5</code></td><td><code>TypeError: can only concatenate str …</code></td><td><code>int(input()) + 5</code></td></tr>
      <tr><td><b>= vs ==</b></td><td><code>if y = "Yes":</code></td><td><code>SyntaxError</code></td><td><code>==</code> compares, <code>=</code> assigns</td></tr>
      <tr><td><b>Missing key</b></td><td><code>counts[y] += 1</code> on {}</td><td><code>KeyError: 'Yes'</code></td><td><code>counts.get(y, 0) + 1</code></td></tr>
      <tr><td><b>and / or on arrays</b></td><td><code>(x > 40) and (x &lt; 80)</code></td><td><code>ValueError: truth value … ambiguous</code></td><td><code>(x > 40) &amp; (x &lt; 80)</code></td></tr></table>
    <div class="warn"><b>The worst bugs give no error:</b> off-by-one and <code>//</code> run happily and print a wrong number. Always check one answer by hand (the mean of 3 numbers) before trusting the program.</div>`,
    tb: `
    <table class="t"><tr><th>Thappu</th><th>Code</th><th>Enna aagum</th><th>Fix</th></tr>
      <tr><td><b>Indentation</b></td><td><code>for m in marks:<br>total = total + m</code></td><td><code>IndentationError: expected an indented block</code></td><td>ovvoru block-kullayum 4 spaces</td></tr>
      <tr><td><b>Off-by-one</b></td><td><code>for i in range(1, len(a)):</code></td><td>error illa, aana a[0] skip: 706-ku badhila sum 628</td><td><code>range(len(a))</code> illa <code>for x in a</code></td></tr>
      <tr><td><b>Kadaisi-ku appuram index</b></td><td><code>a[len(a)]</code></td><td><code>IndexError: list index out of range</code></td><td>kadaisi index <code>len(a) - 1</code> illa <code>a[-1]</code></td></tr>
      <tr><td><b>Floor vs true division</b></td><td><code>706 // 10</code></td><td>70.6-ku badhila 70 (amaidhiyaa!)</td><td>means, proportions-ku <code>/</code></td></tr>
      <tr><td><b>input()-la text</b></td><td><code>input() + 5</code></td><td><code>TypeError: can only concatenate str …</code></td><td><code>int(input()) + 5</code></td></tr>
      <tr><td><b>= vs ==</b></td><td><code>if y = "Yes":</code></td><td><code>SyntaxError</code></td><td><code>==</code> compare, <code>=</code> assign</td></tr>
      <tr><td><b>Key illa</b></td><td>{}-la <code>counts[y] += 1</code></td><td><code>KeyError: 'Yes'</code></td><td><code>counts.get(y, 0) + 1</code></td></tr>
      <tr><td><b>Arrays-la and / or</b></td><td><code>(x > 40) and (x &lt; 80)</code></td><td><code>ValueError: truth value … ambiguous</code></td><td><code>(x > 40) &amp; (x &lt; 80)</code></td></tr></table>
    <div class="warn"><b>Mosamaana bugs error-e kudukkaadhu:</b> off-by-one-um <code>//</code>-um santhoshamaa run aagi thappaana number print pannum. Program-a nambradhukku munnaadi oru answer-a kaila check pannunga (3 numbers mean).</div>`,
    help: { say: 'Loud errors (IndentationError, IndexError, KeyError, TypeError) stop the program and tell you the line. Silent errors (off-by-one, //) give a wrong number. Check a small case by hand.',
      steps: [['Correct sum of the 10 marks.', R`\sum_{i=0}^{9} x_i = 706`], ['Off-by-one: range(1, 10) skips x₀ = 78.', R`706 - 78 = 628`], ['Mean with //: the decimal is lost.', R`706 \,/\!/\, 10 = 70 \ne 70.6`], ['Error of the floor-division mean.', R`70.6 - 70 = 0.6`]],
      answer: 'range(1, n) silently drops the first item (628 instead of 706); // silently drops the decimal (70 instead of 70.6).',
      tg: { say: 'Saththamaana errors (IndentationError, IndexError, KeyError, TypeError) program-a nirutthi line-a sollum. Amaidhiyaana errors (off-by-one, //) thappaana number tharum. Chinna case-a kaila check pannunga.',
        steps: ['10 marks-oda sariyaana sum.', 'Off-by-one: range(1, 10) x₀ = 78-a skip pannum.', '//-oda mean: decimal poidum.', 'Floor-division mean-oda error.'],
        answer: 'range(1, n) first item-a amaidhiyaa vittudum (706-ku badhila 628); // decimal-a vittudum (70.6-ku badhila 70).' } },
    check: { q: 'A loop <code>for i in range(1, len(marks)):</code> adds the 10 marks (sum 706, first mark 78). What total does it print?', opts: ['706', '628', 'IndexError'], ans: 1,
      why: 'range(1, 10) gives 1 … 9, so marks[0] = 78 is never added: 706 − 78 = 628. No error message: a silent off-by-one bug.', hint: 'Which index does range(1, 10) leave out?',
      tg: { q: '<code>for i in range(1, len(marks)):</code> loop 10 marks-a add pannudhu (sum 706, first mark 78). Enna total print aagum?', why: 'range(1, 10) = 1 … 9, so marks[0] = 78 add aagave aagaadhu: 706 − 78 = 628. Error message illa: amaidhiyaana off-by-one bug.', hint: 'range(1, 10) endha index-a vittudum?' } } },

  { k: 'New word', t: 'NumPy arrays: why, and how to make them', b: `
    <div class="cols"><div><p><b>Why not just lists?</b></p>
    <ul class="pts"><li><b>Maths on the whole array:</b> <code>marks + 5</code> adds 5 to every mark. With a list, <code>[78, 45] + 5</code> is a TypeError and <code>[78, 45] * 2</code> repeats the list!</li>
    <li><b>Speed:</b> the loop runs inside NumPy (written in C), often 50–100× faster than a Python loop on a million numbers.</li>
    <li><b>Grids:</b> a table of 60 students × 5 subjects is one 2-D array with a <b>shape</b> (60, 5).</li>
    <li>Every ML library (pandas, scikit-learn, PyTorch) takes NumPy arrays.</li></ul></div>
    <div><pre class="cb">import numpy as np
x = np.array([78, 45, 92, 66])
print(x + 5)        # [83 50 97 71]
print(x * 2)        # [156  90 184 132]
print(x.shape, x.dtype)   # (4,) int64 (int32 on some systems)
M = np.array([[78, 65, 90],
              [45, 52, 60]])
print(M.shape)      # (2, 3)  2 rows, 3 columns
print(np.arange(0, 10, 2))   # [0 2 4 6 8]
print(np.linspace(0, 1, 5))  # [0.   0.25 0.5  0.75 1.  ]
print(np.zeros((2, 3)))      # 2×3 of 0.</pre></div></div>
    <table class="t"><tr><th>Maker</th><th>Meaning</th><th>Like</th></tr>
      <tr><td><code>np.array(list)</code></td><td>array from a Python list</td><td>—</td></tr>
      <tr><td><code>np.arange(a, b, step)</code></td><td>a, a+step, … <b>stopping before b</b></td><td><code>range</code></td></tr>
      <tr><td><code>np.linspace(a, b, n)</code></td><td>n equally spaced points <b>including</b> b</td><td>x-axis of a graph</td></tr>
      <tr><td><code>np.zeros(shape)</code>, <code>np.ones(shape)</code></td><td>filled with 0.0 / 1.0</td><td>starting accumulators</td></tr></table>
    <div class="remember"><b>dtype:</b> all elements of an array have <b>one</b> type (int64, float64, bool, &lt;U3 for short text). Mixing <code>np.array([1, 2.5])</code> makes everything float.</div>`,
    tb: `
    <div class="cols"><div><p><b>Lists podhaadhaa? Yen arrays?</b></p>
    <ul class="pts"><li><b>Mottha array mela maths:</b> <code>marks + 5</code> ovvoru mark-kkum 5 serkkum. List-la <code>[78, 45] + 5</code> TypeError, <code>[78, 45] * 2</code> list-a repeat pannum!</li>
    <li><b>Speed:</b> loop NumPy-kulla (C-la ezhudhunadhu) odum; 10 lakh numbers-la Python loop-a vida 50–100× fast.</li>
    <li><b>Grids:</b> 60 students × 5 subjects table = <b>shape</b> (60, 5) irukura oru 2-D array.</li>
    <li>Ella ML library-um (pandas, scikit-learn, PyTorch) NumPy arrays dhaan edukkum.</li></ul></div>
    <div><pre class="cb">import numpy as np
x = np.array([78, 45, 92, 66])
print(x + 5)        # [83 50 97 71]
print(x * 2)        # [156  90 184 132]
print(x.shape, x.dtype)   # (4,) int64 (int32 on some systems)
M = np.array([[78, 65, 90],
              [45, 52, 60]])
print(M.shape)      # (2, 3)  2 rows, 3 columns
print(np.arange(0, 10, 2))   # [0 2 4 6 8]
print(np.linspace(0, 1, 5))  # [0.   0.25 0.5  0.75 1.  ]
print(np.zeros((2, 3)))      # 2×3 of 0.</pre></div></div>
    <table class="t"><tr><th>Maker</th><th>Artham</th><th>Edhu maadhiri</th></tr>
      <tr><td><code>np.array(list)</code></td><td>Python list-la irundhu array</td><td>—</td></tr>
      <tr><td><code>np.arange(a, b, step)</code></td><td>a, a+step, … <b>b-ku munnaadi nikkum</b></td><td><code>range</code></td></tr>
      <tr><td><code>np.linspace(a, b, n)</code></td><td>sama idaiveli n points, b-<b>yum serththu</b></td><td>graph x-axis</td></tr>
      <tr><td><code>np.zeros(shape)</code>, <code>np.ones(shape)</code></td><td>0.0 / 1.0-aal fill</td><td>accumulators start</td></tr></table>
    <div class="remember"><b>dtype:</b> array-oda ella elements-kkum <b>ore</b> type (int64, float64, bool, chinna text-ku &lt;U3). <code>np.array([1, 2.5])</code> maadhiri mix panna ellame float aagum.</div>`,
    help: { say: 'A NumPy array is a block of numbers of one type with a shape. Arithmetic works element by element on the whole array, so most loops disappear.',
      words: [['shape', L2s('(rows, columns); (4,) for a 1-D array of 4', '(rows, columns); 4 elements 1-D array-ku (4,)')], ['dtype', L2s('the one type of every element', 'ovvoru element-oda ore type')], ['element-wise', L2s('the operation is done on each element separately', 'ovvoru element-layum thani thaniyaa operation')]],
      steps: [['Add 5 to each of the 4 marks.', R`[78, 45, 92, 66] + 5 = [83, 50, 97, 71]`], ['Shape of a 2 × 3 grid.', R`\texttt{M.shape} = (2, 3),\ 2 \times 3 = 6 \text{ elements}`], ['arange stops before b.', R`\texttt{arange(0, 10, 2)} = [0, 2, 4, 6, 8] \ (5 \text{ values})`], ['linspace includes b; the gap is (b − a)/(n − 1).', R`\tfrac{1 - 0}{5 - 1} = 0.25 \Rightarrow [0, 0.25, 0.5, 0.75, 1]`]],
      answer: 'x + 5 = [83 50 97 71]; M.shape = (2, 3); arange(0, 10, 2) has 5 values; linspace(0, 1, 5) steps by 0.25.',
      tg: { say: 'NumPy array = ore type numbers block, oru shape-oda. Arithmetic mottha array-la element by element work aagum, so neraiya loops thevai illa.',
        steps: ['4 marks ovvonnukkum 5 add.', '2 × 3 grid-oda shape.', 'arange b-ku munnaadi nikkum.', 'linspace b-yum serkkum; idaiveli (b − a)/(n − 1).'],
        answer: 'x + 5 = [83 50 97 71]; M.shape = (2, 3); arange(0, 10, 2)-la 5 values; linspace(0, 1, 5) 0.25 step.' } },
    check: { q: 'What does <code>np.linspace(0, 10, 6)</code> give?', opts: ['[0 2 4 6 8]', '[ 0.  2.  4.  6.  8. 10.]', '[0 1 2 3 4 5]'], ans: 1,
      why: 'linspace gives 6 equally spaced points <b>including</b> both ends: gap = (10 − 0)/(6 − 1) = 2, so 0, 2, 4, 6, 8, 10 (as floats).', hint: 'linspace includes the end point; the gap is (b − a)/(n − 1).',
      tg: { q: '<code>np.linspace(0, 10, 6)</code> enna tharum?', why: 'linspace rendu ends-ayum <b>serththu</b> 6 sama idaiveli points: gap = (10 − 0)/(6 − 1) = 2, so 0, 2, 4, 6, 8, 10 (floats).', hint: 'linspace end point-a serkkum; gap (b − a)/(n − 1).' } } },

  { k: 'New word', t: 'Aggregations and axis: sum, mean, max, argmax down or across', b: `
    ${wordBox('axis', 'Which direction you <b>squash</b> a 2-D table. <code>axis=0</code>: go <b>down</b> the rows and get one answer per <b>column</b>. <code>axis=1</code>: go <b>across</b> the columns and get one answer per <b>row</b>. No axis: one answer for the whole table.', `For ${T(R`X`)} of shape ${T(R`(n, d)`)}: ${T(R`\texttt{X.mean(axis=0)}_j = \frac1n\sum_{i} X_{ij}`)} (shape ${T('(d,)')}); ${T(R`\texttt{X.mean(axis=1)}_i = \frac1d\sum_{j} X_{ij}`)} (shape ${T('(n,)')}).`, 'Rows are examples, columns are features. <code>X.mean(axis=0)</code> = mean of every feature (used to normalise data); <code>scores.argmax(axis=1)</code> = predicted class for every example.', { plain: '2-D table-a endha direction-la <b>amukkureenga</b>. <code>axis=0</code>: rows vazhiya <b>keezha</b> poi, ovvoru <b>column</b>-kkum oru answer. <code>axis=1</code>: columns vazhiya <b>kurukka</b> poi, ovvoru <b>row</b>-kkum oru answer. Axis illa-na mottha table-ku oru answer.', ml: 'Rows = examples, columns = features. <code>X.mean(axis=0)</code> = ovvoru feature-oda mean (data normalise panna); <code>scores.argmax(axis=1)</code> = ovvoru example-kkum predicted class.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('The grid: 4 students (rows) × 3 subjects (columns). Watch which cells are squashed together in each step.', 'Grid: 4 students (rows) × 3 subjects (columns). Ovvoru step-layum endha cells serndhu amukkapadudhu nu paarunga.')}</p>
    <div class="anim" data-anim="axis"></div>`,
    help: { say: 'sum, mean, max and argmax squash many numbers into fewer. argmax gives the position of the largest, not the value. With axis=0 you get one result per column; with axis=1 one result per row.',
      words: [['aggregation', L2s('many numbers → one summary number', 'neraiya numbers → oru summary number')], ['argmax', L2s('index of the largest value (first one if tied)', 'periya value-oda index (tie-na first)')], ['axis=0', L2s('down the rows → one answer per column', 'rows vazhiya keezha → column-ku oru answer')]],
      steps: [['Whole table (12 marks).', R`\texttt{M.sum()} = 859,\quad \texttt{M.mean()} = \tfrac{859}{12} = 71.583`], ['Maths column, axis=0.', R`\tfrac{78 + 45 + 92 + 66}{4} = \tfrac{281}{4} = 70.25`], ['All three columns.', R`\texttt{M.mean(axis=0)} = [70.25,\ 68.75,\ 75.75]`], ['Anu\'s row, axis=1.', R`\tfrac{78 + 65 + 90}{3} = \tfrac{233}{3} = 77.67`], ['Best student by total: row sums, then argmax.', R`[233, 157, 275, 194] \Rightarrow \arg\max = 2 \ (\text{Chitra})`]],
      answer: 'Subject means [70.25, 68.75, 75.75] (axis=0); student means [77.67, 52.33, 91.67, 64.67] (axis=1); topper = row 2, Chitra.',
      tg: { say: 'sum, mean, max, argmax neraiya numbers-a kammi numbers-aa amukkum. argmax periya value-oda position tharum, value illa. axis=0-la column-ku oru result; axis=1-la row-ku oru result.',
        steps: ['Mottha table (12 marks).', 'Maths column, axis=0.', 'Moonu columns-um.', 'Anu row, axis=1.', 'Total-la best student: row sums, appuram argmax.'],
        answer: 'Subject means [70.25, 68.75, 75.75] (axis=0); student means [77.67, 52.33, 91.67, 64.67] (axis=1); topper = row 2, Chitra.' } },
    check: { q: '<code>M</code> has shape (4, 3): 4 students × 3 subjects. What is the shape of <code>M.mean(axis=0)</code>?', opts: ['(4,)', '(3,)', '(4, 3)'], ans: 1,
      why: 'axis=0 squashes the 4 rows together, leaving one mean per column: 3 subjects → shape (3,). The axis you name is the one that disappears.', hint: 'The axis you give is the one that vanishes.',
      tg: { q: '<code>M</code> shape (4, 3): 4 students × 3 subjects. <code>M.mean(axis=0)</code>-oda shape enna?', why: 'axis=0 4 rows-ayum serththu amukkum, column-ku oru mean meedhi: 3 subjects → shape (3,). Neenga sollura axis dhaan kaanaama pogum.', hint: 'Kudukkura axis dhaan maraiyum.' } } },

  { k: 'New word', t: 'Boolean masks: filter rows by a condition (a tree split!)', b: `
    ${wordBox('Boolean mask', 'A True / False array made by a condition, one value per element. Put it inside the brackets and you keep only the True elements: <code>x[x >= 50]</code>.', `The mask is the indicator ${T(R`m_i = [x_i \ge t] \in \{0, 1\}`)}. Then ${T(R`\sum_i m_i = |\{i : x_i \ge t\}|`)} (a count) and ${T(R`\frac1n\sum_i m_i`)} = the proportion.`, 'A decision-tree question ("age ≥ 45?") is a mask: <code>X[mask]</code> goes to the left child, <code>X[~mask]</code> to the right. Accuracy = <code>(pred == y).mean()</code>.', { plain: 'Oru condition-aal varra True / False array, ovvoru element-kkum oru value. Adha brackets-kulla potta True elements mattum meedhi: <code>x[x >= 50]</code>.', ml: 'Decision-tree question ("age ≥ 45?") = oru mask: <code>X[mask]</code> left child-ku, <code>X[~mask]</code> right child-ku. Accuracy = <code>(pred == y).mean()</code>.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Green box = True (kept), red box = False (dropped). <code>~mask</code> flips every value. Combine conditions with <code>&amp;</code> (and), <code>|</code> (or), each in brackets.', 'Green box = True (vechukkum), red box = False (vittudum). <code>~mask</code> ovvoru value-ayum thiruppum. Conditions-a <code>&amp;</code> (and), <code>|</code> (or)-aal serkkalaam, ovvonnum brackets-kulla.')}</p>
    <div class="anim" data-anim="mask"></div>`,
    help: { say: 'A comparison on an array gives a mask. Indexing with the mask keeps the True elements. Because True = 1 and False = 0, mask.sum() is a count and mask.mean() is a proportion.',
      words: [['mask', L2s('True/False array from a condition', 'condition-la irundhu True/False array')], ['~mask', L2s('NOT: flips True and False', 'NOT: True-False thiruppum')], ['&amp;, |', L2s('element-wise and / or (use brackets)', 'element-wise and / or (brackets podunga)')]],
      steps: [['Mask for x ≥ 50 on the 10 marks.', R`[1,0,1,1,1,0,1,1,1,1]`], ['Count = sum of the mask.', R`\sum m_i = 8`], ['Proportion = mean of the mask.', R`\tfrac{8}{10} = 0.8`], ['Mean of the kept marks.', R`\tfrac{78+92+66+85+71+92+58+80}{8} = \tfrac{622}{8} = 77.75`], ['The other side, x[~mask].', R`[45, 39],\ \text{mean} = 42`]],
      answer: '8 pass (0.8); the pass group averages 77.75, the fail group 42.',
      tg: { say: 'Array mela comparison = mask. Mask vechu index panna True elements meedhi. True = 1, False = 0 enbadhaal mask.sum() = count, mask.mean() = pangu.',
        steps: ['10 marks-la x ≥ 50 mask.', 'Count = mask sum.', 'Pangu = mask mean.', 'Vechukkitta marks-oda mean.', 'Innoru pakkam, x[~mask].'],
        answer: '8 pass (0.8); pass group average 77.75, fail group 42.' } },
    check: { q: '<code>x = np.array([3, 8, 5, 8, 1])</code>. What is <code>(x > 4).sum()</code>?', opts: ['3', '21', '0.6'], ans: 0,
      why: 'x > 4 → [False, True, True, True, False]. The sum counts the True values: 3. (21 would be x[x > 4].sum(), the sum of the values; 0.6 is the mean of the mask.)', hint: 'Count the elements bigger than 4.',
      tg: { q: '<code>x = np.array([3, 8, 5, 8, 1])</code>. <code>(x > 4).sum()</code> enna?', why: 'x > 4 → [False, True, True, True, False]. Sum True values-a ennum: 3. (21 = x[x > 4].sum(), values-oda sum; 0.6 = mask-oda mean.)', hint: '4-a vida periya elements-a ennunga.' } } },

  { k: 'Step 2 of the theory', t: 'np.unique, broadcasting and random numbers with a seed', b: `
    <div class="cols"><div><p><b>Count classes in one line</b> (the NumPy version of the counting dict):</p>
    <pre class="cb">y = np.array(["No", "No", "Yes", "Yes", "Yes", "No", "Yes",
              "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"])
classes, counts = np.unique(y, return_counts=True)
print(classes)        # ['No' 'Yes']   (sorted)
print(counts)         # [5 9]
print(counts / len(y))  # [0.35714286 0.64285714]
print(classes[counts.argmax()])  # Yes  (majority)</pre>
    <p><b>Random numbers you can repeat:</b> fix the <b>seed</b> and the "random" numbers are the same every run, so your results can be checked.</p>
    <pre class="cb">rng = np.random.default_rng(42)
a = rng.integers(0, 100, size=5)
rng = np.random.default_rng(42)
b = rng.integers(0, 100, size=5)
print((a == b).all())   # True</pre></div>
    <div><p><b>Broadcasting:</b> NumPy stretches a smaller array to fit a bigger one.</p>
    <pre class="cb">x = np.array([78, 45, 92, 66])
print(x - x.mean())      # [  7.75 -25.25  21.75  -4.25]
M = np.array([[78, 65, 90],
              [45, 52, 60]])
print(M - M.mean(axis=0))  # each column minus its mean
print(M / 100)           # every mark as a fraction</pre>
    <table class="t"><tr><th>shapes</th><th>works?</th></tr><tr><td>(4,) and a number</td><td>✅ number stretched to (4,)</td></tr><tr><td>(2, 3) and (3,)</td><td>✅ row copied to each of 2 rows</td></tr><tr><td>(2, 3) and (2,)</td><td>❌ ValueError: operands could not be broadcast</td></tr></table></div></div>
    <div class="remember"><b>Rule of broadcasting:</b> compare shapes from the <b>right</b>; two sizes fit if they are equal or one of them is 1 (or missing).</div>`,
    tb: `
    <div class="cols"><div><p><b>Oru line-la classes ennunga</b> (counting dict-oda NumPy version):</p>
    <pre class="cb">y = np.array(["No", "No", "Yes", "Yes", "Yes", "No", "Yes",
              "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"])
classes, counts = np.unique(y, return_counts=True)
print(classes)        # ['No' 'Yes']   (sorted)
print(counts)         # [5 9]
print(counts / len(y))  # [0.35714286 0.64285714]
print(classes[counts.argmax()])  # Yes  (majority)</pre>
    <p><b>Thirumba varra random numbers:</b> <b>seed</b>-a fix panna "random" numbers ovvoru run-layum ore maadhiri, so results-a check pannalaam.</p>
    <pre class="cb">rng = np.random.default_rng(42)
a = rng.integers(0, 100, size=5)
rng = np.random.default_rng(42)
b = rng.integers(0, 100, size=5)
print((a == b).all())   # True</pre></div>
    <div><p><b>Broadcasting:</b> chinna array-a periya array-ku fit aaga NumPy neettum.</p>
    <pre class="cb">x = np.array([78, 45, 92, 66])
print(x - x.mean())      # [  7.75 -25.25  21.75  -4.25]
M = np.array([[78, 65, 90],
              [45, 52, 60]])
print(M - M.mean(axis=0))  # ovvoru column minus adhoda mean
print(M / 100)           # ovvoru mark-um fraction-aa</pre>
    <table class="t"><tr><th>shapes</th><th>work aagumaa?</th></tr><tr><td>(4,) and oru number</td><td>✅ number (4,)-ku neelum</td></tr><tr><td>(2, 3) and (3,)</td><td>✅ row 2 rows-kkum copy</td></tr><tr><td>(2, 3) and (2,)</td><td>❌ ValueError: operands could not be broadcast</td></tr></table></div></div>
    <div class="remember"><b>Broadcasting rule:</b> shapes-a <b>right</b>-la irundhu compare pannunga; rendu sizes equal-aa irundhaa illa onnu 1-aa (illa illaama) irundhaa fit aagum.</div>`,
    help: { say: 'np.unique with return_counts gives the sorted classes and their counts in one call; divide by n for proportions and argmax for the majority. Broadcasting lets a single number or a row act on a whole array. A seed makes random numbers repeatable.',
      words: [['np.unique', L2s('sorted distinct values (+ counts)', 'sort aana distinct values (+ counts)')], ['broadcasting', L2s('stretching a smaller shape to match', 'chinna shape-a match aaga neettuvadhu')], ['seed', L2s('starting number of the random generator', 'random generator-oda start number')]],
      steps: [['Counts of the 14 labels.', R`\text{No}: 5,\ \text{Yes}: 9`], ['Proportions.', R`\tfrac{5}{14} = 0.357,\quad \tfrac{9}{14} = 0.643`], ['Majority = class at argmax of counts.', R`\arg\max [5, 9] = 1 \Rightarrow \text{Yes}`], ['Broadcast a mean: mean of [78, 45, 92, 66].', R`\tfrac{281}{4} = 70.25,\ \ 78 - 70.25 = 7.75`], ['Shapes (2, 3) and (3,): compare from the right, 3 = 3, then the missing size is stretched to 2.', R`(2, 3) \oplus (3,) \to (2, 3)`]],
      answer: 'counts [5 9], proportions [0.357 0.643], majority Yes; x − x.mean() = [7.75, −25.25, 21.75, −4.25].',
      tg: { say: 'return_counts-oda np.unique sort aana classes-um counts-um ore call-la tharum; pangu-ku n-aal divide, majority-ku argmax. Broadcasting oru number-um oru row-um mottha array-la work aaga vidum. Seed random numbers-a thirumba vara vaikkum.',
        steps: ['14 labels counts.', 'Pangugal.', 'Majority = counts argmax-la irukura class.', 'Mean-a broadcast: [78, 45, 92, 66]-oda mean.', 'Shapes (2, 3), (3,): right-la irundhu compare, 3 = 3, illaadha size 2-ku neelum.'],
        answer: 'counts [5 9], pangugal [0.357 0.643], majority Yes; x − x.mean() = [7.75, −25.25, 21.75, −4.25].' } },
    check: { q: 'Which pair of shapes <b>cannot</b> be broadcast together?', opts: ['(5, 3) and (3,)', '(5, 3) and (5,)', '(5, 3) and a single number'], ans: 1,
      why: 'Compare from the right: 3 vs 5 are different and neither is 1, so (5, 3) and (5,) fail. To subtract a per-row value use shape (5, 1).', hint: 'Line the shapes up on the right side.',
      tg: { q: 'Endha shapes jodi broadcast aagaadhu?', why: 'Right-la irundhu compare: 3 vs 5 vera, rendum 1 illa, so (5, 3), (5,) fail. Row-wise value subtract panna shape (5, 1) use pannunga.', hint: 'Shapes-a right pakkam align pannunga.' } } },

  { k: 'Worked example', t: 'The teacher\'s register: by hand, in Python, in NumPy', b: `
    ${MARKS_TABLE}
    <table class="t"><tr><th>Question</th><th>By hand</th><th>Plain Python</th><th>NumPy (<code>x = np.array(marks)</code>)</th></tr>
      <tr><td>How many?</td><td>count: 10</td><td><code>len(marks)</code></td><td><code>x.size</code></td></tr>
      <tr><td>Total</td><td>78 + 45 + … + 80 = 706</td><td><code>sum(marks)</code></td><td><code>x.sum()</code></td></tr>
      <tr><td>Average</td><td>706 ÷ 10 = 70.6</td><td><code>sum(marks) / len(marks)</code></td><td><code>x.mean()</code></td></tr>
      <tr><td>Top mark</td><td>92</td><td><code>max(marks)</code></td><td><code>x.max()</code></td></tr>
      <tr><td>Who is first?</td><td>index 2 → Chitra</td><td><code>marks.index(max(marks))</code></td><td><code>x.argmax()</code> → 2</td></tr>
      <tr><td>All toppers</td><td>Chitra, Hema</td><td><code>[n for n, m in zip(NAMES, marks) if m == 92]</code></td><td><code>np.array(NAMES)[x == x.max()]</code></td></tr>
      <tr><td>Passed</td><td>8 (45, 39 fail)</td><td><code>len([m for m in marks if m >= 50])</code></td><td><code>(x >= 50).sum()</code></td></tr>
      <tr><td>Pass proportion</td><td>8 ÷ 10 = 0.8</td><td>count / len</td><td><code>(x >= 50).mean()</code></td></tr>
      <tr><td>Average of passed</td><td>622 ÷ 8 = 77.75</td><td>sum / len of the filtered list</td><td><code>x[x >= 50].mean()</code></td></tr></table>`,
    tb: `
    ${MARKS_TABLE}
    <table class="t"><tr><th>Kelvi</th><th>Kaila</th><th>Plain Python</th><th>NumPy (<code>x = np.array(marks)</code>)</th></tr>
      <tr><td>Evlo per?</td><td>enni: 10</td><td><code>len(marks)</code></td><td><code>x.size</code></td></tr>
      <tr><td>Mottham</td><td>78 + 45 + … + 80 = 706</td><td><code>sum(marks)</code></td><td><code>x.sum()</code></td></tr>
      <tr><td>Average</td><td>706 ÷ 10 = 70.6</td><td><code>sum(marks) / len(marks)</code></td><td><code>x.mean()</code></td></tr>
      <tr><td>Top mark</td><td>92</td><td><code>max(marks)</code></td><td><code>x.max()</code></td></tr>
      <tr><td>Yaar first?</td><td>index 2 → Chitra</td><td><code>marks.index(max(marks))</code></td><td><code>x.argmax()</code> → 2</td></tr>
      <tr><td>Ella toppers</td><td>Chitra, Hema</td><td><code>[n for n, m in zip(NAMES, marks) if m == 92]</code></td><td><code>np.array(NAMES)[x == x.max()]</code></td></tr>
      <tr><td>Pass</td><td>8 (45, 39 fail)</td><td><code>len([m for m in marks if m >= 50])</code></td><td><code>(x >= 50).sum()</code></td></tr>
      <tr><td>Pass pangu</td><td>8 ÷ 10 = 0.8</td><td>count / len</td><td><code>(x >= 50).mean()</code></td></tr>
      <tr><td>Pass aanavanga average</td><td>622 ÷ 8 = 77.75</td><td>filter panna list-oda sum / len</td><td><code>x[x >= 50].mean()</code></td></tr></table>`,
    help: { say: 'Do the teacher\'s jobs once by hand, then see that each one is a single Python or NumPy expression. argmax returns the first index of the largest value, so a tie needs a mask to find everyone.',
      formula: [[R`\bar{x} = \frac{1}{n}\sum x_i,\qquad p = \frac{1}{n}\sum_i [x_i \ge 50]`, L2s('mean and pass proportion', 'mean, pass pangu')]],
      steps: [['Total.', R`78+45+92+66+85+39+71+92+58+80 = 706`], ['Mean.', R`\tfrac{706}{10} = 70.6`], ['Largest value and its first index.', R`\max = 92,\ \arg\max = 2`], ['Everyone with 92 (the mask x == 92).', R`\{2, 7\} \to \text{Chitra, Hema}`], ['Pass count and proportion.', R`8,\ \tfrac{8}{10} = 0.8`], ['Mean of the passed marks.', R`\tfrac{706 - 45 - 39}{8} = \tfrac{622}{8} = 77.75`]],
      answer: 'n = 10, total 706, mean 70.6, max 92 at index 2 (Chitra; Hema ties at index 7), 8 passed (0.8), passed mean 77.75.',
      tg: { say: 'Teacher velaigala oru thadava kaila pannunga, appuram ovvonnum oru Python illa NumPy expression nu paarunga. argmax periya value-oda first index-a dhaan tharum, so tie-la ellaraiyum kandupidikka mask venum.',
        steps: ['Mottham.', 'Mean.', 'Periya value-um adhoda first index-um.', '92 vaangina ellarum (mask x == 92).', 'Pass count, pangu.', 'Pass marks-oda mean.'],
        answer: 'n = 10, mottham 706, mean 70.6, max 92 index 2-la (Chitra; Hema index 7-la tie), 8 pass (0.8), pass mean 77.75.' } },
    check: { q: 'Two students have the top mark 92 (index 2 and index 7). What does <code>x.argmax()</code> return?', opts: ['2', '7', '[2, 7]'], ans: 0,
      why: 'argmax returns only the <b>first</b> index of the maximum. To get every topper use a mask: np.where(x == x.max()) or NAMES[x == x.max()].', hint: 'argmax returns one number.',
      tg: { q: 'Rendu students-ku top mark 92 (index 2, index 7). <code>x.argmax()</code> enna return pannum?', why: 'argmax maximum-oda <b>first</b> index-a mattum tharum. Ella toppers-um venumna mask: np.where(x == x.max()) illa NAMES[x == x.max()].', hint: 'argmax oru number dhaan tharum.' } } },

  { k: 'Worked example', t: 'The ML version: count classes, find a proportion, split by a condition', b: `
    <p class="big">${L2s('A diabetes camp records the <b>age</b> and the <b>label</b> (diabetic? Yes / No) of 12 people. Is "age ≥ 45?" a good question to ask?', 'Oru diabetes camp 12 per-oda <b>age</b>-um <b>label</b>-um (diabetic? Yes / No) record pannudhu. "age ≥ 45?" nalla question-aa?')}</p>
    <table class="t mini"><tr><th>age</th>${AGES.map(a => `<td${a >= 45 ? ' style="background:#e6f4f1"' : ''}>${a}</td>`).join('')}</tr><tr><th>label</th>${DIAB.map(d => `<td><b style="color:${d === 'Yes' ? 'var(--red)' : 'var(--acc)'}">${d}</b></td>`).join('')}</tr></table>
    <div class="cols"><div><pre class="cb">import numpy as np
age = np.array([25, 52, 47, 33, 61, 29, 55, 40, 68, 36, 58, 44])
y = np.array(["No", "Yes", "Yes", "No", "Yes", "No",
              "Yes", "No", "Yes", "No", "No", "Yes"])
print(np.unique(y, return_counts=True))  # No 6, Yes 6
mask = age >= 45
left, right = y[mask], y[~mask]
print(len(left), (left == "Yes").mean())   # 6 0.833...
print(len(right), (right == "Yes").mean()) # 6 0.166...</pre></div>
    <div><table class="t"><tr><th>${L2s('group', 'group')}</th><th>n</th><th>Yes</th><th>No</th><th>p(Yes)</th></tr>
      <tr><td>${L2s('all', 'ellarum')}</td><td>12</td><td>6</td><td>6</td><td>0.5</td></tr>
      <tr style="background:#e6f4f1"><td>age ≥ 45 (<code>mask</code>)</td><td>6</td><td>5</td><td>1</td><td>0.833</td></tr>
      <tr><td>age &lt; 45 (<code>~mask</code>)</td><td>6</td><td>1</td><td>5</td><td>0.167</td></tr></table>
      <div class="tree" style="margin-top:8px"><div class="tnode">age ≥ 45?</div><div class="tkids"><div class="tbranch"><span class="elab">True</span><div class="tnode leaf yes">5 Yes · 1 No</div></div><div class="tbranch"><span class="elab">False</span><div class="tnode leaf no">1 Yes · 5 No</div></div></div></div></div></div>
    <div class="remember">${L2s('Before the split it is 50–50 (a coin toss). After the split each side is mostly one class (0.833 and 0.167). <b>A mask is a tree question</b>; counting with <code>np.unique</code> on each side is exactly what ID3 and CART do in Unit I.', 'Split-ku munnaadi 50–50 (coin toss). Split-ku appuram ovvoru pakkamum perumbaalum oru class (0.833, 0.167). <b>Mask = tree question</b>; ovvoru pakkamum <code>np.unique</code>-aal ennuradhu dhaan Unit I-la ID3, CART pannuradhu.')}</div>`,
    help: { say: 'Count the classes of all 12, make the mask age ≥ 45, and count the classes on each side. A good question makes each side purer than the whole.',
      steps: [['All 12 people.', R`\text{Yes} = 6,\ \text{No} = 6,\ p(\text{Yes}) = 0.5`], ['The mask picks the 6 people aged 45 or more.', R`52, 47, 61, 55, 68, 58`], ['Left side (mask True): 5 Yes, 1 No.', R`p(\text{Yes}) = \tfrac56 = 0.833`], ['Right side (mask False): 25, 33, 29, 40, 36, 44 → 1 Yes, 5 No.', R`p(\text{Yes}) = \tfrac16 = 0.167`], ['Check: the two sides add back to the whole.', R`6 + 6 = 12,\quad 5 + 1 = 6 \text{ Yes}`]],
      answer: 'age ≥ 45 splits [6 Yes, 6 No] into [5, 1] and [1, 5]: a useful question.',
      tg: { say: '12 perukkum classes ennunga, age ≥ 45 mask podunga, ovvoru pakkamum classes ennunga. Nalla question ovvoru pakkathaiyum mottha group-a vida pure aakkum.',
        steps: ['Ella 12 perum.', 'Mask 45 illa adhukku mela irukura 6 per-a edukkum.', 'Left side (mask True): 5 Yes, 1 No.', 'Right side (mask False): 25, 33, 29, 40, 36, 44 → 1 Yes, 5 No.', 'Check: rendu pakkamum serndhaa mottham.'],
        answer: 'age ≥ 45 [6 Yes, 6 No]-a [5, 1], [1, 5]-aa pirikkudhu: useful question.' } },
    check: { q: 'In the left group <code>left = y[age >= 45]</code> there are 5 "Yes" out of 6. What does <code>(left == "Yes").mean()</code> give?', opts: ['5', '0.833', '0.5'], ans: 1,
      why: 'left == "Yes" is a mask of 6 values with 5 True; its mean is 5/6 = 0.833, the proportion of Yes on that side.', hint: 'mean of a mask = count ÷ size.',
      tg: { q: 'Left group <code>left = y[age >= 45]</code>-la 6-la 5 "Yes". <code>(left == "Yes").mean()</code> enna?', why: 'left == "Yes" 6 values mask, 5 True; mean = 5/6 = 0.833, andha pakkam Yes pangu.', hint: 'Mask mean = count ÷ size.' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Trace count_labels line by line', b: `
    <p>${L2s('The key function of this topic: count every class with a dict, then divide by n for a proportion. Follow <code>y</code>, the <code>if</code> test and the dict at each step. Every number on the right says where it came from.', 'Indha topic-oda mukkiyamaana function: dict-aal ovvoru class-ayum enni, n-aal divide panni pangu. Ovvoru step-layum <code>y</code>, <code>if</code> test, dict-a follow pannunga. Right-la ovvoru number-um enga irundhu vandhuchu nu sollum.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The loop visits the 5 labels. A new class is set to 1, a seen class gets +1. After the loop the dict holds the counts; dividing one count by len(labels) gives its proportion.',
      steps: [['counts = {}', R`\{\}`], ['y = "Yes" (new) → 1', R`\{\text{Yes}: 1\}`], ['y = "No" (new) → 1', R`\{\text{Yes}: 1, \text{No}: 1\}`], ['y = "Yes", "Yes" (seen) → +1, +1', R`\{\text{Yes}: 3, \text{No}: 1\}`], ['y = "No" (seen) → +1', R`\{\text{Yes}: 3, \text{No}: 2\}`], ['p_yes = c["Yes"] / len(labels)', R`\tfrac35 = 0.6`]],
      answer: 'Printed: {\'Yes\': 3, \'No\': 2} 0.6',
      tg: { say: 'Loop 5 labels-ayum paakkum. Pudhu class-ku 1, munnaadi paatha class-ku +1. Loop mudinjadhum dict-la counts; oru count-a len(labels)-aal divide panna pangu.',
        steps: ['counts = {}', 'y = "Yes" (pudhusu) → 1', 'y = "No" (pudhusu) → 1', 'y = "Yes", "Yes" (paathadhu) → +1, +1', 'y = "No" (paathadhu) → +1', 'p_yes = c["Yes"] / len(labels)'],
        answer: 'Print aanadhu: {\'Yes\': 3, \'No\': 2} 0.6' } } },
];

/* ---------- animations ---------- */
const ANIMS = {
  /* NEW WORD: list. index, negative index, slice, append, len on the marks list */
  listindex(el){
    const code = ['marks = [78, 45, 92, 66, 85, 39, 71, 92, 58, 80]', 'print(len(marks))', 'print(marks[0])', 'print(marks[2])', 'print(marks[-1])', 'print(marks[2:5])', 'print(marks[:3])', 'marks.append(88)', 'print(len(marks))'].map(escH);
    const A = MARKS, B = MARKS.concat([88]);
    const pic = (arr, o, out) => `${boxes(arr, Object.assign({ name: 'marks', neg: true }, o))}${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const r = (a, b) => Array.from({ length: b - a }, (_, i) => a + i);
    const frames = [
      { on: 0, pic: pic(A, {}), vars: [lv('marks', L2s('a list of 10 marks', '10 marks list'), '[78, 45, …, 80]', L2s('written in the code', 'code-la ezhudhinadhu'), true)],
        cap: ['A list is written with square brackets. Each box has an index from <b>0</b> to <b>9</b> (and a negative index from −10 to −1).', 'List square brackets-la ezhudhuvom. Ovvoru box-kkum <b>0</b>-la irundhu <b>9</b> varaikkum index (−10-la irundhu −1 varaikkum negative index).'] },
      { on: 1, pic: pic(A, { done: r(0, 10) }, '10'), vars: [lv('len(marks)', L2s('number of items', 'items ennikkai'), '10', L2s('count the boxes', 'boxes-a ennunga'), true)],
        cap: ['<code>len</code> counts the boxes: 10. The last index is therefore 10 − 1 = 9.', '<code>len</code> boxes-a ennum: 10. Adhanaala kadaisi index 10 − 1 = 9.'] },
      { on: 2, pic: pic(A, { hi: [0] }, '78'), vars: [lv('marks[0]', L2s('first box', 'first box'), '78', L2s('index 0, like C', 'index 0, C maadhiri'), true)],
        cap: ['<code>marks[0]</code> is the <b>first</b> box (Anu, 78). Counting starts at 0, exactly as in C.', '<code>marks[0]</code> = <b>first</b> box (Anu, 78). C maadhiriye 0-la irundhu ennuvom.'] },
      { on: 3, pic: pic(A, { hi: [2] }, '92'), vars: [lv('marks[2]', L2s('third box', 'moonaavadhu box'), '92', L2s('index 2 = 3rd item', 'index 2 = 3-aavadhu item'), true)],
        cap: ['<code>marks[2]</code> is the <b>third</b> box: Chitra\'s 92. Index 2 means "skip 2 boxes".', '<code>marks[2]</code> = <b>moonaavadhu</b> box: Chitra 92. Index 2 = "2 boxes thaandu".'] },
      { on: 4, pic: pic(A, { hi: [9] }, '80'), vars: [lv('marks[-1]', L2s('last box', 'kadaisi box'), '80', 'marks[10 − 1] = marks[9]', true)],
        cap: ['A <b>negative</b> index counts from the end: −1 is the last box (80). No need to write <code>marks[len(marks) - 1]</code>.', '<b>Negative</b> index kadaisila irundhu ennum: −1 = kadaisi box (80). <code>marks[len(marks) - 1]</code> ezhudha vendaam.'] },
      { on: 5, pic: pic(A, { hi: r(2, 5), dim: [0, 1, 5, 6, 7, 8, 9] }, '[92, 66, 85]'), vars: [lv('marks[2:5]', L2s('slice: indices 2, 3, 4', 'slice: indices 2, 3, 4'), '[92, 66, 85]', L2s('stop 5 is NOT included', 'stop 5 serkkala'), true), lv('length', L2s('items in the slice', 'slice-la items'), '3', '5 − 2')],
        cap: ['A <b>slice</b> <code>[2:5]</code> starts at index 2 and stops <b>before</b> 5: boxes 2, 3, 4. Its length is 5 − 2 = 3.', '<b>Slice</b> <code>[2:5]</code> index 2-la start aagi 5-ku <b>munnaadi</b> nikkum: boxes 2, 3, 4. Length 5 − 2 = 3.'] },
      { on: 6, pic: pic(A, { hi: r(0, 3), dim: r(3, 10) }, '[78, 45, 92]'), vars: [lv('marks[:3]', L2s('the first 3 items', 'first 3 items'), '[78, 45, 92]', L2s('empty start = 0', 'start illa-na 0'), true)],
        cap: ['Leave out the start and it means 0: <code>marks[:3]</code> = the first 3 marks. <code>marks[3:]</code> would be the rest (a train / test split!).', 'Start-a vitta adhu 0: <code>marks[:3]</code> = first 3 marks. <code>marks[3:]</code> = meedhi (train / test split!).'] },
      { on: 7, pic: pic(B, { hi: [10] }), vars: [lv('marks', L2s('the list after append', 'append-ku appuram list'), '[78, …, 80, 88]', L2s('88 added at the end', 'kadaisila 88 serndhudhu'), true)],
        cap: ['<code>append(88)</code> adds a new box at the end (a late student). A C array cannot grow; a Python list can.', '<code>append(88)</code> kadaisila pudhu box serkkum (late-aa vandha student). C array valaraadhu; Python list valarum.'] },
      { on: 8, pic: pic(B, { done: r(0, 11) }, '11'), vars: [lv('len(marks)', L2s('number of items now', 'ippo items ennikkai'), '11', '10 + 1', true), lv('marks[-1]', L2s('last box now', 'ippo kadaisi box'), '88', L2s('the new item', 'pudhu item'))],
        cap: ['Now <code>len(marks)</code> is 11 and the last index is 10. Always use <code>len</code> instead of a fixed number, so the code keeps working when the data grows.', 'Ippo <code>len(marks)</code> = 11, kadaisi index 10. Fixed number-ku badhila eppovum <code>len</code> use pannunga; data valarndhaalum code work aagum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines: code }, f)), { code: true, title: 'The code', speed: 3000 });
  },

  /* NEW WORD: accumulator. total and best change at each pass of the loop */
  loopsum(el){
    const xs = [78, 45, 92, 66, 85];
    const code = ['marks = [78, 45, 92, 66, 85]', 'total = 0', 'best = marks[0]', 'for m in marks:', '    total = total + m', '    if m > best:', '        best = m', 'mean = total / len(marks)', 'print(total, mean, best)'].map(escH);
    const pic = (k, total, best, out) => `${boxes(xs, { name: 'marks', hi: k >= 0 && k < 5 ? [k] : [], done: Array.from({ length: Math.max(0, Math.min(k, 5)) }, (_, i) => i) })}<div class="pickrow"><div class="gcard on"><div class="gt">total</div><div class="smv" style="font-family:var(--mono);font-size:1.4em">${total}</div><div class="gs">${k >= 0 ? T(`0 + ${xs.slice(0, Math.min(k + (k < 5 ? 1 : 0), 5)).join(' + ')}`) : ''}</div></div><div class="gcard"><div class="gt">best</div><div class="smv" style="font-family:var(--mono);font-size:1.4em">${best}</div></div></div>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const tot = k => sum(xs.slice(0, k));
    const frames = [
      { on: 0, pic: pic(-1, '—', '—'), vars: [lv('marks', L2s('5 marks', '5 marks'), '[78, 45, 92, 66, 85]', L2s('written in the code', 'code-la'), true)], cap: ['Five marks. We want Σ (the total), the mean and the best mark.', 'Anju marks. Σ (total), mean, best mark venum.'] },
      { on: 1, pic: pic(-1, 0, '—'), vars: [lv('total', L2s('running sum (accumulator)', 'running sum (accumulator)'), '0', L2s('start of Σ', 'Σ-oda start'), true)], cap: ['The accumulator starts at <b>0</b>, like a fresh shop bill.', 'Accumulator <b>0</b>-la start, pudhu kadai bill maadhiri.'] },
      { on: 2, pic: pic(-1, 0, 78), vars: [lv('total', 'running sum', '0', ''), lv('best', L2s('largest mark so far', 'ippo varaikkum periya mark'), '78', 'marks[0]', true)], cap: ['"Best so far" starts with the first mark (not 0, in case all marks were negative).', '"Ippo varaikkum best" first mark-la start (0 illa; ella marks-um negative-aa irundhaa?).'] },
    ];
    let best = 78;
    xs.forEach((m, k) => {
      frames.push({ on: [3, 4], pic: pic(k, tot(k + 1), best), vars: [lv('m', L2s('the mark visited now', 'ippo paakkura mark'), String(m), `marks[${k}]`, true), lv('total', 'running sum', String(tot(k + 1)), `${tot(k)} + ${m}`, true), lv('best', 'largest so far', String(best), '')],
        cap: [`Pass ${k + 1}: <code>m = ${m}</code>. The total grows from ${tot(k)} to <b>${tot(k + 1)}</b>.`, `Suthu ${k + 1}: <code>m = ${m}</code>. Total ${tot(k)}-la irundhu <b>${tot(k + 1)}</b> aagudhu.`] });
      const ob = best, up = m > ob;
      if (up) best = m;
      frames.push({ on: up ? [5, 6] : 5, pic: pic(k, tot(k + 1), best), vars: [lv('m', 'the mark visited now', String(m), `marks[${k}]`), lv('m > best', L2s('is this mark bigger?', 'indha mark periyadhaa?'), up ? 'True' : 'False', `${m} > ${ob}`, true), lv('best', 'largest so far', String(best), up ? L2s('updated', 'maariduchu') : L2s('unchanged', 'maaralai'), up)],
        cap: up ? [`${m} is bigger than the old best, so <code>best = ${m}</code>.`, `${m} pazhaya best-a vida periyadhu, so <code>best = ${m}</code>.`] : [`${m} is not bigger than ${best}: the if-block is skipped.`, `${m}, ${best}-a vida periyadhu illa: if-block skip.`] });
    });
    frames.push({ on: 7, pic: pic(5, 366, 92), vars: [lv('total', 'Σ of the 5 marks', '366', '78+45+92+66+85'), lv('len(marks)', 'n', '5', ''), lv('mean', L2s('the average', 'average'), '73.2', '366 / 5 (true division)', true)], cap: ['The loop has ended (no more indentation). Mean = total / n = 366 / 5 = <b>73.2</b>. With <code>//</code> it would wrongly be 73.', 'Loop mudinjiduchu (indentation illa). Mean = total / n = 366 / 5 = <b>73.2</b>. <code>//</code> pottaa thappaa 73 varum.'] });
    frames.push({ on: 8, pic: pic(5, 366, 92, '366 73.2 92'), vars: [lv('total', 'Σ', '366', ''), lv('mean', 'average', '73.2', ''), lv('best', 'maximum', '92', 'marks[2]', true)], cap: ['Printed: 366 73.2 92. This loop is the formula ' + T(R`\bar{x} = \frac1n\sum x_i`) + ' written in Python.', 'Print: 366 73.2 92. Indha loop dhaan ' + T(R`\bar{x} = \frac1n\sum x_i`) + ' formula, Python-la.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines: code }, f)), { code: true, title: 'The code', speed: 2600 });
  },

  /* NEW WORD: axis. squash the 4 × 3 grid down (axis=0) or across (axis=1) */
  axis(el){
    const code = ['M = np.array([[78, 65, 90], [45, 52, 60], [92, 88, 95], [66, 70, 58]])', 'print(M.shape)', 'print(M.sum(), M.mean())', 'print(M.mean(axis=0))', 'print(M.mean(axis=1))', 'print(M.sum(axis=1).argmax())', 'print(M.argmax(axis=0))'].map(escH);
    const cm = colAgg(M2, mean), rm = rowAgg(M2, mean), rs = rowAgg(M2, sum);
    const out = o => `<div class="lhead">Output</div><div class="out">${o}</div>`;
    const frames = [
      { on: 0, pic: grid(M2), vars: [lv('M', L2s('4 students × 3 subjects', '4 students × 3 subjects'), L2s('a 2-D array', '2-D array'), L2s('a list of 4 rows', '4 rows-oda list'), true)], cap: ['A 2-D array is a list of rows. Row = one student (an <b>example</b>), column = one subject (a <b>feature</b>).', '2-D array = rows-oda list. Row = oru student (<b>example</b>), column = oru subject (<b>feature</b>).'] },
      { on: 1, pic: grid(M2) + out('(4, 3)'), vars: [lv('M.shape', L2s('(rows, columns)', '(rows, columns)'), '(4, 3)', L2s('4 rows, 3 columns', '4 rows, 3 columns'), true), lv('axis 0', L2s('the row direction (down)', 'row direction (keezha)'), L2s('size 4', 'size 4'), ''), lv('axis 1', L2s('the column direction (across)', 'column direction (kurukka)'), L2s('size 3', 'size 3'), '')], cap: ['<code>shape</code> = (4, 3). Axis 0 is the first number (rows, going <b>down</b>); axis 1 is the second (columns, going <b>across</b>).', '<code>shape</code> = (4, 3). Axis 0 = first number (rows, <b>keezha</b>); axis 1 = rendaavadhu (columns, <b>kurukka</b>).'] },
      { on: 2, pic: grid(M2, { cells: M2.flatMap((r, i) => r.map((_, c) => i + ',' + c)) }) + out('859 71.58333333333333'), vars: [lv('M.sum()', L2s('all 12 marks added', '12 marks-um add'), '859', '233 + 157 + 275 + 194', true), lv('M.mean()', L2s('mean of all 12', '12-oda mean'), '71.583', '859 / 12', true)], cap: ['No axis: the whole table is squashed into <b>one</b> number. Total 859, mean 859 / 12 = 71.58.', 'Axis illa: mottha table <b>oru</b> number-aa amukkapadum. Total 859, mean 859 / 12 = 71.58.'] },
    ];
    [0, 1, 2].forEach(c => frames.push({ on: 3, pic: grid(M2, { col: c, foot: cm.slice(0, c + 1).map(f2).concat([null, null, null]).slice(0, 3), footLab: 'mean ↓' }), vars: [lv(`column ${c}`, SUBJ[c], M2.map(r => r[c]).join(', '), L2s('go down the 4 rows', '4 rows keezha'), true), lv('mean', L2s(`average ${SUBJ[c]} mark`, `${SUBJ[c]} average mark`), f2(cm[c]), `${sum(M2.map(r => r[c]))} / 4`, true)],
      cap: [`<code>axis=0</code>: go <b>down</b> column ${c} (${SUBJ[c]}): (${M2.map(r => r[c]).join(' + ')}) / 4 = <b>${f2(cm[c])}</b>.`, `<code>axis=0</code>: column ${c} (${SUBJ[c]}) <b>keezha</b> ponga: (${M2.map(r => r[c]).join(' + ')}) / 4 = <b>${f2(cm[c])}</b>.`] }));
    frames.push({ on: 3, pic: grid(M2, { foot: cm.map(f2), footLab: 'mean ↓' }) + out('[70.25 68.75 75.75]'), vars: [lv('M.mean(axis=0)', L2s('one mean per subject', 'subject-ku oru mean'), '[70.25 68.75 75.75]', L2s('shape (3,): axis 0 vanished', 'shape (3,): axis 0 maraindhadhu'), true)], cap: ['Result: one number per <b>column</b>, shape (3,). The axis you name (0, the rows) is the one that disappears. Python is the easiest subject (75.75).', 'Result: <b>column</b>-ku oru number, shape (3,). Neenga sonna axis (0, rows) dhaan maraiyum. Python easy subject (75.75).'] });
    [0, 1, 2, 3].forEach(i => frames.push({ on: 4, pic: grid(M2, { row: i, side: rm.slice(0, i + 1).map(f2), sideLab: 'mean →' }), vars: [lv(`row ${i}`, STU[i], M2[i].join(', '), L2s('go across the 3 columns', '3 columns kurukka'), true), lv('mean', L2s(`${STU[i]}'s average`, `${STU[i]} average`), f2(rm[i]), `${rs[i]} / 3`, true)],
      cap: [`<code>axis=1</code>: go <b>across</b> row ${i} (${STU[i]}): ${rs[i]} / 3 = <b>${f2(rm[i])}</b>.`, `<code>axis=1</code>: row ${i} (${STU[i]}) <b>kurukka</b> ponga: ${rs[i]} / 3 = <b>${f2(rm[i])}</b>.`] }));
    frames.push({ on: 4, pic: grid(M2, { side: rm.map(f2), sideLab: 'mean →' }) + out('[77.66666667 52.33333333 91.66666667 64.66666667]'), vars: [lv('M.mean(axis=1)', L2s('one mean per student', 'student-ku oru mean'), '[77.67 52.33 91.67 64.67]', L2s('shape (4,): axis 1 vanished', 'shape (4,): axis 1 maraindhadhu'), true)], cap: ['One number per <b>row</b>, shape (4,). NumPy prints 8 decimals; round them yourself when you report.', '<b>Row</b>-ku oru number, shape (4,). NumPy 8 decimals print pannum; report-la neenga round pannunga.'] });
    frames.push({ on: 5, pic: grid(M2, { row: 2, side: rs, sideLab: 'sum →' }) + out('2'), vars: [lv('M.sum(axis=1)', L2s('total of each student', 'ovvoru student total'), '[233 157 275 194]', 'axis=1'), lv('.argmax()', L2s('position of the largest total', 'periya total-oda position'), '2', '275 is largest → row 2 = Chitra', true)], cap: ['Totals per student, then <code>argmax</code> gives the <b>position</b> of the largest: row 2, Chitra (275).', 'Student-wise totals, appuram <code>argmax</code> periya value-oda <b>position</b> tharum: row 2, Chitra (275).'] });
    frames.push({ on: 6, pic: grid(M2, { row: 2, foot: [2, 2, 2], footLab: 'argmax ↓' }) + out('[2 2 2]'), vars: [lv('M.argmax(axis=0)', L2s('topper row of each subject', 'ovvoru subject topper row'), '[2 2 2]', '92, 88, 95 are all in row 2', true)], cap: ['<code>argmax(axis=0)</code>: for each <b>column</b>, the row of its largest mark. Chitra (row 2) tops all three subjects.', '<code>argmax(axis=0)</code>: ovvoru <b>column</b>-kkum adhoda periya mark irukura row. Chitra (row 2) moonu subjects-laiyum top.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines: code }, f)), { code: true, title: 'The code', speed: 2800 });
  },

  /* NEW WORD: boolean mask. x >= 50 → True/False → filter → count and proportion → tree split */
  mask(el){
    const code = ['x = np.array([78, 45, 92, 66, 85, 39, 71, 92, 58, 80])', 'mask = x >= 50', 'print(mask)', 'print(x[mask])', 'print(mask.sum(), mask.mean())', 'print(x[~mask])', 'print(x[mask].mean(), x[~mask].mean())'].map(escH);
    const mk = MARKS.map(v => v >= 50), kept = MARKS.filter(v => v >= 50), drop = MARKS.filter(v => v < 50);
    const out = o => `<div class="lhead">Output</div><div class="out">${escH(o)}</div>`;
    const xb = (o = {}) => boxes(MARKS, Object.assign({ name: 'x' }, o));
    const mb = (o = {}) => boxes(mk.map(v => v ? 'True' : 'False'), Object.assign({ name: 'mask', col: v => TF(v === 'True') }, o));
    const split = `<div class="tree" style="margin-top:6px"><div class="tnode">x ≥ 50?</div><div class="tkids"><div class="tbranch"><span class="elab">True</span><div class="tnode leaf yes">${kept.join(' ')}</div></div><div class="tbranch"><span class="elab">False</span><div class="tnode leaf no">${drop.join(' ')}</div></div></div></div>`;
    const frames = [
      { on: 0, pic: xb(), vars: [lv('x', L2s('the 10 marks as an array', '10 marks array-aa'), 'shape (10,)', 'np.array(list)', true)], cap: ['The 10 marks as a NumPy array.', '10 marks NumPy array-aa.'] },
      { on: 1, pic: xb({ col: v => TF(v >= 50) }) + mb(), vars: [lv('mask', L2s('one True/False per mark', 'ovvoru mark-kkum oru True/False'), L2s('10 booleans', '10 booleans'), L2s('compare every element with 50', 'ovvoru element-ayum 50-oda compare'), true)], cap: ['<code>x >= 50</code> compares <b>every</b> element with 50 at once (no loop!) and gives a mask of the same shape: True where the condition holds.', '<code>x >= 50</code> <b>ovvoru</b> element-ayum 50-oda ore thadava compare pannum (loop illa!), adhe shape mask tharum: condition sari-na True.'] },
      { on: 2, pic: mb() + out('[ True False  True  True  True False  True  True  True  True]'), vars: [lv('mask', 'True/False per mark', '8 True, 2 False', '45 and 39 are below 50', true)], cap: ['Printed: 8 True, 2 False. The two False are Bala (45) and Farah (39).', 'Print: 8 True, 2 False. Rendu False = Bala (45), Farah (39).'] },
      { on: 3, pic: xb({ dim: [1, 5], col: v => TF(v >= 50) }) + out('[78 92 66 85 71 92 58 80]'), vars: [lv('x[mask]', L2s('only the elements where mask is True', 'mask True irukura elements mattum'), '[78 92 66 85 71 92 58 80]', L2s('the filter', 'filter'), true)], cap: ['<code>x[mask]</code> keeps the elements under a True and drops the rest. This is <b>filtering rows</b>: the same works on a whole table <code>X[mask]</code>.', '<code>x[mask]</code> True keezha irukura elements-a vechukkittu meedhiya vidum. Idhu dhaan <b>rows filter</b>: mottha table-laiyum <code>X[mask]</code> work aagum.'] },
      { on: 4, pic: mb() + out('8 0.8'), vars: [lv('mask.sum()', L2s('count of True (True = 1)', 'True count (True = 1)'), '8', '1+0+1+1+1+0+1+1+1+1', true), lv('mask.mean()', L2s('proportion of True', 'True pangu'), '0.8', '8 / 10', true)], cap: ['True counts as 1 and False as 0. So <code>sum</code> is a <b>count</b> (8) and <code>mean</code> is a <b>proportion</b> (0.8). Accuracy in ML is exactly <code>(pred == y).mean()</code>.', 'True = 1, False = 0. So <code>sum</code> = <b>count</b> (8), <code>mean</code> = <b>pangu</b> (0.8). ML-la accuracy = <code>(pred == y).mean()</code>.'] },
      { on: 5, pic: xb({ dim: [0, 2, 3, 4, 6, 7, 8, 9], col: v => TF(v >= 50) }) + boxes(mk.map(v => v ? 'False' : 'True'), { name: '~mask', col: v => TF(v === 'True') }) + out('[45 39]'), vars: [lv('~mask', L2s('NOT mask: flips every value', 'NOT mask: ovvoru value-um thirumbum'), '2 True', ''), lv('x[~mask]', L2s('the other side', 'innoru pakkam'), '[45 39]', L2s('the failed marks', 'fail marks'), true)], cap: ['<code>~mask</code> flips True ↔ False, so <code>x[~mask]</code> is the <b>other side</b>: the 2 failed marks.', '<code>~mask</code> True ↔ False thiruppum, so <code>x[~mask]</code> = <b>innoru pakkam</b>: 2 fail marks.'] },
      { on: 6, pic: split + out('77.75 42.0'), vars: [lv('x[mask].mean()', L2s('mean of the True side', 'True side mean'), '77.75', '622 / 8', true), lv('x[~mask].mean()', L2s('mean of the False side', 'False side mean'), '42.0', '84 / 2', true)], cap: ['Together <code>mask</code> and <code>~mask</code> split the data in two, exactly like a decision-tree question "x ≥ 50?". Then we summarise each side: 77.75 vs 42.', '<code>mask</code>-um <code>~mask</code>-um serndhu data-va rendaa pirikkum, decision-tree question "x ≥ 50?" maadhiriye. Appuram ovvoru pakkamum summary: 77.75 vs 42.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines: code }, f)), { code: true, title: 'The code', speed: 3000 });
  },

  /* CODE TRACE: count_labels on 5 labels, then a proportion */
  codetrace(el){
    const labels = ['Yes', 'No', 'Yes', 'Yes', 'No'];
    const code = PY_COUNT.split('\n').concat(['', 'labels = ["Yes", "No", "Yes", "Yes", "No"]', 'c = count_labels(labels)', 'p_yes = c["Yes"] / len(labels)', 'print(c, p_yes)']).map(escH);
    const L = { def: 0, init: 1, loop: 2, test: 3, inc: 4, els: 5, set: 6, ret: 7, labels: 9, call: 10, p: 11, print: 12 };
    const dictS = d => '{' + Object.entries(d).map(([k, v]) => `'${k}': ${v}`).join(', ') + '}';
    const tally = d => `<div class="pickrow">${Object.entries(d).map(([k, v]) => `<div class="gcard on"><div class="gt">${k}</div><div class="smv" style="font-family:var(--mono);font-size:1.4em">${v}</div><div class="gs">${'|'.repeat(v)}</div></div>`).join('') || `<div class="stepinfo">${L2s('the dict is empty', 'dict empty')}</div>`}</div>`;
    const pic = (k, d, out) => `${boxes(labels, { name: 'labels', hi: k >= 0 ? [k] : [], done: Array.from({ length: Math.max(0, k) }, (_, i) => i), col: v => v === 'Yes' ? 'color:#0f766e' : 'color:#c9403a' })}<div class="lhead">counts</div>${tally(d)}${out ? `<div class="lhead">Output</div><div class="out">${escH(out)}</div>` : ''}`;
    const C = (d, calc, hot) => lv('counts', L2s('the dict of counts so far', 'ippo varaikkum counts dict'), escH(dictS(d)), calc, hot);
    const frames = [
      { on: L.labels, pic: pic(-1, {}), vars: [lv('labels', L2s('5 class labels', '5 class labels'), '["Yes", "No", "Yes", "Yes", "No"]', L2s('written in the code', 'code-la'), true)], cap: ['The program first defines the function (nothing runs yet), then makes the list of 5 labels.', 'Program modhalla function-a define pannum (innum edhuvum run aagala), appuram 5 labels list.'] },
      { on: L.call, pic: pic(-1, {}), vars: [lv('labels', 'the argument', '5 labels', 'passed into the function', true)], cap: ['<code>count_labels(labels)</code> is called: Python jumps into the function body.', '<code>count_labels(labels)</code> call aagudhu: Python function body-kulla kudhikkum.'] },
      { on: L.init, pic: pic(-1, {}), vars: [C({}, L2s('start empty', 'empty-aa start'), true)], cap: ['<code>counts = {}</code>: an empty dict, no class seen yet.', '<code>counts = {}</code>: empty dict, innum endha class-um paakkala.'] },
    ];
    const d = {};
    labels.forEach((y, k) => {
      const seen = y in d;
      frames.push({ on: L.loop, pic: pic(k, Object.assign({}, d)), vars: [lv('y', L2s('the label visited now', 'ippo paakkura label'), `"${y}"`, `labels[${k}]`, true), C(Object.assign({}, d), '')], cap: [`Pass ${k + 1}: <code>y = "${y}"</code>.`, `Suthu ${k + 1}: <code>y = "${y}"</code>.`] });
      frames.push({ on: L.test, pic: pic(k, Object.assign({}, d)), vars: [lv('y', 'label now', `"${y}"`, `labels[${k}]`), lv('y in counts', L2s('is this class already a key?', 'indha class already key-aa?'), seen ? 'True' : 'False', seen ? L2s(`"${y}" seen before`, `"${y}" munnaadi vandhuchu`) : L2s(`first "${y}"`, `first "${y}"`), true)], cap: seen ? [`"${y}" is already a key, so go to the <code>if</code> branch.`, `"${y}" already key, so <code>if</code> branch.`] : [`"${y}" is not a key yet, so go to the <code>else</code> branch.`, `"${y}" innum key illa, so <code>else</code> branch.`] });
      const old = d[y] || 0; d[y] = old + 1;
      frames.push({ on: seen ? L.inc : L.set, pic: pic(k, Object.assign({}, d)), vars: [lv('y', 'label now', `"${y}"`, ''), lv(`counts["${y}"]`, L2s(`count of ${y}`, `${y} count`), String(d[y]), seen ? `${old} + 1` : L2s('first one → 1', 'first → 1'), true), C(Object.assign({}, d), '')], cap: seen ? [`<code>counts["${y}"] = ${old} + 1 = ${d[y]}</code>.`, `<code>counts["${y}"] = ${old} + 1 = ${d[y]}</code>.`] : [`<code>counts["${y}"] = 1</code>: a new key is created.`, `<code>counts["${y}"] = 1</code>: pudhu key create aagudhu.`] });
    });
    frames.push({ on: L.ret, pic: pic(5, Object.assign({}, d)), vars: [C(Object.assign({}, d), L2s('3 + 2 = 5 = len(labels)', '3 + 2 = 5 = len(labels)'), true)], cap: ['The loop has visited all 5 labels. <code>return counts</code> hands back the dict: Yes 3, No 2. The counts add up to n = 5.', 'Loop 5 labels-ayum paathuduchu. <code>return counts</code> dict-a thirumba kudukkum: Yes 3, No 2. Counts add panna n = 5.'] });
    frames.push({ on: L.call, pic: pic(5, Object.assign({}, d)), vars: [lv('c', L2s('the returned dict', 'return aana dict'), escH(dictS(d)), 'count_labels(labels)', true)], cap: ['Back in the main program, <code>c</code> holds the dict.', 'Main program-la thirumba, <code>c</code>-la dict.'] });
    frames.push({ on: L.p, pic: pic(5, Object.assign({}, d)), vars: [lv('c["Yes"]', L2s('count of Yes', 'Yes count'), '3', ''), lv('len(labels)', 'n', '5', ''), lv('p_yes', L2s('proportion of Yes', 'Yes pangu'), '0.6', '3 / 5 (true division)', true)], cap: ['Proportion = count ÷ n = 3 / 5 = <b>0.6</b>. This is ' + T(R`p_{\text{Yes}} = n_{\text{Yes}} / n`) + ', the number entropy and Naive Bayes start from.', 'Pangu = count ÷ n = 3 / 5 = <b>0.6</b>. Idhu ' + T(R`p_{\text{Yes}} = n_{\text{Yes}} / n`) + '; entropy, Naive Bayes idhula dhaan start aagum.'] });
    frames.push({ on: L.print, pic: pic(5, Object.assign({}, d), "{'Yes': 3, 'No': 2} 0.6"), vars: [C(Object.assign({}, d), ''), lv('p_yes', 'proportion', '0.6', '')], cap: ['Printed: <code>{\'Yes\': 3, \'No\': 2} 0.6</code>. The same as counting by hand with tally marks.', 'Print: <code>{\'Yes\': 3, \'No\': 2} 0.6</code>. Tally marks pottu kaila ennina adhe answer.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines: code }, f)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* ---------- Maths lab ---------- */
const zlegend = (ok, mid, bad) => `<div class="zlegend"><span class="z-ok">✅ ${ok}</span><span class="z-mid">⚠ ${mid}</span><span class="z-bad">❌ ${bad}</span></div>`;
const verdict = (z, html) => `<div class="zverdict z-${z}">${html}</div>`;
const MATHLAB = [
  { t: 'Slice explorer: a[i:j] on boxes', tag: 'Lists',
    intro: { word: 'Slice a[i:j]', plain: 'A slice cuts out a run of boxes: start at index i, stop <b>before</b> index j. It never crashes, even when j is too big; it just stops at the end.',
      maths: `${T(R`a[i:j] = (a_i, a_{i+1}, \dots, a_{j-1})`)}, length ${T(R`\max(0,\ \min(j, n) - i)`)}.`,
      ml: 'Train / test splits (<code>X[:8]</code>, <code>X[8:]</code>), mini-batches (<code>X[k:k+32]</code>) and "the last 3 days" (<code>a[-3:]</code>) are all slices.',
      eg: 'marks[2:5] = [92, 66, 85]: 5 − 2 = 3 boxes.',
      tg: { plain: 'Slice boxes-oda oru paguthiya vettum: index i-la start, index j-ku <b>munnaadi</b> nikkum. j romba periyadhaa irundhaalum crash aagaadhu; kadaisila nikkum.',
        maths: `${T(R`a[i:j] = (a_i, \dots, a_{j-1})`)}, length ${T(R`\max(0,\ \min(j, n) - i)`)}.`,
        ml: 'Train / test splits (<code>X[:8]</code>, <code>X[8:]</code>), mini-batches (<code>X[k:k+32]</code>), "kadaisi 3 naal" (<code>a[-3:]</code>) — ellame slices.',
        eg: 'marks[2:5] = [92, 66, 85]: 5 − 2 = 3 boxes.' } },
    say: 'Move <b>start i</b> and <b>stop j</b>. The lit boxes are the slice; the dashed box is index j, which is <b>not</b> included. The verdict tells you when a slice is empty or runs past the end (where a plain index would crash).',
    say_tg: '<b>start i</b>, <b>stop j</b>-a nagatthunga. Light aana boxes = slice; dashed box = index j, adhu <b>serkkala</b>. Slice empty-aa illa end-a thaandi pogudha (appo plain index crash aagum) nu verdict sollum.',
    widget(el){
      const a = MARKS, n = a.length;
      el.innerHTML = `<div class="sl"></div><div class="bx"></div><div class="mlgrid"><div><div class="zv"></div>${zlegend(L2('0 ≤ i &lt; j ≤ 10: a normal slice', '0 ≤ i &lt; j ≤ 10: normal slice'), L2('i ≥ j: an empty list [] (no error, but no data)', 'i ≥ j: empty list [] (error illa, data-vum illa)'), L2('j > 10: the slice is silently cut; marks[j] would be IndexError', 'j > 10: slice amaidhiyaa vettappadum; marks[j] IndexError'))}</div><div class="mlwork"></div></div><div class="outlab">${L2('Common slices (impact table)', 'Common slices (impact table)')}</div><div class="imp"></div>`;
      let i = 2, j = 5;
      const ROWS = [[0, 3, 'marks[:3]'], [2, 5, 'marks[2:5]'], [0, 10, 'marks[:]'], [5, 10, 'marks[5:]'], [7, 10, 'marks[-3:]'], [4, 4, 'marks[4:4]'], [8, 12, 'marks[8:12]']];
      const go = () => {
        const s = a.slice(i, j), len = s.length;
        el.querySelector('.bx').innerHTML = `<div class="arr"><span class="nm">marks</span>${a.map((v, k) => `<div class="cell${k >= i && k < j ? ' hi' : ''}"${k === j ? ' style="outline:2px dashed #c9403a;outline-offset:3px;border-radius:9px"' : ''}><span class="v"${k >= i && k < j ? '' : ' style="opacity:.45"'}>${v}</span><span class="i">${k}</span></div>`).join('')}${j >= n ? `<div class="cell"><span class="v" style="border-style:dashed;border-color:#c9403a;color:#c9403a">✗</span><span class="i">${j}</span></div>` : ''}</div>`;
        const z = j > n ? 'bad' : i >= j ? 'mid' : 'ok';
        el.querySelector('.zv').innerHTML = verdict(z, z === 'ok' ? L2(`✅ <code>marks[${i}:${j}]</code> takes indices ${i} … ${j - 1}: <b>${len}</b> boxes. Index ${j}${j < n ? ` (${a[j]})` : ''} is the stop and is left out.`, `✅ <code>marks[${i}:${j}]</code> indices ${i} … ${j - 1} edukkum: <b>${len}</b> boxes. Index ${j}${j < n ? ` (${a[j]})` : ''} stop, adhu serkkala.`)
          : z === 'mid' ? L2(`⚠ start ${i} ≥ stop ${j}: the slice is <b>empty</b> <code>[]</code>. Python gives no error, so a later <code>mean</code> of it would divide by 0.`, `⚠ start ${i} ≥ stop ${j}: slice <b>empty</b> <code>[]</code>. Python error kudukkaadhu, so adhoda <code>mean</code> appuram 0-aal divide pannum.`)
          : L2(`❌ stop ${j} is past the end (the list has indices 0 … 9). The slice is cut to ${len} boxes without a word, but <code>marks[${j}]</code> would raise <b>IndexError</b>. Usually an off-by-one bug.`, `❌ stop ${j} end-a thaandiduchu (list indices 0 … 9). Slice amaidhiyaa ${len} boxes-aa vettappadum, aana <code>marks[${j}]</code> <b>IndexError</b>. Perumbaalum off-by-one bug.`));
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${len} ${L2('items', 'items')}</div>${tex(`\\text{len}(a[${i}:${j}]) = \\max(0,\\ \\min(${j}, ${n}) - ${i}) = ${len}`)}<div class="out">&gt;&gt;&gt; marks[${i}:${j}]\n[${s.join(', ')}]</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('code', 'code')}</th><th>${L2('indices', 'indices')}</th><th>${L2('result', 'result')}</th><th>len</th><th>zone</th></tr>${ROWS.map(([p, q, c]) => { const r = a.slice(p, q), zz = q > n ? '❌' : p >= q ? '⚠' : '✅'; return `<tr class="${p === i && q === j ? 'cur' : ''}"><td><code>${c}</code></td><td>${p} … ${q - 1}</td><td>[${r.join(', ')}]</td><td>${r.length}</td><td>${zz}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2('start i', 'start i'), min: 0, max: 10, step: 1, value: i, fmt: v => String(v), onInput: v => { i = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: L2('stop j', 'stop j'), min: 0, max: 12, step: 1, value: j, fmt: v => String(v), onInput: v => { j = v; go(); } });
      go();
    } },

  { t: 'range() and the off-by-one bug', tag: 'Loops',
    intro: { word: 'range(start, stop, step)', plain: 'range gives the numbers start, start + step, … and stops <b>before</b> stop. Used as indices, the right range for a list of n items is <code>range(n)</code> = 0 … n − 1.',
      maths: `${T(R`\text{range}(a, b, s) = \{a, a + s, a + 2s, \dots\} \cap [a, b)`)}; the loop for ${T(R`\sum_{i=0}^{n-1} x_i`)} is <code>range(0, n)</code>.`,
      ml: 'Training loops (<code>for epoch in range(100)</code>), k-fold indices and batch starts all use range. One wrong bound silently drops (or crashes on) a data row.',
      eg: 'range(1, 10) skips index 0: the sum of the marks becomes 628 instead of 706.',
      tg: { plain: 'range start, start + step, … numbers tharum, stop-ku <b>munnaadi</b> nikkum. Indices-aa use panna, n items list-ku sariyaana range <code>range(n)</code> = 0 … n − 1.',
        maths: `${T(R`\text{range}(a, b, s) = \{a, a + s, \dots\} \cap [a, b)`)}; ${T(R`\sum_{i=0}^{n-1} x_i`)}-ku loop <code>range(0, n)</code>.`,
        ml: 'Training loops (<code>for epoch in range(100)</code>), k-fold indices, batch starts ellame range dhaan. Oru bound thappaa irundhaa oru data row amaidhiyaa vidupadum (illa crash).',
        eg: 'range(1, 10) index 0-a skip pannum: marks sum 706-ku badhila 628.' } },
    say: 'Move <b>start</b>, <b>stop</b> and <b>step</b>. The loop <code>for i in range(start, stop, step): total += marks[i]</code> runs on the 10 marks; compare its total with the true 706.',
    say_tg: '<b>start</b>, <b>stop</b>, <b>step</b>-a nagatthunga. <code>for i in range(start, stop, step): total += marks[i]</code> loop 10 marks-la odum; adhoda total-a sariyaana 706-oda compare pannunga.',
    widget(el){
      const a = MARKS, n = a.length;
      el.innerHTML = `<div class="sl"></div><div class="bx"></div><div class="mlgrid"><div><div class="zv"></div>${zlegend(L2('range(0, 10): every index exactly once', 'range(0, 10): ovvoru index-um sariyaa oru thadava'), L2('some indices skipped: a silent wrong answer', 'sila indices skip: amaidhiyaana thappu answer'), L2('stop > 10: marks[10] → IndexError', 'stop > 10: marks[10] → IndexError'))}</div><div class="mlwork"></div></div><div class="outlab">${L2('Typical ranges (impact table)', 'Typical ranges (impact table)')}</div><div class="imp"></div>`;
      let st = 0, sp = 10, sk = 1;
      const run = (p, q, s) => { const idx = []; for (let k = p; k < q; k += s) idx.push(k); const bad = idx.find(k => k >= n); return { idx, bad, total: bad === undefined ? sum(idx.map(k => a[k])) : null }; };
      const ROWS = [[0, 10, 1], [1, 10, 1], [0, 9, 1], [0, 11, 1], [0, 10, 2], [1, 11, 1]];
      const zone = r => r.bad !== undefined ? 'bad' : r.idx.length === n ? 'ok' : 'mid';
      const go = () => {
        const r = run(st, sp, sk), z = zone(r);
        el.querySelector('.bx').innerHTML = `<div class="arr"><span class="nm">marks</span>${a.map((v, k) => `<div class="cell${r.idx.includes(k) ? ' done' : ''}"><span class="v"${r.idx.includes(k) ? '' : ' style="opacity:.4;border-style:dashed"'}>${v}</span><span class="i">${k}</span></div>`).join('')}${r.bad !== undefined ? `<div class="cell"><span class="v" style="border-color:#c9403a;color:#c9403a">✗</span><span class="i">${n}</span></div>` : ''}</div><p class="stepinfo">range(${st}, ${sp}${sk !== 1 ? ', ' + sk : ''}) → [${r.idx.join(', ')}]</p>`;
        const missed = a.map((_, k) => k).filter(k => !r.idx.includes(k));
        el.querySelector('.zv').innerHTML = verdict(z, z === 'ok' ? L2('✅ Every index 0 … 9 is visited once. total = 706, mean = 70.6.', '✅ Ovvoru index 0 … 9-um oru thadava. total = 706, mean = 70.6.')
          : z === 'mid' ? L2(`⚠ Indices ${missed.join(', ')} are never visited. No error message, but the total is ${r.total} instead of 706 (missing ${706 - r.total}).`, `⚠ Indices ${missed.join(', ')} paakkave illa. Error message illa, aana total 706-ku badhila ${r.total} (${706 - r.total} kammi).`)
          : L2(`❌ The loop reaches i = ${r.bad}, but the last index is 9: <b>IndexError: list index out of range</b>.`, `❌ Loop i = ${r.bad} varaikkum pogudhu, aana kadaisi index 9: <b>IndexError: list index out of range</b>.`));
        el.querySelector('.mlwork').innerHTML = r.bad !== undefined ? `<div class="mlbig" style="color:var(--red)">IndexError</div>${tex(`i = ${r.bad} \\ge n = ${n}`)}` : `<div class="mlbig">total = ${r.total}</div>${tex(`\\sum_{i \\in \\text{range}(${st}, ${sp}${sk !== 1 ? ', ' + sk : ''})} x_i = ${r.idx.map(k => a[k]).join(' + ') || '0'} = ${r.total}`)}<p class="stepinfo">${L2(`visited ${r.idx.length} of ${n}`, `${n}-la ${r.idx.length} paathadhu`)}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>code</th><th>${L2('indices', 'indices')}</th><th>total</th><th>zone</th></tr>${ROWS.map(([p, q, s]) => { const rr = run(p, q, s); return `<tr class="${p === st && q === sp && s === sk ? 'cur' : ''}"><td><code>range(${p}, ${q}${s !== 1 ? ', ' + s : ''})</code></td><td>${rr.idx.length}</td><td>${rr.total ?? 'IndexError'}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[zone(rr)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'start', min: 0, max: 3, step: 1, value: st, fmt: v => String(v), onInput: v => { st = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'stop', min: 0, max: 12, step: 1, value: sp, fmt: v => String(v), onInput: v => { sp = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'step', min: 1, max: 3, step: 1, value: sk, fmt: v => String(v), onInput: v => { sk = v; go(); } });
      go();
    } },

  { t: 'Axis picker on a 2-D grid', tag: 'NumPy axis',
    intro: { word: 'axis=0 vs axis=1', plain: '<code>axis=0</code> squashes the rows together (one answer per column); <code>axis=1</code> squashes the columns together (one answer per row); no axis gives one number.',
      maths: `For ${T(R`X \in \mathbb{R}^{n \times d}`)}: ${T(R`\texttt{X.mean(axis=0)} \in \mathbb{R}^{d}`)}, ${T(R`\texttt{X.mean(axis=1)} \in \mathbb{R}^{n}`)}, ${T(R`\texttt{X.mean()} \in \mathbb{R}`)}.`,
      ml: 'Feature means for scaling use axis=0; the predicted class of each example (argmax of its scores) uses axis=1.',
      eg: 'Average per subject: M.mean(axis=0) = [70.25 68.75 75.75].',
      tg: { plain: '<code>axis=0</code> rows-a serththu amukkum (column-ku oru answer); <code>axis=1</code> columns-a serththu amukkum (row-ku oru answer); axis illa-na oru number.',
        maths: `${T(R`X \in \mathbb{R}^{n \times d}`)}-ku: ${T(R`\texttt{X.mean(axis=0)} \in \mathbb{R}^{d}`)}, ${T(R`\texttt{X.mean(axis=1)} \in \mathbb{R}^{n}`)}, ${T(R`\texttt{X.mean()} \in \mathbb{R}`)}.`,
        ml: 'Scaling-ku feature means axis=0; ovvoru example-oda predicted class (scores argmax) axis=1.',
        eg: 'Subject-wise average: M.mean(axis=0) = [70.25 68.75 75.75].' } },
    say: 'Pick a <b>question</b> the HOD asks, then pick the <b>operation</b> and the <b>axis</b>. The grid shows which cells are squashed together; the verdict says whether your code answers the question.',
    say_tg: 'HOD kekkura oru <b>question</b>-a choose pannunga, appuram <b>operation</b>, <b>axis</b>. Endha cells serndhu amukkapadudhu nu grid kaattum; unga code question-ku answer pannudhaa nu verdict sollum.',
    widget(el){
      const GOALS = [[L2('Average mark of each subject', 'Ovvoru subject average mark'), 'mean', 0], [L2('Average mark of each student', 'Ovvoru student average mark'), 'mean', 1], [L2('Class average (one number)', 'Class average (oru number)'), 'mean', null], [L2('Topper (row) of each subject', 'Ovvoru subject topper (row)'), 'argmax', 0], [L2('Total of each student', 'Ovvoru student total'), 'sum', 1]];
      const OPS = { sum, mean, max: a => Math.max(...a), argmax };
      const fmt = (op, v) => op === 'mean' ? g4(v) : String(v);
      el.innerHTML = `<div class="outlab">${L2('Question', 'Question')}</div><div class="chips cg">${GOALS.map((g, k) => `<button data-g="${k}">${g[0]}</button>`).join('')}</div><div class="outlab">${L2('Operation', 'Operation')}</div><div class="chips co">${Object.keys(OPS).map(o => `<button data-o="${o}">${o}</button>`).join('')}</div><div class="outlab">axis</div><div class="chips ca">${['None', '0', '1'].map(a => `<button data-a="${a}">axis=${a}</button>`).join('')}</div><div class="mlgrid"><div class="gbox"></div><div><div class="zv"></div><div class="mlwork"></div></div></div>${zlegend(L2('the code answers the question', 'code question-ku answer pannudhu'), L2('right direction, wrong operation (or one number where a list was asked)', 'sariyaana direction, thappaana operation (illa list kettappo oru number)'), L2('wrong axis: answers a different question', 'thappaana axis: vera question-ku answer'))}<div class="outlab">${L2('The same operation on every axis (impact table)', 'Ella axis-laiyum adhe operation (impact table)')}</div><div class="imp"></div>`;
      let g = 0, op = 'mean', ax = '0';
      const res = (o, a) => a === 'None' ? (o === 'argmax' ? argmax(M2.flat()) : OPS[o](M2.flat())) : a === '0' ? colAgg(M2, OPS[o]) : rowAgg(M2, OPS[o]);
      const show = (o, a) => { const r = res(o, a); return Array.isArray(r) ? '[' + r.map(v => fmt(o, v)).join(' ') + ']' : fmt(o, r); };
      const shapeOf = a => a === 'None' ? '()' : a === '0' ? '(3,)' : '(4,)';
      const go = () => {
        el.querySelectorAll('.cg button').forEach(b => b.classList.toggle('on', +b.dataset.g === g));
        el.querySelectorAll('.co button').forEach(b => b.classList.toggle('on', b.dataset.o === op));
        el.querySelectorAll('.ca button').forEach(b => b.classList.toggle('on', b.dataset.a === ax));
        const r = res(op, ax), arr = Array.isArray(r) ? r.map(v => fmt(op, v)) : null;
        el.querySelector('.gbox').innerHTML = ax === '0' ? grid(M2, { foot: arr, footLab: op + ' ↓', cells: [] }) : ax === '1' ? grid(M2, { side: arr, sideLab: op + ' →' }) : grid(M2, { cells: M2.flatMap((rw, i) => rw.map((_, c) => i + ',' + c)) });
        const [gl, gop, gax] = GOALS[g], want = gax === null ? 'None' : String(gax);
        const z = ax === want && op === gop ? 'ok' : ax === want || (ax === 'None' && want !== 'None') ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = verdict(z, z === 'ok' ? L2(`✅ <code>M.${op}(${ax === 'None' ? '' : 'axis=' + ax})</code> answers "${gl}": ${show(op, ax)}.`, `✅ <code>M.${op}(${ax === 'None' ? '' : 'axis=' + ax})</code> "${gl}"-ku answer: ${show(op, ax)}.`)
          : z === 'mid' ? L2(`⚠ Close. "${gl}" needs <code>M.${gop}(${want === 'None' ? '' : 'axis=' + want})</code>. ${ax === 'None' && want !== 'None' ? 'Without an axis you get one number for the whole table.' : `The direction is right but ${op} is not ${gop}.`}`, `⚠ Kitta vandheenga. "${gl}"-ku <code>M.${gop}(${want === 'None' ? '' : 'axis=' + want})</code> venum. ${ax === 'None' && want !== 'None' ? 'Axis illaama mottha table-ku oru number dhaan.' : `Direction sari, aana ${op} ≠ ${gop}.`}`)
          : L2(`❌ axis=${ax} gives one answer per ${ax === '0' ? 'subject (column)' : ax === '1' ? 'student (row)' : 'table'}, but "${gl}" asks for ${want === '0' ? 'one per subject: use axis=0' : want === '1' ? 'one per student: use axis=1' : 'one number: no axis'}.`, `❌ axis=${ax} ${ax === '0' ? 'subject (column)' : ax === '1' ? 'student (row)' : 'table'}-ku oru answer tharum, aana "${gl}" ${want === '0' ? 'subject-ku onnu kekkudhu: axis=0' : want === '1' ? 'student-ku onnu kekkudhu: axis=1' : 'oru number kekkudhu: axis illa'}.`));
        el.querySelector('.mlwork').innerHTML = `<div class="out">&gt;&gt;&gt; M.${op}(${ax === 'None' ? '' : 'axis=' + ax})\n${show(op, ax)}</div><p class="stepinfo">shape ${shapeOf(ax)} · ${ax === '0' ? L2('axis 0 (the 4 rows) disappears', 'axis 0 (4 rows) maraiyum') : ax === '1' ? L2('axis 1 (the 3 columns) disappears', 'axis 1 (3 columns) maraiyum') : L2('both axes disappear', 'rendu axis-um maraiyum')}</p>${ax === '0' && op === 'mean' ? tex(`\\bar{x}_{\\text{Maths}} = \\tfrac{78 + 45 + 92 + 66}{4} = 70.25`) : ax === '1' && op === 'mean' ? tex(`\\bar{x}_{\\text{Anu}} = \\tfrac{78 + 65 + 90}{3} = 77.67`) : ''}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>code</th><th>${L2('result', 'result')}</th><th>shape</th><th>${L2('one answer per', 'oru answer edhukku')}</th></tr>${['None', '0', '1'].map(a => `<tr class="${a === ax ? 'cur' : ''}"><td><code>M.${op}(${a === 'None' ? '' : 'axis=' + a})</code></td><td>${show(op, a)}</td><td>${shapeOf(a)}</td><td>${a === 'None' ? L2('whole table', 'mottha table') : a === '0' ? L2('subject (column)', 'subject (column)') : L2('student (row)', 'student (row)')}</td></tr>`).join('')}</table>`;
      };
      el.querySelectorAll('.cg button').forEach(b => b.onclick = () => { g = +b.dataset.g; go(); });
      el.querySelectorAll('.co button').forEach(b => b.onclick = () => { op = b.dataset.o; go(); });
      el.querySelectorAll('.ca button').forEach(b => b.onclick = () => { ax = b.dataset.a; go(); });
      go();
    } },

  { t: 'Boolean mask filter: threshold slider', tag: 'Masks',
    intro: { word: 'Mask x ≥ t (a split)', plain: 'A threshold t splits the students into two groups: x ≥ t (mask True) and x &lt; t (mask False). The count, the proportion and the mean of each side change as t moves.',
      maths: `${T(R`m_i = [x_i \ge t]`)}, count ${T(R`= \sum m_i`)}, proportion ${T(R`= \frac1n \sum m_i`)}, mean of the True side ${T(R`= \frac{\sum m_i x_i}{\sum m_i}`)}.`,
      ml: 'A decision tree tries every threshold of a numeric feature and keeps the one that makes the two sides purest. A split that puts almost everyone on one side tells us little.',
      eg: 't = 50: 8 True (0.8), mean 77.75 vs 42.',
      tg: { plain: 'Threshold t students-a rendu groups-aa pirikkum: x ≥ t (mask True), x &lt; t (mask False). t nagara nagara ovvoru pakkathoda count, pangu, mean maarum.',
        maths: `${T(R`m_i = [x_i \ge t]`)}, count ${T(R`= \sum m_i`)}, pangu ${T(R`= \frac1n \sum m_i`)}, True side mean ${T(R`= \frac{\sum m_i x_i}{\sum m_i}`)}.`,
        ml: 'Decision tree numeric feature-oda ovvoru threshold-ayum try panni rendu pakkamum romba pure aagura threshold-a vechukkum. Kittatthatta ellaraiyum oru pakkam podura split konjam dhaan sollum.',
        eg: 't = 50: 8 True (0.8), mean 77.75 vs 42.' } },
    say: 'Move the threshold <b>t</b>. Blue dots are mask True (x ≥ t), grey are False. The coloured bands are the pass zones of the marks (≥ 60 safe, 50–59 careful, &lt; 50 not safe). The verdict judges how balanced the split is. Then take the tour.',
    say_tg: 'Threshold <b>t</b>-a nagatthunga. Blue dots = mask True (x ≥ t), grey = False. Colour bands = marks pass zones (≥ 60 safe, 50–59 careful, &lt; 50 not safe). Split evlo balance nu verdict sollum. Appuram tour edunga.',
    widget(el){
      const x = MARKS, n = x.length;
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div>${zlegend(L2('mark ≥ 60: safe pass', 'mark ≥ 60: safe pass'), L2('50 to 59: just passed, careful', '50–59: just pass, careful'), L2('below 50: failed', '50-ku keezha: fail'))}</div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when t changes (impact table)', 't maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const HB = [{ y1: 0, y2: 50, color: '#c9403a', label: '❌ < 50' }, { y1: 50, y2: 60, color: '#d97706', label: '⚠ 50–59' }, { y1: 60, y2: 100, color: '#0f766e', label: '✅ ≥ 60' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-0.5, 9.5], y: [30, 100], xlabel: 'student index i', ylabel: 'mark', hbands: HB });
      const stat = t => { const k = x.map(v => v >= t), a = x.filter(v => v >= t), b = x.filter(v => v < t); return { k, a, b, c: a.length, p: a.length / n, ma: a.length ? mean(a) : null, mb: b.length ? mean(b) : null }; };
      let t = 50;
      const pts = t => x.map((v, i) => ({ x: i, y: v, color: v >= t ? '#2e44b8' : '#98a2b3', r: v >= t ? 8 : 6, label: String(v) }));
      const go = () => {
        const s = stat(t);
        pl.draw({ points: pts(t), hlines: [{ y: t, label: `t = ${t}`, color: '#6d4bc2' }] });
        const z = s.p >= 0.3 && s.p <= 0.7 ? 'ok' : s.p >= 0.1 && s.p <= 0.9 ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = verdict(z, z === 'ok' ? L2(`✅ A balanced split: ${s.c} vs ${n - s.c}. Both sides have enough students to compare (${g4(s.ma)} vs ${g4(s.mb)}).`, `✅ Balance aana split: ${s.c} vs ${n - s.c}. Rendu pakkamum compare panna podhumaana students (${g4(s.ma)} vs ${g4(s.mb)}).`)
          : z === 'mid' ? L2(`⚠ Lopsided: ${s.c} vs ${n - s.c}. One side is small, so its mean rests on very few students.`, `⚠ Oru pakkam saayudhu: ${s.c} vs ${n - s.c}. Oru pakkam chinnadhu, adhoda mean romba kammi students mela nikkudhu.`)
          : L2(`❌ ${s.c === 0 || s.c === n ? 'Everyone is on one side' : 'Almost everyone is on one side'} (${s.c} vs ${n - s.c}). As a tree question this split separates almost nothing.`, `❌ ${s.c === 0 || s.c === n ? 'Ellarum oru pakkam' : 'Kittatthatta ellarum oru pakkam'} (${s.c} vs ${n - s.c}). Tree question-aa indha split edhaiyum pirikkala.`));
        el.querySelector('.mlwork').innerHTML = `<div class="out">mask = x >= ${t}\n${escH(npPrint(s.k))}</div>${tex(`\\texttt{mask.sum()} = ${s.c},\\quad \\texttt{mask.mean()} = \\tfrac{${s.c}}{${n}} = ${g4(s.p)}`)}${s.c ? tex(`\\texttt{x[mask].mean()} = \\tfrac{${sum(s.a)}}{${s.c}} = ${f2(s.ma)}`) : `<p class="stepinfo">${L2('x[mask] is empty: its mean is nan (0 ÷ 0).', 'x[mask] empty: mean nan (0 ÷ 0).')}</p>`}${s.b.length ? tex(`\\texttt{x[}{\\sim}\\texttt{mask].mean()} = \\tfrac{${sum(s.b)}}{${s.b.length}} = ${f2(s.mb)}`) : `<p class="stepinfo">${L2('x[~mask] is empty.', 'x[~mask] empty.')}</p>`}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>t</th><th>mask.sum()</th><th>mask.mean()</th><th>x[mask].mean()</th><th>x[~mask].mean()</th><th>zone</th></tr>${[40, 50, 60, 70, 80, 90].map(tt => { const q = stat(tt), zz = q.p >= 0.3 && q.p <= 0.7 ? '✅' : q.p >= 0.1 && q.p <= 0.9 ? '⚠' : '❌'; return `<tr class="${tt === t ? 'cur' : ''}"><td>${tt}</td><td>${q.c}</td><td>${g4(q.p)}</td><td>${q.ma === null ? 'nan' : f2(q.ma)}</td><td>${q.mb === null ? 'nan' : f2(q.mb)}</td><td>${zz}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2('threshold t', 'threshold t'), min: 30, max: 95, step: 1, value: t, fmt: v => String(v), onInput: v => { t = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · The data.</b> 10 marks, one dot per student. Two dots are in the red band (45, 39).', '<b>1 · Data.</b> 10 marks, student-ku oru dot. Rendu dots red band-la (45, 39).'), tex: R`n = 10,\ \bar{x} = 70.6`, draw: { points: x.map((v, i) => ({ x: i, y: v, color: '#2e44b8', label: String(v) })), hlines: [{ y: 70.6, label: 'mean 70.6', color: '#d97706' }] } },
        { t: L2('<b>2 · The mask x ≥ 50.</b> Every dot above the line is True. Count = 8, proportion = 0.8.', '<b>2 · Mask x ≥ 50.</b> Line-ku mela irukura ovvoru dot-um True. Count = 8, pangu = 0.8.'), tex: R`\sum [x_i \ge 50] = 8,\quad \tfrac{8}{10} = 0.8`, draw: { points: pts(50), hlines: [{ y: 50, label: 't = 50', color: '#6d4bc2' }] } },
        { t: L2('<b>3 · Each side has its own mean.</b> True side 77.75, False side 42: the threshold separates high from low.', '<b>3 · Ovvoru pakkathukkum thani mean.</b> True side 77.75, False side 42: threshold high-a low-la irundhu pirikkudhu.'), tex: R`\tfrac{622}{8} = 77.75,\quad \tfrac{84}{2} = 42`, draw: { points: pts(50), hlines: [{ y: 77.75, label: 'True mean 77.75', color: '#2e44b8' }, { y: 42, label: 'False mean 42', color: '#667085' }, { y: 50, label: 't = 50', color: '#6d4bc2' }] } },
        { t: L2('<b>4 · Too high a threshold.</b> At t = 90 only the two 92s are True (0.2): a lopsided split.', '<b>4 · Romba periya threshold.</b> t = 90-la rendu 92 mattum True (0.2): saayura split.'), tex: R`\tfrac{2}{10} = 0.2`, draw: { points: pts(90), hlines: [{ y: 90, label: 't = 90', color: '#6d4bc2' }] } },
      ], { title: L2('How the mask works on this graph', 'Indha graph-la mask epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Solve it by hand: mean, max, count and proportion', tag: 'Exam working',
    intro: { word: 'Mean, argmax, count and proportion, the exam way', plain: 'Type any list of numbers and a threshold, and optionally a list of labels. Every step you would write in the exam appears, each with the Python line that computes it.',
      maths: `${T(R`n,\ \sum x_i,\ \bar{x} = \tfrac1n\sum x_i,\ \max,\ \arg\max,\ \#\{x_i \ge t\},\ p = \tfrac{\#}{n}`)}; for labels ${T(R`n_c`)} and ${T(R`p_c = n_c / n`)}.`,
      ml: 'These are the first numbers you compute for any dataset: its size, the feature mean, and the class balance.',
      eg: 'Default: the 10 marks, t = 50 → mean 70.6, max 92 at index 2, 8 pass, p = 0.8.',
      tg: { plain: 'Endha numbers list-um, oru threshold-um type pannunga; venumna labels list-um. Exam-la ezhudhura ovvoru step-um, adha kandupidikkura Python line-oda varum.',
        maths: `${T(R`n,\ \sum x_i,\ \bar{x},\ \max,\ \arg\max,\ \#\{x_i \ge t\},\ p`)}; labels-ku ${T(R`n_c`)}, ${T(R`p_c = n_c / n`)}.`,
        ml: 'Endha dataset-kkum modhalla kandupidikkura numbers: size, feature mean, class balance.',
        eg: 'Default: 10 marks, t = 50 → mean 70.6, max 92 index 2-la, 8 pass, p = 0.8.' } },
    say: 'Edit the numbers (separated by spaces or commas), the threshold and the labels. The steps update as you type.',
    say_tg: 'Numbers (spaces illa commas-aal pirichu), threshold, labels-a edit pannunga. Type panna panna steps maarum.',
    widget(el){
      el.innerHTML = `<div class="calcin" style="grid-template-columns:2fr 1fr"><label>${L2('numbers x', 'numbers x')}<input data-k="x" value="${MARKS.join(' ')}"></label><label>${L2('threshold t', 'threshold t')}<input data-k="t" type="number" value="50"></label><label>${L2('labels (optional)', 'labels (optional)')}<input data-k="y" value="${PLAY.slice(0, 10).join(' ')}"></label></div><div class="zv"></div><div class="mlwork"></div>`;
      const q = k => el.querySelector(`[data-k="${k}"]`);
      const go = () => {
        const raw = q('x').value.split(/[\s,]+/).filter(Boolean), xs = raw.map(Number), bad = raw.filter((r, i) => !Number.isFinite(xs[i]));
        const t = +q('t').value, labs = q('y').value.split(/[\s,]+/).filter(Boolean), box = el.querySelector('.mlwork'), zv = el.querySelector('.zv');
        if (bad.length){ zv.innerHTML = verdict('bad', L2(`❌ These are not numbers: ${escH(bad.join(', '))}. (In Python, float("${escH(bad[0])}") would raise ValueError.)`, `❌ Ivai numbers illa: ${escH(bad.join(', '))}. (Python-la float("${escH(bad[0])}") ValueError tharum.)`)); box.innerHTML = ''; return; }
        if (xs.length < 2){ zv.innerHTML = verdict('mid', L2('⚠ Type at least 2 numbers.', '⚠ Kuraindhadhu 2 numbers type pannunga.')); box.innerHTML = ''; return; }
        const n = xs.length, S = sum(xs), m = S / n, mx = Math.max(...xs), am = argmax(xs), k = xs.filter(v => v >= t), c = k.length;
        zv.innerHTML = verdict('ok', L2(`✅ ${n} numbers read. Mean ${g4(m)}, max ${mx} at index ${am}, ${c} of ${n} are ≥ ${t} (p = ${g4(c / n)}).`, `✅ ${n} numbers padichaachu. Mean ${g4(m)}, max ${mx} index ${am}-la, ${n}-la ${c} ≥ ${t} (p = ${g4(c / n)}).`));
        const step = (en, tg, tx, py) => `<li><div class="mh-st">${L2(en, tg)}</div><div class="mh-sm">${tex(tx)}</div><div class="stepinfo"><code>${escH(py)}</code></div></li>`;
        let h = `<ol class="mh-steps">`;
        h += step('Count the values.', 'Values-a ennunga.', `n = ${n}`, 'n = len(x)');
        h += step('Add them all (Σ).', 'Ellathaiyum add pannunga (Σ).', `\\sum x_i = ${xs.join(' + ')} = ${g4(S)}`, 'total = sum(x)      # x.sum()');
        h += step('Divide by n (true division).', 'n-aal divide (true division).', `\\bar{x} = \\tfrac{${g4(S)}}{${n}} = ${g4(m)}`, 'mean = total / n    # x.mean()');
        h += step('Largest value and its first position (index from 0).', 'Periya value-um adhoda first position-um (index 0-la irundhu).', `\\max = ${mx},\\quad \\arg\\max = ${am}`, 'x.max(), x.argmax()');
        h += step(`Mask: which values are ≥ ${t}? (1 = True)`, `Mask: edhu ≥ ${t}? (1 = True)`, `[${xs.map(v => v >= t ? 1 : 0).join(',')}]`, `mask = x >= ${t}`);
        h += step('Count = sum of the mask; proportion = count ÷ n.', 'Count = mask sum; pangu = count ÷ n.', `\\#\\{x_i \\ge ${t}\\} = ${c},\\quad p = \\tfrac{${c}}{${n}} = ${g4(c / n)}`, 'mask.sum(), mask.mean()');
        if (c) h += step('Mean of the values that passed.', 'Pass aana values-oda mean.', `\\tfrac{${g4(sum(k))}}{${c}} = ${g4(mean(k))}`, 'x[mask].mean()');
        if (labs.length){
          const cnt = {}; labs.forEach(l => cnt[l] = (cnt[l] || 0) + 1);
          const ks = Object.keys(cnt).sort(), maj = ks.reduce((b, kk) => cnt[kk] > cnt[b] ? kk : b, ks[0]);
          h += step(`Count each label (${labs.length} labels).`, `Ovvoru label-ayum ennunga (${labs.length} labels).`, ks.map(kk => `n_{\\text{${escH(kk).replace(/[{}\\_^$&#%~]/g, '')}}} = ${cnt[kk]}`).join(',\\ '), 'counts[y] = counts.get(y, 0) + 1   # np.unique(y, return_counts=True)');
          h += step('Proportion of each class, and the majority.', 'Ovvoru class pangu, majority.', ks.map(kk => `p_{\\text{${escH(kk).replace(/[{}\\_^$&#%~]/g, '')}}} = \\tfrac{${cnt[kk]}}{${labs.length}} = ${g4(cnt[kk] / labs.length)}`).join(',\\ ') + `\\ \\Rightarrow\\ \\text{${escH(maj).replace(/[{}\\_^$&#%~]/g, '')}}`, 'counts[c] / len(y);  max(counts, key=counts.get)');
          if (labs.length !== n) h += `<li><div class="warn">${L2(`You typed ${n} numbers but ${labs.length} labels. In a dataset every row needs both, so zip(x, y) would stop at ${Math.min(n, labs.length)}.`, `${n} numbers, aana ${labs.length} labels type pannirukeenga. Dataset-la ovvoru row-kkum rendum venum, so zip(x, y) ${Math.min(n, labs.length)}-la nikkum.`)}</div></li>`;
        }
        box.innerHTML = h + '</ol>';
      };
      el.querySelectorAll('input').forEach(i => i.addEventListener('input', go));
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'The teacher\'s register in plain Python', kind: 'Data written in the code',
    say: 'The 10 names and marks are <b>written into the code</b>. A loop with an accumulator finds the total, a "best so far" finds the top mark, a comprehension finds the toppers and the pass count, and f-strings print the report. Press <b>Trace step by step</b> to watch <code>total</code> grow.',
    say_tg: '10 names, marks <b>code-laye ezhudhirukku</b>. Accumulator loop total kandupidikkum, "ippo varaikkum best" top mark, comprehension toppers-um pass count-um, f-strings report print pannum. <code>total</code> valarradha paakka <b>Trace step by step</b> press pannunga.',
    code: `names = ["Anu", "Bala", "Chitra", "Dinesh", "Ezhil",
         "Farah", "Gokul", "Hema", "Ilango", "Janani"]
marks = [78, 45, 92, 66, 85, 39, 71, 92, 58, 80]

total = 0
best = marks[0]
for m in marks:
    total = total + m
    if m > best:
        best = m
mean = total / len(marks)

toppers = [n for n, m in zip(names, marks) if m == best]
passed = [m for m in marks if m >= 50]

print(f"Students : {len(marks)}")
print(f"Total    : {total}")
print(f"Average  : {mean:.1f}")
print(f"Top mark : {best} by {', '.join(toppers)}")
print(f"Passed   : {len(passed)} of {len(marks)} ({len(passed) / len(marks):.0%})")`,
    vars: [['marks', 'the 10 marks', 'written in the code', 'x₀ … x₉'], ['total', 'running sum (accumulator)', 'total = total + m in the loop', 'Σ xᵢ = 706'], ['best', 'largest mark seen so far', 'starts at marks[0], replaced when m > best', 'max = 92'], ['mean', 'class average', 'total / len(marks) (true division)', '706 / 10 = 70.6'], ['toppers', 'names whose mark equals best', 'comprehension over zip(names, marks)', 'Chitra, Hema'], ['passed', 'marks that are at least 50', 'comprehension with if m >= 50', '8 marks']],
    vars_tg: [['10 marks', 'code-la ezhudhinadhu'], ['running sum (accumulator)', 'loop-la total = total + m'], ['ippo varaikkum paatha periya mark', 'marks[0]-la start, m > best-na maarum'], ['class average', 'total / len(marks) (true division)'], ['mark best-ku samamaana names', 'zip(names, marks) mela comprehension'], ['kuraindhadhu 50 irukura marks', 'if m >= 50 oda comprehension']],
    help: { problem: 'Find the total, average, top mark (and who), and the number and percentage who passed (≥ 50) for the 10 marks.',
      formulas: [[R`\bar{x} = \frac{1}{n}\sum x_i,\qquad p = \frac{\#\{x_i \ge 50\}}{n}`, L2s('mean and pass proportion', 'mean, pass pangu')]],
      steps: [['n.', R`n = 10`], ['Total.', R`\sum x_i = 706`], ['Average.', R`\tfrac{706}{10} = 70.6`], ['Top mark and toppers.', R`92:\ \text{Chitra, Hema}`], ['Passed.', R`8,\ \tfrac{8}{10} = 80\%`]],
      answer: 'Total 706, average 70.6, top mark 92 (Chitra, Hema), passed 8 of 10 (80%).',
      tg: { problem: '10 marks-ku total, average, top mark (yaaru), pass (≥ 50) ennikkai, percentage kandupidinga.',
        steps: ['n.', 'Total.', 'Average.', 'Top mark, toppers.', 'Pass.'],
        answer: 'Total 706, average 70.6, top mark 92 (Chitra, Hema), 10-la 8 pass (80%).' } } },

  { t: 'Marks typed by the user with input()', kind: 'Data typed by the user',
    say: 'This time the user <b>types</b> the marks on one line and the pass mark on the next. <code>input()</code> returns text, so we <code>split()</code> it into pieces and convert every piece with <code>int</code>. Try typing your own marks in the input box.',
    say_tg: 'Indha thadava user marks-a oru line-la, pass mark-a adutha line-la <b>type</b> pannuraanga. <code>input()</code> text tharum, so <code>split()</code> panni ovvoru piece-ayum <code>int</code>-aal maathurom. Input box-la unga sondha marks type panni paarunga.',
    input: '78 45 92 66 85 39 71 92 58 80\n50',
    code: `line = input("Marks (space separated): ")
pieces = line.split()
marks = [int(p) for p in pieces]
pass_mark = int(input("Pass mark: "))

n = len(marks)
mean = sum(marks) / n
grades = {"Distinction": 0, "Pass": 0, "Fail": 0}
for m in marks:
    if m >= 75:
        grades["Distinction"] = grades["Distinction"] + 1
    elif m >= pass_mark:
        grades["Pass"] = grades["Pass"] + 1
    else:
        grades["Fail"] = grades["Fail"] + 1

print("n =", n, " mean =", round(mean, 2))
for g, c in grades.items():
    print(f"{g:12s} {c}  ({c / n:.2f})")`,
    vars: [['line', 'the whole line the user typed', 'input() → a str', '"78 45 92 …"'], ['pieces', 'the line cut at the spaces', 'line.split()', "['78', '45', …] (still text)"], ['marks', 'the marks as numbers', '[int(p) for p in pieces]', '[78, 45, …]'], ['pass_mark', 'the pass mark as a number', 'int(input())', '50'], ['grades', 'a dict counting each grade', 'starts at 0, +1 in the if / elif / else', '{Distinction: 5, Pass: 3, Fail: 2}']],
    vars_tg: [['user type panna mottha line', 'input() → str'], ['spaces-la vettappatta line', 'line.split()'], ['numbers-aa marks', '[int(p) for p in pieces]'], ['number-aa pass mark', 'int(input())'], ['ovvoru grade-ayum ennura dict', '0-la start, if / elif / else-la +1']],
    help: { problem: 'For the typed marks and pass mark 50, count Distinction (≥ 75), Pass (50–74) and Fail (< 50), and give each proportion.',
      formulas: [[R`p_g = \frac{n_g}{n}`, L2s('proportion of each grade', 'ovvoru grade pangu')]],
      steps: [['Distinction: 78, 92, 85, 92 (and 80).', R`n_D = 5`], ['Pass (50 ≤ m < 75): 66, 71, 58.', R`n_P = 3`], ['Fail: 45, 39.', R`n_F = 2`], ['Check the counts add to n.', R`5 + 3 + 2 = 10`], ['Proportions.', R`0.50,\ 0.30,\ 0.20`]],
      answer: 'Distinction 5 (0.50), Pass 3 (0.30), Fail 2 (0.20); mean 70.6.',
      tg: { problem: 'Type panna marks, pass mark 50-ku Distinction (≥ 75), Pass (50–74), Fail (< 50) ennunga, ovvonnoda pangu sollunga.',
        steps: ['Distinction: 78, 92, 85, 92 (80-um).', 'Pass (50 ≤ m < 75): 66, 71, 58.', 'Fail: 45, 39.', 'Counts add panna n varudhaa check.', 'Pangugal.'],
        answer: 'Distinction 5 (0.50), Pass 3 (0.30), Fail 2 (0.20); mean 70.6.' } } },

  { t: 'Counting class labels with a dict (the ML pattern)', kind: 'Data written in the code',
    say: 'The 14 Play Tennis labels (Topic 12). The <code>count_labels</code> function builds the dict of counts; then we print the proportion of each class and the <b>majority</b> class. This exact code sits inside ID3, Naive Bayes and k-NN.',
    say_tg: '14 Play Tennis labels (Topic 12). <code>count_labels</code> function counts dict kattum; appuram ovvoru class pangu-vum <b>majority</b> class-um print pannrom. Indha code appadiye ID3, Naive Bayes, k-NN-kulla irukku.',
    code: `${PY_COUNT}

labels = ["No", "No", "Yes", "Yes", "Yes", "No", "Yes",
          "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"]
counts = count_labels(labels)
n = len(labels)
print("counts:", counts)
for c in sorted(counts):
    print(f"p({c}) = {counts[c]}/{n} = {counts[c] / n:.3f}")
majority = max(counts, key=counts.get)
print("majority class:", majority)`,
    vars: [['labels', 'the 14 class labels', 'written in the code', 'y₁ … y₁₄'], ['counts', 'dict class → count', 'count_labels(labels)', '{No: 5, Yes: 9}'], ['n', 'number of labels', 'len(labels)', '14'], ['counts[c] / n', 'proportion of class c', 'true division', '5/14 = 0.357, 9/14 = 0.643'], ['majority', 'the class with the largest count', 'max(counts, key=counts.get)', 'Yes']],
    vars_tg: [['14 class labels', 'code-la ezhudhinadhu'], ['dict class → count', 'count_labels(labels)'], ['labels ennikkai', 'len(labels)'], ['class c pangu', 'true division'], ['periya count irukura class', 'max(counts, key=counts.get)']],
    help: { problem: 'Count the Yes and No labels among the 14, find both proportions and the majority class.',
      formulas: [[R`n_c = \#\{i : y_i = c\},\qquad p_c = \frac{n_c}{n}`, L2s('count and proportion of a class', 'class count, pangu')]],
      steps: [['Count No.', R`n_{\text{No}} = 5`], ['Count Yes.', R`n_{\text{Yes}} = 9`], ['Proportions.', R`\tfrac{5}{14} = 0.357,\quad \tfrac{9}{14} = 0.643`], ['They add to 1.', R`0.357 + 0.643 = 1`], ['Majority.', R`\text{Yes}`]],
      answer: 'counts {No: 5, Yes: 9}; p(No) = 0.357, p(Yes) = 0.643; majority Yes.',
      tg: { problem: '14 labels-la Yes, No ennunga, rendu pangu-vum majority class-um kandupidinga.',
        steps: ['No ennunga.', 'Yes ennunga.', 'Pangugal.', 'Add panna 1.', 'Majority.'],
        answer: 'counts {No: 5, Yes: 9}; p(No) = 0.357, p(Yes) = 0.643; majority Yes.' } } },

  { t: 'The same jobs with NumPy (1-D and 2-D)', kind: 'Library: numpy',
    say: 'Everything from the first three examples in a few NumPy lines: mean, max, argmax, a mask for passing, <code>np.unique</code> for class counts, and the 4 × 3 marks grid with <code>axis</code>. Notice: <b>no loops</b>.',
    say_tg: 'Modhal moonu examples-la pannadhu ellam konjam NumPy lines-la: mean, max, argmax, pass-ku mask, class counts-ku <code>np.unique</code>, <code>axis</code>-oda 4 × 3 marks grid. Gavaninga: <b>loops illa</b>.',
    code: `import numpy as np

x = np.array([78, 45, 92, 66, 85, 39, 71, 92, 58, 80])
print("mean:", x.mean(), " max:", x.max(), " argmax:", x.argmax())
mask = x >= 50
print("passed:", mask.sum(), " proportion:", mask.mean())
print("passed marks:", x[mask])
print("toppers at index:", np.where(x == x.max())[0])

y = np.array(["No", "No", "Yes", "Yes", "Yes", "No", "Yes",
              "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"])
classes, counts = np.unique(y, return_counts=True)
print(classes, counts, np.round(counts / len(y), 3))

M = np.array([[78, 65, 90], [45, 52, 60], [92, 88, 95], [66, 70, 58]])
print("shape:", M.shape)
print("subject means:", M.mean(axis=0))
print("student means:", np.round(M.mean(axis=1), 2))
print("best student row:", M.sum(axis=1).argmax())`,
    vars: [['x', 'the 10 marks as an array', 'np.array(list)', 'shape (10,)'], ['mask', 'True where x ≥ 50', 'x >= 50 (element-wise)', '8 True'], ['classes, counts', 'sorted classes and their counts', 'np.unique(y, return_counts=True)', "['No' 'Yes'], [5 9]"], ['M', '4 students × 3 subjects', 'np.array of 4 rows', 'shape (4, 3)'], ['M.mean(axis=0)', 'mean of every column (subject)', 'go down the rows', '[70.25 68.75 75.75]']],
    vars_tg: [['10 marks array-aa', 'np.array(list)'], ['x ≥ 50 irukura idathula True', 'x >= 50 (element-wise)'], ['sort aana classes, counts', 'np.unique(y, return_counts=True)'], ['4 students × 3 subjects', '4 rows np.array'], ['ovvoru column (subject) mean', 'rows vazhiya keezha']],
    help: { problem: 'With NumPy, find the mean, max and argmax of the marks, the pass count and proportion, the class counts of the 14 labels, and the subject and student means of the grid.',
      formulas: [[R`\texttt{x.mean()} = \bar{x},\quad \texttt{mask.mean()} = p,\quad \texttt{M.mean(axis=0)}_j = \tfrac14\sum_i M_{ij}`, L2s('NumPy names of the formulas', 'formulas-oda NumPy names')]],
      steps: [['Mean, max, argmax.', R`70.6,\ 92,\ 2`], ['Mask.', R`8 \text{ pass},\ p = 0.8`], ['Toppers.', R`\text{indices } 2, 7`], ['Class counts.', R`[5, 9] \to [0.357, 0.643]`], ['Subject means (axis=0).', R`[70.25, 68.75, 75.75]`], ['Student means (axis=1), best row.', R`[77.67, 52.33, 91.67, 64.67],\ \arg\max = 2`]],
      answer: 'mean 70.6, max 92 at 2 (also 7), 8 pass (0.8), counts [5 9], subject means [70.25 68.75 75.75], best student row 2.',
      tg: { problem: 'NumPy-la marks-oda mean, max, argmax, pass count, pangu, 14 labels class counts, grid-oda subject, student means kandupidinga.',
        steps: ['Mean, max, argmax.', 'Mask.', 'Toppers.', 'Class counts.', 'Subject means (axis=0).', 'Student means (axis=1), best row.'],
        answer: 'mean 70.6, max 92 index 2-la (7-um), 8 pass (0.8), counts [5 9], subject means [70.25 68.75 75.75], best student row 2.' } } },

  { t: 'Real world: does "age ≥ 45" separate diabetics? (split by a condition)', kind: 'Library: numpy',
    say: 'A diabetes camp has the age and label of 12 people. We count the classes, then <b>split</b> the data with a mask exactly as a decision tree would, count the classes on each side, and compare the proportion of Yes. A bar chart shows the two sides. Change the threshold in the code and run again.',
    say_tg: 'Diabetes camp-la 12 per-oda age, label irukku. Classes ennuvom, appuram decision tree maadhiriye mask-aal data-va <b>split</b> pannuvom, ovvoru pakkamum classes enni, Yes pangu compare pannuvom. Bar chart rendu pakkathaiyum kaattum. Code-la threshold maathi thirumba run pannunga.',
    code: `import numpy as np
import matplotlib.pyplot as plt

age = np.array([25, 52, 47, 33, 61, 29, 55, 40, 68, 36, 58, 44])
y = np.array(["No", "Yes", "Yes", "No", "Yes", "No",
              "Yes", "No", "Yes", "No", "No", "Yes"])
t = 45

def report(name, labels):
    classes, counts = np.unique(labels, return_counts=True)
    d = dict(zip(classes.tolist(), counts.tolist()))
    p_yes = (labels == "Yes").mean()
    print(f"{name:10s} n={len(labels):2d}  counts={d}  p(Yes)={p_yes:.3f}")
    return p_yes

mask = age >= t
p_all = report("all", y)
p_left = report(f"age>={t}", y[mask])
p_right = report(f"age<{t}", y[~mask])
print("mean age of Yes:", round(age[y == "Yes"].mean(), 2), " of No:", round(age[y == "No"].mean(), 2))

plt.bar(["all", f"age>={t}", f"age<{t}"], [p_all, p_left, p_right], color=["gray", "teal", "orange"])
plt.ylabel("proportion of Yes")
plt.title("Splitting by a condition")
plt.show()`,
    vars: [['age, y', 'the feature and the label of 12 people', 'written in the code', 'n = 12'], ['mask', 'True for age ≥ 45', 'age >= t', '6 True'], ['y[mask]', 'labels of the left side', 'boolean indexing', '5 Yes, 1 No'], ['y[~mask]', 'labels of the right side', 'NOT mask', '1 Yes, 5 No'], ['p_yes', 'proportion of Yes in a group', '(labels == "Yes").mean()', '0.5, 0.833, 0.167']],
    vars_tg: [['12 per-oda feature, label', 'code-la ezhudhinadhu'], ['age ≥ 45-ku True', 'age >= t'], ['left side labels', 'boolean indexing'], ['right side labels', 'NOT mask'], ['oru group-la Yes pangu', '(labels == "Yes").mean()']],
    help: { problem: 'Split the 12 people by age ≥ 45. Count the classes in each part and compare the proportion of diabetics.',
      formulas: [[R`p(\text{Yes} \mid \text{age} \ge 45) = \frac{\#\{\text{Yes},\ \text{age} \ge 45\}}{\#\{\text{age} \ge 45\}}`, L2s('proportion inside one side of the split', 'split-oda oru pakkathula pangu')]],
      steps: [['All.', R`6 \text{ Yes}, 6 \text{ No},\ p = 0.5`], ['Left (52, 47, 61, 55, 68, 58).', R`5 \text{ Yes}, 1 \text{ No},\ p = \tfrac56 = 0.833`], ['Right (25, 33, 29, 40, 36, 44).', R`1 \text{ Yes}, 5 \text{ No},\ p = \tfrac16 = 0.167`], ['Mean ages.', R`\text{Yes: } \tfrac{327}{6} = 54.5,\quad \text{No: } \tfrac{221}{6} = 36.83`]],
      answer: 'age ≥ 45 turns a 0.5 / 0.5 group into 0.833 and 0.167: a good split. Diabetics are older on average (54.5 vs 36.83).',
      tg: { problem: '12 per-a age ≥ 45-aal piringa. Ovvoru paguthiyilum classes enni diabetics pangu compare pannunga.',
        steps: ['Ellarum.', 'Left (52, 47, 61, 55, 68, 58).', 'Right (25, 33, 29, 40, 36, 44).', 'Mean ages.'],
        answer: 'age ≥ 45 0.5 / 0.5 group-a 0.833, 0.167-aa maathudhu: nalla split. Diabetics average-aa vayasaanavanga (54.5 vs 36.83).' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `print(7 / 2, 7 // 2, 7 % 2)`, opts: ['3.5 3 1', '3 3 1', '3.5 3.5 1'], ans: '3.5 3 1',
    why: '/ is true division (3.5), // is floor division (3), % is the remainder (1). In C, 7 / 2 would be 3; in Python it is 3.5.',
    why_tg: '/ = true division (3.5), // = floor division (3), % = meedhi (1). C-la 7 / 2 = 3; Python-la 3.5.' },
  { lv: 'b', code: `a = [10, 20, 30, 40, 50]
print(a[1:3], a[-1], len(a[2:]))`, opts: ['[20, 30] 50 3', '[10, 20, 30] 50 3', '[20, 30, 40] 40 2'], ans: '[20, 30] 50 3',
    why: 'a[1:3] takes indices 1 and 2 (stop 3 is excluded): [20, 30]. a[-1] is the last item, 50. a[2:] is [30, 40, 50], length 3.',
    why_tg: 'a[1:3] indices 1, 2 edukkum (stop 3 serkkala): [20, 30]. a[-1] kadaisi item, 50. a[2:] = [30, 40, 50], length 3.' },
  { lv: 'b', code: `counts = {}
for ch in "banana":
    counts[ch] = counts.get(ch, 0) + 1
print(counts)`, opts: ["{'b': 1, 'a': 3, 'n': 2}", "{'b': 1, 'a': 1, 'n': 1}", "{'a': 3, 'n': 2, 'b': 1}"], ans: "{'b': 1, 'a': 3, 'n': 2}",
    why: 'A for loop over a string visits each letter. get(ch, 0) + 1 counts them: b once, a three times, n twice. A dict keeps the order in which keys were first added (b, a, n).',
    why_tg: 'String mela for loop ovvoru ezhuththaiyum paakkum. get(ch, 0) + 1 ennum: b oru thadava, a moonu, n rendu. Dict keys mudhal thadava serndha order-la irukkum (b, a, n).' },
  { lv: 'a', code: `import numpy as np
x = np.array([3, 8, 5, 8, 1])
print(x.argmax(), (x > 4).sum(), x[x > 4].sum())`, opts: ['1 3 21', '3 3 21', '1 21 3'], ans: '1 3 21',
    why: 'argmax gives the FIRST index of the largest value (8 is at 1 and 3 → 1). (x > 4).sum() counts the True values: 3. x[x > 4] keeps 8, 5, 8, whose sum is 21.',
    why_tg: 'argmax periya value-oda FIRST index tharum (8 index 1, 3-la → 1). (x > 4).sum() True values-a ennum: 3. x[x > 4] 8, 5, 8-a vechukkum, sum 21.' },
  { lv: 'a', code: `import numpy as np
M = np.array([[1, 2, 3], [4, 5, 6]])
print(M.sum(axis=0), M.sum(axis=1))`, opts: ['[5 7 9] [ 6 15]', '[ 6 15] [5 7 9]', '21 21'], ans: '[5 7 9] [ 6 15]',
    why: 'axis=0 adds down the rows: one sum per column, 1+4, 2+5, 3+6 = [5 7 9]. axis=1 adds across: one sum per row, [6 15] (NumPy pads 6 to the width of 15).',
    why_tg: 'axis=0 rows vazhiya keezha add: column-ku oru sum, 1+4, 2+5, 3+6 = [5 7 9]. axis=1 kurukka add: row-ku oru sum, [6 15] (15-oda width-ku NumPy 6-a pad pannum).' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'The marks of 5 students are 62, 75, 48, 90, 55. What does <code>sum(marks) / len(marks)</code> print?', ans: 66, tol: 0.001, unit: '', hint: 'Add the five marks, then divide by 5 (true division).',
    trap: v => Math.abs(v - 330) < 0.5 ? 'That is the total. Divide by the number of students.' : '',
    steps: [['Total.', R`62 + 75 + 48 + 90 + 55 = 330`], ['n.', R`n = 5`], ['Mean.', R`\tfrac{330}{5} = 66`]], answer: '66.0',
    tg: { q: '5 students marks 62, 75, 48, 90, 55. <code>sum(marks) / len(marks)</code> enna print pannum?', hint: 'Anju marks-a add panni 5-aal divide (true division).', steps: ['Total.', 'n.', 'Mean.'], answer: '66.0', trap: 'Adhu total. Students ennikkai-aal divide pannunga.' } },
  { lv: 'b', q: 'Out of 40 labels, <code>counts = {"spam": 12, "ham": 28}</code>. What is the proportion of spam, <code>counts["spam"] / 40</code>?', ans: 0.3, tol: 0.001, unit: '', hint: 'Count of the class ÷ total number of labels.',
    trap: v => Math.abs(v - 12 / 28) < 0.005 ? 'You divided by the ham count. Divide by the total, 40.' : Math.abs(v - 30) < 0.01 ? 'That is a percentage. Give the fraction: 0.3.' : '',
    steps: [['Check the counts add up.', R`12 + 28 = 40`], ['Proportion.', R`p_{\text{spam}} = \tfrac{12}{40} = 0.3`]], answer: '0.3',
    tg: { q: '40 labels-la <code>counts = {"spam": 12, "ham": 28}</code>. Spam pangu <code>counts["spam"] / 40</code> enna?', hint: 'Class count ÷ mottha labels.', steps: ['Counts add aagudhaa check.', 'Pangu.'], answer: '0.3', trap: 'Ham count-aal divide panneenga. Mottham 40-aal divide pannunga.' } },
  { lv: 'b', q: 'A list has 25 items. How many items are in the slice <code>a[5:20]</code>?', ans: 15, tol: 0, unit: 'items', hint: 'A slice a[i:j] has j − i items when 0 ≤ i ≤ j ≤ len.',
    trap: v => v === 16 ? 'Off-by-one: the stop index 20 is NOT included. Indices 5 … 19 → 15 items.' : '',
    steps: [['Indices taken.', R`5, 6, \dots, 19`], ['Count.', R`20 - 5 = 15`]], answer: '15 items',
    tg: { q: 'Oru list-la 25 items. <code>a[5:20]</code> slice-la evlo items?', hint: '0 ≤ i ≤ j ≤ len-na a[i:j]-la j − i items.', steps: ['Edukkura indices.', 'Ennikkai.'], answer: '15 items', trap: 'Off-by-one: stop index 20 serkkala. Indices 5 … 19 → 15 items.' } },
  { lv: 'a', q: '<code>x = np.array([12, 35, 7, 50, 28, 41])</code>. What is <code>(x >= 30).mean()</code>?', ans: 0.5, tol: 0.001, unit: '', hint: 'Count the values ≥ 30, then divide by 6.',
    trap: v => v === 3 ? 'That is mask.sum(), the count. The mean divides it by 6.' : '',
    steps: [['Mask.', R`[0, 1, 0, 1, 0, 1]`], ['Count.', R`\sum m_i = 3`], ['Proportion.', R`\tfrac{3}{6} = 0.5`]], answer: '0.5',
    tg: { q: '<code>x = np.array([12, 35, 7, 50, 28, 41])</code>. <code>(x >= 30).mean()</code> enna?', hint: '≥ 30 values-a enni 6-aal divide.', steps: ['Mask.', 'Count.', 'Pangu.'], answer: '0.5', trap: 'Adhu mask.sum(), count. Mean adha 6-aal divide pannum.' } },
  { lv: 'a', q: 'For the grid <code>M = [[78, 65, 90], [45, 52, 60], [92, 88, 95], [66, 70, 58]]</code>, what is <code>M.mean(axis=0)[1]</code> (the mean of column 1, Physics)?', ans: 68.75, tol: 0.001, unit: '', hint: 'axis=0 goes down the rows: add the 4 values of column 1 and divide by 4.',
    trap: v => Math.abs(v - 52.333) < 0.01 ? 'That is the mean of row 1 (axis=1). axis=0 goes down a column.' : '',
    steps: [['Column 1 values.', R`65, 52, 88, 70`], ['Sum.', R`65 + 52 + 88 + 70 = 275`], ['Mean.', R`\tfrac{275}{4} = 68.75`]], answer: '68.75',
    tg: { q: '<code>M = [[78, 65, 90], [45, 52, 60], [92, 88, 95], [66, 70, 58]]</code> grid-ku <code>M.mean(axis=0)[1]</code> (column 1, Physics mean) enna?', hint: 'axis=0 rows vazhiya keezha: column 1-oda 4 values add panni 4-aal divide.', steps: ['Column 1 values.', 'Sum.', 'Mean.'], answer: '68.75', trap: 'Adhu row 1-oda mean (axis=1). axis=0 column vazhiya keezha pogum.' } },
  { lv: 'a', q: '<code>x = np.array([4, 6, 11])</code>. What is the <b>largest</b> value of <code>x - x.mean()</code> (broadcasting)?', ans: 4, tol: 0.001, unit: '', hint: 'First the mean (one number), then subtract it from every element.',
    steps: [['Mean.', R`\tfrac{4 + 6 + 11}{3} = 7`], ['Subtract from each.', R`[4 - 7,\ 6 - 7,\ 11 - 7] = [-3, -1, 4]`], ['Largest.', R`4`]], answer: '4.0 (the array is [-3. -1.  4.])',
    tg: { q: '<code>x = np.array([4, 6, 11])</code>. <code>x - x.mean()</code>-la (broadcasting) <b>periya</b> value enna?', hint: 'Modhalla mean (oru number), appuram adha ovvoru element-la irundhum kazhiyunga.', steps: ['Mean.', 'Ovvonnulayum kazhi.', 'Periyadhu.'], answer: '4.0 (array [-3. -1.  4.])' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Class average and pass proportion by hand', q: 'Marks: 62, 75, 48, 90, 55 (pass mark 50). Fill the boxes as <code>sum</code>, <code>len</code>, <code>mean</code> and a mask would compute them.',
    steps: [{ l: 'Total (Σ):', pre: R`62 + 75 + 48 + 90 + 55 =`, ans: 330, tol: 0, hint: 'Add the five numbers.' },
      { l: 'n:', pre: R`n =`, ans: 5, tol: 0, hint: 'How many marks?' },
      { l: 'Mean:', pre: R`\bar{x} = \tfrac{330}{5} =`, ans: 66, hint: 'True division.' },
      { l: 'Count of marks ≥ 50:', pre: R`\#\{x_i \ge 50\} =`, ans: 4, tol: 0, hint: 'Only 48 fails.' },
      { l: 'Pass proportion:', pre: R`p = \tfrac{4}{5} =`, ans: 0.8, hint: 'count ÷ n.' }],
    answer: 'Total 330, n = 5, mean 66, 4 pass, p = 0.8.',
    tg: { t: 'Class average, pass pangu kaila', q: 'Marks: 62, 75, 48, 90, 55 (pass mark 50). <code>sum</code>, <code>len</code>, <code>mean</code>, mask kandupidikkura maadhiri boxes-a fill pannunga.',
      steps: ['Total (Σ):', 'n:', 'Mean:', '≥ 50 marks count:', 'Pass pangu:'],
      hints: ['Anju numbers-a add pannunga.', 'Evlo marks?', 'True division.', '48 mattum fail.', 'count ÷ n.'], answer: 'Total 330, n = 5, mean 66, 4 pass, p = 0.8.' } },
  { lv: 'b', t: 'Counting classes with a dict', q: 'Labels: cat, dog, cat, cat, bird, dog, cat, dog. Fill the counts the dict ends with, and the proportion of cat.',
    steps: [{ l: 'counts["cat"]:', pre: R`n_{\text{cat}} =`, ans: 4, tol: 0, hint: 'Positions 1, 3, 4, 7.' },
      { l: 'counts["dog"]:', pre: R`n_{\text{dog}} =`, ans: 3, tol: 0, hint: 'Positions 2, 6, 8.' },
      { l: 'counts["bird"]:', pre: R`n_{\text{bird}} =`, ans: 1, tol: 0, hint: 'Only one.' },
      { l: 'n = len(labels):', pre: R`4 + 3 + 1 =`, ans: 8, tol: 0, hint: 'The counts must add up to n.' },
      { l: 'Proportion of cat:', pre: R`p_{\text{cat}} = \tfrac{4}{8} =`, ans: 0.5, hint: 'count ÷ n.' }],
    answer: '{cat: 4, dog: 3, bird: 1}, n = 8, p(cat) = 0.5 (majority: cat).',
    tg: { t: 'Dict-aal classes ennuradhu', q: 'Labels: cat, dog, cat, cat, bird, dog, cat, dog. Dict mudivula irukura counts-um cat pangu-vum fill pannunga.',
      steps: ['counts["cat"]:', 'counts["dog"]:', 'counts["bird"]:', 'n = len(labels):', 'Cat pangu:'],
      hints: ['Positions 1, 3, 4, 7.', 'Positions 2, 6, 8.', 'Onnu mattum.', 'Counts add panna n varanum.', 'count ÷ n.'], answer: '{cat: 4, dog: 3, bird: 1}, n = 8, p(cat) = 0.5 (majority: cat).' } },
  { lv: 'a', t: 'axis=1 and argmax on a grid', q: 'Scores of 3 students in 2 tests: <code>S = [[40, 60], [70, 50], [55, 85]]</code>. Fill <code>S.mean(axis=1)</code> and the argmax.',
    steps: [{ l: 'Row 0 mean:', pre: R`\tfrac{40 + 60}{2} =`, ans: 50, hint: 'axis=1: across the row.' },
      { l: 'Row 1 mean:', pre: R`\tfrac{70 + 50}{2} =`, ans: 60, hint: 'Add the row, divide by 2.' },
      { l: 'Row 2 mean:', pre: R`\tfrac{55 + 85}{2} =`, ans: 70, hint: '140 ÷ 2.' },
      { l: 'S.mean(axis=1).argmax():', pre: R`\arg\max [50, 60, 70] =`, ans: 2, tol: 0, hint: 'Index (from 0) of the largest mean.' },
      { l: 'Mean of column 0, S.mean(axis=0)[0]:', pre: R`\tfrac{40 + 70 + 55}{3} =`, ans: 55, hint: 'axis=0: down the column.' }],
    answer: 'S.mean(axis=1) = [50, 60, 70], argmax = 2; S.mean(axis=0)[0] = 55.',
    tg: { t: 'Grid-la axis=1, argmax', q: '3 students, 2 tests scores: <code>S = [[40, 60], [70, 50], [55, 85]]</code>. <code>S.mean(axis=1)</code>-um argmax-um fill pannunga.',
      steps: ['Row 0 mean:', 'Row 1 mean:', 'Row 2 mean:', 'S.mean(axis=1).argmax():', 'Column 0 mean, S.mean(axis=0)[0]:'],
      hints: ['axis=1: row kurukka.', 'Row-a add panni 2-aal divide.', '140 ÷ 2.', 'Periya mean-oda index (0-la irundhu).', 'axis=0: column keezha.'], answer: 'S.mean(axis=1) = [50, 60, 70], argmax = 2; S.mean(axis=0)[0] = 55.' } },
];

/* ---------- Try it yourself ---------- */
const CAMP = `age = np.array([25, 52, 47, 33, 61, 29, 55, 40, 68, 36, 58, 44])
y = np.array(["No", "Yes", "Yes", "No", "Yes", "No",
              "Yes", "No", "Yes", "No", "No", "Yes"])`;
const PROJ_TAIL = `
${CAMP}
n, m, mx, am = summary(age)
print(f"n = {n}, mean age = {m:.2f}, oldest = {mx} (row {am})")
for c, (k, p) in class_report(y).items():
    print(f"{c}: {k} ({p:.3f})")
t = best_threshold(age, y, [30, 40, 45, 50, 60])
print("best question: age >=", t)`;
const TRYIT = [
  { label: 'Basic', title: 'The average function', story: 'Kala Miss wants a function she can reuse for every test.',
    task: 'Complete <code>average(values)</code> so it returns the <b>mean</b> of any list of numbers. The checks call it with other lists too, including ones that do not divide exactly.',
    starter: `def average(values):
    total = 0
    for v in values:
        total = total + v
    return total // len(values)

print(average([78, 45, 92]))`, input: '',
    tests: [['average([78, 45, 92]) is about 71.667', 'abs(average([78, 45, 92]) - 71.6667) < 0.001'], ['average([10, 20]) is 15', 'average([10, 20]) == 15'], ['average([1, 2]) is 1.5 (not 1)', 'average([1, 2]) == 1.5'], ['prints 71.66…', /71\.66/]],
    hint: 'The loop is right; the division is wrong. // throws away the decimal part. Use / (true division).',
    sol: `def average(values):
    total = 0
    for v in values:
        total = total + v
    return total / len(values)

print(average([78, 45, 92]))`,
    tg: { story: 'Kala Miss ovvoru test-kkum thirumba use panna oru function venum.', task: '<code>average(values)</code>-a complete pannunga: endha numbers list-kkum <b>mean</b> return pannanum. Checks vera lists-oda-um call pannum, sariyaa divide aagaadha lists-um.', plan: 'Loop total-a sariyaa kandupidikkudhu → kadaisi line-la division-a paarunga → // badhila /.', hint: 'Loop sari; division thappu. // decimal part-a thookki podum. / (true division) use pannunga.' } },

  { label: 'Basic', title: 'Count the class labels', story: 'Every ML program from scratch begins by counting how many examples each class has.',
    task: 'Write <code>count_labels(labels)</code> that returns a <b>dict</b> class → count. It must work for any labels (strings or numbers) and for an empty list.',
    starter: `def count_labels(labels):
    counts = {}
    # for each label: add 1 to its count (start at 1 the first time)
    return counts

print(count_labels(["Yes", "No", "Yes"]))`, input: '',
    tests: [["count_labels(['Yes', 'No', 'Yes']) == {'Yes': 2, 'No': 1}", "count_labels(['Yes', 'No', 'Yes']) == {'Yes': 2, 'No': 1}"], ["works for numbers: count_labels([0, 1, 1, 1]) == {0: 1, 1: 3}", "count_labels([0, 1, 1, 1]) == {0: 1, 1: 3}"], ['empty list gives {}', 'count_labels([]) == {}'], ['prints the dict', /'Yes': 2/]],
    hint: 'for y in labels: counts[y] = counts.get(y, 0) + 1',
    sol: `def count_labels(labels):
    counts = {}
    for y in labels:
        counts[y] = counts.get(y, 0) + 1
    return counts

print(count_labels(["Yes", "No", "Yes"]))`,
    tg: { story: 'Scratch-la irundhu ezhudhura ovvoru ML program-um ovvoru class-kkum evlo examples nu ennuradhula dhaan start aagum.', task: '<code>count_labels(labels)</code> ezhudhunga: class → count <b>dict</b> return pannanum. Endha labels-kkum (strings illa numbers), empty list-kkum work aaganum.', plan: 'Empty dict → labels mela for loop → ovvoru y-kkum counts.get(y, 0) + 1 → return.', hint: 'for y in labels: counts[y] = counts.get(y, 0) + 1' } },

  { label: 'Basic', title: 'All the toppers (zip)', story: 'Two students got 92. The HOD wants <b>both</b> names, not just the first.',
    task: 'Write <code>toppers(names, marks)</code> that returns the <b>list of all names</b> whose mark equals the maximum, in the original order.',
    starter: `def toppers(names, marks):
    best = max(marks)
    return [names[marks.index(best)]]

names = ["Anu", "Bala", "Chitra", "Dinesh", "Ezhil", "Farah", "Gokul", "Hema", "Ilango", "Janani"]
marks = [78, 45, 92, 66, 85, 39, 71, 92, 58, 80]
print(toppers(names, marks))`, input: '',
    tests: [["toppers(names, marks) == ['Chitra', 'Hema']", "toppers(names, marks) == ['Chitra', 'Hema']"], ["a tie of two: toppers(['A', 'B', 'C'], [5, 9, 9]) == ['B', 'C']", "toppers(['A', 'B', 'C'], [5, 9, 9]) == ['B', 'C']"], ["one student: toppers(['X'], [3]) == ['X']", "toppers(['X'], [3]) == ['X']"]],
    hint: 'best = max(marks); return [n for n, m in zip(names, marks) if m == best]',
    sol: `def toppers(names, marks):
    best = max(marks)
    return [n for n, m in zip(names, marks) if m == best]

names = ["Anu", "Bala", "Chitra", "Dinesh", "Ezhil", "Farah", "Gokul", "Hema", "Ilango", "Janani"]
marks = [78, 45, 92, 66, 85, 39, 71, 92, 58, 80]
print(toppers(names, marks))`,
    tg: { story: 'Rendu students 92 vaanginaanga. HOD-ku <b>rendu</b> names-um venum, first mattum illa.', task: '<code>toppers(names, marks)</code> ezhudhunga: mark maximum-ku samamaa irukura <b>ella names list</b>-a original order-la return pannanum.', plan: 'max(marks) kandupidi → zip(names, marks) mela comprehension → m == best irukura n-a vechukko.', hint: 'best = max(marks); return [n for n, m in zip(names, marks) if m == best]' } },

  { label: 'Challenge', title: 'Proportion and majority', story: 'Entropy, Gini and Naive Bayes all need the proportion of a class; a leaf of a tree needs the majority class.',
    task: 'Write <code>proportion(labels, cls)</code> = (number of labels equal to cls) ÷ (number of labels), and <code>majority(labels)</code> = the most common label.',
    starter: `def proportion(labels, cls):
    return labels.count(cls)

def majority(labels):
    return labels[0]

y = ["Yes", "No", "Yes", "Yes"]
print(proportion(y, "Yes"), majority(y))`, input: '',
    tests: [["proportion(['Yes', 'No', 'Yes', 'Yes'], 'Yes') == 0.75", "proportion(['Yes', 'No', 'Yes', 'Yes'], 'Yes') == 0.75"], ["a missing class: proportion(['a', 'b'], 'c') == 0", "proportion(['a', 'b'], 'c') == 0"], ["majority(['a', 'b', 'b']) == 'b'", "majority(['a', 'b', 'b']) == 'b'"], ["majority(['No', 'Yes', 'No', 'No']) == 'No'", "majority(['No', 'Yes', 'No', 'No']) == 'No'"], ['prints 0.75 Yes', /0\.75 Yes/]],
    hint: 'proportion: labels.count(cls) / len(labels). majority: max(set(labels), key=labels.count), or count with a dict and take the key with the largest value.',
    sol: `def proportion(labels, cls):
    return labels.count(cls) / len(labels)

def majority(labels):
    counts = {}
    for y in labels:
        counts[y] = counts.get(y, 0) + 1
    return max(counts, key=counts.get)

y = ["Yes", "No", "Yes", "Yes"]
print(proportion(y, "Yes"), majority(y))`,
    tg: { story: 'Entropy, Gini, Naive Bayes ellathukkum class pangu venum; tree leaf-ku majority class venum.', task: '<code>proportion(labels, cls)</code> = (cls-ku samamaana labels ennikkai) ÷ (labels ennikkai), <code>majority(labels)</code> = adhigama vara label — rendaiyum ezhudhunga.', plan: 'proportion: count-a len-aal divide → majority: counts dict katti periya value-oda key.', hint: 'proportion: labels.count(cls) / len(labels). majority: max(set(labels), key=labels.count), illa dict-aal enni periya value key.' } },

  { label: 'Challenge', title: 'NumPy: pass statistics with a mask', story: 'The university changes the pass mark every year. Kala Miss wants one function for any pass mark.',
    task: 'Write <code>pass_stats(x, t)</code> for a NumPy array x: return a tuple <code>(count, proportion, mean_of_passed)</code> where "passed" means <b>x ≥ t</b> (a mark equal to t passes). Use a boolean mask, no loop.',
    starter: `import numpy as np

def pass_stats(x, t):
    mask = x > t
    return (mask.sum(), mask.mean(), x[mask].mean())

x = np.array([78, 45, 92, 66, 85, 39, 71, 92, 58, 80])
print(pass_stats(x, 50))
print(pass_stats(np.array([50, 40, 70]), 50))`, input: '',
    tests: [['pass_stats(x, 50) gives count 8, proportion 0.8, mean 77.75', 'isinstance(pass_stats(x, 50), tuple) and pass_stats(x, 50)[0] == 8 and abs(pass_stats(x, 50)[1] - 0.8) < 1e-9 and abs(pass_stats(x, 50)[2] - 77.75) < 1e-9'], ['a mark equal to t passes: pass_stats([50, 40, 70], 50) → (2, 0.667, 60)', 'pass_stats(np.array([50, 40, 70]), 50)[0] == 2 and abs(pass_stats(np.array([50, 40, 70]), 50)[2] - 60) < 1e-9'], ['another threshold: pass_stats(x, 80) → count 4', 'pass_stats(x, 80)[0] == 4 and abs(pass_stats(x, 80)[2] - 87.25) < 1e-9']],
    hint: 'The condition must be x >= t. Then mask.sum(), mask.mean(), x[mask].mean().',
    sol: `import numpy as np

def pass_stats(x, t):
    mask = x >= t
    return (mask.sum(), mask.mean(), x[mask].mean())

x = np.array([78, 45, 92, 66, 85, 39, 71, 92, 58, 80])
print(pass_stats(x, 50))
print(pass_stats(np.array([50, 40, 70]), 50))`,
    tg: { story: 'University ovvoru varushamum pass mark maathum. Endha pass mark-kkum Kala Miss-ku oru function venum.', task: 'NumPy array x-ku <code>pass_stats(x, t)</code> ezhudhunga: <code>(count, proportion, mean_of_passed)</code> tuple return pannanum; "pass" na <b>x ≥ t</b> (t-ku samamaana mark pass). Boolean mask, loop illa.', plan: 'mask = x >= t → count = mask.sum() → pangu = mask.mean() → x[mask].mean() → tuple-aa return.', hint: 'Condition x >= t-aa irukkanum. Appuram mask.sum(), mask.mean(), x[mask].mean().' } },

  { label: 'Challenge', title: 'NumPy: the right axis', story: 'The HOD asks two questions about the marks grid: the average of each subject, and the row of the best student.',
    task: 'For a 2-D array M (rows = students, columns = subjects) write <code>subject_means(M)</code> (one mean per column) and <code>best_student(M)</code> (the row index with the largest total).',
    starter: `import numpy as np

def subject_means(M):
    return M.mean(axis=1)

def best_student(M):
    return M.sum(axis=0).argmax()

M = np.array([[78, 65, 90], [45, 52, 60], [92, 88, 95], [66, 70, 58]])
print(subject_means(M), best_student(M))`, input: '',
    tests: [['subject_means(M) is [70.25 68.75 75.75]', 'list(np.round(subject_means(M), 2)) == [70.25, 68.75, 75.75]'], ['best_student(M) is 2', 'best_student(M) == 2'], ['other data: subject_means([[1, 2], [3, 4], [5, 0]]) is [3, 2]', 'list(np.round(subject_means(np.array([[1, 2], [3, 4], [5, 0]])), 3)) == [3.0, 2.0]'], ['other data: best_student([[1, 2], [3, 4], [5, 0]]) is 1', 'best_student(np.array([[1, 2], [3, 4], [5, 0]])) == 1']],
    hint: 'One answer per column = squash the rows = axis=0. Total per student = squash the columns = axis=1, then argmax.',
    sol: `import numpy as np

def subject_means(M):
    return M.mean(axis=0)

def best_student(M):
    return M.sum(axis=1).argmax()

M = np.array([[78, 65, 90], [45, 52, 60], [92, 88, 95], [66, 70, 58]])
print(subject_means(M), best_student(M))`,
    tg: { story: 'HOD marks grid pathi rendu kelvi kekkuraanga: ovvoru subject average, best student-oda row.', task: '2-D array M-ku (rows = students, columns = subjects) <code>subject_means(M)</code> (column-ku oru mean), <code>best_student(M)</code> (periya total irukura row index) ezhudhunga.', plan: 'Column-ku oru answer = rows-a amukku = axis=0 → student total = columns-a amukku = axis=1 → argmax.', hint: 'Column-ku oru answer = rows amukku = axis=0. Student total = columns amukku = axis=1, appuram argmax.' } },

  { label: 'Real-world', title: 'Split by a condition and count each side', story: 'The diabetes camp asks: if we split people by age ≥ t, how many diabetics are on each side?',
    task: 'Write <code>split_counts(ages, labels, t)</code> that returns two dicts: the class counts of the people with <b>age ≥ t</b>, and of the people with <b>age &lt; t</b>. Plain Python or NumPy, both are fine.',
    starter: `import numpy as np

def split_counts(ages, labels, t):
    left = {}
    right = {}
    # put each label into left (age >= t) or right (age < t) and count it
    return left, right

${CAMP}
print(split_counts(age, y, 45))`, input: '',
    tests: [["split_counts(age, y, 45) == ({'Yes': 5, 'No': 1}, {'No': 5, 'Yes': 1})", "split_counts(age, y, 45) == ({'Yes': 5, 'No': 1}, {'No': 5, 'Yes': 1})"], ["equal age goes left: split_counts([10, 20, 30], ['a', 'b', 'a'], 20) == ({'b': 1, 'a': 1}, {'a': 1})", "split_counts([10, 20, 30], ['a', 'b', 'a'], 20) == ({'b': 1, 'a': 1}, {'a': 1})"], ["everyone on one side: split_counts([1, 2], ['x', 'x'], 0) == ({'x': 2}, {})", "split_counts([1, 2], ['x', 'x'], 0) == ({'x': 2}, {})"]],
    hint: 'for a, lab in zip(ages, labels): side = left if a >= t else right; side[lab] = side.get(lab, 0) + 1. With NumPy labels, use str(lab) as the key.',
    sol: `import numpy as np

def split_counts(ages, labels, t):
    left = {}
    right = {}
    for a, lab in zip(ages, labels):
        lab = str(lab)
        side = left if a >= t else right
        side[lab] = side.get(lab, 0) + 1
    return left, right

${CAMP}
print(split_counts(age, y, 45))`,
    tg: { story: 'Diabetes camp kekkudhu: age ≥ t-aal pirichaa, ovvoru pakkamum evlo diabetics?', task: '<code>split_counts(ages, labels, t)</code> ezhudhunga: rendu dicts return pannanum — <b>age ≥ t</b> irukuravanga class counts, <b>age &lt; t</b> irukuravanga class counts. Plain Python illa NumPy, rendum OK.', plan: 'Rendu empty dicts → zip(ages, labels) mela loop → a >= t-na left, illa-na right → andha dict-la get(lab, 0) + 1.', hint: 'for a, lab in zip(ages, labels): side = left if a >= t else right; side[lab] = side.get(lab, 0) + 1. NumPy labels-ku key-aa str(lab).' } },

  { label: 'Project', title: 'Project: a data report for any dataset', story: 'Before training any model, a data scientist prints a <b>data report</b>: the size, the mean of the feature, the class balance, and which simple question splits the classes best. You will build that report for the diabetes camp.',
    task: 'Write three functions. (1) <code>summary(x)</code> → <code>(n, mean, max, argmax)</code> of a NumPy array. (2) <code>class_report(y)</code> → a dict class → <code>(count, proportion)</code>, classes as plain strings. (3) <code>best_threshold(x, y, thresholds, pos="Yes")</code> → the threshold t whose split x ≥ t gives the largest gap <code>|p_left(pos) − p_right(pos)|</code>; skip a t that leaves one side empty; on a tie keep the first. The given lines print the report.',
    starter: `import numpy as np

def summary(x):
    # (n, mean, max, argmax)
    return (0, 0.0, 0, 0)

def class_report(y):
    # {class: (count, proportion)}
    return {}

def best_threshold(x, y, thresholds, pos="Yes"):
    # try each t: mask = x >= t, compare the proportion of pos on both sides
    return thresholds[0]
${PROJ_TAIL}`, input: '',
    tests: [['summary(age) is (12, 45.667, 68, 8)', 'isinstance(summary(age), tuple) and summary(age)[0] == 12 and abs(summary(age)[1] - 45.6667) < 0.001 and summary(age)[2] == 68 and summary(age)[3] == 8'], ['summary on other data: summary(np.array([3, 9, 6])) is (3, 6.0, 9, 1)', 'tuple(summary(np.array([3, 9, 6]))) == (3, 6.0, 9, 1)'], ["class_report(y) == {'No': (6, 0.5), 'Yes': (6, 0.5)}", "class_report(y) == {'No': (6, 0.5), 'Yes': (6, 0.5)}"], ["class_report on other labels: {'a': (1, 0.25), 'b': (3, 0.75)}", "class_report(np.array(['b', 'a', 'b', 'b'])) == {'a': (1, 0.25), 'b': (3, 0.75)}"], ['best_threshold(age, y, [30, 40, 45, 50, 60]) is 40', 'best_threshold(age, y, [30, 40, 45, 50, 60]) == 40'], ['other data, tie keeps the first: best_threshold → 3', "best_threshold(np.array([1, 2, 3, 4, 5, 6]), np.array(['N', 'N', 'Y', 'N', 'Y', 'Y']), [2, 3, 4, 5], 'Y') == 3"], ['skips a threshold with an empty side', "best_threshold(np.array([1, 2, 3, 4, 5, 6]), np.array(['N', 'N', 'Y', 'N', 'Y', 'Y']), [0, 3, 10], 'Y') == 3"], ['prints the report', /best question: age >= 40/]],
    hint: 'summary: (len(x), x.mean(), x.max(), x.argmax()). class_report: classes, counts = np.unique(y, return_counts=True), then {str(c): (int(k), k / len(y))}. best_threshold: loop over thresholds, mask = x >= t, skip if mask.sum() == 0 or mask.sum() == len(x), gap = abs((y[mask] == pos).mean() − (y[~mask] == pos).mean()), keep t when gap > best gap.',
    sol: `import numpy as np

def summary(x):
    return (len(x), x.mean(), x.max(), int(x.argmax()))

def class_report(y):
    classes, counts = np.unique(y, return_counts=True)
    return {str(c): (int(k), k / len(y)) for c, k in zip(classes, counts)}

def best_threshold(x, y, thresholds, pos="Yes"):
    best_t, best_gap = None, -1
    for t in thresholds:
        mask = x >= t
        if mask.sum() == 0 or mask.sum() == len(x):
            continue
        gap = abs((y[mask] == pos).mean() - (y[~mask] == pos).mean())
        if gap > best_gap:
            best_t, best_gap = t, gap
    return best_t
${PROJ_TAIL}`,
    tg: { story: 'Endha model-um train panradhukku munnaadi data scientist oru <b>data report</b> print pannuvaanga: size, feature mean, class balance, endha simple question classes-a nalla pirikkum. Diabetes camp-ku andha report-a neenga kattuveenga.', task: 'Moonu functions ezhudhunga. (1) <code>summary(x)</code> → NumPy array-oda <code>(n, mean, max, argmax)</code>. (2) <code>class_report(y)</code> → class → <code>(count, proportion)</code> dict, classes plain strings-aa. (3) <code>best_threshold(x, y, thresholds, pos="Yes")</code> → x ≥ t split <code>|p_left(pos) − p_right(pos)|</code> gap-a periyadhaa kudukkura threshold t; oru pakkam empty aagura t-a skip; tie-na first-a vechukko. Kudutha lines report print pannum.', plan: 'summary: len, mean, max, argmax → class_report: np.unique(return_counts=True), count / len → best_threshold: ovvoru t-kkum mask, empty side-na continue, rendu pakkam Yes pangu gap, periya gap-a vechukko → run panni report paarunga.', hint: 'summary: (len(x), x.mean(), x.max(), x.argmax()). class_report: np.unique(y, return_counts=True), appuram {str(c): (int(k), k / len(y))}. best_threshold: thresholds mela loop, mask = x >= t, mask.sum() 0 illa len(x)-na skip, gap = abs((y[mask] == pos).mean() − (y[~mask] == pos).mean()), gap periyadhaa irundhaa t-a vechukko.' } },
];

const ALERTS = [
  { code: /\/\/\s*len\s*\(|total\s*\/\/|sum\([^)]*\)\s*\/\//, en: 'You divide with <code>//</code> (floor division): the decimal part is thrown away, so 215 // 3 = 71 instead of 71.667. For a mean or a proportion use <code>/</code>.', tg: '<code>//</code> (floor division)-aal divide pannureenga: decimal part poidum, 215 // 3 = 71.667-ku badhila 71. Mean illa pangu-ku <code>/</code> use pannunga.' },
  { code: /range\s*\(\s*1\s*,\s*len\s*\(/, en: '<code>range(1, len(…))</code> starts at index 1, so the first item (index 0) is skipped: a silent off-by-one. Use <code>range(len(…))</code> or loop over the items directly.', tg: '<code>range(1, len(…))</code> index 1-la start aagudhu, so first item (index 0) skip: amaidhiyaana off-by-one. <code>range(len(…))</code> illa items mela nera loop pannunga.' },
  { err: /KeyError/, en: '<b>KeyError</b>: you read <code>counts[y]</code> before that key exists. Use <code>counts[y] = counts.get(y, 0) + 1</code>, or test <code>if y in counts</code> first.', tg: '<b>KeyError</b>: key create aagradhukku munnaadiye <code>counts[y]</code> padikkureenga. <code>counts[y] = counts.get(y, 0) + 1</code> use pannunga, illa modhalla <code>if y in counts</code> test pannunga.' },
  { err: /can only concatenate str|unsupported operand type\(s\) for [+\-*/]+: '(int|float)' and 'str'|'str' and '(int|float)'/, en: 'You are doing maths on <b>text</b>. <code>input()</code> and <code>split()</code> give strings: convert them with <code>int(…)</code> or <code>float(…)</code> first.', tg: '<b>Text</b> mela maths pannureenga. <code>input()</code>, <code>split()</code> strings tharum: modhalla <code>int(…)</code> illa <code>float(…)</code>-aal maathunga.' },
  { err: /truth value of an array with more than one element is ambiguous/, en: 'An <code>if</code>, <code>and</code> or <code>or</code> got a whole array of True/False. Combine masks with <code>&amp;</code> and <code>|</code> and brackets: <code>(x > 40) &amp; (x &lt; 80)</code>; use <code>mask.any()</code> / <code>mask.all()</code> in an if.', tg: '<code>if</code>, <code>and</code>, <code>or</code>-ku mottha True/False array vandhuchu. Masks-a <code>&amp;</code>, <code>|</code>, brackets-oda serkkanum: <code>(x > 40) &amp; (x &lt; 80)</code>; if-la <code>mask.any()</code> / <code>mask.all()</code>.' },
  { err: /AxisError|axis \d+ is out of bounds/, en: '<b>AxisError</b>: a 1-D array has only <code>axis=0</code>. <code>axis=1</code> needs a 2-D array (rows and columns). Check <code>x.shape</code>.', tg: '<b>AxisError</b>: 1-D array-ku <code>axis=0</code> mattum dhaan. <code>axis=1</code>-ku 2-D array (rows, columns) venum. <code>x.shape</code> check pannunga.' },
  { err: /operands could not be broadcast/, en: 'The shapes do not broadcast. Compare them from the right: each pair of sizes must be equal or 1. To subtract one value per row from a (n, d) array, give it shape (n, 1) with <code>v[:, None]</code>.', tg: 'Shapes broadcast aagala. Right-la irundhu compare pannunga: ovvoru jodi size-um equal illa 1-aa irukkanum. (n, d) array-la row-ku oru value kazhikka <code>v[:, None]</code>-aal shape (n, 1) kudunga.' },
  { code: /mask\s*=\s*\w+\s*>\s*t\b/, en: 'The task says "x ≥ t" (a mark equal to t passes), but your mask uses <code>&gt;</code>. Use <code>&gt;=</code>.', tg: 'Task "x ≥ t" nu solludhu (t-ku samamaana mark pass), aana unga mask <code>&gt;</code> use pannudhu. <code>&gt;=</code> use pannunga.' },
];

/* ---------- Exam prep ---------- */
const CO = '—';
const EXAM = {
  partA: [
    { q: 'List the four basic data types of Python with one example each.', co: CO, k: 'K1',
      a: '<b>int</b> (whole number) e.g. <code>n = 10</code>; <b>float</b> (decimal) e.g. <code>m = 70.6</code>; <b>str</b> (text) e.g. <code>s = "Anu"</code>; <b>bool</b> (truth value) e.g. <code>ok = True</code>. <span class="mk">½ mark each</span>',
      tg: { q: 'Python-oda naalu basic data types-a oru example-oda ezhudhunga.', a: 'int, float, str, bool — ovvonnukkum oru line example: 10, 70.6, "Anu", True.' } },
    { q: 'What is the difference between / and // in Python? Give the value of 7 / 2 and 7 // 2.', co: CO, k: 'K2',
      a: '<code>/</code> is true division and always returns a float: 7 / 2 = 3.5. <code>//</code> is floor division: it rounds down to a whole number, 7 // 2 = 3. For means and proportions use /. <span class="mk">1 + 1</span>',
      tg: { q: 'Python-la / , // vithyaasam enna? 7 / 2, 7 // 2 value sollunga.', a: '/ eppovum float (3.5); // keezha round (3). Mean-ku / nu solli mudinga.' } },
    { q: 'What does input() return? How do you read an integer from the user?', co: CO, k: 'K2',
      a: 'input() always returns a <b>string</b> (str), even if the user types digits. To read an integer convert it: <code>n = int(input())</code>; for a decimal <code>float(input())</code>. Without conversion "45" + "5" = "455".',
      tg: { q: 'input() enna return pannum? User-kitta integer epdi padikkuradhu?', a: 'Eppovum str. int(input()) illa float(input()); illa-na "45" + "5" = "455" nu example kudunga.' } },
    { q: 'For a = [78, 45, 92, 66, 85], find a[1], a[-1], a[1:4] and len(a).', co: CO, k: 'K3',
      a: 'a[1] = 45 (index from 0); a[-1] = 85 (last item); a[1:4] = [45, 92, 66] (indices 1, 2, 3; stop excluded); len(a) = 5. <span class="mk">½ each</span>',
      tg: { q: 'a = [78, 45, 92, 66, 85]-ku a[1], a[-1], a[1:4], len(a) kandupidinga.', a: 'Index 0-la start: 45, kadaisi 85, 1 to 3 → [45, 92, 66], length 5.' } },
    { q: 'What is an f-string? Write the f-string that prints "mean = 70.60" from m = 70.6.', co: CO, k: 'K2',
      a: 'An f-string is a string literal prefixed with f in which expressions inside braces are evaluated and inserted: <code>print(f"mean = {m:.2f}")</code> prints mean = 70.60 (<code>:.2f</code> = two decimals, like printf %.2f).',
      tg: { q: 'f-string na enna? m = 70.6-la irundhu "mean = 70.60" print panna f-string ezhudhunga.', a: 'f prefix, braces-kulla expression; :.2f = 2 decimals. print(f"mean = {m:.2f}").' } },
    { q: 'What is a dictionary in Python? Why is it useful in machine learning programs?', co: CO, k: 'K2',
      a: 'A dict stores <b>key → value</b> pairs and looks values up by key, e.g. <code>{"Yes": 9, "No": 5}</code>. In ML it is the natural structure for <b>counting classes</b> (class → count), which is the first step of entropy, Gini, Naive Bayes and majority voting.',
      tg: { q: 'Python dictionary na enna? ML programs-la yen useful?', a: 'Key → value jodigal; classes ennuradhukku (class → count) — entropy, Naive Bayes, voting ellathukkum first step.' } },
    { q: 'Write a Python statement that counts a label y in a dict counts, even when y is seen for the first time.', co: CO, k: 'K3',
      a: '<code>counts[y] = counts.get(y, 0) + 1</code>. get returns the current count, or 0 if y is not yet a key, so no KeyError occurs. Equivalent: <code>if y in counts: counts[y] += 1 else: counts[y] = 1</code>.',
      tg: { q: 'y first thadava vandhaalum dict counts-la label y-a ennura Python statement ezhudhunga.', a: 'counts.get(y, 0) + 1 — key illa-na 0, so KeyError illa. if/else version-um ezhudhalaam.' } },
    { q: 'What is a list comprehension? Write one that keeps the marks ≥ 50 from a list marks.', co: CO, k: 'K2',
      a: 'A list comprehension builds a new list in one expression: <code>[expr for x in iterable if condition]</code>. Example: <code>passed = [m for m in marks if m >= 50]</code>. It matches set-builder notation {m ∈ marks : m ≥ 50}.',
      tg: { q: 'List comprehension na enna? marks-la ≥ 50 marks-a vechukkura onnu ezhudhunga.', a: '[expr for x in list if cond] format; [m for m in marks if m >= 50]; set-builder maadhiri nu sollunga.' } },
    { q: 'What does zip do? Give an example.', co: CO, k: 'K2',
      a: 'zip pairs up items of two (or more) sequences position by position: <code>list(zip(["Anu", "Bala"], [78, 45]))</code> = <code>[("Anu", 78), ("Bala", 45)]</code>. Used to loop over a feature column and the labels together: <code>for x, y in zip(X, Y):</code>.',
      tg: { q: 'zip enna pannum? Example kudunga.', a: 'Rendu lists-a position-wise jodi serkkum; names-marks example, for x, y in zip(X, Y).' } },
    { q: 'Name two common errors in Python programs and what causes them.', co: CO, k: 'K1',
      a: 'Any two: <b>IndentationError</b> (a block after : is not indented); <b>IndexError</b> (index ≥ len, e.g. a[len(a)]); <b>KeyError</b> (reading a dict key that does not exist); <b>TypeError</b> (e.g. str + int from input()); off-by-one (range(1, n) skips index 0, no error message). <span class="mk">1 + 1</span>',
      tg: { q: 'Python programs-la rendu common errors, avai yen varudhu nu sollunga.', a: 'IndentationError, IndexError, KeyError, TypeError-la rendu, ovvonnukkum karanam oru line.' } },
    { q: 'Give two reasons for using NumPy arrays instead of Python lists for numerical data.', co: CO, k: 'K2',
      a: '(1) <b>Vectorised maths</b>: operations apply to every element at once (x + 5, x * 2) without loops. (2) <b>Speed</b>: the loops run in compiled C, much faster on large data. Also: multi-dimensional arrays with shape and axis, one dtype, and they are the input format of ML libraries.',
      tg: { q: 'Numbers-ku Python lists badhila NumPy arrays yen? Rendu karanangal.', a: 'Element-wise maths loop illaama, C speed; shape/axis, ML libraries input nu serththu ezhudhalaam.' } },
    { q: 'What are the shape and dtype of np.array([[1.5, 2], [3, 4], [5, 6]])?', co: CO, k: 'K3',
      a: 'shape = <b>(3, 2)</b>: 3 rows, 2 columns. dtype = <b>float64</b>, because one element (1.5) is a float and all elements of an array share one type.',
      tg: { q: 'np.array([[1.5, 2], [3, 4], [5, 6]])-oda shape, dtype enna?', a: '(3, 2); 1.5 irukkuradhaala ellame float64.' } },
    { q: 'Differentiate np.arange and np.linspace with an example.', co: CO, k: 'K2',
      a: '<code>np.arange(a, b, step)</code> uses a step and <b>excludes</b> b: arange(0, 10, 2) = [0 2 4 6 8]. <code>np.linspace(a, b, n)</code> gives n equally spaced points <b>including</b> b: linspace(0, 1, 5) = [0, 0.25, 0.5, 0.75, 1].',
      tg: { q: 'np.arange, np.linspace vithyaasam example-oda.', a: 'arange step, b serkkaadhu; linspace n points, b serkkum. Rendu examples ezhudhunga.' } },
    { q: 'For M of shape (4, 3), what are the shapes of M.sum(), M.sum(axis=0) and M.sum(axis=1)?', co: CO, k: 'K3',
      a: 'M.sum() → a single number (shape ()); M.sum(axis=0) → one sum per column, shape <b>(3,)</b>; M.sum(axis=1) → one sum per row, shape <b>(4,)</b>. The named axis disappears.',
      tg: { q: 'Shape (4, 3) M-ku M.sum(), M.sum(axis=0), M.sum(axis=1) shapes enna?', a: 'Oru number, (3,), (4,) — sonna axis maraiyum nu rule ezhudhunga.' } },
    { q: 'What is a boolean mask in NumPy? How do you count the marks ≥ 50 with it?', co: CO, k: 'K2',
      a: 'A boolean mask is an array of True/False produced by an element-wise condition, e.g. <code>mask = x >= 50</code>. <code>x[mask]</code> keeps the True elements. Since True = 1, <code>mask.sum()</code> is the count and <code>mask.mean()</code> the proportion.',
      tg: { q: 'NumPy boolean mask na enna? Adha vechu ≥ 50 marks epdi ennuvom?', a: 'Condition-la irundhu True/False array; x[mask] filter; mask.sum() count, mask.mean() pangu.' } },
    { q: 'Difference between max and argmax. For x = [3, 8, 5, 8], give both.', co: CO, k: 'K3',
      a: '<code>max</code> returns the largest <b>value</b>: 8. <code>argmax</code> returns its <b>index</b> (the first one on a tie): 1. In ML, argmax of the class scores gives the predicted class.',
      tg: { q: 'max, argmax vithyaasam. x = [3, 8, 5, 8]-ku rendum.', a: 'max = value 8; argmax = index 1 (tie-na first). Predicted class = argmax nu add pannunga.' } },
    { q: 'What does np.unique(y, return_counts=True) return for y = ["b", "a", "b", "b"]?', co: CO, k: 'K3',
      a: `Two arrays: the sorted distinct values <code>['a' 'b']</code> and their counts <code>[1 3]</code>. Proportions = counts / len(y) = [0.25, 0.75]; majority = classes[counts.argmax()] = "b".`,
      tg: { q: 'y = ["b", "a", "b", "b"]-ku np.unique(y, return_counts=True) enna tharum?', a: "['a' 'b'], [1 3]; pangu 0.25, 0.75; majority b." } },
    { q: 'What is broadcasting? Give an example.', co: CO, k: 'K2',
      a: 'Broadcasting is NumPy\'s rule for operating on arrays of different shapes by stretching the smaller one: shapes are compared from the right and sizes must be equal or 1. Example: <code>x - x.mean()</code> subtracts one number from every element; <code>M - M.mean(axis=0)</code> subtracts each column\'s mean from that column.',
      tg: { q: 'Broadcasting na enna? Example.', a: 'Chinna shape-a periya shape-ku neettum; right-la irundhu compare, equal illa 1. x - x.mean() example.' } },
    { q: 'Why do we set a random seed in ML experiments?', co: CO, k: 'K2',
      a: 'A seed fixes the starting state of the random number generator, so the same "random" numbers (data shuffles, train/test splits, initial weights) come out on every run. Results become <b>reproducible</b> and can be checked and compared. Example: <code>rng = np.random.default_rng(42)</code>.',
      tg: { q: 'ML experiments-la yen random seed fix pannrom?', a: 'Ovvoru run-layum ore random numbers → results reproducible, compare panna mudiyum. default_rng(42) example.' } },
    { q: 'Write the mean formula and the matching Python (plain and NumPy).', co: CO, k: 'K3',
      a: `${T(R`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i`)}. Plain Python: <code>sum(x) / len(x)</code> (or an accumulator loop then total / n). NumPy: <code>np.mean(x)</code> or <code>x.mean()</code>. Σ ↔ sum / loop, n ↔ len, fraction ↔ /.`,
      tg: { q: 'Mean formula-um adhukku match aagura Python-um (plain, NumPy) ezhudhunga.', a: 'Formula, sum(x)/len(x), x.mean(); Σ ↔ sum, n ↔ len nu map pannunga.' } },
  ],
  partB: [
    { q: 'Explain the basic building blocks of Python for data processing: variables and types, lists (indexing, slicing, append, len), dictionaries, loops and conditionals, with a short example for each.', marks: 13, co: CO, k: 'K2',
      a: `<b>Variables and types</b> <span class="mk">2 marks</span>: a variable is a name bound to a value; the type is inferred: <code>n = 10</code> (int), <code>m = 70.6</code> (float), <code>s = "Anu"</code> (str), <code>ok = True</code> (bool). / gives float, // floor.<br>
      <b>Lists</b> <span class="mk">3 marks</span>: ordered, mutable sequences. <code>a = [78, 45, 92, 66, 85]</code>; <code>a[0]</code> = 78, <code>a[-1]</code> = 85; slice <code>a[1:4]</code> = [45, 92, 66] (stop excluded, length 4 − 1 = 3); <code>a.append(70)</code>; <code>len(a)</code> = 6.<br>
      <b>Dictionaries</b> <span class="mk">3 marks</span>: key → value maps. Counting labels: <code>counts = {}</code>; <code>for y in labels: counts[y] = counts.get(y, 0) + 1</code> → {"Yes": 9, "No": 5} for Play Tennis.<br>
      <b>Loops</b> <span class="mk">3 marks</span>: <code>for x in a:</code>, <code>for i in range(len(a)):</code>, <code>for k, v in d.items():</code>; accumulator: <code>total = 0; for x in a: total += x</code> implements Σ.<br>
      <b>Conditionals</b> <span class="mk">2 marks</span>: <code>if m >= 75: … elif m >= 50: … else: …</code>; blocks are defined by indentation (4 spaces).`,
      tg: { q: 'Data processing-ku Python building blocks — variables/types, lists, dicts, loops, conditionals — ovvonnukkum example-oda explain pannunga.', a: 'Plan: 5 headings (2+3+3+3+2). Ovvonnukkum definition + oru code line + output. Lists-la index/slice/append/len, dict-la counting pattern, loop-la accumulator = Σ, if-la indentation.' } },
    { q: 'Write a Python program (without NumPy) that reads the marks of n students, and prints the average, the highest mark with the names of all toppers, and the number and percentage of students who passed (≥ 50). Trace it for marks 78, 45, 92, 66, 85, 39, 71, 92, 58, 80.', marks: 13, co: CO, k: 'K3',
      a: `<span class="mk">Program 7 marks</span><pre class="cb">names = ["Anu", "Bala", "Chitra", "Dinesh", "Ezhil", "Farah", "Gokul", "Hema", "Ilango", "Janani"]
marks = [int(p) for p in input().split()]
total = 0
best = marks[0]
for m in marks:
    total = total + m
    if m > best:
        best = m
mean = total / len(marks)
toppers = [n for n, m in zip(names, marks) if m == best]
passed = len([m for m in marks if m >= 50])
print(f"Average {mean:.1f}, top {best}: {toppers}")
print(f"Passed {passed} ({passed / len(marks):.0%})")</pre>
      <span class="mk">Trace 6 marks</span>: total grows 78, 123, 215, 281, 366, 405, 476, 568, 626, 706; best changes 78 → 92 at the third mark; mean = 706 / 10 = 70.6; toppers = [Chitra, Hema]; passed = 8 → 80%.`,
      tg: { q: 'NumPy illaama: n students marks padichu average, highest mark + ella toppers names, pass ennikkai, percentage print pannura program ezhudhi, kudutha marks-ku trace pannunga.', a: 'Plan: input().split() + int → accumulator loop (total, best) → mean = total / n → zip comprehension toppers → pass count. Trace: running total table (706), best 92, mean 70.6, Chitra & Hema, 8 = 80%.' } },
    { q: 'Explain how class labels are counted using a dictionary in Python. Write a function count_labels and use it to compute the class proportions and the majority class of the labels No, No, Yes, Yes, Yes, No, Yes, No, Yes, Yes, Yes, Yes, Yes, No. Why is this pattern important in ML?', marks: 13, co: CO, k: 'K3',
      a: `<span class="mk">Idea 2 marks</span>: a dict maps each class to its count; each label adds 1 to its own entry.<br><span class="mk">Function 4 marks</span><pre class="cb">${escH(PY_COUNT)}</pre>
      <span class="mk">Computation 4 marks</span>: counts = {"No": 5, "Yes": 9}, n = 14; ${T(R`p_{\text{No}} = 5/14 = 0.357`)}, ${T(R`p_{\text{Yes}} = 9/14 = 0.643`)}; majority = <code>max(counts, key=counts.get)</code> = Yes.<br>
      <span class="mk">Importance 3 marks</span>: class proportions are the inputs to entropy ${T(R`-\sum p_c \log_2 p_c`)} and Gini, the priors of Naive Bayes, majority leaves in decision trees, and majority voting in k-NN.`,
      tg: { q: 'Dict-aal class labels epdi ennuvom nu explain panni, count_labels function ezhudhi, kudutha 14 labels-ku pangu, majority kandupidinga. ML-la yen mukkiyam?', a: 'Plan: idea → function code → table of counts (No 5, Yes 9) → 0.357, 0.643 → majority Yes → uses: entropy, Gini, Naive Bayes priors, majority leaf, k-NN voting.' } },
    { q: 'Explain the common errors a beginner makes in Python (IndentationError, off-by-one, integer vs float division, string input, KeyError, IndexError). For each, give a buggy line, the result, and the fix.', marks: 13, co: CO, k: 'K2',
      a: `<table class="t"><tr><th>Error</th><th>Buggy</th><th>Result</th><th>Fix</th></tr>
      <tr><td>IndentationError</td><td>loop body not indented</td><td>program does not start</td><td>4 spaces inside every block</td></tr>
      <tr><td>Off-by-one</td><td><code>for i in range(1, len(a))</code></td><td>a[0] skipped: 628 instead of 706</td><td><code>range(len(a))</code></td></tr>
      <tr><td>// vs /</td><td><code>706 // 10</code></td><td>70 instead of 70.6</td><td><code>/</code></td></tr>
      <tr><td>str input</td><td><code>input() + 5</code></td><td>TypeError</td><td><code>int(input())</code></td></tr>
      <tr><td>KeyError</td><td><code>counts[y] += 1</code> on {}</td><td>KeyError</td><td><code>counts.get(y, 0) + 1</code></td></tr>
      <tr><td>IndexError</td><td><code>a[len(a)]</code></td><td>list index out of range</td><td><code>a[-1]</code> / <code>a[len(a) - 1]</code></td></tr></table>
      <span class="mk">2 marks each + 1 for the conclusion</span>: silent errors (off-by-one, //) are the most dangerous; always check a small case by hand.`,
      tg: { q: 'Beginner Python errors-a (IndentationError, off-by-one, // vs /, str input, KeyError, IndexError) buggy line, result, fix-oda explain pannunga.', a: 'Plan: 6 rows table (error | buggy | result | fix), ovvonnum 2 marks; mudivula "amaidhiyaana errors dhaan dangerous, kaila check pannunga".' } },
    { q: 'What is NumPy? Explain why arrays are preferred over lists, and describe array creation (np.array, arange, linspace, zeros), shape and dtype, indexing and slicing, and element-wise operations, with examples.', marks: 13, co: CO, k: 'K2',
      a: `<span class="mk">Why 3 marks</span>: vectorised element-wise maths, speed (C loops), n-D arrays with shape/axis, one dtype, standard input of ML libraries.<br>
      <span class="mk">Creation 3 marks</span>: <code>np.array([78, 45, 92])</code>; <code>np.arange(0, 10, 2)</code> = [0 2 4 6 8]; <code>np.linspace(0, 1, 5)</code> = [0, .25, .5, .75, 1]; <code>np.zeros((2, 3))</code>.<br>
      <span class="mk">Shape and dtype 2 marks</span>: <code>M = np.array([[78, 65, 90], [45, 52, 60]])</code> → shape (2, 3), dtype int64.<br>
      <span class="mk">Indexing 3 marks</span>: <code>x[0]</code>, <code>x[-1]</code>, <code>x[1:3]</code>; 2-D <code>M[1, 2]</code> = 60, <code>M[:, 0]</code> = column 0, <code>M[0]</code> = row 0.<br>
      <span class="mk">Element-wise 2 marks</span>: <code>x + 5</code>, <code>x * 2</code>, <code>x / 100</code>, <code>x >= 50</code> act on every element.`,
      tg: { q: 'NumPy na enna? Lists-a vida arrays yen better, creation, shape/dtype, indexing/slicing, element-wise operations examples-oda explain pannunga.', a: 'Plan: 5 parts (3+3+2+3+2). Ovvonnukkum code line + output. M[1, 2], M[:, 0] maadhiri 2-D indexing marakkaadheenga.' } },
    { q: 'Explain aggregation functions in NumPy (sum, mean, max, argmax) and the axis parameter. For M = [[78, 65, 90], [45, 52, 60], [92, 88, 95], [66, 70, 58]] (students × subjects) compute M.sum(), M.mean(axis=0), M.mean(axis=1), M.sum(axis=1).argmax() and M.argmax(axis=0).', marks: 15, co: CO, k: 'K3',
      a: `<span class="mk">Theory 5 marks</span>: aggregations reduce many values to one; with axis=0 the rows are reduced (one result per column), with axis=1 the columns (one result per row); the named axis disappears from the shape. argmax returns an index.<br>
      <span class="mk">Computation 10 marks</span>: M.sum() = 859 (mean 71.583); column sums [281, 275, 303] → <b>M.mean(axis=0) = [70.25, 68.75, 75.75]</b>; row sums [233, 157, 275, 194] → <b>M.mean(axis=1) = [77.67, 52.33, 91.67, 64.67]</b>; <b>M.sum(axis=1).argmax() = 2</b> (Chitra, 275); <b>M.argmax(axis=0) = [2, 2, 2]</b> (92, 88, 95 all in row 2). Draw the grid with arrows ↓ for axis=0 and → for axis=1.`,
      tg: { q: 'NumPy aggregations (sum, mean, max, argmax), axis parameter explain panni, kudutha M-ku M.sum(), M.mean(axis=0), M.mean(axis=1), M.sum(axis=1).argmax(), M.argmax(axis=0) kandupidinga.', a: 'Plan: theory (axis=0 keezha → column-ku onnu, axis=1 kurukka → row-ku onnu, shape rule) → grid draw → column sums 281, 275, 303 → /4 → row sums → /3 → argmax 2 → [2 2 2].' } },
    { q: 'What is a boolean mask? Explain how masks are used to filter data, count and compute proportions. For x = [78, 45, 92, 66, 85, 39, 71, 92, 58, 80] find the mask x ≥ 50, x[mask], mask.sum(), mask.mean(), and the mean of each side. Relate this to a decision-tree split.', marks: 13, co: CO, k: 'K3',
      a: `<span class="mk">Definition 2 marks</span>: an element-wise condition gives a True/False array of the same shape.<br>
      <span class="mk">Uses 3 marks</span>: <code>x[mask]</code> filters; <code>~mask</code> negates; <code>&amp;</code>, <code>|</code> combine (with brackets); <code>mask.sum()</code> counts, <code>mask.mean()</code> is a proportion (True = 1).<br>
      <span class="mk">Computation 5 marks</span>: mask = [T, F, T, T, T, F, T, T, T, T]; x[mask] = [78 92 66 85 71 92 58 80]; sum 8; mean 0.8; x[mask].mean() = 622 / 8 = 77.75; x[~mask] = [45 39], mean 42.<br>
      <span class="mk">Tree link 3 marks</span>: a test "feature ≥ t?" is a mask; X[mask] goes to one child and X[~mask] to the other; class counts on each side (np.unique) give the purity used by information gain / Gini.`,
      tg: { q: 'Boolean mask na enna? Filter, count, pangu-ku epdi use aagudhu? Kudutha x-ku mask, x[mask], sum, mean, rendu pakka mean kandupidichu decision-tree split-oda relate pannunga.', a: 'Plan: definition → uses (~, &, |, sum, mean) → computation (8, 0.8, 77.75, 42) → tree: X[mask] left child, X[~mask] right child, ovvoru pakkam np.unique counts.' } },
    { q: 'Write a NumPy program that, for a dataset of ages and diabetes labels, counts the classes, splits the data by age ≥ 45, and reports the class counts and the proportion of Yes on each side. Compute the result for ages 25, 52, 47, 33, 61, 29, 55, 40, 68, 36, 58, 44 with labels No, Yes, Yes, No, Yes, No, Yes, No, Yes, No, No, Yes.', marks: 15, co: CO, k: 'K3',
      a: `<span class="mk">Program 7 marks</span><pre class="cb">import numpy as np
age = np.array([25, 52, 47, 33, 61, 29, 55, 40, 68, 36, 58, 44])
y = np.array(["No", "Yes", "Yes", "No", "Yes", "No", "Yes", "No", "Yes", "No", "No", "Yes"])
print(np.unique(y, return_counts=True))
mask = age >= 45
for name, part in [("age>=45", y[mask]), ("age<45", y[~mask])]:
    c, k = np.unique(part, return_counts=True)
    print(name, dict(zip(c, k)), (part == "Yes").mean())</pre>
      <span class="mk">Result 6 marks</span>: all: No 6, Yes 6 (p = 0.5). age ≥ 45 (52, 47, 61, 55, 68, 58): Yes 5, No 1, p = 5/6 = 0.833. age &lt; 45 (25, 33, 29, 40, 36, 44): Yes 1, No 5, p = 1/6 = 0.167.<br>
      <span class="mk">Interpretation 2 marks</span>: the split makes both sides much purer than the 50–50 parent, so "age ≥ 45?" is a useful decision-tree question.`,
      tg: { q: 'Ages, diabetes labels dataset-ku classes enni, age ≥ 45-aal split panni, ovvoru pakkamum counts, Yes pangu report pannura NumPy program ezhudhi kudutha data-ku result kandupidinga.', a: 'Plan: program (np.unique, mask, y[mask], y[~mask]) → table: all 6/6, left 5/1 (0.833), right 1/5 (0.167) → "parent 50–50-a vida pure, so nalla question".' } },
    { q: 'Explain np.unique with return_counts, broadcasting and random number generation with a seed. Show with examples how each is used in a machine-learning workflow.', marks: 13, co: CO, k: 'K2',
      a: `<span class="mk">np.unique 4 marks</span>: <code>classes, counts = np.unique(y, return_counts=True)</code> → sorted classes and counts; for Play Tennis ['No' 'Yes'], [5 9]; proportions counts / len(y) = [0.357, 0.643]; majority classes[counts.argmax()] = Yes. Used for class balance and priors.<br>
      <span class="mk">Broadcasting 5 marks</span>: arithmetic between different shapes by stretching size-1 / missing dimensions, comparing shapes from the right. <code>x - x.mean()</code> centres data; <code>(X - X.mean(axis=0)) / X.std(axis=0)</code> standardises every feature column ((n, d) with (d,)). (n, d) with (n,) fails; use (n, 1).<br>
      <span class="mk">Random with seed 4 marks</span>: <code>rng = np.random.default_rng(42)</code>; <code>rng.integers</code>, <code>rng.permutation(n)</code> to shuffle before a train/test split; the same seed gives the same numbers, so experiments are reproducible.`,
      tg: { q: 'np.unique(return_counts), broadcasting, seed-oda random numbers explain panni, ML workflow-la epdi use aagudhu nu examples kudunga.', a: 'Plan: unique (counts, pangu, majority) → broadcasting (rule + standardise example + fail case) → seed (default_rng(42), permutation for split, reproducible).' } },
    { q: 'With a table, map each part of the formulas of mean, class proportion and split proportion (Σ, n, counts, conditions) to the Python / NumPy code that computes it. Then compute the mean of 62, 75, 48, 90, 55 and the proportion ≥ 50 both by the formula and by tracing the code.', marks: 13, co: CO, k: 'K3',
      a: `<span class="mk">Mapping table 6 marks</span>: ${T(R`n`)} ↔ <code>len(x)</code>; ${T(R`\sum x_i`)} ↔ accumulator loop / <code>sum(x)</code> / <code>x.sum()</code>; ${T(R`\bar{x}`)} ↔ <code>total / n</code> / <code>x.mean()</code>; ${T(R`n_c`)} ↔ <code>counts.get(y, 0) + 1</code> / <code>np.unique</code>; ${T(R`p_c = n_c / n`)} ↔ <code>counts[c] / len(y)</code>; ${T(R`\{i : x_i \ge t\}`)} ↔ <code>mask = x >= t</code>; ${T(R`|S|/n`)} ↔ <code>mask.mean()</code>; ${T(R`\arg\max`)} ↔ <code>x.argmax()</code>.<br>
      <span class="mk">Formula 3 marks</span>: ${T(R`\sum = 330,\ n = 5,\ \bar{x} = 66`)}; ${T(R`\#\{x_i \ge 50\} = 4,\ p = 0.8`)}.<br>
      <span class="mk">Code trace 4 marks</span>: total 0 → 62 → 137 → 185 → 275 → 330; mean = 330 / 5 = 66.0; mask = [T, T, F, T, T]; mask.sum() = 4; mask.mean() = 0.8. Both methods agree.`,
      tg: { q: 'Mean, class pangu, split pangu formulas-oda ovvoru paguthiyaiyum (Σ, n, counts, conditions) Python / NumPy code-oda table-la map panni, 62, 75, 48, 90, 55-ku mean, ≥ 50 pangu formula-vaalum code trace-aalum kandupidinga.', a: 'Plan: bridge table (8 rows) → formula working (330, 66, 4, 0.8) → running total trace (62, 137, 185, 275, 330) + mask → "rendum ore answer".' } },
  ],
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Mean', R`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i`, 'sum(x) / len(x), or x.mean() in NumPy.'],
  ['Count of a class', R`n_c = \#\{i : y_i = c\} = \sum_i [y_i = c]`, 'counts[y] = counts.get(y, 0) + 1, or np.unique(y, return_counts=True).'],
  ['Class proportion', R`p_c = \frac{n_c}{n},\qquad \sum_c p_c = 1`, 'counts[c] / len(y); the input of entropy, Gini and Naive Bayes.'],
  ['Mask count and proportion', R`\sum_i [x_i \ge t],\qquad \frac{1}{n}\sum_i [x_i \ge t]`, 'mask = x >= t; mask.sum() and mask.mean() (True = 1, False = 0).'],
  ['Slice length', R`|a[i:j]| = j - i \quad (0 \le i \le j \le n)`, 'The stop index j is not included; indices run 0 … n − 1.'],
  ['Mean along an axis', R`\texttt{X.mean(axis=0)}_j = \frac{1}{n}\sum_{i} X_{ij},\quad \texttt{X.mean(axis=1)}_i = \frac{1}{d}\sum_{j} X_{ij}`, 'axis=0: one value per column; axis=1: one value per row.'],
  ['Arg max', R`\arg\max_i x_i = \text{the first } i \text{ with } x_i = \max_k x_k`, 'x.argmax() returns a position, not a value.'],
  ['Centering (broadcasting)', R`x_i - \bar{x}`, 'x - x.mean(): the single number is stretched to every element.'],
];
const PH_TG = {
  'sum(x) / len(x), or x.mean() in NumPy.': `sum(x) / len(x), illa NumPy-la x.mean().`,
  'counts[y] = counts.get(y, 0) + 1, or np.unique(y, return_counts=True).': `counts[y] = counts.get(y, 0) + 1, illa np.unique(y, return_counts=True).`,
  'counts[c] / len(y); the input of entropy, Gini and Naive Bayes.': `counts[c] / len(y); entropy, Gini, Naive Bayes-oda input.`,
  'mask = x >= t; mask.sum() and mask.mean() (True = 1, False = 0).': `mask = x >= t; mask.sum(), mask.mean() (True = 1, False = 0).`,
  'The stop index j is not included; indices run 0 … n − 1.': `Stop index j serkkala; indices 0 … n − 1.`,
  'axis=0: one value per column; axis=1: one value per row.': `axis=0: column-ku oru value; axis=1: row-ku oru value.`,
  'x.argmax() returns a position, not a value.': `x.argmax() position-a return pannum, value illa.`,
  'x - x.mean(): the single number is stretched to every element.': `x - x.mean(): oru number ovvoru element-kkum neelum.`,
};

LESSONS.push({
 num: 6, co: '—', k: 'K2', title: 'Python and NumPy essentials',
 sub: 'Read data into lists, dicts and NumPy arrays, and compute means, class counts, proportions and condition splits by hand and in code',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
