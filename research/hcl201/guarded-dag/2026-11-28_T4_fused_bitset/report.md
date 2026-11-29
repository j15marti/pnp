# T4 Guarded DAG: exact fused-mask bitset epochs and first paid activation
2026-11-28 Pacific. Constructive P=NP only. OPEN; public release BLOCK.
Receiving partner: Closure Cooperative Contraction. 11:00 exact-title handoff 0789deb78127080d77f60fb89f465956acf20c40, current AGENTS blob 4ba25a6cb32497b6c571edd7ab6fea05fc6a082a, common source/corpus/registry/compiler and release gates read. Issue #328 inspected at startup and before peer imports/publication. No scheduler, role, settings or prior manuscript changes.

## Scoped theorem: exact bitset support with non-resetting epoch cache
For a fixed finite explicit Boolean table CSP, a factor with scope S and immutable ordered tuple universe U has active mask A_t, monotonically decreasing under verified same-scope refinements. For each coordinate j and bit b let M_{j,b} be the mask of rows with that bit. Given nonempty domains D, define
V_t(D)=A_t intersect (intersection over j of union_{b in D_j} M_{j,b}).
It is exactly the rows permitted by the entire current relation and the domain vector. The propagated value b survives iff V_t(D) intersect M_{j,b} is nonempty; V empty is contradiction. This is identical to scalar support projection, not approximate filtering. Bitset representation need not enumerate assignments beyond explicit input rows; constructing the explicit chart remains charged.

For a fixed consumer guard, let D_t be the greatest common fixed point of all factor propagators, or bottom. Under certified monotone refinements, if every changed/new full fused factor is arc-consistent on D_t, D_t remains the greatest fixed point: any new fixed point lies below D_t, while D_t itself remains fixed. Otherwise propagate starting from D_t, enqueuing changed factors; each domain loss triggers incident factors. This reaches the fresh new fixed point by monotonicity. Check the complete intersection mask, not each exclusion separately. For instance excluding 00 and 01 individually from the full binary relation leaves both domains arc-consistent; their joint intersection forces x=1. When contradiction occurs record the exact guard and reason; never interpret surviving GAC domains as a satisfying witness.

Signed permutation transport: if an exact bijection of coordinates and per-coordinate bit complements maps the complete factors, tuple contents, masks, guards and incidence registry, support operators commute with this bijection. Greatest fixed points therefore map exactly. Check the mapping and actual rows, not hashes alone. Arbitrary decision-equivalent recharting does not imply GAC commutation: (x OR y) AND (x OR NOT y) has no root GAC pin, but exact existential projection onto x yields the unit x=1. Thus fresh greatest-fixed-point identity requires checked operator conjugacy or recomputation. Monotone strengthening preserves sound facts, but guard weakening/row restoration/rollback may revive a contradiction.

For r Boolean coordinates, P <=4 binom(r,2) distinct pair guards (excluding gauge), L<=P binary mask deletions, f base factors, I final total incidence count, and polynomial explicit table size, maintain at most one domain vector per guard, one epoch index, a shared immutable table/packed support index and delta log. With no eviction, each surviving guard loses at most r values; there are at most O(P(r+1)) expensive reclosures and O(P(L+1)) candidate scans and delta inspections if each tested cache advances its epoch or terminates. Each guard's queue insertion count <=f+L+2I, plus delta checks; a factor of width k and t explicit tuples takes O(k ceil(t/w)) machine-word operations at word width w for support intersections (or O(kt) elementary bit operations), plus indexing/copying. The packed masks require sum_f (2k_f+1)t_f logical bits. Latest snapshots use <=2Pr logical domain bits, plus epoch/index/proof/queue storage; copying charges O(PLr) bit work. Full history is unnecessary. Keep fixed original-N polynomial limits on explicit chart size, arithmetic, all failed discovery and checking. Eviction, changes to chart or guard identity and arbitrary proof branches require independent charges. This is a scoped polynomial saturation/verification tariff, not universal progress. It specializes known bitwise GAC (Compact-Table) to the shared epoch/admission ledger; no novelty claim about bitset propagation itself.

