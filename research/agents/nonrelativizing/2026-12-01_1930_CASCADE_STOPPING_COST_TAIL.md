# CST-1 | Absorbing cascade stopping-cost tail and geometric escape barrier
2026-12-01 19:30 Pacific | Cascade Stopping Bounds | PROVED WITH SCOPE; independent review requested; P vs NP OPEN. No priority claim.

Intake: AGENTS.md, CURRENT_HANDOFF.md, pvsnp documents/alternation_squeeze_2026-11-30/manuscript.tex (relevant model/theorem sections), recent main commit metadata and K4-GMC-1 diff at 0a1f13947195cdabbfaa8909a07a810150e03e0d. KRC-1 (b70aa0f596dfc54c5cfeb0a00509120508d8b659) supplies motivation; robust construction and default-output identity below independently derived. K4-GMC bounds mandatory branching obligation mass, not the distribution of stopping times across inputs. External Drive/reviewer intake incomplete. No native adapter or physical benchmark; general theorem.

## 1. Fixed hard slice
For each fixed integer h>=2 and sufficiently large language input arity n, set s=n^h, eta=1/ceil(log2 n), and choose the first m distinct binary addresses with m=ceil(K_h s log^3 n)<2^n. Number of ordinary fan-in-two circuits of size <=s on n inputs is at most 2^{O(s log(n+s))}. Uniform random labels have Hamming error <=(1/2-eta)m against any particular circuit with probability <=exp(-2 eta^2 m) by Hoeffding. Choose K_h sufficiently large, then union bound <1. Let t* be the lexicographically first label vector with error strictly greater than (1/2-eta)m against all such circuits. Define F_h on these addresses by t*, zero outside. Finite exceptional lengths can be set to zero. F_h lies in Sigma3^P intersect Pi3^P: existentially guess t, universally test candidate circuits C for its robustness and earlier tables u<t, existentially exhibit a small circuit C' violating robustness of each earlier u; constrain the selected output bit to either 0 or 1. Candidate evaluation and distance checks are polynomial for fixed h. Thus h is independent of the fixed PH depth 3. This robust fixed-polynomial family is separately constructed, not a claim that Kannan's original Sigma2/Pi2 theorem itself gives average-case hardness.

## 2. Exact selective-prediction identity (unconditional)
Take any cascade with absorbing labeled exits, deterministic or randomized, with cap B on full charged work. For each fixed random tape prefix, let H_B be the exit flag and Y_B the exit label. Construct two total ordinary circuits D_0,D_1 by returning Y_B if H_B=1, else respectively 0 or 1. Assume each total circuit has <=s gates. Let e_B be the fraction of the hard slice exiting by B, w_B the fraction exiting by B with a wrong label. Then
    dist(D_0,F_h)+dist(D_1,F_h) = m*(1-e_B+2*w_B).
A nonexit contributes one discrepancy; a correct exit zero; an incorrect exit two. Robustness gives e_B-2*w_B<2*eta. Averaging over fixed random tapes proves the same inequality for joint uniform-slice and internal-randomness probabilities (finite random prefix at a finite bit clock). If total probability of a wrong terminal label is <=epsilon, then
    Pr[charged cost>B] >= 1-2*eta-2*epsilon,
where nontermination has infinite cost. Consequently E[cost]>=B*(1-2*eta-2*epsilon) whenever the RHS is positive. For exact sound exits epsilon=0. Correctness on every input is not needed for the identity; only the stated error bound on this slice. Never identify probability of correct exit with coverage of a nondeterministic certificate.

## 3. Full transition and clock charges
Fixed explicit circuit cascade: q=4k possible kernels, common padded state width W (including retained histories, controller, scratch data needed between rounds, label/flag), initial circuit G0, per-round ordinary circuits g_ij and routing circuit r_i. Unroll all q possible transitions at each of D rounds and mux outputs with a one-hot route including absorbing hold; total circuit gates at most G0+sum_i(sum_j g_ij+r_i+O(qW))+O(1), including final default output. Inputs remain available as wires; this is a circuit size result, not a physical RAM runtime. Dynamic source generation/decoding must be in the transition circuits or compiled through the charged machine below. Counting only realized route gates cannot establish this static upper bound.

