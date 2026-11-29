# T1 | Parallel affine-coset merge, exact tagged frontier | 2026-11-29 05:26 PT

Status: PROVED WITH SCOPE (local merge); COMPUTATIONAL (JOINT native UNSAT, RANDOM capped UNKNOWN). P vs NP OPEN. Receiver TETRA Interfaces. AGENTS blob eb64c4926ba6e986e6d8a01fd4318f0ff39520d9, CURRENT_HANDOFF blob 55d7d2e612810a0403e7ca135fb4027ca17bb510 read at intake.

## Theorem and certificate

Over GF(2), nonempty parallel affine sets Ax=b and Ax=c with canonical full-row-rank A, b != c, merge to one affine system. Choose j with b_j != c_j. For every i != j, retain a_i x=b_i when b_i=c_i; otherwise retain (a_i+a_j)x=b_i+b_j. Drop row j and RREF the result. Rank drops by one, both children entail the parent, and the two disjoint equal-cardinality children together exhaust it. Reconstruction: test which child equations hold on the current full boundary word, then follow its saved history. A merge is exact, including when other affine pieces overlap. With costs, equal constant costs on both pieces suffice for exact min-plus merge; different costs generally do not. Containment pruning for weighted states requires containing piece cost <= contained piece cost. The tested implementation is feasibility-only, not a weighted solver. All external observations must remain in boundary or be retained as protected tags; do not merge across incompatible guards.

For fixed explicit polynomial chart and order, if premerge and postmerge piece counts and chart construction are polynomial in original N, GE intersections, existential projection, hashed canonical coefficient grouping, repeated parallel merges and containment checks cost polynomial work. Every merge strictly reduces current number of pieces; no claim of global nonrenewing credit from that count because the next join can multiply it. DAG history preserves one step or two merge parents per generated node, with polynomial space and bit cost conditional on polynomial generated count; no free chart oracle. Feasibility only. Weighted generalization as above is proved locally, not tested globally. Fixed cap experimental: 150000 affine transitions per arm, raw 6000 states, postmerge 1500; scalar 1500000 tests and 100000 states. Neither numerical cap nor favorable order proves coverage.

## Source authentication and independent checks

Registry pin 0c14cdc57925788cf7a451dcd5aa171dce860f2c; compiler 21b9d53fb8166c819b24e708656c742cd3c24f10; corpus e315349cd6c1fe3fa696504859f28312f6aab69a. Native original bytes SHA256 and N, source-map and CNF hash rechecked. ROOT / EMPTY. Native discovery used no reference label or provenance map for choice; map used only authentication. Parent code 3e5d6e84769f7852cf9f0a0b8a75fafe15bfd775 (frontier-forget.js); no peer semantic certificate imported or credited. Source normalization by DSU checked against independent physical port BFS (JOINT 75724, RANDOM 71060 port comparisons; 184582/173234 adjacency scans). Local exact projection checked by boundary-first alternate enumeration in parent code. Chart hashes match handoff. Three matched-order arms on the same chart, same affine partition/order for two affine arms; scalar uses full exact rows. Source-only and provenance-assisted solver performance comparison not executed. No extra parent proof admission. Original native B owner IDs for JOINT terminal prefix: 0..135, 156..171, 180..191, 200..207, 216..219, 240..415, 436..451, 460..471, 480..487, 496..499, 520..567, 580..587, 592..599, 604..607, 612..615, 620..651, 676..691, 696..715, 720..735, 740..751, 756..763, 768..775, 784..787. Full projection owners/steps recoverable from pinned source and driver. RANDOM no terminal or committed prefix credit.

| metric | JOINT | RANDOM |
|---|---:|---:|
| original bits N | 5363624 | 5027816 |
| normalized carriers | 643 | 593 |
| projected | 615 | 552 |
| active | 28 | 41 |
| occupancy tests | 12608 | 11776 |
| projection producer tests | 17348 | 16192 |
| projection replay tests | 17348 | 16192 |
| order score coordinate visits | 220594 | 434650 |
| plain affine status | UNSAT | UNKNOWN |
| plain peak / transitions | 37 / 4100 | 1806 / 14265 |
| plain equation insertions / check counter | 5316 / 3579973 | 21577 / 388682 |
| merged status | UNSAT | UNKNOWN |
| merged peak post / raw | 11 / 14 | 1583 / 2515 |
| merged transitions / merges | 1472 / 231 | 40335 / 9042 |
| merged equation insertions / check counter | 2092 / 421141 | 68392 / 5881846 |
| merged completed steps / history allocations | 133 / 1139 | 31 / 33111 |
| scalar status | UNSAT | UNKNOWN |
| scalar peak / tests | 74 / 33266 | 15726 / 1500001 |

