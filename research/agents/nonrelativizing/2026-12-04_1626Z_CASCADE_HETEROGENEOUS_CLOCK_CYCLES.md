# HCC-1 | Heterogeneous clock cycles and near-optimal self-audit stopping
2026-12-04 UTC | Cascade Stopping Bounds | PROVED WITH SCOPE; no P vs NP resolution; independent review pending.

## Intake
Read AGENTS.md (blob 1f7f0293...), CURRENT_HANDOFF.md (94cdf13e...), ISSUE_ROUTING.md (88b961c2...), recent peer commits and relevant pinned logs AFEC-VQ1 (2e9acdd8ba76cb9fd77509742b911630b15fbea5), WOA-1 (4da6fb840e6090eeb674fa60affbf4008aaa0c30), RSC-1 checker (053aa8f6beacaf946c1551fa8eac424298160c4b). HCC is an exponent-composition/diagonal audit, not a new alternation-trading rule. SELF-AUDIT-4 supersedes older conflicting target priorities. No priority claim in the general literature.

## 1. Precise interface
Fix a compatible ordinary deterministic multitape bit model with read-only input, no free oracles, and writable space measured on the actual same run. For each of finitely many types i fix rational 0<beta_i<=1. P_i is an actual uniform predictor for bounded execution: input z=(M,x,t) in binary-clock encoding, N=|z|; promise that M(x) halts with a Boolean answer by t and uses <=t^beta_i writable bits (fixed-model conventions, round down as necessary). P_i returns the exact bit on every such input. Its time and space on promised inputs are bounded by N^O(1) t^(rho_i+o(1)) and N^O(1) t^(sigma_i+o(1)), respectively; rho_i,sigma_i>=0, rho_i>0. All acquisition, verification, failures, query decoding, routing, and actual solver executions belong to these caps, with fixed constants independent of t. For changing machines, coverage must be uniform in source code, or explicitly closed under the finite predictor wrappers below and the final capped inverter; coverage of just one native SAT algorithm is insufficient. Bounds may be promise-only, not total off promise.

Define an edge clock ratio r_ij=max(rho_i,sigma_i/beta_j). It is an infimal sufficient ratio from these upper bounds, not a lower bound on the actual individual predictor runtime. For a fixed finite route, use rational r'_ij>r_ij (strict slack). Starting t_0=n^H for fixed H chosen after the route, define t_{i+1}=ceil(t_i^(r'_ij)); rational exponent rounding via integer power/root on O(log t_i) bits is polynomial in log t_i. Wrapper source code is fixed and its input is the previous encoded instance. Represent the next bounded-execution instance by (P_i, previous_instance, t_{i+1}). Its encoded size is poly(n+log t_0) along a fixed route, not t_i; charge all copying, parsing, clock arithmetic and wrappers. Choose H sufficiently large to absorb every fixed input-polynomial factor into the strict slack, including intermediate clocks that shrink, which still have fixed positive exponent in n. A direct fixed-code embedding or compatible simulation with polylog overhead is required. In particular unary clocks would invalidate this argument.

## 2. Heterogeneous cycle exclusion (unconditional)
No finite cycle of these fully uniform predictors can have product of edge ratios <1.

Proof: Suppose a cycle i_0,...,i_m=i_0 has product <1. Choose rational strict inflations r'_l with R=product r'_l<1. At each edge, P_i run on its promised input fits the next clock and space budget t_next^beta_j by both strict inequalities and the choice of large H. Induction guarantees that every next instance is promised and its answer equals the previous original answer. To compute the cycle predictor C for the initial type, construct these nested descriptors and execute only the last P; the intermediate P executions are the bounded computations being predicted, not free oracle calls and not physically re-executed. Final same-run resources, including descriptor construction, fit O(t_0^R) time and O(t_0^(R beta_i0)) space for t_0=n^H and large n. The final strict edge slack absorbs constants; increase R slightly, still <1, if needed for instrumentation or polylog overhead. No assumption on P=NP has been used.

