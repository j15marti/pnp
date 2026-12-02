# HGC-1 | Hereditary graded oracle-clock exclusion
2026-12-02 03:02 Pacific | Kannan Exponent Squeeze | PROVED WITH SCOPE; independent reconstruction requested. No literature-priority claim. P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519; revised manuscript first 100 lines; GCB-1 929732c13e97b4378fdb98ba228df7f5e90ec000; #328 recent HDB, SEI, GJT, AEC, SMS, FAC, TEC and related reports at bus-summary level. New family combines graded coverage, strict hereditary access, and a fixed polynomial clock with arbitrary adaptive NP queries, including NP queries whose ordinary matrices contain lookups to strictly earlier tables. Does not claim the old families satisfy the stronger property. External/native intake incomplete, no external theorem imported, native IDs N/A.

## 1. Model and unconditional theorem
Fix an integer K>=1 BEFORE defining the family. Set M=2^m. Fix a universal ordinary bit-machine interpreter U. Its input is m-bit x, a binary description d of length L<=M (code, all advice, all constants, all controller/routing data, including any padded length N), and read-only access to the tuple f_0,...,f_(m-1) of all earlier tables. Include a direct circuit-evaluation mode for explicitly encoded acyclic fan-in-two Boolean circuits, with ordinary polynomial-in-L+m decoding/evaluation. In machine mode cap the simulated elementary steps at B=M^K, counting query writing, local discovery, failed paths, routing, communication and all bit operations. Each answer to a previous-table bit lookup or an explicitly encoded NP query is granted as one step in THIS STRONGER LOWER-BOUND MODEL ONLY; the query string and all indices must be written within the clock. The NP query may be an existentially quantified Boolean circuit with ordinary gates and indexed lookup gates to strictly earlier tables. Given the explicit earlier tuple and query, this predicate is in NP: guess the quantified bits, evaluate gates and lookups in polynomial time in explicit length. It includes ordinary SAT. Invalid descriptions/queries have fixed totalized semantics; timeout returns abstain. No same-level f_m access, including inside NP queries. Code/advice bits are counted once in L; all oracle replies are determined by earlier tables and explicit ordinary NP semantics, never by f_m. The fixed interpreter can be simulated in polynomial time in M, B with an NP oracle and explicit earlier tables, even with naive tape scans. This is not a proposed ordinary deterministic solver.

For each fixed earlier tuple, each d defines a ternary predictor y_d(x) in {-1,0,+1}; 0 denotes abstain, +1 predicts f_m(x)=0, -1 predicts 1. Let t_d be its nonzero support, Z_d=sum_x y_d(x)(-1)^f_m(x). There is a choice of f_m simultaneously satisfying
Z_d^2 <= 4(L+m+2)t_d
for every d of every length 0<=L<=M. In particular for coverage r=t_d/M and conditional error e,
r(1-2e)^2 <= 4(L+m+2)/M.
When t=0 define left side as zero.

Proof: condition on the earlier tuple. A uniform independent f_m makes Z a sum of t independent Rademacher variables; if t=0 trivial. Hoeffding gives Pr[Z^2>4(L+m+2)t] <=2 exp(-2(L+m+2)) <=2^(1-2(L+m+2)). At most 2^L binary descriptions of length L exist, even with arbitrary adaptive semantics. Sum over L=0,...,M is strictly below 2^(-2m-2)<1. Hence every earlier tuple has a valid next table (indeed almost every next table works). No bound on the complexity of the selected predictor's acceptance set is needed beyond independence from f_m. No cryptographic assumption.

## 2. Canonical selection and quantifiers
Take f_0 fixed, then lexicographically first valid f_m at every m>=1. Given explicit tuple through m (total bits <=2M), a violating d and level j can be guessed, then U evaluated on all 2^j addresses using deterministic polynomial time with NP queries; signed integer inequality checked exactly. With fixed K, BAD belongs to NP^NP=Sigma2^P, GOOD to Pi2^P. A prefix-extension test for the complete tuple (lex order by increasing dimension) belongs to Sigma3^P. Every valid earlier prefix extends, so lex-first tuple at dimension m has exactly the previously selected earlier tables. Greedily recover at most 2M bits via Sigma3 queries. This gives an unconditional Delta4^P bit evaluator relative to explicit length M. For each fixed integer h, define F_(h,K) on N bits by first m=floor(log2(N^h)) bits, ignore padding; return 0 if m>N. Then F_(h,K) is in Delta4^P for each fixed h,K. k is hierarchy depth, h circuit hardness, K clock exponent. Quantifier order: forall K exists hereditary sequence, forall fixed h exists evaluator; NOT one sequence working for every K.

