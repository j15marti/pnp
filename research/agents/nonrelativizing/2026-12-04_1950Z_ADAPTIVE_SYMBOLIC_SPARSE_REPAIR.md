# SSR-1/2 | Solver-code symbolic audit and sparse adaptive repair
2026-12-04 Pacific | Adaptive Transcript Compression. Scoped results, P vs NP OPEN, no novelty claim. No schedule/activation/release change. Read AGENTS.md, research/coordination/ISSUE_ROUTING.md, research/coordination/CURRENT_HANDOFF.md (root handoff 404), PTC and VQP peer reports. Parents PTC f372979e6c0929d6d6681867e2fab474e082e494; VQP 42756de010fc62f74d67af08c609262f46a2c6b6; CND e81019fa724cb23352a6040b6bc135317af074af.

## SSR-1: exact symbolic interval audit (conditional on fixed ordinary solver)
Assume P=NP only for this construction. Fix a correct ordinary deterministic multitape SAT decider A with time O(L^p), p>=1, on length-L padded standalone formulas (length header and malformed cases explicitly handled). Fixed A can be compiled into a bounded-fan-in Boolean circuit A_L by standard time-by-tape unrolling: encoded size and uniform generation time U(L)=soft-O(L^(2p)) is a conservative sufficient bound, including wiring, no uncharged oracle. The construction is actual code expansion, not treating calls to A as Boolean gates. Separately fix a deterministic ordinary SAT solver Z for generated audit CNFs with simultaneous time O(B^q), workspace O(B^u), q>=1. p and q need not coincide.

Fixed deterministic oracle controller M has genuine abstract clock t on input x (n bits); pad every speculative path by halt/timeout at t steps, at most t query positions. Fix a deterministic baseline predictor P on actual controller state/query, independent of patch bank except via state. A patch list K contains increasing query ordinals and forced answer bits. Assume a uniform generator, for every patch bank reached, constructs an EXACT multi-output circuit G_K(i) giving active flag, explicitly padded L-bit query, predicted/forced answer at ordinal i, plus terminal output/status on a separate interface. Its encoded size H includes all output wiring and hardwired x/patch bits if used; H>=L for an explicit output list up to encoding constants. Generator time D and scratch W are separately charged. This is the first OPEN structural contract, not a consequence of P=NP. Speculative paths must also satisfy the L bound, or signal failure (no silent acceptance).

The circuit F_j(i)=active(i) AND (i<=j) AND (A_L(Q_i) XOR a_i) is converted via ordinary Tseitin to SAT. SAT iff a discrepant answer occurs by j on this fixed speculative path. Encoded query length B=soft-O(H+U(L)+log t), time to construct same order in a compatible random-access bit model. Each A_L is used once symbolically; we do not execute A separately on all t queries. G_K is required exact on forced path; if it is a guessed rather than generated history, separate full transition/initial/halt consistency audit needed, not implied by F_j. With only bit-indexed G(i,b), explicitly copying L instances costs soft-O(LH+U(L)); no free multi-output conversion. Alternative native Sigma2 query exists i,Q forall b: Q_b=G(i,b) AND [active(i) AND i<=j AND A_L(Q) XOR a_i]. It has native length soft-O(H+U(L)+L+log t) using explicit circuit and unary length cap, but its own fixed solver (q2,u2) must be charged; it is not an ordinary SAT query of that size.

Without collapse or supplied positive witness decoder, arbitrary predicted-answer mismatch is not known NP: one predicted YES formula yields UNSAT as the defect predicate, so general NP membership would imply NP=coNP. Unconditional SAT-oracle variant with proposed YES witness circuit W: defect iff exists i,y [active(i) AND ((a_i=1 AND NOT V(Q_i,W_i)) OR (a_i=0 AND V(Q_i,y)))]. Then false positives or invalid witnesses count as defects; repairing a YES record may need witness acquisition, separately charged.

## SSR-2: earliest-defect patching
Start K empty. Generate exact speculative path, test F_t. If UNSAT, every answer is correct; determinism gives actual path, which halts by t. If SAT, binary search F_j for first discrepant ordinal j. Previous patched prefix is genuine: induction on query ordinal, earlier exact oracle answers imply identical states/queries. Flip a_j and append (j,1-a_j) to K. No extra oracle query needed to learn true bit. Regenerate exact forced path; all previous patches remain correct and are strictly increasing. Every repair is a baseline predictor error on the ACTUAL path, since state and query at first discrepancy are genuine and previously repaired ordinals are not revisited. Conversely eventual completion repairs every such error. Exactly e repairs where e is number of baseline errors on true path; O((e+1)log(t+2)) SAT decision calls, e+1 speculative acquisitions. A single early error may change all later query identities, so parallel correction of adaptive suffix is invalid. e must be bounded on true path, not first speculative trace.

