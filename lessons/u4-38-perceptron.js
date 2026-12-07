/* Topic 38 · The perceptron (Unit IV · Artificial neural network · CO4) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ──
   Convention used in EVERY worked example of this topic (said on the slides too):
   inputs and targets are 0 / 1, net z = w1 x1 + w2 x2 + b, output o = step(z) = 1 if z ≥ 0, else 0,
   error e = t − o, update w ← w + η e x, b ← b + η e. */
const X4 = [[0, 0], [0, 1], [1, 0], [1, 1]];
const GATES = { AND: [0, 0, 0, 1], OR: [0, 1, 1, 1], NAND: [1, 1, 1, 0], XOR: [0, 1, 1, 0] };
const tieZ = z => { const r = Math.round(z * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };   // removes 0.30000000000000004 noise
const stepF = z => tieZ(z) >= 0 ? 1 : 0;
const nf = v => String(tieZ(Math.round(v * 10000) / 10000));          // plain number text: 2, -3, 0.5
const nm = v => nf(v).replace('-', '−');                               // the same with a real minus sign (tables)
const tp = v => v < 0 ? `(${nf(v)})` : nf(v);                          // a number inside TeX, negatives in brackets
const vec = w => `(${w.map(nm).join(', ')})`;
/* the perceptron training run, row by row (the JS twin of the Python on the slides) */
const trainLog = (X, Tg, w0, b0, eta, maxEp) => {
  let w = w0.slice(), b = b0; const rows = [], epochs = [];
  for (let ep = 1; ep <= maxEp; ep++){
    let errs = 0;
    X.forEach((x, i) => {
      const net = tieZ(w[0] * x[0] + w[1] * x[1] + b), o = net >= 0 ? 1 : 0, e = Tg[i] - o;
      const nw = e ? [tieZ(w[0] + eta * e * x[0]), tieZ(w[1] + eta * e * x[1])] : w.slice(), nb = e ? tieZ(b + eta * e) : b;
      rows.push({ ep, i, x, t: Tg[i], w: w.slice(), b, net, o, e, nw, nb });
      if (e) errs++;
      w = nw; b = nb;
    });
    epochs.push({ ep, errs, w: w.slice(), b });
    if (!errs) return { rows, epochs, conv: true, ep, w, b, upd: rows.filter(r => r.e).length };
  }
  return { rows, epochs, conv: false, ep: maxEp, w, b, upd: rows.filter(r => r.e).length };
};
const RUN_AND = trainLog(X4, GATES.AND, [0, 0], 0, 1, 20);   // 6 epochs, 11 updates, w = (2, 1), b = −3
const RUN_OR = trainLog(X4, GATES.OR, [0, 0], 0, 1, 20);     // 4 epochs, 5 updates, w = (1, 1), b = −1
const RUN_XOR = trainLog(X4, GATES.XOR, [0, 0], 0, 1, 6);    // never converges: the same 4 updates every epoch from epoch 3
/* Kavya ma'am's 8 students of last year: hours of study per day, attendance %, passed (1) or failed (0) */
const STU = [[1, 50, 0], [2, 60, 0], [1, 80, 0], [3, 40, 0], [4, 90, 1], [5, 70, 1], [3, 95, 1], [6, 80, 1]];
const RUN_STU = trainLog(STU.map(s => [s[0] / 10, s[1] / 100]), STU.map(s => s[2]), [0, 0], 0, 1, 50);   // 6 epochs, w = (1.1, 1.1), b = −1

/* ── the picture: a 2-D board with the points, the line w·x + b = 0 and the two half-planes ── */
const clipHalf = (poly, f, sgn) => {
  const out = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], fp = sgn * f(p), fq = sgn * f(q);
    if (fp >= 0) out.push(p);
    if ((fp >= 0) !== (fq >= 0)){ const t = fp / (fp - fq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
  });
  return out;
};
const board = o => {
  const W = o.W || 250, H = o.H || 250, P = 30, [x0, x1, y0, y1] = o.dom || [-0.5, 1.5, -0.5, 1.5];
  const X = v => (P + (v - x0) / (x1 - x0) * (W - 2 * P)).toFixed(1), Y = v => (H - P - (v - y0) / (y1 - y0) * (H - 2 * P)).toFixed(1);
  const rect = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" style="max-width:100%;background:#fff;border:1px solid #e4e7ec;border-radius:8px" role="img" aria-label="perceptron board">`;
  const w = o.w, b = o.b || 0, f = p => w[0] * p[0] + w[1] * p[1] + b;
  const hasLine = w && (Math.abs(w[0]) > 1e-12 || Math.abs(w[1]) > 1e-12);
  if (w){
    const pg = (pts, c) => pts.length > 2 ? `<polygon points="${pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}" fill="${c}" opacity="0.13"/>` : '';
    s += pg(clipHalf(rect, f, 1), '#0f766e') + pg(clipHalf(rect, p => -f(p) - 1e-12, 1), '#c9403a');
  }
  const gx = o.ticks || [0, 1];
  gx.forEach(v => { if (v >= x0 && v <= x1) s += `<line x1="${X(v)}" y1="${Y(y0)}" x2="${X(v)}" y2="${Y(y1)}" stroke="#d0d5dd" stroke-width="1"/><text x="${X(v)}" y="${H - P + 14}" font-size="10" text-anchor="middle" fill="#667085">${v}</text>`; });
  (o.yticks || gx).forEach(v => { if (v >= y0 && v <= y1) s += `<line x1="${X(x0)}" y1="${Y(v)}" x2="${X(x1)}" y2="${Y(v)}" stroke="#d0d5dd" stroke-width="1"/><text x="${P - 5}" y="${(+Y(v) + 3).toFixed(1)}" font-size="10" text-anchor="end" fill="#667085">${v}</text>`; });
  s += `<text x="${W - P}" y="${H - 4}" font-size="11" text-anchor="end" fill="#344054">${o.xl || 'x₁'}</text><text x="4" y="${P - 10}" font-size="11" fill="#344054">${o.yl || 'x₂'}</text>`;
  if (hasLine){
    const hit = [];
    rect.forEach((p, i) => { const q = rect[(i + 1) % 4], fp = f(p), fq = f(q); if (fp === 0) hit.push(p); if (fp * fq < 0){ const t = fp / (fp - fq); hit.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } });
    if (hit.length >= 2){
      let a = hit[0], c = hit[1], best = 0;
      hit.forEach(p => hit.forEach(q => { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d > best){ best = d; a = p; c = q; } }));
      s += `<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(c[0])}" y2="${Y(c[1])}" stroke="${o.lc || '#2e44b8'}" stroke-width="3"/>`;
      if (o.arrow){
        const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], n = Math.hypot(w[0], w[1]), L = (x1 - x0) * 0.18, e = [m[0] + w[0] / n * L, m[1] + w[1] / n * L];
        s += `<line x1="${X(m[0])}" y1="${Y(m[1])}" x2="${X(e[0])}" y2="${Y(e[1])}" stroke="#6d4bc2" stroke-width="2.5"/><circle cx="${X(e[0])}" cy="${Y(e[1])}" r="4" fill="#6d4bc2"/><text x="${(+X(e[0]) + 6).toFixed(1)}" y="${Y(e[1])}" font-size="11" fill="#6d4bc2">w</text>`;
      }
    }
  }
  if (o.old && (Math.abs(o.old.w[0]) > 1e-12 || Math.abs(o.old.w[1]) > 1e-12)){
    const g = p => o.old.w[0] * p[0] + o.old.w[1] * p[1] + o.old.b, hit = [];
    rect.forEach((p, i) => { const q = rect[(i + 1) % 4], fp = g(p), fq = g(q); if (fp === 0) hit.push(p); if (fp * fq < 0){ const t = fp / (fp - fq); hit.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } });
    if (hit.length >= 2) s += `<line x1="${X(hit[0][0])}" y1="${Y(hit[0][1])}" x2="${X(hit[hit.length - 1][0])}" y2="${Y(hit[hit.length - 1][1])}" stroke="#98a2b3" stroke-width="2" stroke-dasharray="5 4"/>`;
  }
  (o.pts || []).forEach((p, i) => {
    const t = p[2], col = t ? '#0f766e' : '#c9403a', wrong = w && stepF(f(p)) !== t;
    if (i === o.hi) s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="14" fill="none" stroke="#d97706" stroke-width="3"/>`;
    s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${o.r || 8}" fill="${t ? col : '#fff'}" stroke="${col}" stroke-width="3"/>`;
    if (wrong) s += `<text x="${(+X(p[0]) + 10).toFixed(1)}" y="${(+Y(p[1]) - 9).toFixed(1)}" font-size="13" font-weight="700" fill="#d97706">✗</text>`;
    if (o.lab) s += `<text x="${(+X(p[0]) + 11).toFixed(1)}" y="${(+Y(p[1]) + 14).toFixed(1)}" font-size="10" fill="#344054">${o.lab(p, i)}</text>`;
  });
  return s + '</svg>';
};
const KEY = () => `<p class="stepinfo">${L2s('● filled green = target 1 · ○ red ring = target 0 · blue line: w₁x₁ + w₂x₂ + b = 0 · green side: net ≥ 0 (output 1) · red side: output 0 · ✗ = wrongly classified now', '● green fill = target 1 · ○ red ring = target 0 · blue line: w₁x₁ + w₂x₂ + b = 0 · green pakkam: net ≥ 0 (output 1) · red pakkam: output 0 · ✗ = ippo thappaa classify aagudhu')}</p>`;
const gatePts = g => X4.map((x, i) => [x[0], x[1], GATES[g][i]]);
/* the full epoch table of a run (all rows or one range of epochs) */
const runTable = (run, en, from = 1, to = 99) => `<table class="t mini"><tr><th>${en ? 'Epoch' : 'Epoch'}</th><th>x₁</th><th>x₂</th><th>t</th><th>w₁, w₂, b ${en ? '(before)' : '(munnaadi)'}</th><th>net z</th><th>o</th><th>e = t − o</th><th>${en ? 'new' : 'pudhu'} w₁, w₂, b</th></tr>${run.rows.filter(r => r.ep >= from && r.ep <= to).map(r => `<tr${r.e ? ' style="background:#fff7e6"' : ''}><td>${r.ep}</td><td>${r.x[0]}</td><td>${r.x[1]}</td><td>${r.t}</td><td>${nm(r.w[0])}, ${nm(r.w[1])}, ${nm(r.b)}</td><td>${nm(r.net)}</td><td>${r.o}</td><td><b style="color:${r.e ? 'var(--red)' : 'var(--acc)'}">${nm(r.e)}</b></td><td>${r.e ? `<b>${nm(r.nw[0])}, ${nm(r.nw[1])}, ${nm(r.nb)}</b>` : (en ? 'no change' : 'maatram illa')}</td></tr>`).join('')}</table>`;
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });

/* ── Python shared by the slides, examples and tasks (no backslashes inside) ── */
const PY_TRAIN = `X = [(0, 0), (0, 1), (1, 0), (1, 1)]
T = [0, 0, 0, 1]                  # AND gate
w = [0, 0]
b = 0
eta = 1
for epoch in range(1, 11):
    errors = 0
    for (x1, x2), t in zip(X, T):
        net = w[0] * x1 + w[1] * x2 + b
        o = 1 if net >= 0 else 0
        e = t - o
        if e != 0:
            w[0] = w[0] + eta * e * x1
            w[1] = w[1] + eta * e * x2
            b = b + eta * e
            errors += 1
    print(epoch, w, b, errors)
    if errors == 0:
        break`;
const PY_STU = `students = [(1, 50, 0), (2, 60, 0), (1, 80, 0), (3, 40, 0),
            (4, 90, 1), (5, 70, 1), (3, 95, 1), (6, 80, 1)]`;

