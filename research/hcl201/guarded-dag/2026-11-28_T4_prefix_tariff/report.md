# T4 Guarded DAG: monotone fused-domain snapshot tariff (2026-11-28)
Constructive P=NP only. OPEN; release BLOCK. Latest 11:00 handoff 0789deb78127080d77f60fb89f465956acf20c40, preceding 10:00 handoff 80fefbd5d31781cced8fc94cbce8f5ccb2933ab2. Receiving partner Closure Cooperative Contraction. Native roots and companion CNFs authenticated, including full compiler-map bytes. No provenance used for solving.

## Theorem (fixed explicit chart, monotone consumers)
For a finite Boolean table CSP, each exact support projection operator on domain vectors is monotone and contracting. Identify inconsistent domain vectors with bottom. Let C be a chart under guard g and D* its greatest common fixed point below the initial domains. If all changed tables in C' are subsets of the original tables on identical scopes (or additional constraints), and the new guard entails g, then the new greatest fixed point is below D*. Starting reclosure from D* intersected with the new pin domains therefore reaches exactly the fresh fixed point: every new fixed point below the initial guard is a fixed point of each old operator, hence lies below D*; the new greatest fixed point is preserved by monotonicity throughout the new closure. For added non-pin guards one must include their exact operators, not merely use a claimed implication. Bottom is reusable only under certified strengthening. Incomparable guards, row restorations, scope/coordinate changes, rollback and ambiguous identity require invalidation or separately proved adapter/revalidation. Example x=0 guard with table x=1 is bottom; dropping the guard gives SAT, and widening the table to {0,1} also gives SAT. Cache is not a witness or unchecked refutation.

For a fixed chart with r variables, f base factors, at most L distinct binary mask row deletions, final total incidence I, and K fixed consumer guards, retain one closed domain snapshot per guard. Initialize the queue with every factor; each mask deletion enqueues the changed factor, each domain shrink enqueues incident factors. Maintain a queued set. Each guard loses at most 2r domain bits across all versions, thus at most f+L+2I queue insertions per guard (including initial scan). If W bounds the bit cost of one factor scan and queue/index bookkeeping, closure tariff O(K(f+L+2I)W + KLr) including snapshot copies, plus initial chart acquisition, mask proof verification, guard checking, indexing, storage, discovery and reconstruction. This is polynomial when chart size, W, K and L are polynomial in original N. For fixed-width trial guards K <= sum_{j<=w} 2^j binom(r,j); for binary masks L <= 4 binom(r,2). Latest snapshot storage 2Kr logical domain bits plus exact chart, identity and provenance, queue and proof data; if full version history retained charge O(KLr) bits. These are conditional operational credits, not guaranteed semantic progress. All admissible deletions must be independently certified under the base guard; a cache hit cannot create new credit. No extension to arbitrary guards or arbitrary charts without a global acquisition/transport theorem.

Affine hull equations remain valid after support shrink and may be added to a persistent GE bank. Common translation-period constraints need not be monotone: S={00,01,10} has trivial period, its subset {00,01} has nonzero period 01. Recompute changed factor periods and the current intersection rather than preserving obsolete annihilators as constraints on periods. No global symmetry may be inferred from one local period.

## Exact native source and proofs
Read registry pin 0c14cdc57925788cf7a451dcd5aa171dce860f2c, corpus e315349cd6c1fe3fa696504859f28312f6aab69a, compiler 21b9d53fb8166c819b24e708656c742cd3c24f10. Both full input/companion/map SHA-256s matched. Distinct DSU normalization from peer BFS, complete incidence-bucket existential elimination with saved witnesses (same selection rule); protected source-only degree branching and reverse-order GAC proof replay. Physical complement discharge: every source B row and signed transport invariant under global complement; anchor original port10=0. All 16/51 peer exclusions separately rederived with GAC under matched gauge and pair pins. Each ordered factor trace checked again on both stronger single-pin consumers (32/102); direct final pair mask empty (0,225)/(41,121). Parent bytes rehashed, chart identity distinct with owner tags. Peer inputs #7244213059/#7244214062; receiver certificates and exact IDs #7244274124/#7244274470. Initial affine rank zero before anchor; common factorwise period dimension1; anchor rank1 and period0 through all imported prefixes. Rank and period work was recomputed and expensive. Independent projection audit uses same mathematical projection rule; not a fully independent elimination implementation. SAT native control compiled from p cnf 3 1 LF 1 2 3 0 LF, SHA a239af056a64253ad0b17eab6ff971a422efbd0f62c11a849ba5809818a9fc1e N=11816; exact reverse reconstruction physical edges and vertices checked.

| Item | JOINT | RANDOM |
| --- | ---: | ---: |
| Native N bits | 5363624 | 5027816 |
| Carriers / postprojection | 643/25 | 593/41 |
| Protected degree proof nodes | 25 | 65 |
| Discovery support visits | 82382 | 364728 |
| Reverse replay support visits | 45156 | 203868 |
| Peer prefix accepted | 16 | 51 |
| Reverse GAC rederivation support visits | 57908 | 274910 |
| Sparse reason trace replay | 3167 | 7635 |
| Both extra guard consumers | 4444 | 13554 |
| Recomputed GE and period events | 2110106 | 1638725 |
| Numerical spectral branch | UNSAT/23 nodes | UNKNOWN at 2000001 visits |

First-parent ablation JOINT13 accepted/2 refused no terminal; RANDOM45 accepted/5 refused still terminal. Last-parent ablation JOINT15 accepted/RANDOM50 accepted no terminal in tested local checks. No indispensability inference. Separate source-only baseline has no peer order, but matched known gauge. Source DSU, projection and algebra exact; numerical diffusion heuristic only. Early occupancy closure after exact projection yielded zero forced assignments before gauge. No rational projector/PSD implementation or all spectral triggers.

