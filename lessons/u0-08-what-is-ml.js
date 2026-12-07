/* Topic 8 · What is machine learning? (Unit 0 · Foundations: maths, Python and ML basics · K2) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── data and maths helpers used by the slides, the Maths lab and the animations ── */
const sum = a => a.reduce((x, y) => x + y, 0);
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const g4 = x => String(+(Math.round(x * 10000) / 10000));     // short number: 2, 2.236, 0.75
const esc2 = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dist = (a, b) => Math.sqrt(a.reduce((s, v, j) => s + (v - b[j]) ** 2, 0));
/* rank the training rows by distance to q, exactly like Python's sort of (distance, label) pairs */
const rankOf = (X, y, q) => X.map((x, i) => ({ i, d: dist(x, q), lab: y[i] })).sort((a, b) => a.d - b.d || (String(a.lab) < String(b.lab) ? -1 : String(a.lab) > String(b.lab) ? 1 : 0));
/* majority vote in neighbour order: a tie goes to the label seen first (the nearer one), like max(votes, key=votes.get) */
const voteOf = labels => { const c = new Map(); labels.forEach(l => c.set(l, (c.get(l) || 0) + 1)); let win = null, best = -1; c.forEach((v, l) => { if (v > best){ best = v; win = l; } }); const tie = [...c.values()].filter(v => v === best).length > 1; return { counts: c, win, best, tie }; };
const knnOf = (X, y, q, k) => { const r = rankOf(X, y, q), top = r.slice(0, k); return Object.assign({ rank: r, top }, voteOf(top.map(t => t.lab))); };

/* Murugan's 8 labelled mangoes: name, colour (1 green … 10 yellow), firmness (1 soft … 10 hard), label, sweetness (°Brix) */
const MG = [['A', 2, 8, 'Unripe', 8], ['B', 3, 7, 'Unripe', 10], ['C', 4, 6, 'Unripe', 12], ['D', 6, 3, 'Ripe', 17],
  ['E', 7, 5, 'Ripe', 16], ['F', 8, 3, 'Ripe', 18], ['G', 3, 9, 'Unripe', 7], ['H', 9, 2, 'Ripe', 19]];
const MX = MG.map(r => [r[1], r[2]]), MY = MG.map(r => r[3]), MS = MG.map(r => r[4]), QM = [5, 5];
const PY_X = 'X = [[2, 8], [3, 7], [4, 6], [6, 3], [7, 5], [8, 3], [3, 9], [9, 2]]';
const PY_Y = 'y = ["Unripe", "Unripe", "Unripe", "Ripe", "Ripe", "Ripe", "Unripe", "Ripe"]';
const PY_S = 'sweet = [8, 10, 12, 17, 16, 18, 7, 19]';
/* 16 more labelled mangoes for training and 8 kept aside (held-out) to choose k */
const TRX = [[1.3, 9.4], [2.5, 4.7], [1.6, 7.3], [3.4, 5.5], [2.7, 2.1], [3.1, 5.4], [8.2, 5.3], [4.0, 8.2], [9.1, 9.8], [9.8, 2.5], [4.0, 4.3], [6.6, 1.5], [7.1, 3.0], [4.8, 1.0], [8.3, 7.9], [5.4, 3.6]];
const TRY = ['Unripe', 'Unripe', 'Unripe', 'Unripe', 'Ripe', 'Ripe', 'Ripe', 'Unripe', 'Unripe', 'Ripe', 'Unripe', 'Ripe', 'Ripe', 'Ripe', 'Ripe', 'Ripe'];
const VAX = [[1.4, 3.1], [7.2, 1.6], [9.8, 5.8], [6.3, 8.8], [9.7, 3.3], [7.6, 1.7], [3.5, 6.7], [1.2, 3.0]];
const VAY = ['Unripe', 'Ripe', 'Ripe', 'Unripe', 'Ripe', 'Ripe', 'Unripe', 'Unripe'];
const PY_SPLIT = `train_X = [[1.3, 9.4], [2.5, 4.7], [1.6, 7.3], [3.4, 5.5], [2.7, 2.1], [3.1, 5.4], [8.2, 5.3], [4.0, 8.2],
           [9.1, 9.8], [9.8, 2.5], [4.0, 4.3], [6.6, 1.5], [7.1, 3.0], [4.8, 1.0], [8.3, 7.9], [5.4, 3.6]]
train_y = ["Unripe", "Unripe", "Unripe", "Unripe", "Ripe", "Ripe", "Ripe", "Unripe",
           "Unripe", "Ripe", "Unripe", "Ripe", "Ripe", "Ripe", "Ripe", "Ripe"]
val_X = [[1.4, 3.1], [7.2, 1.6], [9.8, 5.8], [6.3, 8.8], [9.7, 3.3], [7.6, 1.7], [3.5, 6.7], [1.2, 3.0]]
val_y = ["Unripe", "Ripe", "Ripe", "Unripe", "Ripe", "Ripe", "Unripe", "Unripe"]`;
const accOf = (Xq, yq, k) => Xq.filter((q, i) => knnOf(TRX, TRY, q, k).win === yq[i]).length / Xq.length;
const KS = [1, 3, 5, 7, 9, 11, 13, 15];

/* small HTML pieces */
const RIPE = '#d97706', UNR = '#0f766e', QC = '#6d4bc2';
const labC = v => `<b style="color:${v === 'Ripe' ? '#b45309' : v === 'Unripe' ? UNR : 'var(--ink)'}">${v}</b>`;
const HL = 'background:#fff7e6;font-weight:700', DIM = 'opacity:.35';
const ruleOf = (c, f) => c >= 6 && f <= 4 ? 'Ripe' : 'Unripe';
/* mango table. opt: { hi: [rows], rule: true, dist: true (Δ, d², d), upto: rows with distance shown, sorted: true, top: k, q: [qx, qy], extra: [[name, colour, firmness, label]] } */
const mgTable = (opt = {}) => {
  const q = opt.q || QM, rows = MG.map((r, i) => ({ r, i, d2: (r[1] - q[0]) ** 2 + (r[2] - q[1]) ** 2 }));
  if (opt.sorted) rows.sort((a, b) => a.d2 - b.d2);
  const head = `<tr><th>${L2s('Mango', 'Mango')}</th><th>${L2s('Colour', 'Colour')}</th><th>${L2s('Firmness', 'Firmness')}</th><th>${L2s('Label', 'Label')}</th>${opt.sweet ? `<th>°Brix</th>` : ''}${opt.rule ? `<th>${L2s('Rule says', 'Rule solludhu')}</th><th></th>` : ''}${opt.dist ? `<th>Δc</th><th>Δf</th><th>d²</th><th>d</th>${opt.sorted ? `<th>${L2s('rank', 'rank')}</th>` : ''}` : ''}</tr>`;
  const body = rows.map(({ r, i, d2 }, pos) => {
    const shown = opt.upto === undefined || i < opt.upto || opt.sorted, inTop = opt.top && opt.sorted && pos < opt.top;
    const rs = opt.rule ? ruleOf(r[1], r[2]) : '';
    return `<tr style="${(opt.hi || []).includes(i) || inTop ? HL : ''}"><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${labC(r[3])}</td>${opt.sweet ? `<td>${r[4]}</td>` : ''}${opt.rule ? `<td>${labC(rs)}</td><td>${rs === r[3] ? '✅' : '❌'}</td>` : ''}${opt.dist ? (shown ? `<td>${r[1] - q[0]}</td><td>${r[2] - q[1]}</td><td>${d2}</td><td>${f3(Math.sqrt(d2))}</td>${opt.sorted ? `<td>${pos + 1}</td>` : ''}` : `<td></td><td></td><td></td><td></td>`) : ''}</tr>`;
  }).join('');
  const extra = (opt.extra || []).map(r => `<tr style="background:#f4f0fc"><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${labC(r[3])}</td>${opt.sweet ? '<td></td>' : ''}${opt.rule ? `<td>${r[3] === '?' ? '' : labC(ruleOf(r[1], r[2]))}</td><td>${r[3] === '?' ? '' : ruleOf(r[1], r[2]) === r[3] ? '✅' : '❌'}</td>` : ''}${opt.dist ? '<td></td><td></td><td></td><td></td>' : ''}</tr>`).join('');
  return `<table class="t mini">${head}${body}${extra}</table>`;
};
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const box = (t, col) => `<div style="border:2px solid ${col};border-radius:10px;padding:8px 12px;background:#fff;text-align:center;min-width:90px">${t}</div>`;
const arrow = '<div style="font-size:1.6em;color:#667085">➜</div>';
const plusS = '<div style="font-size:1.4em;color:#667085">+</div>';

