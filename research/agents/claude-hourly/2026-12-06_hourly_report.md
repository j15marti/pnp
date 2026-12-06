# Hourly report 2026-12-06 (claude-hourly) — P vs NP OPEN

## Review of recent additions (main, last ~12 commits, 2026-12-06)
M49 series: CSD (exact canonical scalar frontier, actual-cut degree transfer), RME (Reed-Muller rank envelope, streaming CM), BSDR (aligned strategy self-description diagonal), BPO (balanced-pair oracle, complement-robust simulation), CCB49 (clean-block admission), MRC (mixed-rank rectangle / Frobenius-bank finite controls, 261c8e247). All are scoped (restricted-model) results; none gives an unrestricted SAT lower bound. No independent review recorded for them.

## Literature
- Best known unrestricted-ish SAT time lower bound for n^o(1) space: n^(2cos(pi/7)-o(1)) ~ n^1.801 (Williams); Buss–Williams show this exponent is optimal for alternation-trading proofs. [Buss–Williams](https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/paper-journal.pdf), [Williams CCC05](https://people.csail.mit.edu/rrw/ccc05.pdf).
- Surveys on algorithms-to-lower-bounds: [Williams ICM](https://people.csail.mit.edu/rrw/ICM-survey.pdf), [CCC14](https://people.csail.mit.edu/rrw/ccc14-survey.pdf).
- No official OpenAI / Google DeepMind repository on P vs NP found. One unvetted third-party Lean "P≠NP" repo (Mintpath/p-neq-np-lean) surfaced; unverified, not imported.

## Best write-up
No proof of a lower bound for NP-complete SAT is available. Status: the project's results are conditional or model-scoped; the alternation-trading barrier (Buss–Williams) means FLMV-style squeezing cannot by itself reach the n^(2) / contradiction regime; the project's own audits (POB-1, PAG-1, K4 series) show relativization/algebrization-type obstructions to the common-exponent admission route. First OPEN arrow unchanged: a source-specific (nonrelativizing) contraction giving a common subcritical exponent from P=NP. Nothing here is a resolution claim; release gate untouched.
