"""Finite regression of dual-rail Horn semantics and indexed last-write lookup.
Not a verification of the asymptotic generator layout or hierarchy theorem.
"""
from itertools import product
from random import Random

rng = Random(20261202)

def circuit_eval(gates):
    v=[]
    for op, *args in gates:
        if op=='CONST': z=args[0]
        elif op=='NOT': z=1-v[args[0]]
        elif op=='COPY': z=v[args[0]]
        elif op=='AND': z=v[args[0]] & v[args[1]]
        elif op=='OR': z=v[args[0]] | v[args[1]]
        else: raise ValueError(op)
        v.append(z)
    return v

def rail(i,b): return 2*i+b+1

def encode(gates, accept=True):
    clauses=[]
    for i,(op,*a) in enumerate(gates):
        c0,c1=rail(i,0),rail(i,1)
        clauses.append((-c0,-c1))
        if op=='CONST': clauses.append((rail(i,a[0]),))
        elif op in ('COPY','NOT'):
            for b in (0,1):
                clauses.append((-rail(a[0],b),rail(i,b if op=='COPY' else 1-b)))
        elif op=='AND':
            clauses.extend([(-rail(a[0],1),-rail(a[1],1),c1),(-rail(a[0],0),c0),(-rail(a[1],0),c0)])
        elif op=='OR':
            clauses.extend([(-rail(a[0],0),-rail(a[1],0),c0),(-rail(a[0],1),c1),(-rail(a[1],1),c1)])
    if accept: clauses.append((-rail(len(gates)-1,0),))
    return clauses

def sat(clauses, bits):
    return all(any(bits[abs(l)-1]==(l>0) for l in c) for c in clauses)

def models(clauses,n): return [b for b in product((0,1),repeat=n) if sat(clauses,b)]

def closure(clauses):
    facts=set()
    rules=[]; denials=[]
    for c in clauses:
        pos=[l for l in c if l>0]; neg={-l for l in c if l<0}
        assert len(pos)<=1 and len(c)<=3
        if pos: rules.append((neg,pos[0]))
        else: denials.append(neg)
    changed=True
    while changed:
        changed=False
        for ants,head in rules:
            if ants<=facts and head not in facts:
                facts.add(head); changed=True
    return facts, not any(a<=facts for a in denials)

def check(gates, exhaustive=False):
    val=circuit_eval(gates)
    expected=tuple(int(b==v) for v in val for b in (0,1))
    for require in (False,True):
        c=encode(gates,require)
        facts,ok=closure(c)
        assert tuple(int(i+1 in facts) for i in range(2*len(gates)))==expected
        assert ok==(not require or bool(val[-1]))
        if exhaustive:
            assert models(c,2*len(gates))==([expected] if ok else [])

def gen(n):
    g=[('CONST',rng.randrange(2))]
    for i in range(1,n):
        op=rng.choice(('CONST','NOT','COPY','AND','OR'))
        a=(rng.randrange(2),) if op=='CONST' else tuple(rng.randrange(i) for _ in range(1 if op in ('NOT','COPY') else 2))
        g.append((op,*a))
    return g

small=0
for a,b in product((0,1),repeat=2):
    for op in ('AND','OR'):
        for i,j in product(range(2),repeat=2):
            for last in ('NOT','COPY'):
                check([('CONST',a),('CONST',b),(op,i,j),(last,2)],True); small+=1
for _ in range(192): check(gen(rng.randrange(1,6)),True); small+=1
for _ in range(1000): check(gen(rng.randrange(6,100)))
# Long-address, last-write read semantics, including repeated and never-written addresses.
reads=0
for _ in range(400):
    history=[]; reference={}; width=rng.choice((5,16,64,128)); addresses=[rng.getrandbits(width) for _ in range(16)]
    for t in range(120):
        a=rng.choice(addresses) if rng.randrange(4) else rng.getrandbits(width)
        if rng.randrange(2):
            v=rng.randrange(2); history.append((a,v)); reference[a]=v
        else:
            matches=[int(addr==a) for addr,_ in history]
            # One-hot latest match, as implementable by suffix OR and AND gates.
            chosen=[matches[i] and not any(matches[i+1:]) for i in range(len(matches))]
            assert sum(chosen)<=1
            got=int(any(sel and val for sel,(_,val) in zip(chosen,history)))
            assert got==reference.get(a,0); reads+=1
print(f'exhaustive-model circuits={small}, closure-only circuits=1000, polarity checks={2*(small+1000)}, long-address reads={reads}, discrepancies=0')
