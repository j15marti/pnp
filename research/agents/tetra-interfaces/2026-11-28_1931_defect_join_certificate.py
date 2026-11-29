"""Check the quarter-mass counterexample to the packed-defect local relaxation.
Usage: python3 script.py RANDOM-3CNF-40.cnf
Exact integer arithmetic; group IDs are 1-based original DIMACS IDs.
The native lift is separate; this checker does not decide SAT.
"""
import base64, zlib, hashlib, sys, itertools, collections
from pathlib import Path
PACK=[[11,32,43,68],[21,42,88,147],[16,25,29,36,60,175],[38,45,46,48,50,62],[3,40,47,53,69,114],[13,19,23,56,57,83],[10,86,100,137],[7,12,20,54,72,146],[30,66,105,164],[8,37,55,58,129,133],[9,75,77,181],[26,52,64,78,94,156],[67,87,93,182],[18,33,44,84,97,166],[4,6,79,82,131,138],[15,51,70,71,81,96,110,145],[24,63,65,89,98,101,111,121],[5,31,41,115,132,170],[61,73,85,90,102,120,123,169],[1,39,76,80,108,117,126,130,174,178],[107,109,112,116,118,127,136,144,148,163],[103,152,158,165],[27,49,139,142,153,154,157,160],[17,74,92,99,134,150,151,155,161,162,167,168,171,176]]
DATA="eNqNVlsOwzAIu9A+gPsfbtP6SMA2RFWVVGkAB2PiH/s9/n/9Hu2dPd8Ga9cT98vWHfZzS3W2e/Bt3/IZQ2TMmheUOs4dPfeSI8Oo91MxiXb9axQRz4S/e66R5Ynj6zCwCHksUSJ/MsLmaG/ZimSjImXnFJAjljeOBs9MMa2e2Z7RyheHDCsmT1nBGeeZriPGVGZb1YmXjBrd1+E7qempQjVb59rV+JQeaXydXp1oHePihE9rhVInk4y0wXskbndqes6eTjVy/VmrO5XDkXQiK1gULFUnVGVlK7sKdxnjHvSZ1U5SlUv1uF5tWGXkvuOUZZoTXGWM9LXV1fSdoeupAX0P+0mQr33s/fHz17eRhS8Io865NOlg3RdwVzCoS2RBjnPKrdJV5PK79gUDONGk"
raw=Path(sys.argv[1]).read_bytes()
assert len(raw)*8==17480 and hashlib.sha256(raw).hexdigest()=="cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67"
C={i:tuple(map(int,l.split()[:-1])) for i,l in enumerate(raw.decode().splitlines()[1:],1)}
a=zlib.decompress(base64.b64decode(DATA))
assert hashlib.sha256(a).hexdigest()=="eeffe9ed5b1b2e25d510ca02dbd2e54140b7669c0e2ded8de7b864751cce9d48"
weights=iter(map(int,a.decode().split(",")))
S={i:tuple(sorted(map(abs,c))) for i,c in C.items()}
P={}; D={}; M={}; seen=set()
for i,c in C.items():
    p={}; d=0
    for b in itertools.product((0,1),repeat=3):
        k=sum(b[S[i].index(abs(l))]^(l<0) for l in c)
        if not k: continue
        w=next(weights); assert 0<=w<=4
        if w:p[b]=w
        if k==2:d+=w
    assert sum(p.values())==4
    P[i]=p;D[i]=d
    for j in range(1,4):
        for T in itertools.combinations(S[i],j):
            marg=collections.Counter()
            for b,w in p.items():marg[tuple(b[S[i].index(v)] for v in T)]+=w
            if T in M:assert M[T]==marg
            else:M[T]=marg
assert next(weights,None) is None
assert sum(D.values())==96
for g in PACK:
    xor=0; rhs=0
    for i in g:
        assert i not in seen;seen.add(i)
        for l in C[i]:xor^=1<<abs(l)
        rhs^=1^(sum(l<0 for l in C[i])%2)
    assert xor==0 and rhs==1 and sum(D[i] for i in g)==4
assert all(D[i]==0 for i in C if i not in seen)
# Full group one-hot distributions exist on defect labels alone.
# However, two groups have no joint assignment on the *positive mass supports*.
# This does not mean that either original group is UNSAT.
empty=[]; missing=0; total=0; affected=0
for g in PACK:
    V=tuple(sorted(set().union(*(set(S[i]) for i in g))))
    cover=collections.defaultdict(set);n=0
    for b in itertools.product((0,1),repeat=len(V)):
        total+=1
        w={i:tuple(b[V.index(v)] for v in S[i]) for i in g}
        if all(w[i] in P[i] for i in g):
            d=sum(sum(w[i][S[i].index(abs(l))]^(l<0) for l in C[i])==2 for i in g)
            if d!=1:continue
            n+=1
            for i in g:cover[i].add(w[i])
    delta=sum(len(set(P[i])-cover[i]) for i in g)
    missing+=delta;affected+=bool(delta)
    if not n:empty.append(g)
assert total==330944 and missing==141 and affected==20
assert empty==[PACK[0],PACK[20]]
print({"local_mass_feasible":True,"minimum_defect_expectation":24,"groups":24,"one_defect_support_empty":empty,"unsupported_positive_rows":missing,"affected_groups":affected,"tested_assignments":total})
