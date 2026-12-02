# ASLP-1 | Adaptive same-table list prediction and locality-weighted deficit
2026-12-02 04:03 Pacific | Circuit Range Avoidance | PROVED WITH SCOPE; independent reconstruction requested; no priority claim. P vs NP OPEN.

Intake: read AGENTS.md, CURRENT_HANDOFF.md, previous OLC-1 (fb0205121f8a998f03451c30b501c220d8518be7), recent commit metadata and IGC-1 diff (a361711493d59a1c2b83a636d778d7fa5dc7e34e). No peer theorem imported as a premise. External reviewer/Drive and native benchmark intake incomplete; native IDs N/A for abstract truth-table problem.

## 1. Locality-weighted entropy theorem (unconditional)
Partition M truth-table bits into B nonempty blocks of widths r_i. Fix a descriptor which specifies the partition independently of the CURRENT table and a deterministic local list predictor for each block i. On actual table x, it adaptively reads point bits in OTHER blocks, not block i, then outputs a nonempty list A_i(x) of allowed r_i-bit words. It may use fixed external data including all earlier tables. Let q_i(x) be the number of DISTINCT other blocks read in this run. Count dependencies even when cached, supplied by a kernel, or used in deciding the next query or list. No hidden current-table information in the descriptor interpreter beyond these reads. Define d_i(x)=r_i-log2|A_i(x)|, W(x)=sum_i d_i(x)/(1+q_i(x)). Let E_t be all tables x for which ALL lists include their own true block and W(x)>=t. Then
    |E_t| <= 2^(M-t).
Proof: empty event trivial; otherwise Y uniform on E_t. Fix a permutation of blocks. At each block i, run its predictor on the previously exposed blocks; abort on a request outside them. Finishing and the produced list are functions ONLY of previously exposed values. When it finishes, the conditional support of Y_i lies in this list, because all Y in the event are sound. Thus conditional entropy deficit is at least d_i on finishing; otherwise it is nonnegative. By chain rule, M-log2|E_t| >= E_Y sum_i d_i(Y)*1{all dependencies precede i}. For each fixed Y, its actual adaptive path is deterministic and its set of q_i other blocks fixed. Averaging the chain inequality over a uniform independent permutation yields exactly 1/(q_i+1) finishing probability (i last among these blocks and itself). Therefore M-log2|E_t| >= E_Y W(Y) >= t. QED. No independence of adaptive queries or lists needed.
If q_i<=q, D=sum d_i satisfies W>=D/(q+1). More sharply Jensen gives W>=D/(1+sum_i d_i q_i/D) for D>0. This extends OLC-1 to same-level adaptive point reads, but only DISJOINT target blocks and no failed-list tolerance in this version. Fixed prior tables or external oracles are allowed only if independent of current unknown table, after freezing them. A single parity constraint on each disjoint group of q+1 singleton blocks attains equality: every bit is the XOR of the other q, W=M/(q+1), |E|=2^(M-W). This is the adaptive list analogue of a local-recoverability rate bound; no priority claim (Tamo-Barg arXiv:1402.0916 is related fixed-recovery-set literature).