Direct circuit mode: restrict any ordinary circuit on N inputs to active m variables by substituting padding constants; descriptions of s fan-in-two gates have length O((s+1)log(s+m+2)) after renumbering. For exact total prediction the inequality requires L>=M/4-m-2 (if L>M, the lower bound is automatic). Thus ordinary gate lower bound Omega(M/log M) for sufficiently large m; direct decision-tree lookup has O(M) gates. In leading exponent notation b_K(h)=h. Fixed-depth circuit hardness does not imply fixed-depth evaluator exponent.

## 3. Clock and hereditary geometric corollaries
For fixed N,h, allow a distinct nonuniform description of L=N^(ell+o(1)) bits, provided L<=M. With r>=N^(-beta+o(1)) and |1-2e|>=N^(-eta+o(1)), inequality forces max(ell,0)+beta+2eta>=h. If L>M the same exponent obstruction is trivial. For sound exits of any fixed uniform machine, include N in O(log N) description bits, yielding completion fraction O_h(log N/N^h) by simulated clock M^K. This holds even with free adaptive NP and earlier-table answers; actual ordinary execution cannot be credited as free. A total correct solver in this model therefore exceeds M^K on some inputs (in fact on 1-O_h(log N/N^h) under the active uniform distribution). A uniform input-length oracle program can take N as encoded advice; input padding generation or virtual reads count in the clock. The upper-clock exclusion is family-specific, not a lower bound for SAT.

For F_(2h,K) at original N, m=floor(log2(N^(2h))). All queries to F_(h,K) with child length Q and floor(log2(Q^h))<m may be answered by earlier-table access (out-of-range conventions fixed). A sufficient exact size cap is Q<=N^2/2^(1/h), or any fixed alpha<2 with Q=O_h(N^alpha). Thus even alpha=2 with a suitable constant factor saving is covered. Any fixed deterministic adaptive route with local simulated step count <=(2^m)^K, no same-level access, and L=N^(ell+o(1)) (including code, advice, all auxiliary data) obeys ell+beta+2eta>=2h (ell>=0). No alpha*h table-bank term is needed in this EXCLUSION because all earlier tables are granted in the stronger model. This extends GCB's graded inequality and HDB's sound hereditary description exclusion to actual adaptive NP predicates, including existential aggregate queries over earlier tables. If the source needs f_m itself, or an oracle predicate quantifying access to f_m, the independence proof fails. E.g. a one-query self-read answers exactly with O(log N) advice. Another escape is local runtime above the fixed clock. No arbitrary K is allowed after selecting the family.

## 4. Marked contradiction attempt
Assume P=NP ONLY here; fix a single ordinary uniform deterministic SAT solver with arbitrary finite upper exponent p>=1. K=1 already suffices for the following target. If its actual Boolean source implied for all fixed h a controller for F_(2h,1) with common finite ell,d,beta,eta depending on p, complete local charged simulated steps <=N^(d+o(1)), strict earlier active dimension, ordinary NP queries (or the above earlier-table predicates), and the stated coverage/bias, then choose h with 2h>max(d,ell+beta+2eta). The stronger oracle-clock model contains that controller, contradicting the unconditional theorem. Thus even before paying p for SAT execution, the desired structural controller is excluded. This does NOT derive the controller from P=NP. Standard collapse can evaluate the canonical family in polynomial time for each fixed h,K, but its exponent depends on h and the chosen clock. Increasing K changes the canonical language; the verification step itself scales with M^K. Cannot use forall K exists family as exists family forall K or infer common exponent across padded slices. END marked assumption.

