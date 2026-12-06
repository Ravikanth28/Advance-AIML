/* Topic 4 · Matrices (Unit 0 · Maths and Python foundations) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data used by the slides, the Maths lab and the animations ── */
/* College canteen: 4 days × 3 items (Tea, Samosa, Vada). Price per item and profit per item in rupees. */
const ITEMS = ['Tea', 'Samosa', 'Vada'], DAYS = ['Day 1', 'Day 2', 'Day 3', 'Day 4'];
const S = [[20, 10, 15], [25, 12, 10], [30, 8, 20], [15, 14, 12]];
const PRICE = [10, 15, 8], PROFIT = [3, 5, 2], COST = 450;            // running cost of the canteen per day
const PP = [[10, 3], [15, 5], [8, 2]];                                 // columns: price, profit
/* marks table (test, assignment, lab) and the weightage */
const STU = ['Anu', 'Bala', 'Chitra'], PARTS = ['Test', 'Assignment', 'Lab'];
const MARKS = [[80, 90, 70], [60, 75, 85], [92, 88, 95]], WT = [0.5, 0.2, 0.3];
/* small matrices for the hand working */
const A23 = [[1, 2, 3], [4, 5, 6]], B32 = [[7, 8], [9, 10], [11, 12]];
const A2 = [[2, 1], [0, 3]], B2 = [[1, 4], [2, 5]];
const K = [[4, 7], [2, 6]];

/* ── maths helpers (JS versions of the formulas) ── */
const nice = x => { const r = Math.round(x * 10000) / 10000; return String(Object.is(r, -0) ? 0 : r); };
const dot = (u, v) => u.reduce((s, a, k) => s + a * v[k], 0);
const mv = (A, x) => A.map(r => dot(r, x));
const mm = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0)));
const tr = A => A[0].map((_, j) => A.map(r => r[j]));
const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
const inv2 = M => { const d = det2(M); return Math.abs(d) < 1e-12 ? null : [[M[1][1] / d, -M[0][1] / d], [-M[1][0] / d, M[0][0] / d]]; };
/* TeX of a matrix / column vector (for tex() inside template strings) */
const bm = A => `\\begin{bmatrix}${A.map(r => r.map(nice).join(' & ')).join(' \\\\ ')}\\end{bmatrix}`;
const bv = v => bm(v.map(x => [x]));
/* row i · column j written out: 1·7 + 2·9 + 3·11 */
const rcTex = (A, B, i, j) => A[i].map((a, k) => `${nice(a)}\\cdot${nice(B[k][j])}`).join(' + ');
const rvTex = (row, x) => row.map((a, k) => `${nice(a)}\\cdot${nice(x[k])}`).join(' + ');

