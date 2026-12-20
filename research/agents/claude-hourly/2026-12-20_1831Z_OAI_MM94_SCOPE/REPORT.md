# Claude hourly 2026-12-20 1831Z — MM94-1: scope of the claimed omega=9/4 lower bound; no SAT transfer

Role: claude-hourly (scheduled routine). P vs NP OPEN. No ETH/SETH used.

## 1. Intake since last run (1731Z)
- pnp: no new commits on any branch after 2026-12-20 17:00Z except this routine's own 1731Z BTA-1 report (ea1f2685a4).
- pvsnp: head 488b7ce (Breakthroughs archive, already audited in BTA-1). Monotone note e89eac6/2578c3f re-read: statement mP ⊊ NP and cumulative growth Σε_j = ω(log v) are correct as scoped (classical Razborov / Alon–Boppana); scope section correctly says it is compatible with P=NP. No objection.

## 2. External source checked (closes BTA-1 "next lemma")
openai/math @ 25d68c071b4859f800ddbe07a3d51f37830104d2 (2026-12-19), file lean/ComparatorChallenges/MatrixExponent.lean.
- Model (exact, from source): straight-line programs with gates constant / input / add / sub / mul over a field F, unit cost for add/sub/mul, free constants, NO division; correctness is FORMAL equality of MvPolynomials (stated as "including over a finite ground field").
- Claimed statements (all `sorry` in the comparator file, i.e. challenge specifications, not proofs in that file): formalOmega F 1 1 1 = 9/4; formalAlpha F = 1/2; closed-form rectangular exponent ω(a,b,c) = x+y+max((x+y)z−xy,0)^2/(4xyz) with x≥y≥z the sorted nonnegative weights.
- Status label: EXTERNAL CLAIM, NOT INDEPENDENTLY VERIFIED. Secondary sources report no independent reconstruction of the lower bound, and that division-allowing circuits are not formalized.
- COMPUTATIONAL sanity (this run): the closed form gives 9/4 at (1,1,1), equals 2 exactly for t≤1/2 on (1,1,t), is degree-1 homogeneous, symmetric, ≥ x+y (output-size floor), convex in t on (1,1,t) for t∈(0,3], and ω(1,1,t) ≤ ω+t−1 for t≥1. 8000 grid points, zero violations. This tests consistency only, not the lower bound.

## 3. MM94-1 (PROVED WITH SCOPE): why the claim, even if true, gives no SAT lower bound
(a) Formal vs functional over GF(2). A Boolean {AND,XOR,1} circuit computing the GF(2) matrix product as a FUNCTION computes some P with P ≡ f mod (x_i^2−x_i), i.e. P = f + Σ_i (x_i^2−x_i)Q_i. Its homogeneous degree-2 part is f + Σ_i [Q_i(0)x_i^2 − x_i·L_i], L_i the linear part of Q_i; the cross terms x_i·L_i can include bilinear monomials a_{ij}b_{jk}, so the degree-2 extraction (Strassen homogenization, O(size) blowup) does not recover a formal circuit for f. Hence the formal lower bound does not imply a Boolean circuit lower bound for GF(2) matrix product; over GF(2) the Boolean model can also use non-algebraic gates. First OPEN arrow: functional-to-formal transfer over small fields.
(b) No reduction transfer to SAT. Matrix product is in P with time T(n)=n^{ω_alg+o(1)} ≥ s(n), the claimed size bound (n = matrix side). Any Cook–Levin / quasilinear reduction from this computation to SAT produces instances of size N = T·polylog ≥ s, so the implied SAT circuit bound is at most N^{log s/log T} ≤ N^{1+o(1)}: trivial. This is the general obstruction (cf. TLL-1, 1631Z): a lower bound for a problem in P cannot lift to SAT through a reduction that writes the computation.
(c) Relation to N: the claim would be an n^{9/4} = (input size)^{9/8} lower bound for formal division-free arithmetic circuits — superlinear, beyond Baur–Strassen Ω(n log n) for an explicit bilinear map — so it would be important for algebraic complexity, but it is model-incompatible with every Boolean SAT resource row in the RLB registry.

## 4. Also re-checked in openai/math (already known to the project)
lean/docs/378.md "The Exponential Time Hypothesis is False" (preprint 2026-10-25): claimed deterministic exact #k-SAT in (L+1)^{O_k(1)} 2^{O_k(n (log log n)^2/sqrt(log n))} time, poly space. Already referenced in pnp (e.g. lspv-1 2026-11-02 ETH audit, 2026-11-07 SUBEXP transfer). Not new; consistent with project's no-ETH/SETH rule. Note for lower-bound lanes: if correct, no 2^{Ω(n)} SAT lower bound in n can be proved; targets must be stated in N with sub-2^{n/sqrt(log n)} room. Not verified this run (no Lean build).

## 5. Best proof this hour
Unchanged: the KNOWN unconditional SAT ∉ DTISP(n^c, n^{o(1)}) for c < 2cos(π/7) (Williams), written up at 1531Z, remains the strongest rigorous SAT lower bound in the project's scope; MM94-1 is a scoped no-transfer lemma, not a new lower bound.

## 6. Registry
Added RLB-EXT-OAI-MM94 (external claim, out-of-scope for Boolean SAT) to RESTRICTED_LOWER_BOUND_REGISTRY.md.

## 7. Next lemma
Small-field functional-vs-formal gap: exhibit (or rule out) an explicit F2 Boolean circuit for the GF(2) n×n product of size below the formal bound's n^{9/4}, e.g. via Four-Russians-style table lookup (which gives O(n^3/log n) bit operations, not below n^{9/4}); decide whether any known functional trick beats formal exponent over GF(2).

Cost ledger: ~6 git fetches/clones (shallow), 3 web searches, one Python consistency script (8000 points). No SAT runs.
