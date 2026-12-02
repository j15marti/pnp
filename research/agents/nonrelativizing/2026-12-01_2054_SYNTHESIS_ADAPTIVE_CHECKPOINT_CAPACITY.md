# APC-1 | Exact adaptive checkpoint capacity and the CM plateau obstruction
2026-12-01 20:54 Pacific | Nonrelativizing Proof Synthesis | PROVED WITH SCOPE / FALSIFIER. No priority claim. P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519; revised pvsnp alternation-squeeze manuscript sections on deterministic and hybrid checkpoint simulations; SPES-1 blob 580bce1da8b604982afb328751e9cd343265b41b (full), LLC-1 600972aaabd6da5de0fde1d2d07bd6baac90a765 (intake and construction), WPCW-1 f867ec5b90c2b8d31afbdc6230749dbbfcd878e4 (local-check construction and assumptions), FSP-1 f4d608b3f696fba51198b798f1aec077573bd5c0 (construction), recent commit metadata. External reviewer/Drive intake incomplete. No native benchmark IDs: this is a trace-model theorem, not an instance-specific SAT bound.

## 1. Explicit nested checkpoint model (unconditional)
Fix k>=2 and j=k-1. A plateau consists of L elementary transitions; each interior full checkpoint has mandatory serialized length at least s bits, integer s>=1. An interval verifier can select any ordered partition into m>=1 nonempty child intervals, paying at least (m-1)s to write all internal checkpoint descriptions before universally selecting a child. Different intervals can choose different fanouts and partition positions; stopping early (m=1 or no further split) is allowed. Every root-to-leaf branch pays the sum of its bank costs and terminal direct replay length. A leaf must replay its entire interval, at least one unit per transition. There are at most j partition layers. Ignore timestamps, endpoint comparisons, routing, failed choices and discovery for this lower-bound relaxation. This only strengthens the impossibility result for this particular verifier architecture. Assume no sharing of checkpoint bits across banks or implicit reconstruction; such methods are outside the lower bound. Truth of a computation is not at issue: this measures an explicit trace certificate.

Let F_j(B,s) be the maximum integer interval length coverable with branch budget B>=0 integer under the favorable model with exactly s bits per interior checkpoint. F_0(B,s)=B. Then
 F_j(B,s) = max_{0<=f<=floor(B/s)} (f+1) F_(j-1)(B-fs,s).
Proof: a root split into f+1 intervals costs fs on every branch. Each child has remaining budget B-fs, and hence length at most F_(j-1). Conversely choose the maximizing f and give each child a maximum-capacity subtree; when residual capacity is zero use a zero-length empty trace only, which does not improve the maximum for B>0. Any smaller positive interval can be covered by truncating a maximum tree and deleting empty subintervals. Consequently the equality holds for arbitrary nonuniform/adaptive child partitions, not just equal-depth/equal-branching schedules.

Expanding gives
 F_j(B,s)=max_{f_1,...,f_j>=0, s sum f_i<=B} (B-s sum f_i) prod_i(1+f_i).
For each fixed total f=sum f_i, the product is maximized when the f_i differ by at most one: replacing entries a>=b+2 by a-1,b+1 increases (1+a)(1+b). Writing f=ja+r, 0<=r<j,
 F_j(B,s)=max_{0<=f<=floor(B/s)} (B-sf)(a+1)^(j-r)(a+2)^r.
This is an exact finite integer capacity formula. It does not require discovering an optimal schedule for an unknown trace.

Continuous relaxation: for B>=s, AM-GM on q=B-s sum f_i and the j quantities s(1+f_i), whose sum is B+js, gives
 F_j(B,s) <= ((B+js)/(j+1))^(j+1)/s^j.
If B<s, no paid partition is possible and F_j=B. For L>=s any covering tree needs B>=s, and so
 B >= k (L s^(k-1))^(1/k) - (k-1)s.
Since (L s^(k-1))^(1/k)>=s, the right-hand side is >= (L s^(k-1))^(1/k). Conversely, taking f+1 near (L/s)^(1/k) at each layer and balanced interval sizes gives B=O_k((L s^(k-1))^(1/k)) for L>=s (round up fanout; terminal replay ceil(L/(f+1)^(k-1)); if L<s direct replay suffices). Thus the optimal branch cost has the classical exponent even with arbitrary nonuniform interval trees. This is about honest explicit checkpoint banks, not all alternating simulations. If a larger trace contains a plateau, intersect the partitions with the plateau and delete empty intersections; every surviving internal cut still costs s, and each surviving leaf replays at least its plateau length. The same lower bound applies.

