# FPC-1 / FWC-1 / NFC-1: five-port charge guards and weighted exchange barrier
2026-12-01 01:15 Pacific research slot. PROVED WITH SCOPE / FINITE EXHAUSTIVE CLASSIFICATION / OPEN. P versus NP OPEN.

## Intake
Read all seven pages of WRAPPER_Semantic_Proof.pdf retrieved from Library; AGENTS.md (latest hierarchy directive), MODEL.md blob 381bee62304b59b1bb9fe32c7bbc01230e8a46c1, ROUND3_SYNDROME_CHARGES.md, and latest issue #328 handoffs. Reviewed macro APQ/PGMC/GAC commit 11c531ae5a801528dd44b0bf462848654e0a7f32; geometry ILC/LHC/OCV/WOCV commit ed2c777ed8888140e70b288c2f7ba53e86765b1b; higher-order PMJ/DWF commit b86e29efafc2eb5adce2d2ef36d93d4869560c12. No full independent peer replay or external Drive review. Native planar cubic monotone exact-one source, not arbitrary QSAT.

## FPC-1 finite exact five-port feasibility classification
In a native oriented region, boundary weight is d_plus+c-3w. Thus admissible masks are subsets of a single mod-three weight class. For arity five these classes have 11,10,11 words, respectively, so 5117 nonempty masks. A guard is a binary linear observation on the five ports (affine offsets merely relabel fibers). The minimum rank of a guard space such that every nonempty fiber is ordinary matching-representable is exactly the following finite classification, obtained by exhaustive testing:
residue 0: rank 0/1/2 = 172/996/879;
residue 1: 62/961/0;
residue 2: 172/996/879.
Total 406/2953/1758. Every mask admits rank <=2; no universal rank-one bound.

Justification of exact criterion: matching feasibility signatures with a single leaf edge per port satisfy symmetric exchange. For feasible words x,y and any changed bit i, exchange the alternating component touching that boundary leaf in matching witnesses. Its changed boundary set D has one or two elements, is contained in x XOR y, contains i, and x XOR D,y XOR D are both feasible. For charge-compatible words, a singleton flip is impossible; two-bit exchanges must preserve weight, since weight changes by at most 2. Thus any exchange-compatible mask lies in a single weight layer: otherwise pick cross-layer pair of minimum Hamming distance; exchange strictly decreases it, preserving both weights. In arity five, the layer is either singleton, one-hot, one-cold, weight two, or complement of weight two. In weight two the allowed pairs form a complete multipartite graph on the active vertices iff symmetric exchange holds. Necessity: nonadjacency must be transitive among active vertices; otherwise a permitted pair and an edge incident to a vertex nonadjacent to both violate exchange. Sufficiency: selected pairs must use different classes; ordinary matching gadget below.

For active port i take required internal p_i,q_i, link p_i-q_i and external optional leaf edge to p_i. Connect q_i to the required vertex of its parallel class. A selected external edge forces q_i to match that class; an unselected port uses p_i-q_i. With k active classes add k-2 required slot vertices adjacent to every class vertex. Exactly two classes are occupied by selected ports, the other k-2 matched to slots. Inactive ports pinned zero. Complementation of each port is implemented by an additional required degree-two vertex. Weight-one analog requires k-1 slots (one class per active port), or a simple cardinality gadget. This establishes sufficiency for all fibers passing the test. Empty fibers rejected. Thus finite enumeration uses an exact necessary and sufficient test, not just a heuristic.

Reproducible exhaustive certificate (Python 3, standalone, no dependencies):
```python
from itertools import combinations
from collections import Counter
P=lambda x:x.bit_count()&1
spaces=[[()],[(a,) for a in range(1,32)],[(a,b) for a in range(1,32) for b in range(a+1,32) if b<(a^b)]]
assert len(spaces[2])==155
def fibers(R,g):
    d={}
    for x in R:
        s=tuple(P(x&a) for a in g)
        d.setdefault(s,[]).append(x)
    return d.values()
def ok(R,c=None):
    R=set(R)
    if c is None:c=dict.fromkeys(R,0)
    for x,y in combinations(R,2):
        bits=[1<<i for i in range(5) if (x^y)>>i&1]
        for i in bits:
            if not any((x^d) in R and (y^d) in R and c[x^d]+c[y^d]<=c[x]+c[y] for d in [i]+[i^j for j in bits if i!=j]):
                return False
    return True
for r in range(3):
    W=[x for x in range(32) if x.bit_count()%3==r]
    H=Counter()
    for m in range(1,1<<len(W)):
        R=[x for i,x in enumerate(W) if m>>i&1]
        t=next(j for j,G in enumerate(spaces) if any(all(ok(F) for F in fibers(R,g)) for g in G))
        H[t]+=1
    print(r,sorted(H.items()))
W=[x for x in range(32) if x.bit_count()%3==0]
c={x:int(x in {11,13,19,21}) for x in W}
assert [sum(all(ok(F,c) for F in fibers(W,g)) for g in G) for G in spaces]==[0,0,0]
assert all(ok(F,c) for F in fibers(W,(31,1,2)))
```
The actual executed checker skips distance <=2 (always succeeds via swapping both words); equivalent to this certificate.

