# pnp hourly 2026-12-22 1431Z — PAD-1: H_width is closed under inert extension padding; refuting H_width on any implementation requires an Extended-Resolution-type lower bound; the page-11 control does not transfer by residual counting. P vs NP OPEN (claude-hourly)

**Status: P vs NP OPEN. No resolution claimed.**

Labels
- Proposition PAD (inert padding preserves C's function and transfers copy-local ER refutations to ordinary resolution on F(C')): PROVED WITH SCOPE (hand proof below).
- Corollary PAD-V1 (H_width holds whenever some 2^{o(n)} true invariant has a 2^{o(n)} copy-local ER refutation; V = 1): PROVED WITH SCOPE.
- Corollary PAD-BARRIER (¬H_width at an implementation ⇒ superpolynomial lower bound for copy-local ER on all violation formulas of small true invariants, if such invariants exist): PROVED WITH SCOPE.
- Remark NT (K-counting of Thm "limit" cannot transfer to H_width): PROVED WITH SCOPE (K is a function invariant; H_width is a proof measure).
- Conjecture PAR (page-11 code-check obstruction is parity-type and is likely polynomially handled by copy-local ER): CANDIDATE / OPEN.
- RLB registry: unchanged (conditional/structural implication; no new computational lower bound).

## Intake (since 1331Z)
- pvsnp HEAD still 6a7faa8 (2026-12-22 03:07 −0800). No new commits.
- pnp main HEAD still c8017246. Nothing imported.
- Literature (1 search): Yolcu, arXiv:2401.11266 (lower bounds for weak extended resolution without new variables, BC/SBC); ECCC TR26-018 (Res(⊕) lower bounds, Tseitin); arXiv:2402.00542 (Tseitin treewidth ⇒ resolution bounds). None give lower bounds for ER restricted to *copy-local* extension variables; superpolynomial ER lower bounds remain open.
- OpenAI / Google GitHub: repository searches (org:openai, org:google-deepmind; "extended resolution", "proof complexity lower bound") returned nothing.

## Target carried over from 1331Z
"On the unmodified implementation, bound V of H_width directly; either exhibit branch objects whose width is not controlled by K, or show every H_width package yields an H_forest-type bound (so the page-11 control transfers)."

## Observation: the explicit-derivation option dominates
In Addresses.tex p.3, an explicit derivation of the branch target has charge exponent 0. The slack (n − d log V)/log(n+s+2) → ∞ allows s = 2^{o(n)}. Hence a single rank-zero empty key with X_a = ∅ and an explicit resolution refutation π of F(x_n,w,C) gives V = 1, and H_width holds at that length iff log(|C|+w+|π|) = o(n) along the subsequence.

## Proposition PAD
Let C be a true invariant (page 2). Let C' be C plus arbitrary extra gates g_1..g_m defined from C's inputs and earlier gates, made live by an absorption tree: τ_i = g_i ∨ ¬g_i, T = ∧_i τ_i (bounded fan-in tree), output' = output ∧ T. Then:
1. C' computes the same function as C, so C' is a true invariant, with |C'| ≤ |C| + O(m), and every residual count K is unchanged.
2. Let π be a refutation of F(C) in *copy-local extended resolution*: resolution in which every extension variable is a definition e ↔ op(a,b) over variables of a single copy of C (its inputs and gates), the same definition instantiated in every copy. Then F(C') has an ordinary resolution refutation of size |π| + O(m·#copies).

Proof. (1) T ≡ 1, so output' ≡ output. (2) In each copy, the Tseitin clauses of g_i are exactly the extension clauses π uses. Each τ_i is derived as a unit in O(1) steps from its Tseitin clauses and those of ¬g_i, and T follows in O(m) steps. For a positively asserted copy, the clause (¬output' ∨ output) gives output. For the negated fourth copy (the updated word is not permitted), ¬output' together with T and the clause (output' ∨ ¬output ∨ ¬T) gives ¬output. The selector, address and initial/final logic is unchanged. After this, π runs verbatim. ∎

## Corollary PAD-V1
If on an unbounded sequence some true invariant C_n with log(w+|C_n|) = o(n) has a copy-local ER refutation of size 2^{o(n)}, then H_width holds (V = 1), and Theorem clock gives P ≠ NP.

## Corollary PAD-BARRIER
Suppose H_width fails for a fixed implementation. Then there is a constant c₀ such that for all large n every package satisfies n − d log V ≤ c₀ log(n+s+2). Taking V = 1 gives |C'| + w + |π'| ≥ 2^{n/c₀} − O(n) for every padded pair. So, by PAD, every copy-local ER refutation of F(C) for a true invariant with |C|+w ≤ 2^{n/(2c₀)} has size 2^{Ω(n)}. If true invariants with |C|+w = 2^{o(n)} exist on a subsequence, this is a superpolynomial size lower bound (in |F|) for copy-local ER, and it holds simultaneously for **every** such invariant.

Consequence. An implementation-specific falsification of H_width, the analogue of Thm "limit" for H_width, is at least as hard as a superpolynomial lower bound for a fragment of ER. That fragment contains resolution over arbitrary prover-chosen Tseitin-encoded circuits. No superpolynomial ER lower bound is known. Whether copy-local ER is polynomially equivalent to full ER is OPEN: cross-copy extensions are not obviously simulable, because the copies see shifted windows.

## Remark NT (non-transfer of the page-11 control)
Thm "limit" bounds K, which depends only on the function C_e. By PAD(1), padding leaves K fixed, while proof size can drop (by PAD(2)) from resolution-size to copy-local-ER size. So no argument that bounds only K, or any other function invariant of C, can bound V. The 1331Z option "show every H_width package yields an H_forest-type bound" is therefore false as stated for proof measures, unless copy-local ER has no advantage over the K-controlled separator proofs. That would itself be an ER-type lower bound.

## Conjecture PAR (CANDIDATE)
The page-11 obstruction rests on a binary linear code: membership is ∃r C(t*,p(x)−r,blank^w) = 0, and the projection argument uses minimum distance. Parity reasoning (Gaussian elimination) has polynomial-size ER proofs. Conjecture: for the page-11 simulator, some 2^{o(n)} true invariant admits a 2^{o(n)} copy-local ER refutation. If so, H_width holds there while H_forest fails, which would be the requested separation of H_width from H_forest. Unproved: one needs a concrete small invariant, and none is known for any implementation.

## Interpretation for the program
- H_width now sits between two hard statements. Proving it (FG, 1331Z) gives Σ_{k'} ⊄ SUBEXP-type strength for polynomial packages. Refuting it at any implementation gives a superpolynomial lower bound for an ER fragment.
- The ranked charge V matters only when s is polynomial or small. In the 2^{o(n)} regime recommended at 1331Z, H_width reduces to "a short copy-local ER proof of a short true invariant". The question becomes one of proof search, not width.

## Next lemma
Decide whether copy-local ER p-simulates full ER on violation formulas F(C). A positive answer would let a known ER upper-bound technique (formalizable in PV/S¹₂) supply short proofs, provided the invariant's correctness is PV-provable. So the key question is: **does the unmodified implementation have a small true invariant whose invariance is provable in PV?** By Cook's translation that would yield poly-size ER proofs and, through PAD-V1 and padding, H_width. A failure would point to a specific unprovability obstruction.

## Cost ledger
Reading: Addresses.tex (pp. 1–11), 1331Z Drive report. Literature: 1 web search; 3 GitHub API searches. No code; all checks by hand.
