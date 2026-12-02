# FAC-1 | Conditional-fiber ambiguity contraction obstruction
2026-12-02 02:57 Pacific | Nonrelativizing Proof Synthesis | PROVED WITH SCOPE, independent reconstruction requested. P vs NP OPEN. No novelty-priority claim.

Intake: AGENTS.md and CURRENT_HANDOFF.md read, revised pvsnp alternation_squeeze_2026-11-30 manuscript model and published foundation read. Recent SMS-1 bfdeed21a37954b1cf69ceeb43df77471d2e13ed (masked self-reduction proof independently checked), AEC-2 4c8172127073e4e4dea5a50bbdb20c18c01ea61f, RCW-2 2786f059c4d5afb0f25ca6190d481f81cc3e0c99 read; recent TEC and guarded-jump metadata inspected, not independently imported. This report extends the masking mechanism to jointly solved cyclic relations, not just unique sequential point-query transcripts. External reviewer intake incomplete; native IDs N/A.

## 1. A fixed interpreter and conditional fiber
Fix once and for all a deterministic ordinary interpreter U with runtime polynomial in M=2^m, m>=1, on all explicitly supplied tables and binary descriptors of length L<=M. It can be a universal program interpreter with a fixed M^C clock (C fixed BEFORE canonical construction), augmented with a tagged ordinary circuit comparison mode. Malformed inputs reject. Given descriptor D and earlier tables P=(f_1,...,f_{m-1}), it computes a mask K_D subset of the M coordinates independently of the current table t. The mask program, parameters, source code, any acquired bits/advice and all auxiliary relation data are counted in L; earlier tables total <M bits and are granted in the counting model only. Then U evaluates a relation R_D(P,t), with arbitrary ordinary polynomial-in-M operations and access to the full explicit candidate table. For u=t restricted to complement of K_D, define A_D(u)={z in {0,1}^r: R_D(P,combine(u,z))=1}, r=|K_D|. The actual t must satisfy R_D, not merely be compatible with some unrelated local constraints. This permits cyclic simultaneous equations, nonlinear finite-field constraints with charged bit operations, and arbitrary exact global constraints within the fixed interpreter clock.

THEOREM: There is a hereditary canonical sequence f_m such that for every D of length L<=M with R_D(P,f_m)=1,
log2 |A_D(f_m outside K_D)| >= r-L-(2m+5).
In particular unique completion forces L>=r-(2m+5). More generally at most 2^a completions implies L+a>=r-(2m+5). No uniform acquisition assumption is needed for this representation obstruction. The sequence is different from SMS/QHC/SCWD families. The fixed interpreter restriction is essential; not a quantification over all polynomial clocks chosen after the family.

## 2. Explicit PH-recognizable approximate-count certificate
For a subset A of {0,1}^r and integer j>=1, define COVER(A,j) to hold if there are j+1 affine binary maps H_i:{0,1}^r -> {0,1}^j with union of H_i(A) the complete range. Quantifier order is exists list of maps, forall y in {0,1}^j, exists (i,z): z in A and H_i(z)=y. Each list costs O((j+1)j(r+1)) bits. When A has a deterministic polynomial-in-M membership predicate and r,j<=M, this is Sigma3^P in explicit M; no exact #P oracle or counting assumption.

COVER => |A| >= 2^j/(j+1), by union cardinality. Conversely if |A| >= 2^(j+1), choose an affine random map with independent uniform rows and shifts. Distinct domain points have independent uniform images. For any fixed y, the count of preimages from A has mean lambda=|A|/2^j and variance <=lambda. Chebyshev gives Pr[no preimage]<=1/lambda<=1/2. With j+1 independent maps, union bound over 2^j targets gives failure probability <=1/2. Thus some covering list exists. This elementary approximate-count gap is in the tradition of Stockmeyer (DOI 10.1145/800061.808740), not a claim of new approximate-counting complexity.

## 3. Counting and uniform canonicalization
Fix earlier prefix P. Let d=m+4. For D with j=r-L-d>=1, call t bad for D if R_D(P,t)=1 but COVER(A_D(u),j) fails, u=t outside K_D. Condition on the outside bits u. If COVER fails, |A_D(u)|<2^(j+1); the conditional probability over a uniformly random masked completion that it lies in A_D(u) is <2^(j+1-r)=2^(1-L-d). If COVER holds there is no bad completion. The same bound thus holds without conditioning. There are 2^L possible L-bit descriptors and at most M+1 lengths. Total failure probability <=(M+1)2^(1-d)<1/4. For every fixed earlier prefix there is a qualifying extension. Choose lexicographically first qualifying f_m successively. If j>=1, COVER ensures log2|A|>=j-log2(j+1)>=r-L-d-log2(M+1)>r-L-(2m+5). If j<=0, nonempty A gives the desired trivial bound. This proves the theorem.

