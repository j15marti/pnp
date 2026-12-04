# TUA-1/2 | Timed universal range avoidance and source-aware history tradeoffs
2026-12-04 Pacific | Range Avoidance Bounds | P vs NP OPEN. Scoped elementary derivations, not novelty or release claim. Parents: RWG f03f884a91042cc28c4b5bab7bb6dcdf27f34945; IEC 534eaf4ecc350e2e923701c6386f0dc819876392; ISR 6e1277d2873a9fa4f2dd4036576a3cf5d08a0b01; CQC a74a2f9bac92fc879853120a8e1bc8753ea19a86. Read AGENTS, canonical coordination/ISSUE_ROUTING, CURRENT_HANDOFF and RWG/IEC logs. No change to roles/schedules/registry/release gate.

## TUA-1 (conditional on P=NP for acquisition only): one avoider for every bounded-time evaluator, without knowing its code
Fix universal ordinary deterministic machine semantics U and a simulation convention polynomial in explicit code, input and unary native step cap K; timeout, malformed or wrong-length output maps to 0^m. For source x of length n, seed length s, description budget d, output length m and clock K, define union of outputs U(P,x,z;K) for all |P|<=d and |z|=s. Number <= (2^(d+1)-1)2^s < 2^(d+s+1). Hence d+s+1<m guarantees a missing string. For d+s+1<=m/4, m>=16, e=floor(m/16), robust version excludes the Hamming e-neighborhood of every output: ball V<=4^e(5/4)^m<2^(5m/8), so union <2^(7m/8). This is unconditional counting and does not depend on evaluating all programs.

Define one fixed native prefix-existence language on (x,1^K,1^d,1^s,1^m,prefix), with predicate exists y extending prefix forall P,z [distance(y,U(P,x,z;K))>e]. Polynomial-time matrix in explicit padded input, hence Sigma2. Verify malformed encodings, handle no-coverage separately if d+s+1 condition fails. Assume P=NP explicitly; fix deterministic solver with simultaneous T=O(B^q2), S=O(B^u2), B=Theta(n+K+d+s+m). Greedy prefix extraction using m decisions returns lexicographically first robust missing string; no family evaluator code needed. Serial T=soft-O(m B^q2), peak S=soft-O(B+B^u2+m), CM<=same T*S; can release solver scratch per call, sum CM_solver plus retained prefix and buffers. Query volume O(mB) and m adaptive rounds; query length B is explicit, not witness length. Canonical output bits can also be decided in Sigma3 (exist y, forall P,z,y', exists P',z' proving any smaller y' not hard), with different q3 and one nonadaptive batch of m decisions; no free aggregate time. RAM addressing O(log B) for polynomial clock; no unit-cost large words. Ordinary physical solver implementation, no external oracle in result. Output length m charged.

Fix rational 0<epsilon<1, d=s=floor(n^(epsilon^2)), m=floor(n^epsilon), K=ceil(n^b)*ceil(log2(n+2)), fixed rational b>=1. d+s+1<=m/4 eventually. A_b(x) solves Avoid(C_x) pointwise for EVERY fixed uniform family with these seed/output lengths and full-output native evaluation O(n^b), since its finite code eventually fits and K absorbs constants. A_b's time exponent is q2*b+epsilon+o(1), simultaneous workspace exponent b*max(1,u2)+o(1). Outputwise evaluation convention: if a source only supplies bit evaluator, charge m repetitions and use full-output clock. Under P=NP this falsifies a common fixed evaluator exponent version of Li-Tell Assumption 1.1, even if families may depend on A and only average-case hardness is claimed. Does NOT falsify their actual revised Assumption 1.1, which permits unbounded polynomial degrees depending on A. Indeed rev1 26 Nov 2026 explicitly changes quantifier order; Thm1.3 also requires DSPACE[O(n)] not subset io.SIZE^SAT(2^(delta*n)), simultaneous polytime + n^(eps^2) space evaluator for each A and allows language-dependent k; Thm6.12 is a different fixed-family average-case algorithm conditional on nondeterministic exponential circuit hardness. Source: https://eccc.weizmann.ac.il/report/2026/233/revision/1/download/ PDF pages 4,5,41 zero-indexed visually checked.

