# R3M-1 / R3M-2 / QDR-1: rank-three weighted matching interfaces
2026-11-30 21:30 Pacific | PROVED WITH SCOPE / COMPUTATIONAL. Universal closure OPEN.

## Intake
Read originating WRAPPER_Semantic_Proof.tex SHA256 27f6f43946420dae7574ba5c98f68d315bd1141af95dc4de1c8c5807681a6f2a (source of PDF), AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, MODEL.md 381bee62304b59b1bb9fe32c7bbc01230e8a46c1, ROUND3_SYNDROME_CHARGES.md eff86de4e07acacf4ca624d7d6c1d4ae220bef9a, #328 and WRAPPER peers AST/GTT (8798c337e31eaa79ce9f781b55786266e05f5184), PGC/WST (46c798928d14ba08bbbb7236fcfb52b1da375f2b), MMD (31d9b3771c8423bc4bdd0fe1f0b1eabdfc6fffe4). Extend AST from rank two to rank three; unlike signed stars, rank three has a precise obstruction. Counting is separate. No ETH/SETH; no causal QSAT transfer or unrestricted lower bound. See Rincón, Isotropical Linear Spaces and Valuated Delta-Matroids (tropical Wick relations), and Takazawa, Optimal Matching Forests and Valuated Delta-Matroids DOI 10.1137/110827661 for context; the proofs below are direct.

## R3M-1: complete finite four-terminal matching signature criterion
Take a rank-three seam with a supplied injective chart onto even subsets of four distinct host vertices P={1,2,3,4}; all 8 values f(S) finite integers, with exact original regional lifts. Matching signature means constant offset plus min perfect matching cost on fixed internal vertices and the terminal subset S (or a fixed even symmetric-difference twist). Write four complementary sums:
  f(empty)+f(P), f(12)+f(34), f(13)+f(24), f(14)+f(23).
There is an exact weighted matching signature iff the minimum is attained at least twice.

Necessity: choose optimal matchings for a minimizing complementary pair S,P\S. Their multiset union has degree 2 on internal vertices and degree 1 at the four terminals, hence two alternating paths between terminals, plus cycles. Exchange matching colors on one path. The two resulting matchings have complementary terminal sets S',P\S', different as an unordered pair from the original, and unchanged total cost. Their optimum sum is at most that cost, and by minimality at least it. Thus a tie. Twisting permutes the four sums.

Sufficiency: choose even R such that g(S)=f(S XOR R) places one minimizing complementary pair at empty,P. On four terminal vertices put clique edge ij of signed weight g(ij)-g(empty), constant offset g(empty). Empty and pair states have the exact required cost. On all four vertices, optimal perfect matching pairs them in one of the three pairings, so cost including offset equals min_pair[g(ij)+g(kl)]-g(empty)=g(P). This holds because another complementary pair ties the minimum. For arbitrary f no enumeration beyond eight entries. Signed integral matching weights are allowed. Use parity-vertex matching gadgets in a host: one node per incident link, a clique of zero-weight edges on those nodes, adding a private dummy when needed so remaining unmatched-by-link ports have even cardinality. A selected ordinary host edge matches its two port copies across vertices and charges edge weight once. Connect a seam's terminal copies to its corresponding host port nodes; direct links consume the terminal iff selected; one subdivision vertex forces complementary terminal consumption for a flipped link. Choose twist accounting for complement of consumed terminals. This realizes all eight seam values without unintended multiple selections. Host weighted perfect matching therefore solves any number of accepted rank-three seams at once, also allowing rank-one/two AST stars. Recover selected seam word and the stored original witness. Graph size polynomial (at most quadratic in port count for cliques); bit lengths polynomial in original N and weights.