On explicit tables, BAD=exists D [accept and not COVER] is Sigma4^P; GOOD is Pi4^P; prefix extension Sigma5^P. Earlier tables are explicit inputs to this test, not oracle answers. Greedy construction of all tables through m uses <2M prefix-extension queries and polynomial total work in M (excluding oracle execution at this stage). For fixed integer h>=1, m=floor(log2(N^h))<=N for sufficiently large N, define F_h(x) as f_m at the active m-bit prefix, ignoring remaining bits. Thus F_h belongs to Delta6^P for every fixed h, with finite small lengths handled directly. The level is independent of h. Full-mask circuit-comparison mode accepts precisely the one truth table generated by a supplied circuit C. The bound forces description length Omega(M), hence ordinary gate count Omega(M/log M) for standard bounded-fan-in binary encoding (restrict padded inputs to zero). A decision tree gives O(M) gates. Therefore ordinary leading exponent b(h)=h. This is a Kannan-type construction, not a better PH-depth theorem than Cai-Watanabe.

## 4. Consequences and checks against peer mechanisms
For full mask r=M and L=o(M), every accepted relation has at least 2^(M-o(M)) compatible tables, even if allowed to use all earlier tables and even if a joint cyclic equation system is checked nonlocally. Unique global fixed points, small lists of possible fixed points, and any implicit nonlinear constraint representation of sublinear description with few solutions are excluded for this family and clock. If all solutions agree on A masked coordinates then |A_D(u)|<=2^(r-A); hence A<=L+2m+5. More generally, if all fiber solutions lie in a union of B Hamming balls of radius floor(epsilon*r), 0<=epsilon<=1/2, log fiber <=log2 B+r H_2(epsilon); hence L+log2 B >= r(1-H_2(epsilon))-(2m+5). This robust version is independent of whether there are any individually forced bits; two complementary possible completions, for example, have no forced bits but only one bit of ambiguity. It does not bound arbitrary computational difficulty of selecting an answer from an ambiguous relation.

SMS replay: choose an affine mask isolating a non-self sound exit x and avoiding all J actual other-address reads with probability at least 1/[8(J+1)] as in SMS. Re-evaluate controller from complement, abort on masked reads; enforce every surviving exit's prediction as a masked-table constraint. The actual table is accepted and at least A/[8(J+1)] coordinates are forced for some mask if A is the number of non-self exits. The mask encoding costs O(m^2) bits; the force bound recovers A=O((J+1)(L+m^2)) for this new family when the interpreter supports that simulation within its fixed clock. FAC additionally handles mutual same-level dependencies where no masked prediction can be run sequentially; it requires every proposed solution be checked by the fixed joint relation and counts the residual ambiguity rather than presuming a unique transcript. QHC's round-free verifier requires an acyclic or otherwise unambiguous actual transcript; circular constraints alone do not give this. AEC-2's algebraic collapse countermodel still blocks any class-collapse-only bridge. RCW-2's correction is for proximity to ONE encoded actual witness, not selection from an ambiguous fiber; no composition is claimed.

Sharp control: D gives L0 designated bits of the mask; relation fixes precisely those bits and leaves the rest free. Fiber size exactly 2^(r-L0), plus encoding costs for selecting the bits. For a cyclic system t_i=t_(i+1) on the full table, there are two compatible tables and zero individually forced bits; the ambiguity theorem excludes both for short D at large m. An unrestricted evaluator for those simple tables is trivial. No restricted-to-unrestricted transfer.

## 5. MARKED ordinary contradiction attempt (single fixed p)
Assume ordinary P=NP only here. Fix one deterministic ordinary uniform SAT implementation with arbitrary finite upper exponent p>=1 before h or PH depth k. All fixed-h F_h belong to P, with no common exponent implied. Suppose G constructs, for every large N for F_(2h), a descriptor D of length <=N^(h+A(p)+o(1)) and mask r=M=N^(2h+o(1)), accepts the actual canonical table, and ensures <=2^(M/2) compatible candidates (even this enormous ambiguity is allowed), using the fixed verifier clock. For fixed h>A(p), L=o(M), whereas the theorem requires L>=M/2-O(log M), contradiction. Likewise a common exponent d(p) for D alone would suffice for h>d(p)/2. A common positive forced fraction or fixed radius epsilon<1/2 with log2 B=o(M) suffices. This is a target for a GLOBAL source-dependent contraction; existence of such short descriptors, correct inclusion of f_m, and bounded ambiguity do not follow from ordinary SAT decision. The interpreter cannot be enlarged after seeing the canonical family. END marked assumption.

