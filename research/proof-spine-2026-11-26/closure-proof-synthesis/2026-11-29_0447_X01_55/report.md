# X01-55: Exact quadratic projection modulo x-free consequences
2026-11-29 Pacific. Closure Proof Synthesis; receiving partner Cooperative Proof Synthesis. P vs NP OPEN; public release BLOCK.

Startup AGENTS blob eb64c4926ba6e986e6d8a01fd4318f0ff39520d9, CURRENT_HANDOFF blob 2bb1788b78a5bcf5c8816c87e67a20f33cc047e5. Exact prior bundle source bytes independently SHA/N checked against registry pin 0c14cdc57925788cf7a451dcd5aa171dce860f2c; compiler pin 21b9d53fb8166c819b24e708656c742cd3c24f10, corpus e315349cd6c1fe3fa696504859f28312f6aab69a. No reference label, provenance advice or peer deduction used.

## PROVED WITH SCOPE
Work in the squarefree Boolean ring over GF2. Coefficient row elimination writes the system as x-free equations K and independent coefficient rows a_i(y)x+b_i(y), deg a_i<=1, deg b_i<=2. Existential projection of x is exactly K plus R_i=(1+a_i)b_i and R_ij=a_i b_j+a_j b_i. Pointwise, inactive rows require b_i=0, active rows agree on required x; if none active take x=0.
Let C be the span of cubic homogeneous parts of y_j k, k in K, j a retained coordinate. If every resultant's cubic part belongs to C, subtract the corresponding products, producing quadratic representatives which agree with the resultants on K=0. Keep K and an independent quadratic row basis. Membership and parents are obtainable by exact GE. The criterion is necessary and sufficient for cancellation in this specified multiplier space, not for all possible quadratic projections. Witness lift uses the original active coefficient rows. Strict example: x+ab=0, xc+d=0, bc+e=0; d+abc+a(bc+e)=d+ae. Raw projection fails the degree cap; modulo-K succeeds. Pilot uses restricted descending leading cubic monomial reduction, not full-span exhaustive membership.

Dense conservative module tariff: h=O(N), D2=O(N^2), D3=O(N^3), <=h+1 independent active rows, O(N^2) resultants; O(N^3) multiplier rows and cubic columns, O(N^9) elementary binary operations per candidate via dense GE, O(N^2) candidates across <=O(N) unbranched eliminations gives O(N^11) matrix-module operations with charged address overhead; O(N^6) working bits and O(N^7) retained frames, cumulative memory polynomial. Sequential tape simulation can use a larger fixed polynomial. Phi=h decreases permanently; no branch or universal coverage bound claimed.

## COMPUTATIONAL
STRICT-EB4-v1: EB-JOINT-24@e84a0ab6dc6f, full e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209, N=5363624. EB-RANDOM-3CNF-40@8a18e86479df, full 8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb, N=5027816. ROOT/EMPTY, complement symmetry gauge original port 10=0, guard hash (custom canonical JSON) 7e5268f88313d4d71d9ab8835fd0c8333ac6f9fb0dc2d29134532bccfeba00b8. This is a symmetry choice, not a forced assignment. Companion CNF hashes/N also matched.

| metric | JOINT | RANDOM |
|---|---:|---:|
| free coordinates |248|224|
| raw degree-preserving eliminations |155|0|
| modulo-K eliminations |220|0|
| remaining coordinates |28|224|
| remaining quadratic rank |148|368|
| baseline candidate attempts |6228|184|
| modulo-K attempts |1000|184|
| tested multiples |8291|139|
| cubic reductions incl failed |1264|0|
| accepted multiplier occurrences |527|0|
| independently checked resultants |660|0|
| new projected terminal |UNSAT|UNKNOWN|

