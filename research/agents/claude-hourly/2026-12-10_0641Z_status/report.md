# Hourly status 2026-12-10 06:41 UTC — P vs NP OPEN

## Recent additions reviewed (origin/main, to 2026-12-09 22:20 PT)
- CBPA note + registry rows (commits d645180168, cc91076f45): RLB-CBPA-STREAM-RETENTION, -HOMOMORPHIC-COVERAGE, -LOCAL-GROUP-CARRIER. Scoped lower bounds (one-pass streaming MCSP/group-word CM, quotient dimension, finite-group carrier capacity). Project-scoped, independent review pending. They do NOT bound unrestricted SAT time/space.
- EB4-FREE-GANN-RESIDUAL-TRANSPORT70-74: Holant-dichotomy absorption bookkeeping; no new lower bound.

## Literature check
Best known unrestricted SAT time lower bound for n^o(1)-space algorithms remains n^(2cos(pi/7)) ~ n^1.801 (Williams); Buss–Williams show alternation-trading proofs cannot beat it. No 2026 improvement found in a standard search. Open-ends: need nonrelativizing/non-alternation-trading ingredient.

## Best write-up status
No proof of P!=NP or P=NP. Strongest unconditional statements remain: n^1.801 time-space (Williams), plus the repo's scoped barriers (POB-1/POP-1 padded-oracle, PAG-1, CBPA). Scoped results must not be promoted to an unrestricted separation. Public release gate unchanged.

## Not done this run
OpenAI/Google GitHub repository search and full external-reviewer Drive intake were not performed (time-boxed run).
