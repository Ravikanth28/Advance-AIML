#!/usr/bin/env python3
"""📘 Build the semester-exam notes of one unit.

   python tools/build_notes.py u1                 → notes/u1.html, notes/u1.js, notes/u1.pdf, notes/u1.pptx
   python tools/build_notes.py u1 --only 12 --out <dir>   → one topic, written to <dir> (for checking a draft)
   python tools/build_notes.py u1 --no-pptx       → skip the slides (faster while writing)

Source: notes/src/<unit>/<topic number>.md, one file per topic (format: docs/AUTHORING.md section 11).
  - the part before the line "# Program: …" is the notes (an open layout: as many A4 pages as the topic needs);
  - the part after it is the program page: a ```python block that is RUN here (its real output is printed under it),
    then a few lines on how to read the output (usually 1 page, at most 2);
  - an optional last part "# Slides": one "## Title" per slide, 2 per topic (key ideas, worked example). It is not on
    the page: the deck is a short reference of about 2 slides a topic, plus the unit's Part B questions.
The build prints, for every topic, how many PDF pages the notes and the program take, and how full the last page is.
Needs: node (KaTeX), Chrome or Edge (PDF), python-pptx + matplotlib (slides), PyMuPDF (page check)."""
import argparse, html, io, json, keyword, math, os, pathlib, re, shutil, subprocess, sys, tempfile, threading, time, tokenize
import http.server, functools

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = [r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
          '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']

# ───────────────────────── the course (from js/course.js, so names never drift) ─────────────────────────
def course():
    js = (ROOT / 'js' / 'course.js').read_text(encoding='utf8')
    code = js + '\nconsole.log(JSON.stringify({code:COURSE.code,title:COURSE.title,units:COURSE.units.map(u=>({id:u.id,name:u.name,co:u.co,k:u.k})),hooks:COURSE.hooks,list:COURSE.list.map(t=>({num:t.num,unit:t.unit.id,name:t.name}))}))'
    r = subprocess.run(['node', '-e', code], capture_output=True, text=True, encoding='utf8')
    if r.returncode: sys.exit('course.js: ' + r.stderr)
    return json.loads(r.stdout)

# ───────────────────────── inline text: **bold**, *italic*, `code`, $maths$ ─────────────────────────
MATH = []                         # [(tex, display)] rendered by KaTeX in one batch
def _ph(tex, display): MATH.append((tex, display)); return f'\x01{len(MATH) - 1}\x01'
def inline(s):
    keep = []
    def k(x): keep.append(x); return f'\x02{len(keep) - 1}\x02'
    s = re.sub(r'`([^`]+)`', lambda m: k('<code>' + html.escape(m.group(1)) + '</code>'), s)
    s = re.sub(r'\$([^$]+)\$', lambda m: k(_ph(m.group(1), False)), s)
    s = html.escape(s, quote=False)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'(?<![*\w])\*(?![\s*])(.+?)(?<![\s*])\*(?![*\w])', r'<i>\1</i>', s)
    return re.sub('\x02(\\d+)\x02', lambda m: keep[int(m.group(1))], s)

# for the slides: the same text as runs [(text, bold, italic, mono)], maths written with Unicode
SUB = str.maketrans('0123456789+-=()aehijklmnoprstuvx', '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ')
SUP = str.maketrans('0123456789+-=()abcdefghijklmnoprstuvwxyzT', '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻᵀ')
GREEK = {'alpha': 'α', 'beta': 'β', 'gamma': 'γ', 'delta': 'δ', 'epsilon': 'ε', 'varepsilon': 'ε', 'zeta': 'ζ', 'eta': 'η', 'theta': 'θ', 'vartheta': 'θ',
         'kappa': 'κ', 'lambda': 'λ', 'mu': 'μ', 'nu': 'ν', 'xi': 'ξ', 'pi': 'π', 'rho': 'ρ', 'sigma': 'σ', 'tau': 'τ', 'phi': 'φ', 'varphi': 'φ', 'chi': 'χ',
         'psi': 'ψ', 'omega': 'ω', 'Gamma': 'Γ', 'Delta': 'Δ', 'Theta': 'Θ', 'Lambda': 'Λ', 'Sigma': 'Σ', 'Phi': 'Φ', 'Psi': 'Ψ', 'Omega': 'Ω', 'Pi': 'Π'}
SYM = {'sum': 'Σ', 'prod': 'Π', 'cdot': '·', 'times': '×', 'le': '≤', 'leq': '≤', 'ge': '≥', 'geq': '≥', 'ne': '≠', 'neq': '≠', 'approx': '≈', 'mid': '|',
       'to': '→', 'rightarrow': '→', 'Rightarrow': '⇒', 'leftarrow': '←', 'in': '∈', 'notin': '∉', 'infty': '∞', 'pm': '±', 'lvert': '|', 'rvert': '|', 'vert': '|',
       'quad': '  ', 'qquad': '   ', 'ldots': '…', 'dots': '…', 'cdots': '⋯', 'log': 'log', 'ln': 'ln', 'exp': 'exp', 'max': 'max', 'min': 'min', 'arg': 'arg',
       'partial': '∂', 'nabla': '∇', 'forall': '∀', 'exists': '∃', 'cup': '∪', 'cap': '∩', 'subset': '⊂', 'subseteq': '⊆', 'emptyset': '∅', 'neg': '¬',
       'land': '∧', 'lor': '∨', 'propto': '∝', 'sim': '~', 'equiv': '≡', 'prime': '′', 'hat': '', 'bar': '', 'left': '', 'right': '', 'big': '', 'Big': '', 'displaystyle': ''}
def tex2txt(t):
    t = t.replace(r'\,', ' ').replace(r'\;', ' ').replace(r'\!', '').replace(r'\ ', ' ').replace(r'\{', '{').replace(r'\}', '}').replace(r'\%', '%').replace(r'\|', '‖')
    t = re.sub(r'\\[td]?frac\s*([0-9A-Za-z])\s*([0-9A-Za-z])', r'\\frac{\1}{\2}', t)      # \frac12 → \frac{1}{2}
    t = re.sub(r'\\(?:left|right)\s*\.', '', t); t = re.sub(r'\\(?:left|right|[bB]igg?[lr]?)(?![A-Za-z])\s*', '', t)
    for _ in range(4):
        # \x02 keeps a command apart from the letters after it: \cdot\mathbf{x} must give "·x", not the unknown "\cdotx"
        t = re.sub(r'\\(?:text|mathrm|operatorname|mathbf|mathit|textbf|boldsymbol)\{([^{}]*)\}', '\x02\\1\x02', t)
        t = re.sub(r'\\sqrt\{([^{}]*)\}', lambda m: '√' + (m.group(1) if len(m.group(1).replace('\x02', '')) == 1 else '(' + m.group(1) + ')'), t)
        def fr(m):
            a, b = m.group(1), m.group(2)
            w = lambda x: x if re.fullmatch(r'[\w.|·]+', x.replace('\x02', '')) else '(' + x + ')'
            return w(a) + '/' + w(b)
        t = re.sub(r'\\[td]?frac\{([^{}]*)\}\{([^{}]*)\}', fr, t)
    t = re.sub(r'\\log_2', 'log₂', t); t = re.sub(r'\\log_\{2\}', 'log₂', t)
    t = re.sub(r'\\([A-Za-z]+)', lambda m: GREEK.get(m.group(1), SYM.get(m.group(1), m.group(1))), t)
    conv = lambda s, tab, mark: s.translate(tab) if all(c in tab_keys(tab) for c in s) else mark + (s if len(s) == 1 else '(' + s + ')')
    t = re.sub(r'\^\{?\*\}?', '*', t)                                   # P^* → P*
    t = re.sub(r'_\{([^{}]*)\}', lambda m: conv(m.group(1), SUB, '_'), t)
    t = re.sub(r'_([\w+\-])', lambda m: conv(m.group(1), SUB, '_'), t)
    t = re.sub(r'\^\{([^{}]*)\}', lambda m: conv(m.group(1), SUP, '^'), t)
    t = re.sub(r'\^([\w+\-])', lambda m: conv(m.group(1), SUP, '^'), t)
    return re.sub(r'\s+', ' ', t.replace('{', '').replace('}', '').replace('\x02', '')).strip()
