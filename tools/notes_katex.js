/* Used by tools/build_notes.py: renders TeX with the lab's own KaTeX (vendor/katex), so the notes need no script to show maths.
   stdin: JSON [[tex, display], …]   stdout: JSON [html or {err}, …] */
const katex = require('../vendor/katex/katex.min.js');
let buf = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', d => buf += d);
process.stdin.on('end', () => {
  const out = JSON.parse(buf).map(([tex, display]) => {
    try { return katex.renderToString(tex, { displayMode: !!display, throwOnError: true, output: 'html' }); }
    catch (e) { return { err: String(e.message || e) + '  in: ' + tex }; }
  });
  process.stdout.write(JSON.stringify(out));
});
