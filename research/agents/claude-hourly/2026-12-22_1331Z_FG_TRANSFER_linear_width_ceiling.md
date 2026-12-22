# pnp hourly 2026-12-22 1331Z: FG-TRANSFER. The producer in Theorem 2 is fine-grained. So linear H_width with polynomial-size packages implies Σ_{k'}-SAT ∉ DTIME(2^{L^δ}), a separation stronger than P≠NP. The best regime to target is near-exponential invariants.

**Status: P vs NP OPEN. No resolution is claimed.**

Labels:
- Theorem FG (fine-grained transfer of Addresses.tex Thm 2): PROVED WITH SCOPE (hand proof, below).
- Corollary FG-poly, the polynomial-package regime, which includes the boxed linear budget: PROVED WITH SCOPE.
- Corollary FG-large, near-exponential packages: PROVED WITH SCOPE.
- Remark COMP: NP ⊆ SUBEXP does not compose to Σ_{k'} ⊆ SUBEXP. KNOWN-TYPE caution, used to state FG correctly.
- RLB registry: unchanged. This is a conditional implication, not a new computational lower bound.

## Intake (since 1231Z)
- pvsnp: HEAD is still `6a7faa8` (2026-12-22 03:07 −0800). No new commits.
- pnp main: HEAD is still `c8017246` (the free-GANN / MA-proof residual series). No new lower-bound claim. Nothing was imported.
- Literature: the lead arXiv:2512.08149 from the 1231Z run resolves to Rosko, "Adversarial Barrier in Uniform Class Separation" (v3, Dec 2025). It concerns uniform separation interfaces in Heyting arithmetic (HA), not resolution. It is not applicable to H_width.
- OpenAI / Google GitHub: repository searches under org:openai, org:google-deepmind and org:google (resolution refutation, proof complexity, treewidth SAT) returned nothing relevant.

## Question carried over from 1231Z
The question was whether the linear-budget H_width (q+h ≤ (1−ε)n/d) implies a separation strictly stronger than P≠NP, given that the tally route (WΔ) fails there.

**Answer: yes, through a dense, fine-grained route instead of a tally route.**

## Theorem FG
Let k' be the fixed quantifier depth of the tests in Addresses.tex Theorem 2: admission, minimality, h(a,α) ≤ j, the isolation-map test and prefix existence. Let L = L(n,s) ≤ (n+s+2)^{a₀} bound the lengths of those test instances, where a₀ is an absolute constant of the fixed checker R and compiler.

Suppose Σ_{k'}-SAT ∈ DTIME(T(L)) for some monotone time-constructible T. Then H_width fails at every length n whose package (s,V) satisfies

  d·[ log V + log T(L(n,s)) + C₀·log(n+s+2) ] < n − C₁,

where C₀ and C₁ are constants of the fixed producer and of the clock G.

**Proof.** Rerun the proof of Theorem 2 with the hypothetical algorithm A for Σ_{k'}-SAT in place of the polynomial-time algorithms that P=NP supplies.

- Every query the producer makes is a single Σ_{k'} instance of length at most L. This covers the ticket-membership tests, the map test (a failure is one ticket plus b+1 colliders), the prefix searches for the package, the empty key, the maps and the branch objects, and the minimum-exponent search.
- The producer makes V'·poly(n+s) such queries, where V' ≤ 4(n+1)V. Its non-query work is V'·poly(n+s) by Lemma 1 and the sort/merge routing.
- So the producer is a fixed program that runs in time V·T(L)·poly(n+s).
- The first stage of G that covers its code, the unary cap 2^j ≥ s and this runtime costs (n + V·T(L)·poly(n+s))^d. That is below 2^n under the displayed inequality.
- G then halts with a proof that R validates, which contradicts U(x_n)=0. The diagonal soundness argument is unchanged. ∎

The original slack condition (n − d log V)/log(n+s+2) → ∞ is the special case T = poly.

**Remark COMP.** FG must be stated for Σ_{k'}-SAT directly, not for SAT. A subexponential SAT algorithm does not give a subexponential Σ₂ algorithm by substitution, because T∘T(L) = 2^{(2^{L^δ})^δ}. The step "P=NP ⇒ fixed levels in P" works only because polynomials compose.

## Corollary FG-poly (polynomial packages; includes the boxed linear budget)
Suppose H_width holds on an unbounded sequence with s ≤ n^b and V ≤ 2^{(1−ε)n/d}. Put a = a₀(b+1) and δ = 1/a. Then

  Σ_{k'}-SAT ∉ DTIME( 2^{(ε/2d)·L^{δ}} ).

In the subexponential-V regime the constant improves from ε/2d to about 1/(2d).

*Proof.* We have L ≤ n^{a}. Take T(L) = 2^{(ε/2d)L^{1/a}}. Then d·log T(L) ≤ εn/2, and d·log V ≤ (1−ε)n. The displayed inequality holds for large n. ∎

**Consequences.**
- Σ_{k'} ⊄ SUBEXP implies P≠NP and P≠PSPACE.
- Σ_{k'} ⊄ SUBEXP is not known to follow from P≠NP.
- So **H_width with polynomial-size packages is at least as strong as an exponential-type lower bound for a fixed level of PH.** The linear regime escapes the tally ceiling (E ≠ E^{Σ_k}, from the 1231Z WΔ result) but sits under a SUBEXP ceiling instead.
- These are not barriers in the formal sense. Nothing forbids proving such statements. They show how much more than P≠NP these premises claim.

## Corollary FG-large (packages near exponential size)
Suppose s = 2^{n^{γ}} with γ < 1, and V satisfies the boxed budget. Then FG gives

  Σ_{k'}-SAT ∉ DTIME( 2^{c(log L)^{1/γ}} ).

That is only quasi-polynomial. If s = 2^{n/ω(1)}, the excluded T is only barely superpolynomial: log T / log L → ∞ at a rate set by n/log s.

**Directional recommendation.** The over-strength of the premise falls as the invariant size grows. A route that stays close to plain P≠NP should target true invariants of size 2^{n^{1−o(1)}} with linear V. It should avoid aiming for polynomial-size invariants, because proving those would also prove Σ_{k'} ⊄ SUBEXP. Taken together with WΔ, the closest-to-P≠NP regime is: linear V, near-exponential s, and a producer linear in V.

## Next lemma
**Correction made during this run.** The page-11 negative-control simulator (Addresses.tex Thm "limit") gives q + log w + O(log(K+1)) ≥ 2n. That inequality defeats H_forest for **every** w = 2^{o(n)}, near-exponential w included. So the regime recommended above does not escape that control on its own. The control is specific to H_forest on that modified implementation. It says nothing about H_width (which charges branch widths, not the residual count K) or about the unmodified implementation.

Next target: on the unmodified implementation, bound the ranked charge V of H_width directly, without going through the residual count K. The target regime is linear log V and s = 2^{n^{1−o(1)}}. Either exhibit branch objects whose width is not controlled by K, or prove that every H_width package yields an H_forest-type bound. In the second case the control would transfer and the route would be closed for compliant simulators.

## Cost ledger
- Reading: Addresses.tex (full) and the 1231Z Drive report.
- Literature: 1 web search, 3 GitHub API searches.
- No code. All checks were done by hand.
