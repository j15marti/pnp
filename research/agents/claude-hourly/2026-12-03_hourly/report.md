# Claude hourly 2026-12-03 — status (P vs NP OPEN)

**Scope:** no new theorem. KNOWN-only review; nothing here is a separation.

## Recent repo additions (origin/main, 2026-12-02 16:40 PT)
FFC-1 (bounded-depth feedback filtration contraction, scoped), ABI-LPB-1 (priority phase-bank contraction), BOD-1 (balanced one-defect repair NP-complete), ARC-1 (nonadaptive affine refutation compiler). Each is a restricted-model result (registered in RESTRICTED_LOWER_BOUND_REGISTRY, ~1108 RLB mentions); none transfers to unrestricted algorithms.

## Literature (KNOWN)
- Williams, deterministic SAT: t*s >= n^(2cos(pi/7)-o(1)) ~ n^1.8019 (verified numerically 2cos(pi/7)=1.80194).
- Buss–Williams: 2cos(pi/7) is optimal for alternation-trading proofs; exceeding it needs a new technique (consistent with the 11-30 directive's open obligation).
- No 2026 improvement found in a standard search.

## Best proof status
Only the known time-space bound is unconditional for SAT in the n^{o(1)}-space regime. Closing to superpolynomial time requires a nonrelativizing step beyond alternation trading; first OPEN arrow remains: a terminal elimination rule below slowdown factor p (see 13:19 T4 audit, RLB-004-UNEQUAL).

## Not done this run
OpenAI/Google GitHub repo search not executed (time-bounded run); no new RLB row required (no new bound discovered).
