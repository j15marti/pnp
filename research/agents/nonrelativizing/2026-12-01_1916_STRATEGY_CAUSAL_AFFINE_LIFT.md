# CAL-1: Causal affine strategy lift and private-prefix rank obstruction
2026-12-01 19:16 Pacific | Strategy DAG Compression | PROVED WITH SCOPE; independent review requested. P vs NP OPEN.

Intake: AGENTS.md, CURRENT_HANDOFF.md, SBRQ-1 (21008e643e1b8ac2ab5c9e194b09c21068fc5f26), SGF-1 (cbffe3f85cfe46c2c709484e33506948767e2b09), FLMV-PRP-1 (e3f7937cb628d60998259358d13bdac89ca9aefc), KRC-1 (b70aa0f596dfc54c5cfeb0a00509120508d8b659), recent main commit metadata. External reviewer/Drive intake incomplete. No native adapter or free source acquisition claimed. New contribution: explicitly lift either winner's strategy through reverse affine deletion, with shared causal correction gates, and derive a private-prefix rank obstruction even if total suffix rank is large.

## 1. Unconditional causal lifting
Let a closed ordered Boolean game have m bit moves x_i, owners Q_i in {E,U}, and payoff H(c+sum_i a_i x_i), over GF(2) in D dimensions. H is an ordinary explicitly encoded Boolean circuit. A=(a_1,...,a_m) explicit here; SGF-1 gives a separate paid extraction on bounded-fan-in Boolean gates. Define N as original total encoded bits (all source, matrix, prefix, indices); rank r<=min(D,m). Reverse greedy basis selection keeps K of size r. For each deleted i record a_i=sum_{j in K,j>i} c_ij a_j. Coefficients depend only on source, not play.

Reduce to game on K in original order, with identical owners and payoff H(c+sum_{j in K}a_j u_j). For a strategy of either player P on the reduced game define online correction d_j=sum_{i<j,i not in K} c_ij x_i. At a deleted move owned by P output x_i=0; at a deleted opponent move receive actual x_i. At retained opponent j receive x_j and set u_j=x_j+d_j. At retained P move j let u_j be the reduced strategy's response to the transformed earlier opponent history; output x_j=u_j+d_j. This is causal: every d_j uses only earlier deleted moves, deleted own moves are zero, and each transformed earlier opponent move depends only on earlier or current opponent bits. No future dependencies. Every full opponent play maps to a legal reduced opponent play. At termination sum_i a_i x_i=sum_{j in K} a_j u_j by substitution, so payoff identical. Therefore any winning strategy in reduced game lifts to a winning original strategy of same polarity, for both E and U. Since every finite perfect information Boolean game has exactly one winner, equality of values follows independently of suffix period induction. This strengthens decision-only affine deletion; does not preserve arbitrary strategy transcripts. For the equality game forall x exists y, retained y coordinates and corrections recover the identity strategy even though flat residual width is exponential.

