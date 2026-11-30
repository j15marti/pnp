import itertools as it, random, json, time, resource
from fractions import Fraction

def value(prefix, f, fixed=None, side=None):
    fixed = fixed or {}
    a=[]
    def rec(i):
        if i==len(prefix): return bool(f(tuple(a)))
        if i in fixed:
            history=[a[j] for j in range(i) if prefix[j]!=side]
            u=sum(v<<j for j,v in enumerate(history))
            a.append((fixed[i]>>u)&1); result=rec(i+1); a.pop();return result
        out=[]
        for b in (0,1):
            a.append(b);out.append(rec(i+1));a.pop()
        return any(out) if prefix[i]=='E' else all(out)
    return rec(0)

def abstract(prefix,f,side,selected):
    ranges=[range(1 << (1 << sum(prefix[j]!=side for j in range(i)))) for i in selected]
    results=(value(prefix,f,dict(zip(selected,c)),side) for c in it.product(*ranges))
    return any(results) if side=='E' else all(results)

def test(prefix,f):
    v=value(prefix,f); checks=0
    for s in 'EA':
        ids=[i for i,q in enumerate(prefix) if q==s]
        for mask in range(1,1<<len(ids)):
            chosen=[i for j,i in enumerate(ids) if mask>>j&1]
            if sum(1<<sum(prefix[j]!=s for j in range(i)) for i in chosen)>8:continue
            assert abstract(prefix,f,s,chosen)==v,(prefix,s,chosen)
            checks+=1
    return checks

def cycle(g):
    return [c for i in range(2*g) for c in [(-(i+1),(i+1)%(2*g)+1,2*g+1+i//2), (-(i+1),(i+1)%(2*g)+1,-(2*g+1+i//2))]]

def strict(F,n):
    from collections import Counter
    c=Counter(x for C in F for x in C)
    assert all(len(set(map(abs,C)))==3 for C in F) and len(set(tuple(sorted(C)) for C in F))==len(F)
    assert all(c[i]==c[-i]==2 for i in range(1,n+1))

def main():
    t=time.perf_counter(); rng=random.Random(20261130); cnt=0; games=0
    for k in (2,3):
        for start in 'EA':
            prefix=''.join(start if i%2==0 else ('A' if start=='E' else 'E') for i in range(k))
            for tab in range(1<<(1<<k)):
                f=lambda a,t=tab: (t>>sum(v<<i for i,v in enumerate(a)))&1
                cnt+=test(prefix,f); games+=1
    for k in (4,5,6):
        for start in 'EA':
            prefix=''.join(start if i%2==0 else ('A' if start=='E' else 'E') for i in range(k))
            for _ in range(200):
                tab=rng.getrandbits(1<<k); f=lambda a,t=tab: (t>>sum(v<<i for i,v in enumerate(a)))&1
                cnt+=test(prefix,f); games+=1
    controls=[]
    for g in (2,3,4):
        F=cycle(g);n=3*g;strict(F,n)
        f=lambda a:all(any(a[abs(l)-1]==(l>0) for l in C) for C in F)
        bad='EA'+'E'*(n-2); good='E'* (2*g)+'A'+'E'*(g-1)
        assert not value(bad,f) and value(good,f)
        assert abstract(bad,f,'E',[0])==False
        assert abstract(bad,f,'E',[2])==False
        assert abstract(good,f,'E',[n-1])==True
        assert all(f(tuple([b]*(2*g)+[0]*g)) for b in (0,1))
        controls.append({'n':n,'m':len(F),'false':False,'true':True,'illegal_future_dependency_accepts':True})
    arithmetic=0
    for k in range(3,41):
        for j in range(3,k+1,2):
            h=j-1; d=k-j+1
            for p in (Fraction(1),Fraction(3,2),Fraction(2),Fraction(3),Fraction(7)):
                lam=p**d+1; assert p**h*lam>=p**k; arithmetic+=1
    return {'truth_table_games':games,'partial_abstraction_checks':cnt,'strict_balanced_controls':controls,'exponent_checks':arithmetic,'discrepancies':0,'seconds':time.perf_counter()-t,'peak_rss_kib':resource.getrusage(resource.RUSAGE_SELF).ru_maxrss}
if __name__=='__main__': print(json.dumps(main(),indent=2))
