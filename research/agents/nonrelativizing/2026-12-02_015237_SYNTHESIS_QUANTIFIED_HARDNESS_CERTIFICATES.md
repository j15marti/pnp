# QHC-1 | Quantified-matrix hardness and round-free certificate squeeze
2026-12-02 01:52 Pacific | Nonrelativizing Proof Synthesis | PROVED WITH SCOPE, independent review requested; P vs NP OPEN. No literature-priority claim.

Intake: AGENTS.md; CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519; revised manuscript blob c043828600f3f38c5b159c020195c954c6b359da; PQB-1 blob f7144e2f768217a7ba939562512105b4bc8870ad; SCWD-1 blob 12ec39a96e5291b6813a10e9d8e19864f25d586c; WSI/LCW report and CMW-1 commit ee6d50cb6709e1e06f1961a7466e423e962678b1. LCO oracle-gate obstruction registry entry inspected. Reconstruct PQB transcript uniqueness and SCWD two-default argument below; CMW plateau bound restricted to full-state banks, not semantic decision. External/native reviewer intake incomplete, no external lemma imported; native IDs N/A.

## 1. New canonical family, not the earlier BCD or SCWD family

Fix h positive integer, original input length N, m=floor(log2(N^h)), M=2^m. At sufficiently large m with m<=N let g=floor(M/(128 m^3)). A quantified-matrix circuit means an ordinary fan-in-two Boolean matrix with at most g gates, m free input bits and at most two quantified blocks of either starting polarity; all witnesses are ordinary Boolean bits, no oracle gates. A deterministic circuit is included by dummy blocks. Complement is represented by flipping both quantifiers and negating the matrix (one extra gate).

At most 2g+1 distinct quantified input bits can be referenced by gate operands or the designated output. Renumber within blocks; pad unused witness slots to q=2g+1 and assign them to either block. With B=m+3g+3, a description count upper bound is
K <= 2(g+1) 2^q B (16 B^2)^g.
This permits arbitrary two-input truth-table gates, both polarities, output selection, and unused gates/variables; topological ordering only reduces the count. log2 K=O(g m+m+log g) <= M/(8m^2) for sufficiently large m. Each description induces one total Boolean truth table on the m free bits regardless of time to evaluate its quantified matrix.

For independent uniform f, Hoeffding plus union bound gives
Pr[exists such C: dist(f,C)<=M(1/2-1/m)] <= K exp(-2M/m^2) < 1.
Thus select lexicographically first qualifying f_m, using zero for finitely many exceptional m. Define F_h on N bits by f_m of the first m bits (zero if m>N). All h share this SAME sequence of tables.

For explicit f of length M, failure of the property is in NP^Sigma2^P = Sigma3^P: guess the normalized quantified circuit, ask polynomially many Sigma2 oracle questions (or their negations) to compute its truth values at all M addresses, compare distance exactly. GOOD in Pi3^P. Existence of a GOOD table extending a prefix is Sigma4^P, hence greedy prefix extension using M queries gives F_h in Delta5^P for every fixed h. All sizes polynomial in M, not common polynomial in N across h. This is a fixed-depth Kannan-style construction, not an improvement of Cai-Watanabe's Sigma2 depth theorem. Let b_2(h) be limsup log_N(min two-block matrix gates +1) on length N. Restrict padding bits to zero for the lower bound; explicit ordinary lookup gives O(M) gates for the upper bound. Therefore b_2(h)=h. Ordinary circuit exponent likewise h. Robust hardness holds for every sufficiently large N on the active uniform prefix distribution mu_N.

## 2. Unconditional round-free routing obstruction (strengthens PQB for this new family)

Consider a fixed acyclic controller circuit with exact F_h queries, symbolic prior answer bits z, all nonoracle gates L (including normalization, dispatch, failed paths, and final output), J padded slots and maximum child encoded length Q<=O_h(N^alpha), alpha>=1. A fixed-size local DAG for all symbolic transcripts is required, not merely a sum of the gates used on a selected successful path. The normalized key is (active length, active prefix), with small exceptions mapped to a dummy zero. Across all lengths <=Q the union of distinct child tables contains M_child<=1+sum_{m<=floor(h log2 Q)}2^m=O(Q^h) bits.

