# How to write a topic for the U23ADT408 ML lab

One topic = one file `lessons/<file>.js`. The finished example to copy from is
`lessons/u1-12-entropy-information-gain.js` (Topic 12). Read this guide first, then read the parts of Topic 12 named below.

**Do not edit** `js/app.js`, `js/mathkit.js`, `css/lab.css`, `js/course.js`, `index.html`, `lab.html` or any other lesson.
Everything a topic needs lives inside its own file. (The topic is registered in `course.js` by the lead, not by you.)

## The audience and the aim

B.Tech AI & DS, semester IV, Tamil Nadu. Many students find English explanations hard. The aim: a student who opens
the topic **understands the theory, can do the maths by hand in the exam, and can implement it in Python**.
Teach from zero: every new word is explained in easy words, then in maths, then in ML, with an example, **before** it is used.
Numbers must be correct: compute every number with Python before you write it.

## Thanglish (Tamil in English letters) for every explanation

Every sentence a student reads has an English version and a Thanglish version. One button switches the whole page.
Style (copy the tone of Topic 12): simple spoken Tamil written in English letters, technical words stay in English.
- "Bag-la 7 green, 1 red irukku. Red edutha surprise romba adhigam (3 bits)."
- "Ovvoru group-ayum size-aal weight pannunga, appuram add pannunga."
- "Idhu dhaan maximum. Slope zero aagura idam."
Use backtick strings for Thanglish (apostrophes are common). Keep maths, code and numbers identical in both versions.

Helpers (define them at the top of your file, as in Topic 12 lines 1–68 and 425–430):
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
  results, shop) that shows *why* the topic exists, with both versions (`b`, `tb`). See Topic 12 `STORY_SLIDE` (line 431).
- Then: a slide that lists the new words (glossary), each new word with a **word box** + an **animation**
  (`<div class="anim" data-anim="name"></div>`), the theory and derivations, worked examples with tables, a warning /
  common-mistakes slide, a **`k: 'Maths ↔ code'` bridge slide** (see `BRIDGE_ROWS` / `BRIDGE_SLIDE`, line 469), then the
  code-trace slides.
- A slide that contains an animation must **not** have `tb` (the animation would be hidden). Write its text with
  `${L2s(\`en\`, \`tg\`)}` inside `b` instead.
- **At least 6 slides with a `check`.** Every slide with ideas or numbers has a `help`.
- Word box: copy Topic 12's `wordBox`, but give it the Thanglish directly: `wordBox(word, plain, maths, ml, { plain: tg, ml: tg })`.
- Useful classes: `big`, `fbox` (formula box), `remember`, `t` (table), `glossary`, `pts` (list), `stepinfo` (small grey),
  `word`, `bag`, `balls` / `ball g|r|y|n`, `story2`, `uses`. Colours: var(--acc) green, var(--red), var(--blue), var(--purple).

## 2 · Animations (at least 3, in `anims`)

`MK.linked(el, frames, opt)` draws the picture on top, the working (or code) lines below left with the current line lit,
and every value below right with its meaning and how it was obtained. Study Topic 12 `anims` (line 1510): `surprise`,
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
Copy the patterns of Topic 12 tools 1 and 2 (line 872). Every visible text uses `L2(en, tg)` (inside widgets `L2` exists).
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
- `fill` (3): box-by-box working, see Topic 12 `FILL` (line 521):
  `{ lv, t, q, steps: [{ l, pre: R`tex =`, ans, tol, hint }], answer, tg: { t, q, steps, hints, answer } }`.

## 6 · Try it yourself (6–8 tasks; the last is `label: 'Project'`, or a 🐞 Bug hunt right after it)

```js
{ label: 'Basic' | 'Challenge' | 'Real-world' | 'Project', title, story, task, table,
  starter: `code that runs but FAILS the tests`, sol: `a correct solution`, input: '',
  tests: [[label, /regex on the output/ or 'python expression that must be True', optional other input]],
  hint, tg: { story, task, plan: 'how to start, step by step', hint } }
```
Tests must also call functions with other numbers, so hard-coding the answer fails. Python test expressions must
not crash when the student's code is unfinished (guard with `isinstance(...)` / `.get(...)`). The **Project** puts the
topic together into one working program (see Topic 12 `PROJECT`, line 602).

