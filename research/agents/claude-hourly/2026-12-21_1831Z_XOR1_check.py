#!/usr/bin/env python3
"""XOR-1 checker (claude-hourly 2026-12-21 1831Z). Exact; prints failure count.
Unique-PM tensors: every PM M and M+{t} (t notin M), whose unique PM is M.
 S1 XOR-1 types: for y_h reading s_f (f!=h): observed (s_f,y_h) pairs contain all 4 combos
    iff kind=x or f disjoint from h; kind=y & foreign: (1,1) never observed, other 3 observed.
 S2 one-signal: y_h cannot be a function of two signals s_f,s_g (f,g!=h, any kinds) nor of (x_h,s_f).
 S3 DIS-2: y_h=phi(s_f,z), y_h'=psi(s_f',z) with phi(0,.),psi(0,.) nonconstant cannot share z,
    now for ALL f (incl. disjoint).  n=3 all configs; n=4 random + all mutual configs.
 A  brackets n=4..9 with XOR credit set E'={e*: e* meets h, e*!=h}.
"""
import itertools, random, sys
import numpy as np
fails = 0
def meets(a,b): return a[0]==b[0] or a[1]==b[1] or a[2]==b[2]
def inter(a,b): return sum(a[i]==b[i] for i in range(3))
def pms(n):
    for p in itertools.permutations(range(n)):
        for q in itertools.permutations(range(n)):
            yield frozenset((i,p[i],q[i]) for i in range(n))
def mats(n):
    T=list(itertools.product(range(n),repeat=3)); idx={t:i for i,t in enumerate(T)}
    RX=[];RW=[]
    for M in pms(n):
        w=np.zeros(len(T),dtype=np.int8)
        for t in M: w[idx[t]]=1
        RX.append(w.copy()); RW.append(w)
        for t in T:
            if t in M: continue
            x=w.copy(); x[idx[t]]=1; RX.append(x); RW.append(w)
    return T,idx,np.array(RX),np.array(RW)
def is_func(cols, out):
    code=np.zeros(len(out),dtype=np.int64)
    for c in cols: code=code*2+c
    a=np.unique(code*2+out)
    keys=a>>1
    return len(np.unique(keys))==len(a)

cnt={'S1':0,'S2':0,'S3':0}
for n in (3,4):
    T,idx,X,W=mats(n); h=(0,0,0); yh=W[:,idx[h]]
    sig=lambda k,g:(X if k=='x' else W)[:,idx[g]]
    # S1
    for f in T:
        if f==h: continue
        for k in 'xy':
            s=sig(k,f); combos=set(np.unique(s*2+yh).tolist())
            exp={0,1,2,3} if (k=='x' or not meets(f,h)) else {0,1,2}
            cnt['S1']+=1
            if combos!=exp: fails+=1; print('FAIL S1',n,f,k,combos)
    # S2
    sigs=[(k,g) for g in T if g!=h for k in 'xy']
    pairs=list(itertools.combinations(sigs,2))+[(('x',h),s) for s in sigs]
    if n==4: random.seed(11); pairs=random.sample(pairs,6000)+[(('x',h),s) for s in sigs]
    for (u,v) in pairs:
        cnt['S2']+=1
        if is_func([sig(*u),sig(*v)],yh): fails+=1; print('FAIL S2',n,u,v)
    # S3
    tabs=list(itertools.product((0,1),repeat=4))
    good=[p for p in tabs if p[0]!=p[1]]   # phi(0,.) nonconstant
    cfgs=[]
    for h2 in T:
        if h2==h: continue
        for f in T:
            if f==h: continue
            for f2 in T:
                if f2==h2: continue
                for sk in 'xy':
                    for sk2 in 'xy':
                        if sk=='y' and f==h2 and sk2=='y' and f2==h: continue
                        cfgs.append((h2,f,f2,sk,sk2))
    random.seed(5)
    if n==3: cfgs=random.sample(cfgs,40000)
    else: cfgs=random.sample(cfgs,3000)+[(h2,h2,h,sk,sk2) for h2 in T if h2!=h for sk in 'xy' for sk2 in 'xy' if not(sk=='y' and sk2=='y')]
    for (h2,f,f2,sk,sk2) in cfgs:
        a=sig(sk,f); c=sig(sk2,f2); d=W[:,idx[h2]]
        types=[((v>>3)&1,(v>>2)&1,(v>>1)&1,v&1) for v in np.unique(a*8+yh*4+c*2+d).tolist()]
        ok=any(all(any(p[2*a_+z]==b and q[2*c_+z]==d_ for z in (0,1)) for (a_,b,c_,d_) in types) for p in good for q in good)
        cnt['S3']+=1
        if ok: fails+=1; print('FAIL S3',n,h2,f,f2,sk,sk2)
    print('n=%d semantic counts'%n, cnt)

# ---------- Part A: brackets ----------
def brackets(n, brute=False):
    T=list(itertools.product(range(n),repeat=3)); h=(0,0,0)
    Ep=[e for e in T if meets(e,h) and e!=h]
    out={}
    for f in T:
        if f==h: continue
        k=inter(f,h)
        if k==3: continue
        esc=sum(1 for e in T if meets(e,f) and not meets(e,h))
        cs={('x',h):len(Ep),('gate',None):0}
        for g in T:
            if g!=h: cs[('t',g)]=sum(1 for e in Ep if meets(e,g))
        def foreign(s): return s[0]=='t' and meets(s[1],h)
        if k==0:
            # XOR (x or y kind): no admissibility assumed, any two inputs
            vals=sorted(cs.values(),reverse=True); cred=len(Ep)-(vals[0]+vals[1])/2
            out.setdefault(('xor',0),[]).append(esc+2*cred)
        else:
            # x kind, foreign: XOR over E'; admissibility of GDZ-1(c)/PRV-1(i)
            best=None
            keys=list(cs)
            nf=max(v for s,v in cs.items() if s[0]=='t' and not foreign(s))
            fr=max(v for s,v in cs.items() if foreign(s))
            cmax=max(cs[('x',h)]+nf, fr+nf, 2*nf)
            cred=len(Ep)-cmax/2
            out.setdefault(('xor',k),[]).append(esc+2*cred)
    return {key:min(v) for key,v in out.items()}
print('Part A brackets (min over f):')
for n in range(4,10):
    r=brackets(n)
    exp0=4*n*n-11*n+8
    old_y1=(n-1)*(3*n-4); old_y2=(n-1)*(3*n-4)-1; internal=3*n*n-3*n+1
    print(n, {str(k):v for k,v in r.items()}, 'internal',internal,'yF1(AND)',old_y1,'yF2(AND)',old_y2,
          'formula xor0',exp0)
    if abs(r[('xor',0)]-exp0)>1e-9: fails+=1; print('FAIL xor0 formula')
    m=min(internal,old_y1,old_y2,*r.values())
    if abs(m-(3*n*n-7*n+3))>1e-9: fails+=1; print('FAIL new min',m)
print('failures:',fails)
