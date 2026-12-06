/* Topic 5 · Derivatives, chain rule and partial derivatives (Unit 0 · Maths and Python foundations) */
(() => {
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)

/* ── maths helpers used by the slides, the Maths lab and the animations ── */
const sq = x => x * x;
const sig = z => 1 / (1 + Math.exp(-z));
const dsig = z => sig(z) * (1 - sig(z));
const r4 = x => Math.round(x * 10000) / 10000;
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const nn = x => String(r4(x));                                 // short number: 0.6, 1.08, 1.464
const E1 = w => sq(w - 3), dE1 = w => 2 * (w - 3);              // the error curve E(w) = (w − 3)² used for gradient descent
const gdPath = (eta, n, w0 = 0) => { const ws = [w0]; for (let i = 0; i < n; i++) ws.push(ws[i] - eta * dE1(ws[i])); return ws; };
const zoneEta = e => e >= 1 ? 'bad' : e > 0.5 ? 'mid' : e >= 0.1 ? 'ok' : 'mid';
const wordBox = (w, plain, maths, ml, tg = {}) => `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, tg.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, tg.ml)}</td></tr></table></div>`;
const lv = (k, name, v, calc, hot) => ({ k, name, v, calc, hot });
const ANIMHELP = L2s('Press <b>Play</b> or <b>Next step</b>. <b>Left:</b> the working (the lit line is the current step). <b>Middle:</b> the picture. <b>Right:</b> every value, what it means and how we got it.', '<b>Play</b> illa <b>Next step</b> press pannunga. <b>Left:</b> working (light aana line = ippo nadakkura step). <b>Naduvula:</b> picture. <b>Right:</b> ovvoru value-um enna, epdi vandhuchu.');

/* ── Python shared by slides, examples and tasks (no backslashes inside) ── */
const PY_DERIV = `def deriv(f, x, h=0.001):
    return (f(x + h) - f(x)) / h`;
const PY_GD = `def dE(w):
    return 2 * (w - 3)

w = 0.0
eta = 0.1
for step in range(3):
    g = dE(w)
    w = w - eta * g
    print(step + 1, round(w, 4))`;

/* ---------- Real life first: the bike speedometer and the cup of tea ---------- */
const BIKE_TABLE = en => `<table class="t"><tr><th>${en ? 'time t (s)' : 'neram t (s)'}</th><th>0</th><th>2</th><th>4</th><th>6</th><th>8</th><th>10</th><th>12</th></tr><tr><th>${en ? 'distance s (m)' : 'dooram s (m)'}</th><td>0</td><td>2</td><td>8</td><td>18</td><td>32</td><td>50</td><td>72</td></tr></table>`;
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? A speedometer and a cup of tea', b: `
    <p class="big">Kavin starts his bike from a signal in Madurai. The distance he has covered after <b>t</b> seconds is ${T(R`s(t) = 0.5\,t^2`)} metres.</p>
    ${BIKE_TABLE(true)}
    <ul class="pts">
      <li>From t = 10 s to t = 12 s he covers 72 − 50 = 22 m in 2 s: <b>average</b> speed 11 m/s.</li>
      <li>From t = 10 to 10.1 s: ${T(R`\tfrac{51.005 - 50}{0.1} = 10.05`)} m/s. From 10 to 10.01 s: 10.005 m/s.</li>
      <li>As the time gap shrinks, the answer settles at <b>10 m/s = 36 km/h</b>. That is what the <b>speedometer</b> shows at t = 10 s: the speed at <b>one instant</b>. In maths this number is called the <b>derivative</b> of distance.</li>
    </ul>
    <p style="margin:12px 0 4px"><b>The cup of tea.</b> Amma adds sugar spoon by spoon. With 1 spoon the tea is too bitter; with 3 spoons it is too sweet; <b>2 spoons is just right</b>.</p>
    <ul class="pts">
      <li>Below 2 spoons, one more spoon makes the taste <b>better</b>; above 2, one more spoon makes it <b>worse</b>. Exactly at the best amount, a tiny change makes <b>no difference</b>: the slope is <b>zero</b>.</li>
      <li>She finds the best amount by <b>small steps in the direction that improves the taste</b>. A machine-learning model learns in the same way: it changes its numbers step by step in the direction that makes its <b>error smaller</b>. That method is <b>gradient descent</b>, and the direction comes from derivatives.</li>
    </ul>
    <div class="remember"><b>This topic:</b> slope → derivative (speed at an instant) → rules → minimum (slope 0) → chain rule (a function inside a function) → partial derivatives (many inputs) → gradient descent (how every neural network learns).</div>
    <div class="uses"><div>🏍️ <b>Speedometer</b>: derivative of distance</div><div>☕ <b>Tea sugar</b>: best taste where the slope is 0</div><div>📈 <b>Share price app</b>: "rising fast" = big positive slope</div><div>🤖 <b>Neural network</b>: learns by following the slope of its error downhill</div></div>`,
  tb: `
    <p class="big">Kavin Madurai signal-la irundhu bike start pannuraan. <b>t</b> seconds-la avan pona dooram ${T(R`s(t) = 0.5\,t^2`)} metres.</p>
    ${BIKE_TABLE(false)}
    <ul class="pts">
      <li>t = 10 s-la irundhu t = 12 s varaikkum 72 − 50 = 22 m, 2 s-la: <b>average</b> speed 11 m/s.</li>
      <li>t = 10-la irundhu 10.1 s: ${T(R`\tfrac{51.005 - 50}{0.1} = 10.05`)} m/s. 10-la irundhu 10.01 s: 10.005 m/s.</li>
      <li>Time gap chinnadha aaga aaga, answer <b>10 m/s = 36 km/h</b>-la settle aagudhu. t = 10 s-la <b>speedometer</b> kaattuvadhu idhu dhaan: <b>oru instant</b>-la speed. Maths-la indha number-ku peru distance-oda <b>derivative</b>.</li>
    </ul>
    <p style="margin:12px 0 4px"><b>Oru cup tea.</b> Amma sugar-a spoon spoon-aa podraanga. 1 spoon-la tea romba kasappu; 3 spoon-la romba inippu; <b>2 spoon correct-aa irukku</b>.</p>
    <ul class="pts">
      <li>2 spoon-ku keezha, innoru spoon pottaa taste <b>better</b> aagum; 2-ku mela, innoru spoon pottaa <b>worse</b> aagum. Best amount-la sariyaa, chinna maatram <b>edhuvum maathaadhu</b>: slope <b>zero</b>.</li>
      <li>Taste improve aagura direction-la <b>chinna chinna steps</b> eduthu best amount-a kandupidikkuraanga. ML model-um appadiye dhaan learn pannum: adhoda <b>error kammi aagura</b> direction-la numbers-a step by step maathum. Andha method-ku peru <b>gradient descent</b>; direction derivatives-la irundhu varum.</li>
    </ul>
    <div class="remember"><b>Indha topic:</b> slope → derivative (oru instant speed) → rules → minimum (slope 0) → chain rule (function-kulla function) → partial derivatives (pala inputs) → gradient descent (ella neural network-um epdi learn pannudhu).</div>
    <div class="uses"><div>🏍️ <b>Speedometer</b>: distance-oda derivative</div><div>☕ <b>Tea sugar</b>: slope 0 aagura idathula best taste</div><div>📈 <b>Share price app</b>: "vegama yerudhu" = periya positive slope</div><div>🤖 <b>Neural network</b>: error-oda slope-a follow panni keezha irangi learn pannum</div></div>`,
  help: { say: 'Average speed over a shrinking time gap settles at one number: the speed at that instant. That limit is the derivative. A best point (like the best sugar) is where the slope is zero.',
    words: [['Average speed', L2s('distance covered ÷ time taken, over a gap', 'oru gap-la pona dooram ÷ eduttha neram')], ['Instant speed', L2s('the speed at one moment: what a speedometer shows', 'oru nodiyila speed: speedometer kaattuvadhu')], ['Derivative', L2s('the instant rate of change of a quantity', 'oru quantity-oda instant rate of change')]],
    formula: [[R`v_{avg} = \frac{s(t+h) - s(t)}{h}`, L2s('average speed over the gap h', 'h gap-la average speed')], [R`v(t) = \lim_{h \to 0}\frac{s(t+h) - s(t)}{h}`, L2s('instant speed = the derivative', 'instant speed = derivative')]],
    steps: [['Distance at t = 10 s and t = 12 s.', R`s(10) = 0.5(100) = 50,\quad s(12) = 0.5(144) = 72`], ['Average speed over 2 s.', R`\tfrac{72 - 50}{2} = 11 \text{ m/s}`], ['Shrink the gap to 0.1 s.', R`\tfrac{s(10.1) - s(10)}{0.1} = \tfrac{51.005 - 50}{0.1} = 10.05`], ['Shrink to 0.01 s.', R`\tfrac{50.10005 - 50}{0.01} = 10.005`], ['The values settle at 10 m/s.', R`v(10) = 10 \text{ m/s} = 10 \times 3.6 = 36 \text{ km/h}`]],
    answer: 'Speedometer reading at t = 10 s: 10 m/s (36 km/h), the derivative of s(t) = 0.5t² at t = 10.',
    tg: { say: 'Chinnadha aagura time gap-la average speed oru number-la settle aagum: andha instant-oda speed. Andha limit dhaan derivative. Best point (best sugar maadhiri) = slope zero aagura idam.',
      steps: ['t = 10 s, t = 12 s-la dooram.', '2 s-la average speed.', 'Gap-a 0.1 s-aa chinnadha pannunga.', '0.01 s-aa pannunga.', 'Values 10 m/s-la settle aagudhu.'],
      answer: 't = 10 s-la speedometer: 10 m/s (36 km/h), s(t) = 0.5t²-oda t = 10-la derivative.' } },
  check: { q: 'At the best amount of sugar, what happens to the taste if you add a very tiny pinch more?', opts: [['It gets much better', 'Romba better aagum'], ['Almost no change: the slope there is zero', 'Kittatthatta maatram illa: anga slope zero'], ['It gets much worse', 'Romba worse aagum']], ans: 1,
    why: 'At the top of the taste curve (the best point), the curve is flat for a moment, so a tiny change gives almost no change: slope = 0.', hint: 'Think of standing exactly on the top of a small hill.',
    tg: { q: 'Best sugar amount-la, innum oru chinna pinch pottaa taste-ku enna aagum?', why: 'Taste curve-oda uchiyila (best point) curve konja neram flat, so chinna maatram kittatthatta edhuvum maathaadhu: slope = 0.', hint: 'Oru chinna malai uchiyila sariyaa nikkura maadhiri yosinga.' } } };

/* ---------- maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#0f766e', R`m = \frac{y_2 - y_1}{x_2 - x_1}`, '(y2 - y1) / (x2 - x1)', 'slope of a line: rise ÷ run', 'line-oda slope: yetram ÷ nagarvu'],
  ['#2e44b8', R`f'(x) \approx \frac{f(x+h) - f(x)}{h}`, '(f(x + h) - f(x)) / h', 'numeric derivative with a small h', 'chinna h vechu numeric derivative'],
  ['#6d4bc2', R`\frac{d}{dx}x^n = n\,x^{n-1}`, 'n * x ** (n - 1)', 'power rule', 'power rule'],
  ['#d97706', R`\frac{dy}{dx} = \frac{dy}{du}\cdot\frac{du}{dx}`, '2 * (3*x + 1) * 3', 'chain rule: outer derivative × inner derivative', 'chain rule: outer derivative × inner derivative'],
  ['#c9403a', R`\sigma'(z) = \sigma(z)\,(1 - \sigma(z))`, 's = 1 / (1 + math.exp(-z)); s * (1 - s)', 'slope of the sigmoid from its own output', 'sigmoid slope adhoda output-la irundhe'],
  ['#2e44b8', R`\frac{\partial E}{\partial w} = 2(wx + b - y)\,x`, 'dw = 2 * (w*x + b - y) * x', 'partial derivative: b held fixed', 'partial derivative: b-a fix pannittu'],
  ['#6d4bc2', R`\frac{\partial E}{\partial b} = 2(wx + b - y)`, 'db = 2 * (w*x + b - y)', 'partial derivative: w held fixed', 'partial derivative: w-a fix pannittu'],
  ['#0f766e', R`w \leftarrow w - \eta\,\frac{\partial E}{\partial w}`, 'w = w - eta * dw', 'one gradient-descent step (downhill)', 'oru gradient-descent step (keezha irangu)'],
];
const escC = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${escC(py)}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every formula of this topic is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each formula with the Python line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, ovvoru formula-vaiyum adha compute pannura Python line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to turn calculus into code:</b> a limit with h → 0 becomes a division with a <b>small</b> h (0.001); a derivative rule becomes an ordinary expression; "∂E/∂w" is just a variable <code>dw</code>; and "repeat until the slope is small" becomes a <code>for</code> loop that does <code>w = w - eta * dw</code>.', '<b>Calculus-a code-aa maatha:</b> h → 0 limit = <b>chinna</b> h (0.001) vechu oru division; derivative rule = saadhaarana expression; "∂E/∂w" = oru variable <code>dw</code>; "slope chinnadha aagura varaikkum repeat" = <code>w = w - eta * dw</code> pannura <code>for</code> loop.')}</div>`,
  help: { say: 'Each piece of maths has a direct Python twin. The only change: the limit h → 0 becomes a small number h, because a computer cannot take a limit.',
    formula: [[R`f'(x) = \lim_{h\to 0}\frac{f(x+h)-f(x)}{h} \;\approx\; \frac{f(x+0.001)-f(x)}{0.001}`, L2s('the limit becomes a small h', 'limit = chinna h')]],
    steps: [['Numeric derivative of x² at 3 with h = 0.001.', R`\frac{9.006001 - 9}{0.001} = 6.001`], ['Exact rule.', R`2x = 2(3) = 6`], ['Partial derivatives at w = 1, b = 1, x = 2, y = 7.', R`dw = 2(-4)(2) = -16,\quad db = 2(-4) = -8`], ['One update with eta = 0.05.', R`w = 1 - 0.05(-16) = 1.8`]],
    answer: 'The code is the formula: limit → small h, ∂E/∂w → dw, update → w = w − eta·dw.',
    tg: { say: 'Ovvoru maths piece-kkum nera Python twin irukku. Ore maatram: h → 0 limit oru chinna number h aagum, yenna computer-aal limit edukka mudiyaadhu.',
      steps: ['x²-oda 3-la numeric derivative, h = 0.001.', 'Exact rule.', 'w = 1, b = 1, x = 2, y = 7-la partial derivatives.', 'eta = 0.05-oda oru update.'],
      answer: 'Code = formula: limit → chinna h, ∂E/∂w → dw, update → w = w − eta·dw.' } },
  check: { q: 'Which Python line is one step of gradient descent?', opts: ['<code>w = w + eta * dw</code>', '<code>w = w - eta * dw</code>', '<code>w = eta * dw</code>'], ans: 1,
    why: 'We move against the slope (downhill), so we subtract eta × slope from the old w.', hint: 'Downhill means the opposite direction of the slope.',
    tg: { q: 'Endha Python line gradient descent-oda oru step?', why: 'Slope-ku ethir direction-la (keezha) porom, so pazhaya w-la irundhu eta × slope-a kazhikkurom.', hint: 'Keezha irangradhu = slope-ku opposite direction.' } } };

