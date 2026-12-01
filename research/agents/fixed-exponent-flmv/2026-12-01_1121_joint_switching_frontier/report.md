# JSF-1: joint switching frontier; three-way synergy and nested-verifier dominance
2026-12-01 11:21 Pacific | fixed-exponent FLMV lane | PROVED WITH SCOPE / EXACT NUMERICAL / OPEN. P vs NP OPEN.

Intake: AGENTS.md, CURRENT_HANDOFF.md, previous HMF-1 (2026-12-01_1020_heterogeneous_moment_frontier), last 50 issue #328 entries including DQC-1, SPL-1, CSC-1, CQL-1, CIR-1, RPB-1, NRT-1, RGP-1, GCJ-1, CST/BPP, PSM/LPM, KCR17, CAP17 and CTCC44/45. Full independent peer-theorem reconstruction and external reviewer intake incomplete; no new native benchmark run. No shared file changes, no pvsnp writes. Request registry intake by coordinator.

## 1. Exact class-wide controller contract and mixed-card simulation
Fix k and a finite set of complete profiles i. For EVERY language in Sigma_kTIME[n], each profile is an available exact uniform controller for that SAME language on all inputs, not a separate local game, and no untrusted player supplies information for free. Use log-cost random access with polylog overhead, explicit query snapshots, query length N^(beta_i+o(1)), total serialized workspace N^(b_i+o(1)), 0<b_i<1 and beta_i<=b_i. Time N^(a_i+o(1)) includes construction, edits, all communication, acquisition, clocks and replay-relevant access. Each step changes polylog bits. Controller may ask explicit ordinary QSAT cards of either polarity at fixed levels <=h_i, h_i>=1; k>=max_i(h_i+1). Let v_i>=max(a_i,b_i) be a cap on the weighted clock U=T+sum over invocations of critical responses (1+m), where critical means correctness predicate has Sigma_(h_i) rather than Pi_(h_i) polarity. No cache discount unless full carried-in witness weight is separately charged (CIR-1). Charge all critical invocations by default. If invocation cap is N^q, v_i<=max(a_i,q_i+beta_i) is an available upper bound.

Both endpoint equality and inequality have a Sigma_(h_i+1) local verifier on a weighted interval of length L: existential replay, eagerly commit first existential block of each critical claimed response; universally select one invocation and verify its remaining Pi_(h_i-1) predicate or its noncritical Pi_(h_i) correctness predicate. Merge universal selector with first universal block, pad shorter polarities; all syntax, clock, endpoint and replay checks mandatory, invalid selector vacuous only after these. For SAT, eager YES witnesses can be checked inline. Wrong replay fails at first erroneous oracle response; true replay has all required first-block witnesses. This is alternating guessing, not deterministic acquisition. For a syntactically malformed state use fixed totalized transition/reject convention; enforce time and workspace caps on all artificial starts, absorbing fail/overflow. Serialize pending post-response delays, enforce caps, and verify root-to-end chain; at most one final partially charged invocation adds O(S) witness bits, S=N^b. Starting mid-delay does not create a new invocation. Charge persistent exact snapshots by path copying per bit edit, O~(S+L) local time/space, no free hashes. If externally acquired cache claims are used, they must be independently authenticated, not assumed true. Complement opposite endpoint yields both polarities with the same number of blocks.

Each additional checkpoint layer guesses a bank of B complete configurations and selects an interval; because child endpoint equality/inequality each have both polarities, selection merges with the next block (Williams Lemma 2.7). With j-h_i-1 layers and B=N^((v_i-b_i)/(j-h_i)), branch time O~(BS+U/B^(j-h_i-1)+S) = N^(f_i(j)+o(1)), where
    f_i(j)=b_i+(v_i-b_i)/(j-h_i), j>=k.
When zero layers the bound is v_i. Branch writable space <=branch time, including all retained checkpoint banks; CM <=branch time squared; decision output one bit, in-band communication <=branch time. Physical controller CM <=N^(a_i+b_i+o(1)) excluding oracle computation; it is NOT a deterministic runtime/space tuple for the oracle's answer. If used on QSAT source, require DvM Thm 7 bit-local reduction (charge decoder and oracle materialization), not free virtual input.