/* ---------- Real life first: Kavya ma'am's early-warning list ---------- */
const STU_TABLE = en => `<table class="t mini"><tr><th>${en ? 'Student' : 'Student'}</th><th>${en ? 'Study hours / day' : 'Dhinamum padikkura hours'}</th><th>${en ? 'Attendance %' : 'Attendance %'}</th><th>${en ? 'Result' : 'Result'}</th></tr>${STU.map((s, i) => `<tr><td>S${i + 1}</td><td>${s[0]}</td><td>${s[1]}</td><td><b style="color:${s[2] ? 'var(--acc)' : 'var(--red)'}">${s[2] ? 'Pass' : 'Fail'}</b></td></tr>`).join('')}</table>`;
const STU_BOARD = () => board({ pts: STU.map(s => [s[0], s[1], s[2]]), w: [RUN_STU.w[0] / 10, RUN_STU.w[1] / 100], b: RUN_STU.b, dom: [0, 7, 30, 100], ticks: [0, 1, 2, 3, 4, 5, 6, 7], yticks: [30, 40, 50, 60, 70, 80, 90, 100], xl: 'hours', yl: 'attendance %', W: 300, H: 250, r: 7 });
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? A pass line learnt from last year\'s students', b: `
    <p class="big">Kavya ma'am is a class teacher in a Coimbatore engineering college. Before the model exam she wants an <b>early-warning list</b>: which students are likely to <b>fail</b>, so she can call them for extra classes. She has last year's record of 8 students: <b>study hours per day</b>, <b>attendance %</b> and the <b>result</b>.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${STU_TABLE(true)}</div><div>${STU_BOARD()}<p class="stepinfo">The blue line was <b>learnt</b> by a perceptron in 6 rounds. Green side = predicted pass.</p></div></div>
    <ul class="pts">
      <li>She wants a simple rule: <b>score = w₁ × hours + w₂ × attendance + b</b>; if the score is ≥ 0, predict <b>Pass</b>, else <b>Fail</b>. The rule is a <b>straight line</b> on the graph.</li>
      <li>Who chooses w₁, w₂ and b? Guessing is hard. The <b>perceptron</b> learns them: start with all zeros, look at one student at a time, and whenever the prediction is <b>wrong</b>, nudge the weights a little towards the right answer. Repeat until no student is wrong.</li>
      <li>For this year: a student with 3 hours and 75% gets score 0.155 ≥ 0 → <b>Pass</b>; one with 2 hours and 65% gets −0.065 → <b>Fail</b> (call for extra class).</li>
    </ul>
    <div class="remember"><b>This is the perceptron</b> (Frank Rosenblatt, 1958): the first neuron that <b>learns its own weights from examples</b>, by correcting its mistakes. Every neuron in today's deep networks is its grandchild.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>📧 <b>Spam filter</b>: words in the mail → spam / not spam</div><div>🏦 <b>Loan desk</b>: income, CIBIL score → approve / reject</div><div>🔤 <b>Mark I Perceptron (1958)</b>: a 20 × 20 photo grid → which letter</div><div>🧠 <b>Deep learning</b>: millions of such units stacked in layers</div></div>`,
  tb: `
    <p class="big">Kavya ma'am Coimbatore-la oru engineering college class teacher. Model exam-ku munnaadi avangalukku oru <b>early-warning list</b> venum: yaar <b>fail</b> aaga chance irukku nu therinja, avangala extra class-ku koopidalaam. Avanga kitta pona varusham 8 students record irukku: <b>dhinamum padikkura hours</b>, <b>attendance %</b>, <b>result</b>.</p>
    <div class="pickrow" style="align-items:flex-start"><div>${STU_TABLE(false)}</div><div>${STU_BOARD()}<p class="stepinfo">Indha blue line-a oru perceptron 6 rounds-la <b>kathukkichu</b>. Green pakkam = pass nu predict.</p></div></div>
    <ul class="pts">
      <li>Avangalukku oru simple rule venum: <b>score = w₁ × hours + w₂ × attendance + b</b>; score ≥ 0-na <b>Pass</b>, illa-na <b>Fail</b>. Indha rule graph-la oru <b>straight line</b>.</li>
      <li>w₁, w₂, b-a yaar choose pannuvaanga? Guess panradhu kashtam. <b>Perceptron</b> adha kathukkum: ellaam zero-la start pannu, oru oru student-aa paaru, prediction <b>thappaa</b> irundhaa mattum weights-a konjam sariyaana answer pakkam nagatthu. Endha student-um thappu illaadha varaikkum repeat pannu.</li>
      <li>Indha varusham: 3 hours, 75% irukura student-ku score 0.155 ≥ 0 → <b>Pass</b>; 2 hours, 65% irukura student-ku −0.065 → <b>Fail</b> (extra class-ku koopidunga).</li>
    </ul>
    <div class="remember"><b>Idhu dhaan perceptron</b> (Frank Rosenblatt, 1958): examples-la irundhu <b>thaanaave weights kathukkura</b> first neuron, adhoda mistakes-a correct panni. Indha kaala deep networks-la irukura ovvoru neuron-um idhoda pera-pillai.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>📧 <b>Spam filter</b>: mail-la irukura words → spam / spam illa</div><div>🏦 <b>Loan desk</b>: income, CIBIL score → approve / reject</div><div>🔤 <b>Mark I Perceptron (1958)</b>: 20 × 20 photo grid → endha letter</div><div>🧠 <b>Deep learning</b>: layers-aa adukkuna lakhs kanakkula ippadi units</div></div>`,
  help: { say: 'The perceptron turns two numbers about a student into one score with weights and a bias, and says Pass when the score is at least 0. Here the inputs are scaled first: hours ÷ 10 and attendance ÷ 100, and the learnt values are w₁ = 1.1, w₂ = 1.1, b = −1.',
    symbols: [[T('x_1, x_2'), L2s('the inputs: hours ÷ 10 and attendance ÷ 100', 'inputs: hours ÷ 10, attendance ÷ 100'), '0.4, 0.9 for S5'], [T('w_1, w_2'), L2s('weights: how much each input counts', 'weights: ovvoru input evlo mukkiyam'), '1.1, 1.1 (learnt)'], [T('b'), L2s('bias: shifts the line', 'bias: line-a nagatthum'), '−1 (learnt)'], [T('z'), L2s('net input (the score)', 'net input (score)'), '0.43 for S5']],
    steps: [['Student S5: 4 hours, 90%. Scale the inputs.', R`x_1 = 0.4,\ x_2 = 0.9`], ['Score with the learnt weights.', R`z = 1.1(0.4) + 1.1(0.9) - 1 = 0.44 + 0.99 - 1 = 0.43`], ['Step: z ≥ 0, so predict Pass (correct).', R`o = 1`], ['Student S4: 3 hours, 40%.', R`z = 1.1(0.3) + 1.1(0.4) - 1 = -0.23 \Rightarrow o = 0`], ['New student: 3 hours, 75%.', R`z = 0.33 + 0.825 - 1 = 0.155 \ge 0 \Rightarrow \text{Pass}`]],
    answer: 'S5 → 0.43 (Pass), S4 → −0.23 (Fail), new (3 h, 75%) → 0.155 (Pass).',
    tg: { say: 'Perceptron oru student pathi rendu numbers-a weights, bias vechu oru score-aa maathum; score kammiyaa 0-aavadhu irundhaa Pass nu sollum. Inga inputs-a modhalla scale pannrom: hours ÷ 10, attendance ÷ 100; kathukitta values w₁ = 1.1, w₂ = 1.1, b = −1.',
      steps: ['Student S5: 4 hours, 90%. Inputs-a scale pannunga.', 'Kathukitta weights-oda score.', 'Step: z ≥ 0, so Pass nu predict (correct).', 'Student S4: 3 hours, 40%.', 'Pudhu student: 3 hours, 75%.'],
      answer: 'S5 → 0.43 (Pass), S4 → −0.23 (Fail), pudhu (3 h, 75%) → 0.155 (Pass).' } },
  check: { q: 'The perceptron predicted <b>Pass</b> for a student who actually <b>failed</b>. What should the learning do?', opts: [['Lower the score for students like this one', 'Indha maadhiri students-ku score-a kammi pannanum'], ['Raise the score for students like this one', 'Indha maadhiri students-ku score-a adhigam pannanum'], ['Nothing: one mistake does not matter', 'Onnum venaam: oru mistake paravaa illa']], ans: 0,
    why: 'The score was too high (≥ 0) for a fail. So the weights must change so that this student\'s score goes down. That is exactly what the perceptron rule does when t = 0 and o = 1.', hint: 'Predicted Pass means score ≥ 0. Should the score be higher or lower for a student who failed?',
    tg: { q: 'Unmaiyila <b>fail</b> aana student-ku perceptron <b>Pass</b> nu predict pannuchu. Learning enna pannanum?', why: 'Fail-ku score romba adhigam (≥ 0). So indha student-oda score keezha pogura maadhiri weights maaranum. t = 0, o = 1-na perceptron rule sariyaa idhai dhaan pannum.', hint: 'Pass predict na score ≥ 0. Fail aana student-ku score adhigamaa kammiyaa irukkanum?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`z = w_1x_1 + w_2x_2 + b`, 'net = w[0] * x1 + w[1] * x2 + b', 'net input: weighted sum plus bias', 'net input: weighted sum + bias'],
  ['#0f766e', R`o = \begin{cases}1 & z \ge 0\\ 0 & z < 0\end{cases}`, 'o = 1 if net >= 0 else 0', 'step (threshold) output', 'step (threshold) output'],
  ['#c9403a', R`e = t - o`, 'e = t - o', 'error: +1, 0 or −1', 'error: +1, 0 illa −1'],
  ['#d97706', R`w_i \leftarrow w_i + \eta\, e\, x_i`, 'w[0] = w[0] + eta * e * x1', 'perceptron rule for each weight', 'ovvoru weight-kkum perceptron rule'],
  ['#d97706', R`b \leftarrow b + \eta\, e`, 'b = b + eta * e', 'the bias is a weight whose input is always 1', 'bias = input eppovum 1 irukura oru weight'],
  ['#6d4bc2', R`\text{one epoch} = \text{one pass over all } n \text{ rows}`, 'for (x1, x2), t in zip(X, T):', 'visit every training row once', 'ovvoru training row-ayum oru thadava paaru'],
  ['#2e44b8', R`\text{stop when an epoch has no error}`, 'if errors == 0: break', 'converged: every row correct', 'converge: ella row-um correct'],
  ['#0f766e', R`\mathbf{z} = X\mathbf{w} + b`, 'o = (X @ w + b >= 0).astype(int)', 'numpy: outputs of all rows at once', 'numpy: ella rows output-um ore neraththula'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every symbol of the perceptron is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the maths with the Python line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, maths-oda ovvoru piece-ayum adha pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Why update inside the inner loop?</b> The classic perceptron is <b>online</b>: it changes the weights right after each wrong row, so the next row already sees the new line. That is why the order of the rows changes the path (but not whether it converges). Updating only once per epoch with all errors added is a different method (batch perceptron).', '<b>Yen inner loop-kullaye update?</b> Classic perceptron <b>online</b>: ovvoru thappaana row-ku appuramum udane weights-a maathum, so adutha row pudhu line-a paakkum. Adhanaala rows order maarinaa path maarum (aana converge aagumaa nu maaraadhu). Ella errors-ayum serthu epoch-ku oru thadava update panradhu vera method (batch perceptron).')}</div>`,
  help: { say: 'The whole perceptron is five lines inside two loops: compute net, apply the step, compute the error, update the weights and bias if the error is not zero, and stop after an epoch with no error.',
    formula: [[R`\mathbf{w} \leftarrow \mathbf{w} + \eta\,(t - o)\,\mathbf{x},\quad b \leftarrow b + \eta\,(t - o)`, L2s('the perceptron learning rule', 'perceptron learning rule')]],
    steps: [['Net input for x = (1, 1), w = (0, 0), b = −1.', R`z = 0 + 0 - 1 = -1`], ['Step output.', R`z < 0 \Rightarrow o = 0`], ['Error for target 1.', R`e = 1 - 0 = 1`], ['Updates with η = 1.', R`w = (0 + 1, 0 + 1) = (1, 1),\ b = -1 + 1 = 0`]],
    answer: 'net → step → error → update (only when e ≠ 0) → repeat epochs until errors == 0.',
    tg: { say: 'Mottha perceptron rendu loops-kulla anju lines: net kandupidi, step podu, error kandupidi, error zero illa-na weights, bias update pannu, error illaadha epoch-ku appuram nirutthu.',
      steps: ['x = (1, 1), w = (0, 0), b = −1-ku net input.', 'Step output.', 'Target 1-ku error.', 'η = 1-oda updates.'],
      answer: 'net → step → error → update (e ≠ 0-na mattum) → errors == 0 aagura varaikkum epochs repeat.' } },
  check: { q: 'Which Python line is the bias update?', opts: ['<code>b = b + eta * e</code>', '<code>net = w[0] * x1 + w[1] * x2 + b</code>', '<code>e = t - o</code>'], ans: 0,
    why: 'The bias is updated like a weight whose input is always 1: b ← b + η e × 1.', hint: 'The bias update has no x in it.',
    tg: { q: 'Endha Python line bias update?', why: 'Bias, input eppovum 1 irukura weight maadhiri update aagum: b ← b + η e × 1.', hint: 'Bias update-la x illa.' } } };

/* ---------- the slides ---------- */
const PSEUDO_EN = `<pre class="cb">Perceptron-Train(D, η)                       // D = rows (x, t), t ∈ {0, 1}
 1  w ← 0 (or small numbers),  b ← 0
 2  repeat                                   // one pass over D = one EPOCH
 3      errors ← 0
 4      for each (x, t) in D, in a fixed order:
 5          z ← w · x + b                    // net input
 6          o ← 1 if z ≥ 0 else 0            // step output
 7          e ← t − o                        // +1, 0 or −1
 8          if e ≠ 0:
 9              w ← w + η e x ;  b ← b + η e // learn from the mistake
10              errors ← errors + 1
11  until errors = 0  (or a maximum number of epochs)
12  return w, b</pre>`;
const PSEUDO_TG = `<pre class="cb">Perceptron-Train(D, η)                       // D = rows (x, t), t ∈ {0, 1}
 1  w ← 0 (illa chinna numbers),  b ← 0
 2  repeat                                   // D-a oru thadava muzhusaa = oru EPOCH
 3      errors ← 0
 4      D-la ovvoru (x, t)-kkum, fixed order-la:
 5          z ← w · x + b                    // net input
 6          o ← z ≥ 0-na 1, illa-na 0         // step output
 7          e ← t − o                        // +1, 0 illa −1
 8          e ≠ 0-na:
 9              w ← w + η e x ;  b ← b + η e // mistake-la irundhu kathukko
10              errors ← errors + 1
11  errors = 0 aagura varaikkum (illa maximum epochs varaikkum)
12  w, b return pannu</pre>`;
const GEO_PICS = (en) => `<div class="pickrow" style="align-items:flex-start;gap:14px">
  <div>${board({ pts: gatePts('AND'), w: [0, 0], b: -1, hi: 3, W: 220, H: 220 })}<p class="stepinfo">${en ? 'Before: w = (0, 0), b = −1. Everything is on the red side; (1, 1) is wrong (z = −1).' : 'Munnaadi: w = (0, 0), b = −1. Ellaam red pakkam; (1, 1) thappu (z = −1).'}</p></div>
  <div>${board({ pts: gatePts('AND'), w: [1, 1], b: 0, hi: 3, arrow: true, W: 220, H: 220 })}<p class="stepinfo">${en ? 'After w ← w + x, b ← b + 1: w = (1, 1), b = 0. Now z(1, 1) = 2: the line jumped past the point; w points towards it.' : 'w ← w + x, b ← b + 1-ku appuram: w = (1, 1), b = 0. Ippo z(1, 1) = 2: line point-a thaandi pogiduchu; w adha nokki point pannudhu.'}</p></div>
  <div>${board({ pts: gatePts('AND'), w: [1, 0], b: -2, old: { w: [1, 1], b: -1 }, hi: 1, arrow: true, W: 220, H: 220 })}<p class="stepinfo">${en ? 'Epoch 2, row (0, 1), t = 0: z = 0 gave o = 1 (wrong). w ← w − x, b ← b − 1: the dashed old line moves away, so (0, 1) falls on the red side (z = −2).' : 'Epoch 2, row (0, 1), t = 0: z = 0 → o = 1 (thappu). w ← w − x, b ← b − 1: dashed pazhaya line vilagi pogudhu, (0, 1) red pakkam vizhudhu (z = −2).'}</p></div></div>`;
const XOR_TAB = en => `<table class="t mini"><tr><th>x₁</th><th>x₂</th><th>XOR t</th><th>${en ? 'needed (o = 1 ⇔ z ≥ 0)' : 'venum (o = 1 ⇔ z ≥ 0)'}</th></tr><tr><td>0</td><td>0</td><td>0</td><td>${T(R`b < 0`)} (1)</td></tr><tr><td>0</td><td>1</td><td>1</td><td>${T(R`w_2 + b \ge 0`)} (2)</td></tr><tr><td>1</td><td>0</td><td>1</td><td>${T(R`w_1 + b \ge 0`)} (3)</td></tr><tr><td>1</td><td>1</td><td>0</td><td>${T(R`w_1 + w_2 + b < 0`)} (4)</td></tr></table>`;
const CMP_TAB = en => `<table class="t"><tr><th></th><th>${en ? 'MP neuron (McCulloch–Pitts, 1943)' : 'MP neuron (McCulloch–Pitts, 1943)'}</th><th>${en ? 'Perceptron (Rosenblatt, 1958)' : 'Perceptron (Rosenblatt, 1958)'}</th><th>${en ? 'Delta rule / ADALINE (Widrow–Hoff, 1960) · Topic 40' : 'Delta rule / ADALINE (Widrow–Hoff, 1960) · Topic 40'}</th></tr>
  <tr><td>${en ? 'Inputs' : 'Inputs'}</td><td>${en ? 'binary 0 / 1' : 'binary 0 / 1'}</td><td>${en ? 'any real numbers' : 'endha real number-um'}</td><td>${en ? 'any real numbers' : 'endha real number-um'}</td></tr>
  <tr><td>${en ? 'Weights' : 'Weights'}</td><td>${en ? 'fixed by hand (excitatory +1, inhibitory blocks)' : 'kaila fix pannadhu (excitatory +1, inhibitory block pannum)'}</td><td>${en ? 'real numbers, <b>learnt</b>' : 'real numbers, <b>kathukkapadudhu</b>'}</td><td>${en ? 'real numbers, <b>learnt</b>' : 'real numbers, <b>kathukkapadudhu</b>'}</td></tr>
  <tr><td>${en ? 'Threshold' : 'Threshold'}</td><td>${en ? 'θ chosen by hand' : 'θ kaila choose'}</td><td>${en ? 'bias b = −θ, learnt' : 'bias b = −θ, kathukkum'}</td><td>${en ? 'bias b, learnt' : 'bias b, kathukkum'}</td></tr>
  <tr><td>${en ? 'Error used' : 'Use pannura error'}</td><td>${en ? 'none (no learning)' : 'illa (learning illa)'}</td><td>${T('e = t - o')} ${en ? '(after the step)' : '(step-ku appuram)'}</td><td>${T('e = t - z')} ${en ? '(before the step)' : '(step-ku munnaadi)'}</td></tr>
  <tr><td>${en ? 'Update' : 'Update'}</td><td>—</td><td>${T(R`w \leftarrow w + \eta (t - o) x`)} ${en ? 'only on mistakes' : 'mistake-la mattum'}</td><td>${T(R`w \leftarrow w + \eta (t - z) x`)} ${en ? 'on every row' : 'ovvoru row-layum'}</td></tr>
  <tr><td>${en ? 'Not separable data' : 'Separable illaadha data'}</td><td>—</td><td>${en ? 'never stops (weights cycle)' : 'nikkave nikkaadhu (weights suthum)'}</td><td>${en ? 'settles at the least-squares weights' : 'least-squares weights-la settle aagum'}</td></tr></table>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'Words we need', t: 'The parts of a perceptron, and the words of this topic', b: `
    <div class="fbox big">${T(R`z = w_1x_1 + w_2x_2 + \dots + w_nx_n + b = \mathbf{w}\cdot\mathbf{x} + b, \qquad o = \text{step}(z) = \begin{cases}1 & z \ge 0\\ 0 & z < 0\end{cases}`)}</div>
    <div class="glossary">
      <div><b>Input x = (x₁, …, xₙ)</b>The numbers describing one example (hours, attendance; or the two bits of a gate).</div>
      <div><b>Weight wᵢ</b>How strongly input xᵢ pushes the output up (positive) or down (negative). Learnt.</div>
      <div><b>Bias b</b>A number added to the sum; it shifts the line. b = −θ, where θ is the threshold of Topic 35. Learnt.</div>
      <div><b>Net input z</b>The weighted sum plus bias, w · x + b (Topic 3 dot product).</div>
      <div><b>Step (threshold) function</b>Output 1 if z ≥ 0, else 0 (Topic 36). <b>Our convention</b> in all worked examples.</div>
      <div><b>Target t</b>The correct answer given in the training data (0 or 1).</div>
      <div><b>Error e = t − o</b>+1 (said 0, should be 1), −1 (said 1, should be 0) or 0 (correct).</div>
      <div><b>Learning rate η</b>(eta) How big each correction step is, e.g. 1, 0.5 or 0.1.</div>
      <div><b>Epoch</b>One pass over all the training rows.</div>
      <div><b>Converge</b>Reach an epoch with no error; the weights then stop changing.</div>
      <div><b>Decision boundary</b>The line (plane) w · x + b = 0 that separates output 1 from output 0.</div>
      <div><b>Linearly separable</b>Data that one straight line (plane) can split perfectly into the two classes.</div>
    </div>
    <div class="remember"><b>Bipolar version:</b> some books use inputs and outputs in {−1, +1} and sign(z). The rule is the same; only the numbers in the table change. <b>In this topic we always use 0 / 1 and "z ≥ 0 → 1"</b>, and we say so in every example. In the exam, write your convention in the first line.</div>`,
    tb: `
    <div class="fbox big">${T(R`z = w_1x_1 + w_2x_2 + \dots + w_nx_n + b = \mathbf{w}\cdot\mathbf{x} + b, \qquad o = \text{step}(z) = \begin{cases}1 & z \ge 0\\ 0 & z < 0\end{cases}`)}</div>
    <div class="glossary">
      <div><b>Input x = (x₁, …, xₙ)</b>Oru example-a describe pannura numbers (hours, attendance; illa oru gate-oda rendu bits).</div>
      <div><b>Weight wᵢ</b>Input xᵢ output-a evlo balamaa mela (positive) illa keezha (negative) thallum. Kathukkapadum.</div>
      <div><b>Bias b</b>Sum-oda add aagura oru number; line-a nagatthum. b = −θ, θ = Topic 35-oda threshold. Kathukkapadum.</div>
      <div><b>Net input z</b>Weighted sum + bias, w · x + b (Topic 3 dot product).</div>
      <div><b>Step (threshold) function</b>z ≥ 0-na output 1, illa-na 0 (Topic 36). Ella worked examples-layum <b>namma convention</b>.</div>
      <div><b>Target t</b>Training data-la kudutha sariyaana answer (0 illa 1).</div>
      <div><b>Error e = t − o</b>+1 (0 sonnom, 1 aaganum), −1 (1 sonnom, 0 aaganum) illa 0 (correct).</div>
      <div><b>Learning rate η</b>(eta) Ovvoru correction step evlo periyadhu, e.g. 1, 0.5 illa 0.1.</div>
      <div><b>Epoch</b>Ella training rows-ayum oru thadava muzhusaa paakkuradhu.</div>
      <div><b>Converge</b>Error illaadha oru epoch varudhu; appuram weights maaradhu.</div>
      <div><b>Decision boundary</b>Output 1-ayum output 0-vaiyum pirikkura line (plane) w · x + b = 0.</div>
      <div><b>Linearly separable</b>Oru straight line (plane) rendu classes-aa perfect-aa pirikka mudiyura data.</div>
    </div>
    <div class="remember"><b>Bipolar version:</b> sila books inputs, outputs-a {−1, +1}-la, sign(z)-oda use pannuvaanga. Rule adhe dhaan; table numbers mattum maarum. <b>Indha topic-la eppovum 0 / 1, "z ≥ 0 → 1"</b>, ovvoru example-layum adha solluvom. Exam-la first line-laye unga convention-a ezhudhunga.</div>`,
    help: { say: 'A perceptron multiplies each input by its weight, adds them and the bias to get the net input z, and outputs 1 when z is at least 0. The weights and bias are the only things it learns.',
      words: [['Parameter', L2s('a number the model learns (here w₁, …, wₙ and b)', 'model kathukkura number (inga w₁, …, wₙ, b)')], ['Hyper-parameter', L2s('a number we choose before training (η, maximum epochs)', 'training-ku munnaadi naama choose pannura number (η, maximum epochs)')]],
      symbols: [[T('x_i'), L2s('input i', 'input i'), '0 or 1 for gates'], [T('w_i'), L2s('weight of input i', 'input i-oda weight'), 'learnt'], [T('b'), L2s('bias = −threshold', 'bias = −threshold'), 'learnt'], [T('z'), L2s('net input', 'net input'), R`\mathbf{w}\cdot\mathbf{x} + b`], [T('o'), L2s('output after the step', 'step-ku appuram output'), '0 or 1'], [T(R`\eta`), L2s('learning rate', 'learning rate'), '1 in our examples']],
      steps: [['Take w = (2, 1), b = −3 and x = (1, 0).', R`z = 2(1) + 1(0) - 3 = -1`], ['Step.', R`z < 0 \Rightarrow o = 0`], ['Same weights, x = (1, 1).', R`z = 2 + 1 - 3 = 0 \Rightarrow o = 1`], ['Threshold view: z ≥ 0 means the weighted sum reaches θ = −b.', R`2x_1 + x_2 \ge 3`]],
      answer: 'With w = (2, 1), b = −3: (1, 0) → 0 and (1, 1) → 1 (this is the AND gate we will learn).',
      tg: { say: 'Perceptron ovvoru input-ayum adhoda weight-aal multiply panni, add panni, bias serthu net input z kandupidikkum; z kammiyaa 0-aavadhu irundhaa 1 output. Weights, bias mattum dhaan adhu kathukkuradhu.',
        steps: ['w = (2, 1), b = −3, x = (1, 0) edunga.', 'Step.', 'Adhe weights, x = (1, 1).', 'Threshold view: z ≥ 0 na weighted sum θ = −b-a thodudhu.'],
        answer: 'w = (2, 1), b = −3-oda: (1, 0) → 0, (1, 1) → 1 (idhu dhaan naama kathukka pora AND gate).' } },
    check: { q: 'Which of these does the perceptron <b>learn</b> from the data?', opts: [['The weights and the bias', 'Weights, bias'], ['The inputs x', 'Inputs x'], ['The targets t', 'Targets t']], ans: 0,
      why: 'Inputs and targets are given by the training data. Learning changes only w and b (η is chosen by us).', hint: 'What changes in the update rule?',
      tg: { q: 'Indha moonula perceptron data-la irundhu edha <b>kathukkudhu</b>?', why: 'Inputs, targets training data-la kudukkapadudhu. Learning w, b-a mattum maathum (η naama choose pannuvom).', hint: 'Update rule-la edhu maarudhu?' } } },

  { k: 'New word', t: 'The perceptron: weighted sum, bias, step', b: `
    ${wordBox('Perceptron', 'A tiny decision maker: it gives each input a weight, adds them up with a bias, and says 1 (yes) if the total is at least 0, otherwise 0 (no). It can learn the weights from examples.', `${T(R`o = \text{step}(\mathbf{w}\cdot\mathbf{x} + b)`)}. The set of points with ${T(R`\mathbf{w}\cdot\mathbf{x} + b = 0`)} is a straight line (2 inputs), a plane (3 inputs) or a hyperplane (n inputs).`, 'A linear binary classifier. It is the single unit of a neural network: Topic 41 puts many of them side by side, Topic 42 stacks them in layers.', { plain: 'Oru chinna decision maker: ovvoru input-kkum oru weight kudutthu, bias serthu add panni, total kammiyaa 0-aavadhu irundhaa 1 (aamaa), illa-na 0 (illa) sollum. Examples-la irundhu weights-a kathukkum.', ml: 'Oru linear binary classifier. Neural network-oda single unit idhu dhaan: Topic 41 niraiya units-a pakkathu pakkathula vekkum, Topic 42 layers-aa adukkum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the perceptron with w = (2, 1), b = −3 working on one input at a time. <b>Left:</b> the working. <b>Right:</b> every number and where it comes from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> w = (2, 1), b = −3 irukura perceptron oru oru input-aa work pannudhu. <b>Left:</b> working. <b>Right:</b> ovvoru number-um enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="fwd"></div>`,
    help: { say: 'A perceptron with w = (2, 1) and b = −3 gives 1 only when 2x₁ + x₂ ≥ 3. On the four 0/1 inputs this happens only for (1, 1): it computes AND.',
      formula: [[R`o = \text{step}(w_1x_1 + w_2x_2 + b)`, L2s('the perceptron with two inputs', 'rendu inputs perceptron')]],
      steps: [['x = (0, 0).', R`z = 0 + 0 - 3 = -3 \Rightarrow o = 0`], ['x = (0, 1).', R`z = 0 + 1 - 3 = -2 \Rightarrow o = 0`], ['x = (1, 0).', R`z = 2 + 0 - 3 = -1 \Rightarrow o = 0`], ['x = (1, 1).', R`z = 2 + 1 - 3 = 0 \Rightarrow o = 1`], ['The boundary line.', R`2x_1 + x_2 - 3 = 0 \iff x_2 = 3 - 2x_1`]],
      answer: 'Outputs 0, 0, 0, 1: the AND gate. Boundary x₂ = 3 − 2x₁.',
      tg: { say: 'w = (2, 1), b = −3 perceptron 2x₁ + x₂ ≥ 3 aanaa mattum 1 kudukkum. Naalu 0/1 inputs-la (1, 1)-ku mattum dhaan idhu nadakkum: adhu AND compute pannudhu.',
        steps: ['x = (0, 0).', 'x = (0, 1).', 'x = (1, 0).', 'x = (1, 1).', 'Boundary line.'],
        answer: 'Outputs 0, 0, 0, 1: AND gate. Boundary x₂ = 3 − 2x₁.' } },
    check: { q: 'A perceptron has w = (1, 1), b = −1. What is its output for x = (0, 1)?', opts: ['1', '0', '−1'], ans: 0,
      why: 'z = 1·0 + 1·1 − 1 = 0. With our convention z ≥ 0 gives 1. (This perceptron computes OR.)', hint: 'Compute z, then remember: z = 0 counts as "≥ 0".',
      tg: { q: 'Oru perceptron-ku w = (1, 1), b = −1. x = (0, 1)-ku output enna?', why: 'z = 1·0 + 1·1 − 1 = 0. Namma convention-la z ≥ 0 → 1. (Indha perceptron OR compute pannum.)', hint: 'z kandupidinga; z = 0-um "≥ 0" dhaan nu nyabagam vechukkonga.' } } },

  { k: 'New word', t: 'The perceptron learning rule: learn only from mistakes', b: `
    ${wordBox('Perceptron learning rule', 'Look at one example. If the answer was right, do nothing. If it said 0 but should say 1, add the input to the weights (push the score up). If it said 1 but should say 0, subtract the input (push the score down).', `${T(R`w_i \leftarrow w_i + \eta\,(t - o)\,x_i, \qquad b \leftarrow b + \eta\,(t - o)`)}`, 'This is error-driven, online learning: the model changes only when it makes a mistake, and right after the mistake. The same idea (change ∝ error × input) returns in the delta rule (Topic 40) and in backpropagation (Topic 45).', { plain: 'Oru example paarunga. Answer correct-na onnum pannaadheenga. 0 sonnadhu aana 1 aaganum-na, input-a weights-oda add pannunga (score-a mela thallunga). 1 sonnadhu aana 0 aaganum-na, input-a subtract pannunga (score-a keezha thallunga).', ml: 'Idhu error-driven, online learning: model mistake pannum bodhu mattum, mistake-ku udane maarum. Adhe idea (maatram ∝ error × input) delta rule (Topic 40), backpropagation (Topic 45)-la thirumba varum.' })}
    <table class="t"><tr><th>t</th><th>o</th><th>e = t − o</th><th>Update</th><th>Effect</th></tr>
      <tr><td>0</td><td>0</td><td>0</td><td>none</td><td>correct: keep the line</td></tr>
      <tr><td>1</td><td>1</td><td>0</td><td>none</td><td>correct: keep the line</td></tr>
      <tr><td>1</td><td>0</td><td>+1</td><td>${T(R`\mathbf{w} \leftarrow \mathbf{w} + \eta\mathbf{x},\ b \leftarrow b + \eta`)}</td><td>z was too small: raise it</td></tr>
      <tr><td>0</td><td>1</td><td>−1</td><td>${T(R`\mathbf{w} \leftarrow \mathbf{w} - \eta\mathbf{x},\ b \leftarrow b - \eta`)}</td><td>z was too big: lower it</td></tr></table>
    <div class="remember"><b>Why does the bias get "+ η e" with no x?</b> Think of the bias as a weight w₀ whose input is always x₀ = 1. Then b ← b + η e × 1. <b>Why does an input of 0 not change its weight?</b> If xᵢ = 0, that input did not affect z, so it is not blamed: Δwᵢ = η e × 0 = 0.</div>`,
    tb: `
    ${wordBox('Perceptron learning rule', 'Oru example paarunga. Answer correct-na onnum pannaadheenga. 0 sonnadhu aana 1 aaganum-na, input-a weights-oda add pannunga (score-a mela thallunga). 1 sonnadhu aana 0 aaganum-na, input-a subtract pannunga (score-a keezha thallunga).', `${T(R`w_i \leftarrow w_i + \eta\,(t - o)\,x_i, \qquad b \leftarrow b + \eta\,(t - o)`)}`, 'Idhu error-driven, online learning: model mistake pannum bodhu mattum, mistake-ku udane maarum. Adhe idea (maatram ∝ error × input) delta rule (Topic 40), backpropagation (Topic 45)-la thirumba varum.')}
    <table class="t"><tr><th>t</th><th>o</th><th>e = t − o</th><th>Update</th><th>Vilaivu</th></tr>
      <tr><td>0</td><td>0</td><td>0</td><td>illa</td><td>correct: line-a appadiye vechukko</td></tr>
      <tr><td>1</td><td>1</td><td>0</td><td>illa</td><td>correct: line-a appadiye vechukko</td></tr>
      <tr><td>1</td><td>0</td><td>+1</td><td>${T(R`\mathbf{w} \leftarrow \mathbf{w} + \eta\mathbf{x},\ b \leftarrow b + \eta`)}</td><td>z romba chinnadhu: yetthu</td></tr>
      <tr><td>0</td><td>1</td><td>−1</td><td>${T(R`\mathbf{w} \leftarrow \mathbf{w} - \eta\mathbf{x},\ b \leftarrow b - \eta`)}</td><td>z romba periyadhu: koraiyi</td></tr></table>
    <div class="remember"><b>Bias-ku yen x illaama "+ η e"?</b> Bias-a, input eppovum x₀ = 1 irukura oru weight w₀-aa nenachukkonga. Appo b ← b + η e × 1. <b>Input 0-na yen adhoda weight maaradhu?</b> xᵢ = 0-na andha input z-a baadhikkala, so adha blame panna koodaadhu: Δwᵢ = η e × 0 = 0.</div>`,
    derive: { title: 'Where the rule comes from: three cases', steps: [
      ['We want a change Δw, Δb that is zero when the answer is right, and moves z the right way when it is wrong. Try a change proportional to the error and the input:', R`\Delta w_i = \eta\, e\, x_i,\quad \Delta b = \eta\, e,\quad e = t - o`],
      ['Case 1: correct (t = o). Then e = 0 and nothing changes.', R`e = 0 \Rightarrow \Delta \mathbf{w} = \mathbf{0},\ \Delta b = 0`],
      ['Case 2: t = 1 but o = 0 (z < 0, too small). e = +1, so we add η x to w and η to b.', R`\mathbf{w}' = \mathbf{w} + \eta\mathbf{x},\quad b' = b + \eta`],
      ['Case 3: t = 0 but o = 1 (z ≥ 0, too big). e = −1, so we subtract.', R`\mathbf{w}' = \mathbf{w} - \eta\mathbf{x},\quad b' = b - \eta`],
      ['The next slide proves that in cases 2 and 3 the new z on the same x really moves in the right direction.', R`z' = z + \eta\, e\,(\lVert\mathbf{x}\rVert^2 + 1)`]],
      tg: { title: 'Rule enga irundhu varudhu: moonu cases', steps: [
        'Answer correct-na zero-vaa, thappu-na z-a sariyaana pakkam nagattura maatram Δw, Δb venum. Error × input-ku proportional-aana maatram try pannunga:',
        'Case 1: correct (t = o). Appo e = 0, edhuvum maaradhu.',
        'Case 2: t = 1 aana o = 0 (z < 0, romba chinnadhu). e = +1, so w-la η x add, b-la η add.',
        'Case 3: t = 0 aana o = 1 (z ≥ 0, romba periyadhu). e = −1, so subtract.',
        'Adhe x-la pudhu z sariyaana direction-la nagarudhu nu adutha slide prove pannum.'] } },
    help: { say: 'Compute z, take the step, find e = t − o. If e is not zero, add η·e·xᵢ to each weight and η·e to the bias.',
      symbols: [[T(R`\eta`), L2s('learning rate', 'learning rate'), '0.5'], [T('e'), L2s('error t − o', 'error t − o'), '−1'], [T(R`\Delta w_i`), L2s('change of weight i', 'weight i-oda maatram'), R`\eta e x_i`]],
      steps: [['Example: x = (1, 0), t = 0, w = (0.2, 0.4), b = 0.1, η = 0.5. Net input:', R`z = 0.2(1) + 0.4(0) + 0.1 = 0.3`], ['Output and error.', R`z \ge 0 \Rightarrow o = 1,\quad e = 0 - 1 = -1`], ['Weight changes.', R`\Delta w_1 = 0.5(-1)(1) = -0.5,\quad \Delta w_2 = 0.5(-1)(0) = 0`], ['Bias change.', R`\Delta b = 0.5(-1) = -0.5`], ['New values; check z again.', R`\mathbf{w} = (-0.3, 0.4),\ b = -0.4,\ z' = -0.3 - 0.4 = -0.7 < 0\ \checkmark`]],
      answer: 'w = (−0.3, 0.4), b = −0.4; the same input now gives o = 0, the correct answer.',
      tg: { say: 'z kandupidi, step podu, e = t − o kandupidi. e zero illa-na ovvoru weight-kkum η·e·xᵢ add pannu, bias-kku η·e add pannu.',
        steps: ['Example: x = (1, 0), t = 0, w = (0.2, 0.4), b = 0.1, η = 0.5. Net input:', 'Output, error.', 'Weight maatrangal.', 'Bias maatram.', 'Pudhu values; z-a thirumba check pannunga.'],
        answer: 'w = (−0.3, 0.4), b = −0.4; adhe input ippo o = 0 kudukkudhu, correct answer.' } },
    check: { q: 'x = (1, 1), t = 1, w = (0, 0), b = −1, η = 1. What are the new w and b?', opts: [['w = (1, 1), b = 0', 'w = (1, 1), b = 0'], ['w = (−1, −1), b = −2', 'w = (−1, −1), b = −2'], ['no change', 'maatram illa']], ans: 0,
      why: 'z = −1 < 0, so o = 0 and e = 1 − 0 = +1. w ← (0 + 1, 0 + 1) = (1, 1), b ← −1 + 1 = 0. This is row 4 of epoch 1 of the AND example.', hint: 'First find o and e = t − o.',
      tg: { q: 'x = (1, 1), t = 1, w = (0, 0), b = −1, η = 1. Pudhu w, b enna?', why: 'z = −1 < 0, so o = 0, e = 1 − 0 = +1. w ← (0 + 1, 0 + 1) = (1, 1), b ← −1 + 1 = 0. Idhu AND example-oda epoch 1, row 4.', hint: 'Modhalla o, e = t − o kandupidinga.' } } },

  { k: 'Theory', t: 'Why the rule moves the line towards the misclassified point', b: `
    <div class="fbox big">${T(R`z' = \mathbf{w}'\cdot\mathbf{x} + b' = (\mathbf{w} + \eta e\mathbf{x})\cdot\mathbf{x} + (b + \eta e) = z + \eta\, e\,\big(\lVert\mathbf{x}\rVert^2 + 1\big)`)}</div>
    <p>${T(R`\lVert\mathbf{x}\rVert^2 + 1`)} is always positive, so after an update the net input on the <b>same</b> point moves in the direction of the error: up when e = +1, down when e = −1. Geometrically the boundary line <b>moves towards the wrong point</b> (and maybe past it), and the weight vector <b>w</b> (which points to the "1" side) turns towards x when t = 1 and away from x when t = 0.</p>
    ${GEO_PICS(true)}
    ${KEY()}
    <div class="remember"><b>One update may not fix the point.</b> z moves by η(‖x‖² + 1); if z was very wrong, it may still be on the wrong side, and the point will be corrected again in a later epoch. Also, fixing one point can break another; that is why we need several epochs.</div>`,
    tb: `
    <div class="fbox big">${T(R`z' = \mathbf{w}'\cdot\mathbf{x} + b' = (\mathbf{w} + \eta e\mathbf{x})\cdot\mathbf{x} + (b + \eta e) = z + \eta\, e\,\big(\lVert\mathbf{x}\rVert^2 + 1\big)`)}</div>
    <p>${T(R`\lVert\mathbf{x}\rVert^2 + 1`)} eppovum positive, so update-ku appuram <b>adhe</b> point-la net input error direction-la nagarum: e = +1-na mela, e = −1-na keezha. Geometry-la boundary line <b>thappaana point-a nokki nagarum</b> (adhai thaandavum seyyalaam); weight vector <b>w</b> ("1" pakkam point pannum) t = 1-na x pakkam thirumbum, t = 0-na x-la irundhu vilagum.</p>
    ${GEO_PICS(false)}
    ${KEY()}
    <div class="remember"><b>Oru update point-a fix pannaama irukkalaam.</b> z η(‖x‖² + 1) alavu nagarum; z romba thappaa irundhaa innum thappaana pakkam irukkalaam, adutha epoch-la thirumba correct aagum. Oru point-a fix panna innoru point udaiyalaam; adhanaala dhaan niraiya epochs venum.</div>`,
    derive: { title: 'Proof that z moves the right way', steps: [
      ['Start from the update rule.', R`\mathbf{w}' = \mathbf{w} + \eta e\mathbf{x},\qquad b' = b + \eta e`],
      ['New net input on the same x.', R`z' = \mathbf{w}'\cdot\mathbf{x} + b' = \mathbf{w}\cdot\mathbf{x} + \eta e\,(\mathbf{x}\cdot\mathbf{x}) + b + \eta e`],
      ['Group the old net input.', R`z' = z + \eta e\,(\mathbf{x}\cdot\mathbf{x} + 1) = z + \eta e\,(\lVert\mathbf{x}\rVert^2 + 1)`],
      ['Since η > 0 and ‖x‖² + 1 ≥ 1, the change has the sign of e.', R`e = +1 \Rightarrow z' > z,\qquad e = -1 \Rightarrow z' < z`],
      ['Check on AND, epoch 1, row 4: x = (1, 1), z = −1, e = +1, η = 1.', R`z' = -1 + 1\cdot(1 + 1 + 1) = 2\ \checkmark\ (\mathbf{w}' = (1,1),\ b' = 0)`]],
      tg: { title: 'z sariyaana pakkam nagarudhu nu proof', steps: [
        'Update rule-la irundhu start pannunga.',
        'Adhe x-la pudhu net input.',
        'Pazhaya net input-a group pannunga.',
        'η > 0, ‖x‖² + 1 ≥ 1, so maatrathoda sign e-oda sign.',
        'AND, epoch 1, row 4-la check: x = (1, 1), z = −1, e = +1, η = 1.'] } },
    help: { say: 'After an update, the same point gets a net input that is larger by η(‖x‖² + 1) if it should have been 1, or smaller by that amount if it should have been 0. So the line always moves towards fixing that point.',
      steps: [['AND epoch 2, row (0, 1): w = (1, 1), b = −1, t = 0.', R`z = 0 + 1 - 1 = 0 \Rightarrow o = 1,\ e = -1`], ['Size of the move.', R`\eta(\lVert\mathbf{x}\rVert^2 + 1) = 1\cdot(0 + 1 + 1) = 2`], ['Predicted new z.', R`z' = 0 - 2 = -2`], ['Direct check: w = (1, 0), b = −2.', R`z' = 0 + 0 - 2 = -2\ \checkmark`], ['The weight vector turned away from x = (0, 1).', R`\mathbf{w}: (1, 1) \to (1, 0)`]],
      answer: 'z changes by exactly η e (‖x‖² + 1): here from 0 to −2, so (0, 1) moves to the 0 side.',
      tg: { say: 'Update-ku appuram adhe point-ku net input, adhu 1 aaganum-na η(‖x‖² + 1) adhigam, 0 aaganum-na adhe alavu kammi. So line eppovum andha point-a fix panra pakkam dhaan nagarum.',
        steps: ['AND epoch 2, row (0, 1): w = (1, 1), b = −1, t = 0.', 'Nagarura alavu.', 'Predict panna pudhu z.', 'Nera check: w = (1, 0), b = −2.', 'Weight vector x = (0, 1)-la irundhu vilagi thirumbiduchu.'],
        answer: 'z sariyaa η e (‖x‖² + 1) alavu maarum: inga 0-la irundhu −2, so (0, 1) 0 pakkam pogudhu.' } },
    check: { q: 'A point x = (1, 2) with t = 1 is misclassified with z = −3. After one update with η = 0.5, what is z on the same point?', opts: ['0', '−0.5', '3'], ans: 0,
      why: 'z\' = z + η e (‖x‖² + 1) = −3 + 0.5 × 1 × (1 + 4 + 1) = −3 + 3 = 0. With z ≥ 0 → 1 it is now correct.', hint: '‖x‖² = 1² + 2² = 5.',
      tg: { q: 'x = (1, 2), t = 1 point z = −3-oda thappaa classify aagudhu. η = 0.5-oda oru update-ku appuram adhe point-la z enna?', why: 'z\' = z + η e (‖x‖² + 1) = −3 + 0.5 × 1 × (1 + 4 + 1) = −3 + 3 = 0. z ≥ 0 → 1, ippo correct.', hint: '‖x‖² = 1² + 2² = 5.' } } },

  { k: 'The algorithm', t: 'Epochs: go round the data until no mistake is left', b: `
    ${PSEUDO_EN}
    <table class="t"><tr><th>Idea</th><th>What it means</th></tr>
      <tr><td>Epoch</td><td>Lines 3–10: one full pass over the rows. The weights can change many times inside one epoch.</td></tr>
      <tr><td>Stopping rule</td><td>Line 11: an epoch with <b>zero</b> errors means every row is correct with the final weights, so further epochs change nothing.</td></tr>
      <tr><td>Maximum epochs</td><td>If the data are not linearly separable the loop never ends; always cap it (e.g. 100 epochs).</td></tr>
      <tr><td>Learning rate η</td><td>Starting from w = 0, b = 0, every weight is a multiple of η, so η only <b>scales</b> the line: the same rows are wrong and the number of epochs is the same. With non-zero starting weights, η decides how fast the start is forgotten (Maths lab, tool 1).</td></tr></table>`,
    tb: `
    ${PSEUDO_TG}
    <table class="t"><tr><th>Idea</th><th>Artham</th></tr>
      <tr><td>Epoch</td><td>Lines 3–10: rows-a oru full pass. Oru epoch-kulla weights pala thadava maaralaam.</td></tr>
      <tr><td>Stopping rule</td><td>Line 11: <b>zero</b> errors irukura epoch na final weights-oda ella row-um correct, so innum epochs pannaalum edhuvum maaradhu.</td></tr>
      <tr><td>Maximum epochs</td><td>Data linearly separable illa-na loop mudiyave mudiyaadhu; eppovum cap podunga (e.g. 100 epochs).</td></tr>
      <tr><td>Learning rate η</td><td>w = 0, b = 0-la start panna, ovvoru weight-um η-oda multiple, so η line-a <b>scale</b> mattum pannum: adhe rows thappu, adhe epochs ennikkai. Non-zero starting weights-na, start-a evlo vegama marakkum nu η decide pannum (Maths lab, tool 1).</td></tr></table>`,
    help: { say: 'Training is a loop of epochs. In each epoch every row is shown once; wrong rows update the weights immediately. When a whole epoch passes without a single error, training stops.',
      steps: [['AND with η = 1 from zero: errors in epochs 1 to 6.', R`2,\ 3,\ 3,\ 2,\ 1,\ 0`], ['Total updates.', R`2 + 3 + 3 + 2 + 1 = 11`], ['Epochs needed (the last one only confirms).', R`6`], ['Same run with η = 0.5: every number is halved.', R`\mathbf{w} = (1, 0.5),\ b = -1.5`], ['Same line, same epochs.', R`1x_1 + 0.5x_2 - 1.5 = 0 \iff 2x_1 + x_2 - 3 = 0`]],
      answer: 'AND from zero converges in 6 epochs (11 updates) for every η > 0.',
      tg: { say: 'Training = epochs loop. Ovvoru epoch-layum ovvoru row-um oru thadava kaattapadum; thappaana rows udane weights-a update pannum. Mottha epoch-um oru error-um illaama pona training nikkum.',
        steps: ['Zero-la irundhu η = 1-oda AND: epochs 1 to 6-la errors.', 'Mottha updates.', 'Venum epochs (kadaisi epoch confirm mattum pannum).', 'Adhe run η = 0.5-oda: ovvoru number-um paadhi.', 'Adhe line, adhe epochs.'],
        answer: 'Zero-la irundhu AND endha η > 0-kkum 6 epochs-la (11 updates) converge aagum.' } },
    check: { q: 'Training stops when…', opts: [['a whole epoch has no error', 'oru mottha epoch-la error illa'], ['the first row is correct', 'first row correct aagudhu'], ['the weights become 0', 'weights 0 aagudhu']], ans: 0,
      why: 'Only an error-free epoch proves that the current weights classify every row correctly; then nothing will ever change again.', hint: 'Which condition guarantees no further update?',
      tg: { q: 'Training eppo nikkum?', why: 'Error illaadha epoch mattum dhaan ippo irukura weights ella rows-ayum correct-aa classify pannudhu nu prove pannum; appuram edhuvum maaradhu.', hint: 'Endha condition innum update illa nu guarantee pannum?' } } },

  { k: 'Worked example · AND (1)', t: 'Training AND by hand: epochs 1 to 3', b: `
    <p><b>Data:</b> the AND gate, rows in the order (0,0), (0,1), (1,0), (1,1). <b>Convention:</b> 0 / 1 inputs and targets, o = 1 if z ≥ 0 else 0. <b>Start:</b> w = (0, 0), b = 0, <b>η = 1</b>. Amber rows are mistakes (they update the weights).</p>
    ${runTable(RUN_AND, true, 1, 3)}
    <div class="remember"><b>How to write each row in the exam:</b> z = w₁x₁ + w₂x₂ + b with the weights <b>at that moment</b> (after the previous row's update) → o → e = t − o → if e ≠ 0: w₁ + e·x₁, w₂ + e·x₂, b + e. Errors per epoch so far: 2, 3, 3.</div>`,
    tb: `
    <p><b>Data:</b> AND gate, rows order (0,0), (0,1), (1,0), (1,1). <b>Convention:</b> 0 / 1 inputs, targets, z ≥ 0-na o = 1 illa-na 0. <b>Start:</b> w = (0, 0), b = 0, <b>η = 1</b>. Amber rows = mistakes (avanga weights-a update pannum).</p>
    ${runTable(RUN_AND, false, 1, 3)}
    <div class="remember"><b>Exam-la ovvoru row-ayum epdi ezhudhuradhu:</b> <b>andha neraththu</b> weights-oda (munnaadi row update-ku appuram) z = w₁x₁ + w₂x₂ + b → o → e = t − o → e ≠ 0-na: w₁ + e·x₁, w₂ + e·x₂, b + e. Ippo varaikkum epoch-ku errors: 2, 3, 3.</div>`,
    help: { say: 'Go row by row with the current weights. In epoch 1 the first row (0, 0) is wrong because z = 0 gives 1, and the last row (1, 1) is wrong because z = −1 gives 0.',
      steps: [['Epoch 1, row (0,0), t = 0: z = 0 → o = 1, e = −1.', R`b = 0 - 1 = -1`], ['Rows (0,1), (1,0): z = −1 → o = 0 = t. No change.', R`e = 0`], ['Row (1,1), t = 1: z = −1 → o = 0, e = +1.', R`\mathbf{w} = (1, 1),\ b = 0`], ['Epoch 2: (0,0) z = 0 → wrong, b = −1; (0,1) z = 0 → wrong, w = (1, 0), b = −2; (1,0) z = −1 ok; (1,1) z = −1 → wrong.', R`\mathbf{w} = (2, 1),\ b = -1`], ['Epoch 3: (0,0) ok; (0,1) z = 0 wrong → w = (2, 0), b = −2; (1,0) z = 0 wrong → w = (1, 0), b = −3; (1,1) z = −2 wrong.', R`\mathbf{w} = (2, 1),\ b = -2`]],
      answer: 'End of epoch 1: (1, 1), 0 · epoch 2: (2, 1), −1 · epoch 3: (2, 1), −2.',
      tg: { say: 'Ippo irukura weights-oda row by row ponga. Epoch 1-la first row (0, 0) thappu, yenna z = 0 → 1; kadaisi row (1, 1) thappu, yenna z = −1 → 0.',
        steps: ['Epoch 1, row (0,0), t = 0: z = 0 → o = 1, e = −1.', 'Rows (0,1), (1,0): z = −1 → o = 0 = t. Maatram illa.', 'Row (1,1), t = 1: z = −1 → o = 0, e = +1.', 'Epoch 2: (0,0) z = 0 → thappu, b = −1; (0,1) z = 0 → thappu, w = (1, 0), b = −2; (1,0) z = −1 ok; (1,1) z = −1 → thappu.', 'Epoch 3: (0,0) ok; (0,1) z = 0 thappu → w = (2, 0), b = −2; (1,0) z = 0 thappu → w = (1, 0), b = −3; (1,1) z = −2 thappu.'],
        answer: 'Epoch 1 mudivu: (1, 1), 0 · epoch 2: (2, 1), −1 · epoch 3: (2, 1), −2.' } },
    check: { q: 'In epoch 2 the row (0, 1) has w = (1, 1), b = −1 before it. Why is it a mistake?', opts: [['z = 0, so o = 1, but t = 0', 'z = 0, so o = 1, aana t = 0'], ['z = −1, so o = 0, but t = 1', 'z = −1, so o = 0, aana t = 1'], ['It is not a mistake', 'Adhu mistake illa']], ans: 0,
      why: 'z = 1·0 + 1·1 − 1 = 0. Our step gives 1 for z = 0, but AND(0, 1) = 0. So e = −1 and w ← (1, 0), b ← −2.', hint: 'Compute z with w = (1, 1), b = −1.',
      tg: { q: 'Epoch 2-la row (0, 1)-ku munnaadi w = (1, 1), b = −1. Adhu yen mistake?', why: 'z = 1·0 + 1·1 − 1 = 0. Namma step z = 0-ku 1 kudukkum, aana AND(0, 1) = 0. So e = −1, w ← (1, 0), b ← −2.', hint: 'w = (1, 1), b = −1-oda z kandupidinga.' } } },

  { k: 'Worked example · AND (2)', t: 'Training AND by hand: epochs 4 to 6, and the check', b: `
    ${runTable(RUN_AND, true, 4, 6)}
    <p><b>Epoch 6 has no error</b>, so training has converged: <b>w = (2, 1), b = −3</b>, found after <b>11 updates</b> in 6 epochs. Final check with these weights:</p>
    <table class="t mini"><tr><th>x</th><th>z = 2x₁ + x₂ − 3</th><th>o</th><th>AND</th></tr><tr><td>(0, 0)</td><td>−3</td><td>0</td><td>0 ✓</td></tr><tr><td>(0, 1)</td><td>−2</td><td>0</td><td>0 ✓</td></tr><tr><td>(1, 0)</td><td>−1</td><td>0</td><td>0 ✓</td></tr><tr><td>(1, 1)</td><td>0</td><td>1</td><td>1 ✓</td></tr></table>
    <div class="remember"><b>Decision boundary:</b> 2x₁ + x₂ − 3 = 0, i.e. x₂ = 3 − 2x₁. It passes exactly through (1, 1) (z = 0): the perceptron stops at the <b>first</b> line that works, not the best one. A different row order or a different start gives a different (also correct) line.</div>`,
    tb: `
    ${runTable(RUN_AND, false, 4, 6)}
    <p><b>Epoch 6-la error illa</b>, so training converge aagiduchu: <b>w = (2, 1), b = −3</b>, 6 epochs-la <b>11 updates</b>-ku appuram kidaichudhu. Indha weights-oda final check:</p>
    <table class="t mini"><tr><th>x</th><th>z = 2x₁ + x₂ − 3</th><th>o</th><th>AND</th></tr><tr><td>(0, 0)</td><td>−3</td><td>0</td><td>0 ✓</td></tr><tr><td>(0, 1)</td><td>−2</td><td>0</td><td>0 ✓</td></tr><tr><td>(1, 0)</td><td>−1</td><td>0</td><td>0 ✓</td></tr><tr><td>(1, 1)</td><td>0</td><td>1</td><td>1 ✓</td></tr></table>
    <div class="remember"><b>Decision boundary:</b> 2x₁ + x₂ − 3 = 0, adhaavadhu x₂ = 3 − 2x₁. Adhu sariyaa (1, 1) vazhiyaa pogudhu (z = 0): perceptron work aagura <b>first</b> line-la nikkum, best line-la illa. Vera row order illa vera start-na vera (adhuvum correct) line kidaikkum.</div>`,
    help: { say: 'Epochs 4 and 5 still fix a few rows. In epoch 6 every row is already correct, so no weight changes: the perceptron has converged to w = (2, 1), b = −3.',
      steps: [['Epoch 4 starts with w = (2, 1), b = −2: (0,0) z = −2 ok, (0,1) z = −1 ok.', R`e = 0,\ e = 0`], ['(1,0): z = 0 → o = 1 but t = 0.', R`\mathbf{w} = (1, 1),\ b = -3`], ['(1,1): z = −1 → o = 0 but t = 1.', R`\mathbf{w} = (2, 2),\ b = -2`], ['Epoch 5: (0,1) z = 0 → wrong; the rest are right.', R`\mathbf{w} = (2, 1),\ b = -3`], ['Epoch 6: z = −3, −2, −1, 0 → outputs 0, 0, 0, 1: no error.', R`\text{converged after } 2+3+3+2+1 = 11 \text{ updates}`]],
      answer: 'Final w = (2, 1), b = −3; boundary 2x₁ + x₂ = 3; 6 epochs, 11 updates.',
      tg: { say: 'Epochs 4, 5 innum sila rows-a fix pannum. Epoch 6-la ovvoru row-um already correct, so weight maatram illa: perceptron w = (2, 1), b = −3-la converge aagiduchu.',
        steps: ['Epoch 4 w = (2, 1), b = −2-oda start: (0,0) z = −2 ok, (0,1) z = −1 ok.', '(1,0): z = 0 → o = 1 aana t = 0.', '(1,1): z = −1 → o = 0 aana t = 1.', 'Epoch 5: (0,1) z = 0 → thappu; meedhi correct.', 'Epoch 6: z = −3, −2, −1, 0 → outputs 0, 0, 0, 1: error illa.'],
        answer: 'Final w = (2, 1), b = −3; boundary 2x₁ + x₂ = 3; 6 epochs, 11 updates.' } },
    check: { q: 'Why do we need epoch 6 at all, when it changes nothing?', opts: [['To confirm that every row is now correct', 'Ella row-um ippo correct nu confirm panna'], ['Because the rule always needs 6 epochs', 'Rule-ku eppovum 6 epochs venum'], ['To make the margin bigger', 'Margin-a periyadhaakka']], ans: 0,
      why: 'An update in epoch 5 could have broken an earlier row. Only a full pass with zero errors proves the weights are final.', hint: 'Could the update in epoch 5 have spoiled another row?',
      tg: { q: 'Edhuvum maathaadha epoch 6 yen venum?', why: 'Epoch 5-la nadandha update munnaadi irundha row-a udaichirukkalaam. Zero errors-oda full pass mattum dhaan weights final nu prove pannum.', hint: 'Epoch 5 update innoru row-a kedutthirukkalaamaa?' } } },

  { k: 'Watch it learn', t: 'Watch the line move while AND is learnt', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the four AND points and the current line (green side = output 1). The amber ring is the row being checked; ✗ marks points that are wrong right now. <b>Left:</b> the row working. <b>Right:</b> every number and where it comes from. Same run as the two tables (η = 1, start at zero).', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> naalu AND points, ippo irukura line (green pakkam = output 1). Amber ring = check aagura row; ✗ = ippo thappaa irukura points. <b>Left:</b> row working. <b>Right:</b> ovvoru number-um enga irundhu. Rendu tables-la paatha adhe run (η = 1, zero-la start).')}</p>
    <div class="anim" data-anim="train"></div>`,
    help: { say: 'Each mistake moves the line: a missed 1 drags the green side over the point, a false 1 pushes the line away. After 11 such moves the line separates (1, 1) from the other three.',
      steps: [['Start: w = 0, b = 0, z = 0 everywhere, so every point is predicted 1.', R`3 \text{ points wrong}`], ['After epoch 1: w = (1, 1), b = 0: line x₁ + x₂ = 0.', R`\text{only } (0,0) \text{ is on the line}`], ['After epoch 3: w = (2, 1), b = −2.', R`2x_1 + x_2 = 2`], ['After epoch 5: w = (2, 1), b = −3.', R`2x_1 + x_2 = 3`], ['Epoch 6: no point is wrong.', R`\text{converged}`]],
      answer: 'The line settles at 2x₁ + x₂ = 3 after 11 updates.',
      tg: { say: 'Ovvoru mistake-um line-a nagatthum: miss aana 1 green pakkatha point mela izhukkum, thappaana 1 line-a thalli vidum. Ippadi 11 moves-ku appuram line (1, 1)-a matha moonu-la irundhu pirikkum.',
        steps: ['Start: w = 0, b = 0, ellaa idathulayum z = 0, so ovvoru point-um 1 nu predict.', 'Epoch 1-ku appuram: w = (1, 1), b = 0: line x₁ + x₂ = 0.', 'Epoch 3-ku appuram: w = (2, 1), b = −2.', 'Epoch 5-ku appuram: w = (2, 1), b = −3.', 'Epoch 6: endha point-um thappu illa.'],
        answer: '11 updates-ku appuram line 2x₁ + x₂ = 3-la settle aagum.' } } },

  { k: 'Worked example · OR', t: 'The same method on the OR gate', b: `
    <p><b>Same convention</b> (0 / 1, z ≥ 0 → 1), start w = (0, 0), b = 0, η = 1, rows (0,0), (0,1), (1,0), (1,1); targets OR = 0, 1, 1, 1.</p>
    ${runTable(RUN_OR, true)}
    <p><b>Converged in epoch 4</b> after 5 updates: <b>w = (1, 1), b = −1</b>. Check: z = −1, 0, 0, 1 → 0, 1, 1, 1 = OR ✓. Boundary: x₁ + x₂ = 1.</p>
    <div class="remember"><b>Compare AND and OR:</b> the weights are almost the same; only the bias (threshold) differs. AND needs both inputs (2x₁ + x₂ ≥ 3), OR needs one (x₁ + x₂ ≥ 1). A perceptron is a <b>threshold vote</b> on its inputs. OR is learnt faster (5 updates) because its classes are further from a dividing line (margin, slide 12).</div>`,
    tb: `
    <p><b>Adhe convention</b> (0 / 1, z ≥ 0 → 1), start w = (0, 0), b = 0, η = 1, rows (0,0), (0,1), (1,0), (1,1); targets OR = 0, 1, 1, 1.</p>
    ${runTable(RUN_OR, false)}
    <p>5 updates-ku appuram <b>epoch 4-la converge</b>: <b>w = (1, 1), b = −1</b>. Check: z = −1, 0, 0, 1 → 0, 1, 1, 1 = OR ✓. Boundary: x₁ + x₂ = 1.</p>
    <div class="remember"><b>AND, OR compare pannunga:</b> weights kittatthatta same; bias (threshold) mattum vera. AND-ku rendu inputs-um venum (2x₁ + x₂ ≥ 3), OR-ku onnu podhum (x₁ + x₂ ≥ 1). Perceptron adhoda inputs mela oru <b>threshold vote</b>. OR seekiram kathukkudhu (5 updates), yenna adhoda classes pirikkura line-la irundhu dhooram adhigam (margin, slide 12).</div>`,
    help: { say: 'For OR only (0, 0) has target 0. The perceptron first lowers the bias for (0, 0), then raises the weights for (0, 1) and (1, 0), and after 5 updates every row is right.',
      steps: [['Epoch 1: (0,0) z = 0 → wrong, b = −1; (0,1) z = −1 → wrong, w = (0, 1), b = 0.', R`\text{then } (1,0): z = 0 \Rightarrow 1\ \checkmark,\ (1,1): z = 1\ \checkmark`], ['Epoch 2: (0,0) z = 0 → wrong, b = −1; (1,0) z = −1 → wrong.', R`\mathbf{w} = (1, 1),\ b = 0`], ['Epoch 3: (0,0) z = 0 → wrong.', R`b = -1`], ['Epoch 4: z = −1, 0, 0, 1.', R`o = 0, 1, 1, 1\ \checkmark`], ['Updates per epoch.', R`2 + 2 + 1 + 0 = 5`]],
      answer: 'OR: w = (1, 1), b = −1 after 5 updates in 4 epochs.',
      tg: { say: 'OR-la (0, 0)-ku mattum target 0. Perceptron modhalla (0, 0)-kkaaga bias-a koraikkum, appuram (0, 1), (1, 0)-kkaaga weights-a yetthum; 5 updates-ku appuram ovvoru row-um correct.',
        steps: ['Epoch 1: (0,0) z = 0 → thappu, b = −1; (0,1) z = −1 → thappu, w = (0, 1), b = 0.', 'Epoch 2: (0,0) z = 0 → thappu, b = −1; (1,0) z = −1 → thappu.', 'Epoch 3: (0,0) z = 0 → thappu.', 'Epoch 4: z = −1, 0, 0, 1.', 'Epoch-ku updates.'],
        answer: 'OR: 4 epochs-la 5 updates-ku appuram w = (1, 1), b = −1.' } },
    check: { q: 'With the learnt OR weights w = (1, 1), b = −1, what is z for (1, 1)?', opts: ['1', '0', '2'], ans: 0,
      why: 'z = 1 + 1 − 1 = 1 ≥ 0, output 1 = OR(1, 1).', hint: 'Add both weights and the bias.',
      tg: { q: 'Kathukitta OR weights w = (1, 1), b = −1-oda (1, 1)-ku z enna?', why: 'z = 1 + 1 − 1 = 1 ≥ 0, output 1 = OR(1, 1).', hint: 'Rendu weights-um bias-um add pannunga.' } } },

  { k: 'New word', t: 'Linear separability, and why XOR is impossible', b: `
    ${wordBox('Linearly separable', 'Two groups of points are linearly separable if you can draw one straight line (in 3-D a flat plane) with every point of one group on one side and every point of the other group on the other side.', `There exist ${T(R`\mathbf{w}, b`)} with ${T(R`\mathbf{w}\cdot\mathbf{x} + b \ge 0`)} for every class-1 point and ${T(R`< 0`)} for every class-0 point.`, 'Exactly the problems a single perceptron can solve. Of the 16 Boolean functions of 2 inputs, 14 are separable; only XOR and XNOR are not (Maths lab, tool 3).', { plain: 'Rendu groups points-a oru straight line (3-D-la oru flat plane) pottu, oru group ellaam oru pakkam, innoru group ellaam innoru pakkam varra maadhiri pirikka mudinjaa, adhu linearly separable.', ml: 'Oru single perceptron solve panna mudiyura problems sariyaa ivai dhaan. 2 inputs-oda 16 Boolean functions-la 14 separable; XOR, XNOR mattum illa (Maths lab, tool 3).' })}
    <div class="pickrow" style="align-items:flex-start;gap:14px"><div>${board({ pts: gatePts('AND'), w: [2, 1], b: -3, W: 200, H: 200 })}<p class="stepinfo">AND ✓</p></div><div>${board({ pts: gatePts('OR'), w: [1, 1], b: -1, W: 200, H: 200 })}<p class="stepinfo">OR ✓</p></div><div>${board({ pts: gatePts('XOR'), W: 200, H: 200 })}<p class="stepinfo">XOR ✗ ${L2s('(no line can do it)', '(endha line-um mudiyaadhu)')}</p></div></div>
    <p>${L2s('<b>Proof for XOR</b> (with our convention). Suppose some w₁, w₂, b worked. The four rows demand:', '<b>XOR-ku proof</b> (namma convention-la). Edhaavadhu w₁, w₂, b work aagudhu nu vechukkonga. Naalu rows kekkuradhu:')}</p>
    ${XOR_TAB(true)}
    <p>${L2s('Add (2) and (3): w₁ + w₂ + 2b ≥ 0, so w₁ + w₂ + b ≥ −b. By (1), −b > 0, so w₁ + w₂ + b > 0. This contradicts (4). <b>No line exists.</b>', '(2), (3)-a add pannunga: w₁ + w₂ + 2b ≥ 0, so w₁ + w₂ + b ≥ −b. (1)-padi −b > 0, so w₁ + w₂ + b > 0. Idhu (4)-kku ethir. <b>Endha line-um illa.</b>')}</p>`,
    derive: { title: 'XOR is not linearly separable: proof by contradiction', steps: [
      ['Assume a perceptron (w₁, w₂, b) computes XOR. Row (0, 0) must give 0:', R`b < 0 \quad (1)`],
      ['Rows (0, 1) and (1, 0) must give 1:', R`w_2 + b \ge 0 \quad (2),\qquad w_1 + b \ge 0 \quad (3)`],
      ['Row (1, 1) must give 0:', R`w_1 + w_2 + b < 0 \quad (4)`],
      ['Add (2) and (3), then subtract b from both sides:', R`w_1 + w_2 + 2b \ge 0 \Rightarrow w_1 + w_2 + b \ge -b > 0 \text{ by (1)}`],
      ['This says w₁ + w₂ + b > 0, but (4) says it is < 0. Contradiction, so no such w, b exist.', R`\Rightarrow \text{XOR is not linearly separable}`]],
      tg: { title: 'XOR linearly separable illa: contradiction-aal proof', steps: [
        'Oru perceptron (w₁, w₂, b) XOR compute pannudhu nu assume pannunga. Row (0, 0) 0 kudukkanum:',
        'Rows (0, 1), (1, 0) 1 kudukkanum:',
        'Row (1, 1) 0 kudukkanum:',
        '(2), (3)-a add panni, rendu pakkamum b-a kazhinga:',
        'Idhu w₁ + w₂ + b > 0 nu solludhu, aana (4) < 0 nu solludhu. Contradiction, so appadi w, b illa.'] } },
    help: { say: 'A single perceptron can only draw one straight line. For XOR the two 1-points sit on one diagonal and the two 0-points on the other, so any line that puts both 1s on the green side also puts at least one 0 there.',
      words: [['Contradiction', L2s('a statement and its opposite both follow, so the assumption was false', 'oru statement-um adhoda ethirum varudhu, so assumption thappu')], ['Convex', L2s('the segment between any two points of the set stays inside it; each half-plane is convex', 'set-oda endha rendu points naduvula irukura segment-um ulleye irukkum; ovvoru half-plane-um convex')]],
      steps: [['Geometric view: the midpoint of the two 1-points (0,1) and (1,0).', R`(0.5, 0.5)`], ['Midpoint of the two 0-points (0,0) and (1,1).', R`(0.5, 0.5)`], ['A half-plane is convex: if both 1-points are on the green side, so is their midpoint; same for the red side.', R`(0.5, 0.5) \text{ would be green and red}`], ['Impossible, so no line separates XOR.', R`\Rightarrow \text{not separable}`]],
      answer: 'XOR (and XNOR) cannot be computed by one perceptron; AND, OR, NAND, NOR can.',
      tg: { say: 'Oru single perceptron oru straight line mattum dhaan podum. XOR-la rendu 1-points oru diagonal-la, rendu 0-points innoru diagonal-la; rendu 1-ayum green pakkam podura endha line-um kammiyaa oru 0-vaiyum anga podum.',
        steps: ['Geometry view: rendu 1-points (0,1), (1,0)-oda midpoint.', 'Rendu 0-points (0,0), (1,1)-oda midpoint.', 'Half-plane convex: rendu 1-points-um green pakkam-na avanga midpoint-um green; red-kkum adhe.', 'Mudiyaadhu, so endha line-um XOR-a pirikkaadhu.'],
        answer: 'XOR (XNOR-um) oru perceptron compute panna mudiyaadhu; AND, OR, NAND, NOR mudiyum.' } },
    check: { q: 'Which of these 2-input gates can a single perceptron NOT learn?', opts: ['XNOR', 'NAND', 'NOR'], ans: 0,
      why: 'XNOR is 1 on (0,0) and (1,1), 0 on (0,1) and (1,0): the same diagonal pattern as XOR with colours swapped, so not separable. NAND and NOR are separable (e.g. NAND: w = (−2, −1), b = 2).', hint: 'Look for the diagonal pattern.',
      tg: { q: 'Indha 2-input gates-la oru single perceptron edha kathukka MUDIYAADHU?', why: 'XNOR (0,0), (1,1)-la 1, (0,1), (1,0)-la 0: XOR-oda adhe diagonal pattern, colours maathi, so separable illa. NAND, NOR separable (e.g. NAND: w = (−2, −1), b = 2).', hint: 'Diagonal pattern-a theadunga.' } } },

  { k: 'Theory', t: 'The perceptron convergence theorem', b: `
    <div class="fbox"><b>Theorem</b> (Rosenblatt 1962; proof by Novikoff 1962). If the training data are <b>linearly separable</b>, the perceptron learning rule makes only a <b>finite number of updates</b>, for any η &gt; 0, and then classifies every training row correctly.<br>${T(R`\text{If } \lVert\tilde{\mathbf{x}}_i\rVert \le R \text{ and some unit } \mathbf{u} \text{ has } y_i\,\mathbf{u}\cdot\tilde{\mathbf{x}}_i \ge \gamma > 0 \text{ for all } i, \text{ then } \#\text{updates} \le \left(\frac{R}{\gamma}\right)^{2}`)}</div>
    <p>Here ${T(R`\tilde{\mathbf{x}} = (x_1, \dots, x_n, 1)`)} is the input with a 1 added for the bias, ${T(R`y = 2t - 1 \in \{-1, +1\}`)}, ${T('R')} = the largest length of a ${T(R`\tilde{\mathbf{x}}`)}, and ${T(R`\gamma`)} = the <b>margin</b>: how far the best separating line keeps the points from itself. Start from w = 0.</p>
    <table class="t"><tr><th>Gate</th><th>R²</th><th>best unit u</th><th>γ</th><th>bound (R/γ)²</th><th>actual updates</th></tr>
      <tr><td>AND</td><td>1 + 1 + 1 = 3</td><td>(2, 2, −3)/√17</td><td>1/√17 ≈ 0.2425</td><td>3 × 17 = 51</td><td>11</td></tr>
      <tr><td>OR</td><td>3</td><td>(2, 2, −1)/3</td><td>1/3 ≈ 0.3333</td><td>3 × 9 = 27</td><td>5</td></tr></table>
    <div class="remember"><b>What the theorem says and does not say.</b> It guarantees an end <b>only for separable data</b>. The bound is a worst case (11 ≤ 51). A bigger margin γ means a smaller bound: OR is "easier" than AND. It says nothing about non-separable data; there the perceptron never stops (next slide).</div>`,
    tb: `
    <div class="fbox"><b>Theorem</b> (Rosenblatt 1962; Novikoff 1962 proof). Training data <b>linearly separable</b>-na, perceptron learning rule endha η &gt; 0-kkum <b>finite number of updates</b> mattum pannum, appuram ovvoru training row-ayum correct-aa classify pannum.<br>${T(R`\text{If } \lVert\tilde{\mathbf{x}}_i\rVert \le R \text{ and some unit } \mathbf{u} \text{ has } y_i\,\mathbf{u}\cdot\tilde{\mathbf{x}}_i \ge \gamma > 0 \text{ for all } i, \text{ then } \#\text{updates} \le \left(\frac{R}{\gamma}\right)^{2}`)}</div>
    <p>Inga ${T(R`\tilde{\mathbf{x}} = (x_1, \dots, x_n, 1)`)} = bias-kkaaga 1 serththa input, ${T(R`y = 2t - 1 \in \{-1, +1\}`)}, ${T('R')} = ${T(R`\tilde{\mathbf{x}}`)}-oda periya length, ${T(R`\gamma`)} = <b>margin</b>: best separating line points-a thannidam irundhu evlo dhooram vechukkudhu. w = 0-la start.</p>
    <table class="t"><tr><th>Gate</th><th>R²</th><th>best unit u</th><th>γ</th><th>bound (R/γ)²</th><th>actual updates</th></tr>
      <tr><td>AND</td><td>1 + 1 + 1 = 3</td><td>(2, 2, −3)/√17</td><td>1/√17 ≈ 0.2425</td><td>3 × 17 = 51</td><td>11</td></tr>
      <tr><td>OR</td><td>3</td><td>(2, 2, −1)/3</td><td>1/3 ≈ 0.3333</td><td>3 × 9 = 27</td><td>5</td></tr></table>
    <div class="remember"><b>Theorem enna solludhu, enna sollala.</b> <b>Separable data-ku mattum</b> mudivu guarantee. Bound worst case (11 ≤ 51). Periya margin γ → chinna bound: AND-a vida OR "easy". Separable illaadha data pathi edhuvum sollala; anga perceptron nikkave nikkaadhu (adutha slide).</div>`,
    derive: { title: 'Proof sketch (Novikoff): two inequalities squeeze k', steps: [
      ['Write an update as w ← w + η y x̃ (with y = ±1 and the bias inside w). An update happens only on a mistake, i.e. when y w·x̃ ≤ 0. Let w₀ = 0 and k = number of updates.', R`\mathbf{w}_{k} = \mathbf{w}_{k-1} + \eta\, y\,\tilde{\mathbf{x}}`],
      ['Progress along u: each update adds at least ηγ.', R`\mathbf{u}\cdot\mathbf{w}_k = \mathbf{u}\cdot\mathbf{w}_{k-1} + \eta\, y\,\mathbf{u}\cdot\tilde{\mathbf{x}} \ge \mathbf{u}\cdot\mathbf{w}_{k-1} + \eta\gamma \Rightarrow \mathbf{u}\cdot\mathbf{w}_k \ge k\eta\gamma`],
      ['Length grows slowly: the middle term is ≤ 0 because it was a mistake.', R`\lVert\mathbf{w}_k\rVert^2 = \lVert\mathbf{w}_{k-1}\rVert^2 + 2\eta\, y\,\mathbf{w}_{k-1}\cdot\tilde{\mathbf{x}} + \eta^2\lVert\tilde{\mathbf{x}}\rVert^2 \le \lVert\mathbf{w}_{k-1}\rVert^2 + \eta^2R^2 \Rightarrow \lVert\mathbf{w}_k\rVert^2 \le k\eta^2R^2`],
      ['Cauchy–Schwarz (u has length 1): u·w ≤ ‖w‖.', R`k\eta\gamma \le \mathbf{u}\cdot\mathbf{w}_k \le \lVert\mathbf{w}_k\rVert \le \sqrt{k}\,\eta R`],
      ['Divide by √k ηγ and square: η cancels.', R`\sqrt{k} \le \frac{R}{\gamma} \Rightarrow k \le \left(\frac{R}{\gamma}\right)^2`]],
      tg: { title: 'Proof sketch (Novikoff): rendu inequalities k-a nasukkum', steps: [
        'Update-a w ← w + η y x̃-aa ezhudhunga (y = ±1, bias w-kulla). Mistake-la mattum update, adhaavadhu y w·x̃ ≤ 0. w₀ = 0, k = updates ennikkai.',
        'u direction-la munnetram: ovvoru update-um kammiyaa ηγ add pannum.',
        'Length medhuvaa valarum: mistake-naala naduvula irukura term ≤ 0.',
        'Cauchy–Schwarz (u length 1): u·w ≤ ‖w‖.',
        '√k ηγ-aal divide panni square pannunga: η cancel aagidum.'] } },
    help: { say: 'If a separating line exists with margin γ, every mistake pushes the weights at least ηγ further along that line\'s direction, while their length grows only like √k. These two facts can both hold only for k ≤ (R/γ)².',
      symbols: [[T('R'), L2s('largest length of an input with the extra 1', 'extra 1 serththa input-oda periya length'), R`\sqrt{3}`], [T(R`\gamma`), L2s('margin of the best separating line (unit u)', 'best separating line-oda margin (unit u)'), '1/√17 for AND'], [T('k'), L2s('number of updates (mistakes)', 'updates (mistakes) ennikkai'), '11 for AND']],
      steps: [['R for the gates: the longest x̃ is (1, 1, 1).', R`R^2 = 1 + 1 + 1 = 3`], ['AND margin with u = (2, 2, −3)/√17: the closest points give y u·x̃ = 1/√17.', R`(0,1,1): -(2 - 3)/\sqrt{17} = 1/\sqrt{17}`], ['AND bound.', R`k \le 3 \div \tfrac{1}{17} = 51`], ['OR margin with u = (2, 2, −1)/3.', R`\gamma = 1/3,\quad k \le 3 \times 9 = 27`], ['Actual updates (from the tables).', R`11 \le 51,\qquad 5 \le 27`]],
      answer: 'AND: at most 51 updates (actual 11). OR: at most 27 (actual 5).',
      tg: { say: 'γ margin-oda oru separating line irundhaa, ovvoru mistake-um weights-a andha line direction-la kammiyaa ηγ munnaadi thallum; aana avanga length √k maadhiri dhaan valarum. Rendum serndhu k ≤ (R/γ)²-ku mattum dhaan unmaiyaa irukka mudiyum.',
        steps: ['Gates-ku R: periya x̃ (1, 1, 1).', 'u = (2, 2, −3)/√17-oda AND margin: pakkathula irukura points y u·x̃ = 1/√17 kudukkum.', 'AND bound.', 'u = (2, 2, −1)/3-oda OR margin.', 'Unmaiyaana updates (tables-la irundhu).'],
        answer: 'AND: maximum 51 updates (unmaiyila 11). OR: maximum 27 (unmaiyila 5).' } },
    check: { q: 'The convergence theorem guarantees that training stops if…', opts: [['the data are linearly separable', 'data linearly separable'], ['η is small enough', 'η podhumaana alavu chinnadhu'], ['we start from w = 0', 'w = 0-la start pannrom']], ans: 0,
      why: 'Separability is the only condition. The bound (R/γ)² does not depend on η, and the theorem holds for any η > 0. Starting at 0 only makes the proof neat.', hint: 'Which condition makes γ > 0 possible?',
      tg: { q: 'Convergence theorem training nikkum nu guarantee pannum, eppo-na…', why: 'Separability mattum dhaan condition. Bound (R/γ)² η-a depend pannaadhu, theorem endha η > 0-kkum unmai. 0-la start panradhu proof-a neat aakkum, avlo dhaan.', hint: 'Endha condition γ > 0-a possible aakkum?' } } },

  { k: 'Limitation', t: 'XOR: the weights cycle for ever; Minsky and Papert', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('Press <b>Play</b> or <b>Next step</b>. The same rule (η = 1, start at zero, 0/1 convention) on XOR. Watch the end-of-epoch weights: from epoch 3 on, every epoch makes the same 4 updates and comes back to exactly w = (−1, 0), b = 0.', '<b>Play</b> illa <b>Next step</b> press pannunga. Adhe rule (η = 1, zero-la start, 0/1 convention) XOR-la. Epoch mudivu weights-a paarunga: epoch 3-la irundhu ovvoru epoch-um adhe 4 updates panni sariyaa w = (−1, 0), b = 0-ku thirumbi varum.')}</p>
    <div class="anim" data-anim="xorcycle"></div>
    <div class="remember">${L2s('<b>Minsky and Papert, "Perceptrons" (1969)</b> proved that a single-layer perceptron cannot compute XOR, parity or "is the figure connected?". Research money for neural networks almost stopped for about 15 years (the first "AI winter" for neurons). <b>The way out:</b> a hidden layer. XOR = AND(OR, NAND): with our learnt perceptrons, h₁ = OR (w = (1, 1), b = −1), h₂ = NAND (w = (−2, −1), b = 2), y = AND(h₁, h₂) (w = (2, 1), b = −3) gives 0, 1, 1, 0. Training such multi-layer networks needs backpropagation (Topics 42–46).', '<b>Minsky, Papert, "Perceptrons" (1969)</b> oru single-layer perceptron XOR, parity, "figure connected-aa?" compute panna mudiyaadhu nu prove pannaanga. Neural networks research-ku panam kittatthatta 15 varusham nindhudhu (neurons-ku first "AI winter"). <b>Vazhi:</b> oru hidden layer. XOR = AND(OR, NAND): namma kathukitta perceptrons-oda, h₁ = OR (w = (1, 1), b = −1), h₂ = NAND (w = (−2, −1), b = 2), y = AND(h₁, h₂) (w = (2, 1), b = −3) → 0, 1, 1, 0. Ippadi multi-layer networks-a train panna backpropagation venum (Topics 42–46).')}</div>`,
    help: { say: 'On XOR every line leaves at least one point wrong, so every epoch contains a mistake and the weights never settle. With our convention they fall into an exact cycle of 4 updates per epoch.',
      steps: [['Epoch 3 starts at w = (−1, 0), b = 0. Row (0,0): z = 0 → o = 1, t = 0.', R`b = -1`], ['Row (0,1): z = −1 → o = 0, t = 1.', R`\mathbf{w} = (-1, 1),\ b = 0`], ['Row (1,0): z = −1 → o = 0, t = 1.', R`\mathbf{w} = (0, 1),\ b = 1`], ['Row (1,1): z = 2 → o = 1, t = 0.', R`\mathbf{w} = (-1, 0),\ b = 0`], ['Back to the start of the epoch: the cycle repeats for ever.', R`4 \text{ errors every epoch}`], ['Hidden-layer fix, row (1,1): h₁ = OR = 1, h₂ = NAND: −2 − 1 + 2 = −1 → 0.', R`y: 2(1) + 1(0) - 3 = -1 \Rightarrow 0\ \checkmark`]],
      answer: 'XOR: w goes (−1, 0, 0) → (−1, 0, −1) → (−1, 1, 0) → (0, 1, 1) → (−1, 0, 0) for ever. Fix: two layers.',
      tg: { say: 'XOR-la endha line-um kammiyaa oru point-a thappaa vidum, so ovvoru epoch-layum mistake irukkum, weights settle aagaadhu. Namma convention-la avanga epoch-ku 4 updates-oda sariyaana oru cycle-la maattikkum.',
        steps: ['Epoch 3 w = (−1, 0), b = 0-la start. Row (0,0): z = 0 → o = 1, t = 0.', 'Row (0,1): z = −1 → o = 0, t = 1.', 'Row (1,0): z = −1 → o = 0, t = 1.', 'Row (1,1): z = 2 → o = 1, t = 0.', 'Epoch start-ku thirumbiduchu: cycle eppovum repeat aagum.', 'Hidden-layer fix, row (1,1): h₁ = OR = 1, h₂ = NAND: −2 − 1 + 2 = −1 → 0.'],
        answer: 'XOR: w (−1, 0, 0) → (−1, 0, −1) → (−1, 1, 0) → (0, 1, 1) → (−1, 0, 0) eppovum. Fix: rendu layers.' } },
    check: { q: 'How many errors does the perceptron make in every epoch on XOR, from epoch 3 on (our convention, η = 1)?', opts: ['4', '0', '1'], ans: 0,
      why: 'All four rows are wrong in turn: each update fixes the current row but sets the line up to fail the next one. The epoch ends at the weights it started with.', hint: 'Look at the four rows of epoch 3 in the animation.',
      tg: { q: 'Epoch 3-la irundhu XOR-la perceptron ovvoru epoch-layum evlo errors pannum (namma convention, η = 1)?', why: 'Naalu rows-um maari maari thappu: ovvoru update-um ippo irukura row-a fix pannum aana adutha row fail aagura maadhiri line-a vekkum. Epoch start-la irundha weights-laye mudiyum.', hint: 'Animation-la epoch 3-oda naalu rows-a paarunga.' } } },

  { k: 'More than two classes', t: 'Many classes: one perceptron per class', b: `
    <p>A perceptron answers yes / no. For K classes, train <b>K perceptrons</b>, one per class ("this class vs the rest", one-vs-rest): perceptron k gets target 1 for rows of class k and 0 for all others. To predict, compute every net input and pick the <b>largest</b>:</p>
    <div class="fbox">${T(R`\hat{y} = \arg\max_{k}\ (\mathbf{w}_k\cdot\mathbf{x} + b_k)`)}</div>
    <p><b>Example</b> (a fruit sorter at Koyambedu market; x₁ = length score, x₂ = roundness score):</p>
    <table class="t"><tr><th>Class</th><th>w<sub>k</sub></th><th>b<sub>k</sub></th><th>z for x = (2, 0.5)</th><th>z for x = (0.2, 0.3)</th></tr>
      <tr><td>Banana</td><td>(1, 0)</td><td>−1</td><td><b>1</b></td><td>−0.8</td></tr>
      <tr><td>Mango</td><td>(0, 1)</td><td>−1</td><td>−0.5</td><td>−0.7</td></tr>
      <tr><td>Lemon</td><td>(−1, −1)</td><td>1</td><td>−1.5</td><td><b>0.5</b></td></tr></table>
    <p>x = (2, 0.5) → largest z = 1 → <b>Banana</b>; x = (0.2, 0.3) → largest z = 0.5 → <b>Lemon</b>. Using largest z (not "z ≥ 0") also settles ties when two or no perceptrons say yes.</p>
    <div class="remember">Each perceptron draws its own line; together they cut the plane into K regions. It works when each class can be separated from the rest by a line. scikit-learn's <code>Perceptron</code> does this automatically for more than two classes.</div>`,
    tb: `
    <p>Perceptron aamaa / illa mattum sollum. K classes-ku <b>K perceptrons</b> train pannunga, class-ku onnu ("indha class vs meedhi", one-vs-rest): perceptron k-ku class k rows-ku target 1, matha ellaathukkum 0. Predict panna, ovvoru net input-um kandupidichu <b>periya</b>-dha edunga:</p>
    <div class="fbox">${T(R`\hat{y} = \arg\max_{k}\ (\mathbf{w}_k\cdot\mathbf{x} + b_k)`)}</div>
    <p><b>Example</b> (Koyambedu market-la oru fruit sorter; x₁ = length score, x₂ = roundness score):</p>
    <table class="t"><tr><th>Class</th><th>w<sub>k</sub></th><th>b<sub>k</sub></th><th>x = (2, 0.5)-ku z</th><th>x = (0.2, 0.3)-ku z</th></tr>
      <tr><td>Banana</td><td>(1, 0)</td><td>−1</td><td><b>1</b></td><td>−0.8</td></tr>
      <tr><td>Mango</td><td>(0, 1)</td><td>−1</td><td>−0.5</td><td>−0.7</td></tr>
      <tr><td>Lemon</td><td>(−1, −1)</td><td>1</td><td>−1.5</td><td><b>0.5</b></td></tr></table>
    <p>x = (2, 0.5) → periya z = 1 → <b>Banana</b>; x = (0.2, 0.3) → periya z = 0.5 → <b>Lemon</b>. "z ≥ 0"-ku badhila periya z use panradhu, rendu perceptrons aamaa sonnaalum, onnum sollalainaalum mudivu pannidum.</p>
    <div class="remember">Ovvoru perceptron-um adhoda line podum; ellaam serndhu plane-a K regions-aa vettum. Ovvoru class-ayum meedhi-la irundhu oru line-aal pirikka mudinjaa work aagum. scikit-learn <code>Perceptron</code> rendu-ku mela classes-ku idha thaanaave pannum.</div>`,
    help: { say: 'For K classes we keep K weight vectors. A new point gets the class whose perceptron gives the biggest net input.',
      steps: [['Banana score for x = (2, 0.5).', R`z_B = 1(2) + 0(0.5) - 1 = 1`], ['Mango score.', R`z_M = 0(2) + 1(0.5) - 1 = -0.5`], ['Lemon score.', R`z_L = -2 - 0.5 + 1 = -1.5`], ['Pick the largest.', R`\arg\max(1, -0.5, -1.5) = \text{Banana}`], ['For x = (0.2, 0.3).', R`z = (-0.8,\ -0.7,\ 0.5) \Rightarrow \text{Lemon}`]],
      answer: '(2, 0.5) → Banana, (0.2, 0.3) → Lemon.',
      tg: { say: 'K classes-ku K weight vectors vechukkurom. Pudhu point-ku, evanoda perceptron periya net input kudukkudho andha class.',
        steps: ['x = (2, 0.5)-ku Banana score.', 'Mango score.', 'Lemon score.', 'Periyadha edunga.', 'x = (0.2, 0.3)-ku.'],
        answer: '(2, 0.5) → Banana, (0.2, 0.3) → Lemon.' } },
    check: { q: 'With the three perceptrons above, which class is x = (0.5, 2)?', opts: ['Mango', 'Banana', 'Lemon'], ans: 0,
      why: 'z_Banana = 0.5 − 1 = −0.5, z_Mango = 2 − 1 = 1, z_Lemon = −0.5 − 2 + 1 = −1.5. The largest is Mango.', hint: 'Compute all three net inputs and take the largest.',
      tg: { q: 'Mela irukura moonu perceptrons-oda x = (0.5, 2) endha class?', why: 'z_Banana = 0.5 − 1 = −0.5, z_Mango = 2 − 1 = 1, z_Lemon = −0.5 − 2 + 1 = −1.5. Periyadhu Mango.', hint: 'Moonu net inputs-um kandupidichu periyadha edunga.' } } },

  { k: 'Compare', t: 'MP neuron vs perceptron, and a preview of the delta rule', b: `
    ${CMP_TAB(true)}
    <p><b>Delta rule preview (Topic 40).</b> Take x = (1, 1), t = 1, w = (0.5, 0.5), b = −0.5, η = 0.1. Then z = 0.5, o = 1: the perceptron sees <b>no error</b> and does nothing. The delta rule uses e = t − z = 0.5 and still moves: w = (0.55, 0.55), b = −0.45, pushing z towards 1. Because it minimises the squared error (gradient descent, Topic 5 derivatives), it settles even on XOR, at the least-squares weights, instead of cycling.</p>
    <div class="remember"><b>Exam line:</b> the MP neuron <b>has</b> a threshold but cannot learn; the perceptron <b>learns</b> weights and bias from mistakes using the step output; the delta rule learns from the continuous error t − z and always settles.</div>`,
    tb: `
    ${CMP_TAB(false)}
    <p><b>Delta rule preview (Topic 40).</b> x = (1, 1), t = 1, w = (0.5, 0.5), b = −0.5, η = 0.1 edunga. Appo z = 0.5, o = 1: perceptron-ku <b>error illa</b>, onnum pannaadhu. Delta rule e = t − z = 0.5 use panni innum nagarum: w = (0.55, 0.55), b = −0.45, z-a 1 pakkam thallum. Adhu squared error-a minimise pannuradhaala (gradient descent, Topic 5 derivatives), XOR-la kooda cycle aagaama least-squares weights-la settle aagum.</p>
    <div class="remember"><b>Exam line:</b> MP neuron-ku threshold <b>irukku</b>, aana kathukka mudiyaadhu; perceptron step output vechu mistakes-la irundhu weights, bias <b>kathukkum</b>; delta rule continuous error t − z-la irundhu kathukkum, eppovum settle aagum.</div>`,
    help: { say: 'The MP neuron (1943) is a fixed logic unit; the perceptron (1958) adds learning from mistakes; the delta rule (1960) learns from the size of the error before the step.',
      steps: [['MP neuron for AND: weights 1, 1 and threshold θ = 2 fixed by hand.', R`x_1 + x_2 \ge 2`], ['Perceptron learnt the same gate as 2x₁ + x₂ ≥ 3 by itself.', R`\mathbf{w} = (2, 1),\ b = -3`], ['Delta rule example: z and the error.', R`z = 0.5 + 0.5 - 0.5 = 0.5,\ e = 1 - 0.5 = 0.5`], ['Delta update with η = 0.1.', R`\Delta w_i = 0.1(0.5)(1) = 0.05,\ \Delta b = 0.05`], ['New z on the same point.', R`z' = 0.55 + 0.55 - 0.45 = 0.65`]],
      answer: 'Perceptron: no change (o = t). Delta rule: w = (0.55, 0.55), b = −0.45, z: 0.5 → 0.65.',
      tg: { say: 'MP neuron (1943) oru fixed logic unit; perceptron (1958) mistakes-la irundhu kathukkuradha serkkudhu; delta rule (1960) step-ku munnaadi error evlo periyadhu nu paathu kathukkum.',
        steps: ['AND-ku MP neuron: weights 1, 1, threshold θ = 2 kaila fix.', 'Perceptron adhe gate-a 2x₁ + x₂ ≥ 3-aa thaanaave kathukkichu.', 'Delta rule example: z, error.', 'η = 0.1-oda delta update.', 'Adhe point-la pudhu z.'],
        answer: 'Perceptron: maatram illa (o = t). Delta rule: w = (0.55, 0.55), b = −0.45, z: 0.5 → 0.65.' } },
    check: { q: 'What is the main difference between the MP neuron and the perceptron?', opts: [['The perceptron learns its weights and bias from data', 'Perceptron adhoda weights, bias-a data-la irundhu kathukkum'], ['The MP neuron has no threshold', 'MP neuron-ku threshold illa'], ['The perceptron uses a sigmoid output', 'Perceptron sigmoid output use pannum']], ans: 0,
      why: 'Both use a hard threshold (step) and give a linear boundary. The MP neuron\'s weights and threshold are set by hand; the perceptron learns them with w ← w + η(t − o)x.', hint: 'Which one has a learning rule?',
      tg: { q: 'MP neuron-kkum perceptron-kkum main vithyaasam enna?', why: 'Rendum hard threshold (step) use panni linear boundary kudukkum. MP neuron weights, threshold kaila set pannadhu; perceptron w ← w + η(t − o)x-oda kathukkum.', hint: 'Edhukku learning rule irukku?' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write / do</th><th>What happens</th><th>Fix</th></tr>
    <tr><td>Use the weights from the start of the epoch for every row</td><td>Wrong z from the second update on; the whole table drifts.</td><td>Always use the weights <b>after</b> the previous row's update (online rule).</td></tr>
    <tr><td>Treat z = 0 as output 0 without saying so</td><td>Different table and final weights from the model answer.</td><td>State the convention: "o = 1 if z ≥ 0". We use it everywhere.</td></tr>
    <tr><td>e = o − t</td><td>Every update goes the wrong way; the line runs away from the points.</td><td>e = t − o (target minus output).</td></tr>
    <tr><td>Forget the bias update</td><td>The line must pass through the origin; AND and OR can never be learnt.</td><td>b ← b + η e on every mistake.</td></tr>
    <tr><td>Stop after the first epoch with "few" errors</td><td>Some rows are still wrong.</td><td>Stop only after an epoch with <b>zero</b> errors.</td></tr>
    <tr><td><code>while errors &gt; 0:</code> with no cap</td><td>On XOR or noisy data the program never ends.</td><td>Use <code>for epoch in range(max_epochs)</code>.</td></tr>
    <tr><td><code>w = w + eta * e * x</code> on Python lists</td><td>List "+" joins lists; "*" repeats them: wrong or TypeError.</td><td>Update each wᵢ, or use numpy arrays.</td></tr>
    <tr><td>Huge raw features (attendance 0–100 with hours 0–8)</td><td>One feature dominates; many more epochs.</td><td>Scale inputs to similar ranges (÷ 100, ÷ 10).</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu / pannuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td>Epoch start weights-a ella row-kkum use panradhu</td><td>Rendaavadhu update-la irundhu z thappu; mottha table-um thappaa pogum.</td><td>Eppovum munnaadi row update-ku <b>appuram</b> irukura weights (online rule).</td></tr>
    <tr><td>z = 0-a sollaama output 0-aa eduthukkuradhu</td><td>Model answer-la irundhu vera table, vera final weights.</td><td>Convention sollunga: "z ≥ 0-na o = 1". Naama ellaa idathulayum idhu dhaan.</td></tr>
    <tr><td>e = o − t</td><td>Ovvoru update-um thappaana pakkam; line points-la irundhu odi pogum.</td><td>e = t − o (target − output).</td></tr>
    <tr><td>Bias update marandhuduradhu</td><td>Line origin vazhiyaa dhaan pogum; AND, OR kathukkave mudiyaadhu.</td><td>Ovvoru mistake-layum b ← b + η e.</td></tr>
    <tr><td>"Konjam" errors irukura first epoch-ku appuram nirutthuradhu</td><td>Sila rows innum thappu.</td><td><b>Zero</b> errors epoch-ku appuram mattum nirutthunga.</td></tr>
    <tr><td>Cap illaama <code>while errors &gt; 0:</code></td><td>XOR illa noisy data-la program mudiyave mudiyaadhu.</td><td><code>for epoch in range(max_epochs)</code> use pannunga.</td></tr>
    <tr><td>Python lists-la <code>w = w + eta * e * x</code></td><td>List "+" lists-a join pannum; "*" repeat pannum: thappu illa TypeError.</td><td>Ovvoru wᵢ-ayum update pannunga, illa numpy arrays use pannunga.</td></tr>
    <tr><td>Romba periya raw features (attendance 0–100, hours 0–8)</td><td>Oru feature mattum aalum; innum niraiya epochs.</td><td>Inputs-a similar range-ku scale pannunga (÷ 100, ÷ 10).</td></tr></table>`,
    help: { say: 'Most hand-working mistakes come from using stale weights, the wrong sign of the error, or a silent change of the z = 0 convention. Most code mistakes come from lists instead of arrays and a loop with no epoch limit.',
      steps: [['Row (1, 0) of AND epoch 2: the current weights are w = (1, 0), b = −2; the stale start-of-epoch weights are w = (1, 1), b = 0.', R`\text{current: } z = 1 - 2 = -1 \Rightarrow \text{correct};\quad \text{stale: } z = 1 + 0 = 1 \Rightarrow \text{false error}`],['Wrong sign e = o − t on AND epoch 1, row (1,1).', R`e = 0 - 1 = -1 \Rightarrow \mathbf{w} = (-1, -1): \text{ moves away}`], ['Convention "z > 0 → 1" on AND from zero gives a different end.', R`\mathbf{w} = (2, 1),\ b = -2 \text{ (still 6 epochs)}`], ['List trap in Python.', R`[0, 0] + [1, 1] = [0, 0, 1, 1]`]],
      answer: 'Use current weights, e = t − o, state the convention, update the bias, cap the epochs, use numpy for vectors.',
      tg: { say: 'Kaila panra perumbaalum mistakes pazhaya weights, error-oda thappaana sign, illa sollaama maathuna z = 0 convention-la irundhu varum. Code mistakes perumbaalum arrays-ku badhila lists, epoch limit illaadha loop.',
        steps: ['AND epoch 2-oda row (1, 0): ippo irukura weights w = (1, 0), b = −2; pazhaya epoch-start weights w = (1, 1), b = 0.','AND epoch 1, row (1,1)-la thappaana sign e = o − t.', 'Zero-la irundhu AND-ku "z > 0 → 1" convention vera mudivu kudukkum.', 'Python-la list trap.'],
        answer: 'Ippo irukura weights, e = t − o, convention sollunga, bias update, epochs cap, vectors-ku numpy.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace the training loop, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('We run the training loop on the AND gate (η = 1, start at zero). <b>Left:</b> the code, the lit line runs now. <b>Top:</b> the board with the current line and the row being checked. <b>Right:</b> every variable, what it means and how it got its value. Epoch 1 is traced row by row; later epochs are shown at their end. Press <b>Play</b> or <b>Next step</b>.', 'AND gate-la training loop run pannrom (η = 1, zero-la start). <b>Left:</b> code, light aana line ippo run aagudhu. <b>Mela:</b> ippo irukura line, check aagura row-oda board. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. Epoch 1 row by row trace; adutha epochs avanga mudivula kaattapadum. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The code is the pseudocode in Python: the outer loop counts epochs, the inner loop visits the 4 rows, and the four update lines run only when e is not zero. The print at the end of each epoch gives the same numbers as our hand table.',
      symbols: [['<code>w, b</code>', L2s('weights and bias, changed in place', 'weights, bias, adhe idathula maarum'), '[0, 0], 0 at start'], ['<code>net, o, e</code>', L2s('net input, output, error of the current row', 'ippo irukura row-oda net input, output, error'), 'per row'], ['<code>errors</code>', L2s('mistakes in this epoch', 'indha epoch mistakes'), '2, 3, 3, 2, 1, 0']],
      steps: [['Epoch 1 prints.', R`1\ [1, 1]\ 0\ 2`], ['Epoch 2 and 3.', R`2\ [2, 1]\ {-1}\ 3,\quad 3\ [2, 1]\ {-2}\ 3`], ['Epoch 4 and 5.', R`4\ [2, 2]\ {-2}\ 2,\quad 5\ [2, 1]\ {-3}\ 1`], ['Epoch 6: errors = 0, break.', R`6\ [2, 1]\ {-3}\ 0`]],
      answer: 'Six lines are printed; the last is "6 [2, 1] -3 0".',
      tg: { say: 'Code = Python-la pseudocode: outer loop epochs ennum, inner loop 4 rows-a paakkum, naalu update lines e zero illa-na mattum run aagum. Ovvoru epoch mudivula print namma hand table-oda adhe numbers kudukkum.',
        steps: ['Epoch 1 print.', 'Epoch 2, 3.', 'Epoch 4, 5.', 'Epoch 6: errors = 0, break.'],
        answer: 'Aaru lines print aagum; kadaisi "6 [2, 1] -3 0".' } } },
];

/* ---------- Maths lab ---------- */
const ETA_W0 = [0.5, -0.5], ETA_B0 = 0.5;                       // tool 1: a fixed non-zero start, AND gate
const etaRun = eta => trainLog(X4, GATES.AND, ETA_W0, ETA_B0, eta, 3000);
const ETA_SWEEP = Array.from({ length: 200 }, (_, i) => { const eta = (i + 1) / 100, r = etaRun(eta); return { eta, ep: r.ep, upd: r.upd }; });
const etaZone = eta => eta < 0.05 ? 'bad' : eta < 0.2 ? 'mid' : 'ok';
const FN16 = ['FALSE', 'AND', 'x₁ AND NOT x₂', 'x₁', 'NOT x₁ AND x₂', 'x₂', 'XOR', 'OR', 'NOR', 'XNOR', 'NOT x₂', 'x₁ OR NOT x₂', 'NOT x₁', 'NOT x₁ OR x₂', 'NAND', 'TRUE'];
const ALL16 = FN16.map((name, k) => { const Tg = [(k >> 3) & 1, (k >> 2) & 1, (k >> 1) & 1, k & 1], r = trainLog(X4, Tg, [0, 0], 0, 1, 50); return { k, name, Tg, r }; });
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const marginOf = (pts, w, b) => { const n = Math.hypot(w[0], w[1]); return n ? Math.min(...pts.map(p => (p[2] ? 1 : -1) * (w[0] * p[0] + w[1] * p[1] + b) / n)) : -Infinity; };
const mZone = g => g <= 1e-9 ? 'bad' : g < 0.2 ? 'mid' : 'ok';
const readN = s => { s = String(s).trim(); return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN; };

const MATHLAB = [
  { t: 'Learning rate η: epochs to converge', tag: 'Choosing η',
    intro: { word: 'Learning rate η (eta)', plain: 'η is the size of each correction. A tiny η makes very small corrections, so when the starting weights are wrong it needs many epochs to undo them. A bigger η makes bold corrections and forgets the bad start quickly.',
      maths: `${T(R`\Delta\mathbf{w} = \eta\,(t - o)\,\mathbf{x}`)}. Starting from ${T(R`\mathbf{w}_0 = \mathbf{0}`)}, every weight is a multiple of η, so η does not change the run at all. From a non-zero ${T(R`\mathbf{w}_0`)}, the weights are ${T(R`\mathbf{w}_0 + \eta\,(\text{sum of } e\mathbf{x})`)}: small η keeps ${T(R`\mathbf{w}_0`)} in charge for longer.`,
      ml: 'Every neural-network library has a learning rate. For the perceptron it only matters relative to the starting weights; for gradient descent (Topic 40, Unit V) it decides whether training is slow, good or unstable.',
      eg: 'AND from w = (0.5, −0.5), b = 0.5: η = 0.01 needs 85 epochs, η = 0.1 needs 10, η = 2 needs 6.',
      tg: { plain: 'η = ovvoru correction-oda size. Romba chinna η romba chinna corrections pannum, so starting weights thappaa irundhaa adha sari panna niraiya epochs venum. Periya η dhairiyamaana corrections pannum, thappaana start-a seekiram marandhudum.',
        maths: `${T(R`\Delta\mathbf{w} = \eta\,(t - o)\,\mathbf{x}`)}. ${T(R`\mathbf{w}_0 = \mathbf{0}`)}-la start panna, ovvoru weight-um η-oda multiple, so η run-a maathave maathaadhu. Non-zero ${T(R`\mathbf{w}_0`)}-la irundhu, weights = ${T(R`\mathbf{w}_0 + \eta\,(\text{sum of } e\mathbf{x})`)}: chinna η ${T(R`\mathbf{w}_0`)}-a romba neram control-la vechirukkum.`,
        ml: 'Ovvoru neural-network library-layum learning rate irukku. Perceptron-ku adhu starting weights-oda compare panna mattum mukkiyam; gradient descent-la (Topic 40, Unit V) training slow-aa, nallaa-vaa, unstable-aa nu adhu decide pannum.',
        eg: 'w = (0.5, −0.5), b = 0.5-la irundhu AND: η = 0.01-ku 85 epochs, η = 0.1-ku 10, η = 2-ku 6.' } },
    say: 'Move <b>η</b>. The perceptron learns AND starting from the deliberately bad weights w = (0.5, −0.5), b = 0.5. The graph shows the epochs needed for every η; the table compares a few values. Then take the tour.',
    say_tg: '<b>η</b>-a nagatthunga. Perceptron venumne thappaana weights w = (0.5, −0.5), b = 0.5-la irundhu AND kathukkudhu. Ovvoru η-kkum evlo epochs venum nu graph kaattum; sila values-a table compare pannum. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('η ≥ 0.2: under 10 epochs; the bad start is forgotten fast', 'η ≥ 0.2: 10 epochs-ku kammi; thappaana start seekiram marandhudum')}</span><span class="z-mid">⚠ ${L2('0.05 ≤ η < 0.2: 10 to 20 epochs', '0.05 ≤ η < 0.2: 10 to 20 epochs')}</span><span class="z-bad">❌ ${L2('η < 0.05: more than 20 epochs; tiny steps', 'η < 0.05: 20 epochs-ku mela; romba chinna steps')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when η changes (impact table)', 'η maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: 0, x2: 0.05, color: '#c9403a', label: '❌' }, { x1: 0.05, x2: 0.2, color: '#d97706', label: '⚠' }, { x1: 0.2, x2: 2, color: '#0f766e', label: '✅' }];
      const segs = ETA_SWEEP.slice(1).map((s, i) => ({ x1: ETA_SWEEP[i].eta, y1: ETA_SWEEP[i].ep, x2: s.eta, y2: s.ep, color: '#2e44b8', width: 2 }));
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 2], y: [0, 90], xlabel: 'learning rate η', ylabel: 'epochs to converge', bands: BANDS, segs });
      let eta = 0.1;
      const go = () => {
        const r = etaRun(eta), z = etaZone(eta), first = r.rows.find(x => x.e);
        pl.draw({ segs, points: [{ x: eta, y: r.ep, r: 8, label: `${r.ep} epochs` }], vlines: [{ x: eta, label: `η = ${nf(eta)}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>η = ${nf(eta)}</b>: ${r.ep} epochs, ${r.upd} updates. Each correction is big compared with the starting weights, so the bad start is overwritten in a few mistakes.`, `✅ <b>η = ${nf(eta)}</b>: ${r.ep} epochs, ${r.upd} updates. Starting weights-oda compare panna ovvoru correction-um periyadhu, so thappaana start sila mistakes-laye maarum.`)
          : z === 'mid' ? L2(`⚠ <b>η = ${nf(eta)}</b>: ${r.ep} epochs, ${r.upd} updates. It works, but every step moves the line only a little.`, `⚠ <b>η = ${nf(eta)}</b>: ${r.ep} epochs, ${r.upd} updates. Work aagum, aana ovvoru step-um line-a konjam dhaan nagatthum.`)
          : L2(`❌ <b>η = ${nf(eta)}</b>: ${r.ep} epochs, ${r.upd} updates. The steps are so small that undoing w = (0.5, −0.5), b = 0.5 takes dozens of epochs. (It still converges: the theorem holds for every η &gt; 0.)`, `❌ <b>η = ${nf(eta)}</b>: ${r.ep} epochs, ${r.upd} updates. Steps romba chinnadhu, w = (0.5, −0.5), b = 0.5-a sari panna dozens of epochs aagum. (Innum converge aagum: theorem endha η &gt; 0-kkum unmai.)`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${r.ep} ${L2('epochs', 'epochs')} · ${r.upd} ${L2('updates', 'updates')}</div>${first ? tex(`\\text{first mistake: } \\mathbf{x} = (${first.x.join(', ')}),\\ e = ${first.e}:\\ \\Delta\\mathbf{w} = ${nf(eta)} \\times ${first.e} \\times (${first.x.join(', ')}) = (${nf(eta * first.e * first.x[0])}, ${nf(eta * first.e * first.x[1])})`) : ''}${tex(`\\text{final: } \\mathbf{w} = (${nf(r.w[0])}, ${nf(r.w[1])}),\\ b = ${nf(r.b)}`)}<p class="stepinfo">${L2('Rows in the order (0,0), (0,1), (1,0), (1,1); convention z ≥ 0 → 1.', 'Rows order (0,0), (0,1), (1,0), (1,1); convention z ≥ 0 → 1.')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>η</th><th>${L2('epochs', 'epochs')}</th><th>${L2('updates', 'updates')}</th><th>${L2('final w, b', 'final w, b')}</th><th>zone</th></tr>${[0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2].map(v => { const q = etaRun(v); return `<tr class="${Math.abs(v - eta) < 1e-9 ? 'cur' : ''}"><td>${v}</td><td>${q.ep}</td><td>${q.upd}</td><td>${vec(q.w)}, ${nm(q.b)}</td><td>${ZI[etaZone(v)]}</td></tr>`; }).join('')}<tr class="cur"><td>${nf(eta)}</td><td>${r.ep}</td><td>${r.upd}</td><td>${vec(r.w)}, ${nm(r.b)}</td><td>${ZI[z]}</td></tr></table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'η', min: 0.01, max: 2, step: 0.01, value: eta, fmt: v => nf(v), onInput: v => { eta = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Tiny η = 0.01.</b> Each mistake moves w by only 0.01. The bad start (0.5, −0.5, 0.5) needs 170 such small moves to be undone: 85 epochs.', '<b>1 · Romba chinna η = 0.01.</b> Ovvoru mistake-um w-a 0.01 mattum nagatthum. Thappaana start (0.5, −0.5, 0.5)-a sari panna 170 chinna moves venum: 85 epochs.'), tex: R`\eta = 0.01:\ 85 \text{ epochs},\ 170 \text{ updates}`, draw: { segs, points: [{ x: 0.01, y: 85, label: '85' }] } },
        { t: L2('<b>2 · Roughly 1/η.</b> Doubling η halves the epochs while η is small: the start is "worth" a fixed number of steps of size η.', '<b>2 · Kittatthatta 1/η.</b> η chinnadha irukkum varai, η-a double panna epochs paadhi aagum: start η size steps-la oru fixed ennikkai "madhippu".'), tex: R`0.01 \to 85,\quad 0.02 \to 45,\quad 0.05 \to 20,\quad 0.1 \to 10`, draw: { segs, points: [{ x: 0.02, y: 45, label: '45' }, { x: 0.05, y: 20, label: '20' }, { x: 0.1, y: 10, label: '10' }] } },
        { t: L2('<b>3 · Large η.</b> Above about 0.2 the start no longer matters and the curve flattens at 6 to 9 epochs. It is not exactly monotone: the path depends on which rows happen to be wrong.', '<b>3 · Periya η.</b> Kittatthatta 0.2-ku mela start mukkiyam illa, curve 6 to 9 epochs-la flat aagum. Sariyaa monotone illa: endha rows thappaa varudho adha poruthu path maarum.'), tex: R`0.5 \to 7,\quad 1 \to 9,\quad 2 \to 6`, draw: { segs, points: [{ x: 0.5, y: 7, label: '7' }, { x: 1, y: 9, label: '9' }, { x: 2, y: 6, label: '6' }] } },
        { t: L2('<b>4 · From zero η does not matter.</b> If w₀ = 0, b₀ = 0, every run is the η = 1 run scaled by η: always 6 epochs for AND.', '<b>4 · Zero-la irundhu η mukkiyam illa.</b> w₀ = 0, b₀ = 0-na, ovvoru run-um η = 1 run-a η-aal scale pannadhu: AND-ku eppovum 6 epochs.'), tex: R`\mathbf{w}_0 = \mathbf{0} \Rightarrow \mathbf{w}_k(\eta) = \eta\,\mathbf{w}_k(1)`, draw: { segs, hlines: [{ y: 6, label: '6 epochs from zero' }] } },
      ], { title: L2('How η works on this graph', 'η indha graph-la epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Watch it learn, one row at a time', tag: 'Training animation',
    intro: { word: 'Online training', plain: 'The perceptron looks at one row, maybe corrects itself, then looks at the next row with the corrected weights. You can step through every row and watch the line jump.',
      maths: `For each row: ${T(R`z = \mathbf{w}\cdot\mathbf{x} + b,\ o = [z \ge 0],\ e = t - o,\ \mathbf{w} \mathrel{+}= \eta e\mathbf{x},\ b \mathrel{+}= \eta e`)}.`,
      ml: 'Online (stochastic) learning is how most neural networks are trained: small corrections after each example or each small batch.',
      eg: 'AND: 24 rows (6 epochs), 11 jumps. XOR: the line never stops jumping.',
      tg: { plain: 'Perceptron oru row paakkum, thevai-na thannai correct pannum, appuram correct aana weights-oda adutha row paakkum. Ovvoru row-ayum step panni line jump aagaradha paakkalaam.',
        maths: `Ovvoru row-kkum: ${T(R`z = \mathbf{w}\cdot\mathbf{x} + b,\ o = [z \ge 0],\ e = t - o,\ \mathbf{w} \mathrel{+}= \eta e\mathbf{x},\ b \mathrel{+}= \eta e`)}.`,
        ml: 'Perumbaalum neural networks ippadi dhaan train aagudhu: ovvoru example illa chinna batch-ku appuram chinna corrections.',
        eg: 'AND: 24 rows (6 epochs), 11 jumps. XOR: line jump panradha nirutthave nirutthaadhu.' } },
    say: 'Pick a gate, then press <b>Next row</b> (or <b>Finish epoch</b>, <b>Run to the end</b>). The board shows the line after the row; the dashed line is the line before it. The working shows the exam steps for that row; the table lists every finished epoch.',
    say_tg: 'Oru gate choose pannunga, appuram <b>Next row</b> (illa <b>Finish epoch</b>, <b>Run to the end</b>) press pannunga. Row-ku appuram irukura line-a board kaattum; dashed line = munnaadi irundha line. Andha row-ku exam steps-a working kaattum; mudinja ovvoru epoch-um table-la.',
    widget(el){
      const G = ['AND', 'OR', 'NAND', 'XOR'];
      el.innerHTML = `<div class="actl">${G.map(g => `<button class="btn" data-g="${g}">${g}</button>`).join('')}</div><div class="sl"></div><div class="mlgrid"><div><div class="bd"></div><div class="zlegend"><span class="z-ok">✅ ${L2('converged: an epoch with no error', 'converge: error illaadha epoch')}</span><span class="z-mid">⚠ ${L2('still learning', 'innum kathukkudhu')}</span><span class="z-bad">❌ ${L2('12 epochs and still wrong: cycling (not separable)', '12 epochs, innum thappu: suthudhu (separable illa)')}</span></div></div><div><div class="actl"><button class="btn pri" data-a="row">${L2('Next row ▶', 'Next row ▶')}</button><button class="btn" data-a="ep">${L2('Finish epoch ⏭', 'Finish epoch ⏭')}</button><button class="btn" data-a="end">${L2('Run to the end ⏩', 'Run to the end ⏩')}</button><button class="btn ghost" data-a="reset">${L2('↺ Reset', '↺ Reset')}</button></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Finished epochs (impact table)', 'Mudinja epochs (impact table)')}</div><div class="imp"></div>`;
      let g = 'AND', eta = 1, run = null, k = -1;
      const rebuild = () => { run = trainLog(X4, GATES[g], [0, 0], 0, eta, 12); k = -1; };
      const go = () => {
        const r = k >= 0 ? run.rows[k] : null, w = r ? r.nw : [0, 0], b = r ? r.nb : 0;
        const done = k >= run.rows.length - 1, z = done ? (run.conv ? 'ok' : 'bad') : 'mid';
        el.querySelector('.bd').innerHTML = board({ pts: gatePts(g), w, b, hi: r ? r.i : -1, old: r && r.e ? { w: r.w, b: r.b } : null, arrow: true }) + KEY();
        const finished = run.epochs.filter(e => r && (e.ep < r.ep || (e.ep === r.ep && r.i === 3)));
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>${g} learnt</b> in ${run.ep} epochs with ${run.upd} updates: w = ${vec(run.w)}, b = ${nm(run.b)}.`, `✅ <b>${g} kathukkiduchu</b>: ${run.ep} epochs, ${run.upd} updates: w = ${vec(run.w)}, b = ${nm(run.b)}.`) : z === 'bad' ? L2(`❌ <b>${g}</b>: 12 epochs and every epoch still has errors. The weights keep returning to the same values: no line can separate ${g}.`, `❌ <b>${g}</b>: 12 epochs, ovvoru epoch-layum innum errors. Weights adhe values-ku thirumbi varudhu: endha line-um ${g}-a pirikkaadhu.`) : L2(`⚠ <b>${g}</b>, η = ${nf(eta)}: row ${k + 1} of ${run.rows.length} shown. Keep going.`, `⚠ <b>${g}</b>, η = ${nf(eta)}: ${run.rows.length}-la row ${k + 1} kaattirukku. Thodarunga.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = r ? `<div class="mlbig">${L2('Epoch', 'Epoch')} ${r.ep}, ${L2('row', 'row')} (${r.x.join(', ')}), t = ${r.t}</div>${tex(`z = ${tp(r.w[0])}(${r.x[0]}) + ${tp(r.w[1])}(${r.x[1]}) + ${tp(r.b)} = ${nf(r.net)}`)}${tex(`o = ${r.o},\\quad e = t - o = ${r.t} - ${r.o} = ${r.e}`)}${r.e ? tex(`\\mathbf{w} = (${nf(r.w[0])} + ${tp(eta * r.e * r.x[0])},\\ ${nf(r.w[1])} + ${tp(eta * r.e * r.x[1])}) = (${nf(r.nw[0])}, ${nf(r.nw[1])}),\\ b = ${nf(r.b)} + ${tp(eta * r.e)} = ${nf(r.nb)}`) : `<p>${L2('Correct: no change.', 'Correct: maatram illa.')}</p>`}` : `<p class="stepinfo">${L2('Start: w = (0, 0), b = 0. Every z is 0, so every point is predicted 1. Press Next row.', 'Start: w = (0, 0), b = 0. Ovvoru z-um 0, so ovvoru point-um 1 nu predict. Next row press pannunga.')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('epoch', 'epoch')}</th><th>${L2('errors', 'errors')}</th><th>${L2('w at the end', 'mudivula w')}</th><th>b</th><th>zone</th></tr>${finished.map(e => `<tr class="${r && e.ep === r.ep ? 'cur' : ''}"><td>${e.ep}</td><td>${e.errs}</td><td>${vec(e.w)}</td><td>${nm(e.b)}</td><td>${e.errs ? (run.conv ? '⚠' : '❌') : '✅'}</td></tr>`).join('') || `<tr><td colspan="5">${L2('No epoch finished yet.', 'Innum endha epoch-um mudiyala.')}</td></tr>`}</table>`;
      };
      el.querySelectorAll('[data-g]').forEach(bt => { bt.onclick = () => { g = bt.dataset.g; rebuild(); go(); }; });
      el.querySelector('[data-a="row"]').onclick = () => { if (k < run.rows.length - 1) k++; go(); };
      el.querySelector('[data-a="ep"]').onclick = () => { if (k < run.rows.length - 1){ k++; while (k < run.rows.length - 1 && run.rows[k].i !== 3) k++; } go(); };
      el.querySelector('[data-a="end"]').onclick = () => { k = run.rows.length - 1; go(); };
      el.querySelector('[data-a="reset"]').onclick = () => { k = -1; go(); };
      MK.slider(el.querySelector('.sl'), { label: 'η (start at zero)', min: 0.1, max: 2, step: 0.1, value: eta, fmt: v => nf(v), onInput: v => { eta = v; rebuild(); go(); } });
      rebuild(); go();
    } },

  { t: 'Dataset picker: is it linearly separable?', tag: 'Separability',
    intro: { word: 'Linear separability test', plain: 'Choose the target for each of the four corners. If one straight line can split the 1s from the 0s, the perceptron will find it; if not, it will go round and round for ever.',
      maths: `Separable ⇔ ${T(R`\exists\,\mathbf{w}, b:\ (\mathbf{w}\cdot\mathbf{x}_i + b \ge 0 \iff t_i = 1)`)} for all rows. By the convergence theorem, a separable set is learnt in at most ${T(R`(R/\gamma)^2`)} updates.`,
      ml: 'Before choosing a linear model it helps to know whether the classes can be split by a line. If not, add features (x₁x₂ makes XOR separable) or use a hidden layer.',
      eg: '14 of the 16 two-input Boolean functions are separable; XOR and XNOR are not.',
      tg: { plain: 'Naalu corners ovvonnukkum target choose pannunga. Oru straight line 1-ayum 0-vaiyum pirikka mudinjaa perceptron adha kandupidikkum; illa-na adhu eppovum suthikitte irukkum.',
        maths: `Separable ⇔ ella rows-kkum ${T(R`\exists\,\mathbf{w}, b:\ (\mathbf{w}\cdot\mathbf{x}_i + b \ge 0 \iff t_i = 1)`)}. Convergence theorem-padi, separable set maximum ${T(R`(R/\gamma)^2`)} updates-la kathukkapadum.`,
        ml: 'Linear model choose panradhukku munnaadi classes-a oru line-aal pirikka mudiyumaa nu therinjukkradhu nalladhu. Mudiyaadhu-na features serunga (x₁x₂ XOR-a separable aakkum) illa hidden layer use pannunga.',
        eg: '16 two-input Boolean functions-la 14 separable; XOR, XNOR illa.' } },
    say: 'Press a preset or tick the corners that should be 1 (custom). The perceptron (η = 1, from zero, at most 50 epochs) runs at once. The verdict says whether the set is separable; the table lists all 16 possible datasets.',
    say_tg: 'Oru preset press pannunga illa 1 aaga vendiya corners-a tick pannunga (custom). Perceptron (η = 1, zero-la irundhu, maximum 50 epochs) udane run aagum. Set separable-aa nu verdict sollum; 16 possible datasets-um table-la.',
    widget(el){
      const PRE = { AND: 1, OR: 7, NAND: 14, NOR: 8, XOR: 6, XNOR: 9 };
      el.innerHTML = `<div class="actl">${Object.keys(PRE).map(p => `<button class="btn" data-p="${p}">${p}</button>`).join('')}</div><div class="calcin">${X4.map((x, i) => `<label><span>t(${x.join(', ')}) = 1</span><input type="checkbox" data-c="${i}"${GATES.AND[i] ? ' checked' : ''}></label>`).join('')}</div><div class="mlgrid"><div><div class="bd"></div><div class="zlegend"><span class="z-ok">✅ ${L2('separable: a line exists and the perceptron converged', 'separable: line irukku, perceptron converge aachu')}</span><span class="z-mid">⚠ ${L2('all one class: separable, but there is nothing to separate', 'ellaam ore class: separable, aana pirikka onnum illa')}</span><span class="z-bad">❌ ${L2('not separable: 50 epochs and still cycling', 'separable illa: 50 epochs, innum suthudhu')}</span></div></div><div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('All 16 datasets on the four corners (impact table)', 'Naalu corners-la 16 datasets-um (impact table)')}</div><div class="imp"></div>`;
      const boxes = [...el.querySelectorAll('input[type=checkbox]')];
      const go = () => {
        const Tg = boxes.map(b => b.checked ? 1 : 0), k = Tg[0] * 8 + Tg[1] * 4 + Tg[2] * 2 + Tg[3], F = ALL16[k], r = F.r;
        const ones = Tg.reduce((a, b) => a + b, 0), z = !r.conv ? 'bad' : (ones === 0 || ones === 4) ? 'mid' : 'ok';
        el.querySelector('.bd').innerHTML = board({ pts: X4.map((x, i) => [x[0], x[1], Tg[i]]), w: r.w, b: r.b, arrow: r.conv }) + KEY();
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>${F.name}</b> is linearly separable. The perceptron converged in ${r.ep} epochs (${r.upd} updates): w = ${vec(r.w)}, b = ${nm(r.b)}.`, `✅ <b>${F.name}</b> linearly separable. Perceptron ${r.ep} epochs-la (${r.upd} updates) converge aachu: w = ${vec(r.w)}, b = ${nm(r.b)}.`) : z === 'mid' ? L2(`⚠ <b>${F.name}</b>: every corner has the same target. Any line outside the square works (here w = ${vec(r.w)}, b = ${nm(r.b)}); there is no real boundary to learn.`, `⚠ <b>${F.name}</b>: ovvoru corner-kkum ore target. Square-ku veliya endha line-um podhum (inga w = ${vec(r.w)}, b = ${nm(r.b)}); kathukka unmaiyaana boundary illa.`) : L2(`❌ <b>${F.name}</b> is not linearly separable: the two 1-corners lie on one diagonal and the two 0-corners on the other. After 50 epochs the perceptron still makes ${r.epochs[r.epochs.length - 1].errs} errors per epoch.`, `❌ <b>${F.name}</b> linearly separable illa: rendu 1-corners oru diagonal-la, rendu 0-corners innoru diagonal-la. 50 epochs-ku appuram-um perceptron epoch-ku ${r.epochs[r.epochs.length - 1].errs} errors pannudhu.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">t = (${Tg.join(', ')})</div>${r.conv ? tex(`z = ${nf(r.w[0])}x_1 + ${tp(r.w[1])}x_2 + ${tp(r.b)}:\\ ${X4.map(x => nf(r.w[0] * x[0] + r.w[1] * x[1] + r.b)).join(',\\ ')}`) : tex(`\\text{errors per epoch: } ${r.epochs.slice(0, 6).map(e => e.errs).join(', ')}, \\dots`)}<p class="stepinfo">${L2('Rows (0,0), (0,1), (1,0), (1,1). Convention z ≥ 0 → 1.', 'Rows (0,0), (0,1), (1,0), (1,1). Convention z ≥ 0 → 1.')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('function', 'function')}</th><th>t</th><th>${L2('separable?', 'separable?')}</th><th>${L2('epochs', 'epochs')}</th><th>w, b</th><th>zone</th></tr>${ALL16.map(f => { const o = f.Tg.reduce((a, b) => a + b, 0), zz = !f.r.conv ? 'bad' : (o === 0 || o === 4) ? 'mid' : 'ok'; return `<tr class="${f.k === k ? 'cur' : ''}"><td>${f.name}</td><td>${f.Tg.join('')}</td><td>${f.r.conv ? L2('yes', 'aamaa') : L2('no', 'illa')}</td><td>${f.r.conv ? f.r.ep : '∞'}</td><td>${f.r.conv ? `${vec(f.r.w)}, ${nm(f.r.b)}` : '—'}</td><td>${ZI[zz]}</td></tr>`; }).join('')}</table>`;
      };
      boxes.forEach(b => { b.onchange = go; });
      el.querySelectorAll('[data-p]').forEach(bt => { bt.onclick = () => { const k = PRE[bt.dataset.p]; boxes.forEach((b, i) => { b.checked = !!ALL16[k].Tg[i]; }); go(); }; });
      go();
    } },

  { t: 'Margin explorer', tag: 'Margin γ',
    intro: { word: 'Margin', plain: 'The margin of a line is the distance from the line to the closest correctly placed point. A line that just touches a point has margin 0; a line through the middle of the gap has the biggest margin.',
      maths: `With a unit normal ${T(R`\mathbf{w} = (\cos\theta, \sin\theta)`)} and offset ${T('c')}, the signed distance of a point is ${T(R`z = \mathbf{w}\cdot\mathbf{x} + c`)}, and ${T(R`\gamma = \min_i\, y_i z_i`)} with ${T(R`y_i = 2t_i - 1`)}. ${T(R`\gamma > 0`)} ⇔ the line separates the data.`,
      ml: 'The convergence bound (R/γ)² gets smaller as γ grows: wide gaps are learnt quickly. The perceptron stops at any separating line (often γ ≈ 0); support vector machines choose the line with the largest margin.',
      eg: 'AND: the learnt line 2x₁ + x₂ = 3 has margin 0 (it touches (1, 1)); the best line x₁ + x₂ = 1.5 has margin 0.354.',
      tg: { plain: 'Oru line-oda margin = line-la irundhu pakkathula irukura correct-aa irukura point-ku dhooram. Oru point-a thottu pogura line-ku margin 0; gap-oda naduvula pogura line-ku periya margin.',
        maths: `Unit normal ${T(R`\mathbf{w} = (\cos\theta, \sin\theta)`)}, offset ${T('c')}-oda, oru point-oda signed distance ${T(R`z = \mathbf{w}\cdot\mathbf{x} + c`)}, ${T(R`\gamma = \min_i\, y_i z_i`)}, ${T(R`y_i = 2t_i - 1`)}. ${T(R`\gamma > 0`)} ⇔ line data-va pirikkudhu.`,
        ml: 'γ periyadhaaga convergence bound (R/γ)² chinnadhaagum: agalamaana gaps seekiram kathukkapadum. Perceptron endha separating line-layum nikkum (perumbaalum γ ≈ 0); support vector machines periya margin line-a choose pannum.',
        eg: 'AND: kathukitta line 2x₁ + x₂ = 3-ku margin 0 ((1, 1)-a thodudhu); best line x₁ + x₂ = 1.5-ku margin 0.354.' } },
    say: 'Pick AND or OR, then turn the line with <b>θ</b> and slide it with <b>c</b>. The graph shows the margin γ for every c at the current angle, with zones; the board shows the line. The table compares famous lines.',
    say_tg: 'AND illa OR choose pannunga, appuram <b>θ</b>-vaal line-a thiruppunga, <b>c</b>-vaal nagatthunga. Ippo irukura angle-la ovvoru c-kkum margin γ-a zones-oda graph kaattum; board line-a kaattum. Famous lines-a table compare pannum.',
    widget(el){
      el.innerHTML = `<div class="actl"><button class="btn" data-d="AND">AND</button><button class="btn" data-d="OR">OR</button></div><div class="sl"></div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('γ ≥ 0.2: a wide, safe gap', 'γ ≥ 0.2: agalamaana, safe gap')}</span><span class="z-mid">⚠ ${L2('0 < γ < 0.2: separates, but close to a point', '0 < γ < 0.2: pirikkudhu, aana oru point-ku pakkathula')}</span><span class="z-bad">❌ ${L2('γ ≤ 0: a point is on the line or on the wrong side', 'γ ≤ 0: oru point line mela illa thappaana pakkam')}</span></div></div><div><div class="bd"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Margins of some lines (impact table)', 'Sila lines-oda margins (impact table)')}</div><div class="imp"></div>`;
      let d = 'AND', th = 45, c = -1.06;
      const pts = () => gatePts(d);
      const gam = (thd, cc) => { const a = thd * Math.PI / 180; return marginOf(pts(), [Math.cos(a), Math.sin(a)], cc); };
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-2, 1], y: [-1.2, 0.6], xlabel: 'offset c', ylabel: 'margin γ', hbands: [{ y1: -1.2, y2: 0, color: '#c9403a', label: '❌' }, { y1: 0, y2: 0.2, color: '#d97706', label: '⚠' }, { y1: 0.2, y2: 0.6, color: '#0f766e', label: '✅' }] });
      const FAMOUS = [['AND learnt: 2x₁ + x₂ = 3', 'AND', [2, 1], -3], ['AND best: x₁ + x₂ = 1.5', 'AND', [1, 1], -1.5], ['OR learnt: x₁ + x₂ = 1', 'OR', [1, 1], -1], ['OR best: x₁ + x₂ = 0.5', 'OR', [1, 1], -0.5]];
      const go = () => {
        const a = th * Math.PI / 180, w = [Math.cos(a), Math.sin(a)], g = gam(th, c), z = mZone(g);
        pl.draw({ fns: [{ f: cc => gam(th, cc), color: '#2e44b8', width: 3 }], points: [{ x: c, y: Math.max(-1.2, g), r: 8, label: `γ = ${nf(g)}` }], vlines: [{ x: c, label: `c = ${nf(c)}` }] });
        el.querySelector('.bd').innerHTML = board({ pts: pts(), w, b: c, arrow: true, W: 230, H: 230 });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ <b>γ = ${nf(g)}</b>: every point is at least ${nf(g)} away on its correct side. A wide gap: new points near the training points are classified safely.`, `✅ <b>γ = ${nf(g)}</b>: ovvoru point-um adhoda correct pakkam kammiyaa ${nf(g)} dhooram. Agalamaana gap: training points pakkathula vara pudhu points safe-aa classify aagum.`) : z === 'mid' ? L2(`⚠ <b>γ = ${nf(g)}</b>: the line separates ${d}, but it almost touches a point. A small change in the data could make it wrong.`, `⚠ <b>γ = ${nf(g)}</b>: line ${d}-a pirikkudhu, aana oru point-a kittatthatta thodudhu. Data-la chinna maatram vandhaa thappaagalaam.`) : L2(`❌ <b>γ = ${nf(g)}</b>: at least one point is on the line or on the wrong side. This line does not separate ${d} with a positive margin.`, `❌ <b>γ = ${nf(g)}</b>: kammiyaa oru point line mela illa thappaana pakkam. Indha line ${d}-a positive margin-oda pirikkala.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `${tex(`\\mathbf{w} = (\\cos ${th}^\\circ, \\sin ${th}^\\circ) = (${nf(w[0])}, ${nf(w[1])}),\\ c = ${nf(c)}`)}${tex(`y_i z_i = ${pts().map(p => nf((p[2] ? 1 : -1) * (w[0] * p[0] + w[1] * p[1] + c))).join(',\\ ')}`)}${tex(`\\gamma = \\min = ${nf(g)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('line', 'line')}</th><th>${L2('data', 'data')}</th><th>γ</th><th>zone</th></tr>${FAMOUS.map(([name, dd, ww, bb]) => { const gg = marginOf(gatePts(dd), ww, bb); return `<tr class="${dd === d ? '' : 'stepinfo'}"><td>${name}</td><td>${dd}</td><td>${nf(gg)}</td><td>${ZI[mZone(gg)]}</td></tr>`; }).join('')}<tr class="cur"><td>θ = ${th}°, c = ${nf(c)}</td><td>${d}</td><td>${nf(g)}</td><td>${ZI[z]}</td></tr></table>`;
      };
      el.querySelectorAll('[data-d]').forEach(bt => { bt.onclick = () => { d = bt.dataset.d; go(); }; });
      MK.slider(el.querySelector('.sl'), { label: 'θ (degrees)', min: 0, max: 180, step: 1, value: th, fmt: v => v + '°', onInput: v => { th = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'offset c', min: -2, max: 1, step: 0.01, value: c, fmt: v => nf(v), onInput: v => { c = v; go(); } });
      go();
    } },

  { t: 'Solve it by hand: one update', tag: 'By-hand calculator',
    intro: { word: 'One perceptron update', plain: 'Type one training row (x₁, x₂, t), the current weights (w₁, w₂, b) and η. The calculator writes every step you must show in the exam.',
      maths: `${T(R`z = w_1x_1 + w_2x_2 + b,\ o = [z \ge 0],\ e = t - o,\ w_i' = w_i + \eta e x_i,\ b' = b + \eta e`)}; check ${T(R`z' = z + \eta e(\lVert\mathbf{x}\rVert^2 + 1)`)}.`,
      ml: 'This is one step of the training loop; a full training run is just this step repeated row after row.',
      eg: 'x = (1, 0), t = 0, w = (0.2, 0.4), b = 0.1, η = 0.5 → z = 0.3, o = 1, e = −1 → w = (−0.3, 0.4), b = −0.4, z′ = −0.7.',
      tg: { plain: 'Oru training row (x₁, x₂, t), ippo irukura weights (w₁, w₂, b), η type pannunga. Exam-la kaatta vendiya ovvoru step-ayum calculator ezhudhum.',
        maths: `${T(R`z = w_1x_1 + w_2x_2 + b,\ o = [z \ge 0],\ e = t - o,\ w_i' = w_i + \eta e x_i,\ b' = b + \eta e`)}; check ${T(R`z' = z + \eta e(\lVert\mathbf{x}\rVert^2 + 1)`)}.`,
        ml: 'Idhu training loop-oda oru step; full training run = indha step-a row after row repeat panradhu.',
        eg: 'x = (1, 0), t = 0, w = (0.2, 0.4), b = 0.1, η = 0.5 → z = 0.3, o = 1, e = −1 → w = (−0.3, 0.4), b = −0.4, z′ = −0.7.' } },
    say: 'Type your numbers (t must be 0 or 1). Every step is written out with the formula; the verdict says whether the row was a mistake, and the table shows what other learning rates would have done with the same row.',
    say_tg: 'Unga numbers type pannunga (t 0 illa 1 aaga irukkanum). Ovvoru step-um formula-oda ezhudhapadum; row mistake-aa nu verdict sollum; adhe row-oda vera learning rates enna pannirukkum nu table kaattum.',
    widget(el){
      const F = [['x1', 'x₁', '1'], ['x2', 'x₂', '0'], ['t', 't (0 or 1)', '0'], ['w1', 'w₁', '0.2'], ['w2', 'w₂', '0.4'], ['b', 'b', '0.1'], ['eta', 'η', '0.5']];
      el.innerHTML = `<div class="calcin">${F.map(([k, lab, v]) => `<label><span>${lab}</span><input data-k="${k}" value="${v}" inputmode="decimal"></label>`).join('')}</div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('correct, clearly on its side: no update', 'correct, theliva adhoda pakkam: update illa')}</span><span class="z-mid">⚠ ${L2('correct only because z = 0 counts as 1 (on the line)', 'z = 0 1-aa count aagradhaala mattum correct (line mela)')}</span><span class="z-bad">❌ ${L2('mistake: the weights are updated', 'mistake: weights update aagum')}</span></div><div class="outlab">${L2('The same row with other learning rates (impact table)', 'Adhe row vera learning rates-oda (impact table)')}</div><div class="imp"></div>`;
      const inp = {}; F.forEach(([k]) => { inp[k] = el.querySelector(`input[data-k="${k}"]`); });
      const go = () => {
        const v = {}; F.forEach(([k]) => { v[k] = readN(inp[k].value); });
        const bad = F.filter(([k]) => !Number.isFinite(v[k])).map(f => f[1]);
        if (bad.length || (v.t !== 0 && v.t !== 1) || !(v.eta > 0)){
          el.querySelector('.zv').innerHTML = `<div class="zverdict z-mid">⚠ ${L2(`Please type numbers in every box${bad.length ? ' (check: ' + bad.join(', ') + ')' : ''}; t must be 0 or 1 and η must be positive.`, `Ovvoru box-layum number type pannunga${bad.length ? ' (check: ' + bad.join(', ') + ')' : ''}; t 0 illa 1, η positive-aa irukkanum.`)}</div>`;
          el.querySelector('.mlwork').innerHTML = ''; el.querySelector('.imp').innerHTML = ''; return;
        }
        const z = tieZ(v.w1 * v.x1 + v.w2 * v.x2 + v.b), o = z >= 0 ? 1 : 0, e = v.t - o;
        const nw1 = tieZ(v.w1 + v.eta * e * v.x1), nw2 = tieZ(v.w2 + v.eta * e * v.x2), nb = tieZ(v.b + v.eta * e), z2 = tieZ(nw1 * v.x1 + nw2 * v.x2 + nb), sq = tieZ(v.x1 * v.x1 + v.x2 * v.x2);
        const zone = e ? 'bad' : z === 0 ? 'mid' : 'ok';
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zone}">${zone === 'bad' ? L2(`❌ <b>Mistake</b>: the perceptron said ${o}, the target is ${v.t}. e = ${e}, so the weights move ${e > 0 ? 'towards' : 'away from'} x. After the update z on this row is ${nf(z2)} (${stepF(z2) === v.t ? 'now correct' : 'still wrong: it will be corrected again in a later epoch'}).`, `❌ <b>Mistake</b>: perceptron ${o} sonnadhu, target ${v.t}. e = ${e}, so weights x ${e > 0 ? 'pakkam' : '-la irundhu vilagi'} nagarum. Update-ku appuram indha row-la z = ${nf(z2)} (${stepF(z2) === v.t ? 'ippo correct' : 'innum thappu: adutha epoch-la thirumba correct aagum'}).`) : zone === 'mid' ? L2('⚠ <b>Correct, but only just</b>: z = 0 is on the line, and our convention counts it as 1. With the convention "z &gt; 0 → 1" this row would be a mistake.', '⚠ <b>Correct, aana konjam dhaan</b>: z = 0 line mela irukku, namma convention adha 1-aa count pannum. "z &gt; 0 → 1" convention-la indha row mistake.') : L2(`✅ <b>Correct</b>: z = ${nf(z)} is clearly on the ${o ? 'output-1' : 'output-0'} side. e = 0, nothing changes.`, `✅ <b>Correct</b>: z = ${nf(z)} theliva ${o ? 'output-1' : 'output-0'} pakkam. e = 0, edhuvum maaradhu.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<ol class="pts"><li>${L2('Net input', 'Net input')}: ${tex(`z = ${tp(v.w1)}(${nf(v.x1)}) + ${tp(v.w2)}(${nf(v.x2)}) + ${tp(v.b)} = ${nf(z)}`)}</li><li>${L2('Step output', 'Step output')}: ${tex(`z ${z >= 0 ? '\\ge' : '<'} 0 \\Rightarrow o = ${o}`)}</li><li>${L2('Error', 'Error')}: ${tex(`e = t - o = ${nf(v.t)} - ${o} = ${e}`)}</li><li>${L2('Weights', 'Weights')}: ${tex(`w_1 = ${nf(v.w1)} + ${tp(v.eta)}(${e})(${nf(v.x1)}) = ${nf(nw1)},\\quad w_2 = ${nf(v.w2)} + ${tp(v.eta)}(${e})(${nf(v.x2)}) = ${nf(nw2)}`)}</li><li>${L2('Bias', 'Bias')}: ${tex(`b = ${nf(v.b)} + ${tp(v.eta)}(${e}) = ${nf(nb)}`)}</li><li>${L2('Check on the same row', 'Adhe row-la check')}: ${tex(`z' = ${nf(z)} + ${tp(v.eta)}(${e})(${nf(sq)} + 1) = ${nf(z2)}`)}</li></ol>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>η</th><th>${L2('new w₁, w₂, b', 'pudhu w₁, w₂, b')}</th><th>z′</th><th>${L2('row fixed?', 'row fix aachaa?')}</th><th>zone</th></tr>${[0.1, 0.25, 0.5, 1, 2].concat([v.eta]).map((q, j) => { const a1 = tieZ(v.w1 + q * e * v.x1), a2 = tieZ(v.w2 + q * e * v.x2), ab = tieZ(v.b + q * e), zz = tieZ(a1 * v.x1 + a2 * v.x2 + ab), ok = stepF(zz) === v.t; return `<tr class="${j === 5 ? 'cur' : ''}"><td>${nf(q)}</td><td>${nm(a1)}, ${nm(a2)}, ${nm(ab)}</td><td>${nm(zz)}</td><td>${e ? (ok ? L2('yes', 'aamaa') : L2('not yet', 'innum illa')) : L2('no update needed', 'update venaam')}</td><td>${e ? (ok ? '✅' : '⚠') : ZI[zone]}</td></tr>`; }).join('')}</table>`;
      };
      F.forEach(([k]) => { inp[k].oninput = go; });
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const STU_IN = `8
1 50 0
2 60 0
1 80 0
3 40 0
4 90 1
5 70 1
3 95 1
6 80 1
3 75`;
const EXAMPLES = [
  { t: 'From scratch: train AND and print every row', kind: 'Data written in the code',
    say: 'The four AND rows are <b>written into the code</b>. The loop is exactly the hand method: for each row compute <code>net</code>, <code>o</code>, <code>e</code>, update if <code>e != 0</code>, and print one line per row. Compare the printed table with the two worked-example slides: every number is the same. Press <b>Trace step by step</b> to watch <code>w</code> and <code>b</code> change.',
    say_tg: 'Naalu AND rows <b>code-laye ezhudhirukku</b>. Loop sariyaa kaila panra method: ovvoru row-kkum <code>net</code>, <code>o</code>, <code>e</code> kandupidi, <code>e != 0</code>-na update, row-ku oru line print. Print aana table-a rendu worked-example slides-oda compare pannunga: ovvoru number-um same. <b>Trace step by step</b> press panni <code>w</code>, <code>b</code> maaradha paarunga.',
    code: `X = [(0, 0), (0, 1), (1, 0), (1, 1)]
