# NC03 prior-method recovery and mathematical scope

2026-11-29 Pacific. This is a narrow provenance and mathematical review for the user's requested complementary solver experiment. It does not redirect other agents or change the program's standing research direction. No repository mutation was performed by this subtask.

## 1. Recovered executable results

All source files below were fetched from the immutable repository snapshot `aa85fc08047805ca2e8df838c76e358d251ac9b1`. Exact local bytes are in `nc03_sources/`. Their Git blob hashes were recomputed locally and match every fetched source. The two manifest JSON files preserve the original paths and immutable URLs.

| Result | Exact repository source | Git blob SHA | Local source |
|---|---|---|---|
| AB01 deletion restoration theorem | `research/specialized/affine-bijunctive/2026-11-25_1132_AB01.md` | `304d54a8807e75569e11e83e3d5e90c1a24431e4` | `AB01_report.md` |
| AB01 executable audit | `research/specialized/affine-bijunctive/2026-11-25_1132_AB01_audit.js` | `2633e6ba4034ca547cc5f44cd938e15d5ce9139e` | `AB01_audit.js` |
| AB02 actual 2-CNF basis / exact syndrome DP | `research/specialized/affine-bijunctive/2026-11-25_1227_AB02.md` | `cba23186a9173f756c1fa87d7bd5ae0f59f59ac6` | `AB02_report.md` |
| AB03 cooperative quadratic cancellation | `research/specialized/affine-bijunctive/2026-11-25_1325_AB03.md` | `ccd4e5f806e95cd25c2d87f471872940b0eb7374` | `AB03_report.md` |
| AB03 executable audit | `research/specialized/affine-bijunctive/2026-11-25_1325_AB03_audit.js` | `a75b429199d3635d042fb08f4ff1348458321101` | `AB03_audit.js` |
| ARC1 exact affine responses | `research/main/2026-11-25_AFFINE_RESPONSE_CLOSURE.md` | `223f198634ac1df26b51130cdc31421bf6e31ac7` | `ARC1_report.md` |
| Later guarded quadratic cancellation | `research/agents/affine-bijunctive/2026-11-29_0547_AFF-GUARD/report.md` | `d32cc7e1f5491e7b4a5a14dd2dc51cb1574453db` | `AFF_GUARD_report.md` |
| Implemented signed clause-table controls | `research/proof-spine-2026-11-26/closure-finite-groups/2026-11-28_1717_T3_guard_orbit_import/companion-controls.js` | `6a97e5f43eb608cb6eebf935b99219eea9d96eaa` | `clause_table_controls.js` |
| Clause-table implementation report | same directory, `report.md` | `5c544a18a55401f8bbc571f3f8896dbae462c671` | `clause_table_report.md` |
| Exact matching deletion response | `research/hcl201/matching/2026-11-28_0253_T1_cut_matroid/report.md` | `f4a96f0c6e698e9c470d5fa4e269bdb6a8e7bf0f` | `matching_deletion_report.md` |

AB01 and AB03 have standalone Node console runners. The clause-table file needs its declared registry/compiler/corpus/extractor inputs. The saved matching `alternating.js` needs the pinned flow/check helpers listed in its source; it is not standalone.

Two original audit source SHA-256 values, for reproduction:

- AB01: `9f5a3c36476a674feb836469c602613a45d18e41648e951059f784e450246c45`.
- AB03: `5e3224c87192b6efd8312fa1d59c66c0744a77a1cc73bc80f3b084f95475477c`.

The parent owns AB01/AB03 re-execution and its measured ledger. Historical numeric results are not substituted for a new run.

### Recovered original artifacts and current replay

The four original artifacts have now also been recovered as exact bytes. This supersedes the earlier narrow repository-search result that could not locate them. `nc03_sources/library_source_manifest.json` records their persistent file IDs, byte lengths, SHA-256 values, exact local snapshots, and replay paths. The ZIP contains 15 entries, including six Python source files; extraction preserved every entry byte for byte. Replays ran in separate working copies so the original outputs inside the archive remain unchanged.

