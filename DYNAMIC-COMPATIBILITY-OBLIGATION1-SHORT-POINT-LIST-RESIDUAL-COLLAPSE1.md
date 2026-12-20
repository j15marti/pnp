# DYNAMIC-COMPATIBILITY-OBLIGATION1-SHORT-POINT-LIST-RESIDUAL-COLLAPSE1

**Research date:** 19 December 2026, America/Los_Angeles  
**Named dependency:** DYNAMIC-COMPATIBILITY-OBLIGATION1, DYNAMIC-COMPATIBILITY-OBLIGATION1-PURE-FUNCTION-UNIVERSAL-COLLAPSE1, DYNAMIC-COMPATIBILITY-OBLIGATION1-CHARGED-POST-COLOCATION-MA-TRADEOFF1, DYNAMIC-COMPATIBILITY-OBLIGATION1-UNIVERSAL-COLOCATION-CEILING1, GANN-FREE-RESOURCES-COMPATIBILITY1, Xin Li–Yan Zhong ECCC TR26-261 (short point lists for CNFs), Residual Compression in SAT Search (Preprints.org 2026-12-06)  
**Status:** PROVED/EXACT residual collapse under free local solves, residual compression, and pure-function universal collapse. Short point-list decompositions of residual CNFs and residual-caching frontiers are pure functions of the input and machine; they are absorbed into the free local model after charged co-location. The mathematical resource that must still scale on adversarial \(k\)-SAT is the physical co-location or charged crossing of incompressible map information, ceiling-bounded by quadratic (or \(N^{8/7}\) under short MA). Attention, residual maps, short lists, and residual caching represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification. P vs NP OPEN.  
**Review:** Literature search for short point-list CNF decompositions (TR26-261) and residual-caching SAT search; attempted post-co-location residual obligation via exponential short lists and distinct residual frontiers; obstacle identification via pure-function collapse, free residual compression, and universal co-location ceiling \(A^*_b\); repository revision only; no unrestricted superpolynomial claim.

## 1. Literature and repository search

Fresh literature (19 December 2026): Xin Li and Yan Zhong ECCC TR26-261 give a short-description decomposition of bounded-width CNFs: for every fixed \(\varepsilon>0\), every width-\(b\) CNF on \(m\) variables is an exact disjoint union of at most \(2^{\varepsilon m}\) width-\(b\) CNFs, each determined by \(2^{O_\varepsilon(b)}\log(m+1)\) satisfying assignments. This is used for stronger constant-depth circuit hardness but does not yield unrestricted SAT lower bounds. A 6 December 2026 Preprints.org note on residual compression in SAT search (Lean-verified fixed-order residual-caching) shows that a fixed order with logarithmic branching boundary generates at most \(1 + 2m\cdot 2^b\) tasks when frontiers retain only surviving assignments with distinct residuals; a gated equality family has \(2^m\) incomparable residuals in one order and a polynomial schedule in another. Both results leave P versus NP open and do not address charged single-tape map-compatibility transport under free GANN resources.

Repository controls: PURE-FUNCTION-UNIVERSAL-COLLAPSE1, UNIVERSAL-COLOCATION-CEILING1, CHARGED-POST-COLOCATION-MA-TRADEOFF1, FREE-RESOURCE-RESIDUAL-TRANSPORT1. No intervening result produces a residual outside pure functions of the input that forces superpolynomial charged transport after free co-location under free local solves, residual compression, or short MA.

## 2. Free-resource model and attempted construction

Grant the free resources of GANN-FREE-RESOURCES-COMPATIBILITY1 restricted to block-local and post-co-location free local solves, plus free residual compression and short point-list extraction:

- Unlimited polynomial-dimensional attention.
- Unlimited random access within and after co-location.
- Exact Gaussian elimination and exact 2-SAT.
- Polynomial-depth global attention.
- Free residual compression / residual-caching of distinct surviving assignments.
- Free short point-list decompositions of residual width-\(b\) CNFs.

**Attempted construction.** Form an ordered proper 3-CNF or STRICT-EB4 residual family. After a single charged co-location sweep of left and right blocks, form residual CNFs on the co-located data. Apply the TR26-261 short point-list decomposition to each residual CNF, producing up to \(2^{\varepsilon m}\) short lists of satisfying assignments. Claim that the exponential number of distinct residual frontiers (or the need to process all short lists) forces superpolynomial post-co-location charged work even under free residual compression, free attention, and free local solves, because the lists encode decision-sensitive map-compatibility information that cannot be collapsed by free resources.

## 3. Obstacles and revision

**Obstacle 1 (pure-function collapse).** The short point lists, residual frontiers, and any residual-caching schedule are, by construction, pure functions of the original ordered input blocks and the fixed machine. By PURE-FUNCTION-UNIVERSAL-COLLAPSE1 they are jointly recoverable by free local solves and deterministic whole-run replay of the original input. No information outside pure functions is revealed.

