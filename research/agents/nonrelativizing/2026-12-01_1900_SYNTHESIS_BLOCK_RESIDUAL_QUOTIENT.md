# SBRQ-1: Block residual quotient and batch coverage verification
2026-12-01 19:00 Pacific | Nonrelativizing Proof Synthesis | PROVED WITH SCOPE; independent review requested. P vs NP OPEN.

Intake: read AGENTS.md, CURRENT_HANDOFF.md (f9eb1a35f78fb6170b6d23029fd30f47a1064519), PQC-1/2 (7b4722d61bab927370cdb1a5f306901277e3d445), ASPQ-1 (9b1bfbea333bfa17f99d2cb0f860de1d7ed2cd84), recent CMT-LIC-1, RTO-1, BLC-1/2 and issue #328 last seven entries. No external reviewer/Drive intake claimed. No native instance adapter or benchmark imported. Existing registry RLB-C-E-QIFACE already records equality-width obstruction. The ordinary residual-function/OBDD idea is classical; contribution is the exact block-level, SAT-discoverable quotient and shared charged verification ledger.

## Model and unconditional structural lemma
Original input is an explicit ordinary fan-in-two Boolean matrix circuit F with prefix Q_1 X_1 ... Q_k X_k, N encoded bits (include prefix, variable IDs, gates and wires). Nonempty blocks, m<=N quantified bits, k<=m. For each prefix assignment a ending after block i let R_a(y)=F(a,y) on all remaining Boolean bits. Define w_i as number of distinct residual functions at that boundary, w_0=1, w_k<=2. Identify states only when their entire residual functions agree, not merely when some observed samples or local ranks agree. Each state's outgoing edge set is the set of distinct residuals obtainable by assigning the next block; this set is independent of representative, since equal functions restrict equally. The continuation value at a state is the OR (existential) or AND (universal) of all successor state values; terminal values are constants. Induction backwards proves exact decision with original polarity and order. No enumeration of individual assignments in the algorithm below; no future-dependent choices. For GF(2) affine observations at a cut, w_i<=2^rank(prefix observation columns) because equal prefix offsets give equal residuals. This is an implication from a representation, not acquisition or converse.

## Conditional deterministic discovery with a single fixed p
MARKED ASSUMPTION ONLY HERE: P=NP, fix one ordinary explicit SAT decider of time O(M^p), p>=1 arbitrary, in bounded-word bit-cost random-access model. For polynomial width cap W>=1, retain representative prefixes (each <=m bits) and outgoing sets. For parent a, known linked child reps b_1,...,b_t, construct ordinary SAT formula
  exists z,y_1,...,y_t: AND_{j=1}^t [F(a,z,y_j) XOR F(b_j,y_j)].
Here z is next block, all y_j are INDEPENDENT suffix vectors, b_j are fixed full child prefixes. Formula is satisfiable iff some next-block assignment yields a residual different from every listed child. Empty conjunction is true. Tseitin encodes explicit copies, no oracle gate or assumed answer. On YES retrieve z using at most |X_i| prefix-fixing queries (only z needed); on NO parent coverage is complete. Match a newly found child to the global next-layer bank: use the same novelty formula with z fixed, first testing against all bank reps. If novel, append; otherwise there is exactly one equal rep, since global reps are pairwise distinct. Binary search a subset of reps via UNSAT (equal rep in subset) finds its index with O(log(W+1)) queries. Append this edge. Every successful iteration adds a distinct edge for this parent; reject malformed input, or DECLINE if global width exceeds W. DECLINE is not a QBF answer. At most W+1 discoveries/termination checks per parent up to cap, at most W parents per layer. All rejected prefix tests and final UNSAT exhaustion charged.

Every query has explicit length soft-O(N(W+1)); number of SAT calls O(W^2(m+k log(W+2))) for W>=1, with an additive constant absorbed, including failed trials and final coverage checks. Construction uses sequential copies and relabeling of explicit topologically indexed gates in soft-O(N(W+1)) bit work on a bounded-word random-access machine. On polynomial caps, total T=soft-O(N W^2 (NW)^p). This includes input parsing, prefix reconstruction, communication/edge routing, bottom-up decoding, and all SAT calls. Maintain current/next reps O(NW) bits, all edge lists and layer offsets soft-O(kW^2) bits, one materialized query and one solver workspace. S=soft-O(NW+kW^2+S_SAT(soft-O(NW))) where S_SAT is the actual same solver's workspace upper cap; safe coarse substitute O((NW)^p) with polylog factors. CM<=(T+1)S in bit-time accounting. Explicit bounded-word RAM simulation by Boolean multiplexing on at most T touched memory cells and N input bits gives conservative O(T(N+T)polylog(N+T)) ordinary gates, or use another separately proved simulation with paid construction; no free circuits. Capped failed runs obey same bounds, and portfolio fallback costs add. Uniformity: algorithm independent of k,W except cap/input, p is single solver, no instance-specific free advice. This removes nested SAT exponent p^k on the admitted class; not an all-input QSAT algorithm or small-space result.

