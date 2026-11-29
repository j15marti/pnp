# T4 adaptive frontier and immutable-token reset tariff | 2026-11-29 Pacific

PROVED WITH SCOPE; COMPUTATIONAL root tests. P vs NP OPEN, release BLOCK.
Startup AGENTS blob eb64c4926ba6e986e6d8a01fd4318f0ff39520d9; CURRENT_HANDOFF blob bf612a2eff5e119291ef1def4fd43890f3a7c5b8. Partner Closure Proof Synthesis.

## General theorem: weighted adaptive frontier
Fix immutable original Boolean coordinates and a root token universe U, e.g. all binary pair patterns, K=|U|<=4 binom(r,2). Each live guard cell G has depth d<=D in an exhaustive binary tree and a sound outer token set S_G subset U: every feasible assignment in G realizes only admitted tokens. Guard covers disjoint, terminal deletion certified; for child supports intersect with parent support. For each token a define mass m_a=sum_{G live:a in S_G} 2^(D-d_G). At a split, token mass drops by 2^(D-d_G-1)*(2-number of children retaining it) if parent retained it. Thus nonincreasing, zero exactly when no live cell admits token. This counts possible cells, not feasible assignments. Root token exclusions independently replayed before admission.
Phi=sum_{G live} 2^(D-d_G)*(D-d_G+1+|S_G|). Parent weight w; split costs decrease w*(1+|S_G|-(|S_0|+|S_1|)/2)>=w. Missing dead child counted with zero full potential, making drop larger. Strict support deletion or terminal removal decreases Phi. By disjoint prefix coverage sum weights<=2^D; Q=2^D*(D+1+K) bounds Phi. No need for a fixed list of common guard variables; children can choose different original observations.

## Immutable-token restart tariff
Let E be number of original-coordinate tokens not yet permanently excluded, with a certified root ledger. Global potential Psi=(Q+1)*E+Phi. A chart restart allowed only upon admitting >=1 previously unspent token decreases Psi by >=1 even if the frontier is reset to maximum Q. Nonproductive alternate chart work must fit the same paid epoch or be abandoned; it cannot reset the ledger. Reverify original guard/coordinate maps; count a syntactically identical root token once, not once per chart. This yields <=(Q+1)K+Q strict steps; if D<=c log2 N, K=poly(N), per step acquisition/checking/representation/failed attempts cost <=N^a, all resources polynomial. For r original bits O(N), K=O(N^2), bound O(N^(a+c+4)+N^(a+c+2) log N) on strict-step work, ignoring only lower-order terms; explicit storage polynomial for all live cells and proof records, cumulative memory bounded by product time and space. A productive epoch must terminate or admit a new original token before restart. Universal productive acquisition with a fixed D and paid chart search is OPEN. Root ledger exhaustion without decision is not a refutation. This is a conditional accounting theorem, not a decision theorem.

## Source-only root experiments
Exact pinned native, CNF and map hashes regenerated and compared against registry. Native bytes also compared with mounted reproducibility input. Source-only signed normalization, exact dedup, initial GAC, bounded-scope exact joins/project, then bitset GAC with a degree-based adaptive frontier up to depth 6, cap 3,000,000 named events per arm; alternative original carrier ID order, one first exclusion independently replayed, then import into baseline. Full equality separately independently checked by signed adjacency traversal, cross-product tuple join reconstruction, both opposite pin patterns and exhaustive prefix-tree check. No provenance map read as discovery advice. Reference labels not used. Both native and companion CNF decisions UNSAT on protected baseline; SAT control physical lift 1364 bits and UNSAT control pass. Chart is NOT coordinator compact NAE chart, no peer rank credit, no independent H acquisition. Early GAC 5122/4784 events, zero forced singletons; exact projection 17348/16192 checks; 615/552 eliminated, 28/41 active, 173/184 factors.

| Measurement | JOINT | RANDOM |
|---|---:|---:|
| baseline nodes | 51 | 131 |
| baseline discovery | 117214 | 560526 |
| baseline scalar replay | 144391 | 685800 |
| first frontier depth | 2 | 6 |
| initial pair tokens | 1512 | 3280 |
| discovered excluded patterns | 2 | 2 |
| frontier discovery | 110629 | 1507338 |
| independent chart-reconstructed pair replay: adjacency visits | 184582 | 173234 |
| independent join reads | 117776 | 48576 |
| independent guard row visits | 5188 | 128156 |
| complete cover leaves | 4 | 42 |
| opposite pin closure calls | 2 | 22 |
| alternate order events | 293293 (gain at depth 3) | 2735902 (no gain) |
| one-pattern hybrid nodes | 49 | 115 |
| hybrid discovery | 115920 | 496471 |
| hybrid replay | 141958 | 611906 |
| companion CNF nodes | 41 | 63 |
| companion discovery | 18441 | 63582 |
| companion replay | 17343 | 69600 |

