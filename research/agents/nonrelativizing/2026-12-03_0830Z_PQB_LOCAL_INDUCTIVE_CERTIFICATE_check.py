#!/usr/bin/env python3
"""Exact finite check of local QBF invariant certificates, no SAT assumptions."""
from itertools import product
from functools import lru_cache


def nodes(n):
    return [x for d in range(n+1) for x in product((0,1), repeat=d)]


def bellman(prefix, payoff):
    n=len(prefix)
    @lru_cache(None)
    def val(h):
        if len(h)==n:
            return payoff[h]
        a,b=val(h+(0,)),val(h+(1,))
        return (a or b) if prefix[len(h)]=='E' else (a and b)
    return val


def certificate(prefix, payoff, I, polarity=1):
    n=len(prefix)
    if not I[()]:
        return False
    for h in nodes(n):
        if not I[h]:
            continue
        if len(h)==n:
            if payoff[h] != polarity:
                return False
        else:
            a,b=I[h+(0,)],I[h+(1,)]
            existential=(prefix[len(h)]=='E') == bool(polarity)
            if not ((a or b) if existential else (a and b)):
                return False
    return True


def main():
    all_tests=0; candidates=0; canonical=0; dual=0; strategy_checks=0
    for n in (0,1,2,3):
        ns=nodes(n); leaves=list(product((0,1),repeat=n))
        for p in product('EA',repeat=n):
            for bits in product((0,1),repeat=len(leaves)):
                f=dict(zip(leaves,bits)); v=bellman(p,f); truth=int(v(())); all_tests+=1
                for polarity in (0,1):
                    I={h:int(v(h)==polarity) for h in ns}
                    assert certificate(p,f,I,polarity)==(truth==polarity)
                    canonical+=1
                    if truth==polarity:
                        # Build a positional strategy from the invariant; check every
                        # complete opponent transcript, then recover an invariant
                        # from its causal strategy DAG (represented here as maps).
                        own=[i for i in range(n) if (p[i]=='E')==bool(polarity)]
                        opp=[i for i in range(n) if i not in own]
                        policy={}
                        for coins in product((0,1),repeat=len(opp)):
                            h=(); j=0
                            for i in range(n):
                                if i in own:
                                    bit=0 if I[h+(0,)] else 1
                                    key=(i,coins[:j]); assert key not in policy or policy[key]==bit
                                    policy[key]=bit
                                else:
                                    bit=coins[j];j+=1
                                h+=(bit,);assert I[h]
                            assert f[h]==polarity
                        def consistent(h):
                            coins=()
                            for i,bit in enumerate(h):
                                if i in own:
                                    if policy[i,coins]!=bit:return 0
                                else:coins+=(bit,)
                            return 1
                        recovered={h:consistent(h) for h in ns}
                        assert certificate(p,f,recovered,polarity)
                        strategy_checks+=1
                if n<=2:
                    found=[False,False]
                    for values in product((0,1),repeat=len(ns)):
                        I=dict(zip(ns,values))
                        for polarity in (0,1):
                            ok=certificate(p,f,I,polarity); candidates+=1
                            assert not ok or truth==polarity
                            found[polarity]|=ok
                    assert found[truth] and not found[1-truth]
                    dual+=1
    print(f'games={all_tests} canonical_checks={canonical} arbitrary_certificate_checks={candidates} exhaustive_existence_pairs={dual} strategy_round_trips={strategy_checks} discrepancies=0')

if __name__=='__main__': main()