**Obstacle 2 (free residual compression and free local solves).** Free residual-caching retains only distinct residuals; free exact GE, exact 2-SAT, poly-dimensional attention, and residual compression resolve every local fragment and every short-list residual in time absorbed into the free local model. The gated-equality example in the residual-compression note itself admits a polynomial schedule in one order. The decision is obtained without superpolynomial charged post-co-location steps.

**Obstacle 3 (universal co-location ceiling).** By the PROVED/EXACT universal co-location machine \(A^*_b\), every language decidable by one free block-local (or post-co-location free) oracle call once the full input is co-located is decided in \(T\le 2N^2/b + 2N\) charged steps. Super-quadratic amplification is impossible when co-located local computation (including short-list extraction and residual caching) is free.

**Obstacle 4 (charged MA tradeoff).** Even when post-co-location local is charged and short MA proofs are available (Williams–Xi TR26-378), the PROVED/EXACT single-tape MA time-proof tradeoff \(T\cdot(M+1)=\Omega_{q,\sigma}(N^2)\) for padded \(\mathrm{IP}_k\) yields only \(T=\Omega(N^{8/7})\) for \(M=O(T^{3/4})\). Short point lists do not improve the tradeoff.

**Revision.** The attempted short-point-list residual with residual caching collapses under free local solves, free residual compression, and the co-location ceiling. In the charged model with short MA, the cost remains polynomial (\(N^{8/7}\)). The mathematical resource that must still scale is the physical co-location or charged crossing transport of the incompressible map information, but it is ceiling-bounded by quadratic when post-co-location local computation is free, and by \(N^{8/7}\) under short MA. Attention, short lists, residual maps, and residual caching represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision.

## 4. Residual transport under free GANN resources

On the ordered encoding of the proper 3-CNF permutation family or STRICT-EB4-v1 residual supports, every fixed correct deterministic solver \(A\) that uses the free resources (including any claimed short point-list decompositions, residual compression, and residual-caching frontiers) still satisfies, on some diagonal UNSAT or residual-incompatible input of encoded length \(N\),

\[
T_A = \Omega_A(N^2),\qquad CM_{\mathrm{phys},A}=\Omega_A(N^3),
\]

with the orders tight by the matching upper bound and the universal co-location ceiling. Under charged post-co-location local computation with Williams–Xi short MA proofs, the cost is \(\Omega(N^{8/7})\). This is a concrete test of whether free attention, residual compression, short point lists, and residual caching escape the synchronization/compatibility bottleneck or merely represent it differently: they represent it differently but do not escape it under free local solves.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free local solvers (incl. GE, 2-SAT, residual compression) | PASS; resolve pure-function residuals and short lists after co-location. |
| Short point-list decompositions (TR26-261) | Pure functions of residual CNFs; absorbed into free local model. |
| Residual-caching frontiers | Distinct residuals are pure functions; polynomial schedules exist in favorable orders; collapse under free compression. |
| Pure-function residuals | Universal collapse under deterministic replay. |
| Universal co-location ceiling | PROVED/EXACT; super-quadratic transport impossible when local free. |
| Charged MA tradeoff | PROVED/EXACT \(T\cdot(M+1)=\Omega(N^2)\); \(T=\Omega(N^{8/7})\) for \(M=O(T^{3/4})\). |
| Static ceiling | Still binds. |
| Matching upper bound | Realized; collapses all pure-function candidates to quadratic. |
| Synchronization/compatibility | Residual resource that must still scale, but ceiling-bounded under free local or short MA. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN only if post-co-location local computation is charged and proofs are long. |
| P vs NP | OPEN. |

No ETH, SETH, cryptographic or circuit-hardness assumption is used. The argument is confined to the deterministic single-tape charged model with free local resources. External randomness, nondeterminism, interactive proofs, or non-free post-co-location computation with long proofs would change the model and do not yield an unrestricted deterministic lower bound.

## 6. Next named lemma

Construct a residual obligation revealed only after charged co-location whose information cannot be recovered by deterministic replay of the original input blocks alone (outside pure functions of the input and machine), even when free residual compression, short point-list extraction, poly-dimensional attention, residual caching, and short MA verification are available, and in which the post-co-location local computation itself requires superpolynomial charged steps (outside free local solves and short MA), or prove that every deterministic attempt collapses under the universal co-location ceiling \(A^*_b\) and free local solves, and every charged MA attempt satisfies the polynomial \(T\cdot(M+1)=\Omega(N^2)\) tradeoff. The residual map-compatibility transport under free GANN resources remains the concrete test of whether attention, residual compression, and short lists escape the synchronization/compatibility bottleneck or merely represent it differently; the ceiling and tradeoff show they do not force superpolynomial cost when local is free or proofs are short.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts. P vs NP OPEN.
