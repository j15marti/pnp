# CM-BAC-1 | Burst-aware alternating checkpoint speedup
2026-12-01 19:50 Pacific | Cumulative Memory Transfer | PROVED WITH SCOPE; independent review requested; P vs NP OPEN. No priority claim.

Intake: AGENTS.md, CURRENT_HANDOFF.md (f9eb1a35f78fb6170b6d23029fd30f47a1064519), pvsnp manuscript.tex (c043828600f3f38c5b159c020195c954c6b359da), recent main commits, SUT-WF-1 and CST-1 read. Manuscript already proves hybrid CM checkpointing; this is a separate extension using short high-memory episodes and small boundary configurations. External reviewer/Drive intake incomplete. No native benchmark, guard/root or physical runtime measurement.

## 1. Model and theorem (unconditional)
Fix a uniform deterministic, bit-charged random-access machine in the manuscript's canonical complete-configuration model. Original read-only input length N. All retained mutable state, routing, discovery, failed paths, messages, clocks, allocated or occupied cells according to the stated convention, and address metadata included. Assume polynomial clock T and polylog serialization/address overhead. A segment of q steps with endpoint representations of sizes a,b is initialized, simulated, and checked in soft-O(q+a+b) time; for a segment capped at R storage, extra workspace soft-O(R) (including endpoint decoding), with immutable banks accessed virtually. For high segments use the uncapped time-limited version: a bounded-word RAM dictionary implementation grows by at most polylog bits per elementary transition from its initial state. No free external store or oracle responses. Start state is blank apart from O(polylog N) control; the final halt label is checked without materializing a terminal snapshot.

For each true input (or separately each false input) suppose its actual deterministic run has a partition into low stretches with configuration size <= R and at most J high episodes of length <= H. High episodes have endpoints <= R, except that the terminal halt need not have small state. All low stretch boundaries are small. Define C_lo as the cumulative configuration sizes on low stretches, counting shared endpoints at most a constant number of times; take a uniform bound. All caps polynomially constructible and independent of input labels. This is a property of actual runs, not a promise about accepting guessed states; deterministic soundness will be unconditional. For k>=2 define
  Z = min over integer q>=1 of [C_lo/q + (J+1)R + ((q+R)R^(k-2))^(1/(k-1)) + H + R]
up to polylog overhead, with q capped at T and direct simulation or trivial adjustments when T< R. Then a k-block alternating verifier of that polarity has branch time soft-O(Z). More simply using equally spaced low checkpoints:
  Z <= soft-O((T R^(k-1))^(1/k) + (J+1)R + H)
for 1<=R<=T. If C_lo>=R^2 and q chosen at the balance is <=T, the first term improves to (C_lo R^(k-2))^(1/k); if C_lo<R^2 choose q=R. If q>T, there is no need for internal low checkpoints; the same expression or the equal-spacing cap can be used with appropriate rounding. In particular one can always use the displayed minimization with q=min(T,chosen). An exact final time cap rather than a resource product is used.

Proof. Existentially guess halt time, ordered partition, high/low tags, all internal boundary configurations, and offsets. For low stretches, split into q-index complete windows and choose one minimum-size state per complete window, as in the manuscript's low-memory selection lemma; two adjacent minima are separated by <=2q+O(1), start/end gaps likewise. Summing disjoint windows costs <=C_lo/q. Each low-stretch boundary costs <=R, with O(J+1) such boundaries; log-size records are charged, and configuration/control size is at least one. Alternatively equally spaced cuts cost O((T/q+J+1)R). Enforce total bank size, endpoint size, time ordering, segment length/type and halt caps before branching. In particular all malformed guesses are rejected within the same clock. Universally choose an interval. High intervals: initialize the small left endpoint, replay at most H steps and compare with right endpoint, or check the actual terminal label if last. Cost soft-O(H+R) including all bit operations. Low intervals: the segment predicate is deterministic time soft-O(q+R), space soft-O(R); reject if it exceeds the low-space cap or does not reach the exact endpoint at the specified time. If k=2 replay directly. Otherwise apply the standard (k-1)-block universal-first deterministic speedup (Diehl-van Melkebeek Eq. 3-4), merging its first universal block with interval choice; time soft-O(((q+R)R^(k-2))^(1/(k-1))). In the high branch pad with vacuous quantifiers. Initial configuration is forced and internal endpoints must be exact: by induction over the ordered segments, all checks pass iff the claimed halt and label are correct. Invalid guesses cannot use the trace promise to bypass checks. For the opposite initial quantifier, verify the opposite halt polarity and complement. This gives a Pi_k simulation when the property holds on every rejecting run, with no property needed on accepting runs. If it holds for both, obtain both polarities.