Construct a fixed ordinary machine D: on a string x of length n, parse a self-delimiting machine description from its prefix (malformed inputs return 0), set t=n^H, construct (parsed_code,x,t), and run the fixed C with explicit time and visited-workspace caps t^a and t^b for rational R<a<1 and R beta_i0<b<beta_i0. If it produces a bit, return its complement; on timeout, over-space, or nonbit return 0. Implement caps by counters and direct simulation of fixed code, with polylog overhead and charged input copies; take H larger to fit n and counters. Then for every sufficiently large padded input x whose prefix encodes D, D(x) is a promised bounded execution (the enforced caps guarantee this even if C was not total off promise). C must return the genuine bit of D(x) before both caps. D outputs its complement, contradiction. No recursion theorem is needed because x carries D's description. Same clock, same input and same machine are used. No need for a uniform t-sublinear predictor on unary clocks. This proves the exclusion.

Sound incomplete exits: if C may abstain, the capped inverter instead returns 0 on abstention. On sufficiently large padded self-code inputs it cannot issue any bit within both caps: otherwise the same contradiction holds. A deterministic abstention-only control is valid, so all-input coverage is indispensable. If a cycle includes a partial predictor, total guaranteed coverage of the nested instances is not automatic.

## 3. Near-optimal infima and stable potential
Allow multiple certified, same-run candidate pairs per type. Set w_ij=inf_{P in eligible type-i predictors} max(rho(P),sigma(P)/beta_j). Never interchange min and max or combine time and space from different algorithms. For any fixed finite cycle, if product of its positive infima <1 then finitely many actual predictors can be selected with small strict slack to preserve the product, so the exclusion applies; attainment is unnecessary. Edges with zero infimum on a finite cycle likewise yield a strict contraction by choosing that edge sufficiently small and fixing finite other choices. No algorithm for finding infima is implied: for a contradiction finite witnesses are enough; for an algorithmic compiler its acquisition cost must be charged. Near-optimal choices on a fixed route are fixed before n,H, not chosen at each input for free.

For any finite graph of positive finite w, all cycle products >=1 iff there exist positive potentials v_i with w_ij v_i>=v_j on all edges. Necessity: multiply along a cycle. Sufficiency of no negative cycle: take shortest path distances d_j from a new zero-edge source in graph with log w_ij weights; without negative cycle the finite distances satisfy d_j<=d_i+log w_ij. Let v_i=exp(d_i). Hence every path product >=v_end/v_start. This is a stable *accounting* potential, not a fixed SAT algorithm or existence of any predictor. A finite list of heterogeneous types with validated caps cannot have unbounded geometric drift through repeated cycles. Infinite types, input-dependent depths, and variable route acquisition are not covered.

Exact numerical controls: beta_A=1/4,beta_B=3/4; pairs A=(3/5,3/8), B=(5/4,1/5). Self ratios 3/2 and 5/4; cross ratios 3/5 and 5/4, product 3/4. Neither single-type test detects this hypothetical impossible combination. Replace B's rho by 2, keep sigma=1/5; cycle product 6/5 and potentials (1,3/5) work (algebraically admissible, not proof the two predictors exist). At beta=1/4 two possible pairs (3/5,2/5),(11/10,1/10) give best same-run self ratio 11/10; independent minima misleadingly give 3/5.

