/* Topic 15 · Issues: overfitting and pruning (Unit I · Decision trees · CO1) */
(() => {
const T = s => tex(s, false);
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a;
/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const sum = a => a.reduce((x, y) => x + y, 0);
/* the scikit-learn run of Example 3: make_moons(500, noise 0.35, random_state 0), 70 % train / 30 % test, max_depth = 1 … 12 */
const DEPTH = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const LEAVES = [2, 4, 7, 10, 15, 21, 27, 36, 42, 45, 46, 47];
const TRAIN = [0.803, 0.877, 0.880, 0.880, 0.900, 0.914, 0.934, 0.951, 0.974, 0.986, 0.986, 0.994];
const TEST = [0.787, 0.860, 0.860, 0.860, 0.867, 0.840, 0.827, 0.807, 0.767, 0.780, 0.787, 0.780];
const zoneOfDepth = d => d <= 1 ? 'mid' : d <= 5 ? 'ok' : d <= 7 ? 'mid' : 'bad';
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
/* C4.5 pessimistic error: upper confidence bound of the true error of a node with N examples and E errors */
const pess = (N, E, z) => { const f = E / N; return (f + z * z / (2 * N) + z * Math.sqrt(Math.max(0, f / N - f * f / N + z * z / (4 * N * N)))) / (1 + z * z / N); };
const pessTex = (N, E, z, name) => {
  const f = E / N, a = z * z / (2 * N), inner = Math.max(0, f / N - f * f / N + z * z / (4 * N * N)), b = z * Math.sqrt(inner), c = 1 + z * z / N;
  return { f, a, inner, b, c, e: (f + a + b) / c,
    t1: `f = \\tfrac{${E}}{${N}} = ${f4(f)}`,
    t2: `e${name ? `_{\\text{${name}}}` : ''} = \\dfrac{${f4(f)} + \\frac{${z}^2}{2(${N})} + ${z}\\sqrt{\\frac{${f4(f)}}{${N}} - \\frac{${f4(f)}^2}{${N}} + \\frac{${z}^2}{4(${N})^2}}}{1 + \\frac{${z}^2}{${N}}}`,
    t3: `= \\dfrac{${f4(f)} + ${f4(a)} + ${z}(${f4(Math.sqrt(inner))})}{${f4(c)}} = \\dfrac{${f4(f + a + b)}}{${f4(c)}} = ${f4((f + a + b) / c)}` };
};
/* the cost-complexity example: a loan tree on 100 applicants, counts [Approve, Reject] */
const CC = { t1: [52, 48], t2: [40, 23], t3: [12, 25], t4: [4, 16], t5: [36, 7], t6: [2, 24], t7: [10, 1], t8: [35, 2], t9: [1, 5] };
const SUB = [ /* the nested sequence of pruned trees: leaves, training error R(T) and the α at which it is replaced */
  { k: 'T0', leaves: 5, R: 0.10, from: 0, to: 0.04, en: 'full tree', tg: 'full tree', cut: '—' },
  { k: 'T1', leaves: 4, R: 0.14, from: 0.04, to: 0.09, en: 't5 (Age?) pruned', tg: 't5 (Age?) prune aachu', cut: 't5' },
  { k: 'T2', leaves: 3, R: 0.23, from: 0.09, to: 0.12, en: 't3 (House?) pruned too', tg: 't3 (House?)-um prune', cut: 't3' },
  { k: 'T3', leaves: 2, R: 0.35, from: 0.12, to: 0.13, en: 't2 (Loan?) pruned too', tg: 't2 (Loan?)-um prune', cut: 't2' },
  { k: 'T4', leaves: 1, R: 0.48, from: 0.13, to: Infinity, en: 'only the root (one leaf)', tg: 'root mattum (oru leaf)', cut: 't1' },
];
const subAt = a => SUB.reduce((b, s) => s.R + a * s.leaves <= b.R + a * b.leaves + 1e-9 ? s : b, SUB[0]);

/* ── tree pictures (HTML, uses the .tree / .tnode classes of the lab) ── */
const leafH = (lab, extra = '', style = '') => `<div class="tnode leaf ${lab === 'Yes' || lab === 'Approve' ? 'yes' : 'no'}" style="${style}">${lab}${extra}</div>`;
const nodeH = (name, kids, style = '') => `<div class="tree"><div class="tnode" style="${style}">${name}</div><div class="tkids">${kids.map(([v, sub]) => `<div class="tbranch"><span class="elab">${v}</span>${sub}</div>`).join('')}</div></div>`;
const HOT = 'border-color:#d97706;background:#fff3d6;box-shadow:0 0 0 3px #f6d58b', CUT = 'border-style:dashed;border-color:#d97706;background:#fff3d6';
/* the Play Tennis tree grown on 14 days + 2 noisy days; on = which node to light up; cut = list of pruned nodes ('S' = Temp under Sunny, 'R' = Temp under Rain) */
const ptTree = (on = '', cut = []) => {
  const tS = cut.includes('S') ? leafH('Yes', ' <small>[2,1]</small>', CUT) : nodeH('Temp? <small>[2,1]</small>', [['Hot', leafH('No')], ['Mild', leafH('Yes')], ['Cool', leafH('Yes')]], on === 'S' ? HOT : '');
  const tR = cut.includes('R') ? leafH('No', ' <small>[1,2]</small>', CUT) : nodeH('Temp? <small>[1,2]</small>', [['Hot', leafH('Yes')], ['Mild', leafH('No')], ['Cool', leafH('No')]], on === 'R' ? HOT : '');
  return nodeH('Outlook? <small>[10,6]</small>', [
    ['Sunny', nodeH('Humidity? <small>[2,4]</small>', [['High', leafH('No')], ['Normal', tS]], on === 'H' ? HOT : '')],
    ['Overcast', leafH('Yes')],
    ['Rain', nodeH('Wind? <small>[4,2]</small>', [['Weak', leafH('Yes')], ['Strong', tR]], on === 'W' ? HOT : '')]], on === 'O' ? HOT : '');
};
/* the loan tree of the cost-complexity example; cut = pruned node names */
const ccTree = (cut = [], on = '') => {
  const lab = c => c[0] >= c[1] ? 'Approve' : 'Reject', cnt = n => ` <small>[${CC[n][0]},${CC[n][1]}]</small>`;
  const L = n => leafH(lab(CC[n]), cnt(n), cut.includes(n) ? CUT : '');
  if (cut.includes('t1')) return L('t1');
  const t5 = cut.includes('t5') ? L('t5') : nodeH('t5 Age &lt; 25?' + cnt('t5'), [['yes', L('t9')], ['no', L('t8')]], on === 't5' ? HOT : '');
  const t2 = cut.includes('t2') ? L('t2') : nodeH('t2 Old loan?' + cnt('t2'), [['yes', L('t4')], ['no', t5]], on === 't2' ? HOT : '');
  const t3 = cut.includes('t3') ? L('t3') : nodeH('t3 Own house?' + cnt('t3'), [['yes', L('t7')], ['no', L('t6')]], on === 't3' ? HOT : '');
  return nodeH('t1 Income high?' + cnt('t1'), [['yes', t2], ['no', t3]], on === 't1' ? HOT : '');
};

/* the word box: English and Thanglish side by side (the page shows one) */
const wordBox = (w, plain, maths, ml, tg) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });

/* ---------- Idea 1: real life first ---------- */
const STORY_EN = `
    <p class="big">Two friends prepare for the university exam with the <b>same 5 old question papers</b>. One week before the exam they write a model test made from those old papers. Then they write the real exam, which has <b>new questions</b>.</p>
    <div class="story2">
      <div class="sq bad"><b>Ravi memorises every answer, word by word</b>
        <div class="grp2"><div>Model test (old papers)<br><b style="font-size:1.4em">100 %</b></div><div>Real exam (new questions)<br><b style="font-size:1.4em;color:var(--red)">55 %</b></div></div>
        <p class="stepinfo">He even memorised the <b>printing mistakes</b> in the old answer key. Perfect on what he has seen, poor on anything new. <b>Gap = 45 marks.</b></p></div>
      <div class="sq good"><b>Priya learns the main ideas and skips the tiny details</b>
        <div class="grp2"><div>Model test (old papers)<br><b style="font-size:1.4em">85 %</b></div><div>Real exam (new questions)<br><b style="font-size:1.4em;color:var(--acc)">82 %</b></div></div>
        <p class="stepinfo">A slightly lower model-test score, but almost the same marks on new questions. <b>Gap = 3 marks.</b></p></div>
    </div>
    <div class="remember"><b>Ravi has overfitted the old papers.</b> A decision tree does the same thing when it keeps asking questions until every training example is in its own pure leaf: it memorises the noise. In this topic you learn to <b>spot</b> overfitting (training vs test accuracy) and to <b>cure</b> it by <b>pruning</b> the tree: stop early, reduced-error pruning, rule post-pruning, C4.5's pessimistic estimate and CART's cost-complexity pruning.</div>
    <p style="margin:12px 0 4px"><b>Where this matters:</b></p>
    <div class="uses"><div>🩺 <b>Hospital</b>: a tree that memorises 200 old patients misdiagnoses the 201st.</div><div>🏦 <b>Bank loan</b>: rules learnt from a few odd customers reject good new ones.</div><div>📧 <b>Spam filter</b>: a rule for one strange email blocks normal mail.</div><div>🏏 <b>Cricket</b>: "he scored 100 on a Tuesday, so pick him on Tuesdays" is a pattern in the noise.</div></div>`;
const STORY_TG = `
    <p class="big">Rendu friends university exam-ku <b>ore 5 old question papers</b> vechu prepare panraanga. Exam-ku oru vaaram munnaadi andha old papers-la irundhu oru model test ezhudhuraanga. Appuram <b>pudhu questions</b> irukura real exam ezhudhuraanga.</p>
    <div class="story2">
      <div class="sq bad"><b>Ravi ovvoru answer-ayum word by word mugappaadam pannuraan</b>
        <div class="grp2"><div>Model test (old papers)<br><b style="font-size:1.4em">100 %</b></div><div>Real exam (pudhu questions)<br><b style="font-size:1.4em;color:var(--red)">55 %</b></div></div>
        <p class="stepinfo">Old answer key-la irundha <b>printing mistakes</b>-ayum kooda mugappaadam pannittaan. Paatha questions-la perfect, pudhusaa enna vandhaalum mosam. <b>Gap = 45 marks.</b></p></div>
      <div class="sq good"><b>Priya main ideas-a purinjukittu, chinna chinna details-a vittudraa</b>
        <div class="grp2"><div>Model test (old papers)<br><b style="font-size:1.4em">85 %</b></div><div>Real exam (pudhu questions)<br><b style="font-size:1.4em;color:var(--acc)">82 %</b></div></div>
        <p class="stepinfo">Model test-la konjam kammi, aana pudhu questions-la kittatthatta adhe marks. <b>Gap = 3 marks.</b></p></div>
    </div>
    <div class="remember"><b>Ravi old papers-a overfit pannittaan.</b> Decision tree-um ovvoru training example-um thani pure leaf-la poga varaikkum questions kettukitte irundha idhe dhaan nadakkum: noise-a mugappaadam pannidum. Indha topic-la overfitting-a <b>kandupidikka</b> (training vs test accuracy), adha tree-a <b>prune</b> panni <b>cure</b> panna kathukkuveenga: seekiram nirutthuradhu, reduced-error pruning, rule post-pruning, C4.5 pessimistic estimate, CART cost-complexity pruning.</div>
    <p style="margin:12px 0 4px"><b>Idhu enga mukkiyam:</b></p>
    <div class="uses"><div>🩺 <b>Hospital</b>: 200 old patients-a mugappaadam panna tree 201-aavadhu patient-a thappa diagnose pannum.</div><div>🏦 <b>Bank loan</b>: konjam odd customers-la irundhu kathukitta rules nalla pudhu customers-a reject pannum.</div><div>📧 <b>Spam filter</b>: oru strange email-ukkaaga potta rule normal mail-a block pannum.</div><div>🏏 <b>Cricket</b>: "Tuesday 100 adichaan, so Tuesday mattum select pannu" — idhu noise-la irukura pattern.</div></div>`;
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? Memorising vs understanding', b: STORY_EN, tb: STORY_TG,
  help: { say: 'Scoring well on the examples you practised on does not mean you will score well on new ones. The difference between the two scores tells you how much was memorised.',
    words: [['Training data', 'the examples used to learn (the old papers)'], ['Test data', 'new examples, never seen while learning (the real exam)'], ['Overfitting', 'very good on the training data, clearly worse on new data'], ['Gap', 'training score − test score']],
    steps: [['Ravi: training (model test) and test (real exam) scores.', R`100\% \text{ and } 55\%`], ['His gap:', R`100 - 55 = 45 \text{ marks}`], ['Priya: training and test scores.', R`85\% \text{ and } 82\%`], ['Her gap:', R`85 - 82 = 3 \text{ marks}`], ['Who generalises better? The one with the higher score on NEW questions.', R`82\% > 55\% \;\Rightarrow\; \text{Priya}`]],
    answer: 'Ravi overfits (gap 45). Priya generalises (gap 3) and wins on new questions, although her training score is lower.',
    tg: { say: 'Practice panna examples-la nalla marks vaangradhu, pudhu examples-la-yum nalla marks varum nu artham illa. Rendu score-ukkum irukura vidhyaasam evlo mugappaadam nu sollum.',
      steps: ['Ravi: training (model test), test (real exam) scores.', 'Avanoda gap:', 'Priya: training, test scores.', 'Avaloda gap:', 'Yaar nalla generalise panraanga? PUDHU questions-la adhiga score vaangravanga.'],
      answer: 'Ravi overfit (gap 45). Priya generalise pannraa (gap 3), training score kammi-aa irundhaalum pudhu questions-la jeyikkiraa.' } },
  check: { q: 'Which student behaves like an overfitted decision tree?', opts: [['Ravi: 100 % on old papers, 55 % on new', 'Ravi: old papers 100 %, pudhusu 55 %'], ['Priya: 85 % on old papers, 82 % on new', 'Priya: old papers 85 %, pudhusu 82 %'], ['Both equally', 'Rendu perum same']], ans: 0,
    why: 'Overfitting = excellent on the training data but much worse on new data. Ravi\'s gap is 45 marks.', hint: 'Look at the gap between the two scores, not at the training score alone.',
    tg: { q: 'Endha student overfit aana decision tree maadhiri nadandhukuraanga?', why: 'Overfitting = training data-la super, pudhu data-la romba mosam. Ravi gap 45 marks.', hint: 'Training score mattum paakkaadheenga; rendu score-ukkum irukura gap-a paarunga.' } } };

/* ---------- Idea 2: maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`f = \dfrac{E}{N}`, 'f = E / N', 'observed error rate of the node on its training examples', 'node-oda training examples-la observed error rate'],
  ['#6d4bc2', R`\dfrac{z^2}{2N}`, 'a = f + z * z / (2 * N)', 'shift f up a little (small N = bigger shift)', 'f-a konjam mela thallu (N chinnadhu na adhiga shift)'],
  ['#c9403a', R`z\sqrt{\tfrac{f}{N} - \tfrac{f^2}{N} + \tfrac{z^2}{4N^2}}`, 'b = z * math.sqrt(f / N - f * f / N + z * z / (4 * N * N))', 'z standard deviations of uncertainty', 'z standard deviations alavu uncertainty'],
  ['#d97706', R`1 + \dfrac{z^2}{N}`, 'c = 1 + z * z / N', 'the denominator of the upper bound', 'upper bound-oda denominator'],
  ['#0f766e', R`e = \dfrac{f + \frac{z^2}{2N} + z\sqrt{\cdots}}{1 + \frac{z^2}{N}}`, 'return (a + b) / c', 'pessimistic (upper-bound) error of the node', 'node-oda pessimistic (upper-bound) error'],
  ['#2e44b8', R`\sum_i \tfrac{N_i}{N}\, e_i`, 'sum(n * pessimistic(n, e) for n, e in leaves) / total', 'estimate for the whole subtree: leaves weighted by size', 'full subtree estimate: leaves-a size-aal weight panni'],
  ['#0f766e', R`e_{\text{leaf}} \le e_{\text{subtree}} \Rightarrow \text{prune}`, 'if parent <= subtree: print("PRUNE")', 'replace the subtree by a leaf if the leaf is not worse', 'leaf mosam illa-na subtree-a leaf-aa maathu'],
  ['#6d4bc2', R`g(t) = \dfrac{R(t) - R(T_t)}{|T_t| - 1}`, 'alpha = (R_t - R_sub) / (leaves - 1)', 'effective α of node t (cost-complexity)', 'node t-oda effective α (cost-complexity)'],
  ['#c9403a', R`\text{acc}_{val}(T') \ge \text{acc}_{val}(T)`, 'if best_acc >= acc: tree = pruned(...)', 'reduced-error pruning: prune when the validation accuracy does not drop', 'reduced-error pruning: validation accuracy korayalana prune'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every part of the pruning formulas is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the formulas with the line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, formula-voda ovvoru piece-ayum adha kandupidikura line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Pattern:</b> every pruning method compares two numbers: the quality of the subtree and the quality of a single leaf in its place. Reduced-error pruning measures quality on a validation set; C4.5 uses a pessimistic estimate on the training data; CART adds a price α per leaf.', '<b>Pattern:</b> ella pruning method-um rendu numbers-a compare pannum: subtree-oda quality, adhukku badhila oru leaf vecha quality. Reduced-error pruning validation set-la measure pannum; C4.5 training data-la pessimistic estimate; CART ovvoru leaf-ukkum α vilai podum.')}</div>`,
  help: { say: 'Each formula becomes one or two lines: a fraction becomes a division, a square root becomes math.sqrt, a sum over leaves becomes sum(...), and "prune if not worse" becomes an if with <=.',
    steps: [['f = E / N for a leaf with 6 examples and 2 errors:', R`f = 2/6 = 0.3333`], ['a = f + z²/(2N) with z = 0.69:', R`a = 0.3333 + 0.0397 = 0.3730`], ['b = z·√(…):', R`b = 0.69 \times 0.2009 = 0.1386`], ['c = 1 + z²/N:', R`c = 1.0794`], ['return (a + b) / c:', R`e = 0.5116 / 1.0794 = 0.4740`]],
    answer: 'pessimistic(6, 2) = 0.474: every line of code is one piece of the formula.',
    tg: { say: 'Ovvoru formula-vum oru rendu lines aagum: fraction → division, square root → math.sqrt, leaves mela sum → sum(...), "mosam illa-na prune" → <= vecha if.',
      steps: ['6 examples, 2 errors irukura leaf-ku f = E / N:', 'z = 0.69-oda a = f + z²/(2N):', 'b = z·√(…):', 'c = 1 + z²/N:', 'return (a + b) / c:'],
      answer: 'pessimistic(6, 2) = 0.474: code-la ovvoru line-um formula-voda oru piece.' } },
  check: { q: 'In the code, which line is the square-root part of the pessimistic formula?', opts: ['<code>a = f + z * z / (2 * N)</code>', '<code>b = z * math.sqrt(f / N - f * f / N + z * z / (4 * N * N))</code>', '<code>c = 1 + z * z / N</code>'], ans: 1,
    why: 'The term z·√(f/N − f²/N + z²/4N²) is computed in b with math.sqrt.', hint: 'Look for math.sqrt.',
    tg: { q: 'Code-la pessimistic formula-voda square-root part endha line?', why: 'z·√(f/N − f²/N + z²/4N²) term-a b-la math.sqrt vechu kandupidikkrom.', hint: 'math.sqrt irukura line-a thedunga.' } } };

/* ---------- Idea 3: fill in the working, box by box ---------- */
const FILL = [
  { lv: 'b', t: 'Pessimistic error of a node', q: 'A node covers <b>N = 14</b> training examples and misclassifies <b>E = 5</b>. Find its C4.5 pessimistic error with <b>z = 0.69</b>, one step at a time (4 decimal places).',
    steps: [{ l: 'Observed error rate:', pre: R`f = \tfrac{5}{14} =`, ans: 0.3571, hint: '5 ÷ 14.' },
      { l: 'Shift term:', pre: R`\tfrac{z^2}{2N} = \tfrac{0.4761}{28} =`, ans: 0.017, hint: '0.69² = 0.4761; divide by 2 × 14 = 28.' },
      { l: 'Square root:', pre: R`\sqrt{\tfrac{f}{N} - \tfrac{f^2}{N} + \tfrac{z^2}{4N^2}} =`, ans: 0.1304, hint: '0.02551 − 0.00911 + 0.00061 = 0.01701; its square root.' },
      { l: 'Numerator:', pre: R`0.3571 + 0.0170 + 0.69 \times 0.1304 =`, ans: 0.4641, hint: '0.69 × 0.1304 = 0.0900. Add the three parts.' },
      { l: 'Denominator:', pre: R`1 + \tfrac{0.4761}{14} =`, ans: 1.034, hint: '0.4761 ÷ 14 = 0.0340.' },
      { l: 'Pessimistic error:', pre: R`e = \tfrac{0.4641}{1.0340} =`, ans: 0.4489, hint: 'Divide the numerator by the denominator.' }],
    answer: 'e = 0.449: the node is expected to be wrong on about 45 % of new examples (observed only 36 %).',
    tg: { t: 'Oru node-oda pessimistic error', q: 'Oru node <b>N = 14</b> training examples-a cover pannudhu, <b>E = 5</b> thappu. <b>z = 0.69</b> vechu adhoda C4.5 pessimistic error-a step by step kandupidinga (4 decimal places).',
      steps: ['Observed error rate:', 'Shift term:', 'Square root:', 'Numerator:', 'Denominator:', 'Pessimistic error:'],
      hints: ['5 ÷ 14.', '0.69² = 0.4761; 2 × 14 = 28-aal divide pannunga.', '0.02551 − 0.00911 + 0.00061 = 0.01701; adhoda square root.', '0.69 × 0.1304 = 0.0900. Moonu parts-ayum add pannunga.', '0.4761 ÷ 14 = 0.0340.', 'Numerator-a denominator-aal divide pannunga.'],
      answer: 'e = 0.449: pudhu examples-la kittatthatta 45 % thappu aagum nu expect pannrom (observed 36 % dhaan).' } },
  { lv: 'a', t: 'Weakest link (cost-complexity)', q: 'In the loan tree (100 applicants), node <b>t5</b> makes <b>7</b> errors as a leaf; its two leaves make <b>2 + 1</b> errors. The full tree T0 has 5 leaves and R(T0) = 0.10; T1 (t5 pruned) has 4 leaves and R(T1) = 0.14. Find the effective α of t5 and compare the trees at <b>α = 0.05</b>.',
    steps: [{ l: 'Error rate of t5 as a leaf:', pre: R`R(t_5) = \tfrac{7}{100} =`, ans: 0.07, hint: 'Errors ÷ all 100 training examples.' },
      { l: 'Error rate of the subtree under t5:', pre: R`R(T_{t_5}) = \tfrac{2+1}{100} =`, ans: 0.03, hint: 'Add the errors of its two leaves.' },
      { l: 'Effective α:', pre: R`g(t_5) = \tfrac{0.07 - 0.03}{2 - 1} =`, ans: 0.04, hint: 'Divide by (number of leaves − 1).' },
      { l: 'Cost of the full tree at α = 0.05:', pre: R`R_\alpha(T_0) = 0.10 + 0.05 \times 5 =`, ans: 0.35, hint: 'R + α × leaves.' },
      { l: 'Cost of T1 at α = 0.05:', pre: R`R_\alpha(T_1) = 0.14 + 0.05 \times 4 =`, ans: 0.34, hint: 'R + α × leaves.' }],
    answer: 'g(t5) = 0.04. At α = 0.05 > 0.04 the pruned tree T1 is cheaper (0.34 < 0.35), so t5 is pruned.',
    tg: { t: 'Weakest link (cost-complexity)', q: 'Loan tree-la (100 applicants) node <b>t5</b> leaf-aa irundha <b>7</b> errors; adhoda rendu leaves <b>2 + 1</b> errors. Full tree T0-ku 5 leaves, R(T0) = 0.10; T1-ku (t5 prune) 4 leaves, R(T1) = 0.14. t5-oda effective α kandupidichu, <b>α = 0.05</b>-la trees-a compare pannunga.',
      steps: ['t5 leaf-aa irundha error rate:', 't5-ku keezha irukura subtree error rate:', 'Effective α:', 'α = 0.05-la full tree cost:', 'α = 0.05-la T1 cost:'],
      hints: ['Errors ÷ ella 100 training examples.', 'Rendu leaves errors-ayum add pannunga.', '(leaves ennikkai − 1)-aal divide pannunga.', 'R + α × leaves.', 'R + α × leaves.'],
      answer: 'g(t5) = 0.04. α = 0.05 > 0.04, so prune panna T1 cost kammi (0.34 < 0.35): t5 prune aagum.' } },
  { lv: 'b', t: 'One step of reduced-error pruning', q: 'A tree is right on <b>7 of 10</b> validation days. The node "Temp?" under Sunny → Normal is reached by <b>3</b> validation days; the tree gets <b>1</b> of them right. As a leaf (majority Yes) it would get all <b>3</b> right. Find the validation accuracy before and after pruning this node.',
    steps: [{ l: 'Accuracy before:', pre: R`\tfrac{7}{10} =`, ans: 0.7, hint: 'Right ÷ all validation days.' },
      { l: 'Days right under the node now:', pre: R`\text{right now} =`, ans: 1, hint: 'Given in the question.' },
      { l: 'Days right under the node as a leaf:', pre: R`\text{right as leaf} =`, ans: 3, hint: 'Given in the question.' },
      { l: 'Total right after pruning:', pre: R`7 - 1 + 3 =`, ans: 9, hint: 'Remove the old count of that node, add the new one. Other days do not change.' },
      { l: 'Accuracy after:', pre: R`\tfrac{9}{10} =`, ans: 0.9, hint: 'Right ÷ 10.' }],
    answer: 'Accuracy rises from 0.70 to 0.90, so this node is pruned.',
    tg: { t: 'Reduced-error pruning-oda oru step', q: 'Oru tree <b>10-la 7</b> validation days-la correct. Sunny → Normal-ku keezha irukura "Temp?" node-a <b>3</b> validation days reach pannudhu; tree adhula <b>1</b> dhaan correct. Leaf-aa (majority Yes) irundha moonum <b>3</b> correct. Indha node-a prune panradhukku munnaadi, appuram validation accuracy kandupidinga.',
      steps: ['Munnaadi accuracy:', 'Ippo node-ku keezha correct days:', 'Leaf-aa irundha correct days:', 'Prune-ku appuram mottha correct:', 'Appuram accuracy:'],
      hints: ['Correct ÷ ella validation days.', 'Question-la kuduthirukku.', 'Question-la kuduthirukku.', 'Andha node-oda pazhaya count-a eduthutu pudhu count-a podunga. Matha days maaradhu.', 'Correct ÷ 10.'],
      answer: 'Accuracy 0.70-la irundhu 0.90 aagudhu, so indha node prune aagum.' } },
];

/* ---------- Idea 4: the project, reduced-error pruning of a whole tree ---------- */
const REP_TREE_PY = `import copy

# an inner node: {"attr": question, "counts": [yes, no] of its training days, "kids": {answer: subtree}}
# a leaf: "Yes" or "No"
tree = {"attr": "Outlook", "counts": [10, 6], "kids": {
    "Sunny": {"attr": "Humidity", "counts": [2, 4], "kids": {
        "High": "No",
        "Normal": {"attr": "Temp", "counts": [2, 1], "kids": {"Hot": "No", "Mild": "Yes", "Cool": "Yes"}}}},
    "Overcast": "Yes",
    "Rain": {"attr": "Wind", "counts": [4, 2], "kids": {
        "Weak": "Yes",
        "Strong": {"attr": "Temp", "counts": [1, 2], "kids": {"Hot": "Yes", "Mild": "No", "Cool": "No"}}}}}}

cols = ["Outlook", "Temp", "Humidity", "Wind"]
valid = [
    ["Sunny", "Hot", "Normal", "Weak", "Yes"],
    ["Sunny", "Hot", "Normal", "Strong", "Yes"],
    ["Sunny", "Mild", "High", "Weak", "No"],
    ["Overcast", "Hot", "High", "Strong", "Yes"],
    ["Overcast", "Cool", "Normal", "Weak", "Yes"],
    ["Rain", "Hot", "High", "Strong", "No"],
    ["Rain", "Mild", "Normal", "Weak", "Yes"],
    ["Rain", "Cool", "Normal", "Strong", "No"],
    ["Sunny", "Cool", "Normal", "Weak", "Yes"],
    ["Rain", "Mild", "High", "Weak", "Yes"],
]`;
const REP_FUN_PY = `def classify(node, row):
    while isinstance(node, dict):
        node = node["kids"][row[cols.index(node["attr"])]]
    return node

def accuracy(node, rows):
    right = sum(1 for r in rows if classify(node, r) == r[-1])
    return right / len(rows)

def inner_nodes(node, path=()):
    if not isinstance(node, dict):
        return []
    found = [path]
    for value, sub in node["kids"].items():
        found = found + inner_nodes(sub, path + (value,))
    return found

def pruned(node, path):
    new = copy.deepcopy(node)
    parent, target = None, new
    for value in path:
        parent, target = target, target["kids"][value]
    yes, no = target["counts"]
    leaf = "Yes" if yes >= no else "No"
    if parent is None:
        return leaf
    parent["kids"][path[-1]] = leaf
    return new`;
const PROJ_GIVEN = `def classify(node, row):
    while isinstance(node, dict):
        node = node["kids"][row[cols.index(node["attr"])]]
    return node

def inner_nodes(node, path=()):
    # the path (list of answers from the root) of every inner node
    if not isinstance(node, dict):
        return []
    found = [path]
    for value, sub in node["kids"].items():
        found = found + inner_nodes(sub, path + (value,))
    return found

valid2 = [["Rain", "Mild", "High", "Strong", "Yes"], ["Rain", "Cool", "Normal", "Strong", "Yes"],
          ["Sunny", "Hot", "High", "Weak", "No"], ["Overcast", "Hot", "High", "Weak", "Yes"]]`;
const PROJ_TAIL = `
final, acc = rep(tree, valid)
print("Final validation accuracy:", acc)
print(final)`;
const PROJECT = { label: 'Project', title: 'Reduced-error pruning of a whole tree',
  story: 'A tree was grown on 14 Play Tennis days plus <b>2 noisy days</b>, until every leaf was pure. It has two extra "Temp?" nodes that only fit the noise. You have 10 <b>validation</b> days that the tree never saw. Write the pruning program a library would run: try every node, keep the best prune, stop when every prune hurts.',
  task: 'Complete three functions. <code>accuracy(node, rows)</code>: the share of rows the tree classifies correctly. <code>pruned(node, path)</code>: a <b>copy</b> of the tree where the inner node at <code>path</code> is replaced by a leaf with its majority class (use <code>counts</code>; ties → "Yes"; the root path <code>()</code> returns just the leaf). <code>rep(node, rows)</code>: reduced-error pruning; return <code>(final_tree, final_accuracy)</code>.',
  table: `<table class="t"><tr><th>Node (path)</th><th>training counts [Yes, No]</th><th>leaf if pruned</th></tr><tr><td>() Outlook</td><td>[10, 6]</td><td>Yes</td></tr><tr><td>("Sunny",) Humidity</td><td>[2, 4]</td><td>No</td></tr><tr><td>("Sunny", "Normal") Temp</td><td>[2, 1]</td><td>Yes</td></tr><tr><td>("Rain",) Wind</td><td>[4, 2]</td><td>Yes</td></tr><tr><td>("Rain", "Strong") Temp</td><td>[1, 2]</td><td>No</td></tr></table>`,
  starter: `${REP_TREE_PY}

${PROJ_GIVEN}

def accuracy(node, rows):
    # share of rows where classify(node, row) equals the label row[-1]
    return 0

def pruned(node, path):
    # 1. new = copy.deepcopy(node); walk down the path, remembering the parent
    # 2. leaf = "Yes" if yes >= no else "No"  (counts of the target node)
    # 3. root (path == ()): return leaf; else put the leaf in the parent and return new
    return node

def rep(node, rows):
    acc = accuracy(node, rows)
    # while node is a dict:
    #   try pruned(node, p) for every p in inner_nodes(node); keep the best accuracy
    #   if the best is LOWER than acc: stop; else prune it and update acc
    return node, acc
${PROJ_TAIL}`,
  sol: `${REP_TREE_PY}

${PROJ_GIVEN}

def accuracy(node, rows):
    right = sum(1 for r in rows if classify(node, r) == r[-1])
    return right / len(rows)

def pruned(node, path):
    new = copy.deepcopy(node)
    parent, target = None, new
    for value in path:
        parent, target = target, target["kids"][value]
    yes, no = target["counts"]
    leaf = "Yes" if yes >= no else "No"
    if parent is None:
        return leaf
    parent["kids"][path[-1]] = leaf
    return new

def rep(node, rows):
    acc = accuracy(node, rows)
    while isinstance(node, dict):
        best_path, best_acc = None, -1
        for path in inner_nodes(node):
            a = accuracy(pruned(node, path), rows)
            if a > best_acc:
                best_path, best_acc = path, a
        if best_acc < acc:
            break
        node = pruned(node, best_path)
        acc = best_acc
    return node, acc
${PROJ_TAIL}`,
  input: '',
  tests: [['accuracy of the full tree is 0.7', 'abs(accuracy(tree, valid) - 0.7) < 1e-9'],
    ['pruned() puts a Yes leaf at Sunny > Normal and leaves the original tree unchanged', "isinstance(pruned(tree, ('Sunny', 'Normal')), dict) and pruned(tree, ('Sunny', 'Normal'))['kids']['Sunny']['kids']['Normal'] == 'Yes' and isinstance(tree['kids']['Sunny']['kids']['Normal'], dict)"],
    ['pruning the root gives the leaf Yes', "pruned(tree, ()) == 'Yes'"],
    ['final accuracy is 1.0', 'acc == 1.0'],
    ['both noisy Temp nodes are gone, Humidity and Wind stay', "isinstance(final, dict) and final['kids']['Sunny']['kids'] == {'High': 'No', 'Normal': 'Yes'} and final['kids']['Rain']['kids'] == {'Weak': 'Yes', 'Strong': 'No'}"],
    ['another validation set gives another tree', "rep(tree, valid2) == ({'attr': 'Outlook', 'counts': [10, 6], 'kids': {'Sunny': 'No', 'Overcast': 'Yes', 'Rain': 'Yes'}}, 1.0)"],
    ['prints the final accuracy', /Final validation accuracy:\s*1\.0/]],
  hint: 'accuracy: sum(1 for r in rows if classify(node, r) == r[-1]) / len(rows). pruned: deepcopy, walk the path with parent/target, leaf from target["counts"]. rep: while isinstance(node, dict): loop over inner_nodes(node), keep best_path / best_acc; if best_acc &lt; acc: break; node = pruned(node, best_path); acc = best_acc.',
  tg: { story: '14 Play Tennis days + <b>2 noisy days</b> vechu, ovvoru leaf-um pure aagura varaikkum oru tree valarthaanga. Adhula noise-ukkaaga mattum irukura rendu extra "Temp?" nodes irukku. Tree paakkaadha 10 <b>validation</b> days unga kitta irukku. Oru library run panra pruning program-a ezhudhunga: ovvoru node-ayum try pannunga, best prune-a vechukonga, ella prune-um accuracy-a korachaa nirutthunga.',
    task: 'Moonu functions complete pannunga. <code>accuracy(node, rows)</code>: tree correct-aa classify panra rows pangu. <code>pruned(node, path)</code>: tree-oda <b>copy</b>, adhula <code>path</code>-la irukura inner node-a adhoda majority class leaf-aa maathunga (<code>counts</code> use pannunga; tie → "Yes"; root path <code>()</code>-ku leaf mattum return). <code>rep(node, rows)</code>: reduced-error pruning; <code>(final_tree, final_accuracy)</code> return pannunga.',
    plan: '(1) accuracy: correct rows count ÷ mottha rows. (2) pruned: deepcopy → path vazhiya parent/target-a nagatthu → counts-la irundhu leaf → parent-la podu. (3) rep: loop — ovvoru inner node-ukkum pruned tree accuracy → best → best < acc na stop, illa-na prune panni acc update.',
    hint: 'accuracy: sum(1 for r in rows if classify(node, r) == r[-1]) / len(rows). pruned: deepcopy, parent/target vechu path-la nada, target["counts"]-la irundhu leaf. rep: while isinstance(node, dict): inner_nodes(node) mela loop, best_path / best_acc vechukonga; best_acc &lt; acc na break; node = pruned(node, best_path); acc = best_acc.' } };