For equal spacing, set q approx (T^(k-1) R)^(1/k), lying between R and T; then T R/q = (q R^(k-2))^(1/(k-1)) = (T R^(k-1))^(1/k). For the CM form use q approx C_lo^((k-1)/k) R^(-(k-2)/k), or the capped minimization. Each bank remains present on the branch: it is counted in alternating time when written and in retained space/CM when physically resident. Inner simulations access it via charged random access as in DvM, not by reading it anew in full. The bound is a simulation with alternations, not a deterministic route-discovery algorithm.

## 2. Full QSAT exclusion and distinct new crossing
For fixed k>=2 use the full appropriate QSAT_k encoding (not terminal CNF at universal parity), with N original encoded length. Suppose a deterministic solver has uniform rejecting-run caps T=N^(tau+o(1)), R=N^(rho+o(1)), J<=N^(j+o(1)), H<=N^(theta+o(1)), with 0<=rho<=tau. Under the model above, exclude
  max((tau+(k-1)rho)/k, j+rho, theta) < 1.
Here J+1 rather than J handles the zero-episode case. If the low CM balancing choice applies, replace the first term by (mu_lo+(k-2)rho)/k, with C_lo=N^(mu_lo+o(1)); otherwise use the explicit minimization or equal spacing. The transfer applies to arbitrary algorithms in the specified random-access machine class, not merely DAG pebblers. Proof: virtually apply the DvM local quasilinear QSAT_k reduction at alternating time scale t (e.g. fixed t=n^A). Decoder adds polylog time per step and additive polylog space, preserving the partition with widened R, H and low CM by polylog factors. Choose A large if necessary for input/control overhead; never materialize the formula. Complement the rejection verifier to get Sigma_kTIME[t] subset Pi_kTIME[o(t)], violating DvM Lemma 5. All k fixed before n grows. Source: https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf pp. 6-9, visually checked Eq. 3-4 and Lemma 5 and local reduction. No priority claim.

Strict illustrative profile k=4, tau=7/2, rho=1/20, j=1/10, theta=9/10, peak sigma=9/10. z=max(73/80,3/20,9/10)=73/80=.9125 <1. A simultaneous CM upper exponent is max(tau+rho, j+theta+sigma)=71/20=3.55. Classical z=(tau+3sigma)/4=1.55 and manuscript hybrid z=(mu+2sigma)/4=1.3375 both fail. Thus a strict numerical crossing for a hypothetical full QSAT profile not excluded by those two inequalities. No actual full QSAT caps derived. New information is the residence-time geometry, not an independently optimized space minimum.

## 3. Falsifier: same T/S/CM exponents do not determine burst geometry
For N powers of a fixed integer scale, take T approx N^3.5, background residency R approx N^.05, peak S approx N^.9. One trace has one up/down ramp of O(S) steps (unit change per step); all other times maintain R. Another has the same ramp and a plateau at S for N^2.65 steps. Both obey bounded memory change, T exponent 3.5, S exponent .9 and CM exponent 3.55 (background contribution dominates or ties). At threshold R, one has high episode exponent .9 and the other 2.65. For any low threshold exponent <.9, the long high plateau persists. These are realizable dummy-memory traces of machines deciding a constant function, with polylog control overhead. They do not prove computational hardness or a universal impossibility of other segment schedules. They refute inferring the specific short-burst guarantee from just the three global resource exponents.

## 4. Resource transfer and marked P=NP attempt
Physical memory for the actual algorithm includes read-only N if chosen: CM_phys<=CM_work+(T+1)N. With actual peak S, CM_work<=soft-O(C_lo+J H S+(J+1)R), or <=(T+1)S. Include source generation, all failed transitions, acquisition, messages, caches, counters, decoder and replay. The alternating verifier's complete per-branch time is Z; its bank, scratch and retained communication may occupy soft-O(Z) bits on a compatible model, so safe per-branch CM soft-O(Z^2) plus input residency. This is not a bound on deterministic circuit gates for the alternating verifier (would need quantifier elimination). For actual deterministic bounded-word RAM time T, a conservative ordinary circuit simulation is soft-O(T(N+T)) using explicit memory multiplexers and address comparisons; fixed multitape bit-TM has soft-O(N+T) gates by Pippenger-Fischer. These are separate compatible models, not mixed minima.