## 11:00 snapshot assignment
On same exact owner-tagged projected chart and gauge, compare fresh GAC, incremental queue and independent reverse scan for every admitted mask deletion and each of six consumers (anchor and five disjoint guards covering four selected coordinates). All 31 intersection counts checked per root; union covers all 16 words under anchor. All 96/306 comparisons agreed, terminal root conflict after full prefix. Initial five-guard GAC results JOINT three conflicts, RANDOM none. This is a guard-cover cache experiment, not five mathematically distinct proof lanes.
| Count | JOINT | RANDOM |
| --- | ---: | ---: |
| Fresh scans incl shared initialization | 255572 | 2251318 |
| Incremental updates support visits | 15530 | 21102 |
| Independent reverse checking visits | 206771 | 1533251 |
| Queue pops | 718 | 1783 |
| Queue insertions | 877 | 2182 |
| Domain copy entries | 950 | 7380 |
| Domain shrink events | 63 | 130 |
| Cached bottom uses | 58 | 126 |
| Six logical current domain vectors bits | 300 | 492 |
Initial full scans shared with incremental arm, excluded from update-only count. Not end-to-end speedup. Physical queue/array memory not measured. Chart identity and map match independent prefix record. Small exhaustive two-factor chain control: 41472 monotone comparisons (14056 SAT, 27416 UNSAT), all eight assignment checks each; zero discrepancies, 4424 examples where undoing a row deletion can change bottom to SAT. Separate compiled native SAT control has trivial empty projected chart and tests reconstruction, not nontrivial snapshot changes. No unsupported native SAT scaling claim.

## Companion feedback
Fresh exact DIMACS bytes JOINT SHA 68d21d234f32956200617b3a714d9f81f992cf2fa373f1285d639d6a703fa22b N13416, RANDOM SHA cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67 N17480. Five arms x width2/4 x both, exact original clauses, fixed initialization, strict improvement, exact k, k mod3, signed sum mod3 separately calculated at each flip; resolution parent replay and reverse tree replay. All 20 UNSAT, 3 SAT control arms checked. Width4 baseline/deduction/table/residue counted events JOINT 16184/34020/126082/126082 and RANDOM111656/134972/334244/334244; all proof nodes25/75, two residue tie changes each RANDOM width. Candidate table scans, resolution and verification charged inside 500000 counted event cap per arm; cap not full bit clock, no native lift. Resolution uses original-parent pairs only, cap32 distinct clauses, no recursive saturation. True-count and signed residues recomputed for current source rows during flips; learned rows added after flips, not re-scored; this is a partial feedback implementation.

## Costs, blockers, literature
Serial actual execution. Separate counted events, not comparable bit steps; no unified original-N aggregate cap, exact cumulative memory, full five-way lane comparison, matching/flow, stochastic discovery, full spectral recomputation at each import, MFC-13/Nov26/transport replay or complete manuscript reconciliation. No independent peer audit of this new theorem yet. No settings or prior manuscripts modified. No complete proof; do not publish pvsnp release. First OPEN arrow: uniformly acquire either a useful new verified binary mask deletion or a complementary exact contraction/terminal on every reachable unresolved state, under one fixed original-N total cap, including arbitrary chart/guard transitions and all failed searches. A fixed chart tariff does not cover state changes or establish universal activation.

Primary LRAT paper https://arxiv.org/abs/1612.02353 (hints help verification, not acquisition); Google OR-Tools https://github.com/google/or-tools/blob/stable/ortools/sat/probing.h (probing and hyperbinary implications, no universal coverage); CryptoMiniSat https://github.com/msoos/cryptominisat (incremental assumptions and XOR). Anthropic https://github.com/anthropics/formal-math/tree/main/eth reports subexponential SAT, not P; no independent formal audit. Searches for official OpenAI/xAI SAT proof implementations did not return a relevant matching theorem; no external commit pins claimed. Repository reads: current AGENTS, CODEX, common and release directives, #328 newest comments, exact 10:00 and 11:00 assignments. No exhaustive branches or prior manuscript scan.

Artifacts (pins):
checker.js 3a83e9aa558dfe3ee4a33f0e07381af92226762c; results.json 8b3bc508dd2bcb8ae47b57757da26b7191fec0f8 SHA c58ee707533082e901696863a4a5bf50569a59c79d32e81dae23d572318c510e.
JOINT-24.cert.json 7ec991dba7cf91969444e82bfe61cc01c8f0c4b3; RANDOM-3CNF-40.cert.json b8a977ae1f6c490df83fd927b496f083f69d1902.
snapshot-check.js f688caec17162fe3007bcf16a9e2f6f39625fca3; snapshot-results.json 60324431e33fa759237a9d0e9cb5a6ef7d5e3904 SHA 56b4723e19f4392d11d1ef9343420c4aa700ea39950ab4fd27f1c6df5203f962.
snapshot-small-controls.js 3eef3a92500210a8f4be0be8eb8433d3e70d8682; snapshot-small-controls.json 0dab2b99a6830ef73b8c9a52bea4976625b332a5.
companion-feedback.js 7e589404dcd5a0b8998836ff8119cbcb0c88b085; companion-feedback.json ed45849a29c3f59b94ae01d893d6423269d2f741 SHA 573ce8b7a641689473f044399c74fe3d3e0fff490c6467f66aa4adaf6387f2c8.
Reproduce by require(checker.js).run(corpus entry, registry entry, parsed peer cert); require(snapshot-check.js).snapshotRun(corpus entry, registry entry, parsed results.json record); require(companion-feedback.js).feedback(corpus entry, mode, width). Small controls execute directly under node. All primary results read back.
