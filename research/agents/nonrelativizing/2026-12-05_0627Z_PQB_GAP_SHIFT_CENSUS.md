# PQB-GSC2/3/4 | Short-seed gap census, exact threshold injection, and row-access firewall
2026-12-04 Pacific. Parallel Query Compression. P vs NP OPEN. Parents: ITP c12efebaa6f29d97b98223adeed612bcf52279ba; ICS 4b3243d78b6c2768ed3b6eee25f06c67ae8f1021. Reviewed AGENTS, routing, CURRENT_HANDOFF (QCF 54ffd750ccd85af0636ee6d03b747a42502558c4 and QGC/BCP), pvsnp README, recent commit summaries, accessible project chats; dot unavailable. No peer theorem imported without reconstruction. Descriptive claims scoped, no novelty priority claimed.

## GSC2 (unconditional): single shared-source four-block promise-gap compiler
Input N is full explicit ordinary circuit F(j,u,c), widths/ports a,ell,v, rational tau and epsilon (0<epsilon<1/2), all index strings j of a>=1 bits. P(j)=exists u forall c F(j,u,c). R=2^a, density theta=|{j:P(j)}|/R. Promise theta>=tau+epsilon or theta<=tau-epsilon, 0<tau<1. Need decision high/low, not answer transcript. No promise verification for interior, no exact decision asserted there.

Let d=ceil(log2(16/epsilon^2)), m=2^d. Choose random binary matrix A (a x d) and offset b (a bits). For i in {0,1}^d sample j_i=A i XOR b. Each sample is uniform and different i,i' are pairwise independent: A(i XOR i') uniform and independent of j_i because b uniform. Repeated row addresses are allowed (sampling with replacement); distinct SAMPLE POSITIONS must be committed. Base seed length l=a(d+1); empirical mean variance <=1/(4m). Chebyshev gives error <=1/(4m epsilon^2)<=1/64 when test mean>=tau (equivalent to at least ceil(m tau) positive sample positions). Choose t odd, minimal >=16 ceil(log2(l+2)); t independent base seeds, majority vote. Union bound on sets of >=t/2 failed trials gives delta<=2^t (1/64)^(t/2)=4^(-t). Total seed width r=l*t. Let G be set of accepting seed strings of amplified test. If high, |G|/2^r>=1-delta; if low, <=delta. Set k=r+1. In high case, k independent uniform XOR shifts of G leave expected uncovered points <=2^r delta^k<1, hence a cover exists. In low case k shifts cover at most k delta 2^r<2^r, hence no cover. This is the Lautemann shift argument with a short affine sampler; all shifts are existentially guessed, not sampled or assumed free.

One explicit QBF (exists shifts S_1..S_k)(forall seed z)(exists choice,bank)(forall slot,c): for each z choose one shift h and select (t+1)/2 distinct repetitions in shifted seed z XOR S_h. For each selected repetition, select ceil(m tau) distinct sample POSITIONS and a witness u per position. Enforce range, sorted distinct repetitions and sorted distinct positions within each repetition, and validity of all bank fields (outside the slot guard). For each legal universal slot, decode its selected repetition, position, witness, sample row j via affine sampler and evaluate F(j,u,c). All bank commitments precede slot and challenge. This is equivalent to amplified accepting seed for z XOR S_h, so QBF true iff shift cover exists. Only one source copy needed by universal slot routing; no individual negative certificates or exact census. If original queries are Sigma2, prefix is Sigma4. The query is exact on the promise regardless of P=NP. If c empty this same construction still works in Sigma4 (not claiming lower optimal level).
With explicit binary mux, adjacent-order comparator and ordinary XOR gates, circuit encoded size Q=soft-O(N+r^2+(t+1)m(ell+d+log(t+2)+1)+a(d+1)), including all variable widths, universal slot, shift selection, arithmetic, bank layout; use actual larger Q if representation differs. Threshold arithmetic and allocation charged. t=O(log(l+2)); m=Theta(epsilon^-2). Rational epsilon may encode exponentially tiny gap: m must be paid, not polynomial in log(1/epsilon). Exact threshold is NOT solved by accepting a shift cover on the interior. For constant/inverse-polynomial gap, Q polynomial N and independent of R except via a. Repeated-source baseline R*N (not optimal) contracted if actual Q=o(R*N). For explicit polynomial row count, compare ordinary parallel calls instead; no claim of universal runtime advantage.

