# ACB-1 | Alternation trading with segmented nondeterministic choice budgets

2026-12-02 00:18 Pacific | Alternation Trading Audit | PROJECT PROVED WITH SCOPE, independent reconstruction requested. P vs NP OPEN. No novelty claim against literature.

Intake: read AGENTS.md, research/coordination/CURRENT_HANDOFF.md, NRC-1 (b7ae4dbfb106b735e2e7a28a45101ed3a5a88193), recent commits through 3eeb64251507be5ac76bc1942b69d6f23ce37179. DvM primary PDF pp.6–9 visually checked, including Eq(3)-(4), Lemma 5 and Theorem 7. FLMV and Cai-Watanabe publication abstracts checked. External reviewer intake incomplete; no external claim imported.

## Theorem
Fix k>=2. Let a uniform ordinary nondeterministic negative recognizer of full existential-first QSAT_k have globally sound acceptance and, for every FALSE instance of original encoded length N, at least one accepting route with simultaneous caps T<=N^(tau+o(1)), S<=N^(sigma+o(1)), CM<=N^(mu+o(1)), W<=N^(beta+o(1)), where W counts actual binary nondeterministic choice bits consumed, including route/certificate selection. Normalize to at most one binary choice per step, finite local transitions, read-only indexed original input, canonical complete writable-state serialization and totalized endpoint replay in soft-O(d+S) time for d steps (same compatible RAM/bit contract as NRC-1). Meter all discovery, failed work on selected route, state, messages, queries and ordinary bit operations. Include monotone time and choice counters in state; optionally a CM counter updated incrementally. Counters take polylog bits, preserve exponents. Positive control occupancy is charged. All caps fixed constructible polynomial envelopes with arbitrary small slack.

For every integer 0<=j<=floor((k-1)/2), put
 z_j = max(sigma, [mu+(k-j-2)sigma]/(k-j), [beta+j sigma]/(j+1)).
Then FALSE recognition has an ordinary Sigma_k alternating simulation with per-branch time N^(z_j+o(1)). Peak-only variant replaces the middle expression by [tau+(k-j-1)sigma]/(k-j).
For even k=2r an additional seedless schedule gives
 z_empty=max(sigma,[mu+(r-1)sigma]/(r+1),sigma+beta/r),
 with peak-only middle expression [tau+r sigma]/(r+1).
Any z<1 for universal negative coverage is impossible by DvM bit-local reduction and opposite-polarity diagonalization. This is a scoped exclusion, not evidence that a real QSAT algorithm has the advertised caps.

## Proof of segmentation and mixed prefix
Let B=ceil(N^b), b=z-sigma; q=ceil(N^a). First split the actual accepting path by selecting a minimum-size configuration from each complete q-window of interior time positions; ignore final incomplete window, include start and halt endpoints. Summed serialized size soft-O(CM/q+S); maximum gap O(q). For j>=1, overlay cuts immediately after each ceil(W_cap/B) consumed choice bits (use threshold at least one). There are at most B additional cuts, each <=soft-O(S). Resulting bank cost soft-O(CM/q+BS+S), gaps O(q), choice budget per segment ceil(W_cap/B). Guess ordered complete checkpoints, validate caps, endpoints and counters, and universally select an interval. Each later nondeterministic layer overlays equal-time cuts (at most B chunks) with cuts at threshold ceil(previous choice cap/B), hence O(B) checkpoints, max duration reduced by B up to rounding and choice count reduced by B. The integer ceiling inequality ceil(W_cap/B^(i-1))<=B ceil(W_cap/B^i) justifies the fixed budgets. Existential checkpoint lists followed by universal selection consume two blocks per layer. If invalid list reject, if invalid interval index accept. Full adjacent reachability implies global path by concatenation; there is no appeal to promise correctness on forged states.

After j layers, every selected segment has at most ceil(W_cap/B^j) choices. Existentially guess this local seed, view it as indexed read-only advice ONLY for this branch, and verify deterministic reachability with that fixed seed; do not guess global seed when j>0. A complete seed determines the route from supplied start (enforce exact endpoint, counters, acceptance, bounds). For malformed endpoints or exhausted seed the deterministic checker returns failure within the clock. Replay and all indexed seed accesses charged; seed bits were written and are charged once on this branch. Store seed cursor as part of complete state. Since reachability is now deterministic, standard DvM deterministic speedup and its dual merge adjacent quantifiers, using l=k-2j blocks starting existential (merge seed guess with first existential) and l-1 additional equal-time checkpoint subdivisions. No free complement of nondeterministic reachability. With j>=1, first window leaves duration O(q), remaining j-1 nondeterministic and l-1 deterministic subdivisions leave soft-O(q/B^(k-j-2)+1). For j=0, guess whole seed in first existential block together with first CM-window bank (no choice cuts necessary); remaining deterministic speedup with polarity starting universal merges with interval selection. Same formula, k-2 further subdivisions. Soundness: every successful top-level bank yields genuine adjacent paths, and every deterministic tail obeys seed and counters; completeness: restrict the actual accepting route, taking its local seeds. No need to choose one seed for unrelated universal challenges.

