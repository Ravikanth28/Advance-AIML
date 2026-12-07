/* Checks the ML Playground challenges without a browser:  node tools/check_playground.js
   For every topic in PLAYGROUND.PRESETS: English + Thanglish for every text, a valid answer, a start state that
   does not already finish the challenge, a "do" step that the controls can reach, and every fact in verify(). */
const PG = require('../js/playground.js');
const probs = [], pct = v => Math.round(v * 100), R = (d, m, p) => PG.run(d, m, p);
const need = (ok, msg) => { if (!ok) probs.push(msg); };
const pair = a => Array.isArray(a) && a.length === 2 && a.every(s => typeof s === 'string' && s.trim() && !/undefined|NaN/.test(s));
const grid = k => { const d = PG.PARAMS[k], out = []; for (let v = d.min; v <= d.max + 1e-9; v += d.step) out.push(v); return out; };
let total = 0;
for (const [num, pre] of Object.entries(PG.PRESETS)){
  const tag = `Topic ${num}`;
  need(pair(pre.note), `${tag}: note needs [en, tg]`);
  pre.data.forEach(d => need(PG.DATA[d], `${tag}: unknown data ${d}`)); pre.models.forEach(m => need(PG.MODELS[m], `${tag}: unknown model ${m}`));
  pre.ch.forEach((c, i) => {
    const t = `${tag} challenge ${i + 1}`; total++;
    ['title', 'q', 'do', 'why'].forEach(k => need(pair(c[k]), `${t}: ${k} needs [en, tg]`));
    need(c.opts.length === 3 && c.opts.every(pair), `${t}: 3 options, each [en, tg]`);
    need(Number.isInteger(c.ans) && c.ans >= 0 && c.ans < c.opts.length, `${t}: ans out of range`);
    need(pre.data.includes(c.data) && pre.models.includes(c.model), `${t}: its data/model must be offered in this topic`);
    const s0 = { data: c.data, model: c.model, p: Object.assign({}, PG.DEFAULTS, pre.start, c.start) };
    need(!c.when(s0), `${t}: the start state already finishes it`);
    let reach = false;                                                    // can the Data / Model boxes and the sliders reach "do"?
    for (const d of pre.data) for (const m of pre.models){
      const ks = PG.MODELS[m].params; let states = [{}];
      ks.forEach(k => { states = states.flatMap(s => grid(k).map(v => Object.assign({}, s, { [k]: v }))); });
      if (states.some(p => c.when({ data: d, model: m, p: Object.assign({}, s0.p, p) }))) reach = true;
    }
    need(reach, `${t}: no reachable control setting finishes it`);
    const t0 = Date.now(), facts = c.verify(R, pct);
    facts.forEach(([label, ok]) => need(ok, `${t}: claim "${label}" is false`));
    console.log(`${tag} · ${c.title[0]} — ${facts.length} facts ${facts.every(f => f[1]) ? 'OK' : 'FAIL'} (${Date.now() - t0} ms)`);
  });
}
console.log(`${Object.keys(PG.PRESETS).length} topics, ${total} challenges`);
if (probs.length){ console.log(`\n${probs.length} PROBLEM(S):`); probs.forEach(p => console.log(' ✗', p)); process.exit(1); }
console.log('playground OK');