**🐞 Bug hunt (optional, at most one per topic).** Code that runs without an error but gives a wrong answer, because of
one realistic ML mistake (leakage, a missing square, a reversed sign …). The student finds the line and fixes it; after the
checks pass the app shows `why`. Model: Topic 9, search for `🐞 Bug hunt`.
- `label: 'Bug hunt'`, and it is always the **last** task: progress is saved by task position, so never insert a task
  before an existing one.
- `story` describes the symptom and what the right output looks like; it never says where the bug is. `why` (HTML)
  says what was wrong and the general ML rule. `tg` also needs `story`, `plan` and `why`.
- Nothing in the starter may point at the bug (no "bug", "wrong", "fix", "mistake", "error"); the fix changes 1–2 lines;
  ≥ 3 tests, all failing on the starter and passing on `sol`. `tools/check_lesson.js` checks these rules.
- The lab marks a topic with 🐞 in the sidebar until its bug hunt is solved (`bug` in `js/summary.js`).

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

## 8 · 🎮 ML Playground (the lead adds it; topics 8, 10, 15, 30, 38, 41, 42)

The last Maths lab tool of these topics trains a real model in the browser (plain JS, no Python): kNN, logistic
regression, decision tree, random forest, perceptron, single-layer and multi-layer network, on 100 seeded points
(70 train, 30 test). The topic's entry lives in `PRESETS` at the bottom of `js/playground.js`, not in the lesson file.
Each challenge: `{ title, q, opts: [3 × [en, tg]], ans, do, when: s => …, why, verify }`. The student predicts first,
then moves the controls until `when` is true; then the app shows `why` and saves the challenge (`pg` in the progress;
it counts as one exercise, like a Try-it task).
- Every number in `q` and `why` must come from the engine: write it into `verify` (it returns `[label, true/false]`
  facts) and run `node tools/check_playground.js` (it also checks the Thanglish, the answer index, that the start
  state does not already finish the challenge, and that the sliders can reach `when`).
- Append new challenges at the end of a topic's list: progress is saved by position.
- Then run `node tools/build_summary.js` (the exercise count of the topic grows) and bump `ver`.

## 9 · 📦 Unit projects (the lead adds them; after topics 10, 19, 25, 34, 41, 48)

One project per unit, in `projects/<id>.js`. The page (`lab.html?project=<id>`) loads the file when it is opened.
A project opens when Topic `after` is done (teacher mode: always open). Its progress is kept in localStorage
`COURSE.key + '-proj'`. That progress is not part of a topic's 70%, a topic's Reset does not clear it, and it is not
sent to the teacher sheet yet (the sheet needs project columns: Apps Script v4).

**Adding one.**
1. Write `projects/<id>.js` with `PROJECTS.push({ … })`.
2. Add `{ id, unit, after, n: stages + 1, title }` to `COURSE.projects` in `js/course.js`. The `+ 1` is the quiz.

The sidebar row and the "📦 Unit X project" link in the header of Topic `after` appear on their own. Bump `ver`.

**The fields** (every text is `[en, tg]`):

| Field | What it holds |
| --- | --- |
| `id` | The project id, the same as in `COURSE.projects`. |
| `title`, `sub` | The project's title and one-line subtitle. |
| `story` | HTML: the problem in a real Indian setting. It says what data the student gets and how it is split. |
| `table` | Optional HTML: a few rows of the data, shown under the story. |
| `limit` | Optional run limit in ms (u5 uses 45000). The default is 12 s, or 45 s if the code mentions sklearn, scipy or sympy. The timer starts after the packages load. |
| `starter`, `sol` | The student's starting file and the full answer, laid out as described below. |
| `prelude` | Hidden Python that runs before the tests. |
| `stages` | `{ short, title, task, tests: [[label, python expression], …] (at least 2), hint }`. `task` is HTML and names the exact functions, arguments and rules (ties, rounding, seeds). The hint is close to the answer. |
| `quiz` | At least 3 questions: `{ q, opts: 3 × [en, tg], ans, why }`. Put the answers in different places. Each question asks why the student's own numbers came out as they did. |
| `done` | Shown when everything passes: what the student's numbers mean. |
| `alerts` | `{ code: /regex on the student's code/ \| err: /regex on the error text/, en, tg }`. The alerts show only when a stage fails. Test that each one fires on its typical mistake and stays quiet on the starter. |
| `wrongs` | `[stage, block text]`: typical mistakes. Each must fail that stage. |

