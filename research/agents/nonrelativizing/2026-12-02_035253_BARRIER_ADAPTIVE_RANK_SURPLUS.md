# ARS-1 | Adaptive aggregate-query rank surplus and complement-parity falsifier
2026-12-02 03:52 Pacific | Proof Barriers Audit | PROVED WITH SCOPE; independent reconstruction requested; no priority claim. P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519, revised manuscript c043828600f3f38c5b159c020195c954c6b359da lines 1–100, SMS-1 blob 3d0df3554d086df56655e3a3ecaf2ea39ac3653f, SIM-1 01c2914fae02e0e8976db25dc77df9ca132de69b, OEG-1 f16811365473a8adcba2016343dcd09dc0de125b, NDC-1 10930e20b6a8ae7499b94e2f8a3f98e216d97327. No peer claim imported as a dependency. External/native benchmark intake incomplete; abstract table model, native IDs N/A.

## 1. Exact posterior-rank lemma (unconditional)
Let m>=1, M=2^m, f in GF(2)^M uniform. Fix earlier tables as independent side information. A finite deterministic batch controller of encoded length L selects a mask K independently of the current table (the choice may be hardwired nonuniformly and charged in L). Grant f outside K. The controller adaptively requests linear measurements a_i dot f, where each coefficient vector may depend on previous answers and the granted outside bits. Log every measurement, including failed/speculative routes. It outputs distinct flagged addresses A subset K and proposed bits y. Fix the outside bits and an attained complete transcript. With Q_K the matrix of query rows restricted to K, the conditional distribution of f_K is uniform on the affine fiber Q_K f_K=b. Induction on queries proves both directions: any vector satisfying these fixed equations follows exactly the same adaptive transcript, and every vector producing that transcript satisfies them. Exit flags, A and y are fixed on the fiber.

Let E_A be the matrix of distinct coordinate rows for A restricted to K. Define r=rank([Q_K; E_A])-rank(Q_K). Greedily choose a canonical subset P of A of size r whose coordinate rows are independent modulo the query row space. The projection of the fiber to P is surjective onto GF(2)^r, with equal preimage sizes. Therefore the number e of incorrect predictions on P has the exact conditional Binomial(r,1/2) distribution. In particular the probability ALL predictions are correct is at most 2^-r. It may be zero if the predicted dependent coordinates are inconsistent. No independence assumption between adaptive queries, across inputs, or between outputs and query choices is used.

## 2. Canonical hereditary family and error-aware bound
Fix once a binary encoding of guarded acyclic deterministic Boolean batch controllers with linear-query coefficient generators and mask generators, including all gates, addresses, guards, shared state, output flags and wiring. For an explicit table of M bits, simulation including expanding coefficient rows, logging and Gaussian elimination is polynomial in M and L<=M. Equivalently use a fixed interpreter with a fixed polynomial-in-M clock chosen BEFORE canonical construction. No unbounded program search. Earlier tables are explicitly supplied in this counting model. Every mask choice and auxiliary advice is included in L. Treat ill-formed descriptions as noncontrollers.

Write V(r,e)=sum_{j=0}^e binom(r,j), D_m=2m+3. For fixed controller, on every attained fiber the event 2^r>2^(L+D_m)V(r,e) is an initial interval in e, so its conditional probability is at most 2^(-L-D_m) by the exact binomial law. Thus after union over at most 2^L descriptions of each length 0<=L<=M, failure probability <=(M+1)2^-D_m <1/4. For each fixed earlier-table prefix a qualifying extension exists. Select lexicographically first such f_m. The property is:
 r <= L+D_m+log2 V(r,e).
For all sound exits, e=0, hence r<=L+D_m and |A|<=rank(Q_K)+L+D_m. For e<=eta*r with fixed 0<=eta<1/2, entropy bound gives r(1-H2(eta))<=L+D_m. Long descriptions L>M give trivial bounds. Counts and comparisons use integers of O(M+L+m) bits, not unit-cost exponentials.

