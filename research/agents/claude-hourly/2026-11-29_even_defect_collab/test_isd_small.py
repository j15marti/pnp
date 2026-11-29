#!/usr/bin/env python3
"""Validate isd_lb (covering enumeration) against brute force on small random 3CNFs.
For each instance: brute-force histogram of eps<=R over all 2^n x; compare with isd_lb
output for W=floor(R/4). Usage: python3 -I test_isd_small.py /path/to/isd_lb outdir
"""
import sys, random, subprocess, json, os
binp, outdir = sys.argv[1], sys.argv[2]
rng = random.Random(20261129)
results = []
for trial in range(40):
    n = rng.choice([10, 12, 14]); m = rng.choice([4 * n + 4, 5 * n, 6 * n])
    cls = []
    for _ in range(m):
        vs = rng.sample(range(1, n + 1), 3)
        cls.append([v if rng.random() < .5 else -v for v in vs])
    path = os.path.join(outdir, 'small.cnf')
    with open(path, 'w') as f:
        f.write(f'p cnf {n} {m}\n' + ''.join(' '.join(map(str, c)) + ' 0\n' for c in cls))
    def eps(x):
        return sum(1 for c in cls if sum(((x >> (abs(l) - 1)) & 1) == (l > 0) for l in c) % 2 == 0)
    es = [eps(x) for x in range(1 << n)]
    tau = min(es); R = tau + 3; W = R // 4
    bf = {}
    for e in es:
        if e <= R: bf[e] = bf.get(e, 0) + 1
    p = subprocess.run([binp, path, str(W), str(R)], capture_output=True, text=True)
    if p.returncode == 2:   # fewer than 4 disjoint full-rank sets; skip
        results.append(dict(n=n, m=m, skipped=True)); continue
    out = json.loads(p.stdout)
    got = {e: c for e, c in out['hist']}
    results.append(dict(n=n, m=m, tau=tau, R=R, W=W, agree=(got == bf), bf=bf, isd=got))
ok = [r for r in results if not r.get('skipped')]
print(json.dumps(dict(tested=len(ok), skipped=len(results) - len(ok),
                      all_agree=all(r['agree'] for r in ok), cases=results)))