## GSC3: exact threshold compact injection coverage is equivalent to P=PP under P=NP
Given binary integer 1<=B<=R, target K>=B for K=# true rows. Certificate for high: ordinary J on indices i<B, injective into true rows, with witness circuit W(i) satisfying forall i,c F(J(i),W(i),c). Certificate for low: J injective on i<R-B+1 into false rows, with counterchallenge D(i,u) satisfying forall i,u not F(J(i),u,D(i,u)). Inputs i and i' of a bits; guard comparison uses a+1 bit counts (B=R legal); collision check for distinct legal i,i'. All predicates universal, fixed supplied cert one SAT bug miter; guessed ordinary circuits with explicit unary cap s and independent syntactic validity, universal consistent gate-evaluation records (TSA/ITP) give Sigma2 admission, size soft-O(N+s), at most two calls. Both cannot pass; neither -> UNKNOWN. Unrestricted finite injections always exist for correct side. This is not a transcript certificate.
Under marked P=NP with arbitrary actual fixed p, universal polynomial encoded size coverage for this grammar iff P=PP. Forward: restrict F to arbitrary circuit G(j) with dummy u,c, B=2^(a-1)+1, strict majority is PP-complete. Bounded admission collapses to P. Reverse: if P=PP, under P=NP row truth polynomial, exact prefix counts of either color obtained via polynomially many threshold PP decisions (binary search over a+1 bits). Threshold PP membership by padding counts: one fair branch chooses j and accepts if matching color; the other accepts on exactly R-B+1 of R choices, yielding strict majority iff K>=B. Binary search on j using prefix count yields i-th same-color row uniformly in polynomial time. W and D via fixed-PH prefix search. Ordinary machine-to-circuit construction hardwires F, all widths charged, produces uniform polynomial cap for correct side; no favorable exponent. This equivalence does not follow from P=NP alone and does not refute it. Gap inverse-polynomial compiler avoids this additional assumption; exact boundary with 1/R scale gap and half-integer threshold restores PP-hardness.

## GSC4 (proved, restricted): deterministic row-access gap lower bound
Given arbitrary hidden R-bit answer vector, promise K<=L or K>=U, 0<=L<U<=R. Deterministic adaptive coordinate-only algorithm requires exactly L+R-U+1 queries worst case. Adversary supplies up to L ones and R-U zeros; any prefix with counts within caps has both promise-compatible completions. At L+R-U+1 distinct observations one cap exceeded, deciding the side. For constant symmetric gap around half, L=floor((1/2-eps)R), U=ceil((1/2+eps)R), bound (1-2eps)R+O(1). This is NOT a source-aware, SAT-oracle, parity-oracle, circuit, CM, or ordinary decision lower bound. The compiler exploits universal Boolean source evaluation and is not a coordinate-only algorithm.

## Charged resources and proof status
Marked assumption P=NP with arbitrary fixed actual ordinary SAT exponent p, simultaneous space exponent u. Choose one actual induced Sigma4 implementation T4(Q)=soft-O(Q^q4), S4=O(Q^v4); neither q4=p nor a favorable p assumed. A includes acquisition, rational threshold calculation, actual circuit construction, validation, failures and any retained other writable state J. Same serial materialized realization T<=A_T+soft-O(Q^q4), S<=max(A_S,soft-O(Q+Q^v4+J)), CM<=A_CM+soft-O(Q^q4*(Q+Q^v4+J)); q4>=1 by chosen upper envelope. All RAM address bits and probes charged by actual bit implementation, ordinary query communication O(Q) plus acquisition, one-bit output; no export of shifts or witnesses needed. Materializing them if requested costs their encoded length. Recomputing evaluator or bank not free. For exact injection admission analogous q2/v2; supplied certificate SAT uses p/u but actual acquisition paid separately. No independent minima. If clock t0=n^h, Q<=n^alpha*t0^gamma, A_T<=n^lambda independent of h, sufficient max(lambda,alpha*q4+gamma*q4*h)+o(1), slope gamma*q4<1. For a,ell,N polynomial n independent of h and eps=t0^-eta, explicit sample bank term costs t0^(2eta+o(1)); no universal gap, subclock coverage or closure established. FLMV endpoint (6/5,1/2) slack 1/90 numerical only; DHF/higher QSAT, Kannan common-exponent, Buss-Williams, PC/PCR,DNNF, communication/cell-probe, pebbling no matched unrestricted transfer. CM sorting/matrix bounds not SAT; TS lower bound not CM lower bound. META-PROOF-6: a semantic promise-gap decision or injection certificate does not establish exact zero census formal proof in same fixed arithmetic system or a same-R diagonal certificate under original caps. SIUC self-inclusive budget not compulsory. No ETH/SETH.
Relativization: sampling/shift and injection identities work with oracle circuit analogues and appropriate charged access; PSPACE-complete oracle has P^A=NP^A=PP^A=PSPACE. No ordinary circuit inference from oracle circuits. No algebrization/natural-proofs bypass: no low-degree oracle extension analysis or ordinary solver-code-specific nonrelativizing step. First OPEN: derive uniformly separated aggregate threshold with actual subcritical widths/precision and acquisition on a hierarchy-hard or diagonal-inversion-closed class, without approximating away decisive exact bits; or exact injection coverage independent of counting collapse. Formal same-system translation separate. Receivers: Short Query Compiler/Adaptive Transcript (gap and exact threshold), CLOCK/Synthesis (closure and physical resources). No role/state/schedule changes.