BAD membership in NP relative to explicit M: guess description, simulate on the supplied current/earlier tables, compute the query rows and ranks, pivot subset and exact e, compare integer threshold. GOOD in coNP, prefix extension in Sigma2. Construct all preceding tables and current table with <=2M prefix tests, giving for fixed integer h>=1, m=floor(log2(N^h)), F_h(x)=f_m(x[1:m]) in Delta3^P (small N totalized). All preceding table bits total <M. Ordinary circuit exponent b(h)=h: take K=full, Q empty, all M exits correct, so M<=L+D_m. A g-gate bounded fan-in circuit has L=O((g+m)log(g+m+2)) including wrapper that loops over M addresses, hence g=Omega(M/log M); decision tree upper O(M). The wrapper is a fixed polynomial-in-M interpreter mode or a compact loop with fixed clock; not M copied circuits charged as L. This is a newly designated family, not asserted identical to SMS or QDH.

## 3. Explicit escape: all-but-one parity
For ANY f, supply one advice bit t=XOR_y f(y). Query q_x= XOR_{y != x} f(y) and output t XOR q_x. Each aggregate excludes its own target, and one query per input suffices. Query coefficient generator is an equality comparator plus NOT, O(m) gates. This falsifies extending SMS point-query J bound to arbitrary target-free aggregate queries even when each query is independent of f(x) as a linear form. For M even, the full batch matrix is I+11^T, invertible because (11^T)^2=0 in GF(2). For any proper nonempty subset A of rows with K=full, rank(Q)=|A| and the surplus is exactly one: Q+E spans the coordinates A plus the all-ones vector. For full A surplus zero. ARS is compatible with the escape.

But ordinary computation of q_x is not inexpensive by virtue of its coefficient generator: q_x=f(x) XOR t. Nonuniform ordinary gate complexities of q and f differ by at most one NOT, even if t is not uniformly known. Any ordinary circuit implementation of this virtual aggregate on the canonical family needs exponent h. No assumption about parity counting collapse is used. This gives a concrete non-black-box audit: efficient construction of a query descriptor does not establish efficient evaluation of its answer.

## 4. MARKED ordinary contradiction attempt
Assume P=NP only here. Fix one ordinary uniform deterministic SAT solver T_sat(Q)=O(Q^p) for arbitrary fixed finite p>=1 BEFORE h,k. Suppose G produces for F_(2h) a compact batch controller (L=N^(d+o(1))) with sound coverage |A|>=N^(2h-beta+o(1)), and projected aggregate rank rank(Q_K)<=N^(v+o(1)). Then necessarily max(d,v)+beta>=2h. Thus a common d,v,beta independent of h, or max(d,v)+beta<=h+O_p(1), would give contradiction. The rank is TOTAL across the batch, not the maximum number of scalar queries per individual input. The complement-parity escape shows why the latter cannot replace it. P=NP does not give the proposed rank/coverage bounds, nor ordinary evaluation of aggregate answers. No actual upper bound contradicting the theorem has been derived. END marked assumption.

For an actual serial bit implementation, define A0 as all non-SAT work including uniform acquisition, mask construction, preprocessing, all failed paths, row/query construction, routing, communication, table accesses, decoding, and aggregate answers unless separately computed via charged calls. In marked context T<=O(N+A0+sum_i(1+Q_i^p)), S<=O(N+T), CM<=(T+1)(S+1), ordinary multitape simulation gates O((N+T)log(N+T+2)) (Pippenger-Fischer). Explicit rank logging itself has polynomial-in-M cost, not claimed cheap in N; if used in actual G it must be charged. No independent minima or uncharged oracle simulation. Delta extracts actual coefficient dependencies; Sigma proposes contractions; Theta compiles shared ordinary gates; Pi audits rank and exit errors; G must derive source-dependent common caps, CLOCK counts actual execution, distinguishes aggregate rank across a batch from single-input resources.

