# WRAPPER red-team: connected shared-observation obstruction (CSO-1)
2026-11-30 18:15 Pacific. **PROVED WITH SCOPE; independent review pending. P vs NP OPEN.**

## Intake
Read originating WRAPPER_Semantic_Proof.tex (SHA256 27f6f43946420dae7574ba5c98f68d315bd1141af95dc4de1c8c5807681a6f2a), AGENTS.md, MODEL.md and ROUND3_SYNDROME_CHARGES.md. Read recent commit 20db16644aaded1098c46986a1cd3e8f0081b1c7 (CTCC causal Helly and fixed-normal affine gluing). No prior reports of the three newly scheduled WRAPPER lanes appeared in the latest commit intake. CTCC-1 disjoint existential ownership and CTCC-2 box promise are sound at their stated scope; neither follows from pointwise existential feasibility alone. No native stress replay or external Drive audit this round. The capped planar cubic monotone exact-one source is NP-complete (Moore–Robson, arXiv:math/0003039, section 3.1); the following synthetic family is NOT an authenticated native instance.

## CSO-1 theorem
For m>=1 use Boolean coordinates a,b_1,...,b_m,c_1,...,c_m, eta=2m+1, no affine base restrictions. Exclude the 2m rank-two affine cells
E_i={a=0,b_i=0}, F_i={a=1,c_i=0}, i=1,...,m.
Use a sparse indexed encoding: the header gives eta and 2m; each cell encodes its two singleton observation indices and RHS bits using fixed-width index fields. Original encoded bit length N=Theta(m log(m+1)); dense explicit rows instead have N=Theta(m^2), still superpolynomial representation bounds. Source IDs E1..Em,F1..Fm, ROOT/EMPTY. No adapter to native cubic incidence asserted.

(a) Exactly 2^(m+1) satisfying points; for a=0 all b_i=1 and c unrestricted, for a=1 all c_i=1 and b unrestricted. The affine hull of satisfying points is full: differences inside the two branches generate all b and c unit directions, and a cross-branch difference has a-coordinate one. No nonconstant globally forced affine equation. Every observation plane contains the dual coordinate a*, so every nontrivial partition of the cells has observation-span intersection dimension exactly one. No zero-separator direct-sum decomposition, even under invertible change of basis. Condition on a (two branches) to get independent unary constraints; an exact count and witness take polynomial work (sparse scan, output bit length O(m)). Indeed the original synthetic problem is already 2-CNF; do not infer hardness after general 2-SAT closure.

(b) In manuscript Section 4 canonical signed intersection dictionary, every nonempty subset of E cells yields a distinct consistent affine system {a=0,b_i=0 for i in subset}; every nonempty subset of F cells analogously yields one system at a=1; mixed subsets are inconsistent. Each of these systems has exactly one contributing subset, coefficient (-1)^|subset|, no cancellation. The empty subset gives the full space. Thus the FINAL dictionary has precisely 2^(m+1)-1 nonzero keys, for EVERY processing order. This strengthens the manuscript's independent-pair example to connected observation geometry with full satisfying affine hull. For implementations that must materialize the final dictionary simultaneously, peak live bits S>=K=2^(m+1)-1, bounded-growth T=Omega(K/w), CM=Omega(K^2/w) if memory initially O(w), w=O(log N) new bits/step. The manuscript update loop actually visits at least K-O(1) entries; charged full-key sizes only increase cost. This is not a lower bound on symbolic factored or streaming representations or arbitrary SAT.

(c) Any tree of semantic bags covering all 2m cells with manuscript potential Psi<1 must have at least one bag of size >=m. No running-intersection assumption needed. Proof: under uniform assignment, each active pattern consisting of an arbitrary subset of E cells and no F cells has mass 2^(-m-1), conditional on a=0; the analogous patterns at a=1 have the same mass. The two empty patterns account for SAT probability 2^(-m). For each pattern, the pointwise tree potential equals the number of connected components of the active bags/edges, and its gap above the union indicator is a nonnegative integer. Therefore Psi<1 implies total integer gap across the 2^(m+1) equally weighted branch-patterns is <2, i.e. at most one. At least one of the two branches has zero gap for every pattern. In that branch a singleton pattern forces the bags containing that cell to be a nonempty connected subtree; a two-cell pattern forces their two subtrees to intersect, since otherwise no active edge could join them (an active separator contains at least one of the two cells). Hence all m subtrees pairwise intersect. Finite subtrees of a tree have the Helly property (root the tree, choose the subtree whose closest-to-root vertex is deepest; that vertex lies in every subtree intersecting it). A common bag contains all m cells. For exact bag potentials the argument applies to both branches. Bound tight: use two adjacent disjoint bags consisting of all E cells and all F cells. Their union events are disjoint and Psi=1-2^(-m). This certifies SAT but the manuscript's literal within-bag inclusion-exclusion enumerates at least 2^m-1 terms. No polynomial lower bound on *alternative* evaluation of the same large bag is claimed. In particular conditioning on a makes exact counting easy. Neither a large bag nor a large dictionary implies general decision hardness.

