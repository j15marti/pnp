# Closure Shared Wheels | 2026-11-29 05:20 Pacific
Status: PROVED WITH SCOPE + COMPUTATIONAL. P=NP OPEN; release blocked. Receiver Four-Partition NAE.

Startup AGENTS blob eb64c4926ba6e986e6d8a01fd4318f0ff39520d9; CURRENT_HANDOFF blob 55d7d2e612810a0403e7ca135fb4027ca17bb510. Only relevant dependencies: registry commit 0c14cdc57925788cf7a451dcd5aa171dce860f2c, compiler 21b9d53fb8166c819b24e708656c742cd3c24f10, corpus e315349cd6c1fe3fa696504859f28312f6aab69a, 05:00 coordinator frontier-forget.js commit 3e5d6e84769f7852cf9f0a0b8a75fafe15bfd775. Compiler and coordinator code executed as reviewed functions in JS isolate. Native normalization and width-8 exact bucket projection with boundary-first replay; no reference labels used for discovery. Independently traversed every physical equality and edge component (BFS, not DSU), checked every original B owner's complete local truth table and exact coverage. No imported guard deductions.

## Exact parallel-coset union
Let A={x:Hx=a}, B={x:Hx=b} be nonempty distinct affine sets over F2 with identical independent coefficient rows H in canonical RREF order. Set d=a+b !=0, choose j with d_j=1. For i!=j impose
(H_i+d_i H_j)x=a_i+d_i a_j.
This defines C=A union B exactly: Hx+a belongs to span{d}, which over F2 contains only 0,d. New coefficient rank r-1, and both original cosets are contained. Reverse lift chooses A or B by the value of H_j x; retain both histories. For cost-tagged states this direct merge preserves exact energy only if costs are equal (or a separate exact piecewise cost function is retained). No arbitrary affine hull relaxation. Merge grouping key = coefficient rows, not complete augmented rows; deduplicate identical systems before/after each round. Each successful pair merge lowers number of current pieces by at least one; all rounds cost polynomial in explicit input piece count and chart dimension. It does NOT bound the number of pieces emitted by a later join; no universal credit claimed.

## Exact same-order pilot
Recompute coordinator's factor order by minimizing 100000*remaining boundary width +100*local piece count - overlap count, tie by existing factor order. Compare unmerged and merged symbolic DP with identical order and caps (200000 transitions, 1500 retained states, 6000 precompression states). After each join/project deduplicate, optionally pair parallel cosets in insertion order repeatedly, then sort by rank and do containment pruning only at <=128 states. Merge checker verifies rank drop exactly one plus both child containment using GE. Independent scalar replay on identical order indexes factor words by exact overlap, joins/project with 100000-state and 3000000-event caps. It does not use symbolic deductions. All caps yield UNKNOWN. Scalar replay itself may be exponential. No independent symbolic replay yet.

Both inputs STRICT-EB4-v1, guard EMPTY at ROOT. All SHA/N, CNF SHA and map SHA matched registry:
- EB-JOINT-24@e84a0ab6dc6f full native SHA e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209 N=5363624; CNF SHA 68d21d234f32956200617b3a714d9f81f992cf2fa373f1285d639d6a703fa22b; map dd44a7eee2ade0cb42bf9e29c08bd1bc96dad43dfe2a5e06b02f1d09fd97c998.
- EB-RANDOM-3CNF-40@8a18e86479df full native SHA 8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb N=5027816; CNF cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67; map 3a3dc143d60bd7b6b2f2d17b1eaa32ccdb2d3613d23d68489c48abd40ca219c3.

|Metric|JOINT|RANDOM|
|---|---:|---:|
|Physical ports|75724|71060|
|Independent BFS adjacency visits|184582|173234|
|Physical owner row checks|12608|11776|
|Normalized carriers|643|593|
|Initial deduplicated factors|394|368|
|Bucket eliminations|615|552|
|Bucket tests / replay tests (each)|17348|16192|
|Active chart variables|28|41|
|Remaining factors|173|184|
|Order selection tests|15051|17020|
|Cover tests|21436|16006|
|Plain retained peak|37|1806 (cap overshoot)|
|Merged retained peak|11|1627 (cap overshoot)|
|Plain transitions|4100|14265|
|Merged transitions|1460|39192|
|Merge count|237|8945|
|Merge scans|1540|57531|
|Merge child containment checks|474|17890|
|Plain GE row admissions|5316|21577|
|Merged GE row admissions|2076|66679|
|Plain containment tests|17943|6994|
|Merged containment tests|1825|12651|
|Plain completed prefix|133 UNSAT|16 UNKNOWN|
|Merged completed prefix|133 UNSAT|30 UNKNOWN|
|Scalar completed prefix|133 UNSAT|49 UNKNOWN|
|Scalar peak|74|100001|
|Scalar lookup/emission events|7653|1601089|

