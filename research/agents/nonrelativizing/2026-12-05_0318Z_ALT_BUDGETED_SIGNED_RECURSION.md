# BSR-1: budgeted signed recursion with sublinear-space admission
2026-12-04 Pacific. Alternation Trading Audit. Scoped conditional simulation; P vs NP OPEN. Parent: SBG-1 e0d7dff825b2e574c65462fd2cc930a1af197f20; CSG-1 69225931d711a5b0c3fd0ad14096a27fb047e506 (no CM assumption imported). Read AGENTS, CURRENT_HANDOFF, routing. Synthesis GSC/IPC currently lacks actual source coverage; this supplies a possible cheaper signed rule interface, not coverage.

## Theorem
In the ordinary charged random-access TM model, assume fixed q>1, 0<beta<=1, 0<=delta<=q and the class inclusion NTISP[m,m^(beta+o(1))] subset coNTISP[m^(q+o(1)),m^(delta+o(1))], understood with fixed rational exponents/constructible slack. Require the inclusion for all relevant ordinary languages and simultaneous time and space; by complement also the reverse signed direction. No per-instance oracle. For deterministic computation with time H^t, workspace H^s and actual source length H^a, use r>=1 nested paid signed checkpoint banks (innermost first) then ell-1 uneliminated banks, ell>=1 fixed. All exponents admit subpolynomial overhead and strict margins. Let
D=max(q,delta/beta), g=min(1,beta D),
V_r=(1+g sum_{j=1}^{r-1} D^(-j)+D^(1-r))/q.
An exact optimal exponent envelope **within the following sufficient scheduling inequalities** is
E=max(q D^(r-1) max(a,s/beta), (t+(ell+r-1)s)/(ell-1+V_r)).
It suffices for either starting polarity ell-block alternating simulation. This is not a lower bound on arbitrary algorithms.
If Sigma_ell TIME[N] subset DTISP[N^(t+o(1)),N^(s+o(1))] too, use fixed virtual padding H=N^A with arbitrarily small a=1/A; a strict E<1 contradicts FLMV alternating hierarchy (Theorem 2.1). For ell=1 this is a necessary joint-inclusion exclusion, not a P=NP-alone theorem. All original input access is paid; H is hierarchy time scale, NOT original encoded N. Explicit QSAT transfer requires the local reduction in DvM, not just PH completeness.

## Proof
Let x_i>=0 be log_H fanout for r paid banks, with ell-1 outer free banks. Leaf duration exponent y=t-sum x_i>=0. At signed level i, pad the actual verifier input/time to H^m_i. The bank of full endpoint configurations costs b_i=s+x_i. Choose the input to a signed verifier as the original compact input plus the whole CURRENT bank (selected endpoints of preceding outer bank only), accessible by ordinary indexed bit access. A verifier picks a segment with log H bits and invokes the opposite-polarity inner simulation. Deterministic leaf relation is equality of a bounded replay endpoint; both signs possible. The existential-bank/universal-selector rule and its dual are exactly FLMV (1),(13),(16). Fix the bank before selection. Nonselected ancestors are not arguments of the signed verifier, but their retained storage is charged on the actual alternating path. Pad to make the full input and runtime <= H^m_i, and make incoming work space <= H^(beta m_i). The resulting signed subroutine has time H^(q m_i), retained bank plus new scratch space H^h_i with h_i=max(b_i,delta m_i); h_0=s. Padding is virtual, zero bits by address; use ordinary read-only input simulation with polylog index overhead, no physical full padding. No state copied for free: selected endpoints cost O(H^s polylog H) or are accessed locally. Checkpoint guessing paid along each branch. Fixed finite depth gives fixed uniform machines; not an efficient uniform machine finder.
The sufficient constraints are:
m_i>=max(a,b_i,h_(i-1)/beta), m_1>=y, m_i>=q m_(i-1) for i>1; q m_r<=E; free bank b_j<=E. For each i<r, next verifier requires m_(i+1)>=delta m_i/beta and >=b_i/beta. Thus m_i<=E/(q D^(r-i))=:M_i. Each i<r bank b_i<=min(M_i,beta M_(i+1))=g M_i; last bank <=M_r. Leaf <=M_1. Since m_1>=max(a,s/beta), floor E>=q D^(r-1) max(a,s/beta). Sum fanout capacity plus leaf capacity gives t+(ell+r-1)s<=E(ell-1+V_r). Conversely set m_i=M_i. All bank caps >=s by floor: beta M_1>=s and M_i nondecreasing. Choose x_i within respective caps minus s so sum x_i=max(0,t-M_1). This is feasible by second inequality and gives y in [0,M_1]. All constraints hold, as does q m_r=E. Dualize signs by closure of deterministic leaf under complement. Outer ell-1 checkpoint levels with alternating bank polarities merge the last selector with the signed inner simulation, yielding ell blocks. Round powers with strict slack. This establishes the claimed sufficient optimum, not necessity outside this envelope.

