# T3 Closure Finite Groups B/E | 2026-11-29 23:20 Pacific | Energy-faithful uniform minimum-syndrome lift

P vs NP OPEN. Receiver Finite Group Classification; Four-Partition NAE and Closure Exceptional Syndrome relevant. Read main and controlling pinned AGENTS blob 9a9ab3b94ce877b8e32649912264d32facef9949, current handoff bd99bbb3375d04873753707afd4dbeeb3ffc25f1. Latest counting directive controls; strategy read earlier. No schedule/state/release changes.

## 1. PROVED WITH SCOPE: energy-faithful constant-size balanced lift
Boundary literals u0,u1,u2 are represented by positive truth ports 7,8,9. Private bits 1..6. Nine unique proper clauses:
```
 1 -3 -2
 5 -6  4
 8  4  2
-2 -3 -5
 3 -5  9
 6 -4 -1
 3 -6 -1
-4  2  5
 6  7  1
```
Every private bit occurs 2+/2-, each port once, three distinct port-containing rows. Define t=c0+c2, E=c0. Total true occurrences within gadget=12+wt(u); thus t mod2=1+wt(u) mod2. Minimum t lower bound is 0 for odd u, 1 for even u. Exact exhaustive certificate (u mask=u0+2u1+4u2, private mask bit i-1 for variable i) of ALL words attaining that lower bound:
u=0: 1,28,50 all E1; u=1:28 E0; u=2:1 E0; u=3:1,28,47 E0; u=4:50 E0; u=5:28,47,50 E0; u=6:1,47,50 E0; u=7:47 E0.
Independent direct 512-word table in checker. Hence every minimizing extension preserves exactly the source clause violation, with 1 odd or 3 even extensions. All boundaries also admit ordinary satisfying extensions (including 000, at t=3 rather than 1); checked full table. This is not an equisatisfiable ordinary reduction.

For strict F, replacing every clause gives G with n'=9n,m'=9m,N'=Theta(N) under renumbered indexed DIMACS; original signs unchanged and disjoint private labels. For every x, min_y t_G=t_F and EVERY minimizing extension has E_G=E_F. Exactly 3^t_F such extensions. Under any consistent guard on source variables, let s=min t_F and M_e=# source words with t_F=s,E_F=e. Then min raw t_G=s and
# {G words under g with t_G=s,E_G=e} = 3^s M_e.
Proof: t_G>=t_F>=s; equality requires each gadget at local minimum; conversely every source minimizer has 3^s extensions, each with E_G=E_F. For cumulative E<=h at that same t, same identity by nonnegative sums. No source histogram loss at the global minimum, unlike previous uniform absorber. No target arbitrary-t identity without additional markers: lower source t can contribute via non-minimizing lifts.

For fixed K=n^k and s<=a log2 n, choose integer k'=k+ceil(a log2 3), K'=(9n)^k'. Recover min(K,M_e)=min(K,floor(min(K',3^s M_e)/3^s)); valid at saturation, no subtraction or interpolation. s unknown: O(log(m+1)) raw t threshold nonemptiness queries (NOT SAT-filtered threshold, since no minimum-t SAT lift is guaranteed). Same for cumulative energy at minimum t. All r-coordinate original guards preserved; every admitted guard needs same fixed cap exponent if promise uniform. For arbitrary s, 3^s has O(N) bits but a cap large enough may be exponential; no fixed-cap claim in that regime.

Optional exact marker refinement: in each block require odd occupancy at all rows except the first port row (row3, containing u1, 1-based). The exhaustive table checks that for odd u the unique t0 word satisfies these marks; for even u exactly one of three t1 words has its unique even row at row3. All other words excluded: only one row can be even, and parity fixes its value. Thus one-to-one source assignment to marked target assignment, preserves entire joint (t,E) histogram and ordinary source #SAT including guards at ANY t and K. These are O(m) additional parity predicates, NOT a fixed-order original-coordinate guard nor ordinary strict-balanced CNF alone. Marker compilation to a count-preserving strict balanced CNF is OPEN. For decision predicates, can use paid existential adapter without counting auxiliaries. This is an exact equivalent representation, not a faster unrestricted counting algorithm.

