#!/usr/bin/env python3
"""Construct and independently replay a degree-3 GF(2) Fano NAE refutation."""
from itertools import combinations
import json
from pathlib import Path
F=[(1,2,3),(1,4,5),(1,6,7),(2,4,6),(2,5,7),(3,4,7),(3,5,6)]
n=7;D=3
M=[sum(1<<j for j in t) for d in range(D+1) for t in combinations(range(n),d)]
I={s:i for i,s in enumerate(M)}
def encode(p):return sum(1<<I[s] for s in p)
def bits(p):
    while p:
        l=p&-p;yield l.bit_length()-1;p^=l
def mult(p,j):
    out=set()
    for i in bits(p):out.symmetric_difference_update({M[i]|(1<<j)})
    assert all(s in I for s in out)
    return encode(out)
def axiom(t):
    S=[1<<(i-1) for i in t]
    return encode({0,*S,*(a|b for a,b in combinations(S,2))})
nodes=[]
def add(op,a,b=None):
    if op=='axiom':p=axiom(F[a])
    elif op=='xor':p=nodes[a][0]^nodes[b][0]
    else:p=mult(nodes[a][0],b)
    nodes.append((p,op,a,b));return len(nodes)-1
B={}
def insert(i):
    while nodes[i][0]:
        k=nodes[i][0].bit_length()-1
        if k not in B:B[k]=i;return
        i=add('xor',i,B[k])
for i in range(7):
    a=add('axiom',i);insert(a)
    for j in range(n):insert(add('mul',a,j))
assert 0 not in B
for j in range(n):
    bad=sum(1<<i for i,s in enumerate(M) if s.bit_count()==D and not s&(1<<j))
    P={}
    for i in list(B.values()):
        while nodes[i][0]&bad:
            k=(nodes[i][0]&bad).bit_length()-1
            if k not in P:P[k]=i;break
            i=add('xor',i,P[k])
        if nodes[i][0]&bad:continue
        insert(add('mul',i,j))
        if 0 in B:break
    if 0 in B:break
assert 0 in B
need=set()
def visit(i):
    if i in need:return
    need.add(i);p,op,a,b=nodes[i]
    if op!='axiom':visit(a)
    if op=='xor':visit(b)
visit(B[0]);ids={old:i for i,old in enumerate(sorted(need))}
proof=[]
for i in sorted(need):
    p,op,a,b=nodes[i];proof.append([op,a if op=='axiom' else ids[a],ids[b] if op=='xor' else b])
# Independent replay uses sets of variable masks (not the producer's encoding).
R=[]
for op,a,b in proof:
    if op=='axiom':
        S=[1<<(i-1) for i in F[a]];p={0,*S,*(u|v for u,v in combinations(S,2))}
    elif op=='xor':p=R[a]^R[b]
    else:
        p=set()
        for s in R[a]:p.symmetric_difference_update({s|(1<<b)})
    assert all(s.bit_count()<=3 for s in p);R.append(p)
assert R[-1]=={0}
print('Fano explicit refutation:',len(proof),'nodes; all replayed;', {op:sum(r[0]==op for r in proof) for op in ('axiom','mul','xor')})
Path(__file__).with_name('fano_degree3_certificate.json').write_text(json.dumps({'clauses':F,'max_degree':3,'indexing':'zero-based proof nodes and multiplication variable indices; clauses use 1-based IDs','proof':proof},indent=2)+'\n')