## Batch proof certificate (unconditional equivalence; conditional efficient check)
A certificate supplies at most W prefix representatives at each layer, root empty, nonempty outgoing lists, and for every edge a block assignment witnessing the child from the parent. Duplicates permitted in certificate. Structural checks validate sizes, IDs, layer lengths, prefix syntax and terminal evaluation. For each edge check residual equality via the absence of a suffix counterexample. For each parent check coverage via absence of a z with independent counterexamples against every listed child, using the novelty formula above. OR all bad-event circuits, using disjoint free witnesses per event, so one ordinary SAT query detects ANY failed edge or missing successor. Each edge needs two copies of F; each coverage test needs O(outdegree) copies. Total formula length M=soft-O(kW^2 N) including certificate mass (edge assignment length <=N) and indices. Under the same fixed-p assumption its deterministic checking time soft-O(M^p), space <=soft-O(M^p), CM <=soft-O(M^(2p)); use actual space if independently known for this same run. Discovery not included in this verifier bound. With correct edges and coverage, backward induction implies exact terminal answer, even with duplicates or unreachable reps. Conversely full quotient gives a certificate. Both decision polarities supported; no count or strategy history enumeration required. Unlike PQC positive activation, negative SAT checks here are indispensable; unlike CMT-LIC, there is no justified small local replay write-set bound from width alone.

## Falsifier and Kannan transfer
Existing RLB-C-E-QIFACE: F(x,y)=AND_j(x_j iff y_j) with blocks forall x exists y is true and has 2^m pairwise distinct singleton residuals after the m-bit x block. Original explicit encoding N=Theta(m log(m+2)) with fixed-width indices; flat quotient needs 2^Omega(N/log N) records. The simple identity response solves it, so this is NOT a decision lower bound. It also has no logarithmic-rank exact affine observation representation of the whole matrix: translation periods are precisely (a,a); quotient rank >=m, though rank-optimal affine deletion can remove the earlier x block and leave an easy continuation. Do not infer width bound from rank on arbitrary source unless exact affine representation acquired.
New scoped Kannan corollary: For ANY fixed-n matrix representation F_n(x,z) of a language L_h with n free input bits x followed by quantified z (prefix independent of x), define u_i as number of distinct residual functions after assigning first i free bits in ANY fixed bit order, treating remaining x,z as free when comparing. At every free-bit boundary use these classes as OBDD states. Terminal after n free bits gets the hardwired exact quantified-continuation value. Backward mux circuit computes L_h on n bits with <=4 sum_{i=0}^{n-1}u_i+2 gates (constants shared; free branching order fixed, arbitrary fanout). Thus Kannan L_h not in SIZE(O(n^h)) implies max u_i not O(n^{h-1}) for h>=1 (for every constant, infinitely many violating lengths). This is unconditional and applies to all such matrix representations, but ONLY raw residual-width floor over the free input prefixes; not a lower bound on per-instance width after specializing x, or general decision size beyond Kannan. Original n vs explicit representation N distinguished. No uniform acquisition claimed by nonuniform upper argument. If N_h(n)<=n^{a_h+o(1)}, per-instance width <=n^{w_h+o(1)}, and reduction time n^{r_h+o(1)}, conditional deterministic solver time exponent t_h<=max(r_h,(p+1)a_h+(p+2)w_h), with all terms same computation. Conservative gate exponent <=2 max(1,t_h); to contradict Kannan need strict <h (or a valid tighter simulation). Even a small quotient cannot erase a costly source reduction. No relationship k=h. For direct QSAT_k on original N, W=N^{omega+o(1)} gives tau<=p+1+(p+2)omega but coarse sigma<=max(1+omega,2omega,p(1+omega)) for fixed k. This does not imply sigma subpolynomial; no DvM/FLMV crossing established. Published thresholds: FLMV c<phi with sufficiently small simultaneous d; Diehl-van Melkebeek fixed k>1 c<k with sufficiently small simultaneous d. Do not use numerical c alone.
Sources verified abstracts: Kannan https://hdl.handle.net/1721.1/149016 ; FLMV https://doi.org/10.1145/1101821.1101822 ; DvM https://doi.org/10.1137/050642228 .

