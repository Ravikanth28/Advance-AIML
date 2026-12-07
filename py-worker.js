/* Python engine for the ML lab. Runs in a Web Worker so a stuck program never freezes the page.
   Pyodide (Python compiled to WebAssembly) and its packages (numpy, pandas, matplotlib, scikit-learn …)
   are loaded from the jsDelivr CDN at run time: nothing is installed on the computer.
   The browser keeps them in its normal web cache, so the second visit is fast. */
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/';
importScripts(PYODIDE_URL + 'pyodide.js');

const DRIVER = String.raw`
import sys, io, json, builtins, base64, traceback, math, types, warnings
warnings.filterwarnings('ignore', message='.*non-interactive.*')   # plt.show() with the image backend
warnings.filterwarnings('ignore', category=DeprecationWarning)

_MAX_STEPS = 1500

class _Out:
    def __init__(self):
        self.out = []      # what the program printed (used by the tests)
        self.view = []     # the same, with typed input shown after each prompt
    def write(self, s):
        self.out.append(s); self.view.append(s)
        return len(s)
    def flush(self): pass

def _short(s, n=60):
    s = str(s)
    return s if len(s) <= n else s[:n - 1] + '…'

def _scalar(v):
    if isinstance(v, float):
        if math.isnan(v): return 'nan'
        r = round(v, 4)
        return str(int(r)) + '.0' if r == int(r) and abs(r) < 1e15 else repr(r)
    if isinstance(v, str): return repr(v)
    try:
        import numpy as np
        if isinstance(v, np.generic): return _scalar(v.item())
    except Exception: pass
    return _short(repr(v))

def _is_scalar(v):
    if isinstance(v, (int, float, str, bool, type(None))): return True
    try:
        import numpy as np
        return isinstance(v, np.generic)
    except Exception: return False

def _snap_value(v):
    t = type(v).__name__
    if _is_scalar(v): return {'k': 's', 'type': t, 'v': _scalar(v)}
    if isinstance(v, (list, tuple)):
        if len(v) <= 24 and all(_is_scalar(x) for x in v):
            return {'k': 'a', 'type': t, 'v': [_scalar(x) for x in v]}
        return {'k': 's', 'type': t, 'v': _short(repr(v), 80)}
    if isinstance(v, set):
        return {'k': 's', 'type': t, 'v': _short(repr(v), 80)}
    if isinstance(v, dict):
        if len(v) <= 14:
            return {'k': 'd', 'type': t, 'v': [[_scalar(a), _scalar(b) if _is_scalar(b) else _short(repr(b), 40)] for a, b in v.items()]}
        return {'k': 's', 'type': t, 'v': _short(repr(v), 80)}
    mod = type(v).__module__ or ''
    if mod.startswith('numpy') and t == 'ndarray':
        if v.ndim == 1 and v.size <= 24: return {'k': 'a', 'type': 'array', 'v': [_scalar(x) for x in v.tolist()]}
        if v.ndim == 2 and v.shape[0] <= 8 and v.shape[1] <= 8:
            return {'k': 'm', 'type': 'array %dx%d' % v.shape, 'v': [[_scalar(x) for x in row] for row in v.tolist()]}
        return {'k': 's', 'type': 'array ' + 'x'.join(map(str, v.shape)), 'v': _short(repr(v), 80)}
    if mod.startswith('pandas') and t == 'DataFrame':
        h = v.head(8)
        return {'k': 'df', 'type': 'DataFrame %dx%d' % v.shape, 'cols': [str(c) for c in h.columns],
                'v': [[_scalar(x) for x in row] for row in h.itertuples(index=False)], 'more': max(0, len(v) - 8)}
    if mod.startswith('pandas') and t == 'Series':
        if len(v) <= 14:
            return {'k': 'd', 'type': 'Series', 'v': [[_scalar(a), _scalar(b)] for a, b in v.items()]}
        return {'k': 's', 'type': 'Series (%d)' % len(v), 'v': _short(repr(v.head(5).tolist()), 80)}
    return None   # modules, functions, classes, models: not shown

def _snap(ns):
    out = []
    for name, v in list(ns.items()):
        if name.startswith('_') or isinstance(v, (types.ModuleType, types.FunctionType, type, types.BuiltinFunctionType)): continue
        try: s = _snap_value(v)
        except Exception: s = None
        if s is not None:
            s['name'] = name; out.append(s)
    return out

class _TooMany(Exception): pass

def _user_line(tb):
    line = None
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == '<main>': line = tb.tb_lineno
        tb = tb.tb_next
    return line

def _friendly(e, line):
    name = type(e).__name__
    msg = str(e)
    where = ('Line %d: ' % line) if line else ''
    hints = {
        'NameError': 'A name is used before it is given a value, or it is spelled differently.',
        'IndentationError': 'The spaces at the start of a line are wrong. Inside if / for / def, indent by 4 spaces.',
        'SyntaxError': 'Python cannot read this line. Check for a missing : ) ] or quote.',
        'ZeroDivisionError': 'Something was divided by 0.',
        'IndexError': 'The list has no item at that position (positions start at 0).',
        'KeyError': 'That key is not in the dictionary / column is not in the table.',
        'TypeError': 'Two values of the wrong types were used together (for example text + number).',
        'ValueError': 'The value has the right type but cannot be used (for example int("abc"), or log of 0).',
        'EOFError': 'The program asked for more input than the Input box has.',
        'ModuleNotFoundError': 'This library is not available in the browser lab.',
    }
    if isinstance(e, _TooMany):
        return 'Stopped after %d steps: the tracer shows short programs only (is there an endless loop?). Press Run to run it fully.' % _MAX_STEPS
    if isinstance(e, SyntaxError):
        line = e.lineno; where = ('Line %d: ' % line) if line else ''
        msg = e.msg
    return '%s%s: %s\n%s' % (where, name, msg, hints.get(name, ''))

def _images():
    if 'matplotlib.pyplot' not in sys.modules: return []
    import matplotlib.pyplot as plt
    imgs = []
    for n in plt.get_fignums():
        fig = plt.figure(n)
        b = io.BytesIO(); fig.savefig(b, format='png', dpi=96, bbox_inches='tight')
        imgs.append(base64.b64encode(b.getvalue()).decode())
    plt.close('all')
    return imgs

def _execute(code, stdin, tests, trace):
    out = _Out()
    lines = stdin.split('\n') if stdin else []
    if lines and lines[-1] == '': lines.pop()
    def _input(prompt=''):
        out.write(str(prompt))
        if not lines: raise EOFError('no more input')
        v = lines.pop(0)
        out.view.append('\u0001' + v + '\u0002\n')
        return v
    ns = {'__name__': '__main__', 'input': _input}
    steps = [{'line': None, 'vars': [], 'out': '', 'start': True}]
    state = {'cur': None, 'frame': None}
    def view(): return ''.join(out.view)
    def tracer(frame, event, arg):
        if frame.f_code.co_filename != '<main>': return None
        if event == 'line':
            if state['cur'] is not None:
                f = state['frame']
                steps.append({'line': state['cur'], 'vars': _snap(f.f_locals if f is not None and f.f_code.co_name != '<module>' else ns), 'fn': (f.f_code.co_name if f is not None and f.f_code.co_name != '<module>' else ''), 'out': view()})
                if len(steps) > _MAX_STEPS: raise _TooMany()
            state['cur'] = frame.f_lineno; state['frame'] = frame
        elif event == 'return' and frame.f_code.co_name != '<module>':
            if state['cur'] is not None:
                steps.append({'line': state['cur'], 'vars': _snap(frame.f_locals), 'fn': frame.f_code.co_name, 'out': view(), 'ret': _scalar(arg) if _is_scalar(arg) else _short(repr(arg), 60)})
            back = frame.f_back
            if back is not None and back.f_code.co_filename == '<main>':
                state['cur'] = back.f_lineno; state['frame'] = back   # the calling line finishes next
            else:
                state['cur'] = None; state['frame'] = None
        return tracer
    err = ''
    old = sys.stdout, sys.stderr
    sys.stdout = out
    sys.stderr = io.StringIO()   # library notices (font cache, warnings) are not the program's output; errors are reported separately
    try:
        compiled = compile(code, '<main>', 'exec')
        if trace: sys.settrace(tracer)
        exec(compiled, ns)
    except BaseException as e:
        err = _friendly(e, _user_line(e.__traceback__))
    finally:
        sys.settrace(None)
        sys.stdout, sys.stderr = old
    if trace:
        if state['cur'] is not None and len(steps) <= _MAX_STEPS:
            steps.append({'line': state['cur'], 'vars': _snap(ns), 'fn': '', 'out': view()})
        if err: steps.append({'line': steps[-1]['line'], 'vars': steps[-1]['vars'], 'out': view(), 'err': err})
    results = []
    for t in (tests or []):
        if err: results.append(False); continue
        try:
            sys.stdout = io.StringIO()
            results.append(bool(eval(t, ns)))
        except Exception:
            results.append(False)
        finally:
            sys.stdout = old[0]
    try: imgs = _images()
    except Exception: imgs = []
    return json.dumps({'out': ''.join(out.out), 'view': view(), 'err': err, 'steps': steps if trace else None, 'tests': results, 'images': imgs})
`;

