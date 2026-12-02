from itertools import product
from random import Random

# Polynomial: set of square-free monomial masks, coefficients mod 2.
def val(P,x): return sum((x&m)==m for m in P)&1
def restrict(P,b,v):
    R=set()
    for m in P:
        if m&b and not v: continue
        R.symmetric_difference_update([m&~b])
    return R
def mul(A,B):
    R=set()
    for a in A:
        for b in B: R.symmetric_difference_update([a|b])
    return R
def sub(P,b,L):
    return {m for m in P if not m&b} ^ mul({m^b for m in P if m&b},L)
def game(P,qs,x=0):
    if not qs: return val(P,x)
    b,d=qs[0]
    a=game(P,qs[1:],x); c=game(P,qs[1:],x|b)
    return (a|c) if d else (a&c)
def terminal(P,B,x,d):
    # Evaluate coefficient polys after fixing outside terminal block.
    active=set()
    for m in P:
        if m&~B&~x == 0: active.symmetric_difference_update([m&B])
    return int(bool(active)) if d else int(active=={0})
def guardval(G,P,x):
    for g,d in G:
        if val(g,x): return d
    return val(P,x)
def quad(P,qs):
    G=[]
    for b,d in reversed(qs):
        assert all(m.bit_count()<=2 for m in P)
        for i,(g,c) in enumerate(G):
            if b in g:
                L=g^{b}
                if c==d: G=G[:i]; P={0} if d else set()
                else: G=G[:i]+[(sub(a,b,L),e) for a,e in G[i+1:]]; P=sub(P,b,L)
                break
        else:
            A={m^b for m in P if m&b}; P={m for m in P if not m&b}; G.append((A,d))
    return G,P
def frontier(P,qs):
    if all(m.bit_count()<=2 for m in P): return ('leaf',quad(P,qs))
    if not qs: raise ValueError('no quadratic frontier')
    b,d=qs[0]
    return ('node',d,frontier(restrict(P,b,0),qs[1:]),frontier(restrict(P,b,1),qs[1:]))
def frontval(F,x):
    if F[0]=='leaf': return guardval(*F[1],x)
    a,b=frontval(F[2],x),frontval(F[3],x)
    return a|b if F[1] else a&b

def main():
    term=gate=whole=front=declines=0
    # Exhaust all ANFs on <=3 bits and every nonempty terminal block.
    for n in range(1,4):
        for mask in range(1<<(1<<n)):
            P={m for m in range(1<<n) if mask>>m&1}
            for start in range(n):
                B=((1<<n)-1)^((1<<start)-1)
                for x in range(1<<start):
                    for d in (0,1):
                        qs=tuple((1<<j,d) for j in range(start,n))
                        assert terminal(P,B,x,d)==game(P,qs,x)
                        term+=1
    rng=Random(20261202)
    # Random AND/XOR/NOT source circuits, gate equations and dual append.
    for _ in range(400):
        n=rng.randrange(1,5); g=rng.randrange(1,4)
        gates=[]; E=[]
        for j in range(g):
            out=1<<(n+j); a=1<<rng.randrange(n+j); b=1<<rng.randrange(n+j)
            typ=rng.randrange(3); rhs=({a|b} if typ==0 else ({a}^{b} if typ==1 else {0,a}))
            gates.append((out,typ,a,b)); E.append({out}^rhs)
        P={1<<(n+g-1)}
        for j,e in enumerate(E): P ^= mul({1<<(n+g+j)},e)
        assert max(m.bit_count() for m in P)<=3
        for d in (0,1):
            suffix=tuple((1<<(n+j),d) for j in range(g))+tuple((1<<(n+g+j),1-d) for j in range(g))
            table=set()
            for x in range(1<<n):
                y=x
                for o,t,a,b in gates:
                    A=int(bool(y&a)); B=int(bool(y&b)); r=A&B if t==0 else (A^B if t==1 else 1^A)
                    if r: y|=o
                expected=int(bool(y&(1<<(n+g-1))))
                assert game(P,suffix,x)==expected
                if expected: table.add(x)
                gate+=1
            # Compare the complete outer quantified game, using direct table evaluation.
            ds=[rng.randrange(2) for j in range(n-1)]+[d]
            arr=[int(x in table) for x in range(1<<n)]
            for j in reversed(range(n)):
                arr=[(arr[x]|arr[x+(1<<j)]) if ds[j] else (arr[x]&arr[x+(1<<j)]) for x in range(1<<j)]
            assert game(P,tuple((1<<j,ds[j]) for j in range(n))+suffix)==arr[0]
            whole+=1
    # Quadratic frontier: random cubic ANF on public and quantified bits.
    for _ in range(2000):
        n=rng.randrange(1,9); free=rng.randrange(min(n,4)+1)
        P={m for m in range(1<<n) if m.bit_count()<=3 and rng.randrange(5)==0}
        qs=tuple((1<<j,rng.randrange(2)) for j in range(free,n))
        try: F=frontier(P,qs)
        except ValueError: declines+=1; continue
        for x in range(1<<free):
            assert frontval(F,x)==game(P,qs,x)
            front+=1
    print(dict(terminal_checks=term,gate_suffix_checks=gate,whole_game_checks=whole,frontier_checks=front,declined_sources=declines,discrepancies=0))
if __name__=='__main__': main()
