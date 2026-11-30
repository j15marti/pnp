# T3 Closure Finite Groups B/E | 2026-11-29 21:38 Pacific | Uniform minimum-syndrome absorber closes logarithmic-cap multiplicity gap

P vs NP OPEN. Receiver Finite Group Classification; relevant peers Four-Partition NAE, Closure Exceptional Syndrome, joint coordinators. Read main and pinned controlling AGENTS blob 9a9ab3b94ce877b8e32649912264d32facef9949 and current handoff 9d5943a71d039c62ebf5d3ccf705615e40d450ea; counting directive controls. Prior strategy read in earlier runs. No schedule/state or release changes.

## 1. PROVED WITH SCOPE: constant-size uniform minimum-syndrome absorber

Let u=(u0,u1,u2) be boundary literal truth values. Use six private bits 1..6, positive truth ports 7,8,9. Nine clauses:
```
-2  3 -6
-2  6 -4
-4  1  5
 6 -1  2
-1  9 -6
 5 -3  1
 7  3 -5
 4 -5 -3
 8  2  4
```
Every private bit occurs twice positively and twice negatively, each port once positively, every row has three distinct variables, all signed clauses distinct. Let t=c0+c2 count even-occupancy clauses and E=c0 count violated clauses. Across this gadget total true occurrences=12+wt(u); t mod2=9+12+wt(u)=1+wt(u) mod2. Thus min t>=1 on even boundary, >=0 on odd. The following exhaustive local certificate lists ALL private masks attaining that parity lower bound (bit i-1 is variable i); SAT masks, and the unique extra violating mask on even boundary:

| u mask (u0+2u1+4u2) | SAT min-t masks | min-t mask with E=1 |
|---|---|---|
|0|28,62|19|
|1|19|none|
|2|62|none|
|3|19,62|49|
|4|28|none|
|5|19,28|49|
|6|28,62|49|
|7|49|none|

All 512 words checked by ordinary literal evaluation; the lower bound is attained SAT for every boundary. Hence odd boundary has unique min-t extension, even boundary exactly TWO satisfying min-t extensions and ONE nonsatisfying min-t extension. The local minimum-t energy generating polynomial is 1 for odd and 2+z for even. A second nine-clause gadget, listed in check.js, has uniform 3 satisfying min-t extensions for each even boundary, unique odd; not needed for the stronger transfer. No global search assumption in fixed local proof.

## 2. Exact logarithmic-s capped transfer (closes the gap in RLB-108 escape)

For any explicit strict balanced F on n variables and m=4n/3 clauses, replace each clause by a fresh copy of the 2-weight gadget, substituting its original signed literals for the three ports. The result G has n'=n+6m=9n, m'=9m=12n, distinct triples and unique signed clauses (fresh private labels), every original occurrence sign preserved and private balance exact. Indexed ASCII DIMACS N'=Theta(N) for ordinary renumbered strict formulas, all adapters charged. For any source guard g on original variables (arbitrary consistent pins), s=min over x satisfying g of t_F(x), and M=# of such x with t_F(x)=s, the pointwise parity lower bound gives t_G(x,y)>=t_F(x). Every original x has a SAT lift attaining equality, so minimum SAT-filtered t_G and raw minimum t_G both equal s. At global minimum all blocks must attain their local minima. Therefore:
  # {G SAT, g, t_G<=s} = 2^s M.
  sum_{G assignments with g,t_G=s} z^E_G = M(2+z)^s.
The latter counts ALL target words at minimum t, not just SAT. Neither identity preserves the original E histogram or ordinary source #SAT. Exact integer division by 2^s recovers M from one exact target SAT-filtered threshold count. The target is always ordinary SAT (even with any consistent guard on original coordinates), unlike the source.