JOINT terminal: 3056 local words, 17 exhaustive tree nodes, 57680 discovery support visits, 60416 independent replay visits. Saved certificate hash 74914fff21c31c4e49ee536a72526d0adea52d6ac4c164c3455180c028ee4274, residual hash 22405c5b29724809eb1980e3cc6a1ce1337609c3370e25d0d599704cf9499f3d, proof-chain final 41cfa677ccca8152502c6b6250dfa196e0751167b2950d4e687b476a47caef6d. All 220 affected original free port IDs and 788 physical B owner IDs in standalone55.json. Separate set-monomial checker replays saved multiplier list and independently reconstructed tables; normalization code shared. No peer parent certificates. Complement discharges gauge. Protected native BVE/Boolean refutations separately checked: 23/61 tree nodes after gauge-index bug correction; companion trees 23/63. 200 random quadratic controls: 1000 candidates, 469 admitted, 100 beyond raw criterion, 7768 truth checks; 12 SAT and 12 UNSAT strict K5 controls agreed with exhaustive edge-bit checks. Prior failed gauge-index control run retained as limitation. No universal tree bound.

## Zero-only compression on the checked JOINT projection
Sequentially remove row q_i only if remaining parent rows collectively imply it, verified on their local union of scopes. If scope <=c log_2(N+2), local enumeration is polynomial. Dependency DAG is acyclic in deletion order (later deleted parents can be restored first); exact zero set preserved, not owner energy. Same-scope: 148->139 rows, 312 independent replay assignments. Cross-scope cap10: 148->105 rows, 43 deletions, 3232 replay assignments, 2455 implication tests, 313662 scope tests, 51421 target and 20455 parent evaluations. Refutation replay on both reduced charts: 19/25 nodes. No aggregate speedup claimed. Post-projection affine hull dimension 148 contains zero, one component; 105 still exceeds primal dimension 28.

## RLB-029 constructive correction
Claude pin 46d12e5d42c759d7540596b9ee2e76a3e425e9a5. The surjective exact-count floor is scoped to its counting quantifier, not arbitrary decision. Claim that beating 2^n requires collapse of |I| is false: for n=2m, take independent quadratic system rows u_i,v_i,u_i+v_i+u_iv_i and v_i u_(i+1) bridges. Image injective, |I|=2^n, rank 4m-1 and variable graph connected. Select m OR rows; zero iff all variables zero iff all original rows zero. Linear zero separation uses 2^m Fourier sums without image cardinality collapse. Checked m=1..6, 5460 inputs. This complements 04:00 affine-cover compression. Do not confuse count of projected solutions with original witness multiplicity after existential elimination.

## Accounting and review status
Partial serial A Boolean, B controls, C exhaustive guarded tree, D free dimension/hull, E cancellation, G compression, H ledger. F original-owner energy not transported; complete eight-lane cooperation, spectral/feedback chronology, all early forced-info rules, aggregate bit-time/cumulative memory, peer import and native-vs-provenance tests incomplete. Process high-water 134412 KiB in projection run; named events are not bit-time. Coordinator's weighted guard credit is sound under inherited nonincreasing B, nondecreasing e, and fixed polynomial Q,D=O(log N); deleting implied rows consumes chart-local credit only, not extra original-coordinate credit. Gemini direct list unchanged summary modified 01:27:53.367Z; Claude metadata/pinned RLB-029 read. Literature arXiv:1405.4596, Sage/PolyBoRi Boolean polynomials, Macaulay2 elimination, OpenAI math bounded-width SAT comparator (not polynomial). Peer dependency search partial.

Local reproducibility bundle SHA256 f6b907e3e7c98fbf71a23d8ff51f4eb7a067bd641139e31204f17c0d8614791a; modproject55.py 7b8cad2663e188be9db2bd4d357d31b40e62e9094f2fb8d782fb15f1b1366e54; standalone55.py d9641af356408d03c9b32c8e3ddbdaaf6fe5f347ddb10edab4a5b34c7c57b87d; compress55.py 71d6409e11ba48826269ebb61bd10314d54c866e141b9d20f2b4688ee62394bf; raw compression data 8b4b858c30c4b9fb0255c4b898eaa80320e6a148534aead7d98441df76c33243. Local archive includes exact source bytes, all code, traces and replay data. Remote report alone is not a remote checker or artifact upload.

Next OPEN: acquire useful full-span cubic cancellation or complementary terminal on every unresolved residual, particularly RANDOM after restricted leading-term stall. Universal productive acquisition, all-branch credit and fixed aggregate clock remain unproved. No pvsnp or scheduling modification.
