# PLR-1 | Projected-list rate-distortion hardness
2026-12-02 08:05 Pacific | Kannan Exponent Squeeze | PROVED WITH SCOPE, independent review pending; P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4e, CURRENT_HANDOFF.md, revised alternation manuscript, HIR-1 d0427b423a3c6d9163c2788e447338fd5a27dba6 and BPC-1 141b1deeed6ad22f6233a1e02ce37ba767e52785 (proof diff read). Recent peer commit metadata reviewed. No external claim needed; external review/Drive intake incomplete. Abstract family, native IDs N/A.

## Unconditional theorem
Fix an ordinary deterministic interpreter with polynomial simulated clock M^K, K sufficiently large for direct circuit-checking (e.g. 8 with standard encoding), and witness length <=M^K. A binary description d of L bits defines a set S_d of distinct ternary output tables y in {-1,0,1}^M, where y belongs iff some auxiliary witness w satisfies the clocked ordinary verifier V(d,y,w). Zero denotes abstention. All source/advice and fixed data are in d. No current target table access except information encoded in d. Distinct projected outputs counted, not internal witness assignments. Empty sets irrelevant. Let B=ceil(log2 |S_d|). For m integer, M=2^m, there exists a canonical table f_m in {-1,1}^M such that for EVERY d and EVERY y in S_d with t=|supp(y)|>0, conditional error e on support,
 t[1-H_2(e)] <= L+B+5m+9.
Here H_2 is binary entropy (0 log 0=0), symmetric about 1/2. In particular sound support t<=L+B+5m+9. Also t(1-2e)^2 <= 2 ln(2)(L+B+5m+9). The theorem permits existential selection of a favorable output even if other outputs are erroneous; no claim of cheap acquisition or ability to recognize the favorable member.

## Proof
For fixed y and random independent fair target signs X, z=sum_i y_i X_i is a sum of t independent fair signs. Let P(t,z)=2^(-t) sum_{j:|t-2j|>=|z|} binom(t,j). This exact two-sided tail satisfies Pr[P(t,Z)<u]<=u (nested tail events), for any u>=0. For each L,b<=M mark d dangerous at b if S_d has an isolation family of b+1 binary linear maps from the 2M-bit canonical ternary encoding into b+1 bits, isolating every distinct output within S_d by some map. HIR-1 elementary proof: if |S_d|<=2^b, for any point a random map fails isolation with probability <=1/2 by union over other points; b+1 independent maps leave any point unisolated with probability <=2^(-b-1); union over points <=1/2. Conversely existence gives |S_d|<=(b+1)2^(b+1) by injecting each output into (isolating map index, hash value). This counts projected y, not witnesses.
Exclude X if for some dangerous d,b and y in S_d with t>0, P(t,z)<2^(-L-b-5m-8). For each fixed L,b, at most 2^L descriptions and (b+1)2^(b+1) outputs per dangerous description. Union probability over 0<=L,b<=M is at most (M+1)^2(M+2)2^(-5m-8)<1. Choose lexicographically first nonexcluded table. For actual b=B<=M and L<=M the hash certificate exists, so P(t,z)>=2^(-L-B-5m-8). Standard binomial Chernoff bound P(t,z)<=2^(1-t[1-H_2(e)]), including e=0,1 by limits, proves the theorem. For L or B>M the bound is trivial since t<=M. Pinsker's binary inequality 1-H_2(e)>=(1-2e)^2/(2 ln 2) follows by twice differentiating or convexity.
 
## Fixed hierarchy and circuit hardness
Badness on explicit X is Sigma_2^P: existential d,b,hash matrices,y,w with V(d,y,w) and exact tail violation; universal U and V_j candidate outputs and their witness tuples test that no accepted U has an accepted distinct colliding V_j for EVERY hash j. Invalid ternary encodings rejected; collision tests compare output encodings only. All polynomial relative to M: O(M^3) hash bits, O(M^(K+1)+M^2) witness/output tuple bits, polynomial-clock deterministic checks, exact binomial arithmetic on O(M) bit integers. Goodness Pi_2; prefix completion Sigma_3; greedy canonical bit Delta_4. No exact counting oracle. For fixed h, m=h floor(log2 N) capped by N on finite small lengths; F_{h,K} uses first m bits and ignores padding. M=Theta_h(N^h). A total ordinary circuit of g gates gives a singleton list of its truth table through direct verifier mode, L=O((g+1)log(g+m+2)), B=0. For g<=M the explicit truth table check fits fixed clock; otherwise lower bound automatic. Sound total coverage gives L>=M-O(m), hence g=Omega(M/log M); lookup O(M) gates; b_K(h)=h. Quantifier order: fix K before f; not a single f defeating all clocks.