def tab_keys(tab): return {chr(c) for c in tab}
def runs(s):
    """inline markdown → [(text, bold, italic, mono)]"""
    out, bold, ital = [], False, False
    for part in re.split(r'(`[^`]+`|\$[^$]+\$|\*\*|(?<![*\w])\*(?![\s*])|(?<![\s*])\*(?![*\w]))', s):
        if not part: continue
        if part == '**': bold = not bold; continue
        if part == '*': ital = not ital; continue
        if part.startswith('`'): out.append((part[1:-1], bold, ital, True)); continue
        if part.startswith('$') and part.endswith('$') and len(part) > 1: out.append((tex2txt(part[1:-1]), bold, ital, False)); continue
        out.append((part, bold, ital, False))
    return out
def plain(s): return ''.join(r[0] for r in runs(s))

# ───────────────────────── blocks ─────────────────────────
def parse_blocks(lines):
    blocks, para, i = [], [], 0
    def flush():
        if para: blocks.append({'t': 'p', 's': ' '.join(para)}); para.clear()
    while i < len(lines):
        ln = lines[i]; s = ln.strip()
        if not s: flush(); i += 1; continue
        if s.startswith('```'):
            flush(); lang, body, j = s[3:].strip(), [], i + 1
            while j < len(lines) and not lines[j].strip().startswith('```'): body.append(lines[j]); j += 1
            blocks.append({'t': 'fence', 'lang': lang, 'src': '\n'.join(body).rstrip()}); i = j + 1; continue
        if s.startswith('::: cols'):
            flush(); parts, j = [[]], i + 1
            while j < len(lines) and lines[j].strip() != ':::':
                if lines[j].strip() == '|||': parts.append([])
                else: parts[-1].append(lines[j])
                j += 1
            blocks.append({'t': 'cols', 'parts': [parse_blocks(p) for p in parts]}); i = j + 1; continue
        if s.startswith('$$'):
            flush()
            if s.endswith('$$') and len(s) > 4: tex = s[2:-2]; i += 1
            else:
                body, j = [s[2:]], i + 1
                while j < len(lines) and not lines[j].strip().endswith('$$'): body.append(lines[j].strip()); j += 1
                body.append(lines[j].strip()[:-2] if j < len(lines) else ''); tex = ' '.join(body); i = j + 1
            blocks.append({'t': 'math', 'tex': tex.strip()}); continue
        m = re.match(r'(#{2,4}) (.*)', s)
        if m: flush(); blocks.append({'t': 'h' + str(len(m.group(1)) + 1), 's': m.group(2).strip()}); i += 1; continue
        if s.startswith('|'):
            flush(); rows, j = [], i
            while j < len(lines) and lines[j].strip().startswith('|'):
                r = lines[j].strip(); hl = r.endswith('|*')
                if hl: r = r[:-1]
                cells = [c.strip() for c in r.strip('|').split('|')]
                if not all(re.fullmatch(r':?-{2,}:?', c) for c in cells): rows.append((cells, hl))
                j += 1
            blocks.append({'t': 'table', 'head': rows[0][0], 'rows': rows[1:]}); i = j; continue
        if s.startswith('>'):
            flush(); body, j = [], i
            while j < len(lines) and lines[j].strip().startswith('>'): body.append(lines[j].strip()[1:].strip()); j += 1
            blocks.append({'t': 'note', 'blocks': parse_blocks(body)}); i = j; continue
        m = re.match(r'([-*]|\d+\.) (.*)', s)
        if m:
            flush(); kind = 'ol' if m.group(1)[0].isdigit() else 'ul'; items, j = [], i
            while j < len(lines):
                t = lines[j]; ts = t.strip(); mm = re.match(r'([-*]|\d+\.) (.*)', ts)
                if mm and (mm.group(1)[0].isdigit()) == (kind == 'ol') and not t.startswith('  '): items.append(mm.group(2)); j += 1
                elif ts and t.startswith('  ') and items: items[-1] += ' ' + ts; j += 1
                else: break
            blocks.append({'t': kind, 'items': items}); i = j; continue
        para.append(s); i += 1
    flush()
    return blocks

def parse_topic(path):
    text = path.read_text(encoding='utf8').replace('\r\n', '\n')
    meta = {}
    m = re.match(r'---\n(.*?)\n---\n', text, re.S)
    if m:
        for ln in m.group(1).splitlines():
            if ':' in ln: k, v = ln.split(':', 1); meta[k.strip()] = v.strip()
        text = text[m.end():]
    slides = []                                                      # "# Slides": short summary for the deck, not on the page
    ms = re.search(r'^# Slides[ \t]*$', text, re.M)
    if ms:
        for ln in text[ms.end():].split('\n'):
            if ln.startswith('## '): slides.append({'title': ln[3:].strip(), 'lines': []})
            elif slides: slides[-1]['lines'].append(ln)
        slides = [{'title': x['title'], 'blocks': parse_blocks(x['lines'])} for x in slides]
        text = text[:ms.start()]
    parts = re.split(r'^# (.*)$', text, maxsplit=1, flags=re.M)
    notes = parse_blocks(parts[0].split('\n'))
    prog_title, prog = (parts[1].strip(), parse_blocks(parts[2].split('\n'))) if len(parts) == 3 else ('', [])
    prog_title = re.sub(r'^Program:\s*', '', prog_title)
    return {'num': int(meta.get('num', path.stem)), 'meta': meta, 'notes': notes, 'prog_title': prog_title, 'prog': prog, 'slides': slides}

# ───────────────────────── programs: run them, highlight them ─────────────────────────
def run_python(src, label):
    with tempfile.TemporaryDirectory() as d:
        f = pathlib.Path(d) / 'prog.py'; f.write_text(src, encoding='utf8')
        env = dict(os.environ, PYTHONIOENCODING='utf-8', MPLBACKEND='Agg', PYTHONHASHSEED='0')
        r = subprocess.run([sys.executable, '-X', 'utf8', str(f)], cwd=d, capture_output=True, text=True, encoding='utf8', timeout=120, env=env)
    if r.returncode: sys.exit(f'✗ {label}: the program stopped with an error\n{r.stderr}')
    return r.stdout.rstrip()