**`starter` and `sol`.**
- Both start with the same header: the data, plus a `show(label, run)` helper that prints `ERROR: …` instead of
  stopping. That way a broken stage still lets the other stages print and be checked.
- After the header comes one block per stage, each starting with a line `# ===== Stage N: <title> =====`.
- The starter's stubs must run without an error and fail their stage.
- Every print goes through `show`. Keep those lines safe on stub return values (`[-1:]`, `getattr(x, 'shape', None)`),
  so the starter prints no `ERROR:` lines.

**How "✓ Check all stages" decides.**
- It runs the student's whole file once, then `exec(prelude)`, then every stage's tests. The tests are Python
  expressions evaluated in the student's namespace.
- A stage gets its ✓ when the file ran without an error, the prelude ran, and every one of the stage's tests is True.
- An exception inside a test counts as False.
- Partial credit comes from this: each finished stage passes on its own.

**Tests that cannot be faked.**
- Check the functions on new numbers and hidden rows, not only on the student's data. A hard-coded answer must fail.
- Add leakage checks where they matter: fit or fill on the training rows only, and never touch the test rows.
- The prelude holds the reference functions and the hidden data. Every name it creates starts with `_k_` (imports use
  `as _k_…`), so it cannot overwrite the student's functions.
- Compute expensive references (scikit-learn, training) lazily and cache them. See `_k_run` in u5.
- Take every number in `task`, `quiz` and `done` from a Python run of the reference.

**Checking a project:**
```
node tools/check_project.js [u0 u1 …] --jobs <scratch>/pj.json       # structure + writes the jobs
python tools/runjobs.py <scratch>/pj.json                             # every job must pass
```
- The checker checks the structure:
  - English + Thanglish for every text;
  - quiz answers in range;
  - `n` = stages + 1;
  - identical headers;
  - the stage markers;
  - `_k_` names in the prelude.
- It writes jobs that run exactly like the browser's check:
  - for every k, the header + solution stages 1..k + starter stages k+1..S, where stages ≤ k must pass and stages
    > k must fail;
  - every entry of `wrongs` must fail its stage.
- Then open the project in the browser in teacher mode and run the starter and the solution once, to see the timing
  and the alerts.

## 10 · 📂 Bring your own CSV (the lead keeps it; one page for all six units)

The **⭐ 📂 Try on your own data** button at the top of every unit project (and a link on its finished screen) opens
`lab.html?csv=<project id>`. It opens whenever that project is open. The page is `js/csv.js`, which loads only when a student opens it. It is not marked,
nothing is saved, and the file is never uploaded: Python gets the cleaned file as `data.csv` through `PY.run`'s
`files` option.

**The steps on the page:**
1. **Load.** The student loads a file, or a sample from `data/`. Rebuild the samples with
   `python tools/make_csv_samples.py data`.
2. **Data check (plain JS).** The page decides the kind of each column: number, labels, yes/no, sentences, date,
   ID, constant or mostly empty. It reports:
   - gaps, and values that are not numbers;
   - class balance, and too few rows;
   - "too good to be true" columns, where one column alone predicts the answer (a stump or lookup, judged on held-out
     rows): possible leakage.
3. **Code.** `gen()` writes that unit's program for the chosen columns. Every unit uses the same split and the same
   `fit_prepare`: fill from the training rows, add "was empty" columns, and make 0/1 columns.

**To change a unit:** edit its `UNITS` entry (5 step names, `sub`, 3 "what to look for" points, all `[en, tg]`) and its
branch in `gen()`. Then check:
```
node tools/check_csv.js --jobs <scratch>/csv.json                  # the data check on samples and awkward files
cd <scratch> && python <ml_lab>/tools/runjobs.py csv.json          # every generated program runs (59 jobs)
```
The jobs run locally with your pandas and scikit-learn. Pyodide's versions are older, so also run each unit once in
the browser with a sample.

