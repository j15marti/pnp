# SCP-1/2: streamed asymmetric checkpoint pairs and saturation
P vs NP OPEN. Alternation Trading Audit, Dec 4 Pacific / Dec 5 UTC 2026.
Parent: HAP-1/2 at 8efeca03fa15b219cc2dc1c9befcf7a2ac36ee40, research/agents/nonrelativizing/2026-12-05_0615Z_ALT_HETEROGENEOUS_ASYMMETRIC_PAIRS.md. Read routing, AGENTS, CURRENT_HANDOFF (HSS optimizer algebra checked, actual conversions missing), pvsnp README via search, project chat excerpts. No independent review of this new result.

## SCP-1 conditional streaming construction
Reference H, physical read-only input H^(a+o(1)), original encoded SAT/QSAT N unchanged; if applying hierarchy padding, H is fixed polynomial in original physical length and virtual bit access charged. Nondeterministic M, all branches clocked T=H^t, complete bounded-word configuration size S=H^s (incl. addressing/control/clock); same cap on arbitrary legal endpoint replays, malformed inputs rejected. All exponents suppress polylog. Hypothesize exact uniform signed simulation of local reachability NP->coNP at time exponent u>=1 and of the group all-intervals coNP verifier -> NP at time exponent v>=1 with simultaneous space exponent d<=v relative to padded input. Both cover all banks including false/malformed ones. For unrestricted classes polarity dual by complement; unequal costs only domain-specific or redundant upper bounds. No opaque oracle calls in ordinary implementation; if using assumed SAT code, bit-local Cook reduction with its real exponent, padding input to time, address decoder and solver runtime charged. Fixed machines and rational exponents before H grows; no length-dependent uncharged compiler. 

Choose window exponent y in [0,t], group exponent h in [0,t-y]. Each group has H^h intervals of length H^y, number of groups H^(t-y-h). Existentially guess the complete current group checkpoint bank (including ending state), with starting state carried from previous verified group. On final group test accepting state, clock padding via absorbing halt. Universal index of interval plus signed local reachability forms coNP group predicate. Outer signed simulation turns it into an NP predicate. Sequentially execute it nondeterministically for each group, retain exactly the verified last endpoint, discard other bank and workspace, then guess next group. All groups must accept on same path. Correctness: accepting local paths concatenate because endpoints fixed and matched exactly, including initial and final constraints. Conversely actual accepting history supplies banks and successful branches. No challenge-dependent earlier bank, no leaking future index. Group checker input virtual from original read-only x, current bank, index, and zero padding; bounded-address bit decoder polylog overhead. Endpoint initialization/replay paid by max(a,s,y); original x not copied. All retained work memory charged during solver, including bank and decoder. Outer verifier may read or copy inputs, charged within its caps. Clearing touched cells takes at most outer time (d<=v) using indexed bounded words; carrying endpoint costs O(S) per group. Output one decision bit. Time/space/CM/RAM exponents on same nondeterministic path:
m=max(h+s, u max(y,s,a)); E=t-y-h+v*m; K=max(h+s,d*m); CM<=H^(E+K+o(1)); probes<=H^(E+o(1)), words O(log H). Bank guesses and resets dominated by v*m; any extra actual source/query materialization must be separately charged if not bit-local. Conditional machine inclusion, not a deterministic acquisition or CM lower bound. Direct uncompiled M is another option.

Example t=7/5,s=1/20,a=1/20,u=v=11/10,d=1, y=6/11,h=11/20 yields m=3/5,E=1061/1100=0.964545...,K=3/5,CM exponent <=1721/1100. For same explicit full-bank one-pair accounting under K<=3/5, h=t-y implies y>=17/20; E>=uv*y>=2057/2000=1.0285. Thus serial batching improves the constrained envelope but not necessarily the unconstrained time frontier. Hypothetical example is not a consequence of P=NP, and not a new unconditional lower bound.

## SCP-2 exact optimistic saturation
Remove all positive space, input, CM, and bank metadata costs; retain explicit count of checkpoints (at least one bit per record). Suppose previous recursive local envelope costs W^g on a W-step segment, g>0. Write w=u*g. E=t-y-h+v max(h,w*y), for 0<=y<=t, 0<=h<=t-y. At fixed y optimal h=min(t-y,w*y): slope -1 before and v-1 after. For y<=t/(1+w), E=t+((v-1)w-1)y; for y>=t/(1+w), E=v*w*y. Hence exact optimum t*min(1,v*w/(1+w)). With optional skip and direct previous-level whole-input use, normalized recursive coefficient g'=min(g, u*v*g/(1+u*g)). This is an optimizer of the stipulated exponent envelope, NOT a lower bound on actual algorithms. Also covers nonuniform group lengths at this level: group of B windows each W steps has duration D=B W, paid size M>=max(B,W^(u*g)), so M^v>=D^(v*u*g/(1+u*g)). Put alpha=min(1,v*u*g/(1+u*g)); sum_i D_i^alpha >= (sum_i D_i)^alpha by subadditivity for alpha<=1. Hence arbitrary unequal sequential group sizes with same pair costs cannot beat this optimistic time exponent. No claim for arbitrary overlapping or shared nonlocal verifiers, variable recursion depth, or CM-sensitive skipping of work.

