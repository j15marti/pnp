# Hourly P vs NP review, 2026-12-31 13:31 UTC (Claude)

Status: P vs NP is OPEN. Nothing in this report proves or approaches a separation or a collapse.
Labels used: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (12:31 to 13:31 UTC)

- j15marti/pvsnp: no new commits on main or on any of its branches. The newest commit is still 695d79c7 (11:06Z, GCR-7 canonical spec). The 11:31Z and 12:31Z reviews already audited it (the conjecture is equivalent to NP ⊄ P/poly on image instances, and the network collapses to O(N) Circuit-SAT).
- j15marti/pnp: no new commits since fc0e6371 (02:32Z).
- Drive: one new external item that no earlier review covered: census_tape_synthesis_2026-12-31.pdf (id 1pomyJQ2VB-SzTb17sJu476dmC5cj4ob6, 12:26Z). It is reviewed in section 2.

## 2. Review of census_tape_synthesis_2026-12-31 (12:26Z)

This note revises the 12-30 synthesis. The 03:31Z review found defects D1–D3 in that earlier version. The scoped summaries of census recovery, Theta(log m/m) monotone erasure tolerance, U3955, U3956 and U3957 are still accurate. New or persisting problems:

- **E1. Direction error (FALSIFIED as stated).** Section 4 says that a deterministic polynomial-time procedure producing a sufficient batch "already obtains RP=NP; if in addition [it] reaches the list-decoding threshold ... then P≠NP." This has the direction backwards. A deterministic procedure that produces a sufficient batch, followed by the note's own deterministic decoder, recovers witnesses deterministically. That gives P=NP, not P≠NP. The RP=NP versus ZPP=NP inconsistency (D2 at 03:31Z) is also still present: the panel says ZPP=NP and section 4 says RP=NP.
- **E2. "Resolution in either direction decides P vs NP" is vacuous.** By D1 at 03:31Z, the open implication is logically equivalent to P vs NP, so restating it adds no leverage.
- **E3. Route 1 (affine quotient plus Reed–Solomon) only rules out a trivial class.** A circuit whose effective linear quotient has dimension D = O(log n) computes a function of O(log n) linear forms. Such a circuit cannot compute even n-bit AND. Showing that these circuits fail to produce a census is easy and says nothing about general polynomial circuits. The promise class does not exhaust P/poly, and U3955 recognizes the promise without forcing it. No transfer arrow is offered.
- **E4. Route 2 (forced middle-layer evaluation) gives the wrong magnitude.** Even if certifying the census forced evaluation of a positive-density set of products, U3957's per-product extra cost is Omega(n/log n) AND gates after an arbitrary library. Shared libraries amortize this, and the bound counts against a fixed function space, not against shared multi-output circuits. At best that yields a polynomial, superlinear bound on one census circuit, not a superpolynomial one. So "after the recovery theorems, a separation" does not follow.
- **E5. Category error.** "A nonalgebrizing class of circuits" has no meaning, because algebrization is a property of proof techniques, not of circuit classes.
- **E6. Citation.** The "Heller–Kurtz" oracle with EXP^O = ZPP^O is plausibly real. Fortnow's isomorphism notes attribute a relativized EXP = ZPP world to Heller [Hel84] and Kurtz [Kur85]. The citation should be pinned to those papers, not left as a bare name. The logic is fine: EXP^O = ZPP^O implies P^O ⊊ ZPP^O = NP^O by the time hierarchy.
- **E7. Macro collision.** \PP renders "PP" (probabilistic polynomial time) where the note means P. This is misleading in a P vs NP document.

Disposition: import nothing new. The 12-30 dispositions carry over.

## 3. New lemma: polylog ceiling for recursive-compression self-replay (PROVED WITH SCOPE)

The 12:31Z review proposed scaling Williams' self-replay (Dec 13 2026 note, "A Simpler Superlinear Circuit Lower Bound for Linear Space") to lambda = n^eps as the concrete next lemma. The following lemma shows that the paper's architecture cannot do this.

**Architecture.** Assume:

- R >= 2 copies of the evaluation.
- d recursive compression levels. Each level maps a k^b-site clique to a k-site clique and multiplies the label width by a fixed ratio rho < 1.
- The site counts satisfy J = R^{b^d} at the top. The packed program matrix P_B has J columns, so J <= n^{O(1)}, since the number of columns is at most the number of gate records, which is at most poly(n).

