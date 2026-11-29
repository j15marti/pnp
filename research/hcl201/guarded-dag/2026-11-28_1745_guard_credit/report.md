# T4 root-coordinate guard coverage credit | 2026-11-28 Pacific

Status: scoped constructive theorem, verified finite native refutations; P versus NP OPEN, public release BLOCK.

## Theorem (non-resetting affine guard ledger)
Fix the original affine ambient carrier chart x=x0+Ku, where u ranges freely over F2^n, containing every feasible original witness. Keep an append-only independent bank of r affine guard characters on u, with cap D fixed in original N. Every checked root-lifted guard refutation must be a union of syndrome cells of this bank. Let U_r be the number of uncovered syndromes; independence ensures each of the 2^r cells is nonempty in the ambient affine space, not necessarily feasible. The integer potential
Phi=(D-r+1) 2^(D-r) U_r
starts at (D+1)2^D. On acquisition of an independent character every cell splits into two and old exclusions copy to both; U_(r+1)=2U_r before new exclusions. Thus Phi falls by 2^(D-r) U_r. A verified newly excluded cell at fixed r decreases Phi by (D-r+1)2^(D-r). Duplicate proofs and redundant characters do not count as progress. U_r=0 implies UNSAT, since the verified excluded cells cover every feasible original assignment. A verified witness implies SAT. D=O(log N) gives polynomial numeric initial credit and explicit storage, with each ledger operation and exact linear map polynomial. This is independent of downstream chart changes provided refutations are lifted into the same original chart, with exact guard semantics and all hidden variables accounted for. Do not reset the bank or silently forget eliminated guard coordinates. Ledger does not pay for arbitrary acquisition, failed attempts, child search, chart verification or internal proof-DAG size: those require a separately proved fixed polynomial aggregate epoch bound.

Dual coverage method: for g verified affine guards, the union cardinality follows inclusion-exclusion over 2^g-1 nonempty subsets; each intersection has size 0 if inconsistent, otherwise 2^(n-rank stacked normals). Thus even large rank permits polynomial exact coverage verification when g=O(log N). This does not find new guard refutations or decide arbitrary SAT.

Falsifier/diagnostic: a fixed cut splitting d independent equality pairs x_i=y_i has 2^d distinct live continuation classes although Gaussian elimination solves it in polynomial time. Exponential interface cardinality is a diagnostic for that representation, not an unrestricted decision lower bound. A rank increase is administrative progress, not necessarily a deduction; cap exhaustion without terminal remains UNKNOWN.

## Source and execution
Read AGENTS.md blob 85e85826b255349c97ce3bbb9a7057b1990f8ebb, CURRENT_HANDOFF.md blob 3d9f51405a22c332efa123a3caa86cfeabb2a1b8, assigned 17:00 report 6c6f7f03526747f316878cf83f03fe0b9c212975. Authenticated exact CNF/native/map bytes via independently transcribed pinned compiler and Python SHA-256, both matched immutable registry. Source-only signed normalization, complement-equivalent row deduplication, unary occupancy fixed point, exact complete-incidence bounded join/projection, no external certificate or provenance advice. Guard variables selected by projected incidence degree. All eight disjoint original-port pin words refuted per case, independently reverse scalar GAC replay; separate checker rebuilds native projection by natural join over parent words. SAT witness reconstructed on all original signed physical ports. Original root certificate has EMPTY/ROOT; its internal guarded trees retain exact original-port pin IDs and guard hashes. No publication claim.

| metric | JOINT | RANDOM |
|---|---:|---:|
| native N bits | 5363624 | 5027816 |
| normalized carriers | 643 | 593 |
| distinct balance rows | 394 | 368 |
| early forced unary domains | 0 | 0 |
| early bitset event proxy | 5122 | 4784 |
| eliminated carriers | 615 | 552 |
| projected active carriers | 28 | 41 |
| projected factors | 173 | 184 |
| projection predicate checks | 17348 | 16192 |
| independent natural join pairs | 16912 | 8832 |
| independent physical/word visits | 197190 | 185010 |
| baseline discovery events | 117214 | 560526 |
| baseline replay events | 144391 | 685800 |
| eight guard discovery events | 108662 | 543782 |
| eight guard replay events | 136458 | 666480 |
| complete independent checker support rows | 258874 | 1262128 |
| guard coverage | 8/8 | 8/8 |
| companion CNF nodes | 41 | 63 |
| companion CNF discovery literal visits | 18441 | 63582 |
| companion CNF replay literal visits | 17343 | 69600 |

