/* ═════════ helpers ═════════ */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tex = (t, d = true) => { try { return katex.renderToString(t, { displayMode: d, throwOnError: false }); } catch (e) { return esc(t); } };
const R = String.raw;
const boxes = (name, items, hi = -1, done = -1) => `<div class="arr"><span class="nm">${name}</span>${items.map((v, i) => `<div class="cell${i === hi ? ' hi' : ''}${i < done ? ' done' : ''}"><span class="v">${v}</span><span class="i">[${i}]</span></div>`).join('')}</div>`;
const LESSONS = [];

/* ═════════ English / Thanglish ═════════
   Any text can carry both: L2(english, thanglish) → two spans; the body class "lang-tg" shows one of them.
   Every .langbtn on the page switches the language (saved in this browser). */
const L2 = (en, tg) => tg ? `<span class="en">${en}</span><span class="tg">${tg}</span>` : en;
/* the same for whole blocks (tables, lists): two divs */
const L2b = (en, tg) => tg ? `<div class="en">${en}</div><div class="tg">${tg}</div>` : en;
const isTg = () => document.body.classList.contains('lang-tg');
/* short phrases (symbol meanings, word meanings…) translated once per lesson: TG_PH[english] = thanglish */
const TG_PH = {};
const tgPh = en => typeof en === 'string' ? TG_PH[en.trim()] : undefined;
const LANGBTN = '<button class="langbtn" type="button" title="Switch the explanations between English and Thanglish"><span class="en">🗣 Thanglish</span><span class="tg">🗣 English</span></button>';
function setLang(tg){
  document.body.classList.toggle('lang-tg', tg);
  try { localStorage.setItem('ml-lab-lang', tg ? 'tg' : 'en'); } catch {}
  const p = document.getElementById('mhPanel');
  if (tg && p && p._ctl && document.body.classList.contains('mh-open')) p._ctl.restart();
}
try { if (localStorage.getItem('ml-lab-lang') === 'tg') document.body.classList.add('lang-tg'); } catch {}
document.addEventListener('click', e => { if (e.target.closest('.langbtn')) setLang(!isTg()); });