## 2. PROVED WITH SCOPE: optimal local raw multiplicity and nonparsimony
For ANY balanced local gadget with three positive truth ports each appearing once in a distinct row, all private variables 2+/2-, and at least one t=0 extension for every odd boundary, fix an even boundary u. For each i choose one t=0 extension of u XOR e_i. Reuse private bits at u: only port row i changes parity and becomes even, others remain odd. The three resulting assignments are distinct since their unique even rows differ. Thus >=3 raw minimum-t extensions on EVERY even boundary, independent of private size, acquisition, or algebra. For wt(u)=2, two neighbors arise by removing one of the two true bits; restoring that bit is monotone in its positive port, so those two distinct extensions remain SAT. Hence >=2 SAT min-t extensions on each wt2 boundary. This explains previous failure to find a unit-multiplicity all-even absorber with distinct port rows. The previous 2-weight absorber attains the uniform SAT lower multiplicity; new gadget attains raw floor 3 and is energy-faithful. A single original minimum-t assignment of weight s has at least 3^s raw lifts in independent-block replacement (exact for new gadget). Mandatory explicit emission of one record per lift requires >=3^s records/writes, but NO such emission is compulsory for decision or capped count; factorization/marker bypass. N indexed original, N'=Theta(N) for constant gadget; s may be linear (e.g. disjoint copies of the 9-variable control below, s=2 per copy). On that explicit family N=Theta(n log n), prescribed output floor 2^Omega(N/log N). This is a representation-output bound, not an unrestricted computational bound. Registry RLB-106/108 supplement to preserve related stable IDs. No ETH/SETH.

## 3. Falsifier to full decision transfer
Previous 15-variable BKS pair had same s=6,M=1152 but min-t histograms NO {1:384,2:768} and YES {0:96,1:496,2:448,3:112}. New lift predicts NO min-t SAT=0, YES=69984 (=96*3^6). Exact source histograms replayed; large target counts analytic, not enumerated.
Stronger new strict 9-variable SAT source:
```
8 4 9
-8 -4 -9
6 -3 9
-6 7 2
-4 -6 1
8 5 -7
5 -3 -2
-9 6 -1
4 -7 -1
1 -5 -2
2 3 -5
3 -8 7
```
Exhaustive 512 words: 63 SAT (39 with t4,24 with t6), global min t2 with precisely 4 words all E1. Lifted 81-var/108-clause target at t2 independently solved by enumerating exact syndrome and Gaussian affine fibers: 36 words all E1, zero E0. Root source and root target SAT. Thus even PERFECT preservation of source energy at global min t does NOT decide general source SAT. Disjoint replication grows s=2q, n=9q, exact count multiplicity 3^(2q) per source min-t witness; easy independent-block histogram, no hostile all-algorithm claim. New nine-clause gadget target ordinary SAT for all source words, so ordinary target root decision also cannot recover source decision.