/* ---------- Real life first ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? Murugan\'s mango shop', b: `
    <p class="big">Murugan sells mangoes in Salem. Every morning he sorts about 500 mangoes into <b>Ripe</b> ("sell today") and <b>Unripe</b> ("keep for 3 days"). He checks two things: the <b>colour</b> (1 = fully green, 10 = fully yellow) and the <b>firmness</b> when he presses it (1 = very soft, 10 = hard as a stone). His nephew Karthik, a B.Tech student, wants a phone app that does the sorting.</p>
    <div class="story2">
      <div class="sq bad"><b>Way 1 · Karthik writes the rule</b> (traditional programming)<p><code>IF colour ≥ 6 AND firmness ≤ 4 THEN Ripe ELSE Unripe</code></p><p>On the 8 mangoes Murugan has labelled, the rule is right <b>7 times out of 8</b>: mango E (colour 7, firmness 5) is ripe, but the rule says Unripe. Next week a new variety arrives from Krishnagiri that stays greenish even when ripe. The rule fails again and Karthik must rewrite it by hand. Every new variety = a new rule.</p></div>
      <div class="sq good"><b>Way 2 · The app learns from examples</b> (machine learning)<p>Murugan only <b>labels</b> mangoes: "this one Ripe, this one Unripe". For a new mango the app finds the labelled mangoes that look <b>most similar</b> and copies their answer. Nobody types "colour ≥ 6". For a new variety, Murugan labels a few more mangoes and the app adjusts by itself.</p></div>
    </div>
    ${mgTable({ rule: true })}
    <div class="remember"><b>Traditional programming:</b> data + rules → answers. <b>Machine learning:</b> data + answers → rules (a <b>model</b>); then model + new data → answers. In this topic you learn the words of ML and your first learning method, <b>k-nearest neighbours</b>. It sorts Murugan's next mango (colour 5, firmness 5) by asking its 3 nearest labelled mangoes: 2 say Ripe, 1 says Unripe, so <b>Ripe</b>.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real systems:</b></p>
    <div class="uses"><div>📧 <b>Spam filter</b>: learns from the emails you marked as spam</div><div>💳 <b>UPI fraud alerts</b>: learns from past fraud cases</div><div>🗺️ <b>Maps arrival time</b>: learns from past trips (the answer is a number)</div><div>🌾 <b>Crop disease app</b>: learns from leaf photos labelled by experts</div></div>`,
  tb: `
    <p class="big">Murugan Salem-la mango vikkuraaru. Dhinamum kaalaiyila 500 mangoes-a <b>Ripe</b> ("indru vikkalaam"), <b>Unripe</b> ("3 naal vechukkanum") nu pirikkuraaru. Rendu vishayam paakkuraaru: <b>colour</b> (1 = full green, 10 = full yellow), amukkum bodhu <b>firmness</b> (1 = romba soft, 10 = kal maadhiri hard). Avaroda marumagan Karthik, B.Tech student, indha sorting-a pannura oru phone app venum nu ninaikkuraan.</p>
    <div class="story2">
      <div class="sq bad"><b>Vazhi 1 · Karthik rule ezhudhuraan</b> (traditional programming)<p><code>IF colour ≥ 6 AND firmness ≤ 4 THEN Ripe ELSE Unripe</code></p><p>Murugan label panna 8 mangoes-la rule <b>8-la 7 thadava</b> sari: mango E (colour 7, firmness 5) ripe, aana rule Unripe nu solludhu. Adutha vaaram Krishnagiri-la irundhu oru pudhu variety varudhu, adhu pazhuthaalum konjam green-aave irukkum. Rule thirumba fail, Karthik kaila thirumba ezhudhanum. Ovvoru pudhu variety = oru pudhu rule.</p></div>
      <div class="sq good"><b>Vazhi 2 · App examples-la irundhu kathukkudhu</b> (machine learning)<p>Murugan mangoes-ku <b>label</b> mattum podraaru: "idhu Ripe, idhu Unripe". Pudhu mango-ku app <b>romba similar-aa</b> irukura labelled mangoes-a kandupidichu avanga answer-a copy pannum. Yaarum "colour ≥ 6" nu type pannala. Pudhu variety-na Murugan innum sila mangoes-ku label pottaa podhum, app thaane adjust aagum.</p></div>
    </div>
    ${mgTable({ rule: true })}
    <div class="remember"><b>Traditional programming:</b> data + rules → answers. <b>Machine learning:</b> data + answers → rules (oru <b>model</b>); appuram model + pudhu data → answers. Indha topic-la ML words-um unga first learning method <b>k-nearest neighbours</b>-um kathukkureenga. Adhu Murugan-oda adutha mango-va (colour 5, firmness 5) adhoda 3 nearest labelled mangoes-kitta kettu sort pannum: 2 Ripe, 1 Unripe nu solludhu, so <b>Ripe</b>.</div>
    <p style="margin:12px 0 4px"><b>Real systems-la idhe idea:</b></p>
    <div class="uses"><div>📧 <b>Spam filter</b>: neenga spam nu mark panna emails-la irundhu kathukkum</div><div>💳 <b>UPI fraud alerts</b>: pazhaya fraud cases-la irundhu kathukkum</div><div>🗺️ <b>Maps arrival time</b>: pazhaya trips-la irundhu kathukkum (answer oru number)</div><div>🌾 <b>Crop disease app</b>: experts label panna leaf photos-la irundhu kathukkum</div></div>`,
  help: { say: 'Two ways to build the mango sorter. Writing the rule by hand works until the data changes; learning from labelled examples lets the computer find (and later update) the rule itself. That second way is machine learning.',
    words: [['Rule', L2s('an IF–THEN instruction written by a person', 'oru person ezhudhuna IF–THEN instruction')], ['Label', L2s('the correct answer for an example (Ripe / Unripe)', 'oru example-oda sariyaana answer (Ripe / Unripe)')], ['Model', L2s('the rule the computer learns from the labelled examples', 'labelled examples-la irundhu computer kathukkura rule')]],
    steps: [['Apply Karthik\'s rule to each of the 8 mangoes and count the matches.', R`7 \text{ of } 8 \text{ correct} = 87.5\%`], ['The miss: E has colour 7 (≥ 6) but firmness 5 (> 4).', R`E = (7, 5) \Rightarrow \text{rule: Unripe},\ \text{truth: Ripe}`], ['Two ripe mangoes of the new variety, K1 = (4, 3) and K2 = (5, 1): colour below 6.', R`\text{rule: Unripe, Unripe} \Rightarrow 7 \text{ of } 10 = 70\%`], ['kNN for the new mango q = (5, 5): its 3 nearest labelled mangoes.', R`C\ (\text{Unripe}),\ E\ (\text{Ripe}),\ D\ (\text{Ripe}) \Rightarrow \text{Ripe}`]],
    answer: 'The hand rule: 7/8, then 7/10 after the new variety. Machine learning: label examples and let the model find the rule; kNN says Ripe for (5, 5).',
    tg: { say: 'Mango sorter pannura rendu vazhi. Kaila rule ezhudhuna data maarura varaikkum dhaan work aagum; labelled examples-la irundhu kathukkittaa computer thaane rule-a kandupidikkum (appuram update-um pannum). Indha rendaavadhu vazhi dhaan machine learning.',
      steps: ['Karthik rule-a 8 mangoes-layum apply panni match-a ennunga.', 'Thappu: E-oda colour 7 (≥ 6), aana firmness 5 (> 4).', 'Pudhu variety-la rendu ripe mangoes K1 = (4, 3), K2 = (5, 1): colour 6-ku keezha.', 'Pudhu mango q = (5, 5)-ku kNN: adhoda 3 nearest labelled mangoes.'],
      answer: 'Kai rule: 7/8, pudhu variety-ku appuram 7/10. Machine learning: examples-ku label pottu model-a rule kandupidikka vidunga; (5, 5)-ku kNN Ripe solludhu.' } },
  check: { q: 'Which of these is <b>machine learning</b>?', opts: [['A billing app that adds up the prices of the items', 'Items price-a add pannura billing app'], ['An app that learns to spot crop disease from 5,000 leaf photos labelled by experts', 'Experts label panna 5,000 leaf photos-la irundhu crop disease kandupidikka kathukkura app'], ['A program that prints the 12 times table', '12-aam vaaippaadu print pannura program']], ans: 1,
    why: 'Only the crop app learns its rule from labelled examples. The other two follow rules a programmer wrote (add the prices, multiply by 12).', hint: 'Which one is given examples with answers instead of a rule?',
    tg: { q: 'Idhula edhu <b>machine learning</b>?', why: 'Crop app mattum dhaan labelled examples-la irundhu rule-a kathukkudhu. Matha rendum programmer ezhudhuna rules-a follow pannudhu (prices add, 12-aal multiply).', hint: 'Edhukku rule-ku badhila answers-oda examples kudukkapadudhu?' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#0f766e', R`\mathbf{x}_i = (x_{i1}, x_{i2})`, 'X[i]  →  [2, 8]', 'one example = one row = a feature vector', 'oru example = oru row = oru feature vector'],
  ['#0f766e', R`y_i`, 'y[i]  →  "Unripe"', 'the label of that row', 'andha row-oda label'],
  ['#c9403a', R`d(\mathbf{x}, \mathbf{q}) = \sqrt{\textstyle\sum_j (x_j - q_j)^2}`, 'math.dist(X[i], q)', 'Euclidean distance (Topic 3)', 'Euclidean distance (Topic 3)'],
  ['#c9403a', R`\sqrt{(x_1 - q_1)^2 + (x_2 - q_2)^2}`, 'math.sqrt((X[i][0] - q[0]) ** 2 + (X[i][1] - q[1]) ** 2)', 'the same distance written out for 2 features', 'adhe distance 2 features-ku virichu ezhudhunadhu'],
  ['#d97706', R`d_{(1)} \le d_{(2)} \le \dots \le d_{(n)}`, 'dists.sort()', 'nearest first (pairs (d, label) sort by d)', 'nearest modhalla ((d, label) pairs d-aal sort)'],
  ['#d97706', R`N_k(\mathbf{q})`, 'top = dists[:k]', 'the k nearest training rows', 'k nearest training rows'],
  ['#2e44b8', R`\hat{y} = \arg\max_c \#\{i \in N_k : y_i = c\}`, 'max(votes, key=votes.get)', 'majority vote (classification)', 'majority vote (classification)'],
  ['#2e44b8', R`\hat{y} = \tfrac{1}{k}\sum_{i \in N_k} y_i`, 'sum(v for d, v in top) / k', 'average (regression)', 'average (regression)'],
  ['#6d4bc2', R`P(c \mid \mathbf{q}) = \tfrac{\#\{y_i = c\}}{k}`, 'model.predict_proba([q])', 'share of the k votes for each class', 'ovvoru class-kkum k votes-la share'],
  ['#6d4bc2', R`x' = \frac{x - \min}{\max - \min}`, 'MinMaxScaler().fit_transform(X)', 'min–max scaling to 0 … 1', 'min–max scaling 0 … 1-ku'],
  ['#0f766e', R`h = \text{learn}(D),\ \ \hat{y} = h(\mathbf{q})`, 'model.fit(X, y);  model.predict([q])', 'training, then prediction', 'training, appuram prediction'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${esc2(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every kNN formula is one Python line', b: `
    <p>${L2s('Before we trace the code, match each piece of maths with the Python line that does it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru maths piece-ayum adha pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to read kNN code:</b> a loop makes one (distance, label) pair per training row → <code>sort()</code> puts the nearest first → <code>[:k]</code> keeps k of them → a dictionary counts the votes (or <code>sum / k</code> averages the numbers). scikit-learn hides the same four steps inside <code>fit</code> and <code>predict</code>.', '<b>kNN code-a epdi padikkanum:</b> loop ovvoru training row-kkum oru (distance, label) pair pannum → <code>sort()</code> nearest-a modhalla podum → <code>[:k]</code> adhula k-a vechukkum → dictionary votes-a ennum (illa <code>sum / k</code> numbers-a average pannum). scikit-learn indha naalu steps-ayum <code>fit</code>, <code>predict</code>-kulla maraichu vechirukku.')}</div>`,
  help: { say: 'Each piece of the kNN maths has a Python twin: the feature vector is a list, the distance is math.dist, "the k nearest" is a sort and a slice, and the vote is a dictionary count.',
    formula: [[R`\hat{y} = \text{vote}\big(\{y_i : i \in N_k(\mathbf{q})\}\big),\qquad N_k = \text{the } k \text{ smallest } d(\mathbf{x}_i, \mathbf{q})`, L2s('kNN in one line', 'oru line-la kNN')]],
    steps: [['Distances from q = (5, 5) to A … H.', R`4.243,\ 2.828,\ 1.414,\ 2.236,\ 2,\ 3.606,\ 4.472,\ 5`], ['dists.sort(): nearest first.', R`C,\ E,\ D,\ B,\ F,\ A,\ G,\ H`], ['top = dists[:3].', R`C\ (\text{Unripe}),\ E\ (\text{Ripe}),\ D\ (\text{Ripe})`], ['votes dictionary and the winner.', R`\{\text{Unripe}: 1,\ \text{Ripe}: 2\} \Rightarrow \text{Ripe}`], ['predict_proba: share of the 3 votes.', R`P(\text{Ripe}) = \tfrac23 = 0.667`]],
    answer: 'math.dist → d, sort → order, [:k] → N_k, max(votes, key=votes.get) → ŷ = Ripe, predict_proba → 0.667.',
    tg: { say: 'kNN maths-oda ovvoru piece-kkum oru Python jodi irukku: feature vector = list, distance = math.dist, "k nearest" = sort + slice, vote = dictionary count.',
      steps: ['q = (5, 5)-la irundhu A … H-ku distances.', 'dists.sort(): nearest modhalla.', 'top = dists[:3].', 'votes dictionary, jeyikkura label.', 'predict_proba: 3 votes-la share.'],
      answer: 'math.dist → d, sort → order, [:k] → N_k, max(votes, key=votes.get) → ŷ = Ripe, predict_proba → 0.667.' } },
  check: { q: 'Which line keeps the <b>k nearest</b> pairs after <code>dists.sort()</code>?', opts: ['<code>dists[:k]</code>', '<code>dists[k:]</code>', '<code>dists[-k:]</code>'], ans: 0,
    why: 'After sorting, the smallest distances are at the front, positions 0 to k − 1: dists[:k]. dists[-k:] would take the k farthest.', hint: 'Sorted ascending: where are the small distances?',
    tg: { q: '<code>dists.sort()</code>-ku appuram <b>k nearest</b> pairs-a endha line vechukkum?', why: 'Sort panna appuram chinna distances munnaadi irukkum, positions 0 to k − 1: dists[:k]. dists[-k:] k thooramaanadha edukkum.', hint: 'Ascending sort: chinna distances enga irukkum?' } } };

/* ---------- the slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'The words', t: 'Words we use in this topic', b: `
    <p class="big">Topics 1–7 gave us the maths and the Python. Now the words of machine learning itself. Every word below is used again in all the later units.</p>
    <div class="glossary">
      <div><b>Machine learning (ML)</b>The computer finds the rule from examples with answers, instead of a person writing the rule.</div>
      <div><b>Dataset</b>The table of examples we learn from (Murugan's 8 mangoes).</div>
      <div><b>Example (instance, row, sample)</b>One item of the dataset: one mango.</div>
      <div><b>Feature (attribute)</b>One thing measured about every example: colour, firmness. One column.</div>
      <div><b>Feature vector</b>One row written as a list of numbers: x = (4, 6) (Topic 3).</div>
      <div><b>Label (target, class)</b>The answer we want to predict: Ripe / Unripe.</div>
      <div><b>Labelled / unlabelled data</b>Rows with the answer known / rows without it.</div>
      <div><b>Model (hypothesis)</b>The learnt rule: a function that turns a feature vector into an answer.</div>
      <div><b>Training (learning, fitting)</b>Building the model from labelled examples: <code>fit</code>.</div>
      <div><b>Prediction (inference)</b>Using the model on a new example: <code>predict</code>.</div>
      <div><b>Supervised / unsupervised / reinforcement</b>Learning with labels / without labels / from rewards.</div>
      <div><b>Classification / regression</b>The answer is a category / a number.</div>
      <div><b>k-nearest neighbours (kNN)</b>Predict by asking the k most similar labelled examples.</div>
      <div><b>Hyperparameter</b>A setting we choose before training, such as k.</div>
      <div><b>Feature scaling</b>Putting all features on a similar range (min–max: 0 to 1) before measuring distance.</div>
    </div>
    <div class="remember"><b>Our goal:</b> say what ML is (and is not), name the parts of a dataset, tell classification from regression, know the steps of an ML project, and classify Murugan's mango (5, 5) with kNN by hand and in Python.</div>`,
    tb: `
    <p class="big">Topics 1–7 maths-um Python-um kuduthudhu. Ippo machine learning-oda words. Keezha irukura ovvoru word-um ella adutha units-layum thirumba varum.</p>
    <div class="glossary">
      <div><b>Machine learning (ML)</b>Oru person rule ezhudhaama, answers irukura examples-la irundhu computer thaane rule-a kandupidikkuradhu.</div>
      <div><b>Dataset</b>Naama kathukkura examples table (Murugan-oda 8 mangoes).</div>
      <div><b>Example (instance, row, sample)</b>Dataset-la oru item: oru mango.</div>
      <div><b>Feature (attribute)</b>Ovvoru example-layum measure pannura oru vishayam: colour, firmness. Oru column.</div>
      <div><b>Feature vector</b>Oru row-a numbers list-aa ezhudhuradhu: x = (4, 6) (Topic 3).</div>
      <div><b>Label (target, class)</b>Naama predict panna vendiya answer: Ripe / Unripe.</div>
      <div><b>Labelled / unlabelled data</b>Answer therinja rows / answer illaadha rows.</div>
      <div><b>Model (hypothesis)</b>Kathukitta rule: feature vector-a answer-aa maathura oru function.</div>
      <div><b>Training (learning, fitting)</b>Labelled examples-la irundhu model kattuvadhu: <code>fit</code>.</div>
      <div><b>Prediction (inference)</b>Pudhu example-la model-a use pannuradhu: <code>predict</code>.</div>
      <div><b>Supervised / unsupervised / reinforcement</b>Labels-oda / labels illaama / rewards-la irundhu kathukkuradhu.</div>
      <div><b>Classification / regression</b>Answer oru category / oru number.</div>
      <div><b>k-nearest neighbours (kNN)</b>k romba similar labelled examples-kitta kettu predict pannuradhu.</div>
      <div><b>Hyperparameter</b>Training-ku munnaadi naama choose pannura setting, k maadhiri.</div>
      <div><b>Feature scaling</b>Distance measure panradhukku munnaadi ella features-ayum ore range-ku kondu varradhu (min–max: 0 to 1).</div>
    </div>
    <div class="remember"><b>Namma goal:</b> ML enna (enna illa) nu solla, dataset parts-ku peru vekka, classification-ayum regression-ayum pirichu therinjukka, ML project steps theriya, Murugan-oda mango (5, 5)-a kNN-aal kaila-yum Python-la-yum classify panna.</div>`,
    help: { say: 'A dataset is a table: rows are examples, columns are features, and one special column is the label. A model is a function from the features to the label; training builds it and prediction uses it.',
      words: [['Example', L2s('one row: one mango', 'oru row: oru mango')], ['Feature', L2s('one column we can measure: colour, firmness', 'measure panna mudiyura oru column: colour, firmness')], ['Label', L2s('the answer column: Ripe / Unripe', 'answer column: Ripe / Unripe')]],
      steps: [['Murugan\'s table: 8 rows, 2 feature columns, 1 label column.', R`n = 8,\ d = 2`], ['Mango C as a feature vector with its label.', R`\mathbf{x}_C = (4, 6),\ y_C = \text{Unripe}`], ['The new mango has features but no label yet.', R`\mathbf{q} = (5, 5),\ y = ?`], ['The model fills in the label.', R`\hat{y} = h(\mathbf{q}) = \text{Ripe (kNN, } k = 3)`]],
      answer: 'Rows = examples, columns = features, the label column = the answer; model h turns x into ŷ.',
      tg: { say: 'Dataset oru table: rows examples, columns features, oru special column label. Model features-la irundhu label-ku oru function; training adha kattum, prediction adha use pannum.',
        steps: ['Murugan table: 8 rows, 2 feature columns, 1 label column.', 'Mango C oru feature vector-aa, adhoda label-oda.', 'Pudhu mango-ku features irukku, label innum illa.', 'Model label-a fill pannum.'],
        answer: 'Rows = examples, columns = features, label column = answer; model h x-a ŷ-aa maathum.' } },
    check: { q: 'In Murugan\'s table, what is <b>Ripe / Unripe</b>?', opts: [['A feature', 'Oru feature'], ['The label (target)', 'Label (target)'], ['An example', 'Oru example']], ans: 1,
      why: 'Ripe / Unripe is the answer we want the model to predict: the label. Colour and firmness are the features; each mango is an example.', hint: 'Which column is the answer?',
      tg: { q: 'Murugan table-la <b>Ripe / Unripe</b> enna?', why: 'Ripe / Unripe = model predict panna vendiya answer: label. Colour, firmness features; ovvoru mango-vum oru example.', hint: 'Endha column answer?' } } },

  { k: 'New word', t: 'Machine learning: the rules come from the data', b: `
    ${wordBox('Machine learning', 'Instead of writing the rule ourselves, we show the computer many <b>solved examples</b> (inputs with the correct answers). It finds a rule that fits them, and uses that rule on new inputs.', `Given labelled pairs ${T(R`(\mathbf{x}_1, y_1), \dots, (\mathbf{x}_n, y_n)`)}, find a function ${T('h')} with ${T(R`h(\mathbf{x}_i) \approx y_i`)}. For a new ${T(R`\mathbf{q}`)}, the prediction is ${T(R`\hat{y} = h(\mathbf{q})`)}.`, 'Every method in this course (trees, rules, Bayes, ensembles, neural networks) is a different way of finding h from the data.', { plain: 'Rule-a naame ezhudhaama, computer-kku niraiya <b>solve panna examples</b> (inputs-um sariyaana answers-um) kaattrom. Adhu avangalukku fit aagura oru rule-a kandupidichu, pudhu inputs-la use pannum.', ml: 'Indha course-la ella method-um (trees, rules, Bayes, ensembles, neural networks) data-la irundhu h-a kandupidikkura vera vera vazhigal.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the picture. <b>Left:</b> the idea of each step (lit line = now). <b>Right:</b> the numbers and where they come from.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> picture. <b>Left:</b> ovvoru step-oda idea (light aana line = ippo). <b>Right:</b> numbers, avai enga irundhu vandhuchu.')}</p>
    <div class="anim" data-anim="rules"></div>
    <div class="remember">${L2s('<b>When is ML the right tool?</b> When the rule is hard to write by hand (what makes a mango ripe, a mail spam, a face a face), when it keeps changing (new varieties, new spam tricks), and when we have many examples with answers. When the rule is simple and fixed (GST = 18% of the price), just write the program.', '<b>ML eppo sariyaana tool?</b> Rule-a kaila ezhudha kashtamaa irukkum bodhu (mango-va ripe aakkuradhu enna, mail-a spam aakkuradhu enna), adhu maaritte irukkum bodhu (pudhu varieties, pudhu spam tricks), answers-oda niraiya examples irukkum bodhu. Rule simple-aa fix-aa irundhaa (GST = price-la 18%), program-a nera ezhudhunga.')}</div>`,
    help: { say: 'Traditional programming turns data and rules into answers. Machine learning turns data and answers into rules (a model), and the model then turns new data into answers.',
      words: [['Traditional programming', L2s('a person writes the rule; the computer applies it', 'person rule ezhudhuvaar; computer apply pannum')], ['Machine learning', L2s('the computer finds the rule from labelled examples', 'labelled examples-la irundhu computer rule kandupidikkum')], ['Model', L2s('the rule that was found', 'kandupidicha rule')]],
      formula: [[R`\underbrace{\text{data} + \text{rules}}_{\text{programming}} \to \text{answers},\qquad \underbrace{\text{data} + \text{answers}}_{\text{ML}} \to \text{model}`, L2s('the two directions', 'rendu direction')]],
      steps: [['Karthik\'s rule on the 8 old mangoes.', R`7/8 = 87.5\%`], ['The same rule after 2 ripe mangoes of the new variety, K1 = (4, 3) and K2 = (5, 1).', R`7/10 = 70\%`], ['kNN, k = 3, for the new variety mango (4, 2), after Murugan labels K1 and K2.', R`K1\ d = 1,\ K2\ d = 1.414,\ D\ d = 2.236 \Rightarrow \text{Ripe}`], ['The old rule for (4, 2): colour 4 < 6.', R`\text{Unripe (wrong)}`]],
      answer: 'The rule must be rewritten by a person; the kNN model only needs two more labelled examples to sort (4, 2) correctly as Ripe.',
      tg: { say: 'Traditional programming data-vum rules-um-a answers aakkum. Machine learning data-vum answers-um-a rules (model) aakkum, appuram model pudhu data-va answers aakkum.',
        steps: ['8 pazhaya mangoes-la Karthik rule.', 'Pudhu variety-la 2 ripe mangoes K1 = (4, 3), K2 = (5, 1) vandha appuram adhe rule.', 'Murugan K1, K2-ku label potta appuram, pudhu variety mango (4, 2)-ku kNN, k = 3.', '(4, 2)-ku pazhaya rule: colour 4 < 6.'],
        answer: 'Rule-a oru person thirumba ezhudhanum; kNN model-ku (4, 2)-a sariyaa Ripe nu sort panna innum rendu labelled examples podhum.' } },
    check: { q: 'In machine learning, what do we give the computer?', opts: [['The rules and the data', 'Rules-um data-vum'], ['The data and the correct answers (labelled examples)', 'Data-vum sariyaana answers-um (labelled examples)'], ['Only the answers', 'Answers mattum']], ans: 1,
      why: 'ML starts from data with the correct answers and produces the rule (the model). Giving the rules is traditional programming.', hint: 'Who writes the rule in ML?',
      tg: { q: 'Machine learning-la computer-ku naama enna kudukkurom?', why: 'ML answers-oda data-la start aagi rule-a (model) kudukkum. Rules kudukkuradhu traditional programming.', hint: 'ML-la rule-a yaaru ezhudhuraanga?' } } },

  { k: 'Theory', t: 'Mitchell\'s definition: task T, performance P, experience E', b: `
    <div class="fbox"><b>Tom Mitchell (Machine Learning, 1997), in simple words:</b> a program <b>learns</b> from experience <b>E</b>, for a task <b>T</b> and a performance measure <b>P</b>, if its performance at T, measured by P, <b>gets better with E</b>.</div>
    <table class="t"><tr><th>Problem</th><th>T (task)</th><th>P (performance measure)</th><th>E (experience)</th></tr>
      <tr><td>🥭 Murugan's mango app</td><td>label a mango Ripe / Unripe</td><td>% of mangoes labelled correctly</td><td>mangoes Murugan has already labelled</td></tr>
      <tr><td>📧 Spam filter</td><td>mark an email spam / not spam</td><td>% of emails marked correctly</td><td>emails users have marked as spam or not</td></tr>
      <tr><td>🍅 Tomato price, Koyambedu market</td><td>predict tomorrow's price (₹ per kg)</td><td>average error in ₹</td><td>past days' prices with rain and arrivals</td></tr>
      <tr><td>♟️ Chess program</td><td>play chess</td><td>% of games won</td><td>games played against itself</td></tr></table>
    <div class="remember"><b>Three questions decide whether something is learning:</b> What is the job (T)? How do we score it (P)? Where do the examples come from (E)? Karthik's fixed rule scores the same whatever happens: no E, so <b>no learning</b>. The kNN app gets better as Murugan labels more mangoes: that is learning.</div>`,
    tb: `
    <div class="fbox"><b>Tom Mitchell (Machine Learning, 1997), simple-aa:</b> oru program experience <b>E</b>-la irundhu, task <b>T</b>, performance measure <b>P</b>-ku <b>kathukkudhu</b> nu sollalaam, T-la adhoda performance (P-aal measure panna) <b>E koodak kooda better aanaa</b>.</div>
    <table class="t"><tr><th>Problem</th><th>T (task)</th><th>P (performance measure)</th><th>E (experience)</th></tr>
      <tr><td>🥭 Murugan mango app</td><td>mango-ku Ripe / Unripe label podradhu</td><td>sariyaa label aana mangoes %</td><td>Murugan already label panna mangoes</td></tr>
      <tr><td>📧 Spam filter</td><td>email-a spam / spam illa nu mark</td><td>sariyaa mark aana emails %</td><td>users spam / illa nu mark panna emails</td></tr>
      <tr><td>🍅 Tomato price, Koyambedu market</td><td>naalaiya price predict (₹ per kg)</td><td>₹-la average error</td><td>pazhaya naatkal prices, mazhai, arrivals-oda</td></tr>
      <tr><td>♟️ Chess program</td><td>chess vilaiyaaduradhu</td><td>jeyicha games %</td><td>thannoda thaane vilaiyaadina games</td></tr></table>
    <div class="remember"><b>Moonu questions-la learning-aa illaiyaa nu theriyum:</b> Vela enna (T)? Adha epdi score pannurom (P)? Examples enga irundhu varudhu (E)? Karthik-oda fixed rule enna nadandhaalum ore score: E illa, so <b>learning illa</b>. Murugan innum mangoes-ku label poda poda kNN app better aagudhu: adhu dhaan learning.</div>`,
    help: { say: 'Mitchell\'s definition turns "learning" into three things you can name for any problem: the task, the score, and the examples. If the score improves as examples are added, the program learns.',
      words: [['T (task)', L2s('what the program must do', 'program enna pannanum')], ['P (performance measure)', L2s('how we score it (accuracy, error, % won)', 'adha epdi score pannurom (accuracy, error, jeyicha %)')], ['E (experience)', L2s('the examples it learns from', 'adhu kathukkura examples')]],
      steps: [['Mango app, T.', R`T = \text{label each mango Ripe or Unripe}`], ['Mango app, P: say 46 of the 50 mangoes sorted today were right.', R`P = 46/50 = 0.92 = 92\%`], ['Mango app, E.', R`E = \text{the mangoes Murugan labelled}`], ['Regression example: P is an error in units, not a %.', R`P = \text{average } |\text{predicted} - \text{true}| \text{ in ₹}`]],
      answer: 'For any problem write the three lines T, P, E. Learning = P gets better as E grows.',
      tg: { say: 'Mitchell definition "learning"-a endha problem-kkum peru vekka mudiyura moonu vishayam aakkudhu: task, score, examples. Examples kooda kooda score better aanaa program kathukkudhu.',
        steps: ['Mango app, T.', 'Mango app, P: indru sort panna 50 mangoes-la 46 sari nu vechukkonga.', 'Mango app, E.', 'Regression example: P units-la oru error, % illa.'],
        answer: 'Endha problem-kkum T, P, E moonu lines ezhudhunga. Learning = E valara valara P better aagudhu.' } },
    check: { q: 'For a spam filter, which is the <b>experience E</b>?', opts: [['The % of emails marked correctly', 'Sariyaa mark aana emails %'], ['Emails that users have already marked as spam or not spam', 'Users already spam / illa nu mark panna emails'], ['Marking a new email as spam or not', 'Pudhu email-a spam / illa nu mark panradhu']], ans: 1,
      why: 'The % correct is P, marking an email is the task T, and the emails already marked by users are the experience E.', hint: 'E is what it learns from.',
      tg: { q: 'Spam filter-ku <b>experience E</b> edhu?', why: '% sari = P, email-a mark panradhu = task T, users already mark panna emails = experience E.', hint: 'E = adhu edhula irundhu kathukkudho adhu.' } } },

  { k: 'New word', t: 'Dataset, example, feature, label', b: `
    ${wordBox('Example, feature and label', 'An <b>example</b> is one mango (one row). A <b>feature</b> is one thing we measure about it (one column: colour, firmness). The <b>label</b> is the answer we want (Ripe / Unripe).', `Example ${T('i')} has the feature vector ${T(R`\mathbf{x}_i = (x_{i1}, x_{i2})`)} and the label ${T(R`y_i`)}. The dataset is ${T(R`D = \{(\mathbf{x}_1, y_1), \dots, (\mathbf{x}_n, y_n)\}`)}: ${T('X')} is an ${T(R`n \times d`)} table, ${T('y')} a list of ${T('n')} labels.`, 'scikit-learn always wants X (rows = examples, columns = features) and y (one label per row). Other names you will meet: example = instance = sample = record; feature = attribute = input variable; label = target = class = output.', { plain: '<b>Example</b> = oru mango (oru row). <b>Feature</b> = adhula naama measure pannura oru vishayam (oru column: colour, firmness). <b>Label</b> = naama venum nu ninaikkura answer (Ripe / Unripe).', ml: 'scikit-learn eppovum X (rows = examples, columns = features), y (row-ku oru label) kekkum. Neenga paakka pora matha perugal: example = instance = sample = record; feature = attribute = input variable; label = target = class = output.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Watch the same table get its names: row, column, feature vector, label, and the new mango without a label.', 'Adhe table-ku perugal vara paarunga: row, column, feature vector, label, label illaadha pudhu mango.')}</p>
    <div class="anim" data-anim="dataset"></div>`,
    help: { say: 'The table is the dataset. Read it two ways: across a row you see one example (its feature vector and its label); down a column you see one feature for every example.',
      words: [['n', L2s('number of examples (rows)', 'examples ennikkai (rows)')], ['d', L2s('number of features (columns used as input)', 'features ennikkai (input-aa use aagura columns)')], ['ID column', L2s('a name or number for a row (Mango A, roll number): not a feature', 'oru row-ku peru illa number (Mango A, roll number): feature illa')]],
      symbols: [[T(R`\mathbf{x}_i`), L2s('feature vector of example i', 'example i-oda feature vector'), '(4, 6) for C'], [T(R`y_i`), L2s('label of example i', 'example i-oda label'), 'Unripe for C'], [T('X'), L2s('all feature vectors as a table', 'ella feature vectors-um oru table-aa'), '8 × 2'], [T('y'), L2s('all labels as a list', 'ella labels-um oru list-aa'), '8 labels']],
      steps: [['Count rows and feature columns.', R`n = 8,\quad d = 2`], ['Row C read across.', R`\mathbf{x}_C = (4, 6),\quad y_C = \text{Unripe}`], ['Column Colour read down.', R`(2, 3, 4, 6, 7, 8, 3, 9)`], ['Label counts.', R`4\ \text{Ripe},\ 4\ \text{Unripe}`], ['Shapes for scikit-learn.', R`X: (8, 2),\quad y: (8,)`]],
      answer: 'X is 8 × 2 (colour, firmness), y has 8 labels (4 Ripe, 4 Unripe); C = ((4, 6), Unripe).',
      tg: { say: 'Table = dataset. Rendu vidhamaa padinga: row-la kurukkaa oru example (adhoda feature vector, label); column-la keezha ella examples-kkum oru feature.',
        steps: ['Rows-um feature columns-um ennunga.', 'C row-a kurukkaa padinga.', 'Colour column-a keezha padinga.', 'Label counts.', 'scikit-learn-ku shapes.'],
        answer: 'X 8 × 2 (colour, firmness), y-la 8 labels (4 Ripe, 4 Unripe); C = ((4, 6), Unripe).' } },
    check: { q: 'Murugan\'s table has the columns Mango (the names A–H), Colour, Firmness and Label. How many <b>features</b> does the model use?', opts: ['2', '4', '8'], ans: 0,
      why: 'Colour and firmness. The name is only an ID (it says nothing about ripeness) and the label is the answer, not an input.', hint: 'Remove the ID column and the answer column.',
      tg: { q: 'Murugan table-la Mango (A–H names), Colour, Firmness, Label columns irukku. Model evlo <b>features</b> use pannum?', why: 'Colour, firmness. Name verum ID (ripeness pathi onnum sollaadhu), label answer, input illa.', hint: 'ID column-ayum answer column-ayum remove pannunga.' } } },

  { k: 'New word', t: 'Model, training and prediction', b: `
    ${wordBox('Model (hypothesis)', 'The rule the computer ends up with. Give it a new mango and it gives back an answer. <b>Training</b> builds the model from labelled examples; <b>prediction</b> uses it on new ones.', `A function ${T(R`h: \mathbf{x} \mapsto \hat{y}`)} picked from a set of possible functions ${T('H')} (the <b>hypothesis space</b>) so that ${T(R`h(\mathbf{x}_i) \approx y_i`)} on the training examples. ${T(R`\hat{y}`)} ("y-hat") is the <b>predicted</b> label; ${T('y')} is the <b>true</b> label.`, 'A decision tree, a list of IF–THEN rules, a table of Naive Bayes probabilities, a neural network with its weights: all are models. In kNN the model is simply the stored table plus the rule "vote of the k nearest".', { plain: 'Computer kadaisiya vechukkura rule. Pudhu mango kudutha answer tharum. <b>Training</b> labelled examples-la irundhu model-a kattum; <b>prediction</b> adha pudhu mangoes-la use pannum.', ml: 'Decision tree, IF–THEN rules list, Naive Bayes probabilities table, weights-oda neural network: ellame models. kNN-la model = store panna table + "k nearest-oda vote" rule.' })}
    <table class="t"><tr><th>Word</th><th>Mango example</th><th>scikit-learn</th></tr>
      <tr><td>Training (learning, fitting)</td><td>look at the 8 labelled mangoes</td><td><code>model.fit(X, y)</code></td></tr>
      <tr><td>Prediction (inference)</td><td>the new mango (5, 5) → Ripe</td><td><code>model.predict([[5, 5]])</code></td></tr>
      <tr><td>Labelled data</td><td>the 8 mangoes with Ripe / Unripe</td><td><code>X</code> and <code>y</code></td></tr>
      <tr><td>Unlabelled data</td><td>today's 500 unsorted mangoes</td><td>only <code>X</code></td></tr>
      <tr><td>Parameter</td><td>learnt from the data (the questions of a tree, the weights of a network)</td><td>set by <code>fit</code></td></tr>
      <tr><td>Hyperparameter</td><td>chosen by us before training: k in kNN</td><td><code>KNeighborsClassifier(n_neighbors=3)</code></td></tr></table>
    <div class="remember"><b>kNN is a lazy learner</b> (instance-based): training = just storing the 8 rows; all the work (distances, sorting, voting) happens at prediction time. A decision tree (Unit I) is an <b>eager</b> learner: it builds its questions during training, so predicting later is quick.</div>`,
    tb: `
    ${wordBox('Model (hypothesis)', 'The rule the computer ends up with. Give it a new mango and it gives back an answer. <b>Training</b> builds the model from labelled examples; <b>prediction</b> uses it on new ones.', `${T(R`h: \mathbf{x} \mapsto \hat{y}`)} nu oru function, possible functions set ${T('H')}-la (<b>hypothesis space</b>) irundhu edukkapadudhu, training examples-la ${T(R`h(\mathbf{x}_i) \approx y_i`)} aagura maadhiri. ${T(R`\hat{y}`)} ("y-hat") = <b>predict panna</b> label; ${T('y')} = <b>unmaiyaana</b> label.`, 'A decision tree, a list of IF–THEN rules, a table of Naive Bayes probabilities, a neural network with its weights: all are models. In kNN the model is simply the stored table plus the rule "vote of the k nearest".', { plain: 'Computer kadaisiya vechukkura rule. Pudhu mango kudutha answer tharum. <b>Training</b> labelled examples-la irundhu model-a kattum; <b>prediction</b> adha pudhu mangoes-la use pannum.', ml: 'Decision tree, IF–THEN rules list, Naive Bayes probabilities table, weights-oda neural network: ellame models. kNN-la model = store panna table + "k nearest-oda vote" rule.' })}
    <table class="t"><tr><th>Word</th><th>Mango example</th><th>scikit-learn</th></tr>
      <tr><td>Training (learning, fitting)</td><td>label aana 8 mangoes-a paakkuradhu</td><td><code>model.fit(X, y)</code></td></tr>
      <tr><td>Prediction (inference)</td><td>pudhu mango (5, 5) → Ripe</td><td><code>model.predict([[5, 5]])</code></td></tr>
      <tr><td>Labelled data</td><td>Ripe / Unripe irukura 8 mangoes</td><td><code>X</code>, <code>y</code></td></tr>
      <tr><td>Unlabelled data</td><td>indru sort aagaadha 500 mangoes</td><td><code>X</code> mattum</td></tr>
      <tr><td>Parameter</td><td>data-la irundhu kathukkuradhu (tree questions, network weights)</td><td><code>fit</code> set pannum</td></tr>
      <tr><td>Hyperparameter</td><td>training-ku munnaadi naama choose pannuradhu: kNN-la k</td><td><code>KNeighborsClassifier(n_neighbors=3)</code></td></tr></table>
    <div class="remember"><b>kNN oru lazy learner</b> (instance-based): training = 8 rows-a store pannuradhu mattum; ella velaiyum (distances, sorting, voting) prediction neraththula nadakkum. Decision tree (Unit I) oru <b>eager</b> learner: training-layae questions-a kattidum, so appuram predict panradhu vegam.</div>`,
    help: { say: 'The model is the learnt function h. Training (fit) chooses h using labelled data; prediction (predict) applies h to new feature vectors and returns ŷ. Settings like k are chosen by us and are called hyperparameters.',
      words: [['ŷ (y-hat)', L2s('the model\'s answer for an example', 'oru example-ku model-oda answer')], ['y', L2s('the true answer', 'unmaiyaana answer')], ['Hypothesis space H', L2s('all the models the method is allowed to pick from', 'method edukka mudiyura ella models-um')], ['Lazy learner', L2s('does its work at prediction time (kNN)', 'prediction neraththula vela seiyyum (kNN)')]],
      steps: [['Training data: 8 labelled pairs.', R`D = \{((2,8), \text{U}), \dots, ((9,2), \text{R})\}`], ['kNN training: store D, choose k = 3 (a hyperparameter).', R`h = (D,\ k = 3)`], ['Prediction for q = (5, 5).', R`\hat{y} = h(5, 5) = \text{Ripe}`], ['If Murugan later says this mango was really ripe, the prediction was right.', R`\hat{y} = y \Rightarrow \text{correct}`]],
      answer: 'fit stores D (kNN) or builds the rule (other models); predict returns ŷ; k is a hyperparameter we choose.',
      tg: { say: 'Model = kathukitta function h. Training (fit) labelled data vechu h-a choose pannum; prediction (predict) pudhu feature vectors-la h-a apply panni ŷ tharum. k maadhiri settings naama choose pannuradhu, avai hyperparameters.',
        steps: ['Training data: 8 labelled pairs.', 'kNN training: D-a store, k = 3 choose (hyperparameter).', 'q = (5, 5)-ku prediction.', 'Appuram Murugan indha mango unmaiyaave ripe nu sonnaa, prediction sari.'],
        answer: 'fit D-a store pannum (kNN) illa rule kattum (matha models); predict ŷ tharum; k naama choose pannura hyperparameter.' } },
    check: { q: '<code>model.predict([[5, 5]])</code> gives Ripe. In the notation, this answer is…', opts: [['y, the true label', 'y, unmaiyaana label'], ['ŷ, the predicted label', 'ŷ, predict panna label'], ['x, the feature vector', 'x, feature vector']], ans: 1,
      why: 'A model\'s output is ŷ ("y-hat"). y is the true label, which we know only for training (and test) examples. (5, 5) itself is x.', hint: 'The hat ^ means "estimated by the model".',
      tg: { q: '<code>model.predict([[5, 5]])</code> Ripe kudukkudhu. Notation-la indha answer…', why: 'Model output = ŷ ("y-hat"). y = unmaiyaana label, training (test) examples-ku mattum theriyum. (5, 5) dhaan x.', hint: 'Thoppi ^ = "model estimate panninadhu".' } } },

  { k: 'Theory', t: 'Three kinds of learning: supervised, unsupervised, reinforcement', b: `
    <table class="t"><tr><th>Kind</th><th>Data it gets</th><th>Goal</th><th>Examples</th></tr>
      <tr><td><b>Supervised</b></td><td>labelled pairs (x, y)</td><td>learn x → y, then predict y for new x</td><td>Ripe / Unripe (<b>classification</b>); sweetness in °Brix, tomato price (<b>regression</b>)</td></tr>
      <tr><td><b>Unsupervised</b></td><td>only x, no labels</td><td>find groups or patterns hidden in the data</td><td>group a supermarket's customers into types (<b>clustering</b>); "bread → butter" from shop bills (<b>association rules</b>, Unit II)</td></tr>
      <tr><td><b>Reinforcement</b></td><td>no fixed answers: actions and rewards</td><td>learn which action earns the most reward over time</td><td>a program that learns Ludo or chess by winning and losing; a robot learning to walk; traffic-signal timing</td></tr></table>
    <p><b>Reinforcement learning in one paragraph.</b> An <b>agent</b> (the program) is in a <b>state</b> (the board), takes an <b>action</b> (a move), and the <b>environment</b> answers with a <b>reward</b> (+1 for a win, −1 for a loss, often much later). Nobody says which move was right; the agent tries, keeps what earned reward, and slowly learns a <b>policy</b> (which action to take in each state). This course does not cover it further.</p>
    <div class="remember"><b>The quick test:</b> Is there an answer column? Yes → supervised. No answer column, we want structure → unsupervised. The answer comes only as a reward after acting → reinforcement. Most of this course (and most ML in industry) is supervised.</div>`,
    tb: `
    <table class="t"><tr><th>Vagai</th><th>Kidaikkura data</th><th>Goal</th><th>Examples</th></tr>
      <tr><td><b>Supervised</b></td><td>labelled pairs (x, y)</td><td>x → y kathukittu, pudhu x-ku y predict</td><td>Ripe / Unripe (<b>classification</b>); °Brix sweetness, tomato price (<b>regression</b>)</td></tr>
      <tr><td><b>Unsupervised</b></td><td>x mattum, labels illa</td><td>data-la olinjirukura groups, patterns kandupidikka</td><td>supermarket customers-a types-aa group pannuradhu (<b>clustering</b>); kadai bills-la "bread → butter" (<b>association rules</b>, Unit II)</td></tr>
      <tr><td><b>Reinforcement</b></td><td>fixed answers illa: actions, rewards</td><td>neram pogap poga adhiga reward tharra action-a kathukka</td><td>jeyichu thothu Ludo illa chess kathukkura program; nadakka kathukkura robot; traffic-signal timing</td></tr></table>
    <p><b>Reinforcement learning oru paragraph-la.</b> Oru <b>agent</b> (program) oru <b>state</b>-la (board) irukkum, oru <b>action</b> (move) edukkum, <b>environment</b> oru <b>reward</b> tharum (jeyichaa +1, thothaa −1, adikkadi romba late-aa). Endha move sari nu yaarum solla maattaanga; agent try panni, reward kudutthadha vechukkittu, mella oru <b>policy</b> (ovvoru state-layum endha action) kathukkum. Indha course-la idha innum aazhamaa paakka maattom.</p>
    <div class="remember"><b>Quick test:</b> Answer column irukka? Irukku → supervised. Answer column illa, structure venum → unsupervised. Action pannina appuram reward-aa mattum answer varudhu → reinforcement. Indha course-la perumbaalum (industry-la perumbaalaana ML-um) supervised.</div>`,
    help: { say: 'The kind of learning is decided by what the data gives: answers for every example (supervised), no answers at all (unsupervised), or only rewards after actions (reinforcement).',
      words: [['Clustering', L2s('putting similar examples into groups without labels', 'labels illaama similar examples-a groups-aa podradhu')], ['Association rules', L2s('"if A is bought, B is often bought too" patterns', '"A vaanginaa B-um adikkadi vaanguvaanga" patterns')], ['Agent, reward, policy', L2s('the learner, its score after acting, its strategy', 'kathukkuradhu, action-ku appuram score, adhoda strategy')]],
      steps: [['Mango ripeness with Murugan\'s labels.', R`\text{label column} \Rightarrow \text{supervised (classification)}`], ['Sweetness in °Brix with measured values.', R`\text{number label} \Rightarrow \text{supervised (regression)}`], ['Customer groups, no labels.', R`\text{no label} \Rightarrow \text{unsupervised (clustering)}`], ['Ludo program, +1 for a win.', R`\text{reward} \Rightarrow \text{reinforcement}`]],
      answer: 'Label column → supervised; no labels → unsupervised; rewards → reinforcement.',
      tg: { say: 'Data enna tharudhu adha vechu learning vagai mudivaagum: ovvoru example-kkum answer (supervised), answer-e illa (unsupervised), action-ku appuram reward mattum (reinforcement).',
        steps: ['Murugan labels-oda mango ripeness.', 'Measure panna °Brix sweetness.', 'Labels illaadha customer groups.', 'Ludo program, jeyichaa +1.'],
        answer: 'Label column → supervised; labels illa → unsupervised; rewards → reinforcement.' } },
    check: { q: 'A supermarket in Chennai has 2 lakh bills but <b>no labels</b>, and wants to find groups of similar customers. Which kind of learning?', opts: [['Supervised (classification)', 'Supervised (classification)'], ['Unsupervised (clustering)', 'Unsupervised (clustering)'], ['Reinforcement', 'Reinforcement']], ans: 1,
      why: 'There is no answer column, and the goal is to discover groups: unsupervised learning, clustering.', hint: 'Is there an answer column?',
      tg: { q: 'Chennai supermarket-kitta 2 lakh bills irukku, aana <b>labels illa</b>; similar customers groups kandupidikkanum. Endha vagai learning?', why: 'Answer column illa, groups kandupidikkanum: unsupervised learning, clustering.', hint: 'Answer column irukka?' } } },

  { k: 'Theory', t: 'Classification or regression? Look at the target column', b: `
    <div class="fbox">Look at the <b>target column</b>. Is each answer a <b>name from a fixed list</b> (Ripe / Unripe, spam / not spam, rice / groundnut / cotton)? → <b>classification</b>. Is each answer a <b>number where size and difference matter</b> (₹ price, kg, °Brix, marks)? → <b>regression</b>.</div>
    <table class="t"><tr><th>Target column (sample values)</th><th>Type</th><th>Why</th></tr>
      <tr><td>Ripe, Unripe, Ripe, …</td><td><b>classification</b> (binary)</td><td>2 classes</td></tr>
      <tr><td>Rice, Groundnut, Cotton, …</td><td><b>classification</b> (multi-class)</td><td>3 classes</td></tr>
      <tr><td>15.0, 12.5, 18.0 (°Brix)</td><td><b>regression</b></td><td>14 is between 12.5 and 15: in-between values make sense</td></tr>
      <tr><td>₹ 2350, ₹ 4100, ₹ 3725</td><td><b>regression</b></td><td>an error of ₹ 50 is smaller than an error of ₹ 500</td></tr>
      <tr><td>digit 0–9 read from a handwriting photo</td><td><b>classification</b></td><td>"7" is a name of a shape, not 7 units of something</td></tr>
      <tr><td>pincode 600001, 641001, 625001</td><td><b>classification</b></td><td>an ID: the average of two pincodes is no real place</td></tr>
      <tr><td>Pass / Fail &nbsp;·&nbsp; marks out of 100</td><td>classification · regression</td><td>same student, two different targets</td></tr></table>
    <div class="remember"><b>The "half-way" test:</b> does an answer half-way between two answers make sense? Between ₹ 2000 and ₹ 3000 → ₹ 2500: yes, regression. Between Rice and Cotton → nothing: classification. kNN can do both: <b>vote</b> for classification, <b>average</b> for regression. Mango (5, 5): the vote of its 3 nearest says Ripe; the average sweetness of the same 3 is (12 + 16 + 17) / 3 = <b>15.0 °Brix</b>.</div>`,
    tb: `
    <div class="fbox"><b>Target column</b>-a paarunga. Ovvoru answer-um <b>fixed list-la oru peru</b>-aa (Ripe / Unripe, spam / spam illa, rice / groundnut / cotton)? → <b>classification</b>. Ovvoru answer-um <b>size-um difference-um mukkiyamaana number</b>-aa (₹ price, kg, °Brix, marks)? → <b>regression</b>.</div>
    <table class="t"><tr><th>Target column (sample values)</th><th>Vagai</th><th>Yen</th></tr>
      <tr><td>Ripe, Unripe, Ripe, …</td><td><b>classification</b> (binary)</td><td>2 classes</td></tr>
      <tr><td>Rice, Groundnut, Cotton, …</td><td><b>classification</b> (multi-class)</td><td>3 classes</td></tr>
      <tr><td>15.0, 12.5, 18.0 (°Brix)</td><td><b>regression</b></td><td>14, 12.5-kkum 15-kkum naduvula: naduvula values-ku artham irukku</td></tr>
      <tr><td>₹ 2350, ₹ 4100, ₹ 3725</td><td><b>regression</b></td><td>₹ 50 error ₹ 500 error-a vida chinnadhu</td></tr>
      <tr><td>handwriting photo-la irundhu digit 0–9</td><td><b>classification</b></td><td>"7" oru shape-oda peru, 7 units illa</td></tr>
      <tr><td>pincode 600001, 641001, 625001</td><td><b>classification</b></td><td>oru ID: rendu pincodes average oru unmaiyaana idam illa</td></tr>
      <tr><td>Pass / Fail &nbsp;·&nbsp; 100-ku marks</td><td>classification · regression</td><td>ore student, rendu vera targets</td></tr></table>
    <div class="remember"><b>"Naduvula" test:</b> rendu answers-ku naduvula oru answer-ku artham irukka? ₹ 2000-kkum ₹ 3000-kkum naduvula → ₹ 2500: irukku, regression. Rice-kkum Cotton-kkum naduvula → onnum illa: classification. kNN rendum pannum: classification-ku <b>vote</b>, regression-ku <b>average</b>. Mango (5, 5): 3 nearest-oda vote Ripe solludhu; adhe 3-oda average sweetness (12 + 16 + 17) / 3 = <b>15.0 °Brix</b>.</div>`,
    help: { say: 'The type of the problem is read from the target column, not from the features. Categories (even when written with digits) mean classification; real quantities mean regression.',
      words: [['Binary classification', L2s('exactly 2 classes', 'sariyaa 2 classes')], ['Multi-class', L2s('3 or more classes', '3 illa adhukku mela classes')], ['Continuous target', L2s('a quantity that can take in-between values', 'naduvula values edukka mudiyura alavu')]],
      steps: [['Target Ripe / Unripe.', R`\{\text{Ripe}, \text{Unripe}\} \Rightarrow \text{classification}`], ['Target °Brix.', R`\mathbb{R} \Rightarrow \text{regression}`], ['kNN classification for (5, 5), k = 3.', R`\text{Unripe}, \text{Ripe}, \text{Ripe} \Rightarrow \text{Ripe}`], ['kNN regression for (5, 5), k = 3.', R`\tfrac{12 + 16 + 17}{3} = \tfrac{45}{3} = 15.0`]],
      answer: 'Category target → classification (vote); number target → regression (average). (5, 5): Ripe, 15.0 °Brix.',
      tg: { say: 'Problem vagai target column-la irundhu padikkapadudhu, features-la irundhu illa. Categories (digits-la ezhudhinaalum) = classification; unmaiyaana alavugal = regression.',
        steps: ['Target Ripe / Unripe.', 'Target °Brix.', '(5, 5)-ku kNN classification, k = 3.', '(5, 5)-ku kNN regression, k = 3.'],
        answer: 'Category target → classification (vote); number target → regression (average). (5, 5): Ripe, 15.0 °Brix.' } },
    check: { q: 'The target column is <b>Pincode</b> (600001, 641001, 625001). Classification or regression?', opts: [['Classification', 'Classification'], ['Regression', 'Regression'], ['Neither: pincodes cannot be predicted', 'Rendum illa: pincode predict panna mudiyaadhu']], ans: 0,
      why: 'A pincode is the name of an area written with digits. The average of 600001 and 641001 is not a real place, so it is a category.', hint: 'Apply the half-way test.',
      tg: { q: 'Target column <b>Pincode</b> (600001, 641001, 625001). Classification-aa regression-aa?', why: 'Pincode = digits-la ezhudhuna oru area-oda peru. 600001, 641001 average oru unmaiyaana idam illa, so adhu category.', hint: 'Naduvula test apply pannunga.' } } },

  { k: 'Theory', t: 'Where this course fits: the units as kinds of learning', b: `
    <table class="t"><tr><th>Unit · Topics</th><th>What you learn</th><th>Kind of learning</th><th>Task</th></tr>
      <tr><td>0 · Topics 8–10</td><td>ML basics and kNN (8), train / test / evaluate (9), linear and logistic regression (10)</td><td>supervised</td><td>classification and regression</td></tr>
      <tr><td>I · Topics 11–19</td><td>decision trees: entropy, ID3, C4.5, CART, pruning; hidden Markov model (19)</td><td>supervised (the HMM models sequences)</td><td>mostly classification</td></tr>
      <tr><td>II · Topics 20–22</td><td>rule induction, OneR, sequential covering: IF–THEN rules</td><td>supervised</td><td>classification</td></tr>
      <tr><td>II · Topics 23–25</td><td>association rules, Apriori, ECLAT ("bread → butter")</td><td><b>unsupervised</b></td><td>finding patterns, no label column</td></tr>
      <tr><td>III · Topics 26–34</td><td>Bayes' theorem, Naive Bayes; ensembles: bagging, random forest, AdaBoost, XGBoost, LightGBM, stacking</td><td>supervised</td><td>classification and regression</td></tr>
      <tr><td>IV · Topics 35–41</td><td>the artificial neuron, activations, perceptron, Hebbian and delta rules</td><td>supervised (Hebbian learning needs no labels)</td><td>mostly classification</td></tr>
      <tr><td>V · Topics 42–48</td><td>multi-layer networks, backpropagation, error metrics, generalisation</td><td>supervised</td><td>classification and regression</td></tr></table>
    <div class="remember"><b>One idea runs through every unit:</b> a model learns from training examples and must work on <b>new</b> examples. kNN (this topic) is the simplest such model: it is easy to compute by hand, so you can see every number. The later models learn more compact rules (a tree, a probability table, a weight vector), but they are judged the same way (Topic 9).</div>`,
    tb: `
    <table class="t"><tr><th>Unit · Topics</th><th>Enna kathukkureenga</th><th>Learning vagai</th><th>Task</th></tr>
      <tr><td>0 · Topics 8–10</td><td>ML basics, kNN (8), train / test / evaluate (9), linear, logistic regression (10)</td><td>supervised</td><td>classification, regression</td></tr>
      <tr><td>I · Topics 11–19</td><td>decision trees: entropy, ID3, C4.5, CART, pruning; hidden Markov model (19)</td><td>supervised (HMM sequences-a model pannum)</td><td>perumbaalum classification</td></tr>
      <tr><td>II · Topics 20–22</td><td>rule induction, OneR, sequential covering: IF–THEN rules</td><td>supervised</td><td>classification</td></tr>
      <tr><td>II · Topics 23–25</td><td>association rules, Apriori, ECLAT ("bread → butter")</td><td><b>unsupervised</b></td><td>patterns kandupidikkuradhu, label column illa</td></tr>
      <tr><td>III · Topics 26–34</td><td>Bayes' theorem, Naive Bayes; ensembles: bagging, random forest, AdaBoost, XGBoost, LightGBM, stacking</td><td>supervised</td><td>classification, regression</td></tr>
      <tr><td>IV · Topics 35–41</td><td>artificial neuron, activations, perceptron, Hebbian, delta rules</td><td>supervised (Hebbian learning-ku labels venaam)</td><td>perumbaalum classification</td></tr>
      <tr><td>V · Topics 42–48</td><td>multi-layer networks, backpropagation, error metrics, generalisation</td><td>supervised</td><td>classification, regression</td></tr></table>
    <div class="remember"><b>Ella unit-layum oru idea odudhu:</b> model training examples-la irundhu kathukkum, aana <b>pudhu</b> examples-la work aaganum. kNN (indha topic) dhaan simplest model: kaila easy-aa calculate pannalaam, so ovvoru number-um theriyum. Adutha models innum compact-aana rules kathukkum (tree, probability table, weight vector), aana avangalaiyum ore vidhamaa dhaan judge pannuvom (Topic 9).</div>`,
    help: { say: 'Read the course as a list of model families. Almost all are supervised; only the association-rule topics of Unit II are unsupervised.',
      words: [['Model family', L2s('a type of model: trees, rules, Bayes, ensembles, networks', 'model vagai: trees, rules, Bayes, ensembles, networks')], ['Ensemble', L2s('many models voting together (Unit III)', 'pala models serndhu vote podradhu (Unit III)')]],
      steps: [['Topics in Unit 0 after this one.', R`9:\ \text{evaluate},\quad 10:\ \text{regression}`], ['Unit I is supervised classification with trees.', R`\text{Topics } 11\text{–}19`], ['Unit II splits in two: rules (supervised) and association (unsupervised).', R`20\text{–}22 \mid 23\text{–}25`], ['Units III, IV, V are supervised.', R`\text{Topics } 26\text{–}48`]],
      answer: 'Unsupervised: Topics 23–25 (association rules). Everything else in the course is supervised.',
      tg: { say: 'Course-a model families list-aa padinga. Kittatthatta ellame supervised; Unit II-la association-rule topics mattum unsupervised.',
        steps: ['Idhukku appuram Unit 0 topics.', 'Unit I = trees-oda supervised classification.', 'Unit II rendaa pirivudhu: rules (supervised), association (unsupervised).', 'Units III, IV, V supervised.'],
        answer: 'Unsupervised: Topics 23–25 (association rules). Course-la matha ellame supervised.' } },
    check: { q: 'Apriori (Topic 24) finds rules like "bread → butter" from shop bills that have <b>no label column</b>. Which kind of learning is it?', opts: [['Supervised', 'Supervised'], ['Unsupervised', 'Unsupervised'], ['Reinforcement', 'Reinforcement']], ans: 1,
      why: 'No answer column is given; Apriori discovers patterns in the bills by itself. That is unsupervised learning.', hint: 'Is there a column we are trying to predict?',
      tg: { q: 'Apriori (Topic 24) <b>label column illaadha</b> kadai bills-la "bread → butter" maadhiri rules kandupidikkum. Adhu endha vagai learning?', why: 'Answer column kudukkala; Apriori bills-la patterns-a thaane kandupidikkudhu. Adhu unsupervised learning.', hint: 'Predict panna try pannura column irukka?' } } },

  { k: 'The workflow', t: 'The steps of every ML project', b: `
    <table class="t"><tr><th>#</th><th>Step</th><th>Murugan's mango app</th><th>Where you learn it</th></tr>
      <tr><td>1</td><td><b>Ask a clear question</b></td><td>"Is this mango ripe?" (classification)</td><td>this topic</td></tr>
      <tr><td>2</td><td><b>Collect data</b></td><td>measure colour and firmness of many mangoes; Murugan labels them</td><td>Topic 7 (tables)</td></tr>
      <tr><td>3</td><td><b>Clean the data</b></td><td>fix missing values, typing mistakes, duplicate rows, wrong labels</td><td>Topic 7</td></tr>
      <tr><td>4</td><td><b>Choose features</b></td><td>keep colour and firmness; drop the mango ID; scale them</td><td>this topic (scaling)</td></tr>
      <tr><td>5</td><td><b>Choose a model</b></td><td>kNN now; a tree, Naive Bayes or a network later</td><td>Units I–V</td></tr>
      <tr><td>6</td><td><b>Train</b></td><td><code>model.fit(X_train, y_train)</code>: kNN just stores the rows</td><td>this topic</td></tr>
      <tr><td>7</td><td><b>Evaluate</b></td><td>test on labelled mangoes the model has <b>never seen</b>; count the correct ones</td><td><b>Topic 9</b></td></tr>
      <tr><td>8</td><td><b>Predict and use</b></td><td>sort tomorrow's 500 mangoes; check how it does; retrain with new labels</td><td>every unit</td></tr></table>
    <div class="remember"><b>A preview of Topic 9.</b> Murugan labels 24 mangoes. We keep <b>8 aside</b> (held-out), train on the other 16, and count how many of the 8 are sorted correctly: that share is the <b>accuracy</b>. With k = 5, all 8 are right (8/8 = 1.0); with k = 1 only 5 are right (5/8 = 0.625), even though k = 1 gets <b>all 16</b> training mangoes right, because each training mango is its own nearest neighbour. Testing on the training rows lies; Topic 9 covers train / test splits and the other metrics in depth.</div>`,
    tb: `
    <table class="t"><tr><th>#</th><th>Step</th><th>Murugan mango app</th><th>Enga kathukkureenga</th></tr>
      <tr><td>1</td><td><b>Theliva oru question kelunga</b></td><td>"Indha mango ripe-aa?" (classification)</td><td>indha topic</td></tr>
      <tr><td>2</td><td><b>Data collect pannunga</b></td><td>niraiya mangoes-oda colour, firmness measure; Murugan label podraaru</td><td>Topic 7 (tables)</td></tr>
      <tr><td>3</td><td><b>Data-va clean pannunga</b></td><td>missing values, typing mistakes, duplicate rows, thappaana labels sari pannunga</td><td>Topic 7</td></tr>
      <tr><td>4</td><td><b>Features choose pannunga</b></td><td>colour, firmness vechukkonga; mango ID-a edunga; scale pannunga</td><td>indha topic (scaling)</td></tr>
      <tr><td>5</td><td><b>Model choose pannunga</b></td><td>ippo kNN; appuram tree, Naive Bayes, network</td><td>Units I–V</td></tr>
      <tr><td>6</td><td><b>Train</b></td><td><code>model.fit(X_train, y_train)</code>: kNN rows-a store mattum pannum</td><td>indha topic</td></tr>
      <tr><td>7</td><td><b>Evaluate</b></td><td>model <b>paakkave paakkaadha</b> labelled mangoes-la test; sari aanadha ennunga</td><td><b>Topic 9</b></td></tr>
      <tr><td>8</td><td><b>Predict panni use pannunga</b></td><td>naalaiya 500 mangoes sort; epdi pogudhu nu check; pudhu labels-oda thirumba train</td><td>ella unit-um</td></tr></table>
    <div class="remember"><b>Topic 9-oda preview.</b> Murugan 24 mangoes-ku label podraaru. <b>8-a thaniya</b> (held-out) vechu, meedhi 16-la train panni, 8-la evlo sariyaa sort aachu nu ennrom: andha share dhaan <b>accuracy</b>. k = 5-la 8-um sari (8/8 = 1.0); k = 1-la 5 dhaan sari (5/8 = 0.625), aanaa k = 1 <b>ella 16</b> training mangoes-um sariyaa sollum, yenna ovvoru training mango-vum adhukku thaane nearest neighbour. Training rows-la test panradhu poi sollum; train / test splits, matha metrics ellam Topic 9 aazhamaa paakkum.</div>`,
    help: { say: 'Every ML project goes through the same loop: a question, data, cleaning, features, a model, training, evaluation on unseen data, and use. Evaluation must use examples the model did not train on.',
      words: [['Held-out (test) set', L2s('labelled examples kept aside, never used for training', 'training-ku use pannaama thaniya vechirukura labelled examples')], ['Accuracy', L2s('correct predictions ÷ all predictions', 'sariyaana predictions ÷ ella predictions')], ['Retrain', L2s('train again when new labelled data arrives', 'pudhu labelled data vandhaa thirumba train')]],
      formula: [[R`\text{accuracy} = \frac{\text{correct predictions}}{\text{all predictions}}`, L2s('the simplest score (Topic 9 gives more)', 'simplest score (Topic 9 innum tharum)')]],
      steps: [['Split 24 labelled mangoes.', R`16 \text{ train} + 8 \text{ held-out}`], ['k = 5 on the 8 held-out mangoes.', R`8/8 = 1.0`], ['k = 1 on the 8 held-out mangoes.', R`5/8 = 0.625`], ['k = 1 on its own 16 training mangoes.', R`16/16 = 1.0 \text{ (misleading)}`]],
      answer: 'Evaluate on held-out data: k = 5 → 1.0, k = 1 → 0.625 (though 1.0 on its training data).',
      tg: { say: 'Ovvoru ML project-um ore suzhal-la pogum: question, data, cleaning, features, model, training, paakkaadha data-la evaluation, use. Evaluation-ku model train aagaadha examples dhaan use pannanum.',
        steps: ['24 labelled mangoes-a piringa.', '8 held-out mangoes-la k = 5.', '8 held-out mangoes-la k = 1.', 'Adhoda sondha 16 training mangoes-la k = 1.'],
        answer: 'Held-out data-la evaluate: k = 5 → 1.0, k = 1 → 0.625 (training data-la 1.0 irundhaalum).' } },
    check: { q: 'Why must we test on mangoes the model did <b>not</b> train on?', opts: [['To make the model faster', 'Model-a vegamaakka'], ['Because a model can memorise its training examples; we want to know how it does on new ones', 'Model training examples-a manappaadam pannalaam; pudhu mangoes-la epdi nu theriyanum'], ['Testing is not needed for kNN', 'kNN-ku testing venaam']], ans: 1,
      why: 'kNN with k = 1 scores 16/16 on its training mangoes (each is its own nearest neighbour) but only 5/8 on new ones. Only unseen data shows real performance.', hint: 'What does k = 1 score on its own training rows?',
      tg: { q: 'Model train aagaadha mangoes-la yen test pannanum?', why: 'k = 1 kNN adhoda training mangoes-la 16/16 (ovvonnum adhukku thaane nearest neighbour), aana pudhusa 5/8 dhaan. Paakkaadha data mattum dhaan unmaiyaana performance kaattum.', hint: 'k = 1 adhoda sondha training rows-la enna score?' } } },

  { k: 'New word', t: 'k-nearest neighbours: ask the most similar examples', b: `
    ${wordBox('k-nearest neighbours (kNN)', 'To label a new mango, find the <b>k</b> labelled mangoes that are most similar to it (the smallest distance) and let them <b>vote</b>. For a number (sweetness), take their <b>average</b>. "Tell me who your neighbours are, and I will tell you who you are."', `Distance ${T(R`d(\mathbf{x}_i, \mathbf{q}) = \sqrt{\sum_j (x_{ij} - q_j)^2}`)} (Topic 3). ${T(R`N_k(\mathbf{q})`)} = the ${T('k')} rows with the smallest ${T('d')}. Classification: ${T(R`\hat{y}`)} = the most common label in ${T(R`N_k`)}. Regression: ${T(R`\hat{y} = \frac{1}{k}\sum_{i \in N_k} y_i`)}.`, 'A lazy, instance-based learner: no rule is built at training time. Used for "customers like you also bought", simple image search, filling missing values (KNNImputer), and as a baseline to beat.', { plain: 'Pudhu mango-ku label poda, adhukku romba similar-aa (kammi distance) irukura <b>k</b> labelled mangoes-a kandupidichu avangala <b>vote</b> poda vidunga. Number-na (sweetness), avanga <b>average</b> edunga. "Un pakkathu veettukaaran yaaru nu sollu, nee yaaru nu solren."', ml: 'Lazy, instance-based learner: training neraththula endha rule-um kattaadhu. "Ungala maadhiri customers idhaiyum vaanginaanga", simple image search, missing values fill (KNNImputer), beat panna vendiya baseline — ellathukkum use aagum.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('The new mango q = (5, 5) is the purple dot. Watch the 8 distances being computed one by one, then the sort, the 3 nearest inside the circle, the vote and the average.', 'Pudhu mango q = (5, 5) purple dot. 8 distances oru oru-aa kandupidikkaradhaiyum, appuram sort, circle-kulla 3 nearest, vote, average-um paarunga.')}</p>
    <div class="anim" data-anim="knn"></div>`,
    derive: { title: 'The kNN algorithm, step by step',
      steps: [['<b>Training:</b> store the labelled dataset and choose k (a hyperparameter).', R`D = \{(\mathbf{x}_i, y_i)\}_{i=1}^{n},\quad k = 3`],
        ['<b>Step 1:</b> for the new example q, compute the distance to every training row.', R`d_i = \sqrt{(x_{i1} - q_1)^2 + (x_{i2} - q_2)^2},\quad i = 1, \dots, n`],
        ['<b>Step 2:</b> sort the rows by distance, nearest first.', R`d_{(1)} \le d_{(2)} \le \dots \le d_{(n)}`],
        ['<b>Step 3:</b> keep the first k rows: the neighbourhood.', R`N_k(\mathbf{q}) = \{(1), (2), \dots, (k)\}`],
        ['<b>Step 4a (classification):</b> count the labels in the neighbourhood; the biggest count wins.', R`\hat{y} = \arg\max_c \sum_{i \in N_k} \mathbb{1}[y_i = c]`],
        ['<b>Step 4b (regression):</b> average the numbers in the neighbourhood.', R`\hat{y} = \tfrac{1}{k}\sum_{i \in N_k} y_i`],
        ['<b>Ties:</b> with two classes use an odd k; otherwise give the tie to the class of the nearest neighbour among the tied classes.', R`k \in \{1, 3, 5, \dots\}`],
        ['<b>Cost:</b> one prediction needs n distances of d features each, so it is slow on big data.', R`O(n \cdot d) \text{ per prediction}`]],
      tg: { title: 'kNN algorithm, step by step', steps: [
        '<b>Training:</b> labelled dataset-a store panni k-a choose pannunga (hyperparameter).',
        '<b>Step 1:</b> pudhu example q-ku ovvoru training row-kkum distance kandupidinga.',
        '<b>Step 2:</b> rows-a distance-aal sort pannunga, nearest modhalla.',
        '<b>Step 3:</b> first k rows-a vechukkonga: neighbourhood.',
        '<b>Step 4a (classification):</b> neighbourhood-la labels-a ennunga; periya count jeyikkum.',
        '<b>Step 4b (regression):</b> neighbourhood-la numbers-a average pannunga.',
        '<b>Ties:</b> rendu classes-na odd k use pannunga; illaatti tie aana classes-la nearest neighbour-oda class-ku kudunga.',
        '<b>Cost:</b> oru prediction-ku n distances, ovvonnulayum d features, so periya data-la mella aagum.'] } },
    help: { say: 'kNN predicts by similarity: compute the distance from the new point to every labelled point, keep the k closest, and vote (or average). There is no training step beyond storing the data.',
      words: [['Neighbour', L2s('a training example close to the new one', 'pudhu example-ku pakkathula irukura training example')], ['k', L2s('how many neighbours vote', 'evlo neighbours vote podraanga')], ['Majority vote', L2s('the label that appears most often wins', 'adhigama vara label jeyikkum')]],
      formula: [[R`d(\mathbf{x}, \mathbf{q}) = \sqrt{\sum_{j=1}^{d}(x_j - q_j)^2}`, L2s('Euclidean distance', 'Euclidean distance')]],
      symbols: [[T(R`\mathbf{q}`), L2s('the new example', 'pudhu example'), '(5, 5)'], [T('k'), L2s('number of neighbours', 'neighbours ennikkai'), '3'], [T(R`N_k(\mathbf{q})`), L2s('the k nearest rows', 'k nearest rows'), 'C, E, D'], [T(R`\hat{y}`), L2s('the prediction', 'prediction'), 'Ripe']],
      steps: [['Distance to C = (4, 6).', R`\sqrt{(4-5)^2 + (6-5)^2} = \sqrt{2} = 1.414`], ['Distance to E = (7, 5).', R`\sqrt{4 + 0} = 2`], ['Distance to D = (6, 3).', R`\sqrt{1 + 4} = \sqrt{5} = 2.236`], ['Next nearest: B = (3, 7).', R`\sqrt{4 + 4} = 2.828`], ['Vote of the 3 nearest.', R`\text{Unripe } 1,\ \text{Ripe } 2 \Rightarrow \text{Ripe}`], ['Average sweetness of the 3 nearest.', R`(12 + 16 + 17)/3 = 15.0`]],
      answer: 'k = 3: neighbours C, E, D → Ripe (2 to 1); predicted sweetness 15.0 °Brix.',
      tg: { say: 'kNN similarity vechu predict pannum: pudhu point-la irundhu ovvoru labelled point-kkum distance kandupidichu, k pakkathula irukuradha vechukkittu, vote (illa average) pannum. Data-va store panradhu thavira vera training step illa.',
        steps: ['C = (4, 6)-ku distance.', 'E = (7, 5)-ku distance.', 'D = (6, 3)-ku distance.', 'Adutha nearest: B = (3, 7).', '3 nearest-oda vote.', '3 nearest-oda average sweetness.'],
        answer: 'k = 3: neighbours C, E, D → Ripe (2-ku 1); predict panna sweetness 15.0 °Brix.' } },
    check: { q: 'What is the distance from q = (5, 5) to E = (7, 5)?', opts: ['2', '4', '12'], ans: 0,
      why: '√((7 − 5)² + (5 − 5)²) = √(4 + 0) = √4 = 2. (4 is d², before the square root.)', hint: 'Subtract, square, add, then take the square root.',
      tg: { q: 'q = (5, 5)-la irundhu E = (7, 5)-ku distance enna?', why: '√((7 − 5)² + (5 − 5)²) = √(4 + 0) = √4 = 2. (4 = d², square root-ku munnaadi.)', hint: 'Subtract, square, add, appuram square root.' } } },

  { k: 'Worked example', t: 'kNN by hand: Murugan\'s mango (5, 5), every number', b: `
    <p>New mango <b>q = (colour 5, firmness 5)</b>. For each labelled mango: Δc = colour − 5, Δf = firmness − 5, d² = Δc² + Δf², d = √d². Then sort by d.</p>
    ${mgTable({ dist: true, sorted: true, sweet: true, top: 3 })}
    <table class="t"><tr><th>k</th><th>Neighbours (nearest first)</th><th>Votes</th><th>Prediction</th><th>Average °Brix</th></tr>
      <tr><td>1</td><td>C</td><td>Unripe 1</td><td>${labC('Unripe')}</td><td>12</td></tr>
      <tr style="${HL}"><td>3</td><td>C, E, D</td><td>Ripe 2, Unripe 1</td><td>${labC('Ripe')}</td><td>45 / 3 = 15.0</td></tr>
      <tr><td>5</td><td>C, E, D, B, F</td><td>Ripe 3, Unripe 2</td><td>${labC('Ripe')}</td><td>73 / 5 = 14.6</td></tr>
      <tr><td>7</td><td>C, E, D, B, F, A, G</td><td>Unripe 4, Ripe 3</td><td>${labC('Unripe')}</td><td>88 / 7 = 12.57</td></tr></table>
    <div class="remember"><b>Exam tip:</b> to rank the neighbours you can compare <b>d²</b> (2, 4, 5, 8, 13, 18, 20, 25) because the square root does not change the order; write d with 3 decimals in the answer. The answer depends on k: C alone says Unripe, the 3 nearest say Ripe, and with k = 7 the far unripe mangoes A and G tip it back. Choosing k is the next slide.</div>`,
    tb: `
    <p>Pudhu mango <b>q = (colour 5, firmness 5)</b>. Ovvoru labelled mango-kkum: Δc = colour − 5, Δf = firmness − 5, d² = Δc² + Δf², d = √d². Appuram d-aal sort.</p>
    ${mgTable({ dist: true, sorted: true, sweet: true, top: 3 })}
    <table class="t"><tr><th>k</th><th>Neighbours (nearest modhalla)</th><th>Votes</th><th>Prediction</th><th>Average °Brix</th></tr>
      <tr><td>1</td><td>C</td><td>Unripe 1</td><td>${labC('Unripe')}</td><td>12</td></tr>
      <tr style="${HL}"><td>3</td><td>C, E, D</td><td>Ripe 2, Unripe 1</td><td>${labC('Ripe')}</td><td>45 / 3 = 15.0</td></tr>
      <tr><td>5</td><td>C, E, D, B, F</td><td>Ripe 3, Unripe 2</td><td>${labC('Ripe')}</td><td>73 / 5 = 14.6</td></tr>
      <tr><td>7</td><td>C, E, D, B, F, A, G</td><td>Unripe 4, Ripe 3</td><td>${labC('Unripe')}</td><td>88 / 7 = 12.57</td></tr></table>
    <div class="remember"><b>Exam tip:</b> neighbours-a rank panna <b>d²</b>-a compare pannalaam (2, 4, 5, 8, 13, 18, 20, 25), yenna square root order-a maathaadhu; answer-la d-a 3 decimals-la ezhudhunga. Answer k-a poruthadhu: C mattum Unripe solludhu, 3 nearest Ripe solludhu, k = 7-la thoora irukura unripe mangoes A, G thirumba Unripe pakkam saaykkudhu. k choose panradhu adutha slide.</div>`,
    help: { say: 'The exam method: a table with Δ, d², d for every training row, then the sorted order, then the vote (or average) for the k asked. Comparing d² is enough to sort.',
      words: [['Δc, Δf', L2s('difference in colour, in firmness', 'colour, firmness-la difference')], ['d²', L2s('squared distance (same order as d)', 'squared distance (d-oda ore order)')], ['Rank', L2s('position after sorting, 1 = nearest', 'sort panna appuram position, 1 = nearest')]],
      steps: [['A = (2, 8).', R`(-3)^2 + 3^2 = 18,\ d = 4.243`], ['B = (3, 7).', R`(-2)^2 + 2^2 = 8,\ d = 2.828`], ['C = (4, 6).', R`(-1)^2 + 1^2 = 2,\ d = 1.414`], ['D = (6, 3).', R`1^2 + (-2)^2 = 5,\ d = 2.236`], ['E = (7, 5).', R`2^2 + 0^2 = 4,\ d = 2`], ['F = (8, 3).', R`3^2 + (-2)^2 = 13,\ d = 3.606`], ['G = (3, 9).', R`(-2)^2 + 4^2 = 20,\ d = 4.472`], ['H = (9, 2).', R`4^2 + (-3)^2 = 25,\ d = 5`], ['Sorted.', R`C < E < D < B < F < A < G < H`], ['k = 3 vote and average.', R`\text{Ripe } 2 : 1;\quad (12 + 16 + 17)/3 = 15.0`]],
      answer: 'k = 1 Unripe; k = 3 Ripe (sweetness 15.0); k = 5 Ripe (14.6); k = 7 Unripe (12.57).',
      tg: { say: 'Exam method: ovvoru training row-kkum Δ, d², d table, appuram sorted order, appuram ketta k-ku vote (illa average). Sort panna d²-a compare panna podhum.',
        steps: ['A = (2, 8).', 'B = (3, 7).', 'C = (4, 6).', 'D = (6, 3).', 'E = (7, 5).', 'F = (8, 3).', 'G = (3, 9).', 'H = (9, 2).', 'Sorted.', 'k = 3 vote, average.'],
        answer: 'k = 1 Unripe; k = 3 Ripe (sweetness 15.0); k = 5 Ripe (14.6); k = 7 Unripe (12.57).' } },
    check: { q: 'With <b>k = 5</b> the nearest labels are Unripe, Ripe, Ripe, Unripe, Ripe. What is the prediction, and what share of the votes did it get?', opts: [['Ripe, 0.6', 'Ripe, 0.6'], ['Unripe, 0.4', 'Unripe, 0.4'], ['A tie', 'Tie']], ans: 0,
      why: 'Ripe 3 votes, Unripe 2: Ripe wins with 3/5 = 0.6 of the votes (this is what predict_proba reports).', hint: 'Count each label among the 5.',
      tg: { q: '<b>k = 5</b>-la nearest labels Unripe, Ripe, Ripe, Unripe, Ripe. Prediction enna, adhukku evlo share votes?', why: 'Ripe 3 votes, Unripe 2: Ripe 3/5 = 0.6 votes-oda jeyikkum (predict_proba idha dhaan kaattum).', hint: '5-la ovvoru label-ayum ennunga.' } } },

  { k: 'Theory', t: 'Choosing k, breaking ties, and kNN regression', b: `
    <table class="t"><tr><th>k</th><th>What happens</th><th>Murugan's mangoes</th></tr>
      <tr><td><b>too small</b> (k = 1)</td><td>one odd or wrongly labelled neighbour decides alone: the model follows the noise</td><td>C alone makes (5, 5) Unripe; on 8 held-out mangoes only 5 are right (0.625)</td></tr>
      <tr><td><b>middle</b> (k = 3 to 9)</td><td>several neighbours vote, the noise is outvoted</td><td>k = 5 sorts all 8 held-out mangoes correctly (1.0)</td></tr>
      <tr><td><b>too big</b> (k near n)</td><td>far-away mangoes vote too; at k = n every mango gets the same answer (the majority class)</td><td>k = 15 of 16 → 4 of 8 right (0.5)</td></tr></table>
    <table class="t"><tr><th>k</th>${KS.map(k => `<th>${k}</th>`).join('')}</tr><tr><td>held-out accuracy</td>${KS.map(k => `<td${k === 5 ? ` style="${HL}"` : ''}>${g4(accOf(VAX, VAY, k))}</td>`).join('')}</tr><tr><td>training accuracy</td>${KS.map(k => `<td>${g4(accOf(TRX, TRY, k))}</td>`).join('')}</tr></table>
    <div class="remember"><b>Rules of thumb.</b> (1) Choose k by trying several values on held-out data (Topic 9 does this properly). (2) A common start is k ≈ √n: √16 = 4, so try 3 or 5. (3) With two classes use an <b>odd</b> k so a vote cannot tie. (4) If a tie still happens (three classes, or even k), our code gives it to the class of the <b>nearest</b> neighbour; scikit-learn instead picks the class that comes first in sorted order ("Ripe" before "Unripe"), so the two can differ only on ties. (5) For regression the answer is the average: k = 1 → 12, k = 3 → 15.0, k = 5 → 14.6, k = 8 → 107 / 8 = 13.375, the mean of all 8.</div>`,
    tb: `
    <table class="t"><tr><th>k</th><th>Enna aagum</th><th>Murugan mangoes</th></tr>
      <tr><td><b>romba chinnadhu</b> (k = 1)</td><td>oru vinodhamaana illa thappaa label aana neighbour thaniyaa mudivu pannum: model noise-a follow pannum</td><td>C mattum (5, 5)-a Unripe aakkudhu; 8 held-out mangoes-la 5 dhaan sari (0.625)</td></tr>
      <tr><td><b>naduvula</b> (k = 3 to 9)</td><td>pala neighbours vote podraanga, noise thothu pogudhu</td><td>k = 5 ella 8 held-out mangoes-um sariyaa sort pannudhu (1.0)</td></tr>
      <tr><td><b>romba periyadhu</b> (k n pakkam)</td><td>thoora irukura mangoes-um vote podum; k = n-la ella mango-kkum ore answer (majority class)</td><td>16-la k = 15 → 8-la 4 sari (0.5)</td></tr></table>
    <table class="t"><tr><th>k</th>${KS.map(k => `<th>${k}</th>`).join('')}</tr><tr><td>held-out accuracy</td>${KS.map(k => `<td${k === 5 ? ` style="${HL}"` : ''}>${g4(accOf(VAX, VAY, k))}</td>`).join('')}</tr><tr><td>training accuracy</td>${KS.map(k => `<td>${g4(accOf(TRX, TRY, k))}</td>`).join('')}</tr></table>
    <div class="remember"><b>Rules of thumb.</b> (1) Held-out data-la pala values try panni k-a choose pannunga (Topic 9 idha sariyaa pannum). (2) Pothuvaana start k ≈ √n: √16 = 4, so 3 illa 5 try pannunga. (3) Rendu classes-na <b>odd</b> k use pannunga, vote tie aagaadhu. (4) Appavum tie vandhaa (moonu classes, illa even k), namma code <b>nearest</b> neighbour-oda class-ku kudukkum; scikit-learn sorted order-la modhalla vara class-a edukkum ("Ripe", "Unripe"-ku munnaadi), so rendum ties-la mattum vera answer tharalaam. (5) Regression-ku answer average: k = 1 → 12, k = 3 → 15.0, k = 5 → 14.6, k = 8 → 107 / 8 = 13.375, ella 8-oda mean.</div>`,
    help: { say: 'Small k follows the noise (overfitting); big k blurs everything into the majority class (underfitting). The best k is found by checking held-out accuracy for several k.',
      words: [['Overfitting', L2s('fits the training data, including its noise, too closely (Topic 15)', 'training data-va, adhoda noise-oda serthu, romba nerukkamaa fit pannuradhu (Topic 15)')], ['Underfitting', L2s('too simple to capture the pattern', 'pattern-a pidikka mudiyaadha alavukku simple')], ['Tie', L2s('two classes with the same number of votes', 'ore votes ennikkai irukura rendu classes')]],
      steps: [['Held-out accuracy for k = 1.', R`5/8 = 0.625`], ['k = 3.', R`6/8 = 0.75`], ['k = 5 (best).', R`8/8 = 1.0`], ['k = 15.', R`4/8 = 0.5`], ['√n rule for n = 16 training mangoes.', R`\sqrt{16} = 4 \Rightarrow 3 \text{ or } 5`], ['kNN regression with all 8 mangoes (k = 8).', R`\tfrac{8 + 10 + 12 + 17 + 16 + 18 + 7 + 19}{8} = \tfrac{107}{8} = 13.375`]],
      answer: 'Best k = 5 (held-out accuracy 1.0). Use odd k for two classes; k = n always predicts the overall majority (or overall mean).',
      tg: { say: 'Chinna k noise-a follow pannum (overfitting); periya k ellathaiyum majority class-aa mangalaakkum (underfitting). Best k-a pala k-ku held-out accuracy check panni kandupidikkalaam.',
        steps: ['k = 1-ku held-out accuracy.', 'k = 3.', 'k = 5 (best).', 'k = 15.', 'n = 16 training mangoes-ku √n rule.', 'Ella 8 mangoes-oda kNN regression (k = 8).'],
        answer: 'Best k = 5 (held-out accuracy 1.0). Rendu classes-ku odd k; k = n eppovum overall majority (illa overall mean) dhaan sollum.' } },
    check: { q: 'Two classes (Ripe / Unripe). Why prefer k = 3 to k = 4?', opts: [['k = 3 is always more accurate', 'k = 3 eppovum adhiga accurate'], ['With an odd k the vote can never be a 2–2 tie', 'Odd k-la vote eppovum 2–2 tie aagaadhu'], ['scikit-learn does not allow even k', 'scikit-learn even k-a allow pannaadhu']], ans: 1,
      why: 'With two classes an odd number of votes always has a winner. k = 4 can split 2–2, and then a tie-breaking rule has to decide. (Even k is allowed, and accuracy must be checked on data.)', hint: 'Can 3 votes split evenly between 2 classes?',
      tg: { q: 'Rendu classes (Ripe / Unripe). k = 4-a vida k = 3 yen nalladhu?', why: 'Rendu classes-la odd votes-ku eppovum oru winner irukkum. k = 4 2–2-aa piriyalaam, appo tie-breaking rule mudivu pannanum. (Even k allowed dhaan, accuracy-a data-la check pannanum.)', hint: '3 votes rendu classes-ku samamaa piriyumaa?' } } },

  { k: 'Feature scaling', t: 'Scale the features first: min–max (a preview)', b: `
    <p>Murugan adds a third measurement: the <b>weight</b> in grams (his mangoes weigh 200 to 300 g). Weight says little about ripeness, but look what it does to the distance. New mango <b>Q = (colour 8, 250 g)</b>; two labelled mangoes <b>P = (2, 255 g) Unripe</b> and <b>R = (9, 290 g) Ripe</b>.</p>
    <table class="t"><tr><th></th><th>Δ colour</th><th>Δ weight</th><th>d (raw)</th><th>nearest?</th></tr>
      <tr><td>Q to P</td><td>−6</td><td>−5 g</td><td>√(36 + 25) = <b>7.810</b></td><td>✅ P → Unripe</td></tr>
      <tr><td>Q to R</td><td>−1</td><td>−40 g</td><td>√(1 + 1600) = 40.012</td><td></td></tr></table>
    <p>The colour says "almost fully yellow, like R", but the grams swamp it: a 40 g gap counts more than a whole colour scale. <b>Min–max scaling</b> puts each feature on 0 to 1:</p>
    <div class="fbox">${T(R`x' = \frac{x - \min}{\max - \min}`)} &nbsp; colour: min 1, max 10 &nbsp;·&nbsp; weight: min 200, max 300</div>
    <table class="t"><tr><th></th><th>colour′</th><th>weight′</th><th>d (scaled) to Q</th></tr>
      <tr><td>Q</td><td>7/9 = 0.778</td><td>50/100 = 0.5</td><td></td></tr>
      <tr><td>P</td><td>1/9 = 0.111</td><td>0.55</td><td>√(0.667² + 0.05²) = 0.669</td></tr>
      <tr><td>R</td><td>8/9 = 0.889</td><td>0.9</td><td>√(0.111² + 0.4²) = <b>0.415</b> ✅ R → Ripe</td></tr></table>
    <div class="remember"><b>Without scaling, the unit decides the answer:</b> in kilograms the weight gaps become 0.005 and 0.04 and colour decides alone; in grams weight decides. After min–max scaling the answer is the same in any unit. Take min and max from the <b>training</b> data and use the same numbers for new mangoes. The other common choice is standardisation z = (x − mean) / std (Topic 7). Topic 9 returns to this.</div>`,
    tb: `
    <p>Murugan moonaavadhu measurement serkkuraaru: grams-la <b>weight</b> (avaroda mangoes 200 to 300 g). Weight ripeness pathi konjam dhaan sollum, aana distance-ku enna pannudhu nu paarunga. Pudhu mango <b>Q = (colour 8, 250 g)</b>; rendu labelled mangoes <b>P = (2, 255 g) Unripe</b>, <b>R = (9, 290 g) Ripe</b>.</p>
    <table class="t"><tr><th></th><th>Δ colour</th><th>Δ weight</th><th>d (raw)</th><th>nearest?</th></tr>
      <tr><td>Q to P</td><td>−6</td><td>−5 g</td><td>√(36 + 25) = <b>7.810</b></td><td>✅ P → Unripe</td></tr>
      <tr><td>Q to R</td><td>−1</td><td>−40 g</td><td>√(1 + 1600) = 40.012</td><td></td></tr></table>
    <p>Colour "kittatthatta full yellow, R maadhiri" nu solludhu, aana grams adha moozhgadikkudhu: 40 g gap mottha colour scale-a vida adhigamaa count aagudhu. <b>Min–max scaling</b> ovvoru feature-ayum 0 to 1-ku kondu varum:</p>
    <div class="fbox">${T(R`x' = \frac{x - \min}{\max - \min}`)} &nbsp; colour: min 1, max 10 &nbsp;·&nbsp; weight: min 200, max 300</div>
    <table class="t"><tr><th></th><th>colour′</th><th>weight′</th><th>Q-ku d (scaled)</th></tr>
      <tr><td>Q</td><td>7/9 = 0.778</td><td>50/100 = 0.5</td><td></td></tr>
      <tr><td>P</td><td>1/9 = 0.111</td><td>0.55</td><td>√(0.667² + 0.05²) = 0.669</td></tr>
      <tr><td>R</td><td>8/9 = 0.889</td><td>0.9</td><td>√(0.111² + 0.4²) = <b>0.415</b> ✅ R → Ripe</td></tr></table>
    <div class="remember"><b>Scaling illaatti, unit answer-a mudivu pannum:</b> kilograms-la weight gaps 0.005, 0.04 aagi colour mattum mudivu pannum; grams-la weight mudivu pannum. Min–max scaling-ku appuram endha unit-layum ore answer. Min, max-a <b>training</b> data-la irundhu edunga, pudhu mangoes-kkum adhe numbers use pannunga. Innoru pothuvaana choice standardisation z = (x − mean) / std (Topic 7). Topic 9 idha thirumba paakkum.</div>`,
    help: { say: 'Distance adds squared differences, so a feature measured in big numbers (grams, rupees) drowns the others. Min–max scaling maps every feature to 0–1 first, so each feature gets a fair say.',
      words: [['Min–max scaling', L2s('(x − min) ÷ (max − min): smallest → 0, largest → 1', '(x − min) ÷ (max − min): chinnadhu → 0, periyadhu → 1')], ['Range', L2s('max − min of a feature', 'oru feature-oda max − min')], ['Standardisation', L2s('(x − mean) ÷ std: mean 0, std 1', '(x − mean) ÷ std: mean 0, std 1')]],
      formula: [[R`x' = \frac{x - \min}{\max - \min}`, L2s('min–max scaling', 'min–max scaling')]],
      steps: [['Raw distances.', R`d(Q,P) = \sqrt{61} = 7.810,\quad d(Q,R) = \sqrt{1601} = 40.012`], ['Scale Q.', R`(\tfrac{8-1}{9},\ \tfrac{250-200}{100}) = (0.778,\ 0.5)`], ['Scale P and R.', R`P' = (0.111,\ 0.55),\quad R' = (0.889,\ 0.9)`], ['Scaled distance to P.', R`\sqrt{0.6667^2 + 0.05^2} = \sqrt{0.4469} = 0.669`], ['Scaled distance to R.', R`\sqrt{0.1111^2 + 0.4^2} = \sqrt{0.1723} = 0.415`]],
      answer: 'Raw: P is nearer (7.810 vs 40.012) → Unripe. Scaled: R is nearer (0.415 vs 0.669) → Ripe.',
      tg: { say: 'Distance squared differences-a add pannum, so periya numbers-la measure aagura feature (grams, rupees) matha features-a moozhgadikkum. Min–max scaling modhalla ovvoru feature-ayum 0–1-ku kondu varum, so ovvoru feature-kkum nyaayamaana pangu.',
        steps: ['Raw distances.', 'Q-a scale pannunga.', 'P, R-a scale pannunga.', 'P-ku scaled distance.', 'R-ku scaled distance.'],
        answer: 'Raw: P pakkam (7.810 vs 40.012) → Unripe. Scaled: R pakkam (0.415 vs 0.669) → Ripe.' } },
    check: { q: 'Weights run from 200 g to 300 g. What is the min–max value of a <b>275 g</b> mango?', opts: ['0.75', '0.275', '75'], ans: 0,
      why: '(275 − 200) / (300 − 200) = 75 / 100 = 0.75.', hint: 'Subtract the min, divide by the range.',
      tg: { q: 'Weights 200 g to 300 g. <b>275 g</b> mango-oda min–max value enna?', why: '(275 − 200) / (300 − 200) = 75 / 100 = 0.75.', hint: 'Min-a kazhichu, range-aal divide pannunga.' } } },

  { k: 'Common mistakes', t: 'Eight mistakes beginners make with ML and kNN', b: `
    <table class="t"><tr><th>Wrong</th><th>What happens</th><th>Right</th></tr>
      <tr><td>Using the ID column (mango name, roll number) as a feature</td><td>the model "learns" names, which mean nothing for new rows</td><td>drop IDs from X</td></tr>
      <tr><td>Calling a pincode or a digit 0–9 a regression target</td><td>the model averages names</td><td>categories → classification</td></tr>
      <tr><td>Testing on the training rows</td><td>k = 1 scores 100%: each row is its own nearest neighbour</td><td>test on held-out rows (Topic 9)</td></tr>
      <tr><td>Not scaling features</td><td>grams or rupees decide the distance alone</td><td>min–max (or z-score) first</td></tr>
      <tr><td>Forgetting the square root</td><td>you report d² (18) instead of d (4.243); the order is still right</td><td>take <code>math.sqrt</code></td></tr>
      <tr><td>Even k with two classes</td><td>2–2 ties</td><td>odd k, or a clear tie rule</td></tr>
      <tr><td>Sorting with <code>reverse=True</code></td><td>takes the k <b>farthest</b> rows</td><td>ascending sort, then <code>[:k]</code></td></tr>
      <tr><td><code>model.predict([5, 5])</code></td><td>scikit-learn error: "Expected 2D array"</td><td><code>model.predict([[5, 5]])</code></td></tr></table>
    <div class="remember"><b>Also remember:</b> k = n predicts the same class for every mango (the majority); kNN must keep all training rows and computes n distances for every prediction, so it is slow on very large data.</div>`,
    tb: `
    <table class="t"><tr><th>Thappu</th><th>Enna aagum</th><th>Sari</th></tr>
      <tr><td>ID column-a (mango peru, roll number) feature-aa use pannuradhu</td><td>model perugalai "kathukkum", pudhu rows-ku adhukku artham illa</td><td>X-la irundhu IDs-a edunga</td></tr>
      <tr><td>Pincode illa digit 0–9-a regression target nu solradhu</td><td>model perugalai average pannum</td><td>categories → classification</td></tr>
      <tr><td>Training rows-la test pannuradhu</td><td>k = 1 100% score: ovvoru row-um adhukku thaane nearest neighbour</td><td>held-out rows-la test (Topic 9)</td></tr>
      <tr><td>Features-a scale pannaama</td><td>grams illa rupees mattum distance-a mudivu pannum</td><td>modhalla min–max (illa z-score)</td></tr>
      <tr><td>Square root marandhuduradhu</td><td>d (4.243)-ku badhila d² (18) solreenga; order mattum sari</td><td><code>math.sqrt</code> edunga</td></tr>
      <tr><td>Rendu classes-ku even k</td><td>2–2 ties</td><td>odd k, illa theliva oru tie rule</td></tr>
      <tr><td><code>reverse=True</code>-oda sort</td><td>k <b>thooramaana</b> rows-a edukkum</td><td>ascending sort, appuram <code>[:k]</code></td></tr>
      <tr><td><code>model.predict([5, 5])</code></td><td>scikit-learn error: "Expected 2D array"</td><td><code>model.predict([[5, 5]])</code></td></tr></table>
    <div class="remember"><b>Innum nyaabagam vechukkonga:</b> k = n ella mango-kkum ore class sollum (majority); kNN ella training rows-ayum vechukkanum, ovvoru prediction-kkum n distances kandupidikkanum, so romba periya data-la mella aagum.</div>`,
    help: { say: 'Most kNN mistakes are about the data (IDs as features, no scaling, wrong target type, testing on training rows) or small code slips (no square root, reverse sort, 1-D input to scikit-learn).',
      steps: [['d² vs d for A.', R`18 \ne 4.243`], ['k = 1 on its own training rows.', R`16/16 = 1.0`], ['k = 1 on held-out rows.', R`5/8 = 0.625`], ['k = n = 8 for (5, 5): the whole table votes.', R`4 : 4 \text{ tie (no information)}`]],
      answer: 'Drop IDs, scale, test on held-out data, use the square root, sort ascending, odd k, 2-D input.',
      tg: { say: 'Perumbaalaana kNN mistakes data-pathi (IDs features-aa, scaling illa, thappaana target vagai, training rows-la test) illa chinna code slips (square root illa, reverse sort, scikit-learn-ku 1-D input).',
        steps: ['A-ku d² vs d.', 'Sondha training rows-la k = 1.', 'Held-out rows-la k = 1.', '(5, 5)-ku k = n = 8: mottha table vote podudhu.'],
        answer: 'IDs-a edunga, scale pannunga, held-out data-la test, square root, ascending sort, odd k, 2-D input.' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Tracing knn_predict line by line', b: `
    <p>${L2s('The whole method in one function: a loop of distances, a sort, a slice, a vote. Watch every variable change for the new mango (5, 5) with k = 3.', 'Mottha method oru function-la: distances loop, sort, slice, vote. Pudhu mango (5, 5), k = 3-ku ovvoru variable-um maaradha paarunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>
    <div class="remember">${L2s('<b>Output:</b> Ripe. Every value can be checked with a pencil: the 8 distances are those of the worked example, the sorted list starts C (1.414, Unripe), E (2.0, Ripe), D (2.236, Ripe), and the votes are Unripe 1, Ripe 2. <code>math.dist(p, q)</code> is Python\'s ready-made Euclidean distance.', '<b>Output:</b> Ripe. Ovvoru value-vayum pencil-aal check pannalaam: 8 distances worked example-la irukura adhe; sorted list C (1.414, Unripe), E (2.0, Ripe), D (2.236, Ripe)-la start aagudhu; votes Unripe 1, Ripe 2. <code>math.dist(p, q)</code> = Python-oda ready-made Euclidean distance.')}</div>`,
    help: { say: 'Read the function as the algorithm: build (distance, label) pairs, sort them, keep the first k, count the labels in a dictionary, and return the label with the biggest count.',
      steps: [['Loop: 8 pairs (d, label).', R`(4.243, \text{U}), (2.828, \text{U}), (1.414, \text{U}), (2.236, \text{R}), (2, \text{R}), \dots`], ['sort(): by d (then by label on equal d).', R`(1.414, \text{U}), (2, \text{R}), (2.236, \text{R}), \dots`], ['top = dists[:3].', R`\text{U}, \text{R}, \text{R}`], ['votes dictionary.', R`\{\text{Unripe}: 1, \text{Ripe}: 2\}`], ['max(votes, key=votes.get).', R`\text{Ripe}`]],
      answer: 'knn_predict(X, y, [5, 5], 3) returns "Ripe".',
      tg: { say: 'Function-a algorithm-aave padinga: (distance, label) pairs pannunga, sort pannunga, first k vechukkonga, dictionary-la labels-a ennunga, periya count label-a return pannunga.',
        steps: ['Loop: 8 pairs (d, label).', 'sort(): d-aal (ore d-na label-aal).', 'top = dists[:3].', 'votes dictionary.', 'max(votes, key=votes.get).'],
        answer: 'knn_predict(X, y, [5, 5], 3) "Ripe" return pannum.' } } },

  { k: 'Code trace', t: 'The same kNN in scikit-learn: fit, predict, kneighbors', b: `
    <pre class="cb">from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
X = [[2, 8], [3, 7], [4, 6], [6, 3], [7, 5], [8, 3], [3, 9], [9, 2]]
y = ["Unripe", "Unripe", "Unripe", "Ripe", "Ripe", "Ripe", "Unripe", "Ripe"]
model = KNeighborsClassifier(n_neighbors=3)     # choose k (hyperparameter)
model.fit(X, y)                                 # training = store X and y
print(model.predict([[5, 5]]))                  # ['Ripe']
dist, idx = model.kneighbors([[5, 5]])          # the 3 nearest rows
print(dist.round(3), idx)                       # [[1.414 2.    2.236]] [[2 4 3]]
print(model.classes_, model.predict_proba([[5, 5]]).round(3))   # ['Ripe' 'Unripe'] [[0.667 0.333]]
reg = KNeighborsRegressor(n_neighbors=3).fit(X, [8, 10, 12, 17, 16, 18, 7, 19])
print(reg.predict([[5, 5]]))                    # [15.]</pre>
    <table class="t"><tr><th>Call</th><th>What it does</th><th>Hand working</th></tr>
      <tr><td><code>fit(X, y)</code></td><td>stores the 8 rows (lazy learner)</td><td>nothing to compute</td></tr>
      <tr><td><code>kneighbors</code></td><td>distances and row numbers of the k nearest</td><td>C = row 2 (1.414), E = row 4 (2), D = row 3 (2.236)</td></tr>
      <tr><td><code>predict_proba</code></td><td>share of the votes per class, in <code>classes_</code> order</td><td>Ripe 2/3 = 0.667, Unripe 1/3 = 0.333</td></tr>
      <tr><td><code>predict</code></td><td>the class with the biggest share</td><td>Ripe</td></tr>
      <tr><td>Regressor <code>predict</code></td><td>mean of the k neighbours' numbers</td><td>(12 + 16 + 17) / 3 = 15.0</td></tr></table>
    <div class="remember">Rows are counted from <b>0</b>: C is the third row, so its index is 2. <code>classes_</code> is sorted alphabetically, which is why Ripe comes first in <code>predict_proba</code>.</div>`,
    tb: `
    <pre class="cb">from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
X = [[2, 8], [3, 7], [4, 6], [6, 3], [7, 5], [8, 3], [3, 9], [9, 2]]
y = ["Unripe", "Unripe", "Unripe", "Ripe", "Ripe", "Ripe", "Unripe", "Ripe"]
model = KNeighborsClassifier(n_neighbors=3)     # k choose (hyperparameter)
model.fit(X, y)                                 # training = X, y store
print(model.predict([[5, 5]]))                  # ['Ripe']
dist, idx = model.kneighbors([[5, 5]])          # 3 nearest rows
print(dist.round(3), idx)                       # [[1.414 2.    2.236]] [[2 4 3]]
print(model.classes_, model.predict_proba([[5, 5]]).round(3))   # ['Ripe' 'Unripe'] [[0.667 0.333]]
reg = KNeighborsRegressor(n_neighbors=3).fit(X, [8, 10, 12, 17, 16, 18, 7, 19])
print(reg.predict([[5, 5]]))                    # [15.]</pre>
    <table class="t"><tr><th>Call</th><th>Enna pannum</th><th>Kai working</th></tr>
      <tr><td><code>fit(X, y)</code></td><td>8 rows-a store pannum (lazy learner)</td><td>calculate panna onnum illa</td></tr>
      <tr><td><code>kneighbors</code></td><td>k nearest-oda distances, row numbers</td><td>C = row 2 (1.414), E = row 4 (2), D = row 3 (2.236)</td></tr>
      <tr><td><code>predict_proba</code></td><td>ovvoru class-kkum votes share, <code>classes_</code> order-la</td><td>Ripe 2/3 = 0.667, Unripe 1/3 = 0.333</td></tr>
      <tr><td><code>predict</code></td><td>periya share irukura class</td><td>Ripe</td></tr>
      <tr><td>Regressor <code>predict</code></td><td>k neighbours numbers-oda mean</td><td>(12 + 16 + 17) / 3 = 15.0</td></tr></table>
    <div class="remember">Rows <b>0</b>-la irundhu ennapadum: C moonaavadhu row, so adhoda index 2. <code>classes_</code> alphabet order-la sort aagum, adhanaala dhaan <code>predict_proba</code>-la Ripe modhalla varudhu.</div>`,
    help: { say: 'scikit-learn hides the four kNN steps behind fit and predict. kneighbors and predict_proba let you look inside and check the hand working.',
      words: [['n_neighbors', L2s('k', 'k')], ['classes_', L2s('the class names, sorted', 'class names, sorted')], ['predict_proba', L2s('vote shares per class', 'class-ku vote shares')]],
      steps: [['kneighbors distances.', R`[1.414,\ 2,\ 2.236]`], ['kneighbors row numbers (from 0).', R`[2,\ 4,\ 3] = C, E, D`], ['predict_proba in classes_ order (Ripe, Unripe).', R`[\tfrac23,\ \tfrac13] = [0.667,\ 0.333]`], ['Regressor.', R`\tfrac{12 + 16 + 17}{3} = 15.0`]],
      answer: 'predict → Ripe, kneighbors → rows 2, 4, 3 at 1.414, 2, 2.236, predict_proba → [0.667, 0.333], regressor → 15.0.',
      tg: { say: 'scikit-learn naalu kNN steps-ayum fit, predict-kku pinnaadi maraikkudhu. kneighbors, predict_proba ulla paarthu kai working-a check panna udhavum.',
        steps: ['kneighbors distances.', 'kneighbors row numbers (0-la irundhu).', 'classes_ order-la (Ripe, Unripe) predict_proba.', 'Regressor.'],
        answer: 'predict → Ripe, kneighbors → rows 2, 4, 3 (1.414, 2, 2.236), predict_proba → [0.667, 0.333], regressor → 15.0.' } },
    check: { q: 'What does <code>model.fit(X, y)</code> do inside a kNN classifier?', opts: [['It computes a rule like "colour ≥ 6"', '"colour ≥ 6" maadhiri oru rule kandupidikkum'], ['It stores X and y; the real work happens in predict', 'X, y-a store pannum; unmaiyaana vela predict-la nadakkum'], ['It predicts the labels of X', 'X-oda labels-a predict pannum']], ans: 1,
      why: 'kNN is a lazy learner: fit only stores the training data (and may build an index to search it fast). Distances and votes are computed in predict.', hint: 'Lazy learner.',
      tg: { q: 'kNN classifier-kulla <code>model.fit(X, y)</code> enna pannum?', why: 'kNN lazy learner: fit training data-va store mattum pannum (vegamaa thedra index-um kattalaam). Distances, votes predict-la dhaan.', hint: 'Lazy learner.' } } },
];

/* ---------- Maths lab ---------- */
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const ZCOL = { ok: '#0f766e', mid: '#d97706', bad: '#c9403a' };
/* MK.plot keeps a margin of 56 px left, 18 right, 26 top, 48 bottom: used to turn a click into data units */
const PW = 460, PH = 440;
const toData = (svg, e, x0, x1, y0, y1) => { const r = svg.getBoundingClientRect(), vx = (e.clientX - r.left) / r.width * PW, vy = (e.clientY - r.top) / r.height * PH; return [x0 + (vx - 56) / (PW - 74) * (x1 - x0), y1 - (vy - 26) / (PH - 74) * (y1 - y0)]; };
/* a circle of radius r around c, drawn as two half circles (upper and lower) */
const circ = (c, r, color = QC, lo = 0, hi = 10) => [
  { f: x => { const t = r * r - (x - c[0]) ** 2, v = c[1] + Math.sqrt(t); return t < 0 || v > hi ? NaN : v; }, color, width: 2, dash: true },
  { f: x => { const t = r * r - (x - c[0]) ** 2, v = c[1] - Math.sqrt(t); return t < 0 || v < lo ? NaN : v; }, color, width: 2, dash: true }];
