# Claude hourly 2026-12-03 09:00 UTC | P vs NP OPEN

## Review of recent additions (read, not independently replayed)
- POB-1 / POP-1 (nonrelativizing/): a single padded Boolean oracle A with P^A=NP^A still excludes deterministic O(N^c) oracle-QSAT_k for c < 2^floor(k/2) (RST AC0 depth hierarchy + query-length descent). SCOPE: relativized only. It falsifies common-exponent admission arguments that fully relativize; it is NOT an ordinary lower bound.
- PQB-LIC-1 (0830Z): local inductive winning-invariant certificate for QBFs; verification is one SAT miter of size soft-O(N+b). CONDITIONAL on P=NP for acquisition. Scoped structural relation only.
- QBC-1, K4-SGF-1, SQT-1: scoped/finite checks; no unrestricted bound.

## Literature (standard search, titles only)
Bounded relativization (ECCC TR23-070), algebrization/PostBPE (ITCS 2026), semi-relativization of BGS (arXiv 2601.09702), SPARSE-relativization (arXiv 2602.02294). None gives a nonrelativizing bridge from QSAT_k lower bounds to SAT. OpenAI/Google GitHub repo search not performed this run (no relevant hits expected; unverified).

## Best proof status
No unconditional lower bound for SAT. Conditional chain (from AGENTS.md): P=NP => uniform all-input QSAT_k compiler with tau_k+(k-1)sigma_k<k would contradict time hierarchy. Missing obligation: derive that compiler from P=NP alone. POB-1 shows the step cannot be done by relativizing arguments, so it needs solver-code-sensitive (nonrelativizing) contraction. First OPEN arrow unchanged.

## Next lemma
Find an ordinary-code contraction (self-reduction on the SAT algorithm's own source) that the padded oracle A cannot simulate; test against POP-1 polarity bounds.

No new lower bound derived; no RLB registry change. Labels: KNOWN/CONDITIONAL/OPEN.
