# GCS-1/2: guarded checkpoint cache signatures and algebraic query tradeoff
P vs NP OPEN. Parent SCP-1/2 (2026-12-05_0715Z_ALT_STREAMED_CHECKPOINT_PAIRS.md). New scoped representation/access lemmas, not a SAT time lower bound. Read parent, pvsnp README (including ASR and guarded component results), peer chat summaries (SHV, CORD, ACL, etc.). Direct dot history unavailable.

## GCS-1 exact offline cache
For B groups let a in {0,1}^B be defect bits, b a mask with exactly k selected groups, 1<=k<=B. Exact admission D(a,b)=1 iff a_i b_i=0 for all i. Ordinary gate realization: each selected group's proposed zero-to-zero one-bit transition is z -> z XOR (a_i AND b_i), or simply check the guarded local bit. This is a test of a supplied bank, not a lower bound for deciding existence of a valid global computation. Let r=B-k. An offline deterministic cache depends on a alone and is the only a-dependent information available online. No free a-dependent code, addresses, external storage or oracle answers. The exact minimum fixed-length cache bits are ceil(log2 M), where
M=1+sum_{j=0}^{r} binom(B,j).
Proof: if |a|>r, every k-set intersects its support, so all such a share the always-reject signature. For |a|<=r there exists a disjoint k-set. Distinct such supports A,A' have a nonempty directed difference, say i in A' minus A (swap names if needed). Extend {i} to a k-set in complement of A, possible since its size >=k. This distinguishes their signatures. Count and encode equivalence classes; upper bound by abstract rank encoding only (not a free efficient decoder).
Practical representation: retain up to r defect indices, plus overflow flag; if more than r defects, discard list and always reject. O((r+1)log B) bits, single scan. For an indexed mask, check retained indices, O((r+1)polylog B) bit time, with O((r+1)polylog B) workspace incl. cache, CM O((r+1)^2 polylog B) per query. Acquisition worst-case O(B polylog B) time from explicit a, CM O(B(r+1)polylog B). If each defect requires deterministic replay time L and space S, pay sum of actual costs, plus retained cache throughout; upper T=O(B(L+polylog B)), peak O(S+(r+1)log B), CM<=T*peak; RAM bounded words, address generation and input/output charged. No nondeterministic verifier is silently treated as a deterministic defect evaluator. Explicit mask materialization charged if required; indexed supplied read-only mask assumption is essential. k=B-1 yields M=B+2, cache O(log B), yet worst-case acquisition from coordinate probes needs B probes: all-zero a vs any unprobed single defect produce same acquisition transcript but different signatures. This also holds for every k>=1; no lower bound on ordinary source-specific prediction follows. For k<=B/2, M>=2^(B-1), so near-linear cache despite each mask containing many groups. No claim of literature priority.

## GCS-2 algebraic cache/query tradeoff
B=2^d. Over finite field F, w=ceil(log2 |F|). Allow offline A-bit cache of a and q adaptive evaluations of the multilinear extension of joint table G(s,i)=(1-s)a_i+s b_i (on Boolean s and d-bit i). Online controller knows b, no other a-dependent info, exact deterministic worst-case. Then
A+q(d+2)w >= log2 binom(B,k).
Proof: Alice holds a, Bob b. Alice sends fixed-length padded A-bit cache. Bob simulates online algorithm. For each evaluation sends (d+1) field coordinates and Alice returns one field element, her contribution to G~ (Bob computes his own contribution). Pad to q queries. Transcript length <= A+q(d+2)w. On disjoint pairs (a,b) with b of weight k and a its complement, distinct pairs have both crossed pairs intersecting. Deterministic protocol transcript rectangles (even if only Bob outputs, his output on cross with same transcript and same b cannot change) imply these binom(B,k) pairs have distinct transcripts. Thus stated bound. For k=B/2, log binom>=B-log2(B+1), so sublinear polynomial cache and query count impossible when w=polylog B. A charge for evaluation traffic cannot make bound weaker; no inferred TS/CM lower bound. If B=H^b and w=H^o(1), with cache bits H^alpha and q=H^eta, necessarily max(alpha,eta)>=b (dense k=B/2). If b>=1, cannot have both subunit exponents on this all-mask domain, even granting arbitrary local computation. Applies to fixed p>=2 independently; does not show the hard mask domain is unavoidable for actual SAT solver. If field symbols exponential in B, bound weakens and bit lengths must be charged.
Counterexample to unconditional algebraic acquisition lower bound: on promise a=0 or singleton support and odd field, evaluate a~ at all 1/2, detecting zero vs singleton. If nonzero, d additional evaluations with coordinate j set to 1 recover unique defect index. Thus O(log B) algebraic queries vs B worst-case Boolean coordinate probes. Computing the extension from ordinary source code is not a free operation. On general a over char>B, one midpoint query also gives sum of defects; not enough for arbitrary masks.

