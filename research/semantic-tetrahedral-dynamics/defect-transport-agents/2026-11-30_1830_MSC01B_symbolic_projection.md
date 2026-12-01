# MSC01B: Polynomial-size exact affine-clause projection onto rainbow coordinates

2026-11-30 Pacific. PROVED WITH SCOPE / COMPUTATIONAL. Companion to MSC01 (8899ba7cad096d8ac65372f267670d735f8f1ecb). P versus NP OPEN. No unproved complexity assumption.

## 1. Exact projection theorem

Use the native owner transducers and neutral-cycle minimum theorem of MSC01-A. Before fixing any rainbow word z, represent each rainbow bit and each transported candidate bit as an affine form over F2. A literal means that an affine form equals 1, so complement is XOR with 1. A clause of width k is OR of k such literals; it is not necessarily a width-k CNF over the original independent Boolean coordinates.

At an arrival port, let the entering bits be a_1,...,a_l (rainbow source bits or transported arc bits). Enforce all pairwise exclusions not(a_i and a_j), so their integer sum is at most one, and then their XOR represents exact arrival A. Every base local condition is an equality of affine forms (one affine literal) or a clause of at most two affine literals: single-owner requires A_a=A_b and A_a<=A_c and emits A_c XOR A_a; COPY emits its arrival; passive sinks require the three arrivals equal; defect and zero sinks pin arrival. The two-channel conflicts are held separately.

Process the acyclic input trees once. All their arc values are affine forms of z, and all their local checks form a width-two affine CNF T(z). For each directed cycle i, cut one arc and try closing bit b=0 and b=1 *symbolically*. The resulting cycle validity CNF C_{i,b}(z) contains all local checks and the closing-bit equality; all its clauses have width <=2. Each channel u in that cycle has a computed affine value a_{u,b}(z) in each trial. Every tree channel instead has one computed value a_u(z). The total number of local forms and checks before sharing is linear in source size, each coefficient vector of length r+1 where r=|R|.

Define OFF(u,z) to mean that the channel can be zero in at least one locally valid choice of its base component. For a tree channel OFF = not a_u. For a cycle channel OFF = OR_{b=0,1} [C_{i,b} AND not a_{u,b}].

The exact projected formula is

    Phi(z) = T(z)
             AND AND_i [C_{i,0}(z) OR C_{i,1}(z)]
             AND AND_{(u,v) owner conflicts} [OFF(u,z) OR OFF(v,z)].

Necessity: any native witness gives locally valid trees/cycle trials, and each owner conflict has at least one inactive channel. Sufficiency: if every component admits a valid trial, MSC01-A gives a componentwise minimum solution simultaneously (forced trial or all-zero optional cycle). Every channel that can be inactive in some valid trial is inactive in this minimum. Thus every conflict whose OFF disjunction is true is simultaneously satisfied. This proof also covers conflicts between channels in the SAME component: minimum domination is the crucial property, not an invalid independent-choice assumption. The minimum and exact source witness are recovered by numeric MSC01-A after evaluating a candidate z.

There is no existential orphan, transport or cycle coordinate left in Phi. The factored circuit has polynomial explicit size; sharing repeated C_{i,b} references is permitted and charged. For a literal-only expanded affine CNF use distributivity: OR of k CNFs of width two is a CNF whose clauses are unions of one clause from each of the k inputs. Cycle validity has k=2, hence width<=4. Owner-conflict validity has k<=4, each input a trial CNF plus a unary OFF condition, hence width<=8. There are O(n) conflicts, at most O(n) clauses per trial, so the crude expanded bound is O(n^5) clauses with O(r) coefficient bits per literal. All constants are fixed, and true/false empty CNFs/clauses are handled exactly. This is a uniform polynomial compiler, not a proof that the resulting affine-clause problem is polynomially decidable.