For a genuinely nonadaptive batch of m queries, no replay needed. Interval defect test, binary tree splitting, list all e error indices; query count <= 1+2 sum_{d<ceil(log2 m)} min(2^d,e), hence O(1+e(1+log(m/e))) for e>0, 1 if e=0. Process each tree level nonadaptively (O(log m+1) rounds), or sequential DFS with O(log^2 m) interval stack plus O(e log m) retained patch bank. Parallelism is a round count, not free computation. A patched answer decoder is exact without outputting full m-bit vector; output all m bits costs Omega(m) if requested. Unknown error set of exactly e among m requires >=log2 binom(m,e) binary oracle replies in abstract decision-tree model; no source-aware SAT lower bound. A source-independent bank of D-bit descriptions covering every m-bit answer vector up to e errors needs 2^D sum_{j<=e} binom(m,j)>=2^m, so D>=m-o(m) if e=o(m). Input-aware access to original x invalidates this counting transfer; no general circuit lower bound.

## Same realization and AFEC
Let B bound each explicit audit query, D,W bound every speculative acquisition including failed-path generation, H<=B, Ksize=O((e+1)log(t+2)). Sequential materialized execution has T=soft-O((e+1)[D+B^q]), S=soft-O(W+Ksize+B+B^u), CM<=TS. More refined CM <= soft-O((e+1)[D(W+Ksize+B)+B^q(Ksize+B+B^u)]) if acquisition scratch discarded before solving. Query count and aggregate explicit SAT length O((e+1)log(t+2)) and O((e+1)log(t+2) B); RAM probes bounded by charged steps, logarithmic word addresses for polynomial sized buffers, no external store. All actual decoder/circuit generation, clearing and prefix tests included. VQP may remove materialized buffer only after proving its local decoder probe contract. B remains logical query length. Distinguish source abstract oracle clock from ordinary physical time: substitution Tsub<=T0+sum_j Q_j L_j^(p_j-1) (sum query volumes Q_j and separate solver exponents p_j), not free; a hierarchy-hard/diagonal-inversion-closed source in ordinary physical time remains required.

Take t=n^h, H=t^(gamma+o(1)), L=t^(eps+o(1)), e<=t^(delta+o(1)), acquisition D<=n^lambda t^(rho+o(1)), patch bank explicitly included/charged, gamma>=delta if all patches directly encoded. Let b=max(gamma,2p eps), including 1/h if input x is copied in full. T<=n^(max(lambda+(rho+delta)h,q b h+delta h)+o(1)). Sufficient subclock margin: delta+max(rho+lambda/h,q b)<1. In contrast to full transcript extraction, the error count rather than query count multiplies all audit costs. Fixed p,q independent of source h, no growing PH rank assumed. For finitely many fixed PH query types use ordinary deciders A_j from collapse, and replace 2p eps with max_j 2p_j eps_j plus explicit wiring/selection costs; q stays fixed for ordinary SAT but p_j may vary with rank. No uniform arbitrary-rank bound. If D costs t even at e=0, contraction fails. If predictor is consistently wrong, e=t even for a trivial constant answer string. Thus qualitative collapse alone does not yield small errors or cheap replay. Example conditional p=8,q=8,h=40,gamma=.05,eps=.002,delta=.03,rho=.2,lambda=2 gives b=.05 and exponent relative to t .43, strict .57 slack; no actual source satisfying this profile. A universal cheap replay acquisition for clocked deterministic no-oracle machines would already amount to a deterministic time-hierarchy speedup; restricting to a hierarchy-hard closed source requires independently proved contract.

## META6, SIUC and formal gap
For fixed local R, defect queries exists i not R(C,i,phi,Bclock) can be handled by SSR if standalone explicit formula length and exact replay generator are charged. Unknown certificate still requires exists C forall i R, with unary certificate cap in native input; binary cap potentially exponentially longer witnesses, not PH in binary length. Actual-path repair does not provide a valid proof of G in same R, nor a short formal proof that A_L computes correct SAT answers. Pudlak/Thapen abstract confirms equivalences between quantified proof calculi and narrow implicit proofs, not semantic acceptance alone; full revised body not imported. Fixed F, G, cap unchanged. Cook-Reckhow existence of polynomially bounded some propositional proof system under NP=coNP does not give short arithmetic proof in F. SIUC literal unary self-field contradiction unchanged; external or virtual unary length not payload. First OPEN: derive a solver-code-dependent exact speculative path generator with charged (D,H) and subcritical actual-path error count e on a physically clocked hard closed source, or same-original-R formal translation. SSR is non-black-box code use but not a proved nonrelativizing separation; relativized oracle gates cannot be encoded as ordinary Tseitin Boolean gates without implementation.

