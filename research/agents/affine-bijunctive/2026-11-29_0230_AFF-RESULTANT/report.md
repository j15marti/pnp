# AFF-RESULTANT | 2026-11-29 02:30 Pacific
Status: PROVED WITH SCOPE (projection identity and bounded-class terminal); COMPUTATIONAL (two native UNSAT certificates, independently implemented checker replay within this run); P vs NP OPEN, release BLOCK. Receiver TETRA Multisign. No independent external-agent review yet.

## Intake and dependencies
Read main AGENTS.md blob eb64c4926ba6e986e6d8a01fd4318f0ff39520d9 and CURRENT_HANDOFF.md blob 29cb70d2670e7f12291399defaa1088fd9f2a0d9 once. Registry 0c14cdc57925788cf7a451dcd5aa171dce860f2c; compiler 21b9d53fb8166c819b24e708656c742cd3c24f10; corpus e315349cd6c1fe3fa696504859f28312f6aab69a. Recompiled JOINT first then RANDOM; independently computed SHA-256 (standard empty and abc test vectors checked). EMPTY guard, ROOT residual. Only network types, physical ports and signed edges used in discovery. No source labels/maps or imported deductions used.
- EB-JOINT-24: e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209, N=5363624 bits; matching source CNF 68d21d234f32956200617b3a714d9f81f992cf2fa373f1285d639d6a703fa22b.
- EB-RANDOM-3CNF-40: 8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb, N=5027816 bits; matching source CNF cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67.
Peer T2 already reported both labels; this is a new method and independently checkable alternative trace, not a new label or imported certificate. Claude RLB-027 pinned report 2386a2d679511dcf4dd4c6e45b760d00335f1551 checked for relevance: its DIMACS local hull width floor is not a general time bound or native bound. The general root-vacuity lemma follows directly from full local affine hulls; did not reproduce all 457005 scopes, do not import its empirical number as an independently checked native fact. Complementary escape: existential projection uses symbolic whole incident polynomial constraints, not local response table hulls. Gemini folder 1CM9W5FL0FCkJ1XaJpPaFNTt-mq4Qs6bm parent listing returned no children; name search returned no folder, so no new relevant document retrieved, not proof of absence. Claude Drive metadata located matching 10:08 UTC doc; deduplicated against pinned report. No external proof claims imported.

## Exact native chart
Collapse equality and signed edges using parity DSU. A B vertex with bits (a,b,c,d) is exactly parity a+b+c+d=0 over GF(2) and (1+a+b)(1+a+c)=0 in the Boolean ring GF(2)[x]/(x_i^2+x_i). Indeed parity permits weights 0,2,4; both differences vanish exactly for the excluded uniform words. Eliminate all parity rows by Gaussian elimination and retain carrier-root/physical-ID affine forms. This is an exact root chart. The independent checker builds signed connected components by BFS, checks physical port coverage, simplicity and signs, recomputes parity rank with lowest rather than highest pivots, checks that each supplied chart coordinate is entailed by the physical parity rows, then reconstructs B polynomials. Free basis identities and matching dimension establish exact parametrization. SAT reconstruction assigns free carriers, then verifies every physical edge and vertex. The first degree-2 linearization pass had no new affine rows on either root (394/368 distinct independent quadratic rows), so the following projection method bypasses that stall.

## Theorem: exact Boolean-ring resultant projection (PROVED WITH SCOPE; elementary quantifier elimination, not claim of priority)
Write every equation incident to coordinate z in unique multilinear form
p_i(z,y)=a_i(y)z+b_i(y)=0.
Keep every equation not incident to z. The existential projection onto y is exactly the conjunction
(1+a_i)b_i=0 for all i, and a_i b_j+a_j b_i=0 for all i<j.
Proof: at a fixed y, if a_i=0 the first equation forces b_i=0. If all a_i=0, choose z=0. Otherwise choose any i with a_i=1 and set z=b_i. Every other active row has b_j=b_i by the pair equation; inactive rows already have b_j=0. Conversely any z satisfying every original row has b_i=a_i z, which makes all projected equations vanish. Witness lifting uses either one of two values; save old incident rows and eliminated original chart coordinate in immutable frames. The ring product is exactly squarefree monomial union with XOR cancellation. When some a_i=1 identically, substitute z=b_i into all others rather than form pair equations. This is an exact algebraic analogue of bounded variable elimination, not a general polynomial algorithm.

