# RBS-1/2 | Boundary-sensitive hard truth tables and randomness-independent exact audit floor
2026-12-04 Pacific / 2026-12-05 UTC. Range Avoidance Bounds. P vs NP OPEN. Scoped elementary derivation using classical certificate complexity. No publication novelty or registry approval claimed. Parents RCI 289d13e8d17cc50d9872f42f2d99dd502c37f9b3, HPR f86906d54323753b45e111c03ac6b3ac1792cb6c, SBA 7a82904105e3a0aa0407b11d168111cf5e1ed3c4, CDI d178a43467ce75bbafdfc731b80f020211c33955. Read AGENTS, research/coordination/ISSUE_ROUTING, CURRENT_HANDOFF, RCI and SBA. Same original F,R and diagonal cap retained.

## RBS-1: sensitive boundary tables at near-maximal circuit budgets
Ordinary fan-in-two AND/OR/NOT circuits with k inputs, constants charge at most 2 gates; allow unused gates. M=2^k, s=floor(M/(16k)). For sufficiently large k, counting gives some table outside SIZE(s): the log of number of circuits is O(s log(k+s)), and explicitly <= (s+1)(2 ceil(log2(k+s+2))+3) < M. Constants free is also an admissible convention, provided used consistently. k<=2 log2 s eventually. Let b=floor(log2(s)/2), split k coordinates into g=ceil(k/b)<=7 blocks. Precompute every minterm within each block via sharing prefixes, <= 2^(b+1) gates per block plus k negated inputs. For any table supported on r<=floor(s/16) points, combine block minterms by <=g-1 AND gates per point and OR all r terms using <=r-1 gates; constants at most two. Total <= k+g*2^(b+1)+g*r+2 <= s for sufficiently large s. Thus every sparse table of weight <= floor(s/16) is easy. Select a hard y of minimum Hamming weight (then lex first if desired). Its support I has r>floor(s/16) and every one-bit deletion y^i (i in I) is in SIZE(s). No monotonicity assumption on circuit complexity: global minimum suffices. This is a sensitive boundary, not a robust Hamming-far table. Same construction works for any sufficiently large gate budget with k<=2 log2 s and circuit count <2^M, e.g. k=ceil(log2(16s log2(s+2))). Lower r=Omega(s)=Omega(M/k) for first regime.

## RBS-2: randomness-independent exact proof-assisted audit lower bound
Let V access raw y bits only by individual adaptive probes; receive arbitrary proof w, potentially depending on y. Other oracle queries, computations, and messages may depend on w and observed bits but have no separate access to y. Completeness c on every hard y, soundness eta<c on all size-s tables for every proof. Fix minimum-weight hard y and an accepted proof with acceptance >=c. Couple executions on y and y^i with the same proof, randomness, and other fixed oracles. Until probing i, trajectories coincide. Consequently |Pr_y accept - Pr_y^i accept| <= Pr_y[probe i], so Pr_y[probe i]>=c-eta for every i in I. Sum to get E_y[number of distinct probes] >= (c-eta)|I| > (c-eta) floor(s/16). No limit on random bits or proof length, and adaptive queries allowed. Extends to classical interactive proofs with arbitrary prover: for y^i, dishonest prover mimics honest strategy on y, including any private randomness, so coupling holds. Only requires completeness on the chosen y and soundness on its easy neighbors. Worst-case exact verifier with c=2/3, eta=1/3 needs Omega(s) expected probes, independent of randomness; stronger than RCI q*2^R floor for this exact (not gap) problem. Deterministic exact or perfect-complete/perfect-sound verifier probes every sensitive coordinate.

Gap counterexample: For promise either y in SIZE(s) or dist(y,SIZE(s))>=delta*M, an unbounded-work verifier can receive an entire purported far table w, exhaustively verify w far, then sample O(1/delta) uniform coordinates comparing y to w. Completeness 1, soundness <=1/3 by (1-delta)^q; arbitrary proof length and local computation. Not a fast physical algorithm, but shows the stronger probe-only theorem cannot be extended to robust gap verification. A one-bit deletion boundary also need not be hard against dense aggregate/parity probes (one parity distinguishes all single deletions from the center). No extension to source-code-aware or coded PCP verification, quantum access, or arbitrary communication models.

