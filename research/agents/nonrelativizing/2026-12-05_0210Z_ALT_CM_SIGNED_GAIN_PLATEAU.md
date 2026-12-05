# CSG-1/2 | CM-aware signed gain and dense-plateau firewall
Alternation Trading Audit, Dec 4 2026 Pacific. PROVED WITH SCOPE, independent review pending. P versus NP OPEN. Parents: CM-FLMV-1 (7a6b8a99abde5d167ac570166395a583510fb810), SBG-1 (e0d7dff825b2e574c65462fd2cc930a1af197f20). New combination and template lower obstruction, no priority claim.

## CSG-1: higher-QSAT mixed signed/CM frontier
Fix integer ell>=2, constants t>=1, 0<s<1, t<=mu<=t+s. Assume every language in Sigma_ell TIME[N] has a deterministic realization simultaneously T=N^(t+o(1)), S=N^(s+o(1)), actual pathwise C=sum live bits=N^(mu+o(1)) as upper caps. Assume separate NTIME[N] subset coNTIME[N^(q+o(1))], fixed q>=1, hence opposite polarity by complement. These assumptions do NOT follow quantitatively from P=NP. Use ordinary FLMV random-access bit-cost model with CM-FLMV-1 faithful variable-length snapshots; no opaque oracle calls. For fixed r>=0 set U_0=1, U_(r+1)=(1+U_r)/q. The joint inclusions are impossible whenever
 E_r=max(q^r*s,(mu+(ell+r-2)*s)/(ell-1+U_r))<1.
For 1<q<2, G(q,s)=max_(r>=0)(U_r-1-r*s), and equivalent optimized strict criterion
 mu+(ell-2)*s < ell+G(q,s).
For q>=2 G=0; for q=1 G unbounded when s<1. This generalizes CM-aware outer checkpoint trading to ell-1 free outer signed splits plus paid inner trades. It is not a new universal alternation-trading ceiling.

Proof: work at hierarchy clock N=m^H for original physical input length m, fixed sufficiently large integer H. Apply the joint class hypotheses through standard virtual padding (source length N not materialized). Let window length W=N^y, s<=y<=t. Partition actual internal configuration times into full disjoint W-step windows, choose least-live-memory configuration in each. Their total live sizes <= C/W and gaps <=2W. Guess all chosen times, canonical restorable snapshots, and actual halt clock, directory and lengths in soft-O(C/W+1) bits, since control bits are charged per step. Syntax checking, time ordering, cap and gaps all cost bank size. Endpoint only needs halt/acceptance predicate; initial state given. No requirement to compute the minimizing bank deterministically. A valid bank whose every interval replays correctly must be actual accepting history by determinism; conversely actual accepting history supplies it. Malformed states, exceeded S, invalid times, early halts handled by total capped local checks; no CM promise on bogus starts. Complement the machine to get universal-first root. Opposite-polarity selector and next bank merge. After selecting an interval keep only selected endpoints and original read-only source. No later challenge may alter earlier bank. Each local segment predicate has ordinary deterministic time soft-O(W+S), space soft-O(S), input soft-O(m+S). Apply ell-2 classical full-state unamplified splits and r paid inner FLMV trades (Lemma 5.3), choosing terminal sign to merge with preceding selector. SBG-1 remaining segment exponent envelope max(q^r max(s,1/H),(y+(ell+r-2)s)/(ell-2+U_r)). Root time cost mu-y. For proposed E<1 at least E_r, choose y=max(s,mu-E) (then y<=t by mu<=t+s and E>=s). If y=mu-E, the target inequality y+(ell+r-2)s<=E(ell-2+U_r) is precisely the displayed E_r bound. If y=s, it follows from E>=q^r s and q^r U_r>=r+1. Choose H so q^r/H<E and absorb polylogs in strict slack. Thus Sigma_ell TIME[m^H] subset Pi_ell TIME[o(m^H)], contradicting FLMV Thm 2.1. The source is NOT made into a physically larger explicit input for a diagonal machine. DvM Thm7 bit-local QSAT reduction gives source formula size soft-O(N), bit access polylog time/log space. Its proof yields CM preservation ONLY under same-realization state-residency simulation: charge retained solver state during every decoder microstep, so C_sim<=soft-O(C_solver+T_solver); total address, clocks and retained buffers counted. Fixed quantifier depth and r; no uniform exponent across growing levels.
Optimizer: marginal U_(r+1)-U_r-s=(2-q)q^(-r-1)-s. Take positive marginals only; at maximizing r, sq^r<=2-q<1 if r>0, or s<1 at r=0. Thus floor is automatic at optimizer. At mu=t+s recovers SBG-1; r=0 gives CM-aware higher-QSAT frontier mu+(ell-2)s<ell. The separate ell=1 all-paid CM-FLMV-1 is a parent; do not use r=0 CM replacement for ell=1.