BUILTIN = set('print range len sum round sorted min max int float str list dict zip enumerate abs set tuple map filter any all isinstance open type'.split())
def highlight(src):
    try:
        toks = list(tokenize.generate_tokens(io.StringIO(src + '\n').readline))
    except (tokenize.TokenError, IndentationError, SyntaxError):
        return html.escape(src)
    lines = (src + '\n').split('\n'); offs = [0]
    for ln in lines: offs.append(offs[-1] + len(ln) + 1)
    pos = lambda rc: offs[rc[0] - 1] + rc[1]
    out, last = [], 0
    for tk in toks:
        a, b = pos(tk.start), pos(tk.end)
        if a < last: continue
        cls = None; tn = tokenize.tok_name.get(tk.type, '')
        if tk.type == tokenize.COMMENT: cls = 'cm'
        elif tk.type == tokenize.STRING or tn.startswith('FSTRING'): cls = 'st'
        elif tk.type == tokenize.NUMBER: cls = 'nu'
        elif tk.type == tokenize.NAME: cls = 'kw' if keyword.iskeyword(tk.string) else 'bi' if tk.string in BUILTIN else None
        full = src + '\n'
        out.append(html.escape(full[last:a]))
        out.append(f'<span class="{cls}">{html.escape(full[a:b])}</span>' if cls else html.escape(full[a:b]))
        last = b
    out.append(html.escape((src + '\n')[last:]))
    return ''.join(out).rstrip('\n')

# ───────────────────────── tree diagrams (```tree): one layout → SVG for the page, shapes for the slides ─────────────────────────
def parse_tree(src):
    root, stack = None, []
    for ln in src.split('\n'):
        if not ln.strip(): continue
        depth = (len(ln) - len(ln.lstrip())) // 2
        s = ln.strip(); edge, label = (x.strip() for x in s.split('->', 1)) if '->' in s else (None, s)
        node = {'label': label, 'edge': edge, 'kids': []}
        if root is None: root = node; stack = [(0, node)]; continue
        while stack and stack[-1][0] >= depth: stack.pop()
        stack[-1][1]['kids'].append(node); stack.append((depth, node))
    return root
def layout_tree(root):
    leaves = [0]; nodes = []
    def walk(n, d):
        n['d'] = d
        if not n['kids']: n['x'] = leaves[0]; leaves[0] += 1
        else:
            for k in n['kids']: walk(k, d + 1)
            n['x'] = (n['kids'][0]['x'] + n['kids'][-1]['x']) / 2
        nodes.append(n)
    walk(root, 0)
    return nodes, leaves[0], max(n['d'] for n in nodes) + 1
def is_leaf_word(n): return not n['kids']
def tree_svg(src):
    root = parse_tree(src); nodes, nl, nd = layout_tree(root)
    cw = lambda s: len(s) * 6.3 + 18
    slot = max(84, max(cw(n['label']) for n in nodes if not n['kids']) + 10, max(len(n['edge'] or '') * 5.8 + 16 for n in nodes))
    W, rowh, bh = max(nl * slot, max(cw(n['label']) for n in nodes) + 8), 58, 24
    X = lambda n: n['x'] * slot + slot / 2; Y = lambda n: 8 + n['d'] * rowh
    H = 8 + (nd - 1) * rowh + bh + 8
    g = []
    for n in nodes:
        for k in n['kids']:
            x1, y1, x2, y2 = X(n), Y(n) + bh, X(k), Y(k)
            g.append(f'<line x1="{x1:.1f}" y1="{y1}" x2="{x2:.1f}" y2="{y2}" stroke="#9fb8b2" stroke-width="1.3"/>')
            if k['edge']:
                mx, my = (x1 + x2) / 2, (y1 + y2) / 2; w = len(k['edge']) * 5.6 + 8
                g.append(f'<rect x="{mx - w / 2:.1f}" y="{my - 8:.1f}" width="{w:.1f}" height="15" rx="3" fill="#fff"/><text x="{mx:.1f}" y="{my + 3.5:.1f}" text-anchor="middle" font-size="9.5" fill="#5f6b68" font-style="italic">{html.escape(k["edge"])}</text>')
    for n in nodes:
        w = cw(n['label']); leaf = is_leaf_word(n)
        fill, stroke, col = ('#fff7e0', '#d97706', '#7a4b00') if leaf else ('#e7f4f1', '#0f766e', '#134e4a')
        g.append(f'<rect x="{X(n) - w / 2:.1f}" y="{Y(n)}" width="{w:.1f}" height="{bh}" rx="{12 if leaf else 5}" fill="{fill}" stroke="{stroke}" stroke-width="1.2"/>'
                 f'<text x="{X(n):.1f}" y="{Y(n) + 16}" text-anchor="middle" font-size="10.5" font-weight="700" fill="{col}">{html.escape(n["label"])}</text>')
    return f'<svg class="tree" viewBox="0 0 {W:.0f} {H}" width="{min(W, 660):.0f}" style="font-family:Inter,sans-serif" xmlns="http://www.w3.org/2000/svg">{"".join(g)}</svg>'

# ───────────────────────── HTML ─────────────────────────
def blocks_html(blocks, num):
    h = []
    for b in blocks:
        t = b['t']
        if t == 'p': h.append(f'<p>{inline(b["s"])}</p>')
        elif t in ('h3', 'h4', 'h5'): h.append(f'<{t}>{inline(b["s"])}</{t}>')
        elif t in ('ul', 'ol'): h.append(f'<{t}>' + ''.join(f'<li>{inline(x)}</li>' for x in b['items']) + f'</{t}>')
        elif t == 'math': h.append(f'<div class="mathd">{_ph(b["tex"], True)}</div>')
        elif t == 'table':
            h.append('<table class="ntt"><thead><tr>' + ''.join(f'<th>{inline(c)}</th>' for c in b['head']) + '</tr></thead><tbody>'
                     + ''.join(f'<tr{" class=\"hl\"" if hl else ""}>' + ''.join(f'<td>{inline(c)}</td>' for c in cells) + '</tr>' for cells, hl in b['rows']) + '</tbody></table>')
        elif t == 'note': h.append('<div class="note">' + blocks_html(b['blocks'], num) + '</div>')
        elif t == 'cols': h.append('<div class="cols">' + ''.join('<div>' + blocks_html(p, num) + '</div>' for p in b['parts']) + '</div>')
        elif t == 'fence':
            if b['lang'] == 'tree': h.append(tree_svg(b['src']))
            elif b['lang'] == 'python':
                h.append(f'<div class="lab">Program</div><pre class="src">{highlight(b["src"])}</pre>')
                h.append(f'<div class="outblock"><div class="lab">Output</div><pre class="out">{html.escape(b["out"])}</pre></div>')   # label and box stay on one page
            else: h.append(f'<pre class="plain">{html.escape(b["src"])}</pre>')
    return ''.join(h)

def topic_pages(T, C, unit):
    num, info = T['num'], next(x for x in C['list'] if x['num'] == T['num'])
    title = T['meta'].get('title') or info['name']
    tags = f'{unit["co"]} · {unit["k"]}' if unit['co'] != '—' else unit['k']
    a = (f'<section class="page" id="t{num}"><header class="band"><span class="kick">Unit {unit["id"]} · Topic {num}</span><h2>{html.escape(title)}</h2><span class="tags">{tags}</span></header>'
         + blocks_html(T['notes'], num) + '</section>')
    b = ''
    if T['prog']:                                   # the program, its output, then "how to read the output" (kept in one piece), each full width
        k = next((i for i, x in enumerate(T['prog']) if x['t'] == 'fence' and x['lang'] == 'python'), len(T['prog']) - 1)
        rest = T['prog'][k + 1:]
        src = T['prog'][k].get('src', '') if T['prog'][k]['t'] == 'fence' else ''
        ptags = ' · '.join(['Python'] + [n for m, n in (('numpy', 'NumPy'), ('pandas', 'pandas'), ('sklearn', 'scikit-learn'), ('scipy', 'SciPy'), ('lightgbm', 'LightGBM'))
                                         if re.search(r'^\s*(?:import|from)\s+' + m + r'\b', src, re.M)])   # the libraries the program imports
        b = (f'<section class="page prog" id="t{num}p"><header class="band code"><span class="kick">Topic {num} · Program</span><h2>{inline(T["prog_title"])}</h2><span class="tags">{ptags}</span></header>'
             + blocks_html(T['prog'][:k + 1], num) + (f'<div class="readout">{blocks_html(rest, num)}</div>' if rest else '') + '</section>')
    return title, a + b

