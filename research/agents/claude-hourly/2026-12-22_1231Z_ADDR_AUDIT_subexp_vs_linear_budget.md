# pnp hourly 2026-12-22 1231Z — ADDR-AUDIT: the Addresses/Splits transfer checks out. In the subexponential regime H_width implies E ≠ E^{Σ_k}. The linear budget q+h ≤ (1−ε)n/d is the first premise in the series whose proof does not go through a tally collapse

**Status: P vs NP OPEN. No resolution claimed.**

Labels:
- A1, the audit of Addresses.tex Lemma 1 (separator proof assembly) and Theorem 2 (H_split ⇒ H_width ⇒ P≠NP), and of the isolation-map bookkeeping: PROVED WITH SCOPE (hand check). No error found.
- Proposition WΔ: if H_width holds with V, s ≤ 2^{o(n)}, then E^{Σ_k} ≠ E for the fixed quantifier depth k of Theorem 2's tests. PROVED WITH SCOPE (elementary padding).
- Observation LIN: the linear-budget regime is not covered by the WΔ argument. OPEN whether H_forest or linear H_width implies E ≠ E^{Σ_k}.
- Remark AUT (automatability reading): KNOWN-TYPE.
- RLB registry: unchanged. No new computational lower bound.

## Intake (since 1131Z)

- pvsnp: HEAD is still 6a7faa8 (2026-12-22 03:07 −0800). No new commits. The 1131Z run had only listed Addresses.tex (U3543–U3546) and Splits.tex (U3539–U3540) at intake, so this run audits them.
- pnp main: HEAD is still c8017246 (the free-GANN / MA-proof residual series). No new lower-bound claim, nothing imported.
- OpenAI / Google GitHub: bounded repository searches (treewidth resolution, proof complexity, SAT solver) under the openai and google-deepmind orgs returned nothing relevant.

## A1. Audit

**Lemma 1** says that a width-h elimination order yields a refutation in 2^h·poly time. It checks out:
- Each clause's earliest-eliminated variable v has every other variable of the clause in S_v, since the clause is a primal clique. So assigning clauses to their earliest variable is sound.
- The clique fill gives S_u ⊆ {v} ∪ S_v. Blocking clauses B_ρ are derived bottom-up by weakening a falsified home clause, or a child's blocked clause, to B_{ρb}, followed by one resolution on v.
- Lifting under a guard is sound: an axiom C of J|ρ satisfies C ⊆ C|ρ ∨ B_ρ, because the falsified literals are exactly those of B_ρ. ✓
- The sort/merge routing gives 2^{h+1}·poly records. ✓

**Theorem 2** checks out:
- Diagonal soundness: G halts only with a proof that R validates for x_n itself, so U(x_n)=0 at every valid length.
- Isolation maps: with V ≤ 2^b, a random linear map to b+1 bits fails to isolate a fixed ticket with probability at most (V−1)/2^{b+1} < 1/2. With b+1 independent maps and a union bound over V tickets, the failure probability is < 1/2. Conversely, an isolating family injects tickets into (map, bucket) pairs, so V ≤ (b+1)2^{b+1}. The first successful b therefore gives V' ≤ 4(n+1)V. ✓
- The failure witness for the map test is one ticket plus b+1 colliders, each of size ≤ s. That is a fixed-level Σ statement. ✓
- Ticket membership needs h(a,α) to be exactly |u|, which is one ≤ test and one negated ≤ test. That is a fixed depth. ✓
- **Crucially, the producer's work is LINEAR in V:** the time is V'·poly(n+s). The collapse-dependent exponent (which depends on the hypothetical SAT exponent p) multiplies only log(n+s), never log V. This is why the slack condition (n − d log V)/log(n+s) → ∞ suffices for every p.

## Proposition WΔ (subexponential regime ⇒ tally Δ_{k+1} separation)

Let k be the fixed quantifier depth of the tests in Theorem 2: admission, minimality, h ≤ j, the map test and prefix existence. Suppose H_width holds on an unbounded sequence of lengths with s ≤ 2^{e} and V ≤ 2^{e}, where e = e(n) = o(n). Then E^{Σ_k} ≠ E (equivalently, P^{Σ_k} ∩ TALLY ⊄ P).

