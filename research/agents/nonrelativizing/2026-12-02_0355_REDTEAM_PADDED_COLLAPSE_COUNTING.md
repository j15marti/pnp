# PCO-1 | Padded SAT-collapse oracle with inaccessible constant-point algebraic extension
2026-12-02 03:55 Pacific | Relativization Red Team | PROVED WITH SCOPE (oracle countermodel; independent reconstruction pending; no novelty priority claim). P vs NP OPEN.

Intake: AGENTS.md 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519, revised manuscript c043828600f3f38c5b159c020195c954c6b359da lines 1-100, recent commit metadata and SIM-1 01c2914fae02e0e8976db25dc77df9ca132de69b read. SIM's marker restriction is a separate scoped obstruction, not a dependency. External reviewer/native intake incomplete; abstract oracle model, native IDs N/A. Registry candidate RLB-PCO-PADDED-COUNTING.

## 1. Claim and motivation
For every fixed rational r>1 there exists a decidable Boolean oracle A with P^A=NP^A (hence PH^A=P^A), and a one-query host solver for explicitly encoded A-oracle Circuit-SAT with query length O(N^r) and charged host time soft-O(N^r). Yet P^A cannot compute even the following unary function of its exact multilinear extension over fixed GF(4): E(1^n)=Atilde_(2n+1)(0,w,...,w), where w^2+w+1=0, 2n entries are w, and output is a bit. In particular P^A != P^(A,Atilde) and ParityP^A is not contained in P^A. For any prescribed p_orc>1 choose rational 1<r<p_orc to absorb polylogs; p_orc=1 is NOT claimed for unpadded input. The oracle depends on r. This is an obstruction to deriving paid exact off-cube arithmetic from Boolean black-box collapse, not the formal Aaronson-Wigderson separation direction or a separation of ordinary P and NP.

## 2. Oracle syntax and well-founded recursion
Let B be an as-yet-unspecified decidable set. Define A_B on tag-0 strings by A_B(0u v)=B(u) when |u|=|v| and v is the bitwise complement of u, zero otherwise. On tag-1 strings use a self-delimiting encoding 1 1^m 0 C 0^ceil(m^r), where C is an m-bit explicitly encoded acyclic Boolean oracle circuit with each input, ordinary gate and oracle operand wire explicitly listed, so the number of wires and gates and every internal oracle arity are O(m), and arity can be required <=m. The tag-1 answer is existence of an input assignment making C^A_B accept. Malformed strings return 0. Each nested query has length <=m <= L^(1/r), where L is enclosing query length (and is strictly shorter). Thus recursion is well-founded for every B, and decidable if B is decidable.

An NP^A_B computation of polynomial time can be unrolled into a polynomial-size existential oracle circuit: guessed nondeterministic bits, ordinary configurations and oracle gates, or guessed transcript with all actual oracle answers checked. Variable query lengths are handled by explicit polynomial-size dispatch over possible lengths. The padded encoding has polynomial length and can be asked once, proving P^A_B=NP^A_B. For an original explicit circuit description of N bits, construct the padded query of Q=O(N^r) bits using bit counters (r rational, compute ceil(N^r) by integer comparisons in polylog N after counting input). Time soft-O(N^r), peak writable space O(N^r) with full query buffer, CM <= (T+1)(S+1)=soft-O(N^(2r)), one oracle call. Oracle reply is explicitly unit-cost *only in this relativized model*. Its ordinary computation is not supplied. A host circuit with one oracle gate and O(Q) wire-description overhead is not an ordinary gate implementation. The unpadded Circuit-SAT problem is NP^A-complete; the same padded oracle input is not identified with an unpadded input.

