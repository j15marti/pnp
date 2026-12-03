"""Independent small-instance verification of conditional-affine activation reduction.
No dependencies. Run: python3 conditional_affine_activation_check.py
"""
from itertools import product
from random import Random


def qbf(qs, clauses):
    def rec(a):
        if len(a)==len(qs):
            return all(any(a[i]==sign for i,sign in c) for c in clauses)
        f=any if qs[len(a)]=='E' else all
        return f(rec(a+[b]) for b in (0,1))
    return rec([])


def compile_module(qs, clauses):
    # Terms are (private response ID, None or (universal ID, desired bit)).
    prefix=[]; rows=[]; ny=nu=0
    def y():
        nonlocal ny
        i=ny; ny+=1; prefix.append(('E',i)); return i
    def u():
        nonlocal nu
        i=nu; nu+=1; prefix.append(('A',i)); return i
    def add(terms, rhs=0):
        assert len(terms)<=3
        rows.append((terms,rhs))
    a=y(); add([(a,None)],1)
    for q in qs:
        if q=='A': u(); continue
        l,r=y(),y()
        add([(l,None),(r,None),(a,None)])
        v=u(); b=y()
        add([(b,None),(l,(v,0)),(r,(v,1))]); a=b
    # Copy activation after all selectors, so only split bits have future
    # coefficient dependencies, and only on their immediately next U move.
    end=y(); add([(end,None),(a,None)]); a=end
    for clause in clauses:
        b=a
        if not clause:
            add([(b,None)]); continue
        for v,sign in clause[:-1]:
            c=y(); add([(c,None),(b,(v,1-sign))]); b=c
        v,sign=clause[-1]; add([(b,(v,1-sign))])
    return prefix,rows,ny,nu


def consistent(rows, ya, ua):
    # Drop rows involving unknown universal coefficients. For all fixed
    # universals this is exact Gaussian elimination over remaining Y.
    piv={}
    for terms,rhs0 in rows:
        if any(c is not None and c[0] not in ua for _,c in terms): continue
        mask=0; rhs=rhs0
        for i,c in terms:
            if c is not None and ua[c[0]]!=c[1]: continue
            if i in ya: rhs^=ya[i]
            else: mask^=1<<i
        while mask:
            j=mask.bit_length()-1
            if j not in piv:
                piv[j]=(mask,rhs); break
            x,b=piv[j]; mask^=x; rhs^=b
        else:
            if rhs: return False
    return True


def module_game(module):
    prefix,rows,ny,nu=module
    last=max((i for i,(q,_) in enumerate(prefix) if q=='A'),default=-1)
    ya={}; ua={}
    def rec(i):
        if not consistent(rows,ya,ua): return False
        if i>last: return True  # exact remaining existential linear system
        q,j=prefix[i]; a=ya if q=='E' else ua
        vals=[]
        for b in (0,1):
            a[j]=b; vals.append(rec(i+1)); del a[j]
            if (q=='E' and vals[-1]) or (q=='A' and not vals[-1]): break
        return any(vals) if q=='E' else all(vals)
    return rec(0)


def main():
    counts={'games':0,'true':0,'false':0,'pointwise_feasible':0}
    def check(qs,cs):
        expected=qbf(qs,cs)
        # Prepend a dummy existential branch, unused by the matrix.
        qs2='E'+qs; cs2=[[(i+1,b) for i,b in c] for c in cs]
        mod=compile_module(qs2,cs2)
        assert module_game(mod)==expected,(qs,cs)
        for u in product((0,1),repeat=mod[3]):
            assert consistent(mod[1],{},dict(enumerate(u)))
            counts['pointwise_feasible']+=1
        counts['games']+=1; counts['true' if expected else 'false']+=1
    for n in range(1,4):
        assignments=list(product((0,1),repeat=n))
        for table in range(1<<(1<<n)):
            cs=[[(i,1-b) for i,b in enumerate(a)] for j,a in enumerate(assignments) if not(table>>j&1)]
            for qs in product('EA',repeat=n): check(''.join(qs),cs)
    rng=Random(20261203)
    for _ in range(240):
        n=rng.randrange(4,7); qs=''.join(rng.choice('EA') for _ in range(n))
        cs=[[(i,rng.randrange(2)) for i in rng.sample(range(n),rng.randrange(1,4))] for _ in range(rng.randrange(0,10))]
        check(qs,cs)
    print(counts)
    print('All comparisons passed.')


if __name__=='__main__': main()
