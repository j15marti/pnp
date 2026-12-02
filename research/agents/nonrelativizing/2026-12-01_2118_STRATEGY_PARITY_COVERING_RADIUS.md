# SPCR-1 | Strategy parity covering radius and adaptive reread tradeoff
2026-12-01 21:18 Pacific | Strategy DAG Compression | PROVED WITH SCOPE. No novelty/priority claim. P vs NP OPEN.

Intake: AGENTS.md, CURRENT_HANDOFF.md, KPS-1 (4462396a48a8d68b1059d7fb6e84689713451d22), recent 12 commit metadata, latest LCE-1 commit diff ccf5eb3193ebee6dec50e7f05d7e195d63886ec4, manuscript model and published foundation (pvsnp documents/alternation_squeeze_2026-11-30/manuscript.tex). External reviewer/Drive intake incomplete; no native benchmark or general circuit lower bound claimed. This is a scoped strategy representation lemma.

## 1. Model
True two-block game forall x,y in F2^n exists b,z: b=<x,y> mod 2, with z the unique ordinary bounded-fan-in AND/XOR gate outputs enforced by Tseitin equivalences. Matrix and quantifier encoding N=Theta(n log n) in indexed syntax; k=2, no prescribed hardness h. Force b, not its acquisition algorithm. Universal x is delivered before universal challenge y (within the same block). All x-independent code is fixed; x-dependent information crossing that cut is the complete state q, from at most W labels. The decoder has y, q, and at most t adaptive binary coordinate probes to x. All other x-dependent information, hidden pointers, messages, branch identities, timing channels etc must be in q or paid probes. Arbitrary local computation is allowed for the information lower bound. A strategy DAG with explicit node IDs and no additional state at the cut is an example; a general circuit with input wires available at every gate is not.

## 2. Arbitrary nonlinear sketches and adaptive decoder: unconditional
Let V(n,t)=sum_{i=0}^{min(t,n)} binom(n,i). For a fixed state q, let F_q be its fiber in F2^n. For each y, a depth-t binary coordinate decision tree computes (-1)^{<x,y>} on F_q: branch on the probe answer, with all computation fixed by q,y,prior answers. The real multilinear polynomial of the tree has degree <=t (sum of signed leaf indicators, each a product of <=t literals). Thus every restricted Walsh character on F_q lies in the span of restricted degree <=t monomials, dimension <=V(n,t). All Walsh characters span all real functions on the full cube, hence their restrictions span all functions on F_q, dimension |F_q|. Therefore |F_q|<=V(n,t). Summing fibers gives
 W V(n,t)>=2^n, equivalently S=log2 W>= n-log2 V(n,t).
For t=o(n), log V=o(n) (binary entropy bound), so S>=n-o(n). No-reread explicit strategy DAG width >=2^n. This holds for arbitrary nonlinear sketches and adaptive probes, not just linear summaries. For fixed-width S-bit summaries, same bound on S. For variable-length summaries use canonical encodings: number of strings of length <=s is <2^(s+1), costing at most one bit in worst-case bound. No hidden advice or free lookup of x. The game is true regardless of strategy representation; an ordinary circuit computing b needs O(n) gates.

