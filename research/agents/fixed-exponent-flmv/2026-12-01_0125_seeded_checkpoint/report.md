# Seeded checkpoint bank: remove the oracle alternation tax
2026-12-01 Pacific. PROJECT PROVED WITH SCOPE, independent review requested. P vs NP OPEN.

## Intake and novelty
Read AGENTS.md (1f921b4e), CURRENT_HANDOFF.md, previous 00:25 mixed-switching report (737fe3ea), registry RLB-004-FOCE/ITL/SCSE. SCSE uses a universal selected-event prefix replay from the beginning, with j-1 or j-2 blocks for replay. The improvement here is to guess a shared answer seed AND the first checkpoint bank in the SAME existential block, then universally choose a segment and a candidate query to challenge. For explicit SAT, the query-validation predicate embeds into the remaining Pi_(j-1) blocks for j>=3, so no witness bank and no extra alternation tax. This is a scope-specific stronger oracle-side obstruction, not an unrestricted separation. Primary attachments: FLMV 2005 Eq.(13), Thm2.1, Thm3.1, Lemma4.1, Thm5.4, proof of Thm7.11 and Cor7.12; Williams 2006 Lemma2.6 and Lemma2.7/Cor2.9, Thm4.5; Williams 2025 Thm1.1 and discussion pp20–22. Williams 2025 does NOT give simultaneous polytime and sqrt-space or unrestricted same-time RAM transfer. Literature cross-check: Buss–Williams 2015 https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/ addresses a specified alternation-trading proof system, not this new semantic seed contract. No external proof claim imported.

## 1. Exact contract
Fix a complete level-k source (k>=3) with quasilinear, bit-local resource-preserving transfer from Sigma_kTIME[n], or directly assume class-wide simulation. N is original encoded input length. Matched random-access Turing model, read-only source. Deterministic exact ordinary explicit CNF-SAT oracle controller. Complete writable state (including query tape, clocks, invocation counter and decoder scratch) at most S=N^(h+o(1)), h<1, queries of max encoded length M<=S. A fixed uniform decoder takes read-only guessed seed Z of W=N^(w+o(1)) bits and current event/call index and optionally charged source/current state; it supplies an answer bit in place of each oracle call. The actual correct transcript has at least one such seed for EVERY input, accepting and rejecting. Decoder costs charged in seeded deterministic replay clock T=N^(a0+o(1)), a0>=h; all hypothetical well-formed start states and seeds have bounded replay. Invalid seed syntax or out-of-bound transitions totalized/trapped, full initial and terminal semantics, no uncharged advice or access. Existentially guessing Z costs W time; no deterministic acquisition of Z is asserted or needed in this alternating simulation. Oracle answer validation uses explicit query syntax, standard assignment of variables with charged identifiers, quasilinear verification in M and soft-O(M) scratch; malformed queries defined NO. Clock and bank lengths constructible (take conservative rational exponent caps with strict slack).

## 2. Theorem (answer-only seeded checkpoint speedup)
For every fixed j>=3 the above oracle controller has both Sigma_j and Pi_j simulations in
soft-O(W + (T S^(j-1))^(1/j) + S).
At exponent level f_C(j)=max(w,h+(a0-h)/j). In particular, for complete k>=3, w<1 and a0+(k-1)h<k are unconditionally incompatible. No P=NP assumption.

