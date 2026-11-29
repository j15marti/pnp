"""Independent integer verifier of a facial exclusion against an authenticated projected chart.
Usage: python check_facial.py native.eb.json chart.json certificate.json
The caller must independently validate the source-to-chart projection and guard.
This checker does not accept numerical LP status as a proof.
"""
import collections
import hashlib
import json
import sys
from pathlib import Path

def check(native, chart, cert):
    assert hashlib.sha256(native).hexdigest() == cert["source"]
    assert len(native)*8 == cert["N"]
    assert hashlib.sha256(chart).hexdigest() == cert["chart_sha"]
    C = json.loads(chart)
    assert C["source"] == cert["source"]
    assert cert["guard"] == {"original_port": C["gauge_port"], "value": 0}
    F = C["factors"]
    U = {tuple(x) for x in cert["excluded"]}
    assert len(U) == len(cert["excluded"])
    assert type(cert["scale"]) is int and cert["scale"] > 0
    assert all(0 <= i < len(F) and w in F[i][2] for i,w in U)
    totals = collections.Counter()
    weights = collections.defaultdict(list)
    for i, S, a in cert["coeff"]:
        assert 0 <= i < len(F) and type(a) is int
        assert S and len(set(S)) == len(S) and set(S) <= set(F[i][1])
        S = tuple(sorted(S))
        totals[S] += a
        weights[i].append((S,a))
    assert not any(totals.values())
    mins = []
    checks = 0
    for i, (_, V, W) in enumerate(F):
        assert W
        values = []
        for w in W:
            ones = {x for j,x in enumerate(V) if (w >> j) & 1}
            q = -cert["scale"] * ((i,w) in U)
            for S,a in weights[i]:
                q += a * (-1)**len(ones.intersection(S))
                checks += 1
            values.append(q)
        mins.append(min(values))
    assert mins == cert["mins"]
    assert sum(mins) == cert["bound"] and sum(mins) >= 0
    return {"row_exclusions":len(U),"bound":sum(mins),"integer_word_term_ops":checks}

if __name__ == "__main__":
    native, chart, cert = [Path(p).read_bytes() for p in sys.argv[1:]]
    print(json.dumps(check(native,chart,json.loads(cert))))