/* the same circle as short straight pieces (segs are drawn on top of the decision map, fns are not) */
const circSegs = (c, r, color = QC, n = 90) => { const out = []; for (let i = 0; i < n; i++){ const a = 2 * Math.PI * i / n, b = 2 * Math.PI * (i + 1) / n, p1 = [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], p2 = [c[0] + r * Math.cos(b), c[1] + r * Math.sin(b)]; if (i % 2 === 0 && [p1, p2].every(p => p[0] >= 0 && p[0] <= 10 && p[1] >= 0 && p[1] <= 10)) out.push({ x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], color, width: 2.5 }); } return out; };
const mgPts = () => MG.map(r => ({ x: r[1], y: r[2], color: r[3] === 'Ripe' ? RIPE : UNR, label: r[0], r: 7 }));
const kindName = { cls: ['Classification', 'Classification'], reg: ['Regression', 'Regression'], uns: ['Unsupervised', 'Unsupervised'], rl: ['Reinforcement', 'Reinforcement'] };
const SORTQ = [
  ['Mark each email spam / not spam, learning from 10,000 emails that users already marked.', '10,000 users mark panna emails-la irundhu kathukittu, ovvoru email-ayum spam / spam illa nu mark pannanum.', 'cls', 'The label column has two names: spam, not spam.', 'Label column-la rendu perugal: spam, spam illa.'],
  ['Predict tomorrow\'s tomato price (₹ per kg) at Koyambedu from past prices, rain and arrivals.', 'Pazhaya prices, mazhai, arrivals vechu Koyambedu-la naalaiya tomato price (₹ per kg) predict pannanum.', 'reg', 'The answer is an amount in rupees: ₹ 25 is between ₹ 20 and ₹ 30.', 'Answer rupees-la oru alavu: ₹ 25, ₹ 20-kkum ₹ 30-kkum naduvula.'],
  ['Recommend rice, groundnut or cotton for a farm from rainfall and soil pH, using past farms and the crop that did best.', 'Pazhaya farms, avangalukku nalla vandha crop vechu, mazhai, soil pH-la irundhu oru farm-ku rice, groundnut illa cotton recommend pannanum.', 'cls', 'Three crop names: multi-class classification.', 'Moonu crop perugal: multi-class classification.'],
  ['Predict a student\'s end-semester marks (out of 100) from internal marks and attendance.', 'Internal marks, attendance vechu oru student-oda end-semester marks (100-ku) predict pannanum.', 'reg', 'Marks are a number where size matters: 72 is closer to 75 than 40 is.', 'Marks size mukkiyamaana number: 40-a vida 72, 75-ku pakkam.'],
  ['Group 2 lakh supermarket customers into types from their bills. Nobody has labelled the customers.', '2 lakh supermarket customers-a avanga bills vechu types-aa group pannanum. Customers-ku yaarum label podala.', 'uns', 'No answer column: we look for groups (clustering).', 'Answer column illa: groups thedrom (clustering).'],
  ['Approve or reject a loan, learning from past loans marked repaid / defaulted.', 'Repaid / defaulted nu mark aana pazhaya loans-la irundhu kathukittu, loan-a approve illa reject pannanum.', 'cls', 'Two classes: repaid, defaulted.', 'Rendu classes: repaid, defaulted.'],
  ['Predict the monthly rent (₹) of a flat in Coimbatore from its area (sq. ft) and locality.', 'Coimbatore-la oru flat-oda area (sq. ft), locality vechu monthly rent (₹) predict pannanum.', 'reg', 'Rent is an amount in rupees.', 'Rent rupees-la oru alavu.'],
  ['Find which items are often bought together ("bread → butter") from 50,000 shop bills.', '50,000 kadai bills-la irundhu edhu edhu serndhu vaangapadudhu ("bread → butter") nu kandupidikkanum.', 'uns', 'No label column: association rules (Unit II, Topics 23–25).', 'Label column illa: association rules (Unit II, Topics 23–25).'],
  ['A program learns to play Ludo by playing thousands of games, getting +1 for a win and −1 for a loss.', 'Oru program aayiram kanakkaana games vilaiyaadi, jeyichaa +1, thothaa −1 vaangi Ludo kathukkudhu.', 'rl', 'No correct move is given, only a reward at the end: reinforcement learning.', 'Sariyaana move yaarum kudukkala, kadaisiyila reward mattum: reinforcement learning.'],
  ['Read a handwritten digit 0–9 from a photo, learning from 60,000 labelled photos.', '60,000 labelled photos-la irundhu kathukittu, photo-la irukura handwritten digit 0–9-a padikkanum.', 'cls', 'The digit is the name of a shape (10 classes), not a quantity.', 'Digit oru shape-oda peru (10 classes), alavu illa.'],
  ['Predict how many passengers will board the 21G bus tomorrow morning.', 'Naalaiku kaalaiyila 21G bus-la evlo passengers yeruvaanga nu predict pannanum.', 'reg', 'A count is a number where size matters: regression.', 'Count size mukkiyamaana number: regression.'],
  ['A delivery robot learns to stay in its lane from a reward for every smooth metre and a penalty for every bump.', 'Oru delivery robot ovvoru smooth metre-kkum reward, ovvoru bump-kkum penalty vaangi lane-la irukka kathukkudhu.', 'rl', 'It learns from rewards after its own actions.', 'Thannoda actions-ku appuram varra rewards-la irundhu kathukkudhu.'],
];
const parseRows = txt => txt.split(/\n/).map(l => l.trim()).filter(Boolean).map(l => l.split(/[\s,;]+/).filter(Boolean));
const tx = s => String(s).replace(/[^A-Za-z0-9.\-]/g, '');

