/* paste into the lab page (lab.html?topic=N) via javascript_tool: walks every part of the open topic and reports problems */
(async () => {
  const W = ms => new Promise(r => setTimeout(r, ms)), out = { errs: [], katex: {}, empty: [] };
  const errs = []; const oe = window.onerror; window.onerror = (m) => { errs.push(String(m)); };
  const kat = where => { const n = document.querySelectorAll('.katex-error').length; if (n) out.katex[where] = n; };
  const tab = i => document.querySelectorAll('#tabs button')[i].click();
  for (const lang of [false, true]){
    document.body.classList.toggle('lang-tg', lang);
    tab(0); await W(200);
    const dots = document.querySelectorAll('#dots span');
    for (let i = 0; i < dots.length; i++){
      document.querySelectorAll('#dots span')[i].click(); await W(150);
      const nx = document.querySelector('#slide [data-p="next"]');
      if (nx){ for (let f = 0; f < 14 && !nx.disabled; f++){ nx.click(); await W(40); } }
      const d = document.querySelector('#slide [data-d="all"]'); if (d) d.click();
      kat('slide' + (i + 1) + (lang ? 'tg' : ''));
      if (lang){ const vis = [...document.querySelectorAll('#slide .tg')].some(x => x.offsetParent); if (!vis) out.empty.push('no Thanglish visible on slide ' + (i + 1)); }
      const mb = document.querySelector('#sMath'); if (mb){ mb.click(); await W(120); const all = document.querySelector('#mhPanel [data-d="all"]'); if (all) all.click(); kat('help' + (i + 1)); closeMath(); }
    }
    tab(1); await W(200);
    const mt = document.querySelectorAll('#p1 .qnav button');
    for (let i = 0; i < mt.length; i++){
      mt[i].click(); await W(250);
      document.querySelectorAll('#p1 input[type=range]').forEach(r => { r.value = r.min; r.dispatchEvent(new Event('input')); r.value = r.max; r.dispatchEvent(new Event('input')); });
      const tn = document.querySelector('#p1 .tour [data-t="next"]'); if (tn){ for (let k = 0; k < 12 && !tn.disabled; k++){ tn.click(); await W(40); } }
      document.querySelectorAll('#p1 .chips button').forEach(b => b.click());
      kat('mathlab' + (i + 1));
    }
    tab(2); await W(200);
    const ex = document.querySelectorAll('#p2 .qnav button');
    for (let i = 0; i < ex.length; i++){ ex[i].click(); await W(150); const m = document.querySelector('#p2 .mh-btn'); if (m){ m.click(); await W(100); const all = document.querySelector('#mhPanel [data-d="all"]'); if (all) all.click(); kat('exhelp' + (i + 1)); closeMath(); } kat('example' + (i + 1)); }
    tab(3); await W(200);
    for (const nav of document.querySelectorAll('#p3 .qnav')){ for (const b of nav.querySelectorAll('button')){ b.click(); await W(60); const w = document.querySelector('#p3 [data-n="work"]'); if (w) w.click(); kat('practice'); } }
    tab(4); await W(200);
    for (const b of document.querySelectorAll('#p4 .qnav button')){ b.click(); await W(120); kat('tryit'); }
    tab(5); await W(200);
    document.querySelectorAll('#p5 [data-ans]').forEach(b => b.click()); kat('exam' + (lang ? 'tg' : ''));
  }
  document.body.classList.remove('lang-tg'); tab(0);
  window.onerror = oe; out.errs = errs;
  return out;
})();
