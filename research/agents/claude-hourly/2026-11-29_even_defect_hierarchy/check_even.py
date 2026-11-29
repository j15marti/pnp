# Checks (a) XP terminal SAT_k via (even set E, exact-two patterns, GF(2) elimination) vs brute force,
# (b) tau vs min-even over SAT assignments on growing random families, (c) first-moment bound table.
import random, itertools, json, math, sys
def gen(n,m,rng):
    return [[v*(1 if rng.random()<.5 else -1) for v in rng.sample(range(1,n+1),3)] for _ in range(m)]
def ntrue(c,x): return sum((x>>(abs(l)-1)&1)==(l>0) for l in c)
def brute(n,F):
    tau=10**9; satmin=None
    for x in range(1<<n):
        t=[ntrue(c,x) for c in F]; e=sum(1 for a in t if a%2==0)
        tau=min(tau,e)
        if all(t): satmin=e if satmin is None else min(satmin,e)
    return tau,satmin
def gf2_solvable(rows,n):
    # rows: list of (mask,rhs); returns a solution or None
    piv=[]
    for mk,r in rows:
        for pm,pr,pb in piv:
            if mk>>pb&1: mk^=pm; r^=pr
        if mk==0:
            if r: return None
            continue
        b=mk.bit_length()-1
        piv=[(pm^mk,pr^r,pb) if pm>>b&1 else (pm,pr,pb) for pm,pr,pb in piv]
        piv.append((mk,r,b))
    x=0
    for pm,pr,pb in piv:
        if pr: x|=1<<pb   # reduced form: each pivot row has pivot plus only free vars (set to 0)
    return x
def sat_k(n,F,k):
    m=len(F); calls=0
    for s in range(k+1):
        for E in itertools.combinations(range(m),s):
            for pat in itertools.product(range(3),repeat=s):
                rows=[]
                for j,c in enumerate(F):
                    if j in E:
                        f=pat[E.index(j)]
                        for i,l in enumerate(c):   # literal f false, the other two true
                            want=(i!=f); rows.append((1<<(abs(l)-1), int(want==(l>0))))
                    else:
                        mk=0; np=0
                        for l in c: mk^=1<<(abs(l)-1); np^=(l<0)
                        rows.append((mk,1^np))    # odd #true <=> sum x = 1 xor negParity
                calls+=1
                x=gf2_solvable(rows,n)
                if x is not None:
                    assert all(ntrue(c,x) for c in F); return x,calls
    return None,calls
rng=random.Random(20261129); agree=0; tot=0; table=[]
for n in range(4,13):
    for alpha in (2.0,3.0,4.26):
        for rep in range(6):
            m=int(alpha*n); F=gen(n,m,rng); tau,smin=brute(n,F)
            for k in range(0,4):
                x,calls=sat_k(n,F,k)
                truth = smin is not None and smin<=k
                tot+=1; agree+= (x is not None)==truth
            table.append(dict(n=n,m=m,tau=tau,satmin=smin))
print(json.dumps(dict(xp_checks=tot,agree=agree)))
# growth of tau/m and satmin/m (brute force, n<=20)
grow=[]
for n in (8,12,16,20):
    for alpha in (3.0,4.26):
        vals=[]
        for rep in range(4):
            m=int(alpha*n); F=gen(n,m,rng); tau,smin=brute(n,F); vals.append((tau,smin))
        grow.append(dict(n=n,alpha=alpha,m=int(alpha*n),tau_over_m=[round(t/int(alpha*n),3) for t,_ in vals],satmin=[s for _,s in vals]))
def H(d): return 0 if d in (0,1) else -d*math.log2(d)-(1-d)*math.log2(1-d)
def delta(alpha):
    lo,hi=0,0.5
    for _ in range(60):
        mid=(lo+hi)/2
        if H(mid)<1-1/alpha: lo=mid
        else: hi=mid
    return lo
fm={str(a):round(delta(a),4) for a in (3.0,4.0,4.26,4.6)}
# finite first-moment value for n=40,m=184: largest r with 2^40*sum_{i<=r}C(184,i)/2^184 < 1
r=0
while 2**40*sum(math.comb(184,i) for i in range(r+2)) < 2**184: r+=1
print(json.dumps(dict(growth=grow,first_moment_delta=fm,expected_count_below1_r_for_40_184=r)))