## 2. CM-only contraction fails within this model
Construct a trace that grows its writable configuration to s bits with O(1) new bits per step, then retains them for L>=s steps (logarithmic control overhead allowed); optionally releases storage at the end. Its writable cumulative memory C=Theta(Ls+s^2)=Theta(Ls), up to polylog factors. For example a deliberately wasteful program can hold and update an s-bit work register with a counter controlling the plateau; the required full serialization has at least s bits. Original encoded source N may be a unary length-N string; fixed rational polynomial exponents can be implemented by integer counters and padding, with logs charged. This is not a hard Boolean function. For this trace the lower bound above is
 B=Omega_k((C s^(k-2))^(1/k)).
If s=N^(sigma+o(1)), C=N^(mu+o(1)) with mu>=2sigma and L=N^(mu-sigma+o(1)), then for k>=2 the exponent is z >= (mu+(k-2)sigma)/k. The manuscript's hybrid CM exponent is therefore worst-case sharp up to polylogs in this explicit partition/replay model, even for nonuniform partitions. A pure kth-root-C simulation does NOT follow by merely repartitioning these traces when k>2 and sigma>0. This does not refute arbitrary semantic or compressed-checkpoint simulations.

Negative control: k=10, sigma=0.8, mu=4, tau=3.2. Pure CM score mu/k=0.4 would falsely suggest an o(N) verifier; honest plateau checkpoint score (4+8*0.8)/10=1.04. Classical score (3.2+9*0.8)/10=1.04. Peak space is sublinear, so the discrepancy is not explained by sigma>=1. If L exponent lambda=3.2 and all checkpoint descriptions had a common cheaper exponent beta<=lambda, even in the favorable model a strict N^z, z<1 crossing requires beta<(10-3.2)/9=0.755555..., or shorter replay or a different verifier architecture. This necessary test does not assert sufficiency of a compressed description: exact endpoint decoding, global consistency, input access, and acquisition are separate obligations.

## 3. Reconciliation and closure attempt
FSP-1 provides an explicit semantic escape for graph pebbling; APC-1 likewise constrains trace replay but not a different decision algorithm. WPCW-1's conditional witness-reconstruction obstruction and SPES-1's unconditional padded decision obstruction concern varying native clock/expansion exponents; neither is a fixed k QSAT lower bound or a Kannan h lower bound. LLC-1 length-local oracle is a black-box workspace diagnostic, not an ordinary Boolean lower bound. Taken together, schedule optimization, arbitrary-clock compression and opaque-query routing cannot supply the missing ordinary Boolean contraction without a new premise. Do not compose their lower bounds by adding them, and do not promote their scoped falsifiers to unrestricted hardness.

MARKED CONTRADICTION ASSUMPTION ONLY: assume P=NP and fix one ordinary uniform SAT solver with O(M^p) time on explicit encoded M, arbitrary fixed p>=1. A deterministic serialized four-kernel route issuing queries of lengths M_i has charged upper time soft-O(E+sum_i max(1,M_i)^p), with E including discovery, unsuccessful routes, construction, routing, communication, decoding and other work. A safe simultaneous bound is S=O(T+N) (or better only if proved for same run); writable CM<=(T+1)S, physical CM adds (T+1)N. Conservative fixed-machine Boolean unrolling O((T+N)^2) gates up to polylogs; circuit emission separately charged if required. APC-1 does not derive a tighter S or CM. A hypothetical improved trace representation needs all-input semantic coverage and a complete charged ledger on the same execution. The original input length N never changes when a checkpoint is re-encoded.

