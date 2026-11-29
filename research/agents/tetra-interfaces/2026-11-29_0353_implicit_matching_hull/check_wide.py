"""Reproduce native double-ring cut parity certificates. Python stdlib.
No preassigned labels used by solve. Native encoding is ASCII compact JSON + LF."""
import hashlib,json
from collections import defaultdict

def make(k,flip):
    d=[0]*(2*k); edges=[]
    def add(u,v,z=0):
        edges.append([4*u+d[u],4*v+d[v],z]); d[u]+=1; d[v]+=1
    for off in (0,k):
        for i in range(k): add(off+i,off+(i+1)%k)
    for i in range(k):
        add(i,k+i,int(flip and i==0)); add(i,k+(i+1)%k)
    assert set(d)=={4}
    return dict(format='STRICT-EB4-v1',types=['B']*(2*k),edges=edges)

def rank(rows):
    p={}
    for x in rows:
        while x:
            j=x.bit_length()-1
            if j not in p: p[j]=x; break
            x^=p[j]
    return len(p)

def solve(net):
    assert net['format']=='STRICT-EB4-v1'
    m=len(net['types']); k=m//2; assert m==2*k and all(t=='B' for t in net['types'])
    E=net['edges']; used=set(); pairs=set()
    for a,b,s in E:
        pair=tuple(sorted((a//4,b//4)))
        assert 0<=a<4*m and 0<=b<4*m and a!=b and pair[0]!=pair[1] and pair not in pairs
        assert a not in used and b not in used and s in (0,1)
        used.update((a,b)); pairs.add(pair)
    assert len(used)==4*m
    parity=[]; witness={}
    for side in (0,1):
        V=set(range(side*k,(side+1)*k)); inner=[]; ext=defaultdict(list); offset=0
        for a,b,s in E:
            if a//4 in V and b//4 in V:
                if s: return 'UNKNOWN',None
                inner.append((a,b))
            elif (a//4 in V)!=(b//4 in V):
                p=a if a//4 in V else b; ext[p//4].append(p)
                if side: offset^=s
        if any(len(ext[v])!=2 for v in V): return 'UNKNOWN',None
        B=sorted(p for v in V for p in ext[v]); idx={p:i+1 for i,p in enumerate(B)}
        w={p:1 for p in B}; w.update({p:0 for a,b in inner for p in (a,b)})
        assert set(w)=={4*v+j for v in V for j in range(4)}
        def check(q):
            assert all(sum(q[4*v+j] for j in range(4))==2 for v in V)
            assert all(q[a]==q[b] for a,b in inner)
            return 1|sum(q[p]<<idx[p] for p in B)
        rows=[check(w)]
        for a,b in inner:
            for u in ext[a//4]:
                for v in ext[b//4]:
                    q=w.copy(); q[a]=q[b]=1; q[u]=q[v]=0; rows.append(check(q))
        assert all((r>>1).bit_count()%2==0 for r in rows)
        assert rank(rows)==len(B)
        parity.append(offset); witness.update(w)
    if parity[0]!=parity[1]:
        # Under every hard edge constraint, sum of all physical port bits
        # has parity XOR(signs). All balanced owners would give parity zero.
        assert sum(s for a,b,s in E)%2==1
        status='UNSAT'
    else:
        status='SAT' if all(witness[a]^witness[b]==s for a,b,s in E) else 'UNKNOWN'
    for a,b,s in E:
        if a//4<k<=b//4: witness[b]=witness[a]^s
        elif b//4<k<=a//4: witness[a]=witness[b]^s
    assert all(witness[a]^witness[b]==s for a,b,s in E)
    upper=sum(sum(witness[4*v+j] for j in range(4))!=2 for v in range(m))
    lower=sum(s for a,b,s in E)%2
    return status,(lower,upper)

if __name__=='__main__':
    for k in (4,8,16,32,64,128):
        for flip in (False,True):
            net=make(k,flip)
            raw=(json.dumps(net,separators=(',',':'))+'\n').encode('ascii')
            status,energy=solve(net)
            assert status==('UNSAT' if flip else 'SAT') and energy==(int(flip),int(flip))
            print(k,hashlib.sha256(raw).hexdigest(),8*len(raw),status,energy)
