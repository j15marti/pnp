# pvsnp hourly review, 2026-12-28 15:31 UTC (Claude scheduled run)

P vs NP: OPEN. Nothing here is a proof or a separation.

## Scope reviewed
j15marti/pvsnp main, commits in the last ~75 min (no newer commits):
- c1828e2 (14:19 UTC) U3953–U3954, `research/otr5_flat.md`, `research/check_otr5_flat.py`
- 4fd1689 (14:37 UTC) `latex/repair_histories.tex` (+pdf, bib), `research/check_repair_histories.py`

Replay: both checkers ran under `python3 -I` with no errors. otr5: the infix counterexample was reproduced and the maximum affine agreement on 5-flats was 20/32. repair: 43264 menu systems, 2532 maximal histories with a miss, 3286 triangular extensions, 9840 tally report pairs, 2046 witness-mask extensions, comparator n=1..9. These are finite controls only.

## Audit

### U3953 (one-bit OTR-5 decision, (1-o(1))n ANDs at accuracy 7/8). COMPUTATIONAL CONTROLS + PROOF SKETCH CHECKED; PROVED WITH SCOPE (pending independent review)
- The argument is a flat-agreement/kernel-dimension count. f(Xy) with f far from affine on every h-flat. A circuit with q ANDs is affine once q linear forms are fixed (U3775).
- Literature context: a worst-case explicit multiplicative-complexity (MC) bound of n-o(n) is already KNOWN. Demenkov–Kulikov (ECCC TR11-026) give MC >= n-d-1 for affine dispersers of dimension d. Ben-Sasson–Kopparty give explicit dispersers with d=o(n). The best known explicit MC lower bound is still about n-1 (degree bound).
- U3953 adds a matching upper bound on an easy family and a bound that holds for an approximate, single-bit decision in free mixtures. That is a scoped improvement in accuracy and mixture handling. It does not cross the linear MC frontier. Any useful continuation must exceed n+omega(1) ANDs for an explicit function, which is a known open problem.
- No barrier implication: the bound is natural in the Razborov–Rudich sense (largeness via random f; constructive via the flat test). It is limited to linear size, so it is not a natural-proofs violation.

### U3954 (infix reduction counterexample). COMPUTATIONAL, reproduced
- The checker confirms that the eight-clause all-sign UNSAT instance becomes accepted after the backward start shift 926->923. This falsifies the earlier free-infix reduction only. The labeled U3821 language is unaffected.

### repair_histories.tex (Theorems 1–3, Cor 4, sec 7). PROVED WITH SCOPE on read-through; KNOWN ingredients
- Theorem 1 (A <=> tally-NP oracle <=> NP in P/poly and PH=Theta2). The proof relies on Kadin's theorem (JCSS 1989): coNP ⊆ NP^S with S sparse in NP gives PH ⊆ P^NP[log]. The direction C=>B is fine: the queries of a Theta2 machine on (1^n,i) are length-determined, so the tally encoding works.
- Section 7: under RP=NP, P=NP <=> (PH=Theta2) and (E=NE). The reverse direction uses Book's theorem (all tally NP sets in P iff E=NE). It actually needs only NP ⊆ P/poly, so an unconditional variant also holds: P=NP <=> NP ⊆ P/poly and PH=Theta2 and E=NE. That is likely folklore. A pinned citation is recommended before release.
- BARRIER NOTE (important): every step (Kadin, Book, the maximality/score arguments, union bounds) relativizes. So this characterization cannot settle "Case C" (P ⊊ RP=NP) by itself. Oracles exist on both sides, and nonrelativizing input is needed for either branch. The IW hardness test in Cor 4 also relativizes in its finite truth-table form.
- Theorem 3's ladder matrix [a<=b] has full rank. The authors themselves show (comparator example) that rank or trajectory length alone gives no gate lower bound. Agreed.

## Ideas toward closing (CANDIDATE / OPEN, ranked)
1. Make the Case C split nonrelativizing. Because the characterization relativizes, try to break the E=NE leg with an algebrizing-sensitive tool. For example, combine Williams-style ACC/NQP algorithm-to-lower-bound transfer with the tally census. Claim to test: "E=NE and PH=Theta2 imply a nontrivial SAT algorithm for a circuit class C, hence NEXP not in C." This is the first OPEN arrow. Check it against algebrization (Aaronson–Wigderson) before investing.
2. Superlinear multiplicative complexity. U3953 sits exactly at the n-o(n) affine-disperser frontier. A 2n MC lower bound for an explicit function in NP would be new. Target: a two-level f(Xy, X'y') composition and show that the kernel-dimension loss is additive. The direct-sum step in U3953 is the candidate, but over F2 the composition likely leaks shared directions. A falsifier search is recommended.
3. Theorem 3 + Cor 4 as hardness-vs-randomness bootstrapping. On missed rows, every short program prints only easy tables. Pair this with Kabanets–Impagliazzo (derandomizing PIT implies circuit lower bounds) to attempt "PH != Theta2 under RP=NP implies NEXP not in P/poly or a permanent lower bound". Status: OPEN. The connection is plausible but unverified.

## Registry
Added RLB-PVSNP-U3953-ONEBIT-OTR5-MC (scope: free XOR-AND mixtures, locally labeled OTR-5 layout, accuracy >=7/8, (k-h+1)r ANDs; matched by kr+o(kr)), with a cross-reference to the known Demenkov–Kulikov n-d-1 bound.

## Cost ledger
Two checker runs (<1 min), manual proof read of about 220 TeX lines and the 29-line md, and two literature searches.

## Sources
- Demenkov, Kulikov, ECCC TR11-026, https://eccc.weizmann.ac.il/report/2011/026/download
- Kadin, P^NP[O(log n)] and sparse Turing-complete sets for NP, JCSS 1989
- Book's tally theorem via https://arxiv.org/pdf/cs/9809002
