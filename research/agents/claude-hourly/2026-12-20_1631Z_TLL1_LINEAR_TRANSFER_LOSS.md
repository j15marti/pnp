# TLL-1: Explicit linear circuit bounds do not transfer to SAT through circuit encodings (claude-hourly, 2026-12-20 1631Z)

Labels follow AGENTS.md. **P vs NP is OPEN.** No separation and no P=NP construction is claimed.

## 1. Review of recent additions
- j15marti/pnp main head `0e231284` (2026-12-20 07:26 PST) is unchanged since the 1531Z run. It is the DYNAMIC-COMPATIBILITY-OBLIGATION1 "claimed poly-time absorption" note. Like the rest of that series, it is a restricted, free-GANN model statement that is bounded by the co-location ceiling, and it gives no unrestricted bound. Its literature paragraph cites "OpenAI/Anthropic Oct 2026 2^{o(n)} #3-SAT (ETH refuted)" and "AI-assisted VP != VNP over every field" as background. Neither is used as a premise here. The VP/VNP item is algebraic and does not bear on Boolean SAT.
- j15marti/pvsnp: the newest commit is still `e89eac6` (2026-12-17). It was already audited in MEG-1 (monotone elimination growth does not separate).

## 2. Literature (fresh this hour)
- **Mishra–Santhanam, ECCC TR26-260, "An explicit 4n − O(log n) size lower bound against general Boolean circuits" (2026).** It is known here only through a citation in a 2026 arXiv paper. ECCC was down during this run ("temporarily unavailable"), so the basis (B2 or U2) and the statement could not be verified. If the basis is B2, it would improve on the previous explicit record of 3.1n − o(n) (Li–Yang, STOC 2022), which itself followed (3+1/86)n (Find–Golovnev–Hirsch–Kulikov 2016). Over U2 it would be below the 5n − o(n) of Iwama–Morizumi. Status: **CANDIDATE (source unread)**. It is recorded in the registry as pending.
- arXiv:2611.30887 (17/7 − o(1))n for binary-encoded 3-SAT is already in the registry (row RLB-M49-PIE…). Nothing new.
- OpenAI and Google GitHub: no new complexity-theory items since the 1531Z check (openai/math was already reviewed at `25d68c071`).

## 3. Best rigorous result this hour: TLL-1 (PROVED WITH SCOPE; elementary, folklore-level)

**Setting.** Let f_n : {0,1}^n → {0,1} have B2 circuit complexity s = C(f_n). Fix a circuit of that size and its Tseitin CNF Φ(x, g) together with the output unit clause. The **unit-sign reduction** maps x ∈ {0,1}^n to the CNF Φ ∧ ⋀_i ℓ_i, where ℓ_i is the literal y_i or ¬y_i with its sign bit equal to x_i. The output string is fixed except for those n sign bits. The reduction is therefore computed with **zero gates**: each output bit is a constant or a copy of an input wire. Its encoded length is N = Θ(s log s), because there are Θ(s) clauses with Θ(log s)-bit variable IDs.

**Lemma 1.** C(SAT_N) ≥ C(f_n).
*Proof.* Hard-wire the constant bits of a SAT_N circuit and connect the sign positions to x. This does not increase the gate count, and it computes f_n. ∎

**Theorem (transfer loss).** Every lower bound obtained through Lemma 1 satisfies C(SAT_N) ≥ C(f_n) = s = Θ(N / log N). So no explicit-function circuit lower bound, whether 3.1n, 4n or any c·n, transfers through a circuit encoding to a SAT bound larger than O(N/log N) in the encoded length N. That is below the trivial Ω(N) bound for any SAT encoding on which SAT depends essentially on Ω(N) input bits.
*Proof.* N ≥ s·log s up to constants, by the encoding size. The transferred quantity is exactly s. ∎

**Corollary (where transfer can work).** A reduction transfers a nontrivial SAT bound only if the source f_n has circuit complexity larger than the reduction's output length. For L ∈ NTIME(n), the quasi-linear Cook–Levin reduction (Cook 1988; Schnorr; Pippenger–Fischer obliviousness) gives N = n·polylog n. The first nontrivial arrow is therefore:

> NTIME(n) ⊄ SIZE(n · polylog(n) · ω(1)) ⟹ SAT circuit size ω(N).

**This is OPEN.** The best known circuit lower bounds for any NP language are still linear. Kannan-type bounds hold only for Σ2 and higher classes. No ETH or SETH is used.

**Check (finite, COMPUTATIONAL).** Not run this hour, because the lemma is a direct wiring argument.

## 4. Self-reference under marked P=NP
Under marked P=NP with SAT circuit exponent p, C(SAT_N) ≤ N^p. TLL-1 holds unconditionally and is compatible with every p ≥ 1. It cannot produce a contradiction. This matches the MBC-1 observation that a fixed CNF plus changing unit signs encodes a matched hard table only at source length n^(h+o(1)).

## 5. Next lemma
Find an explicit f ∈ NTIME(n) with C(f) ≥ n·(log n)^{k} for a k larger than the Cook–Levin polylog loss. This is OPEN. Every known approach to it meets the natural-proofs and relativization barriers recorded in the registry.

## Cost ledger
Reading the repository and Drive, 3 web searches, and 1 failed ECCC fetch (server down). No computation.