let py = null;
async function boot(){
  postMessage({ status: 'loading', msg: 'Loading Python…' });
  py = await loadPyodide({ indexURL: PYODIDE_URL });
  py.runPython('import os; os.environ["MPLBACKEND"] = "AGG"');
  py.runPython(DRIVER);
  postMessage({ status: 'ready', msg: 'Python ready' });
}
const booting = boot().catch(e => { postMessage({ status: 'failed', msg: String(e && e.message || e) }); throw e; });

onmessage = async ev => {
  const { id, code, input, tests, trace, files } = ev.data;
  try {
    await booting;
    // files the program may open, e.g. the student's own CSV as data.csv (📂 Bring your own CSV); they stay in this browser
    Object.entries(files || {}).forEach(([name, text]) => py.FS.writeFile(name, text));
    // load numpy / pandas / matplotlib / scikit-learn … from the CDN the first time a program imports them
    const needs = [];
    await py.loadPackagesFromImports(code, { messageCallback: m => { if (/Loading/.test(m)) { needs.push(m); postMessage({ id, status: 'packages', msg: m }); } } });
    postMessage({ id, status: 'running' });
    py.globals.set('_c', code); py.globals.set('_i', input || ''); py.globals.set('_t', py.toPy(tests || [])); py.globals.set('_tr', !!trace);
    const res = JSON.parse(py.runPython('_execute(_c, _i, _t, _tr)'));
    postMessage({ id, done: true, res });
  } catch (e) {
    postMessage({ id, done: true, res: { out: '', view: '', err: 'Error: ' + String(e && e.message || e).split('\n').slice(-2).join(' '), steps: null, tests: (tests || []).map(() => false), images: [] } });
  }
};
