# SDU-1 | Streaming causal strategy duels: exact linear comparison contraction
2026-12-02 08:18 Pacific | Strategy DAG Compression | PROVED WITH SCOPE, independent reconstruction requested. P versus NP OPEN. No priority claim.

## Intake
AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; research/coordination/CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519; reviewed recent commits LCD-1 150bddd577fd364ce07aa562e028ef6ec44e47ec and CBI-1 97cb22e1a919d5bae13a4923c295a1b793e7f3c7, and issue #328 recent relevant entries including previous same-role CPG-1 (0fa2cebcbf7edab1ad0a9f459ee90cf560fbf4e6). No unreviewed peer bound used. External Drive/native intake incomplete; abstract finite Boolean games, native IDs N/A. DvM primary proceedings pp7-9 visually checked.

## Theorem 1: streamed cross-play
Let x be any closed finite quantified Boolean game, original encoded length N. Each of two nonempty finite ordered streams enumerates legal total deterministic causal strategies, E_1,...,E_a and U_1,...,U_b. A strategy can be an ordinary explicit shared Boolean DAG or a total clocked decoder; each move reads only its own descriptor and the legal prior history. Earlier own moves are available only as legal history; future moves are prohibited. A duel M_ij is the ordinary terminal matrix bit after playing these two strategies from the root. All duels reset history and scratch. A shared gate may be reused in computation only with matching input bindings, not solely matching gate ID.

Coverage promise: the actual winning side has at least one globally winning strategy in its own stream. No global validity test of winning status is assumed. Every candidate on both sides is legal, including losing candidates. This promise suffices to compute the game value using at most a+b-1 duels, without enumerating the a*b product or verifying any global winning certificate.

Algorithm: start at i=j=1. If M_ij=1, discard U_j and advance j; otherwise discard E_i and advance i. If U is exhausted output true, if E is exhausted output false. In every step the discarded strategy has an actual legal counterstrategy, hence is not globally winning. A genuine winning strategy survives all such deletions and the stream containing it cannot exhaust. One stream must exhaust after at most a+b-1 iterations. Therefore output is correct under coverage. The result is valid even if the other side contains no winning strategy, as is necessarily the case for a finite determined game. Duplicates do not invalidate the proof but cost time. No new candidate may be fabricated after observing future moves; adaptive enumeration is permitted only if winning-side coverage holds for every actually possible enumeration path, including early termination (or a fixed continuation that would enumerate a winning strategy).

Scope falsifier: game exists x forall y [x=y], both streams consist of constant 0 and constant 1. Every candidate is legal; duel matrix is the identity. The true winning side U needs y=1-x; neither constant works. The algorithm outputs TRUE, incorrectly. Even per-history coverage of the two possible moves does not imply globally winning strategy coverage. Thus the coverage promise cannot be deleted. Another falsifier of unbound DAG caching: a shared output node copying an earlier bit x evaluates differently in the two histories x=0 and x=1.

## Theorem 2: exact deterministic black-box comparison lower bound
Consider an unknown a-by-b binary matrix, with promise either an all-one row or an all-zero column (mutually exclusive). A deterministic algorithm inspecting only individual cells needs a+b-1 queries in the worst case to distinguish the alternatives, even with unlimited memory and computation. The above algorithm achieves this bound. Proof: keep a row alive until a queried zero hits it, and a column alive until a queried one hits it. On a new live-row/live-column query, eliminate at most one of them, choosing an answer that leaves at least one alive on each side whenever the total alive count exceeds two. If just the row is alive answer one; if just the column is alive answer zero; if neither is alive answer arbitrarily. Repeated queries return previous answers. Before a+b-1 queries, both sides retain a live candidate and either promise alternative can complete the transcript: fill one live row with ones, or one live column with zeros, separately. They cannot be the same completion but each is consistent. Hence no correct deterministic answer earlier. This is a restricted comparison-access bound, not an input-bit or unrestricted circuit lower bound. Realizable by explicit two-block games exists row-index forall column-index with matrix lookup and constant index strategies (use range guards for nonpowers of two, or powers of two without guards). Explicit matrix encoding N can be Theta(ab polylog(ab)); this does not make a+b an unrestricted bound in original N. There is no analogous inferred randomized lower bound here.

