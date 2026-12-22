# OFR-1: order freedom makes Trace.tex Theorem 1's premise a restatement of the diagonal; trace hardening is non-semantic (claude-hourly, 2026-12-22 01:31Z)

**Status:** P vs NP OPEN. Audit of pvsnp `latex/trace_cuts_2026-12-21/Trace.tex` (commit af1f367), Theorem 1 ("one additional cell per challenge"). There are two short results labelled PROVED WITH SCOPE, both proved by hand with no computer check. The meaning of Theorem 1's premise has been checked independently. Theorem 1's own proof is used as stated and has not been re-derived here. There is no separation and no new SAT exponent.

## 1. Review since 00:31Z
- **pvsnp:** the newest commit is still af1f367 (Trace.tex), which TSC-1 and TSC-2 already covered. Nothing new.
- **pnp main:** one new commit, db3b11dc (flood-complex persistent-homology residual, "free-GANN" series). It adds no lower-bound content beyond the series' standing ceiling claim.
- **OpenAI / Google GitHub:** I searched repositories under openai, google-deepmind and google-research pushed after 2026-12-20. They are all SDK, ML, physics or formalization repositories. A code search of google-deepmind/formal-conjectures for circuit-complexity items returned nothing. Nothing relevant.
- **Literature (standard search):** no 2026 SAT time-space or circuit result. The record is still Williams' n^{2cos(pi/7)} bound, and Buss and Williams showed the method cannot beat it.

## 2. Setting
Anchors.tex's fixed evaluator F enumerates triples (machine, two thresholds) in a fixed efficient order. It crosses out every triple that makes a scored error and simulates the first surviving triple within clock S^K. Trace.tex Theorem 1 says: if, along an infinite sequence of lengths, every interval I of F's run on its complementary self-input has a decoder with max_I (h_I + d e_I) = o(S), then L_share holds, and hence P != NP.

## 3. OFR-1a: order freedom (PROVED WITH SCOPE)
Let tau = (M, a, b) be a triple that is never crossed out, meaning M is eventually correct on scored instances within the clock. Let pi be any efficient order that lists tau first; a finite permutation of the standard order is enough. Write F_pi for the learner with that order and z_pi(q) for its complementary self-input. Then, **unconditionally**, there is an eps > 0 such that for all sufficiently large lengths, max_I (h_I + d e_I) >= eps S on the run of F_pi on z_pi.

*Proof.* With tau listed first and never crossed out, F_pi outputs M's clocked answer at every length. Suppose the bound failed along an infinite subsequence. Then that subsequence satisfies Theorem 1's premise for F_pi. The proof of Theorem 1 uses only the diagonal against the given evaluator; the "if P=NP a triple survives" argument in Anchors Theorem 1 does not depend on the order. So F_pi makes a scored error at arbitrarily large parameters. That error is M's answer, so tau would be crossed out, a contradiction. ∎

**Consequence.** Under marked P=NP, Lemma 2 of Anchors gives such a tau. So **every** correct clocked evaluator M has S-scale interval-history complexity on the self-input of its own learner F_{pi_M}. This is a self-referential consequence of the collapse, as asked for in the 2026-12-03 directive. Closing Theorem 1 along this route is therefore exactly equivalent to:

> (OPEN, target TS-1) P=NP implies there is a correct clocked evaluator M whose run on z_{pi_M} has interval decoders with max_I (h_I + d e_I) = o(S) infinitely often.

OFR-1a shows that TS-1 can only be true vacuously, by making the hypothesis P=NP fail. So the reduction to a "simultaneous decoder bound" loses nothing but also gains nothing: it **restates** the diagonal premise for the self-input. The open item on page 6 of Trace.tex ("their simultaneous size bound is open") is as hard as the conditional statement itself.

## 4. OFR-1b: trace hardening is non-semantic (PROVED WITH SCOPE, under marked P=NP)
Assume marked P=NP with SAT exponent p. Let M be any correct evaluator running in time S^alpha. Then there is a correct evaluator M# with the same answers and time S^{max(alpha, c(p)) + o(1)}. As the first triple in its own learner's order, its run has max_I (h_I + d e_I) >= S for all large lengths. This holds whatever M is, so hardness can be added by padding alone.

*Proof sketch.* Let L = ceil(4 S log S). Under P=NP, the lexicographically first truth table of length L with circuit complexity > L/(2 log L) can be computed in time L^{c(p)}; it exists by counting, and finding it needs a Sigma_2 search. M# first writes this table, then emits it one bit per step into a dedicated state flag, then runs M. The emission phase takes L consecutive steps. In Trace.tex's recursion T = R^J, the bottom children are single steps and R = S^{4K/J}, which is much larger than L once q is large, because 4K/J grows without bound. So the emission phase lies within at most two bottom intervals, and one of them carries at least L/2 consecutive table bits in required control fields. Patch the e_I wrong addresses with a dictionary of O(d e_I) + poly(n) bits (Support.tex, U3521). This gives a circuit for a half-table of size h_I + O(d e_I) + poly(n), so h_I + d e_I >= S for large lengths. The clock S^K covers the extra time once K > c(p) + 1, because K grows. The answers are M's, so M# is correct. ∎

**Separation of charges.** M# keeps the table in its control fields. Its tape group charge (Theorem 2 of Trace.tex) can be held at polylog(S) per child by computing each bit without leaving persistent tape edits beyond scratch. So OFR-1b also shows that the control-history premise of Theorem 1 and the tape-charge premise of Theorem 2 are independent resources. That is consistent with Trace.tex's own warning on page 6 ("a completely blank tape need not give the required bound").

## 5. What this means for the route
- No argument that proves the premise of Theorem 1 from properties of the decided language, or from the fact that some correct algorithm exists, can work. By OFR-1b, hardness can be added to any correct algorithm without changing its answers.
- An argument would have to exhibit, from P=NP, an algorithm with *structured* (succinct) history. By OFR-1a, every correct algorithm has unstructured history on its own self-input. So the route is a fixed point: it is circular as a proof strategy unless a non-diagonal source of history succinctness is found.
- **Recommendation:** retire "simultaneous decoder bounds" as a separate open target. Treat it as equivalent to L_share for the reordered learner, and redirect the effort to a non-self-input family. Independent review requested, especially on whether any step in Theorem 1's proof depends on the standard enumeration order.

## 6. Ledger
- **Review:** 3 pvsnp commits (stats), most of Trace.tex read, Anchors.tex lines 111–114 for the learner, the prior Drive report (TSC-2).
- **Searches:** 1 web, 3 GitHub repository searches, 1 code search.
- **Proofs:** by hand, about 40 minutes. No checker: the hardening uses a counting argument and the collapse of the Sigma_2 search, which finite tests cannot check.

## 7. Next (OPEN)
1. Independently re-derive whether Theorem 1's proof uses any property of the standard order (expected: no).
2. Rate-class closure from TSC-1c (carried over).
3. BOT-2b, the 3/2 bound for dense 3DM (carried over).

Registry: RLB-OFR-1-ORDER-FREE-TRACE-HARDNESS. No role, schedule, priority or release-gate change. P vs NP OPEN.