/* ── a matrix drawn as HTML with brackets; rows / columns / one cell can be lit ── */
const BG = { row: '#dbeafe', col: '#fde68a', both: '#fdba74', res: '#bbf7d0', bad: '#fecaca' };
const mxh = (A, o = {}) => {
  const rows = o.rows || [], cols = o.cols || [], m = A.length, n = A[0].length;
  const cellHtml = (v, i, j) => {
    const R = rows.includes(i), C = cols.includes(j), on = (o.cell && o.cell[0] === i && o.cell[1] === j) || (o.cells || []).some(c => c[0] === i && c[1] === j);
    const bg = on ? (o.cellBg || BG.res) : R && C ? BG.both : R ? BG.row : C ? BG.col : 'transparent';
    const show = o.hide && o.hide(i, j) ? (o.q || '?') : nice(v);
    const br = `${j === 0 ? 'border-left:3px solid #344054;' : ''}${j === n - 1 ? 'border-right:3px solid #344054;' : ''}${i === 0 ? (j === 0 ? 'border-top-left-radius:7px;' : j === n - 1 ? 'border-top-right-radius:7px;' : '') : ''}${i === m - 1 ? (j === 0 ? 'border-bottom-left-radius:7px;' : j === n - 1 ? 'border-bottom-right-radius:7px;' : '') : ''}`;
    return `<td style="padding:0 2px;${br}"><div style="margin:2px;padding:4px 8px;min-width:30px;text-align:center;border-radius:6px;font-family:var(--mono);background:${bg};font-weight:${on || R || C ? 700 : 400}">${show}</div></td>`;
  };
  const head = o.colNames ? `<tr>${o.rowNames ? '<td></td>' : ''}${o.colNames.map((c, j) => `<td style="font-size:.72em;text-align:center;padding:0 4px;color:${cols.includes(j) ? '#b45309' : 'var(--muted)'};font-weight:${cols.includes(j) ? 700 : 400}">${c}</td>`).join('')}</tr>` : '';
  const body = A.map((r, i) => `<tr>${o.rowNames ? `<td style="font-size:.72em;padding-right:6px;white-space:nowrap;color:${rows.includes(i) ? '#1d4ed8' : 'var(--muted)'};font-weight:${rows.includes(i) ? 700 : 400}">${o.rowNames[i]}</td>` : ''}${r.map((v, j) => cellHtml(v, i, j)).join('')}</tr>`).join('');
  return `<div style="display:inline-block;vertical-align:middle;text-align:center;margin:4px 6px">${o.name ? `<div class="lhead">${o.name}</div>` : ''}<table style="border-collapse:separate;border-spacing:0;display:inline-table">${head}${body}</table></div>`;
};
const colv = (v, o) => mxh(v.map(x => [x]), o);
const op = s => `<span style="font-size:1.5em;margin:0 4px;vertical-align:middle">${s}</span>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const salesTable = `<table class="t"><tr><th></th>${ITEMS.map((x, j) => `<th>${x} (₹${PRICE[j]})</th>`).join('')}</tr>${S.map((r, i) => `<tr><td><b>${DAYS[i]}</b></td>${r.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</table>`;
const marksTable = `<table class="t"><tr><th></th>${PARTS.map((x, j) => `<th>${x} (×${WT[j]})</th>`).join('')}</tr>${MARKS.map((r, i) => `<tr><td><b>${STU[i]}</b></td>${r.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</table>`;

/* ── Python shared by the code trace and the examples ── */
const MATMUL_PY = `def matmul(A, B):
    m, n, p = len(A), len(B), len(B[0])
    C = [[0] * p for _ in range(m)]
    for i in range(m):
        for j in range(p):
            for k in range(n):
                C[i][j] = C[i][j] + A[i][k] * B[k][j]
    return C`;

/* ---------- Real life first ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? The canteen bill and the marks sheet', b: `
    <p class="big">Murugan anna runs the college canteen. He sells <b>tea (₹10)</b>, <b>samosa (₹15)</b> and <b>vada (₹8)</b>. His notebook has the sales of 4 days:</p>
    ${salesTable}
    <p>To find each day's money he does <b>row × prices</b>: Day 1 = 20×10 + 10×15 + 15×8 = <b>₹470</b>. Four days, three items: <b>12 multiplications</b>. A big canteen with 30 days and 40 items needs 1200. A <b>matrix</b> does all of them in one step:</p>
    <div class="fbox">${T(R`\underbrace{\begin{bmatrix}20&10&15\\25&12&10\\30&8&20\\15&14&12\end{bmatrix}}_{\text{sales } S\ (4\times3)}\underbrace{\begin{bmatrix}10\\15\\8\end{bmatrix}}_{\text{prices } p} = \begin{bmatrix}470\\510\\580\\456\end{bmatrix}\ \text{rupees per day}`)}</div>
    <p>The canteen needs <b>₹450 a day</b> to run (milk, gas, salary). Day 4 earned only ₹456: just safe. One multiplication of a <b>table</b> by a <b>list</b> told him that.</p>
    <p>The same thing happens with your <b>marks</b>: test 50%, assignment 20%, lab 30%. Marks table × weightage = final marks of the whole class at once.</p>
    <div class="remember"><b>Matrix = a table of numbers.</b> In ML every dataset is a matrix (rows = examples, columns = features), and every model multiplies that matrix by its weights. In this topic you learn to add, transpose, multiply and invert matrices by hand, and do the same in Python with numpy.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real ML systems:</b></p>
    <div class="uses"><div>🖼️ <b>Photo</b>: a grey image is a matrix of pixel values</div><div>🎬 <b>Recommendation</b>: users × movies rating matrix</div><div>🧠 <b>Neural network</b>: each layer is y = W x + b</div><div>📊 <b>Excel sheet</b>: rows and columns are already a matrix</div></div>`,
  tb: `
    <p class="big">Murugan anna college canteen nadathuraaru. <b>Tea (₹10)</b>, <b>samosa (₹15)</b>, <b>vada (₹8)</b> vikkuraaru. Avaru notebook-la 4 naal sales:</p>
    ${salesTable}
    <p>Ovvoru naal panam kandupidikka <b>row × prices</b> pannuraaru: Day 1 = 20×10 + 10×15 + 15×8 = <b>₹470</b>. 4 naal, 3 items: <b>12 multiplications</b>. 30 naal, 40 items irukura periya canteen-ku 1200 venum. <b>Matrix</b> ella multiplications-ayum ore step-la pannidum:</p>
    <div class="fbox">${T(R`\underbrace{\begin{bmatrix}20&10&15\\25&12&10\\30&8&20\\15&14&12\end{bmatrix}}_{\text{sales } S\ (4\times3)}\underbrace{\begin{bmatrix}10\\15\\8\end{bmatrix}}_{\text{prices } p} = \begin{bmatrix}470\\510\\580\\456\end{bmatrix}\ \text{rupees per day}`)}</div>
    <p>Canteen nadatha oru naalaikku <b>₹450</b> venum (paal, gas, salary). Day 4 ₹456 dhaan: just safe. Oru <b>table</b>-a oru <b>list</b>-aal multiply pannadhe idha sollidichu.</p>
    <p>Unga <b>marks</b>-layum idhe dhaan: test 50%, assignment 20%, lab 30%. Marks table × weightage = mottha class-oda final marks ore thadava.</p>
    <div class="remember"><b>Matrix = numbers-oda table.</b> ML-la ovvoru dataset-um oru matrix (rows = examples, columns = features); ovvoru model-um andha matrix-a weights-aal multiply pannum. Indha topic-la matrices-a add, transpose, multiply, invert panna kaila-yum, numpy vechu Python-layum kathukkuveenga.</div>
    <p style="margin:12px 0 4px"><b>Real ML systems-la idhe idea:</b></p>
    <div class="uses"><div>🖼️ <b>Photo</b>: grey image = pixel values-oda matrix</div><div>🎬 <b>Recommendation</b>: users × movies rating matrix</div><div>🧠 <b>Neural network</b>: ovvoru layer-um y = W x + b</div><div>📊 <b>Excel sheet</b>: rows, columns already oru matrix</div></div>`,
  help: { say: 'Each day\'s money is one row of the sales table multiplied item by item with the price list and added: a dot product (Topic 3). A matrix times a vector does this for every row at once.',
    words: [['Matrix', L2s('a rectangular table of numbers arranged in rows and columns', 'rows, columns-la arrange panna numbers-oda rectangle table')], ['Revenue', L2s('money collected from sales = quantity × price, added over items', 'sales-la vandha panam = quantity × price, ella items-um add')]],
    steps: [['Day 1: row 1 · prices.', R`20(10) + 10(15) + 15(8) = 200 + 150 + 120 = 470`], ['Day 2: row 2 · prices.', R`25(10) + 12(15) + 10(8) = 250 + 180 + 80 = 510`], ['Day 3: row 3 · prices.', R`30(10) + 8(15) + 20(8) = 300 + 120 + 160 = 580`], ['Day 4: row 4 · prices.', R`15(10) + 14(15) + 12(8) = 150 + 210 + 96 = 456`], ['Total for 4 days, and the check against ₹450 a day.', R`470 + 510 + 580 + 456 = 2016,\quad \min = 456 \ge 450`]],
    answer: 'Revenue = [470, 510, 580, 456]; total ₹2016. Every day covers the ₹450 cost, Day 4 only just.',
    tg: { say: 'Ovvoru naal panam = sales table-oda oru row-a price list-oda item by item multiply panni add pannradhu: dot product (Topic 3). Matrix × vector idha ella rows-ukkum ore thadava pannum.',
      steps: ['Day 1: row 1 · prices.', 'Day 2: row 2 · prices.', 'Day 3: row 3 · prices.', 'Day 4: row 4 · prices.', '4 naal total, ₹450 cost-oda compare.'],
      answer: 'Revenue = [470, 510, 580, 456]; total ₹2016. Ella naalum ₹450 cost-a cover pannudhu, Day 4 just-aa dhaan.' } },
  check: { q: 'Which multiplication gives the money of Day 4?', opts: ['15×10 + 14×15 + 12×8', '15×10 + 14×10 + 12×10', '20×15 + 25×14 + 30×12'], ans: 0,
    why: 'Row 4 (15 tea, 14 samosa, 12 vada) is multiplied item by item with the prices (10, 15, 8) and added: 456.', hint: 'Take the Day 4 row and pair each count with its own price.',
    tg: { q: 'Day 4 panam endha multiplication-la varum?', why: 'Row 4 (15 tea, 14 samosa, 12 vada)-a prices (10, 15, 8)-oda item by item multiply panni add: 456.', hint: 'Day 4 row-a eduthu ovvoru count-ayum adhoda price-oda jodi serunga.' } } };

/* ---------- Maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`A = [a_{ij}]_{m\times n}`, 'A = np.array([[1, 2, 3], [4, 5, 6]])', 'a matrix: a list of rows', 'matrix: rows-oda list'],
  ['#6d4bc2', R`m \times n`, 'A.shape  # (2, 3)', 'the shape: (rows, columns)', 'shape: (rows, columns)'],
  ['#0f766e', R`a_{ij}`, 'A[i][j]   or   A[i, j]', 'one element; Python counts from 0, so a₂₃ is A[1][2]', 'oru element; Python 0-la irundhu ennum, so a₂₃ = A[1][2]'],
  ['#d97706', R`A^{T}`, 'A.T', 'transpose: rows become columns', 'transpose: rows columns aagum'],
  ['#c9403a', R`\sum_{k} a_{ik} b_{kj}`, 'for k in range(n): C[i][j] += A[i][k] * B[k][j]', 'row i of A · column j of B (one entry of AB)', 'A-oda row i · B-oda column j (AB-la oru entry)'],
  ['#c9403a', R`AB`, 'A @ B   or   np.matmul(A, B)', 'the whole matrix product', 'mottha matrix product'],
  ['#667085', R`a_{ij} b_{ij}`, 'A * B', 'element-wise product (NOT the matrix product)', 'element-wise product (matrix product ILLA)'],
  ['#0f766e', R`I_n`, 'np.eye(n)', 'identity matrix', 'identity matrix'],
  ['#6d4bc2', R`\det A,\ A^{-1}`, 'np.linalg.det(A), np.linalg.inv(A)', 'determinant and inverse', 'determinant, inverse'],
  ['#2e44b8', R`x = A^{-1}b`, 'np.linalg.solve(A, b)', 'solve the linear system A x = b', 'A x = b system-a solve pannu'],
];
const escc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escc(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every matrix idea is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of maths with the Python that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru maths piece-ayum adha kandupidikura Python-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to turn matrix maths into code:</b> a subscript becomes an index (minus 1, because Python starts at 0), Σ over k becomes a <code>for k</code> loop that adds, "for every entry" becomes two loops over i and j, and in numpy the whole thing is just <code>@</code>.', '<b>Matrix maths-a code-aa maatha:</b> subscript → index (1 kazhichu, Python 0-la start), k mela Σ → add panra <code>for k</code> loop, "ovvoru entry-kkum" → i, j mela rendu loops, numpy-la ellame verum <code>@</code>.')}</div>`,
  help: { say: 'The triple loop is the definition of the matrix product written in Python. numpy runs the same loops in fast compiled code when you write A @ B.',
    formula: [[R`(AB)_{ij} = \sum_{k=1}^{n} a_{ik}\,b_{kj}`, L2s('one entry of the product', 'product-la oru entry')]],
    steps: [['Two loops pick the entry (i, j) of C.', R`i = 1..m,\quad j = 1..p`], ['The inner loop adds n products.', R`c_{ij} = a_{i1}b_{1j} + \dots + a_{in}b_{nj}`], ['Total work.', R`m \cdot p \cdot n \text{ multiplications}`], ['Python index = maths index − 1.', R`a_{23} \to \texttt{A[1][2]}`]],
    answer: 'Two loops choose the entry, the third loop is the Σ; numpy writes all of it as A @ B.',
    tg: { say: 'Moonu loop = matrix product definition-a Python-la ezhudhunadhu. A @ B ezhudhuna numpy adhe loops-a fast compiled code-la run pannum.',
      steps: ['Rendu loops C-la (i, j) entry-a choose pannum.', 'Ulla irukura loop n products-a add pannum.', 'Mottha velai.', 'Python index = maths index − 1.'],
      answer: 'Rendu loops entry-a choose pannum, moonaavadhu loop dhaan Σ; numpy idhu ellathaiyum A @ B nu ezhudhum.' } },
  check: { q: 'Which line computes the matrix product of two numpy arrays A and B?', opts: ['<code>A * B</code>', '<code>A @ B</code>', '<code>A.T</code>'], ans: 1,
    why: '<code>@</code> (or np.matmul) is the row-by-column product. <code>*</code> only multiplies matching positions.', hint: 'One of them is element-wise, one is row × column.',
    tg: { q: 'Rendu numpy arrays A, B-oda matrix product endha line?', why: '<code>@</code> (illa np.matmul) dhaan row-by-column product. <code>*</code> same position-la irukuradha mattum multiply pannum.', hint: 'Onnu element-wise, onnu row × column.' } } };

/* ---------- the slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'The problem', t: 'Words we need for tables of numbers', b: `
    <p class="big">In Topic 3 a <b>vector</b> was one list of numbers, and the <b>dot product</b> multiplied two lists item by item and added. Now we stack many vectors into a <b>table</b>.</p>
    <div class="glossary">
      <div><b>Matrix</b>A table of numbers in rows and columns, written inside square brackets. Capital letter: A, S, X, W.</div>
      <div><b>Row / column</b>A row goes left → right; a column goes top → bottom.</div>
      <div><b>Shape (order) m × n</b>m rows and n columns. Our sales table is 4 × 3. Always rows first.</div>
      <div><b>Element a<sub>ij</sub></b>The number in row i and column j. s<sub>23</sub> = 10 (Day 2, Vada).</div>
      <div><b>Data matrix X</b>Rows = examples (people, days, houses), columns = features (age, price, …).</div>
      <div><b>Transpose Aᵀ</b>Flip: rows become columns.</div>
      <div><b>Matrix product AB</b>Every entry is (row of A) · (column of B), a dot product.</div>
      <div><b>Identity I</b>1s on the diagonal, 0 elsewhere. Multiplying by I changes nothing.</div>
      <div><b>Inverse A⁻¹</b>The matrix that undoes A: A A⁻¹ = I.</div>
      <div><b>Determinant det A</b>One number from a square matrix. det = 0 means no inverse.</div>
    </div>
    <div class="remember"><b>Our goal:</b> read a dataset as a matrix, multiply matrices by the row-by-column rule (by hand and with <code>@</code>), find a 2 × 2 inverse, solve two equations in two unknowns, and see why a neural network layer is just y = W x + b.</div>`,
    tb: `
    <p class="big">Topic 3-la <b>vector</b> = numbers-oda oru list; <b>dot product</b> rendu lists-a item by item multiply panni add pannuchu. Ippo niraiya vectors-a adukki oru <b>table</b> aakkrom.</p>
    <div class="glossary">
      <div><b>Matrix</b>Rows, columns-la numbers irukura table, square brackets-kulla ezhudhuvom. Capital letter: A, S, X, W.</div>
      <div><b>Row / column</b>Row left → right pogum; column top → bottom pogum.</div>
      <div><b>Shape (order) m × n</b>m rows, n columns. Namma sales table 4 × 3. Eppovum rows modhalla.</div>
      <div><b>Element a<sub>ij</sub></b>Row i, column j-la irukura number. s<sub>23</sub> = 10 (Day 2, Vada).</div>
      <div><b>Data matrix X</b>Rows = examples (aatkal, naal, veedu), columns = features (vayasu, vilai, …).</div>
      <div><b>Transpose Aᵀ</b>Flip: rows columns aagum.</div>
      <div><b>Matrix product AB</b>Ovvoru entry-um (A-oda row) · (B-oda column), oru dot product.</div>
      <div><b>Identity I</b>Diagonal-la 1, matha idathula 0. I-aal multiply panna edhuvum maaradhu.</div>
      <div><b>Inverse A⁻¹</b>A pannadha undo pannura matrix: A A⁻¹ = I.</div>
      <div><b>Determinant det A</b>Square matrix-la irundhu varra oru number. det = 0 na inverse illa.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> dataset-a matrix-aa padikkanum, row-by-column rule-aal matrices-a multiply pannanum (kaila-yum <code>@</code>-aalum), 2 × 2 inverse kandupidikkanum, rendu unknowns-oda rendu equations solve pannanum, neural network layer verum y = W x + b nu purinjukkanum.</div>`,
    help: { say: 'A matrix is many vectors stacked together. Every operation in this topic is built from the dot product you already know.',
      words: [['Order', L2s('another name for the shape m × n of a matrix', 'matrix-oda shape m × n-ku innoru peru')], ['Square matrix', L2s('same number of rows and columns (2 × 2, 3 × 3)', 'rows, columns same ennikkai (2 × 2, 3 × 3)')], ['Diagonal', L2s('the entries a₁₁, a₂₂, a₃₃, … from top-left to bottom-right', 'top-left-la irundhu bottom-right varaikkum a₁₁, a₂₂, a₃₃, … entries')]],
      steps: [['A vector is one list (Topic 3).', R`p = (10, 15, 8)`], ['Stack 4 lists (one per day) and you get a matrix.', R`S \text{ has 4 rows, 3 columns: } 4 \times 3`], ['One element: row 2, column 3.', R`s_{23} = 10`], ['Dot product of a row with p (Topic 3).', R`(25, 12, 10)\cdot(10, 15, 8) = 510`]],
      answer: 'A matrix = vectors stacked as rows. Its shape is rows × columns; a_ij is row i, column j.',
      tg: { say: 'Matrix = niraiya vectors-a serthu adukkunadhu. Indha topic-la ella operation-um ungalukku theriyura dot product-la irundhu dhaan varudhu.',
        steps: ['Vector = oru list (Topic 3).', '4 lists (ovvoru naalukkum onnu) adukkuna matrix kidaikkum.', 'Oru element: row 2, column 3.', 'Oru row-oda p dot product (Topic 3).'],
        answer: 'Matrix = rows-aa adukkuna vectors. Shape = rows × columns; a_ij = row i, column j.' } } },

  { k: 'New word', t: 'Matrix: a table of numbers (and a dataset)', b: `
    ${wordBox('Matrix', 'A table of numbers with <b>rows</b> and <b>columns</b>. We say its <b>shape</b> as "rows × columns" and point to one number by its row and column.', `${T(R`A = [a_{ij}]_{m\times n}`)}: m rows, n columns; ${T(R`a_{ij}`)} = the number in row i, column j. Example: ${T(R`A = \begin{bmatrix}1&2&3\\4&5&6\end{bmatrix}`)} is 2 × 3 and ${T(R`a_{23} = 6`)}.`, 'A dataset is a matrix <b>X</b>: one row per example, one column per feature. 150 flowers with 4 measurements = a 150 × 4 matrix. In numpy <code>X.shape</code> gives <code>(150, 4)</code>.', { plain: '<b>Rows</b>, <b>columns</b> irukura numbers table. Adhoda <b>shape</b>-a "rows × columns" nu solluvom; oru number-a adhoda row, column vechu kaattuvom.', ml: 'Dataset = oru matrix <b>X</b>: ovvoru example-kkum oru row, ovvoru feature-kkum oru column. 4 measurements-oda 150 flowers = 150 × 4 matrix. numpy-la <code>X.shape</code> = <code>(150, 4)</code>.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the sales matrix with the part we talk about lit. <b>Left:</b> the working. <b>Right:</b> each value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> sales matrix, pesura part light aagum. <b>Left:</b> working. <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.')}</p>
    <div class="anim" data-anim="table"></div>`,
    help: { say: 'Read a matrix like a cinema ticket: row first, then seat (column). a₂₃ means row 2, column 3.',
      words: [['Element', L2s('one number inside the matrix', 'matrix-kulla oru number')], ['Index', L2s('the position number of a row or a column', 'row illa column-oda position number')], ['Feature', L2s('one measured property; one column of X', 'oru measure panna property; X-la oru column')]],
      symbols: [[T('m'), L2s('number of rows', 'rows ennikkai'), '4 (days)'], [T('n'), L2s('number of columns', 'columns ennikkai'), '3 (items)'], [T(R`s_{ij}`), L2s('sales in row i, column j', 'row i, column j-la sales'), R`s_{23} = 10`]],
      steps: [['Shape of the sales matrix.', R`S \in \mathbb{R}^{4\times 3}`], ['Row 2 is one example: all sales of Day 2.', R`(25,\ 12,\ 10)`], ['Column 1 is one feature: tea on every day.', R`(20,\ 25,\ 30,\ 15)^T`], ['Element s₂₃: Day 2, Vada.', R`s_{23} = 10`], ['Order matters: s₃₂ is Day 3, Samosa.', R`s_{32} = 8 \ne s_{23}`], ['Python counts from 0.', R`s_{23} \to \texttt{S[1][2]} = 10`]],
      answer: 'S is 4 × 3; s₂₃ = 10, s₃₂ = 8; in Python s₂₃ is S[1][2].',
      tg: { say: 'Matrix-a cinema ticket maadhiri padinga: modhalla row, appuram seat (column). a₂₃ = row 2, column 3.',
        steps: ['Sales matrix shape.', 'Row 2 oru example: Day 2-oda ella sales.', 'Column 1 oru feature: ella naalum tea.', 'Element s₂₃: Day 2, Vada.', 'Order mukkiyam: s₃₂ = Day 3, Samosa.', 'Python 0-la irundhu ennum.'],
        answer: 'S 4 × 3; s₂₃ = 10, s₃₂ = 8; Python-la s₂₃ = S[1][2].' } },
    check: { q: 'In the sales matrix S, what is s₃₁ (row 3, column 1)?', opts: ['8', '30', '15'], ans: 1,
      why: 'Row 3 is Day 3: (30, 8, 20). Column 1 is Tea, so s₃₁ = 30.', hint: 'Go down to row 3 first, then across to column 1.',
      tg: { q: 'Sales matrix S-la s₃₁ (row 3, column 1) enna?', why: 'Row 3 = Day 3: (30, 8, 20). Column 1 = Tea, so s₃₁ = 30.', hint: 'Modhalla keezha row 3-ku ponga, appuram column 1-ku.' } } },

  { k: 'Step 1 of the theory', t: 'Adding matrices, and multiplying by a number', b: `
    <p>The canteen has two counters, <b>A</b> (main block) and <b>B</b> (hostel). Sales of tea and samosa on 2 days:</p>
    <div class="fbox">${T(R`A = \begin{bmatrix}20&10\\25&12\end{bmatrix},\quad B = \begin{bmatrix}18&14\\22&9\end{bmatrix},\quad A + B = \begin{bmatrix}20+18&10+14\\25+22&12+9\end{bmatrix} = \begin{bmatrix}38&24\\47&21\end{bmatrix}`)}</div>
    <ul class="pts">
      <li><b>Addition</b>: add the numbers in the <b>same position</b>. Only for matrices of the <b>same shape</b>: a 2 × 3 cannot be added to a 3 × 2.</li>
      <li><b>Scalar multiplication</b>: a <b>scalar</b> is a single number. Multiply <b>every</b> entry by it. Prices go up by 10%: ${T(R`1.1\,p = 1.1\begin{bmatrix}10\\15\\8\end{bmatrix} = \begin{bmatrix}11\\16.5\\8.8\end{bmatrix}`)}</li>
      <li>Rules: ${T(R`A + B = B + A`)}, ${T(R`k(A + B) = kA + kB`)}, ${T(R`A - A = 0`)} (the zero matrix).</li>
    </ul>
    <div class="remember"><b>In ML:</b> updating weights in training is exactly this: ${T(R`W_{\text{new}} = W - \eta\, G`)} (a scalar times a matrix, then a subtraction, entry by entry). You meet it in gradient descent.</div>`,
    tb: `
    <p>Canteen-ku rendu counters, <b>A</b> (main block), <b>B</b> (hostel). 2 naal tea, samosa sales:</p>
    <div class="fbox">${T(R`A = \begin{bmatrix}20&10\\25&12\end{bmatrix},\quad B = \begin{bmatrix}18&14\\22&9\end{bmatrix},\quad A + B = \begin{bmatrix}20+18&10+14\\25+22&12+9\end{bmatrix} = \begin{bmatrix}38&24\\47&21\end{bmatrix}`)}</div>
    <ul class="pts">
      <li><b>Addition</b>: <b>same position</b>-la irukura numbers-a add pannunga. <b>Same shape</b> matrices-ku mattum dhaan: 2 × 3-oda 3 × 2-a add panna mudiyaadhu.</li>
      <li><b>Scalar multiplication</b>: <b>scalar</b> = oru thani number. <b>Ovvoru</b> entry-ayum adhaal multiply pannunga. Prices 10% yerudhu: ${T(R`1.1\,p = 1.1\begin{bmatrix}10\\15\\8\end{bmatrix} = \begin{bmatrix}11\\16.5\\8.8\end{bmatrix}`)}</li>
      <li>Rules: ${T(R`A + B = B + A`)}, ${T(R`k(A + B) = kA + kB`)}, ${T(R`A - A = 0`)} (zero matrix).</li>
    </ul>
    <div class="remember"><b>ML-la:</b> training-la weights update pannradhu idhe dhaan: ${T(R`W_{\text{new}} = W - \eta\, G`)} (scalar × matrix, appuram subtraction, entry by entry). Gradient descent-la paapeenga.</div>`,
    help: { say: 'Addition and scalar multiplication work entry by entry, like adding two attendance sheets of the same format.',
      words: [['Scalar', L2s('a single number (not a list, not a table)', 'oru thani number (list illa, table illa)')], ['Same shape', L2s('same number of rows AND same number of columns', 'rows ennikkai-um columns ennikkai-um same')]],
      formula: [[R`(A+B)_{ij} = a_{ij} + b_{ij}`, L2s('add the same positions', 'same positions-a add')], [R`(kA)_{ij} = k\,a_{ij}`, L2s('multiply every entry by k', 'ovvoru entry-ayum k-aal multiply')]],
      steps: [['Top-left entry.', R`20 + 18 = 38`], ['Top-right entry.', R`10 + 14 = 24`], ['Bottom row.', R`25 + 22 = 47,\quad 12 + 9 = 21`], ['10% price rise: multiply each price by 1.1.', R`1.1(10, 15, 8) = (11, 16.5, 8.8)`], ['Shapes must match for +.', R`(2\times3) + (3\times2) \text{ is not defined}`]],
      answer: 'A + B = [[38, 24], [47, 21]]; 1.1 p = (11, 16.5, 8.8).',
      tg: { say: 'Addition-um scalar multiplication-um entry by entry dhaan, same format-la irukura rendu attendance sheets-a add pannra maadhiri.',
        steps: ['Top-left entry.', 'Top-right entry.', 'Bottom row.', '10% price yetram: ovvoru price-ayum 1.1-aal multiply.', '+ pannanum-na shapes match aaganum.'],
        answer: 'A + B = [[38, 24], [47, 21]]; 1.1 p = (11, 16.5, 8.8).' } },
    check: { q: 'Can a 2 × 3 matrix be added to a 3 × 2 matrix?', opts: [['Yes, the answer is 2 × 2', 'Aamaa, answer 2 × 2'], ['No, the shapes must be the same', 'Illa, shapes same-aa irukkanum'], ['Yes, the answer is 3 × 3', 'Aamaa, answer 3 × 3']], ans: 1,
      why: 'Addition pairs entries in the same position, so both matrices need the same rows and the same columns.', hint: 'Can every entry of the first find a partner in the same place in the second?',
      tg: { q: '2 × 3 matrix-oda 3 × 2 matrix-a add panna mudiyumaa?', why: 'Addition same position entries-a jodi serkkum, so rendukkum same rows, same columns venum.', hint: 'First-la ovvoru entry-kkum second-la same idathula jodi irukkaa?' } } },

  { k: 'Step 2 of the theory', t: 'Transpose: turn rows into columns', b: `
    <p>The owner wants the table the other way round: <b>items as rows, days as columns</b>. That is the <b>transpose</b> ${T(R`S^T`)}.</p>
    <div class="fbox">${T(R`S = \begin{bmatrix}20&10&15\\25&12&10\\30&8&20\\15&14&12\end{bmatrix}_{4\times3} \quad\Rightarrow\quad S^T = \begin{bmatrix}20&25&30&15\\10&12&8&14\\15&10&20&12\end{bmatrix}_{3\times4}`)}</div>
    <ul class="pts">
      <li>Rule: ${T(R`(A^T)_{ij} = a_{ji}`)}. Row 1 of S becomes column 1 of Sᵀ. The shape flips: <b>m × n → n × m</b>.</li>
      <li>Transpose twice and you are back: ${T(R`(A^T)^T = A`)}. Also ${T(R`(A + B)^T = A^T + B^T`)} and ${T(R`(AB)^T = B^T A^T`)} (the order reverses).</li>
      <li>A column vector ${T('p')} (3 × 1) becomes a row vector ${T(R`p^T`)} (1 × 3). The dot product of Topic 3 is ${T(R`u\cdot v = u^T v`)}: (1 × 3)(3 × 1) = 1 × 1, one number.</li>
      <li>A matrix with ${T(R`A^T = A`)} is <b>symmetric</b> (for example a distance table between cities).</li>
    </ul>`,
    tb: `
    <p>Owner table-a thiruppi venum nu solraaru: <b>items rows-aa, days columns-aa</b>. Adhu dhaan <b>transpose</b> ${T(R`S^T`)}.</p>
    <div class="fbox">${T(R`S = \begin{bmatrix}20&10&15\\25&12&10\\30&8&20\\15&14&12\end{bmatrix}_{4\times3} \quad\Rightarrow\quad S^T = \begin{bmatrix}20&25&30&15\\10&12&8&14\\15&10&20&12\end{bmatrix}_{3\times4}`)}</div>
    <ul class="pts">
      <li>Rule: ${T(R`(A^T)_{ij} = a_{ji}`)}. S-oda row 1, Sᵀ-la column 1 aagum. Shape flip aagum: <b>m × n → n × m</b>.</li>
      <li>Rendu thadava transpose panna thirumba adhe: ${T(R`(A^T)^T = A`)}. Kooda ${T(R`(A + B)^T = A^T + B^T`)}, ${T(R`(AB)^T = B^T A^T`)} (order thirumbum).</li>
      <li>Column vector ${T('p')} (3 × 1) row vector ${T(R`p^T`)} (1 × 3) aagum. Topic 3 dot product = ${T(R`u\cdot v = u^T v`)}: (1 × 3)(3 × 1) = 1 × 1, oru number.</li>
      <li>${T(R`A^T = A`)} aana matrix <b>symmetric</b> (udhaaranam: oorgalukku naduvula distance table).</li>
    </ul>`,
    help: { say: 'Transpose = write each row as a column. The entry at (i, j) moves to (j, i), so the shape flips.',
      words: [['Transpose', L2s('swap rows and columns', 'rows, columns-a swap pannu')], ['Symmetric', L2s('a matrix equal to its own transpose', 'thannoda transpose-kku equal-aana matrix')]],
      formula: [[R`(A^T)_{ij} = a_{ji}`, L2s('row and column numbers swap', 'row, column numbers swap aagum')], [R`(AB)^T = B^T A^T`, L2s('the order reverses', 'order thirumbum')]],
      steps: [['Shape flips.', R`4\times3 \to 3\times4`], ['Row 1 of S becomes column 1.', R`(20, 10, 15) \to \begin{bmatrix}20\\10\\15\end{bmatrix}`], ['One entry moves.', R`(S^T)_{21} = s_{12} = 10`], ['Dot product as a transpose product.', R`p^T p = 10^2 + 15^2 + 8^2 = 389`]],
      answer: 'Sᵀ is 3 × 4; (Sᵀ)₂₁ = s₁₂ = 10; pᵀp = 389.',
      tg: { say: 'Transpose = ovvoru row-ayum column-aa ezhudhu. (i, j)-la irukura entry (j, i)-ku pogum, so shape flip aagum.',
        steps: ['Shape flip.', 'S-oda row 1, column 1 aagudhu.', 'Oru entry nagarudhu.', 'Dot product = transpose product.'],
        answer: 'Sᵀ 3 × 4; (Sᵀ)₂₁ = s₁₂ = 10; pᵀp = 389.' } },
    check: { q: 'S is 4 × 3. What is the shape of Sᵀ?', opts: ['4 × 3', '3 × 4', '12 × 1'], ans: 1,
      why: 'Transpose swaps rows and columns: 4 × 3 becomes 3 × 4.', hint: 'Rows become columns.',
      tg: { q: 'S 4 × 3. Sᵀ-oda shape enna?', why: 'Transpose rows, columns-a swap pannum: 4 × 3 → 3 × 4.', hint: 'Rows columns aagum.' } } },

  { k: 'New word', t: 'Matrix × vector = a dot product for every row', b: `
    ${wordBox('Matrix × vector', 'Take each row of the matrix, do a <b>dot product</b> with the vector (Topic 3), and write the answers one below the other.', `${T(R`(Ax)_i = \sum_{j=1}^{n} a_{ij}x_j`)}. Shapes: ${T(R`(m\times n)(n\times 1) = m\times 1`)}. The vector must have as many entries as the matrix has columns.`, 'A linear model predicts ŷ = w · x for one example. For the whole data matrix X it is <b>ŷ = X w</b>: the predictions for all rows in one multiplication. numpy: <code>X @ w</code>.', { plain: 'Matrix-oda ovvoru row-ayum eduthu vector-oda <b>dot product</b> (Topic 3) pannunga, answers-a onnu keezha onnaa ezhudhunga.', ml: 'Linear model oru example-ku ŷ = w · x predict pannum. Mottha data matrix X-ku <b>ŷ = X w</b>: ella rows-kkum predictions ore multiplication-la. numpy: <code>X @ w</code>.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Watch the lit row of S meet the price vector: the products are added and the answer drops into the result.', 'S-la light aana row price vector-a sandhikkudhu paarunga: products add aagi answer result-la vizhum.')}</p>
    <div class="anim" data-anim="matvec"></div>`,
    help: { say: 'Matrix times vector is not a new operation: it is the dot product of Topic 3, repeated once for every row.',
      words: [['Linear model', L2s('a prediction that is a weighted sum of the features: ŷ = w₁x₁ + w₂x₂ + …', 'features-oda weighted sum-aa varra prediction: ŷ = w₁x₁ + w₂x₂ + …')], ['Weights w', L2s('how much each feature counts; here the price of each item', 'ovvoru feature-um evlo mukkiyam; inga ovvoru item-oda price')]],
      formula: [[R`(Sp)_i = s_{i1}p_1 + s_{i2}p_2 + s_{i3}p_3`, L2s('row i · prices', 'row i · prices')]],
      symbols: [[T('S'), L2s('sales matrix: days × items', 'sales matrix: days × items'), '4 × 3'], [T('p'), L2s('price vector: one price per item', 'price vector: item-ku oru price'), '(10, 15, 8)'], [T('Sp'), L2s('money of each day', 'ovvoru naal panam'), '(470, 510, 580, 456)']],
      steps: [['Shapes fit: 3 columns, 3 prices.', R`(4\times3)(3\times1) = 4\times1`], ['Row 1.', R`20(10) + 10(15) + 15(8) = 470`], ['Row 2.', R`25(10) + 12(15) + 10(8) = 510`], ['Row 3.', R`30(10) + 8(15) + 20(8) = 580`], ['Row 4.', R`15(10) + 14(15) + 12(8) = 456`]],
      answer: 'S p = (470, 510, 580, 456): four predictions from one product.',
      tg: { say: 'Matrix × vector pudhu operation illa: Topic 3 dot product dhaan, ovvoru row-kkum oru thadava.',
        steps: ['Shapes fit: 3 columns, 3 prices.', 'Row 1.', 'Row 2.', 'Row 3.', 'Row 4.'],
        answer: 'S p = (470, 510, 580, 456): oru product-la naalu predictions.' } },
    check: { q: 'X has shape 100 × 5 and w has 5 entries. How many numbers does X @ w give?', opts: ['5', '100', '500'], ans: 1,
      why: 'One dot product per row: (100 × 5)(5 × 1) = 100 × 1, one prediction per example.', hint: 'Count the rows of X.',
      tg: { q: 'X shape 100 × 5, w-la 5 entries. X @ w evlo numbers tharum?', why: 'Ovvoru row-kkum oru dot product: (100 × 5)(5 × 1) = 100 × 1, example-ku oru prediction.', hint: 'X-oda rows-a ennunga.' } } },

  { k: 'Step 3 of the theory', t: 'Matrix × matrix: the row-by-column rule', b: `
    <p>${L2s('To multiply two matrices, every entry of the answer is <b>(row i of A) · (column j of B)</b>. Watch the lit row and the lit column: their products are added into the green cell.', 'Rendu matrices-a multiply panna, answer-oda ovvoru entry-um <b>(A-oda row i) · (B-oda column j)</b>. Light aana row-um column-um paarunga: avanga products add aagi green cell-la vizhum.')}</p>
    <div class="fbox">${T(R`(AB)_{ij} = \sum_{k=1}^{n} a_{ik}\,b_{kj} = a_{i1}b_{1j} + a_{i2}b_{2j} + \dots + a_{in}b_{nj}`)}</div>
    <div class="anim" data-anim="rowcol"></div>
    <p>${L2s('<b>Canteen:</b> put price and profit side by side as a 3 × 2 matrix P. Then S P (4 × 2) gives revenue <b>and</b> profit of every day: column 1 = (470, 510, 580, 456), column 2 = (140, 155, 170, 139).', '<b>Canteen:</b> price, profit-a pakkam pakkam 3 × 2 matrix P-aa vechaa, S P (4 × 2) ovvoru naalum revenue-um profit-um tharum: column 1 = (470, 510, 580, 456), column 2 = (140, 155, 170, 139).')}</p>`,
    help: { say: 'Run your left finger along a row of A and your right finger down a column of B. Multiply the pairs and add: that is one entry.',
      formula: [[R`(AB)_{ij} = \sum_k a_{ik}b_{kj}`, L2s('row i of A · column j of B', 'A-oda row i · B-oda column j')]],
      symbols: [[T('A'), L2s('first matrix', 'first matrix'), R`\begin{bmatrix}1&2&3\\4&5&6\end{bmatrix}`], [T('B'), L2s('second matrix', 'second matrix'), R`\begin{bmatrix}7&8\\9&10\\11&12\end{bmatrix}`], [T('k'), L2s('runs along the row of A and down the column of B', 'A row-la-um B column-la-um odum'), '1, 2, 3']],
      steps: [['Shape: (2 × 3)(3 × 2) = 2 × 2.', R`\text{inner } 3 = 3 \ \checkmark`], ['c₁₁ = row 1 · column 1.', R`1(7) + 2(9) + 3(11) = 7 + 18 + 33 = 58`], ['c₁₂ = row 1 · column 2.', R`1(8) + 2(10) + 3(12) = 8 + 20 + 36 = 64`], ['c₂₁ = row 2 · column 1.', R`4(7) + 5(9) + 6(11) = 28 + 45 + 66 = 139`], ['c₂₂ = row 2 · column 2.', R`4(8) + 5(10) + 6(12) = 32 + 50 + 72 = 154`]],
      answer: 'AB = [[58, 64], [139, 154]].',
      tg: { say: 'Left viral A-oda row mela odattum, right viral B-oda column keezha odattum. Jodigala multiply panni add pannunga: adhu oru entry.',
        steps: ['Shape: (2 × 3)(3 × 2) = 2 × 2.', 'c₁₁ = row 1 · column 1.', 'c₁₂ = row 1 · column 2.', 'c₂₁ = row 2 · column 1.', 'c₂₂ = row 2 · column 2.'],
        answer: 'AB = [[58, 64], [139, 154]].' } },
    check: { q: 'Which numbers give c₂₁ of AB?', opts: [['row 2 of A · column 1 of B', 'A-oda row 2 · B-oda column 1'], ['row 1 of A · column 2 of B', 'A-oda row 1 · B-oda column 2'], ['column 2 of A · row 1 of B', 'A-oda column 2 · B-oda row 1']], ans: 0,
      why: 'The first index picks the row of A, the second picks the column of B.', hint: 'c_ij: i is a row of A, j is a column of B.',
      tg: { q: 'AB-la c₂₁ endha numbers-la irundhu varum?', why: 'First index A-oda row-a choose pannum, second index B-oda column-a.', hint: 'c_ij: i = A-oda row, j = B-oda column.' } } },

  { k: 'Step 4 of the theory', t: 'The shape rule, and why AB ≠ BA', b: `
    <div class="fbox">${T(R`(m \times \underline{n})\,(\underline{n} \times p) = m \times p`)}</div>
    <ul class="pts">
      <li>The <b>inner</b> numbers must be equal (columns of A = rows of B), otherwise a row and a column do not have the same length and the dot product is impossible. numpy then raises a <b>ValueError</b>.</li>
      <li>The <b>outer</b> numbers give the shape of the answer. Work = ${T(R`m\cdot n\cdot p`)} multiplications: (4 × 3)(3 × 2) needs 24.</li>
      <li><b>Not commutative:</b> usually ${T(R`AB \ne BA`)}. With ${T(R`A = \begin{bmatrix}2&1\\0&3\end{bmatrix}, B = \begin{bmatrix}1&4\\2&5\end{bmatrix}`)}: ${T(R`AB = \begin{bmatrix}4&13\\6&15\end{bmatrix}`)} but ${T(R`BA = \begin{bmatrix}2&13\\4&17\end{bmatrix}`)}. For (2 × 3)(3 × 2) the two orders even have different shapes: AB is 2 × 2, BA is 3 × 3.</li>
      <li>What <b>does</b> hold: ${T(R`(AB)C = A(BC)`)} (associative) and ${T(R`A(B + C) = AB + AC`)} (distributive).</li>
    </ul>`,
    tb: `
    <div class="fbox">${T(R`(m \times \underline{n})\,(\underline{n} \times p) = m \times p`)}</div>
    <ul class="pts">
      <li><b>Ulla</b> irukura numbers equal-aa irukkanum (A columns = B rows); illaatti row-um column-um same length illa, dot product mudiyaadhu. Appo numpy <b>ValueError</b> kudukkum.</li>
      <li><b>Veliya</b> irukura numbers answer-oda shape. Velai = ${T(R`m\cdot n\cdot p`)} multiplications: (4 × 3)(3 × 2)-ku 24.</li>
      <li><b>Commutative illa:</b> perumbaalum ${T(R`AB \ne BA`)}. ${T(R`A = \begin{bmatrix}2&1\\0&3\end{bmatrix}, B = \begin{bmatrix}1&4\\2&5\end{bmatrix}`)}: ${T(R`AB = \begin{bmatrix}4&13\\6&15\end{bmatrix}`)}, aana ${T(R`BA = \begin{bmatrix}2&13\\4&17\end{bmatrix}`)}. (2 × 3)(3 × 2)-la rendu order-kkum shape-e vera: AB 2 × 2, BA 3 × 3.</li>
      <li>Edhu <b>work aagum</b>: ${T(R`(AB)C = A(BC)`)} (associative), ${T(R`A(B + C) = AB + AC`)} (distributive).</li>
    </ul>`,
    derive: { title: 'Why must the inner sizes match?', steps: [
      ['An entry of AB pairs the row of A with the column of B, element by element:', R`c_{ij} = a_{i1}b_{1j} + a_{i2}b_{2j} + \dots`],
      ['A row of A has n entries (A has n columns).', R`(a_{i1}, \dots, a_{in})`],
      ['A column of B has as many entries as B has rows, say q.', R`(b_{1j}, \dots, b_{qj})^T`],
      ['Pairing needs equal lengths.', R`n = q`],
      ['There is one entry for each row of A (m) and each column of B (p).', R`AB \text{ is } m \times p`],
    ], tg: { title: 'Ulla irukura sizes yen match aaganum?', steps: ['AB-la oru entry A-oda row-a B-oda column-oda element by element jodi serkkum:', 'A-oda row-la n entries (A-ku n columns).', 'B-oda column-la B-oda rows ennikkai alavu entries, q nu vechukkonga.', 'Jodi serkka same length venum.', 'A-oda ovvoru row (m)-kkum B-oda ovvoru column (p)-kkum oru entry.'] } },
    help: { say: 'Write the two shapes next to each other. If the two middle numbers match, multiply; the outside numbers are the answer\'s shape.',
      words: [['Commutative', L2s('order does not matter (3 × 4 = 4 × 3 for numbers)', 'order mukkiyam illa (numbers-ku 3 × 4 = 4 × 3)')], ['Associative', L2s('brackets can move: (AB)C = A(BC)', 'brackets nagarlaam: (AB)C = A(BC)')]],
      steps: [['(4 × 3)(3 × 2): inner 3 = 3.', R`\Rightarrow 4\times2,\ \ 4\cdot3\cdot2 = 24 \text{ multiplications}`], ['(2 × 3)(2 × 3): inner 3 ≠ 2.', R`\text{not defined}`], ['AB for the 2 × 2 example.', R`\begin{bmatrix}2+2 & 8+5\\ 0+6 & 0+15\end{bmatrix} = \begin{bmatrix}4&13\\6&15\end{bmatrix}`], ['BA in the other order.', R`\begin{bmatrix}2+0 & 1+12\\ 4+0 & 2+15\end{bmatrix} = \begin{bmatrix}2&13\\4&17\end{bmatrix}`], ['Compare.', R`AB \ne BA`]],
      answer: 'Inner sizes must match; the answer is outer × outer; AB and BA are usually different.',
      tg: { say: 'Rendu shapes-ayum pakkam pakkam ezhudhunga. Naduvula irukura rendu numbers match aanaa multiply pannunga; veliya irukura numbers answer shape.',
        steps: ['(4 × 3)(3 × 2): ulla 3 = 3.', '(2 × 3)(2 × 3): ulla 3 ≠ 2.', '2 × 2 example-ku AB.', 'Matha order-la BA.', 'Compare.'],
        answer: 'Ulla sizes match aaganum; answer = veliya × veliya; AB, BA perumbaalum vera vera.' } },
    check: { q: 'A is 3 × 4 and B is 4 × 2. Which is true?', opts: [['AB is 3 × 2, BA is not defined', 'AB 3 × 2, BA define aagaadhu'], ['AB is 4 × 4', 'AB 4 × 4'], ['AB and BA are both 3 × 2', 'AB, BA rendum 3 × 2']], ans: 0,
      why: '(3 × 4)(4 × 2): inner 4 = 4 → 3 × 2. (4 × 2)(3 × 4): inner 2 ≠ 3 → not defined.', hint: 'Check the middle numbers for each order.',
      tg: { q: 'A 3 × 4, B 4 × 2. Edhu sari?', why: '(3 × 4)(4 × 2): ulla 4 = 4 → 3 × 2. (4 × 2)(3 × 4): ulla 2 ≠ 3 → define aagaadhu.', hint: 'Ovvoru order-kkum naduvula numbers-a check pannunga.' } } },

  { k: 'New word', t: 'Identity and inverse: the matrix that undoes', b: `
    ${wordBox('Inverse A⁻¹', 'For numbers, 5 × ⅕ = 1: ⅕ <b>undoes</b> × 5. For a square matrix A, the inverse A⁻¹ undoes A. The "1" of matrices is the <b>identity</b> I: 1s on the diagonal, 0s elsewhere.', `${T(R`I_2 = \begin{bmatrix}1&0\\0&1\end{bmatrix}`)}, ${T(R`AI = IA = A`)}, ${T(R`AA^{-1} = A^{-1}A = I`)}. For 2 × 2: ${T(R`A^{-1} = \frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}`)}.`, 'Linear regression\'s exact answer (the normal equation, Unit II) is w = (XᵀX)⁻¹ Xᵀ y: an inverse. In code we usually call <code>np.linalg.solve</code> instead.', { plain: 'Numbers-ku 5 × ⅕ = 1: ⅕, × 5-a <b>undo</b> pannum. Square matrix A-ku inverse A⁻¹ A-va undo pannum. Matrices-oda "1" = <b>identity</b> I: diagonal-la 1, matha idathula 0.', ml: 'Linear regression exact answer (normal equation, Unit II) w = (XᵀX)⁻¹ Xᵀ y: oru inverse. Code-la perumbaalum <code>np.linalg.solve</code> use pannuvom.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('The animation finds the inverse of K = [[4, 7], [2, 6]] in four moves: determinant, swap, change signs, divide; then checks K K⁻¹ = I.', 'K = [[4, 7], [2, 6]]-oda inverse-a naalu moves-la animation kandupidikkum: determinant, swap, sign maathu, divide; appuram K K⁻¹ = I check pannum.')}</p>
    <div class="anim" data-anim="inverse"></div>`,
    help: { say: 'The identity does nothing, like multiplying by 1. The inverse brings you back to the start, like dividing after multiplying.',
      words: [['Identity I', L2s('square matrix with 1 on the diagonal and 0 elsewhere', 'diagonal-la 1, matha idathula 0 irukura square matrix')], ['Inverse', L2s('A⁻¹ with A A⁻¹ = I; only square matrices with det ≠ 0 have one', 'A A⁻¹ = I aagura A⁻¹; det ≠ 0 irukura square matrices-ku mattum')]],
      formula: [[R`A^{-1} = \frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}`, L2s('swap a and d, change the signs of b and c, divide by the determinant', 'a, d swap, b, c sign maathu, determinant-aal divide')]],
      steps: [['Determinant of K.', R`\det K = 4(6) - 7(2) = 24 - 14 = 10`], ['Swap a and d; change the signs of b and c.', R`\begin{bmatrix}6&-7\\-2&4\end{bmatrix}`], ['Divide every entry by 10.', R`K^{-1} = \begin{bmatrix}0.6&-0.7\\-0.2&0.4\end{bmatrix}`], ['Check row 1 · column 1 and row 1 · column 2.', R`4(0.6) + 7(-0.2) = 1,\quad 4(-0.7) + 7(0.4) = 0`], ['Check row 2.', R`2(0.6) + 6(-0.2) = 0,\quad 2(-0.7) + 6(0.4) = 1`]],
      answer: 'K⁻¹ = [[0.6, −0.7], [−0.2, 0.4]] and K K⁻¹ = I.',
      tg: { say: 'Identity edhuvum pannaadhu, 1-aal multiply pannra maadhiri. Inverse start-ku thirumba kondu varum, multiply panna appuram divide pannra maadhiri.',
        steps: ['K-oda determinant.', 'a, d swap; b, c sign maathu.', 'Ovvoru entry-ayum 10-aal divide.', 'Row 1 · column 1, row 1 · column 2 check.', 'Row 2 check.'],
        answer: 'K⁻¹ = [[0.6, −0.7], [−0.2, 0.4]], K K⁻¹ = I.' } },
    check: { q: 'What is I x for the 2 × 2 identity I and x = (5, 7)?', opts: ['(5, 7)', '(1, 1)', '(12, 12)'], ans: 0,
      why: 'Row 1 of I is (1, 0): 1·5 + 0·7 = 5. Row 2 is (0, 1): 7. The identity changes nothing.', hint: 'Multiplying by I is like multiplying by 1.',
      tg: { q: '2 × 2 identity I, x = (5, 7)-ku I x enna?', why: 'I-oda row 1 (1, 0): 1·5 + 0·7 = 5. Row 2 (0, 1): 7. Identity edhaiyum maathaadhu.', hint: 'I-aal multiply = 1-aal multiply maadhiri.' } } },

  { k: 'Step 5 of the theory', t: 'The determinant: when the inverse does not exist', b: `
    <p>Where does the 2 × 2 inverse formula come from, and why does it divide by ${T(R`ad - bc`)}?</p>
    <ul class="pts">
      <li>${T(R`\det\begin{bmatrix}a&b\\c&d\end{bmatrix} = ad - bc`)} ("down-diagonal minus up-diagonal").</li>
      <li><b>Picture:</b> the matrix moves the unit square to a parallelogram with sides (a, c) and (b, d). Its area is ${T(R`|ad - bc|`)}. ${T(R`\det K = 10`)}: the square becomes 10 times bigger.</li>
      <li>If ${T(R`\det A = 0`)} the square is <b>squashed onto a line</b>. Many points land on the same point, so nothing can undo it: <b>no inverse</b> (a <b>singular</b> matrix). Example ${T(R`\begin{bmatrix}2&4\\1&2\end{bmatrix}`)}: ${T(R`2(2) - 4(1) = 0`)}; row 1 is just 2 × row 2.</li>
      <li>If det is <b>very small</b> (close to 0) the inverse has huge numbers, and tiny errors in the data become big errors in the answer. Be careful.</li>
      <li>${T(R`\det(AB) = \det A \cdot \det B`)} and ${T(R`(AB)^{-1} = B^{-1}A^{-1}`)} (order reverses, like socks and shoes).</li>
    </ul>`,
    tb: `
    <p>2 × 2 inverse formula enga irundhu varudhu, yen ${T(R`ad - bc`)}-aal divide pannudhu?</p>
    <ul class="pts">
      <li>${T(R`\det\begin{bmatrix}a&b\\c&d\end{bmatrix} = ad - bc`)} ("keezha pogura diagonal − mela pogura diagonal").</li>
      <li><b>Picture:</b> matrix unit square-a (a, c), (b, d) sides irukura parallelogram-aa maathum. Adhoda area ${T(R`|ad - bc|`)}. ${T(R`\det K = 10`)}: square 10 madangu periyadhaagum.</li>
      <li>${T(R`\det A = 0`)} na square oru <b>line-aa nasungidum</b>. Niraiya points ore point-la vizhum, so adha yaaraalum undo panna mudiyaadhu: <b>inverse illa</b> (<b>singular</b> matrix). Udhaaranam ${T(R`\begin{bmatrix}2&4\\1&2\end{bmatrix}`)}: ${T(R`2(2) - 4(1) = 0`)}; row 1 = 2 × row 2.</li>
      <li>det <b>romba chinnadha</b> (0 kitta) irundha inverse-la periya numbers varum; data-la chinna thappu answer-la periya thappu aagum. Care-aa irunga.</li>
      <li>${T(R`\det(AB) = \det A \cdot \det B`)}, ${T(R`(AB)^{-1} = B^{-1}A^{-1}`)} (order thirumbum, socks-um shoes-um maadhiri).</li>
    </ul>`,
    derive: { title: 'Derive the 2 × 2 inverse', steps: [
      ['Look for X with A X = I. Try the "swap and change signs" matrix (called the adjugate):', R`\begin{bmatrix}a&b\\c&d\end{bmatrix}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}`],
      ['Row 1 · column 1 and row 1 · column 2:', R`ad - bc,\qquad -ab + ba = 0`],
      ['Row 2 · column 1 and row 2 · column 2:', R`cd - dc = 0,\qquad -cb + da = ad - bc`],
      ['So the product is (ad − bc) times the identity:', R`A\,\text{adj}(A) = (ad - bc)\,I`],
      ['Divide by ad − bc; this is allowed only when it is not 0:', R`A^{-1} = \frac{1}{ad - bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix},\quad ad - bc \ne 0`],
    ], tg: { title: '2 × 2 inverse-a derive pannunga', steps: ['A X = I aagura X-a thedurom. "Swap panni sign maathuna" matrix-a (adjugate) try pannunga:', 'Row 1 · column 1, row 1 · column 2:', 'Row 2 · column 1, row 2 · column 2:', 'So product = (ad − bc) × identity:', 'ad − bc-aal divide pannunga; adhu 0 illaadha bodhu mattum dhaan mudiyum:'] } },
    help: { say: 'The determinant is one number that tells whether a 2 × 2 matrix can be undone. Zero means the matrix squashes the plane flat, so no inverse.',
      words: [['Singular', L2s('a square matrix with det = 0; it has no inverse', 'det = 0 irukura square matrix; inverse illa')], ['Adjugate', L2s('for 2 × 2: swap a, d and change the signs of b, c', '2 × 2-ku: a, d swap, b, c sign maathu')]],
      formula: [[R`\det A = ad - bc`, L2s('2 × 2 determinant', '2 × 2 determinant')]],
      steps: [['det K.', R`4(6) - 7(2) = 10 \ne 0 \Rightarrow \text{inverse exists}`], ['det of the singular example.', R`2(2) - 4(1) = 0 \Rightarrow \text{no inverse}`], ['Why: row 1 = 2 × row 2, so the two rows carry the same information.', R`(2, 4) = 2\,(1, 2)`], ['Product rule check with A = [[2, 1], [0, 3]], B = [[1, 4], [2, 5]].', R`\det A = 6,\ \det B = -3,\ \det(AB) = 4(15) - 13(6) = -18 = 6(-3)`]],
      answer: 'det K = 10 (invertible); det [[2, 4], [1, 2]] = 0 (singular); det(AB) = det A · det B.',
      tg: { say: 'Determinant = oru 2 × 2 matrix-a undo panna mudiyumaa nu sollura oru number. Zero na matrix plane-a thattaiyaa nasukkidum, so inverse illa.',
        steps: ['det K.', 'Singular example-oda det.', 'Yen: row 1 = 2 × row 2, so rendu rows-um ore information.', 'A = [[2, 1], [0, 3]], B = [[1, 4], [2, 5]]-oda product rule check.'],
        answer: 'det K = 10 (invertible); det [[2, 4], [1, 2]] = 0 (singular); det(AB) = det A · det B.' } },
    check: { q: 'Which matrix has NO inverse?', opts: ['[[3, 1], [2, 4]]', '[[3, 6], [1, 2]]', '[[1, 0], [0, 1]]'], ans: 1,
      why: 'det [[3, 6], [1, 2]] = 3·2 − 6·1 = 0, so it is singular. The others have det 10 and 1.', hint: 'Compute ad − bc for each.',
      tg: { q: 'Endha matrix-ku inverse ILLA?', why: 'det [[3, 6], [1, 2]] = 3·2 − 6·1 = 0, so singular. Matha rendukkum det 10, 1.', hint: 'Ovvonnukkum ad − bc kandupidinga.' } } },

  { k: 'Worked example', t: 'Solving two equations with a matrix', b: `
    <p>Murugan anna forgot the prices. He only remembers two bills: <b>2 tea + 3 samosa = ₹65</b> and <b>4 tea + 1 samosa = ₹55</b>. Find the price of tea (t) and samosa (s).</p>
    <div class="fbox">${T(R`\underbrace{\begin{bmatrix}2&3\\4&1\end{bmatrix}}_{A}\underbrace{\begin{bmatrix}t\\s\end{bmatrix}}_{x} = \underbrace{\begin{bmatrix}65\\55\end{bmatrix}}_{b} \quad\Rightarrow\quad x = A^{-1}b`)}</div>
    <ol class="pts">
      <li>${T(R`\det A = 2(1) - 3(4) = -10 \ne 0`)}, so there is exactly one answer.</li>
      <li>${T(R`A^{-1} = \frac{1}{-10}\begin{bmatrix}1&-3\\-4&2\end{bmatrix} = \begin{bmatrix}-0.1&0.3\\0.4&-0.2\end{bmatrix}`)}</li>
      <li>${T(R`x = A^{-1}b = \begin{bmatrix}-0.1(65) + 0.3(55)\\0.4(65) - 0.2(55)\end{bmatrix} = \begin{bmatrix}-6.5 + 16.5\\26 - 11\end{bmatrix} = \begin{bmatrix}10\\15\end{bmatrix}`)}</li>
      <li>Check: 2(10) + 3(15) = 65 ✓, 4(10) + 15 = 55 ✓. Tea ₹10, samosa ₹15.</li>
    </ol>
    <p><b>Cramer's rule</b> (same answer): replace a column of A by b. ${T(R`t = \frac{\det\begin{bmatrix}65&3\\55&1\end{bmatrix}}{\det A} = \frac{65 - 165}{-10} = 10`)}, ${T(R`s = \frac{\det\begin{bmatrix}2&65\\4&55\end{bmatrix}}{-10} = \frac{110 - 260}{-10} = 15`)}.</p>
    <p class="stepinfo">Picture: each equation is a straight line; the answer is where they cross. det = 0 means parallel lines (no answer) or the same line (infinitely many).</p>`,
    tb: `
    <p>Murugan anna prices-a maranthuttaaru. Rendu bills mattum nyaabagam: <b>2 tea + 3 samosa = ₹65</b>, <b>4 tea + 1 samosa = ₹55</b>. Tea (t), samosa (s) price kandupidinga.</p>
    <div class="fbox">${T(R`\underbrace{\begin{bmatrix}2&3\\4&1\end{bmatrix}}_{A}\underbrace{\begin{bmatrix}t\\s\end{bmatrix}}_{x} = \underbrace{\begin{bmatrix}65\\55\end{bmatrix}}_{b} \quad\Rightarrow\quad x = A^{-1}b`)}</div>
    <ol class="pts">
      <li>${T(R`\det A = 2(1) - 3(4) = -10 \ne 0`)}, so sariyaa oru answer irukku.</li>
      <li>${T(R`A^{-1} = \frac{1}{-10}\begin{bmatrix}1&-3\\-4&2\end{bmatrix} = \begin{bmatrix}-0.1&0.3\\0.4&-0.2\end{bmatrix}`)}</li>
      <li>${T(R`x = A^{-1}b = \begin{bmatrix}-0.1(65) + 0.3(55)\\0.4(65) - 0.2(55)\end{bmatrix} = \begin{bmatrix}-6.5 + 16.5\\26 - 11\end{bmatrix} = \begin{bmatrix}10\\15\end{bmatrix}`)}</li>
      <li>Check: 2(10) + 3(15) = 65 ✓, 4(10) + 15 = 55 ✓. Tea ₹10, samosa ₹15.</li>
    </ol>
    <p><b>Cramer's rule</b> (adhe answer): A-oda oru column-a b-aal maathunga. ${T(R`t = \frac{\det\begin{bmatrix}65&3\\55&1\end{bmatrix}}{\det A} = \frac{65 - 165}{-10} = 10`)}, ${T(R`s = \frac{\det\begin{bmatrix}2&65\\4&55\end{bmatrix}}{-10} = \frac{110 - 260}{-10} = 15`)}.</p>
    <p class="stepinfo">Picture: ovvoru equation-um oru straight line; answer = rendum cross aagura idam. det = 0 na parallel lines (answer illa) illa ore line (ennilladha answers).</p>`,
    derive: { title: 'Why x = A⁻¹ b', steps: [
      ['Start from the system.', R`A x = b`],
      ['Multiply both sides on the LEFT by A⁻¹ (order matters).', R`A^{-1}A x = A^{-1}b`],
      ['A⁻¹A = I.', R`I x = A^{-1}b`],
      ['I x = x.', R`x = A^{-1}b`],
    ], tg: { title: 'Yen x = A⁻¹ b', steps: ['System-la irundhu start.', 'Rendu pakkamum LEFT-la A⁻¹-aal multiply (order mukkiyam).', 'A⁻¹A = I.', 'I x = x.'] } },
    help: { say: 'Write the two equations as one matrix equation A x = b, then multiply by the inverse to get x. Always check by putting the answer back.',
      words: [['Linear system', L2s('equations where the unknowns are only multiplied by numbers and added', 'unknowns-a numbers-aal multiply panni add mattum pannra equations')], ["Cramer's rule", L2s('each unknown = det(A with b in its column) ÷ det A', 'ovvoru unknown = det(adhoda column-la b vecha A) ÷ det A')]],
      symbols: [[T('A'), L2s('coefficients (how many of each item in each bill)', 'coefficients (ovvoru bill-la evlo items)'), R`\begin{bmatrix}2&3\\4&1\end{bmatrix}`], [T('x'), L2s('unknown prices', 'theriyaadha prices'), '(t, s)'], [T('b'), L2s('bill totals', 'bill totals'), '(65, 55)']],
      steps: [['Determinant.', R`2 - 12 = -10`], ['Inverse.', R`\tfrac{1}{-10}\begin{bmatrix}1&-3\\-4&2\end{bmatrix}`], ['Tea price.', R`-0.1(65) + 0.3(55) = 10`], ['Samosa price.', R`0.4(65) - 0.2(55) = 15`], ['Check in both bills.', R`2(10) + 3(15) = 65,\ 4(10) + 15 = 55`]],
      answer: 't = ₹10, s = ₹15.',
      tg: { say: 'Rendu equations-ayum oru matrix equation A x = b-aa ezhudhunga, appuram inverse-aal multiply panni x edunga. Answer-a thirumba pottu eppovum check pannunga.',
        steps: ['Determinant.', 'Inverse.', 'Tea price.', 'Samosa price.', 'Rendu bills-layum check.'],
        answer: 't = ₹10, s = ₹15.' } },
    check: { q: 'For 3x + 6y = 9 and x + 2y = 3, what happens?', opts: [['Exactly one answer', 'Sariyaa oru answer'], ['det = 0: the lines are the same, no unique answer', 'det = 0: ore line, unique answer illa'], ['x = 3, y = 0 is the only answer', 'x = 3, y = 0 mattum dhaan answer']], ans: 1,
      why: 'det = 3·2 − 6·1 = 0. The first equation is 3 × the second: the same line, so infinitely many answers (x = 3, y = 0 is just one of them).', hint: 'Compute ad − bc for [[3, 6], [1, 2]].',
      tg: { q: '3x + 6y = 9, x + 2y = 3-ku enna aagum?', why: 'det = 3·2 − 6·1 = 0. First equation = 3 × second: ore line, so ennilladha answers (x = 3, y = 0 adhula onnu mattum).', hint: '[[3, 6], [1, 2]]-ku ad − bc kandupidinga.' } } },

  { k: 'Preview: neural networks', t: 'One layer of a neural network is y = W x + b', b: `
    <p>A neural network layer takes an input vector ${T('x')}, multiplies it by a <b>weight matrix</b> ${T('W')} and adds a <b>bias vector</b> ${T('b')}. (Units IV and V go deep; here we only see the matrix part.)</p>
    <div class="fbox">${T(R`y = Wx + b = \begin{bmatrix}0.5&-1&1\\1&0.5&-0.5\end{bmatrix}\begin{bmatrix}1\\2\\3\end{bmatrix} + \begin{bmatrix}0.5\\-1\end{bmatrix} = \begin{bmatrix}1.5\\0.5\end{bmatrix} + \begin{bmatrix}0.5\\-1\end{bmatrix} = \begin{bmatrix}2\\-0.5\end{bmatrix}`)}</div>
    <ul class="pts">
      <li>3 inputs, 2 outputs (neurons) → ${T('W')} is <b>2 × 3</b> (one row per neuron), ${T('b')} has 2 entries. Row 1 of W is neuron 1: 0.5(1) − 1(2) + 1(3) = 1.5.</li>
      <li>Then an <b>activation</b> such as ReLU (max(0, ·)) gives (2, 0). Stacking such layers makes a deep network.</li>
      <li>For a <b>batch</b> of n inputs stored as rows of X (n × 3): ${T(R`Y = XW^T + b`)} is n × 2. One matrix product handles the whole batch: this is why GPUs, which multiply matrices fast, run deep learning.</li>
    </ul>`,
    tb: `
    <p>Neural network layer oru input vector ${T('x')}-a eduthu, <b>weight matrix</b> ${T('W')}-aal multiply panni, <b>bias vector</b> ${T('b')}-a add pannum. (Units IV, V-la aazhamaa paapom; inga matrix part mattum.)</p>
    <div class="fbox">${T(R`y = Wx + b = \begin{bmatrix}0.5&-1&1\\1&0.5&-0.5\end{bmatrix}\begin{bmatrix}1\\2\\3\end{bmatrix} + \begin{bmatrix}0.5\\-1\end{bmatrix} = \begin{bmatrix}1.5\\0.5\end{bmatrix} + \begin{bmatrix}0.5\\-1\end{bmatrix} = \begin{bmatrix}2\\-0.5\end{bmatrix}`)}</div>
    <ul class="pts">
      <li>3 inputs, 2 outputs (neurons) → ${T('W')} <b>2 × 3</b> (neuron-ku oru row), ${T('b')}-la 2 entries. W-oda row 1 = neuron 1: 0.5(1) − 1(2) + 1(3) = 1.5.</li>
      <li>Appuram ReLU (max(0, ·)) maadhiri oru <b>activation</b> (2, 0) tharum. Indha maadhiri layers-a adukkuna deep network.</li>
      <li>n inputs-oda <b>batch</b>-a X (n × 3)-oda rows-aa vechaa: ${T(R`Y = XW^T + b`)} n × 2. Oru matrix product mottha batch-ayum handle pannum: adhanaala dhaan matrices-a fast-aa multiply pannra GPUs deep learning-a run pannudhu.</li>
    </ul>`,
    help: { say: 'Each neuron is one row of W doing a dot product with the input, plus its own bias. The whole layer is one matrix-vector product.',
      words: [['Weight matrix W', L2s('one row per output neuron, one column per input', 'output neuron-ku oru row, input-ku oru column')], ['Bias b', L2s('a number added to each neuron\'s output', 'ovvoru neuron output-layum add aagura number')], ['ReLU', L2s('activation max(0, z): negative values become 0', 'activation max(0, z): negative values 0 aagum')]],
      symbols: [[T('x'), L2s('input', 'input'), '(1, 2, 3)'], [T('W'), L2s('weights, 2 × 3', 'weights, 2 × 3'), R`\begin{bmatrix}0.5&-1&1\\1&0.5&-0.5\end{bmatrix}`], [T('b'), L2s('bias', 'bias'), '(0.5, −1)']],
      steps: [['Neuron 1: row 1 · x.', R`0.5(1) - 1(2) + 1(3) = 1.5`], ['Neuron 2: row 2 · x.', R`1(1) + 0.5(2) - 0.5(3) = 0.5`], ['Add the bias.', R`(1.5 + 0.5,\ 0.5 - 1) = (2, -0.5)`], ['ReLU.', R`(\max(0, 2), \max(0, -0.5)) = (2, 0)`]],
      answer: 'y = (2, −0.5); after ReLU (2, 0).',
      tg: { say: 'Ovvoru neuron-um W-oda oru row, input-oda dot product, plus adhoda bias. Mottha layer = oru matrix-vector product.',
        steps: ['Neuron 1: row 1 · x.', 'Neuron 2: row 2 · x.', 'Bias add.', 'ReLU.'],
        answer: 'y = (2, −0.5); ReLU-ku appuram (2, 0).' } },
    check: { q: 'A layer has 4 inputs and 3 neurons. What is the shape of W in y = W x + b?', opts: ['4 × 3', '3 × 4', '3 × 1'], ans: 1,
      why: 'One row per neuron (3) and one column per input (4): (3 × 4)(4 × 1) = 3 × 1.', hint: 'W x must give one number per neuron.',
      tg: { q: 'Layer-la 4 inputs, 3 neurons. y = W x + b-la W shape enna?', why: 'Neuron-ku oru row (3), input-ku oru column (4): (3 × 4)(4 × 1) = 3 × 1.', hint: 'W x neuron-ku oru number tharanum.' } } },

  { k: 'Worked example', t: 'Marks table × weightage = final marks', b: `
    <p>Test counts 50%, assignment 20%, lab 30%. Final marks of the whole class = marks matrix × weight vector.</p>
    ${marksTable}
    <div class="fbox">${T(R`Mw = \begin{bmatrix}80&90&70\\60&75&85\\92&88&95\end{bmatrix}\begin{bmatrix}0.5\\0.2\\0.3\end{bmatrix} = \begin{bmatrix}40 + 18 + 21\\30 + 15 + 25.5\\46 + 17.6 + 28.5\end{bmatrix} = \begin{bmatrix}79\\70.5\\92.1\end{bmatrix}`)}</div>
    <ul class="pts">
      <li>Anu 79, Bala 70.5, Chitra 92.1: Chitra is the topper.</li>
      <li>The weights add to 1 (0.5 + 0.2 + 0.3), so the answer stays on the 0–100 scale.</li>
      <li>The class average of each part uses the <b>transpose</b> side: ${T(R`\tfrac13 M^T \mathbf{1} = (77.33,\ 84.33,\ 83.33)`)} for test, assignment, lab.</li>
      <li>In numpy: <code>M @ w</code>. A common slip is <code>M * w</code>: that gives a 3 × 3 table of products (each column scaled), not 3 final marks.</li>
    </ul>`,
    tb: `
    <p>Test 50%, assignment 20%, lab 30%. Mottha class-oda final marks = marks matrix × weight vector.</p>
    ${marksTable}
    <div class="fbox">${T(R`Mw = \begin{bmatrix}80&90&70\\60&75&85\\92&88&95\end{bmatrix}\begin{bmatrix}0.5\\0.2\\0.3\end{bmatrix} = \begin{bmatrix}40 + 18 + 21\\30 + 15 + 25.5\\46 + 17.6 + 28.5\end{bmatrix} = \begin{bmatrix}79\\70.5\\92.1\end{bmatrix}`)}</div>
    <ul class="pts">
      <li>Anu 79, Bala 70.5, Chitra 92.1: Chitra topper.</li>
      <li>Weights add aana 1 (0.5 + 0.2 + 0.3), so answer 0–100 scale-laye irukkum.</li>
      <li>Ovvoru part-oda class average <b>transpose</b> pakkam: ${T(R`\tfrac13 M^T \mathbf{1} = (77.33,\ 84.33,\ 83.33)`)} test, assignment, lab-ku.</li>
      <li>numpy-la: <code>M @ w</code>. Common thappu <code>M * w</code>: adhu 3 × 3 products table tharum (ovvoru column scale aagum), 3 final marks illa.</li>
    </ul>`,
    help: { say: 'A weighted total is a dot product of a student\'s row with the weights. Doing it for every student at once is a matrix × vector.',
      words: [['Weightage', L2s('the share each part counts for; the shares add to 1', 'ovvoru part-kkum evlo pangu; pangugal add aana 1')], ['Topper', L2s('the student with the largest final mark: argmax', 'periya final mark vaangina student: argmax')]],
      steps: [['Anu.', R`0.5(80) + 0.2(90) + 0.3(70) = 40 + 18 + 21 = 79`], ['Bala.', R`0.5(60) + 0.2(75) + 0.3(85) = 30 + 15 + 25.5 = 70.5`], ['Chitra.', R`0.5(92) + 0.2(88) + 0.3(95) = 46 + 17.6 + 28.5 = 92.1`], ['Topper.', R`\arg\max(79, 70.5, 92.1) = \text{Chitra}`], ['Class average of the test column.', R`(80 + 60 + 92)/3 = 77.33`]],
      answer: 'Final = (79, 70.5, 92.1); Chitra tops.',
      tg: { say: 'Weighted total = oru student row-oda weights dot product. Ella students-kkum ore thadava pannradhu = matrix × vector.',
        steps: ['Anu.', 'Bala.', 'Chitra.', 'Topper.', 'Test column-oda class average.'],
        answer: 'Final = (79, 70.5, 92.1); Chitra top.' } },
    check: { q: 'What is Bala\'s final mark?', opts: ['70', '70.5', '73.3'], ans: 1,
      why: '0.5(60) + 0.2(75) + 0.3(85) = 30 + 15 + 25.5 = 70.5. (73.3 is the plain average, which ignores the weightage.)', hint: 'Row 2 · (0.5, 0.2, 0.3).',
      tg: { q: 'Bala-oda final mark enna?', why: '0.5(60) + 0.2(75) + 0.3(85) = 30 + 15 + 25.5 = 70.5. (73.3 plain average, weightage-a vittudum.)', hint: 'Row 2 · (0.5, 0.2, 0.3).' } } },

  { k: 'Common mistakes', t: 'What goes wrong with matrices, and how to fix it', b: `
    <table class="t"><tr><th>Mistake</th><th>What happens</th><th>Fix</th></tr>
      <tr><td><code>A * B</code> for a matrix product</td><td>Element-wise product (or a broadcast table), wrong numbers</td><td><code>A @ B</code> or <code>np.matmul(A, B)</code></td></tr>
      <tr><td>Inner sizes differ: (2 × 3) @ (2 × 3)</td><td><code>ValueError: matmul: Input operand 1 has a mismatch in its core dimension 0 …</code></td><td>Print <code>.shape</code>; often you need <code>B.T</code></td></tr>
      <tr><td>Assuming AB = BA</td><td>Different answer, or a shape error</td><td>Keep the order of the formula</td></tr>
      <tr><td>Inverting a matrix with det = 0</td><td><code>LinAlgError: Singular matrix</code></td><td>Check det first; the system has no unique answer</td></tr>
      <tr><td>Rows and columns swapped: a₂₃ read as row 3</td><td>Wrong element</td><td>Always <b>row first</b>; Python <code>A[1][2]</code> = a₂₃</td></tr>
      <tr><td><code>A[i, j]</code> on a nested list</td><td><code>TypeError: list indices must be integers or slices, not tuple</code></td><td>Lists: <code>A[i][j]</code>; numpy arrays: both work</td></tr>
      <tr><td><code>[[0] * p] * m</code> to make the answer</td><td>All rows are the <b>same</b> list: changing one changes all</td><td><code>[[0] * p for _ in range(m)]</code></td></tr>
      <tr><td>(AB)⁻¹ = A⁻¹B⁻¹</td><td>Wrong inverse</td><td>(AB)⁻¹ = B⁻¹A⁻¹ (order reverses)</td></tr>
    </table>`,
    tb: `
    <table class="t"><tr><th>Thappu</th><th>Enna aagum</th><th>Fix</th></tr>
      <tr><td>Matrix product-ku <code>A * B</code></td><td>Element-wise product (illa broadcast table), thappaana numbers</td><td><code>A @ B</code> illa <code>np.matmul(A, B)</code></td></tr>
      <tr><td>Ulla sizes vera: (2 × 3) @ (2 × 3)</td><td><code>ValueError: matmul: Input operand 1 has a mismatch in its core dimension 0 …</code></td><td><code>.shape</code> print pannunga; perumbaalum <code>B.T</code> venum</td></tr>
      <tr><td>AB = BA nu nenaikkradhu</td><td>Vera answer, illa shape error</td><td>Formula-oda order-a maathaadheenga</td></tr>
      <tr><td>det = 0 matrix-a invert pannradhu</td><td><code>LinAlgError: Singular matrix</code></td><td>Modhalla det check; system-ku unique answer illa</td></tr>
      <tr><td>Rows, columns maarudhu: a₂₃-a row 3 nu padikkradhu</td><td>Thappaana element</td><td>Eppovum <b>row modhalla</b>; Python <code>A[1][2]</code> = a₂₃</td></tr>
      <tr><td>Nested list-la <code>A[i, j]</code></td><td><code>TypeError: list indices must be integers or slices, not tuple</code></td><td>Lists: <code>A[i][j]</code>; numpy arrays: rendum work aagum</td></tr>
      <tr><td>Answer matrix-ku <code>[[0] * p] * m</code></td><td>Ella rows-um <b>ore</b> list: onna maathuna ellam maarum</td><td><code>[[0] * p for _ in range(m)]</code></td></tr>
      <tr><td>(AB)⁻¹ = A⁻¹B⁻¹</td><td>Thappaana inverse</td><td>(AB)⁻¹ = B⁻¹A⁻¹ (order thirumbum)</td></tr>
    </table>`,
    help: { say: 'Most matrix bugs are shape bugs or "wrong multiplication" bugs. Print the shapes and say the rule "inner must match, outer is the answer" out loud.',
      steps: [['Element-wise vs matrix product of [[1, 2], [3, 4]] and [[0, 1], [1, 0]].', R`A * B = \begin{bmatrix}0&2\\3&0\end{bmatrix},\quad A \text{ @ } B = \begin{bmatrix}2&1\\4&3\end{bmatrix}`], ['Shape check before @.', R`(2\times3)(2\times3):\ 3 \ne 2 \Rightarrow \text{ValueError}`], ['Order matters.', R`BA = \begin{bmatrix}3&4\\1&2\end{bmatrix} \ne AB`], ['Singular check.', R`\det\begin{bmatrix}2&4\\1&2\end{bmatrix} = 0 \Rightarrow \text{no inverse}`]],
      answer: '* is element-wise, @ is row × column; check shapes and det before you multiply or invert.',
      tg: { say: 'Perumbaalum matrix bugs = shape bugs illa "thappaana multiplication" bugs. Shapes print panni "ulla match aaganum, veliya answer" nu sathama sollunga.',
        steps: ['[[1, 2], [3, 4]], [[0, 1], [1, 0]]-oda element-wise vs matrix product.', '@ munnaadi shape check.', 'Order mukkiyam.', 'Singular check.'],
        answer: '* element-wise, @ row × column; multiply illa invert pannradhukku munnaadi shapes-um det-um check pannunga.' } },
    check: { q: 'For numpy arrays A = [[1, 2], [3, 4]] and B = [[0, 1], [1, 0]], what is A * B?', opts: ['[[0, 2], [3, 0]]', '[[2, 1], [4, 3]]', '[[3, 4], [1, 2]]'], ans: 0,
      why: '* multiplies matching positions: 1·0, 2·1, 3·1, 4·0. [[2, 1], [4, 3]] is A @ B.', hint: '* pairs each entry with the entry in the same place.',
      tg: { q: 'numpy arrays A = [[1, 2], [3, 4]], B = [[0, 1], [1, 0]]-ku A * B enna?', why: '* same position-a multiply pannum: 1·0, 2·1, 3·1, 4·0. [[2, 1], [4, 3]] = A @ B.', hint: '* ovvoru entry-ayum same idathula irukura entry-oda jodi serkkum.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python (1)', t: 'Trace matmul, line by line', b: `
    <p>${L2s('The matrix product with plain Python lists: two loops choose the cell C[i][j], the third loop adds the products along row i of A and column j of B. Watch <code>C</code> fill up, one product at a time, for A = [[2, 1], [0, 3]] and B = [[1, 4], [2, 5]].', 'Plain Python lists vechu matrix product: rendu loops C[i][j] cell-a choose pannum, moonaavadhu loop A-oda row i, B-oda column j products-a add pannum. A = [[2, 1], [0, 3]], B = [[1, 4], [2, 5]]-ku <code>C</code> oru product oru product-aa fill aagudhu paarunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The loops visit C[0][0], C[0][1], C[1][0], C[1][1]; for each one the k-loop adds two products (n = 2).',
      steps: [['m, n, p from the lengths.', R`m = 2,\ n = 2,\ p = 2`], ['C[0][0].', R`2(1) + 1(2) = 4`], ['C[0][1].', R`2(4) + 1(5) = 13`], ['C[1][0].', R`0(1) + 3(2) = 6`], ['C[1][1].', R`0(4) + 3(5) = 15`]],
      answer: 'matmul(A, B) returns [[4, 13], [6, 15]] after 8 multiplications (m · n · p = 2 · 2 · 2).',
      tg: { say: 'Loops C[0][0], C[0][1], C[1][0], C[1][1]-a visit pannum; ovvonnukkum k-loop rendu products-a add pannum (n = 2).',
        steps: ['Lengths-la irundhu m, n, p.', 'C[0][0].', 'C[0][1].', 'C[1][0].', 'C[1][1].'],
        answer: 'matmul(A, B) 8 multiplications-ku appuram [[4, 13], [6, 15]] return pannum (m · n · p = 2 · 2 · 2).' } } },

  { k: 'In Python (2)', t: 'numpy: the matrix toolbox', b: `
    <table class="t"><tr><th>Maths</th><th>numpy</th><th>Example result</th></tr>
      <tr><td>matrix</td><td><code>A = np.array([[1, 2, 3], [4, 5, 6]])</code></td><td>a 2-D array</td></tr>
      <tr><td>shape m × n</td><td><code>A.shape</code></td><td><code>(2, 3)</code></td></tr>
      <tr><td>a₂₃</td><td><code>A[1, 2]</code> or <code>A[1][2]</code></td><td><code>6</code></td></tr>
      <tr><td>row 1 / column 2</td><td><code>A[0]</code> / <code>A[:, 1]</code></td><td><code>[1 2 3]</code> / <code>[2 5]</code></td></tr>
      <tr><td>Aᵀ</td><td><code>A.T</code></td><td>shape <code>(3, 2)</code></td></tr>
      <tr><td>A + B, kA</td><td><code>A + B</code>, <code>k * A</code></td><td>entry by entry</td></tr>
      <tr><td>AB</td><td><code>A @ B</code>, <code>np.matmul(A, B)</code></td><td>row × column</td></tr>
      <tr><td>Iₙ</td><td><code>np.eye(n)</code></td><td>floats: <code>[[1. 0.] [0. 1.]]</code></td></tr>
      <tr><td>det A, A⁻¹</td><td><code>np.linalg.det(A)</code>, <code>np.linalg.inv(A)</code></td><td><code>10.000000000000002</code> (tiny rounding)</td></tr>
      <tr><td>solve Ax = b</td><td><code>np.linalg.solve(A, b)</code></td><td><code>[10. 15.]</code></td></tr>
    </table>
    <ul class="pts">
      <li><b>Nested list vs array:</b> <code>[[1, 2], [3, 4]]</code> is a list of lists; <code>+</code> joins lists and <code>*</code> repeats them. <code>np.array</code> makes a real matrix where <code>+</code>, <code>*</code>, <code>@</code> do maths.</li>
      <li><code>np.linalg.solve(A, b)</code> is faster and more accurate than <code>np.linalg.inv(A) @ b</code>; use it in practice.</li>
      <li>Floats: det may print <code>10.000000000000002</code>. Use <code>round(…, 4)</code> when you show results.</li>
    </ul>`,
    tb: `
    <table class="t"><tr><th>Maths</th><th>numpy</th><th>Example result</th></tr>
      <tr><td>matrix</td><td><code>A = np.array([[1, 2, 3], [4, 5, 6]])</code></td><td>2-D array</td></tr>
      <tr><td>shape m × n</td><td><code>A.shape</code></td><td><code>(2, 3)</code></td></tr>
      <tr><td>a₂₃</td><td><code>A[1, 2]</code> illa <code>A[1][2]</code></td><td><code>6</code></td></tr>
      <tr><td>row 1 / column 2</td><td><code>A[0]</code> / <code>A[:, 1]</code></td><td><code>[1 2 3]</code> / <code>[2 5]</code></td></tr>
      <tr><td>Aᵀ</td><td><code>A.T</code></td><td>shape <code>(3, 2)</code></td></tr>
      <tr><td>A + B, kA</td><td><code>A + B</code>, <code>k * A</code></td><td>entry by entry</td></tr>
      <tr><td>AB</td><td><code>A @ B</code>, <code>np.matmul(A, B)</code></td><td>row × column</td></tr>
      <tr><td>Iₙ</td><td><code>np.eye(n)</code></td><td>floats: <code>[[1. 0.] [0. 1.]]</code></td></tr>
      <tr><td>det A, A⁻¹</td><td><code>np.linalg.det(A)</code>, <code>np.linalg.inv(A)</code></td><td><code>10.000000000000002</code> (chinna rounding)</td></tr>
      <tr><td>solve Ax = b</td><td><code>np.linalg.solve(A, b)</code></td><td><code>[10. 15.]</code></td></tr>
    </table>
    <ul class="pts">
      <li><b>Nested list vs array:</b> <code>[[1, 2], [3, 4]]</code> = lists-oda list; <code>+</code> lists-a join pannum, <code>*</code> repeat pannum. <code>np.array</code> real matrix aakkum; anga <code>+</code>, <code>*</code>, <code>@</code> maths pannum.</li>
      <li><code>np.linalg.solve(A, b)</code>, <code>np.linalg.inv(A) @ b</code>-a vida fast-um accurate-um; practice-la adha use pannunga.</li>
      <li>Floats: det <code>10.000000000000002</code> nu print aagalaam. Results kaattum bodhu <code>round(…, 4)</code> use pannunga.</li>
    </ul>`,
    help: { say: 'numpy turns a list of lists into a real matrix. Learn six names: shape, T, @, eye, linalg.inv / det, linalg.solve.',
      steps: [['Shape and transpose.', R`A.\text{shape} = (2, 3),\quad A^T.\text{shape} = (3, 2)`], ['Product with the right shapes.', R`(2\times3) \text{ @ } (3\times2) \to (2\times2)`], ['Determinant with rounding noise.', R`\det K = 10.000000000000002 \approx 10`], ['Solve the canteen system.', R`\texttt{solve}(\begin{bmatrix}2&3\\4&1\end{bmatrix}, (65, 55)) = (10, 15)`]],
      answer: 'shape → (2, 3); A.T → (3, 2); A @ B → (2, 2); solve → [10. 15.].',
      tg: { say: 'numpy lists-oda list-a real matrix aakkum. Aaru peru kathukkonga: shape, T, @, eye, linalg.inv / det, linalg.solve.',
        steps: ['Shape, transpose.', 'Sariyaana shapes-oda product.', 'Rounding noise-oda determinant.', 'Canteen system solve.'],
        answer: 'shape → (2, 3); A.T → (3, 2); A @ B → (2, 2); solve → [10. 15.].' } },
    check: { q: 'L = [[1, 2], [3, 4]] is a plain Python list. What does L * 2 give?', opts: ['[[2, 4], [6, 8]]', '[[1, 2], [3, 4], [1, 2], [3, 4]]', 'TypeError'], ans: 1,
      why: 'For lists, * 2 repeats the list. Only a numpy array multiplies every entry by 2.', hint: 'Lists are not matrices: "abc" * 2 = "abcabc".',
      tg: { q: 'L = [[1, 2], [3, 4]] plain Python list. L * 2 enna tharum?', why: 'Lists-ku * 2 list-a repeat pannum. numpy array mattum dhaan ovvoru entry-ayum 2-aal multiply pannum.', hint: 'Lists matrices illa: "abc" * 2 = "abcabc".' } } },
];

/* ---------- Maths lab ---------- */
const MATHLAB = [
  { t: 'Canteen revenue: matrix × vector', tag: 'Step 1',
    intro: { word: 'Matrix × vector (a linear model for every row)', plain: 'Each day\'s money is the dot product of that day\'s sales row with the price list. Change a price and every day changes at once.',
      maths: `${T(R`r = S\,p`)}, ${T(R`r_i = s_{i1}p_1 + s_{i2}p_2 + s_{i3}p_3`)}. As a function of the tea price ${T(R`p_1`)}, each day is a straight line with slope ${T(R`s_{i1}`)} (the number of teas sold).`,
      ml: 'This is a linear model ŷ = X w: X = data (sales), w = weights (prices), ŷ = predictions (revenue). Training a linear model means choosing w.',
      eg: 'Prices (10, 15, 8): r = (470, 510, 580, 456). Day 4 is only ₹6 above the ₹450 running cost.',
      tg: { plain: 'Ovvoru naal panam = andha naal sales row-oda price list dot product. Oru price maathuna ella naalum ore thadava maarum.',
        maths: `${T(R`r = S\,p`)}, ${T(R`r_i = s_{i1}p_1 + s_{i2}p_2 + s_{i3}p_3`)}. Tea price ${T(R`p_1`)}-oda function-aa paatha, ovvoru naalum oru straight line, slope ${T(R`s_{i1}`)} (vitha teas).`,
        ml: 'Idhu linear model ŷ = X w: X = data (sales), w = weights (prices), ŷ = predictions (revenue). Linear model-a train pannradhu = w-a choose pannradhu.',
        eg: 'Prices (10, 15, 8): r = (470, 510, 580, 456). Day 4 ₹450 cost-a vida ₹6 dhaan adhigam.' } },
    say: 'Move the three price sliders. The four lines show each day\'s revenue as the tea price changes; the dots are today\'s values. The verdict looks at the <b>worst</b> day against the ₹450 running cost. Then press <b>Start the tour</b>.',
    say_tg: 'Moonu price sliders-ayum nagatthunga. Naalu lines tea price maarum bodhu ovvoru naal revenue-a kaattum; dots = ippo irukura values. Verdict <b>mosamaana</b> naal-a ₹450 cost-oda compare pannum. Appuram <b>Start the tour</b> press pannunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('every day ≥ ₹500: safe profit', 'ella naalum ≥ ₹500: safe profit')}</span><span class="z-mid">⚠ ${L2('worst day ₹450–500: careful, thin margin', 'mosamaana naal ₹450–500: care, margin kammi')}</span><span class="z-bad">❌ ${L2('a day below ₹450: not safe, loss', 'oru naal ₹450-ku keezha: safe illa, nashtam')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when the tea price changes (impact table)', 'Tea price maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const COLS = ['#2e44b8', '#0f766e', '#6d4bc2', '#c9403a'];
      const HB = [{ y1: 200, y2: 450, color: '#c9403a', label: '❌ loss' }, { y1: 450, y2: 500, color: '#d97706', label: '⚠ thin' }, { y1: 500, y2: 900, color: '#0f766e', label: '✅ safe' }];
      const pr = PRICE.slice();
      const fnsFor = q => S.map((r, i) => ({ f: t => r[0] * t + r[1] * q[1] + r[2] * q[2], color: COLS[i], width: 2.5, label: DAYS[i] }));
      const pl = MK.plot(el.querySelector('.plothost'), { x: [4, 20], y: [200, 900], xlabel: 'price of tea p1 (₹)', ylabel: 'revenue of the day (₹)', hbands: HB, fns: fnsFor(pr) });
      const zone = m => m >= 500 ? 'ok' : m >= COST ? 'mid' : 'bad';
      const go = () => {
        const r = mv(S, pr), mn = Math.min(...r), worst = r.indexOf(mn);
        pl.draw({ fns: fnsFor(pr), points: r.map((v, i) => ({ x: pr[0], y: v, color: COLS[i], label: i === worst ? `${DAYS[i]}: ₹${nice(v)}` : '' })) });
        const z = zone(mn);
        el.querySelector('.zv').innerHTML = z === 'ok' ? `<div class="zverdict z-ok">${L2(`✅ <b>Safe:</b> even the worst day (${DAYS[worst]}, ₹${nice(mn)}) earns at least ₹500.`, `✅ <b>Safe:</b> mosamaana naal (${DAYS[worst]}, ₹${nice(mn)}) kooda ₹500-ku mela.`)}</div>`
          : z === 'mid' ? `<div class="zverdict z-mid">${L2(`⚠ <b>Careful:</b> ${DAYS[worst]} earns ₹${nice(mn)}, only ₹${nice(mn - COST)} above the ₹450 cost.`, `⚠ <b>Care:</b> ${DAYS[worst]} ₹${nice(mn)} dhaan, ₹450 cost-a vida ₹${nice(mn - COST)} mattum adhigam.`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ <b>Not safe:</b> ${DAYS[worst]} earns ₹${nice(mn)}, a loss of ₹${nice(COST - mn)}.`, `❌ <b>Safe illa:</b> ${DAYS[worst]} ₹${nice(mn)} dhaan, ₹${nice(COST - mn)} nashtam.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">r = (${r.map(nice).join(', ')})</div>${tex(`${bm(S)}${bv(pr)} = ${bv(r)}`)}${tex(`r_${worst + 1} = ${rvTex(S[worst], pr)} = ${nice(mn)}`)}<p class="stepinfo">${L2(`Total of 4 days: ₹${nice(r.reduce((a, b) => a + b, 0))}.`, `4 naal total: ₹${nice(r.reduce((a, b) => a + b, 0))}.`)}</p>`;
        const ROWS = [6, 8, 10, 12, 15], near = ROWS.reduce((b, t) => Math.abs(t - pr[0]) < Math.abs(b - pr[0]) ? t : b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('tea price', 'tea price')}</th>${DAYS.map(d => `<th>${d}</th>`).join('')}<th>${L2('worst day', 'mosamaana naal')}</th><th>zone</th></tr>${ROWS.map(t => { const rr = mv(S, [t, pr[1], pr[2]]), m = Math.min(...rr), zz = zone(m); return `<tr class="${t === near ? 'cur' : ''}"><td>₹${t}</td>${rr.map(v => `<td>${nice(v)}</td>`).join('')}<td>${nice(m)}</td><td>${zz === 'ok' ? '✅' : zz === 'mid' ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'p1 tea (₹)', min: 4, max: 20, step: 1, value: pr[0], fmt: v => String(v), onInput: v => { pr[0] = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'p2 samosa (₹)', min: 5, max: 25, step: 1, value: pr[1], fmt: v => String(v), onInput: v => { pr[1] = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'p3 vada (₹)', min: 4, max: 15, step: 1, value: pr[2], fmt: v => String(v), onInput: v => { pr[2] = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · One row · prices = one day.</b> Day 1 at the usual prices: 20 teas, 10 samosas, 15 vadas.', '<b>1 · Oru row · prices = oru naal.</b> Vazhakkamaana prices-la Day 1: 20 tea, 10 samosa, 15 vada.'), tex: R`r_1 = 20(10) + 10(15) + 15(8) = 470`,
          draw: { fns: fnsFor(PRICE), points: [{ x: 10, y: 470, label: 'Day 1: 470', color: COLS[0] }] } },
        { t: L2('<b>2 · Every row at once.</b> The matrix product gives all four days: four dots on the line x = 10.', '<b>2 · Ella rows-um ore thadava.</b> Matrix product naalu naalaiyum tharum: x = 10-la naalu dots.'), tex: R`Sp = (470,\ 510,\ 580,\ 456)`,
          draw: { fns: fnsFor(PRICE), points: mv(S, PRICE).map((v, i) => ({ x: 10, y: v, color: COLS[i], label: String(v) })) } },
        { t: L2('<b>3 · Slope = teas sold.</b> Raising the tea price by ₹1 adds s<sub>i1</sub> rupees: Day 3 (30 teas) has the steepest line, Day 4 (15 teas) the flattest.', '<b>3 · Slope = vitha teas.</b> Tea price ₹1 yetthuna s<sub>i1</sub> rupees add aagum: Day 3 (30 teas) line romba steep, Day 4 (15 teas) romba flat.'), tex: R`\frac{\partial r_i}{\partial p_1} = s_{i1}:\quad 20,\ 25,\ 30,\ 15`,
          draw: { fns: fnsFor(PRICE), points: [{ x: 15, y: 730, label: 'Day 3: +30 per ₹1', color: COLS[2] }, { x: 15, y: 531, label: 'Day 4: +15 per ₹1', color: COLS[3] }] } },
        { t: L2('<b>4 · The break-even price.</b> Day 4 = 15 p₁ + 306. It touches ₹450 at p₁ = 9.6: below that, Day 4 makes a loss.', '<b>4 · Break-even price.</b> Day 4 = 15 p₁ + 306. p₁ = 9.6-la ₹450-a thodudhu: adhukku keezha Day 4 nashtam.'), tex: R`15p_1 + 14(15) + 12(8) = 450 \Rightarrow 15p_1 = 144 \Rightarrow p_1 = 9.6`,
          draw: { fns: fnsFor(PRICE), points: [{ x: 9.6, y: 450, label: 'p1 = 9.6', color: COLS[3] }] } },
        { t: L2('<b>5 · Safe for every day.</b> All days reach ₹500 only when Day 4 does: p₁ ≥ 12.93.', '<b>5 · Ella naalukkum safe.</b> Day 4 ₹500 thottaa dhaan ellaa naalum safe: p₁ ≥ 12.93.'), tex: R`15p_1 + 306 = 500 \Rightarrow p_1 = 12.93`,
          draw: { fns: fnsFor(PRICE), points: [{ x: 12.93, y: 500, label: 'p1 = 12.93', color: COLS[3] }] } },
      ], { title: L2('How matrix × vector works on this graph', 'Indha graph-la matrix × vector epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Shape checker: can A @ B be done?', tag: 'Step 2',
    intro: { word: 'The shape rule (m × n)(n × p) = m × p', plain: 'Two matrices can be multiplied only if a row of the first is as long as a column of the second. The outside numbers give the answer\'s shape.',
      maths: `${T(R`(m\times n)(k\times p)`)} is defined only when ${T(R`n = k`)}; then the answer is ${T(R`m\times p`)} and needs ${T(R`m\,n\,p`)} multiplications.`,
      ml: 'Most bugs in ML code are shape bugs. Before every <code>@</code>, write the shapes: X (n × d) @ w (d,) → (n,).',
      eg: '(4 × 3)(3 × 2) → 4 × 2 with 24 multiplications. (2 × 3)(2 × 3) → ValueError.',
      tg: { plain: 'First matrix-oda row, second matrix-oda column alavu length-aa irundhaa dhaan multiply panna mudiyum. Veliya irukura numbers answer shape.',
        maths: `${T(R`(m\times n)(k\times p)`)} ${T(R`n = k`)} aanaa mattum define aagum; appo answer ${T(R`m\times p`)}, ${T(R`m\,n\,p`)} multiplications venum.`,
        ml: 'ML code-la perumbaalum bugs shape bugs. Ovvoru <code>@</code>-kkum munnaadi shapes ezhudhunga: X (n × d) @ w (d,) → (n,).',
        eg: '(4 × 3)(3 × 2) → 4 × 2, 24 multiplications. (2 × 3)(2 × 3) → ValueError.' } },
    say: 'Set the shapes of A (m × n) and B (k × p). If n ≠ k you get the numpy error. If they match, the graph shows how the work m·n·p grows with the inner size, and the verdict says whether it is sensible by hand.',
    say_tg: 'A (m × n), B (k × p) shapes set pannunga. n ≠ k na numpy error varum. Match aanaa, ulla size-oda velai m·n·p epdi valarudhu nu graph kaattum; kaila panna sariyaa nu verdict sollum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('≤ 30 multiplications: fine by hand (exam size)', '≤ 30 multiplications: kaila pannalaam (exam size)')}</span><span class="z-mid">⚠ ${L2('31–100: careful, slow by hand', '31–100: care, kaila slow')}</span><span class="z-bad">❌ ${L2('over 100, or inner sizes differ: not safe by hand / error', '100-ku mela, illa ulla sizes vera: kaila safe illa / error')}</span></div></div>
        <div><div class="sl"></div><div class="pics"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Some shapes (impact table)', 'Sila shapes (impact table)')}</div><div class="imp"></div>`;
      const sz = { m: 2, n: 3, k: 3, p: 2 };
      const HB = [{ y1: 0, y2: 30, color: '#0f766e', label: '✅' }, { y1: 30, y2: 100, color: '#d97706', label: '⚠' }, { y1: 100, y2: 230, color: '#c9403a', label: '❌' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [1, 6], y: [0, 230], xlabel: 'inner size n (= k)', ylabel: 'multiplications m·n·p', hbands: HB });
      const box = (r, c, name, col) => `<div style="display:inline-block;text-align:center;margin:4px 8px;vertical-align:middle"><div class="lhead">${name} (${r} × ${c})</div><div style="display:inline-grid;grid-template-columns:repeat(${c},12px);gap:3px;padding:4px;border-left:3px solid #344054;border-right:3px solid #344054;border-radius:6px">${Array.from({ length: r * c }, () => `<span style="width:12px;height:12px;border-radius:3px;background:${col}"></span>`).join('')}</div></div>`;
      const ROWS = [[2, 2, 2, 2], [2, 3, 3, 2], [3, 3, 3, 3], [4, 3, 3, 2], [2, 3, 2, 3], [6, 6, 6, 6], [100, 50, 50, 10]];
      const go = () => {
        const { m, n, k, p } = sz, okS = n === k, work = m * n * p;
        pl.draw({ fns: [{ f: t => m * t * p, color: '#2e44b8', width: 3 }], points: okS ? [{ x: n, y: work, label: `${m}·${n}·${p} = ${work}` }] : [] , vlines: okS ? [] : [{ x: n, label: 'n', color: '#c9403a' }, { x: k, label: 'k', color: '#c9403a' }] });
        el.querySelector('.pics').innerHTML = `${box(m, n, 'A', '#93c5fd')}${op('@')}${box(k, p, 'B', '#fcd34d')}${op('=')}${okS ? box(m, p, 'C', '#86efac') : `<span style="font-size:1.6em;color:var(--red)">✗</span>`}`;
        el.querySelector('.zv').innerHTML = !okS ? `<div class="zverdict z-bad">${L2(`❌ <b>Not defined.</b> A has ${n} columns but B has ${k} rows: a row of length ${n} cannot pair with a column of length ${k}.`, `❌ <b>Define aagaadhu.</b> A-ku ${n} columns, B-ku ${k} rows: ${n} length row ${k} length column-oda jodi sera mudiyaadhu.`)}<br><code style="font-size:.8em">ValueError: matmul: Input operand 1 has a mismatch in its core dimension 0, with gufunc signature (n?,k),(k,m?)-&gt;(n?,m?) (size ${k} is different from ${n})</code></div>`
          : work <= 30 ? `<div class="zverdict z-ok">${L2(`✅ <b>Defined:</b> answer ${m} × ${p}; ${work} multiplications, fine by hand.`, `✅ <b>Define aagum:</b> answer ${m} × ${p}; ${work} multiplications, kaila pannalaam.`)}</div>`
          : work <= 100 ? `<div class="zverdict z-mid">${L2(`⚠ <b>Defined</b>, answer ${m} × ${p}, but ${work} multiplications: slow and error-prone by hand.`, `⚠ <b>Define aagum</b>, answer ${m} × ${p}, aana ${work} multiplications: kaila slow, thappu varum.`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ <b>Defined</b>, answer ${m} × ${p}, but ${work} multiplications: not safe by hand, use numpy.`, `❌ <b>Define aagum</b>, answer ${m} × ${p}, aana ${work} multiplications: kaila safe illa, numpy use pannunga.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = okS ? `${tex(`(${m}\\times\\underline{${n}})(\\underline{${k}}\\times ${p}) = ${m}\\times ${p}`)}${tex(`\\text{work} = ${m}\\cdot${n}\\cdot${p} = ${work}`)}<p class="stepinfo">${L2(`B @ A: (${k} × ${p})(${m} × ${n}) is ${p === m ? `defined, ${k} × ${n}` : 'not defined'}, so the order matters.`, `B @ A: (${k} × ${p})(${m} × ${n}) ${p === m ? `define aagum, ${k} × ${n}` : 'define aagaadhu'}, so order mukkiyam.`)}</p>` : tex(`(${m}\\times ${n})(${k}\\times ${p}):\\ ${n} \\ne ${k}`);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>A</th><th>B</th><th>${L2('answer', 'answer')}</th><th>m·n·p</th><th>zone</th></tr>${ROWS.map(([a, b, c, d]) => { const ok2 = b === c, w = a * b * d, cur = a === m && b === n && c === k && d === p; return `<tr class="${cur ? 'cur' : ''}"><td>${a} × ${b}</td><td>${c} × ${d}</td><td>${ok2 ? `${a} × ${d}` : 'ValueError'}</td><td>${ok2 ? w : '—'}</td><td>${!ok2 || w > 100 ? '❌' : w > 30 ? '⚠' : '✅'}</td></tr>`; }).join('')}</table>`;
      };
      [['m', 'm (rows of A)'], ['n', 'n (columns of A)'], ['k', 'k (rows of B)'], ['p', 'p (columns of B)']].forEach(([key, lab]) => MK.slider(el.querySelector('.sl'), { label: lab, min: 1, max: 6, step: 1, value: sz[key], fmt: v => String(v), onInput: v => { sz[key] = v; go(); } }));
      go();
    } },

  { t: 'Determinant and inverse explorer', tag: 'Step 3',
    intro: { word: 'Determinant: can the matrix be undone?', plain: 'The determinant is one number from a square matrix. It tells how much the matrix stretches area. If it is 0, the matrix squashes everything flat and cannot be undone.',
      maths: `${T(R`\det\begin{bmatrix}a&b\\c&d\end{bmatrix} = ad - bc`)}; ${T(R`A^{-1} = \frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}`)} exists only when ${T(R`ad - bc \ne 0`)}. With a, b, c fixed, det is a straight line in d with slope a.`,
      ml: 'Linear regression needs (XᵀX)⁻¹. If two features are copies of each other (height in cm and in inches), det(XᵀX) = 0 and the inverse fails: this is called <b>multicollinearity</b>.',
      eg: 'K = [[4, 7], [2, 6]]: det = 10, K⁻¹ = [[0.6, −0.7], [−0.2, 0.4]]. [[2, 4], [1, 2]]: det = 0, no inverse.',
      tg: { plain: 'Determinant = square matrix-la irundhu oru number. Matrix area-va evlo stretch pannudhu nu sollum. 0 na matrix ellathaiyum thattaiyaa nasukkum, undo panna mudiyaadhu.',
        maths: `${T(R`\det\begin{bmatrix}a&b\\c&d\end{bmatrix} = ad - bc`)}; ${T(R`ad - bc \ne 0`)} aanaa mattum ${T(R`A^{-1}`)} irukkum. a, b, c fix-aa irundha det d-la straight line, slope a.`,
        ml: 'Linear regression-ku (XᵀX)⁻¹ venum. Rendu features onnoda copy-aa irundha (height cm-la-um inches-la-um), det(XᵀX) = 0, inverse fail aagum: idhu <b>multicollinearity</b>.',
        eg: 'K = [[4, 7], [2, 6]]: det = 10, K⁻¹ = [[0.6, −0.7], [−0.2, 0.4]]. [[2, 4], [1, 2]]: det = 0, inverse illa.' } },
    say: 'Move a, b, c, d. Left: det as a line in d (zones by |det|). Right: what the matrix does to the unit square (its area is |det|). Watch the inverse blow up as det goes near 0. Then take the tour.',
    say_tg: 'a, b, c, d-a nagatthunga. Left: d-la det oru line (|det| vechu zones). Right: matrix unit square-a enna pannudhu (area = |det|). det 0 kitta pogum bodhu inverse periyadhaagudhu paarunga. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('|det| ≥ 1: safe to invert', '|det| ≥ 1: invert panna safe')}</span><span class="z-mid">⚠ ${L2('0.25 ≤ |det| < 1: careful, inverse has big numbers', '0.25 ≤ |det| < 1: care, inverse-la periya numbers')}</span><span class="z-bad">❌ ${L2('|det| < 0.25 (or 0): not safe / no inverse', '|det| < 0.25 (illa 0): safe illa / inverse illa')}</span></div></div>
        <div><div class="sl"></div><div class="sq"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when d changes (impact table)', 'd maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const M = { a: 4, b: 7, c: 2, d: 6 };
      const HB = [{ y1: -0.25, y2: 0.25, color: '#c9403a', op: 0.3 }, { y1: 0.25, y2: 1, color: '#d97706' }, { y1: -1, y2: -0.25, color: '#d97706' }, { y1: 1, y2: 40, color: '#0f766e', op: 0.1 }, { y1: -40, y2: -1, color: '#0f766e', op: 0.1 }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-6, 6], y: [-30, 30], xlabel: 'd (bottom-right entry)', ylabel: 'det = a·d − b·c', hbands: HB, hlines: [{ y: 0, label: 'det = 0', color: '#c9403a' }] });
      const sq = MK.plot(el.querySelector('.sq'), { x: [-12, 12], y: [-12, 12], w: 320, h: 260, xlabel: 'x', ylabel: 'y' });
      const zone = d => Math.abs(d) >= 1 ? 'ok' : Math.abs(d) >= 0.25 ? 'mid' : 'bad';
      const go = () => {
        const { a, b, c, d } = M, D = a * d - b * c, A = [[a, b], [c, d]], I = inv2(A), z = zone(D);
        pl.draw({ fns: [{ f: t => a * t - b * c, color: '#2e44b8', width: 3 }], points: [{ x: d, y: D, label: `det = ${nice(D)}` }], vlines: a !== 0 ? [{ x: b * c / a, label: `d = ${nice(b * c / a)} → 0`, color: '#c9403a' }] : [] });
        sq.draw({ segs: [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]].map(([x1, y1, x2, y2]) => ({ x1, y1, x2, y2, color: '#98a2b3', width: 2, dash: true })).concat([[0, 0, a, c], [a, c, a + b, c + d], [a + b, c + d, b, d], [b, d, 0, 0]].map(([x1, y1, x2, y2]) => ({ x1, y1, x2, y2, color: z === 'bad' ? '#c9403a' : '#0f766e', width: 3 }))), points: [{ x: a, y: c, label: '(a, c)', r: 4 }, { x: b, y: d, label: '(b, d)', r: 4, color: '#6d4bc2' }] });
        el.querySelector('.zv').innerHTML = z === 'ok' ? `<div class="zverdict z-ok">${L2(`✅ <b>Safe to invert:</b> det = ${nice(D)}. The square's area is multiplied by ${nice(Math.abs(D))}.`, `✅ <b>Invert panna safe:</b> det = ${nice(D)}. Square area ${nice(Math.abs(D))} madangu aagudhu.`)}</div>`
          : z === 'mid' ? `<div class="zverdict z-mid">${L2(`⚠ <b>Careful:</b> det = ${nice(D)} is small, so the inverse divides by a small number and its entries are large. Small errors in the data grow.`, `⚠ <b>Care:</b> det = ${nice(D)} chinnadhu, so inverse chinna number-aal divide pannudhu, entries periyadhu. Data-la chinna thappu valarum.`)}</div>`
          : `<div class="zverdict z-bad">${L2(D === 0 ? '❌ <b>Singular:</b> det = 0. The square is squashed onto a line; no inverse exists (np.linalg.inv raises LinAlgError).' : `❌ <b>Not safe:</b> det = ${nice(D)} is almost 0; the inverse is huge and unreliable.`, D === 0 ? '❌ <b>Singular:</b> det = 0. Square oru line-aa nasungiduchu; inverse illa (np.linalg.inv LinAlgError kudukkum).' : `❌ <b>Safe illa:</b> det = ${nice(D)} kittatthatta 0; inverse romba periyadhu, nambakkoodaadhu.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">det = ${nice(D)}</div>${tex(`\\det ${bm(A)} = (${nice(a)})(${nice(d)}) - (${nice(b)})(${nice(c)}) = ${nice(D)}`)}` + (I ? tex(`A^{-1} = \\frac{1}{${nice(D)}}${bm([[d, -b], [-c, a]])} = ${bm(I)}`) + tex(`AA^{-1} = ${bm(mm(A, I))}`) : `<p>${L2('No inverse: you cannot divide by 0.', 'Inverse illa: 0-aal divide panna mudiyaadhu.')}</p>`);
        const ds = [-4, -2, 0, 2, 4, 6].concat(a !== 0 ? [b * c / a] : []).sort((x, y) => x - y).filter((v, i, arr) => i === 0 || Math.abs(v - arr[i - 1]) > 1e-9);
        const near = ds.reduce((bb, v) => Math.abs(v - d) < Math.abs(bb - d) ? v : bb);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>d</th><th>det</th><th>${L2('largest |entry| of A⁻¹', 'A⁻¹-la periya |entry|')}</th><th>zone</th></tr>${ds.map(v => { const DD = a * v - b * c, II = inv2([[a, b], [c, v]]), zz = zone(DD); return `<tr class="${v === near ? 'cur' : ''}"><td>${nice(v)}</td><td>${nice(DD)}</td><td>${II ? nice(Math.max(...II.flat().map(Math.abs))) : L2('none', 'illa')}</td><td>${zz === 'ok' ? '✅' : zz === 'mid' ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      ['a', 'b', 'c', 'd'].forEach(key => MK.slider(el.querySelector('.sl'), { label: key, min: -6, max: 6, step: 0.5, value: M[key], onInput: v => { M[key] = v; go(); } }));
      go();
      const Kf = { f: t => 4 * t - 14, color: '#2e44b8', width: 3 };
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · K = [[4, 7], [2, 6]].</b> Keep a = 4, b = 7, c = 2 and let d move: det = 4d − 14, a straight line with slope a = 4.', '<b>1 · K = [[4, 7], [2, 6]].</b> a = 4, b = 7, c = 2 fix, d mattum nagarattum: det = 4d − 14, slope a = 4 irukura straight line.'), tex: R`\det = 4d - 7(2) = 4d - 14`, draw: { fns: [Kf], points: [], vlines: [] } },
        { t: L2('<b>2 · At d = 6:</b> det = 24 − 14 = 10. Safe zone: the inverse is (1/10)[[6, −7], [−2, 4]].', '<b>2 · d = 6-la:</b> det = 24 − 14 = 10. Safe zone: inverse = (1/10)[[6, −7], [−2, 4]].'), tex: R`\det K = 10,\quad K^{-1} = \begin{bmatrix}0.6&-0.7\\-0.2&0.4\end{bmatrix}`, draw: { fns: [Kf], points: [{ x: 6, y: 10, label: 'd = 6: det 10' }], vlines: [] } },
        { t: L2('<b>3 · The singular point.</b> det = 0 when 4d = 14, d = 3.5. Then row 1 (4, 7) = 2 × row 2 (2, 3.5): the rows repeat each other.', '<b>3 · Singular point.</b> 4d = 14, d = 3.5-la det = 0. Appo row 1 (4, 7) = 2 × row 2 (2, 3.5): rows onna onnu repeat pannudhu.'), tex: R`4d - 14 = 0 \Rightarrow d = 3.5,\quad (4, 7) = 2\,(2, 3.5)`, draw: { fns: [Kf], points: [{ x: 3.5, y: 0, label: 'd = 3.5: singular', color: '#c9403a' }], vlines: [{ x: 3.5, color: '#c9403a' }] } },
        { t: L2('<b>4 · Near the singular point.</b> d = 3.6 gives det = 0.4: the inverse has entries like 3.6 ÷ 0.4 = 9 and 7 ÷ 0.4 = 17.5. Big numbers, careful zone.', '<b>4 · Singular point pakkathula.</b> d = 3.6 → det = 0.4: inverse entries 3.6 ÷ 0.4 = 9, 7 ÷ 0.4 = 17.5 maadhiri. Periya numbers, care zone.'), tex: R`\det = 0.4 \Rightarrow A^{-1} = \tfrac{1}{0.4}\begin{bmatrix}3.6&-7\\-2&4\end{bmatrix} = \begin{bmatrix}9&-17.5\\-5&10\end{bmatrix}`, draw: { fns: [Kf], points: [{ x: 3.6, y: 0.4, label: 'det 0.4', color: '#d97706' }], vlines: [] } },
        { t: L2('<b>5 · The sign.</b> For d &lt; 3.5 det is negative: the square is flipped (like a mirror). The size |det| still decides if the inverse is safe.', '<b>5 · Sign.</b> d &lt; 3.5-la det negative: square flip aagudhu (kannaadi maadhiri). Inverse safe-aa nu |det| size dhaan mudivu pannum.'), tex: R`d = 2:\ \det = 8 - 14 = -6,\ |\det| = 6`, draw: { fns: [Kf], points: [{ x: 2, y: -6, label: 'd = 2: det −6' }], vlines: [] } },
      ], { title: L2('How the determinant decides the inverse (on this graph)', 'Determinant inverse-a epdi mudivu pannudhu (indha graph-la)'), onEnd: go });
    } },

  { t: 'Two equations, two lines', tag: 'Step 4',
    intro: { word: 'A linear system A x = b', plain: 'Two equations in two unknowns are two straight lines. The answer is the point where they cross. Parallel lines never cross: no answer.',
      maths: `${T(R`\begin{bmatrix}a_{11}&a_{12}\\a_{21}&a_{22}\end{bmatrix}\begin{bmatrix}t\\s\end{bmatrix} = \begin{bmatrix}b_1\\b_2\end{bmatrix}`)}, ${T(R`x = A^{-1}b`)} when ${T(R`\det A \ne 0`)}; Cramer: ${T(R`t = \frac{b_1a_{22} - a_{12}b_2}{\det A},\ s = \frac{a_{11}b_2 - b_1a_{21}}{\det A}`)}.`,
      ml: 'Fitting a line exactly through 2 points, or the normal equations of linear regression (Unit II), are linear systems. <code>np.linalg.solve(A, b)</code> solves them.',
      eg: '2t + 3s = 65, 4t + s = 55 → t = 10, s = 15 (tea ₹10, samosa ₹15).',
      tg: { plain: 'Rendu unknowns-oda rendu equations = rendu straight lines. Answer = rendum cross aagura point. Parallel lines cross aagaadhu: answer illa.',
        maths: `${T(R`x = A^{-1}b`)}, ${T(R`\det A \ne 0`)} aanaa. Cramer: ${T(R`t = \frac{b_1a_{22} - a_{12}b_2}{\det A},\ s = \frac{a_{11}b_2 - b_1a_{21}}{\det A}`)}.`,
        ml: '2 points vazhiya exact-aa line podradhu, linear regression normal equations (Unit II) — ellame linear systems. <code>np.linalg.solve(A, b)</code> solve pannum.',
        eg: '2t + 3s = 65, 4t + s = 55 → t = 10, s = 15 (tea ₹10, samosa ₹15).' } },
    say: 'Change the coefficients of the two bills. The blue and green lines are the two equations; the orange dot is the solution. Make a₂₂ = 6 to see parallel lines (det = 0).',
    say_tg: 'Rendu bills-oda coefficients-a maathunga. Blue, green lines = rendu equations; orange dot = solution. a₂₂ = 6 vechu parallel lines paarunga (det = 0).',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('|det| ≥ 3: lines cross clearly, one safe answer', '|det| ≥ 3: lines theliva cross, oru safe answer')}</span><span class="z-mid">⚠ ${L2('0 < |det| < 3: nearly parallel, careful', '0 < |det| < 3: kittatthatta parallel, care')}</span><span class="z-bad">❌ ${L2('det = 0: parallel or same line, no unique answer', 'det = 0: parallel illa ore line, unique answer illa')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('What happens when a₂₂ changes (impact table)', 'a₂₂ maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const E = { a11: 2, a12: 3, b1: 65, a21: 4, a22: 1, b2: 55 };
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-5, 35], y: [-5, 35], xlabel: 't = price of tea', ylabel: 's = price of samosa' });
      const line = (a, b, c, col) => b !== 0 ? { fn: { f: t => (c - a * t) / b, color: col, width: 3 } } : a !== 0 ? { vl: { x: c / a, color: col } } : {};
      const solve = (e) => { const D = e.a11 * e.a22 - e.a12 * e.a21; return { D, t: D ? (e.b1 * e.a22 - e.a12 * e.b2) / D : NaN, s: D ? (e.a11 * e.b2 - e.b1 * e.a21) / D : NaN }; };
      const zone = D => Math.abs(D) >= 3 ? 'ok' : D !== 0 ? 'mid' : 'bad';
      const go = () => {
        const L1 = line(E.a11, E.a12, E.b1, '#2e44b8'), L2l = line(E.a21, E.a22, E.b2, '#0f766e'), r = solve(E), z = zone(r.D);
        pl.draw({ fns: [L1.fn, L2l.fn].filter(Boolean), vlines: [L1.vl, L2l.vl].filter(Boolean), points: r.D ? [{ x: r.t, y: r.s, label: `(${nice(r.t)}, ${nice(r.s)})` }] : [] });
        el.querySelector('.zv').innerHTML = z === 'ok' ? `<div class="zverdict z-ok">${L2(`✅ <b>One clear answer:</b> det = ${nice(r.D)}; t = ${nice(r.t)}, s = ${nice(r.s)}.`, `✅ <b>Oru theliva answer:</b> det = ${nice(r.D)}; t = ${nice(r.t)}, s = ${nice(r.s)}.`)}</div>`
          : z === 'mid' ? `<div class="zverdict z-mid">${L2(`⚠ <b>Nearly parallel:</b> det = ${nice(r.D)}. A small change in a bill moves the crossing point a lot.`, `⚠ <b>Kittatthatta parallel:</b> det = ${nice(r.D)}. Bill-la chinna maatram cross point-a romba nagarthum.`)}</div>`
          : `<div class="zverdict z-bad">${L2('❌ <b>det = 0:</b> the lines are parallel (no answer) or the same line (infinitely many). np.linalg.solve raises LinAlgError.', '❌ <b>det = 0:</b> lines parallel (answer illa) illa ore line (ennilladha answers). np.linalg.solve LinAlgError kudukkum.')}</div>`;
        const A = [[E.a11, E.a12], [E.a21, E.a22]], I = inv2(A);
        el.querySelector('.mlwork').innerHTML = `${tex(`${bm(A)}\\begin{bmatrix}t\\\\s\\end{bmatrix} = ${bv([E.b1, E.b2])}`)}${tex(`\\det A = (${E.a11})(${E.a22}) - (${E.a12})(${E.a21}) = ${nice(r.D)}`)}` + (I ? `${tex(`t = \\frac{(${E.b1})(${E.a22}) - (${E.a12})(${E.b2})}{${nice(r.D)}} = ${nice(r.t)}`)}${tex(`s = \\frac{(${E.a11})(${E.b2}) - (${E.b1})(${E.a21})}{${nice(r.D)}} = ${nice(r.s)}`)}<p class="stepinfo">${L2('Check:', 'Check:')} ${E.a11}(${nice(r.t)}) + ${E.a12}(${nice(r.s)}) = ${nice(E.a11 * r.t + E.a12 * r.s)}, ${E.a21}(${nice(r.t)}) + ${E.a22}(${nice(r.s)}) = ${nice(E.a21 * r.t + E.a22 * r.s)}</p>` : '');
        const ROWS = [1, 3, 5, 6, 7, 9], near = ROWS.reduce((b, v) => Math.abs(v - E.a22) < Math.abs(b - E.a22) ? v : b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>a₂₂</th><th>det</th><th>t</th><th>s</th><th>zone</th></tr>${ROWS.map(v => { const rr = solve(Object.assign({}, E, { a22: v })), zz = zone(rr.D); return `<tr class="${v === near ? 'cur' : ''}"><td>${v}</td><td>${nice(rr.D)}</td><td>${rr.D ? nice(rr.t) : '—'}</td><td>${rr.D ? nice(rr.s) : '—'}</td><td>${zz === 'ok' ? '✅' : zz === 'mid' ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      [['a11', 'a₁₁ (teas in bill 1)', -6, 6, 1], ['a12', 'a₁₂ (samosas in bill 1)', -6, 6, 1], ['b1', 'b₁ (bill 1 ₹)', 0, 120, 1], ['a21', 'a₂₁ (teas in bill 2)', -6, 6, 1], ['a22', 'a₂₂ (samosas in bill 2)', -6, 9, 1], ['b2', 'b₂ (bill 2 ₹)', 0, 120, 1]]
        .forEach(([key, lab, mn, mx, st]) => MK.slider(el.querySelector('.sl'), { label: lab, min: mn, max: mx, step: st, value: E[key], fmt: v => String(v), onInput: v => { E[key] = v; go(); } }));
      go();
    } },

  { t: 'Solve it by hand: your numbers', tag: 'Exam working',
    intro: { word: 'The exam steps for 2 × 2 matrices', plain: 'Type two 2 × 2 matrices and a vector from your question. Every step appears as you would write it in the exam: each product entry, the determinant, the inverse, the check and the solution.',
      maths: '(1) AB entry by entry: row · column → (2) BA, compare → (3) det A = ad − bc → (4) A⁻¹ = (1/det)[[d, −b], [−c, a]] → (5) check A A⁻¹ = I → (6) x = A⁻¹ b (and Cramer).',
      ml: 'numpy does exactly these steps with <code>A @ B</code>, <code>np.linalg.det</code>, <code>np.linalg.inv</code> and <code>np.linalg.solve</code>.',
      eg: 'A = [[2, 3], [4, 1]], b = (65, 55): det = −10, x = (10, 15).',
      tg: { plain: 'Unga question-la irukura rendu 2 × 2 matrices, oru vector type pannunga. Exam-la ezhudhura maadhiriye ovvoru step-um varum: ovvoru product entry, determinant, inverse, check, solution.',
        maths: '(1) AB entry by entry: row · column → (2) BA, compare → (3) det A = ad − bc → (4) A⁻¹ = (1/det)[[d, −b], [−c, a]] → (5) A A⁻¹ = I check → (6) x = A⁻¹ b (Cramer-um).',
        ml: 'numpy <code>A @ B</code>, <code>np.linalg.det</code>, <code>np.linalg.inv</code>, <code>np.linalg.solve</code> vechu idhe steps-a dhaan pannum.',
        eg: 'A = [[2, 3], [4, 1]], b = (65, 55): det = −10, x = (10, 15).' } },
    say: 'Type the entries of A, B and b. Use it to check your homework: each line is one step of the exam working.',
    say_tg: 'A, B, b entries type pannunga. Homework check panna use pannunga: ovvoru line-um exam working-la oru step.',
    widget(el){
      const F = [['A: a', 2], ['A: b', 3], ['A: c', 4], ['A: d', 1], ['B: row1 col1', 1], ['B: row1 col2', 4], ['B: row2 col1', 2], ['B: row2 col2', 5], ['vector b₁', 65], ['vector b₂', 55]];
      el.innerHTML = `<div class="calcin">${F.map(([l, v], i) => `<label>${l}<input type="number" step="any" value="${v}" data-i="${i}"></label>`).join('')}</div><div class="mlwork"></div>`;
      const go = () => {
        const v = [...el.querySelectorAll('.calcin input')].map(x => Number.isFinite(+x.value) ? +x.value : 0);
        const A = [[v[0], v[1]], [v[2], v[3]]], B = [[v[4], v[5]], [v[6], v[7]]], bb = [v[8], v[9]];
        const AB = mm(A, B), BA = mm(B, A), D = det2(A), I = inv2(A);
        const ent = (X, Y, i, j) => `(${X === A ? 'AB' : 'BA'})_{${i + 1}${j + 1}} = ${rcTex(X, Y, i, j)} = ${nice(mm(X, Y)[i][j])}`;
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2('Product AB, one entry at a time (row of A · column of B):', 'AB product, oru entry oru entry-aa (A row · B column):')}</div><div class="mh-sm">${[0, 1].map(i => [0, 1].map(j => tex(ent(A, B, i, j))).join('')).join('')}${tex(`AB = ${bm(AB)}`)}</div></li>`;
        const same = JSON.stringify(AB) === JSON.stringify(BA);
        h += `<li><div class="mh-st">${L2('The other order, BA:', 'Matha order, BA:')}</div><div class="mh-sm">${tex(`BA = ${bm(BA)}`)}<p class="stepinfo">${same ? L2('Here AB = BA (a special case).', 'Inga AB = BA (special case).') : L2('AB ≠ BA: the order matters.', 'AB ≠ BA: order mukkiyam.')}</p></div></li>`;
        h += `<li><div class="mh-st">${L2('Determinant of A:', 'A-oda determinant:')}</div><div class="mh-sm">${tex(`\\det A = (${nice(A[0][0])})(${nice(A[1][1])}) - (${nice(A[0][1])})(${nice(A[1][0])}) = ${nice(D)}`)}</div></li>`;
        if (!I){ h += `<li><div class="mh-st">${L2('det = 0: A is singular. No inverse, and A x = b has no unique solution.', 'det = 0: A singular. Inverse illa, A x = b-ku unique solution illa.')}</div></li></ol><div class="mh-ans">det A = 0 → ${L2('no inverse', 'inverse illa')}</div>`; el.querySelector('.mlwork').innerHTML = h; return; }
        h += `<li><div class="mh-st">${L2('Inverse: swap a and d, change the signs of b and c, divide by det:', 'Inverse: a, d swap, b, c sign maathu, det-aal divide:')}</div><div class="mh-sm">${tex(`A^{-1} = \\frac{1}{${nice(D)}}${bm([[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]])} = ${bm(I)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Check: A A⁻¹ should be I:', 'Check: A A⁻¹ = I aaganum:')}</div><div class="mh-sm">${tex(`AA^{-1} = ${bm(mm(A, I))}`)}</div></li>`;
        const x = mv(I, bb), D1 = bb[0] * A[1][1] - A[0][1] * bb[1], D2 = A[0][0] * bb[1] - bb[0] * A[1][0];
        h += `<li><div class="mh-st">${L2('Solve A x = b: x = A⁻¹ b, and the same by Cramer\'s rule:', 'A x = b solve: x = A⁻¹ b, Cramer rule-laiyum adhe:')}</div><div class="mh-sm">${tex(`x = A^{-1}b = ${bm(I)}${bv(bb)} = ${bv(x)}`)}${tex(`x_1 = \\frac{(${nice(bb[0])})(${nice(A[1][1])}) - (${nice(A[0][1])})(${nice(bb[1])})}{${nice(D)}} = ${nice(D1 / D)},\\quad x_2 = \\frac{(${nice(A[0][0])})(${nice(bb[1])}) - (${nice(bb[0])})(${nice(A[1][0])})}{${nice(D)}} = ${nice(D2 / D)}`)}</div></li></ol><div class="mh-ans">det A = ${nice(D)}, x = (${nice(x[0])}, ${nice(x[1])})</div>`;
        el.querySelector('.mlwork').innerHTML = h;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Canteen revenue with plain lists', kind: 'Data written in the code',
    say: 'The sales matrix and the prices are <b>written into the code</b> as nested lists. <code>matvec</code> takes each row and adds row[k] × x[k]: a dot product per row. Press <b>Trace step by step</b> and watch <code>total</code> grow to 470, 510, 580 and 456.',
    say_tg: 'Sales matrix-um prices-um nested lists-aa <b>code-laye ezhudhirukku</b>. <code>matvec</code> ovvoru row-ayum eduthu row[k] × x[k]-a add pannum: row-ku oru dot product. <b>Trace step by step</b> press panni <code>total</code> 470, 510, 580, 456-aa valarudhu paarunga.',
    code: `S = [[20, 10, 15],
     [25, 12, 10],
     [30, 8, 20],
     [15, 14, 12]]
price = [10, 15, 8]

def matvec(A, x):
    out = []
    for row in A:
        total = 0
        for k in range(len(x)):
            total = total + row[k] * x[k]
        out.append(total)
    return out

revenue = matvec(S, price)
print("Shape of S:", len(S), "x", len(S[0]))
print("Revenue per day:", revenue)
print("Total for 4 days:", sum(revenue))
print("Days below 450:", [i + 1 for i in range(4) if revenue[i] < 450])`,
    vars: [['S', 'the sales matrix: 4 rows (days) × 3 columns (items)', 'a list of 4 lists, written in the code', 'S (4 × 3)'], ['price', 'the price vector', 'written in the code: [10, 15, 8]', 'p'], ['row', 'one row of the matrix = one day', 'the outer loop takes the rows one by one', 'row i of S'], ['k', 'position inside the row (0, 1, 2)', 'range(len(x))', 'the index j of s_ij'], ['total', 'the dot product being added up', 'starts at 0, adds row[k] * x[k]', 'r_i = Σ s_ij p_j'], ['out / revenue', 'the result vector', 'one total appended per row', 'S p = (470, 510, 580, 456)']],
    vars_tg: [['sales matrix: 4 rows (naal) × 3 columns (items)', '4 lists-oda list, code-la ezhudhinadhu'], ['price vector', 'code-la ezhudhinadhu: [10, 15, 8]'], ['matrix-la oru row = oru naal', 'veliya loop rows-a onnu onnaa edukkum'], ['row-kulla position (0, 1, 2)', 'range(len(x))'], ['add aagura dot product', '0-la start, row[k] * x[k] add'], ['result vector', 'row-ku oru total append']],
    help: { problem: 'Sales of 4 days (rows) × 3 items (columns) and prices (10, 15, 8). Find the money of each day, the total, and the days below ₹450.',
      formulas: [[R`(Sp)_i = \sum_j s_{ij}\,p_j`, 'Row i · prices.']],
      symbols: [['S', 'sales matrix', '4 × 3'], ['p', 'prices', '(10, 15, 8)']],
      steps: [['Row 1.', R`200 + 150 + 120 = 470`], ['Row 2.', R`250 + 180 + 80 = 510`], ['Row 3.', R`300 + 120 + 160 = 580`], ['Row 4.', R`150 + 210 + 96 = 456`], ['Total.', R`470 + 510 + 580 + 456 = 2016`]],
      answer: 'Shape 4 x 3; revenue [470, 510, 580, 456]; total 2016; no day below 450 (empty list).',
      tg: { problem: '4 naal (rows) × 3 items (columns) sales, prices (10, 15, 8). Ovvoru naal panam, total, ₹450-ku keezha irukura naatkal kandupidinga.',
        steps: ['Row 1.', 'Row 2.', 'Row 3.', 'Row 4.', 'Total.'], answer: 'Shape 4 x 3; revenue [470, 510, 580, 456]; total 2016; ₹450-ku keezha endha naalum illa (empty list).' } } },

  { t: 'Solve two equations typed by the user', kind: 'Data typed by the user',
    say: 'The program <b>reads two equations</b> a·x + b·y = e and c·x + d·y = f with <code>input()</code>, computes the determinant, the 2 × 2 inverse by the formula, and x = A⁻¹ b. Change the Input box (try <code>3 6 9</code> and <code>1 2 3</code>, a singular system) and run again.',
    say_tg: 'Program <code>input()</code> vechu a·x + b·y = e, c·x + d·y = f nu <b>rendu equations padikkum</b>, determinant, formula-aal 2 × 2 inverse, x = A⁻¹ b kandupidikkum. Input box-a maathunga (<code>3 6 9</code>, <code>1 2 3</code> try pannunga, singular system) thirumba run pannunga.',
    input: '2 3 65\n4 1 55',
    code: `print("Equations: a*x + b*y = e  and  c*x + d*y = f")
a, b, e = map(float, input("a b e: ").split())
c, d, f = map(float, input("c d f: ").split())

det = a * d - b * c
print("det =", det)
if det == 0:
    print("No unique solution: the lines are parallel or the same.")
else:
    inv = [[d / det, -b / det],
           [-c / det, a / det]]
    x = inv[0][0] * e + inv[0][1] * f
    y = inv[1][0] * e + inv[1][1] * f
    print("inverse =", inv)
    print(f"x = {x:.2f}, y = {y:.2f}")
    print("check:", a * x + b * y, c * x + d * y)`,
    vars: [['a, b, e', 'first equation: coefficients and right side', 'first input line, split and converted to float', '2t + 3s = 65'], ['c, d, f', 'second equation', 'second input line', '4t + s = 55'], ['det', 'the determinant ad − bc', 'a * d - b * c = 2 − 12', 'det A = −10'], ['inv', 'the inverse matrix', 'swap a, d; negate b, c; divide by det', 'A⁻¹ = [[−0.1, 0.3], [0.4, −0.2]]'], ['x, y', 'the solution', 'row of inv · (e, f)', 't = 10, s = 15']],
    vars_tg: [['first equation: coefficients, right side', 'first input line, split panni float-aa maathunadhu'], ['second equation', 'second input line'], ['determinant ad − bc', 'a * d - b * c = 2 − 12'], ['inverse matrix', 'a, d swap; b, c negate; det-aal divide'], ['solution', 'inv-oda row · (e, f)']],
    help: { problem: 'Solve 2x + 3y = 65 and 4x + y = 55 with the 2 × 2 inverse.',
      formulas: [[R`A^{-1} = \frac{1}{ad - bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}`, '2 × 2 inverse.'], [R`x = A^{-1}b`, 'Solution.']],
      symbols: [['a, b, c, d', 'coefficients', '2, 3, 4, 1'], ['e, f', 'right-hand sides', '65, 55']],
      steps: [['Determinant.', R`2(1) - 3(4) = -10`], ['Inverse.', R`\begin{bmatrix}-0.1&0.3\\0.4&-0.2\end{bmatrix}`], ['x.', R`-0.1(65) + 0.3(55) = 10`], ['y.', R`0.4(65) - 0.2(55) = 15`]],
      answer: 'det = -10.0; x = 10.00, y = 15.00; check gives 65 and 55.',
      tg: { problem: '2x + 3y = 65, 4x + y = 55-a 2 × 2 inverse vechu solve pannunga.', steps: ['Determinant.', 'Inverse.', 'x.', 'y.'], answer: 'det = -10.0; x = 10.00, y = 15.00; check 65, 55 tharum.' } } },

  { t: 'The numpy matrix toolbox', kind: 'Library: numpy',
    say: 'Everything from this topic in <b>numpy</b>: <code>.shape</code>, <code>.T</code>, <code>@</code>, <code>np.eye</code>, <code>np.linalg.det / inv / solve</code>, the difference between <code>*</code> and <code>@</code>, and the <b>ValueError</b> you get when the shapes do not fit (caught with try / except so the program continues). The first run loads numpy (a few seconds).',
    say_tg: 'Indha topic-la ellathaiyum <b>numpy</b>-la: <code>.shape</code>, <code>.T</code>, <code>@</code>, <code>np.eye</code>, <code>np.linalg.det / inv / solve</code>, <code>*</code>, <code>@</code> vidhyaasam, shapes fit aagaadha bodhu varra <b>ValueError</b> (try / except vechu pidikkrom, program continue aagum). First run numpy load pannum (sila seconds).',
    code: `import numpy as np

A = np.array([[1, 2, 3],
              [4, 5, 6]])
B = np.array([[7, 8],
              [9, 10],
              [11, 12]])
print("A.shape =", A.shape, " B.shape =", B.shape)
print("A.T =")
print(A.T)
C = A @ B
print("A @ B =")
print(C)
print("shape of B @ A:", (B @ A).shape)

K = np.array([[4, 7], [2, 6]])
print("det(K) =", round(np.linalg.det(K), 4))
Kinv = np.linalg.inv(K)
print("inv(K) =", Kinv.round(4).tolist())
print("K @ inv(K) =", (np.round(K @ Kinv, 4) + 0.0).tolist())
print("eye(2) =", np.eye(2).tolist())
print("solve:", np.linalg.solve(np.array([[2, 3], [4, 1]]), np.array([65, 55])))

M = np.array([[1, 2], [3, 4]])
N = np.array([[0, 1], [1, 0]])
print("M * N =", (M * N).tolist(), "(element-wise)")
print("M @ N =", (M @ N).tolist(), "(matrix product)")
try:
    A @ A
except ValueError as err:
    print("A @ A fails: ValueError")`,
    vars: [['A, B', '2 × 3 and 3 × 2 numpy arrays', 'np.array of nested lists', 'A, B of the slides'], ['C', 'the product A @ B', 'row × column, shape (2, 2)', '[[58, 64], [139, 154]]'], ['K', 'a 2 × 2 matrix to invert', 'written in the code', 'K = [[4, 7], [2, 6]]'], ['Kinv', 'the inverse of K', 'np.linalg.inv(K)', '(1/10)[[6, −7], [−2, 4]]'], ['M, N', 'two 2 × 2 arrays to compare * and @', 'written in the code', 'element-wise vs product'], ['err', 'the error raised by A @ A', '(2 × 3) @ (2 × 3): inner 3 ≠ 2', 'not defined']],
    vars_tg: [['2 × 3, 3 × 2 numpy arrays', 'nested lists-la irundhu np.array'], ['A @ B product', 'row × column, shape (2, 2)'], ['invert panna 2 × 2 matrix', 'code-la ezhudhinadhu'], ['K-oda inverse', 'np.linalg.inv(K)'], ['* , @ compare panna rendu 2 × 2 arrays', 'code-la ezhudhinadhu'], ['A @ A kudukkura error', '(2 × 3) @ (2 × 3): ulla 3 ≠ 2']],
    help: { problem: 'Use numpy for shape, transpose, product, determinant, inverse, identity and solve, and compare * with @.',
      formulas: [[R`(m\times n)(n\times p) = m\times p`, 'Shape rule.'], [R`K^{-1} = \tfrac{1}{10}\begin{bmatrix}6&-7\\-2&4\end{bmatrix}`, 'Inverse of K.']],
      symbols: [['A.T', 'transpose', '(3, 2)'], ['@', 'matrix product', 'row × column'], ['*', 'element-wise product', 'same positions']],
      steps: [['Shapes.', R`(2, 3),\ (3, 2) \Rightarrow A @ B: (2, 2),\ B @ A: (3, 3)`], ['Product.', R`AB = \begin{bmatrix}58&64\\139&154\end{bmatrix}`], ['det and inverse of K.', R`\det K = 10,\ K^{-1} = \begin{bmatrix}0.6&-0.7\\-0.2&0.4\end{bmatrix}`], ['* vs @.', R`M * N = \begin{bmatrix}0&2\\3&0\end{bmatrix},\ MN = \begin{bmatrix}2&1\\4&3\end{bmatrix}`], ['A @ A.', R`(2\times3)(2\times3):\ 3 \ne 2 \Rightarrow \text{ValueError}`]],
      answer: 'C = [[58, 64], [139, 154]]; det(K) = 10.0; inv(K) = [[0.6, -0.7], [-0.2, 0.4]]; solve gives [10. 15.].',
      tg: { problem: 'numpy vechu shape, transpose, product, determinant, inverse, identity, solve; * -a @ -oda compare pannunga.', steps: ['Shapes.', 'Product.', 'K-oda det, inverse.', '* vs @.', 'A @ A.'], answer: 'C = [[58, 64], [139, 154]]; det(K) = 10.0; inv(K) = [[0.6, -0.7], [-0.2, 0.4]]; solve [10. 15.] tharum.' } } },

  { t: 'Real world: final marks of a class', kind: 'Library: numpy and matplotlib',
    say: 'A class teacher keeps the marks of each student as rows (test, assignment, lab). Final marks = <b>marks @ weights</b> for the whole class at once. The program also finds the topper with <code>np.argmax</code>, the average of each part with <code>mean(axis=0)</code>, and draws a bar chart.',
    say_tg: 'Class teacher ovvoru student marks-ayum rows-aa (test, assignment, lab) vechirukkaanga. Final marks = mottha class-ku ore thadava <b>marks @ weights</b>. Program <code>np.argmax</code> vechu topper, <code>mean(axis=0)</code> vechu ovvoru part average kandupidichu bar chart podum.',
    table: marksTable,
    code: `import numpy as np
import matplotlib.pyplot as plt

names = ["Anu", "Bala", "Chitra"]
marks = np.array([[80, 90, 70],     # test, assignment, lab
                  [60, 75, 85],
                  [92, 88, 95]])
weights = np.array([0.5, 0.2, 0.3])

final = marks @ weights
for name, f in zip(names, final):
    print(f"{name}: {f:.1f}")
print("Topper:", names[int(np.argmax(final))])
print("Average of each part:", marks.mean(axis=0).round(2))
print("Shape check:", marks.shape, "@", weights.shape, "->", final.shape)

plt.figure(figsize=(5, 3))
plt.bar(names, final, color="#0f766e")
plt.ylabel("Final mark")
plt.title("marks @ weights")
plt.show()`,
    vars: [['marks', 'the marks matrix: 3 students × 3 parts', 'np.array written in the code', 'M (3 × 3)'], ['weights', 'the weightage vector', '[0.5, 0.2, 0.3]', 'w'], ['final', 'final marks of all students', 'marks @ weights: one dot product per row', 'M w = (79, 70.5, 92.1)'], ['np.argmax(final)', 'position of the largest final mark', 'index 2', 'Chitra'], ['marks.mean(axis=0)', 'average of each column', 'down the columns', '(77.33, 84.33, 83.33)']],
    vars_tg: [['marks matrix: 3 students × 3 parts', 'code-la ezhudhina np.array'], ['weightage vector', '[0.5, 0.2, 0.3]'], ['ella students final marks', 'marks @ weights: row-ku oru dot product'], ['periya final mark-oda position', 'index 2'], ['ovvoru column average', 'columns keezha']],
    help: { problem: 'Marks of 3 students in test, assignment and lab with weightage 0.5, 0.2, 0.3. Find the final marks, the topper and the average of each part.',
      formulas: [[R`f = Mw,\quad f_i = \sum_j m_{ij}w_j`, 'Weighted total for every row.']],
      symbols: [['M', 'marks matrix', '3 × 3'], ['w', 'weights', '(0.5, 0.2, 0.3)']],
      steps: [['Anu.', R`40 + 18 + 21 = 79`], ['Bala.', R`30 + 15 + 25.5 = 70.5`], ['Chitra.', R`46 + 17.6 + 28.5 = 92.1`], ['Column averages.', R`\tfrac{232}{3} = 77.33,\ \tfrac{253}{3} = 84.33,\ \tfrac{250}{3} = 83.33`]],
      answer: 'Anu 79.0, Bala 70.5, Chitra 92.1; topper Chitra; averages [77.33 84.33 83.33].',
      tg: { problem: '3 students test, assignment, lab marks, weightage 0.5, 0.2, 0.3. Final marks, topper, ovvoru part average kandupidinga.', steps: ['Anu.', 'Bala.', 'Chitra.', 'Column averages.'], answer: 'Anu 79.0, Bala 70.5, Chitra 92.1; topper Chitra; averages [77.33 84.33 83.33].' } } },

  { t: 'A neural network layer for a batch', kind: 'Library: numpy',
    say: 'One layer of a neural network: <b>y = W x + b</b> for one input, and <b>Y = X Wᵀ + b</b> for a batch of 3 inputs stored as rows of X. numpy adds the bias to every row (broadcasting). ReLU = <code>np.maximum(Y, 0)</code>.',
    say_tg: 'Neural network-oda oru layer: oru input-ku <b>y = W x + b</b>, X-oda rows-aa irukura 3 inputs batch-ku <b>Y = X Wᵀ + b</b>. numpy bias-a ovvoru row-layum add pannum (broadcasting). ReLU = <code>np.maximum(Y, 0)</code>.',
    code: `import numpy as np

W = np.array([[0.5, -1.0, 1.0],     # neuron 1
              [1.0, 0.5, -0.5]])    # neuron 2
b = np.array([0.5, -1.0])

x = np.array([1, 2, 3])
y = W @ x + b
print("one input :", y)

X = np.array([[1, 2, 3],
              [0, 1, 0],
              [2, 0, 1]])
Y = X @ W.T + b
print("batch:", X.shape, "@", W.T.shape, "->", Y.shape)
print(Y)
print("after ReLU:")
print(np.maximum(Y, 0))`,
    vars: [['W', 'weights: one row per neuron', '2 × 3 array', 'W (2 × 3)'], ['b', 'bias of each neuron', '[0.5, −1.0]', 'b'], ['y', 'output for one input x', 'W @ x + b', '(1.5, 0.5) + b = (2, −0.5)'], ['X', 'a batch: one input per row', '3 × 3 array', 'n = 3 inputs'], ['Y', 'outputs of the batch', 'X @ W.T + b, shape (3, 2)', 'row 1 = y']],
    vars_tg: [['weights: neuron-ku oru row', '2 × 3 array'], ['ovvoru neuron-oda bias', '[0.5, −1.0]'], ['oru input x-oda output', 'W @ x + b'], ['batch: row-ku oru input', '3 × 3 array'], ['batch outputs', 'X @ W.T + b, shape (3, 2)']],
    help: { problem: 'A layer with W = [[0.5, −1, 1], [1, 0.5, −0.5]], b = (0.5, −1). Find y for x = (1, 2, 3), then the outputs for the batch rows (1, 2, 3), (0, 1, 0), (2, 0, 1), and apply ReLU.',
      formulas: [[R`y = Wx + b`, 'One input.'], [R`Y = XW^T + b`, 'A batch (rows of X).']],
      symbols: [['W', 'weights', '2 × 3'], ['X', 'batch', '3 × 3'], ['Y', 'outputs', '3 × 2']],
      steps: [['x = (1, 2, 3).', R`(0.5 - 2 + 3,\ 1 + 1 - 1.5) + b = (2, -0.5)`], ['x = (0, 1, 0): column 2 of W.', R`(-1, 0.5) + b = (-0.5, -0.5)`], ['x = (2, 0, 1).', R`(1 + 1,\ 2 - 0.5) + b = (2.5, 0.5)`], ['ReLU.', R`\begin{bmatrix}2&0\\0&0\\2.5&0.5\end{bmatrix}`]],
      answer: 'y = [2, -0.5]; Y = [[2, -0.5], [-0.5, -0.5], [2.5, 0.5]]; ReLU sets the negatives to 0.',
      tg: { problem: 'W = [[0.5, −1, 1], [1, 0.5, −0.5]], b = (0.5, −1) irukura layer. x = (1, 2, 3)-ku y, appuram (1, 2, 3), (0, 1, 0), (2, 0, 1) batch outputs, ReLU.', steps: ['x = (1, 2, 3).', 'x = (0, 1, 0): W-oda column 2.', 'x = (2, 0, 1).', 'ReLU.'], answer: 'y = [2, -0.5]; Y = [[2, -0.5], [-0.5, -0.5], [2.5, 0.5]]; ReLU negatives-a 0 aakkum.' } } },
];

/* ---------- Practice ---------- */
const PREDICT = [
  { lv: 'b', code: `A = [[1, 2], [3, 4]]
print(A[1][0])`, opts: ['3', '2', '4'], ans: '3', why: 'A[1] is the second row [3, 4] (Python counts from 0), and [0] is its first entry: 3. In maths this is a₂₁.', why_tg: 'A[1] = second row [3, 4] (Python 0-la irundhu ennum), [0] adhoda first entry: 3. Maths-la idhu a₂₁.' },
  { lv: 'b', code: `import numpy as np
A = np.array([[1, 2, 3], [4, 5, 6]])
print(A.T.shape)`, opts: ['(3, 2)', '(2, 3)', '(6,)'], ans: '(3, 2)', why: 'A is 2 × 3; the transpose flips the shape to 3 × 2.', why_tg: 'A 2 × 3; transpose shape-a 3 × 2-aa flip pannum.' },
  { lv: 'b', code: `import numpy as np
A = np.array([[1, 2], [3, 4]])
B = np.array([[0, 1], [1, 0]])
print((A * B).tolist())`, opts: ['[[0, 2], [3, 0]]', '[[2, 1], [4, 3]]', '[[3, 4], [1, 2]]'], ans: '[[0, 2], [3, 0]]', why: '* is element-wise: 1·0, 2·1, 3·1, 4·0.', why_tg: '* element-wise: 1·0, 2·1, 3·1, 4·0.' },
  { lv: 'a', code: `import numpy as np
A = np.array([[1, 2], [3, 4]])
B = np.array([[0, 1], [1, 0]])
print((B @ A).tolist())`, opts: ['[[3, 4], [1, 2]]', '[[2, 1], [4, 3]]', '[[0, 2], [3, 0]]'], ans: '[[3, 4], [1, 2]]', why: 'Row 1 of B is (0, 1): it picks row 2 of A, (3, 4). Row 2 (1, 0) picks row 1. So B @ A swaps the rows of A. (A @ B would swap the columns: [[2, 1], [4, 3]].)', why_tg: 'B-oda row 1 (0, 1): A-oda row 2 (3, 4)-a edukkum. Row 2 (1, 0) row 1-a edukkum. So B @ A, A-oda rows-a swap pannum. (A @ B columns-a swap pannum: [[2, 1], [4, 3]].)' },
  { lv: 'a', code: `import numpy as np
print(np.eye(2) @ np.array([5, 7]))`, opts: ['[5. 7.]', '[5 7]', '[12. 12.]'], ans: '[5. 7.]', why: 'The identity changes nothing, so the answer is (5, 7). np.eye makes floats, so numpy prints 5. and 7.', why_tg: 'Identity edhaiyum maathaadhu, so answer (5, 7). np.eye floats tharum, so numpy 5. , 7. nu print pannum.' },
  { lv: 'a', code: `import numpy as np
X = np.ones((5, 3))
w = np.ones(3)
print((X @ w).shape)`, opts: ['(5,)', '(3,)', '(5, 3)'], ans: '(5,)', why: '(5 × 3) @ (3,) gives one dot product per row: 5 numbers, shape (5,). Each one is 1 + 1 + 1 = 3.', why_tg: '(5 × 3) @ (3,) row-ku oru dot product: 5 numbers, shape (5,). Ovvonnum 1 + 1 + 1 = 3.' },
];

const NUMERIC = [
  { lv: 'b', q: `In the canteen, Day 3 sold <b>30 tea, 8 samosa, 20 vada</b> at prices ₹10, ₹15, ₹8. Find Day 3's revenue (row 3 of S · p).`, ans: 580, tol: 0.5, unit: '₹', hint: 'Multiply each count by its price and add.',
    steps: [['Products.', R`30(10) = 300,\ 8(15) = 120,\ 20(8) = 160`], ['Add.', R`300 + 120 + 160 = 580`]], answer: '₹580',
    tg: { q: 'Canteen-la Day 3 <b>30 tea, 8 samosa, 20 vada</b> vitthudhu, prices ₹10, ₹15, ₹8. Day 3 revenue (S-oda row 3 · p) kandupidinga.', hint: 'Ovvoru count-ayum adhoda price-aal multiply panni add pannunga.', steps: ['Products.', 'Add.'], answer: '₹580' } },
  { lv: 'b', q: 'How many multiplications are needed to compute AB when A is 4 × 3 and B is 3 × 2 (by the row-by-column rule)?', ans: 24, tol: 0.5, unit: '', hint: 'The answer has m × p entries and each entry needs n products.',
    trap: v => v === 12 ? 'That is the number of entries of A (or of the answer times 1.5). Each of the 8 entries needs 3 products.' : '',
    steps: [['Shape of AB.', R`(4\times3)(3\times2) = 4\times2:\ 8 \text{ entries}`], ['Products per entry.', R`n = 3`], ['Total.', R`m\,n\,p = 4 \cdot 3 \cdot 2 = 24`]], answer: '24 multiplications',
    tg: { q: 'A 4 × 3, B 3 × 2 na AB kandupidikka (row-by-column rule) evlo multiplications venum?', hint: 'Answer-la m × p entries, ovvoru entry-kkum n products.', steps: ['AB shape.', 'Entry-ku products.', 'Total.'], answer: '24 multiplications', trap: '12 = A-oda entries. 8 entries-la ovvonnukkum 3 products venum.' } },
  { lv: 'b', q: `${T(R`A = \begin{bmatrix}1&2&3\\4&5&6\end{bmatrix}`)}, ${T(R`B = \begin{bmatrix}7&8\\9&10\\11&12\end{bmatrix}`)}. Find the entry ${T(R`(AB)_{21}`)}.`, ans: 139, tol: 0.5, unit: '', hint: 'Row 2 of A · column 1 of B.',
    trap: v => v === 64 ? 'That is (AB)₁₂: row 1 · column 2. You need row 2 · column 1.' : '',
    steps: [['Row 2 of A and column 1 of B.', R`(4, 5, 6)\cdot(7, 9, 11)`], ['Multiply and add.', R`28 + 45 + 66 = 139`]], answer: '139',
    tg: { q: 'A = [[1, 2, 3], [4, 5, 6]], B = [[7, 8], [9, 10], [11, 12]]. (AB)₂₁ entry kandupidinga.', hint: 'A-oda row 2 · B-oda column 1.', steps: ['A row 2, B column 1.', 'Multiply panni add.'], answer: '139', trap: 'Adhu (AB)₁₂: row 1 · column 2. Row 2 · column 1 venum.' } },
  { lv: 'a', q: `Find the determinant of ${T(R`\begin{bmatrix}5&2\\3&4\end{bmatrix}`)}.`, ans: 14, tol: 0.01, unit: '', hint: 'ad − bc.',
    trap: v => v === 26 ? 'You added: ad + bc. The determinant is ad − bc.' : '',
    steps: [['Down-diagonal.', R`ad = 5(4) = 20`], ['Up-diagonal.', R`bc = 2(3) = 6`], ['Subtract.', R`20 - 6 = 14`]], answer: '14',
    tg: { q: '[[5, 2], [3, 4]]-oda determinant kandupidinga.', hint: 'ad − bc.', steps: ['Keezha diagonal.', 'Mela diagonal.', 'Subtract.'], answer: '14', trap: 'Add pannitteenga: ad + bc. Determinant = ad − bc.' } },
  { lv: 'a', q: `For ${T(R`A = \begin{bmatrix}5&2\\3&4\end{bmatrix}`)}, find the top-right entry of ${T(R`A^{-1}`)} (4 decimal places).`, ans: -0.1429, tol: 0.001, unit: '', hint: 'A⁻¹ = (1/det)[[d, −b], [−c, a]]; the top-right entry is −b / det.',
    trap: v => Math.abs(v - 0.1429) < 0.002 ? 'Sign! The top-right entry is −b/det = −2/14.' : Math.abs(v + 0.2143) < 0.002 ? 'That is −c/det (bottom-left). Top-right is −b/det.' : '',
    steps: [['Determinant.', R`\det A = 20 - 6 = 14`], ['Adjugate: swap a, d; change signs of b, c.', R`\begin{bmatrix}4&-2\\-3&5\end{bmatrix}`], ['Top-right entry.', R`-\tfrac{2}{14} = -0.1429`]], answer: '−0.1429',
    tg: { q: 'A = [[5, 2], [3, 4]]-ku A⁻¹-oda top-right entry (4 decimal places) kandupidinga.', hint: 'A⁻¹ = (1/det)[[d, −b], [−c, a]]; top-right = −b / det.', steps: ['Determinant.', 'Adjugate: a, d swap; b, c sign maathu.', 'Top-right entry.'], answer: '−0.1429', trap: 'Sign-a paarunga! Top-right = −b/det = −2/14. (−0.2143 na adhu −c/det, bottom-left.)' } },
  { lv: 'a', q: `Solve ${T(R`3x + 2y = 18`)} and ${T(R`x + 4y = 16`)}. What is ${T('x')}?`, ans: 4, tol: 0.01, unit: '', hint: 'det = 3·4 − 2·1. Cramer: x = (18·4 − 2·16) / det.',
    steps: [['Determinant.', R`3(4) - 2(1) = 10`], ['Cramer for x.', R`x = \frac{18(4) - 2(16)}{10} = \frac{72 - 32}{10} = 4`], ['Cramer for y (to check).', R`y = \frac{3(16) - 18(1)}{10} = 3`], ['Check.', R`3(4) + 2(3) = 18,\ 4 + 4(3) = 16`]], answer: 'x = 4 (and y = 3)',
    tg: { q: '3x + 2y = 18, x + 4y = 16 solve pannunga. x enna?', hint: 'det = 3·4 − 2·1. Cramer: x = (18·4 − 2·16) / det.', steps: ['Determinant.', 'x-ku Cramer.', 'y-ku Cramer (check-ku).', 'Check.'], answer: 'x = 4 (y = 3)' } },
  { lv: 'a', q: `A layer has ${T(R`W = \begin{bmatrix}1&2\\-1&3\end{bmatrix}`)}, ${T(R`b = \begin{bmatrix}0.5\\-1\end{bmatrix}`)} and input ${T(R`x = \begin{bmatrix}2\\1\end{bmatrix}`)}. Find the first output ${T(R`y_1`)} of ${T(R`y = Wx + b`)}.`, ans: 4.5, tol: 0.01, unit: '', hint: 'Row 1 of W · x, then add b₁.',
    steps: [['Row 1 · x.', R`1(2) + 2(1) = 4`], ['Add the bias.', R`4 + 0.5 = 4.5`], ['(Second output for completeness.)', R`-1(2) + 3(1) - 1 = 0`]], answer: 'y₁ = 4.5 (y₂ = 0)',
    tg: { q: 'Layer-ku W = [[1, 2], [−1, 3]], b = (0.5, −1), input x = (2, 1). y = Wx + b-oda first output y₁ kandupidinga.', hint: 'W-oda row 1 · x, appuram b₁ add.', steps: ['Row 1 · x.', 'Bias add.', '(Second output-um.)'], answer: 'y₁ = 4.5 (y₂ = 0)' } },
];

const FILL = [
  { lv: 'b', t: 'Final mark of Chitra (row · weights)', q: 'Chitra scored <b>92, 88, 95</b> in test, assignment, lab. The weights are <b>0.5, 0.2, 0.3</b>. Fill in each product, then the total.',
    steps: [{ l: 'Test part:', pre: R`0.5 \times 92 =`, ans: 46, hint: 'Half of 92.' },
      { l: 'Assignment part:', pre: R`0.2 \times 88 =`, ans: 17.6, hint: '88 ÷ 5.' },
      { l: 'Lab part:', pre: R`0.3 \times 95 =`, ans: 28.5, hint: '95 × 3 ÷ 10.' },
      { l: 'Add (this is one entry of M w):', pre: R`46 + 17.6 + 28.5 =`, ans: 92.1, hint: 'Just add the three parts.' }],
    answer: 'Chitra = 92.1.',
    tg: { t: 'Chitra-oda final mark (row · weights)', q: 'Chitra test, assignment, lab-la <b>92, 88, 95</b>. Weights <b>0.5, 0.2, 0.3</b>. Ovvoru product-um, appuram total fill pannunga.',
      steps: ['Test part:', 'Assignment part:', 'Lab part:', 'Add pannunga (M w-la oru entry):'], hints: ['92-la paadhi.', '88 ÷ 5.', '95 × 3 ÷ 10.', 'Moonu parts-ayum add pannunga.'], answer: 'Chitra = 92.1.' } },
  { lv: 'a', t: 'Inverse of a 2 × 2 matrix', q: `Find the inverse of ${T(R`A = \begin{bmatrix}3&1\\2&4\end{bmatrix}`)}, entry by entry.`,
    steps: [{ l: 'Determinant:', pre: R`\det A = 3(4) - 1(2) =`, ans: 10, hint: 'ad − bc.' },
      { l: 'Top-left entry of A⁻¹:', pre: R`\tfrac{d}{\det} = \tfrac{4}{10} =`, ans: 0.4, hint: 'a and d swap places, so d goes top-left.' },
      { l: 'Top-right entry:', pre: R`\tfrac{-b}{\det} = \tfrac{-1}{10} =`, ans: -0.1, hint: 'Change the sign of b.' },
      { l: 'Bottom-left entry:', pre: R`\tfrac{-c}{\det} = \tfrac{-2}{10} =`, ans: -0.2, hint: 'Change the sign of c.' },
      { l: 'Bottom-right entry:', pre: R`\tfrac{a}{\det} = \tfrac{3}{10} =`, ans: 0.3, hint: 'a goes bottom-right.' }],
    answer: 'A⁻¹ = [[0.4, −0.1], [−0.2, 0.3]]. Check: 3(0.4) + 1(−0.2) = 1.',
    tg: { t: '2 × 2 matrix-oda inverse', q: 'A = [[3, 1], [2, 4]]-oda inverse-a entry by entry kandupidinga.',
      steps: ['Determinant:', 'A⁻¹ top-left entry:', 'Top-right entry:', 'Bottom-left entry:', 'Bottom-right entry:'], hints: ['ad − bc.', 'a, d idam maarum, so d top-left-ku pogum.', 'b-oda sign maathunga.', 'c-oda sign maathunga.', 'a bottom-right-ku pogum.'], answer: 'A⁻¹ = [[0.4, −0.1], [−0.2, 0.3]]. Check: 3(0.4) + 1(−0.2) = 1.' } },
  { lv: 'a', t: 'AB, and is it equal to BA?', q: `${T(R`A = \begin{bmatrix}2&1\\0&3\end{bmatrix}`)}, ${T(R`B = \begin{bmatrix}1&4\\2&5\end{bmatrix}`)}. Fill in every entry of AB, then the top-left entry of BA.`,
    steps: [{ l: 'c₁₁ = row 1 · column 1:', pre: R`2(1) + 1(2) =`, ans: 4, hint: '2 + 2.' },
      { l: 'c₁₂ = row 1 · column 2:', pre: R`2(4) + 1(5) =`, ans: 13, hint: '8 + 5.' },
      { l: 'c₂₁ = row 2 · column 1:', pre: R`0(1) + 3(2) =`, ans: 6, hint: '0 + 6.' },
      { l: 'c₂₂ = row 2 · column 2:', pre: R`0(4) + 3(5) =`, ans: 15, hint: '0 + 15.' },
      { l: '(BA)₁₁ = row 1 of B · column 1 of A:', pre: R`1(2) + 4(0) =`, ans: 2, hint: 'Now B comes first: (1, 4) · (2, 0).' }],
    answer: 'AB = [[4, 13], [6, 15]]; (BA)₁₁ = 2 ≠ 4, so AB ≠ BA.',
    tg: { t: 'AB, adhu BA-ku equal-aa?', q: 'A = [[2, 1], [0, 3]], B = [[1, 4], [2, 5]]. AB-oda ella entries-um, appuram BA-oda top-left entry fill pannunga.',
      steps: ['c₁₁ = row 1 · column 1:', 'c₁₂ = row 1 · column 2:', 'c₂₁ = row 2 · column 1:', 'c₂₂ = row 2 · column 2:', '(BA)₁₁ = B row 1 · A column 1:'], hints: ['2 + 2.', '8 + 5.', '0 + 6.', '0 + 15.', 'Ippo B modhalla: (1, 4) · (2, 0).'], answer: 'AB = [[4, 13], [6, 15]]; (BA)₁₁ = 2 ≠ 4, so AB ≠ BA.' } },
];

/* ---------- Try it yourself ---------- */
const RAISES = `def raises(f, *args):
    # helper used by the checks (do not change)
    try:
        f(*args)
    except ValueError:
        return True
    except Exception:
        return False
    return False
`;
const CANTEEN_PY = `S = [[20, 10, 15],
     [25, 12, 10],
     [30, 8, 20],
     [15, 14, 12]]
P = [[10, 3],     # tea:    price, profit
     [15, 5],     # samosa: price, profit
     [8, 2]]      # vada:   price, profit
COST = 450`;
const TRYIT = [
  { label: 'Basic', title: 'Shape of a nested list', story: 'Before any multiplication you must know the shape. A matrix stored as a list of rows has len(M) rows, and each row has len(M[0]) entries.',
    task: 'Complete <code>shape(M)</code> so it returns the tuple <code>(rows, columns)</code>. The checks also try other matrices.',
    starter: `def shape(M):
    # return (number of rows, number of columns)
    return (0, 0)

S = [[20, 10, 15], [25, 12, 10], [30, 8, 20], [15, 14, 12]]
print(shape(S))`,
    sol: `def shape(M):
    return (len(M), len(M[0]))

S = [[20, 10, 15], [25, 12, 10], [30, 8, 20], [15, 14, 12]]
print(shape(S))`, input: '',
    tests: [['prints (4, 3) for the sales matrix', /\(4, 3\)/], ['shape([[1, 2, 3], [4, 5, 6]]) is (2, 3)', 'shape([[1, 2, 3], [4, 5, 6]]) == (2, 3)'], ['a column: shape([[7], [8], [9], [1]]) is (4, 1)', 'shape([[7], [8], [9], [1]]) == (4, 1)']],
    hint: 'return (len(M), len(M[0])): the number of inner lists, and the length of the first one.',
    tg: { story: 'Endha multiplication-kkum munnaadi shape theriyanum. Rows list-aa store panna matrix-ku len(M) rows, ovvoru row-layum len(M[0]) entries.',
      task: '<code>shape(M)</code>-a complete pannunga, <code>(rows, columns)</code> tuple return pannanum. Checks vera matrices-um try pannum.',
      plan: 'Rows = ulla irukura lists ennikkai = len(M). Columns = first row length = len(M[0]). Rendaiyum tuple-aa return.',
      hint: 'return (len(M), len(M[0])): inner lists ennikkai, first list length.' } },

  { label: 'Basic', title: 'Transpose with loops', story: 'The owner wants items as rows and days as columns: the transpose. Entry (i, j) of the answer is entry (j, i) of M.',
    task: 'Write <code>transpose(M)</code> for a nested list (without numpy). It must work for any shape.',
    starter: `def transpose(M):
    # rows of the answer = columns of M
    return M

print(transpose([[1, 2, 3], [4, 5, 6]]))`,
    sol: `def transpose(M):
    rows, cols = len(M), len(M[0])
    T = []
    for j in range(cols):
        T.append([M[i][j] for i in range(rows)])
    return T

print(transpose([[1, 2, 3], [4, 5, 6]]))`, input: '',
    tests: [['transpose of a 2 × 3 is the 3 × 2 [[1, 4], [2, 5], [3, 6]]', 'transpose([[1, 2, 3], [4, 5, 6]]) == [[1, 4], [2, 5], [3, 6]]'], ['a row becomes a column', 'transpose([[7, 8, 9]]) == [[7], [8], [9]]'], ['transposing twice gives back the matrix', 'transpose(transpose([[20, 10], [25, 12], [30, 8]])) == [[20, 10], [25, 12], [30, 8]]']],
    hint: 'For each column j, build the list [M[0][j], M[1][j], …] with [M[i][j] for i in range(len(M))].',
    tg: { story: 'Owner-ku items rows-aa, days columns-aa venum: transpose. Answer-oda (i, j) entry = M-oda (j, i) entry.',
      task: 'Nested list-ku (numpy illaama) <code>transpose(M)</code> ezhudhunga. Endha shape-kkum work aaganum.',
      plan: 'Ovvoru column j-kkum (0 to cols−1): M-oda ella rows-la irundhum M[i][j] eduthu oru list → adha answer-la append. Answer-la cols rows irukkum.',
      hint: 'Ovvoru column j-kkum [M[i][j] for i in range(len(M))] vechu list kattunga.' } },

  { label: 'Basic', title: 'Matrix × vector: the canteen bill', story: 'Murugan anna wants the money of every day. Each day = (row of S) · (prices).',
    task: 'Complete <code>matvec(A, x)</code>: return a list with one dot product per row of A. Print the revenue of the 4 days.',
    starter: `def matvec(A, x):
    out = []
    # for each row: total = sum of row[k] * x[k]; append it
    return out

S = [[20, 10, 15], [25, 12, 10], [30, 8, 20], [15, 14, 12]]
price = [10, 15, 8]
print(matvec(S, price))`,
    sol: `def matvec(A, x):
    out = []
    for row in A:
        total = 0
        for k in range(len(x)):
            total = total + row[k] * x[k]
        out.append(total)
    return out

S = [[20, 10, 15], [25, 12, 10], [30, 8, 20], [15, 14, 12]]
price = [10, 15, 8]
print(matvec(S, price))`, input: '',
    tests: [['prints [470, 510, 580, 456]', /\[470, 510, 580, 456\]/], ['matvec([[1, 2], [3, 4]], [5, 6]) is [17, 39]', 'matvec([[1, 2], [3, 4]], [5, 6]) == [17, 39]'], ['works for a 1 × 3 matrix: matvec([[2, 0, 1]], [3, 9, 4]) is [10]', 'matvec([[2, 0, 1]], [3, 9, 4]) == [10]']],
    hint: 'for row in A: total = 0; for k in range(len(x)): total = total + row[k] * x[k]; out.append(total)',
    tg: { story: 'Murugan anna-ku ovvoru naal panamum venum. Ovvoru naal = (S-oda row) · (prices).',
      task: '<code>matvec(A, x)</code>-a complete pannunga: A-oda ovvoru row-kkum oru dot product irukura list return pannanum. 4 naal revenue print pannunga.',
      plan: 'A-oda ovvoru row mela loop → total = 0 → k mela loop, row[k] * x[k] add → total-a out-la append → kadaisiya out return.',
      hint: 'for row in A: total = 0; for k in range(len(x)): total = total + row[k] * x[k]; out.append(total)' } },

  { label: 'Challenge', title: 'Matrix × matrix with a shape check', story: 'This is what numpy\'s @ does inside. If the inner sizes differ, numpy raises a ValueError; your function must do the same.',
    task: 'Complete <code>matmul(A, B)</code>: (1) if the number of columns of A is not the number of rows of B, <code>raise ValueError("shapes do not match")</code>; (2) otherwise return the product as a nested list. Do not use numpy.',
    starter: `${RAISES}
def matmul(A, B):
    # 1. shape check: columns of A must equal rows of B
    # 2. C = m x p zeros; C[i][j] = sum of A[i][k] * B[k][j]
    return None

print(matmul([[2, 1], [0, 3]], [[1, 4], [2, 5]]))`,
    sol: `${RAISES}
def matmul(A, B):
    if len(A[0]) != len(B):
        raise ValueError("shapes do not match")
    m, n, p = len(A), len(B), len(B[0])
    C = [[0] * p for _ in range(m)]
    for i in range(m):
        for j in range(p):
            for k in range(n):
                C[i][j] = C[i][j] + A[i][k] * B[k][j]
    return C

print(matmul([[2, 1], [0, 3]], [[1, 4], [2, 5]]))`, input: '',
    tests: [['2 × 2 example gives [[4, 13], [6, 15]]', 'matmul([[2, 1], [0, 3]], [[1, 4], [2, 5]]) == [[4, 13], [6, 15]]'], ['(2 × 3)(3 × 2) gives [[58, 64], [139, 154]]', 'matmul([[1, 2, 3], [4, 5, 6]], [[7, 8], [9, 10], [11, 12]]) == [[58, 64], [139, 154]]'], ['order matters: B A gives [[2, 13], [4, 17]]', 'matmul([[1, 4], [2, 5]], [[2, 1], [0, 3]]) == [[2, 13], [4, 17]]'], ['(2 × 3)(2 × 3) raises ValueError', 'raises(matmul, [[1, 2, 3], [4, 5, 6]], [[1, 2, 3], [4, 5, 6]])'], ['row × column gives a 1 × 1: [[32]]', 'matmul([[1, 2, 3]], [[4], [5], [6]]) == [[32]]']],
    hint: 'if len(A[0]) != len(B): raise ValueError(...) · C = [[0] * p for _ in range(m)] · three loops i, j, k with C[i][j] = C[i][j] + A[i][k] * B[k][j].',
    tg: { story: 'numpy-oda @ ulla pannradhu idhu dhaan. Ulla sizes vera-na numpy ValueError kudukkum; unga function-um adhe pannanum.',
      task: '<code>matmul(A, B)</code>-a complete pannunga: (1) A columns, B rows ennikkai vera-na <code>raise ValueError("shapes do not match")</code>; (2) illaatti product-a nested list-aa return. numpy use pannaadheenga.',
      plan: '(1) len(A[0]) != len(B) → raise. (2) m, n, p = len(A), len(B), len(B[0]). (3) C = m × p zeros (list comprehension, [[0]*p]*m illa!). (4) i, j, k moonu loops, C[i][j]-la A[i][k] * B[k][j] add. (5) C return.',
      hint: 'if len(A[0]) != len(B): raise ValueError(...) · C = [[0] * p for _ in range(m)] · i, j, k moonu loops, C[i][j] = C[i][j] + A[i][k] * B[k][j].' } },

  { label: 'Challenge', title: 'The 2 × 2 inverse (or None)', story: 'Some matrices cannot be undone. Your function must return None for them instead of crashing.',
    task: 'Complete <code>inverse2(A)</code> for a 2 × 2 nested list: return <code>None</code> if det = 0, otherwise the inverse as a nested list of floats.',
    starter: `def inverse2(A):
    a, b = A[0]
    c, d = A[1]
    # det = ...; if det == 0 return None
    # else swap a and d, change the signs of b and c, divide by det
    return "?"

print(inverse2([[4, 7], [2, 6]]))`,
    sol: `def inverse2(A):
    a, b = A[0]
    c, d = A[1]
    det = a * d - b * c
    if det == 0:
        return None
    return [[d / det, -b / det],
            [-c / det, a / det]]

print(inverse2([[4, 7], [2, 6]]))`, input: '',
    tests: [['inverse2([[4, 7], [2, 6]]) is [[0.6, -0.7], [-0.2, 0.4]]', 'isinstance(inverse2([[4, 7], [2, 6]]), list) and [[round(v, 4) for v in r] for r in inverse2([[4, 7], [2, 6]])] == [[0.6, -0.7], [-0.2, 0.4]]'], ['inverse2([[3, 1], [2, 4]]) is [[0.4, -0.1], [-0.2, 0.3]]', 'isinstance(inverse2([[3, 1], [2, 4]]), list) and [[round(v, 4) for v in r] for r in inverse2([[3, 1], [2, 4]])] == [[0.4, -0.1], [-0.2, 0.3]]'], ['a singular matrix gives None', 'inverse2([[2, 4], [1, 2]]) is None'], ['negative determinant works: inverse2([[2, 3], [4, 1]])', 'isinstance(inverse2([[2, 3], [4, 1]]), list) and [[round(v, 4) for v in r] for r in inverse2([[2, 3], [4, 1]])] == [[-0.1, 0.3], [0.4, -0.2]]']],
    hint: 'det = a * d - b * c · if det == 0: return None · return [[d / det, -b / det], [-c / det, a / det]]',
    tg: { story: 'Sila matrices-a undo panna mudiyaadhu. Avangalukku unga function crash aagaama None return pannanum.',
      task: '2 × 2 nested list-ku <code>inverse2(A)</code>-a complete pannunga: det = 0 na <code>None</code>, illaatti inverse-a floats nested list-aa return.',
      plan: 'det = a·d − b·c kandupidinga → 0 na None → illaatti [[d, −b], [−c, a]]-oda ovvoru entry-ayum det-aal divide panni return.',
      hint: 'det = a * d - b * c · if det == 0: return None · return [[d / det, -b / det], [-c / det, a / det]]' } },

  { label: 'Real-world', title: 'Final marks of a class with numpy', story: 'The class teacher has the marks of every student in a numpy array (test, assignment, lab) and the weightage. She wants every final mark and the topper.',
    task: 'Complete <code>final_marks(marks, weights)</code> (return a numpy array, one final mark per student) and <code>topper(names, marks, weights)</code> (return the name with the largest final mark). Use <code>@</code>, not <code>*</code>.',
    starter: `import numpy as np

def final_marks(marks, weights):
    # one weighted total per row
    return None

def topper(names, marks, weights):
    # name of the student with the largest final mark
    return ""

names = ["Anu", "Bala", "Chitra"]
marks = np.array([[80, 90, 70], [60, 75, 85], [92, 88, 95]])
weights = np.array([0.5, 0.2, 0.3])
print(final_marks(marks, weights))
print(topper(names, marks, weights))`,
    sol: `import numpy as np

def final_marks(marks, weights):
    return marks @ weights

def topper(names, marks, weights):
    f = final_marks(marks, weights)
    return names[int(np.argmax(f))]

names = ["Anu", "Bala", "Chitra"]
marks = np.array([[80, 90, 70], [60, 75, 85], [92, 88, 95]])
weights = np.array([0.5, 0.2, 0.3])
print(final_marks(marks, weights))
print(topper(names, marks, weights))`, input: '',
    tests: [['final marks are [79, 70.5, 92.1]', 'isinstance(final_marks(marks, weights), np.ndarray) and final_marks(marks, weights).shape == (3,) and np.allclose(final_marks(marks, weights), [79, 70.5, 92.1])'], ['the topper is Chitra', "topper(names, marks, weights) == 'Chitra'"], ['other weights: test only → topper Chitra, marks [80, 60, 92]', 'isinstance(final_marks(marks, np.array([1, 0, 0])), np.ndarray) and np.allclose(final_marks(marks, np.array([1, 0, 0])), [80, 60, 92])'], ['other class: assignment only → topper Anu', "topper(['Anu', 'Bala'], np.array([[50, 99, 10], [90, 40, 90]]), np.array([0, 1, 0])) == 'Anu'"]],
    hint: 'return marks @ weights · in topper: f = final_marks(...); return names[int(np.argmax(f))]',
    tg: { story: 'Class teacher-kitta ovvoru student marks-um numpy array-la (test, assignment, lab), weightage-um irukku. Ella final marks-um topper-um venum.',
      task: '<code>final_marks(marks, weights)</code> (student-ku oru final mark, numpy array return) and <code>topper(names, marks, weights)</code> (periya final mark name return) complete pannunga. <code>*</code> illa, <code>@</code> use pannunga.',
      plan: 'final_marks: marks @ weights (row-ku oru dot product). topper: final_marks call → np.argmax position → names-la andha position.',
      hint: 'return marks @ weights · topper-la: f = final_marks(...); return names[int(np.argmax(f))]' } },

  { label: 'Real-world', title: 'Find the prices from two bills', story: 'Two bills: 2 tea + 3 samosa = ₹65 and 4 tea + 1 samosa = ₹55. Write a solver for any two such bills.',
    task: 'Complete <code>solve2(A, b)</code> for a 2 × 2 system A x = b (nested lists): return <code>[x1, x2]</code> as floats, or <code>None</code> if det = 0. Use the inverse formula or Cramer\'s rule (no numpy).',
    starter: `def solve2(A, b):
    # det = ad - bc; None if det == 0
    # x1 = (b1*d - b*b2) / det ; x2 = (a*b2 - b1*c) / det
    return [0, 0]

print(solve2([[2, 3], [4, 1]], [65, 55]))`,
    sol: `def solve2(A, b):
    (a, bb), (c, d) = A
    det = a * d - bb * c
    if det == 0:
        return None
    x1 = (b[0] * d - bb * b[1]) / det
    x2 = (a * b[1] - b[0] * c) / det
    return [x1, x2]

print(solve2([[2, 3], [4, 1]], [65, 55]))`, input: '',
    tests: [['tea and samosa: [10, 15]', 'isinstance(solve2([[2, 3], [4, 1]], [65, 55]), list) and [round(v, 4) for v in solve2([[2, 3], [4, 1]], [65, 55])] == [10, 15]'], ['3x + 2y = 18, x + 4y = 16 gives [4, 3]', 'isinstance(solve2([[3, 2], [1, 4]], [18, 16]), list) and [round(v, 4) for v in solve2([[3, 2], [1, 4]], [18, 16])] == [4, 3]'], ['parallel lines give None', 'solve2([[3, 6], [1, 2]], [9, 4]) is None'], ['prints the prices', /10\.0.*15\.0/]],
    hint: 'det = a * d - b * c; if det == 0: return None; x1 = (e * d - b * f) / det; x2 = (a * f - e * c) / det',
    tg: { story: 'Rendu bills: 2 tea + 3 samosa = ₹65, 4 tea + 1 samosa = ₹55. Endha rendu bills-kkum work aagura solver ezhudhunga.',
      task: '2 × 2 system A x = b-ku (nested lists) <code>solve2(A, b)</code>-a complete pannunga: <code>[x1, x2]</code> floats-aa return, det = 0 na <code>None</code>. Inverse formula illa Cramer rule (numpy illaama).',
      plan: 'A-la irundhu a, b, c, d edunga → det → 0 na None → Cramer: x1 = (b₁d − b·b₂)/det, x2 = (a·b₂ − b₁c)/det → [x1, x2].',
      hint: 'det = a * d - b * c; if det == 0: return None; x1 = (e * d - b * f) / det; x2 = (a * f - e * c) / det' } },
];
const PROJECT = { label: 'Project', title: 'Canteen manager: revenue, profit and missing prices',
  story: 'Put the whole topic together for Murugan anna. The sales matrix S (4 days × 3 items) and the matrix P (3 items × [price, profit]) are given. One matrix product gives revenue and profit of every day; a 2 × 2 system recovers forgotten prices.',
  task: 'Complete the four functions: <code>matmul(A, B)</code> (with the ValueError shape check), <code>report(S, P, cost)</code> → list of <code>(day, revenue, profit, status)</code> with status <code>"LOSS"</code> if revenue &lt; cost else <code>"OK"</code> (days numbered from 1), <code>best_day(S, P)</code> → the day number with the largest profit, and <code>solve2(A, b)</code> (None if det = 0). The program then prints the report.',
  starter: `${RAISES}
${CANTEEN_PY}

def matmul(A, B):
    # shape check, then the triple loop
    return []

def report(S, P, cost):
    # R = matmul(S, P): column 0 = revenue, column 1 = profit
    # return [(day, revenue, profit, "OK" or "LOSS"), ...]
    return []

def best_day(S, P):
    # day number (1, 2, ...) with the largest profit
    return 0

def solve2(A, b):
    # 2 x 2 system; None if det == 0
    return None

for day, rev, prof, status in report(S, P, COST):
    print(f"Day {day}: revenue {rev}, profit {prof}, {status}")
print("Best day:", best_day(S, P))
print("Prices from two bills:", solve2([[2, 3], [4, 1]], [65, 55]))`,
  sol: `${RAISES}
${CANTEEN_PY}

def matmul(A, B):
    if len(A[0]) != len(B):
        raise ValueError("shapes do not match")
    m, n, p = len(A), len(B), len(B[0])
    C = [[0] * p for _ in range(m)]
    for i in range(m):
        for j in range(p):
            for k in range(n):
                C[i][j] = C[i][j] + A[i][k] * B[k][j]
    return C

def report(S, P, cost):
    R = matmul(S, P)
    out = []
    for i in range(len(R)):
        rev, prof = R[i][0], R[i][1]
        status = "LOSS" if rev < cost else "OK"
        out.append((i + 1, rev, prof, status))
    return out

def best_day(S, P):
    R = matmul(S, P)
    profits = [row[1] for row in R]
    return profits.index(max(profits)) + 1

def solve2(A, b):
    (a, bb), (c, d) = A
    det = a * d - bb * c
    if det == 0:
        return None
    return [(b[0] * d - bb * b[1]) / det, (a * b[1] - b[0] * c) / det]

for day, rev, prof, status in report(S, P, COST):
    print(f"Day {day}: revenue {rev}, profit {prof}, {status}")
print("Best day:", best_day(S, P))
print("Prices from two bills:", solve2([[2, 3], [4, 1]], [65, 55]))`,
  input: '',
  tests: [['S P = [[470, 140], [510, 155], [580, 170], [456, 139]]', 'matmul(S, P) == [[470, 140], [510, 155], [580, 170], [456, 139]]'], ['matmul checks shapes (ValueError)', 'raises(matmul, S, S)'],
    ['report with cost 450: all OK, Day 4 = (4, 456, 139, "OK")', "isinstance(report(S, P, 450), list) and len(report(S, P, 450)) == 4 and report(S, P, 450)[3] == (4, 456, 139, 'OK')"],
    ['report with cost 460: Day 4 is a LOSS, Day 1 OK', "isinstance(report(S, P, 460), list) and len(report(S, P, 460)) == 4 and report(S, P, 460)[3][3] == 'LOSS' and report(S, P, 460)[0][3] == 'OK'"],
    ['best day is Day 3 (profit 170)', 'best_day(S, P) == 3'], ['best day for other data', 'best_day([[1, 0], [0, 5]], [[2, 9], [3, 1]]) == 1'],
    ['solve2 finds tea ₹10, samosa ₹15', 'isinstance(solve2([[2, 3], [4, 1]], [65, 55]), list) and [round(v, 4) for v in solve2([[2, 3], [4, 1]], [65, 55])] == [10, 15]'], ['solve2 returns None for a singular system', 'solve2([[2, 4], [1, 2]], [5, 6]) is None'],
    ['prints the report', /Day 3: revenue 580, profit 170, OK/]],
  hint: 'matmul: as in the Challenge task. report: R = matmul(S, P); loop i over the rows; status = "LOSS" if R[i][0] < cost else "OK"; append (i + 1, R[i][0], R[i][1], status). best_day: profits = [row[1] for row in R]; return profits.index(max(profits)) + 1.',
  tg: { story: 'Murugan anna-kkaaga mottha topic-ayum serthu podunga. Sales matrix S (4 naal × 3 items), P (3 items × [price, profit]) kudukkappattirukku. Oru matrix product ovvoru naal revenue-um profit-um tharum; oru 2 × 2 system maranthu pona prices-a thirumba kandupidikkum.',
    task: 'Naalu functions-a complete pannunga: <code>matmul(A, B)</code> (ValueError shape check-oda), <code>report(S, P, cost)</code> → <code>(day, revenue, profit, status)</code> list, revenue &lt; cost na status <code>"LOSS"</code> illaatti <code>"OK"</code> (days 1-la irundhu), <code>best_day(S, P)</code> → periya profit naal number, <code>solve2(A, b)</code> (det = 0 na None). Appuram program report print pannum.',
    plan: '(1) matmul: Challenge task maadhiriye. (2) report: R = matmul(S, P) (4 × 2) → ovvoru row-kkum revenue = R[i][0], profit = R[i][1], status → (i + 1, …) append. (3) best_day: profits column-la max-oda position + 1. (4) solve2: Cramer, det 0 na None.',
    hint: 'matmul: Challenge task maadhiri. report: R = matmul(S, P); rows mela i loop; status = "LOSS" if R[i][0] < cost else "OK"; (i + 1, R[i][0], R[i][1], status) append. best_day: profits = [row[1] for row in R]; return profits.index(max(profits)) + 1.' } };

/* ---------- mistakes this topic's code often has ---------- */
const ALERTS = [
  { err: /mismatch in its core dimension|shapes .* not aligned/, en: 'The shapes do not fit for <code>@</code>: the number of <b>columns of the first</b> must equal the number of <b>rows of the second</b>. Print <code>A.shape</code> and <code>B.shape</code>; often you need <code>B.T</code>.', tg: '<code>@</code>-ku shapes fit aagala: <b>first-oda columns</b> = <b>second-oda rows</b> aaganum. <code>A.shape</code>, <code>B.shape</code> print pannunga; perumbaalum <code>B.T</code> venum.' },
  { err: /could not be broadcast together/, en: 'You used <code>*</code> on arrays of different shapes. <code>*</code> is <b>element-wise</b>; for the matrix product write <code>@</code>.', tg: 'Vera vera shapes arrays-la <code>*</code> use pannirukeenga. <code>*</code> <b>element-wise</b>; matrix product-ku <code>@</code> ezhudhunga.' },
  { code: /marks\s*\*\s*weights|weights\s*\*\s*marks/, en: '<code>marks * weights</code> multiplies element by element (each column scaled), giving a 3 × 3 table, not 3 final marks. Use <code>marks @ weights</code>.', tg: '<code>marks * weights</code> element by element multiply pannum (ovvoru column scale), 3 × 3 table varum, 3 final marks illa. <code>marks @ weights</code> use pannunga.' },
  { err: /Singular matrix/, en: 'The matrix has <b>det = 0</b> (singular), so it has no inverse and the system has no unique solution. Check <code>np.linalg.det</code> first.', tg: 'Matrix-ku <b>det = 0</b> (singular), so inverse illa, system-ku unique solution illa. Modhalla <code>np.linalg.det</code> check pannunga.' },
  { err: /list indices must be integers or slices, not tuple/, en: '<code>A[i, j]</code> works only for numpy arrays. For a nested list write <code>A[i][j]</code>.', tg: '<code>A[i, j]</code> numpy arrays-ku mattum dhaan. Nested list-ku <code>A[i][j]</code> ezhudhunga.' },
  { code: /\[\s*\[\s*0\s*\]\s*\*\s*\w+\s*\]\s*\*\s*\w+/, en: '<code>[[0] * p] * m</code> makes m references to the <b>same</b> row: changing C[0][0] changes every row. Use <code>[[0] * p for _ in range(m)]</code>.', tg: '<code>[[0] * p] * m</code> <b>ore</b> row-ku m references kudukkum: C[0][0] maathuna ella rows-um maarum. <code>[[0] * p for _ in range(m)]</code> use pannunga.' },
  { err: /'numpy\.ndarray' object is not callable/, en: '<code>.T</code> and <code>.shape</code> are not functions: write <code>A.T</code> and <code>A.shape</code>, without <code>()</code>.', tg: '<code>.T</code>, <code>.shape</code> functions illa: <code>()</code> illaama <code>A.T</code>, <code>A.shape</code> ezhudhunga.' },
  { code: /def matmul/, no: /raise\s+ValueError/, en: 'The shape check is missing: <code>if len(A[0]) != len(B): raise ValueError(...)</code> must come first in <code>matmul</code>.', tg: 'Shape check illa: <code>matmul</code>-la modhalla <code>if len(A[0]) != len(B): raise ValueError(...)</code> varanum.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define a matrix and its order. Give an example of a 2 × 3 matrix.', co: '—', k: 'K1',
      a: 'A matrix is a rectangular array of numbers arranged in rows and columns. A matrix with m rows and n columns has order m × n. Example: [[1, 2, 3], [4, 5, 6]] has order 2 × 3. <span class="mk">1 + 1 marks</span>',
      tg: { q: 'Matrix, adhoda order define panni oru 2 × 3 example kudunga.', a: 'Rows, columns-la arrange panna numbers-oda rectangle array = matrix. m rows, n columns na order m × n. Example [[1, 2, 3], [4, 5, 6]] ezhudhunga.' } },
    { q: 'A dataset is stored as a matrix X of shape 150 × 4. What do the rows and columns represent?', co: '—', k: 'K2',
      a: 'Each of the 150 rows is one example (one sample/observation); each of the 4 columns is one feature (one measured attribute). X[i, j] is feature j of example i. <span class="mk">2 marks</span>',
      tg: { q: 'Dataset 150 × 4 matrix X-aa irukku. Rows, columns enna kurikkum?', a: '150 rows = 150 examples; 4 columns = 4 features. X[i, j] = example i-oda feature j.' } },
    { q: 'For A = [[3, −1, 4], [0, 2, 5]], write a₁₃, a₂₂ and the order of A.', co: '—', k: 'K2',
      a: 'a₁₃ = row 1, column 3 = 4; a₂₂ = row 2, column 2 = 2; order 2 × 3. <span class="mk">2 marks</span>',
      tg: { q: 'A = [[3, −1, 4], [0, 2, 5]]-ku a₁₃, a₂₂, order ezhudhunga.', a: 'Row modhalla, appuram column: a₁₃ = 4, a₂₂ = 2, order 2 × 3.' } },
    { q: 'When can two matrices be added? Find A + B for A = [[20, 10], [25, 12]] and B = [[18, 14], [22, 9]].', co: '—', k: 'K2',
      a: 'Only when they have the same order; add corresponding entries. A + B = [[38, 24], [47, 21]]. <span class="mk">1 + 1 marks</span>',
      tg: { q: 'Rendu matrices-a eppo add pannalaam? A + B kandupidinga.', a: 'Same order irundhaa mattum; same position entries add. [[38, 24], [47, 21]].' } },
    { q: 'Define the transpose of a matrix. Find the transpose of [[1, 2, 3], [4, 5, 6]].', co: '—', k: 'K2',
      a: 'The transpose Aᵀ is obtained by interchanging rows and columns: (Aᵀ)ᵢⱼ = aⱼᵢ; an m × n matrix becomes n × m. [[1, 2, 3], [4, 5, 6]]ᵀ = [[1, 4], [2, 5], [3, 6]]. <span class="mk">1 + 1 marks</span>',
      tg: { q: 'Transpose define panni [[1, 2, 3], [4, 5, 6]]-oda transpose kandupidinga.', a: 'Rows, columns interchange: (Aᵀ)ᵢⱼ = aⱼᵢ. Answer [[1, 4], [2, 5], [3, 6]] (3 × 2).' } },
    { q: 'State the rule for the order of a matrix product. What is the order of AB if A is 4 × 3 and B is 3 × 2?', co: '—', k: 'K2',
      a: '(m × n)(n × p) = m × p: the number of columns of A must equal the number of rows of B; the result has the rows of A and the columns of B. Here AB is 4 × 2. <span class="mk">1 + 1 marks</span>',
      tg: { q: 'Product order rule sollunga. A 4 × 3, B 3 × 2 na AB order?', a: '(m × n)(n × p) = m × p; ulla numbers equal aaganum. AB = 4 × 2.' } },
    { q: 'Show with an example that matrix multiplication is not commutative.', co: '—', k: 'K2',
      a: 'A = [[2, 1], [0, 3]], B = [[1, 4], [2, 5]]: AB = [[4, 13], [6, 15]] but BA = [[2, 13], [4, 17]], so AB ≠ BA. <span class="mk">2 marks</span>',
      tg: { q: 'Matrix multiplication commutative illa nu example-oda kaattunga.', a: 'Rendu 2 × 2 matrices eduthu AB, BA rendum compute panni vera vera nu kaattunga: [[4, 13], [6, 15]] vs [[2, 13], [4, 17]].' } },
    { q: 'Compute [[1, 2], [3, 4]] × (5, 6)ᵀ and explain matrix × vector as dot products.', co: '—', k: 'K2',
      a: 'Each entry is the dot product of a row with the vector: row 1: 1(5) + 2(6) = 17; row 2: 3(5) + 4(6) = 39. Result (17, 39)ᵀ. <span class="mk">1 + 1 marks</span>',
      tg: { q: '[[1, 2], [3, 4]] × (5, 6)ᵀ compute panni matrix × vector-a dot products-aa explain pannunga.', a: 'Ovvoru row · vector: 17, 39.' } },
    { q: 'Define the identity matrix. Write I₃ and state AI = ?', co: '—', k: 'K1',
      a: 'The identity Iₙ is the n × n matrix with 1s on the main diagonal and 0s elsewhere. I₃ = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]. AI = IA = A. <span class="mk">2 marks</span>',
      tg: { q: 'Identity matrix define panni I₃ ezhudhunga; AI enna?', a: 'Diagonal-la 1, matha idathula 0. AI = IA = A.' } },
    { q: 'Define the inverse of a square matrix. When does it exist?', co: '—', k: 'K1',
      a: 'A⁻¹ is the matrix with A A⁻¹ = A⁻¹ A = I. It exists only for a square matrix with det A ≠ 0 (a non-singular matrix). <span class="mk">1 + 1 marks</span>',
      tg: { q: 'Square matrix inverse define pannunga. Eppo irukkum?', a: 'A A⁻¹ = I; det A ≠ 0 aanaa mattum (non-singular).' } },
    { q: 'Find det [[5, 2], [3, 4]]. Is the matrix invertible?', co: '—', k: 'K3',
      a: 'det = 5(4) − 2(3) = 20 − 6 = 14 ≠ 0, so the matrix is invertible. <span class="mk">2 marks</span>',
      tg: { q: 'det [[5, 2], [3, 4]] kandupidinga. Invertible-aa?', a: 'ad − bc = 14 ≠ 0, so invertible.' } },
    { q: 'Find the inverse of [[4, 7], [2, 6]].', co: '—', k: 'K3',
      a: 'det = 24 − 14 = 10. A⁻¹ = (1/10)[[6, −7], [−2, 4]] = [[0.6, −0.7], [−0.2, 0.4]]. <span class="mk">1 + 1 marks</span>',
      tg: { q: '[[4, 7], [2, 6]]-oda inverse kandupidinga.', a: 'det = 10; a, d swap, b, c sign maathu, 10-aal divide: [[0.6, −0.7], [−0.2, 0.4]].' } },
    { q: 'Why does [[2, 4], [1, 2]] have no inverse?', co: '—', k: 'K2',
      a: 'det = 2(2) − 4(1) = 0, so it is singular; row 1 = 2 × row 2, the rows are dependent, and the formula would divide by 0. Geometrically it squashes the plane onto a line. <span class="mk">2 marks</span>',
      tg: { q: '[[2, 4], [1, 2]]-ku yen inverse illa?', a: 'det = 0 (row 1 = 2 × row 2); formula 0-aal divide pannum; plane line-aa nasungum.' } },
    { q: 'Write the system 2x + 3y = 65, 4x + y = 55 in the form A x = b, and give its solution formula.', co: '—', k: 'K2',
      a: 'A = [[2, 3], [4, 1]], x = (x, y)ᵀ, b = (65, 55)ᵀ. Since det A = −10 ≠ 0, x = A⁻¹ b = (10, 15). <span class="mk">1 + 1 marks</span>',
      tg: { q: '2x + 3y = 65, 4x + y = 55-a A x = b form-la ezhudhi solution formula kudunga.', a: 'A = [[2, 3], [4, 1]], b = (65, 55); x = A⁻¹ b = (10, 15).' } },
    { q: 'How does a linear model compute predictions for all examples at once?', co: '—', k: 'K2',
      a: 'With the data matrix X (n × d) and weight vector w (d entries): ŷ = X w (n entries). Each prediction ŷᵢ is the dot product of row i of X with w. <span class="mk">2 marks</span>',
      tg: { q: 'Linear model ella examples-kkum ore thadava predictions epdi kandupidikkum?', a: 'ŷ = X w; ovvoru ŷᵢ = X-oda row i · w.' } },
    { q: 'Write the equation of a neural network layer. Give the shapes of W, x and b for 3 inputs and 2 neurons.', co: '—', k: 'K2',
      a: 'y = W x + b. x is 3 × 1, W is 2 × 3 (one row per neuron), b is 2 × 1, y is 2 × 1. <span class="mk">1 + 1 marks</span>',
      tg: { q: 'Neural network layer equation ezhudhi 3 inputs, 2 neurons-ku W, x, b shapes kudunga.', a: 'y = W x + b; W 2 × 3, x 3 × 1, b 2 × 1.' } },
    { q: 'What is the difference between A * B and A @ B for numpy arrays?', co: '—', k: 'K2',
      a: 'A * B multiplies corresponding entries (element-wise, needs equal or broadcastable shapes). A @ B is the matrix product (row × column, needs columns of A = rows of B). For [[1, 2], [3, 4]] and [[0, 1], [1, 0]]: * gives [[0, 2], [3, 0]], @ gives [[2, 1], [4, 3]]. <span class="mk">2 marks</span>',
      tg: { q: 'numpy-la A * B, A @ B vidhyaasam enna?', a: '* = element-wise; @ = row × column matrix product. Oru chinna example kudunga.' } },
    { q: 'What does np.linalg.solve(A, b) return? Why is it preferred to np.linalg.inv(A) @ b?', co: '—', k: 'K2',
      a: 'It returns the vector x with A x = b. It solves the system directly (by elimination), which is faster and more accurate than forming the inverse and multiplying. <span class="mk">1 + 1 marks</span>',
      tg: { q: 'np.linalg.solve(A, b) enna return pannum? inv(A) @ b-a vida yen nalladhu?', a: 'A x = b aagura x; nera elimination, fast-um accurate-um.' } },
    { q: 'What error does numpy raise for A @ B when A is 2 × 3 and B is 2 × 3? Why?', co: '—', k: 'K2',
      a: 'ValueError (matmul: Input operand 1 has a mismatch in its core dimension 0 …), because A has 3 columns but B has 2 rows; a row of length 3 cannot be paired with a column of length 2. <span class="mk">2 marks</span>',
      tg: { q: 'A 2 × 3, B 2 × 3 na A @ B-ku numpy enna error kudukkum? Yen?', a: 'ValueError; A columns 3, B rows 2 — match aagala.' } },
    { q: 'State two properties of the transpose and two of the inverse involving products.', co: '—', k: 'K1',
      a: 'Transpose: (Aᵀ)ᵀ = A, (AB)ᵀ = BᵀAᵀ. Inverse: (AB)⁻¹ = B⁻¹A⁻¹, (A⁻¹)⁻¹ = A. (Also det(AB) = det A · det B.) <span class="mk">2 marks</span>',
      tg: { q: 'Products sambandhamaana transpose, inverse properties rendu rendu sollunga.', a: '(AB)ᵀ = BᵀAᵀ, (Aᵀ)ᵀ = A; (AB)⁻¹ = B⁻¹A⁻¹, (A⁻¹)⁻¹ = A. Order thirumbum.' } },
  ],
  partB: [
    { q: 'Explain how data is represented as a matrix in machine learning. Using the canteen sales matrix S (4 days × 3 items: [[20, 10, 15], [25, 12, 10], [30, 8, 20], [15, 14, 12]]), explain order, indexing, addition, scalar multiplication and transpose with examples.', marks: 13, co: '—', k: 'K2',
      a: `<ol>
        <li><b>Data matrix</b> <span class="mk">3 marks</span> Rows = examples, columns = features; X ∈ ℝ<sup>n×d</sup>. Here rows = days, columns = tea, samosa, vada; order 4 × 3.</li>
        <li><b>Indexing</b> <span class="mk">2 marks</span> s<sub>ij</sub> = row i, column j: s₂₃ = 10, s₃₂ = 8 (order matters). Python: S[1][2].</li>
        <li><b>Addition</b> <span class="mk">3 marks</span> Same order only, entry by entry. Two counters: [[20, 10], [25, 12]] + [[18, 14], [22, 9]] = [[38, 24], [47, 21]].</li>
        <li><b>Scalar multiplication</b> <span class="mk">2 marks</span> Every entry × k: 1.1 × (10, 15, 8) = (11, 16.5, 8.8) (10% price rise).</li>
        <li><b>Transpose</b> <span class="mk">3 marks</span> (Sᵀ)ᵢⱼ = sⱼᵢ; Sᵀ = [[20, 25, 30, 15], [10, 12, 8, 14], [15, 10, 20, 12]] (3 × 4); (Aᵀ)ᵀ = A, (AB)ᵀ = BᵀAᵀ; uᵀv = dot product.</li></ol>`,
      tg: { q: 'ML-la data matrix-aa epdi irukku nu explain panni, canteen S vechu order, indexing, addition, scalar multiplication, transpose examples-oda sollunga.', a: 'Plan: (1) rows = examples, columns = features, 4 × 3 → (2) s₂₃, s₃₂, Python index → (3) rendu counters add → (4) 1.1 × prices → (5) Sᵀ full-aa ezhudhi properties.' } },
    { q: 'Define the product of a matrix and a vector. Find the revenue of each day for the canteen sales matrix S (above) and prices p = (10, 15, 8). Interpret the result as the prediction of a linear model, and state which days are below a running cost of ₹450.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">3 marks</span> (Ax)ᵢ = Σⱼ aᵢⱼxⱼ; (m × n)(n × 1) = m × 1: one dot product per row.</li>
        <li><b>Shape</b> <span class="mk">1 mark</span> (4 × 3)(3 × 1) = 4 × 1.</li>
        <li><b>Working</b> <span class="mk">5 marks</span> Day 1: 200 + 150 + 120 = 470; Day 2: 250 + 180 + 80 = 510; Day 3: 300 + 120 + 160 = 580; Day 4: 150 + 210 + 96 = 456. Sp = (470, 510, 580, 456); total 2016.</li>
        <li><b>Interpretation</b> <span class="mk">2 marks</span> ŷ = Xw: X = sales (data), w = prices (weights), ŷ = revenue (predictions for all rows at once).</li>
        <li><b>Decision</b> <span class="mk">2 marks</span> All days ≥ 450; Day 4 (456) only ₹6 above: if tea drops below ₹9.6 (15p₁ + 306 &lt; 450), Day 4 makes a loss.</li></ol>`,
      tg: { q: 'Matrix × vector define panni canteen ovvoru naal revenue kandupidinga; linear model prediction-aa interpret panni ₹450-ku keezha irukura naatkal sollunga.', a: 'Plan: (1) definition + shape rule → (2) 4 rows-um dot product → (3) (470, 510, 580, 456) → (4) ŷ = Xw → (5) Day 4 margin, break-even tea price 9.6.' } },
    { q: 'Define matrix multiplication. For A = [[1, 2, 3], [4, 5, 6]] and B = [[7, 8], [9, 10], [11, 12]], find AB and BA. Comment on their orders and on commutativity.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">3 marks</span> (AB)ᵢⱼ = Σₖ aᵢₖbₖⱼ; defined when columns of A = rows of B; (m × n)(n × p) = m × p.</li>
        <li><b>AB</b> <span class="mk">4 marks</span> (2 × 3)(3 × 2) = 2 × 2: c₁₁ = 7 + 18 + 33 = 58, c₁₂ = 8 + 20 + 36 = 64, c₂₁ = 28 + 45 + 66 = 139, c₂₂ = 32 + 50 + 72 = 154 → [[58, 64], [139, 154]].</li>
        <li><b>BA</b> <span class="mk">4 marks</span> (3 × 2)(2 × 3) = 3 × 3: [[7 + 32, 14 + 40, 21 + 48], [9 + 40, 18 + 50, 27 + 60], [11 + 48, 22 + 60, 33 + 72]] = [[39, 54, 69], [49, 68, 87], [59, 82, 105]].</li>
        <li><b>Comment</b> <span class="mk">2 marks</span> AB is 2 × 2, BA is 3 × 3: different orders, so AB ≠ BA; matrix multiplication is not commutative (it is associative and distributive).</li></ol>`,
      tg: { q: 'Matrix multiplication define panni AB, BA kandupidinga; orders, commutativity pathi comment pannunga.', a: 'Plan: (1) Σ formula + shape rule → (2) AB naalu entries row · column → (3) BA 9 entries → (4) 2 × 2 vs 3 × 3, AB ≠ BA.' } },
    { q: 'Derive the formula for the inverse of a 2 × 2 matrix. Find the inverse of K = [[4, 7], [2, 6]] and verify K K⁻¹ = I. Explain, with an example, why a matrix with zero determinant has no inverse.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Derivation</b> <span class="mk">4 marks</span> [[a, b], [c, d]] · [[d, −b], [−c, a]] = [[ad − bc, 0], [0, ad − bc]] = (ad − bc) I, so A⁻¹ = (1/(ad − bc)) [[d, −b], [−c, a]] provided ad − bc ≠ 0.</li>
        <li><b>Inverse of K</b> <span class="mk">3 marks</span> det K = 24 − 14 = 10; K⁻¹ = (1/10)[[6, −7], [−2, 4]] = [[0.6, −0.7], [−0.2, 0.4]].</li>
        <li><b>Verification</b> <span class="mk">3 marks</span> Row 1: 4(0.6) + 7(−0.2) = 1, 4(−0.7) + 7(0.4) = 0; row 2: 2(0.6) + 6(−0.2) = 0, 2(−0.7) + 6(0.4) = 1 → I.</li>
        <li><b>det = 0</b> <span class="mk">3 marks</span> [[2, 4], [1, 2]]: det = 4 − 4 = 0; the formula divides by 0; rows are dependent (row 1 = 2 row 2); the matrix maps the plane onto a line (area × 0), different points go to the same point, so it cannot be undone.</li></ol>`,
      tg: { q: '2 × 2 inverse formula derive panni K inverse kandupidichu verify pannunga; det 0 na yen inverse illa nu example-oda sollunga.', a: 'Plan: (1) A × adj(A) = (ad − bc) I → (2) det K = 10, K⁻¹ → (3) naalu entries check → (4) [[2, 4], [1, 2]]: det 0, area 0, undo panna mudiyaadhu.' } },
    { q: 'Two canteen bills read: 2 tea + 3 samosa = ₹65 and 4 tea + 1 samosa = ₹55. Write this as A x = b and solve it (i) by the inverse method and (ii) by Cramer\'s rule. Interpret the solution geometrically.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Matrix form</b> <span class="mk">2 marks</span> [[2, 3], [4, 1]] (t, s)ᵀ = (65, 55)ᵀ.</li>
        <li><b>Inverse method</b> <span class="mk">5 marks</span> det A = 2 − 12 = −10; A⁻¹ = (1/−10)[[1, −3], [−4, 2]] = [[−0.1, 0.3], [0.4, −0.2]]; x = A⁻¹b = (−6.5 + 16.5, 26 − 11) = (10, 15).</li>
        <li><b>Cramer's rule</b> <span class="mk">3 marks</span> t = det[[65, 3], [55, 1]] / det A = (65 − 165)/(−10) = 10; s = det[[2, 65], [4, 55]] / det A = (110 − 260)/(−10) = 15.</li>
        <li><b>Check and meaning</b> <span class="mk">3 marks</span> 2(10) + 3(15) = 65, 4(10) + 15 = 55: tea ₹10, samosa ₹15. Each equation is a line in the (t, s) plane; the solution is their intersection (10, 15). det = 0 would mean parallel or coincident lines.</li></ol>`,
      tg: { q: 'Rendu bills-a A x = b-aa ezhudhi inverse method-um Cramer rule-um vechu solve panni geometric-aa explain pannunga.', a: 'Plan: (1) A, x, b → (2) det −10, A⁻¹, x = (10, 15) → (3) Cramer rendu determinants → (4) check + rendu lines cross aagura point.' } },
    { q: 'Marks of three students (test, assignment, lab) are Anu (80, 90, 70), Bala (60, 75, 85), Chitra (92, 88, 95). The weightage is 50%, 20%, 30%. Using matrix multiplication find the final marks and the topper. Also find the class average of each component. Write a numpy program for it.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Set-up</b> <span class="mk">2 marks</span> M (3 × 3), w = (0.5, 0.2, 0.3)ᵀ; final f = M w (3 × 1).</li>
        <li><b>Working</b> <span class="mk">4 marks</span> Anu 40 + 18 + 21 = 79; Bala 30 + 15 + 25.5 = 70.5; Chitra 46 + 17.6 + 28.5 = 92.1. Topper: Chitra.</li>
        <li><b>Averages</b> <span class="mk">2 marks</span> (1/3)Mᵀ1 = (232/3, 253/3, 250/3) = (77.33, 84.33, 83.33).</li>
        <li><b>Program</b> <span class="mk">5 marks</span> <code>import numpy as np; M = np.array([[80, 90, 70], [60, 75, 85], [92, 88, 95]]); w = np.array([0.5, 0.2, 0.3]); f = M @ w; print(f); print(["Anu", "Bala", "Chitra"][np.argmax(f)]); print(M.mean(axis=0))</code> → [79. 70.5 92.1], Chitra, [77.33 84.33 83.33]. Note: M * w would give a 3 × 3 array, not the final marks.</li></ol>`,
      tg: { q: 'Moonu students marks, weightage vechu matrix multiplication-aal final marks, topper, ovvoru component class average kandupidichu numpy program ezhudhunga.', a: 'Plan: (1) M, w, f = Mw → (2) moonu dot products → (3) column averages → (4) program with @, argmax, mean(axis=0); * thappu nu note.' } },
    { q: 'Explain how one layer of a neural network uses matrices: y = W x + b. For W = [[0.5, −1, 1], [1, 0.5, −0.5]], b = (0.5, −1) and x = (1, 2, 3), compute y and ReLU(y). Show how a batch of inputs is processed with one matrix product.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Layer</b> <span class="mk">3 marks</span> Each neuron = one row of W; its output = (row · x) + bias. For d inputs and h neurons W is h × d, b is h × 1.</li>
        <li><b>Shapes</b> <span class="mk">1 mark</span> (2 × 3)(3 × 1) + (2 × 1) = 2 × 1.</li>
        <li><b>Working</b> <span class="mk">4 marks</span> Row 1: 0.5 − 2 + 3 = 1.5; row 2: 1 + 1 − 1.5 = 0.5; y = (1.5 + 0.5, 0.5 − 1) = (2, −0.5); ReLU → (2, 0).</li>
        <li><b>Batch</b> <span class="mk">3 marks</span> Inputs as rows of X (n × 3): Y = X Wᵀ + b (n × 2), the bias added to every row. Rows (1, 2, 3), (0, 1, 0), (2, 0, 1) → Y = [[2, −0.5], [−0.5, −0.5], [2.5, 0.5]].</li>
        <li><b>Why it matters</b> <span class="mk">2 marks</span> Training and prediction are dominated by matrix products, which GPUs compute in parallel.</li></ol>`,
      tg: { q: 'Neural network layer y = W x + b-la matrices epdi use aagudhu nu explain panni, kudutha numbers-ku y, ReLU(y) compute panni, batch processing kaattunga.', a: 'Plan: (1) neuron = W-oda row → (2) shapes → (3) y = (2, −0.5), ReLU (2, 0) → (4) Y = X Wᵀ + b, 3 rows → (5) GPU.' } },
    { q: 'Write a Python function (without numpy) to multiply two matrices stored as nested lists, which raises ValueError when the orders are not compatible. Trace it for A = [[2, 1], [0, 3]] and B = [[1, 4], [2, 5]] and state the number of multiplications for an m × n by n × p product.', marks: 15, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Program</b> <span class="mk">6 marks</span> <code>def matmul(A, B): if len(A[0]) != len(B): raise ValueError("shapes do not match"); m, n, p = len(A), len(B), len(B[0]); C = [[0] * p for _ in range(m)]; for i in range(m): for j in range(p): for k in range(n): C[i][j] += A[i][k] * B[k][j]; return C</code></li>
        <li><b>Trace</b> <span class="mk">5 marks</span> m = n = p = 2. C[0][0]: 0 + 2·1 = 2, + 1·2 = 4. C[0][1]: 2·4 = 8, + 1·5 = 13. C[1][0]: 0·1 = 0, + 3·2 = 6. C[1][1]: 0·4 = 0, + 3·5 = 15. Return [[4, 13], [6, 15]].</li>
        <li><b>Work</b> <span class="mk">2 marks</span> m·p entries × n products = m n p multiplications (here 8).</li>
        <li><b>Pitfalls</b> <span class="mk">2 marks</span> Do not use [[0] * p] * m (shared rows); check the shape first; A[i][j] for lists (A[i, j] only for numpy).</li></ol>`,
      tg: { q: 'numpy illaama nested lists matrix multiplication function (orders match aagaatti ValueError) ezhudhi 2 × 2 example-ku trace pannunga; multiplications ennikkai sollunga.', a: 'Plan: (1) shape check + C zeros + i, j, k loops → (2) 8 steps trace → (3) m n p → (4) [[0]*p]*m thappu, A[i][j].' } },
    { q: 'Write a numpy program that demonstrates: creating matrices, .shape, .T, @, np.eye, np.linalg.det, np.linalg.inv and np.linalg.solve. Explain the difference between * and @, and the errors raised for incompatible shapes and singular matrices.', marks: 15, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Program</b> <span class="mk">7 marks</span> <code>A = np.array([[1, 2, 3], [4, 5, 6]]); B = np.array([[7, 8], [9, 10], [11, 12]]); print(A.shape, A.T.shape)  # (2, 3) (3, 2); print(A @ B)  # [[58 64] [139 154]]; K = np.array([[4, 7], [2, 6]]); print(np.linalg.det(K))  # 10.0; print(np.linalg.inv(K))  # [[0.6 −0.7] [−0.2 0.4]]; print(np.eye(2)); print(np.linalg.solve(np.array([[2, 3], [4, 1]]), np.array([65, 55])))  # [10. 15.]</code></li>
        <li><b>* vs @</b> <span class="mk">3 marks</span> * multiplies matching entries (element-wise); @ is the row × column product. [[1, 2], [3, 4]] * [[0, 1], [1, 0]] = [[0, 2], [3, 0]], @ gives [[2, 1], [4, 3]].</li>
        <li><b>Shape error</b> <span class="mk">3 marks</span> A @ A with A 2 × 3: ValueError (mismatch in core dimension: 3 ≠ 2). * with shapes (2, 3) and (2, 2): ValueError "operands could not be broadcast together".</li>
        <li><b>Singular</b> <span class="mk">2 marks</span> np.linalg.inv([[2, 4], [1, 2]]) raises LinAlgError: Singular matrix (det = 0).</li></ol>`,
      tg: { q: 'numpy functions ellathaiyum kaattura program ezhudhi, *, @ vidhyaasam, shape error, singular error explain pannunga.', a: 'Plan: (1) program with outputs comment-la → (2) * vs @ example → (3) ValueError rendu vagai → (4) LinAlgError.' } },
    { q: 'For A = [[2, 1], [0, 3]] and B = [[1, 4], [2, 5]], verify (i) (AB)ᵀ = BᵀAᵀ, (ii) det(AB) = det A · det B, (iii) (AB)⁻¹ = B⁻¹A⁻¹. State why the order reverses.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>AB</b> <span class="mk">2 marks</span> [[4, 13], [6, 15]].</li>
        <li><b>(i)</b> <span class="mk">3 marks</span> (AB)ᵀ = [[4, 6], [13, 15]]; BᵀAᵀ = [[1, 2], [4, 5]] [[2, 0], [1, 3]] = [[2 + 2, 0 + 6], [8 + 5, 0 + 15]] = [[4, 6], [13, 15]] ✓.</li>
        <li><b>(ii)</b> <span class="mk">3 marks</span> det A = 6, det B = 5 − 8 = −3, det AB = 60 − 78 = −18 = 6 × (−3) ✓.</li>
        <li><b>(iii)</b> <span class="mk">4 marks</span> (AB)⁻¹ = (1/−18)[[15, −13], [−6, 4]] = [[−0.8333, 0.7222], [0.3333, −0.2222]]. A⁻¹ = (1/6)[[3, −1], [0, 2]], B⁻¹ = (1/−3)[[5, −4], [−2, 1]]; B⁻¹A⁻¹ = (1/−18)[[5, −4], [−2, 1]][[3, −1], [0, 2]] = (1/−18)[[15, −13], [−6, 4]] ✓.</li>
        <li><b>Why</b> <span class="mk">1 mark</span> To undo "first B, then A" (ABx), you undo A first, then B: socks and shoes.</li></ol>`,
      tg: { q: 'A, B-ku (AB)ᵀ = BᵀAᵀ, det(AB) = det A det B, (AB)⁻¹ = B⁻¹A⁻¹ verify panni order yen thirumbudhu nu sollunga.', a: 'Plan: (1) AB → (2) rendu pakkamum transpose compute → (3) moonu determinants → (4) rendu inverses compute panni compare → (5) socks-shoes reason.' } },
  ],
};

/* ---------- Animations ---------- */
const ANIMS = {
  /* NEW WORD: matrix. The sales table with a row, a column and single elements lit */
  table(el){
    const lines = [L2s('<b>Matrix</b> = numbers in rows and columns', '<b>Matrix</b> = rows, columns-la numbers'), T(R`\text{shape} = 4 \times 3 \ (\text{rows} \times \text{columns})`), T(R`\text{row } 2 = (25,\ 12,\ 10)`), T(R`\text{column } 1 = (20,\ 25,\ 30,\ 15)^T`), T(R`s_{23} = 10`), T(R`s_{32} = 8 \ne s_{23}`), T(R`X:\ n \text{ examples} \times d \text{ features}`), T(R`s_{23} \to \texttt{S[1][2]}`)];
    const pic = o => mxh(S, Object.assign({ name: 'S', rowNames: DAYS, colNames: ITEMS }, o));
    const M = lv('m', L2s('number of rows', 'rows ennikkai'), '4', L2s('one row per day', 'naal-ku oru row')), N = lv('n', L2s('number of columns', 'columns ennikkai'), '3', L2s('one column per item', 'item-ku oru column'));
    const frames = [
      { pic: pic({}), upto: 1, on: 0, vars: [], cap: ['Murugan anna\'s notebook: <b>4 days</b> written as rows, <b>3 items</b> as columns. A table of numbers like this is a <b>matrix</b>.', 'Murugan anna notebook: <b>4 naal</b> rows-aa, <b>3 items</b> columns-aa. Indha maadhiri numbers table = <b>matrix</b>.'] },
      { pic: pic({}), upto: 2, on: 1, vars: [Object.assign({}, M, { hot: true }), Object.assign({}, N, { hot: true })], cap: ['Count the rows (4) and the columns (3): the <b>shape</b> is <b>4 × 3</b>. Always say rows first.', 'Rows (4), columns (3) ennunga: <b>shape 4 × 3</b>. Eppovum rows modhalla sollunga.'] },
      { pic: pic({ rows: [1] }), upto: 3, on: 2, vars: [M, N, lv(L2s('row 2', 'row 2'), L2s('everything about one example (Day 2)', 'oru example (Day 2) pathi ellam'), '(25, 12, 10)', L2s('read across', 'kurukkaa padinga'), true)], cap: ['A <b>row</b> goes across. Row 2 = all the sales of <b>Day 2</b>: one <b>example</b>.', '<b>Row</b> kurukkaa pogum. Row 2 = <b>Day 2</b>-oda ella sales: oru <b>example</b>.'] },
      { pic: pic({ cols: [0] }), upto: 4, on: 3, vars: [M, N, lv(L2s('column 1', 'column 1'), L2s('one feature on every day (Tea)', 'ella naalum oru feature (Tea)'), '(20, 25, 30, 15)', L2s('read down', 'keezha padinga'), true)], cap: ['A <b>column</b> goes down. Column 1 = tea on every day: one <b>feature</b>.', '<b>Column</b> keezha pogum. Column 1 = ella naalum tea: oru <b>feature</b>.'] },
      { pic: pic({ rows: [1], cols: [2], cell: [1, 2], cellBg: BG.both }), upto: 5, on: 4, vars: [M, N, lv('s₂₃', L2s('row 2, column 3', 'row 2, column 3'), '10', L2s('Day 2, Vada', 'Day 2, Vada'), true)], cap: ['One number = one <b>element</b>. s₂₃ = row 2, column 3 = <b>10</b> vadas on Day 2. Where the lit row meets the lit column.', 'Oru number = oru <b>element</b>. s₂₃ = row 2, column 3 = Day 2-la <b>10</b> vada. Light aana row-um column-um sandhikkura idam.'] },
      { pic: pic({ rows: [2], cols: [1], cell: [2, 1], cellBg: BG.both }), upto: 6, on: 5, vars: [M, N, lv('s₂₃', L2s('row 2, column 3', 'row 2, column 3'), '10', 'Day 2, Vada'), lv('s₃₂', L2s('row 3, column 2', 'row 3, column 2'), '8', L2s('Day 3, Samosa', 'Day 3, Samosa'), true)], cap: ['Swap the numbers and you get a different element: s₃₂ = Day 3, Samosa = <b>8</b>. The order of the subscripts matters.', 'Numbers-a swap panna vera element: s₃₂ = Day 3, Samosa = <b>8</b>. Subscripts order mukkiyam.'] },
      { pic: pic({}), upto: 7, on: 6, vars: [lv('X', L2s('data matrix in ML', 'ML-la data matrix'), 'n × d', L2s('rows = examples, columns = features', 'rows = examples, columns = features'), true)], cap: ['In ML every dataset is such a matrix <b>X</b>: n examples × d features. 150 flowers with 4 measurements = 150 × 4.', 'ML-la ovvoru dataset-um indha maadhiri matrix <b>X</b>: n examples × d features. 4 measurements-oda 150 flowers = 150 × 4.'] },
      { pic: pic({ rows: [1], cols: [2], cell: [1, 2], cellBg: BG.both }), upto: 8, on: 7, vars: [lv('S[1][2]', L2s('Python index: counts from 0', 'Python index: 0-la irundhu'), '10', L2s('row 2 → index 1, column 3 → index 2', 'row 2 → index 1, column 3 → index 2'), true)], cap: ['In Python the rows and columns are counted from <b>0</b>, so s₂₃ is <code>S[1][2]</code>.', 'Python-la rows, columns <b>0</b>-la irundhu ennum, so s₂₃ = <code>S[1][2]</code>.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* NEW WORD: matrix × vector. Each row of S meets the price vector; the result fills one entry at a time */
  matvec(el){
    const r = mv(S, PRICE);
    const lines = [T(R`(4\times3)(3\times1) = 4\times1`)].concat(S.map((row, i) => T(`r_${i + 1} = ${rvTex(row, PRICE)} = ${r[i]}`)), [T(R`Sp = (470,\ 510,\ 580,\ 456)`)]);
    const pic = (i, done) => `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center">${mxh(S, { name: 'S (4 × 3)', rows: i >= 0 ? [i] : [], rowNames: DAYS, colNames: ITEMS })}${op('×')}${colv(PRICE, { name: 'p', cols: i >= 0 ? [0] : [] })}${op('=')}${colv(r, { name: 'S p', hide: ii => ii > done, cell: i >= 0 ? [i, 0] : null })}</div>`;
    const R1 = (i, hot) => lv(`r${'₁₂₃₄'[i]}`, L2s(`money of ${DAYS[i]}`, `${DAYS[i]} panam`), String(r[i]), S[i].map((s, k) => `${s}×${PRICE[k]}`).join(' + '), hot);
    const frames = [
      { pic: pic(-1, -1), on: 0, vars: [lv(L2s('shape', 'shape'), L2s('columns of S must equal entries of p', 'S columns = p entries aaganum'), '3 = 3 ✓', '(4 × 3)(3 × 1)', true)], cap: ['S has 3 columns and p has 3 prices, so they fit. The answer has one number per row: <b>4 × 1</b>.', 'S-ku 3 columns, p-la 3 prices: fit aagudhu. Answer-la row-ku oru number: <b>4 × 1</b>.'] },
      ...S.map((row, i) => ({ pic: pic(i, i), on: i + 1, vars: r.slice(0, i).map((_, k) => R1(k)).concat([R1(i, true)]),
        cap: [`Row ${i + 1} (${DAYS[i]}) · prices: ${row.map((s, k) => `${s}×${PRICE[k]}`).join(' + ')} = <b>${r[i]}</b>. The answer drops into place ${i + 1} of the result.${i === 3 ? ' Only ₹6 above the ₹450 running cost.' : ''}`, `Row ${i + 1} (${DAYS[i]}) · prices: ${row.map((s, k) => `${s}×${PRICE[k]}`).join(' + ')} = <b>${r[i]}</b>. Answer result-la ${i + 1}-aavadhu idathula vizhudhu.${i === 3 ? ' ₹450 cost-a vida ₹6 dhaan adhigam.' : ''}`] })),
      { pic: pic(-1, 3), on: 5, vars: r.map((_, k) => R1(k)), cap: ['Four dot products, one multiplication of a matrix by a vector. In ML this is <b>ŷ = X w</b>: predictions for every row at once.', 'Naalu dot products, oru matrix × vector. ML-la idhu <b>ŷ = X w</b>: ella rows-kkum predictions ore thadava.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3000 });
  },

  /* matrix × matrix: the row of A and the column of B being multiplied are lit; C fills cell by cell */
  rowcol(el){
    const C = mm(A23, B32), order = [[0, 0], [0, 1], [1, 0], [1, 1]];
    const lines = [T(R`(2\times\underline{3})(\underline{3}\times2) = 2\times2`)].concat(order.map(([i, j]) => T(`c_{${i + 1}${j + 1}} = ${rcTex(A23, B32, i, j)} = ${C[i][j]}`)), [T(R`BA:\ (3\times2)(2\times3) = 3\times3 \ne 2\times2`)]);
    const pic = (n) => { const ij = n >= 0 && n < 4 ? order[n] : null; return `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center">${mxh(A23, { name: 'A (2 × 3)', rows: ij ? [ij[0]] : [] })}${op('×')}${mxh(B32, { name: 'B (3 × 2)', cols: ij ? [ij[1]] : [] })}${op('=')}${mxh(C, { name: 'C = AB (2 × 2)', hide: (i, j) => i * 2 + j > n, cell: ij })}</div>${ij ? `<div class="fbox" style="text-align:center">${L2s('row', 'row')} ${ij[0] + 1}: <b style="background:${BG.row};padding:0 4px">(${A23[ij[0]].join(', ')})</b> · ${L2s('column', 'column')} ${ij[1] + 1}: <b style="background:${BG.col};padding:0 4px">(${B32.map(r => r[ij[1]]).join(', ')})</b> = ${A23[ij[0]].map((a, k) => `${a}×${B32[k][ij[1]]}`).join(' + ')} = <b>${C[ij[0]][ij[1]]}</b></div>` : ''}`; };
    const cv = (n, hot) => { const [i, j] = order[n]; return lv(`c${'₁₂'[i]}${'₁₂'[j]}`, L2s(`row ${i + 1} of A · column ${j + 1} of B`, `A row ${i + 1} · B column ${j + 1}`), String(C[i][j]), A23[i].map((a, k) => `${a}×${B32[k][j]}`).join(' + '), hot); };
    const frames = [
      { pic: pic(-1), on: 0, vars: [lv(L2s('inner sizes', 'ulla sizes'), L2s('columns of A, rows of B', 'A columns, B rows'), '3 = 3 ✓', '(2 × 3)(3 × 2)', true), lv(L2s('answer shape', 'answer shape'), L2s('rows of A × columns of B', 'A rows × B columns'), '2 × 2', L2s('the outer numbers', 'veliya numbers'))], cap: ['First check the shapes: A is 2 × <b>3</b>, B is <b>3</b> × 2. The inner 3s match, so AB exists and is <b>2 × 2</b>.', 'Modhalla shapes check: A 2 × <b>3</b>, B <b>3</b> × 2. Ulla 3-um 3-um match, so AB irukku, <b>2 × 2</b>.'] },
      ...order.map(([i, j], n) => ({ pic: pic(n), on: n + 1, vars: order.slice(0, n).map((_, m) => cv(m)).concat([cv(n, true)]),
        cap: [`c<sub>${i + 1}${j + 1}</sub>: the <b style="color:#1d4ed8">row ${i + 1} of A</b> meets the <b style="color:#b45309">column ${j + 1} of B</b>. Multiply the pairs and add: ${A23[i].map((a, k) => `${a}×${B32[k][j]}`).join(' + ')} = <b>${C[i][j]}</b>.`, `c<sub>${i + 1}${j + 1}</sub>: <b style="color:#1d4ed8">A-oda row ${i + 1}</b>, <b style="color:#b45309">B-oda column ${j + 1}</b>-a sandhikkudhu. Jodigala multiply panni add: ${A23[i].map((a, k) => `${a}×${B32[k][j]}`).join(' + ')} = <b>${C[i][j]}</b>.`] })),
      { pic: `${pic(4)}<div class="fbox" style="text-align:center">BA = ${mxh(mm(B32, A23), { name: 'BA (3 × 3)' })}</div>`, on: 5, vars: order.map((_, m) => cv(m)), cap: ['Done: AB = [[58, 64], [139, 154]]. In the other order, BA is <b>3 × 3</b>, a completely different matrix: <b>AB ≠ BA</b>.', 'Mudinjudhu: AB = [[58, 64], [139, 154]]. Matha order-la BA <b>3 × 3</b>, muzhusaa vera matrix: <b>AB ≠ BA</b>.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* NEW WORD: inverse. det, swap, change signs, divide, check; then a singular matrix */
  inverse(el){
    const Ki = inv2(K), D = det2(K);
    const lines = [T(R`K = \begin{bmatrix}4&7\\2&6\end{bmatrix}`), T(R`\det K = 4(6) - 7(2) = 10`), T(R`\text{swap } a, d:\ \begin{bmatrix}6&7\\2&4\end{bmatrix}`), T(R`\text{change signs of } b, c:\ \begin{bmatrix}6&-7\\-2&4\end{bmatrix}`), T(R`\div 10:\ K^{-1} = \begin{bmatrix}0.6&-0.7\\-0.2&0.4\end{bmatrix}`), T(R`KK^{-1} = I`), T(R`\det\begin{bmatrix}2&4\\1&2\end{bmatrix} = 0 \Rightarrow \text{no inverse}`)];
    const row = (...parts) => `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center">${parts.join('')}</div>`;
    const dv = (v, calc, hot) => lv('det', L2s('determinant ad − bc', 'determinant ad − bc'), v, calc, hot);
    const frames = [
      { pic: row(mxh(K, { name: 'K' })), upto: 1, on: 0, vars: [], cap: ['Goal: find K⁻¹, the matrix that <b>undoes</b> K, so that K K⁻¹ = I.', 'Goal: K-va <b>undo</b> pannura K⁻¹ kandupidikkanum, K K⁻¹ = I aaganum.'] },
      { pic: row(mxh(K, { name: L2s('down-diagonal a·d', 'keezha diagonal a·d'), cells: [[0, 0], [1, 1]] }), op('−'), mxh(K, { name: L2s('up-diagonal b·c', 'mela diagonal b·c'), cells: [[0, 1], [1, 0]], cellBg: BG.col })), upto: 2, on: 1, vars: [dv(String(D), '4·6 − 7·2 = 24 − 14', true)], cap: ['Step 1: the <b>determinant</b> = (down-diagonal) − (up-diagonal) = 24 − 14 = <b>10</b>. Not 0, so the inverse exists.', 'Step 1: <b>determinant</b> = (keezha diagonal) − (mela diagonal) = 24 − 14 = <b>10</b>. 0 illa, so inverse irukku.'] },
      { pic: row(mxh([[6, 7], [2, 4]], { name: L2s('swap a and d', 'a, d swap'), cells: [[0, 0], [1, 1]] })), upto: 3, on: 2, vars: [dv('10', '24 − 14')], cap: ['Step 2: <b>swap</b> the diagonal entries 4 and 6.', 'Step 2: diagonal entries 4, 6-a <b>swap</b> pannunga.'] },
      { pic: row(mxh([[6, -7], [-2, 4]], { name: L2s('change signs of b and c', 'b, c sign maathu'), cells: [[0, 1], [1, 0]], cellBg: BG.col })), upto: 4, on: 3, vars: [dv('10', '24 − 14'), lv('adj K', L2s('the adjugate', 'adjugate'), '[[6, −7], [−2, 4]]', L2s('swap, then signs', 'swap, appuram signs'), true)], cap: ['Step 3: change the <b>signs</b> of the other two: 7 → −7, 2 → −2. This is the adjugate.', 'Step 3: matha rendu entries-oda <b>sign</b> maathunga: 7 → −7, 2 → −2. Idhu adjugate.'] },
      { pic: row(mxh(Ki, { name: 'K⁻¹ = adj K ÷ 10' })), upto: 5, on: 4, vars: [dv('10', '24 − 14'), lv('K⁻¹', L2s('the inverse', 'inverse'), '[[0.6, −0.7], [−0.2, 0.4]]', L2s('every entry ÷ det', 'ovvoru entry ÷ det'), true)], cap: ['Step 4: <b>divide</b> every entry by det = 10.', 'Step 4: ovvoru entry-ayum det = 10-aal <b>divide</b> pannunga.'] },
      { pic: row(mxh(K, { name: 'K', rows: [0] }), op('×'), mxh(Ki, { name: 'K⁻¹', cols: [0] }), op('='), mxh(mm(K, Ki), { name: 'I', cell: [0, 0] })), upto: 6, on: 5, vars: [lv('(KK⁻¹)₁₁', L2s('row 1 of K · column 1 of K⁻¹', 'K row 1 · K⁻¹ column 1'), '1', '4(0.6) + 7(−0.2) = 2.4 − 1.4', true), lv('(KK⁻¹)₁₂', L2s('row 1 · column 2', 'row 1 · column 2'), '0', '4(−0.7) + 7(0.4) = −2.8 + 2.8')], cap: ['Check with the row-by-column rule: K K⁻¹ = <b>I</b> (1s on the diagonal, 0s elsewhere). Always do this check in the exam.', 'Row-by-column rule-aal check: K K⁻¹ = <b>I</b> (diagonal-la 1, matha idathula 0). Exam-la eppovum indha check pannunga.'] },
      { pic: row(mxh([[2, 4], [1, 2]], { name: L2s('singular', 'singular'), rows: [0, 1] })), upto: 7, on: 6, vars: [dv('0', '2·2 − 4·1 = 4 − 4', true)], cap: ['A matrix with det = 0 has <b>no inverse</b>: you cannot divide by 0. Here row 1 = 2 × row 2, so the matrix squashes the plane onto a line.', 'det = 0 matrix-ku <b>inverse illa</b>: 0-aal divide panna mudiyaadhu. Inga row 1 = 2 × row 2, so matrix plane-a oru line-aa nasukkudhu.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* code trace: matmul on 2 × 2 lists, one product at a time */
  codetrace(el){
    const code = MATMUL_PY.split('\n').concat(['', 'A = [[2, 1], [0, 3]]', 'B = [[1, 4], [2, 5]]', 'print(matmul(A, B))']).map(esc);
    const Cst = [[0, 0], [0, 0]], snaps = [];
    const pic = (i, j, k, maths, out) => `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center">${mxh(A2, { name: 'A', rows: i >= 0 ? [i] : [], cell: k >= 0 ? [i, k] : null, cellBg: BG.bad })}${op('×')}${mxh(B2, { name: 'B', cols: j >= 0 ? [j] : [], cell: k >= 0 ? [k, j] : null, cellBg: BG.bad })}${op('→')}${mxh(snaps.length ? snaps[snaps.length - 1] : Cst, { name: 'C', cell: i >= 0 && j >= 0 ? [i, j] : null })}</div><div class="lhead" style="margin-top:6px">${L2s('What this line means in maths', 'Indha line maths-la enna')}</div><div class="fbox">${maths}</div>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const base = [lv('m, n, p', L2s('rows of A, rows of B (= columns of A), columns of B', 'A rows, B rows (= A columns), B columns'), '2, 2, 2', 'len(A), len(B), len(B[0])')];
    const frames = [];
    const F = (on, i, j, k, maths, vars, cap, out) => { frames.push({ on, pic: pic(i, j, k, maths, out), vars, cap }); };
    F(0, -1, -1, -1, T(R`C = AB,\quad c_{ij} = \sum_k a_{ik}b_{kj}`), [], ['Define <code>matmul(A, B)</code>. Nothing runs until we call it.', '<code>matmul(A, B)</code> define pannrom. Call pannra varaikkum edhuvum run aagaadhu.']);
    F([9, 10], -1, -1, -1, T(R`A = \begin{bmatrix}2&1\\0&3\end{bmatrix},\ B = \begin{bmatrix}1&4\\2&5\end{bmatrix}`), [lv('A', L2s('first matrix (list of rows)', 'first matrix (rows list)'), '[[2, 1], [0, 3]]', L2s('written in the code', 'code-la ezhudhinadhu')), lv('B', L2s('second matrix', 'second matrix'), '[[1, 4], [2, 5]]', L2s('written in the code', 'code-la ezhudhinadhu'))], ['Make A and B as nested lists: each inner list is a row.', 'A, B-a nested lists-aa create pannrom: ovvoru ulla list-um oru row.']);
    F(11, -1, -1, -1, T(R`\text{call } \texttt{matmul(A, B)}`), [], ['Call <code>matmul(A, B)</code>: now the lines inside the function run.', '<code>matmul(A, B)</code> call pannrom: ippo function-kulla lines run aagum.']);
    F(1, -1, -1, -1, T(R`(2\times2)(2\times2) \Rightarrow m = 2,\ n = 2,\ p = 2`), [Object.assign({}, base[0], { hot: true })], ['<code>m, n, p</code> from the lengths: 2 rows in A, 2 rows in B, 2 columns in B.', 'Lengths-la irundhu <code>m, n, p</code>: A-la 2 rows, B-la 2 rows, B-la 2 columns.']);
    F(2, -1, -1, -1, T(R`C = \begin{bmatrix}0&0\\0&0\end{bmatrix}\ (m\times p)`), [base[0], lv('C', L2s('the answer, filled later', 'answer, appuram fill aagum'), '[[0, 0], [0, 0]]', L2s('m × p zeros, a new list per row', 'm × p zeros, row-ku pudhu list'), true)], ['Make C as m × p zeros. Each row is a <b>new</b> list (not [[0] * p] * m).', 'C-a m × p zeros-aa create pannrom. Ovvoru row-um <b>pudhu</b> list ([[0] * p] * m illa).']);
    [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([i, j]) => {
      for (let k = 0; k < 2; k++){
        const old = Cst[i][j], add = A2[i][k] * B2[k][j]; Cst[i][j] = old + add; snaps.push(Cst.map(r => r.slice()));
        const vars = [base[0], lv('i, j', L2s('the cell of C being filled', 'fill aagura C cell'), `${i}, ${j}`, L2s(`row ${i + 1}, column ${j + 1}`, `row ${i + 1}, column ${j + 1}`)), lv('k', L2s('position along the row of A / down the column of B', 'A row-la / B column-la position'), String(k), `range(${2})`), lv('A[i][k] · B[k][j]', L2s('one product', 'oru product'), String(add), `${A2[i][k]} × ${B2[k][j]}`), lv('C[i][j]', L2s('the running sum for this cell', 'indha cell-oda running sum'), String(Cst[i][j]), `${old} + ${add}`, true)];
        F(k === 0 ? [3, 4, 5, 6] : [5, 6], i, j, k, T(`c_{${i + 1}${j + 1}} = ${old} + ${A2[i][k]}\\cdot${B2[k][j]} = ${Cst[i][j]}`), vars,
          k === 0 ? [`i = ${i}, j = ${j}: fill C[${i}][${j}] with row ${i + 1} of A and column ${j + 1} of B. k = 0: add A[${i}][0]·B[0][${j}] = ${A2[i][0]}×${B2[0][j]} = ${add}, so C[${i}][${j}] = <b>${Cst[i][j]}</b>.`, `i = ${i}, j = ${j}: A row ${i + 1}, B column ${j + 1} vechu C[${i}][${j}] fill pannrom. k = 0: A[${i}][0]·B[0][${j}] = ${A2[i][0]}×${B2[0][j]} = ${add} add, so C[${i}][${j}] = <b>${Cst[i][j]}</b>.`]
            : [`k = 1: add A[${i}][1]·B[1][${j}] = ${A2[i][1]}×${B2[1][j]} = ${add}. C[${i}][${j}] = ${old} + ${add} = <b>${Cst[i][j]}</b>: this cell is finished.`, `k = 1: A[${i}][1]·B[1][${j}] = ${A2[i][1]}×${B2[1][j]} = ${add} add. C[${i}][${j}] = ${old} + ${add} = <b>${Cst[i][j]}</b>: indha cell mudinjudhu.`]);
      }
    });
    F(7, -1, -1, -1, T(R`AB = \begin{bmatrix}4&13\\6&15\end{bmatrix}`), [base[0], lv('C', L2s('the finished product', 'mudinja product'), '[[4, 13], [6, 15]]', L2s('8 multiplications = m·n·p', '8 multiplications = m·n·p'), true)], ['All four cells are done after m·n·p = 8 multiplications. <code>return C</code>.', 'm·n·p = 8 multiplications-ku appuram naalu cells-um mudinjudhu. <code>return C</code>.']);
    F(11, -1, -1, -1, T(R`AB = \begin{bmatrix}4&13\\6&15\end{bmatrix}`) + ' ' + L2s('(the same as the hand working; numpy: A @ B)', '(hand working-la vandha adhe; numpy: A @ B)'), [], ['<code>print</code> shows the result: the same as the hand working.', '<code>print</code> result-a kaattudhu: hand working-la vandha adhe.'], '[[4, 13], [6, 15]]');
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

LESSONS.push({
 num: 4, co: '—', k: 'K2', title: 'Matrices', sub: 'Read a dataset as a matrix; add, transpose, multiply and invert matrices by hand and with numpy; solve two equations; see y = W x + b',
 formulas: [
  ['Matrix, shape, element', R`A = [a_{ij}]_{m\times n}`, 'm rows, n columns; a_ij = row i, column j. Data matrix X: rows = examples, columns = features.'],
  ['Addition and scalar multiple', R`(A + B)_{ij} = a_{ij} + b_{ij},\quad (kA)_{ij} = k\,a_{ij}`, 'Addition only for the same shape.'],
  ['Transpose', R`(A^T)_{ij} = a_{ji},\quad (AB)^T = B^T A^T`, 'm × n becomes n × m.'],
  ['Matrix × vector', R`(Ax)_i = \sum_{j} a_{ij}x_j`, 'A dot product for every row; ŷ = Xw gives all predictions.'],
  ['Matrix product', R`(AB)_{ij} = \sum_{k=1}^{n} a_{ik}b_{kj},\quad (m\times n)(n\times p) = m\times p`, 'Row i of A · column j of B. AB ≠ BA in general.'],
  ['2 × 2 inverse', R`A^{-1} = \frac{1}{ad - bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}`, 'Exists only if det A = ad − bc ≠ 0. AA⁻¹ = I.'],
  ['Linear system', R`Ax = b \Rightarrow x = A^{-1}b`, 'In numpy: np.linalg.solve(A, b).'],
  ['Neural network layer', R`y = Wx + b`, 'W: one row per neuron. Batch: Y = XWᵀ + b.'],
 ],
 slides: SLIDES,
 mathlab: MATHLAB,
 examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT.concat([PROJECT]),
 bridge: BRIDGE, alerts: ALERTS,
 exam: EXAM,
 anims: ANIMS,
});
})();