## 2. Canonical explicit family
Fix one polynomial-clock deterministic interpreter, before the family, which on m and the L-bit descriptor and earlier explicit tables generates a partition and list predictors. Current truth table access is exclusively the point reads described above, target-excluding. Run every predictor in poly(M) bit time total, with M=2^m, and explicit nonempty lists of polynomial size, e.g. r_i=O(log M). Malformed descriptions ignored. Include mode for an ordinary m-input circuit C, singleton lists for all M positions, zero probes; its whole circuit description is charged. Descriptors may use arbitrary nonlinear gates and routing.
For exact polynomial-time verification on explicit table x, define integer a_i=floor(M*d_i/(q_i+1)). This is computable by integer comparisons 2^(M*r_i) >= |A_i|^M * 2^(a_i*(q_i+1)); binary search 0<=a_i<=M*r_i, all quantities have polynomial bit length. W_hat=sum a_i/M, W-1 < W_hat <= W since B<=M (or use nonstrict W-1<=W_hat). For every descriptor length L<=M, the bad event sound and W_hat>L+m+3 has probability < or <= 2^(-L-m-3). Sum over at most 2^L descriptors per length: <=(M+1)/(8M)<1. For L>M, W<=M trivial. Choose lex first valid table given earlier canonical tables. Every valid prefix extends, so canonical lex tuple selection is consistent. Validity of explicit tuple is coNP (guess stage and descriptor, replay and integer check); prefix extension Sigma2^P; canonical bit evaluation Delta3^P via O(M) paid-in-complexity oracle prefix tests. No counting oracle. Each fixed h positive integer gives F_h at padded length N using m=floor(log2(N^h)) active bits and earlier-table sequence independent of h; handle finite m>N separately. Fixed PH depth, not fixed deterministic exponent. On F_h every sound admissible descriptor satisfies
    W <= L+m+4.
In particular full singleton exact self-prediction with q other point reads per bit satisfies M <= (q+1)(L+m+4). For q=0 the circuit mode implies g=Omega(M/log M) gates by standard encoding; decision tree O(M) gives b(h)=h with M=Theta(N^h). If all list deficits D=Omega(M), q polynomially capped, D <= (q+1)(L+m+4). For parent F_(2h), if L<=N^(h+A+o(1)), q+1<=N^(delta+o(1)), then h<=A+delta. Weighted bound gives stronger accounting for heterogeneous query depths.

## 3. Falsifiers and constructive escape
Target exclusion is essential: reading the requested bit directly gives trivial zero-description perfect predictions. Aggregate algebraic queries cannot be charged by number of replies alone: on the even-parity M-bit fiber each target can be reconstructed from ONE parity query of ALL other bits; the fiber has 2^(M-1) tables. Counting that parity reply as q=1 would falsely claim <=2^(M/2). Charge support blocks (M-1), not one reply, or develop a different algebraic theorem. Likewise a cache of current bits must count their actual dependency blocks, not treat its contents as prior independent advice. Canonical theorem concerns one specified interpreter and family; unrestricted direct evaluation and nonlocal representations are not excluded.

## 4. MARKED contradiction attempt
Assume ordinary P=NP only here. Fix one uniform deterministic ordinary SAT implementation with arbitrary finite exponent p>=1 BEFORE h,k. For any fixed h, the canonical evaluator is in P, with h-dependent exponent permitted. If G obtains for F_(2h) a sound adaptive target-excluding descriptor in the fixed interpreter with L<=N^(h+A(p)+o(1)), q+1<=N^(delta(p)+o(1)), D=Omega(N^(2h)), then choose fixed h>A(p)+delta(p). ASLP gives impossible 2h<=h+A(p)+delta(p). This is conditional contradiction target, not derived from P=NP. A point oracle call cannot be assumed free in the actual algorithm; a reduction to same-level bits also needs a well-founded execution or independently justified exact solution of cycles. Standard qualitative PH collapse neither supplies local self-reducibility nor common bounds on q,L or the interpreter time on the original N scale. Even a deterministic source program of constant description may take a high power of M and fall outside the fixed interpreter clock. End marked assumption.

