from itertools import product, combinations
from math import ceil

def diff(a,b):
    return (a^b).bit_count()

def cost(trace,cuts):
    prev=0; d=len(cuts)+1
    for t in cuts:
        d+=diff(trace[prev],trace[t]); prev=t
    return d

def legal(T,h,cuts):
    return all(b-a<=h for a,b in zip((0,)+cuts,cuts+(T,)))

def opt(trace,h):
    T=len(trace)-1
    dp=[0]+[10**9]*T
    for t in range(1,T):
        dp[t]=min(dp[s]+1+diff(trace[s],trace[t]) for s in range(max(0,t-h),t))
    return min(dp[s]+1 for s in range(max(0,T-h),T))

def selected(trace,h):
    T=len(trace)-1; w=h//2
    return tuple(min(range(s,s+w),key=lambda t:trace[t].bit_count()) for s in range(1,T-w+1,w))

checks=[0,0,0]
for ops in product(range(4),repeat=6):
    tr=[0]
    for op in ops: tr.append(tr[-1]^(0 if op==3 else 1<<op))
    T=len(tr)-1; W=sum(diff(x,y) for x,y in zip(tr,tr[1:])); C=sum(1+x.bit_count() for x in tr)
    for h in range(1,T+1):
        cuts=tuple(range(h,T,h)); assert cost(tr,cuts)<=ceil(T/h)+W; checks[0]+=1
        best=min(cost(tr,c) for k in range(T) for c in combinations(range(1,T),k) if legal(T,h,c))
        assert opt(tr,h)==best; checks[1]+=1
        if h>=2:
            c=selected(tr,h); assert legal(T,h,c); assert cost(tr,c)<=1+3*C//(h//2); checks[2]+=1
replay=0
for ops in product(range(3),repeat=4):
    tr=[0]
    for op in ops: tr.append(tr[-1]^(0 if op==2 else 1<<op))
    for k in range(4):
        for cuts in combinations(range(1,4),k):
            for values in product(range(4),repeat=k):
                declared=[0]; prev=0
                for v in values:
                    delta=prev^v; declared.append(declared[-1]^delta); prev=v
                ok=True
                for i,(a,b) in enumerate(zip((0,)+cuts,cuts+(4,))):
                    state=declared[i]
                    for j in range(a,b): state^=0 if ops[j]==2 else 1<<ops[j]
                    if b<4 and state!=declared[i+1]: ok=False
                assert ok==all(tr[t]==v for t,v in zip(cuts,values)); replay+=1
print({'fixed_stride':checks[0], 'optimal_DP_vs_exhaustive':checks[1], 'CM_partition':checks[2], 'replay':replay, 'total':sum(checks)+replay})
