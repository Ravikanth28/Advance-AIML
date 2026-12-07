/* Topic 19 · Hidden Markov Model (Unit I · Probabilistic models · CO1) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text
/* short phrases (help words, symbol meanings, formula notes): register the Thanglish next to the English */
const PH_TG = {};
const ph = (en, tg) => { PH_TG[en] = tg; return en; };

/* ── the running example: Meena's weather (hidden) and what she did (observed) ── */
const ST = ['Rainy', 'Sunny'], SS = ['R', 'S'], OB = ['walk', 'shop', 'clean'];
const SCOL = ['#2e44b8', '#d97706'], ICON = ['☔', '☀'], OICON = ['🚶', '🛍', '🧹'];
const PI = [0.6, 0.4], A = [[0.7, 0.3], [0.4, 0.6]], B = [[0.1, 0.4, 0.5], [0.6, 0.3, 0.1]];
const O3 = [0, 1, 2];                                   // walk, shop, clean
/* number formats: 5 significant digits; tiny numbers in scientific form */
const fx = x => { if (!Number.isFinite(x)) return '—'; if (x === 0) return '0'; const a = Math.abs(x); return a >= 1e-4 ? String(+x.toPrecision(5)) : x.toExponential(3); };
const fxT = x => { const s = fx(x); const m = s.match(/^(-?[\d.]+)e([+-]\d+)$/); return m ? `${m[1]}\\times 10^{${+m[2]}}` : s; };
const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
/* forward: al[t][j] = P(o_1..o_t, q_t = j) */
const forward = (pi, A, B, O) => { const al = [pi.map((p, j) => p * B[j][O[0]])]; for (let t = 1; t < O.length; t++) al.push(pi.map((_, j) => al[t - 1].reduce((s, a, i) => s + a * A[i][j], 0) * B[j][O[t]])); return al; };
/* backward: be[t][i] = P(o_{t+1}..o_T | q_t = i) */
const backward = (pi, A, B, O) => { const n = pi.length, be = [pi.map(() => 1)]; for (let t = O.length - 2; t >= 0; t--) be.unshift(pi.map((_, i) => { let s = 0; for (let j = 0; j < n; j++) s += A[i][j] * B[j][O[t + 1]] * be[0][j]; return s; })); return be; };
/* viterbi: d[t][j] best path probability ending in j; bp[t][j] back-pointer; path; best */
const viterbi = (pi, A, B, O) => {
  const n = pi.length, d = [pi.map((p, j) => p * B[j][O[0]])], bp = [pi.map(() => null)], cand = [null];
  for (let t = 1; t < O.length; t++){ const row = [], b = [], c = [];
    for (let j = 0; j < n; j++){ let best = -1, arg = 0; const cj = [];
      for (let i = 0; i < n; i++){ const v = d[t - 1][i] * A[i][j]; cj.push(v); if (v > best){ best = v; arg = i; } }
      row.push(best * B[j][O[t]]); b.push(arg); c.push(cj); }
    d.push(row); bp.push(b); cand.push(c); }
  const last = d[d.length - 1]; let q = 0; last.forEach((v, j) => { if (v > last[q]) q = j; });
  const path = [q]; for (let t = O.length - 1; t > 0; t--) path.unshift(bp[t][path[0]]);
  return { d, bp, cand, path, best: last[q] };
};
const FW = forward(PI, A, B, O3), VT = viterbi(PI, A, B, O3), BW = backward(PI, A, B, O3);
const PO = FW[2][0] + FW[2][1];                          // 0.033612
/* the labelled diary used for "learning by counting" */
const DIARY = ['R:clean R:clean R:shop S:walk S:walk', 'S:walk S:shop R:clean R:walk R:shop', 'R:shop S:walk S:clean R:clean'];
const countDiary = (lines, add = 0) => {
  const st = [0, 0], tr = [[0, 0], [0, 0]], em = [[0, 0, 0], [0, 0, 0]];
  lines.forEach(line => { const days = line.trim().split(/\s+/).filter(Boolean).map(d => d.split(/[:/]/)).filter(d => SS.includes(d[0]) && OB.includes(d[1]));
    days.forEach((d, k) => { const s = SS.indexOf(d[0]), o = OB.indexOf(d[1]); if (!k) st[s]++; em[s][o]++; if (k) tr[SS.indexOf(days[k - 1][0])][s]++; }); });
  const nrm = r => { const t = r.reduce((a, b) => a + b + add, 0); return r.map(c => t ? (c + add) / t : 0); };
  return { st, tr, em, pi: nrm(st), A: tr.map(nrm), B: em.map(nrm) };
};

/* ── pictures ── */
/* the weather chain: two states, four arrows; cur = state lit, edge = 'RR' | 'RS' | 'SR' | 'SS' */
const chainSvg = (cur = -1, edge = '', P = A) => {
  const col = k => k === edge ? '#c9403a' : '#98a2b3', wd = k => k === edge ? 4 : 2;
  const node = (x, i) => `<circle cx="${x}" cy="120" r="40" fill="${cur === i ? (i ? '#fff1dc' : '#e6ebff') : '#fff'}" stroke="${SCOL[i]}" stroke-width="${cur === i ? 5 : 2.5}"/><text x="${x}" y="114" text-anchor="middle" font-size="22">${ICON[i]}</text><text x="${x}" y="138" text-anchor="middle" font-size="13" font-weight="700" fill="${SCOL[i]}">${ST[i]}</text>`;
  const arc = (k, d, lx, ly, v) => `<path d="${d}" fill="none" stroke="${col(k)}" stroke-width="${wd(k)}" marker-end="url(#ah${k === edge ? 'r' : 'g'})"/><text x="${lx}" y="${ly}" text-anchor="middle" font-size="14" font-weight="700" fill="${k === edge ? '#c9403a' : '#344054'}">${v}</text>`;
  return `<svg viewBox="0 0 420 215" style="width:100%;max-width:420px"><defs><marker id="ahg" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#98a2b3"/></marker><marker id="ahr" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c9403a"/></marker></defs>
    ${arc('RR', 'M 88 87 C 55 15, 165 15, 132 87', 110, 26, fx(P[0][0]))}${arc('SS', 'M 288 87 C 255 15, 365 15, 332 87', 310, 26, fx(P[1][1]))}
    ${arc('RS', 'M 150 106 Q 210 78 268 106', 210, 80, fx(P[0][1]))}${arc('SR', 'M 270 136 Q 210 166 152 136', 210, 178, fx(P[1][0]))}
    ${node(110, 0)}${node(310, 1)}</svg>`;
};
/* the HMM: hidden weather on top, observed activities below, with emission arrows */
const hmmSvg = () => {
  const ob = (x, k) => `<rect x="${x - 42}" y="190" width="84" height="40" rx="10" fill="#f4f0ff" stroke="#6d4bc2" stroke-width="2"/><text x="${x}" y="215" text-anchor="middle" font-size="14" fill="#6d4bc2" font-weight="700">${OICON[k]} ${OB[k]}</text>`;
  const ox = [90, 210, 330], sx = [130, 290];
  let em = '';
  sx.forEach((x, s) => ox.forEach((o, k) => { em += `<line x1="${x}" y1="${118}" x2="${o}" y2="190" stroke="${SCOL[s]}" stroke-width="${1 + B[s][k] * 5}" opacity=".75"/><text x="${(x * 0.42 + o * 0.58)}" y="${118 * 0.42 + 190 * 0.58 - 3}" font-size="11" text-anchor="middle" fill="${SCOL[s]}" font-weight="700">${B[s][k]}</text>`; }));
  return `<svg viewBox="0 0 420 245" style="width:100%;max-width:420px">
    <text x="8" y="16" font-size="12" fill="#667085">HIDDEN (Markov chain, matrix A)</text><text x="8" y="182" font-size="12" fill="#667085">OBSERVED (emissions, matrix B)</text>
    <rect x="4" y="24" width="412" height="104" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-dasharray="6 4"/>
    ${em}
    <path d="M 168 70 Q 210 50 252 70" fill="none" stroke="#344054" stroke-width="2"/><text x="210" y="52" font-size="12" text-anchor="middle">0.3</text>
    <path d="M 252 92 Q 210 112 168 92" fill="none" stroke="#344054" stroke-width="2"/><text x="210" y="116" font-size="12" text-anchor="middle">0.4</text>
    ${sx.map((x, s) => `<circle cx="${x}" cy="80" r="36" fill="#fff" stroke="${SCOL[s]}" stroke-width="3"/><text x="${x}" y="76" text-anchor="middle" font-size="20">${ICON[s]}</text><text x="${x}" y="96" text-anchor="middle" font-size="12" font-weight="700" fill="${SCOL[s]}">${ST[s]}</text>`).join('')}
    ${ox.map((x, k) => ob(x, k)).join('')}</svg>`;
};
/* trellis: columns = days, rows = states. vals[t][j] (null = not yet), on = [t, j], hot = ['t:i:j'] edges in orange,
   win = edges in green (back-pointers), path = edges in red, pathNodes = [[t, j]] */
const trellis = (O, vals, o = {}) => {
  const Tn = O.length, W = 120 + Tn * 160, H = 270, X = t => 110 + t * 160, Y = j => 95 + j * 120;
  const has = (arr, k) => (arr || []).includes(k);
  let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px">`;
  O.forEach((ob, t) => { s += `<text x="${X(t)}" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#344054">t = ${t + 1}</text><text x="${X(t)}" y="40" text-anchor="middle" font-size="13" fill="#6d4bc2" font-weight="700">${OICON[ob]} ${OB[ob]}</text>`; });
  ST.forEach((n, j) => { s += `<text x="6" y="${Y(j) + 5}" font-size="13" font-weight="700" fill="${SCOL[j]}">${ICON[j]} ${n}</text>`; });
  for (let t = 1; t < Tn; t++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++){
    const k = `${t}:${i}:${j}`, c = has(o.path, k) ? '#c9403a' : has(o.win, k) ? '#0f766e' : has(o.hot, k) ? '#d97706' : '#d0d5dd';
    const w = has(o.path, k) ? 5 : has(o.win, k) || has(o.hot, k) ? 3.5 : 1.5;
    s += `<line x1="${X(t - 1) + 38}" y1="${Y(i)}" x2="${X(t) - 38}" y2="${Y(j)}" stroke="${c}" stroke-width="${w}" ${has(o.dash, k) ? 'stroke-dasharray="6 5"' : ''}/>`;
  }
  for (let t = 0; t < Tn; t++) for (let j = 0; j < 2; j++){
    const v = vals[t] ? vals[t][j] : null, on = o.on && o.on[0] === t && o.on[1] === j, inPath = (o.pathNodes || []).some(p => p[0] === t && p[1] === j);
    s += `<circle cx="${X(t)}" cy="${Y(j)}" r="38" fill="${on ? '#fff4e0' : inPath ? '#fde8e7' : v === null || v === undefined ? '#f2f4f7' : '#eef6f5'}" stroke="${on ? '#d97706' : inPath ? '#c9403a' : SCOL[j]}" stroke-width="${on || inPath ? 4 : 2}"/>`;
    s += `<text x="${X(t)}" y="${Y(j) + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#101828">${v === null || v === undefined ? '?' : fx(v)}</text>`;
  }
  if (o.sum !== undefined) s += `<text x="${X(Tn - 1) + 46}" y="${(Y(0) + Y(1)) / 2 + 5}" font-size="14" font-weight="700" fill="#0f766e">Σ = ${fx(o.sum)}</text>`;
  return s + '</svg>';
};
const dayChips = (seq, mark) => `<div class="balls" style="gap:8px">${seq.map((s, i) => `<span style="display:inline-block;padding:6px 10px;border-radius:10px;border:2px solid ${SCOL[s]};${mark === i ? 'background:#fff4e0;' : ''}font-weight:700">Day ${i + 1}<br>${ICON[s]} ${ST[s]}</span>`).join('')}</div>`;
/* word box: the Thanglish is given directly */
const wordBox = (w, plain, maths, ml, g = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, g.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${g.maths ? L2s(maths, g.maths) : maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, g.ml)}</td></tr></table></div>`;
const V = (k, en, tg, v, calc, hot) => ({ k, name: L2s(en, tg), v, calc, hot });
/* the model as tables (used on slides) */
const MODEL_EN = `<table class="t"><tr><th>π (start)</th><th>Rainy</th><th>Sunny</th></tr><tr><td>day 1</td><td>0.6</td><td>0.4</td></tr></table>
  <table class="t"><tr><th>A: from ↓ to →</th><th>Rainy</th><th>Sunny</th><th>row sum</th></tr><tr><td>Rainy</td><td>0.7</td><td>0.3</td><td>1</td></tr><tr><td>Sunny</td><td>0.4</td><td>0.6</td><td>1</td></tr></table>
  <table class="t"><tr><th>B: state ↓ activity →</th><th>🚶 walk</th><th>🛍 shop</th><th>🧹 clean</th><th>row sum</th></tr><tr><td>Rainy</td><td>0.1</td><td>0.4</td><td>0.5</td><td>1</td></tr><tr><td>Sunny</td><td>0.6</td><td>0.3</td><td>0.1</td><td>1</td></tr></table>`;
const MODEL_TG = MODEL_EN.replace('from ↓ to →', 'indha state-la irundhu ↓ indha state-ku →').replace('state ↓ activity →', 'state ↓ activity →').replace('day 1', 'modhal naal');

/* ── the forward function in Python (examples, code trace, tasks) ── */
const MODEL_PY = `pi = [0.6, 0.4]                 # start: Rainy, Sunny
A = [[0.7, 0.3],                # from Rainy: to Rainy, to Sunny
     [0.4, 0.6]]                # from Sunny: to Rainy, to Sunny
B = [[0.1, 0.4, 0.5],           # Rainy: walk, shop, clean
     [0.6, 0.3, 0.1]]           # Sunny: walk, shop, clean
N = 2`;
const FORWARD_PY = `def forward(obs):
    alpha = [pi[j] * B[j][obs[0]] for j in range(N)]
    for t in range(1, len(obs)):
        new = []
        for j in range(N):
            s = 0
            for i in range(N):
                s = s + alpha[i] * A[i][j]
            new.append(s * B[j][obs[t]])
        alpha = new
    return sum(alpha)`;

/* ---------- Idea 1: real life first ---------- */
const story = tg => `
  <p class="big">${tg ? `Unga cousin <b>Meena Ooty-la</b> irukkaanga. Dhinamum saayangaalam phone panni, andha naal <b>enna pannaanga</b> nu mattum solluvaanga: <b>walk</b>, <b>shop</b>, illa veetla <b>clean</b>. Weather pathi oru vaarththai kooda solla maattaanga. Neenga Chennai-la irundhu Ooty weather-a <b>guess</b> pannanum.` : `Your cousin <b>Meena lives in Ooty</b>. Every evening she phones and tells you only <b>what she did</b> that day: a <b>walk</b>, <b>shopping</b>, or <b>cleaning</b> the house. She never says a word about the weather. Sitting in Chennai, you want to <b>guess</b> the weather in Ooty.`}</p>
  <div class="story2">
    <div class="sq good"><b>${tg ? 'Ungalukku theriyum (habits)' : 'What you know (her habits)'}</b>
      <ul class="pts"><li>${tg ? '☀ Sunny naal-na Meena-ku <b>walk</b> romba pidikkum (60%).' : '☀ On a Sunny day Meena loves to <b>walk</b> (60%).'}</li>
      <li>${tg ? '☔ Rainy naal-na veetla irundhu <b>clean</b> pannuvaanga (50%).' : '☔ On a Rainy day she stays in and <b>cleans</b> (50%).'}</li>
      <li>${tg ? 'Weather thodarum: inniki mazhai-na naalaikkum mazhai varra chance 70%.' : 'Weather tends to continue: rain today → rain tomorrow with chance 70%.'}</li></ul></div>
    <div class="sq bad"><b>${tg ? 'Moonu naal phone call' : 'Three phone calls'}</b>
      <table class="t"><tr><th>${tg ? 'Naal' : 'Day'}</th><th>1</th><th>2</th><th>3</th></tr>
      <tr><td>${tg ? 'Meena sonnadhu (observed)' : 'Meena says (observed)'}</td><td>🚶 walk</td><td>🛍 shop</td><td>🧹 clean</td></tr>
      <tr><td>${tg ? 'Weather (hidden)' : 'Weather (hidden)'}</td><td>?</td><td>?</td><td>?</td></tr>
      <tr><td>${tg ? 'Best guess (Viterbi)' : 'Best guess (Viterbi)'}</td><td>☀ Sunny</td><td>☔ Rainy</td><td>☔ Rainy</td></tr></table></div>
  </div>
  <div class="remember">${tg ? `<b>Idhu dhaan Hidden Markov Model (HMM):</b> weather maaradhu oru <b>Markov chain</b> (inniki weather naalaiya weather-a decide pannum), aana adhu <b>hidden</b>. Namakku kedaikkuradhu <b>observations</b> mattum (activities), adhu inniki weather-a mattum depend pannum. Indha topic-la moonu kelvigalukku kaila-yum Python-layum badhil kandupidippom: (1) indha report evlo likely? (2) endha weather sequence romba likely? (3) indha numbers-a data-la irundhu epdi kathukkuradhu?` : `<b>This is a Hidden Markov Model (HMM):</b> the weather changes by a <b>Markov chain</b> (today's weather decides tomorrow's), but it is <b>hidden</b>. All we get are <b>observations</b> (her activities), and each one depends only on that day's weather. In this topic you answer three questions by hand and in Python: (1) how likely is this report? (2) which weather sequence is most likely? (3) how do we learn these numbers from data?`}</div>
  <p style="margin:12px 0 4px"><b>${tg ? 'Real ML systems-la idhe idea:' : 'The same idea in real systems:'}</b></p>
  <div class="uses"><div>🎙 <b>${tg ? 'Speech recognition' : 'Speech recognition'}</b>: ${tg ? 'hidden = sollura words/phonemes, observed = sound frames (Tamil voice typing)' : 'hidden = the words/phonemes, observed = sound frames (Tamil voice typing)'}</div><div>📝 <b>POS tagging</b>: ${tg ? 'hidden = noun/verb tags, observed = words' : 'hidden = noun/verb tags, observed = the words'}</div><div>🧬 <b>${tg ? 'Gene finding' : 'Gene finding'}</b>: ${tg ? 'hidden = gene / gene illa region, observed = A, C, G, T' : 'hidden = gene / non-gene region, observed = A, C, G, T'}</div><div>🏏 <b>${tg ? 'Cricket form' : 'Cricket form'}</b>: ${tg ? 'hidden = batsman "form-la irukkaaru / illa", observed = runs' : 'hidden = a batsman "in form / out of form", observed = his scores'}</div></div>`;
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? Guessing the weather from a phone call', b: story(false), tb: story(true),
  help: { say: 'We cannot see the weather, only what Meena did. Each possible weather sequence explains her report with some probability. We add them up to know how likely the report is, and we pick the largest to make the best guess.',
    words: [['Hidden', ph('something we cannot see directly (the weather in Ooty)', 'neraa paakka mudiyaadhadhu (Ooty weather)')], ['Observation', ph('something we can see (what Meena did)', 'paakka mudiyuradhu (Meena enna pannaanga)')]],
    steps: [['One guess: Sunny, Rainy, Rainy. Multiply start, emission, move, emission, move, emission:', R`0.4 \times 0.6 \times 0.4 \times 0.4 \times 0.7 \times 0.5 = 0.01344`], ['Another guess: Rainy, Rainy, Rainy:', R`0.6 \times 0.1 \times 0.7 \times 0.4 \times 0.7 \times 0.5 = 0.00588`], ['There are 2 × 2 × 2 = 8 possible weather sequences. Adding all 8 gives the probability of the report:', R`P(\text{walk, shop, clean}) = 0.033612`], ['The best guess explains 40% of it:', R`0.01344 \div 0.033612 = 0.400`]],
    answer: 'Best guess: Sunny, Rainy, Rainy (probability 0.01344). The report itself has probability 0.033612.',
    tg: { say: 'Weather-a paakka mudiyaadhu, Meena enna pannaanga nu mattum theriyum. Ovvoru weather sequence-um avanga report-a oru probability-oda explain pannum. Ellathaiyum add panna report evlo likely nu theriyum; periyadha eduthaa best guess.',
      steps: ['Oru guess: Sunny, Rainy, Rainy. Start, emission, move, emission, move, emission — ellathaiyum multiply pannunga:', 'Innoru guess: Rainy, Rainy, Rainy:', '2 × 2 × 2 = 8 weather sequences irukku. Ettaiyum add panna report-oda probability:', 'Best guess adhula 40% explain pannudhu:'],
      answer: 'Best guess: Sunny, Rainy, Rainy (probability 0.01344). Report-oda probability 0.033612.' } },
  check: { q: 'In Meena\'s story, what can you observe directly?', opts: [['The weather in Ooty', 'Ooty weather'], ['What Meena did each day', 'Meena dhinamum enna pannaanga'], ['Both', 'Rendum']], ans: 1,
    why: 'Only the activities reach you over the phone. The weather is the hidden state we must infer.', hint: 'What does Meena actually say on the phone?',
    tg: { q: 'Meena kadhai-la, edha neraa paakka (observe panna) mudiyum?', why: 'Phone-la activities mattum dhaan varudhu. Weather hidden state; adha naama guess pannanum.', hint: 'Meena phone-la enna solraanga?' } } };

/* ---------- Idea 2: maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`\alpha_1(j) = \pi_j\, b_j(o_1)`, 'alpha = [pi[j] * B[j][obs[0]] for j in range(N)]', 'start: begin in state j and produce the first observation', 'start: state j-la aarambichu first observation-a produce pannradhu'],
  ['#6d4bc2', R`t = 2, \ldots, T`, 'for t in range(1, len(obs)):', 'fill the trellis one column (day) at a time', 'trellis-a oru column (naal) oru column-aa fill pannradhu'],
  ['#6d4bc2', R`\sum_{i=1}^{N}`, 'for i in range(N):', 'the Σ over the previous states becomes a loop', 'munnaadi states mela Σ oru loop aagudhu'],
  ['#0f766e', R`\alpha_{t-1}(i)\, a_{ij}`, 's = s + alpha[i] * A[i][j]', 'arrive in i yesterday, then move i → j', 'nethu i-la irundhu, appuram i → j move'],
  ['#d97706', R`\times\, b_j(o_t)`, 'new.append(s * B[j][obs[t]])', 'state j must produce today\'s observation', 'state j inniki observation-a produce pannanum'],
  ['#2e44b8', R`P(O\mid\lambda) = \sum_j \alpha_T(j)`, 'return sum(alpha)', 'add the last column of the trellis', 'trellis-oda kadaisi column-a add pannradhu'],
  ['#c9403a', R`\delta_t(j) = \max_i \ldots`, 'cand.max() * B[j, obs[t]]', 'Viterbi: keep the best incoming path, not the sum', 'Viterbi: varra paths-la best-a mattum vechukko, sum illa'],
  ['#c9403a', R`\psi_t(j) = \arg\max_i \ldots`, 'back[t, j] = np.argmax(cand)', 'remember where the best path came from', 'best path enga irundhu vandhuchu nu nyaabagam vechukko'],
  ['#0f766e', R`q_t^* = \psi_{t+1}(q_{t+1}^*)`, 'path.insert(0, back[t, path[0]])', 'backtrack from the last day to the first', 'kadaisi naal-la irundhu first naal varaikkum backtrack'],
  ['#6d4bc2', R`\hat a_{ij} = \dfrac{n(i \to j)}{n(i \to \cdot)}`, 'A = [[c / sum(row) for c in row] for row in trans]', 'learning by counting: each row ÷ its total', 'counting vechu learning: ovvoru row ÷ adhoda total'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every part of the forward and Viterbi formulas is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the formula with the line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, formula-voda ovvoru piece-ayum adha kandupidikura line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>Forward and Viterbi are the same loop.</b> Forward adds the incoming paths (<code>sum</code>); Viterbi keeps only the best one (<code>max</code>) and remembers where it came from (<code>argmax</code>).', '<b>Forward-um Viterbi-um ore loop dhaan.</b> Forward varra paths-a add pannum (<code>sum</code>); Viterbi best-a mattum vechukkum (<code>max</code>), adhu enga irundhu vandhuchu nu nyaabagam vechukkum (<code>argmax</code>).')}</div>`,
  check: { q: 'In the forward code, which line is the Σ over the previous states?', opts: ['<code>for t in range(1, len(obs)):</code>', '<code>for i in range(N):</code>', '<code>return sum(alpha)</code>'], ans: 1,
    why: 'The Σ inside α_t(j) runs over the previous state i; the loop over i adds alpha[i] * A[i][j] into s.', hint: 'Which index does the Σ in the recursion run over: t, i or j?',
    tg: { q: 'Forward code-la, munnaadi states mela Σ endha line?', why: 'α_t(j)-kulla irukura Σ munnaadi state i mela pogudhu; i loop alpha[i] * A[i][j]-a s-la add pannudhu.', hint: 'Recursion-la Σ endha index mela pogudhu: t, i illa j?' } } };

LESSONS.push({
 num: 19, co: 'CO1', k: 'K3', title: 'Hidden Markov Model', sub: 'Model hidden states that change step by step, then evaluate, decode and learn with the forward, Viterbi and counting / Baum–Welch methods',

 formulas: [
  ['Markov property', R`P(q_{t+1} = j \mid q_t = i, q_{t-1}, \ldots, q_1) = P(q_{t+1} = j \mid q_t = i) = a_{ij}`, ph('Tomorrow depends only on today. Every row of A adds up to 1.', 'Naalaikku inniki-ai mattum depend pannum. A-oda ovvoru row-um add panna 1.')],
  ['Probability of a state sequence', R`P(q_1, \ldots, q_T) = \pi_{q_1} \prod_{t=2}^{T} a_{q_{t-1} q_t}`, ph('Start probability times one transition per step.', 'Start probability × ovvoru step-ukkum oru transition.')],
  ['HMM', R`\lambda = (A, B, \pi),\quad a_{ij} = P(q_{t+1}{=}j \mid q_t{=}i),\ \ b_j(k) = P(o_t{=}k \mid q_t{=}j),\ \ \pi_i = P(q_1{=}i)`, ph('Transition, emission and initial probabilities.', 'Transition, emission, initial probabilities.')],
  ['Joint probability of one path', R`P(O, Q \mid \lambda) = \pi_{q_1} b_{q_1}(o_1) \prod_{t=2}^{T} a_{q_{t-1} q_t}\, b_{q_t}(o_t)`, ph('2T numbers multiplied for one hidden path.', 'Oru hidden path-ku 2T numbers multiply.')],
  ['Forward algorithm', R`\alpha_1(j) = \pi_j b_j(o_1),\quad \alpha_t(j) = \Big[\sum_{i} \alpha_{t-1}(i)\, a_{ij}\Big] b_j(o_t),\quad P(O\mid\lambda) = \sum_j \alpha_T(j)`, ph('Evaluation in about N²T steps instead of 2T·N^T.', '2T·N^T-ku badhila sumaar N²T steps-la evaluation.')],
  ['Viterbi algorithm', R`\delta_t(j) = \max_i \delta_{t-1}(i)\, a_{ij}\; b_j(o_t),\quad \psi_t(j) = \arg\max_i \delta_{t-1}(i)\, a_{ij}`, ph('Decoding: the single best path, found by backtracking ψ.', 'Decoding: ore best path, ψ vechu backtrack panni.')],
  ['Learning by counting', R`\hat a_{ij} = \frac{n(i \to j)}{\sum_k n(i \to k)},\qquad \hat b_j(k) = \frac{n(j, k)}{n(j)},\qquad \hat\pi_i = \frac{n(\text{start in } i)}{\#\text{sequences}}`, ph('When the hidden states are known. Baum–Welch uses expected counts when they are not.', 'Hidden states theriyum bodhu. Theriyaadha bodhu Baum–Welch expected counts use pannum.')],
 ],

 slides: [
  STORY_SLIDE,

  { k: 'The problem', t: 'The words of this topic, and our running example', b: `
    <p class="big">Two weather states, three activities. These numbers are used in <b>every</b> example of this topic.</p>
    <div class="story2"><div>${MODEL_EN}</div><div>${hmmSvg()}</div></div>
    <p style="margin:12px 0 4px"><b>Words we use in this topic</b> (each one is explained again, with an animation, before we use it):</p>
    <div class="glossary">
      <div><b>State</b>The situation at one time step: Rainy or Sunny. N = number of states (here 2).</div>
      <div><b>Markov chain</b>States that change step by step, where the next state depends only on the current one.</div>
      <div><b>Transition probability a<sub>ij</sub></b>Chance of moving from state i today to state j tomorrow. Matrix A; every row adds up to 1.</div>
      <div><b>Hidden state</b>A state we cannot see (Ooty's weather). We only see its effects.</div>
      <div><b>Observation o<sub>t</sub></b>What we can see at step t (walk, shop, clean). T = number of observations.</div>
      <div><b>Emission probability b<sub>j</sub>(k)</b>Chance that hidden state j produces observation k. Matrix B.</div>
      <div><b>Initial probability π<sub>i</sub></b>Chance of starting in state i on day 1.</div>
      <div><b>Trellis</b>A grid: one column per time step, one row per state. Forward and Viterbi fill it column by column.</div>
    </div>
    <div class="remember"><b>Our goal:</b> from the observations alone, (1) find how likely they are, (2) find the most likely hidden path, (3) learn A, B, π from data. Order of ideas: <b>Markov chain → HMM → forward → Viterbi → learning</b>.</div>`,
   tb: `
    <p class="big">Rendu weather states, moonu activities. Indha numbers dhaan indha topic-oda <b>ella</b> example-layum.</p>
    <div class="story2"><div>${MODEL_TG}</div><div>${hmmSvg()}</div></div>
    <p style="margin:12px 0 4px"><b>Indha topic-la use panra words</b> (ovvonnaiyum use panradhukku munnaadi animation-oda thirumba explain pannuvom):</p>
    <div class="glossary">
      <div><b>State</b>Oru time step-la irukura nilamai: Rainy illa Sunny. N = states ennikkai (inga 2).</div>
      <div><b>Markov chain</b>Step by step maarura states; adutha state ippo irukura state-a mattum depend pannum.</div>
      <div><b>Transition probability a<sub>ij</sub></b>Inniki state i-la irundhu naalaikku state j-ku pora chance. Matrix A; ovvoru row-um add panna 1.</div>
      <div><b>Hidden state</b>Paakka mudiyaadha state (Ooty weather). Adhoda effects mattum theriyum.</div>
      <div><b>Observation o<sub>t</sub></b>Step t-la naama paakkuradhu (walk, shop, clean). T = observations ennikkai.</div>
      <div><b>Emission probability b<sub>j</sub>(k)</b>Hidden state j, observation k-a produce panra chance. Matrix B.</div>
      <div><b>Initial probability π<sub>i</sub></b>Day 1-la state i-la start aagura chance.</div>
      <div><b>Trellis</b>Oru grid: ovvoru time step-ukkum oru column, ovvoru state-ukkum oru row. Forward, Viterbi adha column by column fill pannum.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> observations-a mattum vechu, (1) adhu evlo likely, (2) romba likely-aana hidden path edhu, (3) data-la irundhu A, B, π-a kathukkuradhu. Ideas order: <b>Markov chain → HMM → forward → Viterbi → learning</b>.</div>`,
   help: { say: 'An HMM has two layers: hidden states that move by a Markov chain (matrix A, start π), and observations that each state produces with some probability (matrix B). Every row of A and of B is a probability distribution, so it adds up to 1.',
     words: [['State', ph('the situation at one time step (Rainy or Sunny)', 'oru time step-la irukura nilamai (Rainy illa Sunny)')], ['Transition', ph('a move from today\'s state to tomorrow\'s state', 'inniki state-la irundhu naalaiya state-ku move')], ['Emission', ph('a hidden state producing an observation', 'hidden state oru observation-a produce pannradhu')], ['Trellis', ph('grid of states × time steps used by forward and Viterbi', 'forward, Viterbi use panra states × time steps grid')]],
     symbols: [[T('N'), ph('number of hidden states', 'hidden states ennikkai'), '2'], [T('T'), ph('number of observations (days)', 'observations (naatkal) ennikkai'), '3'], [T(R`a_{ij}`), ph('chance to move from state i to state j', 'state i-la irundhu state j-ku pora chance'), R`a_{RS} = 0.3`], [T(R`b_j(k)`), ph('chance that state j produces observation k', 'state j observation k-a produce panra chance'), R`b_S(\text{walk}) = 0.6`], [T(R`\pi_i`), ph('chance of starting in state i', 'state i-la start aagura chance'), R`\pi_R = 0.6`]],
     steps: [['Read a transition: from Sunny to Rainy.', R`a_{SR} = 0.4`], ['Rows of A add to 1:', R`0.7 + 0.3 = 1,\quad 0.4 + 0.6 = 1`], ['Read an emission: Rainy produces clean.', R`b_R(\text{clean}) = 0.5`], ['Rows of B add to 1:', R`0.1 + 0.4 + 0.5 = 1,\quad 0.6 + 0.3 + 0.1 = 1`], ['π adds to 1:', R`0.6 + 0.4 = 1`]],
     answer: 'λ = (A, B, π) with every row a probability distribution.',
     eg: 'From Sunny, tomorrow is Rainy with chance 0.4 and Sunny with chance 0.6; on a Sunny day Meena walks with chance 0.6.',
     tg: { say: 'HMM-la rendu layers: Markov chain-aa maarura hidden states (matrix A, start π), ovvoru state-um oru probability-oda produce panra observations (matrix B). A, B-oda ovvoru row-um oru probability distribution, so add panna 1.',
       steps: ['Oru transition padinga: Sunny-la irundhu Rainy.', 'A rows add panna 1:', 'Oru emission padinga: Rainy clean-a produce pannradhu.', 'B rows add panna 1:', 'π add panna 1:'],
       answer: 'λ = (A, B, π); ovvoru row-um oru probability distribution.',
       eg: 'Sunny-la irundhu naalaikku Rainy 0.4, Sunny 0.6; Sunny naal-la Meena walk pogura chance 0.6.' } },
   check: { q: 'In matrix A, what must every row add up to?', opts: ['0', '1', ['The number of states N', 'States ennikkai N']], ans: 1,
     why: 'A row lists the chances of all possible next states from one state; something must happen, so they add up to 1.', hint: 'From Rainy, tomorrow is either Rainy or Sunny. What is the total chance?',
     tg: { q: 'Matrix A-la ovvoru row-um add panna evlo varanum?', why: 'Oru row = oru state-la irundhu ella adutha states-oda chances; edho onnu nadakkanum, so total 1.', hint: 'Rainy-la irundhu naalaikku Rainy illa Sunny. Total chance evlo?' } } },

  { k: 'New word', t: 'Markov chain: tomorrow depends only on today', b: `
    ${wordBox('Markov chain', 'A process that moves between states step by step. The next state depends <b>only on the current state</b>, not on the older history.', `${T(R`P(q_{t+1}=j \mid q_t=i) = a_{ij}`)}; the matrix ${T('A')} holds all ${T(R`a_{ij}`)} and every row adds up to 1.`, 'Weather models, Google PageRank (a random surfer on web pages), next-word suggestion on a phone keyboard, and the hidden layer of every HMM.',
      { plain: 'Step by step states maarura process. Adutha state <b>ippo irukura state-a mattum</b> depend pannum, pazhaya history-a illa.', ml: 'Weather models, Google PageRank (web pages-la random-aa surf panradhu), phone keyboard-la adutha word suggestion, ovvoru HMM-oda hidden layer.' })}
    <div class="anim" data-anim="chain"></div>`,
   help: { say: 'A Markov chain is like a frog jumping between two stones. Where it jumps next depends only on the stone it is on now. To get the chance of a whole route, multiply the start chance by the chance of every jump.',
     formula: [[R`P(q_1, q_2, q_3, q_4) = \pi_{q_1}\, a_{q_1 q_2}\, a_{q_2 q_3}\, a_{q_3 q_4}`, ph('chance of a 4-day weather sequence', '4 naal weather sequence-oda chance')]],
     symbols: [[T(R`q_t`), ph('the state on day t', 'naal t-la state'), 'S, S, R, R'], [T(R`\pi_{q_1}`), ph('chance of the first day\'s state', 'first naal state-oda chance'), R`\pi_S = 0.4`], [T(R`a_{q_{t-1} q_t}`), ph('chance of the move from day t−1 to day t', 'naal t−1-la irundhu naal t-ku move chance'), R`a_{SS} = 0.6`]],
     steps: [['Day 1 is Sunny:', R`\pi_S = 0.4`], ['Day 2 Sunny again:', R`0.4 \times a_{SS} = 0.4 \times 0.6 = 0.24`], ['Day 3 turns Rainy:', R`0.24 \times a_{SR} = 0.24 \times 0.4 = 0.096`], ['Day 4 stays Rainy:', R`0.096 \times a_{RR} = 0.096 \times 0.7 = 0.0672`]],
     answer: 'P(Sunny, Sunny, Rainy, Rainy) = 0.0672.',
     tg: { say: 'Markov chain = rendu kallu mela thaavura thavalai maadhiri. Adutha thaavu adhu ippo nikkura kallu-a mattum depend pannum. Full route chance-ku start chance-a ovvoru thaavu chance-aalum multiply pannunga.',
       steps: ['Day 1 Sunny:', 'Day 2 thirumba Sunny:', 'Day 3 Rainy aagudhu:', 'Day 4 Rainy-laye irukku:'],
       answer: 'P(Sunny, Sunny, Rainy, Rainy) = 0.0672.' } },
   check: { q: 'Today is Rainy and yesterday was Sunny. To predict tomorrow, a (first-order) Markov chain uses…', opts: [['only today (Rainy)', 'inniki mattum (Rainy)'], ['today and yesterday', 'inniki-um nethum'], ['the whole history', 'full history']], ans: 0,
     why: 'The Markov property: given today, tomorrow does not depend on yesterday or earlier. Only the row of A for Rainy is used.', hint: 'Which row of A do you read for tomorrow?',
     tg: { q: 'Inniki Rainy, nethu Sunny. Naalaikku predict panna (first-order) Markov chain edha use pannum?', why: 'Markov property: inniki theriyum-na, naalaikku nethu-ai illa adhukku munnaadi-ai depend pannaadhu. A-la Rainy row mattum use aagum.', hint: 'Naalaikku-ku A-la endha row padippeenga?' } } },

  { k: 'Step 1 of the theory', t: 'Transition matrix, Markov property and the chance of a sequence', b: `
    <p>Write the states as ${T(R`q_1, q_2, \ldots, q_T`)}. The <b>Markov property</b> says the future forgets the past once the present is known:</p>
    <div class="fbox">${tex(R`P(q_{t+1}=j \mid q_t=i,\, q_{t-1},\ldots,q_1) = P(q_{t+1}=j \mid q_t=i) = a_{ij},\qquad a_{ij} \ge 0,\ \ \sum_j a_{ij} = 1`)}</div>
    <table class="t"><tr><th>Question</th><th>Formula</th><th>Our weather chain</th></tr>
      <tr><td>Chance of Rainy, Rainy, Sunny, Sunny</td><td>${T(R`\pi_R\, a_{RR}\, a_{RS}\, a_{SS}`)}</td><td>0.6 × 0.7 × 0.3 × 0.6 = <b>0.0756</b></td></tr>
      <tr><td>Rainy today → Rainy in 2 days</td><td>${T(R`(A^2)_{RR} = a_{RR}a_{RR} + a_{RS}a_{SR}`)}</td><td>0.49 + 0.12 = <b>0.61</b></td></tr>
      <tr><td>Weather distribution on day n + 1</td><td>${T(R`p_{n+1} = p_n A`)}</td><td>(0.6, 0.4) → (0.58, 0.42) → (0.574, 0.426)</td></tr>
      <tr><td>Long run (stationary)</td><td>${T(R`p = pA`)}</td><td>${T(R`(\tfrac47, \tfrac37) = (0.5714, 0.4286)`)}</td></tr></table>
    <div class="remember"><b>Remember:</b> rows of A are "from", columns are "to". The n-step chances are the entries of ${T(R`A^n`)}.</div>`,
   tb: `
    <p>States-a ${T(R`q_1, q_2, \ldots, q_T`)} nu ezhudhunga. <b>Markov property</b>: present theriyum-na, future past-a maranthudum:</p>
    <div class="fbox">${tex(R`P(q_{t+1}=j \mid q_t=i,\, q_{t-1},\ldots,q_1) = P(q_{t+1}=j \mid q_t=i) = a_{ij},\qquad a_{ij} \ge 0,\ \ \sum_j a_{ij} = 1`)}</div>
    <table class="t"><tr><th>Kelvi</th><th>Formula</th><th>Namma weather chain</th></tr>
      <tr><td>Rainy, Rainy, Sunny, Sunny chance</td><td>${T(R`\pi_R\, a_{RR}\, a_{RS}\, a_{SS}`)}</td><td>0.6 × 0.7 × 0.3 × 0.6 = <b>0.0756</b></td></tr>
      <tr><td>Inniki Rainy → 2 naal kazhichu Rainy</td><td>${T(R`(A^2)_{RR} = a_{RR}a_{RR} + a_{RS}a_{SR}`)}</td><td>0.49 + 0.12 = <b>0.61</b></td></tr>
      <tr><td>Naal n + 1-la weather distribution</td><td>${T(R`p_{n+1} = p_n A`)}</td><td>(0.6, 0.4) → (0.58, 0.42) → (0.574, 0.426)</td></tr>
      <tr><td>Long run (stationary)</td><td>${T(R`p = pA`)}</td><td>${T(R`(\tfrac47, \tfrac37) = (0.5714, 0.4286)`)}</td></tr></table>
    <div class="remember"><b>Nyaabagam vechukko:</b> A-la rows = "enga irundhu", columns = "enga". n-step chances = ${T(R`A^n`)}-oda entries.</div>`,
   derive: { title: 'Derive the chance of a sequence, and the long-run weather', steps: [
     ['Start from the chain rule of probability (true for any sequence):', R`P(q_1,\ldots,q_T) = P(q_1)\,P(q_2\mid q_1)\,P(q_3\mid q_1,q_2)\cdots P(q_T\mid q_1,\ldots,q_{T-1})`],
     ['The Markov property removes everything except the previous state from each condition:', R`P(q_t \mid q_1,\ldots,q_{t-1}) = P(q_t \mid q_{t-1}) = a_{q_{t-1}q_t}`],
     ['So the long product becomes a start chance times one transition per step:', R`P(q_1,\ldots,q_T) = \pi_{q_1}\prod_{t=2}^{T} a_{q_{t-1}q_t}`],
     ['Two steps: to go R → ? → R, add over the middle state (this is matrix multiplication):', R`(A^2)_{RR} = \sum_k a_{Rk}a_{kR} = 0.7(0.7) + 0.3(0.4) = 0.61`],
     ['The long-run distribution p does not change in one step: p = pA. With p = (x, 1 − x):', R`x = 0.7x + 0.4(1-x) \;\Rightarrow\; 0.7x = 0.4 \;\Rightarrow\; x = \tfrac47 = 0.5714`],
     ['In general for two states, with a = a_RR and b = a_SR, the gap to the long run shrinks by (a − b) every day:', R`p_{n+1} - x = (a-b)(p_n - x),\qquad x = \frac{b}{1-a+b}`],
   ] },
   help: { say: 'The chain rule writes any joint probability as a product of conditionals. The Markov property cuts each condition down to the previous state only, which leaves a short product of numbers from A.',
     words: [['Markov property', ph('given the present state, the future does not depend on the past', 'present state theriyum-na, future past-a depend pannaadhu')], ['Stationary distribution', ph('the long-run share of time in each state; it satisfies p = pA', 'long run-la ovvoru state-la irukura time share; p = pA')], ['Chain rule', ph('P(x, y, z) = P(x) P(y | x) P(z | x, y)', 'P(x, y, z) = P(x) P(y | x) P(z | x, y)')]],
     formula: [[R`P(q_1,\ldots,q_T) = \pi_{q_1}\prod_{t=2}^T a_{q_{t-1}q_t}`, ph('chance of a state sequence', 'state sequence-oda chance')], [R`p_{n+1} = p_n A`, ph('distribution of the next day', 'adutha naal distribution')]],
     symbols: [[T(R`A^2`), ph('two-step transition matrix', 'two-step transition matrix'), R`\begin{bmatrix}0.61 & 0.39\\ 0.52 & 0.48\end{bmatrix}`], [T(R`p_n`), ph('chances of Rainy and Sunny on day n', 'naal n-la Rainy, Sunny chances'), '(0.6, 0.4) on day 1']],
     steps: [['Sequence R, R, S, S:', R`0.6 \times 0.7 \times 0.3 \times 0.6 = 0.0756`], ['Two steps from Rainy back to Rainy (via R or via S):', R`0.7 \times 0.7 + 0.3 \times 0.4 = 0.49 + 0.12 = 0.61`], ['Day 2 distribution:', R`(0.6, 0.4)A = (0.6 \cdot 0.7 + 0.4 \cdot 0.4,\ 0.6 \cdot 0.3 + 0.4 \cdot 0.6) = (0.58, 0.42)`], ['Day 3:', R`(0.58 \cdot 0.7 + 0.42 \cdot 0.4,\ \ldots) = (0.574, 0.426)`], ['Long run:', R`x = \tfrac{0.4}{1 - 0.7 + 0.4} = \tfrac{0.4}{0.7} = 0.5714`]],
     answer: '0.0756; 0.61; the weather settles at 57.1% Rainy, 42.9% Sunny whatever day 1 was.',
     tg: { say: 'Chain rule endha joint probability-ayum conditionals-oda product-aa ezhudhum. Markov property ovvoru condition-ayum munnaadi state-ku mattum kuraikkum; meedhi irukradhu A-la irundhu oru chinna product.',
       steps: ['R, R, S, S sequence:', 'Rainy-la irundhu 2 steps-la thirumba Rainy (R vazhiya illa S vazhiya):', 'Day 2 distribution:', 'Day 3:', 'Long run:'],
       answer: '0.0756; 0.61; day 1 enna-va irundhaalum weather 57.1% Rainy, 42.9% Sunny-la settle aagum.' } },
   check: { q: 'One row of a transition matrix is [0.7, ?]. What is the missing number?', opts: ['0.7', '0.3', '1.7'], ans: 1,
     why: 'Every row adds up to 1, so the missing chance is 1 − 0.7 = 0.3.', hint: 'From one state, the chances of all next states add up to…',
     tg: { q: 'Transition matrix-la oru row [0.7, ?]. Missing number enna?', why: 'Ovvoru row-um add panna 1, so 1 − 0.7 = 0.3.', hint: 'Oru state-la irundhu ella adutha states chances-um add panna…' } } },

  { k: 'New word', t: 'Hidden Markov Model: hidden states, visible observations', b: `
    ${wordBox('Hidden Markov Model (HMM)', 'A Markov chain whose states we <b>cannot see</b>. Each hidden state produces something we <b>can</b> see (an observation), with some probability.', `${T(R`\lambda = (A, B, \pi)`)}: transitions ${T(R`a_{ij}`)}, emissions ${T(R`b_j(k) = P(o_t = k \mid q_t = j)`)}, initial ${T(R`\pi_i`)}.`, 'Speech recognition, part-of-speech tagging, gene finding, handwriting, gesture and activity recognition from phone sensors.',
      { plain: '<b>Paakka mudiyaadha</b> states irukura Markov chain. Ovvoru hidden state-um naama <b>paakka mudiyura</b> onna (observation) oru probability-oda produce pannum.', ml: 'Speech recognition, part-of-speech tagging, gene finding, handwriting, phone sensors vechu gesture / activity recognition.' })}
    <div class="story2"><div>${hmmSvg()}</div><div>
      <table class="t"><tr><th>${L2s('Part', 'Part')}</th><th>${L2s('Symbol', 'Symbol')}</th><th>${L2s('Meaning here', 'Inga artham')}</th></tr>
      <tr><td>${L2s('Hidden states', 'Hidden states')}</td><td>${T(R`S = \{R, S\},\ N = 2`)}</td><td>${L2s('Ooty weather', 'Ooty weather')}</td></tr>
      <tr><td>${L2s('Observations', 'Observations')}</td><td>${T(R`V = \{\text{walk, shop, clean}\},\ M = 3`)}</td><td>${L2s('what Meena did', 'Meena enna pannaanga')}</td></tr>
      <tr><td>${L2s('Transition', 'Transition')} A</td><td>${T(R`N \times N`)}</td><td>${L2s('weather today → tomorrow', 'inniki → naalaikku weather')}</td></tr>
      <tr><td>${L2s('Emission', 'Emission')} B</td><td>${T(R`N \times M`)}</td><td>${L2s('weather → activity', 'weather → activity')}</td></tr>
      <tr><td>${L2s('Initial', 'Initial')} π</td><td>${T('N')}</td><td>${L2s('weather on day 1', 'day 1 weather')}</td></tr></table></div></div>
    <div class="remember">${L2s('<b>Two assumptions.</b> (1) <b>Markov:</b> the hidden state depends only on the previous hidden state. (2) <b>Output independence:</b> each observation depends only on the hidden state at the same time, not on other observations or states.', '<b>Rendu assumptions.</b> (1) <b>Markov:</b> hidden state munnaadi hidden state-a mattum depend pannum. (2) <b>Output independence:</b> ovvoru observation-um adhe time-la irukura hidden state-a mattum depend pannum; matha observations, states-a illa.')}</div>`,
   help: { say: 'Take a Markov chain and cover its states with a curtain. Each day, the state behind the curtain throws out a visible signal. B says how likely each signal is from each state.',
     words: [['Emission', ph('the visible signal a hidden state produces', 'hidden state produce panra visible signal')], ['Output independence', ph('an observation depends only on the hidden state at that time', 'observation andha time hidden state-a mattum depend pannum')]],
     formula: [[R`b_j(k) = P(o_t = k \mid q_t = j)`, ph('emission probability', 'emission probability')]],
     symbols: [[T('M'), ph('number of different observation symbols', 'vera vera observation symbols ennikkai'), '3'], [T('B'), ph('emission matrix, N rows × M columns', 'emission matrix, N rows × M columns'), '2 × 3'], [T(R`\lambda`), ph('the whole model (A, B, π)', 'full model (A, B, π)'), '']],
     steps: [['Chance that a Sunny day gives a walk:', R`b_S(\text{walk}) = 0.6`], ['Chance that a Rainy day gives a walk:', R`b_R(\text{walk}) = 0.1`], ['A walk is 6 times more likely on a Sunny day:', R`0.6 \div 0.1 = 6`], ['Sizes: A is N × N, B is N × M, π has N numbers:', R`2\times2 + 2\times 3 + 2 = 12 \text{ numbers}`]],
     answer: 'λ = (A, B, π); here 12 numbers in total (8 free ones, because every row adds to 1).',
     tg: { say: 'Oru Markov chain-oda states-a oru thiraiyaala moodunga. Dhinamum thiraikku pinnaadi irukura state oru visible signal-a veliya podum. Ovvoru state-la irundhu ovvoru signal evlo likely nu B sollum.',
       steps: ['Sunny naal walk kudukkura chance:', 'Rainy naal walk kudukkura chance:', 'Walk Sunny naal-la 6 madangu adhigam likely:', 'Sizes: A N × N, B N × M, π-la N numbers:'],
       answer: 'λ = (A, B, π); inga mottham 12 numbers (8 dhaan free, yenna ovvoru row-um add panna 1).' } },
   check: { q: 'The emission row for Sunny is walk 0.6, shop 0.3, clean ?. What is ?', opts: ['0.1', '0.4', '0.6'], ans: 0,
     why: 'A row of B is a distribution over observations: 0.6 + 0.3 + ? = 1, so ? = 0.1.', hint: 'Rows of B add up to 1, like rows of A.',
     tg: { q: 'Sunny emission row: walk 0.6, shop 0.3, clean ?. ? enna?', why: 'B-oda row observations mela oru distribution: 0.6 + 0.3 + ? = 1, so ? = 0.1.', hint: 'A rows maadhiriye B rows-um add panna 1.' } } },

  { k: 'Step 2 of the theory', t: 'The chance of one hidden path together with the observations', b: `
    <p>Fix one hidden path ${T(R`Q = q_1 q_2 \ldots q_T`)} and the observations ${T(R`O = o_1 o_2 \ldots o_T`)}. The two assumptions turn their joint probability into a product of <b>2T</b> numbers:</p>
    <div class="fbox">${tex(R`P(O, Q \mid \lambda) = \underbrace{\pi_{q_1} b_{q_1}(o_1)}_{\text{day 1}}\; \underbrace{a_{q_1 q_2} b_{q_2}(o_2)}_{\text{day 2}} \cdots \underbrace{a_{q_{T-1} q_T} b_{q_T}(o_T)}_{\text{day } T}`)}</div>
    <table class="t"><tr><th>Path Q</th><th>day 1</th><th>day 2 (shop)</th><th>day 3 (clean)</th><th>P(O, Q)</th></tr>
      <tr><td>S, R, R</td><td>π<sub>S</sub> b<sub>S</sub>(walk) = 0.4 × 0.6</td><td>a<sub>SR</sub> b<sub>R</sub>(shop) = 0.4 × 0.4</td><td>a<sub>RR</sub> b<sub>R</sub>(clean) = 0.7 × 0.5</td><td><b>0.01344</b></td></tr>
      <tr><td>R, R, R</td><td>0.6 × 0.1</td><td>0.7 × 0.4</td><td>0.7 × 0.5</td><td>0.00588</td></tr>
      <tr><td>S, S, S</td><td>0.4 × 0.6</td><td>0.6 × 0.3</td><td>0.6 × 0.1</td><td>0.002592</td></tr></table>
    <div class="remember"><b>Read it as a story:</b> start in q₁ and show o₁; move to q₂ and show o₂; … Every move is an <b>a</b>, every show is a <b>b</b>.</div>`,
   tb: `
    <p>Oru hidden path ${T(R`Q = q_1 q_2 \ldots q_T`)}, observations ${T(R`O = o_1 o_2 \ldots o_T`)} fix pannunga. Rendu assumptions-um serndhu joint probability-a <b>2T</b> numbers-oda product-aa maathum:</p>
    <div class="fbox">${tex(R`P(O, Q \mid \lambda) = \underbrace{\pi_{q_1} b_{q_1}(o_1)}_{\text{day 1}}\; \underbrace{a_{q_1 q_2} b_{q_2}(o_2)}_{\text{day 2}} \cdots \underbrace{a_{q_{T-1} q_T} b_{q_T}(o_T)}_{\text{day } T}`)}</div>
    <table class="t"><tr><th>Path Q</th><th>day 1</th><th>day 2 (shop)</th><th>day 3 (clean)</th><th>P(O, Q)</th></tr>
      <tr><td>S, R, R</td><td>π<sub>S</sub> b<sub>S</sub>(walk) = 0.4 × 0.6</td><td>a<sub>SR</sub> b<sub>R</sub>(shop) = 0.4 × 0.4</td><td>a<sub>RR</sub> b<sub>R</sub>(clean) = 0.7 × 0.5</td><td><b>0.01344</b></td></tr>
      <tr><td>R, R, R</td><td>0.6 × 0.1</td><td>0.7 × 0.4</td><td>0.7 × 0.5</td><td>0.00588</td></tr>
      <tr><td>S, S, S</td><td>0.4 × 0.6</td><td>0.6 × 0.3</td><td>0.6 × 0.1</td><td>0.002592</td></tr></table>
    <div class="remember"><b>Kadhai maadhiri padinga:</b> q₁-la start panni o₁ kaattu; q₂-ku move panni o₂ kaattu; … Ovvoru move-um oru <b>a</b>, ovvoru kaattal-um oru <b>b</b>.</div>`,
   derive: { title: 'Derive P(O, Q | λ) from the two assumptions', steps: [
     ['Split the joint probability into "the path" times "the observations given the path":', R`P(O, Q\mid\lambda) = P(Q\mid\lambda)\; P(O \mid Q, \lambda)`],
     ['The path is a Markov chain (assumption 1):', R`P(Q\mid\lambda) = \pi_{q_1} a_{q_1q_2} a_{q_2q_3}\cdots a_{q_{T-1}q_T}`],
     ['Given the path, each observation depends only on its own state (assumption 2), so the observations multiply:', R`P(O\mid Q,\lambda) = b_{q_1}(o_1)\, b_{q_2}(o_2) \cdots b_{q_T}(o_T)`],
     ['Put them together and group by day:', R`P(O,Q\mid\lambda) = \pi_{q_1}b_{q_1}(o_1)\prod_{t=2}^{T} a_{q_{t-1}q_t}\, b_{q_t}(o_t)`],
     ['Count: 1 π, T b\'s, T − 1 a\'s → 2T numbers, 2T − 1 multiplications for one path.', R`1 + T + (T-1) = 2T`],
   ] },
   help: { say: 'For a fixed guess of the weather, the chance of the whole story is: start × show × move × show × move × show. Write the six numbers in order and multiply.',
     formula: [[R`P(O,Q\mid\lambda) = \pi_{q_1}b_{q_1}(o_1)\prod_{t=2}^{T} a_{q_{t-1}q_t}\, b_{q_t}(o_t)`, ph('joint probability of a path and the observations', 'oru path, observations-oda joint probability')]],
     symbols: [[T('Q'), ph('one guess of the hidden states, one per day', 'hidden states-oda oru guess, naalukku onnu'), 'S, R, R'], [T('O'), ph('the observations', 'observations'), 'walk, shop, clean']],
     steps: [['Day 1: start Sunny and walk.', R`\pi_S\, b_S(\text{walk}) = 0.4 \times 0.6 = 0.24`], ['Day 2: Sunny → Rainy, then shop.', R`0.24 \times a_{SR}\, b_R(\text{shop}) = 0.24 \times 0.4 \times 0.4 = 0.0384`], ['Day 3: Rainy → Rainy, then clean.', R`0.0384 \times a_{RR}\, b_R(\text{clean}) = 0.0384 \times 0.7 \times 0.5 = 0.01344`]],
     answer: 'P(O, Q = S R R | λ) = 0.01344.',
     tg: { say: 'Weather-ku oru fixed guess-ku, full kadhai chance: start × kaattu × move × kaattu × move × kaattu. Aaru numbers-a order-la ezhudhi multiply pannunga.',
       steps: ['Day 1: Sunny-la start, walk.', 'Day 2: Sunny → Rainy, appuram shop.', 'Day 3: Rainy → Rainy, appuram clean.'],
       answer: 'P(O, Q = S R R | λ) = 0.01344.' } },
   check: { q: 'For one hidden path of T days, how many probabilities are multiplied in P(O, Q | λ)?', opts: ['T', '2T', ['N to the power T', 'N power T']], ans: 1,
     why: 'One π, T emissions and T − 1 transitions: 1 + T + (T − 1) = 2T numbers.', hint: 'Every day has one b; every move has one a; plus the start π.',
     tg: { q: 'T naal-oda oru hidden path-ku P(O, Q | λ)-la evlo probabilities multiply aagum?', why: 'Oru π, T emissions, T − 1 transitions: 1 + T + (T − 1) = 2T numbers.', hint: 'Ovvoru naalukkum oru b; ovvoru move-ukkum oru a; kooda start π.' } } },

  { k: 'Step 3 of the theory', t: 'The three problems of an HMM', b: `
    <table class="t"><tr><th>#</th><th>Problem</th><th>Question</th><th>Given</th><th>Algorithm</th><th>Meena's story</th></tr>
      <tr><td>1</td><td><b>Evaluation</b></td><td>${T(R`P(O\mid\lambda) = ?`)}</td><td>${T(R`O,\ \lambda`)}</td><td>Forward (or backward)</td><td>How likely is "walk, shop, clean"? → 0.033612</td></tr>
      <tr><td>2</td><td><b>Decoding</b></td><td>${T(R`Q^* = \arg\max_Q P(Q\mid O,\lambda)`)}</td><td>${T(R`O,\ \lambda`)}</td><td>Viterbi</td><td>Which weather? → Sunny, Rainy, Rainy</td></tr>
      <tr><td>3</td><td><b>Learning</b></td><td>${T(R`\lambda^* = \arg\max_\lambda P(O\mid\lambda)`)}</td><td>${T('O')} (and maybe ${T('Q')})</td><td>Counting (Q known), Baum–Welch / EM (Q hidden)</td><td>Find A, B, π from Meena's diary</td></tr></table>
    <ul class="pts"><li><b>Evaluation</b> lets us compare models: a speech recogniser keeps one HMM per word and picks the word whose model gives the sound the highest ${T(R`P(O\mid\lambda)`)}.</li>
      <li><b>Decoding</b> gives the hidden labels: the tag of every word, the phoneme of every sound frame.</li>
      <li><b>Learning</b> builds the model from data before 1 and 2 can be used.</li></ul>`,
   tb: `
    <table class="t"><tr><th>#</th><th>Problem</th><th>Kelvi</th><th>Kudukkappattadhu</th><th>Algorithm</th><th>Meena kadhai</th></tr>
      <tr><td>1</td><td><b>Evaluation</b></td><td>${T(R`P(O\mid\lambda) = ?`)}</td><td>${T(R`O,\ \lambda`)}</td><td>Forward (illa backward)</td><td>"walk, shop, clean" evlo likely? → 0.033612</td></tr>
      <tr><td>2</td><td><b>Decoding</b></td><td>${T(R`Q^* = \arg\max_Q P(Q\mid O,\lambda)`)}</td><td>${T(R`O,\ \lambda`)}</td><td>Viterbi</td><td>Endha weather? → Sunny, Rainy, Rainy</td></tr>
      <tr><td>3</td><td><b>Learning</b></td><td>${T(R`\lambda^* = \arg\max_\lambda P(O\mid\lambda)`)}</td><td>${T('O')} (Q-um irukkalaam)</td><td>Counting (Q theriyum), Baum–Welch / EM (Q hidden)</td><td>Meena diary-la irundhu A, B, π</td></tr></table>
    <ul class="pts"><li><b>Evaluation</b> models-a compare panna udhavum: speech recogniser ovvoru word-ukkum oru HMM vechu, sound-ku highest ${T(R`P(O\mid\lambda)`)} kudukkura word-a choose pannum.</li>
      <li><b>Decoding</b> hidden labels kudukkum: ovvoru word-oda tag, ovvoru sound frame-oda phoneme.</li>
      <li><b>Learning</b> 1, 2 use panradhukku munnaadi data-la irundhu model-a build pannum.</li></ul>`,
   help: { say: 'Every HMM question in the exam is one of three: how likely are the observations (evaluation), which hidden path explains them best (decoding), or what are the numbers of the model (learning).',
     words: [['Evaluation', ph('finding P(O | λ), the probability of the observations', 'P(O | λ) kandupidikkiradhu, observations-oda probability')], ['Decoding', ph('finding the most likely hidden path', 'romba likely-aana hidden path kandupidikkiradhu')], ['Learning', ph('finding the model numbers A, B, π from data', 'data-la irundhu model numbers A, B, π kandupidikkiradhu')]],
     steps: [['Evaluation for our story:', R`P(\text{walk, shop, clean}\mid\lambda) = 0.033612`], ['Decoding for our story:', R`Q^* = (S, R, R),\quad P(O, Q^*\mid\lambda) = 0.01344`], ['Learning from Meena\'s diary (counting):', R`\hat a_{RR} = \tfrac46 = 0.667`]],
     answer: 'Forward → evaluation, Viterbi → decoding, counting / Baum–Welch → learning.',
     tg: { say: 'Exam-la varra ella HMM kelviyum moonula onnu: observations evlo likely (evaluation), endha hidden path best-aa explain pannudhu (decoding), illa model numbers enna (learning).',
       steps: ['Namma kadhai-ku evaluation:', 'Namma kadhai-ku decoding:', 'Meena diary-la irundhu learning (counting):'],
       answer: 'Forward → evaluation, Viterbi → decoding, counting / Baum–Welch → learning.' } },
   check: { q: 'A speech recogniser has one HMM per word and picks the word whose model best explains the sound. Which problem is it solving for each model?', opts: [['Evaluation', 'Evaluation'], ['Decoding', 'Decoding'], ['Learning', 'Learning']], ans: 0,
     why: 'It computes P(O | λ_word) for every word model and compares them: that is evaluation (the forward algorithm).', hint: 'It needs a number "how well does this model explain O" for each model.',
     tg: { q: 'Speech recogniser ovvoru word-ukkum oru HMM vechu, sound-a best-aa explain panra word-a choose pannudhu. Ovvoru model-ukkum endha problem solve pannudhu?', why: 'Ovvoru word model-ukkum P(O | λ_word) kandupidichu compare pannudhu: adhu evaluation (forward algorithm).', hint: 'Ovvoru model-ukkum "indha model O-va evlo nalla explain pannudhu" nu oru number venum.' } } },

  { k: 'Problem 1, the slow way', t: 'Brute force: add up all N^T hidden paths', b: `
    <p>${T(R`P(O\mid\lambda) = \sum_{Q} P(O, Q\mid\lambda)`)}: try <b>every</b> hidden path and add. For walk, shop, clean there are ${T(R`2^3 = 8`)} paths:</p>
    <table class="t mini"><tr><th>Q</th><th>π b (day 1)</th><th>a b (day 2)</th><th>a b (day 3)</th><th>P(O, Q)</th></tr>
      <tr><td>R R R</td><td>0.6 × 0.1</td><td>0.7 × 0.4</td><td>0.7 × 0.5</td><td>0.00588</td></tr>
      <tr><td>R R S</td><td>0.6 × 0.1</td><td>0.7 × 0.4</td><td>0.3 × 0.1</td><td>0.000504</td></tr>
      <tr><td>R S R</td><td>0.6 × 0.1</td><td>0.3 × 0.3</td><td>0.4 × 0.5</td><td>0.00108</td></tr>
      <tr><td>R S S</td><td>0.6 × 0.1</td><td>0.3 × 0.3</td><td>0.6 × 0.1</td><td>0.000324</td></tr>
      <tr><td><b>S R R</b></td><td>0.4 × 0.6</td><td>0.4 × 0.4</td><td>0.7 × 0.5</td><td><b>0.01344</b> (largest)</td></tr>
      <tr><td>S R S</td><td>0.4 × 0.6</td><td>0.4 × 0.4</td><td>0.3 × 0.1</td><td>0.001152</td></tr>
      <tr><td>S S R</td><td>0.4 × 0.6</td><td>0.6 × 0.3</td><td>0.4 × 0.5</td><td>0.00864</td></tr>
      <tr><td>S S S</td><td>0.4 × 0.6</td><td>0.6 × 0.3</td><td>0.6 × 0.1</td><td>0.002592</td></tr>
      <tr><td colspan="4"><b>Sum = P(O | λ)</b></td><td><b>0.033612</b></td></tr></table>
    <div class="remember"><b>The problem:</b> ${T(R`N^T`)} paths, each needing about 2T multiplications: about ${T(R`2T\cdot N^T`)} operations. With N = 5 states and T = 100 observations that is ${T(R`200 \times 5^{100} \approx 1.6\times10^{72}`)}: impossible. The forward algorithm needs only about ${T(R`N^2T = 2500`)}.</div>`,
   tb: `
    <p>${T(R`P(O\mid\lambda) = \sum_{Q} P(O, Q\mid\lambda)`)}: <b>ella</b> hidden path-ayum try panni add pannunga. walk, shop, clean-ku ${T(R`2^3 = 8`)} paths:</p>
    <table class="t mini"><tr><th>Q</th><th>π b (day 1)</th><th>a b (day 2)</th><th>a b (day 3)</th><th>P(O, Q)</th></tr>
      <tr><td>R R R</td><td>0.6 × 0.1</td><td>0.7 × 0.4</td><td>0.7 × 0.5</td><td>0.00588</td></tr>
      <tr><td>R R S</td><td>0.6 × 0.1</td><td>0.7 × 0.4</td><td>0.3 × 0.1</td><td>0.000504</td></tr>
      <tr><td>R S R</td><td>0.6 × 0.1</td><td>0.3 × 0.3</td><td>0.4 × 0.5</td><td>0.00108</td></tr>
      <tr><td>R S S</td><td>0.6 × 0.1</td><td>0.3 × 0.3</td><td>0.6 × 0.1</td><td>0.000324</td></tr>
      <tr><td><b>S R R</b></td><td>0.4 × 0.6</td><td>0.4 × 0.4</td><td>0.7 × 0.5</td><td><b>0.01344</b> (periyadhu)</td></tr>
      <tr><td>S R S</td><td>0.4 × 0.6</td><td>0.4 × 0.4</td><td>0.3 × 0.1</td><td>0.001152</td></tr>
      <tr><td>S S R</td><td>0.4 × 0.6</td><td>0.6 × 0.3</td><td>0.4 × 0.5</td><td>0.00864</td></tr>
      <tr><td>S S S</td><td>0.4 × 0.6</td><td>0.6 × 0.3</td><td>0.6 × 0.1</td><td>0.002592</td></tr>
      <tr><td colspan="4"><b>Sum = P(O | λ)</b></td><td><b>0.033612</b></td></tr></table>
    <div class="remember"><b>Problem enna-na:</b> ${T(R`N^T`)} paths, ovvonnukkum sumaar 2T multiplications: mottham sumaar ${T(R`2T\cdot N^T`)} operations. N = 5 states, T = 100 observations-na ${T(R`200 \times 5^{100} \approx 1.6\times10^{72}`)}: mudiyave mudiyaadhu. Forward algorithm-ku sumaar ${T(R`N^2T = 2500`)} podhum.</div>`,
   help: { say: 'The observations could have come from any hidden path, so P(O | λ) is the sum over all paths. This is correct but explodes: every extra day multiplies the number of paths by N.',
     formula: [[R`P(O\mid\lambda) = \sum_{\text{all } Q} P(O,Q\mid\lambda)`, ph('total probability over all hidden paths', 'ella hidden paths mela total probability')], [R`\#\text{paths} = N^T`, ph('number of hidden paths', 'hidden paths ennikkai')]],
     symbols: [[T(R`N^T`), ph('number of possible hidden paths', 'mudiyura hidden paths ennikkai'), R`2^3 = 8`], [T(R`2T\cdot N^T`), ph('rough number of operations for brute force', 'brute force-ku sumaar operations'), R`6 \times 8 = 48`]],
     steps: [['List the 8 paths and compute each product (table).', R`0.00588,\ 0.000504,\ 0.00108,\ 0.000324,\ 0.01344,\ 0.001152,\ 0.00864,\ 0.002592`], ['Add the four paths that start with R:', R`0.00588 + 0.000504 + 0.00108 + 0.000324 = 0.007788`], ['Add the four that start with S:', R`0.01344 + 0.001152 + 0.00864 + 0.002592 = 0.025824`], ['Total:', R`P(O\mid\lambda) = 0.007788 + 0.025824 = 0.033612`], ['Cost for N = 5, T = 100:', R`5^{100} \approx 7.9\times10^{69} \text{ paths}`]],
     answer: 'P(walk, shop, clean | λ) = 0.033612, but brute force needs N^T paths.',
     tg: { say: 'Observations endha hidden path-la irundhum vandhirukkalaam, so P(O | λ) = ella paths mela sum. Idhu correct, aana explode aagum: ovvoru extra naal-um paths ennikkai-a N madangu aakkum.',
       steps: ['8 paths-ayum list panni ovvonnoda product (table).', 'R-la start aagura naalu paths-a add:', 'S-la start aagura naalu-a add:', 'Total:', 'N = 5, T = 100-ku cost:'],
       answer: 'P(walk, shop, clean | λ) = 0.033612, aana brute force-ku N^T paths venum.' } },
   check: { q: 'An HMM has N = 3 states and you observe T = 4 symbols. How many hidden paths does brute force try?', opts: ['12', '64', '81'], ans: 2,
     why: 'Each of the 4 days can be any of 3 states: 3 × 3 × 3 × 3 = 3⁴ = 81.', hint: 'Number of paths = N to the power T.',
     tg: { q: 'HMM-la N = 3 states, T = 4 symbols observe pannreenga. Brute force evlo hidden paths try pannum?', why: '4 naalum 3 states-la edhu vena irukkalaam: 3 × 3 × 3 × 3 = 3⁴ = 81.', hint: 'Paths ennikkai = N power T.' } } },

  { k: 'New word + see it', t: 'The forward variable α and the trellis', b: `
    ${wordBox('Forward variable α<sub>t</sub>(j)', 'A running total: the chance of seeing the <b>first t observations</b> and being in state <b>j</b> at time t, adding over every way of getting there.', `${T(R`\alpha_t(j) = P(o_1, \ldots, o_t,\ q_t = j \mid \lambda)`)}; ${T(R`\alpha_t(j) = \big[\sum_i \alpha_{t-1}(i)\,a_{ij}\big]\, b_j(o_t)`)}.`, 'Used to score a sequence (speech: which word model fits best) and, with the backward variable, to train HMMs (Baum–Welch).',
      { plain: 'Oru running total: <b>first t observations</b>-a paathu, time t-la state <b>j</b>-la irukura chance; anga vara ella vazhigalaiyum add panni.', ml: 'Sequence-ku score kudukka (speech: endha word model best fit), backward variable-oda serndhu HMM-a train panna (Baum–Welch).' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. <b>Top:</b> the trellis (columns = days, rows = weather); orange arrows are the paths being added into the lit circle. <b>Left:</b> the working, one line per circle. <b>Right:</b> every value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Mela:</b> trellis (columns = naatkal, rows = weather); orange arrows = light aana circle-kulla add aagura paths. <b>Left:</b> working, ovvoru circle-ukkum oru line. <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.')}</p>
    <div class="anim" data-anim="forward"></div>`,
   help: { say: 'Instead of following 8 paths separately, keep one number per circle of the trellis: the total chance of all paths that reach that circle. Each new circle only needs the two circles of the previous column.',
     formula: [[R`\alpha_1(j) = \pi_j b_j(o_1)`, ph('first column: start and show the first observation', 'first column: start panni first observation kaattu')], [R`\alpha_t(j) = \Big[\sum_i \alpha_{t-1}(i)a_{ij}\Big] b_j(o_t)`, ph('every later column', 'adutha ella columns')]],
     symbols: [[T(R`\alpha_t(j)`), ph('chance of the first t observations and being in j at time t', 'first t observations-um, time t-la j-la irukkuradhum serndha chance'), R`\alpha_2(R) = 0.0552`]],
     steps: [['First column:', R`\alpha_1(R) = 0.6 \times 0.1 = 0.06,\quad \alpha_1(S) = 0.4 \times 0.6 = 0.24`], ['Rainy on day 2 (shop):', R`\alpha_2(R) = (0.06 \times 0.7 + 0.24 \times 0.4) \times 0.4 = 0.138 \times 0.4 = 0.0552`], ['Sunny on day 2:', R`\alpha_2(S) = (0.06 \times 0.3 + 0.24 \times 0.6) \times 0.3 = 0.162 \times 0.3 = 0.0486`], ['Day 3 (clean):', R`\alpha_3(R) = 0.05808 \times 0.5 = 0.02904,\quad \alpha_3(S) = 0.04572 \times 0.1 = 0.004572`], ['Add the last column:', R`P(O\mid\lambda) = 0.02904 + 0.004572 = 0.033612`]],
     answer: 'P(O | λ) = 0.033612, the same as adding all 8 paths.',
     tg: { say: '8 paths-a thani thaniyaa follow panradhukku badhila, trellis-oda ovvoru circle-kkum oru number vechukkonga: andha circle-a reach panra ella paths-oda total chance. Pudhu circle-ku munnaadi column-oda rendu circles mattum podhum.',
       steps: ['First column:', 'Day 2 Rainy (shop):', 'Day 2 Sunny:', 'Day 3 (clean):', 'Kadaisi column-a add pannunga:'],
       answer: 'P(O | λ) = 0.033612, 8 paths-ayum add panna vandha adhe answer.' } },
   check: { q: 'The first observation is walk. What is α₁(Sunny)?', opts: ['0.06', '0.24', '0.6'], ans: 1,
     why: 'α₁(S) = π_S × b_S(walk) = 0.4 × 0.6 = 0.24.', hint: 'First column: start chance × emission of the first observation.',
     tg: { q: 'First observation walk. α₁(Sunny) enna?', why: 'α₁(S) = π_S × b_S(walk) = 0.4 × 0.6 = 0.24.', hint: 'First column: start chance × first observation emission.' } } },

  { k: 'Step 4 of the theory', t: 'Why the forward algorithm is correct: factorise the sum', b: `
    <p>Brute force adds ${T(R`N^T`)} products. But the products <b>share</b> their beginnings: every path that is in state ${T('i')} at time ${T(R`t-1`)} has the same factor for the days before. Take that common part out of the sum (the distributive law ${T(R`xa + xb = x(a+b)`)}), and the huge sum collapses into small sums, one column at a time.</p>
    <div class="fbox">${tex(R`\underbrace{\sum_{q_1}\sum_{q_2}\cdots\sum_{q_T}}_{N^T \text{ terms}} \pi_{q_1}b_{q_1}(o_1)\prod_{t\ge2}a_{q_{t-1}q_t}b_{q_t}(o_t) \;=\; \sum_{q_T} \underbrace{\Big[\sum_{q_{T-1}} \cdots \underbrace{\Big[\sum_{q_1}\pi_{q_1}b_{q_1}(o_1)\, a_{q_1q_2}\Big]}_{\alpha_1 \text{ used}} \cdots\Big]}_{\alpha_T(q_T)}`)}</div>
    <table class="t"><tr><th>Method</th><th>Work for N states, T steps</th><th>N = 2, T = 3</th><th>N = 5, T = 100</th></tr>
      <tr><td>Brute force</td><td>${T(R`\approx 2T\cdot N^T`)}</td><td>48</td><td>${T(R`\approx 1.6\times10^{72}`)}</td></tr>
      <tr><td>Forward</td><td>${T(R`\approx N^2 T`)}</td><td>12</td><td>2 500</td></tr></table>`,
   tb: `
    <p>Brute force ${T(R`N^T`)} products-a add pannum. Aana products-oda <b>aarambam share</b> aagudhu: time ${T(R`t-1`)}-la state ${T('i')}-la irukura ella paths-kkum munnaadi naatkal-oda factor ore maadhiri. Andha common part-a sum-ku veliya edunga (distributive law ${T(R`xa + xb = x(a+b)`)}); periya sum chinna chinna sums-aa, oru column oru column-aa surungidum.</p>
    <div class="fbox">${tex(R`\underbrace{\sum_{q_1}\sum_{q_2}\cdots\sum_{q_T}}_{N^T \text{ terms}} \pi_{q_1}b_{q_1}(o_1)\prod_{t\ge2}a_{q_{t-1}q_t}b_{q_t}(o_t) \;=\; \sum_{q_T} \underbrace{\Big[\sum_{q_{T-1}} \cdots \underbrace{\Big[\sum_{q_1}\pi_{q_1}b_{q_1}(o_1)\, a_{q_1q_2}\Big]}_{\alpha_1 \text{ used}} \cdots\Big]}_{\alpha_T(q_T)}`)}</div>
    <table class="t"><tr><th>Method</th><th>N states, T steps-ku work</th><th>N = 2, T = 3</th><th>N = 5, T = 100</th></tr>
      <tr><td>Brute force</td><td>${T(R`\approx 2T\cdot N^T`)}</td><td>48</td><td>${T(R`\approx 1.6\times10^{72}`)}</td></tr>
      <tr><td>Forward</td><td>${T(R`\approx N^2 T`)}</td><td>12</td><td>2 500</td></tr></table>`,
   derive: { title: 'Derive the forward recursion', steps: [
     ['Definition: the chance of the first t observations and ending in state j.', R`\alpha_t(j) = P(o_1,\ldots,o_t,\; q_t = j \mid \lambda)`],
     ['Base case t = 1: start in j and emit o₁.', R`\alpha_1(j) = P(q_1 = j)\,P(o_1\mid q_1 = j) = \pi_j\, b_j(o_1)`],
     ['Step t: the state at t − 1 is unknown, so add over every possible i (total probability):', R`\alpha_t(j) = \sum_{i} P(o_1,\ldots,o_{t-1},\, q_{t-1}=i,\; q_t = j,\; o_t)`],
     ['Chain rule, then the two assumptions: the move depends only on i, the observation only on j.', R`= \sum_i \underbrace{P(o_1..o_{t-1}, q_{t-1}=i)}_{\alpha_{t-1}(i)}\;\underbrace{P(q_t=j\mid q_{t-1}=i)}_{a_{ij}}\;\underbrace{P(o_t\mid q_t=j)}_{b_j(o_t)}`],
     ['b_j(o_t) does not depend on i, so it comes out of the sum (this is the factorisation):', R`\alpha_t(j) = \Big[\sum_i \alpha_{t-1}(i)\,a_{ij}\Big]\, b_j(o_t)`],
     ['At the end, add over the last state:', R`P(O\mid\lambda) = \sum_j P(O,\, q_T = j) = \sum_j \alpha_T(j)`],
     ['Cost: each of the N circles of a column adds N products → N² per column, T columns:', R`N + N^2(T-1) \approx N^2 T \quad\text{instead of}\quad 2T\cdot N^T`],
   ] },
   help: { say: 'Many paths pass through the same circle of the trellis. Instead of computing their shared beginning again and again, compute it once (that is α) and reuse it. This is called dynamic programming.',
     words: [['Distributive law', ph('x·a + x·b = x·(a + b): a common factor comes out of a sum', 'x·a + x·b = x·(a + b): common factor sum-ku veliya varum')], ['Dynamic programming', ph('solve a big problem by storing and reusing answers of small sub-problems', 'chinna sub-problems answers-a store panni reuse panni periya problem-a solve pannradhu')], ['Total probability', ph('P(A) = Σ_i P(A, B = i): add over all values of an unknown', 'P(A) = Σ_i P(A, B = i): theriyaadha onnoda ella values mela add')]],
     formula: [[R`\alpha_t(j) = \Big[\sum_i \alpha_{t-1}(i)\,a_{ij}\Big]\, b_j(o_t)`, ph('the forward recursion', 'forward recursion')]],
     symbols: [[T(R`\alpha_{t-1}(i)`), ph('all paths that end in i at time t − 1, already added', 'time t − 1-la i-la mudiyura ella paths, already add aanadhu'), R`\alpha_1(S) = 0.24`], [T(R`a_{ij}`), ph('move from i to j', 'i-la irundhu j-ku move'), R`a_{SR} = 0.4`], [T(R`b_j(o_t)`), ph('j produces today\'s observation', 'j inniki observation-a produce pannudhu'), R`b_R(\text{shop}) = 0.4`]],
     steps: [['Paths reaching (day 2, Rainy) from R: R R. From S: S R. Their beginnings are α₁(R) and α₁(S).', R`\alpha_1(R) = 0.06,\ \ \alpha_1(S) = 0.24`], ['Brute force writes b_R(shop) twice:', R`0.06 \cdot 0.7 \cdot 0.4 + 0.24 \cdot 0.4 \cdot 0.4`], ['Factor it out once:', R`(0.06 \cdot 0.7 + 0.24 \cdot 0.4) \cdot 0.4 = 0.0552`], ['Work for N = 2, T = 3, forward against brute force:', R`N^2T = 4 \times 3 = 12 \quad\text{vs}\quad 2T\cdot N^T = 6 \times 8 = 48`]],
     answer: 'The forward algorithm is exactly the brute-force sum, rearranged with the distributive law, so it gives the same answer in N²T work.',
     tg: { say: 'Niraiya paths trellis-oda ore circle vazhiya pogudhu. Avangaloda common aarambatha thirumba thirumba kandupidikkaama, oru dhadava kandupidichu (adhu dhaan α) reuse pannunga. Idhukku dynamic programming nu peru.',
       steps: ['(Day 2, Rainy)-a reach panra paths: R-la irundhu R R, S-la irundhu S R. Avanga aarambam α₁(R), α₁(S).', 'Brute force b_R(shop)-a rendu dhadava ezhudhum:', 'Oru dhadava veliya edunga:', 'N = 2, T = 3-ku work, forward vs brute force:'],
       answer: 'Forward algorithm = brute-force sum-e dhaan, distributive law vechu rearrange pannadhu; so adhe answer N²T work-la.' } },
   check: { q: 'How does the work of the forward algorithm grow with the number of observations T?', opts: [['Like N^T (exponential)', 'N^T maadhiri (exponential)'], ['Like N²T (linear in T)', 'N²T maadhiri (T-la linear)'], ['It does not depend on T', 'T-a depend pannaadhu']], ans: 1,
     why: 'Each column costs about N² operations and there are T columns: N²T, linear in T.', hint: 'How many circles per column, and how many arrows go into each circle?',
     tg: { q: 'Observations T adhigam aaga aaga forward algorithm work epdi valarum?', why: 'Ovvoru column-um sumaar N² operations, T columns: N²T, T-la linear.', hint: 'Oru column-la evlo circles, ovvoru circle-kkulla evlo arrows?' } } },

  { k: 'Worked example', t: 'Forward table for walk, shop, clean', b: `
    <table class="t"><tr><th>t</th><th>o<sub>t</sub></th><th>α<sub>t</sub>(Rainy)</th><th>α<sub>t</sub>(Sunny)</th></tr>
      <tr><td>1</td><td>walk</td><td>0.6 × 0.1 = <b>0.06</b></td><td>0.4 × 0.6 = <b>0.24</b></td></tr>
      <tr><td>2</td><td>shop</td><td>(0.06 × 0.7 + 0.24 × 0.4) × 0.4 = 0.138 × 0.4 = <b>0.0552</b></td><td>(0.06 × 0.3 + 0.24 × 0.6) × 0.3 = 0.162 × 0.3 = <b>0.0486</b></td></tr>
      <tr><td>3</td><td>clean</td><td>(0.0552 × 0.7 + 0.0486 × 0.4) × 0.5 = 0.05808 × 0.5 = <b>0.02904</b></td><td>(0.0552 × 0.3 + 0.0486 × 0.6) × 0.1 = 0.04572 × 0.1 = <b>0.004572</b></td></tr></table>
    <div class="fbox">${tex(R`P(\text{walk, shop, clean}\mid\lambda) = \alpha_3(R) + \alpha_3(S) = 0.02904 + 0.004572 = 0.033612`)}</div>
    <div class="remember"><b>Check:</b> the same 0.033612 as the 8-path brute force. <b>Exam tip:</b> write the bracket (the Σ) first, then multiply by the emission; keep all digits, these numbers get small fast.</div>`,
   tb: `
    <table class="t"><tr><th>t</th><th>o<sub>t</sub></th><th>α<sub>t</sub>(Rainy)</th><th>α<sub>t</sub>(Sunny)</th></tr>
      <tr><td>1</td><td>walk</td><td>0.6 × 0.1 = <b>0.06</b></td><td>0.4 × 0.6 = <b>0.24</b></td></tr>
      <tr><td>2</td><td>shop</td><td>(0.06 × 0.7 + 0.24 × 0.4) × 0.4 = 0.138 × 0.4 = <b>0.0552</b></td><td>(0.06 × 0.3 + 0.24 × 0.6) × 0.3 = 0.162 × 0.3 = <b>0.0486</b></td></tr>
      <tr><td>3</td><td>clean</td><td>(0.0552 × 0.7 + 0.0486 × 0.4) × 0.5 = 0.05808 × 0.5 = <b>0.02904</b></td><td>(0.0552 × 0.3 + 0.0486 × 0.6) × 0.1 = 0.04572 × 0.1 = <b>0.004572</b></td></tr></table>
    <div class="fbox">${tex(R`P(\text{walk, shop, clean}\mid\lambda) = \alpha_3(R) + \alpha_3(S) = 0.02904 + 0.004572 = 0.033612`)}</div>
    <div class="remember"><b>Check:</b> 8-path brute force-la vandha adhe 0.033612. <b>Exam tip:</b> modhalla bracket (Σ) ezhudhi, appuram emission-aal multiply pannunga; ella digits-um vechukkonga, indha numbers seekiram chinnadhaagum.</div>`,
   help: { say: 'Fill the table column by column. Each cell: (left-column values × the arrows into this state, added) × the emission of today\'s observation.',
     formula: [[R`\alpha_t(j) = \Big[\alpha_{t-1}(R)\,a_{Rj} + \alpha_{t-1}(S)\,a_{Sj}\Big]\, b_j(o_t)`, ph('the recursion written for two states', 'rendu states-ku ezhudhuna recursion')]],
     symbols: [[T(R`\alpha_3(R)`), ph('chance of walk, shop, clean AND Rainy on day 3', 'walk, shop, clean-um day 3 Rainy-um serndha chance'), '0.02904'], [T(R`\alpha_3(S)`), ph('chance of walk, shop, clean AND Sunny on day 3', 'walk, shop, clean-um day 3 Sunny-um serndha chance'), '0.004572']],
     steps: [['t = 1:', R`\alpha_1 = (0.6 \times 0.1,\ 0.4 \times 0.6) = (0.06,\ 0.24)`], ['t = 2, Rainy:', R`(0.042 + 0.096) \times 0.4 = 0.0552`], ['t = 2, Sunny:', R`(0.018 + 0.144) \times 0.3 = 0.0486`], ['t = 3, Rainy:', R`(0.03864 + 0.01944) \times 0.5 = 0.02904`], ['t = 3, Sunny:', R`(0.01656 + 0.02916) \times 0.1 = 0.004572`], ['Sum the last column:', R`0.02904 + 0.004572 = 0.033612`]],
     answer: 'P(O | λ) = 0.033612.',
     tg: { say: 'Table-a column by column fill pannunga. Ovvoru cell: (left column values × indha state-ku varra arrows, add) × inniki observation-oda emission.',
       steps: ['t = 1:', 't = 2, Rainy:', 't = 2, Sunny:', 't = 3, Rainy:', 't = 3, Sunny:', 'Kadaisi column-a add:'],
       answer: 'P(O | λ) = 0.033612.' } } },

  { k: 'New word + see it', t: 'Viterbi: the single best hidden path', b: `
    ${wordBox('Viterbi variable δ<sub>t</sub>(j) and back-pointer ψ<sub>t</sub>(j)', 'δ is the chance of the <b>best single path</b> that sees the first t observations and ends in state j. ψ remembers <b>which state it came from</b>, so we can walk back at the end.', `${T(R`\delta_t(j) = \max_i \delta_{t-1}(i)\,a_{ij}\; b_j(o_t)`)}, ${T(R`\psi_t(j) = \arg\max_i \delta_{t-1}(i)\,a_{ij}`)}: forward with Σ replaced by max.`, 'Decoding in speech recognition (best word sequence), POS tagging (best tag for each word), gene finding (best region labels). Also used in mobile phone and satellite error-correcting codes.',
      { plain: 'δ = first t observations-a paathu state j-la mudiyura <b>best ore path</b>-oda chance. ψ = adhu <b>endha state-la irundhu vandhuchu</b> nu nyaabagam; kadaisiya pinnaadi nadandhu poga udhavum.', ml: 'Speech recognition-la decoding (best word sequence), POS tagging (ovvoru word-ukkum best tag), gene finding (best region labels). Mobile phone, satellite error-correcting codes-layum use aagudhu.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b>. Orange arrows are the candidates; the <b style="color:var(--acc)">green</b> arrow is the winner (the back-pointer). At the end the <b style="color:var(--red)">red</b> path is found by walking the green arrows backwards.', '<b>Play</b> press pannunga. Orange arrows = candidates; <b style="color:var(--acc)">green</b> arrow = jeyichadhu (back-pointer). Kadaisiya green arrows-a pinnaadi follow panni <b style="color:var(--red)">red</b> path kandupidikkrom.')}</p>
    <div class="anim" data-anim="viterbi"></div>`,
   help: { say: 'Forward adds the arrows that enter a circle; Viterbi keeps only the strongest arrow and writes down where it came from. At the last column take the biggest circle, then follow the stored arrows back to day 1.',
     formula: [[R`\delta_1(j) = \pi_j b_j(o_1),\quad \delta_t(j) = \max_i\big[\delta_{t-1}(i)\,a_{ij}\big]\, b_j(o_t)`, ph('best-path probabilities', 'best-path probabilities')], [R`q_T^* = \arg\max_j \delta_T(j),\quad q_t^* = \psi_{t+1}(q_{t+1}^*)`, ph('termination and backtracking', 'termination, backtracking')]],
     symbols: [[T(R`\delta_t(j)`), ph('chance of the best path ending in j at time t', 'time t-la j-la mudiyura best path chance'), R`\delta_2(R) = 0.0384`], [T(R`\psi_t(j)`), ph('the previous state on that best path', 'andha best path-la munnaadi state'), R`\psi_2(R) = S`]],
     steps: [['δ₁ is the same as α₁:', R`\delta_1 = (0.06,\ 0.24)`], ['δ₂(R): candidates 0.06 × 0.7 = 0.042 and 0.24 × 0.4 = 0.096; max from S.', R`\delta_2(R) = 0.096 \times 0.4 = 0.0384,\ \psi_2(R) = S`], ['δ₂(S): candidates 0.018 and 0.144; max from S.', R`\delta_2(S) = 0.144 \times 0.3 = 0.0432,\ \psi_2(S) = S`], ['δ₃(R): candidates 0.02688 (from R) and 0.01728 (from S).', R`\delta_3(R) = 0.02688 \times 0.5 = 0.01344,\ \psi_3(R) = R`], ['δ₃(S): candidates 0.01152 and 0.02592.', R`\delta_3(S) = 0.02592 \times 0.1 = 0.002592,\ \psi_3(S) = S`], ['End in R (0.01344 > 0.002592); back: ψ₃(R) = R, ψ₂(R) = S.', R`Q^* = (S, R, R)`]],
     answer: 'Best path Sunny, Rainy, Rainy with probability 0.01344.',
     tg: { say: 'Forward circle-kulla varra arrows-a add pannum; Viterbi strong-aana arrow-a mattum vechu, adhu enga irundhu vandhuchu nu ezhudhi vekkum. Kadaisi column-la periya circle-a eduthu, store panna arrows-a day 1 varaikkum pinnaadi follow pannunga.',
       steps: ['δ₁ = α₁ dhaan:', 'δ₂(R): candidates 0.06 × 0.7 = 0.042, 0.24 × 0.4 = 0.096; max S-la irundhu.', 'δ₂(S): candidates 0.018, 0.144; max S-la irundhu.', 'δ₃(R): candidates 0.02688 (R-la irundhu), 0.01728 (S-la irundhu).', 'δ₃(S): candidates 0.01152, 0.02592.', 'R-la mudiyudhu (0.01344 > 0.002592); pinnaadi: ψ₃(R) = R, ψ₂(R) = S.'],
       answer: 'Best path Sunny, Rainy, Rainy, probability 0.01344.' } },
   check: { q: 'Viterbi is the forward algorithm with one change. Which?', opts: [['Σ (sum) is replaced by max', 'Σ (sum)-ku badhila max'], ['× is replaced by +', '×-ku badhila +'], ['A is replaced by B', 'A-ku badhila B']], ans: 0,
     why: 'Forward adds all incoming paths; Viterbi keeps only the best one (max), and stores the argmax as a back-pointer.', hint: 'One algorithm wants the total of all paths, the other the single best path.',
     tg: { q: 'Viterbi = forward algorithm + oru maatram. Edhu?', why: 'Forward ella incoming paths-ayum add pannum; Viterbi best-a mattum (max) vechukkum, argmax-a back-pointer-aa store pannum.', hint: 'Onnu ella paths total venum, innonnu ore best path venum.' } } },

  { k: 'Worked example', t: 'Viterbi table with back-pointers, and backtracking', b: `
    <table class="t"><tr><th>t</th><th>o<sub>t</sub></th><th>δ<sub>t</sub>(Rainy)</th><th>ψ</th><th>δ<sub>t</sub>(Sunny)</th><th>ψ</th></tr>
      <tr><td>1</td><td>walk</td><td>0.6 × 0.1 = <b>0.06</b></td><td>—</td><td>0.4 × 0.6 = <b>0.24</b></td><td>—</td></tr>
      <tr><td>2</td><td>shop</td><td>max(0.042, <b>0.096</b>) × 0.4 = <b>0.0384</b></td><td>S</td><td>max(0.018, <b>0.144</b>) × 0.3 = <b>0.0432</b></td><td>S</td></tr>
      <tr><td>3</td><td>clean</td><td>max(<b>0.02688</b>, 0.01728) × 0.5 = <b>0.01344</b></td><td>R</td><td>max(0.01152, <b>0.02592</b>) × 0.1 = <b>0.002592</b></td><td>S</td></tr></table>
    <div class="fbox">${tex(R`P^* = \max(0.01344,\ 0.002592) = 0.01344 \Rightarrow q_3^* = R,\quad q_2^* = \psi_3(R) = R,\quad q_1^* = \psi_2(R) = S`)}</div>
    <p class="big">${L2s('Most likely weather: <b>☀ Sunny → ☔ Rainy → ☔ Rainy</b>. It is the largest row of the brute-force table, and it carries 0.01344 ÷ 0.033612 = <b>40%</b> of P(O).', 'Romba likely weather: <b>☀ Sunny → ☔ Rainy → ☔ Rainy</b>. Brute-force table-la periya row idhu dhaan; P(O)-la 0.01344 ÷ 0.033612 = <b>40%</b>.')}</p>
    <div class="remember">${L2s('<b>Viterbi ≠ "best state each day".</b> Picking the most likely state separately each day (posterior decoding, using α·β) can give a path that is impossible or less likely as a whole. Here both give S, R, R (day-wise chances of Sunny: 0.768, 0.376, 0.136).', '<b>Viterbi ≠ "ovvoru naalum best state".</b> Ovvoru naalum thaniyaa best state edukkuradhu (posterior decoding, α·β vechu) mottha path-aa paatha mudiyaadha illa kammi likely path kudukkalaam. Inga rendum S, R, R (naal vaari Sunny chances: 0.768, 0.376, 0.136).')}</div>`,
   help: { say: 'Write each cell as max(two candidates) × emission, and write the winner\'s state in the ψ column. At the end start from the biggest δ in the last row and read the ψ column upwards.',
     formula: [[R`\delta_t(j) = \max\big(\delta_{t-1}(R)\,a_{Rj},\ \delta_{t-1}(S)\,a_{Sj}\big)\, b_j(o_t)`, ph('Viterbi for two states', 'rendu states-ku Viterbi')]],
     symbols: [[T(R`P^*`), ph('probability of the best path', 'best path-oda probability'), '0.01344'], [T(R`q_t^*`), ph('state of the best path on day t', 'naal t-la best path state'), 'S, R, R']],
     steps: [['Row 1 = first column of forward:', R`\delta_1 = (0.06, 0.24)`], ['Row 2: both winners come from Sunny.', R`\delta_2 = (0.0384, 0.0432),\ \psi_2 = (S, S)`], ['Row 3: Rainy wins from Rainy, Sunny from Sunny.', R`\delta_3 = (0.01344, 0.002592),\ \psi_3 = (R, S)`], ['Termination:', R`q_3^* = R`], ['Backtrack:', R`q_2^* = \psi_3(R) = R,\ \ q_1^* = \psi_2(R) = S`]],
     answer: 'Q* = (Sunny, Rainy, Rainy), P* = 0.01344.',
     tg: { say: 'Ovvoru cell-um max(rendu candidates) × emission nu ezhudhi, jeyicha state-a ψ column-la ezhudhunga. Kadaisiya last row-la periya δ-la irundhu start panni ψ column-a mela nokki padinga.',
       steps: ['Row 1 = forward-oda first column:', 'Row 2: rendu winners-um Sunny-la irundhu.', 'Row 3: Rainy Rainy-la irundhu, Sunny Sunny-la irundhu jeyikkudhu.', 'Termination:', 'Backtrack:'],
       answer: 'Q* = (Sunny, Rainy, Rainy), P* = 0.01344.' } },
   check: { q: 'δ₃(Rainy) = 0.01344 and δ₃(Sunny) = 0.002592. What is the LAST state of the best path?', opts: ['Rainy', 'Sunny', ['Cannot tell without ψ', 'ψ illaama sollave mudiyaadhu']], ans: 0,
     why: 'Termination: the best path ends in the state with the largest δ_T, here Rainy. ψ is needed only for the earlier days.', hint: 'Compare the two numbers in the last row.',
     tg: { q: 'δ₃(Rainy) = 0.01344, δ₃(Sunny) = 0.002592. Best path-oda KADAISI state enna?', why: 'Termination: best path periya δ_T irukura state-la mudiyum, inga Rainy. Munnaadi naatkalukku mattum ψ venum.', hint: 'Last row-la rendu numbers-a compare pannunga.' } } },

  { k: 'Problem 3', t: 'Learning λ: counting when states are known, Baum–Welch when they are hidden', b: `
    <p><b>Case 1: the states are labelled</b> (Meena wrote the weather in her diary). Just count and divide by the row total:</p>
    <table class="t mini"><tr><th>Diary (3 sequences)</th></tr><tr><td>R:clean R:clean R:shop S:walk S:walk</td></tr><tr><td>S:walk S:shop R:clean R:walk R:shop</td></tr><tr><td>R:shop S:walk S:clean R:clean</td></tr></table>
    <table class="t"><tr><th>Estimate</th><th>Counts</th><th>Result</th></tr>
      <tr><td>π</td><td>starts: R 2, S 1</td><td>(0.667, 0.333)</td></tr>
      <tr><td>A, row Rainy</td><td>R→R 4, R→S 2 (6 moves out of R)</td><td>(0.667, 0.333)</td></tr>
      <tr><td>A, row Sunny</td><td>S→R 2, S→S 3 (5 moves out of S)</td><td>(0.4, 0.6)</td></tr>
      <tr><td>B, row Rainy</td><td>8 Rainy days: walk 1, shop 3, clean 4</td><td>(0.125, 0.375, 0.5)</td></tr>
      <tr><td>B, row Sunny</td><td>6 Sunny days: walk 4, shop 1, clean 1</td><td>(0.667, 0.167, 0.167)</td></tr></table>
    <p><b>Case 2: the states are hidden</b> → <b>Baum–Welch</b> (the EM algorithm for HMMs). Same counting, but with <b>expected</b> counts:</p>
    <ol class="pts"><li><b>Start</b> with a guess of λ.</li>
      <li><b>E-step:</b> run forward (α) and backward (β); get ${T(R`\gamma_t(i) = \frac{\alpha_t(i)\beta_t(i)}{P(O\mid\lambda)}`)} (chance of state i at t) and ${T(R`\xi_t(i,j) = \frac{\alpha_t(i)\,a_{ij}\,b_j(o_{t+1})\,\beta_{t+1}(j)}{P(O\mid\lambda)}`)} (chance of the move i → j at t).</li>
      <li><b>M-step:</b> ${T(R`\hat a_{ij} = \frac{\sum_t \xi_t(i,j)}{\sum_t \gamma_t(i)},\ \ \hat b_j(k) = \frac{\sum_{t: o_t = k}\gamma_t(j)}{\sum_t \gamma_t(j)},\ \ \hat\pi_i = \gamma_1(i)`)}</li>
      <li><b>Repeat</b> until P(O | λ) stops increasing. It never decreases, but may stop at a <b>local</b> maximum.</li></ol>`,
   tb: `
    <p><b>Case 1: states label pannirukku</b> (Meena diary-la weather-um ezhudhirukkaanga). Count panni row total-aal divide pannunga, avlo dhaan:</p>
    <table class="t mini"><tr><th>Diary (3 sequences)</th></tr><tr><td>R:clean R:clean R:shop S:walk S:walk</td></tr><tr><td>S:walk S:shop R:clean R:walk R:shop</td></tr><tr><td>R:shop S:walk S:clean R:clean</td></tr></table>
    <table class="t"><tr><th>Estimate</th><th>Counts</th><th>Result</th></tr>
      <tr><td>π</td><td>starts: R 2, S 1</td><td>(0.667, 0.333)</td></tr>
      <tr><td>A, row Rainy</td><td>R→R 4, R→S 2 (R-la irundhu 6 moves)</td><td>(0.667, 0.333)</td></tr>
      <tr><td>A, row Sunny</td><td>S→R 2, S→S 3 (S-la irundhu 5 moves)</td><td>(0.4, 0.6)</td></tr>
      <tr><td>B, row Rainy</td><td>8 Rainy naatkal: walk 1, shop 3, clean 4</td><td>(0.125, 0.375, 0.5)</td></tr>
      <tr><td>B, row Sunny</td><td>6 Sunny naatkal: walk 4, shop 1, clean 1</td><td>(0.667, 0.167, 0.167)</td></tr></table>
    <p><b>Case 2: states hidden</b> → <b>Baum–Welch</b> (HMM-ku EM algorithm). Adhe counting, aana <b>expected</b> counts-oda:</p>
    <ol class="pts"><li>λ-ku oru guess-oda <b>start</b> pannunga.</li>
      <li><b>E-step:</b> forward (α), backward (β) run panni ${T(R`\gamma_t(i) = \frac{\alpha_t(i)\beta_t(i)}{P(O\mid\lambda)}`)} (t-la state i chance), ${T(R`\xi_t(i,j) = \frac{\alpha_t(i)\,a_{ij}\,b_j(o_{t+1})\,\beta_{t+1}(j)}{P(O\mid\lambda)}`)} (t-la i → j move chance) kandupidinga.</li>
      <li><b>M-step:</b> ${T(R`\hat a_{ij} = \frac{\sum_t \xi_t(i,j)}{\sum_t \gamma_t(i)},\ \ \hat b_j(k) = \frac{\sum_{t: o_t = k}\gamma_t(j)}{\sum_t \gamma_t(j)},\ \ \hat\pi_i = \gamma_1(i)`)}</li>
      <li>P(O | λ) yeraama nikkura varaikkum <b>repeat</b>. Adhu eppovum korayaadhu, aana <b>local</b> maximum-la nikkalaam.</li></ol>`,
   derive: { title: 'Why is "count and divide" the best (maximum-likelihood) estimate?', steps: [
     ['With the states known, the log-likelihood of the transitions out of state i uses the counts n_ij = n(i → j):', R`\log L = \sum_j n_{ij}\log a_{ij}`],
     ['Maximise it subject to Σ_j a_ij = 1. Add a Lagrange multiplier μ:', R`\mathcal{L} = \sum_j n_{ij}\log a_{ij} - \mu\Big(\sum_j a_{ij} - 1\Big)`],
     ['Set the derivative with respect to a_ij to zero:', R`\frac{n_{ij}}{a_{ij}} - \mu = 0 \;\Rightarrow\; a_{ij} = \frac{n_{ij}}{\mu}`],
     ['The constraint fixes μ:', R`\sum_j \frac{n_{ij}}{\mu} = 1 \;\Rightarrow\; \mu = \sum_k n_{ik}`],
     ['So the best estimate is the share of moves out of i that went to j (the same argument gives B and π):', R`\hat a_{ij} = \frac{n_{ij}}{\sum_k n_{ik}},\qquad \hat a_{RR} = \frac{4}{4+2} = 0.667`],
     ['Baum–Welch replaces the unknown counts by their expected values under the current λ, then repeats:', R`n_{ij} \to \sum_t \xi_t(i,j),\qquad n(j) \to \sum_t \gamma_t(j)`],
   ] },
   help: { say: 'If we know the hidden states, learning is just counting: how often did Rainy go to Rainy, how often did a Rainy day give clean. If we do not know them, Baum–Welch guesses, computes how likely each state was (γ) and each move was (ξ), and counts with those soft numbers.',
     words: [['Maximum likelihood', ph('choose the model that makes the data most probable', 'data-va romba probable aakkura model-a choose pannradhu')], ['EM algorithm', ph('Expectation–Maximisation: guess the hidden part, re-estimate, repeat', 'Expectation–Maximisation: hidden part-a guess, re-estimate, repeat')], ['Backward variable β', ph('chance of the future observations given the state now', 'ippo irukura state theriyum-na future observations chance')], ['Local maximum', ph('a hill top that may not be the highest hill', 'highest-aa illaama irukkalaam-aana oru malai uchi')]],
     formula: [[R`\hat a_{ij} = \frac{n(i\to j)}{n(i\to\cdot)},\quad \hat b_j(k) = \frac{n(j,k)}{n(j)}`, ph('learning by counting', 'counting vechu learning')], [R`\beta_T(i) = 1,\quad \beta_t(i) = \sum_j a_{ij}\,b_j(o_{t+1})\,\beta_{t+1}(j)`, ph('the backward recursion used by Baum–Welch', 'Baum–Welch use panra backward recursion')]],
     symbols: [[T(R`n(i\to j)`), ph('how many times state i was followed by state j', 'state i-ku appuram state j evlo dhadava vandhuchu'), R`n(R\to R) = 4`], [T(R`\gamma_t(i)`), ph('chance that the state at time t was i, given all observations', 'ella observations-um theriyum bodhu time t-la state i-aa irundha chance'), R`\gamma_1 = (0.232, 0.768)`]],
     steps: [['π: 3 sequences, 2 start with R.', R`\hat\pi = (\tfrac23, \tfrac13) = (0.667, 0.333)`], ['Moves out of R: R→R 4, R→S 2 (total 6, not the 8 Rainy days: the last day of a sequence has no next day).', R`\hat a_{RR} = \tfrac46 = 0.667,\ \hat a_{RS} = \tfrac26 = 0.333`], ['Moves out of S: S→R 2, S→S 3.', R`\hat a_{SR} = \tfrac25 = 0.4,\ \hat a_{SS} = \tfrac35 = 0.6`], ['Rainy days: 8 (walk 1, shop 3, clean 4).', R`\hat b_R = (0.125,\ 0.375,\ 0.5)`], ['Sunny days: 6 (walk 4, shop 1, clean 1).', R`\hat b_S = (0.667,\ 0.167,\ 0.167)`], ['Baum–Welch check on our model: backward gives β₁ = (0.1298, 0.1076) and', R`\sum_j \alpha_1(j)\beta_1(j) = 0.06(0.1298) + 0.24(0.1076) = 0.033612 = P(O\mid\lambda)`]],
     answer: 'Counting gives π = (0.667, 0.333), A = [[0.667, 0.333], [0.4, 0.6]], B = [[0.125, 0.375, 0.5], [0.667, 0.167, 0.167]].',
     tg: { say: 'Hidden states theriyum-na learning = counting dhaan: Rainy-ku appuram Rainy evlo dhadava, Rainy naal clean evlo dhadava. Theriyaadhu-na Baum–Welch guess panni, ovvoru state (γ), ovvoru move (ξ) evlo likely nu kandupidichu, andha soft numbers vechu count pannum.',
       steps: ['π: 3 sequences, 2 R-la start.', 'R-la irundhu moves: R→R 4, R→S 2 (total 6, 8 Rainy naatkal illa: sequence-oda kadaisi naal-ku adutha naal illa).', 'S-la irundhu moves: S→R 2, S→S 3.', 'Rainy naatkal: 8 (walk 1, shop 3, clean 4).', 'Sunny naatkal: 6 (walk 4, shop 1, clean 1).', 'Namma model-la Baum–Welch check: backward β₁ = (0.1298, 0.1076) kudukkum, appuram'],
       answer: 'Counting: π = (0.667, 0.333), A = [[0.667, 0.333], [0.4, 0.6]], B = [[0.125, 0.375, 0.5], [0.667, 0.167, 0.167]].' } },
   check: { q: 'Out of Rainy, the diary shows R→R 4 times and R→S 2 times. What is â_RR?', opts: ['0.4', '0.5', '0.667'], ans: 2,
     why: 'â_RR = n(R→R) ÷ all moves out of R = 4 ÷ (4 + 2) = 0.667.', hint: 'Divide by the total of the Rainy row of the count table.',
     tg: { q: 'Rainy-la irundhu diary-la R→R 4 dhadava, R→S 2 dhadava. â_RR enna?', why: 'â_RR = n(R→R) ÷ R-la irundhu ella moves = 4 ÷ (4 + 2) = 0.667.', hint: 'Count table-oda Rainy row total-aal divide pannunga.' } } },

  { k: 'Uses and limits', t: 'Where HMMs are used, their assumptions and their limits', b: `
    <table class="t"><tr><th>Application</th><th>Hidden states</th><th>Observations</th><th>Main problem used</th></tr>
      <tr><td>🎙 Speech recognition</td><td>phonemes / words</td><td>short sound frames (features)</td><td>evaluation + decoding</td></tr>
      <tr><td>📝 POS tagging</td><td>tags (noun, verb, …)</td><td>the words of a sentence</td><td>decoding (Viterbi)</td></tr>
      <tr><td>🧬 Gene finding</td><td>gene / non-gene, exon / intron</td><td>DNA letters A, C, G, T</td><td>decoding</td></tr>
      <tr><td>☔ Weather, 📈 market regimes</td><td>weather type, bull / bear market</td><td>activities, daily returns</td><td>decoding + learning</td></tr>
      <tr><td>⌚ Activity recognition</td><td>walking, sitting, running</td><td>phone accelerometer readings</td><td>decoding</td></tr></table>
    <div class="story2"><div class="sq good"><b>Assumptions</b><ul class="pts"><li>First-order Markov: the next state depends only on the current state.</li><li>Output independence: an observation depends only on its own state.</li><li>Stationary: A and B do not change with time.</li><li>A fixed, known number of states N.</li></ul></div>
      <div class="sq bad"><b>Limits</b><ul class="pts"><li>Only one step of memory: long-range context (grammar, meaning) is lost → RNN / LSTM / transformers later.</li><li>Baum–Welch finds a <b>local</b> maximum and needs a good start.</li><li>Tiny numbers: α for long sequences <b>underflows</b> to 0 → use log probabilities or scale each column.</li><li>Zero counts give zero probabilities → add-one (Laplace) smoothing.</li></ul></div></div>`,
   tb: `
    <table class="t"><tr><th>Application</th><th>Hidden states</th><th>Observations</th><th>Main-aa use aagura problem</th></tr>
      <tr><td>🎙 Speech recognition</td><td>phonemes / words</td><td>chinna sound frames (features)</td><td>evaluation + decoding</td></tr>
      <tr><td>📝 POS tagging</td><td>tags (noun, verb, …)</td><td>sentence-la irukura words</td><td>decoding (Viterbi)</td></tr>
      <tr><td>🧬 Gene finding</td><td>gene / non-gene, exon / intron</td><td>DNA letters A, C, G, T</td><td>decoding</td></tr>
      <tr><td>☔ Weather, 📈 market regimes</td><td>weather type, bull / bear market</td><td>activities, daily returns</td><td>decoding + learning</td></tr>
      <tr><td>⌚ Activity recognition</td><td>walking, sitting, running</td><td>phone accelerometer readings</td><td>decoding</td></tr></table>
    <div class="story2"><div class="sq good"><b>Assumptions</b><ul class="pts"><li>First-order Markov: adutha state ippo irukura state-a mattum depend pannum.</li><li>Output independence: observation adhoda state-a mattum depend pannum.</li><li>Stationary: A, B time-oda maaraadhu.</li><li>States ennikkai N fixed, theriyum.</li></ul></div>
      <div class="sq bad"><b>Limits</b><ul class="pts"><li>Ore oru step memory: long-range context (grammar, artham) poyidum → appuram RNN / LSTM / transformers.</li><li>Baum–Welch <b>local</b> maximum dhaan kandupidikkum, nalla start venum.</li><li>Romba chinna numbers: neela sequences-ku α 0-ku <b>underflow</b> aagum → log probabilities illa ovvoru column-ayum scale pannunga.</li><li>Zero counts → zero probabilities → add-one (Laplace) smoothing.</li></ul></div></div>`,
   help: { say: 'HMMs work whenever a hidden label changes over time and leaves a noisy trace. Their weakness is the short memory and the very small numbers they produce on long sequences.',
     words: [['Underflow', ph('a number so small the computer stores it as 0', 'computer 0-nu store pannura alavukku romba chinna number')], ['Log probability', ph('log P instead of P: products become sums and stay in a safe range', 'P-ku badhila log P: products sums aagum, safe range-la irukkum')], ['Laplace smoothing', ph('add 1 to every count so no probability is exactly 0', 'ovvoru count-kkum 1 add, so endha probability-um sariyaa 0 aagaadhu')]],
     steps: [['Each day multiplies α by numbers below 1. After 100 days with factors near 0.3:', R`0.3^{100} \approx 5.2\times10^{-53}`], ['After 1000 days the value is below the smallest double (about 10⁻³⁰⁸):', R`0.3^{1000} \approx 10^{-523} \to 0`], ['With logs the product is a sum and stays small in size:', R`\log_{10} 0.3^{1000} = 1000 \times (-0.523) = -523`], ['Viterbi in logs: products become sums, max stays max.', R`\log\delta_t(j) = \max_i[\log\delta_{t-1}(i) + \log a_{ij}] + \log b_j(o_t)`]],
     answer: 'Use log probabilities (Viterbi) or scaling (forward) for long sequences; smooth zero counts.',
     tg: { say: 'Oru hidden label time-oda maari, noisy trace vittuttu pogum ella idathulayum HMM work aagum. Avanga weakness: chinna memory, neela sequences-la romba chinna numbers.',
       steps: ['Ovvoru naalum α-va 1-ku keezha irukura numbers-aal multiply pannrom. 0.3 maadhiri factors-oda 100 naal kazhichu:', '1000 naal kazhichu value smallest double-a vida (sumaar 10⁻³⁰⁸) chinnadhu:', 'Logs-la product sum aagum, size-la chinnadhaave irukkum:', 'Logs-la Viterbi: products sums aagum, max max-aave irukkum.'],
       answer: 'Neela sequences-ku log probabilities (Viterbi) illa scaling (forward); zero counts-a smooth pannunga.' } },
   check: { q: 'On a sequence of 2000 observations your forward values all become 0.0. What is the fix?', opts: [['Use more states', 'Innum states use pannunga'], ['Work with log probabilities or scale each column', 'Log probabilities illa ovvoru column-ayum scale pannunga'], ['Use brute force instead', 'Brute force use pannunga']], ans: 1,
     why: 'The true values are tiny but not 0; the computer underflows. Logs (or rescaling each α column to sum to 1 and keeping the scale factors) keep the numbers in range.', hint: 'The problem is the size of the numbers, not the model.',
     tg: { q: '2000 observations sequence-la forward values ellam 0.0 aagudhu. Fix enna?', why: 'Unmaiyaana values romba chinnadhu, 0 illa; computer underflow aagudhu. Logs (illa ovvoru α column-ayum sum 1 aaga rescale panni scale factors-a vechukkuradhu) numbers-a range-la vekkum.', hint: 'Problem numbers-oda size, model illa.' } } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write</th><th>What happens</th><th>Fix</th></tr>
    <tr><td><code>A[j][i]</code> for the move i → j</td><td>Wrong transitions (row = from, column = to).</td><td><code>A[i][j]</code>: from i, to j.</td></tr>
    <tr><td>Forget <code>* B[j][obs[t]]</code></td><td>α is just a Markov chain probability; the observations are ignored.</td><td>Multiply by the emission after the Σ.</td></tr>
    <tr><td><code>max</code> in forward / <code>sum</code> in Viterbi</td><td>Forward gives the best path, not P(O); Viterbi gives no path.</td><td>Forward: Σ. Viterbi: max + argmax.</td></tr>
    <tr><td>Path read forwards from ψ</td><td>Back-pointers point backwards; the path comes out reversed or wrong.</td><td>Start at argmax δ<sub>T</sub>, insert at the front.</td></tr>
    <tr><td>Divide transition counts by the number of days</td><td>The last day of each sequence has no move: rows do not add to 1.</td><td>Divide by the row total of the count table.</td></tr>
    <tr><td><code>sum(row) == 1</code></td><td>With plain +, <code>0.6 + 0.3 + 0.1</code> is <code>0.9999999999999999</code>: an exact check can fail.</td><td><code>abs(sum(row) - 1) &lt; 1e-9</code></td></tr>
    <tr><td>Rounding α to 2 places</td><td>0.004572 becomes 0.00: P(O) is wrong.</td><td>Keep 4–6 significant digits.</td></tr></table>`,
   tb: `
    <table class="t"><tr><th>Neenga ezhudhuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td>i → j move-ku <code>A[j][i]</code></td><td>Thappaana transitions (row = enga irundhu, column = enga).</td><td><code>A[i][j]</code>: i-la irundhu, j-ku.</td></tr>
    <tr><td><code>* B[j][obs[t]]</code> marandhuttaa</td><td>α verum Markov chain probability; observations kandukkave illa.</td><td>Σ-ku appuram emission-aal multiply pannunga.</td></tr>
    <tr><td>Forward-la <code>max</code> / Viterbi-la <code>sum</code></td><td>Forward P(O) illa, best path kudukkum; Viterbi path-e kudukkaadhu.</td><td>Forward: Σ. Viterbi: max + argmax.</td></tr>
    <tr><td>ψ-la irundhu path-a munnaadi irundhu padikkuradhu</td><td>Back-pointers pinnaadi point pannum; path reverse-aa illa thappaa varum.</td><td>argmax δ<sub>T</sub>-la start panni, front-la insert pannunga.</td></tr>
    <tr><td>Transition counts-a naatkal ennikkai-aal divide</td><td>Ovvoru sequence kadaisi naal-ku move illa: rows add panna 1 varaadhu.</td><td>Count table row total-aal divide pannunga.</td></tr>
    <tr><td><code>sum(row) == 1</code></td><td>Plain + -la <code>0.6 + 0.3 + 0.1</code> = <code>0.9999999999999999</code>: exact check fail aagalaam.</td><td><code>abs(sum(row) - 1) &lt; 1e-9</code></td></tr>
    <tr><td>α-va 2 places-ku round</td><td>0.004572 → 0.00: P(O) thappu.</td><td>4–6 significant digits vechukkonga.</td></tr></table>`,
   help: { say: 'Most HMM bugs are index bugs (from/to), a missing emission, or mixing up sum and max. Check every row adds to 1 with a tolerance.',
     steps: [['Missing emission at t = 2 (wrong):', R`0.06 \times 0.7 + 0.24 \times 0.4 = 0.138 \ \ (\text{not } \alpha_2(R))`], ['With the emission (right):', R`0.138 \times b_R(\text{shop}) = 0.138 \times 0.4 = 0.0552`], ['max instead of Σ at the end (wrong): gives the best last-column value, not P(O):', R`\max(0.02904, 0.004572) = 0.02904 \ne 0.033612`], ['Transitions divided by days (wrong): Rainy row', R`\tfrac48 + \tfrac28 = 0.75 \ne 1`]],
     answer: 'A[i][j] = from i to j; always multiply by b_j(o_t); Σ for forward, max for Viterbi; divide counts by row totals.',
     tg: { say: 'Perumbaalum HMM bugs: index bugs (enga irundhu / enga), emission marandhadhu, illa sum-um max-um kozhappam. Ovvoru row-um 1-ku add aagudhaa nu tolerance-oda check pannunga.',
       steps: ['t = 2-la emission marandhaa (thappu):', 'Emission-oda (sari):', 'Kadaisiya Σ-ku badhila max (thappu): last column best value, P(O) illa:', 'Transitions-a naatkal-aal divide (thappu): Rainy row'],
       answer: 'A[i][j] = i-la irundhu j-ku; eppovum b_j(o_t)-aal multiply; forward-ku Σ, Viterbi-ku max; counts-a row totals-aal divide.' } } },

  { k: 'In Python', t: 'Trace the forward function, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s('<b>Left:</b> the code, the lit line runs now. <b>Middle:</b> the trellis and what that line means in maths. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.', '<b>Left:</b> code, light aana line ippo run aagudhu. <b>Naduvula:</b> trellis, andha line maths-la enna. <b>Right:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.')}</p>
    <div class="anim" data-anim="codetrace"></div>`,
   help: { say: 'The function keeps one list alpha (one number per state). For each new observation it builds a new list: for every state j, add alpha[i] × A[i][j] over i, then multiply by B[j][obs[t]].',
     formula: [[R`\alpha_t(j) = \Big[\sum_i \alpha_{t-1}(i)\,a_{ij}\Big] b_j(o_t),\quad P(O\mid\lambda) = \sum_j\alpha_T(j)`, ph('what the code computes', 'code kandupidikkuradhu')]],
     symbols: [['<code>obs</code>', ph('observations as numbers: walk 0, shop 1, clean 2', 'observations numbers-aa: walk 0, shop 1, clean 2'), '[0, 1, 2]'], ['<code>alpha</code>', ph('the current column of the trellis', 'trellis-oda ippo irukura column'), '[0.06, 0.24] → [0.0552, 0.0486] → [0.02904, 0.004572]'], ['<code>s</code>', ph('the Σ being added up for state j', 'state j-ku add aagitirukura Σ'), '0.042 → 0.138'], ['<code>new</code>', ph('the next column being built', 'build aagura adutha column'), '[0.0552, 0.0486]']],
     steps: [['alpha for t = 1:', R`[0.6 \times 0.1,\ 0.4 \times 0.6] = [0.06,\ 0.24]`], ['t = 1 (shop), j = 0: s = 0.042 then 0.138; append 0.138 × 0.4.', R`0.0552`], ['j = 1: s = 0.018 then 0.162; append 0.162 × 0.3.', R`0.0486`], ['t = 2 (clean): s = 0.05808 → × 0.5; s = 0.04572 → × 0.1.', R`[0.02904,\ 0.004572]`], ['return sum(alpha):', R`0.033612`]],
     answer: 'forward([0, 1, 2]) returns 0.033612, the same as the hand table.',
     tg: { say: 'Function oru alpha list vechukkum (ovvoru state-ukkum oru number). Ovvoru pudhu observation-ukkum oru pudhu list build pannum: ovvoru state j-kkum, i mela alpha[i] × A[i][j] add panni, appuram B[j][obs[t]]-aal multiply.',
       steps: ['t = 1-ku alpha:', 't = 1 (shop), j = 0: s = 0.042 appuram 0.138; 0.138 × 0.4 append.', 'j = 1: s = 0.018 appuram 0.162; 0.162 × 0.3 append.', 't = 2 (clean): s = 0.05808 → × 0.5; s = 0.04572 → × 0.1.', 'return sum(alpha):'],
       answer: 'forward([0, 1, 2]) 0.033612 return pannum, hand table-la vandha adhe.' } } },
 ],

 mathlab: [
  { t: 'Markov chain explorer', tag: 'Step 1',
    intro: { word: 'Markov chain and its long-run (stationary) distribution', plain: 'Weather that moves day to day by fixed chances. Far in the future, the chance of rain stops depending on today and settles at a fixed value.',
      maths: `${T(R`p_{n+1} = p_n a + (1-p_n) b`)} with ${T(R`a = a_{RR}`)}, ${T(R`b = a_{SR}`)}. Long run ${T(R`x = \frac{b}{1-a+b}`)}; the gap shrinks by ${T(R`\lambda = a - b`)} every day.`,
      ml: 'The hidden layer of an HMM is exactly this chain. The long-run distribution is also how Google PageRank scores web pages.',
      eg: 'a = 0.7, b = 0.4: day 1 0.6 → 0.58 → 0.574 → … → 4/7 = 0.5714.',
      tg: { plain: 'Fixed chances-oda naal-ku naal maarura weather. Romba dhooram future-la, mazhai chance inniki-ai depend pannaama oru fixed value-la settle aagum.',
        maths: `${T(R`p_{n+1} = p_n a + (1-p_n) b`)}, ${T(R`a = a_{RR}`)}, ${T(R`b = a_{SR}`)}. Long run ${T(R`x = \frac{b}{1-a+b}`)}; gap ovvoru naalum ${T(R`\lambda = a - b`)} madangu korayum.`,
        ml: 'HMM-oda hidden layer indha chain dhaan. Google PageRank web pages-ku score kudukkuradhum indha long-run distribution vechu dhaan.',
        eg: 'a = 0.7, b = 0.4: day 1 0.6 → 0.58 → 0.574 → … → 4/7 = 0.5714.' } },
    say: 'Move the sliders: <b>a</b> = P(Rainy → Rainy), <b>b</b> = P(Sunny → Rainy) and the chance of rain on day 1. Watch the dots settle at the dashed long-run line, the coloured <b>zones</b> (how long today\'s weather still matters) and the verdict. Then press <b>Start the tour</b> for the derivation on the graph.',
    say_tg: 'Sliders-a nagatthunga: <b>a</b> = P(Rainy → Rainy), <b>b</b> = P(Sunny → Rainy), day 1 mazhai chance. Dots dashed long-run line-la settle aagradhu, colour <b>zones</b> (inniki weather evlo naal matter pannum), verdict — paarunga. Appuram <b>Start the tour</b> press panni graph-la derivation paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Today still matters: a forecast from today is useful', 'Inniki innum matter pannum: inniki-la irundhu forecast useful')}</span><span class="z-mid">⚠ ${L2('Fading: use with care', 'Korainjittu varudhu: care-aa use pannunga')}</span><span class="z-bad">❌ ${L2('Forgotten: today tells nothing, use the long-run value', 'Marandhaachu: inniki edhuvum sollaadhu, long-run value use pannunga')}</span></div></div>
        <div><div class="sl"></div><div class="cpic"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when a = P(Rainy → Rainy) changes (impact table)', 'a = P(Rainy → Rainy) maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const ND = 15; let a = 0.7, b = 0.4, p1 = 0.6;
      const dist = (a, b, p) => { const o = [p]; for (let n = 1; n < ND; n++) o.push(o[n - 1] * a + (1 - o[n - 1]) * b); return o; };
      const stat = (a, b) => 1 - a + b > 1e-9 ? b / (1 - a + b) : NaN;
      const memDays = lam => { const L = Math.abs(lam); let n = 1; while (n <= ND && Math.pow(L, n - 1) >= 0.1) n++; return n - 1; };   // days with ≥ 10% memory
      const bandsFor = lam => { const L = Math.abs(lam); let n1 = ND + 1, n2 = ND + 1; for (let n = 1; n <= ND; n++){ const m = Math.pow(L, n - 1); if (m < 0.5 && n1 > ND) n1 = n; if (m < 0.1 && n2 > ND) n2 = n; }
        return [{ x1: 0, x2: n1 - 0.5, color: '#0f766e', label: '✅' }, { x1: n1 - 0.5, x2: n2 - 0.5, color: '#d97706', label: '⚠' }, { x1: n2 - 0.5, x2: ND + 1, color: '#c9403a', label: '❌' }]; };
      const ptsOf = (d, color) => d.map((v, i) => ({ x: i + 1, y: v, r: 4, color }));
      const segOf = (d, color) => d.slice(1).map((v, i) => ({ x1: i + 1, y1: d[i], x2: i + 2, y2: v, color, width: 2 }));
      const pl = MK.plot(el.querySelector('.plothost'), { x: [1, ND], y: [0, 1], xlabel: 'day n', ylabel: 'P(Rainy on day n)' });
      const verdict = (lam, x) => { const m = memDays(lam);
        return Math.abs(lam) >= 0.999 ? `<div class="zverdict z-ok">${L2('✅ <b>The chain never forgets</b> (|a − b| = 1): the weather is fixed forever or flips every day. Today predicts every future day exactly.', '✅ <b>Chain eppovum marakkaadhu</b> (|a − b| = 1): weather eppovum ore maadhiri illa dhinamum maarum. Inniki ella future naalaiyum sariyaa predict pannum.')}</div>`
          : m >= 5 ? `<div class="zverdict z-ok">${L2(`✅ <b>Long memory</b> (λ = ${f3(lam)}): today's weather still tells you something for about ${m} days. Safe to forecast a few days ahead from today.`, `✅ <b>Neela memory</b> (λ = ${f3(lam)}): inniki weather sumaar ${m} naal varaikkum edho sollum. Inniki vechu konja naal munnaadi forecast panna safe.`)}</div>`
          : m >= 2 ? `<div class="zverdict z-mid">${L2(`⚠ <b>Short memory</b> (λ = ${f3(lam)}): today matters for about ${m} days, then the chance settles at ${f3(x)}.`, `⚠ <b>Chinna memory</b> (λ = ${f3(lam)}): inniki sumaar ${m} naal matter pannum, appuram chance ${f3(x)}-la settle aagum.`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ <b>No memory</b> (λ = ${f3(lam)}): from day 2 on, today's weather tells you almost nothing. Not safe to forecast from today; just use the long-run value ${f3(x)}.`, `❌ <b>Memory illa</b> (λ = ${f3(lam)}): day 2-la irundhe inniki weather kittatthatta edhuvum sollaadhu. Inniki vechu forecast panna safe illa; long-run value ${f3(x)} use pannunga.`)}</div>`; };
      const go = () => {
        const d = dist(a, b, p1), x = stat(a, b), lam = a - b;
        pl.draw({ points: ptsOf(d), segs: segOf(d, '#2e44b8'), hlines: Number.isFinite(x) ? [{ y: x, label: `long run ${f3(x)}` }] : [], bands: bandsFor(lam) });
        el.querySelector('.cpic').innerHTML = chainSvg(-1, '', [[a, 1 - a], [b, 1 - b]]);
        el.querySelector('.zv').innerHTML = verdict(lam, x);
        el.querySelector('.mlwork').innerHTML = `${tex(`A = \\begin{bmatrix} ${fx(a)} & ${fx(1 - a)} \\\\ ${fx(b)} & ${fx(1 - b)} \\end{bmatrix}`)}<p class="stepinfo">${L2('Rows add to 1:', 'Rows add panna 1:')} ${fx(a)} + ${fx(1 - a)} = 1, ${fx(b)} + ${fx(1 - b)} = 1</p>
          ${tex(`p_2 = ${fx(p1)}(${fx(a)}) + ${fx(1 - p1)}(${fx(b)}) = ${f4(d[1])}`)}
          ${Number.isFinite(x) ? tex(`x = \\frac{b}{1-a+b} = \\frac{${fx(b)}}{1 - ${fx(a)} + ${fx(b)}} = ${f4(x)}`) + tex(`p_n - x = (p_1 - x)\\,\\lambda^{n-1},\\quad \\lambda = a - b = ${fx(lam)}`) : `<p>${L2('a = 1 and b = 0: each state keeps itself forever, so there is no single long-run value.', 'a = 1, b = 0: ovvoru state-um eppovum adhe-ve, so ore long-run value illa.')}</p>`}`;
        const ROWS = [0.1, 0.3, 0.5, 0.7, 0.9, 0.99], near = ROWS.reduce((p, r) => Math.abs(r - a) < Math.abs(p - a) ? r : p);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>a = a<sub>RR</sub></th><th>λ = a − b</th><th>${L2('long-run P(Rainy)', 'long-run P(Rainy)')}</th><th>${L2('days today still matters', 'inniki evlo naal matter')}</th><th>zone</th></tr>${ROWS.map(r => { const l = r - b, xx = stat(r, b), m = memDays(l); return `<tr class="${r === near ? 'cur' : ''}"><td>${r}</td><td>${f3(l)}</td><td>${Number.isFinite(xx) ? f3(xx) : '—'}</td><td>${m}</td><td>${Math.abs(l) >= 0.999 || m >= 5 ? '✅' : m >= 2 ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'a = P(Rainy → Rainy)', min: 0, max: 1, step: 0.01, value: a, onInput: v => { a = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'b = P(Sunny → Rainy)', min: 0, max: 1, step: 0.01, value: b, onInput: v => { b = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'P(Rainy on day 1)', min: 0, max: 1, step: 0.01, value: p1, onInput: v => { p1 = v; go(); } });
      go();
      const d0 = dist(0.7, 0.4, 0.6), dHi = dist(0.7, 0.4, 1), dLo = dist(0.7, 0.4, 0), x0 = 4 / 7;
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Day 1 is the start π.</b> Our chain starts with a 60% chance of rain.', '<b>1 · Day 1 = start π.</b> Namma chain 60% mazhai chance-oda start aagudhu.'), tex: R`p_1 = \pi_R = 0.6`,
          draw: { points: [{ x: 1, y: 0.6, label: 'p₁ = 0.6' }], segs: [], hlines: [], bands: [] } },
        { t: L2('<b>2 · One step.</b> Rain on day 2 can come from rain (× 0.7) or from sun (× 0.4). Add the two ways.', '<b>2 · Oru step.</b> Day 2 mazhai, mazhai-la irundhu (× 0.7) illa veyyil-la irundhu (× 0.4) varalaam. Rendu vazhiyum add pannunga.'), tex: R`p_2 = 0.6(0.7) + 0.4(0.4) = 0.42 + 0.16 = 0.58`,
          draw: { points: ptsOf(d0.slice(0, 2)), segs: segOf(d0.slice(0, 2), '#2e44b8'), hlines: [], bands: [] } },
        { t: L2('<b>3 · Again.</b> The same rule gives day 3. The dots move only a little each day.', '<b>3 · Thirumba.</b> Adhe rule day 3 kudukkum. Dots ovvoru naalum konjam dhaan nagarudhu.'), tex: R`p_3 = 0.58(0.7) + 0.42(0.4) = 0.574`,
          draw: { points: ptsOf(d0.slice(0, 3)), segs: segOf(d0.slice(0, 3), '#2e44b8'), hlines: [], bands: [] } },
        { t: L2('<b>4 · The fixed point.</b> In the long run p stops changing: p = pA. Solve for x.', '<b>4 · Fixed point.</b> Long run-la p maaradhu: p = pA. x-ku solve pannunga.'), tex: R`x = 0.7x + 0.4(1-x) \Rightarrow 0.7x = 0.4 \Rightarrow x = \tfrac47 = 0.5714`,
          draw: { points: ptsOf(d0), segs: segOf(d0, '#2e44b8'), hlines: [{ y: x0, label: 'x = 4/7' }], bands: [] } },
        { t: L2('<b>5 · Why it settles.</b> Subtract the fixed point: the gap is multiplied by λ = a − b = 0.3 every day, so it shrinks to 0.', '<b>5 · Yen settle aagudhu.</b> Fixed point-a subtract pannunga: gap ovvoru naalum λ = a − b = 0.3-aal multiply aagi 0-ku korayudhu.'), tex: R`p_{n+1} - x = 0.3\,(p_n - x):\quad 0.0286 \to 0.0086 \to 0.0026`,
          draw: { points: ptsOf(d0), segs: segOf(d0, '#2e44b8').concat(d0.slice(0, 4).map((v, i) => ({ x1: i + 1, y1: v, x2: i + 1, y2: x0, color: '#c9403a', width: 3 }))), hlines: [{ y: x0, label: 'x' }], bands: bandsFor(0.3) } },
        { t: L2('<b>6 · Start anywhere.</b> From certain rain (1) or certain sun (0) the chain reaches the same 0.5714: the long run forgets the start.', '<b>6 · Enga vena start pannunga.</b> Sure mazhai (1) illa sure veyyil (0)-la irundhum chain adhe 0.5714-ku varum: long run start-a marandhudum.'), tex: R`1 \to 0.7 \to 0.61 \to \cdots \to 0.5714,\qquad 0 \to 0.4 \to 0.52 \to \cdots \to 0.5714`,
          draw: { points: ptsOf(dHi, '#c9403a').concat(ptsOf(dLo, '#0f766e')), segs: segOf(dHi, '#c9403a').concat(segOf(dLo, '#0f766e')), hlines: [{ y: x0, label: '0.5714' }], bands: [] } },
      ], { title: L2('How the long-run value appears on this graph (the derivation, step by step)', 'Indha graph-la long-run value epdi varudhu (derivation, step by step)'), onEnd: go });
    } },

  { t: 'Path counting: why brute force fails', tag: 'Problem 1',
    intro: { word: 'Exponential against polynomial cost', plain: 'Brute force tries every hidden path. Every extra day multiplies the number of paths by N, so the work explodes. The forward algorithm grows slowly.',
      maths: `Brute force ${T(R`\approx 2T\cdot N^T`)} operations; forward ${T(R`\approx N^2T`)}. On a log scale the first is a steep straight line (slope ${T(R`\log_{10}N`)}), the second almost flat.`,
      ml: 'Every practical HMM (speech, tagging, genes) uses forward / Viterbi. Without dynamic programming HMMs would be useless beyond a handful of steps.',
      eg: 'N = 5, T = 100: brute force ≈ 1.6 × 10⁷², forward = 2 500 operations.',
      tg: { plain: 'Brute force ella hidden path-ayum try pannum. Ovvoru extra naal-um paths ennikkai-a N madangu aakkum, so work explode aagum. Forward algorithm mella dhaan valarum.',
        maths: `Brute force ${T(R`\approx 2T\cdot N^T`)} operations; forward ${T(R`\approx N^2T`)}. Log scale-la modhaladhu steep straight line (slope ${T(R`\log_{10}N`)}), rendaavadhu kittatthatta flat.`,
        ml: 'Ella practical HMM-um (speech, tagging, genes) forward / Viterbi use pannum. Dynamic programming illa-na HMM konja steps-ku mela useless.',
        eg: 'N = 5, T = 100: brute force ≈ 1.6 × 10⁷², forward = 2 500 operations.' } },
    say: 'Choose the number of states <b>N</b> and the length <b>T</b>. The graph shows log₁₀(operations): red for brute force, green for forward. The zones say whether a computer doing 10⁹ operations per second can finish. Take the tour to see where N^T comes from.',
    say_tg: 'States ennikkai <b>N</b>, length <b>T</b> choose pannunga. Graph log₁₀(operations) kaattum: red brute force, green forward. Second-ku 10⁹ operations panra computer mudikka mudiyumaa nu zones sollum. N^T enga irundhu varudhu nu tour-la paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('under 1 second: feasible', '1 second-ku keezha: mudiyum')}</span><span class="z-mid">⚠ ${L2('seconds to days: careful', 'seconds to days: care-aa')}</span><span class="z-bad">❌ ${L2('more than ~12 days: not feasible', '~12 naal-ku mela: mudiyaadhu')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Work for longer sequences, with your N (impact table)', 'Unga N-oda neela sequences-ku work (impact table)')}</div><div class="imp"></div>`;
      let N = 2, Tn = 3;
      const lb = (N, T) => Math.log10(2 * T) + T * Math.log10(N), lf = (N, T) => Math.log10(N * N * T);
      const big = lg => lg < 6 ? String(Math.round(Math.pow(10, lg))) : `${Math.pow(10, lg - Math.floor(lg)).toFixed(1)} × 10^${Math.floor(lg)}`;
      const bigT = lg => lg < 6 ? String(Math.round(Math.pow(10, lg))) : `${Math.pow(10, lg - Math.floor(lg)).toFixed(1)}\\times 10^{${Math.floor(lg)}}`;
      const time = lg => { const s = Math.pow(10, lg - 9); if (s < 1e-3) return L2('under 1 ms', '1 ms-ku keezha'); if (s < 60) return `${s.toPrecision(2)} s`; if (s < 3600) return `${(s / 60).toPrecision(2)} min`; if (s < 86400) return `${(s / 3600).toPrecision(2)} h`; if (s < 3.15e7) return `${(s / 86400).toPrecision(2)} ${L2('days', 'naal')}`; if (s < 4.4e17) return `${big(Math.log10(s / 3.15e7))} ${L2('years', 'varusham')}`; return L2('longer than the age of the universe', 'universe vayasa vida adhigam'); };
      const zone = lg => lg < 9 ? 'ok' : lg < 15 ? 'mid' : 'bad';
      const HB = [{ y1: 0, y2: 9, color: '#0f766e', label: '✅ < 1 s' }, { y1: 9, y2: 15, color: '#d97706', label: '⚠' }, { y1: 15, y2: 200, color: '#c9403a', label: '❌ not feasible' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [1, 60], y: [0, 70], xlabel: 'T = number of observations', ylabel: 'log10(operations)', hbands: HB });
      const go = () => {
        const b = lb(N, Tn), f = lf(N, Tn);
        pl.draw({ fns: [{ f: t => lb(N, t), color: '#c9403a', width: 3, label: 'brute force 2T·N^T' }, { f: t => lf(N, t), color: '#0f766e', width: 3, label: 'forward N²T' }], points: [{ x: Tn, y: b, color: '#c9403a', label: big(b) }, { x: Tn, y: f, color: '#0f766e', label: big(f) }] });
        const z = zone(b);
        el.querySelector('.zv').innerHTML = z === 'ok' ? `<div class="zverdict z-ok">${L2(`✅ <b>Brute force is still feasible</b> (${time(b)}). But forward is already ${big(b - f)} times less work.`, `✅ <b>Brute force innum mudiyum</b> (${time(b)}). Aana forward already ${big(b - f)} madangu kammi work.`)}</div>`
          : z === 'mid' ? `<div class="zverdict z-mid">${L2(`⚠ <b>Brute force takes ${time(b)}</b>. Forward: ${time(f)}. Use forward.`, `⚠ <b>Brute force-ku ${time(b)}</b> aagum. Forward: ${time(f)}. Forward use pannunga.`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ <b>Brute force is not feasible</b>: ${time(b)}. Forward finishes in ${time(f)}.`, `❌ <b>Brute force mudiyaadhu</b>: ${time(b)}. Forward ${time(f)}-la mudichudum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `${tex(`\\#\\text{paths} = N^T = ${N}^{${Tn}} = ${bigT(Tn * Math.log10(N))}`)}${tex(`\\text{brute force} \\approx 2T\\cdot N^T = ${bigT(b)}`)}${tex(`\\text{forward} \\approx N^2 T = ${N}^2 \\times ${Tn} = ${N * N * Tn}`)}<p class="stepinfo">${L2('At 10⁹ operations per second:', 'Second-ku 10⁹ operations-la:')} brute force ${time(b)}, forward ${time(f)}.</p>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>T</th><th>${L2('paths', 'paths')} N^T</th><th>brute 2T·N^T</th><th>forward N²T</th><th>${L2('brute-force time', 'brute-force time')}</th><th>zone</th></tr>${[3, 5, 10, 20, 30, 50, 100].map(t => { const bb = lb(N, t); return `<tr class="${t === Tn ? 'cur' : ''}"><td>${t}</td><td>${big(t * Math.log10(N))}</td><td>${big(bb)}</td><td>${N * N * t}</td><td>${time(bb)}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[zone(bb)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'N = number of states', min: 2, max: 10, step: 1, value: N, fmt: v => String(v), onInput: v => { N = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'T = number of observations', min: 1, max: 60, step: 1, value: Tn, fmt: v => String(v), onInput: v => { Tn = v; go(); } });
      go();
      const two = t => lb(2, t);
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · One day: N paths.</b> With 2 states, day 1 is Rainy or Sunny.', '<b>1 · Oru naal: N paths.</b> 2 states-na day 1 Rainy illa Sunny.'), tex: R`T = 1:\ 2^1 = 2 \text{ paths}`,
          draw: { x: [1, 12], y: [0, 6], fns: [{ f: t => t * Math.log10(2), color: '#c9403a', width: 3, label: 'log10(2^T)' }], points: [{ x: 1, y: Math.log10(2), label: '2' }] } },
        { t: L2('<b>2 · Every day multiplies by N.</b> Each path splits into N new ones: 2, 4, 8, 16 … A straight line on a log scale = exponential growth.', '<b>2 · Ovvoru naalum N-aal multiply.</b> Ovvoru path-um N pudhu paths-aa pirikkudhu: 2, 4, 8, 16 … Log scale-la straight line = exponential growth.'), tex: R`N^T:\ 2, 4, 8, 16, 32, \ldots`,
          draw: { x: [1, 12], y: [0, 6], fns: [{ f: t => t * Math.log10(2), color: '#c9403a', width: 3, label: 'log10(2^T)' }], points: [1, 2, 3, 4, 5].map(t => ({ x: t, y: t * Math.log10(2), label: String(Math.pow(2, t)) })) } },
        { t: L2('<b>3 · Our example.</b> N = 2, T = 3: 8 paths × 6 numbers each ≈ 48 operations; forward ≈ 12.', '<b>3 · Namma example.</b> N = 2, T = 3: 8 paths × ovvonnukkum 6 numbers ≈ 48 operations; forward ≈ 12.'), tex: R`2T\cdot N^T = 6 \times 8 = 48,\qquad N^2T = 4 \times 3 = 12`,
          draw: { x: [1, 12], y: [0, 6], fns: [{ f: two, color: '#c9403a', width: 3, label: 'brute' }, { f: t => lf(2, t), color: '#0f766e', width: 3, label: 'forward' }], points: [{ x: 3, y: two(3), color: '#c9403a', label: '48' }, { x: 3, y: lf(2, 3), color: '#0f766e', label: '12' }] } },
        { t: L2('<b>4 · A real problem.</b> N = 5 states, T = 100 sound frames (one second of speech): brute force ≈ 10⁷², forward 2 500.', '<b>4 · Oru real problem.</b> N = 5 states, T = 100 sound frames (oru second speech): brute force ≈ 10⁷², forward 2 500.'), tex: R`200\times 5^{100} \approx 1.6\times 10^{72}\quad\text{vs}\quad 25\times100 = 2500`,
          draw: { x: [1, 100], y: [0, 75], fns: [{ f: t => lb(5, t), color: '#c9403a', width: 3, label: 'brute' }, { f: t => lf(5, t), color: '#0f766e', width: 3, label: 'forward' }], points: [{ x: 100, y: lb(5, 100), color: '#c9403a', label: '10^72', left: true }, { x: 100, y: lf(5, 100), color: '#0f766e', label: '2500', left: true }] } },
        { t: L2('<b>5 · Why forward is cheap.</b> It keeps only one column of N numbers and reuses it: each new column needs N² products. Sharing the common beginnings of paths removes the explosion.', '<b>5 · Forward yen cheap.</b> N numbers-oda oru column mattum vechu reuse pannum: ovvoru pudhu column-kkum N² products. Paths-oda common aarambatha share panradhaala explosion poyidum.'), tex: R`\alpha_t(j) = \Big[\sum_{i=1}^{N}\alpha_{t-1}(i)a_{ij}\Big]b_j(o_t) \;\Rightarrow\; N^2 \text{ per column}`,
          draw: { x: [1, 60], y: [0, 70], fns: [{ f: t => lb(2, t), color: '#c9403a', width: 3, label: 'brute N = 2' }, { f: t => lf(2, t), color: '#0f766e', width: 3, label: 'forward N = 2' }], points: [] } },
      ], { title: L2('Where N^T and N²T come from (step by step)', 'N^T, N²T enga irundhu varudhu (step by step)'), onEnd: go });
    } },

  { t: 'Solve it by hand: forward and Viterbi for your sequence', tag: 'Exam working',
    intro: { word: 'The exam method for problems 1 and 2', plain: 'Type what Meena did and, if you like, change the model numbers. Every step of the forward table and the Viterbi table appears, exactly as you write it in the exam.',
      maths: `Forward: ${T(R`\alpha_t(j) = [\sum_i \alpha_{t-1}(i)a_{ij}]\,b_j(o_t)`)}, ${T(R`P(O\mid\lambda) = \sum_j\alpha_T(j)`)}. Viterbi: ${T(R`\delta_t(j) = \max_i \delta_{t-1}(i)a_{ij}\; b_j(o_t)`)}, then backtrack ψ.`,
      ml: 'A tagger or a speech recogniser does exactly this table, just with more states and longer sequences (and in log space).',
      eg: 'walk shop clean: P(O) = 0.033612, best path S R R with P* = 0.01344.',
      tg: { plain: 'Meena enna pannaanga nu type pannunga; venumna model numbers-ayum maathunga. Forward table, Viterbi table-oda ovvoru step-um exam-la ezhudhura maadhiriye varum.',
        maths: `Forward: ${T(R`\alpha_t(j) = [\sum_i \alpha_{t-1}(i)a_{ij}]\,b_j(o_t)`)}, ${T(R`P(O\mid\lambda) = \sum_j\alpha_T(j)`)}. Viterbi: ${T(R`\delta_t(j) = \max_i \delta_{t-1}(i)a_{ij}\; b_j(o_t)`)}, appuram ψ backtrack.`,
        ml: 'Tagger illa speech recogniser idhe table dhaan pannum; innum adhiga states, neela sequences-oda (log space-la).',
        eg: 'walk shop clean: P(O) = 0.033612, best path S R R, P* = 0.01344.' } },
    say: 'Type the observations (walk / shop / clean, or w / s / c), up to 8 of them. Change the model if your exam question uses other numbers; the last number of each row is filled in so that the row adds to 1. The verdict says how much of P(O) the best path explains.',
    say_tg: 'Observations type pannunga (walk / shop / clean, illa w / s / c), 8 varaikkum. Exam question vera numbers use panna model-a maathunga; ovvoru row-oda kadaisi number row 1-ku add aaga thaanaa fill aagum. Best path P(O)-la evlo explain pannudhu nu verdict sollum.',
    widget(el){
      const F = [['π(Rainy)', 0.6], ['a(R→R)', 0.7], ['a(S→R)', 0.4], ['b_R(walk)', 0.1], ['b_R(shop)', 0.4], ['b_S(walk)', 0.6], ['b_S(shop)', 0.3]];
      el.innerHTML = `<div class="calcin"><label style="grid-column:1/-1">${L2('Observations', 'Observations')}<input type="text" class="obsin" value="walk shop clean"></label>${F.map(([l, v], i) => `<label>${l}<input type="number" min="0" max="1" step="0.05" value="${v}" data-i="${i}"></label>`).join('')}</div><div class="zv"></div><div class="mlwork"></div>`;
      const go = () => {
        const v = [...el.querySelectorAll('.calcin input[type=number]')].map(x => Math.min(1, Math.max(0, +x.value || 0)));
        const box = el.querySelector('.mlwork'), zv = el.querySelector('.zv');
        const map = { walk: 0, w: 0, shop: 1, s: 1, clean: 2, c: 2 };
        const words = el.querySelector('.obsin').value.toLowerCase().split(/[\s,]+/).filter(Boolean);
        const bad = words.filter(w => !(w in map));
        if (!words.length || bad.length){ zv.innerHTML = ''; box.innerHTML = `<div class="warn">${L2(`Type only walk, shop or clean (or w, s, c).${bad.length ? ' Not understood: ' + bad.join(', ') : ''}`, `walk, shop, clean (illa w, s, c) mattum type pannunga.${bad.length ? ' Puriyala: ' + bad.join(', ') : ''}`)}</div>`; return; }
        const O = words.slice(0, 8).map(w => map[w]);
        const pi = [v[0], 1 - v[0]], A2 = [[v[1], 1 - v[1]], [v[2], 1 - v[2]]], B2 = [[v[3], v[4], 1 - v[3] - v[4]], [v[5], v[6], 1 - v[5] - v[6]]];
        if (B2[0][2] < -1e-9 || B2[1][2] < -1e-9){ zv.innerHTML = ''; box.innerHTML = `<div class="warn">${L2('walk + shop must not be more than 1 in a row of B (clean = 1 − walk − shop).', 'B row-la walk + shop 1-a vida adhigam aaga koodaadhu (clean = 1 − walk − shop).')}</div>`; return; }
        const fw = forward(pi, A2, B2, O), vt = viterbi(pi, A2, B2, O), P = fw[fw.length - 1].reduce((s, x) => s + x, 0);
        const nm = ['R', 'S'];
        let h = `<p class="stepinfo">${L2('Model', 'Model')}: π = (${fx(pi[0])}, ${fx(pi[1])}), A = [[${fx(A2[0][0])}, ${fx(A2[0][1])}], [${fx(A2[1][0])}, ${fx(A2[1][1])}]], B = [[${B2[0].map(fx).join(', ')}], [${B2[1].map(fx).join(', ')}]]</p>`;
        h += `<ol class="mh-steps"><li><div class="mh-st">${L2('Forward, t = 1', 'Forward, t = 1')} (${OB[O[0]]}):</div><div class="mh-sm">${tex(`\\alpha_1(R) = ${fx(pi[0])} \\times ${fx(B2[0][O[0]])} = ${fxT(fw[0][0])},\\quad \\alpha_1(S) = ${fx(pi[1])} \\times ${fx(B2[1][O[0]])} = ${fxT(fw[0][1])}`)}</div></li>`;
        for (let t = 1; t < O.length; t++) h += `<li><div class="mh-st">${L2('Forward', 'Forward')}, t = ${t + 1} (${OB[O[t]]}):</div><div class="mh-sm">${[0, 1].map(j => tex(`\\alpha_{${t + 1}}(${nm[j]}) = (${fxT(fw[t - 1][0])} \\times ${fx(A2[0][j])} + ${fxT(fw[t - 1][1])} \\times ${fx(A2[1][j])}) \\times ${fx(B2[j][O[t]])} = ${fxT(fw[t][j])}`)).join('')}</div></li>`;
        h += `<li><div class="mh-st">${L2('Evaluation:', 'Evaluation:')}</div><div class="mh-sm">${tex(`P(O\\mid\\lambda) = ${fxT(fw[O.length - 1][0])} + ${fxT(fw[O.length - 1][1])} = ${fxT(P)}`)}</div></li>`;
        h += `<li><div class="mh-st">${L2('Viterbi, t = 1 (same as forward):', 'Viterbi, t = 1 (forward maadhiriye):')}</div><div class="mh-sm">${tex(`\\delta_1 = (${fxT(vt.d[0][0])},\\ ${fxT(vt.d[0][1])})`)}</div></li>`;
        for (let t = 1; t < O.length; t++) h += `<li><div class="mh-st">Viterbi, t = ${t + 1} (${OB[O[t]]}):</div><div class="mh-sm">${[0, 1].map(j => tex(`\\delta_{${t + 1}}(${nm[j]}) = \\max(${fxT(vt.cand[t][j][0])},\\ ${fxT(vt.cand[t][j][1])}) \\times ${fx(B2[j][O[t]])} = ${fxT(vt.d[t][j])},\\ \\ \\psi = ${nm[vt.bp[t][j]]}`)).join('')}</div></li>`;
        const last = O.length - 1;
        h += `<li><div class="mh-st">${L2('Termination and backtracking:', 'Termination, backtracking:')}</div><div class="mh-sm">${tex(`P^* = \\max(${fxT(vt.d[last][0])},\\ ${fxT(vt.d[last][1])}) = ${fxT(vt.best)} \\Rightarrow q_{${last + 1}}^* = ${nm[vt.path[last]]}`)}${O.length > 1 ? tex(vt.path.slice(0, -1).map((s, t) => `q_{${t + 1}}^* = \\psi_{${t + 2}}(${nm[vt.path[t + 1]]}) = ${nm[s]}`).reverse().join(',\\ ')) : ''}</div></li></ol>`;
        h += `<div class="mh-ans">${L2('Best path', 'Best path')}: ${vt.path.map(s => ICON[s] + ' ' + ST[s]).join(' → ')} &nbsp; (P* = ${fx(vt.best)}, P(O) = ${fx(P)})</div>`;
        h += `<table class="t mini"><tr><th>t</th><th>o</th><th>α(R)</th><th>α(S)</th><th>δ(R)</th><th>ψ(R)</th><th>δ(S)</th><th>ψ(S)</th></tr>${O.map((o, t) => `<tr><td>${t + 1}</td><td>${OB[o]}</td><td>${fx(fw[t][0])}</td><td>${fx(fw[t][1])}</td><td>${fx(vt.d[t][0])}</td><td>${t ? nm[vt.bp[t][0]] : '—'}</td><td>${fx(vt.d[t][1])}</td><td>${t ? nm[vt.bp[t][1]] : '—'}</td></tr>`).join('')}</table>`;
        box.innerHTML = h;
        const r = P > 0 ? vt.best / P : 0;
        zv.innerHTML = !(P > 0) ? `<div class="zverdict z-bad">${L2('❌ P(O) = 0: this model cannot produce these observations at all (a zero in A, B or π).', '❌ P(O) = 0: indha model indha observations-a produce pannave mudiyaadhu (A, B, π-la oru zero).')}</div>`
          : r >= 0.5 ? `<div class="zverdict z-ok">${L2(`✅ <b>One path dominates</b>: it explains ${(r * 100).toFixed(1)}% of P(O). Safe to report it as the hidden weather.`, `✅ <b>Ore path dominate pannudhu</b>: P(O)-la ${(r * 100).toFixed(1)}% explain pannudhu. Hidden weather-aa solla safe.`)}</div>`
          : r >= 0.2 ? `<div class="zverdict z-mid">${L2(`⚠ <b>Best path, but not by far</b>: ${(r * 100).toFixed(1)}% of P(O). Other paths are also likely; report it with care.`, `⚠ <b>Best path dhaan, aana romba munnaadi illa</b>: P(O)-la ${(r * 100).toFixed(1)}%. Matha paths-um likely; care-aa sollunga.`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ <b>Many paths are almost as likely</b>: the best explains only ${(r * 100).toFixed(1)}% of P(O). Not safe to trust one path; look at day-wise chances instead.`, `❌ <b>Niraiya paths kittatthatta same likely</b>: best path P(O)-la ${(r * 100).toFixed(1)}% dhaan. Ore path-a nambuvadhu safe illa; naal vaari chances paarunga.`)}</div>`;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },

  { t: 'Emission explorer: how the decoded path changes', tag: 'Problem 2',
    intro: { word: 'Emission probabilities decide how much each observation "votes"', plain: 'If walking almost always means Sunny, a walk is strong evidence. If every activity is equally likely in any weather, the activities say nothing and only the transitions decide.',
      maths: `Day-wise chance of rain ${T(R`\gamma_t(R) = \frac{\alpha_t(R)\,\beta_t(R)}{P(O\mid\lambda)}`)}; Viterbi path ${T(R`Q^* = \arg\max_Q P(O, Q\mid\lambda)`)}. Both change with ${T('B')}.`,
      ml: 'In POS tagging, an unambiguous word ("the") fixes its tag; an ambiguous word ("book": noun or verb) is decided by its neighbours through A.',
      eg: 'For walk walk shop clean clean shop walk with our model, Viterbi gives S S R R R R S.',
      tg: { plain: 'Walk na kittatthatta eppovum Sunny-na, walk strong evidence. Endha weather-layum ella activity-um same likely-na, activities edhuvum sollaadhu; transitions mattum decide pannum.',
        maths: `Naal vaari mazhai chance ${T(R`\gamma_t(R) = \frac{\alpha_t(R)\,\beta_t(R)}{P(O\mid\lambda)}`)}; Viterbi path ${T(R`Q^* = \arg\max_Q P(O, Q\mid\lambda)`)}. Rendum ${T('B')}-oda maarum.`,
        ml: 'POS tagging-la, ore artham irukura word ("the") adhoda tag-a fix pannum; rendu artham word ("book": noun illa verb) pakkathu words A vazhiya decide pannum.',
        eg: 'walk walk shop clean clean shop walk-ku namma model-la Viterbi S S R R R R S kudukkum.' } },
    say: 'The 7 observations are fixed. Move <b>P(walk | Sunny)</b> and <b>P(clean | Rainy)</b> (the other activities share the rest). The dots are the day-wise chance of rain; the letters are the Viterbi path. Days in the middle (red) zone are a coin toss.',
    say_tg: '7 observations fixed. <b>P(walk | Sunny)</b>, <b>P(clean | Rainy)</b>-a nagatthunga (matha activities meedhiya share pannum). Dots = naal vaari mazhai chance; letters = Viterbi path. Naduvula (red) zone-la irukura naatkal coin toss maadhiri.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('clear: chance below 0.2 or above 0.8', 'theliva: chance 0.2-ku keezha illa 0.8-ku mela')}</span><span class="z-mid">⚠ ${L2('leaning', 'oru pakkam saayudhu')}</span><span class="z-bad">❌ ${L2('coin toss (0.35–0.65): not safe to label', 'coin toss (0.35–0.65): label panna safe illa')}</span></div></div>
        <div><div class="sl"></div><div class="chips7"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Decoded path for other values of P(walk | Sunny) (impact table)', 'P(walk | Sunny) vera values-ku decoded path (impact table)')}</div><div class="imp"></div>`;
      const O7 = [0, 0, 1, 2, 2, 1, 0]; let sw = 0.6, rc = 0.5;
      const Bof = (sw, rc) => [[(1 - rc) * 0.2, (1 - rc) * 0.8, rc], [sw, (1 - sw) * 0.75, (1 - sw) * 0.25]];
      const solve = (sw, rc) => { const Bm = Bof(sw, rc), fw = forward(PI, A, Bm, O7), bw = backward(PI, A, Bm, O7), P = fw[6][0] + fw[6][1], vt = viterbi(PI, A, Bm, O7);
        return { Bm, P, vt, g: fw.map((a, t) => a[0] * bw[t][0] / P) }; };
      const HB = [{ y1: 0, y2: 0.2, color: '#0f766e' }, { y1: 0.2, y2: 0.35, color: '#d97706' }, { y1: 0.35, y2: 0.65, color: '#c9403a', label: '❌ coin toss' }, { y1: 0.65, y2: 0.8, color: '#d97706' }, { y1: 0.8, y2: 1, color: '#0f766e', label: '✅ Rainy' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0.5, 7.5], y: [0, 1], xlabel: 'day t (walk walk shop clean clean shop walk)', ylabel: 'P(Rainy on day t | O)', hbands: HB });
      const drawOf = s => ({ points: s.g.map((v, t) => ({ x: t + 1, y: v, color: SCOL[s.vt.path[t]], label: SS[s.vt.path[t]] })), segs: s.g.slice(1).map((v, t) => ({ x1: t + 1, y1: s.g[t], x2: t + 2, y2: v, color: '#667085', width: 2 })) });
      const unsure = s => s.g.filter(v => v > 0.35 && v < 0.65).length;
      const go = () => {
        const s = solve(sw, rc);
        pl.draw(drawOf(s));
        el.querySelector('.chips7').innerHTML = `<div class="balls" style="gap:6px;flex-wrap:wrap">${O7.map((o, t) => `<span style="display:inline-block;padding:4px 8px;border-radius:8px;border:2px solid ${SCOL[s.vt.path[t]]};text-align:center">${OICON[o]}<br><b>${ICON[s.vt.path[t]]}</b></span>`).join('')}</div>`;
        const u = unsure(s);
        el.querySelector('.zv').innerHTML = u === 0 ? `<div class="zverdict z-ok">${L2('✅ <b>Every day is clear</b>: the activities carry enough evidence. Safe to label each day.', '✅ <b>Ella naalum theliva irukku</b>: activities-la podhumaana evidence irukku. Ovvoru naalaiyum label panna safe.')}</div>`
          : u <= 2 ? `<div class="zverdict z-mid">${L2(`⚠ <b>${u} day(s) are a coin toss.</b> The Viterbi letter there is a weak guess.`, `⚠ <b>${u} naal coin toss maadhiri.</b> Anga Viterbi letter weak guess.`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ <b>${u} days are a coin toss.</b> The emissions are too weak; the path is decided mostly by A. Not safe to trust the labels.`, `❌ <b>${u} naal coin toss.</b> Emissions romba weak; path perumbaalum A-vaal decide aagudhu. Labels-a nambuvadhu safe illa.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `${tex(`b_R = (${s.Bm[0].map(fx).join(',\\ ')}),\\quad b_S = (${s.Bm[1].map(fx).join(',\\ ')})`)}${tex(`P(O\\mid\\lambda) = ${fxT(s.P)},\\quad P^* = ${fxT(s.vt.best)}`)}<p class="stepinfo">${L2('Viterbi path', 'Viterbi path')}: <b>${s.vt.path.map(q => SS[q]).join(' ')}</b> · ${L2('best path share of P(O)', 'P(O)-la best path share')}: ${(s.vt.best / s.P * 100).toFixed(1)}%</p>`;
        const ROWS = [0.2, 0.4, 0.6, 0.8], near = ROWS.reduce((p, r) => Math.abs(r - sw) < Math.abs(p - sw) ? r : p);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>P(walk | Sunny)</th><th>${L2('Viterbi path', 'Viterbi path')}</th><th>${L2('best-path share', 'best-path share')}</th><th>${L2('coin-toss days', 'coin-toss naatkal')}</th><th>zone</th></tr>${ROWS.map(r => { const q = solve(r, rc), uu = unsure(q); return `<tr class="${r === near ? 'cur' : ''}"><td>${r}</td><td>${q.vt.path.map(x => SS[x]).join(' ')}</td><td>${(q.vt.best / q.P * 100).toFixed(1)}%</td><td>${uu}</td><td>${uu === 0 ? '✅' : uu <= 2 ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'P(walk | Sunny)', min: 0.1, max: 0.9, step: 0.01, value: sw, onInput: v => { sw = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'P(clean | Rainy)', min: 0.1, max: 0.9, step: 0.01, value: rc, onInput: v => { rc = v; go(); } });
      go();
      const sD = solve(0.6, 0.5), sS = solve(0.9, 0.9), sW = solve(0.35, 0.35);
      const pstr = s => s.vt.path.map(q => SS[q]).join(' ');
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2(`<b>1 · Our model.</b> Walks pull towards Sunny, cleaning towards Rainy. Viterbi: <b>${pstr(sD)}</b>.`, `<b>1 · Namma model.</b> Walk Sunny pakkam, clean Rainy pakkam izhukkum. Viterbi: <b>${pstr(sD)}</b>.`), tex: R`b_S(\text{walk}) = 0.6,\quad b_R(\text{clean}) = 0.5`, draw: drawOf(sD) },
        { t: L2(`<b>2 · Strong evidence.</b> With 0.9 and 0.9 every activity almost names the weather; the dots go to the ✅ zones. Path: <b>${pstr(sS)}</b>.`, `<b>2 · Strong evidence.</b> 0.9, 0.9-la ovvoru activity-um kittatthatta weather-a sollidum; dots ✅ zones-ku pogum. Path: <b>${pstr(sS)}</b>.`), tex: R`b_S(\text{walk}) = 0.9,\quad b_R(\text{clean}) = 0.9`, draw: drawOf(sS) },
        { t: L2(`<b>3 · Weak evidence.</b> With 0.35 and 0.35 the rows of B are almost flat; the dots crowd into the coin-toss zone and A decides. Path: <b>${pstr(sW)}</b>.`, `<b>3 · Weak evidence.</b> 0.35, 0.35-la B rows kittatthatta flat; dots coin-toss zone-la koodudhu, A decide pannudhu. Path: <b>${pstr(sW)}</b>.`), tex: R`b_S(\text{walk}) = 0.35,\quad b_R(\text{clean}) = 0.35`, draw: drawOf(sW) },
        { t: L2('<b>4 · Where the dots come from.</b> Forward covers the past, backward the future; together they give the chance of each state on each day.', '<b>4 · Dots enga irundhu varudhu.</b> Forward past-a, backward future-a cover pannum; rendum serndhu ovvoru naalum ovvoru state chance kudukkum.'), tex: R`\gamma_t(R) = \frac{\alpha_t(R)\,\beta_t(R)}{\alpha_t(R)\beta_t(R) + \alpha_t(S)\beta_t(S)}`, draw: drawOf(sD) },
        { t: L2('<b>5 · Viterbi is one whole path.</b> The letters come from the single best path; the dots are day-by-day. They usually agree, but a letter on a coin-toss dot is a weak guess.', '<b>5 · Viterbi ore full path.</b> Letters ore best path-la irundhu; dots naal vaari. Perumbaalum ottu pogum, aana coin-toss dot mela irukura letter weak guess.'), tex: R`Q^* = \arg\max_Q P(O, Q\mid\lambda) \;\ne\; \text{the best state of each day (in general)}`, draw: drawOf(sD) },
      ], { title: L2('How emissions move the decoded path (step by step)', 'Emissions decoded path-a epdi nagarthudhu (step by step)'), onEnd: go });
    } },

  { t: 'Learning by counting: your diary', tag: 'Problem 3',
    intro: { word: 'Maximum-likelihood estimates by counting', plain: 'When the hidden states are written down, the best A, B and π are just fractions of counts: how often each move and each activity happened.',
      maths: `${T(R`\hat a_{ij} = \frac{n(i\to j)}{\sum_k n(i\to k)}`)}, ${T(R`\hat b_j(k) = \frac{n(j,k)}{n(j)}`)}, ${T(R`\hat\pi_i = \frac{n(\text{start } i)}{\#\text{seq}}`)}. Add-one smoothing: add 1 to every count first.`,
      ml: 'POS taggers are trained exactly like this from a tagged corpus. Baum–Welch does the same with expected counts when the states are not written down.',
      eg: 'Meena\'s diary: â_RR = 4/6 = 0.667, b̂_R(clean) = 4/8 = 0.5.',
      tg: { plain: 'Hidden states ezhudhi vecha, best A, B, π = counts-oda fractions dhaan: ovvoru move-um, ovvoru activity-um evlo dhadava nadandhuchu.',
        maths: `${T(R`\hat a_{ij} = \frac{n(i\to j)}{\sum_k n(i\to k)}`)}, ${T(R`\hat b_j(k) = \frac{n(j,k)}{n(j)}`)}, ${T(R`\hat\pi_i = \frac{n(\text{start } i)}{\#\text{seq}}`)}. Add-one smoothing: modhalla ovvoru count-kkum 1 add.`,
        ml: 'POS taggers tagged corpus-la irundhu idhe maadhiri train aagum. States ezhudhalaana Baum–Welch expected counts-oda idhe pannum.',
        eg: 'Meena diary: â_RR = 4/6 = 0.667, b̂_R(clean) = 4/8 = 0.5.' } },
    say: 'Each line is one sequence of days written as <code>state:activity</code> (R or S; walk, shop or clean). Edit the diary or add lines. You see every count, every fraction, the row checks, and a verdict on whether there is enough data. Tick <b>add-one smoothing</b> to remove zero probabilities.',
    say_tg: 'Ovvoru line-um oru sequence, naatkal <code>state:activity</code>-aa (R illa S; walk, shop illa clean). Diary-a edit pannunga illa lines add pannunga. Ovvoru count, fraction, row check, podhumaana data irukkaa nu verdict — ellam varum. Zero probabilities poga <b>add-one smoothing</b> tick pannunga.',
    widget(el){
      el.innerHTML = `<div class="calcin"><label style="grid-column:1/-1">${L2('Diary (one sequence per line)', 'Diary (oru line-ku oru sequence)')}<textarea rows="4" class="diary" style="width:100%;font-family:var(--mono)">${DIARY.join('\n')}</textarea></label><label><input type="checkbox" class="sm"> ${L2('add-one smoothing', 'add-one smoothing')}</label></div><div class="zv"></div><div class="mlwork"></div><div class="outlab">${L2('How much data each row has (impact table)', 'Ovvoru row-kkum evlo data (impact table)')}</div><div class="imp"></div>`;
      const go = () => {
        const lines = el.querySelector('.diary').value.split('\n').filter(l => l.trim()), add = el.querySelector('.sm').checked ? 1 : 0;
        const c = countDiary(lines, add), box = el.querySelector('.mlwork');
        if (!c.st[0] && !c.st[1]){ box.innerHTML = `<div class="warn">${L2('Write days like R:clean S:walk, one sequence per line.', 'R:clean S:walk maadhiri naatkal ezhudhunga, oru line-ku oru sequence.')}</div>`; el.querySelector('.zv').innerHTML = ''; el.querySelector('.imp').innerHTML = ''; return; }
        const frac = (n, row) => { const t = row.reduce((a, b) => a + b + add, 0); return t ? `\\tfrac{${n + add}}{${t}} = ${f3((n + add) / t)}` : '\\text{no data}'; };
        let h = `<ol class="mh-steps"><li><div class="mh-st">${L2('Start states', 'Start states')} (${c.st[0] + c.st[1]} ${L2('sequences', 'sequences')}):</div><div class="mh-sm">${tex(`\\hat\\pi_R = ${frac(c.st[0], c.st)},\\quad \\hat\\pi_S = ${frac(c.st[1], c.st)}`)}</div></li>`;
        [0, 1].forEach(i => { h += `<li><div class="mh-st">${L2(`Moves out of ${ST[i]}`, `${ST[i]}-la irundhu moves`)}: ${SS[i]}→R ${c.tr[i][0]}, ${SS[i]}→S ${c.tr[i][1]}</div><div class="mh-sm">${tex(`\\hat a_{${SS[i]}R} = ${frac(c.tr[i][0], c.tr[i])},\\quad \\hat a_{${SS[i]}S} = ${frac(c.tr[i][1], c.tr[i])}`)}</div></li>`; });
        [0, 1].forEach(j => { h += `<li><div class="mh-st">${L2(`${ST[j]} days`, `${ST[j]} naatkal`)}: walk ${c.em[j][0]}, shop ${c.em[j][1]}, clean ${c.em[j][2]}</div><div class="mh-sm">${tex(OB.map((o, k) => `\\hat b_${SS[j]}(\\text{${o}}) = ${frac(c.em[j][k], c.em[j])}`).join(',\\ '))}</div></li>`; });
        h += `</ol><p class="stepinfo">${L2('Row checks', 'Row checks')}: ${[c.pi, ...c.A, ...c.B].map(r => f3(r.reduce((a, b) => a + b, 0))).join(', ')} ${L2('(each should be 1)', '(ovvonnum 1 aaganum)')}</p>`;
        box.innerHTML = h;
        const rows = [[L2('moves out of Rainy', 'Rainy-la irundhu moves'), c.tr[0]], [L2('moves out of Sunny', 'Sunny-la irundhu moves'), c.tr[1]], [L2('Rainy days', 'Rainy naatkal'), c.em[0]], [L2('Sunny days', 'Sunny naatkal'), c.em[1]]];
        const tot = r => r.reduce((a, b) => a + b, 0), zone = n => n >= 20 ? 'ok' : n >= 5 ? 'mid' : 'bad';
        const minT = Math.min(...rows.map(r => tot(r[1]))), zeros = !add && [...c.tr, ...c.em].some(r => r.some(x => x === 0));
        el.querySelector('.zv').innerHTML = zone(minT) === 'ok' && !zeros ? `<div class="zverdict z-ok">${L2('✅ <b>Enough data</b>: every row has at least 20 counts and no zero. Safe to use these estimates.', '✅ <b>Podhumaana data</b>: ovvoru row-layum kuraindhadhu 20 counts, zero illa. Indha estimates use panna safe.')}</div>`
          : zone(minT) === 'bad' ? `<div class="zverdict z-bad">${L2(`❌ <b>Too little data</b>: one row has only ${minT} counts. One more diary line could change the estimates a lot. Not safe.${zeros ? ' Some probabilities are exactly 0: tick add-one smoothing.' : ''}`, `❌ <b>Romba kammi data</b>: oru row-la ${minT} counts dhaan. Innum oru diary line estimates-a romba maathidum. Safe illa.${zeros ? ' Sila probabilities sariyaa 0: add-one smoothing tick pannunga.' : ''}`)}</div>`
          : `<div class="zverdict z-mid">${L2(`⚠ <b>Some data</b> (smallest row ${minT} counts). The estimates are rough.${zeros ? ' A zero count makes a probability 0: any sequence that needs it gets P(O) = 0. Try add-one smoothing.' : ''}`, `⚠ <b>Konjam data</b> (chinna row ${minT} counts). Estimates rough-aa irukkum.${zeros ? ' Zero count probability-a 0 aakkum: adhu venum-na endha sequence-kkum P(O) = 0. Add-one smoothing try pannunga.' : ''}`)}</div>`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>${L2('row', 'row')}</th><th>${L2('counts', 'counts')}</th><th>${L2('total', 'total')}</th><th>${L2('zeros?', 'zeros?')}</th><th>zone</th></tr>${rows.map(([n, r]) => `<tr class="${tot(r) === minT ? 'cur' : ''}"><td>${n}</td><td>${r.join(', ')}</td><td>${tot(r)}</td><td>${r.some(x => x === 0) ? (add ? L2('smoothed', 'smooth aachu') : L2('yes', 'aamaa')) : L2('no', 'illa')}</td><td>${{ ok: '✅', mid: '⚠', bad: '❌' }[zone(tot(r))]}</td></tr>`).join('')}</table>`;
      };
      el.querySelector('.diary').oninput = go; el.querySelector('.sm').onchange = go;
      go();
    } },
 ],

 examples: [
  { t: 'Markov chain: probability of a week, and a simulated week', kind: 'Data written in the code',
    say: 'The weather chain is <b>written into the code</b>. <code>seq_prob</code> multiplies the start chance by one transition per day. Then a random generator with a <b>fixed seed</b> simulates a week (the same week every run), and the last loop shows the chance of rain settling at 4/7 = 0.5714.',
    say_tg: 'Weather chain <b>code-laye ezhudhirukku</b>. <code>seq_prob</code> start chance-a ovvoru naalukkum oru transition-aal multiply pannum. Appuram <b>fixed seed</b> random generator oru vaaram simulate pannum (ovvoru run-um adhe vaaram), kadaisi loop mazhai chance 4/7 = 0.5714-la settle aagradha kaattum.',
    code: `import numpy as np

states = ["Rainy", "Sunny"]
pi = [0.6, 0.4]
A = [[0.7, 0.3],
     [0.4, 0.6]]

def seq_prob(seq):
    p = pi[seq[0]]
    for t in range(1, len(seq)):
        p = p * A[seq[t - 1]][seq[t]]
    return p

print("Rows add to 1:", [round(sum(row), 10) for row in A])
print("P(Sunny, Sunny, Rainy, Rainy) =", round(seq_prob([1, 1, 0, 0]), 4))
print("P(Rainy, Rainy, Sunny, Sunny) =", round(seq_prob([0, 0, 1, 1]), 4))

rng = np.random.default_rng(7)
day = 0 if rng.random() < pi[0] else 1
week = [day]
for t in range(6):
    day = 0 if rng.random() < A[day][0] else 1
    week.append(day)
print("Simulated week:", [states[d][0] for d in week])

dist = np.array(pi)
for n in range(1, 7):
    print("Day", n, "P(Rainy) =", round(dist[0], 4))
    dist = dist @ np.array(A)`,
    vars: [['pi', 'chances of Rainy and Sunny on day 1', 'written in the code', 'π = (0.6, 0.4)'], ['A', 'transition matrix: row = today, column = tomorrow', 'written in the code', 'A'], ['seq', 'a weather sequence as numbers (0 = Rainy, 1 = Sunny)', 'the argument of seq_prob', 'q₁ … q_T'], ['p', 'chance of the sequence so far', 'starts at pi[seq[0]], × one A entry per day', '0.4 → 0.24 → 0.096 → 0.0672'], ['rng', 'random number generator with seed 7', '<code>np.random.default_rng(7)</code>', '—'], ['week', 'the simulated states for 7 days', 'each day: Rainy if a random number < A[day][0]', 'one possible Q'], ['dist', 'chances of Rainy and Sunny on day n', '<code>dist @ A</code> each day', 'p_{n+1} = p_n A']],
    vars_tg: [['day 1-la Rainy, Sunny chances', 'code-la ezhudhirukku'], ['transition matrix: row = inniki, column = naalaikku', 'code-la ezhudhirukku'], ['numbers-aa oru weather sequence (0 = Rainy, 1 = Sunny)', 'seq_prob-oda argument'], ['ippo varaikkum sequence chance', 'pi[seq[0]]-la start, ovvoru naalum oru A entry-aal ×'], ['seed 7 random number generator', '<code>np.random.default_rng(7)</code>'], ['7 naal simulate panna states', 'ovvoru naalum: random number < A[day][0] na Rainy'], ['naal n-la Rainy, Sunny chances', 'ovvoru naalum <code>dist @ A</code>']],
    help: { problem: 'For the weather chain (π = (0.6, 0.4), A = [[0.7, 0.3], [0.4, 0.6]]) find P(S, S, R, R) and P(R, R, S, S), simulate a week, and show the chance of rain on days 1 to 6.',
      formulas: [[R`P(q_1,\ldots,q_T) = \pi_{q_1}\prod_{t=2}^T a_{q_{t-1}q_t}`, ph('chance of a state sequence', 'state sequence-oda chance')], [R`p_{n+1} = p_n A`, ph('distribution of the next day', 'adutha naal distribution')]],
      symbols: [['pi', ph('start chances', 'start chances'), '(0.6, 0.4)'], ['A', ph('transition matrix', 'transition matrix'), '[[0.7, 0.3], [0.4, 0.6]]'], ['dist', ph('chances on day n', 'naal n-la chances'), '(0.6, 0.4) on day 1']],
      steps: [['S, S, R, R:', R`0.4 \times 0.6 \times 0.4 \times 0.7 = 0.0672`], ['R, R, S, S:', R`0.6 \times 0.7 \times 0.3 \times 0.6 = 0.0756`], ['Days 1 to 3:', R`0.6,\ 0.58,\ 0.574`], ['Days 4 to 6 approach 4/7:', R`0.5722,\ 0.5717,\ 0.5715 \to 0.5714`]],
      answer: 'P(S, S, R, R) = 0.0672, P(R, R, S, S) = 0.0756; the chance of rain settles at 0.5714.',
      tg: { problem: 'Weather chain-ku (π = (0.6, 0.4), A = [[0.7, 0.3], [0.4, 0.6]]) P(S, S, R, R), P(R, R, S, S) kandupidichu, oru vaaram simulate panni, day 1 to 6 mazhai chance kaattunga.',
        steps: ['S, S, R, R:', 'R, R, S, S:', 'Days 1 to 3:', 'Days 4 to 6 4/7 kitta pogudhu:'],
        answer: 'P(S, S, R, R) = 0.0672, P(R, R, S, S) = 0.0756; mazhai chance 0.5714-la settle aagudhu.' } } },

  { t: 'Brute force: P(O) by listing every hidden path', kind: 'Data written in the code',
    say: 'The HMM is <b>written into the code</b>. <code>product([0, 1], repeat=3)</code> lists all 2³ = 8 hidden paths. For each path the program multiplies the 6 numbers π b a b a b, prints it, adds it to the total and remembers the largest. Press <b>Trace step by step</b> to watch <code>p</code> grow for one path.',
    say_tg: 'HMM <b>code-laye ezhudhirukku</b>. <code>product([0, 1], repeat=3)</code> 2³ = 8 hidden paths-ayum list pannum. Ovvoru path-kkum program π b a b a b aaru numbers-a multiply panni, print panni, total-la add panni, periyadha nyaabagam vechukkum. Oru path-ku <code>p</code> valarradha paakka <b>Trace step by step</b> press pannunga.',
    code: `from itertools import product

states = ["R", "S"]
words = {"walk": 0, "shop": 1, "clean": 2}
pi = [0.6, 0.4]
A = [[0.7, 0.3], [0.4, 0.6]]
B = [[0.1, 0.4, 0.5],
     [0.6, 0.3, 0.1]]
obs = [words[w] for w in ["walk", "shop", "clean"]]

total = 0
best, best_p = None, 0
for path in product([0, 1], repeat=len(obs)):
    p = pi[path[0]] * B[path[0]][obs[0]]
    for t in range(1, len(obs)):
        p = p * A[path[t - 1]][path[t]] * B[path[t]][obs[t]]
    total = total + p
    print("".join(states[s] for s in path), round(p, 6))
    if p > best_p:
        best, best_p = path, p
print("Number of paths:", 2 ** len(obs))
print("P(O | lambda) =", round(total, 6))
print("Most likely path:", "".join(states[s] for s in best), round(best_p, 6))`,
    vars: [['obs', 'observations as numbers', 'the dictionary turns words into 0, 1, 2', '[0, 1, 2] = walk, shop, clean'], ['path', 'one hidden path (a tuple of states)', '<code>product</code> gives all 8 in turn', 'Q, e.g. (1, 0, 0) = S R R'], ['p', 'P(O, Q | λ) for this path', 'π b, then × a b for each next day', '0.01344 for S R R'], ['total', 'sum over the paths so far', 'adds every p', 'P(O | λ) = 0.033612 at the end'], ['best, best_p', 'the largest path so far and its p', 'replaced when p > best_p', 'S R R, 0.01344']],
    vars_tg: [['numbers-aa observations', 'dictionary words-a 0, 1, 2-aa maathum'], ['oru hidden path (states tuple)', '<code>product</code> 8-ayum onnu onnaa kudukkum'], ['indha path-ku P(O, Q | λ)', 'π b, appuram ovvoru adutha naalukkum × a b'], ['ippo varaikkum paths sum', 'ovvoru p-ayum add pannum'], ['ippo varaikkum periya path, adhoda p', 'p > best_p-na maathum']],
    help: { problem: 'For O = walk, shop, clean and our HMM, list all 8 hidden paths with P(O, Q | λ), add them to get P(O | λ), and find the most likely path.',
      formulas: [[R`P(O\mid\lambda) = \sum_Q \pi_{q_1}b_{q_1}(o_1)\prod_{t\ge2}a_{q_{t-1}q_t}b_{q_t}(o_t)`, ph('brute-force evaluation', 'brute-force evaluation')]],
      symbols: [['path', ph('one hidden path', 'oru hidden path'), '(0, 0, 0) … (1, 1, 1)'], ['p', ph('joint probability of the path and O', 'path, O-oda joint probability'), 'one row of the table'], ['total', ph('P(O | λ) being added up', 'add aagitirukura P(O | λ)'), '0.033612']],
      steps: [['R R R:', R`0.6(0.1)(0.7)(0.4)(0.7)(0.5) = 0.00588`], ['S R R:', R`0.4(0.6)(0.4)(0.4)(0.7)(0.5) = 0.01344`], ['S S R:', R`0.4(0.6)(0.6)(0.3)(0.4)(0.5) = 0.00864`], ['All 8 added:', R`P(O\mid\lambda) = 0.033612`], ['Largest:', R`S\,R\,R,\ 0.01344`]],
      answer: 'P(O | λ) = 0.033612; most likely path S R R (0.01344).',
      tg: { problem: 'O = walk, shop, clean, namma HMM-ku 8 hidden paths-ayum P(O, Q | λ)-oda list panni, add panni P(O | λ), romba likely path kandupidinga.',
        steps: ['R R R:', 'S R R:', 'S S R:', '8-um add panna:', 'Periyadhu:'],
        answer: 'P(O | λ) = 0.033612; romba likely path S R R (0.01344).' } } },

  { t: 'The forward algorithm with numpy', kind: 'Library: numpy',
    say: 'With <b>numpy</b> one trellis column is one array. <code>alpha @ A</code> does the Σ over the previous states for every j at once, and <code>* B[:, obs[t]]</code> multiplies by the emissions. Three lines replace the 8-path loop, and the cost grows only like N²T.',
    say_tg: '<b>numpy</b>-la oru trellis column = oru array. <code>alpha @ A</code> ella j-kkum munnaadi states mela Σ-a ore dhadava pannum, <code>* B[:, obs[t]]</code> emissions-aal multiply pannum. Moonu lines 8-path loop-a replace pannum, cost N²T maadhiri dhaan valarum.',
    code: `import numpy as np

pi = np.array([0.6, 0.4])
A = np.array([[0.7, 0.3],
              [0.4, 0.6]])
B = np.array([[0.1, 0.4, 0.5],
              [0.6, 0.3, 0.1]])
obs = [0, 1, 2]                      # walk, shop, clean

alpha = pi * B[:, obs[0]]
print("t = 1  alpha =", alpha.round(6))
for t in range(1, len(obs)):
    alpha = (alpha @ A) * B[:, obs[t]]
    print("t =", t + 1, " alpha =", alpha.round(6))
print("P(O | lambda) =", round(alpha.sum(), 6))

longer = [0, 0, 1, 2, 2, 1]
a = pi * B[:, longer[0]]
for o in longer[1:]:
    a = (a @ A) * B[:, o]
print("P(walk walk shop clean clean shop) =", round(a.sum(), 8))`,
    vars: [['pi, A, B', 'the model λ as numpy arrays', 'written in the code', 'λ = (A, B, π)'], ['B[:, k]', 'column k of B: emission of symbol k from every state', 'numpy slicing', 'b_R(k), b_S(k)'], ['alpha', 'one column of the trellis', '<code>pi * B[:, obs[0]]</code>, then <code>(alpha @ A) * B[:, obs[t]]</code>', 'α₁ = (0.06, 0.24), α₂ = (0.0552, 0.0486), α₃ = (0.02904, 0.004572)'], ['alpha @ A', 'Σ_i α(i) a_ij for every j', 'vector × matrix', '(0.138, 0.162) at t = 2'], ['alpha.sum()', 'P(O | λ)', 'adds the last column', '0.033612']],
    vars_tg: [['model λ numpy arrays-aa', 'code-la ezhudhirukku'], ['B-oda column k: ella state-la irundhum symbol k emission', 'numpy slicing'], ['trellis-oda oru column', '<code>pi * B[:, obs[0]]</code>, appuram <code>(alpha @ A) * B[:, obs[t]]</code>'], ['ovvoru j-kkum Σ_i α(i) a_ij', 'vector × matrix'], ['P(O | λ)', 'kadaisi column-a add pannum']],
    help: { problem: 'Compute the forward table for walk, shop, clean with numpy, then P(O | λ) for the longer sequence walk walk shop clean clean shop.',
      formulas: [[R`\alpha_t = (\alpha_{t-1} A) \odot b(o_t)`, ph('the forward step in vector form (⊙ = element-wise product)', 'vector form-la forward step (⊙ = element-wise product)')]],
      symbols: [['alpha', ph('the current trellis column', 'ippo irukura trellis column'), '(0.06, 0.24) at t = 1'], ['@', ph('matrix multiplication', 'matrix multiplication'), 'alpha @ A']],
      steps: [['t = 1:', R`\alpha_1 = (0.6, 0.4)\odot(0.1, 0.6) = (0.06, 0.24)`], ['t = 2:', R`\alpha_1A = (0.138, 0.162),\ \ \alpha_2 = (0.138, 0.162)\odot(0.4, 0.3) = (0.0552, 0.0486)`], ['t = 3:', R`\alpha_2A = (0.05808, 0.04572),\ \ \alpha_3 = (0.02904, 0.004572)`], ['Sum:', R`P(O\mid\lambda) = 0.033612`], ['Longer sequence (6 days):', R`P = 0.00163400`]],
      answer: 'P(walk, shop, clean) = 0.033612; P(walk walk shop clean clean shop) = 0.001634.',
      tg: { problem: 'numpy vechu walk, shop, clean-ku forward table, appuram walk walk shop clean clean shop neela sequence-ku P(O | λ) kandupidinga.',
        steps: ['t = 1:', 't = 2:', 't = 3:', 'Sum:', 'Neela sequence (6 naal):'],
        answer: 'P(walk, shop, clean) = 0.033612; P(walk walk shop clean clean shop) = 0.001634.' } } },

  { t: 'Viterbi with back-pointers and backtracking', kind: 'Library: numpy',
    say: '<code>delta</code> is the Viterbi table and <code>back</code> the table of back-pointers ψ. For every day and state the program takes the candidates <code>delta[t-1] * A[:, j]</code>, stores the <b>argmax</b> and the <b>max</b>. At the end it starts from the best last state and walks the pointers back.',
    say_tg: '<code>delta</code> = Viterbi table, <code>back</code> = back-pointers ψ table. Ovvoru naal, state-kkum program candidates <code>delta[t-1] * A[:, j]</code> eduthu, <b>argmax</b>-um <b>max</b>-um store pannum. Kadaisiya best last state-la start panni pointers-a pinnaadi follow pannum.',
    code: `import numpy as np

names = ["Rainy", "Sunny"]
pi = np.array([0.6, 0.4])
A = np.array([[0.7, 0.3], [0.4, 0.6]])
B = np.array([[0.1, 0.4, 0.5], [0.6, 0.3, 0.1]])
obs = [0, 1, 2]                      # walk, shop, clean
T, N = len(obs), 2

delta = np.zeros((T, N))
back = np.zeros((T, N), dtype=int)
delta[0] = pi * B[:, obs[0]]
for t in range(1, T):
    for j in range(N):
        cand = delta[t - 1] * A[:, j]
        back[t, j] = np.argmax(cand)
        delta[t, j] = cand.max() * B[j, obs[t]]
print("delta =")
print(delta.round(6))
print("back-pointers =", back[1:].tolist())

path = [int(np.argmax(delta[T - 1]))]
for t in range(T - 1, 0, -1):
    path.insert(0, int(back[t, path[0]]))
print("Best path:", [names[s] for s in path])
print("Its probability:", round(delta[T - 1].max(), 6))`,
    vars: [['delta', 'Viterbi table: best-path chance ending in each state', 'row 0 = π b; later rows = max(candidates) × b', '[[0.06, 0.24], [0.0384, 0.0432], [0.01344, 0.002592]]'], ['back', 'back-pointer table ψ', '<code>np.argmax(cand)</code>', 'ψ₂ = (S, S), ψ₃ = (R, S)'], ['cand', 'δ_{t−1}(i) a_ij for every i', '<code>delta[t - 1] * A[:, j]</code>', '(0.042, 0.096) for t = 2, j = R'], ['path', 'the best path, built from the end', 'argmax of the last row, then <code>insert(0, …)</code>', 'S R R'], ['delta[T-1].max()', 'probability of the best path', 'the larger number in the last row', 'P* = 0.01344']],
    vars_tg: [['Viterbi table: ovvoru state-la mudiyura best-path chance', 'row 0 = π b; adutha rows = max(candidates) × b'], ['back-pointer table ψ', '<code>np.argmax(cand)</code>'], ['ovvoru i-kkum δ_{t−1}(i) a_ij', '<code>delta[t - 1] * A[:, j]</code>'], ['best path, kadaisila irundhu build', 'last row argmax, appuram <code>insert(0, …)</code>'], ['best path probability', 'last row-la periya number']],
    help: { problem: 'Find the most likely weather for walk, shop, clean with Viterbi, showing the δ table and the back-pointers.',
      formulas: [[R`\delta_t(j) = \max_i \delta_{t-1}(i)a_{ij}\; b_j(o_t),\ \ \psi_t(j) = \arg\max_i \delta_{t-1}(i)a_{ij}`, ph('Viterbi recursion', 'Viterbi recursion')]],
      symbols: [['delta', ph('Viterbi table', 'Viterbi table'), 'T × N'], ['back', ph('back-pointers', 'back-pointers'), 'T × N'], ['path', ph('decoded hidden states', 'decode panna hidden states'), '[1, 0, 0]']],
      steps: [['Row 1:', R`\delta_1 = (0.06,\ 0.24)`], ['Row 2:', R`\delta_2 = (0.096 \times 0.4,\ 0.144 \times 0.3) = (0.0384,\ 0.0432),\ \psi_2 = (S, S)`], ['Row 3:', R`\delta_3 = (0.02688 \times 0.5,\ 0.02592 \times 0.1) = (0.01344,\ 0.002592),\ \psi_3 = (R, S)`], ['Backtrack:', R`q_3^* = R,\ q_2^* = \psi_3(R) = R,\ q_1^* = \psi_2(R) = S`]],
      answer: "Best path ['Sunny', 'Rainy', 'Rainy'], probability 0.01344.",
      tg: { problem: 'walk, shop, clean-ku Viterbi vechu romba likely weather kandupidinga; δ table, back-pointers kaattunga.',
        steps: ['Row 1:', 'Row 2:', 'Row 3:', 'Backtrack:'],
        answer: "Best path ['Sunny', 'Rainy', 'Rainy'], probability 0.01344." } } },

  { t: 'Real world: learn from Meena\'s diary, then decode what she tells you', kind: 'Data typed by the user', input: 'walk shop clean',
    table: `<table class="t"><tr><th>Diary line (state:activity)</th></tr>${DIARY.map(l => `<tr><td><code>${l}</code></td></tr>`).join('')}</table>`,
    say: 'Meena kept a diary with the real weather for 14 days. The program <b>learns π, A and B by counting</b>, then reads what she did this week with <code>input()</code> and prints P(O) (forward) and the most likely weather (Viterbi). Change the Input box (try <code>clean clean walk walk</code>) and run again.',
    say_tg: 'Meena 14 naal unmaiyaana weather-oda diary ezhudhinaanga. Program <b>counting vechu π, A, B kathukkum</b>, appuram indha vaaram avanga enna pannaanga nu <code>input()</code>-la padichu P(O) (forward), romba likely weather (Viterbi) print pannum. Input box-a maathi (<code>clean clean walk walk</code> try pannunga) thirumba run pannunga.',
    code: `diary = [
    "R:clean R:clean R:shop S:walk S:walk",
    "S:walk S:shop R:clean R:walk R:shop",
    "R:shop S:walk S:clean R:clean",
]
states = ["R", "S"]
acts = ["walk", "shop", "clean"]

start = [0, 0]
trans = [[0, 0], [0, 0]]
emit = [[0, 0, 0], [0, 0, 0]]
for line in diary:
    days = [d.split(":") for d in line.split()]
    start[states.index(days[0][0])] += 1
    for k in range(len(days)):
        s = states.index(days[k][0])
        emit[s][acts.index(days[k][1])] += 1
        if k > 0:
            trans[states.index(days[k - 1][0])][s] += 1

pi = [c / sum(start) for c in start]
A = [[c / sum(row) for c in row] for row in trans]
B = [[c / sum(row) for c in row] for row in emit]
print("pi =", [round(x, 3) for x in pi])
print("A  =", [[round(x, 3) for x in r] for r in A])
print("B  =", [[round(x, 3) for x in r] for r in B])

obs = [acts.index(w) for w in input("What did Meena do? ").split()]
alpha = [pi[j] * B[j][obs[0]] for j in range(2)]
delta = alpha[:]
back = []
for t in range(1, len(obs)):
    alpha = [(alpha[0] * A[0][j] + alpha[1] * A[1][j]) * B[j][obs[t]] for j in range(2)]
    ptr = [0 if delta[0] * A[0][j] >= delta[1] * A[1][j] else 1 for j in range(2)]
    delta = [delta[ptr[j]] * A[ptr[j]][j] * B[j][obs[t]] for j in range(2)]
    back.append(ptr)
path = [0 if delta[0] >= delta[1] else 1]
for ptr in reversed(back):
    path.insert(0, ptr[path[0]])
print("P(O) =", round(sum(alpha), 6))
print("Most likely weather:", " ".join(states[s] for s in path))`,
    vars: [['diary', 'labelled days, one sequence per line', 'written in the code', 'the 3 sequences'], ['start, trans, emit', 'count tables for π, A and B', 'one pass over every day', 'starts (2, 1); R→R 4, R→S 2, S→R 2, S→S 3; …'], ['pi, A, B', 'the learned model', 'each count ÷ its row total', 'A = [[0.667, 0.333], [0.4, 0.6]]'], ['obs', 'the typed activities as numbers', '<code>acts.index(w)</code> for each typed word', '[0, 1, 2]'], ['alpha', 'forward column', 'Σ then × emission', 'sum = P(O) = 0.02912'], ['delta, back', 'Viterbi column and back-pointers', 'max then × emission; the winner index', 'δ₃ = (0.01111, 0.00222)'], ['path', 'decoded weather', 'backtrack from the larger δ', 'S R R']],
    vars_tg: [['label panna naatkal, oru line-ku oru sequence', 'code-la ezhudhirukku'], ['π, A, B-ku count tables', 'ovvoru naalaiyum oru dhadava paarkkum'], ['kathukitta model', 'ovvoru count ÷ adhoda row total'], ['type panna activities numbers-aa', 'ovvoru typed word-kkum <code>acts.index(w)</code>'], ['forward column', 'Σ appuram × emission'], ['Viterbi column, back-pointers', 'max appuram × emission; jeyicha index'], ['decode panna weather', 'periya δ-la irundhu backtrack']],
    help: { problem: 'Learn π, A, B by counting from the 3-sequence diary, then for walk, shop, clean find P(O) and the most likely weather.',
      formulas: [[R`\hat a_{ij} = \frac{n(i\to j)}{n(i\to\cdot)},\ \ \hat b_j(k) = \frac{n(j,k)}{n(j)},\ \ \hat\pi_i = \frac{n(\text{start } i)}{3}`, ph('learning by counting', 'counting vechu learning')]],
      symbols: [['start', ph('how many sequences start in each state', 'ovvoru state-la evlo sequences start aagudhu'), '[2, 1]'], ['trans', ph('counts of moves i → j', 'i → j moves counts'), '[[4, 2], [2, 3]]'], ['emit', ph('counts of (state, activity)', '(state, activity) counts'), '[[1, 3, 4], [4, 1, 1]]']],
      steps: [['Learned model:', R`\hat\pi = (0.667, 0.333),\ \hat A = \begin{bmatrix}0.667 & 0.333\\ 0.4 & 0.6\end{bmatrix},\ \hat B = \begin{bmatrix}0.125 & 0.375 & 0.5\\ 0.667 & 0.167 & 0.167\end{bmatrix}`], ['Forward column 1:', R`\alpha_1 = (0.667 \times 0.125,\ 0.333 \times 0.667) = (0.0833,\ 0.2222)`], ['Forward, last column:', R`\alpha_3 = (0.023426,\ 0.005694),\ \ P(O) = 0.029120`], ['Viterbi:', R`\delta_3 = (0.011111,\ 0.002222) \Rightarrow S\,R\,R`]],
      answer: 'P(O) = 0.02912; most likely weather S R R.',
      tg: { problem: '3-sequence diary-la irundhu counting vechu π, A, B kathukkittu, walk, shop, clean-ku P(O), romba likely weather kandupidinga.',
        steps: ['Kathukitta model:', 'Forward column 1:', 'Forward, kadaisi column:', 'Viterbi:'],
        answer: 'P(O) = 0.02912; romba likely weather S R R.' } } },
 ],

 predict: [
  { lv: 'b', code: `A = [[0.7, 0.3], [0.4, 0.6]]
print([sum(row) for row in A])`, opts: ['[1.0, 1.0]', '[1, 1]', '[0.7, 0.6]'], ans: '[1.0, 1.0]',
    why: 'Each row of a transition matrix adds up to 1. The numbers are floats, so the sums print as 1.0.', why_tg: 'Transition matrix-oda ovvoru row-um add panna 1. Numbers floats, so sums 1.0-nu print aagum.' },
  { lv: 'b', code: `from itertools import product
paths = list(product("RS", repeat=3))
print(len(paths), paths[0])`, opts: ["8 ('R', 'R', 'R')", "6 ('R', 'S', 'R')", "9 ('R', 'R', 'R')"], ans: "8 ('R', 'R', 'R')",
    why: 'N = 2 states, T = 3 days: 2³ = 8 hidden paths. product lists them in order, so the first is R R R.', why_tg: 'N = 2 states, T = 3 naal: 2³ = 8 hidden paths. product order-la list pannum, so first R R R.' },
  { lv: 'b', code: `alpha = [0.06, 0.24]
A = [[0.7, 0.3], [0.4, 0.6]]
s = alpha[0] * A[0][0] + alpha[1] * A[1][0]
print(round(s * 0.4, 4))`, opts: ['0.0552', '0.138', '0.0384'], ans: '0.0552',
    why: 's = 0.06 × 0.7 + 0.24 × 0.4 = 0.042 + 0.096 = 0.138 (the Σ). Times b_R(shop) = 0.4 gives α₂(Rainy) = 0.0552.', why_tg: 's = 0.06 × 0.7 + 0.24 × 0.4 = 0.042 + 0.096 = 0.138 (Σ). b_R(shop) = 0.4-aal × panna α₂(Rainy) = 0.0552.' },
  { lv: 'a', code: `delta = [0.06, 0.24]
A = [[0.7, 0.3], [0.4, 0.6]]
cand = [delta[i] * A[i][0] for i in range(2)]
print(cand.index(max(cand)), round(max(cand) * 0.4, 4))`, opts: ['1 0.0384', '0 0.042', '1 0.0552'], ans: '1 0.0384',
    why: 'Candidates are 0.042 (from Rainy) and 0.096 (from Sunny). The max is at index 1 (Sunny = the back-pointer), and 0.096 × 0.4 = 0.0384 = δ₂(Rainy). Viterbi takes the max, not the sum (0.0552 would be forward).', why_tg: 'Candidates 0.042 (Rainy-la irundhu), 0.096 (Sunny-la irundhu). Max index 1-la (Sunny = back-pointer), 0.096 × 0.4 = 0.0384 = δ₂(Rainy). Viterbi max edukkum, sum illa (0.0552 forward).' },
  { lv: 'a', code: `row = [0.6, 0.3, 0.1]
total = row[0] + row[1] + row[2]
print(total == 1, abs(total - 1) < 1e-9)`, opts: ['False True', 'True True', 'True False'], ans: 'False True',
    why: 'In floating point 0.6 + 0.3 + 0.1 = 0.9999999999999999, so == 1 is False. The tolerance check is True: always check rows with a tolerance. (Newer Python versions of sum() add more carefully, but explicit + does not.)', why_tg: 'Floating point-la 0.6 + 0.3 + 0.1 = 0.9999999999999999, so == 1 False (pudhu Python sum() innum careful-aa add pannum, aana explicit + appadi illa). Tolerance check True: rows-a eppovum tolerance-oda check pannunga.' },
 ],

 numeric: [
  { lv: 'b', q: `For the weather chain (π = (0.6, 0.4), a<sub>RR</sub> = 0.7, a<sub>RS</sub> = 0.3, a<sub>SR</sub> = 0.4, a<sub>SS</sub> = 0.6) find ${tex(R`P(R, R, S, S)`, false)}.`, ans: 0.0756, tol: 0.0005, unit: '', hint: 'π_R × a_RR × a_RS × a_SS.',
    steps: [['Start in Rainy:', R`\pi_R = 0.6`], ['Three moves:', R`0.6 \times 0.7 \times 0.3 \times 0.6 = 0.0756`]], answer: '0.0756',
    tg: { q: `Weather chain-ku (π = (0.6, 0.4), a<sub>RR</sub> = 0.7, a<sub>RS</sub> = 0.3, a<sub>SR</sub> = 0.4, a<sub>SS</sub> = 0.6) ${tex(R`P(R, R, S, S)`, false)} kandupidinga.`, hint: 'π_R × a_RR × a_RS × a_SS.', steps: ['Rainy-la start:', 'Moonu moves:'], answer: '0.0756' } },
  { lv: 'b', q: 'It is Rainy today. What is the chance that it is Rainy <b>two days later</b>? (Same A as above.)', ans: 0.61, tol: 0.002, unit: '', hint: 'Add the two routes R → R → R and R → S → R, or read (A²)_RR.',
    trap: v => Math.abs(v - 0.49) < 0.005 ? 'That is only the route R → R → R. Add the route through Sunny too.' : '',
    steps: [['Route through Rainy:', R`a_{RR}a_{RR} = 0.7 \times 0.7 = 0.49`], ['Route through Sunny:', R`a_{RS}a_{SR} = 0.3 \times 0.4 = 0.12`], ['Add:', R`(A^2)_{RR} = 0.49 + 0.12 = 0.61`]], answer: '0.61',
    tg: { q: 'Inniki Rainy. <b>Rendu naal kazhichu</b> Rainy-aa irukka chance enna? (Mela irukura adhe A.)', hint: 'R → R → R, R → S → R rendu routes-ayum add pannunga, illa (A²)_RR padinga.', steps: ['Rainy vazhiya route:', 'Sunny vazhiya route:', 'Add:'], answer: '0.61', trap: 'Adhu R → R → R route mattum. Sunny vazhiya route-ayum add pannunga.' } },
  { lv: 'b', q: 'An HMM has <b>N = 3</b> hidden states and you observe <b>T = 5</b> symbols. How many hidden paths would brute force add up?', ans: 243, tol: 0.5, unit: 'paths', hint: 'Number of paths = N^T.',
    trap: v => Math.abs(v - 15) < 0.5 ? 'N × T counts circles of the trellis, not paths. Each day multiplies the number of paths by N.' : Math.abs(v - 45) < 0.5 ? 'N²T is the cost of the forward algorithm, not the number of paths.' : '',
    steps: [['Each of the 5 days can be any of 3 states:', R`3 \times 3 \times 3 \times 3 \times 3`], ['So:', R`N^T = 3^5 = 243`]], answer: '243 paths',
    tg: { q: 'HMM-la <b>N = 3</b> hidden states, <b>T = 5</b> symbols observe pannreenga. Brute force evlo hidden paths add pannum?', hint: 'Paths ennikkai = N^T.', steps: ['5 naalum 3 states-la edhu vena:', 'So:'], answer: '243 paths', trap: 'N × T trellis circles, paths illa. Ovvoru naalum paths-a N madangu aakkum. (N²T forward cost, paths illa.)' } },
  { lv: 'a', q: `With our HMM (π = (0.6, 0.4), A = [[0.7, 0.3], [0.4, 0.6]], b<sub>R</sub> = (0.1, 0.4, 0.5), b<sub>S</sub> = (0.6, 0.3, 0.1) for walk, shop, clean) find ${tex(R`P(O = \text{shop, walk}\mid\lambda)`, false)} with the forward algorithm.`, ans: 0.108, tol: 0.0005, unit: '', hint: 'α₁ = (0.6 × 0.4, 0.4 × 0.3). Then α₂(j) = (α₁(R) a_Rj + α₁(S) a_Sj) × b_j(walk). Add α₂.',
    trap: v => Math.abs(v - 0.0432) < 0.0005 ? 'That is one path (the best one). P(O) adds all paths: use Σ, not max.' : '',
    steps: [['t = 1 (shop):', R`\alpha_1 = (0.6 \times 0.4,\ 0.4 \times 0.3) = (0.24,\ 0.12)`], ['t = 2, Rainy (walk):', R`\alpha_2(R) = (0.24 \times 0.7 + 0.12 \times 0.4) \times 0.1 = 0.216 \times 0.1 = 0.0216`], ['t = 2, Sunny:', R`\alpha_2(S) = (0.24 \times 0.3 + 0.12 \times 0.6) \times 0.6 = 0.144 \times 0.6 = 0.0864`], ['Add:', R`P(O\mid\lambda) = 0.0216 + 0.0864 = 0.108`]], answer: '0.108',
    tg: { q: `Namma HMM-la (π = (0.6, 0.4), A = [[0.7, 0.3], [0.4, 0.6]], walk, shop, clean-ku b<sub>R</sub> = (0.1, 0.4, 0.5), b<sub>S</sub> = (0.6, 0.3, 0.1)) forward algorithm vechu ${tex(R`P(O = \text{shop, walk}\mid\lambda)`, false)} kandupidinga.`, hint: 'α₁ = (0.6 × 0.4, 0.4 × 0.3). Appuram α₂(j) = (α₁(R) a_Rj + α₁(S) a_Sj) × b_j(walk). α₂-a add pannunga.', steps: ['t = 1 (shop):', 't = 2, Rainy (walk):', 't = 2, Sunny:', 'Add:'], answer: '0.108', trap: 'Adhu oru path (best path). P(O) ella paths-ayum add pannum: max illa, Σ use pannunga.' } },
  { lv: 'a', q: `Same HMM, O = clean, clean. Find the Viterbi value ${tex(R`\delta_2(\text{Rainy})`, false)}.`, ans: 0.105, tol: 0.0005, unit: '', hint: 'δ₁ = (0.6 × 0.5, 0.4 × 0.1). δ₂(R) = max(δ₁(R) a_RR, δ₁(S) a_SR) × b_R(clean).',
    trap: v => Math.abs(v - 0.113) < 0.0005 ? 'That is α₂(Rainy): you added the candidates. Viterbi takes the max.' : '',
    steps: [['t = 1 (clean):', R`\delta_1 = (0.6 \times 0.5,\ 0.4 \times 0.1) = (0.3,\ 0.04)`], ['Candidates into Rainy:', R`0.3 \times 0.7 = 0.21,\quad 0.04 \times 0.4 = 0.016`], ['Max × emission:', R`\delta_2(R) = 0.21 \times 0.5 = 0.105,\ \psi_2(R) = R`]], answer: '0.105 (best path R, R)',
    tg: { q: `Adhe HMM, O = clean, clean. Viterbi value ${tex(R`\delta_2(\text{Rainy})`, false)} kandupidinga.`, hint: 'δ₁ = (0.6 × 0.5, 0.4 × 0.1). δ₂(R) = max(δ₁(R) a_RR, δ₁(S) a_SR) × b_R(clean).', steps: ['t = 1 (clean):', 'Rainy-ku candidates:', 'Max × emission:'], answer: '0.105 (best path R, R)', trap: 'Adhu α₂(Rainy): candidates-a add pannitteenga. Viterbi max edukkum.' } },
  { lv: 'a', q: `A two-state chain has ${tex(R`A = \begin{bmatrix}0.9 & 0.1\\ 0.5 & 0.5\end{bmatrix}`, false)}. In the long run, what fraction of the time is it in <b>state 1</b>?`, ans: 0.8333, tol: 0.002, unit: '', hint: 'Solve x = 0.9x + 0.5(1 − x), or use x = b / (1 − a + b) with a = 0.9, b = 0.5.',
    steps: [['Stationary condition p = pA for the first entry:', R`x = 0.9x + 0.5(1 - x)`], ['Simplify:', R`x - 0.9x + 0.5x = 0.5 \Rightarrow 0.6x = 0.5`], ['Solve:', R`x = \tfrac{0.5}{0.6} = 0.8333`]], answer: '0.8333 (5/6)',
    tg: { q: `Rendu state chain ${tex(R`A = \begin{bmatrix}0.9 & 0.1\\ 0.5 & 0.5\end{bmatrix}`, false)}. Long run-la <b>state 1</b>-la evlo fraction time irukkum?`, hint: 'x = 0.9x + 0.5(1 − x) solve pannunga, illa x = b / (1 − a + b), a = 0.9, b = 0.5.', steps: ['First entry-ku stationary condition p = pA:', 'Simplify:', 'Solve:'], answer: '0.8333 (5/6)' } },
 ],

 fill: [
  { lv: 'b', t: 'Forward table for shop, walk', q: 'Our HMM, O = <b>shop, walk</b>. Fill the forward table box by box.',
    steps: [{ l: 'α₁(Rainy):', pre: R`\pi_R\, b_R(\text{shop}) = 0.6 \times 0.4 =`, ans: 0.24, hint: 'Start chance × emission of shop.' },
      { l: 'α₁(Sunny):', pre: R`\pi_S\, b_S(\text{shop}) = 0.4 \times 0.3 =`, ans: 0.12, hint: '0.4 × 0.3.' },
      { l: 'α₂(Rainy):', pre: R`(0.24 \times 0.7 + 0.12 \times 0.4) \times 0.1 =`, ans: 0.0216, hint: 'Bracket = 0.168 + 0.048 = 0.216, then × b_R(walk) = 0.1.' },
      { l: 'α₂(Sunny):', pre: R`(0.24 \times 0.3 + 0.12 \times 0.6) \times 0.6 =`, ans: 0.0864, hint: 'Bracket = 0.072 + 0.072 = 0.144, then × 0.6.' },
      { l: 'P(O | λ):', pre: R`0.0216 + 0.0864 =`, ans: 0.108, hint: 'Add the last column.' }],
    answer: 'P(shop, walk | λ) = 0.108.',
    tg: { t: 'shop, walk-ku forward table', q: 'Namma HMM, O = <b>shop, walk</b>. Forward table-a box by box fill pannunga.', steps: ['α₁(Rainy):', 'α₁(Sunny):', 'α₂(Rainy):', 'α₂(Sunny):', 'P(O | λ):'],
      hints: ['Start chance × shop emission.', '0.4 × 0.3.', 'Bracket = 0.168 + 0.048 = 0.216, appuram × b_R(walk) = 0.1.', 'Bracket = 0.072 + 0.072 = 0.144, appuram × 0.6.', 'Kadaisi column-a add pannunga.'], answer: 'P(shop, walk | λ) = 0.108.' } },
  { lv: 'a', t: 'Viterbi for walk, walk', q: 'Our HMM, O = <b>walk, walk</b>. Fill the Viterbi table and find the probability of the best path.',
    steps: [{ l: 'δ₁(Rainy):', pre: R`0.6 \times 0.1 =`, ans: 0.06, hint: 'π_R × b_R(walk).' },
      { l: 'δ₁(Sunny):', pre: R`0.4 \times 0.6 =`, ans: 0.24, hint: 'π_S × b_S(walk).' },
      { l: 'δ₂(Rainy):', pre: R`\max(0.06 \times 0.7,\ 0.24 \times 0.4) \times 0.1 =`, ans: 0.0096, hint: 'max(0.042, 0.096) = 0.096 (from Sunny), × 0.1.' },
      { l: 'δ₂(Sunny):', pre: R`\max(0.06 \times 0.3,\ 0.24 \times 0.6) \times 0.6 =`, ans: 0.0864, hint: 'max(0.018, 0.144) = 0.144 (from Sunny), × 0.6.' },
      { l: 'P* (best path S, S):', pre: R`\max(0.0096,\ 0.0864) =`, ans: 0.0864, hint: 'Termination: the larger δ in the last column. ψ₂(S) = S, so the path is S, S.' }],
    answer: 'Best path Sunny, Sunny with P* = 0.0864.',
    tg: { t: 'walk, walk-ku Viterbi', q: 'Namma HMM, O = <b>walk, walk</b>. Viterbi table fill panni best path probability kandupidinga.', steps: ['δ₁(Rainy):', 'δ₁(Sunny):', 'δ₂(Rainy):', 'δ₂(Sunny):', 'P* (best path S, S):'],
      hints: ['π_R × b_R(walk).', 'π_S × b_S(walk).', 'max(0.042, 0.096) = 0.096 (Sunny-la irundhu), × 0.1.', 'max(0.018, 0.144) = 0.144 (Sunny-la irundhu), × 0.6.', 'Termination: last column-la periya δ. ψ₂(S) = S, so path S, S.'], answer: 'Best path Sunny, Sunny, P* = 0.0864.' } },
  { lv: 'a', t: 'Learn A and B by counting', q: 'A labelled diary gives: moves R→R <b>6</b>, R→S <b>2</b>, S→R <b>3</b>, S→S <b>9</b>; the <b>10</b> Rainy days had walk 1, shop 3, clean 6. Estimate the probabilities.',
    steps: [{ l: 'â(R→R):', pre: R`\tfrac{6}{6+2} =`, ans: 0.75, hint: 'Divide by all moves out of Rainy (8).' },
      { l: 'â(R→S):', pre: R`\tfrac{2}{8} =`, ans: 0.25, hint: 'The Rainy row must add to 1.' },
      { l: 'â(S→R):', pre: R`\tfrac{3}{3+9} =`, ans: 0.25, hint: 'Divide by all moves out of Sunny (12).' },
      { l: 'b̂_R(clean):', pre: R`\tfrac{6}{10} =`, ans: 0.6, hint: 'Rainy days with clean ÷ all Rainy days.' },
      { l: 'b̂_R(walk):', pre: R`\tfrac{1}{10} =`, ans: 0.1, hint: '1 of the 10 Rainy days was a walk.' }],
    answer: 'A = [[0.75, 0.25], [0.25, 0.75]]; b_R = (0.1, 0.3, 0.6).',
    tg: { t: 'Counting vechu A, B kathukkuradhu', q: 'Label panna diary: moves R→R <b>6</b>, R→S <b>2</b>, S→R <b>3</b>, S→S <b>9</b>; <b>10</b> Rainy naatkal-la walk 1, shop 3, clean 6. Probabilities estimate pannunga.', steps: ['â(R→R):', 'â(R→S):', 'â(S→R):', 'b̂_R(clean):', 'b̂_R(walk):'],
      hints: ['Rainy-la irundhu ella moves (8)-aal divide.', 'Rainy row add panna 1 aaganum.', 'Sunny-la irundhu ella moves (12)-aal divide.', 'Clean Rainy naatkal ÷ ella Rainy naatkal.', '10 Rainy naatkal-la 1 walk.'], answer: 'A = [[0.75, 0.25], [0.25, 0.75]]; b_R = (0.1, 0.3, 0.6).' } },
 ],

 tryit: [
  { label: 'Basic', title: 'Probability of a weather sequence', task: 'Complete <code>seq_prob(seq)</code>: <code>seq</code> is a string like <code>"RRSS"</code>. Start with π of the first day, then multiply by <code>A[previous][current]</code> for every next day. The checks call it with <code>"RRSS"</code> (0.0756), <code>"SSR"</code> (0.096) and <code>"S"</code> (0.4).',
    starter: `pi = {"R": 0.6, "S": 0.4}
A = {"R": {"R": 0.7, "S": 0.3},
     "S": {"R": 0.4, "S": 0.6}}

def seq_prob(seq):
    p = pi[seq[0]]
    # multiply by A[previous day][this day] for every next day

    return p

print(round(seq_prob("RRSS"), 4))`, input: '',
    tests: [['seq_prob("RRSS") is 0.0756', 'abs(seq_prob("RRSS") - 0.0756) < 1e-9'], ['seq_prob("SSR") is 0.096', 'abs(seq_prob("SSR") - 0.096) < 1e-9'], ['seq_prob("S") is 0.4', 'abs(seq_prob("S") - 0.4) < 1e-9'], ['prints 0.0756', /0\.0756/]],
    hint: 'for k in range(1, len(seq)): p = p * A[seq[k - 1]][seq[k]]',
    sol: `pi = {"R": 0.6, "S": 0.4}
A = {"R": {"R": 0.7, "S": 0.3},
     "S": {"R": 0.4, "S": 0.6}}

def seq_prob(seq):
    p = pi[seq[0]]
    for k in range(1, len(seq)):
        p = p * A[seq[k - 1]][seq[k]]
    return p

print(round(seq_prob("RRSS"), 4))`,
    tg: { task: '<code>seq_prob(seq)</code>-a complete pannunga: <code>seq</code> = <code>"RRSS"</code> maadhiri string. First naal π-la start panni, ovvoru adutha naalukkum <code>A[previous][current]</code>-aal multiply pannunga. Checks <code>"RRSS"</code> (0.0756), <code>"SSR"</code> (0.096), <code>"S"</code> (0.4)-oda call pannum.', plan: 'p = pi[seq[0]] already irukku → k = 1-la irundhu loop → ovvoru k-kkum p-a A[seq[k-1]][seq[k]]-aal multiply → return p.', hint: 'for k in range(1, len(seq)): p = p * A[seq[k - 1]][seq[k]]' } },

  { label: 'Basic', title: 'Counts → probabilities (rows add to 1)', task: 'Write <code>to_probs(counts)</code>: <code>counts</code> is a list of rows of counts. Return a new list where every count is divided by its <b>row total</b>, so every row adds to 1. The checks use <code>[[6, 2], [3, 9]]</code>, a 3-column table and the diary counts <code>[[4, 2], [2, 3]]</code>.',
    starter: `def to_probs(counts):
    probs = []
    for row in counts:
        # divide every count in the row by the row total
        probs.append(row)
    return probs

print(to_probs([[6, 2], [3, 9]]))`, input: '',
    tests: [['to_probs([[6, 2], [3, 9]]) is [[0.75, 0.25], [0.25, 0.75]]', 'to_probs([[6, 2], [3, 9]]) == [[0.75, 0.25], [0.25, 0.75]]'], ['every row adds to 1 for [[1, 2, 3], [4, 0, 1]]', 'all(abs(sum(r) - 1) < 1e-9 for r in to_probs([[1, 2, 3], [4, 0, 1]]))'], ['to_probs([[4, 2], [2, 3]])[1][0] is 0.4', 'abs(to_probs([[4, 2], [2, 3]])[1][0] - 0.4) < 1e-9']],
    hint: 'total = sum(row); probs.append([c / total for c in row])',
    sol: `def to_probs(counts):
    probs = []
    for row in counts:
        total = sum(row)
        probs.append([c / total for c in row])
    return probs

print(to_probs([[6, 2], [3, 9]]))`,
    tg: { task: '<code>to_probs(counts)</code> ezhudhunga: <code>counts</code> = counts rows-oda list. Ovvoru count-ayum adhoda <b>row total</b>-aal divide panna pudhu list return pannunga, appo ovvoru row-um add panna 1. Checks <code>[[6, 2], [3, 9]]</code>, oru 3-column table, diary counts <code>[[4, 2], [2, 3]]</code> use pannum.', plan: 'Ovvoru row-kkum: total = sum(row) → [c / total for c in row] → probs-la append.', hint: 'total = sum(row); probs.append([c / total for c in row])' } },

  { label: 'Basic', title: 'Brute force P(O)', task: 'Complete <code>brute(obs)</code>: for every hidden path from <code>product</code>, compute P(O, Q | λ) = π b for day 1, then × A × B for every next day, and add it to <code>total</code>. The checks call <code>brute([0, 1, 2])</code> (0.033612), <code>brute([1, 0])</code> (0.108) and <code>brute([2])</code> (0.34).',
    starter: `from itertools import product

${MODEL_PY}

def brute(obs):
    total = 0
    for path in product(range(N), repeat=len(obs)):
        # p = pi * B for day 1, then * A * B for every next day
        p = 0
        total = total + p
    return total

print(round(brute([0, 1, 2]), 6))`, input: '',
    tests: [['brute([0, 1, 2]) is 0.033612', 'abs(brute([0, 1, 2]) - 0.033612) < 1e-9'], ['brute([1, 0]) is 0.108 (shop, walk)', 'abs(brute([1, 0]) - 0.108) < 1e-9'], ['brute([2]) is 0.34 (one day: clean)', 'abs(brute([2]) - 0.34) < 1e-9'], ['prints 0.033612', /0\.033612/]],
    hint: 'p = pi[path[0]] * B[path[0]][obs[0]]; for t in range(1, len(obs)): p = p * A[path[t - 1]][path[t]] * B[path[t]][obs[t]]',
    sol: `from itertools import product

${MODEL_PY}

def brute(obs):
    total = 0
    for path in product(range(N), repeat=len(obs)):
        p = pi[path[0]] * B[path[0]][obs[0]]
        for t in range(1, len(obs)):
            p = p * A[path[t - 1]][path[t]] * B[path[t]][obs[t]]
        total = total + p
    return total

print(round(brute([0, 1, 2]), 6))`,
    tg: { task: '<code>brute(obs)</code>-a complete pannunga: <code>product</code> kudukkura ovvoru hidden path-kkum P(O, Q | λ) = day 1-ku π b, appuram ovvoru adutha naalukkum × A × B kandupidichu <code>total</code>-la add pannunga. Checks <code>brute([0, 1, 2])</code> (0.033612), <code>brute([1, 0])</code> (0.108), <code>brute([2])</code> (0.34) call pannum.', plan: 'p = pi[path[0]] * B[path[0]][obs[0]] → t = 1-la irundhu loop: p *= A[path[t-1]][path[t]] * B[path[t]][obs[t]] → total-la add.', hint: 'p = pi[path[0]] * B[path[0]][obs[0]]; for t in range(1, len(obs)): p = p * A[path[t - 1]][path[t]] * B[path[t]][obs[t]]' } },

  { label: 'Challenge', title: 'The forward algorithm', task: 'Complete <code>forward(obs)</code>: for each t build the next column <code>new</code>, where <code>new[j] = (Σ_i alpha[i] * A[i][j]) * B[j][obs[t]]</code>. Return the sum of the last column. The checks use <code>[0, 1, 2]</code> (0.033612), a 6-day sequence and <code>[2, 2]</code> (0.1244).',
    starter: `${MODEL_PY}

def forward(obs):
    alpha = [pi[j] * B[j][obs[0]] for j in range(N)]
    for t in range(1, len(obs)):
        # build the next column: for every j,
        # (sum over i of alpha[i] * A[i][j]) * B[j][obs[t]]
        pass
    return sum(alpha)

print(round(forward([0, 1, 2]), 6))`, input: '',
    tests: [['forward([0, 1, 2]) is 0.033612', 'abs(forward([0, 1, 2]) - 0.033612) < 1e-9'], ['forward([0, 0, 1, 2, 2, 1]) is 0.001634003184', 'abs(forward([0, 0, 1, 2, 2, 1]) - 0.001634003184) < 1e-12'], ['forward([2, 2]) is 0.1244', 'abs(forward([2, 2]) - 0.1244) < 1e-9']],
    hint: 'new = [] · for j in range(N): s = 0 · for i in range(N): s = s + alpha[i] * A[i][j] · new.append(s * B[j][obs[t]]) · after the j loop: alpha = new',
    sol: `${MODEL_PY}

${FORWARD_PY}

print(round(forward([0, 1, 2]), 6))`,
    tg: { task: '<code>forward(obs)</code>-a complete pannunga: ovvoru t-kkum adutha column <code>new</code> build pannunga, <code>new[j] = (Σ_i alpha[i] * A[i][j]) * B[j][obs[t]]</code>. Kadaisi column sum return pannunga. Checks <code>[0, 1, 2]</code> (0.033612), oru 6-naal sequence, <code>[2, 2]</code> (0.1244) use pannum.', plan: 'Ovvoru t-kkum: new = [] → ovvoru j-kkum s = Σ alpha[i]·A[i][j] → new.append(s·B[j][obs[t]]) → alpha = new. Kadaisiya sum(alpha).', hint: 'new = [] · for j in range(N): s = 0 · for i in range(N): s = s + alpha[i] * A[i][j] · new.append(s * B[j][obs[t]]) · j loop-ku appuram: alpha = new' } },

  { label: 'Challenge', title: 'Viterbi with backtracking', task: 'Complete <code>viterbi(obs)</code> so it returns <code>(path, probability)</code>, the path as letters like <code>[\'S\', \'R\', \'R\']</code>. For every j find the best previous state (largest <code>delta[i] * A[i][j]</code>), store it in <code>ptr</code>, and store the best value × emission in <code>new</code>. Then backtrack from the best last state.',
    starter: `${MODEL_PY}
names = ["R", "S"]

def viterbi(obs):
    delta = [pi[j] * B[j][obs[0]] for j in range(N)]
    back = []
    for t in range(1, len(obs)):
        ptr, new = [], []
        for j in range(N):
            # best i = the i with the largest delta[i] * A[i][j]
            ptr.append(0)            # replace: append the best i
            new.append(0.0)          # replace: delta[best] * A[best][j] * B[j][obs[t]]
        back.append(ptr)
        delta = new
    # termination: the best last state, then follow back from the end
    path = []
    return path, max(delta)

print(viterbi([0, 1, 2]))`, input: '',
    tests: [['viterbi([0, 1, 2]) path is S R R', "isinstance(viterbi([0, 1, 2]), tuple) and list(viterbi([0, 1, 2])[0]) == ['S', 'R', 'R']"], ['its probability is 0.01344', 'isinstance(viterbi([0, 1, 2]), tuple) and abs(viterbi([0, 1, 2])[1] - 0.01344) < 1e-9'], ['viterbi([0, 1, 2, 2, 0]) path is S R R R S', "list(viterbi([0, 1, 2, 2, 0])[0]) == ['S', 'R', 'R', 'R', 'S']"], ['viterbi([2, 2]) path is R R', "list(viterbi([2, 2])[0]) == ['R', 'R']"]],
    hint: 'best = max(range(N), key=lambda i: delta[i] * A[i][j]); ptr.append(best); new.append(delta[best] * A[best][j] * B[j][obs[t]]). End: q = max(range(N), key=lambda j: delta[j]); path = [q]; for ptr in reversed(back): path.insert(0, ptr[path[0]]); return [names[s] for s in path], max(delta)',
    sol: `${MODEL_PY}
names = ["R", "S"]

def viterbi(obs):
    delta = [pi[j] * B[j][obs[0]] for j in range(N)]
    back = []
    for t in range(1, len(obs)):
        ptr, new = [], []
        for j in range(N):
            best = max(range(N), key=lambda i: delta[i] * A[i][j])
            ptr.append(best)
            new.append(delta[best] * A[best][j] * B[j][obs[t]])
        back.append(ptr)
        delta = new
    q = max(range(N), key=lambda j: delta[j])
    path = [q]
    for ptr in reversed(back):
        path.insert(0, ptr[path[0]])
    return [names[s] for s in path], max(delta)

print(viterbi([0, 1, 2]))`,
    tg: { task: '<code>viterbi(obs)</code>-a complete pannunga, adhu <code>(path, probability)</code> return pannanum; path letters-aa <code>[\'S\', \'R\', \'R\']</code> maadhiri. Ovvoru j-kkum best munnaadi state (periya <code>delta[i] * A[i][j]</code>) kandupidichu <code>ptr</code>-la, best value × emission-a <code>new</code>-la store pannunga. Appuram best last state-la irundhu backtrack.', plan: 'Ovvoru t, j-kkum: best = argmax_i delta[i]·A[i][j] → ptr, new-la append → delta = new. Kadaisiya best last state q → reversed(back) mela insert(0, ptr[path[0]]) → letters-aa maathi return.', hint: 'best = max(range(N), key=lambda i: delta[i] * A[i][j]); ptr.append(best); new.append(delta[best] * A[best][j] * B[j][obs[t]]). Kadaisiya: q = max(range(N), key=lambda j: delta[j]); path = [q]; for ptr in reversed(back): path.insert(0, ptr[path[0]])' } },

  { label: 'Real-world', title: 'Learn A from a typed weather record', story: 'A school weather club wrote the weather of 10 days as one line of letters: <code>RRRSSRRSSS</code> (R = Rainy, S = Sunny). They want the transition matrix of their town.',
    task: 'Read <b>one line</b> of R / S letters with <code>input()</code>. Count every pair of neighbouring days (RR, RS, SR, SS) and print the four transition probabilities with 3 decimals as <code>P(R->R) = …</code>, <code>P(R->S) = …</code>, <code>P(S->R) = …</code>, <code>P(S->S) = …</code>. (By hand for the given input: 0.600, 0.400, 0.250, 0.750.)',
    starter: `days = input().strip()          # e.g. RRRSSRRSSS
count = {"RR": 0, "RS": 0, "SR": 0, "SS": 0}
# 1. count every pair of neighbouring days

# 2. print P(R->R), P(R->S), P(S->R), P(S->S) with 3 decimals
`, input: 'RRRSSRRSSS',
    tests: [['Given input: P(R->R) = 0.600', /P\(R->R\)\s*=\s*0\.600/], ['Given input: P(S->S) = 0.750', /P\(S->S\)\s*=\s*0\.750/], ['Given input: P(S->R) = 0.250', /P\(S->R\)\s*=\s*0\.250/], ['Other input RSRSRSR: P(R->S) = 1.000', /P\(R->S\)\s*=\s*1\.000/, 'RSRSRSR'], ['Other input RRRRSRRS: P(R->R) = 0.667', /P\(R->R\)\s*=\s*0\.667/, 'RRRRSRRS']],
    hint: 'for k in range(1, len(days)): count[days[k - 1] + days[k]] += 1. Then for a in "RS": total = count[a + "R"] + count[a + "S"]; for b in "RS": print(f"P({a}->{b}) = {count[a + b] / total:.3f}")',
    sol: `days = input().strip()
count = {"RR": 0, "RS": 0, "SR": 0, "SS": 0}
for k in range(1, len(days)):
    count[days[k - 1] + days[k]] += 1
for a in "RS":
    total = count[a + "R"] + count[a + "S"]
    for b in "RS":
        print(f"P({a}->{b}) = {count[a + b] / total:.3f}")`,
    tg: { story: 'Oru school weather club 10 naal weather-a ore line letters-aa ezhudhinaanga: <code>RRRSSRRSSS</code> (R = Rainy, S = Sunny). Avanga ooru-oda transition matrix venum.', task: '<code>input()</code>-la R / S letters-oda <b>oru line</b> padinga. Pakkathu pakkathu naatkal ovvoru pair-ayum (RR, RS, SR, SS) count panni, naalu transition probabilities-ayum 3 decimals-la <code>P(R->R) = …</code>, <code>P(R->S) = …</code>, <code>P(S->R) = …</code>, <code>P(S->S) = …</code>-aa print pannunga. (Kudutha input-ku kaila: 0.600, 0.400, 0.250, 0.750.)', plan: 'k = 1-la irundhu loop: count[days[k-1] + days[k]] += 1 → ovvoru from-state-kkum total = adhoda rendu counts → ovvoru to-state-kkum count ÷ total print.', hint: 'for k in range(1, len(days)): count[days[k - 1] + days[k]] += 1. Appuram for a in "RS": total = count[a + "R"] + count[a + "S"]; for b in "RS": print(f"P({a}->{b}) = {count[a + b] / total:.3f}")' } },

  { label: 'Project', title: 'Weather decoder: learn, evaluate, decode',
    story: 'This is how a real HMM tool works from start to end: <b>learn</b> the model from labelled data, then for new observations answer problem 1 (<b>P(O)</b>, forward) and problem 2 (the <b>best hidden path</b>, Viterbi). Everything you wrote in the earlier tasks comes together here.',
    table: `<table class="t"><tr><th>Diary line (state:activity)</th></tr>${DIARY.map(l => `<tr><td><code>${l}</code></td></tr>`).join('')}</table>`,
    task: 'Complete the 4 numbered parts: <code>learn(diary)</code> returns <code>(pi, A, B)</code> by counting; <code>forward(obs, pi, A, B)</code> returns P(O | λ); <code>viterbi(obs, pi, A, B)</code> returns <code>(path, best)</code> with the path as state numbers. The program then reads the activities with <code>input()</code> and prints <code>P(O) = …</code> (6 decimals), <code>Path: …</code> and <code>P(best path) = …</code>.',
    starter: `DIARY = [
    "R:clean R:clean R:shop S:walk S:walk",
    "S:walk S:shop R:clean R:walk R:shop",
    "R:shop S:walk S:clean R:clean",
]
states = ["R", "S"]
acts = ["walk", "shop", "clean"]

def learn(diary):
    start = [0, 0]
    trans = [[0, 0], [0, 0]]
    emit = [[0, 0, 0], [0, 0, 0]]
    # 1. for every line, split it into days like "R:clean" and count
    #    the start state, every move (previous -> current) and every (state, activity)

    # 2. divide every row by its total
    pi = [0.5, 0.5]
    A = [[0.5, 0.5], [0.5, 0.5]]
    B = [[1 / 3, 1 / 3, 1 / 3], [1 / 3, 1 / 3, 1 / 3]]
    return pi, A, B

def forward(obs, pi, A, B):
    # 3. the forward algorithm: return P(O | lambda)
    return 0.0

def viterbi(obs, pi, A, B):
    # 4. Viterbi with back-pointers: return (best path as state numbers, its probability)
    return [], 0.0

pi, A, B = learn(DIARY)
obs = [acts.index(w) for w in input().split()]
path, best = viterbi(obs, pi, A, B)
print(f"P(O) = {forward(obs, pi, A, B):.6f}")
print("Path:", " ".join(states[s] for s in path))
print(f"P(best path) = {best:.6f}")`,
    sol: `DIARY = [
    "R:clean R:clean R:shop S:walk S:walk",
    "S:walk S:shop R:clean R:walk R:shop",
    "R:shop S:walk S:clean R:clean",
]
states = ["R", "S"]
acts = ["walk", "shop", "clean"]

def learn(diary):
    start = [0, 0]
    trans = [[0, 0], [0, 0]]
    emit = [[0, 0, 0], [0, 0, 0]]
    # 1. count
    for line in diary:
        days = [d.split(":") for d in line.split()]
        start[states.index(days[0][0])] += 1
        for k in range(len(days)):
            s = states.index(days[k][0])
            emit[s][acts.index(days[k][1])] += 1
            if k > 0:
                trans[states.index(days[k - 1][0])][s] += 1
    # 2. divide by the row totals
    pi = [c / sum(start) for c in start]
    A = [[c / sum(row) for c in row] for row in trans]
    B = [[c / sum(row) for c in row] for row in emit]
    return pi, A, B

def forward(obs, pi, A, B):
    # 3. forward
    n = len(pi)
    alpha = [pi[j] * B[j][obs[0]] for j in range(n)]
    for t in range(1, len(obs)):
        alpha = [sum(alpha[i] * A[i][j] for i in range(n)) * B[j][obs[t]] for j in range(n)]
    return sum(alpha)

def viterbi(obs, pi, A, B):
    # 4. Viterbi
    n = len(pi)
    delta = [pi[j] * B[j][obs[0]] for j in range(n)]
    back = []
    for t in range(1, len(obs)):
        ptr = [max(range(n), key=lambda i: delta[i] * A[i][j]) for j in range(n)]
        delta = [delta[ptr[j]] * A[ptr[j]][j] * B[j][obs[t]] for j in range(n)]
        back.append(ptr)
    path = [max(range(n), key=lambda j: delta[j])]
    for ptr in reversed(back):
        path.insert(0, ptr[path[0]])
    return path, max(delta)

pi, A, B = learn(DIARY)
obs = [acts.index(w) for w in input().split()]
path, best = viterbi(obs, pi, A, B)
print(f"P(O) = {forward(obs, pi, A, B):.6f}")
print("Path:", " ".join(states[s] for s in path))
print(f"P(best path) = {best:.6f}")`,
    input: 'walk shop clean',
    tests: [['learn: pi = (0.667, 0.333)', 'isinstance(learn(DIARY), tuple) and abs(learn(DIARY)[0][0] - 2 / 3) < 1e-9'],
      ['learn: a_RR = 0.667 and b_R(clean) = 0.5', 'abs(learn(DIARY)[1][0][0] - 2 / 3) < 1e-9 and abs(learn(DIARY)[2][0][2] - 0.5) < 1e-9'],
      ['learn works on another diary', "abs(learn(['R:walk S:walk', 'S:clean R:shop R:shop'])[2][0][1] - 2 / 3) < 1e-9 and learn(['R:walk S:walk', 'S:clean R:shop R:shop'])[1][1] == [1.0, 0.0]"],
      ['forward with the textbook model gives 0.033612', 'abs(forward([0, 1, 2], [0.6, 0.4], [[0.7, 0.3], [0.4, 0.6]], [[0.1, 0.4, 0.5], [0.6, 0.3, 0.1]]) - 0.033612) < 1e-9'],
      ['viterbi with the textbook model gives S R R', 'list(viterbi([0, 1, 2], [0.6, 0.4], [[0.7, 0.3], [0.4, 0.6]], [[0.1, 0.4, 0.5], [0.6, 0.3, 0.1]])[0]) == [1, 0, 0]'],
      ['Given input: P(O) = 0.029120', /P\(O\)\s*=\s*0\.029120/], ['Given input: Path: S R R', /Path:\s*S R R\b/],
      ['Other input "clean clean walk walk": Path: R R S S', /Path:\s*R R S S\b/, 'clean clean walk walk'], ['Other input: P(O) = 0.020035', /P\(O\)\s*=\s*0\.020035/, 'clean clean walk walk']],
    hint: '1–2: the counting loop of the Real-world example, then c / sum(row). 3: alpha = [sum(alpha[i] * A[i][j] for i in range(n)) * B[j][obs[t]] for j in range(n)]. 4: ptr = [max(range(n), key=lambda i: delta[i] * A[i][j]) for j in range(n)], then backtrack with insert(0, …).',
    tg: { story: 'Real HMM tool aarambathula irundhu kadaisi varaikkum epdi work aagudhu nu idhu dhaan: label panna data-la irundhu model-a <b>kathukkanum</b>, appuram pudhu observations-ku problem 1 (<b>P(O)</b>, forward), problem 2 (<b>best hidden path</b>, Viterbi) badhil sollanum. Munnaadi tasks-la ezhudhuna ellame inga serudhu.',
      task: '4 numbered parts-a complete pannunga: <code>learn(diary)</code> counting vechu <code>(pi, A, B)</code> return; <code>forward(obs, pi, A, B)</code> P(O | λ) return; <code>viterbi(obs, pi, A, B)</code> <code>(path, best)</code> return, path state numbers-aa. Appuram program <code>input()</code>-la activities padichu <code>P(O) = …</code> (6 decimals), <code>Path: …</code>, <code>P(best path) = …</code> print pannum.',
      plan: '(1) ovvoru line → days split → start, moves, emissions count. (2) ovvoru row ÷ adhoda total. (3) forward: column by column Σ × emission, kadaisiya sum. (4) Viterbi: max + argmax pointers, kadaisiya backtrack.',
      hint: '1–2: Real-world example counting loop, appuram c / sum(row). 3: alpha = [sum(alpha[i] * A[i][j] for i in range(n)) * B[j][obs[t]] for j in range(n)]. 4: ptr = [max(range(n), key=lambda i: delta[i] * A[i][j]) for j in range(n)], appuram insert(0, …) vechu backtrack.' } },
 ],

 alerts: [
  { code: /A\s*\[\s*j\s*\]\s*\[\s*i\s*\]/, en: 'You wrote <code>A[j][i]</code>. The move from i to j is <code>A[i][j]</code>: the row is "from", the column is "to".', tg: '<code>A[j][i]</code> ezhudhirukeenga. i-la irundhu j-ku move = <code>A[i][j]</code>: row = "enga irundhu", column = "enga".' },
  { code: /def viterbi/, no: /max\s*\(|argmax/, en: 'Viterbi must keep the <b>best</b> incoming path: use <code>max</code> (and remember the argmax as the back-pointer), not a sum.', tg: 'Viterbi <b>best</b> incoming path-a mattum vechukkanum: sum illa, <code>max</code> use pannunga (argmax-a back-pointer-aa nyaabagam vechukkonga).' },
  { code: /def forward[\s\S]*?return\s+max\s*\(/, en: 'Your forward function returns a <b>max</b>. P(O | λ) is the <b>sum</b> of the last column: <code>return sum(alpha)</code>.', tg: 'Unga forward function <b>max</b> return pannudhu. P(O | λ) = kadaisi column-oda <b>sum</b>: <code>return sum(alpha)</code>.' },
  { code: /path\.append/, no: /reverse|\[::-1\]|insert\s*\(\s*0/, en: 'Backtracking collects the states from the <b>last</b> day to the first. Reverse the list at the end, or use <code>path.insert(0, …)</code>.', tg: 'Backtracking states-a <b>kadaisi</b> naal-la irundhu first naal varaikkum serkkum. Kadaisiya list-a reverse pannunga, illa <code>path.insert(0, …)</code> use pannunga.' },
  { err: /is not in list|KeyError/, en: 'An activity or state is not in the list. Type only <code>walk</code>, <code>shop</code>, <code>clean</code> (lowercase) and states <code>R</code> / <code>S</code>.', tg: 'Oru activity illa state list-la illa. <code>walk</code>, <code>shop</code>, <code>clean</code> (small letters), states <code>R</code> / <code>S</code> mattum type pannunga.' },
  { code: /sum\s*\([^)]*\)\s*==\s*1\b/, en: '<code>sum(row) == 1</code> can be False for a correct row: with plain + , 0.6 + 0.3 + 0.1 = 0.9999999999999999 (newer Python sum() is more careful, but do not rely on it). Use <code>abs(sum(row) - 1) &lt; 1e-9</code>.', tg: 'Correct row-kkum <code>sum(row) == 1</code> False aagalaam: plain + -la 0.6 + 0.3 + 0.1 = 0.9999999999999999 (pudhu Python sum() careful, aana adha nambaadheenga). <code>abs(sum(row) - 1) &lt; 1e-9</code> use pannunga.' },
  { code: /\/\s*len\s*\(\s*(days|line|diary|seq)\s*\)/, en: 'Divide each count by its <b>row total</b> (all moves out of that state), not by the number of days: the last day of a sequence has no next day.', tg: 'Ovvoru count-ayum adhoda <b>row total</b>-aal (andha state-la irundhu ella moves) divide pannunga, naatkal ennikkai-aal illa: sequence-oda kadaisi naal-ku adutha naal illa.' },
 ],
 bridge: BRIDGE,

 exam: {
  partA: [
   { q: 'Define a Markov chain and state the Markov property.', co: 'CO1', k: 'K1',
     a: `A Markov chain is a sequence of random states ${T(R`q_1, q_2, \ldots`)} taking values in a finite set, where the next state depends only on the present state. <b>Markov property:</b> ${T(R`P(q_{t+1}=j \mid q_t=i, q_{t-1},\ldots,q_1) = P(q_{t+1}=j\mid q_t=i) = a_{ij}`)}.`,
     tg: { q: 'Markov chain-a define panni Markov property-a sollunga.', a: 'Adutha state ippo irukura state-a mattum depend panra states sequence. Formula: P(q_{t+1} | q_t, …, q_1) = P(q_{t+1} | q_t) = a_ij nu ezhudhunga.' } },
   { q: 'What is a transition matrix? State its two properties.', co: 'CO1', k: 'K1',
     a: `The N × N matrix ${T(R`A = [a_{ij}]`)} with ${T(R`a_{ij} = P(q_{t+1}=j\mid q_t=i)`)} (row = from, column = to). Properties: (i) ${T(R`a_{ij} \ge 0`)}; (ii) every row sums to 1, ${T(R`\sum_j a_{ij} = 1`)} (it is a stochastic matrix).`,
     tg: { q: 'Transition matrix enna? Adhoda rendu properties sollunga.', a: 'N × N matrix, a_ij = i-la irundhu j-ku pora chance. (i) ellam ≥ 0, (ii) ovvoru row-um add panna 1.' } },
   { q: 'For a weather chain with π = (0.6, 0.4) and A = [[0.7, 0.3], [0.4, 0.6]] (Rainy, Sunny), find P(Rainy, Rainy, Sunny, Sunny).', co: 'CO1', k: 'K3',
     a: `${T(R`P = \pi_R\,a_{RR}\,a_{RS}\,a_{SS} = 0.6 \times 0.7 \times 0.3 \times 0.6 = 0.0756`)}.`,
     tg: { q: 'Weather chain-ku P(R, R, S, S) kandupidinga.', a: 'Start π_R, appuram moonu transitions multiply: 0.6 × 0.7 × 0.3 × 0.6 = 0.0756.' } },
   { q: 'Define a Hidden Markov Model. What are its parameters?', co: 'CO1', k: 'K1',
     a: 'An HMM is a doubly stochastic process: a hidden Markov chain of states, each of which emits an observable symbol with some probability. Parameters λ = (A, B, π): A = state transition probabilities a<sub>ij</sub>, B = emission (observation) probabilities b<sub>j</sub>(k) = P(o<sub>t</sub> = v<sub>k</sub> | q<sub>t</sub> = j), π = initial state probabilities π<sub>i</sub> = P(q<sub>1</sub> = i).',
     tg: { q: 'HMM-a define panni adhoda parameters sollunga.', a: 'Hidden Markov chain + ovvoru state-um oru visible symbol-a emit pannum. λ = (A transitions, B emissions, π initial) nu moonaiyum define pannunga.' } },
   { q: 'Distinguish between hidden states and observations, with an example.', co: 'CO1', k: 'K2',
     a: 'Hidden states are the true situation that cannot be observed directly and follow the Markov chain (e.g. the weather Rainy / Sunny). Observations are what we actually see, produced by the hidden state at that time (e.g. a person\'s activity walk / shop / clean). In speech: hidden = phonemes, observed = acoustic frames.',
     tg: { q: 'Hidden states, observations — vidhyaasam example-oda.', a: 'Hidden = paakka mudiyaadha unmai nilamai (weather). Observation = naama paakkuradhu (activity), andha time hidden state-aal produce aagudhu. Speech: phonemes vs sound frames.' } },
   { q: 'State the two basic assumptions of an HMM.', co: 'CO1', k: 'K1',
     a: `(1) <b>Markov assumption:</b> ${T(R`P(q_t\mid q_{t-1},\ldots,q_1) = P(q_t\mid q_{t-1})`)}. (2) <b>Output independence:</b> ${T(R`P(o_t\mid q_1..q_T, o_1..o_{t-1},o_{t+1}..o_T) = P(o_t\mid q_t)`)}: each observation depends only on the current hidden state.`,
     tg: { q: 'HMM-oda rendu assumptions.', a: '(1) Markov: hidden state munnaadi state-a mattum depend. (2) Output independence: observation adhe time state-a mattum depend.' } },
   { q: 'List the three fundamental problems of HMMs and the algorithm used for each.', co: 'CO1', k: 'K1',
     a: '(1) <b>Evaluation:</b> compute P(O | λ) → forward (or backward) algorithm. (2) <b>Decoding:</b> find the most likely state sequence Q* → Viterbi algorithm. (3) <b>Learning:</b> adjust λ to maximise P(O | λ) → Baum–Welch (EM, forward–backward); counting (maximum likelihood) when states are labelled.',
     tg: { q: 'HMM-oda moonu problems, ovvonnukkum algorithm.', a: 'Evaluation → forward; Decoding → Viterbi; Learning → Baum–Welch (states theriyum-na counting).' } },
   { q: 'Write the expression for the joint probability P(O, Q | λ) of an observation sequence and a state sequence.', co: 'CO1', k: 'K2',
     a: `${T(R`P(O,Q\mid\lambda) = \pi_{q_1}b_{q_1}(o_1)\,a_{q_1q_2}b_{q_2}(o_2)\cdots a_{q_{T-1}q_T}b_{q_T}(o_T)`)}: start probability, then for every step one transition and one emission (2T factors). Example: Q = S R R, O = walk shop clean: 0.4 × 0.6 × 0.4 × 0.4 × 0.7 × 0.5 = 0.01344.`,
     tg: { q: 'P(O, Q | λ) expression ezhudhunga.', a: 'π b, appuram ovvoru step-ukkum a b: 2T factors. Example S R R-ku 0.01344.' } },
   { q: 'Why is the direct (brute-force) evaluation of P(O | λ) impractical?', co: 'CO1', k: 'K2',
     a: `It sums P(O, Q | λ) over all ${T(R`N^T`)} state sequences, each needing about 2T multiplications: about ${T(R`2T\cdot N^T`)} operations. For N = 5, T = 100 this is about ${T(R`10^{72}`)}, which is infeasible. The forward algorithm needs only about ${T(R`N^2T`)} = 2500.`,
     tg: { q: 'Brute-force evaluation yen practical illa?', a: 'N^T paths × 2T multiplications ≈ 2T·N^T, exponential. N = 5, T = 100-ku 10⁷²; forward 2500 dhaan.' } },
   { q: 'Define the forward variable and write the forward recursion.', co: 'CO1', k: 'K1',
     a: `${T(R`\alpha_t(j) = P(o_1,\ldots,o_t,\,q_t=j\mid\lambda)`)}. Initialisation ${T(R`\alpha_1(j) = \pi_jb_j(o_1)`)}; induction ${T(R`\alpha_{t+1}(j) = \big[\sum_{i=1}^N\alpha_t(i)a_{ij}\big]b_j(o_{t+1})`)}; termination ${T(R`P(O\mid\lambda) = \sum_j\alpha_T(j)`)}.`,
     tg: { q: 'Forward variable define panni recursion ezhudhunga.', a: 'α_t(j) = first t observations-um time t-la j-um serndha chance. Init π b, induction [Σ α a] b, termination Σ α_T.' } },
   { q: 'For the weather HMM (π = (0.6, 0.4), b<sub>R</sub>(walk) = 0.1, b<sub>S</sub>(walk) = 0.6), compute α₁ when the first observation is walk.', co: 'CO1', k: 'K3',
     a: `${T(R`\alpha_1(R) = 0.6 \times 0.1 = 0.06,\quad \alpha_1(S) = 0.4 \times 0.6 = 0.24`)}.`,
     tg: { q: 'First observation walk-ku α₁ kandupidinga.', a: 'α₁(j) = π_j × b_j(walk): 0.06, 0.24.' } },
   { q: 'Compare the computational cost of the forward algorithm with brute force for N = 2, T = 3 and for N = 5, T = 100.', co: 'CO1', k: 'K3',
     a: `Brute force ≈ ${T(R`2T\cdot N^T`)}: 6 × 8 = 48 and 200 × 5¹⁰⁰ ≈ 1.6 × 10⁷². Forward ≈ ${T(R`N^2T`)}: 4 × 3 = 12 and 25 × 100 = 2500. Forward is linear in T; brute force is exponential.`,
     tg: { q: 'Forward vs brute force cost compare pannunga.', a: '2T·N^T: 48, 1.6 × 10⁷². N²T: 12, 2500. Forward T-la linear, brute force exponential.' } },
   { q: 'Define the Viterbi variable δ<sub>t</sub>(j) and the back-pointer ψ<sub>t</sub>(j).', co: 'CO1', k: 'K1',
     a: `${T(R`\delta_t(j) = \max_{q_1..q_{t-1}} P(q_1..q_{t-1},q_t=j,\,o_1..o_t\mid\lambda)`)}: the probability of the best single path ending in j at time t. Recursion ${T(R`\delta_t(j) = \max_i\delta_{t-1}(i)a_{ij}\,b_j(o_t)`)}; ${T(R`\psi_t(j) = \arg\max_i \delta_{t-1}(i)a_{ij}`)} stores the best predecessor.`,
     tg: { q: 'δ_t(j), ψ_t(j) define pannunga.', a: 'δ = j-la mudiyura best ore path chance; max recursion. ψ = andha best path-la munnaadi state (argmax).' } },
   { q: 'Differentiate between the forward algorithm and the Viterbi algorithm.', co: 'CO1', k: 'K2',
     a: 'Forward solves evaluation: it <b>sums</b> over all paths into each state, giving P(O | λ). Viterbi solves decoding: it takes the <b>max</b> over incoming paths, stores back-pointers, and returns the single best path Q* and P*. Same trellis and same O(N²T) cost; Σ ↔ max.',
     tg: { q: 'Forward, Viterbi vidhyaasam.', a: 'Forward = Σ, P(O) kudukkum (evaluation). Viterbi = max + back-pointers, best path kudukkum (decoding). Rendum N²T.' } },
   { q: 'How is the most likely state sequence recovered at the end of the Viterbi algorithm?', co: 'CO1', k: 'K2',
     a: `Termination: ${T(R`P^* = \max_j\delta_T(j)`)}, ${T(R`q_T^* = \arg\max_j\delta_T(j)`)}. Backtracking: for t = T − 1 down to 1, ${T(R`q_t^* = \psi_{t+1}(q_{t+1}^*)`)}. Example: q₃* = R, q₂* = ψ₃(R) = R, q₁* = ψ₂(R) = S → S R R.`,
     tg: { q: 'Viterbi kadaisiya best path epdi edukkuradhu?', a: 'Last column periya δ → q_T*. Appuram ψ-a pinnaadi follow: q_t* = ψ_{t+1}(q_{t+1}*). Example S R R.' } },
   { q: 'What is the stationary distribution of a Markov chain? Find it for A = [[0.7, 0.3], [0.4, 0.6]].', co: 'CO1', k: 'K3',
     a: `A distribution p with p = pA (unchanged by one step): the long-run fraction of time in each state. With p = (x, 1 − x): ${T(R`x = 0.7x + 0.4(1-x) \Rightarrow 0.7x = 0.4 \Rightarrow x = 4/7`)}. So p = (0.5714, 0.4286).`,
     tg: { q: 'Stationary distribution enna? Indha A-ku kandupidinga.', a: 'p = pA aagura distribution = long-run share. x = 0.7x + 0.4(1 − x) → x = 4/7 = 0.5714.' } },
   { q: 'How are the transition and emission probabilities estimated when the state sequence is known?', co: 'CO1', k: 'K2',
     a: `By counting (maximum likelihood): ${T(R`\hat a_{ij} = \frac{n(i\to j)}{\sum_k n(i\to k)}`)}, ${T(R`\hat b_j(k) = \frac{n(q_t=j,\,o_t=v_k)}{n(q_t=j)}`)}, ${T(R`\hat\pi_i`)} = fraction of sequences starting in i. Example: R→R 4, R→S 2 gives â<sub>RR</sub> = 4/6 = 0.667.`,
     tg: { q: 'States theriyum bodhu A, B epdi estimate pannuradhu?', a: 'Count panni row total-aal divide: â_ij = n(i→j)/n(i→·), b̂_j(k) = n(j, k)/n(j). Example 4/6 = 0.667.' } },
   { q: 'What is the Baum–Welch algorithm?', co: 'CO1', k: 'K2',
     a: 'An EM algorithm that learns λ from observations alone. E-step: with the current λ, run forward–backward to get γ<sub>t</sub>(i) (state probabilities) and ξ<sub>t</sub>(i, j) (transition probabilities). M-step: re-estimate a<sub>ij</sub> = Σξ / Σγ, b<sub>j</sub>(k) = Σ<sub>o_t = k</sub>γ / Σγ, π<sub>i</sub> = γ<sub>1</sub>(i). Repeat; P(O | λ) never decreases, and it converges to a local maximum.',
     tg: { q: 'Baum–Welch algorithm enna?', a: 'Hidden states theriyaama λ kathukkura EM. E-step: forward–backward vechu γ, ξ. M-step: expected counts vechu A, B, π re-estimate. Repeat; local maximum-ku converge.' } },
   { q: 'Define the backward variable β<sub>t</sub>(i) and write its recursion.', co: 'CO1', k: 'K1',
     a: `${T(R`\beta_t(i) = P(o_{t+1},\ldots,o_T\mid q_t=i,\lambda)`)}. ${T(R`\beta_T(i) = 1`)}, ${T(R`\beta_t(i) = \sum_j a_{ij}\,b_j(o_{t+1})\,\beta_{t+1}(j)`)}, and ${T(R`P(O\mid\lambda) = \sum_i \pi_i b_i(o_1)\beta_1(i)`)}.`,
     tg: { q: 'Backward variable β define panni recursion ezhudhunga.', a: 'β_t(i) = state i-la irundhaa future observations chance. β_T = 1, β_t(i) = Σ_j a_ij b_j(o_{t+1}) β_{t+1}(j).' } },
   { q: 'Give two applications of HMMs and two of their limitations.', co: 'CO1', k: 'K2',
     a: 'Applications: speech recognition (hidden phonemes, observed acoustic frames); part-of-speech tagging (hidden tags, observed words); also gene finding and activity recognition. Limitations: only first-order memory (no long-range context); Baum–Welch reaches only a local maximum; probabilities underflow on long sequences (use logs or scaling); zero counts need smoothing.',
     tg: { q: 'HMM-oda rendu applications, rendu limitations.', a: 'Applications: speech, POS tagging (gene finding). Limitations: ore step memory, local maximum, underflow (logs/scaling), zero counts (smoothing).' } },
  ],
  partB: [
   { q: 'An HMM has hidden states Rainy (R) and Sunny (S) and observations walk, shop, clean, with π = (0.6, 0.4), A = [[0.7, 0.3], [0.4, 0.6]], B = [[0.1, 0.4, 0.5], [0.6, 0.3, 0.1]]. Using the forward algorithm, compute P(O | λ) for O = (walk, shop, clean). Verify the answer by the direct method.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Forward algorithm</b> <span class="mk">2 marks</span> ${tex(R`\alpha_1(j) = \pi_jb_j(o_1),\quad \alpha_t(j) = \Big[\sum_i\alpha_{t-1}(i)a_{ij}\Big]b_j(o_t),\quad P(O\mid\lambda) = \sum_j\alpha_T(j)`)}</li>
       <li><b>t = 1 (walk)</b> <span class="mk">2 marks</span> ${tex(R`\alpha_1(R) = 0.6 \times 0.1 = 0.06,\quad \alpha_1(S) = 0.4 \times 0.6 = 0.24`)}</li>
       <li><b>t = 2 (shop)</b> <span class="mk">3 marks</span> ${tex(R`\alpha_2(R) = (0.06 \times 0.7 + 0.24 \times 0.4) \times 0.4 = 0.138 \times 0.4 = 0.0552`)}${tex(R`\alpha_2(S) = (0.06 \times 0.3 + 0.24 \times 0.6) \times 0.3 = 0.162 \times 0.3 = 0.0486`)}</li>
       <li><b>t = 3 (clean)</b> <span class="mk">3 marks</span> ${tex(R`\alpha_3(R) = (0.0552 \times 0.7 + 0.0486 \times 0.4) \times 0.5 = 0.05808 \times 0.5 = 0.02904`)}${tex(R`\alpha_3(S) = (0.0552 \times 0.3 + 0.0486 \times 0.6) \times 0.1 = 0.04572 \times 0.1 = 0.004572`)}</li>
       <li><b>Termination</b> <span class="mk">1 mark</span> ${tex(R`P(O\mid\lambda) = 0.02904 + 0.004572 = 0.033612`)}</li>
       <li><b>Verification</b> <span class="mk">2 marks</span> The 2³ = 8 paths give RRR 0.00588, RRS 0.000504, RSR 0.00108, RSS 0.000324, SRR 0.01344, SRS 0.001152, SSR 0.00864, SSS 0.002592; their sum is 0.033612 ✓ (48 operations against 12).</li></ol>`,
     tg: { q: 'Weather HMM-ku forward algorithm vechu P(walk, shop, clean | λ) kandupidichu, direct method-aal verify pannunga.', a: 'Plan: formulas ezhudhi → α₁ = (0.06, 0.24) → α₂ = (0.0552, 0.0486) → α₃ = (0.02904, 0.004572) → sum 0.033612 → 8 paths table potu sum check. Ovvoru step-layum bracket (Σ) munnaadi, emission appuram.' } },
   { q: 'For the HMM of the previous question, find the most likely hidden state sequence for O = (walk, shop, clean) using the Viterbi algorithm. Show the δ and ψ tables and the backtracking. What fraction of P(O | λ) does this path explain?', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Algorithm</b> <span class="mk">2 marks</span> ${tex(R`\delta_1(j) = \pi_jb_j(o_1);\ \ \delta_t(j) = \max_i\delta_{t-1}(i)a_{ij}\,b_j(o_t);\ \ \psi_t(j) = \arg\max_i\delta_{t-1}(i)a_{ij}`)}</li>
       <li><b>t = 1</b> <span class="mk">1 mark</span> ${tex(R`\delta_1 = (0.06,\ 0.24)`)}</li>
       <li><b>t = 2</b> <span class="mk">3 marks</span> ${tex(R`\delta_2(R) = \max(0.042, 0.096) \times 0.4 = 0.0384,\ \psi_2(R) = S`)}${tex(R`\delta_2(S) = \max(0.018, 0.144) \times 0.3 = 0.0432,\ \psi_2(S) = S`)}</li>
       <li><b>t = 3</b> <span class="mk">3 marks</span> ${tex(R`\delta_3(R) = \max(0.02688, 0.01728) \times 0.5 = 0.01344,\ \psi_3(R) = R`)}${tex(R`\delta_3(S) = \max(0.01152, 0.02592) \times 0.1 = 0.002592,\ \psi_3(S) = S`)}</li>
       <li><b>Termination and backtracking</b> <span class="mk">3 marks</span> ${tex(R`P^* = \max(0.01344, 0.002592) = 0.01344,\ q_3^* = R,\ q_2^* = \psi_3(R) = R,\ q_1^* = \psi_2(R) = S`)} Best path: <b>Sunny → Rainy → Rainy</b>.</li>
       <li><b>Share</b> <span class="mk">1 mark</span> 0.01344 ÷ 0.033612 = 0.400: the best path explains 40% of P(O | λ); it is also the largest row of the brute-force table.</li></ol>`,
     tg: { q: 'Adhe HMM-ku Viterbi vechu walk, shop, clean-ku romba likely hidden sequence; δ, ψ tables, backtracking kaattunga; adhu P(O)-la evlo fraction?', a: 'Plan: formulas → δ₁ = (0.06, 0.24) → δ₂ = (0.0384, 0.0432), ψ₂ = (S, S) → δ₃ = (0.01344, 0.002592), ψ₃ = (R, S) → q₃* = R → backtrack S R R → 0.01344/0.033612 = 40%. Candidates rendaiyum ezhudhi max-a underline pannunga.' } },
   { q: 'Define a Markov chain, the Markov property and the transition matrix. For the two-state chain with π = (0.6, 0.4) and A = [[0.7, 0.3], [0.4, 0.6]] find (i) P(R, R, S, S), (ii) A² and the probability of rain two days after a rainy day, (iii) the distribution on days 2 and 3, and (iv) the stationary distribution.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Definitions</b> <span class="mk">3 marks</span> A Markov chain is a sequence of states in which ${T(R`P(q_{t+1}\mid q_t,\ldots,q_1) = P(q_{t+1}\mid q_t)`)} (Markov property). The transition matrix ${T(R`A = [a_{ij}]`)}, ${T(R`a_{ij} = P(q_{t+1}=j\mid q_t=i)`)}, has non-negative entries and rows summing to 1. By the chain rule, ${T(R`P(q_1..q_T) = \pi_{q_1}\prod a_{q_{t-1}q_t}`)}.</li>
       <li><b>(i)</b> <span class="mk">2 marks</span> ${tex(R`P(R,R,S,S) = 0.6 \times 0.7 \times 0.3 \times 0.6 = 0.0756`)}</li>
       <li><b>(ii)</b> <span class="mk">3 marks</span> ${tex(R`A^2 = \begin{bmatrix}0.7^2 + 0.3(0.4) & 0.7(0.3) + 0.3(0.6)\\ 0.4(0.7) + 0.6(0.4) & 0.4(0.3) + 0.6^2\end{bmatrix} = \begin{bmatrix}0.61 & 0.39\\ 0.52 & 0.48\end{bmatrix}`)} P(rain two days after rain) = (A²)<sub>RR</sub> = 0.61.</li>
       <li><b>(iii)</b> <span class="mk">2 marks</span> ${tex(R`p_2 = (0.6, 0.4)A = (0.58, 0.42),\quad p_3 = p_2A = (0.574, 0.426)`)}</li>
       <li><b>(iv)</b> <span class="mk">3 marks</span> ${tex(R`p = pA,\ p = (x, 1-x):\ x = 0.7x + 0.4(1-x) \Rightarrow x = \tfrac{4}{7}`)} Stationary distribution (0.5714, 0.4286); the day distributions 0.6, 0.58, 0.574, … approach it because the gap shrinks by a − b = 0.3 each day.</li></ol>`,
     tg: { q: 'Markov chain, Markov property, transition matrix define panni, indha chain-ku (i)–(iv) kandupidinga.', a: 'Plan: definitions + chain rule → (i) 0.0756 → (ii) A² full-aa multiply, 0.61 → (iii) p₂ = (0.58, 0.42), p₃ = (0.574, 0.426) → (iv) x = 0.7x + 0.4(1 − x) → 4/7.' } },
   { q: 'Explain the Hidden Markov Model with a neat diagram. Define its elements λ = (A, B, π), state its assumptions, and explain the three fundamental problems with a suitable example.', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol>
       <li><b>Idea and diagram</b> <span class="mk">3 marks</span> A hidden Markov chain of states (top row, e.g. Rainy ⇄ Sunny with arrows a<sub>ij</sub>) where each state emits a visible symbol (bottom row: walk, shop, clean, with arrows b<sub>j</sub>(k)). We observe only the bottom row.</li>
       <li><b>Elements</b> <span class="mk">3 marks</span> N states S = {s₁..s<sub>N</sub>}, M symbols V = {v₁..v<sub>M</sub>}; ${T(R`A = [a_{ij}]`)}, ${T(R`a_{ij} = P(q_{t+1}=s_j\mid q_t=s_i)`)}; ${T(R`B = [b_j(k)]`)}, ${T(R`b_j(k) = P(o_t = v_k\mid q_t = s_j)`)}; ${T(R`\pi_i = P(q_1 = s_i)`)}. Rows of A and B and π each sum to 1. Example: π = (0.6, 0.4), A = [[0.7, 0.3], [0.4, 0.6]], B = [[0.1, 0.4, 0.5], [0.6, 0.3, 0.1]].</li>
       <li><b>Assumptions</b> <span class="mk">2 marks</span> First-order Markov hidden chain; output independence (o<sub>t</sub> depends only on q<sub>t</sub>); stationarity (A, B do not change with t).</li>
       <li><b>Three problems</b> <span class="mk">5 marks</span> (1) <b>Evaluation</b> P(O | λ) by the forward algorithm, e.g. P(walk, shop, clean) = 0.033612; used to choose between models (one HMM per word in speech). (2) <b>Decoding</b> Q* = argmax P(Q | O, λ) by Viterbi, e.g. Sunny, Rainy, Rainy; used for tagging. (3) <b>Learning</b> λ* = argmax P(O | λ) by Baum–Welch (EM) or counting if states are labelled, e.g. â<sub>RR</sub> = 4/6 from a diary.</li></ol>`,
     tg: { q: 'HMM-a diagram-oda explain panni, λ = (A, B, π), assumptions, moonu problems example-oda.', a: 'Plan: two-layer diagram varaiyunga → N, M, A, B, π define + weather numbers → assumptions moonu → ovvoru problem-kkum formula, algorithm, weather example, real use.' } },
   { q: 'Derive the forward algorithm for computing P(O | λ) and show that its complexity is O(N²T). Verify it for O = (shop, walk) on the weather HMM by listing all hidden paths.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Definition</b> <span class="mk">1 mark</span> ${T(R`\alpha_t(j) = P(o_1..o_t,\,q_t=j\mid\lambda)`)}.</li>
       <li><b>Derivation</b> <span class="mk">4 marks</span> ${tex(R`\alpha_1(j) = P(q_1=j)P(o_1\mid q_1=j) = \pi_jb_j(o_1)`)}${tex(R`\alpha_t(j) = \sum_i P(o_1..o_{t-1},q_{t-1}=i)\,P(q_t=j\mid q_{t-1}=i)\,P(o_t\mid q_t=j) = \Big[\sum_i\alpha_{t-1}(i)a_{ij}\Big]b_j(o_t)`)} using total probability, the chain rule and the two HMM assumptions; b<sub>j</sub>(o<sub>t</sub>) is taken out of the sum (distributive law). Finally ${T(R`P(O\mid\lambda) = \sum_j\alpha_T(j)`)}.</li>
       <li><b>Complexity</b> <span class="mk">2 marks</span> Each of N states per step sums N terms: N² per step, T steps → O(N²T), against 2T·N<sup>T</sup> for brute force.</li>
       <li><b>Forward for (shop, walk)</b> <span class="mk">3 marks</span> ${tex(R`\alpha_1 = (0.6 \times 0.4,\ 0.4 \times 0.3) = (0.24,\ 0.12)`)}${tex(R`\alpha_2(R) = (0.168 + 0.048)\times 0.1 = 0.0216,\quad \alpha_2(S) = (0.072 + 0.072)\times 0.6 = 0.0864`)}${tex(R`P(O\mid\lambda) = 0.108`)}</li>
       <li><b>All paths</b> <span class="mk">3 marks</span> RR: 0.6 × 0.4 × 0.7 × 0.1 = 0.0168; RS: 0.6 × 0.4 × 0.3 × 0.6 = 0.0432; SR: 0.4 × 0.3 × 0.4 × 0.1 = 0.0048; SS: 0.4 × 0.3 × 0.6 × 0.6 = 0.0432. Sum = 0.108 ✓. (RR + SR = 0.0216 = α₂(R) and RS + SS = 0.0864 = α₂(S): α groups the paths by their last state.)</li></ol>`,
     tg: { q: 'Forward algorithm derive panni O(N²T) nu kaattunga; (shop, walk)-ku ella paths list panni verify pannunga.', a: 'Plan: α define → base case → total probability + chain rule + assumptions → b veliya → termination → N²T → α table (0.24, 0.12; 0.0216, 0.0864; 0.108) → 4 paths sum 0.108, α₂ = last state vaari group nu point pannunga.' } },
   { q: 'Explain how the parameters of an HMM are learnt (a) when the state sequences are known and (b) when they are hidden. For (a), estimate π, A and B from the labelled sequences "R:clean R:clean R:shop S:walk S:walk", "S:walk S:shop R:clean R:walk R:shop" and "R:shop S:walk S:clean R:clean". For (b), outline the Baum–Welch algorithm.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>(a) Counting = maximum likelihood</b> <span class="mk">2 marks</span> ${tex(R`\hat\pi_i = \frac{n(q_1=i)}{\#\text{seq}},\ \ \hat a_{ij} = \frac{n(i\to j)}{\sum_k n(i\to k)},\ \ \hat b_j(k) = \frac{n(j,v_k)}{n(j)}`)} (Lagrange multipliers on Σ = 1 give these fractions).</li>
       <li><b>Counts</b> <span class="mk">2 marks</span> Starts R 2, S 1. Moves: R→R 4, R→S 2, S→R 2, S→S 3. Rainy days 8 (walk 1, shop 3, clean 4); Sunny days 6 (walk 4, shop 1, clean 1).</li>
       <li><b>Estimates</b> <span class="mk">3 marks</span> ${tex(R`\hat\pi = (0.667, 0.333),\ \hat A = \begin{bmatrix}0.667 & 0.333\\ 0.4 & 0.6\end{bmatrix},\ \hat B = \begin{bmatrix}0.125 & 0.375 & 0.5\\ 0.667 & 0.167 & 0.167\end{bmatrix}`)} Transitions are divided by the moves out of a state (6 for R), not by the number of Rainy days (8).</li>
       <li><b>(b) Baum–Welch</b> <span class="mk">4 marks</span> Start with a guess λ. E-step: forward α and backward β; ${tex(R`\gamma_t(i) = \frac{\alpha_t(i)\beta_t(i)}{P(O\mid\lambda)},\quad \xi_t(i,j) = \frac{\alpha_t(i)a_{ij}b_j(o_{t+1})\beta_{t+1}(j)}{P(O\mid\lambda)}`)} M-step: ${tex(R`\hat\pi_i = \gamma_1(i),\ \hat a_{ij} = \frac{\sum_{t=1}^{T-1}\xi_t(i,j)}{\sum_{t=1}^{T-1}\gamma_t(i)},\ \hat b_j(k) = \frac{\sum_{t:o_t=v_k}\gamma_t(j)}{\sum_t\gamma_t(j)}`)} Repeat until P(O | λ) stops improving.</li>
       <li><b>Properties</b> <span class="mk">2 marks</span> It is EM: P(O | λ) never decreases, converges to a local maximum, depends on the initial guess; use several starts and smoothing for unseen symbols.</li></ol>`,
     tg: { q: 'HMM parameters (a) states theriyum bodhu, (b) hidden-aa irukkum bodhu epdi kathukkuradhu; (a)-ku diary-la estimate, (b)-ku Baum–Welch outline.', a: 'Plan: counting formulas → counts table (starts 2/1, moves 4, 2, 2, 3, emissions) → π, A, B fractions → Baum–Welch: guess → E (α, β, γ, ξ) → M (re-estimate) → repeat → local maximum.' } },
   { q: 'An HMM models the weather (Hot H, Cold C) from the number of ice creams eaten (1, 2 or 3): π = (0.8, 0.2), A = [[0.6, 0.4], [0.5, 0.5]], b<sub>H</sub> = (0.2, 0.4, 0.4), b<sub>C</sub> = (0.5, 0.4, 0.1). For O = (3, 1, 3) find (a) P(O | λ) by the forward algorithm and (b) the most likely weather sequence by Viterbi.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>(a) t = 1</b> <span class="mk">1 mark</span> ${tex(R`\alpha_1(H) = 0.8 \times 0.4 = 0.32,\quad \alpha_1(C) = 0.2 \times 0.1 = 0.02`)}</li>
       <li><b>t = 2 (1 ice cream)</b> <span class="mk">2 marks</span> ${tex(R`\alpha_2(H) = (0.32 \times 0.6 + 0.02 \times 0.5) \times 0.2 = 0.202 \times 0.2 = 0.0404`)}${tex(R`\alpha_2(C) = (0.32 \times 0.4 + 0.02 \times 0.5) \times 0.5 = 0.138 \times 0.5 = 0.069`)}</li>
       <li><b>t = 3 (3 ice creams)</b> <span class="mk">2 marks</span> ${tex(R`\alpha_3(H) = (0.0404 \times 0.6 + 0.069 \times 0.5) \times 0.4 = 0.05874 \times 0.4 = 0.023496`)}${tex(R`\alpha_3(C) = (0.0404 \times 0.4 + 0.069 \times 0.5) \times 0.1 = 0.05066 \times 0.1 = 0.005066`)}</li>
       <li><b>P(O | λ)</b> <span class="mk">1 mark</span> ${tex(R`0.023496 + 0.005066 = 0.028562`)}</li>
       <li><b>(b) Viterbi</b> <span class="mk">5 marks</span> ${tex(R`\delta_1 = (0.32,\ 0.02)`)}${tex(R`\delta_2(H) = \max(0.192, 0.01) \times 0.2 = 0.0384\ (\psi = H),\quad \delta_2(C) = \max(0.128, 0.01) \times 0.5 = 0.064\ (\psi = H)`)}${tex(R`\delta_3(H) = \max(0.02304, 0.032) \times 0.4 = 0.0128\ (\psi = C),\quad \delta_3(C) = \max(0.01536, 0.032) \times 0.1 = 0.0032\ (\psi = C)`)}</li>
       <li><b>Backtracking</b> <span class="mk">2 marks</span> q₃* = H (0.0128 &gt; 0.0032), q₂* = ψ₃(H) = C, q₁* = ψ₂(C) = H. Most likely weather <b>Hot, Cold, Hot</b> with P* = 0.0128 (45% of P(O)).</li></ol>`,
     tg: { q: 'Ice-cream HMM (Hot/Cold): O = (3, 1, 3)-ku (a) forward vechu P(O), (b) Viterbi vechu best weather.', a: 'Plan: α₁ = (0.32, 0.02) → α₂ = (0.0404, 0.069) → α₃ = (0.023496, 0.005066) → 0.028562. Viterbi: δ₂ = (0.0384, 0.064), δ₃ = (0.0128, 0.0032), ψ₃(H) = C, ψ₂(C) = H → H C H.' } },
   { q: 'Explain the use of HMMs in speech recognition and part-of-speech tagging. State the assumptions of an HMM, discuss its limitations and suggest remedies.', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol>
       <li><b>Speech recognition</b> <span class="mk">3 marks</span> The speech signal is cut into frames (about 10 ms) turned into feature vectors: the observations. Hidden states are sub-phoneme units; each word has an HMM built from phoneme HMMs. Evaluation (forward) scores each word model; Viterbi decodes the best word / phoneme sequence; Baum–Welch trains the models from recorded speech.</li>
       <li><b>POS tagging</b> <span class="mk">3 marks</span> Hidden states = tags (noun, verb, determiner …), observations = words. A = tag-to-tag probabilities (e.g. P(noun | determiner)), B = P(word | tag), both counted from a tagged corpus. Viterbi gives the best tag sequence; an ambiguous word ("book": noun or verb) is resolved by its neighbours through A.</li>
       <li><b>Assumptions</b> <span class="mk">2 marks</span> First-order Markov; output independence; stationary A and B; a fixed number of states.</li>
       <li><b>Limitations and remedies</b> <span class="mk">5 marks</span> (i) One-step memory, no long context → higher-order HMMs, or RNN / LSTM / transformer models. (ii) Output independence ignores overlapping features → discriminative models such as CRFs. (iii) Baum–Welch finds a local maximum → good initialisation, several restarts. (iv) Underflow on long sequences → log probabilities (Viterbi) or scaling (forward–backward). (v) Zero counts → Laplace / add-one smoothing. (vi) N must be chosen → model selection on validation data.</li></ol>`,
     tg: { q: 'Speech recognition, POS tagging-la HMM use; assumptions, limitations, remedies.', a: 'Plan: speech (frames = observations, phoneme states, forward/Viterbi/Baum–Welch) → POS (tags hidden, words observed, counting, Viterbi, ambiguity) → assumptions → limitations ovvonnukkum remedy (memory → LSTM, local max → restarts, underflow → logs, zeros → smoothing).' } },
   { q: 'Write Python functions for the forward algorithm and the Viterbi algorithm. Explain each step and trace them for O = (walk, shop, clean) on the weather HMM.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Program</b> <span class="mk">5 marks</span><pre class="cb">pi = [0.6, 0.4]
A = [[0.7, 0.3], [0.4, 0.6]]
B = [[0.1, 0.4, 0.5], [0.6, 0.3, 0.1]]
N = 2

def forward(obs):
    alpha = [pi[j] * B[j][obs[0]] for j in range(N)]
    for t in range(1, len(obs)):
        alpha = [sum(alpha[i] * A[i][j] for i in range(N)) * B[j][obs[t]]
                 for j in range(N)]
    return sum(alpha)

def viterbi(obs):
    delta = [pi[j] * B[j][obs[0]] for j in range(N)]
    back = []
    for t in range(1, len(obs)):
        ptr = [max(range(N), key=lambda i: delta[i] * A[i][j]) for j in range(N)]
        delta = [delta[ptr[j]] * A[ptr[j]][j] * B[j][obs[t]] for j in range(N)]
        back.append(ptr)
    path = [max(range(N), key=lambda j: delta[j])]
    for ptr in reversed(back):
        path.insert(0, ptr[path[0]])
    return path, max(delta)

print(forward([0, 1, 2]), viterbi([0, 1, 2]))</pre></li>
       <li><b>Explanation</b> <span class="mk">3 marks</span> forward: initial column π b; each step builds the next column with the Σ over previous states and the emission; returns the sum of the last column. viterbi: same loop with max; ptr stores the argmax (ψ); at the end the best last state is followed back with insert(0, …).</li>
       <li><b>Trace forward</b> <span class="mk">2 marks</span> alpha: [0.06, 0.24] → [0.0552, 0.0486] → [0.02904, 0.004572]; return 0.033612.</li>
       <li><b>Trace Viterbi</b> <span class="mk">2 marks</span> delta: [0.06, 0.24] → [0.0384, 0.0432] (ptr [1, 1]) → [0.01344, 0.002592] (ptr [0, 1]); path [1, 0, 0] = S R R.</li>
       <li><b>Output</b> <span class="mk">1 mark</span> 0.033612… and ([1, 0, 0], 0.01344…).</li></ol>`,
     tg: { q: 'Forward, Viterbi-ku Python functions ezhudhi, explain panni, walk, shop, clean-ku trace pannunga.', a: 'Plan: model + forward (Σ) + viterbi (max, ptr, backtrack) code → ovvoru line artham → alpha columns 0.06/0.24 → 0.0552/0.0486 → 0.02904/0.004572 → delta columns + ptr → S R R.' } },
   { q: 'Compare the forward algorithm and the Viterbi algorithm. Explain the difference between Viterbi decoding and posterior (state-by-state) decoding. For the weather HMM and O = (walk, walk), compute P(O | λ), the Viterbi path, and the posterior probability of each state on each day.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Comparison</b> <span class="mk">3 marks</span> Both fill an N × T trellis in O(N²T). Forward: Σ over incoming paths → P(O | λ) (evaluation). Viterbi: max over incoming paths + back-pointers → the single best path Q* and P* (decoding). P* ≤ P(O | λ) always.</li>
       <li><b>Viterbi vs posterior decoding</b> <span class="mk">3 marks</span> Posterior decoding picks ${T(R`\hat q_t = \arg\max_i\gamma_t(i)`)} with ${T(R`\gamma_t(i) = \alpha_t(i)\beta_t(i)/P(O\mid\lambda)`)}: the most likely state on each day separately; it maximises the expected number of correct states but the sequence may contain impossible moves (a<sub>ij</sub> = 0). Viterbi maximises the probability of the whole sequence.</li>
       <li><b>Forward</b> <span class="mk">2 marks</span> ${tex(R`\alpha_1 = (0.06, 0.24);\ \ \alpha_2(R) = (0.042 + 0.096)\times0.1 = 0.0138,\ \ \alpha_2(S) = (0.018 + 0.144)\times0.6 = 0.0972;\ \ P(O) = 0.111`)}</li>
       <li><b>Viterbi</b> <span class="mk">2 marks</span> ${tex(R`\delta_2(R) = 0.096 \times 0.1 = 0.0096,\ \ \delta_2(S) = 0.144 \times 0.6 = 0.0864\ (\psi = S) \Rightarrow Q^* = (S, S),\ P^* = 0.0864`)} which is 0.0864 ÷ 0.111 = 77.8% of P(O).</li>
       <li><b>Posteriors</b> <span class="mk">3 marks</span> ${tex(R`\beta_1(R) = 0.7(0.1) + 0.3(0.6) = 0.25,\ \ \beta_1(S) = 0.4(0.1) + 0.6(0.6) = 0.40`)}${tex(R`\gamma_1 = \Big(\tfrac{0.06 \times 0.25}{0.111}, \tfrac{0.24 \times 0.40}{0.111}\Big) = (0.135, 0.865),\quad \gamma_2 = \Big(\tfrac{0.0138}{0.111}, \tfrac{0.0972}{0.111}\Big) = (0.124, 0.876)`)} Posterior decoding also gives S, S here.</li></ol>`,
     tg: { q: 'Forward vs Viterbi compare; Viterbi decoding vs posterior decoding; (walk, walk)-ku P(O), Viterbi path, ovvoru naal posterior.', a: 'Plan: Σ vs max table → posterior = ovvoru naal thaniyaa argmax γ, Viterbi = full sequence → α₂ = (0.0138, 0.0972), P = 0.111 → δ₂ = (0.0096, 0.0864) → S S, 77.8% → β₁ = (0.25, 0.40) → γ₁ = (0.135, 0.865), γ₂ = (0.124, 0.876).' } },
  ],
 },

 anims: {
  /* NEW WORD: Markov chain. Walk through Sunny, Sunny, Rainy, Rainy; multiply one transition per day */
  chain(el){
    const seq = [1, 1, 0, 0];
    const lines = ['<b>Markov chain</b>: tomorrow depends only on today', T(R`P(q_{t+1}=j \mid q_t=i) = a_{ij}`), T(R`P(q_1,q_2,q_3,q_4) = \pi_{q_1}\,a_{q_1q_2}\,a_{q_2q_3}\,a_{q_3q_4}`), T(R`= \pi_S \cdot a_{SS} \cdot a_{SR} \cdot a_{RR}`), T(R`= 0.4 \times 0.6 \times 0.4 \times 0.7`), T(R`= 0.0672`), T(R`\text{rows: } 0.7 + 0.3 = 1,\ \ 0.4 + 0.6 = 1`), T(R`p_{n+1} = p_n A \;\to\; (0.5714,\ 0.4286)`)];
    const pic = (cur, edge, upto, mark) => `<div class="pickrow"><div style="min-width:300px">${chainSvg(cur, edge)}</div><div>${upto ? dayChips(seq.slice(0, upto), mark) : `<p class="stepinfo">${L2s('Days will appear here.', 'Naatkal inga varum.')}</p>`}</div></div>`;
    const P = (v, calc, hot) => V('p', 'chance of the sequence so far', 'ippo varaikkum sequence chance', v, calc, hot);
    const dist = [0.6]; for (let n = 1; n < 8; n++) dist.push(dist[n - 1] * 0.7 + (1 - dist[n - 1]) * 0.4);
    const frames = [
      { pic: pic(-1, '', 0), upto: 2, on: 0, vars: [],
        cap: ['The weather in Ooty moves between two states. Each arrow is a <b>transition probability</b>: from Rainy it stays Rainy with 0.7, from Sunny it turns Rainy with 0.4. Let us find the chance of the 4 days <b>Sunny, Sunny, Rainy, Rainy</b>.', 'Ooty weather rendu states-ku naduvula maarum. Ovvoru arrow-um oru <b>transition probability</b>: Rainy-la irundhu Rainy-laye irukka 0.7, Sunny-la irundhu Rainy aaga 0.4. <b>Sunny, Sunny, Rainy, Rainy</b> 4 naal chance kandupidippom.'] },
      { pic: pic(1, '', 1, 0), upto: 4, on: [2, 3], vars: [V('q<sub>1</sub>', 'weather on day 1', 'day 1 weather', 'Sunny', 'the first day of the sequence'), V('π<sub>S</sub>', 'chance of starting Sunny', 'Sunny-la start aagura chance', '0.4', 'from π = (0.6, 0.4)', true), P('0.4', 'π<sub>S</sub>', true)],
        cap: ['Day 1 has no yesterday, so we use the <b>start chance</b> π: Sunny on day 1 has chance <b>0.4</b>.', 'Day 1-ku nethu illa, so <b>start chance</b> π use pannrom: day 1 Sunny chance <b>0.4</b>.'] },
      { pic: pic(1, 'SS', 2, 1), upto: 5, on: 4, vars: [V('a<sub>SS</sub>', 'chance Sunny stays Sunny', 'Sunny Sunny-aave irukura chance', '0.6', 'row Sunny, column Sunny of A', true), P('0.24', '0.4 × 0.6', true)],
        cap: ['Day 2 is Sunny again. Follow the red loop on Sunny: <b>a<sub>SS</sub> = 0.6</b>. Only today matters, so p = 0.4 × 0.6 = <b>0.24</b>.', 'Day 2 thirumba Sunny. Sunny mela red loop: <b>a<sub>SS</sub> = 0.6</b>. Inniki mattum dhaan matter, so p = 0.4 × 0.6 = <b>0.24</b>.'] },
      { pic: pic(0, 'SR', 3, 2), upto: 5, on: 4, vars: [V('a<sub>SR</sub>', 'chance Sunny turns Rainy', 'Sunny Rainy aagura chance', '0.4', 'row Sunny, column Rainy', true), P('0.096', '0.24 × 0.4', true)],
        cap: ['Day 3 turns Rainy: the arrow Sunny → Rainy, <b>a<sub>SR</sub> = 0.4</b>. p = 0.24 × 0.4 = <b>0.096</b>. Day 1 does not matter any more: that is the <b>Markov property</b>.', 'Day 3 Rainy aagudhu: Sunny → Rainy arrow, <b>a<sub>SR</sub> = 0.4</b>. p = 0.24 × 0.4 = <b>0.096</b>. Day 1 ippo matter illa: adhu dhaan <b>Markov property</b>.'] },
      { pic: pic(0, 'RR', 4, 3), upto: 6, on: [4, 5], vars: [V('a<sub>RR</sub>', 'chance Rainy stays Rainy', 'Rainy Rainy-aave irukura chance', '0.7', 'row Rainy, column Rainy', true), P('0.0672', '0.096 × 0.7', true)],
        cap: ['Day 4 stays Rainy: <b>a<sub>RR</sub> = 0.7</b>. Final answer P = 0.4 × 0.6 × 0.4 × 0.7 = <b>0.0672</b>: one start chance and one transition per step.', 'Day 4 Rainy-laye: <b>a<sub>RR</sub> = 0.7</b>. Final answer P = 0.4 × 0.6 × 0.4 × 0.7 = <b>0.0672</b>: oru start chance, ovvoru step-ukkum oru transition.'] },
      { pic: pic(-1, '', 4), upto: 7, on: 6, vars: [V('row R', 'all chances out of Rainy', 'Rainy-la irundhu ella chances', '0.7 + 0.3 = 1', 'something must happen tomorrow'), V('row S', 'all chances out of Sunny', 'Sunny-la irundhu ella chances', '0.4 + 0.6 = 1', 'something must happen tomorrow', true)],
        cap: ['Look at the arrows leaving each state: they add up to <b>1</b>, because tomorrow must be Rainy or Sunny. Every row of A is a probability distribution.', 'Ovvoru state-la irundhu pora arrows-a paarunga: add panna <b>1</b>, yenna naalaikku Rainy illa Sunny aaganum. A-oda ovvoru row-um oru probability distribution.'] },
      { pic: `<div class="pickrow"><div style="min-width:300px">${chainSvg(-1, '')}</div><div class="miniplot"><div class="lhead">${L2s('P(Rainy on day n)', 'Naal n-la P(Rainy)')}</div><div class="mp"></div></div></div>`,
        after: host => MK.plot(host.querySelector('.mp'), { x: [1, 8], y: [0, 1], w: 320, h: 200, xlabel: 'day n', ylabel: 'P(Rainy)', points: dist.map((v, i) => ({ x: i + 1, y: v, r: 4 })), hlines: [{ y: 4 / 7, label: '4/7' }] }),
        upto: 8, on: 7, vars: [V('p<sub>1</sub>', 'chance of rain on day 1', 'day 1 mazhai chance', '0.6', 'π'), V('p<sub>2</sub>', 'chance of rain on day 2', 'day 2 mazhai chance', '0.58', '0.6 × 0.7 + 0.4 × 0.4'), V('x', 'long-run chance of rain', 'long-run mazhai chance', '0.5714', '0.4 ÷ (1 − 0.7 + 0.4)', true)],
        cap: ['Far ahead, the chain forgets where it started: the chance of rain settles at <b>4/7 = 0.5714</b> (the stationary distribution). This chain is the hidden layer of our HMM.', 'Romba dhooram poga poga chain start-a marandhudum: mazhai chance <b>4/7 = 0.5714</b>-la settle aagum (stationary distribution). Indha chain dhaan namma HMM-oda hidden layer.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3400 });
  },

  /* the trellis filling column by column: each α with where it comes from */
  forward(el){
    const O = O3, al = FW, nm = ['R', 'S'];
    const pre = t => [0, 1].map(j => al[t - 1][0] * A[0][j] + al[t - 1][1] * A[1][j]);
    const lines = ['<b>Forward</b>: ' + T(R`\alpha_t(j) = P(o_1..o_t,\ q_t = j)`), T(R`\alpha_1(j) = \pi_j\, b_j(o_1)`), T(`\\alpha_1(R) = 0.6 \\times 0.1 = ${fx(al[0][0])}`), T(`\\alpha_1(S) = 0.4 \\times 0.6 = ${fx(al[0][1])}`), T(R`\alpha_t(j) = \Big[\sum_i \alpha_{t-1}(i)\,a_{ij}\Big]\, b_j(o_t)`)];
    for (let t = 1; t < 3; t++) for (let j = 0; j < 2; j++) lines.push(T(`\\alpha_{${t + 1}}(${nm[j]}) = (${fx(al[t - 1][0])} \\times ${A[0][j]} + ${fx(al[t - 1][1])} \\times ${A[1][j]}) \\times ${B[j][O[t]]} = ${fx(pre(t)[j])} \\times ${B[j][O[t]]} = ${fx(al[t][j])}`));
    lines.push(T(`P(O\\mid\\lambda) = ${fx(al[2][0])} + ${fx(al[2][1])} = ${fx(PO)}`));
    const vals = (t, j) => al.map((col, tt) => col.map((v, jj) => tt < t || (tt === t && jj <= j) ? v : null));
    const box = h => `<div class="fbox" style="margin-top:6px">${h}</div>`;
    const aV = (t, j, hot, calc) => V(`α<sub>${t + 1}</sub>(${nm[j]})`, `chance of the first ${t + 1} observation(s) and ${ST[j]} on day ${t + 1}`, `first ${t + 1} observation(s)-um day ${t + 1} ${ST[j]}-um serndha chance`, fx(al[t][j]), calc || '', hot);
    const frames = [
      { pic: trellis(O, [], {}) + box(L2s('Columns = days, rows = weather. Every circle will hold one α.', 'Columns = naatkal, rows = weather. Ovvoru circle-layum oru α varum.')), upto: 1, on: 0, vars: [],
        cap: ['This grid is the <b>trellis</b>. A hidden path is a route from left to right through one circle per column; there are 2 × 2 × 2 = 8 routes. Instead of following them one by one, we store in every circle the total chance of all routes that reach it.', 'Indha grid dhaan <b>trellis</b>. Oru hidden path = left-la irundhu right-ku, ovvoru column-layum oru circle vazhiya pora route; 2 × 2 × 2 = 8 routes. Onnu onnaa follow pannaama, ovvoru circle-layum adha reach panra ella routes-oda total chance store pannrom.'] },
      { pic: trellis(O, vals(0, 0), { on: [0, 0] }), upto: 3, on: [1, 2], vars: [V('π<sub>R</sub>', 'chance of starting Rainy', 'Rainy-la start aagura chance', '0.6', 'from π'), V('b<sub>R</sub>(walk)', 'chance a Rainy day gives a walk', 'Rainy naal walk kudukkura chance', '0.1', 'row Rainy of B'), aV(0, 0, true, '0.6 × 0.1')],
        cap: ['Day 1 (walk), Rainy: start Rainy (0.6) <b>and</b> walk on a rainy day (0.1): α₁(R) = 0.6 × 0.1 = <b>0.06</b>.', 'Day 1 (walk), Rainy: Rainy-la start (0.6) <b>um</b> mazhai naal walk (0.1)-um: α₁(R) = 0.6 × 0.1 = <b>0.06</b>.'] },
      { pic: trellis(O, vals(0, 1), { on: [0, 1] }), upto: 4, on: 3, vars: [aV(0, 0), V('π<sub>S</sub>', 'chance of starting Sunny', 'Sunny-la start aagura chance', '0.4', 'from π'), V('b<sub>S</sub>(walk)', 'chance a Sunny day gives a walk', 'Sunny naal walk kudukkura chance', '0.6', 'row Sunny of B'), aV(0, 1, true, '0.4 × 0.6')],
        cap: ['Day 1, Sunny: α₁(S) = 0.4 × 0.6 = <b>0.24</b>. A walk fits a sunny day much better, so this circle is 4 times bigger.', 'Day 1, Sunny: α₁(S) = 0.4 × 0.6 = <b>0.24</b>. Walk Sunny naal-ku romba nalla porundhum, so indha circle 4 madangu periyadhu.'] },
      { pic: trellis(O, vals(0, 1), { hot: ['1:0:0', '1:1:0', '1:0:1', '1:1:1'] }) + box(T(R`\text{each arrow } i \to j \text{ carries } \alpha_{t-1}(i) \times a_{ij}`)), upto: 5, on: 4, vars: [aV(0, 0), aV(0, 1)],
        cap: ['To reach a circle on day 2 you come from Rainy or from Sunny on day 1. Each arrow carries <b>α (yesterday) × a (the move)</b>. Add the arrows, then multiply by the emission of today\'s observation.', 'Day 2 circle-a reach panna day 1 Rainy illa Sunny-la irundhu varanum. Ovvoru arrow-um <b>α (nethu) × a (move)</b> kondu varum. Arrows-a add panni, inniki observation emission-aal multiply pannunga.'] },
    ];
    for (let t = 1; t < 3; t++) for (let j = 0; j < 2; j++){
      const li = 5 + (t - 1) * 2 + j, c0 = al[t - 1][0] * A[0][j], c1 = al[t - 1][1] * A[1][j], s = pre(t)[j], b = B[j][O[t]];
      frames.push({ pic: trellis(O, vals(t, j), { on: [t, j], hot: [`${t}:0:${j}`, `${t}:1:${j}`] }) + box(`${L2s('from Rainy', 'Rainy-la irundhu')}: ${fx(al[t - 1][0])} × ${A[0][j]} = ${fx(c0)} &nbsp;·&nbsp; ${L2s('from Sunny', 'Sunny-la irundhu')}: ${fx(al[t - 1][1])} × ${A[1][j]} = ${fx(c1)} &nbsp;·&nbsp; Σ = ${fx(s)} &nbsp;·&nbsp; × b<sub>${nm[j]}</sub>(${OB[O[t]]}) = ${b}`),
        upto: li + 1, on: li,
        vars: [aV(t - 1, 0, false, 'previous column'), aV(t - 1, 1, false, 'previous column'), V('Σ', `chance of reaching ${ST[j]} on day ${t + 1} (before the emission)`, `day ${t + 1} ${ST[j]}-a reach panra chance (emission-ku munnaadi)`, fx(s), `${fx(c0)} + ${fx(c1)}`), V(`b<sub>${nm[j]}</sub>(${OB[O[t]]})`, `chance ${ST[j]} gives ${OB[O[t]]}`, `${ST[j]} ${OB[O[t]]} kudukkura chance`, String(b), 'from B'), aV(t, j, true, `${fx(s)} × ${b}`)],
        cap: [`Day ${t + 1} (${OB[O[t]]}), ${ST[j]}: from Rainy ${fx(al[t - 1][0])} × ${A[0][j]} = ${fx(c0)}, from Sunny ${fx(al[t - 1][1])} × ${A[1][j]} = ${fx(c1)}. Add: ${fx(s)}. Times b<sub>${nm[j]}</sub>(${OB[O[t]]}) = ${b}: <b>α = ${fx(al[t][j])}</b>.`,
          `Day ${t + 1} (${OB[O[t]]}), ${ST[j]}: Rainy-la irundhu ${fx(al[t - 1][0])} × ${A[0][j]} = ${fx(c0)}, Sunny-la irundhu ${fx(al[t - 1][1])} × ${A[1][j]} = ${fx(c1)}. Add: ${fx(s)}. b<sub>${nm[j]}</sub>(${OB[O[t]]}) = ${b}-aal ×: <b>α = ${fx(al[t][j])}</b>.`] });
    }
    frames.push({ pic: trellis(O, al, { sum: PO }), upto: 10, on: 9, vars: [aV(2, 0), aV(2, 1), V('P(O | λ)', 'chance of the whole report walk, shop, clean', 'full report walk, shop, clean chance', fx(PO), `${fx(al[2][0])} + ${fx(al[2][1])}`, true)],
      cap: ['The last column holds every route, split by the weather on day 3. Add it: <b>P(walk, shop, clean | λ) = 0.033612</b>.', 'Kadaisi column-la ella routes-um irukku, day 3 weather vaari pirichu. Add pannunga: <b>P(walk, shop, clean | λ) = 0.033612</b>.'] });
    frames.push({ pic: trellis(O, al, { sum: PO }) + box(L2s('Brute force: 8 paths × 6 numbers ≈ 48 operations. Forward: 2 + 4 + 4 arrows and 6 emissions ≈ N²T = 12. Same answer 0.033612.', 'Brute force: 8 paths × 6 numbers ≈ 48 operations. Forward: 2 + 4 + 4 arrows, 6 emissions ≈ N²T = 12. Adhe answer 0.033612.')), upto: 10, on: [], vars: [V('N<sup>T</sup>', 'number of hidden paths', 'hidden paths ennikkai', '8', '2³'), V('N²T', 'work of the forward algorithm', 'forward algorithm work', '12', '4 × 3', true)],
      cap: ['Same answer as adding all 8 paths, but each circle was computed once and reused. For long sequences this is the difference between impossible and instant.', '8 paths-ayum add panna vandha adhe answer, aana ovvoru circle-um oru dhadava dhaan compute aachu, reuse aachu. Neela sequences-ku idhu "mudiyaadhu" vs "udane" vidhyaasam.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working (one line per circle)', 'Working (circle-ku oru line)'), speed: 3600 });
  },

  /* Viterbi: max instead of sum, winners in green, then backtracking in red */
  viterbi(el){
    const O = O3, v = VT, nm = ['R', 'S'];
    const lines = ['<b>Viterbi</b>: ' + T(R`\delta_t(j) = \max_i \delta_{t-1}(i)\,a_{ij}\; b_j(o_t)`), T(`\\delta_1(R) = ${fx(v.d[0][0])},\\ \\ \\delta_1(S) = ${fx(v.d[0][1])}`)];
    for (let t = 1; t < 3; t++) for (let j = 0; j < 2; j++) lines.push(T(`\\delta_{${t + 1}}(${nm[j]}) = \\max(${fx(v.cand[t][j][0])},\\ ${fx(v.cand[t][j][1])}) \\times ${B[j][O[t]]} = ${fx(v.d[t][j])},\\ \\psi = ${nm[v.bp[t][j]]}`));
    lines.push(T(`P^* = \\max(${fx(v.d[2][0])},\\ ${fx(v.d[2][1])}) = ${fx(v.best)} \\Rightarrow q_3^* = ${nm[v.path[2]]}`), T(`q_2^* = \\psi_3(${nm[v.path[2]]}) = ${nm[v.path[1]]}`), T(`q_1^* = \\psi_2(${nm[v.path[1]]}) = ${nm[v.path[0]]}`), `<b>${L2s('Best path', 'Best path')}: ${v.path.map(s => ST[s]).join(' → ')}</b>`);
    const vals = (t, j) => v.d.map((col, tt) => col.map((x, jj) => tt < t || (tt === t && jj <= j) ? x : null));
    const box = h => `<div class="fbox" style="margin-top:6px">${h}</div>`;
    const dV = (t, j, hot, calc) => V(`δ<sub>${t + 1}</sub>(${nm[j]})`, `best single path ending in ${ST[j]} on day ${t + 1}`, `day ${t + 1}-la ${ST[j]}-la mudiyura best ore path`, fx(v.d[t][j]), calc || '', hot);
    const win = []; const frames = [
      { pic: trellis(O, [], {}), upto: 1, on: 0, vars: [], cap: ['Same trellis, one change: when two arrows enter a circle, keep only the <b>stronger</b> one (max) and remember where it came from (the back-pointer ψ).', 'Adhe trellis, oru maatram: rendu arrows oru circle-kulla varum bodhu <b>strong</b>-aanadha mattum (max) vechu, adhu enga irundhu vandhuchu nu (back-pointer ψ) nyaabagam vechukkonga.'] },
      { pic: trellis(O, vals(0, 1), {}), upto: 2, on: 1, vars: [dV(0, 0, true, '0.6 × 0.1'), dV(0, 1, true, '0.4 × 0.6')], cap: ['Day 1 has no arrows, so δ₁ = α₁: <b>0.06</b> and <b>0.24</b>.', 'Day 1-ku arrows illa, so δ₁ = α₁: <b>0.06</b>, <b>0.24</b>.'] },
    ];
    for (let t = 1; t < 3; t++) for (let j = 0; j < 2; j++){
      const li = 2 + (t - 1) * 2 + j, c = v.cand[t][j], w = v.bp[t][j];
      win.push(`${t}:${w}:${j}`);
      frames.push({ pic: trellis(O, vals(t, j), { on: [t, j], hot: [`${t}:0:${j}`, `${t}:1:${j}`], win: win.slice() }) + box(`${L2s('from Rainy', 'Rainy-la irundhu')}: ${fx(v.d[t - 1][0])} × ${A[0][j]} = ${fx(c[0])} &nbsp;·&nbsp; ${L2s('from Sunny', 'Sunny-la irundhu')}: ${fx(v.d[t - 1][1])} × ${A[1][j]} = ${fx(c[1])} &nbsp;·&nbsp; <b>max = ${fx(c[w])} (${ST[w]})</b> × ${B[j][O[t]]}`),
        upto: li + 1, on: li,
        vars: [V('from R', 'candidate through Rainy', 'Rainy vazhiya candidate', fx(c[0]), `${fx(v.d[t - 1][0])} × ${A[0][j]}`, w === 0), V('from S', 'candidate through Sunny', 'Sunny vazhiya candidate', fx(c[1]), `${fx(v.d[t - 1][1])} × ${A[1][j]}`, w === 1), V(`ψ<sub>${t + 1}</sub>(${nm[j]})`, 'where the best path came from', 'best path enga irundhu vandhuchu', ST[w], 'argmax of the candidates', true), dV(t, j, true, `${fx(c[w])} × ${B[j][O[t]]}`)],
        cap: [`Day ${t + 1} (${OB[O[t]]}), ${ST[j]}: candidates ${fx(c[0])} (from Rainy) and ${fx(c[1])} (from Sunny). Keep the max, from <b>${ST[w]}</b> (green arrow), and multiply by ${B[j][O[t]]}: <b>δ = ${fx(v.d[t][j])}</b>.`,
          `Day ${t + 1} (${OB[O[t]]}), ${ST[j]}: candidates ${fx(c[0])} (Rainy-la irundhu), ${fx(c[1])} (Sunny-la irundhu). Max-a vechukkonga, <b>${ST[w]}</b>-la irundhu (green arrow), ${B[j][O[t]]}-aal ×: <b>δ = ${fx(v.d[t][j])}</b>.`] });
    }
    const p = v.path, e2 = `2:${p[1]}:${p[2]}`, e1 = `1:${p[0]}:${p[1]}`;
    frames.push({ pic: trellis(O, v.d, { win, on: [2, p[2]] }), upto: 7, on: 6, vars: [dV(2, 0), dV(2, 1), V('P*', 'probability of the best path', 'best path probability', fx(v.best), 'larger of the last column', true)],
      cap: [`<b>Termination:</b> the best path ends in the bigger circle of the last column: ${ST[p[2]]} with <b>P* = ${fx(v.best)}</b>.`, `<b>Termination:</b> best path kadaisi column-oda periya circle-la mudiyum: ${ST[p[2]]}, <b>P* = ${fx(v.best)}</b>.`] });
    frames.push({ pic: trellis(O, v.d, { win, path: [e2], pathNodes: [[2, p[2]], [1, p[1]]] }), upto: 8, on: 7, vars: [V('q<sub>3</sub>*', 'state on day 3', 'day 3 state', ST[p[2]], 'termination'), V('q<sub>2</sub>*', 'state on day 2', 'day 2 state', ST[p[1]], `ψ₃(${nm[p[2]]})`, true)],
      cap: [`<b>Backtrack:</b> follow the green arrow into ${ST[p[2]]} on day 3 backwards: ψ₃(${nm[p[2]]}) = <b>${ST[p[1]]}</b>.`, `<b>Backtrack:</b> day 3 ${ST[p[2]]}-kulla varra green arrow-a pinnaadi follow pannunga: ψ₃(${nm[p[2]]}) = <b>${ST[p[1]]}</b>.`] });
    frames.push({ pic: trellis(O, v.d, { win, path: [e2, e1], pathNodes: [[2, p[2]], [1, p[1]], [0, p[0]]] }), upto: 9, on: 8, vars: [V('q<sub>2</sub>*', 'state on day 2', 'day 2 state', ST[p[1]], `ψ₃(${nm[p[2]]})`), V('q<sub>1</sub>*', 'state on day 1', 'day 1 state', ST[p[0]], `ψ₂(${nm[p[1]]})`, true)],
      cap: [`One more step back: ψ₂(${nm[p[1]]}) = <b>${ST[p[0]]}</b>. The red path is the answer.`, `Innum oru step pinnaadi: ψ₂(${nm[p[1]]}) = <b>${ST[p[0]]}</b>. Red path dhaan answer.`] });
    frames.push({ pic: trellis(O, v.d, { path: [e2, e1], pathNodes: [[2, p[2]], [1, p[1]], [0, p[0]]] }) + box(L2s(`Forward kept the <b>sum</b> (α₃(R) = ${fx(FW[2][0])}); Viterbi kept the <b>max</b> (δ₃(R) = ${fx(v.d[2][0])}). The best path explains ${(v.best / PO * 100).toFixed(0)}% of P(O).`, `Forward <b>sum</b> vechudhu (α₃(R) = ${fx(FW[2][0])}); Viterbi <b>max</b> vechudhu (δ₃(R) = ${fx(v.d[2][0])}). Best path P(O)-la ${(v.best / PO * 100).toFixed(0)}% explain pannudhu.`)), upto: 10, on: 9, vars: [V('Q*', 'most likely weather', 'romba likely weather', p.map(s => nm[s]).join(' '), 'backtracking'), V('P*', 'its probability', 'adhoda probability', fx(v.best), 'δ₃(R)', true)],
      cap: [`<b>Most likely weather: ${p.map(s => ICON[s] + ' ' + ST[s]).join(' → ')}</b>. It matches the largest row of the brute-force table.`, `<b>Romba likely weather: ${p.map(s => ICON[s] + ' ' + ST[s]).join(' → ')}</b>. Brute-force table-la periya row-oda match aagudhu.`] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working (max instead of sum)', 'Working (sum-ku badhila max)'), speed: 3600 });
  },

  /* code trace: forward([0, 1, 2]) line by line */
  codetrace(el){
    const code = FORWARD_PY.split('\n').concat(['', 'print(forward([0, 1, 2]))']).map(esc);
    const nm = ['R', 'S'];
    const vObs = V('obs', 'observations: walk 0, shop 1, clean 2', 'observations: walk 0, shop 1, clean 2', '[0, 1, 2]', 'the argument');
    const vAl = (a, calc, hot) => V('alpha', 'current column of the trellis', 'trellis-oda ippo irukura column', `[${a.map(fx).join(', ')}]`, calc, hot);
    const vT = (t, hot) => V('t', 'index of the observation handled now', 'ippo handle panra observation index', String(t), `day ${t + 1}: ${OB[O3[t]]}`, hot);
    const vJ = (j, hot) => V('j', 'state of the new circle', 'pudhu circle-oda state', String(j), ST[j], hot);
    const vI = (i, hot) => V('i', 'previous state (where the arrow starts)', 'munnaadi state (arrow start aagura idam)', String(i), ST[i], hot);
    const vS = (s, calc, hot) => V('s', 'the Σ for state j so far', 'state j-ku ippo varaikkum Σ', fx(s), calc, hot);
    const vNew = (a, calc, hot) => V('new', 'the next column being built', 'build aagura adutha column', `[${a.map(fx).join(', ')}]`, calc, hot);
    const pic = (maths, cols, o = {}) => `${trellis(O3, cols, o)}<div class="lhead" style="margin-top:6px">${L2s('What this line means in maths', 'Indha line maths-la enna')}</div><div class="fbox">${maths}</div>${o.out ? `<div class="lhead">Output</div><div class="out">${o.out}</div>` : ''}`;
    const frames = [
      { on: 12, pic: pic(T(R`O = (\text{walk, shop, clean}) = (0, 1, 2)`), []), vars: [Object.assign({}, vObs, { hot: true })], cap: ['Call <code>forward([0, 1, 2])</code>: the observations walk, shop, clean as numbers.', '<code>forward([0, 1, 2])</code> call pannrom: walk, shop, clean numbers-aa.'] },
      { on: 1, pic: pic(T(R`\alpha_1 = (\pi_R b_R(\text{walk}),\ \pi_S b_S(\text{walk})) = (0.06,\ 0.24)`), [FW[0]], { on: [0, 1] }), vars: [vObs, vAl(FW[0], 'pi[j] * B[j][0]', true)], cap: ['The list comprehension builds the first column: π<sub>j</sub> × b<sub>j</sub>(walk) for j = 0, 1 → <b>[0.06, 0.24]</b>.', 'List comprehension first column-a build pannum: j = 0, 1-ku π<sub>j</sub> × b<sub>j</sub>(walk) → <b>[0.06, 0.24]</b>.'] },
    ];
    for (let t = 1; t < 3; t++){
      const prev = FW.slice(0, t), nw = [];
      frames.push({ on: 2, pic: pic(`${L2s('Next column', 'Adutha column')}: t = ${t} → ${OB[O3[t]]}`, prev), vars: [vObs, vAl(FW[t - 1], 'previous column'), vT(t, true)], cap: [`The loop moves to <b>t = ${t}</b>: observation ${OB[O3[t]]} (day ${t + 1}).`, `Loop <b>t = ${t}</b>-ku pogudhu: observation ${OB[O3[t]]} (day ${t + 1}).`] });
      frames.push({ on: 3, pic: pic(T(`\\alpha_{${t + 1}} = [\\ ?,\\ ?\\ ]`), prev), vars: [vAl(FW[t - 1], 'previous column'), vT(t), vNew([], 'empty list', true)], cap: ['<code>new = []</code>: an empty list for the next column.', '<code>new = []</code>: adutha column-ku oru empty list.'] });
      for (let j = 0; j < 2; j++){
        const cols = prev.concat([nw.concat([null, null]).slice(0, 2)]);
        frames.push({ on: 4, pic: pic(`${L2s('circle', 'circle')}: ${ST[j]}, day ${t + 1}`, cols, { on: [t, j] }), vars: [vAl(FW[t - 1], 'previous column'), vT(t), vNew(nw, 'so far'), vJ(j, true)], cap: [`Now the circle <b>j = ${j}</b> (${ST[j]}) of day ${t + 1}.`, `Ippo day ${t + 1}-oda <b>j = ${j}</b> (${ST[j]}) circle.`] });
        frames.push({ on: 5, pic: pic(T(`\\sum_i \\alpha_{${t}}(i)\\,a_{i${nm[j]}} = 0 + \\ldots`), cols, { on: [t, j] }), vars: [vAl(FW[t - 1], 'previous column'), vJ(j), vS(0, 'start at 0', true)], cap: ['<code>s = 0</code>: start the Σ at 0.', '<code>s = 0</code>: Σ-a 0-la start pannrom.'] });
        let s = 0;
        for (let i = 0; i < 2; i++){
          const add = FW[t - 1][i] * A[i][j], old = s; s += add;
          frames.push({ on: [6, 7], pic: pic(T(`s = ${fx(old)} + \\alpha_{${t}}(${nm[i]})\\,a_{${nm[i]}${nm[j]}} = ${fx(old)} + ${fx(FW[t - 1][i])} \\times ${A[i][j]} = ${fx(s)}`), cols, { on: [t, j], hot: [`${t}:${i}:${j}`] }), vars: [vAl(FW[t - 1], 'previous column'), vJ(j), vI(i, true), vS(s, `${fx(old)} + ${fx(FW[t - 1][i])} × ${A[i][j]}`, true)],
            cap: [`i = ${i} (${ST[i]}): add the arrow ${ST[i]} → ${ST[j]}: alpha[${i}] × A[${i}][${j}] = ${fx(FW[t - 1][i])} × ${A[i][j]} = ${fx(add)}, so <b>s = ${fx(s)}</b>.`, `i = ${i} (${ST[i]}): ${ST[i]} → ${ST[j]} arrow-a add: alpha[${i}] × A[${i}][${j}] = ${fx(FW[t - 1][i])} × ${A[i][j]} = ${fx(add)}, so <b>s = ${fx(s)}</b>.`] });
        }
        nw.push(FW[t][j]);
        const cols2 = prev.concat([nw.concat([null, null]).slice(0, 2)]);
        frames.push({ on: 8, pic: pic(T(`\\alpha_{${t + 1}}(${nm[j]}) = ${fx(s)} \\times b_${nm[j]}(\\text{${OB[O3[t]]}}) = ${fx(s)} \\times ${B[j][O3[t]]} = ${fx(FW[t][j])}`), cols2, { on: [t, j] }), vars: [vJ(j), vS(s, 'the Σ'), V(`B[${j}][${O3[t]}]`, `chance ${ST[j]} gives ${OB[O3[t]]}`, `${ST[j]} ${OB[O3[t]]} kudukkura chance`, String(B[j][O3[t]]), 'emission'), vNew(nw, `appended ${fx(s)} × ${B[j][O3[t]]}`, true)],
          cap: [`Multiply the Σ by the emission b<sub>${nm[j]}</sub>(${OB[O3[t]]}) = ${B[j][O3[t]]} and append: <b>${fx(FW[t][j])}</b>.`, `Σ-a emission b<sub>${nm[j]}</sub>(${OB[O3[t]]}) = ${B[j][O3[t]]}-aal multiply panni append: <b>${fx(FW[t][j])}</b>.`] });
      }
      frames.push({ on: 9, pic: pic(T(`\\alpha_{${t + 1}} = (${fx(FW[t][0])},\\ ${fx(FW[t][1])})`), FW.slice(0, t + 1)), vars: [vT(t), vAl(FW[t], 'alpha = new', true)], cap: [`<code>alpha = new</code>: column ${t + 1} is finished, <b>[${FW[t].map(fx).join(', ')}]</b>. The old column is not needed any more.`, `<code>alpha = new</code>: column ${t + 1} mudinjudhu, <b>[${FW[t].map(fx).join(', ')}]</b>. Pazhaya column ini thevai illa.`] });
    }
    frames.push({ on: 10, pic: pic(T(`P(O\\mid\\lambda) = ${fx(FW[2][0])} + ${fx(FW[2][1])} = ${fx(PO)}`), FW, { sum: PO }), vars: [vAl(FW[2], 'last column'), V('return', 'P(O | λ)', 'P(O | λ)', fx(PO), 'sum(alpha)', true)], cap: ['<code>return sum(alpha)</code>: add the last column, <b>0.033612</b>.', '<code>return sum(alpha)</code>: kadaisi column-a add, <b>0.033612</b>.'] });
    frames.push({ on: 12, pic: pic(T(R`P(\text{walk, shop, clean}\mid\lambda) = 0.033612`), FW, { sum: PO, out: '0.033612' }), vars: [], cap: ['Printed: <b>0.033612</b>, the same as the hand table and the 8-path brute force (Python may show a tiny rounding tail such as …99996).', 'Print aanadhu: <b>0.033612</b>, hand table-um 8-path brute force-um kudutha adhe (Python …99996 maadhiri chinna rounding tail kaattalaam).'] });
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
 },
});
/* Thanglish for the derivations, attached by slide index */
const DERIVE_TG = {
  3: { title: 'Sequence chance-um long-run weather-um derive pannalaam', steps: [
    'Probability chain rule-la irundhu start pannunga (endha sequence-ukkum true):',
    'Markov property ovvoru condition-layum munnaadi state-a thavira ellathayum remove pannum:',
    'So neela product = oru start chance × ovvoru step-ukkum oru transition:',
    'Rendu steps: R → ? → R poga, naduvula irukura state mela add pannunga (idhu matrix multiplication):',
    'Long-run distribution p oru step-la maaradhu: p = pA. p = (x, 1 − x) vechu:',
    'Rendu states-ku general-aa, a = a_RR, b = a_SR: long run-ku irukura gap ovvoru naalum (a − b) madangu kuraiyum:'] },
  5: { title: 'Rendu assumptions-la irundhu P(O, Q | λ) derive pannalaam', steps: [
    'Joint probability-a "path" × "path kudutha observations" nu piringa:',
    'Path oru Markov chain (assumption 1):',
    'Path theriyum-na, ovvoru observation-um adhoda state-a mattum depend pannum (assumption 2), so observations multiply aagum:',
    'Rendaiyum serthu naal vaariyaa group pannunga:',
    'Count: 1 π, T b-kal, T − 1 a-kal → 2T numbers, oru path-ku 2T − 1 multiplications.'] },
  9: { title: 'Forward recursion derive pannalaam', steps: [
    'Definition: first t observations-um state j-la mudiyuradhum serndha chance.',
    'Base case t = 1: j-la start panni o₁ emit pannradhu.',
    'Step t: t − 1-la state theriyaadhu, so ella i mela-yum add pannunga (total probability):',
    'Chain rule, appuram rendu assumptions: move i-a mattum depend, observation j-a mattum depend.',
    'b_j(o_t) i-a depend pannaadhu, so sum-ku veliya varum (idhu dhaan factorisation):',
    'Kadaisila, last state mela add pannunga:',
    'Cost: column-la irukura N circles ovvonnum N products add pannum → column-ku N², T columns:'] },
  13: { title: '"Count panni divide" yen best (maximum-likelihood) estimate?', steps: [
    'States theriyum-na, state i-la irundhu pora transitions-oda log-likelihood counts n_ij = n(i → j) use pannum:',
    'Σ_j a_ij = 1 constraint-oda maximise pannunga. Oru Lagrange multiplier μ add pannunga:',
    'a_ij-wise derivative-a zero aakkunga:',
    'Constraint μ-a fix pannum:',
    'So best estimate = i-la irundhu pora moves-la j-ku pona share (adhe argument B, π-kum):',
    'Baum–Welch theriyaadha counts-a current λ-la expected values-aal replace panni, repeat pannum:'] },
};
/* attach the short-phrase Thanglish, and put the Maths ↔ code slide before the code trace */
{ const L = LESSONS[LESSONS.length - 1];
  if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
  L.slides.forEach((sl, i) => { if (sl.derive && DERIVE_TG[i]) sl.derive.tg = DERIVE_TG[i]; });
  L.slides.splice(L.slides.findIndex(sl => sl.k === 'In Python'), 0, BRIDGE_SLIDE); }
})();