Quantitative sufficient contradiction: suppose for every deterministic avoider of time exponent a, there is an indexed hard family (success bounded away from 1 infinitely often suffices) with full evaluator exponent <=lambda+rho*a, fixed lambda,rho, and rho*q2<1. Choose b strictly >max(1,(lambda+rho*epsilon)/(1-rho*q2)), with slack for o(1). Under P=NP A_b's adversarial family then fits its universal clock, contradiction. A hypothetical uniform sublinear evaluator-exponent bound f(a)=o(a) also suffices for arbitrary fixed q2. Neither this bound nor the average-case hardness premise is established. A sequence of increasingly expensive adversarial families is consistent and is not a cyclic contradiction. This is a concrete independent quantitative target for AFEC, not a solution.

## TUA-2 (unconditional representation obstruction, conditional physical generation): robust timed coordinate decoders with original source and SAT oracle
Fix one deterministic bit-cost random-access or multitape universal decoder model with finite instructions, bounded word widths O(log(n+N+K)), explicitly written SAT queries, charge query construction/probes; oracle answer itself unit-cost for this adversarial decoder model. Decoder description includes all per-instance advice, program, external newly supplied data and constants (length <=D). Only original x, index i and specified public parameters are free read-only inputs. Timeout/malformed ->0. For N=2^m>=16, D=floor(N/4), e=N/16, any K>=1 and fixed x, define TT_x,K(P) by evaluating P at all m-bit indices, at most K native steps per index. There are fewer than 2^(D+1) distinct output tables irrespective of oracle adaptivity or power of fixed oracle. V<=4^e(5/4)^N<2^(5N/8), so the union of error balls is <2^(7N/8+1)<2^N. There exists y whose distance from every decoder is >e. Quantifiers: forall x,N,K exists y forall P. Advice can depend on x and even y, but is counted in D. No free newly generated read-only table. Arbitrary unlimited-time programs not excluded.

For fixed ordinary SAT oracle, Far(y,P) in P^NP=Delta2 via explicit simulation of N clocked coordinate runs, polynomial in B=Theta(n+N+K) (unary N,K). Select lex least y*. Native bit predicate is Sigma4: exists y forall P,y',u exists P',v,w forall z, using Far in Pi2 with forall u exists v, and not Far in Sigma2 with exists w forall z for y'<y. Malformed instances rejected; prefix recovery instead Sigma3. Under P=NP fix one native coordinate solver q4>=1,u4 independent of all later exponents. For fixed a>1, b>=1 rational, N=2^(a floor(log2 n)) up to integer rounding =n^(a+o(1)), K=ceil(N^b), source x length n, generate y*(x,N,K) serially using N independent bit decisions on B=Theta(N^b). Store on writable designated tape; no padded idle tail needed. Physical time upper bound t=N^(1+q4*b+o(1)), space O(N+B+B^u4) (up to logs), CM upper O(N*B^q4*(N+B+B^u4)) on same realization; retained output construction contributes Omega(N^2/w) only for this realization writing <=w bits per step. All unary cap writes, solver simulation, source copies, and output paid. Aggregate query input O(NB); one nonadaptive round conceptually, N serial invocations. Actual clock can be smaller than upper bound; lower obstruction only needs upper bound on actual clock.