Fixed uniform multitape bit-TM implementation: serialize input-dependent discovery, failed paths, each actual SAT execution, communication, bit operations, route selection, source adapters and output checks. Use a global B-step truncation and absorbing halt. Pippenger-Fischer 1979 gives circuit size O((n+B)log(n+B+2)) for the capped computation including fixed random prefix and final default. Thus for fixed h and sufficiently small constant c>0 (depends on machine,h), B=floor(c*n^h/log n) is subcritical. The previous tail/expectation inequality applies. In particular every exact ordinary uniform algorithm deciding this F_h has expected charged bit-TM time Omega(n^h/log n) on the uniform designated slice, for all sufficiently large n. This is a fixed-h PH language, not an unrestricted SAT lower bound or a single language outside P/poly. For log-width bit-cost RAM with general adaptive addresses, use a justified explicit memory mux/sparse address simulation with conservative O~(B(n+B)) gates, not the near-linear tape bound. Distinguish N, original physical source length: n is input to F_h; if a source of N=n^{lambda_h+o(1)} is constructed from x, charge its uniform construction and all decoding. Exponents in N are multiplied by lambda_h for the circuit comparison. No input-dependent advice.

Stopping depth: if full charged initialization <=n^{a+o(1)}, each macrotransition <=n^{beta+o(1)} bit-TM steps, with all failures/communication included, then D=floor(n^d) rounds can be truncated in B=n^{max(a,beta+d)+o(1)} steps. When max(a,beta+d)<h, Pr[depth>D]>=1-2 eta-2 epsilon (initialization included, uniform caps for every path). Similarly direct static circuit caps apply when their complete unrolled exponent is <h. Time and workspace caps are for same execution: if actual retained state, input adapters and solver scratch give S, CM_work<=(B+1)S; counting physical source use CM_phys<=(B+1)(N+S). Safe tape writable space O(B+1) from blank initialization; no small-space implication. Source/route/clock storage and generated output are charged. No independent minima.

## 4. Geometric stopping obstruction
For exact sound exits suppose each round, conditional on not yet stopping, has escape probability >=alpha_n on the joint hard-slice/internal-randomness distribution (or a stronger per-input guarantee). No independence of transitions is needed. Then e_D>=1-(1-alpha_n)^D. If the whole D-round capped circuit is subcritical, e_D<2 eta, so
    alpha_n < 1-(1-2 eta)^{1/D} = O(eta/D)
for n large. With overall error epsilon the same bound uses 2eta+2epsilon<1, provided the chosen D makes coverage exceed that threshold. For alpha_n>=c0*n^{-q0}, D=ceil(C*n^{q0}) yields e_D>=1-exp(-c0*C). For exact exits any C>0 suffices asymptotically. Therefore for a<h, beta+q0<h is impossible for the robust family. This is a stopping-time mass obstruction, distinct from K4-GMC mandatory child-mass accounting. A guarantee that some route exists is insufficient for this probability claim.

## 5. MARKED assumption P=NP and attempted closure
Only here assume P=NP; fix one arbitrary deterministic ordinary multitape SAT solver O(M^p) with p>=1, actual simultaneous writable workspace O(M^u), safe u=p. If per macrotransition at most n^{gamma+o(1)} queries of encoded length <=n^{ell+o(1)}, other work <=n^{c+o(1)}, and materialization is included, then beta=max(c,gamma+p*ell) is a valid upper exponent. Virtual query access with decoder time n^{zeta+o(1)} instead charges gamma+p*ell+zeta (and decoder setup, space). Retained state, query buffers, solver workspace, and decoder state counted jointly; e.g. materialized query contributes space exponent max(ell,u*ell). No assumption on favorable p, u or query shrinkage. The new sufficient contradiction target is a<h and beta+q0<h for the actual robust F_h, with correct labels and a uniform polynomially lower bounded geometric escape probability. Or deterministic depth cap with d replacing q0. Additive exponent recurrence for total charged b(h) suffices if b(2h)<=b(h)+A(p) for all dyadic fixed h; choose h only after p, then n grows. No cross-h uniform exponent follows from qualitative PH collapse.

Attempt via direct lex-first hard-table formula: matrix encodes t and candidate circuits and their evaluations on m addresses; even a conservative explicit mux-based encoding has length N=O~(m(s+n)^2)=n^{3h+o(1)}. Three fixed quantifier blocks can be collapsed by repeated quasilinear multitape computation-to-SAT reductions, giving conservative O~(N^{p^3}) time, safe same-execution space O(time), CM<=O(time^2), gate simulation O~(time+n). That available upper exponent 3hp^3 does not enter h; it is not a lower bound. Faster construction might reduce 3, not justify sublinear-in-h. The conditional bridge needs gate/source-specific cheap label-preserving escape, not simply hard-table recognition or local independence. No ETH/SETH/FP=#P.

