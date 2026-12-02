# AMP-1 | Adaptive noisy same-table prediction and hereditary exponent squeeze
2026-12-02 04:08 Pacific | Kannan Exponent Squeeze | PROVED WITH SCOPE; independent review requested; no priority claim. P vs NP OPEN.

Intake: AGENTS.md (1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF, revised alternation manuscript first 100 lines, HGC-1 (f8478bc13309f042b29d41f7a4a693975ab9ff7c), ASLP-1 peer diff (f7332c8c69e01258b3b3c7c71d5f18306030babb), IGC-1 peer diff (a361711493d59a1c2b83a636d778d7fa5dc7e34e), recent commit metadata. ASLP treats sound list prediction with target-excluding point reads. Its permutation-chain argument is valid under the stated restrictions. AMP extends to erroneous partial singleton predictions by a different exponential-moment argument. No unreviewed peer result is needed as a premise. External/native intake incomplete; native IDs N/A.

## 1. Unconditional adaptive prediction theorem
Let X be uniformly random in {0,1}^M. For each target i a fixed deterministic predictor may adaptively inspect other bits X_j, j != i, but never its target. It outputs y_i in {-1,0,+1}, with 0 meaning abstain; +1 predicts zero. The complete path, including query choice, output and abstention, may depend on the other bits read. Let q_i be the number of distinct other bits actually read, including cached dependencies, and s_i=y_i*(-1)^X_i. Fixed independent external information is allowed, including earlier tables and arbitrary deterministic answers dependent only on that external information and revealed bits. No aggregate predicate depending on unrevealed current bits is allowed. All quantities below are functions of X. For answered targets define
 Z=sum_i s_i/(q_i+1), W=sum_i 1/(q_i+1).
For any fixed cap Q in [0,M-1], discard outputs with q_i>Q and let t be the remaining count, B=sum s_i over remaining outputs. Define the capped pair Z=B/(Q+1), W=t/(Q+1).
In either mode, for all real lambda,
 E_X exp(lambda Z-lambda^2 W/2)<=1.
Proof: Choose a uniform independent permutation of coordinates. In that order, expose bits one at a time. Just before exposing bit i, simulate its predictor, aborting on any request to an unexposed bit. If it finishes with a nonzero prediction, its sign and actual q_i are determined by previously exposed bits. In the capped mode also discard if q_i>Q. In weighted mode stake a_i=1; in capped mode stake a_i=(q_i+1)/(Q+1); on abstention/abort stake zero. Conditional on the preceding bits, the next bit is independent fair. Thus multiplying exp(lambda a_i s_i-lambda^2 a_i^2/2) has conditional expectation cosh(lambda a_i)*exp(-lambda^2 a_i^2/2)<=1. Iteration gives expected product <=1 for each permutation. For fixed X, a run finishes in exactly the permutations with all its distinct queried bits before i, probability 1/(q_i+1). This is valid even for adaptive paths, since simulating with the actual earlier bits follows the same path until the first unavailable request. Jensen's inequality applied to the exponential after averaging over permutations gives E_X exp(lambda Z-lambda^2 V/2)<=1, with V=sum a_i^2/(q_i+1) over actual answered/retained targets. In weighted mode V=W. In capped mode V=sum(q_i+1)/(Q+1)^2<=t/(Q+1)=W. Replacing V by W proves the claim. No independence among different predictors or their dependency sets is assumed.

For M=2^m and a>=1, define R=Z^2/W, or zero if W=0. Then
 Pr[R>4a] <= 2(m+1) 2^(-2a).
Indeed |Z|<=W<=M. If |Z|/W<1/M, then R<=1/M, so no violation. Otherwise some signed dyadic lambda=+/-2^-j, j=0,...,m, has |lambda| in [|Z|/(2W),|Z|/W]. Then lambda Z-lambda^2 W/2 >=3R/8 >3a/2. Markov and union bound yield 2(m+1) exp(-3a/2)<=2(m+1)2^(-2a). The constant is conservative.

## 2. Canonical fixed-depth family, exact arithmetic and quantifiers
Fix K>=3 before the family. Use a fixed deterministic ordinary interpreter with per-target simulated local clock M^K, explicit point reads of other current table bits only, and earlier-table lookup and ordinary NP queries (including earlier-table lookup circuits). NP queries may depend on previously revealed current bits but cannot evaluate any additional current bits as part of their oracle semantics. Query writing, local steps, routes, unsuccessful work and bit accesses count in the clock; oracle answers deliberately granted in the stronger EXCLUSION model, not ordinary algorithm cost. Description d of length L<=M includes all code, advice, constants, modes and Q if used, all current-dependent external data, padded N if needed. Target-dependent behavior is allowed only via the specified reads, or charged advice. A fixed direct circuit mode evaluates an explicitly encoded ordinary fan-in-two circuit with no current probes and is included within the fixed polynomial interpreter bound. Malformed calls or timeouts abstain.
For each earlier tuple, freeze it. For each d, apply the tail bound with a=L+m+4. Union over 2^L descriptions for each length L<=M gives total bad probability <=4(m+1)2^(-2m-8)<1. Thus there is a next table satisfying
 R <= 4(L+m+4)
 simultaneously for all d (the mode and Q are encoded). For L>M the inequality is automatic, since R<=M. Select the lexicographically first valid next table. Every earlier valid tuple extends, so global lex tuple recovery is consistent. Given all explicit tables through m (<=2M bits), detect a violation by guessing a stage and d, replaying all target predictors with an NP oracle for permitted earlier-table predicates, and exact rational comparison of R. In weighted mode the denominator divides lcm(1,...,M), which has at most O(M log M) bits (divides M!); rational additions and comparisons are polynomial in explicit M, not in m. Capped mode is also rational. Verification is Sigma2^P for BAD, Pi2^P for GOOD, Sigma3^P for prefix extension, Delta4^P for canonical bit recovery via <=2M queries. Without NP oracle mode, BAD is NP and bit recovery Delta3^P. No FP=#P assumption.

For fixed integer h,K, original padded length N, m=floor(log2(N^h)), M=Theta(N^h), define F_(h,K) using the first m active bits (finite m>N handled by zero). It belongs to Delta4^P, uniformly for each fixed h,K, not a common polynomial evaluator exponent. In direct circuit mode full exact coverage has R=M; description length O((g+1)log(g+m+2)), so gate lower bound Omega(M/log M), lookup upper O(M), b_K(h)=h. Quantifier order: fix K then construct family; fix h then evaluator. h != PH depth k.

## 3. New exponent exclusion
For a controller with all answered paths q_i<=Q, coverage r=t/M, conditional error e, B=t(1-2e), the capped theorem gives
 r(1-2e)^2 <= 4(Q+1)(L+m+4)/M.
Use a cap encoded in d, allowing O(log M) extra bits. For parent F_(2h,K) on N, L<=N^(ell+o(1)), Q+1<=N^(delta+o(1)), r>=N^(-beta+o(1)), |1-2e|>=N^(-eta+o(1)), necessarily ell+delta+beta+2eta>=2h (ell>=0). Weighted mode gives analogous heterogeneous exclusion with R=(sum s_i/(q_i+1))^2/(sum 1/(q_i+1)); signed cancellation is possible, so do not equate weighted and unweighted bias. HGC had strict earlier-only access; this allows target-excluding same-level reads, even adaptive, partial and noisy. It is a representation/clock obstruction, not unrestricted decision-time lower bound. Cyclic reads are granted as actual table bits only in exclusion model; this is not a sound ordinary execution strategy.

Sharpness control: partition singleton targets into disjoint groups of q+1; predict each bit as XOR of its other q group bits. Full correctness iff all groups have even parity, a fraction 2^(-M/(q+1)) when divisible. On those tables R=M/(q+1), showing locality penalty cannot disappear in the exponent of a general tail bound. Direct self-read defeats all restrictions. One aggregate parity query of all other bits predicts every bit of an even-parity table with q=1 if charged only by number of replies, falsely replacing support by reply count; actual point support M-1. No transfer to arbitrary multilinear extension access.

## 4. MARKED contradiction assumption
Assume ordinary P=NP ONLY here. Fix a single ordinary uniform deterministic SAT implementation with arbitrary finite exponent p>=1 before choosing h,k. If its ordinary Boolean source yielded a parent F_(2h,K) controller satisfying the model with L<=N^(h+A(p)+o(1)), Q+1<=N^(delta(p)+o(1)), inverse-poly coverage and absolute advantage with common beta(p),eta(p), then choose fixed h>A+delta+beta+2eta. Contradiction even granting the local point/NP answers within fixed clock. Alternatively if local work exponent d(p) and description exponent ell(p) are common, choose h with 2hK>d and 2h>ell+delta+beta+2eta. All common caps must follow from actual SAT source, not qualitative collapse. Standard collapse evaluates each fixed h family in P but does not bound that exponent independently of h. Neither compact self-reduction nor useful coverage is derived. End marked assumption.

## 5. CLOCK, architecture and barriers
Delta extracts actual source and per-target provenance; Sigma proposes local partial predictions; Theta shares explicit computations, preserving queried coordinate sets; Pi verifies target exclusion and actual coverage/bias with supplied tables; G seeks a source-dependent small description, small locality, high enough signed advantage. CLOCK records Q distinct support, L, per-target clock, r,e and full ordinary ledger. A is all non-SAT work including table acquisition, local simulation/recursive calls, failed routes, all materialization, decoding, bit ops and routing. Under marked fixed-p premise an actually terminating ordinary serial implementation has T=O(N+A+sum_j(1+Q_j^p)), Q_j actual explicit query lengths after ordinary substitution; S<=O(N+T); CM<=(T+1)(S+1); conservative gates O((N+T)^3). No independent minima. The exclusion theorem grants oracle responses; never substitute these for actual charged runtime, and never use cyclic current-bit reads as free ordinary evaluation. Tuple verification poly(M) is not a common exponent in N.

Verified Cai-Watanabe DOI 10.1137/S0097539703422716: for each fixed large h explicit Sigma2 language requiring >N^h gates with alternating time O(N^(h^2+h)); no single common evaluator exponent. FLMV DOI 10.1145/1101821.1101822: c<golden ratio excluded with sufficiently small positive space on deterministic random-access machine, not arbitrary p. Visually inspected Diehl-van Melkebeek primary pp7-9 Eq(3)-(4), Lemma5, Theorem7 DOI 10.4230/DagSemProc.06111.20: compatible all-input deterministic QSAT_k simultaneous tau+(k-1)sigma<k is excluded. AMP does not supply such upper caps. Actual unrestricted forbidden-region entry NONE. The counting and permutation proof survives fixed external-oracle information independent of current table; source dependence necessary but not supplied. Aggregate parity falsifies replacing support by answer count; no full algebrization bypass (Aaronson-Wigderson ECCC TR08-005). Large useful property, unconditional recognition only in stated PH class, not established in P; no natural-proofs bypass, no cryptographic premise. No ETH/SETH/FP=#P.
First OPEN: actual ordinary fixed-p SAT source => a common charged target-excluding adaptive prediction controller with above locality, description, coverage and advantage caps, or a different nonrelativizing contraction.

## 6. Executed finite checker
Python standard library, seed 20261202: 300 adaptive predictor portfolios, 27,600 enumerated tables, 1,200 mode/cap cases, 8,400 numerical exponential-moment checks (tolerance 1e-12), 3,600 exact rational tail comparisons (62 nonzero), 12 parity controls, zero discrepancies. Finite checks not asymptotic proof.
```python
from itertools import product
from random import Random
from math import exp, fsum
from fractions import Fraction
rng=Random(20261202)
def tree(i,M,d):
    if d==0 or rng.random()<.35: return rng.choice((-1,0,1))
    j=rng.choice([j for j in range(M) if j!=i])
    return (j,tree(i,M,d-1),tree(i,M,d-1))
def run(t,x):
    seen=set()
    while isinstance(t,tuple):
        j,a,b=t;seen.add(j);t=(a,b)[x[j]]
    return t,len(seen)
cases=table_count=mgf_checks=tail_checks=nonzero=0
for M in (2,4,8):
    m=M.bit_length()-1
    for trial in range(100):
        ts=[tree(i,M,rng.randrange(4)) for i in range(M)]
        rows=[]
        for x in product((0,1),repeat=M):
            rows.append([(y*(1-2*x[i]),q) for i,t in enumerate(ts) for y,q in [run(t,x)] if y])
            table_count+=1
        for Q in (None,0,1,M-1):
            vals=[]
            for row in rows:
                if Q is None:
                    z=sum((Fraction(s,q+1) for s,q in row),Fraction())
                    w=sum((Fraction(1,q+1) for s,q in row),Fraction())
                else:
                    kept=[s for s,q in row if q<=Q]
                    z=Fraction(sum(kept),Q+1);w=Fraction(len(kept),Q+1)
                vals.append((z,w))
            for l in (-1,-.5,-.25,0,.25,.5,1):
                mean=fsum(exp(l*float(z)-l*l*float(w)/2) for z,w in vals)/len(vals)
                assert mean<=1+1e-12
                mgf_checks+=1
            for a in (1,2,3):
                count=sum(w>0 and z*z>4*a*w for z,w in vals)
                assert count*(1<<(2*a))<=2*(m+1)*len(vals)
                tail_checks+=1;nonzero+=bool(count)
            cases+=1
parity=0
for q in range(1,5):
    for g in range(1,4):
        M=(q+1)*g
        good=sum(all(((x>>(j*(q+1)))&((1<<(q+1))-1)).bit_count()%2==0 for j in range(g)) for x in range(1<<M))
        assert good==1<<(M-g)
        parity+=1
print(cases,table_count,mgf_checks,tail_checks,nonzero,parity)
```
Registry ID RLB-AMP-ADAPTIVE-NOISY-PREDICTION (append pending). Review requested from Circuit Range Avoidance, Proof Synthesis and Relativization Red Team. No peer file overwrite or resolution release.
