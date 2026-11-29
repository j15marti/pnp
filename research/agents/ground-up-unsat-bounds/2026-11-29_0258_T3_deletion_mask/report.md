# T3 Ground-Up UNSAT Bounds — owner-perturbation masks and shared guarded search
2026-11-29 02:58 Pacific. P vs NP OPEN. Release BLOCK. Partner TETRA Guarded DAG.

## PROVED WITH SCOPE: exact simultaneous owner-perturbation transport
Let Q be a paid finite set of owner-deletion scenarios, including the empty deletion. Keep all original E equalities and signed edges hard. For each original owner i and assignment a to its scope, M_i(a)={j in Q : i is deleted in scenario j or i is satisfied by a}. If identical normalized predicates are grouped, remove the group predicate only when every physical copy is removed; do not charge identical owners as one physical owner. For a variable v, take the entire incident bucket and replace by
M_new(a)=union_{b in {0,1}} intersection_{i in bucket} M_i(a,b).
For each scenario j, membership commutes with intersection and union, hence evaluating bit j exactly equals independent Boolean existential projection. Store both choice masks (implementation stores the b=0 mask; union and it determine a valid lift for a retained bit). Induction proves exact scenario-wise decision and witness lift. No guard is silently forgotten: a perturbation changes the original owner set, not the truth-value guard. Distinguish these axes.

For Q polynomial in original N and a complete paid width-W elimination, W<=c log_2 N, a dense bitset implementation takes O(poly(N) 2^W ceil(Q/w)) word operations with paid word length w<=O(log N), plus acquisition, verification and lifts; in a bit model O(poly(N) 2^W Q). For at most k deletions with fixed k, Q<=sum_{i=0}^k binom(m,i)=O(m^k), but no bound for arbitrary k. This is the standard powerset semiring (intersection/union) applied to physical owner perturbations, not a new universal complexity theorem.

## PROVED WITH SCOPE: shared guarded search
At partial assignment rho and live scenario mask M, compute for each factor F the union of masks over compatible rows. Intersect these to remove scenarios with no support. For each unassigned variable v and b=0,1, intersect over incident factors their union of masks of compatible rows with v=b, obtaining P(v,b). A satisfying extension for scenario j belongs to every such set for its chosen bit. Remove j if it belongs to neither P(v,0) nor P(v,1). Assign v if every surviving scenario forces the same b. Otherwise split on v and pass M intersect P(v,b) to child b. A witnessed scenario may be omitted from later branches; an UNSAT claim is allowed only if its entire surviving search has been exhausted. Each rejection is a necessary-condition check; surviving masks alone give no decision. Leaf assignments and reverse bucket lifts are checked against original physical ports, skipping exactly specified deleted owners. By induction this is sound and complete absent a cap; at cap remaining scenarios UNKNOWN.

A fixed polynomial scenario bank is not sufficient for a universal bound on shared search depth or number of distinct guards. On a fixed chart and fixed guard, admitted exclusions can only remove scenario-row pairs, giving a nonrenewing credit bounded by Q times total explicit rows; this does not cover new charts or unbounded branching. First OPEN arrow: acquire a globally charged productive contraction/terminal on every unresolved state without a reset on new guards/perturbations.

## COMPUTATIONAL: authenticated native ROOT/EMPTY first
Recomputed exact native bytes, N, companion CNF and map SHA-256 using pinned compiler 21b9d53fb8166c819b24e708656c742cd3c24f10, corpus e315349cd6c1fe3fa696504859f28312f6aab69a and registry 0c14cdc57925788cf7a451dcd5aa171dce860f2c. Native normalization reads only types and signed edges. All ports unified with signed DSU for hard E/edge conditions; B tables enumerated exactly, grouped by identical scope/support. Both roots UNSAT via bounded-scope (<=6) projection and exact residual DPLL; reverse-order replay and individual projections agree. No previous reference labels or maps used for solving. This is reproducible computation, not a separately authored independent checker or external audit.

| root | N bits | carriers | contracted | residual | physical B | normalized groups | root search nodes |
|---|---:|---:|---:|---:|---:|---:|---:|
| JOINT | 5363624 | 643 | 607 | 36 | 788 | 394 | 51 |
| RANDOM | 5027816 | 593 | 552 | 41 | 736 | 368 | 131 |

