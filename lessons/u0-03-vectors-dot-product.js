/* Topic 3 · Vectors and the dot product (Unit 0 · Maths and Python foundations) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── maths helpers: JS versions of the formulas (used by the slides, the Maths lab and the animations) ── */
const sum = a => a.reduce((x, y) => x + y, 0);
const dot = (a, b) => sum(a.map((x, i) => x * b[i]));
const norm = a => Math.sqrt(dot(a, a));
const l1 = a => sum(a.map(Math.abs));
const dist = (a, b) => norm(a.map((x, i) => x - b[i]));
const cosv = (a, b) => { const n = norm(a) * norm(b); return n ? dot(a, b) / n : NaN; };
const degOf = c => Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
const rnd = (x, d) => { const r = Math.round(x * 10 ** d) / 10 ** d; return Object.is(r, -0) ? 0 : r; };
const nf = (x, d = 4) => String(rnd(x, d));                    // 0.96, 5, 16.2602 (no trailing zeros)
const f2 = x => rnd(x, 2).toFixed(2), f3 = x => rnd(x, 3).toFixed(3), f4 = x => rnd(x, 4).toFixed(4);
const pn = x => x < 0 ? `(${nf(x)})` : nf(x);                  // a negative number in brackets, for products
const vt = v => `(${v.map(x => nf(x)).join(',\\ ')})`;         // a vector as TeX
const vs = v => `(${v.map(x => nf(x)).join(', ')})`;           // a vector as plain text
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
/* equal-aspect view for MK.plot, so that right angles look right: plot area = (w − 74) × (h − 74) */
const EQ = (x0, x1, y0, w = 520, h = 400) => ({ x: [x0, x1], y: [y0, y0 + (h - 74) * (x1 - x0) / (w - 74)], w, h });
/* an arrow = shaft + two short head segments (MK.plot has no arrowheads) */
const arrow = (x1, y1, x2, y2, color, o = {}) => {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1e-9) return [];
  const a = Math.atan2(y2 - y1, x2 - x1), h = Math.min(o.head || 0.32, L * 0.4), w = o.width || 3;
  return [{ x1, y1, x2, y2, color, width: w, dash: o.dash },
    { x1: x2, y1: y2, x2: x2 - h * Math.cos(a - 0.45), y2: y2 - h * Math.sin(a - 0.45), color, width: w },
    { x1: x2, y1: y2, x2: x2 - h * Math.cos(a + 0.45), y2: y2 - h * Math.sin(a + 0.45), color, width: w }];
};
const C = { a: '#2e44b8', b: '#6d4bc2', s: '#0f766e', p: '#d97706', r: '#c9403a', g: '#667085' };
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;

/* ── data used in many places ── */
const Q = [2, 1, 3], P = [60, 150, 25], ITEMS = [['Rice (kg)', 'Arisi (kg)'], ['Oil (litre)', 'Ennai (litre)'], ['Milk (packet)', 'Paal (packet)']];
const PRIYA = [4, 0, 3], MOVIES = [['Movie X', [3, 0, 4]], ['Movie Y', [0, 4, 3]], ['Movie Z', [0, 5, 0]]];
const BILL_TABLE = en => `<table class="t"><tr><th>${en ? 'Item' : 'Porul'}</th><th>${en ? 'Quantity' : 'Alavu'} q</th><th>${en ? 'Price per unit' : 'Oru unit vilai'} p (₹)</th><th>q × p</th></tr>${ITEMS.map((it, i) => `<tr><td>${it[en ? 0 : 1]}</td><td>${Q[i]}</td><td>${P[i]}</td><td>${Q[i] * P[i]}</td></tr>`).join('')}<tr><td colspan="3"><b>${en ? 'Total = q · p' : 'Mottham = q · p'}</b></td><td><b>${dot(Q, P)}</b></td></tr></table>`;
const MOVIE_TABLE = en => `<table class="t"><tr><th></th><th>action</th><th>comedy</th><th>romance</th><th>${en ? 'cosine similarity with Priya' : 'Priya-oda cosine similarity'}</th></tr><tr><td><b>Priya</b></td>${PRIYA.map(x => `<td>${x}</td>`).join('')}<td>—</td></tr>${MOVIES.map(([n, v]) => `<tr><td>${n}</td>${v.map(x => `<td>${x}</td>`).join('')}<td><b style="color:${cosv(PRIYA, v) > 0.7 ? 'var(--acc)' : 'var(--red)'}">${nf(cosv(PRIYA, v), 2)}</b></td></tr>`).join('')}</table>`;

/* ── Python shared by the animation, examples and tasks (no backslashes inside, so it is safe in a JS template) ── */
const PY_COS = `import math

def cosine(a, b):
    d = 0
    for i in range(len(a)):
        d = d + a[i] * b[i]
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    return d / (na * nb)

priya = [4, 0, 3]
movie = [3, 0, 4]
print(round(cosine(priya, movie), 2))`;