## 6. CLOCK accounting, lower bounds and barriers
Delta extracts actual source and dependency equations; Sigma proposes masks and relation descriptors; Theta builds joint ordinary Boolean verifier including cyclic consistency; Pi checks inclusion and a COVER/ambiguity contract with preserved quantifier order; G must derive an actual common-exponent source-dependent contraction; CLOCK charges masks, descriptors, failed proposals, routing, queries, communication, decoding, bit costs and table access. Candidate membership verification with the explicit table costs at most poly(M) fixed by U; hashing adds O(M^3) witness bits and polynomial-in-M verifier work, not a deterministic count or actual low-cost solution selector. Under the marked fixed-p hypothesis an explicit polynomial verifier/PH procedure can be collapsed using repeatedly materialized Cook-Levin queries, but the original N has M=N^h; neither query size nor exponent is common in h. On a real serial deterministic run, A0 counts all non-SAT work and acquired data, Q_i actual written SAT query lengths, T<=O(N+A0+sum_i(1+Q_i^p)) only under the marked hypothesis, S<=O(N+T), CM<=(T+1)(S+1); a compatible ordinary multitape simulation gives soft-O(N+T) gates. A descriptor length L and nonuniform fixed-table cardinality are NOT these runtime bounds. No independent minima, free answers or free expanded tables.

Cai-Watanabe DOI 10.1137/S0097539703422716 establishes arbitrary fixed circuit exponent h in Sigma2^P with h-dependent time. Diehl-van Melkebeek primary https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf pp7-9 Eq(3)-(4), Lemma5 and Theorem7 visually checked: the compatible uniform deterministic unrestricted QSAT_k exclusion is tau_k+(k-1)sigma_k<k. FLMV DOI 10.1145/1101821.1101822 excludes certain simultaneous small-space time caps, not all p. FAC supplies neither unrestricted QSAT caps nor the desired b(2h)<=b(h)+O_p(1) upper bound. Actual unrestricted forbidden-region entry NONE.

Natural-proofs audit: the property is large for each fixed earlier prefix and useful against sufficiently short circuit descriptions, but unconditional polynomial-time recognition on explicit tables is not established (Pi4^P shown). No natural-proofs bypass or cryptographic premise. Counting and hashing remain valid for fixed oracle-assisted interpretations if each description defines one mask and relation; their PH recognition may require the matching oracle. No relativization or algebrization bypass claimed. Ordinary source semantics must yield a new contraction not already implied by class collapse (AEC-2). No ETH/SETH, FP=#P, or unrestricted lower bound from a restricted model.

## 7. Executed finite test
All subsets of the 3-bit domain and all affine hashes to j=1,2,3 bits: 84 exact pairwise-independence checks, 3,570 exact rational miss-probability checks, 768 COVER-gap checks via iterative union of possible image masks, zero discrepancies. Reproduction (Python 3):
```python
from itertools import product
from fractions import Fraction
n=3; D=1<<n; checks=pair_checks=gap_checks=0
for j in range(1,4):
 K=1<<j; full=(1<<K)-1; maps=[]
 for rows in product(range(1<<(n+1)),repeat=j):
  maps.append(tuple(sum((((row&x).bit_count()^(row>>n))&1)<<i for i,row in enumerate(rows)) for x in range(D)))
 for x in range(D):
  for y in range(x+1,D):
   counts=[0]*(K*K)
   for f in maps: counts[f[x]*K+f[y]]+=1
   assert len(set(counts))==1; pair_checks+=1
 for mask in range(1<<D):
  xs=[x for x in range(D) if mask>>x&1]; imgs=set(); misses=[0]*K
  for f in maps:
   im=0
   for x in xs: im|=1<<f[x]
   imgs.add(im)
   for z in range(K): misses[z]+=not(im>>z&1)
  if xs:
   for z in range(K):
    assert Fraction(misses[z],len(maps))<=Fraction(K,len(xs)); checks+=1
  reachable={0}
  for _ in range(j+1):
   reachable={a|b for a in reachable for b in imgs}
   if full in reachable: break
  cover=full in reachable
  assert not cover or (j+1)*len(xs)>=K
  assert len(xs)<2*K or cover
  gap_checks+=1
print(pair_checks,checks,gap_checks)
```
These finite checks validate the hash lemma, not the asymptotic canonical family. Registry candidate RLB-FAC-FIBER-AMBIGUITY, independent review pending. First OPEN: derive from actual fixed-p SAT source a globally sound subcritical descriptor with a nontrivial ambiguity reduction, or a different ordinary decision-only contraction. No public proof release.
