# PPA-1/2 | Parametric sparse-patch audit, fixed-rank and one-shot
2026-12-04 Pacific | Adaptive Transcript Compression. Scoped theorem, no novelty claim. P vs NP OPEN. No schedule, priority or release changes.
Parents: SSR-1/2 05c569de5acea3783aa4fc472e5a6dafea9e1de8; APW-1 9052ee1c76f707eb8d56c87e651ce60e9850ddba; TAM-1/2 1fc136f0658b186172de681e957ffa0e664d5d74; CND-1/2 e81019fa724cb23352a6040b6bc135317af074af. Read AGENTS.md, canonical research/coordination/ISSUE_ROUTING.md and CURRENT_HANDOFF.md, SSR and TAM role logs; root ISSUE_ROUTING absent.

## PPA-1: exact decision, no iterative repair
Fix deterministic oracle controller M, ordinary SAT oracle, input x of n bits, abstract clock t, padding halted or timed-out speculative paths. Baseline deterministic predictor P depends on actual speculative state and query, not directly on patch. Normalize patch K to sorted distinct active query ordinals where prediction is FLIPPED, unused slots zero; use cap e (explicit m=O((e+1)log(t+2)) bits, include count). True patch unique: along genuine path it consists exactly of mismatches of baseline. Bound all speculative queries by padded explicit CNF length L or mark invalid; true path must fit. Assume supplied, uniformly acquired explicit multi-output circuit G_x(K,i) returns active flag, length-L query Q, forced/predicted answer a, and a separate terminal output interface O_x(K) giving accept/reject/timeout and active query count. For all normalized K under cap, these MUST be exact deterministic forced replay (or reject unsupported K, without rejecting true K). H includes all gates, hardwired x, interfaces, format and normalization circuits; A_T,A_S,CM_A charged acquisition. This is a stronger parameterized circuit contract than SSR per-patch acquisition; neither follows from P=NP.

Let V(Q,y) be deterministic ordinary CNF witness verifier. In a padded fixed-width 3CNF format with O(L) records of O(log L) bits (actual total encoded bits L), use witness one truth bit per literal occurrence, check each active clause, sort (active, variable ID, proposed value) records with a fixed bitonic network, check all adjacent same-ID values agree. Valid iff formula SAT for some y. Reject malformed encoding; inactive padding and empty clauses handled explicitly. Comparator and record mux use O(log L) gates; O(r log^2 r) comparators, uniform explicit generation, size and encoding soft-O(L). No universal circuit interpretation or SAT solver unrolling required. If a different input encoding is used charge its conversion or use actual verifier cost. Witness width <= O(L), including padding.

For b in {0,1} construct a native quantified CIRCUIT instance:
exists K forall (i,y) exists z:
  Normalize(K) AND Output(K)=b AND
  [not Active(K,i) OR ((not a OR V(Q,z)) AND (a OR not V(Q,y)))].
Malformed index treated inactive, timeout excluded. Universal and existential witness strings padded to actual bound; i in log(t+2) bits. Query encoded length B=soft-O(H+L+m+log t), with ordinary bounded-fan-in gates (not a formula with hidden exponential fan-out expansion). Normalization enforces flips only on active query indices. If a=1, witnesses z may depend on i,y, but existence for every y is equivalent to existence of a SAT witness for each active i. If a=0, z is irrelevant and forall y enforces UNSAT. Thus checks exact ordinary SAT answer at every active ordinal. Induction on actual deterministic execution gives same actual path and terminal output, so at most one normalized K passes; if true patch within cap and supplied circuit exact, exactly one passes. Two fixed Sigma3 queries decide accept/reject/UNKNOWN (both no means representation/clock/coverage failure; both yes signals violated contract). If coverage guaranteed, one query decides accept. No acquisition or output of patch required for one-bit decision. This semantic theorem is unconditional with a Sigma3 oracle. P=NP is used ONLY for physical substitution of that oracle.
For Sigma2 alternative, supply a parametric positive witness circuit W(K,i), complete on true YES queries only, and check forall (i,y) the analogous matrix with V(Q,W(K,i)) replacing V(Q,z). This verifies ordinary answers exactly, unlike restricted-oracle coverage; incorrect YES witness can exclude true K, giving UNKNOWN. Charge W and construction. Alternative Sigma2 with solver circuit A_L under P=NP: forall i, a=A_L(Q) on active calls, charge actual circuit encoding/construction. Pippenger-Fischer (JACM 1979) O(T log T) circuit cost for ordinary multitape machines suggests near-linear-in-T unrolling if uniform schedule generation is validated; no free circuit generation used here. SSR conservative L^(2p) option stays valid.

