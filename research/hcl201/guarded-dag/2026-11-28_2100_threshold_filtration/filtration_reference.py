"""Reference simultaneous-threshold propagation; no third-party packages.
Run with Python 3. Inputs: tables [(scope mask, [(word,cost),...]),...].
Costs are nonnegative integers; rows represent exact local feasibility.
"""
import itertools,random,json

def labels(tables,B):
    K=len(B);L=[[0]*len(rows) for mask,rows in tables];rounds=0;increments=0
    while True:
        rounds+=1;new=[]
        for i,(mask,rows) in enumerate(tables):
            a=[]
            for h,(x,c) in enumerate(rows):
                p=L[i][h]
                while p<K:
                    value=c
                    for j,(other,rr) in enumerate(tables):
                        if i==j:continue
                        value+=min((d for k,(y,d) in enumerate(rr) if L[j][k]<=p and not ((x^y)&mask&other)),default=B[-1]+1)
                    if value<=B[p]:break
                    p+=1
                a.append(p)
            new.append(a)
        inc=sum(b-a for p,q in zip(L,new) for a,b in zip(p,q));increments+=inc
        if not inc:return L,rounds,increments
        L=new

def fresh(tables,b):
    R=[set(range(len(rows))) for mask,rows in tables]
    while True:
        Q=[]
        for i,(mask,rows) in enumerate(tables):
            q=set()
            for h in R[i]:
                x,c=rows[h];value=c
                for j,(other,rr) in enumerate(tables):
                    if i==j:continue
                    value+=min((rr[k][1] for k in R[j] if not ((x^rr[k][0])&mask&other)),default=b+1)
                if value<=b:q.add(h)
            Q.append(q)
        if Q==R:return Q
        R=Q

def main():
    rng=random.Random(271129);tests=checks=sat=unsat=inc=0
    for z in range(120):
        n=3+z%4;T=[];plant=rng.randrange(1<<n)
        for i in range(4+z%4):
            scope=rng.sample(range(n),min(3,n));m=sum(1<<v for v in scope);rows=[]
            for x in range(1<<n):
                if x&~m:continue
                if x==(plant&m) or rng.randrange(4):rows.append((x,rng.randrange(4)))
            T.append((m,rows))
        if z%2:T.extend([(1,[(0,0)]),(1,[(1,0)])])
        C=sum(max((c for x,c in r),default=0) for m,r in T);B=list(range(C+1));L,r,k=labels(T,B);inc+=k;assert k<=len(B)*sum(len(rr) for m,rr in T)
        feasible=[]
        for x in range(1<<n):
            c=0
            for m,rr in T:
                hit=[d for y,d in rr if y==(x&m)]
                if not hit:break
                c+=min(hit)
            else:feasible.append(c)
        sat+=bool(feasible);unsat+=not feasible
        for i,b in enumerate(B):
            R=fresh(T,b);assert R==[{k for k,l in enumerate(row) if l<=i} for row in L];checks+=1
            if feasible and min(feasible)<=b:assert all(R)
        tests+=1
    print(json.dumps(dict(tests=tests,threshold_comparisons=checks,SAT=sat,UNSAT=unsat,label_increments=inc,discrepancies=0),sort_keys=True))
if __name__=='__main__':main()
