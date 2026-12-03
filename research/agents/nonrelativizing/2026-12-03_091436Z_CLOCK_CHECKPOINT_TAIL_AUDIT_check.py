from itertools import product
from random import Random
from fractions import Fraction

# One bit per quantifier block. E=True, A=False.
def game(table, qs, prefix=()):
    if not qs:
        i=0
        for b in prefix: i=2*i+b
        return (table>>i)&1
    v=[game(table,qs[1:],prefix+(b,)) for b in (0,1)]
    return int(any(v) if qs[0] else all(v))

def tail(table, qs, prefix=()):
    if len(qs)<=1:
        return game(table,qs,prefix)
    vals=[tail(table,qs[1:],prefix+(b,)) for b in (0,1)]
    return int(any(vals) if qs[0] else all(vals))

def audit(table,qs,a,w):
    # Bank supplies first existential witness for each claimed YES.
    if a: return game(table,qs[1:],(w,))
    return tail(table^((1<<(1<<len(qs)))-1),tuple(not q for q in qs))

n_tail=0
rng=Random(143)
for j in (1,2,3,4):
    qs=tuple(i%2==0 for i in range(j))
    tables=range(1<<(1<<j)) if j<=3 else [rng.randrange(1<<16) for _ in range(1024)]
    for t in tables:
        truth=game(t,qs)
        for a in (0,1):
            dual=t if a else t^((1<<(1<<j))-1)
            signs=qs if a else tuple(not q for q in qs)
            assert tail(dual,signs)==(truth==a)
            if j>=2: assert any(audit(t,qs,a,w) for w in (0,1))==(truth==a)
            n_tail+=1

# Controllers use a query index per state; answers may change the next query.
# The checker verifies exact transcript audit and either orientation for each endpoint predicate.
base=bank=checkpoint=wrong=0
for oracle in range(4):
    # Independently sample 3-block games with prescribed truths.
    qs=(True,False,True)
    pools=[[t for t in range(256) if game(t,qs)==a] for a in (0,1)]
    tables=[rng.choice(pools[(oracle>>i)&1]) for i in range(2)]
    for route, trans, start, length in product(range(4),range(16),range(2),range(5)):
        def run(s,l,guess=None):
            rec=[]
            for t in range(l):
                qi=(route>>s)&1
                a=((oracle>>qi)&1) if guess is None else guess[t]
                rec.append((qi,a)); s=(trans>>(2*s+a))&1
            return s,rec
        actual=run(start,length)[0]
        for target in (0,1):
            for eq in (False,True):
                prop=lambda end:(end==target)==eq
                expected=prop(actual)
                univ=True; exist=False
                for g in product((0,1),repeat=length):
                    end,rec=run(start,length,g)
                    bad=any(tail(tables[i] ^ (((1<<8)-1) if a else 0),tuple(not q for q in qs) if a else qs) for i,a in rec)
                    # Universal-transcript, existential-challenge base.
                    univ &= prop(end) or bad
                    wrong+=bad; base+=1
                    # Exists-transcript, all per-YES witnesses guessed, universal audit.
                    if prop(end):
                        for ws in product((0,1),repeat=sum(a for _,a in rec)):
                            it=iter(ws)
                            ok=all(audit(tables[i],qs,a,next(it) if a else 0) for i,a in rec)
                            exist |= ok; bank+=1
                assert univ==exist==expected
                for split in range(length+1):
                    e=False; u=True
                    for mid,end in product((0,1),repeat=2):
                        valid=(run(start,split)[0]==mid and run(mid,length-split)[0]==end)
                        e |= valid and prop(end); u &= not valid or prop(end)
                        checkpoint+=1
                    assert e==u==expected

# Exact exponent optimization and strict illustrative new region.
opt=0
for rho,sigma,w in product(map(Fraction,range(1,9)),[Fraction(i,4) for i in range(5)],[Fraction(i,4) for i in range(5)]):
    for ell in range(1,8):
        x=max(Fraction(0),(rho+w-sigma)/(ell+1))
        val=max(sigma+x,rho+w-ell*x)
        assert val==max(sigma,(rho+w+ell*sigma)/(ell+1))
        for dx in (Fraction(-1,10),Fraction(1,10)):
            y=max(Fraction(0),x+dx)
            assert max(sigma+y,rho+w-ell*y)>=val
        opt+=1
print(dict(tail_cases=n_tail,universal_transcript_checks=base,wrong_transcripts=wrong,existential_witness_bank_checks=bank,checkpoint_bank_checks=checkpoint,exponent_checks=opt,discrepancies=0))
