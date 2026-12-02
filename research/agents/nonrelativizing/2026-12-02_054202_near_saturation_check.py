from itertools import product
import random

def add(a,b,q): return tuple((x+y)%q for x,y in zip(a,b))
def sub(a,b,q): return tuple((x-y)%q for x,y in zip(a,b))
def support(cols,r,q):
    s={tuple([0]*r)}
    for a in cols: s |= {add(x,a,q) for x in s}
    return s

def contract(W_side,E,H,q,r,owner):
    # W_side=1: W=E, W_side=0: W=U\\E.
    # intersect translates over T=W (exists) or T=U\\W (forall).
    sparse = (W_side == (owner=='E'))
    size = len(E) if sparse else q**r-len(E)
    if size==0: return (1 if owner=='E' else 0),set()
    if size>len(H): return (0 if owner=='E' else 1),set()
    if sparse: T=E
    else:
        # In this branch the ambient universe has at most |E|+|H| points.
        T=set(product(range(q),repeat=r))-E
    it=iter(T); w=next(it)
    R={sub(w,h,q) for h in H}
    for w in it: R &= {sub(w,h,q) for h in H}
    return (0 if owner=='E' else 1),R

def decode(side,E,U): return E if side else U-E

def exhaustive():
    count=0
    for q,r in [(2,2),(3,1),(3,2)]:
        U=list(product(range(q),repeat=r)); us=set(U)
        if len(U)>4: continue
        sets=[{v for i,v in enumerate(U) if mask>>i&1} for mask in range(1<<len(U))]
        for W in sets:
            for S in sets:
                if not S: continue
                H=us-S
                for o in ['E','A']:
                    target={s for s in us if (any if o=='E' else all)(add(s,a,q) in W for a in S)}
                    for side in [0,1]:
                        assert decode(*contract(side,W if side else us-W,H,q,r,o),us)==target
                        count+=1
    return count

def randomized():
    rng=random.Random(20261202); count=0
    for _ in range(1200):
        q=rng.choice([2,3]);r=rng.randint(1,4);U=list(product(range(q),repeat=r));us=set(U)
        W={x for x in U if rng.randrange(2)}
        S={x for x in U if rng.randrange(3)} or {U[0]};H=us-S
        for o in ['E','A']:
            target={s for s in us if (any if o=='E' else all)(add(s,a,q) in W for a in S)}
            for side in [0,1]:
                assert decode(*contract(side,W if side else us-W,H,q,r,o),us)==target
                count+=1
    return count

def family():
    cols=[(1,0),(0,1),(1,1),(1,2)]
    for r in range(2,10):
        U=set(product(range(3),repeat=r)); S=support(cols,r,3); H=U-S
        assert len(H)==1 and len(cols)==3*r-2
        assert len({min(v,tuple(2*x%3 for x in v)) for v in cols})==len(cols)
        print('rank',r,'columns',len(cols),'holes',H)
        # nonzero a in old space, new columns (0,1),(a,1),(-a,1)
        a=(1,)+(0,)*(r-1); neg=tuple(-x%3 for x in a)
        cols=[v+(0,) for v in cols]+[(0,)*r+(1,),a+(1,),neg+(1,)]
if __name__=='__main__':
    print('exhaustive comparisons',exhaustive());print('random comparisons',randomized());family();print('zero discrepancies')
