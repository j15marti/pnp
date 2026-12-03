"""Exact GF(2) test of independent-representative core and affine-union pruning."""
from collections import deque
from itertools import combinations
from random import Random


def xor_basis(rows):
    piv = {}
    for j, row in enumerate(rows):
        a, c = row, 1 << j
        while a:
            b = a.bit_length()-1
            if b not in piv:
                piv[b] = (a,c)
                break
            v,t = piv[b]; a ^= v; c ^= t
    return piv


def coordinates(a,piv):
    c=0
    while a:
        b=a.bit_length()-1
        if b not in piv: return None
        v,t=piv[b]; a^=v; c^=t
    return c


def rank(rows): return len(xor_basis(rows))


def core(groups):
    """Return minimum maximum-deficiency group set and independent representatives."""
    reps={}
    while True:
        matched=list(reps); piv=xor_basis([reps[i] for i in matched])
        roots=[i for i in range(len(groups)) if i not in reps]
        parent={i:None for i in roots}; q=deque(roots); sink=None
        while q and sink is None:
            i=q.popleft()
            for row in groups[i]:
                c=coordinates(row,piv)
                if c is None:
                    sink=(i,row); break
                for j,g in enumerate(matched):
                    if c>>j&1 and g not in parent:
                        parent[g]=(i,row); q.append(g)
        if sink is None:
            return set(parent),reps
        i,row=sink; new={i:row}
        while parent[i] is not None:
            i,row=parent[i]; new[i]=row
        old=len(reps); reps.update(new)
        assert len(reps)==old+1==rank(list(reps.values()))


def masks(k):
    for mask in range(1<<k): yield {j for j in range(k) if mask>>j&1}


def member(rows, rhs, z):
    return all((a&z).bit_count()%2==b for a,b in zip(rows,rhs))


def check_core(groups, w, m, rng):
    I,reps=core(groups); k=len(groups)
    d=lambda J: len(J)-rank([a for i in J for a in groups[i]])
    ds=[(d(J),J) for J in masks(k)]; D=max(v for v,J in ds)
    expected=set.intersection(*(J for v,J in ds if v==D))
    assert I==expected and d(I)==D==k-len(reps)
    assert rank([a for i in I for a in groups[i]]+ [reps[i] for i in range(k) if i not in I]) == rank([a for i in I for a in groups[i]])+k-len(I)
    # Each row has an affine right hand side, including possibly inconsistent fibers.
    offsets=[[(rng.randrange(1<<m),rng.randrange(2)) for a in rows] for rows in groups]
    comparisons=0
    for x in range(1<<m):
        rhs=[[((v&x).bit_count()%2)^b for v,b in ls] for ls in offsets]
        all_covered=all(any(member(groups[i],rhs[i],z) for i in range(k)) for z in range(1<<w))
        core_covered=all(any(member(groups[i],rhs[i],z) for i in I) for z in range(1<<w))
        assert all_covered==core_covered
        # one representative per distinct core syndrome suffices
        rows=[a for i in sorted(I) for a in groups[i]]
        seen=set(); reduced=True
        for z in range(1<<w):
            syndrome=tuple((a&z).bit_count()%2 for a in rows)
            if syndrome in seen: continue
            seen.add(syndrome)
            reduced &= any(member(groups[i],rhs[i],z) for i in I)
        assert len(seen)==1<<rank(rows) and reduced==all_covered
        comparisons+=1
    return comparisons


def main():
    rng=Random(328); tests=0; comparisons=0
    for _ in range(1800):
        w=rng.randrange(0,7); k=rng.randrange(0,9); m=rng.randrange(0,4)
        groups=[[rng.randrange(1<<w) for _ in range(rng.randrange(0,5))] for i in range(k)]
        comparisons+=check_core(groups,w,m,rng); tests+=1
    # Tight core rank: prefix partition of the cube into d+1 affine flats.
    for d in range(1,13):
        groups=[[1<<j for j in range(i+1)] for i in range(d)]+[[1<<j for j in range(d)]]
        I,reps=core(groups)
        assert I==set(range(d+1)) and rank([a for g in groups for a in g])==d
        for z in range(1<<d):
            assert sum(member(groups[i],[0]*i+[1],z) for i in range(d))+member(groups[-1],[0]*d,z)==1
    # Large neutral tail: no tail row unique to one group, but the core is only two flats.
    for s in (1,5,25,100):
        groups=[[1],[1]]+[[1<<(2*i+1),1<<(2*i+2)] for i in range(s) for _ in range(2)]
        I,reps=core(groups); assert I=={0,1} and len(reps)==len(groups)-1
    # Positive rank deficiency is not sufficient for covering: three points in F2^2.
    I,reps=core([[1,2]]*3); assert I=={0,1,2} and len(reps)==2
    assert not all(any(member([1,2],[(v>>0)&1,(v>>1)&1],z) for v in range(3)) for z in range(4))
    for b in (1,2,5,16,40):
        groups=[[1<<(3*i+j) for j in range(3)] for i in range(b) for _ in range(4)]
        I,reps=core(groups); assert I==set(range(4*b)) and len(reps)==3*b
        # +++,+--,-+-,--+ each satisfied by all ones; falsifying patterns are bitwise negations.
        assert all(any((1^neg)==1 for neg in signs) for signs in [(0,0,0),(0,1,1),(1,0,1),(1,1,0)])
    print(f'{tests} random group systems; {comparisons} all-input fiber/quotient comparisons; 12 sharp prefix partitions; 4 neutral-tail controls; 1 noncover control; 5 balanced SAT core controls; 0 assertion failures')

if __name__=='__main__': main()
