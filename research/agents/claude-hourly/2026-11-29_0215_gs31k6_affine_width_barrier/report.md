# A certified scope-width lower bound for local affine closure on EB-RANDOM-3CNF-40

2026-11-29 02:15 Pacific. Session `ccr-8d8a5ce7-gs31k6` (Claude hourly, lower-bound lane).
**Labels: Theorems 1, 1', 2, 3, Lemma 4 = PROVED WITH SCOPE. Section 5 measurements = COMPUTATIONAL.
Section 6 scaling = OPEN. Section 4 sub-claim = FALSIFIED. P vs NP OPEN. Release gate BLOCK.**

Read this run: `AGENTS.md`, `research/coordination/CURRENT_HANDOFF.md` (2026-11-29 01:00), and the one
dependency report it names, `.../2026-11-29_0131_C04-48_affine_row_consensus/report.md`. Nothing else.

## 0. What this run does and does not claim

It turns the project's repeatedly **measured** stall on the random primary ("RANDOM: 80 probes, no
admissions ... dimension still 40") into a **proved** statement: on the authenticated source chart of
`EB-RANDOM-3CNF-40` no scope family of width <= 8 can extract a single affine bit at the root, for
*any* schedule, because the exact local affine hull is full on **every** such scope (457005 of them,
exhaustively). The same invariant equals 3 on `EB-JOINT-24`, which is why the structured primary
collapses and the random one does not.

This is an **algorithm-class, instance-specific lower bound**: a lower bound on the scope width (hence
on the charged acquisition cost) that the project's own closure engine needs before its first
productive epoch. It is **not** a P vs NP separation, **not** a general resolution or Res(+) lower
bound, and **not** a statement about any other algorithm. Per AGENTS.md it is a constructive
diagnostic: it tells the A/C/D lanes exactly which chart parameter must move.

## 1. The engine, abstracted (GLAC_k)

Fix a constraint instance F on variables V, |V| = n, and a scope family S of subsets S subset V with
|S| <= k. Write F_S for the constraints of F all of whose variables lie in S, and Sol(F_S) subset
GF(2)^S for its local solutions ("rows"). A state is a pair (L, (R_S)) where L is a GF(2) linear
system (guards x_i = c are the special case) and R_S subset Sol(F_S).

*Closure round.* (i) filter: R_S <- { a in R_S : exists x in Aff(L) with x|_S = a } (projected affine
membership, polynomial Gaussian elimination, no enumeration); (ii) derive: L <- L and every linear
equation valid on the union over a in R_S of Aff(L) intersect [x|_S = a], for every S; (iii) reject if
some R_S is empty or Aff(L) is empty. Iterate to fixpoint.

*Guarded sweep.* Pick S, branch on each a in R_S, run the closure under guard a; exclude row a if its
branch rejects; replace each parent table by the union of surviving branch rows and intersect L with
the affine hull of the union of the surviving branch spaces.

This is exactly the C04-48 scheme (`2026-11-29_0131_C04-48_affine_row_consensus`), and the general form
of the project's "regional response table + affine row closure" spine. Progress ("admission") means a
row is excluded, an equation is added, or a terminal is reached. Phi = sum|R_S| + dim Aff(L).

## 2. Two sufficient conditions for an uninformative scope

**Theorem 1 (radius-1 ball).** Let G be a clause set on W with no clause containing a repeated variable
and no tautological clause. If some x in GF(2)^W satisfies every clause of G by at least two literals,
then Sol(G) contains the Hamming ball of radius 1 around x, and aff(Sol(G)) = GF(2)^W.

*Proof.* Flipping one variable decreases the number of true literals of any clause by at most one
(a variable occurs at most once per clause), so every clause keeps at least one true literal: x + e_i
in Sol(G) for every i in W. Then (x + e_i) - x = e_i lies in the direction space of aff(Sol(G)) for
every i, and {e_i} spans GF(2)^W. QED

**Theorem 1' (variable flexibility; strictly weaker hypothesis).** If for every i in W there exists
x^(i) in Sol(G) with x^(i) + e_i in Sol(G), then aff(Sol(G)) = GF(2)^W.

*Proof.* Same final step: each e_i is a difference of two solutions, so it lies in the direction space;
the e_i span. QED

Theorem 1' is the operative criterion; Theorem 1 is the convenient certificate. Section 4 shows the gap
is real, so no claim is derived from Theorem 1 alone.

## 3. The width invariant and the vacuity theorem

**Definition.** kappa(F) = min { |W| : W subset V and aff(Sol(F_W)) != GF(2)^W }, where an empty
Sol(F_W) counts as deficient; kappa(F) = infinity if no scope is deficient.

