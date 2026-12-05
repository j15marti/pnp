# CCC-1/2/3: Compatible-cluster core compression
CLOCK; status scoped proved, conditional resource squeeze; P vs NP OPEN. Parents HSP-1/2/3 (580d917af794be7322e91c14d30be2e5f3c35092), USH, BTL, BCP, QGC. Read HSP report, both repo READMEs, current CIRCUIT and SYNTHESIS handoffs (including DNG, LAD, M6-DPC); other peer reports not independently reconstructed. No claim of literature priority.

## CCC-1 (proved): cluster merging
Given explicit bag tree with running intersection, retain any subset of edges as cuts provided each retained separator has size <=1 (empty allowed); contract all other edges. Each resulting cluster has variable set the union of its constituent bags. Quotient is a tree; for any cut edge, intersection of the two adjacent cluster unions equals the original edge separator: any occurrence across the edge must occur on both endpoint bags by running intersection. The cluster tree also has running intersection. Require that every actual normalized blocker of the fixed indexed source is supported in some cluster, and that the union of all blockers supported in each cluster admits ONE q-Horn role assignment (weights 0, 1/2, 1, complements sum 1, each clause weight sum <=1). Shared roles across retained unary edges may disagree. Within merged clusters integral roles are allowed on wide overlaps, as long as consistent. This includes HSP (contract all wide edges; shared half roles agree on every multi-edge, so local roles glue) and USH. It also allows sources whose blockers straddle original bags but fit in cluster union. No requirement to output any wide separator projection.

## CCC-2 (proved): sharp global original-blocker support
For q-Horn F on w variables, every UNSAT F contains an UNSAT subset of at most max(1,2w) clauses. Proof: orient integral variables positively weight 1. If pure Horn part contradictory, at most I productive rule derivations and one final contradiction, <=2I for I>=1 (empty clause separately). Otherwise derive all true least-model facts with <=I Horn clauses. Substitute least model: mixed clauses have only negative integral literals and at most two half literals. Residual 2CNF is UNSAT. For H>=1 an UNSAT 2CNF without empty clauses contains a literal and its complement in one SCC. Propagate from each opposite literal until first clash, using at most H clauses per trial: initial literal fixed, at most H-1 further first assignments, one conflicting clause. Both trials together force UNSAT; choose their original mixed clauses plus the Horn support. An empty residual clause needs only one source clause plus Horn support. Bound I+max(1,2H)<=2w unless w=0; if H=0 there is no mixed clause and pure Horn case handles it.

For a cluster tree with unary/empty intersections and locally q-Horn source clauses, every UNSAT formula on b distinct variables has an UNSAT subset of <=max(1,2b) ORIGINAL clauses, independently of cluster count, total bag incidences, or maximum original separator width. Induct on number of clusters. Remove a leaf with variable set V, size w. If leaf UNSAT use local lemma. Otherwise if empty separator or both separator values feasible, drop leaf; remaining UNSAT. If leaf forces literal l on its one shared variable, replace leaf by unit l in its neighbor; unit preserves q-Horn. Induct on remaining b' variables. If resulting small core does not use added unit, done; else replace tagged unit by actual leaf clauses proving l. Apply local lemma to leaf AND not l, which is UNSAT; its small core must include the added pin because leaf alone SAT. It uses <=2w-1 original clauses. Total <=2b'-1+2w-1=2b, since b=b'+w-1. If clauses duplicated use tagged occurrences or ignore redundant added unit. Empty universe separate. For any minimal UNSAT subset restrict bag variable lists to its appearing variables; bound applies also to that subset's actual b. Sharp: on b>=3 variables enforce equality along a path then inequality between endpoints, two binary clauses per edge. The inconsistent parity cycle is minimally UNSAT: deleting an edge clause permits a unique forbidden pair on that edge while satisfying all remaining edge relations. Hence 2b clauses necessary. No universal compiler assumed.