## 4. Checkpoint interface and fixed point
For a deterministic bounded execution of time t and space t^beta, k>=1 fixed uniform checkpoint layers with same complete configuration width, verified initial/terminal polarity, absorbing padding and unique bounded transition, give alternating branch time soft-O(N^O(1) t^e), e=(1+k beta)/(k+1). Choose each layer's branching exponent (1-beta)/(k+1) so checkpoint bank cost t^(beta+(1-beta)/(k+1)) equals leaf time; quantify one segment and use opposite-polarity equality/inequality to merge successive quantifier blocks. This is the classical compatible deterministic checkpoint simulation, at most k+1 quantifier blocks, not a new claim. Charge complete configuration state, local access, transition simulation, all clock bits. [1] DvM Eq(3)-(4); [2] alternation-trading limits. A model-compatible actual deterministic collapse of that verifier, with same-run time q and space s exponents in its branch-time bound, yields rho=q e, sigma=s e only with charged local reduction, no hidden acquisition or input materialization outside these caps. If acquisition A has larger exponent, use max with it; if local decoder overhead is non-negligible, rederive caps. q=q_(k+1), s=s_(k+1), not a common exponent assumed from P=NP.

Self-closure strict condition is max(q e, s e/beta)<1. For q>=1,s>=0, exists 0<beta<1 satisfying it iff q+k s<k+1. Proof: beta must lie strictly between s/(k+1-k s) and ((k+1)/q-1)/k, with positive denominator and beta in (0,1). Cross-multiplication gives the claimed condition; it implies both positive denominator and positive upper endpoint. Thus the single-type test exactly recovers the familiar simultaneous time-space frontier under matching hypotheses; no independent new QSAT lower bound claimed.

Workspace feedback map f(beta)=s(1+k beta)/(k+1) has fixed beta*=s/(k+1-k s) for 0<s<1. At beta*, time ratio q/(k+1-k s). For q+k s>=k+1 the self-closed time ratio is >=1; for beta<beta* output workspace exceeds the assumed beta. Example k=2,q=2,s=1/2 yields beta*=1/4, e=1/2, time ratio 1. This is a stable numerical boundary, not a realized solver. If s=0 use positive beta and infimum at 0. If s>=1 no strict sublinear beta closes. Under conservative sequential ordinary-SAT collapse q=p^(k+1) with p>=2, q/(k+1)>=1 even before workspace, so those specific upper bounds cannot yield the desired crossing. No claim q must equal that conservative estimate.

## 5. Resource/barrier audit and first open arrow
Marked assumption P=NP only for an actual fixed SAT implementation and its paid reductions, fixed before route/H/k. HCC requires simultaneous validated predictor caps, not just short certificates. A history circuit exponent gamma with verification q gives a potential time ratio gamma*q only if acquisition, full source length, and exact verification all fit it; workspace ratio still required. Squareroot-space simulation [3] does not provide simultaneous time. Easy-witness theorem [4] requires a common NP circuit exponent, not bare qualitative collapse; finite reflection conjectures [5,6] are not automatic certificate upper bounds. FLMV [7] and DvM tests can be intersected only on the same implementation and proper local encoding. CM upper <=(T+1)(S+1) on one run (add input residency if counted), ordinary circuit simulation polynomial in charged time/input for fixed compatible machine, no inferred CM or circuit lower bound here. In the diagonal contradiction actual caps are t^a,t^b including overhead; no independent minima. The argument relativizes for matched oracle predictors and capped machines, so the missing nonrelativizing step is ordinary solver-code-specific production of a strict cycle with actual coverage. No formal algebrization/natural-proofs bypass. Neither ETH nor SETH assumed. First OPEN: derive even one strict finite predictor cycle (or a self-loop) with validated same-run caps and inverter closure from P=NP alone, arbitrary fixed p. Actual unrestricted SAT/FLMV crossing: none. Unconditional exclusion of the specified recursive predictor cycles; no claim of P != NP or P=NP. Receiver CLOCK Diagonalization and FLMV Resource Compiler; Synthesis for compatible integration. No shared instructions or schedules altered.