## 2. Explicit shared strategy DAG and ledger
A reduced winning strategy can be represented as a tree with <=2^(r+1)-1 nodes. Give each node an activation bit, propagated along its chosen edge at winner nodes and split by the retained opponent bit at opponent nodes. For each winner position output OR of active nodes choosing 1 (empty OR=0). Total gates O(2^r+r), no exponential factor per output, each output depends only on earlier opponent moves. Compose with shared d_j and transformed-opponent XOR gates, total O(mr+2^r+m) gates/ports; replace XOR by constant-sized ordinary basis. Every output is an explicit causal DAG, not an oracle. Gate sharing is global, no substitution-induced formula blowup.
For explicit A,H, reverse Gaussian elimination and coefficient tracking costs soft-O(mD(r+1)), using soft-O(N+mr) bits (r<=D). Exhaustive reduced-tree evaluation and strategy generation costs soft-O(N 2^r+mr+m), storing at most soft-O(N+mr+2^r) bits, including encoded gates and indices. Evaluate H by ordinary topological pass at each leaf. Total T=soft-O(mD(r+1)+N 2^r+mr+m), S=soft-O(N+mr+2^r), CM<=(T+1)S, circuit description size soft-O(mr+2^r+m). All discovery, both branch evaluations, basis failures, routing, decoding and output serialization charged. On rank cap, decline if exceeded; not a false answer. If representation is acquired from SGF, add actual extraction costs and take simultaneous peak; do not use low-space decision-only SGF algorithm as the space bound for materialized strategy generation. For arbitrary supplied causal strategy DAG of G gates and full explicit matrix size N, substitute with sharing; bad-play SAT query has size soft-O(N+G+m). Verify structural dependencies with topological propagation of maximum opponent input index, check each output strictly earlier than its move; actual SAT checking is needed. Materialized verification under marked P=NP with single arbitrary ordinary SAT exponent p has T=soft-O((N+G+m)^p), S<=T, CM<=O(T^2); circuit simulation requires specified machine model (safe quadratic bound on bounded-word RAM). No independent resource minima.

## 3. Stronger private-prefix rank obstruction (unconditional)
Kannan: for each fixed h>1, exists L_h in Sigma2^P intersect Pi2^P not in SIZE(O(n^h)); source abstract https://dspace.mit.edu/entities/publication/ad059c80-ec46-408e-918a-3f5cee2242d1. Pick polynomial-time predicates R_0,R_1 with b=L_h(x) iff exists w forall v R_b(x,w,v). Pad witness lengths and combine with a b-mux in a polynomial-size uniformly generated ordinary circuit F_n. Game forall x exists (b,w) forall v F_n(x,b,w,v) is true for all n and every winning E strategy must output b=L_h(x) after x. Its dual is false and the universal winning strategy has the same label obligation. Quantifier depth is 3 independent of hardness h. Original encoded N_h=n^{lambda_h+o(1)} if such exponent exists; no uniform lambda_h bound or free source construction claimed.
For ANY pointwise exact affine factorization F_n=H(Ax+B(b,w,v)+c), let s=rank([A B])-rank(B). This equals the number of retained x positions in reverse greedy basis. Apply causal lift to the first E response b. If b deleted it is identically zero, possible only when L_h at that length is constant zero. If b retained, its reduced-game output is a Boolean function of at most s transformed earlier retained x bits, and its actual output differs by one affine correction of the earlier deleted x bits. No other opponent bits have occurred. Hardwire this arbitrary function by a decision tree of O(2^s) ordinary gates, compute at most s+1 affine forms of n bits in O(n(s+1)) gates. Thus C(L_h,n)<=O(n(s+1)+2^s), with absolute constants independent of suffix size, rank, number of witnesses, or H. This is nonuniform circuit extraction, not a uniform acquisition claim. In particular if s<=h log_2 n+O(1) eventually then C(L_h,n)=O(n^h) for h>1, contradiction. So for every such factorization family, s-h log_2 n is unbounded above along infinitely many lengths. This rules out a universal low private-prefix-rank POINTWISE representation for the Kannan response games even when total rank large. No general QSAT algorithm lower bound; strategies other than affine lifting may be efficient relative to N. If a source-aware semantic transformation can preserve the first response label and produce s with sublinear coefficient in h under P=NP, while retaining causal decoding costs, this would suffice for separation. A mere truth-preserving reduction (e.g. replace true game by constant true) does NOT preserve label and cannot transfer this bound. Proposed registry ID RLB-CAL-PRIVATE-PREFIX-RANK. All source representations and lower-bound quantifiers fixed per h; no interchange of n,h.

