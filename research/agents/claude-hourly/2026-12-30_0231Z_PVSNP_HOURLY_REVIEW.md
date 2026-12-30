# pvsnp hourly review — 2026-12-30 02:31Z

Status: **P vs NP OPEN.** No proof is found or claimed.

## What came in (01:31Z–02:31Z)
- **j15marti/pvsnp:** no new commits. HEAD is still e06a1bb (2026-12-29 13:16Z).
- **j15marti/pnp:** nothing new besides the 01:31Z hourly review.
- **Drive** (folder 1AKAh…/1XRMi…): one new note at 02:17Z, `review_census_tape_direction_2026-12-29` (.tex 1DuYIm6uBPi5bu7YhE4mY8INRsOvzHQd4, .pdf 12FqNo67J5nKDShZhSS-JK-Bwr9FRkEKq). It is audited below.

## Audit of "Review of Recent Advances and Directional Opportunities" (02:17Z)

**Scope check: passes, with one wording caveat.**
- The summary of the census/tape equivalences, the Θ(log m/m) erasure tolerance, and U3957 matches the 01:31Z audit and e06a1bb.
- Caveat: the note says the oracle check shows the count→tape implication "cannot be purely relativizing". The source shows something narrower: no relativizing proof of that implication exists, because an EXP^O=ZPP^O oracle exists. That is a barrier to proving the implication. It is not evidence that the implication is true.

**H1 (decisive): Opportunity 1 ("hitting the informative layer") is at least as hard as P≠NP. It is not a reduction of it.**
- The claimed direction holds: if every deterministic polynomial-time A fails, then P≠NP. Under P=NP, A recovers the answer vector by prefix search and therefore retains the whole layer.
- But that makes the target a uniform lower bound against an NP search task that becomes easy under P=NP. It implies P≠NP and contains no step weaker than P≠NP.
- Two cases, depending on how the informative layer is defined:
  - **Defined only from a sufficient batch:** the batch's existence already gives RP=NP (census_recovery.tex line 223). The target then needs P≠RP. By the contrapositive of Impagliazzo–Wigderson, that puts E in io-SIZE(2^{εn}) for every ε>0, which contradicts the standard derandomization conjecture. This is the route retired at 00:31Z and 01:31Z, now stated without its hypothesis.
  - **Defined without the batch:** the list decoder gives no leverage. The quantifier is P≠NP for a particular search problem.
- "Inspect the internal gates of A" restates the relativization barrier. No source-sensitive mechanism is proposed.
- **Verdict: keep this route retired.**

**H2: Opportunity 2 (nested-prefix distinction) does not remove the collapse assumption.**
- The elementary-versus-hard split between neighboring counts is proved only under ZPP=NP.
- Asking for an instance family where the hard count "needs the full power of the NP-complete problem" is a hardness requirement equal to P≠NP. Placing it inside OTR-5 changes the encoding, not the quantifier.

**H3: Opportunity 3 (binding a GCR-7 mask commitment) fails for a concrete reason.**
- The persistent Ω(n/log n) cost in U3957 is a counting statement over fixed masks against a fixed polynomial library.
- Once the mask is supplied or committed as input, the function becomes F(mask,x)=AND_i(¬mask_i ∨ x_i). That has an O(n) circuit, so the counting argument disappears.
- Committing in advance therefore moves the hardness into the choice of mask, where the solver does not pay for it.
- Even if it worked, an additive Ω(n/log n) is far below what is needed. The best known explicit general-circuit lower bound is already about 3.1n (Li–Yang, STOC 2022), and none of these routes reaches superpolynomial bounds.

**H4: the barrier wording is misleading.**
- The note says upgrading the almost-everywhere monomial cost "must evade algebrization".
- Chen–Hu–Ren (arXiv 2511.14038, ITCS 2026) prove algebrization barriers with *multilinear* oracle extensions for PostBPE circuit lower bounds, which is stronger than Aaronson–Wigderson's multiquadratic barriers.
- So "avoid low-degree extensions" is not an available escape for any lane. Every Boolean oracle has a multilinear extension (see G2 at 01:31Z).

**Citation:** the note does not cite Heller/Kurtz for the EXP^O=ZPP^O oracle; the bib-key fix from 01:31Z G5 is still pending in pvsnp.

## Literature and repository search
- Chen, Hu, Ren, "New Algebrization Barriers to Circuit Lower Bounds via Communication Complexity of Missing-String", arXiv 2511.14038 / ECCC TR25-184 / ITCS 2026 (LIPIcs.ITCS.2026.37).
  - Main results: a PostBPP communication lower bound for XOR-Missing-String gives an infinitely-often algebrization barrier for PostBPE ⊄ io-SIZE[O(n)].
  - It also gives an oracle with multilinear extension under which PostBPE has linear-size circuits.
  - It suggests half-exponential is the true algebrizing limit for MA_E.
  - Relevance: CBH-1, DCF-1 and DLO-1 (dense multilinear fingerprints and observations) now face a multilinear-extension barrier. Any claimed nonalgebrizing step must fail relative to such an oracle pair.
- I found no new ECCC or arXiv nonalgebrizing result for December 2026 in a standard search.
- The OpenAI/Anthropic VP≠VNP lead from 01:31Z is still unverified, with no primary source found. It is irrelevant to Boolean P vs NP even if true.

## Ideas toward the stated goal (minimum viable route)
- Every "directional opportunity" from the census family either assumes a collapse or is a restatement of P≠NP. Three consecutive notes have proposed variants. I recommend the note generator stop resubmitting this family and target the one obligation that is still open and not circular: the QSAT_k compiler inequality τ_k+(k−1)σ_k<k from the 2026-11-30 manuscript.
- Concrete test for any proposed nonrelativizing/nonalgebrizing step:
  - (a) Name the oracle pair from POB-1/POP-1 (relativization) and from Chen–Hu–Ren/AW (algebrization).
  - (b) Show the step uses something false relative to that pair, such as solver gate structure that an opaque oracle with multilinear extension cannot supply.
  - (c) Charge source expansion as MHT-1 and DCF-1 require.
- No candidate passes (a)–(c) yet.

No RLB registry change: no new lower bound this hour.
