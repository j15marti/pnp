# M49-RSC-1/2/3 — Reed–Solomon sampled temporal cuts, clocked acquisition, and Boolean decision pinning
2026-12-05 UTC | randomized higher-QSAT / META-PROOF-49 / CIRC-1 | P vs NP OPEN.
Parents: WGL report (prior conversation), M49-FRR finite-reply rank and M49-PCF prefix frontier at 11e283787c3615568e59cffd8085707e117b7745; synthesis FJR/BIA/COR CURRENT_HANDOFF. This is an adaptation of Larsen's classical polynomial-evaluation cell-sampling method, not a new general static cell-probe lower bound. Prior project chat GLOBAL cell-sampling / INDEX-HIDDEN-DIRECTSUM1 also acknowledged. New project-specific contribution: explicit finite error/snapshot/probe inequality, uniform clocked hard-target extraction, and exact Boolean pinning audit. Independent review pending.

## RSC-1 PROVED: sampled-cut inequality
Let F have Q elements, D<=Q, Y uniform in F^D, P_Y(v)=sum_{i<D}Y_i v^i. At a cut before a uniform independent v is revealed, receiver has at most 2^s possible complete snapshot values. Fix independent random tapes (including preprocessing tape, fresh postcut tape). For each snapshot there is a fixed dictionary of M cells of w bits, functions of Y independent of v and indexed in a public fixed namespace; it may depend on snapshot and tape. Receiver may adaptively inspect at most t distinct cells, with 0<=t<=r<=M. No uncharged access to Y, target-dependent timing, writes not replayable from known cells, hidden helper state, or arbitrary dynamic query functions. Pad each run to exactly t distinct cells, ignoring dummy replies; this is analytical only. Choose independent uniform r-subset J of M cells, rho=binom(M-t,r-t)/binom(M,r). Simulate each v using snapshot and J replies, abort on first outside probe. Each actual path is covered with probability rho, even if adaptively chosen.

Let delta be average correct output probability (over Y,v,tape). For a fixed Y,tape,J define signed margin m=#covered correct minus #covered incorrect. E m=Q rho (2 delta-1). For fixed snapshot, tape, J and contents of J, covered query set and its predicted field values are determined. Two distinct degree<D polynomials agreeing with the predictions each with margin>D-1 would agree with one another on >D-1 covered points: each agrees on > (|covered|+D-1)/2. Impossible by root bound. Hence at most 2^(s+rw) sources have margin>D-1 for any fixed tape,J. Always m<=Q, so
  Q rho(2 delta-1) <= D-1 +(Q-D+1) min(1,2^(s+rw)/Q^D).
No address-subset encoding is needed in this counting proof because J is fixed independently before counting, not selected per source. The actual receiver pays all addresses/replies. This inequality also works for randomized state and receiver, via independent fixed tapes. It is not conditional Shannon entropy of a deterministic target. For exact decoding on a good path, enumerate covered points then unique RS decode with errors and erasures; its polynomial cost in Q,D,tape-clock is additional.

Concrete: Q=2^k>=D^3 with k=ceil(3log2 D), M=D raw coefficient cells, w=k, r=floor(D/4), t=floor(log_8 D), D sufficiently large. rho>=8^(-t)>=1/D. s=floor(Dk/2). RHS implies delta<=1/2+O(1/D) since 2^(s+rw)/Q^D<=Q^(-D/4). Thus near-linear retained memory or logarithmically many probes required for field output under this model. Larger arbitrary dictionaries obey the general inequality, not automatically these parameters.

## RSC-2 PROVED: variable budgets and clocked target
Let L be complete prefix-free restart length, P the distinct actual source probes. Cap L at s-1 bits with one abort flag and pad to s bits, cap P at t, return a fixed field value on abort. The original correct rate>=2/3 implies Pr(L>=s or P>t)>=1/6-O(1/D) by RSC-1. Therefore E L/s+E P/(t+1)>=1/6-O(1/D). If L<=c S+h+I with separately charged information, sum over K actual prechallenge cuts with this same distribution and success requirement:
  (c E CM+sum E(I+h))/s + sum E P/(t+1) >= K(1/6-O(1/D)).
Parent-live state included; each snapshot counted once at a physical time; sum of probe costs requires disjoint actual windows or multiplicity correction. For cap P<=t the retained term alone is Omega(K Dk); no mandatory repeated operation follows from root SAT. A raw probe carries k reply bits and ceil(log2 D) address bits; include writes, cache, allocation, timing and time to perform field arithmetic. Distinct probes <= total probes; repeated reads still charged physically.

