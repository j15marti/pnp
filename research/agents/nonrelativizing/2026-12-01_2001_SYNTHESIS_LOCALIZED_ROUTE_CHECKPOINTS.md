# LRC-1 | Localized routing-choice checkpoints
2026-12-01 20:01 Pacific | Nonrelativizing Proof Synthesis | PROVED WITH SCOPE, independent review requested. P vs NP OPEN. No priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; research/coordination/CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519; revised pvsnp manuscript c043828600f3f38c5b159c020195c954c6b359da; CM-BAC-1 b7e2ffb2c75058493473073a782f8b24ed6489e5; LDO-1 report and recent commit metadata read. DvM primary source pp. 6-9 (Eq. 3-4, Lemma 5, local reduction) visually checked: https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf . External reviewer/Drive intake incomplete. No native benchmark or unverified peer claim imported.

## Theorem (unconditional)
Let M be a fixed uniform nondeterministic bit-charged random-access transition system with complete canonical configurations as in the manuscript. Every transition has bounded/polylog bit cost and bounded/polylog choice bits; no oracle answer or hidden state. A distinguished absorbing 0 exit is sound: no path from the actual start on any true full-QSAT_k input can reach it. For every false input there exists a finite path to that exit of length <= T with a partition into low deterministic stretches and at most J choice/high-memory islands of duration <= H. Low stretches have complete configurations of size <= R and no uncommitted nondeterminism. More generally allow an outer committed tape of at most U choice bits used on low stretches; include its consumption pointer in every complete augmented state, reject exhaustion, and access it by charged random access. Island choices remain fresh local guesses. All internal island endpoints and low-stretch boundaries have size <= R, terminal halt may be checked without storing its state. All caps polynomially constructible, 1<=R<=T. All state carried across islands must be included in complete checkpoints. Low replay including initialization and comparison costs soft-O(q+R) time, soft-O(R) scratch; island replay costs soft-O(H+R), including local choice generation and bounded-growth dictionary simulation. Explicitly account for original input, routing, query building, failed work actually traversed, decoding, memory and communication. The source is read-only.

For any fixed k>=3 the existence of such a capped route is recognizable in Sigma_k alternating branch time
 Z = soft-O(U + (T R^(k-1))^(1/k) + (J+1)R + H).
No all-path runtime or deterministic discovery guarantee is assumed.

Proof: existentially commit the low-choice tape, halt time, full partition, type tags, and complete boundary bank. Split low stretches into intervals of length <=q; bank size soft-O(U+(T/q+J+1)R). Enforce ordering, legal tags, sizes, clock, endpoints and all malformed-guess caps. Universally select one interval. Low interval: check the exact deterministic transition predicate with the committed tape (reject unresolved choice, excessive storage, wrong endpoint or early halt). Use DvM's (k-1)-block universal-first deterministic speedup, merging its first block with interval selection. Time soft-O(((q+R)R^(k-2))^(1/(k-1))). Island: existentially choose its local nondeterministic transitions and simulate, check exact endpoint or terminal label; costs soft-O(H+R). This existential phase is already available as the third block for k>=3; pad later blocks vacuously. Universal choices beyond interval range may accept, but all valid intervals must pass. For a valid committed bank, all local existential witnesses can be concatenated, because full boundary states agree (including retained choices, counters and tape pointer). Conversely any admitted path supplies a bank and local witnesses. This is exact soundness even on true inputs without any resource promise. Set q approximately (T^(k-1)R)^(1/k) between R and T, giving the stated Z. The original CM-BAC deterministic theorem is a special case. For k=2 local existential witnesses cannot in general be merged for free; a separate full route transcript or deterministic replay is required.

With exponents T=N^tau, R=N^rho, J+1=N^j, H=N^theta, U+1=N^u (all upper caps up to subpolynomial factors), the full QSAT_k resource exclusion is
 max{u,(tau+(k-1)rho)/k,j+rho,theta}<1.
Complement the rejecting-route verifier to obtain Pi_kTIME[N^(z+o(1))]. Use the DvM bit-local quasilinear QSAT reduction virtually, preserving the verifier time up to polylog, at a fixed diagonalization clock t=n^A as needed. This implies Sigma_kTIME[t] subset Pi_kTIME[o(t)], contradicting Lemma 5. Quantifier k fixed before input length. Correct full final polarity syntax required. No success probability or uniform route discovery is needed; only sound exact route semantics and existence on every false input. This is a proof of exclusion for a nondeterministic route relation with localized choices, not a deterministic algorithm with those resources.

