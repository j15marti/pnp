# DYNAMIC-COMPATIBILITY-OBLIGATION1-MULTITAPE-FINITE-CONTROL-RESIDUAL-COLLAPSE1

**Research date:** 19 December 2026, America/Los_Angeles  
**Named dependency:** DYNAMIC-COMPATIBILITY-OBLIGATION1, DYNAMIC-COMPATIBILITY-OBLIGATION1-PURE-FUNCTION-UNIVERSAL-COLLAPSE1, DYNAMIC-COMPATIBILITY-OBLIGATION1-CHARGED-POST-COLOCATION-MA-TRADEOFF1, DYNAMIC-COMPATIBILITY-OBLIGATION1-UNIVERSAL-COLOCATION-CEILING1, GANN-FREE-RESOURCES-COMPATIBILITY1, Liu hexagon:2612.03277v1 (Time and finite control for 3-SAT on multitape Turing machines), Zhou arXiv:2611.38525 (Asymptotic spectral geometry and the complexity of tensors), Yianni-Allahyar arXiv:2611.30887  
**Status:** PROVED/EXACT residual collapse under free local solves and pure-function universal collapse. The multitape finite-control residual (superlinear recognition time for tagged-permutation encodings of binary 3-SAT under limited finite control S on multitape machines, derived via spectral tensor geometry) is a pure function of the residual CNF and co-located data; it is absorbed into free local GANN solves after charged co-location (unlimited poly-dimensional attention for spectral aggregates and multi-head simulations, exact GE for linear systems in tensor geometry, exact 2-SAT for local fragments and implication graphs, random access for arbitrary tape access). Residual map-compatibility transport remains the scaling resource under free GANN (unlimited poly-dimensional attention, random access, exact GE, exact 2-SAT, poly-depth global attention) but is ceiling-bounded by quadratic (or N^{8/7} under short MA). DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification only if post-co-location local computation is charged and proofs are long. P vs NP OPEN.  
**Review:** Literature search for Liu multitape finite-control lower bound (hexagon:2612.03277v1: Ω(M (1 + log M / S)^c) for binary 3-SAT via tagged permutations and spectral tensor geometry) and supporting Zhou asymptotic spectral geometry; attempted post-co-location residual obligation via the finite-control deficit forcing superlinear multi-head transport; obstacle identification via pure-function collapse, free local GANN solves resolving spectral linear algebra, multi-head simulations and residual compression, universal co-location ceiling A*_b, and matching upper bound; repository revision only; no unrestricted superpolynomial claim.

## 1. Literature and repository search

Fresh literature (19 December 2026): Liu hexagon:2612.03277v1 proves a superlinear time lower bound for binary 3-SAT on deterministic multitape Turing machines. With S ≥ 1 bits of finite control, satisfiable and unsatisfiable inputs of length M each require worst-case time Ω(M (1 + log M / S)^c) for an absolute c > 0. The bound holds with several heads per tape, length-dependent transition rules, and advice; it also bounds the total length of accepting computations for nondeterministic recognition of unsatisfiability. The proof encodes tagged permutations by 3-CNF formulas and bounds their recognition time using spectral tensor geometry. Supporting work includes Zhou arXiv:2611.38525 on asymptotic spectral geometry of tensors (tagged-permutation tensors, network lower bounds from list distinctness, selector contractions for encoded satisfiability) and Yianni-Allahyar arXiv:2611.30887 on circuit lower bounds for binary-encoded 3-SAT. The argument is non-relativizing in the multitape model and leaves P versus NP open; it does not address charged single-tape map-compatibility transport under free GANN resources with poly-dimensional attention and random access.