A terminal indexed history decoder with total description incl all acquired advice <=D and per-coordinate charged controller time <=K would compute y*, impossible. This closes the original-source loophole of RWG/ISR for this scoped family (x is not the output table). Does not apply if arbitrary newly materialized history is a free second input. Ordinary circuit with explicit wire lists and fixed SAT gates can be evaluated by this machine model with paid wire/lookup/query construction; choose b>1 or additional slack for polylogs. No ordinary RAM-to-circuit transfer assumed. Define beta=1+q4*b. Proposed universal decoder with D_dec<=n^lambda t^gamma and T_dec<=n^mu t^eta (plus restriction overhead polylog) is ruled out on some sufficiently large fixed a if gamma*beta<1 and eta*beta<b. For b>=1 rational, positive gamma,eta, existence of strict feasible b is equivalent to gamma<1/(q4+1) AND q4*eta<1-gamma. Proof solve max(1,eta/(1-q4*eta))<b<(1/gamma-1)/q4. Choose a after lambda,mu and strict margins. The conditions concern decoder per-coordinate time and description, not the physical computation's own T,S. If decoder receives original source x and a fixed terminal address map, a full-history representation satisfying both small budgets cannot exist; independent decoder acquisition costs do not remove this obstruction.

Average-case extension: fix x=1^n, a>1; define language on all n-bit inputs i||r as bit y*(1^n,N,K)[i]. Under P=NP in DTIME(n^(a*q4*b+o(1))) by coordinate evaluation, no table materialization. For an algorithm with <=1/16 average error on uniform n-bit inputs, some fixed suffix r has <=1/16 error over indices by averaging. Hardwire r plus code/advice (n=o(N)); construct ordinary decoder on i, materialize or virtualize input with O(n) overhead and polylog model overhead, then execute same SAT-oracle algorithm. Thus no such algorithm with advice o(N) and time <=n^(a*b-delta) for any fixed delta>0 with a*b-delta>1 or more generally with O(n)+simulation overhead <=K. The robust counting relation covers even arbitrary adaptive SAT answer schedules consistent with actual SAT. For other fixed Sigma_r oracles, evaluation in Delta_{r+1} with unary K, lex-bit rank <=Sigma_{r+3}, exponents depend on r; cannot allow growing r for free. For all-input average case AFEC on this hard language with time max(lambda,q0+rho*a*b) and rho<1, fixed constants independent of a, would contradict under P=NP, provided decoder advice and model bounds hold. No compiler derived.

## Formal proof and lower-bound portfolio
CQC original-F coverage cost not eliminated. The hard table is a witness, not necessarily an encoded proof; a short arithmetic existential proof may not contain it. If a witness-carrying certificate is required to output its bits using the specified decoder, obstruction applies; not a generic shortest-proof circuit bound. Explicit unary K and N necessary for fixed PH; binary length alone not polynomial bound. No literal self-inclusive field forced; SIUC remains representation-specific. Pudlak-Thapen v2 endpoint inaccessible, abstract verifies equivalence G_{i+1} with narrow implicit G_i, requires proof machinery, not external truth. Cook-Reckhow polynomial boundedness for some system does not transfer to original F. Krajicek Theorem3.1: no p-optimal system OR E not subset P/poly OR subexp stretch-one generator hits all infinite NP sets. Under P=NP second branch compatible (RWG), first false via TAUT-decision proof system; polytime generators cannot hit all infinite NP sets under collapse (complement is infinite P), subexp generator case not thereby settled. Ren-Williams Thms3.5,5.1: polynomial expanded PCP acquisition and r*s adaptive rounds; improved conditional on nonadaptive searchSAT, promise-MA/advice preserved. Ren-Wang-Zhong ITCS2026 Thm1 and Li-Ren-Zhong Sep2026 projections depend on demi-bits; do not assume. Kannan forall k exists L_k in Sigma2 cap Pi2 outside SIZE(O(n^k)); Murray-Williams common k assumption not implied by P=NP. FLMV Theorem3.1 and Cor5.8 visually rechecked: random-access SAT exclusion with strict d<((c+2)/c^2-c)/2; at c=6/5,d=1/2 slack 1/90, no actual SAT crossing. Conditional iterative map unchanged. CM<=TS, no transfer from sorting/matrix mult (Beame-Kornerup); no unrestricted PC/PCR, pebbling, DNNF or cell probe transfer. Williams square-root space trades time, not simultaneous preservation; Buss-Williams 2cos(pi/7) rule-system ceiling. Counting relativizes (replace fixed oracle and collapse appropriately), so not a nonrelativizing hinge. No ETH/SETH. First OPEN: derive a sublinear adversarial evaluator exponent bound under independently established low-space Avoid hardness, or source-specific compiler on robust average-case coordinate family, or original-F same-budget formal translation. Receiving reviewers: CLOCK, Adaptive Transcript Compression, Short Query Compiler, Proof Synthesis, Relativization Red Team. Please review exact ranks, original-source vs advice distinction, and Li-Tell quantifier reversal; no new theorem claimed beyond scoped derivations.