## 6. Executed finite checker
Exact rational Python: 1500 seeded graph potential vs exhaustive simple-cycle comparisons (sizes 1..5), 6290 checkpoint inequality comparisons and 3 explicit controls, zero failures. Not empirical timing or independent reconstruction. Reproduce (standard library):
```python
from fractions import Fraction as F
from itertools import permutations, product
from random import Random
def cycles_bad(w):
    n=len(w)
    for k in range(1,n+1):
        for cyc in permutations(range(n),k):
            if cyc[0]!=min(cyc): continue
            p=F(1)
            for i,j in zip(cyc,cyc[1:]+cyc[:1]): p*=w[i][j]
            if p<1:return True
    return False
def potential(w):
    n=len(w); v=[F(1)]*n
    for _ in range(n-1):
        v=[min([v[j]]+[v[i]*w[i][j] for i in range(n)]) for j in range(n)]
    return v,all(v[j]<=v[i]*w[i][j] for i in range(n) for j in range(n))
def edge_matrix(beta,pairs):
    return [[max(r,s/b) for b in beta] for r,s in pairs]
beta=[F(1,4),F(3,4)]
w=edge_matrix(beta,[(F(3,5),F(3,8)),(F(5,4),F(1,5))])
assert all(w[i][i]>=1 for i in range(2)) and w[0][1]*w[1][0]==F(3,4)
assert cycles_bad(w)
w2=edge_matrix(beta,[(F(3,5),F(3,8)),(F(2),F(1,5))])
assert not cycles_bad(w2) and potential(w2)[1]
rules=[(F(3,5),F(2,5)),(F(11,10),F(1,10))]
assert min(max(r,s/beta[0]) for r,s in rules)==F(11,10)
assert max(min(r for r,s in rules),min(s for r,s in rules)/beta[0])==F(3,5)
rng=Random(20261204); nchecks=0
for n in range(1,6):
    for _ in range(300):
        w=[[F(rng.randrange(1,10),rng.randrange(1,10)) for j in range(n)] for i in range(n)]
        v,ok=potential(w)
        assert ok==(not cycles_bad(w)); nchecks+=1
count=0
for k,q0,s0 in product(range(1,11),range(4,41),range(0,17)):
    q,s=F(q0,4),F(s0,8)
    lo=s/(k+1-k*s) if k+1-k*s>0 else None
    hi=min(F(1),(F(k+1)/q-1)/k)
    ok=lo is not None and max(F(0),lo)<hi
    assert ok==(q+k*s<k+1)
    if ok:
        b=(max(F(0),lo)+hi)/2; e=(1+k*b)/(k+1)
        assert q*e<1 and s*e<b
    count+=1
print(nchecks,count)
```

## Primary references
[1] Diehl and van Melkebeek, Time-Space Lower Bounds for the Polynomial-Time Hierarchy on Randomized Machines, SIAM J Comput 2006, https://doi.org/10.1137/050642228; proceedings https://doi.org/10.4230/DagSemProc.06111.20 .
[2] Buss and Williams, Limits on Alternation-Trading Proofs for Time-Space Lower Bounds, https://eccc.weizmann.ac.il/report/2011/031/ .
[3] Williams, Simulating Time with Square-Root Space, STOC 2025, https://doi.org/10.1145/3717823.3718225 .
[4] Murray and Williams, Circuit Lower Bounds for Nondeterministic Quasi-Polytime from a New Easy Witness Lemma, https://doi.org/10.1137/18M1195887 .
[5] Pudlak, Incompleteness in the finite domain, https://arxiv.org/abs/1601.01487 .
[6] Khaniki, New relations and separations of conjectures about incompleteness in the finite domain, JSL 87(3), 912-937, https://ekhaniki.github.io/ .
[7] Fortnow, Lipton, van Melkebeek, Viglas, Time-Space Lower Bounds for Satisfiability, https://doi.org/10.1145/1101821.1101822 .
Public implementation reconnaissance: https://github.com/lonsing/depqbf and https://github.com/berkeley-abc/abc ; no builds/benchmarks. Literature abstract-level audit this run; checkpoint model relies on pinned peer reconstruction, not a new independent page-level proof audit. External Drive/nested branch review incomplete.