const MATHLAB = [
  { t: 'kNN explorer: move the new mango, change k', tag: 'Neighbours and the vote',
    intro: { word: 'Neighbourhood, vote and decision map', plain: 'Put the new mango anywhere. kNN draws a circle around it just big enough to hold k labelled mangoes, and those k vote. Colour the whole picture by the answer kNN would give at every spot: that coloured picture is the decision map.',
      maths: `${T(R`N_k(\mathbf{q})`)} = the ${T('k')} rows with the smallest ${T(R`d(\mathbf{x}_i, \mathbf{q})`)}; the circle has radius ${T(R`d_{(k)}`)}, the distance of the k-th nearest. ${T(R`\hat{y} = \arg\max_c \#\{i \in N_k : y_i = c\}`)}, ${T(R`P(c \mid \mathbf{q}) = \#\{y_i = c\}/k`)}.`,
      ml: 'The border between the two colours is the rule kNN has learnt, without anyone writing "colour ≥ 6". Small k gives a wiggly border that bends around single mangoes; bigger k gives a smoother one.',
      eg: 'q = (5, 5), k = 3: C (1.414), E (2), D (2.236) → Ripe 2, Unripe 1 → Ripe, P(Ripe) = 0.667, sweetness 15.0.',
      tg: { plain: 'Pudhu mango-va enga venaalum vainga. kNN adha suththi k labelled mangoes ulla varra alavukku oru circle varaiyum, andha k per vote podraanga. Ovvoru idaththulayum kNN enna answer sollum nu mottha picture-ku colour pottaa: adhu dhaan decision map.',
        maths: `${T(R`N_k(\mathbf{q})`)} = kammiyaana ${T(R`d(\mathbf{x}_i, \mathbf{q})`)} irukura ${T('k')} rows; circle radius ${T(R`d_{(k)}`)}, k-aavadhu nearest-oda distance. ŷ = adhigama vote vaangura class, ${T(R`P(c \mid \mathbf{q})`)} = andha class votes ÷ k.`,
        ml: 'Rendu colours-kkum naduvula irukura border dhaan kNN kathukitta rule, yaarum "colour ≥ 6" nu ezhudhaamale. Chinna k thani mangoes-a suththi valaiyura border tharum; periya k smooth border tharum.',
        eg: 'q = (5, 5), k = 3: C (1.414), E (2), D (2.236) → Ripe 2, Unripe 1 → Ripe, P(Ripe) = 0.667, sweetness 15.0.' } },
    say: 'Move the new mango with the two sliders, or <b>click on the graph</b>. Change k. The purple circle holds the k nearest mangoes, the lines join them to the new mango, and the light background shows the answer for every spot. The tables list all 8 distances and what each k would say. Take the tour for the story of k at (5, 5).',
    say_tg: 'Rendu sliders-aal pudhu mango-va nagatthunga, illa <b>graph-la click</b> pannunga. k-a maathunga. Purple circle-kulla k nearest mangoes, lines avangala pudhu mango-voda inaikkum, light background ovvoru idaththukkum answer kaattum. Tables ella 8 distances-um, ovvoru k-um enna sollum nu kaattum. (5, 5)-la k-oda kadhaikku tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><p class="stepinfo">${L2('Orange = Ripe, teal = Unripe, purple = the new mango. Light orange / light teal background = what kNN answers at that spot for this k.', 'Orange = Ripe, teal = Unripe, purple = pudhu mango. Light orange / light teal background = indha k-la andha idaththula kNN sollura answer.')}</p><div class="zlegend"><span class="z-ok">✅ ${L2('all k neighbours agree', 'ella k neighbours-um ore answer')}</span><span class="z-mid">⚠ ${L2('a majority wins, some disagree', 'majority jeyikkudhu, sila per maaru')}</span><span class="z-bad">❌ ${L2('a tie: the tie rule decides', 'tie: tie rule mudivu pannum')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('All 8 distances, nearest first (the k used are highlighted)', 'Ella 8 distances, nearest modhalla (use aagura k highlight)')}</div><div class="rk"></div><div class="outlab">${L2('What k changes for this mango (impact table)', 'Indha mango-ku k enna maathum (impact table)')}</div><div class="imp"></div>`;
      let q = [5, 5], k = 3;
      const cache = {};
      const mapFor = kk => cache[kk] || (cache[kk] = (() => { const out = []; for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++){ const c = [0.25 + i * 0.5, 0.25 + j * 0.5]; out.push({ x1: c[0] - 0.25, y1: c[1], x2: c[0] + 0.25, y2: c[1], color: knnOf(MX, MY, c, kk).win === 'Ripe' ? '#fde2b8' : '#c9ece5', width: 19 }); } return out; })());
      const zone = r => r.tie ? 'bad' : r.best === r.top.length ? 'ok' : 'mid';
      const pic = (qq, kk) => { const r = knnOf(MX, MY, qq, kk), rad = r.top[r.top.length - 1].d; return { segs: mapFor(kk).concat(circSegs(qq, rad + 0.03), r.top.map(t => ({ x1: qq[0], y1: qq[1], x2: MX[t.i][0], y2: MX[t.i][1], color: MY[t.i] === 'Ripe' ? RIPE : UNR, width: 2.5 }))), points: mgPts().concat([{ x: qq[0], y: qq[1], color: QC, r: 8, label: `q (${g4(qq[0])}, ${g4(qq[1])})`, left: qq[0] > 6 }]) }; };
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 10], y: [0, 10], w: PW, h: PH, xlabel: 'colour (1 green … 10 yellow)', ylabel: 'firmness (1 soft … 10 hard)' });
      const votesTex = r => [...r.counts.entries()].map(([l, c]) => `\\text{${l}}\\ ${c}`).join(',\\ ');
      const go = () => {
        const r = knnOf(MX, MY, q, k), z = zone(r), nR = r.counts.get('Ripe') || 0, sw = r.top.map(t => MS[t.i]), avg = sum(sw) / k;
        pl.draw(pic(q, k));
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">ŷ = ${labC(r.win)}</div>${tex(`N_{${k}} = \\{${r.top.map(t => MG[t.i][0]).join(', ')}\\},\\quad d_{(${k})} = ${f3(r.top[k - 1].d)}`)}${tex(`\\text{votes: } ${votesTex(r)}`)}${tex(`P(\\text{Ripe} \\mid q) = \\tfrac{${nR}}{${k}} = ${f3(nR / k)}`)}${tex(`\\text{sweetness} = \\tfrac{${sw.join(' + ')}}{${k}} = ${f3(avg)}`)}<p class="stepinfo"><code>KNeighborsClassifier(n_neighbors=${k}).fit(X, y).predict([[${g4(q[0])}, ${g4(q[1])}]])</code></p>`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ All ${k} nearest mango${k > 1 ? 'es say' : ' says'} <b>${r.win}</b>: a confident answer.`, `✅ Ella ${k} nearest mangoes-um <b>${r.win}</b> solludhu: urudhiyaana answer.`) : z === 'mid' ? L2(`⚠ <b>${r.win}</b> wins ${r.best} to ${k - r.best}. One neighbour more or less could change the answer.`, `⚠ <b>${r.win}</b> ${r.best}-ku ${k - r.best}-la jeyikkudhu. Oru neighbour kooda/kammi aanaa answer maaralaam.`) : L2(`❌ A ${r.best}–${r.best} <b>tie</b>. Our code gives it to the nearer neighbour's class (<b>${r.win}</b>); scikit-learn gives it to "Ripe" (first in sorted order). Use an odd k.`, `❌ ${r.best}–${r.best} <b>tie</b>. Namma code pakkathula irukura neighbour class-ku kudukkum (<b>${r.win}</b>); scikit-learn "Ripe"-ku (sorted order-la modhal) kudukkum. Odd k use pannunga.`)}</div>`;
        el.querySelector('.rk').innerHTML = `<table class="impact"><tr><th>${L2('rank', 'rank')}</th><th>${L2('mango', 'mango')}</th><th>(c, f)</th><th>Δc</th><th>Δf</th><th>d²</th><th>d</th><th>${L2('label', 'label')}</th><th>°Brix</th></tr>${r.rank.map((t, p) => { const x = MX[t.i]; return `<tr class="${p < k ? 'cur' : ''}"><td>${p + 1}</td><td>${MG[t.i][0]}</td><td>(${x[0]}, ${x[1]})</td><td>${g4(x[0] - q[0])}</td><td>${g4(x[1] - q[1])}</td><td>${g4(t.d * t.d)}</td><td>${f3(t.d)}</td><td>${labC(t.lab)}</td><td>${MS[t.i]}</td></tr>`; }).join('')}</table>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>k</th><th>${L2('neighbours', 'neighbours')}</th><th>${L2('votes', 'votes')}</th><th>ŷ</th><th>P(Ripe)</th><th>${L2('sweetness', 'sweetness')}</th><th>zone</th></tr>${[1, 2, 3, 4, 5, 6, 7, 8].map(kk => { const s = knnOf(MX, MY, q, kk); return `<tr class="${kk === k ? 'cur' : ''}"><td>${kk}</td><td>${s.top.map(t => MG[t.i][0]).join(' ')}</td><td>R ${s.counts.get('Ripe') || 0} · U ${s.counts.get('Unripe') || 0}</td><td>${labC(s.win)}</td><td>${f3((s.counts.get('Ripe') || 0) / kk)}</td><td>${f3(sum(s.top.map(t => MS[t.i])) / kk)}</td><td>${ZI[zone(s)]}</td></tr>`; }).join('')}</table>`;
      };
      const sc = MK.slider(el.querySelector('.sl'), { label: L2('colour of the new mango', 'pudhu mango colour'), min: 0.5, max: 9.5, step: 0.5, value: 5, fmt: v => v.toFixed(1), onInput: v => { q = [v, q[1]]; go(); } });
      const sf = MK.slider(el.querySelector('.sl'), { label: L2('firmness of the new mango', 'pudhu mango firmness'), min: 0.5, max: 9.5, step: 0.5, value: 5, fmt: v => v.toFixed(1), onInput: v => { q = [q[0], v]; go(); } });
      MK.slider(el.querySelector('.sl'), { label: L2('k (neighbours who vote)', 'k (vote podra neighbours)'), min: 1, max: 8, step: 1, value: 3, fmt: v => String(v), onInput: v => { k = v; go(); } });
      const svg = el.querySelector('.plothost svg');
      if (svg) svg.addEventListener('click', e => { const [x, y] = toData(svg, e, 0, 10, 0, 10); if (x < 0 || x > 10 || y < 0 || y > 10) return; sc.set(Math.min(9.5, Math.max(0.5, Math.round(x * 2) / 2))); sf.set(Math.min(9.5, Math.max(0.5, Math.round(y * 2) / 2))); });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · k = 1.</b> Only the nearest mango, C (1.414 away), decides: Unripe. One mango can be wrongly labelled, so k = 1 trusts a single opinion.', '<b>1 · k = 1.</b> Nearest mango C (1.414 thooram) mattum mudivu pannum: Unripe. Oru mango thappaa label aagirukkalaam, so k = 1 oru aal karuththa mattum nambum.'), tex: R`N_1 = \{C\} \Rightarrow \text{Unripe}`, draw: pic(QM, 1) },
        { t: L2('<b>2 · k = 3.</b> The circle grows to 2.236 and holds C, E and D. Ripe wins 2 to 1. This is the answer of the worked example.', '<b>2 · k = 3.</b> Circle 2.236 varaikkum valarndhu C, E, D-a vechukkudhu. Ripe 2-ku 1-la jeyikkudhu. Idhu worked example answer.'), tex: R`N_3 = \{C, E, D\} \Rightarrow \text{Ripe } 2 : 1`, draw: pic(QM, 3) },
        { t: L2('<b>3 · k = 4: a tie.</b> B (2.828, Unripe) joins: 2–2. Our code gives the tie to the nearest neighbour\'s class (Unripe); scikit-learn would say Ripe. Even k with two classes invites ties.', '<b>3 · k = 4: tie.</b> B (2.828, Unripe) serudhu: 2–2. Namma code tie-a nearest neighbour class-ku (Unripe) kudukkum; scikit-learn Ripe sollum. Rendu classes-ku even k tie-a koopidum.'), tex: R`N_4 = \{C, E, D, B\} \Rightarrow 2 : 2`, draw: pic(QM, 4) },
        { t: L2('<b>4 · k = 5.</b> F (3.606, Ripe) joins: Ripe 3, Unripe 2. P(Ripe) = 0.6.', '<b>4 · k = 5.</b> F (3.606, Ripe) serudhu: Ripe 3, Unripe 2. P(Ripe) = 0.6.'), tex: R`N_5 = \{C, E, D, B, F\} \Rightarrow \text{Ripe } 3 : 2`, draw: pic(QM, 5) },
        { t: L2('<b>5 · k = 7.</b> The far mangoes A and G (both Unripe, more than 4 away) join and flip the answer to Unripe 4 to 3. Too big a k lets far, unlike mangoes vote.', '<b>5 · k = 7.</b> Thoora irukura A, G (rendum Unripe, 4-ku mela thooram) serndhu answer-a Unripe 4-ku 3 nu maathudhu. Romba periya k thoora, vera maadhiri mangoes-ayum vote poda vidum.'), tex: R`N_7 \Rightarrow \text{Unripe } 4 : 3`, draw: pic(QM, 7) },
        { t: L2('<b>6 · The decision map.</b> Look at the background in each step: with k = 1 it bends around every single mango; with k = 5 the border is smoother. The border is the learnt rule.', '<b>6 · Decision map.</b> Ovvoru step-layum background paarunga: k = 1-la ovvoru mango-vaiyum suththi valaiyudhu; k = 5-la border smooth-aa irukku. Border dhaan kathukitta rule.'), tex: R`\text{border} = \{\mathbf{q} : \text{the vote changes}\}`, draw: pic(QM, 5) },
      ], { title: L2('How k changes the answer for q = (5, 5)', 'q = (5, 5)-ku k answer-a epdi maathudhu'), onEnd: go });
    } },

  { t: 'Which kind of learning? Sort 12 real problems', tag: 'Kinds of learning',
    intro: { word: 'Supervised (classification, regression), unsupervised, reinforcement', plain: 'Read what the data gives and what must come out. Answers given as names → classification. Answers given as amounts → regression. No answers at all → unsupervised. Only a reward after acting → reinforcement.',
      maths: `Supervised: data ${T(R`\{(\mathbf{x}_i, y_i)\}`)}; classification if ${T(R`y \in \{c_1, \dots, c_m\}`)}, regression if ${T(R`y \in \mathbb{R}`)}. Unsupervised: only ${T(R`\{\mathbf{x}_i\}`)}. Reinforcement: states ${T('s')}, actions ${T('a')}, rewards ${T('r')}.`,
      ml: 'Naming the kind of problem first tells you which models and which scores to use: accuracy for classification, error in units for regression (Topic 9).',
      eg: 'Tomato price → regression; spam → classification; customer groups → unsupervised; Ludo program → reinforcement.',
      tg: { plain: 'Data enna tharudhu, enna veliya varanum nu padinga. Answers perugal-aa → classification. Answers alavugal-aa → regression. Answers-e illa → unsupervised. Action-ku appuram reward mattum → reinforcement.',
        maths: `Supervised: data ${T(R`\{(\mathbf{x}_i, y_i)\}`)}; y classes list-la irundhaa classification, y oru real number-na regression. Unsupervised: ${T(R`\{\mathbf{x}_i\}`)} mattum. Reinforcement: states, actions, rewards.`,
        ml: 'Modhalla problem vagai-ku peru vechaa endha models, endha scores use pannanum nu theriyum: classification-ku accuracy, regression-ku units-la error (Topic 9).',
        eg: 'Tomato price → regression; spam → classification; customer groups → unsupervised; Ludo program → reinforcement.' } },
    say: 'For each problem press the kind you think it is. You see at once whether you are right and why. The verdict counts your score; the table at the bottom shows how you did on each kind.',
    say_tg: 'Ovvoru problem-kkum neenga ninaikkura vagai-a press pannunga. Sari-aa thappaa, yen nu udane theriyum. Verdict unga score-a ennum; keezha irukura table ovvoru vagai-layum epdi pannineenga nu kaattum.',
    widget(el){
      const KINDS = ['cls', 'reg', 'uns', 'rl'], ans = {};
      el.innerHTML = `<div class="mlgrid"><div><div class="probs"></div></div><div><div class="zv"></div><div class="mlwork"></div><div class="zlegend"><span class="z-ok">✅ ${L2('10 or more of 12 right', '12-la 10 illa adhukku mela sari')}</span><span class="z-mid">⚠ ${L2('7 to 9 right', '7 to 9 sari')}</span><span class="z-bad">❌ ${L2('6 or fewer right', '6 illa adhukku kammi sari')}</span></div><p><button class="btn" data-k="all">${L2('Show all answers', 'Ella answers-um kaattu')}</button> <button class="btn ghost" data-k="clr">${L2('Start again', 'Thirumba start')}</button></p></div></div><div class="outlab">${L2('Your score by kind', 'Vagai vaariyaa unga score')}</div><div class="imp"></div>`;
      const render = () => {
        el.querySelector('.probs').innerHTML = SORTQ.map((p, i) => `<div style="border:1px solid #e4e7ec;border-radius:10px;padding:8px 10px;margin:6px 0"><div><b>${i + 1}.</b> ${L2(p[0], p[1])}</div><div class="chips">${KINDS.map(kd => `<button data-i="${i}" data-a="${kd}" class="${ans[i] === kd ? 'on' : ''}">${L2(kindName[kd][0], kindName[kd][1])}</button>`).join('')}</div>${ans[i] ? `<div class="stepinfo">${ans[i] === p[2] ? '✅ ' : `❌ ${L2('Answer', 'Answer')}: <b>${L2(kindName[p[2]][0], kindName[p[2]][1])}</b>. `}${L2(p[3], p[4])}</div>` : ''}</div>`).join('');
        el.querySelectorAll('.probs button').forEach(b => b.onclick = () => { ans[+b.dataset.i] = b.dataset.a; render(); });
        const done = Object.keys(ans).length, right = Object.keys(ans).filter(i => ans[i] === SORTQ[i][2]).length;
        const z = right >= 10 ? 'ok' : right >= 7 ? 'mid' : 'bad';
        el.querySelector('.zv').innerHTML = done === 0 ? `<div class="zverdict z-mid">${L2('Answered 0 of 12. Start with problem 1.', '12-la 0 answer. Problem 1-la start pannunga.')}</div>` : `<div class="zverdict z-${done < 12 && z === 'bad' ? 'mid' : z}">${L2(`${ZI[z]} <b>${right} right</b> of ${done} answered (12 in all).`, `${ZI[z]} ${done} answer pannadhula <b>${right} sari</b> (mottham 12).`)} ${done === 12 ? (z === 'ok' ? L2('You can tell the kinds apart.', 'Vagaigalai pirichu solla theriyum.') : L2('Read the "why" lines and try again: first ask "is there an answer column?"', '"Yen" lines padichu thirumba try pannunga: modhalla "answer column irukka?" nu kelunga.')) : ''}</div>`;
        el.querySelector('.mlwork').innerHTML = `<ol class="mh-steps"><li><div class="mh-st">${L2('Is there an answer (label) column?', 'Answer (label) column irukka?')}</div><div class="mh-sm">${L2('No → unsupervised. Only a reward after acting → reinforcement.', 'Illa → unsupervised. Action-ku appuram reward mattum → reinforcement.')}</div></li><li><div class="mh-st">${L2('Yes: is each answer a name or an amount?', 'Irukku: ovvoru answer-um peru-aa alavu-aa?')}</div><div class="mh-sm">${L2('Name from a list → classification. Amount (half-way values make sense) → regression.', 'List-la oru peru → classification. Alavu (naduvula values-ku artham irukku) → regression.')}</div></li></ol>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('kind', 'vagai')}</th><th>${L2('problems', 'problems')}</th><th>${L2('answered', 'answer')}</th><th>${L2('right', 'sari')}</th></tr>${KINDS.map(kd => { const idx = SORTQ.map((p, i) => i).filter(i => SORTQ[i][2] === kd); const an = idx.filter(i => ans[i]).length, rt = idx.filter(i => ans[i] === kd).length; return `<tr class="${an && rt === idx.length ? 'cur' : ''}"><td>${L2(kindName[kd][0], kindName[kd][1])}</td><td>${idx.length}</td><td>${an}</td><td>${rt}</td></tr>`; }).join('')}</table>`;
      };
      el.querySelector('[data-k="all"]').onclick = () => { SORTQ.forEach((p, i) => { ans[i] = p[2]; }); render(); };
      el.querySelector('[data-k="clr"]').onclick = () => { Object.keys(ans).forEach(i => delete ans[i]); render(); };
      render();
    } },

  { t: 'kNN by hand: type your own table', tag: 'Exam working',
    intro: { word: 'The exam method for kNN', plain: 'An exam question gives a small table and a new example. You must show the difference in each feature, the squares, the sum, the square root, the sorted order, the k nearest and the vote (or the average). This calculator writes all of it for your numbers.',
      maths: `${T(R`d_i = \sqrt{\sum_j (x_{ij} - q_j)^2}`)}, sort ${T(R`d_{(1)} \le \dots \le d_{(n)}`)}, keep ${T('k')}, then ${T(R`\hat{y} = \text{majority}`)} (labels are names) or ${T(R`\hat{y} = \frac{1}{k}\sum y_i`)} (labels are numbers). With scaling: ${T(R`x' = \frac{x - \min}{\max - \min}`)} first, using the training rows' min and max.`,
      ml: 'This is exactly what KNeighborsClassifier / KNeighborsRegressor compute inside predict. Any number of features works: (5, 5) or (rain, pH, temperature).',
      eg: 'The 8 mangoes with q = 5 5 and k = 3: C 1.414, E 2, D 2.236 → Ripe. Change the labels to the sweetness numbers and it becomes regression: 15.0.',
      tg: { plain: 'Exam question oru chinna table-um oru pudhu example-um kudukkum. Ovvoru feature-layum difference, squares, sum, square root, sorted order, k nearest, vote (illa average) ellam kaattanum. Indha calculator unga numbers-ku ellathaiyum ezhudhum.',
        maths: `${T(R`d_i = \sqrt{\sum_j (x_{ij} - q_j)^2}`)}, sort, ${T('k')} vechukkonga, appuram majority (labels perugal-na) illa average (labels numbers-na). Scaling-na: modhalla ${T(R`x' = \frac{x - \min}{\max - \min}`)}, training rows-oda min, max vechu.`,
        ml: 'KNeighborsClassifier / KNeighborsRegressor predict-kulla idhe dhaan calculate pannum. Evlo features-um ok: (5, 5) illa (rain, pH, temperature).',
        eg: '8 mangoes, q = 5 5, k = 3: C 1.414, E 2, D 2.236 → Ripe. Labels-a sweetness numbers-aa maathunaa regression aagum: 15.0.' } },
    say: 'One training row per line: a name, then the feature values, then the label (a word for classification, a number for regression). Type the new example\'s features and k. Tick the box to min–max scale the features first. Every exam step appears below.',
    say_tg: 'Line-ku oru training row: peru, appuram feature values, appuram label (classification-ku oru word, regression-ku oru number). Pudhu example features-um k-um type pannunga. Modhalla features-a min–max scale panna box-a tick pannunga. Ovvoru exam step-um keezha varum.',
    widget(el){
      const DEF = MG.map(r => `${r[0]} ${r[1]} ${r[2]} ${r[3]}`).join('\n');
      el.innerHTML = `<div class="calcin"><label style="display:block">${L2('Training rows: name, features…, label', 'Training rows: peru, features…, label')}<br><textarea data-k="rows" rows="9" style="width:min(100%,26em);font-family:monospace">${DEF}</textarea></label><label>${L2('New example', 'Pudhu example')} <input data-k="q" value="5 5" style="width:9em"></label> <label>k <input data-k="k" type="number" min="1" value="3" style="width:4em"></label> <label><input type="checkbox" data-k="sc"> ${L2('min–max scale first', 'modhalla min–max scale')}</label></div><div class="mlwork"></div>`;
      const qs = s => el.querySelector(`[data-k="${s}"]`);
      const go = () => {
        const box = el.querySelector('.mlwork'), rows = parseRows(qs('rows').value), q0 = qs('q').value.split(/[\s,;]+/).filter(Boolean).map(Number), k = Math.round(+qs('k').value), sc = qs('sc').checked;
        const m = q0.length;
        if (!m || q0.some(v => !Number.isFinite(v))) { box.innerHTML = `<p>${L2('Type the new example as numbers, for example 5 5.', 'Pudhu example-a numbers-aa type pannunga, eg 5 5.')}</p>`; return; }
        const bad = rows.find(r => r.length !== m + 2 || r.slice(1, m + 1).some(v => !Number.isFinite(+v)));
        if (!rows.length || bad) { box.innerHTML = `<p>${L2(`Every row needs a name, ${m} number${m > 1 ? 's' : ''} and a label.`, `Ovvoru row-kkum oru peru, ${m} number${m > 1 ? 's' : ''}, oru label venum.`)}${bad ? ` <code>${esc2(bad.join(' '))}</code>` : ''}</p>`; return; }
        if (!(k >= 1 && k <= rows.length)) { box.innerHTML = `<p>${L2(`k must be between 1 and ${rows.length} (the number of rows).`, `k 1-kkum ${rows.length}-kkum (rows ennikkai) naduvula irukkanum.`)}</p>`; return; }
        const names = rows.map(r => r[0]), X0 = rows.map(r => r.slice(1, m + 1).map(Number)), Y = rows.map(r => r[m + 1]);
        const reg = Y.every(v => Number.isFinite(+v));
        const lo = [...Array(m)].map((_, j) => Math.min(...X0.map(x => x[j]))), hi = [...Array(m)].map((_, j) => Math.max(...X0.map(x => x[j])));
        const scl = v => v.map((x, j) => hi[j] > lo[j] ? (x - lo[j]) / (hi[j] - lo[j]) : 0);
        const X = sc ? X0.map(scl) : X0, q = sc ? scl(q0) : q0;
        const nv = v => sc ? f4(v) : g4(v);
        const D = X.map((x, i) => { const df = x.map((v, j) => v - q[j]), s2 = sum(df.map(d => d * d)); return { i, df, s2, d: Math.sqrt(s2), lab: Y[i] }; });
        const R2 = D.slice().sort((a, b) => a.d - b.d || (String(a.lab) < String(b.lab) ? -1 : String(a.lab) > String(b.lab) ? 1 : 0)), top = R2.slice(0, k);
        let h = '<ol class="mh-steps">', step = 0;
        if (sc) h += `<li><div class="mh-st">${L2('Min and max of each feature (training rows), then scale every value:', 'Ovvoru feature-oda min, max (training rows), appuram ovvoru value-vaiyum scale pannunga:')}</div><div class="mh-sm">${tex(lo.map((l, j) => `x_{${j + 1}}:\\ \\min = ${g4(l)},\\ \\max = ${g4(hi[j])}`).join(';\\quad '))}</div><div class="mh-sm">${tex(`\\mathbf{q}' = (${q0.map((v, j) => hi[j] > lo[j] ? `\\tfrac{${g4(v)} - ${g4(lo[j])}}{${g4(hi[j] - lo[j])}}` : '0').join(',\\ ')}) = (${q.map(f4).join(',\\ ')})`)}</div></li>`, step++;
        h += `<li><div class="mh-st">${L2('Difference in each feature, squares, sum, square root:', 'Ovvoru feature-layum difference, squares, sum, square root:')}</div><table class="t mini"><tr><th>${L2('row', 'row')}</th>${q.map((_, j) => `<th>Δ${j + 1}</th>`).join('')}<th>d²</th><th>d</th><th>${L2('label', 'label')}</th></tr>${D.map(t => `<tr><td>${esc2(names[t.i])}</td>${t.df.map(v => `<td>${nv(v)}</td>`).join('')}<td>${nv(t.s2)}</td><td>${f3(t.d)}</td><td>${esc2(t.lab)}</td></tr>`).join('')}</table><div class="mh-sm">${tex(`d_{\\text{${tx(names[0])}}} = \\sqrt{${D[0].df.map(v => `(${nv(v)})^2`).join(' + ')}} = \\sqrt{${nv(D[0].s2)}} = ${f3(D[0].d)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Sort by distance, nearest first:', 'Distance-aal sort, nearest modhalla:')}</div><div class="mh-sm">${R2.map((t, p) => `${p < k ? '<b>' : ''}${esc2(names[t.i])} (${f3(t.d)})${p < k ? '</b>' : ''}`).join(' &lt; ')}</div></li>`;
        h += `<li><div class="mh-st">${L2(`Keep the k = ${k} nearest:`, `k = ${k} nearest vechukkonga:`)}</div><div class="mh-sm">${top.map(t => `${esc2(names[t.i])} → ${esc2(t.lab)}`).join(', ')}</div></li>`;
        let ansTxt;
        if (reg){
          const vals = top.map(t => +t.lab), avg = sum(vals) / k;
          h += `<li><div class="mh-st">${L2('The labels are numbers: regression, take the average:', 'Labels numbers: regression, average edunga:')}</div><div class="mh-sm">${tex(`\\hat{y} = \\tfrac{${vals.map(g4).join(' + ')}}{${k}} = \\tfrac{${g4(sum(vals))}}{${k}} = ${f3(avg)}`)}</div></li>`;
          ansTxt = `ŷ = ${f3(avg)}`;
        } else {
          const v = voteOf(top.map(t => t.lab)), sorted = [...v.counts.keys()].sort(), skl = sorted.find(c => v.counts.get(c) === v.best);
          h += `<li><div class="mh-st">${L2('The labels are words: classification, count the votes:', 'Labels words: classification, votes-a ennunga:')}</div><div class="mh-sm">${[...v.counts.entries()].map(([c, n]) => `${esc2(c)}: ${n} (${f3(n / k)})`).join(', ')}</div>${v.tie ? `<div class="mh-sm">${L2(`A tie. The nearest neighbour\'s class wins with our rule: <b>${esc2(v.win)}</b>. scikit-learn picks the first in sorted order: <b>${esc2(skl)}</b>.`, `Tie. Namma rule-la nearest neighbour class jeyikkum: <b>${esc2(v.win)}</b>. scikit-learn sorted order-la modhal: <b>${esc2(skl)}</b>.`)}</div>` : ''}</li>`;
          ansTxt = `ŷ = ${esc2(v.win)}${v.tie ? ' (tie)' : ''}`;
        }
        h += `</ol><div class="mh-ans">${ansTxt}</div><p class="stepinfo"><code>${reg ? 'KNeighborsRegressor' : 'KNeighborsClassifier'}(n_neighbors=${k}).fit(X, y).predict([[${q0.map(g4).join(', ')}]])</code>${sc ? ' ' + L2('after MinMaxScaler on X and q', 'X, q-ku MinMaxScaler-ku appuram') : ''}</p>`;
        box.innerHTML = h;
      };
      ['rows', 'q', 'k'].forEach(s => qs(s).oninput = go);
      qs('sc').onchange = go;
      go();
    } },

  { t: 'Feature scaling: does one feature drown the other?', tag: 'Min–max scaling',
    intro: { word: 'Feature scaling (min–max)', plain: 'Distance adds the squared gaps of all features. A feature written with big numbers (grams, rupees) has big gaps and decides alone. Min–max scaling squeezes every feature into 0 to 1 so each one gets a fair say.',
      maths: `${T(R`x' = \frac{x - \min}{\max - \min}`)}; ${T(R`d^2 = \underbrace{(\Delta c)^2}_{\text{colour part}} + \underbrace{(\Delta w)^2}_{\text{weight part}}`)}. The share of the bigger part shows whether one feature decides alone.`,
      ml: 'Scale before any distance-based model (kNN, clustering, and later neural networks train better too). Fit the min and max on training data only: MinMaxScaler().fit(X_train).',
      eg: 'Q = (8, 250 g): raw d(Q, P) = 7.810, d(Q, R) = 40.012 → P (Unripe). Scaled: 0.669 and 0.415 → R (Ripe).',
      tg: { plain: 'Distance ella features-oda squared gaps-ayum add pannum. Periya numbers-la ezhudhuna feature (grams, rupees) periya gaps tharum, thaniyaa mudivu pannum. Min–max scaling ovvoru feature-ayum 0 to 1-kulla adakkum, so ellarukkum nyaayamaana pangu.',
        maths: `${T(R`x' = \frac{x - \min}{\max - \min}`)}; d² = colour part + weight part. Periya part-oda share oru feature thaniyaa mudivu pannudhaa nu kaattum.`,
        ml: 'Endha distance-based model-kkum (kNN, clustering; appuram neural networks-um nalla train aagum) munnaadi scale pannunga. Min, max-a training data-la mattum fit pannunga: MinMaxScaler().fit(X_train).',
        eg: 'Q = (8, 250 g): raw d(Q, P) = 7.810, d(Q, R) = 40.012 → P (Unripe). Scaled: 0.669, 0.415 → R (Ripe).' } },
    say: 'Two labelled mangoes: P = (colour 2, 255 g) Unripe and R = (colour 9, 290 g) Ripe. Move the new mango Q. Choose the unit of the weight, or tick min–max scaling. The bars show how much of each squared distance comes from colour and how much from weight.',
    say_tg: 'Rendu labelled mangoes: P = (colour 2, 255 g) Unripe, R = (colour 9, 290 g) Ripe. Pudhu mango Q-va nagatthunga. Weight-oda unit choose pannunga, illa min–max scaling tick pannunga. Ovvoru squared distance-layum evlo colour-la irundhu, evlo weight-la irundhu nu bars kaattum.',
    widget(el){
      const UNITS = [['g', 1], ['kg', 0.001], ['mg', 1000]], PP = [2, 255], RR = [9, 290];
      let u = 0, mm = false, qc = 8, qw = 250;
      el.innerHTML = `<div class="chips">${UNITS.map((x, i) => `<button data-u="${i}">${L2('weight in', 'weight')} ${x[0]}</button>`).join('')}</div><label class="stepinfo" style="display:block;margin:6px 0"><input type="checkbox" data-k="mm"> ${L2('min–max scale both features (colour 1–10, weight 200–300 g)', 'rendu features-ayum min–max scale (colour 1–10, weight 200–300 g)')}</label><div class="mlgrid"><div><div class="bars"></div><div class="zlegend"><span class="z-ok">✅ ${L2('both features count (bigger part ≤ 80%)', 'rendu features-um count aagum (periya part ≤ 80%)')}</span><span class="z-mid">⚠ ${L2('one feature gives 80–95%', 'oru feature 80–95% tharudhu')}</span><span class="z-bad">❌ ${L2('one feature gives over 95%: the other is ignored', 'oru feature 95%-ku mela: innonnu kandukkapadala')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('The same Q in every unit (impact table)', 'Ore Q, ella unit-layum (impact table)')}</div><div class="imp"></div>`;
      const calc = (uu, sc) => {
        const f = sc ? (c, w) => [(c - 1) / 9, (w - 200) / 100] : (c, w) => [c, w * UNITS[uu][1]];
        const Q = f(qc, qw), P = f(...PP), Rv = f(...RR);
        const part = A => [(A[0] - Q[0]) ** 2, (A[1] - Q[1]) ** 2];
        const pP = part(P), pR = part(Rv), dP = Math.sqrt(pP[0] + pP[1]), dR = Math.sqrt(pR[0] + pR[1]);
        const sc_ = pP[0] + pR[0], sw = pP[1] + pR[1], share = Math.max(sc_, sw) / ((sc_ + sw) || 1), big = sw > sc_ ? 'weight' : 'colour';
        return { Q, P, Rv, pP, pR, dP, dR, near: dP < dR ? 'P' : 'R', yhat: dP < dR ? 'Unripe' : 'Ripe', share, big };
      };
      const zone = s => s <= 0.8 ? 'ok' : s <= 0.95 ? 'mid' : 'bad';
      const bar = (lab, pr) => { const t = pr[0] + pr[1] || 1; return `<div style="margin:6px 0"><div class="stepinfo">${lab}: d² = ${g4(pr[0] + pr[1])}</div><div style="display:flex;height:22px;border-radius:6px;overflow:hidden;border:1px solid #d0d5dd;max-width:420px"><div style="width:${pr[0] / t * 100}%;background:#6d4bc2"></div><div style="width:${pr[1] / t * 100}%;background:#d97706"></div></div><div class="stepinfo">${L2('colour', 'colour')} ${f3(pr[0] / t * 100)}% · ${L2('weight', 'weight')} ${f3(pr[1] / t * 100)}%</div></div>`; };
      const go = () => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', !mm && +b.dataset.u === u));
        const c = calc(u, mm), z = zone(c.share), un = mm ? '' : UNITS[u][0];
        el.querySelector('.bars').innerHTML = `<p class="stepinfo"><span style="color:#6d4bc2">■</span> ${L2('colour part', 'colour part')} &nbsp; <span style="color:#d97706">■</span> ${L2('weight part', 'weight part')}</p>${bar('Q to P', c.pP)}${bar('Q to R', c.pR)}`;
        const fx = v => mm ? f4(v) : g4(v);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('nearest', 'nearest')}: ${c.near} → ${labC(c.yhat)}</div>${tex(`Q = (${fx(c.Q[0])},\\ ${fx(c.Q[1])}),\\ P = (${fx(c.P[0])},\\ ${fx(c.P[1])}),\\ R = (${fx(c.Rv[0])},\\ ${fx(c.Rv[1])})`)}${tex(`d(Q,P) = \\sqrt{${fx(c.pP[0])} + ${fx(c.pP[1])}} = ${f3(c.dP)}`)}${tex(`d(Q,R) = \\sqrt{${fx(c.pR[0])} + ${fx(c.pR[1])}} = ${f3(c.dR)}`)}<p class="stepinfo">${mm ? L2('scaled: colour′ = (c − 1) / 9, weight′ = (w − 200) / 100', 'scaled: colour′ = (c − 1) / 9, weight′ = (w − 200) / 100') : L2(`raw values, weight in ${un}`, `raw values, weight ${un}-la`)}</p>`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ Both features count: the bigger part (${c.big}) gives ${f3(c.share * 100)}% of the squared gaps.`, `✅ Rendu features-um count aagudhu: periya part (${c.big}) squared gaps-la ${f3(c.share * 100)}%.`) : z === 'mid' ? L2(`⚠ <b>${c.big}</b> gives ${f3(c.share * 100)}% of the squared gaps; the other feature barely counts.`, `⚠ <b>${c.big}</b> squared gaps-la ${f3(c.share * 100)}%; innoru feature kittatthatta count aagala.`) : L2(`❌ <b>${c.big}</b> gives ${f3(c.share * 100)}% of the squared gaps: it decides alone, only because of its unit. Scale the features.`, `❌ <b>${c.big}</b> squared gaps-la ${f3(c.share * 100)}%: unit-naala mattum adhu thaniyaa mudivu pannudhu. Features-a scale pannunga.`)}</div>`;
        const opts = [[0, false, 'g'], [1, false, 'kg'], [2, false, 'mg'], [0, true, 'min–max']];
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('features', 'features')}</th><th>d(Q, P)</th><th>d(Q, R)</th><th>${L2('nearest', 'nearest')}</th><th>ŷ</th><th>${L2('bigger part', 'periya part')}</th><th>zone</th></tr>${opts.map(([uu, sc, nm]) => { const o = calc(uu, sc); return `<tr class="${(sc && mm) || (!sc && !mm && uu === u) ? 'cur' : ''}"><td>${nm}</td><td>${f3(o.dP)}</td><td>${f3(o.dR)}</td><td>${o.near}</td><td>${labC(o.yhat)}</td><td>${o.big} ${f3(o.share * 100)}%</td><td>${ZI[zone(o.share)]}</td></tr>`; }).join('')}</table>`;
      };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { u = +b.dataset.u; mm = false; el.querySelector('[data-k="mm"]').checked = false; go(); });
      el.querySelector('[data-k="mm"]').onchange = e => { mm = e.target.checked; go(); };
      MK.slider(el.querySelector('.sl'), { label: L2('colour of Q', 'Q colour'), min: 1, max: 10, step: 0.5, value: qc, fmt: v => v.toFixed(1), onInput: v => { qc = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: L2('weight of Q (g)', 'Q weight (g)'), min: 200, max: 300, step: 5, value: qw, fmt: v => String(v), onInput: v => { qw = v; go(); } });
      go();
    } },

  { t: 'Choose k on held-out mangoes', tag: 'Preview of Topic 9',
    intro: { word: 'Held-out data and the choice of k', plain: 'Train on 16 labelled mangoes, keep 8 other labelled mangoes aside, and count how many of those 8 each k sorts correctly. The k with the best held-out score is the one to use. The score on the training mangoes themselves is too kind.',
      maths: `${T(R`\text{accuracy}(k) = \frac{\#\{\hat{y}_i = y_i\}}{8}`)} on the held-out mangoes. On the training mangoes with ${T('k = 1')} every mango finds itself at distance 0, so ${T(R`\text{accuracy} = 1`)} always.`,
      ml: 'k is a hyperparameter: it is not learnt by fit, we choose it on data the model has not seen. Topic 9 does this properly with train / validation / test splits and cross-validation.',
      eg: 'k = 1: training 1.0, held-out 0.625. k = 5: held-out 1.0 (best). k = 15: held-out 0.5.',
      tg: { plain: '16 labelled mangoes-la train panni, vera 8 labelled mangoes-a thaniya vechu, ovvoru k-um andha 8-la evlo sariyaa sort pannudhu nu ennunga. Best held-out score kudukkura k-a use pannunga. Training mangoes-laye score romba nalladhaa theriyum.',
        maths: `Held-out mangoes-la accuracy(k) = sari aanadhu ÷ 8. Training mangoes-la k = 1-na ovvoru mango-vum thannaiye distance 0-la kandupidikkum, so accuracy eppovum 1.`,
        ml: 'k oru hyperparameter: fit adha kathukkaadhu, model paakkaadha data-la naama choose pannrom. Topic 9 idha train / validation / test splits, cross-validation-oda sariyaa pannum.',
        eg: 'k = 1: training 1.0, held-out 0.625. k = 5: held-out 1.0 (best). k = 15: held-out 0.5.' } },
    say: 'Move k (odd values 1 to 15). The blue dashed line is the score on the 16 training mangoes, the red line the score on the 8 held-out mangoes. The table shows what happens to each held-out mango.',
    say_tg: 'k-a nagatthunga (odd values 1 to 15). Blue dashed line = 16 training mangoes-la score, red line = 8 held-out mangoes-la score. Ovvoru held-out mango-kkum enna aagudhu nu table kaattum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('held-out accuracy ≥ 0.875 (7 or 8 of 8)', 'held-out accuracy ≥ 0.875 (8-la 7 illa 8)')}</span><span class="z-mid">⚠ ${L2('0.7 to 0.875', '0.7 to 0.875')}</span><span class="z-bad">❌ ${L2('below 0.7', '0.7-ku keezha')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('The 8 held-out mangoes with this k', 'Indha k-la 8 held-out mangoes')}</div><div class="vt"></div><div class="outlab">${L2('Every k (impact table)', 'Ella k-um (impact table)')}</div><div class="imp"></div>`;
      const tr = KS.map(k => accOf(TRX, TRY, k)), va = KS.map(k => accOf(VAX, VAY, k));
      const lin = ys => x => { if (x < KS[0] || x > KS[KS.length - 1]) return NaN; let i = 0; while (i < KS.length - 2 && x > KS[i + 1]) i++; const t = (x - KS[i]) / (KS[i + 1] - KS[i]); return ys[i] + t * (ys[i + 1] - ys[i]); };
      const HB = [{ y1: 0.875, y2: 1.08, color: ZCOL.ok, label: '✅' }, { y1: 0.7, y2: 0.875, color: ZCOL.mid, label: '⚠' }, { y1: 0, y2: 0.7, color: ZCOL.bad, label: '❌' }];
      const zone = a => a >= 0.875 - 1e-9 ? 'ok' : a >= 0.7 ? 'mid' : 'bad';
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 16], y: [0, 1.08], xlabel: 'k (number of neighbours)', ylabel: 'accuracy', hbands: HB });
      let k = 5;
      const go = () => {
        const i = KS.indexOf(k), a = va[i], z = zone(a);
        pl.draw({ hbands: HB, fns: [{ f: lin(tr), color: '#2e44b8', width: 2.5, dash: true, label: 'training (16)' }, { f: lin(va), color: '#c9403a', width: 3, label: 'held-out (8)' }], points: KS.map((kk, j) => ({ x: kk, y: tr[j], color: '#2e44b8', r: 4 })).concat(KS.map((kk, j) => ({ x: kk, y: va[j], color: '#c9403a', r: 5 }))), vlines: [{ x: k, label: `k = ${k}` }] });
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${L2('held-out', 'held-out')} ${g4(a)}</div>${tex(`\\text{held-out} = \\tfrac{${Math.round(a * 8)}}{8} = ${g4(a)},\\qquad \\text{training} = \\tfrac{${Math.round(tr[i] * 16)}}{16} = ${g4(tr[i])}`)}<p class="stepinfo"><code>KNeighborsClassifier(n_neighbors=${k}).fit(train_X, train_y).score(val_X, val_y)</code></p>`;
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${k === 1 ? L2(`❌ k = 1 scores ${g4(tr[i])} on its own training mangoes (each finds itself) but only ${g4(a)} on new ones: it memorises, including the noise.`, `❌ k = 1 adhoda training mangoes-la ${g4(tr[i])} (ovvonnum thannaiye kandupidikkum), aana pudhusa ${g4(a)} dhaan: noise-oda serthu manappaadam pannudhu.`) : z === 'ok' ? L2(`✅ k = ${k} sorts ${Math.round(a * 8)} of the 8 new mangoes correctly. ${a === 1 ? 'The best k here.' : ''}`, `✅ k = ${k} 8 pudhu mangoes-la ${Math.round(a * 8)} sariyaa sort pannudhu. ${a === 1 ? 'Inga best k.' : ''}`) : z === 'mid' ? L2(`⚠ k = ${k}: ${Math.round(a * 8)} of 8 right. Usable, but another k does better.`, `⚠ k = ${k}: 8-la ${Math.round(a * 8)} sari. Paravaa illa, aana vera k nalla pannudhu.`) : L2(`❌ k = ${k}: only ${Math.round(a * 8)} of 8. With so many voters, far mangoes swamp the near ones and the answer drifts to the majority class (9 of 16 training mangoes are Ripe).`, `❌ k = ${k}: 8-la ${Math.round(a * 8)} dhaan. Ivlo voters-la thoora mangoes pakkathu mangoes-a moozhgadikkum, answer majority class pakkam pogum (16-la 9 Ripe).`)}</div>`;
        el.querySelector('.vt').innerHTML = `<table class="impact"><tr><th>${L2('mango', 'mango')}</th><th>(c, f)</th><th>${L2('true', 'unmai')}</th><th>${L2(`votes of the ${k} nearest`, `${k} nearest votes`)}</th><th>ŷ</th><th></th></tr>${VAX.map((v, j) => { const r = knnOf(TRX, TRY, v, k), ok = r.win === VAY[j]; return `<tr class="${ok ? '' : 'cur'}"><td>V${j + 1}</td><td>(${v[0]}, ${v[1]})</td><td>${labC(VAY[j])}</td><td>R ${r.counts.get('Ripe') || 0} · U ${r.counts.get('Unripe') || 0}</td><td>${labC(r.win)}</td><td>${ok ? '✅' : '❌'}</td></tr>`; }).join('')}</table><p class="stepinfo">${L2('Highlighted rows = mistakes.', 'Highlight aana rows = thappugal.')}</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>k</th><th>${L2('training (16)', 'training (16)')}</th><th>${L2('held-out (8)', 'held-out (8)')}</th><th>zone</th></tr>${KS.map((kk, j) => `<tr class="${kk === k ? 'cur' : ''}"><td>${kk}</td><td>${g4(tr[j])}</td><td>${g4(va[j])}</td><td>${ZI[zone(va[j])]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'k', min: 1, max: 15, step: 2, value: k, fmt: v => String(v), onInput: v => { k = v; go(); } });
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'kNN by hand in plain Python: Murugan\'s mango (5, 5)', kind: 'Data written in the code',
    say: 'The whole worked example as a short program, with the 8 mangoes <b>written into the code</b>. No library: a loop for the distances, <code>sort()</code>, a slice and a dictionary for the vote. Press <b>Trace step by step</b> and watch <code>dists</code> fill up and <code>votes</code> count.',
    say_tg: 'Mottha worked example oru chinna program-aa, 8 mangoes <b>code-laye ezhudhirukku</b>. Library illa: distances-ku oru loop, <code>sort()</code>, oru slice, vote-ku oru dictionary. <b>Trace step by step</b> press panni <code>dists</code> nirambaradhaiyum <code>votes</code> ennuradhaiyum paarunga.',
    code: `import math

names = ["A", "B", "C", "D", "E", "F", "G", "H"]
X = [[2, 8], [3, 7], [4, 6], [6, 3], [7, 5], [8, 3], [3, 9], [9, 2]]
y = ["Unripe", "Unripe", "Unripe", "Ripe", "Ripe", "Ripe", "Unripe", "Ripe"]
sweet = [8, 10, 12, 17, 16, 18, 7, 19]
q = [5, 5]

dists = []
for i in range(len(X)):
    d = math.sqrt((X[i][0] - q[0]) ** 2 + (X[i][1] - q[1]) ** 2)
    dists.append((d, names[i], y[i], sweet[i]))
    print(names[i], X[i], "d =", round(d, 3), y[i])

dists.sort()
print("nearest first:", [n for d, n, lab, s in dists])

for k in [1, 3, 5]:
    top = dists[:k]
    votes = {}
    for d, n, lab, s in top:
        votes[lab] = votes.get(lab, 0) + 1
    guess = max(votes, key=votes.get)
    sweetness = sum(s for d, n, lab, s in top) / k
    print("k =", k, votes, "->", guess, "| sweetness", round(sweetness, 2))`,
    vars: [['X', 'the 8 feature vectors (colour, firmness)', 'written in the code', 'A = (2, 8) … H = (9, 2)'], ['q', 'the new mango', 'written in the code', 'q = (5, 5)'], ['d', 'distance from one mango to q', '<code>math.sqrt</code> of the two squared differences', 'd_A = √18 = 4.243'], ['dists', 'list of (distance, name, label, sweetness)', 'one tuple appended per mango, then sorted', 'C 1.414, E 2, D 2.236, …'], ['top', 'the k nearest tuples', '<code>dists[:k]</code>', 'k = 3: C, E, D'], ['votes', 'label → count', '<code>votes.get(lab, 0) + 1</code>', '{Unripe: 1, Ripe: 2}'], ['guess', 'the predicted label', '<code>max(votes, key=votes.get)</code>', 'Ripe'], ['sweetness', 'kNN regression of °Brix', 'sum of the k sweetness values ÷ k', '(12 + 16 + 17) / 3 = 15.0']],
    vars_tg: [['8 feature vectors (colour, firmness)', 'code-la ezhudhirukku'], ['pudhu mango', 'code-la ezhudhirukku'], ['oru mango-la irundhu q-ku distance', 'rendu squared differences-oda <code>math.sqrt</code>'], ['(distance, peru, label, sweetness) list', 'mango-ku oru tuple append, appuram sort'], ['k nearest tuples', '<code>dists[:k]</code>'], ['label → count', '<code>votes.get(lab, 0) + 1</code>'], ['predict panna label', '<code>max(votes, key=votes.get)</code>'], ['°Brix-ku kNN regression', 'k sweetness values sum ÷ k']],
    help: { problem: 'Classify the new mango q = (5, 5) with kNN for k = 1, 3 and 5, and predict its sweetness.',
      formulas: [[R`d_i = \sqrt{(x_{i1} - 5)^2 + (x_{i2} - 5)^2}`, L2s('distance of each mango to q', 'ovvoru mango-vum q-ku distance')], [R`\hat{y} = \text{majority of } N_k,\qquad \hat{s} = \tfrac{1}{k}\sum_{i \in N_k} s_i`, L2s('vote and average', 'vote, average')]],
      steps: [['Distances A … H.', R`4.243,\ 2.828,\ 1.414,\ 2.236,\ 2.0,\ 3.606,\ 4.472,\ 5.0`], ['Sorted names.', R`C, E, D, B, F, A, G, H`], ['k = 1: C only.', R`\text{Unripe},\ \hat{s} = 12`], ['k = 3: C, E, D.', R`\text{Ripe } 2 : 1,\ \hat{s} = 45/3 = 15.0`], ['k = 5: C, E, D, B, F.', R`\text{Ripe } 3 : 2,\ \hat{s} = 73/5 = 14.6`]],
      answer: 'k = 1 → Unripe (12); k = 3 → Ripe (15.0); k = 5 → Ripe (14.6).',
      tg: { problem: 'Pudhu mango q = (5, 5)-a k = 1, 3, 5-ku kNN-aal classify panni, adhoda sweetness predict pannunga.',
        steps: ['A … H distances.', 'Sorted names.', 'k = 1: C mattum.', 'k = 3: C, E, D.', 'k = 5: C, E, D, B, F.'],
        answer: 'k = 1 → Unripe (12); k = 3 → Ripe (15.0); k = 5 → Ripe (14.6).' } } },

  { t: 'The same kNN with numpy arrays, plus a scaling check', kind: 'Library: numpy',
    say: 'numpy does the subtraction for all 8 rows at once: <code>X - q</code> is an 8 × 2 table of differences. <code>argsort</code> gives the row numbers nearest first, and <code>np.unique</code> counts the votes. The last lines repeat the scaling example of the slides with <code>np.linalg.norm</code>.',
    say_tg: 'numpy 8 rows-kkum ore thadava subtract pannum: <code>X - q</code> differences-oda 8 × 2 table. <code>argsort</code> nearest modhalla row numbers tharum, <code>np.unique</code> votes-a ennum. Kadaisi lines slides-la irukura scaling example-a <code>np.linalg.norm</code>-oda thirumba pannum.',
    code: `import numpy as np

X = np.array([[2, 8], [3, 7], [4, 6], [6, 3], [7, 5], [8, 3], [3, 9], [9, 2]])
y = np.array(["Unripe", "Unripe", "Unripe", "Ripe", "Ripe", "Ripe", "Unripe", "Ripe"])
sweet = np.array([8, 10, 12, 17, 16, 18, 7, 19])
q = np.array([5, 5])

diff = X - q                              # one subtraction per row and column
d = np.sqrt((diff ** 2).sum(axis=1))      # square, add across the row, root
print("distances:", d.round(3))
order = np.argsort(d)                     # row numbers, nearest first
print("order:", order)

k = 3
near = order[:k]
print("nearest labels:", y[near])
labels, counts = np.unique(y[near], return_counts=True)
print("votes:", {str(l): int(c) for l, c in zip(labels, counts)})
print("prediction:", labels[np.argmax(counts)])
print("sweetness:", sweet[near].mean())

# scaling preview: colour (1 to 10) and weight (200 to 300 g)
Q = np.array([8, 250])
P = np.array([2, 255])
R = np.array([9, 290])
lo = np.array([1, 200])
hi = np.array([10, 300])

def scale(v):
    return (v - lo) / (hi - lo)

print("raw distances   :", np.linalg.norm(Q - P).round(3), np.linalg.norm(Q - R).round(3))
print("scaled distances:", np.linalg.norm(scale(Q) - scale(P)).round(3), np.linalg.norm(scale(Q) - scale(R)).round(3))`,
    vars: [['diff', '8 × 2 table of differences', '<code>X - q</code> (broadcasting: q is subtracted from every row)', 'A: (−3, 3), C: (−1, 1), …'], ['d', 'the 8 distances', 'square, <code>sum(axis=1)</code> across each row, square root', '4.243, 2.828, 1.414, …'], ['order', 'row numbers sorted by distance', '<code>np.argsort(d)</code>', '[2 4 3 1 5 0 6 7] = C, E, D, B, F, A, G, H'], ['near', 'the k = 3 nearest rows', '<code>order[:k]</code>', '[2 4 3]'], ['labels, counts', 'the classes and their votes', '<code>np.unique(..., return_counts=True)</code>', 'Ripe 2, Unripe 1'], ['scale(v)', 'min–max scaling', '(v − lo) / (hi − lo), element by element', 'Q → (0.778, 0.5)'], ['np.linalg.norm', 'length of a vector = Euclidean distance', 'square root of the sum of squares', 'raw 7.81 and 40.012; scaled 0.669 and 0.415']],
    vars_tg: [['differences-oda 8 × 2 table', '<code>X - q</code> (broadcasting: ovvoru row-la irundhum q kazhiyum)'], ['8 distances', 'square, ovvoru row-layum <code>sum(axis=1)</code>, square root'], ['distance-aal sort aana row numbers', '<code>np.argsort(d)</code>'], ['k = 3 nearest rows', '<code>order[:k]</code>'], ['classes, avanga votes', '<code>np.unique(..., return_counts=True)</code>'], ['min–max scaling', '(v − lo) / (hi − lo), element by element'], ['vector length = Euclidean distance', 'squares sum-oda square root']],
    help: { problem: 'Repeat the kNN of (5, 5) with arrays, then compare raw and min–max scaled distances for Q = (8, 250), P = (2, 255), R = (9, 290).',
      formulas: [[R`\mathbf{d} = \sqrt{\textstyle\sum_{\text{axis}=1} (X - \mathbf{q})^2}`, L2s('all 8 distances in one line', 'ella 8 distances oru line-la')], [R`x' = \frac{x - \text{lo}}{\text{hi} - \text{lo}}`, L2s('min–max scaling', 'min–max scaling')]],
      steps: [['Differences, squares and sums for A and C.', R`A: 9 + 9 = 18,\quad C: 1 + 1 = 2`], ['argsort of the distances.', R`[2, 4, 3, 1, 5, 0, 6, 7]`], ['The first 3 rows vote.', R`\text{Unripe}, \text{Ripe}, \text{Ripe} \Rightarrow \text{Ripe}`], ['Raw distances Q to P and Q to R.', R`\sqrt{36 + 25} = 7.81,\quad \sqrt{1 + 1600} = 40.012`], ['Scaled distances.', R`\sqrt{0.6667^2 + 0.05^2} = 0.669,\quad \sqrt{0.1111^2 + 0.4^2} = 0.415`]],
      answer: 'Ripe with sweetness 15.0; raw scaling picks P (7.81 < 40.012), min–max picks R (0.415 < 0.669).',
      tg: { problem: '(5, 5)-oda kNN-a arrays-oda thirumba pannunga, appuram Q = (8, 250), P = (2, 255), R = (9, 290)-ku raw, min–max scaled distances compare pannunga.',
        steps: ['A, C-ku differences, squares, sums.', 'Distances-oda argsort.', 'First 3 rows vote podum.', 'Q to P, Q to R raw distances.', 'Scaled distances.'],
        answer: 'Ripe, sweetness 15.0; raw P-a edukkum (7.81 < 40.012), min–max R-a edukkum (0.415 < 0.669).' } } },

  { t: 'scikit-learn: KNeighborsClassifier fit / predict, and the regressor', kind: 'Library: scikit-learn',
    say: 'The same model in four lines of scikit-learn. <code>kneighbors</code> shows which rows voted and how far they are, <code>predict_proba</code> shows the vote shares, and a loop over k shows how the answer for three new mangoes changes. <code>KNeighborsRegressor</code> averages the sweetness.',
    say_tg: 'Adhe model scikit-learn-la naalu lines-la. Yaar vote pottaanga, evlo thooram nu <code>kneighbors</code> kaattum, vote shares-a <code>predict_proba</code> kaattum, k mela oru loop moonu pudhu mangoes-oda answer epdi maarudhu nu kaattum. <code>KNeighborsRegressor</code> sweetness-a average pannum.',
    code: `from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor

X = [[2, 8], [3, 7], [4, 6], [6, 3], [7, 5], [8, 3], [3, 9], [9, 2]]
y = ["Unripe", "Unripe", "Unripe", "Ripe", "Ripe", "Ripe", "Unripe", "Ripe"]
sweet = [8, 10, 12, 17, 16, 18, 7, 19]

model = KNeighborsClassifier(n_neighbors=3)
model.fit(X, y)
print(model.predict([[5, 5]]))

dist, idx = model.kneighbors([[5, 5]])
print("distances:", dist.round(3))
print("rows:", idx)
print("classes:", model.classes_)
print("proba:", model.predict_proba([[5, 5]]).round(3))

for k in [1, 3, 5, 7]:
    m = KNeighborsClassifier(n_neighbors=k).fit(X, y)
    print("k =", k, m.predict([[5, 5], [8, 2], [2, 9]]))

reg = KNeighborsRegressor(n_neighbors=3).fit(X, sweet)
print("sweetness of (5, 5):", reg.predict([[5, 5]]))`,
    vars: [['model', 'a kNN classifier with k = 3', '<code>KNeighborsClassifier(n_neighbors=3)</code>; fit stores X and y', 'k = 3'], ['predict', 'the predicted labels (one per row asked)', 'vote of the 3 nearest', "['Ripe']"], ['dist, idx', 'distances and row numbers of the 3 nearest', '<code>model.kneighbors</code>', '1.414, 2, 2.236 · rows 2, 4, 3 = C, E, D'], ['classes_', 'class names in sorted order', 'set by fit', "['Ripe' 'Unripe']"], ['predict_proba', 'share of the votes per class', 'votes ÷ k, in classes_ order', '[0.667 0.333]'], ['m', 'a fresh model for each k', 'the loop', 'k = 1, 3, 5, 7'], ['reg', 'kNN regressor on the sweetness', '<code>KNeighborsRegressor(n_neighbors=3).fit(X, sweet)</code>', '(12 + 16 + 17) / 3 = 15.0']],
    vars_tg: [['k = 3 kNN classifier', '<code>KNeighborsClassifier(n_neighbors=3)</code>; fit X, y-a store pannum'], ['predict panna labels (kettha row-ku onnu)', '3 nearest-oda vote'], ['3 nearest-oda distances, row numbers', '<code>model.kneighbors</code>'], ['sorted order-la class names', 'fit set pannum'], ['class-ku votes share', 'votes ÷ k, classes_ order-la'], ['ovvoru k-kkum pudhu model', 'loop'], ['sweetness-la kNN regressor', '<code>KNeighborsRegressor(n_neighbors=3).fit(X, sweet)</code>']],
    help: { problem: 'Check the hand working of (5, 5) against scikit-learn and find the answers for (5, 5), (8, 2) and (2, 9) for k = 1, 3, 5, 7.',
      formulas: [[R`P(c \mid \mathbf{q}) = \tfrac{\#\{i \in N_k : y_i = c\}}{k}`, L2s('predict_proba', 'predict_proba')]],
      steps: [['kneighbors of (5, 5).', R`\text{rows } 2, 4, 3 = C, E, D;\ d = 1.414, 2, 2.236`], ['predict_proba in the order Ripe, Unripe.', R`[2/3,\ 1/3] = [0.667,\ 0.333]`], ['(8, 2): nearest F (1), H (1), D (2.236), E (3.162): all Ripe.', R`\text{Ripe for every } k \le 5;\ k = 7 \text{ still Ripe } (4 : 3)`], ['(2, 9): nearest G (1), A (1), B (2.236), C (3.606): all Unripe.', R`\text{Unripe for every } k`], ['(5, 5) by k.', R`k = 1: \text{U},\ 3: \text{R},\ 5: \text{R},\ 7: \text{U}`], ['Regressor.', R`(12 + 16 + 17)/3 = 15.0`]],
      answer: "k = 1 ['Unripe' 'Ripe' 'Unripe'], k = 3 and 5 ['Ripe' 'Ripe' 'Unripe'], k = 7 ['Unripe' 'Ripe' 'Unripe']; sweetness 15.0.",
      tg: { problem: '(5, 5)-oda kai working-a scikit-learn-oda check panni, k = 1, 3, 5, 7-ku (5, 5), (8, 2), (2, 9) answers kandupidinga.',
        steps: ['(5, 5)-oda kneighbors.', 'Ripe, Unripe order-la predict_proba.', '(8, 2): nearest F (1), H (1), D (2.236), E (3.162): ellam Ripe.', '(2, 9): nearest G (1), A (1), B (2.236), C (3.606): ellam Unripe.', 'k vaariyaa (5, 5).', 'Regressor.'],
        answer: "k = 1 ['Unripe' 'Ripe' 'Unripe'], k = 3, 5 ['Ripe' 'Ripe' 'Unripe'], k = 7 ['Unripe' 'Ripe' 'Unripe']; sweetness 15.0." } } },

  { t: 'Choosing k: training score vs held-out score, with a plot', kind: 'Library: scikit-learn, matplotlib',
    say: 'Murugan labels 24 more mangoes: 16 for training and 8 kept aside. For every odd k the program fits a model and scores it on both sets with <code>model.score</code> (the accuracy). The plot shows the mangoes and the two accuracy curves. This is a preview of Topic 9.',
    say_tg: 'Murugan innum 24 mangoes-ku label podraaru: 16 training-ku, 8 thaniya. Ovvoru odd k-kkum program oru model-a fit panni rendu sets-layum <code>model.score</code>-aal (accuracy) score pannum. Plot mangoes-ayum rendu accuracy curves-ayum kaattum. Idhu Topic 9-oda preview.',
    code: `import matplotlib.pyplot as plt
from sklearn.neighbors import KNeighborsClassifier

${PY_SPLIT}

ks = [1, 3, 5, 7, 9, 11, 13, 15]
train_acc = []
val_acc = []
for k in ks:
    model = KNeighborsClassifier(n_neighbors=k).fit(train_X, train_y)
    train_acc.append(model.score(train_X, train_y))
    val_acc.append(model.score(val_X, val_y))
    print(f"k = {k:2d}   training {train_acc[-1]:.3f}   held-out {val_acc[-1]:.3f}")

best = ks[val_acc.index(max(val_acc))]
print("best k on the held-out mangoes:", best)

fig, ax = plt.subplots(1, 2, figsize=(10, 4))
for lab, col in [("Ripe", "green"), ("Unripe", "red")]:
    pts = [x for x, t in zip(train_X, train_y) if t == lab]
    ax[0].scatter([p[0] for p in pts], [p[1] for p in pts], c=col, label=lab)
ax[0].scatter([p[0] for p in val_X], [p[1] for p in val_X], facecolors="none", edgecolors="black", marker="s", label="held-out")
ax[0].set_xlabel("colour (1 green, 10 yellow)")
ax[0].set_ylabel("firmness (1 soft, 10 hard)")
ax[0].legend()
ax[1].plot(ks, train_acc, marker="o", label="training mangoes")
ax[1].plot(ks, val_acc, marker="s", label="held-out mangoes")
ax[1].set_xlabel("k")
ax[1].set_ylabel("accuracy")
ax[1].set_title("Choosing k")
ax[1].legend()
plt.show()`,
    vars: [['train_X, train_y', '16 labelled mangoes for training', 'written in the code', '9 Ripe, 7 Unripe'], ['val_X, val_y', '8 labelled mangoes kept aside (held-out)', 'never given to fit', '4 Ripe, 4 Unripe'], ['model.score', 'accuracy = correct ÷ total', 'predicts every row, compares with the true labels', 'k = 5 held-out: 8/8 = 1.0'], ['train_acc', 'score on the training mangoes', 'one value per k', 'k = 1: 16/16 = 1.0'], ['val_acc', 'score on the held-out mangoes', 'one value per k', '0.625, 0.75, 1.0, 0.75, …'], ['best', 'the k with the highest held-out score', '<code>ks[val_acc.index(max(val_acc))]</code>', '5']],
    vars_tg: [['training-ku 16 labelled mangoes', 'code-la ezhudhirukku'], ['thaniya vechirukura 8 labelled mangoes (held-out)', 'fit-ku kudukkave illa'], ['accuracy = sari ÷ mottham', 'ovvoru row-ayum predict panni unmaiyaana labels-oda compare'], ['training mangoes-la score', 'k-ku oru value'], ['held-out mangoes-la score', 'k-ku oru value'], ['adhiga held-out score kudukkura k', '<code>ks[val_acc.index(max(val_acc))]</code>']],
    help: { problem: 'Find the training and held-out accuracy of kNN for k = 1, 3, …, 15 and choose k.',
      formulas: [[R`\text{accuracy} = \frac{\#\{\hat{y}_i = y_i\}}{n}`, L2s('what model.score returns', 'model.score return pannuradhu')]],
      steps: [['k = 1 on its own training mangoes: each finds itself.', R`16/16 = 1.0`], ['k = 1 on the held-out mangoes.', R`5/8 = 0.625`], ['k = 3.', R`\text{training } 14/16 = 0.875,\ \text{held-out } 6/8 = 0.75`], ['k = 5 (best).', R`\text{held-out } 8/8 = 1.0`], ['k = 15: almost every mango votes.', R`\text{held-out } 4/8 = 0.5`]],
      answer: 'Best k = 5 (held-out 1.0). The training score always looks better and is highest at k = 1, which is the worst choice.',
      tg: { problem: 'k = 1, 3, …, 15-ku kNN-oda training, held-out accuracy kandupidichu k-a choose pannunga.',
        steps: ['Sondha training mangoes-la k = 1: ovvonnum thannaiye kandupidikkum.', 'Held-out mangoes-la k = 1.', 'k = 3.', 'k = 5 (best).', 'k = 15: kittatthatta ella mango-vum vote podum.'],
        answer: 'Best k = 5 (held-out 1.0). Training score eppovum nalladhaa theriyum, k = 1-la adhigam, aana adhu dhaan mosamaana choice.' } } },

  { t: 'Real world: which crop for a new farm? (you type the data)', kind: 'Data typed by the user',
    say: 'A Krishi Vigyan Kendra officer has past farms with their rainfall (mm per year), soil pH and the crop that did best. You <b>type</b> the farms, a new farm and k. The program runs kNN twice: on the raw numbers and after min–max scaling. Rainfall is in hundreds, pH below 10, so without scaling the rainfall decides alone.',
    say_tg: 'Oru Krishi Vigyan Kendra officer-kitta pazhaya farms irukku: mazhai (varushathukku mm), soil pH, nalla vandha crop. Neenga farms, oru pudhu farm, k-a <b>type</b> pannureenga. Program kNN-a rendu thadava odum: raw numbers-la, min–max scaling-ku appuram. Mazhai nooru kanakkula, pH 10-ku keezha, so scaling illaatti mazhai mattum mudivu pannum.',
    input: `9
1300 5.8 Rice
1200 6.2 Rice
1400 6.0 Rice
750 6.5 Groundnut
850 6.8 Groundnut
900 6.0 Groundnut
700 8.2 Cotton
780 7.9 Cotton
1000 8.1 Cotton
900 7.8
3`,
    table: `<table class="t mini"><tr><th>rainfall (mm)</th><th>pH</th><th>crop</th></tr><tr><td>1300</td><td>5.8</td><td>Rice</td></tr><tr><td>1200</td><td>6.2</td><td>Rice</td></tr><tr><td>1400</td><td>6.0</td><td>Rice</td></tr><tr><td>750</td><td>6.5</td><td>Groundnut</td></tr><tr><td>850</td><td>6.8</td><td>Groundnut</td></tr><tr><td>900</td><td>6.0</td><td>Groundnut</td></tr><tr><td>700</td><td>8.2</td><td>Cotton</td></tr><tr><td>780</td><td>7.9</td><td>Cotton</td></tr><tr><td>1000</td><td>8.1</td><td>Cotton</td></tr><tr style="background:#f4f0fc"><td>900</td><td>7.8</td><td>? (k = 3)</td></tr></table>`,
    code: `import math

n = int(input("Number of farms: "))
rows = []
for i in range(n):
    rain, ph, crop = input().split()
    rows.append([float(rain), float(ph), crop])
new_rain, new_ph = [float(t) for t in input("New farm (rainfall pH): ").split()]
k = int(input("k: "))

lo = [min(r[0] for r in rows), min(r[1] for r in rows)]
hi = [max(r[0] for r in rows), max(r[1] for r in rows)]
print("rainfall range", lo[0], "to", hi[0], "| pH range", lo[1], "to", hi[1])

def scale(rain, ph):
    return [(rain - lo[0]) / (hi[0] - lo[0]), (ph - lo[1]) / (hi[1] - lo[1])]

def vote(labels):
    counts = {}
    for lab in labels:
        counts[lab] = counts.get(lab, 0) + 1
    return max(counts, key=counts.get), counts

raw = sorted((math.dist([r[0], r[1]], [new_rain, new_ph]), r[2]) for r in rows)
q = scale(new_rain, new_ph)
scaled = sorted((math.dist(scale(r[0], r[1]), q), r[2]) for r in rows)

print("without scaling:", [(round(d, 2), c) for d, c in raw[:k]])
print("  ->", vote([c for d, c in raw[:k]]))
print("with min-max scaling:", [(round(d, 3), c) for d, c in scaled[:k]])
print("  ->", vote([c for d, c in scaled[:k]]))`,
    vars: [['rows', 'the farms: [rainfall, pH, crop]', 'one <code>input()</code> line per farm', '9 farms'], ['lo, hi', 'min and max of each feature', 'from the training farms only', 'rain 700–1400, pH 5.8–8.2'], ['scale', 'min–max scaling of one farm', '(value − min) / (max − min)', '(900, 7.8) → (0.286, 0.833)'], ['vote', 'majority vote; returns the winner and the counts', 'dictionary count, then max', "('Cotton', {'Cotton': 3})"], ['raw', 'farms sorted by raw distance', '<code>math.dist</code> on (rain, pH)', '1.8 Groundnut, 50.01 Groundnut, 100.0 Cotton'], ['scaled', 'farms sorted by scaled distance', '<code>math.dist</code> on scaled values', '0.176, 0.19, 0.331: all Cotton']],
    vars_tg: [['farms: [mazhai, pH, crop]', 'farm-ku oru <code>input()</code> line'], ['ovvoru feature-oda min, max', 'training farms-la irundhu mattum'], ['oru farm-oda min–max scaling', '(value − min) / (max − min)'], ['majority vote; winner, counts return', 'dictionary count, appuram max'], ['raw distance-aal sort aana farms', '(rain, pH)-la <code>math.dist</code>'], ['scaled distance-aal sort aana farms', 'scaled values-la <code>math.dist</code>']],
    help: { problem: 'A new farm has 900 mm rainfall and pH 7.8. Which crop do its 3 nearest farms suggest, without and with min–max scaling?',
      formulas: [[R`d = \sqrt{(\Delta \text{rain})^2 + (\Delta \text{pH})^2}`, L2s('raw distance', 'raw distance')], [R`x' = \frac{x - \min}{\max - \min}`, L2s('min–max scaling', 'min–max scaling')]],
      steps: [['Raw: (900, 6.0) differs only in pH.', R`\sqrt{0^2 + 1.8^2} = 1.8 \ (\text{Groundnut})`], ['Raw: (850, 6.8) and (1000, 8.1).', R`\sqrt{50^2 + 1^2} = 50.01,\quad \sqrt{100^2 + 0.3^2} = 100.0`], ['Raw vote: rainfall decided everything.', R`\text{Groundnut } 2,\ \text{Cotton } 1`], ['Scale the new farm.', R`\left(\tfrac{900 - 700}{700},\ \tfrac{7.8 - 5.8}{2.4}\right) = (0.286,\ 0.833)`], ['Scaled distances to (780, 7.9) → (0.114, 0.875) and (1000, 8.1) → (0.429, 0.958).', R`\sqrt{0.171^2 + 0.042^2} = 0.176,\quad \sqrt{0.143^2 + 0.125^2} = 0.190`], ['Third: (700, 8.2) → (0, 1).', R`\sqrt{0.286^2 + 0.167^2} = 0.331 \Rightarrow \text{Cotton } 3`]],
      answer: 'Raw: Groundnut (2 to 1), because rainfall swamps pH. Scaled: Cotton (3 to 0): the alkaline soil (pH 7.8) now counts.',
      tg: { problem: 'Pudhu farm-la 900 mm mazhai, pH 7.8. Scaling illaama, scaling-oda, adhoda 3 nearest farms endha crop solludhu?',
        steps: ['Raw: (900, 6.0) pH-la mattum vera.', 'Raw: (850, 6.8), (1000, 8.1).', 'Raw vote: mazhai dhaan ellathaiyum mudivu pannudhu.', 'Pudhu farm-a scale pannunga.', '(780, 7.9) → (0.114, 0.875), (1000, 8.1) → (0.429, 0.958)-ku scaled distances.', 'Moonaavadhu: (700, 8.2) → (0, 1).'],
        answer: 'Raw: Groundnut (2-ku 1), mazhai pH-a moozhgadikkudhu. Scaled: Cotton (3-ku 0): alkaline soil (pH 7.8) ippo count aagudhu.' } } },
];