Proof. For each desired output bit d independently, guess Z and the complete bank of B+1 clocked configurations of seeded deterministic replay (including initial state and a terminal state with bit d) in the FIRST existential block. Charge W+O(BS). Pad the replay to T ticks with an absorbing terminal; include all state needed for seed access and counters. The next universal block chooses a segment, an absolute event time within the segment, an explicit candidate CNF y of length <=M (with length prefix and padding), a candidate answer c in {0,1}, and an assignment z of M+polylog overhead bits to challenge c=0. Invalid challenge encodings are ignored, but endpoint check still required for every valid segment. Charge soft-O(S+log T) for challenge. For the chosen segment replay using only supplied endpoints, read-only x, Z and challenge; let P say its endpoint is correct, Q say the selected tick is not an oracle call or its actual query/decoded answer is not exactly (y,c). P and Q are deterministic local predicates of time soft-O(T/B+S), space soft-O(S); charge copying selected endpoints and comparing query bits. If c=0 require P AND (Q OR NOT SatAssign(y,z)), a deterministic predicate. If c=1 require P AND (Q OR SAT(y)). By FLMV Eq13 / Williams Cor2.9, P,Q (or the c=0 combined predicate) have Pi_(j-1) implementations with time soft-O(((T/B+S)*S^(j-2))^(1/(j-1))+S) in the matched RA model; no need to copy source, seed, or the full bank into that local replay. For c=1, SAT(y) is NTIME[soft-O(M)], so is Pi_(j-1)TIME[soft-O(M)] by an empty first universal block and padding, because j-1>=2. Pi_(j-1) is closed under constant conjunction/disjunction with sum of branch time bounds: pair the games' moves by matching polarity; two winning strategies for the appropriate player combine, or use the winning component for OR. Thus the combined test uses the same Pi_(j-1) block pattern; merge its FIRST universal block with the segment/query selector. Total j blocks. This is the key saving relative to SCSE prefix replay. For soundness all endpoints agree, hence the bank is the unique replay for Z by induction; if any decoded answer is false choose its actual tick, query, and decoded bit, with a falsifying assignment if a YES witness exists for a claimed NO. For a false YES, no existential witness exists. Therefore all decoded answers correct, real output d. Completeness: choose true seed and true bank; every challenge passes. Both output predicates have Sigma_j simulations; complementation gives Pi_j too. Choose B approximately (T/S)^(1/j); balance BS with inner speedup. All clock, space and input-access costs explicit. Strict sublinear exponent contradicts FLMV Thm2.1 via class inclusion and matched transfer. This proof does not require positive witness retrieval from Z; SAT witness guessed only in selected challenge, using an EXISTING inner existential block. For j=2 that block is not available, so no unconditional answer-only claim at j=2. With actual SAT decider of exponent p (contradiction hypothesis P=NP), evaluating universally chosen y during universal phase gives at j=2 or higher a conditional bound max(w,beta*p,h+(a0-h)/j) independent of u; release its workspace before local checkpoint replay. For j>=3 the unconditional bound above dominates.

## 3. New near-frontier obstruction
Apply Williams Lemma2.6 to the same source class after each prior switch, with strict slack on the finite steps; padding scales the ENTIRE profile including w. Set f_j=f_C(j), A_k=1, e_j=A_j f_j, A_(j+1)=A_j e_j. Finite e_j<1 impossible. Let delta=1-h, D_k=h+k*delta. Suppose a0<=D_k+eps, 0<=eps<=delta/3. If w<1/(1+eps/k), then f_k<=1+eps/k and f_(k+1)<=max(w,1+(eps-delta)/(k+1))<1/(1+eps/k). The latter strict inequality follows from eps*(2k+1)-k*delta+eps*(eps-delta)<0 for k>=3. Thus e_(k+1)<1 (or already e_k<1), including the equality e_k=1 case by arbitrarily small positive slack in Williams Lemma2.6. Necessary:
w >= k/(k+eps).
If a0<D_k directly, w>=1. Prior thin-strip result C_(k-1)(h)<D_k and D_k-C<=2delta/(k-1). Consequently for fixed h<1 and near-frontier weighted clock v=C_(k-1)(h)+o(1), with seeded replay a0<=v+o(1) in exponent, ANY such seed must have w>=1-o(1/k). Sublinear w bounded away from 1 cannot realize the proposed mixed-squeeze controller. Even before P=NP, this removes a broad class of prospective compressors.

## 4. Explicit run-length construction and consequence
For an arbitrary adaptive controller whose actual SAT answer sequence has R runs of identical bits (R>=1 unless no calls), encode first bit and sorted boundaries of the runs in O((R+1)log T) bits. Include number of calls/end sentinel. Decoder with invocation index and random access to immutable guessed seed uses binary search, O(polylog T) time per query and O(log T) scratch; malformed lengths, indices and clocks trap, every genuine trace covered. No requirement to compute the true descriptor deterministically; alternating simulation guesses it. Thus w=r for R<=N^(r+o(1)), a0 equals charged ordinary replay exponent up to polylogs. Any monotone strengthening/weakening query phase has at most two answer runs; R<=2*(number of phases), even for adaptive control. Hence a0<D_k implies no all-input controller with sublinear phase or answer-run bound, regardless of max query size or number of calls. At near frontier the run exponent must approach 1 within o(1/k). This is not an unconditional lower bound on arbitrary answer runs or transcript entropy, nor on unrestricted SAT. Short queries alone do not bound runs: alternating contradictory and satisfiable unit queries yields arbitrarily many runs but is itself cheap to decode from index. General compressed seeds, not run-length alone, are the obstruction.

