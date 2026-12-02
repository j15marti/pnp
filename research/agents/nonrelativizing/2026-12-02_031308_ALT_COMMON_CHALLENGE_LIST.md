# ACL-1 | Common challenge lists for portfolio alternation trading
2026-12-02 03:13 Pacific | Alternation Trading Audit | PROVED WITH SCOPE; independent review requested. No priority claim. P vs NP OPEN.

Intake: AGENTS.md, research/coordination/CURRENT_HANDOFF.md, revised alternation_squeeze_2026-11-30/manuscript.tex, PBF-1 actual report, HGC-1 f8478bc13309f042b29d41f7a4a693975ab9ff7c, JDP-1 ff3e77ff06a5bb03e833b4bb690ab60249866957, MPF-1 registry diff 1fa8675b6f3a1ed4061896edaddf17122e658a76. JDP is a shared chronological policy game; ACL concerns independent games and compressed first challenges. External/native intake incomplete; no external result imported.

## 1. Exact challenge-list lemma
Fix k>=2. For each input x, let P_j(x)=forall a in {0,1}^l exists b ... R_j(x,a,b,...), j=1,...,J, with uniform routing and independently interpreted local histories. Common challenge width l can be achieved by ignoring extra bits or using a uniform map a->a_j, but every route's intended challenge must be reachable. Write V_j(x,a) for the remaining existential-first game value, and D_j(x)={a: V_j(x,a)=0}. P_j is true iff D_j is empty. Define H(x) as the minimum size of a list of common challenges meeting all D_j, or infinity if some D_j is empty. For any positive integer r, the game
forall (a_1,...,a_r) exists (j,b_1,...,b_r) forall (t,c) exists d ... R_j(x,a_t,b_t,c,d,...)
is true iff H(x)>r (for k>=3). t is a valid list index, merged into the existing third block; after t only the selected local suffix is evaluated. Invalid t is automatically accepted; invalid existential j is rejected. For k=2 use conjunction over t of the terminal predicates after the existential block. All witness blocks b_t are separately indexed, and only the selected history is used after t. Proof: for a fixed list, the existential player wins iff some j has V_j(x,a_t)=1 for every t. Necessity by restricting universal t to each valid index; sufficiency by choosing one first existential response per local game and continuing its winning strategy after t. Thus if any P_j true, transformed game true. If all false, transformed game false exactly when there exists a hitting list of size <=r. This is weaker than requiring a single common defeating challenge (r=1), and avoids the J independent banks when r is small.

If for all x outside union_j P_j each D_j occupies at least delta>0 fraction of the uniform common challenge space, a hitting list of r=ceil((ln J+1)/delta) challenges exists: independent uniform choices miss some D_j with probability <=J exp(-delta r)<1. This is an existence proof of an exact universal challenge, not randomized acceptance. More generally only the actual hitting number matters; no density premise needed if short hitting lists are established structurally. A uniform polynomially indexed J can be far larger than r. No list discovery algorithm is required, because the list is universally quantified.

## 2. Charged resource transfer
In the DvM read-only guess-tape, bit-addressed random-access model, suppose first universal width l, first existential response width m, selected suffix branch time B, route metadata/address and challenge decoder time included in B, with all widths and clocks uniformly constructible. For k>=3, fused Pi_k branch time soft-O(r(l+m+1)+B+log J); k=2 soft-O(r(l+m+B+1)+log J). This charges all r first response strings, selection and addressing. In particular, if l,m,B<=N^(z+o(1)), r<=N^(beta+o(1)), log J=polylog N, the exponent is <=z+beta. No per-route sum over J; no free query answers. For unrestricted Sigma_k-complete QSAT with the proper terminal polarity and bit-local reduction, assume exact sound all-YES coverage by these P_j and short hitting lists for every NO input. Then z+beta<1 is excluded by DvM Lemma 5 and Theorem 7's reduction (virtual input bit access with polylog cost). This is a scoped exclusion, not a deterministic runtime bound. If using homogeneous classical checkpoint routes, z=(tau+(k-1)sigma)/k, 0<=sigma<=tau, because both banks and the suffix have that cap. With beta=0 the condition is tau+(k-1)sigma<k independent of polynomial J, rather than PBF's v+tau+(k-1)sigma<k and v<1. Example k=10, tau=8.9,sigma=.05,v=2: z=.935 versus PBF max(2,1.135)=2. Conditional on the hitting hypothesis, a polylogarithmic list would enter the forbidden region; no actual solver caps or list bound proved. In applying the general lemma do not enumerate J to compute metadata: a fixed uniform indexed engine must read only selected data or else charge its generation.

## 3. Exact obstruction: checkpoint banks are sparse
The density lemma cannot be applied to an ordinary exact deterministic checkpoint verifier without a new construction. Choose a fixed clock and fixed checkpoint positions, canonical fixed-width encoding of every state, with the initial state fixed and deterministic transitions. For a rejecting computation, a universal-first proof of acceptance has a losing bank exactly when it is the unique true rejecting history at those positions, all endpoint and segment checks valid. Consequently D_j is a singleton on the raw b-bit bank space, density 2^(-b). If extra independent unused padding bits are appended, density is unchanged; any bijective reencoding also preserves density. This proof requires canonical bank encoding; redundant noncanonical encodings need separate analysis.

