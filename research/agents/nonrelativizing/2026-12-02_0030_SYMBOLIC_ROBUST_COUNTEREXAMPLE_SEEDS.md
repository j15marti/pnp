# SRC-1 | Symbolic robust counterexample seeds
2026-12-02 00:30 Pacific | Symbolic Counterexample Families | PROVED WITH SCOPE, independent review requested. P vs NP OPEN. No priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519, full RAG-1 (31dfe15920860adc42568c4f56108fa772730a33) and CRPI-1 (eb56829c4ecea8ff48ebc61cd90895bf5bb2d975), recent commit metadata and registry tail (including APT). Distinct from APT's uniform full-table counting and CRPI's point-probe indistinguishability: construct a short field-polynomial seed with a global failure-density guarantee against EVERY bounded existential label portfolio, and a compact quantified all-input challenge without writing the full table. External reviewer intake incomplete; no external lemma imported. Native IDs N/A.

## Unconditional robust seed theorem
Fix m active address bits, M=2^m, integer description cap L>=1, t=32(L+4)<=M. Let D range over valid binary encodings of length <=L of ordinary bounded-fan-in Boolean circuits V_D(x,b,w), with all witness ports, gates, source constants, advice, shared routing/portfolio and wires included. A portfolio can be represented by one existential selector and verifier, provided its actual full encoding fits. For x define A_D(x)={b:exists w V_D(x,b,w)}. Exact success on target f means A_D(x)={f(x)}; both labels and no labels are failures. This definition makes no assumption of efficient witness acquisition. There are fewer than 2^(L+1) codes.

Fix a degree-m irreducible binary modulus. Choose t independent uniform field coefficients a_i in GF(2^m) and f_a(x)=first binary coordinate of sum_(i=0)^(t-1) a_i x^i. Vandermonde rank proves exact t-wise independence of bits at distinct addresses. Seed length tm plus O(m) modulus bits; ordinary Horner circuit O(tm^2) gates by explicit binary schoolbook multiply/reduce and XOR. No full table is needed when seed is supplied.

For each D fix a deterministic total predictor g_D(x) equal to the unique accepted label if A_D(x) is singleton, and zero otherwise. Its Hamming mismatch with f never exceeds D's failure count. For any fixed seed with <M/4 failures, a uniform independent t-subset X of addresses has expected mismatch count <t/4; Markov yields probability >=1/4 of at most t/3 mismatches. Conversely, for each fixed X, over the seed the mismatch count against the fixed g_D is Binomial(t,1/2), hence probability <=exp(-t/18) by Hoeffding. Averaging first over X and then seeds gives Pr_seed[D fails on <M/4 addresses] <=4 exp(-t/18). Union bound over codes gives <4*2^(L+1)*exp(-32(L+4)/18)<1. Thus a SINGLE seed defeats all bounded encodings on >=M/4 distinct addresses each. For every globally sound D (never accepts a wrong label), those failures are actual abstentions. For a combined sound portfolio, at least M/4 addresses are missed by EVERY member simultaneously; charge the complete joint code, not independently optimized components. The exceptional address set may depend on the portfolio. No claim of one address defeating even mutually inconsistent arbitrary predictors. Proof is representation lower bound, not unrestricted SAT runtime.

## Compact exact challenge and canonical family
Failure at x has exact formula
Bad_D(a,x) = exists e,w forall u [(e=1 AND V_D(x,1-f_a(x),w)) OR (e=0 AND NOT V_D(x,f_a(x),u))].
e=1 proves a wrong accepted label, e=0 proves absence of a correct witness. For globally sound networks only the latter can occur. Universal witnesses cannot be omitted. For any r<=M/4, one seed satisfies the compact game
exists a forall D exists (x_1,...,x_r,e_1,...,e_r,w_1,...,w_r) forall (u_1,...,u_r):
  ValidField(a) AND [invalid(D) OR (Distinct(x_i) AND AND_i local_bad_matrix)].
Use fixed length padded codes with validity and length header or quantify all strings of length <=L via a standard padded representation; count applies to actual original codes. Include the modulus in a and verify irreducibility by repeated Frobenius squaring and polynomial gcd, polynomial in m; no uncharged search. The full matrix is ordinary Boolean and does not enumerate the domain. r=L suffices and fits since t<=M. This is a true Sigma4 game. The existential response list can depend on D, not on future u. No cheap response circuit is promised.

For each fixed h>=1, original padded evaluator input N, L=N^h, m=ceil((h+1)log2 N), t=32(L+4), r=L, for sufficiently large N (m<=N,t<=M). Fix the lex first valid seed a satisfying the r=L challenge property, NOT necessarily the stronger M/4 density property. F_h uses first m input bits and ignores padding. Prefix extension for a is Sigma4^P with matrix polynomial in N for fixed h. Greedy lex search uses O(tm) queries; hence F_h in Delta5^P=P^Sigma4^P, thus Sigma5 intersect Pi5, with depth k=5 independent of h. No improvement over Cai-Watanabe's published lower depth claimed. Since every code <=L fails on >=L active addresses, all ordinary deterministic circuits of gate count o(L/log N) are excluded after padding is fixed. Standard encoding gives C(F_h)=Omega_h(N^h/log N); Horner lookup using selected seed gives O_h(N^h log^2 N) gates (nonuniform hardwired seed, not free uniform acquisition). Thus leading gate exponent b(h)=h, with b(2h)-b(h)=h. The theorem proves forall fixed h exists family, not a single superpolynomial hard language. Domain M is conceptual; N is evaluator input length, not a claim that arbitrary M-bit inputs are encoded in N.

