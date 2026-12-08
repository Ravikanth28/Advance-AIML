/* ═════════ The course: U23ADT408 Advanced Machine Learning Techniques ═════════
   Shared by index.html (home) and lab.html. To add a topic: write lessons/<file>.js and put its
   file name in `files` below; its `num` must match its place in the topic list.
   Then run `node tools/build_summary.js` and bump `ver`. */
const COURSE = {
  id: 'aiml', key: 'u23adt408-lab',
  code: 'U23ADT408', title: 'Advanced Machine Learning Techniques', short: 'Advanced ML',
  sub: 'B.Tech AI & DS · Semester IV · 3 credits',
  units: [
    { id: '0', name: 'Foundations: maths, Python and ML basics', co: '—', k: 'K2', note: 'Bridge unit: the maths, the Python and the machine-learning basics every later unit uses.',
      topics: ['Logarithms and information', 'Probability and conditional probability', 'Vectors and the dot product', 'Matrices', 'Derivatives, chain rule and partial derivatives', 'Python and NumPy essentials', 'Pandas tables and plotting', 'What is machine learning?', 'Train, test and evaluate a model', 'Linear and logistic regression'] },
    { id: 'I', name: 'Decision trees', co: 'CO1', k: 'K2', note: 'Understand the concepts of decision learning algorithms.',
      topics: ['Decision tree representation', 'Entropy and information gain', 'The ID3 algorithm', 'Hypothesis space search and inductive bias', 'Issues: overfitting and pruning', 'C4.5: gain ratio', 'CART: Gini index', 'Incremental tree induction', 'Hidden Markov Model'] },
    { id: 'II', name: 'Rule-based learning', co: 'CO2', k: 'K2', note: 'Explore rule-based learning.',
      topics: ['Rule induction', 'One Rule (OneR)', 'Sequential covering', 'Association rules: support, confidence, lift', 'The Apriori algorithm', 'ECLAT: equivalence class transformation'] },
    { id: 'III', name: 'Ensemble learning', co: 'CO3', k: 'K2', note: 'Acquire knowledge on ensemble learning.',
      topics: ["Bayes' theorem", 'Naive Bayes classifier', 'Why ensembles work', 'Bagging', 'Random Forest', 'AdaBoost', 'XGBoost', 'LightGBM', 'Stacking'] },
    { id: 'IV', name: 'Artificial neural network', co: 'CO4', k: 'K2', note: 'Explore and analyse the neural network.',
      topics: ['The artificial neuron', 'Activation functions', 'Network topology', 'The perceptron', 'Hebbian learning', 'Perceptron and delta rules', 'Single-layer neural network'] },
    { id: 'V', name: 'Feed-forward neural network', co: 'CO5', k: 'K3', note: 'Demonstrate the backpropagation neural network.',
      topics: ['Multi-layer feed-forward network', 'MLP architecture', 'Error metrics: MSE, CE, MCE', 'Backpropagation: the derivation', 'Backpropagation: a worked example', 'Enhancing backpropagation', 'Generalisation'] },
  ],
  ver: '59',   // bump this after changing any lesson or js file, so browsers fetch the new copy
  files: ['u0-01-logarithms-information', 'u0-02-probability-conditional', 'u0-03-vectors-dot-product', 'u0-04-matrices', 'u0-05-derivatives-chain-rule', 'u0-06-python-numpy', 'u0-07-pandas-plotting', 'u0-08-what-is-ml', 'u0-09-train-test-evaluate', 'u0-10-linear-logistic-regression', 'u1-11-decision-tree-representation', 'u1-12-entropy-information-gain', 'u1-13-id3-algorithm', 'u1-14-hypothesis-space-inductive-bias', 'u1-15-overfitting-pruning', 'u1-16-c45-gain-ratio', 'u1-17-cart-gini-index', 'u1-18-incremental-tree-induction', 'u1-19-hidden-markov-model', 'u2-20-rule-induction', 'u2-21-oner', 'u2-22-sequential-covering', 'u2-23-association-rules', 'u2-24-apriori', 'u2-25-eclat', 'u3-26-bayes-theorem', 'u3-27-naive-bayes', 'u3-28-why-ensembles-work', 'u3-29-bagging', 'u3-30-random-forest', 'u3-31-adaboost', 'u3-32-xgboost', 'u3-33-lightgbm', 'u3-34-stacking', 'u4-35-artificial-neuron', 'u4-36-activation-functions', 'u4-37-network-topology', 'u4-38-perceptron', 'u4-39-hebbian-learning', 'u4-40-perceptron-delta-rules', 'u4-41-single-layer-network', 'u5-42-multilayer-feedforward', 'u5-43-mlp-architecture', 'u5-44-error-metrics', 'u5-45-backprop-derivation', 'u5-46-backprop-worked-example', 'u5-47-enhancing-backprop', 'u5-48-generalisation'],
  books: [
    'Tom M. Mitchell, "Machine Learning", McGraw Hill, 1997.',
    'Mehryar Mohri, Afshin Rostamizadeh, Ameet Talwalkar, "Foundations of Machine Learning", MIT Press, 2nd ed., 2012.',
    'Henrik Brink, Joseph W. Richards, Mark Fetherolf, "Real-World Machine Learning", Manning, 2017.',
  ],
};
/* one catchy line per topic (real life first), shown under the title and as the topic-list tooltip */
COURSE.hooks = {
  1: '64 roll numbers, 6 questions. How? 🎯', 2: 'It is raining ☔: will the bus be late? Count the chances', 3: 'Do you and your friend like the same films? 🎬 One number tells',
  4: 'One photo = one big table of numbers 🖼️', 5: 'Which way is downhill? ⛰️ The slope guides every model', 6: '1 lakh marks, 1 line of code ⚡',
  7: 'Your whole class marksheet in 3 lines 📊',
  8: 'Nobody wrote the rules. The app learnt them from examples 🤖', 9: '100% on the practice set, 60% in the exam? Test it fairly 🎯', 10: 'Predict the rent of a flat, or pass/fail, with one straight line 📈', 11: 'Loan approved or rejected? 🏦 A tree of yes/no questions', 12: 'Fever camp, 20 patients, one question. Which helps most? 🩺',
  13: '14 days of weather → one tree that decides 🌳', 14: 'Millions of possible trees. Why choose a small one? ✂️', 15: 'Memorised last year\'s paper, failed this year? 😅',
  16: 'Roll number splits perfectly… and is useless 🤯', 17: 'How mixed is the box of marbles? 🔴🔵', 18: 'New data every day: rebuild the tree each time? 🔄',
  19: 'Guess the weather from your friend\'s umbrella ☂️', 20: 'IF fever AND cough THEN …? Rules learnt from data 📋', 21: 'Can ONE question be enough? ☝️',
  22: 'Learn one rule, remove those rows, repeat 🧹', 23: 'Bread in the cart → butter too? 🛒', 24: '10 items = 1,023 combinations. Skip most of them ✂️',
  25: 'Find frequent items by matching bill numbers 🧾', 26: 'The test says positive. Are you really sick? 🧪', 27: '"WIN free cash!" How does your phone know it is spam? 📱',
  28: '1 friend or 100 friends: who guesses better? 👥', 29: 'Same data, shuffled 100 ways → 100 votes 🎲', 30: 'Can 100 trees beat 1 expert? 🌲🌲🌲',
  31: 'Extra attention for the ones who got it wrong ✍️', 32: 'The algorithm that keeps winning Kaggle 🏆', 33: 'Same accuracy, many times faster? ⚡',
  34: 'A manager who learns which expert to trust 🧑‍💼', 35: 'Go to class today? ☔📚 Inputs × weights → decide', 36: 'On/off switch or volume knob? 🔊',
  37: 'One neuron is weak. Connect them in layers 🕸️', 38: 'Who will fail the model exam? A line that learns from mistakes 📚', 39: 'Fire together, wire together 🔥',
  40: 'Wrong by a little or a lot? Fix it by that much 📏', 41: 'Why one layer cannot learn XOR 🤔', 42: 'Add a hidden layer and XOR is easy 🧠',
  43: 'How many layers? How many neurons? 🏗️', 44: '95% accurate and still useless? 😱', 45: 'Sambar too salty 🍲: which ingredient to blame?',
  46: 'Every number, every step, by hand ✍️', 47: 'Stuck on a flat slope? Add momentum ⛷️', 48: 'Good on practice papers, good in the exam? 📝',
};
COURSE.stories = Array.from({ length: 48 }, (_, i) => i + 1);   // topics with a 60-second story (stories/sNN.js)
COURSE.noShorts = [];   // topics with no Shorts yet: the lab hides their "Shorts for this topic" button
/* 📦 unit projects (projects/<id>.js): each opens when topic `after` is done; n = code stages + 1 quiz (tools/check_project.js checks it) */
COURSE.projects = [
  { id: 'u0', unit: '0', after: 10, n: 6, title: 'Study hours → marks and pass/fail' },
  { id: 'u1', unit: 'I', after: 19, n: 6, title: 'Loan approval with your own ID3 tree' },
  { id: 'u2', unit: 'II', after: 25, n: 6, title: 'Shop bills → "bought together" rules' },
  { id: 'u3', unit: 'III', after: 34, n: 6, title: 'Is this SMS spam? Three models, one fair race' },
  { id: 'u4', unit: 'IV', after: 41, n: 5, title: 'A perceptron, and the task it cannot learn' },
  { id: 'u5', unit: 'V', after: 48, n: 6, title: 'A neural network from scratch, with early stopping' },
];
/* 📘 units whose semester-exam notes are built (notes/<id>.html, .pdf, .pptx, .js by tools/build_notes.py; js/notes.js shows them).
   They open with the unit's project. Add a unit's id here after building its notes. */
