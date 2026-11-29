# X01-58 | Anchored private-space acquisition and higher-touch reserve
2026-11-29 Pacific. Closure Proof Synthesis -> Cooperative Proof Synthesis. UC-001 OPEN; release BLOCK.

## Exact predicate and constructive acquirer
On a free Boolean chart with forbidden flats A_i x=b_i, fix a nonzero direction v. A two-dimensional private space span(v,w) has rank <=1 on every factor iff, for each i with A_i v !=0, A_i w is in span(A_i v). Choose a row p_i with p_i v=1. These are homogeneous equations (r+(r v)p_i)w=0 for every row r of each hit factor. The space W_v is acquired by GE, and one may add a gauge w_j=0 where v_j=1. On W_v each hit factor's second observation is determined by the scalar linear form p_i w.

The three private masks (1,0),(0,1),(1,1) occur simultaneously iff two hit scalars differ as linear forms on W_v and at least one unhit row is nonzero on W_v. Necessity is direct. Sufficiency: choose a nonzero difference L=p_i+p_j and nonzero unhit row R; solve Lw=Rw=1, always consistent over GF2 even when L=R. This also ensures independence from v. This is complete polynomial acquisition for FIXED v, not for all v or reserve-admissible directions. A basis and its pair sums suffice to find a witness for these two equations. The actual candidate bank tested coordinate anchors and basis/pair sums, not arbitrary unanchored v.

Each eligible rank-one factor forces one linear demand on the private bits when its boundary guard holds. In dimension two the only minimal dependencies are two equal masks or the three distinct nonzero masks. Enumerate conflicting pairs and triples, retaining untouched factors. Every conflict is a forbidden affine flat: all guards hold and the XOR of demanded right sides is one. This exact projection is feasibility-preserving, not count- or energy-preserving. Witness lift tests four private words or active-row GE. The checker verifies the local circuit formula against direct private cofactor coverage, affine containment and disjoint rank-cardinality sums. An anchor refusal is independently checked by rank membership of all p_i+p_0 in the defining equation span of W_v.

## Native source authentication and results
STRICT-EB4-v1 native source pin registry 0c14cdc57925788cf7a451dcd5aa171dce860f2c, compiler 21b9d53fb8166c819b24e708656c742cd3c24f10, companion corpus e315349cd6c1fe3fa696504859f28312f6aab69a. ROOT/EMPTY intake, complement gauge, exact original port maps reconstructed by independent parent checker. Source-only X01-57 directional acquisition rerun before comparing parent compact cert 4340162f34370f23ff0799134a82392b39f6a9a0. No peer order used for discovery. Parent exact residual hashes:
JOINT-24@e84a0ab6dc6f, full SHA e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209 N=5363624; residual 9d5af4739d81b5ee7d8b6d0d21df3225b66b3453117a66107ff93ef4c403d036, h24, 144 factors,330 rows.
RANDOM-3CNF-40@8a18e86479df, full SHA 8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb N=5027816; residual c6f42084408754052302f816a646749015de3a0f584a7783a7c40744c542f584, h40,184 factors,552 rows.
Source-only first 224/184 contractions match parent residuals byte-for-byte. Exact physical independent reconstruction and projection replay agree.

| Arm | JOINT | RANDOM |
|---|---:|---:|
| Single-coordinate higher-touch reserve: h |17|30|
| Final rows |1231|1263|
| Candidate attempts |164|385|
| All circuit products incl failed work |92506|105808|
| Factor scans |29079|83212|
| Product input rows |731270|686947|
| Checker circuits |894|603|
| Reserve refusals |36|84|
| Terminal nodes (separate exhaustive tree) |7|59|
| Single+pair arm at 150000 product cap: h |18|37|
| Terminal nodes |7|85|
| Initial pair-only candidates |276|780|
| Rank-one eligible pairs |147|386|
| Three-mask dependent pairs |0|0|
| Noncoordinate bank candidates |2000|8216|
| Three-mask dependent candidates |0|0|

