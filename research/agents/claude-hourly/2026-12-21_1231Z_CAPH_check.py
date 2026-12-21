#!/usr/bin/env python3
"""CAP-h checker (claude-hourly 2026-12-21 1231Z).
(1) Gate-level subset-DP exact-cover circuit on a hot core H (|H|=h, 3 parts):
    inputs: avail bits for candidate triples in H1xH2xH3, membership bits u_v of U.
    outputs: sel bits; must be an exact cover of U by available triples whenever one exists.
    Gate count measured (binary AND/OR/NOT-free via XOR-with-const counted as 1).
(2) Full decomposition check on random feasible X subset [n]^3 with prescribed hot core:
    forced = triples with a cold vertex; output = forced U DP-cover(H \\ V(F)); verify PM.
"""
import itertools, random, sys
random.seed(20261221)

class C:
    def __init__(s): s.g=[]; s.n=0
    def inp(s): s.n+=1; return ('i',s.n-1)
    def op(s,f,a,b):
        s.g.append((f,a,b)); return ('g',len(s.g)-1)
    def AND(s,a,b): return s.op('and',a,b)
    def OR(s,a,b): return s.op('or',a,b)
    def NOT(s,a): return s.op('not',a,a)
    def ORL(s,L):
        if not L: return ('c',0)
        x=L[0]
        for y in L[1:]: x=s.OR(x,y)
        return x
    def ev(s,inputs,outs):
        v=[0]*len(s.g)
        def get(w):
            t,i=w
            return inputs[i] if t=='i' else (v[i] if t=='g' else i)
        for k,(f,a,b) in enumerate(s.g):
            x,y=get(a),get(b)
            v[k]= x&y if f=='and' else (x|y if f=='or' else 1-x)
        return [get(o) for o in outs]

def build(h_parts):
    """h_parts: list of part labels for hot vertices 0..h-1."""
    h=len(h_parts); c=C()
    tri=[t for t in itertools.combinations(range(h),3) if sorted(h_parts[v] for v in t)==[0,1,2]]
    av={t:c.inp() for t in tri}; u=[c.inp() for _ in range(h)]
    full=(1<<h)-1
    f={0:('c',1)}; choice={}
    for S in range(1,full+1):
        m=(S&-S).bit_length()-1
        opts=[]
        prev_none=('c',1)
        for t in tri:
            if m in t and all(S>>v&1 for v in t):
                St=S
                for v in t: St&=~(1<<v)
                ok=c.AND(av[t],f[St]) if f[St]!=('c',0) else ('c',0)
                if ok==('c',0): continue
                ch=c.AND(ok,prev_none)           # first feasible option
                choice[(S,t)]=ch
                prev_none=c.AND(prev_none,c.NOT(ok))
                opts.append(ok)
        f[S]=c.ORL(opts)
    # start state: [S == U]
    reach={}
    eq={}
    # decoder of u bits into 2^h states, tree-shaped: O(2^h) gates
    layer={0:('c',1)}
    for v in range(h):
        nu=c.NOT(u[v]); new={}
        for S,w in layer.items():
            new[S]=c.AND(w,nu); new[S|1<<v]=c.AND(w,u[v])
        layer=new
    reach={S:layer[S] for S in range(full+1)}
    for S in range(full,0,-1):
        for (S2,t),ch in choice.items():
            pass
    # traceback in decreasing S (subsets removed are smaller)
    contrib={S:[] for S in range(full+1)}
    sel_terms={t:[] for t in tri}
    for S in range(full,0,-1):
        r=c.ORL([reach[S]]+contrib[S])
        for t in tri:
            if (S,t) in choice:
                w=c.AND(r,choice[(S,t)])
                sel_terms[t].append(w)
                St=S
                for v in t: St&=~(1<<v)
                contrib[St].append(w)
    sel={t:c.ORL(L) for t,L in sel_terms.items()}
    return c,tri,av,u,sel

def check_core(h,trials):
    parts=[v%3 for v in range(h)]
    c,tri,av,u,sel=build(parts)
    outs=[sel[t] for t in tri]
    fails=0
    for _ in range(trials):
        A={t:int(random.random()<0.35) for t in tri}
        U=[random.randint(0,1) for _ in range(h)]
        if random.random()<0.5:  # plant a cover of a random U
            U=[0]*h; verts=list(range(h)); random.shuffle(verts)
            by=[[v for v in verts if parts[v]==p] for p in range(3)]
            k=random.randint(0,min(map(len,by)))
            for i in range(k):
                t=tuple(sorted((by[0][i],by[1][i],by[2][i]))); A[t]=1
                for v in t: U[v]=1
        inp=[0]*c.n
        for t in tri: inp[av[t][1]]=A[t]
        for v in range(h): inp[u[v][1]]=U[v]
        out=dict(zip(tri,c.ev(inp,outs)))
        Uset={v for v in range(h) if U[v]}
        exists=any(True for _ in [0]) and brute(tri,A,Uset)
        chosen=[t for t in tri if out[t]]
        cov=[v for t in chosen for v in t]
        good=all(A[t] for t in chosen) and sorted(cov)==sorted(Uset)
        if exists and not good: fails+=1
        if not exists and chosen and not good: pass  # unrestricted on infeasible
    return len(c.g),len(tri),fails

def brute(tri,A,U):
    U=set(U)
    if not U: return True
    m=min(U)
    for t in tri:
        if A[t] and m in t and set(t)<=U:
            if brute(tri,A,U-set(t)): return True
    return False

def full_decomp(n,h,trials):
    fails=0
    for _ in range(trials):
        # random PM
        p2=list(range(n)); p3=list(range(n)); random.shuffle(p2); random.shuffle(p3)
        M={(a,p2[a],p3[a]) for a in range(n)}
        X=set(M)
        hot=[(d,random.randrange(n)) for d in range(3) for _ in range(h//3)]
        hv={d:[v for (dd,v) in hot if dd==d] for d in range(3)}
        for _ in range(3*h):
            if all(hv[d] for d in range(3)):
                X.add(tuple(random.choice(hv[d]) for d in range(3)))
        deg={}
        for t in X:
            for d in range(3): deg[(d,t[d])]=deg.get((d,t[d]),0)+1
        H={k for k,v in deg.items() if v>=2}
        F={t for t in X if any((d,t[d]) not in H for d in range(3))}
        VF={(d,t[d]) for t in F for d in range(3)}
        U=H-VF
        core=[t for t in X if all((d,t[d]) in U for d in range(3))]
        # DP exact cover
        def cover(Ul):
            if not Ul: return []
            m=min(Ul)
            for t in core:
                tv={(d,t[d]) for d in range(3)}
                if m in tv and tv<=Ul:
                    r=cover(Ul-tv)
                    if r is not None: return [t]+r
            return None
        r=cover(set(U))
        if r is None: fails+=1; continue
        Y=F|set(r)
        ok=Y<=X and len(Y)==n and all(len({t[d] for t in Y})==n for d in range(3))
        if not ok: fails+=1
    return fails

if __name__=='__main__':
    tot=0
    for h in range(3,13):
        g,T,f=check_core(h,300 if h<=9 else 60)
        print(f"core h={h:2d} cand_triples={T:4d} gates={g:7d} gates/(2^h h^2)={g/((1<<h)*h*h):.3f} fails={f}")
        tot+=f
    for n in (4,6,8,10):
        for h in (3,6,9):
            f=full_decomp(n,h,200); tot+=f
            print(f"decomp n={n} h<={h} 200 trials fails={f}")
    print("TOTAL FAILS",tot)