## 3. Finite-slice circuit lemma and diagonalization
Fix a deterministic oracle machine M clocked at t=n^c, on unary input 1^n, where integer c>=1 is fixed. Freeze all B lengths except n up through t (longer slices irrelevant since query lengths only decrease); represent B's 2^n fresh bits by X=(X_u). For any fixed query q of length L<=t, tag-0 answer is a constant or one X_u. Queries of length <2n+1 cannot reach the fresh slice anywhere in their recursion, so are constants. A tag-1 query can be written as an OR over all assignments to the explicitly listed circuit's input and gate-value wires. Reject inconsistent ordinary gates/output in each term. For each oracle gate, the guessed operand wires fix a concrete shorter query; require its actual answer or negation according to the guessed output wire. Thus each OR term is an AND of shorter oracle-answer literals. There are at most 2^O(m) terms and O(m) literals per term. This construction is exact by acyclicity and enumerates all candidate assignments, including false ones. After at most R=1+ceil(log_r(c+1)) nested tag-1 expansions, length <=n (for sufficiently large n); hence no fresh dependencies. Push negations down using De Morgan; unbounded fan-in AND/OR depth <=2R+O(1), size 2^O_c,r(t) by tree expansion (constant number of levels). 

For M itself, enumerate all at most 2^t candidate adaptive reply transcripts, run its deterministic host computation with those replies, discard nonaccepting transcripts, and require every actual queried answer to agree. Each retained term fixes concrete query strings; one accepting consistent transcript exists iff M accepts. Another OR/AND layer adds depth 2. Consequently acceptance as a function of the 2^n fresh bits has fixed depth D(c,r), size <=2^O_c,r(n^c). No time bound on constructing this analytical circuit is asserted. Håstad's parity lower bound (e.g. correlation theorem, DOI 10.1137/120897432) excludes this size for computing parity on 2^n variables, since log size is polynomial in n whereas the required log size is exponential in n for fixed D. Thus some assignment to X makes M^A_B(1^n) disagree with parity(B_n).

Enumerate all polynomially clocked deterministic oracle machines (increase c as needed to cover constants and finitely many short inputs). At each stage choose n>previous frozen frontier, enumerate candidate B_n tables with all other unfixed lengths up to t zero, and test for mismatch. Search n in increasing order until one is found; the lower bound guarantees termination. Permanently freeze all B lengths through t, setting the selected slice and zero elsewhere. Future changes cannot affect the chosen computation or parity slice. The frontiers grow without bound, so simulating finitely many stages decides each B bit; no polynomial bound on this construction. A_B is decidable. Every polynomial-time oracle machine fails on some unary input, while ParityP^A contains L={1^n: XOR_{u in {0,1}^n} B(u)=1} (guess u, query 0u complement(u), count accepting paths modulo 2). This proves the claimed separation relative to A.

## 4. Fixed-point GF(4) identity
Use GF(4)=GF(2)[w]/(w^2+w+1). Set z_0=0, all remaining z_j=w. For any Boolean function f, its unique multilinear extension is sum_{a} f(a) prod_{j:a_j=1} z_j prod_{j:a_j=0}(1-z_j). At z_0=0, every tag-1 term vanishes. Every tag-0 nonzero term has n ones and n zeros in its payload, so its weight is w^n(1-w)^n=[w(1+w)]^n=1. Therefore E(1^n)=XOR_u B(u), embedded as 0 or 1 in GF(4). Query size Theta(n) bits, constant field width 2, base arity 2n+1, no variable query point once n fixed. This is a single constant-point extension, not a high-degree representation or large coefficient trick. It is not computable in P^A. If ordinary exact extension of the truth function of a succinct Boolean circuit were assumed cheap merely because its Boolean evaluations are cheap, the analogous identity (complement lift of its assignment predicate) reveals parity of its satisfying assignments. This does not show that ordinary P=NP cannot imply parity/counting collapse by a nonrelativizing argument; it refutes the black-box inference.

