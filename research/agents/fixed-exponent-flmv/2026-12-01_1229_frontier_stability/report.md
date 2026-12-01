# JFS-2: quantitative joint frontier stability and rotation obstruction
2026-12-01 12:29 Pacific | fixed-exponent FLMV | PROVED WITH SCOPE / EXECUTED / OPEN. P vs NP OPEN.

Intake: AGENTS.md (1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md, JSF-1, HMF-1, recent #328 entries including CTC-2, CQP-1, FPS-1/CBG-1, FSP-1/WOP-1, DPT20, CRC-1, CAC18 and recent portfolio certificates. Full eight-track independent reconstruction and external reviewer intake not completed. No other agents, shared files or public proof modified. Request registry intake by coordinator.

## 1. Computational contract
Fix k>h>=1. Each of finitely many profiles must be an independently available uniform exact controller on ALL inputs for EVERY language in the SAME Sigma_kTIME[n] class, not a different local game. Explicit ordinary fixed-level QSAT cards of max level h_i<k, serialized workspace S_i=N^(b_i+o(1)), 0<b_i<1, max encoded card length N^(beta_i+o(1)) with beta_i<=b_i, physical time N^(a_i+o(1)), charged weighted clock U_i=N^(v_i+o(1)), v_i>=max(a_i,b_i). Clock includes critical first-block witness length (or all invocation lengths conservatively). Every tick changes at most polylog bits; no free read, hash, advice, remote storage or virtual tape. All input access, acquisition, edits, communication and decoding charged. Standard log-cost random access; bit-local source and padding access required.

Reconstruct JSF-1 independently: for either endpoint equality or inequality, existentially commit a complete local replay and first-block witnesses for every critical claimed answer whose correctness has Sigma_h polarity; universal selection of one invocation verifies its remaining Pi_(h-1) or other Pi_h correctness predicate. Malformed query uses total oracle convention; invalid selectors are vacuous ONLY after mandatory syntax/replay/end checks. Every non-oracle step replayed exactly. First erroneous oracle answer on any false replay fails the selected check. True replay has committed witnesses. Complementing opposite endpoint gives both polarities. Charge exact persistent snapshots by path copying per bit edit, no hashes; pending delay counters serialized, caps enforced on every artificial start (absorbing overflow/fail). Delay after charged response: a local interval of length L can contain at most one last partially charged invocation, extra O(S) bits; starting mid-delay does not create another invocation. This is alternating verification, not deterministic witness acquisition. Local branch cost O~(L+S); local space <= branch time. At each of j-h_i-1 additional checkpoint layers, guess B complete configurations and select a subinterval; both polarities of child predicate let selection merge into child first block. Balanced B=N^((v_i-b_i)/(j-h_i)) gives complete Pi_j verifier
    f_i(j)=b_i+(v_i-b_i)/(j-h_i), j>=k.
Complementary hierarchy switching (FLMV 2.1, Williams 2.6/2.7): choose g_j=min_i f_i(j), A_k=1, e_j=A_j g_j, A_(j+1)=A_j e_j. While e_j>=1, merge equal-polarity adjoining quantifiers on suffix and pad using charged bit-local access. First strict e_j<1 contradicts complementary hierarchy; fixed finite depth absorbs slack. Therefore for bounded positive nonincreasing g_j:
    Phi=E log g_(k+I)>=0, Pr(I=i)=2^(-i-1).
Indeed log A_(k+t)=2^t sum_{i<t}2^(-i-1)log g_(k+i), and log e_(k+t)=2^t Phi + log g_(k+t)-E log g_(k+t+I). The latter correction is nonnegative bounded. Negative Phi iff finite crossing for this recurrence. Branch time/space jointly <=N^(e_j+o(1)), cumulative memory <=N^(2e_j+o(1)), in-band transcript communication <=branch time; source controller physical CM <=N^(a_i+b_i+o(1)) EXCLUDING oracle computation. These are alternating verifiers, not deterministic time/space profiles.

## 2. Quantitative same-shift stability theorem (unconditional)
Let r=k-h>=1 and 0<b_1<b_2<1. Define C_r(b) by E log F_b(I)=0 with F_b(t)=b+(C_r(b)-b)/(r+t). Let Delta_b=b_2-b_1. Roots unique and lie strictly between b+r(1-b) and b+(r+1)(1-b). Lower endpoint gives F(0)=1, F(t)<1 for t>0. Upper endpoint gives F(t)=b+(1-b)(r+1)/(r+t); weighted AM-GM then strict Jensen E log(r+I)<log(r+1) makes E log F>0. Differentiation is justified by geometric tails on compact b intervals. Set A=C_r(b)+(r-1)b>r. Then
    C'_r(b)=-(r-1+theta(b)),
    theta(b)= E[I/(A+bI)] / E[1/(A+bI)].
Negative covariance of I and decreasing reciprocal gives theta<1. Size-biased I distribution has mean E[I^2]/E[I]=3. Jensen for reciprocal gives E[I/(A+bI)]>=1/(A+3b), denominator <=1/A. Thus
    r/(r+3)<=theta(b)<1.
Writing theta_bar=mean of theta over [b1,b2], direct subtraction gives
    F_b2(t)-F_b1(t)=Delta_b*(t-theta_bar)/(r+t).
Hence the critical high-space profile is better ONLY at the initial level t=0; the low-space profile wins at EVERY integer t>=1. Joint log deficit of two individually critical curves is exactly
    G=(1/2) log(F_b1(0)/F_b2(0))
      >= Delta_b*r/[2(r+3)(r+1)],
using log(x/y)>=(x-y)/x, F_b1(0)<(r+1)/r.

Now let actual claimed oracle clock caps v_i=C_r(b_i)+delta_i. Individual frontier requires delta_i>=0. Choose the complete high-space profile at t=0 and low-space thereafter (not independent minima). Each selected log increases over critical baseline by <=delta_i/[C_r(b_i)+(r+t-1)b_i]<=delta_i/r. Both portions have total probability 1/2. Joint necessity yields
    delta_1+delta_2 >= r log(F_b1(0)/F_b2(0))
                       >= L_r * Delta_b,
    L_r=r^2/((r+3)(r+1)).
This is a new quantitative restriction on JOINT class-wide availability. As r grows L_r tends to 1. In particular, two near-critical profiles separated by a constant workspace exponent cannot both have o(1) excess weighted clock. No individual negative deficit needed.

Physical a_i<=C_r(b_i)+eps_i and q_i<=a_i imply valid cap v_i<=a_i+beta_i. Therefore unconditional necessary
    beta_1+beta_2+eps_1+eps_2 >= L_r*Delta_b.
For a cycle preserving Delta_b>=d0>0 and eps_1+eps_2<=L_r*d0-m for fixed m>0, combined query exponent cannot shrink below m. If beta vector obeys nonnegative affine contraction beta'<=M beta+c, spectral radius(M)<1, then the upper limit (I-M)^(-1)c must have coordinate sum >=m. Otherwise a finite contradiction follows. This is a necessary property of actual uniform transformations, not proof that any M exists. In particular an exact repeatable zero-offset contraction cannot preserve such complementary near-critical physical profiles.

## 3. Sharper two-sided strip
For ordinary SAT h=1, r=k-1, let B_k(b)=k-(k-1)b. Earlier harmonic/Jensen bound: 0<B_k(b)-C_r(b)<=2(1-b)/r. Quick proof H=1/E[1/(r+I)] gives C>=b+(1-b)H by Jensen and H>=r+1-2/r from expansion of reciprocal around r+1 (E[I]=1, Var=2); combine with strict upper endpoint.
If two complete oracle controllers both satisfy the RELAXED cap v_i+(k-1)b_i<k (no SAT solver substituted), their slack sum is <2(2-b1-b2)/r. Therefore necessarily
    Delta_b < 2(2-b1-b2)(r+3)(r+1)/r^3.
Thus the relaxed near-critical strip has workspace width O(1/k) across all simultaneously available profiles. This excludes combinations before assuming P=NP. For actual direct deterministic substitution W_P<k is already forbidden by FLMV; do not conflate these statements. W_O>=k-1 follows by single checkpoint when v=max(a,q+beta), b>=beta, but switching yields stronger v>=C_r(b). The two-sided caps themselves do not construct controllers.

## 4. Marked contradiction hypothesis P=NP
Fix ONE exact uniform ordinary SAT decider with fixed finite exponents p>=1,u>=0. No common PH exponent. A selected-query verifier can omit eager witnesses, replay physical answers then universally select ONE call and check with this solver, both endpoint polarities. Thus full f_i^p(j)=max(b_i+(a_i-b_i)/(j-1),p beta_i). Scratch u beta_i belongs to terminal verifier, not parent retained state; cap <=time. Serial deterministic substitution separately gives time cap max(a_i,q_i+p beta_i), space max(b_i,beta_i*u,beta_i), output bit, CM<=product. If both p beta_i<=b_i, physical caps a_i<=C_r(b_i)+eps_i violate joint necessity when eps_1+eps_2<L_r*Delta_b, even when neither individual D_i>0. Hence some p beta_i>b_i, i.e. p>min_i b_i/beta_i (zero beta interpreted as infinite ratio). For fixed b_i>=b0 and uniformly shrinking both beta_i, finite crossing would occur; for one positive individual D earlier p beta>b already prevents divergence of (1-b)/beta. New pair criterion removes need for initial individual D>0 but does not derive near-critical physical profiles from P=NP. END marked hypothesis.

## 5. Fixed-profile cyclic rotation obstruction
Assigned asymmetric pairs A=Sigma1/Pi2, B=Pi1/Sigma2, C=Sigma3/Pi3, h_A=h_B=2, h_C=3. At fixed complete caps, A/B curves differ by an affine function of 1/(j-2), hence their relative strict order changes at most once. An optimal fixed-profile schedule containing A,B,C,A as a subsequence would force A,B,A on restriction to A/B, impossible. Ties resolved by fixed priority, not role changes. For different shifts h_i,h_l, multiply curve difference by positive (j-h_i)(j-h_l); polynomial degree at most 2. Thus pairwise priority changes at most two (count root multiplicity for ties). With three such profiles, one common-shift pair and two mixed pairs, total changes of minimizing label <=5 (<=6 runs). All same h: lower envelope of lines in common reciprocal coordinate has each profile active in at most one interval. Rotation alone cannot supply a repeatable spectral contraction; must generate new actual same-task profiles. This is stronger than greedy optimality: no full optimal fixed-profile A->B->C->A cycle at all in this specific assignment.

General different h quantitative stability: with individual critical curves G_i(t) and E log G_i=0, joint critical deficit = (1/2) E |log G_1-log G_2|. If winner weight w_i assigned by fixed tie break, actual excess clocks delta_i>=0 obey sum_i w_i delta_i/(k-h_i) >= this deficit, by the same log bound. Exact different-shift constraints do not reuse SAT exponent at higher levels.

## 6. Executed arithmetic and source checks
Python Fraction with outward rational rounding at denominator 10^18; no floating-point root oracle. Hypothetical k=4,h=1 clocks/space (3.222,.2),(2.366,.5),(1.539,.8). Each singleton safe (finite stopping certificates A_next*b>=1 at levels 16,16,12). Pair A/C crosses at level 5, e in [0.999771499999999999,0.999771500000000001]. Other pairs cross at level 6 (A/B e=.9675835297128, B/C e in [.923965397849311109,.923965397849311114]); triple crosses level 5. 30 exact rational frontier brackets by recurrence, 60 pair lower-bound and crossover checks, 3000 random rational mixed-shift triples across j=4..99 (maximum 4 runs), no discrepancies. Numerical examples are hypothetical caps only.

Authenticated source corpus commit e315349cd6c1fe3fa696504859f28312f6aab69a blob 8c1d0e1ccc7036ea8201d9ab87d3773ba7777d6c, RANDOM-3CNF-40 N=17480 bits, FNV ccc3bf0c (quick check, not cryptographic). Independent DPLL unit propagation + shortest clause branch returned UNSAT 93 nodes; cyclic exact-one n6 SAT 3 nodes, n8 UNSAT 5 nodes (CNF exact-one clause + three pair negatives). Three-call adaptive toy controller: cards [random40,PCM6,PCM8], claimed bits c0,c1,c2 select indices [0, c0?2:1, c1?0:2]. Exhaust all 8 claim triples and 24 selected-call comparisons. Only [0,1,0] accepted (true card indices [0,1,0]). This is an executed source-level control for adaptive replay, not an actual class-wide hierarchy compiler or native E/B benchmark. Explicit falsifiers checked: odd NOT ring x=y,y=z,z!=x pairwise SAT/joint UNSAT; public forall x exists y x=y true but hidden no-peek common y false; one unread marked cell changes OR; rock-paper-scissors cycle does not decrease scalar potential.

Reproduction core for rational numerical example:
```python
from fractions import Fraction as F
from itertools import combinations
def run(P,k=4):
    A=F(1); floor=min(b for v,b,h in P)
    for j in range(k,k+30):
        e=A*min(b+(v-b)/(j-h) for v,b,h in P)
        if e<1:return ('cross',j,e)
        A*=e
        if A*floor>=1:return ('safe',j,A*floor)
    raise AssertionError
P=[(F(3222,1000),F(1,5),1),(F(2366,1000),F(1,2),1),(F(1539,1000),F(4,5),1)]
# Use outward rounding for late singletons to avoid huge rational intermediates.
assert run([P[0],P[2]])==('cross',5,F(1999543,2000000))
for pair in combinations(P,2):assert run(pair)[0]=='cross'
```
For bounded denominator round down/up at each multiplication as in executed checker: down(x)=floor(10^18*x)/10^18, up(x)=-down(-x). Propagate lower/upper A and e separately; strict e_upper<1 proves crossing; A_lower*floor>=1 proves safe; no ambiguous crossing used.

## 7. Literature and visibility audit
FLMV https://lance.fortnow.com/papers/files/tst.pdf Theorems 2.1, 3.1, 5.4, 7.11 and Lemma 4.1; 7.11 printed premise reversed, proof and Cor 7.12 give noninclusion for ts^(k-1)=o(n^k). 5.4 separate coNTIME and simultaneous DTISP bounds; no free p-only space. Williams https://people.csail.mit.edu/rrw/sat-journal-final.pdf Lemmas 2.6/2.7, Theorem 4.5 subpoly workspace; positive-space oracle version derived above, not quoted as published. DvM https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf specifies per-input error and simultaneous randomized model; bit-local source reduction requires explicit access accounting. Williams 2025 https://arxiv.org/html/2502.17779v1 Remark 1.6/Section 5 multitape sqrt-space result not arbitrary RAM nor simultaneous time guarantee. No ETH/SETH/FP=#P.

Truthful public cards: full transcript contract applies. Private/no-peek cannot presume coverage; paid peeks and access included in a,b. Bluff/withhold: verifier independent and checks both outcomes; cannot force actual human witness acquisition. Collusion and rotating groupings do not remove causality. Random deals not worst-case or per-input bounded error. No actual simultaneous class-wide crossing.

First OPEN: derive from one fixed uniform polynomial SAT decider two actual complete controllers at separated b values with total physical excess below L_r*Delta_b, or one repeatable nonrelativizing contraction with all costs. A change of workspace cap alone raises slack by order r*Delta_b and fails. Next decisive test: find an actual controller family with time saving per additional space exponent close to r-1+theta, not merely time/space minima or a restricted query family. Pair frontier theorem is a target and barrier, not a claimed resolution.