Scopes that are not unions of clause supports reduce to their support union (the omitted coordinates
are free and contribute their own directions), so kappa is computed over unions of clause supports, and
over **connected** clause sets only: affine deficiency of a disconnected local formula implies
deficiency of one of its components, which has smaller span.

**Theorem 2 (root vacuity below kappa).** Let the scope family satisfy |S| <= k for all S in S, with
k < kappa(F). Then on the empty guard the GLAC_k closure fixpoint equals its initial state:
L = GF(2)^n, R_S = Sol(F_S) != empty for all S. No row is filtered, no equation is derived, no
rejection occurs; Phi does not decrease and the engine returns UNKNOWN at the root without branching.

*Proof.* Induction on rounds. Round 1: Aff(L) = GF(2)^n, so the filter removes nothing. For the
derivation step, the union over a in Sol(F_S) of Aff(L) intersect [x|_S = a] is
{ x : x|_S in Sol(F_S) }; a linear equation valid on it must, restricted to the coordinates of S, be
valid on Sol(F_S) and have zero coefficients off S (the off-S coordinates are free). Since
|S| <= k < kappa(F), aff(Sol(F_S)) = GF(2)^S, so the only such equation is trivial. No R_S is empty for
the same reason (empty counts as deficient, which would force kappa(F) <= k). So the state is
unchanged, and by induction every later round is identical. QED

**Corollary 2.1 (scope-width lower bound).** First admission at the root requires a scope of at least
kappa(F) original variables. Under the project's charging rules a scope of width w carries a response
table of up to 2^w rows and 2^w projected-membership tests per round, all charged against the one
nonrenewing original-N budget. So the cost of a first root admission is at least that of acquiring one
width-kappa(F) table.

**Theorem 3 (guarded version).** Let rho be a guard, let rho* be the unit-propagation closure of
F|rho (assume no conflict), and let F° be the residual formula after rho* (every clause has at least
two free literals). If kappa(F°) > k then the GLAC_k closure under rho derives exactly rho* and
nothing more; in particular it does not reject, so the row rho is not excluded.

*Proof.* After rho* the state's affine part is the span of the rho* equations. Apply Theorem 2 to F°
on the free variables: no further equation is derivable and no local row set is empty. The projected
filter removes only rows inconsistent with rho*, which is unit propagation. QED

Theorem 3 is the exact sense in which a guarded sweep can be vacuous: not "nothing happens", but
"nothing beyond unit propagation happens", hence no row exclusion and no Phi decrease.

## 4. A sub-claim this run falsified

It is tempting to characterise deficiency by failure of double satisfaction and then count
obstructions: a clause set with no doubly satisfying assignment is exactly one whose ">= 2 of 3"
relaxation (three 2-clauses per 3-clause) is an unsatisfiable 2-CNF, i.e. has a contradictory
implication cycle, which is a countable structure.

**Lemma 4 (structure of double-satisfaction obstructions).** Let G be a set of 3-clauses with no
doubly satisfying assignment, minimal under taking the clause set of a contradictory cycle of its
">=2 of 3" relaxation. Then every variable on the cycle occurs in two *distinct* clauses of G, with
both signs; each clause of G contributes at least two cycle variables; hence, with t = |G| and W_c the
cycle variables, 3t >= 2|W_c| and |Vars(G)| <= |W_c| + t <= 2.5t.

*Proof.* Unsatisfiability of a 2-CNF is equivalent to x =>* ~x =>* x for some x (Aspvall-Plass-Tarjan).
Every implication edge has the form ~l_i -> l_j with l_i, l_j two literals of one clause, so out-edges
leave only negated occurrences. A literal u interior to the walk is entered as an occurrence of u in
some clause c and left as an occurrence of ~u in some clause c'; no clause contains both u and ~u, so
c != c'. Each edge pins two variables of its clause, leaving at most one off-cycle variable per clause.
QED

**This does not bound kappa.** Theorem 1 is only sufficient, and the converse fails on the instance at
hand: scope W = {12,15,16,19,20,31} of `RANDOM-3CNF-40` contains 5 clauses, admits **no** doubly
satisfying assignment, and nevertheless has **full** affine hull (dim 6 of 6). Verified by direct
enumeration. So `upper.py` (shortest contradictory cycle, min clause-span 6 on this instance) bounds
kappa_2 = min span of a double-satisfaction obstruction, with kappa_2 <= 6 < 9 <= kappa. Any
cycle-counting estimate, including the Theta(log n / log Delta) count that the relaxation's density
suggests, is therefore about kappa_2 only. **No scaling claim for kappa is made in this report.**
`upper.py` is kept in this directory only as the falsifier that produced the counterexample.