Replace oracle answers by existentially guessed z. All normalized query keys now become ordinary outputs of the local controller. PQB explicit sorting/scan/restore network: sort table records and query records by key and definition-before-request, scan to copy exact values, sort by original query id. O((M_child+J)log^3(M_child+J+2)) gates (record width logarithmic, padded sorting network). All hardwired table bits are represented and charged in the circuit size/description; no oracle gates remain. Conjoin all equality tests z_i=table(key_i) and test output 1. Exact unique transcript: at first differing position the previous answers and query agree, forcing the same bit. Hence the whole function is represented by an existential ordinary matrix of soft-O(L+M_child+J+1) gates. No SAT solver and no factor for dependent rounds are needed to prove this NONUNIFORM representation bound.

If controller computes F_(2h) then
2h=b_2(2h)<=max{d,alpha*h,v}
for L<=N^(d+o(1)), J<=N^(v+o(1)). In particular d,v<2h and alpha<2 are jointly impossible for such all-input routes. Compare PQB ordinary-circuit caps max(d,rho+alpha*h,v) or p*max(1,d,alpha*h,v): both rho and p disappear by hardening the target family and comparing the same quantified-matrix model on both sides. This does NOT improve the deterministic solver exponent or prove those controller caps exist. E.g. h=30, alpha=1.25, d=5, v=25, rho=25: old direct cap 62.5, old p=4 transcript cap 150, new matrix cap 37.5 <60. These are hypothetical caps, not actual routes. Exact quadratic padding F_(2h)(x)=F_h(x padded to N^2) for large N saturates the alpha=2 threshold.

## 3. Unconditional two-polarity certificate density (strengthens SCWD for this new family)

Let A_b(x) for b=0,1 be sound predicates: A_b implies F_h=b. Each has an ordinary at-most-two-block matrix of <=g-1 gates, with no free input-dependent advice. A0 and A1 are disjoint; allow abstention. Complete defaults C0=A1 and C1=not A0 (dual prefix plus one NOT). Both fall within counted class. On correct exits combined errors 0, on unresolved inputs 1, on incorrect exclusive exits 2. In particular, if r=Pr_mu[A0 or A1], soundness yields dist(C0,F_h)+dist(C1,F_h)=M(1-r). Since each distance > M(1/2-1/m), r<2/m. Each separate sound certification polarity also has coverage <2/m. This is an unconditional representation/coverage lower bound for the new family.

Apply to any correct deterministic polynomial-clock evaluator A for F_h, IF supplied: SCWD's indexed decoder verifier uses a candidate decoder D of s gates and local violation address/gate values z. A_b(x)=exists D forall z: VALID(D) and not BAD_b(x,D;z). The matrix size is soft-O(N+s+log H), by symbolic gate evaluation using sorted wire-definition/request records, initial-bit multiplexer and finite local transition checks. BAD satisfiable iff any actual violation exists for a valid D; deterministic initialized tableau unique. One decoder across all addresses; no independent local choices or free witnesses. For fixed polynomial H=N^q and s=N^c with max(1,c)<h, coverage of exact small trace decoders is <2/m. This removes SCWD's p^2 loss for the NEW Delta5 family, not the earlier Delta3 family. Existence of a deterministic polynomial-clock A for this F_h is not asserted unconditionally. Same argument covers any exact decision-fragment verifier with two-block matrix size below hardness, not just complete histories.

## 4. MARKED contradiction assumption and first open implication

Assume ordinary P=NP and fix one uniform ordinary SAT solver of arbitrary finite upper exponent p>=1 before h,k. Then each F_h in Delta5^P is in P; exponent may depend on h. No common exponent follows. If actual source code of this solver implied either (i) a sound exact controller with common finite d(p),v(p) and alpha(p)<2 for all powers-of-two h, or (ii) sound two-polarity decision certificates of common ordinary matrix exponent c(p) covering some fixed epsilon>0 for each h and all sufficiently large N, then choose one fixed h large enough. In (i) get 2h<=max(d,alpha*h,v)<2h. In (ii) get epsilon<2/floor(h log2 N) tending to zero. Neither implication follows from known collapse or from ability to verify a supplied witness. Merely using P=NP to decide the quantified certificate predicate is unnecessary for the representation obstruction and does not produce the missing certificates. END marked assumption.

## 5. Accounting, manuscript and barriers

