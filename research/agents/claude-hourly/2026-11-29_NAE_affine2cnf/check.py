# Verify: NAE-3SAT  <=>  monotone 2CNF over affine observations (u_c v w_c), u_c=x_a^x_b, w_c=x_a^x_c,
# with global GF(2) compatibility (y must lie in the image of the observation map).
import itertools, random, hashlib, json, sys
def nae_sat(n, cls):
    return any(all(len({x[a]^sa, x[b]^sb, x[c]^sc})==2 for (a,sa),(b,sb),(c,sc) in cls)
               for x in itertools.product((0,1), repeat=n))
def affine2cnf_sat(n, cls):
    # observation forms (pairs of vars + sign constant); a y-assignment is feasible iff some x realizes it.
    # Enumerate image of x -> y (decision of the encoded problem, independent code path: build forms, GE-free brute force on y-space)
    forms=[]
    for (a,sa),(b,sb),(c,sc) in cls:
        forms.append(((a,b),sa^sb)); forms.append(((a,c),sa^sc))
    image=set(tuple(x[i]^x[j]^k for (i,j),k in forms) for x in itertools.product((0,1),repeat=n))
    return any(all(y[2*t] or y[2*t+1] for t in range(len(cls))) for y in image)
random.seed(20261129); stats={"SAT":0,"NO":0}; trials=0
for n in range(3,10):
    for m in [n, 2*n, 3*n, 4*n]:
        for _ in range(25):
            cls=[tuple((v,random.randint(0,1)) for v in random.sample(range(n),3)) for _ in range(m)]
            r1=nae_sat(n,cls); r2=affine2cnf_sat(n,cls); trials+=1
            assert r1==r2,(n,cls); stats["SAT" if r1 else "NO"]+=1
out={"trials":trials,"agree":trials,**stats,"seed":20261129}
print(json.dumps(out)); json.dump(out,open("results.json","w"))