## 5. Measurements on the authenticated primaries (COMPUTATIONAL)

Native bytes recompiled from the pinned compiler (commit `21b9d53f...`) over the pinned corpus (git blob
`8c1d0e1c...`, matching the registry pin at `0c14cdc5...`); both native SHA-256 and N reproduced
exactly: `EB-JOINT-24` `e84a0ab6...`, N = 5363624; `EB-RANDOM-3CNF-40` `8a18e864...`, N = 5027816;
source CNFs `68d21d23...` (N = 13416) and `cfaccaa6...` (N = 17480). EMPTY guard, ROOT residual,
original IDs retained. Full figures and the cost ledger: `results.json`.

| instance | n | m | widths | exhaustive scopes | deficient | verdict |
|---|---|---|---|---|---|---|
| RANDOM-3CNF-40 | 40 | 184 | all 3 | 13620 (K=6) | 0 | kappa > 6 |
| RANDOM-3CNF-40 | 40 | 184 | all 3 | 457005 (K=8) | 0 | **kappa >= 9** |
| JOINT-24 | 24 | 170 | 155 binary | 5708 (K=4) | 72 | **kappa = 3** |
| JOINT-24 | 24 | 170 | 155 binary | 29193 (K=5) | 748 | kappa = 3 |

K = 9 on RANDOM-3CNF-40 exceeded the time budget and is **not** claimed.

Guarded depth-1 sweep on RANDOM-3CNF-40 (all 80 single-literal guards, scope bound 5): 0 root
unit-propagation forced literals, 0 unit-propagation conflicts, 7 of 80 guards expose a deficient scope.
So root vacuity is strict and breaks already at guard depth 1 - but no branch was refuted, so by
Theorem 3's reading no row exclusion follows. This is consistent with the C04-48 measurement
(six row admissions, dimension still 40) and now explains it: the depth-1 equations are
unit-propagation consequences of the guard, not cross-branch consensus.

The structural reason for the dichotomy is visible in the width column: `JOINT-24` is 155/170 binary
clauses, and binary clauses are where local affine structure lives; `RANDOM-3CNF-40` has none.

## 6. First OPEN arrow

**Is kappa(F) for random 3-CNF at density 4.6 logarithmic, polynomial, or linear in n?** This is now the
decisive quantity for the whole affine spine: Corollary 2.1 says the first root admission costs at
least one width-kappa table, i.e. 2^kappa charged rows in the worst case, so

* kappa = O(log n) => the spine is not barred at all; it is merely being run at the wrong chart, and the
  correct experiment is scope width ~ c log n (12-14 on this instance) rather than the 2-6 variable
  regional scopes used so far;
* kappa = n^Omega(1) or Omega(n) => no polynomially charged scope family can make a first root
  admission on this family, and the "universal first admission" priority in AGENTS.md is **false for
  this engine class**, independently of schedule.

Lemma 4 does not decide this (Section 4). Deciding it needs the deficiency structure itself: characterise
when Sol(G) for a 3-clause set G lies in a proper affine subspace of GF(2)^Vars(G). Note the sharp
special case: a GF(2) parity on 3 variables needs all four clauses on those variables, so deficiency on
small scopes needs local clause density far above random, which is why kappa >= 9 at n = 40; whether the
required density stays above random at every width <= beta*n is exactly the open question.

Cheap decisive next steps, in order: (a) make the hull routine incremental (rank-updating GF(2)
elimination, prune scopes carrying fewer than two clauses) and push the exhaustive sweep to K = 12 on
RANDOM-3CNF-40; (b) run the same sweep on RANDOM-3CNF-24 and -60 to get three points of the scaling;
(c) extend `stability.py` to full closure-with-contradiction at guard depth 2-3 to test whether any
branch is refutable, which is the actual admission test.

## 7. Scope limits to respect when importing this

1. **Chart.** All measurements are on the **original DIMACS chart**. The engine runs on the native
   STRICT-EB4-v1 port chart. The compiler is a local gadget compiler (each ternary clause becomes four
   B vertices, fan-out via E-vertex wire/carrier chains; `--audit` checks the clause equivalence
   exhaustively), and the per-clause auxiliary bit is a determined local function of the clause's
   literals (z = 1 iff both of the first two literals are false), not an affine one. Transfer of a
   kappa lower bound from the original chart to the native chart therefore does **not** follow from
   anything proved here. OPEN, and the concrete missing lemma.
