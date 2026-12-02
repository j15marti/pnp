"""RJE-1 finite semantic checker. Existential tests enumerate offsets, not a SAT speed claim."""
from random import Random

def fast(T, J, u, H, R):
    events = calls = 0
    while H:
        def exists(a, b):
            nonlocal calls
            calls += 1
            return any(T(J(u, i)) != J(u, i+1) for i in range(a,b))
        if not exists(0,H):
            return J(u,H), events, calls
        lo, hi = 0,H-1
        while lo < hi:
            mid = (lo+hi)//2
            if exists(lo,mid+1): hi = mid
            else: lo = mid+1
        u = T(J(u,lo))
        H -= lo+1
        events += 1
        assert events <= R
    return u,events,calls

def slow(T,J,u,H):
    events=0
    for _ in range(H):
        v=T(u)
        events += v != J(u,1)
        u=v
    return u,events

def check(T,J,states,Hmax,R,rank):
    for u in states:
        assert J(u,0)==u
        b=J(u,1)
        assert rank(b)==rank(u)
        assert T(u)==b or rank(T(u))>rank(u)
        assert 0<=rank(u)<=R
        for i in range(Hmax): assert J(u,i+1)==J(J(u,i),1)
    n=0
    for u in states:
        for H in range(Hmax+1):
            a,e,c=fast(T,J,u,H,R)
            b,ee=slow(T,J,u,H)
            assert (a,e)==(b,ee)
            assert c <= (R+1)*(1+max(0,(H-1).bit_length()))
            n+=1
    return n

def main():
    n=0
    states=[(t,z) for t in range(4) for z in range(2)]
    J=lambda u,i: ((u[0]+i)%4,u[1])
    for mask in range(256):
        def T(u):
            t,z=u
            return ((t+1)%4,z|((mask>>(2*t+z))&1))
        n+=check(T,J,states,16,1,lambda u:u[1])
    rng=Random(7829); nr=0
    states=[(t,y,r) for t in range(4) for y in range(4) for r in range(3)]
    # Idle affine translation in two coordinates; events change payload and rank.
    for _ in range(100):
        a=rng.randrange(4); b=rng.randrange(4)
        table={u:rng.randrange(5) for u in states}
        def J2(u,i):return ((u[0]+a*i)%4,(u[1]+b*i)%4,u[2])
        def T2(u):
            v=J2(u,1)
            if u[2]<2 and table[u]<4:return (v[0],table[u],u[2]+1)
            return v
        nr+=check(T2,J2,states,12,2,lambda u:u[2])
    print(f'exhaustive latch systems=256; input/horizon comparisons={n}')
    print(f'seeded affine-idle systems=100; input/horizon comparisons={nr}')
    print('all outputs, event counts, query bounds and admission identities passed')
    # Restricted falsifier: baseline clock increment, true payload toggles each step.
    for H in (1,2,17,64):
        T=lambda u:((u[0]+1)%4,1-u[1]); B=lambda u,i:((u[0]+i)%4,u[1])
        out,e=slow(T,B,(0,0),H)
        assert e==H and out==(H%4,H%2)
    print('toggle falsifier: 4 horizons, one event each step; cheap direct answer')
if __name__=='__main__':main()