/* ---------- Real life first: the shop bill and the movie app ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? A shop bill and a movie app', b: `
    <p class="big">Kumar runs a small provision store in Madurai. Meena buys <b>2 kg rice</b>, <b>1 litre oil</b> and <b>3 milk packets</b>. How does the billing machine find the total?</p>
    ${BILL_TABLE(true)}
    <p>Write the quantities as one list ${T(R`\mathbf{q} = (2, 1, 3)`)} and the prices as another list ${T(R`\mathbf{p} = (60, 150, 25)`)}. The bill is <b>"multiply the matching numbers, then add"</b>: ${T(R`2(60) + 1(150) + 3(25) = 345`)}. In maths this is called the <b>dot product</b> ${T(R`\mathbf{q}\cdot\mathbf{p}`)}.</p>
    <p class="big" style="margin-top:14px">That evening Priya opens a movie app. She has rated how much she likes <b>action, comedy, romance</b>: ${T(R`(4, 0, 3)`)}. Every movie also has a score for the same three things. Which movie should the app suggest?</p>
    ${MOVIE_TABLE(true)}
    <p>The app measures how much two lists <b>point the same way</b> (the <b>cosine similarity</b>, built from the dot product). Movie X is closest to her taste (0.96), so the app suggests Movie X. Movie Z (pure comedy) has nothing in common with her (0).</p>
    <div class="remember"><b>The big idea:</b> a list of numbers is a <b>vector</b>. A customer, a student, a house, a photo, a sentence: in ML everything becomes a vector, and "multiply matching numbers and add" (the dot product) is the most used calculation in all of machine learning.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>🛒 <b>Billing</b>: quantities · prices</div><div>🎬 <b>Recommendations</b>: your taste vs every movie or song</div><div>🔍 <b>Search engines</b>: your question and every page as vectors</div><div>📱 <b>Face unlock</b>: the new face vector is compared with the saved one</div><div>🧠 <b>Neural networks</b>: every neuron computes w · x + b</div></div>`,
  tb: `
    <p class="big">Kumar Madurai-la oru chinna provision store vechirukkaar. Meena <b>2 kg arisi</b>, <b>1 litre ennai</b>, <b>3 paal packet</b> vaangaraanga. Billing machine mottham evlo nu epdi kandupidikkudhu?</p>
    ${BILL_TABLE(false)}
    <p>Alavugala oru list-aa ${T(R`\mathbf{q} = (2, 1, 3)`)}, vilaigala innoru list-aa ${T(R`\mathbf{p} = (60, 150, 25)`)} ezhudhunga. Bill = <b>"matching numbers-a multiply pannu, appuram add pannu"</b>: ${T(R`2(60) + 1(150) + 3(25) = 345`)}. Maths-la idhukku peru <b>dot product</b> ${T(R`\mathbf{q}\cdot\mathbf{p}`)}.</p>
    <p class="big" style="margin-top:14px">Andha saayangaalam Priya oru movie app open pannaanga. <b>Action, comedy, romance</b> evlo pidikkum nu rate pannirukaanga: ${T(R`(4, 0, 3)`)}. Ovvoru movie-kkum adhe moonu vishayathukku score irukku. App endha movie-a suggest pannanum?</p>
    ${MOVIE_TABLE(false)}
    <p>Rendu lists evlo <b>ore direction-la point pannudhu</b> nu app measure pannum (<b>cosine similarity</b>, dot product-la irundhu varudhu). Movie X dhaan avanga taste-ku romba kitta (0.96), so app Movie X-a suggest pannum. Movie Z (verum comedy)-kkum avangalukkum onnum common illa (0).</p>
    <div class="remember"><b>Periya idea:</b> numbers-oda list = <b>vector</b>. Customer, student, veedu, photo, sentence: ML-la ellame vector aagum. "Matching numbers-a multiply panni add pannu" (dot product) dhaan machine learning-la adhigama use aagura calculation.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>🛒 <b>Billing</b>: alavu · vilai</div><div>🎬 <b>Recommendations</b>: unga taste vs ovvoru movie / song</div><div>🔍 <b>Search engines</b>: unga question-um ovvoru page-um vectors-aa</div><div>📱 <b>Face unlock</b>: pudhu face vector-a save panna vector-oda compare pannum</div><div>🧠 <b>Neural networks</b>: ovvoru neuron-um w · x + b kandupidikkum</div></div>`,
  help: { say: 'Two lists of the same length, matched item by item. Multiply each pair and add: that one number is the dot product. The same multiply-and-add, divided by the two lengths, tells how similar two tastes are.',
    steps: [['Multiply each quantity by its price.', R`2 \times 60 = 120,\quad 1 \times 150 = 150,\quad 3 \times 25 = 75`], ['Add the three products: the bill.', R`\mathbf{q}\cdot\mathbf{p} = 120 + 150 + 75 = 345`], ['Priya and Movie X: dot product, then divide by the two lengths (both are 5).', R`\cos\theta = \frac{4(3) + 0(0) + 3(4)}{5 \times 5} = \frac{24}{25} = 0.96`], ['Movie Y and Movie Z the same way.', R`\frac{9}{25} = 0.36,\qquad \frac{0}{25} = 0`]],
    answer: 'Bill = q · p = ₹345. Movie X has the highest cosine similarity (0.96), so it is suggested.',
    tg: { say: 'Ore length irukura rendu lists, item by item match aagudhu. Ovvoru jodiyayum multiply panni add pannunga: andha oru number dhaan dot product. Adhe multiply-and-add-a rendu lengths-aal divide panna, rendu taste evlo similar nu theriyum.',
      steps: ['Ovvoru alavaiyum adhoda vilaiyaal multiply pannunga.', 'Moonu products-ayum add pannunga: adhu dhaan bill.', 'Priya-um Movie X-um: dot product, appuram rendu lengths-aal divide (rendum 5).', 'Movie Y, Movie Z-um adhe maadhiri.'],
      answer: 'Bill = q · p = ₹345. Movie X-ku dhaan periya cosine similarity (0.96), so adhu suggest aagum.' } },
  check: { q: 'Meena comes back and buys 1 kg rice and 2 litres oil only (prices ₹60 and ₹150). What is q · p?', opts: ['₹360', '₹210', '₹420'], ans: 0,
    why: 'q = (1, 2), p = (60, 150): 1 × 60 + 2 × 150 = 60 + 300 = 360. Each quantity is multiplied by its own price.', hint: 'Multiply 1 by 60 and 2 by 150, then add.',
    tg: { q: 'Meena thirumba vandhu 1 kg arisi, 2 litre ennai mattum vaangaraanga (vilai ₹60, ₹150). q · p evlo?', why: 'q = (1, 2), p = (60, 150): 1 × 60 + 2 × 150 = 60 + 300 = 360. Ovvoru alavum adhoda sondha vilaiyaal multiply aagudhu.', hint: '1-a 60-aal, 2-a 150-aal multiply panni add pannunga.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#0f766e', R`\mathbf{a} = (a_1, a_2, \dots, a_n)`, 'a = np.array([3, 4])', 'a vector: an ordered list of n numbers', 'vector: n numbers-oda order-aana list'],
  ['#2e44b8', R`\mathbf{a} + \mathbf{b} = (a_1 + b_1, \dots)`, 'a + b', 'element-wise addition (works for arrays, not lists)', 'element-wise addition (arrays-ku mattum, lists-ku illa)'],
  ['#6d4bc2', R`c\,\mathbf{a} = (c a_1, \dots)`, '2 * a', 'scalar multiplication: the 2 is broadcast to every entry', 'scalar multiplication: 2 ovvoru entry-kkum broadcast aagum'],
  ['#d97706', R`\mathbf{a}\cdot\mathbf{b} = \sum_i a_i b_i`, 'np.dot(a, b)   or   a @ b', 'dot product: multiply matching entries and add', 'dot product: matching entries multiply panni add'],
  ['#d97706', R`\sum_{i=1}^{n} a_i b_i`, 'for i in range(len(a)): d = d + a[i] * b[i]', 'the same dot product, written as a loop', 'adhe dot product, loop-aa ezhudhunadhu'],
  ['#c9403a', R`\|\mathbf{a}\|_2 = \sqrt{\textstyle\sum_i a_i^2}`, 'np.linalg.norm(a)', 'length (L2 norm, Pythagoras)', 'length (L2 norm, Pythagoras)'],
  ['#c9403a', R`\|\mathbf{a}\|_1 = \textstyle\sum_i |a_i|`, 'np.linalg.norm(a, 1)', 'L1 norm: add the absolute values', 'L1 norm: absolute values-a add'],
  ['#0f766e', R`\hat{\mathbf{a}} = \mathbf{a} / \|\mathbf{a}\|`, 'a / np.linalg.norm(a)', 'unit vector: same direction, length 1', 'unit vector: adhe direction, length 1'],
  ['#2e44b8', R`d(\mathbf{p}, \mathbf{q}) = \|\mathbf{p} - \mathbf{q}\|`, 'np.linalg.norm(p - q)', 'Euclidean distance between two points', 'rendu points-ku naduvula Euclidean distance'],
  ['#6d4bc2', R`\cos\theta = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{a}\|\,\|\mathbf{b}\|}`, 'a @ b / (np.linalg.norm(a) * np.linalg.norm(b))', 'cosine similarity: dot product ÷ both lengths', 'cosine similarity: dot product ÷ rendu lengths'],
  ['#d97706', R`\theta = \cos^{-1}(\cos\theta)`, 'np.degrees(np.arccos(c))', 'the angle, turned from radians into degrees', 'angle, radians-la irundhu degrees-aa'],
  ['#0f766e', R`z = \mathbf{w}\cdot\mathbf{x} + b`, 'z = w @ x + b', 'the weighted sum inside a neuron / linear model', 'neuron / linear model-kulla weighted sum'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every vector formula is one short line of NumPy', b: `
    <p>${L2s('Before we trace the code, match each formula with the Python that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru formula-vaiyum adha pannura Python-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s(`<b>How to turn a vector formula into code:</b> a vector becomes <code>np.array([...])</code>; "for every i" disappears because NumPy works on all entries at once; ${T(R`\sum a_i b_i`)} becomes <code>a @ b</code>; ${T(R`\|\cdot\|`)} becomes <code>np.linalg.norm</code>. With plain lists you must write the loop yourself.`, `<b>Vector formula-va code-aa maatha:</b> vector → <code>np.array([...])</code>; "ovvoru i-kkum" kaanaama poidum, yenna NumPy ella entries-layum ore neraththula work pannum; ${T(R`\sum a_i b_i`)} → <code>a @ b</code>; ${T(R`\|\cdot\|`)} → <code>np.linalg.norm</code>. Plain lists-na loop-a neengale ezhudhanum.`)}</div>`,
  help: { say: 'Every formula of this topic has a one-line NumPy version. The loop version does exactly the same work, one entry at a time.',
    formula: [[R`\mathbf{a}\cdot\mathbf{b} = \sum_{i=1}^{n} a_i b_i = \|\mathbf{a}\|\,\|\mathbf{b}\|\cos\theta`, L2s('the two faces of the dot product', 'dot product-oda rendu mugam')]],
    steps: [['A vector is an array.', R`\mathbf{a} = (3, 4) \;\to\; \texttt{np.array([3, 4])}`], ['The sum over i is a loop, or one @.', R`\sum_i a_i b_i \;\to\; \texttt{a @ b} = 24`], ['The length uses the dot product of a with itself.', R`\|\mathbf{a}\| = \sqrt{\mathbf{a}\cdot\mathbf{a}} = \sqrt{25} = 5`], ['Cosine = dot ÷ lengths.', R`\frac{24}{5 \times 5} = 0.96`]],
    answer: 'array → @ → norm → divide: four lines give the dot product, lengths and the cosine.',
    tg: { say: 'Indha topic-oda ovvoru formula-kkum oru line NumPy version irukku. Loop version-um sariyaa adhe vela pannum, oru oru entry-aa.',
      steps: ['Vector = array.', 'Sum over i = loop, illa oru @.', 'Length = a-oda a-kooda dot product-oda square root.', 'Cosine = dot ÷ lengths.'],
      answer: 'array → @ → norm → divide: naalu lines-la dot product, lengths, cosine ellam varum.' } },
  check: { q: 'a is a NumPy array. Which line gives its length |a|?', opts: ['<code>len(a)</code>', '<code>np.linalg.norm(a)</code>', '<code>sum(a)</code>'], ans: 1,
    why: 'len(a) counts the entries (the dimension), sum(a) adds them. The length is the square root of the sum of squares: np.linalg.norm(a).', hint: 'Length means Pythagoras, not "how many numbers".',
    tg: { q: 'a oru NumPy array. Endha line adhoda length |a| kudukkum?', why: 'len(a) entries-a ennum (dimension), sum(a) add pannum. Length = squares sum-oda square root: np.linalg.norm(a).', hint: 'Length na Pythagoras, "evlo numbers" illa.' } } };

/* ---------- the slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'The words', t: 'The new words of this topic', b: `
    <p class="big">In this topic we learn to treat a <b>list of numbers</b> as one object, draw it as an <b>arrow</b>, measure its <b>length</b>, and compare two lists with the <b>dot product</b>.</p>
    <p style="margin:12px 0 4px"><b>Words we use</b> (each one is explained again, with a picture, before we use it):</p>
    <div class="glossary">
      <div><b>Scalar</b>A single number: 32 °C, ₹60, 7 marks.</div>
      <div><b>Vector</b>An ordered list of numbers, e.g. (3, 4). Also drawn as an arrow.</div>
      <div><b>Component</b>One number inside a vector. In (3, 4) the 1st component is 3.</div>
      <div><b>Dimension</b>How many components the vector has. (3, 4) is 2-dimensional.</div>
      <div><b>Feature vector</b>One row of data (one student, one house) written as a vector.</div>
      <div><b>Norm (length)</b>How long the arrow is. L2 uses Pythagoras; L1 adds the absolute values.</div>
      <div><b>Unit vector</b>A vector of length 1: only the direction is kept.</div>
      <div><b>Distance</b>The length of the gap p − q between two points.</div>
      <div><b>Dot product</b>Multiply the matching components and add: one number.</div>
      <div><b>Cosine similarity</b>cos of the angle between two vectors: 1 same way, 0 at right angles, −1 opposite.</div>
      <div><b>Orthogonal</b>Perpendicular (at 90°): the dot product is 0.</div>
      <div><b>Projection</b>The "shadow" of one vector on the direction of another.</div>
      <div><b>Weighted sum</b>w · x + b: the calculation inside a neuron or a linear model.</div>
    </div>
    <div class="remember"><b>Our goal:</b> do every calculation by hand (as in the exam), see what it means as a picture, and write it in Python, first with lists and loops, then with NumPy in one line.</div>`,
    tb: `
    <p class="big">Indha topic-la oru <b>numbers list</b>-a oru object-aa paakka kathukkuvom: adha <b>arrow</b>-aa varaivom, adhoda <b>length</b> measure pannuvom, rendu lists-a <b>dot product</b>-aal compare pannuvom.</p>
    <p style="margin:12px 0 4px"><b>Use panra words</b> (ovvonnaiyum use panradhukku munnaadi picture-oda thirumba explain pannuvom):</p>
    <div class="glossary">
      <div><b>Scalar</b>Oru thani number: 32 °C, ₹60, 7 marks.</div>
      <div><b>Vector</b>Order-aana numbers list, udhaaranam (3, 4). Arrow-aavum varaiyalaam.</div>
      <div><b>Component</b>Vector-kulla irukura oru number. (3, 4)-la 1st component 3.</div>
      <div><b>Dimension</b>Vector-la evlo components irukku. (3, 4) 2-dimensional.</div>
      <div><b>Feature vector</b>Data-oda oru row (oru student, oru veedu) vector-aa ezhudhunadhu.</div>
      <div><b>Norm (length)</b>Arrow evlo neelam. L2 Pythagoras use pannum; L1 absolute values-a add pannum.</div>
      <div><b>Unit vector</b>Length 1 irukura vector: direction mattum vechukkum.</div>
      <div><b>Distance</b>Rendu points naduvula irukura gap p − q-oda length.</div>
      <div><b>Dot product</b>Matching components-a multiply panni add: oru number.</div>
      <div><b>Cosine similarity</b>Rendu vectors naduvula irukura angle-oda cos: 1 ore direction, 0 right angle, −1 opposite.</div>
      <div><b>Orthogonal</b>Perpendicular (90°): dot product 0.</div>
      <div><b>Projection</b>Oru vector innoru vector direction-la podura "nizhal" (shadow).</div>
      <div><b>Weighted sum</b>w · x + b: neuron / linear model-kulla nadakkura calculation.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> ovvoru calculation-ayum kaila pannanum (exam maadhiri), adhu picture-aa enna artham nu paakkanum, Python-la ezhudhanum: modhalla lists, loops-oda, appuram NumPy-la oru line-la.</div>`,
    help: { say: 'Everything in this topic is built from two ideas: a vector is a list of numbers (and an arrow), and the dot product multiplies matching numbers and adds them. Length, angle, distance, projection and the neuron all come from these two.',
      words: [['Scalar', L2s('a single number (size only)', 'oru thani number (alavu mattum)')], ['Vector', L2s('an ordered list of numbers; size and direction', 'order-aana numbers list; alavu + direction')], ['Dot product', L2s('multiply matching components and add', 'matching components multiply panni add')]],
      steps: [['A vector.', R`\mathbf{a} = (3, 4)`], ['Its length (Pythagoras).', R`\|\mathbf{a}\| = \sqrt{3^2 + 4^2} = 5`], ['A dot product.', R`(3, 4)\cdot(4, 3) = 12 + 12 = 24`], ['The angle from the dot product.', R`\cos\theta = \tfrac{24}{5 \times 5} = 0.96`]],
      answer: 'Vector → length → dot product → angle: each new idea uses the one before.',
      tg: { say: 'Indha topic mottham rendu ideas-la irundhu varudhu: vector = numbers list (arrow-um), dot product = matching numbers multiply panni add. Length, angle, distance, projection, neuron ellam indha rendula irundhu dhaan.',
        steps: ['Oru vector.', 'Adhoda length (Pythagoras).', 'Oru dot product.', 'Dot product-la irundhu angle.'],
        answer: 'Vector → length → dot product → angle: ovvoru pudhu idea-vum munnaadi irukuradha use pannum.' } },
    check: { q: 'Which of these is a vector?', opts: [['Today\'s temperature, 32 °C', 'Innaikku temperature, 32 °C'], ['One student\'s marks in 5 subjects', 'Oru student-oda 5 subjects marks'], ['The number 7', 'Number 7']], ans: 1,
      why: 'A vector is an ordered list of numbers. Five marks in a fixed subject order make a 5-dimensional vector. A single number is a scalar.', hint: 'Look for the answer that is a list, not one number.',
      tg: { q: 'Idhula edhu vector?', why: 'Vector = order-aana numbers list. Fixed subject order-la 5 marks = 5-dimensional vector. Oru thani number scalar.', hint: 'Oru number illa, list-aa irukuradha paarunga.' } } },

  { k: 'New word', real: true, t: 'Scalar and vector: a list of numbers, and an arrow', b: `
    ${wordBox('Vector', 'A <b>scalar</b> is one number (only a size). A <b>vector</b> is an <b>ordered list</b> of numbers. In 2-D or 3-D we draw it as an <b>arrow</b>: the numbers say how far to go along each axis.', `${T(R`\mathbf{v} = (v_1, v_2, \dots, v_n) \in \mathbb{R}^n`)}. Each ${T('v_i')} is a <b>component</b>; ${T('n')} is the <b>dimension</b>. ${T(R`\mathbf{v} = (3, 4)`)}: 3 right, 4 up.`, `Every example the model sees is a vector of features ${T(R`\mathbf{x}`)}; the model's weights ${T(R`\mathbf{w}`)} are a vector too.`, { plain: '<b>Scalar</b> = oru number (alavu mattum). <b>Vector</b> = <b>order-aana</b> numbers list. 2-D, 3-D-la adha <b>arrow</b>-aa varaivom: ovvoru axis-layum evlo dhooram poganum nu numbers sollum.', ml: 'Model paakkura ovvoru example-um features-oda vector x; model-oda weights w-um oru vector.' })}
    <p>${L2s(`Order matters: ${T(R`(3, 4) \ne (4, 3)`)}. The first goes 3 right and 4 up; the second goes 4 right and 3 up. Same numbers, different arrows.`, `Order mukkiyam: ${T(R`(3, 4) \ne (4, 3)`)}. Modhal onnu 3 right, 4 up pogum; rendaavadhu 4 right, 3 up. Ore numbers, vera arrows.`)}</p>
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the arrow being built. <b>Left:</b> the working, the lit line is the current step. <b>Right:</b> every value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> arrow build aagudhu. <b>Left:</b> working, light aana line ippo nadakkura step. <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.')}</p>
    <div class="anim" data-anim="arrow"></div>`,
    help: { say: 'A vector is just numbers in a fixed order. The same numbers can be pictured as an arrow from the origin: the first number moves you along x, the second along y.',
      words: [['Component', L2s('one number of the vector', 'vector-oda oru number')], ['Dimension', L2s('how many components', 'evlo components')], ['Origin', L2s('the point (0, 0) where the arrow starts', 'arrow start aagura (0, 0) point')]],
      symbols: [[T(R`\mathbf{v}`), L2s('a vector (bold letter, or an arrow on top)', 'oru vector (bold letter, illa mela arrow)'), '(3, 4)'], [T('v_1'), L2s('the first component', 'first component'), '3'], [T('n'), L2s('the dimension', 'dimension'), '2'], [T(R`\mathbb{R}^n`), L2s('all lists of n real numbers', 'n real numbers irukura ella lists'), T(R`\mathbb{R}^2`)]],
      steps: [['Write the vector.', R`\mathbf{v} = (3, 4)`], ['Components and dimension.', R`v_1 = 3,\ v_2 = 4,\ n = 2`], ['As an arrow: start at the origin, go 3 along x, then 4 along y.', R`(0, 0) \to (3, 0) \to (3, 4)`], ['The arrow is the slanted side of a right triangle with sides 3 and 4 (its length comes on slide 6).', R`\sqrt{3^2 + 4^2} = 5`]],
      answer: 'v = (3, 4) is a 2-dimensional vector: the arrow from (0, 0) to (3, 4), length 5.',
      tg: { say: 'Vector na fixed order-la irukura numbers dhaan. Adhe numbers-a origin-la irundhu oru arrow-aa paakkalaam: first number x-la nagatthum, second number y-la.',
        steps: ['Vector-a ezhudhunga.', 'Components, dimension.', 'Arrow-aa: origin-la start, x-la 3, appuram y-la 4.', 'Arrow = 3, 4 sides irukura right triangle-oda saivaana side (length slide 6-la varum).'],
        answer: 'v = (3, 4) oru 2-dimensional vector: (0, 0)-la irundhu (3, 4) varaikkum arrow, length 5.' } },
    check: { q: 'v = (5, −2, 0, 7). What is its dimension, and what is its 2nd component?', opts: [['dimension 4, 2nd component −2', 'dimension 4, 2nd component −2'], ['dimension 3, 2nd component 5', 'dimension 3, 2nd component 5'], ['dimension 4, 2nd component 5', 'dimension 4, 2nd component 5']], ans: 0,
      why: 'There are 4 numbers, so n = 4 (the 0 also counts). Counting from the left, the 2nd number is −2.', hint: 'Count every number, including 0. Then read the second one from the left.',
      tg: { q: 'v = (5, −2, 0, 7). Adhoda dimension enna, 2nd component enna?', why: '4 numbers irukku, so n = 4 (0-um count aagum). Left-la irundhu ennuna 2nd number −2.', hint: '0 uttpada ella numbers-ayum ennunga. Appuram left-la irundhu rendaavadhu.' } } },

  { k: 'New word', t: 'A row of data is a feature vector', b: `
    <p class="big">A data table is a stack of vectors: <b>each row is one vector</b>, and each column is one <b>feature</b>.</p>
    <table class="t"><tr><th>Student</th><th>Maths</th><th>Physics</th><th>Chemistry</th><th>Attendance</th><th>as a vector</th></tr>
      <tr><td>Anitha</td><td>85</td><td>72</td><td>90</td><td>0.92</td><td>${T(R`(85, 72, 90, 0.92)`)}</td></tr>
      <tr><td>Bala</td><td>60</td><td>78</td><td>65</td><td>0.80</td><td>${T(R`(60, 78, 65, 0.80)`)}</td></tr></table>
    <table class="t"><tr><th>House in Coimbatore</th><th>Area (sq ft)</th><th>Bedrooms</th><th>Age (years)</th><th>km to bus stand</th><th>as a vector</th></tr>
      <tr><td>H1</td><td>1200</td><td>3</td><td>10</td><td>1.5</td><td>${T(R`(1200, 3, 10, 1.5)`)}</td></tr>
      <tr><td>H2</td><td>800</td><td>2</td><td>4</td><td>3.0</td><td>${T(R`(800, 2, 4, 3.0)`)}</td></tr></table>
    ${wordBox('Feature vector', 'One example (one student, one house) written as a list of its measurements, always in the <b>same order</b>.', `${T(R`\mathbf{x} = (x_1, x_2, \dots, x_n)`)}, ${T('x_j')} = value of feature ${T('j')}. A dataset of ${T('m')} examples is ${T('m')} vectors = a table (matrix) with ${T('m')} rows and ${T('n')} columns.`, 'Models never see "Anitha" or "H1"; they see the feature vector. Similar rows = vectors that are close together or point the same way.', { plain: 'Oru example (oru student, oru veedu)-a adhoda measurements list-aa ezhudhuradhu, eppovum <b>ore order</b>-la.', ml: 'Model "Anitha" illa "H1"-a paakkaadhu; feature vector-a dhaan paakkum. Similar rows = kitta irukura illa ore direction-la point pannura vectors.' })}
    <div class="remember"><b>Two rules:</b> (1) every row uses the <b>same feature order</b>, otherwise matching components mean different things; (2) features have <b>different units</b> (sq ft vs bedrooms), so later we often <b>scale</b> them before measuring distances.</div>`,
    tb: `
    <p class="big">Data table = vectors adukki vechadhu: <b>ovvoru row-um oru vector</b>, ovvoru column-um oru <b>feature</b>.</p>
    <table class="t"><tr><th>Student</th><th>Maths</th><th>Physics</th><th>Chemistry</th><th>Attendance</th><th>vector-aa</th></tr>
      <tr><td>Anitha</td><td>85</td><td>72</td><td>90</td><td>0.92</td><td>${T(R`(85, 72, 90, 0.92)`)}</td></tr>
      <tr><td>Bala</td><td>60</td><td>78</td><td>65</td><td>0.80</td><td>${T(R`(60, 78, 65, 0.80)`)}</td></tr></table>
    <table class="t"><tr><th>Coimbatore veedu</th><th>Area (sq ft)</th><th>Bedrooms</th><th>Vayasu (years)</th><th>Bus stand-ku km</th><th>vector-aa</th></tr>
      <tr><td>H1</td><td>1200</td><td>3</td><td>10</td><td>1.5</td><td>${T(R`(1200, 3, 10, 1.5)`)}</td></tr>
      <tr><td>H2</td><td>800</td><td>2</td><td>4</td><td>3.0</td><td>${T(R`(800, 2, 4, 3.0)`)}</td></tr></table>
    <div class="word"><div class="wh">Pudhu word</div><div class="ww">Feature vector</div><table><tr><td>🙂 Easy-aa</td><td>Oru example (oru student, oru veedu)-a adhoda measurements list-aa ezhudhuradhu, eppovum <b>ore order</b>-la.</td></tr><tr><td>∑ Maths-la</td><td>${T(R`\mathbf{x} = (x_1, x_2, \dots, x_n)`)}, ${T('x_j')} = feature ${T('j')}-oda value. ${T('m')} examples irukura dataset = ${T('m')} vectors = ${T('m')} rows, ${T('n')} columns irukura table (matrix).</td></tr><tr><td>🤖 ML-la</td><td>Model "Anitha" illa "H1"-a paakkaadhu; feature vector-a dhaan paakkum. Similar rows = kitta irukura illa ore direction-la point pannura vectors.</td></tr></table></div>
    <div class="remember"><b>Rendu rules:</b> (1) ovvoru row-um <b>ore feature order</b> use pannanum, illaatti matching components vera vera artham aagidum; (2) features-ku <b>vera vera units</b> (sq ft vs bedrooms), so distance measure panradhukku munnaadi adikkadi <b>scale</b> pannuvom.</div>`,
    help: { say: 'Turning a row into a vector is just writing its numbers in the column order. The column order must be the same for every row.',
      words: [['Feature', L2s('one measured property, one column', 'oru measure panna property, oru column')], ['Example (sample)', L2s('one row of the table', 'table-oda oru row')], ['Matrix', L2s('a table of numbers: rows × columns', 'numbers table: rows × columns')]],
      steps: [['Anitha as a vector (Maths, Physics, Chemistry, Attendance).', R`\mathbf{x}_{A} = (85, 72, 90, 0.92)`], ['Dimension = number of features.', R`n = 4`], ['The two students together form a 2 × 4 table.', R`X = \begin{bmatrix} 85 & 72 & 90 & 0.92 \\ 60 & 78 & 65 & 0.80 \end{bmatrix}`], ['Mixing the order breaks the meaning: area would be compared with bedrooms.', R`(1200, 3, \dots) \text{ vs } (3, 1200, \dots)`]],
      answer: 'Each row = one feature vector in the column order; m rows of n features = an m × n matrix.',
      tg: { say: 'Oru row-a vector-aa maathuradhu = adhoda numbers-a column order-la ezhudhuradhu dhaan. Column order ella row-kkum ore maadhiri irukkanum.',
        steps: ['Anitha vector-aa (Maths, Physics, Chemistry, Attendance).', 'Dimension = features ennikkai.', 'Rendu students serndhu 2 × 4 table.', 'Order-a maathuna artham udanjidum: area-va bedrooms-oda compare pannuvom.'],
        answer: 'Ovvoru row = column order-la oru feature vector; n features-oda m rows = m × n matrix.' } },
    check: { q: 'Two houses are stored as (1200, 3, 10) and (3, 1500, 5). What is wrong?', opts: [['Nothing, both are vectors', 'Onnum illa, rendum vectors'], ['The feature order is different, so the components do not match', 'Feature order vera, so components match aagala'], ['A vector cannot have 3 components', 'Vector-ku 3 components irukka koodaadhu']], ans: 1,
      why: 'In the first, area comes first; in the second, bedrooms come first. Matching positions must hold the same feature, or every comparison is meaningless.', hint: 'Which number is the area in each list?',
      tg: { q: 'Rendu veedugal (1200, 3, 10), (3, 1500, 5)-nu store aagirukku. Enna thappu?', why: 'Modhal list-la area first; rendaavadhula bedrooms first. Ore position-la ore feature irukkanum, illaatti ella comparison-um artham illaama poidum.', hint: 'Ovvoru list-layum area endha number?' } } },

  { k: 'New word', real: true, t: 'Adding vectors and multiplying by a number', b: `
    ${wordBox('Vector addition and scalar multiplication', `<b>Add</b> two vectors: add the matching components. <b>Multiply</b> by a number: multiply every component. As arrows: addition = walk ${T(R`\mathbf{a}`)}, then walk ${T(R`\mathbf{b}`)} (tip to tail); multiplying by 2 doubles the length, by −1 turns the arrow around.`, `${T(R`\mathbf{a} + \mathbf{b} = (a_1 + b_1,\ a_2 + b_2)`)}, ${T(R`c\,\mathbf{a} = (c\,a_1,\ c\,a_2)`)}. Example: ${T(R`(3, 1) + (1, 2) = (4, 3)`)}, ${T(R`2(3, 1) = (6, 2)`)}.`, `The average of two students is ${T(R`\tfrac12(\mathbf{a} + \mathbf{b})`)}; training a model moves the weights by a scaled vector: ${T(R`\mathbf{w} - \eta\,\mathbf{g}`)} (Units IV and V).`, { plain: 'Rendu vectors-a <b>add</b> panna: matching components-a add pannunga. Oru number-aal <b>multiply</b> panna: ovvoru component-ayum multiply pannunga. Arrows-aa: addition = a nadandhu, appuram b nadakkuradhu (tip to tail); 2-aal multiply panna length double, −1-aal multiply panna arrow thirumbidum.', ml: 'Rendu students-oda average ½(a + b); model train pannum bodhu weights oru scaled vector-aal nagarum: w − η g (Units IV, V).' })}
    <p class="stepinfo" style="margin:10px 0">${L2s(`Press <b>Play</b>: first we add ${T(R`\mathbf{a} = (3, 1)`)} and ${T(R`\mathbf{b} = (1, 2)`)} tip to tail, then we stretch and flip ${T(R`\mathbf{a}`)}.`,'<b>Play</b> press pannunga: modhalla a = (3, 1), b = (1, 2)-a tip to tail add pannrom, appuram a-va stretch panni flip pannrom.')}</p>
    <div class="anim" data-anim="addscale"></div>`,
    help: { say: 'Both operations work component by component. Geometrically, a + b is the diagonal of the parallelogram made by a and b; c·a stays on the same line as a.',
      formula: [[R`\mathbf{a} + \mathbf{b} = (a_1 + b_1, \dots, a_n + b_n)`, L2s('add matching components', 'matching components add')], [R`c\,\mathbf{a} = (c\,a_1, \dots, c\,a_n)`, L2s('multiply every component by c', 'ovvoru component-ayum c-aal multiply')]],
      steps: [['Add.', R`(3, 1) + (1, 2) = (3 + 1,\ 1 + 2) = (4, 3)`], ['Scale by 2: twice as long, same direction.', R`2(3, 1) = (6, 2)`], ['Scale by −1: same length, opposite direction.', R`-1(3, 1) = (-3, -1)`], ['Subtract = add the flipped vector.', R`\mathbf{a} - \mathbf{b} = (3 - 1,\ 1 - 2) = (2, -1)`], ['Average of two vectors.', R`\tfrac12\big((3, 1) + (1, 2)\big) = (2, 1.5)`]],
      answer: 'a + b = (4, 3), 2a = (6, 2), −a = (−3, −1), a − b = (2, −1).',
      tg: { say: 'Rendu operations-um component by component work aagum. Picture-la a + b = a, b panra parallelogram-oda diagonal; c·a eppovum a irukura adhe line-la irukkum.',
        steps: ['Add.', '2-aal scale: rendu madangu neelam, adhe direction.', '−1-aal scale: adhe length, opposite direction.', 'Subtract = flip panna vector-a add pannuradhu.', 'Rendu vectors-oda average.'],
        answer: 'a + b = (4, 3), 2a = (6, 2), −a = (−3, −1), a − b = (2, −1).' } },
    check: { q: 'a = (2, −1), b = (1, 4). What is 3a − b?', opts: ['(5, −7)', '(7, 1)', '(5, 1)'], ans: 0,
      why: '3a = (6, −3). Then 3a − b = (6 − 1, −3 − 4) = (5, −7).', hint: 'First multiply every component of a by 3, then subtract b component by component.',
      tg: { q: 'a = (2, −1), b = (1, 4). 3a − b enna?', why: '3a = (6, −3). Appuram 3a − b = (6 − 1, −3 − 4) = (5, −7).', hint: 'Modhalla a-oda ovvoru component-ayum 3-aal multiply, appuram b-a component by component subtract.' } } },

  { k: 'Theory', t: 'Length of a vector: the L2 norm and the L1 norm', b: `
    <p class="big">How long is the arrow ${T(R`\mathbf{v} = (3, 4)`)}? It is the slanted side of a right triangle with sides 3 and 4, so <b>Pythagoras</b> gives the answer.</p>
    <div class="fbox">${T(R`\|\mathbf{v}\|_2 = \sqrt{v_1^2 + v_2^2 + \dots + v_n^2}`)} &nbsp;&nbsp; (L2 norm, "Euclidean length") &nbsp;&nbsp;&nbsp; ${T(R`\|\mathbf{v}\|_1 = |v_1| + |v_2| + \dots + |v_n|`)} &nbsp;&nbsp; (L1 norm)</div>
    <table class="t"><tr><th>Vector</th><th>L2 (straight line)</th><th>L1 (walk along the streets)</th></tr>
      <tr><td>(3, 4)</td><td>${T(R`\sqrt{9 + 16} = \sqrt{25} = 5`)}</td><td>${T(R`3 + 4 = 7`)}</td></tr>
      <tr><td>(1, 2, 2)</td><td>${T(R`\sqrt{1 + 4 + 4} = 3`)}</td><td>${T(R`1 + 2 + 2 = 5`)}</td></tr>
      <tr><td>(3, −4)</td><td>${T(R`\sqrt{9 + 16} = 5`)}</td><td>${T(R`3 + 4 = 7`)} (absolute values!)</td></tr></table>
    <p><b>L1 = "taxi distance".</b> In a city laid out in blocks (like Anna Nagar's grid of streets) an auto cannot cut through buildings: to go 3 blocks east and 4 blocks north it drives 3 + 4 = 7 blocks. A bird flies straight: 5 blocks. That is why L1 is also called the <b>Manhattan</b> norm.</p>
    <div class="remember"><b>Useful facts:</b> ${T(R`\|\mathbf{v}\|_2 = \sqrt{\mathbf{v}\cdot\mathbf{v}}`)} (the dot product of a vector with itself is its length squared); a length is never negative; only the zero vector has length 0; ${T(R`\|c\,\mathbf{v}\| = |c|\,\|\mathbf{v}\|`)}; and always ${T(R`\|\mathbf{v}\|_2 \le \|\mathbf{v}\|_1`)}.</div>`,
    tb: `
    <p class="big">${T(R`\mathbf{v} = (3, 4)`)} arrow evlo neelam? Adhu 3, 4 sides irukura right triangle-oda saivaana side, so <b>Pythagoras</b> answer kudukkum.</p>
    <div class="fbox">${T(R`\|\mathbf{v}\|_2 = \sqrt{v_1^2 + v_2^2 + \dots + v_n^2}`)} &nbsp;&nbsp; (L2 norm, "Euclidean length") &nbsp;&nbsp;&nbsp; ${T(R`\|\mathbf{v}\|_1 = |v_1| + |v_2| + \dots + |v_n|`)} &nbsp;&nbsp; (L1 norm)</div>
    <table class="t"><tr><th>Vector</th><th>L2 (nera line)</th><th>L1 (theru vazhiyaa nadakkuradhu)</th></tr>
      <tr><td>(3, 4)</td><td>${T(R`\sqrt{9 + 16} = \sqrt{25} = 5`)}</td><td>${T(R`3 + 4 = 7`)}</td></tr>
      <tr><td>(1, 2, 2)</td><td>${T(R`\sqrt{1 + 4 + 4} = 3`)}</td><td>${T(R`1 + 2 + 2 = 5`)}</td></tr>
      <tr><td>(3, −4)</td><td>${T(R`\sqrt{9 + 16} = 5`)}</td><td>${T(R`3 + 4 = 7`)} (absolute values!)</td></tr></table>
    <p><b>L1 = "taxi distance".</b> Blocks-aa irukura oru city-la (Anna Nagar streets grid maadhiri) auto buildings-kulla pugundhu poga mudiyaadhu: 3 blocks east, 4 blocks north poga 3 + 4 = 7 blocks oottanum. Kuruvi nera parakkum: 5 blocks. Adhanaala L1-a <b>Manhattan</b> norm nu-um solluvaanga.</p>
    <div class="remember"><b>Useful facts:</b> ${T(R`\|\mathbf{v}\|_2 = \sqrt{\mathbf{v}\cdot\mathbf{v}}`)} (oru vector-oda thannoda dot product = length square); length eppovum negative aagaadhu; zero vector-ku mattum dhaan length 0; ${T(R`\|c\,\mathbf{v}\| = |c|\,\|\mathbf{v}\|`)}; eppovum ${T(R`\|\mathbf{v}\|_2 \le \|\mathbf{v}\|_1`)}.</div>`,
    derive: { title: 'Why the 3-D length is √(x² + y² + z²)',
      steps: [['Take v = (x, y, z). First stay on the floor (the xy-plane): the floor diagonal from (0, 0, 0) to (x, y, 0) is the slanted side of a right triangle with sides x and y.', R`d_{\text{floor}} = \sqrt{x^2 + y^2}`], ['Now go straight up by z. The floor diagonal and the vertical side z meet at a right angle.', R`\|\mathbf{v}\|^2 = d_{\text{floor}}^2 + z^2`], ['Put the first result in.', R`\|\mathbf{v}\|^2 = x^2 + y^2 + z^2 \;\Rightarrow\; \|\mathbf{v}\| = \sqrt{x^2 + y^2 + z^2}`], ['Each new dimension adds one more right angle, so one more square under the root.', R`\|\mathbf{v}\| = \sqrt{v_1^2 + v_2^2 + \dots + v_n^2} = \sqrt{\mathbf{v}\cdot\mathbf{v}}`], ['Check with (1, 2, 2).', R`\sqrt{1 + 4 + 4} = \sqrt{9} = 3`]],
      tg: { title: '3-D length yen √(x² + y² + z²)', steps: ['v = (x, y, z) edunga. Modhalla tharai-la (xy-plane) irunga: (0, 0, 0)-la irundhu (x, y, 0) varaikkum floor diagonal = x, y sides irukura right triangle-oda saivaana side.', 'Ippo z alavu nera mela ponga. Floor diagonal-um vertical side z-um right angle-la sandhikkudhu.', 'Modhal result-a podunga.', 'Ovvoru pudhu dimension-um innoru right angle serkkum, so root-kulla innoru square.', '(1, 2, 2) vechu check.'] } },
    help: { say: 'The L2 length is Pythagoras: square every component, add, take the square root. The L1 length just adds the sizes of the components, ignoring signs.',
      words: [['Norm', L2s('a rule that gives the length of a vector', 'vector-oda length kudukkura rule')], ['Absolute value |x|', L2s('the size of x without its sign: |−4| = 4', 'sign illaama x-oda alavu: |−4| = 4')]],
      symbols: [[T(R`\|\mathbf{v}\|_2`), L2s('L2 norm (straight-line length)', 'L2 norm (nera line length)'), '5 for (3, 4)'], [T(R`\|\mathbf{v}\|_1`), L2s('L1 norm (taxi length)', 'L1 norm (taxi length)'), '7 for (3, 4)'], [T('v_i^2'), L2s('component squared', 'component square'), '9, 16']],
      steps: [['Square each component of (3, 4).', R`3^2 = 9,\quad 4^2 = 16`], ['Add and take the square root.', R`\sqrt{9 + 16} = \sqrt{25} = 5`], ['L1: add the absolute values.', R`|3| + |4| = 7`], ['A negative component: the square and the absolute value remove the sign.', R`\|(3, -4)\|_2 = 5,\quad \|(3, -4)\|_1 = 7`], ['Scaling: doubling the vector doubles the length.', R`\|(6, 8)\| = \sqrt{36 + 64} = 10 = 2 \times 5`]],
      answer: '|(3, 4)| = 5 (L2) and 7 (L1); |(1, 2, 2)| = 3 (L2) and 5 (L1).',
      tg: { say: 'L2 length = Pythagoras: ovvoru component-ayum square panni, add panni, square root edunga. L1 length components-oda alavai mattum add pannum, sign-a vittudum.',
        steps: ['(3, 4)-oda ovvoru component-ayum square pannunga.', 'Add panni square root edunga.', 'L1: absolute values-a add pannunga.', 'Negative component: square-um absolute value-um sign-a eduthudum.', 'Scaling: vector-a double panna length-um double.'],
        answer: '|(3, 4)| = 5 (L2), 7 (L1); |(1, 2, 2)| = 3 (L2), 5 (L1).' } },
    check: { q: 'What is the L2 length of v = (2, 3, 6)?', opts: ['7', '11', '49'], ans: 0,
      why: '4 + 9 + 36 = 49 and √49 = 7. (11 is the L1 norm; 49 is the length squared: the square root was forgotten.)', hint: 'Square, add, then take the square root.',
      tg: { q: 'v = (2, 3, 6)-oda L2 length enna?', why: '4 + 9 + 36 = 49, √49 = 7. (11 = L1 norm; 49 = length square: square root marandhutteenga.)', hint: 'Square, add, appuram square root.' } } },

  { k: 'Theory', t: 'Unit vectors and the distance between two points', b: `
    <p class="big"><b>Unit vector:</b> divide a vector by its own length. The result points the same way but has length exactly 1.</p>
    <div class="fbox">${T(R`\hat{\mathbf{v}} = \frac{\mathbf{v}}{\|\mathbf{v}\|}`)} &nbsp;&nbsp;&nbsp; e.g. ${T(R`\mathbf{v} = (3, 4),\ \|\mathbf{v}\| = 5 \Rightarrow \hat{\mathbf{v}} = (0.6,\ 0.8)`)}, &nbsp; check: ${T(R`\sqrt{0.36 + 0.64} = 1`)}</div>
    <p>A unit vector keeps only the <b>direction</b>. The axis directions ${T(R`\mathbf{i} = (1, 0)`)} and ${T(R`\mathbf{j} = (0, 1)`)} are unit vectors, and ${T(R`(3, 4) = 3\mathbf{i} + 4\mathbf{j}`)}.</p>
    <p class="big" style="margin-top:12px"><b>Distance:</b> the gap between two points ${T(R`\mathbf{p}`)} and ${T(R`\mathbf{q}`)} is the vector ${T(R`\mathbf{p} - \mathbf{q}`)}; its length is the distance.</p>
    <div class="fbox">${T(R`d(\mathbf{p}, \mathbf{q}) = \|\mathbf{p} - \mathbf{q}\| = \sqrt{(p_1 - q_1)^2 + \dots + (p_n - q_n)^2}`)} &nbsp; (Euclidean) &nbsp;&nbsp; ${T(R`d_1 = \sum_i |p_i - q_i|`)} &nbsp; (Manhattan)</div>
    <table class="t"><tr><th>Points</th><th>p − q</th><th>Euclidean</th><th>Manhattan</th></tr>
      <tr><td>(1, 2) and (4, 6)</td><td>(−3, −4)</td><td>${T(R`\sqrt{9 + 16} = 5`)}</td><td>3 + 4 = 7</td></tr>
      <tr><td>Student A (80, 60), B (70, 84) (Maths, Physics)</td><td>(10, −24)</td><td>${T(R`\sqrt{100 + 576} = \sqrt{676} = 26`)}</td><td>10 + 24 = 34</td></tr></table>
    <div class="remember"><b>Where ML uses it:</b> the <b>k-nearest-neighbour</b> (k-NN) method, a classic ML method, classifies a new student by finding the training students with the <b>smallest distance</b> and letting them vote. Clustering (k-means) also groups points by distance.</div>`,
    tb: `
    <p class="big"><b>Unit vector:</b> oru vector-a adhoda sondha length-aal divide pannunga. Result adhe direction-la point pannum, aana length sariyaa 1.</p>
    <div class="fbox">${T(R`\hat{\mathbf{v}} = \frac{\mathbf{v}}{\|\mathbf{v}\|}`)} &nbsp;&nbsp;&nbsp; udhaaranam ${T(R`\mathbf{v} = (3, 4),\ \|\mathbf{v}\| = 5 \Rightarrow \hat{\mathbf{v}} = (0.6,\ 0.8)`)}, &nbsp; check: ${T(R`\sqrt{0.36 + 0.64} = 1`)}</div>
    <p>Unit vector <b>direction</b>-a mattum vechukkum. Axis directions ${T(R`\mathbf{i} = (1, 0)`)}, ${T(R`\mathbf{j} = (0, 1)`)} unit vectors, ${T(R`(3, 4) = 3\mathbf{i} + 4\mathbf{j}`)}.</p>
    <p class="big" style="margin-top:12px"><b>Distance:</b> ${T(R`\mathbf{p}`)}, ${T(R`\mathbf{q}`)} rendu points naduvula irukura gap = vector ${T(R`\mathbf{p} - \mathbf{q}`)}; adhoda length dhaan distance.</p>
    <div class="fbox">${T(R`d(\mathbf{p}, \mathbf{q}) = \|\mathbf{p} - \mathbf{q}\| = \sqrt{(p_1 - q_1)^2 + \dots + (p_n - q_n)^2}`)} &nbsp; (Euclidean) &nbsp;&nbsp; ${T(R`d_1 = \sum_i |p_i - q_i|`)} &nbsp; (Manhattan)</div>
    <table class="t"><tr><th>Points</th><th>p − q</th><th>Euclidean</th><th>Manhattan</th></tr>
      <tr><td>(1, 2), (4, 6)</td><td>(−3, −4)</td><td>${T(R`\sqrt{9 + 16} = 5`)}</td><td>3 + 4 = 7</td></tr>
      <tr><td>Student A (80, 60), B (70, 84) (Maths, Physics)</td><td>(10, −24)</td><td>${T(R`\sqrt{100 + 576} = \sqrt{676} = 26`)}</td><td>10 + 24 = 34</td></tr></table>
    <div class="remember"><b>ML-la enga use aagudhu:</b> classic ML method aana <b>k-nearest-neighbour</b> (k-NN), oru pudhu student-a classify panna <b>kammi distance</b> irukura training students-a kandupidichu avangala vote poda vekkum. Clustering (k-means)-um points-a distance vechu dhaan group pannum.</div>`,
    help: { say: 'Divide by the length to get a unit vector. Subtract the points, then take the length, to get the distance. Distance is just "length of the difference".',
      words: [['Unit vector', L2s('a vector of length 1', 'length 1 irukura vector')], ['Euclidean distance', L2s('straight-line distance (L2 length of p − q)', 'nera line distance (p − q-oda L2 length)')], ['Manhattan distance', L2s('city-block distance (L1 length of p − q)', 'city-block distance (p − q-oda L1 length)')]],
      steps: [['Unit vector of (3, 4).', R`\tfrac{1}{5}(3, 4) = (0.6, 0.8)`], ['Its length is 1.', R`\sqrt{0.6^2 + 0.8^2} = \sqrt{1} = 1`], ['Difference of the students.', R`(80, 60) - (70, 84) = (10, -24)`], ['Square, add, root.', R`\sqrt{10^2 + 24^2} = \sqrt{676} = 26`], ['Manhattan distance of the same students.', R`|10| + |-24| = 34`]],
      answer: 'Unit vector of (3, 4) = (0.6, 0.8); d(A, B) = 26 (Euclidean), 34 (Manhattan).',
      tg: { say: 'Unit vector venum-na length-aal divide pannunga. Distance venum-na points-a subtract panni length edunga. Distance = "difference-oda length" dhaan.',
        steps: ['(3, 4)-oda unit vector.', 'Adhoda length 1.', 'Students-oda difference.', 'Square, add, root.', 'Adhe students-ku Manhattan distance.'],
        answer: '(3, 4)-oda unit vector = (0.6, 0.8); d(A, B) = 26 (Euclidean), 34 (Manhattan).' } },
    check: { q: 'What is the unit vector of v = (0, −5)?', opts: ['(0, −1)', '(0, −5)', '(0, 1)'], ans: 0,
      why: '|v| = 5, so v / 5 = (0, −1). The direction (straight down) stays; only the length becomes 1.', hint: 'Find the length, then divide each component by it. The sign stays.',
      tg: { q: 'v = (0, −5)-oda unit vector enna?', why: '|v| = 5, so v / 5 = (0, −1). Direction (nera keezha) maaraadhu; length mattum 1 aagudhu.', hint: 'Length kandupidichu, ovvoru component-ayum adhaal divide pannunga. Sign maaraadhu.' } } },

  { k: 'New word', real: true, t: 'The dot product: multiply matching entries and add', b: `
    ${wordBox('Dot product', 'Put two lists of the <b>same length</b> side by side, multiply each matching pair, and add all the products. The answer is <b>one number</b> (a scalar), not a vector.', `${T(R`\mathbf{a}\cdot\mathbf{b} = a_1 b_1 + a_2 b_2 + \dots + a_n b_n = \sum_{i=1}^{n} a_i b_i`)}. Example: ${T(R`(2, -1, 3)\cdot(4, 0, 1) = 8 + 0 + 3 = 11`)}.`, `The shop bill, a neuron's weighted sum ${T(R`\mathbf{w}\cdot\mathbf{x}`)}, the similarity of two movies, a length ${T(R`\sqrt{\mathbf{v}\cdot\mathbf{v}}`)}: all are dot products.`, { plain: '<b>Ore length</b> irukura rendu lists-a pakkathula vechu, ovvoru matching jodiyayum multiply panni, ella products-ayum add pannunga. Answer <b>oru number</b> (scalar), vector illa.', ml: 'Shop bill, neuron-oda weighted sum w · x, rendu movies similarity, length √(v · v): ellame dot products dhaan.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>: first the shop bill as a dot product, entry by entry; then the same calculation for two arrows, and what the number means as a picture.', '<b>Play</b> press pannunga: modhalla shop bill dot product-aa, entry by entry; appuram rendu arrows-ku adhe calculation, andha number picture-la enna artham.')}</p>
    <div class="anim" data-anim="dotbill"></div>
    <div class="remember">${L2s(`<b>Rules worth knowing:</b> ${T(R`\mathbf{a}\cdot\mathbf{b} = \mathbf{b}\cdot\mathbf{a}`)} (order does not matter); ${T(R`\mathbf{a}\cdot(\mathbf{b} + \mathbf{c}) = \mathbf{a}\cdot\mathbf{b} + \mathbf{a}\cdot\mathbf{c}`)}; ${T(R`\mathbf{v}\cdot\mathbf{v} = \|\mathbf{v}\|^2`)}; and the two vectors <b>must have the same length</b>, otherwise there is nothing to match.`, `<b>Therinjukka vendiya rules:</b> ${T(R`\mathbf{a}\cdot\mathbf{b} = \mathbf{b}\cdot\mathbf{a}`)} (order mukkiyam illa); ${T(R`\mathbf{a}\cdot(\mathbf{b} + \mathbf{c}) = \mathbf{a}\cdot\mathbf{b} + \mathbf{a}\cdot\mathbf{c}`)}; ${T(R`\mathbf{v}\cdot\mathbf{v} = \|\mathbf{v}\|^2`)}; rendu vectors-um <b>ore length</b>-la irukkanum, illaatti match panna onnum illa.`)}</div>`,
    help: { say: 'The dot product pairs the first with the first, the second with the second, and so on, multiplies each pair and adds. It works in any number of dimensions.',
      formula: [[R`\mathbf{a}\cdot\mathbf{b} = \sum_{i=1}^{n} a_i b_i`, L2s('multiply matching components, add', 'matching components multiply, add')]],
      symbols: [[T(R`a_i b_i`), L2s('product of the i-th components', 'i-th components-oda product'), '2 × 4 = 8, …'], [T(R`\sum`), L2s('"add up over all i"', '"ella i-kkum add pannu"'), '8 + 0 + 3'], [T(R`\mathbf{a}\cdot\mathbf{b}`), L2s('the dot product: one number', 'dot product: oru number'), '11']],
      steps: [['Pair the components of (2, −1, 3) and (4, 0, 1).', R`(2, 4),\ (-1, 0),\ (3, 1)`], ['Multiply each pair.', R`2 \times 4 = 8,\quad (-1) \times 0 = 0,\quad 3 \times 1 = 3`], ['Add.', R`8 + 0 + 3 = 11`], ['A vector with itself gives its length squared.', R`(3, 4)\cdot(3, 4) = 9 + 16 = 25 = 5^2`]],
      answer: '(2, −1, 3) · (4, 0, 1) = 11; (3, 4) · (3, 4) = 25 = |(3, 4)|².',
      tg: { say: 'Dot product first-a first-oda, second-a second-oda… jodi serthu, ovvoru jodiyayum multiply panni add pannum. Endha dimension-layum work aagum.',
        steps: ['(2, −1, 3), (4, 0, 1)-oda components-a jodi serunga.', 'Ovvoru jodiyayum multiply.', 'Add.', 'Oru vector thannoda dot product = length square.'],
        answer: '(2, −1, 3) · (4, 0, 1) = 11; (3, 4) · (3, 4) = 25 = |(3, 4)|².' } },
    check: { q: 'What is (1, 2, 3) · (4, 5, 6)?', opts: ['32', '(4, 10, 18)', '21'], ans: 0,
      why: '4 + 10 + 18 = 32. The products (4, 10, 18) are only the middle step; the dot product adds them into one number.', hint: 'Multiply 1×4, 2×5, 3×6, then add.',
      tg: { q: '(1, 2, 3) · (4, 5, 6) enna?', why: '4 + 10 + 18 = 32. Products (4, 10, 18) naduvula irukura step mattum dhaan; dot product adha add panni oru number aakkum.', hint: '1×4, 2×5, 3×6 multiply panni add pannunga.' } } },

  { k: 'Theory', t: 'The dot product as lengths and an angle: |a| |b| cos θ', b: `
    <p class="big">The same number has a <b>picture</b>: ${T(R`\mathbf{a}\cdot\mathbf{b} = \|\mathbf{a}\|\,\|\mathbf{b}\|\cos\theta`)}, where ${T(R`\theta`)} is the angle between the two arrows.</p>
    <div class="fbox">${T(R`a_1 b_1 + \dots + a_n b_n \;=\; \|\mathbf{a}\|\,\|\mathbf{b}\|\cos\theta`)}</div>
    <p>Check with ${T(R`\mathbf{a} = (3, 4)`)}, ${T(R`\mathbf{b} = (4, 3)`)}: the left side is ${T(R`12 + 12 = 24`)}; both lengths are 5, so ${T(R`24 = 25\cos\theta`)}, ${T(R`\cos\theta = 0.96`)}, ${T(R`\theta = \cos^{-1}(0.96) = 16.26^\circ`)}.</p>
    <table class="t"><tr><th>Angle θ</th><th>cos θ</th><th>Sign of a · b</th><th>Meaning</th></tr>
      <tr><td>0° to below 90°</td><td>positive</td><td>+</td><td>the arrows point roughly the same way</td></tr>
      <tr><td>exactly 90°</td><td>0</td><td>0</td><td>at right angles (orthogonal)</td></tr>
      <tr><td>above 90° to 180°</td><td>negative</td><td>−</td><td>the arrows point against each other</td></tr></table>
    <div class="remember">The dot product mixes two things: <b>how long</b> the arrows are, and <b>how much they agree in direction</b>. Divide out the lengths and only the agreement (cos θ) is left: that is the next slide.</div>`,
    tb: `
    <p class="big">Adhe number-ku oru <b>picture</b> irukku: ${T(R`\mathbf{a}\cdot\mathbf{b} = \|\mathbf{a}\|\,\|\mathbf{b}\|\cos\theta`)}, inga ${T(R`\theta`)} = rendu arrows naduvula irukura angle.</p>
    <div class="fbox">${T(R`a_1 b_1 + \dots + a_n b_n \;=\; \|\mathbf{a}\|\,\|\mathbf{b}\|\cos\theta`)}</div>
    <p>${T(R`\mathbf{a} = (3, 4)`)}, ${T(R`\mathbf{b} = (4, 3)`)} vechu check: left side ${T(R`12 + 12 = 24`)}; rendu lengths-um 5, so ${T(R`24 = 25\cos\theta`)}, ${T(R`\cos\theta = 0.96`)}, ${T(R`\theta = \cos^{-1}(0.96) = 16.26^\circ`)}.</p>
    <table class="t"><tr><th>Angle θ</th><th>cos θ</th><th>a · b sign</th><th>Artham</th></tr>
      <tr><td>0° to 90°-ku keezha</td><td>positive</td><td>+</td><td>arrows kittatthatta ore direction-la</td></tr>
      <tr><td>sariyaa 90°</td><td>0</td><td>0</td><td>right angle (orthogonal)</td></tr>
      <tr><td>90°-ku mela to 180°</td><td>negative</td><td>−</td><td>arrows ethir ethira point pannudhu</td></tr></table>
    <div class="remember">Dot product rendu vishayangala kalakkum: arrows <b>evlo neelam</b>, <b>direction-la evlo othu pogudhu</b>. Lengths-a divide panni eduthutta, othu pogura alavu (cos θ) mattum meedhi: adhu adutha slide.</div>`,
    derive: { title: 'Why a · b = |a| |b| cos θ (from the law of cosines)',
      steps: [['Draw a and b from the same point. The third side of the triangle is a − b. The law of cosines (school trigonometry) says:', R`\|\mathbf{a} - \mathbf{b}\|^2 = \|\mathbf{a}\|^2 + \|\mathbf{b}\|^2 - 2\|\mathbf{a}\|\,\|\mathbf{b}\|\cos\theta`], ['Now expand the same left side with the dot product (length² = dot with itself):', R`\|\mathbf{a} - \mathbf{b}\|^2 = (\mathbf{a} - \mathbf{b})\cdot(\mathbf{a} - \mathbf{b}) = \mathbf{a}\cdot\mathbf{a} - 2\,\mathbf{a}\cdot\mathbf{b} + \mathbf{b}\cdot\mathbf{b}`], ['Replace a · a and b · b by the lengths squared:', R`= \|\mathbf{a}\|^2 - 2\,\mathbf{a}\cdot\mathbf{b} + \|\mathbf{b}\|^2`], ['The two right-hand sides are equal. Cancel the lengths squared on both sides:', R`-2\,\mathbf{a}\cdot\mathbf{b} = -2\|\mathbf{a}\|\,\|\mathbf{b}\|\cos\theta`], ['Divide by −2:', R`\mathbf{a}\cdot\mathbf{b} = \|\mathbf{a}\|\,\|\mathbf{b}\|\cos\theta`], ['Check with a = (3, 4), b = (4, 3): a − b = (−1, 1).', R`\|\mathbf{a}-\mathbf{b}\|^2 = 2 = 25 + 25 - 2(24) \checkmark`]],
      tg: { title: 'a · b = |a| |b| cos θ yen (law of cosines-la irundhu)', steps: ['a, b-a ore point-la irundhu varaiyunga. Triangle-oda moonaavadhu side a − b. Law of cosines (school trigonometry) solradhu:', 'Ippo adhe left side-a dot product vechu expand pannunga (length² = thannoda dot):', 'a · a, b · b-ku badhila lengths square podunga:', 'Rendu right sides-um equal. Rendu pakkamum lengths square-a cancel pannunga:', '−2-aal divide pannunga:', 'a = (3, 4), b = (4, 3) vechu check: a − b = (−1, 1).'] } },
    help: { say: 'Multiply-and-add (algebra) and lengths-times-cosine (geometry) always give the same number. That lets us find the angle from the components.',
      formula: [[R`\mathbf{a}\cdot\mathbf{b} = \|\mathbf{a}\|\,\|\mathbf{b}\|\cos\theta`, L2s('geometric form of the dot product', 'dot product-oda geometric form')]],
      symbols: [[T(R`\theta`), L2s('angle between the arrows, 0° to 180°', 'arrows naduvula angle, 0° to 180°'), '16.26°'], [T(R`\cos\theta`), L2s('cosine of that angle, between −1 and 1', 'andha angle-oda cosine, −1-ku 1-ku naduvula'), '0.96']],
      steps: [['Dot product by components.', R`(3, 4)\cdot(4, 3) = 12 + 12 = 24`], ['Lengths.', R`\|\mathbf{a}\| = \|\mathbf{b}\| = 5`], ['Solve for cos θ.', R`\cos\theta = \frac{24}{5 \times 5} = 0.96`], ['Angle (calculator in degree mode: cos⁻¹ 0.96).', R`\theta = 16.26^\circ`]],
      answer: 'a · b = 24 = 5 × 5 × 0.96, so θ = 16.26°.',
      tg: { say: 'Multiply-and-add (algebra), lengths × cosine (geometry) eppovum ore number kudukkum. Adhanaala components-la irundhu angle kandupidikkalaam.',
        steps: ['Components vechu dot product.', 'Lengths.', 'cos θ-ku solve pannunga.', 'Angle (calculator degree mode-la: cos⁻¹ 0.96).'],
        answer: 'a · b = 24 = 5 × 5 × 0.96, so θ = 16.26°.' } },
    check: { q: '|a| = 2, |b| = 5 and the angle between them is 60°. What is a · b?', opts: ['5', '10', '8.66'], ans: 0,
      why: 'a · b = 2 × 5 × cos 60° = 10 × 0.5 = 5. (10 forgets the cosine; 8.66 uses sin 60° instead of cos 60°.)', hint: 'cos 60° = 0.5.',
      tg: { q: '|a| = 2, |b| = 5, avanga naduvula angle 60°. a · b enna?', why: 'a · b = 2 × 5 × cos 60° = 10 × 0.5 = 5. (10 = cosine marandhadhu; 8.66 = cos 60°-ku badhila sin 60°.)', hint: 'cos 60° = 0.5.' } } },

  { k: 'Theory', t: 'Angle and cosine similarity; perpendicular means dot = 0', b: `
    <div class="fbox">${T(R`\text{cosine similarity}(\mathbf{a}, \mathbf{b}) = \cos\theta = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{a}\|\,\|\mathbf{b}\|} \in [-1, 1]`)} &nbsp;&nbsp;&nbsp; ${T(R`\mathbf{a} \perp \mathbf{b} \iff \mathbf{a}\cdot\mathbf{b} = 0`)}</div>
    <table class="t"><tr><th>cos θ</th><th>θ</th><th>Meaning</th><th>Example</th></tr>
      <tr><td>1</td><td>0°</td><td>exactly the same direction</td><td>(4, 0, 3) and (2, 0, 1.5)</td></tr>
      <tr><td>0.96</td><td>16.26°</td><td>very similar</td><td>Priya (4, 0, 3) and Movie X (3, 0, 4)</td></tr>
      <tr><td>0.36</td><td>68.9°</td><td>a little similar</td><td>Priya and Movie Y (0, 4, 3)</td></tr>
      <tr><td>0</td><td>90°</td><td>nothing in common (orthogonal)</td><td>Priya and Movie Z (0, 5, 0); (3, 4) and (−4, 3)</td></tr>
      <tr><td>−1</td><td>180°</td><td>exactly opposite</td><td>(3, 4) and (−3, −4)</td></tr></table>
    <p><b>Why cosine and not distance for tastes?</b> Ravi likes exactly what Priya likes but gives lower marks: ${T(R`(2, 0, 1.5)`)}. Distance says they differ (${T(R`\|(4,0,3) - (2,0,1.5)\| = 2.5`)}), but cosine says <b>1</b>: the same taste. Cosine looks only at <b>direction</b>, not size, so a short review and a long review on the same subject still match.</p>
    <div class="remember"><b>Perpendicular test:</b> ${T(R`(3, 4)\cdot(-4, 3) = -12 + 12 = 0`)} → at 90°. ${T(R`(3, -4, 1)\cdot(1, 1, 1) = 3 - 4 + 1 = 0`)} → orthogonal, even in 3-D where it is hard to draw.</div>`,
    tb: `
    <div class="fbox">${T(R`\text{cosine similarity}(\mathbf{a}, \mathbf{b}) = \cos\theta = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{a}\|\,\|\mathbf{b}\|} \in [-1, 1]`)} &nbsp;&nbsp;&nbsp; ${T(R`\mathbf{a} \perp \mathbf{b} \iff \mathbf{a}\cdot\mathbf{b} = 0`)}</div>
    <table class="t"><tr><th>cos θ</th><th>θ</th><th>Artham</th><th>Udhaaranam</th></tr>
      <tr><td>1</td><td>0°</td><td>sariyaa ore direction</td><td>(4, 0, 3), (2, 0, 1.5)</td></tr>
      <tr><td>0.96</td><td>16.26°</td><td>romba similar</td><td>Priya (4, 0, 3), Movie X (3, 0, 4)</td></tr>
      <tr><td>0.36</td><td>68.9°</td><td>konjam similar</td><td>Priya, Movie Y (0, 4, 3)</td></tr>
      <tr><td>0</td><td>90°</td><td>onnum common illa (orthogonal)</td><td>Priya, Movie Z (0, 5, 0); (3, 4), (−4, 3)</td></tr>
      <tr><td>−1</td><td>180°</td><td>sariyaa opposite</td><td>(3, 4), (−3, −4)</td></tr></table>
    <p><b>Taste-ku yen distance illa, cosine?</b> Priya-ku pidikkuradhu dhaan Ravi-kkum pidikkum, aana avan kammi marks podraan: ${T(R`(2, 0, 1.5)`)}. Distance avanga vera nu sollum (${T(R`\|(4,0,3) - (2,0,1.5)\| = 2.5`)}), aana cosine <b>1</b> sollum: ore taste. Cosine <b>direction</b>-a mattum paakkum, size-a illa; so ore subject-la chinna review-um periya review-um match aagum.</p>
    <div class="remember"><b>Perpendicular test:</b> ${T(R`(3, 4)\cdot(-4, 3) = -12 + 12 = 0`)} → 90°. ${T(R`(3, -4, 1)\cdot(1, 1, 1) = 3 - 4 + 1 = 0`)} → orthogonal, varaiya kashtamaana 3-D-la kooda.</div>`,
    help: { say: 'Divide the dot product by both lengths: what is left is cos θ, a number from −1 to 1 that ignores size and measures only direction. Zero dot product means a right angle.',
      words: [['Cosine similarity', L2s('cos of the angle between two vectors; 1 = same direction', 'rendu vectors naduvula angle-oda cos; 1 = ore direction')], ['Orthogonal', L2s('perpendicular; dot product 0', 'perpendicular; dot product 0')]],
      steps: [['Priya · Movie Y.', R`4(0) + 0(4) + 3(3) = 9`], ['Both lengths are 5.', R`\|(4,0,3)\| = \|(0,4,3)\| = 5`], ['Cosine similarity and angle.', R`\cos\theta = \tfrac{9}{25} = 0.36,\quad \theta = 68.9^\circ`], ['Ravi is Priya scaled by ½: cosine 1.', R`\frac{(4,0,3)\cdot(2,0,1.5)}{5 \times 2.5} = \frac{12.5}{12.5} = 1`], ['Perpendicular check.', R`(3, -4, 1)\cdot(1, 1, 1) = 0 \Rightarrow 90^\circ`]],
      answer: 'cos(Priya, Y) = 0.36 (68.9°); cos(Priya, Ravi) = 1 even though their distance is 2.5.',
      tg: { say: 'Dot product-a rendu lengths-aalum divide pannunga: meedhi irukuradhu cos θ, −1-la irundhu 1 varaikkum oru number; size-a vittudum, direction-a mattum measure pannum. Dot product zero na right angle.',
        steps: ['Priya · Movie Y.', 'Rendu lengths-um 5.', 'Cosine similarity, angle.', 'Ravi = Priya × ½: cosine 1.', 'Perpendicular check.'],
        answer: 'cos(Priya, Y) = 0.36 (68.9°); distance 2.5 irundhaalum cos(Priya, Ravi) = 1.' } },
    check: { q: 'Which pair of vectors is perpendicular?', opts: ['(3, −4, 1) and (1, 1, 1)', '(1, 2) and (2, 1)', '(1, 0) and (1, 1)'], ans: 0,
      why: '3 − 4 + 1 = 0, so the first pair is at 90°. The others give 4 and 1 (positive: angles below 90°).', hint: 'Compute each dot product; look for 0.',
      tg: { q: 'Endha jodi vectors perpendicular?', why: '3 − 4 + 1 = 0, so first jodi 90°. Matthadhu 4, 1 kudukkum (positive: 90°-ku keezha angles).', hint: 'Ovvoru dot product-um kandupidinga; 0 thedunga.' } } },

  { k: 'Theory', t: 'Projection: the shadow of one vector on another', b: `
    <p class="big">Hold a stick ${T(R`\mathbf{a}`)} above a straight road ${T(R`\mathbf{b}`)} with the sun exactly overhead. The <b>shadow</b> on the road is the projection of ${T(R`\mathbf{a}`)} on ${T(R`\mathbf{b}`)}.</p>
    <div class="fbox">${T(R`\text{comp}_{\mathbf{b}}\,\mathbf{a} = \|\mathbf{a}\|\cos\theta = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|}`)} &nbsp; (scalar projection: length of the shadow) &nbsp;&nbsp; ${T(R`\text{proj}_{\mathbf{b}}\,\mathbf{a} = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|^2}\,\mathbf{b}`)} &nbsp; (the shadow as a vector)</div>
    <table class="t"><tr><th>a</th><th>b</th><th>a · b</th><th>scalar projection</th><th>vector projection</th><th>leftover a − proj</th></tr>
      <tr><td>(3, 4)</td><td>(4, 3)</td><td>24</td><td>${T(R`\tfrac{24}{5} = 4.8`)}</td><td>${T(R`\tfrac{24}{25}(4, 3) = (3.84, 2.88)`)}</td><td>(−0.84, 1.12)</td></tr>
      <tr><td>(3, 1)</td><td>(1, 2)</td><td>5</td><td>${T(R`\tfrac{5}{\sqrt5} = 2.236`)}</td><td>${T(R`\tfrac{5}{5}(1, 2) = (1, 2)`)}</td><td>(2, −1)</td></tr></table>
    <p>The leftover part is always <b>perpendicular</b> to ${T(R`\mathbf{b}`)}: ${T(R`(-0.84, 1.12)\cdot(4, 3) = -3.36 + 3.36 = 0`)}. So every vector splits into "the part along b" + "the part at right angles to b".</p>
    <div class="remember"><b>Where ML uses it:</b> linear regression (a standard ML method) finds the best fit by projecting the targets onto the space of the features; PCA (dimensionality reduction) projects every data point onto a few important directions. If the projection is negative, ${T(R`\mathbf{a}`)} points <b>against</b> ${T(R`\mathbf{b}`)}.</div>`,
    tb: `
    <p class="big">Oru kuchi ${T(R`\mathbf{a}`)}-a nera road ${T(R`\mathbf{b}`)}-ku mela pidinga, sooriyan sariyaa thalaikku mela. Road-la vizhura <b>nizhal</b> dhaan ${T(R`\mathbf{b}`)} mela ${T(R`\mathbf{a}`)}-oda projection.</p>
    <div class="fbox">${T(R`\text{comp}_{\mathbf{b}}\,\mathbf{a} = \|\mathbf{a}\|\cos\theta = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|}`)} &nbsp; (scalar projection: nizhal length) &nbsp;&nbsp; ${T(R`\text{proj}_{\mathbf{b}}\,\mathbf{a} = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|^2}\,\mathbf{b}`)} &nbsp; (nizhal vector-aa)</div>
    <table class="t"><tr><th>a</th><th>b</th><th>a · b</th><th>scalar projection</th><th>vector projection</th><th>meedhi a − proj</th></tr>
      <tr><td>(3, 4)</td><td>(4, 3)</td><td>24</td><td>${T(R`\tfrac{24}{5} = 4.8`)}</td><td>${T(R`\tfrac{24}{25}(4, 3) = (3.84, 2.88)`)}</td><td>(−0.84, 1.12)</td></tr>
      <tr><td>(3, 1)</td><td>(1, 2)</td><td>5</td><td>${T(R`\tfrac{5}{\sqrt5} = 2.236`)}</td><td>${T(R`\tfrac{5}{5}(1, 2) = (1, 2)`)}</td><td>(2, −1)</td></tr></table>
    <p>Meedhi part eppovum ${T(R`\mathbf{b}`)}-ku <b>perpendicular</b>: ${T(R`(-0.84, 1.12)\cdot(4, 3) = -3.36 + 3.36 = 0`)}. So ovvoru vector-um "b direction-la irukura part" + "b-ku right angle-la irukura part"-aa piriyum.</p>
    <div class="remember"><b>ML-la enga use aagudhu:</b> linear regression (oru standard ML method) targets-a features space mela project panni best fit kandupidikkum; PCA (dimensionality reduction) ovvoru data point-ayum sila mukkiyamaana directions mela project pannum. Projection negative-na ${T(R`\mathbf{a}`)}, ${T(R`\mathbf{b}`)}-ku <b>ethira</b> point pannudhu.</div>`,
    help: { say: 'The scalar projection is |a| cos θ: how far a reaches along the direction of b. Multiply it by the unit vector of b to get the shadow as a vector.',
      words: [['Projection', L2s('the shadow of a on the line of b', 'b line mela a-oda nizhal')], ['Component along b', L2s('the signed length of that shadow', 'andha nizhal-oda sign irukura length')]],
      formula: [[R`\text{proj}_{\mathbf{b}}\,\mathbf{a} = \Big(\frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|}\Big)\hat{\mathbf{b}} = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|^2}\,\mathbf{b}`, L2s('shadow length × direction of b', 'nizhal length × b direction')]],
      steps: [['Dot product.', R`(3, 4)\cdot(4, 3) = 24`], ['Divide by |b| = 5: the shadow length.', R`\tfrac{24}{5} = 4.8 \;(= \|\mathbf{a}\|\cos\theta = 5 \times 0.96)`], ['Vector projection: divide by |b|² = 25 and multiply b.', R`\tfrac{24}{25}(4, 3) = (3.84,\ 2.88)`], ['Leftover part.', R`(3, 4) - (3.84, 2.88) = (-0.84,\ 1.12)`], ['It is perpendicular to b.', R`(-0.84)(4) + (1.12)(3) = 0`]],
      answer: 'comp_b a = 4.8, proj_b a = (3.84, 2.88); the leftover (−0.84, 1.12) is perpendicular to b.',
      tg: { say: 'Scalar projection = |a| cos θ: b direction-la a evlo dhooram poagudhu. Adha b-oda unit vector-aal multiply panna nizhal vector-aa kidaikkum.',
        steps: ['Dot product.', '|b| = 5-aal divide: nizhal length.', 'Vector projection: |b|² = 25-aal divide panni b-aal multiply.', 'Meedhi part.', 'Adhu b-ku perpendicular.'],
        answer: 'comp_b a = 4.8, proj_b a = (3.84, 2.88); meedhi (−0.84, 1.12) b-ku perpendicular.' } },
    check: { q: 'What is the scalar projection of a = (2, 3) on b = (4, 3)?', opts: ['3.4', '17', '0.68'], ans: 0,
      why: 'a · b = 8 + 9 = 17 and |b| = 5, so 17 / 5 = 3.4. (17 forgets to divide; 0.68 divides by |b|² = 25.)', hint: 'Dot product, then divide by the length of b.',
      tg: { q: 'b = (4, 3) mela a = (2, 3)-oda scalar projection enna?', why: 'a · b = 8 + 9 = 17, |b| = 5, so 17 / 5 = 3.4. (17 = divide marandhadhu; 0.68 = |b|² = 25-aal divide pannadhu.)', hint: 'Dot product, appuram b-oda length-aal divide.' } } },

  { k: 'Theory', t: 'The weighted sum w · x + b: a neuron and a linear model', b: `
    <p class="big">Your college internal mark is a <b>weighted sum</b>: 40% of the CAT test, 30% of assignments, 30% of the model exam. With marks ${T(R`\mathbf{x} = (80, 90, 70)`)} and weights ${T(R`\mathbf{w} = (0.4, 0.3, 0.3)`)}: ${T(R`\mathbf{w}\cdot\mathbf{x} = 32 + 27 + 21 = 80`)}.</p>
    <div class="fbox">${T(R`z = \mathbf{w}\cdot\mathbf{x} + b = w_1 x_1 + w_2 x_2 + \dots + w_n x_n + b`)} &nbsp;&nbsp;&nbsp; ${T(R`\text{output} = \begin{cases} 1 & z \ge 0 \\ 0 & z < 0 \end{cases}`)}</div>
    <p><b>A neuron</b> does exactly this: it takes a feature vector ${T(R`\mathbf{x}`)}, multiplies each feature by its <b>weight</b> (how important it is, + helps, − hurts), adds a <b>bias</b> ${T('b')} (the starting level), and fires (1) if the total is at least 0.</p>
    <table class="t"><tr><th>w</th><th>x</th><th>b</th><th>w · x</th><th>z = w · x + b</th><th>output</th></tr>
      <tr><td>(2, −1)</td><td>(3, 1)</td><td>−3</td><td>6 − 1 = 5</td><td>2</td><td>1 (yes)</td></tr>
      <tr><td>(2, −1)</td><td>(1, 2)</td><td>−3</td><td>2 − 2 = 0</td><td>−3</td><td>0 (no)</td></tr>
      <tr><td>(0.5, −1, 2)</td><td>(2, 1, 3)</td><td>−1</td><td>1 − 1 + 6 = 6</td><td>5</td><td>1 (yes)</td></tr></table>
    <div class="remember"><b>The picture:</b> the points with ${T(R`\mathbf{w}\cdot\mathbf{x} + b = 0`)} form a straight line (a plane in 3-D). ${T(R`\mathbf{w}`)} is perpendicular to that line; points on the side ${T(R`\mathbf{w}`)} points to get ${T('z > 0')}. <b>Preview of Unit IV:</b> the <b>perceptron</b> learns ${T(R`\mathbf{w}`)} and ${T('b')} from examples; linear regression uses the same ${T(R`\mathbf{w}\cdot\mathbf{x} + b`)} without the step.</div>`,
    tb: `
    <p class="big">Unga college internal mark oru <b>weighted sum</b>: CAT test-la 40%, assignments-la 30%, model exam-la 30%. Marks ${T(R`\mathbf{x} = (80, 90, 70)`)}, weights ${T(R`\mathbf{w} = (0.4, 0.3, 0.3)`)}: ${T(R`\mathbf{w}\cdot\mathbf{x} = 32 + 27 + 21 = 80`)}.</p>
    <div class="fbox">${T(R`z = \mathbf{w}\cdot\mathbf{x} + b = w_1 x_1 + w_2 x_2 + \dots + w_n x_n + b`)} &nbsp;&nbsp;&nbsp; ${T(R`\text{output} = \begin{cases} 1 & z \ge 0 \\ 0 & z < 0 \end{cases}`)}</div>
    <p><b>Oru neuron</b> sariyaa idha dhaan pannum: feature vector ${T(R`\mathbf{x}`)}-a vaangi, ovvoru feature-ayum adhoda <b>weight</b>-aal multiply pannum (evlo mukkiyam, + help pannum, − kedukkum), oru <b>bias</b> ${T('b')} (starting level) add pannum, mottham 0 illa adhukku mela irundhaa fire (1) aagum.</p>
    <table class="t"><tr><th>w</th><th>x</th><th>b</th><th>w · x</th><th>z = w · x + b</th><th>output</th></tr>
      <tr><td>(2, −1)</td><td>(3, 1)</td><td>−3</td><td>6 − 1 = 5</td><td>2</td><td>1 (aamaa)</td></tr>
      <tr><td>(2, −1)</td><td>(1, 2)</td><td>−3</td><td>2 − 2 = 0</td><td>−3</td><td>0 (illa)</td></tr>
      <tr><td>(0.5, −1, 2)</td><td>(2, 1, 3)</td><td>−1</td><td>1 − 1 + 6 = 6</td><td>5</td><td>1 (aamaa)</td></tr></table>
    <div class="remember"><b>Picture:</b> ${T(R`\mathbf{w}\cdot\mathbf{x} + b = 0`)} aagura points oru nera line (3-D-la plane). ${T(R`\mathbf{w}`)} andha line-ku perpendicular; ${T(R`\mathbf{w}`)} point pannura pakkam irukura points-ku ${T('z > 0')}. <b>Unit IV preview:</b> <b>perceptron</b> examples-la irundhu ${T(R`\mathbf{w}`)}, ${T('b')}-a kathukkum; linear regression step illaama adhe ${T(R`\mathbf{w}\cdot\mathbf{x} + b`)}-a use pannum.</div>`,
    help: { say: 'A neuron is a dot product plus one number, followed by a yes/no rule. The weights say how much each feature counts; the bias moves the threshold.',
      words: [['Weight', L2s('how much a feature counts (can be negative)', 'oru feature evlo count aagudhu (negative-aavum irukkalaam)')], ['Bias', L2s('a number added at the end; shifts the decision line', 'kadaisiya add aagura number; decision line-a nagatthum')], ['Neuron', L2s('computes w · x + b and passes it through a rule', 'w · x + b kandupidichu oru rule vazhiyaa anuppum')]],
      symbols: [[T(R`\mathbf{w}`), L2s('weight vector', 'weight vector'), '(2, −1)'], [T(R`\mathbf{x}`), L2s('feature vector of one example', 'oru example-oda feature vector'), '(3, 1)'], [T('b'), L2s('bias', 'bias'), '−3'], [T('z'), L2s('the weighted sum', 'weighted sum'), '2']],
      steps: [['Internal mark as a dot product.', R`(0.4, 0.3, 0.3)\cdot(80, 90, 70) = 32 + 27 + 21 = 80`], ['Neuron: dot product of w and x.', R`(2, -1)\cdot(3, 1) = 6 - 1 = 5`], ['Add the bias.', R`z = 5 + (-3) = 2`], ['Step rule.', R`z = 2 \ge 0 \Rightarrow \text{output } 1`], ['On the line w · x + b = 0 the neuron is undecided, e.g. x = (2, 1).', R`2(2) - 1(1) - 3 = 0`]],
      answer: 'z = w · x + b = 2 → output 1. The line 2x₁ − x₂ − 3 = 0 separates the yes side from the no side.',
      tg: { say: 'Neuron = dot product + oru number, appuram oru aamaa/illa rule. Weights ovvoru feature evlo count aagudhu nu sollum; bias threshold-a nagatthum.',
        steps: ['Internal mark dot product-aa.', 'Neuron: w, x-oda dot product.', 'Bias add pannunga.', 'Step rule.', 'w · x + b = 0 line mela neuron mudivu pannaadhu, udhaaranam x = (2, 1).'],
        answer: 'z = w · x + b = 2 → output 1. 2x₁ − x₂ − 3 = 0 line aamaa pakkatha illa pakkathula irundhu pirikkudhu.' } },
    check: { q: 'w = (0.5, −1, 2), x = (2, 1, 3), b = −1. What is z = w · x + b?', opts: ['5', '6', '4'], ans: 0,
      why: 'w · x = 1 − 1 + 6 = 6, then + b: 6 − 1 = 5. (6 forgets the bias.)', hint: 'Multiply matching entries, add, then add b.',
      tg: { q: 'w = (0.5, −1, 2), x = (2, 1, 3), b = −1. z = w · x + b enna?', why: 'w · x = 1 − 1 + 6 = 6, appuram + b: 6 − 1 = 5. (6 = bias marandhadhu.)', hint: 'Matching entries multiply, add, appuram b add.' } } },

  { k: 'Worked example', t: 'One exam question, every step: a = (2, 1, 2), b = (1, 2, 2)', b: `
    <p class="big">"For a = (2, 1, 2) and b = (1, 2, 2) find a + b, a · b, |a|, |b|, the angle, the distance and the projection of a on b."</p>
    <table class="t"><tr><th>Step</th><th>Working</th><th>Answer</th></tr>
      <tr><td>1. a + b</td><td>${T(R`(2 + 1,\ 1 + 2,\ 2 + 2)`)}</td><td>(3, 3, 4)</td></tr>
      <tr><td>2. a · b</td><td>${T(R`2(1) + 1(2) + 2(2) = 2 + 2 + 4`)}</td><td>8</td></tr>
      <tr><td>3. |a|</td><td>${T(R`\sqrt{4 + 1 + 4} = \sqrt9`)}</td><td>3</td></tr>
      <tr><td>4. |b|</td><td>${T(R`\sqrt{1 + 4 + 4} = \sqrt9`)}</td><td>3</td></tr>
      <tr><td>5. cos θ</td><td>${T(R`\frac{8}{3 \times 3} = \frac89`)}</td><td>0.8889</td></tr>
      <tr><td>6. θ</td><td>${T(R`\cos^{-1}(0.8889)`)}</td><td>27.27°</td></tr>
      <tr><td>7. distance</td><td>${T(R`\|(1, -1, 0)\| = \sqrt{1 + 1 + 0}`)}</td><td>1.4142</td></tr>
      <tr><td>8. scalar projection</td><td>${T(R`\frac{8}{3}`)}</td><td>2.6667</td></tr>
      <tr><td>9. vector projection</td><td>${T(R`\frac{8}{9}(1, 2, 2)`)}</td><td>(0.8889, 1.7778, 1.7778)</td></tr></table>
    <div class="remember"><b>Exam tips:</b> write the formula first (1 mark each), show every product, keep 4 decimal places, and give the angle in <b>degrees</b>. Check: the vector projection's length should equal the scalar projection: ${T(R`\tfrac89 \times 3 = 2.6667`)} ✓.</div>`,
    tb: `
    <p class="big">"a = (2, 1, 2), b = (1, 2, 2)-ku a + b, a · b, |a|, |b|, angle, distance, b mela a-oda projection kandupidinga."</p>
    <table class="t"><tr><th>Step</th><th>Working</th><th>Answer</th></tr>
      <tr><td>1. a + b</td><td>${T(R`(2 + 1,\ 1 + 2,\ 2 + 2)`)}</td><td>(3, 3, 4)</td></tr>
      <tr><td>2. a · b</td><td>${T(R`2(1) + 1(2) + 2(2) = 2 + 2 + 4`)}</td><td>8</td></tr>
      <tr><td>3. |a|</td><td>${T(R`\sqrt{4 + 1 + 4} = \sqrt9`)}</td><td>3</td></tr>
      <tr><td>4. |b|</td><td>${T(R`\sqrt{1 + 4 + 4} = \sqrt9`)}</td><td>3</td></tr>
      <tr><td>5. cos θ</td><td>${T(R`\frac{8}{3 \times 3} = \frac89`)}</td><td>0.8889</td></tr>
      <tr><td>6. θ</td><td>${T(R`\cos^{-1}(0.8889)`)}</td><td>27.27°</td></tr>
      <tr><td>7. distance</td><td>${T(R`\|(1, -1, 0)\| = \sqrt{1 + 1 + 0}`)}</td><td>1.4142</td></tr>
      <tr><td>8. scalar projection</td><td>${T(R`\frac{8}{3}`)}</td><td>2.6667</td></tr>
      <tr><td>9. vector projection</td><td>${T(R`\frac{8}{9}(1, 2, 2)`)}</td><td>(0.8889, 1.7778, 1.7778)</td></tr></table>
    <div class="remember"><b>Exam tips:</b> modhalla formula ezhudhunga (ovvonnukkum 1 mark), ovvoru product-um kaattunga, 4 decimal places vechukkonga, angle-a <b>degrees</b>-la kudunga. Check: vector projection-oda length = scalar projection: ${T(R`\tfrac89 \times 3 = 2.6667`)} ✓.</div>`,
    help: { say: 'Every part uses the dot product or a length. Compute a · b, |a| and |b| once, then reuse them for the angle and the projection.',
      steps: [['Dot product.', R`\mathbf{a}\cdot\mathbf{b} = 2 + 2 + 4 = 8`], ['Lengths.', R`\|\mathbf{a}\| = \|\mathbf{b}\| = \sqrt9 = 3`], ['Angle.', R`\cos\theta = \tfrac89 = 0.8889,\quad \theta = 27.27^\circ`], ['Distance.', R`\mathbf{a} - \mathbf{b} = (1, -1, 0),\quad \sqrt2 = 1.4142`], ['Projection.', R`\tfrac{8}{3} = 2.6667,\quad \tfrac{8}{9}(1, 2, 2) = (0.8889, 1.7778, 1.7778)`]],
      answer: 'a · b = 8, |a| = |b| = 3, θ = 27.27°, d = 1.4142, comp = 2.6667.',
      tg: { say: 'Ovvoru part-um dot product illa length use pannum. a · b, |a|, |b|-a oru thadava kandupidichu, angle-kkum projection-kkum thirumba use pannunga.',
        steps: ['Dot product.', 'Lengths.', 'Angle.', 'Distance.', 'Projection.'],
        answer: 'a · b = 8, |a| = |b| = 3, θ = 27.27°, d = 1.4142, comp = 2.6667.' } },
    check: { q: 'cos θ = 8/9 ≈ 0.889. The angle θ is closest to…', opts: ['27°', '63°', '89°'], ans: 0,
      why: 'cos⁻¹(0.889) = 27.27°. A cosine near 1 means a small angle; 63° would need cos ≈ 0.45.', hint: 'cos is 1 at 0° and 0 at 90°. 0.889 is near 1.',
      tg: { q: 'cos θ = 8/9 ≈ 0.889. θ edhukku kitta?', why: 'cos⁻¹(0.889) = 27.27°. Cosine 1-ku kitta na chinna angle; 63°-ku cos ≈ 0.45 venum.', hint: '0°-la cos 1, 90°-la 0. 0.889, 1-ku kitta.' } } },

  { k: 'In Python', t: 'Lists vs NumPy arrays: element-wise, broadcasting, vectorised', b: `
    <p class="big">A Python <b>list</b> is a box of items; it does not know vector maths. A NumPy <b>array</b> does: <code>+</code>, <code>*</code> work entry by entry.</p>
    <table class="t"><tr><th>You write</th><th>With lists [3, 4] and [4, 3]</th><th>With arrays a, b</th></tr>
      <tr><td><code>a + b</code></td><td>[3, 4, 4, 3] (joins the lists!)</td><td>[7 7] (element-wise)</td></tr>
      <tr><td><code>2 * a</code></td><td>[3, 4, 3, 4] (repeats!)</td><td>[6 8] (scales)</td></tr>
      <tr><td><code>a * b</code></td><td>TypeError</td><td>[12 12] (element-wise, not the dot product)</td></tr>
      <tr><td><code>a + 10</code></td><td>TypeError</td><td>[13 14] (<b>broadcasting</b>: 10 is added to every entry)</td></tr>
      <tr><td><code>np.dot(a, b)</code> or <code>a @ b</code></td><td>24 (NumPy converts the lists)</td><td>24</td></tr>
      <tr><td><code>np.linalg.norm(a)</code>, <code>np.linalg.norm(a, 1)</code></td><td>5.0, 7.0</td><td>5.0, 7.0</td></tr></table>
    <p><b>Vectorised vs loop:</b> a loop <code>for i in range(len(a)): d = d + a[i] * b[i]</code> runs one Python step per entry. <code>a @ b</code> hands the whole job to fast compiled code: for a million entries it is often <b>50 to 100 times faster</b>, and it is one readable line. "Vectorised" = written on whole arrays, with no Python loop.</p>
    <div class="remember"><b>Remember:</b> <code>a * b</code> is element-wise; the dot product is <code>a @ b</code> or <code>(a * b).sum()</code>. Write the loop version once to understand it, then use NumPy.</div>`,
    tb: `
    <p class="big">Python <b>list</b> = items irukura oru petti; adhukku vector maths theriyaadhu. NumPy <b>array</b>-ku theriyum: <code>+</code>, <code>*</code> entry by entry work aagum.</p>
    <table class="t"><tr><th>Neenga ezhudhuradhu</th><th>Lists [3, 4], [4, 3]-oda</th><th>Arrays a, b-oda</th></tr>
      <tr><td><code>a + b</code></td><td>[3, 4, 4, 3] (lists-a join pannum!)</td><td>[7 7] (element-wise)</td></tr>
      <tr><td><code>2 * a</code></td><td>[3, 4, 3, 4] (repeat pannum!)</td><td>[6 8] (scale pannum)</td></tr>
      <tr><td><code>a * b</code></td><td>TypeError</td><td>[12 12] (element-wise, dot product illa)</td></tr>
      <tr><td><code>a + 10</code></td><td>TypeError</td><td>[13 14] (<b>broadcasting</b>: ovvoru entry-kkum 10 add aagum)</td></tr>
      <tr><td><code>np.dot(a, b)</code> illa <code>a @ b</code></td><td>24 (NumPy lists-a maathidum)</td><td>24</td></tr>
      <tr><td><code>np.linalg.norm(a)</code>, <code>np.linalg.norm(a, 1)</code></td><td>5.0, 7.0</td><td>5.0, 7.0</td></tr></table>
    <p><b>Vectorised vs loop:</b> <code>for i in range(len(a)): d = d + a[i] * b[i]</code> loop ovvoru entry-kkum oru Python step odum. <code>a @ b</code> mottha velaiyayum fast compiled code-kitta kudukkum: oru million entries-ku adikkadi <b>50-la irundhu 100 madangu fast</b>, adhuvum padikka easy-aana oru line. "Vectorised" = Python loop illaama, mottha arrays mela ezhudhunadhu.</p>
    <div class="remember"><b>Nyaabagam vechukkonga:</b> <code>a * b</code> element-wise; dot product <code>a @ b</code> illa <code>(a * b).sum()</code>. Purinjukka loop version-a oru thadava ezhudhunga, appuram NumPy use pannunga.</div>`,
    help: { say: 'Lists treat + as "join" and * as "repeat". Arrays treat them as vector maths, entry by entry. A single number next to an array is stretched (broadcast) to every entry.',
      words: [['Element-wise', L2s('done separately for each matching pair of entries', 'ovvoru matching jodi entries-kkum thani thaniyaa')], ['Broadcasting', L2s('NumPy repeats a scalar (or a smaller array) to match the bigger one', 'NumPy scalar-a (illa chinna array-a) periya array-ku match aaga repeat pannum')], ['Vectorised', L2s('working on whole arrays without a Python loop', 'Python loop illaama mottha arrays mela work pannuradhu')]],
      steps: [['Element-wise product.', R`(3, 4) * (4, 3) = (12, 12)`], ['Its sum is the dot product.', R`12 + 12 = 24 = \mathbf{a}\cdot\mathbf{b}`], ['Broadcasting a scalar.', R`(3, 4) + 10 = (13, 14)`], ['Norms.', R`\|(3, 4)\|_2 = 5.0,\quad \|(3, 4)\|_1 = 7.0`]],
      answer: 'Use arrays for vector maths: a + b, 2 * a, a @ b, np.linalg.norm(a).',
      tg: { say: 'Lists + -a "join" nu-um * -a "repeat" nu-um eduthukkum. Arrays adha vector maths-aa, entry by entry eduthukkum. Array pakkathula irukura oru number ovvoru entry-kkum stretch (broadcast) aagum.',
        steps: ['Element-wise product.', 'Adhoda sum = dot product.', 'Scalar broadcast.', 'Norms.'],
        answer: 'Vector maths-ku arrays use pannunga: a + b, 2 * a, a @ b, np.linalg.norm(a).' } },
    check: { q: 'a = np.array([1, 2]). What does print(a * a) show?', opts: ['[1 4]', '5', '[1, 2, 1, 2]'], ans: 0,
      why: 'For arrays, * is element-wise: (1·1, 2·2) = [1 4]. The dot product would be a @ a = 5. [1, 2, 1, 2] is what a list does with * 2.', hint: '* on arrays multiplies matching entries but does not add.',
      tg: { q: 'a = np.array([1, 2]). print(a * a) enna kaattum?', why: 'Arrays-ku * element-wise: (1·1, 2·2) = [1 4]. Dot product a @ a = 5. [1, 2, 1, 2] list * 2 pannum.', hint: 'Arrays-la * matching entries-a multiply pannum, add pannaadhu.' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write / do</th><th>What happens</th><th>Fix</th></tr>
    <tr><td><code>[3, 4] + [4, 3]</code> with lists</td><td>[3, 4, 4, 3]: the lists are joined, not added.</td><td>Use <code>np.array</code>, or a loop / list comprehension.</td></tr>
    <tr><td><code>a * b</code> on lists</td><td><b>TypeError</b>: can't multiply sequence by non-int.</td><td><code>np.array(a) * np.array(b)</code>, or <code>sum(x * y for x, y in zip(a, b))</code> for the dot product.</td></tr>
    <tr><td>Thinking <code>a * b</code> (arrays) is the dot product</td><td>You get a vector [12 12], not 24.</td><td><code>a @ b</code> or <code>np.dot(a, b)</code>.</td></tr>
    <tr><td>Norm without the square root</td><td>|(3, 4)| = 25 instead of 5.</td><td><code>math.sqrt(...)</code> or <code>np.linalg.norm</code>.</td></tr>
    <tr><td>Forgetting absolute values in L1</td><td>|(3, −4)|₁ = −1 instead of 7.</td><td><code>sum(abs(x) for x in v)</code>.</td></tr>
    <tr><td>Vectors of different length</td><td><b>ValueError: shapes not aligned</b>, or a silent wrong answer with <code>zip</code>.</td><td>Check <code>len(a) == len(b)</code> first.</td></tr>
    <tr><td>Cosine of a zero vector</td><td><b>ZeroDivisionError</b> or <code>nan</code>.</td><td>If a length is 0, return 0 (or report it).</td></tr>
    <tr><td><code>math.acos(c)</code> printed as the angle</td><td>0.2838 (radians), not 16.26°.</td><td><code>math.degrees(math.acos(c))</code>.</td></tr>
    <tr><td>By hand: (−1) × 0 or (−4)(−3) sign slips</td><td>Wrong dot product, so a wrong angle.</td><td>Put negative numbers in brackets and multiply pair by pair.</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu / pannuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td>Lists-oda <code>[3, 4] + [4, 3]</code></td><td>[3, 4, 4, 3]: lists join aagudhu, add aagala.</td><td><code>np.array</code> use pannunga, illa loop / list comprehension.</td></tr>
    <tr><td>Lists mela <code>a * b</code></td><td><b>TypeError</b>: can't multiply sequence by non-int.</td><td><code>np.array(a) * np.array(b)</code>, illa dot product-ku <code>sum(x * y for x, y in zip(a, b))</code>.</td></tr>
    <tr><td><code>a * b</code> (arrays) dhaan dot product nu nenaikkuradhu</td><td>24 illa, [12 12] vector varum.</td><td><code>a @ b</code> illa <code>np.dot(a, b)</code>.</td></tr>
    <tr><td>Square root illaama norm</td><td>|(3, 4)| = 5-ku badhila 25.</td><td><code>math.sqrt(...)</code> illa <code>np.linalg.norm</code>.</td></tr>
    <tr><td>L1-la absolute values marandhudradhu</td><td>|(3, −4)|₁ = 7-ku badhila −1.</td><td><code>sum(abs(x) for x in v)</code>.</td></tr>
    <tr><td>Vera vera length vectors</td><td><b>ValueError: shapes not aligned</b>, illa <code>zip</code>-oda sathamillaama thappu answer.</td><td>Modhalla <code>len(a) == len(b)</code> check pannunga.</td></tr>
    <tr><td>Zero vector-oda cosine</td><td><b>ZeroDivisionError</b> illa <code>nan</code>.</td><td>Length 0-na 0 return pannunga (illa sollunga).</td></tr>
    <tr><td><code>math.acos(c)</code>-a angle-aa print pannuradhu</td><td>16.26° illa, 0.2838 (radians).</td><td><code>math.degrees(math.acos(c))</code>.</td></tr>
    <tr><td>Kaila: (−1) × 0, (−4)(−3) sign thappu</td><td>Dot product thappu, so angle-um thappu.</td><td>Negative numbers-a brackets-la podunga, jodi jodiyaa multiply pannunga.</td></tr></table>`,
    help: { say: 'Most mistakes come from treating lists like vectors, forgetting the square root or the absolute values, mixing up element-wise product and dot product, and radians vs degrees.',
      steps: [['Forgot the square root.', R`3^2 + 4^2 = 25 \;\ne\; \|(3,4)\| = 5`], ['Forgot the absolute values in L1.', R`3 + (-4) = -1 \;\ne\; |3| + |-4| = 7`], ['Element-wise product is not the dot product.', R`(3,4) * (4,3) = (12, 12),\quad (3,4)\cdot(4,3) = 24`], ['Radians vs degrees.', R`\cos^{-1}(0.96) = 0.2838 \text{ rad} = 16.26^\circ`]],
      answer: 'Arrays for vector maths, sqrt in L2, abs in L1, @ for the dot product, degrees for the answer.',
      tg: { say: 'Perumbaalum thappugal: lists-a vectors maadhiri use pannuradhu, square root illa absolute values marandhudradhu, element-wise product-um dot product-um kozhappuradhu, radians vs degrees.',
        steps: ['Square root marandhadhu.', 'L1-la absolute values marandhadhu.', 'Element-wise product dot product illa.', 'Radians vs degrees.'],
        answer: 'Vector maths-ku arrays, L2-la sqrt, L1-la abs, dot product-ku @, answer degrees-la.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', real: true, t: 'Trace the cosine function, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('We run <code>cosine(priya, movie)</code> for Priya (4, 0, 3) and Movie X (3, 0, 4). <b>Left:</b> the code, the lit line runs now. <b>Top:</b> the two lists, the pair being multiplied, and the output. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', 'Priya (4, 0, 3), Movie X (3, 0, 4)-ku <code>cosine(priya, movie)</code> run pannrom. <b>Left:</b> code, light aana line ippo run aagudhu. <b>Mela:</b> rendu lists, multiply aagura jodi, output. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The loop is the Σ of the dot product: one round per component. The two square roots are the lengths. The last line is the cosine formula.',
      symbols: [['<code>d</code>', L2s('the dot product, added up round by round', 'dot product, round by round add aagudhu'), '0 → 12 → 12 → 24'], ['<code>i</code>', L2s('the position being multiplied', 'multiply aagura position'), '0, 1, 2'], ['<code>na</code>, <code>nb</code>', L2s('the lengths of a and b', 'a, b-oda lengths'), '5.0, 5.0']],
      steps: [['i = 0: multiply the first entries.', R`d = 0 + 4 \times 3 = 12`], ['i = 1: the second entries.', R`d = 12 + 0 \times 0 = 12`], ['i = 2: the third entries.', R`d = 12 + 3 \times 4 = 24`], ['Lengths.', R`na = \sqrt{16 + 0 + 9} = 5,\quad nb = \sqrt{9 + 0 + 16} = 5`], ['Return the cosine.', R`\frac{24}{5 \times 5} = 0.96`]],
      answer: 'cosine([4, 0, 3], [3, 0, 4]) = 0.96, the same as by hand.',
      tg: { say: 'Loop = dot product-oda Σ: ovvoru component-kkum oru round. Rendu square roots = lengths. Kadaisi line = cosine formula.',
        steps: ['i = 0: first entries multiply.', 'i = 1: second entries.', 'i = 2: third entries.', 'Lengths.', 'Cosine return.'],
        answer: 'cosine([4, 0, 3], [3, 0, 4]) = 0.96, kaila vandha adhe answer.' } } },
];

/* ---------- Maths lab helpers ---------- */
const addv = (a, b) => a.map((x, i) => x + b[i]), subv = (a, b) => a.map((x, i) => x - b[i]), scal = (c, a) => a.map(x => c * x);
const prodTex = (a, b) => a.map((x, i) => `${pn(x)}\\times${pn(b[i])}`).join(' + ');
const sqTex = v => v.map(x => `${pn(x)}^2`).join(' + ');
const zoneCos = c => c >= 0.7 ? 'ok' : c > -1e-9 ? 'mid' : 'bad';
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const COS_BANDS = [{ x1: -1, x2: 0, color: '#c9403a', label: '❌ opposite' }, { x1: 0, x2: 0.7, color: '#d97706', label: '⚠ partly' }, { x1: 0.7, x2: 1, color: '#0f766e', label: '✅ similar' }];
const meterPlot = (host, x, bands, xlabel) => MK.plot(host, { x, y: [0, 1], w: 520, h: 140, xlabel, bands, points: [] });