def cover_html(C, unit, topics, R):
    return (f'<section class="page cover"><div class="col"><img src="{R}assets/smvec-emblem.png" alt=""><div><b>Sri Manakula Vinayagar Engineering College</b><span>Department of Artificial Intelligence and Data Science</span></div></div>'
            f'<div class="ck">{C["code"]} · {html.escape(C["title"])}</div><h1>Unit {unit["id"]} · {html.escape(unit["name"])}</h1>'
            f'<p class="cs">Semester exam notes · {unit["co"] if unit["co"] != "—" else "Bridge unit"} · {len(topics)} topic{"s" if len(topics) != 1 else ""} · every topic: the notes, then a Python program with its real output</p>'
            '<ol>' + ''.join(f'<li value="{n}">{html.escape(t)}</li>' for n, t in topics) + '</ol>'
            '<div class="how">How to use these notes: read the notes of a topic, close them and write the definitions and formulas from memory, then work the example again by hand. '
            'Part A questions carry 2 marks; Part B questions carry 13 marks. The programs run in the lab (lab.html) exactly as printed.</div></section>')

# ───────────────────────── PDF (Chrome prints the page) and the page check ─────────────────────────
def serve_root():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    class Q(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv
# A formula or table wider than the page makes Chrome shrink the WHOLE PDF to fit (one 38 px formula printed 48 pages at 95 %).
# For the PDF the page is opened with ?print: it takes the printed widths and text size, then shrinks just that one element.
FIT_JS = '''<script>/* PDF build only (?print): shrink a formula or table that is wider than the page, so the rest prints at full size */
(function () {
  if (location.search.indexOf('print') < 0) return;
  document.documentElement.className += ' printfit';
  function fit() {
    document.querySelectorAll('.nt .katex-display, .nt table.ntt').forEach(function (e) {
      var tbl = e.tagName === 'TABLE';
      for (var k = 0; k < 10; k++) {                 // a table first gets narrower cell padding, then smaller text, step by step
        var p = e.parentElement, ps = getComputedStyle(p);
        var room = tbl ? p.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight) : e.clientWidth, need = tbl ? e.offsetWidth : e.scrollWidth;
        if (need <= room + 1) break;
        if (tbl && k === 0) e.classList.add('tight');
        else e.style.fontSize = (parseFloat(getComputedStyle(e).fontSize) * Math.max(room / need, 0.85) * 0.99) + 'px';
      }
    });
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fit);
})();</script>'''
FIT_CSS = ('html.printfit body{padding:0}html.printfit .nt{font-size:11pt}html.printfit .ntbar,html.printfit .ntjump{display:none}'
           'html.printfit .nt table.ntt.tight th,html.printfit .nt table.ntt.tight td{padding:4px 5px}')

def make_pdf(html_path, pdf_path):
    exe = next((c for c in CHROME if pathlib.Path(c).exists()), None) or shutil.which('chrome') or shutil.which('chromium')
    if not exe: print('  (no Chrome/Edge found: PDF skipped)'); return False
    srv = serve_root()
    try:
        url = f'http://127.0.0.1:{srv.server_address[1]}/' + html_path.relative_to(ROOT).as_posix() + '?print'
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
            pr = subprocess.Popen([exe, '--headless=new', '--disable-gpu', '--no-first-run', '--no-pdf-header-footer', f'--user-data-dir={prof}',
                                   '--window-size=1280,1000', '--virtual-time-budget=8000', f'--print-to-pdf={pdf_path}', url],
                                  stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            # Chrome sometimes stays open after writing the PDF: stop it once the file has stopped growing for 3 s
            t0, last, same = time.time(), -1, 0
            while pr.poll() is None and time.time() - t0 < 180:
                time.sleep(1)
                size = pdf_path.stat().st_size if pdf_path.exists() else -1
                same = same + 1 if size > 0 and size == last else 0; last = size
                if same >= 3: break
            if pr.poll() is None: pr.kill(); pr.wait()
    finally:
        srv.shutdown()
    if not pdf_path.exists(): sys.exit('✗ Chrome did not write the PDF')
    return True
def page_report(pdf_path, nums):
    try: import fitz
    except ImportError: print('  (PyMuPDF missing: page check skipped)'); return
    doc = fitz.open(pdf_path); starts = {}
    for i, pg in enumerate(doc):
        t = pg.get_text()
        for n in nums:
            if (n, 'a') not in starts and re.search(rf'unit [0ivx]+ · topic {n}\b', t, re.I): starts[(n, 'a')] = i
            if (n, 'b') not in starts and re.search(rf'topic {n} · program', t, re.I): starts[(n, 'b')] = i
    marks = sorted(set(starts.values())) + [len(doc)]
    nxt = lambda p: next(m for m in marks if m > p)
    def fill(i, top_mm=18, bot_mm=18):                               # how far down the page the text goes (footer left out)
        pg = doc[i]; top, bot = top_mm / 25.4 * 72, pg.rect.height - bot_mm / 25.4 * 72
        ys = [b[3] for b in pg.get_text('blocks') if b[4].strip() and b[3] < bot]
        ys += [d['rect'].y1 for d in pg.get_drawings() if d['rect'].y1 < bot and d['rect'].height < 0.7 * pg.rect.height and d.get('fill') != (1.0, 1.0, 1.0)]   # not the white page
        return 0 if not ys else round(100 * (max(ys) - top) / (bot - top))
    # the notes take the pages they need; a last page that is almost empty is flagged, so a sentence or a page break can be moved
    print(f'  {"topic":>5}  notes pages  program pages  (last page filled)')
    for n in nums:
        a, b = starts.get((n, 'a')), starts.get((n, 'b'))
        if a is None: print(f'  {n:>5}  ? (not found)'); continue
        na = (b if b is not None else nxt(a)) - a; nb = (nxt(b) - b) if b is not None else 0
        fa = fill(a + na - 1); fb = fill(b + nb - 1, 16, 17) if b is not None else 0
        warn = [w for w, bad in (('notes: last page almost empty', na > 1 and fa < 25), ('program: last page almost empty', nb > 1 and fb < 8), ('no program page', nb == 0)) if bad]
        print(f'  {n:>5}  {na:>5} ({fa:>3}% full)   {nb:>5} ({fb:>3}% full)   ' + ('⚠ ' + '; '.join(warn) if warn else '✓'))
    print(f'  {len(doc)} pages in all')
    # the topic titles are 21 pt: smaller means Chrome shrank the whole PDF, because something is wider than the page
    if starts:
        sz = max([sp['size'] for b in doc[min(starts.values())].get_text('dict')['blocks'] for l in b.get('lines', []) for sp in l['spans'] if 'Serif' in sp['font']] or [21])
        if sz < 20.8: print(f'  ⚠ the PDF is printed at {round(100 * sz / 21)} %: a formula, table or code line is wider than the page')

# ───────────────────────── slides (python-pptx) ─────────────────────────
def make_pptx(path, C, unit, topics):
    """Slides for teaching and revision: 16:9, Cambria titles, Calibri text of 18 pt or more, programs in Consolas.
       Each section of the notes flows top to bottom at full width, with heights measured before drawing;
       a section that does not fit goes on to a second slide, so nothing overlaps and nothing is cut."""
    from pptx import Presentation
    from pptx.util import Inches, Pt
    from pptx.dml.color import RGBColor
    from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
    from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
    from pptx.oxml.ns import qn
    from PIL import Image
    import matplotlib; matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    plt.rcParams['mathtext.fontset'] = 'cm'
    RGB = lambda h: RGBColor.from_string(h)
    DARK, TEAL, MINT, INK, MUTED, TINT, AMBER, AMBG, CODE = '0B3B37', '0F766E', '99F6E4', '1D2430', '5F6B68', 'E7F4F1', '92400E', 'FDF3E1', '1B1F3B'
    HEAD, BODY, MONO = 'Cambria', 'Calibri', 'Consolas'
    prs = Presentation(); prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
    LT = prs.slide_layouts[5]                                       # "Title Only": every slide keeps a real title (outline view, screen readers)
    L, R, TOP, BOT = 0.6, 12.73, 1.6, 7.0
    FW, GAP, H = R - L, 0.2, BOT - TOP
    CW = 0.46                                                       # Calibri: average character width in em (measured about 0.42; a little generous, so text never overflows)
    tmp = pathlib.Path(tempfile.mkdtemp())

    def bg(slide, col): f = slide.background.fill; f.solid(); f.fore_color.rgb = RGB(col)
    def title(slide, text, x, y, w, h, size, col, anchor=MSO_ANCHOR.TOP):
        t = slide.shapes.title; t.left, t.top, t.width, t.height = Inches(x), Inches(y), Inches(w), Inches(h)
        tf = t.text_frame; tf.word_wrap = True; tf.vertical_anchor = anchor
        for m in ('margin_left', 'margin_right', 'margin_top', 'margin_bottom'): setattr(tf, m, 0)
        p = tf.paragraphs[0]; p.alignment = PP_ALIGN.LEFT; p.text = ''
        r = p.add_run(); r.text = text; r.font.size = Pt(size); r.font.bold = True; r.font.name = HEAD; r.font.color.rgb = RGB(col)
    def box(slide, x, y, w, h, fill=None, line=None, shape=MSO_SHAPE.RECTANGLE, radius=None, name=None):
        s = slide.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
        if fill: s.fill.solid(); s.fill.fore_color.rgb = RGB(fill)
        else: s.fill.background()
        if line: s.line.color.rgb = RGB(line); s.line.width = Pt(1)
        else: s.line.fill.background()
        if radius is not None and shape == MSO_SHAPE.ROUNDED_RECTANGLE: s.adjustments[0] = radius
        s.shadow.inherit = False
        if name: s.name = name
        return s
    def tbox(slide, x, y, w, h, name=None):
        s = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h)); tf = s.text_frame; tf.word_wrap = True
        for m in ('margin_left', 'margin_right', 'margin_top', 'margin_bottom'): setattr(tf, m, 0)
        if name: s.name = name
        return s, tf
    def add_runs(p, rr, size, col, font=BODY):
        for text, b, i, mono in rr:
            r = p.add_run(); r.text = text; r.font.size = Pt(size); r.font.bold = b; r.font.italic = i
            r.font.name = MONO if mono else font; r.font.color.rgb = RGB(col)
    def bullet(p, kind, n=None, ind=0.34):
        pPr = p._p.get_or_add_pPr(); pPr.set('marL', str(int(Inches(ind)))); pPr.set('indent', str(-int(Inches(ind))))
        clr = pPr.makeelement(qn('a:buClr'), {}); clr.append(clr.makeelement(qn('a:srgbClr'), {'val': TEAL})); pPr.append(clr)
        if kind == 'ol': pPr.append(pPr.makeelement(qn('a:buAutoNum'), {'type': 'arabicPeriod', **({'startAt': str(n)} if n else {})}))
        else: pPr.append(pPr.makeelement(qn('a:buFont'), {'typeface': 'Arial'})); pPr.append(pPr.makeelement(qn('a:buChar'), {'char': '•'}))
    def nobullet(p): pPr = p._p.get_or_add_pPr(); pPr.append(pPr.makeelement(qn('a:buNone'), {}))
    def nlines(text, w, size, cw=CW):
        """lines that text takes in a box w inches wide (word wrap, estimated with an average character width)"""
        cpl = max(6, int(w * 72 / (size * cw))); n = 0
        for seg in text.split('\n'):
            n += 1; cur = 0
            for wd in seg.split(' '):
                if cur and cur + 1 + len(wd) > cpl: n += 1; cur = len(wd)
                else: cur += (1 if cur else 0) + len(wd)
        return n
    def fit(text, w, sizes, maxl=1, cw=0.55):
        return next((sz for sz in sizes if nlines(text, w, sz, cw) <= maxl), sizes[-1])
    # formulas: matplotlib draws the TeX in Computer Modern, as a PNG shown at its natural size
    fcache = {}
    def formula_png(tex, size):
        if (tex, size) in fcache: return fcache[(tex, size)]
        t = re.sub(r'\\[td]frac', r'\\frac', tex)
        t = re.sub(r'\\frac\s*([0-9A-Za-z])\s*([0-9A-Za-z])', r'\\frac{\1}{\2}', t)                 # \frac12 → \frac{1}{2}
        t = re.sub(r'\\(?:left|right)\s*\.', '', t); t = re.sub(r'\\(?:left|right)(?![A-Za-z])\s*', '', t)   # matplotlib draws \right) wrongly
        t = re.sub(r'\\(?:text|operatorname|textbf)\{([^{}]*)\}', lambda m: r'\mathrm{' + m.group(1).replace(' ', r'\ ') + '}', t)
        t = t.replace(r'\lvert', '|').replace(r'\rvert', '|').replace(r'\displaystyle', '').replace(r'\!', '')
        for a, b in (('le', 'leq'), ('ge', 'geq'), ('land', 'wedge'), ('lor', 'vee'), ('lnot', 'neg'), ('iff', 'Leftrightarrow'), ('implies', 'Rightarrow')):
            t = re.sub(r'\\' + a + r'(?![A-Za-z])', lambda m, b=b: '\\' + b, t)      # names KaTeX knows but matplotlib does not
        t = re.sub(r'\\[bB]igg?[lr]?(?![A-Za-z])\s*', '', t)                        # \big( \Big[ …: matplotlib sizes brackets by itself
        fig = plt.figure(figsize=(0.01, 0.01)); fig.text(0, 0, f'${t}$', fontsize=size, color='#1d2430')
        f = tmp / f'f{len(fcache)}.png'
        try: fig.savefig(f, dpi=220, transparent=True, bbox_inches='tight', pad_inches=0.03)
        except Exception as e: plt.close(fig); sys.exit(f'✗ slides: matplotlib cannot draw this formula: {tex}\n  {e}')
        plt.close(fig)
        with Image.open(f) as im: w, h = im.size
        fcache[(tex, size)] = (f, w / 220, h / 220); return fcache[(tex, size)]

    # ── a section → items, in order: ('text', entries) groups paragraphs, list items and subheads ──
    def items_of(blocks):
        out = []
        def text(entry):
            if out and out[-1][0] == 'text': out[-1][1].append(entry)
            else: out.append(('text', [entry]))
        for b in blocks:
            t = b['t']
            if t == 'p': text(('p', b['s']))
            elif t in ('ul', 'ol'):
                for k, x in enumerate(b['items']): text((t, x, k + 1))
            elif t in ('h4', 'h5'): text(('h', b['s']))
            elif t == 'note':
                ents = []
                for y in b['blocks']:
                    if y['t'] == 'p': ents.append(('p', y['s']))
                    elif y['t'] in ('ul', 'ol'): ents += [(y['t'], x, k + 1) for k, x in enumerate(y['items'])]
                out.append(('note', ents))
            elif t == 'cols': out.append(('cols', [items_of(p) for p in b['parts']]))
            elif t == 'math': out += [('math', x.strip()) for x in re.split(r'\\qquad', b['tex']) if x.strip()]
            elif t == 'table': out.append(('table', b))
            elif t == 'fence' and b['lang'] == 'tree': out.append(('tree', b['src']))
            elif t == 'fence' and b['lang'] != 'python': out.append(('pre', b['src']))
        return out
    def entry_h(e, w, size):
        k = e[0]; ww = w - (0.34 if k in ('ul', 'ol') else 0)
        return nlines(plain(e[1]), ww, size) * size * 1.2 / 72 + size * 0.45 / 72 + (size * 0.3 / 72 if k == 'h' else 0)
    def table_geom(b, w, size):
        """column widths: every column at least as wide as its longest word; the space left goes to the columns with long text"""
        fs = max(14, size - 4); rows = [b['head']] + [c for c, _ in b['rows']]; nc = len(b['head']); u = fs * 0.52 / 72
        cell = lambda r, i: plain(r[i]) if i < len(r) else ''
        nat = [max(len(cell(r, i)) for r in rows) * u + 0.3 for i in range(nc)]
        mn = [max((len(wd) for r in rows for wd in cell(r, i).split()), default=1) * u + 0.3 for i in range(nc)]
        if sum(nat) > w:
            if sum(mn) >= w: nat = [x * w / sum(mn) for x in mn]
            else:
                need = [a - m for a, m in zip(nat, mn)]; extra = w - sum(mn)
                nat = [m + extra * d / sum(need) for m, d in zip(mn, need)]
        rh = [max(nlines(cell(r, i), nat[i] - 0.18, fs, 0.52) for i in range(nc)) * fs * 1.2 / 72 + 0.12 for r in rows]
        return fs, nat, rh
    from PIL import ImageFont
    _fonts = {}
    def text_w(s, fs, style='b'):
        """width in inches of s in Calibri (bold 'b', italic 'i', regular ''), measured with the installed font (else estimated)"""
        f = {'b': 'calibrib.ttf', 'i': 'calibrii.ttf', '': 'calibri.ttf'}[style]
        if f not in _fonts:
            try: _fonts[f] = ImageFont.truetype(f, 100)
            except OSError: _fonts[f] = None
        return (_fonts[f].getlength(s) / 100 if _fonts[f] else len(s) * 0.55) * fs / 72
    def wrap_n(s, avail, fs, style='b'):
        n, cur = 1, ''
        for wd in s.split(' '):
            t = cur + ' ' + wd if cur else wd
            if cur and text_w(t, fs, style) > avail: n += 1; cur = wd
            else: cur = t
        return n
    def tree_geom(src, w, size=19):
        fs = max(14, min(20, size - 3))                              # tree text follows the slide's text size
        nodes, nl, nd = layout_tree(parse_tree(src)); tw = min(w, max(3.6, nl * fs * 0.16)); slot = tw / nl
        for n in nodes:                                              # a box fits its label; a leaf stays inside its slot (the label wraps)
            n['bw'] = min(slot - 0.1 if not n['kids'] else tw, max(0.75, text_w(n['label'], fs) + 0.34))
            n['ln'] = wrap_n(n['label'], n['bw'] - 0.16, fs)
        bh = max(0.46, max(n['ln'] for n in nodes) * fs * 1.2 / 72 + 0.18); rowh = bh + 0.62
        return nodes, tw, slot, bh, rowh, fs, bh + (nd - 1) * rowh
    def measure(it, w, size):
        k = it[0]
        if k == 'text': return sum(entry_h(e, w, size) for e in it[1]) - size * 0.45 / 72      # no space after the last paragraph
        if k == 'note': return sum(entry_h(e, w - 0.44, size) for e in it[1]) - size * 0.45 / 72 + 0.26
        if k == 'math': f, iw, ih = formula_png(it[1], round(size * 1.35)); return ih * min(1, w / iw)
        if k == 'table': return sum(table_geom(it[1], w, size)[2])
        if k == 'tree': return tree_geom(it[1], w, size)[-1]
        if k == 'pre': return (it[1].count('\n') + 1) * 16 * 1.2 / 72 + 0.3
        if k == 'cols':
            cw = (w - 0.4) / 2
            return max(sum(measure(x, cw, size) for x in part) + GAP * (len(part) - 1) for part in it[1])
    def draw_text(slide, entries, x, y, w, h, size, color=INK, name='Text'):
        s, tf = tbox(slide, x, y, w, h, name=name)
        for j, e in enumerate(entries):
            p = tf.paragraphs[0] if j == 0 else tf.add_paragraph(); p.space_after = Pt(size * 0.45); k = e[0]
            if k == 'h': nobullet(p); p.space_before = Pt(size * 0.3); add_runs(p, [(plain(e[1]), True, False, False)], size, TEAL)
            elif k in ('ul', 'ol'): bullet(p, k, e[2] if k == 'ol' else None); add_runs(p, runs(e[1]), size, color)
            else: nobullet(p); add_runs(p, runs(e[1]), size, color)
    def draw(slide, it, x, y, w, size):
        k = it[0]; h = measure(it, w, size)
        if k == 'text': draw_text(slide, it[1], x, y, w, h + 0.05, size)
        elif k == 'note':
            box(slide, x, y, w, h, fill=AMBG, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08, name='Key point')
            draw_text(slide, it[1], x + 0.22, y + 0.13, w - 0.44, h - 0.2, size, AMBER, 'Key point text')
        elif k == 'math':
            f, iw, ih = formula_png(it[1], round(size * 1.35)); sc = min(1, w / iw)
            pic = slide.shapes.add_picture(str(f), Inches(x + (w - iw * sc) / 2), Inches(y), Inches(iw * sc), Inches(ih * sc))
            pic.name = 'Formula'; pic._element.nvPicPr.cNvPr.set('descr', it[1])
        elif k == 'table':
            b = it[1]; fs, cw, rh = table_geom(b, w, size); rows = [(b['head'], False)] + b['rows']
            gt = slide.shapes.add_table(len(rows), len(cw), Inches(x), Inches(y), Inches(sum(cw)), Inches(h)); gt.name = 'Table'; tb = gt.table
            for i, c in enumerate(cw): tb.columns[i].width = Inches(c)
            for r, (cells, hl) in enumerate(rows):
                tb.rows[r].height = Inches(rh[r])
                for c in range(len(cw)):
                    cell = tb.cell(r, c); cell.margin_left = cell.margin_right = Inches(0.09); cell.margin_top = cell.margin_bottom = Inches(0.04)
                    cell.fill.solid(); cell.fill.fore_color.rgb = RGB(TEAL if r == 0 else ('FFF1CC' if hl else ('FFFFFF' if r % 2 else 'F1F7F5')))
                    cell.vertical_anchor = MSO_ANCHOR.MIDDLE; cell.text_frame.word_wrap = True; p = cell.text_frame.paragraphs[0]
                    add_runs(p, [(t, b2 or r == 0 or hl, i2, m2) for t, b2, i2, m2 in runs(cells[c] if c < len(cells) else '')], fs, 'FFFFFF' if r == 0 else INK)
        elif k == 'tree':
            nodes, tw, slot, bh, rowh, fs, th = tree_geom(it[1], w, size); x0 = x + (w - tw) / 2
            X = lambda n: x0 + n['x'] * slot + slot / 2; Y = lambda n: y + n['d'] * rowh
            for n in nodes:
                for kd in n['kids']:
                    c = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(X(n)), Inches(Y(n) + bh), Inches(X(kd)), Inches(Y(kd)))
                    c.line.color.rgb = RGB('9FB8B2'); c.line.width = Pt(1.5)
            for n in nodes:
                leaf = not n['kids']
                s = box(slide, X(n) - n['bw'] / 2, Y(n), n['bw'], bh, fill='FFF7E0' if leaf else TINT, line='D97706' if leaf else TEAL,
                        shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.5 if leaf else 0.2, name='Tree node')
                tf = s.text_frame; tf.word_wrap = True; tf.margin_left = tf.margin_right = Inches(0.05); tf.margin_top = tf.margin_bottom = 0
                tf.vertical_anchor = MSO_ANCHOR.MIDDLE
                p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER; add_runs(p, [(n['label'], True, False, False)], fs, '7A4B00' if leaf else '134E4A')
            for n in nodes:
                for kd in n['kids']:
                    if not kd['edge']: continue
                    # the label sits 65 % of the way down its branch, where sibling branches are already apart
                    ef = max(12, fs - 3); f = 0.65
                    mx, my = X(n) + (X(kd) - X(n)) * f, Y(n) + bh + (Y(kd) - Y(n) - bh) * f; ew = text_w(kd['edge'], ef, 'i') + 0.14
                    s = box(slide, mx - ew / 2, my - 0.15, ew, 0.3, fill='FFFFFF', name='Branch label'); tf = s.text_frame; tf.word_wrap = False
                    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0; tf.vertical_anchor = MSO_ANCHOR.MIDDLE
                    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER; add_runs(p, [(kd['edge'], False, True, False)], ef, MUTED)
        elif k == 'pre':
            s = box(slide, x, y, w, h, fill='F4F8F7', line='DFE5E3', shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.04, name='Text block')
            tf = s.text_frame; tf.word_wrap = True; tf.margin_left = tf.margin_right = Inches(0.15); tf.vertical_anchor = MSO_ANCHOR.MIDDLE
            for j, ln in enumerate(it[1].split('\n')):
                p = tf.paragraphs[0] if j == 0 else tf.add_paragraph(); p.alignment = PP_ALIGN.LEFT; add_runs(p, [(ln or ' ', False, False, True)], 16, INK)
        elif k == 'cols':
            cw = (w - 0.4) / 2
            for c, part in enumerate(it[1]):
                yy = y
                for sub in part: yy += draw(slide, sub, x + c * (cw + 0.4), yy, cw, size) + GAP
        return h

    # ── one section → pages of items; a lead-in line ("Step 1: …") moves on with what it introduces ──
    def lead(e):
        s = e[1].strip() if isinstance(e[1], str) else ''
        return e[0] == 'h' or (e[0] == 'p' and len(s) < 150 and (s.endswith(':') or s.endswith('.**') or s.endswith(':**') or (s.startswith('**') and s.endswith('**'))))
    def paginate(items, size):
        pages, y, q, guard = [[]], 0.0, list(items), 0
        def new_page(it):
            nonlocal y
            cur, carry = pages[-1], None
            if cur and cur[-1][0] == 'text' and lead(cur[-1][1][-1]):
                last = cur[-1]; cand = ('text', [last[1][-1]])
                if measure(cand, FW, size) + GAP + measure(it, FW, size) <= H:
                    if len(last[1]) > 1: cur[-1] = ('text', last[1][:-1]); carry = cand
                    elif len(cur) > 1: cur.pop(); carry = cand
            pages.append([]); y = 0.0
            if carry and it[0] == 'text': it = ('text', carry[1] + it[1]); carry = None
            q.insert(0, it)
            if carry: q.insert(0, carry)
        while q and guard < 400:
            guard += 1; it = q.pop(0); h = measure(it, FW, size)
            if y + h <= H + 0.01: pages[-1].append(it); y += h + GAP; continue
            if it[0] == 'text' and len(it[1]) > 1:                     # a long run of text: as much as fits here, the rest on the next slide
                k, hh = 0, 0.0
                while k < len(it[1]) and y + hh + entry_h(it[1][k], FW, size) <= H + 0.01: hh += entry_h(it[1][k], FW, size); k += 1
                if k > 1 and lead(it[1][k - 1]): k -= 1
                if k == 0 and not pages[-1]: k = 1
                if k:
                    pages[-1].append(('text', it[1][:k])); q.insert(0, ('text', it[1][k:])); pages.append([]); y = 0.0; continue
            if it[0] == 'cols' and h > H:                               # two columns taller than a slide: one after the other
                q[0:0] = [x for part in it[1] for x in part]; continue
            if pages[-1]: new_page(it); continue
            pages[-1].append(it); y += h + GAP                         # alone on a slide and still too tall: the check below reports it
        return [p for p in pages if p]
    TOO_TALL = []
    def content_slide(kicker, head, mark):
        s = prs.slides.add_slide(LT); bg(s, 'FFFFFF')
        c = box(s, L, 0.72, 0.58, 0.58, fill=TEAL, shape=MSO_SHAPE.OVAL, name='Section mark'); tf = c.text_frame
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0; tf.vertical_anchor = MSO_ANCHOR.MIDDLE; tf.word_wrap = False
        p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER; add_runs(p, [(mark, True, False, False)], 18 if len(mark) < 3 else 13, 'FFFFFF', HEAD)
        title(s, head, L + 0.82, 0.66, R - L - 0.82, 0.7, fit(head, R - L - 0.82, (30, 27, 24)), DARK, MSO_ANCHOR.MIDDLE)
        k, ktf = tbox(s, L, 0.28, FW, 0.3, name='Kicker'); add_runs(ktf.paragraphs[0], [(kicker.upper(), True, False, False)], 12, TEAL)
        return s
    def section_slides(kicker, head, mark, blocks):
        """one block group → as few slides as possible, with the largest text (24 → 18 pt) that keeps that number"""
        items = items_of(blocks)
        if not items: return 0
        sizes = (24, 22, 20, 18)
        res = {sz: paginate(items, sz) for sz in sizes}
        m = min(len(v) for v in res.values()); size = next(sz for sz in sizes if len(res[sz]) == m); pages = res[size]
        for j, page in enumerate(pages):
            s = content_slide(kicker, head + (f' ({j + 1}/{len(pages)})' if len(pages) > 1 else ''), mark)
            y = TOP
            for it in page: y += draw(s, it, L, y, FW, size) + GAP
            if y - GAP > BOT + 0.05: TOO_TALL.append(f'{kicker} › {head}')
        return len(pages)

    # ── cover ──
    s = prs.slides.add_slide(LT); bg(s, DARK)
    k, ktf = tbox(s, 0.8, 0.55, 11.7, 0.4); add_runs(ktf.paragraphs[0], [('Sri Manakula Vinayagar Engineering College · Department of AI and Data Science', False, False, False)], 14, 'B7E4DC')
    k, ktf = tbox(s, 0.8, 1.4, 11.7, 0.4); add_runs(ktf.paragraphs[0], [(f'{C["code"]} · {C["title"]}'.upper(), True, False, False)], 14, MINT)
    head = f'Unit {unit["id"]} · {unit["name"]}'; hs = fit(head, 11.7, (44, 38, 32))
    title(s, head, 0.8, 1.9, 11.7, 1.0, hs, 'FFFFFF')
    nt = len(topics)
    k, ktf = tbox(s, 0.8, 3.15, 11.7, 0.5)
    add_runs(ktf.paragraphs[0], [('Semester exam notes: key ideas for revision · ' + (unit['co'] + ' · ' if unit['co'] != '—' else '') + f'{nt} topic{"s" if nt != 1 else ""} · full notes and programs in the PDF', False, True, False)], 20, 'D5F5EF')
    half = math.ceil(nt / 2)
    for c, chunk in enumerate((topics[:half], topics[half:])):
        if not chunk: continue
        k, ktf = tbox(s, 0.8 + c * 6.0, 4.1, 5.8, 3.0, name='Topic list')
        for j, (n, t) in enumerate(chunk):
            p = ktf.paragraphs[0] if j == 0 else ktf.add_paragraph(); p.space_after = Pt(6)
            add_runs(p, [(f'{n}   ', True, False, False)], 18, MINT); add_runs(p, [(t, False, False, False)], 18, 'FFFFFF')
    # ── topics: the slides are a short reference (the PDF is the full notes): each topic's "# Slides" part, one slide per "##" ──
    for T in topics_data:
        num, ttl = T['num'], T['title']
        kicker = f'Unit {unit["id"]} · Topic {num} · {ttl}'
        if not T['slides']: print(f'  ⚠ Topic {num}: no "# Slides" part, so it has no slides'); continue
        for sl in T['slides']:
            n = section_slides(kicker, plain(sl['title']), str(num), sl['blocks'])
            if n > 1: print(f'  ⚠ Topic {num}: the slide "{plain(sl["title"])}" needs {n} slides at 18 pt: shorten it to fit one')
    # ── the unit's 13-mark questions: the first Part B question of every topic ──
    qs = []
    for T in topics_data:
        partb = False
        for b in T['notes']:
            if b['t'] == 'p' and re.search(r'part b', plain(b['s']), re.I): partb = True; continue
            if partb and b['t'] in ('ul', 'ol') and b['items']: qs.append(f'**Topic {T["num"]}.** ' + b['items'][0]); break
    if qs: section_slides(f'Unit {unit["id"]} · Revision', 'Part B questions (13 marks)', '★', [{'t': 'ul', 'items': qs}])
    prs.save(path)
    shutil.rmtree(tmp, ignore_errors=True)
    for t in TOO_TALL: print('  ⚠ slide content may be too tall:', t)
    return len(prs.slides)