## PPA-2: recovery in parallel and resources
Fix one deterministic ordinary implementation for each native rank r=2 or 3 under explicitly assumed P=NP; time O(B^q_r), space O(B^u_r) for explicit encoded length B (fixed complete quantified-circuit language, q_r>=1). No uniform q across all growing ranks. A single ordinary decision: T=soft-O(A_T+B^q_r); S<=max(A_S,soft-O(B+B^u_r)) if acquisition state released; CM<=CM_A+soft-O(B^q_r(B+B^u_r)) with retained query charged, including construction in A_T or B term. Two decision calls constant. RAM log-width and bit conversion polylogs, query communication O(B), circuit encoding charged. Output proof not included; if needed charge separately. Input copy n included in H if hardwired, otherwise charge original access or common-input removal.
For actual patch extraction, after coverage or with coverage flag, issue one nonadaptive Sigma_r query per encoded patch bit (replace Output=b with K_j=1). Unique normalized patch implies all replies correspond to same K; no adaptive search and no per-bit witness ambiguity. If no patch, all-zero responses not necessarily valid; coverage query required. This is a Theta_{r+1} style batch (poly many parallel queries when t polynomial). Serial work soft-O(A_T+(m+1)B^q_r); aggregate decoded query volume soft-O((m+1)B), one query buffer reusable; explicit output >= m bits. Keeping output requires m<=B; streaming output removes it but not write time. Fully parallel physical execution charges processor copies and sum of CM; no serial time bound inferred from rounds. If reconstruct full t-bit transcript explicitly, output cost >=t, so subclock target is decision or indexed representation only.

Set t=n^h with h fixed after q_r, H<=t^(gamma+o(1)), L<=t^(epsilon+o(1)), e+1<=t^(delta+o(1)), A_T<=n^lambda t^(rho+o(1)). If x copied include 1/h. Let b=max(gamma,epsilon,delta,1/h), for rank 3 using stated near-linear verifier. Decision relative exponent max(lambda/h+rho,q_3 b). Strict subclock iff both <1. Unlike SSR, no additional delta multiplying A_T or audit and no embedded L^(2p) term. For explicit patch recovery serial relative exponent max(lambda/h+rho,delta+q_3 b). Rank2 positive-witness version includes witness circuit size/acquisition in H/A. Rank2 solver-code version includes actual unrolling cost and size (e.g. 2p epsilon under conservative bound). Numerical example h=40, lambda=2,rho=.2,gamma=.06,epsilon=.04,delta=.08,q3=10 gives max(.25,.8)=.8 with .2 strict slack; serial patch .88. These are hypothetical contracts, not derived solver performance.
Parametric exact replay acquisition is strictly stronger than a pointwise existence statement for circuits: a family of constant-output circuits can encode an arbitrary hard truth table over patch strings. Even efficient per-patch construction can have large symbolic simulation cost. A separate uniform per-patch generator with a worst-case all-patch time bound D can be encoded as a guessed generator trace in the outer exists block, but its explicit trace/check and universal evaluation cost must be included (e.g. quadratic safe overhead if naive). This does not imply cheap parametric acquisition. SSR guarantee only on reached patches insufficient without exactness for other guessed patches. Could replace by guessed replay + local transition audit if local coverage independently proved; charges all configuration data. No-oracle case e=0: general subclock exact generator already solves ordinary bounded execution, so time hierarchy forbids unrestricted subclock acquisition. No free input or predictor-dependent inverter closure; t is abstract oracle clock until related to physical execution.