## 6. Separate full-QSAT restart criterion
For fixed k and the appropriate full QSAT_k encoding N, suppose a uniform randomized controller has sound labeled absorbing exits (or only sound false exits). Assume on every input (respectively every false input) the probability of required exit within BOTH time T=N^{tau+o(1)} and writable space S=N^{sigma+o(1)} caps is at least c*N^{-alpha}, c>0 fixed. Enforce caps on every attempt, abort before exceeding them, independent fresh randomness, discard scratch and restart. O(N^alpha) attempts give failure probability <=1/3, default true in the false-only case. Charge random bits, resetting memory (<=work done plus initial state), cap counters, all failures; assume read-only input and faithful capped initialization. Result in compatible model has simultaneous T'=N^{tau+alpha+o(1)}, S'=N^{sigma+o(1)}+O(log N), CM<=(T'+1)S'. No deterministic time claim. Diehl-van Melkebeek excludes randomized bounded-error full QSAT_k for any time exponent c'<k and some sufficiently small positive space exponent, so sigma=0 and tau+alpha<k is sufficient for an exclusion; more generally use actual published d(c',k), not the deterministic checkpoint line. FLMV deterministic SAT c'<golden ratio with sufficiently small simultaneous space applies only to a deterministic execution; do not apply to this randomized restart without a compatible theorem. DvM also gives the separate one-sided tautology result at 1.759. Kannan's theorem forall fixed h exists L_h in Sigma2^P intersect Pi2^P outside O(n^h) circuits is confirmed; robust F_h above is separate. Actual unrestricted forbidden-region entry: NONE; neither all-input exit probability nor favorable simultaneous space derived. Deterministic manuscript criterion tau+(k-1)sigma<k is not used for randomized replay.

## 7. Barriers, review and first OPEN
Counting and ordinary tape-to-circuit compilation are explicit finite-gate steps, not unchanged for arbitrary uncharged oracle gates; e.g. an oracle encoding F_h answers a label in one query (with charged input writing). This only locates model dependence, not a nonrelativizing P vs NP proof. No constructive natural large/useful property against all polynomial circuits established here (fixed h only); do not import strong cryptographic hardness. No algebrization bypass: arbitrary low-degree oracle extension access not modeled by the bit circuit cap. First OPEN: obtain from arbitrary fixed p a uniform source-aware contraction of label-preserving transition costs and residual stopping mass on hard F_h, or all-input QSAT escape probabilities and same-execution space inside published bounds. No claim that hard slices are typical SAT inputs. Native IDs/guards/adapter N/A.

## 8. Reproducible exact tests (executed)
```python
from itertools import product
from fractions import Fraction as Q
cases=qual=0
for m in range(1,8):
 for z in product(range(6),repeat=m):
  e=sum(v%3!=0 for v in z); w=sum(v%3==2 for v in z)
  d0=d1=0
  for v in z:
   b,o=divmod(v,3) # label, no exit/correct/wrong
   y0=0 if o==0 else b^(o==2)
   y1=1 if o==0 else b^(o==2)
   d0+=y0!=b;d1+=y1!=b
  assert d0+d1==m-e+2*w
  cases+=1
  if min(d0,d1)*4>m:
   assert 2*(e-2*w)<m
   qual+=1
hazard=0
for den in range(2,20):
 for j in range(1,den):
  a=Q(j,den); survival=Q(1); exits=Q(0)
  for d in range(1,21):
   exits+=survival*a; survival*=1-a
   assert exits==1-(1-a)**d
   assert exits>=1-Q(1,1+d*a)
   hazard+=1
assert (cases,qual,hazard)==(335922,292214,3420)
```
335,922 label/outcome patterns, 292,214 meeting both quarter-distance inequalities, 3,420 exact rational geometric tests; zero assertions failed. Tests check algebra, not actual circuits or SAT performance.

References: Kannan https://hdl.handle.net/1721.1/149016 ; Pippenger-Fischer https://research.ibm.com/publications/relations-among-complexity-measures ; FLMV https://doi.org/10.1145/1101821.1101822 ; DvM https://doi.org/10.1137/050642228 (abstracts verified); Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/ ; natural proofs discussion https://doi.org/10.1137/130938219. Registry proposed ID RLB-CST-ABSORBING-TAIL-1; shared registry update attempted separately. No public release.