/* 📦 Unit II project: shop bills → "bought together" rules with Apriori, and ECLAT's tid-lists (opens after Topic 25).
   Format: docs/AUTHORING.md section 9. Hidden checks: 15 stationery bills (min support 0.3, min confidence 0.7) and small hand-made itemsets. */
PROJECTS.push({
  id: 'u2',
  title: ['Shop bills → "bought together" rules', 'Kadai bills → "serndhu vaangura" rules'],
  sub: ['Support, Apriori\'s join and prune, rules with confidence and lift, and ECLAT\'s tid-lists.', 'Support, Apriori join, prune, confidence-lift-oda rules, ECLAT tid-lists.'],
  story: [`<p>A kirana shop near the college saved its last 20 bills. The owner wants to know <b>which items are bought together</b>, to place them side by side and to plan offers: "people who buy tea also buy …?"</p>
<p>You will build association-rule mining yourself (Topics 23–25): the support of an itemset, Apriori's level-by-level search with its join and prune steps, the rules with confidence and lift, and last ECLAT's faster way to count, with one list of bill numbers per item.</p>`,
    `<p>College pakkathula oru kirana kadai kadaisi 20 bills-a save panni vechirukku. <b>Endha items serndhu vaangaraanga</b> nu owner-ku theriyanum, pakkam pakkamaa vekkavum offers plan pannavum: "tea vaangaravanga vera enna vaanguvaanga?"</p>
<p>Association-rule mining-a neengale build pannuveenga (Topics 23–25): oru itemset-oda support, join, prune steps-oda Apriori-oda level-by-level search, confidence, lift-oda rules, kadaisiyaa ECLAT-oda vegamaana counting: ovvoru item-kkum bill numbers-oda oru list.</p>`],
  table: `<table class="t mini"><tr><th>bill</th><th>items</th></tr><tr><td>0</td><td>bread, butter, milk</td></tr><tr><td>1</td><td>bread, butter, jam</td></tr><tr><td>2</td><td>tea, sugar, biscuits</td></tr><tr><td>3</td><td>rice, dal, oil</td></tr><tr><td colspan="2">… 20 bills in the file below</td></tr></table>`,

  starter: `# Unit II project: which items are bought together? (Apriori and ECLAT)
from itertools import combinations

data = [
    ['bread', 'butter', 'milk'], ['bread', 'butter', 'jam'], ['tea', 'sugar', 'biscuits'], ['rice', 'dal', 'oil'],
    ['milk', 'bread'], ['tea', 'sugar', 'milk'], ['rice', 'dal'], ['bread', 'butter', 'jam', 'milk'],
    ['tea', 'sugar', 'biscuits'], ['rice', 'dal', 'milk'], ['tea', 'sugar', 'biscuits', 'milk'], ['bread', 'jam'],
    ['rice', 'oil'], ['bread', 'butter'], ['tea', 'sugar'], ['milk', 'biscuits'],
    ['rice', 'dal', 'oil'], ['bread', 'butter', 'milk'], ['tea', 'sugar', 'biscuits'], ['milk', 'dal'],
]
bills = [set(b) for b in data]    # each bill is a set of items; bills[0] is bill number 0
MIN_SUPPORT = 0.2                 # an itemset must be in at least 20% of the bills (4 of 20)
MIN_CONF = 0.6

def show(label, run):
    # prints what run() gives back; if your function crashes, it prints the error and the file goes on
    try:
        print(label, run())
    except Exception as e:
        print(label, 'ERROR:', type(e).__name__, e)

def itemsets_text(freq):
    # one line per itemset: smallest first
    return ''.join('\\n  ' + str(sorted(s)) + '  ' + str(round(v, 2)) for s, v in sorted(freq.items(), key=lambda kv: (len(kv[0]), sorted(kv[0]))))

def rules_text(rs):
    # one line per rule, the highest lift first
    return ''.join('\\n  ' + str(sorted(a)) + ' -> ' + str(sorted(c)) + '  conf ' + str(round(conf, 2)) + '  lift ' + str(round(lift, 2))
                   for a, c, conf, lift in sorted(rs, key=lambda r: (-r[3], -r[2], sorted(r[0]))))

# ===== Stage 1: Support =====
def support(itemset, bills):
    # the share of bills that contain EVERY item of itemset (itemset can be a list, set or frozenset)
    return 0.0

show('Stage 1  support of tea, of {tea, sugar}:', lambda: (support(['tea'], bills), support(['tea', 'sugar'], bills)))

# ===== Stage 2: Candidates: join and prune =====
def candidates(prev, k):
    # prev is a set of frozensets with k-1 items each (the frequent ones of the last level)
    # join: the union of two sets from prev, kept only if it has exactly k items
    # prune: drop a candidate if any of its (k-1)-item subsets is not in prev
    # return a set of frozensets
    return set()

show('Stage 2  candidates from {a,b}, {a,c}, {b,c}, {b,d}, {c,d}:', lambda: sorted(sorted(c) for c in candidates({frozenset('ab'), frozenset('ac'), frozenset('bc'), frozenset('bd'), frozenset('cd')}, 3)))

# ===== Stage 3: Apriori =====
def apriori(bills, min_support):
    # level 1: every single item with support >= min_support
    # then k = 2, 3, ...: candidates(last level, k), keep those with support >= min_support,
    # until a level is empty. Return {frozenset: support} for ALL frequent itemsets.
    return {}

show('Stage 3  frequent itemsets:', lambda: itemsets_text(apriori(bills, MIN_SUPPORT)))

# ===== Stage 4: Rules with confidence and lift =====
def rules(freq, min_conf):
    # for every frequent itemset I with 2 or more items, and every non-empty part A of it
    # (not all of I): C = I - A, confidence = supp(I) / supp(A), lift = confidence / supp(C)
    # keep the rule if confidence >= min_conf. Return a list of (A, C, confidence, lift)
    # with A and C as frozensets. All the supports you need are in freq.
    return []

show('Stage 4  rules:', lambda: rules_text(rules(apriori(bills, MIN_SUPPORT), MIN_CONF)))

# ===== Stage 5: ECLAT's tid-lists =====
def tidlists(bills):
    # {item: set of the bill numbers that contain it}, for example 'jam' -> {1, 7, 11}
    return {}

def support_tid(itemset, tids, n):
    # intersect the tid-lists of the items; support = size of the intersection / n
    return 0.0

show('Stage 5  tea:', lambda: sorted(tidlists(bills).get('tea', [])))
show('Stage 5  support of {tea, sugar, biscuits}:', lambda: support_tid(['tea', 'sugar', 'biscuits'], tidlists(bills), len(bills)))
`,

  sol: `# Unit II project: which items are bought together? (Apriori and ECLAT)
from itertools import combinations

data = [
    ['bread', 'butter', 'milk'], ['bread', 'butter', 'jam'], ['tea', 'sugar', 'biscuits'], ['rice', 'dal', 'oil'],
    ['milk', 'bread'], ['tea', 'sugar', 'milk'], ['rice', 'dal'], ['bread', 'butter', 'jam', 'milk'],
    ['tea', 'sugar', 'biscuits'], ['rice', 'dal', 'milk'], ['tea', 'sugar', 'biscuits', 'milk'], ['bread', 'jam'],
    ['rice', 'oil'], ['bread', 'butter'], ['tea', 'sugar'], ['milk', 'biscuits'],
    ['rice', 'dal', 'oil'], ['bread', 'butter', 'milk'], ['tea', 'sugar', 'biscuits'], ['milk', 'dal'],
]
bills = [set(b) for b in data]    # each bill is a set of items; bills[0] is bill number 0
MIN_SUPPORT = 0.2                 # an itemset must be in at least 20% of the bills (4 of 20)
MIN_CONF = 0.6

def show(label, run):
    # prints what run() gives back; if your function crashes, it prints the error and the file goes on
    try:
        print(label, run())
    except Exception as e:
        print(label, 'ERROR:', type(e).__name__, e)

def itemsets_text(freq):
    # one line per itemset: smallest first
    return ''.join('\\n  ' + str(sorted(s)) + '  ' + str(round(v, 2)) for s, v in sorted(freq.items(), key=lambda kv: (len(kv[0]), sorted(kv[0]))))

def rules_text(rs):
    # one line per rule, the highest lift first
    return ''.join('\\n  ' + str(sorted(a)) + ' -> ' + str(sorted(c)) + '  conf ' + str(round(conf, 2)) + '  lift ' + str(round(lift, 2))
                   for a, c, conf, lift in sorted(rs, key=lambda r: (-r[3], -r[2], sorted(r[0]))))

# ===== Stage 1: Support =====
def support(itemset, bills):
    items = set(itemset)
    return sum(1 for b in bills if items <= b) / len(bills)

show('Stage 1  support of tea, of {tea, sugar}:', lambda: (support(['tea'], bills), support(['tea', 'sugar'], bills)))

# ===== Stage 2: Candidates: join and prune =====
def candidates(prev, k):
    out = set()
    for a in prev:
        for b in prev:
            u = a | b
            if len(u) != k:
                continue
            if all(frozenset(s) in prev for s in combinations(u, k - 1)):
                out.add(frozenset(u))
    return out

show('Stage 2  candidates from {a,b}, {a,c}, {b,c}, {b,d}, {c,d}:', lambda: sorted(sorted(c) for c in candidates({frozenset('ab'), frozenset('ac'), frozenset('bc'), frozenset('bd'), frozenset('cd')}, 3)))

# ===== Stage 3: Apriori =====
def apriori(bills, min_support):
    items = set()
    for b in bills:
        items |= b
    level = {frozenset([i]) for i in items if support([i], bills) >= min_support}
    freq = {s: support(s, bills) for s in level}
    k = 2
    while level:
        level = {c for c in candidates(level, k) if support(c, bills) >= min_support}
        for c in level:
            freq[c] = support(c, bills)
        k += 1
    return freq

show('Stage 3  frequent itemsets:', lambda: itemsets_text(apriori(bills, MIN_SUPPORT)))

# ===== Stage 4: Rules with confidence and lift =====
def rules(freq, min_conf):
    out = []
    for itemset, s in freq.items():
        if len(itemset) < 2:
            continue
        for r in range(1, len(itemset)):
            for a in combinations(itemset, r):
                a = frozenset(a)
                c = itemset - a
                conf = s / freq[a]
                if conf >= min_conf:
                    out.append((a, c, conf, conf / freq[c]))
    return out

show('Stage 4  rules:', lambda: rules_text(rules(apriori(bills, MIN_SUPPORT), MIN_CONF)))

# ===== Stage 5: ECLAT's tid-lists =====
def tidlists(bills):
    tids = {}
    for i, b in enumerate(bills):
        for item in b:
            tids.setdefault(item, set()).add(i)
    return tids

def support_tid(itemset, tids, n):
    common = None
    for item in itemset:
        t = tids.get(item, set())
        common = set(t) if common is None else common & t
    return len(common) / n

show('Stage 5  tea:', lambda: sorted(tidlists(bills).get('tea', [])))
show('Stage 5  support of {tea, sugar, biscuits}:', lambda: support_tid(['tea', 'sugar', 'biscuits'], tidlists(bills), len(bills)))
`,

  prelude: `from itertools import combinations as _k_comb
_k_B = [set(b) for b in [['bread', 'butter', 'milk'], ['bread', 'butter', 'jam'], ['tea', 'sugar', 'biscuits'], ['rice', 'dal', 'oil'], ['milk', 'bread'], ['tea', 'sugar', 'milk'], ['rice', 'dal'],
 ['bread', 'butter', 'jam', 'milk'], ['tea', 'sugar', 'biscuits'], ['rice', 'dal', 'milk'], ['tea', 'sugar', 'biscuits', 'milk'], ['bread', 'jam'], ['rice', 'oil'], ['bread', 'butter'],
 ['tea', 'sugar'], ['milk', 'biscuits'], ['rice', 'dal', 'oil'], ['bread', 'butter', 'milk'], ['tea', 'sugar', 'biscuits'], ['milk', 'dal']]]
_k_H = [set(b) for b in [['eraser', 'notebook', 'pen', 'pencil'], ['eraser', 'pen', 'pencil'], ['eraser', 'notebook', 'pen', 'pencil', 'ruler'], ['eraser', 'notebook', 'pen', 'pencil', 'ruler'],
 ['eraser', 'pencil'], ['eraser', 'notebook', 'pen', 'pencil'], ['eraser', 'glue', 'notebook', 'pen', 'pencil', 'ruler'], ['eraser', 'notebook', 'pen', 'pencil'], ['notebook', 'pen', 'ruler'],
 ['eraser', 'pencil', 'ruler'], ['eraser', 'pencil', 'ruler'], ['eraser', 'pencil'], ['eraser', 'pencil', 'ruler'], ['eraser', 'notebook', 'pen', 'scale'], ['eraser', 'notebook', 'pen', 'pencil']]]
def _k_b(): return [set(b) for b in _k_B]
def _k_h(): return [set(b) for b in _k_H]
def _k_sup(s, bs): return sum(set(s) <= b for b in bs) / len(bs)
def _k_cand(prev, k):
    return {frozenset(a | b) for a in prev for b in prev if len(a | b) == k and all(frozenset(x) in prev for x in _k_comb(a | b, k - 1))}
def _k_apr(bs, ms):
    lv = {frozenset([i]) for i in set().union(*bs) if _k_sup([i], bs) >= ms}
    fq = {s: _k_sup(s, bs) for s in lv}; k = 2
    while lv:
        lv = {c for c in _k_cand(lv, k) if _k_sup(c, bs) >= ms}
        fq.update({c: _k_sup(c, bs) for c in lv}); k += 1
    return fq
def _k_rul(fq, mc):
    out = {}
    for I, s in fq.items():
        for r in range(1, len(I)):
            for A in _k_comb(sorted(I), r):
                A = frozenset(A); C = I - A
                if s / fq[A] >= mc: out[(A, C)] = (s / fq[A], s / fq[A] / fq[C])
    return out
def _k_fs(x): return {frozenset(s) for s in x}
def _k_fq(d): return {frozenset(k): v for k, v in d.items()}
def _k_rl(lst): return {(frozenset(r[0]), frozenset(r[1])): (r[2], r[3]) for r in lst}
def _k_same(a, b, tol=1e-9):
    try: return set(a) == set(b) and all(all(abs(x - y) <= tol for x, y in zip(a[k] if isinstance(a[k], tuple) else (a[k],), b[k] if isinstance(b[k], tuple) else (b[k],))) for k in b)
    except Exception: return False
_k_F, _k_HF = _k_apr(_k_b(), 0.2), _k_apr(_k_h(), 0.3)
_k_R, _k_HR = _k_rul(_k_F, 0.6), _k_rul(_k_HF, 0.7)
def _k_tidok(bs, fq):
    t = tidlists(bs)
    return all(abs(support_tid(list(s), t, len(bs)) - v) <= 1e-9 for s, v in fq.items())
`,

  stages: [
    { short: 'Support', title: ['Support of an itemset', 'Oru itemset-oda support'],
      task: [`<p>Write <code>support(itemset, bills)</code>: the share of the bills that contain <b>every</b> item of the itemset (Topic 23). The itemset may come as a list, a set or a frozenset, so turn it into a set first; then <code>items &lt;= bill</code> asks "are all these items in this bill?".</p><p>Tea is in 6 of the 20 bills, so its support is 0.3.</p>`,
        `<p><code>support(itemset, bills)</code> ezhudhunga: itemset-oda <b>ella</b> items-um irukura bills-oda share (Topic 23). Itemset list, set, frozenset-aa varalaam, so modhalla set-aa maathunga; appuram <code>items &lt;= bill</code> "indha ella items-um indha bill-la irukkaa?" nu kekkum.</p><p>20 bills-la 6-la tea irukku, so adhoda support 0.3.</p>`],
      tests: [['your bills: tea 0.3, {tea, sugar} 0.3, {bread, rice} 0.0', '[support(["tea"], _k_b()), support({"tea", "sugar"}, _k_b()), support(("bread", "rice"), _k_b())] == [0.3, 0.3, 0.0]'],
        ['a frozenset works too: {milk} → 0.45', 'abs(support(frozenset(["milk"]), _k_b()) - 0.45) < 1e-9'],
        ['hidden bills: the same supports as the reference', 'all(abs(support(s, _k_h()) - _k_sup(s, _k_h())) < 1e-9 for s in (["pen", "notebook"], ["eraser"], ["pencil", "eraser", "ruler"], ["glue", "scale"]))']],
      hint: ['items = set(itemset); return sum(1 for b in bills if items <= b) / len(bills)', 'items = set(itemset); return sum(1 for b in bills if items <= b) / len(bills)'] },

    { short: 'Join + prune', title: ['Candidates: join and prune', 'Candidates: join, prune'],
      task: [`<p>Write <code>candidates(prev, k)</code>. <code>prev</code> is the set of frequent itemsets of the last level (frozensets of k − 1 items). <b>Join</b>: the union of any two of them, kept only if it has exactly k items. <b>Prune</b>: drop a candidate if any of its (k − 1)-item subsets is not in <code>prev</code>, because a superset of an infrequent itemset can never be frequent (Topic 24). Return a set of frozensets.</p><p>Example: from {a,b}, {a,c}, {b,c}, {b,d}, {c,d} with k = 3 the joins give {a,b,c}, {a,b,d}, {a,c,d}, {b,c,d}; {a,b,d} and {a,c,d} are pruned because {a,d} is not in prev.</p>`,
        `<p><code>candidates(prev, k)</code> ezhudhunga. <code>prev</code> kadaisi level-oda frequent itemsets (k − 1 items irukura frozensets). <b>Join</b>: avanga-la endha rendoda union-um, exact-aa k items irundhaa mattum. <b>Prune</b>: oru candidate-oda endha (k − 1)-item subset-aavadhu <code>prev</code>-la illana adha drop pannunga, yenna infrequent itemset-oda superset eppavume frequent aagaadhu (Topic 24). Frozensets-oda set return pannunga.</p><p>Udhaaranam: {a,b}, {a,c}, {b,c}, {b,d}, {c,d}, k = 3-la joins {a,b,c}, {a,b,d}, {a,c,d}, {b,c,d} kudukkum; {a,d} prev-la illadhadhaala {a,b,d}, {a,c,d} prune aagum.</p>`],
      tests: [['single items a, b, c with k = 2 → {a,b}, {a,c}, {b,c}', '_k_fs(candidates({frozenset("a"), frozenset("b"), frozenset("c")}, 2)) == {frozenset("ab"), frozenset("ac"), frozenset("bc")}'],
        ['join and prune: {a,b}, {a,c}, {b,c}, {b,d}, {c,d} with k = 3 → {a,b,c}, {b,c,d}', '_k_fs(candidates({frozenset("ab"), frozenset("ac"), frozenset("bc"), frozenset("bd"), frozenset("cd")}, 3)) == {frozenset("abc"), frozenset("bcd")}'],
        ['a union with more than k items is not a candidate: {a,b}, {c,d}, k = 3 → nothing', '_k_fs(candidates({frozenset("ab"), frozenset("cd")}, 3)) == set()'],
        ['your bills: from the frequent pairs, the only 3-item candidate is {biscuits, sugar, tea}', '_k_fs(candidates({s for s in _k_F if len(s) == 2}, 3)) == {frozenset(["biscuits", "sugar", "tea"])}']],
      hint: ['Two loops over prev: u = a | b; skip it unless len(u) == k; keep it if all(frozenset(s) in prev for s in combinations(u, k - 1)). Collect with out.add(frozenset(u)).', 'prev mela rendu loops: u = a | b; len(u) == k illana skip; all(frozenset(s) in prev for s in combinations(u, k - 1)) aanaa vechukkonga. out.add(frozenset(u))-la serunga.'] },

    { short: 'Apriori', title: ['Apriori, level by level', 'Apriori, level by level'],
      task: [`<p>Write <code>apriori(bills, min_support)</code>. Level 1: every single item (as <code>frozenset([item])</code>) with support ≥ min_support. Then for k = 2, 3, …: take <code>candidates(last level, k)</code>, keep those with support ≥ min_support, and stop when a level is empty. Return a dict <code>{frozenset: support}</code> of <b>all</b> frequent itemsets, from every level.</p><p>With min support 0.2 your bills give 15 frequent itemsets; the biggest is {biscuits, sugar, tea}.</p>`,
        `<p><code>apriori(bills, min_support)</code> ezhudhunga. Level 1: support ≥ min_support irukura ovvoru single item-um (<code>frozenset([item])</code>-aa). Appuram k = 2, 3, …: <code>candidates(kadaisi level, k)</code> eduthu, support ≥ min_support irukuradha vechu, oru level empty aanaa nirutthunga. Ella levels-layum irukura <b>ella</b> frequent itemsets-oda <code>{frozenset: support}</code> dict return pannunga.</p><p>Min support 0.2-la unga bills 15 frequent itemsets kudukkum; perusu {biscuits, sugar, tea}.</p>`],
      tests: [['your bills, min support 0.2: the same 15 itemsets and supports as the reference', '_k_same(_k_fq(apriori(_k_b(), 0.2)), _k_F)'],
        ['hidden bills, min support 0.3: the same itemsets (up to 4 items) and supports', '_k_same(_k_fq(apriori(_k_h(), 0.3)), _k_HF)'],
        ['min support 0.5 on your bills → no frequent itemset at all (an empty dict)', '_k_fq(apriori(_k_b(), 0.5)) == {}']],
      hint: ['items = set().union(*bills); level = {frozenset([i]) for i in items if support([i], bills) >= min_support}; freq = {s: support(s, bills) for s in level}; k = 2; while level: level = {c for c in candidates(level, k) if support(c, bills) >= min_support}, add them to freq, k += 1.', 'items = set().union(*bills); level = {frozenset([i]) for i in items if support([i], bills) >= min_support}; freq = {s: support(s, bills) for s in level}; k = 2; while level: level = {c for c in candidates(level, k) if support(c, bills) >= min_support}, freq-la serthu, k += 1.'] },

    { short: 'Rules', title: ['Rules with confidence and lift', 'Confidence, lift-oda rules'],
      task: [`<p>Write <code>rules(freq, min_conf)</code>. For every frequent itemset I with 2 or more items, and every non-empty part A of I that is not all of I (use <code>combinations(I, r)</code> for r = 1 … len(I) − 1): C = I − A, <code>confidence = supp(I) / supp(A)</code>, <code>lift = confidence / supp(C)</code>. Keep the rule A → C if confidence ≥ min_conf. Return a list of <code>(A, C, confidence, lift)</code> with A and C as frozensets.</p><p>Every support you need is already in <code>freq</code>: every part of a frequent itemset is frequent too. Lift above 1 means A and C go together more often than chance.</p>`,
        `<p><code>rules(freq, min_conf)</code> ezhudhunga. 2 illa adhukku mela items irukura ovvoru frequent itemset I-kkum, I muzhusum illaadha ovvoru non-empty part A-kkum (r = 1 … len(I) − 1-ku <code>combinations(I, r)</code>): C = I − A, <code>confidence = supp(I) / supp(A)</code>, <code>lift = confidence / supp(C)</code>. Confidence ≥ min_conf aanaa A → C rule-a vechukkonga. A, C frozensets-aa <code>(A, C, confidence, lift)</code> list return pannunga.</p><p>Venumgira ella support-um <code>freq</code>-laye irukku: frequent itemset-oda ovvoru part-um frequent dhaan. Lift 1-ku mela na A, C chance-a vida adhigamaa serndhu varudhu.</p>`],
      tests: [['hand-made: a 0.5, b 0.4, {a,b} 0.4 → a→b conf 0.8 lift 2.0, b→a conf 1.0 lift 2.0', '_k_same(_k_rl(rules({frozenset("a"): 0.5, frozenset("b"): 0.4, frozenset("ab"): 0.4}, 0.6)), {(frozenset("a"), frozenset("b")): (0.8, 2.0), (frozenset("b"), frozenset("a")): (1.0, 2.0)})'],
        ['your bills, min confidence 0.6: the same 16 rules, confidences and lifts as the reference', '_k_same(_k_rl(rules(dict(_k_F), 0.6)), _k_R)'],
        ['hidden bills, min confidence 0.7: the same 40 rules', '_k_same(_k_rl(rules(dict(_k_HF), 0.7)), _k_HR)']],
      hint: ['for itemset, s in freq.items(): skip it if len(itemset) < 2; for r in range(1, len(itemset)): for a in combinations(itemset, r): a = frozenset(a); c = itemset - a; conf = s / freq[a]; if conf >= min_conf: out.append((a, c, conf, conf / freq[c])).', 'for itemset, s in freq.items(): len(itemset) < 2 na skip; for r in range(1, len(itemset)): for a in combinations(itemset, r): a = frozenset(a); c = itemset - a; conf = s / freq[a]; conf >= min_conf aanaa out.append((a, c, conf, conf / freq[c])).'] },

    { short: 'ECLAT', title: ['ECLAT: count with tid-lists', 'ECLAT: tid-lists-la count'],
      task: [`<p>Apriori reads every bill again for every candidate. ECLAT (Topic 25) turns the data around: for each item, the set of bill numbers that contain it, its <b>tid-list</b>. The support of an itemset is then the size of the <b>intersection</b> of its items' tid-lists, divided by the number of bills.</p><p>Write <code>tidlists(bills)</code> → <code>{item: set of bill numbers}</code> (bill numbers start at 0: use <code>enumerate</code>) and <code>support_tid(itemset, tids, n)</code>. The check compares it with Apriori's support for every frequent itemset.</p>`,
        `<p>Apriori ovvoru candidate-kkum ella bills-ayum thirumba padikkum. ECLAT (Topic 25) data-va thiruppi podum: ovvoru item-kkum, adhu irukura bill numbers-oda set, adhoda <b>tid-list</b>. Appo oru itemset-oda support = adhoda items-oda tid-lists-oda <b>intersection</b> size / bills ennikkai.</p><p><code>tidlists(bills)</code> → <code>{item: bill numbers set}</code> (bill numbers 0-la start: <code>enumerate</code> use pannunga), <code>support_tid(itemset, tids, n)</code> ezhudhunga. Check ovvoru frequent itemset-kkum Apriori support-oda compare pannum.</p>`],
      tests: [['your bills: tea is in bills 2, 5, 8, 10, 14, 18', 'set(tidlists(_k_b())["tea"]) == {2, 5, 8, 10, 14, 18}'],
        ['support_tid of {tea, sugar, biscuits} = 0.2', 'abs(support_tid(["tea", "sugar", "biscuits"], tidlists(_k_b()), 20) - 0.2) < 1e-9'],
        ['every frequent itemset gets the same support as Apriori (your bills and the hidden bills)', '_k_tidok(_k_b(), _k_F) and _k_tidok(_k_h(), _k_HF)']],
      hint: ['tidlists: for i, b in enumerate(bills): for item in b: tids.setdefault(item, set()).add(i). support_tid: start with common = None; for each item, common = set(tids[item]) the first time, else common = common & tids[item]; return len(common) / n.', 'tidlists: for i, b in enumerate(bills): for item in b: tids.setdefault(item, set()).add(i). support_tid: common = None-la start; ovvoru item-kkum, modhal thadava common = set(tids[item]), illana common = common & tids[item]; return len(common) / n.'] },
  ],

  quiz: [
    { q: ['The rule {tea} → {sugar} has confidence 1.0 and lift 3.33. What does the lift of 3.33 say?', '{tea} → {sugar} rule-ku confidence 1.0, lift 3.33. Lift 3.33 enna solludhu?'],
      opts: [['Bills with tea contain sugar 3.33 times as often as bills in general (100% against 30%).', 'Tea irukura bills-la sugar, pothuvaana bills-a vida 3.33 madangu adhigamaa irukku (100% vs 30%).'],
        ['Tea is bought 3.33 times more than sugar.', 'Sugar-a vida tea 3.33 madangu adhigamaa vaangaraanga.'],
        ['3.33 bills contain both tea and sugar.', '3.33 bills-la tea-um sugar-um irukku.']],
      ans: 0, why: ['Lift = confidence / support(sugar) = 1.0 / 0.3 = 3.33. Sugar is in 30% of all bills but in every tea bill, so tea makes sugar much more likely.', 'Lift = confidence / support(sugar) = 1.0 / 0.3 = 3.33. Sugar ella bills-la 30%-la irukku, aanaa ovvoru tea bill-layum irukku, so tea sugar-oda vaaippa romba yethudhu.'] },
    { q: ['Apriori never counts {bread, rice, dal}. Why is that safe?', 'Apriori {bread, rice, dal}-a count pannave illa. Adhu yen safe?'],
      opts: [['Bread, rice and dal are in different aisles.', 'Bread, rice, dal vera vera aisle-la irukku.'],
        ['Three items are too many for a rule.', 'Rule-kku moonu items romba adhigam.'],
        ['{bread, rice} is not frequent, and a set that contains an infrequent set can never be frequent, so the prune step drops it.', '{bread, rice} frequent illa, infrequent set-a vechirukura endha set-um frequent aagaadhu, so prune step adha drop pannum.']],
      ans: 2, why: ['A bill with bread, rice and dal also has bread and rice, so support({bread, rice, dal}) ≤ support({bread, rice}) = 0. This "anti-monotone" property is what lets Apriori skip most itemsets.', 'Bread, rice, dal irukura bill-la bread, rice-um irukkum, so support({bread, rice, dal}) ≤ support({bread, rice}) = 0. Indha "anti-monotone" property dhaan Apriori-a neraiya itemsets-a skip panna vidudhu.'] },
    { q: ['Suppose milk were in 90% of all bills and {tea} → {milk} had confidence 0.9. Is that a useful rule for the shop?', 'Milk ella bills-la 90%-la irundhu, {tea} → {milk}-ku confidence 0.9 irundhaa, adhu kadai-ku useful rule-aa?'],
      opts: [['Yes: a confidence of 0.9 is very high.', 'Aamaa: 0.9 confidence romba adhigam.'],
        ['No: its lift is 0.9 / 0.9 = 1, so tea buyers take milk exactly as often as everyone else; tea tells nothing about milk.', 'Illa: adhoda lift 0.9 / 0.9 = 1, so tea vaangaravanga mathavanga maadhiriye milk vaanguraanga; tea milk patthi edhuvum sollala.'],
        ['No: rules about milk are never allowed.', 'Illa: milk patthina rules allowed illa.']],
      ans: 1, why: ['Confidence alone is misleading when the right-hand item is common anyway. Lift compares with the base rate: lift 1 means no link, above 1 a real "bought together" link.', 'Right-side item eppadiyum common-aa irundhaa confidence mattum thappaa vazhi kaattum. Lift base rate-oda compare pannum: lift 1 na link illa, 1-ku mela na unmaiyaana "serndhu vaangura" link.'] },
  ],

  done: ['You mined the shop\'s bills by hand: support, Apriori\'s join and prune, rules ranked by lift, and ECLAT\'s tid-lists giving the same supports. The owner\'s answer: tea, sugar and biscuits go on one shelf, rice next to dal, butter next to bread.', 'Kadai bills-a kaiyaala mine panneenga: support, Apriori join, prune, lift-la rank panna rules, adhe supports kudukkura ECLAT tid-lists. Owner-ku answer: tea, sugar, biscuits ore shelf-la, rice dal pakkathula, butter bread pakkathula.'],

  alerts: [
    { code: /support\([^)]*\)\s*>\s*min_support/, en: 'An itemset is frequent when support is <b>≥</b> min_support: use <code>&gt;=</code>, so itemsets at exactly 0.2 stay.', tg: 'Support <b>≥</b> min_support aanaa itemset frequent: <code>&gt;=</code> use pannunga, appo exact-aa 0.2 irukuradhu irukkum.' },
    { err: /KeyError: frozenset/, en: '<b>KeyError</b> with a frozenset: look up supports with frozensets, for example <code>freq[frozenset(a)]</code>; a tuple or a list is not the same key.', tg: 'Frozenset-oda <b>KeyError</b>: supports-a frozensets vechu paarunga, udhaaranam <code>freq[frozenset(a)]</code>; tuple, list same key illa.' },
    { err: /unhashable type: 'set'/, en: 'A <b>set</b> cannot be a dict key or a member of a set: use <code>frozenset(...)</code>.', tg: '<b>set</b> dict key-aa, set-oda member-aa irukka mudiyaadhu: <code>frozenset(...)</code> use pannunga.' },
  ],

  wrongs: [
    [2, `# ===== Stage 2: Candidates: join and prune =====
def candidates(prev, k):
    out = set()
    for a in prev:
        for b in prev:
            u = a | b
            if len(u) == k:
                out.add(frozenset(u))
    return out
`],
    [3, `# ===== Stage 3: Apriori =====
def apriori(bills, min_support):
    items = set()
    for b in bills:
        items |= b
    level = {frozenset([i]) for i in items if support([i], bills) > min_support}
    freq = {s: support(s, bills) for s in level}
    k = 2
    while level:
        level = {c for c in candidates(level, k) if support(c, bills) > min_support}
        for c in level:
            freq[c] = support(c, bills)
        k += 1
    return freq
`],
    [3, `# ===== Stage 3: Apriori =====
def apriori(bills, min_support):
    items = set()
    for b in bills:
        items |= b
    level = {frozenset([i]) for i in items if support([i], bills) >= min_support}
    freq = {s: support(s, bills) for s in level}
    k = 2
    while level:
        level = {c for c in candidates(level, k) if support(c, bills) >= min_support}
        k += 1
    return freq
`],
    [4, `# ===== Stage 4: Rules with confidence and lift =====
def rules(freq, min_conf):
    out = []
    for itemset, s in freq.items():
        if len(itemset) < 2:
            continue
        for r in range(1, len(itemset)):
            for a in combinations(itemset, r):
                a = frozenset(a)
                c = itemset - a
                conf = s / freq[c]
                if conf >= min_conf:
                    out.append((a, c, conf, conf / freq[a]))
    return out
`],
    [4, `# ===== Stage 4: Rules with confidence and lift =====
def rules(freq, min_conf):
    out = []
    for itemset, s in freq.items():
        if len(itemset) < 2:
            continue
        for r in range(1, len(itemset)):
            for a in combinations(itemset, r):
                a = frozenset(a)
                c = itemset - a
                conf = s / freq[a]
                if conf >= min_conf:
                    out.append((a, c, conf, conf / freq[a]))
    return out
`],
    [5, `# ===== Stage 5: ECLAT's tid-lists =====
def tidlists(bills):
    tids = {}
    for i, b in enumerate(bills):
        for item in b:
            tids.setdefault(item, set()).add(i)
    return tids

def support_tid(itemset, tids, n):
    common = set()
    for item in itemset:
        common = common | tids.get(item, set())
    return len(common) / n
`],
  ],
});
