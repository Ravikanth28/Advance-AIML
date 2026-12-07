/* ═════════ 📂 Bring your own CSV: the unit's steps on the student's own data (optional, not marked) ═════════
   lab.html?csv=<project id>, or the ⭐ link on the last screen of a finished unit project. Loaded only when opened.
   1. The student loads a CSV (read inside this browser with FileReader: it is never uploaded) or a sample from data/.
   2. A data check in plain JavaScript, before any score: what kind each column is, gaps, ID and constant columns,
      class balance, and "too good to be true" columns (one column alone predicts the answer: maybe leakage).
   3. Python code for that unit's steps, written for the chosen columns: the same order as the unit project
      (split first, fill from the training rows, baseline, model, evaluate), with scikit-learn (plain Python for Apriori).
      Python gets the cleaned file as data.csv (PY.run's files option). The student can change and re-run the code.
   Nothing is saved or sent: it is not part of the 70% and not in the teacher sheet.
   The pure parts (parse, profile, checks, gen) are in CSVLAB.core and are checked by tools/check_csv.js. */
const CSVLAB = (() => {
  const MAXMB = 30, MAXROWS = 5000, MAXROWS_B = 20000, MAXCOLS = 60;
  const NA = new Set(['', 'na', 'n/a', 'nan', 'null', 'none', '?', '-', '--', '#n/a', 'missing', 'not available']);
  const YN = [['yes', 'no'], ['y', 'n'], ['true', 'false'], ['t', 'f']];
  const ID_TOK = new Set(['id', 'roll', 'rollno', 'reg', 'regno', 'register', 'serial', 'sno', 'slno', 'no', 'number', 'code', 'index', 'idx']);
  const DATE_RE = [/^\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}([ T]\d{1,2}:\d{2}(:\d{2})?)?$/, /^\d{1,2}[- ][A-Za-z]{3,9}[- ,]+\d{2,4}$/];
  const USABLE = new Set(['number', 'category', 'yesno']);
  const h = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const py = s => JSON.stringify(String(s));                       // a Python string literal
  const pyList = a => '[' + a.map(py).join(', ') + ']';

  /* ── the unit's steps (texts) ── */
  const UNITS = {
    u0: { steps: ['Split', 'Fill', 'Baseline', 'Line / logistic', 'Evaluate'],
      sub: ['Split first, fill the gaps from the training rows, then try to beat a baseline: a line for numbers, logistic regression for classes. Finally, read the mistakes and the weights.',
            'Modhalla split, training rows-la irundhu gaps fill, appuram baseline-a beat panna try: numbers-ku line, classes-ku logistic regression. Kadaisiyaa mistakes-um weights-um padinga.'],
      look: [['<b>Beat the baseline?</b> If the model is not clearly better than always giving the most common answer (or the mean), your columns may not carry the signal.', '<b>Baseline-a beat pannuchaa?</b> Eppovum common answer (illa mean) solradha vida model clear-aa better illana, unga columns-la signal illaama irukkalaam.'],
             ['<b>Training vs test:</b> a big gap means the model learnt the training rows by heart.', '<b>Training vs test:</b> periya gap na model training rows-a manappaadam pannirukku.'],
             ['<b>The weights</b> compare only because the inputs were scaled first. A big weight shows what the model uses, not what causes the answer.', '<b>Weights</b> compare panna mudiyudhu, yen na inputs modhalla scale aachu. Periya weight model edha use pannudhu nu kaattum, answer-ku kaaranam edhu nu illa.']] },
    u1: { steps: ['Split', 'Fill', 'Baseline', 'Trees by depth', 'Choose + read'],
      sub: ['Decision trees of depth 1 to 8 with entropy (the information gain of ID3). Watch training accuracy run away from test accuracy, choose the depth with cross-validation, and read the tree.',
            'Depth 1 muthal 8 varaikkum entropy-oda decision trees (ID3-oda information gain). Training accuracy test-a vittu odradha paarunga, cross-validation-la depth choose panni, tree-a padinga.'],
      look: [['<b>Depth table:</b> training accuracy climbs towards 1.0 while test accuracy stops rising. That gap is overfitting (Topic 15).', '<b>Depth table:</b> training accuracy 1.0 pakkam pogum, test accuracy yeraadhu. Andha gap dhaan overfitting (Topic 15).'],
             ['<b>The depth is chosen</b> by cross-validation on the training rows only. Picking it by the test column would be peeking at the exam.', '<b>Depth-a</b> training rows-la mattum cross-validation vechu choose pannrom. Test column paathu choose panradhu exam-a munnaadiye paakra maadhiri.'],
             ['<b>The first split</b> of the tree is the column with the highest information gain on your data. Does it make sense to you?', 'Tree-oda <b>first split</b> unga data-la adhiga information gain ulla column. Adhu unakku sense aagudhaa?']] },
    u2: { steps: ['Bills', 'Support', 'Apriori', 'Rules', 'Lift'],
      sub: ['Your bills or baskets → frequent itemsets with Apriori (support counted with ECLAT-style lists of bill numbers) → rules with confidence and lift.',
            'Unga bills / baskets → Apriori-la frequent itemsets (ECLAT maadhiri bill number lists vechu support) → confidence, lift-oda rules.'],
      look: [['<b>Lift above 1</b> means bought together more often than chance. A rule with high confidence but lift near 1 only shows a popular item.', '<b>Lift 1-ku mela</b> na chance-a vida adhigamaa serndhu vaangraanga. Confidence adhigam aanaa lift 1 pakkam na, adhu oru popular item mattum dhaan.'],
             ['<b>MIN_SUPPORT:</b> lower it and you get more itemsets and more rules, but each comes from fewer bills, so it is less trustworthy.', '<b>MIN_SUPPORT</b> kammi panna niraiya itemsets, rules varum, aanaa ovvonnum konjam bills-la irundhu dhaan, so nambikkai kammi.'],
             ['<b>Act on it:</b> which one rule would you use in a shop (keep the items together, or offer a combo)?', '<b>Use pannunga:</b> oru kadai-la endha oru rule-a use pannuveenga (items-a pakkathula vekkradhu, illa combo offer)?']] },
    u3: { steps: ['Split', 'Prepare per fold', 'Fair race', 'Test once', 'Compare'],
      sub: ['Naive Bayes, a random forest and AdaBoost on the same folds with the same preparation: a fair race. The test rows are used once, at the end.',
            'Naive Bayes, random forest, AdaBoost: same folds, same preparation-la oru fair race. Test rows kadaisiyila oru thadava mattum.'],
      look: [['<b>A fair race:</b> every model sees the same folds. If two models differ by less than their ± spread, call it a tie.', '<b>Fair race:</b> ella model-um same folds-a paakkudhu. Rendu model-oda difference avanga ± spread-a vida kammi na, adhu tie.'],
             ['<b>Preparation inside each fold:</b> the filling values (or the word list) are learnt from that fold\'s training part only, so no fold peeks at its own test part.', '<b>Ovvoru fold-kullaiyum preparation:</b> fill values (illa word list) andha fold-oda training part-la irundhu mattum, so endha fold-um adhoda test part-a paakkaadhu.'],
             ['<b>Accuracy vs F1:</b> when one class is rare, macro F1 tells you more than accuracy.', '<b>Accuracy vs F1:</b> oru class rare-aa irundhaa, accuracy-a vida macro F1 adhigam sollum.']] },
    u4: { steps: ['Split', 'Fill + scale', '1 vs the rest', 'Perceptron rule', 'The XOR fix'],
      sub: ['Your perceptron, trained with the perceptron rule on one class against the rest. Does it reach 0 mistakes? If not, do products of columns help, as they did for XOR?',
            'Unga perceptron, oru class vs matha ellam, perceptron rule-la train. 0 mistakes reach pannudhaa? Illana, XOR maadhiri columns-oda products help pannudhaa?'],
      look: [['<b>0 mistakes</b> means one straight cut splits the training rows (linearly separable). If it never reaches 0, the perceptron keeps jumping and its last weights can be poor.', '<b>0 mistakes</b> na oru straight cut training rows-a pirikkudhu (linearly separable). 0 varalana perceptron jump pannikitte irukkum, kadaisi weights mosamaa irukkalaam.'],
             ['<b>Logistic regression</b> is a smooth neuron: it does not need a perfect cut, so it is often better on real, noisy data.', '<b>Logistic regression</b> oru smooth neuron: perfect cut thevai illa, so real noisy data-la adhigamaa better.'],
             ['<b>Products of pairs</b> let one neuron draw curved boundaries, the fix that solved XOR in the project. Did the mistakes drop on your data?', '<b>Pairs-oda products</b> oru neuron-ai curve boundary vareiya vekkum, project-la XOR-a solve panna fix. Unga data-la mistakes kammi aachaa?']] },
    u5: { steps: ['Split 60/20/20', 'Fill + scale', 'Train by epoch', 'Early stop', 'Test once'],
      sub: ['A network with one hidden layer, trained one epoch at a time. Watch the validation loss turn upward and keep the best epoch (early stopping).',
            'Oru hidden layer network, oru oru epoch-aa train. Validation loss mela yeradha paarunga, best epoch-a vechukkonga (early stopping).'],
      look: [['<b>Training loss keeps falling;</b> validation loss falls, then rises. From that point the network learns the training rows by heart.', '<b>Training loss kammi aagikitte irukkum;</b> validation loss kammi aagi appuram yerum. Angirundhu network training rows-a manappaadam pannudhu.'],
             ['<b>Three parts:</b> validation rows choose when to stop; the test rows are touched once, at the end. Using the test rows to stop would leak.', '<b>Moonu parts:</b> validation rows eppo nirutthanum nu choose pannum; test rows kadaisiyila oru thadava mattum. Test rows vechu nirutthina leak.'],
             ['<b>Compare</b> the test score of the best epoch with the score after all the epochs. On small data the difference can be large.', 'Best epoch-oda test score-a ella epochs-um mudinja score-oda <b>compare</b> pannunga. Chinna data-la difference periyadhaa irukkalaam.']] },
  };

  /* ── 1. reading the file ── */
  const NUM_RE = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i;
  const toNum = v => {
    let s = v.replace(/^(₹|rs\.?|\$)\s*/i, '').replace(/\s*%$/, '');
    if (/^[-+]?\d{1,3}(,\d{2,3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');      // 1,200 or 1,00,000
    return NUM_RE.test(s) ? parseFloat(s) : null;
  };
  const tokens = s => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuffled = (n, seed) => { const r = rng(seed), idx = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } return idx; };

  /* text → { head, rows, delim, notes }; notes are [en, tg] */
  function parse(text, maxRows){
    text = text.replace(/^﻿/, '');
    const first = (text.slice(0, 20000).split(/\r?\n/)[0] || '').replace(/"[^"]*"/g, '');
    const cand = [',', ';', '\t', '|'].map(d => [d, first.split(d).length - 1]).sort((a, b) => b[1] - a[1])[0];
    const d = cand[1] > 0 ? cand[0] : ',', rows = [], notes = [];
    let row = [], f = '', q = false, start = 0;
    for (let i = 0; i < text.length; i++){
      const c = text[i];
      if (q){ if (c === '"'){ if (text[i + 1] === '"'){ f += '"'; i++; } else q = false; } else f += c; continue; }
      if (c === '"' && f.trim() === ''){ q = true; f = ''; }
      else if (c === d){ row.push(f); f = ''; }
      else if (c === '\n' || c === '\r'){ if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f !== '' || row.length){ row.push(f); rows.push(row); }
    const data = rows.filter(r => r.some(x => x.trim() !== ''));
    if (!data.length) return { head: [], rows: [], delim: d, notes };
    let head = data[0], body = data.slice(1);
    if (head.every(x => toNum(x.trim()) !== null)){ body = data; head = head.map((_, j) => `col_${j + 1}`); notes.push(['The first row is all numbers, so it was read as data, and the columns were named col_1, col_2, …', 'First row ellam numbers, so adhai data-vaa eduthu, columns-ku col_1, col_2, … nu per vechom.']); }
    const seen = {};
    head = head.map((x, j) => { let n = x.trim().replace(/\s+/g, ' ') || `column_${j + 1}`; if (seen[n]){ seen[n]++; n = `${n}_${seen[n]}`; } else seen[n] = 1; return n; });
    let W = head.length, ragged = 0;
    body = body.map(r => { if (r.length !== W) ragged++; return r.length === W ? r : r.length < W ? r.concat(Array(W - r.length).fill('')) : r.slice(0, W); });
    if (ragged) notes.push([`${ragged} rows had a different number of cells from the header: short rows were filled with gaps, long rows were cut.`, `${ragged} rows-la header-a vida vera alavu cells: chinna rows-la gaps pottom, neela rows-a cut pannom.`]);
    if (W > MAXCOLS){ head = head.slice(0, MAXCOLS); body = body.map(r => r.slice(0, MAXCOLS)); notes.push([`Only the first ${MAXCOLS} of ${W} columns are used.`, `${W} columns-la first ${MAXCOLS} mattum use pannrom.`]); W = MAXCOLS; }
    if (body.length > maxRows){
      const all = body.length;
      body = shuffled(all, 7).slice(0, maxRows).sort((a, b) => a - b).map(i => body[i]);
      notes.push([`The file has ${all.toLocaleString('en-IN')} rows: ${maxRows.toLocaleString('en-IN')} random rows are used, so Python stays quick in the browser.`, `File-la ${all.toLocaleString('en-IN')} rows: browser-la Python vegamaa irukka ${maxRows.toLocaleString('en-IN')} random rows mattum.`]);
    }
    return { head, rows: body, delim: d, notes };
  }

  /* ── 2. what kind is each column? ── */
  function profile(head, rows){
    return head.map((name, j) => {
      const raw = rows.map(r => String(r[j] == null ? '' : r[j]).trim());
      const gap = raw.map(v => NA.has(v.toLowerCase()));
      const vals = raw.filter((_, i) => !gap[i]);
      const c = { name, n: rows.length, miss: gap.filter(Boolean).length, bad: 0, merged: 0, cells: raw.map((v, i) => gap[i] ? '' : v), distinct: 0, ex: [] };
      if (!vals.length || c.miss >= 0.9 * c.n){ c.kind = 'empty'; return c; }
      const nums = vals.map(toNum), okN = nums.filter(x => x !== null).length;
      if (okN >= 0.95 * vals.length){
        c.bad = vals.length - okN;
        c.cells = raw.map((v, i) => { if (gap[i]) return ''; const x = toNum(v); return x === null ? '' : String(x); });
        c.miss += c.bad;
        c.nums = c.cells.map(v => v === '' ? null : +v);
        const u = [...new Set(c.nums.filter(x => x !== null))];
        c.distinct = u.length; c.ints = u.every(Number.isInteger);
        c.lo = Math.min(...u); c.hi = Math.max(...u);
        const idName = tokens(name).some(t => ID_TOK.has(t)), allUnique = u.length === c.n - c.miss;
        c.kind = u.length <= 1 ? 'const' : c.ints && allUnique && u.length >= 10 && (idName || (u.length >= 20 && c.hi - c.lo + 1 === u.length)) ? 'id' : 'number';
        c.ex = u.slice(0, 3).map(String);
        return c;
      }
      const low = vals.map(v => v.toLowerCase()), u = new Set(low);
      c.distinct = u.size;
      const avgLen = vals.reduce((a, v) => a + v.length, 0) / vals.length, avgWords = vals.reduce((a, v) => a + v.split(/\s+/).length, 0) / vals.length;
      if (u.size <= 1) c.kind = 'const';
      else if (YN.some(p => [...u].every(x => p.includes(x)))) c.kind = 'yesno';
      else if (vals.filter(v => DATE_RE.some(re => re.test(v))).length >= 0.9 * vals.length) c.kind = 'date';
      else if (avgLen >= 25 && avgWords >= 4) c.kind = 'text';
      else if (u.size === vals.length && vals.length >= 10) c.kind = 'id';
      else if (u.size > 50) c.kind = 'many';
      else c.kind = 'category';
      if ((c.kind === 'category' || c.kind === 'yesno') && new Set(vals).size > u.size){ c.merged = new Set(vals).size - u.size; c.cells = c.cells.map(v => v.toLowerCase()); }
      c.ex = [...new Set(c.cells.filter(Boolean))].slice(0, 3);
      return c;
    });
  }
  const KIND = { number: ['number', 'number'], category: ['labels', 'labels'], yesno: ['yes / no', 'yes / no'], text: ['sentences', 'sentences'], date: ['date', 'date'],
    id: ['ID / name', 'ID / per'], const: ['same in every row', 'ella row-lum same'], many: ['too many labels', 'romba labels'], empty: ['mostly empty', 'perumbaalum empty'] };
  const WHY = { id: ['every row has its own value, so it cannot teach anything that carries over to new rows', 'ovvoru row-kkum thani value, so pudhu rows-ku edhuvum kathukka mudiyaadhu'],
    const: ['the same value everywhere carries no information', 'ella idathulayum same value-la information illa'],
    date: ['a date must first be turned into a number (month, weekday, days since …)', 'date-a modhalla number-aa maathanum (month, weekday, … ilirundhu naatkal)'],
    text: ['sentences: only the Unit III steps turn words into numbers', 'sentences: Unit III steps mattum dhaan words-a numbers-aa maathum'],
    many: ['more than 50 different labels would make too many 0/1 columns', '50-ku mela vera vera labels na romba 0/1 columns aagum'],
    empty: ['90% or more of it is empty', '90% illa adhukku mela empty'] };

  const isBinary = c => c.kind === 'yesno' || (c.kind === 'number' && c.distinct === 2 && c.lo === 0 && c.hi === 1);
  const taskOf = (c, over) => !c ? null : c.kind !== 'number' ? 'class' : over === 'class' || over === 'reg' ? over : c.ints && c.distinct <= 10 ? 'class' : 'reg';
  const labelOf = (c, i) => c.kind === 'number' ? (c.nums[i] === null ? null : String(c.nums[i])) : (c.cells[i] || null);

  /* first choices for a new file */
  function defaults(unit, cols){
    const st = { unit, target: null, task: 'auto', use: new Set(), text: null, basket: null };
    for (let k = cols.length - 1; k >= 0; k--) if (USABLE.has(cols[k].kind)){ st.target = cols[k].name; break; }
    cols.forEach(c => { if (USABLE.has(c.kind) && c.name !== st.target && c.miss < 0.6 * c.n) st.use.add(c.name); });
    const tc = cols.find(c => c.name === st.target);
    if (unit === 'u3' && taskOf(tc, 'auto') === 'class'){ const t = cols.filter(c => c.kind === 'text').sort((a, b) => b.distinct - a.distinct)[0]; if (t) st.text = t.name; }
    if (unit === 'u2') st.basket = guessBasket(cols);
    return st;
  }
  function sepOf(c){
    if (c.kind === 'number' || c.kind === 'empty') return null;
    const vals = c.cells.filter(Boolean); let best = null, bn = 0;
    [';', ',', '|', '/'].forEach(s => { const n = vals.filter(v => v.split(s).filter(x => x.trim()).length >= 2).length; if (n > bn){ bn = n; best = s; } });
    return bn >= 0.3 * vals.length ? best : null;
  }
  function guessBasket(cols){
    const list = cols.find(c => sepOf(c));
    if (list) return { fmt: 'list', col: list.name, sep: sepOf(list), items: [] };
    const bin = cols.filter(isBinary);
    if (bin.length >= 3) return { fmt: 'onehot', items: bin.map(c => c.name) };
    const BILL_TOK = new Set(['bill', 'order', 'invoice', 'transaction', 'txn', 'basket', 'receipt', 'id', 'no', 'number']);
    const idc = cols.find(c => ['number', 'category', 'many'].includes(c.kind) && tokens(c.name).some(t => BILL_TOK.has(t)) && c.distinct >= 10 && c.distinct <= 0.7 * (c.n - c.miss));
    const itc = cols.find(c => c !== idc && ['category', 'many'].includes(c.kind) && c.distinct >= 3);
    if (idc && itc) return { fmt: 'long', bill: idc.name, item: itc.name, items: [] };
    return { fmt: 'list', col: null, sep: ';', items: [] };
  }

  /* ── 3. the data check ── */
  const majority = cnt => { let b = null, m = -1; for (const k in cnt) if (cnt[k] > m){ m = cnt[k]; b = k; } return b; };
  const maxOf = cnt => { let m = 0; for (const k in cnt) if (cnt[k] > m) m = cnt[k]; return m; };
  /* accuracy on held-out rows of the best rule that looks at ONE column only (a stump for numbers, a lookup for labels) */
  function oneColumn(c, y, fit, ev){
    const all = {}; fit.forEach(i => { all[y[i]] = (all[y[i]] || 0) + 1; });
    const top = majority(all);
    let guess;
    if (c.kind === 'number'){
      const miss = {}, pts = [];
      fit.forEach(i => { if (c.nums[i] === null) miss[y[i]] = (miss[y[i]] || 0) + 1; else pts.push([c.nums[i], y[i]]); });
      const mLab = majority(miss) || top;
      pts.sort((a, b) => a[0] - b[0]);
      const L = {}, R = {}; pts.forEach(p => { R[p[1]] = (R[p[1]] || 0) + 1; });
      let best = maxOf(R), cut = -Infinity, l = top, r = majority(R) || top;
      for (let k = 1; k < pts.length; k++){
        const lab = pts[k - 1][1]; L[lab] = (L[lab] || 0) + 1; R[lab]--;
        if (pts[k][0] === pts[k - 1][0]) continue;
        const s = maxOf(L) + maxOf(R);
        if (s > best){ best = s; cut = (pts[k][0] + pts[k - 1][0]) / 2; l = majority(L); r = majority(R); }
      }
      guess = i => c.nums[i] === null ? mLab : c.nums[i] < cut ? l : r;
    } else {
      const by = {}; fit.forEach(i => { const v = c.cells[i]; (by[v] = by[v] || {})[y[i]] = (by[v][y[i]] || 0) + 1; });
      const lab = {}; Object.keys(by).forEach(v => { lab[v] = majority(by[v]); });
      guess = i => lab[c.cells[i]] || top;
    }
    const acc = ev.filter(i => guess(i) === y[i]).length / ev.length, base = ev.filter(i => y[i] === top).length / ev.length;
    return { acc, base };
  }
  const corr = (a, b) => { const n = a.length; if (n < 3) return 0; const ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n; let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < n; i++){ const da = a[i] - ma, db = b[i] - mb; sab += da * db; saa += da * da; sbb += db * db; } return saa && sbb ? sab / Math.sqrt(saa * sbb) : 0; };

  /* the columns that go into the model (names), for the current choices */
  function chosen(st, cols){
    if (st.unit === 'u3' && st.text) return { text: st.text, numbers: [], cats: [] };
    const use = cols.filter(c => st.use.has(c.name) && c.name !== st.target && USABLE.has(c.kind));
    return { text: null, numbers: use.filter(c => c.kind === 'number').map(c => c.name), cats: use.filter(c => c.kind !== 'number').map(c => c.name) };
  }
  /* → [{ lvl: 'stop' | 'warn' | 'info', en, tg }] */
  function checks(st, cols, notes){
    const out = [], add = (lvl, en, tg) => out.push({ lvl, en, tg });
    (notes || []).forEach(([en, tg]) => add('info', en, tg));
    const left = cols.filter(c => !USABLE.has(c.kind) && !(st.unit === 'u3' && c.kind === 'text' && st.text === c.name) && !(st.unit === 'u2'));
    if (left.length) add('info', 'Left out: ' + left.map(c => `<b>${h(c.name)}</b> (${WHY[c.kind][0]})`).join('; ') + '.', 'Vittuttom: ' + left.map(c => `<b>${h(c.name)}</b> (${WHY[c.kind][1]})`).join('; ') + '.');
    const merged = cols.filter(c => c.merged);
    if (merged.length) add('info', `Labels that differ only in capital letters were merged in ${merged.map(c => `<b>${h(c.name)}</b>`).join(', ')} (for Python, "Yes" and "yes" would be two different labels).`, `${merged.map(c => `<b>${h(c.name)}</b>`).join(', ')}-la capital letters mattum vera aana labels-a onnaa serthom (Python-ku "Yes", "yes" rendu vera labels).`);
    const bad = cols.filter(c => c.bad);
    if (bad.length) add('info', 'Cells that were not numbers in a number column were read as gaps: ' + bad.map(c => `<b>${h(c.name)}</b> (${c.bad})`).join(', ') + '.', 'Number column-la number illaadha cells-a gap-aa eduthom: ' + bad.map(c => `<b>${h(c.name)}</b> (${c.bad})`).join(', ') + '.');

    if (st.unit === 'u2'){
      const b = st.basket || {};
      if (b.fmt === 'list' && !b.col) add('stop', 'No column with items separated by ; , | or / was found. Choose how the items are stored above.', '; , | / vechu pirikkappatta items ulla column kidaikkala. Items epdi store aagirukku nu mela choose pannunga.');
      if (b.fmt === 'onehot' && (b.items || []).length < 2) add('stop', 'Tick at least 2 item columns (each holds 1/0 or yes/no: was the item in the bill?).', 'Kuraindhadhu 2 item columns tick pannunga (ovvonnum 1/0 illa yes/no: andha item bill-la irundhuchaa?).');
      if (b.fmt === 'long' && (!b.bill || !b.item || b.bill === b.item)) add('stop', 'Choose two different columns: the bill number and the item.', 'Rendu vera columns choose pannunga: bill number, item.');
      if (rowsOf(cols) < 10) add('stop', 'Fewer than 10 rows: not enough bills to find patterns.', '10-ku kammi rows: patterns kandupidikka bills podhaadhu.');
      return out;
    }
    const tc = cols.find(c => c.name === st.target);
    if (!tc){ add('stop', 'No column can be predicted: every column is an ID, a date, sentences, constant or empty.', 'Predict panna endha column-um illa: ellam ID, date, sentences, constant illa empty.'); return out; }
    const task = taskOf(tc, st.task), rowsY = [...Array(tc.n).keys()].filter(i => labelOf(tc, i) !== null);
    if (tc.miss) add('info', `${tc.miss} rows have no value in <b>${h(tc.name)}</b>: they are left out (they can neither teach nor test).`, `${tc.miss} rows-la <b>${h(tc.name)}</b>-ku value illa: avanga vittuttom (kathukkavum mudiyaadhu, test-um panna mudiyaadhu).`);
    if (rowsY.length < 20){ add('stop', `Only ${rowsY.length} rows have a value to predict. You need at least 20 (better: 100 or more).`, `${rowsY.length} rows-la mattum predict panna value irukku. Kuraindhadhu 20 venum (100-ku mela innum nalladhu).`); return out; }
    const ch = chosen(st, cols);
    if (!ch.text && !ch.numbers.length && !ch.cats.length) add('stop', 'Tick at least one input column.', 'Kuraindhadhu oru input column tick pannunga.');
    const conv = (st.unit === 'u3' || st.unit === 'u4') && task === 'reg';
    if (task === 'class'){
      const cnt = {}; rowsY.forEach(i => { const v = labelOf(tc, i); cnt[v] = (cnt[v] || 0) + 1; });
      const K = Object.keys(cnt).length, sorted = Object.entries(cnt).sort((a, b) => b[1] - a[1]);
      add('info', `Task: <b>classification</b>, ${K} classes (${sorted.slice(0, 6).map(([k, n]) => `${h(k)} ${n}`).join(', ')}${K > 6 ? ', …' : ''}).`, `Task: <b>classification</b>, ${K} classes (${sorted.slice(0, 6).map(([k, n]) => `${h(k)} ${n}`).join(', ')}${K > 6 ? ', …' : ''}).`);
      if (K < 2) add('stop', 'Every row has the same answer: there is nothing to learn.', 'Ella row-kkum same answer: kathukka edhuvum illa.');
      if (K > 30) add('stop', `${K} classes is too many: is this column really a class? Pick another column, or (for numbers) predict a number.`, `${K} classes romba adhigam: idhu nijamaave class-aa? Vera column choose pannunga, illa (numbers na) number-aa predict pannunga.`);
      const share = sorted[0][1] / rowsY.length;
      if (K >= 2 && share >= 0.8) add('warn', `<b>${Math.round(share * 100)}%</b> of the rows are <b>${h(sorted[0][0])}</b>. A model that always says ${h(sorted[0][0])} already gets about ${Math.round(share * 100)}% accuracy, so look at the confusion matrix and F1, not only accuracy (Topic 44).`, `<b>${Math.round(share * 100)}%</b> rows <b>${h(sorted[0][0])}</b>. Eppovum ${h(sorted[0][0])} nu sonnaale ${Math.round(share * 100)}% accuracy kidaikkum, so accuracy mattum illa, confusion matrix, F1-um paarunga (Topic 44).`);
      const rare = sorted.filter(([, n]) => n < 5).map(([k]) => k);
      if (rare.length && K <= 30) add('info', `Classes with fewer than 5 rows: ${rare.slice(0, 8).map(h).join(', ')}. The scores for them are mostly luck.`, `5-ku kammi rows ulla classes: ${rare.slice(0, 8).map(h).join(', ')}. Avangaloda scores perumbaalum luck.`);
      if (st.unit === 'u4' && K > 2) add('info', `A perceptron answers 1 or 0, so the most common class (<b>${h(sorted[0][0])}</b>) becomes 1 and all the others 0.`, `Perceptron 1 illa 0 mattum sollum, so adhiga rows ulla class (<b>${h(sorted[0][0])}</b>) 1, matha ellam 0.`);
    } else {
      add('info', `Task: <b>${conv ? 'classification of a number' : 'regression'}</b>: <b>${h(tc.name)}</b> goes from ${tc.lo} to ${tc.hi}.`, `Task: <b>${conv ? 'number-oda classification' : 'regression'}</b>: <b>${h(tc.name)}</b> ${tc.lo} muthal ${tc.hi} varaikkum.`);
      if (conv) add('info', `The Unit ${st.unit === 'u3' ? 'III' : 'IV'} models predict classes, so the code splits <b>${h(tc.name)}</b> at the median of the <i>training</i> rows into "high" and "low".`, `Unit ${st.unit === 'u3' ? 'III' : 'IV'} models classes-a predict pannum, so code <b>${h(tc.name)}</b>-a <i>training</i> rows-oda median-la "high", "low" nu pirikkum.`);
      if (st.unit === 'u1') add('info', 'For a number, the tree splits to make the squared error small instead of the entropy: the same idea as ID3, measured differently.', 'Number-ku tree entropy-ku badhila squared error-a kammi panra maadhiri split pannum: ID3 idea dhaan, vera alavu.');
    }
    if (rowsY.length < 60) add('warn', `Only ${rowsY.length} rows: the test part is small, so the test score can change a lot with another split.`, `${rowsY.length} rows mattum: test part chinnadhu, so vera split-la test score romba maaralaam.`);
    else if (st.unit === 'u5' && rowsY.length < 150) add('warn', `${rowsY.length} rows is little for a neural network: expect a noisy validation loss.`, `Neural network-ku ${rowsY.length} rows kammi: validation loss noisy-aa irukkum.`);
    if (ch.text) add('info', `The race uses the words of <b>${h(ch.text)}</b> only (word counts, as in the spam project); the other columns are left out.`, `Race <b>${h(ch.text)}</b>-oda words-a mattum use pannum (spam project maadhiri word counts); matha columns vittuttom.`);
    else {
      const gaps = cols.filter(c => (ch.numbers.includes(c.name) || ch.cats.includes(c.name)) && c.miss);
      if (gaps.length) add('info', 'Gaps in ' + gaps.map(c => `<b>${h(c.name)}</b> (${c.miss})`).join(', ') + ': the code fills them with the <i>training</i> rows\' mean (numbers) or most common label, and gives each number column with gaps a 0/1 "was empty" column.', gaps.map(c => `<b>${h(c.name)}</b> (${c.miss})`).join(', ') + '-la gaps: code avangala <i>training</i> rows-oda mean (numbers) illa common label vechu fill pannum, gaps ulla ovvoru number column-kkum oru 0/1 "was empty" column-um serkkum.');
      const many = cols.filter(c => (ch.numbers.includes(c.name) || ch.cats.includes(c.name)) && c.miss >= 0.6 * c.n);
      if (many.length) add('warn', `${many.map(c => `<b>${h(c.name)}</b>`).join(', ')} is mostly empty: the filled values are guesses.`, `${many.map(c => `<b>${h(c.name)}</b>`).join(', ')} perumbaalum empty: fill panna values ellam guess.`);
      /* too good to be true: one column alone almost always gives the answer */
      if (rowsY.length >= 30){
        const order = shuffled(rowsY.length, 11).map(k => rowsY[k]), cut = Math.floor(order.length * 0.7), fit = order.slice(0, cut), ev = order.slice(cut);
        const feats = cols.filter(c => ch.numbers.includes(c.name) || ch.cats.includes(c.name));
        const leaks = [];
        if (task === 'class' || conv){
          const med = conv ? median(rowsY.map(k => tc.nums[k])) : 0, y = [];
          tc.cells.forEach((_, i) => { y[i] = conv ? (tc.nums[i] === null ? null : String(tc.nums[i] > med)) : labelOf(tc, i); });
          feats.forEach(c => { const r = oneColumn(c, y, fit, ev); if (r.acc >= 0.97 && (1 - r.acc) <= (1 - r.base) / 3) leaks.push([c.name, Math.round(r.acc * 100) + '%']); });
        } else feats.filter(c => c.kind === 'number').forEach(c => {
          const pairs = rowsY.filter(i => c.nums[i] !== null), r = corr(pairs.map(i => c.nums[i]), pairs.map(i => tc.nums[i]));
          if (Math.abs(r) >= 0.97) leaks.push([c.name, 'r = ' + r.toFixed(3)]);
        });
        leaks.forEach(([n, s]) => add('warn', `<b>Too good to be true?</b> <b>${h(n)}</b> alone predicts <b>${h(tc.name)}</b> (${s}). Ask: is ${h(n)} known <i>before</i> the answer? If it is filled in only after the answer (like a salary that exists only for placed students), it is <b>leakage</b>: untick it.`, `<b>Romba nalladhaa irukkaa?</b> <b>${h(n)}</b> mattume <b>${h(tc.name)}</b>-a predict pannudhu (${s}). Kelunga: ${h(n)} answer-ku <i>munnaadiye</i> theriyumaa? Answer-ku appuram dhaan fill aagudhu na (placed students-ku mattum irukura salary maadhiri), adhu <b>leakage</b>: untick pannunga.`));
      }
    }
    return out;
  }
  const median = a => { const s = a.filter(x => x !== null).sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  const rowsOf = cols => cols.length ? cols[0].n : 0;

  /* ── 4. the cleaned file that Python reads as data.csv ── */
  function toCSV(cols){
    const q = v => /[",\n\r]/.test(v) || /^\s|\s$/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    const lines = [cols.map(c => q(c.name)).join(',')];
    for (let i = 0; i < rowsOf(cols); i++) lines.push(cols.map(c => q(c.cells[i])).join(','));
    return lines.join('\n') + '\n';
  }

  /* ── 5. the Python program for the unit's steps ── */
  function gen(st, cols, fileName){
    const U = st.unit, L = [], add = (...a) => L.push(...a);
    const title = { u0: 'Unit 0', u1: 'Unit I', u2: 'Unit II', u3: 'Unit III', u4: 'Unit IV', u5: 'Unit V' }[U];
    add(`# 📂 ${title} steps on your own data: ${String(fileName || 'data.csv').replace(/\s+/g, ' ').slice(0, 60)}`,
        '# Python reads your file as data.csv. It stays in this browser: nothing is uploaded.',
        '# Change anything and press Run again: other columns, settings, models.',
        'import pandas as pd', 'import numpy as np');
    if (U === 'u2') return genBaskets(st, L).join('\n') + '\n';
    const tc = cols.find(c => c.name === st.target), task = taskOf(tc, st.task), ch = chosen(st, cols);
    const conv = (U === 'u3' || U === 'u4') && task === 'reg', cls = task === 'class' || conv;
    add('from sklearn.model_selection import train_test_split', '',
        "df = pd.read_csv('data.csv')",
        "print('your file:', df.shape[0], 'rows,', df.shape[1], 'columns')",
        `TARGET = ${py(st.target)}${' '.repeat(Math.max(1, 34 - py(st.target).length))}# the column to predict`);
    if (ch.text) add(`TEXT = ${py(ch.text)}${' '.repeat(Math.max(1, 36 - py(ch.text).length))}# the words to learn from`);
    else add(`NUMBERS = ${pyList(ch.numbers)}    # number columns used as inputs`, `CATEGORIES = ${pyList(ch.cats)}    # label columns: each label becomes its own 0/1 column`);
    add('df = df.dropna(subset=[TARGET])                   # a row without an answer can neither teach nor test',
        ch.text ? "X = df[TEXT].fillna('').astype(str)" : 'X = df[NUMBERS + CATEGORIES]');
    if (conv) add('v = df[TARGET].astype(float)');
    else if (task === 'reg') add('y = df[TARGET].astype(float)                      # the number to predict', "print(TARGET, 'from', y.min(), 'to', y.max(), '| mean', round(y.mean(), 3))");
    else add(tc.kind === 'number' ? 'y = df[TARGET].map(lambda v: str(int(v)) if v == int(v) else str(v))   # the classes, as text' : 'y = df[TARGET].astype(str)                        # the classes to predict',
             "print('classes:', y.value_counts().to_dict())");
    add('');
    /* 1 · split */
    if (U === 'u5'){
      add('# ── 1 · Split 60 / 20 / 20: train (to learn), validation (to choose when to stop), test (used once, at the end) ──');
      if (cls) add('strat = y if y.value_counts().min() >= 2 and len(y) * 2 // 5 >= y.nunique() else None    # keep the class shares the same in every part',
                   'X_tr, X_rest, y_tr, y_rest = train_test_split(X, y, test_size=0.4, random_state=0, stratify=strat)',
                   'strat = y_rest if y_rest.value_counts().min() >= 2 and len(y_rest) // 2 >= y_rest.nunique() else None',
                   'X_va, X_te, y_va, y_te = train_test_split(X_rest, y_rest, test_size=0.5, random_state=0, stratify=strat)');
      else add('X_tr, X_rest, y_tr, y_rest = train_test_split(X, y, test_size=0.4, random_state=0)', 'X_va, X_te, y_va, y_te = train_test_split(X_rest, y_rest, test_size=0.5, random_state=0)');
      add("print('training rows:', len(X_tr), '| validation rows:', len(X_va), '| test rows:', len(X_te))");
    } else {
      add('# ── 1 · Split first: the test rows stay hidden until the end (Topic 9) ──');
      if (conv) add('X_tr, X_te, v_tr, v_te = train_test_split(X, v, test_size=0.25, random_state=0)',
                    `cut = v_tr.median()     # this unit's models predict classes: above the TRAINING median = 'high', else 'low'`,
                    "y_tr = pd.Series(np.where(v_tr > cut, 'high', 'low'), index=v_tr.index)",
                    "y_te = pd.Series(np.where(v_te > cut, 'high', 'low'), index=v_te.index)",
                    "print(f'{TARGET} above {cut:g} = high, else low |', y_tr.value_counts().to_dict())");
      else if (cls) add('strat = y if y.value_counts().min() >= 2 and len(y) // 4 >= y.nunique() else None    # keep the class shares the same in both parts',
                        'X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=strat)');
      else add('X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0)');
      add("print('training rows:', len(X_tr), '| test rows:', len(X_te))");
    }
    add('');
    /* 2 · fill (and encode) with what the training rows say */
    if (ch.text){
      add('# ── 2 · Words → counts. The word list is learnt from the training messages only (Unit III project, stage 4) ──',
          'from sklearn.feature_extraction.text import CountVectorizer',
          'def fit_prepare(texts):',
          '    vec = CountVectorizer(max_features=3000).fit(texts)       # the vocabulary of these rows only',
          '    prepare = lambda part: vec.transform(part)',
          '    prepare.words = vec.get_feature_names_out()',
          '    return prepare');
    } else {
      add('# ── 2 · Fill the gaps with values learnt from the TRAINING rows only (Unit 0 project, stage 2) ──',
          'def fit_prepare(rows):',
          '    """Learn everything from these rows only; return a function that prepares any rows the same way."""');
      if (ch.numbers.length) add('    means = rows[NUMBERS].mean()', '    gaps = [c for c in NUMBERS if rows[c].isna().any()]');
      if (ch.cats.length) add("    modes = {c: rows[c].mode()[0] if rows[c].notna().any() else 'missing' for c in CATEGORIES}");
      add('    def prepare(part):', '        part = part.copy()');
      if (ch.numbers.length) add("        for c in gaps: part[c + ' (was empty)'] = part[c].isna().astype(float)   # a gap can itself carry information",
                                 '        part[NUMBERS] = part[NUMBERS].fillna(means)');
      if (ch.cats.length) add('        for c in CATEGORIES: part[c] = part[c].fillna(modes[c]).astype(str)',
                              '        return pd.get_dummies(part, columns=CATEGORIES, dtype=float)       # one 0/1 column per label');
      else add('        return part.astype(float)');
      add('    columns = prepare(rows).columns',
          '    return lambda part: prepare(part).reindex(columns=columns, fill_value=0.0)   # always the training columns');
    }
    add('');
    const prepLines = U === 'u5' ? ['prepare = fit_prepare(X_tr)', 'A_tr, A_va, A_te = prepare(X_tr), prepare(X_va), prepare(X_te)', "print('inputs after preparing:', A_tr.shape[1])", '']
                                 : ['prepare = fit_prepare(X_tr)', 'A_tr, A_te = prepare(X_tr), prepare(X_te)', "print('inputs after preparing:', A_tr.shape[1])", ''];
    const yTe = 'y_te', base = cls
      ? ['from sklearn.metrics import accuracy_score', 'guess = y_tr.mode()[0]', `print(f'baseline, always say {str(guess)!r}: test accuracy {accuracy_score(${yTe}, [guess] * len(${yTe})):.3f}')`]
      : ['from sklearn.metrics import mean_absolute_error', 'guess = y_tr.mean()', `print(f'baseline, always say the training mean {guess:.4g}: test MAE {mean_absolute_error(${yTe}, [guess] * len(${yTe})):.4g}')`];

    if (U === 'u0'){
      add(...prepLines, '# ── 3 · A baseline: the score to beat without learning anything (Topic 9) ──', ...base, '',
          `# ── 4 · ${cls ? 'Logistic regression' : 'A straight line (linear regression)'} (Topic 10), on inputs scaled with the training rows' mean and spread ──`,
          'from sklearn.preprocessing import StandardScaler',
          `from sklearn.linear_model import ${cls ? 'LogisticRegression' : 'LinearRegression'}`,
          'scaler = StandardScaler().fit(A_tr)',
          'Z_tr, Z_te = scaler.transform(A_tr), scaler.transform(A_te)',
          `model = ${cls ? 'LogisticRegression(max_iter=2000)' : 'LinearRegression()'}.fit(Z_tr, y_tr)`,
          'pred = model.predict(Z_te)');
      if (cls) add("print(f'logistic regression: training accuracy {model.score(Z_tr, y_tr):.3f} | test accuracy {accuracy_score(y_te, pred):.3f}')", '',
                   '# ── 5 · Evaluate: which mistakes? (rows: the true class; columns: what the model said) ──',
                   'from sklearn.metrics import confusion_matrix',
                   'classes = list(model.classes_)',
                   "print(pd.DataFrame(confusion_matrix(y_te, pred, labels=classes), index=['true ' + c for c in classes], columns=['said ' + c for c in classes]))",
                   'print()',
                   'if len(classes) == 2:',
                   '    w = pd.Series(model.coef_[0], index=A_tr.columns)',
                   "    print(f'weights: + pushes towards {str(classes[1])!r}, - towards {str(classes[0])!r} (the inputs were scaled, so the sizes compare)')",
                   'else:',
                   '    w = pd.Series(np.abs(model.coef_).max(axis=0), index=A_tr.columns)',
                   "    print('strongest inputs (the largest weight for any class):')",
                   'print(w[w.abs().sort_values(ascending=False).index[:8]].round(3).to_string())');
      else add('from sklearn.metrics import r2_score',
               "print(f'linear regression: training MAE {mean_absolute_error(y_tr, model.predict(Z_tr)):.4g} | test MAE {mean_absolute_error(y_te, pred):.4g} | test R² {r2_score(y_te, pred):.3f}')", '',
               '# ── 5 · Evaluate: the weights, and the test rows on a chart ──',
               'w = pd.Series(model.coef_, index=A_tr.columns)',
               "print('weights: the change in', TARGET, 'for one standard deviation more of each input')",
               'print(w[w.abs().sort_values(ascending=False).index[:8]].round(4).to_string())',
               'import matplotlib.pyplot as plt',
               'plt.figure(figsize=(4.8, 4))',
               'plt.scatter(y_te, pred, s=14, alpha=0.7)',
               'lo, hi = min(y_te.min(), pred.min()), max(y_te.max(), pred.max())',
               "plt.plot([lo, hi], [lo, hi], 'k--', lw=1)",
               "plt.xlabel('true ' + TARGET); plt.ylabel('predicted'); plt.title('Test rows (on the dashed line = exact)')");
    }

    if (U === 'u1'){
      const Tr = cls ? 'DecisionTreeClassifier' : 'DecisionTreeRegressor', crit = cls ? "criterion='entropy', " : '';
      add(...prepLines, '# ── 3 · A baseline: the score to beat without learning anything (Topic 9) ──', ...base, '',
          `# ── 4 · Grow trees of depth 1 to 8${cls ? ' with entropy (information gain, as in ID3)' : ''}. Watch training vs test (Topic 15) ──`,
          `from sklearn.tree import ${Tr}, export_text`, 'from sklearn.model_selection import cross_val_score');
      if (cls) add('folds = int(min(5, max(2, y_tr.value_counts().min())))   # cross-validation folds inside the training rows');
      else add('folds = 5 if len(X_tr) >= 50 else 3');
      add('rows = []', 'for d in range(1, 9):', `    tree = ${Tr}(${crit}max_depth=d, random_state=0)`);
      if (cls) add('    cv = cross_val_score(tree, A_tr, y_tr, cv=folds).mean()      # the training rows only', '    tree.fit(A_tr, y_tr)',
                   '    rows.append((d, tree.score(A_tr, y_tr), cv, tree.score(A_te, y_te)))',
                   "table = pd.DataFrame(rows, columns=['depth', 'train', 'cross-val', 'test'])", "print('accuracy:')");
      else add("    cv = -cross_val_score(tree, A_tr, y_tr, cv=folds, scoring='neg_mean_absolute_error').mean()      # the training rows only", '    tree.fit(A_tr, y_tr)',
               '    rows.append((d, mean_absolute_error(y_tr, tree.predict(A_tr)), cv, mean_absolute_error(y_te, tree.predict(A_te))))',
               "table = pd.DataFrame(rows, columns=['depth', 'train', 'cross-val', 'test'])", "print('mean absolute error (smaller is better):')");
      add('print(table.round(3).to_string(index=False))', '',
          '# ── 5 · Choose the depth by cross-validation on the TRAINING rows (choosing by the test column would be peeking) ──',
          `best = int(table.loc[table['cross-val'].${cls ? 'idxmax' : 'idxmin'}(), 'depth'])`,
          `tree = ${Tr}(${crit}max_depth=best, random_state=0).fit(A_tr, y_tr)`,
          cls ? "print(f'chosen depth {best}: test accuracy {tree.score(A_te, y_te):.3f}')" : "print(f'chosen depth {best}: test MAE {mean_absolute_error(y_te, tree.predict(A_te)):.4g}')",
          "print(export_text(tree, feature_names=[str(c) for c in A_tr.columns], max_depth=3))",
          'gain = pd.Series(tree.feature_importances_, index=A_tr.columns)',
          `print('${cls ? 'share of the information gain' : 'share of the error reduction'} per input:')`,
          'print(gain[gain > 0].sort_values(ascending=False).head(8).round(3).to_string())',
          'import matplotlib.pyplot as plt',
          'plt.figure(figsize=(5.2, 3.5))',
          "for col in ['train', 'cross-val', 'test']: plt.plot(table['depth'], table[col], marker='o', label=col)",
          `plt.xlabel('tree depth'); plt.ylabel('${cls ? 'accuracy' : 'mean absolute error'}'); plt.legend(); plt.title('${cls ? 'Accuracy' : 'Error'} by tree depth')`);
    }

    if (U === 'u3'){
      add('# ── 3 · A fair race: the same folds and the same preparation for all three models (Topics 26–34) ──',
          'from sklearn.model_selection import StratifiedKFold',
          'from sklearn.metrics import accuracy_score, f1_score',
          `from sklearn.naive_bayes import ${ch.text ? 'MultinomialNB' : 'GaussianNB'}`,
          'from sklearn.ensemble import RandomForestClassifier, AdaBoostClassifier',
          ...(ch.text ? ['# naive Bayes on word counts; alpha = 1 is Laplace smoothing, as in the project'] : []),
          `MODELS = {'naive Bayes': lambda: ${ch.text ? 'MultinomialNB(alpha=1.0)' : 'GaussianNB()'},`,
          "          'random forest': lambda: RandomForestClassifier(n_estimators=100, random_state=0),",
          "          'AdaBoost': lambda: AdaBoostClassifier(n_estimators=50, random_state=0)}",
          'FOLDS = int(min(5 if len(X_tr) <= 2000 else 3, max(2, y_tr.value_counts().min())))',
          'scores = {name: [] for name in MODELS}',
          'for a, b in StratifiedKFold(FOLDS, shuffle=True, random_state=0).split(X_tr, y_tr):',
          "    prep = fit_prepare(X_tr.iloc[a])                 # learnt from this fold's training part only: no peeking",
          '    P_a, P_b = prep(X_tr.iloc[a]), prep(X_tr.iloc[b])',
          '    for name, make in MODELS.items():',
          '        p = make().fit(P_a, y_tr.iloc[a]).predict(P_b)',
          "        scores[name].append((accuracy_score(y_tr.iloc[b], p), f1_score(y_tr.iloc[b], p, average='macro')))",
          "print(f'{FOLDS}-fold cross-validation on the training rows (mean ± spread over the folds):')",
          'for name, s in scores.items():',
          '    s = np.array(s)',
          "    print(f'  {name:14s} accuracy {s[:, 0].mean():.3f} ± {s[:, 0].std():.3f} | macro F1 {s[:, 1].mean():.3f} ± {s[:, 1].std():.3f}')",
          '', '# ── 4 · The test rows, used once: each model learns from all the training rows ──',
          ...prepLines.slice(0, 2), ...base,
          'for name, make in MODELS.items():',
          '    p = make().fit(A_tr, y_tr).predict(A_te)',
          "    print(f'  {name:14s} test accuracy {accuracy_score(y_te, p):.3f} | macro F1 {f1_score(y_te, p, average=\"macro\"):.3f}')");
      if (ch.text) add('', '# ── 5 · What naive Bayes learnt: the words that point most to each class ──',
                       'nb = MultinomialNB(alpha=1.0).fit(A_tr, y_tr)',
                       'for k, c in enumerate(nb.classes_):',
                       '    other = np.delete(nb.feature_log_prob_, k, axis=0).max(axis=0)',
                       '    top = np.argsort(nb.feature_log_prob_[k] - other)[::-1][:8]',
                       "    print(f'words for {str(c)!r}:', ', '.join(prepare.words[top]))");
    }

    if (U === 'u4'){
      add(...prepLines, '# ── 3 · One neuron answers 1 or 0 (Topic 35): 1 = POSITIVE, 0 = everything else ──',
          'counts = y_tr.value_counts()',
          'POSITIVE = counts.index[-1] if len(counts) == 2 else counts.index[0]   # 2 classes: the rarer one is 1; more: the most common one against the rest',
          't_tr, t_te = (y_tr == POSITIVE).astype(int).to_numpy(), (y_te == POSITIVE).astype(int).to_numpy()',
          "print(f'1 = {str(POSITIVE)!r}, 0 = the rest | training rows with 1: {t_tr.sum()} of {len(t_tr)}')",
          'from sklearn.preprocessing import StandardScaler',
          'scaler = StandardScaler().fit(A_tr)                # scaled with the training rows: one step size suits every input',
          'Z_tr, Z_te = scaler.transform(A_tr), scaler.transform(A_te)', '',
          '# ── 4 · The perceptron rule (Topic 38, Unit IV project stage 2): move the line only after a mistake ──',
          'def predict(w, b, x): return 1 if x @ w + b >= 0 else 0',
          'def train_perceptron(X, t, lr=0.1, epochs=50):',
          '    w, b, mistakes = np.zeros(X.shape[1]), 0.0, []',
          '    for _ in range(epochs):',
          '        m = 0',
          '        for x, target in zip(X, t):',
          '            o = predict(w, b, x)',
          '            if o != target:',
          '                m += 1',
          '                w = w + lr * (target - o) * x',
          '                b = b + lr * (target - o)',
          '        mistakes.append(m)',
          '        if m == 0: break                        # every training row is on the right side',
          '    return w, b, mistakes',
          'def accuracy(w, b, X, t): return float(np.mean([predict(w, b, x) == target for x, target in zip(X, t)]))',
          'w, b, mistakes = train_perceptron(Z_tr, t_tr)',
          "print('mistakes per epoch:', mistakes[:12], '…' if len(mistakes) > 12 else '')",
          "print('reached 0 mistakes: one straight cut splits the training rows' if mistakes[-1] == 0 else f'never 0 in {len(mistakes)} epochs: no single straight cut splits the training rows (as with XOR)')",
          "print(f'perceptron: training accuracy {accuracy(w, b, Z_tr, t_tr):.3f} | test accuracy {accuracy(w, b, Z_te, t_te):.3f}')",
          'major = int(t_tr.mean() >= 0.5)',
          "print(f'baseline, always say {major}: test accuracy {np.mean(t_te == major):.3f}')",
          'from sklearn.linear_model import LogisticRegression',
          "print(f'logistic regression (a smooth neuron): test accuracy {LogisticRegression(max_iter=2000).fit(Z_tr, t_tr).score(Z_te, t_te):.3f}')", '',
          '# ── 5 · The XOR fix: add the product of every pair of number columns as a new input ──',
          'k = len(NUMBERS)                                   # the number columns come first in A_tr',
          'if k >= 2:',
          '    pairs = [(i, j) for i in range(k) for j in range(i + 1, k)]',
          '    more = lambda Z: np.hstack([Z] + [Z[:, [i]] * Z[:, [j]] for i, j in pairs])',
          '    w2, b2, mistakes2 = train_perceptron(more(Z_tr), t_tr)',
          "    print(f'+ {len(pairs)} product columns: last-epoch mistakes {mistakes2[-1]} (before: {mistakes[-1]}) | test accuracy {accuracy(w2, b2, more(Z_te), t_te):.3f}')",
          'else:',
          "    print('(products need at least 2 number columns)')",
          'import matplotlib.pyplot as plt',
          'plt.figure(figsize=(5.2, 3.4))',
          "plt.plot(range(1, len(mistakes) + 1), np.array(mistakes) / len(t_tr), marker='.', label='the inputs')",
          "if k >= 2: plt.plot(range(1, len(mistakes2) + 1), np.array(mistakes2) / len(t_tr), marker='.', label='+ products of pairs')",
          "plt.xlabel('epoch'); plt.ylabel('share of training rows wrong'); plt.legend(); plt.title('Perceptron mistakes per epoch')");
    }

    if (U === 'u5'){
      add(...prepLines,
          'from sklearn.preprocessing import StandardScaler',
          'scaler = StandardScaler().fit(A_tr)                # scaled with the training rows only',
          'Z_tr, Z_va, Z_te = scaler.transform(A_tr), scaler.transform(A_va), scaler.transform(A_te)', '');
      if (cls) add('# ── 3 · A network with one hidden layer of 16 neurons, trained one epoch at a time (Topics 42–46) ──',
                   'from sklearn.neural_network import MLPClassifier',
                   'from sklearn.metrics import log_loss, accuracy_score',
                   'import copy',
                   'net = MLPClassifier(hidden_layer_sizes=(16,), learning_rate_init=0.01, random_state=0)',
                   'classes = np.unique(y)');
      else add('# ── 3 · A network with one hidden layer of 16 neurons, trained one epoch at a time (Topics 42–46) ──',
               'from sklearn.neural_network import MLPRegressor',
               'from sklearn.metrics import mean_squared_error, mean_absolute_error',
               'import copy',
               'net = MLPRegressor(hidden_layer_sizes=(16,), learning_rate_init=0.01, random_state=0)',
               'mu, sd = y_tr.mean(), y_tr.std()                  # the target is scaled too (with the training rows)',
               's_tr, s_va = (y_tr - mu) / sd, (y_va - mu) / sd');
      add('EPOCHS, PATIENCE = 150, 10',
          'train_loss, val_loss = [], []',
          "best_loss, best_net, best_epoch, wait, stop_epoch = float('inf'), None, 0, 0, None",
          '', '# ── 4 · Early stopping (Unit V project, stage 5): keep the epoch with the lowest validation loss ──',
          'for epoch in range(1, EPOCHS + 1):');
      if (cls) add('    net.partial_fit(Z_tr, y_tr, classes=classes)',
                   '    train_loss.append(log_loss(y_tr, net.predict_proba(Z_tr), labels=net.classes_))',
                   '    val_loss.append(log_loss(y_va, net.predict_proba(Z_va), labels=net.classes_))');
      else add('    net.partial_fit(Z_tr, s_tr)',
               '    train_loss.append(mean_squared_error(s_tr, net.predict(Z_tr)))',
               '    val_loss.append(mean_squared_error(s_va, net.predict(Z_va)))');
      add('    if stop_epoch is None:',
          '        if val_loss[-1] < best_loss:',
          '            best_loss, best_net, best_epoch, wait = val_loss[-1], copy.deepcopy(net), epoch, 0',
          '        else:',
          '            wait += 1',
          '            if wait == PATIENCE: stop_epoch = epoch      # early stopping stops here; we go on only to see what would happen',
          "print(f'lowest validation loss at epoch {best_epoch}; early stopping stops at epoch {stop_epoch or EPOCHS}')", '',
          '# ── 5 · The test rows, used once ──', ...base);
      if (cls) add("print(f'network, early stopping (epoch {best_epoch}): test accuracy {accuracy_score(y_te, best_net.predict(Z_te)):.3f}')",
                   "print(f'network after all {EPOCHS} epochs: test accuracy {accuracy_score(y_te, net.predict(Z_te)):.3f}')");
      else add("print(f'network, early stopping (epoch {best_epoch}): test MAE {mean_absolute_error(y_te, best_net.predict(Z_te) * sd + mu):.4g}')",
               "print(f'network after all {EPOCHS} epochs: test MAE {mean_absolute_error(y_te, net.predict(Z_te) * sd + mu):.4g}')");
      add('import matplotlib.pyplot as plt',
          'plt.figure(figsize=(5.4, 3.5))',
          "plt.plot(range(1, EPOCHS + 1), train_loss, label='training loss')",
          "plt.plot(range(1, EPOCHS + 1), val_loss, label='validation loss')",
          "plt.axvline(best_epoch, color='k', ls='--', lw=1, label=f'best epoch ({best_epoch})')",
          "plt.xlabel('epoch'); plt.ylabel('loss'); plt.legend(); plt.title('Early stopping keeps the best epoch')");
    }
    return L.join('\n') + '\n';
  }
  function genBaskets(st, L){
    const b = st.basket || {}, add = (...a) => L.push(...a);
    add('from itertools import combinations', '', "df = pd.read_csv('data.csv')", '',
        '# ── 1 · Bills: each bill becomes a set of items (lower case, spaces trimmed) ──');
    if (b.fmt === 'onehot') add(`ITEMS = ${pyList(b.items || [])}      # one column per item: 1 / yes = in the bill`,
                                "YES = {'1', '1.0', 'yes', 'y', 'true', 't'}",
                                'bills = [{c for c, v in zip(ITEMS, row) if str(v).strip().lower() in YES} for row in df[ITEMS].itertuples(index=False)]');
    else if (b.fmt === 'long') add(`BILL, ITEM = ${py(b.bill)}, ${py(b.item)}      # one row per (bill, item)`,
                                   'bills = [set(g.astype(str).str.strip().str.lower()) for _, g in df.dropna(subset=[ITEM]).groupby(BILL)[ITEM]]');
    else add(`COLUMN, SEP = ${py(b.col)}, ${py(b.sep || ';')}      # the items of a bill, in one cell`,
             'bills = [set(x.strip().lower() for x in str(v).split(SEP) if x.strip()) for v in df[COLUMN].dropna()]');
    add('bills = [b for b in bills if b]', 'n = len(bills)',
        'tids = {}                                           # item → the numbers of the bills that have it (ECLAT, Topic 23)',
        'for i, bill in enumerate(bills):', '    for item in bill: tids.setdefault(item, set()).add(i)',
        "print(f'{n} bills, {len(tids)} different items, {np.mean([len(b) for b in bills]):.2f} items per bill')",
        "print('most common items:', ', '.join(f'{it} {len(t) / n:.2f}' for it, t in sorted(tids.items(), key=lambda kv: -len(kv[1]))[:8]))", '',
        '# ── 2 · Support: the share of bills that hold an itemset ──',
        'MIN_SUPPORT = 0.05      # an itemset must be in at least 5% of the bills (try 0.02 or 0.1)',
        'MIN_CONFIDENCE = 0.5', '',
        '# ── 3 · Apriori (Topic 22): grow itemsets one item at a time; every part of a frequent itemset is frequent ──',
        'level = {frozenset([it]): t for it, t in tids.items() if len(t) / n >= MIN_SUPPORT}',
        'frequent, size = dict(level), 1',
        'while level and size < 4 and len(frequent) < 5000:',
        '    size += 1',
        '    nxt = {}',
        '    for a, b in combinations(list(level), 2):',
        '        c = a | b',
        '        if len(c) != size or c in nxt: continue',
        '        if any(frozenset(s) not in level for s in combinations(c, size - 1)): continue   # prune: a smaller part is not frequent',
        '        t = level[a] & level[b]                     # the bills that have every item of c',
        '        if len(t) / n >= MIN_SUPPORT: nxt[c] = t',
        '    level = nxt',
        '    frequent.update(level)',
        'sup = {s: len(t) / n for s, t in frequent.items()}',
        "print('frequent itemsets by size:', {k: sum(len(s) == k for s in sup) for k in range(1, 5) if any(len(s) == k for s in sup)})",
        'big = sorted((s for s in sup if len(s) >= 2), key=lambda s: -sup[s])',
        'if not big: print(f\'no itemset with 2 or more items reaches support {MIN_SUPPORT}: lower MIN_SUPPORT and run again\')',
        'for s in big[:8]: print(f"  {{{\', \'.join(sorted(s))}}}  support {sup[s]:.3f}")', '',
        '# ── 4 · Rules A → B: confidence = support(A and B) / support(A) (Topic 22) ──',
        'rules = []',
        'for s in big:',
        '    for r in range(1, len(s)):',
        '        for a in map(frozenset, combinations(sorted(s), r)):',
        '            conf = sup[s] / sup[a]',
        '            if conf >= MIN_CONFIDENCE:',
        '                c = s - a',
        '                rules.append((sorted(a), sorted(c), sup[s], conf, conf / sup[c]))',
        "print(f'{len(rules)} rules with confidence ≥ {MIN_CONFIDENCE}')", '',
        '# ── 5 · Lift = confidence / support(B): above 1 = bought together more than by chance ──',
        "show = lambda r: f\"  {{{', '.join(r[0])}}} → {{{', '.join(r[1])}}}  support {r[2]:.3f}  confidence {r[3]:.2f}  lift {r[4]:.2f}\"",
        "print('strongest rules (highest lift):')",
        'for r in sorted(rules, key=lambda r: (-r[4], -r[3]))[:12]: print(show(r))',
        'weak = [r for r in rules if r[4] < 1]',
        'if weak:',
        "    print('high confidence but lift below 1 (a popular item, not a real link):')",
        '    for r in sorted(weak, key=lambda r: r[4])[:3]: print(show(r))');
    return L;
  }

  /* ═════════ the page ═════════ */
  let S = null;
  const T = a => Array.isArray(a) ? L2(a[0], a[1]) : a;
  const unitName = m => `Unit ${m.unit}`;

  function open(m){
    const U = UNITS[m.id]; if (!U) return;
    const main = document.getElementById('main');
    curLesson = null; renderSide(); window.scrollTo(0, 0);
    S = { m, U, cols: null, st: null, notes: [], file: '', csv: '', edited: false, cm: null };
    main.innerHTML = `<div class="thead"><div class="tinfo"><div class="crumb"><span class="lv">${unitName(m)}</span><span class="lv a">📂 ${L2('Your own data', 'Unga sondha data')}</span> ⭐ ${L2('optional, not marked', 'optional, mark illa')} ${LANGBTN}</div>
        <h1 class="lt">${L2(`Try the ${unitName(m)} steps on your own data`, `${unitName(m)} steps-a unga sondha data-la try pannunga`)}</h1><p class="ls">${T(U.sub)}</p></div>
        <div class="tstrip"><div class="tacts"><button class="btn sm" id="csvBack">← ${L2(`Back to the ${unitName(m)} project`, `${unitName(m)} project-ku thirumba`)}</button></div>
          <div class="lockmsg">🔒 ${L2('Your file stays in this browser: nothing is uploaded or marked.', 'Unga file indha browser-laye irukkum: edhuvum upload aagaadhu, mark-um illa.')}</div></div></div>
      <div class="card csvload"><h3>1 · ${L2('Load a CSV file', 'Oru CSV file load pannunga')}</h3>
        <p>${L2('🔒 Your file is read inside this browser. It is <b>not uploaded</b> anywhere, not even to the teacher\'s sheet, and it is gone when you leave this page.', '🔒 Unga file indha browser-kulla mattum padikkapadudhu. Engaiyum <b>upload aagaadhu</b>, teacher sheet-kku kooda illa; indha page-a vittaa poayidum.')}</p>
        <label class="csvdrop"><input type="file" accept=".csv,.tsv,.txt,text/csv" hidden><b>📄 ${L2('Choose a CSV file', 'CSV file choose pannunga')}</b><span>${L2('or drop it here', 'illa inga podunga')}</span></label>
        <div class="csvsamp">${L2('No file? Try a sample:', 'File illaya? Sample try pannunga:')} <button class="btn sm" data-s="placement">🎓 placement.csv · ${L2('400 students, messy on purpose', '400 students, venumnae messy')}</button> <button class="btn sm" data-s="bills">🧾 bills.csv · ${L2('300 shop bills', '300 kadai bills')}</button></div>
        <p class="stepinfo">${L2(`Where to find data: data.gov.in, the UCI Machine Learning Repository, Kaggle. One row per example, one column per feature, a header row on top. Up to ${MAXMB} MB; big files are cut to ${MAXROWS.toLocaleString('en-IN')} random rows.`, `Data enga kidaikkum: data.gov.in, UCI Machine Learning Repository, Kaggle. Oru example-ku oru row, oru feature-ku oru column, mela header row. ${MAXMB} MB varaikkum; periya files ${MAXROWS.toLocaleString('en-IN')} random rows-aa cut aagum.`)}</p>
        <div data-k="fileinfo"></div></div>
      <div class="card csvlook" hidden></div>
      <div class="card csvrun" hidden><div class="qhrow"><h3>3 · ${L2(`Run the ${unitName(m)} steps`, `${unitName(m)} steps-a run pannunga`)}</h3><span class="stepinfo">${U.steps.map((s, i) => `${i + 1} ${s}`).join(' → ')}</span></div>
        <div class="csvwarn" data-k="warnline"></div><div class="te"></div>
        <div class="runbar"><button class="btn pri" data-b="run">▶ Run</button><button class="btn ghost" data-b="rebuild" hidden>↺ ${L2('Rebuild the code from my choices', 'En choices-la irundhu code-a thirumba ezhudhu')}</button><span class="grow"></span><span class="stepinfo">${L2('The first run loads pandas and scikit-learn: about 20–40 s.', 'First run pandas, scikit-learn load pannum: 20–40 s aagum.')}</span></div>
        <div class="outlab">Output</div><div class="out" data-b="out">${L2('Press <b>▶ Run</b>.', '<b>▶ Run</b> press pannunga.')}</div></div>
      <div class="card csvlearn" hidden><h3>🔎 ${L2('What to look for', 'Enna paakkanum')}</h3><ol>${U.look.map(x => `<li>${T(x)}</li>`).join('')}</ol></div>`;
    const q = s => main.querySelector(s);
    q('#csvBack').onclick = () => PROJ.open(m.id);
    const inp = q('.csvdrop input');
    inp.onchange = () => { if (inp.files[0]) readFile(inp.files[0]); inp.value = ''; };
    const drop = q('.csvload');
    drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) readFile(f); });
    main.querySelectorAll('[data-s]').forEach(b => b.onclick = async () => {
      const name = b.dataset.s + '.csv';
      try { const r = await fetch('data/' + name + '?v=' + COURSE.ver); if (!r.ok) throw 0; load(await r.text(), name); }
      catch { info(L2('Could not load the sample. Check the internet connection.', 'Sample load aagala. Internet connection-a check pannunga.'), true); }
    });
    const run = q('[data-b="run"]'), out = q('[data-b="out"]');
    S.cm = editor(q('.csvrun .te'), '', `my_data_unit${m.unit}.py`);
    S.cm.on('change', (_, ch) => { if (ch.origin !== 'setValue'){ S.edited = true; q('[data-b="rebuild"]').hidden = false; } });
    q('[data-b="rebuild"]').onclick = () => { if (!S.edited || confirm(isTg() ? 'Unga maatrangal poayidum. Code-a thirumba ezhudhavaa?' : 'Your changes to the code will be lost. Rebuild it?')){ S.edited = false; refresh(true); } };
    run.onclick = () => busy([run], 'Running…', async st => { out.innerHTML = fmtRes(await PY.run(S.cm.getValue(), '', { files: { 'data.csv': S.csv }, onStatus: st, limit: 120000 })); });
  }
  const info = (html, bad) => { const el = document.querySelector('.csvload [data-k="fileinfo"]'); if (el) el.innerHTML = `<p class="${bad ? 'csvbad' : 'stepinfo'}">${html}</p>`; };

  async function readFile(f){
    if (f.size > MAXMB * 1024 * 1024){ info(L2(`This file is ${(f.size / 1048576).toFixed(1)} MB. The limit is ${MAXMB} MB: keep fewer rows or columns.`, `Indha file ${(f.size / 1048576).toFixed(1)} MB. Limit ${MAXMB} MB: rows illa columns kammi pannunga.`), true); return; }
    if (/\.(xlsx?|ods|json|zip)$/i.test(f.name)){ info(L2('This is not a CSV file. In Excel or Google Sheets: File → Save as / Download → CSV, then load that file.', 'Idhu CSV file illa. Excel / Google Sheets-la: File → Save as / Download → CSV, appuram adha load pannunga.'), true); return; }
    info(L2('Reading…', 'Padikkiren…'));
    load(await f.text(), f.name);
  }
  function load(text, name){
    const p = parse(text, S.m.id === 'u2' ? MAXROWS_B : MAXROWS);
    if (!p.head.length || !p.rows.length){ info(L2('No rows found. Is this a CSV file with a header row and data below it?', 'Rows edhuvum illa. Header row-um keezha data-vum ulla CSV file-aa?'), true); return; }
    S.file = name; S.notes = p.notes; S.cols = profile(p.head, p.rows); S.st = defaults(S.m.id, S.cols); S.csv = toCSV(S.cols); S.edited = false;
    info(L2(`✓ <b>${h(name)}</b>: ${p.rows.length.toLocaleString('en-IN')} rows × ${p.head.length} columns (cells separated by "${p.delim === '\t' ? 'tab' : p.delim}").`, `✓ <b>${h(name)}</b>: ${p.rows.length.toLocaleString('en-IN')} rows × ${p.head.length} columns ("${p.delim === '\t' ? 'tab' : p.delim}" vechu pirichirukku).`));
    refresh(true);
    document.querySelector('.csvlook').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* draw step 2 (look + choose), then the checks and (if not edited) the code */
  function refresh(rebuild){
    const { cols, st, m } = S, look = document.querySelector('.csvlook'), runC = document.querySelector('.csvrun');
    look.hidden = false; runC.hidden = false; document.querySelector('.csvlearn').hidden = false;
    const U2 = m.id === 'u2', b = st.basket || {};
    const prev = `<div class="csvprev"><table class="t mini"><tr>${cols.map(c => `<th>${h(c.name)}</th>`).join('')}</tr>${[...Array(Math.min(5, rowsOf(cols))).keys()].map(i => `<tr>${cols.map(c => `<td>${c.cells[i] === '' ? '<i class="gapc">gap</i>' : h(c.cells[i].slice(0, 28))}</td>`).join('')}</tr>`).join('')}</table></div>`;
    const tc = cols.find(c => c.name === st.target);
    const choose = U2
      ? `<div class="csvpick"><label>${L2('How are the items stored?', 'Items epdi store aagirukku?')} <select data-k="fmt"><option value="list"${b.fmt === 'list' ? ' selected' : ''}>${isTg() ? 'Oru cell-la ellam (rice;dal;oil)' : 'All in one cell (rice;dal;oil)'}</option><option value="onehot"${b.fmt === 'onehot' ? ' selected' : ''}>${isTg() ? 'Ovvoru item-kkum oru 1/0 column' : 'One 1/0 column per item'}</option><option value="long"${b.fmt === 'long' ? ' selected' : ''}>${isTg() ? 'Oru row-ku oru (bill, item)' : 'One row per (bill, item)'}</option></select></label>
          ${b.fmt === 'list' ? `<label>${L2('Column', 'Column')} <select data-k="bcol">${cols.filter(c => c.kind !== 'number').map(c => `<option${c.name === b.col ? ' selected' : ''}>${h(c.name)}</option>`).join('')}</select></label><label>${L2('Separator', 'Pirikkum kuri')} <select data-k="sep">${[';', ',', '|', '/'].map(s => `<option${s === b.sep ? ' selected' : ''}>${s}</option>`).join('')}</select></label>` : ''}
          ${b.fmt === 'long' ? `<label>${L2('Bill column', 'Bill column')} <select data-k="bill">${cols.map(c => `<option${c.name === b.bill ? ' selected' : ''}>${h(c.name)}</option>`).join('')}</select></label><label>${L2('Item column', 'Item column')} <select data-k="item">${cols.map(c => `<option${c.name === b.item ? ' selected' : ''}>${h(c.name)}</option>`).join('')}</select></label>` : ''}
          ${b.fmt === 'onehot' ? `<span class="stepinfo">${L2('Tick the item columns in the table below.', 'Keezha table-la item columns-a tick pannunga.')}</span>` : ''}</div>`
      : `<div class="csvpick"><label>🎯 ${L2('Column to predict', 'Predict panna vendiya column')} <select data-k="target">${cols.filter(c => USABLE.has(c.kind)).map(c => `<option${c.name === st.target ? ' selected' : ''}>${h(c.name)}</option>`).join('')}</select></label>
          ${tc && tc.kind === 'number' ? `<label>${L2('Treat it as', 'Idha')} <select data-k="task"><option value="auto"${st.task === 'auto' ? ' selected' : ''}>${isTg() ? 'auto (' + (taskOf(tc, 'auto') === 'class' ? 'classes' : 'number') + ')' : 'auto (' + (taskOf(tc, 'auto') === 'class' ? 'classes' : 'a number') + ')'}</option><option value="reg"${st.task === 'reg' ? ' selected' : ''}>${isTg() ? 'number (regression)' : 'a number (regression)'}</option><option value="class"${st.task === 'class' ? ' selected' : ''}>${isTg() ? 'classes (classification)' : 'classes (classification)'}</option></select></label>` : ''}</div>`;
    const tickable = c => U2 ? b.fmt === 'onehot' && isBinary(c) : c.name !== st.target && (USABLE.has(c.kind) || (m.id === 'u3' && c.kind === 'text' && taskOf(tc, st.task) === 'class'));
    const isOn = c => U2 ? (b.items || []).includes(c.name) : c.kind === 'text' ? st.text === c.name : st.use.has(c.name);
    const dim = c => !U2 && st.text && c.kind !== 'text' && c.name !== st.target;
    const showUse = !U2 || b.fmt === 'onehot';
    const table = `<table class="t mini csvcols"><tr>${showUse ? `<th>${L2('use', 'use')}</th>` : ''}<th>${L2('column', 'column')}</th><th>${L2('kind', 'vagai')}</th><th>${L2('gaps', 'gaps')}</th><th>${L2('different values', 'vera values')}</th><th>${L2('examples', 'udhaaranam')}</th></tr>
      ${cols.map(c => `<tr class="${c.name === st.target && !U2 ? 'tgt' : ''}${dim(c) ? ' dim' : ''}">${showUse ? `<td>${c.name === st.target && !U2 ? '🎯' : tickable(c) ? `<input type="checkbox" data-c="${h(c.name)}"${isOn(c) ? ' checked' : ''}>` : '–'}</td>` : ''}<td><b>${h(c.name)}</b></td><td><span class="kind k-${c.kind}">${L2(KIND[c.kind][0], KIND[c.kind][1])}</span></td><td>${c.miss || ''}</td><td>${c.distinct}</td><td>${c.ex.map(v => h(String(v).slice(0, 18))).join(', ')}</td></tr>`).join('')}</table>`;
    const ck = checks(st, cols, S.notes), icon = { stop: '⛔', warn: '⚠️', info: 'ℹ️' };
    const list = `<ul class="csvchecks">${['stop', 'warn', 'info'].flatMap(l => ck.filter(x => x.lvl === l)).map(x => `<li class="${x.lvl}">${icon[x.lvl]} ${L2(x.en, x.tg)}</li>`).join('')}</ul>`;
    look.innerHTML = `<h3>2 · ${L2('Look at your data, then choose', 'Unga data-va paarunga, appuram choose pannunga')}</h3>${prev}${choose}${table}<div class="outlab">${L2('Data check (before any score)', 'Data check (endha score-kkum munnaadi)')}</div>${list}`;
    look.querySelectorAll('select').forEach(sel => sel.onchange = () => {
      const k = sel.dataset.k, v = sel.value;
      if (k === 'target'){ const old = cols.find(c => c.name === st.target); if (old && USABLE.has(old.kind)) st.use.add(old.name);
        st.target = v; st.task = 'auto'; st.use.delete(v); if (st.text === v) st.text = null;
        const t = cols.find(c => c.name === v); if (m.id === 'u3' && taskOf(t, 'auto') !== 'class') st.text = null; }
      else if (k === 'task'){ st.task = v; if (m.id === 'u3' && taskOf(tc, v) !== 'class') st.text = null; }
      else if (k === 'fmt'){ const g = guessBasket(cols); st.basket = v === g.fmt ? g : Object.assign({ fmt: v, items: v === 'onehot' ? cols.filter(isBinary).map(c => c.name) : [] }, v === 'long' ? { bill: cols[0].name, item: (cols[1] || cols[0]).name } : v === 'list' ? { col: (cols.find(c => c.kind !== 'number') || {}).name || null, sep: ';' } : {}); }
      else if (k === 'bcol') b.col = v; else if (k === 'sep') b.sep = v; else if (k === 'bill') b.bill = v; else if (k === 'item') b.item = v;
      refresh(false);
    });
    look.querySelectorAll('input[data-c]').forEach(box => box.onchange = () => {
      const n = box.dataset.c, c = cols.find(x => x.name === n);
      if (U2){ b.items = box.checked ? [...(b.items || []), n] : (b.items || []).filter(x => x !== n); }
      else if (c.kind === 'text') st.text = box.checked ? n : null;
      else box.checked ? st.use.add(n) : st.use.delete(n);
      refresh(false);
    });
    const stops = ck.filter(x => x.lvl === 'stop'), warns = ck.filter(x => x.lvl === 'warn');
    const run = runC.querySelector('[data-b="run"]');
    run.disabled = !!stops.length;
    runC.querySelector('[data-k="warnline"]').innerHTML = stops.length ? `<p class="csvbad">⛔ ${L2('Fix the ⛔ point in step 2 first.', 'Step 2-la ⛔ point-a modhalla sari pannunga.')}</p>`
      : warns.length ? `<p class="csvbad">⚠️ ${L2(`${warns.length} warning${warns.length > 1 ? 's' : ''} in step 2: read ${warns.length > 1 ? 'them' : 'it'} before you trust a score.`, `Step 2-la ${warns.length} warning: score-a nambradhukku munnaadi padinga.`)}</p>` : '';
    if (!stops.length && (rebuild || !S.edited)){ S.cm.setValue(gen(st, cols, S.file)); S.edited = false; runC.querySelector('[data-b="rebuild"]').hidden = true; }
    else if (S.edited) runC.querySelector('[data-b="rebuild"]').hidden = false;
  }

  return { open, core: { parse, profile, defaults, checks, gen, toCSV, taskOf, guessBasket, UNITS } };
})();
