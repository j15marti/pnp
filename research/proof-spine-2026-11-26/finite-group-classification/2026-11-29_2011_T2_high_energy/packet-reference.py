"""T2-B: deterministic signed-pair upper-tail certificates.
Input: ordered clauses of proper strict balanced 3-SAT, signed integer literals.
Return: disjoint original clause ID pairs. No SAT witness/source map.
Standalone reference to the independently tested local producer.
"""
from collections import defaultdict
from itertools import combinations, product

def pair_pack(F):
    bins=defaultdict(lambda:[[],[]])
    used=set()
    out=[]
    for i,C in enumerate(F):
        for a,b in combinations(C,2):
            u,v=sorted((abs(a),abs(b)))
            p=int((a<0)!=(b<0))
            bins[u,v][p].append(i)
    for (u,v),(a,b) in sorted(bins.items()):
        ia,ib=iter(a),iter(b)
        while True:
            i=next((i for i in ia if i not in used),None)
            j=next((j for j in ib if j not in used),None)
            if i is None or j is None:break
            used.update((i,j))
            out.append((i,j,u,v))
    return out

def verify(F,n,cert):
    # Independently verify strict balance, and every local assignment.
    occ=defaultdict(int)
    for C in F:
        assert len(C)==3 and len(set(map(abs,C)))==3
        for l in C:
            assert 1<=abs(l)<=n
            occ[l]+=1
    assert 3*len(F)==4*n
    assert all(occ[v]==occ[-v]==2 for v in range(1,n+1))
    used=set()
    for i,j,u,v in cert:
        assert 0<=i<len(F) and 0<=j<len(F) and i!=j
        assert i not in used and j not in used
        used.update((i,j))
        C=[F[i],F[j]]
        vs=sorted(set(abs(l) for c in C for l in c))
        assert len(vs)<=4
        for b in product((0,1),repeat=len(vs)):
            x=dict(zip(vs,b))
            a=[sum(x[abs(l)]^int(l<0) for l in c) for c in C]
            assert any(0<t<3 for t in a)
    return (2*n-len(cert))//3

if __name__=="__main__":
    import sys,json,hashlib
    raw=open(sys.argv[1],"rb").read()
    lines=raw.decode().splitlines()
    n,m=map(int,lines[0].split()[2:])
    F=[tuple(map(int,l.split()[:-1])) for l in lines[1:]]
    assert len(F)==m
    cert=pair_pack(F)
    print(json.dumps(dict(N=8*len(raw),sha256=hashlib.sha256(raw).hexdigest(),
                          q=len(cert),E_upper=verify(F,n,cert),certificate=cert)))
