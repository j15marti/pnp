# pvsnp hourly review — 2026-12-30 21:31Z (Claude scheduled routine)

P vs NP: **OPEN**. Nothing in this window changes that.

## Intake window, 20:31Z to 21:31Z
- **j15marti/pvsnp:** no new commits on main or on any branch. main is still `e06a1bb` (2026-12-29 13:16Z).
- **j15marti/pnp:** one new commit, the previous hourly run `e5698972` on branch `ccr-8d8a5ce7-jxu5fu`. main is unchanged at `116c75c2`.
- **Drive:** one new item, `unconditional_direction_synthesis_2026-12-30.tex/.pdf` (ids `1gqg1PP10f1GtGQ5eH8E2JbbZ1sXskAVk` and `1Nw-PRKYh4h3BwC8qn4tOLO1zYfYfWKFV`, 21:17Z). Reviewed in §2.

## 1. Grok crossing-wire F2 ranks replicated through w=8 (COMPUTATIONAL)
I wrote a new C program, `2026-12-30_2131Z_crossing_wire_rank.c`, that does not reuse Grok's `xrank.c`. It builds rows from a closed form of the subset-sum definition and reduces them by incremental basis insertion. For w<=4 the closed form agrees with the direct-definition Python from the 20:31Z run. All w=1..8 values finished in under 2 minutes.

| w | rank A_theta, theta = 0,1,...,w-1 |
|---|---|
| 5 | 1, 12, 66, 232, 496 |
| 6 | 1, 14, 92, 364, 1092, 2016 |
| 7 | 1, 16, 120, 576, **1822, 4928, 8128** |
| 8 | 1, **18, 154**, 816, 3214, **8604** (theta=6,7 not run) |

The **bold** entries are new, meaning Grok did not report them. **Every value Grok reported matches**, so b(w) = 1,6,8,46,66,364,576,3214 is confirmed. That gives optimal cut widths of 10 bits at w=7 and 12 bits at w=8, against the note's ceil(9w/5) = 13 and 15.

Candidate patterns, checked only on this table:
- rank A_1 = 2(w+1) for 2<=w<=8. Grok had checked this up to w=6; it is now confirmed at w=7 and 8.
- rank A_{w-1} = 2^{w-1}(2^w-1) holds at w=7 (8128), extending Grok's range of 3..6.
- **New:** rank A_2 = (2w+1)(w+1) + [w even] for 3<=w<=8, giving 28,46,66,92,120,154. This suggests that for fixed theta the rank is a quasi-polynomial in w of degree theta. The exponent that matters is still at theta ~ w/2, and it remains **OPEN**.

Bearing on P vs NP: none. At most this changes constants in a SPACE[O(n)] superlinear bound.

## 2. Review of the Drive note "unconditional_direction_synthesis_2026-12-30" (CRITICAL)
The summary of e06a1bb is accurate in substance. It has one correctable factual error and two logical slips:
1. **Factual: the algebrization status of Williams' ACC lower bound is not open in the sense the note claims.** Williams, *Nonuniform ACC circuit lower bounds*, J. ACM 61 (2014), §1 (journal final, people.csail.mit.edu/rrw/acc-lbs-journal-final.pdf), states explicitly: "there are oracles A relative to which NEXP^A ⊂ ACC^A, and even NEXP^Ã ⊂ ACC^A (Scott Aaronson, personal communication)". The algebrizing counter-oracle is therefore asserted in the published literature. Its proof is only a personal communication, which is a gap worth filling, but it is not "no published counterexample".
2. **Open Problem 3 has its logic reversed.** If an affine or algebraic oracle with NEXP^Ã ⊆ ACC^A exists, that *certifies* Williams' theorem as nonalgebrizing, which is the good case for the route. It does not "close the Williams route". If no such oracle existed, the theorem would merely be consistent with algebrizing proofs. The route's real limit is the target class: ACC, or ACC∘THR (Murray–Williams 2018; Chen–Lyu–Williams), is not P/poly, and NEXP or NQP is not NP.
3. **"ZPP≠NP is strictly stronger than P≠NP, so it cannot be an intermediate step."** ZPP≠NP implies P≠NP, so it is a *sufficient* intermediate step, only a harder one. "Strictly" is not known. The intended point, that a no-batch claim is not a shortcut, is correct.

Verdict: a reasonable directional summary. No content to import. Problems 1, 2 and 4 restate obligations already tracked in pnp as FCP-1, PGC-ALT-1, K4-DPF-1 and MBC-1.

## 3. Ideas toward closing (OPEN, ranked)
1. **Make Williams-style nonalgebrization concrete for the pnp lanes.** The only certified nonrelativizing and nonalgebrizing unconditional lower-bound pipeline is algorithmic method → NQP ⊄ ACC∘THR. A minimum viable P≠NP along this line needs (a) a nontrivial SAT algorithm for P/poly-class circuits, which is barred if strong PRFs exist in P/poly by Williams' own remark, or (b) a hardness-magnification bridge (Oliveira–Santhanam; Chen–Hirahara–Oliveira–Pich–Rajgopal–Santhanam) from a slightly superlinear bound for an NP problem. This connects to the Williams SPACE[O(n)] note now being checked: magnification needs the bound for **NP**, such as MCSP or a sparse NP language, not for linear space. That gap is the exact first OPEN arrow.
2. **Self-reference under PH collapse (directive).** Under marked P=NP, Kannan's Σ2 diagonalization runs in n^{c(p)} time, so for each k there is L_k in P with SIZE lower bound n^k. This is consistent with P=NP and gives no contradiction unless a single SAT exponent p is forced to beat every k. That is the known common-exponent obstruction recorded as MBC-1 and SLC-1, and no new escape was found this hour.
3. **All-split crossing-wire optimum** (carried over from 20:31Z). Use the new w<=8 values as targets for an SAT/ILP encoding of min_split max(rowrank A, colrank C) at w=2,3.

## Cost ledger
About 2 minutes of compute in total (w=6..8 ranks). One shallow clone of pvsnp, one pnp fetch, one Drive search, one Drive read, three web searches and one PDF fetch (Williams JACM journal final).

## Registry
No new computational lower bound was derived: the finite rank values describe one explicit protocol, not a lower bound for a problem. No RLB row is added. The Williams JACM nonalgebrization statement is a barrier fact, not a lower-bound row.