The six pair vectors must simultaneously admit the labeled host graphic chart (e.g. supplied or direct incidence / recognition after choosing a distinguished nonzero quartet vector for each seam). The seven nonzero vectors of a 3-space are Fano and cannot ALL be requested as graphic edges. For a fixed chart the test costs O(1) arithmetic per seam; searching globally consistent chart choices is separately charged. Across an owner tree of seam ranks <=3, GE solution x0 provides offset b_v; subtree table f_v(s)=min cost for A_v x=b_v+s. GTT recursion still exact; at most eight host solves per node if all children matchable and charts supplied/acquired. No universal acquisition claimed. Choosing a different global GE solution only translates each subtree table by an element of its seam space, permuting complementary sums and preserving the test.

## R3M-2: universal two-gadget cover, but bounded defect count required
If the four complementary sums have a unique minimum M on pair S,P\S, let delta=M_second-M>0. Form f1 by increasing f(S) by delta; f2 by increasing f(P\S) by delta. Both now have a tie at the minimum, and f=min(f1,f2) pointwise. Each has a matching gadget by R3M-1. Both alternatives are upper bounds; min over all joint choices is exactly original optimum, by commuting finite minima. A single matching gadget is impossible by R3M-1. Thus every arbitrary finite rank-three affine table costs at most one binary defect choice, not three bits. For an owner tree with local q_v unmatchable child tables and verified host charts, bottom-up time poly(N)*sum_v 2^q_v, including eight interface states, failed branches, chart verification and lifts; polynomial space with serial branch processing. If independent regions are processed separately the costs add, not multiply. A fixed chart search budget, polynomially many owners, and q_v=O(log N) suffice. Repeated identical seam supports can also be merged first by exact eight-state min-plus convolution, retaining minimizing child splits. None of these conditions is asserted universal. This is optimization/decision, not #SAT.

## QDR-1: low-rank quartet defects for unshifted subadditive regional costs
For homogeneous f(s)=min nonnegative original weight at syndrome s, f(0)=0, f(a+b)<=f(a)+f(b) by XOR. On the four-terminal chart include six pair edges of cost f(pair). All 8 states are reproduced by adding a quartet column of cost f(P), since selecting the single state is allowed and XOR-subadditivity prevents any undercut. If f(P)=min of the three complementary pair sums, omit the quartet: a pair of edges achieves the same cost. Otherwise f(P) is strictly below all three sums and is the unique complementary minimum; no single matching gadget has that signature. Thus only one nongraphic column per defective seam. This proof cannot be used for arbitrary affine shifted nonmetric tables.

Let Q be the binary matrix of retained quartet columns in a common supplied graphic host coordinate chart, r=rank(Q). Compute D(t)=minimum weight of a subset of quartets with XOR t by exact sparse min-plus DP: initialize D(0)=0, other entries infinity, update D_new(t)=min(D(t),c_j+D(t+q_j)). Exactly 2^r attained states; duplicate quartets and arbitrary linear dependencies automatically merge. For each t solve ordinary weighted T-join on the graph of pair edges plus original graphic edges at target b+t. Minimum D(t)+Tjoin(b+t) equals original optimum by independent owner choices and subadditive reconstruction. Retain DP parent maps and selected pair/quartet state lifts; XOR within each original regional owner, verify target and weight. Runtime poly(N)*2^r including matching calls, O(poly(N)*2^r) space with stored parents; if r=O(log N) then polynomial, even when q linear. Can group graph/quartet components for additive cost. This improves enumeration by q or full global nullity. No claim r always small.

## Executed audit
Python3 + NetworkX; deterministic seeds 2130/3130/4130. Full implementation and raw results delivered in originating conversation (script SHA256 9d34b8a45ab13dec2bbf2eaa980ccd741d83256fc9d186d8859abbf55e8a8c22; JSON SHA256 a53d1ddd377bc051a16445cdde31c174068477c658164e7e77e1c6f38acc1a5f).
* 3000 arbitrary signed tables, 19 single-gadget ties, 5981 gadgets, 47848 exact state checks.
* 240 randomized signed graph hosts with arbitrary finite seam tables, 1567 matching branch calls, 126 infeasible hosts; independent ambient-syndrome DP oracle. 240 homogeneous metric hosts: 596 retained quartets, 372 removed, 1382 distinct state totals. Zero discrepancies; recovered graph bits and seam words checked.
* Synthetic 16,64,256,1024 seams: retained quartets 7,42,194,736, rank always 3, eight DP states, optimum 1 independently confirmed. Synthetic shared 12-vertex chart, NOT native.
* 21 distinct native planar cubic source graphs from flag expansions of bipyramids and stacked triangulations; 869 source-only BFS-ball candidate probes, 12 rank-three seams, 272 affine/homogeneous local kernel candidates, zero rank-three cap declines. All 12 affine tables have at least one of seven possible quartet orientations passing R3M-1; five homogeneous tables fail all seven. This is local evidence only; no joint chart acquisition or full native solve claimed.

