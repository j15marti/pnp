# LCE-1 | Low-cut excursion alternation trading
2026-12-01 21:11 Pacific | Alternation Trading Audit | PROVED WITH SCOPE; independent reconstruction requested. No priority claim. P vs NP OPEN.

Intake: AGENTS.md; research/coordination/CURRENT_HANDOFF.md; pvsnp documents/alternation_squeeze_2026-11-30/manuscript.tex (model, Sections 3–6); recent commit metadata through 2affa248fc835641f12eb2ef057de34eba79d424; APC-1 (18b26b4de470f165e84a542fafe824cbbb92d08f), LLC-1 (a9b4dc0acb7067d5f255bbfd2cf01f0bb14c976b), KPS-1 (4462396a48a8d68b1059d7fb6e84689713451d22) reports. External reviewer/Drive intake incomplete. No native SAT instances used. Proposed registry ID RLB-LCE-LOW-CUT-EXCURSION; registry integration requested via #328, no peer-owned files edited.

## 1. Scoped model and theorem (unconditional)
Use the manuscript's uniform deterministic random-access bit/word machine with read-only original input of encoded length N, polynomial clock T, polynomial addresses, canonical configuration serialization and local replay in polylogarithmic overhead per transition plus serialized endpoints. Add the contract that charged occupancy can be monitored per transition in polylogarithmic time and additive polylogarithmic space (e.g. maintained nondefault-cell count with a dictionary). Include control, addressing, caches, routing, failed attempts, SAT execution and all other writable state. Low threshold s>=1, s<=T, is a computable bound on charged occupancy; canonical low descriptions have soft-O(s) bits. Initial state is low. D>=1 bounds the maximum consecutive number of high (occupancy >s) configurations on every actual input run, counting all phases and not averaging across inputs. T,s,D can be rational-power upper budgets with polylog overhead. No low checkpoint is required to be known in advance.

For fixed k>=2, the language decided by this machine admits either initial polarity of a k-block alternating verifier with branch time
 B = soft-O_k((T s^(k-1))^(1/k) + D).
The alternation count is k, not 2k-1. This is not a deterministic algorithm to discover checkpoints. The theorem replaces peak space in the checkpoint bank term by the low threshold, and pays the maximum excursion duration separately.

## 2. Totalize the low-cut promise before polarity reversal
The actual-run hypothesis alone cannot justify negating a promise verifier on arbitrary guessed configurations. Define an explicit deterministic monitored transition system: from any syntactically valid low state, track the consecutive high-state count, resetting on a low state. On exceeding D consecutive high configurations, illegal address/control, or timeout, enter a low absorbing reject marker. On ordinary halt use a low absorbing marker carrying the decision bit. All markers have canonical low encoding. Pad the logical clock to T. A marker is a terminal outcome, not free physical deletion of a live buffer: direct segment replay can stop on a marker and compare it, or release touched cells with a charged sweep. For the actual run the high-streak abort never triggers and the final marker carries the original decision. For arbitrary low starts (and either marker) every high gap has at most D consecutive high configurations, independent of whether that start was reachable from the true initial state. Restore/validate a low start in soft-O(s) time, reset the high counter there, and simulate L logical steps in soft-O(L+s) time (including monitoring; clearing touched cells, if used, also fits this cost). The modified system is deterministic, time-indexed, and uses the same transition rule after every low cut. A high endpoint can be compared with a proposed low target by testing low status and canonical equality; no full high endpoint must be supplied. Malformed start/target encodings are handled explicitly as invalid (reject equality, accept inequality), outside the well-formed recursive predicate.

Counterexample without totalization: let a low state a transition into a high state that persists forever; let b be a different low state. A long interval has no permitted short-gap low partition. An existential certificate of mismatch may fail even though the endpoint differs from b; its negation would incorrectly certify equality. Thus simply assuming good sparse checkpoints on the actual accepting computation is insufficient for the alternating polarity merge.

## 3. Exact splitting and alternation
Fix fanout f>=1. For a segment of length L starting at a valid low state, let q=ceil(L/f). At each internal grid time jq<L choose the last low state at or before jq. Remove duplicates and the initial endpoint. There are at most f-1 interior cuts. Each resulting gap has length <=q+D+1: the last grid time with the preceding snapped point is at most D+1 after that point, and the next grid time (or final endpoint) at most q later. Cuts and states are guessed, not discovered by a deterministic oracle. Enforce ordered times, low encodings and the gap bound.

