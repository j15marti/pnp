import itertools,sys
def run(n):
    S,Lp,Lm,G=0,1,2,3
    pairs=list(itertools.combinations(range(n),2))
    m=len(pairs); counts={}
    subsets=[]
    for A in range(1<<n):
        if (A>>S)&1 and (A>>Lp)&1 and not (A>>Lm)&1 and not (A>>G)&1: subsets.append(A)
    def reach(adj,src,mask):
        seen=1<<src; st=[src]
        while st:
            u=st.pop()
            for v in adj[u]:
                if (mask>>v)&1 and not (seen>>v)&1: seen|=1<<v; st.append(v)
        return seen
    hist={}
    for st in itertools.product(range(3),repeat=m):
        adj=[[] for _ in range(n)]; E=[]
        for (u,v),s in zip(pairs,st):
            if s==0: adj[u].append(v);E.append((u,v))
            elif s==1: adj[v].append(u);E.append((v,u))
        full=(1<<n)-1; best=None
        for A in subsets:
            if not (reach(adj,S,A)>>Lp)&1: continue
            if not (reach(adj,Lm,full^A)>>G)&1: continue
            c=sum(1 for u,v in E if (A>>u)&1 and not (A>>v)&1)
            best=c if best is None else min(best,c)
        hist[best]=hist.get(best,0)+1
    cum=0;out=[]
    fin=sorted(k for k in hist if k is not None)
    for x in range(max(fin)+1):
        cum+=hist.get(x,0); out.append((x,cum))
    print(n,out,"infeasible",hist.get(None,0))
for n in map(int,sys.argv[1:]): run(n)
