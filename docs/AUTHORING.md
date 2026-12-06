# How to write a topic for the U23ADT408 ML lab

One topic = one file `lessons/<file>.js`. The finished example to copy from is
`lessons/u1-09-entropy-information-gain.js` (Topic 9). Read this guide first, then read the parts of Topic 9 named below.

**Do not edit** `js/app.js`, `js/mathkit.js`, `css/lab.css`, `js/course.js`, `index.html`, `lab.html` or any other lesson.
Everything a topic needs lives inside its own file. (The topic is registered in `course.js` by the lead, not by you.)

## The audience and the aim

B.Tech AI & DS, semester IV, Tamil Nadu. Many students find English explanations hard. The aim: a student who opens
the topic **understands the theory, can do the maths by hand in the exam, and can implement it in Python**.
Teach from zero: every new word is explained in easy words, then in maths, then in ML, with an example, **before** it is used.
Numbers must be correct: compute every number with Python before you write it.

## Thanglish (Tamil in English letters) for every explanation

Every sentence a student reads has an English version and a Thanglish version. One button switches the whole page.
Style (copy the tone of Topic 9): simple spoken Tamil written in English letters, technical words stay in English.
- "Bag-la 7 green, 1 red irukku. Red edutha surprise romba adhigam (3 bits)."
- "Ovvoru group-ayum size-aal weight pannunga, appuram add pannunga."
- "Idhu dhaan maximum. Slope zero aagura idam."
Use backtick strings for Thanglish (apostrophes are common). Keep maths, code and numbers identical in both versions.

Helpers (define them at the top of your file, as in Topic 9 lines 1–68 and 425–430):
```js
const T = s => tex(s, false);                                  // inline maths
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a; // English + Thanglish inline text (safe on the home page)
```
`L2s(en, tg)` gives both; the page shows one. Use it for any text that is not covered by a `tg` field below.

## File skeleton (write the tg parts inline, next to the English)

```js
/* Topic N · Title (Unit X · … · COn) */
(() => {
const T = s => tex(s, false);
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a;
/* data + maths helpers (JS versions of the formulas, used by slides, Maths lab and animations) */
...
LESSONS.push({
 num: N, co: 'CO1', k: 'K3', title: '…', sub: 'one line: what the student will be able to do',
 formulas: [ [name, R`tex`, 'note'], … ],                 // 4–8; shown on the formula sheet
 slides: [ … ],
 mathlab: [ … ],
 examples: [ … ],
 predict: [ … ], numeric: [ … ], fill: [ … ], tryit: [ … ],
 bridge: BRIDGE, alerts: ALERTS,
 exam: { partA: [ … ], partB: [ … ] },
 anims: { name(el){ … }, … },
});
})();
```
Run `node --check` on the file after every big edit.

## 1 · Learn: slides (12–18)

```js
{ k: 'New word', t: 'Title of the slide', b: `English HTML`, tb: `Thanglish HTML (same tables/maths, Thanglish words)`,
  derive: { title, steps: [[html, R`tex`], …], tg: { title, steps: [html, …] } },   // optional step-by-step derivation
  help: { say, words: [[word, meaning]], formula: [[R`tex`, note]], symbols: [[T('p'), meaning, value here]],
          steps: [[explanation, R`tex`], …], answer, eg,
          tg: { say, steps: [same count], answer, eg } },            // the "∑ Explain the maths" panel
  check: { q, opts: ['…' or ['en', 'tg']], ans: 1, why, hint, tg: { q, why, hint } } }   // ✋ quick check under the slide
```
- **Slide 1 must be `k: 'Real life first'`**: a real-life story (Indian context welcome: doctor, bank, cricket, exam
  results, shop) that shows *why* the topic exists, with both versions (`b`, `tb`). See Topic 9 `STORY_SLIDE` (line 431).
- Then: a slide that lists the new words (glossary), each new word with a **word box** + an **animation**
  (`<div class="anim" data-anim="name"></div>`), the theory and derivations, worked examples with tables, a warning /
  common-mistakes slide, a **`k: 'Maths ↔ code'` bridge slide** (see `BRIDGE_ROWS` / `BRIDGE_SLIDE`, line 469), then the
  code-trace slides.
- A slide that contains an animation must **not** have `tb` (the animation would be hidden). Write its text with
  `${L2s(\`en\`, \`tg\`)}` inside `b` instead.
- **At least 6 slides with a `check`.** Every slide with ideas or numbers has a `help`.
- Word box: copy Topic 9's `wordBox`, but give it the Thanglish directly: `wordBox(word, plain, maths, ml, { plain: tg, ml: tg })`.
- Useful classes: `big`, `fbox` (formula box), `remember`, `t` (table), `glossary`, `pts` (list), `stepinfo` (small grey),
  `word`, `bag`, `balls` / `ball g|r|y|n`, `story2`, `uses`. Colours: var(--acc) green, var(--red), var(--blue), var(--purple).

## 2 · Animations (at least 3, in `anims`)

