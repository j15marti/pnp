#!/usr/bin/env python3
"""Search for counterexamples to CANDIDATE C1: for a connected arrangement of
complement-symmetric factors, pw_linear = pw_coord - 1.  Deterministic seeds."""
import random, json, hashlib
import importlib.util, os
_sp = importlib.util.spec_from_file_location("pi", os.path.join(os.path.dirname(os.path.abspath(__file__)), "0001_period_interface.py"))
_pi = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_pi)
make_factor, nae_rows, exact_weight_rows, exact_pathwidths, components = _pi.make_factor, _pi.nae_rows, _pi.exact_weight_rows, _pi.exact_pathwidths, _pi.components
def gen(rng):
    n = rng.randint(3, 11); m = rng.randint(2, 11)
    fac = []
    for _ in range(m):
        kind = rng.choice(['nae3', 'b4', 'e4', 'xor2', 'nae2'])
        k = {'nae3': 3, 'b4': 4, 'e4': 4, 'xor2': 2, 'nae2': 2}[kind]
        if k > n: kind, k = 'xor2', 2
        rows = {'nae3': nae_rows(3), 'b4': exact_weight_rows(4, 2), 'e4': [0, 15],
                'xor2': [0, 3], 'nae2': [1, 2]}[kind]
        fac.append(make_factor(rng.sample(range(n), k), rows))
    return fac
rng = random.Random(4242)
stats = dict(instances=0, connected=0, counterexamples=[], diff_hist={})
for t in range(1500):
    fac = gen(rng); m = len(fac)
    if components(list(range(m)), fac) != 1: continue
    stats['connected'] += 1
    pl, pc, _, _ = exact_pathwidths(fac)
    d = pc - pl
    stats['diff_hist'][d] = stats['diff_hist'].get(d, 0) + 1
    if d != 1 and len(stats['counterexamples']) < 5:
        stats['counterexamples'].append(dict(pw_linear=pl, pw_coord=pc, factors=[(list(f[0]), f[1]) for f in fac]))
    stats['instances'] += 1
s = json.dumps(stats, indent=1, sort_keys=True)
open('0001_candidate_check_results.json', 'w').write(s + '\n')
print(s[:3000]); print('sha256', hashlib.sha256((s + '\n').encode()).hexdigest())