# ───────────────────────── main ─────────────────────────
def main():
    for st in (sys.stdout, sys.stderr): st.reconfigure(encoding='utf-8')   # Windows consoles default to cp1252
    ap = argparse.ArgumentParser(); ap.add_argument('unit'); ap.add_argument('--only', type=int, nargs='*'); ap.add_argument('--out')
    ap.add_argument('--no-pptx', action='store_true'); ap.add_argument('--no-pdf', action='store_true'); a = ap.parse_args()
    C = course(); ui = int(a.unit[1:]); unit = C['units'][ui]
    src = ROOT / 'notes' / 'src' / a.unit
    files = sorted(src.glob('*.md'), key=lambda p: int(p.stem))
    if a.only: files = [f for f in files if int(f.stem) in a.only]
    if not files: sys.exit(f'no notes in {src}')
    global topics_data; topics_data = []
    for f in files:
        T = parse_topic(f)
        for b in T['prog']:
            if b['t'] == 'fence' and b['lang'] == 'python': b['out'] = run_python(b['src'], f'Topic {T["num"]}')
        topics_data.append(T)
        print(f'  ✓ Topic {T["num"]}: program ran')
    out = (ROOT / a.out).resolve() if a.out else ROOT / 'notes'                       # drafts: --out notes/_draft/<name> (inside the lab, so the page finds its fonts)
    if ROOT not in out.parents and out != ROOT: sys.exit('--out must be a folder inside the lab, e.g. notes/_draft/12')
    out.mkdir(parents=True, exist_ok=True)
    pages, toc = [], []
    for T in topics_data:
        ttl, h = topic_pages(T, C, unit); T['title'] = ttl; pages.append(h); toc.append((T['num'], ttl))
    MATH_OUT = []
    if MATH:
        r = subprocess.run(['node', str(ROOT / 'tools' / 'notes_katex.js')], input=json.dumps(MATH), capture_output=True, text=True, encoding='utf8')
        if r.returncode: sys.exit('KaTeX: ' + r.stderr)
        MATH_OUT = json.loads(r.stdout)
        bad = [m['err'] for m in MATH_OUT if isinstance(m, dict)]
        if bad: sys.exit('✗ KaTeX cannot read:\n  ' + '\n  '.join(bad))
    fill = lambda s: re.sub('\x01(\\d+)\x01', lambda m: MATH_OUT[int(m.group(1))], s)
    body = fill(''.join(pages))
    uname = f'Unit {unit["id"]} · {unit["name"]}'
    jump = ''.join(f'<a href="#t{n}">{n} · {html.escape(t)}</a>' for n, t in toc)
    rel = (lambda p: os.path.relpath(ROOT / p, out).replace('\\', '/'))
    R = rel('.') + '/'
    page = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(uname)} · Semester exam notes · {C["code"]}</title>
