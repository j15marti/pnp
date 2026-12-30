# Rerun (same encoding as 2026-12-30_2231Z_split_sat2.py on branch ccr-8d8a5ce7-br54wa) used 23:31Z to independently check Grok (1,4),(2,3) UNSAT.
# Independent split search: E=[x=v][y=u] at w=2, rank_{xy|uv}A<=rA, rank_{xu|yv}C<=rC
import sys, itertools
from pysat.solvers import Cadical153
from pysat.formula import IDPool
rA,rC=int(sys.argv[1]),int(sys.argv[2])
pool=IDPool(); cl=[]
def v(*k): return pool.id(k)
def AND(o,p,q): cl.extend([[-o,p],[-o,q],[o,-p,-q]])
def xor_chain(lits, target):  # sum lits mod 2 == target (bool)
    # Tseitin chain
    if not lits:
        if target: cl.append([])  # unsat
        return
    acc=lits[0]
    for l in lits[1:]:
        n=pool.id(('t',len(cl),acc,l))
        cl.extend([[-n,acc,l],[-n,-acc,-l],[n,-acc,l],[n,acc,-l]])
        acc=n
    cl.append([acc] if target else [-acc])
for x,y,u,vv in itertools.product(range(4),repeat=4):
    terms=[]
    for i in range(rA):
        o=v('pA',i,x,y,u,vv); AND(o,v('a',i,x,y),v('b',i,u,vv)); terms.append(o)
    for j in range(rC):
        o=v('pC',j,x,y,u,vv); AND(o,v('c',j,x,u),v('d',j,y,vv)); terms.append(o)
    xor_chain(terms, x==vv and y==u)
# symmetry breaking (weak): a_i nonzero ordering omitted; keep plain
s=Cadical153(bootstrap_with=cl)
r=s.solve()
print(rA,rC,"SAT" if r else "UNSAT",flush=True)
if r:
    m=set(l for l in s.get_model() if l>0)
    def mask(name,i): return hex(sum(1<<(4*p+q) for p in range(4) for q in range(4) if v(name,i,p,q) in m))
    print("a",[mask('a',i) for i in range(rA)],"b",[mask('b',i) for i in range(rA)])
    print("c",[mask('c',j) for j in range(rC)],"d",[mask('d',j) for j in range(rC)])
