"""IWB-1 finite semantics: no asymptotic SAT/runtime claims. Python 3 stdlib."""
from itertools import product
from random import Random


def truth(table, q):
    vals = list(table)
    for quant in reversed(q):
        vals = [(a or b) if quant == 'E' else (a and b)
                for a,b in zip(vals[::2], vals[1::2])]
    assert len(vals) == 1
    return bool(vals[0])


def forced_game(table, t, a):
    # ∀ b,a' ∃ b' : (t & F(a,b)) | (!t & !F(a',b'))
    return all(any((t and table[2*a+b]) or (not t and not table[2*ap+bp])
                   for bp in (0,1)) for b,ap in product((0,1), repeat=2))


def winner_move(table, q):
    n = len(table)//2
    return [a for a in (0,1) if truth(table[a*n:(a+1)*n], q[1:])]


def recover(table, q, fallback):
    if not q:
        return bool(table[0])
    assert q[0] == 'E'
    n=len(table)//2
    winning=winner_move(table,q)
    a = winning[0] if winning else fallback
    # dualize remaining game, then recurse with existential-first prefix
    residual=tuple(not v for v in table[a*n:(a+1)*n])
    flipped=''.join('A' if c=='E' else 'E' for c in q[1:])
    return not recover(residual,flipped,fallback)


def replay(controller, answers):
    # controller specifies initial query then second query indexed by first answer
    queries=(controller[0],controller[1+answers[0]])
    return queries, controller[3+2*answers[0]+answers[1]]


def audit(tables, controller, answers, bank, desired):
    qs,out=replay(controller,answers)
    if out != desired: return False
    for i,(qid,ans) in enumerate(zip(qs,answers)):
        f=tables[qid]
        if ans:
            a=bank[i] # output of precommitted index circuit on selected record i
            if not all(f[2*a:2*a+2]): return False
        else:
            if not all(any(not f[2*a+b] for b in (0,1)) for a in (0,1)):
                return False
    return True


def main():
    games=list(product((0,1),repeat=4))
    forced=recursive=audits=controllers=distance=0
    for f in games:
        bit=truth(f,'EA')
        good=[(t,a) for t,a in product((0,1),repeat=2) if forced_game(f,t,a)]
        assert good and {t for t,a in good}=={bit}
        forced+=4
    rng=Random(20261203)
    for j in range(1,5):
        q=''.join('E' if i%2==0 else 'A' for i in range(j))
        fs=(product((0,1),repeat=2**j) if j<=3 else
            (tuple(rng.randrange(2) for _ in range(2**j)) for _ in range(1024)))
        for f in fs:
            for fallback in (0,1):
                assert recover(f,q,fallback)==truth(f,q)
                recursive+=1
    for tables in product(games,repeat=2):
        actual=[int(truth(f,'EA')) for f in tables]
        for controller in product((0,1),repeat=7):
            a0=actual[controller[0]]
            a1=actual[controller[1+a0]]
            _,out=replay(controller,(a0,a1))
            for desired in (0,1):
                exists=False
                for answers in product((0,1),repeat=2):
                    for bank in product((0,1),repeat=2):
                        # every 2-bit bank is realized by one Boolean function of i
                        valid=audit(tables,controller,answers,bank,desired)
                        if valid: assert answers==(a0,a1)
                        exists |= valid
                        audits+=1
                assert exists==(out==desired)
            controllers+=1
    for r in range(1,9):
        U=1<<r
        controls=[i^(i>>1) for i in range(U)]
        words=[sum((((b&a).bit_count()&1)<<a) for a in range(U)) for b in controls]
        assert len(set(words))==U
        for i in range(1,U):
            assert (controls[i]^controls[i-1]).bit_count()==1
            for j in range(i):
                assert (words[i]^words[j]).bit_count()==U//2
                distance+=1
    print(dict(forced_move_tests=forced,recursion_tests=recursive,adaptive_controllers=controllers,
               transcript_bank_tests=audits,hadamard_pair_checks=distance,discrepancies=0))

if __name__=='__main__': main()