| Original artifact | Bytes | SHA-256 | Persistent file ID |
|---|---:|---|---|
| `xor_sat_experiment.py` | 3479 | `54d819771f4bd981a00914d2b90deb77f84c4d6fca4d0bb3c00060941e6d7a46` | `libfile_00575c332cdc819181fe8576cd0aec89` |
| `xor_comparison.py` | 5638 | `ca5855fe29e37c708e16063158403818208f8bcfbd411e869afb4771dcd5ec14` | `libfile_278c403aaff08191adef19429ab165f5` |
| `Deletion_Repair_Parity_Proof_Attempt.zip` | 23641 | `2cdbe8ed3924ec9649404ee748d6256d335b84b6ea209e4c1cb2dfd6417e7540` | `libfile_528c996977108191aa67bb82bf643dd5` |
| `cubic_edge_puncture_audit.py` | 10869 | `a1353c3ac0ec8d572833afbb1ffa33a52acb21c2e7f974a45c3b5b87314293b2` | `libfile_ab96a08810988191ad2919a0ef63a936` |

The unchanged deletion defaults completed under a 60-second per-process watchdog: `audit_deletions.py` in 0.419 seconds, `minority_tracks.py` in 1.503 seconds, and `verify_identities_width.py` in 0.417 seconds. All three produced exactly the same output SHA-256 values as the corresponding JSON entries in the recovered archive. The unchanged cubic default completed in 3.822 seconds with its assertions enabled, using task-local NetworkX 3.4.2. These are finite audit elapsed times, not bit-operation bounds or globally charged native solver costs.

The replay evidence is stored under `closure_between_runs/prior_replay/`: `deletion_edge_replay_ledger.json`, `cubic_edge_replay_ledger.json`, their named stdout/stderr files, and the separate `deletion_repair_run/` and `cubic_edge_run/` output trees. The parent's original XOR replays are in `clause_table_replay.json`; its AB01/AB03 replays are in `replay_ledger.json`. None of these original-process replays by itself constitutes integration into the current native E/B solver.

## 2. Deletion is useful only with the correct restoration contract

### AB01: complete actual witness bases

For F=R AND C, with one deleted ordinary OR clause C, suppose W consists of ACTUAL satisfying assignments of R and aff(W)=aff(models(R)). Then F is satisfiable iff some word in W satisfies C. The falsification set of C is affine: every literal is fixed false. If all W lie in this affine set, their whole affine hull lies there, and so does every model of R. The converse is direct witness verification. Gaussian basis selection retains at most n+1 actual words.

This is not the rule 'solve an affine relaxation and test one affine point'. Arbitrary affine combinations of valid words need not satisfy R. A partial witness pool can establish SAT when one member restores the deleted obligation, but its failure establishes only UNKNOWN. Completeness of the witness span must itself be acquired or certified.

AB01 generalizes this to k deleted OR/affine obligations using actual degree-at-most-k monomial feature vectors. A satisfying extension chooses a true affine indicator for each deleted obligation; their product has degree at most k and must be nonzero on some retained actual feature-basis word. For fixed k the feature dimension is polynomial, but acquisition of the complete actual basis is the load-bearing premise. A syntactically small missing rank is not a cheap-acquisition guarantee.

AB02 supplies an actual polynomial acquirer when the relaxed system is pure ordinary 2-CNF and the restored feature degree is fixed. After finding an anchor model, translate it to zero. Clauses become implications and forbidden positive selections. The implication closure of a selected monomial's variables is either infeasible or an actual least satisfying extension. Distinct feasible closures form a triangular evaluation matrix, giving a complete actual feature basis. This theorem cannot be applied after simply discarding arbitrary remaining XOR equations.

### Distinguish deletion types

| Operation | Meaning | Required return contract |
|---|---|---|
| Delete a CNF/NAE obligation | Relax one explicit constraint | Restore every deleted constraint on the returned witness; complete-basis or checked rejection needed for UNSAT |
| Delete a physical signed E/B edge | Change native equality/complement wiring | Prove an exact native adapter, preserve original port identities and lift/recheck every original edge |
| Delete a variable incidence in an exact-one row | Change that row's integer sum constraint | Prove the precise divisibility/reconstruction rule for that exact regular incidence class |
| Delete matching resource bins | Remove right vertices of a bipartite matching shell | Check matching-shell grammar and reconstruct the avoiding saturating matching |

