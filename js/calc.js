/* ═════════ 🧮 Scientific calculator: one side panel for every page of the lab (topics, unit projects, own-CSV page) ═════════
   The round 🧮 button (bottom right) opens it. It docks on the right (⇆ moves it to the left side). On a wide screen the
   page moves over to make room, so the question stays in view while the student calculates; on a phone it is a sheet
   at the bottom. Nothing here is marked or saved to the progress: it is only a tool.
   The expression is read by a small parser (no eval): + − × ÷ ^ ( ) , ! %, implicit × (2π, 3(4+1), 2sin(30)), Ans, π, e,
   sin cos tan in DEG or RAD and their inverses, sinh cosh tanh, ln, log (base 10, or log(x, b)), log₂, √, cbrt, exp, abs,
   n!, nCr, nPr, round floor ceil min max, and four for this course: σ (sigmoid), relu, H (entropy in bits) and gini.
   H and gini take counts or probabilities: H(9, 5) = entropy of 9 yes and 5 no; H(0.25) = entropy of p = 0.25 and 0.75.
   Missing ")" at the end are closed for you. Angle mode, side, Ans and the last 20 sums stay in localStorage. */
const CALC = (() => {
  const KEY = 'ml-lab-calc', DEF = { deg: true, side: 'r', hist: [], ans: 0 };
  const st = (() => { try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { return Object.assign({}, DEF); } })();
  if (!Array.isArray(st.hist)) st.hist = [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
  const T = (en, tg) => typeof L2 === 'function' ? L2(en, tg) : en;

  /* ───── the maths ───── */
  const rad = x => st.deg ? x * Math.PI / 180 : x, unrad = x => st.deg ? x * 180 / Math.PI : x;
  const tidy = v => Math.abs(v) < 1e-12 ? 0 : v;                         // sin 180° = 1.2e-16 → 0
  const fact = n => { if (n < 0 || n !== Math.floor(n) || n > 170) return NaN; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  const whole = (...a) => a.every(x => x >= 0 && x === Math.floor(x));
  const nCr = (n, r) => { if (!whole(n, r) || r > n) return NaN; r = Math.min(r, n - r); let v = 1; for (let i = 1; i <= r; i++) v = v * (n - r + i) / i; return Math.round(v); };
  const nPr = (n, r) => { if (!whole(n, r) || r > n) return NaN; let v = 1; for (let i = n - r + 1; i <= n; i++) v *= i; return v; };
  /* counts or probabilities → probabilities; one number p in [0, 1] means the pair p, 1 − p */
  const probs = a => { if (a.length === 1) a = a[0] >= 0 && a[0] <= 1 ? [a[0], 1 - a[0]] : [NaN]; const s = a.reduce((x, y) => x + y, 0); return a.some(v => !(v >= 0)) || !(s > 0) ? null : a.map(v => v / s); };
  const FN = {   // name: [fewest numbers, most numbers, function]
    sin: [1, 1, x => tidy(Math.sin(rad(x)))], cos: [1, 1, x => tidy(Math.cos(rad(x)))],
    tan: [1, 1, x => { const v = Math.tan(rad(x)); return Math.abs(v) > 1e12 ? NaN : tidy(v); }],
    asin: [1, 1, x => unrad(Math.asin(x))], acos: [1, 1, x => unrad(Math.acos(x))], atan: [1, 1, x => unrad(Math.atan(x))],
    sinh: [1, 1, Math.sinh], cosh: [1, 1, Math.cosh], tanh: [1, 1, Math.tanh],
    ln: [1, 1, Math.log], log: [1, 2, (x, b) => b === undefined ? Math.log10(x) : Math.log(x) / Math.log(b)], log2: [1, 1, Math.log2], log10: [1, 1, Math.log10],
    sqrt: [1, 1, Math.sqrt], cbrt: [1, 1, Math.cbrt], exp: [1, 1, Math.exp], abs: [1, 1, Math.abs],
    round: [1, 2, (x, d = 0) => { const k = 10 ** d; return Math.round(x * k) / k; }], floor: [1, 1, Math.floor], ceil: [1, 1, Math.ceil],
    min: [1, 99, Math.min], max: [1, 99, Math.max], fact: [1, 1, fact], ncr: [2, 2, nCr], npr: [2, 2, nPr],
    sig: [1, 1, x => 1 / (1 + Math.exp(-x))], sigmoid: [1, 1, x => 1 / (1 + Math.exp(-x))], relu: [1, 1, x => Math.max(0, x)],
    h: [1, 99, (...a) => { const p = probs(a); return p ? tidy(-p.reduce((s, q) => s + (q > 0 ? q * Math.log2(q) : 0), 0)) : NaN; }],
    gini: [1, 99, (...a) => { const p = probs(a); return p ? tidy(1 - p.reduce((s, q) => s + q * q, 0)) : NaN; }],
  };
  const CONST = { pi: () => Math.PI, e: () => Math.E, ans: () => st.ans };
  const NAMES = Object.keys(FN).concat(Object.keys(CONST)).sort((a, b) => b.length - a.length);   // longest first: sinh before sin, exp before e
  const SHOW = { ncr: 'nCr', npr: 'nPr', h: 'H', sig: 'σ', log2: 'log₂', sqrt: '√' };

  function lex(src){
    const s = src.replace(/sin⁻¹/g, 'asin').replace(/cos⁻¹/g, 'acos').replace(/tan⁻¹/g, 'atan').replace(/⁻¹/g, '^(-1)')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-')
      .replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/σ/g, 'sig').replace(/₁₀/g, '10').replace(/₂/g, '2');
    const out = []; let i = 0;
    while (i < s.length){
      const c = s[i], rest = s.slice(i);
      if (/\s/.test(c)){ i++; continue; }
      const m = /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i.exec(rest);
      if (m){ out.push({ t: 'n', v: parseFloat(m[0]) }); i += m[0].length; continue; }
      if (/[a-z]/i.test(c)){
        const low = rest.toLowerCase(), nm = NAMES.find(n => low.startsWith(n));
        if (!nm) throw new Error(`I do not know "${/^[a-z0-9]+/i.exec(rest)[0]}"`);
        out.push({ t: 'id', v: nm }); i += nm.length; continue;
      }
      if ('+-*/^(),!%'.includes(c)){ out.push({ t: c }); i++; continue; }
      throw new Error(`"${c}" cannot be used here`);
    }
    return out;
  }
  function parse(tk){
    let k = 0;
    const peek = () => tk[k], eat = t => { if (tk[k] && tk[k].t === t){ k++; return true; } return false; };
    const close = () => { if (!eat(')') && tk[k]) throw new Error('A bracket ")" is missing'); };   // a missing ")" at the very end is fine
    const starts = x => x && (x.t === 'n' || x.t === 'id' || x.t === '(');
    const expr = () => { let v = term(); for (;;){ if (eat('+')) v += term(); else if (eat('-')) v -= term(); else return v; } };
    const term = () => { let v = unary(); for (;;){ if (eat('*')) v *= unary(); else if (eat('/')) v /= unary(); else if (starts(peek())) v *= power(); else return v; } };   // 2π, 3(4+1)
    const unary = () => eat('-') ? -unary() : eat('+') ? unary() : power();
    const power = () => { const b = post(); return eat('^') ? Math.pow(b, unary()) : b; };       // right to left: 2^3^2 = 2^9
    const post = () => { let v = prim(); for (;;){ if (eat('!')) v = fact(v); else if (eat('%')) v /= 100; else return v; } };
    const prim = () => {
      const x = peek(); if (!x) throw new Error('The sum is not complete');
      if (x.t === 'n'){ k++; return x.v; }
      if (eat('(')){ const v = expr(); close(); return v; }
      if (x.t === 'id'){
        k++;
        if (CONST[x.v]) return CONST[x.v]();
        const [lo, hi, f] = FN[x.v], name = SHOW[x.v] || x.v;
        let args;
        if (eat('(')){ args = [expr()]; while (eat(',')) args.push(expr()); close(); }
        else args = [eat('-') ? -post() : post()];                                                   // sin 30, √2 without brackets
        if (args.length < lo || args.length > hi) throw new Error(lo === hi ? `${name} needs ${lo} number${lo > 1 ? 's' : ''}, like ${name}(${lo > 1 ? '5, 2' : '…'})` : `${name} takes ${lo} to ${hi} numbers`);
        return f(...args);
      }
      throw new Error(x.t === ')' ? 'There is a ")" with no "(" before it' : x.t === ',' ? 'A "," goes only inside a function, like nCr(5, 2)' : `"${x.t}" needs a number before it`);
    };
    const v = expr();
    if (k < tk.length) throw new Error(tk[k].t === ')' ? 'There is a ")" with no "(" before it' : tk[k].t === ',' ? 'A "," goes only inside a function, like nCr(5, 2)' : 'Something is missing between the numbers');
    return v;
  }
  function calc(src){
    if (!src.trim()) return {};
    try {
      const v = parse(lex(src));
      if (Number.isNaN(v)) return { err: T('Math error: no real answer (√ or log of a negative, log of 0, …)', 'Math error: real answer illa (negative-ku √ or log, 0-ku log, …)') };
      if (!Number.isFinite(v)) return { err: T('Math error: too big, or ÷ 0', 'Math error: romba periya number, illa ÷ 0') };
      return { v };
    } catch (e) { return { err: esc2(e.message) }; }
  }
  const esc2 = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const fmt = v => {
    if (Object.is(v, -0)) v = 0;
    const a = Math.abs(v);
    if (a !== 0 && (a >= 1e15 || a < 1e-9)) return v.toExponential(9).replace(/\.?0+e/, 'e').replace('e+', 'e');
    return String(parseFloat(v.toPrecision(12)));                                                    // 0.1 + 0.2 → 0.3
  };

  /* ───── the panel ───── */
  const KEYS = [   // [label, what it types (or #action), style, tooltip]
    ['DEG', '#deg', 'md'], ['(', '('], [')', ')'], ['⌫', '#del', 'op', 'Delete'], ['AC', '#ac', 'ac', 'Clear all'],
    ['sin', 'sin(', 'fn'], ['cos', 'cos(', 'fn'], ['tan', 'tan(', 'fn'], ['ln', 'ln(', 'fn', 'Natural log (base e)'], ['log₂', 'log₂(', 'fn', 'Log base 2 (entropy uses it)'],
    ['sin⁻¹', 'sin⁻¹(', 'fn'], ['cos⁻¹', 'cos⁻¹(', 'fn'], ['tan⁻¹', 'tan⁻¹(', 'fn'], ['log', 'log(', 'fn', 'Log base 10 · log(x, b) = log base b'], ['eˣ', 'e^(', 'fn'],
    ['x²', '²', 'fn'], ['√', '√(', 'fn'], ['xʸ', '^', 'fn', 'Power: 2^10'], ['x⁻¹', '⁻¹', 'fn', '1 ÷ x'], ['n!', '!', 'fn', 'Factorial: 5! = 120'],
    ['nCr', 'nCr(', 'fn', 'Combinations: nCr(5, 2) = 10'], ['nPr', 'nPr(', 'fn', 'Permutations: nPr(5, 2) = 20'], ['|x|', 'abs(', 'fn', 'Absolute value'], ['π', 'π', 'fn'], ['e', 'e', 'fn', 'e = 2.71828…'],
    ['σ', 'σ(', 'ml', 'Sigmoid: σ(x) = 1 / (1 + e^−x)'], ['tanh', 'tanh(', 'ml'], ['ReLU', 'relu(', 'ml', 'ReLU(x) = max(0, x)'], ['H', 'H(', 'ml', 'Entropy in bits: H(9, 5) for 9 yes and 5 no · H(0.25) for p = 0.25'], ['Gini', 'gini(', 'ml', 'Gini index: gini(9, 5)'],
    ['7', '7', 'nm'], ['8', '8', 'nm'], ['9', '9', 'nm'], ['÷', '÷', 'op'], ['Ans', 'Ans', 'fn', 'The last answer'],
    ['4', '4', 'nm'], ['5', '5', 'nm'], ['6', '6', 'nm'], ['×', '×', 'op'], [',', ',', 'op', 'Between the numbers of nCr( , ), log( , ), H( , ), max( , )'],
    ['1', '1', 'nm'], ['2', '2', 'nm'], ['3', '3', 'nm'], ['−', '−', 'op'], ['=', '#eq', 'eq', 'Answer (Enter)'],
    ['0', '0', 'nm zero'], ['.', '.', 'nm'], ['+', '+', 'op'],
  ];
  let box, inp, prevEl, outEl, histEl, fresh = false, sel0 = null;
  const coarse = () => window.matchMedia && matchMedia('(pointer: coarse)').matches;
  const keepSel = () => { sel0 = [inp.selectionStart, inp.selectionEnd]; };
  const selNow = () => { const n = inp.value.length; if (document.activeElement === inp) return [inp.selectionStart, inp.selectionEnd]; return sel0 ? [Math.min(sel0[0], n), Math.min(sel0[1], n)] : [n, n]; };
  const caret = p => { inp.focus({ preventScroll: true }); inp.setSelectionRange(p, p); sel0 = [p, p]; };
  function build(){
    document.body.insertAdjacentHTML('beforeend', `<button class="calcfab" id="calcFab" type="button" title="Scientific calculator" aria-label="Open the scientific calculator">🧮</button>
      <aside class="calc" id="calc" role="dialog" aria-label="Scientific calculator">
        <div class="calc-h"><b>🧮 ${T('Calculator', 'Calculator')}</b><span class="calc-sp"></span><button type="button" data-c="side" title="Move to the other side">⇆</button><button type="button" data-c="close" title="Close (Esc)" aria-label="Close">×</button></div>
        <div class="calc-d"><div class="calc-top"><span class="calc-prev" id="calcPrev"></span><span class="calc-mode" id="calcMode"></span></div>
          <input class="calc-in" id="calcIn" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Expression" placeholder="0">
          <div class="calc-row"><div class="calc-out" id="calcOut"></div><button type="button" class="calc-copy" data-c="copy" title="Copy the answer">⧉ ${T('Copy', 'Copy')}</button></div></div>
        <div class="calc-k">${KEYS.map(([l, v, c, t]) => `<button type="button" class="${c || 'op'}" data-k="${v}"${t ? ` title="${t}"` : ''}>${l}</button>`).join('')}</div>
        <p class="calc-tip">${T('<b>Tip</b>: type with the keyboard too. <code>H(9, 5)</code> = entropy of 9 yes / 5 no · <code>log(8, 2)</code> = log₂ 8 · select a number and press <b>sin</b> to get <code>sin(…)</code>.', '<b>Tip</b>: keyboard-la-um type pannalaam. <code>H(9, 5)</code> = 9 yes / 5 no-oda entropy · <code>log(8, 2)</code> = log₂ 8 · oru number-a select panni <b>sin</b> press panna <code>sin(…)</code> varum.')}</p>
        <div class="calc-hh"><b>${T('History', 'History')}</b><button type="button" class="linkbtn" data-c="clearh">${T('Clear', 'Clear')}</button></div><ol class="calc-hist" id="calcHist"></ol>
      </aside>`);
    box = document.getElementById('calc'); inp = document.getElementById('calcIn');
    prevEl = document.getElementById('calcPrev'); outEl = document.getElementById('calcOut'); histEl = document.getElementById('calcHist');
    if (coarse()) inp.setAttribute('inputmode', 'none');                                             // phones: use the keys, not the phone keyboard
    document.getElementById('calcFab').onclick = open;
    box.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });     // keep the caret in the input
    ['keyup', 'mouseup', 'select', 'input', 'focus'].forEach(ev => inp.addEventListener(ev, keepSel));   // and remember it, for taps that move the focus
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k !== undefined) return key(b.dataset.k);
      const c = b.dataset.c;
      if (c === 'close') close();
      else if (c === 'side'){ st.side = st.side === 'r' ? 'l' : 'r'; save(); place(); }
      else if (c === 'copy') copy(b);
      else if (c === 'clearh'){ st.hist = []; save(); drawHist(); }
      else if (b.dataset.h !== undefined) put(st.hist[+b.dataset.h].v);
    });
    box.addEventListener('keydown', e => {
      e.stopPropagation();                                                                          // the page's own keys (Esc closes other panels) stay out
      if (e.key === 'Escape'){ e.preventDefault(); close(); return; }
      if (e.target !== inp) return;
      if (e.key === 'Enter'){ e.preventDefault(); equals(); return; }
      if (fresh && e.key.length === 1 && !e.ctrlKey && !e.metaKey){ fresh = false; if (/[0-9.a-z(πσ√]/i.test(e.key)) inp.value = ''; }
      else if (fresh && (e.key === 'Backspace' || e.key === 'Delete')) fresh = false;
    });
    inp.addEventListener('input', () => {
      const p = inp.selectionStart, v = inp.value.replace(/\*/g, '×').replace(/\//g, '÷');            // same length, so the caret stays put
      if (v !== inp.value){ inp.value = v; inp.setSelectionRange(p, p); }
      fresh = false; live();
    });
    place(); drawHist(); mode();
  }
  function place(){
    box.classList.toggle('l', st.side === 'l');
    document.body.classList.toggle('calc-l', st.side === 'l');
    refreshEditors();
  }
  const refreshEditors = () => setTimeout(() => document.querySelectorAll('.CodeMirror').forEach(c => c.CodeMirror && c.CodeMirror.refresh()), 260);
  const mode = () => { const b = box.querySelector('[data-k="#deg"]'); b.textContent = st.deg ? 'DEG' : 'RAD'; b.title = st.deg ? 'Angles in degrees. Click for radians.' : 'Angles in radians. Click for degrees.'; document.getElementById('calcMode').textContent = st.deg ? 'DEG' : 'RAD'; };
  function live(){
    const r = calc(inp.value);
    outEl.classList.remove('err');
    outEl.innerHTML = r.v !== undefined && !fresh && fmt(r.v) !== inp.value.trim() ? '= ' + fmt(r.v) : '';
  }
  function put(text){
    let [a, b] = selNow();
    if (fresh){
      fresh = false;
      if (/^[0-9.(a-zA-Zπ√σ]/.test(text)){ inp.value = ''; a = b = 0; } else a = b = inp.value.length;   // a number starts a new sum; an operator goes on from the answer
    }
    const sel = inp.value.slice(a, b), ins = sel && text.endsWith('(') ? text + sel + ')' : text;     // select 30, press sin → sin(30)
    inp.value = inp.value.slice(0, a) + ins + inp.value.slice(b);
    caret(a + ins.length);
    live();
  }
  function key(k){
    if (k === '#eq') return equals();
    if (k === '#deg'){ st.deg = !st.deg; save(); mode(); live(); return; }
    if (k === '#ac'){ inp.value = ''; prevEl.textContent = ''; fresh = false; caret(0); live(); return; }
    if (k === '#del'){
      fresh = false;
      const [a, b] = selNow();
      let from = a;
      if (a === b){ const m = /(?:sin⁻¹|cos⁻¹|tan⁻¹|[a-zA-Z₂σ√]+)\($|Ans$|⁻¹$/.exec(inp.value.slice(0, a)); from = m ? a - m[0].length : Math.max(0, a - 1); }   // sin( goes in one press
      inp.value = inp.value.slice(0, from) + inp.value.slice(b);
      caret(from); live(); return;
    }
    put(k);
  }
  function equals(){
    const s = inp.value.trim(), r = calc(s);
    if (r.v === undefined){ if (r.err){ outEl.classList.add('err'); outEl.innerHTML = '⚠ ' + r.err; } return; }
    const v = fmt(r.v);
    st.ans = r.v;
    if (s !== v){ st.hist.unshift({ x: s, v }); st.hist = st.hist.slice(0, 20); prevEl.textContent = s + ' ='; }
    save(); drawHist();
    inp.value = v; fresh = true; outEl.innerHTML = '';
    caret(v.length);
  }
  function drawHist(){
    histEl.innerHTML = st.hist.length ? st.hist.map((h, i) => `<li><button type="button" data-h="${i}" title="Use this answer"><span>${esc2(h.x)}</span><b>= ${esc2(h.v)}</b></button></li>`).join('')
      : `<li class="calc-none">${T('Your sums show here. Click one to use its answer again.', 'Unga kanakku inga varum. Click panna adhoda answer thirumba use aagum.')}</li>`;
  }
  async function copy(btn){
    const r = calc(inp.value), text = r.v !== undefined ? fmt(r.v) : '';
    if (!text) return;
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { ok = document.execCommand('copy'); } catch {} t.remove(); }
    const was = btn.innerHTML; btn.innerHTML = ok ? '✓ ' + T('Copied', 'Copy aachu') : '✗'; setTimeout(() => { btn.innerHTML = was; }, 1200);
  }
  function open(){
    document.body.classList.add('calc-open'); place();
    if (!coarse()) setTimeout(() => caret(inp.value.length), 60);
  }
  function close(){ document.body.classList.remove('calc-open'); refreshEditors(); document.getElementById('calcFab').focus({ preventScroll: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  return { open, close, calc: s => { const r = calc(s); return r.v !== undefined ? fmt(r.v) : r.err ? 'ERR ' + r.err.replace(/<[^>]+>/g, '') : ''; } };
})();
