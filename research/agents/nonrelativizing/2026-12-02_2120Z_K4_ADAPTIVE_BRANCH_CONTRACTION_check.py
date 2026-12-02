"""Finite checks for hereditary branchwidth and signed Fourier tree contraction."""
import random
from itertools import product

def span(rows):
    s={0}
    for v in rows: s |= {x^v for x in s}
    return s

def leaves(tree):
    return {tree} if isinstance(tree,int) else leaves(tree[0])|leaves(tree[1])

def restrict(tree, keep):
    if isinstance(tree,int): return tree if tree in keep else None
    a,b=(restrict(c,keep) for c in tree)
    if a is None: return b
    if b is None: return a
    return a,b

def width(tree, rows):
    if tree is None: return 0
    universe=leaves(tree)
    def rec(node):
        s=leaves(node)
        w=(len(span(rows[i] for i in s)&span(rows[i] for i in universe-s))).bit_length()-1
        return w if isinstance(node,int) else max(w,rec(node[0]),rec(node[1]))
    return rec(tree)

def fourier(tree,rows,labels,target):
    if tree is None: return int(target==0),1
    universe=leaves(tree)
    cap=width(tree,rows); max_live=0
    def rec(node):
        nonlocal max_live
        ids=leaves(node)
        live={target^x for x in span(rows[i] for i in universe-ids)}&span(rows[i] for i in ids)
        d={z:0 for z in live}
        if isinstance(node,int):
            for z,val in [(0,3),(rows[node],(-1)**labels[node])]:
                if z in d:d[z]+=val
        else:
            a,b=map(rec,node)
            for x,wx in a.items():
                for y,wy in b.items():
                    if x^y in d:d[x^y]+=wx*wy
        max_live=max(max_live,len(d)); assert len(d)<=2**cap
        return d
    return rec(tree).get(target,0),max_live

def brute(rows,labels,ids,target):
    ans=0; ids=sorted(ids)
    for bits in product((0,1), repeat=len(ids)):
        z=0; w=1
        for i,b in zip(ids,bits):
            if b:z^=rows[i];w*=(-1)**labels[i]
            else:w*=3
        if z==target:ans+=w
    return ans

def randtree(ids,rng):
    ids=list(ids);rng.shuffle(ids)
    while len(ids)>1:
        a=ids.pop();b=ids.pop();ids.append((a,b));rng.shuffle(ids)
    return ids[0]

def main():
    rng=random.Random(20261202);checks=0;hereditary=0;votes=0
    for trial in range(600):
        n=rng.randrange(1,10);r=rng.randrange(1,7)
        rows=[rng.randrange(1<<r) for _ in range(n)]; labels=[rng.randrange(2) for _ in rows]
        tree=randtree(range(n),rng);w=width(tree,rows)
        for _ in range(8):
            keep={i for i in range(n) if rng.randrange(2)}; sub=restrict(tree,keep)
            assert width(sub,rows)<=w;hereditary+=1
            target=rng.randrange(1<<r)
            f,live=fourier(sub,rows,labels,target)
            assert f==brute(rows,labels,keep,target);checks+=1
            vote=sum((-1)**((beta&target).bit_count()%2)*2**sum((beta&rows[i]).bit_count()%2==labels[i] for i in keep) for beta in range(1<<r))
            assert (vote<<len(keep))==(f<<r);votes+=1
    cuts=0
    for m in range(3,7):
        edges=[(1<<i)^(1<<j) for i in range(m) for j in range(i+1,m)]
        n=len(edges)
        for mask in range(1<<n):
            size=mask.bit_count()
            if not n<=3*size<=2*n:continue
            ra=len(span(v for i,v in enumerate(edges) if mask>>i&1)).bit_length()-1
            rb=len(span(v for i,v in enumerate(edges) if not(mask>>i&1))).bit_length()-1
            assert max(ra,rb)==m-1
            w=ra+rb-(m-1)
            assert 3*w*(w+1)>=m*(m-1)
            cuts+=1
    print(f'Fourier comparisons={checks}; hereditary checks={hereditary}; direct weighted votes={votes}; balanced complete-graph cuts={cuts}; discrepancies=0')
if __name__=='__main__':main()
