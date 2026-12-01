# Mixed oracle/deterministic switching and the thin direct-FLMV strip
2026-12-01 Pacific. P vs NP OPEN. Status: PROJECT PROVED WITH SCOPE, independent review requested. No new actual compiler; no public proof release.

## Intake
Read AGENTS.md (blob 1f921b4e), research/coordination/CURRENT_HANDOFF.md, registry RLB-004-FOCE and RLB-004-ITL (blob 7ec744c5 at intake), including the independent 23:57 weighted-clock audit. FOCE/ITL already contain oracle switching and an infinite frontier; the new results here are the harmonic/geometric bracket on the shifted strip, the joint oracle+deterministic switching example for a single hypothetical controller, and the fixed-exponent slack inequality. Sources: FLMV 2005 https://lance.fortnow.com/papers/files/tst.pdf (Theorems 2.1,3.1,5.4,7.11, Lemma 4.1); Williams 2006 https://people.csail.mit.edu/rrw/sat-journal-final.pdf (Lemma 2.6, Lemma 2.7, Cor.2.9, Thm4.5); Williams 2025 https://eccc.weizmann.ac.il/report/2025/017/ (space-only, multitape, not simultaneous time). Visually checked FLMV p27 and Williams pp13,26. FLMV Thm7.11 printed hypothesis is reversed; proof and Cor7.12 establish intended implication. Use class-level statements or DvM Thm7 matched quasilinear bit-local quantified reduction (https://pages.cs.wisc.edu/~sfdiehl/060517.pdf), not arbitrary NP-hard encodings.

## 1. Weighted explicit SAT oracle audit
Fixed k>=2; exact uniform controller for all Sigma_kTIME[n] languages (or tight complete QSAT_k transfer), explicit ordinary CNF query tape of length <= serialized workspace S, matched random-access model, read-only input; polynomial, constructible clocks and charged decoding. T0 includes at least Q unit invocations. Define U=T0+sum_i(1+M_i); S includes complete writable configuration, including query tape. Caps U=N^(v+o(1)), S=N^(h+o(1)), T0=N^(a0+o(1)), v>=h, a0>=h (space normalization or charge initialization), h<1 for nontrivial crossings. All caps are simultaneous upper bounds. With local work exponent a, count q and max length beta, v=max(a,q+beta), a0=max(a,q), h=max(b,beta); use true moment if available.

Totalize transition semantics for every hypothetical well-formed checkpoint, trap malformed or out-of-budget transitions, include clocks and pending-query delay in serialization, canonicalize terminal decision, pad with absorbing steps. Expand each oracle action by charge M_i+1 deterministic waiting ticks before its atomic oracle-answer transition. On a clock segment of length L, all except possibly the initial crossing query have their entire waiting charge inside the segment; first pending query costs <=S extra. Enforce consistent pending-query counters and lengths or trap; no unclocked or unbounded fake replay. Thus a segment can be verified in soft-O(L+S) with two blocks: existentially guess oracle answers and positive SAT witnesses, replay and compare endpoint, validate all positive witnesses, retain query snapshots (total length O(L+S)); universally challenge a claimed NO by index and assignment. Assignment checking quasilinear in explicit query encoding including variable identifiers, malformed queries have answer NO. Correctness of every answer implies unique actual endpoint; nonreachability has a Sigma2 certificate via a different actual endpoint. Complement gives both polarities. For unweighted clocks a three-block terminal guesses only answer bits, universally selects query and candidate assignment, existentially supplies positive witness if selected answer is YES; replay chosen query costs soft-O(L+S), no need to store all query strings. Add j-2 (weighted) or j-3 (unweighted) checkpoint layers using alternating reach/nonreach. Existential bank/universal chosen index merges with Pi terminal; universal bank/existential index merges with Sigma nonreach. All malformed banks handled in corresponding polarity. Optimize b checkpoints with b*S balanced against U/b^(j-2) (or T0/b^(j-3)). Recover prior FOCE:
f_O(j)=(v+(j-2)h)/(j-1), j>=2;
f_B(j)=(a0+(j-3)h)/(j-2), j>=3.
Strict f<1 excludes the class inclusion. Transfer only through chargeable bit-local quasilinear reductions; for arbitrary encoded QSAT reductions no such guarantee. For padding each fixed j and exponent use virtual padded source, actual prior configuration length charged. No oracle evaluation cost is used in these statements, and the bound still constrains solver-specific controller code.