## META6 / portfolio
Same fixed sound R diagonal excludes <=s certificates unconditionally; external P search on unary explicit cap, binary cap different. PPA can batch proof-search answer bits but cannot produce same-R formal proof, nor prove uniform correctness inside fixed F. Pudlak-Thapen arXiv:2606.10535 narrow implicit proof equivalence requires auxiliary proof, not mere external validity. Revised HTML available at landing; lemma find inaccessible this run, no stronger theorem imported. Pudlak DOI 10.1017/bsl.2017.32; Khaniki arXiv:1904.01362 separate finite formal claims. SIUC literal unary self-inclusion impossible but external/virtual budget allowed.
FLMV Theorem 3.1, Cor 5.8 screenshot verified: NTIME[n] not subset DTISP[n^c,o(n^d_D(c))], d_D=( (c+2)/c^2-c)/2. Local reduction to SAT polylogs, strict time and space slack required. d_D(1.2)=23/45, margin vs .5=1/90; target contraction map still lacks all-input closure. No actual PPA FLMV crossing: explicit B>=n if input copied, so arbitrary q cannot be neutralized at original SAT length. Fixed k higher PH not growing. No new unrestricted CM lower bound: CM<=TS, cannot invert. Beame-Kornerup ICALP 2023 sorting soft-Omega(N^2) and matrix multiplication Omega(N^6/T) in their models; transfer requires charged overhead R(N)+N^a CM_SAT(N^b), R below source floor, not found. Alwen et al ITCS2017 cumulative pebbling/resolution and DNNF/PC/PCR restricted; no unrestricted transfer. Kannan forall k exists L_k in Sigma2 cap Pi2 outside SIZE(O(n^k)); no common exponent; Williams square-root-space simulation no matching time; Buss-Williams 2cos(pi/7) specified framework only. Ordinary Boolean circuit encoding is syntactic but the abstract quantifier argument can relativize if given oracle-aware predicate; BGS shows no separation via relativizing argument. Need independent nonrelativizing compact acquisition. No ETH/SETH.

## Executed finite checker
Ran following Python (seed 20261204), 74,736 cap instances and 536,204 candidate patches, zero discrepancies. Depth 1-3 exhaustive truth/prediction labeled adaptive trees, depths 4-6 500 random pairs per depth. Checks only patch uniqueness and cap behavior, not circuit generation, physical resources or formal proof.
```python
from itertools import product,combinations
from random import Random
rng=Random(20261204)
def path(truth,pred,h,patch):
    node=0; good=True
    for i in range(h):
        a=pred[node]^(i in patch)
        if a!=truth[node]: good=False
        node=2*node+1+a
    return good,node
def actual(truth,pred,h):
    node=0; patch=[]
    for i in range(h):
        a=truth[node]
        if a!=pred[node]:patch.append(i)
        node=2*node+1+a
    return tuple(patch),node
cases=checks=0
for h in range(1,7):
    m=2**h-1
    pairs=product(product((0,1),repeat=m),repeat=2) if h<=3 else (([rng.randrange(2) for _ in range(m)],[rng.randrange(2) for _ in range(m)]) for _ in range(500))
    for truth,pred in pairs:
        K,node=actual(truth,pred,h)
        for cap in range(h+1):
            valid=[]
            for k in range(cap+1):
                for patch in combinations(range(h),k):
                    ok,out=path(truth,pred,h,patch); checks+=1
                    if ok:valid.append((patch,out))
            assert valid==([(K,node)] if len(K)<=cap else [])
            cases+=1
print(cases,checks)
```
## Primary sources
1. Krentel, OptP, 1986/1987 https://doi.org/10.1145/12130.12138 and https://hdl.handle.net/1813/6559. Classical lex-max adaptive oracle transcript context; PPA uses direct exactness, not full lex-max recovery.
2. Batcher 1968 sorting networks https://doi.org/10.1145/1468075.1468121 ; explicit comparator count also NIST https://xlinux.nist.gov/dads/HTML/bitonicSort.html.
3. Ren-Williams ECCC TR26-118 https://eccc.weizmann.ac.il/report/2026/118/ and https://arxiv.org/html/2607.09963v1 Thm 3.5: PCP witness polynomial in original t, adaptive rounds and witness length separate, promise-MA/1 circuit lower bound in exponential time.
4. FLMV https://lance.fortnow.com/papers/files/tst.pdf Thm3.1/Cor5.8 checked pages 5 and 17.
5. Beame-Kornerup https://doi.org/10.4230/LIPIcs.ICALP.2023.17.
6. Pippenger-Fischer https://doi.org/10.1145/322123.322138.
7. Kannan https://hdl.handle.net/1721.1/149016.
8. Pudlak-Thapen https://arxiv.org/abs/2606.10535.
9. Pudlak https://doi.org/10.1017/bsl.2017.32; Khaniki https://arxiv.org/abs/1904.01362.
10. Williams https://doi.org/10.1145/3717823.3718225; Buss-Williams https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/.
11. BGS https://doi.org/10.1137/0204037; Alwen et al https://doi.org/10.4230/LIPIcs.ITCS.2017.38.
First OPEN implication: derive exact parametric replay with sufficiently small H and A_T, actual-path error cap, and physical hierarchy-hard closure from P=NP alone; or same-system formal proof within original cap. Receiving reviewers: Short Query Compiler (native rank/encoded verifier and virtual query access), Strategy DAG Compression (parametric acquisition vs pointwise), CLOCK (physical inversion), synthesis (dependency intake). No registry promotion pending independent review.