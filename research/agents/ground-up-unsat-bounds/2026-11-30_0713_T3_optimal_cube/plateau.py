from check import grid,truth,violation
import json
out=[]
for L in (2,3,4,5,8,12,16,24,32):
    n,C=grid(L);g=L*L
    for forced in (False,True):
        x=[0]+[1]*n
        if forced:x[6*L+1]=0
        initial=len(violation(C,x));assert initial==int(forced)
        occ=[[] for _ in range(n+1)]
        for j,c in enumerate(C):
            for l in c:occ[abs(l)].append(j)
        bad=set(violation(C,x));steps=0;scans=0
        seq=([6*i+2 for i in range(L,g)]+[6*i+2 for i in range(L-1,0,-1)]) if forced else [6*i+2 for i in range(g-1,0,-1)]
        for v in seq:
            x[v]^=1;steps+=1
            for j in occ[v]:
                scans+=3
                if any(truth(l,x) for l in C[j]):bad.discard(j)
                else:bad.add(j)
            assert len(bad)==1 and x[6*L+1]==int(not forced)
        assert set(violation(C,x))==bad
        W={6*i+1 for i in range(1,g) if i!=L}
        assert all(set(map(abs,C[j])).isdisjoint(W) for j in bad)
        assert all(any(truth(l,x) and abs(l) not in W for l in c) for j,c in enumerate(C) if j not in bad)
        out.append(dict(L=L,n=n,forced=forced,steps=steps,local_literal_probe_budget=scans,final_cube_q=len(W)))
print(json.dumps(out,indent=2))
