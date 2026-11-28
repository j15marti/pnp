# DYNAMIC-COMPATIBILITY-OBLIGATION1-CHOOSE-MANY-INSTANCES-RESIDUAL-COLLAPSE1

**Research date:** 28 November 2026, America/Los_Angeles  
**Named dependency:** CHARGED-UNSAT-TRANSPORT1, DYNAMIC-COMPATIBILITY-OBLIGATION1, GANN-FREE-RESOURCES-COMPATIBILITY1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, TARGETED-SAMPLER-RESIDUAL-COLLAPSE1, GIR-ATTENTION-RESIDUAL1, UNSHARDABLE-CODE-RESIDUAL-COLLAPSE1  
**Status:** PROVED/EXACT for the stated free-resource model on the ordered proper 3-CNF permutation family. Free choice among polynomially many residual-verification instances (TR26-348 choose^k_F style), combined with free GIR-style retrieval, poly-dimensional attention, exact GE, exact 2-SAT, targeted samplers and polynomial-depth global attention, collapses under free local solves, deterministic whole-run replay and the matching upper bound. The mathematical resource that must still scale on this adversarial family is the physical co-location or charged crossing transport of incompressible map information across the selected cuts. Instance choice represents residual verification differently but does not escape the synchronization/compatibility bottleneck for exact decision. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification. P vs NP OPEN.  
**Review:** Internal construction, literature search, obstacle analysis and revision only; no unrestricted superpolynomial claim.

## 1. Literature and repository search

Fresh ECCC inspection (28 November 2026): TR26-348 (Chukhin–Kulikov–Mihajlin–Smal Solving One of Many Instances Is Almost as Hard as Solving One) proves that for every Boolean function \(F\) on \(n\)-bit inputs and every \(k\le 2^n\), the deterministic communication complexity satisfies \(\mathrm{CC}(\mathrm{choose}^k_F)\ge\mathrm{CC}(F)-O(\log k+\log n)\), with the analogous additive loss for formula depth; this resolves the Dinur–Meir conjectures and improves the prior square-root loss of Feder–Kushilevitz–Naor–Nisan. The result also strengthens dense-core hard-subset bounds for \(U_m\diamond\mathrm{KW}_g\). TR26-350 (optimal two-source extractors), TR26-349 (approximate counting and APC1/APX1), TR26-347 (GIR elementary ETH refutation), TR26-345 (targeted samplers), TR26-338 (unshardable codes) and TR26-344 (complex-analytic Gap Hamming) remain the most recent interactive, retrieval, coding and hardness primitives. No recent report addresses single-tape crossing sequences, charged cumulative memory on SAT families, free-resource attention models, choose-many residual verification under charged locality, or dynamic post-transport obligations after static equality transport.

Organization-scoped searches on OpenAI, Anthropic, Google Research, DeepMind, and xAI-org continue to yield ETH-refuting \(2^{o(n)}\) #k-SAT claims with Lean formalizations, VP\(\ne\)VNP arithmetic results, neural SAT solvers, and graph-attention models, but none treat the charged single-tape model, Hartmanis-style equality constructions, free poly-dim attention residual bottlenecks, choose-many residual recovery under charged locality, or synchronization/compatibility transport under free GANN resources. Hartmanis 1968 remains the classical quadratic barrier for separated equality constructions. Beame–Kornerup cumulative memory supplies general context only. Prior residual collapses (targeted samplers, GIR, unshardable codes, complex-analytic factorization, multi-party dissemination, algebraic permanent, tree-code interactive, frustrated synchronization) show free primitives re-encode comparison but do not escape physical co-location.

Repository controls recover pure-function universal collapse, all prior residual collapses listed above, matching upper bound (eq. 41), and static ceiling Theorem 2 unchanged. No intervening commit closes DYNAMIC-COMPATIBILITY-OBLIGATION1.

## 2. Free-resource model and attempted construction

Grant the free resources of GANN-FREE-RESOURCES-COMPATIBILITY1 on any poly-size instance of the charged family:

- Unlimited polynomial-dimensional attention: any poly(N)-dimensional queries and keys, enabling free extraction of any poly-bit aggregate statistics or embeddings.
- Unlimited random access: equivalent to multi-tape or RAM access with no local crossing charge for reads inside a block.
- Exact Gaussian elimination: free solution of any linear system over GF(2) of poly size.
- Exact 2-SAT: free decision and witness extraction for any binary-clause formula (Horn, dual-Horn, implication graphs).
- Polynomial-depth global attention: free global all-pairs or multi-hop aggregation up to poly depth.
- Free GIR-style address assignment and short public hint (TR26-347 style).
- Free linear (\(\ell, s\))-unshardable codes with constant locality (TR26-338 style).
- Free targeted samplers (TR26-345 style).
- Free instance choice (TR26-348 style): given polynomially many candidate residual-verification predicates (e.g., equality checks on distinct map-difference supports, soft-comparison embeddings, or local authentication challenges), a free choose^k_F solver may select any one index \(i\) and correctly evaluate the corresponding predicate \(F(x_i,y_i)\), paying only an additive \(O(\log k+\log N)\) communication or depth overhead relative to a single-instance solver.

**Attempted construction.** After a charged crossing of a selected cut in the ordered encoding \(I_{\pi,\sigma}=L_\pi M_r R_\sigma\) of the proper 3-CNF permutation family, form free attention embeddings or GIR local views of residual map-difference components. Present polynomially many candidate residual predicates to a free choose^k_F solver. Claim that the ability to select any one successful residual check (amplified by free targeted samplers and authenticated by free exact 2-SAT/GE) certifies exact map equality (hence UNSAT on the diagonal) without additional charged crossings, or that the logarithmic overhead of instance selection forces an independent residual obligation outside pure functions of the input that escapes the synchronization bottleneck or reduces the asymptotic charged transport cost.

