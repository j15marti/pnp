# DYNAMIC-COMPATIBILITY-OBLIGATION1-EB4-FREE-GANN-OCCUPANCY-RESIDUAL1

**Research date:** 30 November 2026, America/Los_Angeles  
**Named dependency:** RT01 (strict signed E4/B4 NP-completeness), DYNAMIC-COMPATIBILITY-OBLIGATION1, GANN-FREE-RESOURCES-COMPATIBILITY1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, CHARGED-UNSAT-TRANSPORT1  
**Status:** PROVED/EXACT for the stated free-resource model on the signed four-port E/B feasibility problem. Unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT and polynomial-depth global attention leave the residual occupancy-map compatibility transport intact. The mathematical resource that must still scale on adversarial E/B instances (and thus on adversarial k-SAT via the RT01 reduction) is the physical co-location or charged crossing transport of incompressible residual configuration maps for the integer occupancy constraints. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification. P vs NP OPEN.  
**Review:** Internal construction; literature and repository search performed; obstacles identified and residual isolated. No unrestricted superpolynomial claim.

## 1. Literature and repository search

Literature confirms the NP-completeness of the decision problem: Schaefer's dichotomy and Holant/#CSP results place mixed equality and exactly-two (EO/balance) signatures outside the tractable cases once the graph is unrestricted (see Cai-Lu-Xia Holant dichotomies; RT01 explicit reduction from 3SAT via NAE4 gadgets). Pure equality networks with signed edges reduce to linear equations over GF(2) and are solvable by Gaussian elimination / union-find with parity in polynomial time. Exact 2-SAT captures the bijunctive projections. Integer occupancy (sum of four bits exactly two) is the nonlinear residual.

Repository: RT01 supplies the constructive reduction and the affine-closure stagnation family (local affine hulls of B4 do not force source equations). DIRECTIVE.md pins the common target. Prior DYNAMIC-COMPATIBILITY documents establish that free GANN resources collapse pure-function residuals and leave map-compatibility transport. Issue #328 contains recent certificates on joint (E,t) counting and rare-grid NO optima, none of which close the residual under free resources.

## 2. Free-resource model

Grant the GANN the following resources for free on any signed E/B network of encoded length N:
- Unlimited polynomial-dimensional attention (any poly(N) heads/dimensions for local pattern matching or soft global aggregation).
- Unlimited random access to the native encoding and all intermediate certified structures.
- Exact Gaussian elimination (arbitrary dense or sparse linear algebra over GF(2) or rationals, polynomial bit cost charged only for the matrix size).
- Exact 2-SAT (any bijunctive subsystem solved exactly).
- Polynomial-depth global attention (arbitrary poly-depth message passing or transformer layers).

All discovery, verification, intermediate representation size, witness reconstruction, peak space and cumulative memory remain charged inside a fixed polynomial; free means these primitives themselves do not count against the polynomial bound.

## 3. Collapse of equality and bijunctive residuals

Signed edges and E4 vertices generate a system of linear equations over GF(2) on the port bits (x_p XOR x_q = s, and all four ports of an E equal). Free exact GE solves this system completely: the solution space is an affine subspace, free variables are identified, and forced equalities/parities are propagated. Any residual that is a pure function of the original input collapses under free local solves and deterministic whole-run replay (PURE-FUNCTION-UNIVERSAL-COLLAPSE1).

Any projection of the B4 constraints onto a pair of ports that happens to be bijunctive is captured by free exact 2-SAT. Attention can locate candidate local configurations (the six weight-two vectors) and propose soft matchings, but cannot certify global integer-sum consistency without transporting the residual maps.

## 4. Residual occupancy-map compatibility

After free GE has fixed the affine quotient, each remaining B4 vertex imposes that the integer sum of its four (now partially constrained) port bits equals exactly two. Because the ports may share residual free variables or be linked through the solved equality components, the admissible local occupancy patterns become residual configuration maps that must be compatible across the graph.

These maps are not pure functions of the input alone once the affine part is quotiented: their joint feasibility depends on the simultaneous satisfaction of multiple integer constraints whose supports overlap. Free attention can compute local scores or approximate global densities, but the exact compatibility of incompressible residual maps across cuts requires either physical co-location of the maps or charged transport of their descriptions. The matching upper bound (enumeration of residual free variables after GE) is exponential in the residual dimension; free resources do not reduce that dimension on the RT01 stagnation family or on adversarial instances obtained by the reduction.

Thus the mathematical resource that must still scale is the residual map-compatibility transport of the occupancy configurations.

## 5. Obstacles and revision

Obstacle: free matching or flow algorithms might appear to solve pure balance instances. Revision: pure balance (all B, no E) is already hard (EO counting is #P-hard; decision remains NP-complete by the reduction), and free GE does not eliminate the residual when E gadgets only copy values. Obstacle: holographic algorithms or spectral methods. Revision: they collapse under the free-resource model exactly as in prior spectral-cut residual documents; the integer constraint is not a linear or low-rank signature after the affine quotient. Obstacle: the RT01 affine stagnation shows local hulls do not force equations; the residual is precisely the global occupancy compatibility that survives that stagnation.

No free resource listed above produces a certified aggregate contraction of a polynomially bounded potential that decides every instance. The common target in DIRECTIVE.md remains OPEN.

## 6. Scope and next obligation

Scope: free GANN resources as listed; signed strict E4/B4 model of RT01; residual after exact affine closure. No claim that the residual is superpolynomial on all instances, nor any unrestricted P 
eq NP statement. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for amplification.

Next: construct an explicit adversarial family of E/B networks in which the residual occupancy dimension after free GE is 	heta(N) and the map compatibility is incompressible, or show a poly-time contraction under a richer free set. P vs NP OPEN.