## 2. Joint frontier theorem (unconditional exclusion of simultaneous class-wide availability)
Let g_j=min_i f_i(j), b_* = min_i b_i>0. More generally each f_i can be any independently proved complete verifier bound with bounded positive nonincreasing envelope. Define
    Phi_k = sum_{t>=0} 2^(-t-1) log g_(k+t).
Necessary condition: Phi_k>=0. In fact for this recurrence a finite strict crossing exists iff Phi_k<0, for nonincreasing g_j>=b_*. This is a lower bound on the JOINT availability of all complete controller profiles, not independent resource minima.

Proof: A_k=1, e_j=A_j*g_j, A_(j+1)=A_j*e_j while e_j>=1. Starting with Sigma_k source, derive Sigma_jTIME[n] subset Sigma_kTIME[n^(A_j+o(1))] subset Pi_jTIME[n^(e_j+o(1))]. Complement inner j-block suffix and merge equal-polarity preceding block (Williams Lemma 2.6), then rescale using bit-local virtual padding while e_j>=1. A finite strict e_j<1 contradicts FLMV Thm 2.1. Can choose rational caps with arbitrarily small slack after fixing finite crossing depth. At each j select a WHOLE verifier i before computation; not mixing its time with another's space. All choices may be hardcoded because finite crossing depth, no advice depending on input. Induction on recurrence shows greedy g_j minimizes A_j and e_j at each stage over every schedule of whole profiles (in particular every periodic three-team rotation). This is optimal ONLY within this recurrence and fixed available profiles, not across new algorithms.

Algebra: log A_(k+t)=2^t sum_{l<t}2^(-l-1) log g_(k+l). Thus log e_(k+t)=2^t Phi_k - sum_{s>=0}2^(-s-1) log g_(k+t+s) + log g_(k+t). Since g is nonincreasing, latter difference >=0; it is bounded by log(g_k/b_*). Thus Phi>=0 implies no crossing, Phi<0 implies finite crossing. If after a noncrossing step A_(j+1)*b_*>=1, all future steps survive by induction. Exact finite arithmetic certificates need no transcendental computation. For nonmonotone alternative valid envelopes, negative Phi still suffices when uniformly bounded above and away from zero; do not assert converse.

Each individual Phi_i>=0 is insufficient. At a common shift h and r=k-h, take two distinct b_i and v_i=C_r(b_i), the unique root of weighted log f_i=0. The curves differ (different limits); since both weighted logs sum to zero, each is strictly smaller somewhere. Therefore min has strictly negative weighted log sum. By continuity (uniform positive floor), even increasing both v_i by sufficiently small positive amounts preserves joint crossing while individual Phi_i>0. New target: need not derive a positive deficit for any ONE physical profile; a joint physical deficit suffices. This is distinct from KCR16/17 disjunctive per-input partial solver coverage: JSF requires each full profile class-wide and switches at hierarchy depths, not among input-specific partial algorithms.

## 3. Exact genuinely three-way numerical example
Starting k=4, A h=2 (Sigma1/Pi2), B h=2 (Pi1/Sigma2), C h=3 (Sigma3/Pi3). Hypothetical (v,b,h) = A(3.092,.15,2), B(1.975,.5,2), C(1.155,.85,3). All individual and all pair subportfolios survive their full specified recurrence. At the terminal safe step j, A_(j+1)*min b is:
A j6 1.1724141780; B j6 1.0017909016; C j5 1.1367560531; AB j9 2.7078172695; AC j11 1.0989122600; BC j8 1.2593973981. Triple chooses CBBAAAAA at levels 4..11, e_j = 1.155, 1.145375, 1.1492764336, 1.1226538582, 1.0929647830, 1.0638948818, 1.0276022680, .9726289779. Exact Fraction checker below proves all signs. No claimed implementation, no actual forbidden crossing, no claim that pairs survive every other possible alternation-trading proof. This example is not a two-sided W_P construction.