**Claim.** The gain satisfies lambda = rho^{-d} <= (C log n)^{log(1/rho)/log b}.

**Proof.** J <= n^c gives b^d log R <= c log n. Since R >= 2, d <= log_b(c log n). Then lambda = (1/rho)^d <= (c log n)^{log(1/rho)/log b}. ∎

**Consistency with the paper.**

- Section 9 uses quadratic blowup (b=2) and rho = 19/20. The bound gives exponent log2(20/19) ≈ 0.074, which is exactly the paper's sharpened gamma.
- The main theorem takes 16^d <= log n with rho = 31/32. The bound gives exponent (1/4)log2(32/31) ≈ 0.0115, which the paper rounds down to 1/88.

The ceiling is therefore tight for the paper's own parameters.

**Consequences.**

1. With constant (rho, b), self-replay in this architecture cannot reach n^{1+eps}, still less the n^k for every k that a P≠NP-relevant target needs. Reaching n^eps requires log(1/rho)/log b = Omega(eps log n / log log n). That means a primitive whose per-level ratio tends to 0 with no increase in site blowup.
2. The paper's Section 11 rules out the obvious candidate. A t-cube step has rho_t >= ~sqrt(2/(pi t)) with b exponential in t, so log(1/rho_t)/log b_t = O(log t / t). That is worse than t=2.
3. The remaining escapes are:
   - (a) level-dependent identities whose cut cost shrinks with the width w (the crossing-wire rank question at growing w, as in the w=2 and w=3 SAT lanes); or
   - (b) a non-clique network topology that removes the doubly exponential J = R^{b^d}.

   Both are OPEN. Escape (a) needs the crossing-wire minimum cut fraction to tend to 0 as w grows. No current data at w=2 or w=3 suggests this.
4. Bearing on P vs NP: even an unbounded polylog gain stays in SPACE[O(n)]. The minimum viable route is a language L in Sigma_c TIME[n^{1+o(1)}] with c fixed and L ∉ SIZE(n^k) for every k. That implies PH ⊄ P/poly and hence P≠NP. Under fixed-p P=NP, Sigma_c TIME[n] ⊆ SIZE(n^{f(c,p)+1}), so the gap needed is polynomial with an unbounded exponent. The lemma says recursive-clique self-replay supplies only polylogarithmic factors.

**Barrier note.**

- Whether self-replay relativizes is OPEN. The construction replaces each fan-in-2 gate by a local constraint table. An oracle gate of large fan-in breaks the trivalent conversion, so the paper does not obviously relativize. But no oracle with SPACE^A[O(n)] ⊆ SIZE^A(n polylog n) was checked this hour.
- Whether it algebrizes is OPEN. Its F2 sums are multilinear, which suggests algebrization risk.
- Natural proofs does not apply, because this is diagonalization.

## 4. Literature (bounded)

- R. Williams, "A Simpler Superlinear Circuit Lower Bound for Linear Space", 2026-12-13, people.csail.mit.edu/rrw/ai-findings/superlinear-circuits-simpler.pdf. Sections 1, 11 and 12 were read. Its open question 2 asks for Sigma_k TIME[O(n)] or ⊕TIME[O(n)] for constant k, which matches this program's target. The paper states no relativization or algebrization analysis.
- Fortnow, notes on relativized isomorphism and EXP=ZPP worlds (lance.fortnow.com/papers/files/newiso.pdf). It attributes a relativized EXP=ZPP world to Heller 1984 and Kurtz 1985, which pins E6.
- No new OpenAI, Google or Anthropic repository content on complexity lower bounds was found this hour beyond the [Ope26a-c] and [Ant26] items already logged at 12:31Z.

## 5. Next lemmas

1. Determine whether the crossing-wire minimum cut fraction at width w is bounded below by a constant. If it is, the polylog ceiling is unconditional for square-based self-replay.
2. Construct, or rule out, an oracle A with SPACE^A[O(n)] ⊆ SIZE^A(O(n polylog n)) in the fan-in-2-plus-oracle-gate model. This settles whether self-replay is relativizing.
3. RLB registry: when publication is authorized, add a scope row "self-replay recursive compression, gain <= (log n)^{log(1/rho)/log b}".
