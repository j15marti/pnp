#!/usr/bin/env python3
"""GDZ-1 checker (claude-hourly 2026-12-21 1731Z). Exact; prints failures count.
Part A: combinatorial counts (brackets) for n=4..9.
Part B: semantic UNSAT checks (n=3, and n=4 on sampled configs) over unique-PM tensors
        (single perfect matchings M and M+{t}) for:
  B1 DIS-1: two outputs y_h=phi(s_f,z), y_h'=psi(s_f',z) with s foreign cannot share z.
  B2 ZG:   y_h=phi(s_f,u) impossible for u in {x_h} or non-foreign x_g/y_g (g!=h).
  B3 ADM:  y_h=Phi(s_f,u,v) impossible if u,v both foreign, or u=x_h and v foreign.
"""
import itertools, sys, random
fails = 0
def meets(a, b): return a[0]==b[0] or a[1]==b[1] or a[2]==b[2]
def inter(a, b): return sum(a[i]==b[i] for i in range(3))

# ---------- Part A ----------
def brackets(n):
    T = list(itertools.product(range(n), repeat=3))
    h = (0,0,0)
    inc = lambda t: [e for e in T if meets(e,t)]
    res = {}
    res['internal'] = len(inc(h))  # |Inc(f)| same for all f
    best = {0: None, 1: None, 2: None}
    detail = {}
    for f in T:
        if f == h: continue
        k = inter(f, h)
        if k == 3: continue
        esc = sum(1 for e in T if meets(e,f) and not meets(e,h))
        if k == 0:
            val = esc; cred = 0
        else:
            E = [e for e in T if meets(e,f) and meets(e,h) and e != f]
            nf = [g for g in T if not meets(g,h)]
            maxNF = max(sum(1 for e in E if meets(e,g)) for g in nf)
            # max admissible c1+c2: {x_h or foreign, nonforeign} or {nonforeign,nonforeign}
            cmax = max(len(E) + maxNF, 2*maxNF)
            cred = len(E) - cmax/2   # min sum (1 - w/2)
            # brute force over admissible input pairs to confirm (small n)
            if n <= 5:
                sigs = [('xh', None)] + [('t', g) for g in T if g != h] + [('gate', None)]
                def c(s):
                    if s[0]=='xh': return len(E)
                    if s[0]=='gate': return 0
                    return sum(1 for e in E if meets(e, s[1]))
                def foreign(s): return s[0]=='t' and meets(s[1],h)
                bf = None
                for s1 in sigs:
                    for s2 in sigs:
                        if foreign(s1) and foreign(s2): continue
                        if s1[0]=='xh' and s2[0]=='xh': continue  # z unary in x_h: excluded by B2
                        if (s1[0]=='xh' and foreign(s2)) or (s2[0]=='xh' and foreign(s1)): continue
                        v = len(E) - (c(s1)+c(s2))/2
                        bf = v if bf is None else min(bf, v)
                if abs(bf - cred) > 1e-9:
                    global fails; fails += 1; print('FAIL brute credit', n, f, bf, cred)
            val = esc + 2*cred
        if best[k] is None or val < best[k]: best[k] = val; detail[k]=(f,esc,cred)
    res.update({('y',k): best[k] for k in best})
    return res, detail

for n in range(4, 10):
    r, d = brackets(n)
    exp = {'internal': 3*n*n-3*n+1, ('y',0): 3*n*n-9*n+7, ('y',1): (n-1)*(3*n-4)}
    for k,v in exp.items():
        if abs(r[k]-v) > 1e-9: fails += 1; print('FAIL formula', n, k, r[k], v)
    B = min(r.values())
    print(f"n={n}: internal={r['internal']} y0={r[('y',0)]} y1={r[('y',1)]} y2(bad,e*!=f)={r[('y',2)]} min={B} (3n^2-9n+7={3*n*n-9*n+7}) detail1={d[1]} detail2={d[2]}")
    if B < 3*n*n-9*n+7 - 1e-9: fails += 1; print('FAIL min bracket', n)

# ---------- Part B ----------
def pms(n):
    for p in itertools.permutations(range(n)):
        for q in itertools.permutations(range(n)):
            yield frozenset((i,p[i],q[i]) for i in range(n))
def tensors(n, sample=None, seed=1):
    T = list(itertools.product(range(n), repeat=3))
    Ms = list(pms(n))
    if sample: random.seed(seed); Ms = random.sample(Ms, sample)
    out = []
    for M in Ms:
        out.append((M, M))
        for t in T:
            if t in M: continue
            # M+{t}: unique PM iff t meets >=2 triples of M (always, t not in M => meets >=1; if meets exactly 1 then t equals it)
            out.append((M | {t}, M))
    return out
def check_unique(n):
    global fails
    T = list(itertools.product(range(n), repeat=3))
    for M in list(pms(n))[:50]:
        for t in T:
            if t in M: continue
            X = M | {t}
            cnt = sum(1 for P in pms(n) if P <= X)
            if cnt != 1: fails += 1; print('FAIL unique', M, t)
def sig(kind, g, X, W):
    return int(g in X) if kind=='x' else int(g in W)