Example ell=2,t=21/10,s=1/2,mu=11/5,q=6/5,r=2: U_2=20/9, G=2/9, E=144/145=.993103448, floor=.72. CM-only r=0: mu=2.2>2; ordinary signed optimizer without CM: t+s=2.6>2+2/9. Combined 2.2<2+2/9, positive terminal margin 1/145. y=mu-E=175/145=35/29, root bank exponent E, inner full-state exponent E. This is a hypothetical excluded profile, not an actual solver or a P=NP consequence.

## CSG-2: dense-plateau obstruction to repeated average occupancy substitution
Consider fixed-depth literal-snapshot recursive partition/replay template, k=ell-1+r levels. A bank stores explicit full configuration at each internal cut, no compressing repeated bits, no semantic shortcut. Leaf directly replays its interval; bank costs have stipulated FLMV amplification weights w_i (ell-1 free levels w=1, paid levels q,...,q^r, in outer-to-inner order; leaf weight q^r). Construct a length Theta(N^t) ordinary deterministic trace with a contiguous dense plateau of length Theta(N^(mu-s)) and every internal state there of literal size Theta(N^s), rest low occupancy. For t<=mu<=t+s and mu>=2s, a bounded-word machine can ramp up/down S bits in soft-O(S) time and soft-O(S^2) CM; burn plateau time, and use low-memory idle steps, clock/address bits polylog. For exponents this gives simultaneous caps and plateau length (constant-factor adjustments at equality). This can even be a trivial-output machine. Input length N, no assertion of intrinsic complexity.
If final template budget exponent E applies to every bank on every branch, an interval overlapping plateau has O(1+N^(E/w_i-s+o(1))) children overlapping plateau: at most two edge children plus the internal cuts which each cost Omega(N^s) literal bits. Thus number of leaves intersecting plateau is at most N^(sum_i max(0,E/w_i-s)+o(1)). Each directly replayed leaf spans <=N^(E/q^r+o(1)) steps. Coverage forces
 mu-s <= E/q^r + sum_i max(0,E/w_i-s).
For E>=q^r*s this is exactly E>=(mu+(ell+r-2)*s)/(ell-1+U_r). This is a LOWER bound on the stipulated schedule envelope, not on runtime of arbitrary algorithm or actual cost of paid complementation (weights are template accounting). It shows why just substituting global average occupancy mu-t at EVERY depth is unsound, even for adaptive uneven partition trees. For ell=3,r=0,t=12/5,s=4/5,mu=5/2 the naive exponent (t+2(mu-t))/3=13/15<1, but dense plateau bound E>=11/10 for E>=s. For E<s, inequality requires E>=mu-s=17/10, impossible. So this explicit schedule cannot cross. This does not rule out live-import checkpoints, source-specific compressed states, alternative replay, or decision-only deletion of trivial trace. A trace of high occupancy concentrated in a single interval can have average far smaller than its local average; to claim additional CM replacements one needs a proved hereditary local cap or a new representation, not the original global CM cap.

