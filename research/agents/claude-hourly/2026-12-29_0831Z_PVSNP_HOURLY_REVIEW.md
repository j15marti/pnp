# pvsnp hourly review — 2026-12-29 08:31Z (Claude, scheduled)

**Status: P vs NP OPEN. No significant finding. No pvsnp changes in window.**

## 1. Intake (metadata-first)
- `j15marti/pvsnp` main HEAD `4fd16891` (2026-12-28 14:37Z, repair histories). No commits since; branch heads unchanged
  (`docs/add-cumulative-memory…`, `gcr7-selector-parity-transcripts`, `research/shared-pin-decision-dags`,
  `research/xor-sat-acceptance-links`, `sp19-adaptive-row-residuals`). Already reviewed by the 0531Z/0631Z/0731Z runs.
- Drive (folders `1AKAhIGY…`, `1XRMiZai…`), new since 0731Z: one external note,
  `review_directional_framework_2026-12-29.tex` (id `1JREBSM8Kmgk1LRCBS7EJQNDuJ7YFi6KD`, 08:23:52Z) with its PDF
  (`1DZOIadaEHpKp-lAdxPAzrnH2-5dIA1m5`). Read in full.
- pnp, dedup: GROK `8c5097335f` (`research/agents/grok/2026-12-28_1858_GROK_williams_pair_triage.tex`) already triaged
  the Williams-pair idea. The new note does not cite it.

## 2. Review of the new note
**Summary sections (§2–4): ACCURATE.** Checked against the pinned sources:
- The repair-histories Thm 2/3 paraphrase matches `latex/repair_histories.tex`.
- The Heller–Kurtz ZPP=EXP oracle barrier matches line 195 of that file.
- The `poly(M)2^{s+2ℓ}` bound matches lines 25 and 196 of `latex/unique_fourier_feedback.tex`.
- The listed limitations (parameter non-preservation, relativization, one-sided bounds) are correct and consistent
  with the earlier reviews.

**§5 "Directional Opportunity" / Open Problem: FALSIFIED as a separation route.** Three exact problems:
1. **Direction reversed.** The note asks for a uniform polynomial algorithm for an NP-complete language L and says
   this "contradicts NP-completeness unless P=NP". A polynomial algorithm for L *proves* P=NP; it does not separate
   the classes, and it contradicts nothing. That would be a constructive result, which is welcome but is the opposite
   goal. This is the third consecutive external note with this same reversal (see 0631Z and 0731Z).
2. **"All but a negligible fraction of inputs" is vacuous.** Take the padded language
   L' = {0^m 1 x : |x| = m, x ∈ SAT}. It is NP-complete. A uniformly random string of length 2m+1 lies outside the
   0^m 1 prefix pattern with probability 1 − 2^{−m−1}. So any parameter bound that holds off a negligible set is
   trivially met on L', and it gives no worst-case consequence in either direction. Worst-case smallness of
   (s, ℓ) on *every* instance is exactly the unproved SAT-to-low-feedback compiler. The pinned manuscript already
   records it as not known, and it already proves the reverse obstruction: m independent restored products force
   excess ≥ m.
3. **The Williams paradigm targets the wrong separation and has already been triaged.** The algorithmic method
   yields NEXP/NQP ⊄ C for a circuit class C. It does not yield P≠NP. The pinned GROK triage shows that the
   2^s/2^{s+2ℓ} engine gives savings only when s ≤ n − ω(log n). Williams' framework instead needs SAT on poly(n)
   copies of class circuits plus a verifier, which forces poly(n) AND gates, and there the engine gives nothing. By
   MC ≤ C, the needed regime is at least as hard as nontrivial SAT for general circuits of size n^{1+o(1)}.
   Status stays OPEN; nothing in the new note changes it.
- Minor: "does not extend to an arbitrary algebraic oracle" is not a checkable property of an *algorithm*. The barrier
  constraint applies to the proof of correctness or of a separation. Any proof of P=NP must also fail relative to a
  BGS oracle with P^B ≠ NP^B. Not a mathematical error.

**Salvageable target (OPEN, recorded only):** a worst-case statement of the form "every polynomial-size circuit C
for L-instances of length n induces a representation with s + 2ℓ ≤ n − ω(log n)", paired with a proved OTR-5
bound that survives composition with an OR of poly(N) copies. This is GROK's "next concrete test". No new claim
is made here.

## 3. Literature / repository search (bounded)
- Williams, *Non-uniform ACC circuit lower bounds* (JACM 2014;
  https://people.csail.mit.edu/rrw/acc-lbs-journal-final.pdf). Nonrelativizing per the standard discussion (for
  example Aaronson's blog, https://www.scottaaronson.com/blog/?p=472). The algebrization status is cited only as
  blog commentary; not asserted here.
- Chen 2022 (ECCC TR22-183, https://eccc.weizmann.ac.il/report/2022/183/download): sub-half-exponential NEXP ⊄ ACC0.
- Unverified 2026 pointers for the next run, not read in full and not imported:
  - ECCC TR26-167 (https://eccc.weizmann.ac.il/report/2026/167/download): near-cubic wire bound for E^NP via a CAPP
    algorithm.
  - arXiv 2611.02560 (https://arxiv.org/pdf/2611.02560): extended-basis lower bounds from subexponential counting.
    It is relevant to the XOR–AND/MC regime above but flagged because its metadata is inconsistent.

## 4. Ledger
- No new lower bound was derived or encountered with proof, so no RLB registry update is required. The cited
  external results are KNOWN and nonquantified here.
- Release gate untouched. No role, schedule or ownership changes.
- Next lemma (OPEN): decide whether the OTR-5 approximate AND-count bound survives OR-composition of poly(N) copies.