AB01's executable audit concerns deleted Boolean obligations. It is not an implementation of physical signed-edge deletion. The matching deletion theorem below concerns resource bins, also not arbitrary native edge removal.

### Recovered NAE deletion and repair process

The recovered ZIP's `deletion_repair/PROOF_ATTEMPT.md` explicitly defines an edge as a whole NAE constraint, not a variable-edge in the flow representation. Its implemented process deletes NAE(X,Y,Z), obtaining G, and tries to certify that G has no model with X the unique minority. The exact exclusion query is G AND (X XOR Y=1) AND (Y XOR Z=0). If it is checked UNSAT, then

    G AND NAE(X,Y,Z)  is exactly equivalent to  G AND (Y XOR Z=1).

Proof: Y!=Z always satisfies NAE. If a restored model had Y=Z, NAE would require X!=Y, the excluded minority case. For signed literals, translate the XOR back with the literal-sign offset. Acquiring the minority exclusion may itself be hard; a failed or capped exclusion query cannot justify the XOR.

The actual `minority_tracks.py` implementation uses Boolean-ring identities. The NAE violation polynomial is p=(1+X+Y)(1+Y+Z), and the X-minority indicator is q_X=(X+Y)(X+Z). In the Boolean ring, p+q_X=1+Y+Z. Thus a checked q_X=0 consequence of the deletion query, together with the restored p=0 clause, gives the opposite-pair XOR. The three minority indicators also satisfy q_X+q_Y+q_Z=1+p.

Each probe applies the existing J2 closure to the relaxed original polynomial list plus local mode assignments. J2 computes the fixed point of degree-two consequences from multiplying current degree-two equations by individual variables, retaining temporary degree-three terms during elimination. A contradiction in that span certifies the local rejection. The root receives the excluded-mode polynomial and its restored XOR, recloses, and invokes the existing affine terminal only when its free dimension is at most floor(log2(n+1)). This is an implemented fixed-degree partial process with UNKNOWN outcomes, not an all-size decision algorithm.

The source deliberately omits root deductions from a deletion probe: the probe receives only original clauses except the deleted clause, plus the local assumptions. Its message records relaxed support for mode exclusion and adds the restored clause to support the XOR. Facts already proved from F can be reused in a query G+facts if their support is retained and that stronger query is declared. They must not silently be relabeled as consequences of bare G, because their proof may use the deleted clause. This distinction matters for nested deletion and proof reuse.

The original unanchored NAE input is invariant under complementing all variables, so it tests only the representative with the minority literal one and the other two zero. The complement certifies the opposite orientation. Nested pins may destroy that symmetry. For example G=(NOT x) AND y AND z admits the X-minority word (0,1,1), and G AND NAE(x,y,z) is SAT. Testing only (1,0,0) rejects that representative, but incorrectly extending this to the whole minority mode would derive y XOR z=1 and falsely refute the instance. An adapter must test both orientations or certify complement invariance of the complete guarded query.

Fresh unchanged-default replay results:

| Original fixture | Result | Mode probes | Logged imports | Final quadratic rank | Affine terminal |
|---|---|---:|---:|---:|---|
| 12-variable matching counterexample | SAT | 48 | 12 | 73 | 3 free variables, one checked assignment |
| 12-variable exchange counterexample | SAT | 48 | 12 | 73 | 3 free variables, one checked assignment |
| 15-variable stress fixture | UNKNOWN | 60 | 0 | 20 | 15 free variables exceeds cap 4 |
| 24-variable signed unanchored fixture | UNSAT | 1 | 1 | 291 | Contradiction before terminal |