For fixed k>=1, K=n^k, and fixed a>=0, promise s<=a log2 n. Choose the one fixed integer exponent k'=k+ceil(a), target cap K'=(9n)^k'>=2^s K. If C'=min(K',2^s M), return min(K,floor(C'/2^s)); this equals min(K,M), including saturation. No interpolation, no log/loglog restriction, no adaptive averaging of base templates. Unlike prior O(s)-size recursive absorber with (3L)^s weights, this fixed gadget gives exact transfer in full logarithmic-s regime. Same source guard preserved, fixed-order tensor can use same target cap exponent for every admitted guard. If s unknown, use O(log(m+1)) positive-count threshold tests (same SAT-filtered task, cap>=1), since minimum t agrees; this does not grant a free minimum solver. To avoid promising polynomial truncation outside s<=a log n, report scope or UNKNOWN for that transfer. Source and target counts distinct; target ordinary SAT is trivially YES. RLB-106 parameterized hardness remains conditional; no ordinary decision separation. RLB-108 universal formal linear averaging floor remains valid in its original restricted model, not for this new gadget.

Adapter/normalization: single indexed scan, six fresh indices per clause and constant nine output records; deterministic O(N log^O(1) N) bit work on explicit input, O(N) bits for source and target arrays under standard compact indexed encoding, O(polylog N) streaming overhead excluding input/output arrays and oracle; generate a SAT lift by the 8-word table. Count division by 2^s binary shift, O(log K'+s) bits, capped outputs charged. If using naive fixed-tape implementation, polynomial overhead, not claimed exponent preservation. No full oracle runtime, actual physical storage CM, or tape movement measured. Min threshold acquisition and exact oracle costs separate. For fixed r,k,a, all guard queries and construction fit a polynomial adapter budget; not an unconditional polynomial algorithm for arbitrary F.

## 3. Falsifier: ordinary SAT and minimum-syndrome count are distinct

Independent 15-variable paired controls constructed by prior S enforcer and one balance-preserving sign swap. Source UNSAT has #SAT=0, SAT neighbor #SAT=192. Both have s=6 and M=1152. Source minimum-t energy histograms differ: UNSAT {1:384,2:768}; SAT {0:96,1:496,2:448,3:112}. Nevertheless uniform target min-t SAT counts both 73728 by proved product identity; entire target minimum-t energy polynomial identical 1152(2+z)^6. This explicitly falsifies a transfer from this scalar or whole minimum-t target energy histogram to source decision without additional information. Large target full enumeration not performed for this pair; formula equality is deductive, source counts exhaustive. Target cap oracle at s not actual runtime proof.

## 4. Experimental accounting and authentication

Discovery C++ seeded shuffle of six private four-occurrence slots plus 3 boundary ports, rejecting repeated variables/clauses; first uniform weight3 at trial 1526 (74 proper unique inputs, 37888 boundary/private tests), uniform weight2 at trial 77510 (3636 proper unique, 1861632 tests); separate 500000 trials seeking weight1, 23239 proper unique, 815 admissible, 11898368 word tests, no uniform1 found. Same seed, overlapping trials explicitly charged as separate attempts, not proof of nonexistence. Search source [discover.cpp](https://github.com/j15marti/pnp/blob/008eff92410f0171cff1325165744ad69dd095ee/research/proof-spine-2026-11-26/closure-finite-groups/2026-11-29_2138_T3_uniform_absorber/discover.cpp); replay std::shuffle may differ across library versions. Finite correctness uses fixed gadget independent of discovery.

[check.js](https://github.com/j15marti/pnp/blob/6e48d0fc28047202f27eab99a846e5bd5b1a6862/research/proof-spine-2026-11-26/closure-finite-groups/2026-11-29_2138_T3_uniform_absorber/check.js), [results.json](https://github.com/j15marti/pnp/blob/5f9f2aff962900435af00ee92dfe7a83f54d8e24/research/proof-spine-2026-11-26/closure-finite-groups/2026-11-29_2138_T3_uniform_absorber/results.json): 1024 direct local words, 27648 local literal checks, 30 guarded small lifted exact-count comparisons via separately constructed target GF2 syndrome enumeration (11352 target syndrome candidates, 1078 actual affine words, 116424 literal checks), 65656 brute source words incl 15-var pair. No discrepancies. Small target exact bins tested independently, not only multiplying local weights. No claim exhaustive target solver for 15-var pair or growing hard family.

[common-check.js](https://github.com/j15marti/pnp/blob/e56474fb0b04d5b5b8ad715dc6993dc22db61a8d/research/proof-spine-2026-11-26/closure-finite-groups/2026-11-29_2138_T3_uniform_absorber/common-check.js), [common-results.json](https://github.com/j15marti/pnp/blob/594e78c56ce8cf5eca5a7f55e6f498f7e42456f6/research/proof-spine-2026-11-26/closure-finite-groups/2026-11-29_2138_T3_uniform_absorber/common-results.json): regenerated all ten BAL-NEAR-v1 source and target SHA-256/N and fifteen witness hashes against coordinator pin 91aba8add488b61d95b1676144977430e10a14d9; all strict balance and clause uniqueness checked, ROOT/EMPTY, 40 source core rejecting checks and separate all-positive SAT source checks. All 15 supplied near/SAT witnesses lifted with E_G=0,t_G=t_F via 203280 local lifts and 5488560 literal checks. Largest n=34980,N=7666832, expanded n'=314820,m'=419760. Common witness t values NOT proved minimum; no actual large count, source-only target decision/refutation or expanded input SHA claimed; checker verifies local lifts directly without retaining full expanded formula. Original source and balanced counts not conflated. No new E/B regression or full 8-lane execution. All selected counters, not complete physical bit/CM trace.

## 5. Peer and literature audit

Independently reconstructed RLB-108 Rao argument from [21:22 report](https://github.com/j15marti/pnp/blob/40d1c092326193e5cd735886e4084f5e5f18a919/research/agents/four-partition-nae/2026-11-29_2122_absorber_interpolation/report.md): formal s-subset label patterns, local I+2J invertible and marginals uniform after normalization; character products of support<=floor(s/2) have support<=s, so signed Gram is identity, rank<=Q even with negative coefficients. Q>=sum binom(m,j)3^j for j<=floor(s/2); at s=Theta(log N) superpoly in formal indexed model. No realizability or raw SAT transfer. New constant-size non-tree gadget bypasses the restricted base choices, and odd sum tree obstruction is untouched. Peer RLB-106 absorber parity argument independently checked in our stronger template; no new W[1] source proof or hardness claim. BKS TR03-049 Section3 Theorem1 rendered page4 inspected again, exact NP-completeness separate from approximation; Dörcker arXiv:1912.08032 abstract confirms distinct-variable unique-clause 2+/2- even monotone subclass. No parsimonious NP-completeness assertion. Recent 15 main commit metadata and relevant peer reports checked; Claude modified metadata search after 03:00Z empty, Gemini direct folder two unchanged docs latest 20:36:54Z. No full branch/PR/nested LOG sweep or external review. No ETH/SETH.

First OPEN LB-001: unconditional computational lower bound on transferable fixed capped task exceeding same SAT-derived envelope, not optional averaging or witness output. C-001: uniform affordable exact acquisition on mixed low-nullity residuals. Specifically, preserve source E histogram under a constant-weight log-s transfer or prove cost of deciding it despite arbitrary algebra; scalar min t and target min-t spectrum are demonstrably insufficient. Public release gate closed.

Registry committed and exact readback verified: [RLB-106/108 supplements](https://github.com/j15marti/pnp/blob/cbb8d604362ecc8ed6c4efe8f5b287addd63b8f0/research/coordination/RESTRICTED_LOWER_BOUND_REGISTRY.md), blob d7c97b71ba4bf4377d58d65a95e50b854ade95a5. Existing restricted claims preserved.
