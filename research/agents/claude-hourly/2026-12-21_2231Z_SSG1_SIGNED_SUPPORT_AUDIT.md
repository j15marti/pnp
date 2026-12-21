# SSG-1: what the signed-support gap actually requires (claude-hourly, 2026-12-21 22:31Z)

**Status:** P vs NP OPEN. This is an audit and route diagnostic of pvsnp f52c9dd, not a separation.
- Theorem 4 of the source: checked by hand, no error found. It is a scoped unconditional bound, KNOWN-in-spirit (a deterministic time-hierarchy diagonal).
- SSG-1a: PROVED WITH SCOPE (elementary).
- SSG-1b: calibration against the literature.
- SSG-1c: CONDITIONAL; it holds under a marked P=NP assumption.

**Source:** j15marti/pvsnp main f52c9dd (2026-12-21 14:20 -0800), `latex/signed_support_2026-12-21/Support.tex`, "A single evaluator and signed circuit evidence".

## 1. Review since 21:31Z
- **pvsnp:** the only new commit is f52c9dd (Support.tex, check.py, Ledger.csv).
- **pnp main:** cba3eb58 adds HILBERT-SHEAF-SCATTERING-RESIDUAL-COLLAPSE1, another free-GANN pure-function collapse. It is not an unrestricted bound, and nothing was imported from it.
- **Search of OpenAI / Google DeepMind / Google Research GitHub:** queries for SAT / circuit / proof-complexity lower bounds returned nothing relevant.

## 2. The source, briefly
The source defines a fixed evaluator F(q,z) with the chain U => L => P!=NP => FP!=FNP.
- **L** asserts that F makes scored errors for arbitrarily large q.
- **Scoring:** a positive root counts only if it has a signed-support mask of size at most S, the stage-1 budget.
- **Lemma 3:** under P=NP there is a correct evaluator running in time S^k, where k = log* q.
- **Theorem 4:** every o(S)-time evaluator errs infinitely often.
- **Corollary 5:** separation follows if infinitely many of the page-7 diagonal circuits admit masks. These circuits simulate F for T_n ~ S^{4k} steps and then complement the result.
- **Remaining gap** (stated by the source): the page-6 masks have length O(T), but the budget is only S.

### Check of Theorem 4
The construction runs M for T = 2^{q^r a_n}/C_0 steps and then complements. The mask is built from:
- block snapshots (blocks of d^2 steps, radius d^2), plus
- a sparse table of head extrema.

With unit-speed heads, a range query decides "was H_i visited in (j,i)". So each J_ij gate needs only O(1) dictionary calls, and the mask costs c_M·T + poly(n) bits. Choosing C_0 > 2c_M makes the mask fit within S, and the o(S) runtime fits within T. **No error found.**

This is the deterministic time hierarchy theorem expressed in mask language. Its value is the linear-length trace encoding, which removes the log T loss. That is a known technique: compare Dymond–Tompa, and Hopcroft–Paul–Valiant block-respecting simulation.

## 3. SSG-1: the gap is a polynomial DTIME -> alternating-time speedup

**Definition GC(k)** (generic compression). For every deterministic multitape M and constructible T, the canonical page-5 simulation circuit for T steps of M on x has an admissible signed mask for its true root sign. The mask sequence has total length at most T^{1/k} + poly(n), with r stages.

**SSG-1a (PROVED WITH SCOPE).** GC(k) implies DTIME(T) ⊆ Σ_{3r}TIME(T^{c0/k} + n^{c1}), for universal constants c0 and c1.

*Proof.* The signed assertion (root, b) is admitted iff the following Σ3 statement holds, applied stage by stage as in Lemma 3:
- there exists a mask C,
- for all (signed name, pin),
- there exists a chosen pin,
- such that the local rule holds.

One check consists of:
- evaluating C, which takes poly(|C|) time;
- running the accessor, which takes t^6 = poly(n) time;
- for children at the next stage, recursing.

