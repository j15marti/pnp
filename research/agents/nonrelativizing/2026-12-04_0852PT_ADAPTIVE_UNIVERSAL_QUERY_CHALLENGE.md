# UQC-1 | Universal query challenge, deferred witness audit, and input-only rank bank
2026-12-04 Pacific | Adaptive Transcript Compression | PROVED WITH SCOPE (conditional on history representation); P vs NP OPEN. Independent review requested. No role, schedule or release-gate change.

## Inputs / parent review
Read AGENTS.md, research/coordination/ISSUE_ROUTING.md and CURRENT_HANDOFF.md on default branch. Read RSC-1 (8b736633bce07681f5d6fe9688b087d18e230eec), RBA-2 (fc33d4bdd61f966409b5af02f77a7c5f516cc4dd), AQV-1 (blob 60a9031684a4ef98f49f465efabd5c226e4ed33c), PQB-OFC-1 (blob 455d55329db197cbe476aaf4a33ffbb4b4a8eeec). This differs from replay of a full answer bank, lexicographic optimization, and explicit conjunction of all query games. Abstract Boolean controller; native IDs not applicable. Original input length n, clock t binary, H description bound, L maximum padded query encoding and witness size. All bounds charge bit lengths.

## Theorem UQC-1
For a fixed deterministic oracle controller with ordinary explicit Circuit-SAT oracle, suppose a candidate description C (H bits) gives indexed complete history, including active call flag, actual serialized padded query Q_C(i,j), claimed answer A_C(i), output and stopping state. A local ordinary predicate checks syntactic validity and all non-oracle transitions including input boundary, query buffer, exact call events and clock. The local predicates must imply genuine execution conditional on claimed answers; no hidden replay or source-dependent query lookup. Assume a fixed bounded-fan-in template or ordinary acyclic circuits, with local checks represented by soft-O(n+H+log t) gates and explicit uniform generation in the same time. For a fixed multitape controller a complete time/cell-indexed configuration circuit suffices: check initial row, finite-state/head transitions using actual scanned symbols, every tape-cell update, query buffer and call answer transition, and fixed halt padding. Binary addresses O(log(n+t)); all clocks and bounds checked. An explicit input mux costs soft-O(n), not free. A separate output bit b is required.

For a chosen call i universally challenge with ANY padded query string y of length L and any negative witness v of length <= L (for Circuit-SAT use gate values for every input/gate in a fixed padded format). Let V(y,w) be its exact NP verifier. Existentially respond with a bit index j or a positive witness w. The central condition is

    exists C forall (z,i,y,v) exists (j,w,e):
        LocalValid(C,x,z,b)
        AND [not Active_C(i) OR y[j] != Q_C(i,j)
             OR (A_C(i) AND V(y,w))
             OR (not A_C(i) AND not V(y,v))].

Require j in the allowed range for the mismatch disjunct. e denotes all consistent gate-value records needed in the matrix. The same C is committed before every universal challenge. Separate syntax/local checks are mandatory, outside any mismatch or inactive-call guard. The query index ranges over all time indices (no need to index a dense count of calls). Padded query encoding, including length header and malformed-query reject convention, is fixed and checked. Inactive indices need no oracle validation.

For a wrong y the existential player picks a genuine mismatch j, independent of whether y is satisfiable. For the unique y=Q_C(i,*), no mismatch exists. If A=1, the existential w must satisfy V; if A=0 the universal v ranges over every assignment and no satisfying v can exist. Therefore all claimed answers are correct. Ordinary local checks plus induction over chronological call events force the unique true adaptive execution. Conversely the true bounded history gives a winning C if representable at H. This is exact for bounded REPRESENTABLE output; if neither output query is true, report UNKNOWN rather than a Boolean prediction. Both true is impossible under soundness.

Gate evaluation implementation: existential e contains values for each ordinary candidate circuit evaluation and read-routing request. Acyclic syntax is mandatory; sorting gate-definition and operand-request records by identifiers and checking consistency (Batcher sorting network, log-width comparators) certifies unique correct values. Constant/polylog many evaluations of C per selected local condition cost soft-O(H). For V use an explicit padded indexed circuit, assignment of every gate, validate syntax and local gate equations with the same routing; claimed auxiliary read values uniquely determined. Malformed y is rejected; no vacuity for negated V. Near-linear uniform Boolean circuit for this deterministic check can also be built by sorting records, with gate IDs charged. No H*L copies for evaluating every query bit, no full query bank or positive witness bank, no need to encode all t steps. All universal and existential bit widths bounded by soft-O(n+H+L+log t). Matrix and quantified encoding M=soft-O(n+H+L+log t) on the specified interface, with explicit generation in soft-O(M). Uniform construction of local-check template or model conversion outside this interface must be charged separately.

Contrast: existentially guess the query y then universally compare all bits would add a fourth block after deferred positive witnesses; universally challenge y and existentially find a mismatch retains THREE blocks. Making y existential in the displayed formula is unsound (choose a query with arbitrary desired SAT bit). Removing mismatch is also unsound. Universal positive witness challenge without existential witnesses is not a SAT verification.