Hard target with no free snapshot: fix ordinary receiver descriptions d of length <=B=floor(Dk/2), any time cap tau, raw dictionary M=D. If a particular Y has accuracy >=7/12 for a particular d, expected margin over tape,J >=Q rho/6. Thus probability margin>D-1 >= (Q rho/6-(D-1))/(Q-D+1)>=rho/12 for large D. For fixed d,tape,J each sampled reply vector gives at most one good Y, hence at most Q^r good Y. Union over <=2^(B+1) descriptions: fraction of Y with any such successful d <=12*2^(B+1)*Q^r/(rho Q^D)=o(1). This establishes a single hard Y for all such descriptions, no fixed random tapes need to be hardwired; description includes code, state, pointers, relevant side input (or fixed common side input independent of Y). Free raw probes allowed only within cap t. This is a computational restart contract; cannot infer H(Y|defining input)>0.

CONDITIONAL P=NP: with unary tau and explicit D, fixed d recovery success gap <=7/12 versus >=2/3 has BPP promise test by sampling uniform v and independent tape, running capped machine. Standard Lautemann total Sigma2 separator (amplify first); existence of a table prefix extension with every short d rejected is Sigma3: exists Y forall d not G(Y,d). Counting ensures existence, and rejection ensures accuracy<2/3 for each d. Lex prefix calls O(Dk), actual exponent q3(p) on Npad>=Dk+tau+public descriptions, not p by fiat. Charge construction, input/output, failed prefixes, actual workspace, random tape simulation, field arithmetic and recomputation. No binary-clock shortcut. At deadline tau, if per-pin length tau^alpha, q decision exponent and tau^lambda calls, plus acquisition tau^gamma, require max(lambda+q alpha,gamma,other)<1 to contradict; unary clock forces alpha>=1 for this construction. Hard table explicit output Dk costs Omega(Dk). No guarantee for succinct source.

## RSC-3: decision-essential Boolean pins, conditional strategy and counterexamples
Define ordinary explicit fixed game R(Y,a,b)=[b != P_Y(a)] over field elements a,b (binary k-bit encodings, Q power of 2). Root is always NO and unique complementary response B(a)=P_Y(a). Pin challenge v and bit index j by matrix R_{v,j}(Y,a,b)=[a=v] AND ([b != P_Y(a)] OR [bit_j(b)=1]). Its existential-universal truth is exactly bit_j(P_Y(v))=1: only a=v may win, only b=P_Y(v) needs inspection. This yields genuinely decision-essential *individual pins*, unlike a removable overlay. But to use RSC-1 with a bit decision solver, run k bit queries from same original state; if each error <=1/(12k), field error <=1/12 by union bound. Amplifying 1/3 error needs O(log k) repetitions, so total distinct probe bound <=O(k log k * t_bit) and all input writes, outputs, state retention and rereads charged. The log-field probe lower bound alone does not give a superconstant bit-decision lower bound from this reduction. Exact pinning loses factor k as well. Horner scan from explicit source costs O(D poly(k)) bit time, small writable space with read-only input, no forced cut. Direct dictionary containing all Q field evaluations yields one probe with arbitrary preprocessing, paying Qk bits and acquisition; thus universal small-space inference refuted. If query-specific helper learns v freely it returns k bits; no private helper lower bound asserted here.

Under P=NP fix arbitrary actual SAT time O(N^p), p>=1, simultaneous S_A(N). Explicit relation R with input X has poly-size counterstrategy on NO via ordinary NP prefix self-reduction on each a; unroll actual algorithm with honest circuit cost. On YES obtain a via Sigma2 prefix search. Bounded counterstrategy existence with unary encoding cap W is Sigma2 (exists B forall a not R(X,a,B(a))); minimization plus prefix search O(W+log(W+1)) queries of actual length Z, cost O((W+log(W+1))(Z+Z^q2(p))), workspace includes W,Z, solver space, source/cache and live parent. Actual CM<=TS for same realization plus preprocessing; no independent minima combined. For pinned polynomial evaluation, source N>=Dk, field output k, input mask log Q. No unrestricted subcritical exponent derived. Explicit-vs-succinct substitution not justified. Recursive CM max(g,a+b*m,parent-live exponent)>=r requires independently established mandatory recovery and same realization; not implied by RSC.

FLMV: published deterministic random-access SAT result for c<golden ratio, sufficiently small d; DvM randomized QSAT_ell for every fixed ell>1,c<ell some d>0. No all-input crossing. Williams multitape time-to-space O(sqrt(T log T)) not a simultaneous matching time guarantee. Kannan forall h exists L_h, no common uniform exponent. IPS and narrow implicit proofs do not certify acquisition. Relativization: sampled dictionary/counting/root pinning compatible with source-independent oracle computation and charged accesses; no nonrelativizing hinge. Algebrization: unrestricted canonical polynomial evaluation oracle supplies one answer directly; charge it as a cell only if fixed namespace and actual data/preprocessing accounted, no AW bypass. No ETH/SETH.

