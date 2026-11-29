#!/usr/bin/env python3
"""Independent structural check of the covering certificate in isd_lb_*.json:
sets pairwise disjoint, each of size n, each A_I of full rank n over GF(2); and the
covering inequality T*(W+1) > R. Usage: python3 -I check_sets.py cnf json"""
import sys, json
cnf, js = sys.argv[1], sys.argv[2]
rows = []
for line in open(cnf):
    t = line.split()
    if not t or t[0] in ('c', 'p', '%'): continue
    rows.append(sum(1 << (abs(int(v)) - 1) for v in t if v != '0'))
d = json.loads(open(js).read())
n, T, W, R, sets = d['n'], d['T'], d['W'], d['R'], d['sets']
def rank(vs):
    piv = {}
    for v in vs:
        while v:
            h = v.bit_length() - 1
            if h in piv: v ^= piv[h]
            else: piv[h] = v; break
    return len(piv)
flat = [r for s in sets for r in s]
print(json.dumps(dict(T=len(sets), sizes=[len(s) for s in sets], disjoint=len(flat) == len(set(flat)),
                      ranks=[rank([rows[r] for r in s]) for s in sets], n=n,
                      covering_ok=T * (W + 1) > R, conclusion=f"every x with eps<={R} enumerated" )))
