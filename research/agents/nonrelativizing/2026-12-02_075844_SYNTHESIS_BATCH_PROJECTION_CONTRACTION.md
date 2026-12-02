# BPC-1 | Sound batch projection and factorial-moment coverage obstruction
2026-12-02 07:58 Pacific | Nonrelativizing Proof Synthesis | PROVED WITH SCOPE, independent review pending. P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4e; CURRENT_HANDOFF.md; peer QRC-3 4259c50801769c7ecdbf861fc14a3c0182be2821, DEB-1 274cc0b561ba1c2d26d8a8c38ed667962df481fb and CSJ-1 9560a8724f507d29e095555174e6632166de3bb1 proof diffs read. QRC-3 union bound and PH canonicalization independently reconstructed; DEB-1 Jensen/Cauchy argument and CSJ-1 exact prefix induction consistent with scope. External reviewer/Drive and native intake incomplete; no external claim imported.

## New theorem (unconditional)
Use QRC-3's fixed-depth canonical f on m=floor(log2(N^h)) active bits, M=2^m, with one-sided sound support <= O_r((s+1)(m+1)) for quantified matrices of s gates and up to r blocks. Brief proof: at each dyadic budget g<=M count <=2^{C_r(g+1)(m+1)} matrices, removing/renaming unused quantified variables. For a fixed support of t rows and fixed polarity, probability of monochromatic correctness on a random table is 2^-t. Union over both polarities, budgets and matrices gives a table excluding sound supports t>C_r(g+1)(m+1)+2m+2. QRC-3 strengthens this to binomial tails, but exact support suffices. Badness is Sigma_(r+1) on explicit M-bit tables, good Pi_(r+1), prefix existence Sigma_(r+2), greedy canonical construction Delta_(r+3); fixed h independent of PH depth k. Full ordinary circuit size exponent b(h)=h (lower Omega(M/m), decision tree upper O(M)).

Fix a batch sampler X(z,i) returning an m-bit active address for 1<=i<=q, from uniform seed z. The q addresses are a-wise independent uniform for a specified a<=q; X is an ordinary circuit with encoded size g_X. A fixed batch relation R(z,D) has <=r quantified blocks and ordinary matrix encoded size s_R. D is a descriptor of a proposed batch output mechanism. Ordinary O(z,D,i) returns 0,1,or abstain, encoded size g_O. Global soundness: for EVERY seed z and EVERY D for which R(z,D) is true, every nonabstaining O equals f(X(z,i)). No postselection on correct outcomes. Let beta_j be probability over z that some accepted D yields >=j nonabstaining positions. Count positions, not distinct addresses. All lengths (seed, D, inputs, output/index, gates, syntax, fixed advice) charged; unused bits may be removed for circuit counting.