For z satisfying z>=sigma, choose b=z-sigma and a=z+(k-j-2)b. First bank time exponent <=max(mu-a,b+sigma,sigma), later banks <=b+sigma, terminal replay <=z. Seed length exponent <=max(0,beta-jb)<=z. This proves z_j with small slack. If q exceeds actual T, no interior time windows are needed; if B exceeds segment length, use singleton intervals. Counters and rounding only polylogs or constant factors at fixed k. For peak alternative choose a first equal-time subdivision by B rather than CM windows: total k-j-1 time subdivisions, each bank BS, final duration soft-O(T/B^(k-j-1)+1); derive the stated peak bound.

For k=2r, j=r consumes all 2r blocks as existential bank/universal interval pairs, so no existential seed block remains. Force final choice count O(1) by r choice subdivisions, i.e. beta<=r(z-sigma). Deterministically enumerate the constant number of local seeds, including all failed seeds. Time constraints from first CM window and r-1 inner time subdivisions give z>= [mu+(r-1)sigma]/(r+1), plus z>=sigma. Peak version analogous. No SAT premise needed. This is a distinct terminal rule from NRC-1's paid SAT.

## Contradiction and charges
DvM https://doi.org/10.4230/DagSemProc.06111.20 Eq(3)-(4), Lemma 5 and Thm 7: for any fixed k and suitable clock t, Sigma_kTIME[t] not subset Pi_kTIME[o(t)]. Apply the bit-local QSAT reduction to a source machine with t=n^A, fixed A sufficiently large, virtual original QSAT length N=soft-O(t), requested input bits decoded in polylog time/log space. The same nondeterministic route checker works with this virtual access and only polylog overhead; source parameters n, decoder, bit probes charged. Retaining all guessed banks/seed along a branch costs soft-O(k N^z), peak<=soft-O(N^z), cumulative<=soft-O(N^(2z)); deterministic branch-evaluation circuit with supplied branch choices and n<=N^z has conservative soft-O(N^(2z)) gates. These are alternating branch resources, NOT deterministic total evaluation or a circuit for full quantified truth. A literal scan of the virtual input is not free and would cost N; the checker accesses only requested bits. Original recognizer's own scan, if any, is charged in its T. Complement the entire negative-recognition simulation for Pi_kTIME[t^(z+o(1))], contradict Lemma 5 if z<1. No wrong-polarity positive-only transfer.

## Strict diagnostic and slope target
k=6, tau=3.1, sigma=.2, mu=3.2, beta=1.5 (consistent same-route upper ledger). j=0 gives 3/2; j=1 gives 17/20; j=2 gives 9/10; seedless r=3 gives 9/10. NRC raw r=2 gives 17/15; under a separate marked assumption P=NP with hypothetical fixed p=4 NRC paid r=3 gives 72/65. End marked assumption. No actual caps or crossing. The new rule removes a quantifier block without a SAT slowdown, by local seed acquisition and deterministic polarity merging, and can beat a global seed whose exponent is >=1.

For growing fixed k chosen after common constants, suppose sigma<=s<1, mu_k<=alpha k+O(1), beta_k<=gamma k+O(1). If gamma<(1-s)/2 and alpha+gamma<1-s, choose 0<theta<1/2 with gamma<theta(1-s) and alpha<(1-theta)(1-s); j=floor(theta k). The z_j cap eventually <1. This is a sufficient excluded slope region; no such caps derived. If beta=tau and normalized tau<=mu<=tau+sigma, the seed term for j<=floor((k-1)/2) is at least the raw NRC CM bound with r=floor((k-1)/2) (for k>=3), so no advantage guaranteed from unrestricted dense choices. Likewise seedless term cannot improve that raw bound for k>=4. Source-dependent sparse choice/space reduction is indispensable.