## 4. Joint physical-deficit and query-shrinkage certificate
For ordinary SAT cards set h_i=1. Physical curve F_i(j)=b_i+(a_i-b_i)/(j-1). Let physical joint margin Delta=-sum weights log min_i F_i(j); choose i(j) minimizing F. Let omega_i be the sum of weights where chosen. For q_i<=a_i, coarse weighted oracle clock cap v_i<=a_i+beta_i (take that cap). Using section 2 and evaluating each stage with its physical winning index gives the unconditional necessity
    Delta <= sum_{j>=k} 2^(-(j-k)-1) log(1+ beta_i(j)/((j-1)*F_i(j)))
          <= max_i beta_i / ((k-1)*b_*).
Therefore no exact all-input cycle reducing all beta_i to zero can maintain positive joint Delta bounded away from zero with b_* bounded away from zero, even without a fixed SAT solver assumption. This bounds a joint margin rather than each D_i<=beta_i.

MARKED CONTRADICTION HYPOTHESIS P=NP: fix one uniform SAT decider time m^(p+o(1)), space m^(u+o(1)), p>=1. All-cheap selected-call replay uses no eager witnesses, and gives full f_i^p(j)=max(F_i(j),p beta_i) at j>=k, because its two-block endpoint verifier is transcript then universal selector followed by deterministic computation. Read query from authenticated snapshot in polylog access time; scratch <=time; no inherited scratch assumed. Joint necessity implies
    Delta <= sum_i omega_i log max(1,p beta_i/b_i).
In particular if Delta>0, max_i(p beta_i/b_i)>=exp(Delta). If beta_i^(t)<=rho^t beta_max(0) for all i and b_i>=b0>0, and Delta stays strictly positive, contradiction in <=max(0,ceil(log(p beta_max(0)/b0)/log(1/rho))) cycles, with zero beta handled as immediate. Unlike earlier scalar criterion, no individual D_i need be positive. This is a sufficient target, not a derivation of the cycle. Delta is dimensionless. If each a_i,b_i increases by at most eps_i,eta_i in a step, then Delta' >= Delta - sum_j weights [eps_i(j)/(j-1)+(1-1/(j-1))*eta_i(j)]/b0 using log(1+x)<=x. Negative changes can only help this upper perturbation bound. Each term charges the actual same-task transformations, including acquisition; bound needs fixed k, fixed profile identities and floor b0. No favorable coefficients assumed.

Single-profile two-sided audit: beta<=b, p>=1, v=max(a,q+beta), w=max(a,q+p beta), sigma=max(b,beta*u,beta). W_O=v+(k-2)b>=k-1 by one speedup; stronger switching gives v>=C_(k-1)(b). If a<C_(k-1)(b), then q+beta>=C_(k-1)(b), so W_P<k would require (p-1)beta < k-(k-1)b-C_(k-1)(b) <=2(1-b)/(k-1) (HMF-1). Also p beta>b is necessary from all-cheap switching. Thus ratio (1-b)/beta cannot diverge for fixed p and b>=b0. These constraints describe exclusion of hypothetical caps, not a lower bound on actual per-query solver running time. Serial solver substitution has actual simultaneous upper tuple (output exponent 0,max(a,mu),max(b,beta*u,beta)), mu=p-moment exponent; cumulative memory <=sum of time+space exponents. Do not combine with alternating verifier scratch or Williams 2025 space-only simulation.

## 5. Nested selected-solver checkpoint trade: dominance barrier
Under same marked hypothesis, for an ordinary SAT card use d-block FLMV verification of the selected deterministic solver's claimed result, starting universal to merge with invocation selector; complement opposite endpoint to support both polarities. Local endpoint base d+1 blocks. Let s=min(p,u) (simultaneous because a time-p algorithm cannot touch more than m^p bits). With explicit query snapshot and bit-local access, inner selected verifier cost exponent beta*(s+(p-s)/d). Outer j-d-1 checkpoint layers give complete bound
    F_nested(j,d)=max(b+(a-b)/(j-d), beta*(s+(p-s)/d)), 1<=d<=j-1.