Williams-Xi TR26-378 provides short non-interactive MA proofs for time-space computations. Repository controls include PURE-FUNCTION-UNIVERSAL-COLLAPSE1, UNIVERSAL-COLOCATION-CEILING1, CHARGED-POST-COLOCATION-MA-TRADEOFF1, TOPOLOGICAL-COLLAPSE-HOMOLOGY-RESIDUAL-COLLAPSE1, and ALGEBRAIC-PERMANENT-RESIDUAL-COLLAPSE1. No intervening result produces a residual outside pure functions of the input that forces superpolynomial charged transport after free co-location under free local solves.

## 2. Free-resource model and attempted construction

Grant the free resources of GANN-FREE-RESOURCES-COMPATIBILITY1 restricted to block-local and post-co-location free local solves:

- Unlimited polynomial-dimensional attention.
- Unlimited random access within and after co-location.
- Exact Gaussian elimination and exact 2-SAT.
- Polynomial-depth global attention.
- Free residual compression / residual-caching of distinct surviving assignments.
- Free short point-list decompositions of residual width-b CNFs.
- Free absorption of pure-function spectral aggregates, tagged-permutation tensors, and multi-head simulation traces.

**Attempted construction.** Form an ordered proper 3-CNF or STRICT-EB4 residual family. After a single charged co-location sweep of left and right blocks, form residual CNFs on the co-located data. Encode residual compatibility as tagged-permutation recognition under the Liu spectral-tensor encoding. Invoke the multitape finite-control lower bound: claim that certifying residual compatibility (or unsatisfiability) on instances requiring the superlinear multi-head spectral checks with limited finite control S forces either exhaustive charged multi-head transport scaling as Ω(M (1 + log M / S)^c) (superlinear post-co-location steps) or computation of spectral tensor invariants that cannot be absorbed by free resources, thereby producing a superpolynomial post-co-location residual obligation even under free attention, GE, and 2-SAT.

## 3. Obstacles and revision

**Obstacle 1 (pure-function collapse).** The residual CNF, its tagged-permutation encoding, its spectral tensor, the multi-head simulation traces, the finite-control deficit certificates, and any global invariant distinguishing the hard cases are, by construction, pure functions of the original ordered input blocks and the fixed machine. By PURE-FUNCTION-UNIVERSAL-COLLAPSE1 they are jointly recoverable by free local solves and deterministic whole-run replay of the original input. No information outside pure functions is revealed.

**Obstacle 2 (free local solves).** Free exact GE resolves every linear system arising in the spectral tensor geometry and selector contractions of poly-size local pieces. Exact 2-SAT resolves every local implication fragment and every contractible component. Unlimited poly-dimensional attention and random access compute all aggregate statistics over the co-located data—including any poly-bit summaries of spectral values, multi-head position correlations, or tagged-permutation indicators—and simulate arbitrary numbers of heads and finite-control states in one shot once the input is co-located. Residual compression and short point lists absorb the residual CNF. The decision (existence of a satisfying assignment, or residual compatibility) is obtained without superlinear charged post-co-location steps. The paper’s superlinear lower bounds apply only in multitape models with limited finite control that do not grant free exact GE, exact 2-SAT, poly-dimensional attention, or unrestricted random access after co-location.

**Obstacle 3 (universal co-location ceiling).** By the PROVED/EXACT universal co-location machine A*_b, every language decidable by one free block-local (or post-co-location free) oracle call once the full input is co-located is decided in T ≤ 2N^{2}/b + 2N charged steps. Super-quadratic amplification is impossible when co-located local computation (including any spectral extraction, multi-head simulation, or residual caching) is free.

**Obstacle 4 (charged MA tradeoff).** Even when post-co-location local is charged and short MA proofs are available (Williams–Xi TR26-378), the PROVED/EXACT single-tape MA time-proof tradeoff T·(M+1)=Ω_{q,σ}(N^{2}) for padded IP_k yields only T=Ω(N^{8/7}) for M=O(T^{3/4}). The multitape finite-control residual does not improve the tradeoff.