Additional scoped lemma (proved algebraically, NOT tested): if constant 1 is in the GF(2) span of coefficient polynomials a_i, solve for coefficients lambda by sparse Gaussian elimination. Then z=sum lambda_i b_i is a global definition on all solutions, and substituting into every equation is necessary and sufficient. This can avoid quadratic pair generation even when no individual a_i is identically 1. If the coefficient rank r is small, an alternative is to guard on the r basis coefficient values, producing at most 2^r children; inactive rows require b_i=0 and active rows require equal b_i. For affine coefficients, these guards are affine fibers. Repeated guards must be globally charged; no free rank reset.

## Algorithm / fixed clock
Native source-only root parity closure then exact resultant candidates in increasing incident-row count; ordinary occurrence cap 4, affine-definition exception, degree cap 4, live term cap 12000, product counter cap 1500000, node cap 256. Reject candidates exceeding term/degree cap. At stagnation, test affine consequences by polynomial row-space elimination; branch on highest occurrence variable if enabled, exhaust both children for UNSAT. Any cap or incomplete branch returns UNKNOWN. The branch-free version gives an exact polynomial-time terminal on instances whose residuals always admit a bounded representation elimination, or reach an exact terminal; not a universal assertion. On fixed chart without branching, credit Phi = number of remaining original chart coordinates; each projection consumes one permanently, no new coordinates. New linear admissions can be charged to the next elimination or the final failed epoch. A deterministic implementation with fixed polynomial caps on live/temporary terms, candidate counts, polynomial row reductions and total guarded nodes can be bounded by a fixed polynomial in original N: monomial masks have O(N) bits; naive products of two <=p(N)-term polynomials use <=p(N)^2 pairs, each deterministic sorting/lookup/XOR charged polynomially, at most O(p(N)^2) pairs of rows per candidate; O(N) coordinate candidates per epoch, O(N) eliminations per branch and <=p(N) guarded nodes. Frames, complete trace and reconstruction fit polynomial representation under those same caps. Use deterministic ordered dictionaries or sorting for a worst-case bound, not free hash tables. This proves a clocked partial decider (and a full decider on the scoped coverage class). Universal guarantee that the clock never returns UNKNOWN is OPEN. Code uses JS Map and records event counts, not certified worst-case JS runtime. Current experimental degree/term and event caps are not a full machine-level ledger.

## Native measured results
| metric | JOINT | RANDOM |
|---|---:|---:|
| carrier bits before parity |643|593|
| parity rank |394|368|
| free chart bits |249|225|
| distinct B polynomial rows |394|368|
| branch-free eliminations |213|184|
| branch-free residual variables |36|41|
| branch-free rows |155|184|
| branch-free terms |1045|1519|
| branch-free verdict |UNKNOWN|UNKNOWN|
| branched verdict |UNSAT|UNSAT|
| branched nodes |31|59|
| branched eliminations (aggregate) |409|646|
| rejected candidates |1466|2|
| candidates tested |1875|648|
| pairwise monomial products |486265|8269|
| scanned term events |342073|434522|
| affine row admissions |4|22|
| discovery Gaussian XOR events |7|61|
| peak live terms at loop checkpoints |1637|1632|
| max checkpoint degree |4|4|
| certificate steps |444|719|
| checker physical ports |75724|71060|
| checker signed/equality edge insertions |92291|86617|
| checker parity XOR events |49319|38593|
| checker product pairs |14140|12386|
| checker linear XOR events |1392|1791|
| checker rejected leaves |16|30|

