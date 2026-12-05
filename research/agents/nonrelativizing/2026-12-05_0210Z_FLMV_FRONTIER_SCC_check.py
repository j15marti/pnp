import itertools, random

# Vertex 2*i is positive, 2*i+1 negative. Clause literals are vertices.
def check(v, clauses):
    n=2*v
    calls=0
    def ask(pred):
        nonlocal calls
        calls+=1
        return any(pred(c) for c in clauses)
    if ask(lambda c:len(c)==0): return False,calls
    def edges(c):
        if not c: return ()
        l,r=c[0],c[-1]
        return ((l^1,r),(r^1,l))
    def dfs(order,rev):
        seen=set(); finish=[]; labels={}
        def next_neighbor(u):
            def exists(lo,hi):
                return ask(lambda c:any(a==u and b not in seen and lo<=b<hi for a,b in ((y,x) if rev else (x,y) for x,y in edges(c))))
            if not exists(0,n): return None
            lo,hi=0,n
            while hi-lo>1:
                mid=(lo+hi)//2
                if exists(lo,mid): hi=mid
                else: lo=mid
            return lo
        for root in order:
            if root in seen:continue
            stack=[root]; seen.add(root); labels[root]=root
            while stack:
                a=stack[-1]; b=next_neighbor(a)
                if b is None:finish.append(stack.pop())
                else:
                    assert b not in seen
                    seen.add(b);labels[b]=root;stack.append(b)
        return finish,labels
    finish,_=dfs(range(n),False)
    _,labels=dfs(reversed(finish),True)
    result=all(labels[2*i]!=labels[2*i+1] for i in range(v))
    # At most n successful discoveries and n final failures per pass.
    assert calls<=1+2*n*(2+max(0,(n-1).bit_length()))
    return result,calls

def brute(v,clauses):
    return any(all(any(bool((mask>>(x//2))&1) != bool(x%2) for x in c) for c in clauses) for mask in range(1<<v))

def main():
    tests=calls=0
    for v in range(3):
        # include empty, unit, repeated and tautological binary clauses
        universe=[()]+[(a,) for a in range(2*v)]+list(itertools.combinations_with_replacement(range(2*v),2))
        for mask in range(1<<len(universe)):
            clauses=[c for i,c in enumerate(universe) if mask>>i&1]
            x,k=check(v,clauses); assert x==brute(v,clauses);tests+=1;calls+=k
    rng=random.Random(20261204)
    for _ in range(1000):
        v=rng.randrange(1,9);clauses=[tuple(rng.randrange(2*v) for _ in range(rng.choice([1,2,2,2]))) for _ in range(rng.randrange(40))]
        x,k=check(v,clauses);assert x==brute(v,clauses);tests+=1;calls+=k
    print(f'{tests=} {calls=} discrepancies=0')
if __name__=='__main__':main()