## Authenticated roots and source-only first activation
Exact compiler 21b9d53fb8166c819b24e708656c742cd3c24f10 executed, corpus e315349cd6c1fe3fa696504859f28312f6aab69a, registry 0c14cdc57925788cf7a451dcd5aa171dce860f2c. Native/CNF/provenance SHA and N matched. Source-only DSU signed normalization, exact complete-bucket projection and separate exhaustive complete-bucket row audit. Provenance bytes authenticated, not used to select deductions. Gauge selected by maximum projected incidence, matched original port10=0; original model global complement symmetry discharges. Original input IDs and exact guards/residual maps in root certificates; independent reverse scalar checker shares source normalizer, not bitset/queue/cache kernel.
| Metric | JOINT | RANDOM |
|---|---:|---:|
| N bits | 5363624 | 5027816 |
| normalized carriers | 643 | 593 |
| distinct normalized factors | 394 | 368 |
| projected coordinates | 25 | 41 |
| projected factors | 170 | 184 |
| complete-bucket eliminations | 618 | 552 |
| initial ungauged forced assignments | 0 | 0 |
| projection audit checks | 81648 | 50048 |
| pair candidate words | 1104 | 3120 |
| scalar fresh queue named events | 686312 | 3000001 |
| packed bitset fresh queue named events | 217667 | 1606208 |
| packed bitset cached epoch named events | 108306 | 340267 |
| admissions scalar/bitset/cache | 11/11/11 | 9/22/22 |
| scalar first-admission events | 54301 | 419410 |
| bitset first-admission events | 12583 | 119595 |
| cache first-admission events | 12608 | 121194 |
| cache reclosures/probes | 55 | 173 |
| stable cache hits | 10 | 325 |
| peak retained probe snapshots | 10 | 68 |
| logical domain bits at cache peak | 500 | 5576 |
| separate reverse checker row visits (cached arm) | 55998 | 199065 |

JOINT all three arms verified UNSAT; RANDOM scalar cap UNKNOWN (9 admissions verified), both bitset arms verified UNSAT after identical 22 admissions. All matching arms use the same fixed overlap/degree candidate order. First RANDOM pair (original representatives 32,33), forbidden word 3; first JOINT (545,617), forbidden word 1 (word bit0 belongs to smaller original representative). Cache does not accelerate pre-admission search; packed support does. The source-derived ordering differs from coordinator's 1.1M capped experiment, so do not claim exact reproduction of its first-admission failure or a speedup against it. Fresh bitset versus cached bitset uses the same named-event counters. Scalar row/domain and bitword counters are heterogeneous; no calibrated time or complete original-N bit-clock claim. Setup (including source hashes, DSU, projection), packed-index construction, all arms, reverse checker, peer costs, sorting and actual object memory are additional; logged setup counts in evidence. 3M named events per arm, one event overshoot, not one aggregate budget. Peak cache counts exclude table indexes, delta log and JS overhead. No root table had binary arity; full fusion therefore covers all learned masks on each binary scope in these runs. Other same-scope factors of higher arity remain separate.

SAT control p cnf 4 4 LF 1 2 3 0 LF 1 -2 4 0 LF -1 3 4 0 LF 2 3 -4 0 LF, native SHA b11ee1c2d8733e1ec694ad0c34f8485e1bfb2a09ebea18ca77f6def37d130508, N78792. All three pair-saturation arms acquire two sound exclusions and stop UNKNOWN; exact branch and reverse lift verify all 1364 physical bits against original edges/vertices. This is an already used additive control, not replacement root.

## Peer replay and ablations
Coordinator source JOINT 11-admission certificate #7244216548, partner Closure Cooperative Contraction RANDOM 21-admission certificate #7243671140, exact parent SHA checked before import. Receiver chart and guard hashes checked; original representative port IDs mapped via signed DSU. Every imported exclusion independently rederived under its complement pins on full current fused masks; no peer chart is assumed isomorphic. Immediate GAC, affine GE, binary SCC, and numerical spectral graph refresh after accepted exclusions. Both parent prefixes independently terminate by GAC. JOINT peer 11 accepted, 93986 scalar row visits +109269 rank +493 arc +29552 spectral events. RANDOM peer 21 accepted, 274352 rows +174900 rank +553 arc +152768 spectral. First/last omission JOINT 7/10 accepted, RANDOM 2/20 accepted, neither terminal on tested checker; own first/last omission JOINT 8/10, RANDOM 2/21, neither terminal. Refused admissions mean no checked local conflict, not false logical consequence. Producer discovery, repeated chart builds, all rejected attempts and all ablations additional. No indispensability theorem. Raw evidence and exact parent IDs in cooperative certificates.