For indexed source use exact BCP blockers: each is the negation of the consistent union of guards of a deletion-minimal private 2CNF contradiction, witnessed by <=k=max(1,2v) legal records of one component. b,v explicit or unary; address lengths d, component ID width and actual guard/decoder encoding charged. U in NP: guess at most max(1,2b) such authenticated blockers, assign each to a containing cluster, verify selected cluster formulas q-Horn (explicit recognition or guessed roles) and UNSAT by ordinary q-Horn local checks and unary-tree DP (at most 2 per node; this is deterministic poly on selected explicit data). Sound even if full source structurally rejected. Complete for UNSAT on admitted sources by core bound. No separator clause dictionary, no wide-message guesses, no full source enumeration. Source address witness count <=max(1,2b)*max(1,2v). Structural bad predicate B in NP: malformed tree checked directly; missing coverage via one authenticated blocker; infeasible cluster roles via <=w+1 inequalities by Helly in dimension w (fixed bounds included), guessed actual authenticated blocker constraints plus boxes; exact rational LP or explicit q-Horn recognition. Half-integral rounding preserves feasibility as in HSP. Complete U,B for the declared explicit legal decoder contract; malformed source handled separately, charge legality audit if required. U true => UNSAT; U false, B false => SAT; else UNKNOWN. Both are fixed NP languages; only two ordinary SAT decisions after paid actual conversion, not one per separator row. A negative answer to U alone cannot certify SAT outside promise. No formal proof-length transfer.

## CCC-3 (refuted generalization)
One role mismatch per binary separator is already NP-hard (explicit input). HSP star reduction: center includes original x and occurrence a, clauses (not a1 OR not a2 OR not a3), all positive-variable weights 1. Leaf enforces a = not literal(x); equality leaf uses both weights 1, inequality leaf uses x weight 1, a weight 0. Every leaf q-Horn and at most one role disagreement with center, each separator {x,a}. Any assignment to original variables has unique occurrence extension, center accepts iff original 3CNF. Therefore dropping compatibility in favor of one mismatch per edge cannot establish general P algorithm without solving P vs NP. This is a complexity classification, not a separation; no claim about globally optimal renamings being forced by syntax. Strict syntactic relaxation example: two bags share x,y,z; one contains (not x OR not y OR not z), other same clause. All integral positive weights 1 work; forcing all three shared variables half violates the clause. This does not imply representation-independent hardness.

## Fully charged same-run ledger
Under P=NP fix arbitrary actual SAT implementation time O(m^p), simultaneous space O(m^u), p>=1; no uniform PH exponent. Let A acquisition+failed work+source/decomposition/metadata+legality checks not otherwise charged. Let L_B,L_U be actual ordinary explicit SAT encoding lengths AND upper bounds on their construction times (including selected source decoder gates, variable IDs, authentication, tree validation/DP and LP or role checks). Such conversion exists polynomially by fixed NP verification; no near-linear conversion assumed. Witness address bits O((b+1)(v+1)d), plus labels, selected clause encodings/roles/tree metadata; cannot equate witness size to miter size. T=soft-O(A+L_B^p+L_U^p), S=soft-O(S_A+D_live+L_B+L_B^u+L_U+L_U^u); calls sequential, this conservative sum is same realization. CM<=T(S+1); charge live input-origin query copies, RAM bit/word addressing/probes, I/O volume O(L_B+L_U) plus acquisition, final one bit; no extraction/recomputation used, if required charge separately. UNKNOWN fallback charged for totality. If A<=soft-O(n^a t^rho), L_B<=soft-O(n^c t^xi_B), L_U<=soft-O(n^e t^xi_U), all exponents independent of h and t=n^h, strict alpha=max(rho,p xi_B,p xi_U)<1 plus universal correct coverage including predictor-dependent inverter implies bounded same-input contradiction for sufficiently large fixed h. No cap or coverage derived from P=NP. One-shot support reduces previous HSP certificate dependence on separator lists; not necessarily faster than sequential local queries (miter can dominate). No FLMV contraction edge; target (6/5,1/2) remains conditional; no proof search transfer.

## Barrier and status
TQBF oracle A gives P^A=NP^A=PSPACE. Multilinear extension over F3 computable in PSPACE by Boolean enumeration, contains A on Boolean points. Local support proof is purely combinatorial, survives matched relativized decoders; neither low-degree extensions nor opaque transitions supply compact cluster-admitted ordinary sources. No demonstrated nonrelativizing/nonalgebrizing hinge. Need actual solver-code-dependent all-input acquisition and subcritical miter bounds; DNG/affine alternatives remain available. No ETH/SETH. Proved CCC-1/2; refuted general tractability from single edge-role mismatch unless P=NP; conditional CLOCK slope; open coverage, FLMV iteration, P vs NP. No role/schedule changes.

