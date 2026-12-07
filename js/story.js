/* ═════════ 60-second story: a short animated intro at the top of the Learn tab ═════════
   A story is a list of scenes (stories/sNN.js). Each scene has a big title (**word** = key word in colour),
   a caption under it (English + Thanglish), a length in seconds, and one picture type:
     phone   an SMS / app notification that lands somewhere            { from, msg, badge }
     dots    a group of people / days as coloured dots                 { s: 'YYNN…', key: { Y: 'dengue', N: 'healthy' } }
     ask     one big question                                          { emo }
     split   a question splits the dots into groups                    { q, s, groups: [[label, 'YYN…', note]], gain, good }
     vs      the slow way ❌ against the ML way ✅                       { bad: [head, …items], good: [head, …items] }
     flow    3–4 boxes with arrows, the last one glows                 { boxes: [...] }
     bars    bars that grow, with numbers counting up                  { items: [[label, 0…1, text, 'good'|'bad']] }
     mult    two scores built factor by factor, the bigger one wins    { heads, rows: [[label, [factors], result, win]] }
     scatter points on a graph and a line that moves round by round    { pts: [[x, y, 1|0]], xr, yr, xl, yl, lines: [[a, b, c, note]] }
     code    a few lines of Python typed out, then the output          { code, out }
     recap   what you learnt, and a button to the slides               { items }
   Everything in a scene appears at its own time (data-at, seconds), driven by one clock that pause stops.
   Voice: a scene's `ta` (Tamil script) is read aloud from a recording made by tools/tamil_voice.js (the same
   Pallavi voice as Step2Code). The scene then lasts until the voice ends. A guess scene also has `whyTa`, read after
   the tap. Without a recording the device's Tamil voice reads it (or its English voice reads `cap`). */
window.STORIES = window.STORIES || {};