`MK.linked(el, frames, opt)` draws the picture on top, the working (or code) lines below left with the current line lit,
and every value below right with its meaning and how it was obtained. Study Topic 9 `anims` (line 1510): `surprise`,
`split` and `codetrace`.
```js
frames: [{ pic: html, lines: [html, …], upto: n, on: i or [i, j],
           vars: [{ k: 'p', name: L2s('share of Yes', 'Yes pangu'), v: '0.643', calc: '9 ÷ 14', hot: true }],
           cap: ['English caption', 'Thanglish caption'], after: picEl => { /* e.g. MK.plot a mini graph */ } }]
opt: { title, code: true for code lines, speed: ms }
```
One animation must trace the topic's key Python function line by line (like `codetrace`). Captions say what happens
and **where each number comes from**. Return the value of `MK.linked(...)` from the anim function.

## 3 · Maths lab (4–6 tools)

```js
{ t: 'Tool name', tag: 'Step 1',
  intro: { word, plain, maths, ml, eg, tg: { plain, maths, ml, eg } },   // explain the word before the graph
  say: 'how to use it', say_tg: '…',
  widget(el){ … } }
```
Use `MK.plot(host, { x, y, xlabel, ylabel, fns: [{ f, color, width }], bands: [{ x1, x2, color, label }], points,
segs, hlines, vlines, texts })` → `{ draw(opts) }`, `MK.slider(host, { label, min, max, step, value, onInput })`,
`MK.tour(host, plot, [{ t, tex, draw }], { title, onEnd })` for a step-by-step derivation drawn on the graph.
Show **safe / careful / not-safe zones** (`bands` + `.zlegend` with `.z-ok/.z-mid/.z-bad` + a `.zverdict` box),
an **impact table** (`<table class="impact">`, current row `class="cur"`) and the live working with `tex()`.
Copy the patterns of Topic 9 tools 1 and 2 (line 872). Every visible text uses `L2(en, tg)` (inside widgets `L2` exists).
One tool should be a "solve it by hand: type your numbers" calculator that shows every exam step.

## 4 · Run and trace: examples (4–5)

```js
{ t, kind: 'Data written in the code' | 'Data typed by the user' | 'Library: numpy' …,
  say, say_tg, input: 'lines for input()' (optional), table (optional HTML),
  code: `python`,
  vars: [[name, what it is, how we get it, in the hand working]], vars_tg: [[what, how], …],   // same length
  help: { problem, formulas, symbols, steps, answer, tg: { problem, steps, answer } } }
```
Order: simple → library (numpy/pandas/matplotlib/scikit-learn are fine; they load from the CDN) → a real-world problem.
Programs must be traceable: keep loops small (the tracer stops after 1500 steps). Plots: `plt.show()`.

## 5 · Practice

- `predict` (5): `{ lv: 'b'|'a', code, opts: [3 strings], ans: exact printed output, why, why_tg }`.
- `numeric` (6): `{ lv, q, ans: number, tol, unit, hint, steps: [[text, R`tex`]], answer, trap: v => msg (optional),
  tg: { q, hint, steps: [same count], answer, trap } }`.
- `fill` (3): box-by-box working, see Topic 9 `FILL` (line 521):
  `{ lv, t, q, steps: [{ l, pre: R`tex =`, ans, tol, hint }], answer, tg: { t, q, steps, hints, answer } }`.

## 6 · Try it yourself (6–8 tasks; the last is `label: 'Project'`)

```js
{ label: 'Basic' | 'Challenge' | 'Real-world' | 'Project', title, story, task, table,
  starter: `code that runs but FAILS the tests`, sol: `a correct solution`, input: '',
  tests: [[label, /regex on the output/ or 'python expression that must be True', optional other input]],
  hint, tg: { story, task, plan: 'how to start, step by step', hint } }
```
Tests must also call functions with other numbers, so hard-coding the answer fails. Python test expressions must
not crash when the student's code is unfinished (guard with `isinstance(...)` / `.get(...)`). The **Project** puts the
topic together into one working program (see Topic 9 `PROJECT`, line 602).

`alerts` (4–8): typical mistakes in this topic's code, shown when a check fails:
`{ code: /regex the code matches/, no: /regex it must not match/, err: /regex on the error/, en, tg }`.
Common Python errors (NameError, IndentationError, ZeroDivisionError …) are already covered by the app.

`bridge`: the same table as the bridge slide (formula piece ↔ Python line ↔ meaning, colour matched).

## 7 · Exam prep

`partA` (20, 2 marks): `{ q, a, co, k, tg: { q, a } }`. `partB` (10): `{ q, a, marks: 13 (or 15), co, k, tg: { q, a } }`.
Model answers (`a`) are **English** (students write the exam in English) with full working and mark split
(`<span class="mk">2 marks</span>`). `tg.q` gives the meaning of the question, `tg.a` a Thanglish explanation (part A)
or a step plan (part B). Questions in the style of an Indian university end-semester paper (define, explain, derive,
compute, compare, draw).

## Checking your topic

```
node --check lessons/<file>.js
node tools/check_lesson.js lessons/<file>.js <scratch>/jobs.json      # structure + Thanglish completeness
python tools/runjobs.py <scratch>/jobs.json                           # every program, solution, starter, predict
```
Both must end with no problems (`structure OK`, `failures: 0`). Re-check every number with a short Python calculation.
Watch KaTeX: inside `R\`…\`` write single backslashes; inside a normal template string or `tex(\`…\`)` with `${}`
you need `\\` (see how Topic 9 builds `tex(\`I(${p}) = …\`)`). Do not use the browser: the lead checks rendering.
