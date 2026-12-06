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
  ver: '20',   // bump this after changing any lesson or js file, so browsers fetch the new copy
  files: ['u0-01-logarithms-information', 'u0-02-probability-conditional', 'u0-03-vectors-dot-product', 'u0-04-matrices', 'u0-05-derivatives-chain-rule', 'u0-06-python-numpy', 'u0-07-pandas-plotting', 'u1-08-decision-tree-representation', 'u1-09-entropy-information-gain', 'u1-10-id3-algorithm', 'u1-11-hypothesis-space-inductive-bias', 'u1-12-overfitting-pruning', 'u1-13-c45-gain-ratio', 'u1-14-cart-gini-index', 'u1-15-incremental-tree-induction', 'u1-16-hidden-markov-model', 'u2-17-rule-induction', 'u2-18-oner', 'u2-19-sequential-covering', 'u2-20-association-rules', 'u2-21-apriori', 'u2-22-eclat', 'u3-23-bayes-theorem', 'u3-24-naive-bayes', 'u3-25-why-ensembles-work', 'u3-26-bagging', 'u3-27-random-forest', 'u3-28-adaboost', 'u3-29-xgboost', 'u3-30-lightgbm', 'u3-31-stacking', 'u4-32-artificial-neuron', 'u4-33-activation-functions', 'u4-34-network-topology', 'u4-35-perceptron', 'u4-36-hebbian-learning', 'u4-37-perceptron-delta-rules', 'u4-38-single-layer-network', 'u5-39-multilayer-feedforward', 'u5-40-mlp-architecture', 'u5-41-error-metrics', 'u5-42-backprop-derivation', 'u5-43-backprop-worked-example', 'u5-44-enhancing-backprop'],
  books: [
    'Tom M. Mitchell, "Machine Learning", McGraw Hill, 1997.',
    'Mehryar Mohri, Afshin Rostamizadeh, Ameet Talwalkar, "Foundations of Machine Learning", MIT Press, 2nd ed., 2012.',
    'Henrik Brink, Joseph W. Richards, Mark Fetherolf, "Real-World Machine Learning", Manning, 2017.',
  ],
};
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