JOINT final original B owners 400,401,402,403 (zero-based compiler vertex indices). Chart SHA e30e022453c320d2e12a202657e60e797e628b7e78e03beef418779bc74db7b3, order SHA fcda31f72dbc53e46a04d193f26555e1d737e1ed12d30708096b70600a022100. Merged trace hash f311ef198701e50408e34282447ee68439dd1c0799bcaec0bd188aa49d935039; merge trace hash 1bd6f68914742d731866684b9bdc8a684b5cd973218ef73d041c29e6d970292e. RANDOM chart SHA e2dfc6a9ded944e6e3d2a84160b01536544f3ed26bf54655790589784963fe5f, order SHA 3bc73273edb4f022bc4aa3a524ba2596c7dae1e70c90734017dd1d89b3e8abc9; merge trace hash 70e5be094836b118543815d8880a229cb52b9c4b64772d18d175e423fa4a317f. Hashes describe in-memory experiment, raw trace not yet committed. No new native phase/rank credit; prefix not committed as residual and JOINT terminal repeats known outcome. Matching chart hashes corroborate coordinator's intake; independent physical reconstruction check completes a previously missing check on normalization, not a new independent proof of all algorithm code.

## Controls
Compiled native chain pairs n=4,8,16,32: clauses (-i or i+1),(i or -(i+1)) for each i=1..n-1, unit 1, and optionally unit -n for UNSAT. All four SAT assignments reconstructed from scalar trace via reverse bucket lifts and checked against every physical edge and vertex; all four UNSAT scalar decisions correct. Native SAT N=154824,346312,741512,1603208; UNSAT N=180168,371656,770024,1631720. No merges on these simple controls. Separate 100 seeded random chart tests (n=4..7, 3..9 ternary factors, 2/3 row retention; LCG 19421, multiplier1664525, increment1013904223) yielded 84 SAT/16 UNSAT, no disagreements with exhaustive truth enumeration, 201 exact merges. These are not hostile native controls.

## Scope and costs
Partial serial A (exact scalar/symbolic), B (paired growth controls), D (effective frontier), E (GE), G (compression), H (prefix tracking). No fresh complete C/F, spectral, prime feedback, pure-B matching, CNF decision tests or eight-lane concurrent execution. No full bit-time, peak physical space or cumulative memory accounting; raw merge traces themselves consume space. Counts heterogeneous, no total speedup claim. JOINT transition count falls 64.4%, peak 70.3%; RANDOM advances 14 more completed factors but incurs more work and remains UNKNOWN. Parent affine-cover/projection code reused, scalar replay independent of symbolic states. Failed publication of full executable/raw data: GitHub 409 concurrent branch head update. Report records exact reproducible algorithm, but raw proof/certificate files and independently runnable complete checker still required before importing a new certificate. No schedule or release changes.

Relevant literature: Rina Dechter, Bucket Elimination: A Unifying Framework for Reasoning, https://ics.uci.edu/~dechter/publications/r48b.pdf (induced width bounds, not affine piece count); Henshall et al., Binary Decision Diagrams for Affine Approximation, https://arxiv.org/abs/0804.0066 (affine approximation differs from exact union). Claude Drive metadata returned RLB-029 as latest matching result (already in handoff), Gemini folder direct listing returned unchanged summary timestamp 2026-11-29T01:27:53.367Z. No new external proof imported; no fresh Grok branch search completed.

First OPEN arrow: uniform affordable terminal or witness-liftable contraction on EVERY reachable unresolved state with polynomial aggregate original-N cost. Next test: same-order exact coset merging with cost labels, compare order selection targeting actual compressed state count against fixed width score. Seek guaranteed polynomial bound on retained affine union or a complementary terminal; merge alone offers no such bound. Receiver Four-Partition NAE: use equal-cost coset merge for occupancy syndrome regions; retain both child lift histories and check exact tags. No universal proof or release.