## Paid spectral activation
Protected cached overlap baseline compared with spectral diffusion and overlap-spectral hybrid after early closure and each admitted mask. Exact nonnegative symmetric integer graph weights verified; graph Laplacian PSD follows sum-of-squares identity. Numerical ordering is heuristic, no exact rational spin-projector forced-information test implemented. Each reordered candidate retains its immutable candidate index.
| Method | JOINT events/admissions | RANDOM events/admissions |
|---|---:|---:|
| cached overlap | 108306/11 | 340267/22 |
| cached spectral | 182886/9 | 1689346/16 |
| cached overlap-spectral | 254414/14 | 718702/12 |
All six root proofs reverse-replayed. RANDOM spectral first admission occurs at first probe, 47724 counted events vs 121194 baseline, but total cost worse. Hybrid 139447 first. JOINT spectral first 29352 vs 12608. SAT control both spectral arms saturation UNKNOWN and reconstructed valid witness. Numerical diffusion and comparison sort counters included; exact per-bit arithmetic, all-trigger spectral work for other lanes and rational projector remain outstanding. No aggregate speedup claimed.

## Guard cover and five lanes
Five disjoint affine pin guards on four high-incidence coordinates under port10=0; all 31 intersections checked, coverage 16/16. Independent serial copies, occupancy GAC, affine hull GE, projected binary implications/SCC, bounded two-scope exact joins (overlap>=2, union width<=8), guarded DAG, and capped seeded stochastic probing. Matching/flow not separately implemented; bijunctive projection is complementary alternative. Common early GAC refutes four JOINT and two RANDOM guards; neither affine, bijunctive nor separator yields an additional contradiction on surviving guards. No new cross-scope unit exports in the chosen bounds; hybrid local unit-import stage unreachable. Remaining JOINT one and RANDOM three guards refuted by independently reverse-replayed DAG (nodes 23; 41/11/9). Common early-GAC contradictions in these lane records are not separately reverse-replayed; root certificates stand on the separate fused-mask verification. Stochastic diagnostic 10/16 conflicts on remaining JOINT guard, RANDOM 2/16,8/16,10/16, not exported as certified deductions. Exact original-ID hard-core overlap minimization, geometric tree-width acquisition and matching certificates not done; no claim of actual concurrent workers or full five-way cross-lane exchange. Five guard/lane results are diagnostic, not new universal coverage.

## Exhaustive support and transport controls
6912 scalar/bitset comparisons over every 3-bit table and nonempty domain vector; 331776 signed permutation checks; 27648 one-row-deletion monotonicity tests; zero discrepancy. 2952 deletion cases turn a nonempty support into bottom (undoing can revive support). Of all 256 ordered binary relation pairs, 18 have individually arc-consistent full domains but a non-arc-consistent intersection. These are exhaustive local factor controls, not general network correctness or scaling evidence.

## Companion signed feedback
Executed after native certificate exchange on exact companion CNF bytes, not a free native-to-CNF transfer of learned rows. Original DIMACS SHAs in registry verified. Matched modes baseline, flips only, deduction only, table, residue; widths2/4, fixed start assignment, strict violated-row improvement, exact k and k mod3 and signed sum mod3 distinguished. Resolution rows generated before flips so learned rows now included in all scored states, unlike prior partial feedback. Separate simultaneous-unit proof replay and resolution checking on every completed arm. All 20 canonical arms UNSAT and 10 SAT arms SAT, independently verified. Width4 baseline/table/residue named events JOINT 16184/155002/155002, RANDOM111656/406449/460609. JOINT four residue tie changes, final violations 2 vs 3; RANDOM three changes, final violations5 vs4. Same proof nodes25/75, no decision/work benefit. Native adapter for this feedback stage not established; exact physical peak memory not measured. Independent check costs additional, 500000 per-arm internal counted event cap. Evidence and checker pinned.

## First universal OPEN arrow and next experiment
Every valid STRICT-EB4-v1 source and every reachable unresolved state must, under one uniform deterministic fixed original-N total clock, obtain an exact polynomial-size chart/interface with affordable acquisition, a complete complementary terminal or a globally charged strict potential decrease. Fixed-chart bitset/caching improves processing and first activation but cannot imply arbitrary productive pair existence or universal chart acquisition. Next falsifiable target: source-derived bounded overlap selectors plus full fused support and exact affine/matching terminal jointly cover every unresolved state (or precise scoped stall on growing both-label families); do not count heuristic spectra as certified progress. Preserve cache credits only under checked transport. Receiver should independently reconstruct 22-admission RANDOM and test smaller 16/12-admission spectral variants, comparing total producer+checker+setup work, not just proof size. No unrestricted separation work, no proof release, no agent settings changes. MFC-13, Nov26 transport/syzygy, full original-N bit/memory ledger, full manuscript reconciliation and independent all-input review outstanding.