COURSE.notes = ['u0', 'u1', 'u2', 'u3', 'u4', 'u5'];
/* topic number → { unit, name } (numbers run 1 … 48 across the units) */
COURSE.list = [];
COURSE.units.forEach(u => u.topics.forEach(t => COURSE.list.push({ num: COURSE.list.length + 1, unit: u, name: t })));
COURSE.total = COURSE.list.length;

/* ═════════ shared by the home page, the lab and the teacher page ═════════
   Student version:
   - the units in COURSE.freeUnits (Unit 0, the foundations) are open at all times, in any order;
   - the other units form one chain: a topic opens only when the chain topic before it is done (70% of its exercises).
     The student sees the open topics and the ONE next locked topic; the topics after it are hidden until they come up.
   Teacher version: after the teacher PIN, every topic is open and shown on that device (no rules).
   This is a classroom lock, not real security: the page runs in the student's browser. */
COURSE.freeUnits = ['0'];
COURSE.sheet = 'https://script.google.com/macros/s/AKfycbyJvSO5Olw1Vy8FAbmW6a59U9jVNFkjEdr_u1rFEo16Jwl1suDI-aMAuuomGvVW08M9/exec';      // the teacher's Google Apps Script web-app URL (see docs/TEACHER_SETUP.md); '' = progress stays in the browser only
COURSE.doneAt = 0.7;    // share of a topic's exercises that counts as "done"
/* To change the PIN: open the lab, press F12, type  pinHash('your new PIN')  in the Console, paste the number below,
   and put the same new PIN as KEY in the Apps Script. The PIN set now is 2580. */