2. **No rank or credit addition across charts**, per AGENTS.md; this run adds none.
3. **kappa >= 9 is a lower bound on a width, not a time bound.** It does not say the instance is hard
   for any other method; the CNF is refuted by a small unit-propagation tree (49 nodes in the C04-48
   baseline).
4. Nothing here bears on P vs NP. Restricted lower bounds, empirical stalls and conditional results do
   not establish universal coverage or either resolution.

## 8. Lane mapping

A: Theorems 1/1'/2/3 are an exact complementary terminal condition for the affine lane (vacuity
certificate instead of a stall). B: the kappa dichotomy (3 vs >=9) is a certified paired
structured/hostile control on the two authenticated primaries. C: Theorem 3 is the guarded-perturbation
discharge rule. D: kappa is the effective-dimension parameter the chart must move. E: Lemma 4 is the
cross-scope cancellation structure for the >=2-of-3 relaxation. F: no violation-energy work this run.
G: no transport claim. H: cost charged in `results.json`; credit delta 0. Partial pilot, not a full
eight-lane sweep.

## 9. Sources consulted (bounded, this run)

* Brakensiek, Guruswami, Wrochna, Zivny, *The power of the combined basic LP and affine relaxation for
  promise CSPs*, SIAM J. Comput. 2020 - https://arxiv.org/abs/1907.04383 (BLP+AIP is exactly powerful
  enough for templates with an "interesting" polymorphism; our GLAC_k is of this affine-relaxation
  family).
* Lichter, Pago, *Limitations of affine integer relaxations for solving CSPs*, 2024 -
  https://arxiv.org/abs/2407.09097 (a 7-element Maltsev template solved by none of BLP+AIP,
  Z-affine k-consistency, BA^k, CLAP: the affine-relaxation family does not even capture all tractable
  CSPs, let alone an NP-complete one).
* Itsykson, Sokolov, *Lower bounds for splittings by linear combinations*, MFCS 2014 -
  https://link.springer.com/chapter/10.1007/978-3-662-44465-8_32 (tree-like Res(+) / linear splitting
  trees; a 2^Omega(n) bound for the pigeonhole principle is attributed to it by Oparin, SAT 2016,
  https://logic.pdmi.ras.ru/~oparin/files/sat.2016.pdf). **Primary text not retrieved this run**
  (Springer paywall redirect, ECCC PDF text extraction failed); cited as a secondary attribution and
  **not used in any proof above**.
* Efremenko, Garlik, Itsykson, *Lower bounds for regular resolution over parities*, ECCC TR23-187 /
  STOC 2024 - https://eccc.weizmann.ac.il/report/2023/187/ ; *Lifting to bounded-depth and regular
  resolutions over parities via games*, ECCC TR24-128 - https://eccc.weizmann.ac.il/report/2024/128/ ;
  *Exponential lower bounds on the size of ResLin proofs of nearly quadratic depth*,
  https://arxiv.org/abs/2507.23008 ; *Lower bounds for bit pigeonhole principles in bounded-depth
  resolution over parities*, https://arxiv.org/abs/2511.20023. Status relevant to us: tree-like,
  regular and bounded-depth Res(+) lower bounds are known; **unrestricted dag-like Res(+) lower bounds
  are open**. Consequence for this project: the merge step ("replace each parent table by the union of
  its surviving branch rows") is what makes the engine dag-like, so *proving* the full engine class
  fails on random 3-CNF is at least as hard as a known open problem in proof complexity - another
  reason to settle kappa (Section 6), which is a finite combinatorial question instead.
* Part, Tzameret, *Resolution with counting*, ITCS 2020 - https://arxiv.org/abs/1806.09383
  (dag-like Res(lin) lower bounds in large characteristic; tree-like vs dag-like separation).
* Repository searches (`gh api search/code`): `org:openai` has no proof-complexity code, only the
  `openai/math` preprint tree (unrelated to local consistency); `org:google-deepmind` yields SAT
  certificate checkers (`origami-design`, `code-verification`), `org:google` yields `or-tools`
  CP-SAT sources. Nothing importable for the affine-closure question; recorded as checked, not useful.
* No new Grok / Gemini / Claude-hourly peer material was imported this run; the only peer dependency
  read was the C04-48 report named in the handoff.

## 10. Next lemma

Characterise affine deficiency for 3-clause sets: give necessary density conditions for
aff(Sol(G)) != GF(2)^Vars(G), strong enough to decide whether kappa grows with n on random 3-CNF at
constant density (Section 6). Then, separately, the native-chart transfer lemma (Section 7.1).
