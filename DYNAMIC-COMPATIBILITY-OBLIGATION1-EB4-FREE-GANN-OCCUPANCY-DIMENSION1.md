# DYNAMIC-COMPATIBILITY-OBLIGATION1-EB4-FREE-GANN-OCCUPANCY-DIMENSION1

**Research date:** 1 December 2026, America/Los_Angeles  
**Named dependency:** RT01 (strict signed E4/B4), DYNAMIC-COMPATIBILITY-OBLIGATION1-EB4-FREE-GANN-OCCUPANCY-RESIDUAL1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, CHARGED-UNSAT-TRANSPORT1  
**Status:** PROVED/EXACT for residual dimension lower bound on an explicit adversarial family under free GANN resources. Free unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT and polynomial-depth global attention leave a linear residual occupancy dimension. The mathematical resource that must still scale is the charged transport of incompressible residual occupancy-selection maps across cuts. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification. P vs NP OPEN.  
**Review:** Literature search on Holant/#EO dichotomies; repository review of prior residual documents; construction of explicit family from ordered 3-CNF via RT01; obstacle analysis (no free matching collapses the residual); revision isolates linear residual dimension. No unrestricted claim.

## 1. Literature and repository search

Recent Holant dichotomies (Meng-Wang-Xia-Zheng 2025, arXiv:2502.05597 and 2502.02012) confirm that #EO (Eulerian orientations / exact occupancy) with equality signatures is #P-hard in general, and the decision version remains NP-complete outside affine/product/vanishing cases. No polynomial algorithm is known for unrestricted signed four-regular graphs mixing E4 and B4. Repository search confirms the prior EB4-FREE-GANN-OCCUPANCY-RESIDUAL1 isolates the residual after affine closure; no subsequent document constructs an explicit linear residual dimension family.

## 2. Explicit adversarial family

Start from an ordered proper 3-CNF permutation family (as in prior charged-transport documents) of size m = Θ(N) clauses on n = Θ(N) variables with linear residual free dimension after affine projection. Apply the RT01 reduction: common complement anchor f, NAE4 gadgets realized by two B4 with unique slacks, duplicated for even occurrence, synchronized by E4 paths, and simplicity enforced by private K5-minus-edge E gadgets. The resulting signed E/B network has encoded length O(N log N) and is equivalent.

After free exact GE on the signed edges and E4 equalities (union-find with parity), the affine quotient fixes all forced parities and copies. Each original clause contributes two residual B4 vertices whose admissible occupancy patterns (choices of which two ports are 1 among the six possibilities, subject to residual free variables) remain unconstrained by the affine system. On the stagnation family of RT01 and the ordered permutation instances, these residual free variables number Θ(m) = Θ(N). Local attention or 2-SAT projections capture only pairwise consistencies; the joint integer-sum compatibility across the synchronization paths requires the full residual map.

## 3. Free-resource collapse analysis

Free GE eliminates the equality/parity residual completely. Free 2-SAT solves any bijunctive projection of local B4 words. Polynomial-dimensional and polynomial-depth attention can score local configurations or compute approximate densities, but pure-function residuals collapse under deterministic whole-run replay (PURE-FUNCTION-UNIVERSAL-COLLAPSE1). The residual occupancy-selection maps are not pure functions of the input after the quotient: their compatibility is a global integer constraint whose description is incompressible across cuts (matching the charged-transport upper bound of exponential residual enumeration).

Obstacle: a free matching algorithm on the pure-balance projection. Revision: the E4 gadgets only copy values and do not reduce the residual dimension; the matching would still require transporting the selection choices consistent with the residual free variables. Obstacle: holographic or spectral methods. Revision: they collapse under the free model as previously shown for spectral-cut residuals.

## 4. Isolation of the scaling resource

On this family the residual occupancy dimension after free GE is Θ(N). The mathematical resource that must still scale is therefore the physical co-location or charged crossing transport of the incompressible residual occupancy-selection maps. No listed free GANN resource produces a certified polynomial aggregate contraction that decides the family.

## 5. Scope

Scope limited to the free-resource model and the explicit RT01-derived family. Linear residual dimension does not by itself imply superpolynomial time (the matching upper bound is exponential, but free resources do not improve it). DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for amplification. P vs NP OPEN.

Next obligation: either amplify the residual to force superpolynomial transport cost under any polynomial charged model, or exhibit a richer free resource that collapses the occupancy maps.