For equality of the deterministic final state to a proposed low endpoint, guess such a bank existentially, universally select a child, and test equality for that child's endpoints. For inequality, guess the same type of bank, require equality on all preceding children and inequality on the last. Actual valid trajectories supply witnesses for either true signed predicate; any successful bank is sound by deterministic concatenation, even if some guessed endpoints were unreachable. Terminal comparison is direct replay. Both signed predicates are exact at every layer by induction, since monitoring supplies the partition guarantee even from off-trace low starts. A universal-first verifier for either predicate is obtained by complementing the existential-first verifier for its opposite. Thus after universal selection use a universal-first child verifier and merge adjacent universal blocks. With j=k-1 split layers the result uses <=j+1 blocks, and complementation yields the other initial polarity. All guessed banks, timestamp/index bits, malformed guesses, deterministic checks and routing are charged along each branch; only one selected interval is replayed. The original read-only input and earlier banks are randomly accessible with charged bit-local operations, not copied for free.

Per layer bank cost is soft-O(fs). After j layers the leaf length is <=T/f^j+O_k(D+1), by iterating ceil(L/f)+D+1. Direct replay costs soft-O(s+leaf length). Pick f=max(1,ceil((T/s)^(1/k))). The total branch time is soft-O_k((T s^(k-1))^(1/k)+D), including the endpoint initialization and comparisons. Branch writable space <=soft-O(B) and branch cumulative writable memory <=soft-O(B^2) (count earlier banks and branch choices). These are alternating branch bounds, NOT deterministic time/space bounds. A branch with all quantified choices supplied can be unrolled as an ordinary Boolean computation with a conservative soft-O(B(N+B)) gate bound using multiplexers for read-only source access and at most O(B) occupied work cells, with no assertion of an equally small circuit for the entire alternating decision. On a real deterministic input trace the safe simultaneous ledger remains T, S<=soft-O(s+D) when growth is polylog per step, CM<=(T+1)S; the general conservative ordinary gate simulation is soft-O((N+T)^2), not an independent optimum. Monitor overhead on the actual trace is polylog per step. No SAT answers or oracle computations are free.

## 4. New excursion-duration exclusion for full QSAT
For original encoded length N write T<=N^(tau+o(1)), s<=N^(beta+o(1)), D<=N^(gamma+o(1)). The alternating exponent is z=max((tau+(k-1)beta)/k,gamma). Under the local reduction contract of Diehl–van Melkebeek (Eq.3–4, Lemma 5, Theorem 7, primary PDF pp.7–9), simulate the hypothetical full QSAT_k solver on the virtual quasilinear reduction from Sigma_k linear time; retain the original solver's logical-step clock and occupancy monitor. Each source-bit access costs polylog time and additive logarithmic workspace. The virtual source need not be materialized. The alternating verifier simulates these accesses at its terminal replay, preserving exponents and final polarity. Consequently an all-input solver in the matched model cannot simultaneously satisfy
 tau+(k-1)beta<k AND gamma<1.
This excludes a duration profile, not just a peak-space profile. In particular if tau+(k-1)beta<k is certified, then for every fixed eps>0 the maximum high-excursion length over inputs is not O(N^(1-eps)). This applies to correct unrestricted QSAT_k solvers, conditional on the explicit monitor/replay contract. No priority claim and no transfer to arbitrary unit-cost RAM or oracle-gate SAT. Primary: https://doi.org/10.4230/DagSemProc.06111.20 (visually checked pp.7–9); FLMV https://doi.org/10.1145/1101821.1101822 remains a separate simultaneous SAT bound. Kannan/Cai–Watanabe fixed circuit lower bounds https://doi.org/10.1137/S0097539703422716 do not follow from this alternating verifier.

Numerical strict improvement over peak/CM checkpoints: k=6, tau=4, beta=0.1, gamma=0.7, sigma=0.7, mu=4.7. Classical z=(4+5*0.7)/6=1.25; manuscript hybrid z=(4.7+4*0.7)/6=1.25. LCE z=max((4+5*0.1)/6,0.7)=0.75. A toy trace realizes the exponent profile by repeating triangular pulses, writing then deleting N^0.7 bits in Theta(N^0.7) steps per pulse and repeating for Theta(N^4) total time. Logs, counters and addresses add polylogs; pulse area Theta(N^1.4) gives CM N^(4.7+o(1)). This is a numerical crossing realized by a toy trace, not a QSAT solver. For the APC-1 sustained plateau, D is of order the plateau duration at thresholds below its space; no contradiction to APC-1. Peak-space and average-residency exponents alone do not imply LCE's recurrence of cheap cuts.

