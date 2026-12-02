"""CSG-1: seeded exact checks, Python 3 standard library only."""
import random
from itertools import product


def parity(x): return x.bit_count() & 1


def insert(basis, x):
    while x:
        p = x.bit_length()-1
        if p in basis: x ^= basis[p]
        else:
            basis[p] = x
            return True
    return False


def rank(rows):
    b = {}
    for x in rows: insert(b, x)
    return len(b)


def circuit_value(n, gates, x):
    v = [(x >> i)&1 for i in range(n)]
    for op,a,b in gates:
        v.append(v[a]^v[b] if op=='X' else 1^v[a] if op=='N' else v[a]&v[b])
    return v[-1]


def tree_compile(n, gates):
    # Full homogeneous skeleton: input coordinates then fresh AND coordinates.
    s = [(1<<i, 0) for i in range(n)]
    basis = {} # pivot -> reduced row, combination of original selected basis rows
    info = []
    r = 0
    for j,(op,a,b) in enumerate(gates):
        u,uc=s[a]; v,vc=s[b]
        if op=='X': s.append((u^v,uc^vc)); info.append(None)
        elif op=='N': s.append((u,1^uc)); info.append(None)
        else:
            w,mask=u,0
            while w and w.bit_length()-1 in basis:
                z,m=basis[w.bit_length()-1]; w^=z; mask^=m
            if w:
                basis[w.bit_length()-1]=(w,mask^(1<<r))
                info.append((r,uc,None)); r+=1
            else: info.append((None,uc,mask))
            s.append((1<<(n+j),0))
    # Forms in original inputs: bit n is constant. Tree: (form, zero, one).
    const=1<<n
    def build(j, vals, chosen):
        while j<len(gates):
            op,a,b=gates[j]
            if op=='X': vals.append(vals[a]^vals[b])
            elif op=='N': vals.append(vals[a]^const)
            else:
                idx,uc,mask=info[j]
                if idx is not None:
                    return (vals[a],build(j+1,vals+[0],chosen^(uc<<idx)),
                            build(j+1,vals+[vals[b]],chosen^((1^uc)<<idx)))
                t=uc^parity(chosen&mask)
                vals.append(vals[b] if t else 0)
            j+=1
        return (vals[-1],0,1)
    return r,build(0,[1<<i for i in range(n)],0)


def tree_eval(n, tree, x):
    while isinstance(tree,tuple):
        f,z,o=tree
        tree=(z,o)[parity(f&(x|(1<<n)))]
    return tree


def forms(n, tree):
    if not isinstance(tree,tuple): return []
    f,z,o=tree
    return [f&((1<<n)-1)]+forms(n,z)+forms(n,o)


def column(rows,j):
    return sum(((row>>j)&1)<<i for i,row in enumerate(rows))


def compress(rows, blocks):
    b={}; kept=[None]*len(blocks)
    for i in reversed(range(len(blocks))):
        q,ids=blocks[i]
        kept[i]=(q,[j for j in ids if insert(b,column(rows,j))])
    return kept,len(b)


def qeval(fn, blocks, x=0):
    if not blocks: return fn(x)
    q,ids=blocks[0]
    vals=(qeval(fn,blocks[1:],x|sum(v<<j for v,j in zip(bs,ids)))
          for bs in product((0,1),repeat=len(ids)))
    return int(any(vals) if q=='E' else all(vals))


def periods(fn,n):
    return [s for s in range(1<<n) if all(fn(x)==fn(x^s) for x in range(1<<n))]


def address_gates(r):
    # mux(a,u,v)=u XOR (a AND (u XOR v)); selected operand is a.
    n=r+(1<<r); g=[]; level=list(range(r,n))
    def gate(op,a,b): g.append((op,a,b)); return n+len(g)-1
    for a in range(r):
        level=[gate('X',u,gate('A',a,gate('X',u,v))) for u,v in zip(level[::2],level[1::2])]
    return n,g



def selector_gates(n, clauses, cnf=True):
    a=(len(clauses)-1).bit_length(); nn=n+a; g=[]
    def gate(op,u,v=0): g.append((op,u,v)); return nn+len(g)-1
    zero=gate('X',0,0); one=gate('N',zero)
    neg=[gate('N',i) for i in range(n)]
    lits=[[i if b else neg[i] for i,b in cl] for cl in clauses]
    lits += [[one if cnf else zero]*3 for _ in range((1<<a)-len(lits))]
    def mux(col):
        for z in range(n,nn):
            col=[gate('X',u,gate('A',z,gate('X',u,v))) for u,v in zip(col[::2],col[1::2])]
        return col[0]
    u,v,w=[mux([cl[i] for cl in lits]) for i in range(3)]
    if cnf: # OR via complements and two AND gates
        u,v,w=[gate('N',i) for i in (u,v,w)]
    out=gate('A',gate('A',u,v),w)
    if cnf: gate('N',out)
    return nn,g,a


