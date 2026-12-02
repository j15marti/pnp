# ASPQ-1: suffix period saturation, rank-optimal deletion and mixed-field obstruction
2026-12-01 Pacific | Affine Separator Geometry | PROVED WITH SCOPE / COMPUTATIONAL | P vs NP OPEN. Independent review requested.

## Intake
Read AGENTS.md (blob 1f921b4eac731793d1caec06f91ecd0f18a87937), research/coordination/CURRENT_HANDOFF.md (f9eb1a35f78fb6170b6d23029fd30f47a1064519), ASR-1/2 (commit e097df99c6a5d32fc20bf84f8bafc808e7e82f93), PQC-1/2, and Shared Wheels prefix-safe affine quotient commit d60a129cdf7d655a9965f1d30fd03abe4d854d8d. The latter provides a 2^d table method and low-space rank acquisition; this note adds context-independent *optimal deletion* of quantified directions, a table-free replay with polylog workspace for dense explicit matrices of logarithmic rank, and a mixed-field polarity obstruction. No native corpus or external reviewer replay claimed. N is original encoded bits, n original hard-language input length, k PH block count, h circuit hardness. No free representation acquisition.

## 1. General finite abelian group lemma
Let A be a finite abelian group (additive), and H:A->{0,1} any terminal predicate, possibly nonlinear. A Boolean move with direction a acts on H by E_a H(y)=H(y) OR H(y+a), U_a H(y)=H(y) AND H(y+a). Compose operators in original prefix order, applying the innermost first. Every translation period of H remains a period after either operator. If a is already a period, either operator is identity. More generally a same-polarity block has attainable sum set B={sum a_i x_i:x_i in {0,1}}. Its output is OR or AND over y+B. Every element of the stabilizer {v:B+v=B} becomes a period. Existing periods P may be quotiented before computing B. No switching quantifier order across distinct polarities. These are pointwise Boolean identities for all boundary states, not an oracle speedup.

## 2. GF(2) rank-optimal exact deletion
For A=GF(2)^D, E_a H and U_a H both have a as a period because shifting by a interchanges the two alternatives. Therefore after every suffix the span of its directions is contained in the period group. Scan columns of A (the matrix is denoted M below) right-to-left; retain a column iff it is independent of retained later columns, otherwise erase its quantifier. This preserves every boundary value for every nonlinear H: at each erased column, the already evaluated suffix is invariant under its direction. Induction proves equality of the entire Boolean functions. Exactly r=rank(M) moves remain, with original relative order and polarities. This proof concerns truth/continuation, not counts or enumeration of every strategy history.

Optimality in the context-independent deletion model: any fixed retained subsequence whose span W' is a proper subspace of W=im(M) fails for some terminal H and boundary y. Choose a linear functional l vanishing on W' but not W. For H=l the retained game leaves H unchanged, since all its shifts are periods. The full game output is invariant under W, so cannot equal l as a function of y. Hence any subsequence preserving *all* terminal predicates and all boundary values has >=r columns. The greedy method attains this bound. This is a representation lower bound, not a lower bound for decision on a fixed H or for general symbolic transformations.

## 3. Charged streaming implementation (dense explicit source)
Input: read-only binary explicit D-by-m dense matrix M, D-bit offset b, quantifier prefix of m Boolean moves, terminal conjunction of row equality tests (or a predicate with separately charged virtual-syndrome evaluation time t_H and space s_H). N includes all matrix bits, dimensions, indices, prefix, offset, and terminal representation; Dm<=N, D,m<=N. Rank cutoff R=O(log N) fixed in advance. Access to a matrix bit uses charged O(polylog N) random-access bit work and log N address bits in the read-only random-access model; do not claim same exponent for sequential tape access.

