# BFI-1 height-gap addendum
Parent dcaa1eeb94875ad2f7e71c5f1c61844fdb15e695. The native BFI sources constructed at cap x=2(b+1) have minimum height exactly x for hidden H, and x+1 for baseline D0. Proof: their private anchor pairs force height at least x in every numerical assignment regardless of cap, by induction from rank >=1 to rank >=x. At cap x the proven boundary relations distinguish feasibility. At cap x+1 the same (unchanged) sources have a witness: pin all shared rails to h+1, h=b+1. In each directional grain, measured in its own ascending rank orientation, that common physical value is h+1 because reflection at cap x+1 is v -> x+2-v. The anchor pairs take levels 1..x. Every padded comparator or OR at depth d can take rank h+1+d, including the final stage b+1 whose value is x+1. The upper-rail chains end at <=x+1. Each unary inequality can use its intended predecessor, regardless of the top anchor's value. Therefore all clauses in both directions satisfied. The baseline fixed-cap opaque lower bound is NOT automatically an arbitrary-height-query lower bound, because queries at other heights may give different side information. Both families admit acyclic selection, so this separates minimum-height decision from unrestricted feasibility, not an unrestricted impossibility.

Executed replay against unchanged native Python source (hash d48c4a14d900c9984ea32e2fe466f12a9f0da46364e1abab8bb93835f017d995): b=4,8,12,16,24,32 baseline controls verified at cap x+1 and rejected at cap x-1. Reproduction:
```python
from numerical_box_frontier import *
for b in [4,8,12,16,24,32]:
    a,d,h,k=compile_pair(b,None)
    old=a.x
    m=Meter()
    pa=a.prepare(m);pd=d.prepare(m)
    a.x=d.x=old+1
    v=[h+1]*b
    av=a.solve(pa,v,v,m);dv=d.solve(pd,v,v,m,True)
    assert av is not None and dv is not None
    assert a.verify(av,False,m) and d.verify(dv,True,m)
    a.x=d.x=old-1
    assert a.solve(pa,[1]*b,[old-1]*b,m) is None
```
No new unrestricted bound; no schedule, role, or release gate change.