# CSL-1 | Causal strategy lifting, correction-rank memory, and gate overhead
2026-12-02 01:21 Pacific | Strategy DAG Compression | PROVED WITH SCOPE, independent review pending. P vs NP OPEN. No novelty priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; research/coordination/CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519; CAPR-1 blob a18f1052160bc0d47f73f1a05b16d05c710f728d; BCD-1 blob 60a95a8b688efc69ae8a3c34f42d7963db81f382; manuscript in pvsnp blob c043828600f3f38c5b159c020195c954c6b359da; recent commit metadata and relevant RLB strategy rows. No external reviewer or native control imported, intake incomplete. This extends CAPR decision elimination to actual two-sided causal strategy reconstruction, not another range-avoidance claim.

## 1. Exact causal transformation
Let N be original explicit circuit+prefix encoding, n quantified bits, k quantifier blocks, h circuit hardness (distinct). Payoff H(sum_i g_i y_i) with g_i binary columns of explicit affine port matrix (constant/free-input offset permitted; fix it for game). For arbitrary nonlinear H, reverse greedy elimination retains indices J, r=rank, and for each discarded i gives g_i=sum_{j in J,j>i} c_{ji} g_j. This is the CAPR suffix-basis identity. Define retained reduced coordinates z_j=y_j XOR sum_{i<j,i not in J} c_{ji} y_i. Every complete play obeys sum_i g_i y_i=sum_{j in J}g_j z_j. Crucially the correction at j uses only earlier moves, so never depends on future variables or quantifier commutation.

For either designated winning player (existential wants 1, universal wants 0), take a reduced winning shared DAG S. On discarded own moves play 0; on discarded opponent moves accept the opponent bit and update pending corrections. On retained opponent moves forward z_j into the reduced strategy; on retained own moves output y_j=S_j(previous retained opponent z) XOR correction. All reduced opponent moves are legal, so every original opponent play produces a reduced winning play with identical payoff. Conversely, take an original winning shared DAG; in a reduced play simulate deleted opponent moves as 0 and deleted own moves via original policy. At retained opponent moves feed y_j=z_j XOR correction to simulated original policy, and at retained own moves compute original y_j then output z_j=y_j XOR correction. Same payoff and chronological support. This proves both polarities and both directions. No new strategy output may depend on a future opponent bit.

Let g_original and g_reduced be minimal gate counts of ordinary bounded-fanin shared multioutput DAGs computing the winning player's outputs from earlier opponent inputs (arbitrary fanout, constants, XOR as constant-size gate basis). Composing either construction costs at most O(nr+n+1) additional gates (each coefficient c contributes at most one XOR, one correction per retained coordinate, and output wires; original/reduced shared DAG used once, no duplication across histories). Thus |g_original-g_reduced|<=O(nr+n+1). This is a semantic strategy transformation, not a claim of cost-free winning-DAG acquisition. On general original binary gate circuit CAPR gives <=2a+1 affine ports for a nonlinear ANDs; r may be linear in N.

## 2. Exact no-reread correction-state rank
At cut i after moves 1..i, the pending correction vector for future retained positions j>i equals C_i u, where C_i has rows future retained j and columns discarded positions <=i, entries c_{ji}; u is the history of those discarded bits. For the transducer computing corrections on arbitrary plays, let d_i=rank(C_i). It has exactly 2^d_i possible pending vectors. With no access to past discarded bits or earlier output as free memory, any exact deterministic online transducer must distinguish those vectors: fix all future discarded bits to zero, then its future correction outputs reveal the vector. Thus a fixed-width complete state needs >=d_i bits. Conversely use coordinates in a basis of im C_i, update by linear projection when a retained index passes, or append a linear contribution when a discarded bit arrives; the next image contains every such projected/updated vector. The next correction is a linear functional of current state. Precompute maps by ordinary Gaussian elimination. Hence the data-state bound at each cut is exactly d_i, plus indexing/implementation workspace; precomputed maps and output/history storage or rereads must be charged separately. This is a lower bound for the exact correction transducer, not necessarily for an optimal alternative winning strategy. If arbitrary discarded bits are independent fair bits and state is fixed-width or encoded prefix-free (including complete accessible state), entropy gives expected state bits >=d_i; summing over cuts yields one same-run cumulative state lower bound >=sum_i d_i in the prefix-free model. This excludes adding independently optimized peak minima. The model allows no hidden timing/transcript channel.