T = [0, 0, 0, 1]          # AND gate
w = [0, 0]
b = 0
eta = 1

print("ep x1 x2  t net  o  e | w1 w2  b")
for epoch in range(1, 11):
    errors = 0
    for (x1, x2), t in zip(X, T):
        net = w[0] * x1 + w[1] * x2 + b
        o = 1 if net >= 0 else 0      # step: z >= 0 gives 1
        e = t - o
        if e != 0:
            w[0] = w[0] + eta * e * x1
            w[1] = w[1] + eta * e * x2
            b = b + eta * e
            errors = errors + 1
        print(f"{epoch:2d} {x1:2d} {x2:2d} {t:2d} {net:3d} {o:2d} {e:2d} | {w[0]:2d} {w[1]:2d} {b:2d}")
    print("epoch", epoch, "errors:", errors)
    if errors == 0:
        break
print("final w =", w, "b =", b)`,
    vars: [['X, T', 'the four AND rows and their targets', 'written in the code', 'the AND truth table'], ['w, b', 'weights and bias, changed after each mistake', 'start [0, 0] and 0', 'w, b'], ['net', 'net input of the current row', '<code>w[0]*x1 + w[1]*x2 + b</code>', 'z'], ['o', 'output of the step function', '1 if net ≥ 0 else 0', 'o'], ['e', 'error of the current row', '<code>t - o</code>', 'e = t − o'], ['errors', 'number of mistakes in this epoch', '+1 for every row with e ≠ 0', '2, 3, 3, 2, 1, 0']],
    vars_tg: [['naalu AND rows, avanga targets', 'code-la ezhudhirukku'], ['weights, bias, ovvoru mistake-kkum appuram maarum', 'start [0, 0], 0'], ['ippo irukura row-oda net input', '<code>w[0]*x1 + w[1]*x2 + b</code>'], ['step function output', 'net ≥ 0-na 1 illa-na 0'], ['ippo irukura row-oda error', '<code>t - o</code>'], ['indha epoch-la mistakes ennikkai', 'e ≠ 0 irukura ovvoru row-kkum +1']],
    help: { problem: 'Train a perceptron on AND (0/1 convention, z ≥ 0 → 1) from w = (0, 0), b = 0 with η = 1, printing every row, until an epoch has no error.',
      formulas: [[R`z = w_1x_1 + w_2x_2 + b,\ o = [z \ge 0],\ \mathbf{w} \leftarrow \mathbf{w} + \eta(t - o)\mathbf{x}`, L2s('the perceptron and its rule', 'perceptron, adhoda rule')]],
      steps: [['Epoch 1: rows (0,0) and (1,1) are wrong.', R`\mathbf{w} = (1, 1),\ b = 0`], ['Epochs 2 and 3: 3 mistakes each.', R`(2, 1, -1),\ (2, 1, -2)`], ['Epochs 4 and 5: 2 and 1 mistakes.', R`(2, 2, -2),\ (2, 1, -3)`], ['Epoch 6: no mistake; loop breaks.', R`\text{final } \mathbf{w} = (2, 1),\ b = -3`]],
      answer: '24 rows printed; final w = [2, 1], b = −3 after 6 epochs.',
      tg: { problem: 'AND-la (0/1 convention, z ≥ 0 → 1) w = (0, 0), b = 0, η = 1-la irundhu perceptron train pannunga, ovvoru row-um print panni, error illaadha epoch varum varaikkum.',
        steps: ['Epoch 1: rows (0,0), (1,1) thappu.', 'Epochs 2, 3: ovvonnulayum 3 mistakes.', 'Epochs 4, 5: 2, 1 mistakes.', 'Epoch 6: mistake illa; loop break.'],
        answer: '24 rows print; 6 epochs-ku appuram final w = [2, 1], b = −3.' } } },

  { t: 'numpy version, with the line drawn after every epoch', kind: 'Library: numpy + matplotlib',
    say: 'The same training with <b>numpy arrays</b>: <code>x @ w</code> is the dot product, <code>w + eta * e * x</code> updates both weights at once, and <code>(X @ w + b &gt;= 0)</code> gives the outputs of <b>all rows in one line</b>. After each epoch we save the line, then draw one small plot per epoch so you can see the line move. Press <b>Run</b> (numpy and matplotlib load the first time).',
    say_tg: 'Adhe training <b>numpy arrays</b>-oda: <code>x @ w</code> dot product, <code>w + eta * e * x</code> rendu weights-ayum ore neraththula update pannum, <code>(X @ w + b &gt;= 0)</code> <b>ella rows outputs-um oru line-la</b> kudukkum. Ovvoru epoch-kkum appuram line-a save panni, epoch-ku oru chinna plot varaivom; line nagaradha paakkalaam. <b>Run</b> press pannunga (first time numpy, matplotlib load aagum).',
    code: `import numpy as np