## 5. Barriers and published boundaries
Cai-Watanabe DOI 10.1137/S0097539703422716: fixed-h Sigma2 circuit lower bounds >N^h, alternating time O(N^(h^2+h)). Does not supply a common exponent. DvM primary https://doi.org/10.4230/DagSemProc.06111.20 pp7–9 Eq(3)-(4), Lemma5 and Thm7 visually inspected: compatible uniform unrestricted deterministic QSAT_k caps tau_k+(k-1)sigma_k<k excluded. FLMV DOI 10.1145/1101821.1101822 excludes specified small-space time exponents below golden ratio; not arbitrary polynomial. ARS provides neither unrestricted QSAT solver nor simultaneous caps. Actual unrestricted crossing NONE. Natural property large and useful against specified description budgets, unconditional constructivity only coNP relative to explicit M (earlier tables supplied); no P-natural recognition proved. Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/ formal algebrization not bypassed by linear rank; arbitrary linear aggregate access is not identical to their low-degree-extension oracle, and the example is only a scoped query-model falsifier. No ETH/SETH, FP=#P, cryptographic premise, or restricted-to-unrestricted transfer. First OPEN: derive from the actual fixed SAT implementation a genuinely ordinary contraction with common charged exponent, rather than assume rank-deficient aggregate access or cheap query-answer evaluation.

## 6. Executed finite check
700 seeded adaptive controllers (M=2..8, up to four queries), exhaustive 50,800 table/controller pairs, 21,259 fibers, aggregate 10,459 independent pivot coordinates, exact binomial histograms and ranks; six even power-of-two parity sizes with every nonempty prefix subset; zero discrepancies. Python checker SHA256 236d6a5145ccf2e0b90b15324bcd03d30c23d32da95047a7436add97e8748392. Finite tests validate the fiber identity, not asymptotic circuit lower bounds. Reproduce:
```python
from random import Random
from collections import Counter, defaultdict
from math import comb
rng=Random(20261202)
def rank(rows):
    basis={}
    for a in rows:
        while a:
            b=a.bit_length()-1
            if b in basis: a^=basis[b]
            else: basis[b]=a; break
    return len(basis)
checks=groups=surplus=0
for M in range(2,9):
    for _ in range(100):
        K=rng.randrange(1,1<<M)
        steps=rng.randrange(0,5)
        q={(i,t):rng.randrange(1<<M) for i in range(steps) for t in range(1<<i)}
        pred={t:(rng.randrange(1<<M)&K,rng.randrange(1<<M)) for t in range(1<<steps)}
        fibers=defaultdict(list)
        for f in range(1<<M):
            t=0
            for i in range(steps):
                a=q[i,t]
                t|=((a&f).bit_count()%2)<<i
            fibers[f&~K,t].append(f)
        for (outside,t),fs in fibers.items():
            rows=[q[i,t&((1<<i)-1)]&K for i in range(steps)]
            A,y=pred[t]; basis=[]; rr=rank(rows)
            for i in range(M):
                if A>>i&1 and rank(rows+basis+[1<<i])>rr+len(basis): basis.append(1<<i)
            r=len(basis); mask=sum(basis)
            hist=Counter(((f^y)&mask).bit_count() for f in fs)
            assert len(fs)==1<<(K.bit_count()-rr)
            assert r==rank(rows+[1<<i for i in range(M) if A>>i&1])-rr
            assert all(hist[e]*(1<<r)==len(fs)*comb(r,e) for e in range(r+1))
            assert sum(hist.values())==len(fs)
            checks+=len(fs); groups+=1; surplus+=r
for M in (2,4,8,16,32,64):
    rows=[((1<<M)-1)^(1<<i) for i in range(M)]
    assert rank(rows)==M
    for a in range(1,M+1):
        assert rank(rows[:a]+[1<<i for i in range(a)])-rank(rows[:a])==(a<M)
print(checks,groups,surplus)
```
Registry candidate RLB-ARS-AGGREGATE-SURPLUS: submit via #328 for conflict-safe coordinator intake; no peer-owned file modification.
