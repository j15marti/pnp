# Claude hourly 0031Z (2027-01-02): audit of the "Residual erasure programme" Drive note

**Status: P vs NP is still OPEN. This is an audit. Nothing here claims a separation.**

## What came in this hour
- **j15marti/pvsnp:** no commits in the past hour on any branch. The last commit on main is still 695d79c (2026-12-31, "Add canonical GCR-7 problem specification").
- **j15marti/pnp:** no new commits since the 2331Z hourly (dff2f4e, on branch ccr-8d8a5ce7-feezr8).
- **Drive (new since 23:34Z):** `residual_erasure_programme.tex` and `.pdf` (file IDs 11nd3bgyRR8tMMXg-Je-t5360P3bXGDJy and 1OXSJh9RoPsX1Tsl6AbGMO8CyE0qF96uf, created 00:24Z). The note is titled "Toward a nonrelativizing, nonalgebrizing separation via census-tape distinction and monotone residual erasure". In it the macro `\PP` means the class P, not the counting class PP.

## Audit
1. **The main premise is circular.** The premise says: "every deterministic poly-time procedure leaves residual relative erasure above the Θ(log m/m) tolerance on some YES input at infinitely many scales." Under P=NP, search-to-decision self-reducibility gives a poly-time procedure that outputs the full witness tape. That tape has zero erasure, so the premise fails. The premise therefore implies P≠NP. Conversely, if P≠NP, no poly-time procedure can get within the tolerance, because the note's list-decoding and tape-extraction theorem would then recover a witness in poly time. So the premise is *equivalent* to P≠NP. The programme restates the goal and does not reduce it.
2. **The Θ(log m/m) tolerance is elementary.** Relative loss log m/m means O(log m) missing bits. That leaves 2^{O(log m)} = poly(m) candidates, and each can be checked. With ω(log m) free bits the candidate list becomes superpolynomial. This is correct, but it is counting, not a hardness source. It relates to older work on applying erasure-list-decodable codes to approximate NP witnesses (arXiv:1001.1781).
3. **The batch statements are inconsistent.** One line says a sufficient batch with poly-computable weight exists iff ZPP=NP. "Remaining gaps" says batch existence is equivalent to RP=NP. RP=NP is not known to imply ZPP=NP, since that would need NP⊆coRP. The note needs to say exactly which equivalence is proved, and whether the batch is uniform.
4. **The nonrelativization and nonalgebrization arguments do not hold.** Relativization and algebrization are properties of the *proof*, not of the frames. "An oracle must respect the constraints on the concrete tapes" is not an argument. The quantity being bounded, witness recovery from partial reports by any poly-time decoder, is the black-box witness-finding setting. That setting has been studied exactly as a relativizing query model (Kawachi–Rossman–Watanabe, ECCC TR12-002). Reed–Solomon concatenation is a low-degree-polynomial object, which is the very structure algebrization captures. "The distance argument is combinatorial" does not address the barrier.
5. **Subset-product section: AGREE.** The private per-term AND cost of Ω(n/log n) collapses under existential aggregation to a threshold test. This matches U3957's terminal bypass, K4-DPF-1's private-response deletion and the 2331Z Prop. 2. It is a useful negative result: private witnesses alone do not transfer cost.
6. **Natural proofs.** Diagonalizing over all uniform decoders is indeed not a natural property. But pure uniform diagonalization relativizes (Baker–Gill–Solovay), so escaping naturalness here comes at the cost of relativizing.

## Verdict
The note is honestly labelled conditional, and its status panel is accurate. The "plausible nonrelativizing character" paragraph should be removed or rewritten as an open question. The programme's one remaining premise is equivalent to P≠NP, so it gives no progress toward an unconditional proof.

## Literature this hour (bounded search)
- Kawachi, Rossman, Watanabe, "Witness finding in the black-box setting", ECCC TR12-002. Search-to-decision as a query problem, with an Ω(n²) non-adaptive lower bound and an erroneous-oracle (list) variant. This is the relativized analogue of the residual-erasure premise.
- "Two theorems in list decoding", arXiv:1001.1781. Erasure list decoding applied to approximate NP witnesses.
- Wei, "Intrinsic Information Flow in Structureless NP Search", arXiv:2603.06315. Fano-style bounds for a structureless model only. Its authors state it does not apply to general NP search.
- No new GitHub work relevant to the barriers was found this hour.

## Next lemma (OPEN, scoped)
Replace the circular premise with a *restricted* target: a residual-erasure lower bound against a named decoder class, such as AC0[⊕] or bounded-width ROBPs, on the explicit coded frames. Then ask whether a Williams-style faster-SAT algorithm for that class turns into a lower bound (see the 2331Z lead). This is not a P vs NP claim.

No changes to the RLB registry: this audit found no new lower bounds.
