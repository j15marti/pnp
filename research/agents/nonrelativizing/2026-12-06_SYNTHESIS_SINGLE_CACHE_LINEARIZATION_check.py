"""Finite checks for M49-SCL, using only Python's standard library."""
from itertools import product
from functools import lru_cache

def trees(n,q):
    full=(1<<(1<<n))-1
    coords=[sum(((z>>i)&1)<<z for z in range(1<<n)) for i in range(n)]
    out={0,full}
    for _ in range(q):
        out={((a&c)|(b&(full^c))) for c in coords for a in out for b in out}
    return out

def check(n,q):
    N=1<<n; full=(1<<N)-1
    dec=trees(n,q)
    hard=[a for a in range(N) if a.bit_count()>q]
    chi={a:sum(((a&z).bit_count()&1)<<z for z in range(N)) for a in hard}
    balls={a:sum(1<<u for u in range(N) if (a^u).bit_count()<=q) for a in hard}
    exact=robust=0
    for f in range(1<<N):
        common=(1<<N)-1
        # Walsh spectrum of the cache, integer numerator squared.
        energy=[(N-2*sum(((f>>z)&1)^((u&z).bit_count()&1) for z in range(N)))**2 for u in range(N)]
        assert sum(energy)==N*N
        for a in hard:
            diffs=[d^chi[a] for d in dec]
            err=min((e&f).bit_count() for e in diffs)+min((e&(full^f)).bit_count() for e in diffs)
            if err==0:
                common &= balls[a]; exact+=1
                assert f.bit_count()==N//2
            if err<=N//2:
                mass=sum(energy[u] for u in range(N) if (a^u).bit_count()<=q)
                assert mass >= (N-2*err)**2
                robust+=1
        assert common
    return exact,robust

def qbf_checks():
    count=0
    # all predicates R(u,z) for 2 existential bits and one universal bit
    for truth in range(256):
        n=2; q=n; pad=((1<<(q+1))-1)<<(n+1)
        targets={pad|a for a in range(1<<n)}
        targets|={pad|(1<<n)|(((1<<n)-1)^u) for u in range(1<<n) for z in range(2) if not (truth>>(2*u+z)&1)}
        feasible=any(all((c^a).bit_count()<=q for a in targets) for c in range(1<<(2*n+2)))
        expected=any(all((truth>>(2*u+z))&1 for z in range(2)) for u in range(1<<n))
        assert feasible==expected
        count+=1
    return count

if __name__=='__main__':
    for n,q in [(2,0),(3,0),(3,1),(3,2),(4,1)]:
        e,r=check(n,q)
        print(f'n={n} q={q}: caches={1<<(1<<n)}, exact hard-target cases={e}, spectral checks={r}',flush=True)
    print('QBF reductions:',qbf_checks())
