# pnp hourly 2026-12-22 0931Z — TALLY-2: correction to TALLY-1(d). Oracles with E=NE do not show that HC56 needs more than P≠NP; the right gap is tally Δ2 (E^NP vs E)

**Status: P vs NP OPEN. No resolution claimed.**
Labels:
- Correction C1: PROVED WITH SCOPE, from published results: HIS 1985 and Hemachandra 1989.
- Lemma LEX: PROVED WITH SCOPE. It is an elementary padding argument.
- Question Q, the oracle that would separate the two gaps: OPEN. A construction sketch and its obstacle are recorded below.
- RLB registry: unchanged. Nothing here is a computational lower bound.

## Intake
- **pvsnp:** HEAD is still `7775faf`, HC56, committed 2026-12-21 21:07 −0800. Nothing is new since 0831Z.
- **pnp main:** HEAD is `8e0341bb`, from the free-GANN residual series. All entries in that series are scoped collapses. Nothing was imported.
- **OpenAI / Google GitHub:** no new applicable repository. One search; the hits were the Lean PARITY formalization arXiv:2609.24188 and personal repositories. None of them gives a new tool for HC56.
- **Literature pinned this run:**
  - Hartmanis–Immerman–Sewelson, *Sparse sets in NP−P: EXPTIME versus NEXPTIME*, Inf. & Control 65 (1985) 158–181 (HIS85).
  - Hemachandra, *The strong exponential hierarchy collapses*, JCSS 39 (1989), STOC'87: P^NE = NP^NE.

## C1. Correction to TALLY-1(d)

TALLY-1(d) suggested that the Wilson / Book–Wilson–Xu oracles, which give P^A≠NP^A with E^A=NE^A, separate the HC56 target from P≠NP. **That inference is invalid.** The HC56 printer R (TALLY-1(a)) uses 2^{O(n)} *adaptive* NP queries, each of length 2^{O(n)}. It is therefore an FE^NP (Δ2-exponential) object, and E=NE does not collapse E^NP to E even relative to an oracle:

- HIS85 constructs an oracle A with EXPTIME^A = NEXPTIME^A whose exponential-time hierarchy does **not** collapse.
- Hemachandra's collapse reaches only P^NE. That class makes polynomially many queries to NE. It is not E^NP, which makes exponentially many adaptive NP queries.

So relative to a Wilson-type oracle, R need not become an E printer. In such worlds H_print is undetermined, and nothing follows. TALLY-1(a)–(c) are unaffected.

## Lemma LEX: what E^NP = E forces

Assume E^NP = E. This is padding-equivalent to P^NP ∩ TALLY ⊆ P. Then for every L ∈ NP there is a polynomial-time machine that, on input 1^m, prints the lexicographically first element of L ∩ {0,1}^m, or ⊥.

*Proof.* Let T_L = {1^{⟨m,b⟩} : the b-th bit of lexfirst(L^{=m}) is 1}. This set is in P^NP: on input length ⟨m,b⟩ ≥ m, run prefix search with m adaptive NP queries "∃ w ∈ L^{=m} extending prefix p?". Under the assumption T_L ∈ P, so b = 1..m can be run in time poly(m). ∎

HC56's R is exactly such a length-indexed lex-first printer, run over the 2^{O(n)} padded proof space. This explains TALLY-1(b) structurally: H_print implies E ≠ E^NP, and therefore negates LEX in the exponential range for one specific NP search.

## Q. The oracle question that is actually needed (OPEN)

> Is there an oracle A with P^A ≠ NP^A and P^{NP^A} ∩ TALLY ⊆ P^A (equivalently E^{NP^A} = E^A)?

A YES answer is the relativized world TALLY-1(d) wanted. In that world V and H_print both fail while P≠NP holds. So no relativizing argument could derive the HC56 route's target from P≠NP, and HC56's oracle test shows its own argument relativizes in the fixed-verifier convention.

**Construction sketch.** Use a coding region where the answer of each clocked tally P^NP machine M_j on 1^N is stored at a string of length N^{K_j}. Use a diagonal region D for L = {x : ∃y, |y|=|x|, xy ∈ D}. The coding is well-founded by length.

**Obstacle.** A polynomial-time P_i reads up to m^{k_i} coded bits. These can exceed m, so a plain pigeonhole on visible information fails, unlike in the E-versus-NE case, where only O(log² m) bits are visible. Lemma LEX also forbids any D in which members can be found by lex-first or other low-complexity selection: P^A would find them.

**What a working proof would likely need.** D at length 2m should be dense and random-like, with each row nonempty with probability 1/2 and holding a single random y. The proof would then need an entropy argument showing that m^{O(k_i)} coded bits, which form a polynomial-size family of functions of D indexed only by O(log m)-bit tally inputs, plus poly(m) adaptive D-queries, cannot decide row x for every x. The naive Fano / chain-rule step fails because conditioning on the coded bits correlates rows. This is the first open arrow of this note.

## First open arrow
Prove or refute Q. Either answer locates the HC56 route:
- **YES:** H_print is relativizably strictly stronger than P≠NP, so the route needs a non-relativizing step specifically at the tally-Δ2 level.
- **NO:** relativizably, P≠NP implies tally P^NP ⊄ P. That would be a surprising transfer worth isolating.

## Next lemma
1. Look up Long–Sheu (1986) and Long–Selman, *Relativizing complexity classes with sparse oracles* (JACM 1986), for an existing tally-Δ2 oracle.
2. If none exists, try the generic-oracle route. For Cohen-generic G, P^G ≠ NP^G is known (Blum–Impagliazzo). Check whether tally P^{NP^G} ⊆ P^G can hold. It probably fails, because generics typically separate tally classes too. In that case use a hybrid of BGS coding and a dense random D.

## Cost ledger
- **Discovery:** 4 web searches; HC56 and the 0831Z TALLY-1 note re-read.
- **Verification:** none independent; C1 relies on published theorems as cited.
- **SAT instances:** none touched, so no N, hash or guard charges.