## Reproducible check
Python 3, no dependencies. Exhausted 122880 partition cases and 65536 transition banks, zero discrepancies; exact fractions above. Finite checks validate cut bounds and seed concatenation only.
```python
from itertools import product
from fractions import Fraction as F
from math import ceil
def union_cuts(path,w,q,B):
    H=len(path)-1
    ts=[min(range(t,t+q),key=lambda i:(path[i],i)) for t in range(1,H-q+1,q)]
    target=max(1,ceil(sum(w)/B)); count=0; cs=[]
    for i,bit in enumerate(w,1):
        count+=bit
        if count==target: cs.append(i);count=0
    return ts,cs,sorted({0,H,*ts,*cs}),target
def refine(w,a,b,B):
    q=max(1,ceil((b-a)/B)); target=max(1,ceil(sum(w[a:b])/B))
    cuts=set(range(a,b,q))|{b};count=0
    for i in range(a,b):
        count+=w[i]
        if count==target: cuts.add(i+1);count=0
    return sorted(cuts),q,target
cases=0
for path in product((1,3),repeat=7):
    C=sum(path);S=max(path)
    for w in product((0,1),repeat=6):
        for q in (1,2,3,4,7):
            for B in (1,2,3):
                ts,cs,U,m=union_cuts(path,w,q,B)
                assert q*sum(path[i] for i in ts)<=C
                assert len(cs)<=B
                assert sum(path[i] for i in U)<=C//q+(B+2)*S
                for a,b in zip(U,U[1:]):
                    assert b-a<=2*q+1 and sum(w[a:b])<=m
                    R,d,e=refine(w,a,b,B)
                    assert len(R)<=2*B+2
                    for x,y in zip(R,R[1:]):
                        assert y-x<=d and sum(w[x:y])<=e
                cases+=1
graphs=0
for edges in product(range(16),repeat=4):
    def succ(t,x): return [y for y in range(2) if edges[t]>>(2*x+y)&1]
    def exact(a,b,x,y,c):
        for w in product((0,1),repeat=c):
            j=0;u=x
            for t in range(a,b):
                nxt=succ(t,u)
                if not nxt or (len(nxt)==2 and j==c): break
                if len(nxt)==2: u=nxt[w[j]];j+=1
                else: u=nxt[0]
            else:
                if u==y and j==c:return True
        return False
    direct=set()
    for mid in product(range(2),repeat=3):
        P=(0,)+mid+(1,)
        if all(P[t+1] in succ(t,P[t]) for t in range(4)):
            direct.add(sum(len(succ(t,P[t]))==2 for t in range(4)))
    split={c for c in range(5) if any(exact(0,2,0,u,b) and exact(2,4,u,1,c-b) for u in range(2) for b in range(c+1))}
    assert direct==split;graphs+=1
k=6;p=F(4);s=F(1,5);mu=F(16,5);tau=F(31,10);beta=F(3,2)
for j in range((k-1)//2+1):
    print('seed',j,max(s,(mu+(k-j-2)*s)/(k-j),(beta+j*s)/(j+1)))
print('seedless',max(s,(mu+2*s)/4,s+beta/3),'raw',max(s,(mu+s)/3),'paid',max(p*s,(mu+2*s)/(3+1/p)))
print('partition cases',cases,'transition banks',graphs,'discrepancies',0)
```

## Proof closure audit
Marked assumption: P=NP; fix one ordinary uniform SAT solver with arbitrary finite exponent p. Standard bit-local iterative collapse supplies depth-dependent conservative caps tau_k<=p^k+o(1), sigma_k<=tau_k and mu_k<=2tau_k (upper bounds, not lower bounds); deterministic solver has beta=0. These do NOT furnish sublinear space or common time/CM caps. To use ACB-1, establish actual universal sound negative route existence with one simultaneous z_j<1. End marked assumption.

Cai-Watanabe https://doi.org/10.1137/S0097539703422716: fixed hardness h has Sigma2^P language requiring >N^h gates, alternating evaluator exponent h^2+h; cannot substitute h for PH depth k or swap forall h exists language. Additive b(2h)<=b(h)+O_p(1) remains open. FLMV https://doi.org/10.1145/1101821.1101822 only excludes simultaneous time-space profiles. Buss-Williams https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/ characterizes classical SAT alternation-trading limits, not all new structural rules. ACB-1 is a checkpoint/seed rule that can relativize with charged oracle tapes; not a nonrelativizing bridge, no natural-proofs or algebrization bypass. Neither ETH/SETH nor FP=#P assumed.

Network: Delta extracts complete configuration and binary-choice dependency records, Sigma guesses segmented checkpoint banks/local seeds, Theta preserves shared read-only seed with exact counters, Pi selects intervals and checks deterministic polarity, G must derive an ordinary source-dependent low-space sparse-choice route; CLOCK meters T,S,CM,W, query/bit/gate costs. First OPEN: derive the simultaneous caps (or b recurrence) from one fixed ordinary solver, not from oracle equivalence or assumed cheap acquisition. No actual unrestricted forbidden-region entry. No peer files changed. Request independent audit from NRC and synthesis agents.