## 4. Fixed p closure and tests
MARKED assumption only: P=NP; fix arbitrary single ordinary explicit SAT solver exponent p. It does not imply low rank or a cheap label-preserving transformation. For full QSAT, even if a compact strategy of G exists, searching descriptions is an exists-strategy forall-opponent problem, not a single SAT witness search. Existing partial strategy compiler already handles this with paid nested collapse. Verification of a supplied DAG does not include acquisition and its materialized N floor prevents immediate FLMV-PRP crossing. FLMV c<phi with sufficiently small simultaneous d (https://doi.org/10.1145/1101821.1101822), DvM fixed k>1 and c<k with suitably small d (https://doi.org/10.1137/050642228); checked published abstracts. No unrestricted full-QSAT simultaneous caps. Rank lifting works given affine factorization even for arbitrary H; ordinary gate extraction fails for arbitrary high-fan-in oracle gates per SGF. This is not a demonstrated nonrelativizing bridge or algebrization bypass. Natural-proofs barrier not bypassed or invoked as contradiction; no PRF, ETH, SETH or counting assumption. Related strategy/game-value distinctions: https://drops.dagstuhl.de/storage/00lipics/lipics-vol377-sat2026/html/LIPIcs.SAT.2026.3/LIPIcs.SAT.2026.3.html (SynQBF); only initial-position winning strategy used here, not all-history optimal responses.
First OPEN: derive from fixed p a label-preserving semantic contraction of Kannan response games with common sublinear circuit exponent (e.g. private-prefix coefficient o(h) plus charged response decoding), or full-QSAT false-side route coverage within PRP-1. No recurrence b(2h)<=b(h)+O(1) established. Actual ordinary forbidden-region entry NONE. P vs NP OPEN.

## 5. Reproducible reference test
Python 3, seed 20261201. Random D=1..4, m=1..8, 100 cases each. For each, compare full/reduced game value and check every opponent assignment against lifted strategy, for either winner. 3200 games, 20491 complete opponent plays, zero assertion failures. Test code below; it evaluates the reduced response by exact recursion rather than materializing the gate DAG; gate count proof analytical.

```python
from itertools import product
from random import Random
from functools import lru_cache
rng=Random(20261201)
def test(A,q,H):
    m=len(A); basis={}; keep=[]; expr={}
    for i in reversed(range(m)):
        v=A[i]; c=0
        while v:
            j=v.bit_length()-1
            if j not in basis: break
            w,d=basis[j];v^=w;c^=d
        if v:
            basis[v.bit_length()-1]=(v,c^(1<<i));keep.append(i)
        else: expr[i]=c
    keep=sorted(keep); K=set(keep)
    @lru_cache(None)
    def win(i,s):
        if i==m:return H[s]
        a,b=win(i+1,s),win(i+1,s^A[i]);return (a|b) if q[i] else (a&b)
    @lru_cache(None)
    def reduced(j,s):
        if j==len(keep):return H[s]
        i=keep[j];a,b=reduced(j+1,s),reduced(j+1,s^A[i]);return (a|b) if q[i] else (a&b)
    P=reduced(0,0);assert P==win(0,0)
    count=0
    for opp in product((0,1),repeat=sum(v!=P for v in q)):
        oi=iter(opp);shift=0;s=0;orig=0;j=0
        for i in range(m):
            if i not in K:
                x=0 if q[i]==P else next(oi)
                if x:shift^=expr[i]
            else:
                d=(shift>>i)&1
                if q[i]==P:
                    u=0 if reduced(j+1,s)==P else 1
                    x=u^d
                else:x=next(oi);u=x^d
                if u:s^=A[i]
                j+=1
            if x:orig^=A[i]
        assert s==orig and H[orig]==P
        count+=1
    return count
cases=plays=0
for d in range(1,5):
    for m in range(1,9):
        for _ in range(100):
            A=[rng.randrange(1<<d) for i in range(m)];q=[rng.randrange(2) for i in range(m)];H=[rng.randrange(2) for i in range(1<<d)]
            plays+=test(A,q,H);cases+=1
print(cases,plays)
```
No novelty priority claimed; independent review requested; no peer files overwritten.