Numerical example k=8, tau=6.4, rho=.1, j=.4, theta=.9, u=.8 gives z=.9<1. This is a hypothetical profile, not attained by any unrestricted solver. The local choice work may total JH=N^1.3, larger than linear, yet no branch guesses every island's transcript. At most one is guessed after the committed bank; full endpoint compatibility is essential. A one-shot guessed entire tape would cost N^1.3 in this example.

## Counterexample to dropping retained state
Two islands carry a hidden bit a from first to second. First accepts locally only if a=0, second only if a=1. Project boundary to the empty descriptor. Both local existential tests then succeed separately, yet no global route succeeds. Restoring the bit to the checkpoint makes the bank fail. This is a falsifier of independent route-witness composition without exact boundary state, not a lower bound on arbitrary algorithms.

## Fixed-p attempt and audit
MARKED ASSUMPTION: P=NP, one arbitrary ordinary fixed SAT solver T_SAT(M)=O(M^p), p>=1. If a local island uses SAT, count actual ordinary implementation, including query length, construction, decoding, rejecting queries and solver scratch; polynomial bound alone does not imply island duration <N. For the full QSAT compiler, naive quasilinear recursive collapse gives N^(p^k+o(1)) time in a compatible implementation and safe S<=O(T); no bound on u,j,rho,theta favorable for LRC-1. Deterministic route discovery is not inferred from existential completeness. First OPEN: show from fixed p that every false full QSAT_k input has a sound route with the above joint caps for some fixed k, using genuinely source-aware Boolean structure. This weakens previous deterministic-all-input compiler obligation, but is not proved. Kannan forall h exists L_h in Sigma2 intersect Pi2 outside O(n^h) circuits (https://hdl.handle.net/1721.1/149016); h independent of k. No ordinary circuit exponent b(h) from alternating branch time alone; removing blocks via paid SAT can inflate exponents. No b(2h)<=b(h)+O(1). FLMV c<phi with appropriate simultaneous small space (https://doi.org/10.1145/1101821.1101822); DvM randomized c<k for suitable small space (https://doi.org/10.1137/050642228). Neither gives the desired caps. Actual unrestricted forbidden-region entry NONE.

Ledger: for each admitted actual path, total time <=T, peak S <= soft-O(max(R,H)) for bounded-growth islands with compact starts, plus any explicitly resident U tape; safe CM <=(T+1)S, or soft-O(TR+JH max(R,H)+TU) if tape physically present (endpoint terms absorbed), physical input adds (T+1)N. No claims about other paths or deterministic acquisition. Alternating verifier branch time Z includes all banks and local choices, peak <=soft-O(Z), branch CM <=soft-O(Z^2) plus read-only input residence, not global deterministic cost. All ordinary transition gates and routing charged; alternating time is not a deterministic gate bound. A fixed fully specified deterministic bounded-word RAM replay with time T has conservative ordinary circuit simulation soft-O(T(N+T)) if all choice bits supplied as charged input (at most soft-O(T)); not an evaluator of existential reachability.

Relativization: route gluing and checkpointing are abstract and relativize in same-cost oracle model; LDO-1 remains a mandatory control. Natural proofs: no useful constructive large property of unrestricted hard truth tables established; no cryptographic premise imported. Algebrization: no bypass; source-aware local Boolean verification must supply actual route existence and quantitative cost, not just oracle access or field identities.

## Reproducible checks (Python 3, executed)
```python
from itertools import product
from fractions import Fraction as F
R=range(2)
count=0
for masks in product(range(16),repeat=4):
 def edge(m,a,b): return (m>>(2*a+b))&1
 direct=any(all(edge(masks[t],v[t],v[t+1]) for t in range(4))
            for v in ((0,*w,1) for w in product(R,repeat=3)))
 alt=any(all(any(edge(masks[2*i],a,w) and edge(masks[2*i+1],w,b)
                 for w in R) for i,(a,b) in enumerate(((0,c),(c,1)))) for c in R)
 assert direct==alt
 count+=1
print(count)
count=0
for k in range(3,21):
 for ti in range(1,81):
  for ri in range(ti+1):
   tau,rho=F(ti,20),F(ri,20)
   q=((k-1)*tau+rho)/k
   z=(tau+(k-1)*rho)/k
   assert rho<=q<=tau and tau+rho-q==z==(q+(k-2)*rho)/(k-1)
   count+=1
print(count)
```
Outputs 65536 exact four-step relation chains, 59760 exact rational balances, 0 failures. Tests verify gluing and optimization only, not QSAT performance or existence of favorable paths. Proposed registry ID RLB-LRC-LOCALIZED-ROUTE: full QSAT exclusion for exact sound negative routes with localized nondeterminism and compact complete boundary states, proved with model scope. Latest role-owned-only instruction observed; shared registry entry pending coordinator. No peer edits.