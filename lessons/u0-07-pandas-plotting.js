/* Topic 7 · Pandas tables and plotting (Unit 0 · Maths and Python foundations · K2) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
const sum = a => a.reduce((x, y) => x + y, 0);
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const H = c => { const t = sum(c); return t ? c.reduce((e, x) => x ? e - x / t * Math.log2(x / t) : e, 0) : 0; };
const gini = c => { const t = sum(c); return t ? 1 - c.reduce((s, x) => s + (x / t) ** 2, 0) : 0; };
const mean = a => sum(a) / a.length;
const median = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const ssd = a => { const m = mean(a); return sum(a.map(x => (x - m) ** 2)); };
const esc2 = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* the placement register: 10 final-year students (Name, Dept, CGPA, Internship, Backlogs, Placed) */
const PL_COLS = ['Name', 'Dept', 'CGPA', 'Internship', 'Backlogs', 'Placed'];
const PL = [['Asha','CSE',8.6,'Yes',0,'Yes'],['Bala','ECE',6.9,'No',2,'No'],['Charu','AIDS',7.8,'Yes',0,'Yes'],['Dinesh','MECH',6.2,'No',1,'No'],['Ezhil','AIDS',9.1,'Yes',0,'Yes'],
  ['Farah','CSE',7.2,'No',0,'Yes'],['Gokul','ECE',5.8,'No',3,'No'],['Hari','AIDS',8.0,'No',0,'Yes'],['Indu','CSE',7.5,'Yes',1,'No'],['Janani','ECE',6.6,'Yes',0,'Yes']];
const PL_CSV = `Name,Dept,CGPA,Internship,Backlogs,Placed
${PL.map(r => r.map((v, j) => j === 2 ? v.toFixed(1) : v).join(',')).join('\n')}`;
const PY_CSV = `csv = """${PL_CSV}
"""`;
const PY_PLACE_DF = `place = pd.read_csv(io.StringIO("""${PL_CSV}
"""))`;
/* Play Tennis (Mitchell, Table 3.2) */
const PT_COLS = ['Outlook', 'Temp', 'Humidity', 'Wind', 'Play'];
const PT = [['Sunny','Hot','High','Weak','No'],['Sunny','Hot','High','Strong','No'],['Overcast','Hot','High','Weak','Yes'],['Rain','Mild','High','Weak','Yes'],
  ['Rain','Cool','Normal','Weak','Yes'],['Rain','Cool','Normal','Strong','No'],['Overcast','Cool','Normal','Strong','Yes'],['Sunny','Mild','High','Weak','No'],
  ['Sunny','Cool','Normal','Weak','Yes'],['Rain','Mild','Normal','Weak','Yes'],['Sunny','Mild','Normal','Strong','Yes'],['Overcast','Mild','High','Strong','Yes'],
  ['Overcast','Hot','Normal','Weak','Yes'],['Rain','Mild','High','Strong','No']];