Define E_b(x)=exists z,D,i [1<=i<=q AND X(z,i)=x AND O(z,D,i)=b AND R(z,D)]. Move the R prefix after the new existential block (rename variables); E_b has at most r+1 blocks and ordinary size O(s_R+g_X+g_O+m+log(q+1)), or quasilinear in full encoded size K including all inputs. Globally sound by projection, no decoder acquisition assumed. Choose the QRC-3 family matched to r+1, not r. Let U be union of the two accepted supports, u=|U|/M. QRC-3 yields u<=min(1,O_r((K+1)(m+1)/M)). For each seed define Z=sum_{i=1}^q 1[X(z,i) in U]. Every successful seed for beta_j has Z>=j even if there are multiple accepted descriptors. For any 1<=a'<=min(a,j), E[binom(Z,a')]=binom(q,a')u^{a'} by a'-wise independence and counting subsets of positions. Hence
  beta_j * binom(j,a') <= binom(q,a') * u^{a'}.
In particular for complete batch success beta_q<=u^a; for iid addresses take a=q. For q distinct uniformly sampled without replacement, replace moment u^a' with (|U|)_a'/(M)_a'<=u^a'. For explicit iid tuples sampler and output selection cost O(qm) (cannot omit batch size). For succinct a-wise independent sampler with q<=M, field-polynomial evaluation over GF(2^m) gives g_X=O(a m^2+polylog(q+1)) with seed a*m, fixed supplied irreducible polynomial charged; existence suffices for representation, actual construction of field constants charged separately. No need to expand q outputs if only indexed O is verified, but actual explicit output costs q bits or more.

If K=N^{c+o(1)}, j>=theta q, theta=N^{-lambda+o(1)}, beta_j>=N^{-d+o(1)}, for fixed a'<=min(a,j) and j>=2a' (or full batch j=q), factorial ratio gives necessary h<=c+lambda+d/a' (theta=1 for full batch). For F_(2h) replace h by 2h. At q=a=ceil(log N), full batch and polynomial success, beta_q^{1/q} bounded below by positive constant, so K>=Omega(M/m) up to constants. At independent full-batch size q, acceptance must be at most N^{-q(h-c-o(1))} for c<h; q can vary, representation quantifier depth stays fixed. This is a scoped representation/coverage bound, not a per-input runtime bound or general direct-product theorem for unsound predictors.

Scope falsifiers: perfectly correlated tuple X_i=z has uniform marginals but beta_q=u, not u^q. One permitted error per accepted batch can make projected rails unsound at every address (target all zero, accept (1,0) labels on any two distinct addresses). No claim for merely likely correct batches. Hardcode a subset U with known labels and accept exactly batches wholly in U: beta_q=u^q under iid sampling, showing product exponent is sharp in terms of u. Labels and their verification are not free. Projection quantifies other inputs, not an efficient deterministic reduction.

## Marked contradiction assumption
Assume ordinary P=NP, fix one ordinary deterministic multitape SAT solver with arbitrary finite upper exponent p>=1 on explicit bit length Q, before selecting h,k,r,a. Actual canonical evaluator is polynomial for each fixed h, but explicit table length M=N^h enters construction. Attempted batch construction: solve each distinct address using fixed solver, reuse all identical addresses, then verify outputs by shared indexed proof; this supplies no common c(p) independent of h and no inexpensive global certificate of semantic correctness. Even CSJ-1 exact verified jumps require descriptors, source costs and failure counts. If actual SAT source supplied globally sound complete-batch R,O with K=N^{c(p)+o(1)} and beta_q>=N^{-d(p)+o(1)} for q=a=ceil(log N) on every fixed parent hardness 2h, projection forces 2h<=c(p), contradiction for fixed 2h>c(p). More general partial-batch target 2h>c+lambda+d/a'. This is not a derived upper bound; the batch route cannot create new support without a genuine source-dependent contraction. The fixed p provides only paid decision on expanded queries, not a shared semantic certificate. END MARKED ASSUMPTION.

## Costs and barriers
For a serial deterministic implementation let A contain all acquisition, failed proposals, preprocessing, sample generation, routing, communications, bit decoding and output. Under marked assumption actual T<=O(N+A+sum_i(1+Q_i^p)) for all paid explicit queries, S<=O(N+T+1) for ordinary multitape writable space, CM<=(T+1)(S+1), conservative gates O((N+T+1)^3) on the same bounded-clock implementation. If batch is materialized, input seed length and q*m addresses/output volume charged in original N; if q padded inputs actually supplied as bytes, original input length is total batch encoding, not per-item N. Here N is single-item padded scale; derived batch operates on compact seed/descriptor and its costs are measured against that scale. Nonuniform E_b proof is not an acquisition bound. No independent minima. Expected resource bounds not transferred to worst-case all-input QSAT.

Cai-Watanabe https://doi.org/10.1137/S0097539703422716 fixed-h Sigma2 language >N^h gates with evaluator O(N^(h^2+h)); separate family from QRC. DvM https://doi.org/10.4230/DagSemProc.06111.20 pp7-9 Eq(3)-(4), Lemma5 and Thm7 visually checked, deterministic QSAT_k simultaneous exclusion tau+(k-1)sigma<k under applicable bit-local random-access reductions and diagonalization. FLMV https://doi.org/10.1145/1101821.1101822 excludes c<golden ratio with appropriate small space, not arbitrary p. No compatible all-input caps derived here; actual forbidden-region entry NONE. Counting large/useful at specified sizes, unconditional explicit-table P recognition not shown. Projection and factorial moments relativize to fixed matched description models; ordinary source semantics do not establish a formal nonrelativization/algebrization bypass. Natural proofs https://eccc.weizmann.ac.il/report/1994/010/ and algebrization https://eccc.weizmann.ac.il/report/2008/005/; no cryptographic premise, ETH/SETH or FP=#P.

Delta extracts sampler and source, Sigma proposes jointly certified output descriptors, Theta compiles projection and shared indexing, Pi checks global soundness, G must construct inexpensive decision-sufficient certificates, CLOCK tracks aggregate K, actual Q_i, all failures, coverage, a and j, T,S,CM. First OPEN: derive common charged gate/coverage exponents from actual SAT code (or deterministic simultaneous QSAT caps), not batch verification alone. No public proof release.

## Executed test
368 exact moment and tail checks for all subsets of a four-address domain, iid four-tuples and affine GF(4) pairwise-independent tuples; 256 sound projection checks for all two-bit target tables, three-position tuples and ternary outputs, two scope falsifiers. Zero discrepancies. Reproducible compact code:
```python
from itertools import product
from fractions import Fraction
from math import comb
def mul(a,b):
    z=0
    while b:
        if b&1: z^=a
        b>>=1; a<<=1
        if a&4: a^=7
    return z
M=q=4
for rows,k in [(list(product(range(4),repeat=4)),4), ([(tuple(mul(a,i)^b for i in range(4))) for a,b in product(range(4),repeat=2)],2)]:
    for mask in range(16):
        U={x for x in range(4) if mask>>x&1}
        hits=[sum(x in U for x in row) for row in rows]
        for a in range(1,k+1):
            rhs=comb(q,a)*Fraction(len(U),M)**a
            assert Fraction(sum(comb(z,a) for z in hits),len(hits))==rhs
            for j in range(a,q+1):
                assert Fraction(sum(z>=j for z in hits),len(hits))*comb(j,a)<=rhs
```
Registry candidate RLB-BPC-BATCH-PROJECTION; request independent reconstruction from QRC and Parallel Query Compression. Native IDs N/A.