MARKED ASSUMPTION: P=NP, one ordinary fixed SAT solver of time M^p for arbitrary fixed p>=1. Naive fixed-k recursive collapse by quasilinear nondeterministic computation-to-SAT reductions gives conservative T=N^(p^k+o(1)), safe peak space O(T) and CM O(T^2), with no guarantee on R,J,H. The solver can maintain a long live buffer, and polynomial runtime alone does not imply short high-memory episodes or cheap recovery. Even a gratuitous buffer can be removed from some implementations, which is not a theorem that all essential state admits cheap decomposition. Need source-specific structural G that makes high-memory excursions short with small boundaries AND keeps low work exponent below k-(k-1)rho, or a different trade. Quantifier order: fix p, choose fixed k, then all N; no independent minima. Kannan theorem forall h exists L_h in Sigma2 intersect Pi2 outside O(n^h) circuits (https://hdl.handle.net/1721.1/149016); no b(2h)<=b(h)+A(p) proved. FLMV c<phi with sufficiently small simultaneous space (https://doi.org/10.1145/1101821.1101822); DvM randomized QSAT c<k with appropriate small space (https://doi.org/10.1137/050642228); our deterministic burst theorem is not a randomized extension. No ETH/SETH/FP=#P. Actual unrestricted forbidden-region entry NONE.

## 5. Reproducible finite checks
Executed Python 3 exact checks: 10,760 trace partitions and 63,080 exact rational exponent balances, 0 assertion failures. This checks partition combinatorics and equal-spacing optimization only, not machine correctness or empirical QSAT speed. Reproduce:
```python
from itertools import product
from fractions import Fraction as F
cases=0
for t in range(1,9):
 for ds in product((-1,0,1),repeat=t):
  s=[1]
  for d in ds:s.append(s[-1]+d)
  if min(s)<1 or max(s)>5 or s[-1]!=1:continue
  for R in range(1,5):
   bursts=[];i=1
   while i<t:
    if s[i]<=R:i+=1;continue
    a=i-1
    while i<t and s[i]>R:i+=1
    bursts.append((a,i))
   for L in range(1,6):
    seg=[];last=0
    for a,b in bursts+[(t,t)]:
     u=last
     while u<a:
      v=min(a,u+L);seg.append((u,v,0));u=v
     if a<b:seg.append((a,b,1))
     last=b
    assert seg[0][0]==0 and seg[-1][1]==t
    assert all(seg[j][1]==seg[j+1][0] for j in range(len(seg)-1))
    assert all(max(s[a:b+1])<=R and b-a<=L for a,b,h in seg if not h)
    assert all(s[a]<=R and s[b]<=R for a,b,h in seg)
    assert len(seg)<= (t+L-1)//L+2*len(bursts)+1
    cases+=1
print(cases)
cases=0
for k in range(2,21):
 for t in range(1,81):
  tau=F(t,20)
  for r in range(t+1):
   rho=F(r,20)
   l=((k-1)*tau+rho)/k
   z=(tau+(k-1)*rho)/k
   assert rho<=l<=tau
   assert tau+rho-l==z==(l+(k-2)*rho)/(k-1)
   cases+=1
print(cases)
```

## 6. Barriers and first OPEN
Checkpointing and deterministic replay are abstract computation properties and can relativize if same-cost oracle access is allowed on both sides. No nonrelativizing bridge. Explicit Boolean source-aware compression of essential live state and causal replay (including acquisition) is indispensable; counting/large truth-table properties alone are not useful unrestricted circuit lower bounds, no natural-proofs bypass shown. No algebrization bypass (Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/). First OPEN: derive actual uniformly bounded J,H,R and low-work cap for full QSAT from the one arbitrary fixed p, not from a selected easy trace or promise about the optimal pebbling of a particular computation DAG. Joint peak/CM/time/gate ledger retained. Proposed registry ID RLB-CM-BAC-BURST: above full QSAT conditional resource exclusion, proved within canonical model; illustrative numbers hypothetical, trace falsifier scoped. Role-owned-only latest instruction respected; shared registry update pending coordinator, no peer files overwritten. Independent reconstruction requested.