Fix arbitrary polynomial SAT guarantee p>=2 (can always enlarge exponent), not a lower bound on its actual time. Assume every paid pair product uv>=p even granting other sign free, with fixed finite depth. Starting g=1, inductively g>=(p-1)/p: P=uv>=p, u<=P, so P*g/(1+u*g)>=P*g/(1+P*g)>=p*g/(1+p*g)>=(p-1)/p. Skip preserves invariant. Starting clock t=p, resulting optimized guarantee E>=p-1>=1 even if all workspace/input costs removed. Thus explicit serial batching (even unequal group sizes) cannot rescue HAP from arbitrary p when one expensive sign per pair persists. It can still reduce peak workspace. This does not exclude new signed rules with uv<p, improved actual initial caps, genuine shared multi-group verification, implicit representation, deterministic decision-only shortcut, or other trading calculus.

## Checks (executed using Python Fraction)
```python
from fractions import Fraction as F
from itertools import product
checks=0
for t,w,v in product([F(i,5) for i in range(1,16)],[F(i,10) for i in range(1,31)],[F(i,10) for i in range(10,31)]):
    ys=[F(0),t,t/(1+w)]
    found=min(t-y-h+v*max(h,w*y) for y in ys for h in [F(0),t-y,min(t-y,w*y)])
    assert found==t*min(1,v*w/(1+w))
    checks+=1
assert checks==9450
checks=0
for p in [F(i,2) for i in range(4,41)]:
    floor=(p-1)/p
    for u,v,g in product([F(1),F(3,2),F(2),p,2*p],[F(1),F(3,2),F(2),p,2*p],[floor,(floor+1)/2,F(1)]):
        if u*v>=p:
            assert min(g,u*v*g/(1+u*g))>=floor
            checks+=1
assert checks==1818
t,s,a,u,v,d,y,h=F(7,5),F(1,20),F(1,20),F(11,10),F(11,10),F(1),F(6,11),F(11,20)
m=max(h+s,u*max(y,s,a))
E=t-y-h+v*m
K=max(h+s,d*m)
assert (m,E,K,E+K,u*v*(t-h))==(F(3,5),F(1061,1100),F(3,5),F(1721,1100),F(2057,2000))
```
9450 optimizer profiles and 1818 invariant profiles zero discrepancies. Arithmetic tests not physical simulation.

## Literature and barriers
FLMV JACM 2005 manuscript https://lance.fortnow.com/papers/files/tst.pdf visually checked Cor 5.8, Lemma 6.1 Eq 22/23, Thm 6.2 and Cor 7.12: deterministic strict d<((c+2)/c^2-c)/2 (endpoint 6/5,1/2 slack 1/90); higher c+(ell-1)d<ell for fixed ell>=2. Theorem 7.11 statement has apparent reversed inclusion, proof/corollary clear. Diehl/van Melkebeek https://doi.org/10.4230/DagSemProc.06111.20 Theorem 7 visually checked pp.8-9 local QSAT reduction, polylog overhead. Buss/Williams https://doi.org/10.1007/s00037-015-0104-9 standard rule ceiling 2cos(pi/7), not universal. Public GitHub https://github.com/abhijit-mudigonda/automated-alternating-lbs uses LP annotations; https://github.com/lonsing/depqbf dependency scheme; neither establishes required new rule. Williams STOC 2025 square-root-space theorem https://doi.org/10.1145/3717823.3718225 does not promise simultaneous efficient time. Beame/Kornerup https://doi.org/10.4230/LIPIcs.ICALP.2023.17 CM separate from TS. 
Equality-world test: Aaronson/Wigderson https://www.scottaaronson.com/papers/alg.pdf Thm 5.1 visually checked p.23, A=TQBF, multilinear extension, NP^(A~)=P^A=PSPACE; also P^A=NP^A. Streaming and envelope invariant are compatible with oracle models given corresponding signed simulations/charged queries; no assumption of cheap quantitative signed guarantees follows from equality. Ordinary bit-local Cook encoding does not cover opaque oracle gates. Missing nonrelativizing/nonalgebrizing step would be shared multi-group verification using explicit ordinary gate semantics with fully charged acquisition and uniform coverage, or another genuinely different resource improvement, plus proof it cannot be transported to this equality world. Not established; no ETH/SETH.

## Registry proposal RLB-SCP-STREAMED-PAIRS
Scoped arithmetic obstruction and conditional simulation, not unrestricted lower bound. H reference, physical input H^a, original encoded N unchanged, bounded-word complete state. E=t-y-h+v*m, K=max(h+s,d*m), m=max(h+s,u max(y,s,a)), CM<=H^(E+K+o(1)), both signed rules exact all-bank, fixed depth. Space-free optimistic recurrence g'=min(g,uvg/(1+ug)), uneven sequential groups included with fixed pair costs, every uv>=p>=2 implies E>=p-1 from t=p. Verified 9450+1818 profiles. Review Resource/CLOCK/Synthesis: check local input/endpoint and reset semantics; first OPEN shared multi-group verifier or jointly cheap pair under arbitrary fixed p. Registry update pending if shared edit unavailable. No schedules or release changes.
