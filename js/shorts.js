/* ═════════ ML Shorts: a swipe-up feed of 30–60 second Shorts, played by the story engine (js/story.js) ═════════
   Every Short lives in shorts/<file>.js as  SHORTS.push({ id, s, ep, topic, unit, title, scenes })
     s      the series: trap · live · decode · race · cheat · road (see SERIES)
     ep     its episode number inside the series
     topic  the lab topic it belongs to (the end card opens it); unit = 'I', 'II'… for unit-wide Shorts
   The feed adds the end card itself (practise in the lab · share · next). */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const L2 = (en, tg) => tg ? `<span class="en">${en}</span><span class="tg">${tg}</span>` : en;
const isTg = () => document.body.classList.contains('lang-tg');
const LANGBTN = '<button class="langbtn" type="button" title="Switch the captions between English and Thanglish"><span class="en">🗣 Thanglish</span><span class="tg">🗣 English</span></button>';
function setLang(tg){ document.body.classList.toggle('lang-tg', tg); try { localStorage.setItem('ml-lab-lang', tg ? 'tg' : 'en'); } catch {} }
try { if (localStorage.getItem('ml-lab-lang') === 'tg') document.body.classList.add('lang-tg'); } catch {}
document.addEventListener('click', e => { if (e.target.closest('.langbtn')) setLang(!isTg()); });

window.SHORTS = window.SHORTS || [];
const SERIES = {
  trap:   { name: 'ML Traps', emo: '😱', blurb: 'Guess first. Even toppers get trapped.' },
  live:   { name: 'Live Code', emo: '🎬', blurb: 'Real things move while the code runs, line by line.' },
  decode: { name: 'Real-life Decode', emo: '🤯', blurb: 'How does the app you use every day actually do it?' },
  race:   { name: 'ML Race', emo: '🏁', blurb: 'Same data, many methods. Who finishes first?' },
  cheat:  { name: 'Cheat Codes', emo: '🚇', blurb: 'Spot the clue, pick the method.' },
  road:   { name: 'Roadmap', emo: '🔑', blurb: 'N problems, 1 trick.' },
};
const SERIES_ORDER = ['road', 'decode', 'live', 'trap', 'race', 'cheat'];
const SHORT_FILES = ['trap1', 'trap2', 'live1', 'live2', 'decode1', 'decode2', 'race', 'cheat', 'road'];
const SKEY = 'ml-lab-shorts';
const store = (() => { let d = {}; try { d = JSON.parse(localStorage.getItem(SKEY)) || {}; } catch {} d.seen = d.seen || {}; d.ans = d.ans || {}; return d; })();
const save = () => { try { localStorage.setItem(SKEY, JSON.stringify(store)); } catch {} };
const $ = id => document.getElementById(id);
const unitOfTopic = n => { let k = 0; for (const u of COURSE.units){ k += u.topics.length; if (n <= k) return u; } return COURSE.units[0]; };
const unitStart = u => { let k = 0; for (const x of COURSE.units){ if (x === u) return k + 1; k += x.topics.length; } return 1; };
const badgeOf = S => { const se = SERIES[S.s] || { name: S.s, emo: '' }; return `${se.emo} ${se.name} · ${String(S.ep).padStart(2, '0')}${S.topic ? ' · Topic ' + S.topic : S.unit ? ' · Unit ' + S.unit : ''}`; };
/* where a Short sits in the "All" feed: by topic, a unit's roadmap first and its cheat codes last */
const orderKey = S => {
  const si = SERIES_ORDER.indexOf(S.s);
  if (S.topic) return S.topic * 10 + si;
  const u = COURSE.units.find(x => x.id === S.unit) || COURSE.units[0], a = unitStart(u);
  return S.s === 'road' ? a * 10 - 5 : (a + u.topics.length - 1) * 10 + 8 + si / 10;
};

function load(){
  return Promise.all(SHORT_FILES.map(f => new Promise(done => { const sc = document.createElement('script'); sc.src = `shorts/${f}.js?v=${COURSE.ver}`; sc.onload = sc.onerror = done; document.body.appendChild(sc); })));
}

let list = [], obs = null, cur = -1;
const players = {};
const filt = { s: 'all', unit: 'all', topic: 0 };

function shareShort(S){
  const url = location.origin + location.pathname + '?s=' + encodeURIComponent(S.id);
  const text = `${S.title.replace(/\*\*/g, '')} · ${COURSE.short} Shorts`;
  if (navigator.share) navigator.share({ title: text, url }).catch(() => {});
  else window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + url), '_blank', 'noopener');
}