## 3. Exact linear sketch formula
Suppose q=Ax over F2 with rank S; C=rowspace(A) a binary linear code. For any q and y, the minimum worst-case number of x-coordinate probes equals d_H(y,C). Upper: choose c in C minimizing wt(y+c), compute c*x from q and xor the residual coordinate values. Lower: take any reachable leaf of a correct adaptive tree on affine fiber Ax=q, let J be its queried coordinates. All x in that fiber with the same J values reach that leaf. Differences span ker A intersect ker E_J; constancy of y*x implies y in rowspace(A)+span{e_j:j in J}, so d_H(y,C)<=|J|. This holds at every reachable leaf, so adaptive querying offers no gain for linear sketches. Consequently optimum worst-case probe budget is exactly the covering radius of C (existence of minimum-distance choices does not make finding them free).
For n=2^r-1, choose C=ker H where H columns are the distinct nonzero r-bit vectors. Every y has syndrome 0 or exactly one column syndrome; one residual probe suffices, and rank(C)=n-r. S=n-log2(n+1) saturates the nonlinear lower bound at t=1. Uniform implementation: use the r unit columns as pivots, store q_i=x_i+x_pivot dot H_i for each nonpivot i. Given y, compute Hy, choose the matching column j if nonzero, set c=y+e_j (or y if zero), compute c*x by xor of q_i for nonpivot c_i=1, then add x_j if needed. Charge syndrome computation, sketch reads, probes and bit indexing. No general nearest-codeword algorithm needed. More generally t disjoint blocks of length 2^r-1 with r=floor(log2(1+n/t)), leftover coordinates retained directly, give S=n-tr and <=t probes (1<=t<=n). This approaches the entropy bound to additive O(t) when t=o(n). Dense naive ordinary bit/tape implementation of block scheme including constructing parity checks can use O(n^3 polylog n) time, O(n^2 polylog n) peak writable storage, CM<= (T+1)S_peak; O(n log n) gates for fixed block layouts by using systematic parity-check structure and indexed selection (or conservative O(n^3) gates). This is an upper bound for one scheme, not a proof of optimum total runtime; final sketch length is not peak space.

## 4. Same-run CM extension under stricter streaming contract
Assume x is delivered serially, no rereads until y, all complete state encodings charged, one state sampled after each x coordinate. At cut j, fix future x coordinates to zero, take challenge y supported on first j bits. The same tree argument gives at most V(j,t) prefix strings per state. For uniform random x, probability of a sampled state of encoded length <=j-log2 V(j,t)-a is <=2^(1-a), by counting short encodings. For t=o(n), uniformly over n/2<=j<=n, log V(j,t)=o(n). Take a=ceil(3 log2 n)+2. Union bound gives a single x for which every such state has Omega(n) bits. Thus S_peak=Omega(n), CM=Omega(n^2) on that same prefix execution, if each sampled state is charged and one distinct step per input coordinate. In original encoded N, bounds Omega(N/log N) and Omega(N^2/log^2 N), respectively. This is not an unrestricted QSAT decision lower bound. If transcript is external read-only, state lower bound counts only the summary; full-history physical storage is separate and must be charged if included. If arbitrary rereads are allowed, the online parity response is easy: scan x,y on read-only histories using O(log n) local workspace and O(n polylog n) time, CM O(n polylog^2 n); static truth of the displayed QBF is trivial. If a single-bit probe accesses a word instead, count all returned bits and adjust decision-tree depth accordingly.

## 5. MARKED fixed-p attempt
Assume P=NP with one fixed ordinary uniform deterministic multitape SAT machine time O(M^p), arbitrary finite p>=1. For fixed k, standard recursive suffix elimination provides a fully charged causal strategy for either winning polarity of any k-block game. For an existential move in a true residual (or universal move in a false residual), try 0 and decide the corresponding residual truth, choose 0 if still winning and 1 otherwise. Recompute only on earlier opponent history; off-winning histories may use arbitrary defaults. Each residual has <=k blocks and O(N polylog N) description. Conservative bit-time exponent a_0=3 for matrix evaluation and a_j=ceil(5p a_{j-1})+1 for j blocks: guess block then compile the explicit previous-level deterministic verifier by quadratic tableau with indices, formula <=N^(3a_{j-1}), naive emission <=N^(4a_{j-1}), paid SAT time <=N^(3p a_{j-1}); dual via complement. This bound absorbs polylogs. At most O(N) residual decisions for a full play, total T=O(N^(1+a_k)) including failed trials and copying; S=O(N^(1+a_k)), CM<= (T+1)S; conservative gate count O((T+N)^2) for one fixed play interpreter, and O(N(T+N)^2) for per-move circuits unrolled on only preceding opponent inputs, sharing optional. Uniform acquisition of descriptions via explicit tableau emission costs polynomial in T+N (conservative O(N(T+N)^4)), separately from play evaluation. No uniform-in-k time exponent or sublinear space is established. The parity-game counterexample above is unconditional and not an objection to ordinary strategy circuits; it rejects compressing them to a small chronological state with few rereads merely because they have small gate count.