def B_checks(n, sample=None, cfg_sample=None):
    global fails
    T = list(itertools.product(range(n), repeat=3))
    TS = tensors(n, sample)
    h = (0,0,0)
    tabs = list(itertools.product((0,1), repeat=4))  # phi(s,z) table idx 2s+z
    cnt = {'B1':0,'B2':0,'B3':0}
    # B2
    for f in T:
        if f==h or not meets(f,h): continue
        for sk in 'xy':
            us = [('x',h)] + [(k,g) for g in T if g!=h and not meets(g,h) for k in 'xy']
            for (uk,ug) in us:
                seen = {}
                bad = False
                for X,W in TS:
                    key = (sig(sk,f,X,W), sig(uk,ug,X,W)); val = int(h in W)
                    if seen.setdefault(key,val) != val: bad=True; break
                cnt['B2']+=1
                if not bad: fails+=1; print('FAIL B2', f, sk, uk, ug)
    # B3
    fr = [(k,g) for g in T if g!=h and meets(g,h) for k in 'xy']
    for f in T:
        if f==h or not meets(f,h): continue
        for sk in 'xy':
            pairs = [(u,v) for u in fr for v in fr] + [(('x',h),v) for v in fr]
            if cfg_sample: random.seed(7); pairs = random.sample(pairs, min(cfg_sample,len(pairs)))
            for (u,v) in pairs:
                seen = {}; bad=False
                for X,W in TS:
                    key=(sig(sk,f,X,W),sig(*u,X,W),sig(*v,X,W)); val=int(h in W)
                    if seen.setdefault(key,val)!=val: bad=True;break
                cnt['B3']+=1
                if not bad: fails+=1; print('FAIL B3',f,sk,u,v)
    # B1
    cfgs = []
    for h2 in T:
        if h2==h: continue
        for f in T:
            if f==h or not meets(f,h): continue
            for f2 in T:
                if f2==h2 or not meets(f2,h2): continue
                for sk in 'xy':
                    for sk2 in 'xy':
                        if sk=='y' and f==h2 and sk2=='y' and f2==h: continue  # cycle
                        cfgs.append((h2,f,f2,sk,sk2))
    if cfg_sample: random.seed(3); cfgs = random.sample(cfgs, cfg_sample)
    for (h2,f,f2,sk,sk2) in cfgs:
        types = set()
        for X,W in TS:
            types.add((sig(sk,f,X,W), int(h in W), sig(sk2,f2,X,W), int(h2 in W)))
        ok_exists = False
        for phi in tabs:
            for psi in tabs:
                if all(any(phi[2*a+z]==b and psi[2*c+z]==d for z in (0,1)) for (a,b,c,d) in types):
                    ok_exists=True; break
            if ok_exists: break
        cnt['B1']+=1
        if ok_exists: fails+=1; print('FAIL B1 (shared z consistent)', h2,f,f2,sk,sk2)
    return cnt

check_unique(3)
print('n=3 B:', B_checks(3))
print('n=4 B (sampled tensors, B2/B3 only meaningful as sanity):', 'skipped')
# n=4 B1 with ALL unique-PM tensors of form M, M+{t}, vectorized
import numpy as np
def B1_full(n, cfg_sample, seed=5):
    global fails
    T = list(itertools.product(range(n), repeat=3)); idx={t:i for i,t in enumerate(T)}
    rows_x=[]; rows_w=[]
    for M in pms(n):
        mw=np.zeros(len(T),dtype=np.int8)
        for t in M: mw[idx[t]]=1
        rows_x.append(mw.copy()); rows_w.append(mw)
        for t in T:
            if t in M: continue
            mx=mw.copy(); mx[idx[t]]=1; rows_x.append(mx); rows_w.append(mw)
    X=np.array(rows_x); W=np.array(rows_w)
    h=(0,0,0); tabs=list(itertools.product((0,1),repeat=4))
    cfgs=[]
    for h2 in T:
        if h2==h: continue
        for f in T:
            if f==h or not meets(f,h): continue
            for f2 in T:
                if f2==h2 or not meets(f2,h2): continue
                for sk in 'xy':
                    for sk2 in 'xy':
                        if sk=='y' and f==h2 and sk2=='y' and f2==h: continue
                        cfgs.append((h2,f,f2,sk,sk2))
    random.seed(seed); cfgs=random.sample(cfgs,cfg_sample)
    # always include all mutual configs
    cfgs += [(h2,h2,h,sk,sk2) for h2 in T if h2!=h and meets(h2,h) for sk in 'xy' for sk2 in 'xy' if not (sk=='y' and sk2=='y')]
    yh=W[:,idx[h]]
    for (h2,f,f2,sk,sk2) in cfgs:
        a=(X if sk=='x' else W)[:,idx[f]]; c=(X if sk2=='x' else W)[:,idx[f2]]; d=W[:,idx[h2]]
        code=np.unique(a*8+yh*4+c*2+d)
        types=[((v>>3)&1,(v>>2)&1,(v>>1)&1,v&1) for v in code]
        ok=any(all(any(phi[2*a_+z]==b and psi[2*c_+z]==d_ for z in (0,1)) for (a_,b,c_,d_) in types) for phi in tabs for psi in tabs)
        if ok: fails+=1; print('FAIL B1 n=%d'%n,h2,f,f2,sk,sk2)
    return len(cfgs)
print('n=4 B1 full tensors, configs checked:', B1_full(4, 2000))
print('FAILURES', fails)