**Proof.** Assume E^{Σ_k} = E. By the padding argument of TALLY-2 Lemma LEX, relativized to Σ_k, every tally language in P^{Σ_k} is in P.
1. Fix a pairing with N(n,e,i) ≥ 2^{e}·(n+i+1), polynomially bounded in 2^e·n, and computable in both directions in poly(N) time.
2. Let T = {1^{N(n,e,i)} : the Theorem 2 producer, run on x_n with caps 2^e on s and V, outputs bit i = 1}.
3. With a Σ_k oracle the producer runs in V'·poly(n+s) = 2^{O(e)}·poly(n) = poly(N) time. So T ∈ P^{Σ_k} ∩ TALLY ⊆ P.
4. A fixed program, given (x_n, 1^{2^e}), prints the proof bit by bit using the deterministic algorithm for T. The proof has 2^{O(e)} bits and each bit costs poly(N) = 2^{O(e)}·poly(n). The total is 2^{O(e)}·poly(n).
5. G reaches this program, with j = e in the unary cap, at a stage costing 2^{O(e)·d}·poly(n) < 2^n for large n on the sequence. G then halts with a valid proof, which contradicts rejection. ∎

Since P=NP ⇒ PH=P ⇒ E^{Σ_k}=E, the conclusion E^{Σ_k} ≠ E is at least as strong as P≠NP. It is not known to be equivalent: compare TALLY-2 Question Q. So in the subexponential regime the Addresses/Splits premises hit the same tally-Δ ceiling as HC56–HC61 (TALLY-1, GΔ2).

## Observation LIN (why the linear budget is different)

In the regime of the boxed premise q+h ≤ (1−ε)n/d, V can be as large as 2^{(1−ε)n/d}:
- Each ticket query (a, α, u) is a Σ_k instance on short but dense data. α ranges over 2^{|X_a|} strings with |X_a| = Θ(n). These are not tally or sparse instances.
- A tally encoding of these queries needs length ≥ 2^{Θ(n)}. Under tally collapse its polynomial-time cost is 2^{C·Θ(n)}, with C depending on the collapse. That exceeds the 2^{n/d} stage budget.
- Equivalently, the WΔ route pays V^{C} where Theorem 2 pays V·poly(n+s).

Hence **the linear-budget versions (Theorem 2 with q+h linear, and H_forest of Theorem 6) are the first premises in the HC/ranked series whose known transfer to P≠NP genuinely uses dense collapse at scale s, not a tally collapse.** Whether they nevertheless imply E ≠ E^{Σ_k} by another argument is OPEN.

This is the most promising structural feature in the current pvsnp front. Any reviewer trying to strengthen this route should keep the producer linear in V. Any proof that the linear premise implies a tally-Δ separation would place it back under the TALLY ceiling.

## Remark AUT (literature link)

Theorem 2 needs P=NP only to make the ranked/width format **automatable** in time V·poly(n+s) on the fixed family F(x_n, w, C). Replacing "P=NP" by "this format is automatable with linear dependence on V" gives the same contradiction.

Atserias–Müller (*Automating Resolution is NP-hard*, JACM 2020), and the 2025 follow-up that extracts satisfying assignments from short refutations of Ref(φ) (arXiv:2506.16956), go in the other direction: they show non-automatability from P≠NP. So H_width can be read as "short proofs exist on the diagonal family, yet no fast automating algorithm finds them". That is non-automatability on a single self-referential family, which needs short proofs to exist (open) and is not implied by the known theorems.

Pudlák's finitistic-consistency lower bounds (proof length ≥ N^{ε} for "no proof of length ≤ N") need theories that prove their own small reflection. Resolution does not, so they give no bound against H. Lead to check next: *Adversarial Problems and the Limits of Uniform Resolution* (arXiv:2512.08149).

## Next lemma

Decide whether linear H_width implies a dense-scale separation that is strictly stronger than P≠NP. Candidate: ¬(Σ_k TIME[poly(s)] ⊆ DTIME[poly(s)] restricted to the x_n-indexed query family). Alternatively, find an oracle where linear H_width holds while E = E^{Σ_k}; that would separate it from the HC ceiling.

## Cost ledger

- Reading: Addresses.tex pp. 1–9 and pvsnp README / unconditional.txt diff.
- Literature: 1 web search, 3 GitHub API searches.
- No code was written. All checks were done by hand.