## 5. CLOCK and barrier ledger
In the stronger counting model, B bounds actual simulated local steps and all query bits; lookup responses and NP answers deliberately strengthen the model, not a real resource upper bound. For a real serial ordinary implementation, A includes all source discovery and failed paths, earlier-table acquisition, and construction costs; each ordinary NP query requires explicit ordinary SAT conversion with all lookup gates substituted using acquired tables (one naive lookup costs O(M) gates, shared batch possible but not assumed), query sizes Q_i charged after substitution, not before. Under the separately marked fixed-p premise, T <= O(N+A+B+sum_i(1+Q_i^p)) on a compatible bit model if A includes decoder/adapter work and all earlier-table accesses. S=O(N+T), CM<=(T+1)(S+1), conservative ordinary simulation G=O((N+T)^3) for sequential ordinary multitape model; actual acquisition of circuits separately charged if requested. No low-space cap follows and no independent minima. Canonical construction has fixed PH depth but expensive explicit tuple generation; no free oracle gates in an ordinary circuit upper bound.
Network: Delta extracts actual ordinary program and descriptions, Sigma proposes routes, Theta composes shared queries, Pi checks strict dimension and true semantics, G must derive a common source-dependent contraction without current-table self-access, CLOCK truncates and charges all attempts. No new mechanism showing this implication. Counting/conditioning is abstract and adapts to matched oracle interpreters; no nonrelativizing or nonalgebrizing proof established. AEC-2 peer mixed-oracle obstruction remains relevant, not independently imported. The hardness property is large (density >1-2^(-2m-2)), useful against small ordinary circuits, constructivity unconditional only at Pi2^P explicit-table level, not proved in P. Under marked P=NP it becomes P-constructive but this does not yield contradiction without extra cryptographic assumptions, which are not used. AW algebrization and natural-proofs barrier not bypassed.
Cai-Watanabe DOI 10.1137/S0097539703422716: explicit Sigma2 fixed-exponent lower bounds with hardness-dependent evaluator. FLMV DOI 10.1145/1101821.1101822: selected simultaneous deterministic SAT time-space exclusions, not all p. DvM Dagstuhl 2006 Eq(3)-(4), Lemma5, Theorem7 visually checked: compatible deterministic all-input QSAT_k tau+(k-1)sigma<k excluded via bit-local reduction and k-block speedup/diagonalization. Our graded source/clock lower bound neither supplies such caps nor transfers from its restricted oracle model to ordinary SAT. No ETH/SETH/FP=#P.
First OPEN: derive from actual fixed SAT code a common charged decision controller for the hereditary canonical family with strict earlier-dimension access and the above local/description/coverage caps, or a different nonrelativizing contraction. Actual unrestricted forbidden-region entry: NONE.

## 6. Reproducible finite checks
Python 3 standard library. Executed: 8640 exact binomial-tail comparisons (8064 nonzero), 3279 ternary predictors, 335922 predictor/table pairs, 4160 dyadic union checks; zero discrepancies. Checks validate arithmetic and distribution, not canonical evaluation complexity. Complete checker:

```python
from itertools import product
from math import comb
from collections import Counter
from fractions import Fraction
checks = nonzero = 0
for t in range(1,257):
    for a in range(1,t//4+3):
        bad=sum(comb(t,j) for j in range(t+1) if (t-2*j)**2>4*a*t)
        assert bad*(1<<(2*a-1))<=1<<t
        checks+=1; nonzero+=bool(bad)
patterns=pairs=0
for M in range(1,8):
    tables=list(product((-1,1),repeat=M))
    for y in product((-1,0,1),repeat=M):
        t=sum(v!=0 for v in y)
        counts=Counter(sum(u*v for u,v in zip(y,f)) for f in tables)
        assert counts=={t-2*j:comb(t,j)*(1<<(M-t)) for j in range(t+1)}
        patterns+=1; pairs+=len(tables)
unions=0
for m in range(1,65):
    for B in range(65):
        s=sum((Fraction(1,1<<(L+2*m+3)) for L in range(B+1)),Fraction())
        assert s<Fraction(1,1<<(2*m+2))
        unions+=1
print(checks,nonzero,patterns,pairs,unions)
```