/* ═════════ Python syntax colouring ═════════ */
(() => {
  const KW = new Set('def return if elif else for while in not and or is import from as class break continue pass lambda with try except finally raise global yield del assert'.split(' '));
  const CONST = new Set('True False None'.split(' '));
  const FN = new Set('print input len range int float str list dict set tuple sum min max abs round sorted enumerate zip map filter type isinstance open'.split(' '));
  CodeMirror.defineMode('py-lite', () => ({
    startState: () => ({ q: null }),
    token(s, st){
      if (st.q){ if (s.skipTo(st.q)){ s.match(st.q); st.q = null; } else s.skipToEnd(); return 'string'; }
      if (s.match('#')){ s.skipToEnd(); return 'comment'; }
      const tq = s.match(/^[fFrRbB]?('''|""")/);
      if (tq){ const q = tq[1]; if (s.skipTo(q)){ s.match(q); } else { s.skipToEnd(); st.q = q; } return 'string'; }
      if (s.match(/^[fFrRbB]?"(?:[^"\\]|\\.)*"?/) || s.match(/^[fFrRbB]?'(?:[^'\\]|\\.)*'?/)) return 'string';
      if (s.match(/^\d+(\.\d+)?(e[+-]?\d+)?/i)) return 'number';
      if (s.match(/^@\w+/)) return 'meta';
      if (s.match(/^[A-Za-z_]\w*/)){ const w = s.current(); return KW.has(w) ? 'keyword' : CONST.has(w) ? 'number' : FN.has(w) ? 'builtin' : null; }
      s.next(); return null;
    } }));
})();

/* ═════════ running and tracing Python ═════════
   The Python engine (py-worker.js) loads Pyodide from the CDN in a Web Worker.
   PY.run(code, input, {tests, trace}) → Promise of { out, view, err, steps, tests, images }. */
const PY = (() => {
  let worker = null, seq = 0, pending = {}, status = 'idle';
  const pill = () => {
    let el = document.getElementById('pystat');
    if (!el){ document.body.insertAdjacentHTML('beforeend', '<div id="pystat" class="pystat"></div>'); el = document.getElementById('pystat'); }
    return el;
  };
  const say = (cls, msg) => { const el = pill(); el.className = 'pystat ' + cls; el.innerHTML = msg; };
  const start = () => {
    worker = new Worker('py-worker.js');
    say('load', '🐍 Loading Python from the internet… (first time: about 10–20 s)');
    worker.onmessage = ev => {
      const d = ev.data;
      if (d.status === 'ready'){ status = 'ready'; say('ok', '🐍 Python ready'); setTimeout(() => { if (status === 'ready') pill().classList.add('fade'); }, 2500); }
      if (d.status === 'failed'){ status = 'failed'; say('bad', '⚠ Python could not load. Check the internet connection, then reload the page.'); Object.values(pending).forEach(p => p.resolve({ out: '', view: '', err: 'Python could not load (no internet?). Reload the page to try again.', steps: null, tests: [], images: [] })); pending = {}; }
      const p = d.id != null && pending[d.id];
      if (!p) return;
      if (d.status === 'packages'){ say('load', '📦 ' + esc(d.msg.replace(/^Loading /, 'Loading library: ').slice(0, 90))); p.onStatus && p.onStatus('Loading libraries…'); }
      if (d.status === 'running'){ if (status === 'ready') pill().classList.add('fade'); p.onStatus && p.onStatus('Running…'); clearTimeout(p.timer); p.timer = setTimeout(() => kill(d.id), p.limit); }
      if (d.done){ clearTimeout(p.timer); delete pending[d.id]; p.resolve(d.res); }
    };
  };
  // a program that runs too long (endless loop) is stopped by restarting the worker
  const kill = id => {
    const p = pending[id]; if (!p) return;
    delete pending[id]; worker.terminate();
    Object.values(pending).forEach(q => q.resolve({ out: '', view: '', err: 'Stopped: Python was restarted.', steps: null, tests: [], images: [] })); pending = {};
    p.resolve({ out: '', view: '', err: `Stopped after ${p.limit / 1000} seconds: the program did not finish (is there an endless loop?).`, steps: null, tests: [], images: [] });
    status = 'idle'; start();
  };
  return {
    start,
    run(code, input, opt = {}){
      if (!worker) start();
      return new Promise(resolve => {
        const id = ++seq;
        pending[id] = { resolve, onStatus: opt.onStatus, limit: opt.limit || (/\b(sympy|sklearn|scipy)\b/.test(code) ? 45000 : 12000), timer: null };
        worker.postMessage({ id, code, input: input || '', tests: opt.tests || [], trace: !!opt.trace, files: opt.files || null });   // files: { 'data.csv': text }
      });
    },
  };
})();
const fmtOut = v => esc(v).replace(/\u0001/g, '<span class="typed">').replace(/\u0002/g, '</span>');
/* output + plots + error, as HTML */
const fmtRes = r => {
  let h = fmtOut(r.view || '');
  if (r.err) h += `<span class="err">${esc(r.err)}</span>`;
  if (r.images && r.images.length) h += r.images.map(b => `<img class="plot" alt="plot" src="data:image/png;base64,${b}">`).join('');
  return h || '(nothing printed)';
};
/* lock a set of buttons while Python is busy */
async function busy(btns, label, job){
  const list = btns.filter(Boolean), old = list.map(b => b.innerHTML);
  list.forEach(b => b.disabled = true);
  if (list[0]) list[0].innerHTML = '⏳ ' + label;
  try { return await job(t => { if (list[0]) list[0].innerHTML = '⏳ ' + t; }); }
  finally { list.forEach((b, i) => { b.disabled = false; b.innerHTML = old[i]; }); }
}
/* a test is [label, /regex/ on the output] or [label, 'python expression that must be True'] */
const splitTests = tests => {
  const py = [], map = tests.map(t => typeof t[1] === 'string' ? py.push(t[1]) - 1 : -1);
  return { py, check: (res, i) => !res.err && (map[i] >= 0 ? !!res.tests[map[i]] : tests[i][1].test(res.out)) };
};
const show = v => v == null ? '?' : String(v);
const asList = v => Array.isArray(v) ? v : null;
const indentOf = s => (s.match(/^\s*/) || [''])[0].length;

/* Plain-English explanation of one traced step (each step = one line AFTER it ran) */
function explainStep(steps, k, lines){
  const s = steps[k], p = steps[k - 1] || { vars: [] }, nx = steps[k + 1];
  if (s.start) return L2('The program is ready to start. Press <b>Next step</b> to run the first line.', 'Program start panna ready. <b>Next step</b> press panni first line-a run pannunga.');
  if (s.err) return `<span style="color:var(--red)">${esc(s.err)}</span>`;
  const t = (lines[s.line - 1] || '').trim(), ind = indentOf(lines[s.line - 1] || '');
  const get = (vars, n) => vars.find(x => x.name === n);
  const val = (vars, n) => { const v = get(vars, n); return v ? (v.k === 's' ? v.v : v.k === 'a' ? '[' + v.v.join(', ') + ']' : v.type) : undefined; };
  const sameFn = p.fn === s.fn;
  const changed = s.vars.filter(v => { const o = sameFn ? get(p.vars, v.name) : null; return !o || JSON.stringify(o.v) !== JSON.stringify(v.v); });
  const printed = s.out.slice(p.out ? p.out.length : 0);
  // did the next step go inside this block (deeper indent, further down)?
  const inside = () => !!(nx && !nx.err && nx.line > s.line && indentOf(lines[nx.line - 1] || '') > ind);
  const desc = v => v.k === 's' ? `<b>${esc(v.v)}</b>` : v.k === 'a' ? `<b>[${esc(v.v.join(', '))}]</b>` : `a ${esc(v.type)}`;
  let m;
  if (s.ret !== undefined && /^return\b/.test(t)) return L2(`The function <code>${esc(s.fn)}</code> gives back <b>${esc(s.ret)}</b> to the line that called it.`, `<code>${esc(s.fn)}</code> function <b>${esc(s.ret)}</b>-a, adha call panna line-ku thirumbi kudukkudhu.`);
  if ((m = t.match(/^for\s+(.+?)\s+in\s+(.+):/))){
    const names = m[1].split(',').map(x => x.trim());
    const now = names.map(n => `${esc(n)} = ${esc(val(s.vars, n) ?? '?')}`).join(', ');
    if (!inside()) return L2(`No items left in <code>${esc(m[2])}</code>, so the loop <b>stops</b>.`, `<code>${esc(m[2])}</code>-la items mudinjiduchu, so loop <b>nikkudhu</b>.`);
    const first = names.every(n => get(p.vars, n) === undefined) || !sameFn;
    return L2(`${first ? 'Start the loop' : 'Next round'}: take the next item from <code>${esc(m[2])}</code> → <b>${now}</b>. The loop body runs.`, `${first ? 'Loop start' : 'Adutha round'}: <code>${esc(m[2])}</code>-la irundhu adutha item → <b>${now}</b>. Loop body run aagudhu.`);
  }
  if ((m = t.match(/^while\s+(.+):/))){ const ok = inside(); return L2(`Check <code>${esc(m[1])}</code>: ${ok ? '<b class="yes">✓ True</b>, so the loop body runs.' : '<b class="no">✗ False</b>, so the loop <b>stops</b>.'}`, `<code>${esc(m[1])}</code> check: ${ok ? '<b class="yes">✓ True</b>, so loop body run aagum.' : '<b class="no">✗ False</b>, so loop <b>nikkum</b>.'}`); }
  if ((m = t.match(/^(if|elif)\s+(.+):/))){ const ok = inside(); return L2(`Check <code>${esc(m[2])}</code>: ${ok ? '<b class="yes">✓ True</b>, so the indented lines run.' : '<b class="no">✗ False</b>, so the indented lines are skipped.'}`, `<code>${esc(m[2])}</code> check: ${ok ? '<b class="yes">✓ True</b>, so ulla irukura (indent) lines run aagum.' : '<b class="no">✗ False</b>, so indent lines skip aagum.'}`); }
  if (/^else\s*:/.test(t)) return L2('None of the checks above were True, so the <code>else</code> part runs.', 'Mela irukura endha check-um True illa, so <code>else</code> part run aagudhu.');
  if ((m = t.match(/^def\s+(\w+)\s*\(([^)]*)\)/))) return L2(`Define the function <code>${esc(m[1])}(${esc(m[2])})</code>. Its lines run only when it is <b>called</b>.`, `<code>${esc(m[1])}(${esc(m[2])})</code> function-a define pannrom. Adha <b>call</b> pannum bodhu mattum dhaan ulla irukura lines run aagum.`);
  if ((m = t.match(/^(?:import|from)\s+([\w.]+)/))) return L2(`Load the library <code>${esc(m[1])}</code> so the program can use it.`, `<code>${esc(m[1])}</code> library-a load pannrom, program use panna.`);
  if (/^print\s*\(/.test(t)) return printed ? `Print: <code>${esc(printed.replace(/\n$/, ''))}</code>` : L2('Print (nothing new appeared).', 'Print (pudhusa edhuvum varala).');
  if ((m = t.match(/^(\w+)\s*=\s*(?:int|float|str)?\s*\(?\s*input\s*\(/))){ const v = get(s.vars, m[1]); return L2(`Read one line from the Input box into <code>${esc(m[1])}</code>: ${v ? desc(v) : '?'}`, `Input box-la irundhu oru line padichu <code>${esc(m[1])}</code>-la vekkrom: ${v ? desc(v) : '?'}`); }
  if ((m = t.match(/^([\w.]+(?:\[[^\]]+\])?)\s*([+\-*/]?=)\s*(.+)$/)) && !/^(if|while|for|return)\b/.test(t)){
    const name = m[1].replace(/\[.*$/, '').replace(/\..*$/, ''), op = m[2], rhs = m[3];
    const v = get(s.vars, name);
    if (!v) return `Run <code>${esc(t)}</code>.`;
    if (v.k !== 's') return L2(`<code>${esc(t)}</code> → <code>${esc(name)}</code> is now ${desc(v)}${v.k === 'a' ? ` (${v.v.length} items)` : ''}.`, `<code>${esc(t)}</code> → <code>${esc(name)}</code> ippo ${desc(v)}${v.k === 'a' ? ` (${v.v.length} items)` : ''}.`);
    // put the old values into the right-hand side, so students see the working
    const src = sameFn ? p.vars : s.vars;
    const work = rhs.length < 70 ? rhs.replace(/\b([A-Za-z_]\w*)\b(?!\s*[(\[])/g, (w, n) => { const o = get(src, n); return o && o.k === 's' && !(src === s.vars && n === name) ? o.v : w; }) : '';
    const old = sameFn ? get(p.vars, name) : null;
    const calc = op === '=' ? (work && work !== rhs ? `${esc(work)} = ` : '') : (old && old.k === 's' ? `${esc(old.v)} ${op[0]} ${esc(work || rhs)} = ` : '');
    return `<code>${esc(t)}</code> → ${esc(name)} = ${calc}<b>${esc(v.v)}</b>${old && old.v === v.v ? L2(' (the value did not change)', ' (value maaraala)') : ''}`;
  }
  if (/^return\b/.test(t)) return L2('The function ends here and gives back its answer.', 'Function inga mudinju answer-a thirumbi kudukkudhu.');
  if (printed) return `Print: <code>${esc(printed.replace(/\n$/, ''))}</code>`;
  if (changed.length) return changed.map(v => `<code>${esc(v.name)}</code> = ${desc(v)}`).join(', ');
  return `Run <code>${esc(t)}</code>.`;
}

/* ═════════ quick check under a slide: { q, opts: [text or [en, tg]], ans: index, why, hint, tg: { q, why, hint } } ═════════ */
function quickCheck(host, c, saved, onRight){
  const g = c.tg || {};
  host.innerHTML = `<div class="qcheck"><div class="qch">✋ ${L2('Quick check: answer this before you go on', 'Quick check: adutha slide-ku poradhukku munnaadi idha answer pannunga')}</div><div class="qcq">${L2(c.q, g.q)}</div><div class="opts">${c.opts.map((o, i) => `<button data-qc="${i}">${Array.isArray(o) ? L2(o[0], o[1]) : o}</button>`).join('')}</div><div class="qcfb"></div></div>`;
  const fb = host.querySelector('.qcfb');
  host.querySelectorAll('[data-qc]').forEach(b => b.onclick = () => {
    host.querySelectorAll('[data-qc]').forEach(x => x.classList.remove('ok', 'no'));
    const ok = +b.dataset.qc === c.ans;
    b.classList.add(ok ? 'ok' : 'no');
    fb.className = 'qcfb ' + (ok ? 'ok' : 'no');
    fb.innerHTML = ok ? `✓ ${L2('Right!', 'Correct-u!')} ${L2(c.why, g.why)}` : `✗ ${L2('Not quite. Hint:', 'Konjam thappu. Hint:')} ${L2(c.hint, g.hint)}`;
    if (ok && onRight) onRight();
  });
  if (saved){ const b = host.querySelector(`[data-qc="${c.ans}"]`); if (b) b.classList.add('ok'); fb.className = 'qcfb ok'; fb.innerHTML = `✓ ${L2('You answered this earlier.', 'Idha munnaadiye correct-aa answer panniteenga.')} ${L2(c.why, g.why)}`; }
}
/* ═════════ mistake alerts for Try it: the code and the error are checked against known mistakes ═════════
   rule = { code: /must match the code/, no: /must NOT match the code/, err: /must match the error/, en, tg } */
const COMMON_ALERTS = [
  { err: /math domain error/, en: '<b>math domain error</b>: you took log₂ of 0. A class with count 0 must be skipped (<code>if c &gt; 0:</code>), because 0·log 0 = 0.', tg: '<b>math domain error</b>: 0-ku log₂ eduthirukeenga. Count 0 irukura class-a skip pannanum (<code>if c &gt; 0:</code>), yenna 0·log 0 = 0.' },
  { err: /ZeroDivisionError/, en: '<b>ZeroDivisionError</b>: you divided by 0. Is the total (or the group size) empty? Check that the list is not empty before dividing.', tg: '<b>ZeroDivisionError</b>: 0-aal divide pannirukeenga. Total (illa group size) empty-aa? Divide panradhukku munnaadi list empty illa nu check pannunga.' },
  { err: /IndentationError|expected an indented block|unexpected indent/, en: '<b>Indentation</b>: the lines inside <code>def</code>, <code>for</code> and <code>if</code> must be moved right by 4 spaces, all by the same amount.', tg: '<b>Indentation</b>: <code>def</code>, <code>for</code>, <code>if</code>-kulla irukura lines 4 spaces right-la irukkanum, ellam same alavu.' },
  { err: /NameError/, en: '<b>NameError</b>: a name is used before it is created, or it is spelt differently (Python cares about capital letters). Check the spelling in the error message.', tg: '<b>NameError</b>: oru name create panradhukku munnaadiye use pannirukeenga, illa spelling vera (capital letters-um mukkiyam). Error message-la irukura spelling-a check pannunga.' },
  { err: /SyntaxError/, en: '<b>SyntaxError</b>: Python cannot read a line. Look for a missing <code>:</code> at the end of def / for / if, or a missing bracket or quote.', tg: '<b>SyntaxError</b>: oru line-a Python-aal padikka mudiyala. def / for / if mudivula <code>:</code> missing-aa, illa bracket / quote missing-aa nu paarunga.' },
  { err: /TypeError/, en: '<b>TypeError</b>: an operation got the wrong kind of value (for example a list where a number was expected). Print the variables to see what they hold.', tg: '<b>TypeError</b>: oru operation-ku thappaana type value vandhuchu (number venum-nu irukkura idathula list maadhiri). Variables-a print panni enna irukku nu paarunga.' },
];
function alertsFor(code, res, L){
  const err = (res && res.err) || '', out = [];
  [...(L.alerts || []), ...COMMON_ALERTS].forEach(a => {
    if (!a.code && !a.err) return;
    if (a.code && !a.code.test(code)) return;
    if (a.no && a.no.test(code)) return;
    if (a.err && !a.err.test(err)) return;
    out.push(L2(a.en, a.tg));
  });
  return out.slice(0, 3);
}

/* ═════════ maths panel ═════════ */
function openMath(h, title, kind){
  let p = document.getElementById('mhPanel');
  if (!p){
    document.body.insertAdjacentHTML('beforeend', '<div class="mh-scrim" id="mhScrim"></div><aside class="mh-panel" id="mhPanel" role="dialog" aria-modal="true"></aside>');
    p = document.getElementById('mhPanel');
    document.getElementById('mhScrim').onclick = closeMath;
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMath(); });
  }
  /* every part is optional; the sections are numbered in the order they appear:
     say / problem → words → formula(s) → symbols → steps (revealed one at a time) → answer → example */
  let n = 0;
  const g = h.tg || {};
  const sec = (t, b) => `<section class="mh-sec"><h4><span>${++n}</span>${t}</h4>${b}</section>`;
  const fs = h.formulas || h.formula || [];
  let body = '';
  if (h.say) body += sec(L2('In simple words', 'Simple-aa sollanumna'), `<p>${L2(h.say, g.say)}</p>`);
  if (h.problem) body += sec(L2('The problem', 'Problem enna'), `<p>${L2(h.problem, g.problem)}</p>`);
  if (h.words && h.words.length) body += sec(L2('New words', 'Pudhu words'), `<dl class="mh-words">${h.words.map(([w, m]) => `<dt>${w}</dt><dd>${L2(m, tgPh(m))}</dd>`).join('')}</dl>`);
  if (fs.length) body += sec(L2(fs.length > 1 ? 'The formulas' : 'The formula', 'Formula'), fs.map(([t, w]) => `<div class="mh-f">${tex(t)}<div>${L2(w, tgPh(w))}</div></div>`).join(''));
  if (h.symbols && h.symbols.length) body += sec(L2('What each symbol means', 'Ovvoru symbol-um enna'), `<table class="mh-sym"><tr><th>Symbol</th><th>${L2('What it means', 'Artham')}</th><th>${L2('Here', 'Inga')}</th></tr>${h.symbols.map(([a, b, c]) => `<tr><td>${a}</td><td>${L2(b, tgPh(b))}</td><td>${c}</td></tr>`).join('')}</table>`);
  if (h.steps && h.steps.length) body += sec(L2('Solve it step by step', 'Step by step-aa solve pannalaam'), '<div class="mh-dhost"></div>');
  if (h.answer) body += sec(L2('Answer', 'Answer'), `<div class="mh-ans">${L2(h.answer, g.answer)}</div>`);
  if (h.eg) body += sec(L2('Example', 'Udhaaranam'), `<div class="fbox">${L2(h.eg, g.eg)}</div>`);
  p.innerHTML = `<div class="mh-head"><div><div class="mh-kick">${L2('Explain the maths', 'Maths-a vilakkam')}</div><h3>${title}</h3></div><div class="mh-hbtn">${LANGBTN}<button class="mh-x" onclick="closeMath()" aria-label="Close">×</button></div></div>${h.tg ? '' : '<p class="stepinfo tg">(Thanglish for this part is coming soon; English below.)</p>'}${body}`;
  p._ctl = null;
  if (h.steps && h.steps.length){
    const st = h.steps.map(([w, t], i) => [L2(w, g.steps && g.steps[i]), t]);
    p._ctl = MK.derive(p.querySelector('.mh-dhost'), st, L2(`${h.steps.length} steps: press the button to see the next one, or Auto play`, `${h.steps.length} steps irukku: button press pannunga, illa Auto play`));
    if (isTg()) setTimeout(() => p._ctl && p._ctl.play(), 600);
  }
  p.scrollTop = 0; document.body.classList.remove('fs-open'); document.body.classList.add('mh-open');
}
function closeMath(){ const b = document.body.classList; b.remove('mh-open'); if (b.contains('fs-open')) setTimeout(() => { if (!b.contains('mh-open')) b.remove('fs-open'); }, 220); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('mh-open')) closeMath(); });

/* ═════════ editor ═════════ */
let EDN = 0;
function editor(el, code, label){
  const name = label || 'main.py';
  el.innerHTML = `<div class="ed"><div class="bar"><span>${name}</span><span class="edtools"><span class="nopaste" hidden>✋ Type it yourself: copy and paste are off</span><button class="dl" title="Download this program as a .py file">⬇ Download .py</button><span>Python</span></span></div><textarea></textarea></div>`;
  const cm = CodeMirror.fromTextArea(el.querySelector('textarea'), { mode: 'py-lite', lineNumbers: true, indentUnit: 4, tabSize: 4, matchBrackets: true, autoCloseBrackets: true, viewportMargin: Infinity,
    extraKeys: {
      // Python needs indentation: Enter keeps the indent, and adds 4 spaces after a line ending in ':'
      Enter: c => { const cur = c.getCursor(), before = c.getLine(cur.line).slice(0, cur.ch); let sp = indentOf(before); if (/:\s*(#.*)?$/.test(before)) sp += 4; c.replaceSelection('\n' + ' '.repeat(sp)); },
      Tab: c => c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection('    '),
      'Shift-Tab': c => c.indentSelection('subtract'),
    } });
  cm.setValue(code); setTimeout(() => cm.refresh(), 0);
  // copy, cut, paste and drag-drop are turned off, so students type the code themselves
  const note = el.querySelector('.nopaste'); let nt = null;
  const warn = () => { note.hidden = false; clearTimeout(nt); nt = setTimeout(() => { note.hidden = true; }, 2200); };
  cm.on('beforeChange', (_, ch) => { if (ch.origin === 'paste' || ch.origin === 'drop') { ch.cancel(); warn(); } });
  const wrap = cm.getWrapperElement();
  ['copy', 'cut', 'paste', 'drop', 'dragstart', 'contextmenu'].forEach(ev => wrap.addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); if (ev !== 'dragstart') warn(); }, true));
  // download the current code as a .py file
  el.querySelector('.dl').onclick = () => {
    const base = name.replace(/\.py$/, '').replace(/[^\w-]+/g, '_');
    const file = `${COURSE.id}_topic${curLesson ? String(curLesson.num).padStart(2, '0') : ''}_${base}.py`;
    const url = URL.createObjectURL(new Blob([cm.getValue()], { type: 'text/x-python' }));
    const a = document.createElement('a'); a.href = url; a.download = file; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  return cm;
}
/* Step-by-step tracer that works on any CodeMirror editor. $ finds the controls by data-b name:
   trace, prev, next, auto, stop, info, trv, out (and run / check / reset / in, which are locked while tracing). */
const TRACE_BTN = '<button class="btn" data-b="trace">🔍 Trace step by step</button>';
const TRACE_BAR = '<div class="tbar" data-b="tbar" hidden><span class="tlab">● Tracing</span><button class="btn" data-b="prev">◀ Back</button><button class="btn pri" data-b="next">Next step ▶</button><button class="btn" data-b="auto">▶ Play</button><button class="btn" data-b="stop">■ Stop</button><span class="stepinfo" data-b="info"></span></div>';
/* how one list / dict / array / table looks in the tracer */
function drawValue(v, hi){
  if (v.k === 'a') return boxes(esc(v.name), v.v.map(esc), hi);
  if (v.k === 'd') return `<div class="dview"><span class="nm">${esc(v.name)}</span><table class="t mini"><tr><th>key</th><th>value</th></tr>${v.v.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table></div>`;
  if (v.k === 'm') return `<div class="dview"><span class="nm">${esc(v.name)}</span><table class="t mini mat">${v.v.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  if (v.k === 'df') return `<div class="dview"><span class="nm">${esc(v.name)}</span><span class="stepinfo">${esc(v.type)}</span><table class="t mini"><tr>${v.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${v.v.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table>${v.more ? `<div class="stepinfo">… ${v.more} more rows</div>` : ''}</div>`;
  return '';
}
function attachTracer(cm, $, getInput, onInput){
  let steps = null, si = 0, mark = null, timer = null;
  const tracing = on => { if ($('tbar')) $('tbar').hidden = !on; ['run', 'trace', 'check', 'reset'].forEach(k => { if ($(k)) $(k).disabled = on; }); if ($('in')) $('in').readOnly = on; cm.setOption('readOnly', on); };
  const unmark = () => { if (mark != null){ cm.removeLineClass(mark, 'background', 'trace-line'); mark = null; } };
  const stop = () => { clearInterval(timer); timer = null; $('auto').textContent = '▶ Play'; unmark(); steps = null; $('trv').innerHTML = ''; $('info').textContent = ''; tracing(false); };
  const draw = () => {
    const s = steps[si], p = steps[si - 1] || { vars: [] }, lines = cm.getValue().split('\n');
    unmark(); if (s.line){ mark = s.line - 1; cm.addLineClass(mark, 'background', 'trace-line'); cm.scrollIntoView({ line: mark, ch: 0 }, 80); }
    const t = (lines[(s.line || 1) - 1] || '');
    const idxVar = ((t.match(/\[\s*([A-Za-z_]\w*)\s*\]/) || [])[1]);
    const iv = idxVar ? s.vars.find(v => v.name === idxVar && v.k === 's') : null, idx = iv ? Number(iv.v) : NaN;
    const coll = s.vars.filter(v => v.k !== 's'), scal = s.vars.filter(v => v.k === 's');
    const ch = n => { if (p.fn !== s.fn) return true; const a = p.vars.find(v => v.name === n), b = s.vars.find(v => v.name === n); return !a || a.v !== b.v; };
    $('info').innerHTML = s.start ? '' : `Step ${si} of ${steps.length - 1}`;
    const where = s.fn ? ` · inside <code>${esc(s.fn)}()</code>` : '';
    $('trv').innerHTML = `<div class="explain"><div class="sk">${s.start ? 'Ready' : `Step ${si} · line ${s.line} ran${where}`}<span class="grow"></span>${LANGBTN}</div><div class="sx">${explainStep(steps, si, lines)}</div><div class="prog"><div style="width:${Math.round(si / (steps.length - 1) * 100)}%"></div></div></div>
      <div class="tr"><div class="box"><h4>${L2('Lists, dictionaries and tables', 'Lists, dictionaries, tables')}${s.fn ? ` (in ${esc(s.fn)})` : ''}</h4>${coll.map(v => drawValue(v, Number.isInteger(idx) && new RegExp('\\b' + v.name + '\\s*\\[').test(t) ? idx : -1)).join('') || `<p class="stepinfo">${L2('None yet.', 'Innum edhuvum illa.')}</p>`}</div>
        <div class="box"><h4>Variables${s.fn ? ` (in ${esc(s.fn)})` : ''}</h4><table class="t vars"><tr><th>Name</th><th>Type</th><th>Value</th></tr>${scal.map(v => `<tr><td>${esc(v.name)}</td><td>${esc(v.type)}</td><td class="${!s.start && ch(v.name) ? 'ch' : ''}">${esc(v.v)}</td></tr>`).join('') || '<tr><td colspan="3" class="stepinfo">none yet</td></tr>'}</table></div></div>`;
    $('out').innerHTML = s.out ? fmtOut(s.out) + (s.err ? `<span class="err">${esc(s.err)}</span>` : '') : (s.err ? `<span class="err">${esc(s.err)}</span>` : '(nothing printed yet)');
    $('prev').disabled = si === 0; $('next').disabled = si === steps.length - 1;
    if (si === steps.length - 1 && timer){ clearInterval(timer); timer = null; $('auto').textContent = '▶ Play'; }
  };
  $('trace').onclick = () => busy([$('trace'), $('run'), $('check')], 'Tracing…', async st => {
    const inp = getInput(); if (onInput) onInput(inp);
    const r = await PY.run(cm.getValue(), inp, { trace: true, onStatus: st });
    if (!r.steps || r.steps.length < 2){ $('out').innerHTML = fmtRes(r); return; }
    steps = r.steps; si = 0;
    setTimeout(() => { tracing(true); draw(); }, 0);
  });
  $('next').onclick = () => { if (si < steps.length - 1){ si++; draw(); } };
  $('prev').onclick = () => { if (si > 0){ si--; draw(); } };
  $('auto').onclick = () => { if (timer){ clearInterval(timer); timer = null; $('auto').textContent = '▶ Play'; return; } $('auto').textContent = '❚❚ Pause'; timer = setInterval(() => { if (si < steps.length - 1){ si++; draw(); } else { clearInterval(timer); timer = null; $('auto').textContent = '▶ Play'; } }, 1100); };
  $('stop').onclick = stop;
  return { stop };
}
/* A full run-and-trace block: editor + Run + Trace with explanations */
function runBlock(host, code, input, label, onInput){
  host.innerHTML = `<div class="ed-h"></div>${input ? `<div class="inbox"><label>⌨ ${L2('Input: what the user types when the program runs, one line per input() (edit it and press Run)', 'Input: program run aagum bodhu user type panradhu, ovvoru input()-ku oru line (maathitu Run press pannunga)')}</label><textarea data-b="in" rows="3" spellcheck="false">${esc(input)}</textarea></div>` : ''}
    <div class="runbar"><button class="btn pri" data-b="run">▶ Run</button>${TRACE_BTN}<span class="grow"></span><button class="btn ghost" data-b="reset">↺ Reset code</button></div>${TRACE_BAR}
    <div data-b="trv"></div><div class="outlab">Output</div><div class="out" data-b="out">Press Run to see the output.</div>`;
  const $ = k => host.querySelector(`[data-b="${k}"]`);
  const cm = editor(host.querySelector('.ed-h'), code, label);
  const { stop } = attachTracer(cm, $, () => ($('in') ? $('in').value : ''), onInput);
  $('run').onclick = () => { stop(); busy([$('run'), $('trace')], 'Running…', async st => { const inp = $('in') ? $('in').value : ''; if (onInput) onInput(inp); $('out').innerHTML = fmtRes(await PY.run(cm.getValue(), inp, { onStatus: st })); }); };
  $('reset').onclick = () => { stop(); cm.setValue(code); $('out').textContent = 'Press Run to see the output.'; };
  return cm;
}

/* ═════════ animations for Learn slides ═════════ */
/* A small player: frames are shown one by one with Play / Pause, Back, Next and Replay. */
function animPlayer(el, frames, render, speed = 1500){
  el.insertAdjacentHTML('beforeend', `<div class="actl"><button class="btn pri" data-p="play">▶ Play</button><button class="btn" data-p="back">◀ Back</button><button class="btn" data-p="next">Next step ▶</button><button class="btn" data-p="replay">↺ Replay</button><span class="stepinfo" data-p="info"></span><span class="grow"></span>${LANGBTN}</div>`);
  const q = k => el.querySelector(`[data-p="${k}"]`);
  let f = 0, timer = null;
  const show = () => { render(frames[f], f); q('info').textContent = `Step ${f + 1} of ${frames.length}`; q('back').disabled = f === 0; q('next').disabled = f === frames.length - 1; };
  const pause = () => { clearInterval(timer); timer = null; q('play').textContent = f === frames.length - 1 ? '▶ Play again' : '▶ Play'; };
  const play = () => {
    if (timer){ pause(); return; }
    if (f === frames.length - 1){ f = 0; show(); }
    q('play').textContent = '❚❚ Pause';
    timer = setInterval(() => { if (f < frames.length - 1){ f++; show(); } if (f === frames.length - 1) pause(); }, speed);
  };
  q('play').onclick = play;
  q('next').onclick = () => { pause(); if (f < frames.length - 1){ f++; show(); } };
  q('back').onclick = () => { pause(); if (f > 0){ f--; show(); } };
  q('replay').onclick = () => { pause(); f = 0; show(); play(); };
  show();
  return pause;
}
const badge = (ok, text) => `<span class="badge ${ok ? 'yes' : 'no'}">${ok ? '✓' : '✗'} ${text}</span>`;
/* shared animations (lessons can also bring their own in L.anims) */
const ANIMS = {};

/* ═════════ teacher PIN (answer keys) ═════════
   This is a classroom lock, not real security: the page runs in the student's browser.
   The PIN and its hash live in js/course.js (TEACHER_PIN_HASH). Teacher mode stays on in this browser until "Lock again". */
const isTeacher = () => ACCESS.isTeacher();
function askTeacherPin(done, msg){
  if (isTeacher()){ done(); return; }
  document.body.insertAdjacentHTML('beforeend', `<div class="pinwrap" id="pinwrap"><form class="pinbox" id="pinform"><h3>🔑 Teacher PIN</h3><p>${msg || 'The answer key is for teachers. Enter the PIN to print it.'}</p><input id="pinin" type="password" inputmode="numeric" autocomplete="off" placeholder="PIN"><div class="pinerr" id="pinerr" hidden>Wrong PIN. Try again.</div><div class="pinbtns"><button type="button" class="btn" id="pincancel">Cancel</button><button type="submit" class="btn pri">Unlock</button></div></form></div>`);
  const wrap = document.getElementById('pinwrap'), inp = document.getElementById('pinin');
  const close = () => wrap.remove();
  inp.focus();
  document.getElementById('pincancel').onclick = close;
  wrap.onclick = e => { if (e.target === wrap) close(); };
  document.getElementById('pinform').onsubmit = e => {
    e.preventDefault();
    if (pinHash(inp.value.trim()) === TEACHER_PIN_HASH){ ACCESS.setTeacher(true); close(); done(); }
    else { document.getElementById('pinerr').hidden = false; inp.value = ''; inp.focus(); }
  };
}
function lockAgain(){ ACCESS.setTeacher(false); const op = READY.filter(n => ACCESS.open(n)); openLesson(curLesson && op.includes(curLesson.num) ? curLesson.num : op.pop()); if (!ACCESS.student()) askStudent(false); toast('🔒 Teacher mode is off. Topics follow the student rules again.'); }
/* ═════════ who is the student (name, register number, section) ═════════ */
function askStudent(canCancel){
  const me = ACCESS.student() || {};
  document.body.insertAdjacentHTML('beforeend', `<div class="pinwrap" id="stwrap"><form class="pinbox stbox" id="stform"><button type="button" class="stx" id="stX" aria-label="Close" title="Close (you can add your name later)">×</button><h3>👋 ${L2('Welcome to the lab', 'Lab-ku vanakkam')}</h3>
    <p>${L2('Type your details once. Your teacher sees how many topics you finished.', 'Unga details-a oru thadava type pannunga. Neenga evlo topics mudichirukeenga nu teacher paapaanga.')}</p>
    <label>${L2('Your name', 'Unga peyar')}<input id="stName" maxlength="60" autocomplete="name" value="${esc(me.name || '')}" required></label>
    <label>${L2('Register number', 'Register number')}<input id="stReg" maxlength="20" autocomplete="off" value="${esc(me.reg || '')}" required></label>
    <label>${L2('Class / section (e.g. AIDS-A)', 'Class / section (udh. AIDS-A)')}<input id="stSec" maxlength="20" autocomplete="off" value="${esc(me.sec || '')}"></label>
    <div class="pinerr" id="sterr" hidden></div>
    <div class="pinbtns">${canCancel ? '<button type="button" class="btn" id="stCancel">Cancel</button>' : '<button type="button" class="linkbtn" id="stTeach">I am a teacher</button>'}<button type="submit" class="btn pri">${L2('Start', 'Start pannunga')}</button></div>
    ${canCancel ? '' : `<button type="button" class="linkbtn stskip" id="stSkip">${L2('Skip for now: my progress stays only on this computer', 'Ippo skip pannunga: progress indha computer-la mattum irukkum')}</button>`}</form></div>`);
  const wrap = document.getElementById('stwrap'), f = id => document.getElementById(id);
  (me.name ? f('stReg') : f('stName')).focus();
  const skip = () => { wrap.remove(); document.removeEventListener('keydown', esc1); };
  const esc1 = e => { if (e.key === 'Escape' && document.getElementById('stwrap') && !document.getElementById('pinwrap')) skip(); };
  document.addEventListener('keydown', esc1);
  f('stX').onclick = skip; if (f('stSkip')) f('stSkip').onclick = skip;
  if (canCancel) f('stCancel').onclick = skip;
  else f('stTeach').onclick = () => askTeacherPin(() => { wrap.remove(); openLesson(curLesson ? curLesson.num : READY[0]); }, 'Teachers only. Enter the PIN to open every topic and the answer keys on this device.');
  f('stform').onsubmit = e => {
    e.preventDefault();
    const name = f('stName').value.trim().replace(/\s+/g, ' '), reg = f('stReg').value.trim().toUpperCase().replace(/\s+/g, ''), sec = f('stSec').value.trim().toUpperCase();
    if (name.length < 2 || !/^[A-Z0-9\-\/]{3,20}$/.test(reg)){ f('sterr').hidden = false; f('sterr').innerHTML = L2('Type your name and your register number (letters and digits only).', 'Unga peyar-um register number-um type pannunga (letters, digits mattum).'); return; }
    ACCESS.setStudent({ name, reg, sec }); wrap.remove(); renderSide(); SYNC.now();
  };
}
/* ═════════ send this student's progress to the teacher's Google Sheet (COURSE.sheet) ═════════
   One small row per student: register number, name, section, topics done, current topic, % of every topic.
   Sent every 2–8 minutes while working (a random moment for each student, 5 min on average), and at once when the
   student registers, finishes a topic or closes the tab. 300 students at once ≈ 1 update a second, which one Apps Script
   handles (it saves one update at a time). Every update carries the whole progress, so a lost one is healed by the next. */
const SYNC = (() => {
  let timer = null, dirty = false;
  const body = () => {
    const me = ACCESS.student(), p = progLoad(), pct = {};
    READY.forEach(n => { const g = ACCESS.got(n, p), ps = (p[n] || {}).passed; if (g || ps) pct[n] = Math.max(ps ? Math.round(COURSE.doneAt * 100) : 0, Math.min(100, Math.round(g / SUMMARY[n].n * 100))); });
    return JSON.stringify({ reg: me.reg, name: me.name, sec: me.sec || '', done: READY.filter(n => ACCESS.done(n, p)).length, of: READY.length, cur: curLesson ? curLesson.num : '', pct, scheme: 48, proj: typeof PROJ === 'object' ? PROJ.summary() : {} });   // proj: stages done per unit project (Apps Script v3 ignores it)
  };
  /* an older Apps Script (before version 3) still uses the 45-topic numbering: keep the progress here until the teacher updates it */
  let sheetV = 0;
  const ask = async () => { if (sheetV >= 3) return sheetV; try { const r = await fetch(COURSE.sheet + (COURSE.sheet.includes('?') ? '&' : '?') + 'ping=1', { cache: 'no-store' }); sheetV = (await r.json()).version || 1; } catch { sheetV = 0; } return sheetV; };
  const can = () => COURSE.sheet && !isTeacher() && ACCESS.student();
  const now = async () => {
    clearTimeout(timer); timer = null;
    if (!can()) return;
    if ((await ask()) < 3){ dirty = true; return; }
    dirty = false;
    fetch(COURSE.sheet, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: body(), keepalive: true }).catch(() => { dirty = true; });
  };
  const wait = () => 120000 + Math.random() * 360000;   // 2–8 min, so a class that starts together does not send together
  const soon = () => { dirty = true; if (!timer && can()) timer = setTimeout(now, wait()); };
  window.addEventListener('pagehide', () => { if (dirty && can() && sheetV >= 3 && navigator.sendBeacon){ navigator.sendBeacon(COURSE.sheet, new Blob([body()], { type: 'text/plain' })); dirty = false; } });
  return { now, soon };
})();
/* ═════════ projector mode: bigger text, sidebar hidden ═════════ */
function setProjector(on){
  document.body.classList.toggle('projector', on);
  try { localStorage.setItem('ml-lab-projector', on ? '1' : ''); } catch {}
  let bar = document.getElementById('projexit');
  if (on && !bar){
    document.body.insertAdjacentHTML('beforeend', '<div id="projexit" class="projexit"><button class="btn" data-a="topics">☰ Topics</button><button class="btn" data-a="exit">✕ Exit projector</button></div>');
    bar = document.getElementById('projexit');
    bar.querySelector('[data-a="exit"]').onclick = () => setProjector(false);
    bar.querySelector('[data-a="topics"]').onclick = () => document.body.classList.toggle('projside');
  }
  if (!on){ document.body.classList.remove('projside'); if (bar) bar.remove(); }
  document.querySelectorAll('.CodeMirror').forEach(c => c.CodeMirror.refresh());
}

/* ═════════ page ═════════ */
let curLesson = null;
const unitOf = num => (COURSE.list[num - 1] || {}).unit || COURSE.units[0];
function renderSide(){
  let h = `<div class="brand"><a class="homelink college" href="index.html" title="Back to the course home page"><img src="assets/smvec-emblem.png" alt=""><span><span class="cn">Sri Manakula Vinayagar</span><span class="cs">Engineering College</span><span class="ca">An Autonomous Institution</span></span></a><div class="dept">Department of Artificial Intelligence and Data Science</div><div class="d">${COURSE.code} · Student lab</div><div class="n">${COURSE.title}</div><div class="s">${COURSE.sub}</div></div>`;
  h += `<div class="sidetools"><a class="projbtn" href="index.html" title="Course home">⌂ Home</a><button class="projbtn" id="fsheet" title="All formulas of the course, ready to print">📐 Formula sheet</button><button class="projbtn" id="projbtn" title="Bigger text for the classroom projector">⛶</button></div>
    <div class="sidetools"><input class="tsearch" id="tsearch" type="search" placeholder="🔍 Search topics (e.g. entropy)" autocomplete="off"></div><div class="sres" id="sres"></div>`;
  const P = progLoad(), me = ACCESS.student();
  h += isTeacher() ? `<div class="who t">👩‍🏫 <b>Teacher mode</b>: every topic is open <button class="linkbtn" id="tLock">Lock again</button></div>`
    : `<div class="who">👤 ${me ? `<b>${esc(me.name)}</b> · ${esc(me.reg)}${me.sec ? ' · ' + esc(me.sec) : ''} <button class="linkbtn" id="meEdit">change</button>` : '<button class="linkbtn" id="meEdit">Enter your name</button>'}<div class="whod">${ACCESS.ready().filter(n => ACCESS.done(n, P)).length} of ${ACCESS.ready().length} topics done · ${L2(`Unit 0 is open · from Unit I, finish ${Math.round(COURSE.doneAt * 100)}% of a topic to open the next`, `Unit 0 open · Unit I-la irundhu, oru topic-la ${Math.round(COURSE.doneAt * 100)}% mudicha adutha topic open aagum`)}</div></div>`;
  /* students see the open topics and the one next locked topic; the topics after it stay hidden (not even counted) until they come up */
  const NEXT = ACCESS.nexts(P), see = num => SUMMARY[num] ? ACCESS.shown(num, P) : (isTeacher() || ACCESS.free(num));
  COURSE.units.forEach(u => {
    const vis = COURSE.list.filter(x => x.unit === u && see(x.num));
    if (!vis.length) return;
    h += `<div class="grp">Unit ${u.id} · ${u.name}${u.co !== '—' ? ` <span class="co">${u.co}</span>` : ''}</div>`;
    vis.forEach(({ num, name }) => {
      const L = SUMMARY[num], lk = L && !ACCESS.open(num, P), dn = L && !isTeacher() && ACCESS.done(num, P), nx = L && NEXT.includes(num);
      h += `<div class="tp ${L ? 'ready' : 'soon'}${lk ? ' locked' : ''}${dn ? ' dn' : ''}${nx ? ' nx' : ''}${curLesson && curLesson.num === num ? ' on' : ''}" title="${esc(((COURSE.hooks || {})[num] || '').replace(/\*\*/g, ''))}" data-n="${num}"><span class="k">${dn ? '✓' : num}</span><span>${name}</span>${L ? (lk ? '<span class="soonl">🔒</span>' : L.bug !== undefined && !((P[num] || {}).tryit || {})[L.bug] ? '<span class="soonl bugl" title="A bug hunt is waiting in Try it yourself">🐞</span>' : '') : '<span class="soonl">soon</span>'}</div>`;
      if (L && typeof PROJ === 'object') h += PROJ.sideRow(num);   // 📦 the unit project, right after the unit's last topic
      if (L && typeof NOTES === 'object') h += NOTES.sideRow(num);  // 📘 the unit notes (PDF, PPT), under the project
    });
  });
  const side = document.getElementById('side'); side.innerHTML = h;
  side.querySelectorAll('.tp.ready').forEach(e => e.onclick = () => { openLesson(+e.dataset.n); document.body.classList.remove('projside', 'sideopen'); });
  const me2 = side.querySelector('#meEdit'); if (me2) me2.onclick = () => askStudent(true);
  const tl = side.querySelector('#tLock'); if (tl) tl.onclick = lockAgain;
  const box = side.querySelector('#tsearch');
  box.value = SEARCH_Q;
  box.oninput = () => { SEARCH_Q = box.value; applySearch(); };
  box.onkeydown = e => { if (e.key === 'Enter'){ const first = side.querySelector('.tp.ready:not(.hide):not(.locked)'); if (first) first.click(); } if (e.key === 'Escape'){ box.value = ''; SEARCH_Q = ''; applySearch(); } };
  side.querySelector('#projbtn').onclick = () => setProjector(!document.body.classList.contains('projector'));
  side.querySelector('#fsheet').onclick = openFormulaSheet;
  applySearch();
}
/* ═════════ topic search ═════════ */
let SEARCH_Q = '';
function applySearch(){
  const side = document.getElementById('side'), q = SEARCH_Q.trim().toLowerCase();
  const words = q.split(/\s+/).filter(Boolean);
  const hit = text => words.every(w => text.toLowerCase().includes(w));
  side.querySelectorAll('.tp').forEach(e => {
    if (e.classList.contains('more')){ e.classList.toggle('hide', words.length > 0); return; }
    const n = +e.dataset.n, L = SUMMARY[n];
    const text = e.innerText + ' ' + (L ? L.title + ' ' + L.sub + ' ' + L.words + ' ' + L.formulas.map(f => f[0]).join(' ') : '');
    e.classList.toggle('hide', words.length > 0 && !hit(text));
  });
  side.querySelectorAll('.grp').forEach(g => {   // hide a unit heading when none of its topics match
    let el = g.nextElementSibling, any = false;
    while (el && el.classList.contains('tp')){ if (!el.classList.contains('hide')) any = true; el = el.nextElementSibling; }
    g.classList.toggle('hide', !any);
  });
  const res = side.querySelector('#sres');
  if (!words.length){ res.innerHTML = ''; return; }
  const shown = side.querySelectorAll('.tp:not(.hide)').length;
  res.innerHTML = `<div class="scount">${shown ? shown + ' topic' + (shown === 1 ? '' : 's') + ' found · press Enter to open the first ready one' : 'No topic matches.'}</div>`;
}
/* ═════════ formula sheet: every formula of the ready topics, unit by unit ═════════ */
function openFormulaSheet(){
  let p = document.getElementById('mhPanel');
  if (!p){ openMath({ say: '', eg: '' }, '', 'learn'); p = document.getElementById('mhPanel'); }
  let body = '';
  COURSE.units.forEach(u => {
    const ls = READY.filter(n => unitOf(n) === u && SUMMARY[n].formulas.length).map(n => ({ num: n, ...SUMMARY[n] }));
    body += `<section class="mh-sec"><h4><span>${u.id}</span>Unit ${u.id} · ${u.name}</h4>${ls.length ? ls.map(L => `<div class="fs-topic">Topic ${L.num}: ${esc(L.title)}</div>${L.formulas.map(([n, t, w]) => `<div class="mh-f"><b>${n}</b>${tex(t)}<div class="stepinfo">${L2(w, tgPh(w))}</div></div>`).join('')}`).join('') : '<p class="stepinfo">Coming soon.</p>'}</section>`;
  });
  p.innerHTML = `<div class="mh-head"><div><div class="mh-kick">${COURSE.code} · Formula sheet</div><h3>All the formulas, unit by unit</h3></div><div style="display:flex;gap:8px">${LANGBTN}<button class="btn sm" id="fsPrint">🖨 Print</button><button class="mh-x" onclick="closeMath()" aria-label="Close">×</button></div></div>${body}`;
  p.querySelector('#fsPrint').onclick = () => printHtml(`<div class="ps-head"><div><b>${COURSE.code} · ${COURSE.title}</b><br><span>Formula sheet</span></div></div>${body}`);
  p.scrollTop = 0; document.body.classList.add('mh-open', 'fs-open');
}
/* ═════════ progress (saved in this browser only) ═════════ */
const PROG_KEY = COURSE.key + '-v1';
let PROG_MEM = {};
const progLoad = () => { try { return JSON.parse(localStorage.getItem(PROG_KEY)) || {}; } catch { return PROG_MEM; } };
const progSave = p => { PROG_MEM = p; try { localStorage.setItem(PROG_KEY, JSON.stringify(p)); } catch {} };
const progTopic = (p, num) => (p[num] = Object.assign({ predict: {}, numeric: {}, tryit: {}, code: {}, fill: {}, qc: {}, pg: {} }, p[num] || {}));
const POS_KEY = COURSE.key + '-pos';
const posAll = () => { try { return JSON.parse(localStorage.getItem(POS_KEY)) || {}; } catch { return {}; } };
const posGet = num => posAll()[num] || {};
const posSet = (num, patch) => { const a = posAll(); a[num] = Object.assign(a[num] || {}, patch); try { localStorage.setItem(POS_KEY, JSON.stringify(a)); } catch {} };
/* open the question the student was on, else the first one not yet solved */
function startAt(nav, num, key, solved){
  const bs = nav.querySelectorAll('button'); if (!bs.length) return;
  let j = posGet(num)[key];
  if (!(j >= 0 && j < bs.length)){ j = [...bs.keys()].find(i => !(solved || {})[i]); if (j === undefined) j = 0; }
  bs[j].click();
}
const progGet = num => progTopic(progLoad(), num);
function progMark(num, part, j){
  const p = progLoad(), was = ACCESS.done(num, p); progTopic(p, num)[part][j] = 1;
  const now = ACCESS.done(num, p); if (now) p[num].passed = 1;
  progSave(p);
  if (now && !was) topicFinished(num); else SYNC.soon();
}
function progCode(num, key, code){ const p = progLoad(); const t = progTopic(p, num); if (code === undefined) return t.code[key]; t.code[key] = code; progSave(p); }
function progReset(num){ const p = progLoad(), keep = (p[num] || {}).passed; delete p[num]; if (keep) p[num] = { passed: 1 }; progSave(p); const a = posAll(); delete a[num]; try { localStorage.setItem(POS_KEY, JSON.stringify(a)); } catch {} }   // a finished topic stays finished, so later topics stay open
function markDone(nav, j){ const b = nav && nav.querySelectorAll('button')[j]; if (!b) return; b.classList.add('okd'); b.querySelector('.q').textContent = '✓'; }

/* ═════════ printing: worksheet, answer key, formula sheet ═════════ */
function printHtml(h){
  let area = document.getElementById('printArea');
  if (!area){ area = document.createElement('div'); area.id = 'printArea'; document.body.appendChild(area); }
  area.innerHTML = h;
  area.querySelectorAll(isTg() ? '.en' : '.tg').forEach(x => x.remove());
  document.body.classList.add('printing');
  const done = () => { document.body.classList.remove('printing'); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  window.print();
}
function printSheet(L, withAns){
  const strip = h => { const d = document.createElement('div'); d.innerHTML = h; d.querySelectorAll(isTg() ? '.en' : '.tg').forEach(x => x.remove()); return d.textContent; };
  const letters = 'abcdefgh', u = unitOf(L.num);
  let h = `<div class="ps-head"><div><b>${COURSE.code} · Unit ${u.id} · Topic ${L.num}: ${esc(L.title)}</b><br><span>${withAns ? 'Answer key (for the teacher)' : 'Worksheet'}</span></div>
    ${withAns ? '' : '<div class="ps-name">Name ____________________ &nbsp; Reg. no ____________ &nbsp; Date __________</div>'}</div>`;
  h += `<h2>A. Predict the output</h2><p class="ps-note">Read each program and write what it prints. Do not run it.</p>`;
  L.predict.forEach((q, j) => {
    h += `<div class="ps-q"><div class="ps-qh">Q${j + 1}. <span>${q.lv === 'a' ? 'Advanced' : 'Basic'}</span></div><pre>${esc(q.code)}</pre>
      <div class="ps-opts">${q.opts.map((o, k) => `<span>(${letters[k]}) ${esc(o)}</span>`).join('')}</div>
      ${withAns ? `<div class="ps-ans"><b>Answer: ${esc(q.ans)}.</b> ${strip(q.why)}</div>` : '<div class="ps-line">Answer: ______________</div>'}</div>`;
  });
  h += `<h2 class="ps-break">B. Calculate (show your working)</h2>`;
  (L.numeric || []).forEach((q, j) => {
    h += `<div class="ps-q"><div class="ps-qh">N${j + 1}. <span>${q.lv === 'a' ? 'Advanced' : 'Basic'}</span></div><div>${q.q}</div>
      ${withAns ? `<div class="ps-ans"><b>Answer: ${q.answer || q.ans}</b></div>${(q.steps || []).map(([w, t]) => `<div class="ps-note">${w} ${tex(t, false)}</div>`).join('')}` : '<div class="ps-box short"></div>'}</div>`;
  });
  h += `<h2 class="ps-break">C. Write the program</h2><p class="ps-note">Write the complete Python program for each task.</p>`;
  L.tryit.forEach((t, j) => {
    h += `<div class="ps-q"><div class="ps-qh">Task ${j + 1}. <span>${esc(t.label)}</span></div>${t.story ? `<p>${strip(t.story)}</p>` : ''}<p>${strip(t.task)}</p>
      ${t.input ? `<p class="ps-note">Test input: <code>${esc(t.input.replace(/\n/g, ' ⏎ '))}</code></p>` : ''}
      ${withAns ? `<pre>${esc(t.sol)}</pre>` : '<div class="ps-box"></div>'}</div>`;
  });
  if (L.exam){
    h += `<h2 class="ps-break">D. University questions</h2><p class="ps-note"><b>Part A</b> (2 marks each)</p>`;
    L.exam.partA.forEach((q, j) => { h += `<div class="ps-q"><div class="ps-qh">${j + 1}. ${q.q} <span>[${q.co}, ${q.k}]</span></div>${withAns ? `<div class="ps-ans">${q.a}</div>` : '<div class="ps-box short"></div>'}</div>`; });
    h += `<p class="ps-note"><b>Part B</b></p>`;
    L.exam.partB.forEach((q, j) => { h += `<div class="ps-q"><div class="ps-qh">${j + 1}. ${q.q} <span>[${q.marks} marks, ${q.co}, ${q.k}]</span></div>${withAns ? `<div class="ps-ans">${q.a}</div>` : ''}</div>`; });
  }
  printHtml(h);
}

function qnav(items, onPick){
  const nav = document.createElement('div'); nav.className = 'qnav';
  nav.innerHTML = items.map((x, j) => `<button data-j="${j}"><span class="q">${j + 1}</span>${x}</button>`).join('');
  nav.querySelectorAll('button').forEach(b => b.onclick = () => { nav.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); onPick(+b.dataset.j); });
  return nav;
}
/* run the tests of one coding task; each test may bring its own input (3rd item) */
async function checkTask(code, t, st){
  const groups = {};
  t.tests.forEach((tt, i) => { const inp = tt[2] !== undefined ? tt[2] : (t.input || ''); (groups[inp] = groups[inp] || []).push(i); });
  const ok = [], runs = {};
  for (const inp of Object.keys(groups)){
    const list = groups[inp].map(i => t.tests[i]), T = splitTests(list);
    const res = await PY.run(code, inp, { tests: T.py, onStatus: st });
    runs[inp] = res;
    groups[inp].forEach((i, k) => { ok[i] = T.check(res, k); });
  }
  return { ok, first: runs[t.input || ''] || Object.values(runs)[0] };
}

/* lessons are loaded one at a time, only when opened (the browser caches them by COURSE.ver) */
const READY = Object.keys(SUMMARY).map(Number).sort((a, b) => a - b);
const fileOf = num => COURSE.files.find(f => +f.split('-')[1] === num);
const loading = {};
function loadLesson(num){
  if (LESSONS.some(x => x.num === num)) return Promise.resolve();
  return loading[num] = loading[num] || new Promise(done => { const sc = document.createElement('script'); sc.src = 'lessons/' + fileOf(num) + '.js?v=' + COURSE.ver; sc.onload = sc.onerror = done; document.body.appendChild(sc); });
}
const storyLoading = {};
function loadStory(num){
  if (!(COURSE.stories || []).includes(num) || STORIES[num]) return Promise.resolve();
  return storyLoading[num] = storyLoading[num] || new Promise(done => { const sc = document.createElement('script'); sc.src = 'stories/s' + String(num).padStart(2, '0') + '.js?v=' + COURSE.ver; sc.onload = sc.onerror = done; document.body.appendChild(sc); });
}
/* "finish N more exercises in Topic X" */
function lockMsg(num){
  const pv = READY.filter(n => ACCESS.open(n)).pop(), left = Math.max(1, ACCESS.need(pv) - ACCESS.got(pv));   // the topic the student is on now
  if (pv !== ACCESS.prevOf(num)) return L2(`🔒 Topic ${num} is locked. Topics open one by one: finish <b>${left} more exercise${left === 1 ? '' : 's'}</b> in Topic ${pv} (${SUMMARY[pv].title}) first.`, `🔒 Topic ${num} lock-la irukku. Topics onnu onnaa dhaan open aagum: modhalla Topic ${pv} (${SUMMARY[pv].title})-la innum <b>${left} exercise${left === 1 ? '' : 's'}</b> mudinga.`);
  return L2(`🔒 Topic ${num} is locked. Finish <b>${left} more exercise${left === 1 ? '' : 's'}</b> in Topic ${pv} (${SUMMARY[pv].title}) to open it.`,
            `🔒 Topic ${num} lock-la irukku. Topic ${pv} (${SUMMARY[pv].title})-la innum <b>${left} exercise${left === 1 ? '' : 's'}</b> mudinga, appo dhaan idhu open aagum.`);
}
function toast(html, ok){
  document.querySelectorAll('.toast').forEach(t => t.remove());
  document.body.insertAdjacentHTML('beforeend', `<div class="toast${ok ? ' ok' : ''}">${html}<button class="linkbtn" aria-label="Close">×</button></div>`);
  const t = document.body.lastElementChild; t.querySelector('button').onclick = () => t.remove();
  setTimeout(() => t.remove(), 7000);
}
/* called once, when a topic first reaches the "done" mark */
function topicFinished(num){
  SYNC.now(); renderSide();
  const ch = ACCESS.chain(), free = ACCESS.free(num), pj = typeof PROJ === 'object' && PROJ.byAfter(num);
  const nx = free ? null : ch[ch.indexOf(num) + 1], after = nx && ch[ch.indexOf(nx) + 1];   // Unit 0 topics were open already: they open nothing new
  const pjMsg = pj ? L2(` 📦 The <b>Unit ${pj.unit} project</b> is open too (in the topic list).`, ` 📦 <b>Unit ${pj.unit} project</b>-um ippo open (topic list-la).`) : '';
  const peek = after ? L2(` Topic ${after} now shows 🔒 in the list.`, ` Topic ${after} ippo list-la 🔒-oda theriyum.`) : '';
  if (nx) toast(L2(`🎉 Topic ${num} done! <b>Topic ${nx}: ${SUMMARY[nx].title}</b> is open now.`, `🎉 Topic ${num} mudinjidhu! <b>Topic ${nx}: ${SUMMARY[nx].title}</b> ippo open.`) + peek + pjMsg, true);
  else if (free) toast(L2(`🎉 Topic ${num} done!`, `🎉 Topic ${num} mudinjidhu!`) + pjMsg, true);
  else toast(L2('🎉 You finished every topic!', '🎉 Ella topic-um mudichiteenga!'), true);
  document.querySelectorAll('.topicnav [data-go]').forEach(b => { if (ACCESS.open(+b.dataset.go)){ b.classList.remove('lockd'); b.textContent = b.textContent.replace('🔒 ', ''); } });
}
async function openLesson(num){
  if (!ACCESS.open(num)){ toast(lockMsg(num)); if (curLesson) return; num = READY.filter(n => ACCESS.open(n)).pop(); }
  const m0 = document.getElementById('main');
  if (!LESSONS.some(x => x.num === num) || ((COURSE.stories || []).includes(num) && !STORIES[num])){ if (!LESSONS.some(x => x.num === num)) m0.innerHTML = `<div class="card"><p>Loading Topic ${num}…</p></div>`; await Promise.all([loadLesson(num), loadStory(num)]); }
  if (!LESSONS.some(x => x.num === num)){ m0.innerHTML = `<div class="card"><h2>Could not load Topic ${num}</h2><p>Check your internet connection and reload the page.</p></div>`; return; }
  showLesson(num); SYNC.soon();
  const i = READY.indexOf(num); if (READY[i + 1]) setTimeout(() => loadLesson(READY[i + 1]), 3000);   // fetch the next topic quietly in the background
}
function showLesson(num){
  const L = LESSONS.find(x => x.num === num); curLesson = L; renderSide();
  try { localStorage.setItem(COURSE.key + '-last', String(num)); } catch {}
  window.scrollTo(0, 0);
  const u = unitOf(L.num), m = document.getElementById('main');
  const TABS = ['Learn', 'Maths lab', 'Run and trace', 'Practice', 'Try it yourself', 'Exam prep'];
  m.innerHTML = `<div class="thead"><div class="tinfo"><div class="crumb"><span class="lv">Unit ${u.id}</span><span class="lv a">${L.co || u.co}</span><span class="lv k">${L.k || u.k}</span> Topic ${L.num} of ${COURSE.total} ${LANGBTN} ${isTeacher() ? '<button class="unlockbtn on" id="unlockAll" title="Teacher mode is on: every topic is open. Click to lock again.">👩‍🏫 Teacher · lock again</button>' : '<button class="unlockbtn" id="unlockAll" title="Teachers: enter the PIN to open every topic">🔓 Unlock all</button>'}</div><h1 class="lt">${L.title}</h1>${(COURSE.hooks || {})[L.num] ? `<div class="lhook">${COURSE.hooks[L.num]}</div>` : ''}<p class="ls">${L.sub}</p></div>
     <div class="tstrip"><div class="tacts">${(COURSE.stories || []).includes(L.num) && !(COURSE.noShorts || []).includes(L.num) ? `<a class="shlink" href="shorts.html?topic=${L.num}" title="Short videos for this topic">📱 Shorts</a>` : ""}${typeof PROJ === 'object' ? PROJ.link(L.num) : ''}${typeof NOTES === 'object' ? NOTES.link(L.num) : ''}<button class="btn sm" id="pSheet">🖨 Worksheet</button><button class="btn sm" id="pKey">🔑 Answer key</button><button class="btn sm ghost" id="pReset" title="Reset my progress">↺ Reset</button></div>
       <div class="tprog"><span class="plab">${L2('Your progress', 'Unga progress')}</span><div class="meter"><span id="pbar"></span></div><b id="pct">0%</b></div>
       <div class="pstats" id="score"></div>
       <div class="lockmsg" id="pLock"></div></div></div>
   <div class="tabs" id="tabs">${TABS.map((t, i) => `<button data-t="${i}"><span class="tn">${i + 1}</span>${t}</button>`).join('')}</div>
   ${TABS.map((_, i) => `<section class="pane" id="p${i}"></section>`).join('')}`;
  const nNum = (L.numeric || []).length, nPg = typeof PLAYGROUND === 'object' ? PLAYGROUND.count(L.num) : 0;   // nPg: ML Playground challenges (Maths lab)
  const updateScore = () => {
    const g = progGet(L.num), c = o => Object.keys(o).length;
    const part = (label, got, total) => `<div class="st ${got === total ? 'full' : ''}"><b>${got}/${total}</b><span>${label}</span></div>`;
    const got = c(g.predict) + c(g.numeric) + c(g.tryit) + c(g.pg), all = L.predict.length + nNum + L.tryit.length + nPg;
    const pc = Math.round(got / all * 100);
    m.querySelector('#score').innerHTML = part('Predict', c(g.predict), L.predict.length) + part('Calculate', c(g.numeric), nNum) + part('Code', c(g.tryit), L.tryit.length) + (nPg ? part('Playground', c(g.pg), nPg) : '');
    m.querySelector('#pct').textContent = pc + '%'; m.querySelector('#pbar').style.width = pc + '%';
  };
  updateScore();
  const setPrint = () => {
    const teacher = isTeacher(), ok = teacher || !!progGet(L.num).unlocked;
    const sheet = m.querySelector('#pSheet'), key = m.querySelector('#pKey');
    sheet.disabled = !ok; sheet.title = ok ? '' : 'Open Exam prep (tab 6) to unlock';
    key.title = teacher ? 'Print the answer key' : 'Teachers only: needs the teacher PIN';
    key.innerHTML = teacher ? '🔑 Answer key' : '🔒 Answer key';
    m.querySelector('#pLock').innerHTML = teacher ? '👩‍🏫 Teacher mode is on in this tab' : (ok ? 'The answer key needs the teacher PIN' : '🔒 Worksheet unlocks at Exam prep (tab 6) · answer key: teacher PIN');
  };
  const unlockPrint = () => { const p = progLoad(); const t = progTopic(p, L.num); if (!t.unlocked){ t.unlocked = 1; progSave(p); setPrint(); } };
  setPrint();
  m.querySelector('#pSheet').onclick = () => printSheet(L, false);
  m.querySelector('#pKey').onclick = () => askTeacherPin(() => { setPrint(); printSheet(L, true); });
  m.querySelector('#unlockAll').onclick = () => isTeacher() ? lockAgain() : askTeacherPin(() => { showLesson(L.num); toast('👩‍🏫 Teacher mode: every topic and the answer keys are open on this device.', true); }, 'Teachers only. Enter the PIN to open every topic and the answer keys on this device.');
  m.querySelector('#pReset').onclick = () => { if (confirm('Clear your saved answers and code for this topic?')){ progReset(L.num); openLesson(L.num); } };
  const tabs = [...m.querySelectorAll('#tabs button')];
  const showTab = i => { tabs.forEach((b, j) => b.classList.toggle('on', i === j)); TABS.forEach((_, j) => m.querySelector('#p' + j).classList.toggle('on', i === j)); m.querySelectorAll('.CodeMirror').forEach(c => c.CodeMirror.refresh()); window.scrollTo(0, 0); if (i === 5) unlockPrint(); posSet(L.num, { tab: i }); };
  tabs.forEach((b, i) => b.onclick = () => showTab(i));
  const next = (i, label) => `<div class="topicnav"><span></span><button class="btn pri" data-next="${i}">${label} ▶</button></div>`;
  const wireNext = pane => pane.querySelectorAll('[data-next]').forEach(b => b.onclick = () => showTab(+b.dataset.next));

  /* 1 Learn: slides, each may carry a step-by-step derivation */
  const p0 = m.querySelector('#p0');
  p0.innerHTML = `<div class="slide" id="slide"></div><div class="deckbar"><button class="btn" id="sPrev">◀ Previous</button><div class="dots" id="dots"></div><button class="btn pri" id="sNext">Next ▶</button></div>`;
  const SL = STORIES[L.num] || {};
  const recapCard = () => {
    const items = SL.recap || L.slides.filter(x => /new word|algorithm/i.test(x.k)).map(x => x.t).slice(0, 6);
    return items.length ? `<div class="lrecap"><h4>✅ ${L2('What you learnt in this topic', 'Indha topic-la neenga kathukkittadhu')}</h4><ul>${items.map(x => `<li>✓ ${x}</li>`).join('')}</ul></div>` : '';
  };
  const pos0 = posGet(L.num);
  let k = pos0.slide >= 0 && pos0.slide < L.slides.length ? pos0.slide : 0, stopAnim = null;
  const draw = () => {
    posSet(L.num, { slide: k });
    if (stopAnim) stopAnim(); stopAnim = null;
    const s = L.slides[k], el = p0.querySelector('#slide');
    el.className = 'slide' + (s.real ? ' real' : '') + (s.derive ? ' deriv' : '');
    const one = (SL.one || [])[k], lastS = k === L.slides.length - 1;
    el.innerHTML = `${s.help ? `<span class="mh-corner">${LANGBTN}<button class="mh-btn" id="sMath">∑ Explain the maths</button></span>` : ''}<div class="kick">${s.k}</div><h2>${s.t}</h2>${one ? `<div class="one1">💡 <b>${L2('In one line:', 'Ore line-la:')}</b> ${one}</div>` : ''}${L2b(s.b, s.tb)}${s.derive ? '<div class="dhost"></div>' : ''}${s.after || ''}${s.check ? '<div class="qchost"></div>' : ''}${lastS ? recapCard() : ''}<div class="pn">${k + 1} / ${L.slides.length}</div>`;
    if (s.help) el.querySelector('#sMath').onclick = () => openMath(s.help, s.t, 'learn');
    const sk = k;
    if (s.check) quickCheck(el.querySelector('.qchost'), s.check, (progGet(L.num).qc || {})[sk], () => { const p = progLoad(); progTopic(p, L.num).qc[sk] = 1; progSave(p); });
    if (s.derive){ const dg = s.derive.tg || {}; MK.derive(el.querySelector('.dhost'), s.derive.steps.map(([w, t], i) => [L2(w, (dg.steps || [])[i]), t]), L2(s.derive.title, dg.title)); }
    el.querySelectorAll('[data-anim]').forEach(a => { const fn = (L.anims && L.anims[a.dataset.anim]) || ANIMS[a.dataset.anim]; if (fn) stopAnim = fn(a); });
    p0.querySelector('#dots').innerHTML = L.slides.map((_, j) => `<span class="${j === k ? 'on' : ''}" data-j="${j}" title="${esc(L.slides[j].t)}"></span>`).join('');
    p0.querySelectorAll('#dots span').forEach(d => d.onclick = () => { k = +d.dataset.j; draw(); });
    p0.querySelector('#sPrev').disabled = k === 0;
    p0.querySelector('#sNext').textContent = k < L.slides.length - 1 ? 'Next ▶' : 'Go to the Maths lab ▶';
  };
  if (SL.scenes) STORY.mount(p0, SL, { voiceId: 's' + String(L.num).padStart(2, '0'), badge: `🎬 Unit ${u.id} · EP ${L.num - COURSE.units.slice(0, COURSE.units.indexOf(u)).reduce((s, x) => s + x.topics.length, 0)}`, brand: COURSE.short, seen: !!pos0.story, onPlay: () => posSet(L.num, { story: 1 }), onDone: () => { k = 0; draw(); p0.querySelector('#slide').scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  p0.querySelector('#sPrev').onclick = () => { if (k > 0){ k--; draw(); } };
  p0.querySelector('#sNext').onclick = () => { if (k < L.slides.length - 1){ k++; draw(); } else showTab(1); };
  draw();

  /* 2 Maths lab: interactive graphs, sliders and a "solve it by hand" calculator */
  const p1 = m.querySelector('#p1');
  p1.innerHTML = `<p class="intro">${L2('Play with the maths. Move the <b>sliders</b>, type your <b>own numbers</b>, and watch every step of the formula being filled in. This is the working you write in the exam.', 'Maths-oda vilaiyaadunga. <b>Sliders</b>-a nagatthunga, <b>unga numbers</b> type pannunga, formula-voda ovvoru step-um fill aagradha paarunga. Idhu dhaan exam-la ezhudhura working.')}</p>${nPg ? `<p class="intro">${L2(`The last tool, <b>🎮 ML Playground</b>, trains a real model on 100 points: ${nPg} short challenges where you predict first, then try. They count towards finishing the topic.`, `Kadaisi tool <b>🎮 ML Playground</b> 100 points-la oru nijamaana model-a train pannum: ${nPg} chinna challenges, modhalla predict, appuram try. Ivaiyum topic mudikka count aagum.`)}</p>` : ''}`;
  const mlBox = document.createElement('div'); let stopLab = null;
  const LAB = (L.mathlab || []).concat(nPg ? [PLAYGROUND.tool(L.num, { done: () => progGet(L.num).pg, mark: i => { progMark(L.num, 'pg', i); updateScore(); } })] : []);   // 🎮 ML Playground comes last
  p1.appendChild(qnav(LAB.map(w => w.t), j => {
    if (stopLab) stopLab(); stopLab = null;
    const w = LAB[j];
    const it = w.intro, g = (it && it.tg) || {};
    const intro = it ? `<div class="mlintro"><div class="mlword">${it.word}</div><div class="mli3"><div><h5>${L2('🙂 What it is (easy)', '🙂 Idhu enna? (easy-aa)')}</h5><p>${L2(it.plain, g.plain)}</p></div><div><h5>${L2('∑ In maths', '∑ Maths-la')}</h5><p>${L2(it.maths, g.maths)}</p></div><div><h5>${L2('🤖 In machine learning', '🤖 ML-la epdi use aagudhu')}</h5><p>${L2(it.ml, g.ml)}</p></div></div>${it.eg ? `<div class="mleg"><b>${L2('Example:', 'Udhaaranam:')}</b> ${L2(it.eg, g.eg)}</div>` : ''}<div class="mlnow">${L2('Now see it on the graph ↓', 'Ippo graph-la paarkalaam ↓')}</div></div>` : '';
    mlBox.innerHTML = `<div class="card"><div class="qhrow"><h3>${w.t}</h3><span class="qhr">${LANGBTN}${w.tag ? `<span class="lv a">${w.tag}</span>` : ''}</span></div>${intro}<p><b>${L2('How to use it:', 'Epdi use pannanum:')}</b> ${L2(w.say, w.say_tg)}</p><div class="mlhost"></div></div>`;
    stopLab = w.widget(mlBox.querySelector('.mlhost')) || null;
  }));
  p1.appendChild(mlBox); if (LAB.length) p1.querySelector('.qnav button').click();
  p1.insertAdjacentHTML('beforeend', next(2, 'Run and trace the code')); wireNext(p1);

  /* 3 Run and trace */
  const p2 = m.querySelector('#p2');
  p2.innerHTML = `<p class="intro">${L2('<b>Run</b> shows the output (and any plot). <b>Trace step by step</b> runs one line at a time: watch the highlighted line, the lists, dictionaries and variables change, with an explanation of every step. The numbers match the working in the Maths lab. Examples with ⌨ read data typed by the user with <code>input()</code>: typed values show in <span class="typed">green</span>.', '<b>Run</b> output-a (plot irundha adhaiyum) kaattum. <b>Trace step by step</b> oru line oru line-aa run pannum: highlight aana line, lists, dictionaries, variables maaradha paarunga, ovvoru step-ukkum vilakkam irukku. Numbers Maths lab working-oda match aagum. ⌨ irukura examples <code>input()</code>-la user type panna data-va padikkum: type panna values <span class="typed">green</span>-la theriyum.')}</p>`;
  if (L.bridge) p2.insertAdjacentHTML('beforeend', `<details class="bridgebox"><summary>🔗 ${L2('Maths ↔ code: which line of Python is which part of the formula', 'Maths ↔ code: formula-voda endha part endha Python line')}</summary>${L.bridge}</details>`);
  const exBox = document.createElement('div');
  p2.appendChild(qnav(L.examples.map(e => e.t + (e.input ? ' ⌨' : '')), j => {
    const e = L.examples[j];
    exBox.innerHTML = `<div class="card"><div class="qhrow"><div class="qt"><h3>Example ${j + 1} · ${e.t}</h3>${e.kind ? `<span class="lv ${e.input ? 'a' : ''}">${e.input ? '⌨ ' : '📌 '}${e.kind}</span>` : ''}</div>${e.help ? '<button class="mh-btn">∑ Explain the maths</button>' : ''}</div><p>${L2(e.say, e.say_tg)}</p>${e.story ? `<p>${L2(e.story, e.story_tg)}</p>` : ''}${e.table || ''}${e.vars ? `<div class="vtab"><div class="vth">📋 ${L2('The variables in this code: what each one is, and how we get it', 'Indha code-la irukura variables: ovvonnum enna, epdi kidaikkudhu')}</div><table class="t"><tr><th>Variable</th><th>${L2('What it is', 'Idhu enna')}</th><th>${L2('How we get it', 'Epdi kidaikkudhu')}</th><th>${L2('In the hand working', 'Hand working-la')}</th></tr>${e.vars.map(([a, b, c, d], vi) => { const vt = (e.vars_tg || [])[vi] || []; return `<tr><td><code>${a}</code></td><td>${L2(b, vt[0])}</td><td>${L2(c, vt[1])}</td><td>${d || ''}</td></tr>`; }).join('')}</table></div>` : ''}${e.help && e.help.steps ? `<details class="byhand"><summary>📝 ${L2('The same problem solved by hand (compare with the trace)', 'Adhe problem kaila solve panniyadhu (trace-oda compare pannunga)')}</summary><ol class="mh-steps">${e.help.steps.map(([w2, t2], j) => `<li><div class="mh-st">${L2(w2, ((e.help.tg || {}).steps || [])[j])}</div>${t2 ? `<div class="mh-sm">${tex(t2)}</div>` : ''}</li>`).join('')}</ol>${e.help.answer ? `<div class="mh-ans">${L2(e.help.answer, (e.help.tg || {}).answer)}</div>` : ''}</details>` : ''}<div class="rb"></div></div>`;
    if (e.help) exBox.querySelector('.mh-btn').onclick = () => openMath(e.help, e.t, 'run');
    runBlock(exBox.querySelector('.rb'), e.code, e.input);
  }));
  p2.appendChild(exBox); p2.querySelector('.qnav button').click();
  p2.insertAdjacentHTML('beforeend', next(3, 'Practice')); wireNext(p2);

  /* 4 Practice: predict the output + calculate (numeric answers, checked) */
  const p3 = m.querySelector('#p3');
  p3.innerHTML = `<h3 class="psec">A. ${L2('Predict the output', 'Output enna nu guess pannunga')}</h3><p class="intro">${L2('Read the code and decide what it prints <b>before</b> you choose an answer.', 'Code-a padichu, answer choose panradhukku <b>munnaadi</b> enna print aagum nu yosinga.')} ${LANGBTN}</p>`;
  const prBox = document.createElement('div');
  const traps = SL.traps || [];
  p3.appendChild(qnav(L.predict.map((q, j) => (q.lv === 'a' ? 'Advanced' : 'Basic') + (traps.includes(j) ? '<span class="trp" title="Interview trap">⚠</span>' : '')), j => {
    const q = L.predict[j];
    prBox.innerHTML = `<div class="card"><div class="qhrow"><h3>Question ${j + 1}</h3><span>${traps.includes(j) ? `<span class="lv trap" title="A favourite interview question: most people get it wrong">⚠ Interview trap</span> ` : ''}<span class="lv ${q.lv === 'a' ? 'a' : ''}">${q.lv === 'a' ? 'Advanced' : 'Basic'}</span></span></div><pre class="cb">${esc(q.code)}</pre><p><b>${L2('What does it print?', 'Enna print aagum?')}</b></p><div class="opts">${q.opts.map(o => `<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="why note"><b>Answer: ${esc(q.ans)}.</b> ${L2(q.why, q.why_tg)}</div></div>`;
    posSet(L.num, { pr: j });
    if (progGet(L.num).predict[j]){ prBox.querySelectorAll('.opts button').forEach(b => { if (b.dataset.o === q.ans) b.classList.add('ok'); }); prBox.querySelector('.why').classList.add('on'); }
    prBox.querySelectorAll('.opts button').forEach(b => b.onclick = () => { prBox.querySelectorAll('.opts button').forEach(x => x.classList.remove('ok', 'no')); b.classList.add(b.dataset.o === q.ans ? 'ok' : 'no'); if (b.dataset.o === q.ans){ prBox.querySelector('.why').classList.add('on'); progMark(L.num, 'predict', j); markDone(prNav, j); updateScore(); } else { prBox.querySelector('.why').classList.remove('on'); } });
  }));
  const prNav = p3.lastElementChild;
  p3.appendChild(prBox); startAt(prNav, L.num, 'pr', progGet(L.num).predict); Object.keys(progGet(L.num).predict).forEach(j => markDone(prNav, +j));
  if (nNum){
    p3.insertAdjacentHTML('beforeend', `<h3 class="psec">B. ${L2('Calculate', 'Calculate pannunga')}</h3><p class="intro">${L2('Work it out on paper (or in the Maths lab), then type the number. Answers are checked to 3 decimal places; you may type a fraction like <code>9/14</code>. Stuck? Use the hint, then <b>Show the working</b>.', 'Paper-la (illa Maths lab-la) solve panni number-a type pannunga. 3 decimal places varaikkum check aagum; <code>9/14</code> maadhiri fraction-um type pannalaam. Maattikitta? Hint paarunga, appuram <b>Show the working</b>.')}</p>`);
    const nuBox = document.createElement('div');
    p3.appendChild(qnav(L.numeric.map(q => q.lv === 'a' ? 'Advanced' : 'Basic'), j => {
      const q = L.numeric[j];
      nuBox.innerHTML = `<div class="card"><div class="qhrow"><h3>Calculation ${j + 1}</h3><span class="lv ${q.lv === 'a' ? 'a' : ''}">${q.lv === 'a' ? 'Advanced' : 'Basic'}</span></div><div class="nq">${L2(q.q, (q.tg || {}).q)}</div>
        <div class="numrow"><input class="numin" inputmode="decimal" autocomplete="off" placeholder="your answer"><span class="unit">${q.unit || ''}</span><button class="btn pri" data-n="check">✓ Check</button><button class="btn ghost" data-n="hint">💡 Hint</button><button class="btn ghost" data-n="work">📝 Show the working</button></div>
        <div class="numfb" data-n="fb"></div><div class="note" data-n="hintbox" hidden>${L2(q.hint || '', (q.tg || {}).hint)}</div>
        <div class="workbox" data-n="workbox" hidden><ol class="mh-steps">${(q.steps || []).map(([w, t], si2) => `<li><div class="mh-st">${L2(w, ((q.tg || {}).steps || [])[si2])}</div>${t ? `<div class="mh-sm">${tex(t)}</div>` : ''}</li>`).join('')}</ol><div class="mh-ans">Answer: ${L2(q.answer || q.ans, (q.tg || {}).answer)}</div></div></div>`;
      const n = k2 => nuBox.querySelector(`[data-n="${k2}"]`), inp = nuBox.querySelector('.numin');
      const check = () => {
        const v = MK.readNum(inp.value), fb = n('fb');
        if (!Number.isFinite(v)){ fb.className = 'numfb no'; fb.innerHTML = L2('Type a number, for example 0.940 or 9/14.', 'Oru number type pannunga, udhaaranam 0.940 illa 9/14.'); return; }
        if (MK.close(v, q.ans, q.tol)){ fb.className = 'numfb ok'; fb.innerHTML = `✓ ${L2('Correct', 'Correct-u!')}: <b>${L2(q.answer || q.ans, (q.tg || {}).answer)}</b>`; progMark(L.num, 'numeric', j); markDone(nuNav, j); updateScore(); }
        else { fb.className = 'numfb no'; fb.innerHTML = `✗ ${L2(`Not yet: ${esc(MK.nice(v))} is not right.`, `Innum illa: ${esc(MK.nice(v))} correct illa.`)} ${q.trap && q.trap(v) ? L2(q.trap(v), q.tg && q.tg.trap) : L2('Check each step, or open the hint.', 'Ovvoru step-um check pannunga, illa hint open pannunga.')}`; }
      };
      n('check').onclick = check; inp.onkeydown = e => { if (e.key === 'Enter') check(); };
      posSet(L.num, { nu: j });
      if (progGet(L.num).numeric[j]){ inp.value = MK.nice(q.ans); n('fb').className = 'numfb ok'; n('fb').innerHTML = `✓ ${L2('You solved this earlier', 'Idha munnaadiye solve panniteenga')}: <b>${L2(q.answer || q.ans, (q.tg || {}).answer)}</b>`; }
      n('hint').onclick = () => { n('hintbox').hidden = false; };
      n('work').onclick = () => { n('workbox').hidden = !n('workbox').hidden; };
    }));
    const nuNav = p3.lastElementChild;
    p3.appendChild(nuBox); startAt(nuNav, L.num, 'nu', progGet(L.num).numeric); Object.keys(progGet(L.num).numeric).forEach(j => markDone(nuNav, +j));
  }
  if ((L.fill || []).length){
    p3.insertAdjacentHTML('beforeend', `<h3 class="psec">C. ${L2('Fill in the working', 'Working-a fill pannunga')}</h3><p class="intro">${L2('The exam working, one box at a time. Type the number for each step and press ✓. The next box opens only when this one is right, so you find out <b>exactly</b> which step you got wrong.', 'Exam working, oru box oru box-aa. Ovvoru step-ukkum number type panni ✓ press pannunga. Indha box correct aanaa dhaan adutha box open aagum, so <b>endha step</b>-la thappu nu sariyaa therinjidum.')}</p>`);
    const fiBox = document.createElement('div');
    p3.appendChild(qnav(L.fill.map(f => f.lv === 'a' ? 'Advanced' : 'Basic'), j => {
      const f = L.fill[j], g = f.tg || {};
      fiBox.innerHTML = `<div class="card"><div class="qhrow"><h3>${L2(f.t, g.t)}</h3><span class="lv ${f.lv === 'a' ? 'a' : ''}">${f.lv === 'a' ? 'Advanced' : 'Basic'}</span></div><div class="nq">${L2(f.q, g.q)}</div>
        <ol class="fillst">${f.steps.map((st, i) => `<li data-i="${i}" class="${i ? 'locked' : ''}"><div class="fl">${L2(st.l, (g.steps || [])[i])}</div><div class="frow">${st.pre ? `<span class="fpre">${tex(st.pre, false)}</span>` : ''}<input class="numin" inputmode="decimal" autocomplete="off" placeholder="?" ${i ? 'disabled' : ''}><button class="btn sm" data-f="ok" ${i ? 'disabled' : ''}>✓</button><span class="ffb"></span></div></li>`).join('')}</ol>
        <div class="mh-ans" data-f="done" hidden>🎉 ${L2('Every step is right!', 'Ella steps-um correct!')} ${L2(f.answer, g.answer)}</div></div>`;
      const lis = [...fiBox.querySelectorAll('.fillst li')];
      lis.forEach((li, i) => {
        const st = f.steps[i], inp = li.querySelector('input'), btn = li.querySelector('[data-f="ok"]'), fb = li.querySelector('.ffb');
        const check = () => {
          const v = MK.readNum(inp.value);
          if (!Number.isFinite(v)){ fb.className = 'ffb no'; fb.innerHTML = L2('Type a number.', 'Oru number type pannunga.'); return; }
          if (MK.close(v, st.ans, st.tol ?? 0.0015)){
            fb.className = 'ffb ok'; fb.innerHTML = '✓'; li.classList.add('ok'); inp.disabled = true; btn.disabled = true;
            const nx = lis[i + 1];
            if (nx){ nx.classList.remove('locked'); nx.querySelector('input').disabled = false; nx.querySelector('[data-f="ok"]').disabled = false; nx.querySelector('input').focus(); }
            else { fiBox.querySelector('[data-f="done"]').hidden = false; progMark(L.num, 'fill', j); markDone(fiNav, j); }
          } else { fb.className = 'ffb no'; fb.innerHTML = `✗ ${L2(st.hint, (g.hints || [])[i])}`; }
        };
        btn.onclick = check; inp.onkeydown = e => { if (e.key === 'Enter') check(); };
      });
      posSet(L.num, { fi: j });
      if ((progGet(L.num).fill || {})[j]){
        lis.forEach((li, i) => { const inp = li.querySelector('input'); inp.value = MK.nice(f.steps[i].ans); inp.disabled = true; li.querySelector('[data-f="ok"]').disabled = true; li.classList.remove('locked'); li.classList.add('ok'); const fb = li.querySelector('.ffb'); fb.className = 'ffb ok'; fb.innerHTML = '✓'; });
        fiBox.querySelector('[data-f="done"]').hidden = false;
      }
    }));
    const fiNav = p3.lastElementChild;
    p3.appendChild(fiBox); startAt(fiNav, L.num, 'fi', progGet(L.num).fill); Object.keys(progGet(L.num).fill || {}).forEach(j => markDone(fiNav, +j));
  }
  p3.insertAdjacentHTML('beforeend', next(4, 'Write your own code')); wireNext(p3);

  /* 5 Try it yourself (coding tasks; the last ones are real-world problems) */
  const p4 = m.querySelector('#p4');
  p4.innerHTML = `<p class="intro">${L2('Write the code yourself. <b>Run and check</b> runs it and tests your answer (the checks also call your functions with other numbers). <b>🔍 Trace step by step</b> runs <b>your</b> code one line at a time, so you can find mistakes. Tasks get harder from left to right; the last ones are real-world problems.', 'Code-a neengale ezhudhunga. <b>Run and check</b> run panni unga answer-a test pannum (vera numbers-oda kooda unga functions-a call pannum). <b>🔍 Trace step by step</b> <b>unga</b> code-a oru line oru line-aa run pannum, so mistakes kandupidikkalaam. Left-la irundhu right pogum bodhu tasks kashtam aagum; kadaisi tasks real-world problems.')}${L.tryit.some(t => t.label === 'Bug hunt') ? ' ' + L2('The <b>🐞 Bug hunt</b> gives you code that runs but gives a wrong answer, like a real mistake at work: find the wrong line and fix it.', '<b>🐞 Bug hunt</b> run aagura aana thappaana answer kudukkura code-a kudukkum, velai-la nadakkura real mistake maadhiri: thappaana line-a kandupidichu fix pannunga.') : ''} ${LANGBTN}</p>`;
  const trBox = document.createElement('div');
  const isBug = t => t.label === 'Bug hunt';
  p4.appendChild(qnav(L.tryit.map(t => isBug(t) ? '🐞 Bug hunt' : t.label), j => {
    const t = L.tryit[j], bug = isBug(t);
    trBox.innerHTML = `<div class="card${bug ? ' bugcard' : ''}"><div class="qhrow"><h3>Task ${j + 1}${t.title ? ' · ' + t.title : ''}</h3><span class="lv ${bug ? 'bug' : /Challenge|Real|Project/.test(t.label) ? 'a' : ''}">${bug ? '🐞 Bug hunt' : t.label}</span></div>${bug ? `<div class="bugrule">${L2('🐞 This code <b>runs without an error</b>, but its answer is <b>wrong</b>. Run it, compare the output with the story, find the line that is wrong and fix it. Do not rewrite everything.', '🐞 Indha code <b>error illaama run aagudhu</b>, aana answer <b>thappu</b>. Run panni, output-a story-oda compare panni, thappaana line-a kandupidichu fix pannunga. Ellaathaiyum thirumba ezhudha vendaam.')}</div>` : ''}${t.story ? `<p>${L2(t.story, (t.tg || {}).story)}</p>` : ''}${t.table || ''}<p class="task">${L2(t.task, (t.tg || {}).task)}</p>${t.tg && t.tg.plan ? `<div class="note tg"><b>🧭 Epdi start pannalaam:</b> ${t.tg.plan}</div>` : ''}<div class="te"></div>${t.input ? `<div class="inbox"><label>⌨ Input: what the user types, one line per input() (Run uses this box; Run and check uses the test input)</label><textarea data-k="in" data-b="in" rows="3" spellcheck="false">${esc(t.input)}</textarea></div>` : ''}
      <div class="runbar">${t.input ? '<button class="btn" data-k="run" data-b="run">▶ Run</button>' : ''}<button class="btn pri" data-k="check" data-b="check">✓ Run and check</button>${TRACE_BTN}<span class="grow"></span><button class="btn ghost" data-k="hint">💡 Hint</button><button class="btn ghost" data-k="reset" data-b="reset">↺ Start again</button></div>
      ${TRACE_BAR}<div data-b="trv"></div>
      <div class="outlab">Output</div><div class="out" data-k="out" data-b="out">Write your code, then press Run and check.</div><div data-k="alerts"></div><ul class="tests">${t.tests.map(([l]) => `<li>${l}</li>`).join('')}</ul>
      <div class="note" data-k="hintbox" hidden>${L2(t.hint, (t.tg || {}).hint)}</div>${bug && t.why ? `<div class="bugwhy" data-k="why" hidden><b>${L2('🐞 Bug fixed! What was wrong, and why it matters in ML:', '🐞 Bug fix aachu! Enna thappu, ML-la adhu yen mukkiyam:')}</b> ${L2(t.why, (t.tg || {}).why)}</div>` : ''}<details class="sol"><summary>Show a solution</summary><pre class="cb">${esc(t.sol)}</pre></details></div>`;
    const cm = editor(trBox.querySelector('.te'), progCode(L.num, 'tryit' + j) || t.starter, 'my_answer.py');
    cm.on('change', () => progCode(L.num, 'tryit' + j, cm.getValue()));
    attachTracer(cm, k2 => trBox.querySelector(`[data-b="${k2}"]`), () => (t.input ? trBox.querySelector('[data-k="in"]').value : ''));
    const q = k2 => trBox.querySelector(`[data-k="${k2}"]`);
    q('check').onclick = () => busy([q('check'), q('run'), trBox.querySelector('[data-b="trace"]')], 'Checking…', async st => {
      const { ok, first } = await checkTask(cm.getValue(), t, st);
      q('out').innerHTML = fmtRes(first);
      let all = true;
      trBox.querySelectorAll('.tests li').forEach((li, i) => { all = all && ok[i]; li.className = ok[i] ? 'ok' : 'no'; li.textContent = (ok[i] ? '✓ ' : '✗ ') + t.tests[i][0]; });
      const al = all ? [] : alertsFor(cm.getValue(), first, L);
      q('alerts').innerHTML = al.length ? `<div class="alertbox"><b>🔎 ${L2('A common mistake spotted in your code:', 'Unga code-la oru common mistake kandupidichen:')}</b><ul>${al.map(x => `<li>${x}</li>`).join('')}</ul></div>` : '';
      if (all){ markDone(trNav, j); progMark(L.num, 'tryit', j); updateScore(); if (q('why')) q('why').hidden = false; if (bug) renderSide(); }
    });
    if (t.input) q('run').onclick = () => busy([q('run'), q('check')], 'Running…', async st => { q('out').innerHTML = fmtRes(await PY.run(cm.getValue(), q('in').value, { onStatus: st })); });
    q('hint').onclick = () => { q('hintbox').hidden = false; };
    q('reset').onclick = () => cm.setValue(t.starter);
    posSet(L.num, { tr: j });
    if (progGet(L.num).tryit[j]){ if (q('why')) q('why').hidden = false; trBox.querySelectorAll('.tests li').forEach((li, i) => { li.className = 'ok'; li.textContent = '✓ ' + t.tests[i][0]; }); q('out').textContent = L2('✓ You solved this task earlier. Your code is saved above.', '✓ Indha task-a munnaadiye solve panniteenga. Unga code mela save aagi irukku.'); }
  }));
  const trNav = p4.lastElementChild;
  p4.appendChild(trBox); startAt(trNav, L.num, 'tr', progGet(L.num).tryit); Object.keys(progGet(L.num).tryit).forEach(j => markDone(trNav, +j));
  p4.insertAdjacentHTML('beforeend', next(5, 'Exam prep')); wireNext(p4);

  /* 6 Exam prep: university-style questions with model answers */
  const p5 = m.querySelector('#p5');
  if (L.exam){
    const qa = (q, j, part) => `<div class="card exq"><div class="qhrow"><h3>Q${j + 1}. ${q.q}${q.tg && q.tg.q ? `<div class="tg exqtg">🗣 ${q.tg.q}</div>` : ''}</h3><span class="tags">${q.marks ? `<span class="lv">${q.marks} marks</span>` : '<span class="lv">2 marks</span>'}<span class="lv a">${q.co}</span><span class="lv k">${q.k}</span></span></div>
      <button class="btn sm" data-ans>👁 Show the model answer</button><div class="model" hidden>${q.tg && q.tg.a ? `<div class="tg exexp"><b>🗣 Thanglish-la purinjukkonga:</b> ${q.tg.a}<div class="stepinfo">Exam-la keezha irukura English answer maadhiri dhaan ezhudhanum.</div></div>` : ''}${q.a}</div></div>`;
    p5.innerHTML = `<p class="intro">${L2('Questions in the style of the end-semester exam. Try each one on paper <b>first</b>, then open the model answer and compare. Part B answers show the full working and how marks are usually given.', 'End-semester exam style questions. Ovvonnaiyum <b>modhalla</b> paper-la try pannunga, appuram model answer open panni compare pannunga. Thanglish-la question artham-um answer plan-um irukku; aana exam-la English-la dhaan ezhudhanum, so English model answer-um keezha irukku.')} ${LANGBTN}</p>
      <h3 class="psec">Part A · short answers (2 marks)</h3>${L.exam.partA.map((q, j) => qa(q, j, 'A')).join('')}
      <h3 class="psec">Part B · long answers</h3>${L.exam.partB.map((q, j) => qa(q, j, 'B')).join('')}`;
    p5.querySelectorAll('[data-ans]').forEach(b => b.onclick = () => { const md = b.nextElementSibling; md.hidden = !md.hidden; b.textContent = md.hidden ? '👁 Show the model answer' : '🙈 Hide the model answer'; });
  } else p5.innerHTML = '<p class="intro">Exam questions for this topic are coming soon.</p>';
  const at = READY.indexOf(L.num), nm = n => n && { num: n, title: SUMMARY[n].title };
  const prevL = nm(READY[at - 1]), nextL = nm(READY[at + 1]);
  p5.insertAdjacentHTML('beforeend', `<div class="topicnav">${prevL ? `<button class="btn" data-go="${prevL.num}">◀ Topic ${prevL.num}: ${prevL.title}</button>` : '<span></span>'}${nextL ? `<button class="btn pri${ACCESS.open(nextL.num) ? '' : ' lockd'}" data-go="${nextL.num}">${ACCESS.open(nextL.num) ? '' : '🔒 '}Next topic ${nextL.num}: ${nextL.title} ▶</button>` : ''}</div>`);
  p5.querySelectorAll('[data-go]').forEach(b => b.onclick = () => openLesson(+b.dataset.go));
  const t0 = posGet(L.num).tab; showTab(t0 >= 0 && t0 < TABS.length ? t0 : 0);
}

/* ═════════ start: load Python in the background, then the lesson files ═════════ */
document.title = COURSE.short + ' · ' + COURSE.code + ' Student Lab';
PY.start();
window.addEventListener('DOMContentLoaded', () => {   // wait for mathkit.js (loaded after this file) before opening a lesson
  /* phones: the topic list is a menu that slides in from the left */
  document.body.insertAdjacentHTML('afterbegin', `<div class="mbar"><button class="mbtn" id="mTopics" aria-label="Show the topics">☰ Topics</button><a class="mhome" href="index.html">${COURSE.code} · ${COURSE.short}</a><button class="mbtn" id="mForm" aria-label="Formula sheet">📐</button></div><div class="mscrim" id="mScrim"></div>`);
  document.getElementById('mTopics').onclick = () => document.body.classList.toggle('sideopen');
  document.getElementById('mScrim').onclick = () => document.body.classList.remove('sideopen');
  document.getElementById('mForm').onclick = () => openFormulaSheet();
  renderSide();
  if (!READY.length) { document.getElementById('main').innerHTML = '<div class="card"><h2>Lessons are coming soon</h2><p>No lesson files were found yet.</p></div>'; return; }
  let last = NaN; try { last = Number(localStorage.getItem(COURSE.key + '-last')); } catch {}
  const askT = Number(new URLSearchParams(location.search).get('topic'));
  if (READY.includes(askT)) last = askT;
  try { if (localStorage.getItem('ml-lab-projector')) setProjector(true); } catch {}
  if (!READY.includes(last) || !ACCESS.open(last)) last = ACCESS.nexts()[0] || READY.filter(n => ACCESS.open(n)).pop();   // a new student starts at Topic 1
  if (READY.includes(askT) && !ACCESS.open(askT)) setTimeout(() => toast(lockMsg(askT)), 400);
  const qs = new URLSearchParams(location.search), csvAsk = qs.get('csv');                   // lab.html?project=u0, lab.html?csv=u0 (📂 own data)
  const askP = typeof PROJ === 'object' ? PROJ.meta(qs.get('project') || csvAsk) : null;
  const askN = typeof NOTES === 'object' && !askP ? NOTES.meta(qs.get('notes')) : null;           // lab.html?notes=u1 (📘 unit notes)
  if (askP && PROJ.isOpen(askP)) csvAsk ? PROJ.openCsv(askP.id) : PROJ.open(askP.id);
  else if (askN && NOTES.isOpen(askN)) NOTES.open(askN.id);
  else { openLesson(last); if (askP) setTimeout(() => toast(PROJ.lockText(askP)), 400); if (askN) setTimeout(() => toast(NOTES.lockText(askN)), 400); }
  const pl = progLoad()[last], had = pl && ['predict', 'numeric', 'tryit', 'fill', 'qc'].some(x => Object.keys(pl[x] || {}).length);
  if (had) setTimeout(() => toast(L2(`✓ Welcome back! Your answers are saved. You are back where you stopped in Topic ${last}.`, `✓ Welcome back! Unga answers save aagi irukku. Topic ${last}-la neenga niruthuna idathula irundhe continue pannalaam.`), true), 600);
  if (new URLSearchParams(location.search).get('formulas')) openFormulaSheet();
  if (!isTeacher() && !ACCESS.student()) askStudent(false); else SYNC.soon();
});