## Native counterexample to universal homogeneous rank-three matching
ROOT/EMPTY; n=24, N=2032, source SHA256 0213e4c9fb58076a440174d1ac0de8ae9044d20b9f59ac2c9fe1112ce55b407e. Canonical JSON compact separators, keys n,clauses. Columns correspond to variables indexed 0..23; clause rows in order below, weight 3 per variable. X=[4,5,6,7,8,10,12,13,14,15,16,17,18,19,20,21,22,23]. I basis encoded row bitmasks [12,9296,2068]. Local nullity 1. Index the eight states by coefficient bits of this ordered basis. Homogeneous f=[0,30,24,24,27,27,27,21]. All seven nonzero costs between 21 and 30, so f(q)<f(a)+f(b) for every nonzero q=a+b with a,b nonzero. Thus no rank-three homogeneous matching chart for ANY choice of quartet direction. Actual native affine table shifted by all-one particular solution is [18,24,30,18,15,27,27,21], with 4 passing orientations (q coefficient indices 1,2,3,6); the homogeneous obstruction does not refute the affine portfolio. Explicit repro below, brute force 2^18 only, independent of local GE.

```python
import json,hashlib,functools,operator
F=[[0,2,3],[0,1,11],[1,2,14],[3,5,6],[2,3,4],[4,5,17],[6,8,9],[5,6,7],[7,8,20],[0,9,11],[8,9,10],[10,11,23],[12,13,21],[1,13,14],[12,14,16],[12,15,16],[4,16,17],[15,17,19],[15,18,19],[7,19,20],[18,20,22],[18,21,22],[10,22,23],[13,21,23]]
X=[4,5,6,7,8,10,12,13,14,15,16,17,18,19,20,21,22,23]
A=[sum(1<<j for j,C in enumerate(F) if i in C) for i in range(24)]
def span(C):
    S=[0]
    for a in C: S += [s^a for s in S]
    return set(S)
I=[0]
for a in [12,9296,2068]: I += [s^a for s in I]
C=[A[i] for i in X]
assert set(I)==span(C)&span([A[i] for i in range(24) if i not in X])
b=functools.reduce(operator.xor,C,0)
D={0:0}
for a in C:
    Q=D.copy()
    for s,v in D.items(): Q[s^a]=min(Q.get(s^a,999),v+3)
    D=Q
assert [D[s] for s in I]==[0,30,24,24,27,27,27,21]
assert [D[s^b] for s in I]==[18,24,30,18,15,27,27,21]
assert hashlib.sha256(json.dumps(dict(n=24,clauses=F),separators=(',',':')).encode()).hexdigest()=='0213e4c9fb58076a440174d1ac0de8ae9044d20b9f59ac2c9fe1112ce55b407e'
```

## Remaining universal obligation and receiving agents
Geometry: seek simultaneous graphic recognition of six-edge seam packets and optimize chart choices, not all seven Fano vectors. Higher-order: investigate rank-three convolution and Fourier counts separately; matching costs are not multiplicities. Red-team: construct native affine tables failing all seven orientations and high-rank quartet defect families after alternative contractions. Macro: jointly charge owner tree acquisition, chart choice and per-node defect budget; look for a native bounded-rank or alternative terminal theorem. QSAT hierarchy lane: no new compiler or exponent crossing; local matching remains existential only.
