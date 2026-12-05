"""Finite semantic checks for affine-envelope/period compatibility merge.
Uses exhaustive spans and enumeration, not the asymptotic FIM implementation.
"""
import random

def dot(a,b): return (a&b).bit_count()&1

def span(rows):
    s={0}
    for r in rows: s |= {r^x for x in s}
    return s

def basis(rows):
    b=[]; s={0}
    for r in sorted(rows):
        if r not in s: b.append(r); s |= {r^x for x in s}
    return b

def image(rows,x): return sum(dot(r,x)<<i for i,r in enumerate(rows))

def annihilator(S,d): return {x for x in range(1<<d) if all(not dot(x,s) for s in S)}

def compress(S,d):
    if not S: return None
    a=min(S); U=span(x^a for x in S)
    K={v for v in U if {v^x for x in S}==S}
    A=annihilator(U,d); Q=annihilator(K,d)
    rows=basis(A); base=len(rows); cur=span(rows)
    for r in sorted(Q):
        if r not in cur: rows.append(r); cur |= {r^x for x in cur}
    q=rows[base:]; core={image(q,x^a) for x in S}
    assert len(q)==len(basis(U))-len(basis(K))
    assert {x for x in range(1<<d) if x^a in U and image(q,x^a) in core}==S
    return a,U,q,core

def rand_rel(d,rng):
    if rng.randrange(20)==0: return set()
    a=rng.randrange(1<<d)
    U=span(rng.randrange(1<<d) for _ in range(rng.randrange(d+1)))
    K=span(rng.choice(sorted(U)) for _ in range(rng.randrange(d+1)))
    reps={min(x^k for k in K) for x in U}
    return {a^r^k for r in reps if rng.randrange(2) for k in K}

def trial(rng):
    d=rng.randint(0,7)
    A=basis(rng.randrange(1<<d) for _ in range(rng.randint(0,d+2)))
    B=basis(rng.randrange(1<<d) for _ in range(rng.randint(0,d+2)))
    E=span(A+B)
    P=basis(rng.choice(sorted(E)) for _ in range(rng.randint(0,d+2)))
    SL,SR=rand_rel(len(A),rng),rand_rel(len(B),rng)
    direct={image(P,x) for x in range(1<<d) if image(A,x) in SL and image(B,x) in SR}
    CL,CR=compress(SL,len(A)),compress(SR,len(B))
    if CL is None or CR is None:
        assert not direct; return len(range(1<<len(P))),0,0
    al,ul,ql,tl=CL; ar,ur,qr,tr=CR
    H={x for x in range(1<<d) if image(A,x)^al in ul and image(B,x)^ar in ur}
    if not H:
        assert not direct; return 1<<len(P),0,0
    x0=min(H); U=basis(x^x0 for x in H); k=len(U)
    assert len(H)==1<<k
    # Compose affine residual coordinate maps with U coordinates.
    L=[sum(dot(q,image(A,u))<<i for i,u in enumerate(U)) for q in ql]
    R=[sum(dot(q,image(B,u))<<i for i,u in enumerate(U)) for q in qr]
    Pm=[sum(dot(p,u)<<i for i,u in enumerate(U)) for p in P]
    lo=image(ql,image(A,x0)^al); ro=image(qr,image(B,x0)^ar)
    EL,ER=span(L),span(R); J=span(L+R); PP=span(Pm); Q=basis(J&PP)
    # Use exactly one representative per joint residual-functional value.
    Jb=basis(J); reps={image(Jb,z):z for z in range(1<<k)}
    assert len(reps)==len(J)
    table={image(Q,z) for z in reps.values() if image(L,z)^lo in tl and image(R,z)^ro in tr}
    # Factor through projected parent affine envelope; all fibers agree.
    accepted=set(); labels={}
    for z in range(1<<k):
        y=image(P,x0)^image(Pm,z); r=image(Q,z)
        assert y not in labels or labels[y]==r
        labels[y]=r
        if r in table: accepted.add(y)
    assert accepted==direct
    C=compress(table,len(Q))
    if C is not None: assert len(C[2])<=len(Q)
    return 1<<len(P),1,len(reps)

def main():
    rng=random.Random(20261204); checks=merges=reps=0
    for _ in range(3000):
        a,b,c=trial(rng); checks+=a; merges+=b; reps+=c
    print(f'3000 random merges; {checks} parent entries compared; {merges} nonempty-envelope merges; {reps} residual representatives; zero discrepancies')
    for g in range(1,5):
        S={0}
        for i in range(g): S={x|(y<<(3*i)) for x in S for y in (0,1,2,7)}
        C=compress(S,3*g)
        assert len(C[2])==3*g
    print("Independent AND graph products g=1..4: exact defect 3g")
if __name__=='__main__': main()