import matplotlib.pyplot as plt

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
T = np.array([0, 0, 0, 1])               # AND
w = np.zeros(2)
b = 0.0
eta = 1.0
history = []
for epoch in range(1, 11):
    errors = 0
    for x, t in zip(X, T):
        o = int(x @ w + b >= 0)
        e = t - o
        w = w + eta * e * x               # both weights at once
        b = b + eta * e
        errors += int(e != 0)
    history.append((w.copy(), b))
    out = (X @ w + b >= 0).astype(int)    # outputs of all 4 rows at once
    print("epoch", epoch, "w =", w, "b =", float(b), "outputs", out, "errors", errors)
    if errors == 0:
        break

xs = np.linspace(-0.5, 1.5, 50)
fig, axes = plt.subplots(1, len(history), figsize=(2.6 * len(history), 2.8))
for k, (ax, (wk, bk)) in enumerate(zip(axes, history)):
    ax.scatter(X[:, 0], X[:, 1], c=["green" if t == 1 else "red" for t in T], s=80)
    if wk[1] != 0:
        ax.plot(xs, -(wk[0] * xs + bk) / wk[1], "b-")
    elif wk[0] != 0:
        ax.axvline(-bk / wk[0], color="b")
    ax.set_xlim(-0.5, 1.5)
    ax.set_ylim(-0.5, 1.5)
    ax.set_title("after epoch " + str(k + 1))