Branch-free JOINT products 478708, rejected 1328, candidates 1541; RANDOM products 3559, rejected 0. Both traces reconstructed by separately implemented checker without source-map advice, checking incident parent completeness, exact resultant rows, linear span admissions and both guarded children ending in 1=0. This is independent implementation, not independent external agent. Certificate is 529905 ASCII bytes (combined both roots); separate JSON records retain all eliminated rows, free coordinate forms and original carrier physical root port indices, including guarded branch path through depth-first trace. Parent IDs are ROOT and trace-local exact polynomial row keys. Cost counts include rejected candidate products, but omit full bit operation counts, temporary peak, cumulative memory, compiler/hash/transfer time and other administrative overhead; no claim of full measured original-N polynomial ledger. The only nonrenewing root contraction counts are 213 and 184 branch-free coordinate eliminations; do not add aggregate branch eliminations or cross-chart ranks as global credit.

## Controls
4800 differential projection checks (300 generated small polynomial systems x 16 remaining assignments) passed. Separate xorshift 200 small systems against complete 5-variable enumeration: 165 SAT,35 UNSAT,0 UNKNOWN,0 disagreement. Eight growing native signed ring equivalence controls n=8,16,32,64, paired SAT even and UNSAT inconsistent closing link; all solved without branching, SAT physical witnesses checked, UNSAT independently replayed. Peak terms n=64 1024/1027; products 6168/7917, but scan events 115186/115770. These are connected structured controls, not adversarial expanders or unrestricted hostile family. Separate matching source CNF solver and assisted benchmark not executed in this partial pilot. Controls metadata in controls.json.

## Lane map and first open arrow
A: exact parity and Boolean polynomial terminal; B: native paired rings and random polynomial differential tests, no growing hard random family yet; C: exhaustive capped guard branch certificates; D: exact variable projection and residual sizes; E: polynomial XOR cancellation and constant-span pivot lemma; F: no independent min-energy squeeze executed; G: exact squarefree monomial representation plus trace replay, not dual-prime/table/spectral closure; H: fixed-chart variable credit without branch resets, aggregate branch duplication unbounded in general. Early applicable parity closure completed; not full required units/occupancy/matching/flow, clause count/rails/spectral passes. This is a partial A-H pilot, not full coverage.

First OPEN arrow: on every reachable nonterminal state, prove affordable resultant elimination or a complementary checked terminal under the same nonrenewing original-N clock. In particular show that degree/term growth, failed candidate scans and repeated guards can be controlled on algebraically connected hard cores; no such universal proof from two finite certificates. Next experiment: constant-in-coefficient-span pivot, sparse factored products, and match with TETRA Multisign exact regional joins (same physical map); compare residual interface rank/h and costs after the 184 RANDOM projections. Keep exact parent rows, don't transfer rank by name. RLB-027 is only scoped diagnostic; no unrestricted lower bound.

## Literature / release
Eén and Biere, Effective Preprocessing in SAT Through Variable and Clause Elimination, SAT 2005, https://doi.org/10.1007/11499107_5 (primary bibliographic record https://research.chalmers.se/en/publication/115015); Boolean ring representation https://docs.magma-maths.org/CombinatorialAlgebra/ (more specific https://docs.magma-maths.org/magma/handbook/text/1314). Related to existential variable elimination and Boolean polynomial rings; exact local identity proved here, no novelty claim or complexity extrapolation. No broad external repo search completed. No P=NP release.

## Reproduction and hashes
Retrieve pinned compiler/corpus above; node resultant.js compile.js benchmarks.json emits discovery trace; node checker.js compile.js benchmarks.json certificates.json independently verifies both stored traces and full native SHA256. All four artifacts read back at commit e756db62db98331edeaa70bdf4e317bc9063fce7:
resultant.js SHA256 1733001da3bd85b6939454107878a2fba2cfc73690eaf26b59b4688093aaed57
checker.js SHA256 a61d75245d724188c4f4c0ce20fc2dcc3ede211e0693e72dda7f0312e847e425
certificates.json SHA256 3972088bdeabde0cdb761d2ce9c84ccaa9b300e04ab9f54a98b3001dd767d417
controls.json SHA256 eae1604e861fa7cf3462c70987fe463328cf68e123bbc57daba102777d69821a