/* ---------- the slides ---------- */
const RULES_TABLE = en => `<table class="t"><tr><th>${en ? 'Rule' : 'Rule'}</th><th>${en ? 'Function' : 'Function'}</th><th>${en ? 'Derivative' : 'Derivative'}</th><th>${en ? 'Example' : 'Udhaaranam'}</th></tr>
      <tr><td>${en ? 'Constant' : 'Constant'}</td><td>${T('c')}</td><td>${T('0')}</td><td>${T(R`\frac{d}{dx}(7) = 0`)} ${en ? '(a flat line has no slope)' : '(flat line-ku slope illa)'}</td></tr>
      <tr><td>${en ? 'Power' : 'Power'}</td><td>${T('x^n')}</td><td>${T(R`n\,x^{n-1}`)}</td><td>${T(R`\frac{d}{dx}x^3 = 3x^2`)}</td></tr>
      <tr><td>${en ? 'Constant multiple' : 'Constant multiple'}</td><td>${T(R`c\,f(x)`)}</td><td>${T(R`c\,f'(x)`)}</td><td>${T(R`\frac{d}{dx}4x^3 = 12x^2`)}</td></tr>
      <tr><td>${en ? 'Sum' : 'Sum'}</td><td>${T(R`f + g`)}</td><td>${T(R`f' + g'`)}</td><td>${T(R`\frac{d}{dx}(x^2 + x) = 2x + 1`)}</td></tr>
      <tr><td>${en ? 'Exponential' : 'Exponential'}</td><td>${T('e^x')}</td><td>${T('e^x')}</td><td>${en ? 'its own slope!' : 'adhoda slope adhe dhaan!'}</td></tr>
      <tr><td>${en ? 'Natural log' : 'Natural log'}</td><td>${T(R`\ln x`)}</td><td>${T(R`\frac{1}{x}`)}</td><td>${T(R`\text{at } x = 2:\ \tfrac12`)}</td></tr></table>`;
const LR_TABLE = en => `<table class="t"><tr><th>${T(R`\eta`)}</th><th>${T('w_1')}</th><th>${T('w_2')}</th><th>${T('w_3')}</th><th>${en ? 'w after 10 steps' : '10 steps-ku appuram w'}</th><th>${en ? 'E after 10 steps' : '10 steps-ku appuram E'}</th><th>${en ? 'verdict' : 'verdict'}</th></tr>
      <tr><td>0.01</td><td>0.06</td><td>0.1188</td><td>0.1764</td><td>0.5488</td><td>6.0085</td><td>⚠ ${en ? 'too small: crawls' : 'romba chinnadhu: oorndhu pogum'}</td></tr>
      <tr><td>0.1</td><td>0.6</td><td>1.08</td><td>1.464</td><td>2.6779</td><td>0.1038</td><td>✅ ${en ? 'good: steady' : 'nalladhu: steady'}</td></tr>
      <tr><td>0.3</td><td>1.8</td><td>2.52</td><td>2.808</td><td>2.9997</td><td>0.0000</td><td>✅ ${en ? 'good: fast' : 'nalladhu: fast'}</td></tr>
      <tr><td>0.8</td><td>4.8</td><td>1.92</td><td>3.648</td><td>2.9819</td><td>0.0003</td><td>⚠ ${en ? 'zig-zags across the bottom' : 'bottom-a thaandi zig-zag'}</td></tr>
      <tr><td>1.1</td><td>6.6</td><td>−1.32</td><td>8.184</td><td>−15.5752</td><td>345.0384</td><td>❌ ${en ? 'too big: diverges' : 'romba periyadhu: diverge'}</td></tr></table>`;

const SLIDES = [
  STORY_SLIDE,

  { k: 'The problem', t: 'Words we use in this topic', b: `
    <p class="big">Every ML model has an <b>error</b> that depends on its numbers (weights). Learning means finding the weights where the error is <b>smallest</b>. To walk downhill on the error we need to know <b>which way is down</b>: that is what a derivative tells us.</p>
    <div class="glossary">
      <div><b>Slope</b>How steep a line is: rise ÷ run.</div>
      <div><b>Rate of change</b>How fast one quantity changes when another changes (speed = change of distance per second).</div>
      <div><b>Derivative f′(x)</b>The slope of the curve at one point; the instant rate of change.</div>
      <div><b>Tangent</b>The straight line that just touches the curve at one point and has the same slope there.</div>
      <div><b>Limit</b>The value a calculation settles at when h gets closer and closer to 0.</div>
      <div><b>Minimum / maximum</b>The lowest / highest point of a curve; the slope there is 0.</div>
      <div><b>Chain rule</b>How to differentiate a function inside a function: outer derivative × inner derivative.</div>
      <div><b>Partial derivative ∂f/∂w</b>The slope in one input's direction while all other inputs are held fixed.</div>
      <div><b>Gradient ∇f</b>The list (vector) of all partial derivatives; it points uphill.</div>
      <div><b>Gradient descent</b>Repeat w ← w − η × slope to walk downhill to the minimum.</div>
      <div><b>Learning rate η</b>The step size of gradient descent ("eta").</div>
    </div>
    <div class="remember"><b>Our goal:</b> find derivatives by hand (rules, chain rule, partial derivatives), use them for one or two steps of gradient descent in the exam, and write all of it in Python.</div>`,
    tb: `
    <p class="big">Ovvoru ML model-kkum adhoda numbers (weights)-a poruthu oru <b>error</b> irukku. Learning na error <b>romba kammi</b>-aa irukura weights-a kandupidikkuradhu. Error-la keezha irangi nadakka <b>endha pakkam keezha</b> nu theriyanum: adha sollradhu dhaan derivative.</p>
    <div class="glossary">
      <div><b>Slope</b>Oru line evlo saivu: yetram ÷ nagarvu.</div>
      <div><b>Rate of change</b>Onnu maarum bodhu innonnu evlo vegama maarudhu (speed = second-ku dooram maatram).</div>
      <div><b>Derivative f′(x)</b>Oru point-la curve-oda slope; instant rate of change.</div>
      <div><b>Tangent</b>Curve-a oru point-la mattum thottu, anga adhe slope irukura straight line.</div>
      <div><b>Limit</b>h 0-ku kitta kitta pogum bodhu calculation settle aagura value.</div>
      <div><b>Minimum / maximum</b>Curve-oda romba keezh / romba mel point; anga slope 0.</div>
      <div><b>Chain rule</b>Function-kulla function-a differentiate panra vazhi: outer derivative × inner derivative.</div>
      <div><b>Partial derivative ∂f/∂w</b>Matha inputs-a fix pannittu, oru input direction-la slope.</div>
      <div><b>Gradient ∇f</b>Ella partial derivatives-oda list (vector); adhu mela pogura direction-a kaattum.</div>
      <div><b>Gradient descent</b>w ← w − η × slope-a repeat panni minimum-ku keezha irangradhu.</div>
      <div><b>Learning rate η</b>Gradient descent-oda step size ("eta").</div>
    </div>
    <div class="remember"><b>Namma goal:</b> derivatives-a kaila kandupidikkanum (rules, chain rule, partial derivatives), exam-la gradient descent-oda oru rendu steps pannanum, ellathaiyum Python-la ezhudhanum.</div>`,
    help: { say: 'Learning = making the error small. The derivative tells which way the error goes down and how steep it is. Every new word on this slide is explained again, with a picture, before it is used.',
      words: [['Error E(w)', L2s('a number that says how wrong the model is for weight w', 'weight w-ku model evlo thappu nu sollura number')], ['Weight w', L2s('a number inside the model that learning changes', 'model-kulla learning maathura number')], ['Downhill', L2s('the direction in which the error becomes smaller', 'error kammi aagura direction')]],
      steps: [['A model with one weight and an error curve.', R`E(w) = (w - 3)^2`], ['At w = 0 the error is big.', R`E(0) = 9`], ['The slope there is negative, so the error goes down to the right.', R`E'(0) = 2(0 - 3) = -6 < 0`], ['So increase w a little: the error falls.', R`E(0.6) = 5.76 < 9`]],
      answer: 'The sign of the slope says which way to move; its size says how steep it is. That is all gradient descent needs.',
      tg: { say: 'Learning = error-a kammi pannuradhu. Error endha pakkam keezha pogudhu, evlo saivu nu derivative sollum. Indha slide-la irukura ovvoru pudhu word-um use panradhukku munnaadi picture-oda thirumba explain pannuvom.',
        steps: ['Oru weight-um oru error curve-um irukura model.', 'w = 0-la error periyadhu.', 'Anga slope negative, so right pakkam error keezha pogudhu.', 'So w-a konjam adhigam pannunga: error kuraiyudhu.'],
        answer: 'Slope-oda sign endha pakkam nagaranum nu sollum; adhoda size evlo saivu nu sollum. Gradient descent-ku idhu podhum.' } },
    check: { q: 'At w = 0 the slope of the error is −6. To make the error smaller, w should…', opts: [['increase', 'adhigam aaganum'], ['decrease', 'kammi aaganum'], ['stay the same', 'appadiye irukkanum']], ans: 0,
      why: 'A negative slope means the curve goes down to the right, so moving right (increasing w) lowers the error.', hint: 'Negative slope: the line falls as you go right.',
      tg: { q: 'w = 0-la error slope −6. Error kammi aaga, w…', why: 'Negative slope na right pakkam curve keezha pogudhu, so right-ku nagarndhaa (w adhigam) error kuraiyum.', hint: 'Negative slope: right pakkam pogum bodhu line keezha irangum.' } } },

  { k: 'Step 1 of the theory', t: 'Slope of a line, and rate of change', b: `
    <div class="fbox">${tex(R`\text{slope } m = \frac{\text{rise}}{\text{run}} = \frac{\Delta y}{\Delta x} = \frac{y_2 - y_1}{x_2 - x_1}`)}</div>
    <p>The line through the points (1, 3) and (4, 9): ${T(R`m = \frac{9 - 3}{4 - 1} = \frac{6}{3} = 2`)}. Every step of 1 to the right goes <b>2 up</b>. Its equation is ${T(R`y = 2x + 1`)}.</p>
    <table class="t"><tr><th>Slope</th><th>Picture</th><th>Meaning</th></tr>
      <tr><td>positive (m &gt; 0)</td><td>↗ goes up to the right</td><td>y grows when x grows</td></tr>
      <tr><td>negative (m &lt; 0)</td><td>↘ goes down to the right</td><td>y falls when x grows</td></tr>
      <tr><td>zero (m = 0)</td><td>→ flat</td><td>y does not change</td></tr>
      <tr><td>large |m|</td><td>steep</td><td>y changes fast</td></tr></table>
    <p><b>Rate of change</b> is the same idea for any two quantities. Speed is the rate of change of distance with time: the bike covers 22 m in 2 s (from t = 10 to 12), so the average speed is ${T(R`\tfrac{22}{2} = 11`)} m/s. That is the slope of the line joining two points of the distance–time graph.</p>
    <div class="remember"><b>Problem:</b> a curve is not a straight line; its steepness changes from point to point. On the next slide we find the slope <b>at one point</b>.</div>`,
    tb: `
    <div class="fbox">${tex(R`\text{slope } m = \frac{\text{rise}}{\text{run}} = \frac{\Delta y}{\Delta x} = \frac{y_2 - y_1}{x_2 - x_1}`)}</div>
    <p>(1, 3), (4, 9) points vazhiya pogura line: ${T(R`m = \frac{9 - 3}{4 - 1} = \frac{6}{3} = 2`)}. Right pakkam ovvoru 1 step-kkum <b>2 mela</b>. Adhoda equation ${T(R`y = 2x + 1`)}.</p>
    <table class="t"><tr><th>Slope</th><th>Picture</th><th>Artham</th></tr>
      <tr><td>positive (m &gt; 0)</td><td>↗ right pakkam mela pogum</td><td>x adhigam aanaa y adhigam</td></tr>
      <tr><td>negative (m &lt; 0)</td><td>↘ right pakkam keezha pogum</td><td>x adhigam aanaa y kuraiyum</td></tr>
      <tr><td>zero (m = 0)</td><td>→ flat</td><td>y maaradhu</td></tr>
      <tr><td>periya |m|</td><td>romba saivu</td><td>y vegama maarum</td></tr></table>
    <p><b>Rate of change</b> = endha rendu quantities-kkum adhe idea. Speed = neratthoda dooram maarura rate: bike 2 s-la 22 m pogudhu (t = 10-la irundhu 12), so average speed ${T(R`\tfrac{22}{2} = 11`)} m/s. Idhu distance–time graph-la rendu points-a join pannura line-oda slope.</p>
    <div class="remember"><b>Problem:</b> curve straight line illa; adhoda saivu point-ku point maarum. Adutha slide-la <b>oru point-la</b> slope kandupidippom.</div>`,
    help: { say: 'Slope = how much y goes up for each 1 that x goes right. For a straight line it is the same everywhere.',
      words: [['Rise Δy', L2s('the change in y', 'y-la maatram')], ['Run Δx', L2s('the change in x', 'x-la maatram')], ['Δ (delta)', L2s('"change in"', '"maatram"')]],
      formula: [[R`m = \frac{y_2 - y_1}{x_2 - x_1}`, L2s('slope through two points', 'rendu points vazhiya slope')]],
      symbols: [[T('(x_1, y_1)'), L2s('first point', 'first point'), '(1, 3)'], [T('(x_2, y_2)'), L2s('second point', 'rendaavadhu point'), '(4, 9)'], [T('m'), L2s('slope', 'slope'), '2']],
      steps: [['Rise.', R`\Delta y = 9 - 3 = 6`], ['Run.', R`\Delta x = 4 - 1 = 3`], ['Slope.', R`m = \tfrac{6}{3} = 2`], ['Intercept from y = mx + c at (1, 3).', R`3 = 2(1) + c \Rightarrow c = 1`], ['Speed of the bike from t = 10 to t = 12.', R`\tfrac{72 - 50}{12 - 10} = 11 \text{ m/s}`]],
      answer: 'm = 2, line y = 2x + 1; average bike speed 11 m/s.',
      tg: { say: 'Slope = x right pakkam ovvoru 1 pogum bodhu y evlo mela pogudhu. Straight line-ku ella idathulayum same.',
        steps: ['Yetram.', 'Nagarvu.', 'Slope.', '(1, 3)-la y = mx + c-la irundhu intercept.', 't = 10-la irundhu t = 12 varaikkum bike speed.'],
        answer: 'm = 2, line y = 2x + 1; average bike speed 11 m/s.' } },
    check: { q: 'What is the slope of the line through (2, 10) and (6, 2)?', opts: ['2', '−2', '−0.5'], ans: 1,
      why: 'm = (2 − 10) ÷ (6 − 2) = −8 ÷ 4 = −2. Negative: the line goes down to the right.', hint: 'Rise ÷ run, keep the order of the points the same on top and bottom.',
      tg: { q: '(2, 10), (6, 2) vazhiya pogura line-oda slope enna?', why: 'm = (2 − 10) ÷ (6 − 2) = −8 ÷ 4 = −2. Negative: right pakkam line keezha pogudhu.', hint: 'Yetram ÷ nagarvu; mela keezha points order same-aa irukkanum.' } } },

  { k: 'New word', t: 'The derivative: slope of the tangent', b: `
    ${wordBox('Derivative f′(x)', 'The slope of a curve <b>at one point</b>: how fast f is changing right there. Take a second point a tiny step h away, find the slope of the line through both points, and let h shrink to 0.', `${T(R`f'(x) = \lim_{h \to 0}\frac{f(x+h) - f(x)}{h}`)}. Also written ${T(R`\frac{df}{dx}`)}. The line through the two points is a <b>secant</b>; when h → 0 it becomes the <b>tangent</b>.`, 'A model\'s error E(w) is a curve. Its derivative E′(w) says how much the error changes when we nudge the weight w: the information gradient descent uses.', { plain: 'Curve-oda <b>oru point-la</b> slope: anga f evlo vegama maarudhu. Chinna h dooratthula innoru point edunga, rendu points vazhiya line slope kandupidinga, h-a 0-ku chinnadha aakkunga.', ml: 'Model-oda error E(w) oru curve. Adhoda derivative E′(w): weight w-a konjam nagatthinaa error evlo maarum nu sollum. Gradient descent use pannura information idhu dhaan.' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="secant"></div>
    <p>${L2s(`For ${T('f(x) = x^2')} at x = 3 the secant slope is ${T('6 + h')}: 8, 7, 6.5, 6.1, 6.01 for h = 2, 1, 0.5, 0.1, 0.01. It settles at <b>6</b>, so ${T("f'(3) = 6")}.`, `${T('f(x) = x^2')}-ku x = 3-la secant slope ${T('6 + h')}: h = 2, 1, 0.5, 0.1, 0.01-ku 8, 7, 6.5, 6.1, 6.01. Adhu <b>6</b>-la settle aagudhu, so ${T("f'(3) = 6")}.`)}</p>`,
    help: { say: 'Pick a second point close to the first. The line through them (secant) has a slope we can compute. Move the second point closer and closer: the slope settles at one number, the derivative.',
      words: [['Secant', L2s('a line through two points of a curve', 'curve-oda rendu points vazhiya line')], ['Tangent', L2s('the line that touches the curve at one point with the same slope', 'oru point-la curve-a thottu adhe slope irukura line')], ['h', L2s('the small step between the two points', 'rendu points-ku naduvula chinna step')]],
      formula: [[R`f'(x) = \lim_{h \to 0}\frac{f(x+h) - f(x)}{h}`, L2s('the definition of the derivative', 'derivative-oda definition')]],
      symbols: [[T('x'), L2s('the point where we want the slope', 'slope venum point'), '3'], [T('h'), L2s('step to the second point', 'rendaavadhu point-ku step'), '2, 1, 0.5, 0.1, 0.01'], [T("f'(x)"), L2s('slope of the tangent', 'tangent slope'), '6']],
      steps: [['h = 1: points (3, 9) and (4, 16).', R`\tfrac{16 - 9}{1} = 7`], ['h = 0.5: (3.5, 12.25).', R`\tfrac{12.25 - 9}{0.5} = 6.5`], ['h = 0.1: (3.1, 9.61).', R`\tfrac{9.61 - 9}{0.1} = 6.1`], ['h = 0.01: (3.01, 9.0601).', R`\tfrac{9.0601 - 9}{0.01} = 6.01`], ['The pattern is 6 + h; as h → 0 it tends to 6.', R`f'(3) = 6`]],
      answer: "f'(3) = 6 for f(x) = x²: the tangent at (3, 9) rises 6 for every 1 to the right.",
      tg: { say: 'Modhal point-ku kitta oru rendaavadhu point edunga. Rendu points vazhiya line (secant)-oda slope kandupidikkalaam. Rendaavadhu point-a kitta kitta nagatthunga: slope oru number-la settle aagum, adhu dhaan derivative.',
        steps: ['h = 1: (3, 9), (4, 16) points.', 'h = 0.5: (3.5, 12.25).', 'h = 0.1: (3.1, 9.61).', 'h = 0.01: (3.01, 9.0601).', 'Pattern 6 + h; h → 0 aagum bodhu 6.'],
        answer: "f(x) = x²-ku f'(3) = 6: (3, 9)-la tangent right pakkam ovvoru 1-kkum 6 yerum." } },
    check: { q: 'For f(x) = x² at x = 3, what is the secant slope with h = 0.5?', opts: ['6', '6.5', '12.25'], ans: 1,
      why: 'f(3.5) = 12.25, so (12.25 − 9) ÷ 0.5 = 3.25 ÷ 0.5 = 6.5 (= 6 + h).', hint: 'Compute f(3 + h) − f(3), then divide by h.',
      tg: { q: 'f(x) = x²-ku x = 3-la, h = 0.5-oda secant slope enna?', why: 'f(3.5) = 12.25, so (12.25 − 9) ÷ 0.5 = 3.25 ÷ 0.5 = 6.5 (= 6 + h).', hint: 'f(3 + h) − f(3) kandupidichu h-aal divide pannunga.' } } },

  { k: 'Step 2 of the theory', t: 'Derivative from the definition: f(x) = x²', b: `
    <p>Instead of trying h = 1, 0.5, 0.1 … one by one, do the limit with algebra <b>once</b>, for every x.</p>
    <div class="fbox">${tex(R`f'(x) = \lim_{h\to 0}\frac{(x+h)^2 - x^2}{h} = \lim_{h\to 0}\frac{x^2 + 2xh + h^2 - x^2}{h} = \lim_{h\to 0}\,(2x + h) = 2x`)}</div>
    <table class="t"><tr><th>x</th><th>−2</th><th>0</th><th>1</th><th>3</th><th>5</th></tr><tr><th>f(x) = x²</th><td>4</td><td>0</td><td>1</td><td>9</td><td>25</td></tr><tr><th>f′(x) = 2x</th><td>−4</td><td>0</td><td>2</td><td>6</td><td>10</td></tr></table>
    <ul class="pts"><li>Left of 0 the slope is negative (the parabola goes down), right of 0 positive (it goes up), and at x = 0 it is <b>0</b>: the bottom of the curve.</li>
      <li>The same algebra for ${T('x^3')} gives ${T(R`3x^2`)}, for ${T('x^4')} gives ${T(R`4x^3`)}: the pattern is the <b>power rule</b> (next slide).</li></ul>`,
    tb: `
    <p>h = 1, 0.5, 0.1 … ovvonnaa try pannaama, limit-a algebra-vaal <b>oru thadava</b>, ella x-kkum pannunga.</p>
    <div class="fbox">${tex(R`f'(x) = \lim_{h\to 0}\frac{(x+h)^2 - x^2}{h} = \lim_{h\to 0}\frac{x^2 + 2xh + h^2 - x^2}{h} = \lim_{h\to 0}\,(2x + h) = 2x`)}</div>
    <table class="t"><tr><th>x</th><th>−2</th><th>0</th><th>1</th><th>3</th><th>5</th></tr><tr><th>f(x) = x²</th><td>4</td><td>0</td><td>1</td><td>9</td><td>25</td></tr><tr><th>f′(x) = 2x</th><td>−4</td><td>0</td><td>2</td><td>6</td><td>10</td></tr></table>
    <ul class="pts"><li>0-ku left-la slope negative (parabola keezha pogudhu), right-la positive (mela pogudhu), x = 0-la <b>0</b>: curve-oda adi.</li>
      <li>${T('x^3')}-ku adhe algebra ${T(R`3x^2`)} kudukkum, ${T('x^4')}-ku ${T(R`4x^3`)}: indha pattern dhaan <b>power rule</b> (adutha slide).</li></ul>`,
    derive: { title: 'Derivative of x² from the limit', steps: [['Write the definition with f(x) = x².', R`f'(x) = \lim_{h\to 0}\frac{(x+h)^2 - x^2}{h}`], ['Expand the square.', R`(x+h)^2 = x^2 + 2xh + h^2`], ['The x² terms cancel.', R`\frac{2xh + h^2}{h}`], ['Divide every term by h (allowed because h ≠ 0 before the limit).', R`2x + h`], ['Let h → 0.', R`f'(x) = 2x`]],
      tg: { title: 'Limit-la irundhu x²-oda derivative', steps: ['f(x) = x²-oda definition ezhudhunga.', 'Square-a expand pannunga.', 'x² terms cancel aagum.', 'Ovvoru term-ayum h-aal divide pannunga (limit-ku munnaadi h ≠ 0, so allowed).', 'h → 0 vidunga.'] } },
    help: { say: 'The limit can be done once with algebra: expand, cancel, divide by h, then put h = 0. The answer 2x gives the slope at every point.',
      formula: [[R`\frac{d}{dx}x^2 = 2x`, L2s('result of the derivation', 'derivation result')]],
      steps: [['Expand.', R`(x+h)^2 - x^2 = 2xh + h^2`], ['Divide by h.', R`2x + h`], ['Limit.', R`h \to 0:\ 2x`], ['Check at x = 3 with the secant values.', R`2(3) = 6 \;\;(\text{secants } 7, 6.5, 6.1, 6.01 \to 6)`], ['At x = 0.', R`f'(0) = 0 \;\Rightarrow\; \text{bottom of the parabola}`]],
      answer: "f'(x) = 2x; f'(3) = 6, f'(0) = 0, f'(−2) = −4.",
      tg: { say: 'Limit-a algebra-vaal oru thadava pannalaam: expand, cancel, h-aal divide, appuram h = 0. 2x answer ella point-layum slope kudukkum.',
        steps: ['Expand.', 'h-aal divide.', 'Limit.', 'x = 3-la secant values-oda check.', 'x = 0-la.'],
        answer: "f'(x) = 2x; f'(3) = 6, f'(0) = 0, f'(−2) = −4." } },
    check: { q: 'Using the definition, the derivative of f(x) = x² is 2x. What is f′(−2)?', opts: ['4', '−4', '−2'], ans: 1,
      why: "f'(−2) = 2 × (−2) = −4: the parabola goes down at x = −2.", hint: 'Put x = −2 into 2x.',
      tg: { q: 'Definition-la irundhu f(x) = x²-oda derivative 2x. f′(−2) enna?', why: "f'(−2) = 2 × (−2) = −4: x = −2-la parabola keezha pogudhu.", hint: '2x-la x = −2 podunga.' } } },

  { k: 'Step 3 of the theory', t: 'Rules that save time', b: `
    ${RULES_TABLE(true)}
    <p><b>Combine them:</b> ${T(R`f(x) = 3x^2 + 2x + 1 \;\Rightarrow\; f'(x) = 3(2x) + 2(1) + 0 = 6x + 2`)}, so ${T(R`f'(2) = 14`)}.</p>
    <p><b>Speed from distance:</b> ${T(R`s(t) = 0.5t^2 \Rightarrow v(t) = s'(t) = 0.5(2t) = t`)}. At t = 10 s the speedometer reads ${T('v = 10')} m/s, the number the shrinking gaps settled at in the story.</p>
    <div class="remember"><b>Remember:</b> ${T('e^x')} is the only function (apart from 0 and its multiples) that is its own derivative; at x = 0 its slope is ${T('e^0 = 1')}. ${T(R`\ln x`)} has slope ${T(R`\tfrac1x`)}: steep near 0, flatter for big x. Both appear in ML (sigmoid and log-loss).</div>`,
    tb: `
    ${RULES_TABLE(false)}
    <p><b>Serthu use pannunga:</b> ${T(R`f(x) = 3x^2 + 2x + 1 \;\Rightarrow\; f'(x) = 3(2x) + 2(1) + 0 = 6x + 2`)}, so ${T(R`f'(2) = 14`)}.</p>
    <p><b>Dooratthula irundhu speed:</b> ${T(R`s(t) = 0.5t^2 \Rightarrow v(t) = s'(t) = 0.5(2t) = t`)}. t = 10 s-la speedometer ${T('v = 10')} m/s kaattum: story-la chinna gaps settle aana adhe number.</p>
    <div class="remember"><b>Nyaabagam:</b> ${T('e^x')} thannoda derivative-aave irukura ore function (0, adhoda multiples thavira); x = 0-la adhoda slope ${T('e^0 = 1')}. ${T(R`\ln x`)}-oda slope ${T(R`\tfrac1x`)}: 0-ku kitta romba saivu, periya x-ku flat. Rendum ML-la varum (sigmoid, log-loss).</div>`,
    help: { say: 'Instead of doing a limit every time, use the rules: bring the power down and reduce it by 1, constants vanish, multipliers stay, sums split.',
      formula: [[R`\frac{d}{dx}x^n = n x^{n-1}`, L2s('power rule', 'power rule')], [R`\frac{d}{dx}(af + bg) = af' + bg'`, L2s('constant multiple and sum', 'constant multiple, sum')], [R`\frac{d}{dx}e^x = e^x,\quad \frac{d}{dx}\ln x = \frac1x`, L2s('exponential and log', 'exponential, log')]],
      steps: [['Term 3x²: power rule and constant multiple.', R`3 \cdot 2x = 6x`], ['Term 2x.', R`2 \cdot 1 = 2`], ['Term 1: constant.', R`0`], ['Add (sum rule) and put x = 2.', R`f'(2) = 6(2) + 2 = 14`], ['Bike: s(t) = 0.5t².', R`v(t) = t,\quad v(10) = 10 \text{ m/s}`]],
      answer: "f'(x) = 6x + 2, f'(2) = 14; bike speed v(10) = 10 m/s.",
      tg: { say: 'Ovvoru thadavaiyum limit pannaama, rules use pannunga: power-a keezha konduvandhu 1 kammi pannunga, constants poidum, multipliers irukkum, sums pirinjidum.',
        steps: ['3x² term: power rule, constant multiple.', '2x term.', '1 term: constant.', 'Add pannunga (sum rule), x = 2 podunga.', 'Bike: s(t) = 0.5t².'],
        answer: "f'(x) = 6x + 2, f'(2) = 14; bike speed v(10) = 10 m/s." } },
    check: { q: 'What is the derivative of 4x³ − 5x + 9?', opts: ['12x² − 5', '12x² − 5 + 9', '4x² − 5'], ans: 0,
      why: '4 · 3x² = 12x², the derivative of −5x is −5, and the constant 9 gives 0.', hint: 'Power rule on each term; a constant becomes 0.',
      tg: { q: '4x³ − 5x + 9-oda derivative enna?', why: '4 · 3x² = 12x², −5x-oda derivative −5, constant 9 → 0.', hint: 'Ovvoru term-kkum power rule; constant 0 aagum.' } } },

  { k: 'Step 4 of the theory', t: 'Minimum and maximum: where the slope is 0', b: `
    <p>At the bottom of a valley or the top of a hill the tangent is <b>flat</b>, so ${T("f'(x) = 0")}. To find the best point: differentiate, set it to 0, solve.</p>
    <div class="fbox">${tex(R`f(x) = x^2 - 4x + 5 \;\Rightarrow\; f'(x) = 2x - 4 = 0 \;\Rightarrow\; x = 2,\quad f(2) = 1`)}</div>
    <table class="t"><tr><th>x</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th></tr><tr><th>f(x)</th><td>5</td><td>2</td><td><b>1</b></td><td>2</td><td>5</td></tr><tr><th>f′(x) = 2x − 4</th><td>−4</td><td>−2</td><td><b>0</b></td><td>2</td><td>4</td></tr></table>
    <ul class="pts"><li>The slope changes from <b>negative to positive</b> at x = 2, so it is a <b>minimum</b>. The second derivative ${T("f''(x) = 2 > 0")} says the same (the curve bends up, like a cup).</li>
      <li>For ${T(R`g(x) = -x^2 + 6x`)}: ${T(R`g'(x) = -2x + 6 = 0 \Rightarrow x = 3,\ g(3) = 9`)} and ${T("g'' = -2 < 0")}: a <b>maximum</b> (like a cap).</li></ul>
    <div class="remember"><b>Why ML cares:</b> training a model = finding the weights where the <b>error is minimum</b>. For a simple curve we can solve ${T("E'(w) = 0")} by hand. A real network has millions of weights and no hand solution, so it <b>walks downhill</b> using the slope: gradient descent.</div>`,
    tb: `
    <p>Pallatthoda adiyila illa malai uchiyila tangent <b>flat</b>, so ${T("f'(x) = 0")}. Best point kandupidikka: differentiate pannunga, 0-ku equal pannunga, solve pannunga.</p>
    <div class="fbox">${tex(R`f(x) = x^2 - 4x + 5 \;\Rightarrow\; f'(x) = 2x - 4 = 0 \;\Rightarrow\; x = 2,\quad f(2) = 1`)}</div>
    <table class="t"><tr><th>x</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th></tr><tr><th>f(x)</th><td>5</td><td>2</td><td><b>1</b></td><td>2</td><td>5</td></tr><tr><th>f′(x) = 2x − 4</th><td>−4</td><td>−2</td><td><b>0</b></td><td>2</td><td>4</td></tr></table>
    <ul class="pts"><li>x = 2-la slope <b>negative-la irundhu positive</b>-aa maarudhu, so idhu <b>minimum</b>. Second derivative ${T("f''(x) = 2 > 0")}-um adhe solludhu (curve cup maadhiri mela valaiyudhu).</li>
      <li>${T(R`g(x) = -x^2 + 6x`)}-ku: ${T(R`g'(x) = -2x + 6 = 0 \Rightarrow x = 3,\ g(3) = 9`)}, ${T("g'' = -2 < 0")}: <b>maximum</b> (thoppi maadhiri).</li></ul>
    <div class="remember"><b>ML-ku yen mukkiyam:</b> model train pannuradhu = <b>error minimum</b>-aa irukura weights-a kandupidikkuradhu. Simple curve-ku ${T("E'(w) = 0")}-a kaila solve pannalaam. Real network-la millions weights, kaila solve panna mudiyaadhu, so slope vechu <b>keezha irangi nadakkum</b>: gradient descent.</div>`,
    help: { say: 'The lowest or highest point of a smooth curve has a flat tangent. So set the derivative to zero and solve; the sign of the second derivative tells minimum (positive) or maximum (negative).',
      words: [['Stationary point', L2s('a point where f′(x) = 0', "f′(x) = 0 aagura point")], ['Second derivative f″', L2s('the derivative of the derivative: how the slope itself changes', 'derivative-oda derivative: slope evlo maarudhu')]],
      formula: [[R`f'(x^*) = 0,\quad f''(x^*) > 0 \Rightarrow \min,\quad f''(x^*) < 0 \Rightarrow \max`, L2s('first and second derivative tests', 'first, second derivative tests')]],
      steps: [['Differentiate.', R`f'(x) = 2x - 4`], ['Set to zero and solve.', R`2x - 4 = 0 \Rightarrow x = 2`], ['Value at the point.', R`f(2) = 4 - 8 + 5 = 1`], ['Second derivative.', R`f''(x) = 2 > 0 \Rightarrow \text{minimum}`], ['Maximum example.', R`g'(x) = -2x + 6 = 0 \Rightarrow x = 3,\ g(3) = -9 + 18 = 9`]],
      answer: 'Minimum of x² − 4x + 5 at x = 2 (value 1); maximum of −x² + 6x at x = 3 (value 9).',
      tg: { say: 'Smooth curve-oda romba keezh illa romba mel point-la tangent flat. So derivative-a zero-ku equal panni solve pannunga; second derivative sign minimum (positive) illa maximum (negative) nu sollum.',
        steps: ['Differentiate.', 'Zero-ku equal panni solve.', 'Andha point-la value.', 'Second derivative.', 'Maximum udhaaranam.'],
        answer: 'x² − 4x + 5-oda minimum x = 2-la (value 1); −x² + 6x-oda maximum x = 3-la (value 9).' } },
    check: { q: 'Where is the minimum of E(w) = (w − 3)²?', opts: ['w = 0', 'w = 3', 'w = 9'], ans: 1,
      why: "E′(w) = 2(w − 3) = 0 gives w = 3, and E(3) = 0 is the smallest possible value of a square.", hint: 'Set the derivative 2(w − 3) to zero.',
      tg: { q: 'E(w) = (w − 3)²-oda minimum enga?', why: "E′(w) = 2(w − 3) = 0 → w = 3, E(3) = 0 = square-oda romba chinna value.", hint: '2(w − 3) derivative-a zero-ku equal pannunga.' } } },

  { k: 'New word', t: 'The chain rule: a function inside a function', b: `
    ${wordBox('Chain rule', 'When one machine feeds another (x → inner machine → u → outer machine → y), a small change in x is multiplied <b>twice</b>: once by how fast u reacts to x, and once by how fast y reacts to u. So: <b>outer derivative × inner derivative</b>.', `If ${T('y = f(u)')} and ${T('u = g(x)')}, then ${T(R`\frac{dy}{dx} = \frac{dy}{du}\cdot\frac{du}{dx} = f'(g(x))\,g'(x)`)}.`, 'A neural network is a long chain: input → weighted sum → activation → next layer → … → error. Backpropagation (Unit V) is the chain rule applied link by link from the error back to every weight.', { plain: 'Oru machine innonnukku feed pannumbodhu (x → inner machine → u → outer machine → y), x-la chinna maatram <b>rendu thadava</b> multiply aagum: x-ku u evlo vegama react pannudhu, u-ku y evlo vegama react pannudhu. So: <b>outer derivative × inner derivative</b>.', ml: 'Neural network oru neelamaana chain: input → weighted sum → activation → adutha layer → … → error. Backpropagation (Unit V) = error-la irundhu ovvoru weight varaikkum link by link chain rule.' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="chain"></div>
    <p>${L2s(`Worked: ${T(R`y = (3x+1)^2`)}. Inner ${T('u = 3x + 1')}, ${T(R`\tfrac{du}{dx} = 3`)}. Outer ${T('y = u^2')}, ${T(R`\tfrac{dy}{du} = 2u`)}. So ${T(R`\frac{dy}{dx} = 2(3x+1)\cdot 3 = 6(3x+1)`)}; at x = 1: ${T(R`6 \times 4 = 24`)}. Check by expanding: ${T(R`(3x+1)^2 = 9x^2 + 6x + 1`)}, derivative ${T(R`18x + 6 = 24`)} at x = 1 ✓.`, `Udhaaranam: ${T(R`y = (3x+1)^2`)}. Inner ${T('u = 3x + 1')}, ${T(R`\tfrac{du}{dx} = 3`)}. Outer ${T('y = u^2')}, ${T(R`\tfrac{dy}{du} = 2u`)}. So ${T(R`\frac{dy}{dx} = 2(3x+1)\cdot 3 = 6(3x+1)`)}; x = 1-la: ${T(R`6 \times 4 = 24`)}. Expand panni check: ${T(R`(3x+1)^2 = 9x^2 + 6x + 1`)}, derivative x = 1-la ${T(R`18x + 6 = 24`)} ✓.`)}</p>`,
    help: { say: 'Find the inner function u and the outer function. Differentiate the outer one as if u were the variable, then multiply by the derivative of the inner one.',
      words: [['Inner function', L2s('the part computed first (inside the brackets)', 'modhalla compute aagura part (bracket-kulla)')], ['Outer function', L2s('what is done to the inner result', 'inner result-ku pannura vela')], ['Composite function', L2s('a function of a function, f(g(x))', 'function-oda function, f(g(x))')]],
      formula: [[R`\frac{dy}{dx} = \frac{dy}{du}\cdot\frac{du}{dx}`, L2s('outer derivative × inner derivative', 'outer derivative × inner derivative')]],
      symbols: [[T('u'), L2s('inner function 3x + 1', 'inner function 3x + 1'), '4 at x = 1'], [T(R`\frac{du}{dx}`), L2s('inner derivative', 'inner derivative'), '3'], [T(R`\frac{dy}{du}`), L2s('outer derivative 2u', 'outer derivative 2u'), '8 at x = 1']],
      steps: [['Inner and its derivative.', R`u = 3x + 1,\quad \tfrac{du}{dx} = 3`], ['Outer and its derivative.', R`y = u^2,\quad \tfrac{dy}{du} = 2u`], ['Multiply and put u back.', R`\tfrac{dy}{dx} = 2(3x+1)(3) = 6(3x+1)`], ['At x = 1.', R`6(4) = 24`], ['Numeric check with h = 0.001.', R`\tfrac{(4.003)^2 - 16}{0.001} = \tfrac{16.024009 - 16}{0.001} = 24.009`]],
      answer: 'd/dx (3x + 1)² = 6(3x + 1) = 24 at x = 1.',
      tg: { say: 'Inner function u, outer function rendaiyum kandupidinga. u-va variable maadhiri vechu outer-a differentiate pannunga, appuram inner-oda derivative-aal multiply pannunga.',
        steps: ['Inner, adhoda derivative.', 'Outer, adhoda derivative.', 'Multiply panni u-va thirumba podunga.', 'x = 1-la.', 'h = 0.001-oda numeric check.'],
        answer: 'd/dx (3x + 1)² = 6(3x + 1) = x = 1-la 24.' } },
    check: { q: 'What is the derivative of (2x + 5)³?', opts: ['3(2x + 5)²', '6(2x + 5)²', '3(2x + 5)² + 2'], ans: 1,
      why: 'Outer: 3u², inner: u = 2x + 5 with derivative 2. Multiply: 3(2x + 5)² × 2 = 6(2x + 5)².', hint: 'Do not forget to multiply by the inner derivative.',
      tg: { q: '(2x + 5)³-oda derivative enna?', why: 'Outer: 3u², inner: u = 2x + 5, derivative 2. Multiply: 3(2x + 5)² × 2 = 6(2x + 5)².', hint: 'Inner derivative-aal multiply panna marakkaadheenga.' } } },

  { k: 'Worked example', t: 'Chain rule on the sigmoid: σ′ = σ(1 − σ)', b: `
    <p>The <b>sigmoid</b> squashes any number z into (0, 1); logistic regression and neural networks use it to turn a score into a probability.</p>
    <div class="fbox">${tex(R`\sigma(z) = \frac{1}{1 + e^{-z}} = (1 + e^{-z})^{-1}`)}</div>
    <p>It is a chain: inner ${T(R`u = 1 + e^{-z}`)}, outer ${T(R`u^{-1}`)}. The result is famous because it uses only σ itself:</p>
    <div class="fbox">${tex(R`\sigma'(z) = \sigma(z)\,\big(1 - \sigma(z)\big)`)}</div>
    <table class="t"><tr><th>z</th><th>−4</th><th>−2</th><th>0</th><th>2</th><th>4</th></tr><tr><th>σ(z)</th><td>0.0180</td><td>0.1192</td><td>0.5</td><td>0.8808</td><td>0.9820</td></tr><tr><th>σ′(z) = σ(1 − σ)</th><td>0.0177</td><td>0.1050</td><td><b>0.25</b></td><td>0.1050</td><td>0.0177</td></tr></table>
    <div class="remember"><b>Notice:</b> the slope is largest (0.25) at z = 0 and almost 0 for big |z|. When the slope is tiny, gradient descent hardly moves: this is the <b>vanishing gradient</b> problem you will meet in Unit V.</div>`,
    tb: `
    <p><b>Sigmoid</b> endha number z-aiyum (0, 1)-kulla amukkum; logistic regression, neural networks score-a probability-aa maatha idha use pannum.</p>
    <div class="fbox">${tex(R`\sigma(z) = \frac{1}{1 + e^{-z}} = (1 + e^{-z})^{-1}`)}</div>
    <p>Idhu oru chain: inner ${T(R`u = 1 + e^{-z}`)}, outer ${T(R`u^{-1}`)}. Result famous, yenna adhu σ-a mattum use pannudhu:</p>
    <div class="fbox">${tex(R`\sigma'(z) = \sigma(z)\,\big(1 - \sigma(z)\big)`)}</div>
    <table class="t"><tr><th>z</th><th>−4</th><th>−2</th><th>0</th><th>2</th><th>4</th></tr><tr><th>σ(z)</th><td>0.0180</td><td>0.1192</td><td>0.5</td><td>0.8808</td><td>0.9820</td></tr><tr><th>σ′(z) = σ(1 − σ)</th><td>0.0177</td><td>0.1050</td><td><b>0.25</b></td><td>0.1050</td><td>0.0177</td></tr></table>
    <div class="remember"><b>Gavaninga:</b> z = 0-la slope romba adhigam (0.25), periya |z|-ku kittatthatta 0. Slope romba chinnadha irundhaa gradient descent kittatthatta nagaradhu: idhu dhaan <b>vanishing gradient</b> problem, Unit V-la paappom.</div>`,
    derive: { title: 'Derivative of the sigmoid with the chain rule', steps: [['Write σ as a power.', R`\sigma(z) = (1 + e^{-z})^{-1}`], ['Outer: u⁻¹ → −u⁻². Inner: u = 1 + e^{−z} → −e^{−z} (chain rule again on e^{−z}).', R`\sigma'(z) = -(1 + e^{-z})^{-2}\cdot(-e^{-z}) = \frac{e^{-z}}{(1 + e^{-z})^2}`], ['Split into two fractions.', R`= \frac{1}{1 + e^{-z}}\cdot\frac{e^{-z}}{1 + e^{-z}}`], ['The second fraction is 1 − σ.', R`\frac{e^{-z}}{1 + e^{-z}} = \frac{(1 + e^{-z}) - 1}{1 + e^{-z}} = 1 - \sigma(z)`], ['Result.', R`\sigma'(z) = \sigma(z)\,(1 - \sigma(z))`]],
      tg: { title: 'Chain rule vechu sigmoid derivative', steps: ['σ-a power-aa ezhudhunga.', 'Outer: u⁻¹ → −u⁻². Inner: u = 1 + e^{−z} → −e^{−z} (e^{−z}-ku thirumba chain rule).', 'Rendu fractions-aa piringa.', 'Rendaavadhu fraction = 1 − σ.', 'Result.'] } },
    help: { say: 'The sigmoid is 1 over (1 + e^(−z)). Using the chain rule twice and a little algebra, its slope becomes σ times (1 − σ), so once you know σ(z) the slope costs one multiplication.',
      formula: [[R`\sigma(z) = \frac{1}{1+e^{-z}},\qquad \sigma'(z) = \sigma(z)(1-\sigma(z))`, L2s('sigmoid and its slope', 'sigmoid, adhoda slope')]],
      symbols: [[T('z'), L2s('the input score', 'input score'), '0 or 2'], [T(R`\sigma(z)`), L2s('output between 0 and 1', '0-ku 1-ku naduvula output'), '0.5 or 0.8808'], [T(R`\sigma'(z)`), L2s('slope of the sigmoid', 'sigmoid slope'), '0.25 or 0.1050']],
      steps: [['At z = 0.', R`\sigma(0) = \frac{1}{1 + 1} = 0.5`], ['Slope at z = 0.', R`\sigma'(0) = 0.5(1 - 0.5) = 0.25`], ['At z = 2.', R`\sigma(2) = \frac{1}{1 + e^{-2}} = \frac{1}{1.1353} = 0.8808`], ['Slope at z = 2.', R`\sigma'(2) = 0.8808 \times 0.1192 = 0.1050`], ['Numeric check at z = 2, h = 0.001.', R`\frac{\sigma(2.001) - \sigma(2)}{0.001} = 0.1050`]],
      answer: "σ'(0) = 0.25 (the largest), σ'(2) = 0.1050.",
      tg: { say: 'Sigmoid = 1 / (1 + e^(−z)). Chain rule rendu thadava, konjam algebra: slope = σ × (1 − σ). So σ(z) theriyum-na slope-ku oru multiplication podhum.',
        steps: ['z = 0-la.', 'z = 0-la slope.', 'z = 2-la.', 'z = 2-la slope.', 'z = 2, h = 0.001 numeric check.'],
        answer: "σ'(0) = 0.25 (romba adhigam), σ'(2) = 0.1050." } },
    check: { q: 'If σ(z) = 0.8, what is σ′(z)?', opts: ['0.8', '0.16', '0.2'], ans: 1,
      why: 'σ′ = σ(1 − σ) = 0.8 × 0.2 = 0.16. You do not even need to know z.', hint: 'Multiply σ by (1 − σ).',
      tg: { q: 'σ(z) = 0.8-na σ′(z) enna?', why: 'σ′ = σ(1 − σ) = 0.8 × 0.2 = 0.16. z theriyave venaam.', hint: 'σ-a (1 − σ)-aal multiply pannunga.' } } },

  { k: 'New word', t: 'Partial derivatives: change one input, hold the others', b: `
    ${wordBox('Partial derivative ∂E/∂w', 'When a quantity depends on <b>two or more</b> inputs, change <b>one</b> of them and keep all the others <b>fixed</b>; the slope you get is the partial derivative in that direction. (Tea: change only the sugar, keep the milk and tea powder the same.)', `For ${T('E(w, b)')}: ${T(R`\frac{\partial E}{\partial w}`)} treats b as a constant; ${T(R`\frac{\partial E}{\partial b}`)} treats w as a constant. The curly ${T(R`\partial`)} says "partial".`, 'A model has many weights. For each weight we need its own slope of the error, to know how to change that weight. These are the partial derivatives.', { plain: 'Oru quantity <b>rendu illa adhukku mela</b> inputs-a poruthu irundhaa, <b>onna</b> mattum maathi matthathellam <b>fix</b>-aa vechukkonga; kidaikkura slope andha direction-la partial derivative. (Tea: sugar mattum maathunga, paal, tea thool same.)', ml: 'Model-la pala weights irukku. Ovvoru weight-ayum epdi maathanum nu theriya, ovvonnukkum error-oda thani slope venum. Avai dhaan partial derivatives.' })}
    <p>${L2s('<b>One data point, one line.</b> The model predicts ŷ = wx + b. For a point with x = 2 and true y = 7, the squared error is', '<b>Oru data point, oru line.</b> Model ŷ = wx + b nu predict pannum. x = 2, true y = 7 irukura point-ku squared error')}</p>
    <div class="fbox">${tex(R`E(w, b) = (wx + b - y)^2,\qquad \frac{\partial E}{\partial w} = 2(wx + b - y)\cdot x,\qquad \frac{\partial E}{\partial b} = 2(wx + b - y)\cdot 1`)}</div>
    <table class="t"><tr><th>${L2s('quantity', 'quantity')}</th><th>${L2s('working at w = 1, b = 1, x = 2, y = 7', 'w = 1, b = 1, x = 2, y = 7-la working')}</th><th>${L2s('value', 'value')}</th></tr>
      <tr><td>${L2s('prediction', 'prediction')} ŷ</td><td>1(2) + 1</td><td>3</td></tr>
      <tr><td>${L2s('error', 'error')} e = ŷ − y</td><td>3 − 7</td><td>−4</td></tr>
      <tr><td>E</td><td>(−4)²</td><td>16</td></tr>
      <tr><td>∂E/∂w</td><td>2(−4)(2)</td><td><b>−16</b></td></tr>
      <tr><td>∂E/∂b</td><td>2(−4)</td><td><b>−8</b></td></tr></table>
    <p>${L2s('Both are negative: increasing w or b lowers the error (the prediction 3 is too small). The <b>x</b> in ∂E/∂w is the chain rule: inner u = wx + b − y has ∂u/∂w = x and ∂u/∂b = 1.', 'Rendum negative: w illa b-a adhigam pannaa error kuraiyum (prediction 3 romba chinnadhu). ∂E/∂w-la irukura <b>x</b> = chain rule: inner u = wx + b − y, ∂u/∂w = x, ∂u/∂b = 1.')}</p>`,
    help: { say: 'For ∂E/∂w, pretend b, x and y are ordinary numbers and differentiate in w. The chain rule gives 2 × (inner) × (derivative of the inner with respect to w) = 2(wx + b − y)·x.',
      words: [['∂ (partial)', L2s('derivative with the other inputs held fixed', 'matha inputs fix-aa vechu derivative')], ['Prediction ŷ', L2s('the model output wx + b', 'model output wx + b')], ['Residual e', L2s('prediction minus truth, ŷ − y', 'prediction minus unmai, ŷ − y')]],
      formula: [[R`\frac{\partial E}{\partial w} = 2(wx+b-y)\,x,\quad \frac{\partial E}{\partial b} = 2(wx+b-y)`, L2s('partials of the squared error', 'squared error partials')]],
      symbols: [[T('w'), L2s('slope weight of the model', 'model slope weight'), '1'], [T('b'), L2s('bias (intercept)', 'bias (intercept)'), '1'], [T('x, y'), L2s('input and true output', 'input, true output'), '2, 7']],
      steps: [['Prediction and residual.', R`\hat y = 1(2) + 1 = 3,\quad e = 3 - 7 = -4`], ['Error.', R`E = (-4)^2 = 16`], ['Partial in w (b fixed): chain rule, inner derivative x.', R`\tfrac{\partial E}{\partial w} = 2(-4)(2) = -16`], ['Partial in b (w fixed): inner derivative 1.', R`\tfrac{\partial E}{\partial b} = 2(-4)(1) = -8`], ['Read the signs.', R`-16 < 0,\ -8 < 0 \Rightarrow \text{increase } w \text{ and } b`]],
      answer: '∂E/∂w = −16, ∂E/∂b = −8 at (w, b) = (1, 1).',
      tg: { say: '∂E/∂w-ku b, x, y-a saadhaarana numbers-aa vechu w-la differentiate pannunga. Chain rule: 2 × (inner) × (inner-oda w derivative) = 2(wx + b − y)·x.',
        steps: ['Prediction, residual.', 'Error.', 'w-la partial (b fix): chain rule, inner derivative x.', 'b-la partial (w fix): inner derivative 1.', 'Signs-a padinga.'],
        answer: '(w, b) = (1, 1)-la ∂E/∂w = −16, ∂E/∂b = −8.' } },
    check: { q: 'For E(w, b) = (wx + b − y)², why does ∂E/∂w have an extra factor x but ∂E/∂b does not?', opts: [['Because x is bigger than 1', 'x 1-a vida periyadhu'], ['Chain rule: the inner part changes by x per unit of w, but by 1 per unit of b', 'Chain rule: inner part w-ku unit-ku x maarum, b-ku unit-ku 1 maarum'], ['It is a typing mistake', 'Adhu typing mistake']], ans: 1,
      why: 'Inner u = wx + b − y: ∂u/∂w = x, ∂u/∂b = 1. Outer derivative 2u is the same for both.', hint: 'Differentiate the inside of the bracket with respect to w, then with respect to b.',
      tg: { q: 'E(w, b) = (wx + b − y)²-la ∂E/∂w-ku extra x factor yen, ∂E/∂b-ku yen illa?', why: 'Inner u = wx + b − y: ∂u/∂w = x, ∂u/∂b = 1. Outer derivative 2u rendukkum same.', hint: 'Bracket-kulla irukuradha w-la, appuram b-la differentiate pannunga.' } } },

  { k: 'New word', t: 'Gradient and gradient descent', b: `
    ${wordBox('Gradient ∇E and gradient descent', 'The <b>gradient</b> is the list of all partial derivatives. It points in the direction where the error rises fastest. <b>Gradient descent</b> takes a small step the <b>opposite</b> way, again and again, like walking down a hill in fog by feeling the slope under your feet.', `${T(R`\nabla E = \Big(\frac{\partial E}{\partial w},\ \frac{\partial E}{\partial b}\Big)`)}. Update rule: ${T(R`w \leftarrow w - \eta\,\frac{\partial E}{\partial w},\quad b \leftarrow b - \eta\,\frac{\partial E}{\partial b}`)}. ${T(R`\eta`)} (eta) = learning rate = step size.`, 'This is how linear regression, logistic regression and every neural network are trained: compute the gradient of the error, step against it, repeat.', { plain: '<b>Gradient</b> = ella partial derivatives-oda list. Error romba vegama yerura direction-a adhu kaattum. <b>Gradient descent</b> adhukku <b>ethir</b> direction-la chinna step, thirumba thirumba: pani-la kaal-keezha saivu-a unarndhu malai-la irangura maadhiri.', ml: 'Linear regression, logistic regression, ella neural network-um ippadi dhaan train aagum: error gradient kandupidi, adhukku ethira step, repeat.' })}
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="descent"></div>
    <p>${L2s(`<b>Two steps by hand</b> on ${T(R`E(w) = (w-3)^2`)}, ${T(R`E'(w) = 2(w-3)`)}, start ${T('w_0 = 0')}, ${T(R`\eta = 0.1`)}: ${T(R`w_1 = 0 - 0.1(-6) = 0.6`)}, ${T(R`w_2 = 0.6 - 0.1(-4.8) = 1.08`)}. The error falls 9 → 5.76 → 3.6864.<br><b>With two weights</b> (the slide before): ${T(R`\nabla E = (-16, -8)`)}, ${T(R`\eta = 0.05`)}: ${T(R`w = 1 + 0.8 = 1.8,\ b = 1 + 0.4 = 1.4`)}; new prediction 5, error ${T('(5-7)^2 = 4')} (was 16).`, `${T(R`E(w) = (w-3)^2`)}, ${T(R`E'(w) = 2(w-3)`)}-la <b>kaila rendu steps</b>, start ${T('w_0 = 0')}, ${T(R`\eta = 0.1`)}: ${T(R`w_1 = 0 - 0.1(-6) = 0.6`)}, ${T(R`w_2 = 0.6 - 0.1(-4.8) = 1.08`)}. Error 9 → 5.76 → 3.6864-aa kuraiyudhu.<br><b>Rendu weights-oda</b> (munnaadi slide): ${T(R`\nabla E = (-16, -8)`)}, ${T(R`\eta = 0.05`)}: ${T(R`w = 1 + 0.8 = 1.8,\ b = 1 + 0.4 = 1.4`)}; pudhu prediction 5, error ${T('(5-7)^2 = 4')} (munnaadi 16).`)}</p>`,
    help: { say: 'Compute the slope where you stand, step a little against it, and repeat. Near the minimum the slope is small, so the steps become small by themselves.',
      words: [['Gradient', L2s('vector of all partial derivatives', 'ella partial derivatives-oda vector')], ['Learning rate η', L2s('how big each step is', 'ovvoru step evlo periyadhu')], ['Iteration / step', L2s('one update of all the weights', 'ella weights-oda oru update')]],
      formula: [[R`w_{new} = w_{old} - \eta\,E'(w_{old})`, L2s('one step of gradient descent', 'gradient descent-oda oru step')]],
      symbols: [[T('w_0'), L2s('starting weight', 'start weight'), '0'], [T(R`\eta`), L2s('learning rate', 'learning rate'), '0.1'], [T("E'(w)"), L2s('slope of the error', 'error slope'), '2(w − 3)']],
      steps: [['Slope at the start.', R`E'(0) = 2(0 - 3) = -6`], ['Step 1.', R`w_1 = 0 - 0.1(-6) = 0.6,\quad E = (0.6 - 3)^2 = 5.76`], ['Slope at w₁.', R`E'(0.6) = 2(0.6 - 3) = -4.8`], ['Step 2.', R`w_2 = 0.6 + 0.48 = 1.08,\quad E = (1.08 - 3)^2 = 3.6864`], ['Two weights, one step (η = 0.05).', R`(w, b) = (1, 1) - 0.05(-16, -8) = (1.8, 1.4),\ E: 16 \to 4`]],
      answer: 'w: 0 → 0.6 → 1.08 (error 9 → 5.76 → 3.6864); with two weights (1, 1) → (1.8, 1.4) and error 16 → 4.',
      tg: { say: 'Nikkura idathula slope kandupidi, adhukku ethira konjam step, repeat. Minimum-ku kitta slope chinnadhu, so steps thaanaave chinnadha aagum.',
        steps: ['Start-la slope.', 'Step 1.', 'w₁-la slope.', 'Step 2.', 'Rendu weights, oru step (η = 0.05).'],
        answer: 'w: 0 → 0.6 → 1.08 (error 9 → 5.76 → 3.6864); rendu weights-oda (1, 1) → (1.8, 1.4), error 16 → 4.' } },
    check: { q: 'w = 2, slope E′(w) = 4, η = 0.25. What is the new w?', opts: ['3', '1', '2.25'], ans: 1,
      why: 'w − η·slope = 2 − 0.25 × 4 = 2 − 1 = 1. Positive slope → move left.', hint: 'Subtract η × slope.',
      tg: { q: 'w = 2, slope E′(w) = 4, η = 0.25. Pudhu w enna?', why: 'w − η·slope = 2 − 0.25 × 4 = 2 − 1 = 1. Positive slope → left-ku nagaru.', hint: 'η × slope-a kazhinga.' } } },

  { k: 'Step 5 of the theory', t: 'The learning rate: too small, good, too big', b: `
    <p>On ${T(R`E(w) = (w-3)^2`)} from ${T('w_0 = 0')}, one step gives ${T(R`w - 3 \leftarrow (1 - 2\eta)(w - 3)`)}: the distance to the minimum is multiplied by ${T(R`(1 - 2\eta)`)} every step.</p>
    ${LR_TABLE(true)}
    <ul class="pts"><li><b>Too small</b> (η = 0.01): each step shrinks the distance by only 2 %; after 10 steps w is still 0.5488.</li>
      <li><b>Good</b> (0.1 ≤ η ≤ 0.5 here): the distance shrinks fast; η = 0.5 lands on w = 3 in one step for this curve.</li>
      <li><b>Too big but still converging</b> (0.5 &lt; η &lt; 1): ${T(R`1 - 2\eta`)} is negative, so w jumps across the minimum and back (zig-zag).</li>
      <li><b>Too big</b> (η ≥ 1): ${T(R`|1 - 2\eta| \ge 1`)}; at η = 1.1 the distance grows ×1.2 each step and the error explodes to 345 after 10 steps: <b>divergence</b>.</li></ul>
    <div class="remember"><b>In practice:</b> start with a common value (0.1 or 0.01), watch the error each step; if it grows, make η smaller; if it falls very slowly, make η bigger.</div>`,
    tb: `
    <p>${T(R`E(w) = (w-3)^2`)}-la ${T('w_0 = 0')}-la irundhu, oru step ${T(R`w - 3 \leftarrow (1 - 2\eta)(w - 3)`)} kudukkum: ovvoru step-um minimum-ku dooram ${T(R`(1 - 2\eta)`)}-aal multiply aagum.</p>
    ${LR_TABLE(false)}
    <ul class="pts"><li><b>Romba chinnadhu</b> (η = 0.01): ovvoru step-um dooratha 2 % mattum kuraikkum; 10 steps-ku appuram-um w 0.5488 dhaan.</li>
      <li><b>Nalladhu</b> (inga 0.1 ≤ η ≤ 0.5): dooram vegama kuraiyum; indha curve-ku η = 0.5 oru step-laye w = 3-la landing.</li>
      <li><b>Periyadhu, aana converge aagum</b> (0.5 &lt; η &lt; 1): ${T(R`1 - 2\eta`)} negative, so w minimum-a thaandi thirumbi varum (zig-zag).</li>
      <li><b>Romba periyadhu</b> (η ≥ 1): ${T(R`|1 - 2\eta| \ge 1`)}; η = 1.1-la ovvoru step-um dooram ×1.2 aagum, 10 steps-la error 345-ku vedikkum: <b>divergence</b>.</li></ul>
    <div class="remember"><b>Practice-la:</b> common value (0.1 illa 0.01)-la start pannunga, ovvoru step error-a paarunga; error yerunaa η-a kammi pannunga; romba mella kuraindhaa η-a adhigam pannunga.</div>`,
    help: { say: 'Every step multiplies the distance to the minimum by (1 − 2η). If that factor is between −1 and 1 the steps shrink (converge); if its size is 1 or more they never settle or blow up.',
      formula: [[R`w_{k} - 3 = (1 - 2\eta)^k\,(w_0 - 3)`, L2s('distance to the minimum after k steps', 'k steps-ku appuram minimum-ku dooram')], [R`0 < \eta < 1 \;\Leftrightarrow\; |1 - 2\eta| < 1`, L2s('condition to converge on this curve', 'indha curve-la converge aaga condition')]],
      steps: [['One step, written as a distance.', R`w - \eta\cdot 2(w - 3) - 3 = (1 - 2\eta)(w - 3)`], ['η = 0.1: factor 0.8.', R`w_{10} = 3 - 3(0.8)^{10} = 3 - 0.3221 = 2.6779`], ['η = 0.01: factor 0.98.', R`w_{10} = 3 - 3(0.98)^{10} = 0.5488`], ['η = 0.8: factor −0.6 (zig-zag).', R`w_1 = 3 - 3(-0.6) = 4.8,\ w_2 = 1.92`], ['η = 1.1: factor −1.2 (diverges).', R`w_{10} = 3 - 3(1.2)^{10} = -15.5752,\ E = 345.04`]],
      answer: 'Converges when |1 − 2η| < 1, i.e. 0 < η < 1 for this curve; best speed near η = 0.5.',
      tg: { say: 'Ovvoru step-um minimum-ku dooratha (1 − 2η)-aal multiply pannum. Andha factor −1-ku 1-ku naduvula irundhaa steps chinnadha aagum (converge); adhoda size 1 illa adhigam-na settle aagaadhu illa vedikkum.',
        steps: ['Oru step, dooram-aa ezhudhunadhu.', 'η = 0.1: factor 0.8.', 'η = 0.01: factor 0.98.', 'η = 0.8: factor −0.6 (zig-zag).', 'η = 1.1: factor −1.2 (diverge).'],
        answer: 'Indha curve-ku |1 − 2η| < 1, adhaavadhu 0 < η < 1-na converge; η = 0.5 kitta best speed.' } },
    check: { q: 'During training the error goes 9 → 12.96 → 18.66 → … What should you do?', opts: [['Increase the learning rate', 'Learning rate-a adhigam pannu'], ['Decrease the learning rate', 'Learning rate-a kammi pannu'], ['Train for more steps', 'Innum adhiga steps train pannu']], ans: 1,
      why: 'A growing error means the steps overshoot the minimum more and more (η too big). A smaller η makes the steps fit inside the valley.', hint: 'Which zone of the table makes the error grow?',
      tg: { q: 'Training-la error 9 → 12.96 → 18.66 → … aagudhu. Enna pannanum?', why: 'Error yerudhu na steps minimum-a innum innum thaandudhu (η romba periyadhu). Chinna η steps-a pallatthukkulla vaikkum.', hint: 'Table-la endha zone error-a yetthum?' } } },

  { k: 'Watch out', t: 'Common mistakes', b: `
    <table class="t"><tr><th>Mistake</th><th>Wrong</th><th>Right</th></tr>
      <tr><td>Forgetting the inner derivative</td><td>${T(R`\frac{d}{dx}(3x+1)^2 = 2(3x+1)`)}</td><td>${T(R`2(3x+1)\cdot 3 = 6(3x+1)`)}</td></tr>
      <tr><td>Power rule on a constant</td><td>${T(R`\frac{d}{dx}(9) = 9`)}</td><td>${T('0')}</td></tr>
      <tr><td>Wrong sign in the update</td><td>${T(R`w \leftarrow w + \eta E'(w)`)} (goes uphill)</td><td>${T(R`w \leftarrow w - \eta E'(w)`)}</td></tr>
      <tr><td>Partial: treating b as a variable in ∂/∂w</td><td>${T(R`\frac{\partial}{\partial w}(wx + b) = x + 1`)}</td><td>${T('x')} (b is a constant here)</td></tr>
      <tr><td>Numeric derivative with a huge h</td><td>h = 1: slope of x² at 3 = 7</td><td>h = 0.001: 6.001 ≈ 6</td></tr>
      <tr><td>Numeric derivative with a tiny h</td><td>h = 1e-15: 5.329 (round-off)</td><td>keep h around 1e-3 to 1e-8</td></tr>
      <tr><td>Thinking f′ = 0 always means minimum</td><td>${T('-x^2')} at 0 "is a minimum"</td><td>check ${T("f''")}: ${T("-2 < 0")} → maximum</td></tr>
      <tr><td>Learning rate too big</td><td>η = 1.1 on (w − 3)²: error 345</td><td>η = 0.1: error 0.1038 after 10 steps</td></tr></table>`,
    tb: `
    <table class="t"><tr><th>Thappu</th><th>Thappaana vazhi</th><th>Sariyaana vazhi</th></tr>
      <tr><td>Inner derivative marandhudradhu</td><td>${T(R`\frac{d}{dx}(3x+1)^2 = 2(3x+1)`)}</td><td>${T(R`2(3x+1)\cdot 3 = 6(3x+1)`)}</td></tr>
      <tr><td>Constant-ku power rule</td><td>${T(R`\frac{d}{dx}(9) = 9`)}</td><td>${T('0')}</td></tr>
      <tr><td>Update-la thappu sign</td><td>${T(R`w \leftarrow w + \eta E'(w)`)} (mela pogum)</td><td>${T(R`w \leftarrow w - \eta E'(w)`)}</td></tr>
      <tr><td>Partial: ∂/∂w-la b-a variable-aa eduthukkuradhu</td><td>${T(R`\frac{\partial}{\partial w}(wx + b) = x + 1`)}</td><td>${T('x')} (inga b constant)</td></tr>
      <tr><td>Periya h-oda numeric derivative</td><td>h = 1: 3-la x² slope = 7</td><td>h = 0.001: 6.001 ≈ 6</td></tr>
      <tr><td>Romba chinna h-oda numeric derivative</td><td>h = 1e-15: 5.329 (round-off)</td><td>h-a 1e-3 to 1e-8 kitta vechukkonga</td></tr>
      <tr><td>f′ = 0 na eppovum minimum nu ninaikkuradhu</td><td>${T('-x^2')} 0-la "minimum"</td><td>${T("f''")} check: ${T("-2 < 0")} → maximum</td></tr>
      <tr><td>Learning rate romba periyadhu</td><td>(w − 3)²-la η = 1.1: error 345</td><td>η = 0.1: 10 steps-la error 0.1038</td></tr></table>`,
    help: { say: 'Most mistakes come from three places: forgetting the inner derivative, the sign of the update, and treating the other inputs as variables in a partial derivative.',
      steps: [['Chain rule check by expanding.', R`(3x+1)^2 = 9x^2 + 6x + 1 \Rightarrow 18x + 6 = 6(3x+1)\ \checkmark`], ['Update with + instead of − at w = 0 (slope −6, η = 0.1).', R`w = 0 + 0.1(-6) = -0.6,\ E = 12.96 > 9`], ['Correct update.', R`w = 0 - 0.1(-6) = 0.6,\ E = 5.76 < 9`], ['Round-off with h = 1e-15.', R`\frac{(3 + 10^{-15})^2 - 9}{10^{-15}} \approx 5.329 \ne 6`]],
      answer: 'Multiply by the inner derivative, subtract η·slope, hold the other inputs fixed, keep h moderate, check f″, keep η small enough.',
      tg: { say: 'Neraiya thappugal moonu idathula irundhu varum: inner derivative marappu, update sign, partial derivative-la matha inputs-a variable-aa eduthukkuradhu.',
        steps: ['Expand panni chain rule check.', 'w = 0-la − badhila + update (slope −6, η = 0.1).', 'Sariyaana update.', 'h = 1e-15-la round-off.'],
        answer: 'Inner derivative-aal multiply, η·slope-a kazhi, matha inputs fix, h nadutharam, f″ check, η podhumaana chinnadhu.' } } },

  BRIDGE_SLIDE,

  { k: 'Code trace', t: 'Trace the gradient-descent loop line by line', b: `
    <p>${L2s('The program below is the whole of gradient descent on E(w) = (w − 3)²: a function for the slope, a starting w, a learning rate, and a loop that repeats <code>w = w - eta * g</code>. Watch the values on the right change exactly as in the hand working.', 'Keezha irukura program = E(w) = (w − 3)²-la mottha gradient descent: slope-ku oru function, start w, learning rate, <code>w = w - eta * g</code>-a repeat pannura loop. Right-la values kaila panna working maadhiriye maarudhu paarunga.')}</p>
    <pre class="cb">${PY_GD}</pre>
    <p class="stepinfo" style="margin:10px 0">${ANIMHELP}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'Each pass of the loop: compute the slope g at the current w, then move w by −eta × g, then print. Three passes give 0.6, 1.08, 1.464.',
      steps: [['Pass 1: w = 0.', R`g = 2(0 - 3) = -6,\quad w = 0 - 0.1(-6) = 0.6`], ['Pass 2: w = 0.6.', R`g = 2(0.6 - 3) = -4.8,\quad w = 0.6 + 0.48 = 1.08`], ['Pass 3: w = 1.08.', R`g = 2(1.08 - 3) = -3.84,\quad w = 1.08 + 0.384 = 1.464`], ['Printed output.', R`1\ 0.6 \qquad 2\ 1.08 \qquad 3\ 1.464`]],
      answer: 'Output: 1 0.6 / 2 1.08 / 3 1.464 — the same numbers as the hand working.',
      tg: { say: 'Loop-oda ovvoru suthu: ippo irukura w-la slope g kandupidi, w-a −eta × g nagatthu, print pannu. Moonu suthu: 0.6, 1.08, 1.464.',
        steps: ['Suthu 1: w = 0.', 'Suthu 2: w = 0.6.', 'Suthu 3: w = 1.08.', 'Print aana output.'],
        answer: 'Output: 1 0.6 / 2 1.08 / 3 1.464 — kaila panna adhe numbers.' } },
    check: { q: 'In the trace, what is g during the third pass of the loop?', opts: ['−4.8', '−3.84', '1.464'], ans: 1,
      why: 'At the start of pass 3, w = 1.08, so g = 2(1.08 − 3) = −3.84.', hint: 'Use the w printed after pass 2.',
      tg: { q: 'Trace-la loop-oda moonaavadhu suthu-la g enna?', why: 'Suthu 3 start-la w = 1.08, so g = 2(1.08 − 3) = −3.84.', hint: 'Suthu 2-ku appuram print aana w-a use pannunga.' } } },

  { k: 'Looking ahead', t: 'Preview: backpropagation is the chain rule many times (Unit V)', b: `
    <p>A one-neuron network: ${T(R`z = wx + b`)}, ${T(R`a = \sigma(z)`)}, error ${T(R`E = (a - y)^2`)}. To train w we need ${T(R`\frac{\partial E}{\partial w}`)}: the chain has three links.</p>
    <div class="fbox">${tex(R`\frac{\partial E}{\partial w} = \underbrace{2(a - y)}_{\partial E/\partial a}\;\cdot\;\underbrace{\sigma(z)(1-\sigma(z))}_{\partial a/\partial z}\;\cdot\;\underbrace{x}_{\partial z/\partial w}`)}</div>
    <p>Example: x = 1, w = 0, b = 0, y = 1 → z = 0, a = 0.5, E = 0.25. ${T(R`\frac{\partial E}{\partial w} = 2(-0.5)(0.25)(1) = -0.25`)}: increase w.</p>
    <div class="remember"><b>Backpropagation</b> computes these products from the error <b>backwards</b> through every layer, reusing the pieces. You will study it fully in Unit V; for now remember: <b>it is only the chain rule, link by link</b>, followed by a gradient-descent step.</div>`,
    tb: `
    <p>Oru-neuron network: ${T(R`z = wx + b`)}, ${T(R`a = \sigma(z)`)}, error ${T(R`E = (a - y)^2`)}. w-a train panna ${T(R`\frac{\partial E}{\partial w}`)} venum: chain-la moonu links.</p>
    <div class="fbox">${tex(R`\frac{\partial E}{\partial w} = \underbrace{2(a - y)}_{\partial E/\partial a}\;\cdot\;\underbrace{\sigma(z)(1-\sigma(z))}_{\partial a/\partial z}\;\cdot\;\underbrace{x}_{\partial z/\partial w}`)}</div>
    <p>Udhaaranam: x = 1, w = 0, b = 0, y = 1 → z = 0, a = 0.5, E = 0.25. ${T(R`\frac{\partial E}{\partial w} = 2(-0.5)(0.25)(1) = -0.25`)}: w-a adhigam pannu.</p>
    <div class="remember"><b>Backpropagation</b> indha products-a error-la irundhu <b>pinnaadi</b> ovvoru layer-um vazhiya, pieces-a reuse panni kandupidikkum. Unit V-la full-aa padippom; ippodhaikku nyaabagam: <b>adhu chain rule mattum dhaan, link by link</b>, appuram oru gradient-descent step.</div>`,
    help: { say: 'A network is a chain of simple functions. Multiply the derivative of each link, from the error back to the weight, and you have the gradient. That is backpropagation.',
      formula: [[R`\frac{\partial E}{\partial w} = \frac{\partial E}{\partial a}\cdot\frac{\partial a}{\partial z}\cdot\frac{\partial z}{\partial w}`, L2s('chain rule with three links', 'moonu links-oda chain rule')]],
      steps: [['Forward pass.', R`z = 0(1) + 0 = 0,\ a = \sigma(0) = 0.5,\ E = (0.5 - 1)^2 = 0.25`], ['Link 1.', R`\tfrac{\partial E}{\partial a} = 2(0.5 - 1) = -1`], ['Link 2.', R`\tfrac{\partial a}{\partial z} = 0.5(1 - 0.5) = 0.25`], ['Link 3.', R`\tfrac{\partial z}{\partial w} = x = 1`], ['Multiply.', R`\tfrac{\partial E}{\partial w} = (-1)(0.25)(1) = -0.25`]],
      answer: '∂E/∂w = −0.25: a gradient step with η = 1 would give w = 0.25.',
      tg: { say: 'Network = simple functions-oda chain. Error-la irundhu weight varaikkum ovvoru link derivative-ayum multiply pannunga: gradient kidaikkum. Adhu dhaan backpropagation.',
        steps: ['Forward pass.', 'Link 1.', 'Link 2.', 'Link 3.', 'Multiply.'],
        answer: '∂E/∂w = −0.25: η = 1-oda gradient step w = 0.25 kudukkum.' } } },
];

/* ---------- Maths lab ---------- */
const QF = x => x * x - 4 * x + 5, dQF = x => 2 * x - 4;      // the "error curve" of tool 1
const zoneSlope = s => Math.abs(s) < 1 ? 'ok' : Math.abs(s) < 3 ? 'mid' : 'bad';
const zoneK = k => k <= 1 ? 'bad' : k === 2 ? 'mid' : k <= 11 ? 'ok' : k <= 13 ? 'mid' : 'bad';
const zoneZ = z => Math.abs(z) <= 2 ? 'ok' : Math.abs(z) <= 4 ? 'mid' : 'bad';
const ZI = { ok: '✅', mid: '⚠', bad: '❌' };
const MATHLAB = [
  { t: 'Tangent line explorer', tag: 'Derivative',
    intro: { word: 'Tangent and derivative at a point', plain: 'Slide the point along the curve. The orange line touches the curve there and has the same steepness: its slope is the derivative at that point.',
      maths: `${T(R`f(x) = x^2 - 4x + 5,\ f'(x) = 2x - 4`)}. Tangent at ${T('x_0')}: ${T(R`y = f(x_0) + f'(x_0)(x - x_0)`)}.`,
      ml: 'Think of f as the error of a model with one weight x. The slope tells which way to move x and how far we are from the bottom (where the slope is 0).',
      eg: 'At x₀ = 3: f = 2, slope 2, tangent y = 2 + 2(x − 3) = 2x − 4.',
      tg: { plain: 'Point-a curve mela nagatthunga. Orange line anga curve-a thottu adhe saivu-oda irukku: adhoda slope = andha point-la derivative.',
        maths: `${T(R`f(x) = x^2 - 4x + 5,\ f'(x) = 2x - 4`)}. ${T('x_0')}-la tangent: ${T(R`y = f(x_0) + f'(x_0)(x - x_0)`)}.`,
        ml: 'f-a oru weight x irukura model-oda error-aa ninainga. Slope x-a endha pakkam nagatthanum, bottom-la irundhu (slope 0) evlo dooram nu sollum.',
        eg: 'x₀ = 3-la: f = 2, slope 2, tangent y = 2 + 2(x − 3) = 2x − 4.' } },
    say: 'Move <b>x₀</b>. Watch the slope, the tangent line and the zone: green near the bottom (|slope| < 1), amber on the sides, red where the curve is steep. Then press <b>Start the tour</b> to see the limit definition: secant lines that turn into the tangent.',
    say_tg: '<b>x₀</b>-a nagatthunga. Slope, tangent line, zone paarunga: bottom kitta green (|slope| < 1), pakkangalla amber, curve saivaa irukura idathula red. Appuram <b>Start the tour</b> press panni limit definition paarunga: secant lines tangent-aa maarudhu.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('|slope| < 1: near the minimum', '|slope| < 1: minimum kitta')}</span><span class="z-mid">⚠ ${L2('1 ≤ |slope| < 3: on the side', '1 ≤ |slope| < 3: pakkatthula')}</span><span class="z-bad">❌ ${L2('|slope| ≥ 3: steep, far from the minimum', '|slope| ≥ 3: saivu, minimum-la irundhu dooram')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Slope at different points (impact table)', 'Vera vera points-la slope (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: -1, x2: 0.5, color: '#c9403a', label: '❌' }, { x1: 0.5, x2: 1.5, color: '#d97706', label: '⚠' }, { x1: 1.5, x2: 2.5, color: '#0f766e', label: '✅' }, { x1: 2.5, x2: 3.5, color: '#d97706', label: '⚠' }, { x1: 3.5, x2: 5, color: '#c9403a', label: '❌' }];
      const base = { x: [-1, 5], y: [-2, 11], xlabel: 'x', ylabel: 'f(x)', bands: BANDS };
      const pl = MK.plot(el.querySelector('.plothost'), Object.assign({ fns: [{ f: QF, color: '#2e44b8' }] }, base));
      let x0 = 3;
      const go = () => {
        const fx = QF(x0), s = dQF(x0), z = zoneSlope(s);
        pl.draw({ fns: [{ f: QF, color: '#2e44b8' }, { f: x => fx + s * (x - x0), color: '#d97706', width: 2 }], points: [{ x: x0, y: fx, label: `slope ${nn(s)}` }], segs: [], vlines: [], texts: [] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ Slope ${nn(s)}: almost flat. We are near the minimum (x = 2).`, `✅ Slope ${nn(s)}: kittatthatta flat. Minimum (x = 2) kitta irukkom.`)
          : z === 'mid' ? L2(`⚠ Slope ${nn(s)}: ${s < 0 ? 'the curve goes down to the right, so the minimum is to the right' : 'the curve goes up to the right, so the minimum is to the left'}.`, `⚠ Slope ${nn(s)}: ${s < 0 ? 'right pakkam curve keezha pogudhu, so minimum right-la' : 'right pakkam curve mela pogudhu, so minimum left-la'}.`)
          : L2(`❌ Slope ${nn(s)}: steep. We are far from the minimum; gradient descent would take a big step ${s < 0 ? 'right' : 'left'}.`, `❌ Slope ${nn(s)}: romba saivu. Minimum-la irundhu dooram; gradient descent ${s < 0 ? 'right' : 'left'}-ku periya step edukkum.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">f′(${nn(x0)}) = ${nn(s)}</div>${tex(`f(${nn(x0)}) = (${nn(x0)})^2 - 4(${nn(x0)}) + 5 = ${nn(fx)}`)}${tex(`f'(${nn(x0)}) = 2(${nn(x0)}) - 4 = ${nn(s)}`)}${tex(`\\text{tangent: } y = ${nn(fx)} + (${nn(s)})(x - ${nn(x0)})`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>x₀</th><th>f(x₀)</th><th>f′(x₀)</th><th>${L2('which way is down', 'endha pakkam keezha')}</th><th>zone</th></tr>${[0, 1, 2, 3, 4].map(v => `<tr class="${Math.abs(v - x0) < 1e-9 ? 'cur' : ''}"><td>${v}</td><td>${QF(v)}</td><td>${dQF(v)}</td><td>${dQF(v) < 0 ? L2('right →', 'right →') : dQF(v) > 0 ? L2('← left', '← left') : L2('flat: minimum', 'flat: minimum')}</td><td>${ZI[zoneSlope(dQF(v))]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'x₀', min: -1, max: 5, step: 0.1, value: x0, onInput: v => { x0 = v; go(); } });
      go();
      const sec = h => { const y1 = QF(3), y2 = QF(3 + h), m = (y2 - y1) / h; return { fns: [{ f: QF, color: '#2e44b8' }, { f: x => y1 + m * (x - 3), color: '#6d4bc2', width: 2, dash: true }], points: [{ x: 3, y: 2, label: '(3, 2)', left: true }, { x: 3 + h, y: y2, color: '#6d4bc2', label: `slope ${nn(m)}` }], segs: [], vlines: [], texts: [] }; };
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Two points, h = 2.</b> The purple line (secant) joins (3, 2) and (5, 10). Its slope is rise ÷ run.', '<b>1 · Rendu points, h = 2.</b> Purple line (secant) (3, 2), (5, 10)-a join pannudhu. Adhoda slope = yetram ÷ nagarvu.'), tex: R`\frac{f(5) - f(3)}{2} = \frac{10 - 2}{2} = 4`, draw: sec(2) },
        { t: L2('<b>2 · h = 1.</b> Second point (4, 5): the secant is less steep.', '<b>2 · h = 1.</b> Rendaavadhu point (4, 5): secant saivu kammi.'), tex: R`\frac{5 - 2}{1} = 3`, draw: sec(1) },
        { t: L2('<b>3 · h = 0.5.</b> (3.5, 3.25).', '<b>3 · h = 0.5.</b> (3.5, 3.25).'), tex: R`\frac{3.25 - 2}{0.5} = 2.5`, draw: sec(0.5) },
        { t: L2('<b>4 · h = 0.1.</b> (3.1, 2.21). The secant almost lies on the curve near x = 3.', '<b>4 · h = 0.1.</b> (3.1, 2.21). x = 3 kitta secant kittatthatta curve mela.'), tex: R`\frac{2.21 - 2}{0.1} = 2.1`, draw: sec(0.1) },
        { t: L2('<b>5 · The pattern.</b> The secant slope is 2 + h. As h → 0 it becomes 2: the tangent (orange).', '<b>5 · Pattern.</b> Secant slope = 2 + h. h → 0 aanaa 2: tangent (orange).'), tex: R`\lim_{h\to 0}\frac{f(3+h) - f(3)}{h} = \lim_{h\to 0}\frac{h^2 + 2h}{h} = \lim_{h\to 0}(2 + h) = 2`,
          draw: { fns: [{ f: QF, color: '#2e44b8' }, { f: x => 2 + 2 * (x - 3), color: '#d97706', width: 2 }], points: [{ x: 3, y: 2, label: "f'(3) = 2" }], segs: [], vlines: [], texts: [] } },
        { t: L2('<b>6 · Same as the rule.</b> f′(x) = 2x − 4 gives f′(3) = 2 at once, without any limit.', '<b>6 · Rule-um adhe.</b> f′(x) = 2x − 4 udane f′(3) = 2 kudukkum, limit illaama.'), tex: R`f'(3) = 2(3) - 4 = 2`,
          draw: { fns: [{ f: QF, color: '#2e44b8' }, { f: x => 2 + 2 * (x - 3), color: '#d97706', width: 2 }], points: [{ x: 3, y: 2, label: 'slope 2' }, { x: 2, y: 1, color: '#0f766e', label: 'min (2, 1)', left: true }], segs: [], vlines: [], texts: [] } },
      ], { title: L2('The limit definition on this graph', 'Indha graph-la limit definition'), onEnd: go });
    } },

  { t: 'How small should h be?', tag: 'Numeric derivative',
    intro: { word: 'Numeric (finite-difference) derivative', plain: 'A computer cannot take a limit, so it uses a small h in (f(x + h) − f(x)) ÷ h. Too big an h gives the slope of a secant, not the tangent; too tiny an h loses digits (round-off).',
      maths: `${T(R`f'(x) \approx \frac{f(x+h) - f(x)}{h}`)}. For ${T('f = x^2')} at 3 the exact value is 6 and the error is exactly h (before round-off).`,
      ml: 'Libraries use exact derivatives (autograd), but programmers use the numeric one to <b>check</b> their gradient code ("gradient checking").',
      eg: 'h = 0.001 → 6.001; h = 1e-15 → 5.329 (wrong because of round-off).',
      tg: { plain: 'Computer-aal limit edukka mudiyaadhu, so (f(x + h) − f(x)) ÷ h-la oru chinna h use pannum. Romba periya h secant slope kudukkum, tangent illa; romba romba chinna h digits-a izhakkum (round-off).',
        maths: `${T(R`f'(x) \approx \frac{f(x+h) - f(x)}{h}`)}. 3-la ${T('f = x^2')}-ku exact value 6, error sariyaa h (round-off-ku munnaadi).`,
        ml: 'Libraries exact derivatives (autograd) use pannum, aana programmers thangaloda gradient code-a <b>check</b> panna numeric-a use pannuvaanga ("gradient checking").',
        eg: 'h = 0.001 → 6.001; h = 1e-15 → 5.329 (round-off-aala thappu).' } },
    say: 'Move <b>k</b>; the step is h = 10<sup>−k</sup>. The graph shows log₁₀ of the error for every k: it goes down (better) until about k = 8, then up again (round-off).',
    say_tg: '<b>k</b>-a nagatthunga; step h = 10<sup>−k</sup>. Graph ovvoru k-kkum error-oda log₁₀ kaattum: k = 8 varaikkum keezha (better), appuram thirumba mela (round-off).',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('h between 1e-3 and 1e-11: accurate', 'h 1e-3-ku 1e-11-ku naduvula: accurate')}</span><span class="z-mid">⚠ ${L2('h = 0.01 or 1e-12, 1e-13: a little off', 'h = 0.01 illa 1e-12, 1e-13: konjam thappu')}</span><span class="z-bad">❌ ${L2('h ≥ 0.1 (secant) or h ≤ 1e-14 (round-off)', 'h ≥ 0.1 (secant) illa h ≤ 1e-14 (round-off)')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Every h (impact table)', 'Ovvoru h-um (impact table)')}</div><div class="imp"></div>`;
      const D = Array.from({ length: 16 }, (_, k) => { const h = Math.pow(10, -k), d = (sq(3 + h) - 9) / h; return { k, h, d, e: Math.abs(d - 6) }; });
      const lg = e => Math.log10(Math.max(e, 1e-12));
      const BANDS = [{ x1: -0.5, x2: 1.5, color: '#c9403a', label: '❌' }, { x1: 1.5, x2: 2.5, color: '#d97706', label: '⚠' }, { x1: 2.5, x2: 11.5, color: '#0f766e', label: '✅' }, { x1: 11.5, x2: 13.5, color: '#d97706', label: '⚠' }, { x1: 13.5, x2: 15.5, color: '#c9403a', label: '❌' }];
      const segs = D.slice(1).map((o, i) => ({ x1: D[i].k, y1: lg(D[i].e), x2: o.k, y2: lg(o.e), color: '#2e44b8', width: 2 }));
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-0.5, 15.5], y: [-9, 1], xlabel: 'k  (h = 10^-k)', ylabel: 'log10(error)', bands: BANDS, segs, points: D.map(o => ({ x: o.k, y: lg(o.e), r: 4, color: '#2e44b8' })) });
      let k = 3;
      const go = () => {
        const o = D[k], z = zoneK(k);
        pl.draw({ points: D.map(p => ({ x: p.k, y: lg(p.e), r: p.k === k ? 8 : 4, color: p.k === k ? '#d97706' : '#2e44b8', label: p.k === k ? `error ${o.e.toExponential(2)}` : '' })) });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ h = 1e-${k}: the estimate ${o.d} is very close to 6.`, `✅ h = 1e-${k}: estimate ${o.d} 6-ku romba kitta.`)
          : k <= 2 ? (z === 'bad' ? L2(`❌ h = ${o.h}: too big. This is the slope of a secant (6 + h), not the tangent.`, `❌ h = ${o.h}: romba periyadhu. Idhu secant slope (6 + h), tangent illa.`) : L2(`⚠ h = 0.01: error 0.01. OK for a rough idea, not for checking code.`, `⚠ h = 0.01: error 0.01. Rough idea-ku OK, code check-ku podhaadhu.`))
          : z === 'mid' ? L2(`⚠ h = 1e-${k}: round-off starts. f(3 + h) and f(3) agree in almost all digits, so their difference loses accuracy.`, `⚠ h = 1e-${k}: round-off start aagudhu. f(3 + h), f(3) kittatthatta ella digits-layum same, so difference accuracy izhakkum.`)
          : L2(`❌ h = 1e-${k}: round-off ruins it: ${o.d} instead of 6.`, `❌ h = 1e-${k}: round-off kedukkudhu: 6-ku badhila ${o.d}.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">≈ ${o.d.toPrecision(10)}</div>${tex(`\\frac{(3 + 10^{-${k}})^2 - 9}{10^{-${k}}} = ${o.d.toPrecision(10)}`)}${tex(`\\text{error} = |${o.d.toPrecision(10)} - 6| = ${o.e.toExponential(2).replace('e', '\\times 10^{') + '}'}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>k</th><th>h</th><th>${L2('estimate', 'estimate')}</th><th>${L2('error', 'error')}</th><th>zone</th></tr>${D.map(r => `<tr class="${r.k === k ? 'cur' : ''}"><td>${r.k}</td><td>1e-${r.k}</td><td>${r.d.toPrecision(10)}</td><td>${r.e.toExponential(2)}</td><td>${ZI[zoneK(r.k)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'k', min: 0, max: 15, step: 1, value: k, fmt: v => `${v}  (h = 1e-${v})`, onInput: v => { k = v; go(); } });
      go();
    } },

  { t: 'Sigmoid and its slope', tag: 'Chain rule',
    intro: { word: 'Slope of the sigmoid, σ′ = σ(1 − σ)', plain: 'The sigmoid turns a score z into a value between 0 and 1. Its slope is biggest in the middle (z = 0) and almost zero at the ends, where the curve is flat.',
      maths: `${T(R`\sigma(z) = \frac{1}{1 + e^{-z}}`)}, ${T(R`\sigma'(z) = \sigma(z)(1 - \sigma(z)) \le 0.25`)} (chain rule).`,
      ml: 'Gradient descent multiplies by σ′ when it trains through a sigmoid. Where σ′ is tiny the weights hardly move: the vanishing-gradient problem.',
      eg: 'z = 0: σ = 0.5, σ′ = 0.25. z = 4: σ = 0.982, σ′ = 0.0177.',
      tg: { plain: 'Sigmoid oru score z-a 0-ku 1-ku naduvula irukura value-aa maathum. Adhoda slope naduvula (z = 0) romba adhigam, ends-la kittatthatta zero, anga curve flat.',
        maths: `${T(R`\sigma(z) = \frac{1}{1 + e^{-z}}`)}, ${T(R`\sigma'(z) = \sigma(z)(1 - \sigma(z)) \le 0.25`)} (chain rule).`,
        ml: 'Sigmoid vazhiya train pannum bodhu gradient descent σ′-aal multiply pannum. σ′ romba chinnadha irundhaa weights kittatthatta nagaraadhu: vanishing-gradient problem.',
        eg: 'z = 0: σ = 0.5, σ′ = 0.25. z = 4: σ = 0.982, σ′ = 0.0177.' } },
    say: 'Move <b>z</b>. Blue: σ(z). Purple dashed: σ′(z). Orange: the tangent to σ at z. The zone says whether a weight behind this neuron would still learn well.',
    say_tg: '<b>z</b>-a nagatthunga. Blue: σ(z). Purple dashed: σ′(z). Orange: z-la σ-oda tangent. Indha neuron-ku pinnaadi irukura weight nalla learn pannumaa nu zone sollum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('|z| ≤ 2: slope ≥ 0.105, learns well', '|z| ≤ 2: slope ≥ 0.105, nalla learn pannum')}</span><span class="z-mid">⚠ ${L2('2 < |z| ≤ 4: slope down to 0.0177', '2 < |z| ≤ 4: slope 0.0177 varaikkum')}</span><span class="z-bad">❌ ${L2('|z| > 4: slope < 0.0177, almost no learning', '|z| > 4: slope < 0.0177, kittatthatta learning illa')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('σ and σ′ at chosen z (impact table)', 'Choose panna z-la σ, σ′ (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: -8, x2: -4, color: '#c9403a', label: '❌' }, { x1: -4, x2: -2, color: '#d97706', label: '⚠' }, { x1: -2, x2: 2, color: '#0f766e', label: '✅' }, { x1: 2, x2: 4, color: '#d97706', label: '⚠' }, { x1: 4, x2: 8, color: '#c9403a', label: '❌' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-8, 8], y: [-0.1, 1.1], xlabel: 'z', ylabel: 'σ(z), σ′(z)', bands: BANDS, fns: [{ f: sig, color: '#2e44b8' }, { f: dsig, color: '#6d4bc2', dash: true }] });
      let z = 0;
      const go = () => {
        const s = sig(z), d = dsig(z), zn = zoneZ(z);
        pl.draw({ fns: [{ f: sig, color: '#2e44b8', label: 'σ(z)' }, { f: dsig, color: '#6d4bc2', dash: true, label: "σ′(z)" }, { f: t => s + d * (t - z), color: '#d97706', width: 2 }], points: [{ x: z, y: s, label: `σ = ${f4(s)}` }, { x: z, y: d, color: '#6d4bc2', label: `σ′ = ${f4(d)}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${zn}">${zn === 'ok' ? L2(`✅ σ′ = ${f4(d)}: the neuron is in its sensitive middle part; gradients pass through well.`, `✅ σ′ = ${f4(d)}: neuron adhoda sensitive nadu part-la; gradients nalla pogum.`)
          : zn === 'mid' ? L2(`⚠ σ′ = ${f4(d)}: the curve is flattening; learning slows down.`, `⚠ σ′ = ${f4(d)}: curve flat aagudhu; learning slow aagum.`)
          : L2(`❌ σ′ = ${f4(d)}: saturated. The gradient almost vanishes, so weights behind this neuron barely change.`, `❌ σ′ = ${f4(d)}: saturate aagiduchu. Gradient kittatthatta marainjidum, so indha neuron-ku pinnaadi weights kittatthatta maaradhu.`)}</div>`;
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">σ′(${nn(z)}) = ${f4(d)}</div>${tex(`\\sigma(${nn(z)}) = \\frac{1}{1 + e^{${nn(-z)}}} = \\frac{1}{1 + ${f4(Math.exp(-z))}} = ${f4(s)}`)}${tex(`\\sigma'(${nn(z)}) = ${f4(s)}\\,(1 - ${f4(s)}) = ${f4(d)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>z</th><th>σ(z)</th><th>1 − σ</th><th>σ′(z)</th><th>zone</th></tr>${[-6, -4, -2, 0, 2, 4, 6].map(v => `<tr class="${Math.abs(v - z) < 1e-9 ? 'cur' : ''}"><td>${v}</td><td>${f4(sig(v))}</td><td>${f4(1 - sig(v))}</td><td>${f4(dsig(v))}</td><td>${ZI[zoneZ(v)]}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'z', min: -8, max: 8, step: 0.1, value: z, onInput: v => { z = v; go(); } });
      go();
    } },

  { t: 'Learning-rate lab', tag: 'Gradient descent',
    intro: { word: 'Learning rate η (eta)', plain: 'The size of each downhill step. Too small: you crawl. Good: you reach the bottom quickly. Too big: you jump over the valley and can even fly off (diverge).',
      maths: `${T(R`w_{k+1} = w_k - \eta\,E'(w_k)`)} on ${T(R`E(w) = (w-3)^2`)}: ${T(R`w_k - 3 = (1 - 2\eta)^k(w_0 - 3)`)}. Converges only for ${T(R`0 < \eta < 1`)}.`,
      ml: 'The learning rate is the most important setting when training any neural network (Keras / PyTorch: <code>lr</code>).',
      eg: 'η = 0.1: w = 0.6, 1.08, 1.464, …; η = 1.1: w = 6.6, −1.32, 8.184, … (diverges).',
      tg: { plain: 'Ovvoru keezha-irangura step-oda size. Romba chinnadhu: oorndhu pogum. Nalladhu: seekiram bottom-ku varum. Romba periyadhu: pallatha thaandi kudhikkum, parandhu poidum kooda (diverge).',
        maths: `${T(R`E(w) = (w-3)^2`)}-la ${T(R`w_{k+1} = w_k - \eta\,E'(w_k)`)}: ${T(R`w_k - 3 = (1 - 2\eta)^k(w_0 - 3)`)}. ${T(R`0 < \eta < 1`)}-ku mattum converge.`,
        ml: 'Endha neural network train pannaalum learning rate dhaan romba mukkiyamaana setting (Keras / PyTorch: <code>lr</code>).',
        eg: 'η = 0.1: w = 0.6, 1.08, 1.464, …; η = 1.1: w = 6.6, −1.32, 8.184, … (diverge).' } },
    say: 'Move <b>η</b> and <b>steps</b>. The top graph shows the path of w on the error curve (start w₀ = 0). The bottom graph shows the error after 10 steps for every η, with the zones; the dashed line is your η. Take the tour for two steps by hand.',
    say_tg: '<b>η</b>, <b>steps</b> nagatthunga. Mela graph error curve-la w pogura path kaattum (start w₀ = 0). Keezha graph ovvoru η-kkum 10 steps-ku appuram error-a zones-oda kaattum; dashed line unga η. Kaila rendu steps-ku tour edunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="plothost2"></div><div class="zlegend"><span class="z-ok">✅ ${L2('0.1 ≤ η ≤ 0.5: good', '0.1 ≤ η ≤ 0.5: nalladhu')}</span><span class="z-mid">⚠ ${L2('η < 0.1 crawls · 0.5 < η < 1 zig-zags', 'η < 0.1 oorum · 0.5 < η < 1 zig-zag')}</span><span class="z-bad">❌ ${L2('η ≥ 1: never settles or diverges', 'η ≥ 1: settle aagaadhu illa diverge')}</span></div></div><div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('Effect of η after 10 steps (impact table)', '10 steps-ku appuram η-oda effect (impact table)')}</div><div class="imp"></div>`;
      const pl = MK.plot(el.querySelector('.plothost'), { x: [-4, 10], y: [0, 40], xlabel: 'w', ylabel: 'E(w) = (w − 3)²', fns: [{ f: E1, color: '#2e44b8' }] });
      const BANDS = [{ x1: 0, x2: 0.1, color: '#d97706', label: '⚠' }, { x1: 0.1, x2: 0.5, color: '#0f766e', label: '✅' }, { x1: 0.5, x2: 1, color: '#d97706', label: '⚠' }, { x1: 1, x2: 1.2, color: '#c9403a', label: '❌' }];
      const E10 = e => 9 * Math.pow(1 - 2 * e, 20);
      const pl2 = MK.plot(el.querySelector('.plothost2'), { x: [0, 1.2], y: [0, 10], h: 260, xlabel: 'η', ylabel: 'E after 10 steps', bands: BANDS, fns: [{ f: E10, color: '#6d4bc2' }] });
      let eta = 0.1, n = 10;
      const pathDraw = (ws, hi) => { const vis = ws.filter(w => Math.abs(w) < 14); return { fns: [{ f: E1, color: '#2e44b8' }], segs: vis.slice(1).map((w, i) => ({ x1: vis[i], y1: E1(vis[i]), x2: w, y2: E1(w), color: '#d97706', width: 2 })), points: vis.map((w, i) => ({ x: w, y: E1(w), r: i === vis.length - 1 ? 7 : 4, color: i === 0 ? '#0f766e' : '#d97706', label: hi && i < hi.length ? hi[i] : '' })), vlines: [{ x: 3, color: '#0f766e', label: 'min' }], texts: [] }; };
      const go = () => {
        const ws = gdPath(eta, n), wn = ws[n], z = zoneEta(eta);
        pl.draw(pathDraw(ws));
        pl2.draw({ vlines: [{ x: eta, label: `η = ${nn(eta)}` }], points: [{ x: eta, y: Math.min(E10(eta), 10), label: `E₁₀ = ${E10(eta) < 1000 ? nn(E10(eta)) : E10(eta).toExponential(1)}` }] });
        el.querySelector('.zv').innerHTML = `<div class="zverdict z-${z}">${z === 'ok' ? L2(`✅ η = ${nn(eta)}: every step shrinks the distance to w = 3 by the factor ${nn(Math.abs(1 - 2 * eta))}.`, `✅ η = ${nn(eta)}: ovvoru step-um w = 3-ku dooratha ${nn(Math.abs(1 - 2 * eta))} factor-aal kuraikkum.`)
          : z === 'bad' ? L2(`❌ η = ${nn(eta)}: the factor |1 − 2η| = ${nn(Math.abs(1 - 2 * eta))} ≥ 1, so w ${eta === 1 ? 'bounces between 0 and 6 forever' : 'flies away from the minimum'}.`, `❌ η = ${nn(eta)}: factor |1 − 2η| = ${nn(Math.abs(1 - 2 * eta))} ≥ 1, so w ${eta === 1 ? '0-kkum 6-kkum naduvula eppovum kudhikkum' : 'minimum-la irundhu parandhu pogum'}.`)
          : eta < 0.1 ? L2(`⚠ η = ${nn(eta)}: too small. After ${n} steps w is only ${nn(wn)}.`, `⚠ η = ${nn(eta)}: romba chinnadhu. ${n} steps-ku appuram-um w ${nn(wn)} dhaan.`)
          : L2(`⚠ η = ${nn(eta)}: factor 1 − 2η = ${nn(1 - 2 * eta)} is negative, so w jumps across the minimum each step (zig-zag) but still settles.`, `⚠ η = ${nn(eta)}: factor 1 − 2η = ${nn(1 - 2 * eta)} negative, so ovvoru step-um w minimum-a thaandi kudhikkum (zig-zag), aana settle aagum.`)}</div>`;
        const show = ws.slice(0, 4);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">w<sub>${n}</sub> = ${Math.abs(wn) < 1e6 ? nn(wn) : wn.toExponential(2)}</div>${show.slice(1).map((w, i) => tex(`w_{${i + 1}} = ${nn(show[i])} - ${nn(eta)}\\cdot 2(${nn(show[i])} - 3) = ${nn(w)}`)).join('')}${tex(`E(w_{${n}}) = ${Math.abs(wn) < 1e6 ? nn(E1(wn)) : E1(wn).toExponential(2)}`)}`;
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>η</th><th>w₁</th><th>w₂</th><th>w₁₀</th><th>E(w₁₀)</th><th>zone</th></tr>${[0.01, 0.05, 0.1, 0.3, 0.5, 0.8, 1, 1.1].map(e => { const p = gdPath(e, 10); return `<tr class="${Math.abs(e - eta) < 1e-9 ? 'cur' : ''}"><td>${e}</td><td>${nn(p[1])}</td><td>${nn(p[2])}</td><td>${nn(p[10])}</td><td>${nn(E1(p[10]))}</td><td>${ZI[zoneEta(e)]}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'η (learning rate)', min: 0.01, max: 1.2, step: 0.01, value: eta, onInput: v => { eta = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: L2('steps', 'steps'), min: 1, max: 20, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · Start.</b> w₀ = 0, error 9. Slope there: E′(0) = 2(0 − 3) = −6 (downhill is to the right).', '<b>1 · Start.</b> w₀ = 0, error 9. Anga slope: E′(0) = 2(0 − 3) = −6 (keezha = right pakkam).'), tex: R`E(0) = 9,\quad E'(0) = -6`, draw: pathDraw([0], ['w₀ = 0']) },
        { t: L2('<b>2 · Step 1 (η = 0.1).</b> Move against the slope by η × slope.', '<b>2 · Step 1 (η = 0.1).</b> Slope-ku ethira η × slope nagaru.'), tex: R`w_1 = 0 - 0.1(-6) = 0.6,\quad E = (0.6 - 3)^2 = 5.76`, draw: pathDraw([0, 0.6], ['w₀', 'w₁ = 0.6']) },
        { t: L2('<b>3 · Step 2.</b> New slope at 0.6 is −4.8: smaller, because we are closer to the bottom.', '<b>3 · Step 2.</b> 0.6-la pudhu slope −4.8: chinnadhu, yenna bottom-ku kitta vandhuttom.'), tex: R`w_2 = 0.6 - 0.1(-4.8) = 1.08,\quad E = 3.6864`, draw: pathDraw([0, 0.6, 1.08], ['w₀', 'w₁', 'w₂ = 1.08']) },
        { t: L2('<b>4 · Keep going.</b> Steps shrink by themselves (factor 0.8 each). After 10 steps w = 2.6779.', '<b>4 · Continue.</b> Steps thaanaave chinnadha aagum (ovvonnum factor 0.8). 10 steps-ku appuram w = 2.6779.'), tex: R`w_{10} = 3 - 3(0.8)^{10} = 2.6779`, draw: pathDraw(gdPath(0.1, 10)) },
        { t: L2('<b>5 · Too big (η = 1.1).</b> 0 → 6.6 → −1.32 → 8.184: every jump is longer. The error explodes.', '<b>5 · Romba periyadhu (η = 1.1).</b> 0 → 6.6 → −1.32 → 8.184: ovvoru jump-um neelam. Error vedikkum.'), tex: R`w - 3 \leftarrow (1 - 2.2)(w - 3) = -1.2\,(w - 3)`, draw: pathDraw(gdPath(1.1, 4)) },
      ], { title: L2('Two steps of gradient descent on this graph', 'Indha graph-la gradient descent rendu steps'), onEnd: go });
    } },

  { t: 'Solve it by hand: your numbers', tag: 'Exam working',
    intro: { word: 'Partial derivatives and gradient-descent steps, the exam way', plain: 'An exam question gives one data point (x, y), a starting w and b, and a learning rate. You find the prediction, the error, both partial derivatives, the new w and b, and check that the error went down. Usually for one or two steps.',
      maths: `${T(R`\hat y = wx + b,\ e = \hat y - y,\ E = e^2,\ \tfrac{\partial E}{\partial w} = 2e\,x,\ \tfrac{\partial E}{\partial b} = 2e,\ w \leftarrow w - \eta\tfrac{\partial E}{\partial w},\ b \leftarrow b - \eta\tfrac{\partial E}{\partial b}`)}`,
      ml: 'This is exactly one training step of linear regression (and of a one-neuron network without activation).',
      eg: 'x = 2, y = 7, w = 1, b = 1, η = 0.05: E = 16, gradient (−16, −8), new (1.8, 1.4), new E = 4.',
      tg: { plain: 'Exam question oru data point (x, y), start w, b, learning rate kudukkum. Prediction, error, rendu partial derivatives, pudhu w, b kandupidichu error kuraindhadha check pannanum. Usually oru illa rendu steps.',
        maths: `${T(R`\hat y = wx + b,\ e = \hat y - y,\ E = e^2,\ \tfrac{\partial E}{\partial w} = 2e\,x,\ \tfrac{\partial E}{\partial b} = 2e`)}, appuram update.`,
        ml: 'Idhu sariyaa linear regression-oda oru training step (activation illaadha oru-neuron network-um adhe).',
        eg: 'x = 2, y = 7, w = 1, b = 1, η = 0.05: E = 16, gradient (−16, −8), pudhu (1.8, 1.4), pudhu E = 4.' } },
    say: 'Type x, y, the starting w and b, η and the number of steps (1 to 3). Every exam step appears below with the numbers put in.',
    say_tg: 'x, y, start w, b, η, steps ennikkai (1 to 3) type pannunga. Ovvoru exam step-um numbers pottu keezha varum.',
    widget(el){
      const F = [['x', 2], ['y', 7], ['w', 1], ['b', 1], ['eta', 0.05], ['steps', 2]];
      el.innerHTML = `<div class="calcin">${F.map(([k, v]) => `<label>${k === 'eta' ? 'η (eta)' : k === 'steps' ? L2('steps (1–3)', 'steps (1–3)') : k}<input type="number" step="any" data-k="${k}" value="${v}"></label>`).join('')}</div><div class="mlwork"></div>`;
      const g = k => +el.querySelector(`[data-k="${k}"]`).value;
      const go = () => {
        const x = g('x'), y = g('y'), eta = g('eta'), st = Math.min(3, Math.max(1, Math.round(g('steps')) || 1));
        let w = g('w'), b = g('b');
        if (![x, y, w, b, eta].every(Number.isFinite)){ el.querySelector('.mlwork').innerHTML = `<p>${L2('Type numbers in every box.', 'Ellaa box-layum numbers type pannunga.')}</p>`; return; }
        let h = '<ol class="mh-steps">';
        const Es = [];
        for (let s = 1; s <= st; s++){
          const yh = w * x + b, e = yh - y, E = e * e, dw = 2 * e * x, db = 2 * e, w2 = w - eta * dw, b2 = b - eta * db;
          Es.push(E);
          h += `<li><div class="mh-st"><b>${L2('Step', 'Step')} ${s}</b> — ${L2('prediction and error:', 'prediction, error:')}</div><div class="mh-sm">${tex(`\\hat y = wx + b = ${nn(w)}(${nn(x)}) + ${nn(b)} = ${nn(yh)},\\quad e = \\hat y - y = ${nn(yh)} - ${nn(y)} = ${nn(e)},\\quad E = e^2 = ${nn(E)}`)}</div>
            <div class="mh-st">${L2('Partial derivatives (chain rule: inner derivative x for w, 1 for b):', 'Partial derivatives (chain rule: w-ku inner derivative x, b-ku 1):')}</div><div class="mh-sm">${tex(`\\frac{\\partial E}{\\partial w} = 2e\\,x = 2(${nn(e)})(${nn(x)}) = ${nn(dw)},\\qquad \\frac{\\partial E}{\\partial b} = 2e = 2(${nn(e)}) = ${nn(db)}`)}</div>
            <div class="mh-st">${L2('Update:', 'Update:')}</div><div class="mh-sm">${tex(`w = ${nn(w)} - ${nn(eta)}(${nn(dw)}) = ${nn(w2)},\\qquad b = ${nn(b)} - ${nn(eta)}(${nn(db)}) = ${nn(b2)}`)}</div></li>`;
          w = w2; b = b2;
        }
        const Ef = sq(w * x + b - y);
        h += `<li><div class="mh-st">${L2('Error with the new weights:', 'Pudhu weights-oda error:')}</div><div class="mh-sm">${tex(`E = (${nn(w)}(${nn(x)}) + ${nn(b)} - ${nn(y)})^2 = ${nn(Ef)}`)}</div><div class="mh-sm">${tex(`E:\\ ${Es.map(nn).join(' \\to ')} \\to ${nn(Ef)}`)}</div></li></ol>`;
        const down = Ef < Es[0];
        h += `<div class="zverdict z-${down ? 'ok' : 'bad'}">${down ? L2('✅ The error went down: η is small enough for this point.', '✅ Error kuraindhadhu: indha point-ku η podhumaana chinnadhu.') : L2('❌ The error did not go down: η is too big here (for one point, it must be below 1 / (x² + 1)).', '❌ Error kuraiyala: inga η romba periyadhu (oru point-ku adhu 1 / (x² + 1)-ku keezha irukkanum).')}</div><div class="mh-ans">w = ${nn(w)}, b = ${nn(b)}, E = ${nn(Ef)}</div>`;
        el.querySelector('.mlwork').innerHTML = h;
      };
      el.querySelectorAll('.calcin input').forEach(i => i.oninput = go);
      go();
    } },
];

/* ---------- Run and trace: examples ---------- */
const EXAMPLES = [
  { t: 'Numeric derivative vs the exact rule', kind: 'Data written in the code',
    say: 'The function f(x) = x² and the point x = 3 are <b>written into the code</b>. The program computes the slope with the formula (f(x + h) − f(x)) / h for four values of h and compares it with the exact rule 2x = 6. Press <b>Trace step by step</b> to watch <code>approx</code> get closer to 6.',
    say_tg: 'f(x) = x² function-um x = 3 point-um <b>code-laye ezhudhirukku</b>. Program (f(x + h) − f(x)) / h formula-vaal naalu h values-ku slope kandupidichu exact rule 2x = 6-oda compare pannum. <code>approx</code> 6-ku kitta varradha paakka <b>Trace step by step</b> press pannunga.',
    code: `def f(x):
    return x ** 2

${PY_DERIV}

x = 3
exact = 2 * x
for h in [1, 0.1, 0.01, 0.001]:
    approx = deriv(f, x, h)
    print(f"h = {h:<6} approx = {approx:.6f}  error = {approx - exact:.6f}")
print("exact rule 2x gives", exact)`,
    vars: [['f', 'the function x²', 'def f(x): return x ** 2', 'f(x) = x²'], ['h', 'the small step to the second point', 'the loop takes 1, 0.1, 0.01, 0.001', 'h'], ['approx', 'the secant slope (numeric derivative)', '(f(x + h) − f(x)) / h', '7, 6.1, 6.01, 6.001'], ['exact', 'the slope from the power rule', '2 * x', "f'(3) = 6"], ['error', 'how far the estimate is from 6', 'approx − exact', 'equals h for x²']],
    vars_tg: [['x² function', 'def f(x): return x ** 2'], ['rendaavadhu point-ku chinna step', 'loop 1, 0.1, 0.01, 0.001 edukkum'], ['secant slope (numeric derivative)', '(f(x + h) − f(x)) / h'], ['power rule slope', '2 * x'], ['estimate 6-la irundhu evlo dooram', 'approx − exact']],
    help: { problem: 'Estimate the derivative of f(x) = x² at x = 3 with h = 1, 0.1, 0.01, 0.001 and compare with the exact value.',
      formulas: [[R`f'(x) \approx \frac{f(x+h) - f(x)}{h},\qquad \frac{d}{dx}x^2 = 2x`, L2s('numeric and exact', 'numeric, exact')]],
      steps: [['h = 1.', R`\tfrac{16 - 9}{1} = 7`], ['h = 0.1.', R`\tfrac{9.61 - 9}{0.1} = 6.1`], ['h = 0.01.', R`\tfrac{9.0601 - 9}{0.01} = 6.01`], ['h = 0.001.', R`\tfrac{9.006001 - 9}{0.001} = 6.001`], ['Exact.', R`2(3) = 6;\ \text{error} = h`]],
      answer: 'Estimates 7, 6.1, 6.01, 6.001 → exact 6; the error equals h.',
      tg: { problem: 'f(x) = x²-oda x = 3-la derivative-a h = 1, 0.1, 0.01, 0.001-oda estimate panni exact value-oda compare pannunga.',
        steps: ['h = 1.', 'h = 0.1.', 'h = 0.01.', 'h = 0.001.', 'Exact.'], answer: 'Estimates 7, 6.1, 6.01, 6.001 → exact 6; error = h.' } } },

  { t: 'Your quadratic: slope at a point and the minimum', kind: 'Data typed by the user',
    say: 'You <b>type</b> a, b, c of f(x) = ax² + bx + c and a point x. The program finds the slope there twice (numeric and with the rule 2ax + b) and then the minimum or maximum, where the slope is 0: x = −b / (2a). Try 1, −4, 5, 3 first, then your own numbers.',
    say_tg: 'f(x) = ax² + bx + c-oda a, b, c-yum oru point x-um <b>type</b> pannunga. Program anga slope-a rendu vazhiya kandupidikkum (numeric, rule 2ax + b), appuram slope 0 aagura minimum illa maximum: x = −b / (2a). Modhalla 1, −4, 5, 3 try pannunga, appuram unga numbers.',
    input: '1\n-4\n5\n3',
    code: `a = float(input("a = "))
b = float(input("b = "))
c = float(input("c = "))
x = float(input("x = "))

def f(t):
    return a * t * t + b * t + c

h = 0.0001
numeric = (f(x + h) - f(x)) / h
exact = 2 * a * x + b
print("f(x) =", f(x))
print("numeric slope =", round(numeric, 4))
print("exact slope 2ax + b =", exact)
if a != 0:
    xm = -b / (2 * a)
    kind = "minimum" if a > 0 else "maximum"
    print(kind, "at x =", xm, "value", f(xm))`,
    vars: [['a, b, c', 'the coefficients you typed', 'input()', '1, −4, 5'], ['x', 'the point where we want the slope', 'input()', '3'], ['numeric', 'secant slope with h = 0.0001', '(f(x + h) − f(x)) / h', '2.0001'], ['exact', 'slope from the rules', '2 * a * x + b', '2(1)(3) − 4 = 2'], ['xm', 'where the slope is 0', '−b / (2a)', '2 → value f(2) = 1'], ['kind', 'minimum if a > 0 (cup), maximum if a < 0 (cap)', 'if … else', 'minimum']],
    vars_tg: [['type panna coefficients', 'input()'], ['slope venum point', 'input()'], ['h = 0.0001-oda secant slope', '(f(x + h) − f(x)) / h'], ['rules-la irundhu slope', '2 * a * x + b'], ['slope 0 aagura idam', '−b / (2a)'], ['a > 0-na minimum (cup), a < 0-na maximum (thoppi)', 'if … else']],
    help: { problem: 'For f(x) = x² − 4x + 5, find the slope at x = 3 and the minimum.',
      formulas: [[R`f'(x) = 2ax + b,\qquad f'(x^*) = 0 \Rightarrow x^* = -\frac{b}{2a}`, L2s('slope and stationary point of a quadratic', 'quadratic-oda slope, stationary point')]],
      steps: [['Value.', R`f(3) = 9 - 12 + 5 = 2`], ['Slope by the rule.', R`f'(3) = 2(1)(3) - 4 = 2`], ['Slope numerically.', R`\tfrac{f(3.0001) - f(3)}{0.0001} = 2.0001`], ['Stationary point.', R`x^* = -\tfrac{-4}{2} = 2,\ f(2) = 1`], ['a = 1 > 0, so it is a minimum.', R`f''(x) = 2a = 2 > 0`]],
      answer: "f'(3) = 2; minimum at x = 2, value 1.",
      tg: { problem: 'f(x) = x² − 4x + 5-ku x = 3-la slope-um minimum-um kandupidinga.',
        steps: ['Value.', 'Rule-aal slope.', 'Numeric-aa slope.', 'Stationary point.', 'a = 1 > 0, so minimum.'], answer: "f'(3) = 2; x = 2-la minimum, value 1." } } },

  { t: 'Symbolic derivatives with sympy', kind: 'Library: sympy',
    say: '<b>sympy</b> does algebra like you do on paper. <code>sp.diff(expr, x)</code> returns the derivative as a formula. We check the power rule, the chain rule on (3x + 1)², the sigmoid identity σ′ = σ(1 − σ) and the two partial derivatives of E(w, b) = (2w + b − 7)². (sympy loads from the internet the first time; give it a few seconds.)',
    say_tg: '<b>sympy</b> neenga paper-la pannura maadhiri algebra pannum. <code>sp.diff(expr, x)</code> derivative-a formula-vaa return pannum. Power rule, (3x + 1)²-la chain rule, sigmoid identity σ′ = σ(1 − σ), E(w, b) = (2w + b − 7)²-oda rendu partial derivatives check pannrom. (sympy first time internet-la irundhu load aagum; konjam seconds kudunga.)',
    code: `import sympy as sp

x, w, b = sp.symbols("x w b")
print(sp.diff(x**3 + 2*x, x))
print(sp.diff((3*x + 1)**2, x))

s = 1 / (1 + sp.exp(-x))
ds = sp.diff(s, x)
print(sp.simplify(ds - s * (1 - s)))

E = (w*2 + b - 7)**2
dEdw = sp.diff(E, w)
dEdb = sp.diff(E, b)
print(dEdw, "|", dEdb)
print(dEdw.subs({w: 1, b: 1}), dEdb.subs({w: 1, b: 1}))`,
    vars: [['x, w, b', 'symbols: letters sympy can do algebra with', 'sp.symbols', 'x, w, b'], ['sp.diff(…, x)', 'derivative with respect to x', 'rules done by the library', '3x² + 2; 18x + 6'], ['s, ds', 'the sigmoid and its derivative', 'sp.diff(s, x)', 'σ, σ′'], ['simplify(ds − s(1 − s))', '0 means the identity is true for every x', 'sympy algebra', '0'], ['dEdw, dEdb', 'partial derivatives of E (the other symbol held fixed)', 'sp.diff(E, w), sp.diff(E, b)', '4(2w + b − 7), 2(2w + b − 7)'], ['subs', 'put numbers in place of symbols', '{w: 1, b: 1}', '−16, −8']],
    vars_tg: [['symbols: sympy algebra pannura letters', 'sp.symbols'], ['x-la derivative', 'library rules pannum'], ['sigmoid, adhoda derivative', 'sp.diff(s, x)'], ['0 na identity ella x-kkum unmai', 'sympy algebra'], ['E-oda partial derivatives (matha symbol fix)', 'sp.diff(E, w), sp.diff(E, b)'], ['symbols-ku badhila numbers podu', '{w: 1, b: 1}']],
    help: { problem: 'Use sympy to differentiate x³ + 2x, (3x + 1)², the sigmoid, and E(w, b) = (2w + b − 7)²; evaluate the partials at w = 1, b = 1.',
      formulas: [[R`\frac{\partial E}{\partial w} = 2(2w + b - 7)\cdot 2,\quad \frac{\partial E}{\partial b} = 2(2w + b - 7)`, L2s('partials by the chain rule (x = 2, y = 7)', 'chain rule-aal partials (x = 2, y = 7)')]],
      steps: [['Power and sum rules.', R`\tfrac{d}{dx}(x^3 + 2x) = 3x^2 + 2`], ['Chain rule.', R`2(3x+1)\cdot 3 = 18x + 6`], ['Sigmoid identity.', R`\sigma' - \sigma(1 - \sigma) = 0`], ['Partials (sympy expands them).', R`8w + 4b - 28,\quad 4w + 2b - 14`], ['At w = 1, b = 1.', R`8 + 4 - 28 = -16,\quad 4 + 2 - 14 = -8`]],
      answer: '3x² + 2; 18x + 6; 0; ∂E/∂w = −16 and ∂E/∂b = −8 at (1, 1), matching the hand working.',
      tg: { problem: 'sympy vechu x³ + 2x, (3x + 1)², sigmoid, E(w, b) = (2w + b − 7)² differentiate panni, w = 1, b = 1-la partials kandupidinga.',
        steps: ['Power, sum rules.', 'Chain rule.', 'Sigmoid identity.', 'Partials (sympy expand pannum).', 'w = 1, b = 1-la.'], answer: '3x² + 2; 18x + 6; 0; (1, 1)-la ∂E/∂w = −16, ∂E/∂b = −8: kaila panna working-oda match.' } } },

  { t: 'Plot a curve and its tangent', kind: 'Library: numpy + matplotlib',
    say: 'numpy makes 61 x-values at once; matplotlib draws f(x) = x² − 4x + 5, its tangent at x₀ = 3 (dashed) and the minimum (green, slope 0). Change <code>x0</code> and run again: the dashed line always touches the curve.',
    say_tg: 'numpy oru thadava-la 61 x-values pannum; matplotlib f(x) = x² − 4x + 5, x₀ = 3-la adhoda tangent (dashed), minimum (green, slope 0) varaiyum. <code>x0</code>-a maathi thirumba run pannunga: dashed line eppovum curve-a thodum.',
    code: `import numpy as np
import matplotlib.pyplot as plt

def f(x):
    return x**2 - 4*x + 5

def df(x):
    return 2*x - 4

x0 = 3
xs = np.linspace(-1, 5, 61)
tangent = f(x0) + df(x0) * (xs - x0)
print("f(x0) =", f(x0), " slope =", df(x0))
print("tangent: y =", f(x0), "+", df(x0), "* (x -", x0, ")")

plt.plot(xs, f(xs), label="f(x) = x^2 - 4x + 5")
plt.plot(xs, tangent, "--", label="tangent at x0 = 3")
plt.scatter([x0], [f(x0)], color="red")
plt.scatter([2], [f(2)], color="green", label="minimum: slope 0")
plt.xlabel("x")
plt.ylabel("y")
plt.legend()
plt.grid(True)
plt.show()`,
    vars: [['xs', '61 equally spaced x-values from −1 to 5', 'np.linspace(-1, 5, 61)', 'the x-axis'], ['f(xs)', 'f at all 61 points at once', 'numpy works on the whole array', 'the curve'], ['df(x0)', 'slope at x₀', '2·3 − 4', '2'], ['tangent', 'the tangent line at all x', 'f(x0) + df(x0) * (xs − x0)', 'y = 2 + 2(x − 3)']],
    vars_tg: [['−1-la irundhu 5 varaikkum 61 samamaana x-values', 'np.linspace(-1, 5, 61)'], ['ella 61 points-layum f, oru thadava-la', 'numpy mottha array-la vela seyyum'], ['x₀-la slope', '2·3 − 4'], ['ella x-layum tangent line', 'f(x0) + df(x0) * (xs − x0)']],
    help: { problem: 'Draw f(x) = x² − 4x + 5 with its tangent at x₀ = 3 and mark the minimum.',
      formulas: [[R`y = f(x_0) + f'(x_0)(x - x_0)`, L2s('tangent line', 'tangent line')]],
      steps: [['Value at x₀.', R`f(3) = 2`], ['Slope at x₀.', R`f'(3) = 2(3) - 4 = 2`], ['Tangent.', R`y = 2 + 2(x - 3) = 2x - 4`], ['Minimum.', R`f'(x) = 0 \Rightarrow x = 2,\ f(2) = 1`]],
      answer: 'Tangent y = 2x − 4 at (3, 2); minimum at (2, 1).',
      tg: { problem: 'f(x) = x² − 4x + 5-a x₀ = 3-la tangent-oda varainju minimum-a mark pannunga.',
        steps: ['x₀-la value.', 'x₀-la slope.', 'Tangent.', 'Minimum.'], answer: '(3, 2)-la tangent y = 2x − 4; minimum (2, 1).' } } },

  { t: 'Real world: learn the auto fare by gradient descent', kind: 'Data written in the code',
    say: 'An auto in Coimbatore charged Rs 40, 55, 70, 85 for 1, 2, 3, 4 km. We do not tell the program the rule; it <b>learns</b> fare = w × km + b by gradient descent on the mean squared error, using the two partial derivatives. (Use <b>Run</b>: 500 epochs is too long for the step tracer.)',
    say_tg: 'Coimbatore-la oru auto 1, 2, 3, 4 km-ku Rs 40, 55, 70, 85 vaangunaanga. Program-ku rule solla maattom; adhu mean squared error-la rendu partial derivatives vechu gradient descent panni fare = w × km + b-a <b>learn</b> pannum. (<b>Run</b> use pannunga: 500 epochs step tracer-ku romba neelam.)',
    code: `km = [1, 2, 3, 4]
fare = [40, 55, 70, 85]
w, b = 0.0, 0.0
eta = 0.1
n = len(km)
for epoch in range(500):
    dw = 0
    db = 0
    for x, y in zip(km, fare):
        e = w * x + b - y
        dw = dw + 2 * e * x / n
        db = db + 2 * e / n
    w = w - eta * dw
    b = b - eta * db
    if epoch < 2 or epoch % 100 == 99:
        E = sum((w * x + b - y) ** 2 for x, y in zip(km, fare)) / n
        print(f"epoch {epoch + 1:3d}: w = {w:7.3f}  b = {b:7.3f}  E = {E:.4f}")
print(f"Learned fare = {w:.2f} * km + {b:.2f}")
print(f"Fare for 6 km = Rs {w * 6 + b:.0f}")`,
    vars: [['km, fare', 'the 4 trips (input and true output)', 'written in the code', 'x, y'], ['w, b', 'the two weights being learned', 'start at 0', 'w → 15, b → 25'], ['e', 'error of one trip', 'w·x + b − y', 'ŷ − y'], ['dw', 'average ∂E/∂w over the trips', 'adds 2·e·x / n', '−350 in epoch 1'], ['db', 'average ∂E/∂b over the trips', 'adds 2·e / n', '−125 in epoch 1'], ['eta', 'learning rate', '0.1 (0.12 already diverges here)', 'η'], ['E', 'mean squared error after the update', 'sum of e² / n', '1906.25 → 0.0000']],
    vars_tg: [['4 trips (input, unmai output)', 'code-la ezhudhirukku'], ['learn aagura rendu weights', '0-la start'], ['oru trip-oda error', 'w·x + b − y'], ['trips mela average ∂E/∂w', '2·e·x / n add pannum'], ['trips mela average ∂E/∂b', '2·e / n add pannum'], ['learning rate', '0.1 (inga 0.12-laye diverge)'], ['update-ku appuram mean squared error', 'e² sum / n']],
    help: { problem: 'Fit fare = w·km + b to (1, 40), (2, 55), (3, 70), (4, 85) by gradient descent with η = 0.1, starting from w = b = 0.',
      formulas: [[R`E = \frac1n\sum (wx_i + b - y_i)^2,\quad \frac{\partial E}{\partial w} = \frac2n\sum e_i x_i,\quad \frac{\partial E}{\partial b} = \frac2n\sum e_i`, L2s('mean squared error and its partials', 'mean squared error, adhoda partials')]],
      steps: [['Epoch 1 errors at w = b = 0.', R`e = (-40, -55, -70, -85)`], ['Partials.', R`\tfrac{\partial E}{\partial w} = \tfrac24(-40 - 110 - 210 - 340) = -350,\ \ \tfrac{\partial E}{\partial b} = \tfrac24(-250) = -125`], ['Update.', R`w = 0 + 0.1(350) = 35,\ \ b = 0 + 0.1(125) = 12.5`], ['The first step overshoots w (35), then the zig-zag dies out.', R`\text{epoch 100: } w = 15.290,\ b = 24.147`], ['Result after 500 epochs.', R`w = 15,\ b = 25,\ \text{fare}(6) = 15(6) + 25 = 115`]],
      answer: 'Learned fare = 15·km + 25; a 6 km ride costs Rs 115.',
      tg: { problem: '(1, 40), (2, 55), (3, 70), (4, 85)-ku fare = w·km + b-a η = 0.1, w = b = 0-la irundhu gradient descent-aal fit pannunga.',
        steps: ['w = b = 0-la epoch 1 errors.', 'Partials.', 'Update.', 'First step w-a thaandudhu (35), appuram zig-zag adangidum.', '500 epochs-ku appuram result.'], answer: 'Learn aana fare = 15·km + 25; 6 km-ku Rs 115.' } } },
];

/* ---------- Practice A: predict the output ---------- */
const PREDICT = [
  { lv: 'b', code: `def slope(x1, y1, x2, y2):
    return (y2 - y1) / (x2 - x1)

print(slope(1, 3, 4, 9))`, opts: ['2.0', '2', '6.0'], ans: '2.0',
    why: '(9 − 3) / (4 − 1) = 6 / 3. In Python 3 the / operator always gives a float, so it prints 2.0, not 2.',
    why_tg: '(9 − 3) / (4 − 1) = 6 / 3. Python 3-la / eppovum float kudukkum, so 2 illa, 2.0 print aagum.' },
  { lv: 'b', code: `n = 4
x = 2
print(n * x ** (n - 1))`, opts: ['32', '16', '8'], ans: '32',
    why: 'Power rule for x⁴ at x = 2: 4 · 2³ = 4 · 8 = 32. (** is done before *.)',
    why_tg: 'x = 2-la x⁴-ku power rule: 4 · 2³ = 4 · 8 = 32. (** modhalla, appuram *.)' },
  { lv: 'b', code: `w = 2.0
eta = 0.25
grad = 2 * (w - 3)
w = w - eta * grad
print(w)`, opts: ['2.5', '1.5', '2.0'], ans: '2.5',
    why: 'grad = 2(2 − 3) = −2. w = 2 − 0.25 × (−2) = 2 + 0.5 = 2.5: the step moves towards the minimum at 3.',
    why_tg: 'grad = 2(2 − 3) = −2. w = 2 − 0.25 × (−2) = 2 + 0.5 = 2.5: step 3-la irukura minimum pakkam nagarudhu.' },
  { lv: 'a', code: `import math
s = 1 / (1 + math.exp(-0))
print(s * (1 - s))`, opts: ['0.25', '0.5', '1.0'], ans: '0.25',
    why: 'e⁰ = 1, so σ(0) = 1/2 = 0.5 and σ′(0) = 0.5 × 0.5 = 0.25, the largest slope of the sigmoid.',
    why_tg: 'e⁰ = 1, so σ(0) = 1/2 = 0.5, σ′(0) = 0.5 × 0.5 = 0.25: sigmoid-oda romba periya slope.' },
  { lv: 'a', code: `w, b, x, y = 1, 1, 2, 7
e = w * x + b - y
print(2 * e * x, 2 * e)`, opts: ['-16 -8', '-8 -16', '-4 -4'], ans: '-16 -8',
    why: 'e = 1·2 + 1 − 7 = −4. ∂E/∂w = 2e·x = 2(−4)(2) = −16 and ∂E/∂b = 2e = −8. print separates them with a space.',
    why_tg: 'e = 1·2 + 1 − 7 = −4. ∂E/∂w = 2e·x = 2(−4)(2) = −16, ∂E/∂b = 2e = −8. print space vittu podum.' },
];

/* ---------- Practice B: calculations ---------- */
const NUMERIC = [
  { lv: 'b', q: 'Find the slope of the straight line through the points (2, 5) and (6, 17).', ans: 3, tol: 0.001, unit: '', hint: 'Rise ÷ run = (17 − 5) ÷ (6 − 2).',
    trap: v => Math.abs(v - 1 / 3) < 0.01 ? 'You divided run by rise. Slope = rise ÷ run = 12 ÷ 4.' : '',
    steps: [['Rise.', R`17 - 5 = 12`], ['Run.', R`6 - 2 = 4`], ['Slope.', R`\tfrac{12}{4} = 3`]], answer: 'm = 3',
    tg: { q: '(2, 5), (6, 17) points vazhiya pogura straight line-oda slope kandupidinga.', hint: 'Yetram ÷ nagarvu = (17 − 5) ÷ (6 − 2).', steps: ['Yetram.', 'Nagarvu.', 'Slope.'], answer: 'm = 3', trap: 'Nagarvu-va yetram-aal divide pannirukeenga. Slope = yetram ÷ nagarvu = 12 ÷ 4.' } },
  { lv: 'b', q: `Find ${T("f'(2)")} for ${T(R`f(x) = 2x^3 - 3x^2 + 4`)}.`, ans: 12, tol: 0.001, unit: '', hint: 'Power rule on each term: 6x² − 6x, then put x = 2.',
    trap: v => Math.abs(v - 8) < 0.01 ? 'That is f(2), the value of the function. The question asks for the slope f′(2).' : '',
    steps: [['Differentiate.', R`f'(x) = 6x^2 - 6x`], ['Put x = 2.', R`6(4) - 6(2) = 24 - 12`], ['Result.', R`f'(2) = 12`]], answer: "f'(2) = 12",
    tg: { q: `${T(R`f(x) = 2x^3 - 3x^2 + 4`)}-ku ${T("f'(2)")} kandupidinga.`, hint: 'Ovvoru term-kkum power rule: 6x² − 6x, appuram x = 2.', steps: ['Differentiate.', 'x = 2 podunga.', 'Result.'], answer: "f'(2) = 12", trap: 'Adhu f(2), function value. Question slope f′(2) kekkudhu.' } },
  { lv: 'b', q: `Use the chain rule: find ${T(R`\frac{dy}{dx}`)} at x = 1 for ${T(R`y = (4x - 3)^2`)}.`, ans: 8, tol: 0.001, unit: '', hint: 'Outer 2u, inner u = 4x − 3 with derivative 4. At x = 1, u = 1.',
    trap: v => Math.abs(v - 2) < 0.01 ? 'You forgot the inner derivative 4. dy/dx = 2(4x − 3) × 4.' : '',
    steps: [['Inner.', R`u = 4x - 3,\ \tfrac{du}{dx} = 4`], ['Outer.', R`\tfrac{dy}{du} = 2u`], ['Multiply at x = 1 (u = 1).', R`2(1)(4) = 8`]], answer: 'dy/dx = 8',
    tg: { q: `Chain rule use pannunga: ${T(R`y = (4x - 3)^2`)}-ku x = 1-la ${T(R`\frac{dy}{dx}`)} kandupidinga.`, hint: 'Outer 2u, inner u = 4x − 3, derivative 4. x = 1-la u = 1.', steps: ['Inner.', 'Outer.', 'x = 1-la multiply (u = 1).'], answer: 'dy/dx = 8', trap: 'Inner derivative 4-a marandhuteenga. dy/dx = 2(4x − 3) × 4.' } },
  { lv: 'a', q: `Find ${T(R`\sigma'(1)`)} for the sigmoid ${T(R`\sigma(z) = \frac{1}{1 + e^{-z}}`)} (4 decimal places). Use ${T(R`e^{-1} = 0.3679`)}.`, ans: 0.1966, tol: 0.0006, unit: '', hint: 'σ(1) = 1 / 1.3679 = 0.7311, then σ′ = σ(1 − σ).',
    trap: v => Math.abs(v - 0.7311) < 0.001 ? 'That is σ(1). The slope is σ(1)(1 − σ(1)).' : '',
    steps: [['σ(1).', R`\tfrac{1}{1 + 0.3679} = 0.7311`], ['1 − σ.', R`0.2689`], ['Slope.', R`0.7311 \times 0.2689 = 0.1966`]], answer: "σ'(1) = 0.1966",
    tg: { q: `Sigmoid ${T(R`\sigma(z) = \frac{1}{1 + e^{-z}}`)}-ku ${T(R`\sigma'(1)`)} kandupidinga (4 decimal places). ${T(R`e^{-1} = 0.3679`)} use pannunga.`, hint: 'σ(1) = 1 / 1.3679 = 0.7311, appuram σ′ = σ(1 − σ).', steps: ['σ(1).', '1 − σ.', 'Slope.'], answer: "σ'(1) = 0.1966", trap: 'Adhu σ(1). Slope = σ(1)(1 − σ(1)).' } },
  { lv: 'a', q: `For one data point x = 4, y = 6 and ${T(R`E(w, b) = (wx + b - y)^2`)}, find ${T(R`\frac{\partial E}{\partial w}`)} at w = 0.5, b = 0.`, ans: -32, tol: 0.001, unit: '', hint: 'e = 0.5·4 + 0 − 6 = −4, then ∂E/∂w = 2e·x.',
    trap: v => Math.abs(v + 8) < 0.01 ? 'That is ∂E/∂b = 2e. For w multiply by the inner derivative x = 4.' : Math.abs(v - 32) < 0.01 ? 'Check the sign: the prediction 2 is below 6, so e is negative.' : '',
    steps: [['Prediction and residual.', R`\hat y = 0.5(4) + 0 = 2,\ e = 2 - 6 = -4`], ['Chain rule.', R`\tfrac{\partial E}{\partial w} = 2e\,x`], ['Numbers.', R`2(-4)(4) = -32`]], answer: '∂E/∂w = −32',
    tg: { q: `Oru data point x = 4, y = 6, ${T(R`E(w, b) = (wx + b - y)^2`)}-ku w = 0.5, b = 0-la ${T(R`\frac{\partial E}{\partial w}`)} kandupidinga.`, hint: 'e = 0.5·4 + 0 − 6 = −4, appuram ∂E/∂w = 2e·x.', steps: ['Prediction, residual.', 'Chain rule.', 'Numbers.'], answer: '∂E/∂w = −32', trap: 'Adhu ∂E/∂b = 2e. w-ku inner derivative x = 4-aal multiply pannunga.' } },
  { lv: 'a', q: `Gradient descent on ${T(R`E(w) = (w-3)^2`)} with ${T(R`\eta = 0.1`)} starting at ${T('w_0 = 0')}. Find ${T('w_3')} (after 3 steps).`, ans: 1.464, tol: 0.001, unit: '', hint: 'w₁ = 0.6, w₂ = 1.08; one more step: slope 2(1.08 − 3) = −3.84.',
    trap: v => Math.abs(v - 1.08) < 0.002 ? 'That is w₂. Do one more step.' : Math.abs(v + 2.184) < 0.002 ? 'You added η × slope. Gradient descent subtracts it (goes downhill).' : '',
    steps: [['Step 1.', R`w_1 = 0 - 0.1(-6) = 0.6`], ['Step 2.', R`w_2 = 0.6 - 0.1(-4.8) = 1.08`], ['Step 3.', R`w_3 = 1.08 - 0.1(-3.84) = 1.464`]], answer: 'w₃ = 1.464',
    tg: { q: `${T(R`E(w) = (w-3)^2`)}-la ${T(R`\eta = 0.1`)}, ${T('w_0 = 0')}-la irundhu gradient descent. ${T('w_3')} (3 steps-ku appuram) kandupidinga.`, hint: 'w₁ = 0.6, w₂ = 1.08; innoru step: slope 2(1.08 − 3) = −3.84.', steps: ['Step 1.', 'Step 2.', 'Step 3.'], answer: 'w₃ = 1.464', trap: 'Adhu w₂. Innoru step pannunga.' } },
];

/* ---------- Practice C: fill in the working ---------- */
const FILL = [
  { lv: 'b', t: 'Derivative from the definition', q: 'Estimate the derivative of f(x) = x² at x = 3 using the definition with h = 0.1, and compare with the exact value.',
    steps: [{ l: 'f(3 + h) = f(3.1):', pre: R`3.1^2 =`, ans: 9.61, hint: '3.1 × 3.1.' },
      { l: 'Change in f:', pre: R`9.61 - 9 =`, ans: 0.61, hint: 'Subtract f(3) = 9.' },
      { l: 'Secant slope:', pre: R`\tfrac{0.61}{0.1} =`, ans: 6.1, hint: 'Divide by h.' },
      { l: 'Exact slope from the rule 2x:', pre: R`f'(3) =`, ans: 6, hint: '2 × 3.' },
      { l: 'Error of the estimate:', pre: R`6.1 - 6 =`, ans: 0.1, hint: 'For x² the error equals h.' }],
    answer: 'Secant slope 6.1 ≈ exact 6 (error 0.1 = h).',
    tg: { t: 'Definition-la irundhu derivative', q: 'f(x) = x²-oda x = 3-la derivative-a h = 0.1 definition-aal estimate panni exact value-oda compare pannunga.',
      steps: ['f(3 + h) = f(3.1):', 'f-la maatram:', 'Secant slope:', 'Rule 2x-la exact slope:', 'Estimate error:'],
      hints: ['3.1 × 3.1.', 'f(3) = 9-a kazhinga.', 'h-aal divide.', '2 × 3.', 'x²-ku error = h.'], answer: 'Secant slope 6.1 ≈ exact 6 (error 0.1 = h).' } },
  { lv: 'a', t: 'One gradient-descent step with two weights', q: 'Data point x = 3, y = 10. Model ŷ = wx + b, error E = (ŷ − y)². Start w = 2, b = 1, learning rate η = 0.02. Do one step.',
    steps: [{ l: 'Prediction:', pre: R`\hat y = 2(3) + 1 =`, ans: 7, tol: 0, hint: 'w·x + b.' },
      { l: 'Residual e = ŷ − y:', pre: R`e =`, ans: -3, tol: 0, hint: '7 − 10.' },
      { l: 'Partial derivative in w:', pre: R`\tfrac{\partial E}{\partial w} = 2e\,x =`, ans: -18, tol: 0, hint: '2 × (−3) × 3.' },
      { l: 'Partial derivative in b:', pre: R`\tfrac{\partial E}{\partial b} = 2e =`, ans: -6, tol: 0, hint: '2 × (−3).' },
      { l: 'New w:', pre: R`w = 2 - 0.02(-18) =`, ans: 2.36, hint: '2 + 0.36.' },
      { l: 'New b:', pre: R`b = 1 - 0.02(-6) =`, ans: 1.12, hint: '1 + 0.12.' },
      { l: 'New error:', pre: R`E = (2.36 \cdot 3 + 1.12 - 10)^2 =`, ans: 3.24, hint: '8.2 − 10 = −1.8, squared.' }],
    answer: 'w = 2.36, b = 1.12; the error falls from 9 to 3.24.',
    tg: { t: 'Rendu weights-oda oru gradient-descent step', q: 'Data point x = 3, y = 10. Model ŷ = wx + b, error E = (ŷ − y)². Start w = 2, b = 1, learning rate η = 0.02. Oru step pannunga.',
      steps: ['Prediction:', 'Residual e = ŷ − y:', 'w-la partial derivative:', 'b-la partial derivative:', 'Pudhu w:', 'Pudhu b:', 'Pudhu error:'],
      hints: ['w·x + b.', '7 − 10.', '2 × (−3) × 3.', '2 × (−3).', '2 + 0.36.', '1 + 0.12.', '8.2 − 10 = −1.8, square.'], answer: 'w = 2.36, b = 1.12; error 9-la irundhu 3.24-ku kuraiyudhu.' } },
  { lv: 'a', t: 'Slope of the sigmoid at z = 2', q: 'Find σ(2) and σ′(2) for σ(z) = 1 / (1 + e^(−z)). Use e^(−2) = 0.1353.',
    steps: [{ l: 'Denominator:', pre: R`1 + e^{-2} =`, ans: 1.1353, hint: '1 + 0.1353.' },
      { l: 'Sigmoid:', pre: R`\sigma(2) = \tfrac{1}{1.1353} =`, ans: 0.8808, tol: 0.0005, hint: '1 ÷ 1.1353.' },
      { l: 'One minus sigma:', pre: R`1 - \sigma(2) =`, ans: 0.1192, tol: 0.0005, hint: '1 − 0.8808.' },
      { l: 'Slope:', pre: R`\sigma'(2) = 0.8808 \times 0.1192 =`, ans: 0.105, tol: 0.0005, hint: 'σ(1 − σ).' }],
    answer: 'σ(2) = 0.8808, σ′(2) = 0.1050.',
    tg: { t: 'z = 2-la sigmoid slope', q: 'σ(z) = 1 / (1 + e^(−z))-ku σ(2), σ′(2) kandupidinga. e^(−2) = 0.1353 use pannunga.',
      steps: ['Denominator:', 'Sigmoid:', 'One minus sigma:', 'Slope:'],
      hints: ['1 + 0.1353.', '1 ÷ 1.1353.', '1 − 0.8808.', 'σ(1 − σ).'], answer: 'σ(2) = 0.8808, σ′(2) = 0.1050.' } },
];

/* ---------- Try it yourself ---------- */
const PROJ_HEAD = `def predict(w, b, x):
    return w * x + b

def mse(w, b, xs, ys):
    return sum((predict(w, b, x) - y) ** 2 for x, y in zip(xs, ys)) / len(xs)
`;
const PROJ_TAIL = `
km = [1, 2, 3, 4]
fare = [40, 55, 70, 85]
w, b, hist = train_line(km, fare, 0.1, 500)
print(f"Learned fare = {w:.2f} * km + {b:.2f}")
print(f"Error: start {hist[0]:.2f}, end {hist[-1]:.6f}" if hist else "no history")
print("Fare for 6 km = Rs", round(predict(w, b, 6)))
w2, b2, hist2 = train_line(km, fare, 0.12, 50)
print("eta = 0.12 diverged:", diverged(hist2))`;
const TRYIT = [
  { label: 'Basic', title: 'Slope of a line', task: 'Complete <code>slope(x1, y1, x2, y2)</code> so it returns rise ÷ run for the line through (x1, y1) and (x2, y2). The checks call it with other points too.',
    starter: `def slope(x1, y1, x2, y2):
    # rise divided by run
    return 0

print(slope(1, 3, 4, 9))`, input: '',
    tests: [['slope(1, 3, 4, 9) is 2', 'abs(slope(1, 3, 4, 9) - 2) < 1e-9'], ['negative slope: slope(2, 10, 6, 2) is −2', 'abs(slope(2, 10, 6, 2) + 2) < 1e-9'], ['slope(0, 0, 5, 5) is 1', 'abs(slope(0, 0, 5, 5) - 1) < 1e-9'], ['prints 2.0', /^2\.0$/m]],
    hint: 'return (y2 - y1) / (x2 - x1)',
    sol: `def slope(x1, y1, x2, y2):
    return (y2 - y1) / (x2 - x1)

print(slope(1, 3, 4, 9))`,
    tg: { task: '<code>slope(x1, y1, x2, y2)</code>-a complete pannunga: (x1, y1), (x2, y2) vazhiya pogura line-ku yetram ÷ nagarvu return pannanum. Checks vera points-oda-um call pannum.', plan: 'Yetram = y2 − y1 → nagarvu = x2 − x1 → divide panni return.', hint: 'return (y2 - y1) / (x2 - x1)' } },

  { label: 'Basic', title: 'Numeric derivative', task: 'Write <code>deriv(f, x, h=0.001)</code> that returns the forward-difference slope (f(x + h) − f(x)) / h. The checks use x², x³ and other step sizes.',
    starter: `def deriv(f, x, h=0.001):
    # slope of the secant from x to x + h
    return 0

def square(t):
    return t * t

print(round(deriv(square, 3), 3))`, input: '',
    tests: [['x² at 3 with h = 0.001 gives 6.001', 'abs(deriv(lambda t: t * t, 3) - 6.001) < 1e-6'], ['x³ at 2 with h = 1e-6 is close to 12', 'abs(deriv(lambda t: t ** 3, 2, 1e-6) - 12) < 1e-3'], ['h = 1 gives the secant slope 7 for x² at 3', 'abs(deriv(lambda t: t * t, 3, 1) - 7) < 1e-9'], ['prints 6.001', /^6\.001$/m]],
    hint: 'return (f(x + h) - f(x)) / h',
    sol: `def deriv(f, x, h=0.001):
    return (f(x + h) - f(x)) / h

def square(t):
    return t * t

print(round(deriv(square, 3), 3))`,
    tg: { task: '<code>deriv(f, x, h=0.001)</code> ezhudhunga: forward-difference slope (f(x + h) − f(x)) / h return pannanum. Checks x², x³, vera step sizes use pannum.', plan: 'f(x + h) kandupidi → f(x)-a kazhi → h-aal divide.', hint: 'return (f(x + h) - f(x)) / h' } },

  { label: 'Basic', title: 'Power rule on a polynomial', task: 'A polynomial c0 + c1·x + c2·x² + … is stored as the list <code>[c0, c1, c2, …]</code>. Write <code>poly_deriv(coeffs)</code> that returns the list of its derivative using the power rule: the term ck·xᵏ becomes k·ck·xᵏ⁻¹. Example: 1 + 2x + 3x² → 2 + 6x, so <code>[1, 2, 3]</code> → <code>[2, 6]</code>.',
    starter: `def poly_deriv(coeffs):
    # term k: coeffs[k] * x**k  ->  k * coeffs[k] * x**(k-1)
    return coeffs

print(poly_deriv([1, 2, 3]))`, input: '',
    tests: [['[1, 2, 3] → [2, 6]', 'poly_deriv([1, 2, 3]) == [2, 6]'], ['4 − 3x² + 2x³ → −6x + 6x²: [0, −6, 6]', 'poly_deriv([4, 0, -3, 2]) == [0, -6, 6]'], ['a constant has derivative []', 'poly_deriv([7]) == []'], ['prints [2, 6]', /^\[2, 6\]$/m]],
    hint: 'return [k * coeffs[k] for k in range(1, len(coeffs))]',
    sol: `def poly_deriv(coeffs):
    return [k * coeffs[k] for k in range(1, len(coeffs))]

print(poly_deriv([1, 2, 3]))`,
    tg: { task: 'c0 + c1·x + c2·x² + … polynomial <code>[c0, c1, c2, …]</code> list-aa store aagirukku. Power rule vechu derivative list return pannura <code>poly_deriv(coeffs)</code> ezhudhunga: ck·xᵏ term k·ck·xᵏ⁻¹ aagum. Udhaaranam: <code>[1, 2, 3]</code> → <code>[2, 6]</code>.', plan: 'k = 1-la irundhu kadaisi varaikkum loop (constant c0 poidum) → ovvonnukkum k * coeffs[k] → list.', hint: 'return [k * coeffs[k] for k in range(1, len(coeffs))]' } },

  { label: 'Challenge', title: 'Sigmoid and its slope (chain rule)', task: 'Complete <code>sigmoid(z)</code> = 1 / (1 + e^(−z)) and <code>sigmoid_grad(z)</code> = σ(z)(1 − σ(z)). The checks compare your slope with the numbers on the slides and with a numeric derivative at other z.',
    starter: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def sigmoid_grad(z):
    # chain rule result: sigma * (1 - sigma)
    return sigmoid(z)

print(round(sigmoid_grad(0), 4))`, input: '',
    tests: [['σ′(0) = 0.25', 'abs(sigmoid_grad(0) - 0.25) < 1e-9'], ['σ′(2) = 0.1050', 'abs(sigmoid_grad(2) - 0.104994) < 1e-5'], ['matches a numeric derivative at z = −1.5', 'abs(sigmoid_grad(-1.5) - (sigmoid(-1.5 + 1e-6) - sigmoid(-1.5)) / 1e-6) < 1e-5'], ['prints 0.25', /^0\.25$/m]],
    hint: 's = sigmoid(z); return s * (1 - s)',
    sol: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def sigmoid_grad(z):
    s = sigmoid(z)
    return s * (1 - s)

print(round(sigmoid_grad(0), 4))`,
    tg: { task: '<code>sigmoid(z)</code> = 1 / (1 + e^(−z)), <code>sigmoid_grad(z)</code> = σ(z)(1 − σ(z)) complete pannunga. Checks unga slope-a slides numbers-oda-um vera z-la numeric derivative-oda-um compare pannum.', plan: 'sigmoid(z)-a oru thadava kandupidichu s-la vechukko → s * (1 − s) return.', hint: 's = sigmoid(z); return s * (1 - s)' } },

  { label: 'Real-world', title: 'Best sugar for the tea', story: 'Amma\'s "bad taste" score for s spoons of sugar is E(s) = (s − 2)² + 1: lowest at 2 spoons. She starts somewhere and adjusts step by step, like gradient descent.',
    task: 'Write <code>best_sugar(s0, eta, steps)</code>: start at s0 and repeat <code>steps</code> times s ← s − eta × E′(s), with E′(s) = 2(s − 2). Return the final s. The checks use other starts, rates and step counts.',
    starter: `def best_sugar(s0, eta, steps):
    s = s0
    # repeat: s = s - eta * slope, slope = 2 * (s - 2)
    return s

print(round(best_sugar(0, 0.1, 50), 3))`, input: '',
    tests: [['from 0 with η = 0.1, 50 steps → about 2', 'abs(best_sugar(0, 0.1, 50) - 2) < 0.001'], ['one step from 5 with η = 0.25 → 3.5', 'abs(best_sugar(5, 0.25, 1) - 3.5) < 1e-9'], ['one step from 0 with η = 0.1 → 0.4', 'abs(best_sugar(0, 0.1, 1) - 0.4) < 1e-9'], ['prints 2.0', /^2\.0$/m]],
    hint: 'for i in range(steps): s = s - eta * 2 * (s - 2)',
    sol: `def best_sugar(s0, eta, steps):
    s = s0
    for i in range(steps):
        s = s - eta * 2 * (s - 2)
    return s

print(round(best_sugar(0, 0.1, 50), 3))`,
    tg: { story: 's spoon sugar-ku Amma-voda "bad taste" score E(s) = (s − 2)² + 1: 2 spoon-la romba kammi. Edho oru idathula start panni gradient descent maadhiri step by step adjust pannuraanga.',
      task: '<code>best_sugar(s0, eta, steps)</code> ezhudhunga: s0-la start panni <code>steps</code> thadava s ← s − eta × E′(s), E′(s) = 2(s − 2). Final s return pannunga. Checks vera starts, rates, step counts use pannum.',
      plan: 's = s0 → for loop steps thadava → ovvoru thadavaiyum slope = 2(s − 2), s = s − eta × slope → return s.', hint: 'for i in range(steps): s = s - eta * 2 * (s - 2)' } },

  { label: 'Challenge', title: 'Partial derivatives of the squared error', task: 'Write <code>gradients(w, b, x, y)</code> that returns the pair <code>(dw, db)</code> for E = (wx + b − y)²: dw = 2(wx + b − y)·x and db = 2(wx + b − y). Then <code>step(w, b, x, y, eta)</code> returns the new (w, b) after one gradient-descent step.',
    starter: `def gradients(w, b, x, y):
    e = w * x + b - y
    return 2 * e, 2 * e

def step(w, b, x, y, eta):
    dw, db = gradients(w, b, x, y)
    return w, b

print(gradients(1, 1, 2, 7))
print(step(1, 1, 2, 7, 0.05))`, input: '',
    tests: [['gradients(1, 1, 2, 7) = (−16, −8)', 'isinstance(gradients(1, 1, 2, 7), tuple) and gradients(1, 1, 2, 7) == (-16, -8)'], ['gradients(0.5, 0, 4, 6) = (−32, −8)', 'gradients(0.5, 0, 4, 6) == (-32.0, -8.0)'], ['gradients(2, 1, 3, 10) = (−18, −6)', 'gradients(2, 1, 3, 10) == (-18, -6)'], ['step(1, 1, 2, 7, 0.05) = (1.8, 1.4)', 'all(abs(a - c) < 1e-9 for a, c in zip(step(1, 1, 2, 7, 0.05), (1.8, 1.4)))'], ['step(2, 1, 3, 10, 0.02) = (2.36, 1.12)', 'all(abs(a - c) < 1e-9 for a, c in zip(step(2, 1, 3, 10, 0.02), (2.36, 1.12)))']],
    hint: 'dw has the extra factor x (chain rule). step: return w - eta * dw, b - eta * db',
    sol: `def gradients(w, b, x, y):
    e = w * x + b - y
    return 2 * e * x, 2 * e

def step(w, b, x, y, eta):
    dw, db = gradients(w, b, x, y)
    return w - eta * dw, b - eta * db

print(gradients(1, 1, 2, 7))
print(step(1, 1, 2, 7, 0.05))`,
    tg: { task: 'E = (wx + b − y)²-ku <code>(dw, db)</code> pair return pannura <code>gradients(w, b, x, y)</code> ezhudhunga: dw = 2(wx + b − y)·x, db = 2(wx + b − y). Appuram <code>step(w, b, x, y, eta)</code> oru gradient-descent step-ku appuram pudhu (w, b) return pannanum.', plan: 'e = wx + b − y → dw = 2·e·x (chain rule-la inner derivative x), db = 2·e → step-la w − eta·dw, b − eta·db.', hint: 'dw-ku extra x factor (chain rule). step: return w - eta * dw, b - eta * db' } },

  { label: 'Project', title: 'Your own line trainer: gradient descent from scratch',
    story: 'Put the whole topic together into the training loop that every ML library has inside: partial derivatives of the mean squared error, the update rule, an error history, and a check for a learning rate that is too big. <code>predict</code> and <code>mse</code> are given; the auto-fare data from the examples is at the bottom.',
    task: 'Complete <code>train_line(xs, ys, eta, epochs)</code>: start at w = b = 0; in every epoch compute dw = (2/n)·Σ e·x and db = (2/n)·Σ e with e = wx + b − y, update w and b, and append <code>mse(w, b, xs, ys)</code> to a history list. Return <code>(w, b, history)</code>. Also complete <code>diverged(history)</code>: True when the last error is bigger than the first (or is not a finite number).',
    starter: `import math

${PROJ_HEAD}
def train_line(xs, ys, eta, epochs):
    w, b = 0.0, 0.0
    history = []
    # for each epoch:
    #   1. dw = (2 / n) * sum of e * x,  db = (2 / n) * sum of e,  e = w*x + b - y
    #   2. w = w - eta * dw,  b = b - eta * db
    #   3. history.append(mse(w, b, xs, ys))
    return w, b, history

def diverged(history):
    # True if the last error is bigger than the first, or not finite
    return False
${PROJ_TAIL}`,
    sol: `import math

${PROJ_HEAD}
def train_line(xs, ys, eta, epochs):
    w, b = 0.0, 0.0
    history = []
    n = len(xs)
    for epoch in range(epochs):
        dw = 0
        db = 0
        for x, y in zip(xs, ys):
            e = w * x + b - y
            dw = dw + 2 * e * x / n
            db = db + 2 * e / n
        w = w - eta * dw
        b = b - eta * db
        history.append(mse(w, b, xs, ys))
    return w, b, history

def diverged(history):
    if not history:
        return False
    last = history[-1]
    return (not math.isfinite(last)) or last > history[0]
${PROJ_TAIL}`,
    input: '',
    tests: [['auto fare: w ≈ 15, b ≈ 25', 'abs(w - 15) < 0.01 and abs(b - 25) < 0.01'], ['history has one error per epoch and goes down', 'isinstance(hist, list) and len(hist) == 500 and hist[-1] < hist[0]'], ['other data: (0, 1), (1, 3), (2, 5) → w ≈ 2, b ≈ 1', "all(abs(a - c) < 0.01 for a, c in zip(train_line([0, 1, 2], [1, 3, 5], 0.1, 1000)[:2], (2, 1)))"], ['first epoch on the auto data: w = 35, b = 12.5', 'all(abs(a - c) < 1e-9 for a, c in zip(train_line([1, 2, 3, 4], [40, 55, 70, 85], 0.1, 1)[:2], (35, 12.5)))'], ['η = 0.12 diverges, η = 0.1 does not', 'diverged(train_line([1, 2, 3, 4], [40, 55, 70, 85], 0.12, 50)[2]) and not diverged(hist)'], ['prints the learned fare', /Learned fare = 15\.00 \* km \+ 25\.00/]],
    hint: 'Inside the epoch loop: reset dw = db = 0, add 2*e*x/n and 2*e/n for every point, then update w and b, then history.append(mse(w, b, xs, ys)). diverged: compare history[-1] with history[0] and use math.isfinite.',
    tg: { story: 'Mottha topic-ayum ella ML library-kkullayum irukura training loop-aa serunga: mean squared error-oda partial derivatives, update rule, error history, romba periya learning rate-ku oru check. <code>predict</code>, <code>mse</code> kuduthirukku; examples-la paatha auto-fare data keezha irukku.',
      task: '<code>train_line(xs, ys, eta, epochs)</code> complete pannunga: w = b = 0-la start; ovvoru epoch-layum e = wx + b − y vechu dw = (2/n)·Σ e·x, db = (2/n)·Σ e kandupidichu, w, b update panni, <code>mse(w, b, xs, ys)</code>-a history list-la append pannunga. <code>(w, b, history)</code> return. <code>diverged(history)</code>-um complete pannunga: kadaisi error first-a vida periyadhu (illa finite number illa)-na True.',
      plan: '(1) n = len(xs); epochs thadava loop. (2) Ovvoru epoch: dw = db = 0, ovvoru (x, y)-kkum e kandupidichu add. (3) w, b update, history append. (4) diverged: history empty-na False; illaatti last > first illa not finite.',
      hint: 'Epoch loop-kulla: dw = db = 0 reset, ovvoru point-kkum 2*e*x/n, 2*e/n add, appuram w, b update, appuram history.append(mse(w, b, xs, ys)). diverged: history[-1]-a history[0]-oda compare, math.isfinite use pannunga.' } },
];

/* ---------- mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /\b(w|b|s)\s*=\s*\1\s*\+\s*eta\s*\*/, en: 'Your update <b>adds</b> η × slope, which walks <b>uphill</b>. Gradient descent subtracts: <code>w = w - eta * dw</code>.', tg: 'Unga update η × slope-a <b>add</b> pannudhu, adhu <b>mela</b> yerum. Gradient descent kazhikkum: <code>w = w - eta * dw</code>.' },
  { code: /def gradients/, no: /2\s*\*\s*e\s*\*\s*x/, en: 'In <code>gradients</code> the partial derivative in w needs the extra factor <b>x</b> (chain rule: the inside wx + b − y changes by x when w grows by 1): <code>dw = 2 * e * x</code>.', tg: '<code>gradients</code>-la w partial derivative-ku extra <b>x</b> factor venum (chain rule: w 1 yerunaa ulla irukura wx + b − y x-alavu maarum): <code>dw = 2 * e * x</code>.' },
  { err: /OverflowError|Result too large|math range error/, en: '<b>The numbers exploded</b>: the learning rate is too big, so every step overshoots more (divergence). Try a smaller η, e.g. 0.1 or 0.01.', tg: '<b>Numbers vedichiduchu</b>: learning rate romba periyadhu, ovvoru step-um innum adhigama thaandudhu (divergence). Chinna η try pannunga, e.g. 0.1 illa 0.01.' },
  { code: /def sigmoid_grad\(z\):\s*\n(\s*#.*\n)*\s*return\s+sigmoid\(z\)\s*(\n|$)/, en: '<code>sigmoid_grad</code> returns σ itself. The slope is <code>s * (1 - s)</code> with <code>s = sigmoid(z)</code>.', tg: '<code>sigmoid_grad</code> σ-avaye return pannudhu. Slope = <code>s * (1 - s)</code>, <code>s = sigmoid(z)</code>.' },
  { code: /1\s*\/\s*\(\s*1\s*\+\s*math\.exp\(\s*z\s*\)\s*\)/, en: 'The sigmoid is <code>1 / (1 + math.exp(-z))</code>, with a <b>minus</b> sign before z. Without it the curve is flipped.', tg: 'Sigmoid = <code>1 / (1 + math.exp(-z))</code>, z-ku munnaadi <b>minus</b> sign. Adhu illaatti curve thalaikeezha aagum.' },
  { code: /\*\*\s*\(?\s*(k|n)\s*\+\s*1/, en: 'Power rule: the new power is <b>one less</b> (n − 1), not one more. x³ → 3x².', tg: 'Power rule: pudhu power <b>onnu kammi</b> (n − 1), onnu adhigam illa. x³ → 3x².' },
  { code: /def deriv/, no: /\/\s*h\b/, en: 'The numeric derivative must <b>divide by h</b>: <code>(f(x + h) - f(x)) / h</code>. Without it you only get the change in f.', tg: 'Numeric derivative <b>h-aal divide</b> pannanum: <code>(f(x + h) - f(x)) / h</code>. Illaatti f-la maatram mattum dhaan kidaikkum.' },
  { code: /def train_line/, no: /for\s+\w+\s*,\s*\w+\s+in\s+zip|sum\s*\(/, en: 'The gradient of the mean squared error must add up the contribution of <b>every</b> data point: loop with <code>for x, y in zip(xs, ys):</code> and divide by n.', tg: 'Mean squared error gradient <b>ovvoru</b> data point-oda pangaiyum add pannanum: <code>for x, y in zip(xs, ys):</code> loop panni n-aal divide pannunga.' },
];

/* ---------- Exam prep ---------- */
const CO = '—';
const EXAM = {
  partA: [
    { q: 'Define the derivative of a function f(x) at a point.', co: CO, k: 'K1',
      a: `The derivative is the instantaneous rate of change of f, i.e. the slope of the tangent at x: ${T(R`f'(x) = \lim_{h\to 0}\frac{f(x+h) - f(x)}{h}`)}, provided the limit exists.`,
      tg: { q: 'Oru point-la f(x)-oda derivative-a define pannunga.', a: 'Limit formula ezhudhi, "tangent slope / instant rate of change" nu sollunga.' } },
    { q: 'Find the slope of the straight line through (1, 3) and (4, 9) and write its equation.', co: CO, k: 'K3',
      a: `${T(R`m = \frac{9 - 3}{4 - 1} = 2`)}; ${T(R`3 = 2(1) + c \Rightarrow c = 1`)}; line ${T('y = 2x + 1')}.`,
      tg: { q: '(1, 3), (4, 9) vazhiya line slope-um equation-um kandupidinga.', a: 'Yetram ÷ nagarvu = 6/3 = 2, appuram c = 1: y = 2x + 1.' } },
    { q: "Differentiate f(x) = 3x² + 2x + 1 and find f'(2).", co: CO, k: 'K3',
      a: `${T(R`f'(x) = 6x + 2`)} (power, constant-multiple, sum and constant rules); ${T(R`f'(2) = 14`)}.`,
      tg: { q: "f(x) = 3x² + 2x + 1-a differentiate panni f'(2) kandupidinga.", a: 'Ovvoru term-kkum rule: 6x + 2, x = 2 → 14.' } },
    { q: 'State the power rule of differentiation with an example.', co: CO, k: 'K1',
      a: `${T(R`\frac{d}{dx}x^n = n\,x^{n-1}`)}. Example: ${T(R`\frac{d}{dx}x^5 = 5x^4`)}; ${T(R`\frac{d}{dx}4x^3 = 12x^2`)}.`,
      tg: { q: 'Power rule-a oru example-oda sollunga.', a: 'Power-a keezha konduvandhu 1 kammi: x⁵ → 5x⁴.' } },
    { q: 'What is a tangent line? How is its slope related to the derivative?', co: CO, k: 'K2',
      a: `The tangent at ${T('x_0')} touches the curve at that point and has the same direction as the curve there. Its slope equals ${T("f'(x_0)")}; its equation is ${T(R`y = f(x_0) + f'(x_0)(x - x_0)`)}. It is the limit of secant lines as the second point approaches the first.`,
      tg: { q: 'Tangent line na enna? Adhoda slope-ku derivative-kku enna sambandham?', a: 'Oru point-la curve-a thodum line; slope = f′(x₀); secants-oda limit nu sollunga, equation ezhudhunga.' } },
    { q: 'Find the derivative of f(x) = x² from first principles.', co: CO, k: 'K3',
      a: `${T(R`f'(x) = \lim_{h\to 0}\frac{(x+h)^2 - x^2}{h} = \lim_{h\to 0}\frac{2xh + h^2}{h} = \lim_{h\to 0}(2x + h) = 2x`)}.`,
      tg: { q: 'First principles-la irundhu x²-oda derivative.', a: 'Expand → x² cancel → h-aal divide → h = 0: 2x.' } },
    { q: 'Why is the derivative zero at a minimum or a maximum of a smooth function?', co: CO, k: 'K2',
      a: 'Just before a minimum the function is decreasing (slope < 0) and just after it is increasing (slope > 0); the slope changes sign continuously, so at the minimum it is 0 — the tangent is horizontal. The same holds (positive → negative) at a maximum.',
      tg: { q: 'Minimum / maximum-la derivative yen zero?', a: 'Munnaadi slope negative, appuram positive (minimum); naduvula 0, tangent flat nu explain pannunga.' } },
    { q: 'Find the minimum point of f(x) = x² − 4x + 5.', co: CO, k: 'K3',
      a: `${T(R`f'(x) = 2x - 4 = 0 \Rightarrow x = 2`)}; ${T(R`f''(x) = 2 > 0`)} ⇒ minimum; ${T(R`f(2) = 1`)}. Minimum point (2, 1).`,
      tg: { q: 'f(x) = x² − 4x + 5-oda minimum point kandupidinga.', a: "f' = 0 → x = 2, f'' > 0, f(2) = 1." } },
    { q: 'State the chain rule of differentiation.', co: CO, k: 'K1',
      a: `If ${T('y = f(u)')} and ${T('u = g(x)')}, then ${T(R`\frac{dy}{dx} = \frac{dy}{du}\cdot\frac{du}{dx} = f'(g(x))\,g'(x)`)}: outer derivative (evaluated at the inner function) × inner derivative.`,
      tg: { q: 'Chain rule-a sollunga.', a: 'dy/dx = dy/du · du/dx; "outer × inner" nu explain pannunga.' } },
    { q: 'Differentiate y = (3x + 1)² using the chain rule and evaluate at x = 1.', co: CO, k: 'K3',
      a: `${T(R`u = 3x + 1,\ \frac{du}{dx} = 3;\ \frac{dy}{du} = 2u`)} ⇒ ${T(R`\frac{dy}{dx} = 6(3x + 1)`)}; at x = 1: ${T('24')}.`,
      tg: { q: '(3x + 1)²-a chain rule-aal differentiate panni x = 1-la kandupidinga.', a: 'Inner 3, outer 2u: 6(3x + 1) = 24.' } },
    { q: "Find σ(0) and σ'(0) for the sigmoid σ(z) = 1 / (1 + e^(−z)).", co: CO, k: 'K3',
      a: `${T(R`\sigma(0) = \frac{1}{1 + 1} = 0.5`)}; ${T(R`\sigma'(0) = \sigma(0)(1 - \sigma(0)) = 0.25`)} — the largest slope of the sigmoid.`,
      tg: { q: "Sigmoid-ku σ(0), σ'(0) kandupidinga.", a: 'e⁰ = 1 → σ = 0.5; σ′ = 0.5 × 0.5 = 0.25.' } },
    { q: 'Define a partial derivative. How is it different from an ordinary derivative?', co: CO, k: 'K1',
      a: `For a function of several variables, the partial derivative ${T(R`\frac{\partial f}{\partial w}`)} is the derivative with respect to w while all other variables are held constant. An ordinary derivative is for a function of one variable.`,
      tg: { q: 'Partial derivative-a define pannunga; saadhaarana derivative-la irundhu eppadi vera?', a: 'Matha variables-a constant-aa vechu oru variable-la derivative; ordinary = oru variable function.' } },
    { q: 'For E(w, b) = (wx + b − y)², find ∂E/∂w and ∂E/∂b.', co: CO, k: 'K3',
      a: `By the chain rule with inner ${T(R`u = wx + b - y`)}: ${T(R`\frac{\partial E}{\partial w} = 2(wx + b - y)\,x`)}, ${T(R`\frac{\partial E}{\partial b} = 2(wx + b - y)`)}.`,
      tg: { q: 'E(w, b) = (wx + b − y)²-ku ∂E/∂w, ∂E/∂b.', a: 'Outer 2u; inner w-ku x, b-ku 1.' } },
    { q: 'What is the gradient of a function of several variables? What does it indicate?', co: CO, k: 'K1',
      a: `The gradient is the vector of partial derivatives, e.g. ${T(R`\nabla E = \left(\frac{\partial E}{\partial w}, \frac{\partial E}{\partial b}\right)`)}. It points in the direction of steepest increase of the function; its negative points in the direction of steepest decrease.`,
      tg: { q: 'Gradient na enna? Adhu enna kaattum?', a: 'Partials-oda vector; steepest increase direction; adhoda negative steepest decrease.' } },
    { q: 'Write the gradient-descent update rule and explain each term.', co: CO, k: 'K2',
      a: `${T(R`w \leftarrow w - \eta\,\frac{\partial E}{\partial w}`)}: w = current weight, ${T(R`\frac{\partial E}{\partial w}`)} = slope of the error at w, ${T(R`\eta`)} = learning rate (step size). The minus sign moves the weight downhill, against the gradient.`,
      tg: { q: 'Gradient-descent update rule ezhudhi ovvoru term-ayum explain pannunga.', a: 'w, slope, η, minus sign (keezha) — naalaiyum sollunga.' } },
    { q: 'What is the learning rate? What happens if it is too small or too large?', co: CO, k: 'K2',
      a: 'The learning rate η is the step size of gradient descent. Too small: convergence is very slow (e.g. η = 0.01 on (w − 3)² leaves w = 0.5488 after 10 steps). Too large: the steps overshoot the minimum, oscillate, and can diverge (η = 1.1 gives error 345 after 10 steps).',
      tg: { q: 'Learning rate na enna? Romba chinnadha / periyadha irundhaa enna aagum?', a: 'Step size; chinnadhu → slow; periyadhu → overshoot, oscillate, diverge. Numbers example kudunga.' } },
    { q: 'Perform one step of gradient descent on E(w) = (w − 3)² from w₀ = 0 with η = 0.1.', co: CO, k: 'K3',
      a: `${T(R`E'(w) = 2(w - 3),\ E'(0) = -6`)}; ${T(R`w_1 = 0 - 0.1(-6) = 0.6`)}; error ${T(R`9 \to 5.76`)}.`,
      tg: { q: 'E(w) = (w − 3)²-la w₀ = 0, η = 0.1-oda oru gradient descent step.', a: 'Slope −6 → w₁ = 0.6, error 9 → 5.76.' } },
    { q: 'Why does a numeric derivative (f(x + h) − f(x)) / h become inaccurate when h is too large or too small?', co: CO, k: 'K2',
      a: 'Large h: it is the slope of a secant, not the tangent (truncation error; for x² at 3 the error equals h). Very small h: f(x + h) and f(x) agree in almost all digits, so subtracting them loses precision (round-off error); h = 1e-15 gives 5.329 instead of 6. A moderate h (≈ 1e-3 to 1e-8) works best.',
      tg: { q: 'Numeric derivative-la h romba periya / chinna-dha irundhaa yen thappu?', a: 'Periya h → secant (truncation); romba chinna h → round-off. Nadutharam h best.' } },
    { q: 'Differentiate eˣ, ln x and e^(2x).', co: CO, k: 'K3',
      a: `${T(R`\frac{d}{dx}e^x = e^x`)}, ${T(R`\frac{d}{dx}\ln x = \frac{1}{x}`)}, ${T(R`\frac{d}{dx}e^{2x} = e^{2x}\cdot 2 = 2e^{2x}`)} (chain rule, inner derivative 2).`,
      tg: { q: 'eˣ, ln x, e^(2x)-a differentiate pannunga.', a: 'eˣ → eˣ, ln x → 1/x, e^(2x) → 2e^(2x) (chain rule).' } },
    { q: 'How is the chain rule used in training neural networks?', co: CO, k: 'K2',
      a: 'A network is a composition of functions (weighted sum → activation → … → error). Backpropagation applies the chain rule link by link from the error back to each weight, e.g. ∂E/∂w = ∂E/∂a · ∂a/∂z · ∂z/∂w, and gradient descent then updates the weights. (Studied in detail in Unit V.)',
      tg: { q: 'Neural network training-la chain rule eppadi use aagudhu?', a: 'Network = functions chain; backpropagation = error-la irundhu weight varaikkum link by link chain rule; appuram gradient descent.' } },
  ],
  partB: [
    { q: 'Define the derivative using limits. Find the derivatives of x² and x³ from first principles. For f(x) = x² at x = 3, tabulate the secant slopes for h = 2, 1, 0.5, 0.1, 0.01 and explain their meaning on a graph.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Definition</b> <span class="mk">2 marks</span> ${tex(R`f'(x) = \lim_{h\to 0}\frac{f(x+h) - f(x)}{h}`)} = slope of the tangent = instantaneous rate of change.</li>
        <li><b>x²</b> <span class="mk">3 marks</span> ${tex(R`\frac{(x+h)^2 - x^2}{h} = \frac{2xh + h^2}{h} = 2x + h \to 2x`)}</li>
        <li><b>x³</b> <span class="mk">3 marks</span> ${tex(R`\frac{(x+h)^3 - x^3}{h} = \frac{3x^2h + 3xh^2 + h^3}{h} = 3x^2 + 3xh + h^2 \to 3x^2`)}</li>
        <li><b>Table</b> <span class="mk">3 marks</span> secant slope = 6 + h: h = 2 → 8, 1 → 7, 0.5 → 6.5, 0.1 → 6.1, 0.01 → 6.01; the limit is f′(3) = 6.</li>
        <li><b>Graph</b> <span class="mk">2 marks</span> each value is the slope of the line through (3, 9) and (3 + h, (3 + h)²); as h shrinks the secant turns into the tangent at (3, 9) with slope 6 (tangent y = 6x − 9).</li></ol>`,
      tg: { q: 'Limit-aal derivative define panni, x², x³-oda derivative first principles-la kandupidinga. x = 3-la x²-ku h = 2…0.01 secant slopes table pottu graph-la artham sollunga.', a: 'Plan: definition → x² expand → x³ expand (3x²h + 3xh² + h³) → table 6 + h → secant tangent-aa maarudhu, tangent y = 6x − 9.' } },
    { q: 'State the basic rules of differentiation (constant, power, constant multiple, sum, exponential, logarithm) with an example each. Differentiate f(x) = 4x³ − 5x + 9. A bike covers s(t) = 0.5t² + 2t metres in t seconds; find its speed at t = 4 s.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Rules</b> <span class="mk">6 marks</span> ${T(R`(c)' = 0`)} e.g. ${T(R`(7)' = 0`)}; ${T(R`(x^n)' = nx^{n-1}`)} e.g. ${T(R`(x^3)' = 3x^2`)}; ${T(R`(cf)' = cf'`)} e.g. ${T(R`(4x^3)' = 12x^2`)}; ${T(R`(f+g)' = f' + g'`)} e.g. ${T(R`(x^2 + x)' = 2x + 1`)}; ${T(R`(e^x)' = e^x`)}; ${T(R`(\ln x)' = 1/x`)} e.g. at x = 2: 0.5.</li>
        <li><b>Polynomial</b> <span class="mk">3 marks</span> ${T(R`f'(x) = 12x^2 - 5`)}.</li>
        <li><b>Speed</b> <span class="mk">4 marks</span> ${T(R`v(t) = s'(t) = 0.5(2t) + 2 = t + 2`)}; ${T(R`v(4) = 6`)} m/s = 21.6 km/h. The derivative of distance is the speedometer reading.</li></ol>`,
      tg: { q: 'Basic differentiation rules-a example-oda sollunga; 4x³ − 5x + 9 differentiate pannunga; s(t) = 0.5t² + 2t-ku t = 4-la speed.', a: 'Plan: aaru rules + examples → 12x² − 5 → v = t + 2 = 6 m/s (21.6 km/h).' } },
    { q: 'Explain how derivatives are used to find maxima and minima. Find and classify the stationary points of f(x) = x³ − 3x. Explain why training a machine-learning model is a minimisation problem.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Method</b> <span class="mk">3 marks</span> At a smooth extremum the tangent is horizontal: solve ${T("f'(x) = 0")}. Second-derivative test: ${T("f'' > 0")} minimum, ${T("f'' < 0")} maximum (or check the sign change of f′).</li>
        <li><b>Stationary points</b> <span class="mk">3 marks</span> ${T(R`f'(x) = 3x^2 - 3 = 0 \Rightarrow x = \pm 1`)}.</li>
        <li><b>Classify</b> <span class="mk">3 marks</span> ${T(R`f''(x) = 6x`)}: ${T(R`f''(1) = 6 > 0`)} → local minimum ${T(R`f(1) = -2`)}; ${T(R`f''(-1) = -6 < 0`)} → local maximum ${T(R`f(-1) = 2`)}.</li>
        <li><b>ML</b> <span class="mk">4 marks</span> A model has parameters w; an error (loss) E(w) measures its mistakes on training data. Training = finding w with minimum E, i.e. where ∇E = 0. For a simple E (e.g. (w − 3)²) we solve by hand (w = 3); real models have millions of parameters, so we use gradient descent, which follows −∇E step by step.</li></ol>`,
      tg: { q: 'Maxima / minima kandupidikka derivatives eppadi use aagudhu? x³ − 3x-oda stationary points classify pannunga. ML training yen minimisation problem?', a: "Plan: f' = 0, f'' test → 3x² − 3 = 0, x = ±1 → f'' = 6x: x = 1 min (−2), x = −1 max (2) → loss minimise = training, gradient descent." } },
    { q: 'State the chain rule. Differentiate (3x + 1)², (2x + 5)³ and e^(−z). Hence prove that the derivative of the sigmoid σ(z) = 1 / (1 + e^(−z)) is σ(z)(1 − σ(z)), and compute σ′(0) and σ′(2). Comment on the vanishing gradient.', marks: 15, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Chain rule</b> <span class="mk">2 marks</span> ${T(R`\frac{dy}{dx} = \frac{dy}{du}\cdot\frac{du}{dx}`)}.</li>
        <li><b>Three derivatives</b> <span class="mk">4 marks</span> ${T(R`2(3x+1)\cdot 3 = 6(3x+1)`)}; ${T(R`3(2x+5)^2\cdot 2 = 6(2x+5)^2`)}; ${T(R`e^{-z}\cdot(-1) = -e^{-z}`)}.</li>
        <li><b>Proof</b> <span class="mk">5 marks</span> ${tex(R`\sigma' = -(1 + e^{-z})^{-2}(-e^{-z}) = \frac{1}{1 + e^{-z}}\cdot\frac{e^{-z}}{1 + e^{-z}} = \sigma(z)\,(1 - \sigma(z))`)} since ${T(R`\frac{e^{-z}}{1+e^{-z}} = 1 - \frac{1}{1+e^{-z}}`)}.</li>
        <li><b>Values</b> <span class="mk">2 marks</span> ${T(R`\sigma(0) = 0.5,\ \sigma'(0) = 0.25`)}; ${T(R`\sigma(2) = 0.8808,\ \sigma'(2) = 0.8808 \times 0.1192 = 0.1050`)}.</li>
        <li><b>Vanishing gradient</b> <span class="mk">2 marks</span> σ′ ≤ 0.25 and tends to 0 for large |z| (σ′(4) = 0.0177, σ′(6) = 0.0025). Backpropagation multiplies these small factors layer after layer, so early-layer gradients become tiny and learning stalls.</li></ol>`,
      tg: { q: 'Chain rule sollunga; (3x + 1)², (2x + 5)³, e^(−z) differentiate pannunga; σ′ = σ(1 − σ) prove panni σ′(0), σ′(2) kandupidinga; vanishing gradient pathi sollunga.', a: 'Plan: rule → moonu derivatives → (1 + e^(−z))^(−1) chain rule, split, 1 − σ → 0.25, 0.1050 → periya |z|-ku σ′ → 0, layers-la multiply aagi chinnadhaagum.' } },
    { q: 'Define partial derivatives and the gradient. For one data point (x, y) = (2, 7) and the model ŷ = wx + b with error E(w, b) = (wx + b − y)², find the gradient at (w, b) = (1, 1). Perform two steps of gradient descent with η = 0.05 and show that the error decreases.', marks: 15, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Definitions</b> <span class="mk">3 marks</span> ∂E/∂w: derivative in w with b fixed; ∂E/∂b: in b with w fixed. ${T(R`\nabla E = (\partial E/\partial w,\ \partial E/\partial b)`)} points uphill.</li>
        <li><b>Formulas</b> <span class="mk">2 marks</span> ${T(R`\frac{\partial E}{\partial w} = 2(wx + b - y)x,\ \frac{\partial E}{\partial b} = 2(wx + b - y)`)}.</li>
        <li><b>At (1, 1)</b> <span class="mk">3 marks</span> ${T(R`\hat y = 3,\ e = -4,\ E = 16,\ \nabla E = (2(-4)(2),\ 2(-4)) = (-16, -8)`)}.</li>
        <li><b>Step 1</b> <span class="mk">3 marks</span> ${T(R`w = 1 - 0.05(-16) = 1.8,\ b = 1 - 0.05(-8) = 1.4`)}; ${T(R`\hat y = 5,\ e = -2,\ E = 4`)}.</li>
        <li><b>Step 2</b> <span class="mk">3 marks</span> ${T(R`\nabla E = (2(-2)(2),\ 2(-2)) = (-8, -4)`)}; ${T(R`w = 1.8 + 0.4 = 2.2,\ b = 1.4 + 0.2 = 1.6`)}; ${T(R`\hat y = 6,\ e = -1,\ E = 1`)}.</li>
        <li><b>Conclusion</b> <span class="mk">1 mark</span> E: 16 → 4 → 1; each step halves the residual because ${T(R`1 - 2\eta(x^2 + 1) = 0.5`)}.</li></ol>`,
      tg: { q: 'Partial derivatives, gradient define pannunga. (2, 7) point, ŷ = wx + b, E = (wx + b − y)²-ku (1, 1)-la gradient kandupidichu η = 0.05-oda rendu steps pannunga.', a: 'Plan: definitions → formulas → (−16, −8), E = 16 → step 1 (1.8, 1.4), E = 4 → step 2 gradient (−8, −4), (2.2, 1.6), E = 1 → residual paadhi aagudhu.' } },
    { q: 'Explain the gradient-descent algorithm with a neat sketch. Apply three iterations to E(w) = (w − 3)² starting at w₀ = 0 with η = 0.1, and find a general formula for w after k iterations.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Algorithm</b> <span class="mk">4 marks</span> Initialise w; repeat: compute slope E′(w); update ${T(R`w \leftarrow w - \eta E'(w)`)}; stop when the slope (or the change in E) is small or after a fixed number of epochs. Sketch: a parabola with points sliding down towards the bottom, steps getting shorter.</li>
        <li><b>Iterations</b> <span class="mk">5 marks</span> ${T(R`E'(w) = 2(w - 3)`)}. ${T(R`w_1 = 0 - 0.1(-6) = 0.6`)} (E = 5.76); ${T(R`w_2 = 0.6 - 0.1(-4.8) = 1.08`)} (E = 3.6864); ${T(R`w_3 = 1.08 - 0.1(-3.84) = 1.464`)} (E = 2.3593).</li>
        <li><b>General formula</b> <span class="mk">3 marks</span> ${T(R`w_{k+1} - 3 = (1 - 2\eta)(w_k - 3) = 0.8(w_k - 3)`)} ⇒ ${T(R`w_k = 3 - 3(0.8)^k`)}; check ${T(R`w_3 = 3 - 3(0.512) = 1.464`)}.</li>
        <li><b>Convergence</b> <span class="mk">1 mark</span> ${T(R`(0.8)^k \to 0`)}, so ${T(R`w_k \to 3`)}, the minimum (w₁₀ = 2.6779).</li></ol>`,
      tg: { q: 'Gradient-descent algorithm-a sketch-oda explain pannunga. E(w) = (w − 3)²-la w₀ = 0, η = 0.1-oda moonu iterations, k iterations-ku general formula.', a: 'Plan: steps + parabola sketch → 0.6, 1.08, 1.464 (errors-oda) → factor 0.8: w_k = 3 − 3(0.8)^k → w_k → 3.' } },
    { q: 'Discuss the effect of the learning rate on gradient descent. For E(w) = (w − 3)² derive the condition on η for convergence and tabulate w₁, w₂, w₁₀ for η = 0.01, 0.1, 0.5, 0.8 and 1.1 (w₀ = 0).', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Derivation</b> <span class="mk">4 marks</span> ${T(R`w_{k+1} - 3 = w_k - 2\eta(w_k - 3) - 3 = (1 - 2\eta)(w_k - 3)`)}, so ${T(R`w_k - 3 = (1 - 2\eta)^k(w_0 - 3)`)}; converges iff ${T(R`|1 - 2\eta| < 1 \iff 0 < \eta < 1`)}.</li>
        <li><b>Table</b> <span class="mk">5 marks</span> η = 0.01: 0.06, 0.1188, 0.5488 · η = 0.1: 0.6, 1.08, 2.6779 · η = 0.5: 3, 3, 3 · η = 0.8: 4.8, 1.92, 2.9819 · η = 1.1: 6.6, −1.32, −15.5752 (E = 345.04).</li>
        <li><b>Discussion</b> <span class="mk">4 marks</span> too small → slow (many epochs); moderate → fast, smooth; 0.5 < η < 1 → oscillates across the minimum but converges; η ≥ 1 → no convergence (η = 1 bounces 0 ↔ 6) or divergence. Practical advice: try 0.1, 0.01, 0.001; monitor the loss; reduce η when the loss grows.</li></ol>`,
      tg: { q: 'Learning rate-oda effect; (w − 3)²-ku convergence condition derive panni η = 0.01, 0.1, 0.5, 0.8, 1.1-ku table.', a: 'Plan: factor (1 − 2η) derive → 0 < η < 1 → table numbers → slow / good / zig-zag / diverge discussion.' } },
    { q: 'Explain numerical differentiation by the forward-difference formula. Discuss truncation and round-off errors with the example f(x) = x² at x = 3 for h = 1, 0.1, 0.001 and 1e-15. Write a Python function for it and explain how it is used for gradient checking.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Formula</b> <span class="mk">2 marks</span> ${T(R`f'(x) \approx \frac{f(x+h) - f(x)}{h}`)} for small h (the limit replaced by a small number).</li>
        <li><b>Truncation error</b> <span class="mk">3 marks</span> for x²: ${T(R`\frac{(3+h)^2 - 9}{h} = 6 + h`)}, so the error is h: h = 1 → 7, h = 0.1 → 6.1, h = 0.001 → 6.001.</li>
        <li><b>Round-off error</b> <span class="mk">3 marks</span> with h = 1e-15, f(3 + h) − f(3) is computed from numbers that agree in almost all of their ~16 digits, giving 5.329 instead of 6. Best h is moderate (≈ 1e-3 to 1e-8 for this f).</li>
        <li><b>Python</b> <span class="mk">3 marks</span> <code>def deriv(f, x, h=0.001): return (f(x + h) - f(x)) / h</code>; <code>deriv(lambda t: t*t, 3)</code> → 6.001.</li>
        <li><b>Gradient checking</b> <span class="mk">2 marks</span> compare the analytic gradient (from the chain rule, as in backpropagation) with the numeric one at a few points; a large difference reveals a bug in the gradient code.</li></ol>`,
      tg: { q: 'Forward-difference numerical differentiation explain pannunga; x² at 3-la h = 1, 0.1, 0.001, 1e-15-oda truncation, round-off errors; Python function; gradient checking.', a: 'Plan: formula → 6 + h (truncation) → 1e-15 → 5.329 (round-off) → def deriv → analytic vs numeric compare.' } },
    { q: 'Write a Python program that fits a straight line fare = w × km + b to the data (1, 40), (2, 55), (3, 70), (4, 85) by gradient descent on the mean squared error. Derive the gradient formulas, trace the first epoch with η = 0.1 starting at w = b = 0, and state the final result.', marks: 15, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Gradient</b> <span class="mk">3 marks</span> ${tex(R`E = \frac1n\sum_i (wx_i + b - y_i)^2,\quad \frac{\partial E}{\partial w} = \frac2n\sum_i e_i x_i,\quad \frac{\partial E}{\partial b} = \frac2n\sum_i e_i`)}</li>
        <li><b>Program</b> <span class="mk">5 marks</span> <code>w, b = 0.0, 0.0</code>; <code>for epoch in range(500):</code> reset <code>dw = db = 0</code>; <code>for x, y in zip(km, fare): e = w*x + b - y; dw += 2*e*x/n; db += 2*e/n</code>; then <code>w -= eta*dw; b -= eta*db</code>; finally print w, b.</li>
        <li><b>First epoch</b> <span class="mk">4 marks</span> errors (−40, −55, −70, −85); ${T(R`\frac{\partial E}{\partial w} = \frac24(-700) = -350,\ \frac{\partial E}{\partial b} = \frac24(-250) = -125`)}; ${T(R`w = 35,\ b = 12.5`)}; initial E = 4187.5, after the step 1906.25.</li>
        <li><b>Result</b> <span class="mk">3 marks</span> after 500 epochs w = 15.00, b = 25.00 (E ≈ 0): fare = 15·km + 25; 6 km → Rs 115. With η = 0.12 the same program diverges.</li></ol>`,
      tg: { q: 'Auto fare data-ku MSE gradient descent-aal line fit pannura Python program; gradient formulas derive panni first epoch trace panni final result sollunga.', a: 'Plan: MSE partials → code loop → epoch 1: −350, −125 → w = 35, b = 12.5 → final 15, 25 → Rs 115; η = 0.12 diverge.' } },
    { q: 'A single sigmoid neuron computes z = wx + b, a = σ(z) and error E = (a − y)². Using the chain rule derive ∂E/∂w and ∂E/∂b. For x = 1, y = 1, w = 0, b = 0 compute both, perform one gradient-descent step with η = 1 and show the new error. Relate this to backpropagation.', marks: 13, co: CO, k: 'K3',
      a: `<ol>
        <li><b>Chain rule</b> <span class="mk">4 marks</span> ${tex(R`\frac{\partial E}{\partial w} = 2(a - y)\cdot\sigma(z)(1-\sigma(z))\cdot x,\qquad \frac{\partial E}{\partial b} = 2(a - y)\cdot\sigma(z)(1-\sigma(z))\cdot 1`)}</li>
        <li><b>Forward pass</b> <span class="mk">2 marks</span> ${T(R`z = 0,\ a = 0.5,\ E = 0.25`)}.</li>
        <li><b>Gradients</b> <span class="mk">3 marks</span> ${T(R`2(-0.5)(0.25)(1) = -0.25`)} for both w and b.</li>
        <li><b>Update</b> <span class="mk">2 marks</span> ${T(R`w = 0.25,\ b = 0.25`)}; ${T(R`z = 0.5,\ a = \sigma(0.5) = 0.6225,\ E = (0.3775)^2 = 0.1425`)} &lt; 0.25.</li>
        <li><b>Backpropagation</b> <span class="mk">2 marks</span> the same product of local derivatives, computed from the output backwards through every layer and reused; Unit V generalises this to many neurons.</li></ol>`,
      tg: { q: 'Oru sigmoid neuron-ku chain rule-aal ∂E/∂w, ∂E/∂b derive panni x = 1, y = 1, w = b = 0-la kandupidichu η = 1-oda oru step, pudhu error; backpropagation-oda sambandham.', a: 'Plan: moonu links multiply → forward z = 0, a = 0.5, E = 0.25 → gradients −0.25 → w = b = 0.25 → a = 0.6225, E = 0.1425 → backprop = idhe chain, layers vazhiya.' } },
  ],
};

/* ---------- Animations ---------- */
const miniHost = (title) => `<div class="miniplot"><div class="lhead">${title}</div><div class="mp"></div></div>`;
const ANIMS = {
  /* NEW WORD: derivative. Secant lines through (3, 9) turn into the tangent as h shrinks */
  secant(el){
    const lines = [T(R`f(x) = x^2,\quad x = 3,\quad f(3) = 9`), T(R`\text{secant slope} = \frac{f(3+h) - f(3)}{h}`),
      T(R`h = 2:\ \frac{25 - 9}{2} = 8`), T(R`h = 1:\ \frac{16 - 9}{1} = 7`), T(R`h = 0.5:\ \frac{12.25 - 9}{0.5} = 6.5`),
      T(R`h = 0.1:\ \frac{9.61 - 9}{0.1} = 6.1`), T(R`h = 0.01:\ \frac{9.0601 - 9}{0.01} = 6.01`), T(R`\lim_{h\to 0}(6 + h) = 6 = f'(3)`)];
    const mini = (h, m) => host => MK.plot(host.querySelector('.mp'), { x: [0, 5.5], y: [-4, 30], w: 440, h: 290, xlabel: 'x', ylabel: 'f(x) = x²',
      fns: [{ f: sq, color: '#2e44b8', width: 3 }].concat(m === null ? [] : [{ f: x => 9 + m * (x - 3), color: h ? '#6d4bc2' : '#d97706', width: 2, dash: !!h }]),
      points: [{ x: 3, y: 9, label: '(3, 9)', left: true }].concat(h ? [{ x: 3 + h, y: sq(3 + h), color: '#6d4bc2', label: `(${nn(3 + h)}, ${nn(sq(3 + h))})` }] : []) });
    const pic = miniHost(L2s('Secant through (3, 9) and (3 + h, f(3 + h))', '(3, 9), (3 + h, f(3 + h)) vazhiya secant'));
    const X = lv('x', L2s('the point where we want the slope', 'slope venum point'), '3', L2s('given', 'kuduthadhu'));
    const Hh = (v, hot) => lv('h', L2s('step to the second point', 'rendaavadhu point-ku step'), v, L2s('we choose it, smaller each time', 'naama choose pannrom, ovvoru thadavaiyum chinnadhu'), hot);
    const F = (v, c) => lv('f(3 + h)', L2s('height of the second point', 'rendaavadhu point uyaram'), v, c);
    const M = (v, c, hot) => lv(L2s('slope', 'slope'), L2s('rise ÷ run of the secant', 'secant-oda yetram ÷ nagarvu'), v, c, hot);
    const fr = (h, m, on, fv, fc, mc, cap) => ({ pic, after: mini(h, m), upto: on + 1, on, vars: [X, Hh(String(h), true), F(fv, fc), M(nn(m), mc, true)], cap });
    const frames = [
      { pic, after: mini(0, null), upto: 2, on: [0, 1], vars: [X, lv('f(3)', L2s('height of the curve at x = 3', 'x = 3-la curve uyaram'), '9', '3²')], cap: ['The curve f(x) = x² and the point (3, 9). We want the slope <b>at</b> this point, but a slope needs two points. Idea: take a second point h to the right.', 'f(x) = x² curve-um (3, 9) point-um. Indha point-<b>la</b> slope venum, aana slope-ku rendu points venum. Idea: h dooram right-la innoru point edunga.'] },
      fr(2, 8, 2, '25', '5²', '(25 − 9) ÷ 2', ['h = 2: the second point is (5, 25). The secant is much steeper than the curve at x = 3: slope <b>8</b>.', 'h = 2: rendaavadhu point (5, 25). x = 3-la curve-a vida secant romba saivu: slope <b>8</b>.']),
      fr(1, 7, 3, '16', '4²', '(16 − 9) ÷ 1', ['h = 1: second point (4, 16), slope <b>7</b>. Closer.', 'h = 1: rendaavadhu point (4, 16), slope <b>7</b>. Kitta varudhu.']),
      fr(0.5, 6.5, 4, '12.25', '3.5²', '3.25 ÷ 0.5', ['h = 0.5: slope <b>6.5</b>.', 'h = 0.5: slope <b>6.5</b>.']),
      fr(0.1, 6.1, 5, '9.61', '3.1²', '0.61 ÷ 0.1', ['h = 0.1: slope <b>6.1</b>. The two points are almost on top of each other.', 'h = 0.1: slope <b>6.1</b>. Rendu points-um kittatthatta onnu mela onnu.']),
      fr(0.01, 6.01, 6, '9.0601', '3.01²', '0.0601 ÷ 0.01', ['h = 0.01: slope <b>6.01</b>. Pattern: slope = 6 + h.', 'h = 0.01: slope <b>6.01</b>. Pattern: slope = 6 + h.']),
      { pic, after: mini(0, 6), upto: 8, on: 7, vars: [X, Hh('→ 0', true), M('6', 'lim (6 + h)', true), lv("f'(3)", L2s('the derivative: slope of the tangent', 'derivative: tangent slope'), '6', '2x at x = 3', true)], cap: ['As h → 0 the secant becomes the <b>tangent</b> (orange): slope <b>6</b>. That limit is the derivative, f′(3) = 6, the same as the rule 2x.', 'h → 0 aagum bodhu secant <b>tangent</b> (orange) aagudhu: slope <b>6</b>. Andha limit dhaan derivative, f′(3) = 6, rule 2x-um adhe.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* NEW WORD: chain rule. Two machines in a row; the change is multiplied twice */
  chain(el){
    const box = (t, v, c, on) => `<div style="padding:8px 12px;border-radius:10px;border:2px solid ${c};background:${on ? c + '22' : '#fff'};text-align:center;min-width:92px"><div style="font-size:.8em;color:#667085">${t}</div><div style="font-family:var(--mono);font-weight:700">${v}</div></div>`;
    const arr = t => `<div style="text-align:center;font-size:.8em;color:#b45309">${t || ''}<div style="font-size:1.4em">→</div></div>`;
    const pic = (a, b, c, d, e, hi) => `<div class="pickrow" style="align-items:center;gap:8px;flex-wrap:wrap">${box('x', a, '#0f766e', hi === 0)}${arr(d)}${box(L2s('inner: u = 3x + 1', 'inner: u = 3x + 1'), b, '#2e44b8', hi === 1)}${arr(e)}${box(L2s('outer: y = u²', 'outer: y = u²'), c, '#6d4bc2', hi === 2)}</div>`;
    const sigpic = hi => `<div class="pickrow" style="align-items:center;gap:8px;flex-wrap:wrap">${box('z', '0', '#0f766e', hi === 0)}${arr('du/dz = −e^(−z) = −1')}${box('u = 1 + e^(−z)', '2', '#2e44b8', hi === 1)}${arr('dσ/du = −1/u² = −0.25')}${box('σ = 1/u', '0.5', '#6d4bc2', hi === 2)}</div>`;
    const lines = [T(R`y = (3x+1)^2 \ \text{ at } x = 1`), T(R`\text{inner: } u = 3x + 1 = 4`), T(R`\text{outer: } y = u^2 = 16`), T(R`\frac{du}{dx} = 3`), T(R`\frac{dy}{du} = 2u = 8`),
      T(R`\frac{dy}{dx} = \frac{dy}{du}\cdot\frac{du}{dx} = 8 \times 3 = 24`), T(R`\text{check: } \frac{(4.003)^2 - 16}{0.001} = 24.009`), T(R`\text{sigmoid at } z = 0:\ (-0.25)(-1) = 0.25 = \sigma(1 - \sigma)`)];
    const V = {
      x: lv('x', L2s('input', 'input'), '1', L2s('given', 'kuduthadhu')),
      u: lv('u', L2s('output of the inner machine', 'inner machine output'), '4', '3(1) + 1'),
      y: lv('y', L2s('output of the outer machine', 'outer machine output'), '16', '4²'),
      du: lv('du/dx', L2s('how fast u reacts to x', 'x-ku u evlo vegama react pannudhu'), '3', L2s('slope of 3x + 1', '3x + 1-oda slope')),
      dy: lv('dy/du', L2s('how fast y reacts to u', 'u-ku y evlo vegama react pannudhu'), '8', '2u = 2(4)'),
      dd: lv('dy/dx', L2s('total effect of x on y', 'x-oda mottha effect y mela'), '24', '8 × 3'),
    };
    const H_ = o => Object.assign({}, o, { hot: true });
    const frames = [
      { pic: pic('1', '?', '?', '', '', 0), on: 0, upto: 1, vars: [H_(V.x)], cap: ['y = (3x + 1)² is two machines in a row: first <b>3x + 1</b>, then <b>square</b>. Start with x = 1.', 'y = (3x + 1)² = varisaiyila rendu machines: modhalla <b>3x + 1</b>, appuram <b>square</b>. x = 1-la start.'] },
      { pic: pic('1', '4', '?', '', '', 1), on: 1, upto: 2, vars: [V.x, H_(V.u)], cap: ['The inner machine makes u = 3(1) + 1 = <b>4</b>.', 'Inner machine u = 3(1) + 1 = <b>4</b> pannum.'] },
      { pic: pic('1', '4', '16', '', '', 2), on: 2, upto: 3, vars: [V.x, V.u, H_(V.y)], cap: ['The outer machine squares it: y = 4² = <b>16</b>.', 'Outer machine adha square pannum: y = 4² = <b>16</b>.'] },
      { pic: pic('1', '4', '16', '×3', '', 1), on: 3, upto: 4, vars: [V.u, H_(V.du)], cap: ['If x grows by a tiny amount, u grows <b>3 times</b> as much: du/dx = 3 (inner derivative).', 'x konjam yerunaa, u adhoda <b>3 madangu</b> yerum: du/dx = 3 (inner derivative).'] },
      { pic: pic('1', '4', '16', '×3', '×8', 2), on: 4, upto: 5, vars: [V.u, V.du, H_(V.dy)], cap: ['If u grows a tiny amount near u = 4, y grows <b>8 times</b> as much: dy/du = 2u = 8 (outer derivative, at the inner value).', 'u = 4 kitta u konjam yerunaa, y <b>8 madangu</b> yerum: dy/du = 2u = 8 (outer derivative, inner value-la).'] },
      { pic: pic('1', '4', '16', '×3', '×8', null), on: 5, upto: 6, vars: [V.du, V.dy, H_(V.dd)], cap: ['A change in x is multiplied by 3, then by 8: dy/dx = 8 × 3 = <b>24</b>. Outer derivative × inner derivative.', 'x-la maatram 3-aal, appuram 8-aal multiply aagum: dy/dx = 8 × 3 = <b>24</b>. Outer derivative × inner derivative.'] },
      { pic: pic('1.001', '4.003', '16.024009', '', '', null), on: 6, upto: 7, vars: [lv('x', 'input', '1.001', '1 + 0.001'), lv('u', 'inner', '4.003', '3(1.001) + 1'), lv('y', 'outer', '16.024009', '4.003²'), lv('Δy / Δx', L2s('numeric slope', 'numeric slope'), '24.009', '0.024009 ÷ 0.001', true)], cap: ['Check: move x by 0.001. y moves by 0.024009, so the slope is about <b>24.009</b> ≈ 24 ✓.', 'Check: x-a 0.001 nagatthunga. y 0.024009 nagarudhu, so slope kittatthatta <b>24.009</b> ≈ 24 ✓.'] },
      { pic: sigpic(null), on: 7, upto: 8, vars: [lv('du/dz', L2s('inner derivative', 'inner derivative'), '−1', '−e⁰'), lv('dσ/du', L2s('outer derivative', 'outer derivative'), '−0.25', '−1 / 2²'), lv("σ′(0)", L2s('slope of the sigmoid at 0', '0-la sigmoid slope'), '0.25', '(−0.25)(−1) = 0.5(1 − 0.5)', true)], cap: ['The sigmoid is also a chain: z → u = 1 + e^(−z) → σ = 1/u. At z = 0: (−0.25) × (−1) = <b>0.25</b>, the same as σ(1 − σ) = 0.5 × 0.5.', 'Sigmoid-um oru chain: z → u = 1 + e^(−z) → σ = 1/u. z = 0-la: (−0.25) × (−1) = <b>0.25</b>, σ(1 − σ) = 0.5 × 0.5-um adhe.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* NEW WORD: gradient descent. Steps down the error curve; then a too-big learning rate */
  descent(el){
    const lines = [T(R`E(w) = (w-3)^2,\quad E'(w) = 2(w-3),\quad \eta = 0.1`), T(R`w_0 = 0:\ E = 9,\ E' = -6`), T(R`w_1 = 0 - 0.1(-6) = 0.6,\ E = 5.76`), T(R`w_2 = 0.6 - 0.1(-4.8) = 1.08,\ E = 3.6864`),
      T(R`w_3 = 1.08 - 0.1(-3.84) = 1.464,\ E = 2.3593`), T(R`w_{10} = 3 - 3(0.8)^{10} = 2.6779,\ E = 0.1038`), T(R`\eta = 1.1:\ 0 \to 6.6 \to -1.32 \to 8.184\ \ (\text{diverges})`)];
    const mini = (ws, col) => host => MK.plot(host.querySelector('.mp'), { x: [-3, 9.5], y: [0, 40], w: 440, h: 290, xlabel: 'w', ylabel: 'E(w)',
      fns: [{ f: E1, color: '#2e44b8', width: 3 }], vlines: [{ x: 3, color: '#0f766e', label: 'min' }],
      segs: ws.slice(1).map((w, i) => ({ x1: ws[i], y1: E1(ws[i]), x2: w, y2: E1(w), color: col || '#d97706', width: 2 })),
      points: ws.map((w, i) => ({ x: w, y: E1(w), r: i === ws.length - 1 ? 7 : 4, color: i === ws.length - 1 ? (col || '#d97706') : '#98a2b3', label: i === ws.length - 1 ? `w = ${nn(w)}` : '' })) });
    const pic = miniHost(L2s('Walking down the error curve', 'Error curve-la keezha irangradhu'));
    const W = (v, c, hot) => lv('w', L2s('the weight now', 'ippo weight'), v, c, hot);
    const G = (v, c) => lv("E′(w)", L2s('slope of the error here', 'inga error slope'), v, c);
    const Er = (v, c) => lv('E(w)', L2s('error here', 'inga error'), v, c);
    const p = gdPath(0.1, 10);
    const frames = [
      { pic, after: mini([0]), upto: 2, on: [0, 1], vars: [W('0', L2s('start', 'start'), true), Er('9', '(0 − 3)²'), G('−6', '2(0 − 3)'), lv('η', L2s('learning rate', 'learning rate'), '0.1', L2s('chosen', 'choose pannadhu'))], cap: ['Start at w = 0, error 9. The slope is −6: negative, so downhill is to the <b>right</b>.', 'w = 0-la start, error 9. Slope −6: negative, so keezha = <b>right</b> pakkam.'] },
      { pic, after: mini(p.slice(0, 2)), upto: 3, on: 2, vars: [W('0.6', '0 − 0.1 × (−6)', true), Er('5.76', '(0.6 − 3)²'), G('−4.8', '2(0.6 − 3)')], cap: ['Step 1: w ← w − η × slope = 0 + 0.6 = <b>0.6</b>. The error drops to 5.76.', 'Step 1: w ← w − η × slope = 0 + 0.6 = <b>0.6</b>. Error 5.76-ku kuraiyudhu.'] },
      { pic, after: mini(p.slice(0, 3)), upto: 4, on: 3, vars: [W('1.08', '0.6 − 0.1 × (−4.8)', true), Er('3.6864', '(1.08 − 3)²'), G('−3.84', '2(1.08 − 3)')], cap: ['Step 2: the slope is smaller now (−4.8), so the step is smaller: w = <b>1.08</b>.', 'Step 2: ippo slope chinnadhu (−4.8), so step-um chinnadhu: w = <b>1.08</b>.'] },
      { pic, after: mini(p.slice(0, 4)), upto: 5, on: 4, vars: [W('1.464', '1.08 − 0.1 × (−3.84)', true), Er('2.3593', '(1.464 − 3)²')], cap: ['Step 3: w = <b>1.464</b>. Each step covers 20 % of the remaining distance to 3.', 'Step 3: w = <b>1.464</b>. Ovvoru step-um 3-ku meedhi irukura dooratthoda 20 % pogudhu.'] },
      { pic, after: mini(p), upto: 6, on: 5, vars: [W('2.6779', '3 − 3(0.8)¹⁰', true), Er('0.1038', '(2.6779 − 3)²')], cap: ['After 10 steps w = <b>2.6779</b>, close to the minimum 3. The steps shrink by themselves because the slope shrinks.', '10 steps-ku appuram w = <b>2.6779</b>, minimum 3-ku kitta. Slope chinnadha aagradhaala steps thaanaave chinnadhaagum.'] },
      { pic, after: mini(gdPath(1.1, 3), '#c9403a'), upto: 7, on: 6, vars: [lv('η', L2s('learning rate', 'learning rate'), '1.1', L2s('too big', 'romba periyadhu'), true), W('8.184', '0 → 6.6 → −1.32 → 8.184', true), lv(L2s('factor', 'factor'), L2s('distance to 3 is multiplied by', '3-ku dooram multiply aagura alavu'), '−1.2', '1 − 2η')], cap: ['With η = 1.1 every step jumps <b>over</b> the minimum and lands farther away (×1.2): the error grows. The learning rate must be small enough.', 'η = 1.1-la ovvoru step-um minimum-a <b>thaandi</b> innum dooratthula vizhum (×1.2): error yerum. Learning rate podhumaana chinnadha irukkanum.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2s('The working', 'Working'), speed: 3200 });
  },

  /* code trace: the gradient-descent loop of PY_GD */
  codetrace(el){
    const code = PY_GD.split('\n').map(esc);
    const L = { def: 0, ret: 1, w0: 3, eta: 4, loop: 5, g: 6, upd: 7, pr: 8 };
    const mini = ws => host => MK.plot(host.querySelector('.mp'), { x: [-1, 4], y: [0, 10], w: 360, h: 230, xlabel: 'w', ylabel: 'E(w)',
      fns: [{ f: E1, color: '#2e44b8', width: 3 }], segs: ws.slice(1).map((w, i) => ({ x1: ws[i], y1: E1(ws[i]), x2: w, y2: E1(w), color: '#d97706', width: 2 })),
      points: ws.map((w, i) => ({ x: w, y: E1(w), r: i === ws.length - 1 ? 7 : 4, color: i === ws.length - 1 ? '#d97706' : '#98a2b3' })) });
    const pic = out => `<div class="pickrow" style="align-items:flex-start">${miniHost('E(w) = (w − 3)²')}<div><div class="lhead">Output</div><div class="out">${out ? esc(out) : '&nbsp;'}</div></div></div>`;
    const W = (v, c, hot) => lv('w', L2s('the weight', 'weight'), v, c, hot), E_ = lv('eta', L2s('learning rate', 'learning rate'), '0.1', L2s('set once', 'oru thadava set'));
    const S = (v, hot) => lv('step', L2s('loop counter (0, 1, 2)', 'loop counter (0, 1, 2)'), v, 'range(3)', hot);
    const G = (v, c, hot) => lv('g', L2s('slope dE(w) at the current w', 'ippo irukura w-la slope dE(w)'), v, c, hot);
    const o1 = '1 0.6', o2 = '1 0.6\n2 1.08', o3 = '1 0.6\n2 1.08\n3 1.464';
    const f = (on, ws, out, vars, cap) => ({ on, pic: pic(out), after: mini(ws), vars, cap });
    const frames = [
      f(L.def, [], '', [], ['<code>def dE(w)</code> only <b>defines</b> the slope function E′(w) = 2(w − 3). Nothing runs yet.', '<code>def dE(w)</code> slope function E′(w) = 2(w − 3)-a <b>define</b> mattum pannudhu. Innum edhuvum run aagala.']),
      f(L.w0, [0], '', [W('0.0', L2s('starting guess', 'start guess'), true)], ['Start with the guess <code>w = 0.0</code> (error 9).', '<code>w = 0.0</code> guess-la start (error 9).']),
      f(L.eta, [0], '', [W('0.0', ''), Object.assign({}, E_, { hot: true })], ['The learning rate <code>eta = 0.1</code>: the step size.', 'Learning rate <code>eta = 0.1</code>: step size.']),
      f(L.loop, [0], '', [W('0.0', ''), E_, S('0', true)], ['The loop runs 3 times; first <code>step = 0</code>.', 'Loop 3 thadava odum; modhalla <code>step = 0</code>.']),
      f(L.g, [0], '', [W('0.0', ''), S('0'), G('-6.0', '2 × (0 − 3)', true)], ['<code>g = dE(w)</code> calls the function: 2 × (0 − 3) = <b>−6</b>.', '<code>g = dE(w)</code> function-a call pannudhu: 2 × (0 − 3) = <b>−6</b>.']),
      f(L.upd, [0, 0.6], '', [W('0.6', '0 − 0.1 × (−6)', true), S('0'), G('-6.0', '')], ['<code>w = w - eta * g</code> = 0 − 0.1 × (−6) = <b>0.6</b>. Minus a negative = move right, downhill.', '<code>w = w - eta * g</code> = 0 − 0.1 × (−6) = <b>0.6</b>. Negative-a kazhicha = right-ku, keezha.']),
      f(L.pr, [0, 0.6], o1, [W('0.6', ''), S('0')], ['Print <code>step + 1</code> and the rounded w: <b>1 0.6</b>.', '<code>step + 1</code>, round panna w print: <b>1 0.6</b>.']),
      f(L.loop, [0, 0.6], o1, [W('0.6', ''), S('1', true)], ['Back to the loop: <code>step = 1</code>.', 'Thirumba loop: <code>step = 1</code>.']),
      f(L.g, [0, 0.6], o1, [W('0.6', ''), S('1'), G('-4.8', '2 × (0.6 − 3)', true)], ['New slope at w = 0.6: 2 × (−2.4) = <b>−4.8</b> (smaller: we are closer).', 'w = 0.6-la pudhu slope: 2 × (−2.4) = <b>−4.8</b> (chinnadhu: kitta vandhuttom).']),
      f(L.upd, [0, 0.6, 1.08], o1, [W('1.08', '0.6 − 0.1 × (−4.8)', true), G('-4.8', '')], ['w = 0.6 + 0.48 = <b>1.08</b>.', 'w = 0.6 + 0.48 = <b>1.08</b>.']),
      f(L.pr, [0, 0.6, 1.08], o2, [W('1.08', ''), S('1')], ['Prints <b>2 1.08</b>.', '<b>2 1.08</b> print aagudhu.']),
      f(L.loop, [0, 0.6, 1.08], o2, [W('1.08', ''), S('2', true)], ['Last pass: <code>step = 2</code>.', 'Kadaisi suthu: <code>step = 2</code>.']),
      f(L.g, [0, 0.6, 1.08], o2, [W('1.08', ''), S('2'), G('-3.84', '2 × (1.08 − 3)', true)], ['Slope at 1.08: 2 × (−1.92) = <b>−3.84</b>.', '1.08-la slope: 2 × (−1.92) = <b>−3.84</b>.']),
      f(L.upd, [0, 0.6, 1.08, 1.464], o2, [W('1.464', '1.08 − 0.1 × (−3.84)', true), G('-3.84', '')], ['w = 1.08 + 0.384 = <b>1.464</b>.', 'w = 1.08 + 0.384 = <b>1.464</b>.']),
      f(L.pr, [0, 0.6, 1.08, 1.464], o3, [W('1.464', ''), lv('E(w)', L2s('error now', 'ippo error'), '2.3593', '(1.464 − 3)²')], ['Prints <b>3 1.464</b>. The loop ends: three steps took the error from 9 to 2.36, the same numbers as the hand working.', '<b>3 1.464</b> print aagudhu. Loop mudiyudhu: moonu steps error-a 9-la irundhu 2.36-ku konduvandhuchu, kaila panna adhe numbers.']),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2600 });
  },
};

/* ---------- Formula sheet ---------- */
const FORMULAS = [
  ['Slope of a line', R`m = \frac{y_2 - y_1}{x_2 - x_1}`, 'Rise divided by run; the same everywhere on a straight line.'],
  ['Derivative (definition)', R`f'(x) = \lim_{h \to 0}\frac{f(x+h) - f(x)}{h}`, 'Slope of the tangent: the limit of secant slopes.'],
  ['Basic rules', R`(c)' = 0,\ (x^n)' = nx^{n-1},\ (cf + g)' = cf' + g',\ (e^x)' = e^x,\ (\ln x)' = \tfrac1x`, 'Constant, power, constant multiple and sum, exponential, natural log.'],
  ['Minimum / maximum', R`f'(x^*) = 0;\quad f''(x^*) > 0 \Rightarrow \min,\ f''(x^*) < 0 \Rightarrow \max`, 'At the best point the tangent is flat; the second derivative tells which kind.'],
  ['Chain rule', R`\frac{dy}{dx} = \frac{dy}{du}\cdot\frac{du}{dx}`, 'Outer derivative times inner derivative.'],
  ['Sigmoid slope', R`\sigma(z) = \frac{1}{1+e^{-z}},\quad \sigma'(z) = \sigma(z)(1-\sigma(z))`, 'Largest (0.25) at z = 0; almost 0 for large |z|.'],
  ['Partials of the squared error', R`E = (wx+b-y)^2:\ \frac{\partial E}{\partial w} = 2(wx+b-y)x,\ \frac{\partial E}{\partial b} = 2(wx+b-y)`, 'Hold the other variable fixed; the extra x comes from the chain rule.'],
  ['Gradient descent', R`w \leftarrow w - \eta\,\frac{\partial E}{\partial w},\quad \nabla E = \Big(\frac{\partial E}{\partial w}, \frac{\partial E}{\partial b}\Big)`, 'Step against the gradient; the learning rate η sets the step size.'],
];
const PH_TG = {
  'Rise divided by run; the same everywhere on a straight line.': `Yetram ÷ nagarvu; straight line-la ella idathulayum same.`,
  'Slope of the tangent: the limit of secant slopes.': `Tangent slope: secant slopes-oda limit.`,
  'Constant, power, constant multiple and sum, exponential, natural log.': `Constant, power, constant multiple, sum, exponential, natural log.`,
  'At the best point the tangent is flat; the second derivative tells which kind.': `Best point-la tangent flat; endha vagai nu second derivative sollum.`,
  'Outer derivative times inner derivative.': `Outer derivative × inner derivative.`,
  'Largest (0.25) at z = 0; almost 0 for large |z|.': `z = 0-la romba adhigam (0.25); periya |z|-ku kittatthatta 0.`,
  'Hold the other variable fixed; the extra x comes from the chain rule.': `Matha variable-a fix pannunga; extra x chain rule-la irundhu varudhu.`,
  'Step against the gradient; the learning rate η sets the step size.': `Gradient-ku ethira step; learning rate η step size-a mudivu pannum.`,
};

LESSONS.push({
 num: 5, co: '—', k: 'K2', title: 'Derivatives, chain rule and partial derivatives',
 sub: 'Find slopes by hand (rules, chain rule, partial derivatives), use them for gradient-descent steps, and compute them in Python',
 formulas: FORMULAS,
 slides: SLIDES, mathlab: MATHLAB, examples: EXAMPLES,
 predict: PREDICT, numeric: NUMERIC, fill: FILL, tryit: TRYIT,
 bridge: BRIDGE, alerts: ALERTS, exam: EXAM,
 anims: ANIMS,
});
if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
})();
