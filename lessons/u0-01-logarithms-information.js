/* Topic 1 · Logarithms and information (Unit 0 · Maths and Python foundations · —) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── maths helpers used by the slides, the Maths lab and the animations ── */
const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const nz = x => (Math.abs(x) < 5e-13 ? 0 : x);                  // turn -0 and tiny rounding noise into 0 for display
const lg = (x, b) => Math.log(x) / Math.log(b);                 // log base b by change of base
const qNeed = n => n <= 1 ? 0 : Math.ceil(Math.log2(n) - 1e-12); // yes/no questions to find 1 of n
const surp = p => p >= 1 ? 0 : -Math.log2(p);                   // self-information in bits
const plogp = p => p <= 0 ? 0 : -p * Math.log2(p);              // one entropy term, with 0·log 0 = 0
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
/* 64 roll numbers as a strip: the numbers still possible are green, the secret one orange */
const strip = (lo, hi, mark) => `<div style="display:grid;grid-template-columns:repeat(16,1fr);gap:3px;max-width:440px">${Array.from({ length: 64 }, (_, i) => { const n = i + 1, on = n >= lo && n <= hi; return `<div style="font:11px/22px var(--mono,monospace);text-align:center;border-radius:4px;background:${n === mark ? '#d97706' : on ? '#0f766e' : '#e4e7ec'};color:${on || n === mark ? '#fff' : '#98a2b3'}">${n}</div>`; }).join('')}</div>`;
/* a block of n little squares (for 2, 4, 8 … 64) */
const dots = (n, col = '#2e44b8') => `<div style="display:flex;flex-wrap:wrap;gap:3px;max-width:260px">${Array.from({ length: n }, () => `<span style="width:14px;height:14px;border-radius:3px;background:${col};display:inline-block"></span>`).join('')}</div>`;

/* ── Python used in several places ── */
const PY_CORE = `import math

def surprise(p):
    return -math.log2(p)

def questions(n):
    return math.ceil(math.log2(n))`;

