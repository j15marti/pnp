import random,itertools,json
from check import add

def canon(clauses):
    return {frozenset(c) for c in clauses if not any(-x in c for x in c)}

def q2(clauses,prefix):
    F=canon(clauses)
    for un,i in reversed(prefix):
        a=[c-{i} for c in F if i in c]; b=[c-{-i} for c in F if -i in c]
        F={c for c in F if i not in c and -i not in c}
        F|=canon(a+b if un else [p|q for p in a for q in b])
        if frozenset() in F:return False
    return not F

def qa(rows,prefix):
    W={}
    for un,i in reversed(prefix):
        col=sum(((mask>>(i-1))&1)<<j for j,(mask,rhs) in enumerate(rows))
        if un:
            if add(W.copy(),col):return False
        else:add(W,col)
    rhs=sum(v<<j for j,(mask,v) in enumerate(rows))
    return not add(W.copy(),rhs)

def discover(rows,clauses,first,cap,n):
    A={i for i in range(1,n+1) if any(m>>(i-1)&1 for m,v in rows)}
    C={abs(x) for c in clauses for x in c}; forced=A&C
    if not forced<=first or len(forced)>cap:return None
    def visit(B):
        for c in clauses:
            left=sorted({abs(x) for x in c}-B)
            if len(left)>2:
                if len(B)==cap:return None
                for i in left[:3]:
                    if i in first:
                        r=visit(B|{i})
                        if r is not None:return r
                return None
        return B
    return visit(forced)

def mixed(rows,clauses,prefix,B):
    un=prefix[0][0]; order=sorted(B); rest=[(q,i) for q,i in prefix if i not in B]
    mask=sum(1<<(i-1) for i in B)
    def cases():
        for v in itertools.product((0,1),repeat=len(order)):
            vals=dict(zip(order,v)); bits=sum(x<<(i-1) for i,x in vals.items())
            R=[(m&~mask,b^((m&bits).bit_count()%2)) for m,b in rows]
            C=[]
            for c in clauses:
                if any(abs(x) in B and vals[abs(x)]==(x>0) for x in c):continue
                C.append([x for x in c if abs(x) not in B])
            yield qa(R,rest) and q2(C,rest)
    return all(cases()) if un else any(cases())

def brute(rows,clauses,prefix):
    def rec(j,mask):
        if j==len(prefix):return all((a&mask).bit_count()%2==b for a,b in rows) and all(any(bool(mask>>(abs(x)-1)&1)==(x>0) for x in c) for c in clauses)
        un,i=prefix[j]; a=rec(j+1,mask);b=rec(j+1,mask|(1<<(i-1)));return a and b if un else a or b
    return rec(0,0)

def main():
    rng=random.Random(20261130); admitted=0;true=0;rejected=0;discoveries=0
    for j in range(1800):
        n=rng.randrange(3,11);z=rng.randrange(1,n);start=bool(rng.randrange(2));first=set(range(1,z+1));prefix=[(start,i) for i in sorted(first)]+[(start^bool(1+(i-z-1)//2&1),i) for i in range(z+1,n+1)]
        if j%2==0:
            B=set(rng.sample(sorted(first),rng.randrange(min(3,len(first))+1)));rest=[i for i in range(1,n+1) if i not in B];rng.shuffle(rest);mid=len(rest)//2; A=sorted(B|set(rest[:mid])); C=sorted(B|set(rest[mid:]));
        else:A=C=list(range(1,n+1));B=set()
        rows=[(sum(1<<(i-1) for i in A if rng.randrange(2)),rng.randrange(2)) for _ in range(rng.randrange(5))]
        clauses=[]
        for _ in range(rng.randrange(6)):
            c=rng.sample(C,rng.randrange(min(3,len(C))+1));
            if j%2==0 and len(set(c)-B)>2:c=c[:2]
            clauses.append([x if rng.randrange(2) else -x for x in c])
        cap=rng.randrange(min(4,z)+1);found=discover(rows,clauses,first,cap,n)
        Avars={i for i in range(1,n+1) if any(m>>(i-1)&1 for m,v in rows)};Cvars={abs(x) for c in clauses for x in c}
        possible=any((Avars&Cvars)<=set(t) and all(len({abs(x) for x in c}-set(t))<=2 for c in clauses) for h in range(cap+1) for t in itertools.combinations(sorted(first),h));assert (found is not None)==possible;discoveries+=1
        if found is None:rejected+=1;continue
        a=brute(rows,clauses,prefix); b=mixed(rows,clauses,prefix,found); assert a==b;admitted+=1;true+=a
    print(json.dumps(dict(detection_checks=discoveries,admitted=admitted,rejected=rejected,true=true,false=admitted-true,discrepancies=0),indent=2))
if __name__=='__main__':main()