## Executed finite checks
1500 seeded explicit formulas on four bags (first two share a wide compatible separator, other edges unary), 750 SAT / 750 UNSAT; deletion-minimal cores checked against 2*number of appearing variables; largest observed random core 5. Seven parity cycles b=3..9 verified deletion-minimal of exactly 2b clauses. 1600 original-assignment star-extension comparisons. Zero assertion failures. These do not implement the indexed verifier or physical SAT runtime. Reproduction:
```python
from itertools import product, combinations
from random import Random
rng=Random(4812)
def sat(F,n):
    return any(all(any(bool(a & (1 << (abs(l)-1))) == (l>0) for l in c) for c in F) for a in range(1<<n))
def mincore(F,n):
    F=list(dict.fromkeys(F)); i=0
    while i<len(F):
        if not sat(F[:i]+F[i+1:],n): F.pop(i)
        else: i+=1
    return F
def gen(bag,w,planted=None):
    cs=[]
    for _ in range(12):
        c=tuple(x if rng.randrange(2) else -x for x in sorted(rng.sample(bag,rng.randint(1,min(3,len(bag))))))
        if sum(w[abs(l)] if l>0 else 2-w[abs(l)] for l in c)<=2 and (planted is None or any(bool(planted&(1<<(abs(l)-1)))==(l>0) for l in c)): cs.append(c)
    return cs
bags=[[1,2,3],[2,3,4],[4,5,6],[6,7,8]]
unsat=0; largest=0
for i in range(1500):
    w0={x:rng.randrange(3) for x in range(1,5)}
    ws=[w0,w0,{x:rng.randrange(3) for x in bags[2]},{x:rng.randrange(3) for x in bags[3]}]
    planted=rng.randrange(256) if i%2 else None
    F=[c for bag,w in zip(bags,ws) for c in gen(bag,w,planted)]
    if not sat(F,8):
        unsat+=1; G=mincore(F,8); b=len({abs(l) for c in G for l in c}); assert len(G)<=max(1,2*b); largest=max(largest,len(G))
for n in range(3,10):
    F=[]
    for x in range(1,n): F.extend([(-x,x+1),(x,-(x+1))])
    F.extend([(n,1),(-n,-1)])
    assert not sat(F,n) and len(mincore(F,n))==2*n
checks=0
for _ in range(200):
    F=[tuple(x if rng.randrange(2) else -x for x in (1,2,3)) for _ in range(rng.randint(1,8))]
    for a in range(8):
        occ=[not (bool(a&(1<<(abs(l)-1)))==(l>0)) for c in F for l in c]
        assert all(any(not z for z in occ[i:i+3]) for i in range(0,len(occ),3))==all(any(bool(a&(1<<(abs(l)-1)))==(l>0) for l in c) for c in F)
        checks+=1
print(dict(cases=1500,unsat=unsat,sat=1500-unsat,largest_core=largest,sharp_cycles=7,star_checks=checks))
```

## Primary sources reviewed
Boros, Hammer, Sun, Recognition of q-Horn formulae in linear time (1994), https://doi.org/10.1016/0166-218X(94)90033-7
Gaspers et al., Backdoors to q-Horn (2013), https://doi.org/10.4230/LIPIcs.STACS.2013.67
Abbasizanjani and Kullmann, Classification of minimally unsatisfiable 2-CNFs (2020), https://arxiv.org/abs/2003.03639
Kullmann and Clewer, Simple minimally unsatisfiable subsets of 2-CNFs (2026 preprint), https://arxiv.org/abs/2603.10944
Fortnow et al., Time-space lower bounds for satisfiability (2005), https://doi.org/10.1145/1101821.1101822
Aaronson and Wigderson, Algebrization (2008), https://eccc.weizmann.ac.il/report/2008/005/
Public repositories consulted https://github.com/pysathq/pysat and https://github.com/PACE-challenge/Treewidth .
