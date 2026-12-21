#!/usr/bin/env python3
"""CAP-h2 checker (claude-hourly 2026-12-21 1331Z).
Layered (Ryser-type) exact-cover circuit for a tripartite hot core.
Slots: hP on processed side P (choose the LARGEST side), hQ, hR on the others.
Inputs: availability a_t for t in P x Q x R slot triples; membership u_v of U.
Output: sel_t; must be a perfect matching of U by available triples whenever one exists
(unrestricted otherwise). Gates: binary AND/OR plus NOT, each cost 1; constants free.
State after layer j: (SQ, SR) with |SQ| = |SR|; #states <= C(hQ+hR, hQ) <= 2^(hQ+hR) <= 2^(2h/3).
"""
import itertools, random, math, sys
random.seed(202612211331)
ONE, ZERO = ('c',1), ('c',0)

class Circ:
    def __init__(s): s.g=[]; s.n=0
    def inp(s): s.n+=1; return ('i',s.n-1)
    def _op(s,f,a,b): s.g.append((f,a,b)); return ('g',len(s.g)-1)
    def AND(s,a,b):
        if a==ZERO or b==ZERO: return ZERO
        if a==ONE: return b
        if b==ONE: return a
        return s._op('and',a,b)
    def OR(s,a,b):
        if a==ONE or b==ONE: return ONE
        if a==ZERO: return b
        if b==ZERO: return a
        return s._op('or',a,b)
    def NOT(s,a):
        if a==ONE: return ZERO
        if a==ZERO: return ONE
        return s._op('not',a,a)
    def ORL(s,L):
        x=ZERO
        for y in L: x=s.OR(x,y)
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

def build(hP,hQ,hR):
    c=Circ()
    P=[('P',i) for i in range(hP)]; Q=[('Q',i) for i in range(hQ)]; R=[('R',i) for i in range(hR)]
    tri=[(p,q,r) for p in P for q in Q for r in R]
    a={t:c.inp() for t in tri}
    u={v:c.inp() for v in P+Q+R}
    st0=(frozenset(),frozenset())
    reach=[{st0:ONE}]
    edges=[]   # edges[j] = list of (dst, src, t or None, wire)
    for j,p in enumerate(P):
        nu=c.NOT(u[p]); inc={}; E=[]
        for S,w in reach[-1].items():
            if w==ZERO: continue
            SQ,SR=S
            wst=c.AND(w,nu); E.append((S,S,None,wst)); inc.setdefault(S,[]).append(wst)
            wu=c.AND(w,u[p])
            for q in Q:
                if q in SQ: continue
                for r in R:
                    if r in SR: continue
                    t=(p,q,r); D=(SQ|{q},SR|{r})
                    we=c.AND(wu,a[t]); E.append((D,S,t,we)); inc.setdefault(D,[]).append(we)
        reach.append({D:c.ORL(L) for D,L in inc.items()})
        edges.append(E)
    # target decoder [S == (U_Q, U_R)] over reachable final states
    good={}
    for S,w in reach[-1].items():
        SQ,SR=S; x=w
        for v in Q: x=c.AND(x, u[v] if v in SQ else c.NOT(u[v]))
        for v in R: x=c.AND(x, u[v] if v in SR else c.NOT(u[v]))
        good[S]=x
    sel={t:[] for t in tri}
    for j in range(hP-1,-1,-1):
        byD={}
        for (D,S,t,w) in edges[j]: byD.setdefault(D,[]).append((S,t,w))
        prev={}
        for D,lst in byD.items():
            g=good.get(D,ZERO)
            if g==ZERO: continue
            none=g
            for (S,t,w) in lst:          # first live incoming edge
                ch=c.AND(none,w); none=c.AND(none,c.NOT(w))
                prev.setdefault(S,[]).append(ch)
                if t is not None: sel[t].append(ch)
        good={S:c.ORL(L) for S,L in prev.items()}
    out={t:c.ORL(L) for t,L in sel.items()}
    return c,tri,a,u,out,P,Q,R

def brute(tri,A,U):
    if not U: return True
    m=min(U)
    for t in tri:
        if A[t] and m in t and set(t)<=U and brute(tri,A,U-set(t)): return True
    return False

def run(hP,hQ,hR,trials):
    c,tri,a,u,out,P,Q,R=build(hP,hQ,hR)
    outs=[out[t] for t in tri]; fails=0; feas=0
    for _ in range(trials):
        A={t:int(random.random()<0.3) for t in tri}
        if random.random()<0.6:
            k=random.randint(0,min(hP,hQ,hR))
            ps=random.sample(P,k); qs=random.sample(Q,k); rs=random.sample(R,k)
            U=set(ps)|set(qs)|set(rs)
            for t in zip(ps,qs,rs): A[t]=1
        else:
            U={v for v in P+Q+R if random.random()<0.5}
        inp=[0]*c.n
        for t in tri: inp[a[t][1]]=A[t]
        for v in P+Q+R: inp[u[v][1]]=int(v in U)
        o=dict(zip(tri,c.ev(inp,outs)))
        if brute(tri,A,set(U)):
            feas+=1
            ch=[t for t in tri if o[t]]
            cov=sorted(v for t in ch for v in t)
            if not(all(A[t] for t in ch) and cov==sorted(U)): fails+=1
    return len(c.g),feas,fails

if __name__=='__main__':
    print("hP hQ hR  h  gates  feasible/trials fails  gates/(2^(hQ+hR)*h^2)  2^h*h^2(CAP-h)")
    tot=0
    for (hP,hQ,hR,T) in [(1,1,1,300),(2,2,2,400),(3,3,3,400),(4,4,4,300),(5,5,5,120),(6,3,3,300),(4,3,2,300),(6,6,6,25)]:
        g,f,fl=run(hP,hQ,hR,T); h=hP+hQ+hR; tot+=fl
        print(hP,hQ,hR,h,g,f,"/",T,fl, round(g/(2**(hQ+hR)*h*h),4), 2**h*h*h)
    print("TOTAL FAILS",tot)