<link rel="stylesheet" href="{R}vendor/fonts/fonts.css"><link rel="stylesheet" href="{R}vendor/katex/katex.min.css"><link rel="stylesheet" href="{R}css/notes.css">
<style>body{{margin:0;background:#f7f6f2;padding:0 12px 30px}}@media print{{html,body{{margin:0;background:#fff;padding:0}}}}
@page{{size:A4;margin:18mm 18mm 18mm;@bottom-left{{content:'{C["code"]} · {html.escape(C["title"])} · Semester exam notes';font:7.5pt Inter,sans-serif;color:#8a948f}}@bottom-right{{content:'Page ' counter(page);font:7.5pt Inter,sans-serif;color:#8a948f}}}}
@page prog{{margin:16mm 12mm 17mm}}{FIT_CSS}</style></head>
<body><div class="ntbar"><b>📘 {html.escape(uname)} · notes</b><div class="acts"><a class="ntbtn pri" href="{a.unit}.pdf" download>⬇ PDF</a><a class="ntbtn" href="{a.unit}.pptx" download>⬇ PPT</a><button class="ntbtn" type="button" onclick="print()">🖨 Print</button></div></div>
<nav class="ntjump">{jump}</nav>
<div class="nt">{cover_html(C, unit, toc, R)}{body}</div>
{FIT_JS}
</body></html>'''
    (out / f'{a.unit}.html').write_text(page, encoding='utf8')
    data = {'unit': unit['id'], 'name': unit['name'], 'topics': [{'num': n, 'title': t} for n, t in toc], 'html': cover_html(C, unit, toc, '') + body}
    (out / f'{a.unit}.js').write_text(f'/* built by tools/build_notes.py from notes/src/{a.unit}/ — do not edit by hand */\n(window.NOTES_DATA = window.NOTES_DATA || {{}})[{json.dumps(a.unit)}] = {json.dumps(data, ensure_ascii=False)};\n', encoding='utf8')
    print(f'  ✓ {out / (a.unit + ".html")}')
    if not a.no_pdf:
        pdf = out / f'{a.unit}.pdf'
        if pdf.exists(): pdf.unlink()
        if make_pdf(out / f'{a.unit}.html', pdf):
            print(f'  ✓ {pdf}'); page_report(pdf, [T['num'] for T in topics_data])
    if not a.no_pptx:
        n = make_pptx(out / f'{a.unit}.pptx', C, unit, toc); print(f'  ✓ {out / (a.unit + ".pptx")} ({n} slides)')

if __name__ == '__main__':
    main()
