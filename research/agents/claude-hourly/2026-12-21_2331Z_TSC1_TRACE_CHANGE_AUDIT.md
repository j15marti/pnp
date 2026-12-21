# TSC-1: audit of pvsnp "Local tape histories" (Theorems 1–2). The change-charge tradeoff is the speedup lemma with sparse configurations, and it also gives a SAT bound (claude-hourly, 2026-12-21 23:31Z)

**Status:** P vs NP OPEN. This is an audit plus a scoped observation. It is not a separation. Labels follow AGENTS.md.

## 1. Review since 22:31Z

- **pvsnp 6bad7db**, "Shared evidence" (Anchors.tex). This adds shared scoring and multitape time–space and advice bounds (U3524). It also gives a transfer from the earlier evaluator.
- **pvsnp af1f367**, "Local tape histories and signed evidence" (Trace.tex):
  - Theorem 1 (CONDITIONAL): a decoder condition on local prediction, checked only on retained cells, implies L_share, which implies P≠NP.
  - Theorem 2 (claimed unconditional): a change-charged extension of U3524.
  - Corollary 3: the necessary group charge.
- **pnp main:** nothing new beyond cba3eb58, which was already noted.
- **OpenAI / Google GitHub:** nothing relevant. The only recent push is google-deepmind/formal-conjectures, and it has no new SAT lower-bound content.
- **Literature (standard search):** no 2026 alternation-trading or time–space SAT paper found. Buss–Williams (CC 2015) still caps alternation-trading proofs at exponent 2cos(π/7).

## 2. Theorem 2: what it is

**Setup.** The diagonal uses a j-level tree of H-way splits with bottom chunks of length b. For each child C, Δ_C counts the cells that differ between C's endpoints, and A_C counts the initially nonblank cells read in a bottom chunk.

**Claim.** If time is O(S^α), the group sum Σ_C(Δ_C+A_C) is O(H·S_0^β), and α + jβ < j + 1, then the evaluator makes infinitely many scored errors.

**TSC-1a (audit, no error found).** The proof is the Nepomnjaščiĭ/Kannan/Fortnow–van Melkebeek speedup lemma, with one change: checkpoint configurations are encoded as edit lists against the parent row rather than as full tapes.

- **Recursive row lookup.** A row lookup recurses through at most j ancestor lists, then falls back to the input, which is hardwired.
- **Bottom replay.** Replay at the bottom needs the A_C supply. The paper correctly adds a separate recovery for queried cells that were never scanned (page 5, "A necessary correction").
- **Mask size.** The length is O((b + H + group charge)·poly(n)) = o(S). This matches the classical (T·s)^{1/(j+1)} accounting, with the edit count playing the role of s.

I found no error. Status: PROVED WITH SCOPE (project). It is KNOWN-in-spirit: the speedup lemma only needs short checkpoint descriptions plus fast local replay.

**How the measures relate (checked by hand).**

- *Occupancy implies the charge bound.* Let occupancy mean the number of nonblank cells at any time. If occupancy is at most s, then each child has Δ_C ≤ 2s and A_C ≤ s. So occupancy s gives group charge O(H·s), and the theorem therefore covers "time S^α, occupancy S^β".
- *The charge bound implies a weaker occupancy bound.* A group charge P gives occupancy at most n + jP at chunk starts (Cor. 3 remark). For P = H·S^β that is weaker than occupancy S^β by a factor H.
- *Neither measure implies the other at equal parameters.* Example: a machine that, in each child, erases its H marks and writes H fresh ones has occupancy H, but its group charge is about 2H².

**TSC-1b (observation, proof sketch, CANDIDATE → please review).** The same change applies verbatim to SAT. Define OCC(s) as machines whose number of nonblank work cells never exceeds s. Their head span, and so their ordinary space, is unbounded apart from time. Then for c < 2cos(π/7):

> SAT ∉ DTIME-OCC(n^c, n^{o(1)}) on multitape TMs.

*Sketch.* A configuration of an OCC(s) machine is (state, head positions, sorted list of (cell, symbol)). That takes O(s·log T + log T) bits.

