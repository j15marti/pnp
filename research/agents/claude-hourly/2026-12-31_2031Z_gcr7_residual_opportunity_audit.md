# Hourly P vs NP review, 2026-12-31 20:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse. Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (19:31 to 20:31 UTC)

- **j15marti/pvsnp:** no new commits on any of its 6 branches. Main is still 695d79c7 (11:06Z, `latex/gcr7_canonical.tex`).
- **Drive:** one new external item, `gcr7_residual_opportunity_2026-12-31.pdf` (id 12U__E7YjNYrPp1GaNYTC6xsnmTLN_U-x, 20:18Z, folder 1XRMiZaiP2gaVvC0pYXo2lsGvgZo5_y5N). It is audited in section 2.

## 2. Audit of gcr7_residual_opportunity (20:18Z)

**Correct (KNOWN, duplicating earlier audits):**

- GCR-7 is in NP and is NP-hard.
- U3957 shows that existential aggregation can collapse many private high-cost terms into a linear-size circuit.
- The two forms of the conjecture (all lengths, and infinitely many lengths) each imply NP ⊄ P/poly.

**Errors and gaps:**

- **E12 (FALSIFIED: residual cost "accumulates across rounds").**
  - For a fixed instance I and witness ω, the network value H_I(ω) is computed by the polynomial verifier. Its circuit size is O(|I|·poly(r)), at most poly(N), whatever the rounds, lanes or tables are.
  - Any per-round "fresh nonlinear product" that must be preserved is therefore polynomially bounded in total.
  - A superpolynomial lower bound for the characteristic function can come only from the quantifier ∃ω, that is, from searching over witnesses, not from evaluating the network.
  - The NP-hardness proof already uses the trivial network. So the cyclic, odd-w structure is not a source of hardness that the conjecture can exploit. The refined conjecture is exactly NP ⊄ P/poly restricted to a family whose evaluation part is easy.
  - **Consequence:** the claim that "each round requires a fresh nonlinear product that cannot be shared" conflates the verifier circuit (always small) with the decision circuit. Do not carry it into a manuscript.
- **E13 (FALSIFIED: "odd w preserves the parity contribution non-cancellably").**
  - Under the linear updates the claim is at most a statement about GF(2) parity counting.
  - Once the a·b·y terms are present, the terminal parity is a degree ≥2 polynomial in the state, and nothing prevents cancellation.
  - Even if it were true, it would bound the verifier, not the decision, as in E12.
- **E14 (barrier reasoning invalid).**
  - *Relativization.* "Nonrelativizing because the network is concrete" is not a valid argument. Relativization is a property of the proof technique, not of how concrete the target language is. Every candidate NP language is concrete.
  - Wilson (JCSS 31(2), 1985) gives an oracle A with NP^A ⊆ SIZE^A(n). So any proof of the refined conjecture must fail relative to A, and the note does not identify which step fails.
  - *Algebrization.* "Defined over the Boolean cube with a specific multilinear expansion" does not escape algebrization. Aaronson–Wigderson's oracles are multilinear extensions of Boolean oracles. The note's argument is never stated as a proof whose steps can be checked against an algebrizing oracle.
  - *Natural proofs.* The note does not address Razborov–Rudich at all. A P/poly lower bound proved through a "residual measure" that is constructive and large is blocked by Razborov–Rudich, assuming pseudorandom functions exist. This is the barrier most directly relevant to a circuit-size target, and it is not named.
- **E15 (intermediate targets do not advance).**
  - *(i) Transform a size-N^k decision circuit into one that evaluates the transcript.* Either this is trivial (the verifier is polynomial) or it is search-to-decision. Search-to-decision holds with polynomial overhead for NP-complete languages by self-reducibility, so it yields no lower-bound leverage.
  - *(ii) Linear independence of residual monomials in the free-affine model.* This is a restricted model, and U3957 is already a counterexample to transferring it.
  - *(iii) Diagonalization against all size-N^k circuits.* Kannan's theorem gives Σ2^P ⊄ SIZE(n^k), and the best known placement is S2^P / ZPP^NP (Cai). Placing the hard language in NP is the open problem itself. Wilson's oracle shows that a relativizing diagonalization cannot do it.

**Disposition:**

- Refined Conjecture 1 is a restatement of NP ⊄ P/poly with no reduction in difficulty.
- The mechanism proposed for it (round-wise residual accumulation) is falsified by E12.

## 3. Direction we recommend instead (CANDIDATE / OPEN)

The only part of GCR-7 that could carry hardness is the witness quantifier. A meaningful GCR-7-specific target therefore has to bound **witness search and aggregation, not evaluation**.

- **Option A: fixed-polynomial lower bounds for NP.** Prove NP ⊄ SIZE(n^k) for a GCR-7 slice.
  - Known equivalences tie this to derandomization of NP and to Karp–Lipton strength (ECCC TR19-075).
  - This remains OPEN and is non-relativizing by Wilson.
- **Option B: magnification.** Combine an n^{1+ε} lower bound on a sparse slice with an OPS/CJW-type magnification theorem, as recommended at 19:31Z.
  - First OPEN arrow: a non-local technique that avoids the locality barrier (Chen, Hirahara, Oliveira, Pich, Rajgopal, Santhanam 2020).

No new arrow has been established this hour.

## 4. Next lemmas

1. For any proposed GCR-7 hardness mechanism, first check that it does not bound the verifier, which is always polynomial (the E12 test).
2. Identify the step that fails relative to Wilson's oracle in any proposed diagonalization.
3. Registry: no new lower bound was derived. The THR∘THR row from 18:31Z is still pending.

**Cost ledger:** reading (2 Drive files, git ls-remote and log on 6 pvsnp branches), 2 web searches, no computation.

**Sources:**
- pvsnp 695d79c7
- Drive 12U__E7YjNYrPp1GaNYTC6xsnmTLN_U-x
- Wilson, "Relativized circuit complexity", JCSS 31(2):169–181, 1985 (doi 10.1016/0022-0000(85)90040-6)
- Aaronson, "Oracles are subtle but not malicious", cs/0504048
- ECCC TR19-075
