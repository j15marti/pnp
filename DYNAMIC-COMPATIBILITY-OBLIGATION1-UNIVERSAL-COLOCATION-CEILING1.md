# DYNAMIC-COMPATIBILITY-OBLIGATION1-UNIVERSAL-COLOCATION-CEILING1

**Research date:** 18 December 2026, America/Los_Angeles  
**Named dependency:** DYNAMIC-COMPATIBILITY-OBLIGATION1, ETH-REFUTATION-FREE-GANN-RESIDUAL1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, CHARGED-UNSAT-TRANSPORT1, GANN-FREE-RESOURCES-COMPATIBILITY1, Grok 4.7 review 2026-12-19 09:47 (PROVED/EXACT model dichotomy and universal co-location ceiling A*_b), Williams–Xi TR26-378  
**Status:** PROVED/EXACT for the block-local free-oracle single-tape model. Free GANN resources (unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT, polynomial-depth global attention) and free block-local 2^{o(n)} #3-SAT oracles leave residual map-compatibility transport at most quadratic via the universal co-location machine A*_b (T ≤ 2N²/b + 2N, CM_vis ≤ 4N³/b + O(N²)). Super-quadratic (hence superpolynomial) amplification of DYNAMIC-COMPATIBILITY-OBLIGATION1 via cut-crossing transport alone is impossible when co-located local computation is free. The mathematical resource that must still scale on adversarial k-SAT in the charged model is the physical co-location or charged crossing of incompressible map information, but it is ceiling-bounded; attention represents the comparison differently but does not escape the synchronization/compatibility bottleneck for exact decision. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN only if local post-co-location computation is charged. P vs NP OPEN.  
**Review:** Literature search, construction attempt under free GANN + short MA proofs, obstacle identification via pure-function collapse and co-location ceiling, repository revision only; no unrestricted superpolynomial claim.

## 1. Literature and repository search

Fresh literature (18–19 December 2026): Williams–Xi ECCC TR26-378 construct short non-interactive Merlin-Arthur proofs for time-T space-T^{o(1)} computations (Merlin time near T, Arthur time T^{3/4+o(1)}; special case T^{3/4+o(1)} for superpolynomial T). Applications include MA protocols for 2^n-time 2^{o(n)}-space problems in 2^{(3/4+o(1))n} time, and new lower bounds breaking the quadratic time barrier for certain MA problems. Varlamov TR26-380: superlinear multiplicative formula lower bounds over F_2. Manoharan Preprints.org 202612.0693 residual compression already absorbed in TRANSPORT150. OpenAI/Anthropic October 2026 2^{o(n)} #k-SAT claims remain superpolynomial. No prior work formalizes the universal co-location ceiling for block-local free-oracle single-tape models under free GANN resources on charged permutation or EB4 residual families.