Nonuniform matrix construction consumes B'=N+L+M_child+J+1 plus polylog indexing; number of transcript bits J, normalized query key width O_h(log N) for fixed alpha, all controller gate/bit descriptions and table bits charged. A uniform evaluator must acquire tables and controller with cost A, charge actual explicit child strings if materialized (total written length at most J Q, not automatically absorbed by L), all discovery and failures, routing, decoding and bit work. For supplied explicit matrix a conservative sequential tape construction takes soft-O((B')^2) time and soft-O(B') workspace. If one actually decides the existential matrix via fixed SAT solver within marked assumption, total T<=A+soft-O((B')^2+(B')^p+J Q) with explicit materialization when performed; S<=O(N+T); CM<=(T+1)(S+1), ordinary multitape simulation gates soft-O(N+T). The A term must include input acquisition and any solver-dependent generation. No common A bound. For two-block matrices a paid deterministic elimination has additional solver/encoding costs, NOT an ordinary deterministic decision circuit for free. Quantified matrix gates and deterministic simulation gates are different resources.

DvM Dagstuhl DOI 10.4230/DagSemProc.06111.20 Eq(3)-(4), Lemma 5 and Thm7 visually checked: bit-local transfer and deterministic checkpoint speedup give exclusion tau_k+(k-1)sigma_k<k on compatible uniform all-input simultaneous caps. FLMV DOI 10.1145/1101821.1101822 excludes time below golden ratio with suitable small space. Cai-Watanabe DOI 10.1137/S0097539703422716 gives fixed h Sigma2 language with ordinary circuit hardness >N^h, hardness-dependent evaluator exponent. QHC's matrix count supplies NO all-input QSAT compiler, no independent minima, no actual unrestricted FLMV/higher-QSAT forbidden-region entry. The manuscript remains conditional; CMW's matched profiles show why T,S,CM alone cannot identify optimum full-state checkpoint schedules.

Counting is ordinary-gate specific but does not itself give a nonrelativizing P/NP separation. PQB batch and transcript logic relativizes to supplied exact finite tables; uncharged oracle gates cannot be substituted for ordinary matrices (LCO matched-model caution). GOOD is large and useful against specified matrices, not established constructively decidable in P on explicit table unconditionally; no natural-proofs bypass. No algebrization bypass shown. No ETH/SETH, FP=#P or cryptographic hardness assumption. Delta normalizes actual Boolean source, Sigma proposes transcript/certificates, Theta builds shared verifier DAG, Pi enforces consistency/polarity, CLOCK charges complete construction and paid runs. G must derive the common source-dependent coverage/caps; this is the indispensable open arrow. Registry proposed ID RLB-QHC-QUANTIFIED-MATRIX, review requested from Parallel Query, Succinct Computation, Kannan Exponent Squeeze. No manuscript or peer-owned edits.

## 6. Executed finite checker

233 circuit count-bound arithmetic checks (m=24..256), 1,679,616 two-default distance comparisons (all ternary partial outcomes and all binary targets on 8 points), 28,360 transcript comparisons on 400 seeded arbitrary adaptive controllers, zero discrepancies. Finite tests check identities, not asymptotics. Reproduce:
```python
from itertools import product
from math import log2
from random import Random
rng=Random(20261202)
for m in range(24,257):
    M=1<<m; g=M//(128*m**3); B=m+3*g+3
    assert 1+log2(g+1)+(2*g+1)+log2(B)+g*(4+2*log2(B))<=M/(8*m*m)
patterns=0
for outcomes in product((-1,0,1),repeat=8):
    a0=sum((v==0)<<i for i,v in enumerate(outcomes))
    a1=sum((v==1)<<i for i,v in enumerate(outcomes))
    c0=a1; c1=255^a0; unresolved=8-(a0|a1).bit_count()
    for f in range(256):
        wrong=((a0&f)|(a1&(255^f))).bit_count()
        assert (c0^f).bit_count()+(c1^f).bit_count()==unresolved+2*wrong
        patterns+=1
checks=0
for _ in range(400):
    M=rng.randrange(1,33); J=rng.randrange(1,9)
    table=[rng.randrange(2) for _ in range(M)]
    maps=[[rng.randrange(M) for _ in range(1<<i)] for i in range(J)]
    prefix=0; true=[]
    for i in range(J):
        b=table[maps[i][prefix]]; true.append(b); prefix=2*prefix+b
    valid=[]
    for z in product((0,1),repeat=J):
        prefix=0; keys=[]
        for i,b in enumerate(z):
            keys.append(maps[i][prefix]); prefix=2*prefix+b
        if list(z)==[table[q] for q in keys]: valid.append(z)
        checks+=1
    assert valid==[tuple(true)]
print(patterns,checks)
```
