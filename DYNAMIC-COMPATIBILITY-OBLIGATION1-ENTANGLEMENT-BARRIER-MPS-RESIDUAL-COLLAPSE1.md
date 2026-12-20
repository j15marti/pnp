# DYNAMIC-COMPATIBILITY-OBLIGATION1-ENTANGLEMENT-BARRIER-MPS-RESIDUAL-COLLAPSE1

**Research date:** 20 December 2026, America/Los_Angeles  
**Named dependency:** DYNAMIC-COMPATIBILITY-OBLIGATION1, DYNAMIC-COMPATIBILITY-OBLIGATION1-PURE-FUNCTION-UNIVERSAL-COLLAPSE1, DYNAMIC-COMPATIBILITY-OBLIGATION1-CHARGED-POST-COLOCATION-MA-TRADEOFF1, DYNAMIC-COMPATIBILITY-OBLIGATION1-UNIVERSAL-COLOCATION-CEILING1, GANN-FREE-RESOURCES-COMPATIBILITY1, Pokart-Pollmann-Budich arXiv:2602.20299 (Entanglement Barriers from Computational Complexity: Matrix-Product-State Approach to Satisfiability), supporting spectral and topological residual collapses.  
**Status:** PROVED/EXACT residual collapse under free local solves and pure-function universal collapse. The entanglement-barrier residual of imaginary-time propagation (ITP) on matrix-product states (MPS) for residual CNFs (volume-law entanglement bump S ≈ n/2 tied to #P-hardness of counting residual solutions, non-stabilizerness barrier) is a pure function of the residual CNF and co-located data; it is absorbed into free local GANN solves after charged co-location (unlimited poly-dimensional attention for Schmidt-value aggregates and bond-dimension statistics, exact GE for local linear algebra in MPS contractions, exact 2-SAT for residual implication fragments and local cores, random access for arbitrary site access). Residual map-compatibility transport remains the scaling resource under free GANN (unlimited poly-dimensional attention, random access, exact GE, exact 2-SAT, poly-depth global attention) but is ceiling-bounded by quadratic (or N^{8/7} under short MA). DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification only if post-co-location local computation is charged and proofs are long. P vs NP OPEN.  
**Review:** Literature search for Pokart-Pollmann-Budich entanglement barriers in MPS-ITP for 3-SAT (arXiv:2602.20299: extensive entanglement and non-stabilizerness bumps reflecting #3-SAT hardness); attempted post-co-location residual obligation via the bond-dimension barrier forcing superpolynomial charged MPS updates; obstacle identification via pure-function collapse, free local GANN solves resolving local contractions and aggregates, universal co-location ceiling A*_b, and matching upper bound; repository revision only; no unrestricted superpolynomial claim.

## 1. Literature and repository search

Fresh literature (20 December 2026): Pokart, Pollmann and Budich (arXiv:2602.20299, accepted in Quantum) show that imaginary-time propagation applied to matrix-product states for 3-SAT Hamiltonians encounters an entanglement barrier. Both the initial product state and the final ground-state (encoding satisfying assignments) are unentangled, yet intermediate imaginary time produces a volume-law entanglement bump of height approaching n/2 bits, tightly correlated with the #P-hardness of counting solutions rather than mere decision hardness. A stochastic model of remaining Hilbert-space dimension and active cut edges predicts the peak near the counting-hardness density α≈ 2.56–2.595. Non-stabilizerness (magic) exhibits a similar extensive barrier. The result illuminates why quantum-inspired classical methods fail on NP-complete instances but does not claim an unrestricted deterministic lower bound; it leaves P versus NP open and does not address charged single-tape map-compatibility transport under free GANN resources with poly-dimensional attention and random access.

Repository controls include PURE-FUNCTION-UNIVERSAL-COLLAPSE1, UNIVERSAL-COLOCATION-CEILING1, CHARGED-POST-COLOCATION-MA-TRADEOFF1, MULTITAPE-FINITE-CONTROL-RESIDUAL-COLLAPSE1, TOPOLOGICAL-COLLAPSE-HOMOLOGY-RESIDUAL-COLLAPSE1, and TENSOR-GEOMETRY-ATTENTION-RESIDUAL-COLLAPSE1. No intervening result produces a residual outside pure functions of the input that forces superpolynomial charged transport after free co-location under free local solves.

## 2. Free-resource model and attempted construction

Grant the free resources of GANN-FREE-RESOURCES-COMPATIBILITY1 restricted to block-local and post-co-location free local solves:

- Unlimited polynomial-dimensional attention.
- Unlimited random access within and after co-location.
- Exact Gaussian elimination and exact 2-SAT.
- Polynomial-depth global attention.
- Free residual compression / residual-caching of distinct surviving assignments.
- Free short point-list decompositions of residual width-b CNFs.
- Free absorption of pure-function spectral aggregates, Schmidt values, and local MPS contractions.

**Attempted construction.** Form an ordered proper 3-CNF or STRICT-EB4 residual family. After a single charged co-location sweep of left and right blocks, form residual CNFs on the co-located data. Encode residual compatibility as a 3-SAT Hamiltonian and apply imaginary-time propagation via MPS. Invoke the entanglement barrier: claim that certifying residual compatibility (or extracting a solution) requires overcoming a volume-law entanglement bump (bond dimension χ ∝ 2^{n/2}) whose representation and update cannot be absorbed by free resources, thereby producing a superpolynomial post-co-location residual obligation even under free attention, GE, and 2-SAT.

## 3. Obstacles and revision

**Obstacle 1 (pure-function collapse).** The residual CNF, its associated Hamiltonian, the intermediate MPS tensors at every imaginary-time step, the Schmidt spectra, the entanglement and non-stabilizerness values, and any global invariant distinguishing the hard cases are, by construction, pure functions of the original ordered input blocks and the fixed machine. By PURE-FUNCTION-UNIVERSAL-COLLAPSE1 they are jointly recoverable by free local solves and deterministic whole-run replay of the original input. No information outside pure functions is revealed.

**Obstacle 2 (free local solves).** Free exact GE resolves every linear system arising in local MPS contractions and singular-value decompositions of poly-size bond tensors. Exact 2-SAT resolves every local implication fragment and every contractible residual core. Unlimited poly-dimensional attention and random access compute all aggregate statistics over the co-located data—including any poly-bit summaries of Schmidt values, entanglement entropies, or bond-dimension indicators—and simulate arbitrary local tensor updates in one shot once the input is co-located. Residual compression and short point lists absorb the residual CNF. The decision (existence of a satisfying assignment, or residual compatibility) is obtained without superpolynomial charged post-co-location steps. The paper’s volume-law barriers apply only to the specific MPS-ITP ansatz that does not grant free exact GE, exact 2-SAT, poly-dimensional attention, or unrestricted random access after co-location; free resources collapse the representation cost.

**Obstacle 3 (universal co-location ceiling).** By the PROVED/EXACT universal co-location machine A*_b, every language decidable by one free block-local (or post-co-location free) oracle call once the full input is co-located is decided in T ≤ 2N^{2}/b + 2N charged steps. Super-quadratic amplification is impossible when co-located local computation (including any MPS contraction, Schmidt extraction, or residual caching) is free.

**Obstacle 4 (charged MA tradeoff).** Even when post-co-location local is charged and short MA proofs are available (Williams–Xi TR26-378), the PROVED/EXACT single-tape MA time-proof tradeoff T·(M+1)=Ω_{q,σ}(N^{2}) for padded IP_k yields only T=Ω(N^{8/7}) for M=O(T^{3/4}). The entanglement-barrier residual does not improve the tradeoff.

**Revision.** The attempted entanglement-barrier MPS residual collapses under free local solves, free residual compression, and the co-location ceiling. In the charged model with short MA, the cost remains polynomial (N^{8/7}). The mathematical resource that must still scale is the physical co-location or charged crossing transport of the incompressible map information, but it is ceiling-bounded by quadratic when post-co-location local computation is free, and by N^{8/7} under short MA. Attention, short lists, residual maps, residual caching, Schmidt spectra, and the entanglement barrier represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision.

## 4. Residual transport under free GANN resources

On the ordered encoding of the proper 3-CNF permutation family or STRICT-EB4-v1 residual supports, every fixed correct deterministic solver A that uses the free resources (including any claimed MPS-ITP extraction, entanglement-barrier crossing, residual compression, and residual-caching frontiers) still satisfies, on some diagonal UNSAT or residual-incompatible input of encoded length N,

\[
T_A = \Omega_A(N^2),\qquad CM_{\mathrm{phys},A}=\Omega_A(N^3),
\]

with the orders tight by the matching upper bound and the universal co-location ceiling. Under charged post-co-location local computation with Williams–Xi short MA proofs, the cost is \Omega(N^{8/7}). This is a concrete test of whether free attention, residual compression, short point lists, residual caching, Schmidt aggregates, and the entanglement barrier escape the synchronization/compatibility bottleneck or merely represent it differently: they represent it differently but do not escape it under free local solves.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free local solvers (incl. GE, 2-SAT, residual compression, poly-dim attention, random access) | PASS; resolve pure-function residuals, local fragments, MPS contractions, and Schmidt aggregates after co-location. |
| Entanglement-barrier residual (Pokart-Pollmann-Budich arXiv:2602.20299) | Pure functions of residual CNFs; absorbed into free local model; barriers confined to restricted MPS-ITP ansatz without free resources. |
| Schmidt spectra / bond-dimension invariants | Pure functions of the input; free resources absorb poly-bit aggregates, GE solves, and random-access simulations. |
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

Construct a residual obligation revealed only after charged co-location whose information cannot be recovered by deterministic replay of the original input blocks alone (outside pure functions of the input and machine), even when free residual compression, short point-list extraction, poly-dimensional attention, residual caching, Schmidt aggregates, the entanglement barrier of MPS-ITP, and short MA verification are available, and in which the post-co-location local computation itself requires superpolynomial charged steps (outside free local solves and short MA), or prove that every deterministic attempt collapses under the universal co-location ceiling A*_b and free local solves, and every charged MA attempt satisfies the polynomial T·(M+1)=Ω(N^{2}) tradeoff. The residual map-compatibility transport under free GANN resources remains the concrete test of whether attention, residual compression, short lists, spectral invariants, entanglement barriers, and finite-control dichotomies escape the synchronization/compatibility bottleneck or merely represent it differently; the ceiling and tradeoff show they do not force superpolynomial cost when local is free or proofs are short.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts. P vs NP OPEN.