const TEACHER_PIN_HASH = 2704136006;
function pinHash(pin){ let h = 2166136261; for (const ch of 'smvec-aids:' + String(pin)){ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; }
const ACCESS = {
  get(k){ try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v){ try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} },
  isTeacher(){ return ACCESS.get('ml-lab-teacher') === '1'; },
  setTeacher(on){ ACCESS.set('ml-lab-teacher', on ? '1' : null); },
  student(){ try { return JSON.parse(ACCESS.get('ml-lab-student')) || null; } catch { return null; } },
  setStudent(s){ ACCESS.set('ml-lab-student', JSON.stringify(s)); },
  prog(){ try { return JSON.parse(ACCESS.get(COURSE.key + '-v1')) || {}; } catch { return {}; } },
  ready(){ return typeof SUMMARY === 'object' ? Object.keys(SUMMARY).map(Number).sort((a, b) => a - b) : []; },
  got(num, p = ACCESS.prog()){ const t = p[num] || {}, c = o => Object.keys(o || {}).length; return c(t.predict) + c(t.numeric) + c(t.tryit) + c(t.pg); },   // pg = ML Playground challenges
  need(num){ return Math.ceil(COURSE.doneAt * ((SUMMARY[num] || {}).n || 0)); },         // exercises needed to finish a topic
  done(num, p = ACCESS.prog()){ return !!(p[num] || {}).passed || ACCESS.got(num, p) >= ACCESS.need(num); },
  free(num){ const t = COURSE.list[num - 1]; return !!t && (COURSE.freeUnits || []).includes(t.unit.id); },   // Unit 0: always open
  chain(){ return ACCESS.ready().filter(n => !ACCESS.free(n)); },                                          // the topics that open one by one
  prevOf(num){ if (ACCESS.free(num)) return null; const r = ACCESS.chain(), i = r.indexOf(num); return i > 0 ? r[i - 1] : null; },
  open(num, p = ACCESS.prog()){ if (ACCESS.isTeacher()) return true; const pv = ACCESS.prevOf(num); return pv === null || ACCESS.done(pv, p) || !!(p[pv] || {}).skip; },
  /* shown in the topic lists: every open topic, and a locked one only when the topic before it is open (the next one to come) */
  shown(num, p = ACCESS.prog()){ if (ACCESS.isTeacher() || ACCESS.open(num, p)) return true; const pv = ACCESS.prevOf(num); return pv !== null && ACCESS.open(pv, p); },
  /* the topics to do now (orange in the lists): the first unfinished Unit 0 topic, and the open chain topic not yet done */
  nexts(p = ACCESS.prog()){ if (ACCESS.isTeacher()) return []; const r = ACCESS.ready(), todo = n => ACCESS.open(n, p) && !ACCESS.done(n, p);
    return [r.find(n => ACCESS.free(n) && todo(n)), ACCESS.chain().find(todo)].filter(n => n !== undefined); },
};
/* Dec 2026: three ML-basics topics (8, 9, 10) were added to Unit 0, so the old topics 8–45 are now 11–48.
   Move the progress saved in this browser once. A student who had already gone past Unit 0 keeps every topic open:
   the new topics get "skip" (they do not block the next topic, and they do not count as done). */
(() => {
  const K = COURSE.key, FLAG = K + '-numbering';
  if (ACCESS.get(FLAG) === '48') return;
  const move = (key, bridge) => {
    let o = null; try { o = JSON.parse(ACCESS.get(key)); } catch {}
    if (!o || typeof o !== 'object') return;
    const out = {}; let past = false;
    Object.keys(o).forEach(k => { const n = Number(k); if (n >= 8 && n <= 45){ out[n + 3] = o[k]; past = true; } else out[k] = o[k]; });
    if (bridge && past) [8, 9, 10].forEach(n => { out[n] = Object.assign(out[n] || {}, { skip: 1 }); });
    ACCESS.set(key, JSON.stringify(out));
  };
  move(K + '-v1', true); move(K + '-pos', false);
  const last = Number(ACCESS.get(K + '-last')); if (last >= 8 && last <= 45) ACCESS.set(K + '-last', String(last + 3));
  ACCESS.set(FLAG, '48');
})();
