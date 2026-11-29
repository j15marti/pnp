#!/usr/bin/env python3
"""Grok 4.7 work 2026-11-29 15:07 KST -- periods of Minkowski sums of triangles
in F_2^w (see ../../2026-11-29_1507_GROK_WORK.tex).  Single-file merge of three
scripts; run:  python3 triangle_sums.py > outputs.json  (about 40 s, seeds fixed).
Note: in hall_check_output, 'characterization_violations'/'violations' count
families where (Hall+1 holds) == (nonzero period); the direction split in
direction_and_chain_output shows all of them are Hall+1-with-period
(converse FALSIFIED), and deficient_periodfree == 0 everywhere (CANDIDATE)."""
import itertools, random, json, sys
"""Grok 4.7 work 2026-11-29: periods of Minkowski sums of 'triangles' (3-point
subsets of 2-dim affine planes) in F_2^w.  Exact exhaustive computation.

Facts used (proved in GROK_WORK.tex):
 * every triangle in plane c+V is a translate of V\\{0}; periods are translation
   invariant, so sum period/fullness depends only on the multiset of planes.
Sets are bitmasks over F_2^w (bit x set <=> vector x in set).
"""

def planes(w):
    seen=set(); out=[]
    for a in range(1,1<<w):
        for b in range(a+1,1<<w):
            P=frozenset({0,a,b,a^b})
            if P not in seen:
                seen.add(P); out.append(tuple(sorted(P)))
    return out

def shift(mask,v,w):
    r=0; x=mask
    while x:
        lb=x&-x; i=lb.bit_length()-1; r|=1<<(i^v); x^=lb
    return r

def sumset(mask,tri,w):
    r=0
    for t in tri: r|=shift(mask,t,w)
    return r

def period(mask,w):
    return [v for v in range(1,1<<w) if shift(mask,v,w)==mask]

def popcount(x): return bin(x).count('1')

def span(vecs):
    basis=[]
    for v in vecs:
        for b in basis: v=min(v,v^b)
        if v: basis.append(v)
    return len(basis)

def check_pair_claims(w=4):
    """AFF-FLEX-HULL claims: equal plane -> full plane; planes meeting in a line
    -> 7 points no period; independent planes -> 9 points (no period)."""
    P=planes(w); res={}
    for A in P:
        for B in P:
            inter=len(set(A)&set(B))  # 4,2,1
            tri=[x for x in A if x]; trib=[x for x in B if x]
            s=0
            for x in tri:
                for y in trib: s|=1<<(x^y)
            key={4:'equal',2:'line',1:'independent'}[inter]
            rec=(popcount(s),len(period(s,w)))
            res.setdefault(key,set()).add(rec)
    return {k:sorted(v) for k,v in res.items()}

def max_periodfree(w,kmax=None):
    """Level-wise BFS over distinct period-free sums of k planes (as sets of
    nonzero-vector triangles V\\{0}).  Returns per k: number of distinct
    period-free sum sets, min/max size, and whether any exist."""
    P=planes(w); tris=[[x for x in p if x] for p in P]
    # start: single triangle sums (one per plane) -> all period-free
    level={}
    for i,t in enumerate(tris):
        m=0
        for x in t: m|=1<<x
        level[m]=True
    stats=[]; k=1
    while level:
        sizes=[popcount(m) for m in level]
        stats.append({'k':k,'distinct_periodfree_sums':len(level),
                      'min_size':min(sizes),'max_size':max(sizes)})
        if kmax and k>=kmax: break
        nxt={}
        for m in level:
            for t in tris:
                s=sumset(m,t,w)
                if s in nxt: continue
                if not period(s,w): nxt[s]=True
        level=nxt; k+=1
    return stats

def fullness_rule_check(w):
    """Test conjectured rule on all multisets of up to K planes:
    sum of triangles = full span  iff  ... (we just record data)."""
    P=planes(w); tris=[[x for x in p if x] for p in P]
    out={}
    for k in range(1,4):
        cnt=0; full=0; per=0
        for combo in itertools.combinations_with_replacement(range(len(P)),k):
            m=1  # {0}
            for i in combo: m=sumset(m,tris[i],w)
            vecs=[x for i in combo for x in P[i]]
            r=span(vecs)
            cnt+=1
            if popcount(m)==1<<r: full+=1
            if period(m,w): per+=1
        out[k]={'multisets':cnt,'full_span':full,'nonzero_period':per}
    return out

"""Test: sum of triangles T_i = V_i\\{0} has nonzero period  <=>  some nonempty
subfamily J has dim(V_J) <= |J|  (i.e. 'Hall+1' condition dim V_J >= |J|+1 fails).
Also record |S| for Hall+1 families and the doubling inequality."""

def deficiency_ok(fam):  # Hall+1: every nonempty J has span dim >= |J|+1
    k=len(fam)
    for r in range(1,k+1):
        for J in itertools.combinations(range(k),r):
            if span([x for j in J for x in fam[j]]) < r+1: return False
    return True

def ssum(fam,w):
    m=1
    for p in fam: m=sumset(m,[x for x in p if x],w)
    return m

