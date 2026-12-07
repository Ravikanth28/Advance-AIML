/* ═════════ The course: U23ADT408 Advanced Machine Learning Techniques ═════════
   Shared by index.html (home) and lab.html. To add a topic: write lessons/<file>.js and put its
   file name in `files` below; its `num` must match its place in the topic list.
   Then run `node tools/build_summary.js` and bump `ver`. */
const COURSE = {
  id: 'aiml', key: 'u23adt408-lab',
  code: 'U23ADT408', title: 'Advanced Machine Learning Techniques', short: 'Advanced ML',
  sub: 'B.Tech AI & DS · Semester IV · 3 credits',
  units: [
    { id: '0', name: 'Maths and Python foundations', co: '—', k: 'K2', note: 'Bridge unit: the maths and Python every later unit uses.',
      topics: ['Logarithms and information', 'Probability and conditional probability', 'Vectors and the dot product', 'Matrices', 'Derivatives, chain rule and partial derivatives', 'Python and NumPy essentials', 'Pandas tables and plotting'] },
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
  ver: '28',   // bump this after changing any lesson or js file, so browsers fetch the new copy
  files: ['u0-01-logarithms-information', 'u0-02-probability-conditional', 'u0-03-vectors-dot-product', 'u0-04-matrices', 'u0-05-derivatives-chain-rule', 'u0-06-python-numpy', 'u0-07-pandas-plotting', 'u1-08-decision-tree-representation', 'u1-09-entropy-information-gain', 'u1-10-id3-algorithm', 'u1-11-hypothesis-space-inductive-bias', 'u1-12-overfitting-pruning', 'u1-13-c45-gain-ratio', 'u1-14-cart-gini-index', 'u1-15-incremental-tree-induction', 'u1-16-hidden-markov-model', 'u2-17-rule-induction', 'u2-18-oner', 'u2-19-sequential-covering', 'u2-20-association-rules', 'u2-21-apriori', 'u2-22-eclat', 'u3-23-bayes-theorem', 'u3-24-naive-bayes', 'u3-25-why-ensembles-work', 'u3-26-bagging', 'u3-27-random-forest', 'u3-28-adaboost', 'u3-29-xgboost', 'u3-30-lightgbm', 'u3-31-stacking', 'u4-32-artificial-neuron', 'u4-33-activation-functions', 'u4-34-network-topology', 'u4-35-perceptron', 'u4-36-hebbian-learning', 'u4-37-perceptron-delta-rules', 'u4-38-single-layer-network', 'u5-39-multilayer-feedforward', 'u5-40-mlp-architecture', 'u5-41-error-metrics', 'u5-42-backprop-derivation', 'u5-43-backprop-worked-example', 'u5-44-enhancing-backprop'],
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
  7: 'Your whole class marksheet in 3 lines 📊', 8: 'Loan approved or rejected? 🏦 A tree of yes/no questions', 9: 'Fever camp, 20 patients, one question. Which helps most? 🩺',
  10: '14 days of weather → one tree that decides 🌳', 11: 'Millions of possible trees. Why choose a small one? ✂️', 12: 'Memorised last year\'s paper, failed this year? 😅',
  13: 'Roll number splits perfectly… and is useless 🤯', 14: 'How mixed is the box of marbles? 🔴🔵', 15: 'New data every day: rebuild the tree each time? 🔄',
  16: 'Guess the weather from your friend\'s umbrella ☂️', 17: 'IF fever AND cough THEN …? Rules learnt from data 📋', 18: 'Can ONE question be enough? ☝️',
  19: 'Learn one rule, remove those rows, repeat 🧹', 20: 'Bread in the cart → butter too? 🛒', 21: '10 items = 1,023 combinations. Skip most of them ✂️',
  22: 'Find frequent items by matching bill numbers 🧾', 23: 'The test says positive. Are you really sick? 🧪', 24: '"WIN free cash!" How does your phone know it is spam? 📱',
  25: '1 friend or 100 friends: who guesses better? 👥', 26: 'Same data, shuffled 100 ways → 100 votes 🎲', 27: 'Can 100 trees beat 1 expert? 🌲🌲🌲',
  28: 'Extra attention for the ones who got it wrong ✍️', 29: 'The algorithm that keeps winning Kaggle 🏆', 30: 'Same accuracy, many times faster? ⚡',
  31: 'A manager who learns which expert to trust 🧑‍💼', 32: 'Go to class today? ☔📚 Inputs × weights → decide', 33: 'On/off switch or volume knob? 🔊',
  34: 'One neuron is weak. Connect them in layers 🕸️', 35: 'Who will fail the model exam? A line that learns from mistakes 📚', 36: 'Fire together, wire together 🔥',
  37: 'Wrong by a little or a lot? Fix it by that much 📏', 38: 'Why one layer cannot learn XOR 🤔', 39: 'Add a hidden layer and XOR is easy 🧠',
  40: 'How many layers? How many neurons? 🏗️', 41: '95% accurate and still useless? 😱', 42: 'Sambar too salty 🍲: which ingredient to blame?',
  43: 'Every number, every step, by hand ✍️', 44: 'Stuck on a flat slope? Add momentum ⛷️', 45: 'Good on practice papers, good in the exam? 📝',
};
COURSE.stories = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44];   // topics with a 60-second story (stories/sNN.js)
/* topic number → { unit, name } (numbers run 1 … 45 across the units) */
COURSE.list = [];
COURSE.units.forEach(u => u.topics.forEach(t => COURSE.list.push({ num: COURSE.list.length + 1, unit: u, name: t })));
COURSE.total = COURSE.list.length;

/* ═════════ shared by the home page, the lab and the teacher page ═════════
   Student version: a topic opens only when the topic before it is done (70% of its exercises).
   Teacher version: after the teacher PIN, every topic is open on that device (no rules).
   This is a classroom lock, not real security: the page runs in the student's browser. */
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
  got(num, p = ACCESS.prog()){ const t = p[num] || {}, c = o => Object.keys(o || {}).length; return c(t.predict) + c(t.numeric) + c(t.tryit); },
  need(num){ return Math.ceil(COURSE.doneAt * ((SUMMARY[num] || {}).n || 0)); },         // exercises needed to finish a topic
  done(num, p = ACCESS.prog()){ return !!(p[num] || {}).passed || ACCESS.got(num, p) >= ACCESS.need(num); },
  prevOf(num){ const r = ACCESS.ready(), i = r.indexOf(num); return i > 0 ? r[i - 1] : null; },
  open(num, p = ACCESS.prog()){ if (ACCESS.isTeacher()) return true; const pv = ACCESS.prevOf(num); return pv === null || ACCESS.done(pv, p); },
};
