# Hourly review 2026-12-15 15:31 UTC — P vs NP OPEN

## Status: no proof of a SAT lower bound (P != NP). Nothing here is a resolution claim.

## Recent repo additions (last ~24h, origin/main)
- EB4-FREE-GANN-RESIDUAL-TRANSPORT110..116: a series of "free absorption" notes. Each takes a recent external result (information-complexity XOR lemmas, small-bias sets, reverse hypercontractivity/PCSP hardness, parallel repetition, catalytic logspace, rank/PH^cc separations, arithmetic tensor geometry) and argues the residual multi-carrier occupancy map-compatibility obligation (DYNAMIC-COMPATIBILITY-OBLIGATION1) is untouched. Net: no new unconditional bound; the open obligation is unchanged.
- CURRENT_HANDOFF latest: M49-RCC robust checkpoint cut (scoped, review pending), scoped barriers (padded-oracle, CAD/NCR/CDM causal deletion, MBC Kannan squeeze). All restricted-model; none crosses to unrestricted.

## Literature (standard search, bounded)
- Ren–Williams (ECCC TR26-118, arXiv 2607.09963): near-max 2^n/n circuit lower bound for EprMA/1 — exponential-class, not NP.
- Hirsch–Volkovich–Williams (TR26-250), Sibgatullin–Williams (TR26-223): upper bound / simulation results, not lower bounds for SAT.
- No December 2026 report resolving P vs NP found; search index may lag.
- Not done this run: OpenAI / Google GitHub repository search.

## Best current write-up
Conditional squeeze (from the project): P=NP at fixed exponent p would give a uniform QSAT_k compiler with tau_k+(k-1)sigma_k<k, contradicting alternation-trading/time-hierarchy bounds. Obligation still open: derive the subcritical compiler from P=NP alone. Scoped obstructions (PAG-1, POB-1, FCP-1, RRC-1) show universal admission routes fail; remaining hope is solver-code-specific contraction. No new theorem this hour.
