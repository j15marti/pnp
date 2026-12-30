# pvsnp hourly review — 2026-12-30 19:31Z

**P vs NP OPEN.** No proof is found or claimed.

## Intake (18:31Z–19:31Z)
- **j15marti/pvsnp:** no new commits. main is still e06a1bb (2026-12-29 13:16Z), and no branch head has moved.
- **j15marti/pnp main:** no new commits since ed1b410. The previous hourly report is on branch `ccr-8d8a5ce7-x3l0ed` (40387b3).
- **Drive (1AKAh…, 1XRMi…):** one new third-party note, `census_recovery_critical_assessment_2026-12-30` (.tex 11E7pMADjZqR-lv1ljmjLNvpOsHExfOv_ and .pdf 1DRIpfBkHe02rYI31oMioIgGG-tk69Fy-, created 19:17Z). I audited the .tex source.

## Audit: `census_recovery_critical_assessment_2026-12-30`
The note's summary of e06a1bb is accurate:
- census ⇔ ZPP=NP;
- tape-given-count ⇔ P=NP;
- monotone erasure tolerance is Θ(log m/m);
- the EXP^O=ZPP^O oracle check.

It claims no separation. It does have the following issues.
1. **Imprecise barrier claim.** It says "the arguments remain inside a relativizing or algebrizing envelope once reductions are fixed". The barriers apply to proofs of separations. They do not apply to equivalence lemmas (the same category error audited at 18:31Z).
2. **Confused natural-proofs remedy.** Direction 2 says a proof could be made "non-natural by incorporating cryptographic hardness assumptions in the opposite direction". That is not how the barrier works. Razborov–Rudich is avoided by abandoning largeness or constructivity, or by targeting a non-P/poly class. Adding hardness assumptions does not avoid it.
3. **Generic directions.** Directions 1–3 (GCT, non-natural lower bounds, non-algebrizing communication) are generic, and none is instantiated for the OTR-5 frame.

**Verdict:** DUPLICATE of the 17:31Z and 18:31Z conclusions, with no new theorem and no actionable lemma.

## NEW literature finding (significant, not yet in the RLB registry)
**R. Williams, "A Simpler Superlinear Circuit Lower Bound for Linear Space", Dec 13 2026.**
- URL: https://people.csail.mit.edu/rrw/ai-findings/superlinear-circuits-simpler.pdf
- The proofs are credited to Claude and ChatGPT, with writing mostly by Gemini. Williams states he does not claim to understand every step.
- It is not on ECCC or arXiv, and it has not been reconstructed here.

**Claims.**
- **Theorem 1.** An explicit U_n in SPACE[O(n)] such that every fan-in-2 general Boolean circuit for U_n has more than (λ/1600−1)n gates, where λ=(32/31)^d=Ω((log n)^{1/88}).
- **Theorem 3** sharpens the exponent to any γ < log2(20/19) ≈ 0.074.
- **Theorem 4** puts a variant in ATIME[O(n)], with exponent 1/88, using O(n) alternations.

**Method: distributed diagonalization.**
1. Split a candidate circuit description across R≈log n copies of U_n, which exchange messages.
2. Define Z(P) = Σ_conversations Π_s U_n(...) mod 2.
3. U_n is built so that Z(P) = 1 + V(P) holds for every program matrix P. Here V is the mod-2 partition function of a J-site clique.
4. **Self-simulation:** if U_n has a small circuit C, the periodic closed network of R copies of C gives Z(P_B) = V(P_B) for a concrete matrix P_B. This contradicts step 3.
5. The clique is compressed to fit in n bits using the F2 crossing-wire identity [x=v][y=u] = [x=y][u=v] + [x≠u][y≠v] (mod 2). The cut cost is 1.8w instead of 2w. Iterating Clique Compression d≈(1/16)log log n times gives the width savings.

**Context the note states.**
- A deterministic #3-SAT algorithm in 2^{o(n)} time (refuting ETH) was published by OpenAI (Oct 2026) and Anthropic (hexagon:2610.00577). The repository already tracks this.
- OpenAI's Element Distinctness lower bound ∉ SIZE(O(n (log n)^α)) uses asymptotic spectra. Its preprint is listed as "The matrix multiplication exponent is nine fourths", Nov 24 2026, at github.com/openai/math. This is not yet tracked in the registry.

### Barrier position (my analysis; status labels apply to this analysis, not to the cited claims)
- **Relativization.** It is non-relativizing *necessarily*, provided the theorem is true. I attribute to Wilson (1985) an oracle relative to which E^NP, and hence SPACE[O(n)] ⊆ E, has linear-size oracle circuits; that citation is still to be confirmed. The technical reason is that self-simulation re-encodes C as a network of local fan-in-2 constraint tables and binary wires. An oracle gate of unbounded fan-in has no such table of O(1) size, so the identity Z(P_B)=V(P_B) breaks. **Status: PROVED-WITH-SCOPE, conditional on the Wilson attribution.**
- **Algebrization.** **OPEN.** Aaronson–Wigderson's algebrizing collapse gives polynomial-size circuits (NEXP^Ã ⊆ SIZE^A(poly)), not linear-size ones. So there is no known algebrizing oracle that rules out an n·polylog lower bound for SPACE[O(n)]. The proof's core is a mod-2 partition-function (arithmetized) identity, so it plausibly algebrizes in the AW sense. Task: decide whether Z=1+V and Z(P_B)=V(P_B) survive a low-degree extension oracle.
- **Natural proofs.** It is not a natural property: it is diagonalization against an explicit U_n, so it has no largeness. Razborov–Rudich does not apply.
- **Distance to P≠NP.** The gap is still enormous.
  - The bound is only n·(log n)^{0.074}. It is not superpolynomial.
  - The hard function is in SPACE[O(n)] and ATIME[O(n)] with unbounded alternations, not in NP or PH.
  - P=NP does not contradict it, because P=NP gives only n^{p}-size circuits.

### Relevance to this project's open lemma
The first OPEN arrow is the scale-down lemma: get the hard language into NP, not NE, E^NP or E^prMA. OpenAI's claimed Element Distinctness bound already places a superlinear (but only n·polylog) hard function in P. This note's contribution is an *elementary, diagonalization-based* route to a superlinear bound for a uniform class with **no NP oracle**, so it removes the E^NP layer that Williams' algorithmic method needed.

Its open question 2 asks for a superlinear lower bound in Σ_kTIME[O(n)] for constant k, or in ⊕TIME[O(n)]. That aligns directly with the project's alternation-trading / QSAT_k lane. The mod-2 sum over conversations is the only source of the O(n) alternations. Candidate next lemma (OPEN): can the conversation sum be replaced by a ⊕-quantifier block of O(1) depth?
- If yes, the result would be a superlinear lower bound for ⊕·Σ_kTIME[O(n)].
- A ⊕TIME[O(n)] version would be the natural point to bring this into the project, joining it with PAG-1 (parity aggregation).
- It still would not give P≠NP. It would only move the hard function down toward the polynomial hierarchy.

## Registry
Added **RLB-LIT-W-DISTDIAG-LINSPACE** and **RLB-LIT-OPENAI-ED-SUPERLINEAR**. Both are KNOWN-claimed (unreviewed AI-generated preprints), literature-scoped.

## Cost ledger
4 git fetches, 1 Drive search, 1 Drive read, 2 web searches, 1 PDF fetch and pdftotext (1,508 lines; read §1, §12 and the references), no computation, no imports.
