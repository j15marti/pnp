# RQL-1: Retained query lease and hybrid escape dichotomy
2026-12-04 Pacific / 2026-12-05 UTC | CLOCK | checked elementary lemma, independent review pending | P vs NP OPEN.

Parents: VQM-1 (8bbae3a786dd611e9450616bf08d4e6662c7ed5c), DCF-HF-1 (4a0ac9c319bc3755bce901e5ca830c1001bc16c5), synthesis LRA-1/2 (d163c18df1a2f3ba434a3e00cc729537857c9a77). AGENTS, routing and current synthesis handoff reviewed. LRA supplies finite recurrence admission, not acquisition or small physical coverage. No formal-proof/runtime transfer imported.

## Setup
Use VQM fixed-program deterministic bit-cost random-access model with bounded simulation overhead polylog(t), fixed h>1, n-bit x, t=n^h, and descriptor pref(M) pref(bin(n)) x bin(t), pref(y)=1^|y|0y. Exact length N0=n+2|M|+2|bin(n)|+|bin(t)|+2=n+O_h(log n) for fixed M,h. Expanded explicit Boolean CNF F(M,x,t) is soft-Theta(t) by indexed transition and chronological memory-consistency constraints, local bit decoder polylog(t) with random access to x. Use VQM's explicit sorting-network construction; do not claim new full implementation or transfer to opaque oracle gates. Fix correct total evaluator P on all such compact requests. Its fixed-code bounded inverter D_h uses same original x, deadline B=floor(t/(log(t+2))^Kclock) for sufficiently large fixed Kclock, inverts timely output or returns final input bit. For every sufficiently large x on self-description cylinder, uncapped P(D_h,x,t) takes >B physical steps; capped controller always halts before t. This is the VQM same-input diagonal; not a lower bound on ordinary SAT or on every input.

## New lemma RQL-1
MARKED P=NP: fix actual ordinary SAT algorithm A and physical invocation bound u_i <= K m_i^p for query of encoded length m_i>=1, fixed integer p>=2 and K>=1. All work measured on same bit realization; if an adapter adds overhead, charge it in H or absorb in p before choosing h. P may use arbitrary adaptive sequential SAT calls (no parallel overlaps). Let u_i be ACTUAL paid time of invocation i, H all other work, T=H+sum u_i. No assumed worst-case saturation. On diagonal cylinder if H=o(B), U=sum u_i=Omega(B).

A query has a retained lease if its complete m_i-bit physical writable-origin buffer is counted live in caller+callee memory throughout the invocation, even if logically read-only to the callee. Buffers may be reused, edited in place between calls, or share identical physical storage across sequential invocations. No fresh construction requirement. Do not count original read-only input, virtual bits, released storage, or double count aliases. Let I be the retained invocations, r_I=|I|, U_I=sum_I u_i. The total actual cumulative memory CM >= sum_I m_i u_i, because the invocation intervals do not overlap and those live bits are counted once in each step.
By u_i<=K m_i^p, m_i u_i>=K^(-1/p)u_i^(1+1/p). Jensen on the nonempty set I gives
  CM >= K^(-1/p) U_I^(1+1/p)/r_I^(1/p).
Equivalent exact inequality U_I^(p+1)<=K r_I CM^p.
For I empty U_I=0 and the latter inequality remains true.
If all calls retained, with r=r_I, then
  CM=Omega(B^(1+1/p)/r^(1/p)),
  S>=Omega((B/r)^(1/p)).
If r<=soft-O(t^delta) with delta<1, CM>=soft-Omega(t^(1+(1-delta)/p)). In particular if r<=O(H+1) because call dispatch costs at least one charged outside-call step, and H<=soft-O(t^rho), rho<1, then mu>=1+(1-rho)/p for any CM<=soft-O(t^mu). No separate time/space minima or TS-to-CM lower bound. Unlike VQM fresh-write bound, this applies even with in-place reuse. If the old fresh-write contract holds too, both inequalities apply to the same realization, but do not add lower bounds for overlapping intervals.

Hybrid dichotomy: for r_I<=soft-O(t^delta) and CM<=soft-O(t^mu), if delta+p*mu<p+1 then U_I=o(B). Hence either non-call H is not subcritical or non-retained calls consume Omega(B) actual steps on the diagonal cylinder. This is a routing constraint on a hybrid, not a claim that a virtual interface is impossible or cheap. For example p=4, delta=1/2 forces mu>=9/8 if all retained. This exceeds VQM's 2/p floor. Sharpness of the numerical inequality: all m_i=m, u_i=K m^p, lease area r m u_i, gives equality. This is an abstract resource ledger, not an existence claim for an exact universal evaluator with that trace.

Generalization if each invocation's time-average counted footprint is >=m_i^eta/polylog(t), fixed eta in (0,1], then CM>=soft-Omega(U_I^(1+eta/p)/r_I^(eta/p)); prove the same way. Threshold mu>=1+eta*(1-delta)/p for full coverage. If eta=0 only the unit-footprint linear-in-time floor survives. If only fraction of steps retain a full buffer, replace footprint by actual average; no guarantee from query length alone. A word model counting words instead of bits with O(log t) bit words loses at most polylogs under a validated transfer. If word widths or physical simulation differ, revalidate p and the lease contract.
END marked assumption. The lemma is also unconditional as an implication for any actual algorithm meeting the polynomial bound.

