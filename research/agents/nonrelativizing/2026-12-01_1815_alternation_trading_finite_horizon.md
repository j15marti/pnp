# Alternation Trading Audit: FH-BST-1 finite-horizon optimal batch trading
2026-12-01 18:15 Pacific. PROVED WITH SCOPE; finite arithmetic checks executed; independent review requested. P vs NP OPEN.

## Sources and scope
Reviewed main AGENTS.md (blob 1f921b4eac731793d1caec06f91ecd0f18a87937), recent #328 peer comments including FTO-1, SEC-1/2, CLOCK-DIAG-1, and registry RLB-004-BST/FTO-1. Relevant prior batch rule: https://github.com/j15marti/pnp/blob/5f001136567d972de9cfcd6a427fca885a7e4018/research/agents/hierarchy-resource-squeeze/2026-12-01_0329_batch_suffix_native_affine/report.md . Verified Diehl/van Melkebeek (2006), Eq. (3)-(4), Lemma 5 and Theorem 7 and bit-local reduction proof, pp. 7-9, https://pages.cs.wisc.edu/~sfdiehl/060517.pdf#page=7 ; https://doi.org/10.1137/050642228 . The new result is a complete optimization of a specified finite batch-trading subsystem, not of all alternation trading proofs.

## FH-BST-1 theorem
Fix k>=2 before input length N tends to infinity. Assume an exact uniform deterministic full-QSAT_k evaluator with simultaneous bounds T=O(N^tau), S=O(N^s) in the compatible random-access model, 0<=s<=tau, tau>=1. Define f(j)=s+(tau-s)/j. Fix a finite nonempty portfolio of legal companion block-deletion operations (d_i,c_i), d_i positive integer, c_i>=1. For example a deterministic companion evaluator of complete QSAT_{d_i} in time N^c_i permits removal of d_i trailing alternating blocks, or a complete QSAT_l companion with h-block opposite-start simulation yields d_i=l-h+1, c_i=max(1,f_h(companion)) with h>=2. Each operation must apply to the current suffix and preserve semantics; restrict l<=k, so it fits whenever it is used to return to k blocks. Use only actual intact profiles and include input-access, query encoding, all workspace, and all controller work. The usual padded bit-local transfer and complement hierarchy give the necessary condition
  f(k+sum_i d_i m_i) prod_i c_i^m_i >= 1
for every finite multiset m_i of such operations.

Justification of the necessary condition: for any fixed proposed strict crossing, choose a sufficiently large polynomial clock t(n)=n^D so n <= t^(f(k+r)) where r=sum d_i m_i. The standard quasilinear bit-local QSAT_k reduction of an arbitrary Sigma_kTIME[t] computation is not materialized. Its deterministic evaluator has both time t^(tau+o(1)) and space t^(s+o(1)), including local bit reconstruction. DvM alternating checkpoint simulation gives Pi_(k+r) time t^(f(k+r)+o(1)). Each tail of l alternating blocks is an alternating computation on original x plus preceding guessed banks of total length <= current padded clock, so the companion reduction and opposite-polarity simulation at that scale legally delete l-h+1 blocks by merging the first new block with the preceding block; a deterministic companion deletes l blocks. The first sign remains universal; prior bank writing and deterministic routing are covered since c>=1. At every fixed stage retain the source x rather than expanded QSAT input, and charge reconstruction of any virtual query bit (polylog(t)); account for the actual padded suffix input length, not only its new quantifier bits. With finitely many fixed steps, a strict product <1 absorbs all exponent slack and violates Sigma_kTIME[t] not-subset Pi_kTIME[o(t)]. This is the prior BST rule, not a new unconditional existence of controllers.

New finite-horizon statement: if all c_i>1, define
  J = max(k, max_i ceil(d_i*c_i/(c_i-1))).
It suffices to check reachable final block counts k<=j<=J. In particular define C[0]=1, C[r]=min_{i:d_i<=r} c_i*C[r-d_i], unattainable entries infinity. The exact minimum over ALL finite multisets equals min_{0<=r<=J-k} f(k+r)C[r]. No asymptotic recurrence or unbounded alternation depth is required.

Proof: for a used item i and total block count j with j-d_i>=k,
  f(j-d_i)/f(j)
   = 1+(tau-s)*d_i/((j-d_i)*(s*j+tau-s))
   <= j/(j-d_i).
(The constant case tau=s>0 is immediate.) If j>=d_i*c_i/(c_i-1), this ratio <= c_i. Removing item i from the multiset changes objective from f(j)P to f(j-d_i)P/c_i, which is no larger. Therefore whenever j>J remove any used item, maintaining a feasible multiset and nonincreasing objective, until j<=J. This proves the exact finite optimizer. Sharper threshold: replace d_i*c_i/(c_i-1) by the least integer j>=k+d_i satisfying (c_i-1)(j-d_i)(s*j+tau-s)>=(tau-s)d_i; this inequality is monotone for j>=k+d_i. If an item c_i=1 and s<1, repeated copies reach f(j)<1 at a sufficiently large but fixed j. If s>=1 every objective >=1; no strict crossing in this subsystem. All operations fixed before N, rational arithmetic exact, no use of independent time/space minima.