def selector_test(rng):
    histories=games=0
    for _ in range(250):
        n=rng.randint(2,6); M=rng.randint(1,8)
        clauses=[[(rng.randrange(n),rng.randrange(2)) for _ in range(3)] for j in range(M)]
        ids=list(range(n)); rng.shuffle(ids); blocks=[]
        while ids:
            l=rng.randint(1,len(ids)); blocks.append((rng.choice('EA'),ids[:l])); ids=ids[l:]
        for cnf in (True,False):
            nn,g,a=selector_gates(n,clauses,cnf)
            r,tr=tree_compile(nn,g); assert r<=a+2
            f=lambda x: int((all if cnf else any)((any if cnf else all)(bool(((x>>i)&1)==b) for i,b in cl) for cl in clauses))
            fn=lambda x:circuit_value(nn,g,x)
            tail=[('A' if cnf else 'E',list(range(n,nn)))]
            for x in range(1<<n):
                assert f(x)==qeval(fn,tail,x); histories+=1
            assert qeval(f,blocks)==qeval(fn,blocks+tail); games+=1
    return histories,games

def main():
    rng=random.Random(20261202); evals=games=quotients=0; max_rank=0
    for _ in range(600):
        n=rng.randint(2,7); g=[]
        for j in range(rng.randint(1,14)):
            g.append((rng.choice('XNA'),rng.randrange(n+j),rng.randrange(n+j)))
        r,tr=tree_compile(n,g); rows=forms(n,tr); D=rank(rows)
        assert len(rows)<=2**(r+1)-1
        max_rank=max(max_rank,r)
        fn=lambda x:circuit_value(n,g,x)
        for x in range(1<<n):
            assert tree_eval(n,tr,x)==fn(x); evals+=1
        # Select a free prefix and random quantified blocks, both polarities.
        m=rng.randrange(n); ids=list(range(m,n)); rng.shuffle(ids)
        blocks=[]
        while ids:
            l=rng.randint(1,len(ids)); blocks.append((rng.choice('EA'),ids[:l])); ids=ids[l:]
        kept,d=compress(rows,blocks)
        assert sum(len(a) for _,a in kept)==d
        assert d==rank([column(rows,j) for j in range(m,n)])
        # Quotient equivalence: equal free image modulo quantified image.
        qb={}
        for j in range(m,n): insert(qb,column(rows,j))
        def residue(v):
            for p in sorted(qb,reverse=True):
                if (v>>p)&1: v^=qb[p]
            return v
        seen={}
        for x in range(1<<m):
            v=qeval(fn,blocks,x); assert v==qeval(fn,kept,x); games+=1
            im=0
            for j in range(m):
                if (x>>j)&1: im^=column(rows,j)
            key=residue(im)
            if key in seen: assert seen[key]==v; quotients+=1
            seen[key]=v
        assert len(seen)==2**(D-d)
    for r in range(1,5):
        n,g=address_gates(r); rr,tr=tree_compile(n,g)
        assert rr==r and rank(forms(n,tr))==n
        # Exact symbolic period proof checked exhaustively for r<=3.
        if r<=3: assert periods(lambda x:circuit_value(n,g,x),n)==[0]
    # Opposite ownership counterexample: exists a forall b: a==b is false;
    # eliminating earlier redundant a is valid; eliminating later b is not.
    fn=lambda x:int(((x>>0)^(x>>1))&1==0)
    assert qeval(fn,[('E',[0]),('A',[1])])==0
    assert qeval(fn,[('E',[0]),('A',[])])==1
    assert qeval(fn,compress([3],[('E',[0]),('A',[1])])[0])==0
    histories,selector_games=selector_test(rng)
    print(dict(selector_histories=histories,selector_games=selector_games,circuits=600,tree_evaluations=evals,quantified_history_comparisons=games,
               quotient_collision_checks=quotients,address_controls=4,max_control_rank=max_rank,discrepancies=0))

if __name__=='__main__': main()
