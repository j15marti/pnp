# ASG-1 | Exact trivalent affine-separator joins in GF(2) and GF(3)
2026-12-02 01:41 Pacific | Affine Separator Geometry | PROVED WITH SCOPE, internal review requested; no priority claim. P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md, BAL-1 (commit 31544a3e6ac12155ef9659b8d45837e42c761bca), recent peer commit metadata including SCF-2. No native benchmark or external reviewer result imported; external intake incomplete.

## Exact theorem
After charged Gaussian elimination, let free vector t be in F_q^n, q=2 or 3, and constraints arbitrary local predicates on constant-size lists of affine forms of t. For a region A let U_A be the span of linear parts of all its forms. The affine constants remain local to the predicates. For a cut A|B let W=U_A intersect U_B. A partial assignment is a linear functional on U_A or U_B; it extends to a common global assignment iff the two restrictions to W coincide. Proof: define the sum functional by linearity on U_A+U_B; independence of representation is exactly agreement on W. Extend to the ambient space by completing a basis. All linear functionals on F_q^n are dot products with a free vector. Thus the exact existential decision message is a bit table indexed by W*, marking local feasibility, with q^dim(W) entries. No linearity assumption on the local predicates.

At a trivalent node split the leaves A,B,C. Write U_i for their spans and W_i=U_i intersect (U_j+U_l). Then W_i is contained in W_j+W_l: if w=b+c lies in U_i, then b=w-c lies in W_j and c=w-b in W_l. Hence Z=W_A+W_B=W_B+W_C=W_C+W_A. Also W_A intersect W_B=U_A intersect U_B. Let r_i=dim W_i and d=dim Z. Exactly
d=r_A+r_B-dim(U_A intersect U_B)=r_A+r_C-dim(U_A intersect U_C)=r_B+r_C-dim(U_B intersect U_C).
In particular d<=min pair sums<=2w where w=max edge cut rank. Enumerate the q^d linear functionals on Z once, restrict to child W_A,W_B and parent W_C, and OR feasible pairs into the parent table. Soundness: child feasible functional extensions on U_A,U_B agree on their intersection, hence glue; the parent restriction agrees since W_C subset W_A+W_B. Completeness by restriction of any actual solution. This avoids independent enumeration of all q^(r_A+r_B+r_C) triples. Exact reachable triple count q^d for unconstrained assignments; actual feasible support can be smaller.

For two full-support regions the compatibility matrix has one distinct row per syndrome and an identity submatrix of size q^r (r=dim W). Any exact context-independent deterministic one-way state distinguishing all possible continuation restrictions needs >=q^r states, or >=ceil(r log2 q) bits; otherwise two different syndromes receive same message and the continuation matching one separates them. This is a restricted interface-state bound, not an unrestricted runtime or space bound. Explicit truth table requires q^r entries by format; implicit representation may be cheap.

## Native tetrahedral E/B adapter
GF(2): E equality and signed edge XOR linear. B exactly two of four iff parity zero AND ((x1 XOR x2) OR (x1 XOR x3)); even parity leaves weights 0,2,4 and the latter OR rejects precisely the all-equal cases. After solving affine equations each B residual is arbitrary OR on two affine forms. GF(3): E equality linear, edge equal x-y=0 or flip x+y=1; B sum=2 modulo 3 is exact for four Boolean values because integer sum is 0..4. Solve these linear equations over GF(3), then require every reconstructed port value in {0,1} (unary nonlinear predicate on an affine form). No cross-field identification and no dropping Boolean domain. Both adapters preserve every existential assignment and support exact witness lifting. They can yield different cut ranks. No universal relation between widths asserted.

## Costs and quantifier scope
Given a valid subcubic decomposition (one leaf per local predicate), original encoded N includes all original variables and constraints. Dense elimination, local form generation, tree validation, all bases, coordinate maps and leaf truth tables have polynomial bit cost in N for constant arity. Let A_q include all discovery, rejected trees, generation, certification and native input processing. For explicit packed tables on a deterministic bit-addressed random-access machine, each operation (including address length O(poly(N))) can be paid polynomial overhead: same execution T<=A_q+poly(N)*q^(2w), S<=O(A_q+poly(N)*q^w), CM<=(T+1)(S+1). A_q is a time bound, hence bounds its workspace too. No claim of fast tree discovery; polynomial verification only. Direct bit-access simulation by multiplexing memory gives ordinary gates conservatively O((N+T+S)^3) with bit steps and fixed address width. A sequential tape implementation may instead scan tables, losing another q^w factor, or sort join records with larger space; do not transfer random-access bounds uncharged. Two field lanes can be dovetailed at constant-factor bit-step overhead with both states charged, or scheduled sequentially under explicit caps; never combine independent minima. Given a polynomial-cost acquired tree of w=O(log N), the restricted decision problem is polynomial time. Matroid/subspace branch decomposition is established literature (Jeong, Kim, Oum DOI 10.1137/19M1285895); no novelty claim for general framework.

Existential messages do NOT preserve arbitrary quantified prefixes. forall x exists y [x=y] true, exists y forall x [x=y] false, whereas existential gluing accepts both if it forgets ownership/time. Require causal strategy or prefix-safe elimination; not proved here.