/* ---------- Practice ---------- */
const PREDICT = [
  { lv: 'b', code: `import math
print(math.dist((1, 2), (4, 6)))`, opts: ['5.0', '7', '25'], ans: '5.0',
    why: 'math.dist is the Euclidean distance: √((4 − 1)² + (6 − 2)²) = √(9 + 16) = √25 = 5.0. (7 is the Manhattan distance, 25 is d² before the root.)',
    why_tg: 'math.dist = Euclidean distance: √((4 − 1)² + (6 − 2)²) = √25 = 5.0. (7 = Manhattan distance, 25 = root-ku munnaadi d².)' },
  { lv: 'b', code: `pairs = [(4.2, "No"), (1.4, "Yes"), (2.8, "No"), (2.0, "Yes")]
pairs.sort()
print([lab for d, lab in pairs[:3]])`, opts: ["['Yes', 'Yes', 'No']", "['No', 'Yes', 'No']", "['No', 'No', 'Yes']"], ans: "['Yes', 'Yes', 'No']",
    why: 'Tuples sort by their first item, the distance: 1.4 Yes, 2.0 Yes, 2.8 No, 4.2 No. The first 3 labels are Yes, Yes, No.',
    why_tg: 'Tuples first item-aal (distance) sort aagum: 1.4 Yes, 2.0 Yes, 2.8 No, 4.2 No. First 3 labels Yes, Yes, No.' },
  { lv: 'b', code: `from collections import Counter
votes = Counter(["Ripe", "Unripe", "Ripe", "Ripe", "Unripe"])
print(votes.most_common(1))`, opts: ["[('Ripe', 3)]", "['Ripe']", "[('Unripe', 2)]"], ans: "[('Ripe', 3)]",
    why: 'Counter counts each label: Ripe 3, Unripe 2. most_common(1) returns a list with one (label, count) pair: the majority vote with its count.',
    why_tg: 'Counter ovvoru label-ayum ennum: Ripe 3, Unripe 2. most_common(1) oru (label, count) pair irukura list tharum: majority vote, adhoda count-oda.' },
  { lv: 'a', code: `near = [(1.0, 30), (2.5, 50), (1.5, 40), (3.0, 90)]
near.sort()
k = 3
print(sum(v for d, v in near[:k]) / k)`, opts: ['40.0', '52.5', '70.0'], ans: '40.0',
    why: 'Sorted by distance: (1.0, 30), (1.5, 40), (2.5, 50), (3.0, 90). The 3 nearest values 30, 40, 50 average to 120 / 3 = 40.0 (kNN regression). 52.5 averages all 4.',
    why_tg: 'Distance-aal sort: (1.0, 30), (1.5, 40), (2.5, 50), (3.0, 90). 3 nearest values 30, 40, 50 average 120 / 3 = 40.0 (kNN regression). 52.5 = ella 4-oda average.' },
  { lv: 'a', code: `import math
X = [(1, 1), (2, 2), (8, 8), (9, 9)]
y = ["A", "A", "B", "A"]
def nearest_label(q):
    best = min(range(len(X)), key=lambda i: math.dist(X[i], q))
    return y[best]
right = sum(nearest_label(X[i]) == y[i] for i in range(len(X)))
print(right / len(X))`, opts: ['1.0', '0.75', '0.5'], ans: '1.0',
    why: 'Interview trap. Testing 1-NN on its own training rows: each row is at distance 0 from itself, so it always "predicts" its own label, even the odd one (9, 9) → A. Accuracy 4/4 = 1.0 says nothing about new data.',
    why_tg: 'Interview trap. 1-NN-a adhoda sondha training rows-la test panna: ovvoru row-um thannoda distance 0, so eppovum thannoda label-ae "predict" pannum, vinodhamaana (9, 9) → A kooda. Accuracy 4/4 = 1.0 pudhu data pathi onnum sollaadhu.' },
];