## 5. Fixed-p ordinary attempt and barriers
MARKED CONTRADICTION ASSUMPTION: assume ordinary P=NP; fix one uniform ordinary SAT algorithm with T_sat(Q)=O(Q^p), arbitrary finite p>=1, before h and k. The algorithm decides explicit SAT; its code can be unrolled and paid for. It does not follow from the Boolean decision interface that an exact off-cube extension of a succinct truth function is cheaply evaluable. The countermodel for each p_orc>1 shows a relativizing derivation of that general claim is impossible. This does not refute exploiting ordinary gate structure. For actual ordinary computations with non-SAT work A_dis, queries Q_i and complete routing/decoding charged, T<=O(N+A_dis+sum_i(1+Q_i^p)), S<=O(N+T), CM<=(T+1)(S+1), conservative ordinary multitape circuit simulation O((N+T)^3); no common bound on A_dis or Q_i is proved. A fixed-depth canonical hard family F_h in Delta_3^P has b(h)=h by counting and explicit-table prefix search; p fixed does not cap its acquisition exponent independently of h. If actual ordinary source yielded b(2h)<=b(h)+K(p) for all fixed h, choose fixed h>K(p) to contradict 2h<=h+K(p). This remains OPEN. END MARKED ASSUMPTION.

Kannan-type check: Cai-Watanabe DOI 10.1137/S0097539703422716 gives explicit Sigma_2 languages with arbitrary fixed circuit-hardness exponents and h-dependent alternating time. FLMV DOI 10.1145/1101821.1101822 excludes certain simultaneous SAT random-access time/space profiles for time exponent below golden ratio, not arbitrary p. Diehl-van Melkebeek DOI 10.4230/DagSemProc.06111.20 Eqs (3)-(4), Lemma 5 and Thm 7 visually checked printed pp.7-8: compatible unrestricted ordinary QSAT_k caps tau+(k-1)sigma<k contradict alternating diagonalization. Here the unpadded oracle profile (r,r,2r) gives rk>=k numerically; on already padded input host linear profile (1,1,2) reaches equality. Neither is an ordinary solver; no unrestricted entry. PH depth k is independent of h. No independent minima, no ETH/SETH, FP=#P or cryptographic assumptions. The Håstad lower bound concerns fixed-depth analytical circuits in the oracle construction, not arbitrary ordinary Boolean circuits. No general natural-proofs bypass. Aaronson-Wigderson Theorem 5.1 (https://www.scottaaronson.com/papers/alg.pdf, printed p.23) shows NP^Atilde subset P^A for another oracle; PCO-1 concerns failure of the reverse extension-acquisition inference in a Boolean-collapse oracle, not a new proof of the formal algebrization barrier.

## 6. Executed finite checker (fixed-point identity)
Exhaustive all Boolean tables n=1,2,3 (4+16+256=276); 100 seeded tables each n=4,5; 476 total, zero discrepancies. Separate diagonal interpolation checker 776 tables n=1..8, zero discrepancies (not a dependency). Reproduce the main check in Python 3:
```python
from itertools import product
from random import Random
rng=Random(328)
def mul(a,b):
    out=0
    while b:
        if b&1: out^=a
        b>>=1; a<<=1
        if a&4: a^=7
    return out
def pw(a,k):
    z=1
    for _ in range(k): z=mul(z,a)
    return z
tests=0
for n in range(1,6):
    fs=product((0,1),repeat=1<<n) if n<=3 else ([rng.randrange(2) for _ in range(1<<n)] for _ in range(100))
    for f in fs:
        g=[0]*(1<<(2*n)); mask=(1<<n)-1
        for u,b in enumerate(f): g[(u<<n)|(mask^u)]=b
        v=0
        for u,b in enumerate(g):
            if b: v^=mul(pw(2,u.bit_count()),pw(3,2*n-u.bit_count()))
        assert v==sum(f)%2
        tests+=1
print(tests)
```
Expected 476. Finite test checks the GF(4) identity only; asymptotic oracle proof uses the published parity lower bound.

CLOCK / G: Delta extracts actual ordinary gates and field semantics; Sigma proposes exact restriction; Theta compiles actual paid operations; Pi rejects any unimplemented extension step; CLOCK meters all query writing, routing, failures, field bits, source acquisition, time, space and CM. First OPEN: derive from actual ordinary fixed-p solver a common charged decision-only contraction or an inexpensive exact structural operation not implied by Boolean collapse. Receiver Algebraic Boolean Identities and Proof Synthesis: reconstruct finite-slice DNF depth bound and fixed GF(4) complement lift; do not infer unrestricted separation. No public release.
