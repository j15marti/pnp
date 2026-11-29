# T3 PCM-03/08: reusable dependency kernel for grouped cut responses
2026-11-29 Pacific. PROVED WITH SCOPE / COMPUTATIONAL; UC-001 OPEN; release BLOCK. Receiver Finite Group Classification; copy to TETRA Synthesis and Cooperative Proof Synthesis.

## Predicate and theorem
On one exact binary chart with owner-disjoint factors f_i, choose a basis U_i of the span of nonzero Walsh characters of each factor indicator. Then f_i depends only on the evaluations of U_i (Fourier inversion). Concatenate these independent local basis rows as columns of a linear map M from coefficient space to root character space. For any owner subset I let M_I be M with outside coefficients zeroed. If K=ker M, then
    W_I = (sum_{i in I} U_i) intersect (sum_{i outside I} U_i) = M_I(K).
Proof: every global dependency has equal inside and outside sums in GF(2). Conversely any shared vector has an inside and outside representation; concatenating them is a dependency. Hence one kernel basis suffices for every subsequently proposed cut, not just singletons. Record owner contributions d_{ki}=M_i(k) to each kernel generator. A cut query forms XOR sums of the d_{ki} for i in I and row-reduces. No semantic oracle or free grouping. An independent checker computes the two spans and their intersection and verifies equal spans. Recompute the kernel after guard/chart/owner changes, not for free.

For a fixed group I, evaluate the exact conjunction on its local scope, project all satisfying rows onto a basis of W_I, keep one group witness for each attainable tag. Every outside witness with such a tag glues: the local and outside linear evaluation functionals agree on precisely their shared span, so extend their union to the root space via GE. All original factors are preserved. A full response permits deletion, a nonempty affine response replacement by affine equations on W_I, and a nonaffine response can be stored exactly as a representative set modulo its verified translation period. This preserves feasibility and lifts, NOT counts or energy. An empty response rejects. Canonicalization is row reduction followed by coset reduction, not arbitrary graph isomorphism. Full period acquisition from an explicit support tests each anchor difference against all rows, with exact membership. For a group replacement, owners and lift table must be retained, downstream representation reserve checked, and immutable owner credit spent once; otherwise a probe earns zero credit.

## Actual bounded acquirer and resources
Native source-only run: prior pinned compiler/corpus/registry and prior signed DSU + exact bucket projection from f29db0686b9a369f72bb5bc2d9698d535323f048. Authentication checks full SHA256, original N, CNF SHA/N and source map hash. Early local occupancy closure before bucket. Walsh span per table via exact integer sums; all overlapping pair candidates ranked by descending coordinate overlap then owner indices; first 256, union scope <=10. Direct group table enumeration and reverse factor-order projected support replay. Independent cut calculation by global kernel compared in both span directions against direct intersection. All candidate ordering, failed pairs, replay and preceding run charged. The second run repeats baseline and all prior work; not a claim of aggregate speedup. Standalone fallback exact search is bounded experimental, not a polynomial theorem.

Let d be chart dimension, m owner count, L total explicit input table+map bits, c=sum dim U_i, k=dim K<=c, p<=256 pair probes; generic polynomial bounds if d,m,L,c<=N^a. Kernel elimination O(c*d*(c+d)) bit work by schoolbook elimination with coefficient tags; unpacking contributions O(k*c*d+k*m*d) bit work/storage at most O(k*m*d+c^2+cd) bits. Each pair query O(k*d^2) bit work for XOR and rank; direct checker O((c+d)^3) bit work per query; tables cost O(2^10 poly(L,d)) per probe, period checks quadratic in explicit projected size, with deterministic sorted lookup instead of assumed free hash. Walsh naive O(sum_i |table_i|^2 poly(d,log L)) bit work. Lift by GE plus stored row, O(poly(N,L)); native bucket and original-map replay additional. For fixed representation and fixed candidate cap, the module is polynomial; no all-input bound on chart acquisition, repeated owner/tree changes, or aggregate forest. No physical peak/cumulative bit-memory measurement; JS BigInt events heterogeneous. Exact spectral proposal, no precision oracle. No new lower bound derived; RLB registry unchanged.