function mountAt(idx){
  const S = list[idx]; if (!S || players[S.id]) return;
  const host = document.querySelector(`.shc[data-i="${idx}"] .shp`); if (!host) return;
  host.innerHTML = '';
  const end = { t: 'end', dur: 7, title: S.topic ? `Topic ${S.topic}: **practise it** yourself` : `Unit ${S.unit}: **practise it** yourself`,
    big: `${SERIES[S.s].emo} ${S.title}`, cap: 'Open the lab, run the code, answer the questions. Then swipe up for the next Short.',
    tg: 'Lab-a open panni, code run panni, questions-ku answer pannunga. Appuram adutha Short-ku mela swipe pannunga.',
    ta: STORY.TA.end, vid: '_', vk: 'end' };   // one shared recording for every end card
  players[S.id] = STORY.mount(host, { scenes: [...S.scenes, end] }, {
    vertical: true, badge: badgeOf(S), brand: COURSE.short, voiceId: S.id,
    lab: S.topic ? `lab.html?topic=${S.topic}` : `lab.html?topic=${unitStart(COURSE.units.find(x => x.id === S.unit) || COURSE.units[0])}`,
    share: () => shareShort(S),
    onAnswer: ok => { store.ans[S.id] = ok; save(); score(); },
  });
}
function unmountFar(idx){
  Object.keys(players).forEach(id => { const j = list.findIndex(x => x.id === id); if (Math.abs(j - idx) > 2){ players[id].stop(); const h = document.querySelector(`.shc[data-i="${j}"] .shp`); if (h) h.innerHTML = '<div class="shph"></div>'; delete players[id]; } });
}
function activate(idx){
  if (idx === cur) return;
  const prev = list[cur]; if (prev && players[prev.id]) players[prev.id].pause();
  cur = idx; const S = list[idx]; if (!S) return;
  mountAt(idx); mountAt(idx + 1);
  players[S.id].restart();
  store.seen[S.id] = 1; save(); score();
  history.replaceState(null, '', '?' + new URLSearchParams({ ...(filt.s !== 'all' ? { series: filt.s } : {}), ...(filt.unit !== 'all' ? { unit: filt.unit } : {}), ...(filt.topic ? { topic: filt.topic } : {}), s: S.id }));
  unmountFar(idx);
  $('shPos').textContent = `${idx + 1} / ${list.length}`;
}
function score(){
  const traps = Object.keys(store.ans), won = traps.filter(k => store.ans[k]).length;
  $('shScore').innerHTML = `👀 ${Object.keys(store.seen).length} ${L2('seen', 'paathachu')}${traps.length ? ` · 😱 ${won}/${traps.length} ${L2('traps beaten', 'traps jeyichachu')}` : ''}`;
}

function build(startId){
  Object.values(players).forEach(p => p.stop()); Object.keys(players).forEach(k => delete players[k]);
  cur = -1;
  list = SHORTS.filter(S => (filt.s === 'all' || S.s === filt.s) && (filt.unit === 'all' || (S.topic ? unitOfTopic(S.topic).id : S.unit) === filt.unit) && (!filt.topic || S.topic === filt.topic))
    .sort((a, b) => orderKey(a) - orderKey(b) || a.ep - b.ep);   // course order, in a series too (Topic 8 is EP 46)
  const f = $('feed');
  f.innerHTML = list.length ? list.map((S, i) => `<section class="shc" data-i="${i}"><div class="shp"><div class="shph"></div></div></section>`).join('') : `<div class="shnone">${L2('No Shorts here yet.', 'Inga innum Shorts illa.')}</div>`;
  if (obs) obs.disconnect();
  obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.intersectionRatio > 0.6) activate(+e.target.dataset.i); }), { root: f, threshold: [0.6] });
  f.querySelectorAll('.shc').forEach(s => obs.observe(s));
  document.querySelectorAll('.shchip').forEach(c => c.classList.toggle('on', c.dataset.s === filt.s));
  const j = Math.max(0, list.findIndex(S => S.id === startId));
  const target = f.querySelector(`.shc[data-i="${j}"]`);
  if (target){ f.scrollTop = target.offsetTop; setTimeout(() => activate(j), 60); }
  $('shPos').textContent = list.length ? `${j + 1} / ${list.length}` : '';
}
const step = d => { const f = $('feed'), n = Math.max(0, Math.min(list.length - 1, cur + d)); const t = f.querySelector(`.shc[data-i="${n}"]`); if (t) f.scrollTo({ top: t.offsetTop, behavior: 'smooth' }); };

async function init(){
  const q = new URLSearchParams(location.search);
  filt.s = SERIES[q.get('series')] ? q.get('series') : 'all';
  filt.unit = q.get('unit') || 'all';
  filt.topic = +q.get('topic') || 0;
  $('shChips').innerHTML = `<button class="shchip" data-s="all">✨ ${L2('All', 'Ellaam')}</button>` + Object.entries(SERIES).map(([k, v]) => `<button class="shchip" data-s="${k}" title="${esc(v.blurb)}">${v.emo} ${v.name}</button>`).join('');
  $('shUnit').innerHTML = `<option value="all">All units</option>` + COURSE.units.map(u => `<option value="${u.id}">Unit ${u.id} · ${esc(u.name)}</option>`).join('');
  $('shUnit').value = filt.unit;
  $('shChips').onclick = e => { const c = e.target.closest('.shchip'); if (!c) return; filt.s = c.dataset.s; filt.topic = 0; build(); };
  $('shUnit').onchange = () => { filt.unit = $('shUnit').value; filt.topic = 0; build(); };
  $('shUp').onclick = () => step(-1); $('shDown').onclick = () => step(1);
  document.addEventListener('keydown', e => { if (e.target.closest('input,select,textarea')) return; if (e.key === 'ArrowDown' || e.key === 'PageDown'){ e.preventDefault(); step(1); } if (e.key === 'ArrowUp' || e.key === 'PageUp'){ e.preventDefault(); step(-1); } });
  document.addEventListener('visibilitychange', () => { const S = list[cur]; if (document.hidden && S && players[S.id]) players[S.id].pause(); });
  await load();
  if (filt.topic) $('shTopic').innerHTML = `${L2('Topic', 'Topic')} ${filt.topic} <button id="shAllT" class="shx" title="Show every topic">✕</button>`;
  $('shTopic').onclick = e => { if (e.target.id === 'shAllT'){ filt.topic = 0; $('shTopic').innerHTML = ''; build(); } };
  score();
  build(q.get('s'));
}
init();