The deletion audit also confirms that all 54 deletion closures of its signed anchored stall remain inside the intact fixed-point closure, with no deletion-only refutation. Plain monotone closure on fewer premises cannot exceed saturated closure on all premises. The useful extra step is contextual refutation followed by sound discharge. The 9-variable UNSAT fixture has minimum two violations, and each of its 12 one-clause deletions remains UNSAT. The independent identity audit checked all eight local Boolean assignments. Its three small ordering controls have raw frontier width 10, reduced to 9 by every single-clause deletion; this is a width statement about those controls, not a lower bound on all solving methods.

### Recovered cubic exact-one incidence-edge audit

The recovered `cubic_edge_puncture_audit.py` is a finite audit over connected planar cubic bipartite incidence graphs with n variables and n exact-one clauses, each clause containing three variables and each variable appearing three times. Its defaults use n=6 and n=12, both divisible by three. These are incidence edges, distinct from physical signed native E/B edges.

For this regular divisible class, an entire omitted row is already redundant: with all other rows exact-one, 3 sum x=(n-1)+s for the omitted row sum s in {0,1,2,3}; reduction modulo three forces s=1. Consequently, replacing the omitted row by the surviving-pair inequality a+b<=1 after one incidence deletion is also exact. Weakening two complete rows to full-row sums at most one is exact, because their two sums must total two modulo three and lie between zero and two in total. Arbitrary two incidence deletions in different rows are unsafe: sums zero and two can compensate and admit spurious assignments.

A perfect matching of the incidence graph chooses one deleted incidence per row and per variable, so the surviving pairs form cycles. For each row, its original odd-parity equation together with the surviving-pair at-most-one constraint is exactly its original exact-one relation. The code solves a cycle under projected XOR equations by a syndrome-state dynamic program and uses exact constrained queries to acquire that cycle's affine hull. The syndrome rank can make the DP exponential, and local affine hulls need not express all global compatibility; closure may remain unresolved.

The code also selects a basis of augmented exact-one equations over F3. On three Boolean variables, sum=1 modulo three is exactly sum=1, so the selected row basis preserves the actual model set. It branches on every variable whose degree in this basis exceeds two, only when there are at most four such variables; the remaining degree-at-most-two exact-one problem is solved by matching. Inputs outside that cap are declined. No universal low-syndrome-rank or small-high-degree-variable theorem is supplied.

Fresh unchanged-default audit, all assertions passed: 41 instances, including 40 SAT instances and one UNSAT control; 372 whole-clause punctures; 1,116 single-incidence tracks; 1,686 two-clause weakening tracks; 15,174 two-incidence tracks, of which 2,957 admitted spurious models; 372 ternary-basis tracks; and 505 perfect-matching tracks. Across its cycle calls it logged 327,766 DP states and 2,789 calls. The capped high-degree terminal decided 20 SAT cases; the matching-cycle closure produced eight full-rank verified SAT terminals and one refutation. Its aggregate affine rank gain was 27. These counts refer to overlapping audit paths on the same finite fixtures, not independent native benchmark wins. Exhaustive assignments in this script are reference validation, not a proposed polynomial acquisition algorithm.

### Native B exact-two-of-four scope

The native B relation x1+x2+x3+x4=2 is not NAE4, which also permits Hamming weights one and three. Neither the NAE3 minority rule nor the cubic exact-one divisibility rule applies merely by renaming B variables. There is a useful exact adapter in a restricted case: existentially eliminate a genuinely private fourth B port. A triple has an extension of total weight two exactly when its weight is one or two, which is NAE3. Its fourth bit is then uniquely 2 minus the triple's integer weight. If that port is shared or otherwise constrained, its external compatibility must be retained; treating it as private can create false solutions. Every native use needs its recognizer, exact interface, lift, and charged acquisition cost.

## 3. Existing quadratic cancellation is already implemented

AB03 starts from explicit XOR equations and binary clauses, or from clauses whose literals are affine forms after an exact source adapter. On the current affine chart x=a+Dz, a binary clause's violation is a product f_i(z)g_i(z). In the Boolean ring z_j^2=z_j, expand it into quadratic coefficients q_i and affine remainder ell_i.