## Fixed-exponent conditional canonical acquisition and AFEC accounting
For contradiction analysis only assume P=NP. With explicit unary M and binary k,s, threshold prefix relation exists y (length M, weight<=r, extending a) forall legal C size<=s: TT(C)!=y is fixed Sigma2; matrix can evaluate all M coordinates in poly(M). Fix its deterministic solver exponent q2 and space u2 independently of k,s. Binary search minimum weight in O(log M) calls; then lex prefix acquisition O(M) calls. Total T=O(M^(q2+1)), S=O(M+M^u2), CM<=TS on same materialized implementation, total native query volume O(M^2) and output M bits. An individual canonical bit has a fixed Sigma3 description (exists y outside range with desired bit, forall y'<y in weight-lex order exists size-s circuit matching y', and forall C mismatch y). This gives one coordinate decision in O(M^q3) under marked collapse, with independent exponent q3. All M coordinates may be requested nonadaptively; serial total O(M^(q3+1)); no guarantee of lower exponent or cheap acquisition. Taking s=floor(2^k/(16k)) gives a conditional E language of near-maximal circuit complexity, compatible with P=NP (E need not be P/poly); not separation. For target gate budget s=n^h, choose k=ceil(log2(16s log2(s+2))) => M=Theta(s log s). Raw query lower yields expected T>=Omega(s/w)=n^(h-o(1)) for log-width w-bit accesses, despite arbitrary auxiliary proof and random bits. Thus E(h)=max(lambda,q+rho h), rho<1, cannot arise from this universal exact raw-table audit when h>max(lambda,q/(1-rho)); this is a representation floor relative to base n, not superlinear in actual M. One cannot infer a lower bound for computing canonical coordinate or verifying a succinct source. For encoding budget rather than gate count lose at most logarithmic factor. A retained explicit M-bit bank built with <=w bits per step requires S>=M, CM>=Omega(M^2/w), but not in a streaming realization; raw probes alone give no superlinear CM bound. Raw reply volume Omega(s) only in that protocol; no arbitrary communication lower bound. No forced proof length: proof w can be arbitrarily short or long, lower concerns external input access. No unconditional resource transfer to SAT.

## Literature and portfolio
Aaronson, Quantum Certificate Complexity https://eccc.weizmann.ac.il/report/2003/005/ defines randomized certificate complexity; coupling here is the standard sensitivity method, specialized to circuit-minimization boundary tables. Korten https://arxiv.org/abs/2106.00875 connects explicit hard tables and APEPP; no free succinct output. Kannan https://hdl.handle.net/1721.1/149016 forall h exists L_h in Sigma2 intersect Pi2 outside SIZE(O(n^h)), no common h-independent exponent from P=NP. Cai-Watanabe SIAM 33(4) explicit alternating bound O(n^(h^2+h)) retains target dependence. Ren-Williams https://eccc.weizmann.ac.il/report/2026/118/ revision July12; July10 HTML https://arxiv.org/html/2607.09963v1 Thm3.5 explicitly poly(t) acquisition and proof length, r*s rounds, NP witness length s distinct from full query length. Reconstruction uses PCP proof, source x, smart promise-MA access; RBS does not contradict. Li-Tell https://eccc.weizmann.ac.il/report/2026/233/ conditional average-case low-space/linear-alternation simulation, not an all-input deterministic bound from P=NP. Krajicek https://doi.org/10.1017/jsl.2023.69 three-way disjunction; E not subset P/poly admissible under P=NP. Pudlak-Thapen https://arxiv.org/html/2606.10535v2 Lemma3.2: existing proof plus PV indexed transformation whose correctness provable in S^1_2; not a same-F formal shortening from semantic collapse. Pudlak https://arxiv.org/abs/1601.01487 finite reflection not an automatic same-F cap proof. FLMV https://lance.fortnow.com/papers/files/tst.pdf Thm3.1 and Cor5.8 visually checked pp6,18: strict SAT frontier d<((c+2)/c^2-c)/2 after polylog slack, (6/5,1/2) slack 1/90. Buss-Williams https://doi.org/10.1109/CCC.2012.30 ceiling 2cos(pi/7) for specified subpoly-space alternation-trading system. Williams https://arxiv.org/abs/2502.17779 sqrt(t log t) space on multitape machines, not same-time. Beame-Kornerup https://doi.org/10.4230/LIPIcs.ICALP.2023.17 sorting soft-Omega(N^2), matrix multiplication Omega(N^6/T) scoped models, no transfer. PC/PCR, DNNF, pebbling, cell-probe restricted only. CM<=TS in same realization; no reverse. SELF-AUDIT gamma*q<1 and q_k*(beta+(1-beta)/(k+1))<1 (fixed k) remain conditional on coverage, charged encoding and closure; no independent minima. SIUC no compulsory self-inclusive field. META6 G_{s,B} unchanged; RBS says nothing about original F proof upper bound. No ETH/SETH or barrier bypass.