plt.tight_layout()
plt.show()`,
    vars: [['X', '4 × 2 array of inputs', '<code>np.array</code>', 'the 4 rows'], ['w', 'weight vector (numpy array)', '<code>np.zeros(2)</code>, then <code>w + eta*e*x</code>', 'w'], ['x @ w', 'dot product of one row with w', 'numpy <code>@</code> operator', 'w · x'], ['out', 'outputs of all rows with the current weights', '<code>(X @ w + b &gt;= 0).astype(int)</code>', '[Xw + b ≥ 0]'], ['history', 'w and b saved at the end of each epoch', '<code>append((w.copy(), b))</code>', '6 lines'], ['axes', 'one small plot per epoch', '<code>plt.subplots(1, len(history))</code>', '6 panels']],
    vars_tg: [['inputs-oda 4 × 2 array', '<code>np.array</code>'], ['weight vector (numpy array)', '<code>np.zeros(2)</code>, appuram <code>w + eta*e*x</code>'], ['oru row-kkum w-kkum dot product', 'numpy <code>@</code> operator'], ['ippo irukura weights-oda ella rows outputs', '<code>(X @ w + b &gt;= 0).astype(int)</code>'], ['ovvoru epoch mudivula save panna w, b', '<code>append((w.copy(), b))</code>'], ['epoch-ku oru chinna plot', '<code>plt.subplots(1, len(history))</code>']],
    help: { problem: 'Repeat the AND training with numpy vectors, print the outputs of all rows after each epoch, and plot the boundary after every epoch.',
      formulas: [[R`\mathbf{o} = [X\mathbf{w} + b \ge 0]`, L2s('all outputs at once (vectorised)', 'ella outputs-um ore neraththula (vectorised)')]],
      steps: [['Epoch 1 ends with w = (1, 1), b = 0: outputs of all rows.', R`[0+0, 1, 1, 2] \ge 0 \Rightarrow [1, 1, 1, 1]`], ['Epoch 3 ends with w = (2, 1), b = −2.', R`[-2, -1, 0, 1] \Rightarrow [0, 0, 1, 1]`], ['Epoch 5 ends with w = (2, 1), b = −3.', R`[-3, -2, -1, 0] \Rightarrow [0, 0, 0, 1]`], ['The plotted line of epoch 6.', R`x_2 = -(2x_1 - 3)/1 = 3 - 2x_1`]],
      answer: 'Same weights as the list version; 6 panels, the last line is x₂ = 3 − 2x₁.',
      tg: { problem: 'AND training-a numpy vectors-oda thirumba pannunga, ovvoru epoch-kkum appuram ella rows outputs-um print panni, ovvoru epoch-kkum boundary plot pannunga.',
        steps: ['Epoch 1 mudivu w = (1, 1), b = 0: ella rows outputs.', 'Epoch 3 mudivu w = (2, 1), b = −2.', 'Epoch 5 mudivu w = (2, 1), b = −3.', 'Epoch 6-oda plot line.'],
        answer: 'List version-oda adhe weights; 6 panels, kadaisi line x₂ = 3 − 2x₁.' } } },

  { t: 'scikit-learn Perceptron on two blobs', kind: 'Library: scikit-learn',
    say: '<code>make_blobs</code> makes 100 points in two round clouds that a line can separate. <code>sklearn.linear_model.Perceptron</code> runs the same rule (it shuffles the rows each epoch). We print the epochs it used, the learnt w and b, the accuracy, two predictions, and draw the boundary. Press <b>Run</b> (scikit-learn takes a few seconds to load).',
    say_tg: '<code>make_blobs</code> oru line pirikka mudiyura rendu round clouds-la 100 points pannum. <code>sklearn.linear_model.Perceptron</code> adhe rule-a run pannum (ovvoru epoch-um rows-a shuffle pannum). Use panna epochs, kathukitta w, b, accuracy, rendu predictions print panni, boundary varaivom. <b>Run</b> press pannunga (scikit-learn load aaga sila seconds aagum).',
    code: `import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import make_blobs
from sklearn.linear_model import Perceptron

X, y = make_blobs(n_samples=100, centers=2, cluster_std=1.0, random_state=42)
clf = Perceptron(eta0=1.0, max_iter=100, random_state=0)
clf.fit(X, y)

w = clf.coef_[0]
b = clf.intercept_[0]
print("epochs used:", clf.n_iter_)
print("w =", w.round(2), " b =", round(b, 2))
print("training accuracy:", clf.score(X, y))
new = np.array([[-2.5, 9.0], [4.5, 2.0]])
print("classes of two new points:", clf.predict(new))

