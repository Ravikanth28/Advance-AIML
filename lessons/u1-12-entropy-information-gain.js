/* Topic 12 · Entropy and information gain (Unit I · Decision trees · CO1) */
(() => {
/* ── data and maths helpers used by the slides, the Maths lab and the animation ── */
/* Play Tennis (Mitchell, Machine Learning, Table 3.2): 14 days, 9 Yes and 5 No.  [yes, no] per value */
const PT = {
  Outlook:  { Sunny: [2, 3], Overcast: [4, 0], Rain: [3, 2] },
  Temp:     { Hot: [2, 2], Mild: [4, 2], Cool: [3, 1] },
  Humidity: { High: [3, 4], Normal: [6, 1] },
  Wind:     { Weak: [6, 2], Strong: [3, 3] },
};
const PLAY = ['No','No','Yes','Yes','Yes','No','Yes','No','Yes','Yes','Yes','Yes','Yes','No'];
const DAYSPLIT = Object.fromEntries(PLAY.map((p, i) => ['D' + (i + 1), p === 'Yes' ? [1, 0] : [0, 1]]));
const ALL = Object.assign({}, PT, { Day: DAYSPLIT });
const sum = a => a.reduce((x, y) => x + y, 0);
const H = c => { const t = sum(c); return t ? c.reduce((e, x) => x ? e - x / t * Math.log2(x / t) : e, 0) : 0; };
const gainOf = groups => { const par = groups.reduce((a, g) => a.map((v, i) => v + g[i]), groups[0].map(() => 0)), n = sum(par); return H(par) - groups.reduce((s, g) => s + sum(g) / n * H(g), 0); };
const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3), f4 = x => (Math.round(x * 10000) / 10000).toFixed(4);
const fr = (a, b) => `\\tfrac{${a}}{${b}}`;
/* entropy working for a list of counts: { sym, num, val } as TeX */
const entTex = c => {
  const t = sum(c), nz = c.filter(x => x > 0);
  if (!t) return { sym: '0', num: '0', val: 0 };
  const sym = c.map(x => x ? `-${fr(x, t)}\\log_2 ${fr(x, t)}` : `-0`).join(' ').replace(/^-0 ?/, '').replace(/ -0/g, '') || '0';
  const terms = nz.map(x => -x / t * Math.log2(x / t));
  const num = nz.length === 1 ? `-1 \\cdot \\log_2 1 = 0` : terms.map(f4).join(' + ');
  return { sym: nz.length === 1 ? `-${fr(t, t)}\\log_2 ${fr(t, t)}` : sym, num, val: H(c) };
};
const TABLE = `<table class="t"><tr><th>Day</th><th>Outlook</th><th>Temp</th><th>Humidity</th><th>Wind</th><th>Play?</th></tr>${[
  ['Sunny','Hot','High','Weak'],['Sunny','Hot','High','Strong'],['Overcast','Hot','High','Weak'],['Rain','Mild','High','Weak'],
  ['Rain','Cool','Normal','Weak'],['Rain','Cool','Normal','Strong'],['Overcast','Cool','Normal','Strong'],['Sunny','Mild','High','Weak'],
  ['Sunny','Cool','Normal','Weak'],['Rain','Mild','Normal','Weak'],['Sunny','Mild','Normal','Strong'],['Overcast','Mild','High','Strong'],
  ['Overcast','Hot','Normal','Weak'],['Rain','Mild','High','Strong']].map((r, i) => `<tr><td>D${i + 1}</td>${r.map(x => `<td>${x}</td>`).join('')}<td><b style="color:${PLAY[i] === 'Yes' ? 'var(--acc)' : 'var(--red)'}">${PLAY[i]}</b></td></tr>`).join('')}</table>`;
const PY_DATA = `data = pd.DataFrame({
    "Outlook": ["Sunny", "Sunny", "Overcast", "Rain", "Rain", "Rain", "Overcast",
                "Sunny", "Sunny", "Rain", "Sunny", "Overcast", "Overcast", "Rain"],
    "Temp": ["Hot", "Hot", "Hot", "Mild", "Cool", "Cool", "Cool",
             "Mild", "Cool", "Mild", "Mild", "Mild", "Hot", "Mild"],
    "Humidity": ["High", "High", "High", "High", "Normal", "Normal", "Normal",
                 "High", "Normal", "Normal", "Normal", "High", "Normal", "High"],
    "Wind": ["Weak", "Strong", "Weak", "Weak", "Weak", "Strong", "Strong",
             "Weak", "Weak", "Weak", "Strong", "Strong", "Weak", "Strong"],
    "Play": ["No", "No", "Yes", "Yes", "Yes", "No", "Yes",
             "No", "Yes", "Yes", "Yes", "Yes", "Yes", "No"],
})`;
const ENTROPY_PY = `import math

def entropy(counts):
    total = sum(counts)
    e = 0
    for c in counts:
        if c > 0:
            p = c / total
            e = e - p * math.log2(p)
    return e`;
/* one row of the split table + the TeX of the weighted sum and the gain */
const splitWork = groups => {
  const entries = Object.entries(groups), par = entries.reduce((a, [, g]) => [a[0] + g[0], a[1] + g[1]], [0, 0]), n = sum(par);
  const rows = entries.map(([v, g]) => ({ v, g, h: H(g), w: sum(g) / n }));
  const after = rows.reduce((s, r) => s + r.w * r.h, 0), before = H(par);
  return { rows, after, before, gain: before - after, n, par,
    texAfter: rows.map(r => `${fr(sum(r.g), n)}(${f4(r.h)})`).join(' + ') + ` = ${f4(after)}`,
    texGain: `${f4(before)} - ${f4(after)} = ${f4(before - after)}` };
};

/* helpers for the word boxes and the linked animations */
const T = s => tex(s, false);
const GC = x => `\\textcolor{#0f766e}{${x}}`, RC = x => `\\textcolor{#c9403a}{${x}}`;
/* ---------- Thanglish (Tamil in English letters) for every explanation ---------- */
const SLIDE_TG = [
  { say: `Decision tree attributes pathi questions kekkum. Nalla question-na Yes days oru pakkam, No days innoru pakkam anuppum. Questions-a compare panna, oru group evlo mix nu sollura oru number venum.`,
    steps: [`Data-la classes-a count pannunga.`, `Oru attribute value paarunga. Overcast days:`, `Innonnu paarunga. Sunny days:`, `"Mix"-ku oru number venum. Adhu dhaan entropy. Adutha slides: surprise → entropy → gain.`] },
  { say: `Surprise = oru result evlo unexpected. Eppovum nadakkuradhu nadandha, adhula pudhu vishayam kittatthatta illa. Rare-aa nadakkuradhu nadandha, adhu periya surprise.`,
    steps: [`Bag-la 7 green, 1 red irukku. Green ball edukrom.`, `Adhe bag-la red ball.`, `Green mattum irukura bag: green sure-aa varum.`, `Fair coin, heads.`, `Rule: p evlo chinnadho, surprise avlo periyadhu.`],
    answer: `Chance adhigam → surprise kammi (0.193 bits). Rare → periya surprise (3 bits). Sure → 0.` },
  { say: `Sure-aa nadakkuradhukku surprise 0 aaganum, rare-ku adhigam aaganum, independent events-ku add aaganum. Indha moonaiyum pannuradhu logarithm mattum dhaan. Base 2 na answer bits-la.`,
    steps: [`Rendu independent coin toss, rendum heads:`, `Rendum serndhu varum surprise:`, `Thani thani surprises-a add panna:`, `Indha rendu number-um eppovum equal-aa irukka log mattum dhaan mudiyum. Minus sign answer-a positive aakkum.`],
    answer: `I(p) = −log₂ p — moonu properties-um irukura ore function idhu dhaan (base choice thavira).` },
  { say: `Entropy = group-la irundhu oru item edukkum bodhu varum average surprise. Group pure-na eppovum surprise illa, so entropy 0. Half-half-na ovvoru pick-um coin toss maadhiri: 1 bit.`,
    steps: [`Bag-la 3 green, 1 red. Chances:`, `Ovvoru colour-um surprise:`, `Ovvoru surprise-ayum adhoda chance-aal multiply pannunga:`, `Add pannunga: idhu dhaan average surprise.`, `Compare: pure bag [4, 0] → 0, half bag [2, 2] → 1.`],
    answer: `H([3 green, 1 red]) = 0.811 bits: pure bag (0)-a vida mix adhigam, half-half (1)-a vida kammi.` },
  { say: `Bags-la paatha adhe idea dhaan, endha number of classes-ukkum ezhudhirukkom. Ovvoru class fraction-ayum adhoda surprise-aal multiply panni add pannunga.`,
    steps: [`8 days group: 6 Yes, 2 No. Fractions:`, `Yes term:`, `No term:`, `Add:`, `c = 2-ku bounds check:`],
    answer: `H([6, 2]) = 0.811 bits.` },
  { say: `Oru curve-oda highest point kandupidikka, slope (derivative) zero aagura idam paakkanum. Entropy curve-oda slope p = ½-la mattum dhaan zero.`,
    steps: [`p = 0.25-la slope:`, `p = 0.75-la slope:`, `p = 0.5-la slope:`, `Top-la value:`, `Symmetry check:`],
    answer: `H(p) p = ½-la maximum, H = 1 bit; p = 0, p = 1-la 0.` },
  { say: `Ovvoru class fraction kandupidichu, log base 2 eduthu, multiply panni, add panni, sign maathunga. Idhu full dataset-oda entropy — ella split-ukkum "before" number.`,
    steps: [`Fractions:`, `Logs (calculator-la: log x ÷ log 2):`, `Multiply panni sign maathunga:`, `Add:`],
    answer: `H(S) = 0.940 bits.` },
  { say: `Information gain = question kettadhaala entropy evlo kammi aachu. Ovvoru group-ayum size-aal weight pannrom, yenna adhu dhaan oru example andha group-la vizhura chance.`,
    steps: [`Before (14 days-um):`, `Outlook-oda group entropies:`, `Weights:`, `After (weighted average):`, `Gain:`],
    answer: `Gain(S, Outlook) = 0.247 bits.` },
  { say: `Endha attribute-ukkum method ore 5 steps dhaan: before entropy, groups-aa split, ovvoru group entropy, weighted average, subtract.`,
    steps: [`Before: 9 Yes, 5 No.`, `Temp-aal split panni ovvoru group-layum Yes / No count pannunga.`, `Hot: 4 days-la 2 Yes, 2 No.`, `Mild: 6-la 4 Yes, 2 No.`, `Cool: 4-la 3 Yes, 1 No.`, `Weights = group size ÷ 14, appuram weighted average:`, `Subtract:`],
    answer: `Gain(Temp) = 0.029, naalu-la idhu dhaan kammi. Outlook (0.247) dhaan adhigam, so Outlook root.` },
  { say: `Outlook dhaan entropy-a romba kammi pannudhu, so adhu root. Overcast branch already pure (eppovum Yes), so adhu leaf.`,
    steps: [`Sunny [2 Yes, 3 No]:`, `Overcast [4, 0] pure:`, `Rain [3, 2] Sunny maadhiriye adhe mix:`, `Weighted average:`, `Gain:`, `Naalu gains-ayum compare panni periyadha edunga:`],
    answer: `Root = Outlook. Overcast → leaf Yes. Sunny, Rain-ku innoru question venum (adutha topic: ID3).` },
  { say: `Ovvoru example-ukkum vera value irukura attribute data-va oru oru example-aa pure groups-aa split pannum. Gain maximum, aana pudhusa edhuvum predict panna mudiyaadhu.`,
    steps: [`Ovvoru day-um oru example group:`, `Oru example group eppovum pure:`, `After:`, `Gain:`, `Gain ratio preview (Topic 16): Day-oda split information periyadhu, so ratio kammi aagum:`],
    answer: `Gain(Day) = 0.940: adhigam, aana useless. Theervu: gain ratio (C4.5).` },
  { say: `Function formula-va appadiye follow pannudhu: ovvoru class-ukkum oru −p log₂ p term, e-la add aagudhu. Empty classes skip, yenna 0·log 0 = 0.`,
    steps: [`total = sum([9, 5])`, `e = 0`, `c = 9, p = 9/14`, `e = e − p·log₂ p`, `c = 5, p = 5/14`, `e = e − p·log₂ p`, `return e`],
    answer: `entropy([9, 5]) 0.9403 return pannudhu — hand working-la vandha adhe answer.` },
  { say: `gain ovvoru group-oda weighted entropy-ayum after-la add pannudhu, appuram parent entropy-la irundhu subtract pannudhu.`,
    steps: [`n = 14, after = 0`, `g = [2, 3]:`, `g = [4, 0]:`, `g = [3, 2]:`, `return`],
    answer: `gain([9, 5], [[2, 3], [4, 0], [3, 2]]) = 0.2467 = Gain(Outlook).` },
  { say: `Log base 2 use pannunga, empty classes skip pannunga, minus sign marakkaadheenga, ovvoru group-ayum size-aal weight pannunga, periya gain-a choose pannunga.`,
    steps: [`Thappa natural log use panna:`, `Fix: ln 2-aal divide pannunga.`, `Outlook-ku plain average (thappu):`, `Weighted average (correct):`],
    answer: `Eppovum log₂, zeros skip, minus vechukko, size-aal weight, periya gain choose.` },
];
const EX_TG = [
  { problem: `9 days Yes, 5 days No. Entropy kandupidinga. Kooda pure group [4, 0], 50/50 group [3, 3], 4 equal classes entropy-um.`,
    steps: [`Yes class.`, `No class.`, `Add.`, `Pure group.`, `50/50 group.`, `4 equal classes.`] },
  { problem: `14 days labels oru line-la type pannirukku. Count panni entropy kandupidinga. Maximum log₂ c-oda compare pannunga.`,
    steps: [`Count.`, `Fractions.`, `Entropy.`, `Maximum.`] },
  { problem: `Play Tennis data-ku Outlook, Temp, Humidity, Wind — naalukkum information gain kandupidichu root-a choose pannunga.`,
    steps: [`Outlook.`, `Humidity.`, `Wind.`, `Temp.`], answer: `Outlook gain dhaan adhigam (0.2467), so adhu root.` },
  { problem: `10 applications: 6 approved, 4 illa. Income: High 4 Yes 1 No, Low 2 Yes 3 No. Job irukka: Yes 5 Yes 1 No, No 1 Yes 3 No. Rendu gain-um kandupidinga.`,
    steps: [`Before.`, `Income groups.`, `Gain(Income).`, `Job groups.`, `Gain(Job).`], answer: `Gain(Income) = 0.1245, Gain(Job) = 0.2564: modhalla "Job irukka?" nu kelunga.` },
];
const WORD_TG = {
  'Surprise (self-information)': { plain: `Oru result evlo unexpected nu solradhu. Eppovum nadakkuradhu = surprise kammi; rare = surprise adhigam.`, ml: `Entropy = average surprise. Unit V-la neural network loss = correct answer-oda surprise.` },
  'Entropy': { plain: `Oru group evlo mix-aa irukku. Ellame same class = 0. Half-half = full mix.`, ml: `Tree ovvoru node-layum entropy paakkum; mix kammi aagura question-a kekkum.` },
  'Information gain': { plain: `Oru question kettadhaala mix evlo kammi aachu: munnaadi entropy − appuram entropy.`, ml: `ID3 gain adhigama irukura attribute-a node-la question-aa kekkum.` },
};
/* ---------- Thanglish, part 2: every other place (phrases, practice, tasks, exam, slide bodies) ---------- */
const PH_TG = {
  /* word meanings */
  'questions arranged as a tree; the leaves give the answer': 'tree maadhiri arrange panna questions; leaves-la answer irukkum',
  'a column we can ask about (Outlook, Temp, Humidity, Wind)': 'naama kekka mudiyura oru column (Outlook, Temp, Humidity, Wind)',
  'what we predict (Play = Yes / No)': 'naama predict panradhu (Play = Yes / No)',
  'all examples in the group have the same class': 'group-la ella examples-um ore class',
  'how mixed the group is; measured by entropy': 'group evlo mix; entropy-aal measure pannrom',
  'one does not change the chance of the other (two coin tosses)': 'onnu innonnoda chance-a maathaadhu (rendu coin toss)',
  'the surprise of one fair coin toss': 'oru fair coin toss-oda surprise',
  'how fast the curve goes up or down at a point; zero at the top of a hill': 'oru point-la curve evlo vegama mela/keezha pogudhu; malai uchiyila zero',
  'the highest point; the second derivative is negative there': 'romba uyarndha point; anga second derivative negative',
  'a way to find a limit of the form ∞/∞ or 0/0 by differentiating top and bottom': '∞/∞ illa 0/0 limit-a mela, keezha rendaiyum differentiate panni kandupidikura vazhi',
  'the average entropy of the groups after splitting on A': 'A-vaal split panna appuram groups-oda average entropy',
  'an average where bigger groups count more: Σ weight × value': 'periya groups-ku adhiga mukkiyathuvam kudukura average: Σ weight × value',
  'a curve shaped like a hill; the entropy curve is concave': 'malai maadhiri curve; entropy curve concave',
  'a tendency to prefer some answers for the wrong reason': 'thappaana reason-ukkaaga sila answers-a prefer panra pazhakkam',
  'gain ÷ split information; used by C4.5 to punish many-valued attributes': 'gain ÷ split information; niraiya values irukura attributes-a C4.5 thandikka use pannum',
  'the entropy of the group sizes themselves': 'group sizes-oda entropy',
  /* formula notes */
  'surprise of an outcome with probability p, in bits': 'p chance irukura outcome-oda surprise, bits-la',
  'the product rule of logarithms': 'logarithm-oda product rule',
  'the result': 'result',
  'average surprise of green and red, each weighted by how often it is picked': 'green, red surprise-oda average; ovvonnum evlo thadava varudho adhaal weight',
  'entropy of the set S': 'set S-oda entropy',
  'the smallest and largest possible values': 'mudinja varaikkum chinna, periya values',
  'slope of the entropy curve': 'entropy curve-oda slope',
  'two classes': 'rendu classes',
  'entropy after the split': 'split-ku appuram entropy',
  'entropy removed by the question': 'question kettadhaala kora-ndha entropy',
  'the same formula for every attribute': 'ella attribute-ukkum ore formula',
  'what the code computes': 'code kandupidikkuradhu',
  'One term for each class.': 'Ovvoru class-ukkum oru term.',
  'Fraction of the group in class i.': 'Group-la class i-oda fraction.',
  'Counts become fractions, then the usual formula.': 'Counts fractions aagum, appuram vazhakkamaana formula.',
  'All c classes equally likely.': 'Ella c classes-um equal chance.',
  'Entropy before minus weighted entropy after.': 'Munnaadi entropy − appuram weighted entropy.',
  'Drop in entropy after splitting on A.': 'A-vaal split panna appuram entropy evlo kora-ndhadhu.',
  /* symbol meanings */
  'chance (probability) of the outcome = favourable ÷ total': 'outcome-oda chance = favourable ÷ total',
  'logarithm base 2: how many times you multiply 2 to get the number': 'log base 2: andha number vara 2-a evlo thadava multiply pannanum',
  'the surprise, in bits': 'surprise, bits-la',
  'chance of green, chance of red': 'green chance, red chance',
  'surprise of that colour': 'andha colour-oda surprise',
  'entropy: the average surprise': 'entropy: average surprise',
  'the set (group) of examples': 'examples-oda set (group)',
  'number of classes': 'classes ennikkai',
  'fraction of S in class i = count ÷ total': 'S-la class i fraction = count ÷ total',
  '"add up over all classes"': '"ella classes-ayum add pannu"',
  'entropy of S in bits': 'S-oda entropy, bits-la',
  'fraction of Yes': 'Yes fraction',
  'slope of H at p': 'p-la H-oda slope',
  'how the slope changes; negative means a hill': 'slope epdi maarudhu; negative na malai',
  'all 14 days': 'ella 14 days',
  'share of Yes days': 'Yes days pangu',
  'share of No days': 'No days pangu',
  'number of examples with value v': 'value v irukura examples ennikkai',
  'number of all examples': 'mottha examples ennikkai',
  'entropy of that group': 'andha group-oda entropy',
  'how mixed all 14 days are (before)': '14 days-um evlo mix (munnaadi)',
  'how mixed the Hot days are': 'Hot days evlo mix',
  'weight of the Hot group = Hot days ÷ all days': 'Hot group weight = Hot days ÷ ella days',
  'how mixed it is after asking Temp': 'Temp kettadhukku appuram evlo mix',
  'how much asking Temp reduced the mix': 'Temp kettadhaala mix evlo kora-ndhadhu',
  'list of class counts': 'class counts list',
  'number of examples = sum(counts)': 'examples ennikkai = sum(counts)',
  'count of the class being handled now': 'ippo handle panra class-oda count',
  'fraction of that class = c / total': 'andha class fraction = c / total',
  'entropy added up so far': 'ippo varaikkum add aana entropy',
  'class counts of all examples': 'ella examples-oda class counts',
  'class counts of each group': 'ovvoru group-oda class counts',
  'number of examples': 'examples ennikkai',
  'the group handled now': 'ippo handle panra group',
  'weighted entropy so far': 'ippo varaikkum weighted entropy',
  'how many examples in each class': 'ovvoru class-layum evlo examples',
  'size of the group': 'group size',
  'fraction of one class': 'oru class-oda fraction',
  'the entropy being added up': 'add aagitirukura entropy',
  'the list of words typed': 'type panna words list',
  'dictionary: label → how many': 'dictionary: label → evlo',
  'number of labels': 'labels ennikkai',
  'the 14 days as a table': '14 days oru table-aa',
  'the attribute we split on': 'split panra attribute',
  'the rows with one value of attr': 'attr-oda oru value irukura rows',
  'all 10 applications': 'ella 10 applications',
  /* formula sheet notes */
  'Surprise of an outcome with probability p. Certain event → 0 bits.': 'p chance outcome-oda surprise. Sure-aa nadakkuradhu → 0 bits.',
  'Average surprise = impurity of the set S with c classes. Use 0·log₂0 = 0.': 'Average surprise = c classes irukura set S-oda impurity. 0·log₂0 = 0.',
  'Largest (1 bit) at p = ½, zero when p = 0 or 1.': 'p = ½-la maximum (1 bit), p = 0 illa 1-la zero.',
  'Maximum when all c classes are equally likely.': 'Ella c classes-um equal chance-na maximum.',
  'Weighted entropy left after splitting on A.': 'A-vaal split panna appuram meedhi irukura weighted entropy.',
  'ID3 chooses the attribute with the largest gain. Always ≥ 0.': 'ID3 periya gain attribute-a choose pannum. Eppovum ≥ 0.',
  /* value cards in the animations */
  'chance of green': 'green chance', 'chance of red': 'red chance', 'surprise of green': 'green surprise', 'surprise of red': 'red surprise',
  'chance of each colour': 'ovvoru colour chance', 'average surprise': 'average surprise',
  'days with Play = Yes (green)': 'Play = Yes days (green)', 'days with Play = No (red)': 'Play = No days (red)',
  'how mixed AFTER the question': 'question-ku APPURAM evlo mix',
  'class counts [Yes, No] passed in': 'kudutha class counts [Yes, No]', 'number of examples |S|': 'examples ennikkai |S|',
  'count of the class handled now': 'ippo handle panra class count', 'fraction of this class = c ÷ total': 'indha class fraction = c ÷ total',
  'class counts of all days': 'ella days class counts', 'weighted entropy so far = H(S|A)': 'ippo varaikkum weighted entropy = H(S|A)',
  'weight of the group': 'group weight', 'entropy before': 'munnaadi entropy', 'information gain': 'information gain',
  'count the green balls': 'green balls-a ennunga', 'count the red balls': 'red balls-a ennunga', 'count the rows of the table': 'table rows-a ennunga',
  'start the sum at 0': 'sum-a 0-la start pannu', 'the argument': 'argument', 'argument': 'argument', 'pure group': 'pure group',
  'first item of counts (Yes)': 'counts-la first item (Yes)', 'second item of counts (No)': 'counts-la second item (No)', 'the Outlook groups': 'Outlook groups',
  'before − after': 'munnaadi − appuram',
};
const PH_RE = [
  [/^days with (\w+) = (\w+)$/, (a, v) => `${a} = ${v} irukura days`],
  [/^days in the (\w+) group$/, v => `${v} group-la days`],
  [/^share of Yes in the (\w+) group$/, v => `${v} group-la Yes pangu`],
  [/^share of No in the (\w+) group$/, v => `${v} group-la No pangu`],
  [/^how mixed the (\w+) days are$/, v => `${v} days evlo mix`],
  [/^share of all days that are (\w+)$/, v => `ella days-la ${v} pangu (weight)`],
  [/^drop in entropy when asking (\w+)$/, a => `${a} kettaa entropy evlo korayudhu`],
];
const tgPhrase = en => { if (typeof en !== 'string') return undefined; const k = en.trim(); if (PH_TG[k]) return PH_TG[k]; for (const [re, f] of PH_RE){ const m = k.match(re); if (m) return f(...m.slice(1)); } return undefined; };

/* Practice A: why each answer is right */
const PRED_TG = [
  `2 × 2 × 2 = 8, so log₂ 8 = 3. math.log2 eppovum float kudukkum, so 3.0 print aagum.`,
  `50/50 group: ovvoru term-um −0.5 × (−1) = 0.5, 0.5 + 0.5 = 1.0. Rendu classes-ku idhu dhaan maximum entropy.`,
  `0 count-a if c > 0 skip pannidum, so log₂ 0 error varaadhu. c = 6-ku p = 1.0, log₂ 1 = 0, so e = 0.0: pure group.`,
  `Weighted average: 4/8 × 0.0 + 4/8 × 1.0 = 0 + 0.5 = 0.5.`,
  `after = 0 + 0.25 = 0.25, so gain = 1.0 − 0.25 = 0.75.`,
];
/* Practice B: calculations */
const NUM_TG = [
  { q: `Oru coin heads vizhura chance ${tex(R`p = \tfrac18`, false)}. "Heads"-ku evlo <b>bits</b> surprise?`, hint: `I(p) = −log₂ p, 8 = 2³.`, steps: [`Self-information.`], answer: `3 bits` },
  { q: `Oru group-la <b>7 Yes</b>, <b>1 No</b>. Adhoda entropy ${tex(R`H(S)`, false)} kandupidinga.`, hint: `p_yes = 7/8 = 0.875, p_no = 1/8. Ovvonnukkum −p log₂ p kandupidichu add pannunga.`, steps: [`Fractions.`, `Terms.`, `Add.`], answer: `0.544 bits`, trap: `Idhu natural log (ln) answer. Log base 2 use pannunga: ln 2-aal divide pannunga.` },
  { q: `8 examples <b>4 classes</b>-la equal-aa pirinjirukku (2, 2, 2, 2). Entropy enna?`, hint: `Ovvoru class-um p = 1/4. Illa maximum formula: log₂ c.`, steps: [`Ovvoru term.`, `Naalu equal terms.`], answer: `2 bits` },
  { q: `Parent set: <b>8 Yes, 8 No</b>. Oru attribute adha <b>[6 Yes, 2 No]</b>, <b>[2 Yes, 6 No]</b>-aa split pannudhu. Information gain kandupidinga.`, hint: `H(parent) = 1. Rendu groups-kkum ore entropy H([6, 2]). Ovvoru group weight-um 8/16.`, steps: [`Munnaadi.`, `Ovvoru group.`, `Appuram.`, `Gain.`], answer: `0.189 bits` },
  { q: `Play Tennis data-la <b>Day</b> column (D1 … D14) ovvoru row-kkum vera value. ${tex(R`\text{Gain}(S, \text{Day})`, false)} enna?`, hint: `Ovvoru day-um oru example group. Oru example group-oda entropy enna? Appo gain = H(S).`, steps: [`Ella group-um pure.`, `Appuram.`, `Gain.`], answer: `0.940 bits: mudinja maximum — information gain-oda bias-a idhu kaattudhu` },
  { q: `<b>3 classes</b> irukura set-ku <b>mudinja periya entropy</b> enna?`, hint: `Classes equal chance-aa irundha maximum: log₂ c.`, steps: [`Equal classes.`, `Entropy.`], answer: `1.585 bits` },
];
/* Try it yourself */
const TRY_TG = [
  { task: `Group-la 3 Yes, 1 No. Fractions kuduthirukku. Entropy-a <code>e</code>-la store panra oru line ezhudhunga, appo program <code>Entropy = 0.811</code> print pannum.`, plan: `Formula-va appadiye code-aa ezhudhunga: rendu terms, rendulayum minus sign. math.log2 use pannunga.`, hint: `e = -p_yes * math.log2(p_yes) - p_no * math.log2(p_no)` },
  { task: `<code>entropy(counts)</code> function-a complete pannunga — <b>endha number of classes</b>-ukkum, 0 counts-ukkum work aaganum. Checks <code>[9, 5]</code>, <code>[4, 0]</code>, <code>[1, 1, 1, 1]</code>-oda call pannum.`, plan: `total kandupidinga → ovvoru count-ukkum loop → 0-a skip pannunga → p = c / total → e-la −p log₂ p add.`, hint: `for c in counts: → if c &gt; 0: → p = c / total → e = e - p * math.log2(p)` },
  { task: `List-la irukura labels-a <code>counts</code> nu oru <b>dictionary</b>-la (label → evlo) count panni print pannunga. Adhula <code>{'yes': 6, 'no': 2}</code> irukkanum.`, plan: `Empty dictionary-la start pannunga; ovvoru label-ukkum get(lab, 0) + 1.`, hint: `for lab in labels: counts[lab] = counts.get(lab, 0) + 1` },
  { task: `<code>gain(parent, groups)</code> ezhudhunga: <code>parent</code> = class counts list, <code>groups</code> = appadi pala lists. Information gain-a return pannunga. Checks Outlook (0.247), Wind (0.048), perfect split (gain = H(parent) = 1)-ku call pannum.`, plan: `n = sum(parent). after = 0. Ovvoru group-ukkum after-la (group size ÷ n) × entropy(group) add. Kadaisiya entropy(parent) − after.`, hint: `n = sum(parent); after = 0; for g in groups: after = after + sum(g) / n * entropy(g); return entropy(parent) - after` },
  { task: `<code>input()</code>-la <b>oru line labels</b> padinga (space vittu endha words-um). Entropy-a 3 decimals-la <code>Entropy = …</code> nu print pannunga. Test input <code>cat dog cat cat</code>; rendaavadhu check <code>a b c</code> (3 equal classes → 1.585).`, plan: `split() panni list → dictionary-la count → ovvoru label-ukkum p, −p log₂ p add → f"{e:.3f}".`, hint: `Dictionary-la count pannunga, appuram ovvoru label-ukkum: p = counts[lab] / len(labels); e = e - p * math.log2(p). f"Entropy = {e:.3f}" nu print.` },
  { story: `Oru mail service-la 20 emails: <b>8 spam</b>, <b>12 normal</b> ("ham"). 7 emails-la <b>"free"</b> word irukku (6 spam, 1 ham); 13-la illa (2 spam, 11 ham). "free" irukka nu check panradhu evlo information kudukkum?`,
    task: `<b>3 lines</b> padikura program ezhudhunga, ovvonnulayum <code>spam ham</code> rendu numbers: ella emails, word <b>irukura</b> emails, word <b>illaadha</b> emails. Information gain-a <code>Gain = …</code> nu 3 decimals-la print pannunga. (Kaila: H = 0.971, after = 0.610, gain = 0.361.)`,
    plan: `Moonu lines-ayum list-aa padinga → entropy function → after = rendu groups weighted → gain = before − after.`, hint: `n = sum(parent); after = sum(with_w) / n * entropy(with_w) + sum(without) / n * entropy(without); print(f"Gain = {entropy(parent) - after:.3f}")` },
  { story: `Oru teacher 8 students-a record pannaanga: <b>2 hours-ku mela padichaangala</b>, <b>nalla thoongunaangala</b>, <b>pass aanaangala</b>? Decision tree root-la endha attribute-a vekkum?`,
    task: `<b>n</b>, appuram n lines <code>studied slept result</code> padikura program ezhudhunga. <code>Gain(Studied) = …</code>, <code>Gain(Slept) = …</code> (3 decimals), periya gain irukura attribute-oda <code>Best: …</code> print pannunga.`,
    plan: `Rows-a list of lists-aa padinga → gain(rows, col) function (col 0 = Studied, 1 = Slept) → rendu gain-um compare panni Best print.`, hint: `gain(rows, col): labels = [r[2] for r in rows]; set(r[col] for r in rows)-la ovvoru value-ukkum: part = [r[2] for r in rows if r[col] == value]; after += len(part) / len(rows) * entropy(part). entropy(labels) - after return pannunga.` },
];
/* Run and trace: what each example does, and its variables */
const EXR_TG = [
  { say: `Counts <b>code-laye ezhudhirukku</b>: 9 Yes, 5 No. <code>entropy</code> function formula-va oru class oru class-aa follow pannudhu. <b>Trace step by step</b> press panni function-kulla <code>p</code>, <code>e</code> maaradha paarunga: 0.4098, 0.5305 varum — hand working-la vandha adhe terms.`,
    vars: [[`ovvoru class-layum evlo examples`, `code-la ezhudhirukku: [9, 5]`], [`mottha examples |S|`, `<code>sum(counts)</code> = 9 + 5 = 14`], [`indha loop round-la handle panra class count`, `loop 9, appuram 5 edukkum`], [`andha class fraction`, `<code>c / total</code>: 9/14 = 0.6429, appuram 5/14 = 0.3571`], [`entropy, oru class oru class-aa add aagudhu`, `0-la start; ovvoru round-um p·log₂p subtract: 0 → 0.4098 → 0.9403`]] },
  { say: `Program <code>input()</code>-la <b>oru line labels padikkum</b>, ovvoru label-ayum <b>dictionary</b>-la count pannum, appuram entropy kandupidikkum. Endha labels-ukkum, endha number of classes-ukkum work aagum. Input box-a maathi (<code>cat dog cat cat</code> try pannunga) thirumba run pannunga.`,
    vars: [[`user type panna words list`, `<code>input().split()</code> line-a space-la cut pannum`], [`dictionary: label → evlo thadava`, `ovvoru label-ukkum <code>counts.get(lab, 0) + 1</code>`], [`labels ennikkai |S|`, `<code>len(labels)</code> = 14`], [`oru label-oda fraction`, `<code>counts[lab] / n</code>`], [`ippo varaikkum add aana entropy`, `0-la start, ovvoru label-ukkum p·log₂p subtract`]] },
  { say: `Full Play Tennis table oru <b>pandas DataFrame</b>. <code>value_counts</code> class fractions kudukkum, <code>groupby</code> days-a attribute-aal split pannum, <b>bar chart</b> gains-a compare pannum. First run-la pandas, matplotlib load aaga konjam seconds aagum.`,
    vars: [[`Play Tennis table (14 rows, 5 columns)`, `code-la ezhudhuna pandas DataFrame`], [`class labels-oda oru column (Play)`, `entropy()-ku anuppurom`], [`col-la oru class fraction`, `<code>value_counts(normalize=True)</code> count panni length-aal divide pannum`], [`split panra attribute`, `naalu column names mela loop`], [`attr-oda oru value irukura rows`, `<code>groupby(attr)</code>`], [`split-ku appuram weighted entropy`, `len(part) / len(df) × entropy add pannum`], [`dictionary: attribute → gain`, `ovvoru attribute-ukkum gain(data, a)`], [`periya gain irukura attribute`, `<code>max(gains, key=gains.get)</code>`]] },
  { say: `Oru bank 10 pazhaya loan applications paathuchu: <b>income</b> (High / Low), <b>job irukka</b> (Yes / No), loan <b>approve</b> aachaa. Program rows-a padichu endha question adhiga information kudukkudhu nu kandupidikkum. Oru row maathi thirumba run pannunga.`,
    vars: [[`applications ennikkai`, `first input line: <code>int(input())</code>`], [`rows list, ovvonnum [income, job, approved]`, `n lines, ovvonnum space-la split`], [`ovvoru row-oda kadaisi column (approved?)`, `<code>[r[-1] for r in rows]</code>`], [`endha column-la split`, `0 = Income, 1 = Has job`], [`oru value irukura rows-oda labels`, `r[col] == value irukura rows`], [`split-ku appuram weighted entropy`, `len(part) / len(rows) × entropy(part) add`], [`rendu gains`, `gain(rows, 0), gain(rows, 1)`]] },
];
/* Derivations shown on the slides */
const DERIVE_TG = {
  2: { title: `Moonu properties-la irundhu I(p)-a derive pannalaam`, steps: [
    `Property 3: ulla product → veliya sum. Product-a sum-aa maathura function <b>logarithm</b>:`,
    `So I(p) log p-oda multiple-aa irukkanum. 0 &lt; p &lt; 1-ku log p &lt; 0, so surprise positive-aa irukka minus sign podrom (property 2):`,
    `Property 1 thaanaa satisfy aagudhu:`,
    `Base 2 (k = 1) choose pannrom, appo oru fair coin toss = sariyaa <b>1 bit</b>:`,
    `Udhaaranam: 1/8 chance-ku 3 bits (3 coin toss-um heads vizhura maadhiri).`] },
  5: { title: `Calculus vechu H(p)-oda maximum kandupidikkalaam`, steps: [
    `log₂ x = ln x / ln 2 nu ezhudhi, ovvoru term-ayum product rule-aal differentiate pannunga. First term:`,
    `Second term (chain rule, ulla 1 − p, adhoda derivative −1):`,
    `Rendaiyum add pannunga. 1/ln 2 parts cancel aagidum:`,
    `Derivative-a zero-ku equal pannunga:`,
    `Second derivative negative, so idhu <b>maximum</b>:`,
    `Maximum value:`,
    `Rendu end-layum 0·log 0 venum. L'Hôpital rule-aal p log p → 0, so pure group entropy 0:`] },
  7: { title: `Yen weights? Gain yen negative aagaadhu?`, steps: [
    `Random-aa oru example edunga. Adhu group v-la vizhura chance |S_v| / |S|. So A kettadhukku appuram <b>expected</b> entropy = weighted average:`,
    `Plain (weight illaadha) average-na 1 example group-um 10 example group-um same mukkiyathuvam: thappu.`,
    `Entropy class fractions-oda <b>concave</b> function. Concave H-ku Jensen inequality: mixture-oda entropy ≥ entropies-oda average. Parent S = adhoda groups-oda mixture:`,
    `So gain eppovum negative aagaadhu: question kekkuradhaala average-aa uncertainty adhigam aagaadhu.`,
    `Ella group-um pure-na (ella H(S_v) = 0) gain maximum. Appo gain = full H(S):`] },
};
/* Slide bodies in Thanglish (only slides without an animation inside) */
const SLIDE_TB = {
  0: `<p class="big">Oru club 14 days-oda weather-um, tennis vilaiyaadunaangala nu record pannirukku. Pudhu day-ku <b>Play?</b> predict panra oru <b>decision tree</b> venum.</p>
    <div style="max-height:230px;overflow:auto">${TABLE}</div>
    <p style="margin:12px 0 4px"><b>Indha topic-la use panra words</b> (ovvonnaiyum use panradhukku munnaadi animation-oda thirumba explain pannuvom):</p>
    <div class="glossary">
      <div><b>Decision tree</b>Questions-oda flow chart. Ovvoru answer-um innoru question-ku illa final answer-ku (leaf) kootitu pogum.</div>
      <div><b>Attribute (feature)</b>Naama kekka mudiyura column: Outlook, Temp, Humidity, Wind.</div>
      <div><b>Class (label)</b>Predict panna vendiya answer: Play = Yes illa No.</div>
      <div><b>Root</b>Tree-oda top-la irukura first question.</div>
      <div><b>Pure group</b>Ella days-um ore class-aa irukura group (ellame Yes, illa ellame No).</div>
      <div><b>Impurity</b>Group evlo mix. Adha measure panra number dhaan entropy.</div>
    </div>
    <div class="remember"><b>Namma goal:</b> days-a romba <b>pure</b> groups-aa pirikkura attribute-a kandupidikkanum. Adhukku moonu ideas indha order-la venum: <b>surprise → entropy → information gain</b>.</div>`,
  2: `<p>Namakku moonu properties irukura ${T(R`I(p)`)} function venum:</p>
    <ol class="pts">
      <li><b>Sure-aa</b> nadakkuradhu surprise illa: ${T(R`I(1) = 0`)}.</li>
      <li><b>Rare</b>-aa nadakkuradhu periya surprise: ${T(R`p`)} chinnadha aaga aaga ${T(R`I`)} periyadhaagum.</li>
      <li>Rendu <b>independent</b> events-ku surprises <b>add</b> aaganum: ${T(R`I(p\,q) = I(p) + I(q)`)}.</li>
    </ol>`,
  4: `<p>Set S-la c classes, fractions ${T(R`p_1, p_2, \ldots, p_c`)} (ellam serthaa 1). Entropy = random-aa edukkura oru example-oda class-ku varum <b>expected</b> (average) surprise:</p>
    <div class="fbox">${tex(R`H(S) = \sum_{i=1}^{c} p_i\, I(p_i) = -\sum_{i=1}^{c} p_i \log_2 p_i`)}</div>
    <table class="t"><tr><th>Group</th><th>Mix</th><th>Entropy</th></tr>
      <tr><td>4 Yes, 0 No</td><td>pure</td><td><b>0</b> (surprise-e illa)</td></tr>
      <tr><td>6 Yes, 2 No</td><td>perumbaalum Yes</td><td>0.811</td></tr>
      <tr><td>3 Yes, 3 No</td><td>50 / 50</td><td><b>1</b> (coin toss maadhiri)</td></tr>
      <tr><td>2, 2, 2, 2 (4 classes)</td><td>ellam equal</td><td><b>2</b> = log₂ 4</td></tr></table>
    <div class="remember"><b>Nyaabagam vechukko:</b> entropy <b>bits</b>-la. c classes-ku: ${T(R`0 \le H(S) \le \log_2 c`)}. Kammi = innum pure = tree-ku nalladhu.</div>`,
  5: `<p>Rendu classes-ku ${T(R`p = p_{yes}`)} nu ezhudhunga, so ${T(R`p_{no} = 1-p`)}:</p>
    <div class="fbox">${tex(R`H(p) = -p\log_2 p - (1-p)\log_2(1-p)`)}</div>
    <p>Calculus vechu idhoda maximum kandupidikkalaam. (Curve nagaradha <b>Maths lab</b>-la paarunga.)</p>`,
  6: `<p class="big">9 days Yes, 5 days No, so ${T(R`p_{yes} = \tfrac{9}{14}`)}, ${T(R`p_{no} = \tfrac{5}{14}`)}.</p>
    <table class="t"><tr><th>Class</th><th>Count</th><th>p</th><th>log₂ p</th><th>−p · log₂ p</th></tr>
      <tr><td>Yes</td><td>9</td><td>0.6429</td><td>−0.6374</td><td>0.4098</td></tr>
      <tr><td>No</td><td>5</td><td>0.3571</td><td>−1.4854</td><td>0.5305</td></tr>
      <tr><td colspan="4"><b>Entropy H(S)</b></td><td><b>0.9403 ≈ 0.940</b></td></tr></table>
    <div class="fbox">${tex(R`H(S) = -\tfrac{9}{14}\log_2\tfrac{9}{14} - \tfrac{5}{14}\log_2\tfrac{5}{14} = 0.4098 + 0.5305 = 0.9403 \text{ bits}`)}</div>
    <div class="remember"><b>Exam tip:</b> naduvula steps-la 4 decimal places vechukkonga, final answer-a mattum round pannunga. Calculator-la: log₂ x = log x ÷ log 2 (= ln x ÷ ln 2).</div>`,
  9: `<table class="t"><tr><th>Outlook</th><th>Days</th><th>Yes / No</th><th>Entropy</th><th>Weight × entropy</th></tr>
      <tr><td>Sunny</td><td>5</td><td>2 / 3</td><td>0.9710</td><td>5/14 × 0.9710 = 0.3468</td></tr>
      <tr><td>Overcast</td><td>4</td><td>4 / 0</td><td>0</td><td>4/14 × 0 = 0</td></tr>
      <tr><td>Rain</td><td>5</td><td>3 / 2</td><td>0.9710</td><td>5/14 × 0.9710 = 0.3468</td></tr>
      <tr><td colspan="4"><b>Split-ku appuram, H(S | Outlook)</b></td><td><b>0.6935</b></td></tr></table>
    <div class="fbox">${tex(R`\text{Gain}(S, \text{Outlook}) = 0.9403 - 0.6935 = 0.2467 \approx 0.247`)}</div>
    <table class="t"><tr><th>Attribute</th><th>Outlook</th><th>Humidity</th><th>Wind</th><th>Temp</th></tr>
      <tr><td>Gain</td><td><b>0.247</b> ✓</td><td>0.152</td><td>0.048</td><td>0.029</td></tr></table>
    <p class="stepinfo">Textbook entropies-a 3 places-ku munnaadiye round panradhaala 0.246 nu podum. 4 places vechaa 0.2467 → 0.247. Working kaattuna exam-la rendum accept aagum.</p>`,
  10: `<p><b>Day</b> column-ayum (D1 … D14) attribute-aa use pannrom nu vechukonga. Ovvoru day-um size 1 group, so ovvoru group-um <b>pure</b>:</p>
    <div class="fbox">${tex(R`H(S \mid \text{Day}) = \sum_{d=1}^{14} \tfrac{1}{14}\cdot 0 = 0 \quad\Rightarrow\quad \text{Gain}(S, \text{Day}) = 0.940 - 0 = 0.940`)}</div>
    <ul class="pts">
      <li>Day-ku <b>mudinja periya</b> gain, aana useless: pudhu day (D15) endha branch-layum match aagaadhu.</li>
      <li>Information gain niraiya distinct values irukura attributes (IDs, dates, names) pakkam <b>biased</b>.</li>
      <li><b>C4.5</b> idha <b>gain ratio</b> (Topic 16) vechu fix pannum: gain-a attribute-oda "split information"-aal divide pannum.</li>
    </ul>
    <div class="remember"><b>Exam point:</b> "Information gain-oda oru limitation sollu" → niraiya values attributes pakkam bias; theervu: gain ratio (C4.5).</div>`,
  13: `<table class="t"><tr><th>Neenga ezhudhuradhu</th><th>Enna aagum</th><th>Fix</th></tr>
    <tr><td><code>math.log(p)</code> illa calculator-la ln</td><td>Natural log: entropy "nats"-la, 0.940-ku badhila 0.652.</td><td><code>math.log2(p)</code>, illa ln p ÷ ln 2</td></tr>
    <tr><td><code>math.log2(0)</code></td><td>Pure group-ku <b>ValueError: math domain error</b>.</td><td>Count 0 classes-a skip: <code>if c &gt; 0:</code></td></tr>
    <tr><td>Minus illaama <code>p * math.log2(p)</code></td><td>Negative entropy varum.</td><td><code>e = e - p * math.log2(p)</code></td></tr>
    <tr><td>Group entropies-oda plain average</td><td>Chinna groups-um periya groups maadhiri count aagum: thappu gain.</td><td>Size-aal weight: <code>len(group) / n</code></td></tr>
    <tr><td>Ovvoru naduvula step-ayum 2 places-ku round</td><td>Gain maarum (0.247-ku badhila 0.25).</td><td>4 places vechu kadaisiya round.</td></tr>
    <tr><td><b>Kammi</b> gain attribute-a choose panradhu</td><td>Root-la mosamaana question.</td><td>Periya gain = appuram kammi entropy.</td></tr></table>`,
};
/* Slides with an animation: only their instruction line is translated */
const SLIDE_LINE_TG = {
  8: [`<b>Left:</b> the formula, filled in one line at a time`, `Oru attribute choose panni <b>Play</b> illa <b>Next step</b> press pannunga. <b>Working:</b> formula oru line oru line-aa fill aagum (light aana line = ippo step; <span style="color:var(--acc)">green numbers</span> = Yes counts, <span style="color:var(--red)">red numbers</span> = No counts). <b>Mela:</b> days. <b>Values:</b> ovvoru value-um enna, epdi vandhuchu.`],
  11: [`<b>Left:</b> the code, the lit line runs now.`, `<b>Code:</b> light aana line ippo run aagudhu. <b>Maths:</b> andha line maths-la enna. <b>Values:</b> ovvoru variable-um enna, epdi value vandhuchu. <b>Play</b> illa <b>Next step</b> press pannunga.`],
  12: [`The gain function uses the entropy function from the last slide.`, `Gain function munnaadi slide-la paatha entropy function-a use pannudhu. <code>after</code> oru group oru group-aa valarradha paarunga: adhu dhaan weighted average H(S | A).`],
};
/* Exam prep: question meaning + how to answer, in Thanglish (the model answer stays in English) */
const EXAM_TG = {
  partA: [
    { q: `Entropy-a define pannunga. Decision tree-la adhu enna measure pannudhu?`, a: `Entropy = set-oda <b>impurity</b> (evlo mix). Formula ${T(R`H(S) = -\sum p_i \log_2 p_i`)} ezhudhi, pure-na 0, ellam equal-na maximum log₂ c nu sollunga.` },
    { q: `Information gain-a define pannunga.`, a: `Gain = question (attribute A) kettadhaala entropy evlo kora-ndhadhu. Formula ezhudhi, "ID3 highest gain attribute-a choose pannum" nu mudinga.` },
    { q: `9 positive, 5 negative examples irukura set-oda entropy kandupidinga.`, a: `p = 9/14, 5/14. Rendu −p log₂ p terms: 0.4098 + 0.5305 = 0.940 bits.` },
    { q: `Rendu class problem-ku entropy minimum, maximum enna? Eppo varum?`, a: `Minimum 0 — ellame ore class (pure). Maximum 1 bit — rendu classes-um equal (p = ½).` },
    { q: `Information gain-oda oru limitation-um adhoda theervum sollunga.`, a: `Niraiya values irukura attribute (ID, Date) pakkam bias — ovvoru group-um pure aagi gain maximum, aana predict panna mudiyaadhu. Theervu: C4.5 gain ratio.` },
    { q: `Self-information (surprise) enna? 1/4 chance event-oda surprise kandupidinga.`, a: `I(p) = −log₂ p = outcome nadakkum bodhu kidaikura surprise. I(1/4) = log₂ 4 = 2 bits.` },
    { q: `Entropy-la yen log base 2? Unit enna?`, a: `Base 2-na unit <b>bits</b>: oru fair coin toss = sariyaa 1 bit. Natural log-na nats (1 nat = 1.443 bits).` },
    { q: `Pure node-oda entropy enna? Yen 0·log₂0 = 0 nu eduthukrom?`, a: `Pure node = 0 (p = 1, log 1 = 0). p → 0 bodhu p log p → 0 (L'Hôpital), so 0·log 0 = 0.` },
    { q: `4 classes set-ku maximum entropy enna? Eppo varum?`, a: `log₂ 4 = 2 bits; naalu classes-um equal (ovvonnum p = ¼) aa irundha.` },
    { q: `3 positive, 1 negative node-oda entropy kandupidinga.`, a: `−¾ log₂ ¾ − ¼ log₂ ¼ = 0.311 + 0.5 = 0.811 bits.` },
    { q: `Conditional entropy H(S | A) enna?`, a: `A-oda value therinja appuram meedhi irukura expected entropy = subsets entropies-oda weighted average.` },
    { q: `Information gain-la yen subset entropies-a |S_v| / |S|-aal weight pannrom?`, a: `|S_v| / |S| = oru example andha subset-la vizhura chance. Weight illaama 1 example subset-um 100 example subset-um same-aa count aagum — thappu.` },
    { q: `Information gain negative aagumaa? Justify pannunga.`, a: `Aagaadhu. Entropy concave, so Jensen inequality: H(S) ≥ H(S | A), adhanaala Gain ≥ 0.` },
    { q: `Eppo oru attribute-oda information gain = H(S) aagum?`, a: `Ella subset-um pure-aa irundha: H(S | A) = 0, so Gain = H(S) — mudinja periya gain.` },
    { q: `[4+, 2−] node [2+, 1−], [2+, 1−]-aa split aagudhu. Gain kandupidichu artham sollunga.`, a: `Rendu children-um parent maadhiriye same ratio, so H(S | A) = 0.918 = H(S), gain = <b>0</b>: indha attribute class pathi edhuvum sollala.` },
    { q: `Oru set-oda entropy 0.6518 nats. Bits-aa maathunga.`, a: `nats ÷ ln 2 = 0.6518 ÷ 0.6931 = 0.940 bits.` },
    { q: `Impurity enna? Decision trees-la use panra rendu impurity measures sollunga.`, a: `Impurity = node-la labels evlo mix (pure-na 0). Measures: <b>entropy</b> (ID3, C4.5), <b>Gini index</b> (CART).` },
    { q: `ID3 ovvoru node-layum attribute-a epdi choose pannum?`, a: `Path-la use pannaadha ella attribute-ukkum gain kandupidichu, <b>highest gain</b>-a choose pannum; ovvoru value-ukkum oru branch, ovvoru subset-layum repeat.` },
    { q: `H(S) = 0.940, H(S | Outlook) = 0.694 kuduthaa Gain(S, Outlook) kandupidinga.`, a: `Gain = 0.940 − 0.694 = 0.246 bits (4 places vechaa 0.247).` },
    { q: `Entropy, information gain — vidhyaasam sollunga.`, a: `<b>Entropy</b> = oru node-oda impurity. <b>Gain</b> = oru split-aal entropy evlo kora-ndhadhu. ID3 entropy vechu gain kandupidichu, gain vechu attribute choose pannum.` },
  ],
  partB: [
    { q: `Play Tennis data-ku ella attribute gain-um kandupidichu, ID3 root node-a kandupidichu, first level tree varaiyunga.`, a: `Plan: (1) H(S) = 0.940 → (2) ovvoru attribute-ukkum groups, ovvoru group entropy, weighted average, gain (Outlook 0.247, Humidity 0.152, Wind 0.048, Temp 0.029) → (3) periya gain = Outlook root → (4) tree: Overcast leaf Yes, Sunny/Rain-ku innum question. Ovvoru step-ukkum marks irukku, so working full-aa kaattunga.` },
    { q: `Entropy-a expected self-information-aa define pannunga. Rendu class-ku equal chance-la maximum nu prove panni maximum value kandupidinga. Appuram information gain-um attribute selection-um explain pannunga.`, a: `Plan: H = Σ p I(p) nu define → H(p) ezhudhi H′(p) = log₂((1−p)/p) = 0 → p = ½ → H″ &lt; 0 so maximum → H(½) = 1 bit → appuram Gain formula, ID3 highest gain choose pannum.` },
    { q: `Self-information-oda moonu properties solli I(p) = −log₂ p derive pannunga. 1, 7/8, 1/2, 1/8 outcomes-ku surprise kandupidichu, 7 green 1 red bag entropy kandupidinga.`, a: `Plan: moonu properties (sure → 0, rare → adhigam, independent → add) → log-dhaan product-a sum aakkum → minus sign, base 2 → values 0, 0.193, 1, 3 bits → H = 0.875 × 0.193 + 0.125 × 3 = 0.544 bits.` },
    { q: `Bank 10 loans: Income, Has job. Root node-a gain vechu kandupidinga. Appuram "Has job = Yes" branch-la best attribute kandupidinga.`, a: `Plan: H([6,4]) = 0.971 → Gain(Income) = 0.1245, Gain(Job) = 0.2564 → root = Has job → Job = Yes branch [5,1]: Income split High [3,0], Low [2,1] → adhoda gain kandupidichu (0.1909) level 2 decide pannunga.` },
    { q: `Spam filter 20 emails: "free", "meeting" words. Ovvonnoda gain kandupidichu, endha word first test nu sollunga. Rendum 7 emails-la irundhum yen gains vera nu explain pannunga.`, a: `Plan: H([8,12]) = 0.971 → "free": [6,1] / [2,11] → gain 0.361 → "meeting": [1,6] / [7,6] → gain 0.117 → "free" better. Reason: count same, aana "free" groups romba pure (6 spam-la 1 dhaan ham).` },
    { q: `Day attribute vechu information gain yen many-valued attributes pakkam biased nu explain pannunga. Gain(Day), split information, gain ratio (Day, Outlook) kandupidinga. C4.5 edha prefer pannum?`, a: `Plan: Day groups ellam size 1 pure → Gain(Day) = 0.940 → SplitInfo(Day) = log₂ 14 = 3.807 → ratio 0.247 → SplitInfo(Outlook) = 1.577 → ratio 0.156 → ratio Day-a 0.940-la irundhu 0.247-ku korachidudhu (bias kora-yudhu). C4.5 average gain-ku mela irukura attributes-a mattum paakkum, practice-la ID maadhiri columns-a remove pannuvaanga; gain ratio dhaan standard theervu nu ezhudhunga.` },
    { q: `Fruit dataset 10 examples (5 Apple, 3 Orange, 2 Banana): entropy, maximum, Size split gain kandupidinga; 0 ≤ H ≤ log₂ c prove pannunga.`, a: `Plan: H = 1.485, max log₂ 3 = 1.585 → Big [1,3,0] H = 0.811, Small [4,0,2] H = 0.918 → after 0.875 → gain 0.610 → proof: ovvoru term ≥ 0 so H ≥ 0; Jensen / concavity-aal H ≤ log₂ c, equal classes-la equality.` },
    { q: `8 students: Studied, Slept, Result. ID3 vechu 2 levels varaikkum tree kattunga.`, a: `Plan: H([5,3]) = 0.954 → Gain(Studied) = 0.549, Gain(Slept) = 0.049 → root Studied → Studied = yes [4,0] leaf pass → Studied = no [1,3]: Slept split gain 0.311 → tree varaiyunga.` },
    { q: `H(S | A) define pannunga. Gain eppovum negative illa nu prove panni, eppo zero, eppo maximum nu sollunga. (i) [8+, 8−] → [6+,2−], [2+,6−]; (ii) [4+,2−] → [2+,1−], [2+,1−] udhaaranam.`, a: `Plan: definition → concave + Jensen → Gain ≥ 0 → zero: children parent-oda same ratio; maximum: ella children pure → (i) gain 0.189 (ii) gain 0.` },
    { q: `Class counts list-oda entropy-um split-oda gain-um kandupidikura Python program ezhudhunga. Ovvoru step explain panni Wind attribute-ku trace pannunga.`, a: `Plan: entropy(counts) code (0 skip, minus sign) → gain(parent, groups) code (weighted after) → Wind trace: H([6,2]) = 0.811, H([3,3]) = 1 → after = 8/14 × 0.811 + 6/14 × 1 = 0.892 → gain = 0.940 − 0.892 = 0.048.` },
  ],
};
const L2s = (a, b) => typeof L2 === 'function' ? L2(a, b) : a;
const wordBox = (w, plain, maths, ml) => { const g = WORD_TG[w] || {}; return `<div class="word"><div class="wh">${L2s('New word', 'Pudhu word')}</div><div class="ww">${w}</div><table><tr><td>🙂 ${L2s('Easy meaning', 'Easy-aa')}</td><td>${L2s(plain, g.plain)}</td></tr><tr><td>∑ ${L2s('In maths', 'Maths-la')}</td><td>${maths}</td></tr><tr><td>🤖 ${L2s('In ML', 'ML-la')}</td><td>${L2s(ml, g.ml)}</td></tr></table></div>`; };
const yn = (y, n) => '<div class="balls">' + Array.from({ length: y }, () => '<span class="ball y">Y</span>').join('') + Array.from({ length: n }, () => '<span class="ball n">N</span>').join('') + '</div>';
const gr = (g, r, pick) => '<div class="balls">' + Array.from({ length: g }, (_, i) => `<span class="ball g${pick === 'g' && i === 0 ? ' pick' : ''}">G</span>`).join('') + Array.from({ length: r }, (_, i) => `<span class="ball r${pick === 'r' && i === 0 ? ' pick' : ''}">R</span>`).join('') + '</div>';
const bag = (title, g, r, on, pick) => `<div class="bag${on ? ' on' : ''}"><div class="bt">${title}</div>${gr(g, r, pick)}</div>`;
/* entropy of [yes, no] written out with coloured counts, e.g. H(Sunny) = -2/5 log 2/5 - 3/5 log 3/5 = 0.971 */
const hTex = (name, c) => {
  const t = sum(c), parts = [];
  if (c[0]) parts.push(`-\\tfrac{${GC(c[0])}}{${t}}\\log_2\\tfrac{${c[0]}}{${t}}`);
  if (c[1]) parts.push(`-\\tfrac{${RC(c[1])}}{${t}}\\log_2\\tfrac{${c[1]}}{${t}}`);
  return `H(${name}) = ${parts.join(' ')} = ${f3(H(c))}${!c[0] || !c[1] ? '\\ \\text{(pure)}' : ''}`;
};
const lvT = x => typeof x === 'string' && !x.includes('class="en"') ? L2s(x, tgPhrase(x)) : x;
const lv = (k, name, v, calc, hot) => ({ k, name: lvT(name), v, calc: lvT(calc), hot });

/* ---------- Idea 1: real life first (a story slide before the theory) ---------- */
const STORY_EN = `
    <p class="big">A fever camp has <b>20 patients</b>. <b>8</b> have dengue (<b style="color:var(--acc)">Y</b>) and <b>12</b> do not (<b style="color:var(--red)">N</b>). The doctor can ask <b>one question first</b>. Which question helps more?</p>
    <div class="story2">
      <div class="sq bad"><b>Question A: "Do you have a headache?"</b>
        <div class="grp2"><div>Yes (10 people)${yn(5, 5)}still mixed</div><div>No (10 people)${yn(3, 7)}still mixed</div></div>
        <p class="stepinfo">The groups are almost as mixed as before. The doctor learnt very little. <b>Information gain = 0.03</b></p></div>
      <div class="sq good"><b>Question B: "Is the platelet count low?"</b>
        <div class="grp2"><div>Yes (8 people)${yn(7, 1)}almost all dengue</div><div>No (12 people)${yn(1, 11)}almost all healthy</div></div>
        <p class="stepinfo">Each group is almost <b>pure</b>. One question nearly solved the problem. <b>Information gain = 0.51</b></p></div>
    </div>
    <div class="remember"><b>This is exactly what a decision tree does:</b> at every step it asks the question that makes the groups <b>purest</b>. In this topic you learn to measure "how mixed" (entropy) and "how much a question helps" (information gain), by hand and in Python.</div>
    <p style="margin:12px 0 4px"><b>The same idea in real ML systems:</b></p>
    <div class="uses"><div>📧 <b>Spam filter</b>: does the email contain "free"?</div><div>🏦 <b>Bank loan</b>: does the person have a job?</div><div>🩺 <b>Medical diagnosis</b>: which test result first?</div><div>🎾 <b>Our data</b>: is the weather Sunny, Overcast or Rain?</div></div>`;
const STORY_TG = `
    <p class="big">Oru fever camp-la <b>20 patients</b>. <b>8</b> perukku dengue (<b style="color:var(--acc)">Y</b>), <b>12</b> perukku illa (<b style="color:var(--red)">N</b>). Doctor <b>modhalla oru question</b> mattum kekkalaam. Endha question adhigam help pannum?</p>
    <div class="story2">
      <div class="sq bad"><b>Question A: "Thalai vali irukka?"</b>
        <div class="grp2"><div>Aamaa (10 per)${yn(5, 5)}innum mix</div><div>Illa (10 per)${yn(3, 7)}innum mix</div></div>
        <p class="stepinfo">Groups munnaadi maadhiriye mix-aa irukku. Doctor-ku romba kammi dhaan therinjudhu. <b>Information gain = 0.03</b></p></div>
      <div class="sq good"><b>Question B: "Platelet count kammi-aa?"</b>
        <div class="grp2"><div>Aamaa (8 per)${yn(7, 1)}kittatthatta ellarum dengue</div><div>Illa (12 per)${yn(1, 11)}kittatthatta ellarum healthy</div></div>
        <p class="stepinfo">Ovvoru group-um kittatthatta <b>pure</b>. Oru question-laye problem kittatthatta solve aagiduchu. <b>Information gain = 0.51</b></p></div>
    </div>
    <div class="remember"><b>Decision tree pannuradhum idhe dhaan:</b> ovvoru step-layum groups-a romba <b>pure</b> aakkura question-a kekkum. Indha topic-la "evlo mix" (entropy), "question evlo help pannudhu" (information gain) — rendaiyum kaila-yum Python-layum measure panna kathukkuveenga.</div>
    <p style="margin:12px 0 4px"><b>Real ML systems-la idhe idea:</b></p>
    <div class="uses"><div>📧 <b>Spam filter</b>: email-la "free" irukka?</div><div>🏦 <b>Bank loan</b>: avangalukku job irukka?</div><div>🩺 <b>Medical diagnosis</b>: modhalla endha test result?</div><div>🎾 <b>Namma data</b>: weather Sunny-aa, Overcast-aa, Rain-aa?</div></div>`;
const STORY_SLIDE = { k: 'Real life first', t: 'Why do we need this? The doctor\'s first question', b: STORY_EN, tb: STORY_TG,
  help: { say: 'A good first question splits the people into groups that are each mostly one answer. Information gain is the number that tells us which question does that best.',
    steps: [['Before any question: 8 dengue, 12 not.', R`H([8,12]) = 0.971`], ['Question A splits into [5, 5] and [3, 7].', R`H = 1.000 \text{ and } 0.881`], ['Weighted average after A, and the gain:', R`\tfrac{10}{20}(1) + \tfrac{10}{20}(0.881) = 0.941,\quad \text{Gain} = 0.971 - 0.941 = 0.030`], ['Question B splits into [7, 1] and [1, 11].', R`H = 0.544 \text{ and } 0.414`], ['Weighted average after B, and the gain:', R`\tfrac{8}{20}(0.544) + \tfrac{12}{20}(0.414) = 0.466,\quad \text{Gain} = 0.971 - 0.466 = 0.505`]],
    answer: 'Question B (platelets) has gain 0.51, much more than 0.03, so it is the better first question.',
    tg: { say: 'Nalla first question, makkala ovvoru group-um perumbaalum ore answer-aa irukura maadhiri pirikkum. Endha question adha nalla pannudhu nu sollura number dhaan information gain.',
      steps: ['Endha question-um kekkuradhukku munnaadi: 8 dengue, 12 illa.', 'Question A [5, 5], [3, 7]-aa pirikkudhu.', 'A-ku appuram weighted average, gain:', 'Question B [7, 1], [1, 11]-aa pirikkudhu.', 'B-ku appuram weighted average, gain:'],
      answer: 'Question B (platelets) gain 0.51, 0.03-a vida romba adhigam, so adhu dhaan nalla first question.' } },
  check: { q: 'Which first question would a decision tree choose here?', opts: [['Question A (headache), gain 0.03', 'Question A (thalai vali), gain 0.03'], ['Question B (platelets), gain 0.51', 'Question B (platelets), gain 0.51'], ['Both are equally good', 'Rendum same']], ans: 1,
    why: 'The tree always picks the question with the largest information gain: the purest groups.', hint: 'Look at the groups after each question. Which ones are almost all Y or all N?',
    tg: { q: 'Inga decision tree endha first question-a choose pannum?', why: 'Tree eppovum periya information gain question-a dhaan choose pannum: romba pure groups.', hint: 'Ovvoru question-ku appuram groups-a paarunga. Edhu kittatthatta ellame Y illa ellame N?' } } };

/* ---------- Idea 2: maths ↔ code bridge ---------- */
const BRIDGE_ROWS = [
  ['#2e44b8', R`p_i = \dfrac{\text{count}_i}{|S|}`, 'p = c / total', 'fraction of one class', 'oru class-oda fraction'],
  ['#6d4bc2', R`\sum_{i=1}^{c}`, 'for c in counts:', '"for every class": the Σ becomes a loop', '"ovvoru class-ukkum": Σ loop aagudhu'],
  ['#c9403a', R`0 \cdot \log_2 0 = 0`, 'if c > 0:', 'skip empty classes (log₂ 0 is an error)', 'empty classes skip (log₂ 0 error)'],
  ['#0f766e', R`-\,p_i \log_2 p_i`, 'e = e - p * math.log2(p)', 'one term of entropy, added to the total; note the minus', 'entropy-oda oru term, total-la add; minus-a gavaninga'],
  ['#0f766e', R`H(S)`, 'return e', 'the finished sum is the entropy', 'mudinja sum dhaan entropy'],
  ['#d97706', R`\dfrac{|S_v|}{|S|}`, 'sum(g) / n', 'weight of a group = its size ÷ all', 'group weight = adhoda size ÷ mottham'],
  ['#d97706', R`\sum_v \tfrac{|S_v|}{|S|} H(S_v)`, 'after = after + sum(g) / n * entropy(g)', 'weighted entropy after the split, one group at a time', 'split-ku appuram weighted entropy, oru group oru group-aa'],
  ['#2e44b8', R`H(S) - H(S\mid A)`, 'return entropy(parent) - after', 'information gain = before − after', 'information gain = munnaadi − appuram'],
  ['#6d4bc2', R`\arg\max_A \text{Gain}(S, A)`, 'best = max(gains, key=gains.get)', 'pick the attribute with the largest gain', 'periya gain attribute-a edu'],
];
const BRIDGE = `<div class="bridgewrap"><table class="bridge"><tr><th>Maths</th><th>Python</th><th>${L2s('What it means', 'Artham')}</th></tr>${BRIDGE_ROWS.map(([c, m, py, en, tg]) => `<tr style="--c:${c}"><td>${tex(`\\textcolor{${c}}{${m}}`, false)}</td><td><code>${py.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></td><td>${L2s(en, tg)}</td></tr>`).join('')}</table></div>`;
const BRIDGE_SLIDE = { k: 'Maths ↔ code', t: 'Every part of the formula is one line of Python', b: `
    <p>${L2s('Before we trace the code, match each piece of the formula with the line that computes it. The colour of the maths is the colour of the code.', 'Code-a trace panradhukku munnaadi, formula-voda ovvoru piece-ayum adha kandupidikura line-oda match pannunga. Maths colour = code colour.')}</p>
    ${BRIDGE}
    <div class="remember">${L2s('<b>How to write any ML formula in code:</b> a fraction becomes a division, Σ becomes a <code>for</code> loop that adds to a variable, "skip 0" becomes an <code>if</code>, and "choose the largest" becomes <code>max</code>.', '<b>Endha ML formula-vaiyum code-aa ezhudha:</b> fraction → division, Σ → oru variable-la add panra <code>for</code> loop, "0 skip" → <code>if</code>, "periyadha choose" → <code>max</code>.')}</div>`,
  check: { q: 'In the code, which line is the Σ (add up over all classes)?', opts: ['<code>p = c / total</code>', '<code>for c in counts:</code>', '<code>return e</code>'], ans: 1,
    why: 'A Σ is a loop that visits every class and adds its term to a running total.', hint: 'Σ means "do this for every class and add". Which line repeats for every class?',
    tg: { q: 'Code-la endha line Σ (ella classes-ayum add pannu)?', why: 'Σ = ovvoru class-ayum visit panni adhoda term-a total-la add panra loop.', hint: 'Σ = "ovvoru class-ukkum idha pannu, add pannu". Endha line ovvoru class-ukkum repeat aagudhu?' } } };

/* ---------- Idea 3: a quick check under the theory slides (by slide title) ---------- */
const CHECKS = {
  'Surprise: how unexpected is an outcome?': { q: 'Which outcome gives MORE surprise?', opts: ['p = 0.9', 'p = 0.1', ['Both the same', 'Rendum same']], ans: 1,
    why: 'I(0.1) = 3.32 bits but I(0.9) = 0.15 bits: rarer means more surprise.', hint: 'Surprise grows when the chance gets smaller.',
    tg: { q: 'Endha outcome ADHIGA surprise kudukkum?', why: 'I(0.1) = 3.32 bits, I(0.9) = 0.15 bits: rare-na adhiga surprise.', hint: 'Chance kora-ya kora-ya surprise adhigam aagum.' } },
  'Why is surprise a logarithm?': { q: 'I(½) = 1 bit. What is I(¼)?', opts: ['0.5 bits', '2 bits', '4 bits'], ans: 1,
    why: '¼ = ½ × ½, so the surprises add: 1 + 1 = 2 bits.', hint: '¼ is two independent ½ events. Surprises of independent events add.',
    tg: { q: 'I(½) = 1 bit. I(¼) enna?', why: '¼ = ½ × ½, so surprises add aagum: 1 + 1 = 2 bits.', hint: '¼ = rendu independent ½ events. Independent events surprises add aagum.' } },
  'Entropy: how mixed is a group?': { q: 'Which bag has entropy 0?', opts: [['4 green, 0 red', '4 green, 0 red'], ['2 green, 2 red', '2 green, 2 red'], ['3 green, 1 red', '3 green, 1 red']], ans: 0,
    why: 'A pure bag is never surprising, so its entropy is 0.', hint: 'Entropy 0 means you always know what you will pick.',
    tg: { q: 'Endha bag-oda entropy 0?', why: 'Pure bag-la surprise-e illa, so entropy 0.', hint: 'Entropy 0 na enna edupom nu eppovum theriyum.' } },
  'Entropy = average surprise': { q: 'What is the largest possible entropy with 4 classes?', opts: ['1 bit', '2 bits', '4 bits'], ans: 1,
    why: 'The maximum is log₂ c = log₂ 4 = 2 bits, when all 4 classes are equal.', hint: 'Use 0 ≤ H ≤ log₂ c.',
    tg: { q: '4 classes-ku mudinja periya entropy enna?', why: 'Maximum log₂ c = log₂ 4 = 2 bits, naalu classes-um equal-aa irundha.', hint: '0 ≤ H ≤ log₂ c use pannunga.' } },
  'Why is 50/50 the most mixed?': { q: 'At the top of the entropy curve, the slope H′(p) is…', opts: [['positive', 'positive'], ['zero', 'zero'], ['negative', 'negative']], ans: 1,
    why: 'At a maximum the curve is flat: H′(½) = log₂ 1 = 0.', hint: 'At the top of a hill you are neither going up nor down.',
    tg: { q: 'Entropy curve-oda top-la slope H′(p)…', why: 'Maximum-la curve flat: H′(½) = log₂ 1 = 0.', hint: 'Malai uchiyila mela-yum pogala, keezha-yum pogala.' } },
  'Entropy of all 14 days': { q: 'If the 14 days were 7 Yes and 7 No, the entropy would be…', opts: ['0.5', '0.940', '1'], ans: 2,
    why: '7/7 is half and half, the most mixed: exactly 1 bit.', hint: 'Half and half is a coin toss.',
    tg: { q: '14 days 7 Yes, 7 No-aa irundha entropy…', why: '7/7 half-half, full mix: sariyaa 1 bit.', hint: 'Half-half = coin toss.' } },
  'Information gain = drop in entropy': { q: 'Entropy before = 0.9, weighted entropy after = 0.6. The gain is…', opts: ['0.3', '0.6', '1.5'], ans: 0,
    why: 'Gain = before − after = 0.9 − 0.6 = 0.3.', hint: 'Gain is a subtraction: before minus after.',
    tg: { q: 'Munnaadi entropy = 0.9, appuram weighted entropy = 0.6. Gain…', why: 'Gain = munnaadi − appuram = 0.9 − 0.6 = 0.3.', hint: 'Gain oru subtraction: munnaadi − appuram.' } },
  'Gain of Outlook, and the winner': { q: 'Which attribute does ID3 put at the root?', opts: [['The one with the lowest gain', 'Kammi gain irukuradhu'], ['The one with the highest gain', 'Adhiga gain irukuradhu'], ['The one with the most values', 'Adhiga values irukuradhu']], ans: 1,
    why: 'Highest gain = purest groups after the question. Here Outlook (0.247).', hint: 'Gain measures how much the question helps.',
    tg: { q: 'ID3 root-la endha attribute-a vekkum?', why: 'Adhiga gain = question-ku appuram romba pure groups. Inga Outlook (0.247).', hint: 'Gain = question evlo help pannudhu.' } },
  'Information gain likes attributes with many values': { q: 'Why is Day a bad root, even with the largest gain?', opts: [['Its gain is too small', 'Adhoda gain romba kammi'], ['It cannot predict a new day (D15)', 'Pudhu day (D15)-a predict panna mudiyaadhu'], ['It has only two values', 'Rendu values dhaan irukku']], ans: 1,
    why: 'Day memorises the 14 training days; a new day matches no branch. This is overfitting.', hint: 'Think about a day that is not in the table.',
    tg: { q: 'Day-ku periya gain irundhaalum yen mosamaana root?', why: 'Day 14 training days-a mugappaadam pannudhu; pudhu day endha branch-layum match aagaadhu. Idhu overfitting.', hint: 'Table-la illaadha oru day-a yosinga.' } },
};

/* ---------- Idea 4: fill in the working, box by box ---------- */
const FILL = [
  { lv: 'b', t: 'Entropy of [7 Yes, 3 No]', q: 'A node has <b>7 Yes</b> and <b>3 No</b>. Find its entropy, one step at a time (4 decimal places).',
    steps: [{ l: 'Fraction of Yes:', pre: R`p_{yes} = \tfrac{7}{10} =`, ans: 0.7, hint: 'Yes count ÷ total = 7 ÷ 10.' },
      { l: 'Fraction of No:', pre: R`p_{no} = \tfrac{3}{10} =`, ans: 0.3, hint: 'No count ÷ total = 3 ÷ 10.' },
      { l: 'Term for Yes:', pre: R`-0.7\log_2 0.7 =`, ans: 0.3602, hint: 'log₂ 0.7 = −0.5146. Multiply by −0.7.' },
      { l: 'Term for No:', pre: R`-0.3\log_2 0.3 =`, ans: 0.5211, hint: 'log₂ 0.3 = −1.7370. Multiply by −0.3.' },
      { l: 'Add the two terms:', pre: R`H = 0.3602 + 0.5211 =`, ans: 0.8813, hint: 'Just add the two terms.' }],
    answer: 'H([7, 3]) = 0.881 bits.',
    tg: { t: '[7 Yes, 3 No]-oda entropy', q: 'Oru node-la <b>7 Yes</b>, <b>3 No</b>. Adhoda entropy-a step by step kandupidinga (4 decimal places).',
      steps: ['Yes fraction:', 'No fraction:', 'Yes term:', 'No term:', 'Rendu terms-ayum add pannunga:'],
      hints: ['Yes count ÷ total = 7 ÷ 10.', 'No count ÷ total = 3 ÷ 10.', 'log₂ 0.7 = −0.5146. −0.7-aal multiply pannunga.', 'log₂ 0.3 = −1.7370. −0.3-aal multiply pannunga.', 'Rendu terms-ayum add pannunga, avlo dhaan.'], answer: 'H([7, 3]) = 0.881 bits.' } },
  { lv: 'a', t: 'Gain of a split', q: 'Parent <b>[6 Yes, 4 No]</b>. Attribute A splits it into <b>[4 Yes, 0 No]</b> and <b>[2 Yes, 4 No]</b>. Find the gain.',
    steps: [{ l: 'Entropy before the split:', pre: R`H([6,4]) =`, ans: 0.971, hint: '−0.6 log₂ 0.6 − 0.4 log₂ 0.4 = 0.4422 + 0.5288.' },
      { l: 'Entropy of the first group:', pre: R`H([4,0]) =`, ans: 0, hint: 'All Yes: a pure group.' },
      { l: 'Entropy of the second group:', pre: R`H([2,4]) =`, ans: 0.9183, hint: 'p = 2/6 and 4/6: 0.5283 + 0.3900.' },
      { l: 'Weighted entropy after the split:', pre: R`\tfrac{4}{10}(0) + \tfrac{6}{10}(0.9183) =`, ans: 0.551, hint: 'Weights are group size ÷ 10: 0.4 and 0.6.' },
      { l: 'Information gain:', pre: R`0.9710 - 0.5510 =`, ans: 0.42, hint: 'Gain = before − after.' }],
    answer: 'Gain = 0.420 bits.',
    tg: { t: 'Oru split-oda gain', q: 'Parent <b>[6 Yes, 4 No]</b>. Attribute A adha <b>[4 Yes, 0 No]</b>, <b>[2 Yes, 4 No]</b>-aa split pannudhu. Gain kandupidinga.',
      steps: ['Split-ku munnaadi entropy:', 'First group entropy:', 'Second group entropy:', 'Split-ku appuram weighted entropy:', 'Information gain:'],
      hints: ['−0.6 log₂ 0.6 − 0.4 log₂ 0.4 = 0.4422 + 0.5288.', 'Ellame Yes: pure group.', 'p = 2/6, 4/6: 0.5283 + 0.3900.', 'Weights = group size ÷ 10: 0.4, 0.6.', 'Gain = munnaadi − appuram.'], answer: 'Gain = 0.420 bits.' } },
  { lv: 'a', t: 'Gain of Wind (Play Tennis)', q: 'All 14 days: [9 Yes, 5 No], H = 0.9403. Wind: <b>Weak [6, 2]</b>, <b>Strong [3, 3]</b>. Find Gain(Wind).',
    steps: [{ l: 'Entropy of Weak:', pre: R`H([6,2]) =`, ans: 0.8113, hint: 'p = 0.75 and 0.25: 0.3113 + 0.5.' },
      { l: 'Entropy of Strong:', pre: R`H([3,3]) =`, ans: 1, hint: 'Half and half.' },
      { l: 'Weight of Weak:', pre: R`\tfrac{8}{14} =`, ans: 0.5714, hint: '8 Weak days out of 14.' },
      { l: 'Weighted entropy after:', pre: R`0.5714(0.8113) + 0.4286(1) =`, ans: 0.8922, hint: 'Multiply each weight by its entropy and add.' },
      { l: 'Gain:', pre: R`0.9403 - 0.8922 =`, ans: 0.0481, hint: 'Before − after.' }],
    answer: 'Gain(Wind) = 0.048 bits: a weak question.',
    tg: { t: 'Wind-oda gain (Play Tennis)', q: 'Ella 14 days: [9 Yes, 5 No], H = 0.9403. Wind: <b>Weak [6, 2]</b>, <b>Strong [3, 3]</b>. Gain(Wind) kandupidinga.',
      steps: ['Weak entropy:', 'Strong entropy:', 'Weak weight:', 'Appuram weighted entropy:', 'Gain:'],
      hints: ['p = 0.75, 0.25: 0.3113 + 0.5.', 'Half-half.', '14-la 8 Weak days.', 'Ovvoru weight-ayum adhoda entropy-aal multiply panni add.', 'Munnaadi − appuram.'], answer: 'Gain(Wind) = 0.048 bits: weak question.' } },
];

/* ---------- Idea 5: mini project, build the whole tree ---------- */
const ID3_HEAD = `import math

names = ["Outlook", "Temp", "Humidity", "Wind"]
rows = [
    ["Sunny", "Hot", "High", "Weak", "No"],
    ["Sunny", "Hot", "High", "Strong", "No"],
    ["Overcast", "Hot", "High", "Weak", "Yes"],
    ["Rain", "Mild", "High", "Weak", "Yes"],
    ["Rain", "Cool", "Normal", "Weak", "Yes"],
    ["Rain", "Cool", "Normal", "Strong", "No"],
    ["Overcast", "Cool", "Normal", "Strong", "Yes"],
    ["Sunny", "Mild", "High", "Weak", "No"],
    ["Sunny", "Cool", "Normal", "Weak", "Yes"],
    ["Rain", "Mild", "Normal", "Weak", "Yes"],
    ["Sunny", "Mild", "Normal", "Strong", "Yes"],
    ["Overcast", "Mild", "High", "Strong", "Yes"],
    ["Overcast", "Hot", "Normal", "Weak", "Yes"],
    ["Rain", "Mild", "High", "Strong", "No"],
]

def entropy(labels):
    e = 0
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        e = e - p * math.log2(p)
    return e

def gain(rows, col):
    labels = [r[-1] for r in rows]
    after = 0
    for value in set(r[col] for r in rows):
        part = [r[-1] for r in rows if r[col] == value]
        after = after + len(part) / len(rows) * entropy(part)
    return entropy(labels) - after
`;
const ID3_TAIL = `
def show(tree, indent=""):
    if isinstance(tree, str):
        print(indent + "-> " + tree)
        return
    for attr, branches in tree.items():
        for value, sub in branches.items():
            print(indent + attr + " = " + value)
            show(sub, indent + "    ")

tree = id3(rows, [0, 1, 2, 3])
show(tree)`;
const PROJECT = { label: 'Project', title: 'Build the whole decision tree (ID3)',
  story: 'This is how a real decision-tree library works inside. <code>entropy</code> and <code>gain</code> are already written (you wrote them in the earlier tasks). Now put them together: a function that <b>calls itself</b> on each branch until every branch ends in a pure leaf.',
  task: 'Complete <code>id3(rows, cols)</code> so it returns the tree as a dictionary, like <code>{"Outlook": {"Overcast": "Yes", "Sunny": {...}, "Rain": {...}}}</code>. Follow the 4 comments. The program then prints the tree with <code>show</code>.',
  starter: `${ID3_HEAD}
def id3(rows, cols):
    labels = [r[-1] for r in rows]
    # 1. If every label is the same (a pure group), return that label: a leaf.

    # 2. If no columns are left, return the most common label.

    # 3. best = the column in cols with the LARGEST gain.

    # 4. tree = {names[best]: {}}. For each value of that column, take the rows
    #    with that value and call id3 on them with the other columns.

    return "?"
${ID3_TAIL}`,
  sol: `${ID3_HEAD}
def id3(rows, cols):
    labels = [r[-1] for r in rows]
    # 1. a pure group is a leaf
    if len(set(labels)) == 1:
        return labels[0]
    # 2. no columns left: the most common label
    if not cols:
        return max(set(labels), key=labels.count)
    # 3. the best column has the largest gain
    best = max(cols, key=lambda c: gain(rows, c))
    # 4. one branch for each value, built by calling id3 again
    tree = {names[best]: {}}
    rest = [c for c in cols if c != best]
    for value in sorted(set(r[best] for r in rows)):
        subset = [r for r in rows if r[best] == value]
        tree[names[best]][value] = id3(subset, rest)
    return tree
${ID3_TAIL}`,
  input: '',
  tests: [['the root is Outlook', "isinstance(tree, dict) and list(tree) == ['Outlook']"],
    ['Overcast is a pure leaf: Yes', "isinstance(tree, dict) and tree.get('Outlook', {}).get('Overcast') == 'Yes'"],
    ['Sunny asks Humidity next (High → No, Normal → Yes)', "isinstance(tree, dict) and tree.get('Outlook', {}).get('Sunny') == {'Humidity': {'High': 'No', 'Normal': 'Yes'}}"],
    ['Rain asks Wind next (Weak → Yes, Strong → No)', "isinstance(tree, dict) and tree.get('Outlook', {}).get('Rain') == {'Wind': {'Strong': 'No', 'Weak': 'Yes'}}"],
    ['a pure set of rows gives a leaf', "id3([r for r in rows if r[0] == 'Overcast'], [1, 2, 3]) == 'Yes'"],
    ['prints the tree', /Outlook = Sunny/]],
  hint: 'if len(set(labels)) == 1: return labels[0] · if not cols: return max(set(labels), key=labels.count) · best = max(cols, key=lambda c: gain(rows, c)) · then a loop over sorted(set(r[best] for r in rows)) that fills tree[names[best]][value] = id3(subset, rest).' };
const PROJECT_TG = { story: 'Real decision-tree library ulla epdi work aagudhu nu idhu dhaan. <code>entropy</code>, <code>gain</code> already ezhudhirukku (munnaadi tasks-la neenga ezhudhuneenga). Ippo rendaiyum serthu: ovvoru branch-layum <b>thannaiye call pannikkura</b> function, ovvoru branch-um pure leaf-la mudiyura varaikkum.',
  task: '<code>id3(rows, cols)</code>-a complete pannunga, adhu tree-a dictionary-aa return pannanum, <code>{"Outlook": {"Overcast": "Yes", "Sunny": {...}, "Rain": {...}}}</code> maadhiri. 4 comments-a follow pannunga. Appuram program <code>show</code>-aal tree-a print pannum.',
  plan: '(1) labels ellam same-aa? → adha return (leaf). (2) columns illa-na → adhigama vara label. (3) max gain column = best. (4) best-oda ovvoru value-ukkum rows filter panni id3-a thirumba call (recursion).',
  hint: 'if len(set(labels)) == 1: return labels[0] · if not cols: return max(set(labels), key=labels.count) · best = max(cols, key=lambda c: gain(rows, c)) · appuram sorted(set(r[best] for r in rows)) mela loop, tree[names[best]][value] = id3(subset, rest).' };

/* 🐞 Bug hunt: always the LAST task (saved progress is kept by position); pushed right after PROJECT at the end of the file */
const BUG_HUNT = { label: 'Bug hunt', title: 'Entropy and gain come out too small',
  story: 'Before you use an entropy and gain function in the tree project, you test it on the Play Tennis numbers worked by hand in this topic. The 14 days [9 Yes, 5 No] must have H(S) = 0.940 bits, and the gain of Outlook (Sunny [2, 3], Overcast [4, 0], Rain [3, 2]) must be 0.247. Run the code: it prints 0.652 and 0.171. Even a 50/50 group such as [7, 7], which must have exactly 1 bit, gives 0.693.',
  task: 'Make <code>entropy(counts)</code> correct, in bits, so that <code>gain(parent, groups)</code> is correct too. Change only the line that is wrong.',
  starter: `from math import log

def entropy(counts):
    n, e = sum(counts), 0
    for c in counts:
        if c > 0:
            e = e - c / n * log(c / n)
    return e

def gain(parent, groups):
    after = sum(sum(g) / sum(parent) * entropy(g) for g in groups)
    return entropy(parent) - after

print("H(S) =", round(entropy([9, 5]), 3))
print("Gain =", round(gain([9, 5], [[2, 3], [4, 0], [3, 2]]), 3))`,
  sol: `from math import log

def entropy(counts):
    n, e = sum(counts), 0
    for c in counts:
        if c > 0:
            e = e - c / n * log(c / n, 2)     # base 2: bits
    return e

def gain(parent, groups):
    after = sum(sum(g) / sum(parent) * entropy(g) for g in groups)
    return entropy(parent) - after

print("H(S) =", round(entropy([9, 5]), 3))
print("Gain =", round(gain([9, 5], [[2, 3], [4, 0], [3, 2]]), 3))`,
  input: '',
  tests: [['the 14 days: entropy([9, 5]) = 0.9403', 'isinstance(entropy([9, 5]), float) and abs(entropy([9, 5]) - 0.940286) < 1e-5'],
    ['a 50/50 group has exactly 1 bit: entropy([7, 7]) = 1', 'isinstance(entropy([7, 7]), float) and abs(entropy([7, 7]) - 1) < 1e-9'],
    ['other numbers: entropy([1, 1, 1, 1]) = 2, perfect split of [4, 4] → gain 1', 'isinstance(entropy([1, 1, 1, 1]), float) and abs(entropy([1, 1, 1, 1]) - 2) < 1e-9 and abs(gain([4, 4], [[4, 0], [0, 4]]) - 1) < 1e-9'],
    ['Gain(Outlook) = 0.2467 and Gain(Wind) = 0.0481', 'isinstance(gain([9, 5], [[2, 3], [4, 0], [3, 2]]), float) and abs(gain([9, 5], [[2, 3], [4, 0], [3, 2]]) - 0.246750) < 1e-5 and abs(gain([9, 5], [[6, 2], [3, 3]]) - 0.048127) < 1e-5']],
  hint: '<code>log</code> from math is the natural log ln (base e). Entropy is measured in bits, so it needs base 2: <code>log(c / n, 2)</code> (or <code>math.log2</code>). Check: a 50/50 group must give 1.',
  why: '<code>log(x)</code> from the math module is the <b>natural log</b> (base e), so every entropy came out in <b>nats</b>, not bits: a 50/50 group gave ln 2 = 0.693 instead of 1, and H(S) gave 0.652 instead of 0.940. Every entropy and every gain shrank by the same factor 0.693, so the tree would still choose Outlook at the root; that is why this slip is easy to miss. But the numbers no longer match the theory (the maximum is no longer log₂ c), and a rule such as "stop when the gain is below 0.1 bit" now means something else. <b>Rule:</b> decision-tree entropy uses log base 2, <code>log(p, 2)</code> or <code>math.log2(p)</code>. Test every formula on a case whose answer you know, such as 50/50 = 1 bit.',
  tg: { story: 'Tree project-la entropy, gain function-a use panradhukku munnaadi, indha topic-la kaila work panna Play Tennis numbers-la adha test pannureenga. 14 days [9 Yes, 5 No]-ku H(S) = 0.940 bits varanum, Outlook (Sunny [2, 3], Overcast [4, 0], Rain [3, 2])-oda gain 0.247 varanum. Code-a run pannunga: 0.652, 0.171 print aagudhu. Sariyaa 1 bit irukka vendiya [7, 7] maadhiri 50/50 group kooda 0.693 kudukkudhu.',
    task: '<code>entropy(counts)</code>-a bits-la sariyaakkunga, appo <code>gain(parent, groups)</code>-um sari aagum. Thappaana line-a mattum maathunga.',
    plan: 'Run pannunga → 0.940-ku badhila 0.652 nu paarunga → entropy([7, 7]) print panni 1 varudhaa nu paarunga → endha log use aagudhu, adhoda base enna nu paarunga.',
    hint: 'math-la irundhu vara <code>log</code> natural log ln (base e). Entropy bits-la, so base 2 venum: <code>log(c / n, 2)</code> (illa <code>math.log2</code>). Check: 50/50 group 1 kudukkanum.',
    why: 'math module-oda <code>log(x)</code> <b>natural log</b> (base e), so ella entropy-um bits-la illa, <b>nats</b>-la vandhuchu: 50/50 group 1-ku badhila ln 2 = 0.693, H(S) 0.940-ku badhila 0.652. Ella entropy-um ella gain-um ore factor 0.693-aal kuranjudhu, so tree innum root-la Outlook-a dhaan choose pannum; adhanaala dhaan indha slip kannula padaadhu. Aana numbers theory-oda match aagala (maximum ippo log₂ c illa), "gain 0.1 bit-ku keezha-na nirutthu" maadhiri rule-um vera artham aagidum. <b>Rule:</b> decision-tree entropy log base 2 use pannum, <code>log(p, 2)</code> illa <code>math.log2(p)</code>. Ovvoru formula-vaiyum answer theriyura oru case-la test pannunga, 50/50 = 1 bit maadhiri.' } };

/* ---------- Idea 6: mistakes this topic's tasks often have ---------- */
const ALERTS = [
  { code: /math\.log\s*\(/, en: 'You used <code>math.log</code>: that is the <b>natural log</b> (ln), so the answer comes out in nats (0.652 instead of 0.940). Use <code>math.log2(p)</code>.', tg: '<code>math.log</code> use pannirukeenga: adhu <b>natural log</b> (ln), so answer nats-la varum (0.940-ku badhila 0.652). <code>math.log2(p)</code> use pannunga.' },
  { code: /\+=\s*p\s*\*\s*math\.log2|=\s*e\s*\+\s*p\s*\*\s*math\.log2/, en: 'You <b>add</b> p·log₂p. log₂p is negative, so the entropy comes out negative. Write <code>e = e - p * math.log2(p)</code>.', tg: 'p·log₂p-a <b>add</b> pannirukeenga. log₂p negative, so entropy negative-aa varum. <code>e = e - p * math.log2(p)</code> nu ezhudhunga.' },
  { code: /\/\s*len\s*\(\s*groups\s*\)/, en: 'You divide by the <b>number of groups</b>: that is a plain average. Weight each group by its size: <code>sum(g) / n</code>.', tg: '<b>Groups ennikkai</b>-aal divide pannirukeenga: adhu plain average. Ovvoru group-ayum size-aal weight pannunga: <code>sum(g) / n</code>.' },
  { code: /\bmin\s*\(/, en: 'You choose with <code>min</code>: that picks the <b>worst</b> question. The best question has the <b>largest</b> gain: use <code>max</code>.', tg: '<code>min</code> vechu choose pannirukeenga: adhu <b>mosamaana</b> question-a edukkum. Nalla question-ku <b>periya</b> gain: <code>max</code> use pannunga.' },
  { code: /\w\s*\/\/\s*\w/, en: '<code>//</code> is <b>integer division</b>: 9 // 14 = 0. Use <code>/</code> to get a fraction.', tg: '<code>//</code> = <b>integer division</b>: 9 // 14 = 0. Fraction venum-na <code>/</code> use pannunga.' },
  { code: /return\s+"\?"/, en: 'The function still returns <code>"?"</code>: fill in the steps marked by the comments.', tg: 'Function innum <code>"?"</code> dhaan return pannudhu: comments-la sonna steps-a fill pannunga.' },
  { code: /def id3/, no: /id3\s*\(\s*subset|id3\s*\(\s*\[/, en: 'Inside <code>id3</code> you must call <code>id3</code> again on each branch (recursion); otherwise the tree stops after one level.', tg: '<code>id3</code>-kulla ovvoru branch-ukkum <code>id3</code>-a thirumba call pannanum (recursion); illaatti tree oru level-oda nikkum.' },
];

LESSONS.push({
 num: 12, co: 'CO1', k: 'K3', title: 'Entropy and information gain', sub: 'How a decision tree measures impurity, and chooses the question to ask first',

 formulas: [
  ['Self-information (surprise)', R`I(p) = -\log_2 p \quad \text{bits}`, 'Surprise of an outcome with probability p. Certain event → 0 bits.'],
  ['Entropy', R`H(S) = -\sum_{i=1}^{c} p_i \log_2 p_i`, 'Average surprise = impurity of the set S with c classes. Use 0·log₂0 = 0.'],
  ['Two classes', R`H(p) = -p\log_2 p - (1-p)\log_2(1-p)`, 'Largest (1 bit) at p = ½, zero when p = 0 or 1.'],
  ['Bounds', R`0 \le H(S) \le \log_2 c`, 'Maximum when all c classes are equally likely.'],
  ['Conditional entropy', R`H(S \mid A) = \sum_{v \in \text{Values}(A)} \frac{|S_v|}{|S|} H(S_v)`, 'Weighted entropy left after splitting on A.'],
  ['Information gain', R`\text{Gain}(S, A) = H(S) - H(S \mid A)`, 'ID3 chooses the attribute with the largest gain. Always ≥ 0.'],
 ],

 slides: [
  { k: 'The problem', t: 'Which question should the tree ask first?', b: `
    <p class="big">A club recorded the weather on 14 days and whether they played tennis. We want a <b>decision tree</b> that predicts <b>Play?</b> for a new day.</p>
    <div style="max-height:230px;overflow:auto">${TABLE}</div>
    <p style="margin:12px 0 4px"><b>Words we use in this topic</b> (each one is explained again, with an animation, before we use it):</p>
    <div class="glossary">
      <div><b>Decision tree</b>A flow chart of questions. Each answer leads to another question or to a final answer (a leaf).</div>
      <div><b>Attribute (feature)</b>A column we can ask about: Outlook, Temp, Humidity, Wind.</div>
      <div><b>Class (label)</b>The answer we want to predict: Play = Yes or No.</div>
      <div><b>Root</b>The first question at the top of the tree.</div>
      <div><b>Pure group</b>A group where every day has the same class (all Yes, or all No).</div>
      <div><b>Impurity</b>How mixed a group is. Entropy is the number that measures it.</div>
    </div>
    <div class="remember"><b>Our goal:</b> find the attribute whose answers split the days into the <b>purest</b> groups. To do that we need three ideas, in this order: <b>surprise → entropy → information gain</b>.</div>`,
    help: { say: 'A decision tree asks questions about the attributes. A good question sends the Yes days one way and the No days the other way. To compare questions we need a number that says how mixed a group is.',
      words: [['Decision tree', 'questions arranged as a tree; the leaves give the answer'], ['Attribute', 'a column we can ask about (Outlook, Temp, Humidity, Wind)'], ['Class / label', 'what we predict (Play = Yes / No)'], ['Pure', 'all examples in the group have the same class'], ['Impurity', 'how mixed the group is; measured by entropy']],
      steps: [['Count the classes in the data.', R`\text{Yes} = 9,\quad \text{No} = 5,\quad \text{total} = 14`], ['Look at one attribute value. Overcast days:', R`\text{Overcast: } 4 \text{ Yes},\ 0 \text{ No} \Rightarrow \text{pure}`], ['Look at another. Sunny days:', R`\text{Sunny: } 2 \text{ Yes},\ 3 \text{ No} \Rightarrow \text{mixed}`], ['We need a number for "mixed". That number is entropy. Next slides: surprise → entropy → gain.', '']],
      eg: 'Outlook = Overcast gives 4 days, all Yes: a perfectly pure group. Sunny gives 2 Yes and 3 No: mixed.' } },

  { k: 'New word', t: 'Surprise: how unexpected is an outcome?', b: `
    ${wordBox('Surprise (self-information)', 'How unexpected something is. A likely outcome gives little surprise; a rare outcome gives a big surprise.', `${T(R`I(p) = -\log_2 p`)}, where ${T(R`p`)} is the chance of the outcome. Measured in <b>bits</b>.`, 'The building block of entropy. Rare classes carry more information. (Later, the log-loss of a neural network is the surprise of the correct answer.)')}
    <div class="anim" data-anim="surprise"></div>`,
    help: { say: 'Surprise measures how unexpected an outcome is. If something almost always happens, seeing it tells you almost nothing. If it rarely happens, seeing it is a big surprise.',
      formula: [[R`I(p) = -\log_2 p`, 'surprise of an outcome with probability p, in bits']],
      symbols: [[T('p'), 'chance (probability) of the outcome = favourable ÷ total', '7/8 for green'], [T(R`\log_2`), 'logarithm base 2: how many times you multiply 2 to get the number', R`\log_2 8 = 3`], [T('I(p)'), 'the surprise, in bits', '0.193 for green']],
      steps: [['Green ball from a bag of 7 green and 1 red.', R`p = \tfrac78 = 0.875,\quad I = -\log_2 0.875 = 0.193 \text{ bits}`], ['Red ball from the same bag.', R`p = \tfrac18,\quad I = -\log_2\tfrac18 = \log_2 8 = 3 \text{ bits}`], ['A bag with only green balls: green is certain.', R`p = 1,\quad I = -\log_2 1 = 0 \text{ bits}`], ['A fair coin, heads.', R`p = \tfrac12,\quad I = -\log_2 \tfrac12 = 1 \text{ bit}`], ['Rule: the smaller p is, the bigger the surprise.', R`p \downarrow \;\Rightarrow\; I(p) \uparrow`]],
      answer: 'Likely outcome → small surprise (0.193 bits). Rare outcome → big surprise (3 bits). Certain → 0.' } },

  { k: 'Step 1 of the theory', t: 'Why is surprise a logarithm?', b: `
    <p>We want a function ${T(R`I(p)`)} with three properties:</p>
    <ol class="pts">
      <li>A <b>certain</b> event is no surprise: ${T(R`I(1) = 0`)}.</li>
      <li>A <b>rarer</b> event is a bigger surprise: ${T(R`I`)} grows as ${T(R`p`)} gets smaller.</li>
      <li>For two <b>independent</b> events the surprises <b>add</b>: ${T(R`I(p\,q) = I(p) + I(q)`)}.</li>
    </ol>`,
    derive: { title: 'Derive I(p) from the three properties', steps: [
      ['Property 3 says: a product inside becomes a sum outside. The function that turns products into sums is the <b>logarithm</b>:', R`\log(p\,q) = \log p + \log q`],
      ['So I(p) must be a multiple of log p. Since log p &lt; 0 for 0 &lt; p &lt; 1, take a minus sign so that surprise is positive (property 2):', R`I(p) = -k \log p,\quad k > 0`],
      ['Property 1 holds automatically:', R`I(1) = -k \log 1 = 0 \ \checkmark`],
      ['Choose base 2 (k = 1) so that one fair coin toss gives exactly <b>1 bit</b>:', R`I(p) = -\log_2 p, \qquad I(\tfrac12) = -\log_2 \tfrac12 = 1 \text{ bit}`],
      ['Example: probability 1/8 carries 3 bits (like 3 coin tosses all coming up heads).', R`I(\tfrac18) = -\log_2 \tfrac18 = \log_2 8 = 3 \text{ bits}`],
    ] },
    help: { say: 'Surprise must be zero for a sure thing, bigger for rare things, and must add up for independent events. Only the logarithm does all three. Base 2 measures it in bits.',
      words: [['Logarithm', T(R`\log_2 x`) + ' answers "2 to what power gives x?" Example: log₂ 8 = 3 because 2³ = 8.'], ['Independent events', 'one does not change the chance of the other (two coin tosses)'], ['Bit', 'the surprise of one fair coin toss']],
      formula: [[R`\log(p\,q) = \log p + \log q`, 'the product rule of logarithms'], [R`I(p) = -\log_2 p`, 'the result']],
      steps: [['Two independent coin tosses, both heads:', R`p\,q = \tfrac12 \cdot \tfrac12 = \tfrac14`], ['Surprise of both together:', R`I(\tfrac14) = -\log_2 \tfrac14 = 2`], ['Sum of the two separate surprises:', R`I(\tfrac12) + I(\tfrac12) = 1 + 1 = 2 \ \checkmark`], ['Only a logarithm makes these two numbers always equal. The minus sign makes the answer positive.', '']],
      answer: 'I(p) = −log₂ p is the only function with all three properties (up to the choice of base).' } },

  { k: 'New word', t: 'Entropy: how mixed is a group?', b: `
    ${wordBox('Entropy', 'How mixed a group is. A pure group (all one colour) has entropy 0. A half-and-half group is the most mixed.', `The <b>average surprise</b>: ${T(R`H = -\sum_i p_i \log_2 p_i`)}, in bits.`, 'A decision tree measures the impurity of every node with entropy, and looks for questions that make the entropy go down.')}
    <div class="anim" data-anim="entropy"></div>`,
    help: { say: 'Entropy is the average surprise when you pick one item from a group. If the group is pure you are never surprised, so the entropy is 0. If the group is half and half, every pick is a coin toss: 1 bit.',
      formula: [[R`H = p_g\,I(p_g) + p_r\,I(p_r) = -p_g\log_2 p_g - p_r\log_2 p_r`, 'average surprise of green and red, each weighted by how often it is picked']],
      symbols: [[T(R`p_g, p_r`), 'chance of green, chance of red', R`\tfrac34,\ \tfrac14`], [T(R`I(p)`), 'surprise of that colour', '0.415 and 2 bits'], [T('H'), 'entropy: the average surprise', '0.811 bits']],
      steps: [['Bag with 3 green and 1 red. Chances:', R`p_g = \tfrac34 = 0.75,\quad p_r = \tfrac14 = 0.25`], ['Surprise of each colour:', R`I(0.75) = -\log_2 0.75 = 0.415,\quad I(0.25) = -\log_2 0.25 = 2`], ['Weight each surprise by its chance:', R`0.75 \times 0.415 = 0.311,\quad 0.25 \times 2 = 0.5`], ['Add them: the average surprise.', R`H = 0.311 + 0.5 = 0.811 \text{ bits}`], ['Compare: pure bag [4, 0] → 0, half bag [2, 2] → 1.', R`0 < 0.811 < 1`]],
      answer: 'H([3 green, 1 red]) = 0.811 bits: more mixed than a pure bag (0), less than half-and-half (1).' } },

  { k: 'Step 2 of the theory', t: 'Entropy = average surprise', b: `
    <p>A set S has c classes with fractions ${T(R`p_1, p_2, \ldots, p_c`)} (they add up to 1). Entropy is the <b>expected</b> (average) surprise of the class of a randomly picked example:</p>
    <div class="fbox">${tex(R`H(S) = \sum_{i=1}^{c} p_i\, I(p_i) = -\sum_{i=1}^{c} p_i \log_2 p_i`)}</div>
    <table class="t"><tr><th>Group</th><th>Mix</th><th>Entropy</th></tr>
      <tr><td>4 Yes, 0 No</td><td>pure</td><td><b>0</b> (never surprised)</td></tr>
      <tr><td>6 Yes, 2 No</td><td>mostly Yes</td><td>0.811</td></tr>
      <tr><td>3 Yes, 3 No</td><td>50 / 50</td><td><b>1</b> (a coin toss)</td></tr>
      <tr><td>2, 2, 2, 2 (4 classes)</td><td>all equal</td><td><b>2</b> = log₂ 4</td></tr></table>
    <div class="remember"><b>Remember:</b> entropy is in <b>bits</b>. For c classes: ${T(R`0 \le H(S) \le \log_2 c`)}. Lower = purer = better for a tree.</div>`,
    help: { say: 'This is the same idea as the bags, written for any number of classes. Multiply each class fraction by its surprise and add.',
      formula: [[R`H(S) = -\sum_{i=1}^{c} p_i \log_2 p_i`, 'entropy of the set S'], [R`0 \le H(S) \le \log_2 c`, 'the smallest and largest possible values']],
      symbols: [[T('S'), 'the set (group) of examples', 'the 8 days'], [T('c'), 'number of classes', '2 (Yes, No)'], [T(R`p_i`), 'fraction of S in class i = count ÷ total', R`\tfrac68,\ \tfrac28`], [T(R`\sum`), '"add up over all classes"', 'two terms'], [T(R`H(S)`), 'entropy of S in bits', '0.811']],
      steps: [['A group of 8 days: 6 Yes, 2 No. Fractions:', R`p_{yes} = \tfrac68 = 0.75,\quad p_{no} = \tfrac28 = 0.25`], ['Term for Yes:', R`-0.75\log_2 0.75 = -0.75 \times (-0.415) = 0.311`], ['Term for No:', R`-0.25\log_2 0.25 = -0.25 \times (-2) = 0.5`], ['Add:', R`H = 0.311 + 0.5 = 0.811`], ['Check the bounds for c = 2:', R`0 \le 0.811 \le \log_2 2 = 1 \ \checkmark`]],
      answer: 'H([6, 2]) = 0.811 bits.' } },

  { k: 'Step 3 of the theory', t: 'Why is 50/50 the most mixed?', b: `
    <p>For two classes write ${T(R`p = p_{yes}`)}, so ${T(R`p_{no} = 1-p`)}:</p>
    <div class="fbox">${tex(R`H(p) = -p\log_2 p - (1-p)\log_2(1-p)`)}</div>
    <p>Use calculus to find its maximum. (See the curve move in the <b>Maths lab</b>.)</p>`,
    derive: { title: 'Find the maximum of H(p) with calculus', steps: [
      ['Write log₂ x = ln x / ln 2 and differentiate each term with the product rule. For the first term:', R`\frac{d}{dp}\big(-p\log_2 p\big) = -\log_2 p - p\cdot\frac{1}{p\ln 2} = -\log_2 p - \frac{1}{\ln 2}`],
      ['For the second term (chain rule, the inside is 1 − p, its derivative is −1):', R`\frac{d}{dp}\big(-(1-p)\log_2(1-p)\big) = \log_2(1-p) + \frac{1}{\ln 2}`],
      ['Add them. The 1/ln 2 parts cancel:', R`H'(p) = \log_2(1-p) - \log_2 p = \log_2\frac{1-p}{p}`],
      ['Set the derivative to zero:', R`\log_2\frac{1-p}{p} = 0 \;\Rightarrow\; \frac{1-p}{p} = 1 \;\Rightarrow\; p = \tfrac12`],
      ['Second derivative is negative, so this is a <b>maximum</b>:', R`H''(p) = -\frac{1}{\ln 2}\left(\frac{1}{p} + \frac{1}{1-p}\right) < 0`],
      ['The maximum value:', R`H(\tfrac12) = -\tfrac12\log_2\tfrac12 - \tfrac12\log_2\tfrac12 = \tfrac12 + \tfrac12 = 1 \text{ bit}`],
      ['At the ends we need 0·log 0. By L\'Hôpital\'s rule p log p → 0, so a pure group has entropy 0:', R`\lim_{p\to 0^+} p\ln p = \lim_{p\to0^+}\frac{\ln p}{1/p} = \lim_{p\to0^+}\frac{1/p}{-1/p^2} = \lim_{p\to0^+}(-p) = 0`],
    ] },
    help: { say: 'To find the highest point of a curve, find where its slope (derivative) is zero. The slope of the entropy curve is zero only at p = ½.',
      words: [['Derivative (slope)', 'how fast the curve goes up or down at a point; zero at the top of a hill'], ['Maximum', 'the highest point; the second derivative is negative there'], ["L'Hôpital's rule", 'a way to find a limit of the form ∞/∞ or 0/0 by differentiating top and bottom']],
      formula: [[R`H'(p) = \log_2\frac{1-p}{p}`, 'slope of the entropy curve']],
      symbols: [[T('p'), 'fraction of Yes', '0 to 1'], [T(R`H'(p)`), 'slope of H at p', 'positive left of ½, negative right of ½'], [T(R`H''(p)`), 'how the slope changes; negative means a hill', 'always < 0']],
      steps: [['Slope at p = 0.25:', R`H'(0.25) = \log_2\frac{0.75}{0.25} = \log_2 3 = 1.585 > 0 \ (\text{going up})`], ['Slope at p = 0.75:', R`H'(0.75) = \log_2\frac{0.25}{0.75} = -1.585 < 0 \ (\text{going down})`], ['Slope at p = 0.5:', R`H'(0.5) = \log_2 1 = 0 \ (\text{the top})`], ['Value at the top:', R`H(0.5) = 0.5 + 0.5 = 1 \text{ bit}`], ['Symmetry check:', R`H(0.1) = H(0.9) = 0.469`]],
      answer: 'H(p) is largest at p = ½, where H = 1 bit; it is 0 at p = 0 and p = 1.' } },

  { k: 'Worked example', t: 'Entropy of all 14 days', b: `
    <p class="big">9 days are Yes and 5 are No, so ${T(R`p_{yes} = \tfrac{9}{14}`)} and ${T(R`p_{no} = \tfrac{5}{14}`)}.</p>
    <table class="t"><tr><th>Class</th><th>Count</th><th>p</th><th>log₂ p</th><th>−p · log₂ p</th></tr>
      <tr><td>Yes</td><td>9</td><td>0.6429</td><td>−0.6374</td><td>0.4098</td></tr>
      <tr><td>No</td><td>5</td><td>0.3571</td><td>−1.4854</td><td>0.5305</td></tr>
      <tr><td colspan="4"><b>Entropy H(S)</b></td><td><b>0.9403 ≈ 0.940</b></td></tr></table>
    <div class="fbox">${tex(R`H(S) = -\tfrac{9}{14}\log_2\tfrac{9}{14} - \tfrac{5}{14}\log_2\tfrac{5}{14} = 0.4098 + 0.5305 = 0.9403 \text{ bits}`)}</div>
    <div class="remember"><b>Exam tip:</b> keep 4 decimal places in the middle steps and round only the final answer. Your calculator: log₂ x = log x ÷ log 2 (= ln x ÷ ln 2).</div>`,
    help: { say: 'Find each class fraction, take its log base 2, multiply, add, and change the sign. This is the entropy of the whole dataset, the "before" number for every split.',
      formula: [[R`H(S) = -p_{yes}\log_2 p_{yes} - p_{no}\log_2 p_{no}`, 'two classes']],
      symbols: [[T('S'), 'all 14 days', '9 Yes, 5 No'], [T(R`p_{yes}`), 'share of Yes days', R`\tfrac{9}{14} = 0.6429`], [T(R`p_{no}`), 'share of No days', R`\tfrac{5}{14} = 0.3571`]],
      steps: [['Fractions:', R`p_{yes} = \tfrac{9}{14} = 0.6429,\quad p_{no} = \tfrac{5}{14} = 0.3571`], ['Logs (calculator: log x ÷ log 2):', R`\log_2 0.6429 = -0.6374,\quad \log_2 0.3571 = -1.4854`], ['Multiply and change sign:', R`-0.6429 \times (-0.6374) = 0.4098,\quad -0.3571 \times (-1.4854) = 0.5305`], ['Add:', R`H(S) = 0.4098 + 0.5305 = 0.9403`]],
      answer: 'H(S) = 0.940 bits.' } },

  { k: 'New word + Step 4', t: 'Information gain = drop in entropy', b: `
    ${wordBox('Information gain', 'How much a question <b>reduces the mix</b>. Before the question the days are mixed; after it, each group is (we hope) purer.', `${T(R`\text{Gain}(S, A) = H(S) - H(S \mid A)`)}: entropy before minus the weighted entropy after.`, 'ID3 computes the gain of every attribute and puts the one with the <b>highest gain</b> at the node. Then it repeats in each branch.')}
    <div class="fbox">${tex(R`\text{Gain}(S, A) = \underbrace{H(S)}_{\text{before}} - \underbrace{\sum_{v \in \text{Values}(A)} \frac{|S_v|}{|S|}\, H(S_v)}_{H(S\mid A)\ \text{(after)}}`)}</div>
    <table class="t"><tr><th>Symbol</th><th>Read it as</th><th>Play Tennis, A = Outlook</th></tr>
      <tr><td>${T('S')}</td><td>all the examples</td><td>14 days</td></tr>
      <tr><td>${T('A')}</td><td>the attribute (question) we try</td><td>Outlook</td></tr>
      <tr><td>${T(R`S_v`)}</td><td>the examples where A has value v</td><td>${T(R`S_{Sunny}`)} = the 5 Sunny days</td></tr>
      <tr><td>${T(R`|S_v| / |S|`)}</td><td>weight: share of examples in that group</td><td>5/14</td></tr>
      <tr><td>${T(R`H(S\mid A)`)}</td><td>conditional entropy: average mix after asking A</td><td>0.694</td></tr></table>`,
    derive: { title: 'Why weights? and why is the gain never negative?', steps: [
      ['Pick an example at random. The chance it lands in group v is |S_v| / |S|. So the <b>expected</b> entropy after asking A is the weighted average:', R`H(S\mid A) = \sum_v P(A = v)\, H(S_v) = \sum_v \frac{|S_v|}{|S|} H(S_v)`],
      ['A plain (unweighted) average would let a group of 1 example count as much as a group of 10: wrong.', ''],
      ['Entropy is a <b>concave</b> function of the class fractions. Jensen\'s inequality for a concave H says: the entropy of a mixture ≥ the average of the entropies. The parent S is the mixture of its groups:', R`H(S) = H\Big(\sum_v \tfrac{|S_v|}{|S|}\,\mathbf{p}_v\Big) \;\ge\; \sum_v \tfrac{|S_v|}{|S|} H(\mathbf{p}_v) = H(S\mid A)`],
      ['So the gain can never be negative: asking a question never makes us more uncertain on average.', R`\text{Gain}(S,A) = H(S) - H(S\mid A) \ge 0`],
      ['It is largest when every group is pure (all H(S_v) = 0). Then the gain equals all of H(S):', R`0 \le \text{Gain}(S, A) \le H(S)`],
    ] },
    help: { say: 'Information gain is the drop in entropy caused by asking the question. We weight each group by its size because that is the chance an example falls into it.',
      words: [['Conditional entropy H(S | A)', 'the average entropy of the groups after splitting on A'], ['Weighted average', 'an average where bigger groups count more: Σ weight × value'], ['Concave', 'a curve shaped like a hill; the entropy curve is concave']],
      formula: [[R`H(S\mid A) = \sum_v \frac{|S_v|}{|S|} H(S_v)`, 'entropy after the split'], [R`\text{Gain}(S,A) = H(S) - H(S\mid A)`, 'entropy removed by the question']],
      symbols: [[T(R`|S_v|`), 'number of examples with value v', '5 Sunny days'], [T(R`|S|`), 'number of all examples', '14'], [T(R`H(S_v)`), 'entropy of that group', 'H(Sunny) = 0.971']],
      steps: [['Before (all 14 days):', R`H(S) = 0.9403`], ['Group entropies for Outlook:', R`H(\text{Sunny}) = 0.9710,\ H(\text{Overcast}) = 0,\ H(\text{Rain}) = 0.9710`], ['Weights:', R`\tfrac{5}{14},\ \tfrac{4}{14},\ \tfrac{5}{14}`], ['After (weighted average):', R`H(S\mid\text{Outlook}) = \tfrac{5}{14}(0.9710) + \tfrac{4}{14}(0) + \tfrac{5}{14}(0.9710) = 0.6935`], ['Gain:', R`0.9403 - 0.6935 = 0.2467`]],
      answer: 'Gain(S, Outlook) = 0.247 bits.' } },

  { k: 'See it happen', real: true, t: 'Splitting the 14 days: every number, step by step', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s(`Pick an attribute, then press <b>Play</b> or <b>Next step</b>. <b>Left:</b> the formula, filled in one line at a time (the lit line is the current step; <span style="color:var(--acc)">green numbers</span> are Yes counts, <span style="color:var(--red)">red numbers</span> are No counts). <b>Middle:</b> the days. <b>Right:</b> every value, what it means and how we got it.`, SLIDE_LINE_TG[8][1])}</p>
    <div class="anim" data-anim="split"></div>`,
    help: { say: 'For any attribute the method is always the same five steps: entropy before, split into groups, entropy of each group, weighted average, and subtract.',
      formula: [[R`\text{Gain}(S,A) = H(S) - \sum_v \frac{|S_v|}{|S|} H(S_v)`, 'the same formula for every attribute']],
      symbols: [[T(R`H(S)`), 'how mixed all 14 days are (before)', '0.940'], [T(R`H(\text{Hot})`), 'how mixed the Hot days are', '1.000'], [T(R`\tfrac{4}{14}`), 'weight of the Hot group = Hot days ÷ all days', '0.286'], [T(R`H(S\mid\text{Temp})`), 'how mixed it is after asking Temp', '0.911'], [T(R`\text{Gain}`), 'how much asking Temp reduced the mix', '0.029']],
      steps: [['Before: 9 Yes, 5 No.', R`H(S) = -\tfrac{9}{14}\log_2\tfrac{9}{14} - \tfrac{5}{14}\log_2\tfrac{5}{14} = 0.940`], ['Split by Temp and count Yes / No in each group.', R`\text{Hot } [2,2],\ \text{Mild } [4,2],\ \text{Cool } [3,1]`], ['Hot: 2 Yes of 4 days, 2 No of 4 days.', R`H(\text{Hot}) = -\tfrac24\log_2\tfrac24 - \tfrac24\log_2\tfrac24 = 1.000`], ['Mild: 4 Yes of 6, 2 No of 6.', R`H(\text{Mild}) = -\tfrac46\log_2\tfrac46 - \tfrac26\log_2\tfrac26 = 0.918`], ['Cool: 3 Yes of 4, 1 No of 4.', R`H(\text{Cool}) = -\tfrac34\log_2\tfrac34 - \tfrac14\log_2\tfrac14 = 0.811`], ['Weights = group size ÷ 14, then the weighted average:', R`H(S\mid\text{Temp}) = \tfrac{4}{14}(1.000) + \tfrac{6}{14}(0.918) + \tfrac{4}{14}(0.811) = 0.911`], ['Subtract:', R`\text{Gain}(S,\text{Temp}) = 0.940 - 0.911 = 0.029`]],
      answer: 'Gain(Temp) = 0.029, the smallest of the four. Outlook (0.247) is the largest, so Outlook is the root.' } },

  { k: 'Worked example', t: 'Gain of Outlook, and the winner', b: `
    <table class="t"><tr><th>Outlook</th><th>Days</th><th>Yes / No</th><th>Entropy</th><th>Weight × entropy</th></tr>
      <tr><td>Sunny</td><td>5</td><td>2 / 3</td><td>0.9710</td><td>5/14 × 0.9710 = 0.3468</td></tr>
      <tr><td>Overcast</td><td>4</td><td>4 / 0</td><td>0</td><td>4/14 × 0 = 0</td></tr>
      <tr><td>Rain</td><td>5</td><td>3 / 2</td><td>0.9710</td><td>5/14 × 0.9710 = 0.3468</td></tr>
      <tr><td colspan="4"><b>After the split, H(S | Outlook)</b></td><td><b>0.6935</b></td></tr></table>
    <div class="fbox">${tex(R`\text{Gain}(S, \text{Outlook}) = 0.9403 - 0.6935 = 0.2467 \approx 0.247`)}</div>
    <table class="t"><tr><th>Attribute</th><th>Outlook</th><th>Humidity</th><th>Wind</th><th>Temp</th></tr>
      <tr><td>Gain</td><td><b>0.247</b> ✓</td><td>0.152</td><td>0.048</td><td>0.029</td></tr></table>
    <p class="stepinfo">The textbook prints 0.246 because it rounds the entropies to 3 places first. Keeping 4 places gives 0.2467 → 0.247. Both are accepted in the exam if the working is shown.</p>`,
    help: { say: 'Outlook gives the biggest drop in entropy, so it becomes the root. The Overcast branch is already pure (always Yes), so it becomes a leaf.',
      formula: [[R`\text{Gain}(S,\text{Outlook}) = H(S) - \left(\tfrac{5}{14}H_{Sunny} + \tfrac{4}{14}H_{Overcast} + \tfrac{5}{14}H_{Rain}\right)`, '']],
      steps: [['Sunny [2 Yes, 3 No]:', R`H = -\tfrac25\log_2\tfrac25 - \tfrac35\log_2\tfrac35 = 0.5288 + 0.4422 = 0.9710`], ['Overcast [4, 0] is pure:', R`H = 0`], ['Rain [3, 2] has the same mix as Sunny:', R`H = 0.9710`], ['Weighted average:', R`\tfrac{5}{14}(0.9710) + 0 + \tfrac{5}{14}(0.9710) = 0.3468 + 0.3468 = 0.6935`], ['Gain:', R`0.9403 - 0.6935 = 0.2467`], ['Compare all four gains and pick the largest:', R`0.247 > 0.152 > 0.048 > 0.029 \Rightarrow \text{Outlook}`]],
      answer: 'Root = Outlook. Overcast → leaf Yes. Sunny and Rain need another question (next topic: ID3).' } },

  { k: 'A warning', t: 'Information gain likes attributes with many values', b: `
    <p>Suppose we also use the column <b>Day</b> (D1 … D14) as an attribute. Every day is its own group of size 1, so every group is <b>pure</b>:</p>
    <div class="fbox">${tex(R`H(S \mid \text{Day}) = \sum_{d=1}^{14} \tfrac{1}{14}\cdot 0 = 0 \quad\Rightarrow\quad \text{Gain}(S, \text{Day}) = 0.940 - 0 = 0.940`)}</div>
    <ul class="pts">
      <li>Day has the <b>highest possible</b> gain, yet it is useless: a new day (D15) matches no branch.</li>
      <li>Information gain is <b>biased</b> towards attributes with many distinct values (IDs, dates, names).</li>
      <li><b>C4.5</b> fixes this with the <b>gain ratio</b> (Topic 16): it divides the gain by the "split information" of the attribute.</li>
    </ul>
    <div class="remember"><b>Exam point:</b> "State one limitation of information gain" → bias towards many-valued attributes; remedy: gain ratio (C4.5).</div>`,
    help: { say: 'An attribute with a different value for every example splits the data into pure groups of one. Its gain is the maximum, but it cannot predict anything new.',
      words: [['Bias', 'a tendency to prefer some answers for the wrong reason'], ['Gain ratio', 'gain ÷ split information; used by C4.5 to punish many-valued attributes'], ['Split information', 'the entropy of the group sizes themselves']],
      steps: [['Each day is a group of one example:', R`|S_{D_k}| = 1`], ['A group of one is always pure:', R`H(S_{D_k}) = 0`], ['After:', R`H(S\mid\text{Day}) = 14 \times \tfrac{1}{14} \times 0 = 0`], ['Gain:', R`0.940 - 0 = 0.940 \;(> 0.247 \text{ for Outlook})`], ['Gain ratio preview (Topic 16): split information of Day is large, so the ratio drops:', R`\text{SplitInfo(Day)} = \log_2 14 = 3.807,\quad \tfrac{0.940}{3.807} = 0.247`]],
      answer: 'Gain(Day) = 0.940: the largest, but useless. Remedy: gain ratio (C4.5).' } },

  { k: 'In Python (1)', t: 'Trace the entropy function, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s(`<b>Left:</b> the code, the lit line runs now. <b>Middle:</b> what that line means in maths. <b>Right:</b> every variable, what it means and how it got its value. Press <b>Play</b> or <b>Next step</b>.`, SLIDE_LINE_TG[11][1])}</p>
    <div class="anim" data-anim="codetrace"></div>`,
    help: { say: 'The function follows the formula exactly: one term −p log₂ p for each class, added up in e. Empty classes are skipped because 0·log 0 = 0.',
      formula: [[R`H = -\sum_i p_i\log_2 p_i,\qquad p_i = \frac{c_i}{\text{total}}`, 'what the code computes']],
      symbols: [['<code>counts</code>', 'list of class counts', '[9, 5]'], ['<code>total</code>', 'number of examples = sum(counts)', '14'], ['<code>c</code>', 'count of the class being handled now', '9, then 5'], ['<code>p</code>', 'fraction of that class = c / total', '0.6429, then 0.3571'], ['<code>e</code>', 'entropy added up so far', '0 → 0.4098 → 0.9403']],
      steps: [['total = sum([9, 5])', R`|S| = 14`], ['e = 0', R`H = 0`], ['c = 9, p = 9/14', R`p = 0.6429`], ['e = e − p·log₂ p', R`e = 0 + 0.4098 = 0.4098`], ['c = 5, p = 5/14', R`p = 0.3571`], ['e = e − p·log₂ p', R`e = 0.4098 + 0.5305 = 0.9403`], ['return e', R`H(S) = 0.9403`]],
      answer: 'entropy([9, 5]) returns 0.9403, the same as the hand working.' } },

  { k: 'In Python (2)', t: 'Trace the gain function, line by line', b: `
    <p class="stepinfo" style="margin:0 0 10px">${L2s(`The gain function uses the entropy function from the last slide. Watch <code>after</code> grow, one group at a time: it is the weighted average ${T(R`H(S\mid A)`)}.`, SLIDE_LINE_TG[12][1])}</p>
    <div class="anim" data-anim="gaintrace"></div>`,
    help: { say: 'gain adds up the weighted entropy of each group in after, then subtracts it from the entropy of the parent.',
      formula: [[R`\text{Gain} = H(\text{parent}) - \sum_g \frac{|g|}{n} H(g)`, 'what the code computes']],
      symbols: [['<code>parent</code>', 'class counts of all examples', '[9, 5]'], ['<code>groups</code>', 'class counts of each group', '[[2,3],[4,0],[3,2]]'], ['<code>n</code>', 'number of examples', '14'], ['<code>g</code>', 'the group handled now', '[2, 3], then [4, 0], then [3, 2]'], ['<code>after</code>', 'weighted entropy so far', '0 → 0.3468 → 0.3468 → 0.6935']],
      steps: [['n = 14, after = 0', ''], ['g = [2, 3]:', R`\text{after} = 0 + \tfrac{5}{14}(0.9710) = 0.3468`], ['g = [4, 0]:', R`\text{after} = 0.3468 + \tfrac{4}{14}(0) = 0.3468`], ['g = [3, 2]:', R`\text{after} = 0.3468 + \tfrac{5}{14}(0.9710) = 0.6935`], ['return', R`0.9403 - 0.6935 = 0.2467`]],
      answer: 'gain([9, 5], [[2, 3], [4, 0], [3, 2]]) = 0.2467 = Gain(Outlook).' } },

  { k: 'Common mistakes', t: 'What goes wrong, and how to fix it', b: `
    <table class="t"><tr><th>You write</th><th>What happens</th><th>Fix</th></tr>
    <tr><td><code>math.log(p)</code> or ln on the calculator</td><td>Natural log: entropy in "nats", 0.652 instead of 0.940.</td><td><code>math.log2(p)</code>, or ln p ÷ ln 2</td></tr>
    <tr><td><code>math.log2(0)</code></td><td><b>ValueError: math domain error</b> for a pure group.</td><td>Skip classes with count 0: <code>if c &gt; 0:</code></td></tr>
    <tr><td><code>p * math.log2(p)</code> without the minus</td><td>A negative entropy.</td><td><code>e = e - p * math.log2(p)</code></td></tr>
    <tr><td>Plain average of the group entropies</td><td>Small groups count as much as big ones: wrong gain.</td><td>Weight by size: <code>len(group) / n</code></td></tr>
    <tr><td>Rounding every middle step to 2 places</td><td>The gain drifts (0.25 instead of 0.247).</td><td>Keep 4 places, round at the end.</td></tr>
    <tr><td>Picking the attribute with the <b>lowest</b> gain</td><td>The worst question at the root.</td><td>Highest gain = lowest entropy after.</td></tr></table>`,
    help: { say: 'Use log base 2, skip empty classes, keep the minus sign, weight every group by its size, and choose the largest gain.',
      steps: [['Natural log by mistake:', R`-\tfrac{9}{14}\ln\tfrac{9}{14} - \tfrac{5}{14}\ln\tfrac{5}{14} = 0.652 \text{ nats}`], ['Fix: divide by ln 2.', R`0.652 \div 0.6931 = 0.940 \text{ bits}`], ['Plain average for Outlook (wrong):', R`\tfrac13(0.971 + 0 + 0.971) = 0.647`], ['Weighted average (right):', R`\tfrac{5}{14}(0.971) + \tfrac{4}{14}(0) + \tfrac{5}{14}(0.971) = 0.694`]],
      answer: 'Always log₂, skip zeros, keep the minus, weight by size, choose the largest gain.' } },
 ],

 mathlab: [
  { t: 'Surprise curve', tag: 'Step 1',
    intro: { word: 'Surprise (self-information)', plain: 'How unexpected an outcome is. Something that almost always happens gives almost no surprise; something rare gives a big surprise.',
      maths: `${T(R`I(p) = -\log_2 p`)} bits. A falling curve: ${T(R`I(1) = 0`)}, it shoots up as ${T(R`p \to 0`)}, and for independent events ${T(R`I(pq) = I(p) + I(q)`)}.`,
      ml: 'Entropy (the impurity of a tree node) is the <b>average</b> surprise. In Unit V, the cross-entropy loss of a neural network is the surprise of the correct answer.',
      eg: 'A red ball from a bag of 7 green and 1 red: p = 1/8, surprise = 3 bits.',
      tg: { plain: 'Oru vishayam evlo <b>unexpected</b> nu solradhu. Eppovum nadakkuradhu nadandha surprise illa; rare-aa nadakkuradhu nadandha periya surprise.',
        maths: `${T(R`I(p) = -\log_2 p`)} bits. Keezha irangura curve: p = 1 na 0, p 0-kku pogum bodhu mela shoot aagum. Rendu independent events-ku surprises add aagum.`,
        ml: 'Tree node-oda impurity (entropy) = surprise-oda <b>average</b>. Unit V-la neural network-oda cross-entropy loss = correct answer-oda surprise.',
        eg: '7 green, 1 red bag-la red edutha: p = 1/8, surprise = 3 bits.' } },
    say: 'Move the slider <b>p</b>. Watch the point on the curve, the coloured <b>zone</b> it is in, and the table row that lights up. Then press <b>Start the tour</b> below the graph to see how the formula works, step by step.',
    say_tg: 'Slider <b>p</b>-ya nagatthunga. Curve-la point, adhu irukura colour <b>zone</b>, table-la light aagura row — moonaiyum paarunga. Appuram graph keezha <b>Start the tour</b> press panni formula epdi work aagudhu nu step by step paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Expected: safe to predict', 'Expected: predict panna safe')}</span><span class="z-mid">⚠ ${L2('Unusual: careful', 'Unusual: care-aa')}</span><span class="z-bad">❌ ${L2('Rare: not safe to predict', 'Rare: predict panna safe illa')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when p changes (impact table)', 'p maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const BANDS = [{ x1: 0, x2: 0.125, color: '#c9403a', label: '❌ rare' }, { x1: 0.125, x2: 0.5, color: '#d97706', label: '⚠ unusual' }, { x1: 0.5, x2: 1, color: '#0f766e', label: '✅ expected' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [0, 7], xlabel: 'p = chance of the outcome', ylabel: 'surprise I(p) in bits', fns: [{ f: p => -Math.log2(p), color: '#2e44b8', width: 3.5 }], bands: BANDS });
      const verdict = p => p >= 0.5 ? `<div class="zverdict z-ok">${L2('✅ <b>Expected outcome</b>: less than 1 bit of surprise. It happens at least half the time, so it is <b>safe to predict</b>.', '✅ <b>Expected</b>: 1 bit-ku kammi surprise. Paadhi time-ku mela nadakkum, so <b>predict panna safe</b>.')}</div>`
        : p >= 0.125 ? `<div class="zverdict z-mid">${L2('⚠ <b>Unusual</b>: 1 to 3 bits. It happens sometimes; predict it only with care.', '⚠ <b>Unusual</b>: 1 to 3 bits. Appo appo nadakkum; care-aa dhaan predict pannanum.')}</div>`
        : `<div class="zverdict z-bad">${L2('❌ <b>Rare</b>: more than 3 bits. <b>Not safe to predict</b>. When it does happen it is a big surprise and carries a lot of information.', '❌ <b>Rare</b>: 3 bits-ku mela. <b>Predict panna safe illa</b>. Nadandha periya surprise, niraiya information.')}</div>`;
      const ROWS = [[1, 'certain: no news', 'sure-aa nadakkum: news illa'], [0.9, 'very likely', 'romba chance'], [0.5, 'coin toss', 'coin toss'], [0.25, 'one in four', '4-la 1'], [0.125, 'one in eight', '8-la 1'], [0.05, 'rare', 'rare'], [0.01, 'very rare', 'romba rare']];
      let p = 0.125, q = 0.5;
      const go = () => {
        pl.draw({ points: [{ x: p, y: -Math.log2(p), label: `I = ${f3(-Math.log2(p))}` }, { x: p * q, y: -Math.log2(p * q), color: '#6d4bc2', label: 'p·q' }] });
        el.querySelector('.zv').innerHTML = verdict(p);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">${f3(-Math.log2(p))} bits</div>${tex(`I(${MK.nice(p)}) = -\\log_2 ${MK.nice(p)} = ${f4(-Math.log2(p))}`)}
          <p class="stepinfo">${L2('Independent events add:', 'Independent events add aagum:')}</p>${tex(`I(p\\,q) = -\\log_2(${MK.nice(p)}\\times${MK.nice(q)}) = ${f4(-Math.log2(p * q))}`)}${tex(`I(p) + I(q) = ${f4(-Math.log2(p))} + ${f4(-Math.log2(q))} = ${f4(-Math.log2(p) - Math.log2(q))}\\ \\checkmark`)}`;
        const near = ROWS.reduce((b, r) => Math.abs(r[0] - p) < Math.abs(b[0] - p) ? r : b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>p</th><th>I(p) = −log₂ p</th><th>${L2('meaning', 'artham')}</th><th>zone</th></tr>${ROWS.map(r => `<tr class="${r === near ? 'cur' : ''}"><td>${r[0]}</td><td>${f3(-Math.log2(r[0]))} bits</td><td>${L2(r[1], r[2])}</td><td>${r[0] >= 0.5 ? '✅' : r[0] >= 0.125 ? '⚠' : '❌'}</td></tr>`).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'p (probability)', min: 0.01, max: 1, step: 0.005, value: p, onInput: v => { p = v; go(); } });
      MK.slider(el.querySelector('.sl'), { label: 'q (second event)', min: 0.05, max: 1, step: 0.05, value: q, onInput: v => { q = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · A certain outcome is no surprise.</b> At p = 1 the curve touches 0.', '<b>1 · Sure-aa nadakkuradhu surprise illa.</b> p = 1-la curve 0-va touch pannudhu.'), tex: R`I(1) = -\log_2 1 = 0`,
          draw: { points: [{ x: 1, y: 0, label: 'I(1) = 0', left: true }] } },
        { t: L2('<b>2 · Halve the chance → add 1 bit.</b> ½ gives 1 bit, ¼ gives 2 bits, ⅛ gives 3 bits.', '<b>2 · Chance-a half aakkuna → 1 bit add aagum.</b> ½ → 1 bit, ¼ → 2 bits, ⅛ → 3 bits.'), tex: R`I(\tfrac12) = 1,\quad I(\tfrac14) = 2,\quad I(\tfrac18) = 3`,
          draw: { points: [{ x: 0.5, y: 1, label: '½ → 1' }, { x: 0.25, y: 2, label: '¼ → 2' }, { x: 0.125, y: 3, label: '⅛ → 3' }] } },
        { t: L2('<b>3 · Why a logarithm?</b> Two independent events: the chances <b>multiply</b> (½ × ¼ = ⅛) but the surprises <b>add</b> (1 + 2 = 3). Only a log turns × into +.', '<b>3 · Yen log?</b> Rendu independent events: chances <b>multiply</b> aagum (½ × ¼ = ⅛), surprises <b>add</b> aagum (1 + 2 = 3). × -a + -aa maathuradhu log mattum dhaan.'), tex: R`I(\tfrac12 \cdot \tfrac14) = I(\tfrac12) + I(\tfrac14) = 1 + 2 = 3`,
          draw: { points: [{ x: 0.5, y: 1, label: 'p: 1', color: '#0f766e' }, { x: 0.25, y: 2, label: 'q: 2', color: '#0f766e' }, { x: 0.125, y: 3, label: 'pq: 1 + 2 = 3', color: '#6d4bc2' }] } },
        { t: L2('<b>4 · Why the minus sign?</b> For p &lt; 1, log₂ p is <b>negative</b> (red dashed curve). The minus sign flips it above 0 (blue), so surprise is never negative.', '<b>4 · Yen minus sign?</b> p &lt; 1 na log₂ p <b>negative</b> (red dashed). Minus adha 0-ku mela flip pannudhu (blue), so surprise eppovum negative illa.'), tex: R`\log_2 p < 0 \;\Rightarrow\; -\log_2 p > 0 \quad (0 < p < 1)`,
          draw: { y: [-7, 7], fns: [{ f: p => -Math.log2(p), color: '#2e44b8', width: 3.5, label: '−log₂ p' }, { f: p => Math.log2(p), color: '#c9403a', width: 2.5, dash: true, label: 'log₂ p' }], points: [{ x: 0.25, y: 2, label: '+2' }, { x: 0.25, y: -2, color: '#c9403a', label: '−2' }] } },
        { t: L2('<b>5 · Rare → huge surprise (❌ zone).</b> p = 0.01 gives 6.64 bits. A model that says "almost impossible" and is wrong gets a huge penalty: this is the log-loss you meet in Unit V.', '<b>5 · Rare → romba periya surprise (❌ zone).</b> p = 0.01 → 6.64 bits. "Kittatthatta nadakkaadhu" nu sonna model thappa irundha periya penalty: idhu Unit V log-loss.'), tex: R`I(0.05) = 4.32,\qquad I(0.01) = 6.64`,
          draw: { points: [{ x: 0.05, y: 4.32, label: '0.05 → 4.32' }, { x: 0.01, y: 6.64, label: '0.01 → 6.64' }] } },
        { t: L2('<b>6 · From surprise to entropy.</b> Entropy is the average surprise, each weighted by its chance. Bag of 7 green and 1 red:', '<b>6 · Surprise-la irundhu entropy.</b> Entropy = surprise-oda average, chance-aal weight panni. 7 green, 1 red bag:'), tex: R`H = 0.875 \times 0.193 + 0.125 \times 3 = 0.169 + 0.375 = 0.544 \text{ bits}`,
          draw: { points: [{ x: 0.875, y: 0.193, label: 'green 0.193', left: true }, { x: 0.125, y: 3, label: 'red 3' }] } },
      ], { title: L2('How the formula works on this graph (the derivation, step by step)', 'Indha graph-la formula epdi work aagudhu (derivation, step by step)'), onEnd: go });
    } },
  { t: 'Entropy curve H(p)', tag: 'Steps 2–3',
    intro: { word: 'Entropy of two classes, and its slope', plain: 'How mixed a group of Yes and No is. All Yes or all No = not mixed (0). Half and half = most mixed (1 bit).',
      maths: `${T(R`H(p) = -p\log_2 p - (1-p)\log_2(1-p)`)}. Its <b>slope</b> (derivative) ${T(R`H'(p) = \log_2\frac{1-p}{p}`)} is positive left of ½, zero at ½ (the top) and negative right of ½.`,
      ml: 'Every node of a decision tree has a fraction p of Yes. A node with p near 0 or 1 is almost pure and becomes a leaf. Good questions push p towards 0 or 1.',
      eg: '9 Yes and 5 No: p = 9/14 = 0.643, so H = 0.940 bits.',
      tg: { plain: 'Yes, No group evlo mix nu solradhu. Ellame Yes illa ellame No = mix illa (0). Half-half = full mix (1 bit).',
        maths: `${T(R`H(p) = -p\log_2 p - (1-p)\log_2(1-p)`)}. Idhoda <b>slope</b> (derivative) ½-ku left-la positive, ½-la zero (top), right-la negative.`,
        ml: 'Tree-oda ovvoru node-la p fraction Yes irukku. p 0 illa 1 kitta irundha node kittatthatta pure → leaf aagum. Nalla question p-ya 0 illa 1 pakkam thallum.',
        eg: '9 Yes, 5 No: p = 9/14 = 0.643, H = 0.940 bits.' } },
    say: 'Move <b>p</b> (the share of Yes). Watch the point, the orange <b>tangent</b> (its slope H′), the coloured zone, and the verdict: is it <b>safe to stop</b> and make a leaf here? Then take the tour to see the derivation of the maximum on the graph.',
    say_tg: '<b>p</b>-ya (Yes share) nagatthunga. Point, orange <b>tangent</b> (slope H′), colour zone, verdict — inga nirutthi leaf aakkuradhu <b>safe-aa</b>? Appuram tour-la maximum-oda derivation-a graph-la paarunga.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="plothost"></div><div class="zlegend"><span class="z-ok">✅ ${L2('Almost pure: safe to make a leaf', 'Kittatthatta pure: leaf aakkalaam')}</span><span class="z-mid">⚠ ${L2('Mixed: a leaf makes many mistakes', 'Mix: leaf vecha mistakes adhigam')}</span><span class="z-bad">❌ ${L2('Very mixed: not safe, ask another question', 'Romba mix: safe illa, innoru question')}</span></div></div>
        <div><div class="sl"></div><div class="zv"></div><div class="mlwork"></div></div></div><div class="tourh"></div><div class="outlab">${L2('What happens when p changes (impact table)', 'p maarum bodhu enna aagum (impact table)')}</div><div class="imp"></div>`;
      const Hp = p => H([p, 1 - p]);
      const BANDS = [{ x1: 0, x2: 0.11, color: '#0f766e', label: '✅' }, { x1: 0.11, x2: 0.325, color: '#d97706', label: '⚠' }, { x1: 0.325, x2: 0.675, color: '#c9403a', label: '❌ very mixed' }, { x1: 0.675, x2: 0.89, color: '#d97706', label: '⚠' }, { x1: 0.89, x2: 1, color: '#0f766e', label: '✅' }];
      const pl = MK.plot(el.querySelector('.plothost'), { x: [0, 1], y: [0, 1.12], xlabel: 'p = share of Yes in the node', ylabel: 'entropy H(p) in bits', fns: [{ f: Hp, color: '#0f766e', width: 3.5 }], bands: BANDS, hlines: [{ y: 1, label: 'max = 1 bit' }] });
      const tan = (p, d = 0.13) => { const h = Hp(p), s = Math.log2((1 - p) / p); return { x1: Math.max(0, p - d), y1: h - s * Math.min(d, p), x2: Math.min(1, p + d), y2: h + s * Math.min(d, 1 - p), color: '#d97706', width: 3 }; };
      const verdict = h => h < 0.5 ? `<div class="zverdict z-ok">${L2('✅ <b>Almost pure</b> (H &lt; 0.5): safe to stop here and make a leaf. Few mistakes.', '✅ <b>Kittatthatta pure</b> (H &lt; 0.5): inga nirutthi leaf aakkalaam. Mistakes kammi.')}</div>`
        : h < 0.9 ? `<div class="zverdict z-mid">${L2('⚠ <b>Mixed</b> (0.5 ≤ H &lt; 0.9): a leaf here would make many mistakes; another question usually helps.', '⚠ <b>Mix</b> (0.5 ≤ H &lt; 0.9): inga leaf vecha niraiya mistakes; innoru question kekkuradhu nalladhu.')}</div>`
        : `<div class="zverdict z-bad">${L2('❌ <b>Very mixed</b> (H ≥ 0.9): <b>not safe to stop</b>. The tree must ask another question here.', '❌ <b>Romba mix</b> (H ≥ 0.9): inga <b>nirutthuradhu safe illa</b>. Tree innoru question kekkanum.')}</div>`;
      const ROWS = [[0, 'all No: pure', 'ellame No: pure'], [0.1, 'almost pure', 'kittatthatta pure'], [0.25, '1 Yes in 4', '4-la 1 Yes'], [0.5, 'half and half: maximum', 'half-half: maximum'], [0.643, 'Play Tennis (9 of 14)', 'Play Tennis (14-la 9)'], [0.75, '3 Yes in 4', '4-la 3 Yes'], [0.9, 'almost pure', 'kittatthatta pure'], [1, 'all Yes: pure', 'ellame Yes: pure']];
      let cur = 0.64;
      const go = () => {
        const p = cur, h = Hp(p), s = p > 0 && p < 1 ? Math.log2((1 - p) / p) : NaN;
        pl.draw({ points: [{ x: p, y: h, label: `H = ${f3(h)}` }], segs: Number.isFinite(s) ? [tan(p)] : [] });
        el.querySelector('.zv').innerHTML = verdict(h);
        el.querySelector('.mlwork').innerHTML = `<div class="mlbig">H = ${f3(h)} bits</div>`
          + (p > 0 && p < 1 ? tex(`H(${MK.nice(p)}) = -${MK.nice(p)}\\log_2 ${MK.nice(p)} - ${MK.nice(1 - p)}\\log_2 ${MK.nice(1 - p)}`) + tex(`= ${f4(-p * Math.log2(p))} + ${f4(-(1 - p) * Math.log2(1 - p))} = ${f4(h)}`)
            + tex(`H'(${MK.nice(p)}) = \\log_2\\frac{${MK.nice(1 - p)}}{${MK.nice(p)}} = ${f4(s)}`) + `<p class="stepinfo">${Math.abs(s) < 0.03 ? L2('<b>Slope ≈ 0: this is the maximum.</b>', '<b>Slope ≈ 0: idhu dhaan maximum.</b>') : s > 0 ? L2('Slope &gt; 0: the curve is still going up; move p towards ½.', 'Slope &gt; 0: curve innum mela pogudhu; p-ya ½ pakkam nagatthunga.') : L2('Slope &lt; 0: the curve is going down.', 'Slope &lt; 0: curve keezha irangudhu.')}</p>`
            : `<p>${L2(`p = ${p}: the group is <b>pure</b>, so H = 0 (we use 0 · log₂ 0 = 0).`, `p = ${p}: group <b>pure</b>, so H = 0 (0 · log₂ 0 = 0 nu eduthukrom).`)}</p>`);
        const near = ROWS.reduce((b, r) => Math.abs(r[0] - p) < Math.abs(b[0] - p) ? r : b);
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>p</th><th>H(p)</th><th>${L2('slope H′(p)', 'slope H′(p)')}</th><th>${L2('meaning', 'artham')}</th><th>${L2('safe to stop?', 'nirutthalaamaa?')}</th></tr>${ROWS.map(r => { const hh = Hp(r[0]), ss = r[0] > 0 && r[0] < 1 ? f3(Math.log2((1 - r[0]) / r[0])) : '—'; return `<tr class="${r === near ? 'cur' : ''}"><td>${r[0]}</td><td>${f3(hh)}</td><td>${ss}</td><td>${L2(r[1], r[2])}</td><td>${hh < 0.5 ? '✅' : hh < 0.9 ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      MK.slider(el.querySelector('.sl'), { label: 'p (share of Yes)', min: 0, max: 1, step: 0.01, value: cur, onInput: v => { cur = v; go(); } });
      go();
      MK.tour(el.querySelector('.tourh'), pl, [
        { t: L2('<b>1 · The ends are pure.</b> p = 0 (all No) and p = 1 (all Yes): no surprise, H = 0 (using 0·log 0 = 0).', '<b>1 · Rendu end-um pure.</b> p = 0 (ellame No), p = 1 (ellame Yes): surprise illa, H = 0.'), tex: R`H(0) = H(1) = 0`,
          draw: { points: [{ x: 0, y: 0, label: 'all No: 0' }, { x: 1, y: 0, label: 'all Yes: 0', left: true }], segs: [] } },
        { t: L2('<b>2 · Left side: going up.</b> At p = 0.25 the slope is positive, so moving towards ½ makes the group more mixed.', '<b>2 · Left side: mela pogudhu.</b> p = 0.25-la slope positive, so ½ pakkam pogum bodhu mix adhigam aagudhu.'), tex: R`H'(0.25) = \log_2\frac{0.75}{0.25} = \log_2 3 = +1.585`,
          draw: { points: [{ x: 0.25, y: 0.811, label: 'H = 0.811', left: true }], segs: [tan(0.25)] } },
        { t: L2('<b>3 · Right side: going down.</b> At p = 0.75 the slope is negative: the same size, opposite sign.', '<b>3 · Right side: keezha irangudhu.</b> p = 0.75-la slope negative: adhe size, opposite sign.'), tex: R`H'(0.75) = \log_2\frac{0.25}{0.75} = -1.585`,
          draw: { points: [{ x: 0.75, y: 0.811, label: 'H = 0.811' }], segs: [tan(0.75)] } },
        { t: L2('<b>4 · The top: slope = 0.</b> Set H′(p) = 0: (1 − p)/p = 1, so p = ½. The tangent is flat and H = 1 bit, the maximum.', '<b>4 · Top: slope = 0.</b> H′(p) = 0 vechaa (1 − p)/p = 1, so p = ½. Tangent flat, H = 1 bit — maximum.'), tex: R`\log_2\frac{1-p}{p} = 0 \Rightarrow p = \tfrac12,\quad H(\tfrac12) = 1`,
          draw: { points: [{ x: 0.5, y: 1, label: 'max: 1 bit' }], segs: [{ x1: 0.36, y1: 1, x2: 0.64, y2: 1, color: '#d97706', width: 3 }] } },
        { t: L2('<b>5 · Symmetric.</b> Swapping Yes and No gives the same mix: H(0.1) = H(0.9) = 0.469.', '<b>5 · Symmetric.</b> Yes, No swap pannaalum adhe mix: H(0.1) = H(0.9) = 0.469.'), tex: R`H(p) = H(1-p)`,
          draw: { points: [{ x: 0.1, y: 0.469, label: '0.469' }, { x: 0.9, y: 0.469, label: '0.469', left: true }], segs: [{ x1: 0.1, y1: 0.469, x2: 0.9, y2: 0.469, color: '#6d4bc2', width: 2, dash: true }] } },
        { t: L2('<b>6 · A hill (concave).</b> H″(p) &lt; 0, so the curve lies <b>above</b> every chord (purple). This is why splitting can never raise the average entropy: information gain ≥ 0.', '<b>6 · Malai maadhiri (concave).</b> H″(p) &lt; 0, so curve ovvoru chord-ukkum (purple) <b>mela</b> irukku. Adhanaala split panna average entropy yeraadhu: gain ≥ 0.'), tex: R`H''(p) = -\frac{1}{\ln 2}\Big(\frac1p + \frac{1}{1-p}\Big) < 0`,
          draw: { points: [{ x: 0.1, y: 0.469 }, { x: 0.6, y: 0.971, label: '0.971' }, { x: 0.35, y: 0.72, color: '#6d4bc2', label: 'chord 0.72', left: true }, { x: 0.35, y: 0.934, label: 'curve 0.934', left: true }], segs: [{ x1: 0.1, y1: 0.469, x2: 0.6, y2: 0.971, color: '#6d4bc2', width: 2.5 }] } },
        { t: L2('<b>7 · Our 14 days.</b> p = 9/14 = 0.643, H = 0.940: in the ❌ zone, so the root <b>cannot</b> be a leaf; the tree must ask a question.', '<b>7 · Namma 14 days.</b> p = 9/14 = 0.643, H = 0.940: ❌ zone, so root leaf aaga <b>mudiyaadhu</b>; tree question kekkanum.'), tex: R`H(\tfrac{9}{14}) = 0.940`,
          draw: { points: [{ x: 0.643, y: 0.940, label: 'Play Tennis: 0.940' }], segs: [tan(0.643)] } },
      ], { title: L2('How the derivation works on this graph (maximum at p = ½)', 'Derivation graph-la epdi work aagudhu (p = ½-la maximum)'), onEnd: go });
    } },
  { t: 'More than two classes', tag: 'Bounds',
    intro: { word: 'Entropy with many classes, and its maximum', plain: 'With more classes a group can be even more mixed. The most mixed is when every class has the same number of examples.',
      maths: `${T(R`H = -\sum_{i=1}^{c} p_i\log_2 p_i`)} and ${T(R`0 \le H \le \log_2 c`)}. The maximum ${T(R`\log_2 c`)} is reached when all ${T(R`p_i = 1/c`)}.`,
      ml: 'Multi-class problems (for example 3 kinds of flowers or fruit) use the same formula. The maximum tells you how far from pure a node can be.',
      eg: '5 apples, 3 oranges, 2 bananas: H = 1.485 bits; the maximum for 3 classes is log₂ 3 = 1.585.',
      tg: { plain: 'Classes adhigam na group innum adhigama mix aagalaam. Ella class-um same count-aa irundha dhaan full mix.',
        maths: `${T(R`H = -\sum_i p_i\log_2 p_i`)}, ${T(R`0 \le H \le \log_2 c`)}. Ella p_i = 1/c aa irundha maximum log₂ c.`,
        ml: 'Multi-class problems (3 vagai flowers, fruits) idhe formula. Maximum-a vechu node evlo pure-la irundhu dhooram nu theriyum.',
        eg: '5 apple, 3 orange, 2 banana: H = 1.485 bits; 3 classes-ku maximum log₂ 3 = 1.585.' } },
    say: 'Set how many examples are in each of 3 classes. Entropy is largest, <b>log₂ c</b>, when the non-empty classes are equal, and 0 when only one class is left. The verdict says whether the node is safe to stop.',
    say_tg: '3 classes-la ovvonnulayum evlo examples nu set pannunga. Non-empty classes equal-aa irundha entropy maximum (log₂ c); oru class mattum irundha 0. Verdict: node-la nirutthalaamaa nu sollum.',
    widget(el){
      el.innerHTML = `<div class="mlgrid"><div><div class="sl"></div><div class="barsh"></div></div><div><div class="zv"></div><div class="mlwork"></div></div></div><div class="outlab">${L2('Example mixes (impact table)', 'Example mixes (impact table)')}</div><div class="imp"></div>`;
      const c = [5, 3, 2], names = ['Class A', 'Class B', 'Class C'], cols = ['#0f766e', '#2e44b8', '#d97706'];
      const MIX = [[10, 0, 0], [8, 1, 1], [6, 3, 1], [5, 3, 2], [4, 3, 3], [5, 5, 0], [4, 4, 4]];
      const go = () => {
        const t = sum(c), h = H(c), k = c.filter(x => x > 0).length, w = entTex(c), r = h / Math.log2(3);
        el.querySelector('.barsh').innerHTML = `<div class="chart" style="height:150px">${c.map((x, i) => `<div class="bar"><span>${t ? f3(x / t) : 0}</span><div style="height:${t ? x / t * 120 : 0}px;background:${cols[i]}"></div></div>`).join('')}</div><div class="chartx">${names.map(n => `<span>${n}</span>`).join('')}</div>`;
        el.querySelector('.zv').innerHTML = !t ? '' : r < 0.35 ? `<div class="zverdict z-ok">${L2('✅ Almost pure: safe to make a leaf.', '✅ Kittatthatta pure: leaf aakkalaam.')}</div>` : r < 0.8 ? `<div class="zverdict z-mid">${L2('⚠ Mixed: a leaf here makes many mistakes.', '⚠ Mix: inga leaf vecha mistakes adhigam.')}</div>` : `<div class="zverdict z-bad">${L2('❌ Very mixed (close to the maximum): not safe to stop.', '❌ Romba mix (maximum kitta): nirutthuradhu safe illa.')}</div>`;
        el.querySelector('.mlwork').innerHTML = !t ? '<p>Add some examples.</p>' : `<div class="mlbig">H = ${f3(h)} bits</div>${tex(`H = ${w.sym}`)}${tex(`= ${w.num} = ${f4(h)}`)}
          <p>${L2('Non-empty classes', 'Non-empty classes')}: c = ${k}, ${L2('so the maximum is', 'so maximum')} ${tex(`\\log_2 ${k} = ${f4(Math.log2(k || 1))}`, false)}.</p><div class="emeter" style="width:100%"><span style="width:${k > 1 ? h / Math.log2(k) * 100 : 0}%"></span></div><p class="stepinfo">${k <= 1 ? L2('Only one class: pure, H = 0.', 'Oru class mattum: pure, H = 0.') : Math.abs(h - Math.log2(k)) < 1e-9 ? L2('<b>All non-empty classes are equal: the maximum.</b>', '<b>Ella non-empty classes-um equal: maximum.</b>') : L2(`H is ${(h / Math.log2(k) * 100).toFixed(1)}% of the maximum.`, `H maximum-oda ${(h / Math.log2(k) * 100).toFixed(1)}%.`)}</p>`;
        const curKey = c.join(',');
        el.querySelector('.imp').innerHTML = `<table class="impact"><tr><th>A, B, C</th><th>H</th><th>${L2('share of the maximum 1.585', 'maximum 1.585-la evlo')}</th><th>${L2('safe to stop?', 'nirutthalaamaa?')}</th></tr>${MIX.map(m => { const hh = H(m), rr = hh / Math.log2(3); return `<tr class="${m.join(',') === curKey ? 'cur' : ''}"><td>${m.join(', ')}</td><td>${f3(hh)}</td><td>${(rr * 100).toFixed(0)}%</td><td>${rr < 0.35 ? '✅' : rr < 0.8 ? '⚠' : '❌'}</td></tr>`; }).join('')}</table>`;
      };
      names.forEach((n, i) => MK.slider(el.querySelector('.sl'), { label: n, min: 0, max: 10, step: 1, value: c[i], fmt: v => String(v), onInput: v => { c[i] = v; go(); } }));
      go();
    } },
  { t: 'Split explorer (Play Tennis)', tag: 'Step 4',
    intro: { word: 'Information gain of a split', plain: 'How much a question unmixes the data: entropy before the question minus the (weighted) entropy after it.',
      maths: `${T(R`\text{Gain}(S,A) = H(S) - \sum_v \frac{|S_v|}{|S|}H(S_v)`)}: an entropy, a weighted average, and a subtraction.`,
      ml: 'ID3 computes the gain of every attribute at a node and asks the question with the <b>highest gain</b>. Then it repeats in each branch.',
      eg: 'Outlook: 0.940 − 0.694 = 0.247, the highest, so Outlook is the root.',
      tg: { plain: 'Oru question data-va evlo "un-mix" pannudhu: question-ku munnaadi entropy − appuram (weighted) entropy.',
        maths: `${T(R`\text{Gain}(S,A) = H(S) - \sum_v \frac{|S_v|}{|S|}H(S_v)`)}: oru entropy, oru weighted average, oru subtraction.`,
        ml: 'ID3 ovvoru node-la ella attribute-ukkum gain kandupidichu, <b>highest gain</b> question-a kekkum. Appuram ovvoru branch-layum repeat.',
        eg: 'Outlook: 0.940 − 0.694 = 0.247, idhu dhaan highest, so Outlook root.' } },
    say: 'Choose an attribute to split the 14 days. You see each group, its entropy, its weight, the weighted entropy after the split and the gain, exactly as you write it in the exam, with a verdict on how good the question is. Try <b>Day</b> last, to see the bias of information gain.',
    say_tg: '14 days-a split panna oru attribute choose pannunga. Ovvoru group, adhoda entropy, weight, split-ku appuram weighted entropy, gain — exam-la ezhudhura maadhiriye — kooda question evlo nalladhu nu verdict. Kadaisiya <b>Day</b> try pannunga: information gain-oda bias theriyum.',
    widget(el){
      el.innerHTML = `<div class="chips">${Object.keys(ALL).map(a => `<button data-a="${a}">${a}</button>`).join('')}</div><div class="mlgrid"><div class="tbl"></div><div class="mlwork"></div></div><div class="outlab">${L2('Gain of every attribute', 'Ella attribute gain')}</div><div class="gbars"></div><div class="zlegend"><span class="z-ok">✅ ${L2('gain ≥ 0.2: good question', 'gain ≥ 0.2: nalla question')}</span><span class="z-mid">⚠ ${L2('0.05 to 0.2: weak', '0.05–0.2: weak')}</span><span class="z-bad">❌ ${L2('below 0.05, or an ID column: poor / not safe', '0.05-ku kammi, illa ID column: mosam / safe illa')}</span></div>`;
      const gains = Object.fromEntries(Object.keys(ALL).map(a => [a, splitWork(ALL[a]).gain]));
      const verdict = (a, g) => a === 'Day' ? `<div class="zverdict z-bad">${L2('❌ <b>Not safe:</b> every day is its own pure group, so the gain is the largest possible (0.940), but Day just <b>memorises</b> the 14 days and cannot predict a new day (overfitting). C4.5 uses the gain ratio to fix this.', '❌ <b>Safe illa:</b> ovvoru day-um thani pure group, so gain maximum (0.940), aana Day 14 days-a <b>mugappaadam</b> pannudhu, pudhu day-a predict panna mudiyaadhu (overfitting). C4.5 gain ratio use panni idha fix pannum.')}</div>`
        : g >= 0.2 ? `<div class="zverdict z-ok">${L2(`✅ <b>Good question</b> (gain ${f3(g)}): the groups become much purer.${a === 'Outlook' ? ' Highest of the real weather attributes: <b>Outlook is the root</b>.' : ''}`, `✅ <b>Nalla question</b> (gain ${f3(g)}): groups romba pure aagudhu.${a === 'Outlook' ? ' Real weather attributes-la idhu dhaan highest: <b>Outlook root</b>.' : ''}`)}</div>`
        : g >= 0.05 ? `<div class="zverdict z-mid">${L2(`⚠ <b>Weak question</b> (gain ${f3(g)}): it helps a little.`, `⚠ <b>Weak question</b> (gain ${f3(g)}): konjam dhaan help pannum.`)}</div>`
        : `<div class="zverdict z-bad">${L2(`❌ <b>Poor question</b> (gain ${f3(g)}): the groups are almost as mixed as before.`, `❌ <b>Mosamaana question</b> (gain ${f3(g)}): groups munnaadi maadhiriye mix-aa irukku.`)}</div>`;
      const pick = a => {
        el.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', b.dataset.a === a));
        const s = splitWork(ALL[a]);
        el.querySelector('.tbl').innerHTML = `<table class="t mini"><tr><th>${a}</th><th>Yes/No</th><th>H(S<sub>v</sub>)</th><th>weight</th><th>weight × H</th></tr>${s.rows.map(r => `<tr><td>${r.v}</td><td>${r.g[0]} / ${r.g[1]}</td><td>${f4(r.h)}</td><td>${sum(r.g)}/${s.n}</td><td>${f4(r.w * r.h)}</td></tr>`).join('')}<tr><td colspan="4"><b>H(S | ${a})</b></td><td><b>${f4(s.after)}</b></td></tr></table>`;
        el.querySelector('.mlwork').innerHTML = `${tex(`H(S) = H([9,5]) = ${f4(s.before)}`)}${tex(`H(S\\mid \\text{${a}}) = ${a === 'Day' ? '\\textstyle\\sum_{d} \\tfrac{1}{14}\\cdot 0 = 0' : s.texAfter}`)}${tex(`\\text{Gain}(S,\\text{${a}}) = ${s.texGain}`)}<div class="mlbig">Gain = ${f3(s.gain)}</div>${verdict(a, s.gain)}`;
        const mx = Math.max(...Object.values(gains));
        el.querySelector('.gbars').innerHTML = `<div class="chart" style="height:150px">${Object.entries(gains).map(([k2, g]) => `<div class="bar"><span>${f3(g)}</span><div style="height:${g / mx * 120}px;background:${k2 === a ? '#d97706' : k2 === 'Day' ? '#c9403a' : '#2e44b8'}"></div></div>`).join('')}</div><div class="chartx">${Object.keys(gains).map(k2 => `<span>${k2}</span>`).join('')}</div>`;
      };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => pick(b.dataset.a));
      pick('Outlook');
    } },
  { t: 'Solve it by hand: your numbers', tag: 'Exam working',
    intro: { word: 'The 5-step exam method for information gain', plain: 'Every gain question is solved the same way. Type the counts from your question and check each step.',
      maths: '(1) H(parent) → (2) H of each group → (3) weights = group size ÷ total → (4) H(S | A) = Σ weight × H → (5) Gain = H(parent) − H(S | A).',
      ml: 'A tree library (for example scikit-learn with criterion="entropy") does exactly this calculation at every node, for every attribute.',
      eg: 'Parent [8, 8], groups [6, 2] and [2, 6]: gain = 0.189.',
      tg: { plain: 'Ella gain question-um ore maadhiri dhaan solve pannanum. Unga question-la irukura counts type panni ovvoru step-um check pannunga.',
        maths: '(1) H(parent) → (2) ovvoru group H → (3) weights = group size ÷ total → (4) H(S | A) = Σ weight × H → (5) Gain = H(parent) − H(S | A).',
        ml: 'Tree library (scikit-learn, criterion="entropy") ovvoru node-layum, ovvoru attribute-ukkum idhe calculation dhaan pannum.',
        eg: 'Parent [8, 8], groups [6, 2], [2, 6]: gain = 0.189.' } },
    say: 'Type the class counts of the parent set and of up to 3 groups (leave a group at 0 0 if not needed). Every step of the exam working appears below: each entropy, each weight, the weighted sum and the gain. Use it to check your homework.',
    say_tg: 'Parent set, 3 groups varaikkum class counts type pannunga (venaam na 0 0 vidunga). Exam working-oda ovvoru step-um keezha varum: ovvoru entropy, weight, weighted sum, gain. Homework check panna use pannunga.',
    widget(el){
      const F = [['Parent: Yes', 9], ['Parent: No', 5], ['Group 1: Yes', 2], ['Group 1: No', 3], ['Group 2: Yes', 4], ['Group 2: No', 0], ['Group 3: Yes', 3], ['Group 3: No', 2]];
      el.innerHTML = `<div class="calcin">${F.map(([l, v], i) => `<label>${l}<input type="number" min="0" step="1" value="${v}" data-i="${i}"></label>`).join('')}</div><div class="mlwork"></div>`;
      const go = () => {
        const v = [...el.querySelectorAll('.calcin input')].map(x => Math.max(0, Math.floor(+x.value || 0)));
        const par = [v[0], v[1]], gs = [[v[2], v[3]], [v[4], v[5]], [v[6], v[7]]].filter(g => sum(g) > 0), n = sum(par);
        const box = el.querySelector('.mlwork');
        if (!n || !gs.length){ box.innerHTML = '<p>Enter the parent counts and at least one group.</p>'; return; }
        const gsum = gs.reduce((a, g) => [a[0] + g[0], a[1] + g[1]], [0, 0]);
        const warn = gsum[0] !== par[0] || gsum[1] !== par[1] ? `<div class="warn">The groups add up to ${gsum[0]} Yes / ${gsum[1]} No, but the parent has ${par[0]} / ${par[1]}. Check your counts: every example must fall into exactly one group.</div>` : '';
        const wp = entTex(par);
        let h = `${warn}<ol class="mh-steps"><li><div class="mh-st">Entropy before the split (${n} examples):</div><div class="mh-sm">${tex(`H(S) = ${wp.sym} = ${wp.num} = ${f4(wp.val)}`)}</div></li>`;
        gs.forEach((g, i) => { const w = entTex(g); h += `<li><div class="mh-st">Group ${i + 1}: ${g[0]} Yes, ${g[1]} No (${sum(g)} examples)</div><div class="mh-sm">${tex(`H(S_${i + 1}) = ${w.sym} = ${w.num === '-1 \\cdot \\log_2 1 = 0' ? '0' : w.num} = ${f4(w.val)}`)}</div></li>`; });
        const after = gs.reduce((s, g) => s + sum(g) / n * H(g), 0);
        h += `<li><div class="mh-st">Weighted entropy after the split:</div><div class="mh-sm">${tex(`H(S\\mid A) = ${gs.map(g => `${fr(sum(g), n)}(${f4(H(g))})`).join(' + ')} = ${f4(after)}`)}</div></li>`;
        h += `<li><div class="mh-st">Information gain:</div><div class="mh-sm">${tex(`\\text{Gain}(S, A) = ${f4(wp.val)} - ${f4(after)} = ${f4(wp.val - after)}`)}</div></li></ol><div class="mh-ans">Gain = ${f3(wp.val - after)} bits</div>`;
        box.innerHTML = h;
      };
      el.querySelectorAll('.calcin input').forEach(x => x.oninput = go);
      go();
    } },
 ],
 examples: [
  { t: 'Entropy of the whole dataset', kind: 'Data written in the code', say: 'The counts are <b>written into the code</b>: 9 Yes and 5 No. The <code>entropy</code> function follows the formula one class at a time. Press <b>Trace step by step</b> to watch <code>p</code> and <code>e</code> change inside the function: you will see 0.4098 and 0.5305, the same terms as the hand working.',
    code: `${ENTROPY_PY}

play = [9, 5]
print(f"Entropy of the dataset = {entropy(play):.4f}")
print(f"Pure group [4, 0]      = {entropy([4, 0]):.4f}")
print(f"50/50 group [3, 3]     = {entropy([3, 3]):.4f}")
print(f"4 equal classes        = {entropy([2, 2, 2, 2]):.4f}")`,
    vars: [['counts', 'the number of examples in each class', 'written in the code: [9, 5]', '9 Yes, 5 No'], ['total', 'the number of examples |S|', '<code>sum(counts)</code> = 9 + 5 = 14', '|S| = 14'], ['c', 'the count of the class handled in this round of the loop', 'the loop takes 9, then 5', 'one class at a time'], ['p', 'the fraction of that class', '<code>c / total</code>: 9/14 = 0.6429, then 5/14 = 0.3571', 'p<sub>yes</sub>, p<sub>no</sub>'], ['e', 'the entropy, added up one class at a time', 'starts at 0; each round subtracts p·log₂p: 0 → 0.4098 → 0.9403', 'H(S) = 0.4098 + 0.5305']],
    help: { problem: '9 days are Yes and 5 are No. Find the entropy. Also find the entropy of a pure group [4, 0], a 50/50 group [3, 3] and 4 equal classes.',
      formulas: [[R`H(S) = -\sum_i p_i \log_2 p_i`, 'One term for each class.'], [R`p_i = \frac{\text{count}_i}{\text{total}}`, 'Fraction of the group in class i.']],
      symbols: [['counts', 'how many examples in each class', '[9, 5]'], ['total', 'size of the group', '14'], ['p', 'fraction of one class', '9/14, then 5/14'], ['e', 'the entropy being added up', 'starts at 0']],
      steps: [['Yes class.', R`p = \tfrac{9}{14} = 0.6429,\ \ -p\log_2 p = 0.4098`], ['No class.', R`p = \tfrac{5}{14} = 0.3571,\ \ -p\log_2 p = 0.5305`], ['Add.', R`H = 0.4098 + 0.5305 = 0.9403`], ['Pure group.', R`H([4,0]) = -1 \cdot \log_2 1 = 0`], ['50/50 group.', R`H([3,3]) = 0.5 + 0.5 = 1`], ['4 equal classes.', R`H = 4 \times \left(-\tfrac14 \log_2 \tfrac14\right) = 4 \times 0.5 = 2 = \log_2 4`]],
      answer: '0.9403, 0.0000, 1.0000 and 2.0000' } },

  { t: 'Entropy from typed labels', kind: 'Data typed by the user', say: 'The program <b>reads one line of labels</b> with <code>input()</code>, counts each label in a <b>dictionary</b>, then finds the entropy. It works for any labels and any number of classes. Change the Input box (try <code>cat dog cat cat</code>) and run again.',
    input: 'yes no yes yes no yes yes no yes yes yes no yes no',
    code: `import math

labels = input("Labels: ").split()
counts = {}
for lab in labels:
    counts[lab] = counts.get(lab, 0) + 1
print("Counts:", counts)

n = len(labels)
e = 0
for lab in counts:
    p = counts[lab] / n
    e = e - p * math.log2(p)
print(f"Entropy = {e:.4f} bits (maximum for {len(counts)} classes = {math.log2(len(counts)):.4f})")`,
    vars: [['labels', 'the list of words typed by the user', '<code>input().split()</code> cuts the line at the spaces', 'the 14 days'], ['counts', 'dictionary: label → how many times it appears', 'for each label, <code>counts.get(lab, 0) + 1</code>', 'yes = 9, no = 5'], ['n', 'the number of labels |S|', '<code>len(labels)</code> = 14', '|S| = 14'], ['p', 'the fraction of one label', '<code>counts[lab] / n</code>', '9/14 and 5/14'], ['e', 'the entropy added up so far', 'starts at 0, subtract p·log₂p for each label', 'H = 0.9403']],
    help: { problem: 'The labels of 14 days are typed in one line. Count them and find the entropy. Compare with the maximum log₂ c.',
      formulas: [[R`H = -\sum_{\text{label}} \frac{n_\text{label}}{n} \log_2 \frac{n_\text{label}}{n}`, 'Counts become fractions, then the usual formula.'], [R`H_{max} = \log_2 c`, 'All c classes equally likely.']],
      symbols: [['labels', 'the list of words typed', "['yes', 'no', …]"], ['counts', 'dictionary: label → how many', "{'yes': 9, 'no': 5}"], ['n', 'number of labels', '14']],
      steps: [['Count.', R`\text{yes} = 9,\ \ \text{no} = 5`], ['Fractions.', R`\tfrac{9}{14} = 0.6429,\ \ \tfrac{5}{14} = 0.3571`], ['Entropy.', R`0.4098 + 0.5305 = 0.9403`], ['Maximum.', R`\log_2 2 = 1`]],
      answer: "Counts: {'yes': 9, 'no': 5}, Entropy = 0.9403 bits (maximum 1.0000)" } },

  { t: 'Gain of every attribute (pandas + plot)', kind: 'Library: pandas and matplotlib', say: 'The whole Play Tennis table is a <b>pandas DataFrame</b>. <code>value_counts</code> gives the class fractions, <code>groupby</code> splits the days by an attribute, and a <b>bar chart</b> compares the gains. The first run loads pandas and matplotlib (a few seconds).',
    code: `import math
import pandas as pd
import matplotlib.pyplot as plt

${PY_DATA}

def entropy(col):
    e = 0
    for p in col.value_counts(normalize=True):
        e = e - p * math.log2(p)
    return e

def gain(df, attr, target="Play"):
    after = 0
    for value, part in df.groupby(attr):
        after = after + len(part) / len(df) * entropy(part[target])
    return entropy(df[target]) - after

gains = {}
for a in ["Outlook", "Temp", "Humidity", "Wind"]:
    gains[a] = gain(data, a)
    print(f"Gain({a}) = {gains[a]:.4f}")
best = max(gains, key=gains.get)
print("Best question for the root:", best)

plt.figure(figsize=(6, 3))
plt.bar(list(gains.keys()), list(gains.values()), color="#0f766e")
plt.ylabel("Information gain (bits)")
plt.title("Which attribute splits Play best?")
plt.show()`,
    vars: [['data', 'the Play Tennis table (14 rows, 5 columns)', 'a pandas DataFrame written in the code', 'the 14 days'], ['col', 'one column of class labels (Play)', 'passed to entropy()', 'S or S<sub>v</sub>'], ['p', 'the fraction of one class in col', '<code>value_counts(normalize=True)</code> counts and divides by the length', 'p<sub>i</sub>'], ['attr', 'the attribute we split on', 'the loop over the four column names', 'A'], ['part', 'the rows with one value of attr', '<code>groupby(attr)</code>', 'S<sub>v</sub>, e.g. the 5 Sunny days'], ['after', 'the weighted entropy after the split', 'adds len(part) / len(df) × entropy', 'H(S | A)'], ['gains', 'dictionary: attribute → gain', 'gain(data, a) for each attribute', '0.2467, 0.0292, …'], ['best', 'the attribute with the largest gain', '<code>max(gains, key=gains.get)</code>', 'the root: Outlook']],
    help: { problem: 'For the Play Tennis data, find the information gain of Outlook, Temp, Humidity and Wind, and choose the root.',
      formulas: [[R`\text{Gain}(S,A) = H(S) - \sum_v \frac{|S_v|}{|S|} H(S_v)`, 'Entropy before minus weighted entropy after.']],
      symbols: [['data', 'the 14 days as a table', '14 rows × 5 columns'], ['attr', 'the attribute we split on', 'Outlook, Temp, …'], ['part', 'the rows with one value of attr', 'e.g. the 5 Sunny days']],
      steps: [['Outlook.', R`0.9403 - \left(\tfrac{5}{14}0.9710 + \tfrac{4}{14}0 + \tfrac{5}{14}0.9710\right) = 0.2467`], ['Humidity.', R`0.9403 - \left(\tfrac{7}{14}0.9852 + \tfrac{7}{14}0.5917\right) = 0.1518`], ['Wind.', R`0.9403 - \left(\tfrac{8}{14}0.8113 + \tfrac{6}{14}1.0000\right) = 0.0481`], ['Temp.', R`0.9403 - \left(\tfrac{4}{14}1 + \tfrac{6}{14}0.9183 + \tfrac{4}{14}0.8113\right) = 0.0292`]],
      answer: 'Outlook has the highest gain (0.2467), so it is the root.' } },

  { t: 'Real world: loan approval', kind: 'Data typed by the user', say: 'A bank looked at 10 past loan applications: <b>income</b> (High / Low), <b>has a job</b> (Yes / No) and whether the loan was <b>approved</b>. The program reads the rows and finds which question gives more information. Change a row and run again.',
    table: `<table class="t"><tr><th>#</th><th>Income</th><th>Has job</th><th>Approved</th></tr>${[['High','Yes','Yes'],['High','Yes','Yes'],['High','No','Yes'],['High','No','No'],['Low','Yes','Yes'],['Low','Yes','No'],['Low','No','No'],['Low','No','No'],['High','Yes','Yes'],['Low','Yes','Yes']].map((r, i) => `<tr><td>${i + 1}</td><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>`,
    input: '10\nHigh Yes Yes\nHigh Yes Yes\nHigh No Yes\nHigh No No\nLow Yes Yes\nLow Yes No\nLow No No\nLow No No\nHigh Yes Yes\nLow Yes Yes',
    code: `import math

def entropy(labels):
    e = 0
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        e = e - p * math.log2(p)
    return e

def gain(rows, col):
    labels = [r[-1] for r in rows]
    after = 0
    for value in set(r[col] for r in rows):
        part = [r[-1] for r in rows if r[col] == value]
        after = after + len(part) / len(rows) * entropy(part)
    return entropy(labels) - after

n = int(input("Number of applications: "))
rows = []
for i in range(n):
    rows.append(input().split())

g_income = gain(rows, 0)
g_job = gain(rows, 1)
print(f"Gain(Income) = {g_income:.4f}")
print(f"Gain(Job)    = {g_job:.4f}")
print("Ask first:", "Income" if g_income > g_job else "Has a job")`,
    vars: [['n', 'the number of applications', 'first input line: <code>int(input())</code>', '|S| = 10'], ['rows', 'list of rows, each [income, job, approved]', 'n lines, each split at the spaces', 'the table'], ['labels', 'the last column of every row (approved?)', '<code>[r[-1] for r in rows]</code>', '6 Yes, 4 No'], ['col', 'which column we split on', '0 = Income, 1 = Has job', 'A'], ['part', 'the labels of the rows with one value', 'rows where r[col] == value', 'S<sub>v</sub>, e.g. Income = High: 4 Yes, 1 No'], ['after', 'weighted entropy after the split', 'adds len(part) / len(rows) × entropy(part)', 'H(S | A)'], ['g_income, g_job', 'the two gains', 'gain(rows, 0) and gain(rows, 1)', '0.1245 and 0.2564']],
    help: { problem: '10 applications: 6 approved, 4 not. Income: High 4 Yes 1 No, Low 2 Yes 3 No. Has job: Yes 5 Yes 1 No, No 1 Yes 3 No. Find both gains.',
      formulas: [[R`\text{Gain}(S,A) = H(S) - \sum_v \frac{|S_v|}{|S|} H(S_v)`, 'Drop in entropy after splitting on A.']],
      symbols: [['S', 'all 10 applications', '6 Yes, 4 No'], ['Income', 'High: [4, 1] · Low: [2, 3]', ''], ['Has job', 'Yes: [5, 1] · No: [1, 3]', '']],
      steps: [['Before.', R`H([6,4]) = 0.9710`], ['Income groups.', R`H([4,1]) = 0.7219,\ \ H([2,3]) = 0.9710`], ['Gain(Income).', R`0.9710 - (\tfrac{5}{10}0.7219 + \tfrac{5}{10}0.9710) = 0.1245`], ['Job groups.', R`H([5,1]) = 0.6500,\ \ H([1,3]) = 0.8113`], ['Gain(Job).', R`0.9710 - (\tfrac{6}{10}0.6500 + \tfrac{4}{10}0.8113) = 0.2564`]],
      answer: 'Gain(Income) = 0.1245, Gain(Job) = 0.2564: ask "Has a job?" first.' } },
 ],

 predict: [
  { lv: 'b', code: `import math
print(math.log2(8))`, opts: ['3.0', '8', '2.0'], ans: '3.0', why: '2 × 2 × 2 = 8, so log₂ 8 = 3. math.log2 always gives a float, so it prints 3.0.' },
  { lv: 'b', code: `import math
p = 5 / 10
e = -p * math.log2(p) - p * math.log2(p)
print(e)`, opts: ['0.5', '1.0', '0.0'], ans: '1.0', why: 'A 50/50 group: each term is −0.5 × (−1) = 0.5, and 0.5 + 0.5 = 1.0. That is the largest entropy for two classes.' },
  { lv: 'b', code: `import math
def entropy(counts):
    total = sum(counts)
    e = 0
    for c in counts:
        if c > 0:
            p = c / total
            e = e - p * math.log2(p)
    return e
print(entropy([6, 0]))`, opts: ['0.0', '1.0', 'ValueError'], ans: '0.0', why: 'The 0 count is skipped by if c > 0, so there is no log₂ 0 error. For c = 6, p = 1.0 and log₂ 1 = 0, so e = 0.0: a pure group.' },
  { lv: 'a', code: `parts = [(4, 0.0), (4, 1.0)]   # (size, entropy)
n = 8
after = sum(s / n * e for s, e in parts)
print(after)`, opts: ['0.5', '1.0', '0.25'], ans: '0.5', why: 'Weighted average: 4/8 × 0.0 + 4/8 × 1.0 = 0 + 0.5 = 0.5.' },
  { lv: 'a', code: `before = 1.0
after = 4/8 * 0.0 + 4/8 * 0.5
print(round(before - after, 2))`, opts: ['0.25', '0.75', '0.5'], ans: '0.75', why: 'after = 0 + 0.25 = 0.25, so the gain is 1.0 − 0.25 = 0.75.' },
 ],

 numeric: [
  { lv: 'b', q: `A coin lands heads with probability ${tex(R`p = \tfrac18`, false)}. How many <b>bits</b> of surprise does "heads" carry?`, ans: 3, unit: 'bits', hint: 'I(p) = −log₂ p, and 8 = 2³.',
    steps: [['Self-information.', R`I(\tfrac18) = -\log_2\tfrac18 = \log_2 8 = 3`]], answer: '3 bits' },
  { lv: 'b', q: `A group has <b>7 Yes</b> and <b>1 No</b>. Find its entropy ${tex(R`H(S)`, false)}.`, ans: 0.5436, tol: 0.0015, unit: 'bits', hint: 'p_yes = 7/8 = 0.875 and p_no = 1/8. Compute −p log₂ p for each and add.',
    trap: v => Math.abs(v - 0.3768) < 0.002 ? 'That is the answer with natural log (ln). Use log base 2: divide by ln 2.' : '',
    steps: [['Fractions.', R`p_{yes} = \tfrac78 = 0.875,\quad p_{no} = \tfrac18 = 0.125`], ['Terms.', R`-0.875\log_2 0.875 = 0.1686,\quad -0.125\log_2 0.125 = 0.375`], ['Add.', R`H = 0.1686 + 0.375 = 0.5436`]], answer: '0.544 bits' },
  { lv: 'b', q: `A set has 8 examples split equally into <b>4 classes</b> (2, 2, 2, 2). What is its entropy?`, ans: 2, unit: 'bits', hint: 'Each class has p = 1/4. Or use the maximum: log₂ c.',
    steps: [['Each term.', R`-\tfrac14\log_2\tfrac14 = \tfrac14 \times 2 = 0.5`], ['Four equal terms.', R`H = 4 \times 0.5 = 2 = \log_2 4`]], answer: '2 bits' },
  { lv: 'a', q: `Parent set: <b>8 Yes, 8 No</b>. An attribute splits it into <b>[6 Yes, 2 No]</b> and <b>[2 Yes, 6 No]</b>. Find the information gain.`, ans: 0.1887, tol: 0.0015, unit: 'bits', hint: 'H(parent) = 1. Both groups have the same entropy H([6, 2]). Each group has weight 8/16.',
    steps: [['Before.', R`H([8,8]) = 1`], ['Each group.', R`H([6,2]) = -\tfrac68\log_2\tfrac68 - \tfrac28\log_2\tfrac28 = 0.3113 + 0.5 = 0.8113`], ['After.', R`\tfrac{8}{16}(0.8113) + \tfrac{8}{16}(0.8113) = 0.8113`], ['Gain.', R`1 - 0.8113 = 0.1887`]], answer: '0.189 bits' },
  { lv: 'a', q: `In the Play Tennis data, the column <b>Day</b> (D1 … D14) has a different value for every row. What is ${tex(R`\text{Gain}(S, \text{Day})`, false)}?`, ans: 0.9403, tol: 0.0015, unit: 'bits', hint: 'Each day is a group of one example. What is the entropy of a group of one? Then the gain equals H(S).',
    steps: [['Every group is pure.', R`H(S_{D_k}) = 0 \text{ for all 14 days}`], ['After.', R`H(S\mid \text{Day}) = \textstyle\sum \tfrac{1}{14}\cdot 0 = 0`], ['Gain.', R`0.9403 - 0 = 0.9403`]], answer: '0.940 bits: the maximum possible, which shows the bias of information gain' },
  { lv: 'a', q: `What is the <b>largest possible entropy</b> of a set with <b>3 classes</b>?`, ans: 1.585, tol: 0.0015, unit: 'bits', hint: 'The maximum is reached when the classes are equally likely: log₂ c.',
    steps: [['Equal classes.', R`p_1 = p_2 = p_3 = \tfrac13`], ['Entropy.', R`H = 3 \times \left(-\tfrac13 \log_2 \tfrac13\right) = \log_2 3 = 1.585`]], answer: '1.585 bits' },
 ],

 tryit: [
  { label: 'Basic', title: 'Entropy in one line', task: 'A group has 3 Yes and 1 No. The fractions are given. Write one line that stores the entropy in <code>e</code>, so the program prints <code>Entropy = 0.811</code>.',
    starter: `import math
p_yes = 3 / 4
p_no = 1 / 4
# e = ...

print(f"Entropy = {e:.3f}")`, input: '', tests: [['prints Entropy = 0.811', /Entropy\s*=\s*0\.811\b/], ['the variable e is 0.811', 'abs(e - 0.8113) < 0.001']],
    hint: 'e = -p_yes * math.log2(p_yes) - p_no * math.log2(p_no)',
    sol: `import math
p_yes = 3 / 4
p_no = 1 / 4
e = -p_yes * math.log2(p_yes) - p_no * math.log2(p_no)
print(f"Entropy = {e:.3f}")` },
  { label: 'Basic', title: 'An entropy function for any classes', task: 'Complete the function <code>entropy(counts)</code> so it works for <b>any number of classes</b> and for counts that are 0. The checks call your function with <code>[9, 5]</code>, <code>[4, 0]</code> and <code>[1, 1, 1, 1]</code>.',
    starter: `import math

def entropy(counts):
    total = sum(counts)
    e = 0
    # add -p * log2(p) for every class with a count above 0

    return e

print(entropy([9, 5]))`, input: '', tests: [['entropy([9, 5]) is 0.940', 'abs(entropy([9, 5]) - 0.9403) < 0.001'], ['entropy([4, 0]) is 0 (no error)', 'entropy([4, 0]) == 0'], ['entropy([1, 1, 1, 1]) is 2.0 (4 equal classes)', 'abs(entropy([1, 1, 1, 1]) - 2) < 1e-9']],
    hint: 'for c in counts: → if c &gt; 0: → p = c / total → e = e - p * math.log2(p)',
    sol: `${ENTROPY_PY}

print(entropy([9, 5]))` },
  { label: 'Basic', title: 'Count the labels', task: 'Count the labels in the list with a <b>dictionary</b> called <code>counts</code> (label → how many), then print it. It should hold <code>{\'yes\': 6, \'no\': 2}</code>.',
    starter: `labels = ["yes", "no", "yes", "yes", "no", "yes", "yes", "yes"]
counts = {}
# count every label

print(counts)`, input: '', tests: [["counts is {'yes': 6, 'no': 2}", "counts == {'yes': 6, 'no': 2}"], ['prints the dictionary', /'yes':\s*6/]],
    hint: 'for lab in labels: counts[lab] = counts.get(lab, 0) + 1',
    sol: `labels = ["yes", "no", "yes", "yes", "no", "yes", "yes", "yes"]
counts = {}
for lab in labels:
    counts[lab] = counts.get(lab, 0) + 1
print(counts)` },
  { label: 'Challenge', title: 'Information gain of a split', task: 'Write <code>gain(parent, groups)</code>: <code>parent</code> is a list of class counts, <code>groups</code> is a list of such lists. Return the information gain. The checks call it for Outlook (0.247), Wind (0.048) and a perfect split (gain = H(parent) = 1).',
    starter: `${ENTROPY_PY}

def gain(parent, groups):
    # entropy before - weighted entropy of the groups
    pass

print(round(gain([9, 5], [[2, 3], [4, 0], [3, 2]]), 3))`, input: '', tests: [['Outlook: gain([9,5], [[2,3],[4,0],[3,2]]) = 0.247', 'abs(gain([9, 5], [[2, 3], [4, 0], [3, 2]]) - 0.2467) < 0.001'], ['Wind: gain([9,5], [[6,2],[3,3]]) = 0.048', 'abs(gain([9, 5], [[6, 2], [3, 3]]) - 0.0481) < 0.001'], ['perfect split: gain([4,4], [[4,0],[0,4]]) = 1', 'abs(gain([4, 4], [[4, 0], [0, 4]]) - 1) < 1e-9']],
    hint: 'n = sum(parent); after = 0; for g in groups: after = after + sum(g) / n * entropy(g); return entropy(parent) - after',
    sol: `${ENTROPY_PY}

def gain(parent, groups):
    n = sum(parent)
    after = 0
    for g in groups:
        after = after + sum(g) / n * entropy(g)
    return entropy(parent) - after

print(round(gain([9, 5], [[2, 3], [4, 0], [3, 2]]), 3))` },
  { label: 'Challenge', title: 'Entropy of typed labels', task: 'Read <b>one line of labels</b> with <code>input()</code> (any words, separated by spaces). Print the entropy with 3 decimals as <code>Entropy = …</code>. The test input is <code>cat dog cat cat</code>; a second check uses <code>a b c</code> (3 equal classes → 1.585).',
    starter: `import math

labels = input().split()
# count the labels, then find the entropy

`, input: 'cat dog cat cat', tests: [['prints Entropy = 0.811 for "cat dog cat cat"', /Entropy\s*=\s*0\.811\b/], ['prints Entropy = 1.585 for "a b c"', /Entropy\s*=\s*1\.585\b/, 'a b c']],
    hint: 'Count with a dictionary, then for each label: p = counts[lab] / len(labels); e = e - p * math.log2(p). Print with f"Entropy = {e:.3f}".',
    sol: `import math

labels = input().split()
counts = {}
for lab in labels:
    counts[lab] = counts.get(lab, 0) + 1
e = 0
for lab in counts:
    p = counts[lab] / len(labels)
    e = e - p * math.log2(p)
print(f"Entropy = {e:.3f}")` },
  { label: 'Real-world', title: 'Spam filter', story: 'A mail service has 20 emails: <b>8 spam</b> and <b>12 normal</b> ("ham"). 7 emails contain the word <b>"free"</b> (6 spam, 1 ham); 13 do not (2 spam, 11 ham). How much does checking for "free" tell us?',
    table: `<table class="t"><tr><th>Group</th><th>Spam</th><th>Ham</th><th>Total</th></tr><tr><td>All emails</td><td>8</td><td>12</td><td>20</td></tr><tr><td>Contains "free"</td><td>6</td><td>1</td><td>7</td></tr><tr><td>No "free"</td><td>2</td><td>11</td><td>13</td></tr></table>`,
    task: 'Write a program that <b>reads 3 lines</b>, each with two numbers <code>spam ham</code>: all emails, emails <b>with</b> the word, emails <b>without</b> it. Print the information gain as <code>Gain = …</code> with 3 decimals. (By hand: H = 0.971, after = 0.610, gain = 0.361.)',
    starter: `${ENTROPY_PY}

parent = [int(x) for x in input().split()]    # all emails: spam ham
with_w = [int(x) for x in input().split()]    # emails with the word
without = [int(x) for x in input().split()]   # emails without it
# gain = entropy(parent) - weighted entropy of the two groups

`, input: '8 12\n6 1\n2 11',
    tests: [['Given input: prints Gain = 0.361', /Gain\s*=\s*0\.361\b/], ['Other input (the Wind split 9 5 / 6 2 / 3 3): Gain = 0.048', /Gain\s*=\s*0\.048\b/, '9 5\n6 2\n3 3']],
    hint: 'n = sum(parent); after = sum(with_w) / n * entropy(with_w) + sum(without) / n * entropy(without); print(f"Gain = {entropy(parent) - after:.3f}")',
    sol: `${ENTROPY_PY}

parent = [int(x) for x in input().split()]
with_w = [int(x) for x in input().split()]
without = [int(x) for x in input().split()]
n = sum(parent)
after = sum(with_w) / n * entropy(with_w) + sum(without) / n * entropy(without)
print(f"Gain = {entropy(parent) - after:.3f}")` },
  { label: 'Real-world', title: 'Exam results', story: 'A teacher recorded 8 students: did they <b>study more than 2 hours</b>, did they <b>sleep well</b>, and did they <b>pass</b>? Which attribute would a decision tree put at the root?',
    table: `<table class="t"><tr><th>#</th><th>Studied</th><th>Slept</th><th>Result</th></tr>${[['yes','yes','pass'],['yes','no','pass'],['yes','yes','pass'],['no','yes','pass'],['no','no','fail'],['yes','no','pass'],['no','yes','fail'],['no','no','fail']].map((r, i) => `<tr><td>${i + 1}</td><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>`,
    task: 'Write a program that reads <b>n</b>, then n lines <code>studied slept result</code>. Print <code>Gain(Studied) = …</code>, <code>Gain(Slept) = …</code> (3 decimals) and <code>Best: …</code> with the attribute that has the larger gain.',
    starter: `import math

def entropy(labels):
    e = 0
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        e = e - p * math.log2(p)
    return e

n = int(input())
rows = []
for i in range(n):
    rows.append(input().split())     # e.g. ['yes', 'no', 'pass']

# write gain(rows, col), then print both gains and the best attribute

`, input: '8\nyes yes pass\nyes no pass\nyes yes pass\nno yes pass\nno no fail\nyes no pass\nno yes fail\nno no fail',
    tests: [['Given input: Gain(Studied) = 0.549', /Studied\)?\s*=\s*0\.549\b/], ['Given input: Gain(Slept) = 0.049', /Slept\)?\s*=\s*0\.049\b/], ['Given input: Best: Studied', /Best[^\n]*Studied/i], ['Other input (sleep decides): Best: Slept', /Best[^\n]*Slept/i, '4\nyes yes pass\nno yes pass\nyes no fail\nno no fail']],
    hint: 'gain(rows, col): labels = [r[2] for r in rows]; for each value in set(r[col] for r in rows): part = [r[2] for r in rows if r[col] == value]; after += len(part) / len(rows) * entropy(part). Return entropy(labels) - after.',
    sol: `import math

def entropy(labels):
    e = 0
    for lab in set(labels):
        p = labels.count(lab) / len(labels)
        e = e - p * math.log2(p)
    return e

def gain(rows, col):
    labels = [r[2] for r in rows]
    after = 0
    for value in set(r[col] for r in rows):
        part = [r[2] for r in rows if r[col] == value]
        after = after + len(part) / len(rows) * entropy(part)
    return entropy(labels) - after

n = int(input())
rows = []
for i in range(n):
    rows.append(input().split())
g1 = gain(rows, 0)
g2 = gain(rows, 1)
print(f"Gain(Studied) = {g1:.3f}")
print(f"Gain(Slept) = {g2:.3f}")
print("Best:", "Studied" if g1 > g2 else "Slept")` },
 ],

 exam: {
  partA: [
   { q: 'Define entropy. What does it measure in a decision tree?', co: 'CO1', k: 'K1',
     a: `Entropy of a set S with c classes is ${T(R`H(S) = -\sum_{i=1}^{c} p_i \log_2 p_i`)}, where ${T(R`p_i`)} is the fraction of S in class i. It measures the <b>impurity</b> (uncertainty) of S in bits: 0 for a pure set, maximum ${T(R`\log_2 c`)} when all classes are equal.` },
   { q: 'Define information gain.', co: 'CO1', k: 'K1',
     a: `${T(R`\text{Gain}(S,A) = H(S) - \sum_{v} \frac{|S_v|}{|S|} H(S_v)`)}: the expected reduction in entropy of S caused by partitioning it on attribute A. ID3 selects the attribute with the highest gain.` },
   { q: 'Find the entropy of a set with 9 positive and 5 negative examples.', co: 'CO1', k: 'K3',
     a: `${T(R`H = -\tfrac{9}{14}\log_2\tfrac{9}{14} - \tfrac{5}{14}\log_2\tfrac{5}{14} = 0.4098 + 0.5305 = 0.940`)} bits.` },
   { q: 'What are the minimum and maximum values of entropy for a two-class problem? When does each occur?', co: 'CO1', k: 'K2',
     a: 'Minimum 0, when all examples belong to one class (pure). Maximum 1 bit, when the two classes are equally likely (p = ½).' },
   { q: 'State one limitation of information gain and its remedy.', co: 'CO1', k: 'K2',
     a: 'It is biased towards attributes with many distinct values (an ID or Date column gives pure groups of one and maximum gain, yet cannot generalise). C4.5 uses the <b>gain ratio</b> = Gain / SplitInformation to correct this.' },
   { q: 'What is self-information (surprise)? Find the surprise of an event with probability 1/4.', co: 'CO1', k: 'K3',
     a: `Self-information ${T(R`I(p) = -\log_2 p`)} is the information (surprise) gained when an outcome of probability p occurs. ${T(R`I(\tfrac14) = -\log_2\tfrac14 = \log_2 4 = 2`)} bits.` },
   { q: 'Why is log base 2 used in entropy? What is the unit?', co: 'CO1', k: 'K2',
     a: 'With base 2 the information is measured in <b>bits</b>: one fair binary choice (a coin toss, p = ½) carries exactly 1 bit. With the natural log the unit is nats (1 nat = 1.443 bits).' },
   { q: 'What is the entropy of a pure node? Why do we take 0·log₂0 = 0?', co: 'CO1', k: 'K2',
     a: `A pure node has entropy 0: one class has p = 1 and ${T(R`-1\cdot\log_2 1 = 0`)}. For the empty classes, ${T(R`\lim_{p\to0^+} p\log_2 p = 0`)} (L'Hôpital's rule), so the term 0·log₂0 is taken as 0.` },
   { q: 'What is the maximum entropy of a set with 4 classes? When is it reached?', co: 'CO1', k: 'K3',
     a: `${T(R`H_{max} = \log_2 4 = 2`)} bits, reached when all four classes are equally likely (each p = ¼).` },
   { q: 'Find the entropy of a node with 3 positive and 1 negative example.', co: 'CO1', k: 'K3',
     a: `${T(R`H = -\tfrac34\log_2\tfrac34 - \tfrac14\log_2\tfrac14 = 0.311 + 0.5 = 0.811`)} bits.` },
   { q: 'What is conditional entropy H(S | A)?', co: 'CO1', k: 'K2',
     a: `${T(R`H(S\mid A) = \sum_v \frac{|S_v|}{|S|}H(S_v)`)}: the expected entropy of the class that remains after the value of attribute A is known. It is the weighted average of the entropies of the subsets.` },
   { q: 'Why are the subset entropies weighted by |S_v| / |S| in information gain?', co: 'CO1', k: 'K2',
     a: '|S_v| / |S| is the probability that an example falls into subset S_v. Weighting gives the expected entropy after the split; without it a subset of 1 example would count as much as a subset of 100.' },
   { q: 'Can information gain be negative? Justify.', co: 'CO1', k: 'K2',
     a: `No. Entropy is concave, so (Jensen's inequality) the entropy of the parent is at least the weighted average of the child entropies: ${T(R`H(S) \ge H(S\mid A)`)}, hence ${T(R`\text{Gain} \ge 0`)}.` },
   { q: 'When is the information gain of an attribute equal to H(S)?', co: 'CO1', k: 'K2',
     a: `When every subset S_v is pure: then ${T(R`H(S\mid A) = 0`)} and ${T(R`\text{Gain}(S,A) = H(S)`)}, the largest possible gain.` },
   { q: 'A node [4+, 2−] is split into [2+, 1−] and [2+, 1−]. Find the gain and interpret it.', co: 'CO1', k: 'K3',
     a: `Both children have the same class proportions as the parent, so ${T(R`H(S\mid A) = \tfrac36(0.918) + \tfrac36(0.918) = 0.918 = H(S)`)} and the gain is <b>0</b>: the attribute gives no information about the class.` },
   { q: 'The entropy of a set is 0.6518 nats. Convert it to bits.', co: 'CO1', k: 'K3',
     a: `${T(R`H_{bits} = \frac{H_{nats}}{\ln 2} = \frac{0.6518}{0.6931} = 0.940`)} bits.` },
   { q: 'What is impurity? Name two impurity measures used in decision trees.', co: 'CO1', k: 'K1',
     a: 'Impurity is how mixed the class labels in a node are (0 for a pure node). Measures: <b>entropy</b> (ID3, C4.5) and the <b>Gini index</b> (CART). Misclassification error is a third.' },
   { q: 'How does ID3 choose the attribute at each node?', co: 'CO1', k: 'K2',
     a: 'It computes the information gain of every attribute not yet used on the path and selects the attribute with the <b>highest gain</b>; one branch is created for each of its values, and the process repeats on each subset.' },
   { q: 'Given H(S) = 0.940 and H(S | Outlook) = 0.694, find Gain(S, Outlook).', co: 'CO1', k: 'K3',
     a: `${T(R`\text{Gain} = 0.940 - 0.694 = 0.246`)} bits (0.247 if 4 decimal places are kept).` },
   { q: 'Differentiate entropy and information gain.', co: 'CO1', k: 'K2',
     a: '<b>Entropy</b> measures the impurity of one set (a property of a node). <b>Information gain</b> measures the drop in entropy caused by splitting a set on an attribute (a property of a split). ID3 uses entropy to compute gain, and gain to choose the attribute.' },
  ],
  partB: [
   { q: 'For the Play Tennis training data (14 days; attributes Outlook, Temperature, Humidity, Wind; target PlayTennis: 9 Yes, 5 No), compute the information gain of every attribute and determine the root node of the decision tree built by ID3. Draw the first level of the tree.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Entropy of S</b> <span class="mk">2 marks</span> ${tex(R`H(S) = -\tfrac{9}{14}\log_2\tfrac{9}{14} - \tfrac{5}{14}\log_2\tfrac{5}{14} = 0.9403`)}</li>
       <li><b>Outlook</b> (Sunny [2+,3−], Overcast [4+,0−], Rain [3+,2−]) <span class="mk">3 marks</span> ${tex(R`H_{Sunny} = H_{Rain} = 0.9710,\ H_{Overcast} = 0`)}${tex(R`\text{Gain} = 0.9403 - \left(\tfrac{5}{14}0.9710 + \tfrac{4}{14}0 + \tfrac{5}{14}0.9710\right) = 0.9403 - 0.6935 = 0.2467`)}</li>
       <li><b>Humidity</b> (High [3+,4−], Normal [6+,1−]) <span class="mk">2 marks</span> ${tex(R`\text{Gain} = 0.9403 - \left(\tfrac{7}{14}0.9852 + \tfrac{7}{14}0.5917\right) = 0.1518`)}</li>
       <li><b>Wind</b> (Weak [6+,2−], Strong [3+,3−]) <span class="mk">2 marks</span> ${tex(R`\text{Gain} = 0.9403 - \left(\tfrac{8}{14}0.8113 + \tfrac{6}{14}1.0\right) = 0.0481`)}</li>
       <li><b>Temperature</b> (Hot [2+,2−], Mild [4+,2−], Cool [3+,1−]) <span class="mk">2 marks</span> ${tex(R`\text{Gain} = 0.9403 - \left(\tfrac{4}{14}1.0 + \tfrac{6}{14}0.9183 + \tfrac{4}{14}0.8113\right) = 0.0292`)}</li>
       <li><b>Decision and tree</b> <span class="mk">2 marks</span> Outlook has the highest gain (0.247 &gt; 0.152 &gt; 0.048 &gt; 0.029), so it is the root. Overcast → leaf <b>Yes</b> (pure). Sunny and Rain → repeat ID3 on their subsets.
         <div class="tree"><div class="tnode">Outlook</div><div class="tkids"><div class="tbranch"><span class="elab">Sunny</span><div class="tnode leaf" style="border-style:dashed">? [2+,3−]</div></div><div class="tbranch"><span class="elab">Overcast</span><div class="tnode leaf yes">Yes</div></div><div class="tbranch"><span class="elab">Rain</span><div class="tnode leaf" style="border-style:dashed">? [3+,2−]</div></div></div></div></li></ol>` },
   { q: 'Define entropy as the expected self-information. Show that for a two-class problem the entropy is maximum when both classes are equally likely, and find the maximum value. Hence explain information gain and its use in attribute selection.', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol>
       <li><b>Self-information</b> <span class="mk">2 marks</span> An outcome of probability p carries ${T(R`I(p) = -\log_2 p`)} bits: I(1) = 0, I grows as p falls, and I(pq) = I(p) + I(q) for independent events (only the logarithm has this property).</li>
       <li><b>Entropy</b> <span class="mk">2 marks</span> Expected self-information: ${tex(R`H(S) = \sum_i p_i I(p_i) = -\sum_i p_i\log_2 p_i`)} with ${T(R`0\log_2 0 = 0`)} (since ${T(R`\lim_{p\to0} p\log p = 0`)}).</li>
       <li><b>Maximum for two classes</b> <span class="mk">4 marks</span> ${tex(R`H(p) = -p\log_2 p - (1-p)\log_2(1-p)`)}${tex(R`H'(p) = \log_2\frac{1-p}{p} = 0 \Rightarrow p = \tfrac12`)}${tex(R`H''(p) = -\frac{1}{\ln 2}\Big(\frac1p + \frac{1}{1-p}\Big) < 0 \Rightarrow \text{maximum},\quad H(\tfrac12) = 1 \text{ bit}`)}</li>
       <li><b>Information gain</b> <span class="mk">3 marks</span> ${tex(R`\text{Gain}(S,A) = H(S) - \sum_v \frac{|S_v|}{|S|}H(S_v)`)} The weights |S_v|/|S| are the probabilities of each branch, so the second term is the expected entropy after the split. Gain ≥ 0 (concavity of H), and Gain = H(S) when every branch is pure.</li>
       <li><b>Use in ID3</b> <span class="mk">2 marks</span> At each node compute the gain of every remaining attribute, choose the largest, create a branch for each value and recurse until the subsets are pure or no attributes remain. Example: Play Tennis root = Outlook (gain 0.247). Limitation: bias to many-valued attributes → gain ratio (C4.5).</li></ol>` },
   { q: 'Explain self-information with its three required properties and derive I(p) = −log₂ p. Compute the self-information of the outcomes 1, 7/8, 1/2 and 1/8, and interpret the results. Use them to compute the entropy of a bag with 7 green and 1 red ball.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Properties</b> <span class="mk">3 marks</span> (i) a certain event gives no information: I(1) = 0; (ii) I decreases as p increases; (iii) independent events add: I(pq) = I(p) + I(q).</li>
       <li><b>Derivation</b> <span class="mk">3 marks</span> Property (iii) turns products into sums, which only the logarithm does: ${T(R`I(p) = -k\log p`)}, with the minus sign so that I ≥ 0 for p ≤ 1. Choosing base 2 and k = 1 gives bits: ${T(R`I(p) = -\log_2 p`)}, and ${T(R`I(\tfrac12) = 1`)} bit.</li>
       <li><b>Values</b> <span class="mk">3 marks</span> ${tex(R`I(1) = 0,\quad I(\tfrac78) = 0.193,\quad I(\tfrac12) = 1,\quad I(\tfrac18) = 3 \text{ bits}`)} A certain outcome tells nothing; a rare outcome (1/8) tells as much as 3 fair coin tosses.</li>
       <li><b>Entropy of the bag</b> <span class="mk">3 marks</span> ${tex(R`H = \tfrac78 I(\tfrac78) + \tfrac18 I(\tfrac18) = 0.875(0.193) + 0.125(3) = 0.1686 + 0.375 = 0.544 \text{ bits}`)}</li>
       <li><b>Interpretation</b> <span class="mk">1 mark</span> The bag is mostly green, so the average surprise (0.544) is well below the maximum of 1 bit.</li></ol>` },
   { q: 'A bank has 10 past loan applications (Income: High/Low; Has job: Yes/No; Approved: Yes/No). Income: High [4 Yes, 1 No], Low [2 Yes, 3 No]. Has job: Yes [5 Yes, 1 No], No [1 Yes, 3 No]. Find the root node using information gain. Then find the best attribute in the "Has job = Yes" branch, given that branch splits by Income into High [3 Yes, 0 No] and Low [2 Yes, 1 No].', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Entropy of S</b> [6 Yes, 4 No] <span class="mk">2 marks</span> ${tex(R`H(S) = -0.6\log_2 0.6 - 0.4\log_2 0.4 = 0.9710`)}</li>
       <li><b>Gain(Income)</b> <span class="mk">3 marks</span> ${tex(R`H([4,1]) = 0.7219,\ H([2,3]) = 0.9710`)}${tex(R`\text{Gain} = 0.9710 - (0.5 \times 0.7219 + 0.5 \times 0.9710) = 0.1245`)}</li>
       <li><b>Gain(Job)</b> <span class="mk">3 marks</span> ${tex(R`H([5,1]) = 0.6500,\ H([1,3]) = 0.8113`)}${tex(R`\text{Gain} = 0.9710 - (0.6 \times 0.6500 + 0.4 \times 0.8113) = 0.2564`)}</li>
       <li><b>Root</b> <span class="mk">1 mark</span> 0.2564 &gt; 0.1245, so <b>Has job</b> is the root.</li>
       <li><b>Second level (Job = Yes, [5, 1])</b> <span class="mk">3 marks</span> ${tex(R`\text{Gain}(\text{Income}) = 0.6500 - \left(\tfrac36(0) + \tfrac36(0.9183)\right) = 0.1909`)} Income is the only remaining attribute and its gain is positive, so it is used: High → <b>Approve</b> (pure), Low → mostly Approve [2, 1].</li>
       <li><b>Tree</b> <span class="mk">1 mark</span> Has job? → Yes: Income? (High → Approve, Low → Approve [2:1]); No: mostly Reject [1:3].</li></ol>` },
   { q: 'A spam filter has 20 emails (8 spam, 12 ham). The word "free" appears in 7 emails (6 spam, 1 ham); the word "meeting" appears in 7 emails (1 spam, 6 ham). Compute the information gain of each word and state which word is the better first test. Explain why the gains differ although both words appear in 7 emails.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Entropy of S</b> <span class="mk">2 marks</span> ${tex(R`H([8,12]) = -0.4\log_2 0.4 - 0.6\log_2 0.6 = 0.9710`)}</li>
       <li><b>"free"</b>: with [6,1], without [2,11] <span class="mk">4 marks</span> ${tex(R`H([6,1]) = 0.5917,\quad H([2,11]) = 0.6194`)}${tex(R`H(S\mid\text{free}) = \tfrac{7}{20}(0.5917) + \tfrac{13}{20}(0.6194) = 0.6097`)}${tex(R`\text{Gain} = 0.9710 - 0.6097 = 0.3613`)}</li>
       <li><b>"meeting"</b>: with [1,6], without [7,6] <span class="mk">4 marks</span> ${tex(R`H([1,6]) = 0.5917,\quad H([7,6]) = 0.9957`)}${tex(R`H(S\mid\text{meeting}) = \tfrac{7}{20}(0.5917) + \tfrac{13}{20}(0.9957) = 0.8543`)}${tex(R`\text{Gain} = 0.9710 - 0.8543 = 0.1166`)}</li>
       <li><b>Decision</b> <span class="mk">1 mark</span> "free" (0.361) is the better first test.</li>
       <li><b>Why</b> <span class="mk">2 marks</span> Both "with" groups are equally pure (0.592), but the large "without" group (13 emails, weight 0.65) is nearly pure for "free" [2, 11] and nearly 50/50 for "meeting" [7, 6]. The gain depends on the purity of <b>all</b> branches, weighted by size.</li></ol>` },
   { q: 'Explain why information gain is biased towards attributes with many values, using the attribute Day (D1 … D14) of the Play Tennis data. Compute Gain(Day). Define split information and gain ratio, and compute the gain ratio of Day and of Outlook. Which attribute does C4.5 prefer?', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Bias</b> <span class="mk">3 marks</span> An attribute with many distinct values splits S into many small subsets, which tend to be pure just by chance. In the extreme (an ID), every subset has one example and entropy 0, so the gain is maximal, but the tree cannot classify unseen examples (overfitting).</li>
       <li><b>Gain(Day)</b> <span class="mk">2 marks</span> ${tex(R`H(S\mid\text{Day}) = \sum_{d=1}^{14}\tfrac{1}{14}\cdot 0 = 0 \Rightarrow \text{Gain(Day)} = 0.9403`)}</li>
       <li><b>Definitions</b> <span class="mk">3 marks</span> ${tex(R`\text{SplitInfo}(S,A) = -\sum_v \frac{|S_v|}{|S|}\log_2\frac{|S_v|}{|S|},\qquad \text{GainRatio}(S,A) = \frac{\text{Gain}(S,A)}{\text{SplitInfo}(S,A)}`)} SplitInfo is the entropy of the group sizes: it is large when A has many equal-sized values.</li>
       <li><b>Day</b> <span class="mk">2 marks</span> ${tex(R`\text{SplitInfo} = \log_2 14 = 3.8074,\quad \text{GainRatio} = \tfrac{0.9403}{3.8074} = 0.2470`)}</li>
       <li><b>Outlook</b> (sizes 5, 4, 5) <span class="mk">2 marks</span> ${tex(R`\text{SplitInfo} = H([5,4,5]) = 1.5774,\quad \text{GainRatio} = \tfrac{0.2467}{1.5774} = 0.1564`)}</li>
       <li><b>Conclusion</b> <span class="mk">1 mark</span> The ratio cuts Day from 0.940 to 0.247. C4.5 also only considers attributes with at least average gain and removes ID-like attributes in practice; the gain ratio is the standard remedy for the bias.</li></ol>` },
   { q: 'A fruit dataset has 10 examples: 5 Apple, 3 Orange, 2 Banana. (a) Find its entropy and the maximum possible entropy for 3 classes. (b) The attribute Size splits it into Big [1 Apple, 3 Orange, 0 Banana] and Small [4 Apple, 0 Orange, 2 Banana]. Find Gain(S, Size). (c) Prove that 0 ≤ H(S) ≤ log₂ c.', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>(a) Entropy</b> <span class="mk">3 marks</span> ${tex(R`H = -0.5\log_2 0.5 - 0.3\log_2 0.3 - 0.2\log_2 0.2 = 0.5 + 0.5211 + 0.4644 = 1.4855`)}${tex(R`H_{max} = \log_2 3 = 1.585`)}</li>
       <li><b>(b) Big</b> [1, 3, 0] <span class="mk">2 marks</span> ${tex(R`H = -\tfrac14\log_2\tfrac14 - \tfrac34\log_2\tfrac34 = 0.8113`)}</li>
       <li><b>Small</b> [4, 0, 2] <span class="mk">2 marks</span> ${tex(R`H = -\tfrac46\log_2\tfrac46 - \tfrac26\log_2\tfrac26 = 0.9183`)}</li>
       <li><b>Gain</b> <span class="mk">2 marks</span> ${tex(R`\text{Gain} = 1.4855 - \left(\tfrac{4}{10}0.8113 + \tfrac{6}{10}0.9183\right) = 1.4855 - 0.8755 = 0.6100`)}</li>
       <li><b>(c) Lower bound</b> <span class="mk">1 mark</span> Each term ${T(R`-p_i\log_2 p_i \ge 0`)} because ${T(R`0 \le p_i \le 1`)}, so H ≥ 0; equality only when one p_i = 1 (pure).</li>
       <li><b>Upper bound</b> <span class="mk">3 marks</span> ${T(R`\log_2`)} is concave, so by Jensen's inequality ${tex(R`H = \sum_i p_i\log_2\frac{1}{p_i} \le \log_2\Big(\sum_i p_i\cdot\frac{1}{p_i}\Big) = \log_2 c`)} with equality when all ${T(R`p_i = 1/c`)}.</li></ol>` },
   { q: 'A teacher recorded 8 students: Studied (yes/no), Slept well (yes/no), Result (pass/fail). Studied: yes [4 pass, 0 fail], no [1 pass, 3 fail]. Slept: yes [3 pass, 1 fail], no [2 pass, 2 fail]. Build the decision tree using ID3 to two levels, given that among the students who did not study, Slept = yes gives [1 pass, 1 fail] and Slept = no gives [0 pass, 2 fail].', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Entropy of S</b> [5 pass, 3 fail] <span class="mk">2 marks</span> ${tex(R`H(S) = -\tfrac58\log_2\tfrac58 - \tfrac38\log_2\tfrac38 = 0.9544`)}</li>
       <li><b>Gain(Studied)</b> <span class="mk">3 marks</span> ${tex(R`H([4,0]) = 0,\ H([1,3]) = 0.8113`)}${tex(R`\text{Gain} = 0.9544 - \left(\tfrac48(0) + \tfrac48(0.8113)\right) = 0.5488`)}</li>
       <li><b>Gain(Slept)</b> <span class="mk">3 marks</span> ${tex(R`H([3,1]) = 0.8113,\ H([2,2]) = 1`)}${tex(R`\text{Gain} = 0.9544 - \left(\tfrac48(0.8113) + \tfrac48(1)\right) = 0.0488`)}</li>
       <li><b>Root</b> <span class="mk">1 mark</span> Studied (0.549 &gt; 0.049). Studied = yes → leaf <b>Pass</b> (pure).</li>
       <li><b>Level 2, Studied = no</b> [1, 3] <span class="mk">3 marks</span> ${tex(R`\text{Gain}(\text{Slept}) = 0.8113 - \left(\tfrac24(1) + \tfrac24(0)\right) = 0.3113`)} Slept = no → <b>Fail</b> (pure); Slept = yes → [1, 1], no attributes left → majority / tie (label by the parent majority: Fail).</li>
       <li><b>Tree</b> <span class="mk">1 mark</span> Studied? yes → Pass; no → Slept? (no → Fail, yes → Fail [1:1]).</li></ol>` },
   { q: 'Define conditional entropy H(S | A). Prove that information gain is never negative, and state when it is zero and when it is maximum. Illustrate with (i) a parent [8+, 8−] split into [6+, 2−] and [2+, 6−], and (ii) a parent [4+, 2−] split into [2+, 1−] and [2+, 1−].', marks: 13, co: 'CO1', k: 'K2',
     a: `<ol>
       <li><b>Definition</b> <span class="mk">2 marks</span> ${tex(R`H(S\mid A) = \sum_v P(A=v)\,H(S\mid A = v) = \sum_v \frac{|S_v|}{|S|}H(S_v)`)} the expected class entropy once A is known.</li>
       <li><b>Proof that Gain ≥ 0</b> <span class="mk">4 marks</span> Let ${T(R`\mathbf{p}_v`)} be the class distribution in S_v and ${T(R`w_v = |S_v|/|S|`)}. The parent distribution is the mixture ${T(R`\mathbf{p} = \sum_v w_v\mathbf{p}_v`)}. H is concave, so by Jensen's inequality ${tex(R`H\Big(\sum_v w_v\mathbf{p}_v\Big) \ge \sum_v w_v H(\mathbf{p}_v) \;\Rightarrow\; H(S) \ge H(S\mid A) \;\Rightarrow\; \text{Gain} \ge 0`)}</li>
       <li><b>Zero and maximum</b> <span class="mk">2 marks</span> Gain = 0 when every subset has the same class proportions as the parent (A is independent of the class). Gain = H(S) (maximum) when every subset is pure.</li>
       <li><b>(i)</b> <span class="mk">3 marks</span> ${tex(R`H([8,8]) = 1,\quad H([6,2]) = H([2,6]) = 0.8113`)}${tex(R`\text{Gain} = 1 - (0.5 \times 0.8113 + 0.5 \times 0.8113) = 0.1887`)}</li>
       <li><b>(ii)</b> <span class="mk">2 marks</span> ${tex(R`H([4,2]) = H([2,1]) = 0.9183 \Rightarrow \text{Gain} = 0.9183 - 0.9183 = 0`)} The split keeps the proportions 2:1, so it gives no information.</li></ol>` },
   { q: 'Write a Python program (or algorithm) that computes the entropy of a list of class counts and the information gain of a split. Explain each step, and trace it for the Wind attribute of the Play Tennis data (Weak [6+, 2−], Strong [3+, 3−]).', marks: 13, co: 'CO1', k: 'K3',
     a: `<ol>
       <li><b>Program</b> <span class="mk">4 marks</span><pre class="cb">import math

def entropy(counts):
    total = sum(counts)
    e = 0
    for c in counts:
        if c > 0:                 # 0 * log 0 = 0: skip
            p = c / total
            e = e - p * math.log2(p)
    return e

def gain(parent, groups):
    n = sum(parent)
    after = 0
    for g in groups:
        after = after + sum(g) / n * entropy(g)
    return entropy(parent) - after

print(gain([9, 5], [[6, 2], [3, 3]]))</pre></li>
       <li><b>Explanation</b> <span class="mk">3 marks</span> entropy: total = |S|; one term −p log₂ p per non-empty class, summed in e. gain: after accumulates the weighted entropy ${T(R`\sum \frac{|S_v|}{|S|}H(S_v)`)}; the result is H(parent) − after.</li>
       <li><b>Trace: entropy([9, 5])</b> <span class="mk">2 marks</span> total = 14; c = 9: p = 0.6429, e = 0.4098; c = 5: p = 0.3571, e = 0.9403.</li>
       <li><b>Trace: gain</b> <span class="mk">3 marks</span> n = 14, after = 0; g = [6, 2]: ${T(R`\text{after} = \tfrac{8}{14}(0.8113) = 0.4636`)}; g = [3, 3]: ${T(R`\text{after} = 0.4636 + \tfrac{6}{14}(1) = 0.8922`)}; return ${T(R`0.9403 - 0.8922 = 0.0481`)}.</li>
       <li><b>Output</b> <span class="mk">1 mark</span> 0.0481…: Wind is a weak attribute (compare Outlook 0.247).</li></ol>` },
  ],
 },

 anims: {
  /* NEW WORD: surprise. Pick a ball → its chance p → its surprise I(p) on a meter and on the graph */
  surprise(el){
    const lines = ['<b>Surprise</b> = how unexpected an outcome is', T(R`p = \frac{\text{balls of that colour}}{\text{all balls}}`), T(R`I(p) = -\log_2 p \quad \text{(bits)}`),
      T(R`\text{green: } p = \tfrac{7}{8} = 0.875`), T(R`I = -\log_2 0.875 = 0.193 \text{ bits} \ \to \text{small surprise}`),
      T(R`\text{red: } p = \tfrac{1}{8} = 0.125`), T(R`I = -\log_2 0.125 = 3 \text{ bits} \ \to \text{big surprise}`),
      T(R`\text{all green: } p = \tfrac44 = 1,\ \ I = -\log_2 1 = 0`), T(R`\text{coin, heads: } p = \tfrac12,\ \ I = -\log_2\tfrac12 = 1 \text{ bit}`)];
    const meter = I => `<div class="smeter"><div class="lhead">${L2('Surprise meter', 'Surprise meter')}</div><div class="smv">${I === null ? '? bits' : f3(I) + ' bits'}</div><div class="smbar"><div class="smfill" style="width:${I === null ? 0 : Math.min(1, I / 4) * 100}%"></div></div><div class="smlab"><span>😐 0</span><span>🙂 1</span><span>😮 2</span><span>😲 3</span><span>🤯 4</span></div></div>`;
    const big = (c, t) => `<div style="text-align:center"><div class="lhead">${L2('You picked', 'Vandhadhu')}</div><div class="bigball ${c}">${t}</div></div>`;
    const row = (bagHtml, ball, I) => `<div class="pickrow">${bagHtml}<span class="arrow">→</span>${ball}<span class="arrow">→</span>${meter(I)}<div class="miniplot"><div class="lhead">${L2('On the graph of I(p)', 'I(p) graph-la')}</div><div class="mp"></div></div></div>`;
    const mini = pts => host => MK.plot(host.querySelector('.mp'), { x: [0, 1], y: [0, 4.5], w: 320, h: 200, xlabel: 'p', ylabel: 'I(p)', fns: [{ f: p => -Math.log2(p), color: '#2e44b8', width: 3 }], points: pts });
    const P = (v, c, h) => lv('p', L2('chance of this outcome', 'indha outcome varra chance'), v, c, h), I = (v, c, h) => lv('I(p)', L2('surprise of this outcome, in bits', 'indha outcome-oda surprise (bits)'), v, c, h);
    const gp = Object.assign(P('?', L2('pick a ball first', 'mudhalla ball edunga')), { ghost: true }), gi = Object.assign(I('?', L2('needs p', 'p venum')), { ghost: true });
    const frames = [
      { pic: row(bag('Bag A: 7 green, 1 red', 7, 1), big('q', '?'), null), after: mini([]), upto: 3, on: 0, vars: [gp, gi],
        cap: ['A bag has <b>7 green</b> balls and <b>1 red</b> ball. Close your eyes and pick one. Which colour would surprise you more? Think, then press <b>Next step</b>.', 'Oru bag-la <b>7 green</b>, <b>1 red</b> ball irukku. Kanna moodi onnu edunga. Endha colour vandha unga-ku adhigama surprise-aa irukkum? Yosichitu <b>Next step</b> press pannunga.'] },
      { pic: row(bag('Bag A', 7, 1, true, 'g'), big('g', 'G'), null), after: mini([]), upto: 4, on: [1, 3], vars: [P('0.875', '7 green ÷ 8 balls', true), gi],
        cap: ['You picked <b>green</b>. 7 of the 8 balls are green, so this was very likely: <b>p = 7/8 = 0.875</b>.', '<b>Green</b> vandhuchu! 8-la 7 green, so idhu nadakka romba chance irukku: <b>p = 7/8 = 0.875</b>.'] },
      { pic: row(bag('Bag A', 7, 1, true, 'g'), big('g', 'G'), -Math.log2(7 / 8)), after: mini([{ x: 0.875, y: 0.193, label: '0.193', left: true }]), upto: 5, on: [2, 4], vars: [P('0.875', '7 ÷ 8'), I('0.193', '−log₂ 0.875', true)],
        cap: ['Put p into the surprise formula I(p) = −log₂ p: only <b>0.193 bits</b>. The meter hardly moves: almost no surprise, because we expected green.', 'p-ya formula-la podunga: I = −log₂ 0.875 = <b>0.193 bits</b>. Meter konjam kooda nagarala: surprise romba kammi, yena green varum nu namma expect pannom.'] },
      { pic: row(bag('Bag A', 7, 1, true, 'r'), big('r', 'R'), null), after: mini([{ x: 0.875, y: 0.193, color: '#98a2b3' }]), upto: 6, on: [1, 5], vars: [P('0.125', '1 red ÷ 8 balls', true), gi],
        cap: ['Now you pick the <b>red</b> ball. Only 1 of the 8 balls is red: <b>p = 1/8 = 0.125</b>, a rare outcome.', 'Ippo <b>red</b> vandhuchu! 8-la 1 dhaan red: <b>p = 1/8 = 0.125</b>. Idhu rare.'] },
      { pic: row(bag('Bag A', 7, 1, true, 'r'), big('r', 'R'), 3), after: mini([{ x: 0.875, y: 0.193, color: '#98a2b3' }, { x: 0.125, y: 3, label: '3 bits' }]), upto: 7, on: [2, 6], vars: [P('0.125', '1 ÷ 8'), I('3', '−log₂ 0.125 = log₂ 8', true)],
        cap: ['<b>Big surprise: 3 bits.</b> As surprising as guessing 3 coin tosses in a row correctly (½ × ½ × ½ = 1/8). See the meter and the point on the graph jump up.', '<b>Periya surprise: 3 bits!</b> 3 coin toss-um correct-aa guess panra maadhiri (½ × ½ × ½ = 1/8). Meter-um graph point-um mela jump aagudhu paarunga.'] },
      { pic: row(bag('Bag B: 4 green, 0 red', 4, 0, true, 'g'), big('g', 'G'), 0), after: mini([{ x: 1, y: 0, label: 'p = 1 → 0', left: true }]), upto: 8, on: 7, vars: [P('1', '4 green ÷ 4 balls'), I('0', '−log₂ 1', true)],
        cap: ['A bag with <b>only green</b> balls: green is certain (p = 1), so the surprise is <b>0</b>. You learn nothing new.', 'Bag-la <b>ellame green</b> na, green varradhu sure (p = 1). Surprise = −log₂ 1 = <b>0</b>. Pudhusaa onnum theriyala.'] },
      { pic: row(`<div class="bag on"><div class="bt">A fair coin</div><div class="balls"><span class="ball g pick">H</span><span class="ball r">T</span></div></div>`, big('g', 'H'), 1), after: mini([{ x: 0.5, y: 1, label: '1 bit' }]), upto: 9, on: 8, vars: [P('0.5', '1 side ÷ 2 sides'), I('1', '−log₂ 0.5', true)],
        cap: ['A fair coin: heads has p = ½ and surprise <b>1 bit</b>. That is why we use base 2: one fair yes/no choice = 1 bit.', 'Fair coin: heads-ku p = ½, surprise = <b>1 bit</b>. Adhaan base 2 use panrom: oru fair yes/no choice = 1 bit.'] },
      { pic: `<div class="pickrow"><table class="t mini"><tr><th>Outcome</th><th>p</th><th>Surprise I(p)</th></tr><tr><td>certain (all green)</td><td>1</td><td><b>0</b> 😐</td></tr><tr><td>green from bag A</td><td>7/8</td><td>0.193 🙂</td></tr><tr><td>coin heads</td><td>1/2</td><td>1</td></tr><tr><td>red from bag A</td><td>1/8</td><td><b>3</b> 😲</td></tr></table><div class="miniplot"><div class="lhead">I(p)</div><div class="mp"></div></div></div>`,
        after: mini([{ x: 1, y: 0, left: true }, { x: 0.875, y: 0.193, left: true }, { x: 0.5, y: 1 }, { x: 0.125, y: 3 }]), upto: 9, on: 2, vars: [],
        cap: ['<b>Rule:</b> the rarer the outcome, the bigger the surprise; a certain outcome gives 0. Next: <b>entropy</b> is the <b>average</b> surprise of a group.', '<b>Rule:</b> evlo rare-aa irukko, avlo periya surprise; sure-aa nadakkuradhu = 0. Adutha slide: <b>entropy</b> = oru group-oda <b>average</b> surprise.'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The working', 'Working'), speed: 3400 });
  },

  /* NEW WORD: entropy. Three bags: pure, mostly green, half and half; the average surprise on a meter and on the H(p) graph */
  entropy(el){
    const lines = ['<b>Entropy</b> = average surprise of one pick', T(R`H = p_g\,I(p_g) + p_r\,I(p_r)`), T(R`\phantom{H} = -p_g\log_2 p_g - p_r\log_2 p_r`),
      '<b>Bag 1</b> ' + T(R`p_g = \tfrac44 = 1,\ \ p_r = \tfrac04 = 0`), T(R`H = 1 \cdot I(1) + 0 = 1 \cdot 0 = 0 \ \text{(pure)}`),
      '<b>Bag 2</b> ' + T(R`p_g = \tfrac34 = 0.75,\ \ p_r = \tfrac14 = 0.25`), T(R`I(p_g) = -\log_2 0.75 = 0.415,\ \ I(p_r) = -\log_2 0.25 = 2`), T(R`H = 0.75 \times 0.415 + 0.25 \times 2 = 0.311 + 0.5 = 0.811`),
      '<b>Bag 3</b> ' + T(R`p_g = p_r = \tfrac24 = 0.5,\ \ I = -\log_2 0.5 = 1`), T(R`H = 0.5 \times 1 + 0.5 \times 1 = 1 \ \text{(most mixed)}`)];
    const bags = on => `<div>${bag('Bag 1: pure', 4, 0, on === 1)}${bag('Bag 2: mostly green', 3, 1, on === 2)}${bag('Bag 3: half and half', 2, 2, on === 3)}</div>`;
    const hm = h => `<div class="smeter" style="max-width:300px"><div class="lhead">${L2('Entropy meter (how mixed)', 'Entropy meter (evlo mix)')}</div><div class="smv">${h === null ? '? bits' : 'H = ' + f3(h) + ' bits'}</div><div class="smbar"><div class="smfill" style="width:${h === null ? 0 : h * 100}%"></div></div><div class="smlab"><span>${L2('0 pure', '0 pure')}</span><span>0.5</span><span>${L2('1 most mixed', '1 full mix')}</span></div></div>`;
    const sp = (g, r) => `<div style="min-width:170px"><div class="lhead">${L2('Surprise of each colour', 'Ovvoru colour surprise')}</div><div style="font-family:var(--mono);font-size:.95em">🟢 I(green) = ${g}<br>🔴 I(red) = ${r}</div></div>`;
    const row = (on, h, s) => `<div class="pickrow">${bags(on)}${s || ''}${hm(h)}<div class="miniplot"><div class="lhead">${L2('On the graph of H(p)', 'H(p) graph-la')}</div><div class="mp"></div></div></div>`;
    const mini = pts => host => MK.plot(host.querySelector('.mp'), { x: [0, 1], y: [0, 1.15], w: 320, h: 200, xlabel: 'p = share of green', ylabel: 'H', fns: [{ f: p => H([p, 1 - p]), color: '#0f766e', width: 3 }], points: pts });
    const frames = [
      { pic: row(0, null), after: mini([]), upto: 3, on: 0, vars: [],
        cap: ['Entropy measures <b>how mixed</b> a bag is: the average surprise when you pick one ball. Here are three bags. Which one is the most mixed?', 'Entropy na oru bag evlo <b>mix-aa</b> irukku nu solra number: oru ball edukkum bodhu varra <b>average surprise</b>. Moonu bag irukku. Edhu romba mix?'] },
      { pic: row(1, 0, sp('— (never picked)', '—')), after: mini([{ x: 1, y: 0, label: 'bag 1', left: true }]), upto: 5, on: [3, 4], vars: [lv('p_g', 'chance of green', '1', '4 ÷ 4'), lv('p_r', 'chance of red', '0', '0 ÷ 4'), lv('H', L2('entropy: how mixed (bits)', 'entropy: evlo mix (bits)'), '0', 'never surprised', true)],
        cap: ['<b>Bag 1 is pure:</b> you always pick green, so you are never surprised. Entropy = <b>0</b>.', '<b>Bag 1 pure:</b> eppovum green dhaan varum, surprise-e illa. Entropy = <b>0</b>.'] },
      { pic: row(2, null, sp('0.415 (common → small)', '2 (rare → big)')), after: mini([{ x: 1, y: 0, color: '#98a2b3' }]), upto: 7, on: [5, 6], vars: [lv('p_g', 'chance of green', '0.75', '3 ÷ 4'), lv('p_r', 'chance of red', '0.25', '1 ÷ 4'), lv('I(p_g)', 'surprise of green', '0.415', '−log₂ 0.75', true), lv('I(p_r)', 'surprise of red', '2', '−log₂ 0.25', true)],
        cap: ['<b>Bag 2:</b> green is common (small surprise, 0.415 bits); red is rare (big surprise, 2 bits).', '<b>Bag 2:</b> green common (chinna surprise, 0.415 bits); red rare (periya surprise, 2 bits).'] },
      { pic: row(2, H([3, 1]), sp('0.415 × 0.75 = 0.311', '2 × 0.25 = 0.5')), after: mini([{ x: 1, y: 0, color: '#98a2b3' }, { x: 0.75, y: 0.811, label: 'bag 2: 0.811' }]), upto: 8, on: 7, vars: [lv('p_g', 'chance of green', '0.75', '3 ÷ 4'), lv('p_r', 'chance of red', '0.25', '1 ÷ 4'), lv('H', L2('average surprise', 'average surprise'), '0.811', '0.311 + 0.5', true)],
        cap: ['Average the surprises, weighting each colour by <b>how often</b> you pick it: H = 0.75 × 0.415 + 0.25 × 2 = <b>0.811 bits</b>.', 'Ovvoru colour surprise-ayum adhu evlo thadava varum (chance) nu multiply panni add pannunga: H = 0.75 × 0.415 + 0.25 × 2 = <b>0.811 bits</b>.'] },
      { pic: row(3, 1, sp('1', '1')), after: mini([{ x: 1, y: 0, color: '#98a2b3' }, { x: 0.75, y: 0.811, color: '#98a2b3' }, { x: 0.5, y: 1, label: 'bag 3: 1 (max)' }]), upto: 10, on: [8, 9], vars: [lv('p_g = p_r', 'chance of each colour', '0.5', '2 ÷ 4'), lv('H', 'average surprise', '1', '0.5×1 + 0.5×1', true)],
        cap: ['<b>Bag 3</b> is half and half: every pick is a coin toss. H = <b>1 bit</b>, the most a 2-colour bag can have (the top of the graph).', '<b>Bag 3</b> half-half: ovvoru pick-um coin toss maadhiri. H = <b>1 bit</b> — 2 colour bag-ku idhu dhaan maximum (graph-oda top).'] },
      { pic: row(0, null, `<table class="t mini"><tr><th>Bag</th><th>Mix</th><th>H</th></tr><tr><td>1</td><td>4 : 0</td><td>0 ✅ pure</td></tr><tr><td>2</td><td>3 : 1</td><td>0.811</td></tr><tr><td>3</td><td>2 : 2</td><td>1 ❌ most mixed</td></tr></table>`), after: mini([{ x: 1, y: 0, label: '1', left: true }, { x: 0.75, y: 0.811, label: '2' }, { x: 0.5, y: 1, label: '3' }]), upto: 10, on: [], vars: [],
        cap: ['<b>More mixed → higher entropy.</b> In a decision tree every group of days is a "bag". A good question makes the bags pure (entropy close to 0).', '<b>Mix adhigam → entropy adhigam.</b> Decision tree-la ovvoru group-um oru "bag". Nalla question bag-ah pure aakkum (entropy 0 kitta).'] },
    ];
    return MK.linked(el, frames.map(f => Object.assign({ lines }, f)), { title: L2('The working', 'Working'), speed: 3400 });
  },

  /* the 14 days split by one attribute: every number of the gain, step by step */
  split(el){
    const names = ['Outlook', 'Humidity', 'Wind', 'Temp'];
    el.innerHTML = `<div class="chips anim-chips">${names.concat('Compare all').map(a => `<button data-a="${a}">${a}</button>`).join('')}</div><div class="shost"></div>`;
    const host = el.querySelector('.shost'), h0 = H([9, 5]);
    const gains = Object.fromEntries(names.map(a => [a, splitWork(PT[a]).gain]));
    const allCard = on => `<div class="gcard${on ? ' on' : ''}"><div class="gt">All 14 days</div>${yn(9, 5)}<div class="gs">9 Yes · 5 No</div></div>`;
    const gcard = (v, c, on, showH) => `<div class="gcard${on ? ' on' : ''}"><div class="gt">${v} <span class="stepinfo">(${sum(c)} days)</span></div>${yn(c[0], c[1])}<div class="gs">${c[0]} Yes · ${c[1]} No${showH ? ` · H = ${f4(H(c))}` : ''}</div></div>`;
    const HS = hot => lv('H(S)', L2('how mixed all 14 days are (BEFORE the question)', 'ella 14 days evlo mix (question-ku MUNNAADI)'), f4(h0), '0.4098 + 0.5305', hot);
    const framesFor = a => {
      const ent = Object.entries(PT[a]), s = splitWork(PT[a]), k = ent.length;
      const lines = [
        `<b>1 · Count the classes in all 14 days</b><br>${T(`\\text{Yes} = ${GC(9)},\\ \\ \\text{No} = ${RC(5)},\\ \\ |S| = 14`)}`,
        `<b>2 · Entropy before the question</b><br>${T(hTex('S', [9, 5]))}`,
        `<b>3 · Ask "${a}?" and count each group</b><br>${T(ent.map(([v, c]) => `\\text{${v}}\\,[${GC(c[0])},${RC(c[1])}]`).join(',\\ \\ '))}`,
        ...ent.map(([v, c]) => `<b>4 · Entropy of the ${v} group</b><br>${T(hTex(`\\text{${v}}`, c))}`),
        `<b>5 · Weight = group size ÷ 14</b><br>${T(ent.map(([v, c]) => `w_{\\text{${v}}} = \\tfrac{${sum(c)}}{14}`).join(',\\ \\ '))}`,
        `<b>6 · Weighted entropy AFTER the question</b><br>${T(`H(S\\mid \\text{${a}}) = ${ent.map(([, c]) => `\\tfrac{${sum(c)}}{14}(${f4(H(c))})`).join(' + ')} = ${f4(s.after)}`)}`,
        `<b>7 · Information gain = before − after</b><br>${T(`\\text{Gain}(S,\\text{${a}}) = ${f4(h0)} - ${f4(s.after)} = ${f4(s.gain)}`)}`,
      ];
      const groups = (on, known) => `<div style="font-weight:700;margin-bottom:6px">Split by ${a}</div>` + ent.map(([v, c], i) => gcard(v, c, on === i, i <= known)).join('');
      const fr = [
        { pic: allCard(true), upto: 1, on: 0, vars: [lv('|S|', L2('number of days (all examples)', 'mottham days'), '14', 'count the rows of the table', true), lv('Yes', 'days with Play = Yes (green)', '9', 'count the green balls'), lv('No', 'days with Play = No (red)', '5', 'count the red balls')],
          cap: ['Start with all <b>14 days</b>. Count the green (Yes) and red (No) balls: <b>9 Yes, 5 No</b>. These two numbers go into the entropy formula.', 'Ella <b>14 days</b>-um eduthukonga. Green (Yes), red (No) balls count pannunga: <b>9 Yes, 5 No</b>. Indha rendu number dhaan entropy formula-ku pogum.'] },
        { pic: allCard(true), upto: 2, on: 1, vars: [lv('p(Yes)', 'share of Yes days', '0.6429', '9 ÷ 14'), lv('p(No)', 'share of No days', '0.3571', '5 ÷ 14'), HS(true)],
          cap: ['<b>H(S)</b> is the entropy <b>before</b> we ask anything. Use p(Yes) = 9/14 and p(No) = 5/14 in the formula: <b>0.940 bits</b>, quite mixed.', '<b>H(S)</b> = question kekkuradhukku <b>munnaadi</b> entropy. p(Yes) = 9/14, p(No) = 5/14 formula-la podunga: <b>0.940 bits</b>, nalla mix-aa irukku.'] },
        { pic: groups(-1, -1), upto: 3, on: 2, vars: [HS(false)].concat(ent.map(([v, c]) => lv(v, `days with ${a} = ${v}`, String(sum(c)), `${c[0]} Yes + ${c[1]} No`, true))),
          cap: [`Now ask <b>${a}?</b> Every answer gets its own group. Count the Yes and No days in each group (look at the ${a} column of the table).`, `Ippo <b>${a}?</b> nu kelunga. Ovvoru answer-ukkum thani group. Table-la ${a} column paathu, ovvoru group-la Yes, No count pannunga.`] },
      ];
      ent.forEach(([v, c], i) => {
        const t = sum(c), pure = !c[0] || !c[1];
        fr.push({ pic: groups(i, i), upto: 4 + i, on: 3 + i,
          vars: [HS(false), lv(`|${v}|`, `days in the ${v} group`, String(t), `${c[0]} Yes + ${c[1]} No`), lv('p(Yes)', `share of Yes in the ${v} group`, f4(c[0] / t), `${c[0]} ÷ ${t}`), lv(`H(${v})`, L2(`how mixed the ${v} days are`, `${v} days evlo mix`), f4(H(c)), pure ? 'pure group → 0' : `${f4(-c[0] / t * Math.log2(c[0] / t))} + ${f4(-c[1] / t * Math.log2(c[1] / t))}`, true)],
          cap: pure ? [`<b>${v}</b>: ${c[0]} Yes, ${c[1]} No. <b>Pure!</b> Every ${v} day has the same answer, so there is no surprise: H(${v}) = 0.`, `<b>${v}</b>: ${c[0]} Yes, ${c[1]} No. <b>Pure!</b> Ella ${v} days-um same answer, so surprise illa: H(${v}) = 0.`]
            : [`<b>${v}</b> has ${t} days: <b style="color:var(--acc)">${c[0]} Yes</b> and <b style="color:var(--red)">${c[1]} No</b>. So p(Yes) = ${c[0]}/${t} and p(No) = ${c[1]}/${t}. Put them in the entropy formula: H(${v}) = <b>${f3(H(c))}</b>.`,
               `<b>${v}</b>-la ${t} days: <b style="color:var(--acc)">${c[0]} Yes</b>, <b style="color:var(--red)">${c[1]} No</b>. So p(Yes) = ${c[0]}/${t}, p(No) = ${c[1]}/${t}. Formula-la podunga: H(${v}) = <b>${f3(H(c))}</b>.`] });
      });
      fr.push({ pic: groups(-1, k), upto: 4 + k, on: 3 + k, vars: [HS(false)].concat(ent.map(([v, c]) => lv(`w(${v})`, `share of all days that are ${v}`, f4(sum(c) / 14), `${sum(c)} ÷ 14`, true))),
        cap: ['Bigger groups matter more. The <b>weight</b> of a group = its days ÷ 14 (the chance that a random day falls into it). The weights add up to 1.', 'Periya group-ku importance adhigam. Group <b>weight</b> = adhula irukura days ÷ 14 (random-aa oru day edutha andha group-la vizhura chance). Weights ellam add panna 1.'] });
      fr.push({ pic: groups(-1, k), upto: 5 + k, on: 4 + k, vars: [HS(false), lv(`H(S|${a})`, L2(`how mixed it is on average AFTER asking ${a}`, `${a} kettadhukku APPURAM average mix`), f4(s.after), 'Σ weight × H(group)', true)],
        cap: [`Multiply each group's entropy by its weight and add: <b>H(S | ${a}) = ${f3(s.after)}</b>. This is the entropy that is <b>left</b> after the question.`, `Ovvoru group entropy-ayum adhoda weight-aal multiply panni add pannunga: <b>H(S | ${a}) = ${f3(s.after)}</b>. Question-ku <b>appuram</b> meedhi irukura entropy idhu.`] });
      fr.push({ pic: groups(-1, k), upto: 6 + k, on: 5 + k, vars: [HS(false), lv(`H(S|${a})`, 'how mixed AFTER the question', f4(s.after), 'step 6'), lv(`Gain(${a})`, L2(`how much asking ${a} reduced the mix`, `${a} kettadhaala evlo mix korainjuchu`), f4(s.gain), 'H(S) − H(S|A)', true)],
        cap: [`<b>Information gain = before − after = ${f4(h0)} − ${f4(s.after)} = ${f4(s.gain)}</b>. ${a === 'Outlook' ? 'The highest of the four attributes: <b>Outlook becomes the root</b>.' : 'Press <b>Compare all</b> to see which attribute wins.'}`,
              `<b>Information gain = munnaadi − appuram = ${f4(h0)} − ${f4(s.after)} = ${f4(s.gain)}</b>. ${a === 'Outlook' ? 'Naalu attribute-la idhu dhaan highest: <b>Outlook root aagum</b>.' : 'Yaaru jeyikkiraanga nu paakka <b>Compare all</b> press pannunga.'}`] });
      return fr.map(x => Object.assign({ lines }, x));
    };
    const compare = () => {
      const lines = ['<b>Gain of every attribute</b> (step 7 of each run)'].concat(names.map(a => T(`\\text{Gain}(S,\\text{${a}}) = ${f4(gains[a])}`)), ['<b>Choose the LARGEST gain → the root is Outlook</b>']);
      const mx = Math.max(...Object.values(gains));
      const bars = `<div class="chart" style="height:170px;max-width:520px">${names.map(a => `<div class="bar"><span>${f3(gains[a])}</span><div style="height:${gains[a] / mx * 130}px;background:${a === 'Outlook' ? '#d97706' : '#2e44b8'}"></div></div>`).join('')}</div><div class="chartx" style="max-width:520px">${names.map(a => `<span>${a}</span>`).join('')}</div>`;
      const tree = `<div class="tree"><div class="tnode">Outlook?</div><div class="tkids">${['Sunny', 'Overcast', 'Rain'].map(v => `<div class="tbranch"><span class="elab">${v}</span>${v === 'Overcast' ? '<div class="tnode leaf yes">Yes ✓</div>' : `<div class="tnode leaf" style="border-style:dashed">? (${PT.Outlook[v][0]}Y ${PT.Outlook[v][1]}N)</div>`}</div>`).join('')}</div></div>`;
      const vars = names.map(a => lv(`Gain(${a})`, `drop in entropy when asking ${a}`, f4(gains[a]), '', a === 'Outlook'));
      return [{ lines, pic: bars, on: [1, 2, 3, 4], vars, cap: ['Put the four gains side by side. The bigger the gain, the purer the groups after the question.', 'Naalu gain-ayum pakkathula vachu paarunga. Gain periyadhu na, question-ku appuram groups innum pure.'] },
        { lines, pic: tree, on: [5, 1], vars, cap: ['<b>Outlook</b> has the highest gain (0.247), so ID3 puts it at the <b>root</b>. Overcast is pure → leaf <b>Yes</b>. Sunny and Rain are still mixed → ask another question there (next topic, ID3).', '<b>Outlook</b>-ku highest gain (0.247), so ID3 adha <b>root</b>-la vaikkum. Overcast pure → leaf <b>Yes</b>. Sunny, Rain innum mix → anga innoru question (adutha topic, ID3).'] }];
    };
    let stop = null;
    const pick = a => {
      el.querySelectorAll('.anim-chips button').forEach(b => b.classList.toggle('on', b.dataset.a === a));
      if (stop) stop();
      stop = MK.linked(host, a === 'Compare all' ? compare() : framesFor(a), { title: L2('The working (formula filled in)', 'Working (formula fill aagudhu)'), speed: 3400 });
    };
    el.querySelectorAll('.anim-chips button').forEach(b => b.onclick = () => pick(b.dataset.a));
    pick('Outlook');
    return () => { if (stop) stop(); };
  },

  /* code trace: entropy([9, 5]) line by line */
  codetrace(el){
    const code = ['import math', '', 'def entropy(counts):', '    total = sum(counts)', '    e = 0', '    for c in counts:', '        if c > 0:', '            p = c / total', '            e = e - p * math.log2(p)', '    return e', '', 'print(entropy([9, 5]))'].map(esc);
    const V = {
      counts: lv('counts', 'class counts [Yes, No] passed in', '[9, 5]', 'the argument'),
      total: lv('total', 'number of examples |S|', '14', 'sum(counts) = 9 + 5'),
      e0: lv('e', 'entropy added up so far', '0', 'start the sum at 0'),
    };
    const C = (v, hot) => lv('c', 'count of the class handled now', String(v), v === 9 ? 'first item of counts (Yes)' : 'second item of counts (No)', hot);
    const P = (v, calc, hot) => lv('p', 'fraction of this class = c ÷ total', v, calc, hot);
    const E = (v, calc, hot) => lv('e', 'entropy added up so far', v, calc, hot);
    const pic = (maths, hi, out) => `${hi === undefined ? '' : boxes('counts', ['9', '5'], hi)}<div class="lhead" style="margin-top:8px">${L2('What this line means in maths', 'Indha line maths-la enna')}</div><div class="fbox">${maths}</div>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const f = (on, maths, vars, cap, hi, out) => ({ on, pic: pic(maths, hi, out), vars, cap });
    const frames = [
      f(0, 'We need log base 2: ' + T(R`\texttt{math.log2}(x) = \log_2 x`), [], ['Load the <b>math</b> library. It gives us <code>math.log2</code>, the log base 2 used in entropy.', '<b>math</b> library-ya load pannrom. Adhula <code>math.log2</code> irukku — entropy-ku log base 2 venum.']),
      f(2, T(R`H = -\sum_i p_i\log_2 p_i`), [], ['Define the function <code>entropy(counts)</code>. Its lines run only when we <b>call</b> it.', '<code>entropy(counts)</code> function-a define pannrom. <b>Call</b> pannum bodhu dhaan ulla irukura lines run aagum.']),
      f(11, T(R`\text{counts} = [\,9 \text{ Yes},\ 5 \text{ No}\,]`), [Object.assign({}, V.counts, { hot: true })], ['Call <code>entropy([9, 5])</code>: the 9 Yes days and 5 No days go into <code>counts</code>.', '<code>entropy([9, 5])</code> call pannrom: 9 Yes days, 5 No days <code>counts</code>-kulla pogudhu.'], -1),
      f(3, T(R`|S| = 9 + 5 = 14`), [V.counts, Object.assign({}, V.total, { hot: true })], ['<code>total = sum(counts)</code> adds the counts: <b>14</b> examples.', '<code>total = sum(counts)</code>: 9 + 5 = <b>14</b> examples.'], -1),
      f(4, T(R`H = 0 + \ldots`) + ' (one term per class will be added)', [V.counts, V.total, Object.assign({}, V.e0, { hot: true })], ['<code>e = 0</code>: start the sum at 0. We will add one term −p·log₂p for each class.', '<code>e = 0</code>: sum-a 0-la start pannrom. Ovvoru class-ukkum −p·log₂p add pannuvom.'], -1),
      f(5, 'First class: Yes', [V.counts, V.total, V.e0, C(9, true)], ['The loop takes the first count: <b>c = 9</b> (the Yes class).', 'Loop first count-a edukkudhu: <b>c = 9</b> (Yes class).'], 0),
      f(6, T(R`9 > 0 \ \checkmark`) + ' (a class with count 0 is skipped because 0·log 0 = 0)', [V.counts, V.total, V.e0, C(9)], ['Is 9 &gt; 0? <b>Yes</b>, so the lines inside run.', '9 &gt; 0 ah? <b>Aamaa</b>, so ulla irukura lines run aagum.'], 0),
      f(7, T(R`p_{yes} = \tfrac{9}{14} = 0.6429`), [V.counts, V.total, V.e0, C(9), P('0.6429', '9 / 14', true)], ['<code>p = c / total</code> = 9 / 14 = <b>0.6429</b>: the share of Yes days.', '<code>p = c / total</code> = 9 / 14 = <b>0.6429</b>: Yes days-oda share.'], 0),
      f(8, T(R`-p\log_2 p = -0.6429 \times (-0.6374) = 0.4098`), [V.counts, V.total, C(9), P('0.6429', '9 / 14'), E('0.4098', '0 − 0.6429 × (−0.6374)', true)], ['<code>e = e - p * math.log2(p)</code>: log₂ 0.6429 = −0.6374, so e = 0 + 0.4098 = <b>0.4098</b>. This is the Yes term of the formula.', '<code>e = e - p * math.log2(p)</code>: log₂ 0.6429 = −0.6374, so e = 0 + 0.4098 = <b>0.4098</b>. Idhu formula-la Yes term.'], 0),
      f(5, 'Second class: No', [V.counts, V.total, E('0.4098', 'Yes term'), C(5, true), P('0.6429', 'old value')], ['Next round of the loop: <b>c = 5</b> (the No class).', 'Loop adutha round: <b>c = 5</b> (No class).'], 1),
      f(6, T(R`5 > 0 \ \checkmark`), [V.counts, V.total, E('0.4098', 'Yes term'), C(5)], ['Is 5 &gt; 0? <b>Yes</b>.', '5 &gt; 0 ah? <b>Aamaa</b>.'], 1),
      f(7, T(R`p_{no} = \tfrac{5}{14} = 0.3571`), [V.counts, V.total, E('0.4098', 'Yes term'), C(5), P('0.3571', '5 / 14', true)], ['p = 5 / 14 = <b>0.3571</b>: the share of No days.', 'p = 5 / 14 = <b>0.3571</b>: No days-oda share.'], 1),
      f(8, T(R`-p\log_2 p = -0.3571 \times (-1.4854) = 0.5305`) + '<br>' + T(R`e = 0.4098 + 0.5305 = 0.9403`), [V.counts, V.total, C(5), P('0.3571', '5 / 14'), E('0.9403', '0.4098 + 0.5305', true)], ['log₂ 0.3571 = −1.4854, so the No term is 0.5305 and <b>e = 0.4098 + 0.5305 = 0.9403</b>.', 'log₂ 0.3571 = −1.4854, so No term = 0.5305, <b>e = 0.4098 + 0.5305 = 0.9403</b>.'], 1),
      f(5, 'All classes done', [V.counts, V.total, E('0.9403', 'both terms')], ['No more counts in the list, so the loop <b>stops</b>.', 'List-la innum counts illa, so loop <b>nikkudhu</b>.']),
      f(9, T(R`H(S) = 0.4098 + 0.5305 = 0.9403`), [V.counts, V.total, E('0.9403', 'both terms', true)], ['<code>return e</code> gives <b>0.9403</b> back to the line that called the function.', '<code>return e</code> — <b>0.9403</b>-a call panna line-ku thirumba kudukkudhu.']),
      f(11, T(R`H(S) = 0.940 \text{ bits}`) + ' (same as the hand working)', [], ['<code>print</code> shows the result. Python prints all the digits; rounded, it is <b>0.940</b>, the same as the hand working.', '<code>print</code> result-a kaattudhu. Python ella digits-um print pannum; round panna <b>0.940</b> — hand working-la vandha adhe answer.'], undefined, '0.9402859586706311'),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },

  /* code trace: gain([9, 5], Outlook groups) line by line */
  gaintrace(el){
    const code = ['def gain(parent, groups):', '    n = sum(parent)', '    after = 0', '    for g in groups:', '        after = after + sum(g) / n * entropy(g)', '    return entropy(parent) - after', '', 'print(gain([9, 5], [[2, 3], [4, 0], [3, 2]]))'].map(esc);
    const G = [['Sunny', [2, 3]], ['Overcast', [4, 0]], ['Rain', [3, 2]]];
    const cards = on => G.map(([v, c], i) => `<div class="gcard${on === i ? ' on' : ''}"><div class="gt">${v} <span class="stepinfo">${esc(JSON.stringify(c))}</span></div>${yn(c[0], c[1])}<div class="gs">H = ${f4(H(c))}</div></div>`).join('');
    const pic = (maths, on, out) => `${cards(on)}<div class="lhead" style="margin-top:6px">${L2('What this line means in maths', 'Indha line maths-la enna')}</div><div class="fbox">${maths}</div>${out ? `<div class="lhead">Output</div><div class="out">${out}</div>` : ''}`;
    const par = lv('parent', 'class counts of all days', '[9, 5]', 'argument'), N = lv('n', 'number of examples |S|', '14', 'sum(parent) = 9 + 5');
    const A = (v, calc, hot) => lv('after', 'weighted entropy so far = H(S|A)', v, calc, hot);
    const g = (i, hot) => lv('g', 'the group handled now', `[${G[i][1]}]`, `${G[i][0]} group`, hot);
    const f = (on, maths, vars, cap, card, out) => ({ on, pic: pic(maths, card, out), vars, cap });
    const frames = [
      f(0, T(R`\text{Gain}(S,A) = H(S) - \sum_g \tfrac{|g|}{|S|}H(g)`), [], ['Define <code>gain(parent, groups)</code>. It uses <code>entropy</code> from the last slide.', '<code>gain(parent, groups)</code> define pannrom. Munnaadi slide-la paatha <code>entropy</code>-a idhu use pannum.']),
      f(7, 'Outlook splits the 14 days into Sunny, Overcast and Rain', [Object.assign({}, par, { hot: true }), lv('groups', 'class counts of each group', '[[2,3],[4,0],[3,2]]', 'the Outlook groups', true)], ['Call <code>gain</code> with all days [9, 5] and the three Outlook groups.', 'Ella days [9, 5]-um, moonu Outlook groups-um kuduthu <code>gain</code> call pannrom.']),
      f(1, T(R`|S| = 9 + 5 = 14`), [par, Object.assign({}, N, { hot: true })], ['<code>n = sum(parent)</code> = <b>14</b> days.', '<code>n = sum(parent)</code> = <b>14</b> days.']),
      f(2, T(R`H(S\mid A) = 0 + \ldots`), [par, N, A('0', 'start at 0', true)], ['<code>after = 0</code>: we will add one weighted entropy per group.', '<code>after = 0</code>: ovvoru group-oda weighted entropy-a idhula add pannuvom.']),
      f(3, 'Group 1: Sunny', [par, N, A('0', 'start'), g(0, true)], ['The loop takes the first group: <b>g = [2, 3]</b> (Sunny: 2 Yes, 3 No).', 'Loop first group-a edukkudhu: <b>g = [2, 3]</b> (Sunny: 2 Yes, 3 No).'], 0),
      f(4, T(R`\tfrac{5}{14} \times H(\text{Sunny}) = 0.3571 \times 0.9710 = 0.3468`), [par, N, g(0), lv('sum(g)/n', 'weight of the group', '0.3571', '5 / 14'), lv('entropy(g)', 'entropy of the group', '0.9710', 'entropy([2, 3])'), A('0.3468', '0 + 0.3571 × 0.9710', true)], ['Weight 5/14 times entropy 0.9710: <b>after = 0.3468</b>.', 'Weight 5/14 × entropy 0.9710: <b>after = 0.3468</b>.'], 0),
      f(3, 'Group 2: Overcast', [par, N, A('0.3468', 'Sunny part'), g(1, true)], ['Next group: <b>g = [4, 0]</b> (Overcast: all Yes).', 'Adutha group: <b>g = [4, 0]</b> (Overcast: ellame Yes).'], 1),
      f(4, T(R`\tfrac{4}{14} \times 0 = 0`), [par, N, g(1), lv('sum(g)/n', 'weight of the group', '0.2857', '4 / 14'), lv('entropy(g)', 'entropy of the group', '0', 'pure group'), A('0.3468', '0.3468 + 0.2857 × 0', true)], ['Overcast is pure, so it adds <b>0</b>: after stays 0.3468.', 'Overcast pure, so <b>0</b> dhaan add aagum: after 0.3468-laye irukku.'], 1),
      f(3, 'Group 3: Rain', [par, N, A('0.3468', 'Sunny + Overcast'), g(2, true)], ['Last group: <b>g = [3, 2]</b> (Rain).', 'Kadaisi group: <b>g = [3, 2]</b> (Rain).'], 2),
      f(4, T(R`\tfrac{5}{14} \times 0.9710 = 0.3468,\quad H(S\mid A) = 0.6935`), [par, N, g(2), lv('sum(g)/n', 'weight of the group', '0.3571', '5 / 14'), lv('entropy(g)', 'entropy of the group', '0.9710', 'entropy([3, 2])'), A('0.6935', '0.3468 + 0.3468', true)], ['Add the Rain part: <b>after = 0.6935</b>. This is H(S | Outlook).', 'Rain part-a add pannunga: <b>after = 0.6935</b>. Idhu dhaan H(S | Outlook).'], 2),
      f(3, 'All groups done', [par, N, A('0.6935', 'all three groups')], ['No more groups: the loop <b>stops</b>.', 'Innum groups illa: loop <b>nikkudhu</b>.']),
      f(5, T(R`\text{Gain} = 0.9403 - 0.6935 = 0.2467`), [par, N, A('0.6935', 'after'), lv('entropy(parent)', 'entropy before', '0.9403', 'entropy([9, 5])'), lv('return', 'information gain', '0.2467', 'before − after', true)], ['<code>return entropy(parent) - after</code> = 0.9403 − 0.6935 = <b>0.2467</b>.', '<code>return entropy(parent) - after</code> = 0.9403 − 0.6935 = <b>0.2467</b>.']),
      f(7, T(R`\text{Gain}(S,\text{Outlook}) = 0.247`), [], ['Printed: the gain of Outlook, the same as the hand working.', 'Print aanadhu Outlook-oda gain — hand working-la vandha adhe answer.'], undefined, '0.24674981977443933'),
    ];
    return MK.linked(el, frames.map(x => Object.assign({ lines: code }, x)), { code: true, title: 'The code', speed: 2800 });
  },
 },
});
/* attach the Thanglish versions */
{ const L = LESSONS[LESSONS.length - 1];
  L.slides.forEach((sl, i) => { if (sl.help && SLIDE_TG[i]) sl.help.tg = SLIDE_TG[i]; });
  L.examples.forEach((e, i) => { if (e.help && EX_TG[i]) e.help.tg = EX_TG[i]; });
  if (L.slides[0].help.tg) L.slides[0].help.tg.eg = `Outlook = Overcast → 4 days, ellame Yes: full pure group. Sunny → 2 Yes, 3 No: mix.`;
  if (typeof TG_PH !== 'undefined') Object.assign(TG_PH, PH_TG);
  L.slides.forEach((sl, i) => { if (SLIDE_TB[i]) sl.tb = SLIDE_TB[i]; if (sl.derive && DERIVE_TG[i]) sl.derive.tg = DERIVE_TG[i]; });
  L.examples.forEach((e, i) => { const t = EXR_TG[i]; if (t){ e.say_tg = t.say; e.vars_tg = t.vars; } });
  L.predict.forEach((q, i) => { q.why_tg = PRED_TG[i]; });
  L.numeric.forEach((q, i) => { q.tg = NUM_TG[i]; });
  L.tryit.forEach((t, i) => { t.tg = TRY_TG[i]; });
  L.exam.partA.forEach((q, i) => { q.tg = EXAM_TG.partA[i]; });
  L.exam.partB.forEach((q, i) => { q.tg = EXAM_TG.partB[i]; });
  /* the 6 learning aids: quick checks, maths-code bridge, story first, fill-ins, project, mistake alerts */
  L.slides.forEach(sl => { if (CHECKS[sl.t]) sl.check = CHECKS[sl.t]; });
  L.slides.splice(L.slides.findIndex(sl => sl.k === 'In Python (1)'), 0, BRIDGE_SLIDE);
  L.slides.unshift(STORY_SLIDE);
  L.bridge = BRIDGE; L.fill = FILL; L.alerts = ALERTS;
  PROJECT.tg = PROJECT_TG; L.tryit.push(PROJECT);
  /* 🐞 Bug hunt: always the LAST task (saved progress is kept by position) */
  L.tryit.push(BUG_HUNT); }
})();
