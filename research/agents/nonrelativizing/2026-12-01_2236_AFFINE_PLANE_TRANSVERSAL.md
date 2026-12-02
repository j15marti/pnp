# APT-1 | Affine plane transversal, exact branch closure and cover obstruction
2026-12-01 22:36 Pacific | Affine Separator Geometry | PROVED WITH SCOPE, independent review requested. P vs NP OPEN.
Read AGENTS.md, research/coordination/CURRENT_HANDOFF.md, IRS-1 (a9b348e961f503233d276e9ec5012032ccbd2fe7), revised alternation manuscript lines 1-90, recent peer commit metadata. Attempt to fetch CTCC16-18 commit details failed; external reviewer intake incomplete. No native benchmark replay or claim of an unrestricted lower bound. All examples are algebraic residuals, not asserted to be native simple 4-regular signed graphs.

## 1. Exact Boolean algebra
For four Boolean ports (x0,x1,x2,x3), B (integer sum=2) iff XOR of all four is zero AND (x0 XOR x1,x0 XOR x2) != (0,0). Indeed under parity, equality of the first three forces equality of the fourth; the only forbidden even patterns are all zero/all one. Also B iff sum=2 modulo 3 on the BOOLEAN domain (integer sums 0..4). GF(3) elimination on unrestricted ternary variables is not an exact decision rule for this Boolean domain.
Combine E equalities, edge XOR signs, B parity, and supplied guards by ordinary GF(2) elimination. Reject inconsistent linear constraints. Parametrize affine solution space as x=x0+Az. Every remaining B forbids one pair of affine-character values: (a*z,b*z)!=(c,d). A contradictory forbidden pair is vacuous; a consistent rank-zero forbidden pair is UNSAT; rank-one forbidden pair reduces to a single affine equality by negating its forbidden value. Can process rank 0/1 during each final branch; no assumed free closure.

## 2. Transversal closure theorem
For each genuine rank-two constraint let W_i=span(a_i,b_i) in the dual space over GF(2). If a subspace U meets every W_i nontrivially, then assigning the values of a basis of U leaves every forbidden pair with quotient rank <=1. For each branch, check inconsistent/constant pairs, translate the remaining rank-one exclusions into affine equalities, solve the joint system by Gaussian elimination, and lift a witness. Exact iff any branch consistent; not a local-only feasibility test.
An efficiently discoverable U: start empty; scan rank-two pairs; select W_i only if W_i intersects current U trivially, then extend U by its two rows. Let t be the number selected. At end dim U=2t and every W_i intersects U. The selected pairs form a basis of U (by direct sums); each selected forbidden pair rules out one of four assignments to its own two coordinates. Enumerate only 3^t admissible joint assignments rather than 4^t. After fixing them all, perform the above exact affine closure, even as new linear equations arise. No duplicate or inconsistent basis assignment can be counted as a free solver output.
Given a supplied hitting subspace of rank r, the alternative 2^r branch algorithm includes acquisition/validation and is not automatically cheaper. In particular t<=c log_3 N gives polynomial time for fixed c, but need not hold universally.

## 3. Exact minimum separator is vertex cover
For any simple graph H on n vertices, take W_uv=span(e_u,e_v) for every edge. Define r*=min dim U such that U intersects all W_uv nontrivially. Then r*=minimum vertex cover size of H.
Upper: coordinate span of a vertex cover. Lower: choose r linearly independent coordinate columns of a basis matrix of U. Restriction to those r coordinates is injective on U. Each nonzero vector in U supported on an edge must have a nonzero coordinate in the chosen set, so that set covers every edge. Thus arbitrary nonlinear discovery of a linear separator cannot beat vertex cover in this instance class. Computing optimal rank is NP-hard by the standard vertex cover reduction, but the associated constraints (z_u,z_v)!=(0,0) are all satisfied by all ones. This is a falsifier of necessity of small affine separator rank for inexpensive DECISION, not a decision lower bound. A matching of t edges has r*=t even though greedy selects t planes, and an all-ones decision/witness is trivial. Complete graph has r*=n-1. Scope: explicit algebraic residuals only.

