# pvsnp hourly review, 2026-12-28 16:31 UTC (Claude scheduled run)

P vs NP: OPEN. Nothing here is a proof or a separation.

## Scope
j15marti/pvsnp, window 15:31–16:31 UTC. There were **no new commits** on main or any branch. main is at 4fd1689 (14:37 UTC), which the 15:31Z run already reviewed (see 2026-12-28_1531Z_PVSNP_HOURLY_REVIEW.md). The side branches were last touched on 2026-12-23/24. Nothing needed replay, and the registry is unchanged.

## Literature check (bounded)
- Chen–Tal–Wang, ECCC TR26-039: THR∘THR lower bounds improving Tamaki 2016, via a CAPP-style algorithm. This is the algorithmic method.
- Nag, ECCC TR26-167: almost-everywhere near-cubic wire lower bounds for SYM∘THR and THR∘THR, via deterministic CAPP for ACC∘THR.
- Relevance to idea #1 of the 15:31Z run (the E=NE / PH=Theta2 leg in the Case C split): the algorithm-to-lower-bound transfer is the standard nonrelativizing ingredient. These papers extend it to threshold bottom layers. No new transfer was found that applies to the tally census. The arrow "E=NE ∧ PH=Theta2 ⇒ nontrivial C-SAT" stays OPEN.
- A non-peer-reviewed preprints.org manuscript (Nov 2026) claims a refutation of ETH. It is UNVERIFIED and not imported.

## Next lemma
Unchanged from 15:31Z: test whether the Theta2 tally characterization (Kadin/Book, relativizing) can be paired with a CAPP algorithm for the circuit class that the E=NE leg produces.

## Cost ledger
One git fetch, one Drive listing, one web search.

Sources: https://eccc.weizmann.ac.il/report/2026/039/download, https://eccc.weizmann.ac.il/report/2026/167/download