/* ---------- Idea 5: mistakes this topic's code often has ---------- */
const ALERTS = [
  { code: /accuracy\s*\(\s*\w+\s*,\s*train/, en: 'You measure the pruned tree on the <b>training</b> data. Pruning can never raise training accuracy, so nothing would be pruned. Use the <b>validation</b> rows.', tg: 'Pruned tree-a <b>training</b> data-la measure pannureenga. Pruning training accuracy-a eppovum yetthaadhu, so edhuvum prune aagaadhu. <b>Validation</b> rows use pannunga.' },
  { code: /best_acc\s*<=\s*acc\b/, en: 'You stop when the best prune is <b>equally</b> good. Reduced-error pruning removes a node when the tree is <b>no worse</b>: stop only when <code>best_acc &lt; acc</code>.', tg: 'Best prune <b>same</b> accuracy kudutthaalum stop pannureenga. Reduced-error pruning tree <b>mosam aagalana</b> node-a eduthudum: <code>best_acc &lt; acc</code> aanaa mattum stop.' },
  { code: /def pruned/, no: /deepcopy|copy\s*\(/, en: 'Your <code>pruned</code> changes the <b>original</b> tree while testing a candidate, so the next candidates are tested on a damaged tree. Start with <code>new = copy.deepcopy(node)</code>.', tg: 'Unga <code>pruned</code> oru candidate-a test pannum bodhe <b>original</b> tree-a maathudhu, so adutha candidates kettupona tree-la test aagudhu. <code>new = copy.deepcopy(node)</code>-la start pannunga.' },
  { code: /\/\s*\(?\s*leaves\s*\)?\s*(?:$|[^\s-])/m, en: 'The effective α divides by <b>(number of leaves − 1)</b>, not by the number of leaves: pruning a subtree with |T_t| leaves removes |T_t| − 1 of them.', tg: 'Effective α <b>(leaves ennikkai − 1)</b>-aal divide aagum, leaves ennikkai-aal illa: |T_t| leaves irukura subtree-a prune panna |T_t| − 1 leaves dhaan kora-yum.' },
  { code: /math\.sqrt\s*\(\s*f\s*\*\s*\(\s*1\s*-\s*f\s*\)\s*\/\s*N\s*\)/, en: 'That is the simple normal bound f + z√(f(1 − f)/N). C4.5\'s formula also has <b>z²/(2N)</b> in the numerator, <b>z²/(4N²)</b> inside the root and divides by <b>1 + z²/N</b>; it works even when f = 0.', tg: 'Idhu simple normal bound f + z√(f(1 − f)/N). C4.5 formula-la numerator-la <b>z²/(2N)</b>, root-kulla <b>z²/(4N²)</b>, appuram <b>1 + z²/N</b>-aal divide-um irukku; f = 0-na kooda work aagum.' },
  { code: /train_test_split\s*\(/, no: /random_state/, en: '<code>train_test_split</code> without <code>random_state</code> gives a different split on every run, so your accuracies change. Add <code>random_state=0</code>.', tg: '<code>random_state</code> illaama <code>train_test_split</code> ovvoru run-layum vera split kudukkum, so accuracies maarum. <code>random_state=0</code> podunga.' },
  { code: /return\s+node\s*,\s*acc\s*$/m, no: /^\s*while/m, en: '<code>rep</code> returns at once: write the <code>while</code> loop that tries every inner node, prunes the best one and repeats.', tg: '<code>rep</code> udane return aagudhu: ovvoru inner node-ayum try panni, best-a prune panni, repeat panra <code>while</code> loop ezhudhunga.' },
];

const DEPTH_TABLE = `<table class="t mini"><tr><th>max_depth</th><th>leaves</th><th>train acc</th><th>test acc</th><th>gap</th><th>zone</th></tr>${DEPTH.map((d, i) => `<tr${d === 5 ? ' style="background:#e7f6f1"' : ''}><td>${d}</td><td>${LEAVES[i]}</td><td>${TRAIN[i].toFixed(3)}</td><td>${TEST[i].toFixed(3)}${d === 5 ? ' ★' : ''}</td><td>${(TRAIN[i] - TEST[i]).toFixed(3)}</td><td>${ZI[zoneOfDepth(d)]}</td></tr>`).join('')}</table>`;
const VALID_TABLE = `<table class="t mini"><tr><th>#</th><th>Outlook</th><th>Temp</th><th>Humidity</th><th>Wind</th><th>Play</th><th>tree says</th></tr>${[
  ['Sunny', 'Hot', 'Normal', 'Weak', 'Yes', 'No ✗'], ['Sunny', 'Hot', 'Normal', 'Strong', 'Yes', 'No ✗'], ['Sunny', 'Mild', 'High', 'Weak', 'No', 'No ✓'], ['Overcast', 'Hot', 'High', 'Strong', 'Yes', 'Yes ✓'], ['Overcast', 'Cool', 'Normal', 'Weak', 'Yes', 'Yes ✓'],
  ['Rain', 'Hot', 'High', 'Strong', 'No', 'Yes ✗'], ['Rain', 'Mild', 'Normal', 'Weak', 'Yes', 'Yes ✓'], ['Rain', 'Cool', 'Normal', 'Strong', 'No', 'No ✓'], ['Sunny', 'Cool', 'Normal', 'Weak', 'Yes', 'Yes ✓'], ['Rain', 'Mild', 'High', 'Weak', 'Yes', 'Yes ✓']].map((r, i) => `<tr><td>V${i + 1}</td>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
const ROUNDS_TABLE = `<table class="t mini"><tr><th>node replaced by a leaf</th><th>leaf</th><th>round 1</th><th>round 2</th><th>round 3</th></tr>
  <tr><td>none (current tree)</td><td>—</td><td>7/10 = 0.70</td><td>9/10 = 0.90</td><td>10/10 = 1.00</td></tr>
  <tr><td>Outlook (root)</td><td>Yes</td><td>0.70</td><td>0.70</td><td>0.70</td></tr>
  <tr><td>Humidity (Sunny)</td><td>No</td><td>0.60</td><td>0.60</td><td>0.70</td></tr>
  <tr><td>Temp (Sunny → Normal)</td><td>Yes</td><td><b>0.90 ✓ prune</b></td><td>—</td><td>—</td></tr>
  <tr><td>Wind (Rain)</td><td>Yes</td><td>0.60</td><td>0.80</td><td>0.80</td></tr>
  <tr><td>Temp (Rain → Strong)</td><td>No</td><td>0.80</td><td><b>1.00 ✓ prune</b></td><td>—</td></tr>
  <tr><td colspan="2"><b>decision</b></td><td>prune Temp (Sunny)</td><td>prune Temp (Rain)</td><td>all &lt; 1.00 → <b>stop</b></td></tr></table>`;
const PESS_TABLE = `<table class="t"><tr><th>Node</th><th>N</th><th>E</th><th>f = E/N</th><th>pessimistic e (z = 0.69)</th><th>expected errors N × e</th></tr>
  <tr><td>leaf 1</td><td>6</td><td>2</td><td>0.333</td><td>0.474</td><td>2.844</td></tr>
  <tr><td>leaf 2</td><td>2</td><td>1</td><td>0.500</td><td>0.719</td><td>1.438</td></tr>
  <tr><td>leaf 3</td><td>6</td><td>2</td><td>0.333</td><td>0.474</td><td>2.844</td></tr>
  <tr><td colspan="5"><b>subtree</b> = 7.126 ÷ 14</td><td><b>0.509</b></td></tr>
  <tr><td><b>parent as one leaf</b></td><td>14</td><td>5</td><td>0.357</td><td><b>0.449</b></td><td>6.284</td></tr></table>`;
const CC_TABLE = `<table class="t mini"><tr><th>step</th><th>g(t1)</th><th>g(t2)</th><th>g(t3)</th><th>g(t5)</th><th>weakest link</th><th>new tree</th></tr>
  <tr><td>1</td><td>(0.48−0.10)/4 = 0.095</td><td>(0.23−0.07)/2 = 0.08</td><td>(0.12−0.03)/1 = 0.09</td><td><b>(0.07−0.03)/1 = 0.04</b></td><td>t5, α₁ = 0.04</td><td>T1: 4 leaves, R = 0.14</td></tr>
  <tr><td>2</td><td>(0.48−0.14)/3 = 0.113</td><td>(0.23−0.11)/1 = 0.12</td><td><b>0.09</b></td><td>—</td><td>t3, α₂ = 0.09</td><td>T2: 3 leaves, R = 0.23</td></tr>
  <tr><td>3</td><td>(0.48−0.23)/2 = 0.125</td><td><b>0.12</b></td><td>—</td><td>—</td><td>t2, α₃ = 0.12</td><td>T3: 2 leaves, R = 0.35</td></tr>
  <tr><td>4</td><td><b>(0.48−0.35)/1 = 0.13</b></td><td>—</td><td>—</td><td>—</td><td>t1, α₄ = 0.13</td><td>T4: root only, R = 0.48</td></tr></table>`;

LESSONS.push({
 num: 15, co: 'CO1', k: 'K3', title: 'Issues: overfitting and pruning', sub: 'Spot when a decision tree memorises its training data, and prune it back by hand and in Python',

 formulas: [
  ['Overfitting (Mitchell)', R`h \text{ overfits if } \exists\, h':\ \text{err}_{train}(h) < \text{err}_{train}(h') \ \text{and}\ \text{err}_{\mathcal D}(h) > \text{err}_{\mathcal D}(h')`, 'h fits the training data better but the whole distribution worse.'],
  ['Generalisation gap', R`\text{gap} = \text{acc}_{train} - \text{acc}_{test}`, 'A large gap (and falling test accuracy) signals overfitting.'],
  ['Noise model (fully grown tree)', R`\text{err}_{full} = 2\varepsilon(1-\varepsilon) \quad\text{vs}\quad \text{err}_{pruned} = \varepsilon`, 'ε = share of wrong labels. Memorising noise adds ε(1 − 2ε).'],
  ['Pessimistic error (C4.5)', R`e = \dfrac{f + \frac{z^2}{2N} + z\sqrt{\frac{f}{N} - \frac{f^2}{N} + \frac{z^2}{4N^2}}}{1 + \frac{z^2}{N}}`, 'Upper confidence bound of the error; f = E/N; z = 0.69 for C4.5\'s default 25 %. If f = 0: e = z²/(N + z²).'],
  ['Subtree estimate', R`e_{sub} = \sum_i \frac{N_i}{N}\, e_i`, 'Prune when the parent as one leaf has e ≤ e_sub.'],
  ['Cost-complexity (CART)', R`R_\alpha(T) = R(T) + \alpha\,|\tilde T|`, 'R = training error rate, |T̃| = number of leaves, α = price per leaf.'],
  ['Effective α (weakest link)', R`g(t) = \dfrac{R(t) - R(T_t)}{|\tilde T_t| - 1}`, 'Prune the node with the smallest g first.'],
  ['MDL principle', R`h_{MDL} = \arg\min_h\ L(h) + L(D \mid h)`, 'Bits to describe the tree + bits for its mistakes.'],
 ],

 slides: [
  STORY_SLIDE,

  { k: 'The problem', t: 'A tree that never stops growing', b: `
    <p class="big">ID3 keeps splitting until every leaf is pure. We grew trees of depth 1, 2, 3 … on <b>350 training points</b> and checked them on <b>150 new test points</b> (Example 3, scikit-learn):</p>
    <table class="t mini"><tr><th>max_depth</th><th>1</th><th>2</th><th>5</th><th>8</th><th>12</th><th>no limit (15)</th></tr>
      <tr><td>leaves</td><td>2</td><td>4</td><td>15</td><td>36</td><td>47</td><td>50</td></tr>
      <tr><td>training accuracy</td><td>0.803</td><td>0.877</td><td>0.900</td><td>0.951</td><td>0.994</td><td><b>1.000</b></td></tr>
      <tr><td>test accuracy</td><td>0.787</td><td>0.860</td><td><b>0.867</b></td><td>0.807</td><td>0.780</td><td>0.787</td></tr></table>
    <p>The biggest tree is perfect on the training data but <b>worse</b> on new data than a tree with 15 leaves. Why, and what do we do about it?</p>
    <p style="margin:12px 0 4px"><b>Words we use in this topic</b> (each is explained again, with an animation, before we use it):</p>
    <div class="glossary">
      <div><b>Training set</b>The examples the tree is grown on.</div>
      <div><b>Validation set</b>Examples kept aside to decide how much to prune.</div>
      <div><b>Test set</b>Examples used only once, at the end, to report the accuracy.</div>
      <div><b>Generalisation</b>Doing well on new examples, not only on the training ones.</div>
      <div><b>Overfitting</b>Fitting the training data so closely that new data gets worse.</div>
      <div><b>Noise</b>Wrong or random values in the data (a wrong label, a typo).</div>
      <div><b>Pruning</b>Cutting a subtree and putting a single leaf in its place.</div>
      <div><b>Pre-pruning / post-pruning</b>Stop growing early, or grow fully and cut back later.</div>
    </div>
    <div class="remember"><b>Our goal:</b> recognise overfitting from the numbers, then learn four ways to prune: <b>reduced-error pruning, rule post-pruning, C4.5's pessimistic pruning and CART's cost-complexity pruning</b>.</div>`,
    tb: `
    <p class="big">ID3 ovvoru leaf-um pure aagura varaikkum split pannikitte irukkum. <b>350 training points</b>-la depth 1, 2, 3 … trees valarthu, <b>150 pudhu test points</b>-la check pannom (Example 3, scikit-learn):</p>
    <table class="t mini"><tr><th>max_depth</th><th>1</th><th>2</th><th>5</th><th>8</th><th>12</th><th>limit illa (15)</th></tr>
      <tr><td>leaves</td><td>2</td><td>4</td><td>15</td><td>36</td><td>47</td><td>50</td></tr>
      <tr><td>training accuracy</td><td>0.803</td><td>0.877</td><td>0.900</td><td>0.951</td><td>0.994</td><td><b>1.000</b></td></tr>
      <tr><td>test accuracy</td><td>0.787</td><td>0.860</td><td><b>0.867</b></td><td>0.807</td><td>0.780</td><td>0.787</td></tr></table>
    <p>Periya tree training data-la perfect, aana pudhu data-la 15 leaves tree-a vida <b>mosam</b>. Yen? Adhukku enna pannanum?</p>
    <p style="margin:12px 0 4px"><b>Indha topic-la varra words</b> (ovvonnum use panradhukku munnaadi animation-oda thirumba explain pannuvom):</p>
    <div class="glossary">
      <div><b>Training set</b>Tree valara use panra examples.</div>
      <div><b>Validation set</b>Evlo prune pannanum nu decide panna thaniya vecha examples.</div>
      <div><b>Test set</b>Kadaisiya oru thadava mattum accuracy solla use panra examples.</div>
      <div><b>Generalisation</b>Training examples-la mattum illa, pudhu examples-la-yum nalla panradhu.</div>
      <div><b>Overfitting</b>Training data-va romba close-aa fit panni, pudhu data-la mosam aagradhu.</div>
      <div><b>Noise</b>Data-la thappaana / random values (thappu label, typo).</div>
      <div><b>Pruning</b>Oru subtree-a vetti adhu idathula oru leaf vekkradhu.</div>
      <div><b>Pre-pruning / post-pruning</b>Seekiram valarradha nirutthu, illa full-aa valarthu appuram vettu.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> numbers-la irundhu overfitting-a kandupidikkanum, appuram prune panna naalu vazhi kathukkanum: <b>reduced-error pruning, rule post-pruning, C4.5 pessimistic pruning, CART cost-complexity pruning</b>.</div>`,
    help: { say: 'Every extra level makes the tree fit the training data better. But after some depth the new splits only fit accidents of the training sample, and the test accuracy starts to fall.',
      words: [['Training accuracy', 'share of training examples the tree classifies correctly'], ['Test accuracy', 'share of new, unseen examples classified correctly'], ['Leaf', 'an end node that gives the answer'], ['Depth', 'number of questions on the longest path from the root to a leaf']],
      steps: [['Training accuracy only goes up as the tree grows:', R`0.803 \to 0.877 \to 0.900 \to 0.951 \to 0.994 \to 1.000`], ['Test accuracy goes up, then down:', R`0.787 \to 0.860 \to \mathbf{0.867} \to 0.807 \to 0.780 \to 0.787`], ['The best test accuracy is at depth 5 (15 leaves).', R`\max = 0.867`], ['Full tree vs depth 5 on new data:', R`0.787 < 0.867 \;\Rightarrow\; \text{the bigger tree generalises worse}`]],
      answer: 'More leaves = better on training data, but not on new data. The full tree (50 leaves) loses 8 percentage points of test accuracy compared with depth 5.',
      tg: { say: 'Ovvoru extra level-um tree-a training data-ku innum nalla fit aakkum. Aana oru depth-ku appuram pudhu splits training sample-la vandha accidents-a mattum fit pannum, test accuracy kora-ya aarambikkum.',
        steps: ['Tree valara valara training accuracy yeri-kitte pogum:', 'Test accuracy mela poi appuram keezha varum:', 'Best test accuracy depth 5-la (15 leaves).', 'Pudhu data-la full tree vs depth 5:'],
        answer: 'Leaves adhigam = training data-la nalladhu, pudhu data-la illa. Full tree (50 leaves) depth 5-a vida 8 percentage points test accuracy kora-yudhu.' } } },

  { k: 'New word', t: 'Overfitting: good on old data, bad on new data', b: `
    ${wordBox('Overfitting', 'Learning the training examples <b>too closely</b>, including their accidents and mistakes, so that the model does worse on new examples. Like memorising old question papers.', `${T(R`\text{err}_{train}(h) < \text{err}_{train}(h')`)} but ${T(R`\text{err}_{\mathcal D}(h) > \text{err}_{\mathcal D}(h')`)}: another hypothesis h′ is worse on the training data but better on the whole distribution.`, 'A decision tree that grows until every leaf is pure almost always overfits noisy data. Watch the training curve keep rising while the test curve turns down.', { plain: 'Training examples-a <b>romba close-aa</b> kathukradhu — adhula irukura accidents, mistakes-oda serthu — adhanaala pudhu examples-la mosam aagum. Old question papers-a mugappaadam panra maadhiri.', ml: 'Ovvoru leaf-um pure aagura varaikkum valarra decision tree noisy data-va kittatthatta eppovum overfit pannum. Training curve mela pogudhu, test curve keezha thirumbudhu — paarunga.' })}
    <div class="anim" data-anim="curve"></div>`,
    help: { say: 'Overfitting is not "a bad training score". It is a good training score that does not carry over to new data. You see it only by checking on data the tree has not seen.',
      formula: [[R`\text{gap} = \text{acc}_{train} - \text{acc}_{test}`, 'how much better the tree looks on its own training data']],
      symbols: [[T(R`\text{acc}_{train}`), 'accuracy on the training examples', '1.000 (full tree)'], [T(R`\text{acc}_{test}`), 'accuracy on new examples', '0.787 (full tree)'], [T('h, h′'), 'two trees (hypotheses) we compare', 'full tree, depth-5 tree']],
      steps: [['Depth 5: training and test accuracy.', R`0.900,\ 0.867`], ['Its gap:', R`0.900 - 0.867 = 0.033`], ['Full tree (depth 15): training and test accuracy.', R`1.000,\ 0.787`], ['Its gap:', R`1.000 - 0.787 = 0.213`], ['Training error of the full tree is lower but its test error is higher:', R`0 < 0.100 \ \text{but}\ 0.213 > 0.133`]],
      answer: 'The full tree overfits: lower training error (0 vs 0.100) but higher test error (0.213 vs 0.133) than the depth-5 tree.',
      tg: { say: 'Overfitting na "training score mosam" illa. Training score nalla irukku, aana adhu pudhu data-ku varala. Tree paakkaadha data-la check panna mattum dhaan idhu theriyum.',
        steps: ['Depth 5: training, test accuracy.', 'Adhoda gap:', 'Full tree (depth 15): training, test accuracy.', 'Adhoda gap:', 'Full tree training error kammi, aana test error adhigam:'],
        answer: 'Full tree overfit pannudhu: depth-5 tree-a vida training error kammi (0 vs 0.100), test error adhigam (0.213 vs 0.133).' } } },

  { k: 'Step 1 of the theory', t: 'The exact definition, and the classic curve', b: `
    <div class="fbox"><b>Definition (Mitchell 3.7.1).</b> Given a hypothesis space H, a hypothesis ${T('h \\in H')} <b>overfits</b> the training data if there is another hypothesis ${T("h' \\in H")} such that ${T(R`\text{error}_{train}(h) < \text{error}_{train}(h')`)} and ${T(R`\text{error}_{\mathcal D}(h) > \text{error}_{\mathcal D}(h')`)}, where ${T(R`\mathcal D`)} is the whole distribution of instances.</div>
    <p>We cannot see ${T(R`\mathcal D`)}, so we <b>estimate</b> ${T(R`\text{error}_{\mathcal D}`)} on a separate test (or validation) set:</p>
    ${DEPTH_TABLE}
    <div class="remember"><b>The classic curve:</b> training accuracy rises with every level; test accuracy rises, peaks (depth 5 here) and then falls. Every tree to the right of the peak overfits, because the depth-5 tree is h′ for it.</div>`,
    tb: `
    <div class="fbox"><b>Definition (Mitchell 3.7.1).</b> H oru hypothesis space. ${T('h \\in H')} training data-va <b>overfit</b> pannudhu — eppo na innoru ${T("h' \\in H")} irukkanum: ${T(R`\text{error}_{train}(h) < \text{error}_{train}(h')`)}, aana ${T(R`\text{error}_{\mathcal D}(h) > \text{error}_{\mathcal D}(h')`)}. ${T(R`\mathcal D`)} = ella instances-oda full distribution.</div>
    <p>${T(R`\mathcal D`)}-a naama paakka mudiyaadhu, so ${T(R`\text{error}_{\mathcal D}`)}-a thaniya vecha test (illa validation) set-la <b>estimate</b> pannrom:</p>
    ${DEPTH_TABLE}
    <div class="remember"><b>Classic curve:</b> training accuracy ovvoru level-layum yerudhu; test accuracy yeri, peak-la (inga depth 5) nindhu, appuram kora-yudhu. Peak-ku right-la irukura ella tree-um overfit, yena avangalukku depth-5 tree dhaan h′.</div>`,
    help: { say: 'The definition compares two trees. The one that wins on the training data but loses on the whole distribution has overfitted. We use test accuracy as our estimate of performance on the whole distribution.',
      words: [['Hypothesis h', 'one possible tree the learner could output'], ['Distribution 𝒟', 'all the instances the tree may ever meet, with their real frequencies'], ['error_𝒟(h)', 'the true error: the chance that h is wrong on a random new instance']],
      formula: [[R`\text{error}_{train}(h) < \text{error}_{train}(h') \ \wedge\ \text{error}_{\mathcal D}(h) > \text{error}_{\mathcal D}(h')`, 'both conditions must hold']],
      steps: [['h = depth-9 tree, h′ = depth-5 tree. Training errors:', R`1 - 0.974 = 0.026,\quad 1 - 0.900 = 0.100`], ['First condition:', R`0.026 < 0.100 \ \checkmark`], ['Test errors (estimate of error_𝒟):', R`1 - 0.767 = 0.233,\quad 1 - 0.867 = 0.133`], ['Second condition:', R`0.233 > 0.133 \ \checkmark`], ['Both hold, so the depth-9 tree overfits.', '']],
      answer: 'Depth 9 overfits (h′ = depth 5). Depths 1–5 do not overfit: no tree with a higher training error has a higher test accuracy. Depth 1 underfits.',
      tg: { say: 'Definition rendu trees-a compare pannudhu. Training data-la jeyichu full distribution-la thorkura tree dhaan overfit aanadhu. Full distribution performance-ku estimate-aa test accuracy use pannrom.',
        steps: ['h = depth-9 tree, h′ = depth-5 tree. Training errors:', 'Modhal condition:', 'Test errors (error_𝒟-oda estimate):', 'Rendaavadhu condition:', 'Rendum true, so depth-9 tree overfit.'],
        answer: 'Depth 9 overfit (h′ = depth 5). Depth 1–5 overfit illa: adhigam training error irukura endha tree-um adhigam test accuracy kudukkala. Depth 1 underfit.' } },
    check: { q: 'Depth 12: train 0.994, test 0.780. Depth 5: train 0.900, test 0.867. Which statement is correct?', opts: [['Depth 12 overfits (lower training error, higher test error than depth 5)', 'Depth 12 overfit (depth 5-a vida training error kammi, test error adhigam)'], ['Depth 5 overfits because its training accuracy is lower', 'Depth 5 overfit, yena adhoda training accuracy kammi'], ['Neither, because both test accuracies are above 0.75', 'Rendum illa, yena rendu test accuracy-um 0.75-ku mela']], ans: 0,
      why: 'Training error 0.006 < 0.100 and test error 0.220 > 0.133: both conditions of the definition hold for h = depth 12, h′ = depth 5.', hint: 'Check the two conditions of the definition: training error smaller AND true (test) error larger.',
      tg: { q: 'Depth 12: train 0.994, test 0.780. Depth 5: train 0.900, test 0.867. Edhu sari?', why: 'Training error 0.006 < 0.100, test error 0.220 > 0.133: h = depth 12, h′ = depth 5-ku definition-oda rendu condition-um true.', hint: 'Definition-oda rendu conditions-a check pannunga: training error kammi, ADHE samayam true (test) error adhigam.' } } },

  { k: 'New word', t: 'Noise: one wrong day changes the tree', b: `
    ${wordBox('Noise', 'Mistakes or randomness in the data: a label typed wrongly, a sensor glitch, or a case that really is random. The tree cannot tell noise from a real pattern.', `If a share ${T(R`\varepsilon`)} of the labels are wrong, a tree that memorises every example has expected test error about ${T(R`2\varepsilon(1-\varepsilon)`)} instead of ${T(R`\varepsilon`)}.`, 'ID3 grows extra nodes just to fit noisy examples. Those nodes help on the training data and hurt on new data. Pruning removes them.', { plain: 'Data-la mistakes illa randomness: thappa type panna label, sensor glitch, illa nijamaave random-aana case. Noise-a real pattern-la irundhu tree-aal pirichu paakka mudiyaadhu.', ml: 'Noisy examples-a fit panradhukkaaga mattum ID3 extra nodes valarkkum. Andha nodes training data-la help pannum, pudhu data-la kedudhal. Pruning avangala eduthudum.' })}
    <div class="anim" data-anim="noise"></div>`,
    help: { say: 'Mitchell adds one wrongly labelled day to the 14 Play Tennis days. The old tree gets it wrong, so ID3 grows a new node just for this day, and that node is wrong on future days.',
      words: [['Noisy example', 'an example whose label (or attribute value) is wrong'], ['Consistent tree', 'a tree that classifies every training example correctly']],
      steps: [['The new day: Sunny, Hot, Normal, Strong, Play = No. The old tree says:', R`\text{Sunny} \to \text{Humidity} = \text{Normal} \to \text{Yes} \ (\text{wrong})`], ['The Sunny-Normal node now holds 2 Yes, 1 No:', R`H([2,1]) = -\tfrac23\log_2\tfrac23 - \tfrac13\log_2\tfrac13 = 0.918`], ['Gain of Temp (Hot / Mild / Cool give pure groups):', R`0.918 - 0 = 0.918`], ['Gain of Wind (Weak [1,0], Strong [1,1]):', R`0.918 - \tfrac23(1) = 0.252`], ['ID3 adds a Temp node; Hot → No fits the noisy day.', R`0.918 > 0.252 \Rightarrow \text{Temp}`]],
      answer: 'One noisy day makes the tree bigger (a Temp node) and wrong on real Sunny-Hot-Normal days, which are usually Yes.',
      tg: { say: 'Mitchell 14 Play Tennis days-oda oru thappaana label day-a serkkiraar. Pazhaya tree adha thappa sollum, so ID3 indha oru day-ukkaaga oru pudhu node valarkkum, andha node future days-la thappa sollum.',
        steps: ['Pudhu day: Sunny, Hot, Normal, Strong, Play = No. Pazhaya tree solradhu:', 'Sunny-Normal node-la ippo 2 Yes, 1 No:', 'Temp-oda gain (Hot / Mild / Cool pure groups):', 'Wind-oda gain (Weak [1,0], Strong [1,1]):', 'ID3 Temp node podum; Hot → No noisy day-a fit pannum.'],
        answer: 'Oru noisy day tree-a perusaakkum (Temp node), real Sunny-Hot-Normal days-la (perumbaalum Yes) thappa sollum.' } } },

  { k: 'Step 2 of the theory', t: 'Why trees overfit: noise and too few examples', b: `
    <ol class="pts">
      <li><b>Noise.</b> A wrong label looks like a real exception. ID3 adds a node to fit it (gain of Temp = 0.918 at the node [2 Yes, 1 No]).</li>
      <li><b>Too few examples at a node.</b> Deep in the tree a node may hold only 2 or 3 examples. With so few, some attribute will split them perfectly <b>by coincidence</b>. Overfitting can happen even when the data has no noise at all.</li>
      <li><b>The tree never says "enough".</b> ID3 stops only when a node is pure or no attributes are left, so it grows until it fits every accident.</li>
    </ol>
    <div class="fbox">${tex(R`\text{fully grown tree: } \text{err}_{test} \approx 2\varepsilon(1-\varepsilon) \qquad \text{ideal pruned tree: } \text{err}_{test} \approx \varepsilon`)}</div>
    <p class="stepinfo">In one study of ID3 on five noisy tasks, overfitting reduced the accuracy of the trees by 10–25 % on most problems (Mitchell 3.7.1).</p>`,
    tb: `
    <ol class="pts">
      <li><b>Noise.</b> Thappaana label oru real exception maadhiri theriyum. ID3 adha fit panna oru node serkkum ([2 Yes, 1 No] node-la Temp gain = 0.918).</li>
      <li><b>Node-la romba kammi examples.</b> Tree-la keezha oru node-la 2 illa 3 examples dhaan irukkum. Ivlo kammi irundha, edhaavadhu oru attribute avangala <b>thatheyalaa (coincidence)</b> perfect-aa pirikkum. Data-la noise-e illaatti kooda overfitting nadakkum.</li>
      <li><b>Tree "podhum" nu solladhu.</b> Node pure aanaa illa attributes theernjaa mattum dhaan ID3 nikkum, so ella accidents-ayum fit panra varaikkum valarum.</li>
    </ol>
    <div class="fbox">${tex(R`\text{fully grown tree: } \text{err}_{test} \approx 2\varepsilon(1-\varepsilon) \qquad \text{ideal pruned tree: } \text{err}_{test} \approx \varepsilon`)}</div>
    <p class="stepinfo">Anju noisy tasks-la ID3 vechu panna oru study-la, overfitting perumbaalum problems-la tree accuracy-a 10–25 % korachudhu (Mitchell 3.7.1).</p>`,
    derive: { title: 'Why does memorising noise give about 2ε(1 − ε) test error?', steps: [
      ['Suppose every label is flipped (wrong) with probability ε, independently. A fully grown tree puts each training example in its own leaf and copies its label. That leaf label is wrong with probability:', R`P(\text{leaf label wrong}) = \varepsilon`],
      ['A new test example falls into the same leaf (same attribute values). Its own label is also wrong with probability ε, independently:', R`P(\text{test label wrong}) = \varepsilon`],
      ['The tree makes a mistake when <b>exactly one</b> of the two labels is flipped (if both are flipped they agree again):', R`\text{err}_{full} = \varepsilon(1-\varepsilon) + (1-\varepsilon)\varepsilon = 2\varepsilon(1-\varepsilon)`],
      ['A pruned tree that has learnt the true class makes a mistake only when the test label itself is flipped:', R`\text{err}_{pruned} = \varepsilon`],
      ['Extra error caused by memorising noise:', R`2\varepsilon(1-\varepsilon) - \varepsilon = \varepsilon(1-2\varepsilon)`],
      ['Example: 10 % noise.', R`\varepsilon = 0.1:\ \ 2(0.1)(0.9) = 0.18 \ \text{vs}\ 0.10 \quad (\text{80 \% more errors})`],
    ], tg: { title: 'Noise-a mugappaadam panna yen kittatthatta 2ε(1 − ε) test error?', steps: [
      'Ovvoru label-um ε probability-la thappaa (flip) irukku, independent-aa. Full-aa valarndha tree ovvoru training example-ayum thani leaf-la vechu adhoda label-a copy pannum. Andha leaf label thappaa irukura probability:',
      'Pudhu test example adhe leaf-la vizhum (adhe attribute values). Adhoda label-um ε probability-la thappu, independent-aa:',
      'Rendu labels-la <b>sariyaa onnu</b> mattum flip aanaa tree thappu pannum (rendum flip aanaa thirumba match aagum):',
      'True class-a kathukkitta pruned tree, test label-e flip aanaa mattum dhaan thappu pannum:',
      'Noise-a mugappaadam pannadhaala vara extra error:',
      'Udhaaranam: 10 % noise.',
    ] } },
    help: { say: 'Noise and small samples create patterns that are not real. A tree that fits every one of them pays on new data: with 10 % noise it makes 18 % errors instead of 10 %.',
      words: [['Coincidental regularity', 'a pattern that appears in a small sample by chance only'], ['ε (epsilon)', 'the share of training labels that are wrong']],
      formula: [[R`\text{err}_{full} = 2\varepsilon(1-\varepsilon)`, 'test error of a tree that memorises every example'], [R`\text{err}_{pruned} = \varepsilon`, 'test error of a tree that learnt the true rule']],
      symbols: [[T(R`\varepsilon`), 'noise rate: chance a label is wrong', '0.1'], [T(R`\text{err}_{full}`), 'test error of the fully grown tree', '0.18'], [T(R`\text{err}_{pruned}`), 'test error of a well-pruned tree', '0.10']],
      steps: [['Noise rate 10 %:', R`\varepsilon = 0.1`], ['Full tree:', R`2 \times 0.1 \times 0.9 = 0.18`], ['Pruned tree:', R`0.10`], ['Extra error:', R`0.1 \times (1 - 0.2) = 0.08`], ['Noise rate 20 %:', R`2(0.2)(0.8) = 0.32 \ \text{vs}\ 0.20`]],
      answer: 'At ε = 0.1 the full tree has 0.18 test error, the pruned tree 0.10. The extra 0.08 is the price of memorising noise.',
      tg: { say: 'Noise-um chinna samples-um nijam illaadha patterns-a undaakkum. Ella pattern-ayum fit panra tree pudhu data-la vilai kodukkum: 10 % noise-la 10 %-ku badhila 18 % errors.',
        steps: ['Noise rate 10 %:', 'Full tree:', 'Pruned tree:', 'Extra error:', 'Noise rate 20 %:'],
        answer: 'ε = 0.1-la full tree test error 0.18, pruned tree 0.10. Extra 0.08 = noise-a mugappaadam pannadhukku vilai.' } },
    check: { q: 'Can a tree overfit when the training data has NO noise?', opts: [['No, overfitting needs noise', 'Illa, overfitting-ku noise venum'], ['Yes, when leaves hold very few examples (coincidences)', 'Aamaa, leaves-la romba kammi examples irundha (coincidences)'], ['Only if the tree has depth 1', 'Tree depth 1-aa irundha mattum']], ans: 1,
      why: 'With 2 or 3 examples at a node, some attribute often splits them perfectly by chance. The split is not a real pattern, so new data suffers.', hint: 'Think of a node with only 2 examples left. How hard is it to find an attribute that separates them?',
      tg: { q: 'Training data-la noise-e ILLA-na tree overfit aagumaa?', why: 'Node-la 2, 3 examples dhaan irundha, edhaavadhu attribute thatheyalaa avangala perfect-aa pirikkum. Adhu real pattern illa, so pudhu data kashtappadum.', hint: 'Rendu examples mattum irukura oru node-a yosinga. Avangala pirikkura attribute kandupidikkradhu evlo kashtam?' } } },

  { k: 'Step 3 of the theory', t: 'Two cures: stop early, or grow fully and prune', b: `
    <table class="t"><tr><th></th><th>Pre-pruning (stop growing early)</th><th>Post-pruning (grow fully, then cut back)</th></tr>
      <tr><td>Idea</td><td>Do not split a node unless the split looks clearly useful.</td><td>Let the tree overfit, then remove subtrees that do not help.</td></tr>
      <tr><td>Rules</td><td>• maximum depth (<code>max_depth</code>)<br>• minimum examples in a leaf (<code>min_samples_leaf</code>) or to split (<code>min_samples_split</code>)<br>• minimum gain / impurity decrease (<code>min_impurity_decrease</code>)<br>• a <b>chi-square test</b>: split only if the children's class counts differ significantly from the parent's</td><td>• reduced-error pruning (validation set)<br>• rule post-pruning (C4.5)<br>• pessimistic error pruning (C4.5)<br>• cost-complexity pruning (CART, <code>ccp_alpha</code>)</td></tr>
      <tr><td>Good</td><td>Fast; small trees from the start.</td><td>Sees the whole tree before deciding: more accurate in practice.</td></tr>
      <tr><td>Bad</td><td>Hard to know <b>when</b> to stop; a useless-looking split may enable very good splits below it (the "horizon effect").</td><td>Grows a big tree first (more work).</td></tr></table>
    <div class="remember"><b>Mitchell:</b> post-pruning overfit trees "has been found to be more successful in practice", because it is so hard to estimate precisely when to stop growing.</div>`,
    tb: `
    <table class="t"><tr><th></th><th>Pre-pruning (seekiram nirutthu)</th><th>Post-pruning (full-aa valarthu, appuram vettu)</th></tr>
      <tr><td>Idea</td><td>Split clear-aa use-aa theriyalana node-a split pannaadha.</td><td>Tree overfit aagattum, appuram help pannaadha subtrees-a eduthudu.</td></tr>
      <tr><td>Rules</td><td>• maximum depth (<code>max_depth</code>)<br>• leaf-la minimum examples (<code>min_samples_leaf</code>) illa split panna (<code>min_samples_split</code>)<br>• minimum gain / impurity decrease (<code>min_impurity_decrease</code>)<br>• <b>chi-square test</b>: children class counts parent-oda counts-la irundhu significant-aa vera-aa irundha mattum split</td><td>• reduced-error pruning (validation set)<br>• rule post-pruning (C4.5)<br>• pessimistic error pruning (C4.5)<br>• cost-complexity pruning (CART, <code>ccp_alpha</code>)</td></tr>
      <tr><td>Nalladhu</td><td>Fast; aarambathulaye chinna trees.</td><td>Decide panradhukku munnaadi full tree-a paakkum: practice-la adhiga accuracy.</td></tr>
      <tr><td>Kettadhu</td><td><b>Eppo</b> nirutthanum nu theriyaradhu kashtam; use illaadha maadhiri theriyura split keezha romba nalla splits-ku vazhi kudukkalaam ("horizon effect").</td><td>Modhalla periya tree valarkkanum (adhiga velai).</td></tr></table>
    <div class="remember"><b>Mitchell:</b> overfit aana trees-a post-prune panradhu "practice-la adhiga success" kudutthirukku, yena eppo valarradha nirutthanum nu sariyaa estimate panradhu romba kashtam.</div>`,
    help: { say: 'Stopping early is tempting but risky: a split can have zero gain on its own and still be needed. The XOR example shows it.',
      words: [['Pre-pruning', 'a stopping rule used while the tree grows'], ['Post-pruning', 'cutting back a fully grown tree'], ['Horizon effect', 'a split looks useless now but helps the splits after it'], ['Chi-square test', 'a statistics test of whether the children differ from the parent more than chance would explain']],
      steps: [['XOR data: class = Yes when exactly one of A, B is true. Four examples, 2 Yes and 2 No:', R`H([2,2]) = 1`], ['Split on A: A = true gives [1, 1], A = false gives [1, 1].', R`\text{Gain}(A) = 1 - \left(\tfrac24(1) + \tfrac24(1)\right) = 0`], ['Split on B: same, gain 0. A "minimum gain" rule would stop here with a useless leaf.', R`\text{Gain}(B) = 0`], ['But A then B gives four pure leaves:', R`H = 0 \text{ in every leaf} \Rightarrow 100\% \text{ correct}`]],
      answer: 'Pre-pruning with a minimum-gain rule fails on XOR; growing fully and pruning afterwards keeps the useful A-then-B splits.',
      tg: { say: 'Seekiram nirutthuradhu easy-aa theriyum, aana risk: oru split-ku thaniyaa gain zero-vaa irundhaalum adhu venumaa irukkalaam. XOR example idha kaattum.',
        steps: ['XOR data: A, B-la sariyaa onnu mattum true-na class = Yes. Naalu examples, 2 Yes, 2 No:', 'A-la split: A = true [1, 1], A = false [1, 1].', 'B-la split: adhe maadhiri, gain 0. "Minimum gain" rule inga use illaadha leaf-oda nikkum.', 'Aana A appuram B naalu pure leaves kudukkum:'],
        answer: 'Minimum-gain pre-pruning XOR-la fail aagum; full-aa valarthu appuram prune panna useful A-then-B splits irukkum.' } },
    check: { q: 'In scikit-learn, which setting is POST-pruning?', opts: ['<code>max_depth=5</code>', '<code>min_samples_leaf=10</code>', '<code>ccp_alpha=0.005</code>'], ans: 2,
      why: 'ccp_alpha grows the full tree and then removes the weakest links (cost-complexity pruning). max_depth and min_samples_leaf stop the growth early.', hint: 'Which one acts after the full tree is grown?',
      tg: { q: 'scikit-learn-la endha setting POST-pruning?', why: 'ccp_alpha full tree valarthu appuram weakest links-a eduthudum (cost-complexity pruning). max_depth, min_samples_leaf valarradha seekiram nirutthum.', hint: 'Full tree valarndhadhukku appuram endha setting velai seiyudhu?' } } },

  { k: 'Step 4 of the theory', t: 'How do we judge a pruned tree? Training, validation and test sets', b: `
    <p>Pruning needs a way to say "the smaller tree is better". Training accuracy cannot do it: <b>removing a node never raises training accuracy</b>. Mitchell lists three ways:</p>
    <table class="t"><tr><th>Approach</th><th>How</th><th>Used by</th></tr>
      <tr><td>1. Separate <b>validation set</b></td><td>Split the data, e.g. ⅔ training, ⅓ validation. Grow on training, prune using validation accuracy.</td><td>Reduced-error pruning</td></tr>
      <tr><td>2. All data + a <b>statistical estimate</b></td><td>Grow and prune on the training data, but use a test (chi-square) or a pessimistic confidence bound instead of the raw error.</td><td>C4.5 (pessimistic error), chi-square pre-pruning</td></tr>
      <tr><td>3. <b>Minimum description length</b></td><td>Stop when the tree + its exceptions cannot be described in fewer bits.</td><td>MDL pruning</td></tr></table>
    <div class="remember"><b>Three sets in a real project:</b> train (grow) → validation (choose depth / α / what to prune) → test (report once). The test set must not be used for any choice, or its accuracy becomes too optimistic. (CART usually replaces the single validation set by <b>cross-validation</b>.)</div>`,
    tb: `
    <p>"Chinna tree nalladhu" nu solla pruning-ku oru vazhi venum. Training accuracy-aal mudiyaadhu: <b>oru node-a eduthaa training accuracy eppovum yeraadhu</b>. Mitchell moonu vazhi solraar:</p>
    <table class="t"><tr><th>Approach</th><th>Epdi</th><th>Yaar use pannuvaanga</th></tr>
      <tr><td>1. Thani <b>validation set</b></td><td>Data-va piringa, eg. ⅔ training, ⅓ validation. Training-la valarthu, validation accuracy vechu prune.</td><td>Reduced-error pruning</td></tr>
      <tr><td>2. Ella data + <b>statistical estimate</b></td><td>Training data-laye valarthu prune pannunga, aana raw error-ku badhila oru test (chi-square) illa pessimistic confidence bound.</td><td>C4.5 (pessimistic error), chi-square pre-pruning</td></tr>
      <tr><td>3. <b>Minimum description length</b></td><td>Tree + adhoda exceptions-a innum kammi bits-la describe panna mudiyalana nirutthu.</td><td>MDL pruning</td></tr></table>
    <div class="remember"><b>Real project-la moonu sets:</b> train (valarkka) → validation (depth / α / edha prune nu choose panna) → test (oru thadava report). Test set-a endha choice-kkum use pannakoodaadhu, illaatti adhoda accuracy romba optimistic aagidum. (CART perumbaalum thani validation set-ku badhila <b>cross-validation</b> use pannum.)</div>`,
    help: { say: 'To decide whether a cut helps we need data the tree was not grown on. The validation set plays the role of "new data" during pruning, and the test set gives the final honest number.',
      words: [['Validation set', 'data held back to make choices (how deep, what to prune)'], ['Cross-validation', 'split the data into k parts; each part is the validation set once; average the results'], ['Optimistic estimate', 'a score that looks better than the real one, because the data was used to choose']],
      steps: [['Example 3 splits 500 points into training and test:', R`500 \times 0.7 = 350,\quad 500 \times 0.3 = 150`], ['A three-way split 60 / 20 / 20 of the same data:', R`300 \text{ train},\ 100 \text{ validation},\ 100 \text{ test}`], ['Mitchell\'s ⅔ / ⅓ for growing and pruning:', R`\tfrac23 \times 300 = 200 \text{ grow},\ \tfrac13 \times 300 = 100 \text{ prune}`], ['Why not training accuracy? Pruning a node replaces several pure leaves by one leaf:', R`\text{training errors after} \ge \text{training errors before}`]],
      answer: 'Use validation data (or a statistical estimate) to judge a prune; keep the test set for the final report.',
      tg: { say: 'Oru vettu help pannudhaa nu decide panna, tree valaraadha data venum. Pruning-la validation set "pudhu data" velai seiyudhu; test set kadaisiya honest number kudukkum.',
        steps: ['Example 3 500 points-a training, test-aa pirikkudhu:', 'Adhe data-va 60 / 20 / 20 moonaa pirichaa:', 'Valarkka / prune panna Mitchell-oda ⅔ / ⅓:', 'Yen training accuracy koodaadhu? Oru node-a prune panna pala pure leaves oru leaf aagum:'],
        answer: 'Prune-a judge panna validation data (illa statistical estimate); test set kadaisi report-ku mattum.' } },
    check: { q: 'Why can training accuracy NOT be used to decide whether to prune a node?', opts: [['Pruning never increases training accuracy, so it would never prune', 'Pruning training accuracy-a eppovum yetthaadhu, so edhuvum prune aagaadhu'], ['Training accuracy is always 50 %', 'Training accuracy eppovum 50 %'], ['Training data has no labels', 'Training data-la labels illa']], ans: 0,
      why: 'The full tree already fits the training data best. Any cut keeps or lowers training accuracy, so it always looks worse or equal.', hint: 'What does a fully grown tree score on its own training data?',
      tg: { q: 'Oru node-a prune pannalaamaa nu decide panna training accuracy-a yen use panna mudiyaadhu?', why: 'Full tree already training data-va best-aa fit pannudhu. Endha vettum training accuracy-a same-aa vekkum illa korakkum, so eppovum mosam illa same-aa theriyum.', hint: 'Full-aa valarndha tree adhoda training data-la evlo score pannum?' } } },

  { k: 'New word', t: 'Reduced-error pruning: let the validation set vote', b: `
    ${wordBox('Reduced-error pruning', 'Try cutting each node of the tree. Keep a cut if the tree does <b>not get worse</b> on the validation days. Cut one node at a time, the most helpful first, until every cut would hurt.', `Replace node ${T('t')} by a leaf with the majority class of its training examples; prune if ${T(R`\text{acc}_{val}(T') \ge \text{acc}_{val}(T)`)}.`, 'Simple and effective when there is enough data to spare a validation set (Mitchell 3.7.1.1). Removes nodes that were added because of noise or coincidences.', { plain: 'Tree-oda ovvoru node-ayum vetti paarunga. Validation days-la tree <b>mosam aagalana</b> andha vettu-a vechukonga. Oru thadava oru node, romba help panradhu modhalla, ella vettum kedudhal aagura varaikkum.', ml: 'Validation set-ku data spare panna mudinjaa simple-aa nalla work aagum (Mitchell 3.7.1.1). Noise illa coincidence-aala vandha nodes-a eduthudum.' })}
    <div class="anim" data-anim="rep"></div>
    <ol class="pts">
      <li>${L2s('Split the data: grow the tree on the <b>training</b> set; keep a <b>validation</b> set aside.', 'Data-va piringa: <b>training</b> set-la tree valarunga; <b>validation</b> set-a thaniya vechukonga.')}</li>
      <li>${L2s('For <b>every inner node</b>: make a copy of the tree with that node replaced by a leaf (its majority training class) and measure the validation accuracy.', '<b>Ovvoru inner node-ukkum</b>: andha node-a leaf-aa (adhoda majority training class) maathuna tree copy panni validation accuracy measure pannunga.')}</li>
      <li>${L2s('Prune the node whose removal gives the <b>highest</b> validation accuracy, if that is not lower than now.', 'Edutha <b>adhiga</b> validation accuracy kudukkura node-a prune pannunga — adhu ippo irukuradha vida kammi illaatti.')}</li>
      <li>${L2s('Repeat until every possible prune <b>lowers</b> the validation accuracy.', 'Ella prune-um validation accuracy-a <b>korakkura</b> varaikkum repeat pannunga.')}</li>
    </ol>`,
    help: { say: 'The validation set is new data for the tree. A node that only fitted noise makes mistakes on it; replacing that node by a leaf fixes those mistakes, and the accuracy goes up.',
      words: [['Inner node', 'a node that asks a question (not a leaf)'], ['Majority class', 'the class most of the training examples at that node have'], ['Greedy', 'take the best step now, without looking further ahead']],
      formula: [[R`\text{acc}_{val}(T) = \dfrac{\text{validation examples classified correctly}}{\text{all validation examples}}`, 'the score that decides every prune']],
      steps: [['Full tree on the 10 validation days:', R`\text{acc} = 7/10 = 0.70`], ['Replace "Temp?" (Sunny → Normal, training [2, 1]) by the leaf Yes:', R`\text{acc} = 9/10 = 0.90`], ['Replace "Temp?" (Rain → Strong, training [1, 2]) by the leaf No:', R`\text{acc} = 10/10 = 1.00`], ['Every remaining prune lowers the accuracy:', R`0.70,\ 0.70,\ 0.80 < 1.00 \Rightarrow \text{stop}`]],
      answer: 'Two nodes are pruned, accuracy 0.70 → 0.90 → 1.00. What is left is exactly Mitchell\'s original Play Tennis tree.',
      tg: { say: 'Validation set tree-ku pudhu data. Noise-a mattum fit panna node adhula mistakes pannum; adha leaf-aa maathuna andha mistakes sari aagum, accuracy yerum.',
        steps: ['10 validation days-la full tree:', '"Temp?" (Sunny → Normal, training [2, 1])-a Yes leaf-aa maathunga:', '"Temp?" (Rain → Strong, training [1, 2])-a No leaf-aa maathunga:', 'Meedhi irukura ella prune-um accuracy-a korakkum:'],
        answer: 'Rendu nodes prune aagudhu, accuracy 0.70 → 0.90 → 1.00. Meedhi irukuradhu sariyaa Mitchell-oda original Play Tennis tree.' } } },

  { k: 'Worked example', t: 'Reduced-error pruning, round by round', b: `
    <p>The tree below was grown on the 14 Play Tennis days plus 2 noisy days (Sunny-Hot-Normal-Strong = No, Rain-Hot-High-Strong = Yes); [Yes, No] are training counts. The 10 validation days follow the true pattern.</p>
    <div style="overflow:auto">${ptTree()}</div>
    <div style="max-height:250px;overflow:auto">${VALID_TABLE}</div>
    ${ROUNDS_TABLE}
    <div class="remember"><b>Note round 1:</b> pruning the root gives 0.70, the same as now ("no worse"), but the greedy rule picks the <b>best</b> prune (0.90). The final tree is Outlook → (Sunny: Humidity, Overcast: Yes, Rain: Wind).</div>`,
    tb: `
    <p>Keezha irukura tree 14 Play Tennis days + 2 noisy days (Sunny-Hot-Normal-Strong = No, Rain-Hot-High-Strong = Yes) vechu valarthadhu; [Yes, No] = training counts. 10 validation days true pattern-a follow pannudhu.</p>
    <div style="overflow:auto">${ptTree()}</div>
    <div style="max-height:250px;overflow:auto">${VALID_TABLE}</div>
    ${ROUNDS_TABLE}
    <div class="remember"><b>Round 1-a gavaninga:</b> root-a prune panna 0.70, ippo irukura adhe ("mosam illa"), aana greedy rule <b>best</b> prune-a (0.90) dhaan edukkum. Final tree: Outlook → (Sunny: Humidity, Overcast: Yes, Rain: Wind).</div>`,
    help: { say: 'In each round, try every inner node, write down the validation accuracy of the pruned tree, prune the best one, and start the next round with the smaller tree.',
      steps: [['Wrong days of the full tree: V1, V2 (Temp says No), V6 (Temp says Yes).', R`\text{acc} = \tfrac{10 - 3}{10} = 0.70`], ['Round 1, prune Temp (Sunny → Normal) → Yes: V1 and V2 become right.', R`\tfrac{7 + 2}{10} = 0.90`], ['Round 1, prune Temp (Rain → Strong) → No: V6 becomes right.', R`\tfrac{7 + 1}{10} = 0.80`], ['Round 1, prune Humidity → No: V9 becomes wrong (V1, V2 stay wrong).', R`\tfrac{7 - 1}{10} = 0.60`], ['Best of round 1 is 0.90 → prune Temp (Sunny). Round 2: prune Temp (Rain) → V6 right.', R`\tfrac{9 + 1}{10} = 1.00`], ['Round 3: Outlook 0.70, Humidity 0.70, Wind 0.80, all below 1.00.', R`\text{stop}`]],
      answer: 'Pruned: Temp under Sunny (round 1) and Temp under Rain (round 2). Final validation accuracy 1.00.',
      tg: { say: 'Ovvoru round-layum ovvoru inner node-ayum try panni, prune panna tree-oda validation accuracy ezhudhi, best-a prune panni, chinna tree-oda adutha round aarambinga.',
        steps: ['Full tree thappu panra days: V1, V2 (Temp No solludhu), V6 (Temp Yes solludhu).', 'Round 1, Temp (Sunny → Normal) → Yes: V1, V2 sari aagum.', 'Round 1, Temp (Rain → Strong) → No: V6 sari aagum.', 'Round 1, Humidity → No: V9 thappu aagum (V1, V2 innum thappu).', 'Round 1 best 0.90 → Temp (Sunny) prune. Round 2: Temp (Rain) prune → V6 sari.', 'Round 3: Outlook 0.70, Humidity 0.70, Wind 0.80, ellam 1.00-ku kammi.'],
        answer: 'Prune aanadhu: Sunny-ku keezha Temp (round 1), Rain-ku keezha Temp (round 2). Final validation accuracy 1.00.' } },
    check: { q: 'In round 2 the current accuracy is 0.90. Which node is pruned?', opts: [['Wind (gives 0.80)', 'Wind (0.80 kudukkum)'], ['Temp under Rain → Strong (gives 1.00)', 'Rain → Strong-ku keezha Temp (1.00 kudukkum)'], ['Outlook (gives 0.70)', 'Outlook (0.70 kudukkum)']], ans: 1,
      why: 'Reduced-error pruning removes the node whose removal gives the highest validation accuracy, here 1.00 ≥ 0.90.', hint: 'Pick the largest number in the round 2 column, and check it is not below 0.90.',
      tg: { q: 'Round 2-la ippo accuracy 0.90. Endha node prune aagum?', why: 'Reduced-error pruning edutha adhiga validation accuracy kudukkura node-a eduthudum, inga 1.00 ≥ 0.90.', hint: 'Round 2 column-la periya number-a edunga, adhu 0.90-ku kammi illa nu check pannunga.' } } },

  { k: 'Step 5 of the theory', t: 'Rule post-pruning (C4.5)', b: `
    <ol class="pts">
      <li><b>Grow</b> the tree fully, allowing overfitting.</li>
      <li><b>Convert</b> the tree into rules: one rule per path from the root to a leaf.</li>
      <li><b>Prune each rule</b> separately: remove any precondition whose removal does not make the rule's estimated accuracy worse.</li>
      <li><b>Sort</b> the pruned rules by estimated accuracy and use them in that order to classify new instances.</li>
    </ol>
    <p>Example: the noisy path gives the rule <b>IF Outlook = Sunny ∧ Humidity = Normal ∧ Temp = Hot THEN No</b>. Estimated error = C4.5's pessimistic error on the 16 training days (z = 0.69):</p>
    <table class="t mini"><tr><th>rule (THEN No)</th><th>covers N</th><th>wrong E</th><th>pessimistic e</th></tr>
      <tr><td>Sunny ∧ Normal ∧ Hot (original)</td><td>1</td><td>0</td><td>0.323</td></tr>
      <tr><td>Normal ∧ Hot (drop Sunny)</td><td>2</td><td>1</td><td>0.719</td></tr>
      <tr><td>Sunny ∧ Hot (drop Normal)</td><td>3</td><td>0</td><td><b>0.137 ✓</b></td></tr>
      <tr><td>Sunny ∧ Normal (drop Hot)</td><td>3</td><td>2</td><td>0.820</td></tr></table>
    <p>Drop "Humidity = Normal": the rule becomes <b>IF Sunny ∧ Hot THEN No</b> (0.137). Trying to drop more gives 0.474 (Sunny) or 0.636 (Hot): worse, so stop.</p>
    <div class="remember"><b>Why rules first?</b> (1) each path is pruned on its own, so a test can be removed from one rule and kept in another; (2) a test near the root can be removed as easily as one near a leaf (here Humidity, in the middle); (3) rules are easier for people to read.</div>`,
    tb: `
    <ol class="pts">
      <li>Tree-a full-aa <b>valarunga</b>, overfitting aanaalum paravaa illa.</li>
      <li>Tree-a rules-aa <b>maathunga</b>: root-la irundhu leaf-ku ovvoru path-um oru rule.</li>
      <li><b>Ovvoru rule-ayum</b> thaniyaa prune pannunga: eduthaa rule-oda estimated accuracy mosam aagaadha endha precondition-ayum eduthudunga.</li>
      <li>Prune aana rules-a estimated accuracy padi <b>sort</b> panni, adhe order-la pudhu instances-a classify pannunga.</li>
    </ol>
    <p>Example: noisy path-la irundhu rule <b>IF Outlook = Sunny ∧ Humidity = Normal ∧ Temp = Hot THEN No</b>. Estimated error = 16 training days-la C4.5 pessimistic error (z = 0.69):</p>
    <table class="t mini"><tr><th>rule (THEN No)</th><th>cover N</th><th>thappu E</th><th>pessimistic e</th></tr>
      <tr><td>Sunny ∧ Normal ∧ Hot (original)</td><td>1</td><td>0</td><td>0.323</td></tr>
      <tr><td>Normal ∧ Hot (Sunny eduthaa)</td><td>2</td><td>1</td><td>0.719</td></tr>
      <tr><td>Sunny ∧ Hot (Normal eduthaa)</td><td>3</td><td>0</td><td><b>0.137 ✓</b></td></tr>
      <tr><td>Sunny ∧ Normal (Hot eduthaa)</td><td>3</td><td>2</td><td>0.820</td></tr></table>
    <p>"Humidity = Normal"-a edunga: rule <b>IF Sunny ∧ Hot THEN No</b> (0.137) aagudhu. Innum edutha 0.474 (Sunny) illa 0.636 (Hot): mosam, so stop.</p>
    <div class="remember"><b>Yen modhalla rules?</b> (1) ovvoru path-um thaniyaa prune aagum, so oru test-a oru rule-la eduthu innonnula vechukkalaam; (2) root kitta irukura test-ayum leaf kitta irukura test maadhiriye easy-aa edukkalaam (inga Humidity, naduvula); (3) rules makkalukku padikka easy.</div>`,
    help: { say: 'Each rule is judged by an estimate of its error on new data. A precondition is dropped if the shorter rule is estimated to be at least as accurate.',
      words: [['Precondition', 'one test in the IF part of a rule (Temp = Hot)'], ['Covers', 'the training examples that satisfy all preconditions of the rule'], ['Pessimistic estimate', 'the error rate pushed up to account for small samples (next slide)']],
      formula: [[R`e = \dfrac{z^2}{N + z^2} \ \text{ when } E = 0`, 'the pessimistic error of a rule with no training errors']],
      steps: [['Original rule covers only the noisy day: N = 1, E = 0.', R`e = \tfrac{0.4761}{1 + 0.4761} = 0.323`], ['Drop Normal: Sunny ∧ Hot covers D1, D2 and the noisy day, all No: N = 3, E = 0.', R`e = \tfrac{0.4761}{3.4761} = 0.137`], ['0.137 < 0.323, so the shorter rule is better: drop Normal.', R`\checkmark`], ['Drop Sunny next: Hot → No covers 6 days, 3 wrong.', R`e = 0.636 > 0.137 \ (\text{keep Sunny})`], ['Drop Hot instead: Sunny → No covers 6 days, 2 wrong.', R`e = 0.474 > 0.137 \ (\text{keep Hot})`]],
      answer: 'Final rule: IF Outlook = Sunny ∧ Temp = Hot THEN No, estimated error 0.137.',
      tg: { say: 'Ovvoru rule-um pudhu data-la adhoda error estimate vechu judge aagum. Chinna rule kuraindhadhu adhe accuracy-aa irukum nu estimate aanaa precondition-a eduthudrom.',
        steps: ['Original rule noisy day-a mattum cover pannudhu: N = 1, E = 0.', 'Normal eduthaa: Sunny ∧ Hot D1, D2, noisy day-a cover pannum, ellam No: N = 3, E = 0.', '0.137 < 0.323, so chinna rule nalladhu: Normal-a edu.', 'Adutha Sunny eduthaa: Hot → No 6 days cover, 3 thappu.', 'Adhukku badhila Hot eduthaa: Sunny → No 6 days cover, 2 thappu.'],
        answer: 'Final rule: IF Outlook = Sunny ∧ Temp = Hot THEN No, estimated error 0.137.' } },
    check: { q: 'What can rule post-pruning do that pruning the tree itself cannot?', opts: [['Remove a test in the middle of one path while keeping it in other paths', 'Oru path-la naduvula irukura test-a eduthu, matha paths-la vechukkalaam'], ['Make the training accuracy higher', 'Training accuracy-a yetthum'], ['Grow new attributes', 'Pudhu attributes valarkkum']], ans: 0,
      why: 'Each path becomes its own rule, so a test (like Humidity) can be dropped from one rule only, and a test near the root is as easy to drop as one near a leaf.', hint: 'In a tree, cutting a node removes everything below it in every path through it.',
      tg: { q: 'Tree-a prune panna mudiyaadhadha rule post-pruning enna pannum?', why: 'Ovvoru path-um thani rule aagudhu, so oru test-a (Humidity maadhiri) oru rule-la mattum edukkalaam; root kitta irukura test-um leaf kitta irukura test maadhiri easy-aa edukkalaam.', hint: 'Tree-la oru node-a vettuna, adhu vazhiya pora ella path-layum keezha irukuradhu ellam poidum.' } } },

  { k: 'New word + Step 6', t: 'C4.5\'s pessimistic error: assume the worst for small leaves', b: `
    ${wordBox('Pessimistic error estimate', 'A leaf that is right on 2 of 2 training examples is not really "100 % right": with so few examples we cannot be sure. So we assume the error could be as high as an <b>upper confidence bound</b>.', `${T(R`e = \dfrac{f + \frac{z^2}{2N} + z\sqrt{\frac{f}{N} - \frac{f^2}{N} + \frac{z^2}{4N^2}}}{1 + \frac{z^2}{N}}`)}, with ${T(R`f = E/N`)}; C4.5's default confidence 25 % uses ${T(R`z \approx 0.69`)}.`, 'C4.5 prunes using only the training data: replace a subtree by a leaf when the leaf\'s pessimistic error is not larger than the subtree\'s.', { plain: '2-la 2 training examples correct-aa irukura leaf nijamaave "100 % correct" illa: ivlo kammi examples-la sure-aa solla mudiyaadhu. So error oru <b>upper confidence bound</b> alavukku irukkalaam nu assume pannrom.', ml: 'C4.5 training data-va mattum vechu prune pannum: leaf-oda pessimistic error subtree-oda error-a vida adhigam illa-na subtree-a leaf-aa maathum.' })}
    <p>Worked example: a subtree with three leaves (14 training examples, 5 errors in total). Should we replace it by one leaf?</p>
    ${PESS_TABLE}
    <div class="fbox">${tex(R`e_{sub} = \tfrac{6}{14}(0.474) + \tfrac{2}{14}(0.719) + \tfrac{6}{14}(0.474) = 0.509 \qquad e_{leaf} = 0.449 < 0.509 \;\Rightarrow\; \textbf{prune}`)}</div>`,
    tb: `
    ${wordBox('Pessimistic error estimate', 'A leaf that is right on 2 of 2 training examples is not really "100 % right": with so few examples we cannot be sure. So we assume the error could be as high as an <b>upper confidence bound</b>.', `${T(R`e = \dfrac{f + \frac{z^2}{2N} + z\sqrt{\frac{f}{N} - \frac{f^2}{N} + \frac{z^2}{4N^2}}}{1 + \frac{z^2}{N}}`)}, ${T(R`f = E/N`)}; C4.5 default confidence 25 % → ${T(R`z \approx 0.69`)}.`, 'C4.5 prunes using only the training data: replace a subtree by a leaf when the leaf\'s pessimistic error is not larger than the subtree\'s.', { plain: '2-la 2 training examples correct-aa irukura leaf nijamaave "100 % correct" illa: ivlo kammi examples-la sure-aa solla mudiyaadhu. So error oru <b>upper confidence bound</b> alavukku irukkalaam nu assume pannrom.', ml: 'C4.5 training data-va mattum vechu prune pannum: leaf-oda pessimistic error subtree-oda error-a vida adhigam illa-na subtree-a leaf-aa maathum.' })}
    <p>Worked example: moonu leaves irukura oru subtree (14 training examples, mottham 5 errors). Adha oru leaf-aa maathalaamaa?</p>
    ${PESS_TABLE}
    <div class="fbox">${tex(R`e_{sub} = \tfrac{6}{14}(0.474) + \tfrac{2}{14}(0.719) + \tfrac{6}{14}(0.474) = 0.509 \qquad e_{leaf} = 0.449 < 0.509 \;\Rightarrow\; \textbf{prune}`)}</div>`,
    derive: { title: 'Derive the upper confidence bound of the error', steps: [
      ['A node sees N examples and gets E wrong. The observed error rate is f = E/N. The true error rate p is unknown. E follows a binomial distribution, so f has mean p and variance:', R`\mathbb E[f] = p,\qquad \text{Var}(f) = \frac{p(1-p)}{N}`],
      ['For large N, f is approximately normal. With confidence c, the true p is not more than z standard deviations above f, where P(Z &gt; z) = c (C4.5: c = 25 % → z ≈ 0.69):', R`\frac{p - f}{\sqrt{p(1-p)/N}} = z`],
      ['Square both sides and collect powers of p: a quadratic equation in p.', R`(p - f)^2 = \frac{z^2}{N}\,p(1-p) \;\Rightarrow\; p^2\Big(1 + \frac{z^2}{N}\Big) - p\Big(2f + \frac{z^2}{N}\Big) + f^2 = 0`],
      ['Take the larger root (the upper bound):', R`p = \frac{2f + \frac{z^2}{N} + \sqrt{\big(2f + \frac{z^2}{N}\big)^2 - 4\big(1 + \frac{z^2}{N}\big)f^2}}{2\big(1 + \frac{z^2}{N}\big)}`],
      ['Simplify the square root: ¼ of what is inside equals z²(f/N − f²/N + z²/4N²). Divide top and bottom by 2:', R`e = \frac{f + \frac{z^2}{2N} + z\sqrt{\frac{f}{N} - \frac{f^2}{N} + \frac{z^2}{4N^2}}}{1 + \frac{z^2}{N}}`],
      ['Special case f = 0 (a pure leaf): the error is not 0 but', R`e = \frac{\frac{z^2}{2N} + \frac{z^2}{2N}}{1 + \frac{z^2}{N}} = \frac{z^2}{N + z^2}`],
      ['Mitchell\'s simpler version (normal bound, fine for large N):', R`e \approx f + z\sqrt{\frac{f(1-f)}{N}}`],
    ], tg: { title: 'Error-oda upper confidence bound-a derive pannunga', steps: [
      'Oru node N examples paakkudhu, adhula E thappu. Observed error rate f = E/N. True error rate p theriyaadhu. E binomial distribution-a follow pannum, so f-oda mean p, variance:',
      'Periya N-ku f kittatthatta normal. Confidence c-la, true p, f-ku mela z standard deviations-ku mela pogaadhu; inga P(Z &gt; z) = c (C4.5: c = 25 % → z ≈ 0.69):',
      'Rendu pakkamum square panni p powers-a serunga: p-la oru quadratic equation.',
      'Periya root-a edunga (upper bound):',
      'Square root-a simplify pannunga: ulla irukuradhoda ¼ = z²(f/N − f²/N + z²/4N²). Mela, keezha rendaiyum 2-aal divide pannunga:',
      'Special case f = 0 (pure leaf): error 0 illa, idhu:',
      'Mitchell-oda simple version (normal bound, periya N-ku podhum):',
    ] } },
    help: { say: 'Small leaves are punished: the fewer examples a leaf has, the more its estimated error is pushed above the observed error. Pruning merges small leaves into one bigger, more trustworthy leaf.',
      formula: [[R`e = \dfrac{f + \frac{z^2}{2N} + z\sqrt{\frac{f}{N} - \frac{f^2}{N} + \frac{z^2}{4N^2}}}{1 + \frac{z^2}{N}}`, 'upper bound of the error of a node'], [R`e_{sub} = \sum_i \frac{N_i}{N} e_i`, 'estimate for the whole subtree']],
      symbols: [[T('N'), 'training examples reaching the node', '6'], [T('E'), 'how many of them it misclassifies', '2'], [T('f'), 'observed error rate E/N', '0.3333'], [T('z'), 'confidence factor (25 % → 0.69)', '0.69'], [T('e'), 'pessimistic error', '0.474']],
      steps: [['Leaf 1 (N = 6, E = 2): f and the shift term.', R`f = 0.3333,\quad \tfrac{z^2}{2N} = \tfrac{0.4761}{12} = 0.0397`], ['Square root and denominator:', R`\sqrt{0.0556 - 0.0185 + 0.0033} = 0.2009,\quad 1 + \tfrac{0.4761}{6} = 1.0794`], ['Leaf 1 estimate:', R`e_1 = \tfrac{0.3333 + 0.0397 + 0.69(0.2009)}{1.0794} = \tfrac{0.5116}{1.0794} = 0.474`], ['Leaf 2 (2, 1) and leaf 3 (6, 2) the same way:', R`e_2 = 0.719,\quad e_3 = 0.474`], ['Subtree, weighted by size:', R`\tfrac{6(0.474) + 2(0.719) + 6(0.474)}{14} = \tfrac{7.126}{14} = 0.509`], ['Parent as one leaf (N = 14, E = 5):', R`e = 0.449 < 0.509 \Rightarrow \text{prune}`]],
      answer: 'The single leaf (0.449) is estimated to do better than the three small leaves (0.509), so C4.5 prunes the subtree.',
      tg: { say: 'Chinna leaves-ku thandanai: leaf-la examples evlo kammiyo, avlo adhoda estimated error observed error-a vida mela thallappadum. Pruning chinna leaves-a oru periya, nambakkoodiya leaf-aa serkkum.',
        steps: ['Leaf 1 (N = 6, E = 2): f, shift term.', 'Square root, denominator:', 'Leaf 1 estimate:', 'Leaf 2 (2, 1), leaf 3 (6, 2) adhe maadhiri:', 'Subtree, size-aal weight panni:', 'Parent oru leaf-aa (N = 14, E = 5):'],
        answer: 'Oru leaf (0.449) moonu chinna leaves-a (0.509) vida nalladhu nu estimate, so C4.5 subtree-a prune pannum.' } },
    check: { q: 'Two pure leaves: A has N = 2, E = 0; B has N = 50, E = 0. Which has the larger pessimistic error?', opts: [['A (only 2 examples)', 'A (2 examples dhaan)'], ['B (50 examples)', 'B (50 examples)'], ['Both are 0 because E = 0', 'Rendum 0, yena E = 0']], ans: 0,
      why: 'For E = 0, e = z²/(N + z²): A gives 0.4761/2.4761 = 0.192, B gives 0.4761/50.4761 = 0.009. Few examples → little evidence → bigger bound.', hint: 'Use e = z²/(N + z²). What happens when N is small?',
      tg: { q: 'Rendu pure leaves: A-ku N = 2, E = 0; B-ku N = 50, E = 0. Edhoda pessimistic error periyadhu?', why: 'E = 0-ku e = z²/(N + z²): A = 0.4761/2.4761 = 0.192, B = 0.4761/50.4761 = 0.009. Kammi examples → kammi evidence → periya bound.', hint: 'e = z²/(N + z²) use pannunga. N chinnadhaa irundha enna aagum?' } } },

  { k: 'New word + Step 7', t: 'Cost-complexity pruning (CART): a price for every leaf', b: `
    ${wordBox('Cost-complexity pruning', 'Give every leaf a <b>price</b> α. A big tree makes fewer training errors but pays for many leaves. For each α, keep the subtree with the smallest total cost. As α grows, the best tree gets smaller.', `${T(R`R_\alpha(T) = R(T) + \alpha\,|\tilde T|`)}; the node with the smallest ${T(R`g(t) = \frac{R(t) - R(T_t)}{|\tilde T_t| - 1}`)} (the <b>weakest link</b>) is pruned first.`, 'CART (and scikit-learn\'s <code>ccp_alpha</code>, <code>cost_complexity_pruning_path</code>) builds the whole sequence of pruned trees, then picks α by cross-validation.', { plain: 'Ovvoru leaf-ukkum oru <b>vilai</b> α. Periya tree training errors kammi pannum, aana niraiya leaves-ku vilai kudukkanum. Ovvoru α-kkum mottha cost kammiyaana subtree-a vechukonga. α yera yera best tree chinnadhaagum.', ml: 'CART (scikit-learn <code>ccp_alpha</code>, <code>cost_complexity_pruning_path</code>) pruned trees-oda full sequence-a kattum, appuram cross-validation vechu α choose pannum.' })}
    <div class="anim" data-anim="ccp"></div>
    <p>${L2s('<b>R(t)</b> = training error rate if node t were a leaf; <b>R(T<sub>t</sub>)</b> = training error rate of the subtree under t; <b>|T̃<sub>t</sub>|</b> = its number of leaves. Rates are errors ÷ all N training examples.', '<b>R(t)</b> = node t leaf-aa irundha training error rate; <b>R(T<sub>t</sub>)</b> = t-ku keezha irukura subtree training error rate; <b>|T̃<sub>t</sub>|</b> = adhoda leaves ennikkai. Rates = errors ÷ ella N training examples.')}</p>`,
    derive: { title: 'Where does the weakest-link formula come from?', steps: [
      ['Compare node t kept as a <b>subtree</b> T_t with t turned into a single <b>leaf</b>, using the cost R_α:', R`R_\alpha(T_t) = R(T_t) + \alpha\,|\tilde T_t|,\qquad R_\alpha(t) = R(t) + \alpha \cdot 1`],
      ['For α = 0 the subtree is never worse (it makes fewer training errors):', R`R(T_t) \le R(t)`],
      ['As α grows, the subtree pays for |T̃_t| leaves and the leaf for only one. They cost the same when:', R`R(T_t) + \alpha|\tilde T_t| = R(t) + \alpha`],
      ['Solve for α: this is the effective α of node t.', R`g(t) = \alpha = \frac{R(t) - R(T_t)}{|\tilde T_t| - 1}`],
      ['For α &gt; g(t) the leaf is cheaper, so t is pruned. The node with the <b>smallest</b> g(t) is the first to become worth pruning: the weakest link. Prune it, recompute g for the nodes above, and repeat. This gives a nested sequence T0 ⊃ T1 ⊃ … ⊃ root.', R`\alpha_1 < \alpha_2 < \cdots`],
    ], tg: { title: 'Weakest-link formula enga irundhu varudhu?', steps: [
      'Node t-a <b>subtree</b> T_t-aa vechukradhaiyum, t-a oru <b>leaf</b>-aa maathuradhaiyum cost R_α vechu compare pannunga:',
      'α = 0-ku subtree eppovum mosam illa (adhu kammi training errors pannum):',
      'α yera yera, subtree |T̃_t| leaves-ku vilai kodukkum, leaf oru leaf-ku mattum. Rendu cost-um samam aagura idam:',
      'α-ku solve pannunga: idhu dhaan node t-oda effective α.',
      'α &gt; g(t)-na leaf cost kammi, so t prune aagum. <b>Chinna</b> g(t) irukura node dhaan modhalla prune panna worth aagum: weakest link. Adha prune panni, mela irukura nodes-ku g-a thirumba kandupidichu, repeat pannunga. Idhu nested sequence T0 ⊃ T1 ⊃ … ⊃ root kudukkum.',
    ] } },
    help: { say: 'g(t) says how much training error a node saves per extra leaf. A node that saves very little per leaf is the weakest link and goes first.',
      words: [['Weakest link', 'the inner node with the smallest effective α'], ['Nested sequence', 'each tree in the sequence is a pruned version of the one before'], ['|T̃|', 'number of leaves (terminal nodes) of a tree']],
      formula: [[R`g(t) = \dfrac{R(t) - R(T_t)}{|\tilde T_t| - 1}`, 'errors saved per extra leaf']],
      symbols: [[T('R(t)'), 'error rate of t as one leaf', '7/100 for t5'], [T(R`R(T_t)`), 'error rate of the subtree under t', '3/100 for t5'], [T(R`|\tilde T_t|`), 'leaves under t', '2 for t5'], [T(R`\alpha`), 'price per leaf', '0 … 0.2']],
      steps: [['Node t5 [36 Approve, 7 Reject]: as a leaf it makes 7 errors.', R`R(t_5) = 0.07`], ['Its leaves t8 [35, 2] and t9 [1, 5] make 2 + 1 errors.', R`R(T_{t_5}) = 0.03`], ['Effective α of t5:', R`g(t_5) = \tfrac{0.07 - 0.03}{2 - 1} = 0.04`], ['Node t2 [40, 23]: 23 errors as a leaf; its 3 leaves make 4 + 2 + 1.', R`g(t_2) = \tfrac{0.23 - 0.07}{3 - 1} = 0.08`], ['Smallest g is t5, so t5 is pruned first, at α = 0.04.', R`0.04 < 0.08,\ 0.09,\ 0.095`]],
      answer: 'The weakest link is t5 with g = 0.04: for any α above 0.04 the tree without t5 is cheaper.',
      tg: { say: 'g(t) = oru node extra leaf-ukku evlo training error-a kammi pannudhu. Leaf-ku romba konjam dhaan save panra node weakest link, adhu modhalla pogum.',
        steps: ['Node t5 [36 Approve, 7 Reject]: leaf-aa 7 errors.', 'Adhoda leaves t8 [35, 2], t9 [1, 5]: 2 + 1 errors.', 't5-oda effective α:', 'Node t2 [40, 23]: leaf-aa 23 errors; adhoda 3 leaves 4 + 2 + 1.', 'Chinna g t5, so t5 modhalla prune, α = 0.04-la.'],
        answer: 'Weakest link t5, g = 0.04: α 0.04-ku mela endha value-kkum t5 illaadha tree cost kammi.' } } },

  { k: 'Worked example', t: 'The weakest-link sequence, step by step', b: `
    <p>Loan tree, 100 applicants, counts [Approve, Reject]. Leaf errors: t4 = 4, t8 = 2, t9 = 1, t6 = 2, t7 = 1, so R(T0) = 10/100 = 0.10 with 5 leaves.</p>
    <div style="overflow:auto">${ccTree()}</div>
    ${CC_TABLE}
    <table class="t mini"><tr><th>α in</th><th>[0, 0.04)</th><th>[0.04, 0.09)</th><th>[0.09, 0.12)</th><th>[0.12, 0.13)</th><th>[0.13, ∞)</th></tr>
      <tr><td>best tree</td><td>T0 (5 leaves)</td><td>T1 (4)</td><td>T2 (3)</td><td>T3 (2)</td><td>T4 (root)</td></tr></table>
    <div class="remember"><b>Choosing α:</b> CART computes the validation (or 10-fold cross-validation) error of T0 … T4 and keeps the best one. scikit-learn: <code>path = model.cost_complexity_pruning_path(X, y)</code> gives the α's; fit one tree per <code>ccp_alpha</code> and compare.</div>`,
    tb: `
    <p>Loan tree, 100 applicants, counts [Approve, Reject]. Leaf errors: t4 = 4, t8 = 2, t9 = 1, t6 = 2, t7 = 1, so R(T0) = 10/100 = 0.10, 5 leaves.</p>
    <div style="overflow:auto">${ccTree()}</div>
    ${CC_TABLE}
    <table class="t mini"><tr><th>α range</th><th>[0, 0.04)</th><th>[0.04, 0.09)</th><th>[0.09, 0.12)</th><th>[0.12, 0.13)</th><th>[0.13, ∞)</th></tr>
      <tr><td>best tree</td><td>T0 (5 leaves)</td><td>T1 (4)</td><td>T2 (3)</td><td>T3 (2)</td><td>T4 (root)</td></tr></table>
    <div class="remember"><b>α-va choose panradhu:</b> CART T0 … T4-oda validation (illa 10-fold cross-validation) error kandupidichu best-a vechukkum. scikit-learn: <code>path = model.cost_complexity_pruning_path(X, y)</code> α-kkal kudukkum; ovvoru <code>ccp_alpha</code>-kkum oru tree fit panni compare pannunga.</div>`,
    help: { say: 'After each prune the numbers of the nodes above change, because their subtree now has fewer leaves and more errors. Always recompute g before choosing the next weakest link.',
      steps: [['Step 1: g(t5) = 0.04 is the smallest. Prune t5.', R`T_1:\ 4 \text{ leaves},\ R = \tfrac{4 + 7 + 2 + 1}{100} = 0.14`], ['Step 2: t2 now has leaves t4, t5: errors 4 + 7 = 11.', R`g(t_2) = \tfrac{0.23 - 0.11}{2 - 1} = 0.12,\quad g(t_3) = 0.09,\quad g(t_1) = \tfrac{0.48 - 0.14}{3} = 0.113`], ['Smallest is t3 (0.09). Prune t3.', R`T_2:\ 3 \text{ leaves},\ R = \tfrac{4 + 7 + 12}{100} = 0.23`], ['Step 3: g(t2) = 0.12, g(t1) = (0.48 − 0.23)/2 = 0.125. Prune t2.', R`T_3:\ 2 \text{ leaves},\ R = \tfrac{23 + 12}{100} = 0.35`], ['Step 4: only the root is left.', R`g(t_1) = \tfrac{0.48 - 0.35}{1} = 0.13`], ['Check at α = 0.10: costs of T0 … T4.', R`0.60,\ 0.54,\ \mathbf{0.53},\ 0.55,\ 0.58 \Rightarrow T_2`]],
      answer: 'Sequence: T0 →(α = 0.04) T1 →(0.09) T2 →(0.12) T3 →(0.13) root. For α = 0.10 the best tree is T2.',
      tg: { say: 'Ovvoru prune-ku appuram mela irukura nodes numbers maarum, yena avanga subtree-la leaves kammi, errors adhigam. Adutha weakest link choose panradhukku munnaadi eppovum g-a thirumba kandupidinga.',
        steps: ['Step 1: g(t5) = 0.04 dhaan chinnadhu. t5 prune.', 'Step 2: t2-ku ippo leaves t4, t5: errors 4 + 7 = 11.', 'Chinnadhu t3 (0.09). t3 prune.', 'Step 3: g(t2) = 0.12, g(t1) = (0.48 − 0.23)/2 = 0.125. t2 prune.', 'Step 4: root mattum dhaan irukku.', 'α = 0.10-la check: T0 … T4 costs.'],
        answer: 'Sequence: T0 →(α = 0.04) T1 →(0.09) T2 →(0.12) T3 →(0.13) root. α = 0.10-ku best tree T2.' } },
    check: { q: 'At α = 0.05, which tree has the smallest cost R(T) + α·leaves?', opts: ['T0: 0.10 + 5α', 'T1: 0.14 + 4α', 'T2: 0.23 + 3α'], ans: 1,
      why: 'T0: 0.35, T1: 0.34, T2: 0.38. The smallest is T1 (0.04 ≤ α < 0.09).', hint: 'Put α = 0.05 into each expression.',
      tg: { q: 'α = 0.05-la endha tree-oda cost R(T) + α·leaves chinnadhu?', why: 'T0: 0.35, T1: 0.34, T2: 0.38. Chinnadhu T1 (0.04 ≤ α < 0.09).', hint: 'Ovvoru expression-layum α = 0.05 podunga.' } } },

  { k: 'More ideas', t: 'MDL, and the other issues of tree learning', b: `
    <p><b>Minimum description length (MDL).</b> Imagine sending the labels of the training data to a friend who already has the attributes. Send the tree, then the list of examples it gets wrong (the exceptions). Choose the tree that makes the message <b>shortest</b>:</p>
    <div class="fbox">${tex(R`h_{MDL} = \arg\min_h \ \underbrace{L(h)}_{\text{bits for the tree}} + \underbrace{L(D \mid h)}_{\text{bits for the exceptions}}`)}</div>
    <p>Illustration (say 10 bits per node, 8 bits per exception): a 15-node tree with 0 exceptions costs 150 bits; a 7-node tree with 2 exceptions costs 70 + 16 = <b>86 bits</b>. MDL prefers the smaller tree: a big tree must "pay" for itself by explaining many examples.</p>
    <table class="t"><tr><th>Other issue (Mitchell 3.7)</th><th>In one line</th><th>Where</th></tr>
      <tr><td>Continuous attributes</td><td>Turn a number (Temperature = 82.5) into a test "Temperature &gt; threshold"; try thresholds between class changes.</td><td>Topic 16</td></tr>
      <tr><td>Many-valued attributes</td><td>Gain prefers attributes like Date; use the gain ratio.</td><td>Topic 16</td></tr>
      <tr><td>Missing values</td><td>Use the most common value at the node, or split the example into fractions down every branch (C4.5).</td><td>Topic 16</td></tr>
      <tr><td>Attributes with costs</td><td>A blood test costs more than asking the age: divide gain by cost, e.g. Gain²/Cost.</td><td>Topic 16</td></tr></table>`,
    tb: `
    <p><b>Minimum description length (MDL).</b> Attributes already irukura oru friend-ku training data labels-a anuppureenga nu yosinga. Tree-a anuppunga, appuram adhu thappa sollura examples list (exceptions). Message-a <b>romba chinnadhaa</b> aakkura tree-a choose pannunga:</p>
    <div class="fbox">${tex(R`h_{MDL} = \arg\min_h \ \underbrace{L(h)}_{\text{bits for the tree}} + \underbrace{L(D \mid h)}_{\text{bits for the exceptions}}`)}</div>
    <p>Udhaaranam (oru node-ku 10 bits, oru exception-ku 8 bits nu vechukonga): 0 exceptions irukura 15-node tree = 150 bits; 2 exceptions irukura 7-node tree = 70 + 16 = <b>86 bits</b>. MDL chinna tree-a prefer pannum: periya tree niraiya examples-a explain panni dhaan thannoda vilai-ya "kattanum".</p>
    <table class="t"><tr><th>Matha issue (Mitchell 3.7)</th><th>Oru line-la</th><th>Enga</th></tr>
      <tr><td>Continuous attributes</td><td>Number-a (Temperature = 82.5) "Temperature &gt; threshold" test-aa maathunga; class maarura idathula thresholds try pannunga.</td><td>Topic 16</td></tr>
      <tr><td>Many-valued attributes</td><td>Gain Date maadhiri attributes-a prefer pannum; gain ratio use pannunga.</td><td>Topic 16</td></tr>
      <tr><td>Missing values</td><td>Node-la adhigama vara value use pannunga, illa example-a fractions-aa pirichu ella branch-layum anuppunga (C4.5).</td><td>Topic 16</td></tr>
      <tr><td>Attributes with costs</td><td>Blood test age kekkuradha vida costly: gain-a cost-aal divide, eg. Gain²/Cost.</td><td>Topic 16</td></tr></table>`,
    help: { say: 'MDL turns Occam\'s razor into arithmetic: a tree is worth its size only if it saves more bits in exceptions than it costs to describe.',
      words: [['Description length', 'number of bits needed to write something down'], ['Exception', 'a training example the tree misclassifies; it must be sent separately'], ['Occam\'s razor', 'prefer the simplest hypothesis that fits the data']],
      formula: [[R`L(h) + L(D\mid h)`, 'total message length']],
      steps: [['Big tree: 15 nodes × 10 bits, no exceptions.', R`150 + 0 = 150 \text{ bits}`], ['Small tree: 7 nodes × 10 bits, 2 exceptions × 8 bits.', R`70 + 16 = 86 \text{ bits}`], ['MDL picks the shorter total.', R`86 < 150 \Rightarrow \text{small tree}`], ['When would the big tree win? If the small tree had more than 10 exceptions:', R`70 + 8k > 150 \iff k > 10`]],
      answer: 'MDL picks the 7-node tree (86 bits). The big tree would win only if the small one had more than 10 exceptions.',
      tg: { say: 'MDL Occam\'s razor-a kanakku-aa maathudhu: tree describe panna aagura bits-a vida exceptions-la adhiga bits save pannaa dhaan adhoda size worth.',
        steps: ['Periya tree: 15 nodes × 10 bits, exceptions illa.', 'Chinna tree: 7 nodes × 10 bits, 2 exceptions × 8 bits.', 'MDL chinna total-a edukkum.', 'Periya tree eppo jeyikkum? Chinna tree-ku 10-ku mela exceptions irundha:'],
        answer: 'MDL 7-node tree-a (86 bits) edukkum. Chinna tree-ku 10-ku mela exceptions irundha dhaan periya tree jeyikkum.' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You do</th><th>What happens</th><th>Fix</th></tr>
    <tr><td>Choose the depth with the best <b>training</b> accuracy</td><td>Always picks the deepest tree: the most overfitted one.</td><td>Choose by <b>validation</b> (or cross-validation) accuracy.</td></tr>
    <tr><td>Choose the depth with the <b>test</b> set, then report that test accuracy</td><td>The reported number is too optimistic.</td><td>Use a validation set for choices; touch the test set once.</td></tr>
    <tr><td>Prune only when validation accuracy goes <b>up</b></td><td>Keeps useless nodes that change nothing.</td><td>Reduced-error pruning prunes when accuracy is <b>not lower</b> (≥).</td></tr>
    <tr><td>Use f = E/N as the leaf error in C4.5</td><td>Pure tiny leaves look perfect (0), so nothing is pruned.</td><td>Use the pessimistic bound: for E = 0, e = z²/(N + z²).</td></tr>
    <tr><td>Divide by |T̃<sub>t</sub>| in the effective α</td><td>Wrong order of pruning.</td><td>Divide by <b>|T̃<sub>t</sub>| − 1</b> (leaves removed).</td></tr>
    <tr><td>Forget to recompute g(t) after a prune</td><td>Ancestors keep old numbers: wrong weakest link.</td><td>Recompute g for every remaining node at each step.</td></tr>
    <tr><td>Use the error <b>count</b> in one place and the <b>rate</b> in another</td><td>α comes out 100 times too big or small.</td><td>R(t) = errors ÷ all N training examples, everywhere.</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Neenga pannuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td>Best <b>training</b> accuracy depth-a choose pannradhu</td><td>Eppovum deepest tree-a — romba overfit aanadha — edukkum.</td><td><b>Validation</b> (illa cross-validation) accuracy vechu choose pannunga.</td></tr>
    <tr><td><b>Test</b> set vechu depth choose panni, adhe test accuracy-a report pannradhu</td><td>Report panra number romba optimistic.</td><td>Choices-ku validation set; test set-a oru thadava dhaan thodanum.</td></tr>
    <tr><td>Validation accuracy <b>yerunaa</b> mattum prune pannradhu</td><td>Edhuvum maathaadha use illaadha nodes irukkum.</td><td>Reduced-error pruning accuracy <b>kora-yalana</b> (≥) prune pannum.</td></tr>
    <tr><td>C4.5-la leaf error-aa f = E/N use pannradhu</td><td>Pure chinna leaves perfect (0)-aa theriyum, edhuvum prune aagaadhu.</td><td>Pessimistic bound use pannunga: E = 0-ku e = z²/(N + z²).</td></tr>
    <tr><td>Effective α-la |T̃<sub>t</sub>|-aal divide pannradhu</td><td>Pruning order thappu.</td><td><b>|T̃<sub>t</sub>| − 1</b>-aal divide (remove aagura leaves).</td></tr>
    <tr><td>Prune-ku appuram g(t)-a thirumba kandupidikkaama irukradhu</td><td>Mela irukura nodes pazhaya numbers-la irukkum: thappaana weakest link.</td><td>Ovvoru step-layum meedhi irukura ella node-ukkum g thirumba kandupidinga.</td></tr>
    <tr><td>Oru idathula error <b>count</b>, innoru idathula <b>rate</b></td><td>α 100 madangu periyadhaa illa chinnadhaa varum.</td><td>R(t) = errors ÷ ella N training examples, ella idathulayum.</td></tr></table>`,
    help: { say: 'Judge with data the tree has not seen, use ≥ in reduced-error pruning, use the pessimistic bound in C4.5, divide by leaves − 1 in CART, and recompute after every prune.',
      steps: [['Wrong: choose by training accuracy.', R`\arg\max_d \text{acc}_{train}(d) = 12 \ (0.994)`], ['Right: choose by validation / test accuracy.', R`\arg\max_d \text{acc}_{val}(d) = 5 \ (0.867)`], ['Wrong leaf error for a pure leaf of 2 examples:', R`f = 0`], ['Right (pessimistic, z = 0.69):', R`e = \tfrac{0.4761}{2.4761} = 0.192`], ['Wrong effective α for t2 (dividing by 3):', R`\tfrac{0.16}{3} = 0.053`], ['Right (dividing by 3 − 1):', R`\tfrac{0.16}{2} = 0.08`]],
      answer: 'Validation for choices, ≥ for REP, pessimistic bound for C4.5, (leaves − 1) for CART, recompute after every prune.',
      tg: { say: 'Tree paakkaadha data vechu judge pannunga, reduced-error pruning-la ≥, C4.5-la pessimistic bound, CART-la leaves − 1-aal divide, ovvoru prune-ku appuram thirumba kandupidinga.',
        steps: ['Thappu: training accuracy vechu choose.', 'Sari: validation / test accuracy vechu choose.', '2 examples irukura pure leaf-ku thappaana leaf error:', 'Sari (pessimistic, z = 0.69):', 't2-ku thappaana effective α (3-aal divide):', 'Sari (3 − 1-aal divide):'],
        answer: 'Choices-ku validation, REP-ku ≥, C4.5-ku pessimistic bound, CART-ku (leaves − 1), ovvoru prune-ku appuram recompute.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python', t: 'Trace the pessimistic-error function, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('<b>Left:</b> the code, the lit line runs now. <b>Middle:</b> what that line means in maths. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', '<b>Left:</b> code, light aana line ippo run aagudhu. <b>Middle:</b> andha line maths-la enna. <b>Right:</b> ovvoru variable-um enna, adhoda value epdi vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The function computes the formula in three pieces a, b and c, then returns (a + b) / c. For the leaf with 6 examples and 2 errors it returns 0.474.',
      formula: [[R`e = \dfrac{\overbrace{f + \frac{z^2}{2N}}^{a} + \overbrace{z\sqrt{\cdots}}^{b}}{\underbrace{1 + \frac{z^2}{N}}_{c}}`, 'what the code computes']],
      symbols: [['<code>N</code>', 'examples reaching the leaf', '6'], ['<code>E</code>', 'errors among them', '2'], ['<code>z</code>', 'confidence factor', '0.69'], ['<code>f</code>', 'observed error rate', '0.3333'], ['<code>a, b, c</code>', 'the three pieces of the formula', '0.3730, 0.1386, 1.0794']],
      steps: [['f = E / N', R`f = 2/6 = 0.3333`], ['a = f + z·z / (2N)', R`a = 0.3333 + 0.0397 = 0.3730`], ['b = z·sqrt(f/N − f²/N + z²/(4N²))', R`b = 0.69\sqrt{0.0403} = 0.1386`], ['c = 1 + z·z / N', R`c = 1.0794`], ['return (a + b) / c', R`e = 0.5116 / 1.0794 = 0.4740`]],
      answer: 'pessimistic(6, 2) returns 0.4740, the same as the hand working.',
      tg: { say: 'Function formula-va a, b, c nu moonu piece-aa kandupidichu, (a + b) / c return pannudhu. 6 examples, 2 errors leaf-ku 0.474 return pannum.',
        steps: ['f = E / N', 'a = f + z·z / (2N)', 'b = z·sqrt(f/N − f²/N + z²/(4N²))', 'c = 1 + z·z / N', 'return (a + b) / c'],
        answer: 'pessimistic(6, 2) 0.4740 return pannudhu — hand working-la vandha adhe.' } } },
 ],

 mathlab: [
  { t: 'Depth explorer: training vs test error', tag: 'Steps 1–2',
    intro: { word: 'The overfitting curve', plain: 'Grow the tree one level deeper and look at two errors: on the training data and on new (test) data. The first always falls; the second falls, then rises again.',
      maths: `${T(R`\text{err} = 1 - \text{accuracy}`)}. Overfitting (Mitchell): a deeper tree ${T('h')} has ${T(R`\text{err}_{train}(h) < \text{err}_{train}(h')`)} but ${T(R`\text{err}_{test}(h) > \text{err}_{test}(h')`)} for a shallower ${T("h'")}.`,
      ml: 'This is how you choose <code>max_depth</code> in scikit-learn: the depth with the lowest <b>validation</b> error, not the lowest training error.',
      eg: 'Depth 5: train error 0.100, test error 0.133 (the best). Depth 12: train error 0.006, test error 0.220.',
      tg: { plain: 'Tree-a oru level deep-aa valarthu rendu errors paarunga: training data-la, pudhu (test) data-la. Modhaladhu eppovum kora-yum; rendaavadhu kora-ya, appuram thirumba yerum.',
        maths: `${T(R`\text{err} = 1 - \text{accuracy}`)}. Overfitting (Mitchell): deep tree ${T('h')}-ku shallow ${T("h'")}-a vida training error kammi, aana test error adhigam.`,
        ml: 'scikit-learn-la <code>max_depth</code> ippadi dhaan choose pannanum: <b>validation</b> error kammiyaana depth, training error kammiyaana depth illa.',
        eg: 'Depth 5: train error 0.100, test error 0.133 (best). Depth 12: train error 0.006, test error 0.220.' } },
    say: 'Move <b>max_depth</b>. Watch the two curves (blue = training error, red = test error), the coloured <b>zone</b>, the verdict and the lit row of the table. Then press <b>Start the tour</b> to see the definition of overfitting on the graph.',
    say_tg: '<b>max_depth</b>-a nagatthunga. Rendu curves (blue = training error, red = test error), colour <b>zone</b>, verdict, table-la light aagura row — ellathayum paarunga. Appuram <b>Start the tour</b> press panni overfitting definition-a graph-la paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Good: test error near its lowest', 'Nalladhu: test error kammi-kitta')}</span><span class="z-mid">⚠ ${L2('Careful: underfit, or test error starting to rise', 'Care: underfit, illa test error yera aarambikkudhu')}</span><span class="z-bad">❌ ${L2('Overfit: not safe to use', 'Overfit: use panna safe illa')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens as the tree grows (impact table)', 'Tree valara valara enna aagum (impact table)')}</div><div class="imp"></div>`;
      const ER = a => 1 - a, trE = TRAIN.map(ER), teE = TEST.map(ER);
      const BANDS = [{ x1: 0.5, x2: 1.5, color: '#d97706', label: '⚠' }, { x1: 1.5, x2: 5.5, color: '#0f766e', label: '✅ good' }, { x1: 5.5, x2: 7.5, color: '#d97706', label: '⚠' }, { x1: 7.5, x2: 12.5, color: '#c9403a', label: '❌ overfit' }];
      const line = (ys, color) => ys.slice(1).map((y, i) => ({ x1: DEPTH[i], y1: ys[i], x2: DEPTH[i + 1], y2: y, color, width: 3 }));
      const base = { segs: line(trE, '#2e44b8').concat(line(teE, '#c9403a')), texts: [{ x: 9.2, y: 0.03, t: 'training error', color: '#2e44b8' }, { x: 9.2, y: 0.245, t: 'test error', color: '#c9403a' }] };
      const pl = MK.plot(el.querySelector('.plothost'), Object.assign({ x: [0.5, 12.5], y: [0, 0.26], xlabel: 'max_depth (levels of questions)', ylabel: 'error = 1 − accuracy', bands: BANDS }, base));
      const verdict = d => { const z = zoneOfDepth(d);
        return z === 'ok' ? `<div class="zverdict z-ok">${L2(`✅ <b>Good depth.</b> Test error ${f3(teE[d - 1])} is close to the lowest (0.133 at depth 5) and the gap is small. Safe to use.`, `✅ <b>Nalla depth.</b> Test error ${f3(teE[d - 1])} lowest (depth 5-la 0.133) kitta irukku, gap chinnadhu. Use panna safe.`)}</div>`
        : z === 'mid' ? `<div class="zverdict z-mid">${L2(d === 1 ? '⚠ <b>Underfit.</b> Too few questions: both errors are high. Grow a little more.' : '⚠ <b>Careful.</b> Training error still falls but test error has started to rise: the tree begins to learn noise.', d === 1 ? '⚠ <b>Underfit.</b> Romba kammi questions: rendu errors-um adhigam. Konjam innum valarunga.' : '⚠ <b>Care.</b> Training error innum kora-yudhu, aana test error yera aarambichudhu: tree noise-a kathukka aarambikkudhu.')}</div>`
        : `<div class="zverdict z-bad">${L2(`❌ <b>Overfit.</b> Training error ${f3(trE[d - 1])} is tiny but test error ${f3(teE[d - 1])} is much higher than at depth 5. Not safe: prune it.`, `❌ <b>Overfit.</b> Training error ${f3(trE[d - 1])} romba chinnadhu, aana test error ${f3(teE[d - 1])} depth 5-a vida romba adhigam. Safe illa: prune pannunga.`)}</div>`; };
      let d = 5;
      const go = () => {
        pl.draw({ points: [{ x: d, y: trE[d - 1], color: '#2e44b8', label: f3(trE[d - 1]) }, { x: d, y: teE[d - 1], color: '#c9403a', label: f3(teE[d - 1]) }], vlines: [{ x: 5, color: '#0f766e', label: 'best (5)' }] });
        el.querySelector('.zv').innerHTML = verdict(d);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('depth', 'depth')} ${d}: ${LEAVES[d - 1]} ${L2('leaves', 'leaves')}</div>${tex(`\\text{err}_{train} = 1 - ${TRAIN[d - 1].toFixed(3)} = ${f3(trE[d - 1])}`)}${tex(`\\text{err}_{test} = 1 - ${TEST[d - 1].toFixed(3)} = ${f3(teE[d - 1])}`)}${tex(`\\text{gap} = ${TRAIN[d - 1].toFixed(3)} - ${TEST[d - 1].toFixed(3)} = ${f3(TRAIN[d - 1] - TEST[d - 1])}`)}
          <p class="stepinfo">${d > 5 ? L2(`Compared with depth 5 (h′): training error ${f3(trE[d - 1])} &lt; 0.100 and test error ${f3(teE[d - 1])} &gt; 0.133, so this tree <b>overfits</b> by Mitchell's definition.`, `Depth 5 (h′)-oda compare: training error ${f3(trE[d - 1])} &lt; 0.100, test error ${f3(teE[d - 1])} &gt; 0.133, so Mitchell definition padi indha tree <b>overfit</b>.`) : L2('No tree with a higher training error has a lower test error than this one: not overfitted.', 'Idha vida adhiga training error irukura endha tree-kkum idha vida kammi test error illa: overfit illa.')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>depth</th><th>leaves</th><th>train err</th><th>test err</th><th>gap</th><th>zone</th></tr>${DEPTH.map((x, i) => `<tr class="${x === d ? 'cur' : ''}"><td>${x}</td><td>${LEAVES[i]}</td><td>${f3(trE[i])}</td><td>${f3(teE[i])}</td><td>${f3(TRAIN[i] - TEST[i])}</td><td>${ZI[zoneOfDepth(x)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'max_depth', min: 1, max: 12, step: 1, value: d, fmt: v => String(v), onInput: v => { d = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Depth 1 underfits.</b> One question cannot describe the data: both errors are about 0.2.', '<b>1 · Depth 1 underfit.</b> Oru question data-va describe panna mudiyaadhu: rendu errors-um kittatthatta 0.2.'), tex: R`\text{err}_{train}(1) = 0.197,\quad \text{err}_{test}(1) = 0.213`,
          draw: Object.assign({}, base, { points: [{ x: 1, y: 0.197, color: '#2e44b8', label: '0.197' }, { x: 1, y: 0.213, color: '#c9403a', label: '0.213' }] }) },
        { t: L2('<b>2 · Depths 2–5: both errors fall.</b> The tree learns the real shape of the classes. Test error is lowest at depth 5.', '<b>2 · Depth 2–5: rendu errors-um kora-yudhu.</b> Tree classes-oda real shape-a kathukkudhu. Test error depth 5-la kammi.'), tex: R`\min_d \text{err}_{test}(d) = 0.133 \text{ at } d = 5`,
          draw: Object.assign({}, base, { points: [{ x: 5, y: 0.1, color: '#2e44b8', label: '0.100' }, { x: 5, y: 0.133, color: '#c9403a', label: 'best 0.133' }] }) },
        { t: L2('<b>3 · After depth 5 the curves split.</b> Training error keeps falling (the tree memorises), test error rises (the memorised details are noise).', '<b>3 · Depth 5-ku appuram curves pirinjudhu.</b> Training error kora-yudhu (tree mugappaadam pannudhu), test error yerudhu (mugappaadam panna details noise).'), tex: R`\text{err}_{train}: 0.100 \to 0.026,\qquad \text{err}_{test}: 0.133 \to 0.233`,
          draw: Object.assign({}, base, { points: [{ x: 5, y: 0.1, color: '#2e44b8' }, { x: 9, y: 0.026, color: '#2e44b8', label: '0.026' }, { x: 5, y: 0.133, color: '#c9403a' }, { x: 9, y: 0.233, color: '#c9403a', label: '0.233' }] }) },
        { t: L2('<b>4 · The definition on the graph.</b> h = depth 9, h′ = depth 5: h is better on training data, worse on test data. So h overfits.', '<b>4 · Graph-la definition.</b> h = depth 9, h′ = depth 5: h training data-la nalladhu, test data-la mosam. So h overfit.'), tex: R`0.026 < 0.100 \ \wedge\ 0.233 > 0.133 \Rightarrow h \text{ overfits}`,
          draw: Object.assign({}, base, { segs: base.segs.concat([{ x1: 5, y1: 0.1, x2: 9, y2: 0.026, color: '#6d4bc2', width: 2, dash: true }, { x1: 5, y1: 0.133, x2: 9, y2: 0.233, color: '#6d4bc2', width: 2, dash: true }]), points: [{ x: 5, y: 0.1, label: "h′" }, { x: 9, y: 0.026, label: 'h' }, { x: 5, y: 0.133, label: "h′" }, { x: 9, y: 0.233, label: 'h' }] }) },
        { t: L2('<b>5 · Choose by validation, not by training.</b> The lowest training error is at depth 12 (0.006); the lowest validation/test error at depth 5. Pick 5, or prune the big tree back to about that size.', '<b>5 · Training illa, validation vechu choose pannunga.</b> Kammi training error depth 12-la (0.006); kammi validation/test error depth 5-la. 5-a edunga, illa periya tree-a adha alavukku prune pannunga.'), tex: R`\arg\min_d \text{err}_{train} = 12 \quad\text{vs}\quad \arg\min_d \text{err}_{val} = 5`,
          draw: Object.assign({}, base, { points: [{ x: 12, y: 0.006, color: '#2e44b8', label: 'train best', left: true }, { x: 5, y: 0.133, color: '#0f766e', label: 'choose this' }] }) },
      ], { title: L2('Overfitting on this graph, step by step', 'Indha graph-la overfitting, step by step'), onEnd: go });
    } },

  { t: 'Noise explorer', tag: 'Step 2',
    intro: { word: 'Noise and memorising it', plain: 'Some training labels are simply wrong. A tree grown until every leaf is pure copies those wrong labels, and new examples that land in the same leaves get the wrong answer.',
      maths: `With noise rate ${T(R`\varepsilon`)}: a fully grown tree has test error ${T(R`2\varepsilon(1-\varepsilon)`)}, a tree that learnt the true rule has ${T(R`\varepsilon`)}. The extra error is ${T(R`\varepsilon(1-2\varepsilon)`)}, largest at ${T(R`\varepsilon = 0.25`)}.`,
      ml: 'This is why noisy data (medical records, surveys, sensors) always needs pruning or a stopping rule.',
      eg: '10 % wrong labels: full tree 0.18 test error, pruned tree 0.10.',
      tg: { plain: 'Sila training labels thappu. Ovvoru leaf-um pure aagura varaikkum valarra tree andha thappu labels-a copy pannum; adhe leaves-la vizhura pudhu examples thappaana answer vaangum.',
        maths: `Noise rate ${T(R`\varepsilon`)}: full-aa valarndha tree test error ${T(R`2\varepsilon(1-\varepsilon)`)}, true rule kathukitta tree ${T(R`\varepsilon`)}. Extra error ${T(R`\varepsilon(1-2\varepsilon)`)}, ${T(R`\varepsilon = 0.25`)}-la maximum.`,
        ml: 'Adhanaala dhaan noisy data (medical records, surveys, sensors)-ku eppovum pruning illa stopping rule venum.',
        eg: '10 % thappu labels: full tree test error 0.18, pruned tree 0.10.' } },
    say: 'Move the <b>noise rate ε</b>. Red = test error of a tree that memorises every training example, green = a well-pruned tree, blue dashed = training error of the full tree (always 0). The purple gap is the price of overfitting. Take the tour for the derivation.',
    say_tg: '<b>Noise rate ε</b>-va nagatthunga. Red = ella training example-ayum mugappaadam panra tree test error, green = nalla prune aana tree, blue dashed = full tree training error (eppovum 0). Purple gap = overfitting-oda vilai. Derivation-ku tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Clean data: a full tree is almost fine', 'Clean data: full tree kittatthatta OK')}</span><span class="z-mid">⚠ ${L2('Some noise: prune', 'Konjam noise: prune pannunga')}</span><span class="z-bad">❌ ${L2('Very noisy: a full tree is not safe', 'Romba noise: full tree safe illa')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Noise rate and test error (impact table)', 'Noise rate-um test error-um (impact table)')}</div><div class="imp"></div>`;
      const full = e => 2 * e * (1 - e), BANDS = [{ x1: 0, x2: 0.05, color: '#0f766e', label: '✅' }, { x1: 0.05, x2: 0.2, color: '#d97706', label: '⚠ prune' }, { x1: 0.2, x2: 0.5, color: '#c9403a', label: '❌ full tree not safe' }];
      const FN = [{ f: full, color: '#c9403a', width: 3.5, label: 'full tree: 2ε(1−ε)' }, { f: e => e, color: '#0f766e', width: 3.5, label: 'pruned: ε' }, { f: () => 0.004, color: '#2e44b8', width: 2, dash: true, label: 'train (full): 0' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 0.5], y: [0, 0.56], xlabel: 'ε = share of wrong labels (noise rate)', ylabel: 'test error', fns: FN, bands: BANDS });
      const verdict = e => e < 0.05 ? `<div class="zverdict z-ok">${L2('✅ <b>Clean data.</b> The full tree loses less than 0.05 accuracy; pruning still helps a little.', '✅ <b>Clean data.</b> Full tree 0.05-ku kammi dhaan accuracy izhakkum; pruning konjam help pannum.')}</div>`
        : e < 0.2 ? `<div class="zverdict z-mid">${L2('⚠ <b>Noisy.</b> The full tree makes clearly more mistakes than a pruned one. Prune, or use a stopping rule.', '⚠ <b>Noisy.</b> Full tree pruned tree-a vida clear-aa adhiga mistakes pannum. Prune pannunga, illa stopping rule.')}</div>`
        : `<div class="zverdict z-bad">${L2('❌ <b>Very noisy.</b> Memorising the labels is a disaster. Never use a fully grown tree here.', '❌ <b>Romba noisy.</b> Labels-a mugappaadam panradhu periya pirachanai. Inga full-aa valarndha tree-a eppovum use pannaadheenga.')}</div>`;
      let e = 0.1;
      const go = () => {
        pl.draw({ points: [{ x: e, y: full(e), color: '#c9403a', label: f3(full(e)) }, { x: e, y: e, color: '#0f766e', label: f3(e) }], segs: [{ x1: e, y1: e, x2: e, y2: full(e), color: '#6d4bc2', width: 4 }] });
        el.querySelector('.zv').innerHTML = verdict(e);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">+${f3(full(e) - e)} ${L2('extra error', 'extra error')}</div>${tex(`\\text{err}_{full} = 2(${MK.nice(e)})(${MK.nice(1 - e)}) = ${f4(full(e))}`)}${tex(`\\text{err}_{pruned} = \\varepsilon = ${f4(e)}`)}${tex(`\\text{extra} = ${MK.nice(e)}(1 - 2 \\times ${MK.nice(e)}) = ${f4(e * (1 - 2 * e))}`)}<p class="stepinfo">${L2(`The full tree makes ${e > 0 ? f2(full(e) / e) : '—'} times as many test mistakes as the pruned tree.`, `Full tree pruned tree-a vida ${e > 0 ? f2(full(e) / e) : '—'} madangu test mistakes pannum.`)}</p>`;
        const R = [0, 0.02, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5], near = R.reduce((b, r) => Math.abs(r - e) < Math.abs(b - e) ? r : b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>ε</th><th>${L2('full tree', 'full tree')} 2ε(1−ε)</th><th>${L2('pruned', 'pruned')} ε</th><th>${L2('extra', 'extra')}</th><th>zone</th></tr>${R.map(r => `<tr class="${r === near ? 'cur' : ''}"><td>${r}</td><td>${f3(full(r))}</td><td>${f3(r)}</td><td>${f3(full(r) - r)}</td><td>${r < 0.05 ? '✅' : r < 0.2 ? '⚠' : '❌'}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'ε (noise rate)', min: 0, max: 0.5, step: 0.01, value: e, onInput: v => { e = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · The leaf copies a training label.</b> That label is wrong with probability ε.', '<b>1 · Leaf oru training label-a copy pannudhu.</b> Andha label thappaa irukka chance ε.'), tex: R`P(\text{leaf wrong}) = \varepsilon`, draw: { points: [{ x: 0.1, y: 0.1, color: '#0f766e', label: 'ε = 0.1' }] } },
        { t: L2('<b>2 · The new example has its own label,</b> also wrong with probability ε, independently.', '<b>2 · Pudhu example-ku thani label,</b> adhuvum thappaa irukka chance ε, independent-aa.'), tex: R`P(\text{test label wrong}) = \varepsilon`, draw: { points: [{ x: 0.1, y: 0.1, color: '#0f766e', label: 'ε' }] } },
        { t: L2('<b>3 · A mistake needs exactly one flip.</b> Leaf wrong and test right, or leaf right and test wrong.', '<b>3 · Mistake-ku sariyaa oru flip venum.</b> Leaf thappu test sari, illa leaf sari test thappu.'), tex: R`\varepsilon(1-\varepsilon) + (1-\varepsilon)\varepsilon = 2\varepsilon(1-\varepsilon)`, draw: { points: [{ x: 0.1, y: 0.18, color: '#c9403a', label: '0.18' }, { x: 0.1, y: 0.1, color: '#0f766e', label: '0.10' }], segs: [{ x1: 0.1, y1: 0.1, x2: 0.1, y2: 0.18, color: '#6d4bc2', width: 4 }] } },
        { t: L2('<b>4 · The extra error is biggest at ε = 0.25.</b> Differentiate ε(1 − 2ε): 1 − 4ε = 0.', '<b>4 · Extra error ε = 0.25-la maximum.</b> ε(1 − 2ε)-a differentiate pannunga: 1 − 4ε = 0.'), tex: R`\frac{d}{d\varepsilon}\varepsilon(1-2\varepsilon) = 1 - 4\varepsilon = 0 \Rightarrow \varepsilon = 0.25,\ \text{extra} = 0.125`, draw: { points: [{ x: 0.25, y: 0.375, color: '#c9403a', label: '0.375' }, { x: 0.25, y: 0.25, color: '#0f766e', label: '0.25' }], segs: [{ x1: 0.25, y1: 0.25, x2: 0.25, y2: 0.375, color: '#6d4bc2', width: 4 }] } },
        { t: L2('<b>5 · At ε = 0.5 the labels are coin tosses.</b> Nothing can be learnt: both trees have error 0.5.', '<b>5 · ε = 0.5-la labels coin toss.</b> Edhuvum kathukka mudiyaadhu: rendu tree-kkum error 0.5.'), tex: R`2(0.5)(0.5) = 0.5 = \varepsilon`, draw: { points: [{ x: 0.5, y: 0.5, label: '0.5', left: true }] } },
      ], { title: L2('Derive the noise curve on the graph', 'Noise curve-a graph-la derive pannunga'), onEnd: go });
    } },

  { t: 'Pessimistic error calculator (C4.5)', tag: 'Step 6',
    intro: { word: 'Pessimistic (upper-bound) error', plain: 'Do not trust a small leaf\'s perfect score. Push its error up to the worst value that is still believable, given how few examples it has.',
      maths: `${T(R`e = \frac{f + \frac{z^2}{2N} + z\sqrt{\frac{f}{N} - \frac{f^2}{N} + \frac{z^2}{4N^2}}}{1 + \frac{z^2}{N}}`)}, ${T(R`f = E/N`)}. Larger N → e closer to f; larger z → bigger e.`,
      ml: 'C4.5 replaces a subtree by a leaf when the leaf\'s pessimistic error is not bigger than the size-weighted pessimistic error of the subtree\'s leaves.',
      eg: 'N = 6, E = 2, z = 0.69: f = 0.333 but e = 0.474.',
      tg: { plain: 'Chinna leaf-oda perfect score-a nambaadheenga. Adhula irukura konjam examples-a vechu, innum nambakkoodiya worst value varaikkum error-a mela thallunga.',
        maths: `${T(R`e = \frac{f + \frac{z^2}{2N} + z\sqrt{\frac{f}{N} - \frac{f^2}{N} + \frac{z^2}{4N^2}}}{1 + \frac{z^2}{N}}`)}, ${T(R`f = E/N`)}. N periyadhu → e f kitta; z periyadhu → e periyadhu.`,
        ml: 'Leaf-oda pessimistic error subtree leaves-oda size-weighted pessimistic error-a vida adhigam illa-na, C4.5 subtree-a leaf-aa maathum.',
        eg: 'N = 6, E = 2, z = 0.69: f = 0.333, aana e = 0.474.' } },
    say: 'Set <b>N</b> (examples in the leaf), <b>E</b> (errors) and the <b>confidence</b>. The curve shows the pessimistic error for the same error rate f at every N: small leaves are pushed far above f. Every step of the formula is shown, as in the exam.',
    say_tg: '<b>N</b> (leaf-la examples), <b>E</b> (errors), <b>confidence</b> set pannunga. Curve adhe error rate f-ku ovvoru N-layum pessimistic error kaattum: chinna leaves f-ku romba mela thallappadum. Formula-voda ovvoru step-um exam maadhiri varum.',
    widget(el){
      el.innerHTML = `<div class="chips">${[['0.69', '25 % (C4.5 default)'], ['1.28', '10 %'], ['1.645', '5 %']].map(([z, l]) => `<button data-z="${z}">z = ${z} · ${l}</button>`).join('')}</div><div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Big leaf: the estimate is close to f', 'Periya leaf: estimate f kitta')}</span><span class="z-mid">⚠ ${L2('Medium leaf: noticeably pessimistic', 'Medium leaf: konjam adhiga pessimistic')}</span><span class="z-bad">❌ ${L2('Tiny leaf: its score cannot be trusted', 'Romba chinna leaf: adhoda score-a namba mudiyaadhu')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Same error rate f, different leaf sizes (impact table)', 'Adhe error rate f, vera vera leaf sizes (impact table)')}</div><div class="imp"></div>`;
      let N = 6, E = 2, z = 0.69;
      const BANDS = [{ x1: 1, x2: 5, color: '#c9403a', label: '❌' }, { x1: 5, x2: 20, color: '#d97706', label: '⚠' }, { x1: 20, x2: 100, color: '#0f766e', label: '✅ big leaves' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [1, 100], y: [0, 1], xlabel: 'N = examples in the leaf (same error rate f)', ylabel: 'pessimistic error e', bands: BANDS });
      let slE;
      const go = () => {
        if (E > N){ E = N; if (slE) slE.set(N); return; }
        const f = E / N, w = pessTex(N, E, z), d = w.e - f;
        pl.draw({ fns: [{ f: n => pess(n, f * n, z), color: '#6d4bc2', width: 3.5 }], hlines: [{ y: f, color: '#0f766e', label: `f = ${f3(f)}` }], points: [{ x: N, y: w.e, label: `e = ${f3(w.e)}` }] });
        el.querySelector('.zv').innerHTML = d > 0.15 ? `<div class="zverdict z-bad">${L2(`❌ <b>Tiny leaf.</b> The estimate is ${f3(d)} above the observed error. Its training score is not believable: a good candidate to prune.`, `❌ <b>Romba chinna leaf.</b> Estimate observed error-a vida ${f3(d)} adhigam. Adhoda training score-a namba mudiyaadhu: prune panna nalla candidate.`)}</div>`
          : d > 0.05 ? `<div class="zverdict z-mid">${L2(`⚠ <b>Medium leaf.</b> The estimate is ${f3(d)} above f. Compare it with the parent before deciding.`, `⚠ <b>Medium leaf.</b> Estimate f-a vida ${f3(d)} adhigam. Decide panradhukku munnaadi parent-oda compare pannunga.`)}</div>`
          : `<div class="zverdict z-ok">${L2(`✅ <b>Big enough.</b> Only ${f3(d)} above f: the leaf's score can be trusted.`, `✅ <b>Podhumaana size.</b> f-a vida ${f3(d)} dhaan adhigam: leaf score-a nambalaam.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">e = ${f4(w.e)}</div>${tex(w.t1)}${tex(w.t2)}${tex(w.t3)}${E === 0 ? tex(`E = 0:\\ e = \\tfrac{z^2}{N + z^2} = \\tfrac{${f4(z * z)}}{${N} + ${f4(z * z)}} = ${f4(z * z / (N + z * z))}`) : ''}<p class="stepinfo">${L2(`Expected errors on ${N} new examples: N × e = ${f2(N * w.e)} (observed ${E}).`, `${N} pudhu examples-la expected errors: N × e = ${f2(N * w.e)} (observed ${E}).`)}</p>`;
        const R = [2, 5, 10, 20, 50, 100];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>N</th><th>E = f × N</th><th>f</th><th>e (z = ${z})</th><th>e − f</th><th>zone</th></tr>${R.map(n => { const ee = pess(n, f * n, z), dd = ee - f; return `<tr class="${n === R.reduce((b, r) => Math.abs(r - N) < Math.abs(b - N) ? r : b) ? 'cur' : ''}"><td>${n}</td><td>${MK.nice(f * n)}</td><td>${f3(f)}</td><td>${f3(ee)}</td><td>${f3(dd)}</td><td>${dd > 0.15 ? '❌' : dd > 0.05 ? '⚠' : '✅'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'N (examples in the leaf)', min: 1, max: 100, step: 1, value: N, fmt: v => String(v), onInput: v => { N = v; go(); } });
      slE = MK.slider(el.querySelector('.sl'), { label: 'E (errors, ≤ N)', min: 0, max: 50, step: 1, value: E, fmt: v => String(v), onInput: v => { E = v; go(); } });
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { z = +b.dataset.z; el.querySelectorAll('.chips button').forEach(x => x.classList.toggle('on', x === b)); go(); });
      el.querySelector('.chips button').classList.add('on');
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · The observed error rate f.</b> 2 errors in 6 examples: f = 0.333 (green line).', '<b>1 · Observed error rate f.</b> 6 examples-la 2 errors: f = 0.333 (green line).'), tex: R`f = E/N = 2/6 = 0.333`, draw: { fns: [{ f: n => pess(n, n / 3, 0.69), color: '#6d4bc2', width: 3.5 }], hlines: [{ y: 1 / 3, color: '#0f766e', label: 'f = 0.333' }], points: [] } },
        { t: L2('<b>2 · f is only an estimate of the true error p.</b> Its spread is √(p(1−p)/N): wide for small N.', '<b>2 · f true error p-oda estimate mattum dhaan.</b> Adhoda spread √(p(1−p)/N): chinna N-ku wide.'), tex: R`\text{sd}(f) = \sqrt{p(1-p)/N}`, draw: { fns: [{ f: n => pess(n, n / 3, 0.69), color: '#6d4bc2', width: 3.5 }], hlines: [{ y: 1 / 3, color: '#0f766e', label: 'f' }], points: [{ x: 6, y: 0.474, label: 'N = 6' }, { x: 60, y: pess(60, 20, 0.69), label: 'N = 60' }] } },
        { t: L2('<b>3 · Take the upper bound:</b> the largest p that is still z standard deviations from f. Solving the quadratic gives the formula.', '<b>3 · Upper bound edunga:</b> f-la irundhu z standard deviations-la irukura periya p. Quadratic-a solve panna formula kidaikkum.'), tex: R`\frac{p - f}{\sqrt{p(1-p)/N}} = z \Rightarrow p = e`, draw: { fns: [{ f: n => pess(n, n / 3, 0.69), color: '#6d4bc2', width: 3.5 }], hlines: [{ y: 1 / 3, color: '#0f766e', label: 'f' }], points: [{ x: 6, y: 0.474, label: 'e = 0.474' }] } },
        { t: L2('<b>4 · A pure leaf is not 0.</b> With E = 0 the bound is z²/(N + z²): 0.323 for N = 1, 0.045 for N = 10.', '<b>4 · Pure leaf 0 illa.</b> E = 0-ku bound z²/(N + z²): N = 1-ku 0.323, N = 10-ku 0.045.'), tex: R`e = \frac{z^2}{N + z^2}`, draw: { fns: [{ f: n => 0.4761 / (n + 0.4761), color: '#6d4bc2', width: 3.5 }], hlines: [{ y: 0, color: '#0f766e', label: 'f = 0' }], points: [{ x: 1, y: 0.323, label: 'N = 1: 0.323' }, { x: 10, y: 0.045, label: 'N = 10: 0.045' }] } },
        { t: L2('<b>5 · Big leaves are trusted.</b> As N grows, e comes down to f. Small leaves pay a penalty: that is what makes pruning worthwhile.', '<b>5 · Periya leaves-a nambalaam.</b> N yera yera e f-ku keezha varum. Chinna leaves-ku penalty: adhanaala dhaan pruning worth.'), tex: R`N \to \infty \Rightarrow e \to f`, draw: { fns: [{ f: n => pess(n, n / 3, 0.69), color: '#6d4bc2', width: 3.5 }], hlines: [{ y: 1 / 3, color: '#0f766e', label: 'f' }], points: [{ x: 100, y: pess(100, 100 / 3, 0.69), label: f3(pess(100, 100 / 3, 0.69)), left: true }] } },
      ], { title: L2('How the pessimistic bound works on this graph', 'Indha graph-la pessimistic bound epdi work aagudhu'), onEnd: go });
    } },

  { t: 'Cost-complexity α explorer (CART)', tag: 'Step 7',
    intro: { word: 'Cost-complexity and the weakest link', plain: 'Charge a price α for every leaf. Each pruned tree has a total cost = its training error + α × its leaves. As α rises, smaller trees become cheaper.',
      maths: `${T(R`R_\alpha(T_k) = R(T_k) + \alpha|\tilde T_k|`)} is a straight line in α with slope = number of leaves. The best tree is the lowest line; it changes at α = 0.04, 0.09, 0.12, 0.13.`,
      ml: 'scikit-learn: <code>cost_complexity_pruning_path</code> returns these α values; <code>DecisionTreeClassifier(ccp_alpha=α)</code> returns the matching tree.',
      eg: 'At α = 0.10: costs 0.60, 0.54, 0.53, 0.55, 0.58 → T2 (3 leaves).',
      tg: { plain: 'Ovvoru leaf-ukkum α vilai vachudunga. Ovvoru pruned tree-oda mottha cost = training error + α × leaves. α yera yera chinna trees cost kammi aagum.',
        maths: `${T(R`R_\alpha(T_k) = R(T_k) + \alpha|\tilde T_k|`)} α-la oru straight line, slope = leaves ennikkai. Best tree = keezha irukura line; α = 0.04, 0.09, 0.12, 0.13-la maarum.`,
        ml: 'scikit-learn: <code>cost_complexity_pruning_path</code> indha α values kudukkum; <code>DecisionTreeClassifier(ccp_alpha=α)</code> adhukku match aagura tree kudukkum.',
        eg: 'α = 0.10-la: costs 0.60, 0.54, 0.53, 0.55, 0.58 → T2 (3 leaves).' } },
    say: 'Move <b>α</b>. Each line is one pruned tree of the loan example (T0 = full tree … T4 = root only). The thick black line is the lowest cost; the tree drawn on the right is the one CART keeps at this α.',
    say_tg: '<b>α</b>-va nagatthunga. Ovvoru line-um loan example-oda oru pruned tree (T0 = full tree … T4 = root mattum). Thick black line = kammi cost; right-la varaiyura tree dhaan indha α-la CART vechukkura tree.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Medium trees: usually the best on new data', 'Medium trees: pudhu data-la perumbaalum best')}</span><span class="z-mid">⚠ ${L2('Small tree: check the validation error', 'Chinna tree: validation error check pannunga')}</span><span class="z-bad">❌ ${L2('Full tree (overfit risk) or root only (underfit)', 'Full tree (overfit risk) illa root mattum (underfit)')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="treeh" style="overflow:auto"></div><div class="tourh"></div><div class="outlab">${L2('The nested sequence of pruned trees (impact table)', 'Pruned trees-oda nested sequence (impact table)')}</div><div class="imp"></div>`;
      const COL = ['#c9403a', '#d97706', '#0f766e', '#2e44b8', '#6d4bc2'];
      const BANDS = [{ x1: 0, x2: 0.04, color: '#c9403a', label: '❌ T0' }, { x1: 0.04, x2: 0.12, color: '#0f766e', label: '✅ T1, T2' }, { x1: 0.12, x2: 0.13, color: '#d97706', label: '' }, { x1: 0.13, x2: 0.2, color: '#c9403a', label: '❌ root' }];
      const FNS = SUB.map((s, i) => ({ f: a => s.R + a * s.leaves, color: COL[i], width: 2, label: s.k }));
      const env = { f: a => Math.min(...SUB.map(s => s.R + a * s.leaves)), color: '#111827', width: 4.5 };
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 0.2], y: [0, 1.1], xlabel: 'α = price per leaf', ylabel: 'R_α(T) = R(T) + α · leaves', fns: FNS.concat([env]), bands: BANDS });
      const CUTS = { T0: [], T1: ['t5'], T2: ['t5', 't3'], T3: ['t5', 't3', 't2'], T4: ['t1'] };
      let a = 0.1;
      const go = () => {
        const s = subAt(a), i = SUB.indexOf(s);
        pl.draw({ points: [{ x: a, y: s.R + a * s.leaves, label: `${s.k}: ${f3(s.R + a * s.leaves)}` }], vlines: [{ x: a, color: '#667085' }] });
        el.querySelector('.zv').innerHTML = i === 0 ? `<div class="zverdict z-bad">${L2('❌ <b>α below 0.04: the full tree.</b> Leaves are so cheap that every split stays. This tree may overfit.', '❌ <b>α 0.04-ku keezha: full tree.</b> Leaves romba cheap, ella split-um irukkum. Indha tree overfit aagalaam.')}</div>`
          : i === 4 ? `<div class="zverdict z-bad">${L2('❌ <b>α ≥ 0.13: only the root.</b> Leaves are so expensive that the tree has one answer for everybody: underfit.', '❌ <b>α ≥ 0.13: root mattum.</b> Leaves romba costly, ellarukkum ore answer: underfit.')}</div>`
          : i === 3 ? `<div class="zverdict z-mid">${L2('⚠ <b>T3: one question only.</b> Simple, but the error rate is already 0.35. Check it against the validation error.', '⚠ <b>T3: oru question mattum.</b> Simple, aana error rate already 0.35. Validation error-oda check pannunga.')}</div>`
          : `<div class="zverdict z-ok">${L2(`✅ <b>${s.k}: ${s.leaves} leaves.</b> The weak splits are gone and the strong ones stay. This range of α usually gives the best tree on new data.`, `✅ <b>${s.k}: ${s.leaves} leaves.</b> Weak splits poiduchu, strong splits irukku. Indha α range perumbaalum pudhu data-la best tree kudukkum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${s.k} (${s.leaves} ${L2('leaves', 'leaves')})</div>` + SUB.map(t => tex(`R_\\alpha(${t.k}) = ${f2(t.R)} + ${MK.nice(a)} \\times ${t.leaves} = ${f4(t.R + a * t.leaves)}${t === s ? '\\ \\leftarrow \\min' : ''}`)).join('');
        el.querySelector('.treeh').innerHTML = ccTree(CUTS[s.k]);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>tree</th><th>leaves</th><th>R(T)</th><th>${L2('best for α in', 'best α range')}</th><th>${L2('what was pruned', 'enna prune aachu')}</th></tr>${SUB.map(t => `<tr class="${t === s ? 'cur' : ''}"><td>${t.k}</td><td>${t.leaves}</td><td>${f2(t.R)}</td><td>[${t.from}, ${t.to === Infinity ? '∞' : t.to})</td><td>${L2(t.en, t.tg)}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'α (price per leaf)', min: 0, max: 0.2, step: 0.005, value: a, onInput: v => { a = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · α = 0: only errors count.</b> The full tree T0 has the fewest training errors (0.10), so it wins.', '<b>1 · α = 0: errors mattum dhaan count.</b> Full tree T0-ku kammi training errors (0.10), so adhu jeyikkum.'), tex: R`R_0(T_k) = R(T_k):\ 0.10 < 0.14 < 0.23 < 0.35 < 0.48`, draw: { points: [{ x: 0, y: 0.1, label: 'T0 0.10' }] } },
        { t: L2('<b>2 · Each line has slope = number of leaves.</b> Big trees get expensive fastest.', '<b>2 · Ovvoru line slope = leaves ennikkai.</b> Periya trees seekiram costly aagum.'), tex: R`\frac{d R_\alpha(T_k)}{d\alpha} = |\tilde T_k|`, draw: { points: [{ x: 0.2, y: 1.1, label: 'T0: slope 5', left: true }, { x: 0.2, y: 0.68, label: 'T4: slope 1', left: true }] } },
        { t: L2('<b>3 · T0 and T1 cross at α = 0.04 = g(t5).</b> From here pruning t5 is cheaper.', '<b>3 · T0, T1 α = 0.04 = g(t5)-la cross aagudhu.</b> Inga irundhu t5-a prune panradhu cheap.'), tex: R`0.10 + 5\alpha = 0.14 + 4\alpha \Rightarrow \alpha = 0.04`, draw: { points: [{ x: 0.04, y: 0.3, label: 'α₁ = 0.04' }] } },
        { t: L2('<b>4 · The next crossings are the next weakest links.</b> 0.09 (t3), 0.12 (t2), 0.13 (root).', '<b>4 · Adutha crossings = adutha weakest links.</b> 0.09 (t3), 0.12 (t2), 0.13 (root).'), tex: R`\alpha_2 = 0.09,\ \alpha_3 = 0.12,\ \alpha_4 = 0.13`, draw: { points: [{ x: 0.09, y: 0.5, label: '0.09' }, { x: 0.12, y: 0.59, label: '0.12' }, { x: 0.13, y: 0.61, label: '0.13', left: true }] } },
        { t: L2('<b>5 · Which α in practice?</b> The black envelope gives one tree per α range. CART picks among T0 … T4 by validation or cross-validation error.', '<b>5 · Practice-la endha α?</b> Black envelope ovvoru α range-kkum oru tree kudukkum. CART T0 … T4-la validation illa cross-validation error vechu choose pannum.'), tex: R`\hat\alpha = \arg\min_{\alpha} \text{err}_{CV}(T(\alpha))`, draw: { points: [{ x: 0.1, y: 0.53, label: 'α = 0.1 → T2' }] } },
      ], { title: L2('Weakest-link pruning on this graph', 'Indha graph-la weakest-link pruning'), onEnd: go });
    } },

  { t: 'Solve it by hand: prune or keep?', tag: 'Exam working',
    intro: { word: 'The exam method for C4.5 and CART pruning', plain: 'Type the training counts of a node and of its leaves. You get every step: the pessimistic error of each leaf and of the node, the decision, and the node\'s effective α.',
      maths: '(1) f = E/N for every leaf → (2) e for every leaf → (3) e_sub = Σ (N_i/N) e_i → (4) e of the node as one leaf → (5) prune if e_node ≤ e_sub. CART: g = (R(t) − R(T_t)) / (leaves − 1), with R = errors ÷ all training examples.',
      ml: 'C4.5 (J48 in Weka) does exactly this bottom-up for every node; CART computes g(t) for every inner node and prunes the smallest first.',
      eg: 'Leaves (6, 2), (2, 1), (6, 2); node (14, 5): e_sub = 0.509, e_node = 0.449 → prune.',
      tg: { plain: 'Oru node-oda, adhoda leaves-oda training counts type pannunga. Ovvoru step-um varum: ovvoru leaf, node-oda pessimistic error, decision, node-oda effective α.',
        maths: '(1) ovvoru leaf-ukkum f = E/N → (2) ovvoru leaf-ukkum e → (3) e_sub = Σ (N_i/N) e_i → (4) node oru leaf-aa irundha e → (5) e_node ≤ e_sub na prune. CART: g = (R(t) − R(T_t)) / (leaves − 1), R = errors ÷ ella training examples.',
        ml: 'C4.5 (Weka-la J48) ovvoru node-ukkum keezha irundhu mela idhe pannum; CART ovvoru inner node-ukkum g(t) kandupidichu chinnadha modhalla prune pannum.',
        eg: 'Leaves (6, 2), (2, 1), (6, 2); node (14, 5): e_sub = 0.509, e_node = 0.449 → prune.' } },
    say: 'Type N and E for up to 3 leaves (leave N = 0 for an unused leaf), the node\'s errors as one leaf, z, and the size of the whole training set (for CART\'s α). The working appears below, step by step.',
    say_tg: '3 leaves varaikkum N, E type pannunga (use illaadha leaf-ku N = 0), node oru leaf-aa irundha errors, z, full training set size (CART α-kku). Working keezha step by step varum.',
    widget(el){
      const F = [['Leaf 1: N', 6], ['Leaf 1: E', 2], ['Leaf 2: N', 2], ['Leaf 2: E', 1], ['Leaf 3: N', 6], ['Leaf 3: E', 2], ['Node as a leaf: E', 5], ['z', 0.69], ['All training examples (for α)', 14]];
      el.innerHTML = `<div class="calcin">${F.map(([l, v], i) => `<label>${l}<input type="number" min="0" step="${i === 7 ? 0.01 : 1}" value="${v}" data-i="${i}"></label>`).join('')}</div><div class="mlwork"></div>`;
      const go = () => {
        const v = [...el.querySelectorAll('.calcin input')].map((x, i) => i === 7 ? Math.max(0.01, +x.value || 0.69) : Math.max(0, Math.floor(+x.value || 0)));
        const leaves = [[v[0], v[1]], [v[2], v[3]], [v[4], v[5]]].filter(l => l[0] > 0), z = v[7], N = sum(leaves.map(l => l[0])), En = v[6], Nall = v[8] || N;
        const box = el.querySelector('.mlwork');
        if (!leaves.length){ box.innerHTML = `<p>${L2('Enter at least one leaf with N &gt; 0.', 'N &gt; 0 irukura oru leaf-aavadhu type pannunga.')}</p>`; return; }
        const bad = leaves.some(l => l[1] > l[0]) || En > N ? `<div class="warn">${L2('Errors cannot be more than the examples (E ≤ N). Check your numbers.', 'Errors examples-a vida adhigam aaga mudiyaadhu (E ≤ N). Numbers check pannunga.')}</div>` : '';
        let h = `${bad}<ol class="mh-steps">`;
        const es = leaves.map(([n, e], i) => { const w = pessTex(n, e, z, 'L' + (i + 1)); h += `<li><div class="mh-st">${L2(`Leaf ${i + 1}: N = ${n}, E = ${e}`, `Leaf ${i + 1}: N = ${n}, E = ${e}`)}</div><div class="mh-sm">${tex(w.t1)}${tex(w.t2)}${tex(w.t3)}</div></li>`; return w.e; });
        const esub = leaves.reduce((s, l, i) => s + l[0] * es[i], 0) / N;
        h += `<li><div class="mh-st">${L2('Subtree estimate (leaves weighted by size):', 'Subtree estimate (leaves size-aal weight):')}</div><div class="mh-sm">${tex(`e_{sub} = \\frac{${leaves.map((l, i) => `${l[0]}(${f4(es[i])})`).join(' + ')}}{${N}} = ${f4(esub)}`)}</div></li>`;
        const wn = pessTex(N, Math.min(En, N), z, 'node');
        h += `<li><div class="mh-st">${L2(`The node as one leaf: N = ${N}, E = ${En}`, `Node oru leaf-aa: N = ${N}, E = ${En}`)}</div><div class="mh-sm">${tex(wn.t1)}${tex(wn.t2)}${tex(wn.t3)}</div></li>`;
        const prune = wn.e <= esub + 1e-12;
        h += `<li><div class="mh-st">${L2('Decision (C4.5):', 'Decision (C4.5):')}</div><div class="mh-sm">${tex(`e_{node} = ${f4(wn.e)} ${prune ? '\\le' : '>'} ${f4(esub)} = e_{sub} \\Rightarrow \\text{${prune ? 'PRUNE' : 'KEEP'}}`)}</div></li>`;
        const Esub = sum(leaves.map(l => l[1]));
        if (leaves.length > 1) h += `<li><div class="mh-st">${L2(`CART effective α (training set of ${Nall}):`, `CART effective α (${Nall} training examples):`)}</div><div class="mh-sm">${tex(`g = \\frac{\\frac{${En}}{${Nall}} - \\frac{${Esub}}{${Nall}}}{${leaves.length} - 1} = \\frac{${f4(En / Nall)} - ${f4(Esub / Nall)}}{${leaves.length - 1}} = ${f4((En - Esub) / Nall / (leaves.length - 1))}`)}</div></li>`;
        h += `</ol><div class="mh-ans">${prune ? L2('PRUNE: replace the subtree by one leaf.', 'PRUNE: subtree-a oru leaf-aa maathunga.') : L2('KEEP the subtree.', 'Subtree-a VECHUKONGA.')}</div>`;
        box.innerHTML = h;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },
 ],

 examples: [
  { t: 'Spot overfitting in a table of accuracies', kind: 'Data written in the code', say: 'The training and test accuracies of trees of depth 1 to 10 are <b>written into the code</b> (they come from Example 3). The program finds the depth with the best test accuracy and marks every deeper tree whose test accuracy is lower: those trees overfit. Press <b>Trace step by step</b> to watch <code>best</code> move.',
    say_tg: 'Depth 1 to 10 trees-oda training, test accuracies <b>code-laye ezhudhirukku</b> (Example 3-la irundhu vandhadhu). Program best test accuracy depth-a kandupidichu, adha vida deep-aana, test accuracy kammiyaana ella tree-ayum mark pannum: andha trees overfit. <b>Trace step by step</b> press panni <code>best</code> nagaradha paarunga.',
    code: `train = [0.803, 0.877, 0.880, 0.880, 0.900, 0.914, 0.934, 0.951, 0.974, 0.986]
test  = [0.787, 0.860, 0.860, 0.860, 0.867, 0.840, 0.827, 0.807, 0.767, 0.780]

best = 0
for d in range(len(test)):
    if test[d] > test[best]:
        best = d

print("depth  train  test   gap")
for d in range(len(test)):
    gap = train[d] - test[d]
    note = "overfit" if d > best and test[d] < test[best] else ""
    print(f"{d + 1:5}  {train[d]:.3f}  {test[d]:.3f}  {gap:.3f}  {note}")
print("Best depth:", best + 1, "with test accuracy", test[best])`,
    vars: [['train', 'training accuracy of the tree of each depth', 'written in the code (from Example 3)', 'acc_train(d)'], ['test', 'test accuracy of the tree of each depth', 'written in the code', 'acc_test(d), our estimate of 1 − error_𝒟'], ['best', 'list position of the highest test accuracy so far', 'starts at 0; moves when test[d] &gt; test[best]', 'arg max acc_test = position 4 (depth 5)'], ['d', 'list position (depth − 1)', 'the loops go 0, 1, …, 9', 'depth = d + 1'], ['gap', 'how much better the tree looks on its training data', '<code>train[d] - test[d]</code>', 'acc_train − acc_test'], ['note', '"overfit" for deeper trees with lower test accuracy', 'Mitchell\'s definition with h′ = the best depth', 'error_train smaller, error_test larger']],
    vars_tg: [['ovvoru depth tree-oda training accuracy', 'code-la ezhudhirukku (Example 3-la irundhu)'], ['ovvoru depth tree-oda test accuracy', 'code-la ezhudhirukku'], ['ippo varaikkum adhiga test accuracy irukura list position', '0-la start; test[d] &gt; test[best] aanaa nagarum'], ['list position (depth − 1)', 'loops 0, 1, …, 9 pogum'], ['tree adhoda training data-la evlo nalla theriyudhu', '<code>train[d] - test[d]</code>'], ['adhiga deep, kammi test accuracy irukura trees-ku "overfit"', 'h′ = best depth vechu Mitchell definition']],
    help: { problem: 'Given the training and test accuracy of trees of depth 1 to 10, find the best depth and the depths that overfit.',
      formulas: [[R`\text{gap}(d) = \text{acc}_{train}(d) - \text{acc}_{test}(d)`, 'how much better the tree looks on its own data'], [R`d^* = \arg\max_d \text{acc}_{test}(d)`, 'the best depth']],
      symbols: [['train, test', 'accuracies for depth 1 … 10', 'lists of 10 numbers'], ['best', 'position of the best test accuracy', '4 → depth 5'], ['gap', 'train − test', '0.033 at depth 5']],
      steps: [['Largest test accuracy:', R`\max(0.787, \ldots, 0.780) = 0.867 \text{ at depth } 5`], ['Gap at depth 5:', R`0.900 - 0.867 = 0.033`], ['Depth 6: deeper, lower test accuracy → overfit.', R`0.840 < 0.867`], ['Gap at depth 9 (the worst):', R`0.974 - 0.767 = 0.207`], ['Every depth from 6 to 10 has test accuracy below 0.867.', R`\text{overfit: } d = 6, \ldots, 10`]],
      answer: 'Best depth 5 (test accuracy 0.867). Depths 6–10 are marked "overfit"; the gap grows from 0.033 to over 0.2.',
      tg: { problem: 'Depth 1 to 10 trees-oda training, test accuracy kuduthirukku. Best depth-um, overfit aagura depths-um kandupidinga.',
        steps: ['Periya test accuracy:', 'Depth 5-la gap:', 'Depth 6: deep, test accuracy kammi → overfit.', 'Depth 9-la gap (worst):', '6 to 10 ella depth-kkum test accuracy 0.867-ku kammi.'],
        answer: 'Best depth 5 (test accuracy 0.867). Depth 6–10 "overfit" nu mark aagum; gap 0.033-la irundhu 0.2-ku mela pogudhu.' } } },

  { t: 'Reduced-error pruning by hand', kind: 'Data written in the code', say: 'The over-grown Play Tennis tree is a <b>nested dictionary</b>; every inner node keeps the [Yes, No] counts of its training days. The program tries replacing each inner node by a leaf, measures the accuracy on the 10 <b>validation</b> days and keeps the best prune, until every prune hurts. (Tracing is long: watch <code>best_path</code> and <code>acc</code>.)',
    say_tg: 'Over-grown Play Tennis tree oru <b>nested dictionary</b>; ovvoru inner node-um adhoda training days-oda [Yes, No] counts vechirukku. Program ovvoru inner node-ayum leaf-aa maathi, 10 <b>validation</b> days-la accuracy measure panni, best prune-a vechukkum — ella prune-um kedudhal aagura varaikkum. (Trace neelam: <code>best_path</code>, <code>acc</code>-a paarunga.)',
    code: `${REP_TREE_PY}

${REP_FUN_PY}

acc = accuracy(tree, valid)
print(f"Start: validation accuracy = {acc:.2f}")
while isinstance(tree, dict):
    best_path, best_acc = None, -1
    for path in inner_nodes(tree):
        a = accuracy(pruned(tree, path), valid)
        if a > best_acc:
            best_path, best_acc = path, a
    if best_acc < acc:
        break
    tree = pruned(tree, best_path)
    acc = best_acc
    print(f"Prune node at {' > '.join(best_path) or 'root'}: accuracy = {acc:.2f}")
print("Stop: every other prune lowers the accuracy.")
print(tree)`,
    vars: [['tree', 'the tree as nested dictionaries; leaves are "Yes" / "No"', 'written in the code; replaced by a smaller copy after each prune', 'T'], ['valid', 'the 10 validation days, label last', 'written in the code', 'the validation set'], ['acc', 'validation accuracy of the current tree', '<code>accuracy(tree, valid)</code>: 7/10, then 9/10, then 10/10', 'acc_val(T)'], ['path', 'the answers that lead from the root to one inner node', '<code>inner_nodes(tree)</code>, e.g. ("Sunny", "Normal")', 'the node t we try to prune'], ['a', 'validation accuracy if that node were a leaf', '<code>accuracy(pruned(tree, path), valid)</code>', 'acc_val(T with t pruned)'], ['best_path, best_acc', 'the best prune of this round', 'kept when a &gt; best_acc', 'round 1: ("Sunny", "Normal"), 0.90']],
    vars_tg: [['nested dictionaries-aa tree; leaves "Yes" / "No"', 'code-la ezhudhirukku; ovvoru prune-ku appuram chinna copy-aa maarum'], ['10 validation days, label kadaisiya', 'code-la ezhudhirukku'], ['ippo irukura tree-oda validation accuracy', '<code>accuracy(tree, valid)</code>: 7/10, appuram 9/10, appuram 10/10'], ['root-la irundhu oru inner node-ku pora answers', '<code>inner_nodes(tree)</code>, eg. ("Sunny", "Normal")'], ['andha node leaf-aa irundha validation accuracy', '<code>accuracy(pruned(tree, path), valid)</code>'], ['indha round-oda best prune', 'a &gt; best_acc aanaa vechukkum']],
    help: { problem: 'Prune the over-grown Play Tennis tree with reduced-error pruning, using 10 validation days.',
      formulas: [[R`\text{acc}_{val}(T) = \frac{\#\text{correct}}{10}`, 'the score of a tree'], [R`\text{prune } t \text{ if } \text{acc}_{val}(T - t) \ge \text{acc}_{val}(T)`, 'reduced-error rule']],
      symbols: [['acc', 'current validation accuracy', '0.70 → 0.90 → 1.00'], ['path', 'which node', '("Sunny", "Normal")'], ['best_acc', 'best accuracy of a round', '0.90, then 1.00']],
      steps: [['Start:', R`\text{acc} = 7/10 = 0.70`], ['Round 1 (try 5 nodes): 0.70, 0.60, 0.90, 0.60, 0.80 → prune Sunny > Normal.', R`\text{acc} = 0.90`], ['Round 2 (4 nodes): 0.70, 0.60, 0.80, 1.00 → prune Rain > Strong.', R`\text{acc} = 1.00`], ['Round 3 (3 nodes): 0.70, 0.70, 0.80, all below 1.00.', R`\text{stop}`]],
      answer: 'Start 0.70 → prune Sunny > Normal (0.90) → prune Rain > Strong (1.00) → stop. Final tree: Outlook → Sunny: Humidity, Overcast: Yes, Rain: Wind.',
      tg: { problem: '10 validation days vechu over-grown Play Tennis tree-a reduced-error pruning panni prune pannunga.',
        steps: ['Start:', 'Round 1 (5 nodes try): 0.70, 0.60, 0.90, 0.60, 0.80 → Sunny > Normal prune.', 'Round 2 (4 nodes): 0.70, 0.60, 0.80, 1.00 → Rain > Strong prune.', 'Round 3 (3 nodes): 0.70, 0.70, 0.80, ellam 1.00-ku kammi.'],
        answer: 'Start 0.70 → Sunny > Normal prune (0.90) → Rain > Strong prune (1.00) → stop. Final tree: Outlook → Sunny: Humidity, Overcast: Yes, Rain: Wind.' } } },

  { t: 'Training vs test accuracy as the tree grows', kind: 'Library: scikit-learn and matplotlib', say: '<code>make_moons</code> makes 500 noisy points of two classes (fixed <code>random_state</code>, so every run gives the same numbers). We grow trees with <code>max_depth</code> 1 … 12 and plot both accuracies: the classic overfitting curve. (Here the test set plays the role of the validation set; in a real project keep a third set for the final report.) The first run loads scikit-learn, which takes a few seconds.',
    say_tg: '<code>make_moons</code> rendu classes-la 500 noisy points undaakkum (fixed <code>random_state</code>, so ovvoru run-layum adhe numbers). <code>max_depth</code> 1 … 12 trees valarthu rendu accuracies-ayum plot pannrom: classic overfitting curve. (Inga test set validation set velai seiyudhu; real project-la kadaisi report-ku moonaavadhu set vechukonga.) First run-la scikit-learn load aaga konjam seconds aagum.',
    code: `import matplotlib.pyplot as plt
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = make_moons(n_samples=500, noise=0.35, random_state=0)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=0)

depths, train_acc, test_acc = [], [], []
for d in range(1, 13):
    model = DecisionTreeClassifier(max_depth=d, random_state=0)
    model.fit(X_train, y_train)
    depths.append(d)
    train_acc.append(model.score(X_train, y_train))
    test_acc.append(model.score(X_test, y_test))
    print(f"depth {d:2}: leaves {model.get_n_leaves():2}  train {train_acc[-1]:.3f}  test {test_acc[-1]:.3f}")

best = depths[test_acc.index(max(test_acc))]
print("Best depth by test accuracy:", best)

plt.figure(figsize=(6, 3.4))
plt.plot(depths, train_acc, "o-", label="training accuracy")
plt.plot(depths, test_acc, "s-", label="test accuracy")
plt.axvline(best, color="green", linestyle="--", label="best depth")
plt.xlabel("max_depth")
plt.ylabel("accuracy")
plt.title("Deeper trees: better on training data, worse on new data")
plt.legend()
plt.show()`,
    vars: [['X, y', '500 points (2 numbers each) and their classes 0 / 1', '<code>make_moons(..., noise=0.35, random_state=0)</code>', 'the data set'], ['X_train, X_test', '350 training points and 150 test points', '<code>train_test_split(test_size=0.3, random_state=0)</code>', 'training set and test set'], ['d', 'the maximum depth allowed', 'the loop goes 1 … 12', 'pre-pruning by max_depth'], ['model', 'a decision tree grown with that limit', '<code>DecisionTreeClassifier(max_depth=d).fit(...)</code>', 'h_d'], ['train_acc, test_acc', 'lists of accuracies, one per depth', '<code>model.score(...)</code> = share correct', 'acc_train(d), acc_test(d)'], ['best', 'depth with the highest test accuracy', '<code>test_acc.index(max(test_acc))</code> + lookup in depths', 'arg max acc_test = 5']],
    vars_tg: [['500 points (ovvonnukkum 2 numbers), avanga classes 0 / 1', '<code>make_moons(..., noise=0.35, random_state=0)</code>'], ['350 training points, 150 test points', '<code>train_test_split(test_size=0.3, random_state=0)</code>'], ['allow panra maximum depth', 'loop 1 … 12 pogum'], ['andha limit-oda valarndha decision tree', '<code>DecisionTreeClassifier(max_depth=d).fit(...)</code>'], ['ovvoru depth-kkum oru accuracy, lists', '<code>model.score(...)</code> = correct pangu'], ['adhiga test accuracy irukura depth', '<code>test_acc.index(max(test_acc))</code> + depths-la lookup']],
    help: { problem: 'Grow trees of depth 1 to 12 on noisy two-class data. Compare training and test accuracy and choose the depth.',
      formulas: [[R`\text{acc} = \frac{\#\text{correct}}{\#\text{examples}}`, 'what model.score returns'], [R`d^* = \arg\max_d \text{acc}_{test}(d)`, 'the chosen depth']],
      symbols: [['X_train', 'points the tree learns from', '350'], ['X_test', 'new points to check on', '150'], ['max_depth', 'the stopping rule', '1 … 12']],
      steps: [['Depth 1 (2 leaves):', R`0.803 \text{ train},\ 0.787 \text{ test}`], ['Depth 5 (15 leaves), the best test accuracy:', R`0.900 \text{ train},\ 0.867 \text{ test}`], ['Depth 9 (42 leaves):', R`0.974 \text{ train},\ 0.767 \text{ test}`], ['Depth 12 (47 leaves):', R`0.994 \text{ train},\ 0.780 \text{ test}`], ['Training accuracy only rises; test accuracy peaks at depth 5.', R`d^* = 5`]],
      answer: 'Best depth by test accuracy: 5. Beyond it the training accuracy keeps rising (to 0.994) while the test accuracy falls to about 0.78.',
      tg: { problem: 'Noisy two-class data-la depth 1 to 12 trees valarunga. Training, test accuracy compare panni depth choose pannunga.',
        steps: ['Depth 1 (2 leaves):', 'Depth 5 (15 leaves), best test accuracy:', 'Depth 9 (42 leaves):', 'Depth 12 (47 leaves):', 'Training accuracy yeri-kitte irukku; test accuracy depth 5-la peak.'],
        answer: 'Test accuracy padi best depth: 5. Adhukku appuram training accuracy yerudhu (0.994 varaikkum), test accuracy 0.78 kitta kora-yudhu.' } } },

  { t: 'Cost-complexity pruning path (ccp_alpha)', kind: 'Library: scikit-learn and matplotlib', say: 'Grow the <b>full</b> tree on the same data, ask scikit-learn for its <b>cost-complexity pruning path</b> (every weakest-link α), fit one pruned tree per α and compare. Among the α\'s with the best test accuracy we keep the largest one: the simplest tree.',
    say_tg: 'Adhe data-la <b>full</b> tree valarthu, scikit-learn-kitta adhoda <b>cost-complexity pruning path</b> (ovvoru weakest-link α) kelunga, ovvoru α-kkum oru pruned tree fit panni compare pannunga. Best test accuracy irukura α-kkal-la periya α-va vechukkrom: romba simple tree.',
    code: `import matplotlib.pyplot as plt
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = make_moons(n_samples=500, noise=0.35, random_state=0)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=0)

full = DecisionTreeClassifier(random_state=0).fit(X_train, y_train)
print("Full tree:", full.get_n_leaves(), "leaves, test accuracy", round(full.score(X_test, y_test), 3))

path = full.cost_complexity_pruning_path(X_train, y_train)
alphas = path.ccp_alphas
print("Number of alphas on the path:", len(alphas))

results = []
for a in alphas:
    m = DecisionTreeClassifier(random_state=0, ccp_alpha=a).fit(X_train, y_train)
    results.append((a, m.get_n_leaves(), m.score(X_train, y_train), m.score(X_test, y_test)))

for a, leaves, tr, te in results[::5]:
    print(f"alpha {a:.5f}: {leaves:2} leaves  train {tr:.3f}  test {te:.3f}")

best = max(results, key=lambda r: (r[3], r[0]))
print(f"Chosen alpha {best[0]:.5f}: {best[1]} leaves, test accuracy {best[3]:.3f}")

plt.figure(figsize=(6, 3.4))
plt.plot([r[0] for r in results], [r[2] for r in results], "o-", drawstyle="steps-post", label="training")
plt.plot([r[0] for r in results], [r[3] for r in results], "s-", drawstyle="steps-post", label="test")
plt.xlabel("ccp_alpha")
plt.ylabel("accuracy")
plt.title("Bigger alpha = smaller tree")
plt.legend()
plt.show()`,
    vars: [['full', 'the fully grown tree (no limits)', '<code>DecisionTreeClassifier().fit(...)</code>: 50 leaves', 'T0'], ['path.ccp_alphas', 'the effective α of each weakest-link prune, in increasing order', '<code>cost_complexity_pruning_path(X_train, y_train)</code>', 'α₁ &lt; α₂ &lt; … (26 values)'], ['a', 'one α from the path', 'the loop over alphas', 'the price per leaf'], ['m', 'the tree pruned with that α', '<code>DecisionTreeClassifier(ccp_alpha=a).fit(...)</code>', 'T(α)'], ['results', 'list of (α, leaves, train acc, test acc)', 'one tuple per α', 'the table of the sequence'], ['best', 'the tuple with the highest test accuracy; ties → larger α', '<code>max(results, key=lambda r: (r[3], r[0]))</code>', 'α = 0.00547, 12 leaves, 0.873']],
    vars_tg: [['full-aa valarndha tree (limits illa)', '<code>DecisionTreeClassifier().fit(...)</code>: 50 leaves'], ['ovvoru weakest-link prune-oda effective α, yerum order-la', '<code>cost_complexity_pruning_path(X_train, y_train)</code>'], ['path-la oru α', 'alphas mela loop'], ['andha α vechu prune aana tree', '<code>DecisionTreeClassifier(ccp_alpha=a).fit(...)</code>'], ['(α, leaves, train acc, test acc) list', 'ovvoru α-kkum oru tuple'], ['adhiga test accuracy tuple; tie-na periya α', '<code>max(results, key=lambda r: (r[3], r[0]))</code>']],
    help: { problem: 'Use scikit-learn\'s cost-complexity pruning path to prune the full tree, and choose α.',
      formulas: [[R`R_\alpha(T) = R(T) + \alpha|\tilde T|`, 'the cost minimised for each α (scikit-learn uses the weighted Gini impurity as R)'], [R`\hat\alpha = \arg\max_\alpha \text{acc}_{test}(T(\alpha))`, 'choose α by held-out accuracy']],
      symbols: [['ccp_alphas', 'the weakest-link α values', '26 values from 0 to 0.183'], ['get_n_leaves()', 'size of the pruned tree', '50 → 1']],
      steps: [['Full tree (α = 0):', R`50 \text{ leaves},\ \text{test } 0.787`], ['The path has 26 α values; each one removes the next weakest link.', R`\alpha_1 < \alpha_2 < \cdots < \alpha_{26}`], ['Best test accuracy 0.873 for 16, 15 and 12 leaves; take the largest α (simplest tree).', R`\alpha = 0.00547,\ 12 \text{ leaves}`], ['Largest α: only the root is left.', R`1 \text{ leaf},\ \text{test } 0.440`]],
      answer: 'Pruning the 50-leaf tree back to 12 leaves (ccp_alpha ≈ 0.0055) raises the test accuracy from 0.787 to 0.873.',
      tg: { problem: 'scikit-learn cost-complexity pruning path vechu full tree-a prune panni α choose pannunga.',
        steps: ['Full tree (α = 0):', 'Path-la 26 α values; ovvonnum adutha weakest link-a eduthudum.', 'Best test accuracy 0.873 — 16, 15, 12 leaves-ku; periya α (simple tree) edunga.', 'Periya α: root mattum dhaan.'],
        answer: '50-leaf tree-a 12 leaves-ku prune panna (ccp_alpha ≈ 0.0055) test accuracy 0.787-la irundhu 0.873 aagudhu.' } } },

  { t: 'Real world: should the hospital prune this branch?', kind: 'Data typed by the user', say: 'A hospital\'s triage tree has a branch "Age &gt; 60?" with three small leaves. The program <b>reads</b> each leaf\'s N and E, the branch\'s errors if it were one leaf, and z, then applies C4.5\'s pessimistic test. Change the Input box (try leaves 20 2 / 20 3 / 20 2 and node errors 12) and run again.',
    say_tg: 'Oru hospital triage tree-la "Age &gt; 60?" branch-ku moonu chinna leaves. Program ovvoru leaf-oda N, E-a, branch oru leaf-aa irundha errors-a, z-a <b>padichu</b> C4.5 pessimistic test pannum. Input box-a maathi (leaves 20 2 / 20 3 / 20 2, node errors 12 try pannunga) thirumba run pannunga.',
    input: '3\n6 2\n2 1\n6 2\n5\n0.69',
    table: `<table class="t"><tr><th>Leaf under "Age &gt; 60?"</th><th>patients N</th><th>wrongly triaged E</th></tr><tr><td>BP high → urgent</td><td>6</td><td>2</td></tr><tr><td>BP normal, diabetic → urgent</td><td>2</td><td>1</td></tr><tr><td>BP normal, not diabetic → routine</td><td>6</td><td>2</td></tr><tr><td><b>whole branch as one leaf</b> (majority)</td><td>14</td><td>5</td></tr></table>`,
    code: `import math

def pessimistic(N, E, z=0.69):
    f = E / N
    a = f + z * z / (2 * N)
    b = z * math.sqrt(f / N - f * f / N + z * z / (4 * N * N))
    c = 1 + z * z / N
    return (a + b) / c

k = int(input("Number of leaves: "))
leaves = []
for i in range(k):
    n, e = input().split()
    leaves.append((int(n), int(e)))
node_errors = int(input("Errors if the branch were one leaf: "))
z = float(input("z: "))

total = sum(n for n, e in leaves)
subtree = 0
for n, e in leaves:
    est = pessimistic(n, e, z)
    print(f"leaf N={n:3} E={e:2}: f = {e / n:.3f}, pessimistic e = {est:.3f}")
    subtree = subtree + n * est
subtree = subtree / total
node = pessimistic(total, node_errors, z)
print(f"Subtree estimate = {subtree:.3f}")
print(f"One leaf estimate = {node:.3f}")
print("PRUNE: use one leaf" if node <= subtree else "KEEP the subtree")`,
    vars: [['k', 'number of leaves in the branch', 'first input line', '3'], ['leaves', 'list of (N, E) for each leaf', 'k lines, each "N E"', '(6, 2), (2, 1), (6, 2)'], ['node_errors', 'errors if the whole branch were one leaf', 'next input line', 'E = 5'], ['total', 'patients reaching the branch', '<code>sum(n for n, e in leaves)</code>', 'N = 14'], ['est', 'pessimistic error of one leaf', '<code>pessimistic(n, e, z)</code>', '0.474, 0.719, 0.474'], ['subtree', 'size-weighted estimate of the subtree', 'Σ n × est, then ÷ total', 'e_sub = 0.509'], ['node', 'pessimistic error of the branch as one leaf', '<code>pessimistic(total, node_errors, z)</code>', 'e = 0.449']],
    vars_tg: [['branch-la leaves ennikkai', 'modhal input line'], ['ovvoru leaf-ukkum (N, E) list', 'k lines, ovvonnum "N E"'], ['full branch oru leaf-aa irundha errors', 'adutha input line'], ['branch-a reach panra patients', '<code>sum(n for n, e in leaves)</code>'], ['oru leaf-oda pessimistic error', '<code>pessimistic(n, e, z)</code>'], ['subtree-oda size-weighted estimate', 'Σ n × est, appuram ÷ total'], ['branch oru leaf-aa irundha pessimistic error', '<code>pessimistic(total, node_errors, z)</code>']],
    help: { problem: 'Three leaves (6, 2), (2, 1), (6, 2); as one leaf the branch makes 5 errors in 14. With z = 0.69, should the hospital prune the branch?',
      formulas: [[R`e = \frac{f + \frac{z^2}{2N} + z\sqrt{\frac{f}{N} - \frac{f^2}{N} + \frac{z^2}{4N^2}}}{1 + \frac{z^2}{N}}`, 'pessimistic error of a node'], [R`e_{sub} = \sum_i \frac{N_i}{N} e_i`, 'subtree estimate']],
      symbols: [['N, E', 'patients and errors at a leaf', '6, 2'], ['z', 'confidence factor', '0.69']],
      steps: [['Leaf (6, 2):', R`e = 0.474`], ['Leaf (2, 1):', R`e = 0.719`], ['Leaf (6, 2):', R`e = 0.474`], ['Subtree:', R`\tfrac{6(0.474) + 2(0.719) + 6(0.474)}{14} = 0.509`], ['One leaf (14, 5):', R`e = 0.449 \le 0.509 \Rightarrow \text{PRUNE}`]],
      answer: 'Subtree estimate 0.509, one-leaf estimate 0.449: PRUNE. (With leaves 20 2 / 20 3 / 20 2 and 12 node errors the answer is KEEP.)',
      tg: { problem: 'Moonu leaves (6, 2), (2, 1), (6, 2); oru leaf-aa branch 14-la 5 errors. z = 0.69-la hospital branch-a prune pannalaamaa?',
        steps: ['Leaf (6, 2):', 'Leaf (2, 1):', 'Leaf (6, 2):', 'Subtree:', 'Oru leaf (14, 5):'],
        answer: 'Subtree estimate 0.509, oru leaf estimate 0.449: PRUNE. (Leaves 20 2 / 20 3 / 20 2, node errors 12 kudutthaa KEEP.)' } } },
 ],

 predict: [
  { lv: 'b', code: `train = 1.00
test = 0.787
print(round(train - test, 3))`, opts: ['0.213', '1.787', '0.787'], ans: '0.213', why: 'The gap is training accuracy minus test accuracy: 1.00 − 0.787 = 0.213.', why_tg: 'Gap = training accuracy − test accuracy: 1.00 − 0.787 = 0.213.' },
  { lv: 'b', code: `N, E = 6, 2
f = E / N
print(round(f, 2))`, opts: ['0.33', '3.0', '0.67'], ans: '0.33', why: 'f = E / N = 2 / 6 = 0.333…, rounded to 2 places: 0.33. This is the observed error rate, before the pessimistic correction.', why_tg: 'f = E / N = 2 / 6 = 0.333…, 2 places-ku round: 0.33. Idhu pessimistic correction-ku munnaadi observed error rate.' },
  { lv: 'b', code: `acc_now = 0.70
acc_pruned = 0.70
print("prune" if acc_pruned >= acc_now else "keep")`, opts: ['prune', 'keep', '0.7'], ans: 'prune', why: 'Reduced-error pruning removes a node when the tree is no worse: 0.70 ≥ 0.70 is True, so it prints prune.', why_tg: 'Tree mosam aagalana reduced-error pruning node-a eduthudum: 0.70 ≥ 0.70 True, so prune print aagum.' },
  { lv: 'a', code: `R_t, R_sub, leaves = 0.07, 0.03, 2
alpha = (R_t - R_sub) / (leaves - 1)
print(round(alpha, 2))`, opts: ['0.04', '0.02', '0.05'], ans: '0.04', why: 'Effective α = (0.07 − 0.03) / (2 − 1) = 0.04 / 1 = 0.04. Dividing by leaves (2) instead of leaves − 1 would give the wrong 0.02.', why_tg: 'Effective α = (0.07 − 0.03) / (2 − 1) = 0.04 / 1 = 0.04. leaves − 1-ku badhila leaves (2)-aal divide panna thappaana 0.02 varum.' },
  { lv: 'a', code: `g = {"t1": 0.095, "t2": 0.08, "t3": 0.09, "t5": 0.04}
print(min(g, key=g.get))`, opts: ['t5', 't1', '0.04'], ans: 't5', why: 'min with key=g.get returns the KEY whose value is smallest: t5 (0.04), the weakest link. It prints the name, not the value.', why_tg: 'key=g.get-oda min chinna value irukura KEY-a return pannum: t5 (0.04), weakest link. Value illa, name dhaan print aagum.' },
 ],

 numeric: [
  { lv: 'b', q: 'The depth-5 tree has test accuracy <b>86.7 %</b>; the fully grown tree has <b>78.7 %</b>. By how many percentage points does the full tree do worse on new data?', ans: 8, tol: 0.05, unit: 'percentage points', hint: 'Subtract the two test accuracies.',
    steps: [['Difference of the test accuracies.', R`86.7 - 78.7 = 8.0`]], answer: '8.0 percentage points',
    tg: { q: 'Depth-5 tree test accuracy <b>86.7 %</b>; full-aa valarndha tree <b>78.7 %</b>. Pudhu data-la full tree evlo percentage points mosam?', hint: 'Rendu test accuracies-ayum subtract pannunga.', steps: ['Test accuracies vidhyaasam.'], answer: '8.0 percentage points' } },
  { lv: 'b', q: `A pure leaf has <b>N = 3</b> examples and <b>E = 0</b> errors. Find its pessimistic error with ${tex(R`z = 0.69`, false)}.`, ans: 0.137, tol: 0.002, unit: '', hint: 'For E = 0 the formula becomes e = z² / (N + z²).',
    trap: v => Math.abs(v) < 1e-9 ? 'That is f = E/N. The pessimistic estimate is never 0: use e = z²/(N + z²).' : '',
    steps: [['z squared.', R`z^2 = 0.69^2 = 0.4761`], ['Special case E = 0.', R`e = \frac{0.4761}{3 + 0.4761} = \frac{0.4761}{3.4761} = 0.137`]], answer: '0.137',
    tg: { q: `Oru pure leaf-la <b>N = 3</b> examples, <b>E = 0</b> errors. ${tex(R`z = 0.69`, false)} vechu adhoda pessimistic error kandupidinga.`, hint: 'E = 0-ku formula e = z² / (N + z²) aagum.', steps: ['z square.', 'Special case E = 0.'], answer: '0.137', trap: 'Adhu f = E/N. Pessimistic estimate eppovum 0 illa: e = z²/(N + z²) use pannunga.' } },
  { lv: 'a', q: `A leaf covers <b>N = 6</b> training examples with <b>E = 2</b> errors. Find its C4.5 pessimistic error with ${tex(R`z = 0.69`, false)}.`, ans: 0.474, tol: 0.002, unit: '', hint: 'f = 1/3. Compute f + z²/(2N), the square-root term and 1 + z²/N.',
    trap: v => Math.abs(v - 0.4661) < 0.003 ? 'That is the simple bound f + z√(f(1−f)/N). Use the full C4.5 formula.' : '',
    steps: [['Observed rate and shift.', R`f = 0.3333,\quad \tfrac{z^2}{2N} = 0.0397`], ['Square root.', R`\sqrt{0.0556 - 0.0185 + 0.0033} = 0.2009`], ['Numerator and denominator.', R`0.3333 + 0.0397 + 0.69(0.2009) = 0.5116,\quad 1 + \tfrac{0.4761}{6} = 1.0794`], ['Divide.', R`e = 0.5116 / 1.0794 = 0.474`]], answer: '0.474',
    tg: { q: `Oru leaf <b>N = 6</b> training examples-a cover pannudhu, <b>E = 2</b> errors. ${tex(R`z = 0.69`, false)} vechu C4.5 pessimistic error kandupidinga.`, hint: 'f = 1/3. f + z²/(2N), square-root term, 1 + z²/N kandupidinga.', steps: ['Observed rate, shift.', 'Square root.', 'Numerator, denominator.', 'Divide.'], answer: '0.474', trap: 'Adhu simple bound f + z√(f(1−f)/N). Full C4.5 formula use pannunga.' } },
  { lv: 'a', q: 'A subtree has three leaves with pessimistic errors <b>0.474 (N = 6)</b>, <b>0.719 (N = 2)</b> and <b>0.474 (N = 6)</b>. Find the pessimistic error of the whole subtree.', ans: 0.509, tol: 0.002, unit: '', hint: 'Weight each leaf by its size: Σ N_i e_i ÷ Σ N_i.',
    trap: v => Math.abs(v - 0.5557) < 0.003 ? 'That is the plain average of the three leaves. Weight each by its number of examples.' : '',
    steps: [['Expected errors of each leaf.', R`6(0.474) = 2.844,\ 2(0.719) = 1.438,\ 6(0.474) = 2.844`], ['Add and divide by 14.', R`\tfrac{7.126}{14} = 0.509`]], answer: '0.509 (the parent as one leaf has 0.449, so C4.5 prunes)',
    tg: { q: 'Oru subtree-la moonu leaves, pessimistic errors <b>0.474 (N = 6)</b>, <b>0.719 (N = 2)</b>, <b>0.474 (N = 6)</b>. Full subtree-oda pessimistic error kandupidinga.', hint: 'Ovvoru leaf-ayum size-aal weight pannunga: Σ N_i e_i ÷ Σ N_i.', steps: ['Ovvoru leaf-oda expected errors.', 'Add panni 14-aal divide.'], answer: '0.509 (parent oru leaf-aa 0.449, so C4.5 prune pannum)', trap: 'Adhu moonu leaves-oda plain average. Ovvonnayum examples ennikkai-aal weight pannunga.' } },
  { lv: 'a', q: 'In the loan tree (100 applicants), node <b>t2</b> makes <b>23</b> errors as a leaf. Its subtree has <b>3 leaves</b> with <b>4 + 2 + 1</b> errors. Find the effective α of t2.', ans: 0.08, tol: 0.001, unit: '', hint: 'g = (R(t) − R(T_t)) / (leaves − 1), with rates = errors ÷ 100.',
    trap: v => Math.abs(v - 0.0533) < 0.002 ? 'You divided by 3 leaves. Divide by leaves − 1 = 2.' : (Math.abs(v - 8) < 0.01 ? 'Use error RATES (errors ÷ 100), not counts.' : ''),
    steps: [['Rates.', R`R(t_2) = 0.23,\quad R(T_{t_2}) = \tfrac{4 + 2 + 1}{100} = 0.07`], ['Effective α.', R`g(t_2) = \tfrac{0.23 - 0.07}{3 - 1} = \tfrac{0.16}{2} = 0.08`]], answer: '0.08',
    tg: { q: 'Loan tree-la (100 applicants) node <b>t2</b> leaf-aa <b>23</b> errors. Adhoda subtree-la <b>3 leaves</b>, <b>4 + 2 + 1</b> errors. t2-oda effective α kandupidinga.', hint: 'g = (R(t) − R(T_t)) / (leaves − 1), rates = errors ÷ 100.', steps: ['Rates.', 'Effective α.'], answer: '0.08', trap: '3 leaves-aal divide pannirukeenga. leaves − 1 = 2-aal divide pannunga. (Counts illa, RATES — errors ÷ 100 — use pannunga.)' } },
  { lv: 'b', q: 'In a data set <b>15 %</b> of the labels are wrong (ε = 0.15). Using the noise model, what is the expected test error of a tree that memorises every training example?', ans: 0.255, tol: 0.001, unit: '', hint: 'err_full = 2ε(1 − ε).',
    steps: [['Put ε = 0.15 into the formula.', R`2(0.15)(0.85) = 0.255`]], answer: '0.255 (a pruned tree would have about 0.15)',
    tg: { q: 'Oru data set-la <b>15 %</b> labels thappu (ε = 0.15). Noise model padi, ella training example-ayum mugappaadam panra tree-oda expected test error enna?', hint: 'err_full = 2ε(1 − ε).', steps: ['Formula-la ε = 0.15 podunga.'], answer: '0.255 (pruned tree-ku kittatthatta 0.15)' } },
 ],

 tryit: [
  { label: 'Basic', title: 'Overfit, underfit or good?', task: 'Complete <code>verdict(train_acc, test_acc)</code>. Let gap = train − test. Return <code>"overfit"</code> if the gap is more than 0.1, otherwise <code>"underfit"</code> if the training accuracy is below 0.85, otherwise <code>"good"</code>. The program prints the verdict for three trees of Example 3.',
    starter: `def verdict(train_acc, test_acc):
    # gap = train_acc - test_acc
    # "overfit" if gap > 0.1, else "underfit" if train_acc < 0.85, else "good"
    return "?"

print(verdict(1.00, 0.787))
print(verdict(0.900, 0.867))
print(verdict(0.803, 0.787))`, input: '',
    tests: [['full tree (1.00, 0.787) → overfit', "verdict(1.00, 0.787) == 'overfit'"], ['depth 5 (0.900, 0.867) → good', "verdict(0.900, 0.867) == 'good'"], ['depth 1 (0.803, 0.787) → underfit', "verdict(0.803, 0.787) == 'underfit'"], ['other numbers (0.99, 0.95) → good', "verdict(0.99, 0.95) == 'good'"], ['prints the three verdicts in order', /overfit\s*\n\s*good\s*\n\s*underfit/]],
    hint: 'gap = train_acc - test_acc; if gap &gt; 0.1: return "overfit"; if train_acc &lt; 0.85: return "underfit"; return "good"',
    sol: `def verdict(train_acc, test_acc):
    gap = train_acc - test_acc
    if gap > 0.1:
        return "overfit"
    if train_acc < 0.85:
        return "underfit"
    return "good"

print(verdict(1.00, 0.787))
print(verdict(0.900, 0.867))
print(verdict(0.803, 0.787))`,
    tg: { task: '<code>verdict(train_acc, test_acc)</code>-a complete pannunga. gap = train − test. Gap 0.1-ku mela na <code>"overfit"</code>, illa-na training accuracy 0.85-ku keezha na <code>"underfit"</code>, illa-na <code>"good"</code> return pannunga. Program Example 3-oda moonu trees-ku verdict print pannum.', plan: 'Modhalla gap kandupidinga → gap check (overfit) → appuram training accuracy check (underfit) → meedhi ellam good. Order mukkiyam.', hint: 'gap = train_acc - test_acc; gap &gt; 0.1 na return "overfit"; train_acc &lt; 0.85 na return "underfit"; return "good"' } },

  { label: 'Basic', title: 'The leaf that replaces a node', task: 'When a node is pruned it becomes a leaf with the <b>majority class</b> of its training examples. Complete <code>leaf_of(counts)</code>: <code>counts = [yes, no]</code>; return a tuple <code>(label, errors)</code> where label is "Yes" or "No" (a tie gives "Yes") and errors is how many training examples that leaf gets wrong.',
    starter: `def leaf_of(counts):
    yes, no = counts
    # majority label (tie -> "Yes") and the number of examples it gets wrong
    return ("?", 0)

print(leaf_of([2, 1]))
print(leaf_of([1, 2]))`, input: '',
    tests: [['[2, 1] → ("Yes", 1)', "leaf_of([2, 1]) == ('Yes', 1)"], ['[1, 2] → ("No", 1)', "leaf_of([1, 2]) == ('No', 1)"], ['tie [3, 3] → ("Yes", 3)', "leaf_of([3, 3]) == ('Yes', 3)"], ['root [10, 6] → ("Yes", 6)', "leaf_of([10, 6]) == ('Yes', 6)"]],
    hint: 'if yes &gt;= no: return ("Yes", no) else: return ("No", yes)',
    sol: `def leaf_of(counts):
    yes, no = counts
    if yes >= no:
        return ("Yes", no)
    return ("No", yes)

print(leaf_of([2, 1]))
print(leaf_of([1, 2]))`,
    tg: { task: 'Oru node prune aanaa adhoda training examples-oda <b>majority class</b> leaf aagum. <code>leaf_of(counts)</code>-a complete pannunga: <code>counts = [yes, no]</code>; <code>(label, errors)</code> tuple return pannunga — label "Yes" illa "No" (tie-na "Yes"), errors = andha leaf evlo training examples-a thappa sollum.', plan: 'yes, no-va compare pannunga. Periyadhu label; chinnadhu dhaan errors (minority thappa pogum).', hint: 'yes &gt;= no na return ("Yes", no), illa-na return ("No", yes)' } },

  { label: 'Basic', title: 'C4.5\'s pessimistic error', task: 'Complete <code>pessimistic(N, E, z=0.69)</code> with the C4.5 formula e = (f + z²/(2N) + z·√(f/N − f²/N + z²/(4N²))) / (1 + z²/N), where f = E/N. The checks call it with (6, 2), (14, 5), (3, 0) and with z = 1.645.',
    starter: `import math

def pessimistic(N, E, z=0.69):
    f = E / N
    # build the numerator and the denominator of the formula
    return f

print(round(pessimistic(6, 2), 3))`, input: '',
    tests: [['pessimistic(6, 2) = 0.474', 'abs(pessimistic(6, 2) - 0.4740) < 0.001'], ['pessimistic(14, 5) = 0.449', 'abs(pessimistic(14, 5) - 0.4489) < 0.001'], ['pure leaf pessimistic(3, 0) = 0.137', 'abs(pessimistic(3, 0) - 0.1370) < 0.001'], ['z = 1.645: pessimistic(6, 2, 1.645) = 0.653', 'abs(pessimistic(6, 2, 1.645) - 0.6530) < 0.001']],
    hint: 'a = f + z * z / (2 * N); b = z * math.sqrt(f / N - f * f / N + z * z / (4 * N * N)); c = 1 + z * z / N; return (a + b) / c',
    sol: `import math

def pessimistic(N, E, z=0.69):
    f = E / N
    a = f + z * z / (2 * N)
    b = z * math.sqrt(f / N - f * f / N + z * z / (4 * N * N))
    c = 1 + z * z / N
    return (a + b) / c

print(round(pessimistic(6, 2), 3))`,
    tg: { task: 'C4.5 formula vechu <code>pessimistic(N, E, z=0.69)</code>-a complete pannunga: e = (f + z²/(2N) + z·√(f/N − f²/N + z²/(4N²))) / (1 + z²/N), f = E/N. Checks (6, 2), (14, 5), (3, 0), z = 1.645-oda call pannum.', plan: 'Formula-va moonu piece-aa ezhudhunga: a = f + z²/(2N), b = z × sqrt(...), c = 1 + z²/N. (a + b) / c return.', hint: 'a = f + z * z / (2 * N); b = z * math.sqrt(f / N - f * f / N + z * z / (4 * N * N)); c = 1 + z * z / N; return (a + b) / c' } },

  { label: 'Challenge', title: 'Choose the depth by validation', task: 'Complete <code>best_depth(val)</code>: <code>val[0]</code> is the validation accuracy of depth 1, <code>val[1]</code> of depth 2, and so on. Return the <b>depth</b> (not the list position) with the highest validation accuracy; if several depths tie, return the <b>smallest</b> one (the simpler tree).',
    starter: `def best_depth(val):
    # depth = position + 1; on a tie keep the smaller depth
    return len(val)

val = [0.787, 0.860, 0.860, 0.860, 0.867, 0.840, 0.827, 0.807, 0.767, 0.780]
print("Best depth:", best_depth(val))`, input: '',
    tests: [['Example 3 data → depth 5', 'best_depth([0.787, 0.860, 0.860, 0.860, 0.867, 0.840, 0.827, 0.807, 0.767, 0.780]) == 5'], ['a tie [0.7, 0.8, 0.8, 0.75] → depth 2 (the smaller)', 'best_depth([0.7, 0.8, 0.8, 0.75]) == 2'], ['one depth only → 1', 'best_depth([0.9]) == 1'], ['prints Best depth: 5', /Best depth:\s*5\b/]],
    hint: 'best = 0; for i in range(len(val)): if val[i] &gt; val[best]: best = i; return best + 1   (strict &gt; keeps the first, smaller depth on a tie)',
    sol: `def best_depth(val):
    best = 0
    for i in range(len(val)):
        if val[i] > val[best]:
            best = i
    return best + 1

val = [0.787, 0.860, 0.860, 0.860, 0.867, 0.840, 0.827, 0.807, 0.767, 0.780]
print("Best depth:", best_depth(val))`,
    tg: { task: '<code>best_depth(val)</code>-a complete pannunga: <code>val[0]</code> = depth 1 validation accuracy, <code>val[1]</code> = depth 2, ippadiye. Adhiga validation accuracy irukura <b>depth</b>-a (list position illa) return pannunga; pala depths tie-na <b>chinna</b> depth (simple tree).', plan: 'best = 0 vechu loop pannunga; strictly periya value vandha mattum best-a maathunga (tie-la pazhaya chinna depth irukkum). Kadaisiya best + 1.', hint: 'best = 0; for i in range(len(val)): val[i] &gt; val[best] na best = i; return best + 1   (strict &gt; tie-la modhal, chinna depth-a vechukkum)' } },

  { label: 'Challenge', title: 'Find the weakest link', task: 'Complete <code>weakest_link(nodes)</code>. <code>nodes</code> maps a node name to <code>(R_t, R_sub, leaves)</code>: the error rate of the node as a leaf, the error rate of its subtree and the subtree\'s number of leaves. Return <code>(name, alpha)</code> of the node with the <b>smallest</b> effective α = (R_t − R_sub) / (leaves − 1).',
    starter: `def weakest_link(nodes):
    # effective alpha of every node, then the smallest
    name = list(nodes)[0]
    return name, 0

step1 = {"t1": (0.48, 0.10, 5), "t2": (0.23, 0.07, 3), "t3": (0.12, 0.03, 2), "t5": (0.07, 0.03, 2)}
name, alpha = weakest_link(step1)
print(name, round(alpha, 3))`, input: '',
    tests: [['step 1 of the loan tree → t5', "weakest_link({'t1': (0.48, 0.10, 5), 't2': (0.23, 0.07, 3), 't3': (0.12, 0.03, 2), 't5': (0.07, 0.03, 2)})[0] == 't5'"], ['… with alpha 0.04', "abs(weakest_link({'t1': (0.48, 0.10, 5), 't2': (0.23, 0.07, 3), 't3': (0.12, 0.03, 2), 't5': (0.07, 0.03, 2)})[1] - 0.04) < 1e-9"], ['step 2 → t3 with alpha 0.09', "weakest_link({'t1': (0.48, 0.14, 4), 't2': (0.23, 0.11, 2), 't3': (0.12, 0.03, 2)})[0] == 't3' and abs(weakest_link({'t1': (0.48, 0.14, 4), 't2': (0.23, 0.11, 2), 't3': (0.12, 0.03, 2)})[1] - 0.09) < 1e-9"], ['prints t5 0.04', /t5\s+0\.04\b/]],
    hint: 'g = {n: (r - s) / (k - 1) for n, (r, s, k) in nodes.items()}; name = min(g, key=g.get); return name, g[name]',
    sol: `def weakest_link(nodes):
    g = {}
    for name, (R_t, R_sub, leaves) in nodes.items():
        g[name] = (R_t - R_sub) / (leaves - 1)
    name = min(g, key=g.get)
    return name, g[name]

step1 = {"t1": (0.48, 0.10, 5), "t2": (0.23, 0.07, 3), "t3": (0.12, 0.03, 2), "t5": (0.07, 0.03, 2)}
name, alpha = weakest_link(step1)
print(name, round(alpha, 3))`,
    tg: { task: '<code>weakest_link(nodes)</code>-a complete pannunga. <code>nodes</code> oru node name-a <code>(R_t, R_sub, leaves)</code>-ku map pannudhu: node leaf-aa irundha error rate, adhoda subtree error rate, subtree leaves ennikkai. <b>Chinna</b> effective α = (R_t − R_sub) / (leaves − 1) irukura node-oda <code>(name, alpha)</code> return pannunga.', plan: 'Ovvoru node-ukkum g kandupidichu oru dictionary-la podunga → min(g, key=g.get) → name, g[name] return.', hint: 'g = {n: (r - s) / (k - 1) for n, (r, s, k) in nodes.items()}; name = min(g, key=g.get); return name, g[name]' } },

  { label: 'Real-world', title: 'Hospital: prune the branch or keep it?', story: 'A hospital\'s triage tree has a branch with a few small leaves. The data team wants a tool: type the leaves, and it says whether C4.5 would replace the branch by one leaf.',
    table: `<table class="t"><tr><th>Input line</th><th>Meaning</th><th>Given input</th></tr><tr><td>1</td><td>k = number of leaves</td><td>3</td></tr><tr><td>next k</td><td>N E of each leaf</td><td>6 2 · 2 1 · 6 2</td></tr><tr><td>last</td><td>errors of the branch as one leaf</td><td>5</td></tr></table>`,
    task: 'Read the input. Print <code>Subtree = …</code> (size-weighted pessimistic error of the leaves), <code>Leaf = …</code> (pessimistic error of the branch as one leaf, N = sum of the leaves\' N) with 3 decimals, then <code>PRUNE</code> if Leaf ≤ Subtree, else <code>KEEP</code>. Use z = 0.69.',
    starter: `import math

def pessimistic(N, E, z=0.69):
    f = E / N
    a = f + z * z / (2 * N)
    b = z * math.sqrt(f / N - f * f / N + z * z / (4 * N * N))
    c = 1 + z * z / N
    return (a + b) / c

k = int(input())
leaves = []
for i in range(k):
    n, e = input().split()
    leaves.append((int(n), int(e)))
node_errors = int(input())
# compute the subtree estimate and the one-leaf estimate, print them and PRUNE / KEEP
`, input: '3\n6 2\n2 1\n6 2\n5',
    tests: [['Given input: Subtree = 0.509', /Subtree\s*=\s*0\.509\b/], ['Given input: Leaf = 0.449', /Leaf\s*=\s*0\.449\b/], ['Given input: PRUNE', /PRUNE/], ['Other input (bigger, cleaner leaves): KEEP', /KEEP/, '3\n20 2\n20 3\n20 2\n12'], ['Other input: Subtree = 0.175', /Subtree\s*=\s*0\.175\b/, '3\n20 2\n20 3\n20 2\n12']],
    hint: 'total = sum(n for n, e in leaves); sub = sum(n * pessimistic(n, e) for n, e in leaves) / total; leaf = pessimistic(total, node_errors); print(f"Subtree = {sub:.3f}"); print(f"Leaf = {leaf:.3f}"); print("PRUNE" if leaf &lt;= sub else "KEEP")',
    sol: `import math

def pessimistic(N, E, z=0.69):
    f = E / N
    a = f + z * z / (2 * N)
    b = z * math.sqrt(f / N - f * f / N + z * z / (4 * N * N))
    c = 1 + z * z / N
    return (a + b) / c

k = int(input())
leaves = []
for i in range(k):
    n, e = input().split()
    leaves.append((int(n), int(e)))
node_errors = int(input())
total = sum(n for n, e in leaves)
sub = sum(n * pessimistic(n, e) for n, e in leaves) / total
leaf = pessimistic(total, node_errors)
print(f"Subtree = {sub:.3f}")
print(f"Leaf = {leaf:.3f}")
print("PRUNE" if leaf <= sub else "KEEP")`,
    tg: { story: 'Oru hospital triage tree-la konjam chinna leaves irukura oru branch. Data team-ku oru tool venum: leaves type panna, C4.5 andha branch-a oru leaf-aa maathumaa nu sollanum.', task: 'Input padinga. <code>Subtree = …</code> (leaves-oda size-weighted pessimistic error), <code>Leaf = …</code> (branch oru leaf-aa irundha pessimistic error, N = leaves N-oda sum) 3 decimals-la print pannunga, appuram Leaf ≤ Subtree na <code>PRUNE</code>, illa-na <code>KEEP</code>. z = 0.69.', plan: 'total = leaves N sum → ovvoru leaf-ukkum n × pessimistic add panni total-aal divide (Subtree) → pessimistic(total, node_errors) (Leaf) → compare.', hint: 'total = sum(n for n, e in leaves); sub = sum(n * pessimistic(n, e) for n, e in leaves) / total; leaf = pessimistic(total, node_errors); f-strings-la print; leaf &lt;= sub na "PRUNE" illa-na "KEEP".' } },

  { label: 'Real-world', title: 'One round of reduced-error pruning from a report', story: 'A teammate tried pruning each inner node of a tree and wrote down the validation accuracy of each pruned tree. Your program must make the reduced-error pruning decision for this round.',
    table: `<table class="t"><tr><th>Input</th><th>Given</th></tr><tr><td>current validation accuracy</td><td>0.70</td></tr><tr><td>number of candidate nodes</td><td>5</td></tr><tr><td>name and accuracy if pruned</td><td>Outlook 0.70 · Humidity 0.60 · Temp_Sunny 0.90 · Wind 0.60 · Temp_Rain 0.80</td></tr></table>`,
    task: 'Read the current accuracy, then n, then n lines <code>name accuracy</code>. Find the candidate with the highest accuracy (the first one on a tie). Print <code>Prune NAME</code> if its accuracy is <b>not lower</b> than the current one, otherwise print <code>Stop</code>.',
    starter: `current = float(input())
n = int(input())
best_name, best_acc = None, -1
for i in range(n):
    name, acc = input().split()
    acc = float(acc)
    # keep the candidate with the highest accuracy

# print "Prune NAME" or "Stop"
`, input: '0.70\n5\nOutlook 0.70\nHumidity 0.60\nTemp_Sunny 0.90\nWind 0.60\nTemp_Rain 0.80',
    tests: [['Round 1: Prune Temp_Sunny', /Prune\s+Temp_Sunny/], ['Round 3 (all lower): Stop', /^\s*Stop\s*$/m, '1.00\n3\nOutlook 0.70\nHumidity 0.70\nWind 0.80'], ['A tie with the current accuracy still prunes: Prune A', /Prune\s+A\b/, '0.80\n2\nA 0.80\nB 0.75']],
    hint: 'inside the loop: if acc &gt; best_acc: best_name, best_acc = name, acc. After it: print(f"Prune {best_name}") if best_acc &gt;= current else print("Stop")',
    sol: `current = float(input())
n = int(input())
best_name, best_acc = None, -1
for i in range(n):
    name, acc = input().split()
    acc = float(acc)
    if acc > best_acc:
        best_name, best_acc = name, acc
if best_acc >= current:
    print(f"Prune {best_name}")
else:
    print("Stop")`,
    tg: { story: 'Oru teammate tree-oda ovvoru inner node-ayum prune panni paathu, ovvoru pruned tree-oda validation accuracy-ayum ezhudhi vechirukkaanga. Indha round-ku reduced-error pruning decision-a unga program edukkanum.', task: 'Ippo irukura accuracy, appuram n, appuram n lines <code>name accuracy</code> padinga. Adhiga accuracy candidate-a kandupidinga (tie-na modhal onnu). Adhoda accuracy ippo irukuradha vida <b>kammi illa-na</b> <code>Prune NAME</code>, illa-na <code>Stop</code> print pannunga.', plan: 'Loop-la best_name, best_acc update (strict &gt;) → loop-ku appuram best_acc &gt;= current check → Prune illa Stop.', hint: 'loop-kulla: acc &gt; best_acc na best_name, best_acc = name, acc. Appuram: best_acc &gt;= current na print(f"Prune {best_name}") illa-na print("Stop")' } },
  PROJECT,

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'The chosen tree is always the deepest one',
    story: 'Ravi grew trees of depth 1 to 10 on the 350 training points of Example 3. For each tree he wrote down two numbers: the accuracy on the training points and the accuracy on 150 held-out validation points. His helper should choose depth 5, the tree with the best validation accuracy (0.867). Run the code: it chooses depth 10, whose validation accuracy is only 0.780.',
    task: 'Make <code>choose_depth(train_acc, val_acc)</code> correct: position i holds the accuracies of the tree of depth i + 1. It returns <code>(depth, validation accuracy)</code> of the tree to use (on a tie, the smaller depth). Change only the line that is wrong.',
    starter: `def choose_depth(train_acc, val_acc):
    best = 0
    for i in range(len(val_acc)):
        if train_acc[i] > train_acc[best]:
            best = i
    return best + 1, val_acc[best]

train = [0.803, 0.877, 0.880, 0.880, 0.900,
         0.914, 0.934, 0.951, 0.974, 0.986]
val = [0.787, 0.860, 0.860, 0.860, 0.867,
       0.840, 0.827, 0.807, 0.767, 0.780]
depth, acc = choose_depth(train, val)
print("Chosen depth:", depth, " validation accuracy:", acc)`, input: '',
    tests: [['Example 3: depth 5, validation accuracy 0.867', '(lambda r: isinstance(r, tuple) and r[0] == 5 and abs(r[1] - 0.867) < 1e-9)(choose_depth(train, val))'],
      ['other numbers: train [0.7, 0.9, 1.0], validation [0.65, 0.8, 0.75] → depth 2', '(lambda r: isinstance(r, tuple) and r[0] == 2 and abs(r[1] - 0.8) < 1e-9)(choose_depth([0.7, 0.9, 1.0], [0.65, 0.8, 0.75]))'],
      ['training accuracy keeps rising, validation keeps falling → depth 1', '(lambda r: isinstance(r, tuple) and r[0] == 1)(choose_depth([0.80, 0.95, 0.99, 1.0], [0.85, 0.80, 0.78, 0.70]))'],
      ['changing only the training numbers never changes the choice', '(lambda a, b: isinstance(a, tuple) and isinstance(b, tuple) and a[0] == b[0])(choose_depth([0.9, 0.8], [0.7, 0.75]), choose_depth([0.5, 1.0], [0.7, 0.75]))']],
    hint: 'Which number tells you how a tree does on <b>new</b> data? Training accuracy only goes up as the tree grows, so it always points at the deepest tree. Compare the validation accuracies: <code>if val_acc[i] &gt; val_acc[best]:</code>.',
    sol: `def choose_depth(train_acc, val_acc):
    best = 0
    for i in range(len(val_acc)):
        if val_acc[i] > val_acc[best]:      # judge on unseen data
            best = i
    return best + 1, val_acc[best]

train = [0.803, 0.877, 0.880, 0.880, 0.900,
         0.914, 0.934, 0.951, 0.974, 0.986]
val = [0.787, 0.860, 0.860, 0.860, 0.867,
       0.840, 0.827, 0.807, 0.767, 0.780]
depth, acc = choose_depth(train, val)
print("Chosen depth:", depth, " validation accuracy:", acc)`,
    why: 'The loop compared <b>training</b> accuracies. Training accuracy only goes up as the tree grows (0.803 → 0.986), so the deepest tree always won, although it had memorised the noise: its validation accuracy, 0.780, is far below that of depth 5 (0.867). This is the overfitting of this topic, now made by the code that chooses the model, just as Ravi trusted his 100 % on the old papers. <b>Rule:</b> choose the depth, the pruning level, k or any other setting by the score on data the model did not learn from (a validation set or cross-validation), never by the training score. Keep the test set for the very end.',
    tg: { story: 'Ravi Example 3-oda 350 training points-la depth 1 to 10 trees valarthaan. Ovvoru tree-kkum rendu numbers ezhudhi vechaan: training points-la accuracy, thaniya vecha 150 validation points-la accuracy. Avanoda helper depth 5-a choose pannanum, adhu dhaan best validation accuracy (0.867) irukura tree. Code-a run pannunga: adhu depth 10-a choose pannudhu, adhoda validation accuracy 0.780 dhaan.',
      task: '<code>choose_depth(train_acc, val_acc)</code>-a sariyaakkunga: position i-la depth i + 1 tree-oda accuracies irukku. Use panna vendiya tree-oda <code>(depth, validation accuracy)</code> return pannanum (tie-na chinna depth). Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → depth 10 vs depth 5 paarunga → loop endha list-a compare pannudhu nu paarunga → pudhu data-la tree epdi work aagum nu endha number sollum nu yosinga.',
      hint: 'Pudhu data-la tree epdi work aagum nu endha number sollum? Tree valara valara training accuracy yeri-kitte irukkum, so adhu eppovum deepest tree-a dhaan kaattum. Validation accuracies-a compare pannunga: <code>if val_acc[i] &gt; val_acc[best]:</code>.',
      why: 'Loop <b>training</b> accuracies-a compare panniduchu. Tree valara valara training accuracy yeri-kitte irukkum (0.803 → 0.986), so deepest tree eppovum jeyichudhu, adhu noise-a mugappaadam pannirundhaalum: adhoda validation accuracy 0.780, depth 5 (0.867)-a vida romba kammi. Indha topic-oda overfitting dhaan idhu, ippo model-a choose panra code-e adha pannudhu, Ravi old papers-la vaanguna 100 %-a nambuna maadhiri. <b>Rule:</b> depth, pruning level, k, endha setting-a irundhaalum model kathukkaadha data-la (validation set illa cross-validation) score vechu choose pannunga, training score vechu eppovum illa. Test set-a kadaisi varaikkum thaniya vechukonga.' } },
 ],

 fill: FILL, bridge: BRIDGE, alerts: ALERTS,

 exam: {
  partA: [
   { q: 'Define overfitting of a hypothesis (Mitchell).', co: 'CO1', k: 'K1',
     a: `A hypothesis ${T('h \\in H')} overfits the training data if there is another ${T("h' \\in H")} with ${T(R`\text{error}_{train}(h) < \text{error}_{train}(h')`)} but ${T(R`\text{error}_{\mathcal D}(h) > \text{error}_{\mathcal D}(h')`)}: h fits the training examples better but performs worse over the whole distribution of instances.`,
     tg: { q: 'Oru hypothesis overfit aagradhu na enna (Mitchell definition)?', a: 'Innoru h′ irukkanum: h training data-la h′-a vida nalladhu (error kammi), aana full distribution-la (pudhu data-la) mosam (error adhigam). Rendu condition-um ezhudhunga.' } },
   { q: 'State two causes of overfitting in decision-tree learning.', co: 'CO1', k: 'K2',
     a: '(1) <b>Noise</b> in the training data: wrong labels or attribute values are fitted as if they were real exceptions. (2) <b>Too few examples</b> at the nodes: with small samples, coincidental regularities appear and some attribute splits them perfectly by chance. Growing until every leaf is pure fits both.',
     tg: { q: 'Decision tree learning-la overfitting-ku rendu kaaranangal sollunga.', a: '(1) Noise — thappaana labels-a real exception maadhiri fit pannum. (2) Node-la romba kammi examples — thatheyalaa vara patterns-a perfect-aa split pannum. Pure leaves varaikkum valarradhu rendaiyum fit pannum.' } },
   { q: 'Distinguish pre-pruning and post-pruning.', co: 'CO1', k: 'K2',
     a: '<b>Pre-pruning</b> stops growing the tree early, before it fits the training data perfectly (max depth, minimum examples per leaf, minimum gain, chi-square test). <b>Post-pruning</b> grows the full tree and then removes subtrees that do not help (reduced-error, rule post-pruning, pessimistic, cost-complexity). Post-pruning is more successful in practice because it is hard to know when to stop.',
     tg: { q: 'Pre-pruning, post-pruning vidhyaasam sollunga.', a: 'Pre-pruning = seekiram valarradha nirutthuradhu (max depth, min samples, min gain, chi-square). Post-pruning = full-aa valarthu appuram help pannaadha subtrees-a vetturadhu. Practice-la post-pruning nalladhu, yena eppo nirutthanum nu theriyaradhu kashtam.' } },
   { q: 'What is a validation set? Why can the training set not be used to decide pruning?', co: 'CO1', k: 'K2',
     a: 'A validation set is a part of the labelled data held back from training and used to make choices such as how much to prune. Training accuracy cannot be used because pruning a node never increases the training accuracy (the full tree already fits the training data best), so every prune would look harmful.',
     tg: { q: 'Validation set enna? Pruning decide panna training set-a yen use panna mudiyaadhu?', a: 'Training-ku use pannaama thaniya vecha labelled data = validation set; evlo prune pannanum maadhiri choices-ku use. Prune panna training accuracy eppovum yeraadhu, so training set vechaa ella prune-um kedudhal maadhiri theriyum.' } },
   { q: 'Outline the reduced-error pruning algorithm.', co: 'CO1', k: 'K2',
     a: '(1) Grow the tree on the training set. (2) For each inner node, replace it by a leaf labelled with the majority class of its training examples and measure the accuracy on the validation set. (3) Permanently prune the node whose removal gives the highest validation accuracy, provided the accuracy is not lower than before. (4) Repeat until further pruning decreases validation accuracy.',
     tg: { q: 'Reduced-error pruning algorithm-a outline pannunga.', a: 'Training-la valar → ovvoru inner node-ayum majority leaf-aa maathi validation accuracy paaru → best (kammi illaadha) prune-a pannu → ella prune-um accuracy-a korakkura varaikkum repeat.' } },
   { q: 'What are the steps of rule post-pruning?', co: 'CO1', k: 'K1',
     a: '(1) Grow the tree fully, allowing overfitting. (2) Convert it into an equivalent set of rules, one per root-to-leaf path. (3) Prune each rule by removing any precondition whose removal does not worsen its estimated accuracy. (4) Sort the pruned rules by estimated accuracy and apply them in this order.',
     tg: { q: 'Rule post-pruning steps enna?', a: 'Full-aa valar → ovvoru path-um oru rule → ovvoru rule-layum accuracy-a kedukkaadha preconditions-a edu → estimated accuracy padi sort panni use pannu.' } },
   { q: 'Give two advantages of converting a tree to rules before pruning.', co: 'CO1', k: 'K2',
     a: '(1) Each path is pruned independently, so a test can be removed from one rule and kept in another (a tree node can only be removed entirely or not at all). (2) The distinction between tests near the root and near the leaves disappears, so any precondition can be removed. (3) Rules are easier for people to read.',
     tg: { q: 'Prune panradhukku munnaadi tree-a rules-aa maathuradhoda rendu advantages?', a: 'Ovvoru path-um thaniyaa prune aagum (oru rule-la test-a edukkalaam, innonnula vechukkalaam); root kitta / leaf kitta nu vidhyaasam illa; rules padikka easy.' } },
   { q: 'Find the C4.5 pessimistic error of a pure leaf with N = 10 examples (z = 0.69).', co: 'CO1', k: 'K3',
     a: `For E = 0 the bound is ${T(R`e = \frac{z^2}{N + z^2} = \frac{0.4761}{10 + 0.4761} = \frac{0.4761}{10.4761} = 0.045`)}: although the leaf made no training error, it is expected to be wrong on about 4.5 % of new examples.`,
     tg: { q: 'N = 10 examples irukura pure leaf-oda C4.5 pessimistic error kandupidinga (z = 0.69).', a: 'E = 0 na e = z²/(N + z²) = 0.4761/10.4761 = 0.045. Training error zero-vaa irundhaalum pudhu examples-la kittatthatta 4.5 % thappu.' } },
   { q: 'Write C4.5\'s pessimistic error formula and explain its symbols.', co: 'CO1', k: 'K1',
     a: `${T(R`e = \frac{f + \frac{z^2}{2N} + z\sqrt{\frac{f}{N} - \frac{f^2}{N} + \frac{z^2}{4N^2}}}{1 + \frac{z^2}{N}}`)}; N = training examples reaching the node, E = errors, f = E/N the observed error rate, z = normal deviate for the confidence level (25 % → 0.69). e is the upper confidence bound of the true error.`,
     tg: { q: 'C4.5 pessimistic error formula ezhudhi symbols explain pannunga.', a: 'Formula ezhudhunga. N = node-ku vara examples, E = errors, f = E/N, z = confidence (25 % → 0.69). e = true error-oda upper confidence bound.' } },
   { q: 'Define the cost-complexity measure used in CART pruning.', co: 'CO1', k: 'K1',
     a: `${T(R`R_\alpha(T) = R(T) + \alpha|\tilde T|`)}, where R(T) is the training misclassification rate of tree T, ${T(R`|\tilde T|`)} its number of leaves and ${T(R`\alpha \ge 0`)} the complexity parameter (price per leaf). For each α, CART keeps the subtree with the smallest R_α.`,
     tg: { q: 'CART pruning-la cost-complexity measure-a define pannunga.', a: 'R_α(T) = R(T) + α × leaves. R = training error rate, |T̃| = leaves, α = oru leaf-oda vilai. Ovvoru α-kkum R_α kammiyaana subtree.' } },
   { q: 'Find the effective α of a node with R(t) = 0.12, R(T_t) = 0.03 and 2 leaves.', co: 'CO1', k: 'K3',
     a: `${T(R`g(t) = \frac{R(t) - R(T_t)}{|\tilde T_t| - 1} = \frac{0.12 - 0.03}{2 - 1} = 0.09`)}. For α ≥ 0.09 it is cheaper to replace the subtree by a leaf.`,
     tg: { q: 'R(t) = 0.12, R(T_t) = 0.03, 2 leaves irukura node-oda effective α?', a: 'g = (0.12 − 0.03)/(2 − 1) = 0.09. α ≥ 0.09 na subtree-a leaf-aa maathuradhu cheap.' } },
   { q: 'What happens to the tree chosen by cost-complexity pruning as α increases from 0?', co: 'CO1', k: 'K2',
     a: 'At α = 0 the full tree (fewest training errors) is chosen. As α grows, leaves become more expensive and the weakest links are pruned one after another, giving a nested sequence of smaller trees T0 ⊃ T1 ⊃ … ; for large α only the root remains. α is finally chosen by validation or cross-validation.',
     tg: { q: 'α 0-la irundhu yera yera cost-complexity pruning choose panra tree-ku enna aagum?', a: 'α = 0: full tree. α yera leaves costly, weakest links onnonnaa prune aagi chinna trees sequence; periya α-la root mattum. Kadaisiya α-va validation / cross-validation vechu choose.' } },
   { q: 'A full tree has training accuracy 100 % and test accuracy 78.7 %; a depth-5 tree has 90.0 % and 86.7 %. Which tree overfits? Justify.', co: 'CO1', k: 'K3',
     a: 'The full tree overfits: its training error (0) is lower than the depth-5 tree\'s (0.100) while its test error (0.213) is higher (0.133). Both conditions of the definition hold with h′ = the depth-5 tree.',
     tg: { q: 'Full tree training 100 %, test 78.7 %; depth-5 tree 90.0 %, 86.7 %. Edhu overfit? Kaaranam?', a: 'Full tree: training error kammi (0 vs 0.100), test error adhigam (0.213 vs 0.133). h′ = depth 5 vechu definition-oda rendu condition-um true.' } },
   { q: 'Why does training accuracy keep increasing with tree depth while test accuracy may fall?', co: 'CO1', k: 'K2',
     a: 'Each extra split can only separate the training examples better, so training accuracy never decreases. But deep splits are based on few examples and fit noise and coincidences; these patterns do not hold for new data, so test accuracy eventually falls.',
     tg: { q: 'Depth yera training accuracy yerudhu, test accuracy yen kora-yalaam?', a: 'Extra split training examples-a innum nalla pirikkum, so training accuracy kora-yaadhu. Aana deep splits konjam examples-la, noise / coincidence-a fit pannum; pudhu data-la adhu work aagaadhu.' } },
   { q: 'State the minimum description length (MDL) principle for pruning.', co: 'CO1', k: 'K1',
     a: `Choose the tree that minimises the total description length ${T(R`L(h) + L(D \mid h)`)}: the bits to encode the tree plus the bits to encode the training examples it misclassifies. Growing stops (or pruning happens) when a bigger tree no longer shortens the total.`,
     tg: { q: 'Pruning-ku MDL principle sollunga.', a: 'Tree-ku aagura bits + adhu thappa sollura examples-ku aagura bits — indha total kammiyaana tree-a choose pannu. Periya tree total-a korakkalana prune.' } },
   { q: 'Give two pre-pruning criteria with their scikit-learn parameter names.', co: 'CO1', k: 'K2',
     a: 'Maximum depth of the tree (<code>max_depth</code>); minimum number of samples in a leaf (<code>min_samples_leaf</code>) or needed to split (<code>min_samples_split</code>); minimum impurity decrease for a split (<code>min_impurity_decrease</code>). Any two.',
     tg: { q: 'Rendu pre-pruning criteria-vum scikit-learn parameter names-um sollunga.', a: 'max_depth, min_samples_leaf / min_samples_split, min_impurity_decrease — edhaavadhu rendu.' } },
   { q: 'What is the main drawback of reduced-error pruning? Suggest a remedy.', co: 'CO1', k: 'K2',
     a: 'It holds back part of the data as a validation set, so when data is limited the tree is grown on fewer examples. Remedies: use a statistical estimate on the training data instead (C4.5 pessimistic pruning), or use cross-validation (CART).',
     tg: { q: 'Reduced-error pruning-oda main kuraippaadu enna? Theervu?', a: 'Validation set-ku data thaniya vekkanum, so data kammi-na tree kammi examples-la valarum. Theervu: C4.5 pessimistic estimate (training data-laye), illa cross-validation (CART).' } },
   { q: 'What is a noisy training example? What happens when Mitchell adds ⟨Sunny, Hot, Normal, Strong, PlayTennis = No⟩?', co: 'CO1', k: 'K2',
     a: 'A noisy example has a wrong label or attribute value. The original tree classifies this day as Yes (Sunny → Humidity = Normal → Yes), so ID3 must grow an extra node under Humidity = Normal (Temp, gain 0.918) to fit it. The tree becomes more complex and misclassifies real Sunny-Hot-Normal days.',
     tg: { q: 'Noisy training example enna? Mitchell ⟨Sunny, Hot, Normal, Strong, No⟩ serthaa enna aagum?', a: 'Thappaana label / value irukura example. Pazhaya tree idha Yes nu sollum, so ID3 Humidity = Normal-ku keezha extra Temp node (gain 0.918) valarkkum. Tree complex aagi real days-a thappa sollum.' } },
   { q: 'Explain the chi-square test idea in pre-pruning.', co: 'CO1', k: 'K2',
     a: 'Before splitting a node, test whether the class distribution in the children differs from the parent\'s more than chance would explain (chi-square test of independence between the attribute and the class). If the difference is not significant, do not split: the apparent gain is probably due to noise or a small sample.',
     tg: { q: 'Pre-pruning-la chi-square test idea explain pannunga.', a: 'Split panradhukku munnaadi, children class distribution parent-oda chance-ku mela vera-aa irukkaa nu test. Significant illa-na split pannaadha: gain noise / chinna sample-aala vandhadhu.' } },
   { q: 'List three other issues in decision-tree learning besides overfitting.', co: 'CO1', k: 'K1',
     a: '(1) Continuous-valued attributes: create threshold tests such as Temperature &gt; 54. (2) Attributes with many values: use the gain ratio instead of the gain. (3) Missing attribute values: use the most common value or fractional examples. (4) Attributes with different costs: divide the gain by the cost. Any three.',
     tg: { q: 'Overfitting thavira decision-tree learning-la moonu issues sollunga.', a: 'Continuous attributes (threshold test), many-valued attributes (gain ratio), missing values (common value / fractions), attribute costs (gain ÷ cost) — edhaavadhu moonu.' } },
  ],
  partB: [
   { q: 'Define overfitting. With a neat graph, explain how training and test accuracy change as a decision tree grows. Discuss the causes of overfitting and the approaches used to avoid it in decision-tree learning.', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol>
       <li><b>Definition</b> <span class="mk">2 marks</span> h ∈ H overfits if ∃ h′ ∈ H with ${T(R`\text{error}_{train}(h) < \text{error}_{train}(h')`)} and ${T(R`\text{error}_{\mathcal D}(h) > \text{error}_{\mathcal D}(h')`)}.</li>
       <li><b>Graph</b> <span class="mk">3 marks</span> x-axis: size of tree (depth / number of nodes); y-axis: accuracy. Training accuracy rises monotonically to 1. Test accuracy rises, peaks, then falls. Example (scikit-learn, noisy data): depth 1: 0.803 / 0.787; depth 5: 0.900 / <b>0.867</b>; depth 9: 0.974 / 0.767; full tree: 1.000 / 0.787. Trees right of the peak overfit.</li>
       <li><b>Causes</b> <span class="mk">3 marks</span> (i) noise: wrong labels are fitted (Mitchell's noisy day forces a Temp node with gain 0.918); (ii) small samples at deep nodes: coincidental regularities; (iii) ID3 grows until leaves are pure. Noise model: full tree test error ${T(R`2\varepsilon(1-\varepsilon)`)} vs ${T(R`\varepsilon`)}.</li>
       <li><b>Approaches</b> <span class="mk">3 marks</span> Pre-pruning (max depth, min samples per leaf, min gain, chi-square test) and post-pruning (reduced-error, rule post-pruning, pessimistic, cost-complexity). Post-pruning is more successful in practice.</li>
       <li><b>Criterion for the right size</b> <span class="mk">2 marks</span> Separate validation set (⅔ / ⅓), statistical test on all training data (chi-square, pessimistic bound), or MDL.</li></ol>`,
     tg: { q: 'Overfitting define panni, graph-oda tree valara training, test accuracy epdi maarum nu explain pannunga. Kaaranangal, avoid panra vazhigal.', a: 'Plan: definition (rendu conditions) → graph (training mela mela, test peak appuram keezha, numbers kudunga) → causes (noise, chinna samples, pure varaikkum valarradhu, 2ε(1−ε)) → pre vs post pruning → right size-a judge panna moonu vazhi.' } },
   { q: 'A Play Tennis tree was grown on 14 days plus two noisy days: Outlook [10,6] → Sunny: Humidity [2,4] (High → No; Normal → Temp [2,1]: Hot → No, Mild → Yes, Cool → Yes); Overcast → Yes; Rain: Wind [4,2] (Weak → Yes; Strong → Temp [1,2]: Hot → Yes, Mild → No, Cool → No). Apply reduced-error pruning using the validation days V1–V10 (Sunny-Hot-Normal-Weak Yes, Sunny-Hot-Normal-Strong Yes, Sunny-Mild-High-Weak No, Overcast-Hot-High-Strong Yes, Overcast-Cool-Normal-Weak Yes, Rain-Hot-High-Strong No, Rain-Mild-Normal-Weak Yes, Rain-Cool-Normal-Strong No, Sunny-Cool-Normal-Weak Yes, Rain-Mild-High-Weak Yes).', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Algorithm</b> <span class="mk">2 marks</span> Replace each inner node by its majority leaf, measure validation accuracy, prune the best if not worse, repeat until all prunes are harmful.</li>
       <li><b>Full tree</b> <span class="mk">2 marks</span> V1, V2 (Temp → No) and V6 (Temp → Yes) are wrong: accuracy 7/10 = 0.70.</li>
       <li><b>Round 1</b> <span class="mk">3 marks</span> Outlook → Yes: 0.70; Humidity → No: 0.60; Temp (Sunny) → Yes: <b>0.90</b>; Wind → Yes: 0.60; Temp (Rain) → No: 0.80. Prune Temp (Sunny).</li>
       <li><b>Round 2</b> <span class="mk">2 marks</span> Outlook 0.70; Humidity 0.60; Wind 0.80; Temp (Rain) → No: <b>1.00</b>. Prune Temp (Rain).</li>
       <li><b>Round 3</b> <span class="mk">2 marks</span> Outlook 0.70; Humidity 0.70; Wind 0.80 — all below 1.00: stop.</li>
       <li><b>Result</b> <span class="mk">2 marks</span> Outlook → Sunny: Humidity (High → No, Normal → Yes); Overcast → Yes; Rain: Wind (Weak → Yes, Strong → No). The two nodes created by noise are removed; validation accuracy 1.00.</li></ol>`,
     tg: { q: 'Kudutha over-grown Play Tennis tree-ku 10 validation days vechu reduced-error pruning pannunga.', a: 'Plan: algorithm → full tree accuracy (V1, V2, V6 thappu → 0.70) → round 1 table (Temp Sunny 0.90 prune) → round 2 (Temp Rain 1.00 prune) → round 3 (ellam kammi → stop) → final tree varaiyunga.' } },
   { q: 'Explain rule post-pruning as used in C4.5. Illustrate by pruning the rule IF Outlook = Sunny ∧ Humidity = Normal ∧ Temp = Hot THEN No, using C4.5\'s pessimistic estimate (z = 0.69) on the 16 training days (the 14 Play Tennis days plus ⟨Sunny, Hot, Normal, Strong, No⟩ and ⟨Rain, Hot, High, Strong, Yes⟩). State the advantages of rule post-pruning.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Steps</b> <span class="mk">3 marks</span> Grow the full tree; convert each root-to-leaf path into a rule; prune each rule by removing preconditions that do not worsen its estimated accuracy; sort rules by estimated accuracy.</li>
       <li><b>Estimate</b> <span class="mk">2 marks</span> ${T(R`e = \frac{z^2}{N + z^2}`)} when E = 0; otherwise the full C4.5 formula.</li>
       <li><b>Original rule</b> <span class="mk">2 marks</span> Covers only the noisy day: N = 1, E = 0 → ${T(R`e = 0.4761/1.4761 = 0.323`)}.</li>
       <li><b>Drop one precondition</b> <span class="mk">3 marks</span> Normal ∧ Hot: N = 2, E = 1 → 0.719. Sunny ∧ Hot: N = 3 (D1, D2, noisy day), E = 0 → ${T(R`0.4761/3.4761 = 0.137`)}. Sunny ∧ Normal: N = 3, E = 2 → 0.820. Best: drop Humidity = Normal (0.137 &lt; 0.323).</li>
       <li><b>Drop another?</b> <span class="mk">1 mark</span> Sunny → No: N = 6, E = 2 → 0.474; Hot → No: N = 6, E = 3 → 0.636. Both worse; final rule IF Sunny ∧ Hot THEN No.</li>
       <li><b>Advantages</b> <span class="mk">2 marks</span> Context-specific pruning of each path; no distinction between tests near the root and near the leaves; improved readability.</li></ol>`,
     tg: { q: 'C4.5 rule post-pruning explain panni, kudutha rule-a pessimistic estimate vechu prune pannunga; advantages sollunga.', a: 'Plan: 4 steps → E = 0 formula → original 0.323 → ovvoru precondition-ayum eduthu estimate (0.719, 0.137, 0.820) → Normal-a edu → innum edutha mosam (0.474, 0.636) → final rule → 3 advantages.' } },
   { q: 'Derive C4.5\'s pessimistic (upper confidence bound) error estimate. A subtree has three leaves covering (N, E) = (6, 2), (2, 1) and (6, 2); the parent as one leaf misclassifies 5 of the 14 examples. Using z = 0.69, decide whether the subtree should be pruned.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Derivation</b> <span class="mk">5 marks</span> f = E/N has mean p and variance p(1 − p)/N; normal approximation; upper bound where ${T(R`\frac{p - f}{\sqrt{p(1-p)/N}} = z`)}; squaring gives ${T(R`p^2(1 + \frac{z^2}{N}) - p(2f + \frac{z^2}{N}) + f^2 = 0`)}; the larger root simplifies to ${tex(R`e = \frac{f + \frac{z^2}{2N} + z\sqrt{\frac{f}{N} - \frac{f^2}{N} + \frac{z^2}{4N^2}}}{1 + \frac{z^2}{N}}`)}</li>
       <li><b>Leaf (6, 2)</b> <span class="mk">2 marks</span> ${tex(R`f = 0.3333,\ e = \frac{0.3333 + 0.0397 + 0.69(0.2009)}{1.0794} = 0.474`)}</li>
       <li><b>Leaf (2, 1)</b> <span class="mk">2 marks</span> ${tex(R`f = 0.5,\ e = \frac{0.5 + 0.1190 + 0.69\sqrt{0.25 - 0.125 + 0.0298}}{1.2381} = 0.719`)}</li>
       <li><b>Subtree</b> <span class="mk">2 marks</span> ${tex(R`e_{sub} = \frac{6(0.474) + 2(0.719) + 6(0.474)}{14} = \frac{7.126}{14} = 0.509`)}</li>
       <li><b>Parent and decision</b> <span class="mk">2 marks</span> ${tex(R`f = \tfrac{5}{14} = 0.357,\ e = \frac{0.3571 + 0.0170 + 0.0900}{1.0340} = 0.449 < 0.509 \Rightarrow \textbf{prune}`)}</li></ol>`,
     tg: { q: 'C4.5 pessimistic estimate-a derive panni, kudutha subtree-a prune pannalaamaa nu decide pannunga.', a: 'Plan: binomial → normal → (p − f)/sd = z → quadratic → periya root → formula. Appuram leaves 0.474, 0.719, 0.474 → weighted 0.509 → parent 0.449 → 0.449 < 0.509 so prune.' } },
   { q: 'Explain cost-complexity (weakest-link) pruning. For the loan tree on 100 applicants — t1 [52 A, 48 R] → t2 [40, 23] and t3 [12, 25]; t2 → t4 [4, 16] and t5 [36, 7]; t5 → t8 [35, 2] and t9 [1, 5]; t3 → t7 [10, 1] and t6 [2, 24] — find the sequence of pruned trees with their α values. Which tree is chosen for α = 0.1?', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Measure and effective α</b> <span class="mk">3 marks</span> ${T(R`R_\alpha(T) = R(T) + \alpha|\tilde T|`)}; equating ${T(R`R_\alpha(t)`)} and ${T(R`R_\alpha(T_t)`)} gives ${T(R`g(t) = \frac{R(t) - R(T_t)}{|\tilde T_t| - 1}`)}; prune the smallest g, recompute, repeat.</li>
       <li><b>Errors</b> <span class="mk">1 mark</span> Leaves: t4 4, t8 2, t9 1, t7 1, t6 2 → R(T0) = 0.10 (5 leaves). As leaves: t1 48, t2 23, t3 12, t5 7.</li>
       <li><b>Step 1</b> <span class="mk">2 marks</span> g(t5) = (0.07 − 0.03)/1 = <b>0.04</b>; g(t2) = (0.23 − 0.07)/2 = 0.08; g(t3) = (0.12 − 0.03)/1 = 0.09; g(t1) = (0.48 − 0.10)/4 = 0.095. Prune t5 → T1 (4 leaves, R = 0.14).</li>
       <li><b>Step 2</b> <span class="mk">2 marks</span> g(t2) = (0.23 − 0.11)/1 = 0.12; g(t3) = <b>0.09</b>; g(t1) = (0.48 − 0.14)/3 = 0.113. Prune t3 → T2 (3 leaves, R = 0.23).</li>
       <li><b>Steps 3–4</b> <span class="mk">2 marks</span> g(t2) = <b>0.12</b>, g(t1) = 0.125 → prune t2 → T3 (2 leaves, R = 0.35); then g(t1) = 0.13 → root T4 (R = 0.48).</li>
       <li><b>α = 0.1</b> <span class="mk">3 marks</span> R_α: T0 0.10 + 0.5 = 0.60; T1 0.14 + 0.4 = 0.54; T2 0.23 + 0.3 = <b>0.53</b>; T3 0.35 + 0.2 = 0.55; T4 0.48 + 0.1 = 0.58. Choose T2 (0.09 ≤ α &lt; 0.12): Income? → high: Old loan? (yes → Reject, no → Approve); low → Reject.</li></ol>`,
     tg: { q: 'Cost-complexity pruning explain panni, loan tree-ku pruned trees sequence, α values kandupidinga. α = 0.1-ku endha tree?', a: 'Plan: R_α, g(t) derive → leaf errors → step 1 g values (t5 0.04 chinnadhu) → step 2 (t3 0.09) → step 3 (t2 0.12) → step 4 (root 0.13) → α = 0.1-la ella R_α kandupidichu T2 choose.' } },
   { q: 'Explain why a fully grown tree overfits noisy data, using a probabilistic model: if each label is wrong with probability ε independently, show that the expected test error of a tree that memorises every training example is 2ε(1 − ε), while a tree that has learnt the true concept has error ε. Compute both for ε = 0.1 and ε = 0.2, and find the noise rate where the extra error is largest.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Model</b> <span class="mk">2 marks</span> Each leaf holds one training example and copies its label (wrong with probability ε). A new example in the same leaf has its own label, wrong with probability ε, independently.</li>
       <li><b>Full tree</b> <span class="mk">3 marks</span> Error when exactly one label is flipped: ${tex(R`\varepsilon(1-\varepsilon) + (1-\varepsilon)\varepsilon = 2\varepsilon(1-\varepsilon)`)}</li>
       <li><b>True-concept tree</b> <span class="mk">2 marks</span> Wrong only when the test label is flipped: error ε.</li>
       <li><b>Numbers</b> <span class="mk">2 marks</span> ε = 0.1: 0.18 vs 0.10; ε = 0.2: 0.32 vs 0.20.</li>
       <li><b>Largest extra error</b> <span class="mk">3 marks</span> ${tex(R`\Delta(\varepsilon) = 2\varepsilon(1-\varepsilon) - \varepsilon = \varepsilon(1 - 2\varepsilon),\quad \Delta'(\varepsilon) = 1 - 4\varepsilon = 0 \Rightarrow \varepsilon = 0.25,\ \Delta = 0.125`)}</li>
       <li><b>Conclusion</b> <span class="mk">1 mark</span> Memorising noise can nearly double the error; pruning brings the tree back towards the true concept.</li></ol>`,
     tg: { q: 'Probability model vechu full tree noisy data-va yen overfit pannudhu nu kaattunga; ε = 0.1, 0.2-ku kandupidichu, extra error maximum aagura ε kandupidinga.', a: 'Plan: model (leaf label ε, test label ε) → sariyaa oru flip → 2ε(1−ε) → true concept ε → numbers 0.18/0.10, 0.32/0.20 → Δ = ε(1−2ε), derivative 1 − 4ε = 0 → ε = 0.25, Δ = 0.125.' } },
   { q: 'Compare the pruning methods for decision trees: pre-pruning, reduced-error pruning, rule post-pruning, pessimistic error pruning (C4.5), cost-complexity pruning (CART) and MDL. For each give the idea, the data used to judge a prune, one advantage and one limitation.', marks: 13, co: 'CO1', k: 'K2',
     a: `<table class="t"><tr><th>Method</th><th>Idea</th><th>Judged on</th><th>Advantage</th><th>Limitation</th></tr>
       <tr><td>Pre-pruning <span class="mk">2 marks</span></td><td>stop splitting early (depth, min samples, min gain, χ²)</td><td>training data + threshold / test</td><td>fast, small trees</td><td>hard to know when to stop; horizon effect (XOR)</td></tr>
       <tr><td>Reduced-error <span class="mk">2 marks</span></td><td>replace nodes by majority leaves while validation accuracy does not drop</td><td>validation set</td><td>simple, directly measures generalisation</td><td>needs held-out data</td></tr>
       <tr><td>Rule post-pruning <span class="mk">2 marks</span></td><td>tree → rules, drop preconditions, sort rules</td><td>pessimistic estimate (or validation)</td><td>context-specific, readable</td><td>more computation; rules can overlap</td></tr>
       <tr><td>Pessimistic (C4.5) <span class="mk">2 marks</span></td><td>compare upper-bound error of leaf and subtree</td><td>training data only</td><td>no data held back</td><td>heuristic (statistically shaky assumptions)</td></tr>
       <tr><td>Cost-complexity (CART) <span class="mk">3 marks</span></td><td>R_α = R + α·leaves; weakest-link sequence</td><td>cross-validation to choose α</td><td>whole family of trees; principled</td><td>needs many fits (CV)</td></tr>
       <tr><td>MDL <span class="mk">2 marks</span></td><td>minimise bits(tree) + bits(exceptions)</td><td>training data</td><td>no held-out data; Occam in numbers</td><td>depends on the chosen encoding</td></tr></table>`,
     tg: { q: 'Pruning methods ellathayum compare pannunga — idea, edhula judge, advantage, limitation.', a: 'Plan: 6 rows table: pre-pruning, REP, rule post-pruning, pessimistic, cost-complexity, MDL. Ovvonnukkum idea / data / plus / minus. Table-aa ezhudhunga, marks easy-aa kidaikkum.' } },
   { q: 'Write a Python program using scikit-learn that (a) grows decision trees with max_depth = 1 … 12 on a noisy data set and plots the training and test accuracy, and (b) uses the cost-complexity pruning path to choose ccp_alpha. Explain each step and interpret the results.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Data</b> <span class="mk">2 marks</span> <code>X, y = make_moons(n_samples=500, noise=0.35, random_state=0)</code>; <code>train_test_split(X, y, test_size=0.3, random_state=0)</code> → 350 training, 150 test points (fixed seeds make results reproducible).</li>
       <li><b>(a) Depth loop</b> <span class="mk">3 marks</span><pre class="cb">for d in range(1, 13):
    m = DecisionTreeClassifier(max_depth=d, random_state=0).fit(X_train, y_train)
    train_acc.append(m.score(X_train, y_train))
    test_acc.append(m.score(X_test, y_test))
plt.plot(depths, train_acc); plt.plot(depths, test_acc); plt.show()</pre></li>
       <li><b>Interpretation (a)</b> <span class="mk">2 marks</span> Training accuracy rises 0.803 → 0.994; test accuracy peaks at depth 5 (0.867) then falls to about 0.78: overfitting beyond depth 5.</li>
       <li><b>(b) Pruning path</b> <span class="mk">3 marks</span><pre class="cb">full = DecisionTreeClassifier(random_state=0).fit(X_train, y_train)
alphas = full.cost_complexity_pruning_path(X_train, y_train).ccp_alphas
for a in alphas:
    m = DecisionTreeClassifier(random_state=0, ccp_alpha=a).fit(X_train, y_train)
    results.append((a, m.get_n_leaves(), m.score(X_test, y_test)))
best = max(results, key=lambda r: (r[2], r[0]))</pre></li>
       <li><b>Interpretation (b)</b> <span class="mk">2 marks</span> The full tree has 50 leaves (test 0.787); ccp_alpha ≈ 0.0055 gives 12 leaves and test accuracy 0.873. Larger α → fewer leaves; the largest α removes everything but the root.</li>
       <li><b>Good practice</b> <span class="mk">1 mark</span> In a real project choose depth / α on a validation set or by cross-validation and report the test accuracy once.</li></ol>`,
     tg: { q: 'scikit-learn vechu (a) depth 1–12 trees valarthu accuracies plot, (b) cost-complexity path vechu ccp_alpha choose — program ezhudhi explain pannunga.', a: 'Plan: data (make_moons, random_state) → depth loop + plot → interpretation (peak depth 5, 0.867) → full tree + cost_complexity_pruning_path + ccp_alpha loop → interpretation (50 → 12 leaves, 0.787 → 0.873) → validation / CV good practice.' } },
   { q: 'Using Mitchell\'s example, show how adding the single noisy example ⟨Sunny, Hot, Normal, Strong, PlayTennis = No⟩ to the Play Tennis data makes ID3 produce a more complex tree. Compute the information gains used at the affected node, explain why the new tree overfits, and describe how reduced-error pruning would repair it.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Original tree</b> <span class="mk">2 marks</span> Outlook → Sunny: Humidity (High → No, Normal → Yes); Overcast → Yes; Rain: Wind (Weak → Yes, Strong → No). It classifies the new day as Yes: an error.</li>
       <li><b>Affected node</b> <span class="mk">2 marks</span> Sunny ∧ Normal now holds D9 (Cool, Weak, Yes), D11 (Mild, Strong, Yes) and the noisy day (Hot, Strong, No): ${T(R`H([2,1]) = 0.918`)}.</li>
       <li><b>Gains</b> <span class="mk">3 marks</span> Temp: Hot [0,1], Mild [1,0], Cool [1,0] → ${T(R`\text{Gain} = 0.918 - 0 = 0.918`)}. Wind: Weak [1,0], Strong [1,1] → ${T(R`0.918 - \tfrac23(1) = 0.252`)}. ID3 adds a Temp node: Hot → No, Mild → Yes, Cool → Yes.</li>
       <li><b>Why it overfits</b> <span class="mk">3 marks</span> The new tree is consistent with all 15 training days (lower training error than the original), but it now says No for every Sunny-Hot-Normal day, which in reality is usually Yes: higher true error. By the definition, h (new) overfits with h′ = the original tree.</li>
       <li><b>Repair by reduced-error pruning</b> <span class="mk">3 marks</span> Hold out validation days that follow the real pattern (e.g. Sunny-Hot-Normal-Weak Yes). Replacing the Temp node by its majority leaf Yes ([2, 1]) raises validation accuracy (7/10 → 9/10 in our example), so it is pruned, giving back the original tree.</li></ol>`,
     tg: { q: 'Mitchell example: oru noisy day serthaa ID3 tree complex aagradha gains-oda kaattunga; yen overfit, reduced-error pruning epdi sari pannum?', a: 'Plan: original tree (pudhu day-a Yes nu thappa sollum) → Sunny ∧ Normal node [2,1], H = 0.918 → Temp gain 0.918 vs Wind 0.252 → Temp node → definition vechu overfit → validation set-la Temp node-a Yes leaf-aa maathi accuracy yerudhu → prune.' } },
   { q: 'What is the role of training, validation and test sets in building a pruned decision tree? Explain Mitchell\'s three approaches for deciding the correct tree size, the 2/3–1/3 split, cross-validation in CART, and why the test set must not be used to choose the tree. Illustrate with the depth-selection numbers of a scikit-learn experiment.', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol>
       <li><b>Three sets</b> <span class="mk">3 marks</span> Training: grow the tree. Validation: make choices (depth, α, which nodes to prune). Test: report the final accuracy once.</li>
       <li><b>Mitchell's approaches</b> <span class="mk">3 marks</span> (i) separate validation set (reduced-error pruning); (ii) all data for training + statistical test (chi-square, C4.5 pessimistic estimate); (iii) MDL: minimise tree bits + exception bits.</li>
       <li><b>2/3–1/3 split</b> <span class="mk">2 marks</span> Typically ⅔ of the available data grows the tree and ⅓ validates; the validation set must be large enough to be representative, otherwise it has its own random regularities.</li>
       <li><b>Cross-validation</b> <span class="mk">2 marks</span> CART splits the data into k folds, grows the α-sequence on k − 1 folds, measures error on the remaining fold, averages over folds, and picks α with the lowest average error.</li>
       <li><b>Test set misuse</b> <span class="mk">1 mark</span> If the test set chooses the depth, its accuracy is biased upwards (we picked the luckiest tree).</li>
       <li><b>Illustration</b> <span class="mk">2 marks</span> Training accuracy is highest at depth 12 (0.994) — useless for choosing; held-out accuracy is highest at depth 5 (0.867), which is the depth to keep.</li></ol>`,
     tg: { q: 'Training, validation, test sets-oda role; Mitchell moonu approaches, ⅔–⅓ split, CART cross-validation, test set-a yen choose panna use pannakoodaadhu — scikit-learn numbers-oda.', a: 'Plan: moonu sets velai → moonu approaches (validation, statistical test, MDL) → ⅔/⅓ → k-fold CV → test set bias → depth 12 (training best) vs depth 5 (validation best).' } },
  ],
 },

 anims: {
  /* NEW WORD: overfitting. The training and test curves draw themselves as the depth grows, with the zones */
  curve(el){
    const lines = ['<b>Grow the tree one level at a time</b>', T(R`\text{acc}_{train}(d),\ \ \text{acc}_{test}(d)`), T(R`\text{gap}(d) = \text{acc}_{train}(d) - \text{acc}_{test}(d)`),
      L2('✅ good: test accuracy near its best, small gap', '✅ nalladhu: test accuracy best kitta, gap chinnadhu'), L2('⚠ careful: underfit, or test accuracy starting to fall', '⚠ care: underfit, illa test accuracy kora-ya aarambikkudhu'), L2('❌ overfit: training ↑ but test ↓', '❌ overfit: training ↑ aana test ↓'), T(R`d^* = \arg\max_d \text{acc}_{test}(d) = 5`)];
    const BANDS = [{ x1: 0.5, x2: 1.5, color: '#d97706' }, { x1: 1.5, x2: 5.5, color: '#0f766e', label: '✅' }, { x1: 5.5, x2: 7.5, color: '#d97706', label: '⚠' }, { x1: 7.5, x2: 12.5, color: '#c9403a', label: '❌ overfit' }];
    const seg = (ys, n, color) => ys.slice(1, n).map((y, i) => ({ x1: DEPTH[i], y1: ys[i], x2: DEPTH[i + 1], y2: y, color, width: 3 }));
    const mini = n => host => MK.plot(host.querySelector('.mp'), { x: [0.5, 12.5], y: [0.72, 1.0], w: 480, h: 260, xlabel: 'max_depth', ylabel: 'accuracy', bands: BANDS,
      segs: seg(TRAIN, n, '#2e44b8').concat(seg(TEST, n, '#c9403a')), points: n ? [{ x: n, y: TRAIN[n - 1], color: '#2e44b8', label: 'train ' + TRAIN[n - 1].toFixed(3), left: n > 9 }, { x: n, y: TEST[n - 1], color: '#c9403a', label: 'test ' + TEST[n - 1].toFixed(3), left: n > 9 }] : [] });
    const pic = n => `<div class="pickrow"><div class="miniplot" style="min-width:300px"><div class="lhead">${L2('Blue = training accuracy, red = test accuracy', 'Blue = training accuracy, red = test accuracy')}</div><div class="mp"></div></div>${n ? `<div><div class="lhead">${L2('tree size', 'tree size')}</div><div class="mlbig">${LEAVES[n - 1]} ${L2('leaves', 'leaves')}</div></div>` : ''}</div>`;
    const capOf = d => { const i = d - 1, z = zoneOfDepth(d), g = f3(TRAIN[i] - TEST[i]);
      if (d === 1) return ['<b>Depth 1</b>: one question, 2 leaves. Training 0.803, test 0.787: both low. The tree is too simple (<b>underfit</b>).', '<b>Depth 1</b>: oru question, 2 leaves. Training 0.803, test 0.787: rendum kammi. Tree romba simple (<b>underfit</b>).'];
      if (d === 5) return ['<b>Depth 5</b>: 15 leaves. Test accuracy reaches its <b>best, 0.867</b>; the gap is only 0.033. Remember this point.', '<b>Depth 5</b>: 15 leaves. Test accuracy <b>best 0.867</b>-a thodudhu; gap 0.033 dhaan. Indha point-a nyabagam vechukonga.'];
      if (d === 9) return ['<b>Depth 9</b>: training 0.974 but test only <b>0.767</b>, the worst so far. The gap is 0.207: the tree has memorised noise.', '<b>Depth 9</b>: training 0.974, aana test <b>0.767</b> dhaan — ippo varaikkum worst. Gap 0.207: tree noise-a mugappaadam pannidchu.'];
      if (z === 'ok') return [`<b>Depth ${d}</b>: ${LEAVES[i]} leaves. Both accuracies rise (training ${TRAIN[i].toFixed(3)}, test ${TEST[i].toFixed(3)}); the tree learns the real shape of the classes.`, `<b>Depth ${d}</b>: ${LEAVES[i]} leaves. Rendu accuracy-um yerudhu (training ${TRAIN[i].toFixed(3)}, test ${TEST[i].toFixed(3)}); tree classes-oda real shape-a kathukkudhu.`];
      if (z === 'mid') return [`<b>Depth ${d}</b>: training rises to ${TRAIN[i].toFixed(3)} but test <b>falls</b> to ${TEST[i].toFixed(3)} (gap ${g}). The new splits start to fit noise.`, `<b>Depth ${d}</b>: training ${TRAIN[i].toFixed(3)}-ku yerudhu, aana test ${TEST[i].toFixed(3)}-ku <b>kora-yudhu</b> (gap ${g}). Pudhu splits noise-a fit panna aarambikkudhu.`];
      return [`<b>Depth ${d}</b>: ${LEAVES[i]} leaves, training ${TRAIN[i].toFixed(3)}, test ${TEST[i].toFixed(3)} (gap ${g}). Better on old data, worse on new data than depth 5: <b>overfitting</b>.`, `<b>Depth ${d}</b>: ${LEAVES[i]} leaves, training ${TRAIN[i].toFixed(3)}, test ${TEST[i].toFixed(3)} (gap ${g}). Depth 5-a vida pazhaya data-la nalladhu, pudhu data-la mosam: <b>overfitting</b>.`]; };
    const frames = [{ pic: pic(0), after: mini(0), upto: 3, on: 0, vars: [], cap: ['We grow trees of depth 1, 2, 3, … on 350 noisy training points and check each one on 150 new test points. Watch the two curves. Press <b>Next step</b>.', '350 noisy training points-la depth 1, 2, 3, … trees valarthu, ovvonnayum 150 pudhu test points-la check pannrom. Rendu curves-ayum paarunga. <b>Next step</b> press pannunga.'] }]
      .concat(DEPTH.map(d => { const i = d - 1, z = zoneOfDepth(d);
        return { pic: pic(d), after: mini(d), upto: 6, on: [1, 2, z === 'ok' ? 3 : z === 'mid' ? 4 : 5],
          vars: [lv('d', L2('maximum depth of the tree', 'tree-oda maximum depth'), String(d), L2('the loop value', 'loop value')), lv(L2('leaves', 'leaves'), L2('size of the tree', 'tree size'), String(LEAVES[i]), 'model.get_n_leaves()'), lv('acc_train', L2('accuracy on the 350 training points', '350 training points-la accuracy'), TRAIN[i].toFixed(3), 'model.score(X_train, y_train)'), lv('acc_test', L2('accuracy on the 150 new points', '150 pudhu points-la accuracy'), TEST[i].toFixed(3), 'model.score(X_test, y_test)', d === 5), lv('gap', L2('how much better it looks on its own data', 'adhoda data-la evlo nalla theriyudhu'), f3(TRAIN[i] - TEST[i]), `${TRAIN[i].toFixed(3)} − ${TEST[i].toFixed(3)}`, true)],
          cap: capOf(d) }; }))
      .concat([{ pic: pic(12), after: mini(12), upto: 7, on: 6, vars: [lv('d*', L2('the depth to keep', 'vechukka vendiya depth'), '5', L2('highest test (validation) accuracy, 0.867', 'adhiga test (validation) accuracy, 0.867'), true), lv('depth 12', L2('the most overfitted tree', 'romba overfit aana tree'), '0.994 / 0.780', 'train / test')],
        cap: ['<b>The classic curve:</b> training accuracy only goes up; test accuracy goes up, peaks at depth 5, then goes down. Every tree right of the peak overfits. Choose the depth by validation accuracy, or grow fully and <b>prune</b>.', '<b>Classic curve:</b> training accuracy mela mattum pogum; test accuracy yeri, depth 5-la peak, appuram irangum. Peak-ku right-la ella tree-um overfit. Validation accuracy vechu depth choose pannunga, illa full-aa valarthu <b>prune</b> pannunga.'] }]);
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The working', 'Working'), speed: 2600 });
  },

  /* NEW WORD: noise. Mitchell's noisy day forces an extra node, which is wrong on real days; pruning removes it */
  noise(el){
    const lines = [L2('Old tree: Sunny → Humidity = Normal → <b>Yes</b>', 'Pazhaya tree: Sunny → Humidity = Normal → <b>Yes</b>'), L2('Noisy day D15: Sunny, Hot, Normal, Strong → <b>No</b>', 'Noisy day D15: Sunny, Hot, Normal, Strong → <b>No</b>'),
      T(R`H([2,1]) = -\tfrac23\log_2\tfrac23 - \tfrac13\log_2\tfrac13 = 0.918`), T(R`\text{Gain(Temp)} = 0.918 - 0 = 0.918`), T(R`\text{Gain(Wind)} = 0.918 - \tfrac23(1) = 0.252`),
      L2('ID3 adds Temp: Hot → No, Mild → Yes, Cool → Yes', 'ID3 Temp serkkum: Hot → No, Mild → Yes, Cool → Yes'), L2('Training: 15 / 15 right. A real Sunny-Hot-Normal day: <b>wrong</b>', 'Training: 15 / 15 correct. Real Sunny-Hot-Normal day: <b>thappu</b>'), L2('Prune Temp back to the leaf Yes ([2, 1] → majority Yes)', 'Temp-a thirumba Yes leaf-aa prune ([2, 1] → majority Yes)')];
    const day = (txt, col) => `<div class="gcard on" style="max-width:260px"><div class="gt">${txt}</div></div>`;
    const oldT = (hi, extra = '') => nodeH('Humidity?', [['High', leafH('No', ' <small>D1 D2 D8</small>')], ['Normal', leafH('Yes', ` <small>D9 D11${extra}</small>`, hi ? HOT : '')]]);
    const newT = (hi, cut) => nodeH('Humidity?', [['High', leafH('No')], ['Normal', cut ? leafH('Yes', ' <small>[2,1]</small>', CUT) : nodeH('Temp? <small>[2,1]</small>', [['Hot', leafH('No', ' <small>D15</small>', hi ? HOT : '')], ['Mild', leafH('Yes', ' <small>D11</small>')], ['Cool', leafH('Yes', ' <small>D9</small>')]])]]);
    const wrap = (t, side) => `<div class="pickrow"><div style="overflow:auto"><div class="lhead">${L2('Sunny branch of the tree', 'Tree-oda Sunny branch')}</div>${t}</div>${side || ''}</div>`;
    const frames = [
      { pic: wrap(oldT(false)), upto: 1, on: 0, vars: [], cap: ['The Sunny branch of Mitchell\'s Play Tennis tree: Humidity High → No, Normal → Yes. It is right on all 14 training days.', 'Mitchell Play Tennis tree-oda Sunny branch: Humidity High → No, Normal → Yes. 14 training days-layum correct.'] },
      { pic: wrap(oldT(true), day(L2('D15 (noisy): Sunny, Hot, Normal, Strong → <b>No</b>', 'D15 (noisy): Sunny, Hot, Normal, Strong → <b>No</b>'))), upto: 2, on: 1, vars: [lv(L2('tree says', 'tree solradhu'), L2('prediction for D15', 'D15-ku prediction'), 'Yes', 'Sunny → Normal → Yes'), lv(L2('label', 'label'), L2('the (wrong) label typed for D15', 'D15-ku type panna (thappu) label'), 'No', L2('noise', 'noise'), true)],
        cap: ['A new training day arrives with a <b>wrong label</b>: Sunny, Hot, Normal, Strong → No. The tree says Yes, so now it makes one training error.', 'Oru pudhu training day <b>thappaana label</b>-oda varudhu: Sunny, Hot, Normal, Strong → No. Tree Yes solludhu, so ippo oru training error.'] },
      { pic: wrap(oldT(true, ' + D15'), day('[2 Yes, 1 No]')), upto: 3, on: 2, vars: [lv('p(Yes)', L2('share of Yes at the Normal node', 'Normal node-la Yes pangu'), '0.667', '2 ÷ 3'), lv('H', L2('entropy of the node', 'node entropy'), '0.918', '0.390 + 0.528', true)],
        cap: ['ID3 wants every leaf pure. The Normal node now holds D9, D11 (Yes) and D15 (No): entropy 0.918, so it splits again.', 'ID3-ku ovvoru leaf-um pure-aa irukkanum. Normal node-la ippo D9, D11 (Yes), D15 (No): entropy 0.918, so thirumba split pannum.'] },
      { pic: wrap(oldT(true, ' + D15'), `<table class="t mini"><tr><th>attribute</th><th>groups</th><th>gain</th></tr><tr><td><b>Temp</b></td><td>Hot [0,1] · Mild [1,0] · Cool [1,0]</td><td><b>0.918</b></td></tr><tr><td>Wind</td><td>Weak [1,0] · Strong [1,1]</td><td>0.252</td></tr></table>`), upto: 5, on: [3, 4], vars: [lv('Gain(Temp)', L2('every Temp group is pure', 'ella Temp group-um pure'), '0.918', '0.918 − 0', true), lv('Gain(Wind)', L2('Strong is still mixed', 'Strong innum mix'), '0.252', '0.918 − ⅔ × 1')],
        cap: ['Temp separates the three days perfectly (gain 0.918); Wind does not (0.252). Humidity is already used on this path. ID3 picks Temp.', 'Temp moonu days-ayum perfect-aa pirikkudhu (gain 0.918); Wind illa (0.252). Humidity indha path-la already use aachu. ID3 Temp-a edukkum.'] },
      { pic: wrap(newT(true)), upto: 6, on: 5, vars: [lv(L2('training accuracy', 'training accuracy'), L2('on the 15 training days', '15 training days-la'), '15 / 15 = 1.00', L2('consistent again', 'thirumba consistent'), true)],
        cap: ['The new tree has an extra Temp node and fits all 15 days, including the noisy one. It is more complex only because of one wrong label.', 'Pudhu tree-la extra Temp node; noisy day serthu 15 days-ayum fit pannudhu. Oru thappu label-aala dhaan idhu complex aachu.'] },
      { pic: wrap(newT(true), day(L2('New real day: Sunny, Hot, Normal, Weak → really <b>Yes</b>', 'Pudhu real day: Sunny, Hot, Normal, Weak → nijamaa <b>Yes</b>'))), upto: 7, on: 6, vars: [lv(L2('new tree', 'pudhu tree'), L2('prediction', 'prediction'), 'No ✗', 'Normal → Temp = Hot → No', true), lv(L2('old tree', 'pazhaya tree'), L2('prediction', 'prediction'), 'Yes ✓', 'Normal → Yes')],
        cap: ['On a <b>real</b> Sunny-Hot-Normal day the new tree says No and is wrong; the old tree was right. Lower training error, higher true error: the new tree <b>overfits</b>.', '<b>Real</b> Sunny-Hot-Normal day-la pudhu tree No solli thappu pannudhu; pazhaya tree sari. Training error kammi, true error adhigam: pudhu tree <b>overfit</b>.'] },
      { pic: wrap(newT(false, true)), upto: 8, on: 7, vars: [lv(L2('leaf', 'leaf'), L2('majority class of the Temp node', 'Temp node-oda majority class'), 'Yes', '[2 Yes, 1 No]', true)],
        cap: ['<b>Pruning</b> replaces the Temp node by a leaf with its majority class (Yes). The tree is back to the simple, correct shape. The next slides show how to decide such cuts.', '<b>Pruning</b> Temp node-a adhoda majority class (Yes) leaf-aa maathum. Tree thirumba simple, correct shape-ku varum. Indha maadhiri vettu-a epdi decide panradhu nu adutha slides kaattum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The working', 'Working'), speed: 3600 });
  },

  /* reduced-error pruning on the noisy Play Tennis tree: try every node, prune the best, repeat */
  rep(el){
    const lines = [L2('<b>1 ·</b> Measure the validation accuracy of the tree', '<b>1 ·</b> Tree-oda validation accuracy measure pannunga'), L2('<b>2 ·</b> For every inner node: replace it by its majority leaf', '<b>2 ·</b> Ovvoru inner node-ayum adhoda majority leaf-aa maathunga'), L2('<b>3 ·</b> Measure the validation accuracy of that pruned tree', '<b>3 ·</b> Andha pruned tree-oda validation accuracy measure pannunga'), L2('<b>4 ·</b> Prune the best node if the accuracy does not drop', '<b>4 ·</b> Accuracy kora-yalana best node-a prune pannunga'), L2('<b>5 ·</b> Repeat; stop when every prune lowers the accuracy', '<b>5 ·</b> Repeat; ella prune-um accuracy-a korachaa stop')];
    const NAMES = { O: 'Outlook (root) → Yes', H: 'Humidity (Sunny) → No', S: 'Temp (Sunny → Normal) → Yes', W: 'Wind (Rain) → Yes', R: 'Temp (Rain → Strong) → No' };
    const tbl = (rows, best) => `<table class="t mini"><tr><th>${L2('replace by a leaf', 'leaf-aa maathu')}</th><th>${L2('validation acc', 'validation acc')}</th></tr>${rows.map(([k, a]) => `<tr${k === best ? ' style="background:#e7f6f1;font-weight:700"' : ''}><td>${NAMES[k]}</td><td>${a}</td></tr>`).join('')}</table>`;
    const pic = (on, cut, rows, best, acc) => `<div class="pickrow"><div style="overflow:auto;font-size:.8em">${ptTree(on, cut)}</div><div><div class="lhead">${L2('current accuracy', 'ippo accuracy')}</div><div class="mlbig">${acc}</div>${rows ? tbl(rows, best) : ''}</div></div>`;
    const A = (v, calc, hot) => lv('acc', L2('validation accuracy of the current tree', 'ippo irukura tree validation accuracy'), v, calc, hot);
    const C = (k, v, hot) => lv(L2('try', 'try'), L2('candidate node, replaced by a leaf', 'candidate node, leaf-aa maathi'), NAMES[k], L2('majority class of its training counts', 'adhoda training counts majority'), false);
    const P = (v, calc, hot) => lv(L2('acc if pruned', 'prune panna acc'), L2('validation accuracy of the pruned copy', 'pruned copy validation accuracy'), v, calc, hot);
    const r1 = [['O', '0.70'], ['H', '0.60'], ['S', '0.90'], ['W', '0.60'], ['R', '0.80']], r2 = [['O', '0.70'], ['H', '0.60'], ['W', '0.80'], ['R', '1.00']], r3 = [['O', '0.70'], ['H', '0.70'], ['W', '0.80']];
    const frames = [
      { pic: pic('', [], null, '', '0.70'), on: 0, vars: [A('7/10 = 0.70', L2('V1, V2, V6 are wrong', 'V1, V2, V6 thappu'), true)], cap: ['The tree grown on 14 days + 2 noisy days. On the 10 validation days it gets 7 right: V1 and V2 (Sunny-Hot-Normal, really Yes) and V6 (Rain-Hot-Strong, really No) are wrong.', '14 days + 2 noisy days vechu valarndha tree. 10 validation days-la 7 correct: V1, V2 (Sunny-Hot-Normal, nijamaa Yes), V6 (Rain-Hot-Strong, nijamaa No) thappu.'] },
      { pic: pic('O', [], r1.slice(0, 1), '', '0.70'), on: [1, 2], vars: [A('0.70', '7/10'), C('O'), P('0.70', L2('7 validation days are Yes', '7 validation days Yes'), true)], cap: ['Round 1. Try the root: one leaf "Yes" for everything ([10, 6] → Yes). It is right on the 7 Yes days: 0.70, no better.', 'Round 1. Root-a try pannunga: ellathukkum oru "Yes" leaf ([10, 6] → Yes). 7 Yes days-la correct: 0.70, munnetram illa.'] },
      { pic: pic('H', [], r1.slice(0, 2), '', '0.70'), on: [1, 2], vars: [A('0.70', '7/10'), C('H'), P('0.60', L2('V9 becomes wrong', 'V9 thappu aagum'), true)], cap: ['Try Humidity → leaf No ([2, 4]). Now V9 (Sunny-Cool-Normal, Yes) is also wrong: 0.60, worse.', 'Humidity → No leaf ([2, 4]) try pannunga. Ippo V9 (Sunny-Cool-Normal, Yes)-um thappu: 0.60, mosam.'] },
      { pic: pic('S', [], r1.slice(0, 3), 'S', '0.70'), on: [1, 2], vars: [A('0.70', '7/10'), C('S'), P('0.90', L2('V1 and V2 become right', 'V1, V2 sari aagum'), true)], cap: ['Try the Temp node under Sunny → Normal: leaf Yes ([2, 1]). V1 and V2 become right: <b>0.90</b>.', 'Sunny → Normal-ku keezha Temp node try: Yes leaf ([2, 1]). V1, V2 sari aagum: <b>0.90</b>.'] },
      { pic: pic('W', [], r1.slice(0, 4), 'S', '0.70'), on: [1, 2], vars: [A('0.70', '7/10'), C('W'), P('0.60', L2('V8 becomes wrong', 'V8 thappu aagum'), true)], cap: ['Try Wind → leaf Yes ([4, 2]). V8 (Rain-Cool-Strong, No) becomes wrong: 0.60.', 'Wind → Yes leaf ([4, 2]) try. V8 (Rain-Cool-Strong, No) thappu aagum: 0.60.'] },
      { pic: pic('R', [], r1, 'S', '0.70'), on: [1, 2], vars: [A('0.70', '7/10'), C('R'), P('0.80', L2('V6 becomes right', 'V6 sari aagum'), true)], cap: ['Try the Temp node under Rain → Strong: leaf No ([1, 2]). V6 becomes right: 0.80.', 'Rain → Strong-ku keezha Temp node try: No leaf ([1, 2]). V6 sari aagum: 0.80.'] },
      { pic: pic('', ['S'], r1, 'S', '0.90'), on: 3, vars: [A('0.90', L2('best of round 1', 'round 1 best'), true), lv(L2('pruned', 'prune aachu'), L2('the node removed', 'eduttha node'), 'Temp (Sunny)', '0.90 ≥ 0.70')], cap: ['The best prune of round 1 is Temp under Sunny (0.90 ≥ 0.70). Remove it for good: the tree now has a Yes leaf there.', 'Round 1 best prune: Sunny-ku keezha Temp (0.90 ≥ 0.70). Adha nirandharamaa edunga: ippo anga Yes leaf.'] },
      { pic: pic('R', ['S'], r2, 'R', '0.90'), on: [1, 2, 3], vars: [A('0.90', '9/10'), C('R'), P('1.00', L2('V6 becomes right', 'V6 sari aagum'), true)], cap: ['Round 2 with the smaller tree: Outlook 0.70, Humidity 0.60, Wind 0.80, Temp under Rain <b>1.00</b>.', 'Chinna tree-oda round 2: Outlook 0.70, Humidity 0.60, Wind 0.80, Rain-ku keezha Temp <b>1.00</b>.'] },
      { pic: pic('', ['S', 'R'], r2, 'R', '1.00'), on: 3, vars: [A('1.00', '10/10', true), lv(L2('pruned', 'prune aachu'), L2('the node removed', 'eduttha node'), 'Temp (Rain)', '1.00 ≥ 0.90')], cap: ['Prune Temp under Rain: validation accuracy <b>1.00</b>. Both nodes that were grown only because of the noisy days are gone.', 'Rain-ku keezha Temp prune: validation accuracy <b>1.00</b>. Noisy days-ukkaaga mattum valarndha rendu nodes-um poiduchu.'] },
      { pic: pic('', ['S', 'R'], r3, '', '1.00'), on: 4, vars: [A('1.00', '10/10'), lv(L2('best of round 3', 'round 3 best'), L2('highest accuracy among the prunes', 'prunes-la adhiga accuracy'), '0.80', L2('Wind; lower than 1.00 → stop', 'Wind; 1.00-ku kammi → stop'), true)], cap: ['Round 3: Outlook 0.70, Humidity 0.70, Wind 0.80. Every prune <b>lowers</b> the accuracy, so we stop. The result is Mitchell\'s original tree.', 'Round 3: Outlook 0.70, Humidity 0.70, Wind 0.80. Ella prune-um accuracy-a <b>korakkum</b>, so stop. Result: Mitchell-oda original tree.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The algorithm', 'Algorithm'), speed: 3200 });
  },

  /* cost-complexity pruning: effective α of every node, prune the weakest link, recompute */
  ccp(el){
    const lines = [T(R`R_\alpha(T) = R(T) + \alpha\,|\tilde T|`), T(R`g(t) = \frac{R(t) - R(T_t)}{|\tilde T_t| - 1}`), L2('Step 1: g(t5) = 0.04 is the smallest → prune t5', 'Step 1: g(t5) = 0.04 chinnadhu → t5 prune'), L2('Step 2: recompute → g(t3) = 0.09 → prune t3', 'Step 2: thirumba kandupidi → g(t3) = 0.09 → t3 prune'), L2('Step 3: g(t2) = 0.12 → prune t2', 'Step 3: g(t2) = 0.12 → t2 prune'), L2('Step 4: g(t1) = 0.13 → only the root is left', 'Step 4: g(t1) = 0.13 → root mattum'), L2('Choose one tree T0 … T4 by cross-validation', 'T0 … T4-la onnu cross-validation vechu choose')];
    const gt = rows => `<table class="t mini"><tr><th>node</th><th>R(t)</th><th>R(T<sub>t</sub>)</th><th>leaves</th><th>g(t)</th></tr>${rows.map(([n, r, s, k, g, hot]) => `<tr${hot ? ' style="background:#fff3d6;font-weight:700"' : ''}><td>${n}</td><td>${r}</td><td>${s}</td><td>${k}</td><td>${g}</td></tr>`).join('')}</table>`;
    const pic = (cut, on, rows) => `<div class="pickrow"><div style="overflow:auto;font-size:.78em">${ccTree(cut, on)}</div>${rows ? `<div>${gt(rows)}</div>` : ''}</div>`;
    const S = (k, leaves, R, hot) => lv(k, L2('current tree', 'ippo irukura tree'), `${leaves} ${L2('leaves', 'leaves')}, R = ${R}`, L2('errors ÷ 100', 'errors ÷ 100'), hot);
    const frames = [
      { pic: pic([], ''), upto: 2, on: 0, vars: [S('T0', 5, '0.10', true)], cap: ['The full loan tree T0 (100 applicants). Its 5 leaves make 4 + 2 + 1 + 1 + 2 = 10 errors: R(T0) = 0.10. Each leaf costs α.', 'Full loan tree T0 (100 applicants). Adhoda 5 leaves 4 + 2 + 1 + 1 + 2 = 10 errors: R(T0) = 0.10. Ovvoru leaf-ukkum vilai α.'] },
      { pic: pic([], 't5', [['t1', '0.48', '0.10', 5, '0.095'], ['t2', '0.23', '0.07', 3, '0.08'], ['t3', '0.12', '0.03', 2, '0.09'], ['t5', '0.07', '0.03', 2, '0.04', true]]), upto: 3, on: [1, 2], vars: [S('T0', 5, '0.10'), lv('g(t5)', L2('errors saved per extra leaf by t5', 't5 oru extra leaf-ku save panra errors'), '0.04', '(0.07 − 0.03) / (2 − 1)', true)],
        cap: ['Compute g(t) for every inner node. t5 saves only 4 errors (0.04) with its one extra leaf: the <b>weakest link</b>.', 'Ovvoru inner node-ukkum g(t) kandupidinga. t5 oru extra leaf-oda 4 errors (0.04) dhaan save pannudhu: <b>weakest link</b>.'] },
      { pic: pic(['t5'], ''), upto: 3, on: 2, vars: [S('T1', 4, '0.14', true), lv('α₁', L2('α at which T1 replaces T0', 'T0-ku badhila T1 vara α'), '0.04', 'g(t5)')], cap: ['Prune t5: it becomes a leaf "Approve" with 7 errors. T1 has 4 leaves and R = 0.14. T1 is the best tree for 0.04 ≤ α &lt; 0.09.', 't5 prune: adhu 7 errors-oda "Approve" leaf aagudhu. T1-ku 4 leaves, R = 0.14. 0.04 ≤ α &lt; 0.09-ku T1 best.'] },
      { pic: pic(['t5'], 't3', [['t1', '0.48', '0.14', 4, '0.113'], ['t2', '0.23', '0.11', 2, '0.12'], ['t3', '0.12', '0.03', 2, '0.09', true]]), upto: 4, on: [1, 3], vars: [S('T1', 4, '0.14'), lv('g(t3)', L2('weakest link now', 'ippo weakest link'), '0.09', '(0.12 − 0.03) / 1', true)], cap: ['Recompute: t2 now has 2 leaves with 4 + 7 = 11 errors, so g(t2) = 0.12; t1 changes too. The weakest link is t3 (0.09).', 'Thirumba kandupidinga: t2-ku ippo 2 leaves, 4 + 7 = 11 errors, so g(t2) = 0.12; t1-um maarum. Weakest link t3 (0.09).'] },
      { pic: pic(['t5', 't3'], 't2', [['t1', '0.48', '0.23', 3, '0.125'], ['t2', '0.23', '0.11', 2, '0.12', true]]), upto: 5, on: [3, 4], vars: [S('T2', 3, '0.23', true), lv('α₂', L2('α at which T2 replaces T1', 'T1-ku badhila T2 vara α'), '0.09', 'g(t3)'), lv('g(t2)', L2('next weakest link', 'adutha weakest link'), '0.12', '(0.23 − 0.11) / 1')], cap: ['Prune t3 → T2 (3 leaves, R = 0.23). Next: g(t2) = 0.12 &lt; g(t1) = 0.125, so t2 goes at α = 0.12.', 't3 prune → T2 (3 leaves, R = 0.23). Adutha: g(t2) = 0.12 &lt; g(t1) = 0.125, so α = 0.12-la t2 pogum.'] },
      { pic: pic(['t5', 't3', 't2'], 't1', [['t1', '0.48', '0.35', 2, '0.13', true]]), upto: 6, on: [4, 5], vars: [S('T3', 2, '0.35'), lv('g(t1)', L2('the root', 'root'), '0.13', '(0.48 − 0.35) / (2 − 1)', true)], cap: ['After pruning t2, T3 has 2 leaves (R = 0.35). Only the root is left to prune: g(t1) = 0.13. For α ≥ 0.13 the best tree is a single leaf.', 't2 prune-ku appuram T3-ku 2 leaves (R = 0.35). Root mattum dhaan meedhi: g(t1) = 0.13. α ≥ 0.13-ku best tree oru leaf.'] },
      { pic: `<table class="t mini"><tr><th>α</th><th>[0, 0.04)</th><th>[0.04, 0.09)</th><th>[0.09, 0.12)</th><th>[0.12, 0.13)</th><th>[0.13, ∞)</th></tr><tr><td>tree</td><td>T0: 5 leaves</td><td>T1: 4</td><td>T2: 3</td><td>T3: 2</td><td>T4: 1</td></tr><tr><td>R(T)</td><td>0.10</td><td>0.14</td><td>0.23</td><td>0.35</td><td>0.48</td></tr></table>`, upto: 7, on: 6, vars: [lv(L2('sequence', 'sequence'), L2('nested pruned trees', 'nested pruned trees'), 'T0 ⊃ T1 ⊃ T2 ⊃ T3 ⊃ T4', 'α = 0.04, 0.09, 0.12, 0.13', true)],
        cap: ['The result is a <b>nested sequence</b> of trees, one for each range of α. CART measures each one by cross-validation and keeps the best; scikit-learn gives these α\'s with <code>cost_complexity_pruning_path</code>.', 'Result: ovvoru α range-kkum oru tree, <b>nested sequence</b>. CART ovvonnayum cross-validation-la measure panni best-a vechukkum; scikit-learn <code>cost_complexity_pruning_path</code>-la indha α-kkal kudukkum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The working', 'Working'), speed: 3400 });
  },

  /* code trace: pessimistic(6, 2) line by line */
  codetrace(el){
    const code = ['import math', '', 'def pessimistic(N, E, z=0.69):', '    f = E / N', '    a = f + z * z / (2 * N)', '    b = z * math.sqrt(f / N - f * f / N + z * z / (4 * N * N))', '    c = 1 + z * z / N', '    return (a + b) / c', '', 'print(round(pessimistic(6, 2), 4))'].map(esc);
    const NV = lv('N', L2('training examples reaching the leaf', 'leaf-ku vara training examples'), '6', L2('argument', 'argument')), EV = lv('E', L2('errors among them', 'adhula errors'), '2', L2('argument', 'argument')), ZV = lv('z', L2('confidence factor (25 %)', 'confidence factor (25 %)'), '0.69', L2('default value', 'default value'));
    const F = hot => lv('f', L2('observed error rate', 'observed error rate'), '0.3333', '2 / 6', hot), Av = hot => lv('a', L2('f shifted up by z²/(2N)', 'z²/(2N) alavu mela thalliya f'), '0.3730', '0.3333 + 0.4761 / 12', hot), Bv = hot => lv('b', L2('z standard deviations', 'z standard deviations'), '0.1386', '0.69 × √0.04034', hot), Cv = hot => lv('c', L2('denominator', 'denominator'), '1.0794', '1 + 0.4761 / 6', hot);
    const pic = (maths, out) => `<div class="lhead">${L2('What this line means in maths', 'Indha line maths-la enna')}</div><div class="fbox">${maths}</div>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const f = (on, maths, vars, cap, out) => ({ on, pic: pic(maths, out), vars, cap });
    const frames = [
      f(0, L2('We need the square root: ', 'Square root venum: ') + T(R`\texttt{math.sqrt}(x) = \sqrt{x}`), [], ['Load the <b>math</b> library for <code>math.sqrt</code>.', '<code>math.sqrt</code>-ku <b>math</b> library load pannrom.']),
      f(2, T(R`e = \frac{f + \frac{z^2}{2N} + z\sqrt{\cdots}}{1 + \frac{z^2}{N}}`), [], ['Define <code>pessimistic(N, E, z=0.69)</code>. If we do not pass z, it is 0.69 (C4.5\'s default confidence of 25 %).', '<code>pessimistic(N, E, z=0.69)</code> define pannrom. z kudukkalana adhu 0.69 (C4.5 default confidence 25 %).']),
      f(9, L2('A leaf with 6 training examples, 2 of them wrong', '6 training examples, adhula 2 thappu irukura leaf'), [Object.assign({}, NV, { hot: true }), Object.assign({}, EV, { hot: true }), ZV], ['Call <code>pessimistic(6, 2)</code>: N = 6, E = 2, and z takes its default 0.69.', '<code>pessimistic(6, 2)</code> call: N = 6, E = 2, z default 0.69.']),
      f(3, T(R`f = \tfrac{E}{N} = \tfrac{2}{6} = 0.3333`), [NV, EV, ZV, F(true)], ['<code>f = E / N</code> = 2 / 6 = <b>0.3333</b>: the error rate the leaf shows on its own training data.', '<code>f = E / N</code> = 2 / 6 = <b>0.3333</b>: leaf adhoda training data-la kaattura error rate.']),
      f(4, T(R`a = f + \tfrac{z^2}{2N} = 0.3333 + \tfrac{0.4761}{12} = 0.3333 + 0.0397 = 0.3730`), [NV, EV, ZV, F(), Av(true)], ['<code>a = f + z*z/(2*N)</code>: 0.69² = 0.4761, divided by 12 is 0.0397, so <b>a = 0.3730</b>.', '<code>a = f + z*z/(2*N)</code>: 0.69² = 0.4761, 12-aal divide = 0.0397, so <b>a = 0.3730</b>.']),
      f(5, T(R`b = z\sqrt{\tfrac{f}{N} - \tfrac{f^2}{N} + \tfrac{z^2}{4N^2}} = 0.69\sqrt{0.0556 - 0.0185 + 0.0033} = 0.69 \times 0.2009 = 0.1386`), [NV, EV, ZV, F(), Av(), Bv(true)], ['Inside the root: 0.0556 − 0.0185 + 0.0033 = 0.0403; its root is 0.2009; times z: <b>b = 0.1386</b>.', 'Root-kulla: 0.0556 − 0.0185 + 0.0033 = 0.0403; root 0.2009; z-aal multiply: <b>b = 0.1386</b>.']),
      f(6, T(R`c = 1 + \tfrac{z^2}{N} = 1 + \tfrac{0.4761}{6} = 1.0794`), [NV, EV, ZV, F(), Av(), Bv(), Cv(true)], ['<code>c = 1 + z*z/N</code> = 1 + 0.0794 = <b>1.0794</b>.', '<code>c = 1 + z*z/N</code> = 1 + 0.0794 = <b>1.0794</b>.']),
      f(7, T(R`e = \tfrac{a + b}{c} = \tfrac{0.3730 + 0.1386}{1.0794} = \tfrac{0.5116}{1.0794} = 0.4740`), [F(), Av(), Bv(), Cv(), lv('return', L2('pessimistic error of the leaf', 'leaf-oda pessimistic error'), '0.4740', '(a + b) / c', true)], ['<code>return (a + b) / c</code> = 0.5116 / 1.0794 = <b>0.4740</b>. The leaf shows 33 % errors but we assume 47 %.', '<code>return (a + b) / c</code> = 0.5116 / 1.0794 = <b>0.4740</b>. Leaf 33 % errors kaattudhu, aana naama 47 % nu assume pannrom.']),
      f(9, T(R`e_{(6,2)} = 0.474`) + L2(' (same as the hand working)', ' (hand working-la vandha adhe)'), [], ['<code>round(…, 4)</code> gives 0.474 (0.4740 printed without the last zero), the same as the hand working.', '<code>round(…, 4)</code> 0.474 kudukkum (0.4740 kadaisi zero illaama print aagum) — hand working-la vandha adhe.'], '0.474'),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
 },
});
})();