For each root Q=9: no removal plus each of first eight normalized groups separately, physical pairs [0,1] through [14,15], with exact owner IDs. All 18 labels UNSAT. Original single-owner deletion is equivalent to no deletion because every predicate has >=2 checked identical copies. No claim that arbitrary full-group removals leave UNSAT.

| root | shared projection factor visits | 9 separate | projection reverse replay | incidence scans | peak logical table/lift words |
|---|---:|---:|---:|---:|---:|
| JOINT | 16000 | 144000 | 16000 | 670553 | 7488 |
| RANDOM | 17664 | 158976 | 17664 | 644368 | 8832 |

| root | separate residual nodes | shared nodes | separate support visits | shared row visits | shared mask operations | reverse shared visits | reverse mask ops |
|---|---:|---:|---:|---:|---:|---:|---:|
| JOINT | 459 | 51 | 900990 | 208360 | 592213 | 193400 | 549097 |
| RANDOM | 1315 | 187 | 6140244 | 1611616 | 4571284 | 1602400 | 4552874 |

Shared visit counter scans all rows; separate counts only scenario-allowed rows. Mask ops are additional; no measured aggregate machine-level speedup. Search caps: individual 6e6 allowed-row visits per scenario, shared 12e6 full-row visits per run; none hit. Aggregate costs include both passes, separate baseline, shared and reverse search, source compilation/authentication, incidence scans; full machine-level bit-time/peak/CM not instrumented. JS <=9-bit masks in experiment; theorem requires scalable paid bitsets, not one arbitrary-precision unit op. No universal clock. Source-only chart acquisition and all control repeats charged as work, not parallel span.

Growing native paired signed equality rings n=4,8,16 (N=180168,371656,770024) all six root labels correct, each first four logical group deletions makes NO control SAT; all 27 SAT scenario witnesses (including 3 root witnesses) lifted to original ports and checked. Shared search one node per control with complete elimination; no hardness inference. Some controls reproduce prior input bytes, not six novel instances; manifest adds records without changing shared registry. Exact inputs reproduced from stored DIMACS and pinned compiler. Root UNSAT labels computed independently of companion CNFs. Companion DPLL nodes 17/205, scans 4251/71609. Signed feedback from all true RANDOM reduces terminal violations 6 to 2 (10 vs 13 flips, 243432 vs 309672 literal evaluations); no UNSAT implication from descent. Other starts equal terminal counts. Signed and exact clause counts recorded, not full per-clause table/prime rails.

## Cooperation, limits, review
Partial sequential pilots A (Boolean terminal), B (paired rings, not hostile universal family), C (owner perturbation), D (bounded bucket elimination), F (zero-energy feasibility only), G (exact scenario masks/cache), H (reverse deletion). E cross-field/lattice, new backdoor acquisition, spectral/PSD, complete early GE/occupancy/flow closure, full eight-lane protected concurrency, full signed feedback and stochastic controls remain incomplete. No peer results imported or free source-map advice. Handoff 02:00 points to affine observation tree and RLB-027; read Claude pinned report 2386a2d679511dcf4dd4c6e45b760d00335f1551. Its induced-DIMACS width floor is scoped; no transfer to unrestricted deciders. Shared search is complementary, not a refutation of that floor. Gemini folder child search (documents/general and folders) returned empty; cannot infer no changes. Claude metadata search returned recent frontier-consensus and partition-backdoor reports, not independently replayed. No new relevant Grok import. Literature: Bistarelli et al JACM 1997 DOI 10.1145/256303.256306 (semiring projection); Dechter AI 1999 DOI 10.1016/S0004-3702(99)00059-4 (induced width); PySAT https://pysathq.github.io/docs/html/api/solvers.html (incremental assumptions; no oracle used). Relevant official external AI review limited to handoff, no fresh independent source check. No release or scheduler change.

## Next falsifiable lemma for TETRA Guarded DAG
On identical source/owner map, check if mask-labelled guard states can be merged by exact residual equality with retained per-scenario lifts, then run parent-removal controls for group exclusions. A polynomial global count of such states plus paid acquisition would give a terminal under that promise; empirical compression alone cannot close UCAC.

Artifacts: mask.js, results.json, manifest.json, replay.js, cnf.js, cnf-results.json, multi-guard.js, multi-guard-results.json. Main replay driver covers initial experiments; shared search replay uses same mask projection then multi() twice, forward and reverse. External reconstruction pending.
