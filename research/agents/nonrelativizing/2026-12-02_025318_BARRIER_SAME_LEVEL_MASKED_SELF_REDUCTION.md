# SMS-1 | Same-level masked self-reduction obstruction
2026-12-02 02:53 Pacific | Proof Barriers Audit | PROVED WITH SCOPE, independent reconstruction requested; P vs NP OPEN. No novelty priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519; recent AEC-2 commit 4c8172127073e4e4dea5a50bbdb20c18c01ea61f and SEI/HDB registry diff ef6a94175bf3fff6d4645c179b940ca43adb99c4. HDB already permits arbitrary earlier-dimension tables as side information; SMS addresses same-dimension point queries to OTHER addresses, including cyclic inter-input dependencies. External reviewer intake incomplete; native IDs N/A.

## Theorem
Fix m>=1, M=2^m. Fix a binary encoding of explicit deterministic guarded acyclic Boolean query controllers with an exit flag and predicted bit. Every wire, oracle address, guard, operation and routing bit is charged. Evaluation with supplied tables is polynomial in M and encoded length L<=M. Controllers may read arbitrary earlier fixed tables f_i (i<m) and at most J<=M same-level point values f_m(y) on each actual run. Guards may depend on previous answers. A non-self exit is an exit for input x whose actual path never reads f_m(x); speculative reads count. Suppose all non-self exits are correct on f_m. Let A count such exits. There exists a hereditary canonical sequence f_m for which every such controller satisfies
 A <= 8(J+1)(L+D_m), D_m=(m+2)(m+1)+2m+6.
This holds even when the controller is acquired nonuniformly with unlimited discovery time. Earlier tables are granted only as side information in the counting model, not free real resources. Longer descriptions L>M are trivial. The result is also valid for any fixed explicit interpreter with polynomial-in-M evaluation time (including a separately fixed M^C clock), provided its whole varying description is charged and all oracle calls logged. Do not choose C after constructing the family.

Proof: Let l=ceil(log2(2(J+1)))<=m+2, delta=2^-l, and select an affine binary hash H(x)=Bx+c with l rows, all coefficients independently uniform. Mask K={x:H(x)=0}. For distinct x,y, membership indicators are pairwise independent with probability delta; each row gives independent uniform pair by nonzero difference x+y. On any non-self exit at x, the actual query set Y_x is fixed once f is fixed and has <=J other addresses. By union bound,
 Pr[x in K, Y_x disjoint K] >= delta-J delta^2 >= delta/2 >= 1/[8(J+1)].
Thus there exists a mask for which at least A/[8(J+1)] actual non-self exits can be reproduced from the unmasked table. Run the same controller at each masked x using only the complement of K, aborting on the first masked same-level lookup. By determinism, every nonaborted exit is exactly one of the isolated actual exits; its output and address are fixed by the unmasked table and earlier fixed tables. Conditional on these outside bits, for uniform random f the masked bits remain independent. If the simulation produces R outputs, probability all R are correct is 2^-R. In particular the probability that R>L+D_m AND all are correct is <=2^(-L-D_m).
There are at most 2^L binary descriptions of length L, at most (m+2)2^((m+2)(m+1)) mask descriptions (all 1<=l<=m+2), and M+1 candidate lengths. Union bound failure <=(M+1)(m+2)2^(-2m-6)<1/4. For every fixed earlier-table prefix there exists a qualifying extension. Choose the lexicographically first qualifying f_m at each dimension. For qualifying f_m and a sound non-self controller, every mask produces at most L+D_m exits, giving the theorem. No independence of actual query paths across x is required.

Canonical placement: on an explicit candidate table and the earlier tables (total <2M bits), failure is NP: guess controller and mask, simulate masked exits at all M addresses, count, compare with candidate bits. Syntax, query width, guards and runtime are explicitly checked. Hence GOOD in coNP and prefix extension in Sigma2^P. Compute successive lex-first tables by <=2M prefix tests, then return the active-prefix bit. For fixed integer h>=1, m=floor(log2(N^h))<=N for sufficiently large N, F_h(x)=f_m(x[1:m]) is in Delta3^P, with ordinary circuit exponent b(h)=h: take J=0 and A=M for any total correct ordinary circuit; its encoding L=O((g+m)log(g+m)), while the trivial decision tree has O(M) gates. Constants and thresholds may depend on h; the family is newly constructed, not asserted identical to prior HDB/SCWD families.

## Quantitative consequence
With L=N^(d+o(1)), J+1=N^(v+o(1)), and non-self sound coverage A/M>=N^(-beta+o(1)), necessarily d+v+beta>=h for nonnegative exponents. For F_(2h) replace h by 2h. Earlier HDB strict-descending bound is stronger for J=0; SMS allows same-level other-address queries and cycles without charging an entire same-level truth table as description. It does not provide a uniform method to answer those queries. In a parity-block control, partition M addresses into blocks of size B=J+1 (power of two). Supply one parity bit per block and read the B-1 other addresses to recover any target. The parity advice is M/B bits, lookup/routing and XOR gates cost additional soft-O(M/B+B), so the product L(J+1) can be near M for B<=sqrt(M). If self-query is allowed a single read returns the target; if arbitrary aggregate linear queries are allowed, a query of f(x) XOR f(y) plus f(y) also returns it. Therefore no unrestricted lower bound on computation or algebrizing oracle transfer follows.

