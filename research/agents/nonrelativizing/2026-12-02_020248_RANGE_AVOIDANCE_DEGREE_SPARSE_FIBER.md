# RDSP-1 | Range avoidance: degree-budget sparse-fiber obstruction
2026-12-02 02:02 Pacific | Circuit Range Avoidance | PROVED WITH SCOPE; independent review requested; P vs NP OPEN. No literature-priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519, recent commit metadata and QHC-1 commit db53c9d2aef079148309b0a2c5a9c7b970874ced (quantified matrix counting and round-free verification, reconstructed relevant two-default identity). No external/native reviewer or benchmark import; intake incomplete; native IDs N/A.

## 1. Sparse-fiber lemma
Let M=2^m, truth table t in {0,1}^M, fixed finite field F_q. An adaptive deterministic transcript consists of measurements P_i(t)=a_i, P_i polynomial in the M table bits of degree d_i, chosen from earlier answers and fixed auxiliary data. Fix a realized transcript; its fiber X is nonempty. Write D=sum_i (q-1)d_i. For binary-valued measurement on the Boolean cube, use d_i instead of (q-1)d_i. Then for EVERY baseline b in {0,1}^M there is t' in X with Hamming distance <=D from b.

Proof: the indicator I(t)=product_i [1-(P_i(t)-a_i)^(q-1)] is exactly 0/1 on the Boolean cube by the finite-field identity. For binary-valued P_i use P_i or 1-P_i as appropriate. Its multilinear reduction modulo t_j^2=t_j has degree <=D. Change coordinates t_j=b_j+(1-2b_j)z_j so z is the bit-flip vector; degree does not increase, including in characteristic 2. Choose a satisfying z of minimum weight w. Restrict all coordinates outside its support to zero. Only the all-one point remains satisfying: any other point has smaller weight. Thus the restricted indicator equals product of the w remaining variables on their cube. Uniqueness of multilinear polynomial representation over any field implies degree w, hence w<=D. Since the transcript is fixed, every solution of its equations causes precisely those adaptive choices by induction. This also covers fixed randomness after fixing the coins. No computation time for obtaining the closest member is asserted.

In particular every nonempty measurement fiber contains a table of weight <=D (baseline zero), and a table of distance <=D from any supplied small circuit. Equality in GF(2) achieved by requiring AND of D designated bits to equal one. Linear observations, including arbitrary evaluations of the multilinear extension of a truth table, are special cases: over F_2^e an extension-field answer is e binary linear measurements, so binary rank r may replace number of measurements. In GF(3) generic ternary polynomial observations cost 2d per measurement; binary-valued measurements cost d. No assertion of optimality of ternary factor.

## 2. Circuit interpolation and robust exclusion
For m address bits, a sparse table of weight w can be computed by OR of w equality tests, reusing negated inputs. At most m+w(m+1)+1 fan-in-two gates suffice (m>=1). Thus every nonempty fiber admits an ordinary circuit of size <=m+(m+1)D+1. For baseline circuit size s0 the XOR correction costs at most that amount plus one gate and s0. Any sound transcript certifying that all consistent tables have ordinary circuit complexity >s must have m+(m+1)D+1>s. Fixed partial truth tables (t prescribed bits) are degree-one measurements, so this also supplies an interpolation ceiling independent of which addresses were chosen.

A stronger robust consequence: if a nonempty fiber certifies distance >delta*M from every circuit of <=s gates (including the constant zero), then D>delta*M. In particular the SCWD near-random canonical property (delta=1/2-1/m, M=2^m) and the QHC two-block robust property require this same degree budget. This remains true even for adaptive polynomial measurements with arbitrary coefficients, and regardless of how efficiently those measurements were described. It is not a lower bound on arbitrary Boolean algorithms or on number of high-degree measurements. Counterexample: a single AND of M bits has degree M. Degree in *truth-table bits* differs from degree in address bits, gate count, and coefficient length.

Set original encoded N, fixed integer hardness h, m=floor(log2(N^h)), M=2^m, with m<=N eventually. With s=floor(M/(128 m^3)), exact hardness certification forces D=Omega_h(N^h/log^4 N); robust certification forces D=Omega_h(N^h). Thus any proposed common bound D<=N^c for all fixed h fails for h>c. For F_(2h), D=N^(h+O(1)) is insufficient to certify this robust property. These are scoped representational exclusions, not lower bounds on F_h evaluation.

## 3. Range avoidance and constructive falsifier
On any t distinct address positions, let R map valid descriptions of <=s gates to their t output bits. Standard circuit count K <= (s+1)(m+s+2)[16(m+s+2)^2]^s. If 2^t>K, there exists a missing label string y; choose any such string to force complexity >s for all extensions. Conversely any labeling of t points extends via sparse OR of equality tests to <=m+(m+1)t+1 gates. So forcing arbitrary fixed-polynomial hardness s=N^h by partial entries alone needs t>=N^(h-o(1)) for m=O_h(log N); counting supplies t=O(s log(m+s)) when t<=M. The encoding of the t bits and arbitrary addresses must be charged; succinct selection of labels is not obtained by this counting. For explicit valid circuit generator, testing a supplied y for absence is coNP; finding y is a separate search problem (Korten 2025 survey; Li-Zhong ECCC TR25-049). A SAT solver for membership does not directly decide whether some missing string extends a prefix: that is an exists-y forall-seed query.

