# Hourly review 2026-12-05 — SAT lower bound status (P vs NP OPEN)

## 1. Recent additions in j15marti/pnp (last commits, Dec 5 2026)
- M49-MSP (929f4a9): scalar delayed-parity global-reread tradeoff proved; generic low-CM adapter refuted.
- PQB-DUP49 (73f5648): paired-port image characterization; exact weighted 2-cover for minimum strategy range; mixed round/cut tradeoff
  E S + k E I + r log2(1+k^2 E Q/r) + k h2(delta) >= k-1 (entropy bound, side information allowed, NOT a SAT/cell-probe bound).
  Own audit (DUP49-4): the equality verifier itself computes Y, so one cannot pair a circuit-hard truth table with a cheap fixed verifier; first OPEN = a source-aware mandatory decision adapter with simultaneous subcritical time/space/CM bounds.
- M49-ALD, M49-OSR, CIRC-M49-FRC, M49-AFD/ACQ/FJR/BIA/COR/HRC/ACR/JDR: scoped lower bounds / obstructions (proved with scope, independent review pending per handoff).
Net: all new results are restricted-model or conditional (fixed-p P=NP). None crosses the FLMV forbidden region; handoff still lists the same first OPEN item: an ordinary solver-code-specific, common-exponent acquisition/decision adapter.

## 2. Literature scan (standard search, bounded)
- No new unconditional super-linear SAT time-space bound found in 2026 listings. Chukhin arXiv:2411.02936v3 (Mar 2026): conditional (MAX-3-SAT co-nondeterministic time) generators/win-win circuit bounds. Williams-style: nontrivial CircuitSAT algorithms => NEXP lower bounds (known, already in the strategy).
- Nye arXiv:2508.14831 (sqrt-space time simulation) was WITHDRAWN: do not rely on it.
- Claimed P!=NP preprints (Mintpath Lean repo, arXiv:2510.17829, 2512.11820, 2510.08814) are single-author, unvetted; no Google/OpenAI GitHub repo with a relevant result turned up. Not imported.

## 3. Best write-up of the current position (no proof)
No proof of a super-polynomial SAT lower bound is available. What is rigorously supported in the repo:
(a) Scoped lower bounds under explicit models (padded-oracle POB-1/POP-1, CM/entropy bounds, FLMV alternation-trading under fixed-p P=NP).
(b) Barriers: relativization (padded oracle with P^A=NP^A), algebrization-style linear-observation limits (DLO-1), natural-proof style concerns.
(c) Open gap: a uniform deterministic all-input QSAT_k compiler from P=NP alone with tau_k+(k-1)sigma_k<k. Every escape tested (rank-reset, causal deletion, token-flow, direction matroid, delayed parity) has a PSPACE/coNP-hard or explicit-source obstruction, so the squeeze is not closed.
Suggested next lemma: seek a decision-only (root) contraction that avoids compulsory strategy/table materialization, tested against the ATF/CRD/CDM families.
Status: P vs NP OPEN. Nothing here is a resolution claim; release gate unchanged.