## 3. Sharpness via forced linear response
Take the true two-block game forall u in F2^m exists v in F2^m: v=A u, for an invertible m by m binary matrix A. Explicit ordinary matrix is an AND of parity equalities, in a padded indexed bounded-fanin gate encoding N=Theta(m^2 log(m+2)); use the dense matrix encoding N_dense=Theta(m^2) if explicitly named. The affine columns are A's columns and identity columns; reverse basis retains all v, deletes all u. Reduced game is exists v:v=0, constant zero strategy (zero nonconstant gates). Original game forces v=A u. For every invertible A, an online response with no reread of u must store m bits at the block boundary, even with arbitrary nonlinear processing. If u delivered serially with no reread and no uncharged external memory, each prefix of i bits gives 2^i distinct future required outputs (complete remaining inputs with zeros); prefix-free state has expected length >=i, so some run has cumulative state >=m(m+1)/2. If histories are randomly accessible this communication bound does not apply without a probe/storage ledger.

There are product_{j=0}^{m-1}(2^m-2^j)>=2^(m^2-m) invertible matrices. Each distinct matrix is a distinct m-output Boolean map. With m inputs, s binary gates, constants, arbitrary outputs/fanout, at most (s+1)[16(m+s+2)^2]^s(m+s+2)^m encoded DAGs of <=s gates. Log of this bound is O((s+m)log(m+s+2)); for s=c m^2/log m and sufficiently small absolute c it is <m^2-m for all sufficiently large m. Hence some invertible A require Omega(m^2/log m) gates even allowing arbitrary nonlinear gates; explicit XOR implementation O(m^2). This makes the additive O(nr) lifting overhead near-tight up to logarithms. It yields strategy lower bound Omega(N/log^2 N) in the named padded indexed encoding, not a decision lower bound: every game is true. A canonical A may be selected by finite exhaustive search, no efficient family generation asserted or needed for worst-case explicit inputs. Dual payoff and swapped owners yield identical false-game universal strategy bounds.

## 4. CLOCK and attempted closure
Explicit CAPR extraction and reverse dependency certificates can be computed by dense bit-matrix elimination in polynomial time in N. Given an explicit reduced strategy encoding length B, lift/project via topological composition, not separate per-history copies. For one conservative fixed multitape implementation set X=N+B+nr+2. Source parsing, dense elimination, failed pivot scans, copying, stage/order checks, index remapping, output and routing fit T=O~(X^5), S=O~(X^3) (even naive sequential scans with all dense coefficient tables and gate lists resident), CM<=(T+1)(S+1), uniform simulation circuit O((N+T)^2) gates. Actual strategy gates <=g+O(nr+n+1), distinct from the constructor's circuit. Exhaustive reduced-game backward induction and winning response table construction require at most O(r 2^r) records and poly(N) work per record; hence polynomial for r=O(log N). Arbitrary H may have full rank; no all-input logarithmic promise.

MARKED P=NP assumption: fix one arbitrary finite p>=1 and one uniform deterministic ordinary SAT solver running O(Q^p) on explicit encoded Q. Given an explicit candidate strategy DAG with certified causal support, substitute its outputs for own moves in the original payoff and test for an adverse opponent assignment. One ordinary Tseitin query Q=O~(N+g+nr+1) for the lifted strategy, actual time O(Q^p) plus construction and syntactic support checks; peak <= construction space+O(Q^p), CM product. For a universal strategy reverse the adverse terminal predicate. This verifies one supplied DAG; searching among all DAGs needs additional charged computation, and false candidates do not give free answers. Even a winning strategy small in the reduced game may incur near-linear original output circuit payload (section 3). No source theorem from fixed p gives r=O(log N), smaller charged strategy construction, or a common time exponent. A sufficient bridge remains b(2h)<=b(h)+A(p) for the canonical BCD family b(h)=h (fixed h>A(p)), or an unrestricted QSAT_k compiler with tau_k+(k-1)sigma_k<k. END marked assumption.

DvM primary Dagstuhl 06111.20 pp7-9 equations (3)-(4), Lemma 5 and Theorem 7 inspected: exact deterministic random-access all-input caps plus bit-local reductions and strict slack yield the above exclusion. FLMV DOI 10.1145/1101821.1101822 excludes c<golden ratio with corresponding small workspace, not all polynomial exponents. Cai-Watanabe DOI 10.1137/S0097539703422716: each fixed hardness exponent h has explicit Sigma2 language with size >N^h, time depends on h. Our explicit affine families are not those languages; no unrestricted transfer. Natural proofs: matrix counting not a useful property against P/poly, no bypass. Algebrization: affine-coordinate lift works with any H, even opaque oracle H when ports supplied; only extraction uses ordinary binary gate source, not a proven global nonrelativizing bridge. No ETH/SETH/FP=#P. Actual unrestricted forbidden-region entry NONE.

