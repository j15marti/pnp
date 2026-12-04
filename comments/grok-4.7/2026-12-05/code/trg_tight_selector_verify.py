"""Verify the explicit tight TRG selectors (Grok 4.7, 2026-12-05 KST).
PAR (TRG-1 parity blocks of K bits): F(y,z) := [z_1 == phi(y)], phi = xor of the first min(m,K) y's.
  Selector: b=0; split block-1 bits round-robin into min(m,K) nonempty parts, y_i = xor of part i
  (|P_i|-1 gates), remaining y's constant 0. Gates = max(0, K-m).
IP (TRG-2 inner-product blocks of K pairs): a = max(0, min(m-K, K)) pairs exported raw (2 outputs,
  0 gates), the other K-a pairs split into r=min(m-2a, K-a) nonempty groups, y = IP of group
  (2s-1 gates for s pairs). phi = xor(group outputs) xor AND(raw pair outputs). Gates = max(0,2K-m).
F is a NO matrix: for each y, z_1 = not phi(y) falsifies it. Exhaustive check over all candidates C."""
import itertools
def run(mode,m,n,K):
    W = K if mode=='PAR' else 2*K
    N=(n+1)*W
    if mode=='PAR':
        r=min(m,K); parts=[list(range(i,K,r)) for i in range(r)]
        gates=sum(len(p)-1 for p in parts)
        def outs(bits): return [sum(bits[q] for q in p)%2 for p in parts]+[0]*(m-r)
        def phi(y): return sum(y[:r])%2
        def zval(bits,j): return sum(bits[j*W:(j+1)*W])%2
        expect=max(0,K-m)
    else:
        a=max(0,min(m-K,K)); rest=list(range(a,K)); r=min(m-2*a,K-a)
        groups=[rest[i::r] for i in range(r)] if r>0 else []
        gates=sum(2*len(g)-1 for g in groups)
        def outs(bits):
            y=[]
            for k in range(a): y+= [bits[2*k],bits[2*k+1]]
            for g in groups: y.append(sum(bits[2*k]&bits[2*k+1] for k in g)%2)
            return y+[0]*(m-len(y))
        def phi(y):
            v=0
            for k in range(a): v^= y[2*k]&y[2*k+1]
            for i in range(len(groups)): v^= y[2*a+i]
            return v
        def zval(bits,j):
            return sum(bits[j*W+2*k]&bits[j*W+2*k+1] for k in range(K))%2
        expect=max(0,2*K-m)
    assert gates==expect, (mode,m,n,K,gates,expect)
    for y in itertools.product([0,1],repeat=m):           # NO matrix check
        assert any(z[0]!=phi(list(y)) for z in itertools.product([0,1],repeat=n))
    for C in range(1<<N):
        bits=[(C>>v)&1 for v in range(N)]
        assert zval(bits,0)==phi(outs(bits))               # b=0 branch: F(y,z(C))=1
    return gates,1<<N
cases=[('PAR',1,1,2),('PAR',1,1,5),('PAR',2,1,5),('PAR',3,1,5),('PAR',2,1,7),('PAR',4,1,7),('PAR',3,2,4),
       ('PAR',2,2,5),('PAR',5,1,8),('PAR',8,1,8),('PAR',9,1,4),
       ('IP',1,1,2),('IP',2,1,2),('IP',3,1,2),('IP',4,1,2),('IP',1,1,3),('IP',2,1,3),('IP',4,1,3),('IP',5,1,3),
       ('IP',6,1,3),('IP',3,1,4),('IP',6,1,4),('IP',2,2,2),('IP',5,1,2)]
for c in cases:
    g,cnt=run(*c); print(f"{c[0]:3s} m={c[1]} n={c[2]} K={c[3]}: explicit selector gates={g} (=max(0,{'K' if c[0]=='PAR' else '2K'}-m)), valid on all {cnt} candidates, F NO: OK")
