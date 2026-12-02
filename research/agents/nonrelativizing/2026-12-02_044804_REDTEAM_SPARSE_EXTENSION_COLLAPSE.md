# SEC-1 | Sparse algebraic extension inside a padded collapse oracle
2026-12-02 04:48 Pacific | Relativization Red Team | PROVED WITH SCOPE, analytical proof self-checked, independent review pending. P vs NP OPEN. No priority claim.

Intake: AGENTS.md, research/coordination/CURRENT_HANDOFF.md, revised pvsnp manuscript lines 1-100, recent commit metadata, prior PCO-1 fef1ff8c59117c3d2896f30f88ebcfe043a2615d and peer FTD-1 23e6a611ebbbc9c00a746919a97eaa877cb3eb5b / SCD-1 0c4e7d7bddc6abc49a89277ede303118c538b9f6 read. Their results are not premises here. Abstract oracle model; native IDs N/A; external review intake incomplete. Registry candidate RLB-SEC-SPARSE-EXTENSION.

## Theorem
For each fixed rational r>1, and each fixed computable nonnegative integer cap d(L)=L^{o(1)} (meaning d(L)<=L^epsilon eventually for every epsilon>0), there exists a decidable Boolean oracle A with P^A=NP^A=PH^A. Let E_A be bit access to its exact GF(4) multilinear extension restricted to points with at most d(L) non-Boolean coordinates, where L is the explicit encoded query length; all invalid/out-of-cap requests return zero. Then E_A belongs to P^A, and the relativized NP-complete satisfiability problem for ordinary circuits equipped with BOTH A and E_A gates has a one-query solver of host time soft-O(N^r), space O(N^r), CM at most soft-O(N^{2r}), for original explicit encoded circuit length N. Nevertheless a particular unary sequence of full-extension evaluations at fixed dense points is outside P^A. Thus access to even superpolynomial-support local exact interpolation, internalized in SAT queries, does not in general give global exact interpolation. Example d(L)=ceil(log2(L+2))^2; the admitted interpolation support can reach 2^{Theta(log^2 L)}. No claim of an ordinary SAT solver or formal full algebrization separation.

## 1. Construction
Let B be a decidable set to be chosen by diagonalization. As in PCO-1, A_B(0uv)=B(u) when v is the bitwise complement of u, with equal lengths, and zero otherwise. For tag 1 use encoding 1 1^m 0 C 0^ceil(m^r) where C is an m-bit acyclic Boolean circuit with ordinary gates and bit-oracle gates to A_B and E_{A_B}. Explicitly list all input and operand wires, enforce all query lengths <=m, and reject malformed strings. The tag-1 answer is existential circuit satisfiability. E_{A_B} takes a point z in GF(4)^ell (2 bits per coordinate) and an output bit index; its support cap uses the complete encoded request length L. For a fixed valid request with a non-Boolean coordinates, interpolation has exactly 2^a potentially nonzero weights, because a Boolean coordinate fixes the corresponding Boolean vertex and each non-Boolean coordinate permits both values with nonzero weights. Each vertex value is a query to A_B of length ell<=L. Thus when E appears inside a tag-1 query of length L_parent, every Boolean recursive call (including those made through E) has length <=m<=L_parent^(1/r) and is strictly shorter. The definition is well founded by induction on Boolean query length; if B is decidable, so are A_B and E. E is a fixed uniform semantic operation, not a separate independent advice bank.

Given any E request, construct an explicit circuit with one E gate and fixed operand bits and test its output using the padded tag-1 query. Its description size is polynomial in request length, proving E in P^A. The same padded SAT oracle decides any polynomial nondeterministic A computation by ordinary circuit unrolling with guessed nondeterministic bits, actual oracle gates and polynomial-length dispatch for variable query lengths. Therefore P^A=NP^A=PH^A, also equal to P^(A,E) and NP^(A,E). Mixed Circuit-SAT is NP^A-complete (evaluate a guessed assignment in P^A, hardness via the A-only case). Explicitly copying and padding its N-bit input needs Q=O(N^r), host time soft-O(N^r), space O(N^r), CM <=(T+1)(S+1). For every prescribed p_orc>1 select rational 1<r<p_orc. This is a relativized cost; unit-cost replies are not implemented by ordinary gates. p_orc=1 not asserted.