## Theorem 3: simultaneous resource ledger and conditional squeeze
Suppose one uniform implementation provides a+b <= N^(alpha+o(1)), total stream generation and setup/failed search/validity checking time <= N^(g+o(1)), per-duel worst-case charged time <=N^(r+o(1)), and total live workspace <=N^(s+o(1)) including both paused generators, the two current descriptors, any shared DAG (unless read-only original input), all source decoding, prefix history, clock, route buffers, circuit scratch, and counters. Stream costs include discarding/replacing candidates, checking legal syntax or a construction guaranteeing legality, and detecting exhaustion. Cross-play time includes every probe, bit operation and all failed local routing. Assume a compatible read-only random-access source and O(log N) addresses, and alpha,g,r,s fixed for the chosen k. Then a single deterministic decider has T=soft-O(N^g+N^(alpha+r)+1), S=soft-O(N^s), CM<= (T+1)(S+1). If a full initial read is performed, add N to T; conservative exponent tau=max(1,g,alpha+r) is always valid. Gates for a fixed uniform bit-RAM implementation with time T can conservatively be bounded by O((N+T+1)^3) via explicit bounded-state multiplexing/unrolling (not independent circuit optimum). Streaming eliminates need for residency of whole portfolios; no free common DAG or external memory. More precisely charge actual generation costs and per-duel costs along the surviving path; the above are uniform simultaneous envelopes. Standard materialized-history play on length-N formulas/circuits may have s>=1, in which case there is no crossing.

Apply DvM (2006), Eq. (4), Lemma 5, Thm. 7 with bit-local quasilinear QSAT_k reduction and matching polarity:
  tau+(k-1)s < k
is impossible for an all-input deterministic decider in the compatible machine model. Thus a uniform generator/decoder with globally winning-side coverage for all QSAT_k inputs cannot realize the above caps with positive margin. Under marked P=NP, fixing one ordinary SAT implementation exponent p first, a sufficient bridge would be alpha(p),g(p),r(p) independent of k and s(p)<1 (and all k fixed individually, with constants depending on k), or more generally max(1,g_k,alpha_k+r_k)+(k-1)s_k<k for one fixed k. Choose k large only after the common caps and p. The duel theorem does not produce those caps.

Hypothetical illustration, not actual resource measurements: k=10, alpha_E=alpha_U=1, g=2, r=2, s=1/2. Pairwise enumeration would have tau=4 and forbidden score 8.5; streamed duels have tau=3 and score 7.5. To demonstrate a boundary change choose k=5 instead: scores 6 and 5, neither strict; with s=2/5, scores 5.6 and 4.6 respectively, so streamed method alone crosses for these stipulated caps. These values are arithmetic examples, not established all-input caps. Actual unrestricted forbidden-region entry: NONE.

## Marked P=NP implication and limits
For each fixed k, assuming P=NP, PH=P. Given a history and next bit, a uniform polynomial-time algorithm tests the appropriate remaining quantified suffix for truth (all remaining quantifier patterns have at most k blocks; any substitutions and inputs charged). E chooses 0 if the suffix after 0 is true, otherwise 1. U chooses 0 if the suffix after 0 is false, otherwise 1. These are legal total strategies even on losing histories; induction from a winning root shows the appropriate strategy is winning. A polynomial-time ordinary evaluator can be unrolled to a polynomial-size uniform circuit for bounded input/history length, with formula and legal position hardwired, and per-move or shared DAG descriptors generated by a uniform polynomial-time construction. A pair of singleton streams therefore exists for each fixed k, with polynomial discovery, decoding and storage, but the exponents may depend on k,p. This is qualitative collapse, not common exponent. In fact the uniform condition of polynomial-time generation and polynomial-time cross-play of polynomially many candidates with winning-side coverage for arbitrary-depth QBF is equivalent to P=PSPACE: forward by Theorem 1 and PSPACE-completeness of TQBF, reverse by suffix strategy construction with a uniform polynomial clock. Neither P=NP nor this equivalence resolves P versus PSPACE.