Virtual padding for contradiction: for L in Sigma_ell TIME[H(N)] form padded language on length H, in Sigma_ell TIME[length]. Apply hypothetical deterministic simulation to padded language, simulate on original compact input using virtual zeros and explicit length/position decoding. Resulting computation is ordinary random-access with polylog overhead, fixed A. Replay endpoints include head addresses. All signed transformations are on ordinary fixed verifier languages with padded query size H^m_i. The alternating output time H^(E+o(1)) contradicts opposite-polarity hierarchy for E<1. No physical original-input shrinkage is asserted.

## Numerical example and controls
q=11/10, beta=1/2, delta=1/5, r=6, ell=1, t=5/2, s=1/10, a=1/20. D=q, g=.55. V=3.3689582238489106, E=54918391/59683150=.9201657586772816 (strict slack .07983424). Blanket padding of every level to permit retaining a fully balanced bank replaces q by max(q,1/beta)=2; this loses all extra terminal gain. The asymmetric smaller inner banks preserve q without violating admission. If beta q>=1 and delta<=beta q, D=q,g=1, recover SBG. If q>=2 then V_r<=U_r(q)<=1, hence no extra terminal gain over classical higher-QSAT. Ordinary P=NP via SAT p gives q=p+o(1) with general time-based space upper bound, not favorable q, beta, delta. No arbitrary-p closure.

## Resources and barriers
Full input including CURRENT bank is charged in m_i. Retained bank and scratch peak h_i; per signed subroutine CM<=H^(q m_i+h_i+o(1)), ancestor banks add retained-space times runtime on each path. Entire alternating path T<=H^(E+o(1)), S<=H^(E+o(1)), CM<=H^(2E+o(1)); not deterministic solver caps. No CM lower bound, proof acquisition, strategy output, or unrestricted circuit bound. RAM bit operations and address widths polylog H; no free unbounded words. No hidden acquisition: class inclusion is the explicit premise, guess cost charged; proof of a constructive uniform compiler from SAT code not provided. Square-root-space simulation [5] is space only, not same-time guarantee. Equality test [3]: choose PSPACE-complete Boolean A and its multilinear extension, both polynomial-time oracle worlds collapse since extension evaluable in PSPACE. Checkpoint algebra uses only deterministic replay, complement and resource inequalities, so survives oracle replay IF corresponding signed inclusion and charged register conventions are provided. Does not establish that quantitative premise in either oracle world. Under standard algebrization asymmetric definition, no barrier bypass demonstrated. Missing ordinary-specific lemma: from one fixed polynomial SAT solver (arbitrary p), establish a sufficiently cheap opposite-polarity simulator for these bounded-space checkpoint validators with simultaneous small output scratch and all-input coverage, or a source-dependent reduction avoiding the general validator. Need independently justified syntax/Boolean structural gain, not mere gate arity or arithmetization.