Corollary (fixed-rainbow orphan invariance). The original orphan set is identical in all witnesses of a feasible fixed-z branch. The only free components are optional cycles; on a single-owner optional cycle the other arrivals and s are zero, so activation exchanges p for d, never creates an orphan. Two-candidate owners cannot be orphans, and passive sinks are fixed. This property follows analytically from the same local proof; it was not separately counted by the audit.

## 2. Charged projected rank

Original parity system Mx=1 over F2 gives the rainbow projection dimension r_eff = r+rank(M_U)-rank(M), U=nonrainbow columns, if consistent. See MSC01 for proof. The formula Phi can also be pulled back to r_eff free affine coordinates by GE, since its exact satisfying assignments lie in this projection. Additional source-certified pins may shrink the projection further. Counting all failed assignments, solve native decision in O(2^r_eff poly(N)); exact source witness uses MSC01-A. For independent blocks use additive cost only after physical and algebraic compatibility has been established.

## 3. Executed audit

Pinned standalone Node.js script: 1e6e650059222eeeb7219c4af1807dc78cb0afbf, 2026-11-30_1830_MSC01B_symbolic_rainbow.js. Pinned results e765b16fb977292e97bcf85df8629b79648859f1, 2026-11-30_1830_MSC01B_results.json. Seed 0x31a0a8f7. Independent fresh sampling of the same native source families and DPT01's pinned four UNSAT sources, not added to MSC01 as distinct source families. Exact-cover reference checks every SAT witness and recursively verifies every nontrivial UNSAT refutation. Full subsets for small rainbow domains, bounded samples and known-cover-derived positive guards elsewhere.

- 76 distinct sampled packings across 11 source families; 2,174 fixed-word comparisons, 87 SAT and 2,087 UNSAT; zero discrepancies.
- Explicit expanded affine-CNF acquired for 64 small packings; 2,047 word evaluations compared against the factored circuit and source reference, zero discrepancies. Maximum observed expanded width 5 (the proved upper bound is 8), maximum observed clause count 85. Larger-grid tests used factored form, not the explicit expansion.
- Original parity consistent in every sampled packing/source, including globally UNSAT controls, as expected. Maximum observed r and projected r_eff in selected stress families (maxima are across sampled packings; these are not asymptotic upper bounds):

| source | max r | max projected r_eff | max observed drop r-r_eff |
|---|---:|---:|---:|
| prism-24 | 6 | 2 | 4 |
| grid-2 (96) | 22 | 6 | 16 |
| grid-3 (216) | 63 | 14 | 49 |
| grid-4 (384) | 100 | 26 | 74 |
| native UNSAT-12 | 8 | 1 | 7 |
| native UNSAT-18 | 10 | 0 | 10 |
| native UNSAT-24 | 9 | 1 | 8 |
| native UNSAT-30 | 14 | 1 | 13 |

The rank test uses only original parity, not additional three-owner forced pins. The measured values are finite evidence, not universal small-rank claims. On grid-4 the remaining 26 bits could still be expensive. No full 2^26 branch run claimed. No new lower bound claimed.

The reference tree cap 500000 nodes and expanded-CNF cap 200000 clauses were audit-only and not reached for intended tested scopes. No unverified external certificate or new release claim. Source IDs and fixture generation are as in MSC01; DPT01 source SHA-256/planarity validation is pinned in its report. The code in this report evaluates the projection exactly; source witness lifting by MSC01-A is separately implemented/audited in the preceding commit.

## 4. Next concrete research target

The remaining native closure obligation is now entirely on the rainbow-only affine-clause chart (or a stronger exact terminal). Try polynomial acquisition of decompositions of the shared affine observation spaces after GE and forced information, rather than searching arbitrary orphan/port states. Investigate whether changing the provisional packing reduces r_eff or creates disjoint affine domains, and whether any native chart is guaranteed to have a distributed affine/bijunctive or independent-cycle certificate. The source is NP-complete, so the compilation alone is not a proof of P=NP. General affine clauses cannot be treated as ordinary 2-SAT. Retain all exact compatibility conditions. P versus NP OPEN.