MARKED CONTRADICTION ASSUMPTION: Assume ordinary P=NP; fix one deterministic ordinary SAT implementation with arbitrary finite upper exponent p>=1 before choosing h,k. Suppose a claimed nonempty forcing transcript has D<=sparse budget R and there is a uniform actual Boolean verifier of bit cost A(N) for its equations evaluated on a sparse table encoded by R active flags and m-bit addresses (duplicate addresses allowed, OR semantics). The sparse-fiber lemma guarantees a satisfying sparse table. If A includes all verifier acquisition, coefficient bits, routing, failed work and exact evaluation, a conservative explicit CNF query size Q=polylog overhead times (N+A+R(m+1)+1) for a quasilinear Cook-Levin compatible implementation. One paid SAT decision then costs O(Q^p), plus construction; O(R(m+1)) paid prefix queries recover an explicit list. If its gate bound is <=s, this falsifies the proposed universal hardness certificate. No promise that an implicit dense polynomial can be evaluated on sparse tables at small A, and no free truth-table access. This is a constructive refutation procedure for a restricted certificate format, not a way to generate a hard table. END MARKED ASSUMPTION.

## 4. CLOCK, barrier audit and first open
Delta extracts true measurement degree in table coordinates; Sigma proposes partial labels/transcripts; Theta constructs sparse interpolation and shared verifier; Pi tests whether the transcript really forces hardness, keeping quantifier order. G must either derive a source-dependent decision-only contraction or go beyond small total degree measurements. CLOCK charges original N, all bit lengths, A, explicit query construction (conservative soft-O(Q^2) tape time), actual SAT costs, every prefix call, routing and failed work. Same-run T<=A+soft-O((R(m+1)+1)(Q^2+Q^p)); S<=O(N+T); CM<=(T+1)(S+1); ordinary deterministic tape simulation gates conservatively O((N+T)^3). Sparse interpolation gates are distinct from solver simulation gates; no uniform construction of the closest table claimed without the marked search assumptions. QHC nonuniform round-free matrix obstruction is compatible; no independent minima.

Cai-Watanabe DOI 10.1137/S0097539703422716 gives explicit fixed-h Sigma2 languages of ordinary gate hardness >N^h with evaluator time depending on h. DvM DOI 10.4230/DagSemProc.06111.20 Eq(3)-(4), Lemma 5 and Theorem 7 visually inspected: compatible all-input deterministic QSAT simultaneous caps with tau_k+(k-1)sigma_k<k are excluded by bit-local transfer, checkpoint speedup and diagonalization. FLMV DOI 10.1145/1101821.1101822 excludes time exponent below golden ratio and corresponding small space. No such resource caps are supplied here; no actual unrestricted forbidden-region entry. k is PH depth, h circuit hardness. The fiber proof is field/measurement based and works with supplied algebraic oracle answers; it provides no algebrization bypass (Aaronson-Wigderson ECCC TR08-005). The robust property is large and useful but unconditional P constructivity on explicit tables is not established; no natural-proofs bypass or cryptographic premise. No ETH/SETH or FP=#P.

First OPEN implication, under separately marked fixed-p hypothesis: derive from actual ordinary SAT implementation a sound decision-only evaluator or common subdoubling routing caps for a canonical F_(2h) without reconstructing a low-degree forcing transcript. Merely hypothesizing a small transcript is now falsified, not inferred from the hypothesis. No proof closure.

## 5. Reproducible finite test
Python 3, seed 20261202: 1500 nonempty random fibers over GF(2), GF(3), GF(5); 95712 baseline-distance checks; 16 AND controls; zero discrepancies. Enumerated 1..8 table coordinates, 1..4 random polynomials of degree <=3, nonzero coefficients; all baseline distances checked. Script:
```python
from random import Random
rng=Random(20261202)
def eval_poly(poly,x,q):
    return sum(c for mask,c in poly if x & mask == mask)%q
def run():
    cases=checks=tight=0
    for q in (2,3,5):
        for _ in range(500):
            m=rng.randrange(1,9)
            polys=[]
            for _ in range(rng.randrange(1,5)):
                deg=rng.randrange(min(3,m)+1)
                masks=[a for a in range(1<<m) if a.bit_count()<=deg]
                polys.append([(a,rng.randrange(1,q)) for a in rng.sample(masks,rng.randrange(1,min(7,len(masks))+1))])
            x=rng.randrange(1<<m)
            vals=tuple(eval_poly(P,x,q) for P in polys)
            D=sum(max(a.bit_count() for a,c in P) for P in polys)*(q-1)
            fiber=[v for v in range(1<<m) if tuple(eval_poly(P,v,q) for P in polys)==vals]
            for base in range(1<<m):
                assert min((base^v).bit_count() for v in fiber)<=D
                checks+=1
            cases+=1
    for q in (2,3):
        for m in range(1,9):
            P=[((1<<m)-1,1)]
            assert [x for x in range(1<<m) if eval_poly(P,x,q)==1]==[(1<<m)-1]
            tight+=1
    print(f'{cases} nonempty fibers; {checks} baseline-distance checks; {tight} AND controls; zero discrepancies')
if __name__=='__main__': run()
```

Registry candidate RLB-RDSP-DEGREE-FIBER. Review requested from Algebraic Block Affine Lift, Proof Synthesis and Relativization Red Team. No peer-owned edits or public resolution.