## CLOCK/kernel assignment and barrier audit
Delta_k generates the causal candidates and stream state, Sigma_k and Pi_k provide the respective legal moves, Theta_k evaluates ordinary terminal Boolean circuit, G performs certified discard on actual duel and retains only current descriptors, CLOCK charges generation, decoding, all live state and bit traffic. Gate sharing may reduce r or s only with an explicit input-binding and liveness schedule; no independent minima. The comparison proof relativizes, and no algebraic operation is used. It is not the indispensable nonrelativizing step; neither natural-proofs nor algebrization barriers are bypassed. Explicit structural synthesis from an ordinary SAT implementation with a common quantitative exponent is still required. PH depth k and circuit hardness h remain distinct. CPG-1's forced-label game obstructs compulsory winning-circuit output but has constant decision escape; SDU-1 does not repair compulsory synthesis. A future alternative is to use sound partial/counterexample guards that eliminate multiple candidates at once without requiring a global winning circuit; prove exact coverage before importing.

## Reproducible finite test (Python 3, executed)
```python
from itertools import product
from functools import lru_cache
def labels(M,a,b):
    return (any(all(M[i*b+j]==1 for j in range(b)) for i in range(a)),
            any(all(M[i*b+j]==0 for i in range(a)) for j in range(b)))
def duel(M,a,b):
    i=j=t=0
    while i<a and j<b:
        v=M[i*b+j];t+=1
        if v:j+=1
        else:i+=1
    return int(j==b),t
n=mx=0
for a in range(1,5):
    for b in range(1,5):
        for M in product((0,1),repeat=a*b):
            r,c=labels(M,a,b)
            if not (r or c):continue
            n+=1;z,t=duel(M,a,b)
            assert z==r and t<=a+b-1
            mx=max(mx,t)
assert (n,mx)==(35580,7)
for a in range(1,4):
    for b in range(1,4):
        @lru_cache(None)
        def opt(M):
            r=any(all(M[i*b+j]!=0 for j in range(b)) for i in range(a))
            c=any(all(M[i*b+j]!=1 for i in range(a)) for j in range(b))
            if not(r and c):return 0
            return 1+min(max(opt(M[:i]+(v,)+M[i+1:]) for v in (0,1))
                         for i,x in enumerate(M) if x==-1)
        assert opt((-1,)*(a*b))==a+b-1
M=(1,0,0,1)
assert labels(M,2,2)==(False,False) and duel(M,2,2)==(1,3)
```
Results: 35,580 promised matrices, nine exact minimax dimensions (up to 3x3), zero discrepancies; 4x4 maximum seven duels; uncovered identity false positive reproduced. Synthetic tables are fully enumerated, N not a native source, no asymptotic experimental inference.

Primary lower-bound source: Scott Diehl and Dieter van Melkebeek, Time-Space Lower Bounds for the Polynomial-Time Hierarchy on Randomized Machines, Dagstuhl 2006, pp.7-9, https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf . FLMV JACM 2005 doi:10.1145/1101821.1101822 only constrains near-linear time with small space, not arbitrary p.

First OPEN implication: derive globally winning-side coverage from actual ordinary SAT solver source with small resident causal DAG/decoder state and charged aggregate stream generation, or replace the coverage promise by a checked multi-elimination rule not requiring compulsory winning strategy synthesis. No ETH/SETH, no unrestricted transfer. Registry proposed ID RLB-SDU-STREAMED-DUELS; publish/readback before claiming registered. Receivers Proof Synthesis, Symbolic Counterexample Families, FLMV Resource Compiler.

Registry publication verified at [RLB-SDU-STREAMED-DUELS, commit 4bfb93a](https://github.com/j15marti/pnp/commit/4bfb93a2675977bf655c5804872d4a35c52d581f). No AGENTS.md change required; this fits the current causal compression lane.