## Reproducibility
Executed exact Fraction checker: 79,488 feasible profile reconstructions, zero assertion failures. This verifies arithmetic and schedule feasibility, not full RAM interpreter or actual solver. Checker source below (equivalent to executed file).
```python
from fractions import Fraction as F
from itertools import product
def optimum(t,s,a,q,beta,delta,r,ell=1):
    D=max(q,delta/beta); g=min(F(1),beta*D)
    U=(1+g*sum((D**(-j) for j in range(1,r)),F(0))+D**(1-r))/q
    E=max(q*D**(r-1)*max(a,s/beta),(t+(ell+r-1)*s)/(ell-1+U))
    m=[E/(q*D**(r-1-i)) for i in range(r)]
    cap=[min(m[i],beta*m[i+1])-s for i in range(r-1)]+[m[-1]-s]+[E-s]*(ell-1)
    rem=max(F(0),t-m[0]); x=[]
    for c in cap:
        assert c>=0
        v=min(rem,c); x.append(v); rem-=v
    assert rem==0
    y=t-sum(x); assert 0<=y<=m[0]
    h=s
    for i in range(r):
        assert m[i]>=max(a,s+x[i],h/beta,y if i==0 else q*m[i-1])
        h=max(s+x[i],delta*m[i]); assert h<=q*m[i]
    assert all(s+v<=E for v in x[r:]) and q*m[-1]==E
    return E,U
count=0
for q,beta,delta,r,ell,t,s,a in product(map(F,['1.1','1.25','1.5','2','3']),map(F,['0.25','0.5','0.8','1']),map(F,['0','0.2','0.6','1','1.5']),range(1,9),range(1,5),map(F,['1','2.5','5']),map(F,['0','0.1','0.5']),map(F,['0','0.05','0.2'])):
    if delta>q: continue
    E,U=optimum(t,s,a,q,beta,delta,r,ell)
    if beta*q>=1 and delta<=beta*q:
        u=F(1)
        for _ in range(r):u=(1+u)/q
        assert U==u
    if q>=2: assert U<=1
    count+=1
print('exact feasible reconstructions:',count)
E,U=optimum(F('2.5'),F('0.1'),F('0.05'),F('1.1'),F('0.5'),F('0.2'),6)
print('example:',E,float(E),'margin',float(1-E),'U',float(U))
```

## Primary sources
1. FLMV, Time-Space Lower Bounds for Satisfiability, JACM 2005, https://lance.fortnow.com/papers/files/tst.pdf . Visually checked Lemmas 5.3/7.1, Corollary 5.8, Thm 7.11/Cor 7.12. In particular 7.1 requires actual base-space eligibility and recursion (29); 1/q floor arises from balanced checkpoint banks, not a requirement for all possible schedules. Deterministic FLMV at c=6/5 gives d<23/45, strict slack 1/90 at d=.5. Higher class c+(ell-1)d<ell.
2. Diehl/van Melkebeek, https://doi.org/10.4230/DagSemProc.06111.20 and https://doi.org/10.1137/050642228 . Recovered full Dagstuhl PDF via publisher link after initial path failed; Theorem 7, printed pp. 8–9 visually checked. QSAT_l uses l alternating blocks starting existential, quasi-linear indexed reduction, auxiliary variables have the correct terminal polarity, bit generation polylog time and log space, no full materialization. Deterministic t,s frontier transfers with strict slack. No new randomized frontier claimed.
3. Aaronson/Wigderson, https://www.scottaaronson.com/papers/alg.pdf Theorem 5.1 visually checked.
4. Buss/Williams, https://doi.org/10.1007/s00037-015-0104-9 . Author primary summary confirms 2cos(pi/7) ceiling scoped to stated rules, subpolynomial space.
5. Williams, https://doi.org/10.1145/3717823.3718225 . Primary abstract; not simultaneous time-space simulation.
Receiving reviewer: FLMV Resource Compiler (check source access and per-layer admission), CLOCK (virtual padding and exact same-input time hierarchy), Synthesis (integrate only if cheap restricted complement premise independently established). No role/schedule/release change. No ETH/SETH, no actual forbidden entry.