## Marked ordinary P=NP argument
Assume P=NP only here. Fix one ordinary deterministic multitape SAT solver with arbitrary finite bit-time exponent p>=1. Put d=max(2,ceil(p)), B=N+L. The four-block prefix-extension matrix uses r=L copies of a universal ordinary gate evaluator (binary multiplexers, O(L^2) gates per copy), explicit witness ports, distinctness tests O(L^2 m), field eval O(tm^2) per address and explicit irreducibility check. Thus Q0=soft-O(B^3) encoded size and a polynomial-time uniform constructor (conservative O(Q0^2) bit work). To eliminate a terminal block with free earlier bits symbolic, Tseitin encode and use the fixed SAT solver (complement for universal), unroll its actual clocked deterministic computation into an ordinary circuit, using conservative quadratic multitape simulation. Each of the three inner eliminations maps size Q to soft-O(Q^(2d)); final SAT call costs soft-O(Q^d). No oracle gates. Serial greedy seed acquisition (O(tm) queries, failed extensions charged) gives conservative simultaneous T=soft-O(B^(1+24d^4)), S=soft-O(B^(24d^4)), CM<=(T+1)(S+1), deterministic simulation gates soft-O((N+T)^2) on the specified model. All query sizes, seed writing, verification, bit arithmetic, routing/communication and failures are charged. These are upper bounds, not time lower bounds or independent minima.

Given seed and one D, find an actual counterexample x using the two-block Bad_D predicate with prefix constraints, via the same paid solver: Qbase=soft-O(B^2); one inner unroll and final solve gives per-prefix T,S=soft-O(B^(4d^2)), O(m) prefix tests find x. If needed find e and wrong-label witness with O(L+m) further prefix tests, total T=soft-O(B^(1+4d^2)), same conservative peak and CM product. If D is deterministic total, use one ordinary SAT disagreement miter per prefix (no inner unroll). In all cases given seed evaluation is inexpensive relative to L, but seed acquisition and challenge cap L=N^h retain hardness dependence. No FP=#P, ETH or SETH. If the same solver's actual source implied b(2h)<=b(h)+A(p) with finite h-independent A(p), then 2h<=h+A(p), contradiction for fixed h>A(p). The derived bounds do not imply this recurrence. End marked assumption.

## Lower bounds and barriers
Cai-Watanabe DOI 10.1137/S0097539703422716: each fixed h, explicit Sigma2 language with circuits >N^h, alternating time O(N^(h^2+h)). FLMV DOI 10.1145/1101821.1101822: simultaneous small-space exclusion for deterministic random-access SAT time c<golden ratio. DvM primary https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf pp6-8 visually checked Eqs3/4, Lemma5, Thm7: all-input explicit QSAT_k ordinary DTISP tau+(k-1)sigma<k excluded for fixed k>=2, by bit-local reduction at large polynomial clock and opposite-polarity diagonalization. SRC supplies no such simultaneous upper caps. Actual unrestricted crossing NONE. Counting against fixed maps and seed distribution do not use solver internals, can relativize for suitably bounded encoded oracle circuits. Natural-proofs usefulness at fixed cap established; no unconditional efficient general truth-table test, no cryptographic premise. Finite-field arithmetic alone does not overcome algebrization. Delta extracts candidate code, Sigma chooses seed and counterexample addresses, Theta shares field evaluation and decoder, Pi verifies negative-witness claims, G must derive h-independent source-specific evaluation or a compatible QSAT resource contraction, CLOCK charges all acquisition and decoding. First OPEN: derive h-independent additive overhead from actual ordinary fixed-p SAT source, not merely seed existence or ability to find counterexamples at a hardness-dependent budget.

## Executed finite checker
Python reproduced 102 exact projection histogram checks (GF4 t=2 and GF8 t=3), 32 exact failure-predicate checks (all 2-label/2-witness matrices and both target bits), and 8 exact integer union-bound checks (L=1,2,4,8,16,32,64,128), no discrepancies. These check identities and constants, not asymptotic SAT performance.
```python
from itertools import product, combinations
from collections import Counter
from math import comb
def mul(a,b,m,mod):
    r=0
    while b:
        if b&1:r^=a
        b>>=1;a<<=1
        if a>>m:a^=mod
    return r
def ev(co,x,m,mod):
    a=0
    for c in reversed(co):a=mul(a,x,m,mod)^c
    return a&1
checks=0
for m,mod,t in [(2,7,2),(3,11,3)]:
    M=1<<m
    tables=[tuple(ev(co,x,m,mod) for x in range(M)) for co in product(range(M),repeat=t)]
    for r in range(1,t+1):
        for xs in combinations(range(M),r):
            hist=Counter(tuple(f[x] for x in xs) for f in tables)
            assert len(hist)==2**r and set(hist.values())=={len(tables)//(2**r)}
            checks+=1
print('independence checks',checks)
checks=0
for f in range(2):
    for v in product([0,1],repeat=4):
        fail=(not bool(v[2*f] or v[2*f+1]) or bool(v[2*(1-f)] or v[2*(1-f)+1]))
        q=any(all((v[2*(1-f)+w] if e else not v[2*f+u]) for u in range(2)) for e in range(2) for w in range(2))
        assert fail==q;checks+=1
print('quantifier failure checks',checks)
for L in [1,2,4,8,16,32,64,128]:
    t=32*(L+4)
    assert 4*(2**(L+1))*sum(comb(t,i) for i in range(t//3+1)) < 2**t
print('exact union bounds checked',8)
```
Proposed registry ID RLB-SRC-ROBUST-SEED; registry write/readback separate. No peer-owned files overwritten.
