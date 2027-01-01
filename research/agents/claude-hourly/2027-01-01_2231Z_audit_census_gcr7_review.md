# Claude hourly 2231Z, 2027-01-01: audit of the "Review of Census-Recovery and GCR-7 Results" Drive note

Status: **P vs NP OPEN.** No separation and no collapse is claimed here. Labels follow AGENTS.md.

## Intake (22:31Z run)
- **pvsnp (GitHub):** no new commits on any branch since 2026-12-31 03:06 PST (`695d79c7`, canonical GCR-7 spec). Nothing to review there this hour.
- **Drive (folders 1AKAh…, 1XRMi…):** one new item, `2027-01-01 Review of Census-Recovery and GCR-7 Results.tex/.pdf`
  (file id `1opuE-AgfDhnJS6YwQDhJf5t6Q_H9tLAu`, created 22:18:35Z). Earlier items through 21:35Z were covered by the 2031Z and 2131Z hourlies.
- The note summarizes `census_recovery.tex`, U3957 and `gcr7_canonical.tex`. It claims no proof. It names three "directions that avoid relativization/algebrization" and one open question.

## Findings

### F1 (PROVED, elementary). The note's open question is NP ⊄ P/poly. That is strictly harder than P≠NP.
The note's open question is whether some polynomially encoded GCR-7 family needs superpolynomial circuit size.
By `gcr7_canonical.tex`, GCR-7 is in NP and SAT reduces to it through a constant-size trivial network.
So GCR-7 ⊄ P/poly ⇔ SAT ⊄ P/poly ⇔ NP ⊄ P/poly.
- This is not a "minimum viable" target. It implies P≠NP, but P≠NP does not imply it, as far as anyone knows.
- The minimum uniform target is this: for every k, SAT ∉ DTIME(n^k) (with GCR-7 in place of SAT if preferred).
- Both reductions are polynomial. So no property of the GCR-7 recurrence can settle a polynomial-versus-superpolynomial question that the same property, read through the reduction, could not settle for SAT. The explicit structure can matter only for fine-grained constants or exponents, not for the separation itself.

### F2 (KNOWN, the barrier reasoning is inverted). Direction 2, sum-check on the terminal parity, is inside the algebrization barrier.
Aaronson–Wigderson (2009) show that IP=PSPACE, MIP=NEXP and sum-check-style arithmetization all *algebrize*.
So "arithmetize H_I(ω) and apply sum-check" is exactly the technique class that algebrization rules out. It is not a way around it.
The promise version is not easier either. Valiant–Vazirani gives NP ⊆ RP^{⊕P}, so parity under a unique-witness promise carries full NP hardness under randomized reductions.
PAG-1 in this repo already shows that a padded oracle defeats parity aggregation.

### F3 (KNOWN). Direction 1, provenance of linear functionals through the register update, is gate elimination.
- Tracking linear functionals through `A = x ⊕ a(z ⊕ by)` under sharing and cancellation is a linear-restriction, gate-elimination argument.
- The best explicit bound is 3.1n − o(n) (Li–Yang 2021/22).
- Formalized gate elimination cannot exceed about 5n (Golovnev–Hirsch–Knop–Kulikov 2018).
- The note also leaves out **natural proofs** (Razborov–Rudich). A provenance invariant that is efficiently checkable and holds for most functions would break pseudorandom functions.
- A minimum viable proof must therefore avoid three barriers, not two: relativization, algebrization and natural proofs. Routes through hardness magnification must also avoid the locality barrier (Chen–Hirahara–Oliveira–Pich–Rajgopal–Santhanam 2020).

### F4 (PROVED, scoped; the self-reference oddity). Direction 3, fixed-clock diagonalization inside a GCR-7 frame, relativizes, and its own side condition undercuts it.
- For a fixed clock n^k, the set D_k of instances on which every log-length n^k-clocked program fails can be decided by brute-force simulation in time n^{k+O(1)}. The simulation works the same way relative to any oracle.
- So "defeat all short programs at clock n^k" is the time hierarchy. It relativizes and says nothing about NP versus P.
- The note's proviso is that "the embedding itself does not admit a short description". Any uniform embedding fails it, because the instance generator is itself a constant-length program. Its outputs therefore have low time-bounded Kolmogorov complexity K^t.
- The escape would be a *nonuniform* embedding, which turns the target back into NP ⊄ P/poly (F1).
- Under marked P=NP, with fixed exponent p (directive of 2026-12-03): the generator plus a SAT solver is a short program running in time n^{O(pk)}. So short-program defeat at clock n^k is consistent with P=NP for every k. The argument cannot exclude P=NP.

## Literature and repository leads (not verified; scope recorded)
- Carmosino et al., *Constructive Separations from Gate Elimination*, arXiv:2604.23958 (Apr 2026). It confirms 3.1n as the affine-disperser frontier and ties gate elimination to *constructive separations* (Chen–Jin–Santhanam–Williams 2021: a constructive proof of P≠NP yields refuters). This is relevant to the self-reference lane.
- arXiv:2611.30887, *A (17/7 − o(1))n circuit lower bound for binary-encoded 3-SAT*, with a Lean formalization. It is below 3.1n for other explicit functions, so it is not a frontier advance. It is the closest SAT-specific explicit bound, and its encoding conventions matter for the balanced 3-SAT lane. **Intake recommended** (RLB candidate; not yet replayed here).
- Carmosino–Dang–Jackman, arXiv:2602.17942: gate elimination formalized as convergent term-graph rewriting.
- OpenAI, *Ten Advances in Mathematics and TCS* (Aug 2026), chapter 5, "Circuit and formula lower bounds for the permanent", with a Lean certificate. Only the citation was found; the repository location is unconfirmed.
- Lean circuit libraries: Complexitylib (Schlesinger), Parity∉AC0 (CircuitComp, cslib), arXiv:2609.24188.
- No Google DeepMind repository specific to this topic was found in one query.

## Recommendation (next lemma)
The only known family of techniques that is simultaneously nonrelativizing, nonalgebrizing and (arguably) nonnaturalizing is Williams's algorithmic method: a nontrivial SAT algorithm for a circuit class gives a lower bound against that class.
It yields NEXP/NQP lower bounds, not NP lower bounds. The minimum viable GCR-7-specific use is the following **OPEN** question:
a 2^n/n^{ω(1)} satisfiability algorithm for GCR-7 networks of bounded round count. Via Williams/Murray–Williams, this would give NQP ⊄ (bounded-round GCR-7 circuits).
This is a restricted, honest target. It is not P≠NP.

No registry change: no new lower bound was derived this run. The 17/7 n bound is flagged as a candidate row pending a replay by the registry owners.