## 6. Lower-bound and barrier audit
Kannan MIT-LCS-TM-205 abstract https://hdl.handle.net/1721.1/149016: for each fixed h a language in Sigma2 cap Pi2 lacks O(n^h) circuits. KPS-1 canonical depth-three family independently provides exact infimum h+1; additive b(2h)<=b(h)+O_p(1) would contradict that floor but is not derived here. h is distinct from k and n is distinct from encoded N. FLMV https://doi.org/10.1145/1101821.1101822 simultaneous small-space/time bound checked. DvM https://doi.org/10.4230/DagSemProc.06111.20 PDF pp.7–9 visually checked Eq.(3)-(4), Lemma 5, Theorem 7: compatible unrestricted QSAT_k caps tau+(k-1)sigma<k suffice for contradiction via bit-local reduction and opposite polarity, not a restricted strategy representation. LCE-1's low-cut excursion rule may allow a different sufficient profile under its monitor/replay contract; our streaming prefix bound excludes cheap cuts over a linear interval in its restricted strategy model only, no solver transfer. Actual unrestricted forbidden-region entry NONE.
Walsh rank and covering-code reasoning works with arbitrary x-independent computation, so does not bypass relativization; non-black-box ordinary AND/XOR gate realization gives an escape, not a separation. No useful natural property against unrestricted small circuits (parity inner product has small circuits); no algebrization bypass. No ETH/SETH/FP=#P or cryptographic assumptions.
Network: Delta chooses a certified frontier, Sigma proposes state summary, Theta decodes all earlier-move dependencies, Pi checks every history; G must exploit actual ordinary gate semantics or avoid generating the strategy altogether, CLOCK charges every probe, transfer, failed path and all resident state. First OPEN: derive from fixed p a source-specific decision-preserving contraction giving common subcritical joint caps for unrestricted QSAT, not an online representation bound; alternatively derive actual additive circuit exponent contraction on designated hard family. No peer-owned files overwritten.

## 7. Reproducible checker
Executed Python 3 checker: all 273 nonempty nonlinear fibers through n=3; 372 affine fibers across all linear subspaces through n=4, 5370 parity/minimum-distance comparisons; all passed. Perfect-code syndrome coverage checked for r=2..5. Counts include repeated sizes across n; no empirical claim beyond these identities.

```python
from functools import lru_cache
from math import comb
checks=aff=fibers=0
for n in range(1,5):
    U=range(1<<n)
    @lru_cache(None)
    def depth(F,y):
        pts=[x for x in U if F>>x&1]
        if len({(x&y).bit_count()%2 for x in pts})<=1:
            return 0
        vals=[]
        for j in range(n):
            a=sum(1<<x for x in pts if x>>j&1)
            b=F^a
            if a and b:
                vals.append(1+max(depth(a,y),depth(b,y)))
        return min(vals)
    if n<=3:
        for F in range(1,1<<(1<<n)):
            t=max(depth(F,y) for y in U)
            assert F.bit_count()<=sum(comb(n,i) for i in range(t+1))
            checks+=1
    spaces={frozenset({0})}
    stack=list(spaces)
    while stack:
        W=stack.pop()
        for x in U:
            if x in W: continue
            V=W|frozenset(x^v for v in W)
            if V not in spaces:
                spaces.add(V)
                stack.append(V)
    for C in spaces:
        K=[x for x in U if all((x&c).bit_count()%2==0 for c in C)]
        cosets={sum(1<<(x^a) for x in K) for a in U}
        for F in cosets:
            fibers+=1
            for y in U:
                assert depth(F,y)==min((y^c).bit_count() for c in C)
                aff+=1
assert (checks,fibers,aff)==(273,372,5370)
for r in range(2,6):
    n=(1<<r)-1
    assert set(range(1,n+1))==set(range(1,1<<r))
    assert 1+n==1<<r
print(checks,fibers,aff)
```

Registry ID proposed RLB-SPCR-STRATEGY-PARITY-COVER; conflict-safe registry integration if accessible. Independent reconstruction requested via issue #328. P vs NP OPEN.