/* ---------- Maths lab ---------- */
const MATHLAB = [
  { t: 'Vector playground: a, b, a + b and the angle', tag: 'Step 1',
    intro: { word: 'Vectors as arrows, and the angle between them', plain: 'Two arrows from the origin. Their sum is "walk a, then walk b". Their dot product, divided by both lengths, tells how much they point the same way.',
      maths: `${T(R`\mathbf{a}+\mathbf{b} = (a_1+b_1, a_2+b_2)`)}, ${T(R`\mathbf{a}\cdot\mathbf{b} = a_1b_1 + a_2b_2`)}, ${T(R`\cos\theta = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{a}\|\|\mathbf{b}\|}`)}.`,
      ml: 'Cosine similarity is how recommenders, search engines and face unlock decide "these two are alike". Values near 1 = similar, 0 = unrelated, negative = opposite.',
      eg: 'a = (3, 1), b = (1, 2): a + b = (4, 3), a · b = 5, cos θ = 0.7071, θ = 45°.',
      tg: { plain: 'Origin-la irundhu rendu arrows. Avanga sum = "a nadandhu, appuram b nadakkuradhu". Avanga dot product-a rendu lengths-aalum divide panna, evlo ore direction-la point pannudhu nu theriyum.',
        maths: `${T(R`\mathbf{a}+\mathbf{b} = (a_1+b_1, a_2+b_2)`)}, ${T(R`\mathbf{a}\cdot\mathbf{b} = a_1b_1 + a_2b_2`)}, ${T(R`\cos\theta = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{a}\|\|\mathbf{b}\|}`)}.`,
        ml: 'Recommenders, search engines, face unlock "idhu rendum ore maadhiri" nu decide panradhu cosine similarity vechu dhaan. 1-ku kitta = similar, 0 = sambandham illa, negative = opposite.',
        eg: 'a = (3, 1), b = (1, 2): a + b = (4, 3), a · b = 5, cos θ = 0.7071, θ = 45°.' } },
    say: 'Move the four sliders. Blue = a, purple = b, green dashed = a + b (b moved to the tip of a), orange = the shadow (projection) of a on b. The meter shows cos θ in its zone, the table shows what the dot product would be if b turned around a. Then take the tour.',
    say_tg: 'Naalu sliders-a nagatthunga. Blue = a, purple = b, green dashed = a + b (b-a a-oda nuni-ku nagatthi), orange = b mela a-oda nizhal (projection). Meter cos θ-a adhoda zone-la kaattum, table b a-va sutthi thirumbunaa dot product evlo aagum nu kaattum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div></div><div><div class="sl"></div><div class="meter"></div><div class="zlegend"><span class="z-ok">✅ ${L2('cos θ ≥ 0.7: point the same way (similar)', 'cos θ ≥ 0.7: ore direction (similar)')}</span><span class="z-mid">⚠ ${L2('0 ≤ cos θ < 0.7: partly similar; 0 = perpendicular', '0 ≤ cos θ < 0.7: konjam similar; 0 = perpendicular')}</span><span class="z-bad">❌ ${L2('cos θ < 0: pointing against each other', 'cos θ < 0: ethir ethira point pannudhu')}</span></div><div class="zv"></div></div></div><div class="mlwork"></div><div class="tourh"></div><div class="outlab">${L2('If b turned around a, keeping both lengths (impact table)', 'b, a-va sutthi thirumbunaa, rendu lengths-um maaraama (impact table)')}</div><div class="imp"></div>`;
      const V = EQ(-6, 8, -5, 520, 440);
      const pl = MK.plot(el.querySelector('.plothost'), Object.assign({ xlabel: 'x', ylabel: 'y' }, V));
      const mt = meterPlot(el.querySelector('.meter'), [-1, 1], COS_BANDS, 'cos θ');
      const a = [3, 1], b = [1, 2];
      const pic = (A, B, o = {}) => {
        const s = addv(A, B), segs = [], pts = [];
        const nb2 = dot(B, B), pr = nb2 ? scal(dot(A, B) / nb2, B) : [0, 0];
        if (o.proj !== false && nb2 && norm(A)){ segs.push({ x1: A[0], y1: A[1], x2: pr[0], y2: pr[1], color: C.g, dash: true, width: 1.5 }, ...arrow(0, 0, pr[0], pr[1], C.p, { width: 6 })); }
        if (o.sum !== false){ segs.push(...arrow(A[0], A[1], s[0], s[1], C.b, { dash: true, width: 1.5 }), ...arrow(0, 0, s[0], s[1], C.s, { dash: true, width: 2.5 })); pts.push({ x: s[0], y: s[1], r: 3, color: C.s, label: `a+b ${vs(s)}` }); }
        segs.push(...arrow(0, 0, A[0], A[1], C.a), ...arrow(0, 0, B[0], B[1], C.b));
        pts.push({ x: A[0], y: A[1], r: 3, color: C.a, label: `a ${vs(A)}` }, { x: B[0], y: B[1], r: 3, color: C.b, label: `b ${vs(B)}`, left: B[0] < 0 });
        return { segs, points: pts, texts: o.texts || [] };
      };
      const go = () => {
        const na = norm(a), nb = norm(b), d = dot(a, b), s = addv(a, b);
        pl.draw(pic(a, b));
        const zv = el.querySelector('.zv'), work = el.querySelector('.mlwork');
        let h = tex(`\\mathbf{a}+\\mathbf{b} = (${nf(a[0])} + ${pn(b[0])},\\ ${nf(a[1])} + ${pn(b[1])}) = ${vt(s)}`);
        h += tex(`\\mathbf{a}\\cdot\\mathbf{b} = ${prodTex(a, b)} = ${nf(d)}`);
        h += tex(`\\|\\mathbf{a}\\| = \\sqrt{${sqTex(a)}} = ${f4(na)},\\qquad \\|\\mathbf{b}\\| = \\sqrt{${sqTex(b)}} = ${f4(nb)}`);
        if (!na || !nb){
          zv.innerHTML = `<div class="zverdict z-bad">${L2('❌ <b>A zero vector</b> has no direction, so the angle and the cosine are not defined (division by 0). Move it away from (0, 0).', '❌ <b>Zero vector</b>-ku direction illa, so angle-um cosine-um define aagaadhu (0-aal divide). Adha (0, 0)-la irundhu nagatthunga.')}</div>`;
          mt.draw({ points: [] }); work.innerHTML = h; el.querySelector('.imp').innerHTML = ''; return;
        }
        const c = d / (na * nb), th = degOf(c), z = zoneCos(c);
        h += tex(`\\cos\\theta = \\frac{${nf(d)}}{${f4(na)} \\times ${f4(nb)}} = ${f4(c)},\\qquad \\theta = \\cos^{-1}(${f4(c)}) = ${f2(th)}^\\circ`);
        h += tex(`\\text{comp}_{\\mathbf{b}}\\,\\mathbf{a} = \\frac{${nf(d)}}{${f4(nb)}} = ${f4(d / nb)},\\qquad \\text{proj}_{\\mathbf{b}}\\,\\mathbf{a} = \\frac{${nf(d)}}{${nf(nb * nb)}}${vt(b)} = ${vt(scal(d / (nb * nb), b))}`);
        work.innerHTML = `<div class="mlbig">θ = ${f2(th)}° · cos θ = ${f3(c)}</div>` + h;
        mt.draw({ points: [{ x: c, y: 0.5, label: f3(c), left: c > 0.6 }] });
        const perp = Math.abs(d) < 1e-9;
        zv.innerHTML = `<div class="zverdict z-${z}">${perp ? L2('⚠ <b>Perpendicular</b>: a · b = 0, so θ = 90°. These two vectors share nothing (orthogonal).', '⚠ <b>Perpendicular</b>: a · b = 0, so θ = 90°. Indha rendu vectors-kkum onnum common illa (orthogonal).')
          : z === 'ok' ? L2(`✅ <b>Similar</b>: cos θ = ${f3(c)}, the arrows are only ${f2(th)}° apart.`, `✅ <b>Similar</b>: cos θ = ${f3(c)}, arrows naduvula ${f2(th)}° mattum.`)
          : z === 'mid' ? L2(`⚠ <b>Partly similar</b>: cos θ = ${f3(c)} (θ = ${f2(th)}°). They agree a little.`, `⚠ <b>Konjam similar</b>: cos θ = ${f3(c)} (θ = ${f2(th)}°). Konjam othu pogudhu.`)
          : L2(`❌ <b>Opposite-ish</b>: cos θ = ${f3(c)} (θ = ${f2(th)}°). The dot product is negative: b points against a, and the shadow of a falls backwards.`, `❌ <b>Opposite maadhiri</b>: cos θ = ${f3(c)} (θ = ${f2(th)}°). Dot product negative: b, a-ku ethira point pannudhu, a-oda nizhal pinnaadi vizhudhu.`)}</div>`;
        const ANG = [0, 30, 60, 90, 120, 150, 180], near = ANG.reduce((p, q) => Math.abs(q - th) < Math.abs(p - th) ? q : p);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>θ</th><th>cos θ</th><th>a · b = |a| |b| cos θ</th><th>zone</th></tr>${ANG.map(t => { const ct = rnd(Math.cos(t * Math.PI / 180), 4); return `<tr class="${t === near ? 'cur' : ''}"><td>${t}°</td><td>${f3(ct)}</td><td>${f4(na)} × ${f4(nb)} × ${f3(ct)} = ${f3(na * nb * ct)}</td><td>${Math.abs(ct) < 1e-9 ? '⚠ 90°' : ZI[zoneCos(ct)]}</td></tr>`; }).join('')}</table><p class="stepinfo">${L2(`The lit row is the angle nearest to now (${f2(th)}°). Same lengths, only the angle changes, and the dot product goes from +${f3(na * nb)} to −${f3(na * nb)}.`, `Light aana row = ippo irukura angle-ku (${f2(th)}°) kitta irukuradhu. Lengths maaraadhu, angle mattum maarudhu; dot product +${f3(na * nb)}-la irundhu −${f3(na * nb)} varaikkum pogudhu.`)}</p>`;
      };
      const sl = el.querySelector('.sl');
      [['a₁', a, 0], ['a₂', a, 1], ['b₁', b, 0], ['b₂', b, 1]].forEach(([lab, v, i]) => MK.slider(sl, { label: lab, min: -4, max: 4, step: 0.5, value: v[i], onInput: x => { v[i] = x; go(); } }));
      go();
      const A = [3, 1], B = [1, 2];
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Two arrows.</b> a = (3, 1): 3 right, 1 up. b = (1, 2): 1 right, 2 up.', '<b>1 · Rendu arrows.</b> a = (3, 1): 3 right, 1 up. b = (1, 2): 1 right, 2 up.'), tex: R`\mathbf{a} = (3, 1),\quad \mathbf{b} = (1, 2)`, draw: pic(A, B, { sum: false, proj: false }) },
        { t: L2('<b>2 · Tip to tail.</b> Walk a, then walk b from where you stopped: you end at (4, 3), the same as adding the components.', '<b>2 · Tip to tail.</b> a nadandhu, nikkura idathula irundhu b nadandhaa (4, 3)-la mudiyum, components add panna maadhiriye.'), tex: R`(3, 1) + (1, 2) = (4, 3)`, draw: pic(A, B, { proj: false }) },
        { t: L2('<b>3 · Dot product and angle.</b> Multiply matching entries and add; divide by both lengths.', '<b>3 · Dot product, angle.</b> Matching entries multiply panni add; rendu lengths-aalum divide.'), tex: R`\cos\theta = \frac{3(1) + 1(2)}{\sqrt{10}\,\sqrt{5}} = \frac{5}{7.0711} = 0.7071 \Rightarrow \theta = 45^\circ`, draw: pic(A, B, { sum: false, proj: false }) },
        { t: L2('<b>4 · Perpendicular.</b> Turn b to (−1, 3): the products cancel and the dot product is 0, so the angle is 90°.', '<b>4 · Perpendicular.</b> b-a (−1, 3)-ku thirupunga: products cancel aagi dot product 0, so angle 90°.'), tex: R`(3, 1)\cdot(-1, 3) = -3 + 3 = 0`, draw: pic(A, [-1, 3], { sum: false, proj: false }) },
        { t: L2('<b>5 · Opposite.</b> b = −a = (−3, −1) points straight back: cos θ = −1, θ = 180°.', '<b>5 · Opposite.</b> b = −a = (−3, −1) nera pinnaadi point pannum: cos θ = −1, θ = 180°.'), tex: R`\frac{(3,1)\cdot(-3,-1)}{\sqrt{10}\sqrt{10}} = \frac{-10}{10} = -1`, draw: pic(A, [-3, -1], { sum: false, proj: false }) },
        { t: L2('<b>6 · The shadow.</b> The projection of a on b (orange) is (1, 2): here exactly b, because a · b = |b|² = 5. The grey dashed line meets b at a right angle.', '<b>6 · Nizhal.</b> b mela a-oda projection (orange) (1, 2): inga sariyaa b, yenna a · b = |b|² = 5. Grey dashed line b-a right angle-la sandhikkudhu.'), tex: R`\text{proj}_{\mathbf{b}}\mathbf{a} = \tfrac{5}{5}(1, 2) = (1, 2)`, draw: pic(A, B, { sum: false }) },
      ], { title: L2('How the formulas work on this picture', 'Formulas indha picture-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Distance and the nearest neighbour (L2 and L1)', tag: 'k-NN preview',
    intro: { word: 'Euclidean and Manhattan distance', plain: 'Each student is a point (study hours, attendance). The distance between two students is the length of the gap between their points. The nearest students are the most similar.',
      maths: `${T(R`d_2(\mathbf{p},\mathbf{q}) = \sqrt{(p_1-q_1)^2 + (p_2-q_2)^2}`)}, ${T(R`d_1(\mathbf{p},\mathbf{q}) = |p_1-q_1| + |p_2-q_2|`)}.`,
      ml: 'k-nearest-neighbours (a classic ML method) predicts the label of a new example from its nearest training examples. If even the nearest one is far away, the prediction is weak.',
      eg: 'New student (6, 5): P2 (6, 7) is at distance 2, the nearest, so 1-NN predicts Pass.',
      tg: { plain: 'Ovvoru student-um oru point (padikkura neram, attendance). Rendu students naduvula distance = avanga points naduvula irukura gap-oda length. Kitta irukura students dhaan romba similar.',
        maths: `${T(R`d_2(\mathbf{p},\mathbf{q}) = \sqrt{(p_1-q_1)^2 + (p_2-q_2)^2}`)}, ${T(R`d_1(\mathbf{p},\mathbf{q}) = |p_1-q_1| + |p_2-q_2|`)}.`,
        ml: 'k-nearest-neighbours (oru classic ML method) pudhu example-oda label-a adhukku kitta irukura training examples vechu predict pannum. Kitta irukuradhe dhooram-na prediction weak.',
        eg: 'Pudhu student (6, 5): P2 (6, 7) distance 2-la, romba kitta, so 1-NN Pass nu predict pannum.' } },
    say: 'Move the new student (orange) with the two sliders. Grey lines go to the 4 known students (green = Pass, red = Fail); the nearest one gets a thick line. The meter shows how near the nearest neighbour is; the table has every distance with its working.',
    say_tg: 'Pudhu student-a (orange) rendu sliders-aal nagatthunga. Grey lines therinja 4 students-ku pogum (green = Pass, red = Fail); romba kitta irukuravarukku thick line. Meter nearest neighbour evlo kitta nu kaattum; table-la ovvoru distance-um working-oda irukku.',
    widget(el){
      const TRAIN = [['P1', [8, 9], 'Pass'], ['P2', [6, 7], 'Pass'], ['P3', [2, 3], 'Fail'], ['P4', [3, 6], 'Fail']];
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div></div><div><div class="sl"></div><div class="meter"></div><div class="zlegend"><span class="z-ok">✅ ${L2('nearest within 1.5: a close neighbour, trust the vote', '1.5-kulla nearest: kitta neighbour, vote-a nambalaam')}</span><span class="z-mid">⚠ ${L2('1.5 to 3: careful', '1.5–3: care-aa')}</span><span class="z-bad">❌ ${L2('more than 3: nobody is near, the guess is weak', '3-ku mela: yaarum kitta illa, guess weak')}</span></div><div class="zv"></div></div></div><div class="mlwork"></div><div class="tourh"></div><div class="outlab">${L2('Distance to every known student (impact table: the nearest is lit)', 'Ovvoru therinja student-kkum distance (impact table: nearest light aagum)')}</div><div class="imp"></div>`;
      const V = EQ(0, 11, 0, 480, 470);
      const pl = MK.plot(el.querySelector('.plothost'), Object.assign({ xlabel: 'study hours per day', ylabel: 'attendance (× 10 %)' }, V));
      const mt = meterPlot(el.querySelector('.meter'), [0, 6], [{ x1: 0, x2: 1.5, color: '#0f766e', label: '✅' }, { x1: 1.5, x2: 3, color: '#d97706', label: '⚠' }, { x1: 3, x2: 6, color: '#c9403a', label: '❌' }], 'distance to the nearest student');
      const q = [6, 5];
      const pic = (Q, hiName, extra = []) => {
        const ds = TRAIN.map(([n, p]) => ({ n, d: dist(p, Q) })), best = ds.reduce((m, o) => o.d < m.d - 1e-12 ? o : m);
        const hi = hiName === undefined ? best.n : hiName;
        return { segs: TRAIN.map(([n, p]) => ({ x1: Q[0], y1: Q[1], x2: p[0], y2: p[1], color: n === hi ? '#d97706' : '#98a2b3', width: n === hi ? 4 : 1.5, dash: n !== hi })).concat(extra),
          points: TRAIN.map(([n, p, l]) => ({ x: p[0], y: p[1], color: l === 'Pass' ? C.s : C.r, label: `${n} ${l}` })).concat([{ x: Q[0], y: Q[1], color: C.p, r: 8, label: `new ${vs(Q)}`, left: Q[0] > 7 }]) };
      };
      const go = () => {
        const rows = TRAIN.map(([n, p, l]) => { const g = subv(p, q); return { n, p, l, g, d2: norm(g), d1: l1(g) }; });
        const order = rows.slice().sort((x, y) => x.d2 - y.d2), best = order[0], ties = order.filter(r => Math.abs(r.d2 - best.d2) < 1e-9);
        pl.draw(pic(q));
        mt.draw({ points: [{ x: Math.min(best.d2, 5.9), y: 0.5, label: f3(best.d2), left: best.d2 > 4 }] });
        const z = best.d2 <= 1.5 ? 'ok' : best.d2 <= 3 ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>${best.n}</b> is only ${f3(best.d2)} away: a close neighbour. 1-NN says <b>${best.l}</b>.`, `✅ <b>${best.n}</b> ${f3(best.d2)} dhooram mattum: kitta irukura neighbour. 1-NN <b>${best.l}</b> sollum.`)
          : z === 'mid' ? L2(`⚠ The nearest, <b>${best.n}</b>, is ${f3(best.d2)} away. 1-NN says <b>${best.l}</b>, but check more neighbours.`, `⚠ Nearest <b>${best.n}</b>, ${f3(best.d2)} dhooram. 1-NN <b>${best.l}</b> sollum, aana innum neighbours paarunga.`)
          : L2(`❌ Even the nearest, <b>${best.n}</b>, is ${f3(best.d2)} away. 1-NN says <b>${best.l}</b>, but this new student is unlike anyone we know.`, `❌ Nearest <b>${best.n}</b>-e ${f3(best.d2)} dhooram. 1-NN <b>${best.l}</b> sollum, aana indha pudhu student therinja yaar maadhiriyum illa.`)}${ties.length > 1 ? L2(` (Tie: ${ties.map(r => r.n).join(' and ')} are equally near.)`, ` (Tie: ${ties.map(r => r.n).join(', ')} ore dhooram.)`) : ''}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('Nearest', 'Nearest')}: ${best.n} (${best.l}) · d = ${f3(best.d2)}</div>` + tex(`d_2 = \\sqrt{(${nf(best.p[0])} - ${nf(q[0])})^2 + (${nf(best.p[1])} - ${nf(q[1])})^2} = \\sqrt{${nf(best.g[0] ** 2)} + ${nf(best.g[1] ** 2)}} = ${f4(best.d2)}`) + tex(`d_1 = |${nf(best.g[0])}| + |${nf(best.g[1])}| = ${nf(best.d1)}`);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('student', 'student')}</th><th>${L2('point', 'point')}</th><th>${L2('label', 'label')}</th><th>p − q</th><th>${L2('Euclidean', 'Euclidean')} d₂</th><th>${L2('Manhattan', 'Manhattan')} d₁</th><th>${L2('rank', 'rank')}</th></tr>${rows.map(r => `<tr class="${r === best ? 'cur' : ''}"><td>${r.n}</td><td>${vs(r.p)}</td><td>${r.l}</td><td>${vs(r.g)}</td><td>√${nf(r.g[0] ** 2 + r.g[1] ** 2)} = ${f3(r.d2)}</td><td>${nf(r.d1)}</td><td>${order.indexOf(r) + 1}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: L2('new: study hours', 'pudhu: padikkura neram'), min: 0, max: 10, step: 0.5, value: q[0], onInput: v => { q[0] = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: L2('new: attendance', 'pudhu: attendance'), min: 0, max: 10, step: 0.5, value: q[1], onInput: v => { q[1] = v; go(); } });
      go();
      const Q0 = [6, 5];
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Four known students.</b> Each is a 2-D feature vector (study hours, attendance) with a label.', '<b>1 · Naalu therinja students.</b> Ovvoruthavarum label irukura 2-D feature vector (padikkura neram, attendance).'), tex: R`P_1(8,9),\ P_2(6,7) \to \text{Pass};\quad P_3(2,3),\ P_4(3,6) \to \text{Fail}`, draw: { segs: [], points: pic(Q0).points.slice(0, 4) } },
        { t: L2('<b>2 · A new student</b> at (6, 5). Who is most like this student?', '<b>2 · Pudhu student</b> (6, 5)-la. Indha student yaar maadhiri?'), tex: R`\mathbf{q} = (6, 5)`, draw: { segs: [], points: pic(Q0).points } },
        { t: L2('<b>3 · Gap to P2</b> is (0, 2): straight up by 2. Distance 2.', '<b>3 · P2-ku gap</b> (0, 2): nera 2 mela. Distance 2.'), tex: R`\sqrt{0^2 + 2^2} = 2`, draw: pic(Q0, 'P2') },
        { t: L2('<b>4 · Gap to P4</b> is (−3, 1). Pythagoras: √10.', '<b>4 · P4-ku gap</b> (−3, 1). Pythagoras: √10.'), tex: R`\sqrt{(-3)^2 + 1^2} = \sqrt{10} = 3.162`, draw: pic(Q0, 'P4') },
        { t: L2('<b>5 · Manhattan to P4</b>: walk 3 left and 1 up = 4 blocks. Always ≥ the straight line.', '<b>5 · P4-ku Manhattan</b>: 3 left, 1 up nadandhaa = 4 blocks. Eppovum nera line-ai vida adhigam illa equal.'), tex: R`|-3| + |1| = 4 \ \ge\ 3.162`, draw: pic(Q0, 'P4', [{ x1: 6, y1: 5, x2: 3, y2: 5, color: C.b, width: 3 }, { x1: 3, y1: 5, x2: 3, y2: 6, color: C.b, width: 3 }]) },
        { t: L2('<b>6 · The vote.</b> P2 (Pass) is nearest (2 < 3.162 < 4.472 = 4.472), so 1-NN predicts Pass.', '<b>6 · Vote.</b> P2 (Pass) dhaan nearest (2 < 3.162 < 4.472 = 4.472), so 1-NN Pass predict pannum.'), tex: R`\arg\min_i d(\mathbf{q}, P_i) = P_2 \Rightarrow \text{Pass}`, draw: pic(Q0) },
      ], { title: L2('How distance works on this graph', 'Distance indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Projection: the shadow of a on b', tag: 'Angle and shadow',
    intro: { word: 'Scalar projection', plain: 'How far does a reach in the direction of b? Shine a light straight down on b and measure the shadow of a. It shrinks as the angle grows, is 0 at 90° and negative beyond.',
      maths: `${T(R`\text{comp}_{\mathbf{b}}\mathbf{a} = \|\mathbf{a}\|\cos\theta = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|}`)}, ${T(R`\text{proj}_{\mathbf{b}}\mathbf{a} = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|^2}\mathbf{b}`)}.`,
      ml: 'Linear regression and PCA are projections. A neuron\'s w · x is |w| × (shadow of x on w): large when x points along w.',
      eg: '|a| = 4, θ = 60°: shadow = 4 × 0.5 = 2; with b = (4, 0), a · b = 8.',
      tg: { plain: 'b direction-la a evlo dhooram poagudhu? b mela nera mela irundhu light adichu a-oda nizhal-a measure pannunga. Angle periyadha aaga aaga nizhal chinnadhaagum, 90°-la 0, adhukku mela negative.',
        maths: `${T(R`\text{comp}_{\mathbf{b}}\mathbf{a} = \|\mathbf{a}\|\cos\theta = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|}`)}, ${T(R`\text{proj}_{\mathbf{b}}\mathbf{a} = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|^2}\mathbf{b}`)}.`,
        ml: 'Linear regression-um PCA-um projections dhaan. Neuron-oda w · x = |w| × (w mela x-oda nizhal): x, w direction-la irundhaa periyadhu.',
        eg: '|a| = 4, θ = 60°: nizhal = 4 × 0.5 = 2; b = (4, 0)-na a · b = 8.' } },
    say: 'b is fixed along the x-axis (length 4). Move the angle θ and the length of a. Top: the arrows and the orange shadow. Bottom: the shadow |a| cos θ for every angle, with the zones. Then take the tour.',
    say_tg: 'b x-axis-la fixed (length 4). Angle θ-um a-oda length-um nagatthunga. Mela: arrows, orange nizhal. Keezha: ovvoru angle-kkum nizhal |a| cos θ, zones-oda. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="plot2"></div><div class="zlegend"><span class="z-ok">✅ ${L2('θ < 60°: a mostly along b (shadow more than half of |a|)', 'θ < 60°: a perumbaalum b direction-la (nizhal |a|-la paadhikku mela)')}</span><span class="z-mid">⚠ ${L2('60° to 90°: only a little along b', '60°–90°: b direction-la konjam mattum')}</span><span class="z-bad">❌ ${L2('more than 90°: a points against b (negative shadow)', '90°-ku mela: a, b-ku ethira (negative nizhal)')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Shadow at standard angles (impact table)', 'Standard angles-la nizhal (impact table)')}</div><div class="imp"></div>`;
      const BV = [4, 0], V = EQ(-5.5, 5.5, -1, 520, 330);
      const pl = MK.plot(el.querySelector('.plothost'), Object.assign({ xlabel: 'x', ylabel: 'y' }, V));
      const BANDS = [{ x1: 0, x2: 60, color: '#0f766e', label: '✅' }, { x1: 60, x2: 90, color: '#d97706', label: '⚠' }, { x1: 90, x2: 180, color: '#c9403a', label: '❌' }];
      let th = 60, la = 4;
      const fn = () => [{ f: t => la * Math.cos(t * Math.PI / 180), color: C.p, width: 3, label: '|a| cos θ' }];
      const p2 = MK.plot(el.querySelector('.plot2'), { x: [0, 180], y: [-5.5, 5.5], w: 520, h: 300, xlabel: 'θ (degrees)', ylabel: 'shadow', bands: BANDS, fns: fn(), hlines: [{ y: 0, color: '#667085' }] });
      const arrows = (t, L) => { const r = t * Math.PI / 180, A = [L * Math.cos(r), L * Math.sin(r)], s = A[0];
        return { segs: [...arrow(0, 0, BV[0], BV[1], C.b), { x1: A[0], y1: A[1], x2: s, y2: 0, color: C.g, dash: true, width: 1.5 }, ...arrow(0, 0, s, 0, C.p, { width: 6 }), ...arrow(0, 0, A[0], A[1], C.a)],
          points: [{ x: A[0], y: A[1], r: 3, color: C.a, label: `a (${f2(A[0])}, ${f2(A[1])})`, left: A[0] < 0 }, { x: BV[0], y: 0, r: 3, color: C.b, label: 'b (4, 0)' }, { x: s, y: 0, r: 4, color: C.p, label: `shadow ${f2(s)}`, left: s > 2 }] }; };
      const go = () => {
        const r = th * Math.PI / 180, c = rnd(Math.cos(r), 10), comp = la * c, A = [la * Math.cos(r), la * Math.sin(r)];
        pl.draw(arrows(th, la));
        p2.draw({ fns: fn(), points: [{ x: th, y: comp, label: f2(comp), left: th > 120 }], vlines: [{ x: th, label: `θ = ${th}°` }] });
        const z = th < 60 ? 'ok' : th <= 90 ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ θ = ${th}°: the shadow ${f2(comp)} is ${f2(c * 100)}% of |a|. a mostly points along b.`, `✅ θ = ${th}°: nizhal ${f2(comp)} = |a|-la ${f2(c * 100)}%. a perumbaalum b direction-la.`)
          : th === 90 ? L2('⚠ θ = 90°: no shadow at all. a · b = 0, a is perpendicular to b.', '⚠ θ = 90°: nizhal-e illa. a · b = 0, a, b-ku perpendicular.')
          : z === 'mid' ? L2(`⚠ θ = ${th}°: a small shadow (${f2(comp)}). a is mostly sideways to b.`, `⚠ θ = ${th}°: chinna nizhal (${f2(comp)}). a perumbaalum b-ku pakkavaattula.`)
          : L2(`❌ θ = ${th}°: the shadow is negative (${f2(comp)}). a points against b and a · b < 0.`, `❌ θ = ${th}°: nizhal negative (${f2(comp)}). a, b-ku ethira, a · b < 0.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('shadow', 'nizhal')} = ${f3(comp)}</div>` + tex(`\\mathbf{a} = ${nf(la)}(\\cos ${th}^\\circ, \\sin ${th}^\\circ) = (${f3(A[0])},\\ ${f3(A[1])})`) + tex(`\\mathbf{a}\\cdot\\mathbf{b} = ${f3(A[0])}\\times 4 + ${f3(A[1])}\\times 0 = ${f3(4 * comp)}`) + tex(`\\text{comp}_{\\mathbf{b}}\\mathbf{a} = \\frac{${f3(4 * comp)}}{4} = ${f3(comp)} = ${nf(la)}\\cos ${th}^\\circ`) + tex(`\\text{proj}_{\\mathbf{b}}\\mathbf{a} = \\frac{${f3(4 * comp)}}{16}(4, 0) = (${f3(comp)},\\ 0)`);
        const ANG = [0, 30, 45, 60, 90, 120, 150, 180], near = ANG.reduce((p, q) => Math.abs(q - th) < Math.abs(p - th) ? q : p);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>θ</th><th>cos θ</th><th>${L2('shadow', 'nizhal')} |a| cos θ</th><th>a · b = 4 × ${L2('shadow', 'nizhal')}</th><th>zone</th></tr>${ANG.map(t => { const ct = rnd(Math.cos(t * Math.PI / 180), 4); return `<tr class="${t === near ? 'cur' : ''}"><td>${t}°</td><td>${f3(ct)}</td><td>${f3(la * ct)}</td><td>${f3(4 * la * ct)}</td><td>${t < 60 ? '✅' : t <= 90 ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'θ (°)', min: 0, max: 180, step: 5, value: th, fmt: v => v + '°', onInput: v => { th = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: '|a|', min: 1, max: 5, step: 0.5, value: la, onInput: v => { la = v; go(); } });
      go();
      const pt = (t, lab) => ({ x: t, y: 4 * Math.cos(t * Math.PI / 180), label: lab });
      MK.tour(el.querySelector('.tourh'), p2, [
        { t: L2('<b>1 · θ = 0°.</b> a lies on b: the shadow is all of a (|a| = 4).', '<b>1 · θ = 0°.</b> a, b mela padukkudhu: nizhal = mottha a (|a| = 4).'), tex: R`4\cos 0^\circ = 4`, draw: { fns: [{ f: t => 4 * Math.cos(t * Math.PI / 180), color: C.p, width: 3 }], points: [pt(0, '4')], vlines: [] } },
        { t: L2('<b>2 · θ = 60°.</b> cos 60° = ½: the shadow is half of a.', '<b>2 · θ = 60°.</b> cos 60° = ½: nizhal a-la paadhi.'), tex: R`4\cos 60^\circ = 2`, draw: { points: [pt(0, '4'), pt(60, '2')] } },
        { t: L2('<b>3 · θ = 90°.</b> Light falls straight down on the tip: no shadow. Perpendicular ⇔ dot product 0.', '<b>3 · θ = 90°.</b> Nuni mela nera light vizhudhu: nizhal illa. Perpendicular ⇔ dot product 0.'), tex: R`4\cos 90^\circ = 0`, draw: { points: [pt(60, '2'), pt(90, '0')] } },
        { t: L2('<b>4 · θ = 120°.</b> The shadow falls behind the start: negative.', '<b>4 · θ = 120°.</b> Nizhal start-ku pinnaadi vizhudhu: negative.'), tex: R`4\cos 120^\circ = -2`, draw: { points: [pt(90, '0'), pt(120, '−2', true)] } },
        { t: L2('<b>5 · θ = 180°.</b> a points exactly backwards: shadow −|a|. The whole curve is |a| cos θ, so a · b = |b| × shadow.', '<b>5 · θ = 180°.</b> a sariyaa pinnaadi point pannum: nizhal −|a|. Mottha curve |a| cos θ, so a · b = |b| × nizhal.'), tex: R`\mathbf{a}\cdot\mathbf{b} = \|\mathbf{b}\|\,\|\mathbf{a}\|\cos\theta = 4 \times (-4) = -16`, draw: { points: [pt(0, '4'), pt(90, '0'), pt(180, '−4')] } },
      ], { title: L2('How the shadow changes with the angle', 'Angle-oda nizhal epdi maarudhu'), onEnd: go });
    } },

  { t: 'A neuron: z = w · x + b', tag: 'Preview of Unit IV',
    intro: { word: 'Weighted sum and decision line', plain: 'A neuron multiplies each input by a weight, adds them up with a bias, and says yes (1) if the total is at least 0. All inputs where the total is exactly 0 form a straight line: the decision line.',
      maths: `${T(R`z = \mathbf{w}\cdot\mathbf{x} + b = w_1x_1 + w_2x_2 + b`)}; output ${T(R`= 1`)} if ${T(R`z \ge 0`)}. The line ${T(R`w_1x_1 + w_2x_2 + b = 0`)} is perpendicular to ${T(R`\mathbf{w}`)}.`,
      ml: 'This is the perceptron of Unit IV and the inside of every neural-network unit. Training = finding w and b.',
      eg: 'w = (0.5, 0.5), b = −5, x = (6, 5): z = 3 + 2.5 − 5 = 0.5 → output 1, but only just.',
      tg: { plain: 'Neuron ovvoru input-ayum oru weight-aal multiply panni, bias-oda add panni, mottham 0 illa adhukku mela-na aamaa (1) sollum. Mottham sariyaa 0 aagura inputs ellam oru nera line: decision line.',
        maths: `${T(R`z = \mathbf{w}\cdot\mathbf{x} + b = w_1x_1 + w_2x_2 + b`)}; ${T(R`z \ge 0`)}-na output 1. ${T(R`w_1x_1 + w_2x_2 + b = 0`)} line ${T(R`\mathbf{w}`)}-ku perpendicular.`,
        ml: 'Idhu Unit IV perceptron, ovvoru neural-network unit-oda ulla irukuradhu. Training = w, b-a kandupidikkuradhu.',
        eg: 'w = (0.5, 0.5), b = −5, x = (6, 5): z = 3 + 2.5 − 5 = 0.5 → output 1, aana konjam dhaan.' } },
    say: 'x₁ = study hours, x₂ = attendance (× 10 %). Move the weights, the bias and the student. The blue line is w · x + b = 0; the orange arrow is w (it points to the "yes" side). The table shows how much z changes if you raise each knob by 1.',
    say_tg: 'x₁ = padikkura neram, x₂ = attendance (× 10 %). Weights, bias, student-a nagatthunga. Blue line = w · x + b = 0; orange arrow = w ("aamaa" pakkam point pannum). Ovvoru knob-ayum 1 yetthuna z evlo maarum nu table kaattum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div></div><div><div class="sl"></div><div class="meter"></div><div class="zlegend"><span class="z-ok">✅ ${L2('|z| ≥ 2: a clear decision', '|z| ≥ 2: theliva mudivu')}</span><span class="z-mid">⚠ ${L2('0.5 ≤ |z| < 2: careful', '0.5 ≤ |z| < 2: care-aa')}</span><span class="z-bad">❌ ${L2('|z| < 0.5: on the line, a tiny change flips the answer', '|z| < 0.5: line mela, chinna maatram answer-a thiruppidum')}</span></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Raise one knob by 1: what happens to z? (impact table)', 'Oru knob-a 1 yetthunaa z-ku enna aagum? (impact table)')}</div><div class="imp"></div>`;
      const V = EQ(0, 10, 0, 440, 440);
      const pl = MK.plot(el.querySelector('.plothost'), Object.assign({ xlabel: 'x₁ study hours', ylabel: 'x₂ attendance' }, V));
      const mt = meterPlot(el.querySelector('.meter'), [-8, 8], [{ x1: -8, x2: -2, color: '#0f766e', label: '✅ 0' }, { x1: -2, x2: -0.5, color: '#d97706' }, { x1: -0.5, x2: 0.5, color: '#c9403a', label: '❌' }, { x1: 0.5, x2: 2, color: '#d97706' }, { x1: 2, x2: 8, color: '#0f766e', label: '✅ 1' }], 'z = w · x + b');
      const w = [0.5, 0.5], x = [6, 5], S = { b: -5 };
      const OTHERS = [[2, 3], [3, 6], [6, 7], [8, 9], [4, 4], [9, 4]];
      const go = () => {
        const z = dot(w, x) + S.b, out = z >= 0 ? 1 : 0, nw = norm(w);
        const fns = [], vl = [], segs = [];
        if (Math.abs(w[1]) > 1e-9) fns.push({ f: t => -(w[0] * t + S.b) / w[1], color: C.a, width: 3 });
        else if (Math.abs(w[0]) > 1e-9) vl.push({ x: -S.b / w[0], color: C.a, label: 'w · x + b = 0' });
        if (nw > 1e-9){ const p0 = scal(-S.b / (nw * nw), w), k = 1.6 / nw; segs.push(...arrow(p0[0], p0[1], p0[0] + k * w[0], p0[1] + k * w[1], C.p, { width: 3 })); }
        const pts = OTHERS.map(p => ({ x: p[0], y: p[1], r: 4, color: dot(w, p) + S.b >= 0 ? C.s : C.r })).concat([{ x: x[0], y: x[1], r: 8, color: out ? C.s : C.r, label: `x = ${vs(x)}: z = ${f2(z)}`, left: x[0] > 6 }]);
        pl.draw({ fns, vlines: vl, segs, points: pts });
        mt.draw({ points: [{ x: Math.max(-7.9, Math.min(7.9, z)), y: 0.5, label: f2(z), left: z > 4 }] });
        const az = Math.abs(z), zn = az >= 2 ? 'ok' : az >= 0.5 ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zn}">${zn === 'ok' ? L2(`✅ z = ${f2(z)}: clearly on the ${out ? 'yes' : 'no'} side. Output <b>${out}</b>.`, `✅ z = ${f2(z)}: theliva ${out ? 'aamaa' : 'illa'} pakkam. Output <b>${out}</b>.`)
          : zn === 'mid' ? L2(`⚠ z = ${f2(z)}: output <b>${out}</b>, but the point is close to the line.`, `⚠ z = ${f2(z)}: output <b>${out}</b>, aana point line-ku kitta.`)
          : L2(`❌ z = ${f2(z)}: almost on the line. Output <b>${out}</b> today, but a small change in x or w flips it.`, `❌ z = ${f2(z)}: kittatthatta line mela. Innaikku output <b>${out}</b>, aana x illa w-la chinna maatram adha thiruppidum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">z = ${f3(z)} → ${L2('output', 'output')} ${out}</div>` + tex(`z = ${pn(w[0])}\\times${pn(x[0])} + ${pn(w[1])}\\times${pn(x[1])} + ${pn(S.b)} = ${nf(w[0] * x[0])} + ${pn(w[1] * x[1])} + ${pn(S.b)} = ${nf(z)}`);
        const knobs = [['w₁ + 1', x[0], L2('Δz = x₁ (the input it multiplies)', 'Δz = x₁ (adhu multiply pannura input)')], ['w₂ + 1', x[1], L2('Δz = x₂', 'Δz = x₂')], ['b + 1', 1, L2('Δz = 1 always', 'Δz = eppovum 1')], ['x₁ + 1', w[0], L2('Δz = w₁ (its weight)', 'Δz = w₁ (adhoda weight)')], ['x₂ + 1', w[1], L2('Δz = w₂', 'Δz = w₂')]];
        const big = knobs.reduce((m, k) => Math.abs(k[1]) > Math.abs(m[1]) ? k : m);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('change', 'maatram')}</th><th>${L2('new z', 'pudhu z')}</th><th>Δz</th><th>${L2('why', 'yen')}</th><th>${L2('output', 'output')}</th></tr>${knobs.map(k => { const nz = z + k[1], no = nz >= 0 ? 1 : 0; return `<tr class="${k === big ? 'cur' : ''}"><td>${k[0]}</td><td>${f2(nz)}</td><td>${k[1] >= 0 ? '+' : ''}${f2(k[1])}</td><td>${k[2]}</td><td>${no}${no !== out ? ' ← ' + L2('flips!', 'thirumbidum!') : ''}</td></tr>`; }).join('')}</table><p class="stepinfo">${L2('Because z is a dot product, raising one weight by 1 adds exactly the matching input to z. The lit row moves z the most.', 'z oru dot product, adhanaala oru weight-a 1 yetthuna matching input sariyaa z-la add aagum. Light aana row z-a romba nagatthum.')}</p>`;
      };
      const sl = el.querySelector('.sl');
      MK.slider(sl, { label: 'w₁', min: -2, max: 2, step: 0.1, value: w[0], onInput: v => { w[0] = v; go(); } });
      MK.slider(sl, { label: 'w₂', min: -2, max: 2, step: 0.1, value: w[1], onInput: v => { w[1] = v; go(); } });
      MK.slider(sl, { label: 'b', min: -10, max: 10, step: 0.5, value: S.b, onInput: v => { S.b = v; go(); } });
      MK.slider(sl, { label: 'x₁', min: 0, max: 10, step: 0.5, value: x[0], onInput: v => { x[0] = v; go(); } });
      MK.slider(sl, { label: 'x₂', min: 0, max: 10, step: 0.5, value: x[1], onInput: v => { x[1] = v; go(); } });
      go();
    } },

  { t: 'Solve it by hand: type your vectors', tag: 'Exam working',
    intro: { word: 'The full exam working for two vectors', plain: 'Type two vectors of the same length. Every quantity of this topic is worked out below in the order you would write it in the exam.',
      maths: '(1) a + b, a − b → (2) a · b → (3) |a|, |b| → (4) L1 norms → (5) cos θ → (6) θ → (7) distance → (8) unit vector → (9) projection.',
      ml: 'The same steps run inside k-NN (distance), recommenders (cosine) and neurons (dot product).',
      eg: 'a = 2 1 2, b = 1 2 2: a · b = 8, |a| = |b| = 3, θ = 27.27°, distance 1.4142.',
      tg: { plain: 'Ore length irukura rendu vectors type pannunga. Indha topic-oda ovvoru alavum exam-la ezhudhura order-la keezha work out aagum.',
        maths: '(1) a + b, a − b → (2) a · b → (3) |a|, |b| → (4) L1 norms → (5) cos θ → (6) θ → (7) distance → (8) unit vector → (9) projection.',
        ml: 'Idhe steps k-NN (distance), recommenders (cosine), neurons (dot product)-kulla odum.',
        eg: 'a = 2 1 2, b = 1 2 2: a · b = 8, |a| = |b| = 3, θ = 27.27°, distance 1.4142.' } },
    say: 'Type the components separated by spaces or commas (2 to 6 numbers each). Every exam step appears below with the numbers put in.',
    say_tg: 'Components-a space illa comma vittu type pannunga (ovvonnukkum 2 to 6 numbers). Ovvoru exam step-um numbers potu keezha varum.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label>a<input data-k="a" value="2 1 2" style="width:12em"></label><label>b<input data-k="b" value="1 2 2" style="width:12em"></label></div><div class="zv"></div><div class="mlwork"></div>`;
      const parse = s => String(s).trim().split(/[\s,;]+/).filter(Boolean).map(Number);
      const go = () => {
        const a = parse(el.querySelector('[data-k="a"]').value), b = parse(el.querySelector('[data-k="b"]').value);
        const box = el.querySelector('.mlwork'), zv = el.querySelector('.zv');
        if (!a.length || !b.length || a.some(v => !Number.isFinite(v)) || b.some(v => !Number.isFinite(v))){ zv.innerHTML = ''; box.innerHTML = `<div class="warn">${L2('Type numbers only, e.g. 2 1 2.', 'Numbers mattum type pannunga, udhaaranam 2 1 2.')}</div>`; return; }
        if (a.length !== b.length){ zv.innerHTML = `<div class="zverdict z-bad">${L2(`❌ a has ${a.length} components and b has ${b.length}. A dot product needs the same length: there is nothing to match the extra numbers with.`, `❌ a-la ${a.length} components, b-la ${b.length}. Dot product-ku ore length venum: extra numbers-a match panna onnum illa.`)}</div>`; box.innerHTML = ''; return; }
        if (a.length > 6){ zv.innerHTML = ''; box.innerHTML = `<div class="warn">${L2('At most 6 components, please.', 'Maximum 6 components.')}</div>`; return; }
        const d = dot(a, b), na = norm(a), nb = norm(b), g = subv(a, b), li = [];
        const st = (en, tg, ...t) => li.push(`<li><div class="mh-st">${L2(en, tg)}</div>${t.map(x => `<div class="mh-sm">${tex(x)}</div>`).join('')}</li>`);
        st('Add and subtract component by component:', 'Component by component add, subtract:', `\\mathbf{a}+\\mathbf{b} = ${vt(addv(a, b))},\\qquad \\mathbf{a}-\\mathbf{b} = ${vt(g)}`);
        st('Dot product: multiply matching components, then add:', 'Dot product: matching components multiply, appuram add:', `\\mathbf{a}\\cdot\\mathbf{b} = ${prodTex(a, b)} = ${a.map((v, i) => pn(v * b[i])).join(' + ')} = ${nf(d)}`);
        st('Lengths (L2 norms): square, add, square root:', 'Lengths (L2 norms): square, add, square root:', `\\|\\mathbf{a}\\| = \\sqrt{${sqTex(a)}} = \\sqrt{${nf(dot(a, a))}} = ${f4(na)}`, `\\|\\mathbf{b}\\| = \\sqrt{${sqTex(b)}} = \\sqrt{${nf(dot(b, b))}} = ${f4(nb)}`);
        st('L1 norms: add the absolute values:', 'L1 norms: absolute values add:', `\\|\\mathbf{a}\\|_1 = ${a.map(v => `|${nf(v)}|`).join(' + ')} = ${nf(l1(a))},\\qquad \\|\\mathbf{b}\\|_1 = ${nf(l1(b))}`);
        let c = NaN;
        if (na && nb){
          c = d / (na * nb);
          st('Cosine of the angle:', 'Angle-oda cosine:', `\\cos\\theta = \\frac{\\mathbf{a}\\cdot\\mathbf{b}}{\\|\\mathbf{a}\\|\\,\\|\\mathbf{b}\\|} = \\frac{${nf(d)}}{${f4(na)} \\times ${f4(nb)}} = \\frac{${nf(d)}}{${f4(na * nb)}} = ${f4(c)}`);
          st('Angle (calculator in degree mode):', 'Angle (calculator degree mode-la):', `\\theta = \\cos^{-1}(${f4(c)}) = ${f2(degOf(c))}^\\circ \\ (= ${f4(Math.acos(Math.max(-1, Math.min(1, c))))} \\text{ rad})`);
        } else st('A zero vector has no direction: cos θ and θ are not defined.', 'Zero vector-ku direction illa: cos θ, θ define aagaadhu.');
        st('Distance between the points a and b:', 'a, b points naduvula distance:', `d = \\|\\mathbf{a}-\\mathbf{b}\\| = \\sqrt{${sqTex(g)}} = \\sqrt{${nf(dot(g, g))}} = ${f4(norm(g))}`, `d_1 = ${g.map(v => `|${nf(v)}|`).join(' + ')} = ${nf(l1(g))}`);
        if (na) st('Unit vector of a:', 'a-oda unit vector:', `\\hat{\\mathbf{a}} = \\frac{1}{${f4(na)}}${vt(a)} = ${vt(a.map(v => rnd(v / na, 4)))}`);
        if (nb) st('Projection of a on b:', 'b mela a-oda projection:', `\\text{comp}_{\\mathbf{b}}\\mathbf{a} = \\frac{${nf(d)}}{${f4(nb)}} = ${f4(d / nb)}`, `\\text{proj}_{\\mathbf{b}}\\mathbf{a} = \\frac{${nf(d)}}{${nf(dot(b, b))}}${vt(b)} = ${vt(b.map(v => rnd(v * d / dot(b, b), 4)))}`);
        const z = Number.isFinite(c) ? (Math.abs(d) < 1e-9 ? 'mid' : zoneCos(c)) : 'bad';
        zv.innerHTML = `<div class="zverdict z-${z}">${!Number.isFinite(c) ? L2('❌ One vector is all zeros: lengths are fine, but there is no angle.', '❌ Oru vector full-aa zeros: lengths sari, aana angle illa.') : Math.abs(d) < 1e-9 ? L2('⚠ a · b = 0: the vectors are perpendicular (θ = 90°).', '⚠ a · b = 0: vectors perpendicular (θ = 90°).') : z === 'ok' ? L2(`✅ cos θ = ${f3(c)}: the vectors point in a similar direction.`, `✅ cos θ = ${f3(c)}: vectors ore maadhiri direction-la.`) : z === 'mid' ? L2(`⚠ cos θ = ${f3(c)}: partly similar.`, `⚠ cos θ = ${f3(c)}: konjam similar.`) : L2(`❌ cos θ = ${f3(c)}: they point against each other.`, `❌ cos θ = ${f3(c)}: ethir ethira point pannudhu.`)}</div>`;
        box.innerHTML = `<ol class="mh-steps">${li.join('')}</ol><div class="mh-ans">a · b = ${nf(d)} · |a| = ${f4(na)} · |b| = ${f4(nb)}${Number.isFinite(c) ? ` · θ = ${f2(degOf(c))}°` : ''} · d = ${f4(norm(g))}</div>`;
      };
      el.querySelectorAll('.calcin input').forEach(i => i.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'The shop bill and the angle with plain lists', kind: 'Data written in the code',
    say: `Everything is <b>written in the code</b>: the quantities and prices of the shop, and the vectors a = (3, 4), b = (4, 3). Our own <code>dot</code> function is the formula ${T(R`\sum a_i b_i`)} as a loop; <code>norm</code> uses ${T(R`\sqrt{\mathbf{v}\cdot\mathbf{v}}`)}. Press <b>Trace step by step</b> and watch <code>total</code> grow: 120 → 270 → 345.`,
    say_tg: `Ellame <b>code-laye ezhudhirukku</b>: shop-oda alavugal, vilaigal, vectors a = (3, 4), b = (4, 3). Namma <code>dot</code> function = ${T(R`\sum a_i b_i`)} formula loop-aa; <code>norm</code> ${T(R`\sqrt{\mathbf{v}\cdot\mathbf{v}}`)} use pannum. <b>Trace step by step</b> press panni <code>total</code> valarradha paarunga: 120 → 270 → 345.`,
    code: `import math

q = [2, 1, 3]        # quantities: rice (kg), oil (litre), milk (packets)
p = [60, 150, 25]    # price of one unit in rupees

def dot(a, b):
    total = 0
    for i in range(len(a)):
        total = total + a[i] * b[i]
    return total

def norm(v):
    return math.sqrt(dot(v, v))

print("Bill = q . p =", dot(q, p))

a = [3, 4]
b = [4, 3]
print("a . b =", dot(a, b))
print("|a| =", norm(a), "  |b| =", norm(b))
cos = dot(a, b) / (norm(a) * norm(b))
print("cos theta =", round(cos, 4))
print("theta =", round(math.degrees(math.acos(cos)), 2), "degrees")
print("(3, 4) . (-4, 3) =", dot([3, 4], [-4, 3]), "-> perpendicular")`,
    vars: [['q, p', 'quantities and prices of the 3 items', 'written in the code', 'q = (2, 1, 3), p = (60, 150, 25)'], ['i', 'the position being multiplied', '<code>range(len(a))</code> gives 0, 1, 2', 'the index i in Σ'], ['total', 'the dot product, added up pair by pair', 'starts at 0, adds a[i] * b[i] each round', '120, 270, 345'], ['norm(v)', 'the length of v', '<code>math.sqrt(dot(v, v))</code>', '|(3, 4)| = 5.0'], ['cos', 'cosine of the angle between a and b', 'dot ÷ (|a| |b|)', '24 / 25 = 0.96'], ['math.acos', 'the angle whose cosine is cos (in radians)', 'then <code>math.degrees</code>', '16.26°']],
    vars_tg: [['3 porutkalin alavugal, vilaigal', 'code-la ezhudhirukku'], ['multiply aagura position', '<code>range(len(a))</code> 0, 1, 2 kudukkum'], ['dot product, jodi jodiyaa add aagudhu', '0-la start, ovvoru round-um a[i] * b[i] add'], ['v-oda length', '<code>math.sqrt(dot(v, v))</code>'], ['a, b naduvula angle-oda cosine', 'dot ÷ (|a| |b|)'], ['cosine kudukkura angle (radians-la)', 'appuram <code>math.degrees</code>']],
    help: { problem: 'Find the bill q · p, then the dot product, lengths, cosine and angle of a = (3, 4) and b = (4, 3).',
      formulas: [[R`\mathbf{a}\cdot\mathbf{b} = \sum_i a_i b_i,\qquad \cos\theta = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{a}\|\,\|\mathbf{b}\|}`, L2s('dot product and angle', 'dot product, angle')]],
      steps: [['Bill.', R`2(60) + 1(150) + 3(25) = 120 + 150 + 75 = 345`], ['a · b.', R`3(4) + 4(3) = 24`], ['Lengths.', R`\sqrt{9 + 16} = 5 \text{ (both)}`], ['Cosine and angle.', R`\tfrac{24}{25} = 0.96,\quad \cos^{-1}(0.96) = 16.26^\circ`], ['Perpendicular pair.', R`3(-4) + 4(3) = 0`]],
      answer: 'Bill = 345; a · b = 24; |a| = |b| = 5.0; cos θ = 0.96; θ = 16.26°; (3, 4) ⟂ (−4, 3).',
      tg: { problem: 'Bill q · p kandupidichu, appuram a = (3, 4), b = (4, 3)-oda dot product, lengths, cosine, angle kandupidinga.',
        steps: ['Bill.', 'a · b.', 'Lengths.', 'Cosine, angle.', 'Perpendicular jodi.'],
        answer: 'Bill = 345; a · b = 24; |a| = |b| = 5.0; cos θ = 0.96; θ = 16.26°; (3, 4) ⟂ (−4, 3).' } } },

  { t: 'Any two vectors, typed by you', kind: 'Data typed by the user',
    say: 'The program reads <b>two vectors</b> with <code>input()</code> (numbers separated by spaces) and prints every quantity of this topic: sum, dot product, lengths, L1 norm, cosine, angle, projection, both distances. It also checks the two lengths match and that no vector is zero. Change the Input box (try <code>3 4</code> and <code>-4 3</code>) and run again.',
    say_tg: 'Program <code>input()</code>-la <b>rendu vectors</b> padikkum (space vittu numbers), indha topic-oda ovvoru alavaiyum print pannum: sum, dot product, lengths, L1 norm, cosine, angle, projection, rendu distances. Rendu lengths-um match aagudha, edhuvum zero vector-aa nu-um check pannum. Input box-a maathi (<code>3 4</code>, <code>-4 3</code> try pannunga) thirumba run pannunga.',
    input: '2 1 2\n1 2 2',
    code: `import math

a = [float(t) for t in input("Vector a: ").split()]
b = [float(t) for t in input("Vector b: ").split()]

if len(a) != len(b):
    print("The vectors must have the same length.")
else:
    d = 0
    for i in range(len(a)):
        d = d + a[i] * b[i]
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    gap = [a[i] - b[i] for i in range(len(a))]
    print("a + b =", [a[i] + b[i] for i in range(len(a))])
    print("a . b =", d)
    print("|a| =", round(na, 4), " |b| =", round(nb, 4))
    print("L1 of a =", sum(abs(x) for x in a))
    if na == 0 or nb == 0:
        print("A zero vector has no angle.")
    else:
        c = d / (na * nb)
        print("cos theta =", round(c, 4))
        print("theta =", round(math.degrees(math.acos(c)), 2), "degrees")
        print("scalar projection of a on b =", round(d / nb, 4))
    print("distance =", round(math.sqrt(sum(g * g for g in gap)), 4))
    print("Manhattan distance =", sum(abs(g) for g in gap))`,
    vars: [['a, b', 'the two vectors typed by the user', '<code>input().split()</code>, each part turned into a float', '(2, 1, 2), (1, 2, 2)'], ['d', 'the dot product', 'loop over i adding a[i] * b[i]', '2 + 2 + 4 = 8'], ['na, nb', 'the lengths', 'square root of the sum of squares', '3.0, 3.0'], ['gap', 'the difference a − b', 'component by component', '(1, −1, 0)'], ['c', 'cos θ', 'd / (na * nb)', '8 / 9 = 0.8889'], ['distance', 'Euclidean distance', 'length of gap', '√2 = 1.4142']],
    vars_tg: [['user type panna rendu vectors', '<code>input().split()</code>, ovvoru part-um float-aa'], ['dot product', 'i mela loop, a[i] * b[i] add'], ['lengths', 'squares sum-oda square root'], ['a − b difference', 'component by component'], ['cos θ', 'd / (na * nb)'], ['Euclidean distance', 'gap-oda length']],
    help: { problem: 'For a = (2, 1, 2) and b = (1, 2, 2) find a + b, a · b, |a|, |b|, the L1 norm of a, cos θ, θ, the projection of a on b and both distances.',
      formulas: [[R`d(\mathbf{a}, \mathbf{b}) = \|\mathbf{a} - \mathbf{b}\|,\qquad \text{comp}_{\mathbf{b}}\mathbf{a} = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|}`, L2s('distance and scalar projection', 'distance, scalar projection')]],
      steps: [['Sum and dot product.', R`(3, 3, 4),\qquad 2 + 2 + 4 = 8`], ['Lengths and L1.', R`\sqrt9 = 3,\ \sqrt9 = 3,\qquad 2 + 1 + 2 = 5`], ['Angle.', R`\tfrac89 = 0.8889 \Rightarrow 27.27^\circ`], ['Projection.', R`\tfrac83 = 2.6667`], ['Distances of (1, −1, 0).', R`\sqrt2 = 1.4142,\qquad 1 + 1 + 0 = 2`]],
      answer: 'a + b = (3, 3, 4); a · b = 8; |a| = |b| = 3; L1 = 5; cos θ = 0.8889; θ = 27.27°; comp = 2.6667; d = 1.4142; Manhattan 2.',
      tg: { problem: 'a = (2, 1, 2), b = (1, 2, 2)-ku a + b, a · b, |a|, |b|, a-oda L1 norm, cos θ, θ, b mela a projection, rendu distances kandupidinga.',
        steps: ['Sum, dot product.', 'Lengths, L1.', 'Angle.', 'Projection.', '(1, −1, 0)-oda distances.'],
        answer: 'a + b = (3, 3, 4); a · b = 8; |a| = |b| = 3; L1 = 5; cos θ = 0.8889; θ = 27.27°; comp = 2.6667; d = 1.4142; Manhattan 2.' } } },

  { t: 'NumPy: element-wise, broadcasting, @ and norm, and the speed of vectorised code', kind: 'Library: numpy',
    say: 'The same ideas with <b>NumPy arrays</b>: <code>+</code> and <code>*</code> work entry by entry, a scalar is <b>broadcast</b> to every entry, <code>a @ b</code> and <code>np.dot</code> give the dot product, <code>np.linalg.norm</code> the length. The last part adds up 200 000 products twice: with a Python loop and with <code>x @ y</code>; the answers match but the times are very different. (Use <b>Run</b>: the step tracer stops after 1500 steps.)',
    say_tg: 'Adhe ideas <b>NumPy arrays</b>-oda: <code>+</code>, <code>*</code> entry by entry work aagum, scalar ovvoru entry-kkum <b>broadcast</b> aagum, <code>a @ b</code>, <code>np.dot</code> dot product kudukkum, <code>np.linalg.norm</code> length. Kadaisi part 200 000 products-a rendu thadava add pannum: Python loop-oda, <code>x @ y</code>-oda; answers same, aana time romba vera. (<b>Run</b> use pannunga: step tracer 1500 steps-la nikkum.)',
    code: `import time
import numpy as np

a = np.array([3, 4])
b = np.array([4, 3])
print("a + b      =", a + b)
print("a * b      =", a * b, "  (element-wise, NOT the dot product)")
print("2 * a      =", 2 * a)
print("a + 10     =", a + 10, "  (broadcasting: 10 goes to every entry)")
print("np.dot(a,b)=", np.dot(a, b))
print("a @ b      =", a @ b)
print("(a*b).sum()=", (a * b).sum())
print("L2 norm    =", np.linalg.norm(a))
print("L1 norm    =", np.linalg.norm(a, 1))
print("unit a     =", a / np.linalg.norm(a))
print("distance   =", np.linalg.norm(a - b))
print("lists: [3, 4] + [4, 3] =", [3, 4] + [4, 3], "  [3, 4] * 2 =", [3, 4] * 2)

# vectorised vs loop on 200000 numbers
n = 200000
x = np.arange(n) % 10
y = np.arange(n) % 7
xs, ys = x.tolist(), y.tolist()
t0 = time.perf_counter()
total = 0
for i in range(n):
    total = total + xs[i] * ys[i]
t1 = time.perf_counter()
fast = int(x @ y)
t2 = time.perf_counter()
print("loop   :", total, " time", round(t1 - t0, 4), "s")
print("x @ y  :", fast, " time", round(t2 - t1, 6), "s")
print("same answer:", total == fast)`,
    vars: [['a, b', 'NumPy arrays (vectors)', '<code>np.array([3, 4])</code>', '(3, 4), (4, 3)'], ['a * b', 'element-wise product', 'NumPy multiplies matching entries', '[12 12]'], ['a + 10', 'broadcasting a scalar', '10 is stretched to [10 10]', '[13 14]'], ['a @ b', 'the dot product', 'matrix-multiply operator', '24'], ['np.linalg.norm(a, 1)', 'the L1 norm', 'second argument ord = 1', '7.0'], ['x, y', '200 000-entry arrays', '<code>np.arange(n) % 10</code>, <code>% 7</code>', 'long vectors'], ['total, fast', 'the same dot product, loop vs vectorised', 'loop over i / <code>x @ y</code>', '2699982 both']],
    vars_tg: [['NumPy arrays (vectors)', '<code>np.array([3, 4])</code>'], ['element-wise product', 'NumPy matching entries-a multiply pannum'], ['scalar broadcast', '10, [10 10]-aa stretch aagum'], ['dot product', 'matrix-multiply operator'], ['L1 norm', 'rendaavadhu argument ord = 1'], ['200 000 entries arrays', '<code>np.arange(n) % 10</code>, <code>% 7</code>'], ['adhe dot product, loop vs vectorised', 'i mela loop / <code>x @ y</code>']],
    help: { problem: 'Compare list and array behaviour, compute the dot product, norms, unit vector and distance with NumPy, and time a loop against x @ y.',
      formulas: [[R`\mathbf{a}\cdot\mathbf{b} = \textstyle\sum_i a_i b_i = (\mathbf{a} * \mathbf{b}).\text{sum}()`, L2s('dot product = sum of the element-wise product', 'dot product = element-wise product-oda sum')]],
      steps: [['Element-wise.', R`(3,4) + (4,3) = (7, 7),\quad (3,4) * (4,3) = (12, 12)`], ['Broadcasting.', R`(3, 4) + 10 = (13, 14)`], ['Dot product three ways.', R`\texttt{np.dot} = \texttt{@} = 12 + 12 = 24`], ['Norms, unit vector, distance.', R`5.0,\ 7.0,\ (0.6, 0.8),\ \sqrt2 = 1.4142`], ['Loop vs vectorised: same total, the @ version is hundreds of times faster here.', R`2699982 = 2699982`]],
      answer: 'Arrays do vector maths; lists join and repeat. a @ b = 24; |a| = 5.0 (L2), 7.0 (L1); loop and x @ y agree, @ is far faster.',
      tg: { problem: 'List, array behaviour-a compare panni, NumPy-la dot product, norms, unit vector, distance kandupidichu, loop vs x @ y time paarunga.',
        steps: ['Element-wise.', 'Broadcasting.', 'Dot product moonu vazhi.', 'Norms, unit vector, distance.', 'Loop vs vectorised: ore total, @ version inga nooru madangu fast.'],
        answer: 'Arrays vector maths pannum; lists join, repeat pannum. a @ b = 24; |a| = 5.0 (L2), 7.0 (L1); loop-um x @ y-um same, @ romba fast.' } } },

  { t: 'Draw the arrows: a, b, a + b and the projection', kind: 'Library: numpy, matplotlib',
    say: 'Seeing is believing. <code>plt.quiver</code> draws each vector as an arrow from the origin: a, b, a + b and the projection of a on b. The dashed line from the tip of a to its shadow meets b at a <b>right angle</b>; the program checks this by printing the dot product of the leftover with b (0).',
    say_tg: 'Paatha dhaan nambikkai. <code>plt.quiver</code> ovvoru vector-ayum origin-la irundhu arrow-aa varaiyum: a, b, a + b, b mela a projection. a-oda nuni-la irundhu nizhal-ku pogura dashed line b-a <b>right angle</b>-la sandhikkum; meedhi-oda b dot product (0)-a print panni program idha check pannum.',
    code: `import numpy as np
import matplotlib.pyplot as plt

a = np.array([3, 4])
b = np.array([4, 3])
proj = (a @ b) / (b @ b) * b
print("a . b =", a @ b, " cos =", round(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)), 4))
print("projection of a on b =", proj)
print("leftover a - proj =", a - proj, " dot with b =", round((a - proj) @ b, 6))

plt.figure(figsize=(5, 5))
for v, col, name in [(a, "tab:blue", "a"), (b, "tab:purple", "b"), (a + b, "tab:green", "a + b"), (proj, "tab:orange", "proj of a on b")]:
    plt.quiver(0, 0, v[0], v[1], angles="xy", scale_units="xy", scale=1, color=col, label=name)
plt.plot([a[0], proj[0]], [a[1], proj[1]], "k--", linewidth=1)
plt.xlim(-1, 8)
plt.ylim(-1, 8)
plt.gca().set_aspect("equal")
plt.grid(True)
plt.legend()
plt.title("Vectors as arrows")
plt.show()`,
    vars: [['proj', 'the vector projection of a on b', '(a · b) / (b · b) × b', '(3.84, 2.88)'], ['a - proj', 'the leftover part of a', 'subtract', '(−0.84, 1.12)'], ['(a - proj) @ b', 'check of the right angle', 'dot product with b', '0.0'], ['plt.quiver(0, 0, vx, vy, ...)', 'draws one arrow from (0, 0)', '<code>scale=1</code> keeps the true length', 'four arrows'], ['set_aspect("equal")', 'same scale on both axes', 'so right angles look right', '—']],
    vars_tg: [['b mela a-oda vector projection', '(a · b) / (b · b) × b'], ['a-oda meedhi part', 'subtract'], ['right angle check', 'b-oda dot product'], ['(0, 0)-la irundhu oru arrow varaiyum', '<code>scale=1</code> unmaiyaana length vechukkum'], ['rendu axes-kkum ore scale', 'appo right angles sariyaa theriyum']],
    help: { problem: 'Draw a = (3, 4), b = (4, 3), a + b and proj_b a, and show that a − proj_b a is perpendicular to b.',
      formulas: [[R`\text{proj}_{\mathbf{b}}\mathbf{a} = \frac{\mathbf{a}\cdot\mathbf{b}}{\mathbf{b}\cdot\mathbf{b}}\,\mathbf{b}`, L2s('vector projection', 'vector projection')]],
      steps: [['Dot products.', R`\mathbf{a}\cdot\mathbf{b} = 24,\quad \mathbf{b}\cdot\mathbf{b} = 25`], ['Projection.', R`0.96\,(4, 3) = (3.84, 2.88)`], ['Leftover.', R`(3, 4) - (3.84, 2.88) = (-0.84, 1.12)`], ['Right-angle check.', R`(-0.84)(4) + (1.12)(3) = 0`]],
      answer: 'proj_b a = (3.84, 2.88); a − proj = (−0.84, 1.12) is perpendicular to b (dot product 0).',
      tg: { problem: 'a = (3, 4), b = (4, 3), a + b, proj_b a-va varaiyunga; a − proj_b a, b-ku perpendicular nu kaattunga.',
        steps: ['Dot products.', 'Projection.', 'Meedhi.', 'Right-angle check.'],
        answer: 'proj_b a = (3.84, 2.88); a − proj = (−0.84, 1.12) b-ku perpendicular (dot product 0).' } } },

  { t: 'Real world: a movie recommender and a whole shop in one line', kind: 'Data typed by the user · numpy',
    say: 'A small streaming app knows 5 movies as vectors (action, comedy, romance). You type <b>your ratings</b>; one line <code>movies @ user</code> gives all 5 dot products at once, <code>np.linalg.norm(movies, axis=1)</code> all 5 lengths, and the app ranks the movies by <b>cosine similarity</b>. Then the shop: three customers\' bills with one matrix-times-vector. Try typing <code>1 5 0</code> (a comedy fan).',
    say_tg: 'Oru chinna streaming app-ku 5 movies vectors-aa theriyum (action, comedy, romance). Neenga <b>unga ratings</b> type pannunga; <code>movies @ user</code> oru line-la 5 dot products-um kudukkum, <code>np.linalg.norm(movies, axis=1)</code> 5 lengths-um, app movies-a <b>cosine similarity</b> vechu rank pannum. Appuram shop: moonu customers bills oru matrix × vector-la. <code>1 5 0</code> (comedy fan) type panni paarunga.',
    input: '4 0 3',
    table: `<table class="t"><tr><th>Movie</th><th>action</th><th>comedy</th><th>romance</th></tr>${[['A (action-romance)', 3, 0, 4], ['B (comedy-romance)', 0, 4, 3], ['C (pure comedy)', 0, 5, 0], ['D (action)', 5, 1, 1], ['E (a bit of everything)', 2, 2, 2]].map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`,
    code: `import numpy as np

names = ["Movie A (action-romance)", "Movie B (comedy-romance)", "Movie C (pure comedy)",
         "Movie D (action)", "Movie E (a bit of everything)"]
#                    action comedy romance
movies = np.array([[3, 0, 4],
                   [0, 4, 3],
                   [0, 5, 0],
                   [5, 1, 1],
                   [2, 2, 2]])
user = np.array([float(t) for t in input("Your ratings (action comedy romance): ").split()])

dots = movies @ user                         # one dot product per movie
lengths = np.linalg.norm(movies, axis=1)     # length of every movie vector
cos = dots / (lengths * np.linalg.norm(user))
for i in np.argsort(-cos):
    print(f"{cos[i]:.4f}  {names[i]}")
print("Recommended:", names[int(np.argmax(cos))])

# the shop: three customers' bills in one line (matrix @ prices)
prices = np.array([60, 150, 25])
baskets = np.array([[2, 1, 3], [1, 2, 0], [5, 0, 4]])
print("Bills:", baskets @ prices)`,
    vars: [['movies', '5 × 3 table: one row vector per movie', 'written in the code', 'A = (3, 0, 4), …'], ['user', 'your taste vector', '<code>input().split()</code> → floats', '(4, 0, 3)'], ['dots', 'the 5 dot products movie · user', '<code>movies @ user</code> (matrix × vector)', '24, 9, 0, 23, 14'], ['lengths', 'length of each movie vector', '<code>np.linalg.norm(..., axis=1)</code> row by row', '5, 5, 5, 5.196, 3.464'], ['cos', 'cosine similarity of each movie', 'dots ÷ (lengths × |user|)', '0.96, 0.36, 0, 0.8853, 0.8083'], ['baskets @ prices', 'every customer\'s bill', 'one dot product per row', '345, 360, 400']],
    vars_tg: [['5 × 3 table: ovvoru movie-kkum oru row vector', 'code-la ezhudhirukku'], ['unga taste vector', '<code>input().split()</code> → floats'], ['5 dot products movie · user', '<code>movies @ user</code> (matrix × vector)'], ['ovvoru movie vector length', '<code>np.linalg.norm(..., axis=1)</code> row by row'], ['ovvoru movie-oda cosine similarity', 'dots ÷ (lengths × |user|)'], ['ovvoru customer-oda bill', 'ovvoru row-kkum oru dot product']],
    help: { problem: 'User (4, 0, 3). Rank the 5 movies by cosine similarity and recommend one. Then find the bills of baskets (2, 1, 3), (1, 2, 0), (5, 0, 4) at prices (60, 150, 25).',
      formulas: [[R`\cos(\mathbf{m}_i, \mathbf{u}) = \frac{\mathbf{m}_i\cdot\mathbf{u}}{\|\mathbf{m}_i\|\,\|\mathbf{u}\|}`, L2s('one cosine per movie', 'ovvoru movie-kkum oru cosine')]],
      steps: [['Dot products with u = (4, 0, 3), |u| = 5.', R`24,\ 9,\ 0,\ 20 + 0 + 3 = 23,\ 8 + 0 + 6 = 14`], ['Movie lengths.', R`5,\ 5,\ 5,\ \sqrt{27} = 5.196,\ \sqrt{12} = 3.464`], ['Cosines.', R`0.96,\ 0.36,\ 0,\ \tfrac{23}{25.98} = 0.8853,\ \tfrac{14}{17.32} = 0.8083`], ['Recommend the largest.', R`\text{Movie A } (0.96)`], ['Bills as dot products with the prices.', R`345,\quad 60 + 300 = 360,\quad 300 + 100 = 400`]],
      answer: 'Ranking A 0.96 > D 0.8853 > E 0.8083 > B 0.36 > C 0; recommend Movie A. Bills [345 360 400].',
      tg: { problem: 'User (4, 0, 3). 5 movies-a cosine similarity vechu rank panni onna recommend pannunga. Appuram (60, 150, 25) vilai-la (2, 1, 3), (1, 2, 0), (5, 0, 4) baskets bills kandupidinga.',
        steps: ['u = (4, 0, 3), |u| = 5-oda dot products.', 'Movie lengths.', 'Cosines.', 'Periyadha recommend pannunga.', 'Bills = prices-oda dot products.'],
        answer: 'Ranking A 0.96 > D 0.8853 > E 0.8083 > B 0.36 > C 0; Movie A recommend. Bills [345 360 400].' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `a = [1, 2]
b = [3, 4]
print(a + b)`, opts: ['[4, 6]', '[1, 2, 3, 4]', '10'], ans: '[1, 2, 3, 4]',
    why: 'For Python lists, + joins (concatenates) the two lists. It does not add the numbers. Vector addition needs NumPy arrays or a loop.',
    why_tg: 'Python lists-ku + rendu lists-ayum join (concatenate) pannum. Numbers-a add pannaadhu. Vector addition-ku NumPy arrays illa loop venum.' },
  { lv: 'b', code: `import numpy as np
print(np.array([1, 2]) + np.array([3, 4]))`, opts: ['[4 6]', '[1, 2, 3, 4]', '[4, 6]'], ans: '[4 6]',
    why: 'Arrays add element by element: (1 + 3, 2 + 4). NumPy prints arrays with spaces and no commas: [4 6].',
    why_tg: 'Arrays element by element add aagum: (1 + 3, 2 + 4). NumPy arrays-a commas illaama space-oda print pannum: [4 6].' },
  { lv: 'b', code: `import numpy as np
print(np.dot([1, 2, 3], [4, 5, 6]))`, opts: ['32', '[ 4 10 18]', '15'], ans: '32',
    why: 'np.dot multiplies matching entries and adds: 4 + 10 + 18 = 32. One number, not a vector. ([ 4 10 18] would be the element-wise product.)',
    why_tg: 'np.dot matching entries-a multiply panni add pannum: 4 + 10 + 18 = 32. Oru number, vector illa. ([ 4 10 18] = element-wise product.)' },
  { lv: 'a', code: `import numpy as np
v = np.array([3, 4])
print(v / np.linalg.norm(v))`, opts: ['[0.6 0.8]', '[3 4]', '5.0'], ans: '[0.6 0.8]',
    why: 'np.linalg.norm(v) = 5.0, and dividing the array by a scalar divides every entry (broadcasting): the unit vector (0.6, 0.8).',
    why_tg: 'np.linalg.norm(v) = 5.0; array-a scalar-aal divide panna ovvoru entry-um divide aagum (broadcasting): unit vector (0.6, 0.8).' },
  { lv: 'a', code: `import numpy as np
w = np.array([2, -1])
x = np.array([3, 1])
b = -3
z = w @ x + b
print(z, 1 if z >= 0 else 0)`, opts: ['2 1', '-2 0', '8 1'], ans: '2 1',
    why: 'w @ x = 6 − 1 = 5, then z = 5 − 3 = 2. Since 2 ≥ 0 the neuron outputs 1.',
    why_tg: 'w @ x = 6 − 1 = 5, appuram z = 5 − 3 = 2. 2 ≥ 0, so neuron 1 output pannum.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: `Find the dot product ${T(R`(2, -1, 3)\cdot(4, 0, 1)`)}.`, ans: 11, tol: 0.001, unit: '', hint: 'Multiply 2×4, (−1)×0, 3×1 and add.',
    trap: v => v === 13 ? 'Check the sign: (−1) × 0 = 0, not 2. 8 + 0 + 3 = 11.' : '',
    steps: [['Products.', R`2 \times 4 = 8,\quad (-1)\times 0 = 0,\quad 3 \times 1 = 3`], ['Add.', R`8 + 0 + 3 = 11`]], answer: '11',
    tg: { q: `${T(R`(2, -1, 3)\cdot(4, 0, 1)`)} dot product kandupidinga.`, hint: '2×4, (−1)×0, 3×1 multiply panni add pannunga.', steps: ['Products.', 'Add.'], answer: '11', trap: 'Sign check pannunga: (−1) × 0 = 0, 2 illa. 8 + 0 + 3 = 11.' } },
  { lv: 'b', q: `Find the length (L2 norm) of ${T(R`\mathbf{v} = (2, 3, 6)`)}.`, ans: 7, tol: 0.001, unit: '', hint: 'Square each component, add, take the square root.',
    trap: v => v === 49 ? 'That is |v|². Take the square root: √49 = 7.' : v === 11 ? 'That is the L1 norm (2 + 3 + 6). The L2 norm uses squares and a square root.' : '',
    steps: [['Squares.', R`4,\ 9,\ 36`], ['Add.', R`4 + 9 + 36 = 49`], ['Square root.', R`\sqrt{49} = 7`]], answer: '7',
    tg: { q: `${T(R`\mathbf{v} = (2, 3, 6)`)}-oda length (L2 norm) kandupidinga.`, hint: 'Ovvoru component-ayum square panni, add panni, square root edunga.', steps: ['Squares.', 'Add.', 'Square root.'], answer: '7', trap: 'Adhu |v|² (illa L1 norm 2 + 3 + 6). Squares, square root use pannunga: √49 = 7.' } },
  { lv: 'b', q: `Find the Euclidean distance between the points ${T(R`(1, 2)`)} and ${T(R`(4, 6)`)}.`, ans: 5, tol: 0.001, unit: '', hint: 'Subtract the points, then take the length of the difference.',
    trap: v => v === 7 ? 'That is the Manhattan distance (3 + 4). Euclidean = √(3² + 4²).' : v === 25 ? 'That is the distance squared. Take the square root.' : '',
    steps: [['Difference.', R`(4 - 1,\ 6 - 2) = (3, 4)`], ['Length.', R`\sqrt{9 + 16} = \sqrt{25} = 5`]], answer: '5',
    tg: { q: `${T(R`(1, 2)`)}, ${T(R`(4, 6)`)} points naduvula Euclidean distance kandupidinga.`, hint: 'Points-a subtract panni, difference-oda length edunga.', steps: ['Difference.', 'Length.'], answer: '5', trap: 'Adhu Manhattan distance (3 + 4) illa distance square. Euclidean = √(3² + 4²) = 5.' } },
  { lv: 'a', q: `Priya's taste is ${T(R`(4, 0, 3)`)} and Movie Y is ${T(R`(0, 4, 3)`)}. Find their cosine similarity.`, ans: 0.36, tol: 0.002, unit: '', hint: 'Dot product ÷ (product of the two lengths). Both lengths are 5.',
    trap: v => Math.abs(v - 9) < 0.01 ? 'That is only the dot product. Divide by |a| |b| = 25.' : Math.abs(v - 68.9) < 0.2 ? 'That is the angle in degrees. The question asks for cos θ.' : '',
    steps: [['Dot product.', R`4(0) + 0(4) + 3(3) = 9`], ['Lengths.', R`\|\mathbf{a}\| = \|\mathbf{b}\| = 5`], ['Cosine.', R`\tfrac{9}{25} = 0.36`]], answer: '0.36 (θ = 68.9°): only a little similar',
    tg: { q: `Priya taste ${T(R`(4, 0, 3)`)}, Movie Y ${T(R`(0, 4, 3)`)}. Avanga cosine similarity kandupidinga.`, hint: 'Dot product ÷ (rendu lengths-oda product). Rendu lengths-um 5.', steps: ['Dot product.', 'Lengths.', 'Cosine.'], answer: '0.36 (θ = 68.9°): konjam dhaan similar', trap: 'Adhu dot product mattum (illa degrees-la angle). |a| |b| = 25-aal divide pannunga: 0.36.' } },
  { lv: 'a', q: `Find the angle (in <b>degrees</b>) between ${T(R`(3, 1)`)} and ${T(R`(1, 2)`)}.`, ans: 45, tol: 0.05, unit: '°', hint: 'cos θ = a · b ÷ (|a| |b|) = 5 ÷ (√10 √5). Then cos⁻¹ in degree mode.',
    trap: v => Math.abs(v - 0.7854) < 0.002 ? 'That is the angle in radians. Convert: × 180 / π = 45°.' : Math.abs(v - 0.7071) < 0.002 ? 'That is cos θ. Take cos⁻¹ to get the angle.' : '',
    steps: [['Dot product.', R`3(1) + 1(2) = 5`], ['Lengths.', R`\sqrt{10} = 3.1623,\quad \sqrt5 = 2.2361`], ['Cosine.', R`\tfrac{5}{\sqrt{50}} = 0.7071`], ['Angle.', R`\cos^{-1}(0.7071) = 45^\circ`]], answer: '45°',
    tg: { q: `${T(R`(3, 1)`)}, ${T(R`(1, 2)`)} naduvula angle (<b>degrees</b>-la) kandupidinga.`, hint: 'cos θ = a · b ÷ (|a| |b|) = 5 ÷ (√10 √5). Appuram degree mode-la cos⁻¹.', steps: ['Dot product.', 'Lengths.', 'Cosine.', 'Angle.'], answer: '45°', trap: 'Adhu radians-la angle illa cos θ. Degrees-la: cos⁻¹(0.7071) = 45°.' } },
  { lv: 'a', q: `Find the scalar projection of ${T(R`\mathbf{a} = (2, 3)`)} on ${T(R`\mathbf{b} = (4, 3)`)}.`, ans: 3.4, tol: 0.002, unit: '', hint: 'a · b ÷ |b|.',
    trap: v => v === 17 ? 'You forgot to divide by |b| = 5.' : Math.abs(v - 0.68) < 0.002 ? 'You divided by |b|² = 25; that is the factor for the vector projection. Divide by |b| = 5.' : '',
    steps: [['Dot product.', R`8 + 9 = 17`], ['Length of b.', R`\sqrt{16 + 9} = 5`], ['Divide.', R`\tfrac{17}{5} = 3.4`]], answer: '3.4',
    tg: { q: `${T(R`\mathbf{b} = (4, 3)`)} mela ${T(R`\mathbf{a} = (2, 3)`)}-oda scalar projection kandupidinga.`, hint: 'a · b ÷ |b|.', steps: ['Dot product.', 'b-oda length.', 'Divide.'], answer: '3.4', trap: '|b| = 5-aal divide pannanum (|b|² = 25 illa, divide illaama-vum illa): 17 / 5 = 3.4.' } },
  { lv: 'a', q: `A neuron has ${T(R`\mathbf{w} = (0.5, -1, 2)`)} and bias ${T('b = -1')}. For the input ${T(R`\mathbf{x} = (2, 1, 3)`)} find ${T(R`z = \mathbf{w}\cdot\mathbf{x} + b`)}.`, ans: 5, tol: 0.001, unit: '', hint: 'w · x first (1 − 1 + 6), then add b.',
    trap: v => v === 6 ? 'You forgot the bias b = −1.' : '',
    steps: [['w · x.', R`0.5(2) + (-1)(1) + 2(3) = 1 - 1 + 6 = 6`], ['Add the bias.', R`z = 6 + (-1) = 5`]], answer: 'z = 5 (output 1)',
    tg: { q: `Oru neuron-ku ${T(R`\mathbf{w} = (0.5, -1, 2)`)}, bias ${T('b = -1')}. Input ${T(R`\mathbf{x} = (2, 1, 3)`)}-ku ${T(R`z = \mathbf{w}\cdot\mathbf{x} + b`)} kandupidinga.`, hint: 'Modhalla w · x (1 − 1 + 6), appuram b add.', steps: ['w · x.', 'Bias add.'], answer: 'z = 5 (output 1)', trap: 'Bias b = −1 marandhutteenga.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Cosine similarity of Priya and Movie X', q: 'Priya = (4, 0, 3), Movie X = (3, 0, 4). Find the cosine similarity and the angle, box by box.',
    steps: [{ l: 'Dot product:', pre: R`4(3) + 0(0) + 3(4) =`, ans: 24, tol: 0, hint: '12 + 0 + 12.' },
      { l: 'Length of Priya:', pre: R`\sqrt{16 + 0 + 9} =`, ans: 5, tol: 0.001, hint: '√25.' },
      { l: 'Length of Movie X:', pre: R`\sqrt{9 + 0 + 16} =`, ans: 5, tol: 0.001, hint: '√25.' },
      { l: 'Cosine similarity:', pre: R`\frac{24}{5 \times 5} =`, ans: 0.96, tol: 0.001, hint: '24 ÷ 25.' },
      { l: 'Angle in degrees:', pre: R`\cos^{-1}(0.96) =`, ans: 16.26, tol: 0.02, hint: 'Calculator in degree mode.' }],
    answer: 'cos θ = 0.96, θ = 16.26°: very similar.',
    tg: { t: 'Priya, Movie X cosine similarity', q: 'Priya = (4, 0, 3), Movie X = (3, 0, 4). Cosine similarity, angle-a box by box kandupidinga.',
      steps: ['Dot product:', 'Priya length:', 'Movie X length:', 'Cosine similarity:', 'Degrees-la angle:'],
      hints: ['12 + 0 + 12.', '√25.', '√25.', '24 ÷ 25.', 'Calculator degree mode-la.'], answer: 'cos θ = 0.96, θ = 16.26°: romba similar.' } },
  { lv: 'b', t: 'Distance between two students', q: 'Student A = (80, 60), student B = (70, 84) (Maths, Physics marks). Find the Euclidean distance.',
    steps: [{ l: 'Difference in Maths:', pre: R`80 - 70 =`, ans: 10, tol: 0, hint: 'Subtract the first components.' },
      { l: 'Difference in Physics:', pre: R`60 - 84 =`, ans: -24, tol: 0, hint: 'Subtract the second components (negative is fine).' },
      { l: 'Sum of squares:', pre: R`10^2 + (-24)^2 =`, ans: 676, tol: 0, hint: '100 + 576.' },
      { l: 'Distance:', pre: R`\sqrt{676} =`, ans: 26, tol: 0.001, hint: '26 × 26 = 676.' }],
    answer: 'd(A, B) = 26.',
    tg: { t: 'Rendu students naduvula distance', q: 'Student A = (80, 60), student B = (70, 84) (Maths, Physics marks). Euclidean distance kandupidinga.',
      steps: ['Maths difference:', 'Physics difference:', 'Squares sum:', 'Distance:'],
      hints: ['First components-a subtract.', 'Second components-a subtract (negative paravaayilla).', '100 + 576.', '26 × 26 = 676.'], answer: 'd(A, B) = 26.' } },
  { lv: 'a', t: 'Projection of a on b', q: 'a = (3, 4), b = (4, 3). Find the scalar projection and the vector projection of a on b.',
    steps: [{ l: 'Dot product:', pre: R`\mathbf{a}\cdot\mathbf{b} =`, ans: 24, tol: 0, hint: '12 + 12.' },
      { l: 'Length of b:', pre: R`\|\mathbf{b}\| =`, ans: 5, tol: 0.001, hint: '√(16 + 9).' },
      { l: 'Scalar projection:', pre: R`\frac{24}{5} =`, ans: 4.8, tol: 0.001, hint: 'Dot product ÷ |b|.' },
      { l: 'Factor for the vector projection:', pre: R`\frac{24}{\|\mathbf{b}\|^2} =`, ans: 0.96, tol: 0.001, hint: '24 ÷ 25.' },
      { l: 'x-component of proj:', pre: R`0.96 \times 4 =`, ans: 3.84, tol: 0.001, hint: 'Multiply the factor by b₁.' },
      { l: 'y-component of proj:', pre: R`0.96 \times 3 =`, ans: 2.88, tol: 0.001, hint: 'Multiply the factor by b₂.' }],
    answer: 'comp_b a = 4.8; proj_b a = (3.84, 2.88).',
    tg: { t: 'b mela a projection', q: 'a = (3, 4), b = (4, 3). b mela a-oda scalar projection, vector projection kandupidinga.',
      steps: ['Dot product:', 'b length:', 'Scalar projection:', 'Vector projection factor:', 'proj x-component:', 'proj y-component:'],
      hints: ['12 + 12.', '√(16 + 9).', 'Dot product ÷ |b|.', '24 ÷ 25.', 'Factor × b₁.', 'Factor × b₂.'], answer: 'comp_b a = 4.8; proj_b a = (3.84, 2.88).' } },
];

/* ---------- Try it yourself ---------- */
const PROJ_DATA = `import math

movies = {
    "Movie A": [3, 0, 4],
    "Movie B": [0, 4, 3],
    "Movie C": [0, 5, 0],
    "Movie D": [5, 1, 1],
    "Movie E": [2, 2, 2],
}
priya = [4, 0, 3]      # action, comedy, romance`;
const PROJ_TAIL = `
for sim, name in rank(priya, movies):
    print(f"{sim:.4f}  {name}")
print("Recommended for Priya:", recommend(priya, movies))`;

const TRYIT = [
  { label: 'Basic', title: 'The dot product with a loop', task: 'Complete <code>dot(a, b)</code>: multiply the matching entries of the two lists and add them up. The program then prints the shop bill. The checks also call it with other lists.',
    starter: `def dot(a, b):
    # multiply matching entries and add them up
    total = 0
    return total

q = [2, 1, 3]          # rice, oil, milk
p = [60, 150, 25]      # prices
print("Bill =", dot(q, p))`, input: '',
    tests: [['dot([1, 2, 3], [4, 5, 6]) is 32', 'dot([1, 2, 3], [4, 5, 6]) == 32'], ['dot([1, -1], [1, 1]) is 0 (perpendicular)', 'dot([1, -1], [1, 1]) == 0'], ['works for any length: dot([2], [7]) is 14', 'dot([2], [7]) == 14'], ['prints Bill = 345', /Bill\s*=\s*345/]],
    hint: 'for i in range(len(a)): total = total + a[i] * b[i]',
    sol: `def dot(a, b):
    total = 0
    for i in range(len(a)):
        total = total + a[i] * b[i]
    return total

q = [2, 1, 3]          # rice, oil, milk
p = [60, 150, 25]      # prices
print("Bill =", dot(q, p))`,
    tg: { task: '<code>dot(a, b)</code>-a complete pannunga: rendu lists-oda matching entries-a multiply panni add pannanum. Appuram program shop bill print pannum. Checks vera lists-oda-um call pannum.', plan: 'total = 0 → ovvoru position i-kkum loop → total-la a[i] * b[i] add → total return.', hint: 'for i in range(len(a)): total = total + a[i] * b[i]' } },

  { label: 'Basic', title: 'Two lengths: L2 and L1', task: 'Complete <code>l2(v)</code> (square root of the sum of squares) and <code>l1(v)</code> (sum of the absolute values). The program prints <code>5.0 7</code> for (3, 4) and (3, −4).',
    starter: `import math

def l2(v):
    # square every entry, add, square root
    return 0

def l1(v):
    # add the absolute values
    return 0

print(l2([3, 4]), l1([3, -4]))`, input: '',
    tests: [['l2([3, 4]) is 5', 'abs(l2([3, 4]) - 5) < 1e-9'], ['l2([2, 3, 6]) is 7', 'abs(l2([2, 3, 6]) - 7) < 1e-9'], ['l1([3, -4, 1]) is 8 (absolute values)', 'l1([3, -4, 1]) == 8'], ['prints 5.0 7', /5\.0 7/]],
    hint: 'l2: return math.sqrt(sum(x * x for x in v)). l1: return sum(abs(x) for x in v).',
    sol: `import math

def l2(v):
    return math.sqrt(sum(x * x for x in v))

def l1(v):
    return sum(abs(x) for x in v)

print(l2([3, 4]), l1([3, -4]))`,
    tg: { task: '<code>l2(v)</code> (squares sum-oda square root), <code>l1(v)</code> (absolute values sum) rendaiyum complete pannunga. (3, 4), (3, −4)-ku program <code>5.0 7</code> print pannum.', plan: 'l2: ovvoru x-kkum x * x, sum, math.sqrt. l1: ovvoru x-kkum abs(x), sum.', hint: 'l2: return math.sqrt(sum(x * x for x in v)). l1: return sum(abs(x) for x in v).' } },

  { label: 'Challenge', title: 'Cosine similarity that never crashes', task: 'Complete <code>cosine(a, b)</code> = dot product ÷ (|a| × |b|). If either vector has length 0, return <code>0.0</code> instead of dividing by zero. The program prints the similarity of Priya and Movie X (0.96).',
    starter: `import math

def cosine(a, b):
    # dot product / (length of a * length of b)
    # if a length is 0, return 0.0
    return 1.0

print(round(cosine([4, 0, 3], [3, 0, 4]), 2))`, input: '',
    tests: [['Priya and Movie X: 0.96', 'abs(cosine([4, 0, 3], [3, 0, 4]) - 0.96) < 1e-9'], ['perpendicular vectors give 0', 'abs(cosine([1, 0], [0, 1])) < 1e-9'], ['opposite vectors give -1', 'abs(cosine([1, 1], [-2, -2]) + 1) < 1e-9'], ['a zero vector gives 0.0 (no crash)', 'cosine([0, 0], [1, 2]) == 0'], ['prints 0.96', /^0\.96$/m]],
    hint: 'd = sum(a[i] * b[i] for i in range(len(a))); na = math.sqrt(sum(x * x for x in a)); same for nb; if na == 0 or nb == 0: return 0.0; return d / (na * nb)',
    sol: `import math

def cosine(a, b):
    d = sum(a[i] * b[i] for i in range(len(a)))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    if na == 0 or nb == 0:
        return 0.0
    return d / (na * nb)

print(round(cosine([4, 0, 3], [3, 0, 4]), 2))`,
    tg: { task: '<code>cosine(a, b)</code> = dot product ÷ (|a| × |b|) complete pannunga. Edhaavadhu vector length 0-na, zero-aal divide pannaama <code>0.0</code> return pannunga. Program Priya, Movie X similarity (0.96) print pannum.', plan: 'dot product d → rendu lengths na, nb → na or nb zero-na 0.0 → illaatti d / (na * nb).', hint: 'd = sum(a[i] * b[i] …); na = math.sqrt(sum(x * x for x in a)); nb-um adhe maadhiri; if na == 0 or nb == 0: return 0.0; return d / (na * nb)' } },

  { label: 'Basic', title: 'NumPy: the bill and the unit vector in one line each', task: 'Use NumPy. <code>bill(q, p)</code> returns the dot product (use <code>@</code> or <code>np.dot</code>); <code>unit(v)</code> returns v divided by its length (<code>np.linalg.norm</code>). No loops needed.',
    starter: `import numpy as np

def bill(q, p):
    # the dot product of quantities and prices
    return 0

def unit(v):
    # v divided by its length
    return v

print("Total =", bill(np.array([2, 1, 3]), np.array([60, 150, 25])))
print("Unit =", unit(np.array([3, 4])))`, input: '',
    tests: [['bill of the shop is 345', 'bill(np.array([2, 1, 3]), np.array([60, 150, 25])) == 345'], ['another bill: (1, 1) at (10, 20) is 30', 'bill(np.array([1, 1]), np.array([10, 20])) == 30'], ['unit((3, 4)) is (0.6, 0.8)', 'np.allclose(unit(np.array([3.0, 4.0])), [0.6, 0.8])'], ['any unit vector has length 1', 'abs(np.linalg.norm(unit(np.array([1.0, 2.0, 2.0]))) - 1) < 1e-9'], ['prints Total = 345', /Total\s*=\s*345/]],
    hint: 'return q @ p   and   return v / np.linalg.norm(v)',
    sol: `import numpy as np

def bill(q, p):
    return q @ p

def unit(v):
    return v / np.linalg.norm(v)

print("Total =", bill(np.array([2, 1, 3]), np.array([60, 150, 25])))
print("Unit =", unit(np.array([3, 4])))`,
    tg: { task: 'NumPy use pannunga. <code>bill(q, p)</code> dot product return pannanum (<code>@</code> illa <code>np.dot</code>); <code>unit(v)</code> v-a adhoda length-aal (<code>np.linalg.norm</code>) divide panni return pannanum. Loops venaam.', plan: 'bill: oru line q @ p. unit: oru line v / np.linalg.norm(v) (broadcasting ovvoru entry-ayum divide pannum).', hint: 'return q @ p   ,   return v / np.linalg.norm(v)' } },

  { label: 'Real-world', title: 'Who is the nearest student? (1-nearest-neighbour)', story: 'A college counsellor has 4 past students as points (study hours per day, attendance × 10 %) with their result. A new student comes in. The counsellor looks at the <b>most similar</b> past student, the one at the smallest distance.',
    task: 'Complete <code>distance(p, q)</code> (Euclidean) and <code>nearest(points, q)</code>, which returns the <b>index</b> of the point closest to q. The program prints the nearest student and their result.',
    table: '<table class="t"><tr><th>index</th><th>study hours</th><th>attendance</th><th>result</th></tr><tr><td>0</td><td>8</td><td>9</td><td>Pass</td></tr><tr><td>1</td><td>6</td><td>7</td><td>Pass</td></tr><tr><td>2</td><td>2</td><td>3</td><td>Fail</td></tr><tr><td>3</td><td>3</td><td>6</td><td>Fail</td></tr></table>',
    starter: `import math

students = [[8, 9], [6, 7], [2, 3], [3, 6]]
labels = ["Pass", "Pass", "Fail", "Fail"]

def distance(p, q):
    # Euclidean distance between two points
    return 0

def nearest(points, q):
    # return the INDEX of the point closest to q
    return 0

new = [6, 5]
i = nearest(students, new)
print("Nearest:", students[i], labels[i])`, input: '',
    tests: [['distance((1, 2), (4, 6)) is 5', 'abs(distance([1, 2], [4, 6]) - 5) < 1e-9'], ['distance works in 3-D', 'abs(distance([1, 2, 2], [0, 0, 0]) - 3) < 1e-9'], ['nearest to (6, 5) is index 1', 'nearest(students, [6, 5]) == 1'], ['other points: nearest([[0, 0], [10, 10], [5, 4]], [6, 5]) is 2', 'nearest([[0, 0], [10, 10], [5, 4]], [6, 5]) == 2'], ['prints Nearest: [6, 7] Pass', /Nearest:\s*\[6, 7\]\s*Pass/]],
    hint: 'distance: math.sqrt(sum((p[i] - q[i]) ** 2 for i in range(len(p)))). nearest: start with best = 0; for every i, if distance(points[i], q) < distance(points[best], q): best = i.',
    sol: `import math

students = [[8, 9], [6, 7], [2, 3], [3, 6]]
labels = ["Pass", "Pass", "Fail", "Fail"]

def distance(p, q):
    return math.sqrt(sum((p[i] - q[i]) ** 2 for i in range(len(p))))

def nearest(points, q):
    best = 0
    for i in range(len(points)):
        if distance(points[i], q) < distance(points[best], q):
            best = i
    return best

new = [6, 5]
i = nearest(students, new)
print("Nearest:", students[i], labels[i])`,
    tg: { story: 'Oru college counsellor-kitta 4 pazhaya students points-aa (naal-ku padikkura neram, attendance × 10 %) result-oda irukku. Oru pudhu student varaanga. Counsellor <b>romba similar</b>-aana pazhaya student-a, kammi distance-la irukuravara, paappaanga.',
      task: '<code>distance(p, q)</code> (Euclidean), q-ku romba kitta irukura point-oda <b>index</b>-a return pannura <code>nearest(points, q)</code> rendaiyum complete pannunga. Program nearest student-ayum avanga result-ayum print pannum.',
      plan: 'distance: ovvoru position-layum difference square, sum, sqrt. nearest: best = 0-la start; ovvoru i-kkum distance chinnadha-na best = i; kadaisiya best return.', hint: 'distance: math.sqrt(sum((p[i] - q[i]) ** 2 for i in range(len(p)))). nearest: best = 0; distance(points[i], q) < distance(points[best], q)-na best = i.' } },

  { label: 'Challenge', title: 'The shadow: vector projection', task: `Complete <code>project(a, b)</code>: the vector projection ${T(R`\frac{\mathbf{a}\cdot\mathbf{b}}{\mathbf{b}\cdot\mathbf{b}}\,\mathbf{b}`)} as a <b>list</b>. The checks also test that the leftover a − proj is perpendicular to b.`,
    starter: `def dot(a, b):
    return sum(a[i] * b[i] for i in range(len(a)))

def project(a, b):
    # (a . b / b . b) times every entry of b, as a list
    return [0, 0]

print([round(x, 4) for x in project([3, 4], [4, 3])])`, input: '',
    tests: [['project((3, 4), (4, 3)) is (3.84, 2.88)', 'isinstance(project([3, 4], [4, 3]), list) and all(abs(x - y) < 1e-9 for x, y in zip(project([3, 4], [4, 3]), [3.84, 2.88]))'], ['project((3, 1), (1, 2)) is (1, 2)', 'all(abs(x - y) < 1e-9 for x, y in zip(project([3, 1], [1, 2]), [1, 2]))'], ['works in 3-D: project((1, 0, 0), (0, 2, 0)) is (0, 0, 0)', 'len(project([1, 0, 0], [0, 2, 0])) == 3 and all(abs(x) < 1e-9 for x in project([1, 0, 0], [0, 2, 0]))'], ['the leftover is perpendicular to b', 'abs(dot([x - p for x, p in zip([2, 7], project([2, 7], [3, 1]))], [3, 1])) < 1e-9'], ['prints [3.84, 2.88]', /\[3\.84, 2\.88\]/]],
    hint: 'k = dot(a, b) / dot(b, b); return [k * x for x in b]',
    sol: `def dot(a, b):
    return sum(a[i] * b[i] for i in range(len(a)))

def project(a, b):
    k = dot(a, b) / dot(b, b)
    return [k * x for x in b]

print([round(x, 4) for x in project([3, 4], [4, 3])])`,
    tg: { task: `<code>project(a, b)</code>-a complete pannunga: vector projection ${T(R`\frac{\mathbf{a}\cdot\mathbf{b}}{\mathbf{b}\cdot\mathbf{b}}\,\mathbf{b}`)} oru <b>list</b>-aa. Meedhi a − proj, b-ku perpendicular-aa nu-um checks paakkum.`, plan: 'k = dot(a, b) / dot(b, b) (oru number) → b-oda ovvoru entry-ayum k-aal multiply → list return.', hint: 'k = dot(a, b) / dot(b, b); return [k * x for x in b]' } },

  { label: 'Real-world', title: 'A neuron decides: z = w · x + b', story: 'A bank tries a tiny "neuron" to pre-screen loan forms. Each form becomes a feature vector x; the bank chose weights w and a bias b. If z = w · x + b is at least 0 the form goes forward (output 1), otherwise it is held (output 0).',
    task: 'The program reads the weights, the inputs and the bias with <code>input()</code>. Complete <code>neuron(w, x, b)</code> so it returns the pair <code>(z, output)</code>. For the test input it prints <code>z = 2.0 output = 1</code>; a second check uses other input.',
    starter: `w = [float(t) for t in input("weights: ").split()]
x = [float(t) for t in input("inputs: ").split()]
b = float(input("bias: "))

def neuron(w, x, b):
    # z = w . x + b ; output 1 if z >= 0 else 0 ; return (z, output)
    z = 0
    return z, 0

z, out = neuron(w, x, b)
print("z =", z, "output =", out)`, input: '2 -1\n3 1\n-3',
    tests: [['neuron([2, -1], [3, 1], -3) gives (2, 1)', 'neuron([2, -1], [3, 1], -3) == (2, 1)'], ['neuron([0.5, -1, 2], [2, 1, 3], -1) gives z = 5', 'neuron([0.5, -1, 2], [2, 1, 3], -1)[0] == 5'], ['a negative z gives output 0', 'neuron([2, -1], [1, 2], -3) == (-3, 0)'], ['prints z = 2.0 output = 1', /z = 2\.0 output = 1/], ['other input (x = 1 2): prints z = -3.0 output = 0', /z = -3\.0 output = 0/, '2 -1\n1 2\n-3']],
    hint: 'z = sum(w[i] * x[i] for i in range(len(w))) + b; return z, (1 if z >= 0 else 0)',
    sol: `w = [float(t) for t in input("weights: ").split()]
x = [float(t) for t in input("inputs: ").split()]
b = float(input("bias: "))

def neuron(w, x, b):
    z = sum(w[i] * x[i] for i in range(len(w))) + b
    return z, (1 if z >= 0 else 0)

z, out = neuron(w, x, b)
print("z =", z, "output =", out)`,
    tg: { story: 'Oru bank loan forms-a modhalla screen panna oru chinna "neuron" try pannudhu. Ovvoru form-um oru feature vector x aagum; bank weights w, bias b choose pannirukku. z = w · x + b 0 illa adhukku mela-na form munnaadi pogum (output 1), illaatti hold (output 0).',
      task: 'Program <code>input()</code>-la weights, inputs, bias padikkum. <code>neuron(w, x, b)</code> <code>(z, output)</code> jodiya return pannura maadhiri complete pannunga. Test input-ku <code>z = 2.0 output = 1</code> print aaganum; rendaavadhu check vera input use pannum.',
      plan: 'z = dot product + b → output = z ≥ 0-na 1 illaatti 0 → (z, output) return.', hint: 'z = sum(w[i] * x[i] for i in range(len(w))) + b; return z, (1 if z >= 0 else 0)' } },

  { label: 'Project', title: 'Mini movie recommender', story: 'Put the whole topic together into one working program, like the engine behind a streaming app: vectors for tastes and movies, the dot product, lengths, cosine similarity, a ranking and a recommendation.',
    task: 'Complete the five functions, in order: <code>dot</code>, <code>norm</code>, <code>cosine</code> (0.0 for a zero vector), <code>rank(user, movies)</code> (a list of <code>(similarity, name)</code> pairs, most similar first) and <code>recommend(user, movies)</code> (the name of the most similar movie). The program prints the ranking for Priya and the recommendation. The checks also try a comedy fan and a different movie list.',
    table: `<table class="t"><tr><th>Movie</th><th>action</th><th>comedy</th><th>romance</th></tr><tr><td>A</td><td>3</td><td>0</td><td>4</td></tr><tr><td>B</td><td>0</td><td>4</td><td>3</td></tr><tr><td>C</td><td>0</td><td>5</td><td>0</td></tr><tr><td>D</td><td>5</td><td>1</td><td>1</td></tr><tr><td>E</td><td>2</td><td>2</td><td>2</td></tr><tr><td><b>Priya</b></td><td>4</td><td>0</td><td>3</td></tr></table>`,
    starter: `${PROJ_DATA}

def dot(a, b):
    # 1. multiply matching entries and add
    return 0

def norm(v):
    # 2. length = square root of v . v
    return 1

def cosine(a, b):
    # 3. dot / (norm * norm); return 0.0 if a length is 0
    return 0.0

def rank(user, movies):
    # 4. list of (similarity, name) for every movie, most similar first
    return []

def recommend(user, movies):
    # 5. the name of the most similar movie
    return ""
${PROJ_TAIL}`, input: '',
    tests: [['dot([1, 2, 3], [4, 5, 6]) is 32', 'dot([1, 2, 3], [4, 5, 6]) == 32'], ['norm([2, 3, 6]) is 7', 'abs(norm([2, 3, 6]) - 7) < 1e-9'], ['cosine: Priya vs Movie B is 0.36; a zero vector gives 0', 'abs(cosine([4, 0, 3], [0, 4, 3]) - 0.36) < 1e-9 and cosine([0, 0, 0], [1, 2, 3]) == 0'], ['rank gives 5 pairs, Movie A first', "isinstance(rank(priya, movies), list) and len(rank(priya, movies)) == 5 and rank(priya, movies)[0][1] == 'Movie A' and rank(priya, movies)[-1][1] == 'Movie C'"], ['a comedy fan (1, 5, 0) gets Movie C', "recommend([1, 5, 0], movies) == 'Movie C'"], ['works on another movie list', "recommend([1, 0], {'X': [0, 1], 'Y': [2, 1]}) == 'Y'"], ['prints Recommended for Priya: Movie A', /Recommended for Priya:\s*Movie A/]],
    hint: 'dot: sum of a[i] * b[i]. norm: math.sqrt(dot(v, v)). cosine: guard the zero lengths. rank: sorted([(cosine(user, v), name) for name, v in movies.items()], reverse=True). recommend: rank(user, movies)[0][1].',
    sol: `${PROJ_DATA}

def dot(a, b):
    return sum(a[i] * b[i] for i in range(len(a)))

def norm(v):
    return math.sqrt(dot(v, v))

def cosine(a, b):
    na, nb = norm(a), norm(b)
    if na == 0 or nb == 0:
        return 0.0
    return dot(a, b) / (na * nb)

def rank(user, movies):
    pairs = [(cosine(user, v), name) for name, v in movies.items()]
    return sorted(pairs, reverse=True)

def recommend(user, movies):
    return rank(user, movies)[0][1]
${PROJ_TAIL}`,
    tg: { story: 'Mottha topic-ayum oru working program-aa serunga, oru streaming app-kku pinnaadi irukura engine maadhiri: tastes-kkum movies-kkum vectors, dot product, lengths, cosine similarity, ranking, recommendation.',
      task: 'Anju functions-ayum order-la complete pannunga: <code>dot</code>, <code>norm</code>, <code>cosine</code> (zero vector-ku 0.0), <code>rank(user, movies)</code> (<code>(similarity, name)</code> jodigal list, romba similar first), <code>recommend(user, movies)</code> (romba similar movie peru). Program Priya-ku ranking-um recommendation-um print pannum. Checks oru comedy fan-ayum vera movie list-ayum try pannum.',
      plan: '(1) dot: loop illa sum. (2) norm: sqrt(dot(v, v)). (3) cosine: lengths zero-na 0.0, illaatti dot / (na * nb). (4) rank: ovvoru movie-kkum (cosine, name), sorted(..., reverse=True). (5) recommend: rank-la first pair-oda name.',
      hint: 'rank: sorted([(cosine(user, v), name) for name, v in movies.items()], reverse=True). recommend: rank(user, movies)[0][1].' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { err: /can't multiply sequence by non-int/, en: 'Python lists cannot be multiplied together: <code>[1, 2] * [3, 4]</code> is a <b>TypeError</b>. Multiply entry by entry in a loop (<code>a[i] * b[i]</code>), or turn them into NumPy arrays first.', tg: 'Python lists-a onnoda onnu multiply panna mudiyaadhu: <code>[1, 2] * [3, 4]</code> = <b>TypeError</b>. Loop-la entry by entry multiply pannunga (<code>a[i] * b[i]</code>), illa modhalla NumPy arrays-aa maathunga.' },
  { err: /not aligned|mismatch in its core dimension|could not be broadcast|list index out of range/, en: 'The two vectors have <b>different lengths</b>. A dot product (and a distance) needs matching entries: check <code>len(a) == len(b)</code> and that the loop runs over <code>range(len(a))</code>.', tg: 'Rendu vectors-um <b>vera vera length</b>. Dot product (distance-um)-ku matching entries venum: <code>len(a) == len(b)</code>-a, loop <code>range(len(a))</code> mela odudha nu check pannunga.' },
  { err: /ZeroDivisionError|division by zero/, en: 'Division by zero: one vector has <b>length 0</b> (all zeros). A zero vector has no direction, so check <code>if na == 0 or nb == 0: return 0.0</code> before dividing.', tg: 'Zero-aal divide: oru vector-oda <b>length 0</b> (ellame zero). Zero vector-ku direction illa, so divide panradhukku munnaadi <code>if na == 0 or nb == 0: return 0.0</code> check pannunga.' },
  { err: /math domain error/, en: '<code>math.acos</code> got a number slightly above 1 (or below −1) because of rounding, e.g. 1.0000000000000002. Clamp it first: <code>c = max(-1, min(1, c))</code>.', tg: 'Rounding-aala <code>math.acos</code>-ku 1-ai vida konjam periya (illa −1-ai vida chinna) number vandhuchu, udhaaranam 1.0000000000000002. Modhalla clamp pannunga: <code>c = max(-1, min(1, c))</code>.' },
  { code: /math\.acos|np\.arccos/, no: /degrees/, en: '<code>acos</code> gives the angle in <b>radians</b> (0.2838 for 16.26°). For degrees wrap it: <code>math.degrees(math.acos(c))</code>.', tg: '<code>acos</code> angle-a <b>radians</b>-la kudukkum (16.26°-ku 0.2838). Degrees venum-na: <code>math.degrees(math.acos(c))</code>.' },
  { code: /def (l2|norm)\b/, no: /sqrt|\*\*\s*0?\.5|linalg/, en: 'Your length function has no <b>square root</b>: it returns |v|² (25 instead of 5 for (3, 4)). Use <code>math.sqrt(...)</code>.', tg: 'Unga length function-la <b>square root</b> illa: adhu |v|² return pannudhu ((3, 4)-ku 5-ku badhila 25). <code>math.sqrt(...)</code> use pannunga.' },
  { code: /def l1\b/, no: /abs/, en: 'The L1 norm adds the <b>absolute values</b>: |3| + |−4| = 7, not 3 + (−4) = −1. Use <code>abs(x)</code>.', tg: 'L1 norm <b>absolute values</b>-a add pannum: |3| + |−4| = 7, 3 + (−4) = −1 illa. <code>abs(x)</code> use pannunga.' },
  { code: /range\s*\(\s*len\s*\(\s*\w+\s*\)\s*-\s*1\s*\)/, en: '<code>range(len(a) - 1)</code> skips the <b>last</b> entry. <code>range(len(a))</code> already stops before len(a).', tg: '<code>range(len(a) - 1)</code> <b>kadaisi</b> entry-a skip pannidum. <code>range(len(a))</code> already len(a)-ku munnaadi nikkum.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define a scalar and a vector. Give one example of each.', co: '—', k: 'K1',
      a: 'A <b>scalar</b> is a single number that has only magnitude, e.g. the temperature 32 °C or the price ₹60. A <b>vector</b> is an ordered list of numbers (magnitude and direction), e.g. v = (3, 4), or one student\'s marks (85, 72, 90).',
      tg: { q: 'Scalar, vector define panni ovvonnukkum oru example kudunga.', a: 'Scalar = oru number (alavu mattum): 32 °C. Vector = order-aana numbers list (alavu + direction): (3, 4), oru student-oda marks. Rendu definitions-um example-um ezhudhunga.' } },
    { q: 'What is a feature vector? Give an example from machine learning.', co: '—', k: 'K1',
      a: 'A feature vector is one example (data row) written as an ordered list of its feature values, x = (x₁, …, xₙ). Example: a house described by (area 1200 sq ft, 3 bedrooms, age 10 years) is the feature vector (1200, 3, 10). Every row of a dataset is one feature vector.',
      tg: { q: 'Feature vector-na enna? ML-la irundhu oru example kudunga.', a: 'Oru data row-a adhoda feature values order-la list-aa ezhudhuradhu. Veedu (1200, 3, 10) example. Dataset-la ovvoru row-um oru feature vector nu sollunga.' } },
    { q: 'If a = (2, −1) and b = (1, 4), find a + b and 3a.', co: '—', k: 'K3',
      a: `${T(R`\mathbf{a} + \mathbf{b} = (2 + 1,\ -1 + 4) = (3, 3)`)}; ${T(R`3\mathbf{a} = (6, -3)`)}. Addition and scalar multiplication work component by component.`,
      tg: { q: 'a = (2, −1), b = (1, 4)-ku a + b, 3a kandupidinga.', a: 'Component by component: a + b = (3, 3), 3a = (6, −3).' } },
    { q: 'Define the L2 norm of a vector. Find the L2 norm of (2, 3, 6).', co: '—', k: 'K3',
      a: `The L2 (Euclidean) norm is the length of the vector: ${T(R`\|\mathbf{v}\|_2 = \sqrt{v_1^2 + \dots + v_n^2}`)}. For (2, 3, 6): ${T(R`\sqrt{4 + 9 + 36} = \sqrt{49} = 7`)}.`,
      tg: { q: 'L2 norm define panni (2, 3, 6)-oda L2 norm kandupidinga.', a: 'L2 norm = squares sum-oda square root (length). √(4 + 9 + 36) = 7.' } },
    { q: 'Distinguish between the L1 and the L2 norm. Compute both for v = (3, −4).', co: '—', k: 'K2',
      a: `L1 adds the absolute values (city-block / Manhattan length): ${T(R`\|\mathbf{v}\|_1 = |3| + |-4| = 7`)}. L2 is the straight-line (Pythagoras) length: ${T(R`\|\mathbf{v}\|_2 = \sqrt{9 + 16} = 5`)}. Always ${T(R`\|\mathbf{v}\|_2 \le \|\mathbf{v}\|_1`)}.`,
      tg: { q: 'L1, L2 norm vidhyaasam sollunga. v = (3, −4)-ku rendaiyum kandupidinga.', a: 'L1 = absolute values sum (taxi distance) = 7; L2 = nera line (Pythagoras) = 5. L2 ≤ L1.' } },
    { q: 'What is a unit vector? Find the unit vector in the direction of (3, 4).', co: '—', k: 'K3',
      a: `A unit vector has length 1 and keeps only the direction: ${T(R`\hat{\mathbf{v}} = \mathbf{v}/\|\mathbf{v}\|`)}. ${T(R`\|(3,4)\| = 5`)}, so ${T(R`\hat{\mathbf{v}} = (0.6, 0.8)`)}; check ${T(R`\sqrt{0.36 + 0.64} = 1`)}.`,
      tg: { q: 'Unit vector-na enna? (3, 4) direction-la unit vector kandupidinga.', a: 'Length 1 irukura vector, direction mattum. (3, 4)/5 = (0.6, 0.8); length 1 nu check pannunga.' } },
    { q: 'Find the Euclidean distance between the points (1, 2) and (4, 6).', co: '—', k: 'K3',
      a: `${T(R`d = \sqrt{(4 - 1)^2 + (6 - 2)^2} = \sqrt{9 + 16} = 5`)}.`,
      tg: { q: '(1, 2), (4, 6) points naduvula Euclidean distance kandupidinga.', a: 'Difference (3, 4), length √25 = 5.' } },
    { q: 'Define the dot product of two vectors. Compute (2, −1, 3) · (4, 0, 1).', co: '—', k: 'K3',
      a: `${T(R`\mathbf{a}\cdot\mathbf{b} = \sum_{i=1}^{n} a_i b_i`)}: multiply the matching components and add; the result is a scalar. ${T(R`(2)(4) + (-1)(0) + (3)(1) = 8 + 0 + 3 = 11`)}.`,
      tg: { q: 'Dot product define panni (2, −1, 3) · (4, 0, 1) kandupidinga.', a: 'Matching components multiply panni add, answer oru scalar. 8 + 0 + 3 = 11.' } },
    { q: 'State the geometric meaning of the dot product.', co: '—', k: 'K2',
      a: `${T(R`\mathbf{a}\cdot\mathbf{b} = \|\mathbf{a}\|\,\|\mathbf{b}\|\cos\theta`)}, where θ is the angle between the vectors. It is positive when they point roughly the same way (θ < 90°), zero when they are perpendicular, and negative when they point against each other (θ > 90°). It also equals |b| × (projection of a on b).`,
      tg: { q: 'Dot product-oda geometric artham sollunga.', a: 'a · b = |a| |b| cos θ. θ < 90° positive, 90° zero, > 90° negative. |b| × projection nu-um sollalaam.' } },
    { q: 'When are two vectors orthogonal? Check whether (3, −4, 1) and (1, 1, 1) are orthogonal.', co: '—', k: 'K3',
      a: `Two non-zero vectors are orthogonal (perpendicular) when their dot product is 0 (θ = 90°). ${T(R`(3)(1) + (-4)(1) + (1)(1) = 0`)}, so yes, they are orthogonal.`,
      tg: { q: 'Rendu vectors eppo orthogonal? (3, −4, 1), (1, 1, 1) orthogonal-aa nu check pannunga.', a: 'Dot product 0 aanaa orthogonal (90°). 3 − 4 + 1 = 0, so aamaa.' } },
    { q: 'Define cosine similarity. What is its range and what do the extreme values mean?', co: '—', k: 'K1',
      a: `${T(R`\cos\theta = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{a}\|\,\|\mathbf{b}\|}`)}, range [−1, 1]. 1 = same direction (most similar), 0 = orthogonal (unrelated), −1 = opposite direction. For non-negative data such as ratings or word counts it lies in [0, 1].`,
      tg: { q: 'Cosine similarity define pannunga. Range enna, extreme values artham enna?', a: 'Dot ÷ rendu lengths. −1 to 1: 1 ore direction, 0 sambandham illa, −1 opposite. Ratings maadhiri negative illaadha data-ku 0 to 1.' } },
    { q: 'Find the angle between the vectors (1, 0) and (1, 1).', co: '—', k: 'K3',
      a: `${T(R`\cos\theta = \frac{1}{1 \times \sqrt2} = 0.7071`)}, so ${T(R`\theta = 45^\circ`)}.`,
      tg: { q: '(1, 0), (1, 1) vectors naduvula angle kandupidinga.', a: 'Dot 1, lengths 1, √2: cos θ = 0.7071 → 45°.' } },
    { q: 'Find the cosine similarity of a = (4, 0, 3) and b = (3, 0, 4).', co: '—', k: 'K3',
      a: `${T(R`\mathbf{a}\cdot\mathbf{b} = 12 + 0 + 12 = 24`)}; ${T(R`\|\mathbf{a}\| = \|\mathbf{b}\| = 5`)}; ${T(R`\cos\theta = 24/25 = 0.96`)} (θ = 16.26°): very similar.`,
      tg: { q: 'a = (4, 0, 3), b = (3, 0, 4) cosine similarity kandupidinga.', a: 'Dot 24, lengths 5, 5 → 0.96 (16.26°): romba similar.' } },
    { q: 'Define the scalar projection of a on b. Compute it for a = (2, 3), b = (4, 3).', co: '—', k: 'K3',
      a: `${T(R`\text{comp}_{\mathbf{b}}\mathbf{a} = \|\mathbf{a}\|\cos\theta = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|}`)}: the signed length of the shadow of a on the line of b. ${T(R`\frac{8 + 9}{5} = 3.4`)}.`,
      tg: { q: 'b mela a-oda scalar projection define panni a = (2, 3), b = (4, 3)-ku kandupidinga.', a: 'a · b ÷ |b| (nizhal length). 17 / 5 = 3.4.' } },
    { q: 'Write the weighted sum computed by a neuron. Evaluate it for w = (2, −1), x = (3, 1), b = −3.', co: '—', k: 'K3',
      a: `${T(R`z = \mathbf{w}\cdot\mathbf{x} + b = \sum_i w_i x_i + b`)}. ${T(R`z = 6 - 1 - 3 = 2`)}; with the step rule (1 if z ≥ 0) the output is 1.`,
      tg: { q: 'Neuron kandupidikkura weighted sum ezhudhi w = (2, −1), x = (3, 1), b = −3-ku evaluate pannunga.', a: 'z = w · x + b = 6 − 1 − 3 = 2 → output 1.' } },
    { q: 'Why is cosine similarity often preferred to Euclidean distance for comparing documents or user ratings?', co: '—', k: 'K2',
      a: 'Cosine similarity depends only on the <b>direction</b> of the vectors, not their length. A long and a short document on the same subject, or a user who rates everything low and one who rates high but likes the same genres, point the same way (cosine ≈ 1) even though their Euclidean distance is large. Example: (4, 0, 3) and (2, 0, 1.5) have cosine 1 but distance 2.5.',
      tg: { q: 'Documents, user ratings compare panna Euclidean distance-ai vida cosine similarity yen?', a: 'Cosine direction-a mattum paakkum, length-a illa. Chinna/periya document, kammi/adhiga ratings ore taste-na cosine ≈ 1, distance periyadhaa irundhaalum. (4, 0, 3), (2, 0, 1.5) example.' } },
    { q: 'How do + and * behave on Python lists compared with NumPy arrays?', co: '—', k: 'K2',
      a: 'Lists: <code>[3, 4] + [4, 3]</code> joins them into [3, 4, 4, 3]; <code>[3, 4] * 2</code> repeats into [3, 4, 3, 4]; list * list is a TypeError. Arrays: + and * are <b>element-wise</b>: [7 7], [6 8], and a * b = [12 12]. The dot product of arrays is <code>a @ b</code> = 24.',
      tg: { q: 'Python lists-la +, * NumPy arrays-oda compare panna epdi work aagum?', a: 'Lists: + join, * repeat, list * list error. Arrays: element-wise ([7 7], [6 8], [12 12]). Dot product a @ b.' } },
    { q: 'What is broadcasting in NumPy? Give an example.', co: '—', k: 'K2',
      a: 'Broadcasting lets NumPy combine arrays of different shapes by stretching the smaller one (for example a scalar) to match the bigger one, without copying data. Example: <code>np.array([3, 4]) + 10</code> gives [13 14]; <code>v / np.linalg.norm(v)</code> divides every entry by the length.',
      tg: { q: 'NumPy-la broadcasting-na enna? Example kudunga.', a: 'Chinna array-a (scalar-a) periya array size-ku stretch panni combine pannuradhu. [3, 4] + 10 = [13 14]; v / norm(v).' } },
    { q: 'What do np.dot(a, b), a @ b and np.linalg.norm(a) compute?', co: '—', k: 'K1',
      a: '<code>np.dot(a, b)</code> and <code>a @ b</code> both compute the dot product Σ aᵢbᵢ (for 1-D arrays). <code>np.linalg.norm(a)</code> computes the L2 length √Σ aᵢ²; <code>np.linalg.norm(a, 1)</code> gives the L1 norm. For a = (3, 4), b = (4, 3): 24, 24 and 5.0.',
      tg: { q: 'np.dot(a, b), a @ b, np.linalg.norm(a) enna kandupidikkum?', a: 'Mudhal rendum dot product; norm L2 length (ord = 1 kudutha L1). (3, 4), (4, 3)-ku 24, 24, 5.0.' } },
    { q: 'Why is vectorised NumPy code faster than a Python loop?', co: '—', k: 'K2',
      a: 'A Python loop executes one interpreted step per element (type checks, object handling each time). A vectorised operation such as <code>x @ y</code> hands the whole array to optimised compiled C code that runs over contiguous memory in one call (often using SIMD instructions). For large vectors this is typically tens to hundreds of times faster, and the code is shorter and clearer.',
      tg: { q: 'Python loop-ai vida vectorised NumPy code yen fast?', a: 'Loop ovvoru element-kkum oru interpreted step; vectorised mottha array-ayum compiled C code-kitta oru call-la kudukkum. Periya vectors-ku pala madangu fast, code-um chinnadhu.' } },
  ],
  partB: [
    { q: 'Explain scalars and vectors. Show how a vector is represented as a list and as an arrow, and explain feature vectors. For a = (3, 1) and b = (1, 2) find a + b, a − b, 2a and −a and illustrate them geometrically.', marks: 13, co: '—', k: 'K2',
      a: `<ol>
        <li><b>Scalar vs vector</b> <span class="mk">2 marks</span> scalar = one number (magnitude), e.g. 32 °C; vector = ordered list ${T(R`(v_1, \dots, v_n) \in \mathbb{R}^n`)} (magnitude and direction). Components, dimension n.</li>
        <li><b>List and arrow</b> <span class="mk">2 marks</span> (3, 4) is the arrow from the origin to the point (3, 4): 3 along x, 4 along y. Order matters: (3, 4) ≠ (4, 3).</li>
        <li><b>Feature vectors</b> <span class="mk">2 marks</span> each data row = one vector in a fixed feature order, e.g. a student (85, 72, 90, 0.92); a dataset of m rows and n features is an m × n matrix.</li>
        <li><b>Operations</b> <span class="mk">4 marks</span> ${T(R`\mathbf{a}+\mathbf{b} = (4, 3)`)}, ${T(R`\mathbf{a}-\mathbf{b} = (2, -1)`)}, ${T(R`2\mathbf{a} = (6, 2)`)}, ${T(R`-\mathbf{a} = (-3, -1)`)}.</li>
        <li><b>Geometry</b> <span class="mk">3 marks</span> sketch: a + b by the tip-to-tail (parallelogram) rule, the diagonal ending at (4, 3); 2a on the same line, twice as long; −a same length, opposite direction; a − b goes from the tip of b to the tip of a.</li></ol>`,
      tg: { q: 'Scalars, vectors explain pannunga; list-aa, arrow-aa representation; feature vectors; a = (3, 1), b = (1, 2)-ku a + b, a − b, 2a, −a kandupidichu geometric-aa varaiyunga.', a: 'Plan: (1) definitions + example, (2) arrow picture (3, 4), (3) feature vector + matrix, (4) moonu-naalu calculations component by component, (5) parallelogram diagram, 2a, −a varaiyunga.' } },
    { q: 'Define the L1 norm, L2 norm, unit vector and Euclidean and Manhattan distance. For v = (1, 2, 2) find both norms and the unit vector; for the students A = (80, 60) and B = (70, 84) find both distances. Explain how distances are used in the k-nearest-neighbour method.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Definitions</b> <span class="mk">4 marks</span> ${T(R`\|\mathbf{v}\|_1 = \sum|v_i|`)}, ${T(R`\|\mathbf{v}\|_2 = \sqrt{\sum v_i^2}`)}, ${T(R`\hat{\mathbf{v}} = \mathbf{v}/\|\mathbf{v}\|`)}, ${T(R`d_2 = \|\mathbf{p}-\mathbf{q}\|_2`)}, ${T(R`d_1 = \sum|p_i - q_i|`)}.</li>
        <li><b>Norms</b> <span class="mk">3 marks</span> ${T(R`\|\mathbf{v}\|_1 = 1 + 2 + 2 = 5`)}; ${T(R`\|\mathbf{v}\|_2 = \sqrt{1 + 4 + 4} = 3`)}; ${T(R`\hat{\mathbf{v}} = (0.3333, 0.6667, 0.6667)`)}, length 1.</li>
        <li><b>Distances</b> <span class="mk">3 marks</span> A − B = (10, −24); ${T(R`d_2 = \sqrt{100 + 576} = 26`)}; ${T(R`d_1 = 10 + 24 = 34`)}.</li>
        <li><b>k-NN</b> <span class="mk">3 marks</span> to classify a new example, compute its distance to every training example, take the k nearest and let them vote (majority label). Features should be on similar scales, otherwise the feature with big numbers dominates the distance.</li></ol>`,
      tg: { q: 'L1, L2 norm, unit vector, Euclidean, Manhattan distance define pannunga; v = (1, 2, 2), A = (80, 60), B = (70, 84)-ku calculate pannunga; k-NN-la distance use-a explain pannunga.', a: 'Plan: (1) anju formulas, (2) v-ku 5, 3, (1/3, 2/3, 2/3), (3) A − B = (10, −24) → 26, 34, (4) k-NN: ella distances → k nearest → vote; scaling mukkiyam.' } },
    { q: 'Derive a · b = |a| |b| cos θ from the law of cosines. Verify it for a = (3, 4) and b = (4, 3), and find the angle between them.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Law of cosines</b> <span class="mk">3 marks</span> in the triangle with sides a, b, a − b: ${T(R`\|\mathbf{a}-\mathbf{b}\|^2 = \|\mathbf{a}\|^2 + \|\mathbf{b}\|^2 - 2\|\mathbf{a}\|\|\mathbf{b}\|\cos\theta`)}.</li>
        <li><b>Expand with the dot product</b> <span class="mk">3 marks</span> ${T(R`\|\mathbf{a}-\mathbf{b}\|^2 = (\mathbf{a}-\mathbf{b})\cdot(\mathbf{a}-\mathbf{b}) = \|\mathbf{a}\|^2 - 2\,\mathbf{a}\cdot\mathbf{b} + \|\mathbf{b}\|^2`)}.</li>
        <li><b>Compare</b> <span class="mk">2 marks</span> cancel the squares: ${T(R`\mathbf{a}\cdot\mathbf{b} = \|\mathbf{a}\|\|\mathbf{b}\|\cos\theta`)}.</li>
        <li><b>Verify</b> <span class="mk">3 marks</span> ${T(R`\mathbf{a}\cdot\mathbf{b} = 24`)}, ${T(R`\|\mathbf{a}\| = \|\mathbf{b}\| = 5`)}; ${T(R`\|\mathbf{a}-\mathbf{b}\|^2 = \|(-1, 1)\|^2 = 2 = 25 + 25 - 2(24)`)} ✓.</li>
        <li><b>Angle</b> <span class="mk">2 marks</span> ${T(R`\cos\theta = 24/25 = 0.96`)}, ${T(R`\theta = 16.26^\circ`)}.</li></ol>`,
      tg: { q: 'Law of cosines-la irundhu a · b = |a| |b| cos θ derive panni a = (3, 4), b = (4, 3)-ku verify pannunga, angle kandupidinga.', a: 'Plan: triangle a, b, a − b varaiyunga → law of cosines → (a − b)·(a − b) expand → compare → (3, 4), (4, 3)-la rendu pakkamum 2 nu check → cos θ = 0.96, θ = 16.26°.' } },
    { q: 'For a = (2, 1, 2) and b = (1, 2, 2) find (i) a + b, (ii) a · b, (iii) |a| and |b|, (iv) the angle between them, (v) the Euclidean distance, (vi) the scalar and vector projection of a on b, (vii) check that a − proj_b a is perpendicular to b.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><span class="mk">1 mark</span> ${T(R`\mathbf{a}+\mathbf{b} = (3, 3, 4)`)}</li>
        <li><span class="mk">2 marks</span> ${T(R`\mathbf{a}\cdot\mathbf{b} = 2 + 2 + 4 = 8`)}</li>
        <li><span class="mk">2 marks</span> ${T(R`\|\mathbf{a}\| = \sqrt{9} = 3,\ \|\mathbf{b}\| = \sqrt9 = 3`)}</li>
        <li><span class="mk">2 marks</span> ${T(R`\cos\theta = 8/9 = 0.8889,\ \theta = 27.27^\circ`)}</li>
        <li><span class="mk">2 marks</span> ${T(R`\mathbf{a}-\mathbf{b} = (1, -1, 0),\ d = \sqrt2 = 1.4142`)}</li>
        <li><span class="mk">2 marks</span> ${T(R`\text{comp} = 8/3 = 2.6667`)}; ${T(R`\text{proj} = \tfrac{8}{9}(1, 2, 2) = (0.8889, 1.7778, 1.7778)`)}</li>
        <li><span class="mk">2 marks</span> ${T(R`\mathbf{a} - \text{proj} = (1.1111, -0.7778, 0.2222)`)}; dot with b: ${T(R`1.1111 - 1.5556 + 0.4444 = 0`)} ✓ (exactly: ${T(R`\tfrac{10}{9} - \tfrac{14}{9} + \tfrac{4}{9} = 0`)}).</li></ol>`,
      tg: { q: 'a = (2, 1, 2), b = (1, 2, 2)-ku (i)–(vii) kandupidinga.', a: 'Plan: a · b, |a|, |b| modhalla (8, 3, 3) → angle 27.27° → distance √2 → comp 8/3, proj (8/9)b → meedhi-oda b dot 0 nu fractions-la check.' } },
    { q: 'A streaming app represents users and movies as vectors of (action, comedy, romance). Priya = (4, 0, 3); Movie X = (3, 0, 4), Movie Y = (0, 4, 3), Movie Z = (0, 5, 0). Compute the cosine similarity of Priya with each movie and recommend one. Ravi = (2, 0, 1.5): compute his Euclidean distance and cosine similarity with Priya and comment.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Formula</b> <span class="mk">2 marks</span> ${T(R`\cos\theta = \frac{\mathbf{u}\cdot\mathbf{m}}{\|\mathbf{u}\|\|\mathbf{m}\|}`)}; all four vectors have length 5.</li>
        <li><b>X</b> <span class="mk">2 marks</span> ${T(R`(12 + 0 + 12)/25 = 0.96`)}</li>
        <li><b>Y</b> <span class="mk">2 marks</span> ${T(R`(0 + 0 + 9)/25 = 0.36`)}</li>
        <li><b>Z</b> <span class="mk">2 marks</span> ${T(R`0/25 = 0`)} (orthogonal: nothing in common)</li>
        <li><b>Recommend</b> <span class="mk">1 mark</span> Movie X (largest cosine).</li>
        <li><b>Ravi</b> <span class="mk">4 marks</span> distance ${T(R`\|(2, 0, 1.5)\| = \sqrt{4 + 2.25} = 2.5`)}; cosine ${T(R`\frac{8 + 0 + 4.5}{5 \times 2.5} = \frac{12.5}{12.5} = 1`)}. Ravi = ½ Priya: same taste, he just gives lower marks. Distance says "different", cosine says "identical taste", so cosine is the better measure for preferences.</li></ol>`,
      tg: { q: 'Priya, X, Y, Z movies cosine similarity kandupidichu recommend pannunga; Ravi (2, 0, 1.5)-oda distance, cosine kandupidichu comment pannunga.', a: 'Plan: formula → ella lengths 5 → 0.96, 0.36, 0 → X recommend → Ravi: distance 2.5, cosine 1 → cosine direction mattum paakkum nu comment.' } },
    { q: 'Explain the projection of one vector on another. Derive the formulas for the scalar and vector projection and show that the remaining part is perpendicular. Compute them for a = (3, 4), b = (4, 3). Mention two uses in machine learning.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">2 marks</span> the shadow of a on the line of b when light falls perpendicular to b (diagram).</li>
        <li><b>Scalar projection</b> <span class="mk">3 marks</span> right triangle with hypotenuse |a|: shadow = ${T(R`\|\mathbf{a}\|\cos\theta = \|\mathbf{a}\|\frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{a}\|\|\mathbf{b}\|} = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|}`)}.</li>
        <li><b>Vector projection</b> <span class="mk">2 marks</span> length × unit vector of b: ${T(R`\frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|}\frac{\mathbf{b}}{\|\mathbf{b}\|} = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|^2}\mathbf{b}`)}.</li>
        <li><b>Perpendicular remainder</b> <span class="mk">2 marks</span> ${T(R`(\mathbf{a} - k\mathbf{b})\cdot\mathbf{b} = \mathbf{a}\cdot\mathbf{b} - k\|\mathbf{b}\|^2 = 0`)} for ${T(R`k = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|^2}`)}.</li>
        <li><b>Numbers</b> <span class="mk">3 marks</span> ${T(R`24/5 = 4.8`)}; ${T(R`0.96(4, 3) = (3.84, 2.88)`)}; remainder ${T(R`(-0.84, 1.12)`)}, ${T(R`(-0.84)(4) + (1.12)(3) = 0`)}.</li>
        <li><b>Uses</b> <span class="mk">1 mark</span> linear regression (least squares = projection of the targets), PCA (projecting data on principal directions).</li></ol>`,
      tg: { q: 'Projection explain panni scalar, vector projection formulas derive pannunga, meedhi perpendicular nu kaattunga, a = (3, 4), b = (4, 3)-ku calculate pannunga, ML uses rendu sollunga.', a: 'Plan: nizhal diagram → |a| cos θ → × unit vector → (a − kb)·b = 0 → 4.8, (3.84, 2.88), (−0.84, 1.12) → regression, PCA.' } },
    { q: 'Explain the weighted sum z = w · x + b as the computation of an artificial neuron. Interpret the weights, the bias and the decision boundary geometrically. For w = (2, −1), b = −3 classify x = (3, 1), (1, 2) and (2, 1). How does this lead to the perceptron?', marks: 13, co: '—', k: 'K2',
      a: `<ol>
        <li><b>Neuron</b> <span class="mk">3 marks</span> inputs x₁…xₙ, weights w₁…wₙ, bias b: ${T(R`z = \sum_i w_i x_i + b = \mathbf{w}\cdot\mathbf{x} + b`)}; output by a step rule: 1 if z ≥ 0 else 0 (diagram of the neuron).</li>
        <li><b>Meaning</b> <span class="mk">3 marks</span> a large positive weight means the feature pushes towards "yes", a negative weight pushes towards "no", 0 means ignored; the bias shifts the threshold. Example: internal mark = (0.4, 0.3, 0.3) · (80, 90, 70) = 80.</li>
        <li><b>Geometry</b> <span class="mk">3 marks</span> ${T(R`\mathbf{w}\cdot\mathbf{x} + b = 0`)} is a line (plane / hyperplane); w is perpendicular to it and points to the side with z > 0; the distance of the line from the origin is ${T(R`|b|/\|\mathbf{w}\|`)}.</li>
        <li><b>Classify</b> <span class="mk">3 marks</span> (3, 1): z = 6 − 1 − 3 = 2 → 1; (1, 2): z = 2 − 2 − 3 = −3 → 0; (2, 1): z = 4 − 1 − 3 = 0 → 1 (exactly on the line).</li>
        <li><b>Perceptron</b> <span class="mk">1 mark</span> the perceptron (Unit IV) learns w and b from labelled examples by nudging w towards misclassified points.</li></ol>`,
      tg: { q: 'z = w · x + b-a neuron computation-aa explain pannunga; weights, bias, decision boundary geometric artham; w = (2, −1), b = −3-ku moonu points classify pannunga; perceptron-ku epdi link.', a: 'Plan: neuron diagram + formula → weights/bias artham + internal mark example → line, w perpendicular → 2 → 1, −3 → 0, 0 → 1 → perceptron w, b-a kathukkum.' } },
    { q: 'Write Python programs to compute the dot product, L2 norm, cosine similarity and Euclidean distance (a) with plain lists and loops and (b) with NumPy. Explain element-wise operations, broadcasting and why the NumPy version is faster.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Lists</b> <span class="mk">4 marks</span> <code>def dot(a, b): total = 0; for i in range(len(a)): total += a[i] * b[i]; return total</code>; <code>norm(v) = math.sqrt(dot(v, v))</code>; <code>cosine = dot(a, b) / (norm(a) * norm(b))</code> with a zero check; <code>distance = norm([a[i] - b[i] for i in range(len(a))])</code>.</li>
        <li><b>NumPy</b> <span class="mk">3 marks</span> <code>a @ b</code> (or <code>np.dot</code>), <code>np.linalg.norm(a)</code>, <code>a @ b / (np.linalg.norm(a) * np.linalg.norm(b))</code>, <code>np.linalg.norm(a - b)</code>. For (3, 4), (4, 3): 24, 5.0, 0.96, 1.4142.</li>
        <li><b>Element-wise</b> <span class="mk">2 marks</span> a + b, a * b act entry by entry on arrays ([7 7], [12 12]); on lists + joins and * repeats.</li>
        <li><b>Broadcasting</b> <span class="mk">2 marks</span> a scalar or smaller array is stretched: a + 10 = [13 14]; v / norm(v) gives the unit vector.</li>
        <li><b>Speed</b> <span class="mk">2 marks</span> vectorised calls run compiled code over contiguous memory, avoiding one interpreted step per element: tens to hundreds of times faster for large n.</li></ol>`,
      tg: { q: 'Lists-loops-la, NumPy-la dot product, L2 norm, cosine, distance programs ezhudhi element-wise, broadcasting, speed explain pannunga.', a: 'Plan: loop dot → norm = sqrt(dot) → cosine zero check-oda → distance; NumPy one-liners + (3, 4), (4, 3) outputs; element-wise, broadcasting examples; compiled code yen fast.' } },
    { q: 'A provision store sells rice at ₹60/kg, oil at ₹150/litre and milk at ₹25/packet. Customer 1 buys (2, 1, 3), customer 2 buys (1, 2, 0) and customer 3 buys (5, 0, 4). Express each bill as a dot product and all bills together as a matrix–vector product; compute them. If all prices rise by 10 %, show using the properties of the dot product how each bill changes.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Vectors</b> <span class="mk">2 marks</span> price vector ${T(R`\mathbf{p} = (60, 150, 25)`)}, quantity vectors ${T(R`\mathbf{q}_1, \mathbf{q}_2, \mathbf{q}_3`)}; bill ${T(R`= \mathbf{q}_i\cdot\mathbf{p}`)}.</li>
        <li><b>Bills</b> <span class="mk">4 marks</span> ${T(R`\mathbf{q}_1\cdot\mathbf{p} = 120 + 150 + 75 = 345`)}; ${T(R`\mathbf{q}_2\cdot\mathbf{p} = 60 + 300 + 0 = 360`)}; ${T(R`\mathbf{q}_3\cdot\mathbf{p} = 300 + 0 + 100 = 400`)}.</li>
        <li><b>Matrix form</b> <span class="mk">3 marks</span> ${T(R`Q\mathbf{p} = \begin{bmatrix} 2 & 1 & 3 \\ 1 & 2 & 0 \\ 5 & 0 & 4 \end{bmatrix}\begin{bmatrix} 60 \\ 150 \\ 25 \end{bmatrix} = \begin{bmatrix} 345 \\ 360 \\ 400 \end{bmatrix}`)}: each row times p is one dot product (NumPy: <code>Q @ p</code>).</li>
        <li><b>Price rise</b> <span class="mk">4 marks</span> new prices ${T(R`1.1\,\mathbf{p}`)}; ${T(R`\mathbf{q}\cdot(1.1\,\mathbf{p}) = 1.1\,(\mathbf{q}\cdot\mathbf{p})`)} (scalars come out of a dot product), so every bill rises by 10 %: 379.5, 396, 440.</li></ol>`,
      tg: { q: 'Moonu customers bills-a dot product-aa, matrix × vector-aa ezhudhi kandupidinga; vilai 10 % yerinaa dot product properties vechu bill epdi maarum?', a: 'Plan: p, q vectors → 345, 360, 400 → matrix Q p → q · (1.1 p) = 1.1 (q · p) → 379.5, 396, 440.' } },
    { q: 'Training students (study hours, attendance × 10 %) with labels: A (1, 1) Fail, B (2, 4) Fail, C (6, 5) Pass, D (7, 8) Pass, E (5, 7) Pass. A new student has (4, 4). Compute the Euclidean and Manhattan distance to each training student and classify the new student with k = 1 and k = 3. Comment on the result.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Formulas</b> <span class="mk">2 marks</span> ${T(R`d_2 = \sqrt{(x_1 - 4)^2 + (x_2 - 4)^2}`)}, ${T(R`d_1 = |x_1 - 4| + |x_2 - 4|`)}.</li>
        <li><b>Distances</b> <span class="mk">5 marks</span> A: ${T(R`\sqrt{9 + 9} = 4.2426`)}, d₁ = 6; B: ${T(R`\sqrt{4 + 0} = 2`)}, d₁ = 2; C: ${T(R`\sqrt{4 + 1} = 2.2361`)}, d₁ = 3; D: ${T(R`\sqrt{9 + 16} = 5`)}, d₁ = 7; E: ${T(R`\sqrt{1 + 9} = 3.1623`)}, d₁ = 4.</li>
        <li><b>Order</b> <span class="mk">2 marks</span> B (2) < C (2.236) < E (3.162) < A (4.243) < D (5); Manhattan gives the same order (2, 3, 4, 6, 7).</li>
        <li><b>k = 1</b> <span class="mk">2 marks</span> nearest is B → <b>Fail</b>.</li>
        <li><b>k = 3 and comment</b> <span class="mk">2 marks</span> B Fail, C Pass, E Pass → 2 to 1 → <b>Pass</b>. The answer depends on k: with k = 1 a single neighbour decides, a larger k is less sensitive to one unusual neighbour.</li></ol>`,
      tg: { q: 'A–E training students, pudhu student (4, 4): ovvoruthar-kkum Euclidean, Manhattan distance kandupidichu k = 1, k = 3-la classify panni comment pannunga.', a: 'Plan: formulas → anju distances (4.243/6, 2/2, 2.236/3, 5/7, 3.162/4) → order → k = 1: B Fail → k = 3: B, C, E → Pass → k-a poruthu answer maarum nu comment.' } },
  ],
};

/* ---------- Animations ---------- */
/* a picture frame that draws an MK.plot after the frame is rendered */
const plotFrame = (V, o) => ({ pic: '<div class="pp"></div>', after: el => { const h = el.querySelector('.pp'); if (h) MK.plot(h, Object.assign({ xlabel: 'x', ylabel: 'y' }, V, o)); } });
const arc = (r, t1, t2, color) => { const out = [], n = 16; for (let k = 0; k < n; k++){ const a1 = t1 + (t2 - t1) * k / n, a2 = t1 + (t2 - t1) * (k + 1) / n; out.push({ x1: r * Math.cos(a1), y1: r * Math.sin(a1), x2: r * Math.cos(a2), y2: r * Math.sin(a2), color, width: 2 }); } return out; };

const ANIMS = {
  /* NEW WORD: vector. (3, 4) built as an arrow from its components */
  arrow(el){
    const V = EQ(-1, 7, -0.8, 520, 420);
    const lines = [
      `${T(R`\mathbf{v} = (3, 4)`)}: ${L2s('a list of 2 numbers', '2 numbers list')}`,
      L2s('Start at the origin', 'Origin-la start') + ' ' + T(R`(0, 0)`),
      L2s('Walk 3 along x', 'x-la 3 nadanga') + ' ' + T(R`\to (3, 0)`),
      L2s('Walk 4 along y', 'y-la 4 nadanga') + ' ' + T(R`\to (3, 4)`),
      L2s('The arrow from (0, 0) to (3, 4) is the vector', '(0, 0)-la irundhu (3, 4) varaikkum arrow = vector'),
      T(R`\|\mathbf{v}\| = \sqrt{3^2 + 4^2} = \sqrt{25} = 5`),
      L2s('Order matters:', 'Order mukkiyam:') + ' ' + T(R`(3, 4) \ne (4, 3)`),
      'Python: <code>v = [3, 4]</code> · <code>np.array([3, 4])</code>'];
    const comp = (k, v, calc, hot) => lv(k, k === 'v₁' ? L2s('first component (x)', 'first component (x)') : L2s('second component (y)', 'second component (y)'), v, calc, hot);
    const vv = hot => lv('v', L2s('the vector: an ordered list', 'vector: order-aana list'), '(3, 4)', L2s('given', 'kuduthadhu'), hot);
    const nn = lv('n', L2s('dimension = how many components', 'dimension = evlo components'), '2', L2s('count them', 'ennunga'));
    const O = { x: 0, y: 0, color: C.g, r: 5, label: '(0, 0)' };
    const frames = [
      Object.assign(plotFrame(V, { points: [] }), { on: 0, vars: [vv(true), comp('v₁', '3'), comp('v₂', '4'), nn], cap: ['A vector is an <b>ordered list</b> of numbers. v = (3, 4) has 2 components, so its dimension is 2.', 'Vector = <b>order-aana</b> numbers list. v = (3, 4)-la 2 components, so dimension 2.'] }),
      Object.assign(plotFrame(V, { points: [O] }), { on: 1, vars: [vv(), lv(L2s('position', 'position'), L2s('where we stand now', 'ippo nikkura idam'), '(0, 0)', L2s('the origin', 'origin'), true)], cap: ['To draw it, start at the <b>origin</b> (0, 0), where both axes meet.', 'Varaiya, rendu axes-um sandhikkura <b>origin</b> (0, 0)-la start pannunga.'] }),
      Object.assign(plotFrame(V, { points: [O, { x: 3, y: 0, color: C.a, r: 5, label: '(3, 0)' }], segs: [{ x1: 0, y1: 0, x2: 3, y2: 0, color: C.a, width: 3, dash: true }] }), { on: 2, vars: [comp('v₁', '3', L2s('steps along x', 'x-la steps'), true), lv(L2s('position', 'position'), L2s('where we stand now', 'ippo nikkura idam'), '(3, 0)', '(0 + 3, 0)')], cap: ['The <b>first component</b> 3 says: walk 3 units along the x-axis.', '<b>First component</b> 3 solradhu: x-axis-la 3 units nadanga.'] }),
      Object.assign(plotFrame(V, { points: [O, { x: 3, y: 4, color: C.a, r: 5, label: '(3, 4)' }], segs: [{ x1: 0, y1: 0, x2: 3, y2: 0, color: C.a, width: 3, dash: true }, { x1: 3, y1: 0, x2: 3, y2: 4, color: C.b, width: 3, dash: true }] }), { on: 3, vars: [comp('v₂', '4', L2s('steps along y', 'y-la steps'), true), lv(L2s('position', 'position'), L2s('where we stand now', 'ippo nikkura idam'), '(3, 4)', '(3, 0 + 4)')], cap: ['The <b>second component</b> 4 says: then walk 4 units up, parallel to the y-axis.', '<b>Second component</b> 4 solradhu: appuram y-axis-ku parallel-aa 4 units mela nadanga.'] }),
      Object.assign(plotFrame(V, { points: [{ x: 3, y: 4, color: C.a, r: 4, label: 'v = (3, 4)' }], segs: [{ x1: 0, y1: 0, x2: 3, y2: 0, color: '#98a2b3', width: 1.5, dash: true }, { x1: 3, y1: 0, x2: 3, y2: 4, color: '#98a2b3', width: 1.5, dash: true }, ...arrow(0, 0, 3, 4, C.a)] }), { on: 4, vars: [vv(true), lv(L2s('tail', 'tail'), L2s('start of the arrow', 'arrow start'), '(0, 0)', ''), lv(L2s('head', 'head'), L2s('tip of the arrow', 'arrow nuni'), '(3, 4)', '')], cap: ['The <b>arrow</b> from (0, 0) straight to (3, 4) is the picture of the vector: it has a <b>length</b> and a <b>direction</b>.', '(0, 0)-la irundhu nera (3, 4)-ku pogura <b>arrow</b> dhaan vector-oda picture: adhukku <b>length</b>-um <b>direction</b>-um irukku.'] }),
      Object.assign(plotFrame(V, { points: [{ x: 3, y: 4, color: C.a, r: 4 }], segs: [{ x1: 0, y1: 0, x2: 3, y2: 0, color: C.a, width: 2 }, { x1: 3, y1: 0, x2: 3, y2: 4, color: C.b, width: 2 }, ...arrow(0, 0, 3, 4, C.s)], texts: [{ x: 1.5, y: -0.45, t: '3', color: C.a }, { x: 3.2, y: 2, t: '4', color: C.b }, { x: 1.1, y: 2.1, t: '|v| = 5', color: C.s }] }), { on: 5, vars: [lv('3² + 4²', L2s('sum of squares', 'squares sum'), '25', '9 + 16'), lv('|v|', L2s('length of the arrow', 'arrow length'), '5', '√25 (Pythagoras)', true)], cap: ['The arrow is the slanted side of a right triangle with sides 3 and 4, so by <b>Pythagoras</b> its length is √(9 + 16) = 5.', 'Arrow = 3, 4 sides irukura right triangle-oda saivaana side, so <b>Pythagoras</b>-aal length √(9 + 16) = 5.'] }),
      Object.assign(plotFrame(V, { points: [{ x: 3, y: 4, color: C.a, r: 4, label: '(3, 4)', left: true }, { x: 4, y: 3, color: C.p, r: 4, label: '(4, 3)' }], segs: [...arrow(0, 0, 3, 4, C.a), ...arrow(0, 0, 4, 3, C.p)] }), { on: 6, vars: [lv('(3, 4)', L2s('3 right, 4 up', '3 right, 4 up'), '|·| = 5', '', true), lv('(4, 3)', L2s('4 right, 3 up', '4 right, 3 up'), '|·| = 5', '', true)], cap: ['Same numbers in a different order give a <b>different arrow</b> (same length, different direction). That is why the feature order must never change.', 'Ore numbers vera order-la = <b>vera arrow</b> (ore length, vera direction). Adhanaala feature order maarave koodaadhu.'] }),
      Object.assign(plotFrame(V, { points: [{ x: 3, y: 4, color: C.a, r: 4, label: 'v = [3, 4]' }], segs: arrow(0, 0, 3, 4, C.a) }), { on: 7, vars: [lv('v', L2s('in Python', 'Python-la'), '[3, 4]', L2s('a list (or a NumPy array)', 'list (illa NumPy array)'), true), lv('v[0], v[1]', L2s('components (Python counts from 0)', 'components (Python 0-la irundhu ennum)'), '3, 4', '')], cap: ['In Python a vector is a list <code>[3, 4]</code> or a NumPy array. Careful: Python counts from 0, so v₁ is <code>v[0]</code>.', 'Python-la vector = list <code>[3, 4]</code> illa NumPy array. Gavanam: Python 0-la irundhu ennum, so v₁ = <code>v[0]</code>.'] }),
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3000 });
  },

  /* addition tip to tail, and scalar multiplication */
  addscale(el){
    const V = EQ(-4, 7, -2, 520, 420), a = [3, 1], b = [1, 2];
    const lines = [
      T(R`\mathbf{a} = (3, 1),\quad \mathbf{b} = (1, 2)`),
      T(R`\mathbf{a} + \mathbf{b} = (3 + 1,\ 1 + 2) = (4, 3)`),
      L2s('Tip to tail: walk a, then walk b', 'Tip to tail: a nadandhu, appuram b'),
      L2s('Parallelogram: b then a ends at the same point', 'Parallelogram: b appuram a-vum adhe idathula mudiyum'),
      T(R`2\mathbf{a} = (6, 2)`) + ' — ' + L2s('twice as long', 'rendu madangu neelam'),
      T(R`-\mathbf{a} = (-3, -1)`) + ' — ' + L2s('turned around', 'thirumbiduchu'),
      T(R`\tfrac12\mathbf{b} = (0.5, 1)`) + ' — ' + L2s('half as long', 'paadhi neelam')];
    const A = (hot) => lv('a', L2s('first vector', 'first vector'), '(3, 1)', '', hot), B = (hot) => lv('b', L2s('second vector', 'second vector'), '(1, 2)', '', hot);
    const base = [...arrow(0, 0, 3, 1, C.a), ...arrow(0, 0, 1, 2, C.b)];
    const P = [{ x: 3, y: 1, r: 3, color: C.a, label: 'a' }, { x: 1, y: 2, r: 3, color: C.b, label: 'b', left: true }];
    const frames = [
      Object.assign(plotFrame(V, { segs: base, points: P }), { on: 0, vars: [A(true), B(true)], cap: ['Two vectors from the origin: a = (3, 1) and b = (1, 2).', 'Origin-la irundhu rendu vectors: a = (3, 1), b = (1, 2).'] }),
      Object.assign(plotFrame(V, { segs: base, points: P.concat([{ x: 4, y: 3, r: 5, color: C.s, label: '(4, 3)' }]) }), { on: 1, vars: [A(), B(), lv('a + b', L2s('add matching components', 'matching components add'), '(4, 3)', '(3 + 1, 1 + 2)', true)], cap: ['Algebra: add the matching components, (3 + 1, 1 + 2) = (4, 3).', 'Algebra: matching components add, (3 + 1, 1 + 2) = (4, 3).'] }),
      Object.assign(plotFrame(V, { segs: [...arrow(0, 0, 3, 1, C.a), ...arrow(3, 1, 4, 3, C.b, { dash: true }), ...arrow(0, 0, 4, 3, C.s)], points: [{ x: 4, y: 3, r: 4, color: C.s, label: 'a + b = (4, 3)' }] }), { on: 2, vars: [lv(L2s('walk 1', 'nadai 1'), 'a', '(0, 0) → (3, 1)', ''), lv(L2s('walk 2', 'nadai 2'), L2s('b, starting at the tip of a', 'b, a-oda nuni-la start'), '(3, 1) → (4, 3)', '(3 + 1, 1 + 2)', true)], cap: ['Picture: walk a, then put b at the <b>tip</b> of a and walk b. You land at (4, 3): the same answer.', 'Picture: a nadandhu, a-oda <b>nuni</b>-la b-a vechu b nadanga. (4, 3)-la vandhu nikkureenga: adhe answer.'] }),
      Object.assign(plotFrame(V, { segs: [...arrow(0, 0, 3, 1, C.a), ...arrow(3, 1, 4, 3, C.b, { dash: true }), ...arrow(0, 0, 1, 2, C.b), ...arrow(1, 2, 4, 3, C.a, { dash: true }), ...arrow(0, 0, 4, 3, C.s)], points: [{ x: 4, y: 3, r: 4, color: C.s, label: 'a + b = b + a' }] }), { on: 3, vars: [lv('b + a', L2s('the other way round', 'maathi'), '(4, 3)', '(1 + 3, 2 + 1)', true)], cap: ['Walking b first and then a ends at the same point: a + b = b + a. The two paths make a <b>parallelogram</b> and a + b is its diagonal.', 'Modhalla b, appuram a nadandhaalum adhe idam: a + b = b + a. Rendu paadhaigalum oru <b>parallelogram</b>, a + b adhoda diagonal.'] }),
      Object.assign(plotFrame(V, { segs: [...arrow(0, 0, 6, 2, C.p, { width: 4 }), ...arrow(0, 0, 3, 1, C.a)], points: [{ x: 6, y: 2, r: 4, color: C.p, label: '2a = (6, 2)', left: true }] }), { on: 4, vars: [A(), lv('2a', L2s('every component × 2', 'ovvoru component × 2'), '(6, 2)', '(2·3, 2·1)', true), lv('|2a|', L2s('length doubles', 'length double'), '6.3246', '2 × √10 = 2 × 3.1623')], cap: ['Multiply by 2: every component doubles. The arrow stays on the <b>same line</b> and becomes twice as long.', '2-aal multiply: ovvoru component-um double. Arrow <b>adhe line</b>-la irukkum, rendu madangu neelam aagum.'] }),
      Object.assign(plotFrame(V, { segs: [...arrow(0, 0, 3, 1, C.a), ...arrow(0, 0, -3, -1, C.r)], points: [{ x: -3, y: -1, r: 4, color: C.r, label: '−a = (−3, −1)' }] }), { on: 5, vars: [A(), lv('−a', L2s('every component × (−1)', 'ovvoru component × (−1)'), '(−3, −1)', '', true)], cap: ['Multiply by −1: the same length, pointing the <b>opposite</b> way. a − b means a + (−b).', '−1-aal multiply: adhe length, <b>opposite</b> direction. a − b = a + (−b).'] }),
      Object.assign(plotFrame(V, { segs: [...arrow(0, 0, 1, 2, C.b), ...arrow(0, 0, 0.5, 1, C.p, { width: 5 })], points: [{ x: 0.5, y: 1, r: 4, color: C.p, label: '½b = (0.5, 1)' }] }), { on: 6, vars: [B(), lv('½b', L2s('every component × 0.5', 'ovvoru component × 0.5'), '(0.5, 1)', '', true)], cap: ['A number between 0 and 1 shrinks the arrow. In training, the learning rate η shrinks the step: w − η g.', '0-ku 1-ku naduvula irukura number arrow-a chinnadhaakkum. Training-la learning rate η step-a chinnadhaakkum: w − η g.'] }),
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3000 });
  },

  /* NEW WORD: dot product. The shop bill entry by entry, then the picture |a||b|cos θ */
  dotbill(el){
    const lines = [
      T(R`\mathbf{q} = (2, 1, 3),\quad \mathbf{p} = (60, 150, 25)`),
      T(R`i = 1:\ 2 \times 60 = 120 \Rightarrow 120`),
      T(R`i = 2:\ 1 \times 150 = 150 \Rightarrow 270`),
      T(R`i = 3:\ 3 \times 25 = 75 \Rightarrow 345`),
      T(R`\mathbf{q}\cdot\mathbf{p} = 345`) + ' ' + L2s('(one number)', '(oru number)'),
      T(R`(3, 4)\cdot(4, 3) = 12 + 12 = 24`),
      T(R`\|\mathbf{a}\|\,\|\mathbf{b}\|\cos\theta = 5 \times 5 \times 0.96 = 24`),
      T(R`\theta = \cos^{-1}(0.96) = 16.26^\circ`)];
    const HI = ' style="background:#fff7e6;font-weight:700"';
    const billPic = k => `<table class="t mini"><tr><th>${L2s('item', 'porul')}</th><th>q</th><th>p</th><th>q × p</th></tr>${ITEMS.map((it, i) => `<tr${i === k - 1 ? HI : ''}><td>${L2s(it[0], it[1])}</td><td>${Q[i]}</td><td>${P[i]}</td><td>${i < k ? Q[i] * P[i] : ''}</td></tr>`).join('')}<tr><td colspan="3"><b>${L2s('running total', 'ippo varaikkum mottham')}</b></td><td><b>${sum(Q.slice(0, k).map((x, i) => x * P[i]))}</b></td></tr></table>`;
    const tot = (v, calc, hot) => lv('total', L2s('dot product added up so far', 'ippo varaikkum add aana dot product'), v, calc, hot);
    const V = EQ(-1, 7, -0.8, 520, 380), ta = Math.atan2(4, 3), tb = Math.atan2(3, 4);
    const geo = (o = {}) => plotFrame(V, { segs: [...arrow(0, 0, 3, 4, C.a), ...arrow(0, 0, 4, 3, C.b), ...(o.arc ? arc(1.3, tb, ta, C.p) : [])], points: [{ x: 3, y: 4, r: 3, color: C.a, label: 'a (3, 4)', left: true }, { x: 4, y: 3, r: 3, color: C.b, label: 'b (4, 3)' }], texts: o.arc ? [{ x: 1.45, y: 1.15, t: 'θ = 16.26°', color: C.p }] : [] });
    const frames = [
      { pic: billPic(0), on: 0, vars: [lv('q', L2s('quantities', 'alavugal'), '(2, 1, 3)', L2s('what Meena buys', 'Meena vaangaradhu')), lv('p', L2s('prices', 'vilaigal'), '(60, 150, 25)', L2s('the shop price list', 'shop vilai list')), tot('0', L2s('start at 0', '0-la start'), true)], cap: ['Two lists of the same length: quantities q and prices p. Item i of q matches item i of p.', 'Ore length rendu lists: alavugal q, vilaigal p. q-oda item i, p-oda item i-oda match aagum.'] },
      { pic: billPic(1), on: 1, vars: [lv('q₁ × p₁', L2s('rice: kg × price', 'arisi: kg × vilai'), '120', '2 × 60', true), tot('120', '0 + 120', true)], cap: ['Pair 1 (rice): 2 × 60 = 120. Add it to the total.', 'Jodi 1 (arisi): 2 × 60 = 120. Mottham-la add pannunga.'] },
      { pic: billPic(2), on: 2, vars: [lv('q₂ × p₂', L2s('oil', 'ennai'), '150', '1 × 150', true), tot('270', '120 + 150', true)], cap: ['Pair 2 (oil): 1 × 150 = 150. Total 270.', 'Jodi 2 (ennai): 1 × 150 = 150. Mottham 270.'] },
      { pic: billPic(3), on: 3, vars: [lv('q₃ × p₃', L2s('milk', 'paal'), '75', '3 × 25', true), tot('345', '270 + 75', true)], cap: ['Pair 3 (milk): 3 × 25 = 75. Total 345.', 'Jodi 3 (paal): 3 × 25 = 75. Mottham 345.'] },
      { pic: billPic(3), on: 4, vars: [lv('q · p', L2s('the dot product', 'dot product'), '345', 'Σ qᵢ pᵢ = 120 + 150 + 75', true)], cap: ['That is the <b>dot product</b>: multiply matching entries, add. The answer is <b>one number</b>, the bill ₹345.', 'Idhu dhaan <b>dot product</b>: matching entries multiply, add. Answer <b>oru number</b>, bill ₹345.'] },
      Object.assign(geo(), { on: 5, vars: [lv('a · b', L2s('multiply and add', 'multiply panni add'), '24', '3×4 + 4×3', true)], cap: ['The same rule for two arrows a = (3, 4) and b = (4, 3): 12 + 12 = 24.', 'Rendu arrows a = (3, 4), b = (4, 3)-kkum adhe rule: 12 + 12 = 24.'] }),
      Object.assign(geo({ arc: true }), { on: 6, vars: [lv('|a|, |b|', L2s('lengths', 'lengths'), '5, 5', '√(9 + 16)'), lv('cos θ', L2s('how much they point together', 'evlo ore direction-la'), '0.96', '24 ÷ 25', true)], cap: ['Geometry: a · b = |a| |b| cos θ. Both lengths are 5, so 24 = 25 cos θ and cos θ = 0.96.', 'Geometry: a · b = |a| |b| cos θ. Rendu lengths-um 5, so 24 = 25 cos θ, cos θ = 0.96.'] }),
      Object.assign(geo({ arc: true }), { on: 7, vars: [lv('θ', L2s('angle between the arrows', 'arrows naduvula angle'), '16.26°', 'cos⁻¹ 0.96', true)], cap: ['The angle is only 16.26°: the arrows point almost the same way. A large positive dot product means "similar direction".', 'Angle 16.26° mattum: arrows kittatthatta ore direction. Periya positive dot product = "similar direction".'] }),
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3000 });
  },

  /* the cosine function traced line by line */
  codetrace(el){
    const code = PY_COS.split('\n').map(esc);
    const L = { def: 2, d0: 3, loop: 4, add: 5, na: 6, nb: 7, ret: 8, priya: 10, movie: 11, print: 12 };
    const A = PRIYA, B = [3, 0, 4], HI = ' style="background:#fff7e6;font-weight:700"';
    const pic = (hi, prods, out) => `<table class="t mini"><tr><th></th>${[0, 1, 2].map(i => `<th${i === hi ? ' style="color:#b45309"' : ''}>i = ${i}</th>`).join('')}</tr><tr><td>a (priya)</td>${A.map((x, i) => `<td${i === hi ? HI : ''}>${x}</td>`).join('')}</tr><tr><td>b (movie)</td>${B.map((x, i) => `<td${i === hi ? HI : ''}>${x}</td>`).join('')}</tr><tr><td>a[i] × b[i]</td>${[0, 1, 2].map(i => `<td${i === hi ? HI : ''}>${i < prods ? A[i] * B[i] : ''}</td>`).join('')}</tr></table>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const va = lv('a', L2s('Priya\'s taste (action, comedy, romance)', 'Priya taste (action, comedy, romance)'), '[4, 0, 3]', 'priya');
    const vb = lv('b', L2s('Movie X', 'Movie X'), '[3, 0, 4]', 'movie');
    const D = (v, calc, hot) => lv('d', L2s('dot product added up so far', 'ippo varaikkum add aana dot product'), v, calc, hot);
    const I = (v, hot) => lv('i', L2s('position being multiplied', 'multiply aagura position'), v, 'range(3)', hot);
    const f = (on, hi, prods, vars, cap, out) => ({ on, pic: pic(hi, prods, out), vars, cap });
    const frames = [
      f(L.priya, -1, 0, [Object.assign({}, va, { k: 'priya', hot: true })], ['Priya\'s taste vector: action 4, comedy 0, romance 3.', 'Priya taste vector: action 4, comedy 0, romance 3.']),
      f(L.movie, -1, 0, [Object.assign({}, va, { k: 'priya' }), Object.assign({}, vb, { k: 'movie', hot: true })], ['Movie X as a vector in the same order.', 'Movie X adhe order-la vector-aa.']),
      f(L.print, -1, 0, [va, vb], ['<code>cosine(priya, movie)</code> is called: inside the function the lists are called a and b.', '<code>cosine(priya, movie)</code> call aagudhu: function-kulla lists-ku peru a, b.']),
      f(L.d0, -1, 0, [va, vb, D('0', L2s('start at 0', '0-la start'), true)], ['The running sum d starts at 0.', 'Running sum d 0-la start aagudhu.']),
      f(L.loop, 0, 0, [I('0', true), D('0')], ['The loop takes i = 0 (Python counts from 0).', 'Loop i = 0 edukkudhu (Python 0-la irundhu ennum).']),
      f(L.add, 0, 1, [I('0'), lv('a[0] × b[0]', L2s('first pair', 'first jodi'), '12', '4 × 3'), D('12', '0 + 12', true)], ['d = 0 + 4 × 3 = 12.', 'd = 0 + 4 × 3 = 12.']),
      f(L.loop, 1, 1, [I('1', true), D('12')], ['Next round: i = 1.', 'Adutha round: i = 1.']),
      f(L.add, 1, 2, [I('1'), lv('a[1] × b[1]', L2s('second pair', 'second jodi'), '0', '0 × 0'), D('12', '12 + 0', true)], ['d = 12 + 0 × 0 = 12: comedy adds nothing (both are 0).', 'd = 12 + 0 × 0 = 12: comedy edhuvum serkkala (rendum 0).']),
      f(L.loop, 2, 2, [I('2', true), D('12')], ['Next round: i = 2.', 'Adutha round: i = 2.']),
      f(L.add, 2, 3, [I('2'), lv('a[2] × b[2]', L2s('third pair', 'third jodi'), '12', '3 × 4'), D('24', '12 + 12', true)], ['d = 12 + 3 × 4 = 24. This is a · b.', 'd = 12 + 3 × 4 = 24. Idhu dhaan a · b.']),
      f(L.loop, -1, 3, [D('24'), lv('range(3)', L2s('all positions done', 'ella positions-um mudinjudhu'), '—', '0, 1, 2 used')], ['No more positions, so the loop ends with d = 24.', 'Innum positions illa, so loop d = 24-oda mudiyudhu.']),
      f(L.na, -1, 3, [D('24'), lv('na', L2s('length of a', 'a-oda length'), '5.0', '√(16 + 0 + 9)', true)], ['na = √(4² + 0² + 3²) = √25 = 5.0.', 'na = √(4² + 0² + 3²) = √25 = 5.0.']),
      f(L.nb, -1, 3, [D('24'), lv('na', L2s('length of a', 'a-oda length'), '5.0', ''), lv('nb', L2s('length of b', 'b-oda length'), '5.0', '√(9 + 0 + 16)', true)], ['nb = √(3² + 0² + 4²) = 5.0.', 'nb = √(3² + 0² + 4²) = 5.0.']),
      f(L.ret, -1, 3, [D('24'), lv('return', L2s('cosine similarity', 'cosine similarity'), '0.96', '24 / (5.0 × 5.0)', true)], ['return d / (na × nb) = 24 / 25 = 0.96.', 'return d / (na × nb) = 24 / 25 = 0.96.']),
      f(L.print, -1, 3, [lv(L2s('printed', 'print aanadhu'), L2s('rounded to 2 places', '2 places-ku round'), '0.96', 'round(0.96, 2)', true)], ['Printed 0.96: the same answer as by hand on the Real life slide.', '0.96 print aagudhu: Real life slide-la kaila vandha adhe answer.'], '0.96'),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Dot product (algebra)', R`\mathbf{a}\cdot\mathbf{b} = \sum_{i=1}^{n} a_i b_i`, 'Multiply matching components and add; the result is a scalar.'],
  ['Dot product (geometry)', R`\mathbf{a}\cdot\mathbf{b} = \|\mathbf{a}\|\,\|\mathbf{b}\|\cos\theta`, 'Positive below 90°, zero at 90° (orthogonal), negative above 90°.'],
  ['Length (L2 and L1 norm)', R`\|\mathbf{v}\|_2 = \sqrt{\textstyle\sum_i v_i^2} = \sqrt{\mathbf{v}\cdot\mathbf{v}},\qquad \|\mathbf{v}\|_1 = \textstyle\sum_i |v_i|`, 'L2 is Pythagoras; L1 is the city-block (Manhattan) length.'],
  ['Unit vector', R`\hat{\mathbf{v}} = \frac{\mathbf{v}}{\|\mathbf{v}\|}`, 'Same direction, length 1.'],
  ['Distance', R`d(\mathbf{p}, \mathbf{q}) = \|\mathbf{p} - \mathbf{q}\| = \sqrt{\textstyle\sum_i (p_i - q_i)^2}`, 'Euclidean distance, used by k-NN; Manhattan distance adds |pᵢ − qᵢ|.'],
  ['Cosine similarity', R`\cos\theta = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{a}\|\,\|\mathbf{b}\|} \in [-1, 1]`, '1 same direction, 0 orthogonal, −1 opposite.'],
  ['Projection', R`\text{comp}_{\mathbf{b}}\mathbf{a} = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|},\qquad \text{proj}_{\mathbf{b}}\mathbf{a} = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{b}\|^2}\,\mathbf{b}`, 'The shadow of a on b; the leftover a − proj is perpendicular to b.'],
  ['Neuron / linear model', R`z = \mathbf{w}\cdot\mathbf{x} + b,\qquad \text{output} = 1 \text{ if } z \ge 0`, 'Weighted sum of the features plus a bias (perceptron, Unit IV).'],
];
const PH_TG = {
  'Multiply matching components and add; the result is a scalar.': `Matching components-a multiply panni add pannunga; answer oru scalar.`,
  'Positive below 90°, zero at 90° (orthogonal), negative above 90°.': `90°-ku keezha positive, 90°-la zero (orthogonal), 90°-ku mela negative.`,
  'L2 is Pythagoras; L1 is the city-block (Manhattan) length.': `L2 = Pythagoras; L1 = city-block (Manhattan) length.`,
  'Same direction, length 1.': `Adhe direction, length 1.`,
  'Euclidean distance, used by k-NN; Manhattan distance adds |pᵢ − qᵢ|.': `Euclidean distance, k-NN use pannum; Manhattan distance |pᵢ − qᵢ|-a add pannum.`,
  '1 same direction, 0 orthogonal, −1 opposite.': `1 ore direction, 0 orthogonal, −1 opposite.`,
  'The shadow of a on b; the leftover a − proj is perpendicular to b.': `b mela a-oda nizhal; meedhi a − proj, b-ku perpendicular.`,
  'Weighted sum of the features plus a bias (perceptron, Unit IV).': `Features-oda weighted sum + bias (perceptron, Unit IV).`,
};

LESSONS.push({
 num: 3, co: '—', k: 'K2', title: 'Vectors and the dot product',
 sub: 'Treat a data row as a vector: add and scale it, measure length, distance and angle, and compute dot products by hand and in NumPy',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