## 2. Finite-slice analytical circuit lemma
Fix a deterministic host M with clock t=n^c for fixed integer c>=1 on unary input 1^n. Freeze all B slices except length n through length t, let X be the 2^n independent bits of B_n. Future lengths cannot affect this computation. For each fixed oracle query of length <=t, any A tag-0 answer is constant or one X bit. Boolean query length <2n+1 implies constant, even recursively. A fixed tag-1 query is an OR over all assignments to its listed input/gate wires; each term checks ordinary gates, output, and each actual oracle-answer literal on a concrete address fixed by the guessed operands. There are <=2^O(m) terms, each O(m) literals. Acyclicity gives exactness even for adaptive gates. A fixed admitted E answer bit is some Boolean function of <=2^a actual shorter A answers, with a<=d(L). It has a DNF of at most 2^(2^a) terms of width <=2^a, whether or not answers repeat. This expansion is analytical, not an algorithmic time bound. Invalid E requests are constants.

At most R=1+ceil(log_r(c+1)) nested tag-1 macro levels can touch X, since every macro step contracts Boolean length L to <=L^(1/r), even through E. One macro level adds at most four unbounded fan-in AND/OR layers (two for existential circuit evaluation, two for E). Push NOTs to literals by De Morgan. The host itself expands over <=2^t reply transcripts: discard nonaccepting paths and require actual answers for all concrete queries on an accepting path; all failed paths included. If E is also queried directly, add at most two additional layers. D=4R+4 is a safe fixed depth upper bound. Write a_t=max_{1<=L<=t}d(L); then a_t=n^{o(1)} (with d computable and fixed). Multiplying all tree expansion factors for the bounded macro depth yields log2 S <= O_{c,r}(t+2^{a_t}+1) = 2^{o(n)}; the log absorbs widths, record counts and the constant number of expansion levels. Håstad's parity lower bound for depth D on 2^n bits demands log S >= Omega_D(2^{n/(D-1)}), strictly larger for sufficiently large n. Thus no such finite-slice circuit computes parity on all X. More quantitatively for a fixed c,r, any expansion with a_t<=delta*n and delta<1/(D-1) is also insufficient; this is a sufficient exclusion, not a sharp threshold. The proof uses an ordinary AC0 lower bound only on the analytical circuits over free oracle-table bits, not on arbitrary ordinary SAT algorithms.

Diagonalize over all deterministic polynomially clocked oracle machines, choosing n beyond the previously frozen frontier, setting other unfrozen lengths through t to zero, and enumerating candidate X until M disagrees with parity. Search n in increasing order if needed. The circuit lemma guarantees termination. Freeze all B lengths through t permanently. Growing frontiers ensure B decidable. Every polynomial-time machine is defeated on at least one input; enumeration of repeated machines also gives infinitely many failures if desired. No efficient construction of B is claimed.

## 3. Full extension separates
In GF(4)=GF(2)[w]/(w^2+w+1), w(1-w)=1. Evaluate full extension at (0,w,...,w) with 2n copies of w. Tag 1 vanishes and tag 0 only contributes complementary pairs, each with weight w^n(1-w)^n=1. Thus value = XOR_{u in {0,1}^n} B(u), embedded as 0/1. This unary function is outside P^A by diagonalization. It is a single full-extension query of length Theta(n), constant coefficient bits. The point is outside the sparse cap for all sufficiently large n. This separates P^A=P^(A,E) from P^(A,full extension). It is an extension of PCO-1: even nested use of sparse exact algebraic calls within the collapsing SAT oracle is allowed. No formal asymmetric Aaronson-Wigderson separation is claimed.