## 4. Flat-cover obstruction with shared phase
For independent pairs (a_i,b_i), i=1..t, and one common bit z, impose B on (z,z+a_i,z+b_i,z+a_i+b_i) (addition GF2). All B parity constraints are automatic; B iff pair nonzero. These affine expressions share z syntactically; this is not a claim about native degree-four graph realizability. Solution set S=GF2 x (GF2^2 minus {00})^t has 2*3^t elements. Every affine flat contained in S projects to an affine subset of each 3-element factor, which has size at most 2; z contributes at most 2. Hence each flat covers <=2^(t+1) points, and any exact union of affine flats requires >=(3/2)^t flats even with overlap. Conversely choose uniformly one of the three two-point affine lines inside each nonzero factor, take product and free z; a point is covered with probability (2/3)^t. By union bound O(t*(3/2)^t) such flats suffice (existence only; acquisition not claimed cheap). Thus the exponential base is tight up to polynomial factors. The decision is trivial, e.g. a_i=1,b_i=0. A factored representation also is small. This disproves any universal requirement of polynomial explicit affine-flat covers even for easy Boolean decisions. Not a lower bound on DAGs, arbitrary gates, time, space or SAT.

## 5. Fully charged implementation
N is original explicit binary encoding length; counts of variables and constraints <=O(N), unused variables stripped. Use dense GF2 matrices, O(N^2) bits plus indices and branch stack, serial depth-first branches, full input and transformation checks, including source map/lifting and failed branches. In bit-addressed RAM with logarithmic address cost, naive elimination and row reductions take tilde O(N^3) work initially and per branch (rank-zero/one tests folded into branch). Conservative multitape bit implementation scanning dense matrices for accesses: T<=tilde O(3^t N^5), S<=tilde O(N^2), CM<=(T+1)S<=tilde O(3^t N^7). All discovery, routing among kernels, copying, decode, addressing, bit operations and failed candidates are included in this serial implementation. No SAT queries needed. Standard fixed multitape computation-to-circuit simulation gives conservative O((T+N)^2) ordinary gates for a clock-capped uniform implementation; hence tilde O(9^t N^10) with a fixed per-length cap on t (abort beyond cap; not an unrestricted solver). No independent minima.
Delta extracts linear rows and exact source map, Sigma finds direct-sum planes, Theta maintains basis and branch state, Pi checks joint residual equations and lifts, G performs rank contraction; CLOCK charges complete branches. A branch fixes two independent observations at a time; no claim of multiplicative decrease of unresolved semantic complexity. Quantified prefix caveat: these are existential residuals or residuals after legal fixed histories; moving mixed-prefix observations to the initial existential block is invalid, e.g. forall u exists v (u=v) differs from exists v forall u (u=v).

## 6. Marked contradiction attempt
ASSUME P=NP and fix one arbitrary uniform ordinary SAT algorithm with T_sat(Q)=O(Q^p), p finite >=1. Separator-existence rank<=r has a polynomial-size NP certificate (basis vectors and nonzero combination in each plane, or intersections tested by elimination). A single fixed polynomial reduction, and polynomially many paid binary-search and prefix-extension SAT calls, acquire an optimal basis in N^C(p) time/space, for some fixed C(p); query volume, decoding and all failures charged. But the graph example forces optimal rank n-1 for a complete graph, and rank t on a matching of t disjoint edges. With explicit binary endpoint encoding N=O(t log(t+2)) for the matching, t is superlogarithmic in N. Thus even optimal paid discovery does not force a logarithmic separator or cheap flat cover; the marked assumption does not establish the desired universal contraction. The example also demonstrates that forcing enumeration is invalid: alternative decision paths can bypass it. End marked assumption.
Cai-Watanabe https://doi.org/10.1137/S0097539703422716 verified abstract: each fixed hardness h has Sigma_2^P language with circuit size >N^h and alternating time O(N^(h^2+h)); no common h-independent exponent. DvM https://doi.org/10.4230/DagSemProc.06111.20 primary pp7-9 visually checked Eq(3)-(4), Lemma5 and Theorem7, including virtual bit-local reduction and last polarity: deterministic QSAT_k simultaneous exclusion tau+(k-1)sigma<k for fixed k>=2 in compatible model. FLMV https://doi.org/10.1145/1101821.1101822 abstract checked: c<golden ratio and corresponding positive d, deterministic random-access exclusion. This affine solver uses quadratic workspace and restricted matrices, no entry into those regions. k distinct from h and from t. No common circuit exponent, no b(2h)<=b(h)+O_p(1) established.
The linear/Boolean identities exploit explicit constraints, but do not give a nonrelativizing solver-dependent contraction. No natural-proofs largeness/usefulness claim or cryptographic premise; no algebrization bypass from GF3 identities. No ETH/SETH or FP=#P.
First OPEN: derive from actual fixed-p ordinary solver structure a universally available, causally valid, decision-specific exit or an alternative semantic representation of bounded joint charged exponent, including those high-transversal residuals. IRS-1 can verify a committed route cheaply but cannot establish its existence. Actual unrestricted forbidden-region entry: none.