Gaussian elimination on the q_i, carrying the affine remainders, exposes combinations whose quadratic part cancels. Each resulting ell=0 is a sound affine consequence. Add it, reparameterize the actual chart, and repeat. Each nontrivial consistent round reduces affine dimension. Constant one refutes the chart. This is stronger than extracting only complete syntactic XOR blocks.

The source explicitly contains and checks:

    xy=0, (x+1)y=0  =>  y=0.

The code's `poly`, `normalize` and `solve` functions implement the expansion, joint cancellation, and recursive exact branch family. At saturated quadratic-span rank r, select a live product f*g=0 and split into disjoint alternatives f=0, or f=1 AND g=0. The selected quadratic vanishes in both children, lowering this rank. The resulting cost bound is 2^r poly(N), with exact actual witness bases recovered from affine leaves for fixed feature degree. Large r can still be easy if one split removes many products, as the star controls show.

This is a scoped upper bound. It is not universally polynomial, and the degree-two method must not be applied to an ordinary ternary OR violation, which is generally cubic, without an exact paid adapter. NAE3 does have the affine-OR representation (X XOR Y) OR (X XOR Z), so it enters this quadratic language directly. Arbitrary 3-CNF can enter using the report's private odd-selector and literal-copy compiler, with all new variables and equations charged.

The later AFF-GUARD report combines conditional affine consequences across guards. If e=0 holds under g=0, then (1+g)e=0 holds unconditionally; if e=0 holds under g=1, then ge=0 holds unconditionally. Joint elimination of these quadratic rows can yield affine consequences missed by intersecting the two row spaces for each guard separately. Guard source and conditional trace must be retained. The report expressly says a full provenance-trace implementation was not yet present there.

## 4. The original XOR table processes and the later clause descriptors

The recovered original `xor_sat_experiment.py` does implement exact local truth tables, compatible joins on shared variables, and existential bucket elimination in numeric variable order. Its projection combines the two fibers using Boolean OR expressed through XOR and the overlap product. The original `xor_comparison.py` compares explicit assignment enumeration, fixed-order reduced BDD composition through XOR/AND operations, and memoized residual-CNF search with unit propagation. These original processes have now been rerun; they are distinct from the later signed clause-descriptor script below.

The recovered `companion-controls.js` builds two exact bitset rails per clause: variable IDs required true and false to satisfy its literals. It records the consistency of all-literals-true and all-literals-false requests. At all-zero/all-one endpoints it records signed literal values, their squared sum k, k mod 3, and the signed sum mod 3.

Its strict-descent routine accepts flips only when the number of violated clauses decreases; a residue score can break ties. Crucially, the stored clause table and signed residues do NOT change that script's DPLL proof. The file labels this itself: descriptors and flip scoring, not integrated width-four learning feedback. The separate DPLL and reversed-propagation replay certify decisions. Calling these counters an XOR decision method would misstate the implementation.

Exact table reasoning has a different contract: keep the complete local satisfying relation; join factors only on agreeing shared coordinates; project eliminated variables existentially; retain lifts. For a Boolean characteristic function P, eliminating x uses

    exists x P = P(0) OR P(1) = P(0) XOR P(1) XOR (P(0) AND P(1)).

The final product is necessary. P(0) XOR P(1) alone loses assignments with both extensions. This identity is exact, but tables, ANF expansions or BDDs can grow; no small representation bound follows merely from writing the expression compactly.

The original table script's unchanged default fixture range n=3 through 10, seed 17, produced 16 rows, all independently verified by its brute-force reference. Its n=10 random fixture reached 376 table rows and width 10. The comparison script's original defaults, sizes 10, 14, 18, 22, 30, 40 with seed 42, a three-second method cap and explicit-enumeration cap 2^18, now authenticate the formerly historical counts: the n=30 random fixture's XOR-BDD used 247,602 unique nodes and 523,387 cache entries, returned SAT in 1.5200 seconds, while residual-signature search returned SAT after five states in 0.0033 seconds. At n=40, XOR-BDD hit the cap at 3.1349 seconds; residual-signature search returned SAT after 27 states in 0.0194 seconds.