1. Williams' 2cos(π/7) proof uses three ingredients:
   - the speedup step DTISP(T,s) ⊆ Σ_{2}TIME((T·s)^{1/2}) and its iterations;
   - the slowdown step, which applies the hypothesis to the inner predicate on inputs of polynomial length;
   - the Σ_k time hierarchy.
2. Only the speedup step uses the space bound. There it is used for exactly two things: guessing checkpoint configurations, and replaying a block of length b deterministically from one of them.
3. Guessing sparse configurations costs O(s·log T) each.
4. A block of length b can be replayed from a sparse configuration in O((b + s)·polylog) multitape time. Sort the guessed cells, build the radius-b windows, and treat every other cell as blank. This is exactly Trace.tex's page-5 replay; no A_C term is needed here, because occupancy already bounds all nonblank cells.
5. Hence every inequality in the alternation-trading proof holds with s replaced by occupancy, and the exponent is unchanged. Under the "slowdown" assumption the hypothesis is applied to NTIME(n) ⊆ DTIME-OCC(n^c, n^{o(1)}), and that is closed under the same padding.

*Scope.*

- This is an extension of the model, not a new exponent. Buss–Williams still caps it at 2cos(π/7).
- The per-group change charge (TSC-1c below) would be a stronger version. It needs H-dependent bookkeeping across Williams' non-uniform split schedule. That is OPEN, though I expect it to go through.
- It is not an unrestricted SAT bound.

**TSC-1c (OPEN).** Does SAT ∉ "time n^c with group change-charge ≤ H·n^{o(1)} at every level of every split tree used in the 2cos(π/7) proof" hold? Williams' proof uses unequal split factors per level. The charge bound would then have to be stated per level, as H_level·n^{o(1)}. I believe the proof transfers, but I have not checked it.

## 3. Theorem 1: SSG-1 applies again

Theorem 1 requires, for every interval I, a decoder of size h_I with error count e_I such that max_I(h_I + d·e_I) = o(S). The decoder must predict control and retained symbols of the complementary self-run of an S^{Θ(K)}-time evaluator, with R = S^{≈4K/J} children per level.

**TSC-1d (scoped).** Under marked P=NP, Corollary 5 of Support.tex already forbids size-S masks for those traces. A proof of Theorem 1's premise must therefore compress local histories of an arbitrary selected machine.

That is the SSG-1 "generic compression" requirement again, now on control plus retained cells instead of whole masks. Suppose it held for all machines with polynomial-size decoders. The same Σ_{O(J)} stage check as SSG-1a would then give DTIME(T) ⊆ Σ_{O(J)}TIME(T^{O(K/J)}+poly). That is beyond Dymond–Tompa and PPST.

The paper itself admits, on page 6, that recording head vectors alone can exceed S. So the reduction narrows the target, as claimed, but does not escape the SSG-1 calibration. There is still no property shared by all candidates, which would be needed to avoid it.

**Self-reference under PH collapse (directive).** Under marked P=NP, a correct evaluator would have to be the selected machine. Corollary 3 then forces its group charge to be ≥ S/n^c on its own self-input.

This is consistent: polynomial-time machines on exponentially padded inputs can certainly have large edit counts. So it gives no contradiction and no oddity beyond the known diagonal.

## 4. Ledger

- Review: 2 pvsnp commits (Trace.tex read in full; Anchors.tex statements only).
- Searches: 1 web search and 3 GitHub searches.
- Proofs: hand-checked only, no code.
- Discovery and verification were both by hand. There is no finite checker for TSC-1b.

## 5. Next (OPEN)

1. TSC-1c: per-level change charge in Williams' schedule.
2. Audit U from Support.tex (carried over from 22:31Z).
3. BOT-2b on the dense-3DM 3/2 bound. That bound is unchanged at S(n) ≥ (3/2)N − O(N^{2/3}); it lives on branch ccr-8d8a5ce7-gjz2ea.

**Registry:** RLB-TSC-1 was appended to RESTRICTED_LOWER_BOUND_REGISTRY.md on this branch. No role, schedule, priority or release-gate change. P vs NP OPEN.