**Revision.** The attempted multitape finite-control residual collapses under free local solves, free residual compression, and the co-location ceiling. In the charged model with short MA, the cost remains polynomial (N^{8/7}). The mathematical resource that must still scale is the physical co-location or charged crossing transport of the incompressible map information, but it is ceiling-bounded by quadratic when post-co-location local computation is free, and by N^{8/7} under short MA. Attention, short lists, residual maps, residual caching, spectral tensor invariants, and the finite-control multi-head dichotomy represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision.

## 4. Residual transport under free GANN resources

On the ordered encoding of the proper 3-CNF permutation family or STRICT-EB4-v1 residual supports, every fixed correct deterministic solver A that uses the free resources (including any claimed multitape finite-control extraction, spectral tensor geometry, residual compression, and residual-caching frontiers) still satisfies, on some diagonal UNSAT or residual-incompatible input of encoded length N,

\[
T_A = \Omega_A(N^2),\qquad CM_{\mathrm{phys},A}=\Omega_A(N^3),
\]

with the orders tight by the matching upper bound and the universal co-location ceiling. Under charged post-co-location local computation with Williams–Xi short MA proofs, the cost is \Omega(N^{8/7}). This is a concrete test of whether free attention, residual compression, short point lists, residual caching, spectral tensor invariants, and the finite-control multi-head dichotomy escape the synchronization/compatibility bottleneck or merely represent it differently: they represent it differently but do not escape it under free local solves.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free local solvers (incl. GE, 2-SAT, residual compression, poly-dim attention, random access) | PASS; resolve pure-function residuals, local fragments, spectral linear algebra, and multi-head simulations after co-location. |
| Multitape finite-control residual (Liu hexagon:2612.03277v1) | Pure functions of residual CNFs; absorbed into free local model; lower bounds confined to limited-control multitape models without free resources. |
| Spectral tensor / tagged-permutation invariants | Pure functions of the input; free resources absorb poly-bit aggregates, GE solves, and random-access simulations. |
| Residual-caching frontiers | Distinct residuals are pure functions; polynomial schedules exist in favorable orders; collapse under free compression. |
| Pure-function residuals | Universal collapse under deterministic replay. |
| Universal co-location ceiling | PROVED/EXACT; super-quadratic transport impossible when local free. |
| Charged MA tradeoff | PROVED/EXACT T·(M+1)=Ω(N^{2}); T=Ω(N^{8/7}) for M=O(T^{3/4}). |
| Static ceiling | Still binds. |
| Matching upper bound | Realized; collapses all pure-function candidates to quadratic. |
| Synchronization/compatibility | Residual resource that must still scale, but ceiling-bounded under free local or short MA. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN only if post-co-location local computation is charged and proofs are long. |
| P vs NP | OPEN. |

No ETH, SETH, cryptographic or circuit-hardness assumption is used. The argument is confined to the deterministic single-tape charged model with free local resources. External randomness, nondeterminism, interactive proofs, or non-free post-co-location computation with long proofs would change the model and do not yield an unrestricted deterministic lower bound.

## 6. Next named lemma

Construct a residual obligation revealed only after charged co-location whose information cannot be recovered by deterministic replay of the original input blocks alone (outside pure functions of the input and machine), even when free residual compression, short point-list extraction, poly-dimensional attention, residual caching, spectral tensor invariants, the multitape finite-control dichotomy, and short MA verification are available, and in which the post-co-location local computation itself requires superpolynomial charged steps (outside free local solves and short MA), or prove that every deterministic attempt collapses under the universal co-location ceiling A*_b and free local solves, and every charged MA attempt satisfies the polynomial T·(M+1)=Ω(N^{2}) tradeoff. The residual map-compatibility transport under free GANN resources remains the concrete test of whether attention, residual compression, short lists, spectral invariants, and finite-control dichotomies escape the synchronization/compatibility bottleneck or merely represent it differently; the ceiling and tradeoff show they do not force superpolynomial cost when local is free or proofs are short.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts. P vs NP OPEN.