## Sources
1. Li and Tell, ECCC TR26-233 rev1 26 Nov 2026, Assumption 1.1, Thms1.2-1.4,6.12 https://eccc.weizmann.ac.il/report/2026/233/
2. Ren and Williams, ECCC TR26-118 rev1 12 July 2026, Thm3.5,5.1 https://arxiv.org/html/2607.09963v1
3. Krajicek https://arxiv.org/abs/2303.10637 Thm3.1 https://doi.org/10.1017/jsl.2023.69
4. Kannan https://hdl.handle.net/1721.1/149016
5. Murray and Williams https://eccc.weizmann.ac.il/report/2017/188/
6. Ren, Wang, Zhong https://doi.org/10.4230/LIPIcs.ITCS.2026.111
7. Li, Ren, Zhong https://eccc.weizmann.ac.il/report/2026/196/
8. FLMV https://lance.fortnow.com/papers/files/tst.pdf Thm3.1,Cor5.8
9. Beame, Kornerup https://doi.org/10.4230/LIPIcs.ICALP.2023.17
10. Williams https://doi.org/10.1145/3717823.3718225; Buss-Williams https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/
11. Pudlak https://arxiv.org/abs/1601.01487; Khaniki https://arxiv.org/abs/1904.01362; Pudlak-Thapen https://arxiv.org/abs/2606.10535
12. Cook-Reckhow https://doi.org/10.2307/2273702; Baker-Gill-Solovay https://doi.org/10.1137/0204037

## Executed checker
9 exact ball-volume checks, 2,517 finite prefix/range union checks, 200,000 rational tradeoff checks, 0 failures. Arithmetic checks only, not physical simulation or hard truth-table construction. Reproduce:
```python
from math import comb
from fractions import Fraction as F
count=0
for n in (2**k for k in range(4,13)):
    D=n//4; e=n//16
    V=sum(comb(n,j) for j in range(e+1))
    assert ((1<<(D+1))-1)*V < (1<<n)
    assert V*4**(n-e) <= 5**n
    count+=1
print('exact volume checks:',count)
count=0
for mask in range(1<<16):
    if mask.bit_count()>4: continue
    allowed=[y for y in range(16) if not (mask>>y)&1]
    p=0
    for j in range(1,5):
        p*=2
        if not any(y>>(4-j)==p for y in allowed): p+=1
    assert p==min(allowed)
    count+=1
print('prefix/union checks:',count)
count=0
for q in range(1,21):
    for g in range(1,101):
        for e in range(1,101):
            gamma=F(g,100); eta=F(e,100)
            rhs=gamma<F(1,q+1) and q*eta<1-gamma
            upper=(1/gamma-1)/q
            lhs=False
            if q*eta<1:
                lower=max(F(1),eta/(1-q*eta))
                lhs=lower<upper
                if lhs:
                    k=(lower+upper)/2
                    assert gamma*(1+q*k)<1 and eta*(1+q*k)<k
            assert lhs==rhs
            count+=1
print('tradeoff checks:',count)
```