const PY_PLAY = `play = pd.DataFrame({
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
/* the marks sheet with two missing values (NaN) */
const MK_ROWS = [['Asha', 78, 85], ['Bala', null, 64], ['Charu', 91, null], ['Dinesh', 45, 70], ['Ezhil', 82, 88]];
/* 30 CGPA values for the histogram */
const CG30 = [5.6,5.9,6.1,6.3,6.4,6.5,6.7,6.8,6.9,7.0,7.0,7.1,7.2,7.3,7.3,7.4,7.5,7.6,7.7,7.8,7.9,8.0,8.1,8.2,8.4,8.5,8.7,8.9,9.2,9.6];
const histo = (xs, b) => { const lo = Math.min(...xs), hi = Math.max(...xs), w = (hi - lo) / b, c = Array(b).fill(0); xs.forEach(x => { let i = Math.floor((x - lo) / w + 1e-9); if (i >= b) i = b - 1; c[i]++; }); return { c, w, lo, hi }; };

/* small HTML pieces */
const yn = v => `<b style="color:${v === 'Yes' ? 'var(--acc)' : 'var(--red)'}">${v}</b>`;
const HL = 'background:#fff7e6;font-weight:700', DIM = 'opacity:.35';
const plTable = (opt = {}) => `<table class="t mini"><tr><th>${L2s('index', 'index')}</th>${PL_COLS.map((c, j) => `<th${opt.col === j ? ` style="${HL}"` : ''}>${c}</th>`).join('')}${opt.extra ? `<th>${opt.extra[0]}</th>` : ''}</tr>${PL.map((r, i) => `<tr style="${opt.hi && opt.hi.includes(i) ? HL : opt.dim && opt.dim.includes(i) ? DIM : ''}"><td>${i}</td>${r.map((v, j) => `<td${opt.col === j ? ` style="${HL}"` : ''}>${j === 5 ? yn(v) : j === 2 ? v.toFixed(1) : v}</td>`).join('')}${opt.extra ? `<td>${opt.extra[1](r, i)}</td>` : ''}</tr>`).join('')}</table>`;
const ptTable = (hi) => `<table class="t mini"><tr><th>Day</th>${PT_COLS.map(c => `<th>${c}</th>`).join('')}</tr>${PT.map((r, i) => `<tr style="${hi && hi.includes(i) ? HL : ''}"><td>D${i + 1}</td>${r.map((v, j) => `<td>${j === 4 ? yn(v) : v}</td>`).join('')}</tr>`).join('')}</table>`;
const mkTable = rows => `<table class="t"><tr><th></th><th>Name</th><th>Maths</th><th>Python</th></tr>${rows.map((r, i) => `<tr><td>${i}</td><td>${r[0]}</td>${[r[1], r[2]].map(v => `<td>${v === null ? '<b style="color:var(--red)">NaN</b>' : v}</td>`).join('')}</tr>`).join('')}</table>`;
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
/* bar chart in HTML: items [[label, value, colour]] */
const bars = (items, mx, h = 120, fmt = v => String(v)) => { mx = mx || Math.max(...items.map(i => i[1]), 1e-9); return `<div class="chart" style="height:${h + 30}px;max-width:460px">${items.map(([, v, col]) => `<div class="bar"><span>${fmt(v)}</span><div style="height:${Math.max(2, v / mx * h)}px;background:${col || '#2e44b8'}"></div></div>`).join('')}</div><div class="chartx" style="max-width:460px">${items.map(([n]) => `<span>${n}</span>`).join('')}</div>`; };
const crossOf = (rows, a, t) => { const vals = [...new Set(rows.map(r => r[a]))].sort(), cls = [...new Set(rows.map(r => r[t]))].sort(); return { vals, cls, cnt: vals.map(v => cls.map(c => rows.filter(r => r[a] === v && r[t] === c).length)) }; };

/* ---------- Real life first ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? The placement officer and her register', b: `
    <p class="big">Mrs. Kavitha is the placement officer of an engineering college near Coimbatore. Her register has one <b>row per student</b> and one <b>column per fact</b>. The HOD walks in with four questions.</p>
    ${plTable()}
    <ul class="pts">
      <li>"How many students got placed, and what <b>share</b> is that?" → count the Yes in the last column: <b>6 of 10 = 0.6</b>.</li>
      <li>"Is the CGPA of placed students higher?" → average of each group: <b>7.88</b> (placed) vs <b>6.60</b> (not placed).</li>
      <li>"Which students have CGPA ≥ 7.5 <b>and</b> an internship?" → keep only the rows that pass both tests: <b>Asha, Charu, Ezhil, Indu</b>.</li>
      <li>"How does each department do?" → a table of department × placed counts: AIDS 3 of 3, CSE 2 of 3, ECE 1 of 3, MECH 0 of 1.</li>
    </ul>
    <div class="remember"><b>By hand</b> she scans 10 rows four times. With 2000 students that takes a whole day and mistakes creep in. <b>pandas</b> (a Python library) answers each question in <b>one line</b>, and <b>matplotlib</b> draws the picture. Every ML dataset in this course (Play Tennis, Iris, house prices) is exactly such a table.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🏏 <b>IPL scorecards</b>: one row per ball, filter by bowler, average runs</div><div>🏥 <b>Hospital records</b>: one row per patient, count by disease</div><div>🛒 <b>Shop bills</b>: group by item, total sales per day</div><div>🎾 <b>Our ML data</b>: Play Tennis, 14 days × 5 columns</div></div>`,
  tb: `
    <p class="big">Mrs. Kavitha Coimbatore pakkam oru engineering college-la placement officer. Avanga register-la <b>ovvoru student-kkum oru row</b>, <b>ovvoru vishayathukkum oru column</b>. HOD naalu questions-oda varaanga.</p>
    ${plTable()}
    <ul class="pts">
      <li>"Evlo per placed aanaanga, adhu evlo <b>share</b>?" → kadaisi column-la Yes-a ennunga: <b>10-la 6 = 0.6</b>.</li>
      <li>"Placed students-oda CGPA adhigama?" → ovvoru group average: <b>7.88</b> (placed) vs <b>6.60</b> (placed illa).</li>
      <li>"CGPA ≥ 7.5 <b>um</b> internship-um irukura students yaaru?" → rendu test-um pass pannura rows-a mattum vechukkonga: <b>Asha, Charu, Ezhil, Indu</b>.</li>
      <li>"Ovvoru department epdi?" → department × placed counts table: AIDS 3-la 3, CSE 3-la 2, ECE 3-la 1, MECH 1-la 0.</li>
    </ul>
    <div class="remember"><b>Kaila</b> pannaa 10 rows-a naalu thadava paakkanum. 2000 students-na oru naal mulusaa aagum, mistakes-um varum. <b>pandas</b> (oru Python library) ovvoru question-kkum <b>oru line</b>-la answer kudukkum, <b>matplotlib</b> picture varaiyum. Indha course-la ella ML dataset-um (Play Tennis, Iris, house prices) sariyaa idhe maadhiri table dhaan.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🏏 <b>IPL scorecards</b>: ovvoru ball-kkum oru row, bowler-aal filter, average runs</div><div>🏥 <b>Hospital records</b>: ovvoru patient-kkum oru row, disease-aal count</div><div>🛒 <b>Kadai bills</b>: item-aal group, naal-ku mottha sales</div><div>🎾 <b>Namma ML data</b>: Play Tennis, 14 days × 5 columns</div></div>`,
  help: { say: 'A table of students is a dataset: each row is one example, each column one feature, and the last column (Placed) is the answer we may later want to predict. Every HOD question is a counting, averaging or filtering job on this table.',
    words: [['Row', L2s('one student (one example)', 'oru student (oru example)')], ['Column', L2s('one fact about every student (one feature)', 'ella student-kkum oru vishayam (oru feature)')], ['Target', L2s('the column we want to predict: Placed', 'predict panna vendiya column: Placed')]],
    steps: [['Count the placed students and divide by all students.', R`p(\text{Yes}) = \tfrac{6}{10} = 0.6`], ['Average CGPA of the 6 placed students.', R`\tfrac{8.6 + 7.8 + 9.1 + 7.2 + 8.0 + 6.6}{6} = \tfrac{47.3}{6} = 7.883`], ['Average CGPA of the 4 others.', R`\tfrac{6.9 + 6.2 + 5.8 + 7.5}{4} = \tfrac{26.4}{4} = 6.600`], ['Rows with CGPA ≥ 7.5 and Internship = Yes.', R`\{\text{Asha, Charu, Ezhil, Indu}\},\ 4 \text{ rows}`], ['Department × placed counts.', R`\text{AIDS } 3/3,\ \text{CSE } 2/3,\ \text{ECE } 1/3,\ \text{MECH } 0/1`]],
    answer: 'Share placed 0.6; mean CGPA 7.883 vs 6.600; 4 students pass both tests; AIDS has the best record.',
    tg: { say: 'Students table = oru dataset: ovvoru row oru example, ovvoru column oru feature, kadaisi column (Placed) naama appuram predict panna vendiya answer. HOD-oda ovvoru question-um indha table-la counting, averaging illa filtering vela dhaan.',
      steps: ['Placed students-a enni, ella students-aal divide pannunga.', '6 placed students-oda average CGPA.', 'Meedhi 4 per average CGPA.', 'CGPA ≥ 7.5, Internship = Yes rendum irukura rows.', 'Department × placed counts.'],
      answer: 'Placed share 0.6; mean CGPA 7.883 vs 6.600; 4 students rendu test-um pass; AIDS record dhaan best.' } },
  check: { q: 'Which question needs a <b>filter</b> (keeping only some rows)?', opts: [['"How many students are in the register?"', '"Register-la evlo students?"'], ['"Which students have CGPA ≥ 7.5 and an internship?"', '"CGPA ≥ 7.5-um internship-um irukura students yaaru?"'], ['"What are the column names?"', '"Column names enna?"']], ans: 1,
    why: 'A filter keeps only the rows that pass a test (CGPA ≥ 7.5 and Internship = Yes). The other two questions look at the whole table.', hint: 'Which question throws some rows away?',
    tg: { q: 'Endha question-ku <b>filter</b> (sila rows mattum vechukkuradhu) venum?', why: 'Filter oru test pass pannura rows-a mattum vechukkum (CGPA ≥ 7.5, Internship = Yes). Matha rendu questions mottha table-a paakkudhu.', hint: 'Endha question sila rows-a thookki podudhu?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#0f766e', R`n_i = \#\{\text{rows of class } i\}`, 'df["Placed"].value_counts()', 'count of each class (Yes 6, No 4)', 'ovvoru class count (Yes 6, No 4)'],
  ['#0f766e', R`p_i = \frac{n_i}{n}`, 'df["Placed"].value_counts(normalize=True)', 'class proportions, used by entropy and Gini', 'class proportions, entropy-um Gini-um use pannum'],
  ['#c9403a', R`\{x \in S : \text{CGPA}(x) \ge 7.5\}`, 'df[df["CGPA"] >= 7.5]', 'boolean filter: keep the rows that pass the test', 'boolean filter: test pass pannura rows mattum'],
  ['#c9403a', R`|S_v|`, 'len(df[df["Outlook"] == "Sunny"])', 'size of one branch (one value)', 'oru branch (oru value) size'],
  ['#d97706', R`n_{v,c}`, 'pd.crosstab(df["Outlook"], df["Play"])', 'attribute × class counts: the table a tree needs', 'attribute × class counts: tree-ku venum table'],
  ['#2e44b8', R`\bar{x}_g = \frac{1}{n_g}\sum_{x \in g} x`, 'df.groupby("Placed")["CGPA"].mean()', 'the mean of each group', 'ovvoru group mean'],
  ['#6d4bc2', R`\bar{x} = \frac{1}{n}\sum_{i} x_i`, 'df["CGPA"].mean()', 'mean of one column', 'oru column mean'],
  ['#6d4bc2', R`s = \sqrt{\tfrac{\sum (x_i - \bar{x})^2}{n-1}}`, 'df["CGPA"].std()', 'sample standard deviation (pandas divides by n − 1)', 'sample standard deviation (pandas n − 1-aal divide)'],
  ['#6d4bc2', R`\sigma = \sqrt{\tfrac{\sum (x_i - \mu)^2}{n}}`, 'np.std(x)  or  df["CGPA"].std(ddof=0)', 'population standard deviation (divide by n)', 'population standard deviation (n-aal divide)'],
  ['#0f766e', R`(X,\ y)`, 'X = df.drop(columns=["Name", "Placed"]); y = df["Placed"]', 'features and target, ready for a model', 'features, target: model-ku ready'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${esc2(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every formula of this topic is one pandas line', b: `
    <p>${L2s('Before we trace the code, match each piece of maths with the pandas line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru maths piece-ayum adha pannura pandas line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to read a pandas line:</b> start from the table (<code>df</code>), pick the column (<code>["CGPA"]</code>), optionally keep some rows (<code>[mask]</code>) or split into groups (<code>.groupby(...)</code>), and finish with the summary (<code>.mean()</code>, <code>.value_counts()</code>, <code>.std()</code>).', '<b>pandas line-a epdi padikkanum:</b> table-la start (<code>df</code>), column edunga (<code>["CGPA"]</code>), venumna sila rows vechukkonga (<code>[mask]</code>) illa groups-aa piringa (<code>.groupby(...)</code>), kadaisiya summary (<code>.mean()</code>, <code>.value_counts()</code>, <code>.std()</code>).')}</div>`,
  help: { say: 'Each summary in maths (a count, a proportion, a subset, a mean, a standard deviation) has a ready-made pandas method. Knowing the pair lets you check the code by hand and the hand working by code.',
    formula: [[R`p_i = \frac{n_i}{n},\quad \bar{x} = \frac{1}{n}\sum x_i,\quad s^2 = \frac{\sum (x_i - \bar{x})^2}{n-1}`, L2s('the three formulas behind most lines', 'perumbaalaana lines-ku pinnaadi irukura moonu formulas')]],
    steps: [['Counts and proportions of Placed.', R`n_{Yes} = 6,\ n_{No} = 4,\ p = (0.6,\ 0.4)`], ['A subset: CGPA ≥ 7.5.', R`|S| = 5`], ['Group means of CGPA.', R`\bar{x}_{Yes} = 7.883,\ \bar{x}_{No} = 6.600`], ['Standard deviation of CGPA, pandas (n − 1) and numpy (n).', R`s = \sqrt{9.781/9} = 1.0425,\quad \sigma = \sqrt{9.781/10} = 0.9890`]],
    answer: 'value_counts → n_i, normalize=True → p_i, df[mask] → subset, groupby().mean() → group means, std() → s (n − 1).',
    tg: { say: 'Maths-la ovvoru summary-kkum (count, proportion, subset, mean, standard deviation) oru ready-made pandas method irukku. Jodi therinjaa code-a kaila check pannalaam, kai working-a code-la check pannalaam.',
      steps: ['Placed-oda counts, proportions.', 'Oru subset: CGPA ≥ 7.5.', 'CGPA group means.', 'CGPA standard deviation, pandas (n − 1), numpy (n).'],
      answer: 'value_counts → n_i, normalize=True → p_i, df[mask] → subset, groupby().mean() → group means, std() → s (n − 1).' } },
  check: { q: 'Which line gives the <b>class proportions</b> p<sub>i</sub> needed for entropy?', opts: ['<code>df["Play"].value_counts()</code>', '<code>df["Play"].value_counts(normalize=True)</code>', '<code>df["Play"].unique()</code>'], ans: 1,
    why: 'normalize=True divides every count by the number of rows, so the values are n_i / n = p_i (they add up to 1).', hint: 'Proportions add up to 1; counts add up to n.',
    tg: { q: 'Entropy-ku venum <b>class proportions</b> p<sub>i</sub>-a endha line kudukkum?', why: 'normalize=True ovvoru count-ayum rows ennikkai-aal divide pannum, so values = n_i / n = p_i (add panna 1).', hint: 'Proportions add panna 1; counts add panna n.' } } };

/* ---------- the slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'The words', t: 'Words we use in this topic', b: `
    <p class="big">Topic 6 gave us Python lists and NumPy arrays. A <b>table</b> mixes text and numbers, so we need one more tool: <b>pandas</b>.</p>
    <div class="glossary">
      <div><b>DataFrame</b>A table in pandas: rows (examples) × columns (features + the target).</div>
      <div><b>Series</b>One column of a DataFrame: a list of values with an index.</div>
      <div><b>Index</b>The label of each row (0, 1, 2, … by default).</div>
      <div><b>dtype</b>The kind of values in a column: int64, float64, text (object / str), bool.</div>
      <div><b>CSV</b>"Comma-separated values": a table stored as plain text, one line per row.</div>
      <div><b>Boolean mask</b>A column of True / False, one per row; used to keep rows (filtering).</div>
      <div><b>value_counts</b>How many times each value appears in a column.</div>
      <div><b>groupby</b>Split rows into groups by a column, then summarise each group.</div>
      <div><b>crosstab</b>A count table: values of one column × values of another.</div>
      <div><b>NaN</b>"Not a Number": pandas' mark for a missing value.</div>
      <div><b>One-hot encoding</b>Turn a text column into 0/1 columns, one per value.</div>
      <div><b>Mean, median, mode</b>The average, the middle value, the most common value.</div>
      <div><b>Variance, standard deviation</b>How spread out the values are around the mean.</div>
      <div><b>matplotlib</b>The Python library that draws bar charts, histograms, scatter and line plots.</div>
    </div>
    <div class="remember"><b>Our goal:</b> load a table, look at it, pick rows and columns, count and group (the counts that entropy and Gini need in Unit I), clean and encode it, compute the basic statistics by hand and in pandas, and draw the four plots every data scientist uses.</div>`,
    tb: `
    <p class="big">Topic 6 Python lists-um NumPy arrays-um kuduthudhu. <b>Table</b>-la text-um numbers-um kalandhirukkum, so innoru tool venum: <b>pandas</b>.</p>
    <div class="glossary">
      <div><b>DataFrame</b>pandas-la oru table: rows (examples) × columns (features + target).</div>
      <div><b>Series</b>DataFrame-oda oru column: index-oda oru values list.</div>
      <div><b>Index</b>Ovvoru row-oda label (default-aa 0, 1, 2, …).</div>
      <div><b>dtype</b>Column-la irukura values vagai: int64, float64, text (object / str), bool.</div>
      <div><b>CSV</b>"Comma-separated values": plain text-aa store panna table, ovvoru row-kkum oru line.</div>
      <div><b>Boolean mask</b>Ovvoru row-kkum oru True / False irukura column; rows vechukka (filtering) use aagum.</div>
      <div><b>value_counts</b>Oru column-la ovvoru value-um evlo thadava varudhu.</div>
      <div><b>groupby</b>Oru column-aal rows-a groups-aa pirichu, ovvoru group-ayum summarise pannradhu.</div>
      <div><b>crosstab</b>Count table: oru column values × innoru column values.</div>
      <div><b>NaN</b>"Not a Number": missing value-ku pandas podura mark.</div>
      <div><b>One-hot encoding</b>Text column-a ovvoru value-kkum oru 0/1 column-aa maathuradhu.</div>
      <div><b>Mean, median, mode</b>Average, nadu value, adhigama vara value.</div>
      <div><b>Variance, standard deviation</b>Values mean-a suththi evlo parandhu irukku.</div>
      <div><b>matplotlib</b>Bar chart, histogram, scatter, line plot varaiyura Python library.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> table-a load panni, paarthu, rows/columns edutthu, count/group panni (Unit I-la entropy, Gini-ku venum counts), clean/encode panni, basic statistics-a kaila-yum pandas-la-yum kandupidichu, ella data scientist-um use pannura naalu plots-a varaiyanum.</div>`,
    help: { say: 'pandas adds labelled tables on top of NumPy. Every word here is one operation we do on the placement register or on the Play Tennis table.',
      words: [['DataFrame', L2s('a labelled table; each column can have its own dtype', 'label irukura table; ovvoru column-kkum thani dtype irukkalaam')], ['Series', L2s('one labelled column', 'label irukura oru column')], ['NaN', L2s('a missing value', 'missing value')]],
      steps: [['A table of n examples and d columns has shape (n, d).', R`\text{placement: } (10, 6),\quad \text{Play Tennis: } (14, 5)`], ['A column is a Series of n values.', R`\text{df["CGPA"]}: 10 \text{ values}`], ['A mask has one True/False per row; its sum counts the True rows.', R`\text{sum}(\text{CGPA} \ge 7.5) = 5`], ['value_counts / n gives the proportions.', R`p_{Yes} = 6/10 = 0.6`]],
      answer: 'DataFrame = table, Series = column, mask = True/False per row, value_counts / groupby / crosstab = counting tools.',
      tg: { say: 'pandas NumPy mela label irukura tables-a serkkudhu. Inga ovvoru word-um placement register illa Play Tennis table-la naama pannura oru operation.',
        steps: ['n examples, d columns irukura table-oda shape (n, d).', 'Oru column = n values irukura oru Series.', 'Mask-la ovvoru row-kkum oru True/False; adhoda sum True rows-a ennum.', 'value_counts / n = proportions.'],
        answer: 'DataFrame = table, Series = column, mask = row-ku True/False, value_counts / groupby / crosstab = counting tools.' } },
    check: { q: 'In the placement register, what is <b>one row</b>?', opts: [['One student (one example)', 'Oru student (oru example)'], ['One fact such as CGPA (one feature)', 'CGPA maadhiri oru vishayam (oru feature)'], ['The whole table', 'Mottha table']], ans: 0,
      why: 'Rows are examples (students, days, patients). Columns are features. This is the layout every ML library expects.', hint: 'Count the rows: 10. How many students are there?',
      tg: { q: 'Placement register-la <b>oru row</b> enna?', why: 'Rows = examples (students, days, patients). Columns = features. Ella ML library-um idhe layout dhaan expect pannum.', hint: 'Rows-a ennunga: 10. Evlo students irukaanga?' } } },

  { k: 'New word', t: 'DataFrame: a table with labelled rows and columns', b: `
    ${wordBox('DataFrame', 'A table like an Excel sheet inside Python. Each <b>column</b> has a name and holds one kind of value; each <b>row</b> has a label (the index).', `A matrix-like object of shape ${T(R`(n, d)`)}: ${T('n')} rows (examples), ${T('d')} columns. Column ${T('j')} is a vector ${T(R`(x_{1j}, \dots, x_{nj})`)}.`, 'Training data is a DataFrame: the feature columns form X, the target column forms y. scikit-learn, seaborn and most ML tools accept DataFrames directly.', { plain: 'Python-kulla oru Excel sheet maadhiri table. Ovvoru <b>column</b>-kkum oru peru, adhula ore vagai values; ovvoru <b>row</b>-kkum oru label (index).', ml: 'Training data oru DataFrame: feature columns X, target column y. scikit-learn, seaborn, perumbaalaana ML tools DataFrame-a nera edukkum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the table being built. <b>Left:</b> the code (lit line = running now). <b>Right:</b> every value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> kattapadura table. <b>Left:</b> code (light aana line = ippo run aagudhu). <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.')}</p>
    <div class="anim" data-anim="dfbuild"></div>`,
    help: { say: 'A dictionary of equal-length lists becomes a DataFrame: each key becomes a column name, each list becomes the column, and pandas adds a row index 0, 1, 2, …',
      words: [['shape', L2s('(number of rows, number of columns)', '(rows ennikkai, columns ennikkai)')], ['index', L2s('row labels, 0 to n − 1 by default', 'row labels, default-aa 0 to n − 1')], ['column', L2s('a Series: df["CGPA"]', 'oru Series: df["CGPA"]')]],
      formula: [[R`\text{shape} = (n, d)`, L2s('n rows, d columns', 'n rows, d columns')]],
      steps: [['Three keys → three columns.', R`d = 3:\ \text{Name, CGPA, Placed}`], ['Each list has 5 values → 5 rows.', R`n = 5`], ['Shape of the small table.', R`(5, 3)`], ['Shape of the full register (10 students, 6 columns).', R`(10, 6)`], ['Row with index 2 of the small table.', R`\text{Charu},\ 7.8,\ \text{Yes}`]],
      answer: 'pd.DataFrame(dict) → columns from keys, rows from list positions; shape (5, 3) here and (10, 6) for the full register.',
      tg: { say: 'Same length lists irukura dictionary DataFrame aagum: ovvoru key column name, ovvoru list andha column, pandas 0, 1, 2, … row index serkkum.',
        steps: ['Moonu keys → moonu columns.', 'Ovvoru list-layum 5 values → 5 rows.', 'Chinna table shape.', 'Full register shape (10 students, 6 columns).', 'Chinna table-la index 2 row.'],
        answer: 'pd.DataFrame(dict) → keys-la irundhu columns, list positions-la irundhu rows; inga shape (5, 3), full register-ku (10, 6).' } },
    check: { q: 'The Play Tennis table has 14 days and the columns Outlook, Temp, Humidity, Wind, Play. What is <code>df.shape</code>?', opts: ['(14, 5)', '(5, 14)', '70'], ans: 0,
      why: 'shape is (rows, columns): 14 days are rows, 5 columns. It is a tuple, not the total number of cells (70).', hint: 'Rows first, then columns.',
      tg: { q: 'Play Tennis table-la 14 days, columns Outlook, Temp, Humidity, Wind, Play. <code>df.shape</code> enna?', why: 'shape = (rows, columns): 14 days rows, 5 columns. Adhu tuple, mottha cells (70) illa.', hint: 'Modhalla rows, appuram columns.' } } },

  { k: 'Step 1: load and look', t: 'Reading a CSV (from a string) and looking at the table', b: `
    <pre class="cb">import io
import pandas as pd

csv = """Name,Dept,CGPA,Internship,Backlogs,Placed
Asha,CSE,8.6,Yes,0,Yes
Bala,ECE,6.9,No,2,No
...                       (10 lines)
Janani,ECE,6.6,Yes,0,Yes"""
df = pd.read_csv(io.StringIO(csv))    # io.StringIO makes the text behave like a file</pre>
    <table class="t"><tr><th>Command</th><th>What it gives</th><th>For our register</th></tr>
      <tr><td><code>df.head(3)</code></td><td>the first 3 rows (default 5)</td><td>Asha, Bala, Charu</td></tr>
      <tr><td><code>df.shape</code></td><td>(rows, columns)</td><td>(10, 6)</td></tr>
      <tr><td><code>df.columns</code></td><td>the column names</td><td>Name, Dept, CGPA, Internship, Backlogs, Placed</td></tr>
      <tr><td><code>df.dtypes</code></td><td>kind of each column</td><td>CGPA float64, Backlogs int64, the others text (object; newer pandas prints str)</td></tr>
      <tr><td><code>df.info()</code></td><td>rows, non-null count and dtype of every column</td><td>10 non-null in every column (nothing missing)</td></tr>
      <tr><td><code>df.describe()</code></td><td>count, mean, std, min, 25%, 50%, 75%, max of number columns</td><td>CGPA: 10, 7.37, 1.0425, 5.8, 6.675, 7.35, 7.95, 9.1</td></tr></table>
    <div class="remember"><b>Always look before you learn:</b> shape tells how much data you have, dtypes tell which columns are numbers, info shows missing values, describe shows the range and spread. A model trained on a table you never looked at is a guess.</div>`,
    tb: `
    <pre class="cb">import io
import pandas as pd

csv = """Name,Dept,CGPA,Internship,Backlogs,Placed
Asha,CSE,8.6,Yes,0,Yes
Bala,ECE,6.9,No,2,No
...                       (10 lines)
Janani,ECE,6.6,Yes,0,Yes"""
df = pd.read_csv(io.StringIO(csv))    # io.StringIO text-a file maadhiri nadakka vekkum</pre>
    <table class="t"><tr><th>Command</th><th>Enna kudukkum</th><th>Namma register-ku</th></tr>
      <tr><td><code>df.head(3)</code></td><td>first 3 rows (default 5)</td><td>Asha, Bala, Charu</td></tr>
      <tr><td><code>df.shape</code></td><td>(rows, columns)</td><td>(10, 6)</td></tr>
      <tr><td><code>df.columns</code></td><td>column names</td><td>Name, Dept, CGPA, Internship, Backlogs, Placed</td></tr>
      <tr><td><code>df.dtypes</code></td><td>ovvoru column vagai</td><td>CGPA float64, Backlogs int64, matha ellam text (object; pudhu pandas str nu print pannum)</td></tr>
      <tr><td><code>df.info()</code></td><td>rows, ovvoru column-oda non-null count, dtype</td><td>ella column-layum 10 non-null (edhuvum missing illa)</td></tr>
      <tr><td><code>df.describe()</code></td><td>number columns-ku count, mean, std, min, 25%, 50%, 75%, max</td><td>CGPA: 10, 7.37, 1.0425, 5.8, 6.675, 7.35, 7.95, 9.1</td></tr></table>
    <div class="remember"><b>Learn pannradhukku munnaadi paarunga:</b> shape evlo data nu sollum, dtypes endha columns numbers nu sollum, info missing values kaattum, describe range-um spread-um kaattum. Paakkaadha table-la train panna model verum guess.</div>`,
    help: { say: 'read_csv turns comma-separated text into a DataFrame; io.StringIO lets us keep the text inside the program instead of a file. Then four quick looks: shape, dtypes, info, describe.',
      words: [['io.StringIO', L2s('wraps a string so it can be read like a file', 'string-a file maadhiri padikka vekkum')], ['25% / 50% / 75%', L2s('quartiles: a quarter, half, three quarters of the sorted values lie below', 'quartiles: sorted values-la kaal, paadhi, mukkaal keezha irukkum')], ['non-null', L2s('not missing', 'missing illa')]],
      steps: [['Sorted CGPA values.', R`5.8,\ 6.2,\ 6.6,\ 6.9,\ 7.2,\ 7.5,\ 7.8,\ 8.0,\ 8.6,\ 9.1`], ['Mean.', R`\tfrac{73.7}{10} = 7.37`], ['50% (median): position (n − 1) × 0.5 = 4.5, between the 5th and 6th values.', R`7.2 + 0.5(7.5 - 7.2) = 7.35`], ['25%: position 9 × 0.25 = 2.25.', R`6.6 + 0.25(6.9 - 6.6) = 6.675`], ['75%: position 9 × 0.75 = 6.75.', R`7.8 + 0.75(8.0 - 7.8) = 7.95`]],
      answer: 'describe() for CGPA: count 10, mean 7.37, std 1.0425, min 5.8, 25% 6.675, 50% 7.35, 75% 7.95, max 9.1.',
      tg: { say: 'read_csv comma-separated text-a DataFrame aakkum; io.StringIO text-a file-la illaama program-kullaye vechukka udhavum. Appuram naalu quick looks: shape, dtypes, info, describe.',
        steps: ['Sorted CGPA values.', 'Mean.', '50% (median): position (n − 1) × 0.5 = 4.5, 5th, 6th values naduvula.', '25%: position 9 × 0.25 = 2.25.', '75%: position 9 × 0.75 = 6.75.'],
        answer: 'CGPA-ku describe(): count 10, mean 7.37, std 1.0425, min 5.8, 25% 6.675, 50% 7.35, 75% 7.95, max 9.1.' } },
    check: { q: '<code>df.shape</code> is (10, 6). Name and Placed are not features (one is an ID, the other the target). How many <b>feature</b> columns are there?', opts: ['4', '6', '10'], ans: 0,
      why: '6 columns − Name − Placed = 4 features: Dept, CGPA, Internship, Backlogs.', hint: 'Remove the ID column and the target column.',
      tg: { q: '<code>df.shape</code> = (10, 6). Name, Placed features illa (onnu ID, innonnu target). Evlo <b>feature</b> columns?', why: '6 columns − Name − Placed = 4 features: Dept, CGPA, Internship, Backlogs.', hint: 'ID column-ayum target column-ayum remove pannunga.' } } },

  { k: 'Step 2: select', t: 'Picking columns and rows: [ ], [[ ]], .loc and .iloc', b: `
    <table class="t"><tr><th>Code</th><th>Meaning</th><th>Result on our register</th></tr>
      <tr><td><code>df["CGPA"]</code></td><td>one column → a <b>Series</b></td><td>10 values 8.6, 6.9, …, 6.6</td></tr>
      <tr><td><code>df[["Name", "CGPA"]]</code></td><td>a list of columns → a <b>DataFrame</b></td><td>10 rows × 2 columns</td></tr>
      <tr><td><code>df.loc[2, "Name"]</code></td><td>row <b>label</b> 2, column <b>name</b> "Name"</td><td>'Charu'</td></tr>
      <tr><td><code>df.iloc[2, 2]</code></td><td>row <b>position</b> 2, column <b>position</b> 2</td><td>7.8</td></tr>
      <tr><td><code>df.loc[1:3, "Name"]</code></td><td>labels 1 to 3, <b>end included</b></td><td>Bala, Charu, Dinesh (3 rows)</td></tr>
      <tr><td><code>df.iloc[1:3, 0]</code></td><td>positions 1 and 2, <b>end excluded</b> (like Python slices)</td><td>Bala, Charu (2 rows)</td></tr>
      <tr><td><code>df.iloc[:, :-1]</code></td><td>all rows, every column except the last</td><td>the 5 non-target columns</td></tr></table>
    <div class="remember"><b>loc = labels, iloc = integer positions.</b> With the default index (0, 1, 2, …) the labels and positions look the same, but slices differ: <code>loc[1:3]</code> includes 3, <code>iloc[1:3]</code> stops before 3. Single brackets give one column; double brackets give a table.</div>`,
    tb: `
    <table class="t"><tr><th>Code</th><th>Artham</th><th>Namma register-la result</th></tr>
      <tr><td><code>df["CGPA"]</code></td><td>oru column → oru <b>Series</b></td><td>10 values 8.6, 6.9, …, 6.6</td></tr>
      <tr><td><code>df[["Name", "CGPA"]]</code></td><td>columns list → oru <b>DataFrame</b></td><td>10 rows × 2 columns</td></tr>
      <tr><td><code>df.loc[2, "Name"]</code></td><td>row <b>label</b> 2, column <b>peru</b> "Name"</td><td>'Charu'</td></tr>
      <tr><td><code>df.iloc[2, 2]</code></td><td>row <b>position</b> 2, column <b>position</b> 2</td><td>7.8</td></tr>
      <tr><td><code>df.loc[1:3, "Name"]</code></td><td>labels 1 to 3, <b>end-um serthu</b></td><td>Bala, Charu, Dinesh (3 rows)</td></tr>
      <tr><td><code>df.iloc[1:3, 0]</code></td><td>positions 1, 2, <b>end illaama</b> (Python slice maadhiri)</td><td>Bala, Charu (2 rows)</td></tr>
      <tr><td><code>df.iloc[:, :-1]</code></td><td>ella rows, kadaisi column thavira ellam</td><td>target illaadha 5 columns</td></tr></table>
    <div class="remember"><b>loc = labels, iloc = integer positions.</b> Default index-la (0, 1, 2, …) labels-um positions-um ore maadhiri theriyum, aana slices vera: <code>loc[1:3]</code> 3-a serkkum, <code>iloc[1:3]</code> 3-ku munnaadi nikkum. Single brackets oru column; double brackets oru table.</div>`,
    help: { say: 'There are two ways to address a cell: by its labels (loc) or by its integer positions (iloc). Slices with loc include the end label; slices with iloc follow the Python rule and exclude the end.',
      words: [['label', L2s('the name of a row (index) or column', 'row (index) illa column-oda peru')], ['position', L2s('0, 1, 2, … counted from the top / left', 'mela / left-la irundhu 0, 1, 2, … ennuradhu')], ['slice a:b', L2s('a range of rows', 'rows range')]],
      steps: [['loc with one label and one name.', R`\text{df.loc[2, "Name"]} = \text{Charu}`], ['iloc: row 2, column 2 (Name 0, Dept 1, CGPA 2).', R`\text{df.iloc[2, 2]} = 7.8`], ['loc slice 1:3 includes 3.', R`\{1, 2, 3\} \Rightarrow 3 \text{ rows}`], ['iloc slice 1:3 excludes 3.', R`\{1, 2\} \Rightarrow 2 \text{ rows}`]],
      answer: 'loc[1:3] → 3 rows (Bala, Charu, Dinesh); iloc[1:3] → 2 rows (Bala, Charu).',
      tg: { say: 'Oru cell-a address panna rendu vazhi: labels-aal (loc) illa integer positions-aal (iloc). loc slices end label-a serkkum; iloc slices Python rule follow panni end-a serkkaadhu.',
        steps: ['Oru label, oru name-oda loc.', 'iloc: row 2, column 2 (Name 0, Dept 1, CGPA 2).', 'loc slice 1:3, 3-um serthu.', 'iloc slice 1:3, 3 illaama.'],
        answer: 'loc[1:3] → 3 rows (Bala, Charu, Dinesh); iloc[1:3] → 2 rows (Bala, Charu).' } },
    check: { q: 'With the default index, what does <code>print(len(df.loc[0:4]), len(df.iloc[0:4]))</code> print?', opts: ['5 4', '4 4', '4 5'], ans: 0,
      why: 'loc[0:4] takes labels 0, 1, 2, 3, 4 (end included) → 5 rows. iloc[0:4] takes positions 0 to 3 → 4 rows.', hint: 'loc includes the end label; iloc does not.',
      tg: { q: 'Default index-la <code>print(len(df.loc[0:4]), len(df.iloc[0:4]))</code> enna print pannum?', why: 'loc[0:4] labels 0, 1, 2, 3, 4 (end serthu) → 5 rows. iloc[0:4] positions 0 to 3 → 4 rows.', hint: 'loc end label-a serkkum; iloc serkkaadhu.' } } },

  { k: 'New word', t: 'Boolean filtering: keep the rows that pass a test', b: `
    ${wordBox('Boolean mask (filter)', 'Ask a yes/no question of every row ("is CGPA at least 7.5?"). The answers form a column of True / False. Putting it inside <code>df[ … ]</code> keeps only the True rows.', `The subset ${T(R`S' = \{x \in S : \text{CGPA}(x) \ge 7.5\}`)}. Two tests: ${T(R`\land`)} is <code>&amp;</code>, ${T(R`\lor`)} is <code>|</code>, ${T(R`\lnot`)} is <code>~</code>. ${T(R`|S'| = \sum \text{mask}`)} because True counts as 1.`, 'Filtering makes the subsets S<sub>v</sub> of a decision tree (all Sunny days), removes bad rows before training, and splits data into classes.', { plain: 'Ovvoru row-kittayum oru yes/no question kelunga ("CGPA kammiyaa 7.5 aavadhu irukka?"). Answers oru True / False column aagum. Adha <code>df[ … ]</code>-kulla pottaa True rows mattum irukkum.', ml: 'Filtering decision tree-oda subsets S<sub>v</sub>-a (ella Sunny days) pannum, training-ku munnaadi kettu pona rows-a remove pannum, data-va classes-aa pirikkum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Watch the mask being built row by row, then the rows that survive. Note the brackets around each test when two tests are joined with <code>&amp;</code>.', 'Mask row by row kattapadradhaiyum, appuram thappikkura rows-ayum paarunga. Rendu tests-a <code>&amp;</code>-aal serkkum bodhu ovvoru test-ayum brackets-kulla podunga.')}</p>
    <div class="anim" data-anim="filter"></div>`,
    help: { say: 'A comparison on a column gives one True/False per row. Indexing the DataFrame with it keeps the True rows. The sum of the mask is the number of rows kept, and its mean is the share kept.',
      words: [['&', L2s('and: both tests must be True', 'and: rendu test-um True aaganum')], ['|', L2s('or: at least one test True', 'or: kammiyaa onnu True')], ['~', L2s('not: flips True and False', 'not: True-a False-aa maathum')]],
      formula: [[R`|S'| = \sum_{i=1}^{n} \mathbb{1}[\text{test}(x_i)]`, L2s('rows kept = number of True', 'vechukkura rows = True ennikkai')]],
      steps: [['Test every CGPA against 7.5.', R`8.6\,\checkmark\ 6.9\,\times\ 7.8\,\checkmark\ 6.2\,\times\ 9.1\,\checkmark\ 7.2\,\times\ 5.8\,\times\ 8.0\,\checkmark\ 7.5\,\checkmark\ 6.6\,\times`], ['Count the True values.', R`\text{mask.sum()} = 5`], ['Share of rows kept.', R`\text{mask.mean()} = 5/10 = 0.5`], ['Add the second test Internship = Yes (Hari has none).', R`\{\text{Asha, Charu, Ezhil, Indu}\} \Rightarrow 4`]],
      answer: 'CGPA ≥ 7.5 keeps 5 rows; adding Internship = Yes keeps 4.',
      tg: { say: 'Column mela comparison ovvoru row-kkum oru True/False kudukkum. Adha vechu DataFrame-a index pannaa True rows irukkum. Mask sum = vechukkura rows ennikkai, mean = vechukkura share.',
        steps: ['Ovvoru CGPA-vayum 7.5-oda compare pannunga.', 'True values-a ennunga.', 'Vechukkura rows share.', 'Rendaavadhu test Internship = Yes serunga (Hari-kku illa).'],
        answer: 'CGPA ≥ 7.5 → 5 rows; Internship = Yes-um serthaa 4.' } },
    check: { q: 'Which line keeps students with CGPA ≥ 7.5 <b>and</b> an internship?', opts: ['<code>df[df["CGPA"] >= 7.5 and df["Internship"] == "Yes"]</code>', '<code>df[(df["CGPA"] >= 7.5) &amp; (df["Internship"] == "Yes")]</code>', '<code>df["CGPA" >= 7.5, "Internship" == "Yes"]</code>'], ans: 1,
      why: 'For columns, "and" must be the element-wise operator &, and each test needs its own brackets because & binds tighter than >= and ==. Python\'s "and" raises "truth value of a Series is ambiguous".', hint: 'Columns use &, | and ~, with brackets.',
      tg: { q: 'CGPA ≥ 7.5 <b>um</b> internship-um irukura students-a endha line vechukkum?', why: 'Columns-ku "and" element-wise operator & aaganum, & >=, ==-a vida munnaadi bind aagaradhaala ovvoru test-kkum thani brackets venum. Python "and" "truth value of a Series is ambiguous" error kudukkum.', hint: 'Columns-ku &, |, ~ brackets-oda.' } } },

  { k: 'Step 3: count', t: 'value_counts: counts, then proportions p<sub>i</sub> (for entropy and Gini)', b: `
    <div class="pickrow" style="align-items:flex-start">
      <div><b>df["Placed"].value_counts()</b><table class="t"><tr><th>Placed</th><th>count</th></tr><tr><td>Yes</td><td>6</td></tr><tr><td>No</td><td>4</td></tr></table>
      <b>…value_counts(normalize=True)</b><table class="t"><tr><th>Placed</th><th>proportion</th></tr><tr><td>Yes</td><td>0.6</td></tr><tr><td>No</td><td>0.4</td></tr></table></div>
      <div>${bars([['Yes', 6, '#0f766e'], ['No', 4, '#c9403a']], 6)}</div></div>
    <div class="fbox">${T(R`p_i = \frac{n_i}{n}`)} &nbsp; → &nbsp; ${T(R`\text{Entropy} = -\sum_i p_i \log_2 p_i`)}, &nbsp; ${T(R`\text{Gini} = 1 - \sum_i p_i^2`)}</div>
    <table class="t"><tr><th>Table</th><th>counts</th><th>p<sub>i</sub></th><th>Entropy</th><th>Gini</th></tr>
      <tr><td>Placement (Placed)</td><td>Yes 6, No 4</td><td>0.6, 0.4</td><td>0.971</td><td>0.480</td></tr>
      <tr><td>Play Tennis (Play)</td><td>Yes 9, No 5</td><td>0.643, 0.357</td><td>0.940</td><td>0.459</td></tr></table>
    <div class="remember"><b>value_counts sorts by count</b> (largest first), not alphabetically. <code>normalize=True</code> gives the class proportions directly: these are exactly the p<sub>i</sub> that entropy (Topic 12) and the Gini index (Topic 17) start from. Two lines of pandas = the first line of every decision-tree calculation.</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start">
      <div><b>df["Placed"].value_counts()</b><table class="t"><tr><th>Placed</th><th>count</th></tr><tr><td>Yes</td><td>6</td></tr><tr><td>No</td><td>4</td></tr></table>
      <b>…value_counts(normalize=True)</b><table class="t"><tr><th>Placed</th><th>proportion</th></tr><tr><td>Yes</td><td>0.6</td></tr><tr><td>No</td><td>0.4</td></tr></table></div>
      <div>${bars([['Yes', 6, '#0f766e'], ['No', 4, '#c9403a']], 6)}</div></div>
    <div class="fbox">${T(R`p_i = \frac{n_i}{n}`)} &nbsp; → &nbsp; ${T(R`\text{Entropy} = -\sum_i p_i \log_2 p_i`)}, &nbsp; ${T(R`\text{Gini} = 1 - \sum_i p_i^2`)}</div>
    <table class="t"><tr><th>Table</th><th>counts</th><th>p<sub>i</sub></th><th>Entropy</th><th>Gini</th></tr>
      <tr><td>Placement (Placed)</td><td>Yes 6, No 4</td><td>0.6, 0.4</td><td>0.971</td><td>0.480</td></tr>
      <tr><td>Play Tennis (Play)</td><td>Yes 9, No 5</td><td>0.643, 0.357</td><td>0.940</td><td>0.459</td></tr></table>
    <div class="remember"><b>value_counts count-aal sort pannum</b> (periyadhu modhalla), alphabet order illa. <code>normalize=True</code> class proportions-a nera kudukkum: idhu dhaan entropy (Topic 12), Gini index (Topic 17) start pannura p<sub>i</sub>. Rendu pandas lines = ovvoru decision-tree calculation-oda first line.</div>`,
    help: { say: 'value_counts counts how often each value appears. Dividing by the number of rows (normalize=True) gives proportions, and proportions feed straight into entropy and Gini.',
      words: [['n_i', L2s('number of rows of class i', 'class i rows ennikkai')], ['p_i', L2s('share of class i, between 0 and 1', 'class i share, 0-kkum 1-kkum naduvula')], ['normalize=True', L2s('divide the counts by n', 'counts-a n-aal divide')]],
      formula: [[R`p_i = \frac{n_i}{n},\qquad \sum_i p_i = 1`, L2s('proportions add up to 1', 'proportions add panna 1')]],
      symbols: [[T('n'), L2s('number of rows', 'rows ennikkai'), '10'], [T(R`n_{Yes}`), L2s('placed students', 'placed students'), '6'], [T(R`p_{Yes}`), L2s('share placed', 'placed share'), '0.6']],
      steps: [['Proportions for the register.', R`p_{Yes} = \tfrac{6}{10} = 0.6,\ \ p_{No} = \tfrac{4}{10} = 0.4`], ['Entropy.', R`-0.6\log_2 0.6 - 0.4\log_2 0.4 = 0.4422 + 0.5288 = 0.971`], ['Gini.', R`1 - (0.36 + 0.16) = 0.48`], ['Play Tennis proportions.', R`\tfrac{9}{14} = 0.643,\ \ \tfrac{5}{14} = 0.357`], ['Play Tennis entropy and Gini.', R`H = 0.940,\quad G = 1 - (0.4133 + 0.1276) = 0.459`]],
      answer: 'Register: p = (0.6, 0.4), H = 0.971, Gini = 0.48. Play Tennis: p = (0.643, 0.357), H = 0.940, Gini = 0.459.',
      tg: { say: 'value_counts ovvoru value-um evlo thadava varudhu nu ennum. Rows ennikkai-aal divide panna (normalize=True) proportions kidaikkum; proportions nera entropy, Gini-kulla pogum.',
        steps: ['Register-ku proportions.', 'Entropy.', 'Gini.', 'Play Tennis proportions.', 'Play Tennis entropy, Gini.'],
        answer: 'Register: p = (0.6, 0.4), H = 0.971, Gini = 0.48. Play Tennis: p = (0.643, 0.357), H = 0.940, Gini = 0.459.' } },
    check: { q: 'Play Tennis: <code>value_counts(normalize=True)</code> gives Yes 0.643. What is the proportion of No?', opts: ['0.357', '5', '0.643'], ans: 0,
      why: 'Proportions add up to 1: 1 − 0.643 = 0.357 (= 5/14).', hint: 'What must the two proportions add up to?',
      tg: { q: 'Play Tennis: <code>value_counts(normalize=True)</code> Yes 0.643 kudukkudhu. No proportion enna?', why: 'Proportions add panna 1: 1 − 0.643 = 0.357 (= 5/14).', hint: 'Rendu proportions-um add panna evlo varanum?' } } },

  { k: 'New word', t: 'groupby and crosstab: the counts a decision tree needs', b: `
    ${wordBox('groupby and crosstab', '<b>groupby</b>: put the rows into piles by one column (all Sunny days together), then summarise each pile (mean, count). <b>crosstab</b>: count how many rows have each pair of values (Outlook × Play).', `groupby mean: ${T(R`\bar{x}_g = \frac{1}{n_g}\sum_{x \in g} x`)}. crosstab cell: ${T(R`n_{v,c} = \#\{x : A(x) = v,\ y(x) = c\}`)}; row sums ${T(R`|S_v|`)}, column sums ${T(R`n_c`)}.`, 'Each row of the crosstab is one branch of a decision tree with its class counts, ready for entropy, gain and Gini. groupby also gives class-wise means (Naive Bayes, Unit II).', { plain: '<b>groupby</b>: oru column-aal rows-a kuviyal-aa podunga (ella Sunny days ondraa), appuram ovvoru kuviyalaiyum summarise (mean, count). <b>crosstab</b>: ovvoru value jodi-kkum (Outlook × Play) evlo rows nu ennunga.', ml: 'Crosstab-oda ovvoru row-um decision tree-oda oru branch, adhoda class counts-oda; entropy, gain, Gini-ku ready. groupby class-wise means-um kudukkum (Naive Bayes, Unit II).' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Watch the 14 Play Tennis days drop into the crosstab one by one. pandas lists values in sorted order, so the columns are No then Yes.', '14 Play Tennis days oru oru-aa crosstab-kulla vizhuradha paarunga. pandas values-a sorted order-la podum, so columns No appuram Yes.')}</p>
    <div class="anim" data-anim="crosstab"></div>`,
    help: { say: 'groupby splits the table into groups and summarises each one; crosstab counts the rows for every (value, class) pair. The crosstab of an attribute with the class is exactly the table we use to compute entropy and information gain.',
      words: [['groupby("Placed")["CGPA"].mean()', L2s('mean CGPA of each Placed group', 'ovvoru Placed group-oda mean CGPA')], ['pd.crosstab(a, b)', L2s('count table of a × b', 'a × b count table')], ['normalize="index"', L2s('turn each row into proportions', 'ovvoru row-ayum proportions-aa maathu')]],
      steps: [['groupby mean on the register.', R`\bar{x}_{Yes} = \tfrac{47.3}{6} = 7.883,\ \ \bar{x}_{No} = \tfrac{26.4}{4} = 6.600`], ['crosstab(Outlook, Play) rows [No, Yes].', R`\text{Overcast } [0, 4],\ \text{Rain } [2, 3],\ \text{Sunny } [3, 2]`], ['Row sums = branch sizes.', R`4 + 5 + 5 = 14`], ['Column sums = class counts.', R`5 \text{ No},\ 9 \text{ Yes}`], ['Entropy of the Sunny row.', R`H([3, 2]) = 0.4422 + 0.5288 = 0.971`]],
      answer: 'groupby gives 7.883 vs 6.600; the Outlook crosstab is [0, 4], [2, 3], [3, 2] (No, Yes): Overcast is pure, Sunny and Rain have entropy 0.971.',
      tg: { say: 'groupby table-a groups-aa pirichu ovvonnaiyum summarise pannum; crosstab ovvoru (value, class) jodi-kkum rows-a ennum. Attribute × class crosstab dhaan entropy, information gain kandupidikka naama use pannura table.',
          steps: ['Register-la groupby mean.', 'crosstab(Outlook, Play) rows [No, Yes].', 'Row sums = branch sizes.', 'Column sums = class counts.', 'Sunny row entropy.'],
        answer: 'groupby 7.883 vs 6.600 kudukkum; Outlook crosstab [0, 4], [2, 3], [3, 2] (No, Yes): Overcast pure, Sunny, Rain entropy 0.971.' } },
    check: { q: 'In <code>pd.crosstab(df["Outlook"], df["Play"])</code>, which row is <b>pure</b> (all one class)?', opts: ['Overcast [0 No, 4 Yes]', 'Rain [2 No, 3 Yes]', 'Sunny [3 No, 2 Yes]'], ans: 0,
      why: 'Overcast has 0 No and 4 Yes: every Overcast day is Yes, so its entropy is 0 and a tree makes it a leaf at once.', hint: 'Look for a row with a zero.',
      tg: { q: '<code>pd.crosstab(df["Outlook"], df["Play"])</code>-la endha row <b>pure</b> (ellam ore class)?', why: 'Overcast-la 0 No, 4 Yes: ella Overcast day-um Yes, so entropy 0, tree adha udane leaf aakkum.', hint: 'Zero irukura row-a paarunga.' } } },

  { k: 'Step 4: clean', t: 'Missing values, a new column, sorting', b: `
    <div class="pickrow" style="align-items:flex-start"><div><b>marks</b> (two values missing)${mkTable(MK_ROWS)}</div>
    <div><pre class="cb">marks.isna().sum()          # Maths 1, Python 1
marks["Maths"].mean()       # 74.0  (NaN is skipped)
marks["Maths"] = marks["Maths"].fillna(marks["Maths"].mean())
marks["Python"] = marks["Python"].fillna(marks["Python"].mean())
marks["Total"] = marks["Maths"] + marks["Python"]
marks.sort_values("Total", ascending=False)
marks.dropna()              # (on the original) keeps 3 rows</pre></div></div>
    <table class="t"><tr><th>after fillna + Total, sorted</th><th>Maths</th><th>Python</th><th>Total</th></tr>
      <tr><td>Ezhil</td><td>82</td><td>88</td><td>170</td></tr><tr><td>Charu</td><td>91</td><td><b>76.75</b></td><td>167.75</td></tr><tr><td>Asha</td><td>78</td><td>85</td><td>163</td></tr><tr><td>Bala</td><td><b>74</b></td><td>64</td><td>138</td></tr><tr><td>Dinesh</td><td>45</td><td>70</td><td>115</td></tr></table>
    <div class="remember"><b>Two choices for a missing value:</b> <code>dropna()</code> throws the row away (safe when few rows are affected, wasteful otherwise); <code>fillna(value)</code> puts a guess in its place (mean or median for numbers, the mode for text). <code>fillna</code> returns a <b>new</b> column: assign it back (<code>df["c"] = df["c"].fillna(…)</code>) or nothing changes.</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div><b>marks</b> (rendu values missing)${mkTable(MK_ROWS)}</div>
    <div><pre class="cb">marks.isna().sum()          # Maths 1, Python 1
marks["Maths"].mean()       # 74.0  (NaN skip aagum)
marks["Maths"] = marks["Maths"].fillna(marks["Maths"].mean())
marks["Python"] = marks["Python"].fillna(marks["Python"].mean())
marks["Total"] = marks["Maths"] + marks["Python"]
marks.sort_values("Total", ascending=False)
marks.dropna()              # (original-la) 3 rows irukkum</pre></div></div>
    <table class="t"><tr><th>fillna + Total-ku appuram, sorted</th><th>Maths</th><th>Python</th><th>Total</th></tr>
      <tr><td>Ezhil</td><td>82</td><td>88</td><td>170</td></tr><tr><td>Charu</td><td>91</td><td><b>76.75</b></td><td>167.75</td></tr><tr><td>Asha</td><td>78</td><td>85</td><td>163</td></tr><tr><td>Bala</td><td><b>74</b></td><td>64</td><td>138</td></tr><tr><td>Dinesh</td><td>45</td><td>70</td><td>115</td></tr></table>
    <div class="remember"><b>Missing value-ku rendu choice:</b> <code>dropna()</code> row-a thookki podum (konjam rows-na safe, illaatti waste); <code>fillna(value)</code> andha idathula oru guess podum (numbers-ku mean illa median, text-ku mode). <code>fillna</code> oru <b>pudhu</b> column return pannum: thirumba assign pannunga (<code>df["c"] = df["c"].fillna(…)</code>), illaatti edhuvum maaraadhu.</div>`,
    help: { say: 'Real tables have holes. Find them with isna, then drop the rows or fill the holes. A new column is just an assignment of a calculation; sort_values orders the rows by a column.',
      words: [['isna()', L2s('True where a value is missing', 'value missing-aa irukura idathula True')], ['fillna(v)', L2s('replace missing values with v', 'missing values-a v-aal maathu')], ['dropna()', L2s('remove rows that have a missing value', 'missing value irukura rows-a remove')], ['sort_values', L2s('order rows by a column', 'oru column-aal rows-a order pannu')]],
      steps: [['Count missing values per column.', R`\text{Maths } 1,\ \ \text{Python } 1`], ['Mean of Maths without the NaN.', R`\tfrac{78 + 91 + 45 + 82}{4} = \tfrac{296}{4} = 74.0`], ['Mean of Python without the NaN.', R`\tfrac{85 + 64 + 70 + 88}{4} = \tfrac{307}{4} = 76.75`], ['New column Total for Charu and Bala.', R`91 + 76.75 = 167.75,\quad 74 + 64 = 138`], ['dropna on the original keeps the complete rows.', R`5 - 2 = 3 \text{ rows (Asha, Dinesh, Ezhil)}`]],
      answer: 'Fill values: Maths 74.0, Python 76.75; top Total: Ezhil 170; dropna keeps 3 rows.',
      tg: { say: 'Real tables-la ottai irukkum. isna-vaal kandupidichu, rows-a drop pannunga illa ottaiya fill pannunga. Pudhu column = oru calculation-a assign pannradhu; sort_values oru column-aal rows-a order pannum.',
        steps: ['Ovvoru column-layum missing values ennunga.', 'NaN illaama Maths mean.', 'NaN illaama Python mean.', 'Charu, Bala-ku Total column.', 'Original-la dropna complete rows-a vechukkum.'],
        answer: 'Fill values: Maths 74.0, Python 76.75; top Total: Ezhil 170; dropna 3 rows vechukkum.' } },
    check: { q: 'You run <code>marks["Maths"].fillna(74)</code> on a line by itself and then <code>marks["Maths"].isna().sum()</code>. What is printed?', opts: ['1 (nothing changed)', '0', 'an error'], ans: 0,
      why: 'fillna returns a new Series; without assigning it back (marks["Maths"] = …) the table keeps its NaN.', hint: 'Was the result stored anywhere?',
      tg: { q: '<code>marks["Maths"].fillna(74)</code>-a thaniya oru line-la run panni, appuram <code>marks["Maths"].isna().sum()</code>. Enna print aagum?', why: 'fillna pudhu Series return pannum; thirumba assign pannaama (marks["Maths"] = …) table-la NaN appadiye irukkum.', hint: 'Result enga-yaavadhu store aachaa?' } } },

  { k: 'Step 5: encode and split', t: 'Encoding categories (map, get_dummies) and splitting X and y', b: `
    <pre class="cb">df["Internship"] = df["Internship"].map({"No": 0, "Yes": 1})     # two values → 0 / 1
dummies = pd.get_dummies(df["Dept"], prefix="Dept", dtype=int)  # one 0/1 column per value
X = pd.concat([df[["CGPA", "Internship", "Backlogs"]], dummies], axis=1)
y = df["Placed"].map({"No": 0, "Yes": 1})
print(X.shape, y.shape)        # (10, 7) (10,)</pre>
    <table class="t"><tr><th>Dept</th><th>Dept_AIDS</th><th>Dept_CSE</th><th>Dept_ECE</th><th>Dept_MECH</th></tr>
      <tr><td>CSE (Asha)</td><td>0</td><td>1</td><td>0</td><td>0</td></tr><tr><td>ECE (Bala)</td><td>0</td><td>0</td><td>1</td><td>0</td></tr><tr><td>AIDS (Charu)</td><td>1</td><td>0</td><td>0</td><td>0</td></tr><tr><td>MECH (Dinesh)</td><td>0</td><td>0</td><td>0</td><td>1</td></tr></table>
    <div class="remember"><b>Why not just write AIDS = 0, CSE = 1, ECE = 2, MECH = 3?</b> Then the model believes MECH is "three times" CSE and that ECE lies between CSE and MECH: an order that does not exist. One-hot columns carry no fake order. For Play Tennis, get_dummies turns the 4 attributes into 3 + 3 + 2 + 2 = <b>10</b> columns, so X has shape (14, 10) and y has shape (14,).</div>`,
    tb: `
    <pre class="cb">df["Internship"] = df["Internship"].map({"No": 0, "Yes": 1})     # rendu values → 0 / 1
dummies = pd.get_dummies(df["Dept"], prefix="Dept", dtype=int)  # ovvoru value-kkum oru 0/1 column
X = pd.concat([df[["CGPA", "Internship", "Backlogs"]], dummies], axis=1)
y = df["Placed"].map({"No": 0, "Yes": 1})
print(X.shape, y.shape)        # (10, 7) (10,)</pre>
    <table class="t"><tr><th>Dept</th><th>Dept_AIDS</th><th>Dept_CSE</th><th>Dept_ECE</th><th>Dept_MECH</th></tr>
      <tr><td>CSE (Asha)</td><td>0</td><td>1</td><td>0</td><td>0</td></tr><tr><td>ECE (Bala)</td><td>0</td><td>0</td><td>1</td><td>0</td></tr><tr><td>AIDS (Charu)</td><td>1</td><td>0</td><td>0</td><td>0</td></tr><tr><td>MECH (Dinesh)</td><td>0</td><td>0</td><td>0</td><td>1</td></tr></table>
    <div class="remember"><b>AIDS = 0, CSE = 1, ECE = 2, MECH = 3 nu yen ezhudha koodaadhu?</b> Appo model MECH CSE-a vida "moonu madangu" nu, ECE CSE-kkum MECH-kkum naduvula nu nambum: illaadha oru order. One-hot columns-la poi order illa. Play Tennis-ku get_dummies 4 attributes-a 3 + 3 + 2 + 2 = <b>10</b> columns aakkum, so X shape (14, 10), y shape (14,).</div>`,
    help: { say: 'Models work with numbers. A yes/no column becomes 0/1 with map; a column with several values becomes several 0/1 columns with get_dummies. Then the table is split into X (features) and y (target).',
      words: [['map(dict)', L2s('replace each value using a dictionary', 'dictionary vechu ovvoru value-ayum maathu')], ['get_dummies', L2s('one-hot encoding: one 0/1 column per value', 'one-hot encoding: ovvoru value-kkum oru 0/1 column')], ['X, y', L2s('feature table and target column', 'feature table, target column')]],
      steps: [['Internship has 2 values → one 0/1 column.', R`\text{No} \to 0,\ \text{Yes} \to 1`], ['Dept has 4 values → 4 columns.', R`\text{Dept\_AIDS, Dept\_CSE, Dept\_ECE, Dept\_MECH}`], ['X columns: CGPA, Internship, Backlogs + 4 dummies.', R`3 + 4 = 7 \Rightarrow X: (10, 7)`], ['y is one column of 10 labels.', R`y: (10,)`], ['Play Tennis one-hot.', R`3 + 3 + 2 + 2 = 10 \Rightarrow X: (14, 10)`]],
      answer: 'Placement X (10, 7), y (10,); Play Tennis X (14, 10), y (14,).',
      tg: { say: 'Models numbers-oda dhaan vela seiyyum. Yes/no column map-aal 0/1 aagum; pala values irukura column get_dummies-aal pala 0/1 columns aagum. Appuram table X (features), y (target)-aa pirikkapadum.',
        steps: ['Internship-ku 2 values → oru 0/1 column.', 'Dept-ku 4 values → 4 columns.', 'X columns: CGPA, Internship, Backlogs + 4 dummies.', 'y = 10 labels irukura oru column.', 'Play Tennis one-hot.'],
        answer: 'Placement X (10, 7), y (10,); Play Tennis X (14, 10), y (14,).' } },
    check: { q: '<code>pd.get_dummies(play["Outlook"])</code>: Outlook has the values Sunny, Overcast, Rain. How many columns come out?', opts: ['3', '1', '14'], ans: 0,
      why: 'One 0/1 column per distinct value: Overcast, Rain, Sunny. Each row has exactly one 1.', hint: 'Count the distinct values.',
      tg: { q: '<code>pd.get_dummies(play["Outlook"])</code>: Outlook values Sunny, Overcast, Rain. Evlo columns varum?', why: 'Ovvoru distinct value-kkum oru 0/1 column: Overcast, Rain, Sunny. Ovvoru row-layum sariyaa oru 1.', hint: 'Distinct values-a ennunga.' } } },

  { k: 'New word', t: 'Mean, median and mode: three kinds of "typical value"', b: `
    ${wordBox('Mean, median, mode', '<b>Mean</b>: add everything, divide by how many. <b>Median</b>: sort, take the middle one (average of the two middle ones when n is even). <b>Mode</b>: the value that appears most often.', `${T(R`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i`)}; median ${T(R`= x_{((n+1)/2)}`)} (n odd) or ${T(R`\frac{x_{(n/2)} + x_{(n/2+1)}}{2}`)} (n even); mode ${T(R`= \arg\max_v \text{count}(v)`)}.`, 'The mean is used to fill missing numbers and to centre features; the median is safer when there are outliers; the mode fills missing text values and is the "majority class" of a leaf.', { plain: '<b>Mean</b>: ellathaiyum add panni, evlo nu divide. <b>Median</b>: sort panni nadu value (n even-na nadu rendoda average). <b>Mode</b>: adhigama vara value.', ml: 'Mean missing numbers-a fill panna, features-a centre panna use aagum; outliers irundhaa median safe; mode missing text values-a fill pannum, adhu dhaan leaf-oda "majority class".' })}
    <table class="t"><tr><th>CGPA (sorted)</th>${[5.8, 6.2, 6.6, 6.9, 7.2, 7.5, 7.8, 8.0, 8.6, 9.1].map((v, i) => `<td${i === 4 || i === 5 ? ` style="${HL}"` : ''}>${v.toFixed(1)}</td>`).join('')}</tr></table>
    <table class="t"><tr><th></th><th>by hand</th><th>pandas</th><th>${L2s('value', 'value')}</th></tr>
      <tr><td>mean</td><td>${T(R`73.7 / 10`)}</td><td><code>df["CGPA"].mean()</code></td><td>7.37</td></tr>
      <tr><td>median</td><td>${T(R`(7.2 + 7.5) / 2`)}</td><td><code>df["CGPA"].median()</code></td><td>7.35</td></tr>
      <tr><td>mode</td><td>${L2s('0 backlogs appears 6 times', '0 backlogs 6 thadava varudhu')}</td><td><code>df["Backlogs"].mode()</code></td><td>0</td></tr></table>
    <p class="stepinfo">${L2s('<code>mode()</code> returns a Series because there can be ties: <code>df["Dept"].mode()</code> gives AIDS, CSE and ECE (3 students each). Take <code>.mode()[0]</code> for one value.', '<code>mode()</code> Series return pannum, yenna tie irukkalaam: <code>df["Dept"].mode()</code> AIDS, CSE, ECE kudukkum (ovvonnukkum 3 students). Oru value-ku <code>.mode()[0]</code>.')}</p>`,
    help: { say: 'Three ways to describe the centre of a column. They agree when the data is symmetric; when one value is extreme (an outlier) the mean moves towards it while the median hardly moves.',
      words: [['outlier', L2s('a value far away from the rest', 'matha values-la irundhu romba thoorathula irukura value')], ['symmetric', L2s('the same shape on both sides of the centre', 'centre-oda rendu pakkamum ore shape')], ['tie', L2s('two values with the same highest count', 'ore highest count irukura rendu values')]],
      formula: [[R`\bar{x} = \frac{1}{n}\sum x_i`, L2s('mean', 'mean')], [R`\text{median} = \tfrac12\left(x_{(5)} + x_{(6)}\right) \text{ for } n = 10`, L2s('median for an even count', 'even count-ku median')]],
      steps: [['Sum of the 10 CGPAs.', R`8.6 + 6.9 + 7.8 + 6.2 + 9.1 + 7.2 + 5.8 + 8.0 + 7.5 + 6.6 = 73.7`], ['Mean.', R`73.7 / 10 = 7.37`], ['Sort and take the 5th and 6th values (n = 10 is even).', R`\tfrac{7.2 + 7.5}{2} = 7.35`], ['Mode of Backlogs: counts 0 → 6, 1 → 2, 2 → 1, 3 → 1.', R`\text{mode} = 0`], ['Odd example: [7, 3, 9, 5, 11] sorted is [3, 5, 7, 9, 11].', R`\text{median} = 7`]],
      answer: 'CGPA mean 7.37, median 7.35 (close: the CGPAs are fairly symmetric); mode of Backlogs 0.',
      tg: { say: 'Column-oda centre-a sollura moonu vazhi. Data symmetric-aa irundhaa moonum ore maadhiri varum; oru value romba extreme-aa (outlier) irundhaa mean adhu pakkam nagarum, median kittatthatta nagaraadhu.',
        steps: ['10 CGPAs sum.', 'Mean.', 'Sort panni 5th, 6th values (n = 10 even).', 'Backlogs mode: counts 0 → 6, 1 → 2, 2 → 1, 3 → 1.', 'Odd example: [7, 3, 9, 5, 11] sorted [3, 5, 7, 9, 11].'],
        answer: 'CGPA mean 7.37, median 7.35 (pakkam pakkam: CGPAs konjam symmetric); Backlogs mode 0.' } },
    check: { q: 'What is the median of <b>[7, 3, 9, 5, 11, 4]</b>?', opts: ['6', '7', '6.5'], ans: 0,
      why: 'Sorted: 3, 4, 5, 7, 9, 11. n = 6 is even, so average the 3rd and 4th values: (5 + 7) / 2 = 6.', hint: 'Sort first. With an even count, average the two middle values.',
      tg: { q: '<b>[7, 3, 9, 5, 11, 4]</b>-oda median enna?', why: 'Sorted: 3, 4, 5, 7, 9, 11. n = 6 even, so 3rd, 4th values average: (5 + 7) / 2 = 6.', hint: 'Modhalla sort. Even count-na nadu rendu values average.' } } },

  { k: 'New word', t: 'Variance and standard deviation: how spread out?', b: `
    ${wordBox('Variance and standard deviation', 'Measure how far the values usually are from the mean. Small: everyone is close to the average. Large: values are scattered.', `Population ${T(R`\sigma^2 = \frac{1}{n}\sum (x_i - \mu)^2`)}; sample ${T(R`s^2 = \frac{1}{n-1}\sum (x_i - \bar{x})^2`)}; standard deviation = square root, in the <b>same unit</b> as the data.`, 'Standardising features (z = (x − mean) / std) puts them on one scale for k-NN, SVM and neural networks; Gaussian Naive Bayes uses the class-wise mean and std.', { plain: 'Values mean-la irundhu vazhakkamaa evlo thoorathula irukku nu measure pannum. Chinnadhu: ellarum average pakkathula. Periyadhu: values sidharinjirukku.', ml: 'Features-a standardise panna (z = (x − mean) / std) k-NN, SVM, neural networks-ku ore scale-la varum; Gaussian Naive Bayes class-wise mean, std use pannum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Five students scored 4, 8, 6, 5, 7 in a 10-mark test. Watch the deviations, their squares and the two divisions (by n and by n − 1).', 'Anju students 10 mark test-la 4, 8, 6, 5, 7 vaangunaanga. Deviations, squares, rendu divisions (n-aal, n − 1-aal) paarunga.')}</p>
    <div class="anim" data-anim="spread"></div>
    <div class="remember">${L2s('<b>pandas and numpy disagree on purpose.</b> <code>pd.Series(x).std()</code> and <code>df.describe()</code> divide by <b>n − 1</b> (sample, ddof = 1); <code>np.std(x)</code> divides by <b>n</b> (population, ddof = 0). For [4, 8, 6, 5, 7]: 1.5811 vs 1.4142. Write <code>ddof=0</code> or <code>ddof=1</code> to choose.', '<b>pandas-um numpy-um vendumne vera answer kudukkum.</b> <code>pd.Series(x).std()</code>, <code>df.describe()</code> <b>n − 1</b>-aal divide (sample, ddof = 1); <code>np.std(x)</code> <b>n</b>-aal divide (population, ddof = 0). [4, 8, 6, 5, 7]-ku: 1.5811 vs 1.4142. Choose panna <code>ddof=0</code> illa <code>ddof=1</code> ezhudhunga.')}</div>`,
    derive: { title: 'Why divide by n − 1 for a sample?', steps: [
      ['The deviations from the sample mean always add up to zero.', R`\sum_{i=1}^{n} (x_i - \bar{x}) = \sum x_i - n\bar{x} = 0`],
      ['So once n − 1 deviations are known, the last one is fixed: only n − 1 are free ("degrees of freedom").', R`(x_n - \bar{x}) = -\sum_{i=1}^{n-1}(x_i - \bar{x})`],
      ['The sample mean sits closer to the data than the true mean does, so the squared deviations come out a little too small.', R`\sum (x_i - \bar{x})^2 \le \sum (x_i - \mu)^2`],
      ['On average the shortfall is exactly one σ², so we divide by n − 1 to correct it.', R`E\Big[\sum (x_i - \bar{x})^2\Big] = (n-1)\sigma^2 \Rightarrow E[s^2] = \sigma^2`],
      ['For our 5 scores: the same sum of squares 10, two divisions.', R`\sigma^2 = 10/5 = 2,\qquad s^2 = 10/4 = 2.5`]],
      tg: { title: 'Sample-ku yen n − 1-aal divide pannrom?', steps: [
        'Sample mean-la irundhu deviations eppovum add panna zero.',
        'So n − 1 deviations therinjaa kadaisi onnu fix aagidum: n − 1 dhaan free ("degrees of freedom").',
        'Sample mean true mean-a vida data-ku pakkathula irukkum, so squared deviations konjam chinnadhaa varum.',
        'Average-aa kurai sariyaa oru σ², so adha correct panna n − 1-aal divide pannrom.',
        'Namma 5 scores: ore sum of squares 10, rendu divisions.'] } },
    help: { say: 'Variance is the average squared distance from the mean; standard deviation is its square root so it has the unit of the data. pandas uses the sample formula (n − 1) by default.',
      words: [['deviation', L2s('x − mean: how far one value is from the mean', 'x − mean: oru value mean-la irundhu evlo thooram')], ['ddof', L2s('"delta degrees of freedom": divide by n − ddof', '"delta degrees of freedom": n − ddof-aal divide')], ['z-score', L2s('(x − mean) / std: distance in std units', '(x − mean) / std: std units-la thooram')]],
      formula: [[R`s = \sqrt{\frac{\sum (x_i - \bar{x})^2}{n - 1}}`, L2s('sample std (pandas default)', 'sample std (pandas default)')], [R`\sigma = \sqrt{\frac{\sum (x_i - \mu)^2}{n}}`, L2s('population std (numpy default)', 'population std (numpy default)')]],
      steps: [['Mean of 4, 8, 6, 5, 7.', R`\bar{x} = 30 / 5 = 6`], ['Deviations.', R`-2,\ 2,\ 0,\ -1,\ 1`], ['Squares and their sum.', R`4 + 4 + 0 + 1 + 1 = 10`], ['Population and sample variance.', R`\sigma^2 = 10/5 = 2,\quad s^2 = 10/4 = 2.5`], ['Standard deviations.', R`\sigma = \sqrt{2} = 1.4142,\quad s = \sqrt{2.5} = 1.5811`], ['Register CGPA: sum of squares 9.781.', R`s = \sqrt{9.781/9} = 1.0425,\quad \sigma = \sqrt{9.781/10} = 0.9890`]],
      answer: 'Scores: σ = 1.4142 (np.std), s = 1.5811 (pandas std). CGPA: s = 1.0425 (the std in describe()).',
      tg: { say: 'Variance = mean-la irundhu average squared thooram; standard deviation adhoda square root, so data-oda unit-laye irukkum. pandas default-aa sample formula (n − 1) use pannum.',
        steps: ['4, 8, 6, 5, 7-oda mean.', 'Deviations.', 'Squares, avanga sum.', 'Population, sample variance.', 'Standard deviations.', 'Register CGPA: sum of squares 9.781.'],
        answer: 'Scores: σ = 1.4142 (np.std), s = 1.5811 (pandas std). CGPA: s = 1.0425 (describe()-la std).' } },
    check: { q: 'What does <code>pd.Series([4, 8, 6, 5, 7]).std()</code> give?', opts: ['1.5811', '1.4142', '2.5'], ans: 0,
      why: 'pandas divides by n − 1: s² = 10 / 4 = 2.5 and s = √2.5 = 1.5811. 1.4142 is np.std (divide by n); 2.5 is the variance, not the std.', hint: 'pandas uses ddof = 1. Then take the square root.',
      tg: { q: '<code>pd.Series([4, 8, 6, 5, 7]).std()</code> enna kudukkum?', why: 'pandas n − 1-aal divide pannum: s² = 10 / 4 = 2.5, s = √2.5 = 1.5811. 1.4142 = np.std (n-aal divide); 2.5 variance, std illa.', hint: 'pandas ddof = 1. Appuram square root.' } } },

  { k: 'Step 6: draw', t: 'Plotting with matplotlib: four plots and how to read them', b: `
    <pre class="cb">import matplotlib.pyplot as plt
counts = df["Placed"].value_counts()
plt.bar(counts.index, counts.values)                 # 1. bar chart of class counts
plt.hist(cgpa, bins=6)                               # 2. histogram of one number column
for cls, colour in [("Yes", "green"), ("No", "red")]:
    part = df[df["Placed"] == cls]
    plt.scatter(part["CGPA"], part["Backlogs"], c=colour, label=cls)   # 3. scatter coloured by class
plt.plot(years, placed_per_year, marker="o")         # 4. line plot (a trend)
plt.xlabel("..."); plt.ylabel("..."); plt.title("..."); plt.legend()
plt.show()</pre>
    <table class="t"><tr><th>Plot</th><th>Use it for</th><th>Read it like this</th></tr>
      <tr><td>Bar chart</td><td>counts of categories (classes)</td><td>Are the classes balanced? Yes 6 vs No 4: fairly balanced. 95 vs 5 would be a warning.</td></tr>
      <tr><td>Histogram</td><td>the shape of one number column</td><td>Where is the centre, how wide is the spread, is it skewed, any outliers? Height = how many values fall in that bin.</td></tr>
      <tr><td>Scatter</td><td>two number columns, coloured by class</td><td>Do the colours sit in separate regions? Then these two features can separate the classes.</td></tr>
      <tr><td>Line plot</td><td>a value that changes in order (years, epochs)</td><td>Going up, down or flat? Training loss falling and levelling off = learning has finished.</td></tr></table>
    <div class="pickrow" style="align-items:flex-start"><div><b>Play Tennis class counts</b>${bars([['Yes', 9, '#0f766e'], ['No', 5, '#c9403a']], 9, 100)}</div><div><b>Histogram of 30 CGPAs (6 bins)</b>${bars(histo(CG30, 6).c.map((c, i) => [(5.6 + i * 4 / 6).toFixed(1), c]), 8, 100)}</div></div>
    <div class="remember"><b>Every plot needs:</b> axis labels with units, a title, a legend when there are colours, and <code>plt.show()</code> at the end. A histogram is not a bar chart: its bars touch because the x-axis is a continuous number line split into bins.</div>`,
    tb: `
    <pre class="cb">import matplotlib.pyplot as plt
counts = df["Placed"].value_counts()
plt.bar(counts.index, counts.values)                 # 1. class counts bar chart
plt.hist(cgpa, bins=6)                               # 2. oru number column histogram
for cls, colour in [("Yes", "green"), ("No", "red")]:
    part = df[df["Placed"] == cls]
    plt.scatter(part["CGPA"], part["Backlogs"], c=colour, label=cls)   # 3. class colour scatter
plt.plot(years, placed_per_year, marker="o")         # 4. line plot (trend)
plt.xlabel("..."); plt.ylabel("..."); plt.title("..."); plt.legend()
plt.show()</pre>
    <table class="t"><tr><th>Plot</th><th>Edhukku</th><th>Epdi padikkanum</th></tr>
      <tr><td>Bar chart</td><td>categories (classes) counts</td><td>Classes balanced-aa? Yes 6 vs No 4: konjam balanced. 95 vs 5-na warning.</td></tr>
      <tr><td>Histogram</td><td>oru number column-oda shape</td><td>Centre enga, spread evlo, skew irukka, outliers irukka? Height = andha bin-la evlo values.</td></tr>
      <tr><td>Scatter</td><td>rendu number columns, class colour</td><td>Colours thani thani idathula irukka? Appo indha rendu features classes-a pirikkum.</td></tr>
      <tr><td>Line plot</td><td>order-la maarura value (years, epochs)</td><td>Mela pogudha, keezha, flat-aa? Training loss kammi aagi flat aanaa learning mudinjudhu.</td></tr></table>
    <div class="pickrow" style="align-items:flex-start"><div><b>Play Tennis class counts</b>${bars([['Yes', 9, '#0f766e'], ['No', 5, '#c9403a']], 9, 100)}</div><div><b>30 CGPAs histogram (6 bins)</b>${bars(histo(CG30, 6).c.map((c, i) => [(5.6 + i * 4 / 6).toFixed(1), c]), 8, 100)}</div></div>
    <div class="remember"><b>Ovvoru plot-kkum venum:</b> units-oda axis labels, title, colours irundhaa legend, kadaisiya <code>plt.show()</code>. Histogram bar chart illa: x-axis continuous number line bins-aa pirichadhu, adhanaala bars ottikkittu irukkum.</div>`,
    help: { say: 'Four plots cover most first looks at data: a bar chart for categories, a histogram for one number column, a scatter for two number columns coloured by class, and a line plot for a trend.',
      words: [['bin', L2s('one interval of the x-axis in a histogram', 'histogram-la x-axis-oda oru interval')], ['skewed', L2s('a long tail on one side', 'oru pakkam neelamaana vaal')], ['legend', L2s('the key that says which colour is which class', 'endha colour endha class nu sollura key')]],
      steps: [['Bar heights for Play Tennis.', R`\text{Yes } 9,\ \text{No } 5`], ['Histogram of 30 CGPAs with 6 bins: bin width.', R`(9.6 - 5.6)/6 = 0.667`], ['Counts in the 6 bins.', R`3,\ 6,\ 8,\ 7,\ 4,\ 2 \ (\text{sum } 30)`], ['Tallest bin: 6.93 to 7.60 (8 values) is near the median 7.35.', R`\text{peak near the centre}`], ['Scatter of the register: every placed student has 0 backlogs.', R`\bar{b}_{Yes} = 0,\ \ \bar{b}_{No} = 1.75`]],
      answer: 'Bar: 9 vs 5; histogram (6 bins): 3, 6, 8, 7, 4, 2; scatter: placed students sit at 0 backlogs.',
      tg: { say: 'Data-va first-aa paakka naalu plots podhum: categories-ku bar chart, oru number column-ku histogram, class colour-oda rendu number columns-ku scatter, trend-ku line plot.',
        steps: ['Play Tennis bar heights.', '30 CGPAs-ku 6 bins histogram: bin width.', '6 bins-la counts.', 'Uyaramaana bin: 6.93 to 7.60 (8 values), median 7.35 pakkathula.', 'Register scatter: ella placed student-kkum 0 backlogs.'],
        answer: 'Bar: 9 vs 5; histogram (6 bins): 3, 6, 8, 7, 4, 2; scatter: placed students 0 backlogs-la irukaanga.' } },
    check: { q: 'In a scatter of CGPA (x) vs Backlogs (y) coloured by Placed, all green (placed) points lie at y = 0 and mostly at the right. What does it tell you?', opts: [['These two features help to separate the classes', 'Indha rendu features classes-a pirikka udhavum'], ['The classes are unbalanced', 'Classes unbalanced'], ['The plot is wrong: colours should mix', 'Plot thappu: colours kalakkanum']], ans: 0,
      why: 'When the colours occupy different regions, a simple rule (e.g. "0 backlogs and CGPA above about 7") separates them: the features are useful for a classifier.', hint: 'Separated colours = useful features.',
      tg: { q: 'CGPA (x) vs Backlogs (y) scatter, Placed colour: ella green (placed) points y = 0-la, perumbaalum right-la. Idhu enna sollum?', why: 'Colours vera vera idathula irundhaa oru simple rule ("0 backlogs, CGPA 7-ku mela") pirikkum: features classifier-ku useful.', hint: 'Piriyura colours = useful features.' } } },

  { k: 'Worked example', t: 'Play Tennis in pandas, start to finish', b: `
    <div class="pickrow" style="align-items:flex-start"><div>${ptTable()}</div>
    <div><table class="t"><tr><th>Step</th><th>pandas</th><th>Result</th></tr>
      <tr><td>1 size</td><td><code>play.shape</code></td><td>(14, 5)</td></tr>
      <tr><td>2 classes</td><td><code>play["Play"].value_counts()</code></td><td>Yes 9, No 5</td></tr>
      <tr><td>3 proportions</td><td><code>…(normalize=True)</code></td><td>0.643, 0.357</td></tr>
      <tr><td>4 entropy</td><td><code>-(p * np.log2(p)).sum()</code></td><td>0.940</td></tr>
      <tr><td>5 branch table</td><td><code>pd.crosstab(play["Outlook"], play["Play"])</code></td><td>Overcast [0, 4], Rain [2, 3], Sunny [3, 2]</td></tr>
      <tr><td>6 another</td><td><code>pd.crosstab(play["Humidity"], play["Play"])</code></td><td>High [4, 3], Normal [1, 6]</td></tr>
      <tr><td>7 one subset</td><td><code>play[play["Outlook"] == "Sunny"]</code></td><td>5 rows: D1, D2, D8, D9, D11</td></tr>
      <tr><td>8 encode</td><td><code>pd.get_dummies(play.drop(columns="Play"), dtype=int)</code></td><td>X (14, 10)</td></tr>
      <tr><td>9 target</td><td><code>play["Play"]</code></td><td>y (14,)</td></tr></table></div></div>
    <div class="remember"><b>This is the whole input of Unit I:</b> step 4 is H(S) of Topic 12, step 5 gives the groups for Gain(S, Outlook), step 7 is S<sub>Sunny</sub> for the next level of ID3, steps 8 and 9 are what scikit-learn's DecisionTreeClassifier needs.</div>`,
    tb: `
    <div class="pickrow" style="align-items:flex-start"><div>${ptTable()}</div>
    <div><table class="t"><tr><th>Step</th><th>pandas</th><th>Result</th></tr>
      <tr><td>1 size</td><td><code>play.shape</code></td><td>(14, 5)</td></tr>
      <tr><td>2 classes</td><td><code>play["Play"].value_counts()</code></td><td>Yes 9, No 5</td></tr>
      <tr><td>3 proportions</td><td><code>…(normalize=True)</code></td><td>0.643, 0.357</td></tr>
      <tr><td>4 entropy</td><td><code>-(p * np.log2(p)).sum()</code></td><td>0.940</td></tr>
      <tr><td>5 branch table</td><td><code>pd.crosstab(play["Outlook"], play["Play"])</code></td><td>Overcast [0, 4], Rain [2, 3], Sunny [3, 2]</td></tr>
      <tr><td>6 innonnu</td><td><code>pd.crosstab(play["Humidity"], play["Play"])</code></td><td>High [4, 3], Normal [1, 6]</td></tr>
      <tr><td>7 oru subset</td><td><code>play[play["Outlook"] == "Sunny"]</code></td><td>5 rows: D1, D2, D8, D9, D11</td></tr>
      <tr><td>8 encode</td><td><code>pd.get_dummies(play.drop(columns="Play"), dtype=int)</code></td><td>X (14, 10)</td></tr>
      <tr><td>9 target</td><td><code>play["Play"]</code></td><td>y (14,)</td></tr></table></div></div>
    <div class="remember"><b>Idhu dhaan Unit I-oda mottha input:</b> step 4 = Topic 12-oda H(S), step 5 Gain(S, Outlook)-ku groups kudukkum, step 7 = ID3 adutha level-ku S<sub>Sunny</sub>, steps 8, 9 scikit-learn DecisionTreeClassifier-ku venum.</div>`,
    help: { say: 'Nine short pandas lines take the Play Tennis table from raw text to everything a decision tree needs: class proportions, entropy, branch tables, subsets and the encoded X, y.',
      formula: [[R`H(S) = -\sum_i p_i \log_2 p_i`, L2s('entropy from the proportions', 'proportions-la irundhu entropy')]],
      steps: [['Class counts and proportions.', R`9, 5 \Rightarrow 0.643,\ 0.357`], ['Entropy.', R`0.643(0.637) + 0.357(1.485) = 0.410 + 0.530 = 0.940`], ['Outlook crosstab rows [No, Yes].', R`[0, 4],\ [2, 3],\ [3, 2]`], ['Humidity crosstab rows [No, Yes].', R`\text{High } [4, 3],\ \text{Normal } [1, 6]`], ['One-hot width.', R`3 + 3 + 2 + 2 = 10`]],
      answer: 'shape (14, 5); p = 0.643 / 0.357; H = 0.940; Outlook [0, 4], [2, 3], [3, 2]; X (14, 10), y (14,).',
      tg: { say: 'Onbadhu chinna pandas lines Play Tennis table-a raw text-la irundhu decision tree-ku venum ellathukkum kondu pogum: class proportions, entropy, branch tables, subsets, encode panna X, y.',
        steps: ['Class counts, proportions.', 'Entropy.', 'Outlook crosstab rows [No, Yes].', 'Humidity crosstab rows [No, Yes].', 'One-hot width.'],
        answer: 'shape (14, 5); p = 0.643 / 0.357; H = 0.940; Outlook [0, 4], [2, 3], [3, 2]; X (14, 10), y (14,).' } },
    check: { q: 'How many rows does <code>play[play["Humidity"] == "High"]</code> have?', opts: ['7', '4', '3'], ans: 0,
      why: 'The Humidity crosstab row High is [4 No, 3 Yes]: 4 + 3 = 7 days.', hint: 'Add the two numbers of the High row.',
      tg: { q: '<code>play[play["Humidity"] == "High"]</code>-la evlo rows?', why: 'Humidity crosstab High row [4 No, 3 Yes]: 4 + 3 = 7 days.', hint: 'High row-oda rendu numbers-ayum add pannunga.' } } },

  { k: 'Common mistakes', t: 'Seven mistakes everyone makes once', b: `
    <table class="t"><tr><th>Wrong</th><th>What happens</th><th>Right</th></tr>
      <tr><td><code>df["Name", "CGPA"]</code></td><td>KeyError: pandas looks for one column named ("Name", "CGPA")</td><td><code>df[["Name", "CGPA"]]</code></td></tr>
      <tr><td><code>df[a &gt; 7 and b == "Yes"]</code></td><td>ValueError: the truth value of a Series is ambiguous</td><td><code>df[(a &gt; 7) &amp; (b == "Yes")]</code></td></tr>
      <tr><td><code>df.iloc[0:4]</code> expecting 5 rows</td><td>iloc stops before 4 → 4 rows</td><td><code>df.loc[0:4]</code> (labels, end included)</td></tr>
      <tr><td><code>df["c"].fillna(0)</code> alone</td><td>nothing changes</td><td><code>df["c"] = df["c"].fillna(0)</code></td></tr>
      <tr><td>comparing <code>np.std(x)</code> with <code>df.describe()</code></td><td>numbers differ (n vs n − 1)</td><td>say which: <code>ddof=0</code> or <code>ddof=1</code></td></tr>
      <tr><td><code>df.groupby("Placed").mean()</code></td><td>error in new pandas: text columns cannot be averaged</td><td><code>df.groupby("Placed")["CGPA"].mean()</code></td></tr>
      <tr><td><code>plt.show</code> (no brackets)</td><td>no picture appears</td><td><code>plt.show()</code></td></tr></table>
    <div class="remember"><b>Also remember:</b> value_counts is sorted by count, crosstab columns are sorted alphabetically (No before Yes); get_dummies may give True/False columns: add <code>dtype=int</code> for 0/1.</div>`,
    tb: `
    <table class="t"><tr><th>Thappu</th><th>Enna aagum</th><th>Sari</th></tr>
      <tr><td><code>df["Name", "CGPA"]</code></td><td>KeyError: ("Name", "CGPA") nu oru column-a pandas thedum</td><td><code>df[["Name", "CGPA"]]</code></td></tr>
      <tr><td><code>df[a &gt; 7 and b == "Yes"]</code></td><td>ValueError: the truth value of a Series is ambiguous</td><td><code>df[(a &gt; 7) &amp; (b == "Yes")]</code></td></tr>
      <tr><td><code>df.iloc[0:4]</code>-la 5 rows edhirpaarththaa</td><td>iloc 4-ku munnaadi nikkum → 4 rows</td><td><code>df.loc[0:4]</code> (labels, end serthu)</td></tr>
      <tr><td><code>df["c"].fillna(0)</code> mattum</td><td>edhuvum maaraadhu</td><td><code>df["c"] = df["c"].fillna(0)</code></td></tr>
      <tr><td><code>np.std(x)</code>-a <code>df.describe()</code>-oda compare</td><td>numbers vera (n vs n − 1)</td><td>edhu nu sollunga: <code>ddof=0</code> illa <code>ddof=1</code></td></tr>
      <tr><td><code>df.groupby("Placed").mean()</code></td><td>pudhu pandas-la error: text columns-a average panna mudiyaadhu</td><td><code>df.groupby("Placed")["CGPA"].mean()</code></td></tr>
      <tr><td><code>plt.show</code> (brackets illa)</td><td>picture varaadhu</td><td><code>plt.show()</code></td></tr></table>
    <div class="remember"><b>Innum nyaabagam vechukkonga:</b> value_counts count-aal sort, crosstab columns alphabet order (No, appuram Yes); get_dummies True/False columns kudukkalaam: 0/1-ku <code>dtype=int</code> serunga.</div>`,
    help: { say: 'Most pandas bugs come from brackets (one column vs a list of columns, brackets around each test), from loc/iloc slices, from forgetting to assign a result back, and from n vs n − 1.',
      steps: [['Double brackets select several columns.', R`\text{df[["Name","CGPA"]]}: (10, 2)`], ['& needs brackets around each test.', R`(\text{CGPA} \ge 7.5)\ \&\ (\text{Internship} = \text{Yes}) \Rightarrow 4 \text{ rows}`], ['iloc[0:4] has 4 rows, loc[0:4] has 5.', R`4 \ne 5`], ['np.std vs pandas std on [4, 8, 6, 5, 7].', R`1.4142 \ne 1.5811`]],
      answer: 'Check brackets, loc vs iloc, assignment of results and ddof before you trust a number.',
      tg: { say: 'Perumbaalaana pandas bugs brackets-la irundhu (oru column vs columns list, ovvoru test-kkum brackets), loc/iloc slices-la irundhu, result-a thirumba assign panna marandhadhula irundhu, n vs n − 1-la irundhu varum.',
        steps: ['Double brackets pala columns edukkum.', '&-ku ovvoru test-kkum brackets venum.', 'iloc[0:4]-la 4 rows, loc[0:4]-la 5.', '[4, 8, 6, 5, 7]-la np.std vs pandas std.'],
        answer: 'Oru number-a nambaradhukku munnaadi brackets, loc vs iloc, result assign, ddof check pannunga.' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Tracing a pandas program line by line', b: `
    <p>${L2s('A short program on 5 students: read the CSV text, filter, count proportions, and group means. Each line\'s value is shown on the right, with how it was computed by hand.', '5 students-la oru chinna program: CSV text padichu, filter panni, proportions enni, group means. Ovvoru line value-um right-la, kaila epdi kandupidikkalaam nu-oda.')}</p>
    <div class="anim" data-anim="codetrace"></div>
    <div class="remember">${L2s('<b>Output:</b> (5, 3) → 3 → 0.6 → 8.5 6.55. Every number can be checked with a pencil: 3 of the 5 CGPAs are ≥ 7; 3 of 5 are placed; (8.6 + 7.8 + 9.1) / 3 = 8.5 and (6.9 + 6.2) / 2 = 6.55.', '<b>Output:</b> (5, 3) → 3 → 0.6 → 8.5 6.55. Ovvoru number-ayum pencil-aal check pannalaam: 5 CGPAs-la 3 ≥ 7; 5-la 3 placed; (8.6 + 7.8 + 9.1) / 3 = 8.5, (6.9 + 6.2) / 2 = 6.55.')}</div>`,
    help: { say: 'Read the program as a pipeline: text → DataFrame → mask → subset → proportions → group means. Each step is one pandas call whose result you can predict by hand.',
      steps: [['read_csv: 5 data lines and 3 column names.', R`\text{shape} = (5, 3)`], ['Mask CGPA ≥ 7.', R`[\text{T, F, T, F, T}] \Rightarrow 3 \text{ rows}`], ['Proportion placed.', R`p_{Yes} = 3/5 = 0.6`], ['Mean CGPA of the Yes group.', R`(8.6 + 7.8 + 9.1)/3 = 25.5/3 = 8.5`], ['Mean CGPA of the No group (rounded to 2 places).', R`(6.9 + 6.2)/2 = 6.55`]],
      answer: 'Printed: (5, 3) / 3 / 0.6 / 8.5 6.55.',
      tg: { say: 'Program-a oru pipeline-aa padinga: text → DataFrame → mask → subset → proportions → group means. Ovvoru step-um oru pandas call, adhoda result-a kaila predict pannalaam.',
        steps: ['read_csv: 5 data lines, 3 column names.', 'Mask CGPA ≥ 7.', 'Placed proportion.', 'Yes group mean CGPA.', 'No group mean CGPA (2 places-ku round).'],
        answer: 'Print aanadhu: (5, 3) / 3 / 0.6 / 8.5 6.55.' } } },
];

/* ---------- Maths lab ---------- */
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const MATHLAB = [
  { t: 'Filter explorer: how many rows survive?', tag: 'Boolean filter',
    intro: { word: 'Filtering and the size of a subset', plain: 'A filter keeps the rows that pass a test. The stricter the test, the fewer rows are left, and a share computed from very few rows is not trustworthy.',
      maths: `${T(R`S_t = \{x : \text{CGPA}(x) \ge t\}`)}, ${T(R`|S_t| = \sum_i \mathbb{1}[\text{CGPA}_i \ge t]`)}, share placed ${T(R`= \frac{\#\text{Yes in } S_t}{|S_t|}`)}. As ${T('t')} grows, ${T(R`|S_t|`)} can only fall.`,
      ml: 'Every node of a decision tree works on a filtered subset. When a subset becomes tiny, its class share is noisy: that is why trees stop splitting below a minimum number of samples.',
      eg: 't = 7.5 keeps 5 students (Asha, Charu, Ezhil, Hari, Indu), 4 of them placed: 0.8.',
      tg: { plain: 'Filter test pass pannura rows-a vechukkum. Test kadumaiyaa aaga aaga, kammi rows meedhi irukkum; romba kammi rows-la kandupidicha share-a nambakoodaadhu.',
        maths: `${T(R`S_t = \{x : \text{CGPA}(x) \ge t\}`)}, ${T(R`|S_t|`)} = test pass pannura rows ennikkai, placed share = ${T(R`S_t`)}-la Yes ÷ ${T(R`|S_t|`)}. ${T('t')} yera yera ${T(R`|S_t|`)} kammi mattum dhaan aagum.`,
        ml: 'Decision tree-oda ovvoru node-um filter panna subset-la vela seiyyum. Subset romba chinnadhaa aanaa class share noisy: adhanaala dhaan minimum samples-ku keezha trees split pannaadhu.',
        eg: 't = 7.5 → 5 students (Asha, Charu, Ezhil, Hari, Indu), adhula 4 placed: 0.8.' } },
    say: 'Move the CGPA threshold <b>t</b>. Rows that pass light up, the graph shows how many rows survive for every t, and the verdict says whether the share of placed students is still trustworthy. Tick the box to add the second test Internship = Yes.',
    say_tg: 'CGPA threshold <b>t</b>-a nagatthunga. Pass pannura rows light aagum, graph ovvoru t-kkum evlo rows thappikkudhu nu kaattum, verdict placed share-a innum nambalaama nu sollum. Rendaavadhu test Internship = Yes serkka box-a tick pannunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('5 or more rows: the share means something', '5 illa adhukku mela rows: share-ku artham irukku')}</span><span class="z-mid">⚠ ${L2('2 to 4 rows: careful, one student moves the share a lot', '2–4 rows: care-aa, oru student share-a romba maathum')}</span><span class="z-bad">❌ ${L2('0 or 1 row: nothing can be learned', '0 illa 1 row: edhuvum kathukka mudiyaadhu')}</span></div></div><div><div class="sl"></div><label class="stepinfo" style="display:block;margin:6px 0"><input type="checkbox" data-k="int"> ${L2('and Internship = Yes', 'um Internship = Yes')}</label><div class="zv"></div><div class="mlwork"></div></div></div><div class="rowsbox" style="overflow-x:auto"></div><div class="outlab">${L2('What happens when t changes (impact table)', 't maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const chk = el.querySelector('[data-k="int"]');
      const kept = (t, both) => PL.map((r, i) => i).filter(i => PL[i][2] >= t - 1e-9 && (!both || PL[i][3] === 'Yes'));
      const zone = k => k >= 5 ? 'ok' : k >= 2 ? 'mid' : 'bad';
      const COL = { ok: '#0f766e', mid: '#d97706', bad: '#c9403a' };
      const bandsFor = both => { const out = []; let cur = null; for (let t = 5.5; t <= 9.5 + 1e-9; t += 0.01){ const z = zone(kept(t, both).length); if (!cur || cur.z !== z){ if (cur) cur.x2 = t; cur = { z, x1: t }; out.push(cur); } } cur.x2 = 9.5; return out.map(b => ({ x1: b.x1, x2: b.x2, color: COL[b.z], label: ZI[b.z] })); };
      let t = 7.5;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [5.5, 9.5], y: [0, 10.5], xlabel: 'threshold t (keep CGPA ≥ t)', ylabel: 'rows kept', bands: bandsFor(false) });
      const go = () => {
        const both = chk.checked, ks = kept(t, both), k = ks.length, yes = ks.filter(i => PL[i][5] === 'Yes').length, z = zone(k);
        pl.draw({ bands: bandsFor(both), fns: [{ f: x => kept(x, both).length, color: '#2e44b8', width: 3 }], points: [{ x: t, y: k, label: `${k} ${L2('rows', 'rows')}` }], vlines: [{ x: t, label: `t = ${t.toFixed(1)}` }] });
        el.querySelector('.rowsbox').innerHTML = plTable({ hi: ks, dim: PL.map((r, i) => i).filter(i => !ks.includes(i)), extra: ['mask', (r, i) => ks.includes(i) ? '<b style="color:var(--acc)">True</b>' : '<span style="color:var(--red)">False</span>'] });
        const code = both ? `df[(df["CGPA"] >= ${t.toFixed(1)}) & (df["Internship"] == "Yes")]` : `df[df["CGPA"] >= ${t.toFixed(1)}]`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${k} ${L2('of 10 rows kept', '10-la rows meedhi')}</div><p><code>${esc2(code)}</code></p>${tex(`|S| = \\sum \\text{mask} = ${k}`)}${k ? tex(`p_{Yes} = \\tfrac{${yes}}{${k}} = ${f3(yes / k)}`) : `<p>${L2('No rows: the share is 0 ÷ 0, undefined.', 'Rows illa: share 0 ÷ 0, define aagaadhu.')}</p>`}<p class="stepinfo">${L2('mask.mean() = share of rows kept', 'mask.mean() = vechukkura rows share')} = ${k}/10 = ${f2(k / 10)}</p>`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>${k} rows</b>: the share placed (${k ? f3(yes / k) : '–'}) rests on enough students.`, `✅ <b>${k} rows</b>: placed share (${k ? f3(yes / k) : '–'}) podhumaana students mela nikkudhu.`) : z === 'mid' ? L2(`⚠ <b>Only ${k} rows</b>: one student more or less changes the share by ${f2(1 / k)} or more. Careful.`, `⚠ <b>${k} rows mattum</b>: oru student kooda/kammi aanaa share ${f2(1 / k)} illa adhukku mela maarum. Care-aa.`) : L2(`❌ <b>${k} row${k === 1 ? '' : 's'}</b>: a share from ${k} row${k === 1 ? ' is always 0 or 1' : 's is undefined'}. Loosen the filter.`, `❌ <b>${k} row</b>: ${k} row-la irundhu share ${k === 1 ? 'eppovum 0 illa 1' : 'define aagaadhu'}. Filter-a thalarthunga.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>t</th><th>${L2('rows kept', 'rows meedhi')}</th><th>${L2('placed', 'placed')}</th><th>${L2('share placed', 'placed share')}</th><th>zone</th></tr>${[6, 6.5, 7, 7.5, 8, 8.5, 9].map(tt => { const kk = kept(tt, both), yy = kk.filter(i => PL[i][5] === 'Yes').length; return `<tr class="${Math.abs(tt - t) < 0.05 ? 'cur' : ''}"><td>${tt.toFixed(1)}</td><td>${kk.length}</td><td>${yy}</td><td>${kk.length ? f3(yy / kk.length) : '–'}</td><td>${ZI[zone(kk.length)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'CGPA ≥ t', min: 5.5, max: 9.5, step: 0.1, value: t, fmt: v => v.toFixed(1), onInput: v => { t = v; go(); } });
      chk.onchange = go;
      go();
    } },

  { t: 'groupby / crosstab builder', tag: 'Counting for trees',
    intro: { word: 'Crosstab (attribute × class counts)', plain: 'Pick a column. Every value of that column becomes a row of the table, and we count how many examples of each class fall in it. That is one branch per row, ready for entropy.',
      maths: `Cell ${T(R`n_{v,c}`)}; row size ${T(R`|S_v| = \sum_c n_{v,c}`)}; row proportions ${T(R`p_{c|v} = n_{v,c}/|S_v|`)}; row entropy ${T(R`H(S_v)`)}; weighted entropy ${T(R`\sum_v \frac{|S_v|}{|S|}H(S_v)`)}.`,
      ml: 'This table is all a decision tree needs to score an attribute: Topic 12 (gain), Topic 16 (gain ratio) and Topic 17 (Gini) all start from it.',
      eg: 'Outlook: Overcast [0, 4] (pure), Rain [2, 3], Sunny [3, 2]; weighted entropy 0.694, gain 0.247.',
      tg: { plain: 'Oru column choose pannunga. Andha column-oda ovvoru value-um table-la oru row aagum, adhula ovvoru class-layum evlo examples nu ennrom. Ovvoru row-um oru branch, entropy-ku ready.',
        maths: `Cell ${T(R`n_{v,c}`)}; row size ${T(R`|S_v|`)} = row cells sum; row proportions = cell ÷ row size; row entropy ${T(R`H(S_v)`)}; weighted entropy = rows entropy-a size-aal weight panni add.`,
        ml: 'Oru attribute-a score panna decision tree-ku indha table mattum podhum: Topic 12 (gain), Topic 16 (gain ratio), Topic 17 (Gini) ellam idhula start aagum.',
        eg: 'Outlook: Overcast [0, 4] (pure), Rain [2, 3], Sunny [3, 2]; weighted entropy 0.694, gain 0.247.' } },
    say: 'Choose a table and a column. You see the crosstab exactly as pandas prints it (columns No, Yes), every row\'s proportions, entropy and Gini, the weighted entropy and the gain, and (for the register) the groupby mean CGPA of each group.',
    say_tg: 'Oru table-um oru column-um choose pannunga. pandas print pannura maadhiriye crosstab (columns No, Yes), ovvoru row proportions, entropy, Gini, weighted entropy, gain, (register-ku) ovvoru group-oda groupby mean CGPA — ellam theriyum.',
    widget(el){
      const OPTS = [['Play Tennis', 'Outlook', PT, 0, 4], ['Play Tennis', 'Temp', PT, 1, 4], ['Play Tennis', 'Humidity', PT, 2, 4], ['Play Tennis', 'Wind', PT, 3, 4], ['Placement', 'Dept', PL, 1, 5], ['Placement', 'Internship', PL, 3, 5]];
      el.innerHTML = `<div class="chips">${OPTS.map((o, i) => `<button data-i="${i}">${o[0]} · ${o[1]}</button>`).join('')}</div><div class="mlgrid"><div><div class="ctab"></div><div class="zlegend"><span class="z-ok">✅ ${L2('pure row (H = 0): a leaf', 'pure row (H = 0): leaf')}</span><span class="z-mid">⚠ ${L2('mostly one class (H < 0.8)', 'perumbaalum ore class (H < 0.8)')}</span><span class="z-bad">❌ ${L2('mixed (H ≥ 0.8)', 'mix (H ≥ 0.8)')}</span></div></div><div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Share of Yes in each group', 'Ovvoru group-layum Yes share')}</div><div class="gb"></div><div class="grp"></div>`;
      const pick = i => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
        const [ds, an, rows, a, t] = OPTS[i], ct = crossOf(rows, a, t), n = rows.length, tgt = ds === 'Play Tennis' ? 'Play' : 'Placed', df = ds === 'Play Tennis' ? 'play' : 'df';
        const all = ct.cls.map((c, j) => sum(ct.cnt.map(r => r[j]))), Hs = H(all);
        const zr = h => h < 1e-9 ? 'ok' : h < 0.8 ? 'mid' : 'bad';
        const yi = ct.cls.indexOf('Yes');
        el.querySelector('.ctab').innerHTML = `<p><code>pd.crosstab(${df}["${an}"], ${df}["${tgt}"])</code></p><table class="impact"><tr><th>${an}</th>${ct.cls.map(c => `<th>${c}</th>`).join('')}<th>|S<sub>v</sub>|</th><th>p(Yes)</th><th>H</th><th>Gini</th><th></th></tr>${ct.vals.map((v, r) => { const c = ct.cnt[r], h = H(c); return `<tr class="${zr(h) === 'ok' ? 'cur' : ''}"><td><b>${v}</b></td>${c.map(x => `<td>${x}</td>`).join('')}<td>${sum(c)}</td><td>${f3(c[yi] / sum(c))}</td><td>${f3(h)}</td><td>${f3(gini(c))}</td><td>${ZI[zr(h)]}</td></tr>`; }).join('')}<tr><td><i>${L2('total', 'mottham')}</i></td>${all.map(x => `<td><i>${x}</i></td>`).join('')}<td><i>${n}</i></td><td><i>${f3(all[yi] / n)}</i></td><td><i>${f3(Hs)}</i></td><td><i>${f3(gini(all))}</i></td><td></td></tr></table>`;
        const after = ct.cnt.reduce((s, c) => s + sum(c) / n * H(c), 0), gain = Hs - after;
        el.querySelector('.mlwork').innerHTML = `${tex(`H(S) = H([${all.join(', ')}]) = ${f4(Hs)}`)}${tex(`\\sum_v \\tfrac{|S_v|}{|S|}H(S_v) = ${ct.cnt.map(c => `\\tfrac{${sum(c)}}{${n}}(${f4(H(c))})`).join(' + ')} = ${f4(after)}`)}${tex(`\\text{Gain} = ${f4(Hs)} - ${f4(after)} = ${f4(gain)}`)}<p class="stepinfo">${L2('Row sums = groupby(...).size(); column sums = value_counts().', 'Row sums = groupby(...).size(); column sums = value_counts().')}</p>`;
        const pure = ct.cnt.filter(c => H(c) < 1e-9).length;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${gain >= 0.2 ? 'ok' : gain >= 0.05 ? 'mid' : 'bad'}">${gain >= 0.2 ? L2(`✅ <b>${an}</b> separates the classes well (gain ${f3(gain)}); ${pure} pure row${pure === 1 ? '' : 's'}.`, `✅ <b>${an}</b> classes-a nalla pirikkudhu (gain ${f3(gain)}); ${pure} pure row.`) : gain >= 0.05 ? L2(`⚠ <b>${an}</b> helps a little (gain ${f3(gain)}).`, `⚠ <b>${an}</b> konjam udhavum (gain ${f3(gain)}).`) : L2(`❌ <b>${an}</b> hardly separates the classes (gain ${f3(gain)}): every row looks like the whole table.`, `❌ <b>${an}</b> classes-a kittatthatta pirikkala (gain ${f3(gain)}): ovvoru row-um mottha table maadhiriye.`)}</div>`;
        el.querySelector('.gb').innerHTML = bars(ct.vals.map((v, r) => [v, ct.cnt[r][yi] / sum(ct.cnt[r]), '#0f766e']), 1, 110, f2);
        el.querySelector('.grp').innerHTML = rows === PL ? `<div class="outlab">${L2('groupby mean CGPA of each group', 'Ovvoru group-oda groupby mean CGPA')}: <code>df.groupby("${an}")["CGPA"].mean()</code></div><table class="impact"><tr><th>${an}</th><th>CGPA ${L2('values', 'values')}</th><th>mean</th></tr>${ct.vals.map(v => { const xs = PL.filter(r => r[a] === v).map(r => r[2]); return `<tr><td>${v}</td><td>${xs.map(x => x.toFixed(1)).join(', ')}</td><td>${f4(mean(xs))}</td></tr>`; }).join('')}</table>` : `<p class="stepinfo">${L2('Play Tennis has no number column, so groupby here only counts: play.groupby("' + an + '").size().', 'Play Tennis-la number column illa, so inga groupby count mattum: play.groupby("' + an + '").size().')}</p>`;
      };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => pick(+b.dataset.i));
      pick(0);
    } },

  { t: 'Mean, median, mode, std by hand: your numbers', tag: 'Exam working',
    intro: { word: 'Summary statistics, the exam way', plain: 'An exam question gives a short list of numbers and asks for the mean, median, mode, variance and standard deviation. Every step is shown so you can copy the working.',
      maths: `${T(R`\bar{x} = \frac{\sum x_i}{n}`)}; median: sort, middle; mode: most frequent; ${T(R`\sigma^2 = \frac{\sum (x_i - \bar{x})^2}{n}`)}, ${T(R`s^2 = \frac{\sum (x_i - \bar{x})^2}{n-1}`)}; std = square root.`,
      ml: 'These are the numbers df.describe() prints, and the mean / std used to standardise features.',
      eg: '4, 8, 6, 5, 7: mean 6, median 6, σ² = 2, s² = 2.5, σ = 1.4142, s = 1.5811.',
      tg: { plain: 'Exam question oru chinna numbers list kuduthu mean, median, mode, variance, standard deviation kekkum. Ovvoru step-um theriyum, working-a appadiye ezhudhalaam.',
        maths: `Mean = sum ÷ n; median: sort, nadu; mode: adhigama varradhu; ${T(R`\sigma^2`)} = squared deviations sum ÷ n, ${T(R`s^2`)} = ÷ (n − 1); std = square root.`,
        ml: 'Idhu dhaan df.describe() print pannura numbers, features-a standardise panna use aagura mean / std.',
        eg: '4, 8, 6, 5, 7: mean 6, median 6, σ² = 2, s² = 2.5, σ = 1.4142, s = 1.5811.' } },
    say: 'Type numbers separated by commas or spaces. The working appears step by step: sum and mean, sorting and median, counts and mode, the deviation table, both variances and both standard deviations, and the pandas / numpy lines that give the same answers.',
    say_tg: 'Numbers-a comma illa space vittu type pannunga. Working step by step varum: sum, mean, sort, median, counts, mode, deviation table, rendu variances, rendu standard deviations, adhe answer kudukkura pandas / numpy lines.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label>${L2('Numbers', 'Numbers')}<input data-k="xs" value="4, 8, 6, 5, 7" style="width:22em"></label></div><div class="mlwork"></div>`;
      const inp = el.querySelector('[data-k="xs"]');
      const go = () => {
        const xs = inp.value.split(/[\s,;]+/).filter(s => s !== '').map(Number).filter(Number.isFinite), box = el.querySelector('.mlwork');
        if (xs.length < 2){ box.innerHTML = `<p>${L2('Type at least two numbers.', 'Kammiyaa rendu numbers type pannunga.')}</p>`; return; }
        const n = xs.length, S = sum(xs), m = S / n, s = xs.slice().sort((a, b) => a - b), md = median(xs);
        const cnt = {}; xs.forEach(x => { cnt[x] = (cnt[x] || 0) + 1; }); const top = Math.max(...Object.values(cnt)), modes = Object.keys(cnt).filter(k => cnt[k] === top).map(Number).sort((a, b) => a - b);
        const dev = xs.map(x => x - m), sq = dev.map(d => d * d), SS = sum(sq);
        const g = v => +(Math.round(v * 10000) / 10000);
        let h = `<ol class="mh-steps">`;
        h += `<li><div class="mh-st">${L2('Count and add:', 'Enni add pannunga:')}</div><div class="mh-sm">${tex(`n = ${n},\\quad \\sum x_i = ${xs.map(g).join(' + ')} = ${g(S)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Mean:', 'Mean:')}</div><div class="mh-sm">${tex(`\\bar{x} = \\tfrac{${g(S)}}{${n}} = ${f4(m)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2(`Sort; n = ${n} is ${n % 2 ? 'odd: take the middle value' : 'even: average the two middle values'}:`, `Sort; n = ${n} ${n % 2 ? 'odd: nadu value' : 'even: nadu rendu values average'}:`)}</div><div class="mh-sm">${tex(s.map((v, i) => (n % 2 ? i === (n - 1) / 2 : i === n / 2 - 1 || i === n / 2) ? `\\boxed{${g(v)}}` : `${g(v)}`).join(',\\ '))}</div><div class="mh-sm">${tex(`\\text{median} = ${n % 2 ? g(md) : `\\tfrac{${g(s[n / 2 - 1])} + ${g(s[n / 2])}}{2} = ${g(md)}`}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Counts and mode:', 'Counts, mode:')}</div><div class="mh-sm">${Object.keys(cnt).map(Number).sort((a, b) => a - b).map(k => `${g(k)} → ${cnt[k]}`).join(', ')}</div><div class="mh-sm">${top === 1 ? L2('every value appears once: no single mode (pandas mode() returns all of them)', 'ovvoru value-um oru thadava: thani mode illa (pandas mode() ellathaiyum return pannum)') : `mode = ${modes.map(g).join(', ')}${modes.length > 1 ? L2(' (a tie)', ' (tie)') : ''}`}</div></li>`;
        h += `<li><div class="mh-st">${L2('Deviations from the mean and their squares:', 'Mean-la irundhu deviations, squares:')}</div><table class="t mini"><tr><th>x</th>${xs.map(x => `<td>${g(x)}</td>`).join('')}</tr><tr><th>x − x̄</th>${dev.map(d => `<td>${f4(d)}</td>`).join('')}</tr><tr><th>(x − x̄)²</th>${sq.map(d => `<td>${f4(d)}</td>`).join('')}</tr></table><div class="mh-sm">${tex(`\\sum (x_i - \\bar{x})^2 = ${f4(SS)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Variances:', 'Variances:')}</div><div class="mh-sm">${tex(`\\sigma^2 = \\tfrac{${f4(SS)}}{${n}} = ${f4(SS / n)},\\qquad s^2 = \\tfrac{${f4(SS)}}{${n - 1}} = ${f4(SS / (n - 1))}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Standard deviations (square roots):', 'Standard deviations (square roots):')}</div><div class="mh-sm">${tex(`\\sigma = \\sqrt{${f4(SS / n)}} = ${f4(Math.sqrt(SS / n))},\\qquad s = \\sqrt{${f4(SS / (n - 1))}} = ${f4(Math.sqrt(SS / (n - 1)))}`)}</div></li></ol>`;
        h += `<table class="impact"><tr><th>Python</th><th>${L2('gives', 'kudukkum')}</th></tr><tr><td><code>s.mean()</code></td><td>${f4(m)}</td></tr><tr><td><code>s.median()</code></td><td>${g(md)}</td></tr><tr><td><code>s.var()</code> (n − 1)</td><td>${f4(SS / (n - 1))}</td></tr><tr class="cur"><td><code>s.std()</code> (n − 1)</td><td>${f4(Math.sqrt(SS / (n - 1)))}</td></tr><tr><td><code>np.std(x)</code> (n)</td><td>${f4(Math.sqrt(SS / n))}</td></tr></table>`;
        h += `<div class="mh-ans">mean ${f4(m)} · median ${g(md)} · s ${f4(Math.sqrt(SS / (n - 1)))}</div>`;
        box.innerHTML = h;
      };
      inp.oninput = go;
      go();
    } },

  { t: 'Outlier slider: mean vs median', tag: 'Robust centre',
    intro: { word: 'Outlier and a robust statistic', plain: 'An outlier is one value far from the rest (one student gets a huge offer). The mean follows it; the median, which only looks at the middle, hardly moves. A statistic that ignores extreme values is called robust.',
      maths: `Adding a value ${T('x')} to ${T('n')} values moves the mean by ${T(R`\frac{x - \bar{x}}{n+1}`)}: no limit. The median moves at most one position in the sorted list.`,
      ml: 'Fill missing salaries with the median, not the mean; look at histograms for outliers before training; regression lines and k-means centres (means) are pulled by outliers.',
      eg: '8 offers 3.5 to 6.5 LPA plus one 45 LPA offer: mean 9.33, median 5.0.',
      tg: { plain: 'Outlier = matha values-la irundhu romba thoorathula irukura oru value (oru student-kku periya offer). Mean adha follow pannum; nadu-va mattum paakkura median kittatthatta nagaraadhu. Extreme values-a kandukkaadha statistic-ku peru robust.',
        maths: `${T('n')} values-oda ${T('x')}-a serththaa mean ${T(R`\frac{x - \bar{x}}{n+1}`)} nagarum: limit illa. Median sorted list-la max oru position dhaan nagarum.`,
        ml: 'Missing salaries-a mean illa, median-aal fill pannunga; training-ku munnaadi histograms-la outliers paarunga; regression lines, k-means centres (means) outliers pakkam izhukkapadum.',
        eg: '8 offers 3.5 to 6.5 LPA + oru 45 LPA offer: mean 9.33, median 5.0.' } },
    say: 'Eight students got offers between 3.5 and 6.5 LPA. Move the ninth student\'s offer. Watch the red line (mean) and the green line (median), the zone, and the impact table. Then take the tour.',
    say_tg: 'Ettu students-kku 3.5 to 6.5 LPA offers. Onbadhaavadhu student offer-a nagatthunga. Red line (mean), green line (median), zone, impact table paarunga. Appuram tour edunga.',
    widget(el){
      const BASE = [3.5, 4, 4, 4.5, 5, 5.5, 6, 6.5];
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('mean within 10% of the median: either is fine', 'mean median-la irundhu 10%-kulla: edhu venaalum ok')}</span><span class="z-mid">⚠ ${L2('10% to 30%: careful, report both', '10%–30%: care-aa, rendaiyum sollunga')}</span><span class="z-bad">❌ ${L2('above 30%: the mean misleads, use the median', '30%-ku mela: mean thappaa kaattum, median use pannunga')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What one big value does (impact table)', 'Oru periya value enna pannum (impact table)')}</div><div class="imp"></div>`;
      const stats = x => { const v = BASE.concat([x]), m = mean(v), md = median(v); return { v, m, md, s: Math.sqrt(ssd(v) / (v.length - 1)), gap: (m - md) / md }; };
      const zone = g => Math.abs(g) < 0.1 ? 'ok' : Math.abs(g) <= 0.3 ? 'mid' : 'bad';
      const BANDS = [{ x1: 3, x2: 10.5, color: '#0f766e', label: '✅' }, { x1: 10.5, x2: 19.5, color: '#d97706', label: '⚠' }, { x1: 19.5, x2: 60, color: '#c9403a', label: '❌' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [3, 60], y: [0, 1], xlabel: 'offer (LPA)  ·  zones by the value of the 9th offer', ylabel: '', bands: BANDS });
      let x = 7;
      const pic = st => ({ points: st.v.map((v, i) => ({ x: v, y: 0.35, color: i === 8 ? '#6d4bc2' : '#667085', r: i === 8 ? 8 : 6 })), vlines: [{ x: st.m, color: '#c9403a', label: `mean ${f2(st.m)}` }, { x: st.md, color: '#0f766e', label: `median ${f2(st.md)}` }], texts: [{ x: st.v[8], y: 0.5, t: L2s('9th offer', '9th offer'), anchor: 'middle' }] });
      const go = () => {
        const st = stats(x), z = zone(st.gap);
        pl.draw(Object.assign({ bands: BANDS }, pic(st)));
        el.querySelector('.mlwork').innerHTML = `${tex(`\\bar{x} = \\tfrac{39 + ${x}}{9} = ${f4(st.m)}`)}${tex(`\\text{median} = 5\\text{th of 9 sorted} = ${f2(st.md)}`)}${tex(`s = ${f4(st.s)}`)}${tex(`\\tfrac{\\bar{x} - \\text{median}}{\\text{median}} = ${f3(st.gap)}`)}`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ Mean ${f2(st.m)} and median ${f2(st.md)} tell the same story.`, `✅ Mean ${f2(st.m)}, median ${f2(st.md)} ore kadhai sollum.`) : z === 'mid' ? L2(`⚠ The mean (${f2(st.m)}) is pulled up by one offer; 8 of 9 students earn less than it. Report the median too.`, `⚠ Oru offer mean-a (${f2(st.m)}) mela izhukkudhu; 9-la 8 per adha vida kammi vaanguraanga. Median-um sollunga.`) : L2(`❌ "Average offer ${f2(st.m)} LPA" would mislead students: the typical offer is ${f2(st.md)} LPA. Use the median.`, `❌ "Average offer ${f2(st.m)} LPA" nu sonnaa students-a ematthum: vazhakkamaana offer ${f2(st.md)} LPA. Median use pannunga.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('9th offer', '9th offer')}</th><th>mean</th><th>median</th><th>std s</th><th>${L2('gap', 'gap')}</th><th>zone</th></tr>${[4, 7, 15, 30, 45, 60].map(v => { const q = stats(v); return `<tr class="${Math.abs(v - x) < 0.25 ? 'cur' : ''}"><td>${v}</td><td>${f2(q.m)}</td><td>${f2(q.md)}</td><td>${f2(q.s)}</td><td>${f3(q.gap)}</td><td>${ZI[zone(q.gap)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2s('9th offer (LPA)', '9th offer (LPA)'), min: 3, max: 60, step: 0.5, value: x, fmt: v => v.toFixed(1), onInput: v => { x = v; go(); } });
      go();
      const S = v => Object.assign({ bands: BANDS }, pic(stats(v)));
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · No outlier.</b> With a 9th offer of 7 LPA the values are close together: mean 5.11, median 5.0.', '<b>1 · Outlier illa.</b> 9th offer 7 LPA-na values pakkam pakkam: mean 5.11, median 5.0.'), tex: R`\bar{x} = \tfrac{39 + 7}{9} = 5.11,\quad \text{median} = 5`, draw: S(7) },
        { t: L2('<b>2 · A good offer, 15 LPA.</b> The mean climbs to 6.0; the median stays at 5.0 because the middle student did not change.', '<b>2 · Nalla offer, 15 LPA.</b> Mean 6.0-ku yerudhu; nadu student maaradhadhaala median 5.0-laye irukku.'), tex: R`\bar{x} = \tfrac{39 + 15}{9} = 6.0`, draw: S(15) },
        { t: L2('<b>3 · A star offer, 45 LPA.</b> The mean is now 9.33, higher than 8 of the 9 offers. The median is still 5.0.', '<b>3 · Star offer, 45 LPA.</b> Mean ippo 9.33, 9-la 8 offers-a vida adhigam. Median innum 5.0.'), tex: R`\bar{x} = \tfrac{39 + 45}{9} = 9.33,\quad \text{median} = 5`, draw: S(45) },
        { t: L2('<b>4 · The spread explodes too.</b> The standard deviation uses squared distances, so one far value inflates it: s grows from 1.22 to 13.41.', '<b>4 · Spread-um vedikkudhu.</b> Standard deviation squared thooram use pannum, so oru thoora value adha periyadhaakkum: s 1.22-la irundhu 13.41.'), tex: R`s(7) = 1.22,\qquad s(45) = 13.41`, draw: S(45) },
        { t: L2('<b>5 · The rule.</b> For skewed data (salaries, house prices, waiting times) report the median and fill gaps with the median; for symmetric data the mean is fine.', '<b>5 · Rule.</b> Skewed data-ku (salaries, house prices, waiting times) median sollunga, gaps-a median-aal fill pannunga; symmetric data-ku mean podhum.'), tex: R`\text{skewed} \Rightarrow \text{median},\quad \text{symmetric} \Rightarrow \text{mean}`, draw: S(30) },
      ], { title: L2('How an outlier moves the mean (on this graph)', 'Outlier mean-a epdi nagatthum (indha graph-la)'), onEnd: go });
    } },

  { t: 'Histogram bin explorer', tag: 'Reading a plot',
    intro: { word: 'Histogram and bins', plain: 'A histogram cuts the number line into equal intervals (bins) and draws a bar for how many values fall in each. Too few bins hide the shape; too many make it jumpy with empty gaps.',
      maths: `Bin width ${T(R`w = \frac{\max - \min}{k}`)}; value ${T('x')} goes to bin ${T(R`\lfloor (x - \min)/w \rfloor`)} (the maximum goes to the last bin). Rules of thumb: Sturges ${T(R`k = 1 + \log_2 n`)}, square root ${T(R`k = \sqrt{n}`)}.`,
      ml: 'Before training, a histogram of every number feature shows skew, outliers and odd gaps. plt.hist(x, bins=k) and df["col"].hist() draw it.',
      eg: '30 CGPAs, 6 bins (Sturges: 1 + log₂ 30 = 5.9): counts 3, 6, 8, 7, 4, 2.',
      tg: { plain: 'Histogram number line-a equal intervals-aa (bins) vettum, ovvonnulayum evlo values vizhudhu nu bar varaiyum. Romba kammi bins shape-a maraikkum; romba adhigam-na empty gaps-oda jumpy-aa irukkum.',
        maths: `Bin width ${T(R`w = \frac{\max - \min}{k}`)}; value ${T('x')} bin ${T(R`\lfloor (x - \min)/w \rfloor`)}-ku pogum (maximum kadaisi bin-ku). Rules of thumb: Sturges ${T(R`k = 1 + \log_2 n`)}, square root ${T(R`k = \sqrt{n}`)}.`,
        ml: 'Training-ku munnaadi ovvoru number feature-kkum histogram skew, outliers, vinodhamaana gaps kaattum. plt.hist(x, bins=k), df["col"].hist() varaiyum.',
        eg: '30 CGPAs, 6 bins (Sturges: 1 + log₂ 30 = 5.9): counts 3, 6, 8, 7, 4, 2.' } },
    say: 'Move the number of bins k for the CGPAs of 30 students. Watch the shape appear and then break up, the bin width, the empty bins, and the verdict. The impact table compares several k.',
    say_tg: '30 students CGPAs-ku bins ennikkai k-a nagatthunga. Shape theriyuradhaiyum appuram udaiyuradhaiyum, bin width, empty bins, verdict paarunga. Impact table pala k-a compare pannum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="hbox"></div><div class="zlegend"><span class="z-ok">✅ ${L2('5 to 10 bins: the shape is clear', '5–10 bins: shape theliva theriyum')}</span><span class="z-mid">⚠ ${L2('4, or 11 to 14 bins: usable', '4, illa 11–14 bins: paravaa illa')}</span><span class="z-bad">❌ ${L2('2–3 bins hide the shape; 15+ bins are noise', '2–3 bins shape-a maraikkum; 15+ bins noise')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Several choices of k (impact table)', 'Pala k choices (impact table)')}</div><div class="imp"></div>`;
      const zone = k => k >= 5 && k <= 10 ? 'ok' : k === 4 || (k >= 11 && k <= 14) ? 'mid' : 'bad';
      let k = 6;
      const go = () => {
        const hh = histo(CG30, k), z = zone(k), empty = hh.c.filter(c => !c).length, mx = Math.max(...hh.c);
        el.querySelector('.hbox').innerHTML = `<p><code>plt.hist(cgpa, bins=${k})</code></p>${bars(hh.c.map((c, i) => [k <= 10 ? (hh.lo + i * hh.w).toFixed(2) : (i % 2 ? '' : (hh.lo + i * hh.w).toFixed(1)), c, '#2e44b8']), Math.max(mx, 1), 140)}<p class="stepinfo">${L2('x-axis labels = left edge of each bin; CGPA from 5.6 to 9.6', 'x-axis labels = ovvoru bin-oda left edge; CGPA 5.6 to 9.6')}</p>`;
        el.querySelector('.mlwork').innerHTML = `${tex(`w = \\tfrac{9.6 - 5.6}{${k}} = ${f4(hh.w)}`)}<p>${L2('counts', 'counts')}: ${hh.c.join(', ')} (${L2('sum', 'sum')} ${sum(hh.c)})</p><p>${L2('tallest bin', 'uyaramaana bin')}: ${mx} · ${L2('empty bins', 'empty bins')}: ${empty}</p><p class="stepinfo">${tex(`1 + \\log_2 30 = 5.91,\\quad \\sqrt{30} = 5.48`)}</p>`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>${k} bins</b>: one peak near 7 to 7.6, tails on both sides: a roughly bell-shaped CGPA.`, `✅ <b>${k} bins</b>: 7 to 7.6 pakkathula oru peak, rendu pakkamum tails: kittatthatta bell shape CGPA.`) : z === 'mid' ? L2(`⚠ <b>${k} bins</b>: still readable, but ${k < 5 ? 'detail is being lost' : 'bars start to jump up and down'}.`, `⚠ <b>${k} bins</b>: innum padikkalaam, aana ${k < 5 ? 'detail kaanaama pogudhu' : 'bars mela keezha kudhikka aarambikkudhu'}.`) : k < 4 ? L2(`❌ <b>${k} bins</b>: everything is lumped together; you cannot see where the centre is.`, `❌ <b>${k} bins</b>: ellame ondraa kuvinjirukku; centre enga nu theriyaadhu.`) : L2(`❌ <b>${k} bins</b>: most bins hold 0 to 3 values (${empty} empty); the ups and downs are noise, not shape.`, `❌ <b>${k} bins</b>: perumbaalaana bins-la 0–3 values (${empty} empty); mela keezha noise, shape illa.`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>k</th><th>${L2('width', 'width')}</th><th>${L2('counts', 'counts')}</th><th>${L2('tallest', 'uyaram')}</th><th>${L2('empty', 'empty')}</th><th>zone</th></tr>${[3, 4, 6, 8, 10, 15, 20].map(kk => { const q = histo(CG30, kk); return `<tr class="${kk === k ? 'cur' : ''}"><td>${kk}</td><td>${f3(q.w)}</td><td>${q.c.join(' ')}</td><td>${Math.max(...q.c)}</td><td>${q.c.filter(c => !c).length}</td><td>${ZI[zone(kk)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2s('bins k', 'bins k'), min: 2, max: 20, step: 1, value: k, fmt: v => String(v), onInput: v => { k = v; go(); } });
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const PY_TRACE = `import io
import pandas as pd

csv = """Name,CGPA,Placed
Asha,8.6,Yes
Bala,6.9,No
Charu,7.8,Yes
Dinesh,6.2,No
Ezhil,9.1,Yes"""
df = pd.read_csv(io.StringIO(csv))
print(df.shape)
mask = df["CGPA"] >= 7
good = df[mask]
print(len(good))
p = df["Placed"].value_counts(normalize=True)
print(p["Yes"])
avg = df.groupby("Placed")["CGPA"].mean()
print(round(avg["Yes"], 2), round(avg["No"], 2))`;

const EXAMPLES = [
  { t: 'Mean, median, mode and standard deviation by hand', kind: 'Data written in the code',
    say: 'Before pandas, the statistics with plain Python loops on the 10 CGPAs of the register, <b>written into the code</b>. Every formula of the statistics slides becomes a few lines. Press <b>Trace step by step</b> and watch <code>total</code> and <code>sq</code> grow.',
    say_tg: 'pandas-ku munnaadi, register-oda 10 CGPAs mela plain Python loops-aal statistics, <b>code-laye ezhudhirukku</b>. Statistics slides-oda ovvoru formula-vum sila lines aagudhu. <b>Trace step by step</b> press panni <code>total</code>, <code>sq</code> valarradha paarunga.',
    code: `cgpa = [8.6, 6.9, 7.8, 6.2, 9.1, 7.2, 5.8, 8.0, 7.5, 6.6]
n = len(cgpa)
total = 0
for x in cgpa:
    total = total + x
mean = total / n
print("n =", n, " sum =", round(total, 2), " mean =", round(mean, 4))

s = sorted(cgpa)
if n % 2 == 1:
    median = s[n // 2]
else:
    median = (s[n // 2 - 1] + s[n // 2]) / 2
print("sorted:", s)
print("median =", round(median, 4))

sq = 0
for x in cgpa:
    sq = sq + (x - mean) ** 2
print("sum of squared deviations =", round(sq, 4))
print("population variance =", round(sq / n, 4), " std =", round((sq / n) ** 0.5, 4))
print("sample variance     =", round(sq / (n - 1), 4), " std =", round((sq / (n - 1)) ** 0.5, 4))

backlogs = [0, 2, 0, 1, 0, 0, 3, 0, 1, 0]
counts = {}
for b in backlogs:
    counts[b] = counts.get(b, 0) + 1
mode = max(counts, key=counts.get)
print("backlog counts:", counts, " mode =", mode)`,
    vars: [['cgpa', 'the 10 CGPA values', 'written in the code', 'x₁ … x₁₀'], ['total', 'running sum of the values', 'adds x in every pass of the loop', 'Σxᵢ = 73.7'], ['mean', 'the average', 'total / n', 'x̄ = 7.37'], ['s', 'the sorted values', '<code>sorted(cgpa)</code>', '5.8, 6.2, …, 9.1'], ['median', 'the middle value', 'n = 10 is even: average of s[4] and s[5]', '(7.2 + 7.5) / 2 = 7.35'], ['sq', 'sum of squared deviations', 'adds (x − mean)² in every pass', 'Σ(xᵢ − x̄)² = 9.781'], ['counts', 'how often each backlog value appears', 'counts.get(b, 0) + 1', '{0: 6, 2: 1, 1: 2, 3: 1}'], ['mode', 'the most frequent value', '<code>max(counts, key=counts.get)</code>', '0']],
    vars_tg: [['10 CGPA values', 'code-la ezhudhirukku'], ['values-oda running sum', 'loop-oda ovvoru suthulayum x add aagum'], ['average', 'total / n'], ['sorted values', '<code>sorted(cgpa)</code>'], ['nadu value', 'n = 10 even: s[4], s[5] average'], ['squared deviations sum', 'ovvoru suthulayum (x − mean)² add'], ['ovvoru backlog value-um evlo thadava', 'counts.get(b, 0) + 1'], ['adhigama vara value', '<code>max(counts, key=counts.get)</code>']],
    help: { problem: 'For the 10 CGPAs find the mean, median, both variances and standard deviations, and the mode of the backlogs.',
      formulas: [[R`\bar{x} = \tfrac{1}{n}\sum x_i,\quad \sigma^2 = \tfrac{1}{n}\sum (x_i - \bar{x})^2,\quad s^2 = \tfrac{1}{n-1}\sum (x_i - \bar{x})^2`, L2s('the formulas the loops compute', 'loops kandupidikkura formulas')]],
      steps: [['Sum and mean.', R`73.7 / 10 = 7.37`], ['Median of the sorted list (n even).', R`(7.2 + 7.5)/2 = 7.35`], ['Sum of squared deviations.', R`1.5129 + 0.2209 + 0.1849 + 1.3689 + 2.9929 + 0.0289 + 2.4649 + 0.3969 + 0.0169 + 0.5929 = 9.781`], ['Variances.', R`\sigma^2 = 0.9781,\quad s^2 = 9.781/9 = 1.0868`], ['Standard deviations.', R`\sigma = 0.989,\quad s = 1.0425`], ['Mode of backlogs (0 appears 6 times).', R`\text{mode} = 0`]],
      answer: 'mean 7.37, median 7.35, σ² 0.9781 (σ 0.989), s² 1.0868 (s 1.0425), mode 0.',
      tg: { problem: '10 CGPAs-ku mean, median, rendu variances, standard deviations, backlogs mode kandupidinga.',
        steps: ['Sum, mean.', 'Sorted list median (n even).', 'Squared deviations sum.', 'Variances.', 'Standard deviations.', 'Backlogs mode (0 6 thadava).'],
        answer: 'mean 7.37, median 7.35, σ² 0.9781 (σ 0.989), s² 1.0868 (s 1.0425), mode 0.' } } },

  { t: 'The placement register in pandas', kind: 'Library: pandas',
    say: 'The register is kept as CSV <b>text inside the program</b> and read with <code>pd.read_csv(io.StringIO(csv))</code>. The program looks at the table, selects, filters, counts, groups, makes a crosstab, adds a column and sorts: every HOD question of the story in one line each. The first run loads pandas (a few seconds).',
    say_tg: 'Register CSV <b>text-aa program-kulla</b> irukku, <code>pd.read_csv(io.StringIO(csv))</code>-aal padikkapadudhu. Program table-a paarthu, select, filter, count, group, crosstab, pudhu column, sort pannum: story-la HOD ketta ovvoru question-kkum oru line. First run-la pandas load aaga konjam seconds aagum.',
    code: `import io
import pandas as pd

${PY_CSV}
df = pd.read_csv(io.StringIO(csv))
print(df.head(3))
print("shape:", df.shape)
print("columns:", list(df.columns))
print(df.describe().round(3))

print("Charu's CGPA:", df.loc[2, "CGPA"], "| iloc[2, 2]:", df.iloc[2, 2])
print("loc[1:3] names:", list(df.loc[1:3, "Name"]))

strong = df[(df["CGPA"] >= 7.5) & (df["Internship"] == "Yes")]
print("CGPA >= 7.5 and internship:", list(strong["Name"]))

print(df["Placed"].value_counts())
print(df["Placed"].value_counts(normalize=True))
print(df.groupby("Placed")["CGPA"].mean().round(3))
print(pd.crosstab(df["Dept"], df["Placed"]))

df["Clean"] = df["Backlogs"] == 0
top = df.sort_values("CGPA", ascending=False)
print("top 3 by CGPA:", list(top["Name"].head(3)))
print("no-backlog students placed:", int((df["Clean"] & (df["Placed"] == "Yes")).sum()), "of", int(df["Clean"].sum()))`,
    vars: [['csv', 'the register as text', 'written in the code', '11 lines: header + 10 students'], ['df', 'the DataFrame', '<code>pd.read_csv(io.StringIO(csv))</code>', 'shape (10, 6)'], ['strong', 'rows passing both tests', 'mask with &', 'Asha, Charu, Ezhil, Indu'], ['value_counts()', 'class counts', 'counts each value of Placed', 'Yes 6, No 4'], ['groupby(...).mean()', 'mean CGPA per group', 'splits by Placed, averages CGPA', 'No 6.6, Yes 7.883'], ['crosstab', 'Dept × Placed counts', '<code>pd.crosstab(df["Dept"], df["Placed"])</code>', 'AIDS [0, 3], CSE [1, 2], ECE [2, 1], MECH [1, 0]'], ['Clean', 'new True/False column', 'df["Backlogs"] == 0', '6 True'], ['top', 'the table sorted by CGPA', '<code>sort_values("CGPA", ascending=False)</code>', 'Ezhil, Asha, Hari first']],
    vars_tg: [['register text-aa', 'code-la ezhudhirukku'], ['DataFrame', '<code>pd.read_csv(io.StringIO(csv))</code>'], ['rendu test-um pass pannura rows', '&-oda mask'], ['class counts', 'Placed-oda ovvoru value-ayum ennum'], ['group-ku mean CGPA', 'Placed-aal pirichu CGPA average'], ['Dept × Placed counts', '<code>pd.crosstab(df["Dept"], df["Placed"])</code>'], ['pudhu True/False column', 'df["Backlogs"] == 0'], ['CGPA-aal sort panna table', '<code>sort_values("CGPA", ascending=False)</code>']],
    help: { problem: 'Answer the HOD\'s questions on the 10-student register with pandas.',
      formulas: [[R`p_i = n_i/n,\qquad \bar{x}_g = \tfrac{1}{n_g}\sum_{x \in g} x`, L2s('proportions and group means', 'proportions, group means')]],
      steps: [['Look: shape and describe.', R`(10, 6);\ \bar{x} = 7.37,\ s = 1.0425`], ['Select: loc and iloc.', R`\text{loc[2,"CGPA"]} = \text{iloc[2,2]} = 7.8`], ['Filter with two tests.', R`4 \text{ rows}`], ['Count and proportions.', R`6, 4 \Rightarrow 0.6, 0.4`], ['Group means.', R`6.6 \text{ (No)},\ 7.883 \text{ (Yes)}`], ['New column and its use: no-backlog students who were placed.', R`6 \text{ of } 6`]],
      answer: 'shape (10, 6); 4 strong students; Yes 6 / No 4 (0.6 / 0.4); mean CGPA 7.883 vs 6.6; every student with 0 backlogs was placed (6 of 6).',
      tg: { problem: '10-student register-la HOD questions-ku pandas-aal answer pannunga.',
        steps: ['Paarunga: shape, describe.', 'Select: loc, iloc.', 'Rendu tests-oda filter.', 'Count, proportions.', 'Group means.', 'Pudhu column, adhoda use: backlog illaadha placed students.'],
        answer: 'shape (10, 6); 4 strong students; Yes 6 / No 4 (0.6 / 0.4); mean CGPA 7.883 vs 6.6; 0 backlogs irukura ellarum placed (6-la 6).' } } },

  { t: 'Play Tennis: proportions, entropy, crosstabs, X and y', kind: 'Library: pandas, numpy',
    say: 'The Unit I table. value_counts with normalize gives p<sub>i</sub>, numpy turns them into entropy and Gini, a crosstab per attribute gives the branch counts, a filter gives the Sunny subset, and get_dummies makes X for scikit-learn.',
    say_tg: 'Unit I table. normalize-oda value_counts p<sub>i</sub> kudukkum, numpy adha entropy, Gini aakkum, ovvoru attribute-kkum crosstab branch counts kudukkum, filter Sunny subset kudukkum, get_dummies scikit-learn-ku X pannum.',
    code: `import numpy as np
import pandas as pd

${PY_PLAY}

print("shape:", play.shape)
p = play["Play"].value_counts(normalize=True)
print("p(Yes) =", round(p["Yes"], 4), " p(No) =", round(p["No"], 4))
print("entropy =", round(-(p * np.log2(p)).sum(), 4))
print("gini    =", round(1 - (p ** 2).sum(), 4))

for col in ["Outlook", "Temp", "Humidity", "Wind"]:
    ct = pd.crosstab(play[col], play["Play"])
    print(col, {v: [int(ct.loc[v, "No"]), int(ct.loc[v, "Yes"])] for v in ct.index})

sunny = play[play["Outlook"] == "Sunny"]
print("Sunny days:", len(sunny), sunny["Play"].value_counts().to_dict())

X = pd.get_dummies(play.drop(columns="Play"), dtype=int)
y = play["Play"]
print("X:", X.shape, " y:", y.shape)
print(list(X.columns))`,
    vars: [['play', 'the 14 days', 'a DataFrame written in the code', '(14, 5)'], ['p', 'class proportions', '<code>value_counts(normalize=True)</code>', '0.6429, 0.3571'], ['ct', 'attribute × class counts', '<code>pd.crosstab(play[col], play["Play"])</code>', 'Outlook: Overcast [0, 4], …'], ['sunny', 'the Sunny days', 'boolean filter', '5 rows: 3 No, 2 Yes'], ['X', 'one-hot features', '<code>pd.get_dummies(..., dtype=int)</code>', '(14, 10)'], ['y', 'the target', 'the Play column', '(14,)']],
    vars_tg: [['14 days', 'code-la ezhudhuna DataFrame'], ['class proportions', '<code>value_counts(normalize=True)</code>'], ['attribute × class counts', '<code>pd.crosstab(play[col], play["Play"])</code>'], ['Sunny days', 'boolean filter'], ['one-hot features', '<code>pd.get_dummies(..., dtype=int)</code>'], ['target', 'Play column']],
    help: { problem: 'From the Play Tennis table find p(Yes), p(No), entropy, Gini, the crosstab of every attribute, the Sunny subset and the shapes of X and y.',
      formulas: [[R`H = -\sum p_i\log_2 p_i,\qquad G = 1 - \sum p_i^2`, L2s('entropy and Gini from the proportions', 'proportions-la irundhu entropy, Gini')]],
      steps: [['Proportions.', R`9/14 = 0.6429,\ 5/14 = 0.3571`], ['Entropy and Gini.', R`H = 0.9403,\ G = 0.4592`], ['Crosstabs [No, Yes].', R`\text{Outlook: } [0,4],[2,3],[3,2];\ \text{Humidity: } [4,3],[1,6];\ \text{Wind: } [3,3],[2,6]`], ['Temp crosstab [No, Yes].', R`\text{Cool } [1,3],\ \text{Hot } [2,2],\ \text{Mild } [2,4]`], ['Sunny subset.', R`5 \text{ rows: } 3 \text{ No}, 2 \text{ Yes}`], ['Shapes.', R`X: (14, 10),\ y: (14,)`]],
      answer: 'p = 0.6429 / 0.3571, H = 0.9403, Gini = 0.4592; X (14, 10), y (14,).',
      tg: { problem: 'Play Tennis table-la p(Yes), p(No), entropy, Gini, ovvoru attribute crosstab, Sunny subset, X, y shapes kandupidinga.',
        steps: ['Proportions.', 'Entropy, Gini.', 'Crosstabs [No, Yes].', 'Temp crosstab [No, Yes].', 'Sunny subset.', 'Shapes.'],
        answer: 'p = 0.6429 / 0.3571, H = 0.9403, Gini = 0.4592; X (14, 10), y (14,).' } } },

  { t: 'Four plots of the placement data', kind: 'Library: pandas, matplotlib',
    say: 'One figure with four panels (<code>plt.subplots(2, 2)</code>): a <b>bar chart</b> of class counts, a <b>histogram</b> of 30 CGPAs, a <b>scatter</b> of CGPA vs backlogs coloured by placed, and a <b>line plot</b> of placements per year. The program also prints the numbers each plot is drawn from, so you can read the picture against them.',
    say_tg: 'Naalu panels irukura oru figure (<code>plt.subplots(2, 2)</code>): class counts <b>bar chart</b>, 30 CGPAs <b>histogram</b>, placed colour-oda CGPA vs backlogs <b>scatter</b>, varusham-ku placements <b>line plot</b>. Ovvoru plot-um endha numbers-la irundhu varaiyapadudhu nu program print-um pannum, picture-a adhoda compare panni padikkalaam.',
    code: `import io
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

${PY_CSV}
df = pd.read_csv(io.StringIO(csv))
cgpa30 = [5.6, 5.9, 6.1, 6.3, 6.4, 6.5, 6.7, 6.8, 6.9, 7.0, 7.0, 7.1, 7.2, 7.3, 7.3,
          7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 8.0, 8.1, 8.2, 8.4, 8.5, 8.7, 8.9, 9.2, 9.6]
years = [2019, 2020, 2021, 2022, 2023, 2024]
placed_per_year = [42, 35, 51, 63, 70, 78]

fig, ax = plt.subplots(2, 2, figsize=(10, 7))
counts = df["Placed"].value_counts()
ax[0, 0].bar(counts.index, counts.values, color=["green", "red"])
ax[0, 0].set_title("Class counts")
ax[0, 0].set_ylabel("students")

n, edges, _ = ax[0, 1].hist(cgpa30, bins=6, edgecolor="black")
ax[0, 1].set_title("Histogram of 30 CGPAs (6 bins)")
ax[0, 1].set_xlabel("CGPA")

for cls, colour in [("Yes", "green"), ("No", "red")]:
    part = df[df["Placed"] == cls]
    ax[1, 0].scatter(part["CGPA"], part["Backlogs"], c=colour, label=cls, s=60)
ax[1, 0].set_xlabel("CGPA")
ax[1, 0].set_ylabel("Backlogs")
ax[1, 0].legend(title="Placed")

ax[1, 1].plot(years, placed_per_year, marker="o")
ax[1, 1].set_title("Students placed per year")
ax[1, 1].set_xlabel("year")
plt.tight_layout()
plt.show()

print("bar heights:", counts.to_dict())
print("histogram counts:", [int(c) for c in n], " bin width:", round(edges[1] - edges[0], 4))
print("mean backlogs by class:", df.groupby("Placed")["Backlogs"].mean().to_dict())
print("growth 2019 -> 2024:", placed_per_year[-1] - placed_per_year[0])`,
    vars: [['counts', 'class counts for the bar chart', '<code>value_counts()</code>', 'Yes 6, No 4'], ['n, edges', 'histogram counts and bin edges', 'returned by <code>hist(..., bins=6)</code>', '3, 6, 8, 7, 4, 2; width 0.667'], ['part', 'the rows of one class', 'boolean filter inside the loop', 'Yes: 6 rows, No: 4 rows'], ['placed_per_year', 'a value in time order', 'written in the code', '42 → 78'], ['ax[i, j]', 'one of the four panels', '<code>plt.subplots(2, 2)</code>', 'row i, column j']],
    vars_tg: [['bar chart-ku class counts', '<code>value_counts()</code>'], ['histogram counts, bin edges', '<code>hist(..., bins=6)</code> return pannum'], ['oru class rows', 'loop-kulla boolean filter'], ['time order-la oru value', 'code-la ezhudhirukku'], ['naalu panels-la onnu', '<code>plt.subplots(2, 2)</code>']],
    help: { problem: 'Draw and read the four basic plots of the placement data.',
      formulas: [[R`w = \frac{\max - \min}{k} = \frac{9.6 - 5.6}{6}`, L2s('histogram bin width', 'histogram bin width')]],
      steps: [['Bar chart.', R`\text{Yes } 6,\ \text{No } 4:\ \text{fairly balanced}`], ['Histogram bin width and counts.', R`w = 0.6667;\ 3, 6, 8, 7, 4, 2`], ['Read the histogram: peak in the 3rd bin (6.93–7.60), tails on both sides.', R`\text{roughly bell-shaped}`], ['Scatter: placed students all have 0 backlogs.', R`\bar{b}_{Yes} = 0,\ \bar{b}_{No} = 1.75`], ['Line plot: rising after the 2020 dip.', R`78 - 42 = 36`]],
      answer: 'Bars 6 / 4; histogram 3, 6, 8, 7, 4, 2 (width 0.667); backlogs mean 0 (Yes) vs 1.75 (No); +36 placements from 2019 to 2024.',
      tg: { problem: 'Placement data-voda naalu basic plots-a varainju padinga.',
        steps: ['Bar chart.', 'Histogram bin width, counts.', 'Histogram padinga: 3rd bin-la (6.93–7.60) peak, rendu pakkamum tails.', 'Scatter: placed students ellarukkum 0 backlogs.', 'Line plot: 2020 dip-ku appuram yerudhu.'],
        answer: 'Bars 6 / 4; histogram 3, 6, 8, 7, 4, 2 (width 0.667); backlogs mean 0 (Yes) vs 1.75 (No); 2019-la irundhu 2024 +36 placements.' } } },

  { t: 'Real world: clean a marks sheet you type in', kind: 'Data typed by the user',
    say: 'A class teacher types the marks of her students. Some marks are missing (typed as <b>NA</b>). The program builds a DataFrame, counts the missing values, fills them with the column mean, adds a Total and a Result column (pass if both marks ≥ 50), sorts, and prints the counts and the class statistics. Change the Input box and run again.',
    say_tg: 'Oru class teacher students marks type pannuraanga. Sila marks missing (<b>NA</b> nu type). Program DataFrame katti, missing values enni, column mean-aal fill panni, Total, Result columns serthu (rendu marks-um ≥ 50-na pass), sort panni, counts-um class statistics-um print pannum. Input box-a maathi thirumba run pannunga.',
    table: mkTable(MK_ROWS),
    input: '5\nAsha 78 85\nBala NA 64\nCharu 91 NA\nDinesh 45 70\nEzhil 82 88',
    code: `import pandas as pd

n = int(input("Number of students: "))
rows = []
for i in range(n):
    parts = input().split()
    marks = [float("nan") if t == "NA" else float(t) for t in parts[1:3]]
    rows.append([parts[0]] + marks)

df = pd.DataFrame(rows, columns=["Name", "Maths", "Python"])
print("missing:", df.isna().sum().to_dict())
for col in ["Maths", "Python"]:
    m = df[col].mean()
    print(col, "mean of the known marks =", round(m, 2))
    df[col] = df[col].fillna(m)

df["Total"] = df["Maths"] + df["Python"]
df["Result"] = "Fail"
df.loc[(df["Maths"] >= 50) & (df["Python"] >= 50), "Result"] = "Pass"
df = df.sort_values("Total", ascending=False)
print(df.to_string(index=False))
print(df["Result"].value_counts().to_dict())
print("Total: mean", round(df["Total"].mean(), 2), " median", df["Total"].median(),
      " std", round(df["Total"].std(), 2))`,
    vars: [['rows', 'the typed students, NA turned into nan', 'one input line per student', '5 rows'], ['df', 'the marks table', '<code>pd.DataFrame(rows, columns=[...])</code>', '(5, 3) at first'], ['m', 'mean of the known marks of one column', '<code>df[col].mean()</code> skips NaN', 'Maths 74.0, Python 76.75'], ['Total', 'new column', 'Maths + Python', 'Ezhil 170 … Dinesh 115'], ['Result', 'Pass / Fail', '<code>df.loc[mask, "Result"] = "Pass"</code>', 'Dinesh fails Maths (45)'], ['value_counts', 'Pass / Fail counts', '<code>df["Result"].value_counts()</code>', 'Pass 4, Fail 1']],
    vars_tg: [['type panna students, NA nan aagum', 'student-ku oru input line'], ['marks table', '<code>pd.DataFrame(rows, columns=[...])</code>'], ['oru column-oda therinja marks mean', '<code>df[col].mean()</code> NaN-a skip pannum'], ['pudhu column', 'Maths + Python'], ['Pass / Fail', '<code>df.loc[mask, "Result"] = "Pass"</code>'], ['Pass / Fail counts', '<code>df["Result"].value_counts()</code>']],
    help: { problem: 'Fill the missing marks with the column means, add Total and Result, and summarise the class.',
      formulas: [[R`\bar{x} = \frac{1}{n_{\text{known}}}\sum_{\text{known}} x_i`, L2s('mean of the known values only', 'therinja values mattum mean')]],
      steps: [['Missing values.', R`\text{Maths } 1,\ \text{Python } 1`], ['Fill values.', R`\tfrac{296}{4} = 74.0,\quad \tfrac{307}{4} = 76.75`], ['Totals.', R`170,\ 167.75,\ 163,\ 138,\ 115`], ['Results: Dinesh has 45 in Maths.', R`\text{Pass } 4,\ \text{Fail } 1`], ['Statistics of Total.', R`\bar{x} = 753.75/5 = 150.75,\ \text{median} = 163,\ s = 23.72`]],
      answer: 'Bala Maths → 74, Charu Python → 76.75; Pass 4, Fail 1; Total mean 150.75, median 163, std 23.72.',
      tg: { problem: 'Missing marks-a column means-aal fill panni, Total, Result serthu, class-a summarise pannunga.',
        steps: ['Missing values.', 'Fill values.', 'Totals.', 'Results: Dinesh Maths-la 45.', 'Total statistics.'],
        answer: 'Bala Maths → 74, Charu Python → 76.75; Pass 4, Fail 1; Total mean 150.75, median 163, std 23.72.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `import pandas as pd
df = pd.DataFrame({"a": [1, 2, 3, 4], "b": [5, 6, 7, 8], "c": [9, 10, 11, 12]})
print(df.shape)`, opts: ['(4, 3)', '(3, 4)', '12'], ans: '(4, 3)',
    why: 'Three keys → 3 columns; each list has 4 values → 4 rows. shape is (rows, columns).',
    why_tg: 'Moonu keys → 3 columns; ovvoru list-layum 4 values → 4 rows. shape = (rows, columns).' },
  { lv: 'b', code: `import pandas as pd
df = pd.DataFrame({"x": [10, 20, 30, 40, 50]})
print(len(df.loc[1:3]), len(df.iloc[1:3]))`, opts: ['3 2', '2 2', '3 3'], ans: '3 2',
    why: 'loc uses labels and includes the end: 1, 2, 3 → 3 rows. iloc uses positions and stops before 3: 1, 2 → 2 rows.',
    why_tg: 'loc labels use pannum, end-um serthu: 1, 2, 3 → 3 rows. iloc positions, 3-ku munnaadi nikkum: 1, 2 → 2 rows.' },
  { lv: 'b', code: `import pandas as pd
s = pd.Series(["Yes", "No", "Yes", "Yes"])
print(s.value_counts(normalize=True)["Yes"])`, opts: ['0.75', '3', '0.25'], ans: '0.75',
    why: 'normalize=True divides each count by the number of values: Yes appears 3 times out of 4 → 0.75.',
    why_tg: 'normalize=True ovvoru count-ayum values ennikkai-aal divide pannum: 4-la Yes 3 thadava → 0.75.' },
  { lv: 'a', code: `import pandas as pd
df = pd.DataFrame({"name": ["A", "B", "C", "D", "E"],
                   "marks": [35, 72, 50, 90, 48]})
passed = df[df["marks"] >= 50]
print(len(passed), passed["marks"].mean())`, opts: ['3 70.66666666666667', '2 81.0', '3 59.0'], ans: '3 70.66666666666667',
    why: 'The mask keeps 72, 50 and 90 (50 ≥ 50 is True): 3 rows. Their mean is 212 / 3 = 70.666…',
    why_tg: 'Mask 72, 50, 90-a vechukkum (50 ≥ 50 True): 3 rows. Avanga mean 212 / 3 = 70.666…' },
  { lv: 'a', code: `import numpy as np
import pandas as pd
x = [2, 4, 6]
print(pd.Series(x).var(), np.var(x))`, opts: ['4.0 2.6666666666666665', '2.6666666666666665 4.0', '4.0 4.0'], ans: '4.0 2.6666666666666665',
    why: 'Mean 4, squared deviations 4 + 0 + 4 = 8. pandas divides by n − 1 = 2 → 4.0; numpy divides by n = 3 → 2.666…',
    why_tg: 'Mean 4, squared deviations 4 + 0 + 4 = 8. pandas n − 1 = 2-aal divide → 4.0; numpy n = 3-aal divide → 2.666…' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'The 10 CGPAs of the register are 8.6, 6.9, 7.8, 6.2, 9.1, 7.2, 5.8, 8.0, 7.5, 6.6. What does <code>df["CGPA"].mean()</code> give?', ans: 7.37, tol: 0.005, unit: '', hint: 'Add the 10 values and divide by 10.',
    steps: [['Sum.', R`8.6 + 6.9 + 7.8 + 6.2 + 9.1 + 7.2 + 5.8 + 8.0 + 7.5 + 6.6 = 73.7`], ['Divide by n.', R`73.7 / 10 = 7.37`]], answer: '7.37',
    tg: { q: 'Register-oda 10 CGPAs: 8.6, 6.9, 7.8, 6.2, 9.1, 7.2, 5.8, 8.0, 7.5, 6.6. <code>df["CGPA"].mean()</code> enna kudukkum?', hint: '10 values-ayum add panni 10-aal divide pannunga.', steps: ['Sum.', 'n-aal divide.'], answer: '7.37' } },
  { lv: 'b', q: 'What is the median of 7, 3, 9, 5, 11, 4?', ans: 6, tol: 0.001, unit: '', hint: 'Sort first. Six values: average the 3rd and 4th.',
    trap: v => Math.abs(v - 7) < 0.01 ? 'You did not sort the list first. Sorted: 3, 4, 5, 7, 9, 11.' : Math.abs(v - 6.5) < 0.01 ? '6.5 is the mean (39 / 6). The median is the middle of the sorted list.' : '',
    steps: [['Sort.', R`3,\ 4,\ 5,\ 7,\ 9,\ 11`], ['n = 6 is even: average the middle two.', R`(5 + 7)/2 = 6`]], answer: '6',
    tg: { q: '7, 3, 9, 5, 11, 4-oda median enna?', hint: 'Modhalla sort. Aaru values: 3rd, 4th average.', steps: ['Sort.', 'n = 6 even: nadu rendu average.'], answer: '6', trap: 'List-a modhalla sort pannala. Sorted: 3, 4, 5, 7, 9, 11.' } },
  { lv: 'a', q: 'What does <code>pd.Series([2, 4, 4, 4, 5, 5, 7, 9]).std()</code> give? (4 decimal places)', ans: 2.1381, tol: 0.002, unit: '', hint: 'Mean 5. Sum of squared deviations 32. pandas divides by n − 1 = 7.',
    trap: v => Math.abs(v - 2) < 0.005 ? '2 is the population std (÷ n = 8), what np.std gives. pandas divides by n − 1 = 7.' : Math.abs(v - 32 / 7) < 0.01 ? 'That is the variance. Take the square root.' : '',
    steps: [['Mean.', R`40 / 8 = 5`], ['Squared deviations.', R`9 + 1 + 1 + 1 + 0 + 0 + 4 + 16 = 32`], ['Sample variance.', R`32 / 7 = 4.5714`], ['Square root.', R`\sqrt{4.5714} = 2.1381`]], answer: '2.1381 (np.std would give 2.0)',
    tg: { q: '<code>pd.Series([2, 4, 4, 4, 5, 5, 7, 9]).std()</code> enna kudukkum? (4 decimal places)', hint: 'Mean 5. Squared deviations sum 32. pandas n − 1 = 7-aal divide pannum.', steps: ['Mean.', 'Squared deviations.', 'Sample variance.', 'Square root.'], answer: '2.1381 (np.std 2.0 kudukkum)', trap: '2 = population std (÷ n = 8), np.std kudukkuradhu. pandas n − 1 = 7-aal divide pannum.' } },
  { lv: 'b', q: '<code>play["Play"].value_counts()</code> gives Yes 9, No 5. Compute the entropy from the proportions (3 decimal places).', ans: 0.940, tol: 0.0015, unit: 'bits', hint: 'p = 9/14 and 5/14. H = −p log₂ p − q log₂ q.',
    steps: [['Proportions (normalize=True).', R`p_{Yes} = 0.6429,\ p_{No} = 0.3571`], ['Terms.', R`-0.6429\log_2 0.6429 = 0.4098,\quad -0.3571\log_2 0.3571 = 0.5305`], ['Add.', R`0.4098 + 0.5305 = 0.9403`]], answer: '0.940 bits',
    tg: { q: '<code>play["Play"].value_counts()</code> Yes 9, No 5 kudukkudhu. Proportions-la irundhu entropy kandupidinga (3 decimal places).', hint: 'p = 9/14, 5/14. H = −p log₂ p − q log₂ q.', steps: ['Proportions (normalize=True).', 'Terms.', 'Add.'], answer: '0.940 bits' } },
  { lv: 'a', q: '<code>pd.crosstab(df["Internship"], df["Placed"])</code> has the row Yes = [No 1, Yes 4]. What is the <b>Gini index</b> of this row?', ans: 0.32, tol: 0.002, unit: '', hint: 'Proportions 1/5 and 4/5. Gini = 1 − Σ p².',
    trap: v => Math.abs(v - 0.722) < 0.003 ? 'That is the entropy of [1, 4]. Gini is 1 − (0.2² + 0.8²).' : Math.abs(v - 0.68) < 0.003 ? 'That is Σ p². Gini is 1 minus it.' : '',
    steps: [['Row proportions.', R`p = 1/5 = 0.2,\quad 4/5 = 0.8`], ['Squares.', R`0.04 + 0.64 = 0.68`], ['Gini.', R`1 - 0.68 = 0.32`]], answer: '0.32',
    tg: { q: '<code>pd.crosstab(df["Internship"], df["Placed"])</code>-la row Yes = [No 1, Yes 4]. Indha row-oda <b>Gini index</b> enna?', hint: 'Proportions 1/5, 4/5. Gini = 1 − Σ p².', steps: ['Row proportions.', 'Squares.', 'Gini.'], answer: '0.32', trap: 'Adhu [1, 4]-oda entropy. Gini = 1 − (0.2² + 0.8²).' } },
  { lv: 'b', q: 'How many rows does <code>df[df["CGPA"] >= 7]</code> keep from the register (CGPAs 8.6, 6.9, 7.8, 6.2, 9.1, 7.2, 5.8, 8.0, 7.5, 6.6)?', ans: 6, tol: 0, unit: 'rows', hint: 'Test each value: is it at least 7?',
    trap: v => v === 4 ? 'Those are the values ≥ 7.8 only? Check 7.2 and 7.5 too.' : '',
    steps: [['Values ≥ 7.', R`8.6,\ 7.8,\ 9.1,\ 7.2,\ 8.0,\ 7.5`], ['Count the True values.', R`6`]], answer: '6 rows',
    tg: { q: 'Register-la irundhu (CGPAs 8.6, 6.9, 7.8, 6.2, 9.1, 7.2, 5.8, 8.0, 7.5, 6.6) <code>df[df["CGPA"] >= 7]</code> evlo rows vechukkum?', hint: 'Ovvoru value-vayum test pannunga: kammiyaa 7 irukka?', steps: ['≥ 7 values.', 'True values-a ennunga.'], answer: '6 rows', trap: '7.2, 7.5-um check pannunga.' } },
  { lv: 'a', q: '<code>pd.get_dummies(play.drop(columns="Play"))</code>: Outlook has 3 values, Temp 3, Humidity 2, Wind 2. How many columns does X have?', ans: 10, tol: 0, unit: 'columns', hint: 'One column per distinct value of every attribute.',
    trap: v => v === 4 ? '4 is the number of attributes before encoding. Each value gets its own column.' : v === 36 ? 'Do not multiply; add the numbers of values.' : '',
    steps: [['Columns per attribute.', R`3,\ 3,\ 2,\ 2`], ['Add.', R`3 + 3 + 2 + 2 = 10`]], answer: '10 columns',
    tg: { q: '<code>pd.get_dummies(play.drop(columns="Play"))</code>: Outlook-ku 3 values, Temp 3, Humidity 2, Wind 2. X-la evlo columns?', hint: 'Ovvoru attribute-oda ovvoru distinct value-kkum oru column.', steps: ['Attribute-ku columns.', 'Add.'], answer: '10 columns', trap: '4 = encode panradhukku munnaadi attributes ennikkai. Ovvoru value-kkum thani column.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Mean, variance and std of five scores', q: 'Five students scored 4, 8, 6, 5, 7. Find the mean, the sum of squared deviations, both variances and the pandas standard deviation, box by box.',
    steps: [{ l: 'Mean:', pre: R`\bar{x} = \tfrac{4 + 8 + 6 + 5 + 7}{5} =`, ans: 6, hint: '30 ÷ 5.' },
      { l: 'Sum of squared deviations:', pre: R`(-2)^2 + 2^2 + 0^2 + (-1)^2 + 1^2 =`, ans: 10, tol: 0, hint: '4 + 4 + 0 + 1 + 1.' },
      { l: 'Population variance (np.var):', pre: R`\sigma^2 = \tfrac{10}{5} =`, ans: 2, hint: 'Divide by n = 5.' },
      { l: 'Sample variance (pandas var):', pre: R`s^2 = \tfrac{10}{4} =`, ans: 2.5, hint: 'Divide by n − 1 = 4.' },
      { l: 'Sample standard deviation (pandas std):', pre: R`s = \sqrt{2.5} =`, ans: 1.5811, tol: 0.002, hint: 'Square root of 2.5.' }],
    answer: 'mean 6, Σ = 10, σ² = 2, s² = 2.5, s = 1.5811.',
    tg: { t: 'Anju scores-oda mean, variance, std', q: 'Anju students 4, 8, 6, 5, 7 vaangunaanga. Mean, squared deviations sum, rendu variances, pandas standard deviation box by box kandupidinga.',
      steps: ['Mean:', 'Squared deviations sum:', 'Population variance (np.var):', 'Sample variance (pandas var):', 'Sample standard deviation (pandas std):'],
      hints: ['30 ÷ 5.', '4 + 4 + 0 + 1 + 1.', 'n = 5-aal divide.', 'n − 1 = 4-aal divide.', '2.5-oda square root.'], answer: 'mean 6, Σ = 10, σ² = 2, s² = 2.5, s = 1.5811.' } },
  { lv: 'a', t: 'From a crosstab row to entropy and Gini', q: 'The Sunny row of <code>pd.crosstab(play["Outlook"], play["Play"])</code> is [No 3, Yes 2]. Find the proportions, the entropy and the Gini index.',
    steps: [{ l: 'Proportion of Yes:', pre: R`p_{Yes} = \tfrac{2}{5} =`, ans: 0.4, hint: '2 Yes out of 5 Sunny days.' },
      { l: 'Proportion of No:', pre: R`p_{No} = \tfrac{3}{5} =`, ans: 0.6, hint: '1 − 0.4.' },
      { l: 'Entropy:', pre: R`-0.4\log_2 0.4 - 0.6\log_2 0.6 =`, ans: 0.971, tol: 0.002, hint: '0.5288 + 0.4422.' },
      { l: 'Gini:', pre: R`1 - (0.4^2 + 0.6^2) =`, ans: 0.48, hint: '1 − (0.16 + 0.36).' }],
    answer: 'p = 0.4 / 0.6, H = 0.971, Gini = 0.48.',
    tg: { t: 'Crosstab row-la irundhu entropy, Gini', q: '<code>pd.crosstab(play["Outlook"], play["Play"])</code>-oda Sunny row [No 3, Yes 2]. Proportions, entropy, Gini index kandupidinga.',
      steps: ['Yes proportion:', 'No proportion:', 'Entropy:', 'Gini:'],
      hints: ['5 Sunny days-la 2 Yes.', '1 − 0.4.', '0.5288 + 0.4422.', '1 − (0.16 + 0.36).'], answer: 'p = 0.4 / 0.6, H = 0.971, Gini = 0.48.' } },
  { lv: 'a', t: 'groupby mean by hand', q: '<code>df.groupby("Placed")["CGPA"].mean()</code> on the register. Placed CGPAs: 8.6, 7.8, 9.1, 7.2, 8.0, 6.6. Not placed: 6.9, 6.2, 5.8, 7.5.',
    steps: [{ l: 'Sum of the placed CGPAs:', pre: R`8.6 + 7.8 + 9.1 + 7.2 + 8.0 + 6.6 =`, ans: 47.3, hint: 'Add the six values.' },
      { l: 'Mean of the Yes group:', pre: R`\tfrac{47.3}{6} =`, ans: 7.8833, tol: 0.002, hint: '47.3 ÷ 6.' },
      { l: 'Sum of the other CGPAs:', pre: R`6.9 + 6.2 + 5.8 + 7.5 =`, ans: 26.4, hint: 'Add the four values.' },
      { l: 'Mean of the No group:', pre: R`\tfrac{26.4}{4} =`, ans: 6.6, hint: '26.4 ÷ 4.' },
      { l: 'Difference of the group means:', pre: R`7.8833 - 6.6 =`, ans: 1.2833, tol: 0.002, hint: 'Yes mean − No mean.' }],
    answer: 'Yes 7.883, No 6.600: placed students average 1.283 more CGPA points.',
    tg: { t: 'Kaila groupby mean', q: 'Register-la <code>df.groupby("Placed")["CGPA"].mean()</code>. Placed CGPAs: 8.6, 7.8, 9.1, 7.2, 8.0, 6.6. Placed illa: 6.9, 6.2, 5.8, 7.5.',
      steps: ['Placed CGPAs sum:', 'Yes group mean:', 'Matha CGPAs sum:', 'No group mean:', 'Group means difference:'],
      hints: ['Aaru values-ayum add pannunga.', '47.3 ÷ 6.', 'Naalu values-ayum add pannunga.', '26.4 ÷ 4.', 'Yes mean − No mean.'], answer: 'Yes 7.883, No 6.600: placed students 1.283 CGPA points adhigam.' } },
];

/* ---------- Try it yourself ---------- */
const PY_MARKS = `marks = pd.DataFrame({"Name": ["Asha", "Bala", "Charu", "Dinesh", "Ezhil"],
                      "Maths": [78, None, 91, 45, 82],
                      "Python": [85, 64, None, 70, 88]})`;
const PY_SMALL = "pd.DataFrame({'Name': ['p', 'q', 'r', 's'], 'Dept': ['CSE', 'ECE', 'CSE', 'ECE'], 'CGPA': [9.0, 6.0, 8.0, 7.0], 'Internship': ['Yes', 'No', 'No', 'Yes'], 'Backlogs': [0, 1, 0, 2], 'Placed': ['Yes', 'No', 'Yes', 'No']})";
const TRYIT = [
  { label: 'Basic', title: 'Build a DataFrame from two lists', story: 'A teacher has the names and marks of her students in two Python lists and wants them as one table.',
    task: 'Complete <code>make_table(names, marks)</code> so it returns a DataFrame with the columns <b>Name</b> and <b>Marks</b> (one row per student). The checks call it with other lists too.',
    starter: `import pandas as pd

def make_table(names, marks):
    # build and return a DataFrame with columns "Name" and "Marks"
    return None

t = make_table(["Asha", "Bala", "Charu"], [78, 64, 91])
print(t)`, input: '',
    tests: [['returns a DataFrame', "isinstance(make_table(['a'], [1]), pd.DataFrame)"], ['the columns are Name and Marks', "isinstance(make_table(['a', 'b'], [1, 2]), pd.DataFrame) and list(make_table(['a', 'b'], [1, 2]).columns) == ['Name', 'Marks']"], ['4 students give shape (4, 2)', "isinstance(make_table(list('wxyz'), [1, 2, 3, 4]), pd.DataFrame) and make_table(list('wxyz'), [1, 2, 3, 4]).shape == (4, 2)"], ['the Marks column holds the numbers', "isinstance(make_table(['a', 'b'], [3, 7]), pd.DataFrame) and make_table(['a', 'b'], [3, 7])['Marks'].sum() == 10"]],
    hint: 'return pd.DataFrame({"Name": names, "Marks": marks}): each key becomes a column.',
    sol: `import pandas as pd

def make_table(names, marks):
    return pd.DataFrame({"Name": names, "Marks": marks})

t = make_table(["Asha", "Bala", "Charu"], [78, 64, 91])
print(t)
print(t.shape)`,
    tg: { story: 'Oru teacher-kitta students names-um marks-um rendu Python lists-la irukku; adha oru table-aa venum.', task: '<code>make_table(names, marks)</code>-a complete pannunga: <b>Name</b>, <b>Marks</b> columns irukura DataFrame return pannanum (student-ku oru row). Checks vera lists-oda-um call pannum.', plan: 'Dictionary pannunga: "Name" → names, "Marks" → marks → pd.DataFrame(adha) → return.', hint: 'return pd.DataFrame({"Name": names, "Marks": marks}): ovvoru key-um oru column aagum.' } },

  { label: 'Basic', title: 'Mean, median and mode without pandas', story: 'In the exam you have no computer. Writing the three "typical values" in plain Python makes sure you really know the rules.',
    task: 'Complete <code>stats(values)</code> so it returns a tuple <code>(mean, median, mode)</code> using only plain Python. Median: sort, middle value, average of the two middle values when the count is even. Mode: the most frequent value; on a tie take the <b>smallest</b>.',
    starter: `def stats(values):
    # mean = sum / count
    # median = middle of the sorted list (average the two middle values if the count is even)
    # mode = most frequent value (smallest one on a tie)
    return (0, 0, 0)

print(stats([4, 8, 6, 5, 7]))`, input: '',
    tests: [['stats([4, 8, 6, 5, 7]) → mean 6, median 6', "isinstance(stats([4, 8, 6, 5, 7]), tuple) and abs(stats([4, 8, 6, 5, 7])[0] - 6) < 1e-9 and stats([4, 8, 6, 5, 7])[1] == 6"], ['even count: median of [7, 3, 9, 5, 11, 4] is 6', "isinstance(stats([7, 3, 9, 5, 11, 4]), tuple) and stats([7, 3, 9, 5, 11, 4])[1] == 6"], ['stats([1, 2, 2, 3, 10]) == (3.6, 2, 2)', "isinstance(stats([1, 2, 2, 3, 10]), tuple) and abs(stats([1, 2, 2, 3, 10])[0] - 3.6) < 1e-9 and stats([1, 2, 2, 3, 10])[1:] == (2, 2)"], ['a tie in the mode gives the smallest: [5, 1, 5, 1, 3] → 1', "isinstance(stats([5, 1, 5, 1, 3]), tuple) and stats([5, 1, 5, 1, 3])[2] == 1"]],
    hint: 's = sorted(values); n = len(s); median = s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2; mode = max(sorted(set(values)), key=values.count) — max keeps the first of equal counts, and the set is sorted, so ties go to the smallest.',
    sol: `def stats(values):
    n = len(values)
    mean = sum(values) / n
    s = sorted(values)
    if n % 2 == 1:
        median = s[n // 2]
    else:
        median = (s[n // 2 - 1] + s[n // 2]) / 2
    mode = max(sorted(set(values)), key=values.count)
    return (mean, median, mode)

print(stats([4, 8, 6, 5, 7]))`,
    tg: { story: 'Exam-la computer illa. Moonu "typical values"-a plain Python-la ezhudhunaa rules nijamaave theriyum.', task: '<code>stats(values)</code>-a complete pannunga: plain Python mattum vechu <code>(mean, median, mode)</code> tuple return pannanum. Median: sort, nadu value, count even-na nadu rendu average. Mode: adhigama vara value; tie-na <b>chinnadhu</b>.', plan: 'mean = sum / len → sorted list → n odd-a even-a paarthu median → set-a sort panni count adhigam irukuradha max-aal edunga → tuple return.', hint: 's = sorted(values); median n odd-na s[n // 2], even-na nadu rendu average; mode = max(sorted(set(values)), key=values.count) — max equal counts-la first-a vechukkum, set sorted, so tie chinnadhukku pogum.' } },

  { label: 'Basic', title: 'Filter and count the register', story: 'The HOD keeps asking "how many students have at least …?" with a different column and number each time.',
    task: 'Complete <code>count_at_least(df, col, cut)</code> (number of rows with <code>df[col] >= cut</code>) and <code>names_at_least(df, col, cut)</code> (their names as a list, in table order). The register <code>place</code> is loaded for you.',
    table: plTable(),
    starter: `import io
import pandas as pd

${PY_PLACE_DF}

def count_at_least(df, col, cut):
    # build a boolean mask df[col] >= cut and count the True values
    return 0

def names_at_least(df, col, cut):
    # keep the rows that pass and return their Name column as a list
    return []

print(count_at_least(place, "CGPA", 7.5))
print(names_at_least(place, "CGPA", 8.5))`, input: '',
    tests: [['CGPA ≥ 7.5 → 5 students', "count_at_least(place, 'CGPA', 7.5) == 5"], ['CGPA ≥ 8 → 3 students', "count_at_least(place, 'CGPA', 8) == 3"], ['works on another column: Backlogs ≥ 1 → 4', "count_at_least(place, 'Backlogs', 1) == 4"], ['names with CGPA ≥ 8.5 are Asha and Ezhil', "names_at_least(place, 'CGPA', 8.5) == ['Asha', 'Ezhil']"], ['prints 5', /(^|\n)5(\n|$)/]],
    hint: 'mask = df[col] >= cut; return int(mask.sum()) — True counts as 1. For the names: list(df[mask]["Name"]).',
    sol: `import io
import pandas as pd

${PY_PLACE_DF}

def count_at_least(df, col, cut):
    mask = df[col] >= cut
    return int(mask.sum())

def names_at_least(df, col, cut):
    return list(df[df[col] >= cut]["Name"])

print(count_at_least(place, "CGPA", 7.5))
print(names_at_least(place, "CGPA", 8.5))`,
    tg: { story: 'HOD ovvoru thadavaiyum vera column, vera number-oda "kammiyaa … irukura students evlo?" nu kettukitte irukaanga.', task: '<code>count_at_least(df, col, cut)</code> (<code>df[col] >= cut</code> irukura rows ennikkai), <code>names_at_least(df, col, cut)</code> (avanga names list-aa, table order-la) — rendaiyum complete pannunga. Register <code>place</code> load aagi irukku.', plan: 'mask = df[col] >= cut → count-ku mask.sum() → names-ku df[mask]["Name"]-a list aakkunga.', hint: 'mask = df[col] >= cut; return int(mask.sum()) — True = 1. Names-ku: list(df[mask]["Name"]).' } },

  { label: 'Challenge', title: 'Class proportions and entropy with value_counts', story: 'Topic 12 needs the entropy of the class column of many tables. Two pandas lines can give it for any table.',
    task: 'Complete <code>proportions(col)</code> (a dict value → share, from <code>value_counts(normalize=True)</code>) and <code>entropy(col)</code> (−Σ p log₂ p, in bits). <code>col</code> is a pandas Series. The checks use other columns too.',
    starter: `import math
import pandas as pd

def proportions(col):
    # value_counts(normalize=True), turned into a dict
    return {}

def entropy(col):
    # - sum of p * log2(p) over the proportions
    return 0

play = pd.Series(["No", "No", "Yes", "Yes", "Yes", "No", "Yes",
                  "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"])
print(proportions(play))
print(round(entropy(play), 4))`, input: '',
    tests: [['proportions of Play: Yes 9/14', "isinstance(proportions(play), dict) and abs(proportions(play).get('Yes', 0) - 9 / 14) < 1e-9"], ['proportions of another column', "isinstance(proportions(pd.Series(['x', 'y', 'y', 'y'])), dict) and abs(proportions(pd.Series(['x', 'y', 'y', 'y'])).get('y', 0) - 0.75) < 1e-9"], ['entropy of Play is 0.9403', 'abs(entropy(play) - 0.9403) < 0.0001'], ['entropy of 4 different values is 2 bits', "abs(entropy(pd.Series(['a', 'b', 'c', 'd'])) - 2) < 1e-9"], ['prints 0.9403', /0\.9403/]],
    hint: 'p = col.value_counts(normalize=True); return p.to_dict(). Entropy: loop over p (or p.values) and subtract p * math.log2(p).',
    sol: `import math
import pandas as pd

def proportions(col):
    return col.value_counts(normalize=True).to_dict()

def entropy(col):
    e = 0
    for p in col.value_counts(normalize=True):
        e = e - p * math.log2(p)
    return e

play = pd.Series(["No", "No", "Yes", "Yes", "Yes", "No", "Yes",
                  "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"])
print(proportions(play))
print(round(entropy(play), 4))`,
    tg: { story: 'Topic 12-ku pala tables-oda class column entropy venum. Rendu pandas lines endha table-kkum adha kudukkum.', task: '<code>proportions(col)</code> (<code>value_counts(normalize=True)</code>-la irundhu value → share dict), <code>entropy(col)</code> (−Σ p log₂ p, bits-la) — rendaiyum complete pannunga. <code>col</code> oru pandas Series. Checks vera columns-um use pannum.', plan: 'value_counts(normalize=True) → to_dict() → entropy-ku proportions mela loop, e = e − p·log₂ p.', hint: 'p = col.value_counts(normalize=True); return p.to_dict(). Entropy: p mela loop panni p * math.log2(p)-a kazhiyunga.' } },

  { label: 'Challenge', title: 'The branch table of a decision tree', story: 'For every attribute, a decision tree needs to know how many Yes and No examples fall under each value. That is a crosstab.',
    task: 'Complete <code>branch_table(df, attr)</code> so it returns a dict <b>value → [number of Yes, number of No]</b> for the column <code>attr</code> against the class column <b>Play</b>. Use <code>pd.crosstab</code> (or groupby). A value that never has one of the classes must still get a 0.',
    table: ptTable(),
    starter: `import pandas as pd

${PY_PLAY}

def branch_table(df, attr):
    # ct = pd.crosstab(df[attr], df["Play"])
    # for every value: [count of Yes, count of No]
    return {}

print(branch_table(play, "Outlook"))`, input: '',
    tests: [['Outlook → Overcast [4, 0], Rain [3, 2], Sunny [2, 3]', "branch_table(play, 'Outlook') == {'Overcast': [4, 0], 'Rain': [3, 2], 'Sunny': [2, 3]}"], ['Wind → Strong [3, 3], Weak [6, 2]', "branch_table(play, 'Wind') == {'Strong': [3, 3], 'Weak': [6, 2]}"], ['Humidity → High [3, 4]', "isinstance(branch_table(play, 'Humidity'), dict) and branch_table(play, 'Humidity').get('High') == [3, 4]"], ['a pure table still has the 0: all-Yes subset', "branch_table(play[play['Outlook'] == 'Overcast'], 'Wind') == {'Strong': [2, 0], 'Weak': [2, 0]}"]],
    hint: 'ct = pd.crosstab(df[attr], df["Play"]); for value in ct.index: row = ct.loc[value]; out[value] = [int(row.get("Yes", 0)), int(row.get("No", 0))]. row.get gives 0 when a class column is missing.',
    sol: `import pandas as pd

${PY_PLAY}

def branch_table(df, attr):
    ct = pd.crosstab(df[attr], df["Play"])
    out = {}
    for value in ct.index:
        row = ct.loc[value]
        out[value] = [int(row.get("Yes", 0)), int(row.get("No", 0))]
    return out

print(branch_table(play, "Outlook"))`,
    tg: { story: 'Ovvoru attribute-kkum, ovvoru value-kku keezha evlo Yes, No examples vizhudhu nu decision tree-ku theriyanum. Adhu dhaan crosstab.', task: '<code>branch_table(df, attr)</code>-a complete pannunga: <code>attr</code> column-ku class column <b>Play</b>-oda <b>value → [Yes ennikkai, No ennikkai]</b> dict return pannanum. <code>pd.crosstab</code> (illa groupby) use pannunga. Oru class varave varaadha value-kkum 0 venum.', plan: 'pd.crosstab(df[attr], df["Play"]) → ct.index mela loop → ovvoru row-layum .get("Yes", 0), .get("No", 0) → int aakki list → dict.', hint: 'ct = pd.crosstab(df[attr], df["Play"]); value-ku row = ct.loc[value]; out[value] = [int(row.get("Yes", 0)), int(row.get("No", 0))]. Class column illaatti row.get 0 kudukkum.' } },

  { label: 'Real-world', title: 'Clean the marks sheet', story: 'The exam cell sends a marks sheet with holes: Bala\'s Maths and Charu\'s Python marks are missing. The principal wants a ranked list today.',
    task: 'Complete <code>clean(df)</code>: fill the missing <b>Maths</b> and <b>Python</b> marks with that column\'s mean, add a column <b>Total</b> = Maths + Python, and return the table sorted by Total, highest first. The checks also try another small table.',
    table: mkTable(MK_ROWS),
    starter: `import pandas as pd

${PY_MARKS}

def clean(df):
    # 1. fill NaN in Maths and Python with the mean of that column (assign it back!)
    # 2. add Total = Maths + Python
    # 3. sort by Total, highest first, and return
    return df

print(clean(marks))`, input: '',
    tests: [['no missing Maths left', "clean(marks.copy())['Maths'].isna().sum() == 0"], ['Bala\'s Maths becomes the mean 74.0', "'Total' in clean(marks.copy()).columns and abs(float(clean(marks.copy()).set_index('Name').loc['Bala', 'Maths']) - 74) < 1e-9"], ['Ezhil (170) is first', "'Total' in clean(marks.copy()).columns and clean(marks.copy()).iloc[0]['Name'] == 'Ezhil'"], ['works on another table', "list(clean(pd.DataFrame({'Name': ['a', 'b'], 'Maths': [10, None], 'Python': [1, 2]}))['Total']) == [12.0, 11.0]"]],
    hint: 'for col in ["Maths", "Python"]: df[col] = df[col].fillna(df[col].mean()). Then df["Total"] = df["Maths"] + df["Python"] and return df.sort_values("Total", ascending=False).',
    sol: `import pandas as pd

${PY_MARKS}

def clean(df):
    for col in ["Maths", "Python"]:
        df[col] = df[col].fillna(df[col].mean())
    df["Total"] = df["Maths"] + df["Python"]
    return df.sort_values("Total", ascending=False)

print(clean(marks))`,
    tg: { story: 'Exam cell ottai irukura marks sheet anuppudhu: Bala Maths, Charu Python marks missing. Principal-ku indru rank list venum.', task: '<code>clean(df)</code>-a complete pannunga: missing <b>Maths</b>, <b>Python</b> marks-a andha column mean-aal fill panni, <b>Total</b> = Maths + Python column serthu, Total-aal (periyadhu modhalla) sort panna table return pannanum. Checks innoru chinna table-um try pannum.', plan: 'Rendu columns mela loop: fillna(mean) thirumba assign → Total column → sort_values("Total", ascending=False) → return.', hint: 'for col in ["Maths", "Python"]: df[col] = df[col].fillna(df[col].mean()). Appuram df["Total"] = df["Maths"] + df["Python"], return df.sort_values("Total", ascending=False).' } },

  { label: 'Project', title: 'Placement report: the whole topic in one program', story: 'Put the topic together into the report Mrs. Kavitha sends to the HOD every year: load the register, count, compute shares and group means, the entropy of the class column, encode X and y, and draw the two key plots.',
    task: 'Complete <code>report(df)</code> so it returns a dict with keys <b>n</b> (rows), <b>share</b> (proportion placed), <b>mean_yes</b> / <b>mean_no</b> (mean CGPA of each group), <b>entropy</b> (of the Placed column, bits) and <b>x_shape</b> (shape of X: CGPA, Backlogs, Internship mapped to 0/1, plus one-hot Dept columns). Then the program prints the report and draws a bar chart and a scatter. The checks also try a 4-student table.',
    table: plTable(),
    starter: `import io
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

${PY_PLACE_DF}

def report(df):
    n = len(df)
    # share: value_counts(normalize=True) of Placed, the "Yes" entry
    # mean_yes, mean_no: groupby("Placed")["CGPA"].mean()
    # entropy: -(p * np.log2(p)).sum()
    # x_shape: X = CGPA, Backlogs, Internship (No 0 / Yes 1), get_dummies of Dept
    return {"n": n}

r = report(place)
for key, value in r.items():
    print(key, "=", value)`, input: '',
    tests: [['n and share for the register', "isinstance(report(place), dict) and report(place).get('n') == 10 and abs(report(place).get('share', -1) - 0.6) < 1e-9"], ['group means 7.8833 and 6.6', "abs(report(place).get('mean_yes', 0) - 7.883333) < 1e-4 and abs(report(place).get('mean_no', 0) - 6.6) < 1e-9"], ['entropy 0.971', "abs(report(place).get('entropy', 0) - 0.970951) < 1e-4"], ['X has shape (10, 7)', "tuple(report(place).get('x_shape', ())) == (10, 7)"], ['works on another table (4 students)', `report(${PY_SMALL}).get('share') == 0.5 and abs(report(${PY_SMALL}).get('mean_yes', 0) - 8.5) < 1e-9 and abs(report(${PY_SMALL}).get('entropy', 0) - 1) < 1e-9 and tuple(report(${PY_SMALL}).get('x_shape', ())) == (4, 5)`], ['prints the share', /share\s*=\s*0\.6/]],
    hint: 'p = df["Placed"].value_counts(normalize=True); share = float(p.get("Yes", 0)); m = df.groupby("Placed")["CGPA"].mean(); entropy = float(-(p * np.log2(p)).sum()); X = pd.concat([df[["CGPA", "Backlogs"]], df["Internship"].map({"No": 0, "Yes": 1}), pd.get_dummies(df["Dept"], prefix="Dept", dtype=int)], axis=1).',
    sol: `import io
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

${PY_PLACE_DF}

def report(df):
    n = len(df)
    p = df["Placed"].value_counts(normalize=True)
    share = float(p.get("Yes", 0))
    m = df.groupby("Placed")["CGPA"].mean()
    entropy = float(-(p * np.log2(p)).sum())
    X = pd.concat([df[["CGPA", "Backlogs"]],
                   df["Internship"].map({"No": 0, "Yes": 1}),
                   pd.get_dummies(df["Dept"], prefix="Dept", dtype=int)], axis=1)
    return {"n": n, "share": share, "mean_yes": float(m.get("Yes", 0)),
            "mean_no": float(m.get("No", 0)), "entropy": entropy, "x_shape": X.shape}

r = report(place)
for key, value in r.items():
    print(key, "=", value)
print(pd.crosstab(place["Dept"], place["Placed"]))

fig, ax = plt.subplots(1, 2, figsize=(10, 4))
counts = place["Placed"].value_counts()
ax[0].bar(counts.index, counts.values, color=["green", "red"])
ax[0].set_title("Placed: class counts")
for cls, colour in [("Yes", "green"), ("No", "red")]:
    part = place[place["Placed"] == cls]
    ax[1].scatter(part["CGPA"], part["Backlogs"], c=colour, label=cls)
ax[1].set_xlabel("CGPA")
ax[1].set_ylabel("Backlogs")
ax[1].legend(title="Placed")
plt.show()`,
    tg: { story: 'Topic-a ondraa serthu Mrs. Kavitha ovvoru varushamum HOD-ku anuppura report pannunga: register load, count, shares, group means, class column entropy, X, y encode, rendu mukkiyamaana plots.', task: '<code>report(df)</code>-a complete pannunga: <b>n</b> (rows), <b>share</b> (placed proportion), <b>mean_yes</b> / <b>mean_no</b> (ovvoru group mean CGPA), <b>entropy</b> (Placed column, bits), <b>x_shape</b> (X shape: CGPA, Backlogs, Internship 0/1-aa, one-hot Dept columns) keys irukura dict return pannanum. Appuram program report print panni, bar chart, scatter varaiyum. Checks 4-student table-um try pannum.', plan: '(1) value_counts(normalize=True) → share, entropy. (2) groupby("Placed")["CGPA"].mean() → rendu means (.get use pannunga). (3) map + get_dummies + concat → X.shape. (4) dict return. (5) bar + scatter + plt.show().', hint: 'p = df["Placed"].value_counts(normalize=True); share = float(p.get("Yes", 0)); m = groupby mean; entropy = float(-(p * np.log2(p)).sum()); X = pd.concat([CGPA, Backlogs, Internship map, get_dummies(Dept, dtype=int)], axis=1).' } },

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'Section averages that are too low',
    story: 'The exam cell sends the Maths marks of sections A and B. Bala, Gokul and Hari were absent, so their marks are blank (NaN). Mrs. Kavitha wants the average mark of the students who wrote the exam, for each section. Section A has three marks, 78, 91 and 65, so its average must be 78.0; section B must be 76.0. Run the code: section B comes out as 38.0, lower than every mark that was written in it.',
    task: 'Make <code>section_means(df)</code> correct: it returns a dict section → average Maths mark of the students who wrote the exam. Change only the line that is wrong.',
    starter: `import pandas as pd

def section_means(df):
    df = df.fillna(0)
    m = df.groupby("Section")["Maths"].mean()
    return m.to_dict()

marks = pd.DataFrame({
    "Name": ["Asha", "Bala", "Charu", "Dinesh",
             "Ezhil", "Farah", "Gokul", "Hari"],
    "Section": ["A", "A", "A", "A", "B", "B", "B", "B"],
    "Maths": [78, None, 91, 65, 82, 70, None, None]})
for s, avg in section_means(marks).items():
    print("Section", s, "average:", round(avg, 2))`, input: '',
    tests: [['the register: section A 78.0, section B 76.0', "(lambda r: isinstance(r, dict) and abs(r.get('A', -1) - 78) < 1e-9 and abs(r.get('B', -1) - 76) < 1e-9)(section_means(marks))"],
      ['other numbers: X [50, blank, 70] → 60.0, Y [90, blank] → 90.0', "(lambda r: isinstance(r, dict) and abs(r.get('X', -1) - 60) < 1e-9 and abs(r.get('Y', -1) - 90) < 1e-9)(section_means(pd.DataFrame({'Section': ['X', 'X', 'X', 'Y', 'Y'], 'Maths': [50, None, 70, 90, None]})))"],
      ['an absent student never changes the average', "(lambda a, b: isinstance(a, dict) and isinstance(b, dict) and abs(a.get('P', -1) - b.get('P', -2)) < 1e-9)(section_means(pd.DataFrame({'Section': ['P', 'P'], 'Maths': [60, 80]})), section_means(pd.DataFrame({'Section': ['P', 'P', 'P'], 'Maths': [60, 80, None]})))"]],
    hint: 'Who should count in a section average? Only the students who wrote the exam. <code>mean()</code> skips NaN by itself, so do not turn the blanks into 0: remove <code>df = df.fillna(0)</code>.',
    sol: `import pandas as pd

def section_means(df):
    m = df.groupby("Section")["Maths"].mean()     # skips NaN
    return m.to_dict()

marks = pd.DataFrame({
    "Name": ["Asha", "Bala", "Charu", "Dinesh",
             "Ezhil", "Farah", "Gokul", "Hari"],
    "Section": ["A", "A", "A", "A", "B", "B", "B", "B"],
    "Maths": [78, None, 91, 65, 82, 70, None, None]})
for s, avg in section_means(marks).items():
    print("Section", s, "average:", round(avg, 2))`,
    why: 'The line <code>df = df.fillna(0)</code> turned the 3 absent students into students who wrote the exam and scored <b>0</b>. Section B then had 4 marks (82, 70, 0, 0) instead of 2, and its average fell from 76.0 to 38.0. The pandas <code>mean()</code> already <b>skips NaN</b>, so these blanks needed no filling. In ML, a blank filled with 0 becomes a fake value that the model learns from, as if some students really scored 0. <b>Rule:</b> a missing value is not a zero. First decide what a blank means (absent, not entered yet, or a real 0), then drop it, fill it with the mean or median, or keep it as NaN.',
    tg: { story: 'Exam cell sections A, B-oda Maths marks anuppudhu. Bala, Gokul, Hari exam-ku varala, so avanga marks blank (NaN). Mrs. Kavitha-ku ovvoru section-layum exam ezhudhuna students-oda average mark venum. Section A-la 78, 91, 65 nu moonu marks, so average 78.0 varanum; section B 76.0 varanum. Code-a run pannunga: section B average 38.0 nu varudhu, adhula ezhudhuna ella marks-a vida-um kammi.',
      task: '<code>section_means(df)</code>-a sariyaakkunga: section → exam ezhudhuna students-oda average Maths mark dict return pannanum. Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → section B 38.0, aana adhula marks 82, 70 nu paarunga → groupby-ku munnaadi blank marks-ku enna aagudhu nu paarunga → andha line-a sari pannunga (illa eduthudunga).',
      hint: 'Section average-la yaaru count aaganum? Exam ezhudhunavanga mattum dhaan. <code>mean()</code> NaN-a thaane skip pannum, so blanks-a 0 aakkaadheenga: <code>df = df.fillna(0)</code>-a eduthudunga.',
      why: '<code>df = df.fillna(0)</code> line varaadha 3 students-a exam ezhudhi <b>0</b> vaangunavanga-aa maathiduchu. Section B-la 2 marks-ku badhila 4 marks (82, 70, 0, 0) aachu, average 76.0-la irundhu 38.0-ku vizhundhuchu. pandas <code>mean()</code> already <b>NaN-a skip</b> pannum, so indha blanks-a fill panna theva-ye illa. ML-la 0-aal fill panna blank oru fake value aagum, model adhula irundhu kathukkum, sila students nijamaave 0 vaangunaanga nu. <b>Rule:</b> missing value zero illa. Modhalla blank-ku enna artham nu mudivu pannunga (varala, innum enter aagala, illa nijamaana 0), appuram drop pannunga, mean illa median-aal fill pannunga, illa NaN-aave vechukonga.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /\w+\[\s*["'][^"']+["']\s*,\s*["'][^"']+["']\s*\]/, err: /KeyError/, en: 'To select several columns, pass a <b>list</b>: <code>df[["Name", "CGPA"]]</code> (double brackets). <code>df["Name", "CGPA"]</code> looks for one column with that two-part name.', tg: 'Pala columns edukka <b>list</b> kudunga: <code>df[["Name", "CGPA"]]</code> (double brackets). <code>df["Name", "CGPA"]</code> andha rendu-part peru irukura oru column-a thedum.' },
  { err: /truth value of a Series is ambiguous/, en: 'Use <code>&amp;</code> (and), <code>|</code> (or), <code>~</code> (not) between column tests, and put each test in brackets: <code>df[(df["CGPA"] >= 7.5) &amp; (df["Internship"] == "Yes")]</code>. Python\'s <code>and</code> / <code>or</code> do not work on whole columns.', tg: 'Column tests naduvula <code>&amp;</code> (and), <code>|</code> (or), <code>~</code> (not) use panni, ovvoru test-ayum brackets-la podunga: <code>df[(df["CGPA"] >= 7.5) &amp; (df["Internship"] == "Yes")]</code>. Python <code>and</code> / <code>or</code> mottha columns-la vela seiyyaadhu.' },
  { code: /^\s*\w+\[[^\]]+\]\.fillna\(/m, en: '<code>fillna</code> returns a new column; on its own line the result is thrown away. Write <code>df["Maths"] = df["Maths"].fillna(value)</code>.', tg: '<code>fillna</code> pudhu column return pannum; thaniya oru line-la ezhudhunaa result veenaa pogum. <code>df["Maths"] = df["Maths"].fillna(value)</code> nu ezhudhunga.' },
  { code: /np\.(std|var)\s*\(/, en: '<code>np.std</code> / <code>np.var</code> divide by <b>n</b>; pandas <code>.std()</code> / <code>.var()</code> and <code>describe()</code> divide by <b>n − 1</b>. If the check expects the pandas value, use <code>series.std()</code> or <code>np.std(x, ddof=1)</code>.', tg: '<code>np.std</code> / <code>np.var</code> <b>n</b>-aal divide; pandas <code>.std()</code> / <code>.var()</code>, <code>describe()</code> <b>n − 1</b>-aal divide. Check pandas value edhirpaarththaa <code>series.std()</code> illa <code>np.std(x, ddof=1)</code> use pannunga.' },
  { err: /IndexError|out-of-bounds|cannot do (positional|slice) indexing|positional indexing/, en: '<b>loc</b> takes labels (row index, column names); <b>iloc</b> takes integer positions. <code>df.iloc[2, "CGPA"]</code> mixes them: use <code>df.loc[2, "CGPA"]</code> or <code>df.iloc[2, 2]</code>.', tg: '<b>loc</b> labels edukkum (row index, column names); <b>iloc</b> integer positions edukkum. <code>df.iloc[2, "CGPA"]</code> rendaiyum kalakkudhu: <code>df.loc[2, "CGPA"]</code> illa <code>df.iloc[2, 2]</code> use pannunga.' },
  { code: /groupby\([^)]*\)\s*\.\s*mean\s*\(/, err: /TypeError|could not convert|agg function failed|not supported/, en: 'You averaged <b>every</b> column of each group, including text columns. Pick the number column first: <code>df.groupby("Placed")["CGPA"].mean()</code>.', tg: 'Ovvoru group-oda <b>ella</b> columns-ayum, text columns serthu, average pannureenga. Modhalla number column edunga: <code>df.groupby("Placed")["CGPA"].mean()</code>.' },
  { code: /plt\.show\s*$/m, en: '<code>plt.show</code> without brackets only names the function; write <code>plt.show()</code> to draw the picture.', tg: 'Brackets illaadha <code>plt.show</code> function peru mattum; picture varaiya <code>plt.show()</code> ezhudhunga.' },
  { code: /value_counts\(\s*\)/, no: /normalize\s*=\s*True|\/\s*len\(|\/\s*n\b|sum\(\)/, err: /^$/, en: 'Proportions are counts divided by the number of rows. Use <code>value_counts(normalize=True)</code> (or divide the counts by <code>len(col)</code>) before using p in entropy or Gini.', tg: 'Proportions = counts ÷ rows ennikkai. Entropy illa Gini-la p use panradhukku munnaadi <code>value_counts(normalize=True)</code> use pannunga (illa counts-a <code>len(col)</code>-aal divide pannunga).' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'What is a pandas DataFrame? How is it different from a Series?', co: '—', k: 'K1',
      a: 'A <b>DataFrame</b> is a two-dimensional labelled table: rows (with an index) × named columns, each column with its own dtype. A <b>Series</b> is one labelled column (one-dimensional). Selecting one column of a DataFrame, <code>df["CGPA"]</code>, gives a Series.',
      tg: { q: 'pandas DataFrame enna? Series-la irundhu epdi vera?', a: 'DataFrame = 2-D table (rows × named columns, ovvoru column-kkum thani dtype). Series = oru column (1-D). df["CGPA"] oru Series kudukkum nu example-oda ezhudhunga.' } },
    { q: 'What does <code>df.shape</code> return? Give it for the Play Tennis table.', co: '—', k: 'K1',
      a: 'A tuple (number of rows, number of columns). Play Tennis has 14 days and 5 columns (Outlook, Temp, Humidity, Wind, Play): <b>(14, 5)</b>.',
      tg: { q: 'df.shape enna return pannum? Play Tennis table-ku sollunga.', a: '(rows, columns) tuple. Play Tennis: 14 days, 5 columns → (14, 5).' } },
    { q: 'Distinguish <code>loc</code> and <code>iloc</code> with an example.', co: '—', k: 'K2',
      a: '<code>loc</code> selects by <b>labels</b> (index labels, column names) and its slices include the end: <code>df.loc[1:3, "Name"]</code> → 3 rows. <code>iloc</code> selects by <b>integer positions</b> and excludes the end like Python: <code>df.iloc[1:3, 0]</code> → 2 rows.',
      tg: { q: 'loc, iloc vidhyaasam example-oda.', a: 'loc = labels, end serthu (loc[1:3] → 3 rows); iloc = positions, end illaama (iloc[1:3] → 2 rows).' } },
    { q: 'What is boolean indexing? Write the pandas line to keep students with CGPA ≥ 7.5 and an internship.', co: '—', k: 'K2',
      a: 'A comparison on a column gives a True/False mask, one value per row; <code>df[mask]</code> keeps the True rows. <code>df[(df["CGPA"] >= 7.5) &amp; (df["Internship"] == "Yes")]</code>: brackets around each test, <code>&amp;</code> for "and". On the register this keeps 4 rows.',
      tg: { q: 'Boolean indexing enna? CGPA ≥ 7.5, internship irukura students-a vechukka pandas line ezhudhunga.', a: 'Mask = row-ku True/False; df[mask] True rows-a vechukkum. Line-la ovvoru test brackets-la, & use; 4 rows varum.' } },
    { q: 'What does <code>value_counts(normalize=True)</code> give? Why is it useful for decision trees?', co: '—', k: 'K2',
      a: 'The proportion of each value, p<sub>i</sub> = n<sub>i</sub> / n (they add up to 1). For Play Tennis: Yes 0.643, No 0.357. These p<sub>i</sub> are the input of entropy −Σ p<sub>i</sub> log₂ p<sub>i</sub> and Gini 1 − Σ p<sub>i</sub>².',
      tg: { q: 'value_counts(normalize=True) enna kudukkum? Decision trees-ku yen useful?', a: 'Ovvoru value proportion p_i = n_i / n. Play Tennis 0.643 / 0.357. Idhu dhaan entropy, Gini-oda input.' } },
    { q: 'Explain <code>groupby</code> with an example.', co: '—', k: 'K2',
      a: 'groupby splits the rows into groups by the values of a column, applies a summary to each group and combines the results ("split–apply–combine"). <code>df.groupby("Placed")["CGPA"].mean()</code> → No 6.600, Yes 7.883.',
      tg: { q: 'groupby-a example-oda explain pannunga.', a: 'Split–apply–combine: column value-aal groups, ovvonnukkum summary. groupby("Placed")["CGPA"].mean() → 6.600, 7.883.' } },
    { q: 'What is a crosstab? Give the crosstab of Outlook and Play.', co: '—', k: 'K2',
      a: 'A count table of the values of one column against another. <code>pd.crosstab(df["Outlook"], df["Play"])</code> (columns No, Yes): Overcast [0, 4], Rain [2, 3], Sunny [3, 2]. Each row is one branch with its class counts, the table needed for entropy and gain.',
      tg: { q: 'Crosstab enna? Outlook × Play crosstab kudunga.', a: 'Oru column values × innoru column count table. Overcast [0, 4], Rain [2, 3], Sunny [3, 2] (No, Yes). Ovvoru row-um oru branch.' } },
    { q: 'Name two ways of handling missing values in pandas. When would you use each?', co: '—', k: 'K2',
      a: '<code>dropna()</code> removes rows with a missing value: fine when few rows are affected and data is plentiful. <code>fillna(v)</code> replaces the missing value: mean or median for numbers (median if outliers), mode for categories; use it when dropping would lose too much data. Find them first with <code>isna().sum()</code>.',
      tg: { q: 'Missing values-a handle panna rendu vazhi. Eppo edhu?', a: 'dropna (konjam rows-na), fillna (mean/median/mode, data waste aagaama). Modhalla isna().sum().' } },
    { q: 'Why is one-hot encoding preferred to numbering categories 0, 1, 2, …?', co: '—', k: 'K2',
      a: 'Numbers imply an order and distances that do not exist (MECH = 3 is not "three times" CSE = 1). One-hot encoding creates one 0/1 column per category, so no false order is introduced. <code>pd.get_dummies(df["Dept"], dtype=int)</code>.',
      tg: { q: '0, 1, 2 numbering-a vida one-hot yen nalladhu?', a: 'Numbers illaadha order-um distance-um kaattum. One-hot ovvoru category-kkum 0/1 column, poi order illa.' } },
    { q: 'What are X and y in a dataset? Write the pandas lines to obtain them.', co: '—', k: 'K1',
      a: '<b>X</b> = the feature table (inputs), <b>y</b> = the target column (the answer to predict). <code>X = df.drop(columns=["Name", "Placed"])</code>, <code>y = df["Placed"]</code>. Shapes: X (n, d), y (n,).',
      tg: { q: 'Dataset-la X, y enna? pandas lines ezhudhunga.', a: 'X = features, y = target. df.drop(columns=...) → X, df["Placed"] → y.' } },
    { q: 'Define mean, median and mode.', co: '—', k: 'K1',
      a: 'Mean x̄ = Σx<sub>i</sub> / n. Median = middle value of the sorted data (average of the two middle values when n is even). Mode = the most frequent value. CGPA of the register: mean 7.37, median 7.35; mode of Backlogs 0.',
      tg: { q: 'Mean, median, mode define pannunga.', a: 'Mean = sum / n; median = sorted nadu value; mode = adhigama varradhu. Register example sollunga.' } },
    { q: 'Find the median of 7, 3, 9, 5, 11, 4.', co: '—', k: 'K3',
      a: 'Sorted: 3, 4, 5, 7, 9, 11. n = 6 (even), so median = (5 + 7) / 2 = <b>6</b>. <span class="mk">1 mark sort, 1 mark answer</span>',
      tg: { q: '7, 3, 9, 5, 11, 4-oda median.', a: 'Sort panni nadu rendu (5, 7) average = 6.' } },
    { q: 'Distinguish population variance and sample variance.', co: '—', k: 'K2',
      a: 'Population σ² = Σ(x<sub>i</sub> − μ)² / n (all values known). Sample s² = Σ(x<sub>i</sub> − x̄)² / (n − 1): dividing by n − 1 corrects the underestimate caused by using the sample mean. pandas <code>.var()</code> uses n − 1; numpy <code>np.var</code> uses n.',
      tg: { q: 'Population variance, sample variance vidhyaasam.', a: 'σ² ÷ n, s² ÷ (n − 1). pandas n − 1, numpy n.' } },
    { q: 'Compute the sample standard deviation of 4, 8, 6, 5, 7.', co: '—', k: 'K3',
      a: 'Mean 6; deviations −2, 2, 0, −1, 1; squares sum 10; s² = 10 / 4 = 2.5; s = √2.5 = <b>1.5811</b>. (Population σ = √2 = 1.4142.)',
      tg: { q: '4, 8, 6, 5, 7-oda sample standard deviation.', a: 'Mean 6, squares sum 10, ÷ 4 = 2.5, √ = 1.5811.' } },
    { q: 'Why is the median called a robust measure?', co: '—', k: 'K2',
      a: 'Because one extreme value (outlier) hardly changes it: it depends only on the middle of the sorted data. Offers 3.5–6.5 LPA plus one 45 LPA offer: mean 9.33 but median 5.0. The mean moves by (x − x̄)/(n + 1) with no limit.',
      tg: { q: 'Median-a yen robust nu solraanga?', a: 'Outlier median-a kittatthatta maathaadhu. Salary example: mean 9.33, median 5.0.' } },
    { q: 'What does <code>df.describe()</code> show?', co: '—', k: 'K1',
      a: 'For every number column: count, mean, std (n − 1), min, 25%, 50% (median), 75% and max. CGPA: 10, 7.37, 1.0425, 5.8, 6.675, 7.35, 7.95, 9.1.',
      tg: { q: 'df.describe() enna kaattum?', a: 'count, mean, std, min, 25%, 50%, 75%, max — number columns-ku. CGPA values sollunga.' } },
    { q: 'Distinguish a histogram and a bar chart.', co: '—', k: 'K2',
      a: 'A <b>bar chart</b> shows counts of separate categories (Yes / No); bars have gaps and can be in any order. A <b>histogram</b> shows the distribution of one continuous number column split into equal bins; bars touch and the x-axis is a number line.',
      tg: { q: 'Histogram, bar chart vidhyaasam.', a: 'Bar chart = categories counts, gaps irukkum. Histogram = continuous number bins, bars ottikkittu.' } },
    { q: 'What can a scatter plot of two features coloured by class tell you?', co: '—', k: 'K2',
      a: 'Whether the two features separate the classes: if the colours occupy different regions, a simple boundary exists and the features are useful; if they are mixed, these two features alone cannot classify well. It also shows correlation and outliers.',
      tg: { q: 'Class colour-oda rendu features scatter enna sollum?', a: 'Colours piriyudha → features useful; kalandha → podhaadhu. Correlation, outliers-um theriyum.' } },
    { q: 'Why do we use <code>io.StringIO</code> with <code>pd.read_csv</code>?', co: '—', k: 'K2',
      a: 'read_csv expects a file path or a file-like object. io.StringIO wraps a Python string so it behaves like an open file, letting us keep small CSV data inside the program (no separate file needed).',
      tg: { q: 'pd.read_csv-oda io.StringIO yen?', a: 'read_csv file edhirpaarkkum; StringIO string-a file maadhiri aakkum, separate file venaam.' } },
    { q: 'List the dtypes of the placement register columns.', co: '—', k: 'K1',
      a: 'Name, Dept, Internship, Placed: text (object; newer pandas shows str). CGPA: float64. Backlogs: int64. Text columns must be encoded before most models can use them.',
      tg: { q: 'Placement register columns dtypes.', a: 'Text columns object/str, CGPA float64, Backlogs int64. Text-a encode pannanum.' } },
  ],
  partB: [
    { q: 'Explain how a pandas DataFrame is created and inspected. Create the placement register from a CSV string and show the output of shape, columns, dtypes, info and describe.', marks: 13, co: '—', k: 'K2',
      a: `<ol><li><b>Creation</b> <span class="mk">3 marks</span> From a dict of equal-length lists (<code>pd.DataFrame({...})</code>, keys → columns) or from CSV text: <code>pd.read_csv(io.StringIO(csv))</code>. Rows = examples, columns = features + target.</li>
        <li><b>Code</b> <span class="mk">3 marks</span> <code>import io, pandas as pd</code>; the CSV string with the header Name, Dept, CGPA, Internship, Backlogs, Placed and 10 lines; <code>df = pd.read_csv(io.StringIO(csv))</code>.</li>
        <li><b>shape, columns, dtypes</b> <span class="mk">3 marks</span> (10, 6); [Name, Dept, CGPA, Internship, Backlogs, Placed]; CGPA float64, Backlogs int64, the rest object (text).</li>
        <li><b>info, describe</b> <span class="mk">3 marks</span> info: 10 entries, 10 non-null in every column. describe (CGPA): count 10, mean 7.37, std 1.0425, min 5.8, 25% 6.675, 50% 7.35, 75% 7.95, max 9.1 (quartiles by linear interpolation at positions 2.25, 4.5, 6.75).</li>
        <li><b>Why</b> <span class="mk">1 mark</span> Looking first reveals size, types, missing values and ranges before any model is trained.</li></ol>`,
      tg: { q: 'DataFrame create panni inspect panradhu explain pannunga; placement register-a CSV string-la irundhu create panni shape, columns, dtypes, info, describe outputs kaattunga.', a: 'Plan: creation (dict / read_csv + StringIO) → code → shape (10, 6), columns, dtypes → info (10 non-null), describe numbers + quartile working → yen modhalla paakkanum.' } },
    { q: 'Explain the different ways of selecting data in pandas: column selection, loc, iloc and boolean indexing, with examples on the placement register and their results.', marks: 13, co: '—', k: 'K2',
      a: `<ol><li><b>Columns</b> <span class="mk">3 marks</span> <code>df["CGPA"]</code> → Series of 10; <code>df[["Name", "CGPA"]]</code> → DataFrame (10, 2).</li>
        <li><b>loc</b> <span class="mk">3 marks</span> labels: <code>df.loc[2, "Name"]</code> = Charu; <code>df.loc[1:3, "Name"]</code> = Bala, Charu, Dinesh (end included).</li>
        <li><b>iloc</b> <span class="mk">3 marks</span> positions: <code>df.iloc[2, 2]</code> = 7.8; <code>df.iloc[1:3, 0]</code> = Bala, Charu (end excluded); <code>df.iloc[:, :-1]</code> = all but the target.</li>
        <li><b>Boolean indexing</b> <span class="mk">3 marks</span> <code>mask = df["CGPA"] >= 7.5</code> → T F T F T F F T T F; <code>mask.sum()</code> = 5; with <code>&amp; (df["Internship"] == "Yes")</code> → Asha, Charu, Ezhil, Indu.</li>
        <li><b>Pitfalls</b> <span class="mk">1 mark</span> double brackets for several columns; brackets and &amp;/| for combined tests.</li></ol>`,
      tg: { q: 'pandas-la data select panra vazhigal: column, loc, iloc, boolean indexing — register examples, results-oda.', a: 'Plan: columns (Series vs DataFrame) → loc (labels, end serthu) → iloc (positions, end illaama) → boolean mask + sum + & → common mistakes.' } },
    { q: 'For the CGPA values 8.6, 6.9, 7.8, 6.2, 9.1, 7.2, 5.8, 8.0, 7.5, 6.6 compute by hand the mean, median, population and sample variance and standard deviation. Write the pandas and numpy lines that give each, and explain why pandas and numpy give different standard deviations.', marks: 13, co: '—', k: 'K3',
      a: `<ol><li><b>Mean</b> <span class="mk">2 marks</span> Σ = 73.7, x̄ = 7.37.</li>
        <li><b>Median</b> <span class="mk">2 marks</span> sorted 5.8, 6.2, 6.6, 6.9, 7.2, 7.5, 7.8, 8.0, 8.6, 9.1; n = 10 → (7.2 + 7.5)/2 = 7.35.</li>
        <li><b>Squared deviations</b> <span class="mk">3 marks</span> 1.5129, 0.2209, 0.1849, 1.3689, 2.9929, 0.0289, 2.4649, 0.3969, 0.0169, 0.5929; sum 9.781.</li>
        <li><b>Variances and std</b> <span class="mk">3 marks</span> σ² = 9.781/10 = 0.9781, σ = 0.9890; s² = 9.781/9 = 1.0868, s = 1.0425.</li>
        <li><b>Code</b> <span class="mk">2 marks</span> <code>df["CGPA"].mean()</code>, <code>.median()</code>, <code>.var()</code> (1.0868), <code>.std()</code> (1.0425); <code>np.var(x)</code> (0.9781), <code>np.std(x)</code> (0.9890).</li>
        <li><b>Reason</b> <span class="mk">1 mark</span> pandas uses ddof = 1 (sample, divide by n − 1), numpy ddof = 0 (population, divide by n).</li></ol>`,
      tg: { q: '10 CGPAs-ku mean, median, population/sample variance, std kaila kandupidichu, pandas/numpy lines ezhudhi, std yen vera nu explain pannunga.', a: 'Plan: sum → mean 7.37 → sort → median 7.35 → deviations table → 9.781 → ÷10, ÷9 → roots → code → ddof reason.' } },
    { q: 'Using pandas on the Play Tennis data, explain how value_counts and crosstab provide the quantities needed by a decision tree. Compute the class proportions, entropy, Gini index and the Outlook crosstab with the entropy of each branch.', marks: 13, co: '—', k: 'K3',
      a: `<ol><li><b>value_counts</b> <span class="mk">3 marks</span> Yes 9, No 5; normalize=True → 0.6429, 0.3571.</li>
        <li><b>Entropy and Gini</b> <span class="mk">3 marks</span> H = 0.6429(0.6374) + 0.3571(1.4854) = 0.4098 + 0.5305 = 0.9403; Gini = 1 − (0.4133 + 0.1276) = 0.4592.</li>
        <li><b>crosstab</b> <span class="mk">3 marks</span> <code>pd.crosstab(play["Outlook"], play["Play"])</code> (No, Yes): Overcast [0, 4], Rain [2, 3], Sunny [3, 2]; row sums 4, 5, 5; column sums 5, 9.</li>
        <li><b>Branch entropies</b> <span class="mk">3 marks</span> H(Overcast) = 0 (pure), H(Rain) = H(Sunny) = 0.971; weighted 5/14(0.971) × 2 = 0.6935; gain 0.9403 − 0.6935 = 0.2467.</li>
        <li><b>Link</b> <span class="mk">1 mark</span> these are exactly the numbers ID3 / CART compute at the root (Topics 12, 13, 17).</li></ol>`,
      tg: { q: 'Play Tennis-la value_counts, crosstab decision tree-ku venum quantities-a epdi kudukkudhu; proportions, entropy, Gini, Outlook crosstab, branch entropies.', a: 'Plan: counts → proportions → H 0.940, Gini 0.459 → crosstab table → branch H 0, 0.971, 0.971 → weighted 0.694, gain 0.247 → Unit I link.' } },
    { q: 'Discuss the handling of missing values in pandas. For the marks table (Asha 78/85, Bala NaN/64, Charu 91/NaN, Dinesh 45/70, Ezhil 82/88) show isna, dropna and fillna with the mean, add a Total column and sort.', marks: 13, co: '—', k: 'K3',
      a: `<ol><li><b>Detect</b> <span class="mk">2 marks</span> <code>marks.isna().sum()</code> → Maths 1, Python 1; NaN = missing.</li>
        <li><b>dropna</b> <span class="mk">2 marks</span> keeps the complete rows Asha, Dinesh, Ezhil (3 of 5): 40% of the data lost.</li>
        <li><b>fillna with the mean</b> <span class="mk">4 marks</span> Maths mean of the known values = 296/4 = 74.0 → Bala; Python mean = 307/4 = 76.75 → Charu. Code: <code>marks["Maths"] = marks["Maths"].fillna(marks["Maths"].mean())</code> (assign back).</li>
        <li><b>Total and sort</b> <span class="mk">3 marks</span> Total = Maths + Python: Ezhil 170, Charu 167.75, Asha 163, Bala 138, Dinesh 115 (<code>sort_values("Total", ascending=False)</code>).</li>
        <li><b>Choice</b> <span class="mk">2 marks</span> median for skewed numbers, mode for categories, drop only when few rows are affected.</li></ol>`,
      tg: { q: 'Missing values handling discuss pannunga; marks table-ku isna, dropna, mean fillna, Total, sort kaattunga.', a: 'Plan: isna → dropna (3 rows) → fillna 74.0, 76.75 (assign back) → Total, sort → eppo mean/median/mode/drop.' } },
    { q: 'Explain the encoding of categorical variables with map and get_dummies, and the split into X and y. Show the result for the placement register and give the shape of X for Play Tennis.', marks: 13, co: '—', k: 'K2',
      a: `<ol><li><b>Why encode</b> <span class="mk">2 marks</span> models need numbers; text must become numbers without a false order.</li>
        <li><b>map</b> <span class="mk">2 marks</span> two values: <code>df["Internship"].map({"No": 0, "Yes": 1})</code>.</li>
        <li><b>get_dummies</b> <span class="mk">4 marks</span> <code>pd.get_dummies(df["Dept"], prefix="Dept", dtype=int)</code> → Dept_AIDS, Dept_CSE, Dept_ECE, Dept_MECH; CSE → 0 1 0 0. Label numbers (0–3) would imply MECH > ECE > CSE.</li>
        <li><b>X and y</b> <span class="mk">3 marks</span> X = CGPA, Internship, Backlogs + 4 dummies → (10, 7); y = Placed mapped to 0/1 → (10,).</li>
        <li><b>Play Tennis</b> <span class="mk">2 marks</span> 3 + 3 + 2 + 2 = 10 dummy columns → X (14, 10), y (14,).</li></ol>`,
      tg: { q: 'map, get_dummies-aal categorical encoding, X/y split explain; register result, Play Tennis X shape.', a: 'Plan: yen encode → map 0/1 → get_dummies 4 columns + yen label numbers thappu → X (10, 7), y (10,) → Play Tennis (14, 10).' } },
    { q: 'Describe the four basic matplotlib plots (bar chart, histogram, scatter plot, line plot). For each give the code, the kind of data it suits and how to read it, using the placement data.', marks: 13, co: '—', k: 'K2',
      a: `<ol><li><b>Bar chart</b> <span class="mk">3 marks</span> <code>plt.bar(counts.index, counts.values)</code>; category counts; Yes 6 / No 4 → classes fairly balanced.</li>
        <li><b>Histogram</b> <span class="mk">3 marks</span> <code>plt.hist(cgpa, bins=6)</code>; one continuous column; 30 CGPAs → 3, 6, 8, 7, 4, 2 (width 0.667): one central peak, roughly symmetric. Bin choice (Sturges 1 + log₂ n ≈ 6).</li>
        <li><b>Scatter</b> <span class="mk">3 marks</span> <code>plt.scatter(x, y, c=colour)</code> per class with a legend; CGPA vs Backlogs: placed students at 0 backlogs and higher CGPA → features separate the classes.</li>
        <li><b>Line</b> <span class="mk">2 marks</span> <code>plt.plot(years, placed, marker="o")</code>; ordered data; 42 → 78 with a dip in 2020 → rising trend.</li>
        <li><b>Good practice</b> <span class="mk">2 marks</span> labels, title, legend, <code>plt.show()</code>; subplots for several panels.</li></ol>`,
      tg: { q: 'Naalu basic matplotlib plots: code, edhukku, epdi padikkanum — placement data-vaal.', a: 'Plan: bar (6/4) → histogram (bins, counts, shape) → scatter (class colours, separation) → line (trend) → labels/legend/show.' } },
    { q: 'Explain groupby and crosstab in pandas. On the placement register compute the mean CGPA by Placed and by Dept, and the Dept × Placed crosstab. Interpret the results.', marks: 13, co: '—', k: 'K3',
      a: `<ol><li><b>groupby</b> <span class="mk">3 marks</span> split–apply–combine; <code>df.groupby("Placed")["CGPA"].mean()</code>: Yes 47.3/6 = 7.883, No 26.4/4 = 6.600.</li>
        <li><b>By Dept</b> <span class="mk">3 marks</span> AIDS (7.8 + 9.1 + 8.0)/3 = 8.300; CSE (8.6 + 7.2 + 7.5)/3 = 7.767; ECE (6.9 + 5.8 + 6.6)/3 = 6.433; MECH 6.200.</li>
        <li><b>crosstab</b> <span class="mk">3 marks</span> <code>pd.crosstab(df["Dept"], df["Placed"])</code> (No, Yes): AIDS [0, 3], CSE [1, 2], ECE [2, 1], MECH [1, 0].</li>
        <li><b>Interpretation</b> <span class="mk">3 marks</span> placed students average 1.28 CGPA points more; departments with higher mean CGPA place more; MECH has only 1 student, so its 0% is not reliable (tiny group).</li>
        <li><b>Use in ML</b> <span class="mk">1 mark</span> class-wise means (Naive Bayes), crosstabs (decision trees).</li></ol>`,
      tg: { q: 'groupby, crosstab explain; register-la Placed, Dept-aal mean CGPA, Dept × Placed crosstab, interpret.', a: 'Plan: groupby definition + 7.883 / 6.600 → Dept means → crosstab → interpretation (chinna group nambakoodaadhu) → ML use.' } },
    { q: 'With a numerical example, explain the effect of an outlier on the mean, median and standard deviation. Which measure should be reported for placement salaries and why?', marks: 13, co: '—', k: 'K3',
      a: `<ol><li><b>Data</b> <span class="mk">2 marks</span> offers 3.5, 4, 4, 4.5, 5, 5.5, 6, 6.5 LPA (sum 39) plus one more offer x.</li>
        <li><b>No outlier (x = 7)</b> <span class="mk">3 marks</span> mean 46/9 = 5.11, median 5.0 (5th of 9 sorted), s = 1.22.</li>
        <li><b>Outlier (x = 45)</b> <span class="mk">3 marks</span> mean 84/9 = 9.33, median still 5.0, s = 13.41: the mean exceeds 8 of the 9 offers.</li>
        <li><b>Why</b> <span class="mk">3 marks</span> the mean moves by (x − x̄)/(n + 1) with no limit; the std squares distances, so it grows even faster; the median depends only on the middle position.</li>
        <li><b>Recommendation</b> <span class="mk">2 marks</span> salaries are right-skewed: report the median (and fill missing salaries with it); show a histogram.</li></ol>`,
      tg: { q: 'Numerical example-oda outlier mean, median, std-a epdi baadhikkum; placement salaries-ku edha sollanum, yen?', a: 'Plan: data → x = 7 (5.11, 5, 1.22) → x = 45 (9.33, 5, 13.41) → reason formula → median recommend.' } },
    { q: 'Write a complete pandas program that produces a placement report: load the register from a CSV string, report the number of students, proportion placed, mean CGPA of each group, entropy of the Placed column, the shape of the encoded X, and draw a bar chart and a scatter plot. Explain each step with its output.', marks: 15, co: '—', k: 'K3',
      a: `<ol><li><b>Load</b> <span class="mk">2 marks</span> <code>place = pd.read_csv(io.StringIO(csv))</code> → (10, 6).</li>
        <li><b>Counts and share</b> <span class="mk">3 marks</span> <code>p = place["Placed"].value_counts(normalize=True)</code> → Yes 0.6, No 0.4; n = 10.</li>
        <li><b>Group means</b> <span class="mk">2 marks</span> <code>place.groupby("Placed")["CGPA"].mean()</code> → 7.883, 6.600.</li>
        <li><b>Entropy</b> <span class="mk">3 marks</span> <code>-(p * np.log2(p)).sum()</code> = 0.4422 + 0.5288 = 0.971.</li>
        <li><b>Encode X</b> <span class="mk">2 marks</span> <code>pd.concat([CGPA, Backlogs, Internship.map(...), pd.get_dummies(Dept, dtype=int)], axis=1)</code> → (10, 7).</li>
        <li><b>Plots</b> <span class="mk">2 marks</span> bar of class counts; scatter CGPA vs Backlogs coloured by Placed; <code>plt.show()</code>.</li>
        <li><b>Interpretation</b> <span class="mk">1 mark</span> 60% placed, placed students have higher CGPA and no backlogs.</li></ol>`,
      tg: { q: 'Placement report-ku full pandas program ezhudhi ovvoru step-ayum output-oda explain pannunga.', a: 'Plan: read_csv → value_counts (0.6) → groupby means → entropy 0.971 → X (10, 7) → bar + scatter → interpretation.' } },
  ],
};

/* ---------- Animations ---------- */
const outBox = s => s ? `<div class="lhead">Output</div><div class="out">${esc2(s)}</div>` : '';
const ANIMS = {
  /* NEW WORD: DataFrame. Build a 5 × 3 table from a dictionary, then select from it */
  dfbuild(el){
    const code = ['import pandas as pd', 'data = {', '    "Name": ["Asha", "Bala", "Charu", "Dinesh", "Ezhil"],', '    "CGPA": [8.6, 6.9, 7.8, 6.2, 9.1],', '    "Placed": ["Yes", "No", "Yes", "No", "Yes"],', '}', 'df = pd.DataFrame(data)', 'print(df.shape)', 'print(round(df["CGPA"].mean(), 2))', 'print(df.loc[2, "Name"], df.iloc[4, 1])'].map(esc2);
    const R5 = PL.slice(0, 5), C = ['Name', 'CGPA', 'Placed'], J = [0, 2, 5];
    const tbl = (ncol, opt = {}) => `<table class="t"><tr>${opt.index ? '<th></th>' : ''}${C.slice(0, ncol).map((c, j) => `<th style="${opt.col === j ? HL : ''}">${c}</th>`).join('')}</tr>${R5.map((r, i) => `<tr style="${opt.row === i ? HL : ''}">${opt.index ? `<td><b>${i}</b></td>` : ''}${J.slice(0, ncol).map((jj, j) => `<td style="${opt.col === j || (opt.cell && opt.cell[0] === i && opt.cell[1] === j) ? HL : ''}">${jj === 5 ? yn(r[jj]) : jj === 2 ? r[jj].toFixed(1) : r[jj]}</td>`).join('')}</tr>`).join('')}</table>`;
    const pic = (ncol, opt, out, label) => `<div class="lhead">${label || L2s('the table so far', 'ippo varaikkum table')}</div>${tbl(ncol, opt)}${outBox(out)}`;
    const frames = [
      { pic: pic(1, {}, '', L2s('key "Name" → first column', 'key "Name" → first column')), on: [1, 2], vars: [lv('"Name"', L2s('a key of the dictionary = a column name', 'dictionary key = column name'), '5 names', L2s('the list after the colon', 'colon-ku appuram list'), true)],
        cap: ['A dictionary: every <b>key</b> will become a column name, every <b>list</b> the values of that column. "Name" gives the first column.', 'Oru dictionary: ovvoru <b>key</b>-um column name aagum, ovvoru <b>list</b>-um andha column values. "Name" first column kudukkudhu.'] },
      { pic: pic(2, { col: 1 }), on: 3, vars: [lv('"CGPA"', L2s('second column, numbers', 'rendaavadhu column, numbers'), '8.6 … 9.1', L2s('dtype float64', 'dtype float64'), true)],
        cap: ['"CGPA" is the second column. All its values are decimals, so pandas will give it the dtype <b>float64</b>.', '"CGPA" rendaavadhu column. Ellam decimals, so pandas adhukku dtype <b>float64</b> kudukkum.'] },
      { pic: pic(3, { col: 2 }), on: [4, 5], vars: [lv('"Placed"', L2s('the target column', 'target column'), 'Yes / No', L2s('text: dtype object (str)', 'text: dtype object (str)'), true)],
        cap: ['"Placed" is the third column: the <b>target</b> we may later predict. Every list has 5 values, so the table will have 5 rows.', '"Placed" moonaavadhu column: appuram predict panna vendiya <b>target</b>. Ovvoru list-layum 5 values, so table-la 5 rows.'] },
      { pic: pic(3, { index: true }), on: 6, vars: [lv('df', L2s('the DataFrame', 'DataFrame'), '5 rows × 3 columns', 'pd.DataFrame(data)', true), lv('index', L2s('row labels added by pandas', 'pandas serkkura row labels'), '0, 1, 2, 3, 4', L2s('default: 0 to n − 1', 'default: 0 to n − 1'))],
        cap: ['<code>pd.DataFrame(data)</code> builds the table and adds a row <b>index</b> 0 to 4 on the left. Each row is one student (one example).', '<code>pd.DataFrame(data)</code> table-a katti left-la row <b>index</b> 0 to 4 serkkudhu. Ovvoru row-um oru student (oru example).'] },
      { pic: pic(3, { index: true }, '(5, 3)'), on: 7, vars: [lv('df.shape', L2s('(rows, columns)', '(rows, columns)'), '(5, 3)', L2s('5 students, 3 columns', '5 students, 3 columns'), true)],
        cap: ['<code>df.shape</code> is a tuple: <b>(rows, columns)</b> = (5, 3). The full register would give (10, 6).', '<code>df.shape</code> oru tuple: <b>(rows, columns)</b> = (5, 3). Full register (10, 6) kudukkum.'] },
      { pic: pic(3, { index: true, col: 1 }, '(5, 3)\n7.72'), on: 8, vars: [lv('df["CGPA"]', L2s('one column = a Series', 'oru column = oru Series'), '8.6, 6.9, 7.8, 6.2, 9.1', L2s('single brackets', 'single brackets')), lv('mean', L2s('average of the column', 'column average'), '7.72', '38.6 ÷ 5', true)],
        cap: ['<code>df["CGPA"]</code> picks one column (a <b>Series</b>); <code>.mean()</code> = (8.6 + 6.9 + 7.8 + 6.2 + 9.1) / 5 = 38.6 / 5 = <b>7.72</b>.', '<code>df["CGPA"]</code> oru column edukkum (oru <b>Series</b>); <code>.mean()</code> = 38.6 / 5 = <b>7.72</b>.'] },
      { pic: pic(3, { index: true, row: 2 }, '(5, 3)\n7.72\nCharu 9.1'), on: 9, vars: [lv('df.loc[2, "Name"]', L2s('row label 2, column name "Name"', 'row label 2, column peru "Name"'), 'Charu', L2s('labels', 'labels'), true), lv('df.iloc[4, 1]', L2s('row position 4, column position 1', 'row position 4, column position 1'), '9.1', L2s('Ezhil\'s CGPA (Name is 0, CGPA is 1)', 'Ezhil CGPA (Name 0, CGPA 1)'), true)],
        cap: ['<code>loc</code> uses labels: row 2, column "Name" → <b>Charu</b>. <code>iloc</code> uses positions: row 4, column 1 → <b>9.1</b> (Ezhil\'s CGPA).', '<code>loc</code> labels: row 2, column "Name" → <b>Charu</b>. <code>iloc</code> positions: row 4, column 1 → <b>9.1</b> (Ezhil CGPA).'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines: code }, f)), { code: true, title: 'The code', speed: 3200 });
  },

  /* NEW WORD: boolean mask. Test every row, then keep the True rows */
  filter(el){
    const code = ['mask = df["CGPA"] >= 7.5', 'good = df[mask]', 'print(mask.sum(), mask.mean())', 'both = df[(df["CGPA"] >= 7.5) & (df["Internship"] == "Yes")]', 'print(list(both["Name"]))'].map(esc2);
    const M = PL.map(r => r[2] >= 7.5), B = PL.map(r => r[2] >= 7.5 && r[3] === 'Yes');
    const cell = v => v === undefined ? '' : v ? '<b style="color:var(--acc)">True</b>' : '<span style="color:var(--red)">False</span>';
    const tb = (upto, cur, keepOnly, both) => `<table class="t mini"><tr><th></th><th>Name</th><th>CGPA</th><th>Internship</th><th>mask</th></tr>${PL.map((r, i) => { const m = both ? B[i] : M[i]; if (keepOnly && !m) return ''; return `<tr style="${i === cur ? HL : ''}"><td>${i}</td><td>${r[0]}</td><td>${r[2].toFixed(1)}</td><td>${r[3]}</td><td>${i < upto || keepOnly ? cell(m) : ''}</td></tr>`; }).join('')}</table>`;
    const frames = [];
    for (let i = 0; i < 10; i++){
      const t = M.slice(0, i + 1).filter(Boolean).length;
      frames.push({ pic: `<div class="lhead">${L2s('building the mask, row by row', 'mask row by row kattapadudhu')}</div>${tb(i + 1, i)}`, on: 0,
        vars: [lv('CGPA', L2s(`value in row ${i}`, `row ${i}-la value`), PL[i][2].toFixed(1), PL[i][0]), lv(`${PL[i][2].toFixed(1)} >= 7.5`, L2s('the test for this row', 'indha row-ku test'), M[i] ? 'True' : 'False', '', true), lv(L2s('True so far', 'ippo varaikkum True'), L2s('rows that pass', 'pass pannura rows'), String(t), L2s(`of ${i + 1} rows tested`, `${i + 1} rows test-la`))],
        cap: [i === 0 ? 'pandas tests <b>every</b> row at once; here we watch it one row at a time. Row 0: Asha, 8.6 ≥ 7.5 → <b>True</b>.' : `Row ${i}: ${PL[i][0]}, ${PL[i][2].toFixed(1)} ≥ 7.5 → <b>${M[i] ? 'True' : 'False'}</b>.${PL[i][2] === 7.5 ? ' Equal counts: ≥ includes 7.5.' : ''}`,
          i === 0 ? 'pandas <b>ella</b> rows-ayum ore neraththula test pannum; inga oru oru row-aa paakrom. Row 0: Asha, 8.6 ≥ 7.5 → <b>True</b>.' : `Row ${i}: ${PL[i][0]}, ${PL[i][2].toFixed(1)} ≥ 7.5 → <b>${M[i] ? 'True' : 'False'}</b>.${PL[i][2] === 7.5 ? ' Equal-um count: ≥ 7.5-a serkkum.' : ''}`] });
    }
    frames.push({ pic: `<div class="lhead">good = df[mask]</div>${tb(10, -1, true)}`, on: 1, vars: [lv('good', L2s('rows where the mask is True', 'mask True aana rows'), '5 rows', 'Asha, Charu, Ezhil, Hari, Indu', true)],
      cap: ['<code>df[mask]</code> keeps only the True rows: <b>5 students</b>. Their index labels (0, 2, 4, 7, 8) are kept, not renumbered.', '<code>df[mask]</code> True rows-a mattum vechukkum: <b>5 students</b>. Index labels (0, 2, 4, 7, 8) appadiye irukkum, pudhu number illa.'] });
    frames.push({ pic: `<div class="lhead">good = df[mask]</div>${tb(10, -1, true)}${outBox('5 0.5')}`, on: 2, vars: [lv('mask.sum()', L2s('number of True (True = 1)', 'True ennikkai (True = 1)'), '5', '1+0+1+0+1+0+0+1+1+0', true), lv('mask.mean()', L2s('share of rows kept', 'vechukkura rows share'), '0.5', '5 ÷ 10', true)],
      cap: ['True counts as 1 and False as 0, so <code>mask.sum()</code> = <b>5</b> rows kept and <code>mask.mean()</code> = 5 / 10 = <b>0.5</b>.', 'True = 1, False = 0, so <code>mask.sum()</code> = <b>5</b> rows, <code>mask.mean()</code> = 5 / 10 = <b>0.5</b>.'] });
    frames.push({ pic: `<div class="lhead">${L2s('two tests joined with &', 'rendu tests & -aal')}</div>${tb(10, 7, false, true)}`, on: 3, vars: [lv('test 1', 'CGPA ≥ 7.5', '5 True', ''), lv('test 2', 'Internship == "Yes"', '5 True', 'Asha, Charu, Ezhil, Indu, Janani'), lv('&', L2s('both must be True', 'rendum True aaganum'), '4 True', L2s('Hari fails test 2', 'Hari test 2-la fail'), true)],
      cap: ['Two tests, each in brackets, joined with <code>&amp;</code>. Hari (8.0) passes the CGPA test but has no internship, so his row becomes <b>False</b>.', 'Rendu tests, ovvonnum brackets-la, <code>&amp;</code>-aal serthu. Hari (8.0) CGPA test pass, aana internship illa, so avar row <b>False</b>.'] });
    frames.push({ pic: `<div class="lhead">both</div>${tb(10, -1, true, true)}${outBox("5 0.5\n['Asha', 'Charu', 'Ezhil', 'Indu']")}`, on: 4, vars: [lv('both', L2s('rows passing both tests', 'rendu test-um pass pannura rows'), '4 rows', 'Asha, Charu, Ezhil, Indu', true)],
      cap: ['The answer to the HOD\'s question: <b>Asha, Charu, Ezhil, Indu</b>. Every subset S<sub>v</sub> of a decision tree is made exactly like this.', 'HOD question-ku answer: <b>Asha, Charu, Ezhil, Indu</b>. Decision tree-oda ovvoru subset S<sub>v</sub>-um sariyaa idhe maadhiri dhaan.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines: code }, f)), { code: true, title: 'The code', speed: 1800 });
  },

  /* NEW WORD: crosstab. The 14 days drop into the Outlook × Play table */
  crosstab(el){
    const V = ['Overcast', 'Rain', 'Sunny'], Cc = ['No', 'Yes'];
    const lines = [L2s('Start: one cell for every (Outlook, Play) pair, all 0', 'Start: ovvoru (Outlook, Play) jodi-kkum oru cell, ellam 0'), L2s('Read one day → add 1 to the cell of its pair', 'Oru day padi → adhoda jodi cell-la 1 add'), L2s('Row sums = branch sizes = groupby("Outlook").size()', 'Row sums = branch sizes = groupby("Outlook").size()'), L2s('Column sums = class counts = value_counts()', 'Column sums = class counts = value_counts()'), L2s('One row → proportions → entropy of that branch', 'Oru row → proportions → andha branch entropy')];
    const grid = (cnt, hi, sums) => `<table class="t"><tr><th>Outlook \\ Play</th>${Cc.map(c => `<th>${c}</th>`).join('')}${sums ? `<th>${L2s('row sum', 'row sum')}</th>` : ''}</tr>${V.map((v, r) => `<tr><td><b>${v}</b></td>${Cc.map((c, j) => `<td style="${hi && hi[0] === r && hi[1] === j ? HL : ''}">${cnt[r][j]}</td>`).join('')}${sums ? `<td>${sum(cnt[r])}</td>` : ''}</tr>`).join('')}${sums ? `<tr><td><i>${L2s('column sum', 'column sum')}</i></td>${Cc.map((c, j) => `<td><i>${sum(cnt.map(x => x[j]))}</i></td>`).join('')}<td><i>14</i></td></tr>` : ''}</table>`;
    const pic = (cnt, hi, day, sums) => `<div class="pickrow" style="align-items:flex-start"><div style="max-height:330px;overflow:auto">${ptTable(day === undefined ? [] : [day])}</div><div><div class="lhead">pd.crosstab(play["Outlook"], play["Play"])</div>${grid(cnt, hi, sums)}</div></div>`;
    const cnt = V.map(() => [0, 0]);
    const frames = [{ pic: pic(cnt.map(r => r.slice())), upto: 1, on: 0, vars: [lv(L2s('cells', 'cells'), L2s('3 Outlook values × 2 classes', '3 Outlook values × 2 classes'), '6', L2s('sorted: Overcast, Rain, Sunny × No, Yes', 'sorted: Overcast, Rain, Sunny × No, Yes'), true)],
      cap: ['pandas makes one row per Outlook value and one column per class, both in <b>sorted</b> order, and starts every count at 0.', 'pandas ovvoru Outlook value-kkum oru row, ovvoru class-kkum oru column, rendum <b>sorted</b> order-la pannum; ella count-um 0-la start.'] }];
    PT.forEach((r, d) => {
      const ri = V.indexOf(r[0]), ci = Cc.indexOf(r[4]); cnt[ri][ci]++;
      frames.push({ pic: pic(cnt.map(x => x.slice()), [ri, ci], d), upto: 2, on: 1, vars: [lv(`D${d + 1}`, L2s('the day being read', 'padikkapadura day'), `${r[0]}, ${r[4]}`, L2s('its Outlook and its class', 'adhoda Outlook, class')), lv(`n[${r[0]}, ${r[4]}]`, L2s('the cell that grows', 'valarra cell'), String(cnt[ri][ci]), `${cnt[ri][ci] - 1} + 1`, true), lv(L2s('days read', 'padicha days'), '', `${d + 1} / 14`, '')],
        cap: [`D${d + 1} is ${r[0]} and ${r[4]}: add 1 to the cell (${r[0]}, ${r[4]}).`, `D${d + 1} = ${r[0]}, ${r[4]}: (${r[0]}, ${r[4]}) cell-la 1 add.`] });
    });
    frames.push({ pic: pic(cnt, null, undefined, true), upto: 4, on: [2, 3], vars: [lv('|S_Overcast|, |S_Rain|, |S_Sunny|', L2s('branch sizes', 'branch sizes'), '4, 5, 5', L2s('row sums', 'row sums'), true), lv('n_No, n_Yes', L2s('class counts', 'class counts'), '5, 9', L2s('column sums = value_counts()', 'column sums = value_counts()'), true)],
      cap: ['All 14 days are counted. Row sums are the branch sizes (4, 5, 5); column sums are the class counts (5 No, 9 Yes), the same as <code>value_counts()</code>.', '14 days-um enniyaachu. Row sums = branch sizes (4, 5, 5); column sums = class counts (5 No, 9 Yes), <code>value_counts()</code> maadhiriye.'] });
    frames.push({ pic: pic(cnt, [2, 0], undefined, true), upto: 5, on: 4, vars: [lv('Sunny', L2s('one branch', 'oru branch'), '[3 No, 2 Yes]', L2s('row of the crosstab', 'crosstab row')), lv('p', L2s('row proportions (normalize="index")', 'row proportions (normalize="index")'), '0.6, 0.4', '3/5, 2/5'), lv('H(Sunny)', L2s('entropy of the branch', 'branch entropy'), '0.971', '0.4422 + 0.5288', true), lv('H(Overcast)', L2s('a pure row', 'pure row'), '0', '[0, 4]')],
      cap: ['Each row is a branch of a decision tree with its class counts. Sunny [3, 2] → proportions 0.6, 0.4 → entropy <b>0.971</b>; Overcast [0, 4] is pure → <b>0</b>. This table is the input of Topic 12.', 'Ovvoru row-um decision tree-oda oru branch, adhoda class counts-oda. Sunny [3, 2] → 0.6, 0.4 → entropy <b>0.971</b>; Overcast [0, 4] pure → <b>0</b>. Indha table dhaan Topic 12-oda input.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 1600 });
  },

  /* NEW WORD: variance and standard deviation on 4, 8, 6, 5, 7 */
  spread(el){
    const X = [4, 8, 6, 5, 7], m = 6, D = X.map(x => x - m), S = D.map(d => d * d);
    const lines = [T(R`x = 4,\ 8,\ 6,\ 5,\ 7 \quad (n = 5)`), T(R`\bar{x} = \tfrac{30}{5} = 6`), T(R`x - \bar{x} = -2,\ 2,\ 0,\ -1,\ 1 \quad (\text{sum } 0)`), T(R`(x - \bar{x})^2 = 4,\ 4,\ 0,\ 1,\ 1 \Rightarrow \sum = 10`), T(R`\sigma^2 = \tfrac{10}{5} = 2,\ \ \sigma = 1.4142 \ (\texttt{np.std})`), T(R`s^2 = \tfrac{10}{4} = 2.5,\ \ s = 1.5811 \ (\texttt{pd.Series.std})`)];
    const dot = (x, col) => `<span style="position:absolute;left:${(x - 3) / 6 * 100}%;top:6px;transform:translateX(-50%);width:26px;height:26px;border-radius:50%;background:${col};color:#fff;font-size:12px;line-height:26px;text-align:center">${x}</span>`;
    const line = (showMean, devs) => `<div style="position:relative;height:70px;margin:8px 18px;border-bottom:2px solid #98a2b3">${showMean ? `<span style="position:absolute;left:50%;top:0;bottom:0;border-left:3px dashed #c9403a"></span><span style="position:absolute;left:50%;bottom:-20px;transform:translateX(-50%);color:#c9403a;font-size:12px">x̄ = 6</span>` : ''}${devs ? X.map((x, i) => `<span style="position:absolute;top:${40 + i * 5}px;left:${(Math.min(x, m) - 3) / 6 * 100}%;width:${Math.abs(x - m) / 6 * 100}%;height:3px;background:#d97706"></span>`).join('') : ''}${X.map(x => dot(x, '#2e44b8')).join('')}</div><div style="display:flex;justify-content:space-between;margin:14px 18px 0;font-size:11px;color:#667085"><span>3</span><span>6</span><span>9</span></div>`;
    const tbl = k => `<table class="t mini"><tr><th>x</th>${X.map(x => `<td>${x}</td>`).join('')}</tr>${k >= 1 ? `<tr><th>x − x̄</th>${D.map(d => `<td>${d}</td>`).join('')}</tr>` : ''}${k >= 2 ? `<tr><th>(x − x̄)²</th>${S.map(d => `<td>${d}</td>`).join('')}</tr>` : ''}</table>`;
    const frames = [
      { pic: line(false, false) + tbl(0), upto: 1, on: 0, vars: [lv('x', L2s('the five scores', 'anju scores'), '4, 8, 6, 5, 7', L2s('out of 10', '10-ku'), true), lv('n', L2s('how many values', 'evlo values'), '5', '')], cap: ['Five scores on a number line. How spread out are they?', 'Number line-la anju scores. Evlo parandhirukku?'] },
      { pic: line(true, false) + tbl(0), upto: 2, on: 1, vars: [lv('x̄', L2s('the mean, the balance point', 'mean, balance point'), '6', '30 ÷ 5', true)], cap: ['The mean 6 is the balance point of the dots.', 'Mean 6 dots-oda balance point.'] },
      { pic: line(true, true) + tbl(1), upto: 3, on: 2, vars: [lv('x − x̄', L2s('distance of each score from the mean, with sign', 'ovvoru score mean-la irundhu thooram, sign-oda'), '−2, 2, 0, −1, 1', '4−6, 8−6, …', true), lv('Σ(x − x̄)', L2s('always zero', 'eppovum zero'), '0', '−2 + 2 + 0 − 1 + 1')], cap: ['The orange bars are the deviations. Their signed sum is always <b>0</b>, so we cannot just average them.', 'Orange bars = deviations. Sign-oda sum eppovum <b>0</b>, so nera average panna mudiyaadhu.'] },
      { pic: line(true, true) + tbl(2), upto: 4, on: 3, vars: [lv('(x − x̄)²', L2s('squared deviations: all positive', 'squared deviations: ellam positive'), '4, 4, 0, 1, 1', '', true), lv('Σ', L2s('sum of squares', 'sum of squares'), '10', '4 + 4 + 0 + 1 + 1', true)], cap: ['Squaring removes the signs and punishes big distances more. Sum of squares = <b>10</b>.', 'Square panna signs pogum, periya thooram-ku adhiga punishment. Sum of squares = <b>10</b>.'] },
      { pic: line(true, true) + tbl(2), upto: 5, on: 4, vars: [lv('σ²', L2s('population variance', 'population variance'), '2', '10 ÷ 5', true), lv('σ', L2s('population std (np.std)', 'population std (np.std)'), '1.4142', '√2', true)], cap: ['Divide by n = 5: σ² = <b>2</b>, σ = √2 = <b>1.4142</b>. This is what <code>np.std(x)</code> prints.', 'n = 5-aal divide: σ² = <b>2</b>, σ = √2 = <b>1.4142</b>. <code>np.std(x)</code> idha print pannum.'] },
      { pic: line(true, true) + tbl(2), upto: 6, on: 5, vars: [lv('s²', L2s('sample variance (pandas var)', 'sample variance (pandas var)'), '2.5', '10 ÷ 4', true), lv('s', L2s('sample std (pandas std, describe)', 'sample std (pandas std, describe)'), '1.5811', '√2.5', true)], cap: ['Divide by n − 1 = 4: s² = <b>2.5</b>, s = <b>1.5811</b>. This is what <code>pd.Series(x).std()</code> and <code>describe()</code> print.', 'n − 1 = 4-aal divide: s² = <b>2.5</b>, s = <b>1.5811</b>. <code>pd.Series(x).std()</code>, <code>describe()</code> idha print pannum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* code trace: the pandas pipeline on 5 students */
  codetrace(el){
    const code = PY_TRACE.split('\n').map(esc2);
    const L = { imp: 1, csv: 3, read: 9, shape: 10, mask: 11, good: 12, plen: 13, p: 14, pp: 15, avg: 16, pavg: 17 };
    const R5 = [['Asha', 8.6, 'Yes'], ['Bala', 6.9, 'No'], ['Charu', 7.8, 'Yes'], ['Dinesh', 6.2, 'No'], ['Ezhil', 9.1, 'Yes']];
    const tb = (opt = {}) => `<table class="t mini"><tr><th></th><th>Name</th><th>CGPA</th><th>Placed</th>${opt.mask ? '<th>mask</th>' : ''}</tr>${R5.map((r, i) => { if (opt.keep && r[1] < 7) return ''; const hl = opt.group ? r[2] === opt.group : opt.hi && opt.hi.includes(i); return `<tr style="${hl ? HL : opt.dimNo && r[1] < 7 ? DIM : ''}"><td>${i}</td><td>${r[0]}</td><td>${r[1]}</td><td>${yn(r[2])}</td>${opt.mask ? `<td>${r[1] >= 7 ? '<b style="color:var(--acc)">True</b>' : '<span style="color:var(--red)">False</span>'}</td>` : ''}</tr>`; }).join('')}</table>`;
    const pic = (t, out) => `${t || `<p class="stepinfo">${L2s('no table yet', 'innum table illa')}</p>`}${outBox(out)}`;
    const o1 = '(5, 3)', o2 = o1 + '\n3', o3 = o2 + '\n0.6', o4 = o3 + '\n8.5 6.55';
    const frames = [
      { on: [0, 1], pic: pic(''), vars: [lv('pd', L2s('the pandas library', 'pandas library'), 'module', 'import pandas as pd')], cap: ['Import <b>io</b> (to read text like a file) and <b>pandas</b> under the short name pd.', '<b>io</b> (text-a file maadhiri padikka), <b>pandas</b>-a pd nu chinna peroda import.'] },
      { on: [3, 4, 5, 6, 7, 8], pic: pic(''), vars: [lv('csv', L2s('the table as one string', 'table oru string-aa'), '6 lines', L2s('header + 5 students', 'header + 5 students'), true)], cap: ['The CSV text: a header line and 5 student lines, values separated by commas.', 'CSV text: oru header line, 5 student lines, values comma-vaal pirichirukku.'] },
      { on: L.read, pic: pic(tb()), vars: [lv('df', L2s('the DataFrame', 'DataFrame'), '5 × 3 table', 'pd.read_csv(io.StringIO(csv))', true)], cap: ['<code>read_csv</code> splits each line at the commas: the header gives the column names, each other line one row.', '<code>read_csv</code> ovvoru line-ayum comma-la pirikkum: header column names, matha lines ovvonnum oru row.'] },
      { on: L.shape, pic: pic(tb(), o1), vars: [lv('df.shape', L2s('(rows, columns)', '(rows, columns)'), '(5, 3)', L2s('5 students, 3 columns', '5 students, 3 columns'), true)], cap: ['Printed <b>(5, 3)</b>.', '<b>(5, 3)</b> print aachu.'] },
      { on: L.mask, pic: pic(tb({ mask: true }), o1), vars: [lv('mask', L2s('one True/False per row', 'row-ku oru True/False'), 'T, F, T, F, T', '8.6≥7, 6.9≥7, 7.8≥7, 6.2≥7, 9.1≥7', true)], cap: ['The test CGPA ≥ 7 on every row: Bala (6.9) and Dinesh (6.2) fail.', 'Ovvoru row-layum CGPA ≥ 7 test: Bala (6.9), Dinesh (6.2) fail.'] },
      { on: L.good, pic: pic(tb({ mask: true, keep: true }), o1), vars: [lv('good', L2s('the rows where mask is True', 'mask True rows'), '3 rows', 'Asha, Charu, Ezhil', true)], cap: ['<code>df[mask]</code> keeps the 3 True rows (labels 0, 2, 4).', '<code>df[mask]</code> 3 True rows-a vechukkum (labels 0, 2, 4).'] },
      { on: L.plen, pic: pic(tb({ mask: true, keep: true }), o2), vars: [lv('len(good)', L2s('number of rows kept', 'vechukkura rows'), '3', 'mask.sum()', true)], cap: ['Printed <b>3</b>.', '<b>3</b> print aachu.'] },
      { on: L.p, pic: pic(tb({ hi: [0, 2, 4] }), o2), vars: [lv('counts', 'value_counts()', 'Yes 3, No 2', L2s('count of each class', 'ovvoru class count')), lv('p', L2s('proportions', 'proportions'), 'Yes 0.6, No 0.4', '3/5, 2/5', true)], cap: ['<code>value_counts(normalize=True)</code>: Yes 3 of 5 = 0.6, No 2 of 5 = 0.4.', '<code>value_counts(normalize=True)</code>: Yes 5-la 3 = 0.6, No 5-la 2 = 0.4.'] },
      { on: L.pp, pic: pic(tb({ hi: [0, 2, 4] }), o3), vars: [lv('p["Yes"]', L2s('select by label', 'label-aal select'), '0.6', '', true)], cap: ['<code>p["Yes"]</code> reads one value of the Series by its label: <b>0.6</b>.', '<code>p["Yes"]</code> Series-la label vechu oru value padikkum: <b>0.6</b>.'] },
      { on: L.avg, pic: pic(tb({ group: 'Yes' }), o3), vars: [lv('Yes group', L2s('CGPAs of the placed', 'placed CGPAs'), '8.6, 7.8, 9.1', ''), lv('avg["Yes"]', L2s('their mean', 'avanga mean'), '8.5', '25.5 ÷ 3', true)], cap: ['<code>groupby("Placed")</code> splits the rows into two piles. Yes pile: 8.6, 7.8, 9.1 → mean 25.5 / 3 = <b>8.5</b>.', '<code>groupby("Placed")</code> rows-a rendu kuviyal-aa pirikkum. Yes kuviyal: 8.6, 7.8, 9.1 → mean 25.5 / 3 = <b>8.5</b>.'] },
      { on: L.avg, pic: pic(tb({ group: 'No' }), o3), vars: [lv('No group', L2s('CGPAs of the others', 'matha CGPAs'), '6.9, 6.2', ''), lv('avg["No"]', L2s('their mean', 'avanga mean'), '6.55', '13.1 ÷ 2', true)], cap: ['No pile: 6.9, 6.2 → mean 13.1 / 2 = <b>6.55</b> (the computer stores 6.550000000000001; <code>round(…, 2)</code> hides the tiny float error).', 'No kuviyal: 6.9, 6.2 → mean 13.1 / 2 = <b>6.55</b> (computer 6.550000000000001 nu vechukkum; <code>round(…, 2)</code> chinna float error-a maraikkum).'] },
      { on: L.pavg, pic: pic(tb(), o4), vars: [lv('output', L2s('everything printed', 'print aanadhu ellam'), '(5, 3) / 3 / 0.6 / 8.5 6.55', L2s('all checked by hand', 'ellam kaila check'), true)], cap: ['Done. Each printed number matches the hand working: the pandas line is just the formula.', 'Mudinjudhu. Print aana ovvoru number-um kai working-oda match: pandas line = formula dhaan.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines: code }, f)), { code: true, title: 'The code', speed: 2800 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Mean', R`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i`, 'The average; df["col"].mean().'],
  ['Median', R`\text{median} = x_{((n+1)/2)}\ (n \text{ odd}),\quad \tfrac12\big(x_{(n/2)} + x_{(n/2+1)}\big)\ (n \text{ even})`, 'Middle of the sorted values; robust to outliers.'],
  ['Mode', R`\text{mode} = \arg\max_v \ \text{count}(v)`, 'Most frequent value; df["col"].mode().'],
  ['Variance', R`\sigma^2 = \frac{\sum (x_i - \mu)^2}{n},\qquad s^2 = \frac{\sum (x_i - \bar{x})^2}{n-1}`, 'numpy divides by n; pandas .var() divides by n − 1.'],
  ['Standard deviation', R`s = \sqrt{s^2},\qquad \sigma = \sqrt{\sigma^2}`, 'Spread in the unit of the data; pandas .std() is s.'],
  ['Class proportion', R`p_i = \frac{n_i}{n} = \texttt{value\_counts(normalize=True)}`, 'Share of each class; the input of entropy and Gini.'],
  ['Entropy and Gini', R`H = -\sum_i p_i \log_2 p_i,\qquad G = 1 - \sum_i p_i^2`, 'Computed from the proportions or from a crosstab row.'],
  ['Group mean', R`\bar{x}_g = \frac{1}{n_g}\sum_{x \in g} x = \texttt{groupby(g)[col].mean()}`, 'The mean of each group.'],
];
const PH_TG = {
  'The average; df["col"].mean().': `Average; df["col"].mean().`,
  'Middle of the sorted values; robust to outliers.': `Sorted values-oda nadu; outliers-ku robust.`,
  'Most frequent value; df["col"].mode().': `Adhigama vara value; df["col"].mode().`,
  'numpy divides by n; pandas .var() divides by n − 1.': `numpy n-aal divide; pandas .var() n − 1-aal divide.`,
  'Spread in the unit of the data; pandas .std() is s.': `Data-voda unit-la spread; pandas .std() = s.`,
  'Share of each class; the input of entropy and Gini.': `Ovvoru class share; entropy, Gini-oda input.`,
  'Computed from the proportions or from a crosstab row.': `Proportions-la irundhu illa crosstab row-la irundhu kandupidikkalaam.`,
  'The mean of each group.': `Ovvoru group-oda mean.`,
};

LESSONS.push({
 num: 7, co: '—', k: 'K2', title: 'Pandas tables and plotting',
 sub: 'Load, inspect, filter, count, group and clean a data table with pandas, compute basic statistics by hand and in code, and read the four basic matplotlib plots',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