const NUMERIC = [
  { lv: 'b', q: 'Find the Euclidean distance between the new mango q = (5, 5) and mango A = (2, 8). Give 3 decimals.', ans: 4.243, tol: 0.002, unit: '', hint: 'Subtract, square, add, square root.',
    trap: v => Math.abs(v - 18) < 0.01 ? '18 is d². Take the square root.' : Math.abs(v - 6) < 0.01 ? '6 is the Manhattan distance |−3| + |3|. Euclidean squares the gaps.' : '',
    steps: [['Differences.', R`2 - 5 = -3,\quad 8 - 5 = 3`], ['Squares and sum.', R`9 + 9 = 18`], ['Square root.', R`\sqrt{18} = 4.243`]], answer: '4.243',
    tg: { q: 'Pudhu mango q = (5, 5)-kkum mango A = (2, 8)-kkum Euclidean distance kandupidinga. 3 decimals.', hint: 'Subtract, square, add, square root.', steps: ['Differences.', 'Squares, sum.', 'Square root.'], answer: '4.243', trap: '18 = d². Square root edunga. 6 = Manhattan distance.' } },
  { lv: 'b', q: 'Three features: find the distance between (1, 2, 3) and (4, 6, 3).', ans: 5, tol: 0.001, unit: '', hint: 'The formula is the same with one more squared difference.',
    steps: [['Differences.', R`3,\ 4,\ 0`], ['Squares and sum.', R`9 + 16 + 0 = 25`], ['Square root.', R`\sqrt{25} = 5`]], answer: '5',
    tg: { q: 'Moonu features: (1, 2, 3)-kkum (4, 6, 3)-kkum distance kandupidinga.', hint: 'Adhe formula, innum oru squared difference.', steps: ['Differences.', 'Squares, sum.', 'Square root.'], answer: '5' } },
  { lv: 'b', q: 'The 3 nearest mangoes of a new mango have sweetness 12, 16 and 17 °Brix. What does kNN regression with k = 3 predict?', ans: 15, tol: 0.001, unit: '°Brix', hint: 'Average the k values.',
    steps: [['Add.', R`12 + 16 + 17 = 45`], ['Divide by k.', R`45 / 3 = 15`]], answer: '15 °Brix',
    tg: { q: 'Oru pudhu mango-oda 3 nearest mangoes sweetness 12, 16, 17 °Brix. k = 3 kNN regression enna predict pannum?', hint: 'k values-a average pannunga.', steps: ['Add.', 'k-aal divide.'], answer: '15 °Brix' } },
  { lv: 'b', q: 'Training weights run from 200 g to 300 g. What is the min–max scaled value of a 275 g mango?', ans: 0.75, tol: 0.001, unit: '', hint: '(x − min) / (max − min).',
    trap: v => Math.abs(v - 0.275) < 0.001 ? 'That is 275 / 1000. Subtract the minimum first, then divide by the range.' : Math.abs(v - 75) < 0.01 ? 'Divide by the range 100 as well: the result is between 0 and 1.' : '',
    steps: [['Subtract the minimum.', R`275 - 200 = 75`], ['Divide by the range.', R`75 / (300 - 200) = 0.75`]], answer: '0.75',
    tg: { q: 'Training weights 200 g to 300 g. 275 g mango-oda min–max scaled value enna?', hint: '(x − min) / (max − min).', steps: ['Minimum-a kazhinga.', 'Range-aal divide.'], answer: '0.75', trap: 'Modhalla min-a kazhichu, range 100-aal divide pannunga: answer 0-kkum 1-kkum naduvula.' } },
  { lv: 'a', q: 'With k = 5 the labels of the nearest mangoes, nearest first, are Unripe, Ripe, Ripe, Unripe, Ripe. What is P(Ripe | q), the value predict_proba gives for Ripe?', ans: 0.6, tol: 0.001, unit: '', hint: 'Count the Ripe votes and divide by k.',
    trap: v => Math.abs(v - 0.4) < 0.001 ? '0.4 is the Unripe share.' : Math.abs(v - 3) < 0.01 ? '3 is the count; divide by k = 5.' : '',
    steps: [['Count Ripe.', R`3`], ['Divide by k.', R`3 / 5 = 0.6`]], answer: '0.6',
    tg: { q: 'k = 5-la nearest mangoes labels (nearest modhalla) Unripe, Ripe, Ripe, Unripe, Ripe. P(Ripe | q), Ripe-ku predict_proba kudukkura value enna?', hint: 'Ripe votes-a enni k-aal divide pannunga.', steps: ['Ripe ennunga.', 'k-aal divide.'], answer: '0.6', trap: '0.4 = Unripe share; 3 = count, k = 5-aal divide pannunga.' } },
  { lv: 'a', q: 'Murugan stores 1,000 labelled mangoes. How many distances must kNN compute to sort 50 new mangoes?', ans: 50000, tol: 0, unit: 'distances', hint: 'Every new mango needs its distance to every stored mango.',
    trap: v => Math.abs(v - 1050) < 1 ? 'Distances are not added: each of the 50 needs all 1,000.' : Math.abs(v - 1000) < 1 ? 'That is for one new mango. There are 50.' : '',
    steps: [['Distances per new mango.', R`n = 1000`], ['Times the number of new mangoes.', R`1000 \times 50 = 50\,000`]], answer: '50,000',
    tg: { q: 'Murugan 1,000 labelled mangoes store pannuraaru. 50 pudhu mangoes sort panna kNN evlo distances calculate pannanum?', hint: 'Ovvoru pudhu mango-kkum ovvoru stored mango-voda distance venum.', steps: ['Pudhu mango-ku distances.', 'Pudhu mangoes ennikkaiyaal multiply.'], answer: '50,000', trap: 'Adhu oru pudhu mango-ku. 50 irukku; ovvonnukkum 1,000 venum.' } },
];

const FILL = [
  { lv: 'b', t: 'One distance, box by box', q: 'Find the distance from the new mango Q = (5, 5) to mango D = (6, 3).',
    steps: [{ l: 'Difference in colour:', pre: R`6 - 5 =`, ans: 1, tol: 0, hint: 'D\'s colour minus Q\'s colour.' },
      { l: 'Difference in firmness:', pre: R`3 - 5 =`, ans: -2, tol: 0, hint: 'It is negative; the square will make it positive.' },
      { l: 'Sum of the squares:', pre: R`1^2 + (-2)^2 =`, ans: 5, tol: 0, hint: '1 + 4.' },
      { l: 'Distance:', pre: R`d = \sqrt{5} =`, ans: 2.236, tol: 0.002, hint: 'Square root of 5.' }],
    answer: 'Δ = 1 and −2, d² = 5, d = 2.236.',
    tg: { t: 'Oru distance, box by box', q: 'Pudhu mango Q = (5, 5)-la irundhu mango D = (6, 3)-ku distance kandupidinga.',
      steps: ['Colour-la difference:', 'Firmness-la difference:', 'Squares sum:', 'Distance:'],
      hints: ['D colour minus Q colour.', 'Negative; square positive aakkum.', '1 + 4.', '5-oda square root.'], answer: 'Δ = 1, −2, d² = 5, d = 2.236.' } },
  { lv: 'a', t: 'Vote, vote share and average', q: 'The sorted neighbours of (5, 5) are C (Unripe, 12 °Brix), E (Ripe, 16), D (Ripe, 17), B (Unripe, 10), F (Ripe, 18). Fill in the k = 3 and k = 5 answers.',
    steps: [{ l: 'k = 3, number of Ripe votes:', pre: R`\#\text{Ripe in } \{C, E, D\} =`, ans: 2, tol: 0, hint: 'E and D.' },
      { l: 'k = 3, P(Ripe):', pre: R`2/3 =`, ans: 0.667, tol: 0.002, hint: 'Votes ÷ k.' },
      { l: 'k = 3, predicted sweetness:', pre: R`(12 + 16 + 17)/3 =`, ans: 15, tol: 0.001, hint: '45 ÷ 3.' },
      { l: 'k = 5, number of Ripe votes:', pre: R`\#\text{Ripe in } \{C, E, D, B, F\} =`, ans: 3, tol: 0, hint: 'E, D and F.' },
      { l: 'k = 5, predicted sweetness:', pre: R`(12 + 16 + 17 + 10 + 18)/5 =`, ans: 14.6, tol: 0.001, hint: '73 ÷ 5.' }],
    answer: 'k = 3: Ripe 2 of 3 (0.667), 15.0 °Brix; k = 5: Ripe 3 of 5, 14.6 °Brix.',
    tg: { t: 'Vote, vote share, average', q: '(5, 5)-oda sorted neighbours C (Unripe, 12 °Brix), E (Ripe, 16), D (Ripe, 17), B (Unripe, 10), F (Ripe, 18). k = 3, k = 5 answers fill pannunga.',
      steps: ['k = 3, Ripe votes:', 'k = 3, P(Ripe):', 'k = 3, predict panna sweetness:', 'k = 5, Ripe votes:', 'k = 5, predict panna sweetness:'],
      hints: ['E, D.', 'Votes ÷ k.', '45 ÷ 3.', 'E, D, F.', '73 ÷ 5.'], answer: 'k = 3: Ripe 3-la 2 (0.667), 15.0 °Brix; k = 5: Ripe 5-la 3, 14.6 °Brix.' } },
  { lv: 'a', t: 'Scale first, then measure', q: 'Colour runs 1–10 and weight 200–300 g. Q = (8, 250 g) and R = (9, 290 g). Min–max scale both and find their distance.',
    steps: [{ l: 'Q colour scaled:', pre: R`(8 - 1)/9 =`, ans: 0.778, tol: 0.002, hint: '7 ÷ 9.' },
      { l: 'Q weight scaled:', pre: R`(250 - 200)/100 =`, ans: 0.5, tol: 0.001, hint: '50 ÷ 100.' },
      { l: 'R colour scaled:', pre: R`(9 - 1)/9 =`, ans: 0.889, tol: 0.002, hint: '8 ÷ 9.' },
      { l: 'R weight scaled:', pre: R`(290 - 200)/100 =`, ans: 0.9, tol: 0.001, hint: '90 ÷ 100.' },
      { l: 'Scaled distance:', pre: R`\sqrt{(0.889 - 0.778)^2 + (0.9 - 0.5)^2} =`, ans: 0.415, tol: 0.002, hint: '√(0.0123 + 0.16) = √0.1723.' }],
    answer: "Q′ = (0.778, 0.5), R′ = (0.889, 0.9), d = 0.415 (raw it was 40.012).",
    tg: { t: 'Modhalla scale, appuram measure', q: 'Colour 1–10, weight 200–300 g. Q = (8, 250 g), R = (9, 290 g). Rendaiyum min–max scale panni distance kandupidinga.',
      steps: ['Q colour scaled:', 'Q weight scaled:', 'R colour scaled:', 'R weight scaled:', 'Scaled distance:'],
      hints: ['7 ÷ 9.', '50 ÷ 100.', '8 ÷ 9.', '90 ÷ 100.', '√(0.0123 + 0.16) = √0.1723.'], answer: "Q′ = (0.778, 0.5), R′ = (0.889, 0.9), d = 0.415 (raw-la 40.012)." } },
];

/* ---------- Try it yourself ---------- */
const PY_XY = `${PY_X}
${PY_Y}`;
const KNN_FN = `def knn_classify(X, y, q, k):
    pairs = sorted((math.dist(X[i], q), y[i]) for i in range(len(X)))
    votes = {}
    for d, label in pairs[:k]:
        votes[label] = votes.get(label, 0) + 1
    return max(votes, key=votes.get)`;
const TRYIT = [
  { label: 'Basic', title: 'The distance function', story: 'Every kNN prediction starts with distances. Write the Euclidean distance yourself before using <code>math.dist</code>, so you know exactly what it does.',
    task: 'Complete <code>euclidean(p, q)</code> for feature vectors of <b>any</b> length: add up the squared difference of every feature, then take the square root. The checks also use 1 and 3 features.',
    starter: `import math

def euclidean(p, q):
    # add up (p[j] - q[j]) ** 2 for every feature j, then take the square root
    return 0

print(round(euclidean([5, 5], [2, 8]), 4))`, input: '',
    tests: [['prints 4.2426 for (5, 5) and (2, 8)', /4\.2426/], ['three features: euclidean([1, 2, 3], [4, 6, 3]) == 5', "isinstance(euclidean([1, 2, 3], [4, 6, 3]), (int, float)) and abs(euclidean([1, 2, 3], [4, 6, 3]) - 5) < 1e-9"], ['one feature: euclidean([3], [10]) == 7', "isinstance(euclidean([3], [10]), (int, float)) and abs(euclidean([3], [10]) - 7) < 1e-9"], ['same point → 0; (0, 0) to (3, 4) → 5', "isinstance(euclidean([0, 0], [3, 4]), (int, float)) and euclidean([2, 2], [2, 2]) == 0 and abs(euclidean([0, 0], [3, 4]) - 5) < 1e-9"]],
    hint: 'total = 0; for j in range(len(p)): total = total + (p[j] - q[j]) ** 2; return math.sqrt(total).',
    sol: `import math

def euclidean(p, q):
    total = 0
    for j in range(len(p)):
        total = total + (p[j] - q[j]) ** 2
    return math.sqrt(total)

print(round(euclidean([5, 5], [2, 8]), 4))
print(euclidean([1, 2, 3], [4, 6, 3]))`,
    tg: { story: 'Ovvoru kNN prediction-um distances-la dhaan start aagum. <code>math.dist</code> use panradhukku munnaadi Euclidean distance-a neengale ezhudhunga, adhu enna pannudhu nu sariyaa theriyum.', task: '<b>Endha</b> length feature vectors-kkum <code>euclidean(p, q)</code>-a complete pannunga: ovvoru feature-oda squared difference-ayum add panni, square root edunga. Checks 1, 3 features-um use pannum.', plan: 'total = 0 → ovvoru j-kkum (p[j] − q[j])² add → math.sqrt(total) return.', hint: 'total = 0; for j in range(len(p)): total = total + (p[j] - q[j]) ** 2; return math.sqrt(total).' } },

  { label: 'Basic', title: 'The k nearest labels', story: 'Murugan wants to see which labelled mangoes are closest to a new one, nearest first, before any voting.',
    task: 'Complete <code>nearest(X, y, q, k)</code>: make a (distance, label) pair for every row, sort the pairs, and return the <b>labels</b> of the first k as a list. The checks use other tables too.',
    starter: `import math

${PY_XY}

def nearest(X, y, q, k):
    # 1. make a list of (distance, label) pairs, one per row
    # 2. sort it (nearest first)
    # 3. return the labels of the first k pairs
    return []

print(nearest(X, y, [5, 5], 3))`, input: '',
    tests: [["nearest(X, y, [5, 5], 3) == ['Unripe', 'Ripe', 'Ripe']", "nearest(X, y, [5, 5], 3) == ['Unripe', 'Ripe', 'Ripe']"], ["k = 5 → ['Unripe', 'Ripe', 'Ripe', 'Unripe', 'Ripe']", "nearest(X, y, [5, 5], 5) == ['Unripe', 'Ripe', 'Ripe', 'Unripe', 'Ripe']"], ["one feature: nearest([[0], [10], [3]], ['a', 'b', 'c'], [6], 2) == ['c', 'b']", "nearest([[0], [10], [3]], ['a', 'b', 'c'], [6], 2) == ['c', 'b']"], ["nearest([[1, 1], [5, 5]], ['x', 'y'], [4, 4], 1) == ['y']", "nearest([[1, 1], [5, 5]], ['x', 'y'], [4, 4], 1) == ['y']"]],
    hint: 'pairs = [(math.dist(X[i], q), y[i]) for i in range(len(X))]; pairs.sort(); return [lab for d, lab in pairs[:k]].',
    sol: `import math

${PY_XY}

def nearest(X, y, q, k):
    pairs = []
    for i in range(len(X)):
        pairs.append((math.dist(X[i], q), y[i]))
    pairs.sort()
    return [label for d, label in pairs[:k]]

print(nearest(X, y, [5, 5], 3))
print(nearest(X, y, [5, 5], 5))`,
    tg: { story: 'Voting-ku munnaadi, pudhu mango-ku endha labelled mangoes pakkathula irukku nu nearest modhalla Murugan paakkanum.', task: '<code>nearest(X, y, q, k)</code>-a complete pannunga: ovvoru row-kkum (distance, label) pair, pairs-a sort, first k-oda <b>labels</b>-a list-aa return. Checks vera tables-um use pannum.', plan: 'Empty list → ovvoru i-kkum (math.dist(X[i], q), y[i]) append → sort() → pairs[:k]-la labels mattum.', hint: 'pairs = [(math.dist(X[i], q), y[i]) for i in range(len(X))]; pairs.sort(); return [lab for d, lab in pairs[:k]].' } },

  { label: 'Basic', title: 'The majority vote', story: 'After finding the k nearest labels, the model must pick one answer. On a tie, our rule gives the answer to the label that appears first, which is the nearer neighbour.',
    task: 'Complete <code>vote(labels)</code>: count each label in a dictionary (in the order they appear) and return the label with the biggest count. On a tie the label seen <b>first</b> wins.',
    starter: `def vote(labels):
    # count each label in a dictionary, then return the label with the biggest count
    # (on a tie, the label that appears first in the list wins)
    return labels[0]

print(vote(["Unripe", "Ripe", "Ripe"]))`, input: '',
    tests: [['prints Ripe for Unripe, Ripe, Ripe', /^Ripe/m], ["vote(['a', 'b', 'c', 'c', 'b', 'c']) == 'c'", "vote(['a', 'b', 'c', 'c', 'b', 'c']) == 'c'"], ["vote(['p', 'q', 'q']) == 'q'", "vote(['p', 'q', 'q']) == 'q'"], ['a tie goes to the label seen first', "vote(['Unripe', 'Ripe']) == 'Unripe' and vote(['Ripe', 'Unripe']) == 'Ripe' and vote(['x', 'y', 'y', 'x']) == 'x'"]],
    hint: 'counts = {}; for lab in labels: counts[lab] = counts.get(lab, 0) + 1; return max(counts, key=counts.get). A dictionary keeps the order of insertion and max keeps the first of equal counts.',
    sol: `def vote(labels):
    counts = {}
    for lab in labels:
        counts[lab] = counts.get(lab, 0) + 1
    return max(counts, key=counts.get)

print(vote(["Unripe", "Ripe", "Ripe"]))
print(vote(["Unripe", "Ripe", "Ripe", "Unripe", "Ripe"]))`,
    tg: { story: 'k nearest labels kandupidicha appuram model oru answer edukkanum. Tie-na, namma rule modhalla varra label-ku, adhaavadhu pakkathu neighbour-ku, kudukkum.', task: '<code>vote(labels)</code>-a complete pannunga: ovvoru label-ayum dictionary-la (vara order-la) enni, periya count label-a return pannunga. Tie-na <b>modhalla</b> paartha label jeyikkum.', plan: 'counts = {} → ovvoru lab-kkum counts.get(lab, 0) + 1 → max(counts, key=counts.get).', hint: 'counts = {}; for lab in labels: counts[lab] = counts.get(lab, 0) + 1; return max(counts, key=counts.get). Dictionary insertion order-a vechukkum, max equal counts-la modhal-a vechukkum.' } },

  { label: 'Challenge', title: 'kNN classification in one function', story: 'Put the three pieces together: distances, the k nearest, the vote. This is the whole kNN classifier.',
    task: 'Complete <code>knn_classify(X, y, q, k)</code> so it returns the predicted label of q. The checks use k = 1, 3, 7, other mangoes, and a table with three classes.',
    starter: `import math

${PY_XY}

def knn_classify(X, y, q, k):
    # distances → sort → first k → vote
    return "Ripe"

for k in [1, 3, 7]:
    print("k =", k, knn_classify(X, y, [5, 5], k))`, input: '',
    tests: [['prints k = 3 Ripe', /k = 3 Ripe/], ['(5, 5): k = 1 → Unripe and k = 7 → Unripe', "knn_classify(X, y, [5, 5], 1) == 'Unripe' and knn_classify(X, y, [5, 5], 7) == 'Unripe'"], ['(9, 1) with k = 3 → Ripe', "knn_classify(X, y, [9, 1], 3) == 'Ripe'"], ['three classes: (10, 9) → b', "knn_classify([[0, 0], [1, 0], [10, 10], [11, 10], [5, 5]], ['a', 'a', 'b', 'b', 'c'], [10, 9], 3) == 'b' and knn_classify([[1], [2], [8]], ['lo', 'lo', 'hi'], [7], 1) == 'hi'"]],
    hint: 'pairs = sorted((math.dist(X[i], q), y[i]) for i in range(len(X))); count the labels of pairs[:k] in a dictionary; return max(votes, key=votes.get).',
    sol: `import math

${PY_XY}

${KNN_FN}

for k in [1, 3, 7]:
    print("k =", k, knn_classify(X, y, [5, 5], k))`,
    tg: { story: 'Moonu pieces-ayum serthunga: distances, k nearest, vote. Idhu dhaan mottha kNN classifier.', task: 'q-oda predict panna label-a return panna <code>knn_classify(X, y, q, k)</code>-a complete pannunga. Checks k = 1, 3, 7, vera mangoes, moonu classes irukura oru table use pannum.', plan: '(distance, label) pairs → sorted → pairs[:k] → dictionary-la count → max(votes, key=votes.get).', hint: 'pairs = sorted((math.dist(X[i], q), y[i]) for i in range(len(X))); pairs[:k]-oda labels-a dictionary-la ennunga; return max(votes, key=votes.get).' } },

  { label: 'Challenge', title: 'kNN regression: predict the sweetness', story: 'Murugan\'s customers ask "how sweet is it?" The answer is a number (°Brix), so the neighbours do not vote: their values are averaged.',
    task: 'Complete <code>knn_regress(X, values, q, k)</code>: the same neighbours as before, but return the <b>average</b> of their values. The checks also predict a flat\'s rent from its area.',
    starter: `import math

X = [[2, 8], [3, 7], [4, 6], [6, 3], [7, 5], [8, 3], [3, 9], [9, 2]]
${PY_S}

def knn_regress(X, values, q, k):
    # same as kNN classification, but return the AVERAGE of the k nearest values
    return 0

print(knn_regress(X, sweet, [5, 5], 3))`, input: '',
    tests: [['prints 15.0 for (5, 5), k = 3', /15\.0/], ['k = 5 → 14.6', "isinstance(knn_regress(X, sweet, [5, 5], 5), (int, float)) and abs(knn_regress(X, sweet, [5, 5], 5) - 14.6) < 1e-9"], ['rent of a 900 sq. ft flat, k = 2 → 13500', "isinstance(knn_regress([[600], [800], [1000], [1500]], [9000, 12000, 15000, 25000], [900], 2), (int, float)) and abs(knn_regress([[600], [800], [1000], [1500]], [9000, 12000, 15000, 25000], [900], 2) - 13500) < 1e-9"], ['(9, 1) with k = 1 → 19', "isinstance(knn_regress(X, sweet, [9, 1], 1), (int, float)) and abs(knn_regress(X, sweet, [9, 1], 1) - 19) < 1e-9"]],
    hint: 'pairs = sorted((math.dist(X[i], q), values[i]) for i in range(len(X))); return sum(v for d, v in pairs[:k]) / k.',
    sol: `import math

X = [[2, 8], [3, 7], [4, 6], [6, 3], [7, 5], [8, 3], [3, 9], [9, 2]]
${PY_S}

def knn_regress(X, values, q, k):
    pairs = sorted((math.dist(X[i], q), values[i]) for i in range(len(X)))
    return sum(v for d, v in pairs[:k]) / k

print(knn_regress(X, sweet, [5, 5], 3))
print(knn_regress(X, sweet, [5, 5], 5))`,
    tg: { story: 'Murugan-oda customers "evlo inippu?" nu kekkuraanga. Answer oru number (°Brix), so neighbours vote poda maattaanga: avanga values average aagum.', task: '<code>knn_regress(X, values, q, k)</code>-a complete pannunga: munnaadi maadhiriye neighbours, aana avanga values-oda <b>average</b> return pannunga. Checks oru flat-oda area-la irundhu rent-um predict pannum.', plan: '(distance, value) pairs → sorted → pairs[:k]-la values sum → k-aal divide.', hint: 'pairs = sorted((math.dist(X[i], q), values[i]) for i in range(len(X))); return sum(v for d, v in pairs[:k]) / k.' } },

  { label: 'Real-world', title: 'Choose k on held-out mangoes', story: 'Murugan labelled 24 more mangoes. Karthik trains on 16 and keeps 8 aside to pick the best k, as in the workflow slide.',
    task: 'Complete <code>accuracy(train_X, train_y, test_X, test_y, k)</code> (the share of test rows predicted correctly) and <code>best_k(…, ks)</code> (the k with the highest accuracy; on a tie the <b>smallest</b> k). <code>knn_classify</code> is given.',
    starter: `import math

${PY_SPLIT}

${KNN_FN}

def accuracy(train_X, train_y, test_X, test_y, k):
    # share of test rows whose predicted label equals the true label
    return 0

def best_k(train_X, train_y, test_X, test_y, ks):
    # the k in ks with the highest accuracy (the smallest k on a tie)
    return ks[0]

for k in [1, 3, 5, 7]:
    print("k =", k, "held-out accuracy", accuracy(train_X, train_y, val_X, val_y, k))
print("best k:", best_k(train_X, train_y, val_X, val_y, [1, 3, 5, 7, 9, 11, 13, 15]))`, input: '',
    tests: [['prints best k: 5', /best k: 5/], ['accuracy: k = 5 → 1.0 and k = 1 → 0.625', "accuracy(train_X, train_y, val_X, val_y, 5) == 1.0 and accuracy(train_X, train_y, val_X, val_y, 1) == 0.625"], ['other data: accuracy is 2/3', "isinstance(accuracy([[0], [10]], ['x', 'y'], [[1], [9], [4]], ['x', 'y', 'y'], 1), (int, float)) and abs(accuracy([[0], [10]], ['x', 'y'], [[1], [9], [4]], ['x', 'y', 'y'], 1) - 2 / 3) < 1e-9"], ['a tie goes to the smallest k', "best_k(train_X, train_y, val_X, val_y, [11, 9, 7]) == 7 and best_k([[1], [2], [3], [7], [8], [9]], ['a', 'a', 'b', 'b', 'b', 'b'], [[2.4], [6]], ['a', 'b'], [5, 3, 1]) == 1"]],
    hint: 'accuracy: count the rows where knn_classify(train_X, train_y, q, k) == truth, divide by len(test_X). best_k: loop over sorted(ks) and keep a k only when its accuracy is strictly bigger.',
    sol: `import math

${PY_SPLIT}

${KNN_FN}

def accuracy(train_X, train_y, test_X, test_y, k):
    right = 0
    for q, truth in zip(test_X, test_y):
        if knn_classify(train_X, train_y, q, k) == truth:
            right += 1
    return right / len(test_X)

def best_k(train_X, train_y, test_X, test_y, ks):
    best, best_acc = None, -1
    for k in sorted(ks):
        acc = accuracy(train_X, train_y, test_X, test_y, k)
        if acc > best_acc:
            best, best_acc = k, acc
    return best

for k in [1, 3, 5, 7]:
    print("k =", k, "held-out accuracy", accuracy(train_X, train_y, val_X, val_y, k))
print("best k:", best_k(train_X, train_y, val_X, val_y, [1, 3, 5, 7, 9, 11, 13, 15]))`,
    tg: { story: 'Murugan innum 24 mangoes-ku label pottaaru. Karthik 16-la train panni, best k edukka 8-a thaniya vechirukkaan, workflow slide-la irukura maadhiri.', task: '<code>accuracy(train_X, train_y, test_X, test_y, k)</code> (sariyaa predict aana test rows share), <code>best_k(…, ks)</code> (adhiga accuracy k; tie-na <b>chinna</b> k) complete pannunga. <code>knn_classify</code> kuduthirukku.', plan: 'accuracy: right = 0 → ovvoru (q, truth)-kkum knn_classify == truth-na right + 1 → right / len(test_X). best_k: sorted(ks) mela loop, accuracy strictly periyadhaa irundhaa mattum k-a vechukkonga.', hint: 'accuracy: knn_classify(train_X, train_y, q, k) == truth aana rows-a enni len(test_X)-aal divide. best_k: sorted(ks) mela loop, accuracy strictly periyadhaa irundhaa mattum k-a vechukkonga.' } },

  { label: 'Project', title: 'Your own KNN class, checked against scikit-learn', story: 'Karthik\'s app needs a model with the same shape as scikit-learn\'s: <code>fit</code>, <code>predict</code>, <code>score</code>. Build it from scratch and prove it gives the same answers as <code>KNeighborsClassifier</code>.',
    task: 'Complete the class <code>KNN</code>: <code>__init__(self, k=3)</code>; <code>fit(X, y)</code> stores the data and <b>returns self</b>; <code>predict(Q)</code> returns a list with one label per row of Q (vote of the k nearest, ties to the nearer label); <code>score(X, y)</code> returns the accuracy. The program prints your answers next to scikit-learn\'s.',
    starter: `import math
from sklearn.neighbors import KNeighborsClassifier

X8 = [[2, 8], [3, 7], [4, 6], [6, 3], [7, 5], [8, 3], [3, 9], [9, 2]]
y8 = ["Unripe", "Unripe", "Unripe", "Ripe", "Ripe", "Ripe", "Unripe", "Ripe"]
${PY_SPLIT}

class KNN:
    def __init__(self, k=3):
        self.k = k

    def fit(self, X, y):
        # store the training data on self, then return self
        return self

    def predict(self, Q):
        # one label per row of Q: vote of the k nearest training rows
        return []

    def score(self, X, y):
        # share of rows where predict gives the true label
        return 0.0

mine = KNN(3).fit(X8, y8)
print("mine   :", mine.predict([[5, 5], [8, 2], [2, 9]]))
sk = KNeighborsClassifier(n_neighbors=3).fit(X8, y8)
print("sklearn:", sk.predict([[5, 5], [8, 2], [2, 9]]).tolist())`, input: '',
    tests: [["prints mine   : ['Ripe', 'Ripe', 'Unripe']", /mine\s*: \['Ripe', 'Ripe', 'Unripe'\]/], ['KNN(3) on the 8 mangoes: (5, 5) → Ripe; KNN(1) and KNN(7) → Unripe', "KNN(3).fit(X8, y8).predict([[5, 5]]) == ['Ripe'] and KNN(1).fit(X8, y8).predict([[5, 5], [9, 1]]) == ['Unripe', 'Ripe'] and KNN(7).fit(X8, y8).predict([[5, 5]]) == ['Unripe']"], ['score on the held-out mangoes: k = 5 → 1.0, k = 1 → 0.625', "KNN(5).fit(train_X, train_y).score(val_X, val_y) == 1.0 and KNN(1).fit(train_X, train_y).score(val_X, val_y) == 0.625"], ['same predictions as scikit-learn for k = 1, 3, 5, 7', "all(KNN(k).fit(train_X, train_y).predict(val_X) == KNeighborsClassifier(n_neighbors=k).fit(train_X, train_y).predict(val_X).tolist() for k in [1, 3, 5, 7])"], ['three classes: (10, 9) → b, (0, 1) → a', "KNN(3).fit([[0, 0], [1, 0], [10, 10], [11, 10], [5, 5]], ['a', 'a', 'b', 'b', 'c']).predict([[10, 9], [0, 1]]) == ['b', 'a']"]],
    hint: 'fit: self.X = X; self.y = y; return self. predict: for each q build sorted (math.dist(x, q), label) pairs over zip(self.X, self.y), count the first self.k labels, take max(votes, key=votes.get). score: sum(p == t for p, t in zip(self.predict(X), y)) / len(y).',
    sol: `import math
from sklearn.neighbors import KNeighborsClassifier

X8 = [[2, 8], [3, 7], [4, 6], [6, 3], [7, 5], [8, 3], [3, 9], [9, 2]]
y8 = ["Unripe", "Unripe", "Unripe", "Ripe", "Ripe", "Ripe", "Unripe", "Ripe"]
${PY_SPLIT}

class KNN:
    def __init__(self, k=3):
        self.k = k

    def fit(self, X, y):
        self.X = [list(x) for x in X]
        self.y = list(y)
        return self

    def predict_one(self, q):
        pairs = sorted((math.dist(x, q), label) for x, label in zip(self.X, self.y))
        votes = {}
        for d, label in pairs[:self.k]:
            votes[label] = votes.get(label, 0) + 1
        return max(votes, key=votes.get)

    def predict(self, Q):
        return [self.predict_one(q) for q in Q]

    def score(self, X, y):
        pred = self.predict(X)
        return sum(p == t for p, t in zip(pred, y)) / len(y)

mine = KNN(3).fit(X8, y8)
print("mine   :", mine.predict([[5, 5], [8, 2], [2, 9]]))
sk = KNeighborsClassifier(n_neighbors=3).fit(X8, y8)
print("sklearn:", sk.predict([[5, 5], [8, 2], [2, 9]]).tolist())

for k in [1, 3, 5, 7]:
    m = KNN(k).fit(train_X, train_y)
    s = KNeighborsClassifier(n_neighbors=k).fit(train_X, train_y)
    print("k =", k, "held-out: mine", m.score(val_X, val_y), "| sklearn", s.score(val_X, val_y))`,
    tg: { story: 'Karthik app-ku scikit-learn maadhiriye shape irukura model venum: <code>fit</code>, <code>predict</code>, <code>score</code>. Adha scratch-la irundhu katti, <code>KNeighborsClassifier</code> maadhiriye answers tharudhu nu prove pannunga.', task: '<code>KNN</code> class-a complete pannunga: <code>__init__(self, k=3)</code>; <code>fit(X, y)</code> data-va store panni <b>self return</b>; <code>predict(Q)</code> Q-oda ovvoru row-kkum oru label irukura list (k nearest vote, tie pakkathu label-ku); <code>score(X, y)</code> accuracy return. Program unga answers-ayum scikit-learn answers-ayum pakkam pakkam print pannum.', plan: 'fit: self.X, self.y store → return self. predict_one(q): (distance, label) pairs sorted → first self.k → dictionary vote. predict: ovvoru q-kkum predict_one. score: sari aanadhu ÷ len(y). Kadaisiya k = 1, 3, 5, 7-ku sklearn-oda compare.', hint: 'fit: self.X = X; self.y = y; return self. predict: ovvoru q-kkum zip(self.X, self.y) mela sorted (math.dist(x, q), label) pairs, first self.k labels count, max(votes, key=votes.get). score: sum(p == t for p, t in zip(self.predict(X), y)) / len(y).' } },

  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  { label: 'Bug hunt', title: 'The app calls ripe mangoes Unripe',
    story: 'Karthik\'s app sorts Murugan\'s mangoes with kNN. Slide 1 worked out the next mango, colour 5 and firmness 5: with k = 3 its 3 nearest labelled mangoes are 2 Ripe and 1 Unripe, so the answer is Ripe; with k = 5 they are 3 Ripe and 2 Unripe, again Ripe. Run the code: the app says Unripe for both. Murugan has also noticed that the app says Unripe much more often than he does.',
    task: 'Make <code>knn_classify(X, y, q, k)</code> correct: it returns the label that most of the k nearest mangoes have. Change only the line that is wrong.',
    starter: `import math

X = [[2, 8], [3, 7], [4, 6], [6, 3], [7, 5], [8, 3], [3, 9], [9, 2]]
y = ["Unripe", "Unripe", "Unripe", "Ripe", "Ripe", "Ripe",
     "Unripe", "Ripe"]

def knn_classify(X, y, q, k):
    pairs = sorted((math.dist(x, q), label) for x, label in zip(X, y))
    votes = {}
    for d, label in pairs[:k]:
        votes[label] = votes.get(label, 0) + 1
    return max(votes)

for k in [1, 3, 5]:
    print("k =", k, knn_classify(X, y, [5, 5], k))`, input: '',
    tests: [['mango (5, 5): k = 3 → Ripe and k = 5 → Ripe', "knn_classify(X, y, [5, 5], 3) == 'Ripe' and knn_classify(X, y, [5, 5], 5) == 'Ripe'"],
      ['other labels: 2 votes for cat beat 1 vote for dog', "knn_classify([[0], [1], [2], [9]], ['cat', 'cat', 'dog', 'dog'], [1.4], 3) == 'cat'"],
      ['three classes: Ripe (2 votes) beats Overripe and Unripe (1 each)', "knn_classify([[1, 1], [2, 2], [3, 3], [9, 9]], ['Ripe', 'Ripe', 'Overripe', 'Unripe'], [2, 2], 4) == 'Ripe'"]],
    hint: 'Which label does <code>max(votes)</code> return? It compares the dictionary keys, the words "Ripe" and "Unripe", in alphabetical order. Compare the counts instead: <code>max(votes, key=votes.get)</code>.',
    sol: `import math

X = [[2, 8], [3, 7], [4, 6], [6, 3], [7, 5], [8, 3], [3, 9], [9, 2]]
y = ["Unripe", "Unripe", "Unripe", "Ripe", "Ripe", "Ripe",
     "Unripe", "Ripe"]

def knn_classify(X, y, q, k):
    pairs = sorted((math.dist(x, q), label) for x, label in zip(X, y))
    votes = {}
    for d, label in pairs[:k]:
        votes[label] = votes.get(label, 0) + 1
    return max(votes, key=votes.get)       # the biggest count

for k in [1, 3, 5]:
    print("k =", k, knn_classify(X, y, [5, 5], k))`,
    why: 'On a dictionary, <code>max(votes)</code> compares the <b>keys</b>, the label words, so it returns the label that comes last in the alphabet: "Unripe" &gt; "Ripe". The counts were never looked at, so a mango with even one Unripe neighbour was called Unripe. A model with this slip still runs and is often right (whenever all the neighbours agree), so only a check against known answers shows it. <b>Rule:</b> a majority vote must compare the <b>counts</b>: <code>max(votes, key=votes.get)</code>. Whenever you pick "the best" with max or min, say with <code>key=</code> what is compared.',
    tg: { story: 'Karthik-oda app Murugan-oda mangoes-a kNN vechu sort pannudhu. Slide 1-la adutha mango (colour 5, firmness 5)-ku answer paathom: k = 3-na adhoda 3 nearest labelled mangoes 2 Ripe, 1 Unripe, so Ripe; k = 5-na 3 Ripe, 2 Unripe, adhuvum Ripe. Code-a run pannunga: app rendukkum Unripe nu solludhu. Murugan-um, app avara vida romba adhigama Unripe solludhu nu gavanichirukkaaru.',
      task: '<code>knn_classify(X, y, q, k)</code>-a sariyaakkunga: k nearest mangoes-la adhigam mangoes vechirukura label-a return pannanum. Thappaana line-a mattum maathunga.',
      plan: 'Run pannunga → k = 3, 5-ku Ripe varanum, Unripe varudhu nu paarunga → votes dictionary-a print panni counts paarunga → kadaisi line edha compare pannudhu nu yosinga.',
      hint: '<code>max(votes)</code> endha label-a return pannum? Adhu dictionary keys-a, "Ripe", "Unripe" words-a, alphabet order-la compare pannum. Counts-a compare pannunga: <code>max(votes, key=votes.get)</code>.',
      why: 'Dictionary-la <code>max(votes)</code> <b>keys</b>-a, adhaavadhu label words-a compare pannum, so alphabet-la kadaisiya vara label-a return pannum: "Unripe" &gt; "Ripe". Counts-a paakkave illa, so neighbours-la oru Unripe irundhaale Unripe nu sollidum. Indha slip irukura model run aagum, adikkadi sariyaavum irukkum (ella neighbours-um agree pannumbodhu), so therinja answers-oda check panna dhaan theriyum. <b>Rule:</b> majority vote <b>counts</b>-a compare pannanum: <code>max(votes, key=votes.get)</code>. max illa min vechu "best" edukkumbodhu, edha compare pannanum nu <code>key=</code>-la sollunga.' } },
];

