# CRP-1 follow-up | Faithful expander semantic escape
2026-12-03 UTC. Dependency: CRP-1 proof 6b62619ae63797f37b4ece34d1c6aafe773207b7, registry a3a516297e8bc5884c5a7b8d8a7a8d25f2b1b161. P vs NP OPEN.

PROVED: source-only detection of opposite-literal pairs (A OR z),(A OR not z) yields exact unit violated-clause sum [not A], not merely decision projection, for every z. Use each clause occurrence at most once. For binary A, pair (a OR b),(not a OR not b) to yield exact violation [a=b]. If all residual factors are such pairs, zero energy is ordinary signed parity consistency, solved by graph propagation with reconstruction. No claim arbitrary pair-NAE weighted optimum is easy. Greedy source pairing can miss a useful pairing in general; admission only if it finishes. The expander equality family has private z per binary clause, so these intended pairings are discovered by source grouping; no planted partition provided.

COMPUTATIONAL: independent follow-up Python source polycrystal_rank_parity_followup.py (depends on polycrystal_rank_profiles.py), raw JSONL delivered to user. MGG simple expander family encoded as proper 3CNF with 4 clauses per equality edge, then exact two-triangle faithful adapter. All four source instances fully projected, zero-energy witnesses checked at original and NAE levels; original and compiled direct DPLL labels both SAT. Rank computed exactly on one specified half cut of original expander vertices, not minimum or maximum over all cuts.
original expander vertices | source clauses | compiled spins | parity edges | cut rank | profile lower bound | projection seconds | total seconds
9 |72|118|18|4|16|.00242|.03267
16|160|257|40|6|64|.00455|.15565
36|432|685|108|16|65536|.01387|1.48179
64|832|1313|208|26|67108864|.03245|8.16661
Largest N=157432 JSON bits, SHA256 ea72240c2c1d210468ccd131dc6b31a95e93f15c7837ea9af9aa481d3a6f8eb7. Peak traced Python allocation 49862772 B includes generation, two independent DPLL baselines and rank computation, not solver-only or RSS. Zero discrepancies. Total includes adapter, source projection, original and NAE witness checks, DPLL and exact specified cut rank, excludes final JSON serialization. Timings single measurements; not comparative general SAT lower bounds.

Handoff: prioritize detected parity quotient before attempting CRP field tables. This example has high raw rank and no nonlinear residual after projection. First OPEN remains arbitrary faithful signed SAT -> affordable complementary exact semantic exit; neither rank nor parity is universal. No new lower-bound row beyond CRP registry entry. Issue 328 full, no shared-file changes.
