/* Builds js/summary.js: a small index of every lesson (title, search words, formulas, exercise count).
   The home page and the lab sidebar / search / formula sheet use it, so they never need to download all lessons.
   Run after adding or changing a lesson:   node tools/build_summary.js   */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = { LESSONS: [], R: String.raw, tex: () => '', esc: s => String(s), console };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/course.js'), 'utf8') + '\nthis.COURSE = COURSE;', ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/playground.js'), 'utf8') + '\nthis.PLAYGROUND = PLAYGROUND;', ctx);   // its challenges count as exercises
for (const f of ctx.COURSE.files) vm.runInContext(fs.readFileSync(path.join(root, 'lessons', f + '.js'), 'utf8'), ctx, { filename: f });
const strip = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const out = {};
ctx.LESSONS.sort((a, b) => a.num - b.num).forEach(L => {
  out[L.num] = {
    title: L.title, sub: strip(L.sub),
    words: strip(L.slides.map(x => x.t).join(' · ')),
    formulas: L.formulas || [],
    n: L.predict.length + (L.numeric || []).length + L.tryit.length + ctx.PLAYGROUND.count(L.num),   // + ML Playground challenges
    ...(L.tryit.findIndex(t => t.label === 'Bug hunt') >= 0 ? { bug: L.tryit.findIndex(t => t.label === 'Bug hunt') } : {}),   // the sidebar shows 🐞 until it is solved
  };
});
fs.writeFileSync(path.join(root, 'js/summary.js'), '/* made by tools/build_summary.js — do not edit by hand */\nconst SUMMARY = ' + JSON.stringify(out) + ';\n');
console.log('summary:', Object.keys(out).length, 'lessons,', fs.statSync(path.join(root, 'js/summary.js')).size, 'bytes');