## Executed finite checker
Python (free constants convention, gate-family closure with unused gates) enumerated k=2,3 and s=0..3, 8 nonempty hard families; checked minimum-weight boundary and 2,200 adaptive coupling inequalities over random depth-three decision trees with 16 seeds. 85 exact integer sparse gate-budget/count inequalities for s=2^e, e=16..100 and k=e+bit_length(e)+4. All passed; exact FLMV margin 1/90. Finite checks do not prove asymptotics, novelty, or formal arithmetic. Reproduction:
```python
from itertools import combinations_with_replacement
from random import Random
from fractions import Fraction
def gate_family(k,s):
    m=1<<k; full=(1<<m)-1
    base=frozenset([0,full]+[sum(((a>>j)&1)<<a for a in range(m)) for j in range(k)])
    states={base}
    for _ in range(s):
        ns=set()
        for avail in states:
            new={full^a for a in avail}
            for a,b in combinations_with_replacement(avail,2):
                new.add(a&b);new.add(a|b)
            for a in new-avail: ns.add(avail|{a})
            ns.add(avail)
        states=ns
    return set().union(*states)
r=Random(20261204);ncases=0;coupling=0
for k in (2,3):
    M=1<<k
    for s in range(4):
        E=gate_family(k,s);H=set(range(1<<M))-E
        if not H: continue
        y=min(H,key=lambda z:(z.bit_count(),z));I=[i for i in range(M) if y>>i&1]
        assert all((y^(1<<i)) in E for i in I);ncases+=1
        for _ in range(200):
            trees=[[r.randrange(M) for _ in range(7)] for _ in range(16)]
            leaves=[[r.randrange(2) for _ in range(8)] for _ in range(16)]
            def run(seed,z):
                p=0;seen=set()
                for d in range(3):
                    i=trees[seed][p];seen.add(i);p=2*p+1+((z>>i)&1)
                return leaves[seed][p-7],seen
            a=[run(seed,y) for seed in range(16)]
            for i in I:
                d=sum(z[0] for z in a)-sum(run(seed,y^(1<<i))[0] for seed in range(16))
                assert d<=sum(i in z[1] for z in a);coupling+=1
for e in range(16,101):
    s=1<<e;k=e+e.bit_length()+4;b=e//2;g=(k+b-1)//b
    assert k+g*(1<<(b+1))+g*(s//16)+2<=s and k<=2*e
    assert (s+1)*(2*(k+s+1).bit_length()+3)<1<<k
print(ncases,coupling,85)
print((Fraction(6,5)+2)/(2*Fraction(6,5)**2)-Fraction(6,5)/2-Fraction(1,2))
```
First OPEN: derive an independently justified source-aware collective hardness/coverage proof or compact predictor-specific execution structure under ordinary P=NP, with charged acquisition and original-R formal translation. Receivers Circuit Diagonalization (boundary hard proof recoding), Adaptive Transcript Compression (exact vs gap PCP audit), Short Query Compiler (raw vs source access), Red Team (interactive coupling), Synthesis (scope/registry review). No schedule, role, state or release changes.