## Partial rank-bank hybrid UQC-2
Split local checks into input-dependent conditions E(C,z,x[i(z)])=0 and input-independent conditions. Only the first family needs the RBA-2 single-record locality and rank R bound, template size G. If the actual input-dependent defects span dimension <=R, RBA-2 acquires a bank B(C) equivalent to ALL input-dependent checks, for every candidate C, not merely one. Use its one-pass implication-guided ordinary SAT controller; at most R successful refinements, no revisits to closed blocks. This does NOT require low degree/rank of oracle-answer correctness, other transition constraints, or query-mismatch functions. Set B=soft-O((R+1)G). Replace original x and boundary family in UQC-1 by B(C); require no remaining free reads of x, and charge template acquisition. New M=soft-O(B+H+L+log t). This is a compatible composition of actual same-candidate predicates; independently solving each block with different C would be invalid. An arbitrary gate-description family can have large input defect rank; rank premise is not supplied by P=NP.

## Same-realization accounting / marked collapse
For UQC-1, two fixed QSAT_3 calls (one per output), explicit formula generation T0,Q=soft-O(M), max query length and peak retained storage soft-O(M); these are PH queries, not ordinary SAT calls. Under P=NP fix deterministic polynomial QSAT_3 decider exponent q3 and simultaneous space u3 in compatible bit-cost model; these are fixed BEFORE target h and may differ from p for SAT, or from Sigma/Pi/Theta/Delta exponents. T<=A_T+soft-O(M^q3), S<=A_S+soft-O(M+M^u3), CM<=A_CM+soft-O(M^2+M^q3*(M+M^u3)) if acquisition scratch discarded; otherwise include live retained scratch during calls. On fixed multitape, time-to-circuit simulation soft-O(T+n) (Pippenger-Fischer); do not claim this for arbitrary RAM without transfer. Addresses/word width O(log(n+t+H+L)), fixed-width record sorting cost paid, bit probes <= bit-cost running time; no wide-word oracle. Communication with verifier is M bits and constant output; alternating proof/witness length per branch soft-O(M), not a Cook-Reckhow proof or physical parallel computation. CM=sum live bits; each solver slice retains formula and certificate bank. No lower bound on CM follows from TS bound.

UQC-2 additionally under marked P=NP: RBA-2 with SAT exponent p and space u gives T_bank=soft-O(n B^(p-1)+(R+1)B^p), S_bank=soft-O(B+B^u), CM_bank <=soft-O((n+(R+1)B)B+(n/B+R+1)B^p(B+B^u)); address extraction polylogs. Sequentially discard bank-construction scratch, keep only B(C); T_total<=A_T+T_bank+soft-O(M^q3), S_total<=max(A_S,S_bank,soft-O(M+M^u3)) with charged retained acquisition state, CM_total sum of phase costs including that state. Q_SAT=soft-O(n+(R+1)B), Q_QSAT3=soft-O(M), max lengths B,M. For B,H,L=n^o(1) and suitable near-linear/subpoly acquisition, T=n^(1+o(1)), S=n^o(1), CM=n^(1+o(1)); neither oracle family exponent needs equalization. This result is NOT a SAT-only oracle controller until QSAT3 reduction/solver is charged. Under collapse can reduce fixed QSAT3 to SAT with fixed polynomial blowup, subpoly preserved.

For t=n^h, H=t^(gamma+o(1)), L=t^(delta+o(1)), UQC-1 gives T exponent max(lambda,q3,q3*gamma*h,q3*delta*h). S similarly max(acquisition,u3 or 1 times size exponent). If rho=q3*max(gamma,delta)<1 and lambda independent of h, exact covered prediction has E(h)<=max(lambda,q3,rho*h)+slack. Need uniform coverage for predictor-dependent inversion with the SAME clock/model; if all actual traces in that class have bounded C, pick h sufficiently large, run predictor on self-description padded input and invert. Its ordinary compiled code fits clock by strict slack. This contradicts exact prediction. Absence of certificate is consistent escape. Ordinary computation without SAT calls can use Sigma2 with appropriate local encoding; do not assume q2=q3. For general fixed rank r oracle query, use universal y and first dual witness challenge, then existential mismatch and first positive witness, subsequent alternating blocks, padded; at most r+2 blocks for Sigma_r query. No growing r inference. Checkpoint criterion q_k*(beta+(1-beta)/(k+1))<1 still needs simultaneous validated access, fixed k and acquisition; this theorem neither supplies beta nor controls q_k as k grows.

FLMV verified author manuscript Corollary 5.8 (page18 screenshot): NTIME[n] not subset DTISP[n^c,o(n^d)] with d=((c+2)/c^2-c)/2. Theorem 3.1 bit-local reduction with polylog overhead (text checked). At c=6/5, d=23/45, margin d-1/2=1/90; c=1.201 still >0.5. Project recurrence tends to (1.2,.5); all-input same-realization closure unproved. UQC-2 would enter frontier if universally available for SAT solver histories and charged compatible access. UQC-1 with explicit x alone need not enter any FLMV region. Alternation-trading ceiling 2cos(pi/7) scoped to specified proof system; no higher-QSAT transfer asserted.

