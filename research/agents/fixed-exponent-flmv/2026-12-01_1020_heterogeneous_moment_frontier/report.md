# HMF-1: heterogeneous query moments and a closed-form selective frontier
2026-12-01 10:20 Pacific | fixed-exponent FLMV lane | PROVED WITH SCOPE / CONDITIONAL on a fixed solver where marked. P vs NP OPEN.

Intake: AGENTS.md (blob 1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md, DQC-1 report (blob 95b60553e2d8d7871ae673a48922d9e1b02c64d6), recent #328 THC-1, CSC-1, SPL-1, CPR/PLC, GCF and other peer entries. Independent literature audit: FLMV 2005 https://lance.fortnow.com/papers/files/tst.pdf (2.1, 3.1, 4.1, 5.4, 7.11 proof/Cor 7.12); Williams 2006 https://people.csail.mit.edu/rrw/sat-journal-final.pdf (2.6/4.5, subpoly published scope); DvM https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf (Thm 7 bit-local transfer; fresh one-way randomness and simultaneous worst-case resources); Williams 2025 https://arxiv.org/abs/2502.17779 (multitape space-only, no matching time guarantee). No new native benchmark execution or all-eight independent reconstruction. No shared edits, registry intake requested from coordinator.

## 1. Exact hybrid transcript and moment optimization
Scope: for every language in Sigma_kTIME[n], an exact uniform deterministic ordinary SAT-oracle controller exists with the SAME polynomial exponent caps a,b,beta,mu, 0<b<1, beta<=b<=a, physical time N^(a+o(1)), serialized workspace N^(b+o(1)), explicit query length <=N^(beta+o(1)). Charge all input access, query edits, acquisition, communication, addressing, retained state; each physical tick changes polylog bits. Source reductions/virtual inputs require quasilinear bit-local access. For fixed p>=1 define the p-moment cap sum_i (1+m_i)^p <= N^(mu+o(1)) over true runs on every input (or use YES-only moment). This is an accounting quantity, not a runtime lower bound on the solver.

MARKED P=NP contradiction hypothesis: fix a single uniform SAT decider with time m^(p+o(1)) and space m^(u+o(1)); no common PH exponent. The following simulation is also valid for any available exact decider with the stated cap, without assuming more than its existence.

Choose query threshold N^alpha, 0<=alpha<=beta. Replay claimed answers, eagerly guess/check SAT witnesses only for long claimed YES queries. Universally select one invocation: short queries checked by running the fixed solver, long NO checked against universally chosen assignments, long YES already checked. Exact replay/endpoint checks mandatory in all branches; invalid selector vacuous only after those checks. Malformed queries rejected according to oracle convention; check syntax at selected card or eager witness. If a false replay passes local checks, its first wrong answer is challenged and rejected (or fails eager verification). True replay has all witnesses and passes. Both endpoint equality and inequality admit Sigma_2 and, by complementing opposite endpoint, Pi_2. No assumption of honesty or witness acquisition by a deterministic player.

Use weighted clock U=T+sum_{long true YES}(1+m_i) with cap N^(v+o(1)); v<=max(a,mu-(p-1)alpha). Clock delay after each qualifying response, exact countdown serialized in O(log N); truncate global physical/weighted clocks at caps, absorbing fail/overflow, preserve true root execution. In local interval length L, all invoked long YES witnesses cost O(L+S) (at most one final crossing invocation, size <=S; starting mid-delay needs no new witness). Persistent snapshots on exact balanced trees by path copying per physical edit, no free hashes, take soft-O(S+L) bits/time; selected short solver adds N^(p alpha+o(1)) time and at most that much space, or N^(u alpha+o(1)) if its actual bound is used. Do not retain scratch in a checkpoint. Artificial start states checked syntactically; clocked deterministic transition relation total on them, so no reliance on cap holding for arbitrary unclocked states. Every earlier invocation on full root chain checked even when later overflow occurs.

With j-2 checkpoint layers, choose B=N^((v-b)/(j-1)); branch time soft-O(BS+U/B^(j-2)+N^(p alpha+o(1))) gives
f_j(alpha)=max(p alpha, b+(max(a,mu-(p-1)alpha)-b)/(j-1)).
At alpha=beta choose cutoff equal to actual declared max query size (including subpoly slack), no long query; all-cheap f=max(p beta,b+(a-b)/(j-1)). For j>=2 write F=b+(a-b)/(j-1). Optimizing the proved upper envelope yields
  g_j=max(F,min(p beta, p*(mu+(j-2)b)/(jp-1))).
Proof: max of F, increasing p alpha and decreasing [mu+(j-2)b-(p-1)alpha]/(j-1); balance at alpha*=(mu+(j-2)b)/(jp-1). If balance lies above beta, all-cheap endpoint achieves max(F,p beta), otherwise interior balance or F floor, taking min with all-cheap. Fixed rational exponents plus arbitrarily small slack suffice for strict crossings. These are complete verifier choices, not independent resource minima. Branch writable space <=branch time; original controller workspace b retained separately. Decision output 1 bit; branch communication for explicit in-band replay/certificates <=branch time, cumulative writable bits <=time squared, original controller CM<=N^(a+b+o(1)); no distributed free inputs. Serial deterministic substitution (distinct complete profile) has time <=N^(max(a,mu)+o(1)), space <=N^(max(b,beta*u,beta)+o(1)), cumulative memory <=product. The bound u is NOT imported into alternating scratch minima.

Generalize to mixed cards through level h: every response-correctness predicate padded to Pi_h except critical Sigma_h polarity (YES Sigma_h / NO Pi_h). For long critical responses eagerly store first existential block; selected short critical response use exact fixed-h deterministic evaluator exponent P_h. Others checked by Pi_h predicate. Thus base Sigma_(h+1) and Pi_(h+1), with same moment optimization replacing j by j-h+1, p by P_h and mu by critical P_h-moment. Under P=NP fixed h, repeated quasilinear reductions yield conservative P_h=p^h (with slack), not a common exponent over h. P_h is only a time cap, no asserted simultaneous u for h>1. A/B asymmetric max h=2, Sigma3/Pi3 h=3, shift accordingly. DQC all-deferred h+2 and SPL eager selective h+1 are separate methods. END marked hypothesis.

## 2. Switching audit
Class-wide source hypothesis required; no inference from one controller on one benchmark. For each j>=k, complete verifier coefficient g_j (or min with other independently complete verifiers). With A_k=1, e_j=A_j g_j, A_(j+1)=A_j e_j, stop at first e_j<1. Complement inner j-block suffix, merge adjacent same-polarity block; pad only while e_j>=1, virtual padded input bit-local. Inductively Sigma_jTIME[N] subset Sigma_kTIME[N^(A_j+o(1))] subset Pi_jTIME[N^(e_j+o(1))]. Fixed finite strict crossing absorbs all subpoly errors, contradicts FLMV 2.1. Negative weighted log sum of g_{k+i} ensures finite crossing by log A doubling, since 0<b<=g_j<=constant. If A_{j+1}b>=1 all later stages of the specified recurrence survive. FLMV 7.11 printed reversed premise; proof/Cor 7.12 give noninclusion for tau+(k-1)sigma<k. FLMV 5.4 has separate space and coNTIME hypotheses; no free trade from p alone.

## 3. New quantitative narrow-region theorem
Unconditional numerical property of C_r(b) defined by E log(b+(C-b)/(r+I))=0 with Pr(I=i)=2^(-i-1), E I=1, Var I=2. Set H=1/E[1/(r+I)]. At C=b+(1-b)H, E f=1 so Jensen E log f<=0. At C=b+(1-b)(r+1), weighted arithmetic-geometric inequality log(b+(1-b)x)>=(1-b)log x and concavity of log give E log f>0. Also root strictly above b+(1-b)r. Identity 1/(r+I)=1/(r+1)-(I-1)/(r+1)^2+(I-1)^2/((r+1)^2(r+I)) gives H>=r+1-2/r. Therefore for B_k=k-(k-1)b and r=k-1:
  0<B_k-C_r(b)<=2(1-b)/(k-1).
This upper bound is uniform in b in (0,1).

MARKED fixed SAT solver hypothesis again. If a<C_r(b), all-cheap verifier implies p beta>b (otherwise f_j=F and strict weighted log crossing). At alpha=b/p (when beta>alpha), selected solver floor b, so moment cap must satisfy
  mu >= C_r(b)+(p-1)b/p.
Otherwise v=max(a,mu-(p-1)b/p)<C_r(b), and switching crosses. Applies to cap on true YES moment alone. No assertion actual runtime >= moment; m^p may overestimate actual time. For the proposed W_P certificate using tau=max(a,q+p beta) and sigma=max(b,beta,beta*u), mu=q+p beta is a valid cap. W_P<k would imply mu<B_k. Thus necessary conditions for any old algebraic candidate with a<C_r(b), before invoking direct FLMV, include
  (p-1)b/p < 2(1-b)/(k-1).
For p>1, fixed b>=b0>0, this rules out the old proposed charge-cap region for all sufficiently large k. This does not prohibit actual faster solver runs with large accounting moment, nor does it supply a controller. At p=1 use all-cheap since beta<=b. Ratio (1-b)/beta < p(1-b)/b <= p(1-b0)/b0, so divergent ratio incompatible with positive deficit under this same fixed p and full-source contract.

Cyclic implication: if successive full-source exact transformations keep b_j>=b0 and D_j>0, with beta_j<=rho^j beta_0, 0<rho<1, then by J=max(0,ceil(log(p beta_0/b0)/log(1/rho))) all-cheap contradiction. This is a finite stopping certificate, NOT a proof such a cycle or positive initial deficit exists. Unconditional oracle frontier also requires D_j<=beta_j (q<=a), so cumulative deficit loss must be at least D_0 in the infinite contraction limit. Acquisition, communication, malformed states, and clocks must preserve the same task; strategy victories or cyclic dominance do not imply this. END hypothesis.

## 4. Exact example and tests
Hypothetical k=12, b=4/5, a=63/20, beta=3/5, p=2, u<=4/3, weighted v=13/4, moment mu=69/20. Heterogeneous traffic counts N^3.05 at size N^.2 and N^2.25 at size N^.6 fit stated maxima at exponent level (not an actual controller). Short cutoff alpha=.4 makes long YES moment <=N^3.05, so v_alpha=a, selected time exponent b. Old combined named methods (weighted, DQC deferred, all-cheap worst query, deterministic moment substitution checkpoint) survive through j=16 with A_17*b>1, proving no later crossing for that recurrence. New mixed g_j crosses at j=15, e=650778904258924127/654867333120000000<1. Old W_O using coarse q+beta and W_P are not crossed; actual source coverage absent. 7020 exact rational optimizer checks executed, plus exact recurrence. This is an incremental closed-form moment extension of prior THC-1 timeout classifier, not a claimed new general SAT runtime lower bound.

Reproduction (Python 3):
```python
from fractions import Fraction as F
from itertools import product
def f(a,b,m,p,beta,j):
    return max(b+(a-b)/(j-1),min(p*beta,p*(m+(j-2)*b)/(j*p-1)))
def raw(x,a,b,m,p,beta,j):
    if x==beta:return max(p*x,b+(a-b)/(j-1))
    return max(p*x,b+(max(a,m-(p-1)*x)-b)/(j-1))
checks=0
for j,b,a,p,beta,m in product(range(2,15),[F(1,5),F(1,2),F(4,5)],[F(1),F(2),F(4)],[F(1),F(3,2),F(2),F(5),F(20)],[F(0),F(1,10),F(1,2),F(4,5)],[F(0),F(1),F(3),F(8)]):
    if beta>b:continue
    pts={F(0),beta,(m+(j-2)*b)/(j*p-1),(b+(a-b)/(j-1))/p}
    if p>1:pts.add((m-a)/(p-1))
    assert f(a,b,m,p,beta,j)==min(raw(x,a,b,m,p,beta,j) for x in pts if 0<=x<=beta)
    checks+=1
assert checks==7020
k=12;b=F(4,5);a=F(63,20);v=F(13,4);mu=F(69,20);p=F(2);beta=F(3,5)
old=lambda j:min(b+(v-b)/(j-1),b+(a-b)/(j-2),max(p*beta,b+(a-b)/(j-1)),b+(mu-b)/j)
new=lambda j:min(old(j),f(a,b,mu,p,beta,j))
def audit(g):
    A=F(1)
    for j in range(k,k+100):
        e=A*g(j)
        if e<1:return ('cross',j,e)
        A*=e
        if A*b>=1:return ('safe',j,A*b)
    raise AssertionError
assert audit(old)[:2]==('safe',16)
assert audit(new)==('cross',15,F(650778904258924127,654867333120000000))
print(checks,audit(old),audit(new))
```

## 5. Adversarial limitations and first OPEN
Public transcript exact if all information accessible independently. Private/no-peek equality unit-pin SAT hands differ on one hidden bit with identical ledger; bounded paid probing on all-equal hands requires every untrusted bit, as in DQC/BPC; randomized uniform deals do not give worst-case guarantees, DvM requires specified randomness model. Lies/withholding cannot ensure honest participant supplies a witness; verifier uses existential quantification, not deterministic acquisition. Odd NOT ring pairwise feasible/joint impossible; hidden marked diagonal requires linear black-box probes in number of opaque entries; rock-paper-scissors cycle does not imply scalar decrease. Collusion does not repair future-dependent choices. No new Kannan common exponent from fixed SAT p; encoding of higher-level games and strategy descriptions carries language-dependent overhead. CSC-1 self-financed cycle requires actual shrinking same-task controllers; no such universal construction here. Next: use GCF-1/CPR-1 as clocked classifiers and measure true critical affirmative length moments on actual bounded-computation checkpoints, including malformed-state clock handling and complete source coverage; derive initial D from fixed SAT solver or a nonblack-box alternative. No actual simultaneous FLMV/DvM crossing; only hypothetical exclusions. P vs NP OPEN.
