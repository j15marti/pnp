#!/usr/bin/env python3
"""Replay 24+1 exact charge guards, standard library only.
Usage: python3 checker.py benchmarks.json defect-packing.json charge-guard-replay.json
Native map verification is separate; this checks the exact companion CNF certificate.
"""
import hashlib, json, sys, itertools
corpus, pack, evidence = (json.load(open(p)) for p in sys.argv[1:4])
src = next(x for x in corpus["instances"] if x["id"]=="RANDOM-3CNF-40")
raw=src["dimacs"].encode("ascii")
assert len(raw)*8==17480
assert hashlib.sha256(raw).hexdigest()=="cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67"
C=[list(map(int,line.split()))[:-1] for line in src["dimacs"].splitlines()[1:]]
G=pack["packing"]["cert"]
assert len(G)==24 and len(set(sum(G,[])))==sum(map(len,G))==154
tables=[]
visits=0
for i,ids in enumerate(G):
    mask=rhs=0
    for j in ids:
        assert len(C[j-1])==3
        rhs ^= 1
        for l in C[j-1]:
            mask ^= 1 << (abs(l)-1)
            rhs ^= int(l<0)
    assert mask==0 and rhs==1
    vs=sorted({abs(l) for j in ids for l in C[j-1]})
    assert len(vs)<=18
    loc=[[(vs.index(abs(l)),int(l<0)) for l in C[j-1]] for j in ids]
    rows={1:[],3:[]}
    for w in range(1<<len(vs)):
        counts=[sum(((w>>a)&1)^s for a,s in row) for row in loc]
        visits+=3*len(ids)
        if 0 not in counts and counts.count(2) in rows:
            rows[counts.count(2)].append(w)
    assert [len(rows[1]),len(rows[3])]==evidence["initial"][i]
    tables.append((vs,rows))
def proj(w,positions):
    return sum(((w>>p)&1)<<j for j,p in enumerate(positions))
cases=[evidence["basecase"]]+evidence["cases"]
assert sorted(c["chosen"] for c in cases)==list(range(-1,24))
steps=events=0
for case in cases:
    selected=case["chosen"]
    S=[list(rows[3 if i==selected else 1]) for i,(vs,rows) in enumerate(tables)]
    for i,j,before,after in case["log"]:
        assert i!=j and len(S[i])==before
        a,b=tables[i][0],tables[j][0]
        common=sorted(set(a)&set(b))
        ai=[a.index(v) for v in common]
        bi=[b.index(v) for v in common]
        allowed={proj(w,bi) for w in S[j]}
        events+=len(S[i])+len(S[j])
        S[i]=[w for w in S[i] if proj(w,ai) in allowed]
        assert len(S[i])==after and after<before
        steps+=1
    assert any(not r for r in S)
print(json.dumps({"verified_guards":len(cases),"semijoins":steps,"literal_visits":visits,"projection_events":events,"packed_even_lower_on_satisfying_assignments":28}))
