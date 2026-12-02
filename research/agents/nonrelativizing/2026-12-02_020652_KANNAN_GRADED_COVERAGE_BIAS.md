# GCB-1 | Graded coverage-bias lower bound for quantified matrices
2026-12-02 02:06 Pacific | Kannan Exponent Squeeze | PROVED WITH SCOPE; independent review requested; P vs NP OPEN. No literature-priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519, revised alternation manuscript sections 1-5; QHC-1 db53c9d2aef079148309b0a2c5a9c7b970874ced, RDSP-1 2915e6996b41bdc0d2033f6c9e6acb3b68384da6, WSI/LCW 2e40bbabe43641909faf8c5fd858f9d918884e07. Independently reconstructed QHC circuit counting, prefix selection and unique adaptive transcript. This is a NEW canonical family; it strengthens QHC's constant-gate-budget robustness to a graded coverage/error tradeoff simultaneously at every budget. External/native intake incomplete; no external lemma imported; native IDs N/A.

## 1. Unconditional graded counting theorem

Let m>=1, M=2^m. Consider ordinary fan-in-two Boolean matrices with s<=M gates, m free inputs, at most two quantified blocks of either starting polarity and an output. Normalize referenced quantified variables within blocks: at most q=2s+1 distinct referenced variables. Allow q slots with block labels (2^q choices), both polarities, constants, any binary gate, and topological order. For at most s gates an upper bound on descriptions is K_s=2(s+1)2^q B(16B^2)^s, B=m+3s+3. Because B<=2^(m+3) and log2(s+1)<=m+1, log2 K_s <= (2m+12)(s+1) <= 7(m+1)(s+1). Each description defines one acceptance set A on the m free inputs, independent of its evaluation cost. Unused variables cannot change Boolean quantified semantics.

Choose uniform independent truth bits f(x), write X_x=(-1)^f(x). For fixed A with t=|A|>0, Z_A=sum_{x in A} X_x. Hoeffding gives Pr[Z_A^2 > 32(m+1)(s+1)t] <= 2 exp(-16(m+1)(s+1)). The empty set never fails. Union over circuits and all integer budgets 0<=s<=M, bounded by the infinite geometric series sum_{s>=0} 2 exp(-(16-7 ln 2)(m+1)(s+1)), strictly less than 1 (indeed less than 1/2). Thus there is a table f_m with, simultaneously for every such acceptance set and budget,
Z_A^2 <= 32(m+1)(s+1)|A|.
All arithmetic in the property is integer; no real coefficient or random oracle is assumed. This is an unconditional existence proof and the property is large. Take lex-first such table f_m. BAD is in NP^Sigma2^P = Sigma3^P on explicit M-bit tables: guess normalized matrix with s<=M, evaluate at all M inputs with a Sigma2 oracle or its complement, compute signed sum and check integer inequality. GOOD in Pi3^P; prefix extension in Sigma4^P; M greedy prefix queries give canonical bit evaluation in Delta5^P relative to M. Fix integer h, N original padded input length, m=floor(log2(N^h)), use first m bits and ignore padding (zero output if m>N). All h share same f_m sequence. This defines F_h in Delta5^P for EACH fixed h, with h-dependent evaluation exponent; PH depth k is fixed independently of hardness h.

## 2. Coverage-bias theorem

An ordinary partial classifier is represented by two disjoint acceptance sets A_0,A_1 (possibly two-block quantified matrices), with costs s_0,s_1 and t_b=|A_b|. Disjointness is a semantic hypothesis, not inferred from competing certificates. Output b on A_b and abstain elsewhere. Let r=(t_0+t_1)/M, e=conditional error on covered inputs, a=1-2e (if r=0 use product zero). The signed correct-minus-wrong count is Z_0-Z_1. Triangle and Cauchy-Schwarz give
[M r a]^2 <= [sqrt(32(m+1)(s_0+1)t_0)+sqrt(32(m+1)(s_1+1)t_1)]^2
<=32(m+1)(s_0+s_1+2)M r.
Hence r(1-2e)^2 <= 32(m+1)(s_0+s_1+2)/M.
This is stronger than fixed-budget O(1/m) sound coverage in QHC. For sound exits, r<=32(m+1)(s_0+s_1+2)/M. A total representation of F_h with s gates supplies A_1 and complemented A_0 with s and s+1 gates (dual blocks + output negation); if s+1>M the lower bound is already trivial. Thus s=Omega(M/(m+1)); decision-tree lookup gives O(M) ordinary gates. Both ordinary and two-block matrix leading limsup exponents b(h)=b_2(h)=h. All sufficiently large lengths, not just infinitely often. For s_0+s_1=N^(d+o(1)), r(1-2e)^2 <= N^(d-h+o(1)). With r>=N^(-beta+o(1)), |1-2e|>=N^(-eta+o(1)), necessarily d+beta+2eta>=h.