/* ---------- Real life first ---------- */
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? Find one roll number in 6 questions', b: `
    <p class="big">Your class has <b>64 students</b>, roll numbers 1 to 64. Your friend secretly thinks of one roll number. You may ask only <b>yes / no</b> questions. How many questions do you need?</p>
    <div class="story2">
      <div class="sq bad"><b>Way A: "Is it 1?" "Is it 2?" "Is it 3?" …</b>
        <p>One number per question. If you are unlucky you ask <b>63 questions</b> (if it is not 1 … 63, it must be 64).</p>
        <p class="stepinfo">Each "No" removes only <b>one</b> student. You learn almost nothing from each answer.</p></div>
      <div class="sq good"><b>Way B: "Is it more than 32?" "More than 48?" …</b>
        <p>Every answer cuts the list <b>in half</b>: 64 → 32 → 16 → 8 → 4 → 2 → 1. Always <b>6 questions</b>.</p>
        <p class="stepinfo">Each answer removes <b>half</b> the students. Each answer gives <b>1 bit</b> of information.</p></div>
    </div>
    <div class="remember"><b>The number 6 is a logarithm:</b> ${T(R`2^6 = 64`)}, so ${T(R`\log_2 64 = 6`)}. "How many times do I halve 64 to reach 1?" = "How many times do I multiply 2 to get 64?" In this topic you learn logs from zero, the rules, and how ML uses them to measure <b>information in bits</b>.</div>
    <p style="margin:12px 0 4px"><b>Logs are everywhere:</b></p>
    <div class="uses"><div>🌍 <b>Earthquakes</b>: magnitude 7 shakes 10 × more than magnitude 6</div><div>🔊 <b>Sound</b>: +10 decibels = 10 × the sound energy</div><div>💾 <b>Computers</b>: 10 bits can store 2¹⁰ = 1024 different values</div><div>🌳 <b>ML</b>: decision trees, entropy and log-loss all use log₂ or ln</div></div>`,
  tb: `
    <p class="big">Unga class-la <b>64 students</b>, roll numbers 1 to 64. Unga friend manasula oru roll number nenachukuraanga. Neenga <b>yes / no</b> questions mattum dhaan kekkalaam. Evlo questions venum?</p>
    <div class="story2">
      <div class="sq bad"><b>Vazhi A: "1-aa?" "2-aa?" "3-aa?" …</b>
        <p>Oru question-ku oru number. Luck illa-na <b>63 questions</b> kekkanum (1 … 63 illa-na adhu 64 dhaan).</p>
        <p class="stepinfo">Ovvoru "No"-um <b>oru</b> student-a mattum dhaan remove pannum. Ovvoru answer-layum kittatthatta onnum theriyala.</p></div>
      <div class="sq good"><b>Vazhi B: "32-a vida adhigama?" "48-a vida adhigama?" …</b>
        <p>Ovvoru answer-um list-a <b>paadhi</b>-aa cut pannum: 64 → 32 → 16 → 8 → 4 → 2 → 1. Eppovum <b>6 questions</b> dhaan.</p>
        <p class="stepinfo">Ovvoru answer-um <b>paadhi</b> students-a remove pannum. Ovvoru answer-um <b>1 bit</b> information kudukkum.</p></div>
    </div>
    <div class="remember"><b>Indha 6 oru logarithm:</b> ${T(R`2^6 = 64`)}, so ${T(R`\log_2 64 = 6`)}. "64-a evlo thadava paadhi aakkuna 1 varum?" = "2-a evlo thadava multiply panna 64 varum?" Indha topic-la logs-a zero-la irundhu, rules-oda, ML adha vechu <b>information-a bits-la</b> epdi measure pannudhu nu kathukkuveenga.</div>
    <p style="margin:12px 0 4px"><b>Logs ella idathulayum irukku:</b></p>
    <div class="uses"><div>🌍 <b>Earthquakes</b>: magnitude 7, magnitude 6-a vida 10 × adhigama kulukkum</div><div>🔊 <b>Sound</b>: +10 decibels = 10 × sound energy</div><div>💾 <b>Computers</b>: 10 bits-la 2¹⁰ = 1024 vera vera values store pannalaam</div><div>🌳 <b>ML</b>: decision trees, entropy, log-loss ellame log₂ illa ln use pannum</div></div>`,
  help: { say: 'Halving the list with every question is the fastest way. The number of halvings from N down to 1 is log₂ N.',
    steps: [['Way A, worst case: one student removed per question.', R`64 - 1 = 63 \text{ questions}`], ['Way B: each answer halves the list.', R`64 \to 32 \to 16 \to 8 \to 4 \to 2 \to 1`], ['Count the arrows: 6 halvings.', R`2 \times 2 \times 2 \times 2 \times 2 \times 2 = 2^6 = 64`], ['So the number of questions is a logarithm.', R`\log_2 64 = 6`]],
    answer: 'Way B needs only 6 questions = log₂ 64. Way A may need 63.',
    tg: { say: 'Ovvoru question-layum list-a paadhi aakkuradhu dhaan fast-aana vazhi. N-la irundhu 1 varaikkum evlo thadava paadhi aakkurom = log₂ N.',
      steps: ['Vazhi A, worst case: oru question-ku oru student remove.', 'Vazhi B: ovvoru answer-um list-a paadhi aakkum.', 'Arrows-a ennunga: 6 thadava paadhi.', 'So questions ennikkai oru logarithm.'],
      answer: 'Vazhi B-ku 6 questions podhum = log₂ 64. Vazhi A-ku 63 aagalaam.' } },
  check: { q: 'With the halving method, how many yes/no questions find one of 128 students?', opts: ['6', '7', '64'], ans: 1,
    why: '128 = 2⁷: halving 7 times takes 128 down to 1. log₂ 128 = 7.', hint: 'Double the class from 64 to 128. How many extra questions does that need?',
    tg: { q: 'Paadhi aakkura method-la 128 students-la oruthara kandupidikka evlo yes/no questions?', why: '128 = 2⁷: 7 thadava paadhi aakkuna 128 → 1. log₂ 128 = 7.', hint: 'Class-a 64-la irundhu 128-ku double pannunga. Extra-aa evlo questions venum?' } } };

/* ---------- Maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`\log_2 x`, 'math.log2(x)', 'log base 2 (bits)', 'log base 2 (bits)'],
  ['#0f766e', R`\log_{10} x`, 'math.log10(x)', 'log base 10 (scales like decibels)', 'log base 10 (decibel maadhiri scales)'],
  ['#6d4bc2', R`\ln x = \log_e x`, 'math.log(x)', 'natural log: ONE argument means base e', 'natural log: ORE argument na base e'],
  ['#d97706', R`\log_b x = \dfrac{\ln x}{\ln b}`, 'math.log(x, b)', 'any base b (change of base inside)', 'endha base b-um (ulla change of base)'],
  ['#c9403a', R`x > 0`, 'if x <= 0: ...', 'log is defined only for positive x (else ValueError)', 'positive x-ku mattum dhaan log (illa-na ValueError)'],
  ['#2e44b8', R`\lceil \log_2 N \rceil`, 'math.ceil(math.log2(N))', 'yes/no questions to find 1 of N (round UP)', '1 of N kandupidikka yes/no questions (mela round)'],
  ['#0f766e', R`I(p) = -\log_2 p`, '-math.log2(p)', 'surprise in bits; note the minus sign', 'surprise bits-la; minus sign-a gavaninga'],
  ['#6d4bc2', R`0 \cdot \log_2 0 = 0`, 'if p == 0: return 0', 'the limit, written as an if', 'limit-a oru if-aa ezhudhurom'],
  ['#d97706', R`\log_2 [x_1, x_2, \ldots]`, 'np.log2(arr)', 'log of every element of an array at once', 'array-la ovvoru element-ukkum ore thadava log'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every log you write on paper is one Python call', b: `
    <p>${L2s('Before we trace the code, match each piece of maths with the Python that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru maths piece-ayum adha kandupidikura Python-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>The one trap:</b> in Python <code>math.log(x)</code> with one argument is <b>ln</b>, not log₁₀ and not log₂. For bits always write <code>math.log2</code>.', '<b>Oru trap:</b> Python-la ore argument-oda <code>math.log(x)</code> = <b>ln</b>; adhu log₁₀-um illa, log₂-um illa. Bits-ku eppovum <code>math.log2</code> ezhudhunga.')}</div>`,
  help: { say: 'Each maths symbol becomes one function call. Round-up becomes math.ceil, the domain rule becomes an if.',
    steps: [['Log base 2 of 64:', R`\log_2 64 = 6 \;\leftrightarrow\; \texttt{math.log2(64)} = 6.0`], ['Natural log of e:', R`\ln e = 1 \;\leftrightarrow\; \texttt{math.log(math.e)} = 1.0`], ['Any base:', R`\log_3 81 = 4 \;\leftrightarrow\; \texttt{math.log(81, 3)} = 4.0`], ['Questions for 100 students:', R`\lceil 6.644 \rceil = 7 \;\leftrightarrow\; \texttt{math.ceil(math.log2(100))} = 7`]],
    answer: 'log₂ → math.log2, log₁₀ → math.log10, ln → math.log, log_b → math.log(x, b), ⌈ ⌉ → math.ceil.',
    tg: { say: 'Ovvoru maths symbol-um oru function call aagum. Mela round → math.ceil, domain rule → oru if.',
      steps: ['64-oda log base 2:', 'e-oda natural log:', 'Endha base-um:', '100 students-ku questions:'],
      answer: 'log₂ → math.log2, log₁₀ → math.log10, ln → math.log, log_b → math.log(x, b), ⌈ ⌉ → math.ceil.' } },
  check: { q: 'Which Python call gives log₂ 8 = 3?', opts: ['<code>math.log(8)</code>', '<code>math.log2(8)</code>', '<code>math.log10(8)</code>'], ans: 1,
    why: 'math.log2 is base 2. math.log(8) is ln 8 = 2.079, math.log10(8) = 0.903.', hint: 'One argument math.log means base e.',
    tg: { q: 'Endha Python call log₂ 8 = 3 kudukkum?', why: 'math.log2 = base 2. math.log(8) = ln 8 = 2.079, math.log10(8) = 0.903.', hint: 'Ore argument math.log na base e.' } } };

/* ---------- 1 · Learn: slides ---------- */
const SLIDES = [
  STORY_SLIDE,

  { k: 'The problem', t: 'Questions, powers and logs: the words we need', b: `
    <p class="big">In the story, 6 halvings took 64 students down to 1. Powers say "multiply 2 six times = 64". Logs ask the reverse: "how many 2s make 64?" ML uses this reverse question to measure <b>information</b>.</p>
    <p style="margin:12px 0 4px"><b>Words we use in this topic</b> (each one is explained again, with a picture, before we use it):</p>
    <div class="glossary">
      <div><b>Power (exponent)</b>${T(R`2^3 = 2 \times 2 \times 2 = 8`)}. 2 is the <b>base</b>, 3 is the <b>exponent</b> (how many times).</div>
      <div><b>Logarithm</b>The exponent you need: ${T(R`\log_2 8 = 3`)} because ${T(R`2^3 = 8`)}.</div>
      <div><b>log₂, log₁₀, ln</b>Logs with base 2 (bits), base 10 (scales), base e ≈ 2.718 (calculus, NumPy).</div>
      <div><b>Domain</b>The numbers a function accepts. log accepts only <b>x &gt; 0</b>.</div>
      <div><b>Limit</b>The value a formula comes close to, e.g. log x → −∞ as x → 0.</div>
      <div><b>Bit</b>The information in one fair yes/no answer.</div>
      <div><b>Surprise (self-information)</b>${T(R`I(p) = -\log_2 p`)}: how many bits an outcome with chance p gives.</div>
      <div><b>Entropy</b>The average surprise (only a preview here; Topic 12 goes deep).</div>
    </div>
    <div class="remember"><b>Our goal:</b> compute logs by hand and with Python, use the 4 log rules, and count information in bits.</div>`,
    tb: `
    <p class="big">Story-la 6 thadava paadhi aakkuna 64 students → 1. Powers "2-a 6 thadava multiply panna 64" nu sollum. Logs reverse-aa kekkum: "evlo 2-s serndha 64?" Indha reverse question-a vechu dhaan ML <b>information</b>-a measure pannudhu.</p>
    <p style="margin:12px 0 4px"><b>Indha topic-la use panra words</b> (ovvonnaiyum use panradhukku munnaadi picture-oda thirumba explain pannuvom):</p>
    <div class="glossary">
      <div><b>Power (exponent)</b>${T(R`2^3 = 2 \times 2 \times 2 = 8`)}. 2 = <b>base</b>, 3 = <b>exponent</b> (evlo thadava).</div>
      <div><b>Logarithm</b>Venumgira exponent: ${T(R`\log_2 8 = 3`)}, yenna ${T(R`2^3 = 8`)}.</div>
      <div><b>log₂, log₁₀, ln</b>Base 2 (bits), base 10 (scales), base e ≈ 2.718 (calculus, NumPy) logs.</div>
      <div><b>Domain</b>Function accept pannura numbers. log <b>x &gt; 0</b> mattum dhaan accept pannum.</div>
      <div><b>Limit</b>Oru formula nerungi pogura value, e.g. x → 0 aagum bodhu log x → −∞.</div>
      <div><b>Bit</b>Oru fair yes/no answer-la irukura information.</div>
      <div><b>Surprise (self-information)</b>${T(R`I(p) = -\log_2 p`)}: p chance outcome evlo bits kudukkum.</div>
      <div><b>Entropy</b>Average surprise (inga preview mattum; Topic 12-la deep-aa).</div>
    </div>
    <div class="remember"><b>Namma goal:</b> logs-a kaila-yum Python-layum kandupidikkanum, 4 log rules use pannanum, information-a bits-la count pannanum.</div>`,
    help: { say: 'A power multiplies the base again and again. A log counts how many times. They undo each other.',
      words: [['Base', L2s('the number being multiplied (2 in 2³)', 'multiply aagura number (2³-la 2)')], ['Exponent', L2s('how many times it is multiplied (3 in 2³)', 'evlo thadava multiply aagudhu (2³-la 3)')], ['Inverse', L2s('an operation that undoes another (÷ undoes ×, log undoes power)', 'innoru operation-a undo pannuradhu (÷ × -a undo pannum, log power-a undo pannum)')]],
      steps: [['Power: multiply 2 six times.', R`2^6 = 64`], ['Log: ask how many 2s make 64.', R`\log_2 64 = ?`], ['Answer: the exponent.', R`\log_2 64 = 6`], ['They undo each other.', R`\log_2(2^6) = 6,\quad 2^{\log_2 64} = 64`]],
      answer: 'A logarithm is the exponent: log_b x = y means b^y = x.',
      tg: { say: 'Power base-a thirumba thirumba multiply pannum. Log evlo thadava nu ennum. Rendum onnaiyonnu undo pannum.',
        steps: ['Power: 2-a 6 thadava multiply.', 'Log: evlo 2-s serndha 64 nu kekkudhu.', 'Answer: exponent.', 'Rendum onnaiyonnu undo pannum.'],
        answer: 'Logarithm = exponent: log_b x = y na b^y = x.' } },
    check: { q: 'log₂ 8 = 3 means…', opts: ['2³ = 8', '8³ = 2', '3² = 8'], ans: 0,
      why: 'A log is an exponent: log₂ 8 = 3 because 2 multiplied 3 times is 8.', hint: 'The base of the log is the base of the power.',
      tg: { q: 'log₂ 8 = 3 na artham…', why: 'Log = exponent: 2-a 3 thadava multiply panna 8, so log₂ 8 = 3.', hint: 'Log-oda base = power-oda base.' } } },

  { k: 'New word', t: 'Power: multiply the same number again and again', b: `
    ${wordBox('Power (exponent)', 'A short way to write repeated multiplication. 2⁵ means "2 multiplied by itself 5 times" = 32.', `${T(R`b^n = \underbrace{b \times b \times \cdots \times b}_{n \text{ times}}`)}, with ${T(R`b^0 = 1`)}, ${T(R`b^{-n} = \frac{1}{b^n}`)}, ${T(R`b^m \cdot b^n = b^{m+n}`)}.`, 'With n yes/no questions you can tell apart 2ⁿ things. A byte (8 bits) has 2⁸ = 256 values. Learning rates like 10⁻³ are powers of 10.', { plain: 'Thirumba thirumba multiply panradha short-aa ezhudhura vazhi. 2⁵ na "2-a 5 thadava multiply" = 32.', ml: 'n yes/no questions-la 2ⁿ vishayangala pirichu sollalaam. Oru byte (8 bits) = 2⁸ = 256 values. 10⁻³ maadhiri learning rates powers of 10.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Press <b>Play</b> or <b>Next step</b>. Each step doubles the squares: watch the exponent go up by one while the number doubles.', '<b>Play</b> illa <b>Next step</b> press pannunga. Ovvoru step-um squares-a double pannum: number double aagum bodhu exponent onnu dhaan yerudhu paarunga.')}</p>
    <div class="anim" data-anim="powers"></div>`,
    help: { say: 'A power is repeated multiplication. Each extra 2 doubles the answer. Any number to the power 0 is 1, and a negative power means "divide".',
      formula: [[R`b^m \cdot b^n = b^{m+n}`, L2s('multiplying powers adds the exponents', 'powers multiply panna exponents add aagum')], [R`b^0 = 1,\quad b^{-n} = \tfrac{1}{b^n}`, L2s('zero and negative exponents', 'zero, negative exponents')]],
      symbols: [[T('b'), L2s('the base: the number multiplied', 'base: multiply aagura number'), '2'], [T('n'), L2s('the exponent: how many times', 'exponent: evlo thadava'), '6'], [T(R`b^n`), L2s('the power: the result', 'power: result'), '64']],
      steps: [['Count up the powers of 2.', R`2^1 = 2,\ 2^2 = 4,\ 2^3 = 8,\ 2^4 = 16,\ 2^5 = 32,\ 2^6 = 64`], ['Multiply powers: add exponents.', R`2^3 \times 2^2 = 8 \times 4 = 32 = 2^{5}`], ['Zero exponent: divide 2³ by 2³.', R`2^3 \div 2^3 = 2^{3-3} = 2^0 = 1`], ['Negative exponent: halves.', R`2^{-1} = \tfrac12,\quad 2^{-3} = \tfrac18 = 0.125`], ['10 doublings ≈ a thousand.', R`2^{10} = 1024`]],
      answer: '2⁶ = 64, 2⁰ = 1, 2⁻³ = 0.125, 2¹⁰ = 1024.',
      tg: { say: 'Power = thirumba thirumba multiply. Ovvoru extra 2-um answer-a double pannum. Endha number-um power 0 na 1; negative power na "divide".',
        steps: ['Powers of 2-a count pannunga.', 'Powers multiply: exponents add.', 'Zero exponent: 2³-a 2³-aal divide.', 'Negative exponent: paadhi paadhi.', '10 doublings ≈ aayiram.'],
        answer: '2⁶ = 64, 2⁰ = 1, 2⁻³ = 0.125, 2¹⁰ = 1024.' } },
    check: { q: 'What is 2⁰?', opts: ['0', '1', '2'], ans: 1,
      why: '2³ ÷ 2³ = 1 and also = 2³⁻³ = 2⁰. So 2⁰ = 1 (true for any base except 0).', hint: 'Divide a power by itself and use "subtract the exponents".',
      tg: { q: '2⁰ enna?', why: '2³ ÷ 2³ = 1, adhe 2³⁻³ = 2⁰. So 2⁰ = 1 (0 thavira endha base-ukkum).', hint: 'Oru power-a adhaale divide panni "exponents subtract" use pannunga.' } } },

  { k: 'New word', t: 'Logarithm: how many times do I multiply 2 to get 8?', b: `
    ${wordBox('Logarithm', 'The reverse of a power. log₂ 8 asks: "how many 2s must I multiply to get 8?" Answer 3. It also counts how many times you can <b>halve</b> 8 to reach 1.', `${T(R`\log_b x = y \iff b^y = x`)} for ${T(R`b > 0,\ b \ne 1,\ x > 0`)}. Examples: ${T(R`\log_2 64 = 6`)}, ${T(R`\log_{10} 1000 = 3`)}.`, 'log₂ N = the number of yes/no questions to find one of N items. Entropy, information gain and the log-loss of a classifier are all built from logs.', { plain: 'Power-oda reverse. log₂ 8 kekkudhu: "8 vara evlo 2-s multiply pannanum?" Answer 3. 8-a evlo thadava <b>paadhi</b> aakkuna 1 varum nu-um idhu ennum.', ml: 'log₂ N = N items-la onna kandupidikka evlo yes/no questions. Entropy, information gain, classifier log-loss ellame logs-la irundhu dhaan.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('The guessing game from the story. The secret roll number is 37. Each yes/no answer keeps half of the green numbers. Count the questions.', 'Story-la vandha guessing game. Secret roll number 37. Ovvoru yes/no answer-um green numbers-la paadhiya mattum vechukkum. Questions-a ennunga.')}</p>
    <div class="anim" data-anim="halving"></div>`,
    help: { say: 'A logarithm undoes a power. To find log₂ x, ask which power of 2 gives x. For numbers that are not exact powers, the log is a decimal.',
      formula: [[R`\log_b x = y \iff b^y = x`, L2s('the definition: a log is an exponent', 'definition: log oru exponent')]],
      symbols: [[T('b'), L2s('the base (2, 10 or e)', 'base (2, 10 illa e)'), '2'], [T('x'), L2s('the number we take the log of (must be > 0)', 'log edukkura number (> 0 aaganum)'), '64'], [T('y'), L2s('the answer: the exponent', 'answer: exponent'), '6']],
      steps: [['Which power of 2 is 64?', R`2^6 = 64 \Rightarrow \log_2 64 = 6`], ['Which power of 10 is 1000?', R`10^3 = 1000 \Rightarrow \log_{10} 1000 = 3`], ['Which power of 3 is 81?', R`3^4 = 81 \Rightarrow \log_3 81 = 4`], ['Not a power: 2⁵ = 32 < 50 < 64 = 2⁶, so the log lies between 5 and 6.', R`\log_2 50 = 5.644`], ['Check by powering back.', R`2^{5.644} \approx 50`]],
      answer: 'log₂ 64 = 6, log₁₀ 1000 = 3, log₃ 81 = 4, log₂ 50 ≈ 5.644.',
      tg: { say: 'Logarithm power-a undo pannum. log₂ x kandupidikka, 2-oda endha power x kudukkum nu kelunga. Exact power illa-na log oru decimal.',
        steps: ['2-oda endha power 64?', '10-oda endha power 1000?', '3-oda endha power 81?', 'Power illa: 2⁵ = 32 < 50 < 64 = 2⁶, so log 5-kkum 6-kkum naduvula.', 'Thirumba power panni check pannunga.'],
        answer: 'log₂ 64 = 6, log₁₀ 1000 = 3, log₃ 81 = 4, log₂ 50 ≈ 5.644.' } },
    check: { q: 'log₂ 50 lies between…', opts: ['4 and 5', '5 and 6', '6 and 7'], ans: 1,
      why: '2⁵ = 32 and 2⁶ = 64, and 32 < 50 < 64. So 5 < log₂ 50 < 6 (it is 5.644).', hint: 'Find the two powers of 2 on either side of 50.',
      tg: { q: 'log₂ 50 endha rendu numbers naduvula?', why: '2⁵ = 32, 2⁶ = 64, 32 < 50 < 64. So 5 < log₂ 50 < 6 (5.644).', hint: '50-ku rendu pakkamum irukura powers of 2-a kandupidinga.' } } },

  { k: 'Step 1 of the theory', t: 'Three bases you will meet: log₂, log₁₀ and ln', b: `
    <table class="t"><tr><th>Name</th><th>Base</th><th>Question it answers</th><th>Where you meet it</th><th>Python</th></tr>
      <tr><td><b>log₂ x</b></td><td>2</td><td>how many doublings / yes-no answers?</td><td>bits, entropy, decision trees</td><td><code>math.log2(x)</code></td></tr>
      <tr><td><b>log₁₀ x</b> (often "log")</td><td>10</td><td>how many zeros (powers of 10)?</td><td>decibels, Richter scale, pH</td><td><code>math.log10(x)</code></td></tr>
      <tr><td><b>ln x</b> (natural log)</td><td>e ≈ 2.71828</td><td>how much continuous growth?</td><td>calculus, NumPy, neural-network loss</td><td><code>math.log(x)</code></td></tr></table>
    <div class="fbox">${tex(R`\log_2 8 = 3,\qquad \log_{10} 1000 = 3,\qquad \ln e = 1,\qquad \ln 10 = 2.3026`)}</div>
    <div class="remember"><b>Units of information:</b> with log₂ the answer is in <b>bits</b>; with ln it is in <b>nats</b>. ${T(R`1 \text{ nat} = \log_2 e = 1.4427 \text{ bits}`)}. Same idea, different ruler, like cm and inches.</div>`,
    tb: `
    <table class="t"><tr><th>Peru</th><th>Base</th><th>Endha question-ku answer</th><th>Enga paappeenga</th><th>Python</th></tr>
      <tr><td><b>log₂ x</b></td><td>2</td><td>evlo doublings / yes-no answers?</td><td>bits, entropy, decision trees</td><td><code>math.log2(x)</code></td></tr>
      <tr><td><b>log₁₀ x</b> (perumbaalum "log")</td><td>10</td><td>evlo zeros (powers of 10)?</td><td>decibels, Richter scale, pH</td><td><code>math.log10(x)</code></td></tr>
      <tr><td><b>ln x</b> (natural log)</td><td>e ≈ 2.71828</td><td>evlo continuous growth?</td><td>calculus, NumPy, neural-network loss</td><td><code>math.log(x)</code></td></tr></table>
    <div class="fbox">${tex(R`\log_2 8 = 3,\qquad \log_{10} 1000 = 3,\qquad \ln e = 1,\qquad \ln 10 = 2.3026`)}</div>
    <div class="remember"><b>Information units:</b> log₂ use panna answer <b>bits</b>-la; ln use panna <b>nats</b>-la. ${T(R`1 \text{ nat} = \log_2 e = 1.4427 \text{ bits}`)}. Ore idea, vera ruler — cm, inches maadhiri.</div>`,
    help: { say: 'Every base asks the same kind of question with a different number. Base 2 counts doublings, base 10 counts zeros, base e is the natural choice for calculus.',
      words: [['e', L2s('Euler\'s number 2.71828…, the base of natural growth', 'Euler number 2.71828…, natural growth-oda base')], ['Nat', L2s('information unit when ln is used', 'ln use panna information unit')], ['Common log', L2s('another name for log₁₀', 'log₁₀-oda innoru peru')]],
      steps: [['Base 2: 2 × 2 × 2 = 8.', R`\log_2 8 = 3`], ['Base 10: count the zeros of 1000.', R`\log_{10} 1000 = 3`], ['Base e: e¹ = e.', R`\ln e = 1`], ['ln of 10 (from a calculator or Python):', R`\ln 10 = 2.3026`], ['Converting units:', R`\log_2 e = \tfrac{1}{\ln 2} = \tfrac{1}{0.6931} = 1.4427`]],
      answer: 'log₂ for bits, log₁₀ for scales, ln for calculus. 1 nat = 1.4427 bits.',
      tg: { say: 'Ovvoru base-um ore maadhiri question-a vera number-oda kekkum. Base 2 doublings ennum, base 10 zeros ennum, base e calculus-ku natural choice.',
        steps: ['Base 2: 2 × 2 × 2 = 8.', 'Base 10: 1000-la zeros ennunga.', 'Base e: e¹ = e.', '10-oda ln (calculator illa Python):', 'Units maathradhu:'],
        answer: 'Bits-ku log₂, scales-ku log₁₀, calculus-ku ln. 1 nat = 1.4427 bits.' } },
    check: { q: 'In Python, <code>math.log(100)</code> (one argument) gives…', opts: [['2 (base 10)', '2 (base 10)'], ['4.605 (base e)', '4.605 (base e)'], ['6.644 (base 2)', '6.644 (base 2)']], ans: 1,
      why: 'One-argument math.log is the natural log: ln 100 = 4.605. For base 10 use math.log10(100) = 2.', hint: 'Look at the Python column of the table.',
      tg: { q: 'Python-la <code>math.log(100)</code> (ore argument) enna kudukkum?', why: 'Ore argument math.log = natural log: ln 100 = 4.605. Base 10-ku math.log10(100) = 2.', hint: 'Table-la Python column paarunga.' } } },

  { k: 'Step 2 of the theory', t: 'Special values: log 1 = 0, fractions give negatives, log 0 does not exist', b: `
    <table class="t"><tr><th>x</th><th>log₂ x</th><th>Why</th></tr>
      <tr><td>8</td><td>3</td><td>${T(R`2^3 = 8`)}</td></tr>
      <tr><td>2</td><td><b>1</b></td><td>${T(R`2^1 = 2`)}: the log of the base is always 1</td></tr>
      <tr><td>1</td><td><b>0</b></td><td>${T(R`2^0 = 1`)}: log 1 = 0 in <b>every</b> base</td></tr>
      <tr><td>½</td><td><b>−1</b></td><td>${T(R`2^{-1} = \tfrac12`)}: numbers between 0 and 1 have <b>negative</b> logs</td></tr>
      <tr><td>⅛</td><td>−3</td><td>${T(R`2^{-3} = \tfrac18`)}</td></tr>
      <tr><td>0.001</td><td>−9.966</td><td>closer to 0 → more negative</td></tr>
      <tr><td>0</td><td><b style="color:var(--red)">undefined</b></td><td>no power of 2 is 0; ${T(R`\log_2 x \to -\infty`)} as ${T(R`x \to 0^+`)}</td></tr>
      <tr><td>−4</td><td><b style="color:var(--red)">undefined</b></td><td>2 to any power is positive</td></tr></table>
    <div class="remember"><b>Domain of log:</b> only ${T(R`x > 0`)}. Python: <code>math.log2(0)</code> → <code>ValueError</code> (math domain error). In ML probabilities are between 0 and 1, so their logs are ≤ 0; that is why we write ${T(R`-\log_2 p`)} to get a positive number.</div>`,
    tb: `
    <table class="t"><tr><th>x</th><th>log₂ x</th><th>Yen</th></tr>
      <tr><td>8</td><td>3</td><td>${T(R`2^3 = 8`)}</td></tr>
      <tr><td>2</td><td><b>1</b></td><td>${T(R`2^1 = 2`)}: base-oda log eppovum 1</td></tr>
      <tr><td>1</td><td><b>0</b></td><td>${T(R`2^0 = 1`)}: <b>endha</b> base-layum log 1 = 0</td></tr>
      <tr><td>½</td><td><b>−1</b></td><td>${T(R`2^{-1} = \tfrac12`)}: 0-kkum 1-kkum naduvula irukura numbers-ku log <b>negative</b></td></tr>
      <tr><td>⅛</td><td>−3</td><td>${T(R`2^{-3} = \tfrac18`)}</td></tr>
      <tr><td>0.001</td><td>−9.966</td><td>0 kitta poga poga innum negative</td></tr>
      <tr><td>0</td><td><b style="color:var(--red)">undefined</b></td><td>2-oda endha power-um 0 illa; ${T(R`x \to 0^+`)} aagum bodhu ${T(R`\log_2 x \to -\infty`)}</td></tr>
      <tr><td>−4</td><td><b style="color:var(--red)">undefined</b></td><td>2-oda endha power-um positive dhaan</td></tr></table>
    <div class="remember"><b>Log-oda domain:</b> ${T(R`x > 0`)} mattum. Python: <code>math.log2(0)</code> → <code>ValueError</code> (math domain error). ML-la probabilities 0-kkum 1-kkum naduvula, so avanga logs ≤ 0; adhanaala dhaan positive number-ku ${T(R`-\log_2 p`)} ezhudhurom.</div>`,
    derive: { title: 'Why log₂ x goes to −∞ as x goes to 0', steps: [
      ['Halve x again and again: 1, ½, ¼, ⅛, …', R`x = 2^{-k} \quad (k = 0, 1, 2, 3, \ldots)`],
      ['The log of each one is just the exponent:', R`\log_2 2^{-k} = -k`],
      ['Every halving moves x closer to 0 and the log down by 1, with no end:', R`k \to \infty \;\Rightarrow\; x \to 0^+,\quad \log_2 x = -k \to -\infty`],
      ['So there is no number y with 2^y = 0; log 0 is undefined:', R`\lim_{x \to 0^+} \log_2 x = -\infty`],
    ], tg: { title: 'x → 0 aagum bodhu log₂ x yen −∞ pogudhu', steps: [
      'x-a thirumba thirumba paadhi aakkunga: 1, ½, ¼, ⅛, …',
      'Ovvonnoda log-um exponent dhaan:',
      'Ovvoru paadhi-um x-a 0 kitta kondu pogum, log-a 1 keezha irakkum, mudive illa:',
      'So 2^y = 0 aagura y illa; log 0 undefined:'] } },
    help: { say: 'log 1 is 0 because anything to the power 0 is 1. Numbers smaller than 1 need negative exponents, so their logs are negative. 0 can never be reached, so log 0 does not exist.',
      formula: [[R`\log_b 1 = 0,\quad \log_b b = 1`, L2s('true for every base', 'ella base-ukkum unmai')], [R`0 < x < 1 \Rightarrow \log_b x < 0 \quad (b > 1)`, L2s('fractions have negative logs', 'fractions-ku negative logs')]],
      symbols: [[T(R`0^+`), L2s('coming to 0 from the positive side', 'positive pakkam irundhu 0-ku varradhu'), '0.1, 0.01, 0.001 …'], [T(R`-\infty`), L2s('smaller than every number: no end', 'ella number-ayum vida chinnadhu: mudive illa'), 'log₂ x']],
      steps: [['log of 1:', R`2^0 = 1 \Rightarrow \log_2 1 = 0`], ['log of the base:', R`10^1 = 10 \Rightarrow \log_{10} 10 = 1`], ['A fraction:', R`\log_2 0.25 = \log_2 2^{-2} = -2`], ['Very small x:', R`\log_2 0.001 = -9.966`], ['x = 0:', R`\log_2 0 \text{ undefined}`]],
      answer: 'log 1 = 0, log of a fraction < 0, log 0 and log of a negative number are undefined.',
      tg: { say: 'Endha number-um power 0 na 1, so log 1 = 0. 1-a vida chinna numbers-ku negative exponents venum, so logs negative. 0-va reach panave mudiyaadhu, so log 0 illa.',
        steps: ['1-oda log:', 'Base-oda log:', 'Oru fraction:', 'Romba chinna x:', 'x = 0:'],
        answer: 'log 1 = 0, fraction-oda log < 0, log 0-um negative number log-um undefined.' } },
    check: { q: 'What is log₁₀ 0.01?', opts: ['2', '−2', ['undefined', 'undefined']], ans: 1,
      why: '0.01 = 10⁻², so log₁₀ 0.01 = −2. It is between 0 and 1, so the log is negative, but it is defined.', hint: 'Write 0.01 as a power of 10.',
      tg: { q: 'log₁₀ 0.01 enna?', why: '0.01 = 10⁻², so log₁₀ 0.01 = −2. 0-kkum 1-kkum naduvula, so negative, aana defined dhaan.', hint: '0.01-a 10-oda power-aa ezhudhunga.' } } },

  { k: 'Step 3 of the theory', t: 'The four log rules, proved from the power rules', b: `
    <table class="t"><tr><th>Rule</th><th>Formula</th><th>Example</th></tr>
      <tr><td><b>Product</b></td><td>${T(R`\log_b(xy) = \log_b x + \log_b y`)}</td><td>${T(R`\log_2(8 \times 32) = 3 + 5 = 8`)}</td></tr>
      <tr><td><b>Quotient</b></td><td>${T(R`\log_b\frac{x}{y} = \log_b x - \log_b y`)}</td><td>${T(R`\log_2\frac{64}{4} = 6 - 2 = 4`)}</td></tr>
      <tr><td><b>Power</b></td><td>${T(R`\log_b(x^k) = k\log_b x`)}</td><td>${T(R`\log_2(8^5) = 5 \times 3 = 15`)}</td></tr>
      <tr><td><b>Change of base</b></td><td>${T(R`\log_b x = \frac{\log_a x}{\log_a b}`)}</td><td>${T(R`\log_2 50 = \frac{\ln 50}{\ln 2} = \frac{3.9120}{0.6931} = 5.644`)}</td></tr></table>
    <p>Each rule is a <b>power rule in disguise</b>. Open the derivation to see why.</p>
    <div class="remember"><b>Why ML loves the product rule:</b> probabilities <b>multiply</b> (0.5 × 0.5 × …) and become tiny; their logs <b>add</b> and stay readable. ${T(R`\log_2(\tfrac12)^{100} = -100`)}, while ${T(R`(\tfrac12)^{100} \approx 7.9 \times 10^{-31}`)}.</div>`,
    tb: `
    <table class="t"><tr><th>Rule</th><th>Formula</th><th>Udhaaranam</th></tr>
      <tr><td><b>Product</b></td><td>${T(R`\log_b(xy) = \log_b x + \log_b y`)}</td><td>${T(R`\log_2(8 \times 32) = 3 + 5 = 8`)}</td></tr>
      <tr><td><b>Quotient</b></td><td>${T(R`\log_b\frac{x}{y} = \log_b x - \log_b y`)}</td><td>${T(R`\log_2\frac{64}{4} = 6 - 2 = 4`)}</td></tr>
      <tr><td><b>Power</b></td><td>${T(R`\log_b(x^k) = k\log_b x`)}</td><td>${T(R`\log_2(8^5) = 5 \times 3 = 15`)}</td></tr>
      <tr><td><b>Change of base</b></td><td>${T(R`\log_b x = \frac{\log_a x}{\log_a b}`)}</td><td>${T(R`\log_2 50 = \frac{\ln 50}{\ln 2} = \frac{3.9120}{0.6931} = 5.644`)}</td></tr></table>
    <p>Ovvoru rule-um <b>vesham pottukitta power rule</b>. Yen nu derivation open panni paarunga.</p>
    <div class="remember"><b>ML-ku product rule yen pidikkum:</b> probabilities <b>multiply</b> aagi (0.5 × 0.5 × …) romba chinnadha aagidum; avanga logs <b>add</b> aagi padikka easy-aa irukkum. ${T(R`\log_2(\tfrac12)^{100} = -100`)}, aana ${T(R`(\tfrac12)^{100} \approx 7.9 \times 10^{-31}`)}.</div>`,
    derive: { title: 'Prove the four rules from b^m · b^n = b^(m+n)', steps: [
      ['Give the logs names. Let m and n be the logs of x and y; by the definition x and y are powers of b:', R`m = \log_b x,\ n = \log_b y \;\Longrightarrow\; x = b^m,\ y = b^n`],
      ['<b>Product.</b> Multiply x and y; multiplying powers adds exponents. Take log_b of both sides:', R`xy = b^m b^n = b^{m+n} \;\Longrightarrow\; \log_b(xy) = m + n = \log_b x + \log_b y`],
      ['<b>Quotient.</b> Dividing powers subtracts exponents:', R`\frac{x}{y} = \frac{b^m}{b^n} = b^{m-n} \;\Longrightarrow\; \log_b\frac{x}{y} = m - n = \log_b x - \log_b y`],
      ['<b>Power.</b> Raising a power to k multiplies the exponent by k:', R`x^k = (b^m)^k = b^{km} \;\Longrightarrow\; \log_b(x^k) = km = k\log_b x`],
      ['<b>Change of base.</b> Let y = log_b x, so b^y = x. Take log_a of both sides and use the power rule:', R`\log_a(b^y) = \log_a x \;\Longrightarrow\; y\log_a b = \log_a x \;\Longrightarrow\; \log_b x = \frac{\log_a x}{\log_a b}`],
      ['Example: a calculator has only ln and log₁₀. Both give the same answer:', R`\log_2 50 = \frac{\ln 50}{\ln 2} = \frac{3.9120}{0.6931} = 5.644 = \frac{\log_{10} 50}{\log_{10} 2} = \frac{1.6990}{0.3010}`],
    ], tg: { title: 'b^m · b^n = b^(m+n)-la irundhu naalu rules-ayum prove pannalaam', steps: [
      'Logs-ku peru vechukkonga. m, n = x, y-oda logs; definition-padi x, y = b-oda powers:',
      '<b>Product.</b> x, y-a multiply pannunga; powers multiply panna exponents add. Rendu pakkamum log_b edunga:',
      '<b>Quotient.</b> Powers divide panna exponents subtract:',
      '<b>Power.</b> Oru power-a k-ku raise panna exponent k-aal multiply aagum:',
      '<b>Change of base.</b> y = log_b x, so b^y = x. Rendu pakkamum log_a eduthu power rule use pannunga:',
      'Udhaaranam: calculator-la ln, log₁₀ mattum dhaan irukku. Rendum adhe answer kudukkum:'] } },
    help: { say: 'Logs turn multiplication into addition, division into subtraction and powers into multiplication. That is exactly the power rules read backwards.',
      formula: [[R`\log_b(xy) = \log_b x + \log_b y`, L2s('product rule', 'product rule')], [R`\log_b\tfrac{x}{y} = \log_b x - \log_b y`, L2s('quotient rule', 'quotient rule')], [R`\log_b(x^k) = k\log_b x`, L2s('power rule', 'power rule')], [R`\log_b x = \tfrac{\log_a x}{\log_a b}`, L2s('change of base', 'change of base')]],
      steps: [['Product: 8 × 32 = 256.', R`\log_2 256 = \log_2 8 + \log_2 32 = 3 + 5 = 8`], ['Quotient: 64 ÷ 4 = 16.', R`\log_2 16 = 6 - 2 = 4`], ['Power: 8⁵ = 32768.', R`\log_2 8^5 = 5 \times 3 = 15`], ['Change of base with ln:', R`\log_2 50 = 3.9120 \div 0.6931 = 5.644`], ['Change of base with log₁₀ gives the same:', R`1.6990 \div 0.3010 = 5.644`]],
      answer: 'log₂ 256 = 8, log₂ 16 = 4, log₂ 8⁵ = 15, log₂ 50 = 5.644.',
      tg: { say: 'Logs multiplication-a addition-aa, division-a subtraction-aa, powers-a multiplication-aa maathum. Adhu power rules-a reverse-la padikkuradhu dhaan.',
        steps: ['Product: 8 × 32 = 256.', 'Quotient: 64 ÷ 4 = 16.', 'Power: 8⁵ = 32768.', 'ln vechu change of base:', 'log₁₀ vechaalum adhe answer:'],
        answer: 'log₂ 256 = 8, log₂ 16 = 4, log₂ 8⁵ = 15, log₂ 50 = 5.644.' } },
    check: { q: 'Given log₁₀ 2 = 0.3010 and log₁₀ 3 = 0.4771, log₁₀ 6 = ?', opts: ['0.1436', '0.7781', '0.1761'], ans: 1,
      why: '6 = 2 × 3, so by the product rule log 6 = 0.3010 + 0.4771 = 0.7781.', hint: 'Write 6 as a product, then add the logs.',
      tg: { q: 'log₁₀ 2 = 0.3010, log₁₀ 3 = 0.4771 kuduthaa, log₁₀ 6 = ?', why: '6 = 2 × 3, so product rule-padi log 6 = 0.3010 + 0.4771 = 0.7781.', hint: '6-a oru product-aa ezhudhi logs-a add pannunga.' } } },

  { k: 'Step 4 of the theory', t: 'The graph of log₂ x, and why it grows so slowly', b: `
    <p>${L2s('The graph of log₂ x passes through (1, 0) and (2, 1). To go up by one more step you must <b>double</b> x. So from 1 to 1024, the curve climbs only to 10.', 'log₂ x graph (1, 0), (2, 1) vazhiya pogum. Innum oru step mela poga x-a <b>double</b> pannanum. So 1-la irundhu 1024 varaikkum curve 10 varaikkum dhaan yerum.')}</p>
    <div class="anim" data-anim="loggraph"></div>
    <div class="remember">${L2s('<b>Slow growth is useful.</b> A list of a million items needs only ⌈log₂ 10⁶⌉ = 20 yes/no questions. Binary search, balanced trees and the depth of a decision tree all grow like log N.', '<b>Mella valarradhu useful.</b> 10 lakh items list-ku ⌈log₂ 10⁶⌉ = 20 yes/no questions podhum. Binary search, balanced trees, decision tree depth ellame log N maadhiri dhaan valarum.')}</div>`,
    help: { say: 'log₂ x is the mirror image of 2^x. The power shoots up fast, so the log climbs slowly: doubling x adds only 1.',
      words: [['Inverse function', L2s('a function that undoes another; its graph is the mirror image in the line y = x', 'innoru function-a undo pannuradhu; adhoda graph y = x line-la mirror image')], ['Increasing', L2s('bigger x always gives a bigger value', 'periya x eppovum periya value kudukkum')], ['Concave', L2s('bends downwards: each step up costs more x', 'keezha valaiyum: ovvoru step mela poga innum adhiga x venum')]],
      steps: [['Points on the curve:', R`(1, 0),\ (2, 1),\ (4, 2),\ (8, 3),\ (16, 4)`], ['Doubling x adds 1:', R`\log_2(2x) = \log_2 2 + \log_2 x = 1 + \log_2 x`], ['Big x, small log:', R`\log_2 1024 = 10,\quad \log_2 10^6 = 19.93`], ['Below x = 1 the curve is negative:', R`\log_2 0.5 = -1,\quad \log_2 0.125 = -3`], ['Mirror of 2^x in y = x:', R`(3, 8) \text{ on } 2^x \;\leftrightarrow\; (8, 3) \text{ on } \log_2 x`]],
      answer: 'log₂ x: domain x > 0, passes (1, 0), always increasing, slow growth (doubling x adds 1).',
      tg: { say: 'log₂ x = 2^x-oda mirror image. Power vegama mela pogum, so log mella yerum: x-a double panna 1 dhaan add aagum.',
        steps: ['Curve-la points:', 'x-a double panna 1 add:', 'Periya x, chinna log:', 'x = 1-ku keezha curve negative:', 'y = x-la 2^x-oda mirror:'],
        answer: 'log₂ x: domain x > 0, (1, 0) vazhiya, eppovum yerum, mella valarum (x double → +1).' } },
    check: { q: 'If log₂ x = 7, what is log₂(2x)?', opts: ['14', '8', '49'], ans: 1,
      why: 'Product rule: log₂(2x) = log₂ 2 + log₂ x = 1 + 7 = 8. Doubling adds 1.', hint: 'Doubling x moves one step up the curve.',
      tg: { q: 'log₂ x = 7 na, log₂(2x) enna?', why: 'Product rule: log₂(2x) = log₂ 2 + log₂ x = 1 + 7 = 8. Double panna +1.', hint: 'x-a double panna curve-la oru step mela.' } } },

  { k: 'Step 5 of the theory', t: 'Logs count bits: yes/no questions to find 1 of N', b: `
    <p class="big">With <b>q</b> yes/no questions you can tell apart at most ${T(R`2^q`)} things (every question doubles the number of answer patterns). To find 1 of N we need ${T(R`2^q \ge N`)}:</p>
    <div class="fbox">${tex(R`q_{\min} = \lceil \log_2 N \rceil \qquad (\lceil\ \rceil = \text{round UP})`)}</div>
    <table class="t"><tr><th>N (items)</th><th>log₂ N</th><th>questions ⌈log₂ N⌉</th><th>example</th></tr>
      <tr><td>2</td><td>1</td><td>1</td><td>coin: heads or tails</td></tr>
      <tr><td>26</td><td>4.700</td><td>5</td><td>a letter A–Z</td></tr>
      <tr><td>64</td><td>6</td><td>6</td><td>roll number in our class</td></tr>
      <tr><td>120</td><td>6.907</td><td>7</td><td>roll number in a class of 120</td></tr>
      <tr><td>1000</td><td>9.966</td><td>10</td><td>a number from 1 to 1000</td></tr>
      <tr><td>1 000 000</td><td>19.93</td><td>20</td><td>one person in a city of 10 lakh</td></tr></table>
    <div class="remember"><b>Same number, two meanings:</b> ⌈log₂ N⌉ is also the number of <b>bits</b> needed to <b>store</b> one of N values. 7 bits store 2⁷ = 128 values, enough for 120 roll numbers.</div>`,
    tb: `
    <p class="big"><b>q</b> yes/no questions-la maximum ${T(R`2^q`)} vishayangala pirikkalaam (ovvoru question-um answer patterns-a double pannum). N-la onna kandupidikka ${T(R`2^q \ge N`)} venum:</p>
    <div class="fbox">${tex(R`q_{\min} = \lceil \log_2 N \rceil \qquad (\lceil\ \rceil = \text{round UP})`)}</div>
    <table class="t"><tr><th>N (items)</th><th>log₂ N</th><th>questions ⌈log₂ N⌉</th><th>udhaaranam</th></tr>
      <tr><td>2</td><td>1</td><td>1</td><td>coin: heads illa tails</td></tr>
      <tr><td>26</td><td>4.700</td><td>5</td><td>A–Z-la oru letter</td></tr>
      <tr><td>64</td><td>6</td><td>6</td><td>namma class roll number</td></tr>
      <tr><td>120</td><td>6.907</td><td>7</td><td>120 per class-la roll number</td></tr>
      <tr><td>1000</td><td>9.966</td><td>10</td><td>1 to 1000-la oru number</td></tr>
      <tr><td>1 000 000</td><td>19.93</td><td>20</td><td>10 lakh city-la oru aal</td></tr></table>
    <div class="remember"><b>Ore number, rendu artham:</b> ⌈log₂ N⌉ = N values-la onna <b>store</b> panna venumgira <b>bits</b>. 7 bits 2⁷ = 128 values store pannum, 120 roll numbers-ku podhum.</div>`,
    help: { say: 'Every yes/no answer can at best halve the possibilities, so you need as many questions as halvings from N to 1: log₂ N, rounded up when N is not a power of 2.',
      formula: [[R`2^q \ge N \iff q \ge \log_2 N`, L2s('q questions are enough exactly when 2^q reaches N', '2^q N-a reach pannina q questions podhum')], [R`q_{\min} = \lceil \log_2 N \rceil`, L2s('the smallest whole number of questions', 'mudinja chinna whole number questions')]],
      symbols: [[T('N'), L2s('number of equally likely items', 'equal chance irukura items ennikkai'), '120'], [T('q'), L2s('number of yes/no questions', 'yes/no questions ennikkai'), '7'], [T(R`\lceil\ \rceil`), L2s('ceiling: round up to the next whole number', 'ceiling: adutha whole number-ku mela round'), R`\lceil 6.907 \rceil = 7`]],
      steps: [['N = 120 students.', R`\log_2 120 = \frac{\ln 120}{\ln 2} = \frac{4.7875}{0.6931} = 6.907`], ['6 questions are not enough:', R`2^6 = 64 < 120`], ['7 questions are enough:', R`2^7 = 128 \ge 120`], ['So:', R`q_{\min} = \lceil 6.907 \rceil = 7`]],
      answer: 'A class of 120 needs 7 yes/no questions (and 7 bits to store a roll number).',
      tg: { say: 'Ovvoru yes/no answer-um best-aa possibilities-a paadhi dhaan aakkum, so N-la irundhu 1 varaikkum evlo paadhi-o avlo questions: log₂ N, N power of 2 illa-na mela round.',
        steps: ['N = 120 students.', '6 questions podhaadhu:', '7 questions podhum:', 'So:'],
        answer: '120 per class-ku 7 yes/no questions (roll number store panna 7 bits).' } },
    check: { q: 'How many yes/no questions are needed to find one letter of the alphabet (26 letters)?', opts: ['4', '5', '26'], ans: 1,
      why: 'log₂ 26 = 4.70; 2⁴ = 16 is too few, 2⁵ = 32 ≥ 26. So ⌈4.70⌉ = 5.', hint: 'Find the first power of 2 that is at least 26.',
      tg: { q: 'Alphabet-la (26 letters) oru letter kandupidikka evlo yes/no questions?', why: 'log₂ 26 = 4.70; 2⁴ = 16 podhaadhu, 2⁵ = 32 ≥ 26. So ⌈4.70⌉ = 5.', hint: '26-ku samam illa adhigamaana first power of 2 kandupidinga.' } } },

  { k: 'New word', t: 'Surprise: rare events carry more bits', b: `
    ${wordBox('Surprise (self-information)', 'How much you learn when something happens. A sure thing teaches nothing (0 bits). A 1-in-64 lucky guess teaches a lot (6 bits).', `${T(R`I(p) = -\log_2 p = \log_2 \frac{1}{p}`)} bits, where ${T(R`p`)} is the chance of the outcome. ${T(R`I(1) = 0`)}, ${T(R`I(\tfrac12) = 1`)}.`, 'Entropy = average surprise (Topic 12). The cross-entropy / log-loss of a classifier is the surprise of the true answer: a confident wrong model gets a huge surprise.', { plain: 'Oru vishayam nadandha evlo kathukurom. Sure-aa nadakkuradhu onnum solli tharaadhu (0 bits). 64-la 1 lucky guess niraiya solli tharum (6 bits).', ml: 'Entropy = average surprise (Topic 12). Classifier-oda cross-entropy / log-loss = correct answer-oda surprise: confident-aa thappa sonna model-ku romba periya surprise.' })}
    <p class="stepinfo" style="margin:10px 0">${L2s('Each step shows one event, its chance p and its surprise. Watch the surprise grow as p gets smaller.', 'Ovvoru step-um oru event, adhoda chance p, surprise kaattum. p chinnadha aaga aaga surprise valarradha paarunga.')}</p>
    <div class="anim" data-anim="surprise"></div>`,
    help: { say: 'If something has chance 1 in N, finding it out is like finding 1 of N items: log₂ N bits. Since 1/N = p, the surprise is log₂(1/p) = −log₂ p.',
      formula: [[R`I(p) = \log_2\frac1p = -\log_2 p`, L2s('surprise of an outcome with chance p (quotient rule: log 1 − log p)', 'p chance outcome-oda surprise (quotient rule: log 1 − log p)')]],
      symbols: [[T('p'), L2s('chance of the outcome = favourable ÷ total', 'outcome-oda chance = favourable ÷ total'), R`\tfrac{1}{64}`], [T(R`I(p)`), L2s('the surprise, in bits', 'surprise, bits-la'), '6']],
      steps: [['Lucky guess of a roll number (1 of 64):', R`I(\tfrac{1}{64}) = \log_2 64 = 6 \text{ bits}`], ['A die shows 6:', R`I(\tfrac16) = \log_2 6 = 2.585 \text{ bits}`], ['A fair coin shows heads:', R`I(\tfrac12) = 1 \text{ bit}`], ['A 90% likely event happens:', R`I(0.9) = -\log_2 0.9 = 0.152 \text{ bits}`], ['A sure event:', R`I(1) = -\log_2 1 = 0`]],
      answer: 'Smaller p → bigger surprise: 6, 2.585, 1, 0.152, 0 bits.',
      tg: { say: 'Oru vishayam N-la 1 chance-na, adha therinjukkuradhu N items-la onna kandupidikkura maadhiri: log₂ N bits. 1/N = p, so surprise = log₂(1/p) = −log₂ p.',
        steps: ['Roll number lucky guess (64-la 1):', 'Dice-la 6:', 'Fair coin heads:', '90% chance event nadandhadhu:', 'Sure event:'],
        answer: 'p chinnadhu → surprise periyadhu: 6, 2.585, 1, 0.152, 0 bits.' } },
    check: { q: 'An event has chance 1/32. Its surprise is…', opts: ['5 bits', '32 bits', '−5 bits'], ans: 0,
      why: 'I = −log₂(1/32) = log₂ 32 = 5 bits. Surprise is never negative.', hint: 'Use I(p) = log₂(1/p).',
      tg: { q: 'Oru event chance 1/32. Adhoda surprise…', why: 'I = −log₂(1/32) = log₂ 32 = 5 bits. Surprise eppovum negative illa.', hint: 'I(p) = log₂(1/p) use pannunga.' } } },

  { k: 'Step 6 of the theory', t: 'Why we take 0 · log 0 = 0', b: `
    <p>Entropy (Topic 12) adds terms ${T(R`-p\log_2 p`)}. If a class never occurs, ${T('p = 0')} and the term is "${T(R`0 \cdot \log_2 0`)}", but ${T(R`\log_2 0`)} does not exist. What should we write?</p>
    <table class="t"><tr><th>p</th><th>log₂ p</th><th>p · log₂ p</th></tr>
      <tr><td>0.1</td><td>−3.322</td><td>−0.3322</td></tr>
      <tr><td>0.01</td><td>−6.644</td><td>−0.0664</td></tr>
      <tr><td>0.001</td><td>−9.966</td><td>−0.00997</td></tr>
      <tr><td>0.000001</td><td>−19.93</td><td>−0.0000199</td></tr>
      <tr><td>→ 0</td><td>→ −∞</td><td><b>→ 0</b></td></tr></table>
    <div class="fbox">${tex(R`\lim_{p \to 0^+} p\log_2 p = 0 \quad\Longrightarrow\quad \text{we define } 0 \cdot \log_2 0 = 0`)}</div>
    <div class="remember"><b>Meaning:</b> an outcome that never happens adds no surprise on average. <b>In code</b> we skip it: <code>if p &gt; 0:</code> (otherwise <code>math.log2(0)</code> crashes).</div>`,
    tb: `
    <p>Entropy (Topic 12) ${T(R`-p\log_2 p`)} terms-a add pannum. Oru class varave illa-na ${T('p = 0')}, term "${T(R`0 \cdot \log_2 0`)}", aana ${T(R`\log_2 0`)} illa. Enna ezhudhanum?</p>
    <table class="t"><tr><th>p</th><th>log₂ p</th><th>p · log₂ p</th></tr>
      <tr><td>0.1</td><td>−3.322</td><td>−0.3322</td></tr>
      <tr><td>0.01</td><td>−6.644</td><td>−0.0664</td></tr>
      <tr><td>0.001</td><td>−9.966</td><td>−0.00997</td></tr>
      <tr><td>0.000001</td><td>−19.93</td><td>−0.0000199</td></tr>
      <tr><td>→ 0</td><td>→ −∞</td><td><b>→ 0</b></td></tr></table>
    <div class="fbox">${tex(R`\lim_{p \to 0^+} p\log_2 p = 0 \quad\Longrightarrow\quad \text{we define } 0 \cdot \log_2 0 = 0`)}</div>
    <div class="remember"><b>Artham:</b> nadakkave nadakkaadha outcome average-la surprise edhuvum add pannaadhu. <b>Code-la</b> adha skip pannrom: <code>if p &gt; 0:</code> (illaatti <code>math.log2(0)</code> crash aagum).</div>`,
    derive: { title: 'Find the limit of p · ln p with L\'Hôpital\'s rule', steps: [
      ['The product has the form 0 × (−∞), which has no value yet. Rewrite it as a fraction:', R`p\ln p = \frac{\ln p}{1/p} \quad \left(\text{form } \tfrac{-\infty}{\infty}\right)`],
      ['L\'Hôpital\'s rule: differentiate top and bottom separately:', R`\frac{d}{dp}\ln p = \frac1p,\qquad \frac{d}{dp}\frac1p = -\frac{1}{p^2}`],
      ['Simplify the new fraction:', R`\frac{1/p}{-1/p^2} = -p`],
      ['Let p go to 0:', R`\lim_{p\to0^+} p\ln p = \lim_{p\to0^+}(-p) = 0`],
      ['log₂ is ln divided by the constant ln 2, so the same holds for base 2:', R`p\log_2 p = \frac{p\ln p}{\ln 2} \to \frac{0}{0.6931} = 0`],
    ], tg: { title: 'L\'Hôpital rule vechu p · ln p-oda limit kandupidikkalaam', steps: [
      'Product 0 × (−∞) form-la irukku, innum value illa. Adha fraction-aa ezhudhunga:',
      'L\'Hôpital rule: mela, keezha thani thaniyaa differentiate pannunga:',
      'Pudhu fraction-a simplify pannunga:',
      'p-ya 0-ku kondu ponga:',
      'log₂ = ln ÷ constant ln 2, so base 2-kkum adhe:'] } },
    help: { say: 'p goes to 0 faster than log p goes to −∞, so the product p·log p goes to 0. That limit is why entropy formulas use 0·log 0 = 0.',
      words: [['Limit', L2s('the value a formula approaches as the input approaches a point', 'input oru point-a nerungum bodhu formula nerungura value')], ['L\'Hôpital\'s rule', L2s('for a 0/0 or ∞/∞ limit, differentiate the top and the bottom and try again', '0/0 illa ∞/∞ limit-ku mela, keezha differentiate panni thirumba try pannunga')]],
      steps: [['p = 0.1:', R`0.1 \times (-3.322) = -0.3322`], ['p = 0.01:', R`0.01 \times (-6.644) = -0.0664`], ['p = 0.001:', R`0.001 \times (-9.966) = -0.00997`], ['The limit (L\'Hôpital):', R`\lim_{p\to0^+} p\log_2 p = 0`], ['So in the entropy sum:', R`0 \cdot \log_2 0 := 0`]],
      answer: 'p·log₂ p → 0 as p → 0, so we take 0·log₂ 0 = 0 and skip p = 0 in code.',
      tg: { say: 'log p −∞-ku pogura vegatha vida p 0-ku vegama pogum, so p·log p product 0-ku pogum. Adhanaala dhaan entropy formulas-la 0·log 0 = 0.',
        steps: ['p = 0.1:', 'p = 0.01:', 'p = 0.001:', 'Limit (L\'Hôpital):', 'So entropy sum-la:'],
        answer: 'p → 0 aagum bodhu p·log₂ p → 0, so 0·log₂ 0 = 0, code-la p = 0-a skip.' } },
    check: { q: 'In an entropy sum, a class has p = 0. Its term −p·log₂ p is taken as…', opts: ['−∞', '0', ['an error', 'oru error']], ans: 1,
      why: 'lim p·log₂ p = 0 as p → 0, so the term is 0. In code we skip p = 0 to avoid the domain error.', hint: 'Look at the last column of the table as p shrinks.',
      tg: { q: 'Entropy sum-la oru class p = 0. Adhoda term −p·log₂ p…', why: 'p → 0 aagum bodhu p·log₂ p → 0, so term 0. Code-la domain error varaama p = 0-a skip pannrom.', hint: 'p chinnadha aaga aaga table-la kadaisi column paarunga.' } } },

  { k: 'Preview', t: 'Entropy = average surprise (a 2-minute preview of Topic 12)', b: `
    <p class="big">If outcomes have chances ${T(R`p_1, p_2, \ldots`)}, each one brings surprise ${T(R`-\log_2 p_i`)}. Weight each surprise by how often it happens and add:</p>
    <div class="fbox">${tex(R`H = \sum_i p_i\,(-\log_2 p_i) = -\sum_i p_i \log_2 p_i \quad \text{bits}`)}</div>
    <table class="t"><tr><th>Situation</th><th>Chances</th><th>Average surprise H</th></tr>
      <tr><td>fair coin</td><td>½, ½</td><td>½(1) + ½(1) = <b>1 bit</b></td></tr>
      <tr><td>bag: 3 green, 1 red</td><td>¾, ¼</td><td>0.75(0.415) + 0.25(2) = <b>0.811</b></td></tr>
      <tr><td>64 equally likely roll numbers</td><td>1/64 each</td><td>64 × (1/64)(6) = <b>6 bits</b> = log₂ 64</td></tr>
      <tr><td>sure thing</td><td>1</td><td><b>0</b></td></tr></table>
    <div class="remember">That is all we need here. <b>Topic 12</b> derives entropy properly and uses it to choose the questions of a decision tree.</div>`,
    tb: `
    <p class="big">Outcomes-ku chances ${T(R`p_1, p_2, \ldots`)} irundha, ovvonnum ${T(R`-\log_2 p_i`)} surprise kondu varum. Ovvoru surprise-ayum adhu evlo thadava nadakkum nu weight panni add pannunga:</p>
    <div class="fbox">${tex(R`H = \sum_i p_i\,(-\log_2 p_i) = -\sum_i p_i \log_2 p_i \quad \text{bits}`)}</div>
    <table class="t"><tr><th>Situation</th><th>Chances</th><th>Average surprise H</th></tr>
      <tr><td>fair coin</td><td>½, ½</td><td>½(1) + ½(1) = <b>1 bit</b></td></tr>
      <tr><td>bag: 3 green, 1 red</td><td>¾, ¼</td><td>0.75(0.415) + 0.25(2) = <b>0.811</b></td></tr>
      <tr><td>64 equal chance roll numbers</td><td>ovvonnum 1/64</td><td>64 × (1/64)(6) = <b>6 bits</b> = log₂ 64</td></tr>
      <tr><td>sure thing</td><td>1</td><td><b>0</b></td></tr></table>
    <div class="remember">Inga idhu podhum. <b>Topic 12</b> entropy-a sariyaa derive panni, decision tree questions choose panna use pannum.</div>`,
    help: { say: 'Entropy is just the average of the surprises, each weighted by its chance. When all N outcomes are equally likely, the average surprise is log₂ N, the same number as the yes/no questions.',
      formula: [[R`H = -\sum_i p_i \log_2 p_i`, L2s('average surprise (entropy)', 'average surprise (entropy)')]],
      steps: [['Bag 3 green, 1 red: surprises.', R`I(\tfrac34) = 0.415,\quad I(\tfrac14) = 2`], ['Weight by chance:', R`0.75 \times 0.415 = 0.311,\quad 0.25 \times 2 = 0.5`], ['Add:', R`H = 0.311 + 0.5 = 0.811 \text{ bits}`], ['64 equal outcomes:', R`H = 64 \times \tfrac{1}{64} \times 6 = 6 = \log_2 64`]],
      answer: 'H(¾, ¼) = 0.811 bits; 64 equal outcomes give 6 bits.',
      tg: { say: 'Entropy = surprises-oda average, ovvonnum adhoda chance-aal weight. N outcomes-um equal chance-na average surprise log₂ N — yes/no questions-oda adhe number.',
        steps: ['Bag 3 green, 1 red: surprises.', 'Chance-aal weight:', 'Add:', '64 equal outcomes:'],
        answer: 'H(¾, ¼) = 0.811 bits; 64 equal outcomes-ku 6 bits.' } } },

  { k: 'Real life', t: 'Log scales: earthquakes, sound and pH', b: `
    <p>When numbers range from tiny to huge, we use the log₁₀ of the number. Each +1 on the scale means <b>× 10</b>.</p>
    <table class="t"><tr><th>Scale</th><th>Formula</th><th>Example</th></tr>
      <tr><td>🌍 <b>Earthquake magnitude</b></td><td>${T(R`M = \log_{10}\frac{A}{A_0}`)} (A = shaking amplitude)</td><td>M 7 vs M 5: amplitude ${T(R`10^{7-5} = 100`)} times; energy ≈ ${T(R`10^{1.5 \times 2} = 1000`)} times</td></tr>
      <tr><td>🔊 <b>Sound level (decibel)</b></td><td>${T(R`L = 10\log_{10}\frac{I}{I_0}\ \text{dB}`)}</td><td>1000 × the intensity: ${T(R`10\log_{10}1000 = 30`)} dB louder. Doubling: ${T(R`10\log_{10}2 = 3.01`)} dB</td></tr>
      <tr><td>🧪 <b>pH</b></td><td>${T(R`\text{pH} = -\log_{10}[\text{H}^+]`)}</td><td>[H⁺] = 10⁻⁷ → pH 7 (water); 10⁻³ → pH 3 (lemon juice range)</td></tr></table>
    <div class="remember"><b>Why logs?</b> They turn "× 10" into "+ 1", so a scale from 1 to 1 000 000 000 fits into 0 to 9. In ML, log scales are used for learning rates (0.1, 0.01, 0.001) and for skewed data like income or prices.</div>`,
    tb: `
    <p>Numbers romba chinnadhula irundhu romba periyadhu varaikkum irundha, adhoda log₁₀ use pannrom. Scale-la ovvoru +1-um <b>× 10</b>.</p>
    <table class="t"><tr><th>Scale</th><th>Formula</th><th>Udhaaranam</th></tr>
      <tr><td>🌍 <b>Earthquake magnitude</b></td><td>${T(R`M = \log_{10}\frac{A}{A_0}`)} (A = kulukkal amplitude)</td><td>M 7 vs M 5: amplitude ${T(R`10^{7-5} = 100`)} madangu; energy ≈ ${T(R`10^{1.5 \times 2} = 1000`)} madangu</td></tr>
      <tr><td>🔊 <b>Sound level (decibel)</b></td><td>${T(R`L = 10\log_{10}\frac{I}{I_0}\ \text{dB}`)}</td><td>1000 × intensity: ${T(R`10\log_{10}1000 = 30`)} dB adhigam. Double: ${T(R`10\log_{10}2 = 3.01`)} dB</td></tr>
      <tr><td>🧪 <b>pH</b></td><td>${T(R`\text{pH} = -\log_{10}[\text{H}^+]`)}</td><td>[H⁺] = 10⁻⁷ → pH 7 (thanni); 10⁻³ → pH 3 (elumichai juice range)</td></tr></table>
    <div class="remember"><b>Yen logs?</b> "× 10"-a "+ 1"-aa maathum, so 1 to 1 000 000 000 scale 0 to 9-kulla adangidum. ML-la learning rates (0.1, 0.01, 0.001), income / price maadhiri skewed data-ku log scale use pannuvaanga.</div>`,
    help: { say: 'A log scale counts powers of 10. A difference of d on the scale means a ratio of 10^d in the real quantity.',
      formula: [[R`\frac{A_1}{A_2} = 10^{M_1 - M_2}`, L2s('ratio of shaking from a difference in magnitude', 'magnitude difference-la irundhu kulukkal ratio')], [R`L = 10\log_{10}\frac{I}{I_0}`, L2s('decibels from an intensity ratio', 'intensity ratio-la irundhu decibels')]],
      steps: [['Earthquake M 7 vs M 5 (quotient rule):', R`\log_{10}\frac{A_1}{A_2} = 7 - 5 = 2 \Rightarrow \frac{A_1}{A_2} = 10^2 = 100`], ['Energy grows as 10^(1.5 M):', R`10^{1.5 \times 2} = 10^3 = 1000`], ['Sound 1000 times stronger:', R`10\log_{10}1000 = 10 \times 3 = 30 \text{ dB}`], ['Sound twice as strong:', R`10\log_{10}2 = 10 \times 0.3010 = 3.01 \text{ dB}`], ['pH of [H⁺] = 10⁻³:', R`-\log_{10}10^{-3} = 3`]],
      answer: 'M 7 shakes 100 × more than M 5 (≈ 1000 × the energy); 1000 × intensity = +30 dB; doubling = +3 dB.',
      tg: { say: 'Log scale powers of 10-a ennum. Scale-la d difference na real quantity-la 10^d ratio.',
        steps: ['Earthquake M 7 vs M 5 (quotient rule):', 'Energy 10^(1.5 M) maadhiri valarum:', 'Sound 1000 madangu strong:', 'Sound rendu madangu strong:', '[H⁺] = 10⁻³-oda pH:'],
        answer: 'M 7, M 5-a vida 100 × kulukkum (≈ 1000 × energy); 1000 × intensity = +30 dB; double = +3 dB.' } },
    check: { q: 'Sound A is 60 dB and sound B is 40 dB. A is how many times more intense?', opts: ['20', '1.5', '100'], ans: 2,
      why: 'Difference 20 dB = 10 log₁₀(ratio), so log₁₀(ratio) = 2 and the ratio = 10² = 100.', hint: 'Divide the dB difference by 10, then raise 10 to that power.',
      tg: { q: 'Sound A 60 dB, sound B 40 dB. A evlo madangu adhiga intensity?', why: 'Difference 20 dB = 10 log₁₀(ratio), so log₁₀(ratio) = 2, ratio = 10² = 100.', hint: 'dB difference-a 10-aal divide panni, 10-a andha power-ku raise pannunga.' } } },

  { k: 'Watch out', t: 'Common mistakes with logs', b: `
    <table class="t"><tr><th>Mistake</th><th>Why it is wrong</th><th>Correct</th></tr>
      <tr><td>${T(R`\log(x + y) = \log x + \log y`)}</td><td>the product rule is for <b>×</b>, not +</td><td>${T(R`\log(xy) = \log x + \log y`)}; ${T(R`\log_2(4+4) = 3 \ne 2 + 2`)}</td></tr>
      <tr><td>${T(R`\frac{\log x}{\log y} = \log\frac{x}{y}`)}</td><td>a quotient of logs is a <b>change of base</b></td><td>${T(R`\frac{\log 8}{\log 2} = \log_2 8 = 3`)}, but ${T(R`\log\frac82 = \log 4`)}</td></tr>
      <tr><td><code>math.log(x)</code> for bits</td><td>that is ln (nats)</td><td><code>math.log2(x)</code></td></tr>
      <tr><td><code>int(math.log2(100))</code> questions</td><td><code>int</code> rounds <b>down</b> to 6</td><td><code>math.ceil(...)</code> = 7</td></tr>
      <tr><td><code>2^10</code> in Python</td><td><code>^</code> is XOR: 2^10 = 8</td><td><code>2 ** 10</code> = 1024</td></tr>
      <tr><td>surprise = <code>math.log2(p)</code></td><td>log of a probability is negative</td><td><code>-math.log2(p)</code></td></tr>
      <tr><td><code>math.log2(0)</code> inside entropy</td><td>ValueError (math domain error)</td><td>skip p = 0 (0·log 0 = 0)</td></tr>
      <tr><td><code>int(math.log(1000, 10))</code></td><td>floating point gives 2.9999999999999996 → 2</td><td><code>math.log10(1000)</code> or <code>round(…)</code></td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Thappu</th><th>Yen thappu</th><th>Sari</th></tr>
      <tr><td>${T(R`\log(x + y) = \log x + \log y`)}</td><td>product rule <b>×</b>-ku, +-ku illa</td><td>${T(R`\log(xy) = \log x + \log y`)}; ${T(R`\log_2(4+4) = 3 \ne 2 + 2`)}</td></tr>
      <tr><td>${T(R`\frac{\log x}{\log y} = \log\frac{x}{y}`)}</td><td>logs-oda quotient = <b>change of base</b></td><td>${T(R`\frac{\log 8}{\log 2} = \log_2 8 = 3`)}, aana ${T(R`\log\frac82 = \log 4`)}</td></tr>
      <tr><td>bits-ku <code>math.log(x)</code></td><td>adhu ln (nats)</td><td><code>math.log2(x)</code></td></tr>
      <tr><td>questions-ku <code>int(math.log2(100))</code></td><td><code>int</code> <b>keezha</b> 6-ku round pannum</td><td><code>math.ceil(...)</code> = 7</td></tr>
      <tr><td>Python-la <code>2^10</code></td><td><code>^</code> = XOR: 2^10 = 8</td><td><code>2 ** 10</code> = 1024</td></tr>
      <tr><td>surprise = <code>math.log2(p)</code></td><td>probability-oda log negative</td><td><code>-math.log2(p)</code></td></tr>
      <tr><td>entropy-kulla <code>math.log2(0)</code></td><td>ValueError (math domain error)</td><td>p = 0-a skip (0·log 0 = 0)</td></tr>
      <tr><td><code>int(math.log(1000, 10))</code></td><td>floating point 2.9999999999999996 → 2</td><td><code>math.log10(1000)</code> illa <code>round(…)</code></td></tr></table>`,
    help: { say: 'Most log mistakes come from using a rule for the wrong operation, the wrong base in Python, or rounding the wrong way.',
      steps: [['log of a sum is not a sum of logs:', R`\log_2(4 + 4) = \log_2 8 = 3,\quad \log_2 4 + \log_2 4 = 4`], ['Quotient of logs = change of base:', R`\frac{\log_{10} 8}{\log_{10} 2} = \frac{0.9031}{0.3010} = 3`], ['Round up for questions:', R`\lceil \log_2 100 \rceil = \lceil 6.644 \rceil = 7`], ['Floating point:', R`\texttt{math.log(1000, 10)} = 2.9999999999999996`]],
      answer: 'Use the rules only for ×, ÷ and powers; math.log2 for bits; math.ceil for questions; skip p = 0.',
      tg: { say: 'Perumbaalum log thappugal: thappaana operation-ku rule, Python-la thappaana base, illa thappaana pakkam round.',
        steps: ['Sum-oda log, logs-oda sum illa:', 'Logs-oda quotient = change of base:', 'Questions-ku mela round:', 'Floating point:'],
        answer: 'Rules ×, ÷, powers-ku mattum; bits-ku math.log2; questions-ku math.ceil; p = 0 skip.' } } },

  BRIDGE_SLIDE,

  { k: 'In Python (1)', t: 'Trace the code: surprise() and questions()', b: `
    <p>${L2s('Two small functions do most of this topic. Watch every line run: where each value comes from, and what the line means in maths.', 'Rendu chinna functions indha topic-oda perumbaalum vela-ya pannum. Ovvoru line-um run aagradha paarunga: ovvoru value-um enga irundhu varudhu, line maths-la enna.')}</p>
    <div class="anim" data-anim="codetrace"></div>
    <pre class="cb">${esc(PY_CORE)}

print(questions(64))     # 6
print(questions(100))    # 7
print(surprise(1/8))     # 3.0</pre>`,
    help: { say: 'questions(n) rounds log₂ n up; surprise(p) puts a minus sign in front of log₂ p.',
      steps: [['questions(64):', R`\lceil \log_2 64 \rceil = \lceil 6.0 \rceil = 6`], ['questions(100):', R`\lceil \log_2 100 \rceil = \lceil 6.6439 \rceil = 7`], ['surprise(1/8):', R`-\log_2 0.125 = -(-3.0) = 3.0`]],
      answer: 'Printed: 6, 7, 3.0.',
      tg: { say: 'questions(n) log₂ n-a mela round pannum; surprise(p) log₂ p-ku munnaadi minus podum.',
        steps: ['questions(64):', 'questions(100):', 'surprise(1/8):'],
        answer: 'Print aagradhu: 6, 7, 3.0.' } } },

  { k: 'In Python (2)', t: 'NumPy arrays, the domain error and floating-point rounding', b: `
    <pre class="cb">import math, numpy as np
print(math.log2(8), math.log10(1000), math.log(math.e))   # 3.0 3.0 1.0
print(math.log(81, 3))                                   # 4.0
print(math.log(1000, 10))                                # 2.9999999999999996
print(np.log2(np.array([1, 2, 8, 0.5])))                 # [ 0.  1.  3. -1.]
math.log2(0)        # ValueError (math domain error; Python 3.13+ says "expected a positive input")
np.log2(0.0)        # -inf  (NumPy gives a warning, not an error)
np.log2(-1.0)       # nan   (not a number)</pre>
    <table class="t"><tr><th>Situation</th><th>math</th><th>numpy</th></tr>
      <tr><td>x &gt; 0</td><td>a float</td><td>an array of floats</td></tr>
      <tr><td>x = 0</td><td><b style="color:var(--red)">ValueError</b></td><td><code>-inf</code> + warning</td></tr>
      <tr><td>x &lt; 0</td><td><b style="color:var(--red)">ValueError</b></td><td><code>nan</code> + warning</td></tr></table>
    <div class="remember"><b>Floating point:</b> computers store numbers in base 2, so ${T(R`\log_{10} 1000`)} computed as ln 1000 / ln 10 can come out as 2.9999999999999996. Never test <code>== 3</code> on a log; use <code>round(x, 6)</code> or <code>math.isclose</code>, and prefer <code>math.log2</code> / <code>math.log10</code> (they are exact on exact powers).</div>`,
    tb: `
    <pre class="cb">import math, numpy as np
print(math.log2(8), math.log10(1000), math.log(math.e))   # 3.0 3.0 1.0
print(math.log(81, 3))                                   # 4.0
print(math.log(1000, 10))                                # 2.9999999999999996
print(np.log2(np.array([1, 2, 8, 0.5])))                 # [ 0.  1.  3. -1.]
math.log2(0)        # ValueError (math domain error; Python 3.13+ says "expected a positive input")
np.log2(0.0)        # -inf  (NumPy warning kudukkum, error illa)
np.log2(-1.0)       # nan   (not a number)</pre>
    <table class="t"><tr><th>Situation</th><th>math</th><th>numpy</th></tr>
      <tr><td>x &gt; 0</td><td>oru float</td><td>floats array</td></tr>
      <tr><td>x = 0</td><td><b style="color:var(--red)">ValueError</b></td><td><code>-inf</code> + warning</td></tr>
      <tr><td>x &lt; 0</td><td><b style="color:var(--red)">ValueError</b></td><td><code>nan</code> + warning</td></tr></table>
    <div class="remember"><b>Floating point:</b> computer numbers-a base 2-la store pannum, so ln 1000 / ln 10-aa kandupidikkura ${T(R`\log_{10} 1000`)} 2.9999999999999996 nu varalaam. Log mela <code>== 3</code> test pannaadheenga; <code>round(x, 6)</code> illa <code>math.isclose</code> use pannunga, <code>math.log2</code> / <code>math.log10</code>-a prefer pannunga (exact powers-la exact-aa irukkum).</div>`,
    help: { say: 'math works on one number and raises an error outside the domain. NumPy works on whole arrays and returns −inf or nan with a warning. Logs of non-powers are rounded floats.',
      words: [['nan', L2s('"not a number": the result of an impossible float operation', '"not a number": mudiyaadha float operation-oda result')], ['inf', L2s('infinity as a float; -inf is minus infinity', 'float-aa infinity; -inf = minus infinity')], ['Floating point', L2s('the way computers store decimals in base 2, with about 16 correct digits', 'computer decimals-a base 2-la store panra vazhi, around 16 correct digits')]],
      steps: [['Exact power with the right function:', R`\texttt{math.log10(1000)} = 3.0`], ['Through change of base:', R`\frac{\ln 1000}{\ln 10} = 2.9999999999999996`], ['int() cuts it down:', R`\texttt{int}(2.9999999999999996) = 2`], ['round() fixes it:', R`\texttt{round}(2.9999999999999996, 6) = 3.0`]],
      answer: 'Use math.log2 / math.log10 for bases 2 and 10, compare floats with round or math.isclose, and handle x ≤ 0 before calling math.log.',
      tg: { say: 'math oru number-la work pannum, domain-ku veliya error kudukkum. NumPy mottha array-la work panni −inf illa nan-um warning-um kudukkum. Power illaadha numbers-oda logs round aana floats.',
        steps: ['Sariyaana function-oda exact power:', 'Change of base vazhiya:', 'int() keezha cut pannum:', 'round() sari pannum:'],
        answer: 'Base 2, 10-ku math.log2 / math.log10; floats-a round illa math.isclose vechu compare; math.log-ku munnaadi x ≤ 0 handle pannunga.' } },
    check: { q: 'What does <code>int(math.log(243, 3))</code> print? (243 = 3⁵)', opts: ['5', '4', ['an error', 'oru error']], ans: 1,
      why: 'math.log(243, 3) = 4.999999999999999 because of floating point, and int() cuts it down to 4. Use round().', hint: 'Change of base is computed with floats, and int() never rounds up.',
      tg: { q: '<code>int(math.log(243, 3))</code> enna print pannum? (243 = 3⁵)', why: 'Floating point-aal math.log(243, 3) = 4.999999999999999, int() adha 4-ku cut pannum. round() use pannunga.', hint: 'Change of base floats-la kandupidikkapadudhu, int() eppovum mela round pannaadhu.' } } },
];

/* ---------- 3 · Maths lab ---------- */
const MATHLAB = [
  { t: 'The log₂ curve: domain, sign and slow growth', tag: 'Steps 2–4',
    intro: { word: 'The graph of log₂ x', plain: 'For every positive x, log₂ x tells how many times you double 1 to reach x. Below 1 the answer is negative; at 0 there is no answer.',
      maths: `${T(R`y = \log_2 x \iff 2^y = x`)}. Domain ${T(R`x > 0`)}, ${T(R`\log_2 1 = 0`)}, ${T(R`\log_2(2x) = 1 + \log_2 x`)}, ${T(R`\log_2 x \to -\infty`)} as ${T(R`x \to 0^+`)}.`,
      ml: 'Probabilities live between 0 and 1, the <b>negative</b> part of this curve. That is why ML formulas put a minus sign in front: −log₂ p.',
      eg: 'x = 8 → 3; x = 0.5 → −1; x = 1024 → only 10.',
      tg: { plain: 'Ovvoru positive x-kkum, 1-a evlo thadava double panna x varum nu log₂ x sollum. 1-ku keezha answer negative; 0-la answer-e illa.',
        maths: `${T(R`y = \log_2 x \iff 2^y = x`)}. Domain x &gt; 0, log₂ 1 = 0, log₂(2x) = 1 + log₂ x, x → 0 aagum bodhu log₂ x → −∞.`,
        ml: 'Probabilities 0-kkum 1-kkum naduvula — indha curve-oda <b>negative</b> part. Adhanaala dhaan ML formulas munnaadi minus podum: −log₂ p.',
        eg: 'x = 8 → 3; x = 0.5 → −1; x = 1024 → 10 dhaan.' } },
    say: 'Move the slider <b>x</b>. Watch the point, the coloured <b>zone</b> it is in, the verdict and the table row that lights up. Then press <b>Start the tour</b> to see the log rules on the graph.',
    say_tg: 'Slider <b>x</b>-a nagatthunga. Point, adhu irukura colour <b>zone</b>, verdict, table-la light aagura row — ellathayum paarunga. Appuram <b>Start the tour</b> press panni log rules-a graph-la paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('x ≥ 1: log ≥ 0, safe', 'x ≥ 1: log ≥ 0, safe')}</span><span class="z-mid">⚠ ${L2('0 < x < 1: negative, careful', '0 < x < 1: negative, care-aa')}</span><span class="z-bad">❌ ${L2('x ≤ 0: undefined, not safe', 'x ≤ 0: undefined, safe illa')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when x changes (impact table)', 'x maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const f = x => x > 0 ? Math.log2(x) : NaN;
      const BANDS = [{ x1: -2, x2: 0, color: '#c9403a', label: '❌ undefined' }, { x1: 0, x2: 1, color: '#d97706', label: '⚠' }, { x1: 1, x2: 16, color: '#0f766e', label: '✅ log ≥ 0' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-2, 16], y: [-5, 5], xlabel: 'x', ylabel: 'log₂ x', fns: [{ f, color: '#2e44b8', width: 3.5 }], bands: BANDS });
      const verdict = x => x <= 0 ? `<div class="zverdict z-bad">${L2('❌ <b>Not safe:</b> x ≤ 0 is outside the domain. No power of 2 is 0 or negative. Python: <code>math.log2(0)</code> → ValueError.', '❌ <b>Safe illa:</b> x ≤ 0 domain-ku veliya. 2-oda endha power-um 0 illa negative illa. Python: <code>math.log2(0)</code> → ValueError.')}</div>`
        : x < 1 ? `<div class="zverdict z-mid">${L2('⚠ <b>Careful:</b> 0 &lt; x &lt; 1 gives a <b>negative</b> log, and it falls fast towards −∞ near 0. Probabilities live here: use −log₂ p.', '⚠ <b>Care-aa:</b> 0 &lt; x &lt; 1 na log <b>negative</b>, 0 kitta −∞-ku vegama vizhum. Probabilities inga dhaan: −log₂ p use pannunga.')}</div>`
        : `<div class="zverdict z-ok">${L2('✅ <b>Safe:</b> x ≥ 1 gives log₂ x ≥ 0. Every doubling of x adds exactly 1.', '✅ <b>Safe:</b> x ≥ 1 na log₂ x ≥ 0. x-a ovvoru thadava double pannaalum sariyaa 1 add aagum.')}</div>`;
      const ROWS = [[0, 'no power of 2 is 0', '2-oda endha power-um 0 illa'], [0.125, '2⁻³: a fraction', '2⁻³: oru fraction'], [0.5, '2⁻¹: half', '2⁻¹: paadhi'], [1, '2⁰: always 0', '2⁰: eppovum 0'], [2, 'the base: always 1', 'base: eppovum 1'], [8, '2³', '2³'], [16, '2⁴', '2⁴'], [1024, '2¹⁰: slow growth', '2¹⁰: mella valarchi']];
      let x = 8;
      const go = () => {
        const y = f(x);
        pl.draw({ points: x > 0 ? [{ x, y, label: `log₂ ${MK.nice(x)} = ${f3(y)}` }].concat(2 * x <= 16 ? [{ x: 2 * x, y: y + 1, color: '#6d4bc2', label: '2x: +1' }] : []) : [], vlines: x <= 0 ? [{ x: 0, color: '#c9403a', label: 'x = 0' }] : [] });
        el.querySelector('.zv').innerHTML = verdict(x);
        el.querySelector('.mlwork').innerHTML = x <= 0 ? `<div class="mlbig">${L2('undefined', 'undefined')}</div>${tex(`2^y = ${MK.nice(x)} \\text{ has no solution}`)}`
          : `<div class="mlbig">log₂ ${MK.nice(x)} = ${f4(nz(y))}</div>${tex(`\\log_2 ${MK.nice(x)} = \\frac{\\ln ${MK.nice(x)}}{\\ln 2} = \\frac{${f4(nz(Math.log(x)))}}{0.6931} = ${f4(nz(y))}`)}${tex(`\\text{check: } 2^{${f4(nz(y))}} = ${MK.nice(Math.pow(2, y))}`)}<p class="stepinfo">${L2('Doubling rule:', 'Double rule:')}</p>${tex(`\\log_2(2 \\times ${MK.nice(x)}) = 1 + ${f4(nz(y))} = ${f4(y + 1)}`)}`;
        const near = ROWS.reduce((b, r) => Math.abs(r[0] - x) < Math.abs(b[0] - x) ? r : b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>x</th><th>log₂ x</th><th>${L2('meaning', 'artham')}</th><th>zone</th></tr>${ROWS.map(r => `<tr class="${r === near ? 'cur' : ''}"><td>${r[0]}</td><td>${r[0] > 0 ? f3(nz(Math.log2(r[0]))) : 'undefined'}</td><td>${L2(r[1], r[2])}</td><td>${r[0] <= 0 ? '❌' : r[0] < 1 ? '⚠' : '✅'}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'x', min: 0, max: 16, step: 0.005, value: x, onInput: v => { x = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · log 1 = 0.</b> 2⁰ = 1, so the curve crosses the x-axis at x = 1, in every base.', '<b>1 · log 1 = 0.</b> 2⁰ = 1, so curve x = 1-la x-axis-a cross pannum, ella base-layum.'), tex: R`\log_2 1 = 0`,
          draw: { points: [{ x: 1, y: 0, label: '(1, 0)' }], vlines: [] } },
        { t: L2('<b>2 · Doubling adds 1 (product rule).</b> 1 → 2 → 4 → 8 → 16 gives 0, 1, 2, 3, 4: equal steps up need bigger and bigger steps right.', '<b>2 · Double panna +1 (product rule).</b> 1 → 2 → 4 → 8 → 16 → 0, 1, 2, 3, 4: mela equal steps-ku right-la periya periya steps venum.'), tex: R`\log_2(2x) = \log_2 2 + \log_2 x = 1 + \log_2 x`,
          draw: { points: [1, 2, 4, 8, 16].map(v => ({ x: v, y: Math.log2(v), label: String(Math.log2(v)) })), segs: [[1, 2], [2, 4], [4, 8], [8, 16]].map(([a, b]) => ({ x1: a, y1: Math.log2(a), x2: b, y2: Math.log2(a), color: '#6d4bc2', width: 2.5 })), vlines: [] } },
        { t: L2('<b>3 · Fractions give negatives.</b> ½, ¼, ⅛ are 2⁻¹, 2⁻², 2⁻³ (orange zone).', '<b>3 · Fractions → negative.</b> ½, ¼, ⅛ = 2⁻¹, 2⁻², 2⁻³ (orange zone).'), tex: R`\log_2 \tfrac12 = -1,\ \log_2 \tfrac14 = -2,\ \log_2 \tfrac18 = -3`,
          draw: { points: [{ x: 0.5, y: -1, label: '½ → −1' }, { x: 0.25, y: -2, label: '¼ → −2' }, { x: 0.125, y: -3, label: '⅛ → −3' }], segs: [], vlines: [] } },
        { t: L2('<b>4 · Near 0 the curve falls to −∞.</b> Every halving of x goes down one more step, forever, so x = 0 is never reached: log 0 is undefined (red zone).', '<b>4 · 0 kitta curve −∞-ku vizhum.</b> x-a ovvoru thadava paadhi aakkumbodhum innum oru step keezha, mudive illa, so x = 0 reach aagave aagaadhu: log 0 undefined (red zone).'), tex: R`\lim_{x \to 0^+}\log_2 x = -\infty`,
          draw: { points: [{ x: 1 / 16, y: -4, label: '1/16 → −4' }, { x: 1 / 32, y: -5, label: '1/32 → −5' }], vlines: [{ x: 0, color: '#c9403a', label: 'never reached' }] } },
        { t: L2('<b>5 · The mirror of 2ˣ.</b> log₂ x undoes 2ˣ, so its graph is the mirror image in the line y = x: (3, 8) on 2ˣ becomes (8, 3) on log₂ x.', '<b>5 · 2ˣ-oda mirror.</b> log₂ x 2ˣ-a undo pannum, so adhoda graph y = x line-la mirror image: 2ˣ-la (3, 8) → log₂ x-la (8, 3).'), tex: R`2^{\log_2 x} = x,\qquad \log_2 2^x = x`,
          draw: { y: [-5, 16], fns: [{ f, color: '#2e44b8', width: 3.5, label: 'log₂ x' }, { f: v => Math.pow(2, v), color: '#d97706', width: 2.5, label: '2ˣ' }, { f: v => v, color: '#98a2b3', width: 1.5, dash: true, label: 'y = x' }], points: [{ x: 3, y: 8, color: '#d97706', label: '(3, 8)' }, { x: 8, y: 3, label: '(8, 3)' }], segs: [], vlines: [] } },
        { t: L2('<b>6 · Slow growth.</b> The power shoots up, so the log crawls: 1024 → 10, a million → 19.93. A search over a million items needs only 20 questions.', '<b>6 · Mella valarchi.</b> Power vegama yerum, so log mella nagarum: 1024 → 10, 10 lakh → 19.93. 10 lakh items-la search-ku 20 questions podhum.'), tex: R`\log_2 1024 = 10,\qquad \log_2 10^6 = 19.93`,
          draw: { points: [{ x: 16, y: 4, label: '16 → 4', left: true }], segs: [], vlines: [] } },
      ], { title: L2('How the log rules look on this graph', 'Log rules indha graph-la epdi theriyudhu'), onEnd: go });
    } },

  { t: 'Three bases side by side', tag: 'Step 1',
    intro: { word: 'log₂, log₁₀ and ln', plain: 'Three rulers for the same idea. They all give 0 at x = 1 and all go up, but at different speeds.',
      maths: `${T(R`\log_2 x = \frac{\ln x}{\ln 2} = 1.4427\,\ln x = 3.3219\,\log_{10} x`)}. The ratio between two bases never changes (change of base).`,
      ml: 'Entropy in bits uses log₂; NumPy and PyTorch losses use ln (nats). Converting is just multiplying by a constant, so the best split or model stays the same.',
      eg: 'x = 100: log₂ = 6.644, log₁₀ = 2, ln = 4.605.',
      tg: { plain: 'Ore idea-ku moonu rulers. Moonum x = 1-la 0, moonum yerum, aana vera vera vegathula.',
        maths: `${T(R`\log_2 x = \frac{\ln x}{\ln 2} = 1.4427\,\ln x = 3.3219\,\log_{10} x`)}. Rendu bases naduvula ratio maaradhu (change of base).`,
        ml: 'Bits-la entropy log₂ use pannum; NumPy, PyTorch losses ln (nats). Maathradhu oru constant-aal multiply mattum, so best split / model maaradhu.',
        eg: 'x = 100: log₂ = 6.644, log₁₀ = 2, ln = 4.605.' } },
    say: 'Move <b>x</b>. The three curves cross at (1, 0). Read the three logs on the right and see that the <b>ratio</b> log₂ x ÷ log₁₀ x is always 3.3219.',
    say_tg: '<b>x</b>-a nagatthunga. Moonu curves (1, 0)-la cross pannum. Right-la moonu logs-ayum padinga; log₂ x ÷ log₁₀ x <b>ratio</b> eppovum 3.3219 nu paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('x ≥ 1: all three ≥ 0', 'x ≥ 1: moonum ≥ 0')}</span><span class="z-mid">⚠ ${L2('0 < x < 1: all three negative', '0 < x < 1: moonum negative')}</span><span class="z-bad">❌ ${L2('x ≤ 0: none defined', 'x ≤ 0: edhuvum illa')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('The same x in three bases (impact table)', 'Ore x, moonu bases (impact table)')}</div><div class="imp"></div>`;
      const pos = g => x => x > 0 ? g(x) : NaN;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-1, 20], y: [-3, 5], xlabel: 'x', ylabel: 'log x', bands: [{ x1: -1, x2: 0, color: '#c9403a', label: '❌' }, { x1: 0, x2: 1, color: '#d97706', label: '⚠' }, { x1: 1, x2: 20, color: '#0f766e', label: '✅' }],
        fns: [{ f: pos(Math.log2), color: '#2e44b8', width: 3, label: 'log₂ x' }, { f: pos(Math.log), color: '#6d4bc2', width: 3, label: 'ln x' }, { f: pos(Math.log10), color: '#0f766e', width: 3, label: 'log₁₀ x' }] });
      const ROWS = [[0.1, 'a tenth', 'pathil onnu'], [1, 'log 1 = 0 in every base', 'ella base-layum log 1 = 0'], [2, 'log₂ 2 = 1', 'log₂ 2 = 1'], [Math.E, 'ln e = 1', 'ln e = 1'], [10, 'log₁₀ 10 = 1', 'log₁₀ 10 = 1'], [100, 'two zeros', 'rendu zeros'], [1000, 'three zeros', 'moonu zeros']];
      let x = 10;
      const go = () => {
        const a = Math.log2(x), b = Math.log10(x), c = Math.log(x);
        pl.draw({ points: x > 0 ? [{ x, y: a, color: '#2e44b8', label: f3(nz(a)) }, { x, y: c, color: '#6d4bc2', label: f3(nz(c)) }, { x, y: b, color: '#0f766e', label: f3(nz(b)) }] : [] });
        el.querySelector('.zv').innerHTML = x <= 0 ? `<div class="zverdict z-bad">${L2('❌ <b>Not safe:</b> no base has a log for x ≤ 0.', '❌ <b>Safe illa:</b> x ≤ 0-ku endha base-layum log illa.')}</div>` : x < 1 ? `<div class="zverdict z-mid">${L2('⚠ <b>Careful:</b> all three logs are negative here.', '⚠ <b>Care-aa:</b> inga moonu logs-um negative.')}</div>` : `<div class="zverdict z-ok">${L2('✅ <b>Safe:</b> all three logs are ≥ 0. log₂ is always the biggest, log₁₀ the smallest.', '✅ <b>Safe:</b> moonu logs-um ≥ 0. log₂ eppovum periyadhu, log₁₀ chinnadhu.')}</div>`;
        el.querySelector('.mlwork').innerHTML = x <= 0 ? '' : `${tex(`\\log_2 ${MK.nice(x)} = ${f4(nz(a))}`)}${tex(`\\ln ${MK.nice(x)} = ${f4(nz(c))}`)}${tex(`\\log_{10} ${MK.nice(x)} = ${f4(nz(b))}`)}`
          + (Math.abs(x - 1) > 1e-9 ? `<p class="stepinfo">${L2('Change of base: the ratios never change', 'Change of base: ratios maaradhu')}</p>${tex(`\\frac{\\log_2 x}{\\log_{10} x} = \\frac{${f4(a)}}{${f4(b)}} = ${f4(a / b)} = \\frac{1}{\\log_{10} 2}`)}${tex(`\\frac{\\log_2 x}{\\ln x} = ${f4(a / c)} = \\frac{1}{\\ln 2}`)}` : `<p class="stepinfo">${L2('At x = 1 all three are 0, so the ratio is 0 ÷ 0: move x to see it.', 'x = 1-la moonum 0, so ratio 0 ÷ 0: x-a nagatthi paarunga.')}</p>`);
        const near = ROWS.reduce((r1, r) => Math.abs(r[0] - x) < Math.abs(r1[0] - x) ? r : r1);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>x</th><th>log₂ x</th><th>ln x</th><th>log₁₀ x</th><th>${L2('meaning', 'artham')}</th></tr>${ROWS.map(r => `<tr class="${r === near ? 'cur' : ''}"><td>${r[0] === Math.E ? 'e' : r[0]}</td><td>${f3(nz(Math.log2(r[0])))}</td><td>${f3(nz(Math.log(r[0])))}</td><td>${f3(nz(Math.log10(r[0])))}</td><td>${L2(r[1], r[2])}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'x', min: 0, max: 20, step: 0.01, value: x, onInput: v => { x = v; go(); } });
      go();
    } },

  { t: 'Yes/no questions to find 1 of N', tag: 'Step 5',
    intro: { word: 'Counting bits with log₂', plain: 'Each yes/no answer can at best cut the possibilities in half. So the number of questions you need is the number of halvings from N to 1.',
      maths: `${T(R`q \text{ questions separate at most } 2^q \text{ items} \;\Rightarrow\; q_{\min} = \lceil \log_2 N \rceil`)}.`,
      ml: 'A balanced decision tree with depth q can have 2^q leaves. Storing one of N labels needs ⌈log₂ N⌉ bits.',
      eg: 'N = 120 students: log₂ 120 = 6.907, so 7 questions.',
      tg: { plain: 'Ovvoru yes/no answer-um best-aa possibilities-a paadhi dhaan aakkum. So venumgira questions = N-la irundhu 1 varaikkum evlo thadava paadhi.',
        maths: `${T(R`q \text{ questions} \to 2^q \text{ items} \;\Rightarrow\; q_{\min} = \lceil \log_2 N \rceil`)}.`,
        ml: 'Depth q balanced decision tree-la 2^q leaves irukkalaam. N labels-la onna store panna ⌈log₂ N⌉ bits.',
        eg: 'N = 120 students: log₂ 120 = 6.907, so 7 questions.' } },
    say: 'Set <b>N</b> (how many items) and <b>q</b> (how many questions you are allowed). The zones show which N your q questions can always handle. The verdict says whether it is safe.',
    say_tg: '<b>N</b> (evlo items), <b>q</b> (evlo questions allow) set pannunga. Unga q questions endha N-a eppovum handle pannum nu zones kaattum. Safe-aa nu verdict sollum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('N ≤ 2^q: always found', 'N ≤ 2^q: eppovum kidaikkum')}</span><span class="z-mid">⚠ ${L2('2^q < N ≤ 2^(q+1): one question short', '2^q < N ≤ 2^(q+1): oru question kammi')}</span><span class="z-bad">❌ ${L2('N > 2^(q+1): not safe', 'N > 2^(q+1): safe illa')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Questions for some N (impact table)', 'Sila N-ku questions (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [1, 1100], y: [0, 12], xlabel: 'N = number of items', ylabel: 'questions', fns: [{ f: n => Math.log2(n), color: '#2e44b8', width: 3, label: 'log₂ N' }, { f: n => qNeed(Math.floor(n)), color: '#d97706', width: 2.5, label: '⌈log₂ N⌉' }] });
      const ROWS = [[2, 'coin', 'coin'], [26, 'letter A–Z', 'A–Z letter'], [64, 'our class', 'namma class'], [100, '1 to 100', '1 to 100'], [120, 'class of 120', '120 per class'], [1000, '1 to 1000', '1 to 1000']];
      let N = 120, q = 6;
      const go = () => {
        const cap = Math.pow(2, q), need = qNeed(N), lg2 = Math.log2(N);
        pl.draw({ bands: [{ x1: 1, x2: Math.min(cap, 1100), color: '#0f766e', label: `✅ ≤ ${cap}` }, { x1: cap, x2: Math.min(2 * cap, 1100), color: '#d97706', label: '⚠' }, { x1: 2 * cap, x2: 1100, color: '#c9403a', label: '❌' }].filter(b => b.x1 < 1100), points: [{ x: N, y: lg2, label: `log₂ ${N} = ${f3(lg2)}` }, { x: N, y: need, color: '#d97706', label: `${need}` }], hlines: [{ y: q, color: '#6d4bc2', label: `q = ${q}` }] });
        el.querySelector('.zv').innerHTML = N <= cap ? `<div class="zverdict z-ok">${L2(`✅ <b>Safe:</b> ${q} questions separate 2^${q} = ${cap} ≥ ${N} items. You always find the answer (you need only ${need}).`, `✅ <b>Safe:</b> ${q} questions 2^${q} = ${cap} ≥ ${N} items-a pirikkum. Eppovum answer kidaikkum (${need} podhum).`)}</div>`
          : N <= 2 * cap ? `<div class="zverdict z-mid">${L2(`⚠ <b>Careful:</b> 2^${q} = ${cap} &lt; ${N}. One question short: you can pin down at most ${cap} of the ${N} items (chance ${f3(cap / N)}). Ask ${need}.`, `⚠ <b>Care-aa:</b> 2^${q} = ${cap} &lt; ${N}. Oru question kammi: ${N}-la maximum ${cap} items dhaan sure-aa kandupidikka mudiyum (chance ${f3(cap / N)}). ${need} kelunga.`)}</div>`
          : `<div class="zverdict z-bad">${L2(`❌ <b>Not safe:</b> ${q} questions cover only ${cap} of ${N} items (chance ${f3(cap / N)}). You need ${need}.`, `❌ <b>Safe illa:</b> ${q} questions ${N}-la ${cap} items dhaan cover pannum (chance ${f3(cap / N)}). ${need} venum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">⌈log₂ ${N}⌉ = ${need}</div>${tex(`\\log_2 ${N} = \\frac{\\ln ${N}}{\\ln 2} = \\frac{${f4(Math.log(N))}}{0.6931} = ${f4(nz(lg2))}`)}${N > 1 ? tex(`2^{${need - 1}} = ${Math.pow(2, need - 1)} < ${N} \\le ${Math.pow(2, need)} = 2^{${need}}`) : tex(`N = 1 \\Rightarrow 0 \\text{ questions}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>N</th><th>log₂ N</th><th>${L2('questions', 'questions')}</th><th>${L2('meaning', 'artham')}</th><th>${L2(`enough with q = ${q}?`, `q = ${q} podhumaa?`)}</th></tr>${ROWS.map(r => `<tr class="${r[0] === N ? 'cur' : ''}"><td>${r[0]}</td><td>${f3(Math.log2(r[0]))}</td><td>${qNeed(r[0])}</td><td>${L2(r[1], r[2])}</td><td>${r[0] <= cap ? '✅' : r[0] <= 2 * cap ? '⚠' : '❌'}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'N (items)', min: 1, max: 1100, step: 1, value: N, fmt: v => String(v), onInput: v => { N = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'q (questions allowed)', min: 1, max: 11, step: 1, value: q, fmt: v => String(v), onInput: v => { q = v; go(); } });
      go();
    } },

  { t: 'Surprise −log₂ p and the term −p·log₂ p', tag: 'Step 6',
    intro: { word: 'Surprise, and why 0·log 0 = 0', plain: 'Surprise is big for rare events. But a rare event also happens rarely, so its share of the average (p × surprise) becomes small, and goes to 0 when p goes to 0.',
      maths: `${T(R`I(p) = -\log_2 p`)} goes to ${T(R`\infty`)} as ${T(R`p \to 0`)}, but ${T(R`-p\log_2 p \to 0`)}. The term is largest at ${T(R`p = 1/e = 0.368`)} (value 0.531).`,
      ml: 'Each class of a tree node contributes one term −p log₂ p to the entropy. A class that is absent (p = 0) contributes 0.',
      eg: 'p = 0.01: surprise 6.644 bits, term only 0.066.',
      tg: { plain: 'Rare events-ku surprise periyadhu. Aana rare event rare-aa dhaan nadakkum, so average-la adhoda pangu (p × surprise) chinnadhu, p → 0 aagum bodhu 0.',
        maths: `${T(R`I(p) = -\log_2 p`)} p → 0 aagum bodhu ∞, aana ${T(R`-p\log_2 p \to 0`)}. Term p = 1/e = 0.368-la maximum (0.531).`,
        ml: 'Tree node-oda ovvoru class-um entropy-la oru −p log₂ p term kudukkum. Illaadha class (p = 0) 0 kudukkum.',
        eg: 'p = 0.01: surprise 6.644 bits, term 0.066 dhaan.' } },
    say: 'Move <b>p</b>. The blue curve is the surprise; the green curve is the entropy term p × surprise. Watch the green curve go to 0 at the left even though the blue one shoots up. Then take the tour.',
    say_tg: '<b>p</b>-a nagatthunga. Blue curve = surprise; green curve = entropy term p × surprise. Left-la blue mela shoot aanaalum green 0-ku pogradha paarunga. Appuram tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('p ≥ 0.5: expected, under 1 bit', 'p ≥ 0.5: expected, 1 bit-ku kammi')}</span><span class="z-mid">⚠ ${L2('0.05 ≤ p < 0.5: unusual', '0.05 ≤ p < 0.5: unusual')}</span><span class="z-bad">❌ ${L2('p < 0.05: rare, huge surprise', 'p < 0.05: rare, romba periya surprise')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when p changes (impact table)', 'p maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [0, 5], xlabel: 'p = chance of the outcome', ylabel: 'bits', bands: [{ x1: 0, x2: 0.05, color: '#c9403a', label: '❌' }, { x1: 0.05, x2: 0.5, color: '#d97706', label: '⚠' }, { x1: 0.5, x2: 1, color: '#0f766e', label: '✅' }],
        fns: [{ f: p => p > 0 ? -Math.log2(p) : NaN, color: '#2e44b8', width: 3, label: '−log₂ p' }, { f: plogp, color: '#0f766e', width: 3, label: '−p·log₂ p' }] });
      const ROWS = [[1, 'sure', 'sure'], [0.9, 'very likely', 'romba chance'], [0.5, 'coin', 'coin'], [0.25, 'one in four', '4-la 1'], [0.1, 'one in ten', '10-la 1'], [0.01, 'rare', 'rare'], [0.001, 'very rare', 'romba rare'], [0, 'never', 'nadakkave nadakkaadhu']];
      let p = 0.25;
      const go = () => {
        const I = p > 0 ? surp(p) : Infinity, t = plogp(p);
        pl.draw({ points: (p > 0 && I <= 5 ? [{ x: p, y: I, color: '#2e44b8', label: `I = ${f3(I)}` }] : []).concat([{ x: p, y: t, color: '#0f766e', label: `term ${f4(t)}` }]) });
        el.querySelector('.zv').innerHTML = p >= 0.5 ? `<div class="zverdict z-ok">${L2('✅ <b>Expected:</b> under 1 bit of surprise. Safe to predict.', '✅ <b>Expected:</b> 1 bit-ku kammi surprise. Predict panna safe.')}</div>` : p >= 0.05 ? `<div class="zverdict z-mid">${L2('⚠ <b>Unusual:</b> 1 to 4.3 bits. Predict it with care.', '⚠ <b>Unusual:</b> 1 to 4.3 bits. Care-aa predict pannunga.')}</div>` : `<div class="zverdict z-bad">${L2(`❌ <b>Rare:</b> ${p > 0 ? f3(I) + ' bits' : 'infinite surprise'}. Not safe to predict. ${p === 0 ? 'Its entropy term is still 0 (we skip it in code).' : ''}`, `❌ <b>Rare:</b> ${p > 0 ? f3(I) + ' bits' : 'infinite surprise'}. Predict panna safe illa. ${p === 0 ? 'Aana entropy term 0 dhaan (code-la skip pannrom).' : ''}`)}</div>`;
        el.querySelector('.mlwork').innerHTML = p > 0 ? `<div class="mlbig">I = ${f4(nz(I))} bits</div>${tex(`I(${MK.nice(p)}) = -\\log_2 ${MK.nice(p)} = ${f4(nz(I))}`)}${tex(`-p\\log_2 p = ${MK.nice(p)} \\times ${f4(nz(I))} = ${f4(nz(t))}`)}` : `<div class="mlbig">term = 0</div>${tex(R`\lim_{p\to0^+} -p\log_2 p = 0 \;\Rightarrow\; 0 \cdot \log_2 0 := 0`)}`;
        const near = ROWS.reduce((b, r) => Math.abs(r[0] - p) < Math.abs(b[0] - p) ? r : b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>p</th><th>${L2('surprise −log₂ p', 'surprise −log₂ p')}</th><th>${L2('term −p·log₂ p', 'term −p·log₂ p')}</th><th>${L2('meaning', 'artham')}</th><th>zone</th></tr>${ROWS.map(r => `<tr class="${r === near ? 'cur' : ''}"><td>${r[0]}</td><td>${r[0] > 0 ? f3(nz(surp(r[0]))) : '∞'}</td><td>${f4(nz(plogp(r[0])))}</td><td>${L2(r[1], r[2])}</td><td>${r[0] >= 0.5 ? '✅' : r[0] >= 0.05 ? '⚠' : '❌'}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'p (probability)', min: 0, max: 1, step: 0.001, value: p, onInput: v => { p = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · A sure event is no surprise.</b> p = 1 gives 0 bits.', '<b>1 · Sure event-la surprise illa.</b> p = 1 → 0 bits.'), tex: R`I(1) = -\log_2 1 = 0`, draw: { points: [{ x: 1, y: 0, label: 'I(1) = 0', left: true }] } },
        { t: L2('<b>2 · Halve the chance → add 1 bit.</b> ½ → 1, ¼ → 2, ⅛ → 3 (the quotient rule).', '<b>2 · Chance-a paadhi aakkuna → +1 bit.</b> ½ → 1, ¼ → 2, ⅛ → 3 (quotient rule).'), tex: R`I(\tfrac{p}{2}) = I(p) + 1`, draw: { points: [{ x: 0.5, y: 1, label: '½ → 1' }, { x: 0.25, y: 2, label: '¼ → 2' }, { x: 0.125, y: 3, label: '⅛ → 3' }] } },
        { t: L2('<b>3 · Rare means huge surprise (❌ zone).</b> p = 0.05 gives 4.32 bits; p = 0.01 would be 6.64 (off the top).', '<b>3 · Rare na romba periya surprise (❌ zone).</b> p = 0.05 → 4.32 bits; p = 0.01 → 6.64 (graph-ku mela).'), tex: R`I(0.05) = 4.32,\quad I(0.01) = 6.64`, draw: { points: [{ x: 0.05, y: 4.32, label: '0.05 → 4.32' }] } },
        { t: L2('<b>4 · The entropy term p × surprise.</b> It rises, peaks at p = 1/e = 0.368 (value 0.531), then falls to 0 at p = 1.', '<b>4 · Entropy term p × surprise.</b> Yeri, p = 1/e = 0.368-la peak (0.531), appuram p = 1-la 0-ku irangum.'), tex: R`\max_p\,(-p\log_2 p) = \tfrac{1}{e}\log_2 e = 0.531`, draw: { points: [{ x: 0.368, y: 0.531, color: '#0f766e', label: 'peak 0.531' }] } },
        { t: L2('<b>5 · At the left the term goes to 0.</b> 0.01 → 0.066, 0.001 → 0.010: p shrinks faster than the surprise grows. So 0·log 0 = 0.', '<b>5 · Left-la term 0-ku pogum.</b> 0.01 → 0.066, 0.001 → 0.010: surprise valarradha vida p vegama korayudhu. So 0·log 0 = 0.'), tex: R`\lim_{p \to 0^+} -p\log_2 p = 0`, draw: { points: [{ x: 0.01, y: 0.0664, color: '#0f766e', label: '0.066' }, { x: 0.001, y: 0.00997, color: '#0f766e' }] } },
        { t: L2('<b>6 · Preview of entropy.</b> A fair coin has two terms of 0.5 each: 1 bit. Topic 12 does the rest.', '<b>6 · Entropy preview.</b> Fair coin-ku rendu terms, ovvonnum 0.5: 1 bit. Meedhi Topic 12-la.'), tex: R`H = 0.5 + 0.5 = 1 \text{ bit}`, draw: { points: [{ x: 0.5, y: 0.5, color: '#0f766e', label: 'term 0.5' }, { x: 0.5, y: 1, label: 'I = 1' }] } },
      ], { title: L2('How surprise and the entropy term behave', 'Surprise, entropy term epdi nadandhukkudhu'), onEnd: go });
    } },

  { t: 'Solve it by hand: your numbers', tag: 'Exam working',
    intro: { word: 'The exam method for any log', plain: 'Your calculator (and the exam) may have only ln and log₁₀. Type your numbers and see every step: domain check, change of base, power-back check, questions and surprise.',
      maths: `${T(R`\log_b x = \frac{\ln x}{\ln b} = \frac{\log_{10} x}{\log_{10} b}`)}, ${T(R`q = \lceil \log_2 N \rceil`)}, ${T(R`I(p) = -\log_2 p`)}.`,
      ml: 'Every library computes log₂ this way inside. Checking by hand once helps you trust (and debug) the code.',
      eg: 'x = 48, b = 2: ln 48 / ln 2 = 3.8712 / 0.6931 = 5.585.',
      tg: { plain: 'Unga calculator-la (exam-layum) ln, log₁₀ mattum irukkalaam. Unga numbers type panni ovvoru step-um paarunga: domain check, change of base, thirumba power check, questions, surprise.',
        maths: `${T(R`\log_b x = \frac{\ln x}{\ln b} = \frac{\log_{10} x}{\log_{10} b}`)}, ${T(R`q = \lceil \log_2 N \rceil`)}, ${T(R`I(p) = -\log_2 p`)}.`,
        ml: 'Ella library-um ulla log₂-a idhe maadhiri dhaan kandupidikkum. Oru thadava kaila check panna code-a nambalaam (debug-um pannalaam).',
        eg: 'x = 48, b = 2: ln 48 / ln 2 = 3.8712 / 0.6931 = 5.585.' } },
    say: 'Type x and the base b for the log, N for the questions and p for the surprise. Every step of the exam working appears below. Try x = 0, b = 1 or p = 1.5 to see the domain checks.',
    say_tg: 'Log-ku x, base b; questions-ku N; surprise-ku p type pannunga. Exam working-oda ovvoru step-um keezha varum. Domain checks paakka x = 0, b = 1 illa p = 1.5 try pannunga.',
    widget(el){
      const F = [['x', 48], ['base b', 2], ['N (items)', 120], ['p (chance)', 0.125]];
      el.innerHTML = `<div class="calcin">${F.map(([l, v], i) => `<label>${l}<input type="number" step="any" value="${v}" data-i="${i}"></label>`).join('')}</div><div class="mlwork"></div>`;
      const go = () => {
        const [x, b, N, p] = [...el.querySelectorAll('.calcin input')].map(i => +i.value);
        let h = '<ol class="mh-steps">';
        const li = (st, sm) => { h += `<li><div class="mh-st">${st}</div>${sm ? `<div class="mh-sm">${sm}</div>` : ''}</li>`; };
        if (!(x > 0)) li(L2(`<b>Domain check fails:</b> x = ${x}. The log needs x &gt; 0.`, `<b>Domain check fail:</b> x = ${x}. Log-ku x &gt; 0 venum.`), tex(`\\log_b ${MK.nice(x)} \\text{ is undefined}`));
        else if (!(b > 0) || Math.abs(b - 1) < 1e-12) li(L2(`<b>Base check fails:</b> b = ${b}. The base must be &gt; 0 and ≠ 1 (1 to any power is 1).`, `<b>Base check fail:</b> b = ${b}. Base &gt; 0, ≠ 1 aaganum (1-oda endha power-um 1).`), '');
        else {
          const y = lg(x, b);
          li(L2('Domain check:', 'Domain check:'), tex(`x = ${MK.nice(x)} > 0,\\quad b = ${MK.nice(b)} > 0,\\ b \\ne 1 \\ \\checkmark`));
          li(L2('Change of base with ln:', 'ln vechu change of base:'), tex(`\\log_{${MK.nice(b)}} ${MK.nice(x)} = \\frac{\\ln ${MK.nice(x)}}{\\ln ${MK.nice(b)}} = \\frac{${f4(nz(Math.log(x)))}}{${f4(nz(Math.log(b)))}} = ${f4(nz(y))}`));
          li(L2('The same with log₁₀ (same answer):', 'log₁₀ vechaalum (adhe answer):'), tex(`\\frac{\\log_{10} ${MK.nice(x)}}{\\log_{10} ${MK.nice(b)}} = \\frac{${f4(nz(Math.log10(x)))}}{${f4(nz(Math.log10(b)))}} = ${f4(nz(y))}`));
          li(L2('Check by powering back:', 'Thirumba power panni check:'), tex(`${MK.nice(b)}^{${f4(nz(y))}} = ${MK.nice(Math.pow(b, y))} \\approx ${MK.nice(x)} \\ \\checkmark`));
          if (b > 1){ const k = Math.floor(y + 1e-12); li(L2('Between which whole numbers?', 'Endha whole numbers naduvula?'), tex(`${MK.nice(b)}^{${k}} = ${MK.nice(Math.pow(b, k))} \\le ${MK.nice(x)} < ${MK.nice(Math.pow(b, k + 1))} = ${MK.nice(b)}^{${k + 1}} \\Rightarrow ${k} \\le ${f4(nz(y))} < ${k + 1}`)); }
        }
        if (Number.isInteger(N) && N >= 1){ const q = qNeed(N); li(L2(`Yes/no questions to find 1 of N = ${N}:`, `N = ${N}-la onna kandupidikka yes/no questions:`), tex(`\\log_2 ${N} = \\frac{${f4(Math.log(N))}}{0.6931} = ${f4(nz(Math.log2(N)))},\\quad q = \\lceil ${f4(nz(Math.log2(N)))} \\rceil = ${q}`) + (N > 1 ? tex(`\\text{check: } 2^{${q - 1}} = ${Math.pow(2, q - 1)} < ${N} \\le ${Math.pow(2, q)} = 2^{${q}}`) : '')); }
        else li(L2('N must be a whole number ≥ 1.', 'N oru whole number ≥ 1 aaganum.'), '');
        if (p > 0 && p <= 1) li(L2(`Surprise of an outcome with chance p = ${p}:`, `p = ${p} chance outcome-oda surprise:`), tex(`I = -\\log_2 ${MK.nice(p)} = -(${f4(nz(Math.log2(p)))}) = ${f4(nz(surp(p)))} \\text{ bits}`) + tex(`\\text{entropy term: } -p\\log_2 p = ${f4(nz(plogp(p)))}`));
        else if (p === 0) li(L2('p = 0: the surprise is infinite, but the entropy term is 0 (0·log 0 = 0).', 'p = 0: surprise infinite, aana entropy term 0 (0·log 0 = 0).'), '');
        else li(L2(`p = ${p} is not a probability: it must be between 0 and 1.`, `p = ${p} probability illa: 0-kkum 1-kkum naduvula irukkanum.`), '');
        h += '</ol>';
        el.querySelector('.mlwork').innerHTML = h + (x > 0 && b > 0 && b !== 1 ? `<div class="mh-ans">log<sub>${MK.nice(b)}</sub> ${MK.nice(x)} = ${f4(nz(lg(x, b)))}</div>` : '');
      };
      el.querySelectorAll('.calcin input').forEach(i => i.oninput = go);
      go();
    } },
];

/* ---------- 4 · Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'The math module: log2, log10, log and log(x, b)', kind: 'Data written in the code',
    say: 'All the numbers are <b>written into the code</b>. The program calls every log function of the <code>math</code> module once, shows the floating-point surprise of <code>math.log(1000, 10)</code>, and catches the <b>domain error</b> of <code>math.log2(0)</code> with <code>try / except</code>.',
    say_tg: 'Ella numbers-um <b>code-laye ezhudhirukku</b>. Program <code>math</code> module-oda ovvoru log function-ayum oru thadava call pannum, <code>math.log(1000, 10)</code>-oda floating-point surprise-a kaattum, <code>math.log2(0)</code>-oda <b>domain error</b>-a <code>try / except</code> vechu pidikkum.',
    code: `import math

print("log2(8)        =", math.log2(8))
print("log10(1000)    =", math.log10(1000))
print("ln(e)          =", math.log(math.e))
print("ln(10)         =", math.log(10))
print("log(81, 3)     =", math.log(81, 3))
print("log(1000, 10)  =", math.log(1000, 10))
print("rounded        =", round(math.log(1000, 10), 6))
print("log2(0.125)    =", math.log2(0.125))
print("log2(1)        =", math.log2(1))
try:
    math.log2(0)
except ValueError:
    print("log2(0) -> ValueError: 0 is outside the domain")`,
    vars: [['math.log2(x)', 'log base 2', 'built into the math module', T(R`\log_2 8 = 3`)], ['math.log10(x)', 'log base 10', 'built in', T(R`\log_{10} 1000 = 3`)], ['math.log(x)', 'natural log (base e)', 'one argument means base e', T(R`\ln e = 1,\ \ln 10 = 2.3026`)], ['math.log(x, b)', 'log base b', 'computed as ln x ÷ ln b (so tiny rounding errors appear)', T(R`\log_{10}1000 \approx 2.9999999999999996`)], ['round(v, 6)', 'v rounded to 6 decimals', 'removes the floating-point noise', '3.0'], ['ValueError', 'the error raised for x ≤ 0', 'caught by <code>except ValueError</code>', T(R`\log_2 0 \text{ undefined}`)]],
    vars_tg: [['log base 2', 'math module-la built-in'], ['log base 10', 'built-in'], ['natural log (base e)', 'ore argument na base e'], ['log base b', 'ln x ÷ ln b-aa kandupidikkum (adhanaala chinna rounding errors)'], ['v-a 6 decimals-ku round', 'floating-point noise-a remove pannum'], ['x ≤ 0-ku varra error', '<code>except ValueError</code> pidikkum']],
    help: { problem: 'Evaluate log₂ 8, log₁₀ 1000, ln e, ln 10, log₃ 81, log₁₀ 1000 by change of base, log₂ 0.125, log₂ 1 and log₂ 0.',
      formulas: [[R`\log_b x = y \iff b^y = x`, L2s('definition', 'definition')], [R`\log_b x = \tfrac{\ln x}{\ln b}`, L2s('change of base (what math.log(x, b) does)', 'change of base (math.log(x, b) idha dhaan pannum)')]],
      steps: [['Exact powers:', R`2^3 = 8,\ 10^3 = 1000,\ e^1 = e,\ 3^4 = 81`], ['ln 10:', R`\ln 10 = 2.302585\ldots`], ['Change of base in floats:', R`\frac{\ln 1000}{\ln 10} = \frac{6.907755}{2.302585} = 2.9999999999999996`], ['Fraction and 1:', R`\log_2 0.125 = -3,\quad \log_2 1 = 0`], ['Zero:', R`\log_2 0 \text{ undefined} \to \text{ValueError}`]],
      answer: '3.0, 3.0, 1.0, 2.302585092994046, 4.0, 2.9999999999999996 (3.0 after rounding), −3.0, 0.0, ValueError.',
      tg: { problem: 'log₂ 8, log₁₀ 1000, ln e, ln 10, log₃ 81, change of base vazhiya log₁₀ 1000, log₂ 0.125, log₂ 1, log₂ 0 kandupidinga.',
        steps: ['Exact powers:', 'ln 10:', 'Floats-la change of base:', 'Fraction, 1:', 'Zero:'],
        answer: '3.0, 3.0, 1.0, 2.302585092994046, 4.0, 2.9999999999999996 (round panna 3.0), −3.0, 0.0, ValueError.' } } },

  { t: 'Questions to find 1 of N, checked by halving', kind: 'Data typed by the user', input: '120',
    say: 'The program <b>reads N</b> with <code>input()</code> (here 120 students). It computes ⌈log₂ N⌉ with the formula, then <b>checks it</b> by halving the list until one item is left. Change the input (try 64, 100, 1000) and run again.',
    say_tg: 'Program <code>input()</code> vechu <b>N-a padikkum</b> (inga 120 students). Formula vechu ⌈log₂ N⌉ kandupidichu, appuram list-a oru item meedhi irukura varaikkum paadhi aakki <b>check pannum</b>. Input-a maathi (64, 100, 1000 try pannunga) thirumba run pannunga.',
    code: `import math

n = int(input())
exact = math.log2(n)
q = math.ceil(exact)
print(f"log2({n}) = {exact:.4f}")
print(f"Questions needed = {q}")

size = n
count = 0
while size > 1:
    size = math.ceil(size / 2)
    count = count + 1
    print(f"after question {count}: {size} left")
print("Halving count =", count)`,
    vars: [['n', 'how many items (students)', '<code>int(input())</code>', 'N = 120'], ['exact', 'log₂ n as a decimal', '<code>math.log2(n)</code>', '6.9069'], ['q', 'questions needed', '<code>math.ceil(exact)</code>: round UP', '⌈6.9069⌉ = 7'], ['size', 'how many items are still possible', 'starts at n; each question keeps the bigger half: <code>math.ceil(size / 2)</code>', '120 → 60 → 30 → 15 → 8 → 4 → 2 → 1'], ['count', 'questions asked so far', '+1 each time round the loop', '7']],
    vars_tg: [['evlo items (students)', '<code>int(input())</code>'], ['log₂ n decimal-aa', '<code>math.log2(n)</code>'], ['venumgira questions', '<code>math.ceil(exact)</code>: mela round'], ['innum evlo items possible', 'n-la start; ovvoru question-um periya paadhiya vechukkum: <code>math.ceil(size / 2)</code>'], ['ippo varaikkum ketta questions', 'loop ovvoru round-layum +1']],
    help: { problem: 'A class has 120 students. How many yes/no questions find one roll number? Check by halving.',
      formulas: [[R`q = \lceil \log_2 N \rceil`, L2s('questions to find 1 of N', '1 of N kandupidikka questions')]],
      steps: [['Change of base:', R`\log_2 120 = \frac{\ln 120}{\ln 2} = \frac{4.7875}{0.6931} = 6.9069`], ['Round up:', R`q = \lceil 6.9069 \rceil = 7`], ['Halving (keep the bigger half):', R`120 \to 60 \to 30 \to 15 \to 8 \to 4 \to 2 \to 1`], ['Count the arrows:', R`7`], ['Check with powers:', R`2^6 = 64 < 120 \le 128 = 2^7`]],
      answer: '7 questions; the halving loop also takes 7 steps.',
      tg: { problem: 'Oru class-la 120 students. Oru roll number kandupidikka evlo yes/no questions? Paadhi aakki check pannunga.',
        steps: ['Change of base:', 'Mela round:', 'Paadhi aakkuradhu (periya paadhi):', 'Arrows-a ennunga:', 'Powers vechu check:'],
        answer: '7 questions; halving loop-um 7 steps edukkum.' } } },

  { t: 'Surprise of everyday events, and 0 · log 0', kind: 'Data written in the code',
    say: 'A dictionary of events and their chances is <b>written into the code</b>. <code>surprise(p)</code> uses <code>log2(1 / p)</code> (the same as −log₂ p by the quotient rule, and it prints 0.000 instead of −0.000 for p = 1). <code>term(p)</code> handles p = 0 with an <code>if</code>. The last line previews entropy as the average surprise.',
    say_tg: 'Events, avanga chances irukura dictionary <b>code-laye ezhudhirukku</b>. <code>surprise(p)</code> <code>log2(1 / p)</code> use pannum (quotient rule-padi −log₂ p-um idhuvum ore maadhiri; p = 1-ku −0.000-ku badhila 0.000 print aagum). <code>term(p)</code> p = 0-a oru <code>if</code> vechu handle pannum. Kadaisi line entropy-a average surprise-aa preview pannum.',
    code: `import math

def surprise(p):
    return math.log2(1 / p)

events = {"coin shows heads": 1/2, "die shows 6": 1/6,
          "lucky roll-no guess": 1/64, "sun rises": 1}
for name, p in events.items():
    print(f"{name:20s} p = {p:.4f}  surprise = {surprise(p):.3f} bits")

def term(p):
    if p == 0:
        return 0
    return -p * math.log2(p)

for p in [0.1, 0.01, 0.001, 0]:
    print("p =", p, " term =", round(term(p), 6))
probs = [0.5, 0.25, 0.25]
print("average surprise =", sum(term(p) for p in probs))`,
    vars: [['events', 'dictionary: event → its chance', 'written in the code', 'p = ½, ⅙, 1/64, 1'], ['p', 'the chance handled now', 'the loop takes each value', 'p'], ['surprise(p)', 'bits of surprise', '<code>math.log2(1 / p)</code>', '1, 2.585, 6, 0'], ['term(p)', 'one entropy term −p·log₂ p', '0 when p == 0 (the limit), else <code>-p * math.log2(p)</code>', '0.3322, 0.0664, 0.00997, 0'], ['probs', 'chances of 3 outcomes (add up to 1)', 'written in the code', '½, ¼, ¼'], ['sum(...)', 'average surprise = entropy', 'adds term(p) for every p', '0.5 + 0.5 + 0.5 = 1.5']],
    vars_tg: [['dictionary: event → adhoda chance', 'code-la ezhudhirukku'], ['ippo handle panra chance', 'loop ovvoru value-ayum edukkum'], ['surprise bits', '<code>math.log2(1 / p)</code>'], ['oru entropy term −p·log₂ p', 'p == 0-ku 0 (limit), illa-na <code>-p * math.log2(p)</code>'], ['3 outcomes-oda chances (add panna 1)', 'code-la ezhudhirukku'], ['average surprise = entropy', 'ovvoru p-kkum term(p) add pannum']],
    help: { problem: 'Find the surprise of a coin, a die, a 1-in-64 guess and a sure event; the terms −p log₂ p for p = 0.1, 0.01, 0.001, 0; and the average surprise of chances ½, ¼, ¼.',
      formulas: [[R`I(p) = \log_2\tfrac1p`, L2s('surprise', 'surprise')], [R`H = -\sum_i p_i\log_2 p_i`, L2s('average surprise (entropy preview)', 'average surprise (entropy preview)')]],
      steps: [['Surprises:', R`\log_2 2 = 1,\ \log_2 6 = 2.585,\ \log_2 64 = 6,\ \log_2 1 = 0`], ['Terms shrink to 0:', R`0.3322,\ 0.0664,\ 0.00997 \to 0`], ['p = 0 by the limit:', R`0 \cdot \log_2 0 := 0`], ['Average surprise:', R`0.5(1) + 0.25(2) + 0.25(2) = 1.5 \text{ bits}`]],
      answer: 'Surprises 1, 2.585, 6, 0 bits; terms 0.332193, 0.066439, 0.009966, 0; average surprise 1.5 bits.',
      tg: { problem: 'Coin, dice, 64-la 1 guess, sure event surprise; p = 0.1, 0.01, 0.001, 0-ku −p log₂ p terms; ½, ¼, ¼ chances-oda average surprise kandupidinga.',
        steps: ['Surprises:', 'Terms 0-ku korayum:', 'Limit-padi p = 0:', 'Average surprise:'],
        answer: 'Surprises 1, 2.585, 6, 0 bits; terms 0.332193, 0.066439, 0.009966, 0; average surprise 1.5 bits.' } } },

  { t: 'NumPy: logs of a whole array, and a plot', kind: 'Library: numpy + matplotlib',
    say: 'NumPy takes the log of <b>every element of an array at once</b>. For 0 and −1 it does not crash: it returns <code>-inf</code> and <code>nan</code> (we silence the warning with <code>np.errstate</code>). Then matplotlib draws the three log curves. The first run takes a few seconds to load NumPy and matplotlib.',
    say_tg: 'NumPy <b>array-la ovvoru element-ukkum ore thadava</b> log edukkum. 0, −1-ku crash aagaadhu: <code>-inf</code>, <code>nan</code> kudukkum (<code>np.errstate</code> vechu warning-a amaidhi aakkurom). Appuram matplotlib moonu log curves-a varaiyum. First run-la NumPy, matplotlib load aaga konjam seconds aagum.',
    code: `import numpy as np
import matplotlib.pyplot as plt

x = np.array([0.25, 0.5, 1, 2, 4, 8, 16, 1024])
print("x       :", x.tolist())
print("log2 x  :", np.log2(x))
print("log10 x :", np.round(np.log10(x), 4))
print("ln x    :", np.round(np.log(x), 4))
with np.errstate(divide="ignore", invalid="ignore"):
    print("log2 of 0 and -1:", np.log2(np.array([0.0, -1.0])))

xs = np.linspace(0.05, 16, 300)
plt.plot(xs, np.log2(xs), label="log2 x")
plt.plot(xs, np.log(xs), label="ln x")
plt.plot(xs, np.log10(xs), label="log10 x")
plt.axhline(0, color="gray")
plt.xlabel("x")
plt.ylabel("log x")
plt.title("Three logarithms: all 0 at x = 1, all grow slowly")
plt.legend()
plt.show()`,
    vars: [['x', 'an array of 8 positive numbers', '<code>np.array([...])</code>', '¼ … 1024'], ['np.log2(x)', 'log₂ of every element', 'one call, no loop', '−2, −1, 0, 1, 2, 3, 4, 10'], ['np.log10(x)', 'log₁₀ of every element', 'rounded to 4 decimals', '−0.6021 … 3.0103'], ['np.log(x)', 'ln of every element', 'base e', '−1.3863 … 6.9315'], ['np.errstate', 'silences the divide / invalid warnings', '<code>with</code> block', 'log 0 → −inf, log(−1) → nan'], ['xs', '300 points from 0.05 to 16 for the plot', '<code>np.linspace</code>', 'the x-axis']],
    vars_tg: [['8 positive numbers-oda array', '<code>np.array([...])</code>'], ['ovvoru element-oda log₂', 'oru call, loop illa'], ['ovvoru element-oda log₁₀', '4 decimals-ku round'], ['ovvoru element-oda ln', 'base e'], ['divide / invalid warnings-a amaidhi aakkum', '<code>with</code> block'], ['plot-ku 0.05-la irundhu 16 varaikkum 300 points', '<code>np.linspace</code>']],
    help: { problem: 'Find log₂, log₁₀ and ln of ¼, ½, 1, 2, 4, 8, 16, 1024, and see what NumPy does for 0 and −1.',
      formulas: [[R`\log_2 2^k = k`, L2s('powers of 2 give whole numbers', 'powers of 2 whole numbers kudukkum')], [R`\log_{10} x = \log_2 x \times 0.3010,\quad \ln x = \log_2 x \times 0.6931`, L2s('change of base', 'change of base')]],
      steps: [['log₂ of powers of 2:', R`-2, -1, 0, 1, 2, 3, 4, 10`], ['log₁₀ = log₂ × 0.30103:', R`8 \to 3 \times 0.30103 = 0.9031`], ['ln = log₂ × 0.69315:', R`1024 \to 10 \times 0.69315 = 6.9315`], ['Outside the domain:', R`\log_2 0 \to -\infty,\quad \log_2(-1) \to \text{nan}`]],
      answer: 'log2 x: [-2. -1. 0. 1. 2. 3. 4. 10.]; 0 → -inf, -1 → nan; three curves crossing at (1, 0).',
      tg: { problem: '¼, ½, 1, 2, 4, 8, 16, 1024-oda log₂, log₁₀, ln kandupidinga; 0, −1-ku NumPy enna pannudhu nu paarunga.',
        steps: ['Powers of 2-oda log₂:', 'log₁₀ = log₂ × 0.30103:', 'ln = log₂ × 0.69315:', 'Domain-ku veliya:'],
        answer: 'log2 x: [-2. -1. 0. 1. 2. 3. 4. 10.]; 0 → -inf, -1 → nan; moonu curves (1, 0)-la cross.' } } },

  { t: 'Real world: earthquake magnitudes and decibels', kind: 'Data written in the code',
    say: 'Magnitudes of two well-known Indian earthquakes (as commonly reported: Bhuj 2001 ≈ 7.7, Sikkim 2011 ≈ 6.9) and a small tremor are <b>written into the code</b>. The program turns magnitude <b>differences</b> into <b>ratios</b> with powers of 10, and intensity ratios into decibels with log₁₀.',
    say_tg: 'Rendu famous Indian earthquakes-oda magnitudes (vazhakkamaa solradhu: Bhuj 2001 ≈ 7.7, Sikkim 2011 ≈ 6.9), oru chinna tremor <b>code-laye ezhudhirukku</b>. Program magnitude <b>differences</b>-a powers of 10 vechu <b>ratios</b>-aa maathum; intensity ratios-a log₁₀ vechu decibels-aa maathum.',
    code: `import math

quakes = {"Sikkim 2011": 6.9, "small tremor": 3.0}
big = 7.7    # Bhuj 2001
for name, m in quakes.items():
    amp = 10 ** (big - m)
    energy = 10 ** (1.5 * (big - m))
    print(f"Bhuj vs {name:12s}: amplitude x {amp:,.1f}, energy x {energy:,.1f}")

sounds = {"whisper": 1e3, "talking": 1e6, "temple drums": 1e9}
for name, ratio in sounds.items():
    print(f"{name:12s} {10 * math.log10(ratio):5.1f} dB")
print("doubling the sound adds", round(10 * math.log10(2), 2), "dB")`,
    vars: [['big', 'magnitude of the Bhuj earthquake', 'written in the code', 'M = 7.7'], ['m', 'magnitude of the other earthquake', 'the loop takes 6.9, then 3.0', 'M₂'], ['amp', 'how many times bigger the shaking is', '<code>10 ** (big - m)</code>', T(R`10^{0.8} = 6.3,\ 10^{4.7} = 50119`)], ['energy', 'how many times more energy', '<code>10 ** (1.5 * (big - m))</code>', T(R`10^{1.2} = 15.8`)], ['ratio', 'sound intensity ÷ the faintest audible sound', 'written in the code', '10³, 10⁶, 10⁹'], ['10 * math.log10(ratio)', 'sound level in decibels', 'log₁₀ counts the zeros, × 10', '30, 60, 90 dB']],
    vars_tg: [['Bhuj earthquake magnitude', 'code-la ezhudhirukku'], ['matha earthquake magnitude', 'loop 6.9, appuram 3.0 edukkum'], ['kulukkal evlo madangu periyadhu', '<code>10 ** (big - m)</code>'], ['evlo madangu adhiga energy', '<code>10 ** (1.5 * (big - m))</code>'], ['sound intensity ÷ kekkura mudinja chinna sound', 'code-la ezhudhirukku'], ['decibels-la sound level', 'log₁₀ zeros-a ennum, × 10']],
    help: { problem: 'Compare an M 7.7 earthquake with M 6.9 and M 3.0 (amplitude and energy), and find the decibel level of sounds 10³, 10⁶, 10⁹ times the faintest sound.',
      formulas: [[R`\frac{A_1}{A_2} = 10^{M_1 - M_2},\quad \frac{E_1}{E_2} = 10^{1.5(M_1 - M_2)}`, L2s('magnitude differences become ratios', 'magnitude differences ratios aagum')], [R`L = 10\log_{10}\frac{I}{I_0}`, L2s('decibels', 'decibels')]],
      steps: [['7.7 vs 6.9 (difference 0.8):', R`10^{0.8} = 6.31,\quad 10^{1.2} = 15.85`], ['7.7 vs 3.0 (difference 4.7):', R`10^{4.7} = 50119,\quad 10^{7.05} = 1.12 \times 10^7`], ['Decibels:', R`10\log_{10}10^3 = 30,\ 10\log_{10}10^6 = 60,\ 10\log_{10}10^9 = 90`], ['Doubling:', R`10\log_{10}2 = 3.01 \text{ dB}`]],
      answer: 'Bhuj shook 6.3 × more than Sikkim (15.8 × the energy) and 50,118.7 × more than the tremor; sounds are 30, 60, 90 dB; doubling adds 3.01 dB.',
      tg: { problem: 'M 7.7 earthquake-a M 6.9, M 3.0-oda compare pannunga (amplitude, energy); faintest sound-a vida 10³, 10⁶, 10⁹ madangu sounds-oda decibel kandupidinga.',
        steps: ['7.7 vs 6.9 (difference 0.8):', '7.7 vs 3.0 (difference 4.7):', 'Decibels:', 'Double:'],
        answer: 'Bhuj, Sikkim-a vida 6.3 × kulukkiyadhu (15.8 × energy), tremor-a vida 50,118.7 ×; sounds 30, 60, 90 dB; double = +3.01 dB.' } } },
];

/* ---------- 5 · Practice ---------- */
const PREDICT = [
  { lv: 'b', code: `import math
print(math.log2(32))`, opts: ['5', '5.0', '16.0'], ans: '5.0',
    why: '2⁵ = 32, so log₂ 32 = 5. math.log2 always returns a float, so Python prints 5.0.',
    why_tg: '2⁵ = 32, so log₂ 32 = 5. math.log2 eppovum float return pannum, so 5.0 print aagum.' },
  { lv: 'b', code: `import math
print(math.log10(0.01))`, opts: ['2.0', '-2.0', '0.01'], ans: '-2.0',
    why: '0.01 = 10⁻². A number between 0 and 1 has a negative log: −2.0.',
    why_tg: '0.01 = 10⁻². 0-kkum 1-kkum naduvula irukura number-ku log negative: −2.0.' },
  { lv: 'b', code: `import math
print(math.ceil(math.log2(100)))`, opts: ['6', '7', '6.64'], ans: '7',
    why: 'log₂ 100 = 6.644, and math.ceil rounds UP to 7: the questions needed to find 1 of 100.',
    why_tg: 'log₂ 100 = 6.644, math.ceil adha 7-ku MELA round pannum: 100-la onna kandupidikka venumgira questions.' },
  { lv: 'a', code: `import math
print(int(math.log(1000, 10)))`, opts: ['3', '2', '3.0'], ans: '2',
    why: 'math.log(1000, 10) is computed as ln 1000 ÷ ln 10 = 2.9999999999999996 (floating point). int() cuts off the decimals, giving 2. Use math.log10 or round().',
    why_tg: 'math.log(1000, 10) = ln 1000 ÷ ln 10 = 2.9999999999999996 (floating point). int() decimals-a vettidum, so 2. math.log10 illa round() use pannunga.' },
  { lv: 'a', code: `import numpy as np
print(np.log2(np.array([1, 2, 8])))`, opts: ['[0. 1. 3.]', '[0, 1, 3]', '[1. 2. 8.]'], ans: '[0. 1. 3.]',
    why: 'np.log2 works on every element: log₂ 1 = 0, log₂ 2 = 1, log₂ 8 = 3. The result is a float array, which NumPy prints as [0. 1. 3.].',
    why_tg: 'np.log2 ovvoru element-layum work pannum: log₂ 1 = 0, log₂ 2 = 1, log₂ 8 = 3. Result float array, NumPy adha [0. 1. 3.] nu print pannum.' },
];

const NUMERIC = [
  { lv: 'b', q: `Find ${T(R`\log_2 1024`)}.`, ans: 10, tol: 0, unit: '', hint: 'Keep doubling from 1: 2, 4, 8, … How many doublings reach 1024?',
    trap: v => Math.abs(v - 3.0103) < 0.01 ? 'That is log₁₀ 1024. The question asks for base 2.' : Math.abs(v - 6.9315) < 0.01 ? 'That is ln 1024 (base e). Use base 2.' : '',
    steps: [['Powers of 2:', R`2^{10} = 1024`], ['So:', R`\log_2 1024 = 10`]], answer: '10',
    tg: { q: `${T(R`\log_2 1024`)} kandupidinga.`, hint: '1-la irundhu double pannikitte ponga: 2, 4, 8, … evlo doublings-la 1024?', steps: ['Powers of 2:', 'So:'], answer: '10', trap: 'Adhu log₁₀ 1024 / ln 1024. Question base 2 kekkudhu.' } },
  { lv: 'b', q: `Find ${T(R`\log_2 0.125`)}.`, ans: -3, tol: 0, unit: '', hint: '0.125 = 1/8. Write it as a power of 2 with a negative exponent.',
    trap: v => v === 3 ? 'Check the sign: 0.125 is less than 1, so its log is negative.' : '',
    steps: [['Write as a power of 2:', R`0.125 = \tfrac18 = 2^{-3}`], ['So:', R`\log_2 0.125 = -3`]], answer: '−3',
    tg: { q: `${T(R`\log_2 0.125`)} kandupidinga.`, hint: '0.125 = 1/8. Adha negative exponent-oda 2-oda power-aa ezhudhunga.', steps: ['2-oda power-aa ezhudhunga:', 'So:'], answer: '−3', trap: 'Sign check pannunga: 0.125 1-a vida chinnadhu, so log negative.' } },
  { lv: 'a', q: `A calculator has only <b>ln</b>. Find ${T(R`\log_2 50`)} using ${T(R`\ln 50 = 3.9120`)} and ${T(R`\ln 2 = 0.6931`)} (3 decimal places).`, ans: 5.644, tol: 0.002, unit: '', hint: 'Change of base: log₂ 50 = ln 50 ÷ ln 2.',
    trap: v => Math.abs(v - 2.7115) < 0.01 ? 'That is ln 50 × ln 2. Divide, do not multiply.' : Math.abs(v - 1.699) < 0.01 ? 'That is log₁₀ 50. Use base 2.' : '',
    steps: [['Change of base:', R`\log_2 50 = \frac{\ln 50}{\ln 2}`], ['Divide:', R`\frac{3.9120}{0.6931} = 5.644`], ['Check: between 5 and 6.', R`2^5 = 32 < 50 < 64 = 2^6`]], answer: '5.644',
    tg: { q: `Calculator-la <b>ln</b> mattum irukku. ${T(R`\ln 50 = 3.9120`)}, ${T(R`\ln 2 = 0.6931`)} vechu ${T(R`\log_2 50`)} kandupidinga (3 decimal places).`, hint: 'Change of base: log₂ 50 = ln 50 ÷ ln 2.', steps: ['Change of base:', 'Divide:', 'Check: 5-kkum 6-kkum naduvula.'], answer: '5.644', trap: 'Divide pannunga, multiply illa; base 2 use pannunga.' } },
  { lv: 'b', q: 'A class has <b>120 students</b>. What is the minimum number of yes/no questions that always finds one secret roll number?', ans: 7, tol: 0, unit: 'questions', hint: 'Find the smallest q with 2^q ≥ 120.',
    trap: v => v === 6 ? '2⁶ = 64 is less than 120, so 6 questions cannot always work. Round UP.' : Math.abs(v - 6.907) < 0.01 ? 'Questions are whole numbers: round log₂ 120 UP.' : '',
    steps: [['log₂ 120:', R`\log_2 120 = 6.907`], ['Round up:', R`\lceil 6.907 \rceil = 7`], ['Check:', R`2^6 = 64 < 120 \le 128 = 2^7`]], answer: '7 questions',
    tg: { q: 'Oru class-la <b>120 students</b>. Oru secret roll number-a eppovum kandupidikka minimum evlo yes/no questions?', hint: '2^q ≥ 120 aagura chinna q kandupidinga.', steps: ['log₂ 120:', 'Mela round:', 'Check:'], answer: '7 questions', trap: '2⁶ = 64 < 120, so 6 podhaadhu. Questions whole number: MELA round pannunga.' } },
  { lv: 'a', q: `Given ${T(R`\log_{10} 2 = 0.3010`)} and ${T(R`\log_{10} 3 = 0.4771`)}, find ${T(R`\log_{10} 72`)} (4 decimal places).`, ans: 1.8572, tol: 0.0006, unit: '', hint: '72 = 8 × 9 = 2³ × 3². Use the product and power rules.',
    trap: v => Math.abs(v - 0.7781) < 0.001 ? 'That is log₁₀ 6. Factor 72 fully: 2³ × 3².' : '',
    steps: [['Factor:', R`72 = 2^3 \times 3^2`], ['Product and power rules:', R`\log_{10} 72 = 3\log_{10} 2 + 2\log_{10} 3`], ['Substitute:', R`3(0.3010) + 2(0.4771) = 0.9030 + 0.9542 = 1.8572`]], answer: '1.8572',
    tg: { q: `${T(R`\log_{10} 2 = 0.3010`)}, ${T(R`\log_{10} 3 = 0.4771`)} kuduthaa ${T(R`\log_{10} 72`)} kandupidinga (4 decimal places).`, hint: '72 = 8 × 9 = 2³ × 3². Product, power rules use pannunga.', steps: ['Factor:', 'Product, power rules:', 'Substitute:'], answer: '1.8572', trap: 'Adhu log₁₀ 6. 72-a full-aa factor pannunga: 2³ × 3².' } },
  { lv: 'a', q: 'A temple drum is <b>75 dB</b> and a quiet room is <b>45 dB</b>. How many times more <b>intense</b> is the drum sound?', ans: 1000, tol: 0.5, unit: 'times', hint: 'L = 10 log₁₀(I/I₀). A difference of 30 dB means log₁₀(ratio) = 3.',
    trap: v => v === 30 ? '30 is the difference in decibels. Turn it into a ratio: 10^(30/10).' : Math.abs(v - 1.667) < 0.01 ? 'Decibels are logs: do not divide 75 by 45.' : '',
    steps: [['Difference in dB:', R`75 - 45 = 30 = 10\log_{10}\frac{I_1}{I_2}`], ['Divide by 10:', R`\log_{10}\frac{I_1}{I_2} = 3`], ['Undo the log:', R`\frac{I_1}{I_2} = 10^3 = 1000`]], answer: '1000 times',
    tg: { q: 'Oru temple drum <b>75 dB</b>, amaidhiyaana room <b>45 dB</b>. Drum sound evlo madangu adhiga <b>intensity</b>?', hint: 'L = 10 log₁₀(I/I₀). 30 dB difference na log₁₀(ratio) = 3.', steps: ['dB difference:', '10-aal divide:', 'Log-a undo pannunga:'], answer: '1000 madangu', trap: '30 dB difference; adha ratio-aa maathunga: 10^(30/10). 75 ÷ 45 pannaadheenga.' } },
];

const FILL = [
  { lv: 'b', t: 'log₂ 48 with a calculator that has only ln', q: 'Find <b>log₂ 48</b> by change of base, box by box, and then the number of yes/no questions to find 1 of 48 items.',
    steps: [{ l: 'ln 48 (4 decimals):', pre: R`\ln 48 =`, ans: 3.8712, tol: 0.0006, hint: 'Use a calculator or Python: math.log(48).' },
      { l: 'ln 2 (4 decimals):', pre: R`\ln 2 =`, ans: 0.6931, tol: 0.0006, hint: 'A number worth remembering: ln 2 = 0.6931.' },
      { l: 'Divide:', pre: R`\log_2 48 = \tfrac{3.8712}{0.6931} =`, ans: 5.585, tol: 0.002, hint: 'Top ÷ bottom.' },
      { l: 'The power of 2 just below 48 is 2 to the…', pre: R`2^{k} = 32 \le 48,\ k =`, ans: 5, tol: 0, hint: '2⁵ = 32 and 2⁶ = 64.' },
      { l: 'Questions needed (round up):', pre: R`\lceil 5.585 \rceil =`, ans: 6, tol: 0, hint: 'Round UP to the next whole number.' }],
    answer: 'log₂ 48 = 5.585, so 6 yes/no questions.',
    tg: { t: 'ln mattum irukura calculator vechu log₂ 48', q: 'Change of base vechu <b>log₂ 48</b>-a box by box kandupidinga, appuram 48 items-la onna kandupidikka evlo yes/no questions.',
      steps: ['ln 48 (4 decimals):', 'ln 2 (4 decimals):', 'Divide:', '48-ku keezha irukura power of 2, 2-oda…', 'Venumgira questions (mela round):'],
      hints: ['Calculator illa Python: math.log(48).', 'Nyaabagam vechukka vendiya number: ln 2 = 0.6931.', 'Mela ÷ keezha.', '2⁵ = 32, 2⁶ = 64.', 'Adutha whole number-ku MELA round.'], answer: 'log₂ 48 = 5.585, so 6 yes/no questions.' } },
  { lv: 'a', t: 'Log rules: log₁₀ 72 and log₂ 72', q: 'Given log₁₀ 2 = 0.3010 and log₁₀ 3 = 0.4771, find log₁₀ 72 and then log₂ 72. (72 = 2³ × 3²)',
    steps: [{ l: 'Power rule for 2³:', pre: R`3\log_{10} 2 = 3 \times 0.3010 =`, ans: 0.903, tol: 0.0006, hint: 'Multiply by 3.' },
      { l: 'Power rule for 3²:', pre: R`2\log_{10} 3 = 2 \times 0.4771 =`, ans: 0.9542, tol: 0.0006, hint: 'Multiply by 2.' },
      { l: 'Product rule: add them.', pre: R`\log_{10} 72 = 0.9030 + 0.9542 =`, ans: 1.8572, tol: 0.0006, hint: 'log(2³ × 3²) = log 2³ + log 3².' },
      { l: 'Change of base to base 2:', pre: R`\log_2 72 = \tfrac{1.8572}{0.3010} =`, ans: 6.17, tol: 0.003, hint: 'log₂ x = log₁₀ x ÷ log₁₀ 2.' }],
    answer: 'log₁₀ 72 = 1.8572, log₂ 72 = 6.170 (exact value 6.1699).',
    tg: { t: 'Log rules: log₁₀ 72, log₂ 72', q: 'log₁₀ 2 = 0.3010, log₁₀ 3 = 0.4771 kuduthaa log₁₀ 72, appuram log₂ 72 kandupidinga. (72 = 2³ × 3²)',
      steps: ['2³-ku power rule:', '3²-ku power rule:', 'Product rule: add pannunga.', 'Base 2-ku change of base:'],
      hints: ['3-aal multiply.', '2-aal multiply.', 'log(2³ × 3²) = log 2³ + log 3².', 'log₂ x = log₁₀ x ÷ log₁₀ 2.'], answer: 'log₁₀ 72 = 1.8572, log₂ 72 = 6.170 (exact 6.1699).' } },
  { lv: 'a', t: 'Surprise and average surprise of a bag', q: 'A bag has <b>3 green</b> and <b>1 red</b> ball. Find the surprise of each colour and the average surprise (a preview of entropy).',
    steps: [{ l: 'Surprise of red (p = ¼):', pre: R`-\log_2 0.25 =`, ans: 2, tol: 0.001, hint: '¼ = 2⁻².' },
      { l: 'Surprise of green (p = ¾):', pre: R`-\log_2 0.75 =`, ans: 0.415, tol: 0.002, hint: 'log₂ 0.75 = ln 0.75 ÷ ln 2 = −0.2877 ÷ 0.6931.' },
      { l: 'Red share of the average:', pre: R`0.25 \times 2 =`, ans: 0.5, tol: 0.001, hint: 'chance × surprise.' },
      { l: 'Green share of the average:', pre: R`0.75 \times 0.415 =`, ans: 0.3113, tol: 0.002, hint: 'chance × surprise.' },
      { l: 'Average surprise:', pre: R`H = 0.5 + 0.3113 =`, ans: 0.8113, tol: 0.002, hint: 'Add the two shares.' }],
    answer: 'Red 2 bits, green 0.415 bits, average surprise H = 0.811 bits.',
    tg: { t: 'Oru bag-oda surprise, average surprise', q: 'Bag-la <b>3 green</b>, <b>1 red</b> ball. Ovvoru colour surprise-um average surprise-um (entropy preview) kandupidinga.',
      steps: ['Red surprise (p = ¼):', 'Green surprise (p = ¾):', 'Average-la red pangu:', 'Average-la green pangu:', 'Average surprise:'],
      hints: ['¼ = 2⁻².', 'log₂ 0.75 = ln 0.75 ÷ ln 2 = −0.2877 ÷ 0.6931.', 'chance × surprise.', 'chance × surprise.', 'Rendu panguvaiyum add pannunga.'], answer: 'Red 2 bits, green 0.415 bits, average surprise H = 0.811 bits.' } },
];

/* ---------- 6 · Try it yourself ---------- */
const GAME_SOL = `import math

def questions_needed(n):
    # the smallest q with 2 ** q >= n
    if n <= 1:
        return 0
    return math.ceil(math.log2(n))

def guess_game(n, secret, show=False):
    # binary search on 1 .. n with "Is it greater than mid?" questions
    low, high = 1, n
    count = 0
    while low < high:
        mid = (low + high) // 2
        count = count + 1
        answer = secret > mid
        if show:
            print(f"Q{count}: Is it greater than {mid}? {'Yes' if answer else 'No'}")
        if answer:
            low = mid + 1
        else:
            high = mid
    return low, count

def report(n, secret):
    found, count = guess_game(n, secret, show=True)
    print(f"Found {found} in {count} questions")
    print(f"log2({n}) = {math.log2(n):.3f} -> at most {questions_needed(n)} questions")
    print(f"Surprise of a lucky first guess = {math.log2(n):.3f} bits")

n, secret = map(int, input().split())
report(n, secret)`;
const GAME_START = `import math

def questions_needed(n):
    # 1. return 0 when n <= 1
    # 2. otherwise return the smallest q with 2 ** q >= n  (log2, then round UP)
    return 0

def guess_game(n, secret, show=False):
    # binary search on 1 .. n
    # low, high = 1, n ; count = 0
    # while low < high: mid = (low + high) // 2, count += 1,
    #     if secret > mid: low = mid + 1   else: high = mid
    #     (if show is True, print the question)
    # return low, count
    return 1, 0

def report(n, secret):
    found, count = guess_game(n, secret, show=True)
    print(f"Found {found} in {count} questions")
    print(f"log2({n}) = {math.log2(n):.3f} -> at most {questions_needed(n)} questions")
    print(f"Surprise of a lucky first guess = {math.log2(n):.3f} bits")

n, secret = map(int, input().split())
report(n, secret)`;
const PROJECT = { label: 'Project', title: 'The roll-number guessing bot, with a bits report',
  story: 'Put the whole topic into one program. A bot plays the story game: it finds a secret roll number with yes/no questions (binary search), counts them, and compares the count with <b>log₂ N</b>. It also prints the surprise of a lucky first guess, <b>−log₂(1/N) = log₂ N</b> bits.',
  task: 'Complete <code>questions_needed(n)</code> and <code>guess_game(n, secret, show=False)</code>. <code>guess_game</code> must return <code>(found, count)</code>. The input line is <code>N secret</code> (test: <code>64 37</code>). The checks also play every secret for N = 64 and N = 100.',
  starter: GAME_START, sol: GAME_SOL, input: '64 37',
  tests: [['questions_needed(64) is 6, (100) is 7, (1) is 0', "callable(globals().get('questions_needed')) and questions_needed(64) == 6 and questions_needed(100) == 7 and questions_needed(1) == 0"],
    ['questions_needed(1000) is 10', "callable(globals().get('questions_needed')) and questions_needed(1000) == 10"],
    ['the bot finds every secret 1 … 64 in exactly 6 questions', "callable(globals().get('guess_game')) and all(guess_game(64, s) == (s, 6) for s in range(1, 65))"],
    ['the bot finds every secret 1 … 100 in at most 7 questions', "callable(globals().get('guess_game')) and all(guess_game(100, s)[0] == s and guess_game(100, s)[1] <= 7 for s in range(1, 101))"],
    ['prints "Found 37 in 6 questions"', /Found 37 in 6 questions/],
    ['prints the bits line', /log2\(64\) = 6\.000 -> at most 6 questions/],
    ['another game: 120 students, secret 99', /Found 99 in 7 questions/, '120 99']],
  hint: 'questions_needed: if n &lt;= 1: return 0, else return math.ceil(math.log2(n)). guess_game: low, high = 1, n; count = 0; while low &lt; high: mid = (low + high) // 2; count += 1; then move low or high; return low, count.',
  tg: { story: 'Mottha topic-ayum oru program-la podunga. Oru bot story game-a vilaiyaadum: yes/no questions (binary search) vechu secret roll number-a kandupidichu, questions-a enni, adha <b>log₂ N</b>-oda compare pannum. Lucky first guess-oda surprise <b>−log₂(1/N) = log₂ N</b> bits-um print pannum.',
    task: '<code>questions_needed(n)</code>, <code>guess_game(n, secret, show=False)</code>-a complete pannunga. <code>guess_game</code> <code>(found, count)</code> return pannanum. Input line <code>N secret</code> (test: <code>64 37</code>). Checks N = 64, N = 100-ku ella secrets-ayum vilaiyaadum.',
    plan: '(1) questions_needed: n ≤ 1 → 0, illa-na ceil(log2 n). (2) guess_game: low = 1, high = n; low < high varaikkum mid edu, count +1, secret > mid na low = mid + 1 illa-na high = mid; show True na question print. (3) return low, count.',
    hint: 'questions_needed: if n &lt;= 1: return 0, illa-na return math.ceil(math.log2(n)). guess_game: low, high = 1, n; count = 0; while low &lt; high: mid = (low + high) // 2; count += 1; low illa high-a nagatthunga; return low, count.' } };

const TRYIT = [
  { label: 'Basic', title: 'Any base with change of base', task: 'Complete <code>log_base(x, b)</code> using <b>only</b> <code>math.log</code> (the natural log) and the change-of-base rule. The checks call it with other numbers too.',
    starter: `import math

def log_base(x, b):
    # change of base: log_b x = ln x / ln b
    return 0

print(log_base(8, 2))`, input: '',
    tests: [['log_base(8, 2) ≈ 3', "abs(log_base(8, 2) - 3) < 1e-9"], ['log_base(1000, 10) ≈ 3', "abs(log_base(1000, 10) - 3) < 1e-9"], ['log_base(81, 3) ≈ 4', "abs(log_base(81, 3) - 4) < 1e-9"], ['log_base(50, 2) ≈ 5.644', "abs(log_base(50, 2) - 5.643856) < 1e-5"]],
    hint: 'return math.log(x) / math.log(b)',
    sol: `import math

def log_base(x, b):
    return math.log(x) / math.log(b)

print(log_base(8, 2))`,
    tg: { task: '<code>log_base(x, b)</code>-a <code>math.log</code> (natural log), change-of-base rule <b>mattum</b> vechu complete pannunga. Checks vera numbers-oda-um call pannum.', plan: 'Formula: log_b x = ln x ÷ ln b. Python-la ln = math.log (ore argument).', hint: 'return math.log(x) / math.log(b)' } },

  { label: 'Basic', title: 'Surprise in bits', task: 'Complete <code>surprise(p)</code> so it returns the self-information <b>−log₂ p</b> in bits. The program prints the surprise of a 1-in-8 event: <code>3.0</code>.',
    starter: `import math

def surprise(p):
    return math.log2(p)

print(surprise(1/8))`, input: '',
    tests: [['surprise(0.5) is 1', "abs(surprise(0.5) - 1) < 1e-9"], ['surprise(1/8) is 3', "abs(surprise(1/8) - 3) < 1e-9"], ['surprise(1) is 0', "surprise(1) == 0"], ['surprise(1/6) ≈ 2.585', "abs(surprise(1/6) - 2.584963) < 1e-5"], ['prints 3.0', /^3\.0$/m]],
    hint: 'The log of a probability is negative. Put a minus sign in front: return -math.log2(p).',
    sol: `import math

def surprise(p):
    return -math.log2(p)

print(surprise(1/8))`,
    tg: { task: '<code>surprise(p)</code>-a self-information <b>−log₂ p</b> (bits) return panra maadhiri complete pannunga. Program 8-la 1 event-oda surprise print pannum: <code>3.0</code>.', plan: 'Starter log₂ p return pannudhu, adhu negative. Munnaadi minus podunga.', hint: 'Probability-oda log negative. Munnaadi minus: return -math.log2(p).' } },

  { label: 'Basic', title: 'How many yes/no questions?', task: 'Complete <code>questions(n)</code>: the minimum number of yes/no questions that always finds 1 of n items, ⌈log₂ n⌉, as a <b>whole number</b>. For n = 1 the answer is 0.',
    starter: `import math

def questions(n):
    return math.log2(n)

print(questions(64))`, input: '',
    tests: [['questions(64) is 6', "questions(64) == 6"], ['questions(100) is 7 (round up)', "questions(100) == 7"], ['questions(1000) is 10', "questions(1000) == 10"], ['questions(1) is 0', "questions(1) == 0"], ['returns a whole number (int)', "isinstance(questions(100), int)"]],
    hint: 'return math.ceil(math.log2(n)) — ceil rounds UP and gives an int.',
    sol: `import math

def questions(n):
    return math.ceil(math.log2(n))

print(questions(64))`,
    tg: { task: '<code>questions(n)</code>-a complete pannunga: n items-la onna eppovum kandupidikka minimum yes/no questions ⌈log₂ n⌉, <b>whole number</b>-aa. n = 1-ku answer 0.', plan: 'log₂ n decimal-aa varum (100 → 6.644). math.ceil vechu MELA round pannunga; int() keezha round pannum, adhu thappu.', hint: 'return math.ceil(math.log2(n)) — ceil MELA round panni int kudukkum.' } },

  { label: 'Challenge', title: 'A log that never crashes', task: 'Write <code>safe_log2(x)</code>: return <b>None</b> when x ≤ 0 (outside the domain) instead of crashing, otherwise log₂ x.',
    starter: `import math

def safe_log2(x):
    return math.log2(x)

print(safe_log2(8))`, input: '',
    tests: [['safe_log2(8) is 3', "safe_log2(8) == 3"], ['safe_log2(0.25) is -2', "safe_log2(0.25) == -2"], ['safe_log2(0) is None (no crash)', "safe_log2(0) is None"], ['safe_log2(-4) is None', "safe_log2(-4) is None"]],
    hint: 'if x &lt;= 0: return None, then return math.log2(x).',
    sol: `import math

def safe_log2(x):
    if x <= 0:
        return None
    return math.log2(x)

print(safe_log2(8))`,
    tg: { task: '<code>safe_log2(x)</code> ezhudhunga: x ≤ 0 (domain-ku veliya) na crash aagaama <b>None</b> return, illa-na log₂ x.', plan: 'Modhalla domain check (x ≤ 0), appuram dhaan math.log2.', hint: 'if x &lt;= 0: return None, appuram return math.log2(x).' } },

  { label: 'Challenge', title: 'The entropy term with 0 · log 0 = 0', task: 'Write <code>term(p)</code> = <b>−p·log₂ p</b>, but return <b>0</b> when p = 0 (the limit). Then <code>average_surprise(probs)</code> adds the terms. The program prints the average surprise of [0.5, 0.25, 0.25, 0]: <code>1.5</code>.',
    starter: `import math

def term(p):
    return -p * math.log2(p)

def average_surprise(probs):
    total = 0
    for p in probs:
        total = total + term(p)
    return total

print(average_surprise([0.5, 0.5]))`, input: '',
    tests: [['term(0) is 0', "term(0) == 0"], ['term(0.5) is 0.5', "abs(term(0.5) - 0.5) < 1e-9"], ['term(0.75) ≈ 0.3113', "abs(term(0.75) - 0.311278) < 1e-5"], ['average_surprise([0.5, 0.25, 0.25, 0]) is 1.5', "abs(average_surprise([0.5, 0.25, 0.25, 0]) - 1.5) < 1e-9"], ['prints 1.5', /^1\.5$/m]],
    hint: 'In term: if p == 0: return 0. Then print(average_surprise([0.5, 0.25, 0.25, 0])).',
    sol: `import math

def term(p):
    if p == 0:
        return 0
    return -p * math.log2(p)

def average_surprise(probs):
    total = 0
    for p in probs:
        total = total + term(p)
    return total

print(average_surprise([0.5, 0.25, 0.25, 0]))`,
    tg: { task: '<code>term(p)</code> = <b>−p·log₂ p</b> ezhudhunga, aana p = 0 na <b>0</b> return (limit). Appuram <code>average_surprise(probs)</code> terms-a add pannum. [0.5, 0.25, 0.25, 0]-oda average surprise print aaganum: <code>1.5</code>.', plan: 'term-la modhalla p == 0 check → 0. Print line-la list-a [0.5, 0.25, 0.25, 0]-aa maathunga.', hint: 'term-la: if p == 0: return 0. Appuram print(average_surprise([0.5, 0.25, 0.25, 0])).' } },

  { label: 'Real-world', title: 'Compare two earthquakes', story: 'A news channel says "the earthquake was magnitude 7.0; last year\'s was 5.0, so this one was a bit stronger". A magnitude is a log₁₀ scale, so a difference of 2 is not "a bit".',
    task: 'Read one line with two magnitudes <code>m1 m2</code>. Print <code>Amplitude ratio = …</code> (10^(m1 − m2), 1 decimal) and <code>Energy ratio = …</code> (10^(1.5 × (m1 − m2)), 1 decimal). Test input <code>7.0 5.0</code> → 100.0 and 1000.0; the second check uses <code>6.5 5.5</code> → 10.0 and 31.6.',
    starter: `m1, m2 = map(float, input().split())
d = m1 - m2
print(f"Amplitude ratio = {d:.1f}")
print(f"Energy ratio = {1.5 * d:.1f}")`, input: '7.0 5.0',
    tests: [['amplitude 100.0 for 7.0 vs 5.0', /Amplitude ratio = 100\.0/], ['energy 1000.0 for 7.0 vs 5.0', /Energy ratio = 1000\.0/], ['amplitude 10.0 for 6.5 vs 5.5', /Amplitude ratio = 10\.0/, '6.5 5.5'], ['energy 31.6 for 6.5 vs 5.5', /Energy ratio = 31\.6/, '6.5 5.5']],
    hint: 'A magnitude difference d means a ratio of 10 ** d. Energy: 10 ** (1.5 * d).',
    sol: `m1, m2 = map(float, input().split())
d = m1 - m2
print(f"Amplitude ratio = {10 ** d:.1f}")
print(f"Energy ratio = {10 ** (1.5 * d):.1f}")`,
    tg: { story: 'Oru news channel "indha earthquake magnitude 7.0; pona varusham 5.0, so idhu konjam strong" nu solludhu. Magnitude oru log₁₀ scale, so 2 difference "konjam" illa.',
      task: 'Rendu magnitudes <code>m1 m2</code> irukura oru line padinga. <code>Amplitude ratio = …</code> (10^(m1 − m2), 1 decimal), <code>Energy ratio = …</code> (10^(1.5 × (m1 − m2)), 1 decimal) print pannunga. Test input <code>7.0 5.0</code> → 100.0, 1000.0; rendaavadhu check <code>6.5 5.5</code> → 10.0, 31.6.',
      plan: 'Starter difference-a appadiye print pannudhu. Log scale-la difference d = ratio 10^d. Rendu print lines-layum 10 ** (...) podunga.', hint: 'Magnitude difference d na ratio 10 ** d. Energy: 10 ** (1.5 * d).' } },

  PROJECT,
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /return\s+math\.log2\s*\(\s*p\s*\)/, en: 'You return <code>math.log2(p)</code>. The log of a probability is <b>negative</b> (log₂ ⅛ = −3). Surprise needs a minus sign: <code>return -math.log2(p)</code>.', tg: '<code>math.log2(p)</code> return pannureenga. Probability-oda log <b>negative</b> (log₂ ⅛ = −3). Surprise-ku minus venum: <code>return -math.log2(p)</code>.' },
  { code: /return\s+math\.log2\s*\(\s*n\s*\)|int\s*\(\s*math\.log/, en: 'log₂ n is usually a decimal (log₂ 100 = 6.644) and <code>int()</code> rounds <b>down</b>. The number of questions must be rounded <b>up</b>: <code>math.ceil(math.log2(n))</code>.', tg: 'log₂ n perumbaalum decimal (log₂ 100 = 6.644), <code>int()</code> <b>keezha</b> round pannum. Questions <b>mela</b> round aaganum: <code>math.ceil(math.log2(n))</code>.' },
  { err: /ValueError.*(math domain error|positive input)/, en: '<b>ValueError</b>: you took the log of 0 or of a negative number. Check <code>x &gt; 0</code> (or skip p = 0, since 0·log 0 = 0) <b>before</b> calling <code>math.log</code>.', tg: '<b>ValueError</b>: 0 illa negative number-oda log edutheenga. <code>math.log</code> call panradhukku <b>munnaadi</b> <code>x &gt; 0</code> check pannunga (illa p = 0-a skip, 0·log 0 = 0).' },
  { code: /\d\s*\^\s*\(?\s*[\w\d]/, en: 'In Python <code>^</code> is <b>XOR</b>, not a power: <code>2 ^ 10</code> is 8. Write <code>2 ** 10</code> (= 1024) or <code>10 ** d</code>.', tg: 'Python-la <code>^</code> = <b>XOR</b>, power illa: <code>2 ^ 10</code> = 8. <code>2 ** 10</code> (= 1024) illa <code>10 ** d</code> ezhudhunga.' },
  { code: /math\.log10\s*\(\s*x\s*\)\s*\*|math\.log\s*\(\s*x\s*\)\s*\*\s*math\.log/, en: 'Change of base <b>divides</b>: log_b x = ln x <b>÷</b> ln b. You multiplied.', tg: 'Change of base-la <b>divide</b>: log_b x = ln x <b>÷</b> ln b. Neenga multiply pannirukeenga.' },
  { err: /name 'math' is not defined/, en: 'Add <code>import math</code> at the top: the log functions live in the <b>math</b> module.', tg: 'Mela <code>import math</code> podunga: log functions <b>math</b> module-la dhaan irukku.' },
  { code: /def guess_game/, no: /while/, en: 'The bot must keep asking until one number is left: use a <code>while low &lt; high:</code> loop that halves the range each time.', tg: 'Oru number meedhi irukura varaikkum bot kettukitte irukkanum: ovvoru thadava range-a paadhi aakkura <code>while low &lt; high:</code> loop use pannunga.' },
  { code: /print\(f"Amplitude ratio = \{d:/, en: 'You printed the <b>difference</b> of magnitudes. A log scale turns a difference d into a ratio <code>10 ** d</code>.', tg: 'Magnitudes-oda <b>difference</b>-a print pannirukeenga. Log scale difference d-a ratio <code>10 ** d</code>-aa maathum.' },
];

/* ---------- 7 · Exam prep ---------- */
const EXAM = {
  partA: [
    { q: 'Define the logarithm of a number to a base b. Give one example.', co: '—', k: 'K1',
      a: `If ${T(R`b^y = x`)} (with ${T(R`b > 0,\ b \ne 1,\ x > 0`)}), then y is the logarithm of x to the base b: ${T(R`\log_b x = y`)}. <span class="mk">1 mark</span> Example: ${T(R`2^6 = 64 \Rightarrow \log_2 64 = 6`)}. <span class="mk">1 mark</span>`,
      tg: { q: 'Base b-la oru number-oda logarithm-a define panni oru example kudunga.', a: 'b^y = x na log_b x = y; conditions b > 0, b ≠ 1, x > 0 ezhudhunga. Example 2⁶ = 64 → log₂ 64 = 6.' } },
    { q: 'Evaluate (i) log₂ 64 (ii) log₁₀ 0.001.', co: '—', k: 'K2',
      a: `(i) ${T(R`64 = 2^6 \Rightarrow \log_2 64 = 6`)} <span class="mk">1 mark</span> (ii) ${T(R`0.001 = 10^{-3} \Rightarrow \log_{10} 0.001 = -3`)} <span class="mk">1 mark</span>`,
      tg: { q: 'log₂ 64, log₁₀ 0.001 kandupidinga.', a: 'Rendaiyum base-oda power-aa ezhudhunga: 2⁶, 10⁻³. Answers 6, −3.' } },
    { q: 'State and prove the product rule of logarithms.', co: '—', k: 'K2',
      a: `Rule: ${T(R`\log_b(xy) = \log_b x + \log_b y`)}. <span class="mk">1 mark</span> Proof: let ${T(R`m = \log_b x,\ n = \log_b y`)}, so ${T(R`x = b^m,\ y = b^n`)}. Then ${T(R`xy = b^{m+n}`)}, hence ${T(R`\log_b(xy) = m + n`)}. <span class="mk">1 mark</span>`,
      tg: { q: 'Product rule-a solli prove pannunga.', a: 'm, n = logs; x = b^m, y = b^n; xy = b^(m+n) → log(xy) = m + n.' } },
    { q: 'Why is log 0 undefined? What happens to log₂ x as x → 0⁺?', co: '—', k: 'K2',
      a: `No power of a positive base equals 0: ${T(R`b^y > 0`)} for every y, so ${T(R`b^y = 0`)} has no solution. <span class="mk">1 mark</span> As x → 0⁺, ${T(R`\log_2 x \to -\infty`)} (e.g. log₂ 2⁻ᵏ = −k). <span class="mk">1 mark</span>`,
      tg: { q: 'log 0 yen undefined? x → 0⁺ aagum bodhu log₂ x enna aagum?', a: 'b^y eppovum positive, 0 aagaadhu. x-a paadhi paadhi aakka log −1, −2, … → −∞.' } },
    { q: 'Why is the logarithm of a number between 0 and 1 negative? Give an example.', co: '—', k: 'K2',
      a: `For b > 1, ${T(R`b^y < 1`)} only when y < 0, because ${T(R`b^0 = 1`)} and b^y increases with y. <span class="mk">1 mark</span> Example: ${T(R`\log_2 0.25 = \log_2 2^{-2} = -2`)}. <span class="mk">1 mark</span>`,
      tg: { q: '0-kkum 1-kkum naduvula irukura number-oda log yen negative?', a: 'b⁰ = 1, so 1-a vida chinna number-ku negative exponent venum. log₂ 0.25 = −2.' } },
    { q: 'State the change-of-base formula and use it to find log₂ 10, given log₁₀ 2 = 0.3010.', co: '—', k: 'K3',
      a: `${T(R`\log_b x = \dfrac{\log_a x}{\log_a b}`)} <span class="mk">1 mark</span> ${T(R`\log_2 10 = \dfrac{\log_{10} 10}{\log_{10} 2} = \dfrac{1}{0.3010} = 3.322`)} <span class="mk">1 mark</span>`,
      tg: { q: 'Change-of-base formula solli log₂ 10 kandupidinga.', a: 'log_b x = log_a x / log_a b. log₂ 10 = 1 / 0.3010 = 3.322.' } },
    { q: 'What is the natural logarithm? What is ln e and ln 1?', co: '—', k: 'K1',
      a: `The natural log ${T(R`\ln x = \log_e x`)} uses the base ${T(R`e = 2.71828\ldots`)}. <span class="mk">1 mark</span> ${T(R`\ln e = 1`)} (since e¹ = e) and ${T(R`\ln 1 = 0`)} (since e⁰ = 1). <span class="mk">1 mark</span>`,
      tg: { q: 'Natural logarithm enna? ln e, ln 1 enna?', a: 'Base e = 2.71828 log. ln e = 1, ln 1 = 0.' } },
    { q: 'Find the minimum number of yes/no questions needed to identify one item out of 1000 equally likely items.', co: '—', k: 'K3',
      a: `${T(R`q = \lceil \log_2 1000 \rceil = \lceil 9.966 \rceil = 10`)} <span class="mk">1 mark</span> Check: ${T(R`2^9 = 512 < 1000 \le 1024 = 2^{10}`)}. <span class="mk">1 mark</span>`,
      tg: { q: '1000 items-la onna kandupidikka minimum yes/no questions?', a: 'log₂ 1000 = 9.966, mela round → 10; 2⁹ = 512 < 1000 ≤ 1024 check.' } },
    { q: 'Define self-information. Find the self-information of an event with probability 1/16.', co: '—', k: 'K2',
      a: `Self-information (surprise) of an outcome with probability p: ${T(R`I(p) = -\log_2 p`)} bits. <span class="mk">1 mark</span> ${T(R`I(\tfrac{1}{16}) = \log_2 16 = 4 \text{ bits}`)}. <span class="mk">1 mark</span>`,
      tg: { q: 'Self-information define panni 1/16 chance event-ku kandupidinga.', a: 'I(p) = −log₂ p bits. I(1/16) = log₂ 16 = 4 bits.' } },
    { q: 'What is a bit? How many bits are needed to store one of 120 roll numbers?', co: '—', k: 'K2',
      a: `A bit is the information in one fair yes/no answer (I(½) = 1). <span class="mk">1 mark</span> ${T(R`\lceil \log_2 120 \rceil = \lceil 6.907 \rceil = 7`)} bits (2⁷ = 128 ≥ 120). <span class="mk">1 mark</span>`,
      tg: { q: 'Bit enna? 120 roll numbers-la onna store panna evlo bits?', a: 'Oru fair yes/no answer-oda information = 1 bit. ⌈log₂ 120⌉ = 7 bits.' } },
    { q: 'Why is 0 · log 0 taken as 0 in entropy calculations?', co: '—', k: 'K2',
      a: `Because ${T(R`\lim_{p \to 0^+} p\log p = 0`)} (by L'Hôpital: ${T(R`\frac{\ln p}{1/p} \to \frac{1/p}{-1/p^2} = -p \to 0`)}). <span class="mk">1 mark</span> Meaning: an outcome that never happens adds no average surprise; in code such terms are skipped. <span class="mk">1 mark</span>`,
      tg: { q: 'Entropy-la 0 · log 0 yen 0 nu eduthukrom?', a: 'p log p limit p → 0-la 0 (L\'Hôpital). Nadakkaadha outcome surprise add pannaadhu; code-la skip.' } },
    { q: 'Simplify log₂(8 × 32) using the log rules.', co: '—', k: 'K3',
      a: `${T(R`\log_2(8 \times 32) = \log_2 8 + \log_2 32`)} <span class="mk">1 mark</span> ${T(R`= 3 + 5 = 8`)} (check: 8 × 32 = 256 = 2⁸). <span class="mk">1 mark</span>`,
      tg: { q: 'log₂(8 × 32)-a log rules vechu simplify pannunga.', a: 'Product rule: 3 + 5 = 8; 256 = 2⁸ check.' } },
    { q: 'Given log₁₀ 2 = 0.3010 and log₁₀ 3 = 0.4771, find log₁₀ 72.', co: '—', k: 'K3',
      a: `${T(R`72 = 2^3 \times 3^2 \Rightarrow \log_{10} 72 = 3\log_{10} 2 + 2\log_{10} 3`)} <span class="mk">1 mark</span> ${T(R`= 0.9030 + 0.9542 = 1.8572`)} <span class="mk">1 mark</span>`,
      tg: { q: 'log₁₀ 72 kandupidinga.', a: '72 = 2³ × 3² → 3(0.3010) + 2(0.4771) = 1.8572.' } },
    { q: 'What do math.log(x), math.log2(x), math.log10(x) and math.log(x, b) compute in Python?', co: '—', k: 'K1',
      a: `<code>math.log(x)</code> = ln x (base e); <code>math.log2(x)</code> = log₂ x; <span class="mk">1 mark</span> <code>math.log10(x)</code> = log₁₀ x; <code>math.log(x, b)</code> = log_b x (computed as ln x / ln b). <span class="mk">1 mark</span>`,
      tg: { q: 'Python-la indha naalu functions enna kandupidikkum?', a: 'math.log = ln; log2 = base 2; log10 = base 10; log(x, b) = base b (ln x / ln b).' } },
    { q: 'Why does int(math.log(1000, 10)) give 2 in Python? How do you avoid it?', co: '—', k: 'K2',
      a: `math.log(1000, 10) is computed as ln 1000 / ln 10 in floating point = 2.9999999999999996, and int() truncates to 2. <span class="mk">1 mark</span> Use <code>math.log10(1000)</code> (exact 3.0) or <code>round(…)</code>; never compare floats with ==. <span class="mk">1 mark</span>`,
      tg: { q: 'int(math.log(1000, 10)) yen 2 kudukkudhu? Epdi thavirkkalaam?', a: 'Floating point → 2.9999999999999996, int() vettidum. math.log10 illa round() use pannunga.' } },
    { q: 'What happens when you compute math.log2(0) and numpy.log2(0) in Python?', co: '—', k: 'K2',
      a: `<code>math.log2(0)</code> raises <b>ValueError</b> (math domain error) because 0 is outside the domain. <span class="mk">1 mark</span> <code>numpy.log2(0)</code> returns <code>-inf</code> with a RuntimeWarning (and log of a negative gives <code>nan</code>). <span class="mk">1 mark</span>`,
      tg: { q: 'math.log2(0), numpy.log2(0) enna aagum?', a: 'math → ValueError; numpy → -inf + warning (negative → nan).' } },
    { q: 'An earthquake of magnitude 7 is compared with one of magnitude 5. How many times larger is the shaking amplitude?', co: '—', k: 'K3',
      a: `${T(R`M = \log_{10}(A/A_0) \Rightarrow \frac{A_1}{A_2} = 10^{M_1 - M_2}`)} <span class="mk">1 mark</span> ${T(R`= 10^{7-5} = 100`)} times (energy ≈ 10³ = 1000 times). <span class="mk">1 mark</span>`,
      tg: { q: 'Magnitude 7 vs 5: amplitude evlo madangu?', a: 'Log₁₀ scale: ratio = 10^(7−5) = 100.' } },
    { q: 'A sound is 1000 times more intense than a reference sound. Find its level in decibels.', co: '—', k: 'K3',
      a: `${T(R`L = 10\log_{10}\frac{I}{I_0}`)} <span class="mk">1 mark</span> ${T(R`= 10\log_{10} 1000 = 10 \times 3 = 30 \text{ dB}`)} <span class="mk">1 mark</span>`,
      tg: { q: '1000 madangu intensity sound-oda decibel level?', a: 'L = 10 log₁₀(1000) = 30 dB.' } },
    { q: 'Why does the graph of log₂ x grow slowly? Support with numbers.', co: '—', k: 'K2',
      a: `Because ${T(R`\log_2(2x) = 1 + \log_2 x`)}: x must <b>double</b> for the log to rise by just 1. <span class="mk">1 mark</span> log₂ 1024 = 10, log₂ 10⁶ = 19.93: a million needs only about 20. <span class="mk">1 mark</span>`,
      tg: { q: 'log₂ x graph yen mella valarudhu?', a: 'Double panna +1 dhaan. 1024 → 10, 10 lakh → 19.93.' } },
    { q: 'Express entropy as an average surprise and compute it for a fair coin.', co: '—', k: 'K2',
      a: `${T(R`H = \sum_i p_i\,I(p_i) = -\sum_i p_i \log_2 p_i`)} <span class="mk">1 mark</span> Fair coin: ${T(R`H = \tfrac12(1) + \tfrac12(1) = 1 \text{ bit}`)}. <span class="mk">1 mark</span>`,
      tg: { q: 'Entropy-a average surprise-aa ezhudhi fair coin-ku kandupidinga.', a: 'H = Σ p · (−log₂ p). Fair coin: ½ + ½ = 1 bit.' } },
  ],
  partB: [
    { q: 'Define the logarithm. State and prove the product, quotient, power and change-of-base rules from the laws of exponents. Illustrate each rule with a numerical example.', marks: 13, co: '—', k: 'K2',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">2 marks</span> ${T(R`\log_b x = y \iff b^y = x`)}, ${T(R`b > 0,\ b \ne 1,\ x > 0`)}. Let ${T(R`m = \log_b x,\ n = \log_b y`)}, so ${T(R`x = b^m,\ y = b^n`)}.</li>
        <li><b>Product</b> <span class="mk">2 marks</span> ${T(R`xy = b^m b^n = b^{m+n} \Rightarrow \log_b(xy) = \log_b x + \log_b y`)}. Example ${T(R`\log_2(8 \cdot 32) = 3 + 5 = 8`)}.</li>
        <li><b>Quotient</b> <span class="mk">2 marks</span> ${T(R`\frac{x}{y} = b^{m-n} \Rightarrow \log_b\frac{x}{y} = \log_b x - \log_b y`)}. Example ${T(R`\log_2\frac{64}{4} = 6 - 2 = 4`)}.</li>
        <li><b>Power</b> <span class="mk">2 marks</span> ${T(R`x^k = (b^m)^k = b^{km} \Rightarrow \log_b x^k = k\log_b x`)}. Example ${T(R`\log_2 8^5 = 15`)}.</li>
        <li><b>Change of base</b> <span class="mk">3 marks</span> Let ${T(R`y = \log_b x`)}, so ${T(R`b^y = x`)}; take log_a: ${T(R`y\log_a b = \log_a x \Rightarrow \log_b x = \frac{\log_a x}{\log_a b}`)}. Example ${T(R`\log_2 50 = \frac{3.9120}{0.6931} = 5.644`)}.</li>
        <li><b>Special cases</b> <span class="mk">2 marks</span> ${T(R`\log_b 1 = 0`)} (b⁰ = 1), ${T(R`\log_b b = 1`)}, and log of x ≤ 0 is undefined.</li></ol>`,
      tg: { q: 'Logarithm define panni naalu rules-ayum exponent laws-la irundhu prove panni ovvonnukkum example kudunga.', a: 'Plan: definition + conditions → m, n = logs, x = b^m, y = b^n → product (add exponents) → quotient (subtract) → power (multiply) → change of base (b^y = x, log_a edu) → ovvonnukkum oru number example → special cases log 1 = 0, log b = 1.' } },
    { q: 'Explain the three commonly used bases (2, 10 and e). Derive the factors to convert between them and compute log₂ 50, log₁₀ 50 and ln 50, showing that they are consistent. Sketch the three curves.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Bases</b> <span class="mk">3 marks</span> log₂: doublings, bits, entropy; log₁₀: powers of ten, decibels, Richter, pH; ln: base e = 2.71828, calculus and ML losses (nats).</li>
        <li><b>Conversion</b> <span class="mk">3 marks</span> ${T(R`\log_2 x = \frac{\ln x}{\ln 2} = 1.4427\ln x,\qquad \log_2 x = \frac{\log_{10} x}{\log_{10} 2} = 3.3219\log_{10} x`)}; ${T(R`1 \text{ nat} = 1.4427 \text{ bits}`)}.</li>
        <li><b>Values</b> <span class="mk">4 marks</span> ${T(R`\ln 50 = 3.9120,\ \log_{10} 50 = 1.6990`)}; ${T(R`\log_2 50 = 3.9120 \times 1.4427 = 5.644 = 1.6990 \times 3.3219`)}.</li>
        <li><b>Sketch</b> <span class="mk">3 marks</span> All three pass through (1, 0), are increasing and concave, negative for 0 &lt; x &lt; 1, undefined for x ≤ 0; log₂ is the steepest, log₁₀ the flattest; log_b b = 1 marks (2, 1), (e, 1), (10, 1).</li></ol>`,
      tg: { q: 'Base 2, 10, e explain panni conversion factors derive panni log 50 moonu base-layum kandupidinga; curves sketch pannunga.', a: 'Plan: moonu bases enga use → change of base-la irundhu 1.4427, 3.3219 → ln 50 = 3.9120, log₁₀ 50 = 1.6990, log₂ 50 = 5.644 (rendu vazhiyilayum) → sketch: (1, 0) common, log₂ steep, x ≤ 0 illa.' } },
    { q: 'Show that the minimum number of yes/no questions needed to identify one of N equally likely items is ⌈log₂ N⌉. Illustrate with N = 64 and N = 120, and relate it to the number of bits needed to store an item.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Upper bound (a strategy)</b> <span class="mk">3 marks</span> Ask "is it in the first half?" each time (binary search). After q questions at most ${T(R`\lceil N/2^q \rceil`)} items remain; this is 1 when ${T(R`2^q \ge N`)}.</li>
        <li><b>Lower bound</b> <span class="mk">3 marks</span> q yes/no answers produce at most ${T(R`2^q`)} different answer patterns, so they can separate at most 2^q items: we need ${T(R`2^q \ge N \iff q \ge \log_2 N`)}.</li>
        <li><b>Result</b> <span class="mk">1 mark</span> ${T(R`q_{\min} = \lceil \log_2 N \rceil`)}.</li>
        <li><b>N = 64</b> <span class="mk">2 marks</span> 64 → 32 → 16 → 8 → 4 → 2 → 1: 6 questions = log₂ 64. Example secret 37: &gt;32 Y, &gt;48 N, &gt;40 N, &gt;36 Y, &gt;38 N, &gt;37 N → 37.</li>
        <li><b>N = 120</b> <span class="mk">2 marks</span> ${T(R`\log_2 120 = 6.907`)}, ${T(R`2^6 = 64 < 120 \le 128`)}: 7 questions (120 → 60 → 30 → 15 → 8 → 4 → 2 → 1).</li>
        <li><b>Bits</b> <span class="mk">2 marks</span> Each answer is one bit; the answer pattern is a binary code. So ⌈log₂ N⌉ bits store one of N items (7 bits for 120 roll numbers, 10 bits for 1000).</li></ol>`,
      tg: { q: '1 of N kandupidikka minimum yes/no questions ⌈log₂ N⌉ nu kaattunga; N = 64, 120 udhaaranam; bits-oda relate pannunga.', a: 'Plan: strategy (binary search, 2^q ≥ N podhum) → lower bound (q answers → 2^q patterns) → ⌈log₂ N⌉ → 64: 6 halvings + secret 37 trace → 120: 6.907 → 7 → ovvoru answer = 1 bit, so ⌈log₂ N⌉ bits store.' } },
    { q: 'Define self-information. Explain why it must be a logarithm (state the required properties). Compute the surprise of: a fair coin landing heads, a die showing 6, a lucky guess of one roll number out of 64, and a certain event. Hence define entropy as average surprise.', marks: 13, co: '—', k: 'K2',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">2 marks</span> ${T(R`I(p) = -\log_2 p = \log_2\frac1p`)} bits, for an outcome of probability p.</li>
        <li><b>Properties</b> <span class="mk">4 marks</span> (a) a certain event gives no information: I(1) = 0; (b) rarer → larger: I decreases as p increases; (c) independent events add: ${T(R`I(pq) = I(p) + I(q)`)}. Only a logarithm turns a product into a sum (product rule); the minus sign makes it positive; base 2 gives I(½) = 1 bit.</li>
        <li><b>Values</b> <span class="mk">4 marks</span> coin ${T(R`I(\tfrac12) = 1`)}; die ${T(R`I(\tfrac16) = \log_2 6 = 2.585`)}; roll number ${T(R`I(\tfrac{1}{64}) = 6`)}; certain ${T(R`I(1) = 0`)} bits.</li>
        <li><b>Entropy</b> <span class="mk">3 marks</span> ${T(R`H = \sum_i p_i I(p_i) = -\sum_i p_i\log_2 p_i`)}, with 0·log 0 = 0. Fair coin 1 bit; 64 equal outcomes 6 bits = log₂ 64; bag (¾, ¼) 0.811 bits.</li></ol>`,
      tg: { q: 'Self-information define panni yen log nu properties-oda explain panni sila events-ku surprise kandupidinga; entropy-a average surprise-aa define pannunga.', a: 'Plan: I(p) = −log₂ p → moonu properties (sure → 0, rare → adhigam, independent → add) → log dhaan product-a sum aakkum, minus, base 2 → values 1, 2.585, 6, 0 → H = Σ p I(p), examples 1, 6, 0.811.' } },
    { q: 'Discuss the domain and special values of the logarithm: log 1, log b, numbers between 0 and 1, log 0 and negative numbers. Prove that lim(p→0⁺) p·log₂ p = 0 and explain its use in information theory.', marks: 13, co: '—', k: 'K2',
      a: `<ol>
        <li><b>Domain</b> <span class="mk">2 marks</span> ${T(R`x > 0`)}: b^y is always positive, so log of 0 or a negative number is undefined (Python: ValueError).</li>
        <li><b>Special values</b> <span class="mk">3 marks</span> ${T(R`\log_b 1 = 0`)}, ${T(R`\log_b b = 1`)}, ${T(R`0 < x < 1 \Rightarrow \log_b x < 0`)} (e.g. log₂ ⅛ = −3), and ${T(R`\log_2 x \to -\infty`)} as x → 0⁺ (log₂ 2⁻ᵏ = −k).</li>
        <li><b>Table</b> <span class="mk">2 marks</span> p = 0.1, 0.01, 0.001: p log₂ p = −0.3322, −0.0664, −0.00997 → 0.</li>
        <li><b>Proof</b> <span class="mk">4 marks</span> ${T(R`p\ln p = \frac{\ln p}{1/p}`)} (form −∞/∞); L'Hôpital: ${T(R`\frac{1/p}{-1/p^2} = -p \to 0`)}; ${T(R`p\log_2 p = \frac{p\ln p}{\ln 2} \to 0`)}.</li>
        <li><b>Use</b> <span class="mk">2 marks</span> Entropy terms −p log₂ p: an absent class contributes 0, so we define 0·log 0 = 0 and skip p = 0 in code.</li></ol>`,
      tg: { q: 'Log-oda domain, special values discuss panni p·log₂ p limit 0 nu prove panni information theory-la use sollunga.', a: 'Plan: domain x > 0 → log 1 = 0, log b = 1, fractions negative, 0-la −∞ → table → L\'Hôpital proof → entropy-la 0·log 0 = 0, code-la skip.' } },
    { q: 'Sketch the graph of y = log₂ x. State its properties and explain its relation with y = 2^x. Why is its slow growth useful in computing and ML?', marks: 13, co: '—', k: 'K2',
      a: `<ol>
        <li><b>Sketch</b> <span class="mk">3 marks</span> points (⅛, −3), (½, −1), (1, 0), (2, 1), (4, 2), (8, 3), (16, 4); the y-axis is a vertical asymptote.</li>
        <li><b>Properties</b> <span class="mk">4 marks</span> domain (0, ∞), range all real numbers; x-intercept (1, 0); increasing; concave; negative on (0, 1); ${T(R`\log_2(2x) = 1 + \log_2 x`)}.</li>
        <li><b>Inverse of 2^x</b> <span class="mk">3 marks</span> ${T(R`2^{\log_2 x} = x`)}, ${T(R`\log_2 2^x = x`)}; the graphs are mirror images in y = x: (3, 8) ↔ (8, 3).</li>
        <li><b>Slow growth</b> <span class="mk">3 marks</span> log₂ 1024 = 10, log₂ 10⁶ ≈ 20: binary search, balanced trees and decision-tree depth need only about log₂ N steps; logs also keep tiny products of probabilities readable (sum of logs).</li></ol>`,
      tg: { q: 'y = log₂ x sketch panni properties, 2^x-oda relation, mella valarchi yen useful nu explain pannunga.', a: 'Plan: points table, asymptote → domain, range, intercept, increasing, concave → inverse, mirror in y = x → 1024 → 10, million → 20, binary search / tree depth.' } },
    { q: 'Write Python functions log_base(x, b), questions(n) and surprise(p) with proper domain checks. Explain the math module functions used, the floating-point issue with math.log(x, b), and how NumPy handles arrays and invalid inputs. Show the outputs for sample inputs.', marks: 15, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Code</b> <span class="mk">5 marks</span><pre>import math
def log_base(x, b):
    if x &lt;= 0 or b &lt;= 0 or b == 1:
        return None
    return math.log(x) / math.log(b)
def questions(n):
    return 0 if n &lt;= 1 else math.ceil(math.log2(n))
def surprise(p):
    if not 0 &lt; p &lt;= 1:
        return None
    return -math.log2(p)</pre></li>
        <li><b>Functions</b> <span class="mk">3 marks</span> math.log (ln, or base b with 2 arguments), math.log2, math.log10, math.ceil (round up).</li>
        <li><b>Outputs</b> <span class="mk">3 marks</span> log_base(50, 2) = 5.6439, log_base(0, 2) = None, questions(100) = 7, questions(64) = 6, surprise(1/8) = 3.0.</li>
        <li><b>Floating point</b> <span class="mk">2 marks</span> math.log(1000, 10) = 2.9999999999999996 (int → 2); use math.log10 or round, compare with math.isclose.</li>
        <li><b>NumPy</b> <span class="mk">2 marks</span> np.log2(np.array([1, 2, 8])) = [0. 1. 3.] in one call; log of 0 gives -inf and of a negative number nan, with warnings instead of errors.</li></ol>`,
      tg: { q: 'Domain checks-oda log_base, questions, surprise functions ezhudhi math functions, floating-point issue, NumPy behaviour explain panni outputs kaattunga.', a: 'Plan: moonu functions code (x ≤ 0, b = 1, p range check) → math functions list → sample outputs 5.6439, None, 7, 6, 3.0 → 2.9999999999999996 issue → NumPy vectorised, -inf / nan.' } },
    { q: 'Explain how logarithmic scales are used for earthquake magnitude, sound level and pH. Compute: (i) the amplitude and energy ratios of earthquakes of magnitude 7.7 and 6.9; (ii) the dB levels of sounds 10³, 10⁶ and 10⁹ times the reference; (iii) the pH when [H⁺] = 10⁻³.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Why log scales</b> <span class="mk">3 marks</span> quantities span many powers of ten; log₁₀ turns "× 10" into "+ 1".</li>
        <li><b>Earthquakes</b> <span class="mk">4 marks</span> ${T(R`M = \log_{10}(A/A_0)`)}; ${T(R`\frac{A_1}{A_2} = 10^{0.8} = 6.31`)}; energy ${T(R`10^{1.5 \times 0.8} = 10^{1.2} = 15.85`)} times.</li>
        <li><b>Decibels</b> <span class="mk">4 marks</span> ${T(R`L = 10\log_{10}(I/I_0)`)}: 30, 60, 90 dB; doubling adds ${T(R`10\log_{10}2 = 3.01`)} dB; 20 dB more = 100 × intensity.</li>
        <li><b>pH</b> <span class="mk">2 marks</span> ${T(R`\text{pH} = -\log_{10}10^{-3} = 3`)} (acidic); water 10⁻⁷ → pH 7.</li></ol>`,
      tg: { q: 'Earthquake, sound, pH log scales explain panni sila values kandupidinga.', a: 'Plan: yen log scale (× 10 → + 1) → M formula, 10^0.8 = 6.31, 10^1.2 = 15.85 → dB formula, 30/60/90, +3 dB double → pH 3.' } },
    { q: 'Given log₁₀ 2 = 0.3010 and log₁₀ 3 = 0.4771, find (i) log₁₀ 6 (ii) log₁₀ 1.5 (iii) log₁₀ 72 (iv) log₂ 3 (v) log₂ 72 (vi) log₁₀ 0.0012. State the rule used at each step.', marks: 13, co: '—', k: 'K3',
      a: `<ol>
        <li><b>(i)</b> <span class="mk">2 marks</span> product: ${T(R`\log 6 = 0.3010 + 0.4771 = 0.7781`)}</li>
        <li><b>(ii)</b> <span class="mk">2 marks</span> quotient: ${T(R`\log 1.5 = \log\tfrac32 = 0.4771 - 0.3010 = 0.1761`)}</li>
        <li><b>(iii)</b> <span class="mk">2 marks</span> product + power: ${T(R`\log 72 = 3(0.3010) + 2(0.4771) = 1.8572`)}</li>
        <li><b>(iv)</b> <span class="mk">2 marks</span> change of base: ${T(R`\log_2 3 = \tfrac{0.4771}{0.3010} = 1.5850`)}</li>
        <li><b>(v)</b> <span class="mk">2 marks</span> change of base: ${T(R`\log_2 72 = \tfrac{1.8572}{0.3010} = 6.1701`)} (exact 6.1699)</li>
        <li><b>(vi)</b> <span class="mk">3 marks</span> ${T(R`0.0012 = 12 \times 10^{-4}`)}: ${T(R`\log 12 = 2(0.3010) + 0.4771 = 1.0791`)}, so ${T(R`\log 0.0012 = 1.0791 - 4 = -2.9209`)}.</li></ol>`,
      tg: { q: 'log₁₀ 2, log₁₀ 3 kuduthu aaru values kandupidinga, ovvoru step-layum rule sollunga.', a: 'Plan: 6 = 2·3 (product) → 1.5 = 3/2 (quotient) → 72 = 2³·3² (power + product) → log₂ 3, log₂ 72 (change of base) → 0.0012 = 12 × 10⁻⁴ → −2.9209.' } },
    { q: 'Design a program that plays the roll-number guessing game: it finds a secret number from 1 to N with yes/no questions, counts the questions, and compares the count with log₂ N and with the surprise of a lucky first guess. Trace it for N = 64, secret = 37.', marks: 15, co: '—', k: 'K3',
      a: `<ol>
        <li><b>Idea</b> <span class="mk">2 marks</span> binary search keeps a range [low, high] and asks "is it greater than mid?"; every answer halves the range.</li>
        <li><b>Code</b> <span class="mk">5 marks</span><pre>import math
def guess_game(n, secret):
    low, high, count = 1, n, 0
    while low &lt; high:
        mid = (low + high) // 2
        count += 1
        if secret &gt; mid: low = mid + 1
        else: high = mid
    return low, count
print(guess_game(64, 37), math.ceil(math.log2(64)))</pre></li>
        <li><b>Trace</b> <span class="mk">4 marks</span> [1, 64] mid 32: Y → [33, 64]; mid 48: N → [33, 48]; mid 40: N → [33, 40]; mid 36: Y → [37, 40]; mid 38: N → [37, 38]; mid 37: N → [37, 37]. Found 37 in 6 questions.</li>
        <li><b>Comparison</b> <span class="mk">2 marks</span> ${T(R`\lceil \log_2 64 \rceil = 6`)}: the bot meets the lower bound; for N = 100 every secret takes ≤ 7 = ⌈6.644⌉.</li>
        <li><b>Surprise</b> <span class="mk">2 marks</span> a lucky first guess has p = 1/64, ${T(R`I = \log_2 64 = 6`)} bits: exactly the information the 6 answers deliver.</li></ol>`,
      tg: { q: 'Roll-number guessing game program design panni N = 64, secret = 37-ku trace pannunga.', a: 'Plan: binary search idea → code (low, high, mid, count) → 6-step trace 32/48/40/36/38/37 → ⌈log₂ 64⌉ = 6 compare → lucky guess surprise 6 bits = 6 answers-oda information.' } },
  ],
};

/* ---------- formula sheet (notes translated through TG_PH) ---------- */
const FORMULAS = [
  ['Definition', R`\log_b x = y \iff b^y = x \quad (b > 0,\ b \ne 1,\ x > 0)`, 'A logarithm is an exponent. log 1 = 0, log_b b = 1.'],
  ['Product rule', R`\log_b(xy) = \log_b x + \log_b y`, 'Multiplication inside becomes addition outside.'],
  ['Quotient rule', R`\log_b\frac{x}{y} = \log_b x - \log_b y`, 'Division inside becomes subtraction outside.'],
  ['Power rule', R`\log_b(x^k) = k\log_b x`, 'An exponent inside comes out as a multiplier.'],
  ['Change of base', R`\log_b x = \frac{\ln x}{\ln b} = \frac{\log_{10} x}{\log_{10} b}`, 'How a calculator (or math.log(x, b)) finds any base.'],
  ['Yes/no questions (bits)', R`q_{\min} = \lceil \log_2 N \rceil`, 'Questions to find 1 of N items = bits to store one of N values.'],
  ['Self-information', R`I(p) = -\log_2 p = \log_2\frac{1}{p} \ \text{bits}`, 'Surprise of an outcome with probability p. I(1) = 0, I(½) = 1.'],
  ['The 0·log 0 limit', R`\lim_{p\to 0^+} p\log_2 p = 0`, 'So 0·log₂ 0 is taken as 0 in entropy sums.'],
];
const PH_TG = {
  'A logarithm is an exponent. log 1 = 0, log_b b = 1.': 'Logarithm = exponent. log 1 = 0, log_b b = 1.',
  'Multiplication inside becomes addition outside.': 'Ulla multiplication, veliya addition aagum.',
  'Division inside becomes subtraction outside.': 'Ulla division, veliya subtraction aagum.',
  'An exponent inside comes out as a multiplier.': 'Ulla irukura exponent veliya multiplier-aa varum.',
  'How a calculator (or math.log(x, b)) finds any base.': 'Calculator (illa math.log(x, b)) endha base-ayum idhe vazhiyila kandupidikkum.',
  'Questions to find 1 of N items = bits to store one of N values.': 'N items-la onna kandupidikka questions = N values-la onna store panna bits.',
  'Surprise of an outcome with probability p. I(1) = 0, I(½) = 1.': 'p chance outcome-oda surprise. I(1) = 0, I(½) = 1.',
  'So 0·log₂ 0 is taken as 0 in entropy sums.': 'Adhanaala entropy sums-la 0·log₂ 0 = 0 nu eduthukrom.',
};

/* ---------- 2 · Animations ---------- */
const ANIMS = {
  /* NEW WORD: power. Squares double at every step; the exponent counts the doublings */
  powers(el){
    const lines = ['<b>Power</b> = multiply the base again and again', T(R`2^0 = 1`), T(R`2^1 = 2`), T(R`2^2 = 2 \times 2 = 4`), T(R`2^3 = 2 \times 2 \times 2 = 8`), T(R`2^4 = 16`), T(R`2^5 = 32`), T(R`2^6 = 64`), T(R`\text{reverse: } 2^{\,?} = 64 \Rightarrow \log_2 64 = 6`)];
    const pic = (n, note) => `<div class="pickrow"><div><div class="lhead">${L2(`2 to the power ${n}`, `2-oda power ${n}`)}</div>${dots(Math.pow(2, n))}</div><div class="smeter" style="max-width:220px"><div class="lhead">${L2('Count', 'Ennikkai')}</div><div class="smv">${Math.pow(2, n)}</div><div class="stepinfo">${note}</div></div></div>`;
    const N = (v, calc, hot) => lv('n', L2('exponent: how many 2s are multiplied', 'exponent: evlo 2-s multiply aagudhu'), v, calc, hot);
    const P = (v, calc, hot) => lv('2ⁿ', L2('the power: how many squares', 'power: evlo squares'), v, calc, hot);
    const frames = [
      { pic: pic(0, L2('no multiplication yet', 'innum multiply illa')), upto: 2, on: 1, vars: [N('0', L2('start', 'start')), P('1', '2⁰ = 1', true)],
        cap: ['Start with <b>1</b> square. That is 2⁰ = 1: zero 2s multiplied.', '<b>1</b> square-la start pannrom. Adhu 2⁰ = 1: zero 2-s multiply.'] },
      { pic: pic(1, '1 × 2'), upto: 3, on: 2, vars: [N('1', '0 + 1'), P('2', '1 × 2', true)],
        cap: ['Double it: <b>2</b> squares = 2¹. The exponent went up by <b>1</b>.', 'Double pannunga: <b>2</b> squares = 2¹. Exponent <b>1</b> yeriyadhu.'] },
      { pic: pic(2, '2 × 2'), upto: 4, on: 3, vars: [N('2', '1 + 1'), P('4', '2 × 2', true)],
        cap: ['Double again: <b>4</b> = 2².', 'Thirumba double: <b>4</b> = 2².'] },
      { pic: pic(3, '4 × 2'), upto: 5, on: 4, vars: [N('3', '2 + 1'), P('8', '4 × 2', true)],
        cap: ['<b>8</b> = 2³. Three 2s multiplied.', '<b>8</b> = 2³. Moonu 2-s multiply.'] },
      { pic: pic(4, '8 × 2'), upto: 6, on: 5, vars: [N('4', '3 + 1'), P('16', '8 × 2', true)],
        cap: ['<b>16</b> = 2⁴. Notice: the number doubles, but the exponent only adds 1.', '<b>16</b> = 2⁴. Gavaninga: number double aagudhu, aana exponent 1 dhaan add aagudhu.'] },
      { pic: pic(5, '16 × 2'), upto: 7, on: 6, vars: [N('5', '4 + 1'), P('32', '16 × 2', true)],
        cap: ['<b>32</b> = 2⁵.', '<b>32</b> = 2⁵.'] },
      { pic: pic(6, '32 × 2'), upto: 8, on: 7, vars: [N('6', '5 + 1'), P('64', '32 × 2', true)],
        cap: ['<b>64</b> = 2⁶: as many squares as students in our class.', '<b>64</b> = 2⁶: namma class students alavukku squares.'] },
      { pic: pic(6, L2('64 squares: how many doublings?', '64 squares: evlo doublings?')), upto: 9, on: 8, vars: [P('64', L2('given', 'kuduthadhu')), lv('log₂ 64', L2('the exponent we need = the logarithm', 'venumgira exponent = logarithm'), '6', L2('count the doublings', 'doublings-a ennunga'), true)],
        cap: ['Now ask it <b>backwards</b>: "2 to what power is 64?" Count the doublings: 6. That reverse question is the <b>logarithm</b>: log₂ 64 = 6.', 'Ippo <b>reverse</b>-aa kelunga: "2-oda endha power 64?" Doublings ennunga: 6. Indha reverse question dhaan <b>logarithm</b>: log₂ 64 = 6.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The working', 'Working'), speed: 3000 });
  },

  /* NEW WORD: logarithm. The guessing game: each yes/no answer halves 64 roll numbers; 6 questions = log2 64 */
  halving(el){
    const S = [[1, 64, null, null], [33, 64, 32, true], [33, 48, 48, false], [33, 40, 40, false], [37, 40, 36, true], [37, 38, 38, false], [37, 37, 37, false]];
    const lines = ['<b>Halve the list with every question</b>', T(R`N = 64 = 2^6 \text{ roll numbers}`)].concat(S.slice(1).map(([lo, hi, mid, yes], i) => `Q${i + 1}: &gt; ${mid}? <b>${yes ? 'Yes' : 'No'}</b> → ${lo === hi ? lo : lo + '–' + hi} (${hi - lo + 1} left)`), [T(R`\text{questions} = 6 = \log_2 64`)]);
    const pic = (k, ask) => `<div><div class="lhead">${ask}</div>${strip(S[k][0], S[k][1], k === 6 ? 37 : null)}</div>`;
    const frames = [
      { pic: pic(0, L2('All 64 roll numbers are possible. The secret is 37 (only your friend knows).', '64 roll numbers-um possible. Secret 37 (friend-ku mattum theriyum).')), upto: 2, on: 1, vars: [lv('low', L2('smallest number still possible', 'innum possible-aana chinna number'), '1', L2('start', 'start')), lv('high', L2('largest number still possible', 'innum possible-aana periya number'), '64', L2('start', 'start')), lv('left', L2('numbers still possible', 'innum possible numbers'), '64', 'high − low + 1', true), lv('q', L2('questions asked', 'ketta questions'), '0', L2('start', 'start'))],
        cap: ['64 roll numbers, all green (all still possible). We ask "Is it greater than the middle?" each time.', '64 roll numbers, ellame green (ellame innum possible). Ovvoru thadavaiyum "Naduvula irukuradha vida adhigama?" nu kekkurom.'] },
    ];
    S.slice(1).forEach(([lo, hi, mid, yes], i) => {
      frames.push({ pic: pic(i + 1, L2(`Q${i + 1}: Is it greater than ${mid}? ${yes ? 'Yes' : 'No'}.`, `Q${i + 1}: ${mid}-a vida adhigama? ${yes ? 'Aamaa' : 'Illa'}.`)), upto: i + 3, on: i + 2,
        vars: [lv('mid', L2('the middle number we ask about', 'naama kekkura nadu number'), String(mid), `(${S[i][0]} + ${S[i][1]}) // 2`), lv('low', L2('smallest number still possible', 'innum possible-aana chinna number'), String(lo), yes ? `mid + 1 = ${mid + 1}` : L2('unchanged', 'maaradhu')), lv('high', L2('largest number still possible', 'innum possible-aana periya number'), String(hi), yes ? L2('unchanged', 'maaradhu') : `mid = ${mid}`), lv('left', L2('numbers still possible', 'innum possible numbers'), String(hi - lo + 1), `${S[i][1] - S[i][0] + 1} ÷ 2`, true), lv('q', L2('questions asked', 'ketta questions'), String(i + 1), `${i} + 1`)],
        cap: hi === lo ? ['Only <b>37</b> is left after <b>6</b> questions. 64 → 32 → 16 → 8 → 4 → 2 → 1: six halvings.', '<b>6</b> questions-ku appuram <b>37</b> mattum meedhi. 64 → 32 → 16 → 8 → 4 → 2 → 1: aaru thadava paadhi.']
          : [`"${yes ? 'Yes' : 'No'}" throws away the ${yes ? 'lower' : 'upper'} half. <b>${hi - lo + 1}</b> numbers left (half of ${S[i][1] - S[i][0] + 1}).`, `"${yes ? 'Aamaa' : 'Illa'}" ${yes ? 'keezh' : 'mel'} paadhiya thookki podudhu. <b>${hi - lo + 1}</b> numbers meedhi (${S[i][1] - S[i][0] + 1}-la paadhi).`] });
    });
    frames.push({ pic: pic(6, L2('Found!', 'Kandupidichaachu!')), upto: 9, on: 8, vars: [lv('N', L2('roll numbers at the start', 'start-la roll numbers'), '64', '2⁶'), lv('q', L2('questions needed', 'venumgira questions'), '6', 'log₂ 64', true)],
      cap: ['The number of questions is the number of halvings from 64 to 1, which is the number of 2s that multiply to 64: <b>log₂ 64 = 6</b>. That is what a logarithm counts.', 'Questions ennikkai = 64-la irundhu 1 varaikkum evlo thadava paadhi = 64 vara evlo 2-s multiply: <b>log₂ 64 = 6</b>. Logarithm ennuradhu idhu dhaan.'] });
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The questions', 'Questions'), speed: 3200 });
  },

  /* the graph of log2 x: doubling x adds 1; fractions are negative */
  loggraph(el){
    const lines = ['<b>Points on y = log₂ x</b>', T(R`\log_2 1 = 0`), T(R`\log_2 2 = 1`), T(R`\log_2 4 = 2`), T(R`\log_2 8 = 3`), T(R`\log_2 16 = 4`), T(R`\log_2 \tfrac12 = -1,\ \ \log_2 \tfrac18 = -3`), T(R`\log_2 1024 = 10,\ \ \log_2 10^6 = 19.93`)];
    const pic = note => `<div class="pickrow"><div class="miniplot"><div class="lhead">y = log₂ x</div><div class="mp"></div></div><div class="stepinfo" style="max-width:220px">${note}</div></div>`;
    const mini = pts => host => MK.plot(host.querySelector('.mp'), { x: [0, 17], y: [-3.5, 4.5], w: 360, h: 220, xlabel: 'x', ylabel: 'log₂ x', fns: [{ f: x => x > 0 ? Math.log2(x) : NaN, color: '#2e44b8', width: 3 }], points: pts });
    const P = v => ({ x: v, y: Math.log2(v), label: `(${v < 1 ? (v === 0.5 ? '½' : '⅛') : v}, ${Math.log2(v)})` });
    const X = (v, calc, hot) => lv('x', L2('the input number', 'input number'), v, calc, hot), Y = (v, calc, hot) => lv('log₂ x', L2('how many doublings of 1 reach x', '1-a evlo thadava double panna x'), v, calc, hot);
    const frames = [
      { pic: pic(L2('x = 1: no doubling needed.', 'x = 1: double venaam.')), after: mini([P(1)]), upto: 2, on: 1, vars: [X('1', '2⁰'), Y('0', '2⁰ = 1', true)], cap: ['Start at <b>(1, 0)</b>: 2⁰ = 1, so log₂ 1 = 0. Every log curve passes here.', '<b>(1, 0)</b>-la start: 2⁰ = 1, so log₂ 1 = 0. Ella log curve-um inga pogum.'] },
      { pic: pic(L2('x = 2: one doubling.', 'x = 2: oru double.')), after: mini([P(1), P(2)]), upto: 3, on: 2, vars: [X('2', '1 × 2'), Y('1', '0 + 1', true)], cap: ['x = 2: one doubling, height 1.', 'x = 2: oru double, height 1.'] },
      { pic: pic(L2('x = 4: x moved 2 to the right for +1.', 'x = 4: +1-ku x 2 right-la nagarndhadhu.')), after: mini([P(1), P(2), P(4)]), upto: 4, on: 3, vars: [X('4', '2 × 2'), Y('2', '1 + 1', true)], cap: ['x = 4: height 2. To climb 1 more, x had to move <b>2</b> steps right.', 'x = 4: height 2. Innum 1 yera x <b>2</b> steps right poganum.'] },
      { pic: pic(L2('x = 8: x moved 4 for +1.', 'x = 8: +1-ku x 4 nagarndhadhu.')), after: mini([P(1), P(2), P(4), P(8)]), upto: 5, on: 4, vars: [X('8', '4 × 2'), Y('3', '2 + 1', true)], cap: ['x = 8: height 3. Now x moved <b>4</b> steps for the same +1.', 'x = 8: height 3. Adhe +1-ku ippo x <b>4</b> steps nagarndhadhu.'] },
      { pic: pic(L2('x = 16: x moved 8 for +1.', 'x = 16: +1-ku x 8 nagarndhadhu.')), after: mini([P(1), P(2), P(4), P(8), P(16)]), upto: 6, on: 5, vars: [X('16', '8 × 2'), Y('4', '3 + 1', true)], cap: ['x = 16: height 4. Each +1 costs <b>double</b> the x. That is why the curve bends over and grows slowly.', 'x = 16: height 4. Ovvoru +1-kkum x <b>double</b> aaganum. Adhanaala dhaan curve valanju mella valarudhu.'] },
      { pic: pic(L2('Between 0 and 1 the curve is below the axis.', '0-kkum 1-kkum naduvula curve axis-ku keezha.')), after: mini([P(1), P(0.5), P(0.125)]), upto: 7, on: 6, vars: [X('½, ⅛', '2⁻¹, 2⁻³'), Y('−1, −3', L2('negative exponents', 'negative exponents'), true)], cap: ['Halving below 1 goes <b>down</b>: ½ → −1, ⅛ → −3. Near 0 the curve dives to −∞; x = 0 is never reached.', '1-ku keezha paadhi aakkuna <b>keezha</b> pogum: ½ → −1, ⅛ → −3. 0 kitta curve −∞-ku paayum; x = 0 reach aagaadhu.'] },
      { pic: pic(L2('Off the picture: 1024 → 10, one million → 19.93.', 'Picture-ku veliya: 1024 → 10, 10 lakh → 19.93.')), after: mini([P(1), P(2), P(4), P(8), P(16)]), upto: 8, on: 7, vars: [X('1024', '2¹⁰'), Y('10', L2('only 10', '10 dhaan'), true), lv('log₂ 10⁶', L2('a million items', '10 lakh items'), '19.93', 'ln 10⁶ ÷ ln 2')], cap: ['<b>Slow growth:</b> x = 1024 is only at height 10, a million only at 19.93. That is why a search over a million items needs just 20 questions.', '<b>Mella valarchi:</b> x = 1024 height 10 dhaan, 10 lakh 19.93 dhaan. Adhanaala 10 lakh items-la search-ku 20 questions podhum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The working', 'Working'), speed: 3200 });
  },

  /* NEW WORD: surprise. Events from sure to rare; −log2 p on a meter and on the graph */
  surprise(el){
    const lines = ['<b>Surprise</b> = bits you learn when it happens', T(R`I(p) = -\log_2 p = \log_2 \tfrac1p`), T(R`\text{sun rises: } p = 1,\ I = \log_2 1 = 0`), T(R`\text{coin heads: } p = \tfrac12,\ I = \log_2 2 = 1`), T(R`\text{die shows 6: } p = \tfrac16,\ I = \log_2 6 = 2.585`), T(R`\text{lucky roll-no guess: } p = \tfrac{1}{64},\ I = \log_2 64 = 6`), '<b>smaller p → bigger surprise</b>'];
    const meter = I => `<div class="smeter"><div class="lhead">${L2('Surprise meter', 'Surprise meter')}</div><div class="smv">${f3(I)} bits</div><div class="smbar"><div class="smfill" style="width:${Math.min(1, I / 6) * 100}%"></div></div><div class="smlab"><span>0</span><span>2</span><span>4</span><span>6</span></div></div>`;
    const pic = (icon, txt, I) => `<div class="pickrow"><div style="text-align:center;min-width:150px"><div style="font-size:2.4em">${icon}</div><div class="lhead">${txt}</div></div>${meter(I)}<div class="miniplot"><div class="lhead">${L2('On the graph of −log₂ p', '−log₂ p graph-la')}</div><div class="mp"></div></div></div>`;
    const mini = pts => host => MK.plot(host.querySelector('.mp'), { x: [0, 1], y: [0, 7], w: 320, h: 200, xlabel: 'p', ylabel: 'I(p)', fns: [{ f: p => p > 0 ? -Math.log2(p) : NaN, color: '#2e44b8', width: 3 }], points: pts });
    const P = (v, c, h) => lv('p', L2('chance of the event', 'event-oda chance'), v, c, h), I = (v, c, h) => lv('I(p)', L2('surprise in bits', 'surprise bits-la'), v, c, h);
    const frames = [
      { pic: pic('🌅', L2('The sun rises tomorrow', 'Naalaikku sooriyan udhikkum'), 0), after: mini([{ x: 1, y: 0, label: '0', left: true }]), upto: 3, on: [1, 2], vars: [P('1', L2('certain', 'sure')), I('0', 'log₂ 1', true)],
        cap: ['A <b>sure</b> event (p = 1) tells you nothing new: <b>0 bits</b>.', '<b>Sure</b> event (p = 1) pudhusaa onnum sollaadhu: <b>0 bits</b>.'] },
      { pic: pic('🪙', L2('A fair coin shows heads', 'Fair coin heads'), 1), after: mini([{ x: 1, y: 0 }, { x: 0.5, y: 1, label: '1 bit' }]), upto: 4, on: 3, vars: [P('0.5', '1 ÷ 2'), I('1', 'log₂ 2', true)],
        cap: ['A fair coin: p = ½, surprise <b>1 bit</b>, the information in one fair yes/no answer.', 'Fair coin: p = ½, surprise <b>1 bit</b> — oru fair yes/no answer-oda information.'] },
      { pic: pic('🎲', L2('A die shows 6', 'Dice-la 6'), Math.log2(6)), after: mini([{ x: 1, y: 0 }, { x: 0.5, y: 1 }, { x: 1 / 6, y: Math.log2(6), label: '2.585' }]), upto: 5, on: 4, vars: [P('0.1667', '1 ÷ 6'), I('2.585', 'log₂ 6 = ln 6 ÷ ln 2', true)],
        cap: ['A die showing 6: p = ⅙, surprise <b>2.585 bits</b> (between 2 and 3, because 4 &lt; 6 &lt; 8).', 'Dice-la 6: p = ⅙, surprise <b>2.585 bits</b> (2-kkum 3-kkum naduvula, yenna 4 &lt; 6 &lt; 8).'] },
      { pic: pic('🎯', L2('You guess the secret roll number first time', 'Secret roll number-a first time-laye guess pannineenga'), 6), after: mini([{ x: 1, y: 0 }, { x: 0.5, y: 1 }, { x: 1 / 6, y: Math.log2(6) }, { x: 1 / 64, y: 6, label: '6 bits' }]), upto: 6, on: 5, vars: [P('0.0156', '1 ÷ 64'), I('6', 'log₂ 64', true)],
        cap: ['A lucky guess of 1 in 64: <b>6 bits</b>, the same as the 6 yes/no answers it replaces.', '64-la 1 lucky guess: <b>6 bits</b> — adhu replace panra 6 yes/no answers-ku samam.'] },
      { pic: `<div class="pickrow"><table class="t mini"><tr><th>Event</th><th>p</th><th>I(p)</th></tr><tr><td>sun rises</td><td>1</td><td>0</td></tr><tr><td>coin heads</td><td>½</td><td>1</td></tr><tr><td>die shows 6</td><td>⅙</td><td>2.585</td></tr><tr><td>lucky guess</td><td>1/64</td><td>6</td></tr></table><div class="miniplot"><div class="lhead">I(p)</div><div class="mp"></div></div></div>`,
        after: mini([{ x: 1, y: 0, left: true }, { x: 0.5, y: 1 }, { x: 1 / 6, y: Math.log2(6) }, { x: 1 / 64, y: 6 }]), upto: 7, on: 6, vars: [],
        cap: ['<b>Rule:</b> the rarer the event, the more bits it carries. The average of these surprises is <b>entropy</b> (Topic 12).', '<b>Rule:</b> evlo rare-o avlo adhiga bits. Indha surprises-oda average dhaan <b>entropy</b> (Topic 12).'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The working', 'Working'), speed: 3200 });
  },

  /* code trace: questions(64), questions(100), surprise(1/8) line by line */
  codetrace(el){
    const code = ['import math', '', 'def surprise(p):', '    return -math.log2(p)', '', 'def questions(n):', '    return math.ceil(math.log2(n))', '', 'print(questions(64))', 'print(questions(100))', 'print(surprise(1/8))'].map(esc);
    const pic = (maths, out) => `<div class="lhead">${L2('What this line means in maths', 'Indha line maths-la enna')}</div><div class="fbox">${maths}</div>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const f = (on, maths, vars, cap, out) => ({ on, pic: pic(maths, out), vars, cap });
    const n = (v, hot) => lv('n', L2('number of items passed in', 'kudutha items ennikkai'), v, L2('the argument', 'argument'), hot);
    const frames = [
      f(0, T(R`\texttt{math.log2},\ \texttt{math.ceil}`), [], ['Load the <b>math</b> module: it has <code>log2</code> and <code>ceil</code> (round up).', '<b>math</b> module-a load pannrom: adhula <code>log2</code>, <code>ceil</code> (mela round) irukku.']),
      f(2, T(R`I(p) = -\log_2 p`), [], ['Define <code>surprise(p)</code>. Its body runs only when it is <b>called</b>.', '<code>surprise(p)</code> define pannrom. <b>Call</b> pannum bodhu dhaan body run aagum.']),
      f(5, T(R`q = \lceil \log_2 n \rceil`), [], ['Define <code>questions(n)</code>: the yes/no questions to find 1 of n.', '<code>questions(n)</code> define pannrom: n-la onna kandupidikka yes/no questions.']),
      f(8, T(R`n = 64`), [n('64', true)], ['Call <code>questions(64)</code>: n becomes 64.', '<code>questions(64)</code> call: n = 64.']),
      f(6, T(R`\log_2 64 = 6.0,\quad \lceil 6.0 \rceil = 6`), [n('64'), lv('math.log2(n)', L2('log₂ of n (a float)', 'n-oda log₂ (float)'), '6.0', '2⁶ = 64'), lv('return', L2('rounded up: a whole number', 'mela round: whole number'), '6', 'ceil(6.0)', true)], ['<code>math.log2(64)</code> = 6.0 exactly; <code>ceil</code> keeps it at <b>6</b>.', '<code>math.log2(64)</code> = sariyaa 6.0; <code>ceil</code> adha <b>6</b>-aave vechukkum.']),
      f(8, T(R`6`), [lv('questions(64)', L2('returned value', 'return aana value'), '6', '', true)], ['<code>print</code> shows <b>6</b>.', '<code>print</code> <b>6</b> kaattum.'], '6'),
      f(9, T(R`n = 100`), [n('100', true)], ['Call <code>questions(100)</code>: n = 100.', '<code>questions(100)</code> call: n = 100.'], '6'),
      f(6, T(R`\log_2 100 = 6.6439,\quad \lceil 6.6439 \rceil = 7`), [n('100'), lv('math.log2(n)', L2('log₂ of n (a float)', 'n-oda log₂ (float)'), '6.643856…', 'ln 100 ÷ ln 2'), lv('return', L2('rounded up: a whole number', 'mela round: whole number'), '7', 'ceil(6.6439)', true)], ['log₂ 100 = 6.6439 is not whole. 6 questions cover only 64 people, so <code>ceil</code> rounds <b>up</b> to <b>7</b>.', 'log₂ 100 = 6.6439 whole illa. 6 questions 64 per-a dhaan cover pannum, so <code>ceil</code> <b>mela</b> <b>7</b>-ku round pannum.'], '6'),
      f(9, T(R`7`), [lv('questions(100)', L2('returned value', 'return aana value'), '7', '', true)], ['<code>print</code> shows <b>7</b>.', '<code>print</code> <b>7</b> kaattum.'], '6\n7'),
      f(10, T(R`p = \tfrac18 = 0.125`), [lv('p', L2('chance passed in', 'kudutha chance'), '0.125', '1 / 8', true)], ['Call <code>surprise(1/8)</code>: p = 0.125.', '<code>surprise(1/8)</code> call: p = 0.125.'], '6\n7'),
      f(3, T(R`\log_2 0.125 = -3.0,\quad -(-3.0) = 3.0`), [lv('p', L2('chance passed in', 'kudutha chance'), '0.125', '1 / 8'), lv('math.log2(p)', L2('log of a probability: negative', 'probability-oda log: negative'), '-3.0', '2⁻³ = 0.125'), lv('return', L2('surprise in bits', 'surprise bits-la'), '3.0', L2('minus sign flips it', 'minus sign flip pannum'), true)], ['log₂ 0.125 = −3.0 (a fraction has a negative log). The minus sign makes the surprise <b>3.0</b> bits.', 'log₂ 0.125 = −3.0 (fraction-ku negative log). Minus sign surprise-a <b>3.0</b> bits aakkum.'], '6\n7'),
      f(10, T(R`I(\tfrac18) = 3 \text{ bits}`), [lv('surprise(1/8)', L2('returned value', 'return aana value'), '3.0', '', true)], ['Printed: <b>3.0</b>. The three answers match the hand working: 6, 7 and 3 bits.', 'Print aanadhu: <b>3.0</b>. Moonu answers-um hand working-oda match: 6, 7, 3 bits.'], '6\n7\n3.0'),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
};

LESSONS.push({
 num: 1, co: '—', k: 'K2', title: 'Logarithms and information',
 sub: 'Compute logs by hand and in Python, use the log rules, and count information in bits with log₂',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