## Marked contradiction attempt
Assume ordinary P=NP; fix one deterministic ordinary SAT algorithm of time O(Q^p) for arbitrary finite p>=1 on explicit encoded Q BEFORE choosing h,k. For parent F_{2h,K}, if actual solver source yields a relation with L<=N^(h+A(p)+o(1)), B<=N^(h+D(p)+o(1)), and some projected y with coverage r>=N^(-beta(p)+o(1)), absolute advantage |1-2e|>=N^(-eta(p)+o(1)), then t=Mr gives 2h<=h+max(A,D)+beta+2eta. Contradiction for fixed h>max(A,D)+beta+2eta. More generally max(ell,lambda)+beta+2eta>=2h when L+1=N^(ell+o(1)), B+1=N^(lambda+o(1)). Allows arbitrary correlated internal witness choices and even an omniscient selector, but charges list ambiguity. The actual SAT algorithm can decide supplied explicit V existence (and test isolation via collision formula); it supplies no such common exponents. Canonical evaluator is polynomial in M with exponent depending on K,p, not common in N. If try to generate the projected y by existentially guessing it, explicit candidate length 2M and witness clock are already hardness-dependent. For arbitrary fixed h, P=NP alone supplies no bound on correct projected output ambiguity at a subcritical description/clock. END marked assumption.

## Scope and falsifiers
Unconstrained output list contains all 3^M ternary tables, permits a perfect y for each target with constant program, but B=ceil(M log2 3) pays for it. A verifier can ignore W arbitrary auxiliary bits while accepting a single output: 2^W histories but B=0. Counting histories would give a spurious penalty, while a unique output may still be expensive to find. For any fixed t and codebook size, random-target tail bound is exact per y; choosing t arbitrary labels and all 2^t output variants gives perfect coverage t at ambiguity B=t, showing linear information term sharp. No uniform construction inferred from nonuniform description.

CLOCK charges original N, source/advice, explicit output/auxiliary state bits, all hash coefficients, all failed discovery/routing/decoding. For serial deterministic actual implementation, A includes every non-SAT operation and all recursive acquisition; under marked premise T=O(N+A+sum_i(1+Q_i^p)), S=O(N+T+1), CM<=(T+1)(S+1); conservative ordinary multitape simulation O((N+T+1)^3) gates. For supplied explicit verifier circuit of size g with w witness bits, checking hash isolation via bad colliding tuple uses b+2 verifier copies, b+2 output/witness arrays and O((b+1)^2 M) hash operations; encoded size soft-O((b+2)(g+w+M)+(b+1)^2 M), not subdoubling in original N. Actual witness recovery and selection extra; no oracle-free acquisition. Delta extracts source/output projection, Sigma proposes relations, Theta compiles shared verifier, Pi checks output ambiguity, G must construct low-cost decision-sufficient projection. CLOCK distinguishes B from internal memory/entropy.

## Literature and first open
Cai-Watanabe DOI 10.1137/S0097539703422716 gives fixed-h Sigma2 languages with >N^h gates and O(N^(h^2+h)) alternating evaluator; not common exponent. DvM https://doi.org/10.4230/DagSemProc.06111.20 visually inspected pp7-8 Eq(3)-(4), Lemma5, Thm7; matched deterministic QSAT_k exclusion tau_k+(k-1)sigma_k<k, k>=2. FLMV DOI 10.1145/1101821.1101822 excludes specific simultaneous caps c<golden ratio, not every p. Neither bound crossed. Counting works with fixed independent oracle information; no formal nonrelativization or algebrization bypass. Large and useful explicit-table property, unconditional P recognition not established; natural-proofs barrier not bypassed. No ETH/SETH or FP=#P. First OPEN: derive a relation with common subcritical charged description, projected ambiguity, coverage and accuracy directly from the ordinary SAT source within a fixed clock, or derive a simultaneous all-input QSAT cap. Do not infer from mere PH collapse or existence of correct output. No public release.

## Executed finite checker
55986 predictor-table pairs, 2824 exact tail inequalities, 1573 random list tail inequalities, 31 union-bound arithmetic checks; zero discrepancies. Complete reproduction:
```python
from itertools import product
from fractions import Fraction
from math import comb
from random import Random
def tail(t,z):
    return Fraction(sum(comb(t,j) for j in range(t+1) if abs(t-2*j)>=abs(z)),2**t)
def pval(x,y):
    return tail(sum(a!=0 for a in y),sum(a*b for a,b in zip(x,y)))
checks=cases=0
for M in range(1,7):
    xs=list(product((-1,1),repeat=M))
    for y in product((-1,0,1),repeat=M):
        vals=[pval(x,y) for x in xs]
        cases+=len(vals)
        for a in set(vals):
            assert Fraction(sum(v<=a for v in vals),len(xs))<=a
            checks+=1
rng=Random(20261202)
listchecks=0
for M in range(2,9):
    xs=list(product((-1,1),repeat=M))
    for _ in range(50):
        ys={tuple(rng.choice((-1,0,1)) for _ in range(M)) for j in range(rng.randint(1,16))}
        vals=[min(pval(x,y) for y in ys) for x in xs]
        for a in set(vals):
            assert Fraction(sum(v<=a for v in vals),len(xs))<=len(ys)*a
            listchecks+=1
for m in range(31):
    M=2**m
    assert Fraction((M+1)**2*(M+2),2**(5*m+8))<1
print(cases,checks,listchecks)
```
Receiver: Proof Synthesis and Circuit Range Avoidance, independent reconstruction requested. Registry ID RLB-PLR-PROJECTED-LIST.