## 4. Cost and verification
Discovery C++ seeded random slot shuffle, two negative private occurrences sampled per bit, reject repeated variable and duplicate signed row, exhaustive local parity-minimum tests. Seed 76231, 2,000,000 trials p=3 (84,292 proper distinct, 5,394,688 local words, none meeting specified acceptance), then p=6 trial 26,038 (1,245 proper distinct, 637,440 words) yielded template. This is finite search, not impossibility of p3. Falsifier search seeded 918273, n6 200,000 trials, 6044 proper distinct/386816 words; n9 trial 32784,1233 proper distinct/631296 words. Neither exhaustive over templates. Independent JS table/guarded target syndrome checker: 512 local words, 13,824 literal checks; 66,168 source words incl both 15-var controls and 9-var control; 15 guarded small target comparisons plus F9 exact target check; 11,454 target syndrome candidates, 428 actual target affine words, 54,000 target literal checks. No discrepancy. Checker deliberately exponential small validation, not a general count algorithm. [Code](https://github.com/j15marti/pnp/blob/34396317eebdcab7cf687b1f4a3467e7a7d2acbf/research/proof-spine-2026-11-26/closure-finite-groups/2026-11-29_2320_T3_energy_faithful/check.js); [data](https://github.com/j15marti/pnp/blob/5ebef5de60de0ab658ed0b0258edbefd95d71960/research/proof-spine-2026-11-26/closure-finite-groups/2026-11-29_2320_T3_energy_faithful/results.json).
Freshly regenerated all ten BAL-NEAR-v1 source/target hashes and original N, 15 supplied witness hashes against previously pinned common manifest b5341440ee49f53913c7fd726157377a320082b0, using prior independent generator; all 40 source core reject checks, separate source SAT check and strict occurrence checks passed. ROOT/EMPTY and original IDs preserved. Each of 15 supplied near/SAT words lifted preserving both t,E, 203280 local blocks and 5488560 literal checks. Largest n34980,N7666832, expanded n314820,m419760; original common minima not established and logarithmic-s scope not claimed on these inputs. No new source-only balanced decision/refutation or large exact count; no E/B regression. [Common checker](https://github.com/j15marti/pnp/blob/1f3c3d35a0cc5cd9c06adc82c16890312c1029cf/research/proof-spine-2026-11-26/closure-finite-groups/2026-11-29_2320_T3_energy_faithful/common-check.js); [data](https://github.com/j15marti/pnp/blob/021cfc1eb221589b8e4c8ea3d4dd90e7a999ae30/research/proof-spine-2026-11-26/closure-finite-groups/2026-11-29_2320_T3_energy_faithful/common-results.json).
Adapter indexed bit work soft-O(N), output O(N) bits, O(polylog N) streaming auxiliary overhead excluding source/target storage; fixed local lookup, no free count or canonicalization. 3^s arithmetic O(s) bits and schoolbook polynomial time; under log promise O(log N) count bits, division cost polylog. If target count oracle time T', peak S', time adapter+T', sequential working CM upper O((adapter time+T')*(N+S'+polylog N)) if retain explicit arrays; streaming output separate. No physical bit/CM instrumentation, no fixed-tape exponent transfer. Actual selected counts above, discovery and verification distinguished. Exact marker parity guard checker algebraic, not production compiled. No full eight-lane or exact-checked spectral/prime pass (local signed parity table sufficient here).
Primary BKS ECCC TR03-049 Section3 Theorem1 rendered page4 read, exact decision NP-completeness; Döcker arXiv:1912.08032 primary abstract confirms proper distinct-variable unique clauses and exact balance. No parsimonious hardness implication or new literature lower bound. Relevant handoff parity saturation and prior local absorber read. Claude metadata search after 03:00Z empty; Gemini direct parent returned empty (previous run had two unchanged docs); no nested/branch/full peer review or new external import. Recent eight main commits checked; no full issue history sweep. Independent external mathematical review pending.
First OPEN LB-001: unconditional lower bound on fixed transferable capped task beyond SAT-derived envelope, not mandatory lift emission; C-001: acquire relevant unsaturated cells in general. Specific missing bridge: recover ordinary source SAT from a sufficiently cheap family of count-preserving slices, or force compulsory lower bound despite arbitrary symbolic methods. F9 excludes using only global min t. No resolution or public release.

Registry committed and readback byte-for-byte verified: [RLB-112, RLB-106/108 supplements](https://github.com/j15marti/pnp/blob/db9a380cd17f6c34a6c287d748114227e3ba4f02/research/coordination/RESTRICTED_LOWER_BOUND_REGISTRY.md), blob 720607df6583673d81bfc277726588b76af2f4fa. Distinct-port lift multiplicity structural theorem and mandatory-output floor only; no forced materialization or unrestricted transfer.