Repository controls: ETH-REFUTATION-FREE-GANN-RESIDUAL1 (with noted format and global-vs-block-local issues), Grok 4.7 2026-12-19 09:47 review proving the model dichotomy (global free #3-SAT collapses crossings to 0; block-local arbitrary oracles preserve exact T ≥ D · ℓ̄(M,q) and CM_vis bounds) and the universal co-location ceiling A*_b, pure-function universal collapse, matching upper bound, static ceiling Dh ≤ N²/8, and all prior residual transport series through 150. No intervening commit closes DYNAMIC-COMPATIBILITY-OBLIGATION1 for superpolynomial amplification under free local solves.

## 2. Free-resource model and attempted construction

Grant the free resources of GANN-FREE-RESOURCES-COMPATIBILITY1 restricted to block-local calls, plus free block-local access to claimed 2^{o(n)} #3-SAT counters and free absorption of short non-interactive MA proof verification (Arthur side) as pure functions:

- Unlimited polynomial-dimensional attention (block-local embeddings).
- Unlimited random access within blocks (no local crossing charge).
- Exact Gaussian elimination and exact 2-SAT (free within blocks).
- Polynomial-depth global attention (free multi-hop within blocks).
- Free block-local subexponential counting oracles.

**Attempted construction.** Form free attention embeddings and residual caches of left and right blocks of the ordered proper 3-CNF permutation family or STRICT-EB4-v1 residual multi-carrier occupancy supports. Use free exact 2-SAT, GE, subexponential counting, and short MA proof verification to authenticate local fragments and compute global solution counts or soft equality statistics after a single co-location sweep. Claim that the embeddings plus counting plus MA certificates decide the map-equality (hence UNSAT or residual occupancy compatibility) without residual charged transport beyond the quadratic ceiling.

## 3. Obstacles and revision

**Obstacle 1 (pure-function collapse).** Soft attention statistics, poly-dimensional embeddings, residual caches, short MA proof verifications, and outputs of block-local subexponential counters on pure functions of the input blocks are pure functions of the original ordered input and the fixed machine. By PURE-FUNCTION-UNIVERSAL-COLLAPSE1 they are jointly recoverable by free local solves and deterministic whole-run replay. They re-encode aggregates but do not certify exact equality on adversarial incompressible permutations or residual occupancy supports without retaining or re-accessing the source data across cuts.

**Obstacle 2 (universal co-location ceiling).** By the PROVED/EXACT universal co-location machine A*_b of the 2026-12-19 Grok review (Theorem on universal co-location ceiling), every language decidable by one free block-local oracle call once the full input is co-located in the right region (including all of NP and P^{#P} under free local #3-SAT, and every deterministic post-crossing residual obligation) is decided in T ≤ 2N²/b + 2N charged steps and CM_vis ≤ 4N³/b + O(N²). Super-quadratic transport amplification is impossible when co-located local computation is free. Realizing any embedding or count-based verification still requires the head to perform the co-location sweeps, but the ceiling binds the total charged cost.

**Obstacle 3 (static ceiling and matching upper bound).** Theorem 2 of CHARGED-UNSAT-TRANSPORT1 continues to bind: Dh ≤ N²/8 and Dh² ≤ N³/27 under 2h + D ≤ N. The matching upper bound realizes the quadratic/cubic orders on the family. Subexponential counting, attention, residual compression, and short MA proofs represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision in the charged model; they are absorbed into the free local solves after co-location.

**Revision.** The free resources and claimed 2^{o(n)} algorithms resolve every local fragment and pure-function residual but leave the global map-equality as the residual compatibility obligation, which is ceiling-bounded by quadratic charged steps via A*_b. The mathematical resource that must still scale is the physical co-location or charged crossing transport of the incompressible map information across the selected cuts, but it cannot force super-quadratic cost under free co-located local solves.

## 4. Residual transport under free GANN resources, short MA proofs, and co-location ceiling

On the ordered encoding of the proper 3-CNF permutation family or STRICT-EB4-v1 residual supports, every fixed correct deterministic solver A that uses the free block-local resources (including any claimed 2^{o(n)} #3-SAT counter and short MA verification) for local authentication, attention embeddings and counting still satisfies, on some diagonal UNSAT or residual-incompatible input of encoded length N,

T_A = O_A(N²), CM_phys,A = O_A(N³),

with the orders tight by the matching upper bound and the universal co-location ceiling (achieved by A*_b). This is a concrete test of whether attention, subexponential counting, residual compression, and short non-interactive proofs escape the synchronization/compatibility bottleneck or merely represent it differently: they represent it differently but do not escape it; the residual co-location transport is at most quadratic when local computation is free.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free local solvers (incl. GE, 2-SAT, 2^{o(n)} counting, MA verification) | PASS; resolve fragments and pure-function residuals; co-located free solves bound total by quadratic. |
| Attention embeddings | Absorbed into free local after co-location; still require the quadratic co-location sweeps for exact equality on incompressible maps. |
| Pure-function residuals | Universal collapse under deterministic replay. |
| Universal co-location ceiling | PROVED/EXACT; T ≤ 2N²/b + 2N, CM_vis ≤ 4N³/b + O(N²). Super-quadratic transport impossible. |
| Static ceiling | Still binds; Dh ≤ N²/8 and Dh² ≤ N³/27. |
| Matching upper bound | Realized; collapses all pure-function candidates to quadratic. |
| Synchronization/compatibility | Residual resource that must still scale, but ceiling-bounded under free local. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN only if post-co-location local computation is charged. Claimed ETH-false algorithms remain superpolynomial. |
| P vs NP | OPEN. |

No ETH, SETH, cryptographic or circuit-hardness assumption is used beyond the free block-local model. The argument is confined to the deterministic single-tape charged model with the stated free local resources. External randomness, nondeterminism, interactive proofs, or global (non-block-local) oracles would change the model and do not yield an unrestricted deterministic lower bound. Short MA proofs (Williams–Xi) are non-interactive and absorbed as pure-function verification on the co-located input.

## 6. Next named lemma

Construct a source-authenticated, decision-sensitive family in which a residual obligation is revealed only after a charged co-location sweep and whose information cannot be recovered by deterministic replay of the original input blocks alone (outside pure functions of the input and machine), even when free 2^{o(n)} counting, poly-dimensional attention, residual compression, and short MA verification are available, and in which the post-co-location local computation itself requires superpolynomial charged steps (outside free local solves), or prove that every deterministic attempt collapses under the universal co-location ceiling A*_b and free local solves. The residual map-compatibility transport under free GANN resources remains the concrete test of whether attention and subexponential counting escape the synchronization/compatibility bottleneck or merely represent it differently; the ceiling shows they do not force super-quadratic cost when local is free.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts. P vs NP OPEN.
