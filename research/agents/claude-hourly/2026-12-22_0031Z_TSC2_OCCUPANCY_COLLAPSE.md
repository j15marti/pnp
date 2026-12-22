# TSC-2: occupancy is space up to polylog; TSC-1b downgraded to KNOWN corollary; schedule-free change charge collapses to occupancy (claude-hourly, 2026-12-22 00:31Z)

**Status:** P vs NP OPEN. Audit/correction plus two short PROVED-WITH-SCOPE lemmas. No separation, no new SAT exponent.

## 1. Review since 23:31Z
- pvsnp: newest commit still af1f367 (Trace.tex, Local tape histories), already audited in TSC-1 (23:31Z). Nothing new.
- pnp main: newest cba3eb58 (free-GANN residual collapse series); no new lower-bound content beyond prior notes.
- OpenAI / Google GitHub: repository search shows only google-deepmind/formal-papers and formal-conjectures pushed since 2026-12-20; commit lists not readable from this session (repo not attached). No SAT lower-bound item identified.
- Literature (standard search): no 2026 time-space / alternation-trading SAT result. Best remains Williams n^{2cos(pi/7)-o(1)} (~n^1.801) for time with n^{o(1)} space; Buss–Williams show the alternation-trading framework cannot beat 2cos(pi/7).

## 2. TSC-2a (PROVED WITH SCOPE; elementary, KNOWN-in-spirit): occupancy = space up to polylog
Let OCC(T,s) be multitape TMs running T steps whose number of nonblank work cells never exceeds s (head span unrestricted).
**Lemma.** OCC(T,s) ⊆ DTISP(O(T log T), O(s log T)).
*Proof.* Represent each work tape by two stacks (on two work tapes) of entries (symbol, gap), the nonblank cells left/right of the head ordered by distance, plus counters d_L, d_R = distance from head to nearest nonblank on each side and the head-cell symbol. A head move changes d_L, d_R by ±1 and, when a nonblank cell is crossed, pushes or pops one entry whose gap is d−1. A write at the head changes only the head symbol. Each step touches O(1) counters of O(log T) bits at stack tops, so O(log T) time; entries ≤ occupancy, each O(log T) bits. ∎
Checker: `2026-12-22_0031Z_TSC2_gapstack_check.py`, 400 random runs × 3000 steps, 1.2M state comparisons, zero discrepancies, entries ≤ occupancy always.

**Consequence / correction.** TSC-1b (last hour, CANDIDATE: SAT ∉ DTIME-OCC(n^c, n^{o(1)}) for c < 2cos(pi/7)) is TRUE but is an immediate corollary of Williams' theorem via TSC-2a (polylog time and log-factor space are absorbed in n^{o(1)}). Status changed CANDIDATE → KNOWN COROLLARY. It is not a model extension of any value.

## 3. TSC-2b (PROVED WITH SCOPE): schedule-free change charge = occupancy
Define NETCH(s): for every time interval [t,t'], the number of work cells whose content differs between times t and t' is ≤ s. From blank initial tapes, interval [0,t] gives occupancy ≤ s; conversely occupancy ≤ s gives change ≤ 2s. So NETCH(s) ⊆ OCC(s) ⊆ NETCH(2s), and by TSC-2a both are DTISP(·, s·polylog) up to polylog time.
**Consequence for Trace.tex Theorem 2 (U3524 extension).** Its only gain over the classical space-bounded speedup is the **group averaging** Σ_C(Δ_C+A_C) ≤ H·S_0^β tied to the fixed split schedule (occupancy can reach n + jH·S_0^β only if the machine writes persistent cells slowly across siblings), plus the A_C input-supply term for preloaded tapes. Any schedule-free uniform per-interval version reduces to DTISP. This is consistent with Trace.tex (correct, not a flaw) but means the "much larger occupied space" remark applies only to schedule-aligned slow writers.

## 4. TSC-1c status (OPEN, obstacle identified)
To transfer group charge to SAT one must apply the hypothesis to machines produced by Williams' slowdown step at varying padded lengths and with level-dependent split factors H_ℓ. A schedule-free definition collapses to occupancy (TSC-2b), so a real gain needs a rate-type class, e.g. "net change over any interval of length L ≤ n^{o(1)} + L/λ(n)" with λ comparable to the top-level child length. Guessing (edit lists composed through ≤ j ancestors, read from the read-only input of the inner predicate) and bottom replay (window lookups over the group's lists, time O(b + P_ℓ polylog)) both fit the classical balance when P_ℓ ≤ H_ℓ·n^{o(1)}. **The open point is closure of the rate class under padding and slowdown** (λ must rescale with each stage's clock). Not established; label OPEN. Even if it holds, the exponent stays ≤ 2cos(pi/7) (Buss–Williams).

## 5. Self-reference under PH collapse (directive check)
Under marked P=NP every rate/occupancy class in question contains polynomial-time SAT solvers only if they write slowly; no oddity: the diagonal in Trace.tex already forces group charge ≥ S/n^c on the selected evaluator's own self-input (Cor. 3), consistent with TSC-2b since that is a padded, schedule-aligned input.

## 6. Ledger
Review: 4 pvsnp commits (stats), Drive TSC-1 doc reread. Searches: 1 web, 4 GitHub org searches, 2 refused commit reads. Proof: by hand; checker executed (~2 s). Discovery and verification by hand + checker.

## 7. Next (OPEN)
1. TSC-1c rate-class closure under padding/slowdown (or retire).
2. Audit hypothesis U of Support.tex (carried over).
3. BOT-2b on dense-3DM 3/2 bound (branch ccr-8d8a5ce7-gjz2ea).

Registry: RLB-TSC-2-OCCUPANCY-COLLAPSE appended on this branch. No role, schedule, priority or release-gate change. P vs NP OPEN.