/* ═════════ Tamil voice: one channel for the whole page ═════════ */
const VOICE = (() => {
  const KEY = 'ml-lab-voice', SKEY = 'ml-lab-voice-speed', SPEEDS = [1, 1.25, 1.5, 0.85];
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  let on = get(KEY) !== '0', speed = SPEEDS.includes(+get(SKEY)) ? +get(SKEY) : 1;
  let owner = null, audio = null, run = 0, guard = 0;
  /* the file name of a recording: <key>-<fingerprint of the text>.mp3. tools/tamil_voice.js names the files with this
     same function, so a changed line never plays an old recording. */
  const name = (k, text) => { let h = 0x811c9dc5; for (let i = 0; i < text.length; i++){ h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); } return `${k}-${(h >>> 0).toString(16).padStart(8, '0')}.mp3`; };
  const clip = (dir, k, ta, en) => ({ src: `audio/ta/${dir}/${name(k, ta)}`, ta, en: String(en || '').replace(/\*\*/g, '') });
  const synth = () => typeof speechSynthesis !== 'undefined';
  /* no recording: the device reads it (Tamil voice if it has one, else its English voice reads the English caption) */
  function device(c, next){
    if (!synth()) return next();
    const tv = speechSynthesis.getVoices().find(v => /^ta/i.test(v.lang)), text = tv ? c.ta : c.en;
    if (!text) return next();
    let done = false; const fin = () => { if (!done){ done = true; clearTimeout(guard); next(); } };
    const u = new SpeechSynthesisUtterance(text);
    if (tv){ u.voice = tv; u.lang = tv.lang; } else u.lang = 'en-IN';
    u.rate = speed; u.onend = u.onerror = fin;
    clearTimeout(guard); guard = setTimeout(fin, (text.length / 7 / speed + 4) * 1000);   // some browsers never fire onend
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function stop(own){
    if (own && own !== owner) return;
    run++; owner = null; clearTimeout(guard);
    if (audio){ audio.onended = audio.onerror = null; audio.pause(); audio = null; }
    if (synth() && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
  }
  /* play clips one after another; done('end') when all are read, done('blocked') when the browser wants a tap first */
  function play(own, clips, done){
    stop(); owner = own; const id = run;
    const next = j => {
      if (id !== run) return;
      if (j >= clips.length){ owner = null; return done && done('end'); }
      const c = clips[j], a = audio = new Audio(c.src);
      a.playbackRate = speed;
      a.onended = () => next(j + 1);
      a.onerror = () => { if (id === run) device(c, () => next(j + 1)); };
      const p = a.play();
      if (p) p.catch(e => { if (id === run && e && e.name === 'NotAllowedError'){ stop(); done && done('blocked'); } });
    };
    next(0);
  }
  const pause = own => { if (own !== owner) return; if (audio) audio.pause(); if (synth()) speechSynthesis.pause(); };
  const resume = own => { if (own !== owner) return; if (audio && audio.paused && !audio.ended) audio.play().catch(() => {}); if (synth()) speechSynthesis.resume(); };
  const label = () => {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.svoice').forEach(b => { b.textContent = on ? '🔊' : '🔇'; b.classList.toggle('off', !on); b.title = on ? 'Tamil voice is on. Click to turn it off.' : 'Tamil voice is off. Click to turn it on.'; });
    document.querySelectorAll('.sspeed').forEach(b => { b.textContent = speed + '×'; });
  };
  return {
    name, clip, play, stop, pause, resume, label,
    owns: own => !!own && own === owner,   // is this player's voice still talking?
    isOn: () => on,
    setOn: v => { on = v; put(KEY, v ? '1' : '0'); if (!v) stop(); label(); },
    nextSpeed: () => { speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; put(SKEY, speed); if (audio) audio.playbackRate = speed; label(); },
  };
})();

const STORY = (() => {
  const hi = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<em>$1</em>');
  const at = (t, cls = '') => `class="sa ${cls}" data-at="${t}"`;
  const dotsHtml = (s, t0, step = 0.05) => [...s].map((c, i) => `<i ${at((t0 + i * step).toFixed(2), 'dot d' + c)}></i>`).join('');
  const BOT = `<svg class="sbot" viewBox="0 0 64 72" aria-hidden="true"><line x1="32" y1="4" x2="32" y2="14" stroke="#5eead4" stroke-width="3"/><circle cx="32" cy="4" r="4" fill="#fbbf24"/><rect x="10" y="14" width="44" height="34" rx="12" fill="#e6fffa"/><rect x="16" y="22" width="32" height="16" rx="8" fill="#0b2a2e"/><circle class="eye" cx="25" cy="30" r="3.4" fill="#5eead4"/><circle class="eye" cx="39" cy="30" r="3.4" fill="#5eead4"/><rect x="18" y="50" width="28" height="18" rx="7" fill="#e6fffa"/><text x="32" y="63" text-anchor="middle" font-size="9" font-weight="700" fill="#0f766e" font-family="Inter,sans-serif">ML</text></svg>`;

  const R = {
    phone: s => `<div class="sphone"><div class="snot" data-at="0.6"><div class="snf">💬 ${esc(s.from)}</div><div class="snm">${esc(s.msg)}</div></div>
      <div class="sbadge ${s.bad ? 'bad' : ''}" data-at="2.4">${esc(s.badge)}</div></div>`,
    dots: s => `<div class="sdots big">${dotsHtml(s.s, 0.5, 0.06)}</div><div class="skey" data-at="2">${Object.entries(s.key).map(([k, v]) => `<span><i class="dot d${k} on"></i>${esc(v)}</span>`).join('')}</div>`,
    ask: s => `<div class="semo" data-at="0.4">${s.emo || '🤔'}</div>`,
    split: s => `<div class="sq" data-at="0.3">❓ ${esc(s.q)}</div><div class="sdots">${dotsHtml(s.s, 0.5, 0.02)}</div>
      <div class="sgroups">${s.groups.map(([lab, d, note], gi) => `<div class="sgrp" data-at="${1.6 + gi * 0.5}"><b>${esc(lab)}</b><div class="sdots">${[...d].map(c => `<i class="dot d${c} on"></i>`).join('')}</div><span>${esc(note)}</span></div>`).join('')}</div>
      <div class="sgain ${s.good ? 'good' : 'bad'}" data-at="3.4">${s.res ? hi(s.res) : `${s.good ? '✅' : '❌'} Information gain = <b data-count="${s.gain}" data-dec="2">0</b>`}</div>`,
    vs: s => `<div class="svs"><div class="scol bad" data-at="0.3"><h4>❌ ${esc(s.bad[0])}</h4>${s.bad.slice(1).map((x, i) => `<div ${at(0.9 + i * 0.6)}>${esc(x)}</div>`).join('')}</div>
      <div class="scol good" data-at="${1.2 + s.bad.length * 0.6}"><h4>✅ ${esc(s.good[0])}</h4>${s.good.slice(1).map((x, i) => `<div ${at(1.8 + s.bad.length * 0.6 + i * 0.6)}>${esc(x)}</div>`).join('')}</div></div>`,
    flow: s => `<div class="sflow">${s.boxes.map((b, i) => `${i ? `<span class="sarr" data-at="${0.4 + i * 0.9 - 0.3}">➜</span>` : ''}<div class="sbox${i === s.boxes.length - 1 ? ' last' : ''}" data-at="${0.4 + i * 0.9}">${hi(b)}</div>`).join('')}</div>`,
    bars: s => `<div class="sbars">${s.items.map(([lab, v, txt, cls], i) => `<div class="sbr"><span>${esc(lab)}</span><div class="strk"><div class="sfill ${cls || ''}" data-at="${0.5 + i * 0.6}" style="--w:${Math.round(v * 100)}%"></div></div><b data-at="${0.5 + i * 0.6}">${esc(txt)}</b></div>`).join('')}</div>`,
    mult: s => `<table class="smult"><tr><th></th>${s.heads.map(h => `<th>${esc(h)}</th>`).join('')}<th>score</th></tr>${s.rows.map(([lab, fs, res, win], ri) =>
      `<tr class="${win ? 'win' : ''}" data-at="${0.4 + ri * 0.3}"><td><b>${esc(lab)}</b></td>${fs.map((f, i) => `<td ${at(0.8 + ri * 0.25 + i * 0.55)}>${i ? '× ' : ''}${esc(f)}</td>`).join('')}<td ${at(1.2 + fs.length * 0.55)}>= <b>${esc(res)}</b>${win ? ' 👑' : ''}</td></tr>`).join('')}</table>`,
    scatter: s => {
      const W = 360, H = 220, P = 34, [x0, x1] = s.xr, [y0, y1] = s.yr;
      const X = x => P + (x - x0) / (x1 - x0) * (W - P - 10), Y = y => H - P + 8 - (y - y0) / (y1 - y0) * (H - P - 10);
      const seg = ([a, b, c]) => {   // a·x + b·y + c = 0, clipped to the box
        const pts = [];
        [[x0, null], [x1, null], [null, y0], [null, y1]].forEach(([x, y]) => {
          if (x !== null && b){ const yy = -(a * x + c) / b; if (yy >= y0 && yy <= y1) pts.push([x, yy]); }
          if (y !== null && a){ const xx = -(b * y + c) / a; if (xx >= x0 && xx <= x1) pts.push([xx, y]); }
        });
        return pts.length >= 2 ? `x1="${X(pts[0][0])}" y1="${Y(pts[0][1])}" x2="${X(pts[1][0])}" y2="${Y(pts[1][1])}"` : '';
      };
      const n = s.lines.length;
      return `<svg class="ssc" viewBox="0 0 ${W} ${H}"><line x1="${P}" y1="${H - P + 8}" x2="${W - 6}" y2="${H - P + 8}" class="ax"/><line x1="${P}" y1="6" x2="${P}" y2="${H - P + 8}" class="ax"/>
        <text x="${W - 8}" y="${H - 6}" text-anchor="end" class="axl">${esc(s.xl)}</text><text x="6" y="14" class="axl">${esc(s.yl)}</text>
        ${s.lines.map((l, i) => `<line ${seg(l)} class="sline${i === n - 1 ? ' fin' : ''}" data-at="${1.6 + i * 1.4}" data-off="${i < n - 1 ? 1.6 + (i + 1) * 1.4 : ''}"/>`).join('')}
        ${s.pts.map(([x, y, c], i) => `<circle cx="${X(x)}" cy="${Y(y)}" r="7" class="sa spt ${c ? 'p' : 'f'}" data-at="${(0.3 + i * 0.1).toFixed(2)}"/>`).join('')}</svg>
        <div class="snote">${s.lines.map((l, i) => `<span data-at="${1.6 + i * 1.4}" data-off="${i < n - 1 ? 1.6 + (i + 1) * 1.4 : ''}">${esc(l[3])}</span>`).join('')}</div>
        <div class="skey"><span><i class="dot dP on"></i>pass</span><span><i class="dot dF on"></i>fail</span></div>`;
    },
    table: s => `<table class="stab"><tr>${s.heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${s.rows.map((r, i) => `<tr class="${(s.hl || []).includes(i) ? 'hl' : ''}" data-at="${(0.4 + i * (s.step || 0.35)).toFixed(2)}">${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>${s.note ? `<div class="snote2" data-at="${(0.8 + s.rows.length * (s.step || 0.35)).toFixed(2)}">${hi(s.note)}</div>` : ''}`,
    tree: s => {
      /* nodes: { q } or { leaf, bad }; kids: [[edge label, node], ...]; s.path = edge labels from the root */
      const W = 460, lv = [], leaves = [];
      const walk = (n, d) => { n.d = d; (n.kids || []).forEach(([, k]) => walk(k, d + 1)); if (!n.kids) leaves.push(n); };
      walk(s.root, 0);
      leaves.forEach((n, i) => { n.x = 40 + i * ((W - 80) / Math.max(1, leaves.length - 1)); });
      const place = n => { if (n.kids){ n.kids.forEach(([, k]) => place(k)); n.x = n.kids.reduce((a, [, k]) => a + k.x, 0) / n.kids.length; } };
      place(s.root);
      const depth = Math.max(...leaves.map(n => n.d)), Y = d => 22 + d * (190 / Math.max(1, depth)), H = Y(depth) + 26;
      let edges = '', nodes = '', lit = '', t = 1.4, cur = s.root;
      const all = n => { (n.kids || []).forEach(([lab, k]) => { edges += `<line x1="${n.x}" y1="${Y(n.d) + 12}" x2="${k.x}" y2="${Y(k.d) - 12}" class="te"/><text x="${(n.x + k.x) / 2 + (k.x < n.x ? -6 : 6)}" y="${(Y(n.d) + Y(k.d)) / 2 + 4}" class="tel" text-anchor="${k.x < n.x ? 'end' : 'start'}">${esc(lab)}</text>`; all(k); });
        const w = Math.max(54, String(n.q || n.leaf).length * 7.4 + 16);
        nodes += `<rect x="${n.x - w / 2}" y="${Y(n.d) - 13}" width="${w}" height="26" rx="8" class="${n.kids ? 'tq' : n.bad ? 'tl bad' : 'tl'}"/><text x="${n.x}" y="${Y(n.d) + 5}" text-anchor="middle" class="${n.kids ? 'tqt' : 'tlt'}">${esc(n.q || n.leaf)}</text>`; };
      all(s.root);
      (s.path || []).forEach(lab => { const nx = (cur.kids || []).find(([l]) => l === lab); if (!nx) return; const k = nx[1];
        lit += `<line x1="${cur.x}" y1="${Y(cur.d) + 12}" x2="${k.x}" y2="${Y(k.d) - 12}" class="tlit" data-at="${t.toFixed(2)}"/>`;
        const w = Math.max(54, String(k.q || k.leaf).length * 7.4 + 16);
        lit += `<rect x="${k.x - w / 2 - 4}" y="${Y(k.d) - 17}" width="${w + 8}" height="34" rx="11" class="tring${k.kids ? '' : ' end'}" data-at="${(t + 0.4).toFixed(2)}"/>`;
        t += 1.1; cur = k; });
      return `<svg class="stree" viewBox="0 0 ${W} ${H}"><g data-at="0.3">${edges}${nodes}</g>${lit}</svg>${s.who ? `<div class="snote2" data-at="0.9">${hi(s.who)}</div>` : ''}`;
    },
    code: s => `<pre class="scode">${s.code.split('\n').map((ln, i) => `<span ${at((0.4 + i * 0.45).toFixed(2))}>${esc(ln) || ' '}</span>`).join('')}<span ${at((0.6 + s.code.split('\n').length * 0.45).toFixed(2), 'sout')}>${esc(s.out).split('\n').map(o => '&gt;&gt;&gt; ' + o).join('\n')}</span></pre>`,
    recap: s => `<ul class="srecap">${s.items.map((x, i) => `<li ${at(0.4 + i * 0.6)}>✓ ${hi(x)}</li>`).join('')}</ul><button class="btn pri sgo" data-at="${0.6 + s.items.length * 0.6}">Start the slides ▶</button>`,

    /* ── Shorts scenes ── */
    /* guess: a question (code or words), two answer buttons; the clock waits at `hold` until a tap, then the reveal */
    guess: s => `<div class="sgtag" data-at="0.2">${hi(s.tag || '⚠ INTERVIEW QUESTION · even toppers get trapped!')}</div>
      ${s.code ? `<pre class="scode sgc" data-at="0.5">${esc(s.code)}</pre>` : ''}${s.q ? `<div class="sgq" data-at="0.5">${hi(s.q)}</div>` : ''}
      <div class="sopts" data-at="1.2">${s.opts.map((o, i) => `<button type="button" class="sopt" data-i="${i}">${hi(o)}</button>`).join('')}</div>
      <div class="sgwait" data-at="1.8">👆 ${L2('Guess it! Tap your answer', 'Guess pannunga! Unga answer-a tap pannunga')}</div><div class="sgres"></div>`,
    /* step: real objects as the data, moving frame by frame while the running code line lights up
       { cards: [[id, big, small]], lanes: [label…], code, frames: [{ lanes: [[ids]], cls: { id: 'cur'|'min'|'good'|'bad'|'dim' }, line, note }], t0, fdt } */
    step: s => { const lanes = s.lanes || [''];
      return `<div class="sstep${lanes.some(Boolean) ? ' lab' : ''}" style="--n:${s.slots || s.cards.length};--l:${lanes.length}">${lanes.map((lb, i) => `<div class="slane" style="--i:${i}">${lb ? `<span>${hi(lb)}</span>` : ''}</div>`).join('')}${s.cards.map(([id, big, small]) => `<div class="scard" data-id="${esc(id)}"><b>${esc(big)}</b>${small ? `<small>${esc(small)}</small>` : ''}</div>`).join('')}</div>
        <div class="snote3"></div><pre class="scode sstc">${s.code.split('\n').map((ln, i) => `<span data-l="${i + 1}">${esc(ln) || ' '}</span>`).join('')}</pre>`; },
    /* race: lanes run side by side, a line chart grows step by step with a live counter, then the winner
       { lanes: [{ name, v: [numbers], bust }], goal: { lt | gt | near + tol } (else: the shortest lane finishes first), dec, label, yr, t0, tick, win } */
    race: s => { const n = Math.max(...s.lanes.map(L => L.v.length)), t0 = s.t0 || 2.2, end = t0 + n * (s.tick || 0.12);
      return `<div class="scount"><span data-at="0.1" data-off="0.7">3</span><span data-at="0.7" data-off="1.3">2</span><span data-at="1.3" data-off="1.9">1</span><span data-at="1.9" data-off="2.6">GO! 🏁</span></div>
        <div class="srace" style="--c:${s.lanes.length > 4 ? 3 : 2}">${s.lanes.map((L, i) => `<div class="srl" data-i="${i}"><div class="srh"><b>${esc(L.name)}</b><span class="srk"></span></div><svg viewBox="0 0 100 42" preserveAspectRatio="none"><polyline class="srp c${i % 6}" points=""/></svg><div class="srv"></div></div>`).join('')}</div>
        <div class="snote2 srwin" data-at="${(end + 0.3).toFixed(2)}">${hi(s.win)}</div>`; },
    /* metro: stations light up one by one (a key 🔑 walks down for the roadmap style); the current one opens its pop line
       { items: [[tag, clue, answer, pop]], road, key, t0, dt } */
    metro: s => `<div class="smetro${s.road ? ' road' : ''}${s.items.length > 8 ? ' many' : ''}">${s.items.map(([tag, clue, ans, pop], i) => `<div class="sst" data-i="${i}"><span class="stg">${esc(tag)}</span><div class="smx">${clue ? `<small>${hi(clue)}</small>` : ''}<b>${hi(ans)}</b>${pop ? `<div class="spop1">${hi(pop)}</div>` : ''}</div></div>`).join('')}${s.road ? `<span class="skey2">${s.key || '🔑'}</span>` : ''}</div>`,
    /* end card of a Short: practise it in the lab, share it, next one */
    end: (s, opt) => `<div class="send"><div class="sbig" data-at="0.2">${hi(s.big || 'Now **you** try it 👇')}</div>
      ${opt.lab ? `<a class="btn pri" data-at="0.6" href="${opt.lab}">▶ ${L2('Practise this in the lab', 'Lab-la practice pannunga')}</a>` : ''}
      ${opt.share ? `<button type="button" class="btn sshare" data-at="0.9">📲 ${L2('Share with a friend', 'Friend-kku share pannunga')}</button>` : ''}
      <div class="snext" data-at="1.3">↓ ${L2('Swipe up for the next Short', 'Adutha Short-ku mela swipe pannunga')}</div></div>`,
  };

  /* scenes that redraw on every tick */
  const UPD = {
    step(el, s, t){
      if (!el._st){ let lanes = [s.cards.map(c => c[0])], line = 0, note = '';
        el._st = s.frames.map(f => { if (f.lanes) lanes = f.lanes; if (f.line !== undefined) line = f.line; if (f.note !== undefined) note = f.note; return { lanes, line, note, cls: f.cls || {} }; }); el._k = -1; }
      const k = Math.max(0, Math.min(el._st.length - 1, Math.floor((t - (s.t0 ?? 0.8)) / (s.fdt || 1.3))));
      if (k === el._k) return; el._k = k; const f = el._st[k], seen = new Set();
      f.lanes.forEach((ids, li) => ids.forEach((id, j) => { const c = el.querySelector(`.scard[data-id="${CSS.escape(id)}"]`); if (!c) return; seen.add(id);
        c.style.setProperty('--x', j); c.style.setProperty('--y', li); c.className = 'scard on ' + (f.cls[id] || ''); }));
      el.querySelectorAll('.scard').forEach(c => { if (!seen.has(c.dataset.id)) c.className = 'scard'; });
      el.querySelectorAll('.sstc span').forEach(sp => sp.classList.toggle('cur', +sp.dataset.l === f.line));
      el.querySelector('.snote3').innerHTML = hi(f.note || '');
    },
    race(el, s, t){
      const t0 = s.t0 || 2.2, tk = s.tick || 0.12, k = Math.floor((t - t0) / tk), n = Math.max(...s.lanes.map(L => L.v.length));
      if (k === el._k) return; el._k = k;
      if (!el._fin){ const all = s.lanes.flatMap(L => L.v); el._yr = s.yr || [Math.min(...all), Math.max(...all)];
        const hit = v => s.goal.near !== undefined ? Math.abs(v - s.goal.near) <= (s.goal.tol || 0.1) : s.goal.lt !== undefined ? v <= s.goal.lt : v >= s.goal.gt;
        el._fin = s.lanes.map(L => { const j = s.goal ? L.v.findIndex(hit) : L.v.length - 1; return j < 0 || L.bust ? Infinity : j; });
        const order = [...el._fin].map((f, i) => [f, i]).filter(x => x[0] < Infinity).sort((a, b) => a[0] - b[0]); el._rank = {}; order.forEach(([, i], r) => { el._rank[i] = r; }); }
      const [y0, y1] = el._yr, Y = v => (40 - (Math.max(y0, Math.min(y1, v)) - y0) / ((y1 - y0) || 1) * 36).toFixed(2);
      s.lanes.forEach((L, i) => { const p = el.querySelector(`.srl[data-i="${i}"]`), m = Math.min(k, L.v.length - 1);
        p.querySelector('.srp').setAttribute('points', k < 0 ? '' : L.v.slice(0, m + 1).map((v, j) => `${(j / Math.max(1, n - 1) * 100).toFixed(2)},${Y(v)}`).join(' '));
        p.querySelector('.srv').textContent = k < 0 ? '' : `${s.label ? s.label + ' ' : ''}${(+L.v[m]).toFixed(s.dec ?? 2)}${L.bust && k >= L.v.length - 1 ? ' 💥' : ''} · ${s.stepword || 'step'} ${m}`;
        const done = k >= el._fin[i]; p.classList.toggle('fin', done); p.classList.toggle('bust', !!L.bust && k >= L.v.length - 1);
        p.querySelector('.srk').textContent = done ? ['🥇', '🥈', '🥉', '4th', '5th', '6th'][el._rank[i]] : ''; });
    },
    metro(el, s, t){
      const k = Math.floor((t - (s.t0 ?? 0.6)) / (s.dt || 1.2)); if (k === el._k) return; el._k = k;
      el.querySelectorAll('.sst').forEach((st, i) => { st.classList.toggle('lit', i <= k); st.classList.toggle('cur', i === Math.min(k, s.items.length - 1)); });
      const key = el.querySelector('.skey2'), cur = el.querySelector('.sst.cur');
      if (key && cur) key.style.top = (cur.offsetTop + 6) + 'px';
    },
  };

  /* lines every Short shares: after a right / wrong guess, and the end card */
  const TA = {
    ok: 'சூப்பர்! கரெக்ட் ஆன்சர். ட்ராப்ல நீங்க மாட்டல.',
    no: 'அச்சச்சோ, மாட்டிக்கிட்டீங்க! பரவாயில்ல, நிறைய பேர் இங்க தான் மாட்டுவாங்க.',
    end: 'இப்போ நீங்களே லேப்ல கோட் ரன் பண்ணி ட்ரை பண்ணுங்க. அடுத்த ஷார்ட்டுக்கு மேல ஸ்வைப் பண்ணுங்க!',
  };

  function mount(host, S, opt = {}){
    const box = document.createElement('div'); box.className = 'sty';
    host.prepend(box);
    let i = 0, t = 0, playing = false, last = 0, raf = 0, el = null;
    const total = S.scenes.reduce((a, s) => a + s.dur, 0);
    /* voice of the scene on screen (opt.voiceId = the folder of its recordings: the Short's id, or sNN for a story).
       Only a Short or story with Tamil lines of its own talks: shared lines alone (the end card) never switch the voice on. */
    const VID = opt.voiceId && S.scenes.some(s => s.ta && !s.vid) ? opt.voiceId : null;
    const clipsNow = () => {
      const s = S.scenes[i]; if (!VID || !s || !el) return null;
      const dir = s.vid || VID, k = s.vk ?? i;
      if (s.t === 'guess' && el.dataset.ans){
        const out = [VOICE.clip('_', el.dataset.ans, TA[el.dataset.ans], el.dataset.ans === 'ok' ? 'Correct!' : 'Trapped!')];
        if (s.whyTa) out.push(VOICE.clip(dir, k + 'w', s.whyTa, s.why));
        return out;
      }
      return s.ta ? [VOICE.clip(dir, k, s.ta, s.cap)] : null;
    };
    const hint = v => { const h = box.querySelector('.svhint'); if (h) h.hidden = !v; box.classList.toggle('vmuted', v); };
    const speak = () => {
      const c = clipsNow(); hint(false);
      if (!c || !VOICE.isOn()) return VOICE.stop(box);
      VOICE.play(box, c, r => { if (r === 'blocked') hint(true); });
    };
    const unmute = () => { speak(); if (!playing) resume(); };
    const poster = () => {
      cancelAnimationFrame(raf); playing = false; VOICE.stop(box);
      box.className = 'sty poster';
      box.innerHTML = `<button class="spost" type="button">${BOT}<span class="spk">🎬 ${L2('60-second story', '60-second kadhai')} · ${Math.round(total)} s</span><span class="sph">${hi(S.hook)}</span><span class="spp"><span class="splay">▶</span> ${opt.seen ? L2('Watch again', 'Thirumba paarunga') : L2('Watch first, then read the slides', 'Modhalla idha paarunga, appuram slides')}</span></button>`;
      box.querySelector('.spost').onclick = () => { opt.onPlay && opt.onPlay(); start(0); };
    };
    const vert = opt.vertical ? ' vert' : '';
    const shell = () => {
      box.className = 'sty' + vert;
      box.innerHTML = `${opt.badge ? `<div class="sepi"><span>${esc(opt.badge)}</span>${opt.brand ? `<b>${esc(opt.brand)}</b>` : ''}</div>` : ''}<div class="sbar">${S.scenes.map(() => '<span><i></i></span>').join('')}</div>
        <div class="sstage"><div class="sscene"></div>${BOT}${VID ? `<button type="button" class="svhint" hidden>🔊 ${L2('Tap for the Tamil voice', 'Tamil voice-ku tap pannunga')}</button>` : ''}</div>
        <div class="scap"></div>
        <div class="sctl"><button data-s="prev" title="Previous scene">⏮</button><button data-s="play" class="sp" title="Pause / play">⏸</button><button data-s="next" title="Next scene">⏭</button><button data-s="again" title="Watch from the start">↺</button><span class="sgrow"></span>${VID ? '<button data-s="voice" class="svoice">🔊</button><button data-s="speed" class="sspeed" title="Voice speed">1×</button>' : ''}${LANGBTN}${opt.vertical ? '' : `<button data-s="close" title="Close the story">✕ ${L2('Close', 'Mooda')}</button>`}</div>`;
      box.querySelector('.sstage').onclick = e => { if (e.target.closest('.sgo, button, a')) return; if (box.classList.contains('vmuted') && VOICE.isOn()) unmute(); else toggle(); };
      const vb = box.querySelector('[data-s="voice"]');
      if (vb){
        vb.onclick = () => { VOICE.setOn(!VOICE.isOn()); if (VOICE.isOn()) speak(); else hint(false); };
        box.querySelector('[data-s="speed"]').onclick = () => VOICE.nextSpeed();
        box.querySelector('.svhint').onclick = e => { e.stopPropagation(); unmute(); };
        VOICE.label();
      }
      box.querySelector('[data-s="prev"]').onclick = () => go(Math.max(0, i - 1));
      box.querySelector('[data-s="next"]').onclick = () => (i < S.scenes.length - 1 ? go(i + 1) : opt.vertical ? (opt.onEnd && opt.onEnd()) : poster());
      box.querySelector('[data-s="play"]').onclick = toggle;
      box.querySelector('[data-s="again"]').onclick = () => go(0);
      const cl = box.querySelector('[data-s="close"]'); if (cl) cl.onclick = poster;
    };
    const answer = (s, pick) => {
      if (el.dataset.ans) return;
      const ok = pick === s.ans; el.dataset.ans = ok ? 'ok' : 'no';
      el.querySelectorAll('.sopt').forEach((b, j) => { b.classList.add(j === s.ans ? 'right' : j === pick ? 'wrong' : 'off'); b.disabled = true; });
      el.querySelector('.sgwait').style.display = 'none';
      const r = el.querySelector('.sgres');
      r.innerHTML = `<div class="sgv ${ok ? 'ok' : 'no'}">${ok ? '✅ ' + L2('Correct! You beat the trap.', 'Correct! Trap-la maattala.') : '😱 ' + L2('Trapped! The answer is', 'Maattikiteenga! Answer') + ' <b>' + hi(s.opts[s.ans]) + '</b>'}</div>${s.why ? `<div class="sgwhy">${L2(hi(s.why), s.whyTg ? hi(s.whyTg) : '')}</div>` : ''}`;
      r.classList.add('on');
      t = Math.max(t, s.hold || 2.2) + 0.01;
      opt.onAnswer && opt.onAnswer(ok);
      speak();   // "correct / trapped", then the why
      if (!playing) resume();
    };
    const go = n => {
      i = n; t = 0;
      const s = S.scenes[i];
      el = box.querySelector('.sscene');
      el._st = null; el._k = undefined; el._fin = null; delete el.dataset.ans;
      el.className = 'sscene t-' + s.t;
      el.innerHTML = `<div class="stitle" data-at="0">${hi(s.title)}</div><div class="sbody">${R[s.t](s, opt)}</div>`;
      box.querySelector('.scap').innerHTML = L2(esc(s.cap), s.tg ? esc(s.tg) : '');
      box.querySelectorAll('.sbar span').forEach((b, j) => { b.className = j < i ? 'done' : ''; b.firstChild.style.width = j < i ? '100%' : '0'; });
      const g = el.querySelector('.sgo'); if (g) g.onclick = () => { poster(); opt.onDone && opt.onDone(); };
      el.querySelectorAll('.sopt').forEach(b => { b.onclick = e => { e.stopPropagation(); answer(s, +b.dataset.i); }; });
      const sh = el.querySelector('.sshare'); if (sh) sh.onclick = e => { e.stopPropagation(); opt.share(); };
      tick(0, true);
      speak();
      if (!playing) resume();
    };
    const tick = (dt, first) => {
      t += dt;
      const s = S.scenes[i], talking = VOICE.owns(box);
      if (s.t === 'guess' && !el.dataset.ans && t > (s.hold || 2.2)) t = s.hold || 2.2;   // wait for the tap
      if (talking && t > s.dur) t = s.dur;   // the scene lasts until its voice ends
      if (UPD[s.t]) UPD[s.t](el, s, t);
      el.querySelectorAll('[data-at]').forEach(e => {
        const on = t >= +e.dataset.at, off = e.dataset.off && t >= +e.dataset.off;
        e.classList.toggle('on', on && !off); e.classList.toggle('gone', !!off);
      });
      el.querySelectorAll('[data-count]').forEach(e => {
        const a = +e.closest('[data-at]').dataset.at, k = Math.max(0, Math.min(1, (t - a) / 1.2));
        e.textContent = (+e.dataset.count * k).toFixed(+e.dataset.dec || 0);
      });
      box.querySelector('.sbar span:nth-child(' + (i + 1) + ') i').style.width = Math.min(100, t / s.dur * 100) + '%';
      if (!first && t >= s.dur && !talking){ if (i < S.scenes.length - 1) go(i + 1); else { pause(); opt.onEnd && opt.onEnd(); } }
    };
    const loop = now => {
      if (!playing) return;
      if (!box.isConnected){ playing = false; VOICE.stop(box); return; }   // the page moved on (another topic)
      if (!opt.vertical && box.offsetParent === null) return pause();     // its tab is hidden
      const dt = Math.min(0.1, (now - last) / 1000); last = now; tick(dt); raf = requestAnimationFrame(loop);
    };
    const resume = () => { playing = true; box.classList.remove('paused'); const b = box.querySelector('[data-s="play"]'); if (b) b.textContent = '⏸'; VOICE.resume(box); last = performance.now(); raf = requestAnimationFrame(loop); };
    const pause = () => { playing = false; cancelAnimationFrame(raf); box.classList.add('paused'); const b = box.querySelector('[data-s="play"]'); if (b) b.textContent = '▶'; VOICE.pause(box); };
    const toggle = () => (playing ? pause() : (i === S.scenes.length - 1 && t >= S.scenes[i].dur && !VOICE.owns(box) ? go(0) : resume()));
    const start = n => { shell(); playing = false; go(n); };
    if (opt.autoplay) start(0); else if (opt.vertical){ shell(); go(0); pause(); } else poster();
    return { stop: () => { cancelAnimationFrame(raf); playing = false; VOICE.stop(box); }, pause, play: () => (playing ? 0 : resume()), restart: () => go(0), seek: (n, tt) => { go(n); pause(); tick(tt); }, box };
  }
  return { mount, TA };
})();
