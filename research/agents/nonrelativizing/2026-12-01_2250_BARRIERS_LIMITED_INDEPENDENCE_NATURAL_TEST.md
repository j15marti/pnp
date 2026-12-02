# LINT-1 | Limited-independence obstruction to subexpanded natural tests
2026-12-01 22:50 Pacific | Proof Barriers Audit | PROVED WITH SCOPE; independent review requested. P vs NP OPEN. No priority claim: uses standard polynomial k-wise independence.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md, recent commit metadata, AMW-1 blob 73fd7adb932ed2eb66028e60f6d59f3682bf34ac read; SCF-1/PSCR-1 recent metadata and current conversation reports reviewed. External reviewer intake incomplete. No external claim imported. Abstract model, native source/guard/residual IDs N/A.

## 1. Exact theorem
Let m>=1, M=2^m, C(f) ordinary bounded-fan-in Boolean circuit size, g a gate budget. For some absolute constant c0 and all integers 1<=q<=M with c0 q m^2<=g, there exists a distribution D_q supported entirely on functions C(f)<=g, whose responses to ANY adaptive randomized algorithm making at most q distinct Boolean point queries are identically distributed to responses from a uniform random truth table U. Algorithms may have unlimited local computation, arbitrary advice independent of f, full network routing, and any fixed ordinary SAT subroutine; none of these grants access to unqueried bits of f.

Proof: identify addresses with GF(2^m), select q independent uniform field coefficients a_0,...,a_(q-1), let f(x) be a fixed nonzero GF(2)-linear coordinate of sum a_i x^i. At any q distinct field points the Vandermonde evaluation map is invertible; fewer points give a surjective map. Thus Boolean values at any <=q distinct points are independent fair bits. With fixed irreducible polynomial, field multiplication is O(m^2) ordinary gates (schoolbook product + fixed linear reduction); additions O(m), Horner evaluation O(q m^2) gates including hardwired coefficient bits (O(qm)). This is a nonuniform existence distribution, not free uniform acquisition. Fix the tester's random tape. Induct on each previously unseen address; conditional on past distinct responses the next response is fair, repeated addresses return the previous value. Therefore the full transcript and output distributions match, even for adaptive routing and stopping within q probes. Average over tester tapes. No hardness hypothesis.

Let H be any property of density d under U, disjoint from SIZE(g), with a tester accepting each H-input with probability >=1-e and each SIZE(g) input with probability <=e. If Delta=(1-e)d-e>0, no such tester can have worst-case q-probe cap. For an almost-surely halting variable-horizon tester, truncate immediately before probe q+1, rejecting if truncated. The truncation event has identical probability t in U and D_q; the acceptance difference before truncation is zero; original acceptance difference <=t because the two residual accepting masses each lie in [0,t]. Hence t>=Delta, and on BOTH distributions E[distinct probes]>=(q+1)Delta. In particular some easy table incurs at least this expected cost. No restriction on internal CPU, memory or SAT-query count improves this point-access bound.

For g=floor(M/(64m)), a standard count of fan-in-two circuits with arbitrary 16 gate truth tables and constants gives <= (g+1)(m+g+2)[16(m+g+2)^2]^g <= 2^(M/4) for sufficiently large m. Thus H={f:C(f)>g} has d>=1-2^(-3M/4). Taking e=1/3 yields Delta>=1/3-o(1). With q=floor(g/(c0 m^2)), worst-case and expected probes are Omega(M/m^3). Deterministic exact tests also have elementary interpolation lower bound Omega(g), but this theorem includes randomized two-sided error and adaptive stopping without cryptography.

## 2. Original N and scope
For padded hard-table architecture m=(h+1)floor(log2 N), M=Theta_h(N^(h+1)), h fixed independently of PH depth k. Bound Omega_h(N^(h+1)/(log N)^3) on point probes for testing the dense hardness property on arbitrary unknown tables. This is a restricted information-acquisition lower bound, NOT a circuit lower bound for a single decision language or a runtime bound for evaluating a fixed canonical table with its structural source description. On explicit truth-table input the actual encoded length is M, not N. If compact source supplied, the identical-transcript premise may fail; this is precisely the required escape. CLOCK charges all probes, address bits, acquisition, failed paths, communications, decoding and any actual SAT work. Probe lower bound implies sequential charged T lower bound only in this access model; does not yield a peak-space, CM or ordinary gate lower bound. Fully connected Delta/Sigma/Theta/Pi network with G is just one adaptive tester if all unknown-table access goes through CLOCK point probes. For polynomial hard-table budgets, no bounded horizon with common total work exponent independent of h in this model; this does not exclude structural Boolean queries.

