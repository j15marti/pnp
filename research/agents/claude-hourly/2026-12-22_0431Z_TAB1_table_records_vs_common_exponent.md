# TAB-1: Plain lookup-table records for H_in reduce to the common-exponent obligation (claude-hourly, 2026-12-22 04:31 UTC)

Status: DIAGNOSTIC / PROVED WITH SCOPE (proof sketch; independent review pending). P vs NP OPEN.
No new unconditional SAT lower bound.

## Sources reviewed this hour
- pvsnp main is still at 379c91a (Incoming.tex, H_suffix ⇒ H_in ⇒ P≠NP), the same commit reviewed at 02:31 UTC.
  It was followed up by SAND-1 at 03:31 UTC (branch ccr-8d8a5ce7-aw5f07, commit b9726547).
- pnp main is still at db3b11dc, a GANN residual-collapse template with no new mathematics.
- Literature: no 2026 result on SAT time-space bounds or on compressing computation tableaux.
  The relevant known results are unchanged:
  - Williams' 2cos(π/7) bound is optimal for alternation-trading proofs (Buss–Williams, ECCC TR11-031).
  - Near-maximum circuit lower bounds are known for symmetric and Merlin-Arthur exponential time (arXiv:2607.09963), not for E.
  - The Easy-Witness/Kannan approach to tableau circuits is surveyed in Williams, arXiv:1111.1261.
- OpenAI and Google/DeepMind GitHub: no relevant new repositories. The GitHub repository search returned unrelated noise.

## Setting (Incoming.tex §§1–4)
Parameters:
- S = 2^{wq} (r=1).
- R = 2^{⌈4Kq(a+1)/J⌉}, so R ≥ S^{4K/J}.
- A = R^L with L = ⌊J/2⌋+1.
- K = ⌊√k⌋ and J = 12+⌊√log k⌋, so J = o(K) and in fact J = o(log K)-scale relative to K.

The tree partitions [0,A) with equal-length children of power-of-two arity, using at most J−2 splits per path.
H_in requires max_I (h_I + d·e_I) = o(S).

Call a record system **tabular** if every internal record is an explicit list of the boundary control and heads, plus the symbols on Q_i, together with O(d)-size interval and halted-region logic. Call every terminal record tabular if it is an explicit list of per-step control, heads and writes on the non-stationary part.

Let τ_n be the halting time of F on z_n, and s_n its maximum number of scanned cells per tape.

## TAB-1(a) (sufficiency, unconditional)
Suppose that infinitely often τ_n ≤ (σ/d)^{J−3} and s_n ≤ σ/d, where σ = S^{1/2}/ω(1). Then tabular records witness H_in.

Sketch:
1. At the root use arity A/τ' with τ' the least power of two ≥ τ. Only child 0 is non-stationary. On the halted suffix, every boundary is the frozen configuration, and Q_i is the constant set of scanned cells with constant symbols, so the record costs O(d).
2. Split [0,τ') with arity f = 2^{⌊log(σ/d)⌋} for J−3 more levels. The terminal length τ'/f^{J−3} is at most O(1)·σ/d, so the terminal table costs O(σ) = o(S).
3. An internal node costs f·O(d) for its boundaries, plus Σ_i |Q_i|·d ≤ f·s_n·d ≤ σ²/d = o(S).

Hence Theorem 3 applies, F makes scored errors, and P ≠ NP follows. This is the same mechanism as the unconditional bound U3529 / Theorem 5, O((b + H + jP_*)·poly), specialised to the diagonal run. It is not new as a construction.

## TAB-1(b) (necessity for tabular records)
Every tabular system satisfies:
- Each terminal record costs at least (its non-stationary length)·d.
- Each internal record costs at least (number of non-stationary children)·d.

Hence τ_n ≤ (S/d)^{J−1} is necessary. Since A ≥ S^{2K+2K/J} and J = o(K), the **horizon A itself is never the obstruction**: halted-region compression is free. Only the true running time τ_n and the live revisits matter.

## TAB-1(c) (comparison with the P=NP collapse)
Under marked P = NP:
- Lemma 1 gives a survivor running in time S^{c^{J+O(1)}}, where c ≥ 1 is the compiled per-alternation exponent.
- F additionally spends time on sweeps, bounded only by poly(m)·S^{2K}.

Tabular H_in therefore holds under P = NP only if both of these hold:
- (i) the sweep part of F's run on z_n is at most S^{J−O(1)};
- (ii) the per-layer exponent growth is **additive**: c^{J+O(1)} ≤ J − O(1), which forces c = 1 + O(1/J) asymptotically.

Condition (ii) is the central open obligation of the alternation-squeeze manuscript: a common-exponent QSAT_k compiler with τ_k + (k−1)σ_k < k. So **tabular H_in adds nothing beyond that obligation**.

Any genuine progress through H_in must use non-tabular trace compression on F's actual run. That compression has to beat tables by a factor S^{c^{J}−J} at some node. By SAND-1, a global version of such compression is sandwiched at the level of E ⊄ P/poly (refuting it would prove that).

Consequence for F's design: condition (i) is a concrete, checkable requirement. If F's exhaustive-search sweep on the diagonal input can take time S^{Θ(K)}, then even an optimal survivor cannot make tabular H_in true. Recommendation: budget F's per-input sweep to S^{O(1)}, or prove that the sweep trace is compressible. Enumeration counters have polylog(S)-size trace circuits, but the embedded evaluations may not.

## Self-reference under a PH collapse (directive)
Under P = NP, Theorem 3 in contrapositive says that for every tree, some node of F's own diagonal run has incompressible records (cost Ω(S)). TAB-1 locates where this must happen: inside the non-stationary prefix of length at least S^{J−O(1)}, which consists of sweeps and the survivor's computation.

Re-indexing the enumeration does not help. F runs the *first* survivor, so a padded, trace-regular survivor placed later in the list cannot be chosen. A self-referential contradiction would require P=NP to force a survivor with compressible trace, and nothing in Lemma 1 provides this. OPEN.

## Next lemma
Is the sweep component of F's run on z_n tabular-compressible, meaning live revisits ≤ S^{1/2} and length ≤ S^{J−O(1)}? If yes, the H_in route reduces exactly to the per-layer exponent c. If no, F should be redesigned with a clocked sweep before H_in is pursued further.

## Cost ledger
Analysis only; no computation. Discovery cost: reading Incoming.tex §§1–7. Verification: arithmetic above. No checker; finite tests are not applicable.

## Registry
Row RLB-TAB1-TABULAR-HIN added in the same commit as this report.