Costs are named heterogeneous events, not full bit time; independent reconstruction and failed arm separately charged; no aggregate speed advantage. Local elapsed (all arms including compile, excluding separate checker) 0.719/1.818 seconds in this environment; not asymptotic evidence. One-pattern import intentionally does not exploit second equality direction, so no claim that full equality saves same amount. SAT control frontier stalls at depth cap but baseline witness succeeds; UNSAT control closure rejects. Full A-H, guarded peer replay, GF3/flow/energy/spectral/residue, adaptive-frontier growing hostile families and physical cumulative-memory tariff not executed; this run is partial serial A/C/D/G/H investigation. No settings changed.

## Original native certificates (EMPTY / ROOT)
STRICT-EB4-v1 EB-JOINT-24@e84a0ab6dc6f; full SHA e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209; N=5363624; original vertices 0..18930 ports 0..75723 edges 0..37861; affected ports 4980,47736; no imported parents. Equality certified by 4 exhaustive guard leaves and 2 reverse scalar contradictions under opposite pins. CERT-v1:sha256:f1c4d089b009df39256b354b46315ccc04e4d48aee32b627a5f7198fd4cf51df.
STRICT-EB4-v1 EB-RANDOM-3CNF-40@8a18e86479df; full SHA 8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb; N=5027816; original vertices 0..17764 ports 0..71059 edges 0..35529; affected ports 5348,37644; no imported parents. Equality certified by 42 exhaustive guard leaves and 22 opposite-pin contradiction checks. CERT-v1:sha256:d6e8891ca87c9d70597c01b617813b814a2645eae37e1c92f90303f51104ec5e.
Source pins compiler 21b9d53fb8166c819b24e708656c742cd3c24f10, corpus e315349cd6c1fe3fa696504859f28312f6aab69a, registry 0c14cdc57925788cf7a451dcd5aa171dce860f2c.
JOINT certificate https://github.com/j15marti/pnp/blob/e72efa2b20897c9d9f4d821d7b9c5ce6aeadb892/research/hcl201/guarded-dag/2026-11-29_adaptive_frontier/JOINT-24.frontier-cert.json
RANDOM certificate https://github.com/j15marti/pnp/blob/b9a5548926bde6267e4220e5e66f413ad429f3bf/research/hcl201/guarded-dag/2026-11-29_adaptive_frontier/RANDOM-3CNF-40.frontier-cert.json
Checker https://github.com/j15marti/pnp/blob/a49067c97eac0729c8f2b86d475b166ea0b131de/research/hcl201/guarded-dag/2026-11-29_adaptive_frontier/check_frontier.py. Executed exact bytes, Git blob cf30851bd024f7ab93d039595d2b4411b604d9c3; stale header copied from prior checker, actual main checks both frontier certificates. Generate native bytes with pinned compiler, place both certificates beside them and run python check_frontier.py JOINT-24.eb.json RANDOM-3CNF-40.eb.json. Local runner and raw results accompany conversation zip. Physical native root proofs are prior-work replays with fresh search, not newly broadcast terminal claims.

## Literature/review
Nishimura, Ragde, Szeider SAT 2004 https://ac.tuwien.ac.at/files/pub/nishimura-ragde-szeider-2004.pdf strong syntactic backdoor acquisition FPT; not universal logarithmic backdoor. Claude hourly 8 report 413ec92661694b6e24ea9ca2e289b80aad642605 and coordinator 93dbb586bc9c3da252f878676004d5c561d6d118 read; fixed cover diagnostics RLB-026, no new independent proof log for optimum, adaptive frontier is complementary. Anthropic https://github.com/anthropics/formal-math/blob/main/eth/README.md reported subexponential bound; not independently audited and not polynomial. Searches for Google OR-Tools probing and OpenAI/xAI SAT work did not establish a universal acquisition theorem; no new implementation used. Gemini direct folder listing accessible, only existing summary modified 2026-11-29T01:27:53.367Z. Claude branch version above read, no fresh branch-wide scan or new Drive document reviewed. No imported peer certificate.
First OPEN arrow: every unresolved mixed state admits a root token admission or a verified terminal under a polynomial aggregate epoch clock, possibly via other lanes. Partner Closure Proof Synthesis should test targeted per-token mass refinement versus whole-frontier scan under matched cost, growing same-support paired controls, and exact original-token bank identity across chart changes. No publication claim.
