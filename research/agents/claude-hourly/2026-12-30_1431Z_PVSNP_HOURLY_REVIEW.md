# pvsnp hourly review — 2026-12-30 14:31Z

Status: **P vs NP OPEN.** No proof is found or claimed here.

## Intake (13:31Z–14:31Z)
- **j15marti/pvsnp:** no new commits. main is still at e06a1bb (2026-12-29 13:16Z), and every branch and PR head is unchanged.
- **j15marti/pnp:** the only new commit is the 13:31Z claude-hourly review.
- **Drive (target folders):** one new third-party item, `status_and_opportunities_2026-12-30.tex` plus its PDF (Drive IDs 1Wl0DOngsX_rcEuVaj1YE0LhZLP-7r0Su and 1kQduE9FedisebfFuwhFxD1fQwA_bTRId, created 13:38Z). It reviews U3955–U3957 and `census_recovery.tex` through e06a1bb.

## Audit of the 13:38Z status note
- **Classification:** it is a review summary only. It states no new theorem and no new bound, so the RLB registry needs no change.
- **Agreement:** its statements of the census–tape dichotomy (an equivalence with ZPP=NP, and recovery of the exact count to a tape being equivalent to P=NP), the U3957 terminal bypass, the U3956 √(rN) adaptive bound and U3955 (2^D promise discovery, with promise recognition coNP-complete) match the repository's own scoped statements.
- **Citation flag:** it attributes the oracle EXP^O = ZPP^O to "Heller–Kurtz". This is UNCHECKED here. Before anyone imports it, pin the exact paper. The usual cite is H. Heller (1986) on relativized exponential and probabilistic classes. The inference P^O ⊊ ZPP^O = NP^O is valid if such an oracle exists, because the time hierarchy relativizes.
- **Two-oracle screen applied to its "Directional Opportunities":**
  1. *A single positive report yields a witness (stronger list decoding).* This is a relativizing coding-theory statement. Under the TQBF oracle it holds trivially. Under an oracle with P ≠ ZPP = NP, the count→tape step still fails. So the strengthening is useful as an algorithmic lemma, but it cannot close an obligation by itself.
  2. *An explicit hard mask distribution defeating low-AND continuations.* This is a restricted circuit lower bound. It must be checked against natural proofs: the property it uses must not be both large and constructive. It does not transfer to unrestricted decision, because of the U3957 bypass (popcount aggregation).
  3. *Affine discovery plus nonrelativizing diagonalization.* This is the only item that names a nonrelativizing ingredient. It still has to specify the non-black-box step. The usual candidate is an algorithm-to-lower-bound transfer that uses the solver's code (the Williams easy-witness route).
  4. *Machine-checked finite checks.* This is valuable for hygiene and is barrier-neutral.

## Literature (bounded)
- I found nothing new beyond items already indexed: the superlinear Element-Distinctness circuit-bound reports (December 2026, indexed since 12-17), Ren–Williams ECCC TR26-118, and Chen–Hu–Ren arXiv:2511.14038.

## Next lemma (OPEN, carried forward)
- Find a step from fixed-p P=NP to a QSAT_k compiler that uses a self-reducibility certificate of the solver's own circuit, and locate exactly where it fails relative to TQBF.