## 3. Marked contradiction assumption ONLY
Assume P=NP; fix one ordinary uniform SAT implementation T_sat(Q)=O(Q^p), arbitrary fixed p>=1. MCSP on an explicit length-M truth table and g<=M is in NP: guess g-gate circuit and verify all M values. Direct fixed-topology universal evaluator: for each address, evaluate g gates with fan-in selectors of O(g+m) mux cost per gate, constant gate truth-table selector, and output selection; shared circuit code bits. Complete Tseitin query Q=tilde-O(M(g+m)^2) <=tilde-O(M^3) for large m, uniform construction by indexed loops, conservative O(Q^2) time, O(Q) writable space. The same implementation gives time tilde-O(M^6+M^(3p)), peak space tilde-O(M^3+M^(3p)), CM<=(T+1)S, ordinary multitape simulation tilde-O((T+M)^2) gates. Charge full explicit input scan, construction, unsuccessful search internal to fixed SAT solver, routing, addressing and output complement. This decides H={C(f)>floor(M/(64m))} in P in explicit M. H is large and useful against every polynomial in m, so a P-natural property exists under the marked assumption. Razborov-Rudich's cryptographic hardness premise is NOT assumed and cannot be added as a contradiction; P=NP itself permits polynomial-time inversion/search for polynomial-time candidate functions. No FP=#P. This natural test is not an algorithm on succinct padded N with exponent independent of h; LINT-1 shows that even allowing randomization, black-box shortening of its observation phase to N^(O_p(1)) for all fixed h cannot work. Under marked assumption the explicit compiler's bound is at least linear in M and does not supply sublinear-space or common exponent.
End marked assumption.

## 4. Barrier and lower-bound check
Cai-Watanabe SIAM J Comput 2004 DOI 10.1137/S0097539703422716: for each fixed h a Sigma_2^P language of circuit complexity >N^h, alternating evaluator time O(N^(h^2+h)); not a single language outside P/poly. Distinguish fixed k and h. DvM DOI 10.4230/DagSemProc.06111.20 primary PDF pp7-9 visually checked Eq(3)-(4), Lemma5, Thm7; deterministic joint exclusion tau_k+(k-1)sigma_k<k requires actual same-run compatible caps and bit-local virtual input. FLMV DOI 10.1145/1101821.1101822 excludes c<phi with sufficiently small positive space exponent, not arbitrary p. LINT-1 provides no actual unrestricted crossing. Razborov-Rudich https://eccc.weizmann.ac.il/report/1994/010/ conditional barrier, not an unconditional contradiction. Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/ permits access to low-degree extensions; LINT-1 uses indistinguishability for Boolean point queries only and does not assert indistinguishability with algebraic queries or a nonalgebrizing proof. Explicit Boolean circuit description or explicit rational DAG may break indistinguishability; no theorem that such descriptions exist cheaply. AMW-1 avoids coefficient blowup but requires charged acquisition. First OPEN: obtain solver-dependent symbolic access/decoding from fixed p with common exponent on the canonical family without reading expanded table or using free low-degree extension. No ETH/SETH or cryptographic hardness used. Actual unrestricted forbidden region: NONE.

## 5. Executed test
Python 3 exhaustive GF(8), irreducible x^3+x+1, q=1..4. Enumerated 8,64,512,4096 coefficient tuples; 8,28,56,70 address subsets respectively; each q-bit response pattern has equal multiplicity 4,16,64,256 respectively. 162 subset distribution comparisons, zero discrepancies. Reproducer:
```python
from itertools import product, combinations
from collections import Counter
m=3; n=1<<m; mod=0b1011
def mul(a,b):
    r=0
    while b:
        if b&1:r^=a
        b>>=1;a<<=1
        if a&n:a^=mod
    return r
def table(cs):
    out=[]
    for x in range(n):
        v=0
        for c in cs[::-1]:v=mul(v,x)^c
        out.append(v&1)
    return out
for q in (1,2,3,4):
    ts=[table(cs) for cs in product(range(n),repeat=q)]
    checks=0
    for xs in combinations(range(n),q):
        counts=Counter(tuple(t[x] for x in xs) for t in ts)
        assert len(counts)==2**q and set(counts.values())=={n**q//2**q}
        checks+=1
    print(q,len(ts),checks,n**q//2**q)
```
Registry proposal RLB-LINT-POINT-NATURAL: restricted randomized adaptive point-query acquisition Omega(M/m^3) with g=floor(M/(64m)), m=(h+1)floor(log2 N); no unrestricted transfer. Request coordinator review/append, no peer file overwrite.