const ALERTS = [
  { code: /\*\*\s*2/, no: /sqrt|\*\*\s*0?\.5|math\.dist|norm\(|hypot/, en: 'You add the squared differences but never take the <b>square root</b>, so you get d² (18) instead of d (4.243). Finish with <code>math.sqrt(total)</code>, or use <code>math.dist(p, q)</code>.', tg: 'Squared differences-a add pannureenga, aana <b>square root</b> edukkala, so d (4.243)-ku badhila d² (18) varudhu. <code>math.sqrt(total)</code>-oda mudinga, illa <code>math.dist(p, q)</code> use pannunga.' },
  { code: /max\(\s*set\(/, en: '<code>max(set(labels), key=labels.count)</code> finds the majority, but a <b>set has no fixed order</b>, so on a tie the winner can change from run to run. Count in a dictionary in neighbour order and use <code>max(votes, key=votes.get)</code>: a tie then goes to the nearer label.', tg: '<code>max(set(labels), key=labels.count)</code> majority kandupidikkum, aana <b>set-ku fixed order illa</b>, so tie-na ovvoru run-layum winner maaralaam. Neighbour order-la dictionary-la enni <code>max(votes, key=votes.get)</code> use pannunga: appo tie pakkathu label-ku pogum.' },
  { err: /Expected 2D array/, en: 'scikit-learn wants a <b>table</b> (a list of rows) even for one mango: <code>model.predict([[5, 5]])</code>, not <code>model.predict([5, 5])</code>.', tg: 'Oru mango-ku kooda scikit-learn oru <b>table</b> (rows list) kekkum: <code>model.predict([[5, 5]])</code>, <code>model.predict([5, 5])</code> illa.' },
  { err: /n_neighbors|n_samples_fit/, en: '<b>k is bigger than the number of training rows.</b> With 8 mangoes, k can be at most 8 (and k = 8 lets every mango vote).', tg: '<b>k training rows ennikkaiya vida periyadhu.</b> 8 mangoes-na k max 8 (k = 8-na ella mango-vum vote podum).' },
  { err: /unsupported operand type\(s\) for \+|can only concatenate str/, en: 'You are adding <b>labels</b> like "Ripe". Only numbers can be averaged (kNN regression); for names, count the votes instead.', tg: '"Ripe" maadhiri <b>labels</b>-a add pannureenga. Numbers mattum dhaan average aagum (kNN regression); perugal-na votes-a ennunga.' },
  { code: /def\s+fit\s*\(/, err: /has no attribute|NotFittedError|not fitted|NoneType/, en: 'In the class, <code>fit</code> must <b>store</b> the data on self (<code>self.X = X; self.y = y</code>) and <b>return self</b>, so that <code>KNN(3).fit(X, y).predict(...)</code> works.', tg: 'Class-la <code>fit</code> data-va self-la <b>store</b> pannanum (<code>self.X = X; self.y = y</code>), <b>self return</b> pannanum, appo dhaan <code>KNN(3).fit(X, y).predict(...)</code> work aagum.' },
  { code: /\[\s*:\s*k\s*\+\s*1\s*\]|\[\s*1\s*:\s*(self\.)?k\s*\]/, en: '<b>Off by one:</b> the k nearest are <code>pairs[:k]</code> (positions 0 … k − 1). <code>[:k + 1]</code> takes one too many and <code>[1:k]</code> drops the nearest one.', tg: '<b>Off by one:</b> k nearest = <code>pairs[:k]</code> (positions 0 … k − 1). <code>[:k + 1]</code> onnu adhigam edukkum, <code>[1:k]</code> nearest-a vittudum.' },
  { code: /reverse\s*=\s*True/, en: '<code>reverse=True</code> puts the <b>farthest</b> rows first, so the slice takes the k farthest. Sort in ascending order (the default).', tg: '<code>reverse=True</code> <b>thooramaana</b> rows-a modhalla podum, so slice k thooramaanadha edukkum. Ascending order-la (default) sort pannunga.' },
];

/* ---------- Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define machine learning using Mitchell\'s definition.', co: '—', k: 'K1',
      a: 'A computer program is said to <b>learn</b> from experience <b>E</b> with respect to some task <b>T</b> and performance measure <b>P</b>, if its performance at T, as measured by P, improves with E (Tom Mitchell, 1997). Example: a spam filter (T = mark emails, P = % marked correctly, E = emails users marked).',
      tg: { q: 'Mitchell definition vechu machine learning-a define pannunga.', a: 'Task T-la, measure P-aal paarththa performance, experience E koodak kooda better aanaa program kathukkudhu. T, P, E-ku oru example (spam filter) kandippaa ezhudhunga.' } },
    { q: 'Distinguish traditional programming and machine learning.', co: '—', k: 'K2',
      a: '<b>Traditional programming:</b> a person writes the rules; data + rules → answers (e.g. IF colour ≥ 6 AND firmness ≤ 4 THEN Ripe). <b>Machine learning:</b> the computer finds the rules; data + answers (labelled examples) → model, then model + new data → answers. ML suits rules that are hard to write or that keep changing.',
      tg: { q: 'Traditional programming, machine learning vithiyaasam.', a: 'Traditional: person rules ezhudhuvaar, data + rules → answers. ML: data + answers → model, appuram model + pudhu data → answers. Rendu diagram lines ezhudhunga.' } },
    { q: 'Identify the task T, performance measure P and experience E for an email spam filter.', co: '—', k: 'K2',
      a: '<b>T:</b> classify each incoming email as spam or not spam. <b>P:</b> the percentage of emails classified correctly. <b>E:</b> a collection of emails that users have already marked as spam or not spam.',
      tg: { q: 'Email spam filter-ku T, P, E kandupidinga.', a: 'T = email-a spam / spam illa nu classify; P = sariyaa classify aana emails %; E = users already mark panna emails.' } },
    { q: 'What is a feature and a feature vector? Write the feature vector of mango C (colour 4, firmness 6).', co: '—', k: 'K1',
      a: 'A <b>feature</b> (attribute) is one measurable property of an example, e.g. colour. A <b>feature vector</b> lists all the features of one example as numbers in a fixed order: x<sub>C</sub> = (4, 6). The feature vectors of all examples form the table X (n × d).',
      tg: { q: 'Feature, feature vector enna? Mango C-oda feature vector ezhudhunga.', a: 'Feature = oru example-la measure panna mudiyura oru property (colour). Feature vector = oru example-oda ella features-um oru order-la numbers-aa: x_C = (4, 6).' } },
    { q: 'What is a label? Distinguish labelled and unlabelled data.', co: '—', k: 'K1',
      a: 'The <b>label</b> (target, class) is the answer we want to predict for an example (Ripe / Unripe). <b>Labelled data</b> has the label for every row (Murugan\'s 8 graded mangoes) and is used for supervised training. <b>Unlabelled data</b> has only the features (today\'s 500 unsorted mangoes); the model predicts its labels, or unsupervised methods find structure in it.',
      tg: { q: 'Label enna? Labelled, unlabelled data vithiyaasam.', a: 'Label = predict panna vendiya answer. Labelled data-la ovvoru row-kkum answer irukku (training-ku). Unlabelled-la features mattum (predict panna illa clustering-ku).' } },
    { q: 'What is a model (hypothesis)? What is meant by the hypothesis space?', co: '—', k: 'K1',
      a: 'A <b>model</b> or hypothesis h is the learnt function that maps a feature vector to a prediction, ŷ = h(x). The <b>hypothesis space</b> H is the set of all models the learning method is allowed to choose from (e.g. all decision trees on the given attributes); training picks the h in H that fits the training examples best.',
      tg: { q: 'Model (hypothesis) enna? Hypothesis space-na enna?', a: 'Model h = x-a ŷ-aa maathura kathukitta function. Hypothesis space H = method edukka mudiyura ella models-um; training H-la irundhu best h-a edukkum.' } },
    { q: 'Distinguish training and prediction (inference).', co: '—', k: 'K2',
      a: '<b>Training</b> (fitting) builds the model from labelled examples: <code>model.fit(X, y)</code>; for kNN it only stores the data. <b>Prediction</b> (inference) applies the trained model to new, unlabelled examples: <code>model.predict([[5, 5]])</code> → Ripe. Training uses y; prediction produces ŷ.',
      tg: { q: 'Training, prediction (inference) vithiyaasam.', a: 'Training = labelled examples-la irundhu model kattuvadhu (fit). Prediction = pudhu examples-la model-a use pannuvadhu (predict → ŷ).' } },
    { q: 'Distinguish supervised and unsupervised learning with one example each.', co: '—', k: 'K2',
      a: '<b>Supervised:</b> the training data has labels (x, y); the model learns x → y. Example: Ripe / Unripe from labelled mangoes. <b>Unsupervised:</b> only x, no labels; the method finds groups or patterns. Example: grouping supermarket customers (clustering), "bread → butter" rules (association).',
      tg: { q: 'Supervised, unsupervised vithiyaasam, ovvonnukkum oru example.', a: 'Supervised: labels irukku (mango ripeness). Unsupervised: labels illa, groups / patterns thedum (customer clustering, association rules).' } },
    { q: 'Distinguish classification and regression with one example each.', co: '—', k: 'K2',
      a: '<b>Classification:</b> the target is a category from a fixed list; e.g. Ripe / Unripe, spam / not spam. Scored by accuracy. <b>Regression:</b> the target is a number where size and difference matter; e.g. sweetness in °Brix, tomato price in ₹. Scored by the size of the error. kNN does both: vote vs average.',
      tg: { q: 'Classification, regression vithiyaasam, examples-oda.', a: 'Classification: target oru category (Ripe / Unripe). Regression: target oru alavu number (°Brix, ₹). kNN: vote vs average.' } },
    { q: 'How do you decide from the target column whether a problem is classification or regression? Decide for (i) pincode (ii) monthly rent.', co: '—', k: 'K2',
      a: 'Ask whether a value <b>half-way</b> between two targets makes sense. If the targets are names from a list (even when written with digits) → classification; if they are quantities → regression. (i) Pincode: the average of two pincodes is no place, so it is a category → <b>classification</b>. (ii) Rent: ₹ 12,500 lies between ₹ 10,000 and ₹ 15,000 → <b>regression</b>.',
      tg: { q: 'Target column vechu classification-aa regression-aa nu epdi mudivu pannuvadhu? Pincode, rent.', a: '"Naduvula" test: rendu targets naduvula oru value-ku artham irukkaa? Pincode → illa → classification. Rent → irukku → regression.' } },
    { q: 'What is reinforcement learning? Name its main parts.', co: '—', k: 'K1',
      a: 'In reinforcement learning an <b>agent</b> learns by acting in an <b>environment</b>: in each <b>state</b> it takes an <b>action</b> and receives a <b>reward</b> (often delayed). No correct action is given; the agent learns a <b>policy</b> that maximises the total reward. Example: a program learning Ludo or chess by winning and losing.',
      tg: { q: 'Reinforcement learning enna? Parts sollunga.', a: 'Agent environment-la act panni reward vaangi kathukkum. Parts: agent, environment, state, action, reward, policy. Example: Ludo program.' } },
    { q: 'What is clustering? Give one application.', co: '—', k: 'K1',
      a: '<b>Clustering</b> is unsupervised learning that puts similar examples into groups (clusters) without any labels, so that examples in a group are close to each other and far from other groups. Application: grouping a supermarket\'s customers by their purchases to plan offers.',
      tg: { q: 'Clustering enna? Oru application.', a: 'Labels illaama similar examples-a groups-aa podradhu (unsupervised). Example: supermarket customers grouping.' } },
    { q: 'List the steps of a machine learning workflow.', co: '—', k: 'K1',
      a: '(1) Define the question; (2) collect data; (3) clean it (missing values, duplicates, wrong labels); (4) choose and prepare features (drop IDs, scale); (5) choose a model; (6) train (fit); (7) evaluate on held-out data the model has not seen; (8) predict, use, monitor and retrain.',
      tg: { q: 'ML workflow steps ezhudhunga.', a: 'Question → collect → clean → features → model → train → evaluate (held-out) → predict / use. 8 steps-um order-la.' } },
    { q: 'Compute the Euclidean distance between q = (5, 5) and A = (2, 8).', co: '—', k: 'K3',
      a: 'd = √((2 − 5)² + (8 − 5)²) = √(9 + 9) = √18 = <b>4.243</b>.',
      tg: { q: 'q = (5, 5), A = (2, 8) Euclidean distance.', a: 'Subtract (−3, 3), square (9, 9), add (18), root → 4.243. Ovvoru step-um ezhudhunga.' } },
    { q: 'Write the steps of the k-nearest neighbours (kNN) algorithm.', co: '—', k: 'K1',
      a: '(1) Store the labelled training data and choose k. (2) For a new example q, compute its distance to every training row. (3) Sort the rows by distance. (4) Take the k nearest. (5) Classification: majority vote of their labels; regression: average of their values.',
      tg: { q: 'kNN algorithm steps.', a: 'Store + k choose → ovvoru row-kkum distance → sort → k nearest → vote (illa average).' } },
    { q: 'Why is kNN called a lazy (instance-based) learner?', co: '—', k: 'K2',
      a: 'kNN builds no rule at training time: <code>fit</code> only stores the training examples. All the work (distances, sorting, voting) is done at prediction time using the stored instances. So training is instant but each prediction costs n distance computations; eager learners like decision trees do the work during training.',
      tg: { q: 'kNN-a yen lazy learner nu solrom?', a: 'Training-la rule kattaadhu, data-va store mattum pannum; ella velaiyum prediction neraththula. Training vegam, prediction mella.' } },
    { q: 'What happens in kNN when k is too small or too large?', co: '—', k: 'K2',
      a: '<b>Too small</b> (k = 1): one noisy or mislabelled neighbour decides; the model follows the noise (overfitting) and scores 100% on its own training rows. <b>Too large</b> (k close to n): far, unlike examples vote too and every query drifts to the majority class (underfitting). Choose k on held-out data.',
      tg: { q: 'kNN-la k romba chinnadhaa, romba periyadhaa irundhaa enna aagum?', a: 'Chinna k: oru noisy neighbour mudivu pannum (overfitting). Periya k: thoora irukuravanga vote, majority class (underfitting). Held-out data-la choose pannunga.' } },
    { q: 'Why is an odd k preferred for two classes? How can a tie be broken?', co: '—', k: 'K2',
      a: 'With two classes an odd number of votes can never split equally, so there is always a winner. With an even k (or more classes) ties can happen; common rules are: give the tie to the class of the nearest neighbour, weight votes by 1/distance, or (scikit-learn) pick the class that comes first in sorted order.',
      tg: { q: 'Rendu classes-ku odd k yen? Tie-a epdi udaippadhu?', a: 'Odd votes samamaa piriyaadhu. Tie-na: nearest neighbour class, 1/distance weight, illa scikit-learn maadhiri sorted order-la modhal class.' } },
    { q: 'Why is feature scaling needed for kNN? Find the min–max value of 275 g when the weights range from 200 g to 300 g.', co: '—', k: 'K3',
      a: 'Distance adds squared differences, so a feature measured in large units (grams, rupees) dominates and the result depends on the unit. Scaling puts all features on the same range. Min–max: x′ = (275 − 200) / (300 − 200) = 75 / 100 = <b>0.75</b>.',
      tg: { q: 'kNN-ku scaling yen venum? 275 g-oda min–max value.', a: 'Periya unit feature distance-a aalum. (275 − 200) / 100 = 0.75.' } },
    { q: 'The 3 nearest neighbours of a new mango are Unripe (12 °Brix), Ripe (16 °Brix) and Ripe (17 °Brix). Give the kNN class, P(Ripe) and the predicted sweetness.', co: '—', k: 'K3',
      a: 'Votes: Ripe 2, Unripe 1 → <b>Ripe</b>. P(Ripe) = 2/3 = <b>0.667</b>. kNN regression: (12 + 16 + 17) / 3 = 45 / 3 = <b>15.0 °Brix</b>.',
      tg: { q: '3 nearest: Unripe (12), Ripe (16), Ripe (17). Class, P(Ripe), sweetness?', a: 'Vote → Ripe; 2/3 = 0.667; average 45/3 = 15.0.' } },
  ],
  partB: [
    { q: 'Define machine learning using Mitchell\'s definition. Explain T, P and E with three examples, and compare machine learning with traditional programming using block diagrams.', marks: 13, co: '—', k: 'K2',
      a: `<ol><li><b>Definition</b> <span class="mk">3 marks</span> A program learns from experience E with respect to task T and performance measure P if its performance at T, measured by P, improves with E (Mitchell, 1997).</li>
        <li><b>Three examples</b> <span class="mk">4 marks</span> Mango sorter: T = label Ripe / Unripe, P = % correct, E = mangoes labelled by the seller. Spam filter: T = mark spam, P = % correct, E = emails marked by users. Tomato price at Koyambedu: T = predict tomorrow's price, P = average error in ₹, E = past prices with rain and arrivals. (Chess: T = play, P = % won, E = games played.)</li>
        <li><b>Block diagrams</b> <span class="mk">3 marks</span> Traditional: [data] + [rules] → [program] → [answers]. ML: [data] + [answers] → [learning] → [model]; [model] + [new data] → [answers].</li>
        <li><b>Comparison</b> <span class="mk">3 marks</span> Rules written by a person vs learnt from labelled examples; rule must be rewritten for new cases vs retrain with new labels; ML suits rules that are hard to state or change often (Karthik's rule: 7/8 correct, 7/10 after a new variety; kNN adapts after two more labels).</li></ol>`,
      tg: { q: 'Mitchell definition, moonu examples-oda T, P, E, block diagrams-oda traditional programming vs ML.', a: 'Plan: definition (3) → 3 examples T/P/E table (4) → rendu block diagrams (3) → comparison points + mango rule 7/8, 7/10 (3).' } },
    { q: 'Using a small dataset of mangoes (colour, firmness, Ripe / Unripe), explain the terms: dataset, example, feature, feature vector, label, labelled and unlabelled data, model, training, prediction, parameter and hyperparameter.', marks: 13, co: '—', k: 'K2',
      a: `<ol><li><b>The dataset</b> <span class="mk">2 marks</span> Draw the 8-row table A–H with Colour, Firmness, Label; D = {(x<sub>i</sub>, y<sub>i</sub>)}, n = 8, d = 2.</li>
        <li><b>Example, feature, feature vector</b> <span class="mk">3 marks</span> Example = one row (mango C); feature = one column (colour); feature vector x<sub>C</sub> = (4, 6); X is 8 × 2.</li>
        <li><b>Label, labelled / unlabelled</b> <span class="mk">2 marks</span> y<sub>C</sub> = Unripe; the 8 graded mangoes are labelled; the new mango q = (5, 5) and today's unsorted stock are unlabelled.</li>
        <li><b>Model, training, prediction</b> <span class="mk">4 marks</span> Model h: x → ŷ from the hypothesis space H; training = <code>fit(X, y)</code> (kNN stores the rows); prediction = <code>predict([[5, 5]])</code> → ŷ = Ripe; y vs ŷ.</li>
        <li><b>Parameter vs hyperparameter</b> <span class="mk">2 marks</span> Parameters are learnt by fit (tree questions, network weights); hyperparameters are chosen by us before training (k in kNN).</li></ol>`,
      tg: { q: 'Mango dataset vechu ML words-a explain pannunga.', a: 'Plan: table varainju (2) → example / feature / vector (3) → label, labelled / unlabelled (2) → model, fit, predict, y vs ŷ (4) → parameter vs hyperparameter (2).' } },
    { q: 'Explain the types of machine learning: supervised (classification and regression), unsupervised (clustering and association) and reinforcement learning, with examples. Indicate which units of this course use each type.', marks: 13, co: '—', k: 'K2',
      a: `<ol><li><b>Supervised</b> <span class="mk">4 marks</span> Labelled (x, y); learn x → y. Classification: target a category (Ripe / Unripe, spam, crop type). Regression: target a number (°Brix, ₹ price, rent). How to tell: the half-way test on the target column.</li>
        <li><b>Unsupervised</b> <span class="mk">3 marks</span> Only x. Clustering: groups of similar examples (customer segments). Association rules: items bought together, "bread → butter" (Apriori, ECLAT).</li>
        <li><b>Reinforcement</b> <span class="mk">2 marks</span> Agent, environment, state, action, reward, policy; learns from delayed rewards (Ludo / chess program, robot walking).</li>
        <li><b>Course map</b> <span class="mk">4 marks</span> Unit 0 (Topics 8–10) kNN, evaluation, linear / logistic regression: supervised. Unit I (11–19) decision trees: supervised classification. Unit II: rule induction (20–22) supervised; association rules, Apriori, ECLAT (23–25) unsupervised. Unit III (26–34) Bayes and ensembles: supervised. Units IV–V (35–48) neural networks: supervised (Hebbian learning needs no labels). Reinforcement learning is not covered further.</li></ol>`,
      tg: { q: 'ML vagaigal examples-oda, course units map-oda.', a: 'Plan: supervised (cls + reg, half-way test) (4) → unsupervised (clustering, association) (3) → reinforcement parts (2) → unit-wise map (4).' } },
    { q: 'Explain the steps of a machine learning project with the example of a mango-sorting app. Why must the model be evaluated on data it was not trained on?', marks: 13, co: '—', k: 'K2',
      a: `<ol><li><b>Steps</b> <span class="mk">8 marks</span> (1) Question: is this mango ripe (classification)? (2) Collect: measure colour and firmness, seller labels them. (3) Clean: missing values, typing errors, duplicates, wrong labels. (4) Features: keep colour, firmness; drop the ID; min–max scale. (5) Model: kNN. (6) Train: <code>fit</code> stores 16 labelled mangoes. (7) Evaluate: accuracy on 8 held-out mangoes. (8) Predict and use; retrain with new labels.</li>
        <li><b>Why held-out data</b> <span class="mk">3 marks</span> A model can memorise its training rows: 1-NN scores 16/16 = 1.0 on its own training mangoes (each is its own nearest neighbour) but only 5/8 = 0.625 on held-out mangoes. Only unseen data shows real performance.</li>
        <li><b>Choosing k with it</b> <span class="mk">2 marks</span> Held-out accuracy: k = 1 → 0.625, 3 → 0.75, 5 → 1.0, 15 → 0.5; choose k = 5. (Topic 9 covers splits and metrics in depth.)</li></ol>`,
      tg: { q: 'Mango app example-oda ML project steps; yen held-out data-la evaluate pannanum?', a: 'Plan: 8 steps ovvonnukkum mango example (8) → 1-NN 16/16 vs 5/8 (3) → k table, k = 5 (2).' } },
    { q: 'Eight mangoes (colour, firmness, label) are A (2, 8) U, B (3, 7) U, C (4, 6) U, D (6, 3) R, E (7, 5) R, F (8, 3) R, G (3, 9) U, H (9, 2) R. Classify the new mango q = (5, 5) using kNN with k = 1, 3 and 5. Show all working.', marks: 13, co: '—', k: 'K3',
      a: `<ol><li><b>Distance table</b> <span class="mk">5 marks</span> d = √((c − 5)² + (f − 5)²): A √18 = 4.243, B √8 = 2.828, C √2 = 1.414, D √5 = 2.236, E √4 = 2.000, F √13 = 3.606, G √20 = 4.472, H √25 = 5.000.</li>
        <li><b>Sorted order</b> <span class="mk">2 marks</span> C (1.414, U), E (2, R), D (2.236, R), B (2.828, U), F (3.606, R), A (4.243, U), G (4.472, U), H (5, R).</li>
        <li><b>k = 1</b> <span class="mk">1 mark</span> C → <b>Unripe</b>.</li>
        <li><b>k = 3</b> <span class="mk">2 marks</span> C, E, D: Ripe 2, Unripe 1 → <b>Ripe</b>; P(Ripe) = 0.667.</li>
        <li><b>k = 5</b> <span class="mk">2 marks</span> C, E, D, B, F: Ripe 3, Unripe 2 → <b>Ripe</b>; P(Ripe) = 0.6.</li>
        <li><b>Comment</b> <span class="mk">1 mark</span> The answer depends on k (k = 7 gives Unripe 4 : 3); odd k avoids ties.</li></ol>`,
      tg: { q: '8 mangoes table; q = (5, 5)-a k = 1, 3, 5-ku kNN-aal classify pannunga.', a: 'Plan: 8 distances Δ, d², d-oda table (5) → sorted order (2) → k = 1, 3, 5 votes (5) → k-a poruthadhu nu comment (1).' } },
    { q: 'Explain kNN regression and vote shares. For the mangoes of the previous question with sweetness A 8, B 10, C 12, D 17, E 16, F 18, G 7, H 19 °Brix, predict the sweetness of q = (5, 5) for k = 1, 3, 5 and 8, and give P(Ripe) for k = 3 and 5. Comment on the effect of k.', marks: 13, co: '—', k: 'K3',
      a: `<ol><li><b>kNN regression</b> <span class="mk">3 marks</span> Same neighbours as classification; ŷ = (1/k) Σ y<sub>i</sub> over N<sub>k</sub>. Vote share P(c | q) = (number of neighbours of class c) / k = <code>predict_proba</code>.</li>
        <li><b>Neighbours</b> <span class="mk">2 marks</span> Sorted: C 12, E 16, D 17, B 10, F 18, A 8, G 7, H 19.</li>
        <li><b>Predictions</b> <span class="mk">4 marks</span> k = 1: 12. k = 3: (12 + 16 + 17) / 3 = 15.0. k = 5: 73 / 5 = 14.6. k = 8: 107 / 8 = 13.375 (the mean of all mangoes).</li>
        <li><b>Vote shares</b> <span class="mk">2 marks</span> k = 3: 2/3 = 0.667; k = 5: 3/5 = 0.6.</li>
        <li><b>Effect of k</b> <span class="mk">2 marks</span> Small k follows single mangoes (noisy); large k averages in far, unlike mangoes and tends to the overall mean (13.375) or the majority class.</li></ol>`,
      tg: { q: 'kNN regression, vote shares; (5, 5)-ku k = 1, 3, 5, 8 sweetness, P(Ripe).', a: 'Plan: formula (3) → sorted sweetness (2) → 12, 15.0, 14.6, 13.375 (4) → 0.667, 0.6 (2) → k effect (2).' } },
    { q: 'Why is feature scaling necessary in kNN? A new mango Q = (colour 8, 250 g) is compared with P = (2, 255 g, Unripe) and R = (9, 290 g, Ripe). Colour ranges 1–10 and weight 200–300 g. Find the nearest mango without and with min–max scaling, and explain the result.', marks: 13, co: '—', k: 'K3',
      a: `<ol><li><b>Reason</b> <span class="mk">3 marks</span> Distance adds squared differences of all features; a feature in large units dominates and the answer changes with the unit (g vs kg).</li>
        <li><b>Raw</b> <span class="mk">3 marks</span> d(Q, P) = √(6² + 5²) = √61 = 7.810; d(Q, R) = √(1² + 40²) = √1601 = 40.012 → P nearest → Unripe.</li>
        <li><b>Scaled</b> <span class="mk">4 marks</span> x′ = (x − min)/(max − min): Q′ = (7/9, 0.5) = (0.778, 0.5), P′ = (0.111, 0.55), R′ = (0.889, 0.9). d(Q′, P′) = √(0.667² + 0.05²) = 0.669; d(Q′, R′) = √(0.111² + 0.4²) = 0.415 → R nearest → Ripe.</li>
        <li><b>Explanation</b> <span class="mk">3 marks</span> Unscaled, a 40 g gap outweighs the whole colour scale; after scaling both features count. Use the training min and max for new data (MinMaxScaler); z-score standardisation is the other common choice.</li></ol>`,
      tg: { q: 'Scaling yen venum; Q, P, R-ku raw, scaled distances.', a: 'Plan: reason (3) → raw 7.810 vs 40.012 → P (3) → scaled 0.669 vs 0.415 → R (4) → explanation, training min / max (3).' } },
    { q: 'How is the value of k chosen in kNN? Using the table of training and held-out accuracy below, choose k and explain overfitting and underfitting. k: 1, 3, 5, 7, 9, 11, 13, 15; training: 1.0, 0.875, 0.875, 0.8125, 0.8125, 0.8125, 0.75, 0.5625; held-out: 0.625, 0.75, 1.0, 0.75, 0.75, 0.75, 0.625, 0.5.', marks: 13, co: '—', k: 'K3',
      a: `<ol><li><b>k is a hyperparameter</b> <span class="mk">2 marks</span> Not learnt by fit; chosen by trying several values on held-out (validation) data.</li>
        <li><b>Reading the table</b> <span class="mk">4 marks</span> Training accuracy is highest at k = 1 (1.0) because each mango is its own neighbour, so it cannot be used to choose k. Held-out accuracy peaks at <b>k = 5 (1.0)</b>.</li>
        <li><b>Overfitting</b> <span class="mk">2 marks</span> k = 1: perfect on training, 0.625 on new mangoes: follows the noise.</li>
        <li><b>Underfitting</b> <span class="mk">2 marks</span> k = 15 of 16: almost all mangoes vote, answers drift to the majority class (9 of 16 Ripe): 0.5.</li>
        <li><b>Rules of thumb</b> <span class="mk">3 marks</span> Start near √n (√16 = 4 → try 3, 5); odd k for two classes; tie rule (nearest class); scale features first; confirm with cross-validation (Topic 9).</li></ol>`,
      tg: { q: 'k-a epdi choose pannuvadhu; table vechu k, overfitting, underfitting.', a: 'Plan: hyperparameter (2) → training k = 1 yen 1.0, held-out best k = 5 (4) → overfitting k = 1 (2) → underfitting k = 15 (2) → √n, odd k, scaling, CV (3).' } },
    { q: 'Write a Python function <code>knn_predict(X, y, q, k)</code> from scratch (no libraries except math) and trace it for the 8-mango dataset with q = (5, 5) and k = 3.', marks: 13, co: '—', k: 'K3',
      a: `<ol><li><b>Program</b> <span class="mk">5 marks</span><pre>import math
def knn_predict(X, y, q, k):
    dists = []
    for i in range(len(X)):
        d = math.dist(X[i], q)
        dists.append((d, y[i]))
    dists.sort()
    top = dists[:k]
    votes = {}
    for d, label in top:
        votes[label] = votes.get(label, 0) + 1
    return max(votes, key=votes.get)</pre></li>
        <li><b>Trace: distances</b> <span class="mk">3 marks</span> dists = [(4.243, U), (2.828, U), (1.414, U), (2.236, R), (2.0, R), (3.606, R), (4.472, U), (5.0, R)].</li>
        <li><b>Trace: sort and slice</b> <span class="mk">2 marks</span> sorted → (1.414, U), (2.0, R), (2.236, R), …; top = first 3.</li>
        <li><b>Trace: vote</b> <span class="mk">2 marks</span> votes = {Unripe: 1, Ripe: 2} → returns <b>Ripe</b>.</li>
        <li><b>Note</b> <span class="mk">1 mark</span> On a tie, max keeps the first key inserted, i.e. the nearer label.</li></ol>`,
      tg: { q: 'knn_predict scratch-la ezhudhi (5, 5), k = 3-ku trace pannunga.', a: 'Plan: program (5) → 8 distances list (3) → sort, top 3 (2) → votes dictionary → Ripe (2) → tie note (1).' } },
    { q: 'Explain how kNN is used with scikit-learn (KNeighborsClassifier, fit, predict, kneighbors, predict_proba, KNeighborsRegressor) for the mango data, and list the advantages and disadvantages of kNN.', marks: 13, co: '—', k: 'K2',
      a: `<ol><li><b>Code</b> <span class="mk">4 marks</span> <code>model = KNeighborsClassifier(n_neighbors=3).fit(X, y)</code>; <code>model.predict([[5, 5]])</code> → ['Ripe']; <code>model.kneighbors([[5, 5]])</code> → distances [1.414, 2, 2.236], rows [2, 4, 3]; <code>model.predict_proba([[5, 5]])</code> → [0.667, 0.333] in <code>classes_</code> order ['Ripe', 'Unripe']; <code>KNeighborsRegressor(n_neighbors=3).fit(X, sweet).predict([[5, 5]])</code> → [15.].</li>
        <li><b>Note</b> <span class="mk">1 mark</span> predict needs a 2-D input [[5, 5]]; fit only stores the data.</li>
        <li><b>Advantages</b> <span class="mk">4 marks</span> Simple to understand and compute by hand; no training time; works for classification and regression and for many classes; new labelled data is used at once; the decision border can take any shape.</li>
        <li><b>Disadvantages</b> <span class="mk">4 marks</span> Slow prediction (n distances each, 1,000 × 50 = 50,000 for 50 new mangoes); stores all data; needs feature scaling; sensitive to irrelevant features and noise; k must be chosen; distances lose meaning with very many features.</li></ol>`,
      tg: { q: 'scikit-learn-la kNN, advantages, disadvantages.', a: 'Plan: code + outputs (4) → 2-D input, fit stores (1) → 4 advantages (4) → 4 disadvantages (4).' } },
  ],
};

/* ---------- Animations ---------- */
const outBox = s => s ? `<div class="lhead">Output</div><div class="out">${esc2(s)}</div>` : '';
const ANIMS = {
  /* NEW WORD: machine learning. Rules written by hand vs rules learnt from labelled examples */
  rules(el){
    const lines = [`<b>${L2s('Traditional programming', 'Traditional programming')}</b>`, L2s('data + rules → answers', 'data + rules → answers'), L2s('Karthik\'s rule on the 8 mangoes: 7 of 8 right', 'Karthik rule 8 mangoes-la: 8-la 7 sari'), L2s('new variety: 7 of 10 right → rewrite the rule by hand', 'pudhu variety: 10-la 7 sari → rule-a kaila thirumba ezhudhu'), `<b>${L2s('Machine learning', 'Machine learning')}</b>`, L2s('data + answers → model (learning)', 'data + answers → model (learning)'), L2s('model + new mango → answer', 'model + pudhu mango → answer'), L2s('new variety: label 2 more mangoes, the model adjusts', 'pudhu variety: innum 2 mangoes-ku label, model thaane adjust')];
    const flow = items => `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0">${items.join('')}</div>`;
    const TRAD = flow([box(`📋 ${L2s('data', 'data')}<br><small>colour, firmness</small>`, '#2e44b8'), plusS, box(`✍️ ${L2s('rules', 'rules')}<br><small>${L2s('written by Karthik', 'Karthik ezhudhunadhu')}</small>`, '#c9403a'), arrow, box(`💻 ${L2s('program', 'program')}`, '#667085'), arrow, box(`✅ ${L2s('answers', 'answers')}<br><small>Ripe / Unripe</small>`, '#0f766e')]);
    const ML1 = flow([box(`📋 ${L2s('data', 'data')}<br><small>X: 8 × 2</small>`, '#2e44b8'), plusS, box(`✅ ${L2s('answers', 'answers')}<br><small>${L2s('Murugan\'s labels', 'Murugan labels')}</small>`, '#0f766e'), arrow, box(`🧠 ${L2s('learning', 'learning')}<br><small>fit</small>`, '#667085'), arrow, box(`📦 ${L2s('model', 'model')}<br><small>${L2s('the rule, found', 'kandupidicha rule')}</small>`, '#6d4bc2')]);
    const ML2 = flow([box(`📦 ${L2s('model', 'model')}`, '#6d4bc2'), plusS, box(`🥭 ${L2s('new mango', 'pudhu mango')}<br><small>(5, 5)</small>`, '#2e44b8'), arrow, box(`✅ ${labC('Ripe')}<br><small>predict</small>`, '#d97706')]);
    const EX = [['K1', 4, 3, 'Ripe'], ['K2', 5, 1, 'Ripe']];
    const frames = [
      { pic: TRAD, on: [0, 1], upto: 2, vars: [lv('data', L2s('what we measure', 'measure panradhu'), 'colour, firmness', L2s('for each mango', 'ovvoru mango-kkum')), lv('rules', L2s('written by a person', 'oru person ezhudhuradhu'), 'colour ≥ 6 AND firmness ≤ 4', 'Karthik', true), lv('answers', L2s('come out of the program', 'program-la irundhu varum'), 'Ripe / Unripe', '')],
        cap: ['<b>Traditional programming:</b> a person writes the rule, the computer applies it to the data and gives answers. Karthik\'s rule: Ripe if colour ≥ 6 and firmness ≤ 4.', '<b>Traditional programming:</b> oru person rule ezhudhuvaar, computer adha data-la apply panni answers tharum. Karthik rule: colour ≥ 6, firmness ≤ 4-na Ripe.'] },
      { pic: mgTable({ rule: true }), on: 2, upto: 3, vars: [lv(L2s('right', 'sari'), L2s('rule = Murugan\'s label', 'rule = Murugan label'), '7', 'A, B, C, D, F, G, H'), lv(L2s('wrong', 'thappu'), L2s('rule ≠ label', 'rule ≠ label'), '1', L2s('E = (7, 5): firmness 5 > 4', 'E = (7, 5): firmness 5 > 4'), true), lv(L2s('share right', 'sari share'), L2s('accuracy', 'accuracy'), '0.875', '7 ÷ 8', true)],
        cap: ['On the 8 labelled mangoes the rule is right 7 times: <b>7 / 8 = 0.875</b>. It misses E (colour 7, firmness 5), a ripe mango that is still a little firm.', '8 labelled mangoes-la rule 7 thadava sari: <b>7 / 8 = 0.875</b>. E-a (colour 7, firmness 5) miss pannudhu, konjam firm-aa irukura ripe mango.'] },
      { pic: mgTable({ rule: true, extra: EX }), on: 3, upto: 4, vars: [lv('K1, K2', L2s('new variety: ripe but greenish', 'pudhu variety: ripe, aana green'), '(4, 3), (5, 1)', L2s('colour below 6', 'colour 6-ku keezha')), lv(L2s('share right', 'sari share'), L2s('on 10 mangoes', '10 mangoes-la'), '0.7', '7 ÷ 10', true)],
        cap: ['A new variety from Krishnagiri stays greenish when ripe. The rule calls both new ripe mangoes Unripe: <b>7 / 10 = 0.7</b>. Karthik must rewrite the rule by hand.', 'Krishnagiri pudhu variety pazhuthaalum green-aa irukkum. Rule rendu pudhu ripe mangoes-ayum Unripe nu solludhu: <b>7 / 10 = 0.7</b>. Karthik rule-a kaila thirumba ezhudhanum.'] },
      { pic: ML1, on: [4, 5], upto: 6, vars: [lv('X', L2s('features of the labelled mangoes', 'labelled mangoes features'), '8 × 2', 'colour, firmness'), lv('y', L2s('the answers (labels)', 'answers (labels)'), L2s('8 labels', '8 labels'), L2s('given by Murugan', 'Murugan kuduthadhu'), true), lv(L2s('model', 'model'), 'kNN, k = 3', L2s('stores the 8 rows', '8 rows store'), 'model.fit(X, y)', true)],
        cap: ['<b>Machine learning turns it around:</b> we give the data <b>and the answers</b>; learning produces the model. Nobody types "colour ≥ 6". For kNN, learning means storing the labelled rows.', '<b>Machine learning thalaikeezha thirupudhu:</b> data-vum <b>answers-um</b> kudukkurom; learning model-a tharum. Yaarum "colour ≥ 6" type pannala. kNN-ku learning = labelled rows-a store pannuradhu.'] },
      { pic: ML2, on: 6, upto: 7, vars: [lv('q', L2s('the new mango', 'pudhu mango'), '(5, 5)', ''), lv(L2s('3 nearest', '3 nearest'), L2s('the most similar labelled mangoes', 'romba similar labelled mangoes'), 'C, E, D', 'd = 1.414, 2, 2.236'), lv('ŷ', L2s('the model\'s answer', 'model answer'), 'Ripe', 'Ripe 2, Unripe 1', true)],
        cap: ['The model answers new mangoes: for q = (5, 5) its 3 nearest labelled mangoes are C (Unripe), E (Ripe) and D (Ripe), so the answer is <b>Ripe</b>.', 'Model pudhu mangoes-ku answer sollum: q = (5, 5)-ku 3 nearest labelled mangoes C (Unripe), E (Ripe), D (Ripe), so answer <b>Ripe</b>.'] },
      { pic: mgTable({ rule: true, extra: EX.concat([['new', 4, 2, '?']]) }), on: 7, upto: 8, vars: [lv('q', L2s('a new-variety mango', 'pudhu variety mango'), '(4, 2)', ''), lv(L2s('3 nearest', '3 nearest'), L2s('after K1, K2 are labelled', 'K1, K2 label aana appuram'), 'K1, K2, D', 'd = 1, 1.414, 2.236', true), lv('kNN', L2s('vote', 'vote'), 'Ripe', L2s('3 of 3', '3-la 3'), true), lv(L2s('old rule', 'pazhaya rule'), L2s('colour 4 < 6', 'colour 4 < 6'), 'Unripe', L2s('wrong', 'thappu'))],
        cap: ['When the new variety comes, Murugan only <b>labels</b> K1 and K2. The next greenish mango (4, 2) finds K1 (1), K2 (1.414) and D (2.236) nearest: <b>Ripe</b>. The old rule still says Unripe. That is why we let the data give the rule.', 'Pudhu variety vandhaa Murugan K1, K2-ku <b>label</b> mattum podraaru. Adutha green mango (4, 2)-ku K1 (1), K2 (1.414), D (2.236) nearest: <b>Ripe</b>. Pazhaya rule innum Unripe solludhu. Adhanaala dhaan data-vae rule-a tharattum nu vidrom.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The idea', 'Idea'), speed: 3800 });
  },

  /* NEW WORD: dataset, example, feature, label. The same table read as rows, columns, vectors and labels */
  dataset(el){
    const lines = [`${L2s('dataset', 'dataset')} ${T(R`D = \{(\mathbf{x}_i, y_i)\}_{i=1}^{8}`)}`, L2s('one row = one example', 'oru row = oru example'), L2s('one column = one feature', 'oru column = oru feature'), `${L2s('feature vector', 'feature vector')} ${T(R`\mathbf{x}_C = (4, 6)`)}`, `${L2s('label', 'label')} ${T(R`y_C = \text{Unripe}`)}`, T(R`X: 8 \times 2,\qquad y: 8 \text{ labels}`), `${L2s('unlabelled', 'unlabelled')} ${T(R`\mathbf{q} = (5, 5),\ y = ?`)}`];
    const H = on => on ? ` style="${HL}"` : '';
    const tb = (o = {}) => `<table class="t mini"><tr><th>${L2s('Mango', 'Mango')}</th><th${H(o.col === 1 || o.X)}>Colour</th><th${H(o.col === 2 || o.X)}>Firmness</th><th${H(o.col === 3)}>Label</th></tr>${MG.map((r, i) => `<tr${H(o.row === i)}><td><b>${r[0]}</b></td><td${H(o.col === 1 || o.X || o.vec === i)}>${r[1]}</td><td${H(o.col === 2 || o.X || o.vec === i)}>${r[2]}</td><td${H(o.col === 3 || o.lab === i)}>${labC(r[3])}</td></tr>`).join('')}${o.q ? `<tr style="background:#f4f0fc"><td><b>${L2s('new', 'pudhu')}</b></td><td>5</td><td>5</td><td><b>?</b></td></tr>` : ''}</table>`;
    const frames = [
      { pic: tb(), on: 0, vars: [lv('n', L2s('number of examples (rows)', 'examples ennikkai (rows)'), '8', 'A … H', true), lv('d', L2s('number of features', 'features ennikkai'), '2', 'colour, firmness', true)],
        cap: ['Murugan\'s table is a <b>dataset</b>: 8 labelled examples. Each one is a pair (features, label).', 'Murugan table oru <b>dataset</b>: 8 labelled examples. Ovvonnum oru pair (features, label).'] },
      { pic: tb({ row: 2 }), on: 1, vars: [lv(L2s('example', 'example'), L2s('one row', 'oru row'), L2s('mango C', 'mango C'), L2s('row 3 of the table (index 2 in Python)', 'table-la 3-aavadhu row (Python-la index 2)'), true)],
        cap: ['Read <b>across</b> a row: one <b>example</b> (also called instance, sample or record). Here mango C.', 'Row-la <b>kurukkaa</b> padinga: oru <b>example</b> (instance, sample, record nu-um solluvaanga). Inga mango C.'] },
      { pic: tb({ col: 1 }), on: 2, vars: [lv(L2s('feature', 'feature'), L2s('one column', 'oru column'), 'Colour', L2s('measured for every mango', 'ovvoru mango-kkum measure'), true), lv(L2s('values', 'values'), L2s('down the column', 'column-la keezha'), '2, 3, 4, 6, 7, 8, 3, 9', '')],
        cap: ['Read <b>down</b> a column: one <b>feature</b> (attribute) for every example. The mango name is only an ID, not a feature.', 'Column-la <b>keezha</b> padinga: ella examples-kkum oru <b>feature</b> (attribute). Mango peru verum ID, feature illa.'] },
      { pic: tb({ vec: 2 }), on: 3, vars: [lv(T(R`\mathbf{x}_C`), L2s('feature vector of C', 'C-oda feature vector'), '(4, 6)', L2s('(colour, firmness) in a fixed order', '(colour, firmness) fixed order-la'), true), lv('X[2]', 'Python', '[4, 6]', L2s('the same vector as a list', 'adhe vector oru list-aa'))],
        cap: ['The features of one example written as numbers in a fixed order form its <b>feature vector</b> (Topic 3): x<sub>C</sub> = (4, 6). A point in the colour × firmness plane.', 'Oru example-oda features fixed order-la numbers-aa ezhudhunaa adhu <b>feature vector</b> (Topic 3): x<sub>C</sub> = (4, 6). Colour × firmness plane-la oru point.'] },
      { pic: tb({ col: 3, lab: 2 }), on: 4, vars: [lv(T(R`y_C`), L2s('label of C', 'C-oda label'), 'Unripe', L2s('given by Murugan', 'Murugan kuduthadhu'), true), lv(L2s('label counts', 'label counts'), '', L2s('4 Ripe, 4 Unripe', '4 Ripe, 4 Unripe'), '')],
        cap: ['The <b>label</b> (target, class) is the answer column: what we want to predict. Here 4 Ripe and 4 Unripe.', '<b>Label</b> (target, class) = answer column: naama predict panna vendiyadhu. Inga 4 Ripe, 4 Unripe.'] },
      { pic: tb({ X: true }), on: 5, vars: [lv('X', L2s('all feature vectors: a table', 'ella feature vectors: oru table'), '8 × 2', '[[2, 8], [3, 7], …, [9, 2]]', true), lv('y', L2s('all labels: a list', 'ella labels: oru list'), L2s('8 labels', '8 labels'), '["Unripe", …, "Ripe"]', true)],
        cap: ['For scikit-learn we split the table into <b>X</b> (n × d = 8 × 2, the inputs) and <b>y</b> (8 labels, the answers). <code>model.fit(X, y)</code> takes exactly these two.', 'scikit-learn-ku table-a <b>X</b> (n × d = 8 × 2, inputs), <b>y</b> (8 labels, answers) nu pirikkurom. <code>model.fit(X, y)</code> idha rendaiyum dhaan edukkum.'] },
      { pic: tb({ q: true }), on: 6, vars: [lv('q', L2s('a new example', 'pudhu example'), '(5, 5)', L2s('features known', 'features theriyum')), lv('y', L2s('its label', 'adhoda label'), '?', L2s('unlabelled: the model must predict it', 'unlabelled: model predict pannanum'), true)],
        cap: ['A new mango has features but <b>no label</b>: it is <b>unlabelled</b>. Training uses the labelled rows; prediction fills in the "?" for new ones.', 'Pudhu mango-ku features irukku, <b>label illa</b>: adhu <b>unlabelled</b>. Training labelled rows-a use pannum; prediction pudhusukku "?"-a fill pannum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The words', 'Words'), speed: 3200 });
  },

  /* NEW WORD: kNN. Eight distances, the sort, the circle of the 3 nearest, the vote and the average */
  knn(el){
    const RK = rankOf(MX, MY, QM), ord = RK.map(t => MG[t.i][0]);
    const lines = [T(R`\mathbf{q} = (5, 5)`)].concat(MG.map((r, i) => T(`d_${r[0]} = \\sqrt{(${r[1]} - 5)^2 + (${r[2]} - 5)^2} = \\sqrt{${(r[1] - 5) ** 2 + (r[2] - 5) ** 2}} = ${g4(dist(MX[i], QM))}`)),
      [`${L2s('sort', 'sort')}: ${ord.join(', ')}`, `k = 3 → C, E, D`, `${L2s('vote', 'vote')}: Unripe 1, Ripe 2 → Ripe`, T(R`\hat{s} = (12 + 16 + 17)/3 = 15.0`), 'k = 1 → Unripe · k = 5 → Ripe · k = 7 → Unripe']);
    const pic = note => `<div class="pickrow"><div class="miniplot"><div class="lhead">${L2s('colour × firmness', 'colour × firmness')}</div><div class="mp"></div></div><div class="stepinfo" style="max-width:220px">${note}</div></div>`;
    const qpt = { x: 5, y: 5, color: QC, r: 8, label: 'q', left: true };
    const pts = lab => MG.map((r, i) => ({ x: r[1], y: r[2], color: r[3] === 'Ripe' ? RIPE : UNR, r: 6, label: lab ? lab(r, i) : r[0] })).concat([qpt]);
    const seg = (i, col, w) => ({ x1: 5, y1: 5, x2: MX[i][0], y2: MX[i][1], color: col || '#98a2b3', width: w || 1.5, dash: !col });
    const mini = o => host => MK.plot(host.querySelector('.mp'), Object.assign({ x: [0, 10], y: [0, 10], w: 340, h: 320, xlabel: 'colour', ylabel: 'firmness' }, o));
    const top3 = [2, 4, 3].map(i => seg(i, MY[i] === 'Ripe' ? RIPE : UNR, 2.5));
    const frames = [
      { pic: pic(L2s('Orange = Ripe, teal = Unripe, purple = the new mango q.', 'Orange = Ripe, teal = Unripe, purple = pudhu mango q.')), after: mini({ points: pts() }), on: 0, upto: 1, vars: [lv('q', L2s('the new mango', 'pudhu mango'), '(5, 5)', L2s('colour 5, firmness 5', 'colour 5, firmness 5'), true), lv('k', L2s('neighbours who vote', 'vote podra neighbours'), '3', L2s('chosen by us', 'naama choose'))],
        cap: ['The new mango q = (5, 5) sits among the 8 labelled mangoes. Which of them is it most like?', 'Pudhu mango q = (5, 5) 8 labelled mangoes naduvula irukku. Adhu yaara maadhiri adhigam?'] },
    ].concat(MG.map((r, i) => {
      const dx = r[1] - 5, dy = r[2] - 5, d2 = dx * dx + dy * dy;
      return { pic: pic(L2s(`Mango ${r[0]} (${r[3]}): ${g4(dist(MX[i], QM))} away.`, `Mango ${r[0]} (${r[3]}): ${g4(dist(MX[i], QM))} thooram.`)), after: mini({ points: pts(), segs: MG.slice(0, i).map((_, j) => seg(j)).concat([seg(i, '#6d4bc2', 2.5)]) }), on: i + 1, upto: i + 2,
        vars: [lv('Δc, Δf', L2s('differences from q', 'q-la irundhu differences'), `${dx}, ${dy}`, `${r[1]} − 5, ${r[2]} − 5`), lv('d²', L2s('sum of squares', 'squares sum'), String(d2), `${dx * dx} + ${dy * dy}`), lv(`d_${r[0]}`, L2s('distance', 'distance'), g4(dist(MX[i], QM)), `√${d2}`, true)],
        cap: [`Mango <b>${r[0]}</b> = (${r[1]}, ${r[2]}): differences ${dx} and ${dy}, squares ${dx * dx} + ${dy * dy} = ${d2}, distance √${d2} = <b>${g4(dist(MX[i], QM))}</b>.`, `Mango <b>${r[0]}</b> = (${r[1]}, ${r[2]}): differences ${dx}, ${dy}, squares ${dx * dx} + ${dy * dy} = ${d2}, distance √${d2} = <b>${g4(dist(MX[i], QM))}</b>.`] };
    })).concat([
      { pic: pic(L2s('The number next to each mango is its rank: 1 = nearest.', 'Ovvoru mango pakkathula irukura number adhoda rank: 1 = nearest.')), after: mini({ points: pts((r, i) => `${r[0]} #${ord.indexOf(r[0]) + 1}`), segs: MG.map((_, j) => seg(j)) }), on: 9, upto: 10, vars: [lv(L2s('order', 'order'), L2s('nearest first', 'nearest modhalla'), ord.join(' '), '1.414 < 2 < 2.236 < 2.828 < …', true)],
        cap: ['<b>Sort</b> the 8 distances: C (1.414), E (2), D (2.236), B (2.828), F (3.606), A (4.243), G (4.472), H (5).', '8 distances-a <b>sort</b> pannunga: C (1.414), E (2), D (2.236), B (2.828), F (3.606), A (4.243), G (4.472), H (5).'] },
      { pic: pic(L2s('The circle around q passes through D, the 3rd nearest.', 'q-a suththi irukura circle 3-aavadhu nearest D vazhiyaa pogudhu.')), after: mini({ points: pts(), segs: top3, fns: circ(QM, Math.sqrt(5) + 0.02) }), on: 10, upto: 11, vars: [lv(T(R`N_3`), L2s('the 3 nearest', '3 nearest'), 'C, E, D', L2s('the first 3 after sorting', 'sort-ku appuram first 3'), true), lv(L2s('radius', 'radius'), L2s('distance of the 3rd', '3-aavadhu-oda distance'), '2.236', 'd_D')],
        cap: ['With <b>k = 3</b> only the first three count: C, E and D. They sit inside a circle of radius 2.236 around q.', '<b>k = 3</b>-la first moonu mattum count: C, E, D. Avanga q-a suththi 2.236 radius circle-kulla irukkaanga.'] },
      { pic: pic(L2s('Two of the three are orange (Ripe).', 'Moonula rendu orange (Ripe).')), after: mini({ points: pts(), segs: top3, fns: circ(QM, Math.sqrt(5) + 0.02) }), on: 11, upto: 12, vars: [lv(L2s('votes', 'votes'), '', 'Unripe 1, Ripe 2', 'C → U, E → R, D → R'), lv('ŷ', L2s('majority', 'majority'), 'Ripe', '2 > 1', true), lv('P(Ripe)', 'predict_proba', '0.667', '2 ÷ 3')],
        cap: ['The <b>vote</b>: C says Unripe, E and D say Ripe. Ripe wins 2 to 1, so ŷ = <b>Ripe</b>, with P(Ripe) = 2/3 = 0.667.', '<b>Vote</b>: C Unripe, E, D Ripe. Ripe 2-ku 1-la jeyikkudhu, so ŷ = <b>Ripe</b>, P(Ripe) = 2/3 = 0.667.'] },
      { pic: pic(L2s('Same neighbours, now their sweetness: 12, 16, 17 °Brix.', 'Adhe neighbours, ippo avanga sweetness: 12, 16, 17 °Brix.')), after: mini({ points: pts((r, i) => `${r[4]}°`), segs: top3, fns: circ(QM, Math.sqrt(5) + 0.02) }), on: 12, upto: 13, vars: [lv(L2s('values', 'values'), '°Brix of C, E, D', '12, 16, 17', ''), lv('ŝ', L2s('kNN regression', 'kNN regression'), '15.0', '45 ÷ 3', true)],
        cap: ['For a <b>number</b> (sweetness) the neighbours do not vote; their values are averaged: (12 + 16 + 17) / 3 = <b>15.0 °Brix</b>. That is kNN regression.', '<b>Number</b>-ku (sweetness) neighbours vote poda maattaanga; values average aagum: (12 + 16 + 17) / 3 = <b>15.0 °Brix</b>. Adhu kNN regression.'] },
      { pic: pic(L2s('Circles for k = 1 (green), 3 (purple), 5 (orange) and 7 (red).', 'k = 1 (green), 3 (purple), 5 (orange), 7 (red) circles.')), after: mini({ points: pts(), fns: circ(QM, Math.sqrt(2) + 0.02, '#0f766e').concat(circ(QM, Math.sqrt(5) + 0.02, QC), circ(QM, Math.sqrt(13) + 0.02, '#d97706'), circ(QM, Math.sqrt(20) + 0.02, '#c9403a')) }), on: 13, upto: 14, vars: [lv('k = 1', 'C', 'Unripe', '1 : 0'), lv('k = 3', 'C, E, D', 'Ripe', '2 : 1', true), lv('k = 5', '+ B, F', 'Ripe', '3 : 2'), lv('k = 7', '+ A, G', 'Unripe', '4 : 3')],
        cap: ['The answer <b>depends on k</b>: k = 1 → Unripe, k = 3 and 5 → Ripe, k = 7 → Unripe (the far unripe A and G join). Choosing k is part of the job.', 'Answer <b>k-a poruthadhu</b>: k = 1 → Unripe, k = 3, 5 → Ripe, k = 7 → Unripe (thoora irukura unripe A, G serudhu). k choose panradhu velaiyoda oru pagudhi.'] },
    ]);
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3000 });
  },

  /* CODE TRACE: knn_predict line by line for q = (5, 5), k = 3 */
  codetrace(el){
    const src = `import math

def knn_predict(X, y, q, k):
    dists = []
    for i in range(len(X)):
        d = math.dist(X[i], q)
        dists.append((d, y[i]))
    dists.sort()
    top = dists[:k]
    votes = {}
    for d, label in top:
        votes[label] = votes.get(label, 0) + 1
    return max(votes, key=votes.get)

${PY_X}
${PY_Y}
print(knn_predict(X, y, [5, 5], 3))`;
    const code = src.split('\n').map(esc2);
    const D = MG.map((r, i) => [dist(MX[i], QM), r[3], r[0]]), S = D.slice().sort((a, b) => a[0] - b[0]);
    const tbl = (rows, top) => `<table class="t mini"><tr><th>#</th><th>d</th><th>${L2s('label', 'label')}</th><th>${L2s('mango', 'mango')}</th></tr>${rows.map((r, i) => `<tr${top && i < top ? ` style="${HL}"` : ''}><td>${i}</td><td>${f3(r[0])}</td><td>${labC(r[1])}</td><td>${r[2]}</td></tr>`).join('')}</table>`;
    const pic = (t, extra, out) => `<div class="lhead">dists ${L2s('(shown to 3 decimals)', '(3 decimals-la)')}</div>${t || `<p class="stepinfo">${L2s('empty', 'empty')}</p>`}${extra || ''}${outBox(out)}`;
    const vbox = v => `<p><code>votes = ${esc2(v)}</code></p>`;
    const frames = [
      { on: 0, pic: pic(''), vars: [lv('math', L2s('maths module', 'maths module'), 'module', 'import math')], cap: ['Import <b>math</b>: we need <code>math.dist</code>, the Euclidean distance.', '<b>math</b> import: <code>math.dist</code> (Euclidean distance) venum.'] },
      { on: 2, pic: pic(''), vars: [lv('knn_predict', L2s('a function', 'oru function'), L2s('defined', 'define aachu'), L2s('nothing runs yet', 'innum edhuvum odala'))], cap: ['<code>def</code> only remembers the function. Its body runs when it is called.', '<code>def</code> function-a nyaabagam vechukkum mattum. Call pannum bodhu dhaan body odum.'] },
      { on: [14, 15], pic: pic(''), vars: [lv('X', L2s('8 feature vectors', '8 feature vectors'), '8 × 2', L2s('Murugan\'s table', 'Murugan table')), lv('y', L2s('8 labels', '8 labels'), '4 Ripe, 4 Unripe', '')], cap: ['The training data: X (colour, firmness) and y (labels) of the 8 mangoes.', 'Training data: 8 mangoes-oda X (colour, firmness), y (labels).'] },
      { on: 16, pic: pic(''), vars: [lv('q', L2s('the new mango', 'pudhu mango'), '[5, 5]', L2s('argument', 'argument'), true), lv('k', L2s('neighbours', 'neighbours'), '3', L2s('argument', 'argument'), true)], cap: ['The call <code>knn_predict(X, y, [5, 5], 3)</code> jumps into the function with q = [5, 5] and k = 3.', '<code>knn_predict(X, y, [5, 5], 3)</code> call q = [5, 5], k = 3-oda function-kulla pogum.'] },
      { on: 3, pic: pic(''), vars: [lv('dists', L2s('(distance, label) pairs', '(distance, label) pairs'), '[]', L2s('empty list', 'empty list'), true)], cap: ['Start an empty list for the (distance, label) pairs.', '(distance, label) pairs-ku oru empty list.'] },
    ].concat([0, 1, 2].map(i => ({ on: [4, 5, 6], pic: pic(tbl(D.slice(0, i + 1))), vars: [lv('i', L2s('row number', 'row number'), String(i), `${L2s('mango', 'mango')} ${MG[i][0]}`), lv('d', 'math.dist(X[i], q)', f3(D[i][0]), `√((${MG[i][1]} − 5)² + (${MG[i][2]} − 5)²)`, true), lv('dists', L2s('pairs so far', 'ippo varaikkum pairs'), `${i + 1} ${L2s('pairs', 'pairs')}`, `append((${f3(D[i][0])}, "${D[i][1]}"))`)],
      cap: [`i = ${i}: mango ${MG[i][0]} = (${MG[i][1]}, ${MG[i][2]}), d = <b>${f3(D[i][0])}</b>, label ${D[i][1]}; the pair is appended.`, `i = ${i}: mango ${MG[i][0]} = (${MG[i][1]}, ${MG[i][2]}), d = <b>${f3(D[i][0])}</b>, label ${D[i][1]}; pair append aagudhu.`] }))).concat([
      { on: [4, 5, 6], pic: pic(tbl(D)), vars: [lv('i', L2s('row number', 'row number'), '3 … 7', 'D, E, F, G, H'), lv('dists', L2s('all pairs', 'ella pairs'), `8 ${L2s('pairs', 'pairs')}`, '2.236, 2.0, 3.606, 4.472, 5.0', true)], cap: ['The loop does the same for D, E, F, G and H: 2.236, 2.0, 3.606, 4.472, 5.0. Now dists has 8 pairs.', 'Loop D, E, F, G, H-kkum adhe pannum: 2.236, 2.0, 3.606, 4.472, 5.0. Ippo dists-la 8 pairs.'] },
      { on: 7, pic: pic(tbl(S)), vars: [lv('dists', L2s('sorted by d', 'd-aal sort'), 'C, E, D, B, F, A, G, H', L2s('tuples sort by their first item', 'tuples first item-aal sort aagum'), true)], cap: ['<code>sort()</code> orders the pairs by distance, nearest first. (On equal distances Python would compare the labels.)', '<code>sort()</code> pairs-a distance-aal order pannum, nearest modhalla. (Ore distance-na Python labels-a compare pannum.)'] },
      { on: 8, pic: pic(tbl(S, 3)), vars: [lv('top', 'dists[:3]', '3 pairs', '(1.414, U), (2.0, R), (2.236, R)', true)], cap: ['<code>dists[:k]</code> keeps the first 3 pairs: C, E and D.', '<code>dists[:k]</code> first 3 pairs-a vechukkum: C, E, D.'] },
      { on: 9, pic: pic(tbl(S, 3), vbox('{}')), vars: [lv('votes', L2s('label → count', 'label → count'), '{}', L2s('empty dictionary', 'empty dictionary'), true)], cap: ['An empty dictionary to count the votes.', 'Votes ennuradhukku oru empty dictionary.'] },
      { on: [10, 11], pic: pic(tbl(S, 3), vbox("{'Unripe': 1}")), vars: [lv('label', L2s('1st neighbour', '1st neighbour'), 'Unripe', 'C'), lv('votes', '', "{'Unripe': 1}", 'votes.get("Unripe", 0) + 1 = 0 + 1', true)], cap: ['C votes Unripe: <code>votes.get("Unripe", 0)</code> is 0 (not there yet), so Unripe → 1.', 'C Unripe vote: <code>votes.get("Unripe", 0)</code> = 0 (innum illa), so Unripe → 1.'] },
      { on: [10, 11], pic: pic(tbl(S, 3), vbox("{'Unripe': 1, 'Ripe': 1}")), vars: [lv('label', L2s('2nd neighbour', '2nd neighbour'), 'Ripe', 'E'), lv('votes', '', "{'Unripe': 1, 'Ripe': 1}", '0 + 1', true)], cap: ['E votes Ripe: a new key, Ripe → 1.', 'E Ripe vote: pudhu key, Ripe → 1.'] },
      { on: [10, 11], pic: pic(tbl(S, 3), vbox("{'Unripe': 1, 'Ripe': 2}")), vars: [lv('label', L2s('3rd neighbour', '3rd neighbour'), 'Ripe', 'D'), lv('votes', '', "{'Unripe': 1, 'Ripe': 2}", '1 + 1', true)], cap: ['D votes Ripe: Ripe → 2.', 'D Ripe vote: Ripe → 2.'] },
      { on: 12, pic: pic(tbl(S, 3), vbox("{'Unripe': 1, 'Ripe': 2}")), vars: [lv(L2s('return', 'return'), 'max(votes, key=votes.get)', "'Ripe'", '2 > 1', true)], cap: ['<code>max(votes, key=votes.get)</code> returns the key with the biggest count: <b>Ripe</b>. On a tie it would keep the key inserted first, the nearer label.', '<code>max(votes, key=votes.get)</code> periya count key-a return pannum: <b>Ripe</b>. Tie-na modhalla insert aana key-a, adhaavadhu pakkathu label-a, vechukkum.'] },
      { on: 16, pic: pic(tbl(S, 3), vbox("{'Unripe': 1, 'Ripe': 2}"), 'Ripe'), vars: [lv(L2s('output', 'output'), L2s('printed', 'print aanadhu'), 'Ripe', L2s('same as the hand working', 'kai working maadhiriye'), true)], cap: ['Printed <b>Ripe</b>, exactly the answer of the worked example and of scikit-learn.', '<b>Ripe</b> print aachu, worked example, scikit-learn answer maadhiriye.'] },
    ]);
    return MK.linked(el, frames.map(f => Object.assign({ lines: code }, f)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Mitchell\'s definition', R`\text{learns} \iff \text{performance at } T \text{, measured by } P\text{, improves with } E`, 'A program learns if its score P at task T gets better with experience E.'],
  ['Model (hypothesis)', R`\hat{y} = h(\mathbf{x}),\qquad h \in H`, 'The learnt function; H is the set of models the method can choose from.'],
  ['Euclidean distance', R`d(\mathbf{x}, \mathbf{q}) = \sqrt{\sum_{j=1}^{d} (x_j - q_j)^2}`, 'Distance between two feature vectors; math.dist in Python.'],
  ['kNN classification', R`\hat{y} = \arg\max_c \sum_{i \in N_k(\mathbf{q})} \mathbb{1}[y_i = c]`, 'Majority vote of the k nearest training rows.'],
  ['kNN regression', R`\hat{y} = \frac{1}{k}\sum_{i \in N_k(\mathbf{q})} y_i`, 'Average of the values of the k nearest rows.'],
  ['Vote share', R`P(c \mid \mathbf{q}) = \frac{\#\{i \in N_k(\mathbf{q}) : y_i = c\}}{k}`, 'What predict_proba returns for each class.'],
  ['Min–max scaling', R`x' = \frac{x - \min}{\max - \min}`, 'Puts every feature on 0 to 1; take min and max from the training data.'],
  ['Accuracy (preview of Topic 9)', R`\text{accuracy} = \frac{\text{correct predictions}}{\text{all predictions}}`, 'Measure it on held-out data the model has not seen.'],
];
const PH_TG = {
  'A program learns if its score P at task T gets better with experience E.': `Task T-la score P experience E koodak kooda better aanaa program kathukkudhu.`,
  'The learnt function; H is the set of models the method can choose from.': `Kathukitta function; H = method edukka mudiyura models set.`,
  'Distance between two feature vectors; math.dist in Python.': `Rendu feature vectors naduvula distance; Python-la math.dist.`,
  'Majority vote of the k nearest training rows.': `k nearest training rows-oda majority vote.`,
  'Average of the values of the k nearest rows.': `k nearest rows values-oda average.`,
  'What predict_proba returns for each class.': `Ovvoru class-kkum predict_proba return pannuradhu.`,
  'Puts every feature on 0 to 1; take min and max from the training data.': `Ovvoru feature-ayum 0 to 1-ku kondu varum; min, max training data-la irundhu edunga.`,
  'Measure it on held-out data the model has not seen.': `Model paakkaadha held-out data-la measure pannunga.`,
};

LESSONS.push({
 num: 8, co: '—', k: 'K2', title: 'What is machine learning?',
 sub: 'Say what machine learning is (Mitchell\'s T, P, E), name the parts of a dataset, tell classification, regression, unsupervised and reinforcement learning apart, follow the steps of an ML project, and classify a new example with k-nearest neighbours by hand and in Python',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