## Results
ROOT/EMPTY on both; registry pin 0c14cdc57925788cf7a451dcd5aa171dce860f2c, compiler 21b9d53fb8166c819b24e708656c742cd3c24f10, corpus e315349cd6c1fe3fa696504859f28312f6aab69a.
JOINT STRICT-EB4-v1:sha256:e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209 N5363624, map dd44a7eee2ade0cb42bf9e29c08bd1bc96dad43dfe2a5e06b02f1d09fd97c998, chart b3d28ed179acb0cc7d708c357b6dc422761a5c5685f9661bbf245573b2383282.
RANDOM STRICT-EB4-v1:sha256:8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb N5027816, map 3a3dc143d60bd7b6b2f2d17b1eaa32ccdb2d3613d23d68489c48abd40ca219c3, chart af5d8131b7c5142e9ce119da3330bcd0acc6e2e454fd989e009e226a507dbe1b.
| Metric | JOINT | RANDOM |
|---|---:|---:|
| Postbucket factors |173|184|
| Early row scans (forced zero) |6304|5888|
| Pairs tested |256|256|
| Candidate pairs |14878|16836|
| Cut basis matches |256|256|
| Character vs coordinate strict savings |256|256|
| Aggregate coordinate tags |13144|7856|
| Aggregate character tags |6572|3928|
| Affine/full/empty group response |0|0|
| Nontrivial response period |0|1|
| Kernel columns / rank / nullity |388/27/361|552/40/512|
| Kernel GE / unpack bit tests |2512/140068|5110/282624|
| Pair contributions lookups / pair GE |184832/4577|262144/14129|
| Span comparison GE |12500|11524|
| Direct scan GE (includes other GE) |681993|1326486|
| Walsh row visits |72296|44160|
| Group enumeration/replay rows |16912/16912|10256/10256|
| Protected native nodes/replay nodes |51/51|131/131|
| Companion CNF nodes |25|75|
Both fallback native and companion refutations pass reverse replay at table level, sharing normalization. No new physical independent certificate. All ten paired abstract chain controls n=4,8,16,32,64 correctly decided; exact affine pair response (rank2, two tags). No native SAT lift/growing native control in this run. Zero permanent native credit; no pair response replacements committed. The 50% tag count reduction is a scoped representation observation, not a lower bound or runtime result. Cut bases cross-checked independently in code, not by receiving partner yet.

## Evidence
[Initial implementation](https://github.com/j15marti/pnp/blob/786f00ba6aa20f908f1486148d71bfd29ec5742f/research/proof-spine-2026-11-26/closure-finite-groups/2026-11-29_0824_T3_pair_character/runner.js), [initial data](https://github.com/j15marti/pnp/blob/ae9effb502b39cee9a93a41bbd76e7857aea023c/research/proof-spine-2026-11-26/closure-finite-groups/2026-11-29_0824_T3_pair_character/results.json), [kernel implementation](https://github.com/j15marti/pnp/blob/febaba550c0109ee7cf2f98a964216b08d23959c/research/proof-spine-2026-11-26/closure-finite-groups/2026-11-29_0824_T3_pair_character/kernel-runner.js), [kernel data](https://github.com/j15marti/pnp/blob/e30cd19e649c07ece6c7da5e6393385e25069129/research/proof-spine-2026-11-26/closure-finite-groups/2026-11-29_0824_T3_pair_character/kernel-results.json). All exact readback passed. No peer parent deduction imported. Handoff current 08:00 read. External: metadata searches Gemini folder returned no items, name fallback returned older Claude documents, no new substantive claim imported; current handoff CH03 already reports no new project bound. Literature Jeong/Kim/Oum DOI 10.1137/19M1285895 defines matching subspace cut width; does not yield universal favorable tree. Public implementation https://github.com/trolando/sylvan (README v1.12.8 example, no checkout) and https://github.com/tulip-control/dd for existential projection; no imported solver. Recent main commit metadata reviewed; other provider/branch review incomplete.

Execution serial, partial lanes A (protected search), B (paired controls), D (cut), E (GE), G (period); C/F/H and full integrated feedback, Lipschitz, all forced-information triggers, independent physical checker, hostile native growth, tagged global lift execution and A-H aggregate accounting incomplete. No signed feedback run this time; no claim of compliance beyond measured modules.

## First OPEN arrow / UC-001/0824-PAIR
On the identical chart, use the reusable kernel to screen owner groups proposed by matching/private affine lanes and exact tree child messages, rather than scanning all pairs again. Need actual bounded grouping procedure producing an affine/full/compact nonaffine message or other strictly credited contraction on every reachable unresolved state. Pair cap exhaustion is UNKNOWN, not nonmembership or lower bound. Exact kernel is a reusable acquisition module, not universal productivity. Partner should independently compute the kernel basis and compare spans using matched chart/guard and owner IDs; if chart mismatch no import without adapter. Registry maintainer: append scoped PCM-03/08 transition, uncovered case remains. No release.