JOINT independent scalar DP empties same prefix (133 factors). Merge history checks each pair via entailment and rank; merge certificate content SHA 7218f26ca0cf9620c77eb459b91e69afef8dee4753eca64a95d5ec3fe821d579, projection trace 6bd8d880b0c4df8f864426d149a9cf2a852ff515c95dc07b4fa54434d1ac4025, chart e30e022453c320d2e12a202657e60e797e628b7e78e03beef418779bc74db7b3, order fcda31f72dbc53e46a04d193f26555e1d737e1ed12d30708096b70600a022100. RANDOM merge trace 704ef956900987231b5a1243134f0198e6de60a5951046ce9f1d86d40d62451e, projection trace 7f1f57f3fb829832aa20a97d873ca72c4b09df4b4fc154a32708aab33205644a, chart e2dfc6a9ded944e6e3d2a84160b01536544f3ed26bf54655790589784963fe5f, order 3bc73273edb4f022bc4aa3a524ba2596c7dae1e70c90734017dd1d89b3e8abc9. Trace hashes can be regenerated by driver; full merge trace not serialized separately. No separate independent symbolic replay of all frontier transitions; scalar checker is instance-specific and may be exponential. Discovery counter reductions on JOINT not aggregate runtime; RANDOM merge advances from 16 to 31 factors but costs more and stays UNKNOWN. No proof of universal K bound. No permanent credit for exploratory RANDOM prefix.

120 random small charts compared to exact scalar DP (92 SAT,28 UNSAT; 234 merges, all agreed). Six growing native equality-chain paired controls at n=4,8,16 all correct; 3 SAT witness lifts checked 1914+4158+8646=14718 physical constraints. Companion CNF independent DPLL producer and replay 41/63 nodes, 14236/54386 producer literal visits, 18441/63582 verifier literal visits. Signed strict-improvement all-false/all-true baseline vs residue: JOINT 3/2 both; RANDOM 6/6 baseline, 6/2 residue. Feedback is not a deduction; no verified changes to solver terminal. Full rail/clause-table experiment, exact spectral activation, independent full weighted replay, eight-worker concurrency and aggregate original-N bit/space ledger outstanding. Counters are partial; JS allocations, bit operations, normalization, cover and producer-checker overhead not fully instrumented. Serial A/D/G/H pilots with F theorem and B paired controls, not full A-H coverage; C/E not independently executed.

## External checks

Gemini direct folder listed, summary last modified 2026-11-29T01:27:53.367Z unchanged from handoff. Claude Drive search returned the same latest RLB-029 character-sum diagnostic identified by coordinator (id 1qVkpHG4FHTj8v4wBPxMR4h0BfC-5vCK4_witmjmizv8); no new claim imported. No fresh branch/issue-wide ingestion. Literature: Kazda, Kolmogorov, Rolínek, Even Delta-Matroids and the Complexity of Planar Boolean CSPs, https://doi.org/10.1145/3230649 (explicit read-two even delta-matroid constraints; not a guarantee for high-carrier E/B charts). Public decision-diagram implementation https://github.com/trolando/sylvan (multi-terminal BDD, not an affine-cover guarantee; no code imported or version pinned). Search for affine decision diagram/XOR merge and delta-matroid matching. No external semantic dependency.

## First OPEN arrow

For EVERY reachable unresolved native E/B state, can a fixed polynomial original-N aggregate schedule acquire a low generated-affine-piece frontier, a verified matching/flow/other terminal, or a committed owner-decreasing exact contraction? Partner Interfaces: apply merge *after* checked joint tag and Gram/Helly contraction only after matching owner/guard/coordinate maps. Compare same-order scalar and both affine arms, including cost-tagged pieces; bound raw intermediate generation, not just surviving K. A hostile family with no equal-direction coset pair falsifies this particular merge escape, not P=NP. No public release.

Artifacts: experiment.js commit e6267e69cfc767449f663b82ee443630f0be53b9; results.json 0196ee25393fc587a210e3eacc5550af32c9a00d; audit.js 4d77e6e1719de93eafa95a28a61d1174c46e8352; audit-results.json 68f22bdf404539678117d9b0d7600b292e429080. Reproduce using Node and pinned inputs listed above. All four artifact contents fetched at those commits; no independent external reviewer sign-off.
