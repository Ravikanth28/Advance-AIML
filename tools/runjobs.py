import json, sys, io, re, builtins, contextlib
jobs = json.load(open(sys.argv[1], encoding='utf8'))
bad = 0
for j in jobs:
    lines = j['input'].split('\n') if j['input'] else []
    buf = io.StringIO()
    def inp(prompt=''):
        buf.write(prompt); return lines.pop(0)
    ns = {'input': inp}
    try:
        with contextlib.redirect_stdout(buf):
            exec(j['code'], ns)
        err = ''
    except ModuleNotFoundError as e:
        print(f"SKIP {j['name']}: {e}"); continue
    except Exception as e:
        err = repr(e)
    out = buf.getvalue()
    res = []
    for t in j.get('tests', []):
        try: res.append(bool(eval(t['py'], ns)) if 'py' in t else bool(re.search(t['re'], out)))
        except Exception: res.append(False)
    ok = not err and all(res) and ('expect' not in j or out.strip() == j['expect'])
    if 'opts' in j: ok = ok and j['expect'] in j['opts'] and len(set(j['opts'])) == len(j['opts'])
    if j.get('mustFail'): ok = not ok
    bad += not ok
    print(('OK  ' if ok else 'FAIL'), j['name'], err, res, repr(out[-160:]) if not ok or j['name'].startswith(('example','real')) else '')
print('failures:', bad)