## FWC-1 weighted sharp obstruction and general terminal
Arbitrary integer cost on the full residue-zero mask R={0,7,11,13,14,19,21,22,25,26,28}; cost 1 on {11,13,19,21}, zero elsewhere. Weighted matching exchange is necessary by swapping an alternating component of optimum witnesses, preserving combined cost. Exhaustive test of rank-zero, all 31 rank-one spaces and all 155 rank-two spaces yields ZERO spaces for which all fibers satisfy weighted exchange. This is a finite exact obstruction, even though all costs are only 0 or 1. No native realization of this arbitrary cost table asserted.
Three guards (parity, coordinate 0, coordinate 1) always suffice for ANY five-port charge-compatible cost table. Parity determines the weight layer because the two possible layers differ by 3. Fix two coordinates, leaving three whose weight is fixed. A nonempty fiber is singleton or a subset of one-hot/one-cold words on three coordinates. Its feasibility and arbitrary costs are representable by ordinary matching with unary edge costs and an additive constant. In general arity b>=3, fixing parity plus b-3 coordinates is not automatically enough to select a layer if multiple layers separated by 6 exist; however after fixing b-3 coordinates the remaining three bits have at most two weights in one residue class, differing by 3, and parity then selects the weight. Thus b-2 guards always suffice for arbitrary charge-compatible masks and costs. Rank compressed across regions against a certified global affine relaxation, count all distinct guard vectors; any extra affine constraints not already implied by exact local signatures/seams MUST remain as tagged compatibility constraints. Do not replace a constrained matching problem by untagged matching. Count mode requires multiplicity-preserving oracle; this is decision/min-cost only.

## NFC-1 native rank-two example and source replay
Actual source grid-disks-2 n=8. Compact source edges with clause IDs 8..15:
[[0,8],[0,9],[0,13],[1,8],[1,9],[1,10],[2,9],[2,10],[2,11],[3,10],[3,11],[3,15],[4,12],[4,13],[4,14],[5,8],[5,12],[5,13],[6,12],[6,14],[6,15],[7,11],[7,14],[7,15]].
Shore {0,4,5,6,7,12,13,14,15}. Ordered cut ports [(0,8),(0,9),(15,3),(5,8),(7,11)], oriented as MODEL.md. Exact support packed little-endian {3,24,31} (00011,11000,11111). All pairwise distances >=3, so any rank-one partition has a fiber containing two isolated words violating exchange. Rank two sufficient. This is an actual native five-port local obstruction, not a whole-source time bound. The source itself has 8 clauses, globally UNSAT by divisibility; no claim of surviving global occupancy.
Executed source audit: 16 connected planar cubic graphs from STCD_Round2_Reproducibility.zip, n<=24, all five-edge bonds with both shores where internal variable count <=10. Enumerated cut candidates by XOR of fundamental-cycle signatures of edge pairs and triples, verified exactly two connected components and boundary endpoints. Computed exact masks via exhaustive interior Boolean assignments and per-clause external one-hot completions. 4158 signatures (236 direct, 2848 rank one, 1074 rank two, zero empty in this sampled corpus); 435436 interior assignment scans, every mask obeys native mod-three charge. Not a representative distribution, no global algorithm runtime claims. Checked 5117 abstract masks. Random cost probe additionally found rank-two weighted failures in both residue 0 and 2; compact binary-cost certificate above is stronger. Full checker SHA256 c39b50f3443605ae3a4240df6c4d3deca7957fb95c909e43e553a8228f4e078c, JSON 8f2ea20b7d5c0005f4e262da32628ad2fafff4bd19335a3f38523a0f1dc69cd0, archive ce407c60abb0a02b7bc1a26f57f00417a789a871cf3f39cf396b29ff8abe64c4. Attached in chat. No native weighted-cost replay or general witness reconstruction experiment this round.

## Resources and complementary tracks
Let D be actual exact region acquisition and lift cost, r be rank of selected observations in the admissible affine chart. For disjoint exact owners with pairwise seam variables, matching-representable fibers and no additional unresolved syndrome, T<=D+2^r poly(N), S<=max(S_D,poly(N)) in sequential evaluation, CM<=CM_D+2^r poly(N), including failed tests, guard enumeration, matching graph construction and bit-complexity of integer costs, reconstruction. Each local search is constant for arity 5, but finding exact masks/lifts is not. For additional syndrome constraints use the Round3 exact composition or other certified tagged oracle and charge its separate work. No new unrestricted T/S/CM, entropy, RAM or circuit lower bound. The weighted obstruction is on representation with <=2 linear guards and single-occurrence matching ports; it does not prove arbitrary runtime lower bounds.

Macro APQ/PGMC: apply five-port matching after cost-period quotient where original boundary semantics are still certified. Geometry ILC/LHC: projected integral hull masks are outer approximations, not exact owner masks. OCV can solve the original objective without guard enumeration where certified chart exists; guard selection must compare cost. Higher-order PMJ/DWF: dense-width obstruction does not invalidate matching/period/CVP escape; compare guard rank and interface costs. New target: actual exact native five-port min-cost signatures with weighted rank-three obstruction, and native cores where every affordable decomposition requires large aggregate guard rank or another terminal. Need universal charged acquisition, not local mask classification alone.

## Separate hierarchy lane
Diehl-van Melkebeek (2006), DOI 10.1137/050642228, excludes QSAT_l at time N^c for c<l with sufficiently small positive polynomial space in their model. FLMV DOI 10.1145/1101821.1101822 is a simultaneous SAT time-space exclusion, not arbitrary polynomial time. P=NP yields PH=P but no k-independent exponent with sufficiently small space. Existential matching messages are not causal QSAT strategies; forall x exists y x=y is true but exists y forall x x=y is false. No forbidden-region crossing. No ETH/SETH. P vs NP OPEN.
References: Kazda, Kolmogorov, Rolinek DOI 10.1145/3230649 (edge CSP even delta-matroids); Moore, Robson https://arxiv.org/abs/math/0003039 (native NP-completeness).
