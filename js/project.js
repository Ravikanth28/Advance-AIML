/* ═════════ 📦 Unit projects: one per unit, opened when the unit's last topic is done ═════════
   A project is ONE Python file that the student builds stage by stage. "Check all stages" runs the file once with
   every stage's hidden checks, so each finished stage earns its ✓ even while later stages are still empty.
   The checks call the student's functions with new numbers and hidden rows, so copying printed answers fails.
   The last stage is a short quiz ("why" questions, marked at once).
   Project files: projects/<id>.js (PROJECTS.push({...}), loaded when opened; see docs/AUTHORING.md section 9).
   Progress: localStorage COURSE.key + '-proj'. It is not part of a topic's 70%, and a topic's Reset does not clear it. */
const PROJECTS = [];
const PROJ = (() => {
  const KEY = COURSE.key + '-proj', LIST = COURSE.projects || [];
  const T = a => Array.isArray(a) ? L2(a[0], a[1]) : (a || '');
  const all = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const get = id => Object.assign({ st: {}, quiz: {} }, all()[id] || {});
  const put = (id, patch) => { const o = all(); o[id] = Object.assign(get(id), patch); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch {} };
  const meta = id => LIST.find(p => p.id === id);
  const byAfter = num => LIST.find(p => p.after === num);
  const isOpen = m => isTeacher() || ACCESS.done(m.after);
  const nDone = id => Object.keys(get(id).st).length;
  let CUR = null;
  const lockText = m => L2(`🔒 The Unit ${m.unit} project opens when Topic ${m.after} is done.`, `🔒 Topic ${m.after} mudinja appuram dhaan Unit ${m.unit} project open aagum.`);
  /* the file is split into blocks by lines "# ===== Stage N: …": [header, stage 1, stage 2, …] */
  const blocks = code => { const out = [[]]; code.split('\n').forEach(l => { if (/^# =+ Stage \d+/.test(l)) out.push([]); out[out.length - 1].push(l); }); return out.map(b => b.join('\n')); };

  const loading = {};
  const load = m => PROJECTS.some(p => p.id === m.id) ? Promise.resolve() : (loading[m.id] = loading[m.id] || new Promise(done => {
    const sc = document.createElement('script'); sc.src = 'projects/' + m.id + '.js?v=' + COURSE.ver; sc.onload = sc.onerror = done; document.body.appendChild(sc); }));

  /* sidebar row after the topic row (renderSide), and the link in the topic's header strip */
  const sideRow = num => { const m = byAfter(num); if (!m) return ''; const op = isOpen(m), d = nDone(m.id);
    if (!op && !ACCESS.free(m.after)) return '';   // from Unit I on, a project shows in the list once it opens (like the topics, nothing far ahead is shown)
    return `<div class="tp pj${op ? '' : ' locked'}${!curLesson && CUR === m.id ? ' on' : ''}" data-p="${m.id}" title="Unit ${m.unit} project: it joins the topics of the unit into one program"><span class="k">📦</span><span>${L2('Unit project', 'Unit project')}: ${m.title}</span><span class="soonl">${op ? (d >= m.n ? '✓' : `${d}/${m.n}`) : '🔒'}</span></div>`; };
  const link = num => { const m = byAfter(num); if (!m) return ''; const op = isOpen(m);
    return `<a class="shlink pjlink${op ? '' : ' lockd'}" href="lab.html?project=${m.id}" data-p="${m.id}">${op ? '📦' : '🔒'} ${L2(`Unit ${m.unit} project`, `Unit ${m.unit} project`)}</a>`; };
  document.addEventListener('click', e => { const a = e.target.closest('.pjlink, .tp.pj'); if (!a) return; e.preventDefault(); document.body.classList.remove('projside', 'sideopen'); open(a.dataset.p); });
  document.addEventListener('click', e => { const a = e.target.closest('.csvlink'); if (!a) return; e.preventDefault(); openCsv(a.dataset.c); });
  const summary = () => { const o = {}; LIST.forEach(m => { const d = nDone(m.id); if (d) o[m.id] = d; }); return o; };   // sent with the progress (Apps Script v4 can show it)

  async function open(id){
    const m = meta(id); if (!m) return;
    if (!isOpen(m)){ toast(lockText(m)); return; }
    const main = document.getElementById('main');
    if (!PROJECTS.some(p => p.id === id)){ main.innerHTML = `<div class="card"><p>Loading the Unit ${m.unit} project…</p></div>`; await load(m); }
    const pj = PROJECTS.find(p => p.id === id);
    if (!pj){ main.innerHTML = '<div class="card"><h2>Could not load the project</h2><p>Check your internet connection and reload the page.</p></div>'; return; }
    curLesson = null; CUR = id; if (typeof NOTES === 'object') NOTES.clear(); renderSide(); window.scrollTo(0, 0);
    render(pj, m, main);
  }

  function render(pj, m, main){
    const S = pj.stages, NQ = S.length, file = `project_unit${m.unit}.py`, solB = blocks(pj.sol);
    let last = null;                                   // per stage: [true/false per check] from the last Check
    main.innerHTML = `<div class="thead"><div class="tinfo"><div class="crumb"><span class="lv">Unit ${m.unit}</span><span class="lv a">📦 ${L2('Unit project', 'Unit project')}</span> ${L2(`opens after Topic ${m.after}`, `Topic ${m.after}-ku appuram`)} ${LANGBTN}</div><h1 class="lt">${T(pj.title)}</h1><p class="ls">${T(pj.sub)}</p></div>
      <div class="tstrip"><div class="tacts"><button class="btn sm" id="pjCsv" title="Optional: run this unit's steps on any CSV file (it stays in your browser)">⭐ 📂 ${L2('Try on your own data', 'Unga sondha data-la try')}</button><button class="btn sm" id="pjBack">← ${L2('Back to Topic', 'Topic-ku thirumba')} ${m.after}</button></div>
      <div class="tprog"><span class="plab">${L2('Your project', 'Unga project')}</span><div class="meter"><span id="pbar"></span></div><b id="pct">0%</b></div>
      <div class="pstats" id="score"></div></div></div>
      <div class="card pjstory"><h3>${L2('🧩 The problem', '🧩 Problem enna')}</h3>${T(pj.story)}${pj.table || ''}
        <div class="pjhow"><b>${L2('How the project works', 'Project epdi nadakkum')}</b><ol>${L2(`<li>One Python file below holds the data and an empty function for every stage.</li><li>Open a stage, read its task, and write its functions in the file. <b>✓ Check all stages</b> runs your file once and checks every stage, also with numbers you cannot see, so each finished stage gets its ✓ even if later ones are empty.</li><li>The last stage is a short quiz. Copy and paste are off: type the code yourself. Your file is saved in this browser.</li>`, `<li>Keezha oru Python file-la data-vum, ovvoru stage-kkum oru empty function-um irukku.</li><li>Oru stage-a open panni, task padichu, adhoda functions-a file-la ezhudhunga. <b>✓ Check all stages</b> unga file-a oru thadava run panni ella stage-ayum check pannum, neenga paakkaadha numbers-oda kooda; so mudicha ovvoru stage-kkum ✓ kidaikkum, adutha stages empty-aa irundhaalum.</li><li>Kadaisi stage oru chinna quiz. Copy, paste off: code-a neengale type pannunga. Unga file indha browser-la save aagum.</li>`)}</ol></div></div>
      <div class="pjnavhost"></div><div class="card pjstage"></div>
      <div class="card pjcode"><div class="qhrow"><h3>📄 ${file}</h3><span class="stepinfo" data-k="where">${L2('one file for the whole project', 'mottha project-kkum ore file')}</span></div><div class="te"></div>
        <div class="runbar"><button class="btn" data-b="run">▶ Run</button><button class="btn pri" data-b="check">✓ ${L2('Check all stages', 'Ella stages-um check')}</button>${TRACE_BTN}<span class="grow"></span><button class="btn ghost" data-b="reset">↺ ${L2('Start again', 'Thirumba start')}</button></div>
        ${TRACE_BAR}<div data-b="trv"></div><div class="outlab">Output</div><div class="pjsum" data-k="sum"></div><div class="out" data-b="out">${L2('Write a stage, then press <b>✓ Check all stages</b>.', 'Oru stage ezhudhi, <b>✓ Check all stages</b> press pannunga.')}</div><div data-k="alerts"></div></div>
      <div class="card pjdone" hidden></div>`;
    const q = s => main.querySelector(s), code = q('.pjcode'), $ = k => code.querySelector(`[data-b="${k}"]`);
    q('#pjBack').onclick = () => openLesson(m.after);
    q('#pjCsv').onclick = () => openCsv(m.id);
    const cm = editor(code.querySelector('.te'), get(pj.id).code || pj.starter, file);
    /* the open stage's block of the file is highlighted, so each stage tab points at its own part of the one file */
    let hl = [], ht = null;
    const showStage = k => {
      hl.forEach(l => cm.removeLineClass(l, 'background', 'pjcur')); hl = [];
      if (k >= NQ) return;
      const lines = cm.getValue().split('\n'), a = lines.findIndex(l => new RegExp(`^# =+ Stage ${k + 1}:`).test(l));
      if (a < 0) return;
      let b = lines.findIndex((l, i) => i > a && /^# =+ Stage \d+/.test(l)); if (b < 0) b = lines.length;
      for (let i = a; i < b; i++) hl.push(cm.addLineClass(i, 'background', 'pjcur'));
    };
    cm.on('change', () => { put(pj.id, { code: cm.getValue() }); clearTimeout(ht); ht = setTimeout(() => showStage(cur), 300); });
    attachTracer(cm, $, () => '');

    const score = () => { const g = get(pj.id), sd = S.filter((_, k) => g.st[k]).length, qd = g.st[NQ] ? 1 : 0, pc = Math.round((sd + qd) / (NQ + 1) * 100);
      const part = (label, got, n) => `<div class="st ${got === n ? 'full' : ''}"><b>${got}/${n}</b><span>${label}</span></div>`;
      q('#score').innerHTML = part(L2('Code stages', 'Code stages'), sd, NQ) + part('Quiz', qd, 1); q('#pct').textContent = pc + '%'; q('#pbar').style.width = pc + '%';
      const fin = sd === NQ && qd;
      q('.pjdone').hidden = !fin;
      if (fin) q('.pjdone').innerHTML = `<h3>🎉 ${L2(`Unit ${m.unit} project complete!`, `Unit ${m.unit} project mudinjadhu!`)}</h3><p>${T(pj.done)}</p><p class="stepinfo">${L2('Keep the file: ⬇ Download .py above the code saves it. You can still change it and check again.', 'File-a vechukkonga: code-ku mela ⬇ Download .py save pannum. Innum maathi thirumba check pannalaam.')}</p>
        <p><a class="shlink csvlink" href="lab.html?csv=${m.id}" data-c="${m.id}">⭐ 📂 ${L2('Try the same steps on your own data (optional)', 'Indha steps-a unga sondha data-la try pannunga (optional)')}</a></p>`;
      return fin; };
    const mark = k => { const g = get(pj.id); if (g.st[k]) return false; const was = score(); g.st[k] = 1; put(pj.id, { st: g.st }); markDone(nav, k); const fin = score(); renderSide(); SYNC.soon();
      if (fin && !was) toast(L2(`🎉 Unit ${m.unit} project complete!`, `🎉 Unit ${m.unit} project mudinjadhu!`), true); return true; };

    let cur = 0;
    const stageCard = k => {
      cur = k; const box = q('.pjstage'), g = get(pj.id);
      code.hidden = k === NQ;                          // the quiz needs no code: the file shows only on the code stages
      if (k < NQ){ code.querySelector('[data-k="where"]').innerHTML = L2(`one file for the whole project · <b>Stage ${k + 1}</b> is highlighted`, `mottha project-kkum ore file · <b>Stage ${k + 1}</b> highlight aagirukku`); setTimeout(() => { cm.refresh(); showStage(k); }, 0); }
      if (k === NQ){                                   // the quiz
        box.innerHTML = `<div class="qhrow"><h3>${L2('Stage', 'Stage')} ${NQ + 1} · ${L2('Explain it', 'Vilakkunga')}</h3>${g.st[NQ] ? `<span class="lv">✓ ${L2('done', 'mudinjadhu')}</span>` : ''}</div><p>${L2('Three "why" questions about what you built. Pick an answer; a wrong one shows why, and you can try again.', 'Neenga build pannadha patthi moonu "yen" kelvigal. Oru answer choose pannunga; thappaana answer yen nu kaattum, thirumba try pannalaam.')}</p>`
          + pj.quiz.map((x, i) => `<div class="pjq" data-i="${i}"><p><b>Q${i + 1}.</b> ${T(x.q)}</p><div class="pgopts">${x.opts.map((o, j) => `<button data-o="${j}" class="${g.quiz[i] && j === x.ans ? 'ok' : ''}">${T(o)}</button>`).join('')}</div><div class="pgwhy" ${g.quiz[i] ? '' : 'hidden'}>${T(x.why)}</div></div>`).join('');
        box.querySelectorAll('.pjq').forEach(el => { const i = +el.dataset.i, x = pj.quiz[i];
          el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const j = +b.dataset.o, ok = j === x.ans;
            el.querySelectorAll('[data-o]').forEach(y => y.classList.remove('ok', 'no')); b.classList.add(ok ? 'ok' : 'no'); el.querySelector('.pgwhy').hidden = false;
            el.querySelector('.pgwhy').innerHTML = (ok ? '✅ ' : '❌ ') + T(x.why);
            if (ok){ const gg = get(pj.id); gg.quiz[i] = 1; put(pj.id, { quiz: gg.quiz }); if (pj.quiz.every((_, t) => get(pj.id).quiz[t])) mark(NQ); } }); });
        return;
      }
      const s = S[k], st = last ? last[k] : null, done = g.st[k];
      box.innerHTML = `<div class="qhrow"><h3>${L2('Stage', 'Stage')} ${k + 1} · ${T(s.title)}</h3>${done ? `<span class="lv">✓ ${L2('done', 'mudinjadhu')}</span>` : ''}</div><div class="task">${T(s.task)}</div>
        <div class="outlab">${L2('What the check looks at', 'Check enna paakkum')}</div><ul class="tests">${s.tests.map(([l], i) => `<li class="${st ? (st[i] ? 'ok' : 'no') : done ? 'ok' : ''}">${st ? (st[i] ? '✓ ' : '✗ ') : done ? '✓ ' : ''}${l}</li>`).join('')}</ul>
        <div class="runbar"><button class="btn ghost" data-k="hint">💡 ${L2('Hint', 'Hint')}</button>${isTeacher() ? `<button class="btn ghost" data-k="sol">🔑 ${L2('Solution of this stage (teacher)', 'Indha stage solution (teacher)')}</button>` : ''}</div>
        <div class="note" data-k="hintbox" hidden>${T(s.hint)}</div><pre class="cb" data-k="solbox" hidden>${esc((solB[k + 1] || '').trim())}</pre>`;
      box.querySelector('[data-k="hint"]').onclick = () => { box.querySelector('[data-k="hintbox"]').hidden = false; };
      const sb = box.querySelector('[data-k="sol"]'); if (sb) sb.onclick = () => { box.querySelector('[data-k="solbox"]').hidden = false; };
    };
    const navHost = q('.pjnavhost');
    navHost.appendChild(qnav(S.map(s => T(s.short)).concat([L2('Quiz', 'Quiz')]), stageCard));
    const nav = navHost.firstElementChild;
    Object.keys(get(pj.id).st).forEach(k => markDone(nav, +k));
    const first = [...Array(NQ + 1).keys()].find(k => !get(pj.id).st[k]);
    nav.querySelectorAll('button')[first === undefined ? 0 : first].click();
    score();

    $('run').onclick = () => busy([$('run'), $('check')], 'Running…', async st => { q('[data-k="sum"]').innerHTML = ''; $('out').innerHTML = fmtRes(await PY.run(cm.getValue(), '', { onStatus: st, limit: pj.limit })); });
    $('reset').onclick = () => { if (confirm(isTg() ? 'Starter file-la irundhu thirumba start pannavaa? Unga code poayidum.' : 'Start again from the starter file? Your code will be lost.')) cm.setValue(pj.starter); };
    $('check').onclick = () => busy([$('check'), $('run'), $('trace')], 'Checking…', async st => {
      const tests = ['exec(' + JSON.stringify(pj.prelude || '') + ', globals()) is None'];       // hidden helpers and rows, after the student's code
      const idx = S.map(s => s.tests.map(t => tests.push(t[1]) - 1));
      const res = await PY.run(cm.getValue(), '', { tests, onStatus: st, limit: pj.limit });
      $('out').innerHTML = fmtRes(res);
      last = idx.map(list => list.map(i => !res.err && !!res.tests[0] && !!res.tests[i]));
      const pass = last.map(a => a.every(Boolean)), fresh = [];
      pass.forEach((ok, k) => { if (ok && mark(k)) fresh.push(k + 1); });
      q('[data-k="sum"]').innerHTML = res.err ? `<div class="pjline no">⚠ ${L2('Your file stopped with an error (below), so no stage could be checked. Fix the error first.', 'Unga file error-oda nindhudichu (keezha), so endha stage-um check aagala. Modhalla error-a sari pannunga.')}</div>`
        : `<div class="pjline">${S.map((s, k) => `<span class="${pass[k] ? 'ok' : 'no'}">${pass[k] ? '✓' : '✗'} ${k + 1} ${T(s.short)}${pass[k] ? '' : ` (${last[k].filter(Boolean).length}/${last[k].length})`}</span>`).join('')}</div>${fresh.length ? `<div class="pjline ok">🎉 ${L2(`New: stage ${fresh.join(', ')} done!`, `Pudhusaa: stage ${fresh.join(', ')} mudinjadhu!`)}</div>` : ''}`;
      const caught = ((res.out || '').match(/ERROR: .*/g) || []).join('\n');      // errors that show() printed instead of stopping the file
      const al = pass.every(Boolean) ? [] : alertsFor(cm.getValue(), Object.assign({}, res, { err: [res.err, caught].filter(Boolean).join('\n') }), pj);
      q('[data-k="alerts"]').innerHTML = al.length ? `<div class="alertbox"><b>🔎 ${L2('A common mistake spotted in your code:', 'Unga code-la oru common mistake kandupidichen:')}</b><ul>${al.map(x => `<li>${x}</li>`).join('')}</ul></div>` : '';
      stageCard(cur);
    });
  }
  /* 📂 Bring your own CSV (js/csv.js, loaded only when it is opened): the unit's steps on the student's own data */
  let csvLoading = null;
  async function openCsv(id){
    const m = meta(id); if (!m) return;
    if (!isOpen(m)){ toast(lockText(m)); return; }
    if (typeof CSVLAB !== 'object') await (csvLoading = csvLoading || new Promise(done => { const sc = document.createElement('script'); sc.src = 'js/csv.js?v=' + COURSE.ver; sc.onload = sc.onerror = done; document.body.appendChild(sc); }));
    if (typeof CSVLAB !== 'object'){ toast(L2('Could not load the page. Check the internet connection and try again.', 'Page load aagala. Internet connection-a check panni thirumba try pannunga.')); return; }
    CUR = id; CSVLAB.open(m);
  }
  const clear = () => { CUR = null; };   // another view (📘 unit notes) took the main area
  return { open, openCsv, sideRow, link, byAfter, meta, isOpen, summary, lockText, blocks, clear };
})();
