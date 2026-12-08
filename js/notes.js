/* ═════════ 📘 Unit notes for the semester exam: read them in the lab, download the PDF and the slides ═════════
   tools/build_notes.py builds them from notes/src/<unit>/*.md into notes/<unit>.html (a page the teacher can share),
   notes/<unit>.pdf, notes/<unit>.pptx and notes/<unit>.js (read here). COURSE.notes lists the units that are built.
   A unit's notes open together with its project (COURSE.projects): when the unit's last topic is done; teachers see all.
   Like the projects, from Unit I on a locked notes row is not shown in the list (nothing far ahead is shown).
   lab.html?notes=u1 opens them directly. */
const NOTES = (() => {
  const has = id => (COURSE.notes || []).includes(id);
  const meta = id => has(id) ? (COURSE.projects || []).find(p => p.id === id) : undefined;
  const byAfter = num => { const m = (COURSE.projects || []).find(p => p.after === num); return m && has(m.id) ? m : undefined; };
  const isOpen = m => isTeacher() || ACCESS.done(m.after);
  const lockText = m => L2(`🔒 The Unit ${m.unit} notes open when Topic ${m.after} is done.`, `🔒 Topic ${m.after} mudinja appuram dhaan Unit ${m.unit} notes open aagum.`);
  let CUR = null;
  const clear = () => { CUR = null; };
  const loading = {};
  const data = id => (window.NOTES_DATA || {})[id];
  const load = id => data(id) ? Promise.resolve() : (loading[id] = loading[id] || new Promise(done => {
    const sc = document.createElement('script'); sc.src = `notes/${id}.js?v=${COURSE.ver}`;
    sc.onload = sc.onerror = () => { delete loading[id]; done(); }; document.body.appendChild(sc); }));

  /* sidebar row (after the project row) and the link in the header strip of the unit's last topic */
  const sideRow = num => { const m = byAfter(num); if (!m) return ''; const op = isOpen(m);
    if (!op && !ACCESS.free(m.after)) return '';
    return `<div class="tp nts${op ? '' : ' locked'}${!curLesson && CUR === m.id ? ' on' : ''}" data-nt="${m.id}" title="Semester exam notes of Unit ${m.unit}: read them here, or download the PDF and the slides"><span class="k">📘</span><span>${L2('Unit notes', 'Unit notes')} · PDF · PPT</span><span class="soonl">${op ? '' : '🔒'}</span></div>`; };
  const link = num => { const m = byAfter(num); if (!m) return ''; const op = isOpen(m);
    if (!op && !ACCESS.free(m.after)) return '';
    return `<a class="shlink ntlink${op ? '' : ' lockd'}" href="lab.html?notes=${m.id}" data-nt="${m.id}">${op ? '📘' : '🔒'} ${L2(`Unit ${m.unit} notes`, `Unit ${m.unit} notes`)}</a>`; };
  document.addEventListener('click', e => { const a = e.target.closest('.ntlink, .tp.nts'); if (!a) return; e.preventDefault(); document.body.classList.remove('projside', 'sideopen'); open(a.dataset.nt); });

  async function open(id){
    const m = meta(id); if (!m) return;
    if (!isOpen(m)){ toast(lockText(m)); return; }
    const main = document.getElementById('main');
    if (!data(id)){ main.innerHTML = `<div class="card"><p>${L2(`Loading the Unit ${m.unit} notes…`, `Unit ${m.unit} notes load aagudhu…`)}</p></div>`; await load(id); }
    const d = data(id);
    if (!d){ main.innerHTML = '<div class="card"><h2>Could not load the notes</h2><p>Check your internet connection and reload the page.</p></div>'; return; }
    curLesson = null; CUR = id; if (typeof PROJ === 'object' && PROJ.clear) PROJ.clear(); renderSide(); window.scrollTo(0, 0);
    const f = 'notes/' + id, n = d.topics.length;
    main.innerHTML = `<div class="thead"><div class="tinfo"><div class="crumb"><span class="lv">Unit ${m.unit}</span><span class="lv a">📘 ${L2('Unit notes', 'Unit notes')}</span> ${L2('for the semester exam', 'semester exam-kku')} ${LANGBTN}</div>
        <h1 class="lt">Unit ${esc(d.unit)} · ${esc(d.name)}</h1>
        <p class="ls">${L2(`${n} topic${n === 1 ? '' : 's'}. Every topic has exam notes with Part A and Part B questions, then a Python program with its real output. The PPT is a short summary for revision.`, `${n} topic${n === 1 ? '' : 's'}. Ovvoru topic-kkum exam notes, Part A, Part B questions-oda, appuram oru Python program-um adhoda output-um. PPT revision-kkaana chinna summary.`)}</p></div>
      <div class="tstrip"><div class="tacts"><a class="btn sm pri" href="${f}.pdf" download>⬇ PDF</a><a class="btn sm" href="${f}.pptx" download>⬇ PPT</a><a class="btn sm" href="${f}.html" target="_blank" rel="noopener" title="The notes as one page, to print or to share">🖨 ${L2('Open to print', 'Print-ku open')}</a><button class="btn sm ghost" id="ntBack">← ${L2('Back to Topic', 'Topic-ku thirumba')} ${m.after}</button></div></div></div>
      <nav class="ntjump">${d.topics.map(t => `<a href="#" data-t="${t.num}">${t.num} · ${esc(t.title)}</a>`).join('')}</nav>
      <div class="nt ntview">${d.html}</div>`;
    main.querySelector('#ntBack').onclick = () => openLesson(m.after);
    main.querySelectorAll('.ntjump a').forEach(a => a.onclick = e => { e.preventDefault(); const t = main.querySelector(`.ntview [id="t${a.dataset.t}"]`); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  }
  return { open, sideRow, link, meta, isOpen, lockText, clear };
})();
