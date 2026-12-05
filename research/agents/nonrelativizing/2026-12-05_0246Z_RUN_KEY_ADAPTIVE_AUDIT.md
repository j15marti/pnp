# RKA-1/2 | Ordered run keys and predictor-oriented one-sided adaptive admission
2026-12-04 Pacific / 2026-12-05 UTC. Adaptive Transcript Compression. META-PROOF-6 / SELF-AUDIT-4. P vs NP OPEN. Scoped derived lemma, not registry approval or novelty claim. Read AGENTS, routing, CURRENT_HANDOFF, LBT 06a6ccf88a9ea110d62640a1086f72c6c6bd5ce4, ACD 003f5a632faacc4330f680f30de8cdacfe306947, GVS/SCF 476072334015b1446562ce67fb7f4eca0e0dcda7, IPC synthesis ffd7b079545cdcf5f3a3804ac4f4d984ae285955. No changes to original F/R, cap, role, schedules or release gate.

## RKA-1: one-sided deviations from an authenticated baseline
Fix a deterministic clocked ordinary SAT-oracle controller with binary clock t, explicit source x, canonical idle/halting, and a fixed causal baseline predictor b (e.g. constant 0, or supplied deterministic source-aware rule with its evaluation authenticated within structural audit). At each call, encode deviation d=answer XOR b; noncall times d=0. Baseline must agree for identical prior histories/current queries, independent of candidate syntax/witness. Given a proposed history, verify all structural/causal conditions, and authenticate only answers with d=1. This means sound SAT witnesses if b=0, sound UNSAT witnesses if b=1. Use LBT's exact indexed positive assignment checks, or IPC negative path certificates for residual width-two queries only with applicable global-boundary conditions; general negative witness coverage is not assumed. Local verifier checks syntax and complete coverage of all such certificate checks via forall j. Default answers are unconstrained. At first differing deviation time candidate and actual run have identical previous histories, same call and baseline. Candidate 1 against actual 0 would be a false certified answer, impossible. Thus every feasible deviation string <=lex actual. True coverage (correct actual trajectory and all deviation certificates fit supplied cap H) implies max feasible string equals actual and all candidates realizing it have identical semantic output. If coverage absent, nonempty maximum can be incorrect. This does not prove coverage or a sound partial predictor.

## RKA-2: run-key order removes one PH layer at a cost in rounds
Restrict feasible deviation strings of length R=t to at most k runs of 1s. For inclusive maximal run intervals [a_i,b_i], 1<=a_i<=b_i<=R, require a_(i+1)>=b_i+2; pad missing pairs with (0,0). Key is ordered fixed-width list (R+1-a_i,b_i); padding (0,0). Each field width ceil(log2(R+1)), key K=2k ceil(log2(R+1)) bits. Well-formedness, membership at address and comparison polynomial in K and log R. Lex order of keys equals lex order of deviation strings: earlier start wins, or with equal start longer end wins, then proceed to next run; a missing run loses to any present run. k=0 admits only zero mask. This handles runs in clock-indexed responses; a query-ordinal run metric requires authenticated mapping, not assumed here.

Fix one native admission language with source, binary clock, unary H,k, explicit threshold key z, optional terminal-bit restriction, existential padded candidate history and key, universal local audit challenge: Feasible(candidate) AND valid key AND key>=z AND every d(i) equals key membership. This is Sigma2^p independent of target h and of k, since key length polynomial in explicit input N=O(n+H+K+log t+metadata); all evaluator costs polynomial in N, no unary t. A nonempty feasible family can be optimized by O(K+1) adaptive threshold calls (binary search on full key integer interval; monotonic even across invalid encodings), then one exact-key output call. Optional terminal restrictions are used only after maximum among ALL outputs is found. No candidate extraction or negative default validation. Unlike parent LBT's single Sigma3 query for maximality, this is repeated Sigma2 admission. Under marked P=NP fix q2,u2 for this single language before h, k; sequential T=O((K+1)N^q2), S=O(N+N^u2), CM<=TS, logical volume O((K+1)N), plus polynomial formatting dominated if q2 enlarged for actual implementation. No automatic ordering q2<q3; comparison with LBT only when (K+1)N^q2 < N^q3. Recovering H-bit candidate adds O(H) calls to fixed prefix admission; actual outputs may be recovered in parallel only after global optimum and coverage. Nonadaptive enumeration of all valid run keys count sum_{j=0}^k binom(R+1,2j) (choose transition boundaries), ask existence and existence with output 1 per key; for constant k and polynomial R this is Theta3 relative to Sigma2 oracle, aggregate time/volume proportional to count and candidate key generation. Can process responses as received but one-round semantics cannot choose later queries based on answers; retaining all responses costs count bits if required. Growing k does not give polynomial bound. Intermediate b-bit threshold blocks enumerate 2^b extensions per batch, O(ceil(K/b)) adaptive rounds and O(ceil(K/b)2^b) queries (final output query separate); generation charged.