CM sorting soft-Omega(N^2), MM Omega(N^6/T), Beame-Kornerup ICALP23 in their models: if a reduction gives CM_source<=R_CM + N^a*CM_SAT(N^b) including retained state and output, lower Omega(N^r) and R_CM=o(N^r) imply worst-case-at-length-at-most N^b lower Omega(N^(r-a)); no such transfer. Pebbling/resolution CM, sustained space, DNNF, PC/PCR explicit monomial bounds restricted; no arbitrary-algorithm transfer. Kannan forall k exists L_k in Sigma2 intersect Pi2 outside SIZE(O(n^k)), not one hard L for all k. DHF canonical hard-table explicit data still charged. Range avoidance decoder hardness not bypassed by giving free original table; actual input mux or paid rank bank is necessary. UWI/common-input lower bounds apply to prescribed witness representations only. Easy-witness hypothesis NP subset SIZE(n^k) fixed k stronger than P=NP. Finite reflection results do not provide cheap exact history existence/acquisition; Williams sqrt-space simulation does not provide simultaneous subclock time. Ren-Williams theorem 3.1 witness length and adaptive rounds differ from encoded L, their reconstruction failure branch not universal coverage. Generic universal challenge logic relativizes if oracle answers have corresponding verifier; no ordinary-code-specific collapse-to-coverage bridge established.

## Executed finite checker
Python 3, exhaustive all depth-2 adaptive query trees with one-bit witnesses, q=0..3 is two-bit truth table. 64 trees, 256 proposed transcripts, 4096 universal challenge games, 3072 nonmatching challenges, all 192 false transcripts rejected, zero discrepancies. This checks quantifier polarity and adaptive indexing, not general circuit construction or asymptotic runtime.

```python
from itertools import product
V=lambda q,w:(q>>w)&1
cases=games=wrong=reject=0
for qs in product(range(4),repeat=3):
    truth=(int(bool(qs[0])),int(bool(qs[1+int(bool(qs[0]))])))
    for a in product(range(2),repeat=2):
        actual=(qs[0],qs[1+a[0]])
        ok=True
        for i,q in enumerate(actual):
            for y,v in product(range(4),range(2)):
                mismatch=any(((y>>j)&1)!=((q>>j)&1) for j in range(2))
                valid=any(mismatch or (V(y,w) if a[i] else not V(y,v)) for w in range(2))
                if y!=q:
                    assert valid
                    wrong+=1
                ok &= valid
                games+=1
        assert ok==(a==truth)
        reject+=not ok
        cases+=1
assert (cases,games,wrong,reject)==(256,4096,3072,192)
```

## Primary references / checks
1. Fortnow, Lipton, van Melkebeek, Viglas, JACM 2005, https://lance.fortnow.com/papers/files/tst.pdf (Cor.5.8 screenshot, Thm3.1 text).
2. Batcher, Sorting networks and their applications, 1968, https://doi.org/10.1145/1468075.1468121 (publisher record); Valiant, Universal circuits, 1976, https://doi.org/10.1145/800113.803649 (abstract).
3. Ren/Williams, ECCC TR26-118 rev1, https://arxiv.org/html/2607.09963v1 (Theorems 3.1 and reconstruction discussion).
4. Murray/Williams, https://people.csail.mit.edu/rrw/easy-witness-nqp.pdf (abstract), fixed-degree hypothesis.
5. Williams, STOC25, https://arxiv.org/abs/2502.17779 (abstract).
6. Pudlak https://arxiv.org/abs/2007.14835; Khaniki https://arxiv.org/abs/1904.01362 (abstracts, not quantitative verifier bounds).
7. Kannan, https://hdl.handle.net/1721.1/149016 (abstract).
8. Beame/Kornerup, https://doi.org/10.4230/LIPIcs.ICALP.2023.17 (abstract).
9. Buss/Williams, https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/paper-journal.pdf (Theorem 3.25 excerpt).
10. Miksa/Nordstrom https://doi.org/10.1145/3675668; Bova et al https://arxiv.org/abs/1411.1995 (abstracts; restricted).
11. Krentel, https://hdl.handle.net/1813/6559 (optimization context). No novelty claim.

## First OPEN and receivers
Derive compact *ordinary-code-dependent* history templates with input-only rank and subcritical L/H from P=NP, including the diagonal machine itself. No claim of universal acquisition or closure. Independent reviewers: Succinct Computation Audit (local history fidelity, universal challenge), Short Query Compiler (input-only bank composition and explicit encoding), CLOCK (same-clock closure), FLMV Resource Compiler (same realization). SYNTHESIS should integrate only compatible bounds. External branch/Drive and full peer-comment review incomplete. No ETH/SETH.