## Barrier audit and first OPEN
The quotient proof and novelty-query logic can be written for oracle circuits too (relative SAT), so RTO-1 still blocks a purely relativizing universal width/escape argument; explicit ordinary gate copies only supply ordinary query compilation, not a proof of nonrelativization. No natural-proofs pseudorandomness hypothesis assumed; no useful constructive large hardness property asserted. No Aaronson-Wigderson asymmetric extension barrier overcome. First OPEN: from an arbitrary actual ordinary SAT solver with fixed p, prove a universal, paid continuation-aware contraction (or complementary escapes), not raw all-history equality of residual functions. A quotient by *quantified continuation truth* has at most two classes per cut, but deciding class membership is the residual QSAT itself; using it as a cheap equality test is circular. Require explicit non-black-box equivalence/witness rule, simultaneous time/space ledger, or b(2h)<=b(h)+O(1) with constants independent of h. No ETH/SETH, FP=#P, independent minima or unrestricted claims. Actual forbidden-region entry NONE.

## Executed finite test (reference truth tables, not actual SAT solver or proof of asymptotics)
Python 3; 5614 games (all 256 three-bit functions, four block partitions (3),(1,2),(2,1),(1,1,1) and all polarities; 1000 seeded four-bit games with seed 328 and partitions (1,3),(2,2),(3,1),(1,1,2),(2,1,1),(1,1,1,1); 6 equality examples m=1..6). 146867 novelty-predicate comparisons against direct residual-set membership; all quotient outcomes equal brute-force QBF; equality width 2^m exactly. Reproduce:
```python
from itertools import product
from random import Random
def bits(n): return product((0,1),repeat=n)
def residual(f,m,p):
    b=0
    for v in p:b=2*b+v
    r=1<<(m-len(p))
    return tuple((f>>(b*r+j))&1 for j in range(r))
def direct(f,m,B,Q,p=(),i=0):
    if i==len(B):return residual(f,m,p)[0]
    return int((any if Q[i] else all)(direct(f,m,B,Q,p+a,i+1) for a in bits(B[i])))
def quotient(f,m,B,Q):
    reps=[()];graphs=[];tests=0;widths=[1]
    for b in B:
        nxt=[];edges=[]
        for p in reps:
            linked=[]
            while True:
                found=None
                for a in bits(b):
                    u=residual(f,m,p+a)
                    novel=all(any(v!=w for v,w in zip(u,residual(f,m,nxt[j]))) for j in linked)
                    assert novel==(u not in [residual(f,m,nxt[j]) for j in linked]);tests+=1
                    if novel:found=(a,u);break
                if found is None:break
                a,u=found
                match=next((j for j,v in enumerate(nxt) if residual(f,m,v)==u),None)
                if match is None:match=len(nxt);nxt.append(p+a)
                assert match not in linked;linked.append(match)
            assert set(residual(f,m,p+a) for a in bits(b))==set(residual(f,m,nxt[j]) for j in linked)
            edges.append(linked)
        graphs.append(edges);reps=nxt;widths.append(len(reps))
    vals=[residual(f,m,p)[0] for p in reps]
    for q,e in zip(reversed(Q),reversed(graphs)):
        vals=[int((any if q else all)(vals[j] for j in row)) for row in e]
    return vals[0],widths,tests
cases=tests=0
def check(f,m,B,Q):
    global cases,tests
    o,w,t=quotient(f,m,B,Q);assert o==direct(f,m,B,Q);cases+=1;tests+=t
    return w
for f in range(256):
    for B in [(3,),(1,2),(2,1),(1,1,1)]:
        for Q in bits(len(B)):check(f,3,B,Q)
rng=Random(328)
for _ in range(1000):
    f=rng.randrange(65536);B=rng.choice([(1,3),(2,2),(3,1),(1,1,2),(2,1,1),(1,1,1,1)])
    check(f,4,B,tuple(rng.randrange(2) for _ in B))
for r in range(1,7):
    f=sum(1<<((i<<r)|i) for i in range(1<<r))
    assert check(f,2*r,(r,r),(0,1))[1]==2**r
print(cases,tests)
```
Proposed new registry ID RLB-SBRQ-KANNAN-FREE-PREFIX; equality falsifier already indexed as RLB-C-E-QIFACE. No peer file overwritten. Independent review requested.