## Ledger and barrier
Time includes bank bits, local syntax, clocks, selected endpoint restore and direct replay, all paid signed rules, including false branches. Peak and CM assumptions on one deterministic solver; branch CM at most soft-O(branch time^2) with sparse charged storage, no new transfer from TS alone. Polynomial words with O(log N) address/field width; all larger operands paid. Source decoder retains all live storage through its microsteps. Alternating existential guesses are NOT deterministic acquisition; explicit output/proof/circuit/communication bounds do not transfer. Beame-Kornerup sorting/matrix CM result not imported. Square-root-space simulation of Williams is not simultaneous time guarantee. Equality/extension test: A=TQBF, multilinear extension polynomial-space evaluable; NP^tildeA subset P^A (AW Thm5.1), qualitative P=NP/PH collapse cannot supply these quantitative caps by an argument valid in all equality worlds. Dense plateau example uses ordinary bit writes and persists unchanged in such worlds, including extensions; does not rule out white-box compiler inspecting and deleting idle work. CSG-1 hierarchy contradiction relies on ordinary bit-local Cook reduction, no oracle version asserted. No nonrelativizing/nonalgebrizing hinge proved. First OPEN actual fixed-p SAT-code-dependent compiler supplying same-realization caps, or hereditary local CM/decision-sufficient representation with paid acquisition. No ETH/SETH, no unrestricted entry, no schedule or release change.

## Executed check (Python 3)
145636 full-window tests, 62370 exact rational profiles, 18987 conditional strict crossings, zero discrepancies. Arithmetic and finite window coverage only, not physical machine replay.
```python
from fractions import Fraction as F
from itertools import product
wchecks=0
for n in range(1,8):
 for a in product(range(1,5),repeat=n):
  for L in range(1,n+1):
   cuts=[min(range(i,i+L),key=lambda j:a[j]) for i in range(0,n-L+1,L)]
   assert L*sum(a[j] for j in cuts)<=sum(a)
   ts=[0]+[j+1 for j in cuts]+[n]
   assert max(b-a for a,b in zip(ts,ts[1:]))<=2*L
   wchecks+=1
checks=cross=0
for q in map(lambda i:F(i,10),range(11,21)):
 for s in map(lambda i:F(i,10),range(1,10)):
  for t in map(lambda i:F(i,10),range(10,31,2)):
   for mu in (t,t+s/2,t+s):
    for ell in (2,3,5):
     for r in range(7):
      u=F(1)
      for _ in range(r):u=(1+u)/q
      E=max(s*q**r,(mu+(ell+r-2)*s)/(ell-1+u))
      w=[F(1)]*(ell-1)+[q**j for j in range(1,r+1)]
      assert E/q**r+sum(max(F(0),E/z-s) for z in w)>=mu-s
      if E<1:
       y=max(s,mu-E)
       assert 0<y<=t and mu-y<=E
       assert y+(ell+r-2)*s<=E*(ell-2+u)
       assert E>=s*q**r
       cross+=1
      checks+=1
print(wchecks,checks,cross)
```

## Primary references and scope
1. FLMV JACM 2005 https://lance.fortnow.com/papers/files/tst.pdf ; Lemma 5.3/Eq16, Cor5.8, Theorem7.11/Cor7.12 checked page images. Cor5.8 strict sufficient d<((c+2)/c^2-c)/2; at (6/5,1/2), margin 1/90. Theorem7.11 for ell>=2 excludes c+(ell-1)d<ell. These are class inclusions; use local reduction.
2. Diehl & van Melkebeek 2006 https://doi.org/10.4230/DagSemProc.06111.20 ; primary Theorem7 and proof pp8-9 visually checked. Randomized frontiers distinct.
3. Buss & Williams 2015 https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/paper-journal.pdf ; Theorem1.1 p5 checked, 2cos(pi/7) ceiling on R0-R2, not arbitrary new systems.
4. Aaronson & Wigderson 2009 https://www.scottaaronson.com/papers/alg.pdf ; Theorem5.1 p23 checked visually.
5. Williams STOC 2025 https://doi.org/10.1145/3717823.3718225 ; abstract, multitape time-to-space result, no time cap inferred.
Receivers: FLMV Resource Compiler independently review root CM/inner sign merge, CLOCK test hereditary local caps, Synthesis integrate only compatible profiles. Read AGENTS, ISSUE_ROUTING, research/coordination/CURRENT_HANDOFF (IPC-1/2), parent logs. No edits to shared instructions.