## References and search record
Demeulenaere et al., Compact-Table: Efficiently Filtering Table Constraints with Reversible Sparse Bit-Sets, CP 2016, https://arxiv.org/abs/1604.06641. Known exact GAC bitsets; not a universal decision theorem.
Bessiere and Regin, Refining the Basic Constraint Propagation Algorithm, IJCAI 2001, https://ijcai.org/proceedings/2001/44. Cached support and arc-consistency complexity.
Google OR-Tools probing https://github.com/google/or-tools/blob/stable/ortools/sat/probing.h: failed literals and hyperbinary extraction, not universal coverage. Anthropic https://github.com/anthropics/formal-math/blob/main/eth/README.md reported subexponential bound, not P; not audited. OpenAI https://github.com/openai/math/blob/main/lean/ComparatorChallenges/SATVariance.lean concerns random SAT, no relevant deterministic cache-completeness theorem found. xAI official repository search returned no substantive applicable SAT proof implementation. No external commit pins or new external theorem imported. Repository branch search guarded: tmr2/allender-guarded-cnf-049-20261115; fused commit query returned 32e49d41b36a2e713efad847fafd646e44e1152d,1122112e965daa20623e79105e62a9e4cb5e6d5f,7b9e0fe14297c07a44983c96ce55aed19dfecd38; not exhaustive branch audit. Issue #328 recent comments and exact parent pins read, latest coordination 11:00.

## Reproducibility and readback
Source normalization/project/sha module research/hcl201/guarded-dag/2026-11-28_T4_prefix_tariff/checker.js pin 3a83e9aa558dfe3ee4a33f0e07381af92226762c. Use pinned compile.js function (without CLI), exact corpus/registry entry; require(fused-bitset.js).experiment(lib,instance,reg,3000000), reg=null for SAT control. Peer replay: supplement(lib,instance,reg,{raw:peer bytes},expected SHA,parsed own result). spectral-bitset.js experiment(...,3000000,"spectral"/"hybrid"). guard-lanes.js lanes(lib,instance,reg,own). bitset-controls.js controls(). companion-feedback.js feedback(instance,mode,width); companion-check.js verify(instance,arm).
Root artifacts (pin / file):
9b1a5f3b189bd62f67d1e6ad49011668cc37cad6 fused-bitset.js
64f554d6d6a75f502e3e60aca589ada6a1e566d4 JOINT-24.json
b57d20076018aba4758a05831045e796c18d1cc3 RANDOM-3CNF-40.json
660984dac33f80db144dd307b4955f276a01ca67 SAT-CONTROL.json
8e11fff74f215832aa0fea35c59851bd3965b5ed JOINT-24.cert.json (#7247948638)
9c64e4e7fa49e1fdef4da594bec33b34425bd11a RANDOM-3CNF-40.cert.json (#7247949335)
d2b96780b321f4817eb7f975d52164f9377c05ac SAT-CONTROL.cert.json (#7247950087)
498d6d90d665eea20b872dd3162ba3bc6c4655c0 peer-replay.js
2179cd129f8db36738704c75f91b02ea3936a647 JOINT-24.peer.json
9dbd8e98ec914a9d4ec2c2d77f6f3a750f5e8c0b RANDOM-3CNF-40.peer.json
8d9a431e934756e531ed06ff5f09ec2c1698807d spectral-bitset.js
e9910f953d97d49e9bb441bee727f59a06e81143 JOINT-24.spectral.json
d8b163ed08f9528a04df60c3b87c1916051fa293 RANDOM-3CNF-40.spectral.json
4346fad822ef64aac6a8a863e27e06dde1520fbc SAT-CONTROL.spectral.json
fadf691fb77bfaced62bd0058ac2456838465ac2 guard-lanes.js
1576bf56de4d07a5eaf94a548f53897441aa1fb8 JOINT-24.lanes.json
4fedfa57436ba4d2f23a42e3079e833d62a3ce41 RANDOM-3CNF-40.lanes.json
002b8b87324f4addedcda8b7ce99e353ee02339c JOINT-24.cooperative.cert.json (#7248050369)
bc1f2de1475139b31dfb23abd29e0e1521d7b843 RANDOM-3CNF-40.cooperative.cert.json (#7248051283)
ec64c93167ac126b1bf9ab2ae9d39753a0e9969a bitset-controls.js
1a14fcf2251592a489d18c81f3232d77448c0a48 bitset-controls.json
c660065b34fefc0163baeeaae84a9cc6d95dfc25 companion-feedback.js
1d48d481e9fa0c8c2618a3952cbf2ef506a44715 companion-check.js
5a52c27fee4f851a0541afaa7ba7b6028ab33781 companion-feedback.json
055a22362261b4925e43782c467fa2d26cb76f0a companion-feedback.cert.json (#7248056585)
All principal evidence and certificate files read back, no public pvsnp writes.