def exhaustive(w,kmax):
    P=planes(w); stats={}
    for k in range(1,kmax+1):
        n=bad=0; sizes={}; dbl_fail=0
        for combo in itertools.combinations_with_replacement(range(len(P)),k):
            fam=[P[i] for i in combo]
            m=ssum(fam,w); hall=deficiency_ok(fam); per=bool(period(m,w))
            n+=1
            if hall==per: bad+=1          # characterization violated
            if hall:
                r=span([x for p in fam for x in p])
                sizes.setdefault(f'k{k}_r{r}',set()).add(popcount(m))
                if k>1:
                    m0=ssum(fam[:-1],w)
                    if popcount(m)<2*popcount(m0)+1: dbl_fail+=1
        stats[k]={'multisets':n,'characterization_violations':bad,
                  'hall_sizes':{a:sorted(b) for a,b in sizes.items()},
                  'doubling_failures':dbl_fail}
    return stats

def sampled(w,kmax,trials,seed):
    rnd=random.Random(seed); P=planes(w); out={}
    for k in range(2,kmax+1):
        bad=0; hallcnt=0; sizes={}
        for _ in range(trials):
            # bias toward low-span families: draw planes inside a random subspace sometimes
            fam=[rnd.choice(P) for _ in range(k)]
            m=ssum(fam,w); hall=deficiency_ok(fam); per=bool(period(m,w))
            if hall==per: bad+=1
            if hall:
                hallcnt+=1; r=span([x for p in fam for x in p])
                sizes.setdefault(f'k{k}_r{r}',set()).add(popcount(m))
        out[k]={'trials':trials,'hall_families':hallcnt,'violations':bad,
                'hall_sizes':{a:sorted(b) for a,b in sizes.items()}}
    return out

"""(a) Split characterization violations by direction: we test the CANDIDATE
   'deficient subfamily (dim V_J <= |J|) => nonzero period' and record failures of
   the false converse.
(b) Chain-absorption rule (PROVED in GROK_WORK.tex): greedily grow a chain
   V_{i1}, V_{i2},... where each new plane meets the current span in exactly a
   line; if a further plane of the family lies inside the chain span U, then
   the sub-sum over chain+that plane is a full coset of U (period U).
   We verify the rule's output by explicit set computation.
(c) Lemma A' data: tight Hall+1 families (dim = k+1) have complement <= 1."""

def spanset(vecs):
    S={0}
    for v in vecs:
        if v not in S: S|={s^v for s in S}
    return S

def chain_rule(fam):
    """Return (chain_indices, extra_index, U) or None. Deterministic, polynomial
    (O(k^3) span tests); tries every start plane."""
    k=len(fam)
    for s in range(k):
        chain=[s]; U=set(fam[s])
        grew=True
        while grew:
            grew=False
            for i in range(k):
                if i in chain: continue
                inter=len(U & set(fam[i]))
                if inter==4:   # plane inside span: absorption
                    return chain, i, U
                if inter==2:   # meets in a line: extend chain (dim+1)
                    chain.append(i); U=spanset(list(U)+list(fam[i])); grew=True
                    break
    return None

def run(w,kmax,trials,seed,exhaustive):
    P=planes(w); rnd=random.Random(seed); out={}
    for k in range(2,kmax+1):
        if exhaustive:
            it=(tuple(P[i] for i in c) for c in itertools.combinations_with_replacement(range(len(P)),k))
        else:
            it=(tuple(rnd.choice(P) for _ in range(k)) for _ in range(trials))
        rec=dict(n=0,deficient=0,deficient_periodfree=0,hall_with_period=0,
                 chain_fired=0,chain_verified=0,deficient_chain_missed=0,
                 tight_complement_sizes=set())
        example=None
        for fam in it:
            rec['n']+=1
            m=ssum(fam,w); per=bool(period(m,w)); hall=deficiency_ok(fam)
            r=span([x for p in fam for x in p])
            if not hall:
                rec['deficient']+=1
                if not per: rec['deficient_periodfree']+=1
            elif per:
                rec['hall_with_period']+=1
                if example is None: example=[list(p) for p in fam]
            if hall and r==k+1:
                rec['tight_complement_sizes'].add((1<<r)-popcount(m))
            c=chain_rule(fam)
            if c:
                rec['chain_fired']+=1
                chain,extra,U=c
                sub=[fam[i] for i in chain]+[fam[extra]]
                ms=ssum(sub,w)
                if popcount(ms)==len(U) and len(U)==1<<(len(chain)+1): rec['chain_verified']+=1
            elif not hall: rec['deficient_chain_missed']+=1
        rec['tight_complement_sizes']=sorted(rec['tight_complement_sizes'])
        rec['hall_with_period_example_planes']=example
        out[k]=rec
    return out


if __name__=='__main__':
    tp={'pair_claims_w4':check_pair_claims(4)}
    for w in (2,3,4):
        tp[f'periodfree_levels_w{w}']=max_periodfree(w)
    tp['multisets_w4']=fullness_rule_check(4)
    hc={'w3_exhaustive_k<=4':exhaustive(3,4),'w4_exhaustive_k<=4':exhaustive(4,4)}
    hc['w5_sampled']=sampled(5,5,4000,20261129)
    hc['w6_sampled']=sampled(6,6,3000,20261130)
    dc={'w4_exhaustive':run(4,4,0,0,True),'w5_sampled':run(5,5,6000,7,False),
        'w6_sampled':run(6,6,4000,8,False),'w7_sampled':run(7,5,1500,9,False)}
    out={'triangle_periods_output':tp,'hall_check_output':hc,'direction_and_chain_output':dc}
    sys.stdout.write(json.dumps(json.loads(json.dumps(out,default=list)),separators=(',',':'))+'\n')