## Reproducibility
Independent Python finite semantic controls executed: 105 affine sampler pair distributions, 16384 three-slot quantified bank checks, 2176 shift-cover checks (727 guaranteed complete, 1107 guaranteed sound), 3586 exact injection threshold controls, 0 discrepancies. Not an actual QBF encoding benchmark, formal proof or physical CM test. Embedded checker below reproduces tests.
```python
from itertools import product, combinations
from collections import Counter
def sample(cols,b,i):
    for k,c in enumerate(cols):
        if (i>>k)&1: b^=c
    return b
p=s=v=cp=cs=z=0
for a in range(1,4):
    R=1<<a
    for d in range(1,4):
        seeds=list(product(range(R),repeat=d+1))
        for i,j in combinations(range(1<<d),2):
            C=Counter((sample(x[:-1],x[-1],i),sample(x[:-1],x[-1],j)) for x in seeds)
            assert len(C)==R*R and set(C.values())=={len(seeds)//(R*R)}
            p+=1
for rows in product(range(16),repeat=3):
    K=sum(any((row>>(2*u))&3==3 for u in range(2)) for row in rows)
    for k in range(4):
        y=any(all(all((rows[i]>>(2*u+c))&1 for c in range(2)) for i,u in zip(ids,us)) for ids in combinations(range(3),k) for us in product(range(2),repeat=k))
        assert y==(K>=k);s+=1
for r in range(1,5):
    R=1<<r;full=(1<<R)-1
    for mask in range(1<<R):
        good=mask.bit_count();bad=R-good
        if r==4 and good not in (0,1,2,14,15,16):continue
        shifts=[sum(1<<(i^j) for i in range(R) if mask>>i&1) for j in range(R)]
        for k in range(1,min(r+1,4)+1):
            y=False
            for ss in combinations(range(R),k):
                u=0
                for j in ss:u|=shifts[j]
                if u==full:y=True;break
            if R*bad**k<R**k:assert y;cp+=1
            if k*good<R:assert not y;cs+=1
            v+=1
for R in range(1,9):
    for mask in range(1<<R):
        yes=[i for i in range(R) if mask>>i&1];no=[i for i in range(R) if not(mask>>i&1)]
        for B in range(1,R+1):
            yp=len(yes)>=B;np=len(no)>=R-B+1
            assert yp!=np
            bank=yes[:B] if yp else no[:R-B+1]
            assert len(set(bank))==len(bank) and all(bool(mask>>j&1)==yp for j in bank)
            z+=1
print(p,s,v,cp,cs,z)
```
References (primary):
[1] Lautemann, BPP and the polynomial hierarchy, https://doi.org/10.1016/0020-0190(83)90044-3 .
[2] Stockmeyer, On Approximation Algorithms for #P, https://doi.org/10.1137/0214060 (related approximate count; our additive gap construction is explicit).
[3] Gill, Computational Complexity of Probabilistic Turing Machines, https://doi.org/10.1137/0206049 .
[4] Pudlak/Thapen, https://arxiv.org/abs/2606.10535 .
[5] FLMV https://doi.org/10.1145/1101821.1101822 ; Beame/Kornerup https://doi.org/10.4230/LIPIcs.ICALP.2023.17 .
[6] Baker/Gill/Solovay https://doi.org/10.1137/0204037 ; Aaronson/Wigderson https://eccc.weizmann.ac.il/report/2008/005/ .
[7] ApproxMC repository https://github.com/meelgroup/approxmc (reviewed README, hashing-based approximate model count; no production execution, and counting satisfying witnesses differs from counting true quantified rows).