Maintain IDs of retained columns and a set of pivot row IDs with invertible square submatrix. For a new column solve its restricted system on these rows with O(R^2) scratch bits, and scan all D rows to test the resulting combination. On a mismatch add that row and column: the enlarged square matrix is invertible by nonzero Schur complement. If rank would exceed R decline. This is exact reverse greedy acquisition, not guessed basis. Time soft-O(N) for logarithmic R and dense layout (all mD entries, up to R per comparison, plus m poly(R,log N)). Space O((R+1)log N+R^2) bits. Every rejected dependency test and address charged. Then depth-first evaluate the reduced quantified game with at most 2^r leaves, keeping r assignment bits and DFS flags. At a leaf stream each syndrome bit b_j+sum_i M[j,i]x_i via retained column indices. For row-test conjunction this costs soft-O(D(r+1)) and polylog workspace; for general H add actual t_H,s_H including recomputation of queried syndrome bits. Safe joint row-test bounds are T=soft-O(N + D(r+1)2^r) <= soft-O(N 2^r), S=O((r+1)log N+r^2+log N) when admitted, CM<=(T+1)S. No 2^r truth table retained. In a capped run even the failed acquisition is charged with the same rank cap, and decline is not an answer. Routing to other kernels retains original input and adds all subsequent costs. Conservative ordinary circuit simulation of this bit algorithm uses O(T*(N+S+polylog(T+N))) gates (multiplex explicit input/workspace for each charged random access, fixed bounded fan-in, counters and bit updates); alternatively use direct circuit bound below. The streaming improvement is scoped to dense explicit layout; no low-space conversion of arbitrary CNF into a low-rank representation assumed.

## 4. GF(3) and tetrahedral compatibility: block saturation, not rank deletion
For a nonzero a in GF(3)^D, two Boolean columns a,a or a,-a of the SAME polarity have attainable sum set {0,a,2a} and create the full line as period. For a same-polarity block, disjoint full-line batches generate their subgroup: the sum of a subset stable under a line with any other set stays stable under that line. Existing suffix periods may be quotiented. More generally in GF(2)^d2 x GF(3)^d3 a repeated direction of order o in {2,3,6} saturates its cyclic subgroup with o-1 copies of the same direction and polarity. This sufficient syntactic certificate uses only exact small-field arithmetic, not free sumset enumeration. A single GF(3) Boolean choice is NOT a full field choice.

Falsifier of naive rank-only extension: on a 3-cycle take H=indicator{0}. U_a E_a H is indicator{-a}, so t repetitions of the pair yield indicator{-t a}, never invariant under a. This is a rank-one alternating suffix of arbitrary length; a repeated direction cannot simply be erased by the GF(2) rule. The example has a trivial symbolic rotation shortcut, so no general lower bound on algorithm cost or on mixed-field representation size. Exact Boolean 1-in-3 is sum=1 mod 3 on three Boolean variables; exact 2-in-4 is sum=2 mod 3 on four Boolean variables. GF(2) equality/XOR edge constraints and these GF(3) rows can be combined in a direct-product syndrome, with terminal conjunction or other exact Boolean H. This algebraic encoding does not ensure low rank, full-line batches, or safe cross-polarity substitutions. No tetrahedral-to-full-QSAT adapter assumed. Use explicit source check before routing.

## 5. Kannan and time-space tests
Kannan gives, for each fixed h, L_h in Sigma_2^P intersect Pi_2^P not in SIZE(O(n^h)). Consider a family where the direction matrix and prefix are FIXED per input length n, and the game for language input x is Q_u H(x,b(x)+M u); offset circuit has B gates and terminal circuit has g gates, D syndrome bits. Direct rank reduction and unrolling the resulting tree gives C(L_h|n)<=O(B+2^r(g+D+1)): compute b once, hardwire each leaf's offset, evaluate H at each leaf, then OR/AND tree. This bound includes all decoder gates; fixed matrix may be hardwired only in this nonuniform statement, not for uniform time. With r<=gamma_h log2 n and B<=n^(a_h+o(1)), g+D+1<=n^(v_h+o(1)), necessity max(a_h,gamma_h+v_h)>=h for asymptotic caps on the hard family. If the matrix depends on x, this direct bound does not apply without paid selection/compilation.

For the dense row-test streaming evaluator on all admitted inputs r<=gamma log2 N, T<=N^(1+gamma+o(1)), S=N^o(1), CM<=N^(1+gamma+o(1)); for example gamma=1, k=4 gives exponent 2<4 with subpoly space. This is only a restricted numerical crossing. Diehl/van Melkebeek (2006) excludes full QSAT_k in their random-access model for any c<k and some d(k,c)>0, simultaneous T=O(N^c), S=O(N^d). FLMV (2005) excludes full SAT for c<golden ratio with corresponding small space. Neither implies a contradiction for this restricted fragment. Any source adapter, failed admissions, and input-dependent selection must be charged against original N in the compatible model; no independently minimized time and space. No actual unrestricted forbidden-region entry.