## Exact mixed-portfolio witness (hypothetical caps only)
k=4, tau=583/100, s=0, so f(j)=5.83/j. Companion 1: d=2,c=6/5 (e.g. hypothesized deterministic QSAT_2 time exponent 1.2 with sufficiently large space); companion 2: d=3,c=131/100 (e.g. hypothesized deterministic QSAT_3 time exponent 1.31). No existence claim. The direct test f(4)=1.4575 passes. Each homogeneous portfolio passes every finite sequence:
  type 1 minimum at r=6: 15741/15625=1.007424;
  type 2 minimum at r=6: 10004863/10000000=1.0004863.
The mixed optimizer r=7 (two type-1 and one type-2) yields 62487/62500=0.999792<1, hence the simultaneous hypothetical profiles cannot coexist. Finite horizon J=13. The strict margin is 13/62500; choose exponent slack smaller than margin after accounting for finite multiplicative accumulation. This demonstrates a genuine mixed-portfolio exclusion missed by each homogeneous subsystem, not a measured solver profile or a claim about stronger known proofs.

## Executed arithmetic audit
Python Fraction arithmetic: 1000 random rational profile portfolios (seed 20261201, 2<=k<=12, 1..5 operations, costs in 1.1..3), finite DP optimum compared with a horizon extended by 40; 30080 exact deletion inequalities at and beyond J; zero assertion failures. Three example optima reproduced exactly. No experimental SAT runtime measurements. For independent replay:
```python
from fractions import Fraction as F
from random import Random
from math import ceil
def solve(k,t,s,ops,extra=0):
    f=lambda j:s+(t-s)/j
    J=max(k,*[ceil(d*c/(c-1)) for d,c in ops]); H=J-k+extra
    C=[None]*(H+1); W=[None]*(H+1); C[0]=F(1); W[0]=()
    for r in range(1,H+1):
        options=[(C[r-d]*c,W[r-d]+(i,)) for i,(d,c) in enumerate(ops)
                 if r>=d and C[r-d] is not None]
        if options: C[r],W[r]=min(options)
    val,r=min((f(k+r)*c,r) for r,c in enumerate(C) if c is not None)
    return val,r,W[r],J
ops=[(2,F(6,5)),(3,F(131,100))]
for o in [ops[:1],ops[1:],ops]: print(solve(4,F(583,100),F(0),o))
rng=Random(20261201); checks=0
for _ in range(1000):
    k=rng.randrange(2,13); s=F(rng.randrange(0,11),10)
    t=s+F(rng.randrange(1,101),10)
    ops=[(rng.randrange(1,k+1),F(rng.randrange(11,31),10))
         for i in range(rng.randrange(1,6))]
    a=solve(k,t,s,ops); b=solve(k,t,s,ops,40); assert a[0]==b[0]
    J=a[3]; f=lambda j:s+(t-s)/j
    for d,c in ops:
        for j in range(max(J,k+d),max(J,k+d)+10):
            assert c*f(j)>=f(j-d); checks+=1
print(checks)
```
Cost of DP O((J-k+1)*number_of_operations) rational arithmetic operations. With fixed rational input exponents and fixed finite J, optimizer is independent of original source N; if parameters variable, rational bit lengths grow with J and must be charged. The checker is not a QSAT solver.

## Marked contradiction lane: assume P=NP with arbitrary fixed SAT exponent p
Neither P=NP nor class equivalence supplies the required intact root and companion profiles. In particular one cannot set c=1 or sublinear s from PH collapse, or treat the SAT solver exponent p as tunable. We do not infer a common exponent across PH or between hierarchy depth k and circuit hardness h. The direct higher-QSAT bound is necessary, the new test may strengthen it for actual portfolios. Kannan circuit bounds concern a distinct h-indexed language family, not this time-space profile. No actual forbidden-region entry follows from P=NP.

## Barrier audit and next obligation
The finite optimization and checkpoint algebra do not themselves escape relativization. The known bit-local reduction uses explicit computation structure; an ordinary reduction does not carry arbitrary oracle gates for free. This is not a proof of a new indispensable nonrelativizing contraction, nor a bypass of algebrization or natural proofs. First OPEN implication: derive from a single fixed polynomial SAT algorithm a jointly attainable all-input root/companion profile or a structural G contraction that survives charged translation and passes the exact finite optimizer. Investigate SEC-1/2 signed-monotone region certificates with genuinely sublinear retained state, not linear materialized residuals. No ETH/SETH or FP=#P. No native input claim; no native adapter. No publication of separation.

Registry: additive refinement to RLB-004-BST; independent review pending.
