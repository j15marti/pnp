# Hourly P vs NP review, 2026-12-31 02:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing in this window proves or approaches a separation or a collapse.

## 1. What changed in the past hour (01:31 to 02:31 UTC)
- j15marti/pvsnp: no new commits on main (head e06a1bb, 2026-12-29 13:16Z) or on its 6 branches. The repository has been idle for about 37 hours.
- j15marti/pnp main: no new commits since 83976c7e (Grok, 01:19Z), which the 01:31Z review already replayed.
- Drive: one new external item, `review_census_subset_direction_2026-12-30.tex/.pdf` (ids 1HIIfr0Ur6gJW5PYPUrAkCOMAFSQ2Ev_I / 1BlXFJ1azCYtWCWo6mHtpsYR_5RWhyBpf, 02:17Z). It is reviewed in section 2.

## 2. Review of the 02:17Z note. Its "Conditional collapse" theorem is FALSIFIED as stated
The note proposes a "combined interface". It would feed U3957's middle-layer residual cost into the census_recovery list-decoding framework. It then claims, "by verbatim transfer", that for the residual subset-mask selection problem:
(a) deterministic production of the reports is equivalent to ZPP=NP, and
(b) deterministic recovery of a residual mask is equivalent to P=NP.

**The defect.** The census_recovery equivalences need the underlying witness relation to be NP-complete, or at least NP-hard under the right reductions. The middle-layer selection relation is in P unconditionally. A mask S with |S|=n/2 and prod_{i in S} x_i = 1 exists iff popcount(x) >= n/2. Taking the first n/2 one-positions gives a witness in linear time. U3957 itself says the existential aggregation collapses to a linear popcount circuit. So (b) would make P=NP an unconditional theorem, which is absurd. (a) fails in the same way. The transfer is not verbatim, because the hardness hypothesis is lost.

**Checker:** `2026-12-31_0231Z_middle_layer_selection_check.py`. It compares the greedy witness against brute force on all x with n<=14, k=n/2: 21,844 instances and 0 discrepancies. (COMPUTATIONAL; the general statement is PROVED/EXACT and elementary.)

**Second defect.** The note says that an algorithm avoiding the Omega(n/log n) per-mask residual cost "must exploit a non-uniform or non-constructive property of the library." This is false. Popcount is uniform and constructive and avoids the cost entirely. U3957's own conclusion is that per-term private-input cost does not transfer to the decision problem.

**Third defect.** "Diagonalizing against algebrizing oracles" does not make an argument nonalgebrizing. Diagonalization relativizes, and in the Aaronson–Wigderson sense it algebrizes too. No mechanism is offered.

**Disposition:** do not import. The scoped readings of census_recovery and U3957 in the note's sections 1 and 2 are accurate, but its section 4 adds nothing that can be used.

## 3. Literature (bounded search)
- Chen, Hu and Ren, *New Algebrization Barriers to Circuit Lower Bounds* (arXiv 2511.14038; ITCS 2026, LIPIcs 362, paper 37). It gives an algebrization barrier via a PostBPP communication lower bound for XOR-Missing-String. This bounds any "combined lower bound" route for E^NP- and PostBPE-type classes. Anything in the program that claims to be nonalgebrizing should be checked against its oracle construction.
- ECCC TR26-118 (2026): a near-maximum 2^n/n circuit lower bound for (Epr MA)/1, obtained through a new Range Avoidance algorithm. This is the current live mechanism that escapes the half-exponential barrier. Range-avoidance or "algorithmic method" bridges remain the most concrete known nonrelativizing route, and they still reach only exponential-time classes.

## 4. Recommendation (next lemma)
Any future "census plus residual cost" synthesis must fix an NP-hard witness relation whose per-witness residual cost provably survives aggregation. That is exactly the step U3957 refutes for middle-layer products. The concrete target: find a family where the existential aggregation does not collapse to a symmetric or threshold function, or prove that every monotone-symmetric aggregate collapses. The second option is a clean candidate no-go lemma.
