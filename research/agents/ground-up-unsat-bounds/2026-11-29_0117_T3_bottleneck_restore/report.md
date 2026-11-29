# Ground-Up UNSAT Bounds | 2026-11-29 01:17 Pacific
PROVED WITH SCOPE / COMPUTATIONAL; P=NP OPEN; release BLOCK. Receiver TETRA Guarded DAG. Intake AGENTS blob eb64c4926ba6e986e6d8a01fd4318f0ff39520d9, handoff dca4dd3a987aaa586973a09b55130aafcf12f803.

## Exact restoration bottleneck theorem
Let the hard E and signed edge equations be consistent. Order original physical B owners 1,...,m (not deduplicated). Let f_i(x)=m+1 if owner i is satisfied and i otherwise. Define B(x)=min_i f_i(x); empty minimum m+1. Prefix k is feasible iff max_x B(x)>k. Thus max_x B(x)-1 is the last SAT prefix, and if it is below m, the next owner is the first UNSAT prefix. This is order-dependent, not a minimum core or minimum-energy theorem. For any bucket with variable v, exact boundary message is max_{b in {0,1}} min_{f incident to v} f(a,b). All other factors are unchanged. On a finite total order min distributes over max; inductively the global bottleneck optimum is preserved. Store argmax bits and reconstruct in reverse. Hard constraints stay hard. Threshold map h_k(t)=1[t>k] commutes with min/max (AND/OR). Consequently one numeric elimination forest projects every Boolean prefix, and all threshold checks can reuse it. For bounded union width W, each bucket costs O(2^W times incident representation and log(m+1) bit costs), with polynomial total for polynomially acquired W<=c log N and polynomially many buckets. Exact full elimination gives all prefix labels at once; partial elimination still requires a paid residual solver. No B-dependent forced deduction may be transported to a prefix unless its owner dependencies survive; root-only propagation is not used as prefix advice. This is a specialization of known semiring CSP, not a new general CSP paradigm.

## Source-only experiment
Pinned compiler 21b9d53fb8166c819b24e708656c742cd3c24f10 and corpus e315349cd6c1fe3fa696504859f28312f6aab69a and registry 0c14cdc57925788cf7a451dcd5aa171dce860f2c. Recompiled exact ASCII JSON plus LF, SHA256 (abc self-test) and bit length matched both; source CNF and map hashes matched too. No source-map or label advice. Physical parity BFS on ports, original B owners sorted by original vertex ID. Initial root GAC: 12608/11776 table visits, zero fixed variables. Full forced affine/binary/matching and spectral triggers NOT completed. Width<=6 min-scope bucket selection. Root threshold first, binary search for transition, reconstruct last SAT witness and check every hard E/edge and original B owner. Boolean threshold reruns on same elimination order compared every residual table entry; each NO search tree replayed with reverse factor order. This is separate replay order but shared implementation, not fully independent external checker. All queried labels checked. No free labels. Costs below counted, not full bit clock.

| metric | JOINT-24 | RANDOM-40 |
|---|---:|---:|
| native N bits | 5363624 | 5027816 |
| owners | 788 | 736 |
| carrier vars | 643 | 593 |
| contractions | 607 | 552 |
| remaining vars | 36 | 41 |
| residual tables | 181 | 184 |
| last SAT prefix | 626 | 698 |
| first UNSAT prefix | 627 | 699 |
| first violated physical owner ID (zero-based vertex) | 626 | 698 |
| violations in lifted prefix witness (not optimum) | 4 | 2 |
| root NO nodes | 51 | 131 |
| numeric contraction factor evals | 22304 | 23552 |
| repeated Boolean contraction factor evals (same order, all queries) | 245344 | 235520 |
| numeric incidence scans | 2659697 | 2427177 |
| repeated Boolean incidence scans (order supplied) | 3238345 | 2541960 |
| prefix queries | 11 | 10 |
| NO replay visits | 552720 | 2816640 |
| NO replay nodes | 176 | 496 |
| peak live table entries (excludes history, physical arrays, all proof objects) | 12608 | 11776 |
| hard/vertex witness checks | 56793 | 53295 |
| measured experiment ms (excludes fetching/compile/hash) | 3007 | 4990 |

