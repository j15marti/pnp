# CMW-1 | Weighted checkpoint capacity and matched-resource profile falsifier
2026-12-02 01:47 Pacific. Cumulative Memory Transfer. PROVED WITH SCOPE; independent review pending. P vs NP OPEN.

Intake: AGENTS.md 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519; revised manuscript (alternation_squeeze_2026-11-30); SCWD-1 at 5619f3da043097751d8f97c8bd2996afebc05e45; recent commit metadata WSI/LCW 2e40bbabe43641909faf8c5fd858f9d918884e07. No native instance or external reviewer theorem imported; external intake incomplete. Native IDs N/A.

## Model and exact lemma
Fix an explicitly serialized deterministic run with times 0,...,T and checkpoint cost w(t)>=1 bits. Restrict to chronological full-state checkpoint trees: internal interval [a,b] partitions at distinct interior integer times; the bank cost is sum w(t) at cuts. A leaf costs b-a replay steps. There are at most d internal levels (d=k-1 in standard k-block checkpoint architecture). Every root-to-leaf path has sum of bank costs plus replay length <=B. Endpoint initialization, comparison, directory/address and branching costs are deliberately omitted for the lower bound; they are nonnegative. No compressed/delta states, arbitrary semantic shortcuts or oracle transitions are covered.

If [a,b] is a plateau in which every strictly interior time has w(t)>=s (integer s>=1), L=b-a, then
 L <= K_d(B,s),
 K_0(B,s)=B,
 K_d(B,s)=max_{1<=m<=floor(B/s)+1} m K_{d-1}(B-(m-1)s,s).
Proof: clip each interval to the plateau and discard zero-length intersections. At a node with m nonempty children there are at least m-1 interior plateau cut points; thus the bank consumes >=(m-1)s. Each child has remaining budget <=B-(m-1)s. Induction gives the recurrence; early leaves covered by unary dummy levels. For constant w=s it is exact in the idealized cost model: partition into m equal integer child lengths K_{d-1}, repeat with an optimizing integer m. Any shorter interval is feasible by clipping, which cannot increase bank or replay cost.
Unrolling the recurrence gives max of r product(m_i) subject to r+s sum(m_i-1)<=B, integer r>=0, m_i>=1. AM-GM applied to r and s m_i gives
 L <= (B+d s)^(d+1)/((d+1)^(d+1) s^d),
 B >= k (L s^(k-1))^(1/k) -(k-1)s, k=d+1.
If B<s, no cuts inside plateau and B>=L. For all s, a plateau of length L>=s requires B>=s and hence B=Omega_k((L s^(k-1))^(1/k)). These are necessary for the stated bank architecture, not lower bounds against arbitrary alternating verification.

Peak lemma: if charged live width grows by at most g bits per step, each non-root leaf start is some ancestor checkpoint and therefore costs <=B. Initial size w(0) charged separately. Within leaf <=B transitions, peak width S<=max(B,w(0))+gB. This requires checkpoint representation cost >= live width and the bounded-growth assumption. Therefore pure CM^(1/k) cannot be universal for this full-state architecture for k>2: write N cells and erase them, T,S=Theta(N), CM=Theta(N^2) up to log factors, yet B=Omega(N/polylog N). Constant output gives an unrestricted trivial escape.

## Matched T,S,CM, different optimal exponent
Two fixed ordinary bit/word-addressed programs on length N (can ignore contents, return zero), using logarithmic counters and explicit charged live bits, up to polylog overhead:
A: allocate/write N cells, retain them for N^2 steps, erase. T=soft-Theta(N^2), S=soft-Theta(N), CM=soft-Theta(N^3). Plateau lemma for k=3 yields B=Omega(N^(4/3)), equal-spacing explicit checkpointing gives soft-O(N^(4/3)).
B: repeat N times: write N cells and erase them before next repetition. Same exponents (tau,sigma,mu)=(2,1,3). Cut between repetitions where state has only O(log N) bits; bank costs soft-O(N), terminal replay soft-O(N), endpoint initialization/comparison soft-O(N); B=soft-Theta(N) (peak lemma). At most one internal layer suffices. Deterministic acquisition of this particular partition is clock-computable. Both have same leading global resource triple but a polynomially different optimum inside the restricted architecture. Explicit serialization means resident cells cannot be replaced by a succinct all-ones descriptor for this bound. Both computations decide a constant function, so unrestricted decision time can be O(1). Neither lower bound transfers to SAT.

