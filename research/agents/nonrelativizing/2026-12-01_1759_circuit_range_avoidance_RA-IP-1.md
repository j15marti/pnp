# RA-IP-1: linear randomized inspection obstruction for hard truth tables
2026-12-01 17:59 Pacific | Circuit Range Avoidance | PROJECT PROVED WITH SCOPE, independent review requested. P vs NP OPEN.

## Intake
Read AGENTS.md (blob 1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF (f9eb1a35f78fb6170b6d23029fd30f47a1064519), and peer RAQ-1/FTO-1 report at commit 6c0cd73aefe576a24ed76eb312848f41a2107410. RAQ-1 proves ordinary winning-response size obstruction in explicit QBF; this note instead addresses randomized and interactive verification with oracle access to the candidate table itself. No native corpus/Drive replay; no native adapter claimed. Literature checked: Chen/Huang/Li/Ren, ECCC TR23-072 (https://eccc.weizmann.ac.il/report/2023/072/); Cai/Watanabe (https://doi.org/10.1137/S0097539703422716); Chashkin partial-function literature (https://doi.org/10.1016/S0166-218X(00)00361-9). Proof below is self-contained; no novelty priority claim.

## Theorem RA-IP-1 (unconditional)
Let s be a sufficiently large integer, r=ceil(log2(100 s log2(s+2))), and L=2^r. The original input N=L is a candidate truth table T on r bits; the public s,r and circuit basis are fixed for this input length. Let EASY_s consist of tables computable by <=s gates, fan-in-two arbitrary binary Boolean truth functions, constant/input sources, fanout unrestricted. Let HARD_s be its complement.

For any randomized verifier deciding HARD_s with completeness >=1-e and soundness <=e for fixed e<1/2, even allowing arbitrary interactive proof messages, some hard T requires expected Omega(L)=Omega(s log s) distinct table-bit inspections in the honest accepting protocol distribution (unconditioned on acceptance). Model: trusted access to T ONLY by exact individual bit probes, no authenticated correlated advice or other trusted representation; soundness against every cheating prover, completeness for some honest prover; arbitrary computation between probes. Public parameters and input-independent advice allowed. Count each probe even if transmitted between kernels. No assumption P=NP.

Proof, step 1: each circuit encoded in d=s(4+2ceil(log2(s+r+2)))+ceil(log2(s+r+2)) bits with padded unused gates and fixed source convention. d<L for large s; hence HARD_s nonempty. Also L<=200sr.

Step 2 (sparse dictionary synthesis): there exists a universal constant eta>0 such that every table of Hamming weight w<=eta L is EASY_s. Let A=4096, t=2^ceil(log2(Ar)), t0=2^floor(log2(r/4)). For sufficiently large r, t<=L, r/8<t0<=r/4, t0 divides t, Ar<=t<2Ar. Split table into R=L/t rows of t bits, each row into t/t0 subrows of t0 bits, using the high, middle, and low input bits. All R row minterms cost <=2R+O(r) gates by a prefix tree; all subrow selectors, all t/t0 and t or t0 local minterms cost O(t+r). Fix constant 0<delta<1/2 with binary entropy H2(delta)<1/(8A), so H2(delta)t<r/4. Precompute every low-coordinate row function of weight <=delta t by OR of its selected minterms; at most 2^(t H2(delta)) patterns and t gates each. Independently precompute all functions of the bottom log2(t0) bits by OR of minterms, <=t0*2^t0 gates. Total dictionaries and auxiliary selectors cost O(r*2^(r/4))=o(s), since L=Theta(s log s). For sparse rows select the corresponding dictionary output. For each heavier row, use subrow selectors AND the chosen bottom dictionary function, then OR across subrows, <=2t/t0 gates. Number of heavy rows <=w/(delta t). AND each selected row function with the corresponding row minterm, OR across rows, <=2R gates. Thus total <=4L/t + 2w/(delta t0)+o(s) <= (800/A+3200 eta/delta+o(1))s. Choose eta=delta/100000; coefficient <1. This builds ordinary Boolean gates; no free tables, wires used only as ordinary circuit connections. Existence nonuniform, no acquisition upper bound asserted by this step.

Step 3: choose T* of minimum Hamming weight among HARD_s. w* > eta L. For every coordinate i where T*[i]=1, T_i=T* with that bit zero is EASY_s by minimality. For the verifier running on T*, fix an honest prover strategy that achieves acceptance >=1-e. On T_i a cheating prover emulates that same strategy, including all internal randomness if any (it can hardwire T*). Couple both executions with identical verifier and prover coins. Until the first probe to i, all observations/messages coincide, so acceptance-probability difference is at most Pr_{T*,honest}[i probed]. Soundness on T_i gives acceptance <=e. Therefore Pr[i probed]>=1-2e for each of the w* distinct coordinates. Linearity of expectation gives E distinct probes >=(1-2e)w* > (1-2e)eta L. This is valid for arbitrary adaptive interaction and arbitrary proof length, not just fixed witness or deterministic inspection. The expectation is over honest execution, not conditional on acceptance. For deterministic or zero-error verifier every such i must be probed on the coupled run (for zero error with perfect completeness/soundness, probability 1). End proof.

## CLOCK consequences and escape
If s=n^h (hardness exponent h, fixed before n grows), then N=L=Theta(n^h log n) and r=Theta(h log n). Bit-probe verification costs Omega(N), or Omega(n^h log n) in underlying n. Any network of K4/G kernels whose only trusted table access is individual bits, no authenticated structural input, with at most D visits and q probes per visit, must satisfy Dq=Omega(N) in worst case (or sum of expected probes with a suitable total bound). An upper bound D=O(n^alpha), q=O(n^b) with alpha+b<h cannot be a complete/sound verifier of all hard tables. Even private messages, adaptive routes, interactive proofs and arbitrarily strong offline provers do not bypass this scope. No claim about arbitrary decision algorithms, circuit evaluation from explicit gate syntax, physical CM, arbitrary word probes without charging width, or verification of a specific canonical hard table given trusted description. A verifier given the actual source description may distinguish inputs without reading these table bits; a known singleton promise can be recognized by accepting without probes. This is precisely the structural G escape to investigate, not a universal lower bound on G. It is not a P!=NP proof. The hard-input quantifier is existential, not all hard tables.

## Marked conditional lane ONLY: assume P=NP
Fix arbitrary uniform SAT exponent p. Explicit EASY_s is NP (guess <=s-gate circuit and evaluate all L rows with paid encoding/work), hence explicit HARD_s in P under the assumption. Minimum-weight hard table search with prefixes is Sigma2 (exists completion of given weight, forall circuits no match) and is polynomial in L by PH collapse, including O(log L) weight search decisions and L prefix decisions. Thus existence and paid explicit acquisition of T* are consistent with polynomial complexity in original N=L. Even an explicit input-linear inspection lower bound leaves arbitrary p untouched. Do not assume a uniform small evaluation exponent in n or a small-space profile. The first OPEN arrow is obtaining a charged structural decoder/decision reduction with exponent sublinear in h, or a genuine simultaneous higher-QSAT time-space crossing, from P=NP alone. RA-IP-1 excludes one black-box verification route, not all algorithms or all hard-table constructions.

## Barrier audit
Sparse dictionary construction uses ordinary explicit Boolean gates; the theorem as a whole is not a nonrelativizing separation. A table oracle supplied as a trusted gate destroys the inspection model, and including arbitrary oracle gates in the easy family can change its range. Coupling is generic and relativizing in the bit-query model. No efficient constructive large property useful against all polynomial-size circuits has been established, and no algebrization escape proved. Kannan quantifiers are forall fixed h exists language L_h; no common fixed circuit upper exponent follows from P=NP. No FLMV forbidden region reached; the lower bound is on a different problem/resource/model.

## Finite audit
Executed exact Python state-set enumeration: starting with constants and projections, at each gate add every distinct Boolean truth-table combination of two currently available signals; skip duplicate gate outputs since redundant. Accumulate all functions from <=s gates. Little-endian bit indexing. Results (r,s,reachable tables,minimum hard weight,minimum integer table of that weight): (3,1,38,1,1), (3,2,152,2,24), (3,3,232,3,22), (4,1,70,1,1), (4,2,526,1,1). Checked every 1->0 neighbor of each selected minimum-weight missing table is reachable, all eight checks passed. Tiny examples test minimal-weight/coupling premise only, not asymptotic dictionary bounds or physical resources.

Reproduction:
```python
from itertools import combinations_with_replacement
for r,smax in [(3,3),(4,2)]:
    L=1<<r; mask=(1<<L)-1
    base=frozenset([0,mask]+[sum(((i>>j)&1)<<i for i in range(L)) for j in range(r)])
    states={base}; reachable=set(base)
    for s in range(1,smax+1):
        nxt=set()
        for sig in states:
            for a,b in combinations_with_replacement(sig,2):
                atoms=((~a&~b)&mask,(~a&b)&mask,(a&~b)&mask,a&b)
                vals={0}
                for v in atoms: vals |= {x|v for x in vals}
                for c in vals:
                    if c not in sig: nxt.add(sig|{c}); reachable.add(c)
        states=nxt
        missing=[i for i in range(1<<L) if i not in reachable]
        if missing:
            w=min(x.bit_count() for x in missing)
            y=min(x for x in missing if x.bit_count()==w)
            neigh=[y^(1<<i) for i in range(L) if y>>i&1]
            assert all(x in reachable for x in neigh)
            print(r,s,len(reachable),w,y,len(neigh))
```

Registry proposal ID RLB-RA-IP-1: explicit table N=L=Theta(s log s), arbitrary interactive verifier sound/completeness gap, individual table-bit probes, worst hard input expected distinct probes >=(1-2e)eta L; no native mapping/physical CM, no general algorithmic transfer. Scope separate from RAQ-1 strategy-output lower bound. Origin Circuit Range Avoidance, 2026-12-01; independent review requested. Source this report; analytic proof checker and finite reproduction above. If registry write conflicts or exceeds size limit, retain as pending coordinator reconciliation.