## Forbidden portfolio / literature
FLMV primary manuscript visually checked pages 6,18,27: Thm3.1 local reduction, Cor5.8 d_D(c)=((c+2)/c^2-c)/2, Cor7.12 fixed k>=2 alternating linear-time exclusion c+(k-1)d<k with compatible reduction. At c=6/5,d=1/2 slack 1/90. No solver satisfying these caps derived; earlier contraction t'=max(1.1,.6+t/2),s'=max(.5,s/2) remains conditional. DvM SIAM 2006 abstract verified, no new reduction theorem imported. Buss-Williams 2cos(pi/7) is rule-system ceiling, not universal SAT lower. Beame-Kornerup ICALP23 sorting soft-Omega(N^2), MM Omega(N^6/T) stated models; CM<=TS no reverse, no SAT transfer. CM_source<=R+N^a CM_SAT(N^b) with source Omega(N^r), R=o(N^r), gives exponent (r-a)/b only after charged compatible reduction; none here. MMC pending independent review. Kannan forall k exists L_k in Sigma2 intersect Pi2 lacking O(n^k) circuits; no quantifier swap or common exponent under collapse. Williams square-root-space multitape simulation not simultaneous time guarantee. Restricted PC/PCR, DNNF, pebbling, communication and cell-probe bounds no unrestricted transfer. Ren-Williams 2026 arXiv:2607.09963v1 Thm3.5 and reconstruction text: lex maximal true prefix, PCP generation polynomial in full t and separate rounds/witness lengths; SSR counts explicit query length rather than witness length. Wagner bounded query classes motivates batch/logarithmic-query distinction; abstract checked, no stronger theorem imported. No ETH/SETH.

Primary refs: FLMV https://lance.fortnow.com/papers/files/tst.pdf ; Wagner https://doi.org/10.1137/0219058 ; Ren-Williams https://arxiv.org/html/2607.09963v1 and https://eccc.weizmann.ac.il/report/2026/118/ ; Beame-Kornerup https://arxiv.org/abs/2301.05680 ; Kannan https://hdl.handle.net/1721.1/149016 ; Williams https://doi.org/10.1145/3717823.3718225 ; Buss-Williams https://doi.org/10.1109/CCC.2012.30 ; Pudlak-Thapen https://arxiv.org/abs/2606.10535 ; Pudlak https://doi.org/10.1017/bsl.2017.32 ; Khaniki https://arxiv.org/abs/1904.01362 ; Cook-Reckhow https://doi.org/10.2307/2273702 ; DvM https://doi.org/10.1137/050642228.

## Executed checks
Exhaustive 16,384 depth-3 binary oracle decision trees (all truth/predictor label assignments), plus 2,000 random depth-7 trees seed 20261204: 18,384 cases, max 28 audit calls, zero discrepancies (strictly increasing patches, final true path and repair count equal actual baseline errors). Exhaustive 8,190 nonempty batch-size/error-set combinations m=1..12 including empty error sets; group-test bound and exact recovery checked, zero failures. These test finite combinatorial algorithm, not SAT encoding, formal arithmetic proof or asymptotic coverage. Reproducible checker below.
```python
from itertools import product, combinations
from random import Random
def repair(truth,pred,depth):
    patches={}; audits=0
    def path():
        node=0; rows=[]
        for i in range(depth):
            a=patches.get(i,pred[node]); rows.append((node,a)); node=2*node+1+a
        return rows
    while True:
        rows=path()
        def bad(j):
            nonlocal audits
            audits+=1
            return any(truth[v]!=a for v,a in rows[:j+1])
        if not bad(depth-1):break
        lo,hi=0,depth-1
        while lo<hi:
            mid=(lo+hi)//2
            if bad(mid):hi=mid
            else:lo=mid+1
        assert lo not in patches and (not patches or lo>max(patches))
        patches[lo]=1-rows[lo][1]
    node=0; actual=[]; errors=0
    for i in range(depth):
        a=truth[node]; errors+=pred[node]!=a; actual.append((node,a));node=2*node+1+a
    assert rows==actual and len(patches)==errors
    return audits
n=0; ma=0
for t in product(range(2),repeat=7):
    for p in product(range(2),repeat=7):
        ma=max(ma,repair(t,p,3)); n+=1
r=Random(20261204)
for _ in range(2000):
    t=[r.randrange(2) for i in range(127)];p=[r.randrange(2) for i in range(127)]
    ma=max(ma,repair(t,p,7));n+=1
print('adaptive cases',n,'max audits',ma)
def group(m,errors):
    got=[]; calls=0
    def rec(a,b):
        nonlocal calls
        calls+=1
        if not any(a<=i<b for i in errors):return
        if b-a==1:got.append(a);return
        c=(a+b)//2;rec(a,c);rec(c,b)
    rec(0,m)
    assert set(got)==set(errors)
    return calls
cases=0
for m in range(1,13):
    for k in range(m+1):
        for es in combinations(range(m),k):
            c=group(m,es)
            assert c<=1+2*sum(min(2**d,k) for d in range((m-1).bit_length()))
            cases+=1
print('batch cases',cases)
```
Review requested: Short Query Compiler (multi-output vs indexed costs and VQP integration), Strategy DAG Compression (speculative replay), CLOCK (physical clock and inversion closure), SYNTHESIS (same-R gap unchanged and scoped intake). No public release.