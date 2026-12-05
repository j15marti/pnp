from itertools import product
from random import Random
r=Random(20261204)
def val(op,xs):
    if op in ('0','1'): return int(op)
    if op=='not': return 1-xs[0]
    if op=='and': return xs[0]&xs[1]
    if op=='or': return xs[0]|xs[1]
    raise ValueError(op)
def evaluate(gates):
    a=[]
    for op,ps in gates:a.append(val(op,[a[p] for p in ps]))
    return a
def accepts(gates,masks,b):
    if any(m not in (1,2,3) for m in masks):return False
    for j,(op,ps) in enumerate(gates):
        for args in product(*[[a for a in (0,1) if masks[p]&(1<<a)] for p in ps]):
            if not masks[j]&(1<<val(op,args)):return False
    return bool(masks[-1]&(1<<b)==0)
count=0;admitted=0
for _ in range(160):
    g=[(r.choice(('0','1')),())]
    for j in range(1,r.randrange(3,8)):
        op=r.choice(('0','1','not','and','or'));ar={'0':0,'1':0,'not':1,'and':2,'or':2}[op]
        g.append((op,tuple(r.randrange(j) for _ in range(ar))))
    actual=evaluate(g)
    assert accepts(g,[1<<a for a in actual],1-actual[-1])
    for masks in product((1,2,3),repeat=len(g)):
        for b in (0,1):
            a=accepts(g,masks,b)
            if a:
                assert actual[-1]!=b and all(m&(1<<v) for m,v in zip(masks,actual))
                admitted+=1
            count+=1
def holds(cl,a):return any(a[abs(l)-1]==int(l>0) for l in cl)
def gate_clauses(op,z,x,y):
    if op=='and':return [(-x,-y,z),(x,-z),(y,-z)]
    return [(x,y,-z),(-x,z),(-y,z)]
checks=0
for op in ('and','or'):
    for a in product((0,1),repeat=3):
        assert all(holds(c,a) for c in gate_clauses(op,1,2,3))==(a[0]==val(op,a[1:]));checks+=1
for _ in range(200):
    depth=r.randrange(0,6);bits=[r.randrange(2) for _ in range(2**depth)]
    quant=[r.choice(('and','or')) for _ in range(depth)]
    def tree(level,j):
        if level==depth:return bits[j]
        return val(quant[level],[tree(level+1,2*j),tree(level+1,2*j+1)])
    v=bits[:]
    for op in quant[::-1]:v=[val(op,v[j:j+2]) for j in range(0,len(v),2)]
    assert tree(0,0)==v[0];checks+=1
print(f'{count} mask/output cases; {admitted} admitted; {checks} gate/tree checks; zero failures')
cut_checks=0
for _ in range(1000):
    g=[(r.choice(('0','1')),())]
    for j in range(1,r.randrange(3,100)):
        op=r.choice(('0','1','not','and','or'));ar={'0':0,'1':0,'not':1,'and':2,'or':2}[op]
        g.append((op,tuple(r.randrange(j) for _ in range(ar))))
    deg=[0]*len(g)
    for op,ps in g:
        for p in ps:deg[p]+=1
    cuts={j for j,d in enumerate(deg) if d>1};cache={};visits=[0]*len(g)
    def evalpart(j):
        if j in cache:return cache[j]
        visits[j]+=1
        op,ps=g[j];return val(op,[evalpart(p) for p in ps])
    for j in sorted(cuts):cache[j]=evalpart(j)
    assert evalpart(len(g)-1)==evaluate(g)[-1]
    assert max(visits)<=1
    cut_checks+=1
print(f'{cut_checks} cutset/forest comparisons; zero failures')
