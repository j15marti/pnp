# CAP-h3 checker: masked Bjorklund determinant-sum decision + sequential-deletion search
# for the balanced hot core U of a 3DM slot instance. Compares against brute force.
import random, itertools, sys
random.seed(14311)
# GF(2^16), modulus x^16+x^12+x^3+x+1 (primitive)
MOD=0x1100B
def gmul(a,b):
    r=0
    while b:
        if b&1: r^=a
        b>>=1; a<<=1
        if a&0x10000: a^=MOD
    return r
def ginv(a):
    # a^(2^16-2)
    r=1; e=(1<<16)-2
    while e:
        if e&1: r=gmul(r,a)
        a=gmul(a,a); e>>=1
    return r
def det(M):
    M=[row[:] for row in M]; n=len(M); d=1
    for c in range(n):
        p=next((i for i in range(c,n) if M[i][c]),None)
        if p is None: return 0
        M[c],M[p]=M[p],M[c]
        d=gmul(d,M[c][c]); iv=ginv(M[c][c])
        for i in range(c+1,n):
            if M[i][c]:
                f=gmul(M[i][c],iv)
                M[i]=[x^gmul(f,y) for x,y in zip(M[i],M[c])]
    return d
def decide(hP,hQ,hR,uP,uQ,uR,A,trials=2):
    # one-sided: returns True only if a cover exists
    H=max(hP,hQ)
    for _ in range(trials):
        w={t:random.randrange(1,1<<16) for t in A}
        z=[[random.randrange(1,1<<16) for _ in range(H)] for _ in range(H)]
        inP=lambda i: i<hP and uP[i]; inQ=lambda j: j<hQ and uQ[j]
        Zfac=None; tot=0
        for mask in range(1<<hR):
            # masked term: Y must avoid R-slots outside U_R (gate AND over r)
            if any((mask>>r)&1 and not uR[r] for r in range(hR)): continue
            M=[[0]*H for _ in range(H)]
            for i in range(H):
                for j in range(H):
                    if inP(i) and inQ(j):
                        s=0
                        for r in range(hR):
                            if (mask>>r)&1 and (i,j,r) in A: s^=w[(i,j,r)]
                        M[i][j]=s
                    elif not inP(i) and not inQ(j):
                        M[i][j]=z[i][j]
            tot^=det(M)
        if tot: return True
    return False
def brute(hP,hQ,hR,uP,uQ,uR,A):
    P=[i for i in range(hP) if uP[i]];Q=[j for j in range(hQ) if uQ[j]];R=[r for r in range(hR) if uR[r]]
    for sq in itertools.permutations(Q):
        for sr in itertools.permutations(R):
            if all((p,q,r) in A for p,q,r in zip(P,sq,sr)): return True
    return False
def search(hP,hQ,hR,uP,uQ,uR,A):
    cur=set(t for t in A if uP[t[0]] and uQ[t[1]] and uR[t[2]])
    for t in sorted(cur):
        if decide(hP,hQ,hR,uP,uQ,uR,cur-{t},trials=3): cur.discard(t)
    return cur
fails=0; runs=0; feas=0; dec_fp=0; dec_fn=0
for it in range(int(sys.argv[1]) if len(sys.argv)>1 else 1500):
    hP,hQ,hR=[random.randint(1,5) for _ in range(3)]
    u=random.randint(0,min(hP,hQ,hR))
    def m(h): s=set(random.sample(range(h),u)); return [i in s for i in range(h)]
    uP,uQ,uR=m(hP),m(hQ),m(hR)
    dens=random.choice([0.15,0.3,0.5,0.8])
    A=set(t for t in itertools.product(range(hP),range(hQ),range(hR)) if random.random()<dens)
    if random.random()<0.5 and u>0:  # plant a cover
        P=[i for i in range(hP) if uP[i]];Q=[j for j in range(hQ) if uQ[j]];R=[r for r in range(hR) if uR[r]]
        random.shuffle(Q);random.shuffle(R); A|=set(zip(P,Q,R))
    b=brute(hP,hQ,hR,uP,uQ,uR,A); d=decide(hP,hQ,hR,uP,uQ,uR,A)
    runs+=1; feas+=b
    if d and not b: dec_fp+=1
    if b and not d: dec_fn+=1
    if b:
        S=search(hP,hQ,hR,uP,uQ,uR,A)
        ok = len(S)==u and S<=A and {t[0] for t in S}=={i for i in range(hP) if uP[i]} \
             and {t[1] for t in S}=={j for j in range(hQ) if uQ[j]} and {t[2] for t in S}=={r for r in range(hR) if uR[r]}
        if not ok: fails+=1
print(f"runs={runs} feasible={feas} decision_false_pos={dec_fp} decision_false_neg={dec_fn} search_fail={fails}")