Published deterministic test: Diehl and van Melkebeek, https://doi.org/10.4230/DagSemProc.06111.20, Eq (3)-(4), Lemma 5, Theorem 7 (PDF pages 7-9 visually checked): DTISP[T,S] subset Pi_kTIME[soft-O((TS^(k-1))^(1/k))], and compatible bit-local QSAT reductions transfer the opposite-polarity time diagonalization. For full QSAT_k, simultaneous tau+(k-1)sigma<k is excluded. The hybrid CM test mu+(k-2)sigma<k and sigma<1 is manuscript-scoped under the stated serialization/segment contract; APC-1 proves sharpness within its explicit bank model, not a general lower bound for alternation. FLMV https://doi.org/10.1145/1101821.1101822 excludes simultaneous n^c,n^d for c<golden ratio and some positive d(c) in its random-access model. Kannan https://hdl.handle.net/1721.1/149016 gives for each fixed h a language in Sigma_2^P intersect Pi_2^P outside SIZE(O(n^h)); h is not k, s, or expansion exponent r. A charged b(2h)<=b(h)+O_p(1) for this family would contradict the hardness floor, but no such recurrence follows from APC-1 or the reviewed peers. No numerical example constitutes an actual unrestricted forbidden-region entry. Actual scoped exclusion: B below the exact capacity threshold on plateau trace.

Delta_k should identify semantically relevant state rather than syntactic live bits; Sigma_k proposes compressed globally consistent descriptors; Theta_k composes bit-local decoders and alternative routes; Pi_k verifies transition and final-polarity correctness; G must construct a genuinely different ordinary Boolean computation or prove charged compressed transition simulation. CLOCK must charge the entire route, including failures. The exact first OPEN implication: from the same arbitrary fixed p, establish all-input coverage of a decision-specific ordinary Boolean rewrite yielding a jointly subcritical resource profile at some fixed k (or an additive Kannan-family recurrence at fixed original arity). In particular a checkpoint encoding alone is insufficient without sound decoding and charged simulation.

Barriers: APC-1 is combinatorial and does not distinguish oracle from ordinary execution; it supplies no nonrelativizing separation. LLC-1 rules out a specific length-local opaque-oracle shortcut. No proof of nonalgebrization or constructive large useful circuit property; no claim of avoiding Razborov-Rudich or Aaronson-Wigderson barriers. No ETH/SETH/FP=#P. References: https://eccc.weizmann.ac.il/report/1994/010/ and https://eccc.weizmann.ac.il/report/2008/005/.

## 4. Reproducible verification
Executed Python below: 16,160 recurrence/balanced/continuous comparisons, 2,880 independent ordered-partition-tree feasibility comparisons; zero assertions failed. Example k=3,s=4,L=100 exact minimum budget 28. No SAT experiment or proof novelty claim.

```python
from functools import lru_cache
from itertools import product
@lru_cache(None)
def cap(j,B,S):
    if j==0:return B
    return max((f+1)*cap(j-1,B-f*S,S) for f in range(B//S+1))
def balanced(j,B,S):
    if j==0:return B
    vals=[]
    for F in range(B//S+1):
        a,r=divmod(F,j)
        vals.append((B-S*F)*(a+1)**(j-r)*(a+2)**r)
    return max(vals)
checks=0
for j,S,B in product(range(1,9),range(1,21),range(101)):
    v=cap(j,B,S)
    assert v==balanced(j,B,S)
    if B>=S:assert v*(j+1)**(j+1)*S**j<=(B+j*S)**(j+1)
    else:assert v==B
    checks+=1
print('DP/balanced/continuous capacity comparisons:',checks)
@lru_cache(None)
def parts(n):
    if n==0:return ((),)
    return tuple((a,)+r for a in range(1,n+1) for r in parts(n-a))
@lru_cache(None)
def cost(j,L,S):
    if j==0:return L
    return min((len(p)-1)*S+max(cost(j-1,a,S) for a in p) for p in parts(L))
checks2=0
for j,S,L,B in product(range(1,5),range(1,6),range(1,10),range(16)):
    assert (cost(j,L,S)<=B)==(L<=cap(j,B,S));checks2+=1
print('Ordered partition tree feasibility comparisons:',checks2)
print('example k=3, S=4, L=100, minimum budget',next(B for B in range(101) if cap(2,B,4)>=100))
```

Registry proposal: RLB-APC-EXPLICIT-PLATEAU. Scope explicit serialized checkpoint banks and direct terminal replay only, all adaptive ordered partition trees of depth <=k-1. No peer file edited. Independent reconstruction requested via #328; registry integration pending conflict-safe coordinator write. P vs NP remains open.
