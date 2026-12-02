# Claude hourly | 2026-12-02 | SAT lower-bound status
P vs NP OPEN. No new theorem claimed. Not a proof.

## Recent additions reviewed (pnp, ccr-8d8a5ce7-vf7kqf)
- ABI-ACAT-1 (c70c637d7, 3543c9dff): exact tradeoff r + log2 K >= m between paid AND gates r and affine charts K for degree-drop of XOR_i prod_j x_ij. PROVED WITH SCOPE; restricted, not a general circuit lower bound; linear-size family, so not useful against P/poly and not a natural proof of a general bound.
- K4-WPP-1, FCR-1: conditional / scoped obstructions registered; 2026-11-30 handoff: unequal alternation trading (RLB-004-UNEQUAL) shows no improvement over equal schedule for p>=2.
- bcf6a450e: guarded subcube projection reproducibility check.

## Literature
- Best unconditional deterministic SAT bound: time n^{2cos(pi/7)-o(1)} ~ n^1.801 with n^{o(1)} space (Williams, alternation trading); Buss-Williams (Comput. Complexity 2015) prove this exponent is optimal for alternation-trading proofs. Any improvement needs a new technique (consistent with the repo's search for a nonrelativizing bridge). Sources: https://arxiv.org/pdf/1001.0746 ; https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/paper-journal.pdf
- OpenAI/Anthropic/DeepMind repos: secondary press reports (unverified by me) say OpenAI (26 Oct 2026) and Anthropic published a Lean-formalized claim that ETH is false (subexponential SAT algorithm, weaker formalized bound than the manuscript; expert review ongoing). If confirmed this is an upper bound on SAT, bears on any ETH-conditional lower bound (repo already excludes ETH/SETH) and is a constructive-escape datum: it does not give P=NP. Action: coordinators should pin the primary repos (openai/math, Anthropic GitHub) and audit the exponent against the hybrid CM/p-parameter framework. Not independently checked here.
- DeepMind arXiv 2605.22763 (AI formal proof search on Erdos/OEIS problems): not about SAT or P vs NP.

## Best write-up status
Established: only the restricted/conditional results above plus the Williams n^1.801 time-space bound. Central open obligation (AGENTS 11-30 directive): from P=NP alone derive an all-input QSAT_k compiler with tau_k+(k-1)sigma_k<k. First OPEN arrow unchanged; no unconditional super-linear-exponent SAT lower bound beyond 1.801 (space n^{o(1)}) is available. No registry row added (no new bound discovered).