## Conditional transfer and first OPEN
A small tree for a true trajectory is only a completeness witness. Alternation-saving complementation must also be sound on malformed banks / subintervals with supplied starts. Do not infer a general k-block simulation from the optimum on each genuine trace alone. Sufficient additional contract: a uniform, efficiently checkable allowed-cut system with per-depth time/size caps and coverage for all capped segment computations (including supplied starts), or an independently proved polarity-preserving first-error induction with appropriate local budgets. Charge bank construction as guesses in alternating time, directory bits, failed choices, decoding, virtual original-input accesses, endpoint loading/comparison, malformed timeout paths. No deterministic acquisition inferred.
Under that contract a common all-input B=N^(z+o(1)), z<1, for actual QSAT_k would contradict Diehl-van Melkebeek Eq(3)-(4), Lemma 5, Theorem 7 (bit-local quasilinear reduction, proper polarity). Ordinary deterministic classical forbidden region tau+(k-1)sigma<k remains verified. Existing manuscript hybrid mu+(k-2)sigma<k, sigma<1 is separately scoped to serialization and capped segment simulation. This lemma does not improve that general bound; instead gives a test to reject overoptimistic full-state profiles and motivates source-dependent checkpoint schedules.
MARKED CONTRADICTION ASSUMPTION: P=NP, fix one uniform SAT solver time O(Q^p), arbitrary finite p>=1 before choosing k,h. The ordinary collapse supplies polynomial per-level algorithms, not the common sublinear branch cap or semantic compression. A conservative explicit recursive compiler can have exponent p^k (or larger if implementation adds polynomial overhead), space <= time, CM <= (T+1)(S+1). No forced crossing. The desired structural G must bypass sustained full-state transport by exact source-dependent residual semantics without moving the cost into verification/acquisition. It has not been constructed. END ASSUMPTION.
Kannan/Cai-Watanabe gives fixed h circuit hardness >N^h in Sigma_2^P with hardness-dependent time O(N^(h^2+h)); h independent of PH depth k. No b(2h)<=b(h)+O_p(1) derived. All resource caps of a single run must remain simultaneous; no independent minima, no free calls or discoveries. For a deterministic implementation time T includes all such work, S<=O(N+T), CM<=(T+1)(S+1), conservative ordinary circuit gates O((N+T)^3) for standard bounded-bit RAM simulation; no subcritical circuit cap follows from our tree bound. Natural-proofs largeness/constructivity/usefulness not established; plateau argument purely combinatorial, not a nonrelativizing separation, and no algebrization bypass.

Sources: https://doi.org/10.4230/DagSemProc.06111.20 (visually inspected PDF pp.7-9, Eq 3-4/Lemma 5/Thm 7); https://doi.org/10.1145/1101821.1101822 FLMV (simultaneous restricted-space SAT exclusion, not all p); https://doi.org/10.1137/S0097539703422716 Cai-Watanabe; https://arxiv.org/abs/1609.04449 Blocki-Zhou (NP-hardness of minimizing cumulative black pebbling cost, not SAT time lower bound); https://eccc.weizmann.ac.il/report/2008/005/ Aaronson-Wigderson. No ETH/SETH, FP=#P or crypto hardness premise.

## Reproducible finite checks
Executed Python checker: 1,664 constant-profile comparisons against exhaustive partition-tree optimization; 156,546 plateau inequalities on all ternary interior profiles up to seven steps, depths 0..2; zero discrepancies. This tests arithmetic only, not unrestricted complexity.
```python
from functools import lru_cache
from itertools import combinations, product
@lru_cache(None)
def capacity(d,B,s):
    if d==0: return B
    return max(m*capacity(d-1,B-(m-1)*s,s) for m in range(1,B//s+2))
def brute_cost(w,d):
    @lru_cache(None)
    def f(a,b,depth):
        if depth==0: return b-a
        best=b-a
        for mask in range(1,1<<(b-a-1)):
            cuts=[a+i+1 for i in range(b-a-1) if mask>>i&1]
            edges=[a]+cuts+[b]
            best=min(best,sum(w[i] for i in cuts)+max(f(i,j,depth-1) for i,j in zip(edges,edges[1:])))
        return best
    return f(0,len(w)-1,d)
cnt=cnt2=0
for s,d,L,B in product(range(1,5),range(4),range(1,9),range(13)):
    assert (brute_cost((s,)*(L+1),d)<=B)==(L<=capacity(d,B,s))
    cnt+=1
for L in range(1,8):
    for interior in product(range(1,4),repeat=L-1):
        w=(1,)+interior+(1,)
        for d in range(3):
            B=brute_cost(w,d)
            for s in range(1,4):
                for a,b in combinations(range(L+1),2):
                    if all(w[i]>=s for i in range(a+1,b)):
                        assert b-a<=capacity(d,B,s)
                        cnt2+=1
print(cnt,cnt2)
```
Registry candidate RLB-CMW-PLATEAU: scoped exact weighted checkpoint capacity/peak lower bound; send via #328; no peer/shared file overwrite under current role-only instruction. Actual unrestricted forbidden-region entry: NONE.