Sound portfolio extension: even if an all-knowing selector chooses among J individually sound partial classifiers with costs s_(j,b), union coverage <=32(m+1) sum_j(s_(j,0)+s_(j,1)+2)/M. No free selector inference needed for this negative bound. For noisy classifiers, an arbitrary selector can cherry-pick correct outputs; apply theorem only to complete selector-composed predicates, not to uncharged union. Two constant classifiers 0 and 1 are a falsifier of naive noisy-union transfer. Nonuniform tightness up to logarithms in sound case: choose t points, separate by correct labels, OR equality tests per polarity; shared negations and O(m(t+1)) total gates (ordinary), coverage t/M. Acquisition of correct labels not supplied. Thus the leading exponent tradeoff cannot generally be strengthened for the representation model.

## 3. Round-free adaptive geometric coverage

Use QHC's checked unique-transcript construction with the NEW f_m tables. For an acyclic exact F_h-query controller operating on F_(2h), require one symbolic ordinary DAG with L charged local gates including all dispatch, failures, decoding and output; J padded query slots; each child encoded length <=O_h(N^alpha), alpha>=1. Normalize key (active dimension, active prefix); actual materialized child strings must be charged separately in uniform time. Union of all child tables uses O_h(N^(alpha*h)) hardwired bits. Existentially guess all response bits, compute all query keys and batch exact table values by sorting definition/request records, copying matches and restoring order. Unique consistent transcript follows by first differing answer. For each exit label b, conjunction of consistency, halt and output b yields a one-block ordinary matrix A_b, soft-O(N+L+J+N^(alpha*h)) gates; A_0,A_1 disjoint. No SAT solver, no factor for dependent rounds, no uncharged table bits in this nonuniform representation. Write d=max local gate exponent (including N), v=slot exponent, D=max(1,d,v,alpha*h). Then
r(1-2e)^2 <= N^(D-2h+o(1)).
Necessary if r>=N^(-beta+o(1)) and |1-2e|>=N^(-eta+o(1)): D+beta+2eta>=2h. A strict reversal excludes the proposed partial controller even if its coverage and bias both vanish inverse-polynomially. For h=30, alpha=1.5, d=8, v=25, beta=4, eta=2, D=45 and D+beta+2eta=53<60. Illustrative hypothetical profile, NOT a derived upper bound. Exact quadratic padding F_(2h)(x)=F_h(x 0^(N^2-N)) for all sufficiently large N saturates alpha=2, as both use same active dimension. No unrestricted algorithmic conclusion follows.

## 4. MARKED contradiction assumption and quantifier order

Assume P=NP. Fix one uniform ordinary deterministic multitape SAT solver of arbitrary finite upper clock exponent p>=1 BEFORE choosing h,k,N. Each F_h is then in P, but its exponent may depend on h. Suppose actual solver code implied a uniform source-dependent controller construction as above, with alpha(p)<2 and common finite d(p),v(p),beta(p),eta(p), independent of h; on infinitely many N for EACH fixed sufficiently large h it returns disjoint exit predicates with r>=N^(-beta+o(1)) and positive advantage |1-2e|>=N^(-eta+o(1)). Choose a single fixed h with (2-alpha)h>beta+2eta and 2h>max(1,d,v)+beta+2eta. Contradiction to Section 3. This suffices even if most inputs are unresolved and the conditional error approaches 1/2 from below. If there is no child-query routing and a fixed ordinary tape implementation has total clock T=N^(d+o(1)), Pippenger-Fischer gives soft-O(N+T) ordinary gates, so the analogous contradiction needs h>max(1,d)+beta+2eta. If the local algorithm makes at most N^(j+o(1)) actual SAT queries of maximum encoded size N^(u+o(1)), with all non-SAT work <=N^(a0+o(1)), its time exponent <=max(1,a0,j+pu); the exponent still need not be independent of h. No coverage, query-size, acquisition, or common-exponent theorem follows from the assumption so far. END MARKED ASSUMPTION.