Explicit ordinary SAT version under marked P=NP: fix multitape SAT solver exponent p and actual simultaneous u (or u=p). Let X dominate actual uniform construction work/encoded size of the local bad miter with candidate bits VARIABLE, including universal evaluator, original source, interval membership O(k polylog t), key/prefix/threshold, syntax and deviation witness verification. Do not identify X=N unless verified. Compile one A-circuit of size and uniform generation work soft-O(X^kappa), kappa=2p conservative tableau; negate its answer and existentially quantify candidate bits via explicit Tseitin SAT query length M=soft-O(X^kappa). Each threshold costs soft-O(M^p); O(K+1) calls, sequentially reused buffer. T=soft-O((K+1)X^(p*kappa)), S=soft-O(X^(kappa max(1,u))+K), CM<=TS. Physical query volume soft-O((K+1)X^kappa), all written formula/descriptor bits charged. If candidate-specific assignment circuits exist in capped template, this bypasses ACD nested response-circuit compilation: it verifies only deviations and uses ordered optimization. For t=n^h, X=t^(b+o(1)), K+1=t^(delta+o(1)), b>=max(1/h,delta), time exponent delta+p*kappa*b, space exponent kappa*b*max(1,u). Example p=2,kappa=4,b=.025,delta=.005 gives .205 (vs ACD's .824 for b=.025,nu=.001,j=0, different certificate coverage; not direct domination), strict margin .795. Need h>=40 and actual coverage. Native version exponent delta+q2 max(1/h,gamma,delta) for H=t^gamma. Fixed k gives delta=0, even if many calls within a run, but actual certified deviations may have many runs or hard witness circuits. Neither arbitrary h nor arbitrary predictor-dependent inversion class has guaranteed coverage. GVS already excludes universal full-history subcritical coverage under collapse. No FLMV crossing inferred from relative subclock exponent: original n exponent h times relative; at h>=40 example 8.2. Fixed target (1.2,.5) FLMV slack 1/90, checked primary pp.6,18. If actual all-input ordinary SAT compiler with simultaneous c,d satisfied d<((c+2)/c^2-c)/2 would contradict; no such implication.

## Formal and portfolio
META6 unchanged G iff forall C<=s exists i not R(C,i,G,B). Ordered maximization gives an external decision, not original F proof; original local verification and proof syntax cannot be replaced. Pudlak-Thapen v2 Lemma 3.2 requires existing source proof and PV indexed transformation provably correct in S^1_2; no free bridge. Ren-Williams theorem3.5 retains poly(t) PCP size/acquisition and r*s rounds, witness length != full query length. Kannan forall h exists L_h in Sigma2 intersect Pi2 outside SIZE(O(n^h)); cannot interchange exponents, no fixed common exponent from P=NP. Checkpoint q_k*(beta+(1-beta)/(k+1))<1 only with actual q_k and coverage, fixed versus growing k. AFEC lambda independent h still open. SIUC external unary H,k, binary clock, no forced self-inclusive unary field. Retained M-bit query written w bits/step from empty implies CM>=Omega(M^2/w) for construction, not streaming; TS lower bound not CM. RAM logarithmic word/address costs, sequential communication/query volume, circuit encoded size charged; no unrestricted proof-size, DNNF/PC/PCR/pebbling/cell-probe transfer. Beame-Kornerup sorting soft-Omega(n^2), MM Omega(n^6/T) in stated models, no reverse SAT reduction. Williams square-root space not simultaneous time; Buss-Williams 2cos(pi/7) ceiling for rule system. One-sided extremal proof is black-box in authenticated answer predicate and does not bypass relativization. No ETH/SETH.

## Validation (executed Python, seed 20261204)
1356 ordered-key rows for all bit strings length 1..8 and valid caps; 1750 random depth 1..7 adaptive truth trees with varying node-specific baseline; 5198 nonempty capped feasible-subset checks, 2516 missing genuine; all passed. Checker tests combinatorial order and coverage firewall only, not actual SAT compiler or arithmetic proof.
```python
from itertools import product
from random import Random
def key(bits,k):
    r=len(bits); runs=[]; i=0
    while i<r:
        if not bits[i]: i+=1; continue
        s=i+1
        while i<r and bits[i]: i+=1
        runs.append((r+1-s,i))
    if len(runs)>k:return None
    return tuple(v for run in runs+[(0,0)]*(k-len(runs)) for v in run)
def trace(mask,truth,default):
    node=0;ans=[]
    for d in mask:
        b=default[node]^d
        if d and b!=truth[node]:return None
        ans.append(b);node=2*node+1+b
    return tuple(ans)
def actual(depth,truth,default):
    node=0;ds=[]
    for _ in range(depth):
        b=truth[node];ds.append(default[node]^b);node=2*node+1+b
    return tuple(ds)
comparisons=0
for r in range(1,9):
    seq=list(product((0,1),repeat=r))
    for k in range(1,(r+1)//2+1):
        xs=[(a,key(a,k)) for a in seq if key(a,k) is not None]
        assert [a for a,_ in sorted(xs,key=lambda z:z[1])]==[a for a,_ in xs]
        comparisons+=len(xs)
rng=Random(20261204); trees=checks=miss=0
for depth in range(1,8):
    masks=list(product((0,1),repeat=depth))
    for _ in range(250):
        truth=[rng.randrange(2) for _ in range(2**depth-1)]
        default=[rng.randrange(2) for _ in truth]
        real=actual(depth,truth,default)
        feasible=[d for d in masks if trace(d,truth,default) is not None]
        assert max(feasible)==real
        for k in range((depth+1)//2+1):
            sub=[d for d in feasible if key(d,k) is not None and rng.random()<.75]
            if not sub: continue
            best=max(sub,key=lambda d:key(d,k))
            assert best<=real
            assert (best==real)==(real in sub)
            checks+=1;miss+=real not in sub
        trees+=1
print(comparisons,trees,checks,miss)
```
References: Krentel OptP https://hdl.handle.net/1813/6674 ; Wagner bounded queries https://doi.org/10.1137/0219058 ; Ren-Williams https://arxiv.org/html/2607.09963v1 theorem3.5; Pudlak-Thapen https://arxiv.org/html/2606.10535v2 Lemma3.2; Pudlak https://doi.org/10.1017/bsl.2017.32 ; Khaniki https://arxiv.org/abs/1904.01362 ; FLMV https://lance.fortnow.com/papers/files/tst.pdf pp6,18; Kannan https://hdl.handle.net/1721.1/149016 ; Beame-Kornerup https://doi.org/10.4230/LIPIcs.ICALP.2023.17 ; Williams https://doi.org/10.1145/3717823.3718225 ; Buss-Williams https://doi.org/10.1109/CCC.2012.30 .

First OPEN: independently derive a cheap causal baseline, compact deviation run key and authentic true history/witness coverage from actual ordinary SAT-solver code for a predictor-closed hard class. If only default-zero with all positive witness circuits, LBT-2 succinct SAT obstruction applies. Receivers: Strategy DAG (mixed polarity / source-specific baseline), Short Query Compiler (threshold query volumes), CLOCK (inversion closure), Synthesis (original F gap).