## 3. Obstacles and revision

**Obstacle 1 (pure-function collapse of choose-many residual).** The complete configuration at the crossing, any attention embedding, GIR hint, unshardable codeword, targeted-sampler seed, the list of candidate residual predicates, the chosen index \(i\), and the evaluated predicate value are pure functions of the original ordered input blocks \(L_\pi, R_\sigma\) and the fixed deterministic machine A. By PURE-FUNCTION-UNIVERSAL-COLLAPSE1 and prior post-crossing residual collapses (including targeted-sampler, GIR-attention, unshardable-code and complex-analytic factorization), the entire choose-many residual is jointly recoverable by free local solves and deterministic whole-run replay within a single authentication-and-comparison pass. No information outside the original input and A is introduced; the free choice of index is an efficiently computable function of the residual bits already determined by the blocks. Instance selection re-encodes existing map information; it does not create new information outside pure functions. The additive logarithmic communication loss of TR26-348 is external to the charged single-tape model and does not reduce the asymptotic length of the incompressible residual that must be transported.

**Obstacle 2 (charged transport of residual symbols).** Realizing the local recovery, index selection, or verification of the chosen residual component still requires the head (or message) to transport the residual map-difference information (or the embeddings and sample points that encode it) across the cut. Because the maps are incompressible, the information length remains \(\Theta(r)\) (or \(\Theta(N)\) in the encoding) in the worst case; the number of crossings needed to deliver or verify the residual is asymptotically the same as the classical argument of CHARGED-UNSAT-TRANSPORT1. Free instance choice improves the flexibility of residual verification but does not eliminate the need to co-locate or transport the incompressible information. Free random access removes only local charge. Constant-locality unshardable recovery, GIR local reads and targeted sampling reduce the number of symbols read locally but do not reduce the asymptotic charged transport of the global residual map across the cut.

**Obstacle 3 (static ceiling and matching upper bound).** Theorem 2 continues to bind: \(Dh\le N^2/8\) and \(Dh^2\le N^3/27\). The matching upper bound (eq. 41) realizes the quadratic/cubic orders on the family by authenticating and comparing the maps in one pass. Choose-many residual encodings do not force additional independent work beyond what is already paid; they re-encode the comparison differently.

**Revision.** The free resources resolve every local fragment and every pure-function choose-many residual, but leave the global map-equality as the residual compatibility obligation. Attention (including GIR), unshardable codes, complex-analytic tools, multi-party dissemination, tree-code interactive recovery, adaptive challenges, free permanent evaluation, targeted samplers and free instance choice represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision on adversarial maps. The mathematical resource that must still scale is the physical co-location or charged crossing transport of the incompressible map information across the selected cuts. Logarithmic overheads from communication-complexity direct-sum relaxations do not transfer to a free Boolean transport primitive under charged locality.

## 4. Residual transport under free GANN resources

On the ordered encoding of the proper 3-CNF permutation family, every fixed correct deterministic solver A that uses the free resources for local authentication, attention embeddings, GIR retrieval, unshardable-code residual recovery, complex-analytic factorization probes, multi-party dissemination, tree-code recovery, adaptive map challenges, free algebraic circuit / permanent evaluation, targeted-sampler residual error reduction and choose-many residual verification still satisfies, on some diagonal UNSAT input of encoded length N,

\[
T_A = \Omega_A(N^2), \qquad CM_{\mathrm{phys},A} = \Omega_A(N^3), \qquad CM_{\mathrm{min},A} = \Omega_A(N^3).
\]

The orders are tight by the matching upper bound. This remains a concrete test of whether attention escapes the synchronization/compatibility bottleneck or merely represents it differently: it represents it differently but does not escape it.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free local solvers / GIR / attention / unshardable codes / targeted samplers / choose-many | PASS; resolve fragments and pure-function residuals without collapsing residual transport. |
| Choose-many residual | Collapses under deterministic whole-run replay and still requires charged transport of residual symbols. |
| Pure-function residuals | Universal collapse under deterministic replay. |
| Static ceiling | Still binds; Dh ≤ N²/8 and Dh² ≤ N³/27. |
| Matching upper bound | Realized; collapses all pure-function candidates. |
| Synchronization/compatibility | Residual resource that must still scale. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN. |
| P vs NP | OPEN. VP ≠ VNP (if accepted), unshardable codes, GIR, targeted samplers, choose-many bounds and ETH-refuting claims do not settle Boolean P vs NP. |

No ETH, SETH, cryptographic or circuit-hardness assumption is used. The argument is confined to the deterministic single-tape charged model with the stated free local resources. External randomness, nondeterminism, or oracles would change the model and do not yield an unrestricted deterministic lower bound. Recent ETH-refuting claims (TR26-347), explicit tree codes, targeted samplers (TR26-345), choose-many near-hardness (TR26-348), algebraic VP \(\ne\) VNP results, unshardable codes (TR26-338), complex-analytic bounds (TR26-344) and multi-party resilience (TR26-334) are compatible: free primitives collapse local retrieval/computation and re-encode comparison but leave charged transport intact.

## 6. Next named lemma

Construct a source-authenticated, decision-sensitive family in which a residual obligation is revealed only after a charged crossing and whose information cannot be recovered by deterministic replay of the original input blocks alone (outside pure functions of the input and machine), or prove that every deterministic attempt collapses under paid joint preprocessing and free local solves. The residual map-compatibility transport under free GANN resources remains the concrete test of whether attention escapes the synchronization/compatibility bottleneck or merely represents it differently.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts.