## 2. Mixed switching theorem
Contradiction hypothesis only: P=NP supplies one fixed SAT algorithm with finite p,u, p>=1, space normalized as needed. Replacing every SAT call by that algorithm yields complete simultaneous tau=max(a,q+beta*p), sigma=max(b,beta,beta*u). Queries stored and random access simulated with charged polylogs. Define f_D(j)=(tau+(j-1)sigma)/j, j>=k. Each of f_O, f_B and f_D is a complementary simulation exponent for the *same* source class when applied to a padded time bound; no combining independent time/space minima. For j>=k use f_j=min(all applicable O,B,D profiles), A_k=1, e_j=A_j*f_j, A_(j+1)=A_j^2*f_j. Williams Lemma2.6 removes alternations using previous switches (stop at first strict crossing); any e_j<1 violates complementary hierarchy, fixed j independent of N. G=sum_{i>=0}2^(-i-1)log f_(k+i). If G<0 finite crossing follows by log recurrence; for positive nonincreasing f, a finite crossing also implies G<0 (e_(j+1)=e_j^2*f_(j+1)/f_j). Thus necessary G>=0. Multiple complete profiles can enter this minimum, including ordinary and oracle variants.

Exact hypothetical example: k=12, a=a0=v=127/40=3.175, b=h=4/5, q=2973/1000, beta=101/500, p=u=2. Thus tau=3377/1000, sigma=h. B is never better than O because a0=v and v>h. O-alone and D-alone have certified no crossing at ANY depth of this recurrence: after processing level 24, A_O*h>1.00374042269, and after level 23, A_D*h>1.03378456688, using downward rational rounding. Since future f>=h, these certify no future crossing. Mixed uses D at 12 and O thereafter; e12=1.01475, e13=1.0126359375, e14=1.00978741208, e15=1.00613012156, e16=1.00049078737, e17=0.99064559034<1. Exact Fraction comparison verified. This is an exclusion of the pair of hypothetical caps and p,u, not evidence any actual controller exists. Earlier a=2 trial invalid as a full unit-clock exponent (q>a); correcting a0 and including B matters: for that trial O+B already crosses, so it is NOT the example.

## 3. New rigorous thin-strip bound
For b in [0,1), delta=1-b, r>=1, let I have P(I=i)=2^(-i-1). E I=1, Var I=2. Let C_r(b) be the unique positive root in v>=1 of E log[b+(v-b)/(r+I)]=0. Write H_r=(E[1/(r+I)])^(-1) and L_r=exp(E log(r+I)). Jensen log <= log E yields C_r>=b+delta H_r. Concavity log on mixture b*1+delta*(v-b)/(delta*(r+I)) yields C_r<=b+delta L_r. Strict L_r<r+1 by Jensen. With mu=r+1, X=r+I, identity 1/X=1/mu-(X-mu)/mu^2+(X-mu)^2/(mu^2 X) yields E1/X<=1/mu+2/(mu^2 r), hence H_r>=mu-2/r. Therefore
0 < [b+delta(r+1)]-C_r(b) <= 2delta/r.
This is a uniform explicit upper bound on the width of the surviving direct deterministic FLMV strip after inductive weighted-oracle screening, not just a first-order heuristic. Fixed b, Taylor expansion using geometric moments gives C_r(b)=r(1-b)+1-(1-b^2)/r+O(r^-2). For k=r+1, assume beta<=b, h=b, and the local a<C_(k-1)(b); oracle induction then requires q+beta=v>=C_(k-1)(b). Direct deterministic FLMV floor D=b+k*delta. The query-time term bounds the largest p that can be excluded by the direct W_P<k test:
p_required <= 1+(D-v)/beta <= 1+2(1-b)/((k-1)*beta).
If D-v<=0 the direct test excludes nothing for p>=1. Thus in this local-work regime beta=1/sqrt(k) or beta=1/k cannot force unbounded p via DIRECT FLMV after oracle induction. Need (1-b)/(k*beta) unbounded, or stronger deterministic/mixed induction. This is not a no-go for those beta choices under mixed switching. At b=.8, k=12, C_11~3.174831378, D=3.2, C_12~3.376512971; k100 strip ~.00350717, k1000 ~.000359029. Root values approximate; theorem exact.

