/* ═════════ Maths kit: graphs, sliders, step-by-step derivations, number checks ═════════
   Used by the Learn and Maths lab tabs. No libraries: plain SVG and KaTeX (tex()). */
const MK = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const nice = x => { const r = Math.round(x * 1000) / 1000; return Math.abs(r) >= 1000 ? r.toExponential(1) : String(r); };

  /* plot(el, opt) draws axes, grid, curves and points. Returns { draw(opt) } to redraw with new options.
     opt: { x: [min, max], y: [min, max], xlabel, ylabel, fns: [{ f, color, label, dash }], points: [{ x, y, color, label }],
            vlines: [{ x, color, label }], hlines: [{ y, color, label }], segs: [{ x1, y1, x2, y2, color }], w, h } */
  function plot(el, opt){
    const W = opt.w || 640, Hh = opt.h || 380, L = 56, R = 18, T = 26, B = 48;
    el.innerHTML = `<svg class="mkplot" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(opt.ylabel || 'graph')}"></svg>`;
    const svg = el.querySelector('svg');
    const draw = o => {
      o = Object.assign({}, opt, o || {});
      const [x0, x1] = o.x, [y0, y1] = o.y;
      const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => T + (y1 - v) / (y1 - y0) * (Hh - T - B);
      const ticks = (a, b, n) => { const step = Math.pow(10, Math.floor(Math.log10((b - a) / n))); const m = [1, 2, 5, 10].find(k => (b - a) / (step * k) <= n) * step; const out = []; for (let v = Math.ceil(a / m) * m; v <= b + 1e-9; v += m) out.push(Math.round(v / m) * m); return out; };
      let s = '';
      /* zones: bands: [{ x1, x2, color, label }] across the plot; hbands: [{ y1, y2, color, label }] */
      (o.bands || []).forEach(b => { const a = X(Math.max(b.x1, x0)), z = X(Math.min(b.x2, x1)); s += `<rect x="${a}" y="${T}" width="${Math.max(0, z - a)}" height="${Hh - B - T}" fill="${b.color}" opacity="${b.op || 0.16}"/>${b.label ? `<text x="${(a + z) / 2}" y="${T - 8}" class="bl" text-anchor="middle" fill="${b.text || b.color}">${esc(b.label)}</text>` : ''}`; });
      (o.hbands || []).forEach(b => { const a = Y(Math.min(b.y2, y1)), z = Y(Math.max(b.y1, y0)); s += `<rect x="${L}" y="${a}" width="${W - L - R}" height="${Math.max(0, z - a)}" fill="${b.color}" opacity="${b.op || 0.16}"/>${b.label ? `<text x="${W - R - 6}" y="${a + 15}" class="bl" text-anchor="end" fill="${b.text || b.color}">${esc(b.label)}</text>` : ''}`; });
      ticks(x0, x1, 8).forEach(v => { s += `<line x1="${X(v)}" y1="${T}" x2="${X(v)}" y2="${Hh - B}" class="g"/><text x="${X(v)}" y="${Hh - B + 16}" class="tk" text-anchor="middle">${nice(v)}</text>`; });
      ticks(y0, y1, 6).forEach(v => { s += `<line x1="${L}" y1="${Y(v)}" x2="${W - R}" y2="${Y(v)}" class="g"/><text x="${L - 6}" y="${Y(v) + 4}" class="tk" text-anchor="end">${nice(v)}</text>`; });
      const ax = Math.min(Math.max(0, y0), y1), ay = Math.min(Math.max(0, x0), x1);
      s += `<line x1="${L}" y1="${Y(ax)}" x2="${W - R}" y2="${Y(ax)}" class="ax"/><line x1="${X(ay)}" y1="${T}" x2="${X(ay)}" y2="${Hh - B}" class="ax"/>`;
      if (o.xlabel) s += `<text x="${(L + W - R) / 2}" y="${Hh - 8}" class="lb" text-anchor="middle">${esc(o.xlabel)}</text>`;
      if (o.ylabel) s += `<text x="14" y="${(T + Hh - B) / 2}" class="lb" text-anchor="middle" transform="rotate(-90 14 ${(T + Hh - B) / 2})">${esc(o.ylabel)}</text>`;
      (o.hlines || []).forEach(h => { s += `<line x1="${L}" y1="${Y(h.y)}" x2="${W - R}" y2="${Y(h.y)}" stroke="${h.color || '#d97706'}" stroke-dasharray="5 4" stroke-width="1.5"/>${h.label ? `<text x="${W - R - 4}" y="${Y(h.y) - 5}" class="tk" text-anchor="end" fill="${h.color || '#d97706'}">${esc(h.label)}</text>` : ''}`; });
      (o.vlines || []).forEach(h => { s += `<line x1="${X(h.x)}" y1="${T}" x2="${X(h.x)}" y2="${Hh - B}" stroke="${h.color || '#d97706'}" stroke-dasharray="5 4" stroke-width="1.5"/>${h.label ? `<text x="${X(h.x) + 4}" y="${T + 12}" class="tk" fill="${h.color || '#d97706'}">${esc(h.label)}</text>` : ''}`; });
      (o.fns || []).forEach(fn => {
        let d = '', pen = false; const n = 240;
        for (let i = 0; i <= n; i++){ const xv = x0 + (x1 - x0) * i / n, yv = fn.f(xv); if (!Number.isFinite(yv) || yv < y0 - (y1 - y0) || yv > y1 + (y1 - y0)){ pen = false; continue; } const cy = Math.min(Math.max(Y(yv), T - 4), Hh - B + 4); d += (pen ? 'L' : 'M') + X(xv).toFixed(1) + ' ' + cy.toFixed(1); pen = true; }
        s += `<path d="${d}" fill="none" stroke="${fn.color || '#2e44b8'}" stroke-width="${fn.width || 2.5}" ${fn.dash ? 'stroke-dasharray="6 5"' : ''}/>`;
      });
      (o.segs || []).forEach(g => { s += `<line x1="${X(g.x1)}" y1="${Y(g.y1)}" x2="${X(g.x2)}" y2="${Y(g.y2)}" stroke="${g.color || '#667085'}" stroke-width="${g.width || 2}" ${g.dash ? 'stroke-dasharray="4 4"' : ''}/>`; });
      (o.points || []).forEach(p => { s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${p.r || 6}" fill="${p.color || '#d97706'}" stroke="#fff" stroke-width="2"/>${p.label ? `<text x="${X(p.x) + (p.left ? -9 : 9)}" y="${Y(p.y) - 10}" class="pl" text-anchor="${p.left ? 'end' : 'start'}" ${p.color ? `fill="${p.color}"` : ''}>${esc(p.label)}</text>` : ''}`; });
      (o.texts || []).forEach(t => { s += `<text x="${X(t.x)}" y="${Y(t.y)}" class="an" text-anchor="${t.anchor || 'start'}" fill="${t.color || '#344054'}">${esc(t.t)}</text>`; });
      const leg = (o.fns || []).filter(f => f.label);
      if (leg.length) s += leg.map((f, i) => `<g transform="translate(${L + 10 + i * 150},${T + 8})"><line x1="0" y1="0" x2="18" y2="0" stroke="${f.color || '#2e44b8'}" stroke-width="3" ${f.dash ? 'stroke-dasharray="6 5"' : ''}/><text x="24" y="4" class="tk">${esc(f.label)}</text></g>`).join('');
      svg.innerHTML = s;
    };
    draw();
    return { draw };
  }

  /* slider row: label, range input and live value */
  function slider(host, { label, min, max, step, value, fmt, onInput }){
    const id = 'sl' + Math.random().toString(36).slice(2, 8);
    host.insertAdjacentHTML('beforeend', `<div class="mkslider"><label for="${id}">${label}</label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"><output>${(fmt || nice)(+value)}</output></div>`);
    const row = host.lastElementChild, inp = row.querySelector('input'), out = row.querySelector('output');
    const go = () => { out.textContent = (fmt || nice)(+inp.value); onInput(+inp.value); };
    inp.addEventListener('input', go);
    return { get: () => +inp.value, set: v => { inp.value = v; go(); }, go };
  }

  /* derivation stepper: steps = [[explanation html, tex or ''], ...]; shows one step at a time */
  function derive(host, steps, title){
    host.innerHTML = `<div class="derive"><div class="dhead"><b>${title || 'Derivation'}</b><span class="stepinfo" data-d="info"></span></div><ol class="dsteps"></ol>
      <div class="actl"><button class="btn pri" data-d="next">Show next step ▶</button><button class="btn" data-d="auto">▶ Auto play</button><button class="btn" data-d="all">Show all</button><button class="btn ghost" data-d="hide">↺ Start again</button></div></div>`;
    const ol = host.querySelector('.dsteps'), q = k => host.querySelector(`[data-d="${k}"]`);
    let n = 0;
    const show = () => {
      ol.innerHTML = steps.slice(0, n).map(([w, t], i) => `<li class="${i === n - 1 ? 'new' : ''}"><div>${w}</div>${t ? `<div class="mh-sm">${tex(t)}</div>` : ''}</li>`).join('');
      q('info').textContent = n ? `Step ${n} of ${steps.length}` : `${steps.length} steps`;
      q('next').disabled = n >= steps.length; q('all').disabled = n >= steps.length;
      q('next').textContent = n === 0 ? 'Start the derivation ▶' : 'Show next step ▶';
    };
    let timer = null;
    const stopT = () => { clearInterval(timer); timer = null; q('auto').textContent = '▶ Auto play'; };
    const play = () => {
      if (timer){ stopT(); return; }
      if (n >= steps.length){ n = 0; show(); }
      q('auto').textContent = '❚❚ Pause';
      const tick = () => { if (!host.isConnected){ stopT(); return; } if (n < steps.length){ n++; show(); const li = ol.lastElementChild; if (li) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } if (n >= steps.length) stopT(); };
      tick(); timer = setInterval(tick, 2800);
    };
    q('next').onclick = () => { stopT(); if (n < steps.length){ n++; show(); } };
    q('all').onclick = () => { stopT(); n = steps.length; show(); };
    q('hide').onclick = () => { stopT(); n = 0; show(); };
    q('auto').onclick = play;
    show();
    return { play, restart: () => { stopT(); n = 0; show(); play(); }, stop: stopT };
  }

  /* compare a typed number with the answer: accepts 0.94, .940, 94% (when pct), fractions like 9/14 */
  function readNum(s){
    s = String(s).trim().replace(/,/g, '');
    if (!s) return NaN;
    const pct = /%$/.test(s); if (pct) s = s.slice(0, -1);
    let v = NaN;
    if (/^[-+]?\d*\.?\d+\s*\/\s*[-+]?\d*\.?\d+$/.test(s)){ const [a, b] = s.split('/').map(Number); v = a / b; }
    else if (/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) v = Number(s);
    return pct ? v / 100 : v;
  }
  const close = (got, ans, tol) => Number.isFinite(got) && Math.abs(got - ans) <= (tol ?? Math.max(0.001, Math.abs(ans) * 0.005));

  /* linked step animation (same idea as the C lab): the working or code on the LEFT with the current line lit,
     the picture in the MIDDLE, and every value on the RIGHT with its plain-English name and how we got it.
     frames: [{ pic: html, lines: [html] (or opt.lines), upto: lines shown (default all), on: n | [n],
                vars: [{ k: 'p', name: 'share of Yes days', v: '0.643', calc: '9 ÷ 14', hot: true }], cap: html }]
     opt: { code: true for dark code lines, title: heading of the left panel, speed: ms per step } */
  function linked(el, frames, opt = {}){
    el.innerHTML = `<div class="lstage"><div class="lpic"></div><div class="lleft"><div class="lhead">${opt.title || (opt.code ? 'The code' : 'The working')}</div><div class="lform${opt.code ? ' acode' : ''}"></div></div><div class="lvars"><div class="lhead">${L2('The values: what each one means, and how we got it', 'Values: ovvonnum enna, epdi vandhuchu')}</div><div class="lvlist"></div></div></div><div class="acap"></div>`;
    const q = s => el.querySelector(s);
    const render = fr => {
      const lines = fr.lines || opt.lines || [], on = [].concat(fr.on ?? []), upto = fr.upto ?? lines.length;
      q('.lform').innerHTML = lines.map((l, i) => i < upto ? `<div class="${on.includes(i) ? 'on' : ''}">${l || '&nbsp;'}</div>` : '').join('');
      q('.lpic').innerHTML = fr.pic || '';
      q('.lvlist').innerHTML = (fr.vars || []).map(v => `<div class="lvar${v.hot ? ' hot' : ''}${v.ghost ? ' ghost' : ''}"><div class="lk">${v.k}</div><div class="ln">${v.name}</div><div class="lval">${v.v}</div>${v.calc ? `<div class="lcalc">${v.calc}</div>` : ''}</div>`).join('') || '<p class="stepinfo">Nothing yet.</p>';
      q('.acap').innerHTML = Array.isArray(fr.cap) ? L2(fr.cap[0], fr.cap[1]) : (fr.cap || '');
      if (fr.after) fr.after(q('.lpic'));
      const lit = q('.lform .on'); if (lit && lit.scrollIntoView && q('.lform').scrollHeight > q('.lform').clientHeight) q('.lform').scrollTop = lit.offsetTop - 40;
    };
    return animPlayer(el, frames, render, opt.speed || 2600);
  }

  /* tour(host, pl, steps, { title, onEnd }): steps = [{ t: html, tex, draw: plot options }].
     Each step redraws the graph to show one idea of the derivation. "Back to the slider" hands the graph back. */
  function tour(host, pl, steps, opt = {}){
    host.innerHTML = `<div class="tour"><div class="dhead"><b>${opt.title || 'How the formula works on this graph'}</b><span class="stepinfo" data-t="info"></span></div><div class="tbody" data-t="body"></div>
      <div class="actl"><button class="btn" data-t="prev">◀ Back</button><button class="btn pri" data-t="next">Start the tour ▶</button><button class="btn" data-t="auto">▶ Auto play</button><button class="btn ghost" data-t="end">✕ Back to the slider</button></div></div>`;
    const q = k => host.querySelector(`[data-t="${k}"]`);
    let i = -1, timer = null;
    const show = () => {
      const st = steps[i];
      q('info').textContent = i < 0 ? `${steps.length} steps` : `Step ${i + 1} of ${steps.length}`;
      q('body').innerHTML = i < 0 ? `<p class="stepinfo">${L2('Press <b>Start the tour</b>: the graph shows how the formula works, one idea at a time.', '<b>Start the tour</b> press pannunga: formula epdi work aagudhu nu graph-la step by step kaattum.')}</p>`
        : `<div class="tstep">${st.t}</div>${st.tex ? `<div class="mh-sm">${tex(st.tex)}</div>` : ''}`;
      if (i >= 0) pl.draw(st.draw || {});
      q('prev').disabled = i <= 0; q('next').disabled = i >= steps.length - 1;
      q('next').textContent = i < 0 ? 'Start the tour ▶' : 'Next step ▶';
    };
    const stopT = () => { clearInterval(timer); timer = null; q('auto').textContent = '▶ Auto play'; };
    q('next').onclick = () => { stopT(); if (i < steps.length - 1){ i++; show(); } };
    q('prev').onclick = () => { stopT(); if (i > 0){ i--; show(); } };
    q('auto').onclick = () => {
      if (timer){ stopT(); return; }
      if (i >= steps.length - 1) i = -1;
      q('auto').textContent = '❚❚ Pause';
      const tick = () => { if (!host.isConnected){ stopT(); return; } if (i < steps.length - 1){ i++; show(); } if (i >= steps.length - 1) stopT(); };
      tick(); timer = setInterval(tick, 3600);
    };
    q('end').onclick = () => { stopT(); i = -1; show(); if (opt.onEnd) opt.onEnd(); };
    show();
    return { stop: stopT };
  }

  return { plot, slider, derive, readNum, close, nice, linked, tour };
})();