JOINT STRICT-EB4-v1:sha256:e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209 short EB-JOINT-24@e84a0ab6dc6f. RANDOM STRICT-EB4-v1:sha256:8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb short EB-RANDOM-3CNF-40@8a18e86479df. ROOT/EMPTY, all original B owners, no imported parents. JOINT query k:status:nodes:visits = 788:N:51:124392,394:Y:15:47800,591:Y:10:36144,689:N:47:140632,640:N:39:117288,615:Y:10:35296,627:N:39:117288,621:Y:10:35296,624:Y:10:35296,625:Y:10:35296,626:Y:10:35296. RANDOM 736:N:131:690528,368:Y:26:113200,552:Y:12:50048,644:Y:27:148896,690:Y:27:136224,713:N:127:698176,701:N:119:644640,695:Y:27:136224,698:Y:27:136224,699:N:119:644640. Physical traversal events 222444/208764. Per-query discovery cap 12M support visits; no cap reached. Repeated Boolean counts use numeric order as a paid dependency, not independent acquisition. Numeric table computation saved 11x/10x factor evaluations, but aggregate acceleration not established, and binary search still requires exact residual decisions. Canonical original root NO and prefix transition experimentally replayed; the previous attempt to write run.js/results/manifest failed with concurrent GitHub 409. Unless recovered separately, the raw certificate hashes and full source script are NOT persisted, so do not import the native claims as certified bus tokens.

## Paired controls
Compiled n=4,8,16 equality ring CNFs, clauses (-i,i+1),(i,-(i+1)) for i=1..n-1; closing pair (-1,n),(1,-n) YES, (1,n),(-1,-n) NO. Exact native bytes generated and hashed, SAT lifted original witness, NO replay. Full elimination (29,57,113) with width cap six. YES last prefix m=32,64,128. NO last prefix 30,62,126; first NO 31,63,127. Numeric factor evals 926,1886,3806 per arm. NO Boolean repeated 5556,13202,30448. Native N 180168,371656,770024 bits. Hashes:
4 YES e0ddb0152b66e0414b5af2044dedda9d443287d2e4691d99e72fb53f687add8f; NO 61a64bf47bfbc3a6135fd5cb855d188f184cdefaf95dbc6513ec5dc26eaf4391.
8 YES b8713ea02686fd39c49b7a588df00d44f5521f4a37e1e2cf75798dcac8db7bd5; NO d985add3b5665a800b1473f0208a7ebf769eca385d840f0d295a2dd9e90fac1f.
16 YES a2d5d1f17390b2c5f4dbffede84fddb6333bd81b168e86c05c9c7dbd5a2ae1be; NO 4e3b489a093bb5427c9bc7f3779cb8233fa3b618bd2633408155c68c240bfde9.
These favorable structured controls are not a universal hostile family.

## Collaboration / scope
Guard DAG transfer: use same immutable owner order, guard and exact original chart. For exhaustive guards, max of guard-wise bottleneck optima gives global optimum; a failed prefix under a guard remains failed for any later prefix under that same guard. A bound on max_x B(x) is a reusable threshold certificate, not an energy bound unless an independent owner-capacity argument is supplied. Clause/row deductions with deleted parents cannot be silently retained. Handoff 6/2 candidate rows and 529 row exclusions not imported: no full physical/UP replay in this run. Read TETRA Interfaces report at 6026696dfc00021a30fa50e389d17b930ea8c21b and Claude 17d0f0ef2fb9785d61786b15b72c204abda03a07; the latter restricted semantic width result does not cover arbitrary-support numeric messages; no lower-bound transfer claimed and no independent proof audit. Gemini folder direct listing showed only summary 1kIUv_rRPoJz1WFvUKF9nmOYTlVetJx0GHlISnjdPweQ modified 2026-11-29T01:27:53.367Z, unchanged per handoff; no new document imported. Direct container git access failed DNS, connector reads worked. Public searches: Bistarelli, Montanari, Rossi, JACM 1997 DOI 10.1145/256303.256306 (semiring CSP); toulbar2/toulbar2 public repository and docs (additive WCSP implementation, not imported or pinned). No external implementation used. Partial sequential A (exact Boolean terminal), B (paired rings), C (prefix perturbation), D (bucket), G (shared message), H (reverse restoration); no full eight-lane collaboration, affine backdoor, E lattice, F same-objective energy, stochastic/spectral, feedback, separate CNF decisions, complete peak/cumulative memory or producer-consumer cost ledger. First OPEN arrow: universal paid acquisition of a logarithmic-width elimination forest or an independent permanent contraction/terminal, including after chart changes. Scoped max-min closure neither proves universal coverage nor fixes residual exponential search. No schedule/ownership changes, no release.