## 4. Fixed exponent inequality from mixed slack
Let G_O>=0 be the pure weighted oracle potential, s=h=b (beta*max(1,u)<=b) and a<=v=q+beta, so tau=v+d, d=beta(p-1). Since G_mix<=G_O + (1/2)*min(0,log(f_D(k)/f_O(k))), necessary G_mix>=0 implies f_D(k)>=f_O(k)*exp(-2G_O). Hence
beta(p-1) >= (v-b)/(k-1) - k*f_O(k)*(1-exp(-2G_O)).
At exact oracle frontier G_O=0, no strictly better deterministic switch at even one level is permitted. For fixed b<1, v=C_(k-1)(b)+o(1), derivative G_O'=E[1/(b(r+I)+v-b)]=O(1/k); G_O=o(1/k) and v-b~k(1-b), so p >= 1+(1-b-o(1))/beta. This restores divergence with beta->0 IF such nearly optimal all-input controllers can be acquired from P=NP. The inequality is a necessary condition, not an existence theorem. More generally for true heterogeneous query clock J(r)=limsup_N log_N max_x sum_i(1+M_i)^r, convexity via Holder, monotonicity and J(p)-J(1)<=(p-1)*beta; bounds apply using tau=max(a,J(p)), v=max(a,J(1)), still charge maximum live SAT workspace. A rare large query can make beta loose; compute actual moments, not independent minima.

## 5. Red team / first OPEN
P=NP only gives fixed p,u for SAT/NTIME linear via FLMV 3.1; Lemma4.1 conventional PH collapse exponent grows p^k. No near-frontier all-input controller derived. Williams2025 gives SPACE[soft-O(sqrt T)] not simultaneous T, and unrestricted RAM transfer lacks same-time guarantee. No free use of it, no ETH/SETH, no FP=#P. No semantic optimizer acquisition guarantee for the near-frontier query profile. Fresh explicit query writing and invocation costs must be charged; using q>>a as full unit-clock time is invalid. Next decisive test: construct exact adaptive compressed transcript/strategy compiler approaching C_(k-1)(b) within o(1) time exponent, beta->0, with simultaneous b<1, or prove a scope-specific lower bound on acquisition or excess slack. Consider fixed k and arbitrarily small constant beta: also sufficient if uniform per-beta controllers with fixed margin are derived (each beta fixed before N grows), but no such family known. No native replay or runtime traces. All numerical results test profiles only.

## Reproducible Python 3 checker (executed exact Fraction arithmetic)
```python
from fractions import Fraction as F
k=12
b=F(4,5); v=F(127,40); tau=F(3377,1000)
q=F(2973,1000); beta=F(101,500); a=v; p=u=2
assert v==q+beta and tau==q+p*beta and u*beta<=b
O=lambda j:b+(v-b)/(j-1)
B=lambda j:b+(a-b)/(j-2)
D=lambda j:b+(tau-b)/j
scale=10**12
for name,f in [('O',O),('D',D)]:
    A=F(1)
    for j in range(k,60):
        assert A*f(j)>=1
        A=F((A*A*f(j)*scale).__floor__(),scale)
        if A*b>=1:
            print(name,'noncross certificate',j,float(A*b));break
    else: raise AssertionError('uncertified')
A=F(1)
for j in range(k,30):
    assert B(j)>=O(j)
    e=A*min(O(j),D(j))
    print(j,float(e))
    if e<1:
        assert j==17
        print('exact',e); break
    A*=e
else: raise AssertionError('no crossing')
```