## 11 · 📘 Unit notes for the semester exam (the lead builds them; one set per unit)

Every topic gets **notes written for the exam, in an open layout** (11 pt text, wide spacing; as many A4 pages as the
topic needs, usually 3–4) and then **a Python program with its real output** (1–2 pages). A unit's notes come as a
page to read or print (`notes/<unit>.html`), a PDF (the main product), a short PowerPoint for revision only (2 slides
a topic, about 25 a unit), and `notes/<unit>.js` for the lab.
Students see them in the lab with the unit project (when the unit's last topic is done): a 📘 row under the project row,
and `lab.html?notes=u1`. Teachers find all units in the dashboard tab **📘 Unit notes** (view, PDF, PPT, copy link).

**Source:** `notes/src/<unit>/<topic number>.md`, one file per topic. Copy `notes/src/u1/12.md`, the model topic.
```
---
num: 12
title: Entropy and information gain        (the topic's name in js/course.js)
---
## 1. Section heading                       (5–7 numbered sections, then "## Exam corner")
Paragraphs, - and 1. lists (continue a line with 2 spaces), **bold**, *italic*, `code`, $inline maths$.
$$H(S) = -\sum_{i=1}^{c} p_i \log_2 p_i$$   (display maths on its own line; \qquad puts two formulas on one line)
| A | B |  then |---|---|  (a row that ends in |* is highlighted)
> **Key point.** a callout
::: cols  …  |||  …  :::                     (two columns)
```tree  (2 spaces per level; "edge -> label" for a child)
## Exam corner                              (**Part A (2 marks)**: 4 Q&A · **Part B (13 marks)**: 3 bullets)
# Program: short title                      (then ONE ```python block, which the build RUNS,
**How to read the output**                   then 3–4 bullets that quote the printed numbers)
# Slides                                    (not on the page: exactly 2 slides for the deck)
## Key ideas                                (3–4 short bullets + the main formula)
## Worked example: name                     (1–2 sentences + one table, tree, or ::: cols)
```
The display maths is drawn by KaTeX on the page and by matplotlib on the slides: keep to plain TeX (`\frac`, `\sum`,
`\text{}`, `\mid`, `\log_2`); no `cases`, `\underbrace`, `\boxed`, `\mathbb`.

**Build and check**
```
python tools/build_notes.py u1 --only 12 --out notes/_draft/12 --no-pptx   # one topic, for writing (fast)
python tools/build_notes.py u1                                            # the whole unit, into notes/
```
The build prints a page report: the notes pages and program pages of every topic, how full each last page is, and ✓.
It warns `⚠ … last page almost empty` (shorten or lengthen the topic a little) and `⚠ … needs 2 slides` if a slide of
`# Slides` does not fit. Lines of code up to 100 characters fit on the program page. A formula or table wider than the
page is shrunk on its own (the page is printed from `notes/<unit>.html?print`); if the whole PDF still comes out smaller,
the report says `⚠ the PDF is printed at NN %`: find the wide line and break it. Then add the unit's id to
`COURSE.notes` in `js/course.js` (for example `['u1', 'u2']`) and bump `COURSE.ver`.
Needs node, Chrome or Edge, python-pptx, matplotlib and PyMuPDF. Open the PPT once in PowerPoint to look at it.

## Checking your topic

```
node --check lessons/<file>.js
node tools/check_lesson.js lessons/<file>.js <scratch>/jobs.json      # structure + Thanglish completeness
python tools/runjobs.py <scratch>/jobs.json                           # every program, solution, starter, predict
```
Both must end with no problems (`structure OK`, `failures: 0`). Re-check every number with a short Python calculation.
Watch KaTeX: inside `R\`…\`` write single backslashes; inside a normal template string or `tex(\`…\`)` with `${}`
you need `\\` (see how Topic 12 builds `tex(\`I(${p}) = …\`)`). Do not use the browser: the lead checks rendering.