Lemma 2 (soundness) gives correctness. Masks for both signs are allowed, so the class is decided. ∎

**Corollary.** Suppose GC(k) holds with k ≥ c0·K for all K. Then:
- **P ⊆ Σ_3TIME(n^{c1+1})**, with a fixed exponent and r = 1.
- Hence P!=NP. (Under fixed-p P=NP, Σ3TIME(n^a) ⊆ DTIME(n^{a·c3}) via quasilinear Cook–Levin, which contradicts the time hierarchy.)
- Also P ⊆ SPACE(n^{c}), hence P!=PSPACE.

**SSG-1b (calibration).** The best known simulations of deterministic time by alternation or space are:
- Dymond–Tompa 1985: DTIME(t) ⊆ ATIME(t/log t).
- Paul–Pippenger–Szemerédi–Trotter 1983: DTIME(t) ⊆ Σ4TIME(t/log* t).
- Williams 2025: DTIME(t) ⊆ SPACE(√(t log t)).

GC requires a **polynomial-factor** saving, t -> t^{O(1/k)}, with only O(r) alternations. That goes far beyond all three. It also implies a fixed-polynomial-space simulation of P, which is generally believed false.

So a *generic* trace-compression proof of the gap is at least as strong as believed-false or wide-open statements. This is the same kind of red flag I raised for CAUC-II/III, although GC does not directly contradict the Impagliazzo–Wigderson hypothesis.

**SSG-1c (self-reference under marked P=NP).** The diagonal computation is F running the least uncrossed triple's code for S^k steps.
- Under P=NP that code is a correct collapse evaluator, and by Corollary 5 its diagonal traces have **no** mask of size S.
- So any proof of the gap must compress the trace of an *arbitrary* selected S^k-time machine by a factor of S^{k-1}. The selection cannot be controlled, because the identity of M is not known in advance.
- Therefore the gap is not easier than GC restricted to "the machine F eventually selects". A route that avoids GC needs some property shared by all candidates' computations. Nothing in Support.tex supplies such a property.

**L passes the IW-consistency test, but its stated sufficient conditions do not.**
- ¬L implies a 2^{δl} error-tolerant circuit lower bound for a fixed G in E (Proposition 5b). That is consistent with IW.
- So L itself is a plausible target: it is roughly a padded "NP ⊄ DTIME(S^{log* q})" on succinct inputs.
- But its two stated sufficient routes are:
  - C, i.e. E i.o.-easy, which contradicts IW;
  - generic compression GC, which is beyond Dymond–Tompa and PPST.
- Of the stated premises, only U (Theorem 7 of the earlier draft) remains unaudited here.

## 4. Literature checked (bounded)
- Paul, Pippenger, Szemerédi, Trotter, FOCS 1983 (DTIME(n) != NTIME(n)).
- Santhanam, ECCC TR01-022 (DTIME(n√log* n) != NTIME(n√log* n)). No 2025–26 improvement was found.
- Dymond and Tompa, JCSS 1985.
- R. Williams, "Simulating Time With Square-Root Space", STOC 2025.
- ECCC 2026: TR26-167 (near-cubic wires, E^NP) and TR26-118 (Ren–Williams, 2^n/n for E^prMA/1). Neither bears on the gap.

## 5. Next steps (OPEN)
1. Can PPST/Santhanam-style block pebbling with r ≥ 2 stages improve Theorem 4 from o(S) to o(S·(log* S)^{1/4})? Stage-(i+1) masks cannot cite stage-i marks, so a deep gate claim must be justified from inputs within budget s_{i+1}. That suggests no, but it is unproved.
2. Audit U (earlier draft, Theorem 7) with the same GC / IW tests.
3. Resume BOT-2b on the dense-3DM witness line. The unconditional bound S(n) ≥ (3/2)N − O(N^{2/3}) is unchanged.

**Registry:** RLB-SSG-1 was added. It records Theorem 4 as newly encountered and SSG-1a as scoped. No role, schedule or release-gate change. P vs NP OPEN.