## 5. Exact profile tests and finite audit
Previous mixed example k=12, h=.8, a0=3.175=127/40. With any seed exponent w<=479/480 (e.g. .9), f_C(12)=479/480<1: now unconditionally forbidden. Even a0=3.25=13/4 (above D12=3.2), w=.9 yields f_C(12)=241/240, f_C(13)=257/260, product=61937/62400<1. These are hypothetical cap exclusions, not actual controller data.
Executed Python exact Fraction tests: 256 actual adaptive paths, 36,864 candidate seed+bank cases, 8,190 run-length encodings, 3,168 exact two-level margin cases; zero discrepancies. Finite tests verify local challenge logic and arithmetic, not all-machine asymptotic proof. No native benchmark replay, physical memory or CM measurement. This is a source-level general theorem. Reproducible checker below.

## 6. Contradiction hypothesis only / first OPEN
Assume P=NP, so FLMV Thm3.1 gives fixed finite p,u for SAT/NTIME linear, conventional higher-level collapse via Lemma4.1 costs p^k (with slack). No universal fixed PH exponent. A SAT decider program is a compact description of the transcript but does not provide cheap random-access answer decoding: computing each answer costs M^p or replaying prefixes; that cost must enter a0. P=NP supplies polynomial self-reduction for witnesses but no near-frontier time, space, or succinct transcript acquisition. Neither the 2025 space-only theorem nor Theorem5.4's separate near-linear conondeterministic slowdown supplies the missing profile. The present theorem actually rules out a broad proposed bridge if its answer seed is too short. Next decisive test: derive near-frontier controllers with beta->0 and no cheaply decodable sublinear seed (or derive genuinely new nonrelativizing compression not fitting this model). Audit whether arbitrary solver-dependent controller semantics imply a low-cost seed or an alternative structural interface. No ETH/SETH, FP=#P, or separation claim. RLB-004-SCSE supplement, independent reconstruction requested; no public release.

```python
from fractions import Fraction as F
from itertools import product
from random import Random
from bisect import bisect_right
rng=Random(20261201)
T=4; S=3; checked=0; paths=0
for _ in range(64):
    tab={(x,t,s):(rng.randrange(-1,4),rng.randrange(S),rng.randrange(S))
         for x,t,s in product(range(4),range(T),range(S))}
    for x in range(4):
        real=0
        for t in range(T):
            y,s0,s1=tab[x,t,real]; real=s1 if y>0 else s0
        accepted=set()
        for seed in product(range(2),repeat=T):
            for mid,end in product(range(S),repeat=2):
                checked+=1; good=True
                for lo,hi,start,finish in [(0,2,0,mid),(2,4,mid,end)]:
                    state=start; events={}
                    for t in range(lo,hi):
                        y,s0,s1=tab[x,t,state]; c=seed[t] if y>=0 else 0
                        if y>=0: events[t]=(y,c)
                        state=s1 if c else s0
                    P=state==finish
                    for t,y,c,z in product(range(lo,hi),range(4),range(2),range(2)):
                        Q=events.get(t)!=(y,c)
                        R=P and (Q or (any((y>>w)&1 for w in range(2)) if c else not ((y>>z)&1)))
                        good &= R
                if good: accepted.add(end)
        assert accepted=={real},(x,real,accepted)
        paths+=1
runs_checked=0
for n in range(1,13):
    for bits in product(range(2),repeat=n):
        boundaries=[i for i in range(1,n) if bits[i]!=bits[i-1]]
        assert tuple(bits[0]^(bisect_right(boundaries,i)%2) for i in range(n))==bits
        runs_checked+=1
h=F(4,5); k=12; a=F(127,40); w=F(9,10)
f=lambda j,a,w:max(w,h+(a-h)/j)
assert f(k,a,w)==F(479,480)<1
assert f(k,F(13,4),w)*f(k+1,F(13,4),w)==F(61937,62400)<1
checks=0
for k in range(3,201):
    for h in (F(0),F(1,10),F(4,5),F(99,100)):
        d=1-h; D=h+k*d
        for frac in (F(0),F(1,10),F(1,4),F(1,3)):
            e=d*frac
            threshold=1/(1+e/k)
            assert (1+e/k)*(1+(e-d)/(k+1))<1
            w=threshold-F(1,10**6)
            assert f(k,D+e,w)*f(k+1,D+e,w)<1
            checks+=1
print('adaptive paths',paths,'seed+bank cases',checked,'run encodings',runs_checked,'exact 2-stage cases',checks)
print('prior f12',F(479,480),'second example e13',F(61937,62400))
```