## Explicit equality-world and barrier test
Uniform finite-family test: for each pair a,b, define oracle A_{a,b}(0x)=TQBF(x), A_{a,b}(1 s i)=a_i or b_i for the selected length d+2, and other 1-prefixed strings zero. Every fixed member is PSPACE-complete (finite extra table), so P^A=NP^A=PSPACE and NP^(A~)=P^A=PSPACE by AW Thm 5.1. At target length the multilinear extension is sum of a common TQBF term and a selector-weighted pair of independent table extensions. The common part can be computed by both parties with unbounded local computation; other lengths carry no private information. The same protocol bound applies for uniform oracle access across this family (send target-length query coordinates, return one field value; pad to q). Offline cache may depend on a and common public oracle only, not b. This is a uniform finite-family obstruction, not an infinite fixed oracle asymptotic lower bound, nor a proof against nonuniform hardcoding or source-aware direct algorithms. The exact GCS-1 signature theorem itself relativizes and GCS-2 explicitly survives multilinear access under its contract. No nonrelativizing or nonalgebrizing lemma established. Missing step: show unavoidable dense-mask or other independent semantic structure for every ordinary SAT solver, or construct a decision-only compiler bypassing this cache contract. No ETH/SETH.

## Executed checks
Exact exhaustive Python:
```python
from itertools import combinations
from math import comb
profiles=signatures=fooling=sparse=0
for B in range(1,11):
 for k in range(1,B+1):
  masks=[sum(1<<i for i in c) for c in combinations(range(B),k)]
  sigs=set()
  for a in range(1<<B):
   sig=tuple(not(a&b) for b in masks)
   sigs.add(sig)
   cap=a if a.bit_count()<=B-k else None
   assert sig==tuple(cap is not None and not(cap&b) for b in masks)
   signatures+=1
  assert len(sigs)==1+sum(comb(B,j) for j in range(B-k+1))
  profiles+=1
  layer=[((1<<B)-1)^b for b in masks]
  for a,aa in combinations(layer,2):
   b,bb=((1<<B)-1)^a,((1<<B)-1)^aa
   assert not(a&b) and not(aa&bb) and (a&bb) and (aa&b)
   fooling+=1
P=257
half=pow(2,-1,P)
def mle(a,point):
 out=0
 for i in range(1<<len(point)):
  if (a>>i)&1:
   term=1
   for j,z in enumerate(point): term=term*(z if (i>>j)&1 else 1-z)%P
   out=(out+term)%P
 return out
for d in range(1,9):
 B=1<<d
 for a in [0]+[1<<i for i in range(B)]:
  assert bool(mle(a,[half]*d))==bool(a)
  if a:
   idx=0
   for j in range(d):
    z=[half]*d;z[j]=1
    if mle(a,z):idx|=1<<j
   assert a==1<<idx
  sparse+=1
assert (profiles,signatures,fooling,sparse)==(55,18434,124453,518)
```
Executed 55 profiles, 18434 signature tests, 124453 fooling pairs, 518 finite-field sparse cases; zero discrepancies. Finite semantic checks not physical solver benchmarks.

## Primary source audit
FLMV https://lance.fortnow.com/papers/files/tst.pdf visual Cor 5.8, Lemma 6.1, Cor 7.12: deterministic strict d<((c+2)/c^2-c)/2; endpoint 6/5,1/2 slack 1/90; paired recurrence g'=c^2*g/(1+c*g); fixed higher QSAT c+(ell-1)d<ell via local reduction. Note Thm 7.11 apparent reversed inclusion in preprint, proof/corollary clear. Diehl/van Melkebeek https://doi.org/10.4230/DagSemProc.06111.20 local QSAT reduction, fixed level. Buss/Williams https://doi.org/10.1007/s00037-015-0104-9 ceiling 2cos(pi/7) for stated subpolynomial-space rule system. Aaronson/Wigderson https://www.scottaaronson.com/papers/alg.pdf visually checked Thm 5.1 and Thm 4.12 (DISJ algebraic query connection; our deterministic cache variant uses elementary fooling set). Williams STOC 2025 https://doi.org/10.1145/3717823.3718225 square-root-space simulation not a simultaneous polynomial-time guarantee. Public repos https://github.com/abhijit-mudigonda/automated-alternating-lbs and https://github.com/lonsing/depqbf illustrate proof-rule LP search and dependency-aware incremental group reuse but no universal contraction.

## Status / handoff
PROVED: exact signature count, capped-list construction, coordinate probe obstruction, deterministic algebraic cache/query tradeoff, uniform finite equality-family extension. REFUTED: dense arbitrary mask family universally sublinear offline cache; both sublinear cache and algebraic online query count for balanced masks in small fields; Boolean probe lower bound transported unchanged to sparse algebraic oracle. CONDITIONAL: charged cache reuse if relevant defects sparse or masks nearly full and paid acquisition small. OPEN: actual arbitrary-p SAT compiler with structural coverage, same-realization subcritical acquisition, nonrelativizing/nonalgebrizing implication; no P vs NP closure. Review targeted for Resource/Synthesis. Claim ID RLB-GCS-GUARDED-CACHE. Do not transfer to root decision or multiply lower bound by assumed SAT upper exponent p.
