import random

# Each gate is (a, b) where each operand is (wire index or None, XOR bit).
# None denotes a constant. Gate output is AND of the two operands.
def compile_network(w, gates, outputs):
    schedule = list(gates) + [((i,0),(None,1)) for i in outputs]
    L = 5*len(schedule)
    R = L+5*w
    # output of previous round at time -5*w + 5*i + 2;
    # gate j result in present round at time 5*j+2.
    stamps = {i: -5*w+5*i+2 for i in range(w)}
    terms = []
    for j,(a,b) in enumerate(schedule):
        for phase,operand in enumerate((a,b)):
            t=5*j+phase
            wire,neg=operand
            if wire is not None:
                idx=R-(t-stamps[wire])
                assert 0<=idx<R
                terms.append((t,idx,neg))
            else:
                terms.append((t,None,neg))
        terms.append((5*j+3,R-1,0))
        stamps[w+j]=5*j+2
    return R,L,terms

def direct(x,gates,outputs):
    v=list(x)
    def val(op):
        i,b=op
        return b if i is None else v[i]^b
    for a,b in gates:
        v.append(val(a)&val(b))
    return [v[i] for i in outputs]

def simulate(w,gates,outputs,x,rounds):
    R,L,terms=compile_network(w,gates,outputs)
    reg=[0]*(R-5*w)+[b for x_i in x for b in (0,0,x_i,0,0)]
    clock=[1]+[0]*(L-1)
    for _ in range(rounds):
        for j in range(L):
            assert clock[j]==1 and sum(clock)==1
            bit=reg[-1]&reg[-2]
            for phase,idx,neg in terms:
                bit ^= clock[phase] & (neg if idx is None else reg[idx]^neg)
            reg=reg[1:]+[bit]
            clock=clock[-1:]+clock[:-1]
        x=direct(x,gates,outputs)
        actual=[reg[R-5*w+5*i+2] for i in range(w)]
        assert actual==x and reg[-2:]==[0,0]
    return L*rounds

if __name__=='__main__':
    rng=random.Random(20261202)
    cases=rounds=steps=0
    # all one-bit Boolean maps; constants, negation and identity
    for a in [(None,0),(None,1),(0,0),(0,1)]:
        for b in [(None,0),(None,1),(0,0),(0,1)]:
            for x in [0,1]:
                steps+=simulate(1,[(a,b)],[1],[x],8); cases+=1; rounds+=8
    for w in range(1,9):
        for _ in range(50):
            gates=[]
            for j in range(rng.randrange(0,17)):
                ops=[(i,b) for i in range(w+j) for b in [0,1]]+[(None,0),(None,1)]
                gates.append((rng.choice(ops),rng.choice(ops)))
            out=[rng.randrange(w+len(gates)) for _ in range(w)]
            x=[rng.randrange(2) for _ in range(w)]
            steps+=simulate(w,gates,out,x,10); cases+=1; rounds+=10
    print(dict(cases=cases,rounds=rounds,steps=steps,discrepancies=0))

# Finite quotient checks use exhaustive directions instead of Gaussian
# elimination. Tables test the stated offset recurrence, not its asymptotic cost.
def quotient_test(w, rng, structured=False):
    n=1<<w
    cols=[rng.randrange(n) for _ in range(w)]
    b,c=rng.randrange(n),rng.randrange(n)
    if structured:
        # Guard depends only on low two bits; preserve the invisible subspace.
        d=min(2,w)
        for j in range(d,w): cols[j]&=~((1<<d)-1)
    else: d=w
    def A(x):
        y=0
        for j in range(w):
            if x>>j&1: y^=cols[j]
        return y
    linear=rng.randrange(1<<d); constant=rng.randrange(2)
    pairs=[(i,j) for i in range(d) for j in range(i+1,d) if rng.randrange(2)]
    def q(x):
        return constant ^ ((x&linear).bit_count()&1) ^ (sum(((x>>i)&1)*((x>>j)&1) for i,j in pairs)&1)
    def F(x): return A(x)^c^(b if q(x) else 0)
    K={v for v in range(n) if all(q(x^v)==q(x) for x in range(n))}
    U=K
    while True:
        nxt={v for v in U if A(v) in U}
        if nxt==U: break
        U=nxt
    rep=[min(x^v for v in U) for x in range(n)]
    reps=sorted(set(rep))
    assert len(U)*len(reps)==n
    Y={y:rep[F(y)] for y in reps}
    D={y:c^(b if q(y) else 0) for y in reps}
    horizon=rng.randrange(1,129); x=rng.randrange(n); exact=x
    for _ in range(horizon): exact=F(exact)
    powers=[A(i) for i in range(n)]
    for j in range(horizon.bit_length()):
        if horizon>>j&1: x=powers[x]^D[rep[x]]
        D={y:powers[D[y]]^D[Y[y]] for y in reps}
        Y={y:Y[Y[y]] for y in reps}
        powers=[powers[powers[i]] for i in range(n)]
    assert x==exact
    return len(reps)

if __name__=='__main__':
    rng=random.Random(1738)
    sizes=[quotient_test(w,rng,mode) for w in range(1,8) for mode in [False,True] for _ in range(30)]
    print(dict(quotient_cases=len(sizes),quotient_classes_total=sum(sizes),discrepancies=0))