plt.scatter(X[:, 0], X[:, 1], c=y, cmap="coolwarm", s=25)
xs = np.linspace(X[:, 0].min(), X[:, 0].max(), 50)
plt.plot(xs, -(w[0] * xs + b) / w[1], "k-", label="w.x + b = 0")
plt.legend()
plt.title("sklearn Perceptron on make_blobs")
plt.show()`,
    vars: [['X, y', '100 points (2 features) and their class 0 / 1', '<code>make_blobs(..., random_state=42)</code>', 'a separable data set'], ['clf', 'the perceptron model', '<code>Perceptron(eta0=1.0, max_iter=100)</code>', 'the rule of this topic'], ['clf.n_iter_', 'epochs actually run', 'set by <code>fit</code>', 'epochs to converge'], ['w, b', 'learnt weights and bias', '<code>coef_[0]</code>, <code>intercept_[0]</code>', 'w, b'], ['score', 'fraction of training points classified correctly', '<code>clf.score(X, y)</code>', '1.0 = separable, converged'], ['new', 'two new points to classify', 'typed in the code', 'one near each cloud']],
    vars_tg: [['100 points (2 features), avanga class 0 / 1', '<code>make_blobs(..., random_state=42)</code>'], ['perceptron model', '<code>Perceptron(eta0=1.0, max_iter=100)</code>'], ['unmaiyaa run aana epochs', '<code>fit</code> set pannum'], ['kathukitta weights, bias', '<code>coef_[0]</code>, <code>intercept_[0]</code>'], ['correct-aa classify aana training points fraction', '<code>clf.score(X, y)</code>'], ['classify panna rendu pudhu points', 'code-la type pannadhu']],
    help: { problem: 'Fit scikit-learn\'s Perceptron to 100 linearly separable points and check that it reaches 100% training accuracy.',
      formulas: [[R`\hat{y} = [\mathbf{w}\cdot\mathbf{x} + b \ge 0]`, L2s('prediction of the fitted model', 'fit aana model-oda prediction')]],
      steps: [['The two clouds are centred near (−2.7, 8.9) and (4.6, 2.2): far apart, so separable.', R`\text{margin } \gamma > 0`], ['The theorem says the perceptron stops after finitely many updates.', R`\#\text{updates} \le (R/\gamma)^2`], ['scikit-learn stops when an epoch no longer improves; here after about 7 epochs.', R`\text{n\_iter\_} \approx 7`], ['Accuracy and predictions.', R`\text{score} = 1.0,\ \hat{y}(-2.5, 9) = 0,\ \hat{y}(4.5, 2) = 1`]],
      answer: 'Training accuracy 1.0; the new points get classes 0 and 1.',
      tg: { problem: 'scikit-learn Perceptron-a 100 linearly separable points-la fit panni 100% training accuracy varudhaa nu check pannunga.',
        steps: ['Rendu clouds (−2.7, 8.9), (4.6, 2.2) pakkathula: romba dhooram, so separable.', 'Perceptron finite updates-ku appuram nikkum nu theorem solludhu.', 'Oru epoch improve pannaama pona scikit-learn nikkum; inga kittatthatta 7 epochs.', 'Accuracy, predictions.'],
        answer: 'Training accuracy 1.0; pudhu points-ku classes 0, 1.' } } },

  { t: 'XOR: the loop that never ends (capped at 8 epochs)', kind: 'Data written in the code',
    say: 'Exactly the same loop on <b>XOR</b>, but with <code>max_epochs = 8</code> so the program stops. After every epoch it prints the weights and remembers them; when the same weights come back it says so. From epoch 3 the weights are always w = [−1, 0], b = 0 with 4 errors: a cycle. Trace it and watch <code>errors</code> never reach 0.',
    say_tg: 'Adhe loop <b>XOR</b>-la, aana <code>max_epochs = 8</code> vechu program nikkura maadhiri. Ovvoru epoch-kkum appuram weights print panni nyabagam vechukkum; adhe weights thirumba vandhaa solli kaattum. Epoch 3-la irundhu weights eppovum w = [−1, 0], b = 0, 4 errors: oru cycle. Trace panni <code>errors</code> eppovum 0 aagaadhadha paarunga.',
    code: `X = [(0, 0), (0, 1), (1, 0), (1, 1)]
T = [0, 1, 1, 0]          # XOR
w = [0, 0]
b = 0
max_epochs = 8
seen = {}
for epoch in range(1, max_epochs + 1):
    errors = 0
    for (x1, x2), t in zip(X, T):
        o = 1 if w[0] * x1 + w[1] * x2 + b >= 0 else 0
        e = t - o
        if e != 0:
            w = [w[0] + e * x1, w[1] + e * x2]
            b = b + e
            errors += 1
    state = (w[0], w[1], b)
    print("epoch", epoch, "w =", w, "b =", b, "errors =", errors)
    if state in seen:
        print("   same weights as after epoch", seen[state])
    else:
        seen[state] = epoch
if errors > 0:
    print("stopped by max_epochs: XOR is not linearly separable")`,
    vars: [['T', 'XOR targets', 'written in the code', '0, 1, 1, 0'], ['max_epochs', 'a cap so the loop ends', 'chosen by us: 8', 'needed for non-separable data'], ['w, b', 'weights and bias', 'start [0, 0], 0', 'w, b'], ['errors', 'mistakes in this epoch', '+1 per wrong row', '3, 3, 4, 4, 4, …'], ['state', 'the weights at the end of the epoch as a tuple', '<code>(w[0], w[1], b)</code>', 'can be a dictionary key'], ['seen', 'dictionary: state → first epoch it appeared', 'filled after each epoch', 'detects the cycle']],
    vars_tg: [['XOR targets', 'code-la ezhudhirukku'], ['loop mudiya oru cap', 'naama choose pannadhu: 8'], ['weights, bias', 'start [0, 0], 0'], ['indha epoch mistakes', 'thappaana ovvoru row-kkum +1'], ['epoch mudivula weights tuple-aa', '<code>(w[0], w[1], b)</code>'], ['dictionary: state → adhu first-aa vandha epoch', 'ovvoru epoch-kkum appuram fill aagum']],
    help: { problem: 'Run the perceptron on XOR for 8 epochs and show that the weights repeat, so it never converges.',
      formulas: [[R`\text{XOR not separable} \Rightarrow \text{every epoch has} \ge 1 \text{ error}`, L2s('why it never stops', 'yen nikkave nikkaadhu')]],
      steps: [['Epoch 1 ends at w = (−1, 0), b = −1 with 3 errors.', R`(-1, 0, -1)`], ['Epoch 2 ends at w = (−1, 0), b = 0 with 3 errors.', R`(-1, 0, 0)`], ['Epoch 3: (0,0) → b = −1; (0,1) → (−1, 1, 0); (1,0) → (0, 1, 1); (1,1) → (−1, 0, 0).', R`4 \text{ errors, back to } (-1, 0, 0)`], ['Every later epoch repeats epoch 3.', R`\text{errors} = 4,\ 4,\ 4,\ \dots`]],
      answer: 'Errors 3, 3, 4, 4, 4, 4, 4, 4; from epoch 3 the program reports "same weights as after epoch 2".',
      tg: { problem: 'XOR-la perceptron-a 8 epochs run panni weights repeat aagudhu, so converge aagave aagaadhu nu kaattunga.',
        steps: ['Epoch 1 w = (−1, 0), b = −1-la 3 errors-oda mudiyum.', 'Epoch 2 w = (−1, 0), b = 0-la 3 errors-oda mudiyum.', 'Epoch 3: (0,0) → b = −1; (0,1) → (−1, 1, 0); (1,0) → (0, 1, 1); (1,1) → (−1, 0, 0).', 'Adutha ovvoru epoch-um epoch 3-a repeat pannum.'],
        answer: 'Errors 3, 3, 4, 4, 4, 4, 4, 4; epoch 3-la irundhu program "same weights as after epoch 2" sollum.' } } },

  { t: 'Kavya ma\'am\'s early-warning predictor', kind: 'Data typed by the user',
    say: 'The real-world problem of slide 1. The program <b>reads</b> the number of students, one line per student (<code>hours attendance result</code>), and then one new student (<code>hours attendance</code>). It scales the inputs (hours ÷ 10, attendance ÷ 100), trains the perceptron, prints the learnt rule and predicts Pass / Fail for the new student. Change the last line of the input box (try <code>2 65</code>) and run again.',
    say_tg: 'Slide 1-oda real-world problem. Program students ennikkai, student-ku oru line (<code>hours attendance result</code>), appuram oru pudhu student (<code>hours attendance</code>) <b>padikkum</b>. Inputs-a scale panni (hours ÷ 10, attendance ÷ 100), perceptron-a train panni, kathukitta rule print panni, pudhu student-ku Pass / Fail predict pannum. Input box-oda kadaisi line-a maathi (<code>2 65</code> try pannunga) thirumba run pannunga.',
    input: STU_IN, table: STU_TABLE(true),
    code: `n = int(input())
X, T = [], []
for i in range(n):
    h, a, r = input().split()
    X.append((int(h) / 10, int(a) / 100))   # scale both inputs to about 0..1
    T.append(int(r))

w = [0.0, 0.0]
b = 0.0
for epoch in range(1, 101):
    errors = 0
    for (x1, x2), t in zip(X, T):
        o = 1 if w[0] * x1 + w[1] * x2 + b >= 0 else 0
        e = t - o
        if e != 0:
            w = [w[0] + e * x1, w[1] + e * x2]
            b = b + e
            errors += 1
    if errors == 0:
        break
print("epochs:", epoch)
print(f"rule: {w[0]:.2f} * hours/10 + {w[1]:.2f} * att/100 + ({b:.2f}) >= 0  ->  Pass")

h, a = input().split()
z = w[0] * int(h) / 10 + w[1] * int(a) / 100 + b
print(f"new student: {h} hours, {a}% -> score {z:.3f} ->", "Pass" if z >= 0 else "Fail")`,
    vars: [['n', 'number of students in last year\'s list', 'first input line', '8'], ['X', 'scaled inputs (hours/10, attendance/100) of each student', 'one line per student', 'xᵢ'], ['T', 'results: 1 = pass, 0 = fail', 'third number of each line', 'tᵢ'], ['w, b', 'learnt weights and bias', 'perceptron rule, η = 1', '(1.1, 1.1), −1'], ['epoch', 'epochs used', 'loop counter at the break', '6'], ['z', 'score of the new student', 'w₁x₁ + w₂x₂ + b', '0.155 for (3, 75)']],
    vars_tg: [['pona varusha list-la students ennikkai', 'first input line'], ['ovvoru student-oda scaled inputs (hours/10, attendance/100)', 'student-ku oru line'], ['results: 1 = pass, 0 = fail', 'ovvoru line-oda moonaavadhu number'], ['kathukitta weights, bias', 'perceptron rule, η = 1'], ['use aana epochs', 'break aagum bodhu loop counter'], ['pudhu student-oda score', 'w₁x₁ + w₂x₂ + b']],
    help: { problem: 'From 8 students (hours, attendance %, pass/fail) learn a perceptron rule, then predict a student with 3 hours and 75% attendance.',
      formulas: [[R`z = w_1\tfrac{h}{10} + w_2\tfrac{a}{100} + b`, L2s('score after scaling', 'scale panna appuram score')]],
      steps: [['Scaled inputs, e.g. S1 = (0.1, 0.5), S5 = (0.4, 0.9).', R`x_1 = h/10,\ x_2 = a/100`], ['Training from zero, η = 1: errors per epoch 2, 2, 2, 2, 1, 0.', R`6 \text{ epochs}`], ['Learnt rule.', R`\mathbf{w} = (1.1, 1.1),\ b = -1`], ['New student (3 h, 75%).', R`z = 1.1(0.3) + 1.1(0.75) - 1 = 0.155 \ge 0 \Rightarrow \text{Pass}`], ['Student (2 h, 65%).', R`z = 1.1(0.2) + 1.1(0.65) - 1 = -0.065 \Rightarrow \text{Fail}`]],
      answer: 'Rule 1.1·h/10 + 1.1·a/100 − 1 ≥ 0; (3, 75) → Pass, (2, 65) → Fail.',
      tg: { problem: '8 students-la (hours, attendance %, pass/fail) irundhu perceptron rule kathukittu, 3 hours, 75% attendance student-a predict pannunga.',
        steps: ['Scaled inputs, e.g. S1 = (0.1, 0.5), S5 = (0.4, 0.9).', 'Zero-la irundhu η = 1 training: epoch-ku errors 2, 2, 2, 2, 1, 0.', 'Kathukitta rule.', 'Pudhu student (3 h, 75%).', 'Student (2 h, 65%).'],
        answer: 'Rule 1.1·h/10 + 1.1·a/100 − 1 ≥ 0; (3, 75) → Pass, (2, 65) → Fail.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `X = [(0, 0), (0, 1), (1, 0), (1, 1)]
w = [2, 1]
b = -3
print([1 if w[0] * x1 + w[1] * x2 + b >= 0 else 0 for x1, x2 in X])`, opts: ['[0, 0, 0, 1]', '[0, 1, 1, 1]', '[0, 0, 0, 0]'], ans: '[0, 0, 0, 1]',
    why: 'z = −3, −2, −1, 0. Only (1, 1) has z ≥ 0 (z = 0 counts as 1). This is the AND perceptron we learnt.',
    why_tg: 'z = −3, −2, −1, 0. (1, 1)-ku mattum z ≥ 0 (z = 0 1-aa count aagum). Idhu naama kathukitta AND perceptron.' },
  { lv: 'b', code: `w = [0, 0]
b = 0
eta = 1
x, t = (0, 0), 0
o = 1 if w[0] * x[0] + w[1] * x[1] + b >= 0 else 0
e = t - o
w = [w[0] + eta * e * x[0], w[1] + eta * e * x[1]]
b = b + eta * e
print(w, b)`, opts: ['[0, 0] -1', '[0, 0] 0', '[-1, -1] -1'], ans: '[0, 0] -1',
    why: 'z = 0 gives o = 1, so e = 0 − 1 = −1. The inputs are 0, so the weights do not change; only the bias drops to −1. (Row 1 of the AND table.)',
    why_tg: 'z = 0 → o = 1, so e = 0 − 1 = −1. Inputs 0, so weights maaradhu; bias mattum −1-ku irangum. (AND table row 1.)' },
  { lv: 'b', code: `w = [0.2, 0.4]
b = 0.1
eta = 0.5
x, t = (1, 0), 0
z = w[0] * x[0] + w[1] * x[1] + b
o = 1 if z >= 0 else 0
e = t - o
w = [round(w[0] + eta * e * x[0], 2), round(w[1] + eta * e * x[1], 2)]
b = round(b + eta * e, 2)
print(w, b)`, opts: ['[-0.3, 0.4] -0.4', '[0.7, 0.4] 0.6', '[0.2, 0.4] 0.1'], ans: '[-0.3, 0.4] -0.4',
    why: 'z = 0.2 + 0.1 = 0.3 ≥ 0, so o = 1 and e = −1. w₁ = 0.2 − 0.5 = −0.3, w₂ unchanged (x₂ = 0), b = 0.1 − 0.5 = −0.4.',
    why_tg: 'z = 0.2 + 0.1 = 0.3 ≥ 0, so o = 1, e = −1. w₁ = 0.2 − 0.5 = −0.3, w₂ maaradhu (x₂ = 0), b = 0.1 − 0.5 = −0.4.' },
  { lv: 'a', code: `X = [(0, 0), (0, 1), (1, 0), (1, 1)]
T = [0, 1, 1, 0]
w, b = [0, 0], 0
errs = []
for epoch in range(4):
    n = 0
    for (x1, x2), t in zip(X, T):
        e = t - (1 if w[0] * x1 + w[1] * x2 + b >= 0 else 0)
        if e:
            w = [w[0] + e * x1, w[1] + e * x2]
            b += e
            n += 1
    errs.append(n)
print(errs)`, opts: ['[3, 3, 4, 4]', '[3, 2, 1, 0]', '[4, 4, 4, 4]'], ans: '[3, 3, 4, 4]',
    why: 'XOR is not separable, so errors never reach 0. Epochs 1 and 2 have 3 mistakes each; from epoch 3 the weights cycle with 4 mistakes per epoch.',
    why_tg: 'XOR separable illa, so errors eppovum 0 aagaadhu. Epochs 1, 2-la 3 mistakes; epoch 3-la irundhu weights epoch-ku 4 mistakes-oda suthum.' },
  { lv: 'a', code: `import numpy as np
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
w = np.array([1, 1])
b = -1
print((X @ w + b >= 0).astype(int))`, opts: ['[0 1 1 1]', '[0, 1, 1, 1]', '[-1  0  0  1]'], ans: '[0 1 1 1]',
    why: 'X @ w + b = [−1, 0, 0, 1]; ≥ 0 gives [False, True, True, True]; astype(int) makes [0 1 1 1]. numpy prints arrays without commas. This is OR.',
    why_tg: 'X @ w + b = [−1, 0, 0, 1]; ≥ 0 → [False, True, True, True]; astype(int) → [0 1 1 1]. numpy arrays-a comma illaama print pannum. Idhu OR.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'A perceptron has w = (0.5, −0.2), b = 0.1. Find the <b>net input</b> z for x = (2, 3).', ans: 0.5, tol: 0.001, unit: '', hint: 'z = w₁x₁ + w₂x₂ + b.',
    trap: v => Math.abs(v - 0.4) < 0.002 ? 'You forgot the bias +0.1.' : Math.abs(v - 1.7) < 0.002 ? 'w₂ is negative: 3 × (−0.2) = −0.6.' : '',
    steps: [['Products.', R`0.5 \times 2 = 1,\quad -0.2 \times 3 = -0.6`], ['Add the bias.', R`z = 1 - 0.6 + 0.1 = 0.5`]], answer: 'z = 0.5 (output 1)',
    tg: { q: 'Oru perceptron-ku w = (0.5, −0.2), b = 0.1. x = (2, 3)-ku <b>net input</b> z kandupidinga.', hint: 'z = w₁x₁ + w₂x₂ + b.', steps: ['Products.', 'Bias serunga.'], answer: 'z = 0.5 (output 1)', trap: 'Bias +0.1 marandhuteenga.' } },
  { lv: 'b', q: 'Row x = (1, 1), t = 1. Current w = (0, 0), b = −1, η = 0.5. Find the <b>new bias</b> b after this row.', ans: -0.5, tol: 0.001, unit: '', hint: 'z = −1 → o = 0 → e = +1 → b + η e.',
    trap: v => Math.abs(v + 1.5) < 0.002 ? 'The error is +1 (t − o = 1 − 0), so the bias goes up, not down.' : Math.abs(v) < 0.002 ? 'With η = 0.5 the bias changes by 0.5, not 1.' : '',
    steps: [['Net input and output.', R`z = 0 + 0 - 1 = -1 \Rightarrow o = 0`], ['Error.', R`e = 1 - 0 = 1`], ['New bias.', R`b = -1 + 0.5 \times 1 = -0.5`]], answer: 'b = −0.5 (and w = (0.5, 0.5))',
    tg: { q: 'Row x = (1, 1), t = 1. Ippo w = (0, 0), b = −1, η = 0.5. Indha row-ku appuram <b>pudhu bias</b> b kandupidinga.', hint: 'z = −1 → o = 0 → e = +1 → b + η e.', steps: ['Net input, output.', 'Error.', 'Pudhu bias.'], answer: 'b = −0.5 (w = (0.5, 0.5))', trap: 'Error +1 (t − o = 1 − 0), so bias mela pogum, keezha illa.' } },
  { lv: 'b', q: 'Training AND from w = (0, 0), b = 0 with η = 1 (rows (0,0), (0,1), (1,0), (1,1); z ≥ 0 → 1). How many <b>weight updates</b> happen in total?', ans: 11, tol: 0, unit: 'updates', hint: 'Errors per epoch are 2, 3, 3, 2, 1, 0.',
    trap: v => v === 6 ? '6 is the number of epochs. Count the mistakes (updates).' : v === 5 ? 'Count updates, not the epochs that had errors.' : '',
    steps: [['Errors per epoch (from the table).', R`2,\ 3,\ 3,\ 2,\ 1,\ 0`], ['Add them.', R`2 + 3 + 3 + 2 + 1 = 11`]], answer: '11 updates (6 epochs)',
    tg: { q: 'w = (0, 0), b = 0, η = 1-la irundhu AND train pannrom (rows (0,0), (0,1), (1,0), (1,1); z ≥ 0 → 1). Mottham evlo <b>weight updates</b> nadakkum?', hint: 'Epoch-ku errors 2, 3, 3, 2, 1, 0.', steps: ['Epoch-ku errors (table-la irundhu).', 'Add pannunga.'], answer: '11 updates (6 epochs)', trap: '6 = epochs ennikkai. Mistakes (updates) ennunga.' } },
  { lv: 'a', q: 'A point x = (2, 1) with t = 0 has z = 1.5 (wrong). After one update with η = 0.2, what is the new z on the same point?', ans: 0.3, tol: 0.001, unit: '', hint: 'z′ = z + η e (‖x‖² + 1), with e = −1.',
    trap: v => Math.abs(v - 2.7) < 0.002 ? 'The error is −1 (t = 0, o = 1), so z goes down.' : Math.abs(v - 0.5) < 0.002 ? 'Do not forget the +1 for the bias: ‖x‖² + 1 = 6.' : '',
    steps: [['Error.', R`o = 1,\ e = 0 - 1 = -1`], ['Size of the change.', R`\eta(\lVert\mathbf{x}\rVert^2 + 1) = 0.2 \times (4 + 1 + 1) = 1.2`], ['New z.', R`z' = 1.5 - 1.2 = 0.3`]], answer: 'z′ = 0.3: still ≥ 0, so the point is still wrong and will be fixed in a later epoch',
    tg: { q: 'x = (2, 1), t = 0 point-ku z = 1.5 (thappu). η = 0.2-oda oru update-ku appuram adhe point-la pudhu z enna?', hint: 'z′ = z + η e (‖x‖² + 1), e = −1.', steps: ['Error.', 'Maatrathoda size.', 'Pudhu z.'], answer: 'z′ = 0.3: innum ≥ 0, so point innum thappu, adutha epoch-la fix aagum', trap: 'Error −1 (t = 0, o = 1), so z keezha pogum.' } },
  { lv: 'a', q: 'For a separable data set, R² = 3 (largest ‖x̃‖²) and the margin is γ = 0.25. What is the convergence-theorem <b>upper bound</b> on the number of updates?', ans: 48, tol: 0, unit: 'updates', hint: '(R/γ)² = R² / γ².',
    trap: v => v === 12 ? 'You divided by γ, not γ². Use R² / γ² = 3 / 0.0625.' : Math.abs(v - 6.93) < 0.05 ? 'That is R/γ. Square it.' : '',
    steps: [['Square the margin.', R`\gamma^2 = 0.25^2 = 0.0625`], ['Bound.', R`\frac{R^2}{\gamma^2} = \frac{3}{0.0625} = 48`]], answer: 'At most 48 updates',
    tg: { q: 'Oru separable data set-ku R² = 3 (periya ‖x̃‖²), margin γ = 0.25. Updates ennikkai-ku convergence-theorem <b>upper bound</b> enna?', hint: '(R/γ)² = R² / γ².', steps: ['Margin-a square pannunga.', 'Bound.'], answer: 'Maximum 48 updates', trap: 'γ-aal divide pannirukeenga, γ²-aal illa. R² / γ² = 3 / 0.0625.' } },
  { lv: 'a', q: '<b>Bipolar convention</b>: inputs and targets in {−1, +1}, o = +1 if z ≥ 0 else −1. Row x = (−1, 1), t = −1, w = (0.5, 0.5), b = 0, η = 0.1. Find the <b>new w₁</b>.', ans: 0.7, tol: 0.001, unit: '', hint: 'z = 0 → o = +1 → e = t − o = −2 (not −1!).',
    trap: v => Math.abs(v - 0.6) < 0.002 ? 'In the bipolar convention e = −1 − (+1) = −2, so the change is twice as big.' : Math.abs(v - 0.3) < 0.002 ? 'x₁ = −1, so η e x₁ = 0.1 × (−2) × (−1) = +0.2: w₁ goes up.' : '',
    steps: [['Net input and output.', R`z = 0.5(-1) + 0.5(1) + 0 = 0 \Rightarrow o = +1`], ['Error (bipolar).', R`e = -1 - (+1) = -2`], ['New w₁.', R`w_1 = 0.5 + 0.1 \times (-2) \times (-1) = 0.7`]], answer: 'w₁ = 0.7 (w₂ = 0.3, b = −0.2)',
    tg: { q: '<b>Bipolar convention</b>: inputs, targets {−1, +1}-la, z ≥ 0-na o = +1 illa-na −1. Row x = (−1, 1), t = −1, w = (0.5, 0.5), b = 0, η = 0.1. <b>Pudhu w₁</b> kandupidinga.', hint: 'z = 0 → o = +1 → e = t − o = −2 (−1 illa!).', steps: ['Net input, output.', 'Error (bipolar).', 'Pudhu w₁.'], answer: 'w₁ = 0.7 (w₂ = 0.3, b = −0.2)', trap: 'Bipolar convention-la e = −1 − (+1) = −2, so maatram rendu madangu.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'AND, epoch 1', q: 'AND, rows (0,0), (0,1), (1,0), (1,1); start w = (0, 0), b = 0, η = 1; z ≥ 0 → 1. Fill epoch 1 box by box.',
    steps: [{ l: 'Net input of row (0, 0):', pre: R`z_1 =`, ans: 0, tol: 0, hint: 'All weights and the bias are 0.' },
      { l: 'Bias after row (0, 0) (o = 1, t = 0):', pre: R`b =`, ans: -1, tol: 0, hint: 'e = −1, b ← 0 + (−1).' },
      { l: 'Net input of row (1, 1) (no change at rows 2 and 3):', pre: R`z_4 =`, ans: -1, tol: 0, hint: 'w = (0, 0), b = −1.' },
      { l: 'w₁ at the end of epoch 1:', pre: R`w_1 =`, ans: 1, tol: 0, hint: 'e = +1 at (1, 1): w₁ ← 0 + 1 × 1.' },
      { l: 'b at the end of epoch 1:', pre: R`b =`, ans: 0, tol: 0, hint: 'b ← −1 + 1.' }],
    answer: 'z = 0 → b = −1; rows 2, 3 correct; z = −1 at (1, 1) → w = (1, 1), b = 0. Two errors.',
    tg: { t: 'AND, epoch 1', q: 'AND, rows (0,0), (0,1), (1,0), (1,1); start w = (0, 0), b = 0, η = 1; z ≥ 0 → 1. Epoch 1-a box by box fill pannunga.',
      steps: ['Row (0, 0)-oda net input:', 'Row (0, 0)-ku appuram bias (o = 1, t = 0):', 'Row (1, 1)-oda net input (rows 2, 3-la maatram illa):', 'Epoch 1 mudivula w₁:', 'Epoch 1 mudivula b:'],
      hints: ['Ella weights-um bias-um 0.', 'e = −1, b ← 0 + (−1).', 'w = (0, 0), b = −1.', '(1, 1)-la e = +1: w₁ ← 0 + 1 × 1.', 'b ← −1 + 1.'], answer: 'z = 0 → b = −1; rows 2, 3 correct; (1, 1)-la z = −1 → w = (1, 1), b = 0. Rendu errors.' } },
  { lv: 'a', t: 'OR, epoch 2', q: 'OR with the same convention, η = 1. Epoch 2 starts with w = (0, 1), b = 0. Fill epoch 2.',
    steps: [{ l: 'z for (0, 0):', pre: R`z =`, ans: 0, tol: 0, hint: 'Only the bias counts: 0.' },
      { l: 'Bias after (0, 0) (t = 0):', pre: R`b =`, ans: -1, tol: 0, hint: 'z = 0 → o = 1 → e = −1.' },
      { l: 'z for (1, 0) (row (0, 1) was correct with z = 0):', pre: R`z =`, ans: -1, tol: 0, hint: 'w₁ = 0, b = −1.' },
      { l: 'w₁ after (1, 0) (t = 1):', pre: R`w_1 =`, ans: 1, tol: 0, hint: 'e = +1, x₁ = 1.' },
      { l: 'z for (1, 1) with w = (1, 1), b = 0:', pre: R`z =`, ans: 2, tol: 0, hint: '1 + 1 + 0.' }],
    answer: 'Epoch 2: (0,0) wrong → b = −1; (0,1) right; (1,0) wrong → w = (1, 1), b = 0; (1,1) right (z = 2). Two errors.',
    tg: { t: 'OR, epoch 2', q: 'Adhe convention-la OR, η = 1. Epoch 2 w = (0, 1), b = 0-la start. Epoch 2-a fill pannunga.',
      steps: ['(0, 0)-ku z:', '(0, 0)-ku appuram bias (t = 0):', '(1, 0)-ku z (row (0, 1) z = 0-oda correct):', '(1, 0)-ku appuram w₁ (t = 1):', 'w = (1, 1), b = 0-oda (1, 1)-ku z:'],
      hints: ['Bias mattum: 0.', 'z = 0 → o = 1 → e = −1.', 'w₁ = 0, b = −1.', 'e = +1, x₁ = 1.', '1 + 1 + 0.'], answer: 'Epoch 2: (0,0) thappu → b = −1; (0,1) correct; (1,0) thappu → w = (1, 1), b = 0; (1,1) correct (z = 2). Rendu errors.' } },
  { lv: 'a', t: 'Convergence bound for OR', q: 'Augmented inputs x̃ = (x₁, x₂, 1), y = 2t − 1. Use u = (2, 2, −1)/‖(2, 2, −1)‖ to bound the updates for OR.',
    steps: [{ l: 'Length of (2, 2, −1):', pre: R`\lVert(2,2,-1)\rVert =`, ans: 3, tol: 0.001, hint: '√(4 + 4 + 1).' },
      { l: 'y·u·x̃ for (0, 0) (y = −1):', pre: R`-\tfrac{(2,2,-1)\cdot(0,0,1)}{3} =`, ans: 0.3333, tol: 0.002, hint: '−(−1)/3.' },
      { l: 'y·u·x̃ for (1, 1) (y = +1):', pre: R`\tfrac{2 + 2 - 1}{3} =`, ans: 1, tol: 0.001, hint: '3/3.' },
      { l: 'R² (largest ‖x̃‖²):', pre: R`R^2 =`, ans: 3, tol: 0, hint: '(1, 1, 1): 1 + 1 + 1.' },
      { l: 'Bound R²/γ² with γ = 1/3:', pre: R`\tfrac{R^2}{\gamma^2} =`, ans: 27, tol: 0.01, hint: '3 × 9.' }],
    answer: 'γ = 1/3 (rows (0,0), (0,1), (1,0) all give 1/3), R² = 3, bound 27; the actual run used 5 updates.',
    tg: { t: 'OR-ku convergence bound', q: 'Augmented inputs x̃ = (x₁, x₂, 1), y = 2t − 1. u = (2, 2, −1)/‖(2, 2, −1)‖ vechu OR-ku updates bound kandupidinga.',
      steps: ['(2, 2, −1)-oda length:', '(0, 0)-ku y·u·x̃ (y = −1):', '(1, 1)-ku y·u·x̃ (y = +1):', 'R² (periya ‖x̃‖²):', 'γ = 1/3-oda bound R²/γ²:'],
      hints: ['√(4 + 4 + 1).', '−(−1)/3.', '3/3.', '(1, 1, 1): 1 + 1 + 1.', '3 × 9.'], answer: 'γ = 1/3 (rows (0,0), (0,1), (1,0) ellaam 1/3), R² = 3, bound 27; unmaiyaana run 5 updates.' } },
];

/* ---------- Try it yourself ---------- */
const STU_IN2 = STU_IN.replace(/3 75$/, '2 65');
const STU_IN3 = `4
1 40 0
2 50 0
6 90 1
7 80 1
7 90`;
const TRY_TRAIN = `def train(X, T, eta, max_epochs):
    w = [0.0] * len(X[0])
    b = 0.0
    for epoch in range(1, max_epochs + 1):
        errors = 0
        for x, t in zip(X, T):
            z = sum(wi * xi for wi, xi in zip(w, x)) + b
            o = 1 if z >= 0 else 0
            e = t - o
            if e != 0:
                w = [wi + eta * e * xi for wi, xi in zip(w, x)]
                b = b + eta * e
                errors += 1
        if errors == 0:
            return w, b, epoch
    return w, b, max_epochs`;
const GATE_PY = `X = [(0, 0), (0, 1), (1, 0), (1, 1)]`;

const TRYIT = [
  { label: 'Basic', title: 'The perceptron output', task: 'Complete <code>predict(x, w, b)</code>: return <b>1</b> if w·x + b ≥ 0, else <b>0</b>. It must work for <b>any number of inputs</b> (x and w are lists of the same length). The checks call it with other numbers too.',
    starter: `def predict(x, w, b):
    # z = w1*x1 + w2*x2 + ... + b ; return 1 if z >= 0 else 0
    return -1

print("AND(1, 1) with w = [2, 1], b = -3:", predict((1, 1), [2, 1], -3))`, input: '',
    tests: [['AND(1, 1) = 1 (z = 0 counts as 1)', 'predict((1, 1), [2, 1], -3) == 1'], ['AND(1, 0) = 0', 'predict((1, 0), [2, 1], -3) == 0'], ['OR(0, 1) = 1', 'predict((0, 1), [1, 1], -1) == 1'], ['three inputs: z = −1 → 0', 'predict((1, 0, 1), [1, 1, 1], -3) == 0'], ['decimals: w = (0.5, −0.2), b = 0.1, x = (2, 3) → 1', 'predict((2, 3), [0.5, -0.2], 0.1) == 1'], ['prints ...: 1', /:\s*1\s*$/]],
    hint: 'z = sum(wi * xi for wi, xi in zip(w, x)) + b, then return 1 if z >= 0 else 0',
    sol: `def predict(x, w, b):
    z = sum(wi * xi for wi, xi in zip(w, x)) + b
    return 1 if z >= 0 else 0

print("AND(1, 1) with w = [2, 1], b = -3:", predict((1, 1), [2, 1], -3))`,
    tg: { task: '<code>predict(x, w, b)</code>-a complete pannunga: w·x + b ≥ 0-na <b>1</b>, illa-na <b>0</b> return pannanum. <b>Endha number of inputs</b>-kkum work aaganum (x, w same length lists). Checks vera numbers-oda-um call pannum.', plan: 'zip(w, x)-la ovvoru jodi-kkum wi * xi → sum → + b → z ≥ 0 check → 1 illa 0 return.', hint: 'z = sum(wi * xi for wi, xi in zip(w, x)) + b, appuram return 1 if z >= 0 else 0' } },

  { label: 'Basic', title: 'One learning step', task: 'Write <code>update(x, t, w, b, eta)</code> that applies the perceptron rule to <b>one row</b> and returns <code>(new_w, new_b)</code> (new_w a list). Use the convention z ≥ 0 → 1. If the row is correct, return the weights unchanged.',
    starter: `def update(x, t, w, b, eta):
    # 1. z, o = step(z), e = t - o
    # 2. new_w[i] = w[i] + eta * e * x[i],  new_b = b + eta * e
    return [0] * len(w), 0

print(update((1, 1), 1, [0, 0], -1, 1))`, input: '',
    tests: [['AND epoch 1, row 4: ([1, 1], 0)', 'update((1, 1), 1, [0, 0], -1, 1) == ([1, 1], 0)'], ['AND epoch 1, row 1: ([0, 0], -1)', 'update((0, 0), 0, [0, 0], 0, 1) == ([0, 0], -1)'], ['η = 0.5 example: w = (−0.3, 0.4), b = −0.4', "isinstance(update((1, 0), 0, [0.2, 0.4], 0.1, 0.5), tuple) and abs(update((1, 0), 0, [0.2, 0.4], 0.1, 0.5)[0][0] + 0.3) < 1e-9 and abs(update((1, 0), 0, [0.2, 0.4], 0.1, 0.5)[1] + 0.4) < 1e-9"], ['correct row: no change', 'update((1, 1), 1, [2, 1], -3, 1) == ([2, 1], -3)'], ['prints ([1, 1], 0)', /\(\[1, 1\], 0\)/]],
    hint: 'z = sum(wi * xi for wi, xi in zip(w, x)) + b; o = 1 if z >= 0 else 0; e = t - o; return [wi + eta * e * xi for wi, xi in zip(w, x)], b + eta * e',
    sol: `def update(x, t, w, b, eta):
    z = sum(wi * xi for wi, xi in zip(w, x)) + b
    o = 1 if z >= 0 else 0
    e = t - o
    new_w = [wi + eta * e * xi for wi, xi in zip(w, x)]
    return new_w, b + eta * e

print(update((1, 1), 1, [0, 0], -1, 1))`,
    tg: { task: '<code>update(x, t, w, b, eta)</code> ezhudhunga: <b>oru row</b>-ku perceptron rule apply panni <code>(new_w, new_b)</code> return pannanum (new_w oru list). Convention z ≥ 0 → 1. Row correct-na weights-a maathaama return pannunga.', plan: 'z kandupidi → o → e = t − o → ovvoru weight-kkum wi + eta·e·xi → b + eta·e → rendaiyum return. e = 0-na thaanaave maatram illa.', hint: 'z = sum(wi * xi for wi, xi in zip(w, x)) + b; o = 1 if z >= 0 else 0; e = t - o; return [wi + eta * e * xi for wi, xi in zip(w, x)], b + eta * e' } },

  { label: 'Challenge', title: 'The full training loop', task: 'Write <code>train(X, T, eta, max_epochs)</code>: start from zero weights, run epochs (rows in the given order, z ≥ 0 → 1) until an epoch has no error, and return <code>(w, b, epochs)</code>. If <code>max_epochs</code> is reached, return what you have with <code>epochs = max_epochs</code>. Checks: AND, OR, NAND and XOR.',
    starter: `${GATE_PY}

def train(X, T, eta, max_epochs):
    w = [0.0] * len(X[0])
    b = 0.0
    # loop over epochs; inside, loop over rows and update on mistakes
    return w, b, 0

print(train(X, [0, 0, 0, 1], 1, 20))`, input: '',
    tests: [['AND → ([2, 1], −3, 6)', `isinstance(train(${'X'}, [0, 0, 0, 1], 1, 20), tuple) and train(X, [0, 0, 0, 1], 1, 20) == ([2, 1], -3, 6)`], ['OR → ([1, 1], −1, 4)', 'isinstance(train(X, [0, 1, 1, 1], 1, 20), tuple) and train(X, [0, 1, 1, 1], 1, 20) == ([1, 1], -1, 4)'], ['NAND → ([−2, −1], 2, 6)', 'isinstance(train(X, [1, 1, 1, 0], 1, 20), tuple) and train(X, [1, 1, 1, 0], 1, 20) == ([-2, -1], 2, 6)'], ['XOR stops at max_epochs = 15', 'isinstance(train(X, [0, 1, 1, 0], 1, 15), tuple) and train(X, [0, 1, 1, 0], 1, 15)[2] == 15'], ['η = 0.5 gives the same epochs for AND', 'isinstance(train(X, [0, 0, 0, 1], 0.5, 20), tuple) and train(X, [0, 0, 0, 1], 0.5, 20)[2] == 6'], ['prints ([2.0, 1.0], -3.0, 6)', /\(\[2\.0, 1\.0\], -3\.0, 6\)/]],
    hint: 'for epoch in range(1, max_epochs + 1): errors = 0; for x, t in zip(X, T): ... if e != 0: update, errors += 1; after the inner loop: if errors == 0: return w, b, epoch. After the outer loop: return w, b, max_epochs.',
    sol: `${GATE_PY}

${TRY_TRAIN}

print(train(X, [0, 0, 0, 1], 1, 20))`,
    tg: { task: '<code>train(X, T, eta, max_epochs)</code> ezhudhunga: zero weights-la start panni, error illaadha epoch varum varaikkum epochs run pannunga (kudutha order-la rows, z ≥ 0 → 1), <code>(w, b, epochs)</code> return pannunga. <code>max_epochs</code> thottaa, irukuradha <code>epochs = max_epochs</code>-oda return. Checks: AND, OR, NAND, XOR.', plan: 'Outer loop epochs → errors = 0 → inner loop rows: z, o, e, e ≠ 0-na update + errors += 1 → inner loop-ku appuram errors == 0-na return → outer loop mudinjaa max_epochs-oda return.', hint: 'for epoch in range(1, max_epochs + 1): errors = 0; for x, t in zip(X, T): ... e != 0-na update, errors += 1; inner loop-ku appuram: errors == 0-na return w, b, epoch. Outer loop-ku appuram: return w, b, max_epochs.' } },

  { label: 'Challenge', title: 'Is this gate linearly separable?', task: 'Using <code>train</code> (given), write <code>is_separable(T)</code> for a 2-input gate with targets T on the rows (0,0), (0,1), (1,0), (1,1). Return <b>True</b> if the perceptron converges within 50 epochs, else <b>False</b>. Then print how many of the 16 possible gates are separable.',
    starter: `from itertools import product
${GATE_PY}

${TRY_TRAIN}

def is_separable(T):
    # converged means the returned epochs is less than 50,
    # or better: check that every row is now correct
    return None

count = sum(1 for T in product([0, 1], repeat=4) if is_separable(list(T)))
print("separable gates:", count)`, input: '',
    tests: [['AND is separable', 'is_separable([0, 0, 0, 1]) is True'], ['XOR is not', 'is_separable([0, 1, 1, 0]) is False'], ['XNOR is not', 'is_separable([1, 0, 0, 1]) is False'], ['NOR is separable', 'is_separable([1, 0, 0, 0]) is True'], ['14 of 16 separable', 'sum(1 for T in product([0, 1], repeat=4) if is_separable(list(T)) is True) == 14'], ['prints separable gates: 14', /separable gates: 14/]],
    hint: 'w, b, ep = train(X, T, 1, 50); return all((1 if w[0] * x1 + w[1] * x2 + b >= 0 else 0) == t for (x1, x2), t in zip(X, T))',
    sol: `from itertools import product
${GATE_PY}

${TRY_TRAIN}

def is_separable(T):
    w, b, ep = train(X, T, 1, 50)
    return all((1 if w[0] * x1 + w[1] * x2 + b >= 0 else 0) == t for (x1, x2), t in zip(X, T))

count = sum(1 for T in product([0, 1], repeat=4) if is_separable(list(T)))
print("separable gates:", count)`,
    tg: { task: '<code>train</code> (kuduthirukku) use panni, rows (0,0), (0,1), (1,0), (1,1)-la targets T irukura 2-input gate-ku <code>is_separable(T)</code> ezhudhunga. 50 epochs-kulla perceptron converge aanaa <b>True</b>, illa-na <b>False</b>. Appuram 16 possible gates-la evlo separable nu print pannunga.', plan: 'train(X, T, 1, 50) call → final w, b-oda ovvoru row-um correct-aa nu check (all(...)) → adhu dhaan answer. 16 gates-ku product([0, 1], repeat=4).', hint: 'w, b, ep = train(X, T, 1, 50); return all((1 if w[0] * x1 + w[1] * x2 + b >= 0 else 0) == t for (x1, x2), t in zip(X, T))' } },

  { label: 'Real-world', title: 'Kavya ma\'am\'s early-warning predictor', story: 'Kavya ma\'am types last year\'s students (hours per day, attendance %, result 1 = pass / 0 = fail) and then one student of this year. She wants a Pass / Fail prediction from a perceptron, with the inputs scaled (hours ÷ 10, attendance ÷ 100).',
    task: 'Read <b>n</b>, then n lines <code>hours attendance result</code>, then one line <code>hours attendance</code>. Train a perceptron (from zero, η = 1, z ≥ 0 → 1, at most 100 epochs) on the scaled inputs. Print <code>Epochs: …</code> and <code>Prediction: Pass</code> or <code>Prediction: Fail</code>. (By hand: 6 epochs; 3 h, 75% → Pass; 2 h, 65% → Fail.)', table: STU_TABLE(true),
    starter: `n = int(input())
X, T = [], []
for i in range(n):
    h, a, r = input().split()
    # store the scaled inputs and the result
h, a = input().split()
print("Epochs: ?")
print("Prediction: ?")`, input: STU_IN,
    tests: [['Epochs: 6 on last year\'s list', /Epochs: 6\b/], ['3 h, 75% → Pass', /Prediction: Pass/], ['2 h, 65% → Fail', /Prediction: Fail/, STU_IN2], ['another class (4 students): 7 h, 90% → Pass', /Prediction: Pass/, STU_IN3]],
    hint: 'X.append((int(h) / 10, int(a) / 100)); T.append(int(r)). Then the training loop of slide 6 with a break when errors == 0, and z = w[0] * int(h) / 10 + w[1] * int(a) / 100 + b for the new student.',
    sol: `n = int(input())
X, T = [], []
for i in range(n):
    h, a, r = input().split()
    X.append((int(h) / 10, int(a) / 100))
    T.append(int(r))

w = [0.0, 0.0]
b = 0.0
for epoch in range(1, 101):
    errors = 0
    for (x1, x2), t in zip(X, T):
        o = 1 if w[0] * x1 + w[1] * x2 + b >= 0 else 0
        e = t - o
        if e != 0:
            w = [w[0] + e * x1, w[1] + e * x2]
            b = b + e
            errors += 1
    if errors == 0:
        break
print("Epochs:", epoch)

h, a = input().split()
z = w[0] * int(h) / 10 + w[1] * int(a) / 100 + b
print("Prediction:", "Pass" if z >= 0 else "Fail")`,
    tg: { story: 'Kavya ma\'am pona varusha students-a (dhinamum hours, attendance %, result 1 = pass / 0 = fail) type panni, appuram indha varusha oru student-a type pannuvaanga. Inputs-a scale panni (hours ÷ 10, attendance ÷ 100) perceptron-la irundhu Pass / Fail prediction venum.',
      task: '<b>n</b>, appuram n lines <code>hours attendance result</code>, appuram oru line <code>hours attendance</code> padinga. Scaled inputs-la perceptron train pannunga (zero-la irundhu, η = 1, z ≥ 0 → 1, maximum 100 epochs). <code>Epochs: …</code>, <code>Prediction: Pass</code> illa <code>Prediction: Fail</code> print pannunga. (Kaila: 6 epochs; 3 h, 75% → Pass; 2 h, 65% → Fail.)',
      plan: 'Rows padichu scale panni X, T-la store → training loop (epoch loop, row loop, update, errors == 0-na break) → pudhu student-a padichu z kandupidi → z ≥ 0-na Pass.', hint: 'X.append((int(h) / 10, int(a) / 100)); T.append(int(r)). Appuram slide 6 training loop, errors == 0-na break; pudhu student-ku z = w[0] * int(h) / 10 + w[1] * int(a) / 100 + b.' } },

  { label: 'Challenge', title: 'Vectorised outputs and accuracy with numpy', task: 'Write <code>outputs(X, w, b)</code> that returns the 0/1 outputs of <b>all rows at once</b> as a numpy array (no Python loop), and <code>accuracy(X, T, w, b)</code> that returns the fraction of rows whose output equals the target.',
    starter: `import numpy as np
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])

def outputs(X, w, b):
    # one line: compare X @ w + b with 0, then turn True/False into 1/0
    return np.zeros(len(X), dtype=int) - 1

def accuracy(X, T, w, b):
    return -1.0

print(outputs(X, np.array([1, 1]), -1), accuracy(X, np.array([0, 0, 0, 1]), np.array([1, 1]), -1))`, input: '',
    tests: [['OR outputs [0 1 1 1]', 'list(outputs(X, np.array([1, 1]), -1)) == [0, 1, 1, 1]'], ['AND weights on AND: accuracy 1.0', 'float(accuracy(X, np.array([0, 0, 0, 1]), np.array([2, 1]), -3)) == 1.0'], ['OR weights on AND: accuracy 0.5', 'float(accuracy(X, np.array([0, 0, 0, 1]), np.array([1, 1]), -1)) == 0.5'], ['OR weights on XOR: accuracy 0.75', 'float(accuracy(X, np.array([0, 1, 1, 0]), np.array([1, 1]), -1)) == 0.75'], ['prints [0 1 1 1] 0.5', /\[0 1 1 1\] 0\.5/]],
    hint: 'return (X @ w + b >= 0).astype(int)   and   return float(np.mean(outputs(X, w, b) == T))',
    sol: `import numpy as np
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])

def outputs(X, w, b):
    return (X @ w + b >= 0).astype(int)

def accuracy(X, T, w, b):
    return float(np.mean(outputs(X, w, b) == T))

print(outputs(X, np.array([1, 1]), -1), accuracy(X, np.array([0, 0, 0, 1]), np.array([1, 1]), -1))`,
    tg: { task: '<code>outputs(X, w, b)</code> ezhudhunga: <b>ella rows</b> 0/1 outputs-ayum ore neraththula numpy array-aa return pannanum (Python loop illaama); <code>accuracy(X, T, w, b)</code>: output target-ku equal-aa irukura rows fraction return pannanum.', plan: 'X @ w + b → ≥ 0 → astype(int). Accuracy: outputs == T → True/False array → np.mean (True = 1).', hint: 'return (X @ w + b >= 0).astype(int)   and   return float(np.mean(outputs(X, w, b) == T))' } },

  { label: 'Project', title: 'Perceptron toolkit for the class teacher', story: 'Put the whole topic together, like a small library: train with a log of every epoch, report whether it converged, measure accuracy, predict new students, and show honestly when a data set cannot be learnt (XOR).',
    task: 'Complete <code>train(X, T, eta, max_epochs)</code> → <code>(w, b, epochs, converged)</code> (it also prints <code>epoch k: errors = …</code> after every epoch), <code>predict(x, w, b)</code> and <code>accuracy(X, T, w, b)</code>. The main program trains on last year\'s students (scaled), prints <code>Converged: True</code>, <code>Epochs: 6</code>, <code>Accuracy: 1.0</code>, predicts three new students, and then tries XOR and prints <code>XOR converged: False</code>.',
    table: STU_TABLE(true),
    starter: `${PY_STU}

def train(X, T, eta, max_epochs):
    w = [0.0] * len(X[0])
    b = 0.0
    # epochs; print(f"epoch {epoch}: errors = {errors}") after each one
    return w, b, 0, None

def predict(x, w, b):
    return 0

def accuracy(X, T, w, b):
    return 0.0

X = [(h / 10, a / 100) for h, a, r in students]
T = [r for h, a, r in students]
w, b, ep, ok = train(X, T, 1, 100)
print("Converged:", ok)
print("Epochs:", ep)
print("Accuracy:", accuracy(X, T, w, b))
for h, a in [(3, 75), (2, 65), (5, 60)]:
    print(h, "hours,", a, "% ->", "Pass" if predict((h / 10, a / 100), w, b) == 1 else "Fail")
w2, b2, ep2, ok2 = train([(0, 0), (0, 1), (1, 0), (1, 1)], [0, 1, 1, 0], 1, 10)
print("XOR converged:", ok2)`, input: '',
    tests: [['AND converges in 6 epochs', "isinstance(train([(0, 0), (0, 1), (1, 0), (1, 1)], [0, 0, 0, 1], 1, 20), tuple) and train([(0, 0), (0, 1), (1, 0), (1, 1)], [0, 0, 0, 1], 1, 20)[2:] == (6, True)"], ['XOR: converged is False after 10 epochs', "isinstance(train([(0, 0), (0, 1), (1, 0), (1, 1)], [0, 1, 1, 0], 1, 10), tuple) and train([(0, 0), (0, 1), (1, 0), (1, 1)], [0, 1, 1, 0], 1, 10)[3] is False"], ['predict works with 3 inputs', 'predict((1, 0, 1), [1, 1, 1], -2) == 1 and predict((1, 0, 0), [1, 1, 1], -2) == 0'], ['accuracy of OR weights on AND = 0.5', 'accuracy([(0, 0), (0, 1), (1, 0), (1, 1)], [0, 0, 0, 1], [1, 1], -1) == 0.5'], ['prints Converged: True, Epochs: 6, Accuracy: 1.0', /Converged: True[\s\S]*Epochs: 6[\s\S]*Accuracy: 1\.0/], ['epoch log printed', /epoch 1: errors = 2[\s\S]*epoch 6: errors = 0/], ['3 h 75% Pass, 2 h 65% Fail, 5 h 60% Pass', /3 hours, 75 % -> Pass[\s\S]*2 hours, 65 % -> Fail[\s\S]*5 hours, 60 % -> Pass/], ['XOR converged: False', /XOR converged: False/]],
    hint: 'train: the loop of task 3, plus print(f"epoch {epoch}: errors = {errors}") and return w, b, epoch, True on success, w, b, max_epochs, False at the end. predict: task 1. accuracy: sum(predict(x, w, b) == t for x, t in zip(X, T)) / len(X).',
    sol: `${PY_STU}

def train(X, T, eta, max_epochs):
    w = [0.0] * len(X[0])
    b = 0.0
    for epoch in range(1, max_epochs + 1):
        errors = 0
        for x, t in zip(X, T):
            e = t - predict(x, w, b)
            if e != 0:
                w = [wi + eta * e * xi for wi, xi in zip(w, x)]
                b = b + eta * e
                errors += 1
        print(f"epoch {epoch}: errors = {errors}")
        if errors == 0:
            return w, b, epoch, True
    return w, b, max_epochs, False

def predict(x, w, b):
    z = sum(wi * xi for wi, xi in zip(w, x)) + b
    return 1 if z >= 0 else 0

def accuracy(X, T, w, b):
    return sum(predict(x, w, b) == t for x, t in zip(X, T)) / len(X)

X = [(h / 10, a / 100) for h, a, r in students]
T = [r for h, a, r in students]
w, b, ep, ok = train(X, T, 1, 100)
print("Converged:", ok)
print("Epochs:", ep)
print("Accuracy:", accuracy(X, T, w, b))
for h, a in [(3, 75), (2, 65), (5, 60)]:
    print(h, "hours,", a, "% ->", "Pass" if predict((h / 10, a / 100), w, b) == 1 else "Fail")
w2, b2, ep2, ok2 = train([(0, 0), (0, 1), (1, 0), (1, 1)], [0, 1, 1, 0], 1, 10)
print("XOR converged:", ok2)`,
    tg: { story: 'Mottha topic-ayum oru chinna library maadhiri serunga: ovvoru epoch log-oda train, converge aachaa nu report, accuracy measure, pudhu students predict, oru data set kathukka mudiyaadha bodhu (XOR) nermaiyaa kaattu.',
      task: '<code>train(X, T, eta, max_epochs)</code> → <code>(w, b, epochs, converged)</code> (ovvoru epoch-kkum appuram <code>epoch k: errors = …</code> print-um pannum), <code>predict(x, w, b)</code>, <code>accuracy(X, T, w, b)</code> complete pannunga. Main program pona varusha students-la (scaled) train panni, <code>Converged: True</code>, <code>Epochs: 6</code>, <code>Accuracy: 1.0</code> print panni, moonu pudhu students predict panni, appuram XOR try panni <code>XOR converged: False</code> print pannum.',
      plan: '(1) predict: weighted sum + b ≥ 0. (2) train: epochs loop, rows loop, e = t − predict, update, epoch log print, errors == 0-na (w, b, epoch, True) return; mudinjaa (w, b, max_epochs, False). (3) accuracy: correct ennikkai ÷ rows.', hint: 'train: task 3 loop + print(f"epoch {epoch}: errors = {errors}"); success-la return w, b, epoch, True, kadaisila w, b, max_epochs, False. predict: task 1. accuracy: sum(predict(x, w, b) == t for x, t in zip(X, T)) / len(X).' } },

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'AND says 1 for every row',
    story: 'Before Kavya ma\'am uses her perceptron on the students, she tests it on the AND gate: start from zero, η = 1, 20 epochs, z ≥ 0 → 1. By hand the perceptron learns AND in 6 epochs, so the program should print <code>w = [2.0, 1.0] b = -3.0</code> and <code>AND: [0, 0, 0, 1]</code>. Run the code: AND says 1 for all four rows, even for (0, 0). The perceptron updates on every mistake, yet after 20 epochs it is no better than after 1.',
    task: 'Make <code>train_gate(X, T, eta, epochs)</code> correct: it starts from zero weights and bias, applies the perceptron rule to every row for <code>epochs</code> epochs, and returns <code>(w, b)</code>. Change only the line that is wrong.',
    starter: `def train_gate(X, T, eta, epochs):
    w, b = [0.0] * len(X[0]), 0.0
    for epoch in range(epochs):
        for x, t in zip(X, T):
            z = sum(wi * xi for wi, xi in zip(w, x)) + b
            e = t - (1 if z >= 0 else 0)
            if e != 0:
                w = [wi + eta * e * xi for wi, xi in zip(w, x)]
                b = eta * e
    return w, b

X = [(0, 0), (0, 1), (1, 0), (1, 1)]
w, b = train_gate(X, [0, 0, 0, 1], 1, 20)
print("w =", w, "b =", b)
print("AND:", [int(w[0] * p + w[1] * q + b >= 0) for p, q in X])`, input: '',
    tests: [['AND, η = 1: w = [2, 1], b = −3', '(lambda r: isinstance(r, tuple) and len(r[0]) == 2 and all(abs(a - c) < 1e-9 for a, c in zip([*r[0], r[1]], [2, 1, -3])))(train_gate([(0, 0), (0, 1), (1, 0), (1, 1)], [0, 0, 0, 1], 1, 20))'],
      ['AND, η = 0.5: w = [1, 0.5], b = −1.5', '(lambda r: isinstance(r, tuple) and len(r[0]) == 2 and all(abs(a - c) < 1e-9 for a, c in zip([*r[0], r[1]], [1, 0.5, -1.5])))(train_gate([(0, 0), (0, 1), (1, 0), (1, 1)], [0, 0, 0, 1], 0.5, 20))'],
      ['other data: AND of 3 inputs → w = [2, 1, 1], b = −4', '(lambda r: isinstance(r, tuple) and len(r[0]) == 3 and all(abs(a - c) < 1e-9 for a, c in zip([*r[0], r[1]], [2, 1, 1, -4])))(train_gate([(p, q, s) for p in (0, 1) for q in (0, 1) for s in (0, 1)], [0, 0, 0, 0, 0, 0, 0, 1], 1, 20))'],
      ['other data: majority of 3 inputs (two or three 1s → 1) → w = [1, 1, 1], b = −2', '(lambda r: isinstance(r, tuple) and len(r[0]) == 3 and all(abs(a - c) < 1e-9 for a, c in zip([*r[0], r[1]], [1, 1, 1, -2])))(train_gate([(p, q, s) for p in (0, 1) for q in (0, 1) for s in (0, 1)], [0, 0, 0, 1, 0, 1, 1, 1], 1, 20))']],
    hint: 'Every update must start from the old value: w + η·e·x for the weights and b + η·e for the bias. Which line throws the old value away? b = b + eta * e (or b += eta * e).',
    sol: `def train_gate(X, T, eta, epochs):
    w, b = [0.0] * len(X[0]), 0.0
    for epoch in range(epochs):
        for x, t in zip(X, T):
            z = sum(wi * xi for wi, xi in zip(w, x)) + b
            e = t - (1 if z >= 0 else 0)
            if e != 0:
                w = [wi + eta * e * xi for wi, xi in zip(w, x)]
                b += eta * e          # add the step to the old bias
    return w, b

X = [(0, 0), (0, 1), (1, 0), (1, 1)]
w, b = train_gate(X, [0, 0, 0, 1], 1, 20)
print("w =", w, "b =", b)
print("AND:", [int(w[0] * p + w[1] * q + b >= 0) for p, q in X])`,
    why: 'The line <code>b = eta * e</code> threw the old bias away, so after each update b was only +1 or −1. The weights kept adding up their steps, but the bias forgot everything it had learnt. AND needs b = −3, which only a sum of several ±1 steps can reach, so it could never be learnt (OR needs only b = −1, so it still works: this kind of mistake can hide on easy data). <b>Rule:</b> learning adds small steps to what is already there: every parameter, the bias too, is updated as <b>old value + η × step</b> (<code>b += eta * e</code>), never replaced by the step.',
    tg: { story: 'Students-la use panradhukku munnaadi Kavya ma\'am perceptron-a AND gate-la test pannuraanga: zero-la start, η = 1, 20 epochs, z ≥ 0 → 1. Kaila AND 6 epochs-la learn aagum, so program <code>w = [2.0, 1.0] b = -3.0</code>, <code>AND: [0, 0, 0, 1]</code> print pannanum. Code-a run pannunga: naalu rows-kkum AND 1 solludhu, (0, 0)-kku kooda. Ovvoru mistake-kkum perceptron update aagudhu, aana 20 epochs-ku appuram-um 1 epoch-ku appuram irundha maadhiriye dhaan irukku.',
      task: '<code>train_gate(X, T, eta, epochs)</code>-a sariyaakkunga: zero weights, bias-la start panni, <code>epochs</code> epochs ovvoru row-kkum perceptron rule apply panni, <code>(w, b)</code> return pannanum. Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → print aana w, b-a kaila vandha [2, 1], −3-oda compare pannunga → w-um b-um maathura ovvoru line-um pazhaya value-la irundhu start aagudhaa nu paarunga.',
      hint: 'Ovvoru update-um pazhaya value-la irundhu start aaganum: weights-ku w + η·e·x, bias-ku b + η·e. Endha line pazhaya value-a thookki podudhu? b = b + eta * e (illa b += eta * e).',
      why: '<code>b = eta * e</code> line pazhaya bias-a thookki pottuchu, so ovvoru update-kkum appuram b +1 illa −1 mattum dhaan. Weights avanga steps-a serthukitte vandhuchu, aana bias kathukittadha ellaam maranduduchu. AND-ku b = −3 venum, adhu pala ±1 steps serndhaa dhaan varum, so AND-a kathukkave mudiyala (OR-ku b = −1 podhum, adhu innum work aagum, so indha maadhiri thappu easy data-la olinjirukkum). <b>Rule:</b> learning-na irukuradhoda chinna steps serkkuradhu: ovvoru parameter-um, bias-um kooda, <b>pazhaya value + η × step</b>-aa update aaganum (<code>b += eta * e</code>), step-aal replace aaga koodaadhu.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /\be\s*=\s*o\s*-\s*t\b/, en: 'The error is <b>e = t − o</b> (target minus output). With <code>o - t</code> every update goes the wrong way and the line runs away from the points.', tg: 'Error <b>e = t − o</b> (target − output). <code>o - t</code>-na ovvoru update-um thappaana pakkam pogum, line points-la irundhu odi pogum.' },
  { code: /(z|net)\s*>\s*0\s*else/, en: 'Our convention is <b>o = 1 if z ≥ 0</b> (<code>&gt;=</code>). With <code>z &gt; 0</code> the rows with z = 0 come out as 0 and your weights and epochs will not match the checks.', tg: 'Namma convention <b>z ≥ 0-na o = 1</b> (<code>&gt;=</code>). <code>z &gt; 0</code>-na z = 0 rows 0-aa varum, unga weights, epochs checks-oda match aagaadhu.' },
  { code: /while\s+errors\s*(>|!=)\s*0/, en: 'A <code>while errors &gt; 0</code> loop never ends on data that is not linearly separable (XOR). Use <code>for epoch in range(1, max_epochs + 1)</code> and stop early when an epoch has no error.', tg: '<code>while errors &gt; 0</code> loop linearly separable illaadha data-la (XOR) mudiyave mudiyaadhu. <code>for epoch in range(1, max_epochs + 1)</code> use panni, error illaadha epoch-la seekiram nirutthunga.' },
  { err: /can only concatenate list|can't multiply sequence by non-int|unsupported operand type\(s\) for [*+]: '(float|int)' and 'tuple'/, en: 'Python <b>lists are not vectors</b>: <code>w + eta * e * x</code> joins or repeats lists. Update each weight (<code>[wi + eta * e * xi for wi, xi in zip(w, x)]</code>) or use numpy arrays.', tg: 'Python <b>lists vectors illa</b>: <code>w + eta * e * x</code> lists-a join illa repeat pannum. Ovvoru weight-ayum update pannunga (<code>[wi + eta * e * xi for wi, xi in zip(w, x)]</code>) illa numpy arrays use pannunga.' },
  { code: /def\s+(train|update)\b/, no: /\bb\s*(\+=|=\s*b\s*\+)/, en: 'The <b>bias</b> must be updated too: <code>b = b + eta * e</code>. Without it the line always passes through the origin and AND / OR can never be learnt.', tg: '<b>Bias</b>-um update aaganum: <code>b = b + eta * e</code>. Adhu illaama line eppovum origin vazhiyaa pogum, AND / OR kathukkave mudiyaadhu.' },
  { code: /return\s+w\s*,\s*b\s*,\s*epoch\b/, no: /if\s+errors\s*==\s*0/, en: 'Return only after an epoch with <b>zero errors</b> (<code>if errors == 0: return …</code>), and return <code>max_epochs</code> after the loop. Returning inside the row loop stops after the first row.', tg: '<b>Zero errors</b> epoch-ku appuram mattum return pannunga (<code>if errors == 0: return …</code>), loop-ku appuram <code>max_epochs</code> return. Row loop-kulla return panna first row-laye nindhudum.' },
];

/* ---------- Exam prep ---------- */
const RUN_NAND = trainLog(X4, GATES.NAND, [0, 0], 0, 1, 20);              // 6 epochs, 10 updates, w = (−2, −1), b = 2
const RUN_AND_I = trainLog(X4, GATES.AND, [0.5, -0.5], 0.5, 0.5, 20);      // 7 epochs, 14 updates, w = (1, 0.5), b = −1.5
const EXAM = {
  partA: [
    { q: 'Define a perceptron.', co: 'CO4', k: 'K1',
      a: 'A perceptron (Rosenblatt, 1958) is a single artificial neuron that computes a weighted sum of its inputs plus a bias, z = w·x + b, and passes it through a step (threshold) function: o = 1 if z ≥ 0, else 0. Its weights and bias are learnt from labelled examples by the perceptron learning rule. It is a linear binary classifier.',
      tg: { q: 'Perceptron define pannunga.', a: 'Weighted sum + bias → step → 0/1 output; weights, bias examples-la irundhu kathukkum; linear binary classifier. Formula z = w·x + b, o = step(z) ezhudhunga.' } },
    { q: 'Write the perceptron learning rule and explain each symbol.', co: 'CO4', k: 'K1',
      a: `${tex(R`w_i \leftarrow w_i + \eta\,(t - o)\,x_i,\qquad b \leftarrow b + \eta\,(t - o)`)} where w<sub>i</sub> = weight of input x<sub>i</sub>, b = bias, η = learning rate (&gt; 0), t = target, o = perceptron output, (t − o) = error ∈ {−1, 0, +1}. Weights change only when the output is wrong.`,
      tg: { q: 'Perceptron learning rule ezhudhi ovvoru symbol-ayum explain pannunga.', a: 'Rule-a ezhudhi w, b, η, t, o, e = t − o-ku meaning sollunga; mistake-la mattum maarum nu mudinga.' } },
    { q: 'What is the role of the bias in a perceptron?', co: 'CO4', k: 'K2',
      a: 'The bias shifts the decision boundary w·x + b = 0 away from the origin; it equals minus the threshold (b = −θ). Without a bias the line must pass through the origin, so even AND cannot be learnt (the point (0, 0) would have z = 0). It is learnt like a weight whose input is always 1: b ← b + η(t − o).',
      tg: { q: 'Perceptron-la bias-oda role enna?', a: 'Line-a origin-la irundhu nagatthum, b = −θ; bias illaama AND kooda mudiyaadhu; input 1 irukura weight maadhiri update.' } },
    { q: 'Define epoch and convergence in perceptron training.', co: 'CO4', k: 'K1',
      a: 'An <b>epoch</b> is one complete pass over all training examples. Training has <b>converged</b> when a full epoch produces no error; the weights then stop changing because every update term η(t − o)x is zero. Example: AND from w = 0, η = 1 converges in epoch 6.',
      tg: { q: 'Epoch, convergence define pannunga.', a: 'Epoch = ella rows-um oru pass; convergence = error illaadha epoch, weights maaradhu. AND 6 epochs example.' } },
    { q: 'What is meant by linearly separable data? Give one example and one counter-example.', co: 'CO4', k: 'K2',
      a: 'Two classes are linearly separable if a single straight line (hyperplane) w·x + b = 0 puts all points of one class on one side and all points of the other class on the other side. Example: AND (line 2x₁ + x₂ = 3). Counter-example: XOR; no line separates {(0,1), (1,0)} from {(0,0), (1,1)}.',
      tg: { q: 'Linearly separable data na enna? Oru example, oru counter-example kudunga.', a: 'Oru line rendu classes-ayum pirikkum; AND example, XOR counter-example.' } },
    { q: 'Why can a single perceptron not learn XOR?', co: 'CO4', k: 'K2',
      a: 'XOR is not linearly separable. With o = 1 iff z ≥ 0 we would need b &lt; 0, w₂ + b ≥ 0, w₁ + b ≥ 0 and w₁ + w₂ + b &lt; 0. Adding the middle two gives w₁ + w₂ + b ≥ −b &gt; 0, contradicting the last. A perceptron draws only one line, so it cannot represent XOR.',
      tg: { q: 'Oru single perceptron yen XOR kathukka mudiyaadhu?', a: 'Separable illa; naalu inequalities ezhudhi contradiction kaattunga; oru line mattum.' } },
    { q: 'State the perceptron convergence theorem.', co: 'CO4', k: 'K1',
      a: 'If the training set is linearly separable, the perceptron learning rule converges after a finite number of updates for any η &gt; 0, to weights that classify every training example correctly. If ‖x̃ᵢ‖ ≤ R and a unit vector u separates the data with margin γ (yᵢ u·x̃ᵢ ≥ γ), the number of updates is at most (R/γ)² (Novikoff, 1962).',
      tg: { q: 'Perceptron convergence theorem sollunga.', a: 'Separable-na finite updates-la converge; bound (R/γ)²; η > 0 endhaalum.' } },
    { q: 'A perceptron has w = (0.6, −0.4), b = −0.1. Find its output for x = (1, 1) (step: 1 if z ≥ 0).', co: 'CO4', k: 'K3',
      a: `${tex(R`z = 0.6(1) + (-0.4)(1) - 0.1 = 0.1`)} <span class="mk">1 mark</span> Since z = 0.1 ≥ 0, o = 1. <span class="mk">1 mark</span>`,
      tg: { q: 'w = (0.6, −0.4), b = −0.1 perceptron-ku x = (1, 1) output kandupidinga.', a: 'z = 0.6 − 0.4 − 0.1 = 0.1 ≥ 0 → o = 1.' } },
    { q: 'Apply one perceptron update: x = (0, 1), t = 0, w = (0.5, 0.5), b = 0, η = 0.2.', co: 'CO4', k: 'K3',
      a: `${tex(R`z = 0 + 0.5 + 0 = 0.5 \Rightarrow o = 1,\ e = 0 - 1 = -1`)} <span class="mk">1 mark</span> ${tex(R`w_1 = 0.5 + 0.2(-1)(0) = 0.5,\ w_2 = 0.5 + 0.2(-1)(1) = 0.3,\ b = 0 + 0.2(-1) = -0.2`)} <span class="mk">1 mark</span>`,
      tg: { q: 'Oru perceptron update pannunga: x = (0, 1), t = 0, w = (0.5, 0.5), b = 0, η = 0.2.', a: 'z = 0.5 → o = 1 → e = −1 → w = (0.5, 0.3), b = −0.2. x₁ = 0, so w₁ maaradhu.' } },
    { q: 'What is the effect of the learning rate η on perceptron training?', co: 'CO4', k: 'K2',
      a: 'η sets the size of each correction. Starting from w = 0, b = 0 all weights are multiples of η, so η only scales the line and the number of epochs is unchanged. With non-zero initial weights, a very small η needs many epochs to overcome the start (AND from (0.5, −0.5, 0.5): 85 epochs at η = 0.01, 10 at η = 0.1); a larger η forgets the start quickly. Convergence on separable data holds for every η &gt; 0.',
      tg: { q: 'Learning rate η perceptron training-a epdi baadhikkum?', a: 'Correction size; zero start-la scale mattum; non-zero start-la chinna η → niraiya epochs (85 vs 10 example); separable-na eppovum converge.' } },
    { q: 'Differentiate between the McCulloch–Pitts neuron and the perceptron.', co: 'CO4', k: 'K2',
      a: 'MP neuron (1943): binary inputs, weights and threshold fixed by hand, no learning. Perceptron (1958): real-valued inputs, real weights and bias <b>learnt</b> from data with w ← w + η(t − o)x. Both use a step output and give a linear decision boundary.',
      tg: { q: 'MP neuron, perceptron vithyaasam sollunga.', a: 'MP: fixed weights, learning illa; perceptron: weights, bias kathukkum. Rendum step, linear boundary.' } },
    { q: 'What did Minsky and Papert show in 1969, and what was its effect?', co: 'CO4', k: 'K1',
      a: 'In the book "Perceptrons" they proved that single-layer perceptrons cannot compute functions that are not linearly separable, such as XOR, parity and connectedness. Funding and interest in neural networks fell sharply for over a decade, until multi-layer networks trained by backpropagation (1986) overcame the limit.',
      tg: { q: '1969-la Minsky, Papert enna kaattinaanga, adhoda vilaivu enna?', a: '"Perceptrons" book: XOR, parity mudiyaadhu; neural network research ~15 varusham kora-ndhudhu; backprop MLP (1986) theervu.' } },
    { q: 'Give perceptron weights for OR and NAND (step: 1 if z ≥ 0) and verify on (1, 1).', co: 'CO4', k: 'K3',
      a: 'OR: w = (1, 1), b = −1: z = −1, 0, 0, 1 → 0, 1, 1, 1. On (1, 1): z = 1 → 1 ✓. <span class="mk">1 mark</span> NAND: w = (−2, −1), b = 2: z = 2, 1, 0, −1 → 1, 1, 1, 0. On (1, 1): z = −1 → 0 ✓. <span class="mk">1 mark</span>',
      tg: { q: 'OR, NAND-ku perceptron weights kudunga, (1, 1)-la verify pannunga.', a: 'OR (1, 1, −1), NAND (−2, −1, 2); z values ezhudhi check.' } },
    { q: 'Write and sketch the decision boundary of the perceptron w = (2, 1), b = −3.', co: 'CO4', k: 'K2',
      a: 'Boundary: 2x₁ + x₂ − 3 = 0, i.e. x₂ = 3 − 2x₁, a line through (1.5, 0) and (0, 3), also through (1, 1). Points with 2x₁ + x₂ ≥ 3 (above/right of the line, the side w = (2, 1) points to) give 1. On the 0/1 corners only (1, 1) gives 1: it is AND.',
      tg: { q: 'w = (2, 1), b = −3 perceptron-oda decision boundary ezhudhi sketch pannunga.', a: 'x₂ = 3 − 2x₁; (1.5, 0), (0, 3) points; w pakkam = 1; AND.' } },
    { q: 'Show that after a perceptron update the net input on the same example changes by η e (‖x‖² + 1).', co: 'CO4', k: 'K2',
      a: `${tex(R`z' = (\mathbf{w} + \eta e\mathbf{x})\cdot\mathbf{x} + (b + \eta e) = \mathbf{w}\cdot\mathbf{x} + b + \eta e(\mathbf{x}\cdot\mathbf{x} + 1) = z + \eta e(\lVert\mathbf{x}\rVert^2 + 1)`)} Since ‖x‖² + 1 &gt; 0, z moves in the direction of the error: the boundary moves towards the misclassified point.`,
      tg: { q: 'Update-ku appuram adhe example-la net input η e (‖x‖² + 1) maarum nu kaattunga.', a: 'Update-a substitute panni expand pannunga; ‖x‖² + 1 > 0, so error direction.' } },
    { q: 'How can perceptrons be used for a problem with more than two classes?', co: 'CO4', k: 'K2',
      a: 'Train one perceptron per class (one-vs-rest): perceptron k has target 1 for class k and 0 for the others. Predict the class with the largest net input, ŷ = argmax<sub>k</sub>(w<sub>k</sub>·x + b<sub>k</sub>). It works when each class is linearly separable from the rest.',
      tg: { q: 'Rendu-ku mela classes-ku perceptrons epdi use pannuvom?', a: 'Class-ku oru perceptron (one-vs-rest), argmax net input; ovvoru class-um meedhi-la irundhu separable-aa irukkanum.' } },
    { q: 'How does the update differ between the binary (0/1) and bipolar (−1/+1) representations?', co: 'CO4', k: 'K2',
      a: 'The rule w ← w + η(t − o)x is the same, but in bipolar form t, o ∈ {−1, +1}, so the error is −2, 0 or +2 (twice as big), and inputs of −1 also change their weights (in binary form an input 0 never changes its weight). Many books then write w ← w + η t x on mistakes.',
      tg: { q: 'Binary (0/1), bipolar (−1/+1) representation-la update epdi vera?', a: 'Rule adhe; bipolar-la e = ±2, input −1-um weight-a maathum; binary-la input 0 maathaadhu.' } },
    { q: 'What happens to the perceptron weights when the data are not linearly separable?', co: 'CO4', k: 'K2',
      a: 'Every epoch contains at least one mistake, so the weights never stop changing; the algorithm does not converge and the weights cycle or wander (on XOR from w = 0, η = 1 the end-of-epoch weights repeat exactly as w = (−1, 0), b = 0 with 4 errors per epoch). A maximum number of epochs must be used.',
      tg: { q: 'Data linearly separable illa-na perceptron weights-ku enna aagum?', a: 'Ovvoru epoch-layum mistake → weights eppovum maarum, cycle; XOR example; max epochs venum.' } },
    { q: 'Define margin. How does it affect perceptron convergence?', co: 'CO4', k: 'K2',
      a: 'The margin γ of a separating hyperplane is the smallest (signed) distance from it to a training point: γ = min yᵢ(w·xᵢ + b)/‖w‖. The convergence bound (R/γ)² shows that a larger margin means fewer updates; data with a tiny margin may need many updates.',
      tg: { q: 'Margin define pannunga. Adhu convergence-a epdi baadhikkum?', a: 'Line-la irundhu pakkathu point dhooram; periya γ → chinna bound (R/γ)² → kammi updates.' } },
    { q: 'Distinguish the perceptron rule from the delta rule.', co: 'CO4', k: 'K2',
      a: 'Perceptron rule: error after the step, e = t − o ∈ {−1, 0, 1}; updates only on mistakes; converges only for separable data. Delta (Widrow–Hoff / LMS) rule: error before the step, e = t − z (continuous); updates on every example, performs gradient descent on the squared error, and settles to least-squares weights even for non-separable data (Topic 40).',
      tg: { q: 'Perceptron rule, delta rule vithyaasam sollunga.', a: 'Perceptron: t − o, mistake-la mattum, separable-ku mattum converge. Delta: t − z, ovvoru row-um, gradient descent, eppovum settle.' } },
  ],
  partB: [
    { q: 'Train a perceptron to realise the AND function. Use binary inputs and targets, o = 1 if net ≥ 0 else 0, initial weights w₁ = w₂ = 0, b = 0, η = 1, and present the rows in the order (0,0), (0,1), (1,0), (1,1). Show every epoch until convergence and draw the final decision boundary.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Setup</b> <span class="mk">1 mark</span> z = w₁x₁ + w₂x₂ + b, o = step(z), e = t − o, wᵢ ← wᵢ + η e xᵢ, b ← b + η e.</li>
        <li><b>Training table</b> <span class="mk">8 marks</span> ${runTable(RUN_AND, true)}</li>
        <li><b>Convergence</b> <span class="mk">2 marks</span> Errors per epoch 2, 3, 3, 2, 1, 0: converged in epoch 6 after 11 updates with w = (2, 1), b = −3. Check: z = −3, −2, −1, 0 → 0, 0, 0, 1 ✓.</li>
        <li><b>Boundary</b> <span class="mk">2 marks</span> 2x₁ + x₂ − 3 = 0 (x₂ = 3 − 2x₁), through (1.5, 0) and (0, 3); only (1, 1) lies on the output-1 side.</li></ol>`,
      tg: { q: 'AND function-ku perceptron train pannunga (binary, net ≥ 0 → 1, w = 0, b = 0, η = 1, kudutha row order). Converge aagura varaikkum ovvoru epoch-um kaatti final boundary varaiyunga.', a: 'Plan: formulas → 24-row table (current weights use pannunga) → errors 2, 3, 3, 2, 1, 0 → w = (2, 1), b = −3 → check → line x₂ = 3 − 2x₁ varaiyunga.' } },
    { q: 'Train a perceptron for the NAND gate (binary convention, o = 1 if net ≥ 0, w = 0, b = 0, η = 1, rows (0,0), (0,1), (1,0), (1,1)). Show the full table, the final weights and verify them. Compare the result with the AND perceptron.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Rule</b> <span class="mk">1 mark</span> e = t − o; update on mistakes only; NAND targets 1, 1, 1, 0.</li>
        <li><b>Table</b> <span class="mk">8 marks</span> ${runTable(RUN_NAND, true)}</li>
        <li><b>Result</b> <span class="mk">2 marks</span> Errors 1, 3, 3, 2, 1, 0 → 10 updates, w = (−2, −1), b = 2. Check: z = 2, 1, 0, −1 → 1, 1, 1, 0 ✓.</li>
        <li><b>Comparison</b> <span class="mk">2 marks</span> The NAND weights (−2, −1) are the negatives of the AND weights (2, 1): the same line direction with the sides swapped. The bias is 2, not 3, because a point exactly on the line counts as 1: simply negating AND's (2, 1, −3) would give z = 0 at (1, 1) and output 1, so the learnt NAND line 2x₁ + x₂ = 2 sits one step lower. NAND = NOT AND; both are linearly separable.</li></ol>`,
      tg: { q: 'NAND gate-ku perceptron train pannunga, full table, final weights, verify; AND perceptron-oda compare pannunga.', a: 'Plan: targets 1, 1, 1, 0 → table (epoch 1-la (1,1) mattum thappu) → errors 1, 3, 3, 2, 1, 0 → w = (−2, −1), b = 2 → check → AND weights-oda negative maadhiri, boundary 2x₁ + x₂ = 2.' } },
    { q: 'Explain the perceptron model and its learning algorithm. Give the pseudocode and explain, with a diagram, the geometric meaning of the weight update.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Model</b> <span class="mk">3 marks</span> Diagram: inputs x₁ … xₙ with weights w₁ … wₙ, bias b (input 1), summing junction z = w·x + b, step function, output o ∈ {0, 1}. Boundary w·x + b = 0 is a hyperplane; w is normal to it, pointing to the output-1 side.</li>
        <li><b>Algorithm</b> <span class="mk">4 marks</span> Initialise w, b (0 or small); repeat epochs: for each (x, t): z = w·x + b; o = step(z); e = t − o; if e ≠ 0: w ← w + η e x, b ← b + η e; until an epoch has no error or max epochs.</li>
        <li><b>Three cases</b> <span class="mk">2 marks</span> t = o: no change; t = 1, o = 0: add ηx (raise z); t = 0, o = 1: subtract ηx (lower z).</li>
        <li><b>Geometry</b> <span class="mk">4 marks</span> z′ = z + η e(‖x‖² + 1), so the net input on the misclassified point moves towards the correct sign; the boundary line shifts towards (and possibly past) the point, and w rotates towards x when t = 1, away from x when t = 0. Example: AND epoch 1, (1, 1): w (0, 0) → (1, 1), b −1 → 0, z −1 → 2.</li></ol>`,
      tg: { q: 'Perceptron model, learning algorithm explain pannunga; pseudocode, weight update-oda geometric meaning diagram-oda.', a: 'Plan: neuron diagram + formulas → pseudocode → moonu cases → z′ = z + ηe(‖x‖² + 1), line point pakkam nagarum, w thirumbum → AND example.' } },
    { q: 'State and prove the perceptron convergence theorem. Compute the bound for the AND gate and compare it with the actual number of updates.', marks: 15, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Statement</b> <span class="mk">2 marks</span> If ∃ unit u with yᵢ u·x̃ᵢ ≥ γ &gt; 0 for all i and ‖x̃ᵢ‖ ≤ R, the perceptron (w₀ = 0) makes at most (R/γ)² updates.</li>
        <li><b>Notation</b> <span class="mk">1 mark</span> x̃ = (x, 1), y = 2t − 1; an update on a mistake is w ← w + η y x̃ and a mistake means y w·x̃ ≤ 0.</li>
        <li><b>Lower bound</b> <span class="mk">3 marks</span> ${tex(R`\mathbf{u}\cdot\mathbf{w}_k = \mathbf{u}\cdot\mathbf{w}_{k-1} + \eta y\,\mathbf{u}\cdot\tilde{\mathbf{x}} \ge \mathbf{u}\cdot\mathbf{w}_{k-1} + \eta\gamma \Rightarrow \mathbf{u}\cdot\mathbf{w}_k \ge k\eta\gamma`)}</li>
        <li><b>Upper bound</b> <span class="mk">3 marks</span> ${tex(R`\lVert\mathbf{w}_k\rVert^2 = \lVert\mathbf{w}_{k-1}\rVert^2 + 2\eta y\,\mathbf{w}_{k-1}\cdot\tilde{\mathbf{x}} + \eta^2\lVert\tilde{\mathbf{x}}\rVert^2 \le \lVert\mathbf{w}_{k-1}\rVert^2 + \eta^2R^2 \Rightarrow \lVert\mathbf{w}_k\rVert^2 \le k\eta^2R^2`)}</li>
        <li><b>Combine</b> <span class="mk">2 marks</span> Cauchy–Schwarz: kηγ ≤ u·w<sub>k</sub> ≤ ‖w<sub>k</sub>‖ ≤ √k ηR ⇒ k ≤ (R/γ)², independent of η.</li>
        <li><b>AND</b> <span class="mk">3 marks</span> R² = ‖(1, 1, 1)‖² = 3. u = (2, 2, −3)/√17: y u·x̃ = 3/√17, 1/√17, 1/√17, 1/√17 → γ = 1/√17 ≈ 0.2425. Bound = 3 × 17 = 51.</li>
        <li><b>Compare</b> <span class="mk">1 mark</span> The actual run (w = 0, η = 1) made 11 updates ≤ 51: the bound is a worst case.</li></ol>`,
      tg: { q: 'Perceptron convergence theorem state panni prove pannunga; AND-ku bound kandupidichu unmaiyaana updates-oda compare pannunga.', a: 'Plan: statement → x̃, y notation → u·w ≥ kηγ → ‖w‖² ≤ kη²R² → Cauchy–Schwarz → k ≤ (R/γ)² → AND: R² = 3, γ = 1/√17, bound 51 vs 11.' } },
    { q: 'Define linear separability. Prove that XOR is not linearly separable, and show how a two-layer network of perceptrons computes XOR (give all weights and verify on the four inputs).', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">2 marks</span> ∃ w, b with w·x + b ≥ 0 for class 1 and &lt; 0 for class 0. Of the 16 two-input Boolean functions, 14 are separable; XOR and XNOR are not.</li>
        <li><b>Proof</b> <span class="mk">4 marks</span> Conditions: b &lt; 0 (1); w₂ + b ≥ 0 (2); w₁ + b ≥ 0 (3); w₁ + w₂ + b &lt; 0 (4). (2) + (3): w₁ + w₂ + 2b ≥ 0 ⇒ w₁ + w₂ + b ≥ −b &gt; 0 by (1), contradicting (4). Geometric view: the midpoints of both diagonals are (0.5, 0.5), which would have to be on both sides.</li>
        <li><b>Network</b> <span class="mk">3 marks</span> XOR = AND(OR, NAND). h₁ = OR: w = (1, 1), b = −1. h₂ = NAND: w = (−2, −1), b = 2. y = AND(h₁, h₂): w = (2, 1), b = −3.</li>
        <li><b>Verification</b> <span class="mk">4 marks</span> (0,0): h = (0, 1), y-net = 1 − 3 = −2 → 0. (0,1): h = (1, 1), y-net = 0 → 1. (1,0): h = (1, 1) → 1. (1,1): h₁ = 1, h₂-net = −1 → 0, y-net = 2 − 3 = −1 → 0. Output 0, 1, 1, 0 = XOR ✓.</li></ol>`,
      tg: { q: 'Linear separability define panni, XOR separable illa nu prove panni, rendu-layer perceptron network XOR-a epdi compute pannudhu nu (ella weights, naalu inputs verify) kaattunga.', a: 'Plan: definition (14/16) → naalu inequalities contradiction → XOR = AND(OR, NAND) weights → naalu rows table.' } },
    { q: 'Starting from w = (0.5, −0.5), b = 0.5 with η = 0.5, perform the first two epochs of perceptron training on AND (binary, net ≥ 0 → 1). The run converges in epoch 7; explain how the learning rate and the initial weights affect the number of epochs.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Epochs 1–2</b> <span class="mk">7 marks</span> ${runTable(RUN_AND_I, true, 1, 2)}</li>
        <li><b>Progress</b> <span class="mk">2 marks</span> After epoch 1: w = (0.5, 0), b = 0 (3 errors); after epoch 2: w = (0.5, 0.5), b = −0.5 (3 errors). Errors per epoch 3, 3, 2, 3, 2, 1, 0: 14 updates, final w = (1, 0.5), b = −1.5.</li>
        <li><b>Learning rate</b> <span class="mk">2 marks</span> From the same start: η = 0.01 → 85 epochs, 0.1 → 10, 0.5 → 7, 2 → 6. A small η needs many small corrections to undo the bad start.</li>
        <li><b>Initial weights</b> <span class="mk">2 marks</span> From w = 0 every η gives the same 6-epoch run (weights scale with η). Only the ratio of η to the initial weights matters; convergence itself is guaranteed for any η &gt; 0 because AND is separable.</li></ol>`,
      tg: { q: 'w = (0.5, −0.5), b = 0.5, η = 0.5-la irundhu AND-la first rendu epochs pannunga; learning rate, initial weights epochs-a epdi baadhikkum nu explain pannunga.', a: 'Plan: 8-row table (decimals careful) → epoch mudivu weights → η sweep numbers (85, 10, 7, 6) → zero start-la η scale mattum.' } },
    { q: 'Kavya ma\'am has 8 students: (hours, attendance %, result) = (1, 50, F), (2, 60, F), (1, 80, F), (3, 40, F), (4, 90, P), (5, 70, P), (3, 95, P), (6, 80, P). Using inputs x₁ = hours/10, x₂ = attendance/100, w = 0, b = 0, η = 1 (net ≥ 0 → Pass), show the first two epochs, state the final rule (it converges in epoch 6) and predict students with (3 h, 75%) and (2 h, 65%).', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Scaling</b> <span class="mk">1 mark</span> e.g. S1 → (0.1, 0.5), S5 → (0.4, 0.9); scaling keeps both inputs in 0–1 so neither dominates.</li>
        <li><b>Epochs 1–2</b> <span class="mk">6 marks</span> ${runTable(RUN_STU, true, 1, 2)}</li>
        <li><b>Final rule</b> <span class="mk">2 marks</span> Errors per epoch 2, 2, 2, 2, 1, 0 → w = (1.1, 1.1), b = −1: Pass if 1.1·h/10 + 1.1·a/100 − 1 ≥ 0, i.e. h/10 + a/100 ≥ 0.909.</li>
        <li><b>Predictions</b> <span class="mk">3 marks</span> (3, 75): z = 0.33 + 0.825 − 1 = 0.155 → Pass. (2, 65): z = 0.22 + 0.715 − 1 = −0.065 → Fail (call for extra class).</li>
        <li><b>Comment</b> <span class="mk">1 mark</span> The data are separable, so the theorem guarantees convergence; the learnt line is not the widest-margin line (S3 has z = −0.01).</li></ol>`,
      tg: { q: '8 students data-la scaled inputs-oda perceptron train panni first rendu epochs kaatti, final rule sollunga, (3 h, 75%), (2 h, 65%) predict pannunga.', a: 'Plan: scale → 16-row table (2 epochs) → errors 2, 2, 2, 2, 1, 0 → w = (1.1, 1.1), b = −1 → z = 0.155 Pass, −0.065 Fail → margin comment.' } },
    { q: 'Compare the McCulloch–Pitts neuron, the perceptron and the ADALINE (delta rule). Then explain how perceptrons are extended to K classes, with a numerical example.', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Comparison table</b> <span class="mk">6 marks</span> Inputs (binary / real / real); weights (fixed by hand / learnt / learnt); threshold (θ by hand / bias learnt / bias learnt); error (none / t − o after step / t − z before step); update (none / only on mistakes / every example, gradient descent on ½(t − z)²); non-separable data (— / never stops / settles at least-squares weights).</li>
        <li><b>Delta example</b> <span class="mk">2 marks</span> x = (1, 1), t = 1, w = (0.5, 0.5), b = −0.5, η = 0.1: z = 0.5, o = 1 → perceptron: no change; delta: e = 0.5 → w = (0.55, 0.55), b = −0.45.</li>
        <li><b>K classes</b> <span class="mk">2 marks</span> One-vs-rest: K perceptrons, perceptron k trained with target 1 for class k; predict argmax<sub>k</sub>(w<sub>k</sub>·x + b<sub>k</sub>).</li>
        <li><b>Example</b> <span class="mk">3 marks</span> Banana (1, 0), −1; Mango (0, 1), −1; Lemon (−1, −1), 1. x = (2, 0.5): z = 1, −0.5, −1.5 → Banana. x = (0.2, 0.3): z = −0.8, −0.7, 0.5 → Lemon.</li></ol>`,
      tg: { q: 'MP neuron, perceptron, ADALINE compare panni, K classes-ku perceptron extend panradha numerical example-oda explain pannunga.', a: 'Plan: 6-row table → delta vs perceptron oru row example → one-vs-rest + argmax → fruit example z values.' } },
    { q: 'Write a Python program that trains a perceptron from scratch and prints a table of every row, explain how it can be vectorised with numpy and replaced by scikit-learn, and explain what the program does on XOR.', marks: 13, co: 'CO4', k: 'K3',
      a: `<ol>
        <li><b>Program</b> <span class="mk">5 marks</span> <pre class="cb">${esc(PY_TRAIN)}</pre></li>
        <li><b>Output</b> <span class="mk">2 marks</span> 1 [1, 1] 0 2 · 2 [2, 1] -1 3 · 3 [2, 1] -2 3 · 4 [2, 2] -2 2 · 5 [2, 1] -3 1 · 6 [2, 1] -3 0.</li>
        <li><b>numpy</b> <span class="mk">2 marks</span> w = np.zeros(n); o = int(x @ w + b &gt;= 0); w = w + eta * e * x; all outputs at once: (X @ w + b &gt;= 0).astype(int).</li>
        <li><b>scikit-learn</b> <span class="mk">2 marks</span> from sklearn.linear_model import Perceptron; clf = Perceptron(eta0=1.0, max_iter=100).fit(X, y); clf.coef_, clf.intercept_, clf.score(X, y).</li>
        <li><b>XOR</b> <span class="mk">2 marks</span> errors never reach 0 (3, 3, 4, 4, …); the weights cycle; the loop must have a max_epochs cap, and the program should report "not converged".</li></ol>`,
      tg: { q: 'Scratch-la perceptron train panni ovvoru row table print panra Python program ezhudhunga; numpy vectorise, scikit-learn replace, XOR-la enna aagum explain pannunga.', a: 'Plan: two loops program → printed lines → numpy lines → sklearn 3 lines → XOR cycle, max_epochs.' } },
    { q: 'Trace the history of the perceptron from Rosenblatt to Minsky and Papert. What are the limitations of a single-layer perceptron, and how were they overcome?', marks: 13, co: 'CO4', k: 'K2',
      a: `<ol>
        <li><b>Origins</b> <span class="mk">3 marks</span> McCulloch–Pitts neuron (1943): threshold logic, no learning. Hebb (1949): learning by strengthening connections (Topic 39). Rosenblatt (1958): the perceptron with a learning rule; the Mark I Perceptron hardware learnt to recognise simple letters from a 20 × 20 photocell grid. Convergence theorem (Rosenblatt; Novikoff 1962).</li>
        <li><b>Minsky and Papert (1969)</b> <span class="mk">3 marks</span> "Perceptrons" proved that single-layer perceptrons cannot represent non-separable functions (XOR, parity, connectedness); interest and funding dropped for years.</li>
        <li><b>Limitations</b> <span class="mk">4 marks</span> (i) only linear boundaries; (ii) no convergence on non-separable or noisy data (weights cycle); (iii) step output gives no confidence and no gradient; (iv) stops at any separating line, not the maximum-margin one; (v) result depends on row order.</li>
        <li><b>Overcome</b> <span class="mk">3 marks</span> Hidden layers (XOR = AND(OR, NAND)); smooth activations (sigmoid, Topic 36) and the delta rule (Topic 40) allow gradient descent; backpropagation (Rumelhart, Hinton, Williams 1986; Topics 45–46) trains multi-layer networks; maximum-margin classifiers (SVM) fix (iv).</li></ol>`,
      tg: { q: 'Rosenblatt-la irundhu Minsky, Papert varaikkum perceptron history; single-layer limitations, avanga epdi theerththaanga?', a: 'Plan: 1943 MP, 1949 Hebb, 1958 Rosenblatt + Mark I, 1962 theorem → 1969 book → 5 limitations → hidden layers, smooth activation, delta rule, backprop 1986, SVM.' } },
  ],
};

/* ---------- Animations ---------- */
/* the perceptron drawn as a diagram: inputs → weights → Σ → step → output */
const neuronPic = (x, w, b, st) => {
  const on = k => st >= k, C = k => on(k) ? '#0f766e' : '#98a2b3';
  const z = w[0] * x[0] + w[1] * x[1] + b, o = z >= 0 ? 1 : 0;
  const box = (cx, cy, txt, col, wd = 56) => `<rect x="${cx - wd / 2}" y="${cy - 17}" width="${wd}" height="34" rx="8" fill="#fff" stroke="${col}" stroke-width="2.5"/><text x="${cx}" y="${cy + 5}" font-size="13" text-anchor="middle" fill="#101828">${txt}</text>`;
  let s = `<svg viewBox="0 0 520 210" width="520" style="max-width:100%" role="img" aria-label="perceptron diagram">`;
  [[40, 50, `x₁ = ${x[0]}`], [40, 110, `x₂ = ${x[1]}`], [40, 170, '1']].forEach(([cx, cy, t], i) => {
    s += box(cx, cy, t, i < 2 ? '#2e44b8' : '#6d4bc2', 60);
    const wt = i === 0 ? w[0] : i === 1 ? w[1] : b;
    s += `<line x1="72" y1="${cy}" x2="232" y2="110" stroke="${C(1)}" stroke-width="2.5"/><text x="${130}" y="${cy + (110 - cy) * 0.35 - 6}" font-size="12" fill="${C(1)}">${i < 2 ? 'w' + (i + 1) : 'b'} = ${nm(wt)}${on(1) ? ` → ${nm(i < 2 ? wt * x[i] : wt)}` : ''}</text>`;
  });
  s += `<circle cx="262" cy="110" r="30" fill="#fff" stroke="${C(2)}" stroke-width="3"/><text x="262" y="117" font-size="22" text-anchor="middle" fill="#101828">Σ</text>`;
  s += `<text x="262" y="160" font-size="13" text-anchor="middle" fill="${C(2)}">${on(2) ? `z = ${nm(z)}` : 'z = ?'}</text>`;
  s += `<line x1="292" y1="110" x2="352" y2="110" stroke="${C(3)}" stroke-width="2.5"/>`;
  s += `<rect x="352" y="80" width="66" height="60" rx="8" fill="#fff" stroke="${C(3)}" stroke-width="2.5"/><polyline points="362,128 385,128 385,92 408,92" fill="none" stroke="${C(3)}" stroke-width="2.5"/><text x="385" y="155" font-size="11" text-anchor="middle" fill="#667085">step</text>`;
  s += `<line x1="418" y1="110" x2="462" y2="110" stroke="${C(3)}" stroke-width="2.5"/>`;
  s += `<circle cx="485" cy="110" r="20" fill="${on(3) ? (o ? '#0f766e' : '#c9403a') : '#fff'}" stroke="${C(3)}" stroke-width="2.5"/><text x="485" y="116" font-size="16" text-anchor="middle" fill="${on(3) ? '#fff' : '#101828'}" font-weight="700">${on(3) ? o : '?'}</text>`;
  return s + '</svg>';
};
const rowLines = r => [
  L2s(`Epoch ${r.ep}, row x = (${r.x.join(', ')}), target t = ${r.t}`, `Epoch ${r.ep}, row x = (${r.x.join(', ')}), target t = ${r.t}`),
  `z = ${nm(r.w[0])}·${r.x[0]} + ${nm(r.w[1])}·${r.x[1]} + (${nm(r.b)}) = <b>${nm(r.net)}</b>`,
  `o = ${r.o} ${L2s(r.net >= 0 ? '(z ≥ 0)' : '(z &lt; 0)', r.net >= 0 ? '(z ≥ 0)' : '(z &lt; 0)')},  e = ${r.t} − ${r.o} = <b>${nm(r.e)}</b>`,
  r.e ? `w = (${nm(r.w[0])} ${r.e > 0 ? '+' : '−'} ${r.x[0]}, ${nm(r.w[1])} ${r.e > 0 ? '+' : '−'} ${r.x[1]}) = <b>${vec(r.nw)}</b>,  b = ${nm(r.b)} ${r.e > 0 ? '+' : '−'} 1 = <b>${nm(r.nb)}</b>` : L2s('e = 0: correct, no change', 'e = 0: correct, maatram illa')];
const rowVars = (r, errsSoFar) => [
  lv('w, b', L2s('weights and bias before this row', 'indha row-ku munnaadi weights, bias'), `${vec(r.w)}, ${nm(r.b)}`, L2s('from the previous row', 'munnaadi row-la irundhu')),
  lv('z', L2s('net input', 'net input'), nm(r.net), `${nm(r.w[0])}·${r.x[0]} + ${nm(r.w[1])}·${r.x[1]} + ${nm(r.b)}`, true),
  lv('o, e', L2s('output and error', 'output, error'), `${r.o}, ${nm(r.e)}`, `step(z); t − o = ${r.t} − ${r.o}`, true),
  lv(L2s('new w, b', 'pudhu w, b'), L2s('after the rule w ← w + e·x, b ← b + e', 'rule w ← w + e·x, b ← b + e-ku appuram'), `${vec(r.nw)}, ${nm(r.nb)}`, r.e ? L2s('changed', 'maarudhu') : L2s('unchanged', 'maaradhu'), !!r.e),
  lv('errors', L2s('mistakes so far in this epoch', 'indha epoch-la ippo varaikkum mistakes'), String(errsSoFar), L2s(`epoch ${r.ep}`, `epoch ${r.ep}`))];

const ANIMS = {
  /* NEW WORD: one forward pass of the perceptron w = (2, 1), b = −3 */
  fwd(el){
    const w = [2, 1], b = -3;
    const lines = [L2s('Inputs x = (x₁, x₂) arrive, plus the constant 1 for the bias', 'Inputs x = (x₁, x₂) varudhu, bias-kkaaga constant 1-um'), L2s('Multiply each input by its weight: w₁x₁, w₂x₂, b·1', 'Ovvoru input-ayum adhoda weight-aal multiply: w₁x₁, w₂x₂, b·1'), 'z = w₁x₁ + w₂x₂ + b', L2s('o = step(z) = 1 if z ≥ 0, else 0', 'o = step(z) = z ≥ 0-na 1, illa-na 0'), L2s('Repeat for every input → the truth table', 'Ovvoru input-kkum repeat → truth table')];
    const zx = x => w[0] * x[0] + w[1] * x[1] + b;
    const frames = [
      { pic: neuronPic([1, 1], w, b, 0), upto: 1, on: 0, vars: [lv('x', L2s('the input', 'input'), '(1, 1)', L2s('the example we look at', 'naama paakkura example'), true), lv('w, b', L2s('weights and bias (already learnt)', 'weights, bias (already kathukittadhu)'), '(2, 1), −3', L2s('from the AND training', 'AND training-la irundhu'))], cap: ['The perceptron receives x₁ = 1, x₂ = 1, and a constant input 1 that carries the bias.', 'Perceptron x₁ = 1, x₂ = 1, bias-a kondu varra constant input 1 vaangudhu.'] },
      { pic: neuronPic([1, 1], w, b, 1), upto: 2, on: 1, vars: [lv('w₁x₁', L2s('first product', 'first product'), '2', '2 × 1', true), lv('w₂x₂', L2s('second product', 'rendaavadhu product'), '1', '1 × 1', true), lv('b·1', L2s('bias term', 'bias term'), '−3', '−3 × 1')], cap: ['Each input is multiplied by its weight: 2 × 1 = 2 and 1 × 1 = 1; the bias contributes −3.', 'Ovvoru input-um adhoda weight-aal multiply: 2 × 1 = 2, 1 × 1 = 1; bias −3 kudukkudhu.'] },
      { pic: neuronPic([1, 1], w, b, 2), upto: 3, on: 2, vars: [lv('z', L2s('net input', 'net input'), '0', '2 + 1 − 3', true)], cap: ['The summing unit adds everything: z = 2 + 1 − 3 = 0.', 'Summing unit ellaathaiyum add pannum: z = 2 + 1 − 3 = 0.'] },
      { pic: neuronPic([1, 1], w, b, 3), upto: 4, on: 3, vars: [lv('z', L2s('net input', 'net input'), '0', '2 + 1 − 3'), lv('o', L2s('output', 'output'), '1', L2s('z = 0 ≥ 0 (our convention)', 'z = 0 ≥ 0 (namma convention)'), true)], cap: ['The step function: z = 0 is "≥ 0", so the output is 1. AND(1, 1) = 1 ✓.', 'Step function: z = 0 "≥ 0", so output 1. AND(1, 1) = 1 ✓.'] },
    ];
    [[0, 0], [0, 1], [1, 0]].forEach(x => frames.push({ pic: neuronPic(x, w, b, 3), upto: 5, on: 4, vars: [lv('x', L2s('the input', 'input'), `(${x.join(', ')})`, ''), lv('z', L2s('net input', 'net input'), nm(zx(x)), `2·${x[0]} + 1·${x[1]} − 3`, true), lv('o', L2s('output', 'output'), String(stepF(zx(x))), 'z < 0', true)], cap: [`x = (${x.join(', ')}): z = ${nm(zx(x))} < 0, so o = 0. AND(${x.join(', ')}) = 0 ✓.`, `x = (${x.join(', ')}): z = ${nm(zx(x))} < 0, so o = 0. AND(${x.join(', ')}) = 0 ✓.`] }));
    frames.push({ pic: `<table class="t mini"><tr><th>x₁</th><th>x₂</th><th>z = 2x₁ + x₂ − 3</th><th>o</th><th>AND</th></tr>${X4.map(x => `<tr><td>${x[0]}</td><td>${x[1]}</td><td>${nm(zx(x))}</td><td>${stepF(zx(x))}</td><td>${x[0] & x[1]} ✓</td></tr>`).join('')}</table>${board({ pts: gatePts('AND'), w, b, arrow: true, W: 220, H: 220 })}`, upto: 5, on: 4, vars: [lv(L2s('boundary', 'boundary'), L2s('where z = 0', 'z = 0 aagura idam'), '2x₁ + x₂ = 3', 'x₂ = 3 − 2x₁', true), lv(L2s('function', 'function'), L2s('what the perceptron computes', 'perceptron compute pannuradhu'), 'AND', '0, 0, 0, 1')], cap: ['All four inputs: outputs 0, 0, 0, 1. This perceptron is the AND gate; its boundary line is 2x₁ + x₂ = 3.', 'Naalu inputs-um: outputs 0, 0, 0, 1. Indha perceptron AND gate; adhoda boundary line 2x₁ + x₂ = 3.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 2800 });
  },

  /* the AND training run, row by row, with the line moving */
  train(el){
    const frames = [{ pic: board({ pts: gatePts('AND'), w: [0, 0], b: 0 }) + KEY(), lines: [L2s('Start: w = (0, 0), b = 0, η = 1', 'Start: w = (0, 0), b = 0, η = 1'), L2s('Every z = 0, so every point is predicted 1', 'Ovvoru z-um 0, so ovvoru point-um 1 nu predict'), L2s('Rows (0,0), (0,1), (1,0) are wrong right now', 'Rows (0,0), (0,1), (1,0) ippo thappu')], on: [0, 1, 2],
      vars: [lv('w, b', L2s('starting weights and bias', 'starting weights, bias'), '(0, 0), 0', L2s('chosen by us', 'naama choose pannadhu'), true), lv('η', L2s('learning rate', 'learning rate'), '1', L2s('chosen by us', 'naama choose pannadhu'))],
      cap: ['Before training: with all-zero weights z = 0 for every point, and z = 0 counts as 1, so the whole square is "green".', 'Training-ku munnaadi: ellaam zero weights-na ovvoru point-kkum z = 0, z = 0 1-aa count aagum, so mottha square-um "green".'] }];
    let errs = 0;
    RUN_AND.rows.forEach(r => {
      if (r.i === 0) errs = 0;
      if (r.e) errs++;
      frames.push({ pic: board({ pts: gatePts('AND'), w: r.nw, b: r.nb, hi: r.i, old: r.e ? { w: r.w, b: r.b } : null, arrow: true }) + KEY(), lines: rowLines(r), on: r.e ? [1, 2, 3] : [1, 2], vars: rowVars(r, errs),
        cap: r.e ? [`Mistake: t = ${r.t} but o = ${r.o}. The line ${r.e > 0 ? 'moves so that the point lands on the green side' : 'moves away so that the point lands on the red side'} (dashed = old line). New w = ${vec(r.nw)}, b = ${nm(r.nb)}.`, `Mistake: t = ${r.t} aana o = ${r.o}. Line ${r.e > 0 ? 'point green pakkam vizhura maadhiri nagarudhu' : 'point red pakkam vizhura maadhiri vilagudhu'} (dashed = pazhaya line). Pudhu w = ${vec(r.nw)}, b = ${nm(r.nb)}.`]
          : [`Correct: z = ${nm(r.net)} gives o = ${r.o} = t. Nothing changes.${r.i === 3 ? ` End of epoch ${r.ep}: ${errs} error(s).` : ''}`, `Correct: z = ${nm(r.net)} → o = ${r.o} = t. Edhuvum maaradhu.${r.i === 3 ? ` Epoch ${r.ep} mudivu: ${errs} error(s).` : ''}`] });
    });
    frames.push({ pic: board({ pts: gatePts('AND'), w: RUN_AND.w, b: RUN_AND.b, arrow: true }) + KEY(), lines: RUN_AND.epochs.map(e => L2s(`Epoch ${e.ep}: ${e.errs} error(s) → w = ${vec(e.w)}, b = ${nm(e.b)}`, `Epoch ${e.ep}: ${e.errs} error(s) → w = ${vec(e.w)}, b = ${nm(e.b)}`)), on: [5],
      vars: [lv(L2s('updates', 'updates'), L2s('total mistakes corrected', 'mottham correct aana mistakes'), String(RUN_AND.upd), '2 + 3 + 3 + 2 + 1', true), lv('w, b', L2s('final weights', 'final weights'), `${vec(RUN_AND.w)}, ${nm(RUN_AND.b)}`, L2s('epoch 6 had no error', 'epoch 6-la error illa'), true)],
      cap: ['Converged: epoch 6 has no error. Final line 2x₁ + x₂ = 3 after 11 updates.', 'Converge aachu: epoch 6-la error illa. 11 updates-ku appuram final line 2x₁ + x₂ = 3.'] });
    return MK.linked(el, frames, { title: L2s('This row', 'Indha row'), speed: 2400 });
  },

  /* XOR: the weights go round in a cycle */
  xorcycle(el){
    const ends = RUN_XOR.epochs, rows3 = RUN_XOR.rows.filter(r => r.ep === 3);
    const endTab = upto => `<table class="t mini"><tr><th>${L2s('epoch', 'epoch')}</th><th>${L2s('errors', 'errors')}</th><th>${L2s('w at the end', 'mudivula w')}</th><th>b</th></tr>${ends.slice(0, upto).map(e => `<tr${e.ep >= 2 ? ' style="background:#fff7e6"' : ''}><td>${e.ep}</td><td>${e.errs}</td><td>${vec(e.w)}</td><td>${nm(e.b)}</td></tr>`).join('')}</table>`;
    const pic = (w, b, hi, upto, old) => `<div class="pickrow" style="align-items:flex-start;gap:12px"><div>${board({ pts: gatePts('XOR'), w, b, hi, old, W: 220, H: 220 })}</div><div>${endTab(upto)}</div></div>`;
    const frames = [
      { pic: pic(ends[0].w, ends[0].b, -1, 1), lines: [L2s('Epoch 1: 3 mistakes → w = (−1, 0), b = −1', 'Epoch 1: 3 mistakes → w = (−1, 0), b = −1')], on: 0, vars: [lv(L2s('errors', 'errors'), L2s('mistakes in epoch 1', 'epoch 1 mistakes'), '3', '(0,0), (0,1), (1,1)', true), lv('w, b', L2s('end of epoch 1', 'epoch 1 mudivu'), '(−1, 0), −1', '')], cap: ['Epoch 1 on XOR: 3 mistakes. The line ends up vertical (w₂ = 0).', 'XOR-la epoch 1: 3 mistakes. Line vertical-aa mudiyudhu (w₂ = 0).'] },
      { pic: pic(ends[1].w, ends[1].b, -1, 2), lines: [L2s('Epoch 1: 3 mistakes → w = (−1, 0), b = −1', 'Epoch 1: 3 mistakes → w = (−1, 0), b = −1'), L2s('Epoch 2: 3 mistakes → w = (−1, 0), b = 0', 'Epoch 2: 3 mistakes → w = (−1, 0), b = 0')], on: 1, vars: [lv(L2s('errors', 'errors'), L2s('mistakes in epoch 2', 'epoch 2 mistakes'), '3', '(0,1), (1,0), (1,1)', true), lv('w, b', L2s('end of epoch 2', 'epoch 2 mudivu'), '(−1, 0), 0', L2s('remember this', 'idha nyabagam vechukkonga'), true)], cap: ['Epoch 2: again 3 mistakes, ending at w = (−1, 0), b = 0. Keep this state in mind.', 'Epoch 2: thirumba 3 mistakes, w = (−1, 0), b = 0-la mudiyudhu. Indha state-a nyabagam vechukkonga.'] },
    ];
    rows3.forEach((r, j) => frames.push({ pic: pic(r.nw, r.nb, r.i, 2, { w: r.w, b: r.b }), lines: rowLines(r), on: [1, 2, 3], vars: rowVars(r, j + 1), cap: [`Epoch 3, row (${r.x.join(', ')}): z = ${nm(r.net)} → o = ${r.o}, but XOR = ${r.t}. Mistake ${j + 1} of this epoch: the line jumps to w = ${vec(r.nw)}, b = ${nm(r.nb)}.`, `Epoch 3, row (${r.x.join(', ')}): z = ${nm(r.net)} → o = ${r.o}, aana XOR = ${r.t}. Indha epoch-la mistake ${j + 1}: line w = ${vec(r.nw)}, b = ${nm(r.nb)}-ku jump aagudhu.`] }));
    frames.push({ pic: pic(ends[2].w, ends[2].b, -1, 6), lines: [L2s('End of epoch 3: w = (−1, 0), b = 0 — exactly the end of epoch 2', 'Epoch 3 mudivu: w = (−1, 0), b = 0 — sariyaa epoch 2 mudivu'), L2s('Epochs 4, 5, 6, … repeat the same 4 updates', 'Epochs 4, 5, 6, … adhe 4 updates repeat'), L2s('errors never reach 0: no convergence', 'errors eppovum 0 aagaadhu: convergence illa')], on: [0, 1, 2], vars: [lv(L2s('cycle', 'cycle'), L2s('the 4 states visited every epoch', 'ovvoru epoch-um varra 4 states'), '(−1,0,−1) → (−1,1,0) → (0,1,1) → (−1,0,0)', L2s('w₁, w₂, b', 'w₁, w₂, b'), true), lv(L2s('errors per epoch', 'epoch-ku errors'), '', ends.map(e => e.errs).join(', '), L2s('never 0', 'eppovum 0 illa'), true)], cap: ['After 4 mistakes, epoch 3 ends exactly where it started. Every later epoch repeats it: the perceptron cycles for ever on XOR. That is why code needs a max_epochs cap.', '4 mistakes-ku appuram epoch 3 start aana idathulaye mudiyudhu. Adutha ovvoru epoch-um adha repeat pannum: XOR-la perceptron eppovum suthum. Adhanaala dhaan code-ku max_epochs cap venum.'] });
    return MK.linked(el, frames, { title: L2s('The working', 'Working'), speed: 3000 });
  },

  /* code trace: the training loop on AND */
  codetrace(el){
    const code = PY_TRAIN.split('\n').map(esc);
    const outs = RUN_AND.epochs.map(e => `${e.ep} [${e.w.join(', ')}] ${e.b} ${e.errs}`);
    const pic = (w, b, hi, nOut) => `<div class="pickrow" style="align-items:flex-start;gap:12px"><div>${board({ pts: gatePts('AND'), w, b, hi, W: 210, H: 210 })}</div><div><div class="lhead">Output</div><div class="out">${outs.slice(0, nOut).join('<br>') || '&nbsp;'}</div></div></div>`;
    const V = {
      ep: (v, hot) => lv('epoch', L2s('which pass over the data', 'data-vin endha pass'), String(v), 'range(1, 11)', hot),
      x: (r, hot) => lv('x1, x2, t', L2s('the current row and its target', 'ippo irukura row, adhoda target'), `${r.x[0]}, ${r.x[1]}, ${r.t}`, 'zip(X, T)', hot),
      net: (r, hot) => lv('net', L2s('net input', 'net input'), nm(r.net), `${nm(r.w[0])}*${r.x[0]} + ${nm(r.w[1])}*${r.x[1]} + ${nm(r.b)}`, hot),
      oe: (r, hot) => lv('o, e', L2s('output and error', 'output, error'), `${r.o}, ${nm(r.e)}`, `1 if net >= 0 · t - o`, hot),
      wb: (w, b, hot, how) => lv('w, b', L2s('weights and bias now', 'ippo weights, bias'), `[${w.join(', ')}], ${b}`, how || '', hot),
      er: (v, hot) => lv('errors', L2s('mistakes in this epoch', 'indha epoch mistakes'), String(v), L2s('+1 per update', 'update-ku +1'), hot),
    };
    const R1 = RUN_AND.rows.filter(r => r.ep === 1);
    const frames = [
      { on: [0, 1], pic: pic([0, 0], 0, -1, 0), vars: [lv('X, T', L2s('inputs and AND targets', 'inputs, AND targets'), '4 rows', L2s('written in the code', 'code-la ezhudhirukku'), true)], cap: ['The four AND rows and their targets 0, 0, 0, 1.', 'Naalu AND rows, avanga targets 0, 0, 0, 1.'] },
      { on: [2, 3, 4], pic: pic([0, 0], 0, -1, 0), vars: [V.wb([0, 0], 0, true, L2s('start at zero', 'zero-la start')), lv('eta', L2s('learning rate', 'learning rate'), '1', '')], cap: ['Start with w = [0, 0], b = 0, η = 1.', 'w = [0, 0], b = 0, η = 1-la start.'] },
      { on: [5, 6], pic: pic([0, 0], 0, -1, 0), vars: [V.ep(1, true), V.er(0)], cap: ['Epoch 1 begins; the error counter is reset to 0.', 'Epoch 1 start; error counter 0-ku reset.'] },
      { on: [7, 8], pic: pic([0, 0], 0, 0, 0), vars: [V.x(R1[0], true), V.net(R1[0], true)], cap: ['Row (0, 0), t = 0: net = 0·0 + 0·0 + 0 = 0.', 'Row (0, 0), t = 0: net = 0·0 + 0·0 + 0 = 0.'] },
      { on: [9, 10], pic: pic([0, 0], 0, 0, 0), vars: [V.net(R1[0]), V.oe(R1[0], true)], cap: ['net = 0 ≥ 0, so o = 1; e = 0 − 1 = −1: a mistake.', 'net = 0 ≥ 0, so o = 1; e = 0 − 1 = −1: mistake.'] },
      { on: [11, 12, 13, 14, 15], pic: pic([0, 0], -1, 0, 0), vars: [V.wb([0, 0], -1, true, 'w + 1·(−1)·(0, 0), b + 1·(−1)'), V.er(1, true)], cap: ['e ≠ 0: the inputs are 0, so the weights stay [0, 0]; the bias becomes −1; errors = 1.', 'e ≠ 0: inputs 0, so weights [0, 0]-aave irukkum; bias −1 aagum; errors = 1.'] },
      { on: [7, 8, 9, 10, 11], pic: pic([0, 0], -1, 1, 0), vars: [V.x(R1[1], true), V.net(R1[1], true), V.oe(R1[1], true)], cap: ['Row (0, 1): net = −1 → o = 0 = t, e = 0: the if-block is skipped.', 'Row (0, 1): net = −1 → o = 0 = t, e = 0: if-block skip.'] },
      { on: [7, 8, 9, 10, 11], pic: pic([0, 0], -1, 2, 0), vars: [V.x(R1[2], true), V.net(R1[2], true), V.oe(R1[2], true)], cap: ['Row (1, 0): net = −1 → o = 0 = t: skipped too.', 'Row (1, 0): net = −1 → o = 0 = t: idhuvum skip.'] },
      { on: [7, 8, 9, 10], pic: pic([0, 0], -1, 3, 0), vars: [V.x(R1[3], true), V.net(R1[3], true), V.oe(R1[3], true)], cap: ['Row (1, 1), t = 1: net = −1 → o = 0; e = +1: a mistake.', 'Row (1, 1), t = 1: net = −1 → o = 0; e = +1: mistake.'] },
      { on: [11, 12, 13, 14, 15], pic: pic([1, 1], 0, 3, 0), vars: [V.wb([1, 1], 0, true, '[0 + 1, 0 + 1], −1 + 1'), V.er(2, true)], cap: ['w = [0 + 1·1·1, 0 + 1·1·1] = [1, 1], b = −1 + 1 = 0; errors = 2.', 'w = [0 + 1·1·1, 0 + 1·1·1] = [1, 1], b = −1 + 1 = 0; errors = 2.'] },
      { on: [16, 17], pic: pic([1, 1], 0, -1, 1), vars: [V.ep(1), V.wb([1, 1], 0), V.er(2, true)], cap: ['End of epoch 1: print "1 [1, 1] 0 2". errors ≠ 0, so no break: next epoch.', 'Epoch 1 mudivu: "1 [1, 1] 0 2" print. errors ≠ 0, so break illa: adutha epoch.'] },
    ];
    RUN_AND.epochs.slice(1).forEach(e => {
      const wrong = RUN_AND.rows.filter(r => r.ep === e.ep && r.e).map(r => `(${r.x.join(', ')})`);
      frames.push({ on: e.errs ? [5, 6, 7, 11, 16, 17] : [5, 6, 7, 16, 17, 18], pic: pic(e.w, e.b, -1, e.ep), vars: [V.ep(e.ep, true), V.wb(e.w, e.b, true, L2s('after the epoch', 'epoch-ku appuram')), V.er(e.errs, true)],
        cap: e.errs ? [`Epoch ${e.ep}: mistakes at ${wrong.join(', ')}. Printed "${outs[e.ep - 1]}".`, `Epoch ${e.ep}: ${wrong.join(', ')}-la mistakes. "${outs[e.ep - 1]}" print.`] : [`Epoch ${e.ep}: every row correct, errors = 0, so <code>break</code>. Printed "${outs[e.ep - 1]}" — the same as the hand table.`, `Epoch ${e.ep}: ovvoru row-um correct, errors = 0, so <code>break</code>. "${outs[e.ep - 1]}" print — hand table-oda adhe.`] });
    });
    return MK.linked(el, frames.map(f => Object.assign({ lines: code }, f)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Perceptron output', R`z = \mathbf{w}\cdot\mathbf{x} + b,\qquad o = \begin{cases}1 & z \ge 0\\ 0 & z < 0\end{cases}`, 'Weighted sum plus bias, then the step. Convention of this topic: z = 0 gives 1.'],
  ['Learning rule', R`w_i \leftarrow w_i + \eta\,(t - o)\,x_i,\qquad b \leftarrow b + \eta\,(t - o)`, 'Changes only on a mistake; e = t − o is +1, 0 or −1 (±2 in the bipolar form).'],
  ['Effect of one update', R`z' = z + \eta\,e\,(\lVert\mathbf{x}\rVert^2 + 1)`, 'The net input on the same point moves in the direction of the error.'],
  ['Decision boundary', R`w_1x_1 + w_2x_2 + b = 0 \iff x_2 = -\frac{w_1x_1 + b}{w_2}`, 'A line (hyperplane); w points to the output-1 side.'],
  ['Convergence theorem', R`\#\text{updates} \le \left(\frac{R}{\gamma}\right)^2,\quad R = \max\lVert\tilde{\mathbf{x}}_i\rVert,\ \gamma = \min_i y_i\,\mathbf{u}\cdot\tilde{\mathbf{x}}_i`, 'Only for linearly separable data; independent of η.'],
  ['XOR is not separable', R`b < 0,\ w_1 + b \ge 0,\ w_2 + b \ge 0 \Rightarrow w_1 + w_2 + b > 0`, 'Contradicts w₁ + w₂ + b < 0 needed for (1, 1).'],
  ['Many classes', R`\hat{y} = \arg\max_k\,(\mathbf{w}_k\cdot\mathbf{x} + b_k)`, 'One perceptron per class (one-vs-rest).'],
];
const PH_TG = {
  'Weighted sum plus bias, then the step. Convention of this topic: z = 0 gives 1.': `Weighted sum + bias, appuram step. Indha topic convention: z = 0 → 1.`,
  'Changes only on a mistake; e = t − o is +1, 0 or −1 (±2 in the bipolar form).': `Mistake-la mattum maarum; e = t − o = +1, 0 illa −1 (bipolar-la ±2).`,
  'The net input on the same point moves in the direction of the error.': `Adhe point-la net input error direction-la nagarum.`,
  'A line (hyperplane); w points to the output-1 side.': `Oru line (hyperplane); w output-1 pakkam point pannum.`,
  'Only for linearly separable data; independent of η.': `Linearly separable data-ku mattum; η-a depend pannaadhu.`,
  'Contradicts w₁ + w₂ + b < 0 needed for (1, 1).': `(1, 1)-ku venum w₁ + w₂ + b < 0-kku ethir.`,
  'One perceptron per class (one-vs-rest).': `Class-ku oru perceptron (one-vs-rest).`,
};

LESSONS.push({
 num: 38, co: 'CO4', k: 'K2', title: 'The perceptron',
 sub: 'Train a perceptron by hand with w ← w + η(t − o)x until it converges, see why it moves the line, why XOR fails, and code it from scratch, with numpy and with scikit-learn',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