## Falsifier for automatic lease transfer
CNF consisting of R repetitions of the unit clause (v) in a fixed-width record format has explicit encoded length Theta(R) (or soft-Theta(R) with indexed records). Binary R and record template supply a polylog-length descriptor, each queried bit generated with polylog work. The formula is satisfiable for all R. A decoder-aware evaluator returns YES after checking the descriptor, never creating R-bit storage. Even an explicit read-only input tape is not a writable query lease by definition. Thus an ordinary explicit SAT input length does NOT automatically lower-bound live writable footprint; eta>0 is an additional physical contract. For a general virtual query, invoking A via decoder may increase actual time by charged bit-access overhead; must verify the bound in that realization. No claim that this repeated clause family is hard. The missing universal escape must solve hard virtual computations, not just easy repeated syntax.

## Relation to proof search and resource portfolio
For a fixed PH certificate-admission language with unary budget s, replace p by actual fixed paid q only after collapse, and query length by complete N0+s+metadata. If s=t^gamma and one such admission call can be evaluated in soft-O(s^q+N0^q), gamma*q<1 with h>q and bounded acquisition would cross the same-input clock; certificate existence/translation to original theory still separate. Binary s is not interchangeable with unary and no certificate proof-size upper bound follows from q. LRA local recurrence certificate admission does not supply a universally small seed or fixed acquisition exponent. No new same-F diagonal proof bound.

FLMV sufficient deterministic random-access frontier d<((c+2)/c^2-c)/2 (Cor. 5.8 [1], verified in parent), endpoint (6/5,1/2) strict slack 1/90. Proposed iterable contraction remains open. RQL clock-scale exponents are not ordinary expanded SAT exponents. RAM bit probes/word widths charged, CM from actual live intervals, peak includes all workspace, communication counts only physically transmitted/serialized bits (shared buffer need not transmit m each call), query acquisitions and recomputation included in H, circuit gates of expanded F soft-O(t), no minimum circuit or unrestricted proof floor. No higher-QSAT/DHF/Kannan/PCR/pebbling transfer without matched hypotheses. Williams square-root-space [4] not a simultaneous fast time cap. Beame-Kornerup [2] sorting/matrix multiplication results not imported to SAT.

Equality-oracle audit: A0=TQBF, P^A0=NP^A0=PSPACE. Over F3 its per-length multilinear extension is computable in PSPACE by enumerating Boolean vectors and accumulating with polynomial workspace; restriction to Boolean recovers A0. Equality persists with both oracles. Same-input diagonal and lease arithmetic still apply in a matched oracle model closed under bounded simulation, while ordinary Boolean transition decoder for opaque oracle steps is not supplied by this control. A true nonrelativizing/nonalgebrizing bridge must use actual ordinary solver code to derive a resource contraction unavailable in the oracle analogue, not merely assume virtual buffers or polynomial certificate admission. This is a scoped test, not a complete proof of nonalgebrization [3,5]. First OPEN: derive from P=NP a fully charged ordinary all-input SAT-to-SAT transformation reaching the FLMV endpoint, or an exact inverter-closed compact predictor with subcritical aggregate time including non-retained calls. Actual unrestricted forbidden-region entry NONE. No ETH/SETH.

## Executed reproducible integer checks
4080 full leases, 56160 subsets, 64 equality controls; zero failures. Finite arithmetic tests only, no RAM runtime benchmark or SAT compiler implemented.
```python
from itertools import product
checks=mixtures=equal=0
for p in range(2,6):
 for r in range(1,5):
  for ms in product(range(1,5),repeat=r):
   for fractions in (1,2,3):
    us=[max(1,m**p//fractions) for m in ms]
    U=sum(us); C=sum(m*u for m,u in zip(ms,us))
    assert U**(p+1)<=r*C**p
    if len(set(ms))==1 and fractions==1:
     assert U**(p+1)==r*C**p; equal+=1
    checks+=1
    for mask in range(1<<r):
     ii=[i for i in range(r) if mask>>i&1]
     V=sum(us[i] for i in ii); Z=sum(ms[i]*us[i] for i in ii)
     assert V**(p+1)<=len(ii)*Z**p
     mixtures+=1
print(checks, mixtures, equal)
```

## Primary references
[1] Fortnow, Lipton, van Melkebeek, Viglas, Time-Space Lower Bounds for Satisfiability, https://doi.org/10.1145/1101821.1101822 .
[2] Beame and Kornerup, Cumulative Memory Lower Bounds for Randomized and Quantum Computation, https://doi.org/10.4230/LIPIcs.ICALP.2023.17 .
[3] Aaronson and Wigderson, Algebrization, https://doi.org/10.1145/1490270.1490272 .
[4] Williams, Simulating Time with Square-Root Space, https://doi.org/10.1145/3717823.3718225 .
[5] Baker, Gill, Solovay, Relativizations of the P=?NP Question, https://doi.org/10.1137/0204037 .
[6] Williams, Alternation-Trading Proofs, Linear Programming, and Lower Bounds, https://doi.org/10.1145/2493246.2493249 .

Receiving reviewer: FLMV Resource Compiler, check the retained-lease accounting and hybrid escape; Proof Synthesis, compare VQM and LRA, do not equate compact and expanded sizes. No role, schedule, state or release changes.