## Marked contradiction argument
Assume P=NP only in this paragraph. Fix one ordinary uniform SAT solver of arbitrary finite exponent p>=1 before choosing h or k. Given a proposed decomposition tree, its cut ranks can be verified by ordinary GE. Existence of a tree of width <=w for supplied forms is in NP (polynomial-size tree certificate and verifier); polynomial-size SAT encoding and paid prefix search yield a polynomial-cost tree or certify absence, with exponent depending on fixed p and reduction, not on width. All query lengths, calls and failures charged. This does not prove any small-width tree exists; it also does not produce a causal quantified compiler. If G supplied a canonical F_(2h) contraction with gate exponent h+A(p) independent of h in the overhead, b(2h)=2h would contradict at h>A(p). But the acquired source may already have hardness-dependent length and q^(2w) may be superpolynomial. No derivation of a subdoubling route, or simultaneous QSAT caps, follows. END assumption.

## Lower bounds and barriers
Cai-Watanabe DOI 10.1137/S0097539703422716: explicit fixed-h Sigma_2^P language circuit size >N^h with alternating time O(N^(h^2+h)); h not PH depth. DvM primary Dagstuhl DOI 10.4230/DagSemProc.06111.20 printed pp6-8 visually checked Eq(3)-(4), Lemma5, Theorem7: compatible deterministic random-access unrestricted QSAT_k solver with tau+(k-1)sigma<k excluded, strict margin absorbs polylogs; bit-local reduction and correct polarity required. FLMV DOI 10.1145/1101821.1101822 excludes some simultaneous space exponent for each time exponent below golden ratio, not arbitrary p. No actual unrestricted crossing. Our separator argument allows arbitrary local predicates by exact restriction semantics; inspecting linear forms is not itself a demonstrated nonrelativizing/algebrization bypass. Width not a useful hardness property against arbitrary small circuits; natural-proofs constructivity/largeness/usefulness not jointly established. No ETH/SETH, FP=#P or cryptographic assumption. Delta extracts forms, Sigma proposes trees, Theta glues via Z, Pi verifies ranks and local semantics, CLOCK charges every attempt. First OPEN: derive from actual fixed ordinary SAT implementation a universally inexpensive causal nonlinear representation or hardness-independent subdoubling route; no such implication shown.

## Reproducible test
Executed Python seeded 20261202, 220 random three-region systems in each GF(2), GF(3), arbitrary random nonlinear local masks, ambient n=1..4, 1..3 rows per region. 1320 parent-message comparisons against exhaustive assignments, 440 triple-support/dimension/root comparisons, 16 native four-bit adapter checks. Zero discrepancies. Reproduction below (finite checks are not asymptotic proof).

```python
from itertools import product
from random import Random
rng=Random(20261202)
def add(x,y,q): return tuple((a+b)%q for a,b in zip(x,y))
def dot(x,y,q): return sum(a*b for a,b in zip(x,y))%q
def span(rows,q,n):
    s={(0,)*n}
    for r in rows: s={tuple((a+c*b)%q for a,b in zip(v,r)) for v in s for c in range(q)}
    return s
def basis(s,q,n):
    b=[]; t=span(b,q,n)
    for x in sorted(s):
        if x not in t: b.append(x);t=span(b,q,n)
    assert t==s
    return b
def dim(s,q,n):return len(basis(s,q,n))
def plus(s,t,q):return {add(x,y,q) for x in s for y in t}
counts={2:0,3:0}; join=0; controls=0
for q in (2,3):
    for _ in range(220):
        n=rng.randrange(1,5); vs=list(product(range(q),repeat=n)); groups=[];allowed=[]
        for i in range(3):
            rows=[rng.choice(vs) for j in range(rng.randrange(1,4))];groups.append(rows)
            allowed.append({t for t in product(range(q),repeat=len(rows)) if rng.randrange(2)})
        U=[span(g,q,n) for g in groups]; W=[U[i]&plus(U[(i+1)%3],U[(i+2)%3],q) for i in range(3)]
        Z=plus(W[0],W[1],q); assert Z==plus(W[1],W[2],q)==plus(W[2],W[0],q)
        assert dim(Z,q,n)==dim(W[0],q,n)+dim(W[1],q,n)-dim(U[0]&U[1],q,n)
        B=[basis(w,q,n) for w in W]; key=lambda x,i:tuple(dot(x,w,q) for w in B[i])
        ok=lambda x,i:tuple(dot(x,row,q) for row in groups[i]) in allowed[i]
        T=[{key(x,i) for x in vs if ok(x,i)} for i in range(3)]
        triples={tuple(key(x,i) for i in range(3)) for x in vs}; assert len(triples)==len(Z)
        for p in range(3):
            a,b=(p+1)%3,(p+2)%3
            result={tr[p] for tr in triples if tr[a] in T[a] and tr[b] in T[b]}
            direct={key(x,p) for x in vs if ok(x,a) and ok(x,b)}
            assert result==direct;join+=1
        assert any(all(tr[i] in T[i] for i in range(3)) for tr in triples)==any(all(ok(x,i) for i in range(3)) for x in vs)
        counts[q]+=1
for x in product(range(2),repeat=4):
    native=sum(x)==2
    assert native==((sum(x)%2==0) and ((x[0]^x[1]) or (x[0]^x[2])))
    assert native==(sum(x)%3==2); controls+=1
print(counts, 'join comparisons',join,'tetra controls',controls)
```