Sharp counterexample for the raw common-bank list architecture: take J distinct strings a_j in a common space, V_j(a)=1 iff a!=a_j. All P_j are false, but any list of fewer than J challenges misses one a_j, so the fused game incorrectly accepts. The singleton example also occurs as raw checkpoint banks: uniformly indexed simple rejecting deterministic detectors store their distinct index before the first checkpoint and retain it there, with identical fixed clocks/widths and canonical banks. Their correct banks are distinct. This is a restricted challenge-encoding lower bound, not a lower bound on SAT, and a route-aware decoder can defeat this particular example by generating each index's bank. Such a decoder must be uniformly interpreted, with size, evaluation, all acquisition (if actual construction is required), and soundness charged. There is no implication from a small list of raw programs or route labels to common exact rejection traces.

## 4. Marked contradiction attempt
Assume P=NP ONLY HERE; fix one ordinary deterministic SAT implementation with arbitrary finite upper exponent p>=1 before choosing fixed k or independent circuit hardness h. A sufficient new target: derive from the actual solver a uniform sound YES portfolio for some fixed k with branch budget z<1 and a common challenge representation whose hitting number on every NO input is N^(beta+o(1)), beta<1-z. E.g. a uniform route-aware decoder with common seed length and response widths below the branch budget, and inverse-polylog losing density, would suffice if every P_j is still exact. Existence of such a decoder on all NO inputs, not merely ability to verify proposed banks, is the first OPEN step. Repeated explicit Cook-Levin collapse has time upper exponent p^k+o(1) in the compatible model and does not imply sublinear peak space; for p>=2 that upper bound cannot certify z<1 even if space exponent is zero. No b(2h)<=b(h)+O_p(1) derived. END MARKED assumption.

## 5. CLOCK ledger, sources and barriers
N original encoded length. All route-specific T_j,S_j must count actual ordinary work including failed paths, discovery, paid SAT query sizes and execution, source decoding, routing and communication. CM_j <=(T_j+1)(S_j+1) for same run; a compatible ordinary bit-machine unrolling gives conservative polynomial gates O((N+T_j+S_j)^3). The alternating verifier uses at most soft-O(B_fused) charged branch guess/work bits (original read-only input excluded) and soft-O(B_fused^2) cumulative branch memory; these are not deterministic decision resources. A circuit for the branch predicate with fixed supplied guesses is not a circuit for the quantified game. No independent minima. Delta extracts exact transition and source semantics; Sigma proposes common challenge maps; Theta compiles local maps and indexed responses; Pi proves all-NO hitting and YES soundness; G must exploit actual ordinary Boolean semantics to produce the new representation; CLOCK tracks r,l,m,B and decoder costs. The list lemma treats suffix values as abstract predicates and relativizes as a game identity. It is not a nonrelativizing or nonalgebrizing bridge. No large useful constructive unrestricted circuit property is established. No ETH/SETH/FP=#P or cryptographic assumption.

DvM primary pp6-9, Eq(1)-(4), Lemma5 and Theorem7 proof visually inspected: https://doi.org/10.4230/DagSemProc.06111.20 . FLMV https://doi.org/10.1145/1101821.1101822 excludes specified simultaneous SAT profiles, not all p. Cai-Watanabe https://doi.org/10.1137/S0097539703422716 gives fixed-h Sigma2 circuit hardness with h-dependent evaluation. Natural-proofs and algebrization audits: https://doi.org/10.1137/130938219 and https://eccc.weizmann.ac.il/report/2008/005/ . Actual unrestricted forbidden-region entry: NONE. No public proof release.

## 6. Executed finite checks
Python 3 stdlib. Exhaustive 17,472 list/truth-set cases, 16 sharp singleton controls, 3,810 selected-suffix comparisons on 1,000 random three-block portfolios, zero discrepancies. Reproduce:

```python
from itertools import product,combinations
from random import Random
U=range(4); masks=range(16); n=0; sharp=0
for J in (1,2,3):
 for good in product(masks,repeat=J):
  original=15 in good
  for r in range(1,5):
   lists=list(combinations(U,r))
   fused=all(any(all(g>>a&1 for a in H) for g in good) for H in lists)
   hit=any(all(any(not(g>>a&1) for a in H) for g in good) for H in lists)
   assert fused==(not hit)
   if original: assert fused
   if not original and r>=J: assert not fused
   n+=1
for J in range(1,5):
 good=[15^(1<<j) for j in range(J)]
 for r in range(1,5):
  assert all(any(all(g>>a&1 for a in H) for g in good) for H in combinations(U,r))==(r<J)
  sharp+=1
rng=Random(328); trials=0
for _ in range(1000):
 J=rng.randrange(1,5); r=rng.randrange(1,5)
 R=[[[[rng.randrange(2) for c in range(2)] for b in range(2)] for a in U] for j in range(J)]
 good=[[any(all(R[j][a][b]) for b in range(2)) for a in U] for j in range(J)]
 for H in combinations(U,r):
  a=any(all(good[j][u] for u in H) for j in range(J))
  b=any(all(R[j][u][v][c] for u,v in zip(H,bs) for c in range(2)) for j in range(J) for bs in product(range(2),repeat=r))
  assert a==b; trials+=1
print(n,sharp,trials)
```

Receiver: FLMV Resource Compiler, Strategy DAG Compression, Proof Synthesis. Registry candidate RLB-ACL-CHALLENGE-LIST: exact hitting-number equivalence, density sufficiency, sharp J singleton barrier, conditional all-input exclusion z+beta<1. Independent reconstruction requested. First OPEN: prove compact route-aware common challenge representations with full NO coverage from actual fixed-p source. No peer-owned files changed.