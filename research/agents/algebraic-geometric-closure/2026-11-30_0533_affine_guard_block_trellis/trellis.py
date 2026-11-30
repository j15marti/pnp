#!/usr/bin/env python3
"""Core of executed local affine_guard_block_trellis.py; portable API.
No external dependencies. eq uses (integer bit mask,RHS); pair is complete
even-occupancy syndrome, or None. None result means width cap exceeded.
For fixed pair mode output second index is zero (t is known from pair)."""
import collections

def ins(B,x):
    while x:
        p=x.bit_length()-1
        if p in B:x^=B[p]
        else:B[p]=x;return 1
    return 0

def contains(B,x):
    while x:
        p=x.bit_length()-1
        if p not in B:return False
        x^=B[p]
    return True

def reduce_aff(B,x,b=0):
    for p in sorted(B,reverse=True):
        if x>>p&1:
            a,c=B[p];x^=a;b^=c
    return x,b

def guards_basis(eq):
    B={}
    for x,b in eq:
        x,b=reduce_aff(B,x,b)
        if not x:
            if b:return None
        else:B[x.bit_length()-1]=(x,b)
    return B

def syn_eq(C,i,val):
    return sum(1<<(abs(v)-1) for v in C[i]),val^1^(sum(v<0 for v in C[i])&1)

def prepare(C,n,eq,pair=None):
    B=guards_basis(eq)
    if B is None:return None
    rows=[];phase=[];sizes=[]
    for i,c in enumerate(C):
        if pair is not None and not pair[i]:continue
        lits=c if pair is None else c[:2];sizes.append(len(lits))
        for v in lits:
            a,b=reduce_aff(B,1<<(abs(v)-1),int(v<0));rows.append(a);phase.append(b)
    return rows,phase,sizes,n-len(B)

def constraints(rows):
    B={};rels=[]
    for i,a in enumerate(rows):
        v=a;tag=1<<i
        while v:
            p=v.bit_length()-1
            if p not in B:B[p]=(v,tag);break
            b,t=B[p];v^=b;tag^=t
        if not v:rels.append(tag)
    H=[0]*len(rows)
    for j,r in enumerate(rels):
        while r:
            l=r&-r;H[l.bit_length()-1]|=1<<j;r^=l
    return H,len(B)

def profile(rows,sizes):
    pref={};suffix={};R=[];Q=[];i=0
    for d in sizes:
        for a in rows[i:i+d]:ins(pref,a)
        i+=d;R.append(len(pref))
    for d in reversed(sizes):
        for a in rows[i-d:i]:ins(suffix,a)
        i-=d;Q.append(len(suffix))
    r=len(pref)
    return [0]+[a+b-r for a,b in zip(R,list(reversed(Q))[1:]+[0])]

def weight(p,d,dual,joint):
    if not dual:
        return [(int(p==0),int(p.bit_count()%2==0) if joint and d==3 else 0,1)]
    w=collections.Counter()
    for q in range(1<<d):
        w[(int(q==0),int(q.bit_count()%2==0) if joint and d==3 else 0)]+=(-1 if (p&q).bit_count()%2 else 1)
    return [(e,t,c) for (e,t),c in w.items() if c]

def solve(C,n,eq=(),pair=None,dual=False,joint=True,ecap=None,cap=12,K=None):
    if pair is not None:eq=list(eq)+[syn_eq(C,i,v) for i,v in enumerate(pair)]
    dat=prepare(C,n,eq,pair)
    if dat is None:return {},{'inconsistent':True}
    rows,phase,sizes,f=dat;prof=profile(rows,sizes);w=max(prof);H,R=constraints(rows)
    stats=dict(width=w,rank=R,dimension=f,coordinates=len(rows),dual_dimension=len(rows)-R,state_tests=0,updates=0,peak_states=1,peak_cells=1)
    if w>cap:return None,stats
    if dual:assert K is None;H=rows
    suf=[None]*(len(sizes)+1);suf[-1]={};i=len(rows);B={}
    for j in range(len(sizes)-1,-1,-1):
        d=sizes[j]
        for a in H[i-d:i]:ins(B,a)
        i-=d;suf[j]=B.copy()
    dp={0:{(0,0):1}};i=0
    for j,d in enumerate(sizes):
        nd={};ph=sum(b<<k for k,b in enumerate(phase[i:i+d]));trans=[]
        for p in range(1<<d):
            delta=0
            for k in range(d):
                if p>>k&1:delta^=H[i+k]
            mult=-1 if dual and (p&ph).bit_count()%2 else 1
            trans.append((delta,[(e,t,c*mult) for e,t,c in weight(p if dual else p^ph,d,dual,joint)]))
        i+=d
        for s,P in dp.items():
            for delta,ws in trans:
                z=s^delta;stats['state_tests']+=1
                if not contains(suf[j+1],z):continue
                for (e,t),v in P.items():
                    for de,dt,c in ws:
                        if ecap is not None and e+de>ecap:continue
                        Q=nd.setdefault(z,{});key=e+de,t+dt;val=Q.get(key,0)+v*c
                        Q[key]=min(K,val) if K is not None else val;stats['updates']+=1
        dp=nd;stats['peak_states']=max(stats['peak_states'],len(dp));stats['peak_cells']=max(stats['peak_cells'],sum(map(len,dp.values())))
    out={};shift=f-len(rows) if dual else f-R
    for k,v in dp.get(0,{}).items():
        if shift<0:assert v%(1<<-shift)==0;v>>=-shift
        else:v<<=shift
        assert v>=0
        if v:out[k]=min(K,v) if K is not None else v
    return out,stats

def brute(C,n,eq=(),pair=None):
    h=collections.Counter()
    for x in range(1<<n):
        if any((x&a).bit_count()%2!=b for a,b in eq):continue
        occ=[sum(((x>>(abs(v)-1))&1)^(v<0) for v in c) for c in C];y=[int(k%2==0) for k in occ]
        if pair is not None and y!=pair:continue
        h[(occ.count(0),sum(y) if pair is None else 0)]+=1
    return dict(h)

def ring(b):
    C=[]
    for i in range(b):
        x,y,z=3*i+1,3*i+2,3*i+3;w=3*((i+1)%b)+3
        C.extend([(x,-y,z),(x,-y,-z),(-x,y,w),(-x,y,-w)])
    return C

if __name__=='__main__':
    for b in (2,4,8,16,32,64,128,256):
        C=ring(b);n=3*b
        for pair in (None,[0,1,0,1]*b):
            a,s=solve(C,n,pair=pair,joint=False,ecap=1)
            d,t=solve(C,n,pair=pair,joint=False,ecap=1,dual=True)
            assert a==d and a[(0,0)]==(2**b if pair else 4**b)
            print(b,bool(pair),s,t)
