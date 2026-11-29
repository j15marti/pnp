# Claude hourly 2026-11-29 (2): codimension-FPT terminal for disjoint-pair AFF-2CNF, brute-force cross-check.
import random, json, itertools, sys
def rank_rows(rows):
    basis={}; r=0
    for v in rows:
        while v:
            h=v.bit_length()-1
            if h in basis: v^=basis[h]
            else: basis[h]=v; r+=1; break
    return r
def instance(rng,n,m):
    # y_j = <row_j,x> xor k_j ; clause t forbids one value pattern (f0,f1) on (y_{2t},y_{2t+1})
    rows=[]
    for j in range(2*m):
        w=rng.choice([1,2,3,4]); s=rng.sample(range(n),min(w,n)); v=0
        for i in s: v|=1<<i
        rows.append(v)
    k=[rng.randrange(2) for _ in range(2*m)]
    forb=[(rng.randrange(2),rng.randrange(2)) for _ in range(m)]
    return rows,k,forb
def brute(n,m,rows,k,forb):
    for x in range(1<<n):
        y=[(bin(rows[j]&x).count('1')&1)^k[j] for j in range(2*m)]
        if all((y[2*t],y[2*t+1])!=forb[t] for t in range(m)): return True
    return False
def parity_checks(rows,M):
    # H: basis of left kernel {h in F2^M : sum_j h_j rows_j = 0}; computed by elimination on augmented rows
    aug=[(rows[j], 1<<j) for j in range(M)]; basis={}; H=[]
    for v,tag in aug:
        while v:
            h=v.bit_length()-1
            if h in basis: bv,bt=basis[h]; v^=bv; tag^=bt
            else: basis[h]=(v,tag); break
        if v==0: H.append(tag)
    return H  # c = len(H) = M - rank
def dp(n,m,rows,k,forb):
    M=2*m; H=parity_checks(rows,M); c=len(H)
    # y in Im(L)+k  <=>  H y = H k.  Syndrome of column j: bits of H at j.
    col=[sum(((H[i]>>j)&1)<<i for i in range(c)) for j in range(M)]
    target=0
    for j in range(M):
        if k[j]: target^=col[j]
    reach={0}; work=0
    for t in range(m):
        opts=[]
        for a in (0,1):
            for b in (0,1):
                if (a,b)!=forb[t]: opts.append((col[2*t] if a else 0)^(col[2*t+1] if b else 0))
        reach={s^o for s in reach for o in opts}; work+=len(reach)*3
    return (target in reach), c, work
rng=random.Random(20261129); res={"agree":0,"total":0,"sat":0,"unsat":0,"max_c":0,"max_work":0}
for trial in range(1200):
    n=rng.randint(2,10); m=rng.randint(1,n+6)
    rows,k,forb=instance(rng,n,m)
    if 2*m-rank_rows(rows)>16: res["skipped_c_gt_16"]=res.get("skipped_c_gt_16",0)+1; continue
    b=brute(n,m,rows,k,forb); d,c,w=dp(n,m,rows,k,forb)
    assert c==2*m-rank_rows(rows)
    res["total"]+=1; res["agree"]+=(b==d); res["sat" if b else "unsat"]+=1
    res["max_c"]=max(res["max_c"],c); res["max_work"]=max(res["max_work"],w)
    assert w<=3*m*(1<<c)
print(json.dumps(res)); json.dump(res,open("results.json","w"))