## 7. Reproducible checks
Executed exhaustive 24,158 subsets of up to 4 rank-two exclusions on 3 variables (24,053 SAT, 105 UNSAT); 3,000 seeded random cases on 2..8 variables (1,248 SAT, 1,752 UNSAT); 16 B truth-table rows; 72 graph/subspace transversal comparisons across 3 and 4 vertices. Zero discrepancies. Python reproducer below (run with Python 3.10+):
```python
from itertools import combinations, product
from random import Random
def red(v,b,R):
    for i,(u,c) in sorted(R.items(),reverse=True):
        if (v>>i)&1: v^=u; b^=c
    return v,b
def add(R,v,b):
    v,b=red(v,b,R)
    if not v: return b==0
    R[v.bit_length()-1]=(v,b); return True
def solve(cs):
    U={}; sel=[]
    for a,b,c,d in cs:
        ar,_=red(a,0,U); br,_=red(b,0,U)
        if ar and br and ar!=br:
            sel.append((a,b,c,d)); assert add(U,a,0) and add(U,b,0)
    choices=[[(v,w) for v,w in product(range(2),repeat=2) if (v,w)!=(c,d)] for a,b,c,d in sel]
    for vals in product(*choices):
        R={}
        for (a,b,c,d),(v,w) in zip(sel,vals):
            assert add(R,a,v) and add(R,b,w)
        good=True
        for a,b,c,d in cs:
            ar,cr=red(a,c,R); br,dr=red(b,d,R)
            if (not ar and cr) or (not br and dr): continue
            if ar and br:
                assert ar==br
                if cr!=dr: continue
            if not ar and not br: good=False; break
            good=add(R,ar,cr^1) if ar else add(R,br,dr^1)
            if not good: break
        if good: return True
    return False
def brute(n,cs):
    return any(all((((a&x).bit_count()&1),((b&x).bit_count()&1))!=(c,d) for a,b,c,d in cs) for x in range(1<<n))
planes={tuple(sorted((a,b,a^b))) for a,b in combinations(range(1,8),2)}
C=[(a,b,c,d) for a,b,_ in sorted(planes) for c,d in product(range(2),repeat=2)]
count=yes=0
for size in range(5):
    for cs in combinations(C,size):
        s=solve(cs); assert s==brute(3,cs); count+=1; yes+=s
print(count,yes,count-yes)
r=Random(20261201); yes=0
for _ in range(3000):
    n=r.randint(2,8); cs=[]
    for i in range(r.randint(0,35)):
        a,b=r.sample(range(1,1<<n),2); cs.append((a,b,r.randrange(2),r.randrange(2)))
    s=solve(cs); assert s==brute(n,cs); yes+=s
print(3000,yes,3000-yes)
for x in product(range(2),repeat=4):
    assert (sum(x)==2)==((sum(x)%2==0) and bool((x[0]^x[1]) or (x[0]^x[2])))
    assert (sum(x)==2)==(sum(x)%3==2)
for n in (3,4):
    edges=list(combinations(range(n),2)); spaces={frozenset([0])}
    for a in range(1,1<<n):
        spaces |= {s|frozenset(x^a for x in s) for s in spaces}
    for mask in range(1<<len(edges)):
        E=[(i,j) for z,(i,j) in enumerate(edges) if mask>>z&1]
        tau=min(c.bit_count() for c in range(1<<n) if all(c&((1<<i)|(1<<j)) for i,j in E))
        rank=min(len(s).bit_length()-1 for s in spaces if all(any(v in s for v in (1<<i,1<<j,(1<<i)|(1<<j))) for i,j in E))
        assert rank==tau
    print(n,len(spaces),1<<len(edges))
```
Registry candidate RLB-APT-FLAT-COVER: >=(3/2)^t affine flats for exact explicit union of the product residual; input encoded N polynomial in t (sparse encoding O(t log t)), no unrestricted decision transfer. RLB-APT-TRANSVERSAL: optimum hitting rank equals vertex cover on coordinate edge planes; scoped rank lower bound, not runtime. Report in role-owned log and bus per current directive; shared registry pending coordinator deduplication, not edited by this run. P vs NP OPEN.
