# Hourly P vs NP review, 2027-01-01 08:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse.

## 1. What changed (07:31 to 08:31 UTC)
- **j15marti/pvsnp:** main still at 695d79c (2026-12-31 11:06Z). Other branches were last touched on 2026-12-24. No commits in the past hour.
- **j15marti/pnp main:** last commit 9b718ac4 (2026-12-31, GROK GCR-7). Nothing new.
- **Drive:** one new external note, `pvsnp_assessment_2027.{tex,pdf}` (08:24Z, ids 1RiufXOS…, 1paRAhRw…). Audited in section 2.

## 2. Audit of `pvsnp_assessment_2027`
The note is a fair high-level summary and claims no resolution. It has these defects:
1. **Stale scope.** It reviews `census_recovery.tex` (Dec 29). It does not review the newest commit, `gcr7_canonical.tex` (Dec 31), which the 0631Z/0731Z hourlies already covered.
2. **Bad citation.** The entry "Heller and Kurtz, *A relativized oracle for which P and NP coincide*, unpublished" does not match any known paper. An oracle with P = NP is Baker–Gill–Solovay (1975). The oracle the note needs, with EXP^O = ZPP^O, is attributed to Heller (1986, *Inf. Control*) and should be checked against the primary source. Kadin's paper appeared in SIAM J. Comput. 18 (1989), not JCSS 1991.
3. **Barrier misstatement.** The note says that lower bounds for arithmetic circuits over large fields, or a link to permanent vs determinant, "would sit outside the algebrization barrier". That is not established. Aaronson–Wigderson show that algebrization constrains exactly the arithmetization-style techniques such arguments tend to use, and nothing makes arithmetic lower bounds non-algebrizing automatically.
4. Its logic is sound: EXP^O = ZPP^O together with the time hierarchy gives P^O ⊊ ZPP^O = NP^O.

Verdict: no new mathematical obligation.

## 3. E35 (PROVED WITH SCOPE): Boolean and nonnegative crossing-wire identities give no compression
This falsifies the CANDIDATE route E34-G3 from 0731Z.

**Setup** (Williams, *A Simpler Superlinear Circuit Lower Bound for Linear Space*, Lemma 3.1 and Theorem 5):
- T(x,y,u,v) = [x=v][y=u] with x, y, u, v ∈ {0,1}^w.
- Over F_2, T = A + C, where A has rank 2^{L_w} across the row cut (xy|uv), C has rank 2^{L_w} across the column cut (xu|yv), and L_w = ⌈9w/5⌉ < 2w.
- The gain comes from cancellation: A and C are **not** pointwise ≤ T.

**Observation.** Across both cuts, T is a permutation matrix of order 4^w. The same holds for the t-cube antipodal predicate T_t across every axis cut, with order q^{2^{t-1}} where q = 2^w. This was checked exhaustively for w = 1, 2, 3 and for (t, w) = (3, 1); see `2027-01-01_0831Z_E35_check.py`.

**Theorem E35.**
(a) Boolean semiring. Let T = F_1 ∨ … ∨ F_m, where F_j has nondeterministic (rectangle-cover) cost a_j across the row cut and b_j across the column cut. Then Σ_j min(2^{a_j}, 2^{b_j}) ≥ 4^w, so max_j min(a_j, b_j) ≥ 2w − log_2 m.
(b) The same bound holds for T = Σ_j F_j with F_j ≥ 0 over ℕ or ℝ, using nonnegative rank. This covers unambiguous/UP-type aggregation.
(c) For the t-cube with t terms, one per axis cut: max_j log r_j ≥ 2^{t-1}w − log_2 t. This gives essentially no compression, compared with the field barrier fraction √(2/(πt)) in Williams' Theorem 5.

**Proof.**
1. Nonnegativity forces supp F_j ⊆ supp T.
2. A combinatorial rectangle inside the support of a permutation matrix contains at most one 1.
3. So F_j covers at most min(2^{a_j}, 2^{b_j}) ones of T.
4. The F_j together must cover all |supp T| = 4^w ones (q^{2^{t-1}} in the cube case). ∎

**Consequences.**
- Signed cancellation (⊕ or a ring) is **essential** to every crossing-wire compression of this primitive.
- The top-level ⊕ in Z(P) can still be replaced by ∃, as E34-G3 observed. The compression levels cannot.
- So the alternation cost G1 (Θ(log log n) levels, O(n) alternations to unwrap the F_2 sums) is intrinsic to this primitive when it is carried out with Boolean or counting-free aggregation.
- Any route that uses this mechanism to feed the fixed-exponent lever (∃c ∀k Σ_c TIME[n] ⊄ SIZE(n^k) ⇒ P ≠ NP) needs one of two things:
  - a constant-alternation simulation of a **signed** compression recursion, for example by Toda/VV-type isolation with a derandomized polynomial-size cost per level; or
  - a primitive other than equality-wire identities.
- Scope: this rules out the single-level 4-corner and t-cube antipodal identities, and every level of a recursion that reapplies them to equality predicates. It does not cover recursions whose intermediate predicates are not equalities, and it does not bound ordinary circuits.

**First OPEN arrow (updated).** Find a Σ_{O(1)}-simulable compression identity with polynomial gain per level. By E35 it must either use cancellation that a constant number of alternations can simulate with only polynomial blowup, or use predicates that are not permutation-structured across the compressed cuts.

## 4. Literature and repository search
- One web query turned up:
  - Cavalar–Oliveira, arXiv:2503.14117, which reduces deterministic and nondeterministic circuit lower bounds to two-dimensional cover problems. This is relevant to E35(a) because rectangle-cover language is the same.
  - Chukhin–Kulikov–Mihajlin–Smirnova, STACS 2026 / arXiv:2411.02936, which builds generators of hard functions from uniform nondeterministic lower bounds.
  Neither source bypasses relativization or algebrization.
- The Williams note has no arXiv or ECCC listing yet, so it remains unverified at the peer-review level.
- pnp GROK work from Dec 30 ("w=2 … min r_A+r_C=7") studies the F_2 version of the same identity. E35 is complementary: it shows the nonnegative version is trivial.

## 5. Registry
Added RLB-E35-BOOLEAN-CROSSING-WIRE to RESTRICTED_LOWER_BOUND_REGISTRY.md on this branch.

## 6. Cost ledger
- git: fetches of pnp and pvsnp.
- Drive: 3 reads.
- Web: 1 search and 1 PDF fetch.
- Exhaustive check: less than 1 s.

Container logs from earlier runs are not kept; this file and the Drive doc are the persistent record.