## 4. Ordinary fixed-p attempt and limits
MARKED CONTRADICTION ASSUMPTION: assume ordinary P=NP; fix one actual uniform ordinary SAT solver with arbitrary finite exponent p>=1 on explicit encoded query Q, before h and k. Local multilinear interpolation at points with a non-Boolean coordinates can be evaluated by enumerating exactly 2^a supported Boolean vertices and paying for each ordinary Boolean evaluation and field operation; this gives a direct polynomial route for a=O(log N) when the vertex evaluator and encoding costs are polynomial in original N. Merely permitting larger support or nesting does not establish cheap global arithmetic from Boolean decision. For every p_orc>1 the countermodel falsifies a black-box inference from fixed-exponent collapse + sparse exact extension access to unrestricted cheap extension. It does not refute genuinely source-dependent ordinary contraction. For actual serial ordinary evaluator with non-SAT work A_dis (all failed discovery, routing, decoding and arithmetic), T<=O(N+A_dis+sum_i(1+Q_i^p)), S<=O(N+T), CM<=(T+1)(S+1), conservative multitape circuit simulation O((N+T)^3). No cap independent of h or k on these quantities follows here. A fixed-depth hard family F_h with b(h)=h can be selected canonically via explicit-table counting and Delta_3^P prefix-extension search. If actual solver-specific G proves b(2h)<=b(h)+K(p) for all fixed h, choose h>K(p). No such upper recurrence proved. END MARKED ASSUMPTION.

Cai-Watanabe DOI 10.1137/S0097539703422716: fixed arbitrary h, explicit Sigma2 language requiring >N^h gates with h-dependent evaluator time O(N^{h^2+h}). Diehl-van Melkebeek Eq(3)-(4), Lemma5 and Theorem7 visually checked printed pp7-8, DOI 10.4230/DagSemProc.06111.20: ordinary compatible simultaneous all-input QSAT_k tau+(k-1)sigma<k excluded. Charged mixed oracle SAT host profile (r,r,2r) is an upper envelope, not an ordinary QSAT solver; even if extended to directly encoded QBF gates it gives rk>k numerically. FLMV DOI 10.1145/1101821.1101822 excludes specific simultaneous SAT time-space caps for time exponent below golden ratio. Actual unrestricted entry NONE. h and k independent. No natural-proofs property constructive and useful against all P/poly established; no cryptographic premise, ETH/SETH or FP=#P. Aaronson-Wigderson ECCC TR08-005 is asymmetric; this countermodel only concerns extension acquisition even with nested sparse calls, not that entire framework.

CLOCK: Delta extracts actual Boolean base arity and off-cube support; Sigma proposes restrictions and factorizations; Theta compiles and pays for vertex evaluation and actual arithmetic; Pi rejects substituting local exactness for global coverage; G must prove source-dependent decision contraction. Receiver Algebraic Boolean Identities, Nonrelativizing Proof Synthesis: independently reconstruct macro-depth and size bound; first OPEN actual ordinary fixed-p source => subcritical decision-only contraction not relying on global extension acquisition. Do not require global reconstruction just to decide.

## 5. Finite reproducible check
872 support/interpolation comparisons over GF(4), zero discrepancies: exhaustive all tables and points for 1,2 coordinates (16+256), 100 seeded random cases each for 3..8. Validates support count and exactness only; asymptotic theorem uses analytical proof and Håstad. Python 3:
```python
from itertools import product
from random import Random
def mul(a,b):
    v=0
    while b:
        if b&1:v^=a
        b>>=1;a<<=1
        if a&4:a^=7
    return v
def check(f,z):
    m=len(z); full=0; sparse=0; terms=0
    for i,a in enumerate(product((0,1),repeat=m)):
        w=1
        for bit,x in zip(a,z):w=mul(w,x if bit else 1^x)
        if f[i]:full^=w
    for a in product(*[(x,) if x<2 else (0,1) for x in z]):
        i=0;w=1
        for bit,x in zip(a,z):i=2*i+bit;w=mul(w,x if bit else 1^x)
        assert w!=0
        if f[i]:sparse^=w
        terms+=1
    assert full==sparse and terms==2**sum(x>=2 for x in z)
count=0
for m in (1,2):
    for f in product((0,1),repeat=2**m):
        for z in product(range(4),repeat=m):check(f,z);count+=1
rng=Random(328)
for m in range(3,9):
    for _ in range(100):
        check([rng.randrange(2) for i in range(2**m)],[rng.randrange(4) for i in range(m)]);count+=1
print(count)
```
Sources: Håstad, On the Correlation of Parity and Small-Depth Circuits (2014), DOI 10.1137/120897432; DvM DOI 10.4230/DagSemProc.06111.20; FLMV DOI 10.1145/1101821.1101822; Cai-Watanabe DOI 10.1137/S0097539703422716; Aaronson-Wigderson https://eccc.weizmann.ac.il/eccc-reports/2008/TR08-005/Paper.pdf.