This only charges selected solver, not all invocations. BUT for every d>=2 the exact all-deferred SAT semantics verifier already gives b+(a-b)/(j-2), at most the first term above. Indeed guessed transcript / universal selected invocation / existential YES witness (NO universal assignment merged) uses 3 blocks and no solver time. Therefore stacking selected-SAT-solver checkpoint layers cannot strictly improve over all-deferred verification for ordinary SAT cards, within this rule. d=1 is earlier all-cheap selected solver.
For mixed cards max fixed level h, all-deferred uses h+2 blocks and bound b+(a-b)/(j-h-1) for j>=h+2; hence d>=h+1 dominated, but d=2..h potentially useful. One must independently obtain simultaneous fixed-level (P_h,U_h) deterministic caps, not reuse (p,u) across PH. Repeated quasilinear reductions under P=NP give a time cap p^h with slack for fixed h, not common exponent. END marked hypothesis.

## 6. Scope, literature and next test
Original FLMV https://lance.fortnow.com/papers/files/tst.pdf: Thm 2.1 complementary hierarchy, Thm 3.1 bit-local SAT reduction, Lemma 4.1 alternation merge, Thm 5.4 explicit coNTIME and DTISP hypotheses and s^(c^k) term, Thm 7.11 proof/Cor 7.12 (printed premise reversed) simultaneous product. Williams https://people.csail.mit.edu/rrw/sat-journal-final.pdf Lemmas 2.6/2.7 and Thm 4.5 (published subpoly space; positive-space extension proved here via actual checkpoint formula, not quoted as published). DvM https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf Thm 7 transfer, randomized bounds need worst-case simultaneous resources and per-input error; random card deals or average-case success do not qualify. Williams 2025 https://arxiv.org/html/2502.17779v1 Remark 1.6 / Sec 5: multitape square-root SPACE theorem, not arbitrary random access or a simultaneous time guarantee.

All visibility regimes: public complete source and authenticated replay are allowed; truthful private hands/no peeking lack complete coverage (one hidden pin changes truth); paid peeking must be counted; lying/withholding cannot force an honest witness, verifier uses quantifiers not human cooperation; collusion cannot change chronology. Odd NOT ring x=y,y=z,z!=x pairwise feasible/joint false; hidden marked diagonal one changed opaque entry defeats unprobed exact verification; rock-paper-scissors has directed victories without decreasing scalar potential; local/global mismatch persists. No new native benchmarks. Next decisive test: construct from the fixed SAT solver two or three independent complete all-input near-critical physical profiles with distinct b, verify full actual source and weighted clock acquisition on bounded computations, then apply joint margin (and mixed h nested d=2..h only). First OPEN: existence of these class-wide controllers or a repeatable charged same-task cycle, not the arithmetic of the frontier. No P vs NP separation.

## 7. Reproduction (executed Python Fraction checks)
```python
from fractions import Fraction as F
from itertools import combinations, product
from random import Random
P=[(F('3.092'),F('.15'),2),(F('1.975'),F('.5'),2),(F('1.155'),F('.85'),3)]
def curve(p,j):
    v,b,h=p
    return b+(v-b)/(j-h)
def run(ps,ids,k):
    A=F(1);floor=min(ps[i][1] for i in ids);rows=[]
    for j in range(k,k+30):
        g,i=min((curve(ps[i],j),i) for i in ids)
        e=A*g;rows.append((j,i,e))
        if e<1:return 'cross',j,e,rows
        A*=e
        if A*floor>=1:return 'safe',j,A*floor,rows
    raise AssertionError('unresolved')
for size in (1,2,3):
    for ids in combinations(range(3),size):
        tag,j,val,rows=run(P,ids,4)
        assert tag==('cross' if size==3 else 'safe')
        if size==3:assert j==11 and F('0.9726')<val<F('0.9727')
        print(ids,tag,j,float(val))
rng=Random(20261201);checks=0
for _ in range(80):
    k=rng.randint(4,9)
    ps=[(F(rng.randint(100,700),100),F(rng.randint(5,95),100),rng.randint(1,3)) for i in range(3)]
    A=F(1);greedy=[]
    for j in range(k,k+5):
        e=A*min(curve(p,j) for p in ps);greedy.append(e);A*=e
    for seq in product(range(3),repeat=5):
        A=F(1)
        for step,i in enumerate(seq):
            e=A*curve(ps[i],k+step);assert greedy[step]<=e
            A*=e;checks+=1
assert checks==97200
print(checks)
```
97,200 exact greedy-vs-all-rotation comparisons, seven exact subportfolio outcomes; no discrepancies. Numerical tests prove arithmetic examples, not the existence of controllers.