## 5. Marked contradiction attempt only
Assume P=NP with one fixed uniform ordinary SAT machine time O(M^p), arbitrary finite p>=1, in a compatible bit model. With paid quasilinear computation-to-SAT encoding in that model, the ordinary fixed-k collapse gives a conservative exponent tau_k=p^k (polylog slack; if the supplied solver is not in the matched model charge the conversion first). It gives neither a subcritical common tau nor a recurrent low-state threshold/duration. Serial four-kernel budget T<=soft-O(E+sum M_i^p) includes all preprocessing, failed routes, encoding, communication, routing and decoding; peak S<=soft-O(T+N), CM<=(T+1)S, gates<=soft-O((T+N)^2) are safe without a stronger structure theorem. The monitor cannot fix a bad solver by aborting its real run: such aborts could alter its output. First OPEN: derive a correct all-input ordinary solver from fixed p with tau+(k-1)beta<k and gamma<1 for some fixed k, or a separate decision-specific gate contraction b(2h)<=b(h)+O_p(1). h is Kannan circuit hardness, not k. No recurrence follows from LCE. KPS-1 provides an exact b_*(h)=h+1 floor for its own canonical depth-three family, so additive recurrence would suffice but is not derived.

Relativization stress: LLC-1's explicit-query collapse countermodel forces query buffers of size Omega(N/log N) infinitely often; with bounded per-step growth, any threshold N^beta, beta<1, has a high excursion of length N^(1-o(1)) on those executions. Thus the cheap-cut promise cannot be obtained solely from common black-box collapse exponents in that model. The LCE proof is a checkpoint rule, not a genuinely nonrelativizing bridge. Natural proofs: no largeness/usefulness property on truth tables is established. Algebrization: no bypass; ordinary-gate-specific contraction still needed. No ETH/SETH, FP=#P or cryptographic hardness premise.

Network: Delta extracts verified phase boundaries; Sigma proposes low-state bank hypotheses; Theta routes a selected interval; Pi validates exact signed transition predicates; G would have to derive recurrent low-state representations from actual ordinary Boolean internals; CLOCK charges all states and activity. The LCE alternation verifier may guess banks but the deterministic solver must not count those guesses as free discovery. Actual unrestricted forbidden-region entry by a constructed solver: NONE.

## 6. Reproducible finite checks (executed Python 3)
The first loop checks exact positive/negative recursive verifier semantics, including off-trace low starts, across all 4-state deterministic maps, 3 excursion budgets, 9 segment lengths, 3x3 low endpoints including abort, 3 recursion depths, both signs. The second checks grid snapping across every binary low/high profile of lengths 1..14 and fanouts 1..7. This is finite regression, not proof of general SAT performance.

```python
from itertools import product
from functools import lru_cache
low=(-1,0,1)
checks=0
for trans in product(range(4),repeat=4):
 for D in (1,2,3):
  @lru_cache(None)
  def run(x,L):
   s=x; streak=0
   for _ in range(L):
    if s==-1: break
    s=trans[s]
    streak=0 if s in low else streak+1
    if streak>D:s=-1
   return s
  @lru_cache(None)
  def E(depth,x,L,y,positive):
   if depth==0:return (run(x,L)==y)==positive
   cap=(L+1)//2+D+1
   if L<=cap and not E(depth-1,x,L,y,not positive):return True
   for t in range(1,L):
    if max(t,L-t)>cap:continue
    for c in low:
     if not E(depth-1,x,t,c,False) and not E(depth-1,c,L-t,y,not positive):return True
   return False
  for L in range(1,10):
   for x,y in product(low,repeat=2):
    for depth in (1,2,3):
     for sign in (False,True):
      assert E(depth,x,L,y,sign)==((run(x,L)==y)==sign)
      checks+=1
print('monitored exact polarity checks',checks)
grid=0
for L in range(1,15):
 for bits in product((0,1),repeat=L):
  lows=sorted(set([0]+[i+1 for i,b in enumerate(bits) if b]+[L]))
  D=max(b-a-1 for a,b in zip(lows,lows[1:]))
  for f in range(1,8):
   q=(L+f-1)//f
   cuts=sorted({0,L}|{max(x for x in lows if x<=t) for t in range(q,L,q)})
   assert len(cuts)-2<=f-1
   assert max(b-a for a,b in zip(cuts,cuts[1:]))<=q+D+1
   grid+=1
print('grid profile checks',grid)
```

Observed: 373248 monitored exact polarity checks, 229362 grid profile checks, zero assertion failures. The grid checker treats the final time as a synthetic endpoint, not necessarily a low actual state; only interior cuts are snapped.