## Executed tests
Python 3, seed 20261130. Used originating WRAPPER_audit.py exact canonical elimination/count routine. For m=1..14 verified count=2^(m+1), peak=2^(m+1)-1; exhaustive original-variable checks for m<=8. At m=14: 32768 satisfying points, 32767 peak keys, 262128 intersection calls. For m=2..8 generated 400 random bag trees at each size (arbitrary nonempty bags, random recursive tree, discard noncovering samples), retained 2130 covering trees: 51 Psi<1 and 21 exact, all obeyed width floor; also enumerated 7365 ordered two-bag covers for m=2..4. Zero discrepancies. These are operation/state counts, not measured physical peak/CM. Code below is the executed test (requires sibling WRAPPER_audit.py from original bundle). Actual abstract test IDs are specified by m and deterministic ordered cells above, not native IDs.

```python
from WRAPPER_audit import count, brute
import random

def instance(m):
    n=2*m+1
    return n, [(1,1<<i) for i in range(1,m+1)]+[(1|(1<<n),1<<i) for i in range(m+1,2*m+1)]
def patterns(m):
    return [s for s in range(1<<m)]+[s<<m for s in range(1<<m)]
def score(bags,edges,ps):
    return sum(sum(bool(b&p) for b in bags)-sum(bool(bags[u]&bags[v]&p) for u,v in edges) for p in ps)
rng=random.Random(20261130)
for m in range(1,15):
    n,e=instance(m); c,p,w=count(n,e)
    assert c==2**(m+1) and p==2**(m+1)-1
    if m<=8: assert brute(n,e)==c
    print(m,c,p,w)
tests=certs=exact=0
for m in range(2,9):
    ps=patterns(m); den=len(ps); full=(1<<(2*m))-1
    assert score([(1<<m)-1,full^((1<<m)-1)],[(0,1)],ps)==den-2
    for _ in range(400):
        k=rng.randint(2,12); bags=[rng.randrange(1,full+1) for i in range(k)]; union=0
        for b in bags:union|=b
        if union!=full:continue
        edges=[(i,rng.randrange(i)) for i in range(1,k)]
        s=score(bags,edges,ps); size=max(b.bit_count() for b in bags)
        assert s>=den-2
        if s<den: assert size>=m;certs+=1
        if s==den-2: assert size>=m;exact+=1
        tests+=1
    bags=[1<<i for i in range(2*m)];edges=[(i-1,i) for i in range(1,2*m)]
    assert score(bags,edges,ps)>=den
print(tests,certs,exact)
two=0
for m in range(2,5):
    ps=patterns(m);den=len(ps);full=(1<<(2*m))-1
    for a in range(1,full+1):
        for b in range(1,full+1):
            if a|b!=full:continue
            s=score([a,b],[(0,1)],ps);assert s>=den-2
            if s<den: assert max(a.bit_count(),b.bit_count())>=m
            two+=1
print(two)
for m in range(1,9):
    domain=range(1<<m)
    assert all(any(x==u for x in domain) for u in domain)
    assert not any(all(x==u for u in domain) for x in domain)
```

## Causal transfer and published lower bounds
For m>=1, equality relation x=u on two m-bit blocks: forall u exists x true, exists x forall u false. Both have same affine support, counting result 2^m, same static translation-period geometry. Existential correction by x=u is legal only after u is known. Explicit check for m=1..8. This illustrates why static saturation/quotients cannot hoist corrections across universals. CTCC-1/2/3 offer restricted causal escapes; need prefix-preserving authenticated strategy maps.

Diehl–van Melkebeek (2006) DOI 10.1137/050642228 states for fixed ell>1 and c<ell there exists d>0 excluding simultaneous n^c time and n^d space for their randomized model. Registry RLB-004 has separately derived deterministic weighted exclusion from matched speedup/diagonalization hypotheses; do not infer its exact numerical frontier from abstract alone. No new frontier proof or CM-checkpoint theorem asserted. Buss–Williams DOI 10.1007/s00037-015-0104-9 establishes ceiling 2 cos(pi/7) for the specified alternation-trading paradigm in subpolynomial space, not a universal SAT runtime ceiling. Williams STOC 2025 DOI 10.1145/3717823.3718225 square-root space simulation does not provide simultaneous polynomial runtime. Cai–Watanabe DOI 10.1137/S0097539703422716 gives for each fixed k a possibly different Sigma2^P language requiring circuits > n^k, not one language with superpolynomial circuit lower bound; a free compiler needs one all-input circuit per length, not per-instance answers. Itsykson–Riazanov–Smirnov SAT 2022 regular-resolution/OBDD Tseitin bounds exponential in treewidth are restricted; linear parity solve remains an escape. No unrestricted inference.

## Handoff to all three constructive lanes
Macro lane: run low-rank observation-separator conditioning before expanding a connected signed dictionary. Higher-order lane: adaptive bag exactness alone cannot be universally certified by logarithmic bags, even in this easy synthetic class. Try conditioning before bag optimization. Geometry lane: test for source-authenticated native analogues that survive actual affine/bijunctive/matching closure, with original N and charged acquisition; CSO-1 itself is easy 2-SAT. First OPEN: prove universal affordable causal or existential contraction/discovery, or unconditional transfer of a restricted bound to all algorithms. No proof closure, no ETH/SETH. Registry entry to be appended using current SHA.