## MARKED ordinary contradiction attempt
Assume ordinary P=NP only in this section, fix one ordinary uniform deterministic SAT solver with arbitrary finite upper exponent p>=1 before h,k. If G derives controllers on the SMS family with common exponents d(p),v(p),beta(p) independent of h and sound non-self coverage N^(-beta+o(1)), choose fixed h>d+v+beta, contradiction. Even for F_(2h), a bound d+v+beta<=h+O_p(1) would suffice for large h. This is a necessary forbidden profile for the specified model even granting free earlier tables and other-address point answers for the counting argument; it is NOT a uniform algorithm. A real implementation must charge those answers, explicit SAT query lengths Q_i, source acquisition and failures, and avoid assuming an answer to the very bit being computed. P=NP supplies no such controller or non-self escape. END marked assumption.

## CLOCK and barriers
Delta extracts actual addresses and dependencies; Sigma proposes self-free routes; Theta compiles shared guarded circuitry; Pi verifies soundness and absence of target reads; G must derive a common bound from actual ordinary SAT source. CLOCK records every executed query including failed/speculative paths. For a real serial implementation let A0 include all non-SAT work (including earlier and same-level answer acquisition unless done by separately charged SAT calls), initial input N, and actual explicit queries Q_i. T<=O(N+A0+sum_i(1+Q_i^p)) only in marked fixed-p context, S<=O(N+T), CM<=(T+1)(S+1), ordinary multitape simulation gates O((N+T)log(N+T)) for compatible tape model. No independent minima; oracle/controller description L is NOT ordinary gate count or actual solver time. No same-level cyclic recursive implementation is assumed.

Kannan-type benchmark: Cai-Watanabe DOI 10.1137/S0097539703422716 gives fixed hardness exponent languages in Sigma2^P with h-dependent time. DvM primary https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf pp7-9 Eq(3)-(4), Lemma5, Thm7 checked visually: compatible uniform unrestricted deterministic QSAT_k caps tau+(k-1)sigma<k are excluded; FLMV DOI 10.1145/1101821.1101822 excludes certain simultaneous c<golden ratio and sufficiently small space. No actual ordinary caps here. AEC-2 countermodel and Aaronson-Wigderson DOI 10.1145/1490270.1490272 reinforce that source-dependent point-access restriction is not a nonalgebrization proof. Natural property is large for each fixed prior prefix and useful against the specified descriptions, constructivity unconditional only coNP relative to explicit M. No natural-proofs bypass; no cryptographic premise. First OPEN: derive a common charged source-dependent non-self coverage route or a different ordinary contraction from fixed-p SAT, rather than using unimplemented target reads.

## Executed finite check (isolation only, not canonical hardness)
160 random adaptive controllers (m=2,3; J=0,1,2,3; 20 per pair); 191200 mask-controller checks across 9560 affine masks counted across parameter pairs; zero discrepancies. Generated output leaves are disabled if incorrect on the actual non-self path. Exhaustively compared masked simulations to isolated actual paths and exact rational expected isolation with A/(8(J+1)). Reproducible Python 3:
```python
from itertools import product
from random import Random
from fractions import Fraction
rng=Random(20261202)
count=checks=masks=0
for m in (2,3):
 M=1<<m
 for J in (0,1,2,3):
  l=(2*(J+1)-1).bit_length()
  hs=[]
  for rows in product(range(1<<(m+1)),repeat=l):
   mask=sum(1<<x for x in range(M) if all(((row&((1<<m)-1)&x).bit_count()^(row>>m))&1==0 for row in rows))
   hs.append(mask)
  masks+=len(hs)
  for _ in range(20):
   f=[rng.randrange(2) for _ in range(M)]
   qs={(x,t):rng.randrange(M) for x in range(M) for j in range(J) for t in product((0,1),repeat=j)}
   outs={(x,t):rng.choice((None,0,1)) for x in range(M) for t in product((0,1),repeat=J)}
   def run(x,mask):
    t=(); read=[]
    for j in range(J):
     y=qs[x,t];read.append(y)
     if mask>>y&1:return None,read
     t+=(f[y],)
    return outs[x,t],read
   actual=[run(x,0) for x in range(M)]
   for x,(b,read) in enumerate(actual):
    if b is not None and x not in read and b!=f[x]:
     t=tuple(f[y] for y in read);outs[x,t]=None
   actual=[run(x,0) for x in range(M)]
   A=sum(b is not None and x not in read for x,(b,read) in enumerate(actual))
   total=0
   for mask in hs:
    iso=sum(b is not None and mask>>x&1 and all(not(mask>>y&1) for y in read) for x,(b,read) in enumerate(actual))
    pred=[(x,run(x,mask)[0]) for x in range(M) if mask>>x&1];pred=[(x,b) for x,b in pred if b is not None]
    assert len(pred)==iso and all(f[x]==b for x,b in pred)
    total+=iso; checks+=1
   assert Fraction(total,len(hs))>=Fraction(A,8*(J+1));count+=1
print(count,checks,masks)
```

Actual unrestricted forbidden-region entry: none. No ETH/SETH, FP=#P, or cryptographic assumption. Independent review pending. No public resolution.