Marked contradiction argument ONLY: Assume P=NP with one arbitrary fixed uniform SAT solver time O(M^p). If this implied fixed-direction representations of the actual Kannan L_h with max(a_h,gamma_h+v_h)=o(h), a contradiction would follow for large fixed h. Or if it gave an all-input full-QSAT_k structural adapter and decision network with charged c_k<k and sufficiently small simultaneous workspace, DvM would exclude it. Neither implication is proved. The affine-only identities don't use SAT at all, and SAT collapse gives no automatic low rank; explicit identity observation matrices and AND terminal have full rank even though decision can be easy. Source exponent is not circuit hardness; if using an expanded source N=n^(a+o(1)), charge that factor in the exponent. No b(2h)<=b(h)+O(1) derived.

## 6. K4 admission, barriers and first OPEN
Delta/CLOCK maintain capped reverse basis and route ledger; G checks exact column relations and same-polarity line saturation; Sigma/Pi perform original-polarity evaluation of retained moves; Theta can stream the leaf syndrome. All failed admission and subsequent routes count. No positive claim that network coverage is universal. The identities are valid for arbitrary terminal truth tables (including oracles), so they do not supply a nonrelativizing bridge. Arithmetic over GF(2)/GF(3) alone does not overcome algebrization; no theorem relating ordinary SAT to compact mixed-field quotient acquisition on all hard computations. No large constructive useful truth-table property against all small circuits, no natural-proofs escape claimed. First OPEN: from arbitrary fixed p derive paid all-input, causally safe semantic observation contraction OR complementary bounded-horizon symbolic escape whose exponent is sublinear in h, or gives simultaneous low-space c_k<k for full QSAT_k. Proposed registry tag RLB-ASPQ-RANK-DELETION (context-independent subsequence, >=rank columns; GF3 rank-only rule falsified). Shared registry not modified in this role-owned-only run; bus handoff requests coordinator review. No ETH/SETH/FP=#P.

## 7. Reproducible finite check (executed)
GF2: 74,896 truth-table comparisons, 268,336 period checks; GF3: 16,384 same-polarity line checks and 60 alternating singleton checks, zero assertion failures. These use small truth tables as independent reference, not a physical resource trace. Python 3, no dependencies:
```python
from itertools import product
def op(t,a,q,d):
    s=sum(((t>>(i^a))&1)<<i for i in range(1<<d))
    return t|s if q else t&s
def evaluate(t,seq,d):
    for a,q in reversed(seq):t=op(t,a,q,d)
    return t
def reduce_seq(seq):
    span={0}; kept=[]
    for a,q in reversed(seq):
        if a not in span:
            kept.append((a,q));span|={x^a for x in span}
    return kept[::-1],span
cases=checks=0
for m in range(5):
    for seq in product(product(range(4),range(2)),repeat=m):
        kept,span=reduce_seq(seq)
        assert len(span)==2**len(kept)
        for t in range(16):
            v=evaluate(t,seq,2); assert v==evaluate(t,kept,2)
            for a in span: assert op(v,a,1,2)==v
            cases+=1;checks+=len(span)
print(cases,checks)
points=list(product(range(3),repeat=2));idx={v:i for i,v in enumerate(points)}
def shift(t,a):
    return sum(((t>>idx[tuple((x+y)%3 for x,y in zip(v,a))])&1)<<i for i,v in enumerate(points))
def op3(t,a,q):
    s=shift(t,a);return t|s if q else t&s
c=0
for a in points[1:]:
    for b in (a,tuple((-x)%3 for x in a)):
        for q in (0,1):
            for t in range(512):
                v=op3(op3(t,b,q),a,q);assert shift(v,a)==v
                c+=1
print(c)
v=1
for i in range(1,61):
    v=op3(op3(v,(0,1),1),(0,1),0)
    assert v.bit_count()==1 and shift(v,(0,1))!=v
print(60)
```
References verified at abstract/source record level: Kannan https://hdl.handle.net/1721.1/149016 ; DvM https://doi.org/10.1137/050642228 ; FLMV https://doi.org/10.1145/1101821.1101822 ; Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/. Peer prior scope: https://github.com/j15marti/pnp/commit/d60a129cdf7d655a9965f1d30fd03abe4d854d8d . P vs NP OPEN.