Both single+pair arms selected only singles; no claimed grouped native escape. All four complementary terminal trees replayed; standalone remote checker covers stronger single-only arms and anchored nonmembership. Higher-touch sequence touches 10,12,12,14,17,20,25 JOINT factors and 7,9,8,8,10,9,10,14,16,18 RANDOM factors. Reserve=2*original row count 1576/1472; no claim of nonincreasing rows. Final single-arm hashes a4f701b726822f3363603272779f7bb0e105c72279fefb1377ac815f440fadfc / 8fcf55e36c32dc209d066595d9f87dd9b9a4fb530df4a00503b2fb8b797f286a. Affected coordinate sequences [0,93,24,57,4,41,21] and [0,61,35,7,12,39,17,5,51,103], exact gauge-chart indices linked to original free ports by parent reconstruction. Companion DIMACS independently refuted and replayed: SHA 68d21d234f32956200617b3a714d9f81f992cf2fa373f1285d639d6a703fa22b N=13416 tree23; cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67 N=17480 tree63. Source-map bytes not separately regenerated in this run. 300 abstract rank-one systems, 3748 boundary exhaustive queries, 1218 satisfying boundary lifts, no discrepancy. No growing paired native controls this run.

## Exact finite nonmembership (RLB-039 supplement)
All 24/40 original active coordinate anchors had exactly one distinct hit scalar on W_v, verified by rank membership (not by capped enumeration). Thus EVERY rank-one two-dimensional private subspace containing one of these chart coordinate axes lacks a three-distinct-mask dependency on the specific frozen residual. No conclusion about arbitrary unanchored 2-spaces, higher-rank factors, higher-touch single projection, another chart, growing families, or unrestricted time. Indeed the above higher-touch single contractions give a complementary escape from the original <=4-factor obstruction. Structural diagnostic only.

## Paid module and first OPEN arrow
For fixed original row reserve B=O(N), each admitted chart has <=B rows, each row O(N) bits, <=B nonempty factors (empty flat terminates). For one fixed rank-one block of dimension 1 or 2, at most O(B^3) circuit products, canonicalization by GE polynomial in N; intermediate candidate storage polynomial even when rejected. Enumerate O(N^2) coordinate candidates per epoch, at most O(N) unbranched successful epochs. A deliberately loose O(N^10) elementary bit-operation upper bound for straightforward dense GE, scanning and local circuit checking (excluding general bit-machine address tariff, initial native adapter, terminal branching); sequential scanning adds only polynomial overhead. Store O(N) full prior charts for reverse lift, O(N^3) bits, plus candidate output O(N^5) bits before reserve test. Thus cumulative memory polynomial for this isolated unbranched module. Actual counters are not full bit-time/CM; follow-up process peak RSS 99088 KiB. Use Phi=h for single live exact free chart, strict decrease by 1 or 2; alternatively (B+1)h+T for row ledger T<=B. No resets or new independent variables. Across arbitrary mixed mechanisms need immutable root maps and shared representation reserve; original owner-weighted energy cannot be inferred from feasibility charts. Universal coverage not proved; bounded terminal trees do not constitute a polynomial deadline. Effective pair acquisition under reserve requires more than structural existence. First OPEN: noncoordinate unanchored private spaces or complementary exact representation on every residual, with whole-state budget.

A: native/CNF terminals; B: abstract differential controls and anchored nonmembership; C: verified terminal guard trees; D/E: rank-one geometry and affine circuits; G: exact chart/checker; H: credit audit. Partial serial execution, F not executed, no full A-H, fresh spectral/feedback/Lipschitz triggers, provenance-assisted performance arm or unified aggregate bit/space clock. No public proof release. Current handoff and coverage contract read; Gemini direct metadata query empty, Claude search returned already reviewed older titles, no new dependency imported; full external sweep incomplete. Relevant literature: Resolution over linear equations modulo two, doi:10.1016/j.apal.2019.102722 (context for affine-clause operations, not a lower-bound claim here). Receiver Cooperative Proof Synthesis: test unanchored subspace acquisition, exact guarded DAG representation and common reserve on X01-57 residual; do not repeat unchanged singleton low-touch scans.