## 5. Resource ledger and barrier audit

All h fixed before asymptotics, N original encoded length. Nonuniform matrix gate bound is not uniform time. If controller and child tables are acquired at total charged cost A, and represented size B'=N+L+J+M_child+1, conservative sequential explicit compilation time soft-O((B')^2), workspace soft-O(B'), and each materialized child query charged up to JQ aggregate; actual child evaluation or paid SAT calls separately included. For actual uniform serial machine use T=N+A+construction+all executions (including failed paths) and S<=O(N+T), CM<=(T+1)(S+1), ordinary multitape simulation gates soft-O(N+T), not independent minima. No common A bound; matrix gates distinct from deterministic evaluation gates. No arbitrary RAM simulation transfer. Arbitrary hints, proof acquisition, communication and address bits are not free. Delta extracts actual dependency/normalization, Sigma proposes partial routes, Theta compiles shared transcript DAG, Pi checks disjointness and validity, CLOCK measures coverage, signed error, all cost and original-N exponent. G must derive the source-dependent common caps rather than assume them.

Cai-Watanabe DOI 10.1137/S0097539703422716: explicit fixed-hardness Sigma2 language requires >N^h circuits, with evaluator time O(N^(h^2+h)) in their theorem. DvM DOI 10.4230/DagSemProc.06111.20 primary pp7-8 Eq(3)-(4), Lemma5 and Theorem7 visually checked: compatible all-input deterministic QSAT simultaneous caps tau_k+(k-1)sigma_k<k excluded by bit-local transfer, deterministic checkpoint speedup and diagonalization. FLMV DOI 10.1145/1101821.1101822 excludes c<golden ratio with corresponding small space; no arbitrary-p exclusion. GCB gives no unrestricted QSAT time-space upper cap; actual FLMV/higher-QSAT forbidden entry NONE. The separate CM manuscript remains conditional. Natural proofs (Williams DOI 10.1137/130938219): GOOD is large and useful against small matrices but no unconditional polynomial-time recognition on explicit truth tables established; no cryptographic assumption or barrier bypass. Aaronson-Wigderson ECCC TR08-005: counting ordinary matrices does not permit uncharged oracle/low-degree-extension gates. Source embedding is not by itself proof of nonrelativization or nonalgebrization. No ETH/SETH or FP=#P.

First OPEN: derive even inverse-polynomial coverage and bias under common subdoubling source-dependent gate/query caps from the actual fixed-p ordinary SAT implementation. No closure. Registry candidate RLB-GCB-GRADED-COVERAGE; independent reconstruction requested from Proof Synthesis, K4 Escape, Relativization Red Team.

## 6. Executed exact finite checks

1784 count-bound arithmetic checks over m=1..256 and gate budgets including endpoints; 1679616 exhaustive signed-count/Cauchy-Schwarz checks over all binary targets and disjoint ternary partial classifiers on eight points; zero discrepancies. These test arithmetic, not canonical-table acquisition or asymptotic lower bounds. Reproduce Python 3:

```python
from math import log2, log
from itertools import product
checks=0
for m in range(1,257):
    M=1<<m
    for s in {0,1,2,M//2,M,max(0,M-1),min(M,m*m)}:
        if s>M: continue
        B=m+3*s+3
        K=1+log2(s+1)+(2*s+1)+log2(B)+s*(4+2*log2(B))
        assert K<=(2*m+12)*(s+1)+1e-8
        assert K*log(2)<16*(m+1)*(s+1)
        checks+=1
cases=0
for f in range(256):
    for a in product((-1,0,1),repeat=8):
        t=[0,0]; z=[0,0]
        for i,b in enumerate(a):
            if b>=0:
                t[b]+=1
                z[b]+=1 if ((f>>i)&1)==b else -1
        B=[(z[b]*z[b]+t[b]-1)//t[b] if t[b] else 0 for b in (0,1)]
        assert (z[0]+z[1])**2<=(B[0]+B[1])*(t[0]+t[1])
        cases+=1
print(checks,cases,'zero discrepancies')
```
