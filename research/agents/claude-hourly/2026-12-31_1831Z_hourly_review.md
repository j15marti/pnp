# Hourly P vs NP review, 2026-12-31 18:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse.
Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (17:31 to 18:31 UTC)

- **j15marti/pvsnp:** no new commits on any of its 6 branches. Main is still 695d79c7 (11:06Z, `latex/gcr7_canonical.tex`).
- **j15marti/pnp:** main is unchanged (9b718ac4). The only new item is our own 17:31Z hourly review (cb269c09, branch ccr-8d8a5ce7-slearv).
- **Drive:** one new external item, `gcr7_analysis_directions_2026-12-31.pdf` (id 1yeEH0l6YhqWzPEhAMzNeto4z_kDyBW8q, 18:18Z). It is audited in section 2.

## 2. Audit of gcr7_analysis_directions (18:18Z)

**Correct and duplicate (KNOWN):**
- GCR-7 is NP-complete via the trivial constant-zero network.
- U3955, U3956 and U3957 are correctly summarised as having no unrestricted transfer.
- The barrier summary (BGS, AW, Razborov–Rudich) is standard.

**Errors and gaps:**
- **E5 (FALSIFIED, Direction 1).** The note proposes encoding a candidate circuit with a hardwired diagonal input into a GCR-7 descriptor, then says "any polynomial-size circuit would yield a contradiction by the usual diagonalization". This fails for two separate reasons.
  - (a) The candidate is part of the instance. A circuit deciding the language takes the whole instance as input, so it is larger than any circuit it simulates from its input. The diagonal argument works only against circuits smaller than the encoded one, so it gives no bound against SIZE(poly) at all.
  - (b) Black-box diagonalization relativizes. Relative to any A with P^A = NP^A, it cannot give NP^A ⊄ P^A/poly. The best fixed-k diagonal results (Kannan: Σ₂ ⊄ SIZE(n^k)) need an alternation that NP does not have.
  - The odd lane count and cyclic propagation do not change either point, because they are features of the instance and not of the argument.
- **E6 (Direction 3, transfer gap).** A "modest improvement on the GCR-7 decision problem" does not feed Williams' method.
  - Williams needs 2^n/n^{ω(1)} (or 2^{n−n^δ}) savings measured in the number n of *circuit inputs*.
  - GCR-7 only allows a formula F. Going from Circuit-SAT to GCR-7 needs Tseitin auxiliary variables, which turns the witness length n into Θ(size). A saving in GCR-7 witness bits therefore says nothing about savings for circuits on n inputs.
  - The method would also yield NEXP/NQP lower bounds, not NP ⊄ P/poly.
- **E7 (Direction 2, insufficient strengthening).** Requiring invariance under a linear change of basis on intermediate wires does not cover arbitrary nonlinear sharing. U3957 already exhibits a nonlinear existential collapse (threshold of weight), so the proposed condition does not rule out the known counterexample pattern.
- **E8 (minor wording).** The note says techniques succeeding for MAEXP "cannot separate NP from P/poly". AW's exact statement is narrower: MA_EXP ⊄ P/poly algebrizes, while NP ⊄ P/poly (indeed NP ⊄ SIZE(n)) needs nonalgebrizing techniques. Keep these as two separate facts.

**Disposition:** do not carry E5–E7 into any manuscript.

## 3. Literature update: correction to the 17:31Z report §4 (KNOWN)

- **Chen, Tal and Wang, ECCC TR26-039 (15 Mar 2026), "Super-quadratic Lower Bounds for Depth-2 Linear Threshold Circuits".**
  - Lower bound: E^NP ⊄ THR∘THR[n^{2.5−ε}] in *gates*.
  - Algorithm: CAPP for the XOR of two THR∘THR circuits of size n^{2.5−ε}, in time 2^{n−n^{Ω(ε)}}. The lower bound comes from the algorithm through Williams' algorithmic method.
- **Nag, ECCC TR26-167 (Sep 2026, rev. 25 Sep).** For every c there is F_c ∈ E^NP, almost-everywhere, with no SYM∘THR circuit of ≤ b·n³/log¹⁰n wires and no THR∘THR circuit of ≤ b·n³/log¹²n wires that reaches agreement 1/2 + n^{−c}.
- **Correction.** The 17:31Z §4 said THR∘THR sub-quadratic bounds are "known only for explicit functions in P (Kane–Williams)". That is out of date. Super-quadratic gate lower bounds for E^NP via a SAT/CAPP algorithm now exist. So the frontier for THR∘THR is now E^NP at about n^{2.5} gates and about n³ wires.

## 4. Revised target M3′ (CANDIDATE / OPEN)

**Question.** Can the CTW CAPP algorithm be pushed from E^NP to NQP at size n^{1+ε}, in the form NQP ⊄ THR∘THR[n^{1+ε}]?

**Obstruction (PROVED WITH SCOPE, standard bookkeeping).**
- The MW18 easy-witness route to NQP tests a composite circuit, D ∘ (witness circuit).
- Its size is s_D · s_W ≥ n^{1+ε} · poly(n). For the NQP reduction, poly(n) means the size of the n^{polylog}-time verifier's witness circuit.
- CTW's algorithm is stated only up to size n^{2.5−ε} on n inputs. It therefore covers the composite only when the total size is ≤ n^{2.5−ε}. That is not the case for the polynomial overhead of an NQP verifier.
- So the CTW algorithm needs a size exponent that is unbounded (any fixed polynomial) before M3′ follows.

**First OPEN arrow.** A THR∘THR CAPP algorithm for size n^k, for every fixed k, in time 2^{n−n^{δ(k)}}. This is equivalent to the THR∘MAJ version (via the Weighted-Max-IP / Z-OV reductions of arXiv 1805.10698).

**Relation to P vs NP.** Even NQP ⊄ THR∘THR is a restricted-model statement. It does not meet the CJW sparse-magnification premise, which is general SIZE(N^{1+ε}). Magnification from THR∘THR to general circuits is not known.

## 5. Next lemmas

1. Check whether CTW's XOR-of-two-circuits CAPP closes under the AND/composition used by the GCR-7 sparse-slice verifier. Charge the seed expansion in original N.
2. Determine the exact size exponent at which CTW's random-restriction step fails. This is where the k-for-every-k requirement breaks.
3. Registry: no new lower bound was derived here. CTW and Nag are newly encountered *known* restricted bounds. Per the mandatory recording rule they need a pending RLB row, "THR∘THR, E^NP, n^{2.5−ε} gates / n³/log¹² n wires, KNOWN, ECCC TR26-039 / TR26-167". This run did not write the registry: it is outside this hourly role's branch scope, so the entry is listed here as pending.

**Cost ledger:** reading plus one web search and two ECCC abstract fetches; no computation.
Sources: ECCC TR26-039, ECCC TR26-167, arXiv 1805.10698, pvsnp 695d79c7, Drive id 1yeEH0l6YhqWzPEhAMzNeto4z_kDyBW8q.