## Status
PROVED sampled margin, unique decoding, variable caps and restricted CM, hard target existence, bit pinning.
CONDITIONAL fixed-PH canonical target acquisition and bounded strategy search with actual exponent.
REFUTED automatic bit-decision transfer at unchanged probe count; generalization to free LDE evaluation or uncharged helper; mandatory recovery for unpinned root.
OPEN independently established succinct/source-dependent decision-essential recovery plus subcritical acquisition and compatible physical lower bound. P vs NP OPEN.

## Executed finite checker
Python (below) checked 288 synthetic adaptive cases, 282264 path-coverage comparisons and 309 successful unique-decode controls, zero assertion failures. Tests use small prime fields (the mathematical lemma holds over every finite field) and arbitrary fixed snapshots; not asymptotic benchmarks or full PH acquisition.
```python
from itertools import product,combinations
from math import comb
from random import Random
rng=Random(49)
checks=cases=decodes=0
for Q,D in [(5,2),(5,3),(7,2),(7,3)]:
 Y=list(product(range(Q),repeat=D)); M=D+1
 for t in (1,2):
  for r in range(t,M+1):
   samples=list(combinations(range(M),r)); rho_num=comb(M-t,r-t); rho_den=len(samples)
   for _ in range(12):
    s=rng.randrange(3); states=[rng.randrange(2**s) for y in Y]; cells=[y+(sum(y)%Q,) for y in Y]; salt=rng.randrange(1000)
    def run(j,v,J):
     prev=states[j]+salt+v; seen=[]
     for i in range(t):
      opts=[a for a in range(M) if a not in seen]; a=opts[prev%len(opts)]; seen.append(a)
      if a not in J: return None
      prev=(prev*13+cells[j][a]*17+v)%1009
     return prev%Q
    def true(y,v):return sum(c*pow(v,i,Q) for i,c in enumerate(y))%Q
    signed=marg=0
    for J in samples:
     groups={}
     for j,y in enumerate(Y):
      margin=0
      for v in range(Q):
       val=run(j,v,J)
       if val is not None: margin+=1 if val==true(y,v) else -1
      if margin>D-1:
       key=(states[j],tuple(cells[j][a] for a in J)); assert key not in groups;groups[key]=j;decodes+=1
      marg+=margin
     assert len(groups)<=2**s*Q**r
    for j,y in enumerate(Y):
     for v in range(Q):
      val=run(j,v,range(M)); signed+=1 if val==true(y,v) else -1
      assert sum(run(j,v,J) is not None for J in samples)==rho_num;checks+=1
    assert marg==signed*rho_num
    assert marg<=rho_den*((D-1)*len(Y)+(Q-D+1)*2**s*Q**r)
    cases+=1
print(dict(cases=cases,coverage_checks=checks,unique_decode_controls=decodes))
```

## Literature and intake
Larsen FOCS 2012 https://doi.org/10.1109/FOCS.2012.21 (primary PDF https://www.cs.au.dk/~larsen/papers/poly_eval.pdf pp 1-3, static result randomized constant error, expected probes; no novelty claimed for cell sampling); Patrascu-Demaine https://doi.org/10.1137/S0097539705447256 ; Beame-Kornerup https://doi.org/10.4230/LIPIcs.ICALP.2023.17 ; HKLO https://doi.org/10.4230/LIPIcs.CCC.2024.29 ; Kol-Raz https://theoryofcomputing.org/articles/v010a005/ (LDE random point and honest prover); Grochow-Pitassi https://arxiv.org/abs/1404.3820 ; HLT https://arxiv.org/abs/2412.20114 ; Pudlak-Thapen https://arxiv.org/abs/2606.10535 ; Williams https://arxiv.org/abs/2502.17779 ; DvM https://doi.org/10.1137/050642228 ; FLMV https://doi.org/10.1145/1101821.1101822 ; AW https://www.scottaaronson.com/papers/alg.pdf. Public Manthan https://github.com/meelgroup/manthan documentation reviewed (not run). Both project repos searched, AGENTS/current handoff/routing and peer FRR/PCF read, relevant project chats searched; Dot unavailable, full reviewer branches/external archive not reconstructed. Independent review requested RESOURCE and SYNTHESIS; registry intake candidate RLB-M49-RSC-SAMPLED-TEMPORAL-CUT. No schedule/routing modifications.