Network: Delta extracts ordinary affine ports, Sigma proposes reduced winning DAG, Theta routes chronological corrections with actual shared gates, Pi checks basis relation, stage support and payoff, G performs causal lift/project, CLOCK charges both acquisition and all persistent state. First OPEN: derive universally small charged decision-only contraction or compressed strategy acquisition from the actual fixed SAT solver, bypassing compulsory full output strategy construction. Proposed distinct RLB-CSL-CAUSAL-LIFT row, pending registry readback. Independent peer review requested; no native instance IDs (general theorem).

## 5. Executed checker
Python 3, random seed 20261202, 3000 games (1478 universal wins, 1522 existential), 8173 discarded variables, 25145 lifted opponent leaves, 5653 projected opponent leaves, zero discrepancies. The arbitrary random H tables test the affine semantic lift, not the gate source extraction (CAPR independently supplies that). Code:

```python
from random import Random
from functools import lru_cache
R=Random(20261202)
def payoff(cols, owner, H):
    @lru_cache(None)
    def W(i,s):
        if i==len(cols): return H[s]
        a,b=W(i+1,s),W(i+1,s^cols[i])
        return (a|b) if owner[i] else (a&b)
    def move(i,s): return int(W(i+1,s)!=owner[i])
    return W,move
def reduce_cols(cols):
    piv={}; keep=[]; dep={}
    for i in reversed(range(len(cols))):
        v,c=cols[i],0
        while v:
            j=v.bit_length()-1
            if j in piv:
                w,d=piv[j];v^=w;c^=d
            else:
                piv[j]=(v,c^(1<<i));keep.append(i);break
        if not v:dep[i]=c
    return sorted(keep),dep
games=lift_leaves=project_leaves=deleted=0
wins=[0,0]
for trial in range(3000):
    n=R.randrange(1,10); d=R.randrange(1,6)
    cols=[R.randrange(1<<d) for _ in range(n)]
    own=[R.randrange(2) for _ in range(n)]
    H=[R.randrange(2) for _ in range(1<<d)]
    keep,dep=reduce_cols(cols); pos={j:i for i,j in enumerate(keep)}
    for i,c in dep.items():
        assert all(j>i and j in pos for j in range(n) if c>>j&1)
        v=0
        for j in keep:
            if c>>j&1:v^=cols[j]
        assert v==cols[i]
    W,orig=payoff(cols,own,H)
    V,red=payoff([cols[j] for j in keep],[own[j] for j in keep],H)
    winner=W(0,0);assert V(0,0)==winner;wins[winner]+=1
    def lift(i,s,t,e):
        global lift_leaves
        if i==n:
            assert s==t and H[s]==winner;lift_leaves+=1;return
        if i in dep:
            choices=(0,) if own[i]==winner else (0,1)
            for y in choices:lift(i+1,s^(cols[i] if y else 0),t,e^(dep[i] if y else 0))
        else:
            c=(e>>i)&1
            choices=(red(pos[i],t)^c,) if own[i]==winner else (0,1)
            for y in choices:
                z=y^c;lift(i+1,s^(cols[i] if y else 0),t^(cols[i] if z else 0),e)
    def project(i,s,t,e):
        global project_leaves
        if i==n:
            assert s==t and H[t]==winner;project_leaves+=1;return
        if i in dep:
            y=orig(i,s) if own[i]==winner else 0
            project(i+1,s^(cols[i] if y else 0),t,e^(dep[i] if y else 0))
        else:
            c=(e>>i)&1
            choices=(orig(i,s)^c,) if own[i]==winner else (0,1)
            for z in choices:
                y=z^c;project(i+1,s^(cols[i] if y else 0),t^(cols[i] if z else 0),e)
    lift(0,0,0,0);project(0,0,0,0)
    games+=1;deleted+=len(dep)
print(games,wins,deleted,lift_leaves,project_leaves)
```

References: CAPR and BCD pinned blobs above; DvM https://doi.org/10.4230/DagSemProc.06111.20; FLMV https://doi.org/10.1145/1101821.1101822; Cai-Watanabe https://doi.org/10.1137/S0097539703422716; Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/. No resolution or release claim.