The cap is checked cooperatively and can be exceeded before the next check; a `limit` row is UNKNOWN. The methods' state units are incomparable. Explicit enumeration counts all satisfying words, BDDs represent Boolean functions, and residual search may stop at its first SAT branch. These finite measurements establish neither equal per-state work nor a universal performance ordering. They do demonstrate that a representation change can materially reduce the work on the recorded fixture while another exact representation grows.

## 5. Complementary matching method with real acquisition

The recovered T1 deletion-partition theorem is a useful additional typed terminal. For an explicit bipartite shell with a matching saturating every demand, let U be currently free resource bins. Direct alternating arcs from a matched bin to alternative bins for its matched demand. If every bin reaches at most one free bin, deletion-feasible sets are exactly those avoiding unreachable bins and selecting at most one bin per unique-free-bin class. One matching plus reverse reachability acquires the classes in polynomial time; the saved code reconstructs the actual avoiding matching by alternating paths.

For certified signed-literal bin-disable predicates, the exact exported response consists of units and binary clauses. An otherwise 2-CNF consumer can then close by implication/SCC. Arbitrary nonlinear disable predicates can export wider clauses, and arbitrary conjunction with affine constraints remains a separate compatibility problem. The theorem's report says its grammar recognizer declined the canonical companion inputs because demands overlapped. It therefore supplies a scoped complementary method, not an already successful universal native escape.

## 6. Integration recommendation and universal gap

Use the actual prior chain as a typed cooperative sequence: certified deletion relaxation; exact table or tractable-domain acquisition; actual witness-basis restoration when complete; joint affine/quadratic cancellation; cheap reclosure; exact matching/2-CNF terminal when its grammar is verified; otherwise guarded continuation under the existing global budget.

Every successful import must say whether it is a necessary equation, an exact replacement relation, an actual witness, a complete actual witness basis, or a decision-only existence-preserving orbit choice. Those types cannot be substituted for one another.

The precise missing statement remains that, on every reachable unresolved state, some actual bounded acquirer finds an exact terminal or a witness-liftable transformation that decreases one conserved original-N global credit. Actual basis completeness, favorable low-rank/low-width structure, overlap handling and finite-number-of-contexts bounds cannot be assumed. Combining valid methods broadens the admitted family; it does not establish their universal coverage.

## Immutable primary links

1. [AB01 deletion restoration](https://github.com/j15marti/pnp/blob/aa85fc08047805ca2e8df838c76e358d251ac9b1/research/specialized/affine-bijunctive/2026-11-25_1132_AB01.md).
2. [AB03 quadratic cancellation and exact recursion](https://github.com/j15marti/pnp/blob/aa85fc08047805ca2e8df838c76e358d251ac9b1/research/specialized/affine-bijunctive/2026-11-25_1325_AB03.md), [executable audit](https://github.com/j15marti/pnp/blob/aa85fc08047805ca2e8df838c76e358d251ac9b1/research/specialized/affine-bijunctive/2026-11-25_1325_AB03_audit.js).
3. [AB02 actual 2-CNF bases and trellis](https://github.com/j15marti/pnp/blob/aa85fc08047805ca2e8df838c76e358d251ac9b1/research/specialized/affine-bijunctive/2026-11-25_1227_AB02.md).
4. [Signed clause-table code](https://github.com/j15marti/pnp/blob/aa85fc08047805ca2e8df838c76e358d251ac9b1/research/proof-spine-2026-11-26/closure-finite-groups/2026-11-28_1717_T3_guard_orbit_import/companion-controls.js).
5. [Exact matching deletion response](https://github.com/j15marti/pnp/blob/9690bd19014a0b3fae375c31f8f59d8c79c04b90/research/hcl201/matching/2026-11-28_0253_T1_cut_matroid/report.md).
6. [Guard-conditioned quadratic cancellation](https://github.com/j15marti/pnp/blob/aa85fc08047805ca2e8df838c76e358d251ac9b1/research/agents/affine-bijunctive/2026-11-29_0547_AFF-GUARD/report.md).