## 5. CLOCK and barriers
Delta records actual block dependencies (including cached provenance); Sigma proposes local target-excluding lists; Theta computes locality-weighted deficit; Pi checks full-table soundness when supplied an explicit table; G seeks a source-dependent contraction rather than assuming easy self-reduction. Original N and M=Theta(N^(2h)) must stay separate. On a serial ordinary bit machine under marked assumption only, T=O(N+A+sum_j(1+Q_j^p)), where A includes all actual source/table acquisition, failed discovery, non-SAT local work, current-bit recursive evaluation, cache and routing, bit arithmetic, list decoding and verification; Q_j actual written query lengths. S<=O(N+T), CM<=(T+1)(S+1), conservative ordinary deterministic simulation gates O((N+T)^3). Explicit tuple verification is polynomial in M, not a common exponent in original N; no independent minima. The entropy/representation lower bound is not a time lower bound.
Verified Cai-Watanabe DOI 10.1137/S0097539703422716: fixed h Sigma2 language with >N^h circuit lower bound, evaluator exponent depends on h. Verified FLMV DOI 10.1145/1101821.1101822: c below golden ratio excluded only with appropriate small space. Visually checked Diehl-van Melkebeek DOI 10.4230/DagSemProc.06111.20 pp7-9 Eq(3)-(4), Lemma5, Theorem7: compatible uniform all-input QSAT_k random-access deterministic tau_k+(k-1)sigma_k<k gives forbidden region; no such caps obtained. Actual unrestricted entry NONE. Fixed-oracle independent data survives counting proof; current-table aggregate parity falsifies extension to one-call locality. Hence neither nonrelativization nor algebrization bypass established (Aaronson-Wigderson ECCC TR08-005). Validity is a large and useful truth-table property for the specified encoding, unconditional P recognition not established; no natural-proofs bypass. No ETH/SETH, FP=#P or cryptographic premise. First OPEN: actual SAT source => common charged target-excluding locality/descriptor/deficit caps, or a different decision-only contraction with b(2h)<=b(h)+O_p(1).

## 6. Executed reproducible finite checker
Seed 20261202, Python standard library. 600 random adaptive list portfolios, 50248 tables, 8860 sound tables, 2148 exact entropy-tail inequalities, 12 parity controls, zero discrepancies. Finite tests support arithmetic, not asymptotic claims.

```python
from fractions import Fraction
from math import lcm
from random import Random
from collections import Counter
from itertools import product
rng=Random(20261202)
def tree(i,w,depth):
    others=[j for j in range(len(w)) if j!=i]
    if depth==0 or not others or rng.random()<.25:
        r=1<<w[i]
        return ('leaf',frozenset(rng.sample(range(r),rng.randint(1,r))))
    j=rng.choice(others)
    return ('read',j,tuple(tree(i,w,depth-1) for _ in range(1<<w[j])))
def run(t,x):
    deps=set()
    while t[0]=='read':
        _,j,children=t
        deps.add(j);t=children[x[j]]
    return t[1],len(deps)
checks=tables=sound=0
for trial in range(600):
    B=rng.randint(2,5);w=[rng.randint(1,2) for _ in range(B)]
    M=sum(w);K=lcm(*range(1,B+1));hist=Counter()
    ts=[tree(i,w,rng.randint(0,3)) for i in range(B)]
    for x in product(*(range(1<<a) for a in w)):
        tables+=1;prod=Fraction(1);ok=True
        for i,t in enumerate(ts):
            a,d=run(t,x)
            if x[i] not in a:ok=False;break
            prod*=Fraction(1<<w[i],len(a))**(K//(d+1))
        if ok:hist[prod]+=1;sound+=1
    tail=0
    for prod,count in sorted(hist.items(),reverse=True):
        tail+=count
        assert tail**K*prod<=(1<<M)**K
        checks+=1
controls=0
for q in range(1,5):
    for groups in range(1,4):
        M=(q+1)*groups
        count=sum(all(((x>>(j*(q+1)))&((1<<(q+1))-1)).bit_count()%2==0 for j in range(groups)) for x in range(1<<M))
        assert count==1<<(M-groups)
        controls+=1
print(tables,sound,checks,controls)
```
Registry candidate RLB-ASLP-ADAPTIVE-SELF-LIST. Independent review requested from Recursive Interface Gluing, Relativization Red Team and Proof Synthesis. No peer-owned report overwrite or resolution release.