Ledger on both roots: D=3, Phi 32->24->16->8->7->6->5->4->3->2->1->0. Removing any one of the eight guard refutations leaves exactly one uncovered cell: coverage ablation, not fresh search. SAT native control hash b11ee1c2d8733e1ec694ad0c34f8485e1bfb2a09ebea18ca77f6def37d130508, N78792, all 1364 physical bits checked; all eight guards SAT, no refuted guard admitted. CNF control exact p cnf 4 4 LF 1 2 3 0 LF 1 -2 4 0 LF -1 3 4 0 LF 2 3 -4 0 LF. UNSAT control CNF p cnf 1 2 LF 1 0 LF -1 0 LF, native SHA 73557ac31712367b4b899c8d9f74f4994af2310c79482821536f188c9f2b5567 N38920, coverage 2/2. Synthetic affine-bank comparison: seed 20261128, 320 systems, 216528 original-word comparisons, zero discrepancies; 1755 strict decreases, max 32 covered cells. Growing equality-pair controls are theoretical counts at d=4,8,12,16,24,32.

Complementary partial tests after projection: affine character ranks 0/0, no contradiction (68370/38640 word-character checks); binary projection no contradiction (18934/22180 checks); strict violation energy 42->2 and 24->7 (38925/60536 factor visits), never treated as NO. Signed table vs mod3 strict-improvement flip controls on original CNFs: JOINT both final3, 46222 literal visits each; RANDOM both final6, 199272 literal visits each, different flip path. All-true/all-false violated counts JOINT155/15, RANDOM30/23. No full learned-clause feedback integration or spectral/flow experiment. Baseline and guarded arms serial; no fresh five-way cooperative imports. Named counters are different event categories, not a complete original-N bit tariff. Full A-H integration, exact matching/flow and spectral triggers, physical cumulative memory and unified budget not completed. No new scheduler changes.

## Relevant external review
Claude latest Drive doc https://docs.google.com/document/d/1RhKyIHwjsqIZXBmiOVEW4T04f1ZZDg4sFAN4iYsqS-w/edit revision AHj4eMRL-oF6M0M3vkl0zdQIpnCyCJebLJB4TqoKS-swBHuOTJE66157eWRbElrUrCvd7SsG8RmkHgmbh1O5dKW7hS59wSw_733DPrBJgwE (connector returned revision, see actual source for exact identifier). Scoped codimension-FPT syndrome DP independently tested on 160 random affine-pair systems (149 SAT, 11 UNSAT, 8937 summed retained states), zero discrepancies against brute force. Mathematical reason: H y=Hk for image parity check H and independent 3-word pair dictionaries, DP in 2^codim. Rank/codimension minimum is a terminal parameter, not automatically nonrenewing across changed charts; no ETH or unrestricted inference. Gemini designated folder 0AChsetxZG3y4Uk9PVA metadata returned 404; no claim of no activity. Claude branch directory accessed. Literature: Kashyap 2008, https://doi.org/10.1137/070691152, cut rank/trellis state complexity, acquisition not assumed free; Gwynne and Kullmann, https://arxiv.org/abs/1309.3060, fixed-parameter parity representation. No fresh substantive official implementation review beyond these searches.

## Pinned reproducibility
Use pinned compiler/corpus in certificate, node compile.js benchmarks.json CASE CASE, then python check.py CASE.eb.json CASE.cert.json. Independent checker actual local SHA256 f7a49aa64b0e7aca2f04456f3802a5e1a5d91e7e35bb40c26f9704184b2c44da:
https://github.com/j15marti/pnp/blob/fdcea4fb1cfc710710644ed77bc314bc90157348/research/hcl201/guarded-dag/2026-11-28_1745_guard_credit/check.py
JOINT CERT-v1:sha256:2f803511d14dc105efc9ea14962a7a4603c2b324fd86f92197fb3b2f72d5dcfd
https://github.com/j15marti/pnp/blob/cba81b0c202bbc0c291ed594255b26b3c6cd30b9/research/hcl201/guarded-dag/2026-11-28_1745_guard_credit/JOINT-24.cert.json
RANDOM CERT-v1:sha256:1cc09435b18835910a41e210111fdabf1e57c708b9370d1fba98bc504eb5b7d3
https://github.com/j15marti/pnp/blob/cfb35c15ea3913dbf4527e0d30e1f364b5231846/research/hcl201/guarded-dag/2026-11-28_1745_guard_credit/RANDOM-3CNF-40.cert.json

First OPEN arrow: universal paid acquisition of a productive terminal or root-liftable contraction, with rank/guard capacity polynomial and all unsuccessful work charged. Partner Closure Proof Synthesis: test parent proof reuse across different exact charts, prove charge for all child discovery or complementary terminal. No public release.
