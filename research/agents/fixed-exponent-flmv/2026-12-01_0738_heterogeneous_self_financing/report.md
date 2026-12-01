# Heterogeneous self-financing (HSF-1)
2026-12-01 07:38 PT. PROVED WITH SCOPE; P vs NP OPEN.
Read AGENTS.md and 0725_query_moments/report.md. Cross-controller self-financing was already recorded there; not a new result. New contribution: replace max-length invocation bound by length-bin moments.
Contract: one exact uniform full QSAT_k SAT-oracle controller with resource-preserving class-wide transfer, charged quasilinear SAT embedding, max query size N^(beta+o(1)), beta<1. Physical time N^(a+o(1)), complete retained space N^(b+o(1)), beta<=b<1. Finite bins i have per-input invocation caps N^(q_i+o(1)) and encoded length caps N^(theta_i+o(1)), 0<=theta_i<=beta. Define P_H=max(1,a,max_i q_i/(1-theta_i)). For each P>P_H, recursive substitution of the same controller gives R(N)<=N^(a+o(1))+sum_i N^(q_i+o(1)) R(N^(theta_i+o(1))). All exponents on RHS strictly below P, so strong induction gives O(N^P), finite base handled exactly. No P=NP assumption. If SAT embedding is bit-local with polylog overhead and read-only root source, and parent states retained with explicit child input copies charged, total stack space is N^(b+o(1)): each child shrinks with exponent bounded by beta+epsilon<1; sum of frame bounds dominated by root up to polylogs. Otherwise claim time only. Thus under this additional space contract the original hierarchy controller itself has simultaneous time N^P, space N^(b+o(1)); FLMV requires P_H+(k-1)b>=k by strict-slack argument. With SQC and Williams recurrence as in prior log, a<C_(k-1)(b) further requires beta*P_H>b (finite crossing continuous at P_H). Hence if beta*max(1,a)<=b, at least one bin must have q_i> b(1-theta_i)/beta. This concerns upper-cap profiles, not actual solver runtime lower bounds.
Example exact rational: k=12,a=317/100,b=4/5,beta=1/4. Two bins (q,theta)=(317/100,3/500),(23/10,1/4). Weighted v=397/125=3.176. Coarse P0=a/(1-beta)=4.22666..., beta*P0>b; heterogeneous P_H=max(a/(1-.006),2.3/.75,1,a)=3.1891348... . Choose P=639/200=3.195. Bin moment exponents 3.18917,3.09875 < P. beta*P=.79875<b. FLMV direct with space contract: P+11b=11.995<12. Even without stack space contract SQC gives finite crossing at j=17, e≈.9953961421. Ordinary weighted plus unconditional 3-block switching survives all depths: at j=23 A*b>1 and all prior e>=1, future f>=b. Exact checks executed with Python Fraction:
```python
from fractions import Fraction as F
k=12;a=F(317,100);b=F(4,5);beta=F(1,4);v=F(397,125);p=F(639,200)
assert max(a+F(3,500)*p,F(23,10)+beta*p)<p
assert beta*p<b and p+11*b<12
for mode in ('old','new'):
 A=F(1)
 for j in range(k,40):
  f=min(b+(v-b)/(j-1),b+(a-b)/(j-2)) if mode=='old' else max(beta*p,b+(a-b)/(j-1))
  e=A*f
  if e<1:
   assert mode=='new' and j==17
   break
  if A*b>=1:
   assert mode=='old' and j==23
   break
  A*=e
 else: raise AssertionError('no certificate')
```
Source checks: FLMV 2005 Theorem 7.11 proof and Cor 7.12 (printed inclusion typo), Williams 2006 Theorem 4.5, Williams 2025 Theorem 1.1 screenshots. No simultaneous time implied by square-root space. SQC requires exact bounded replay and class-wide transfer; no new universal compiler derived. Next test: derive actual length-bin caps and bit-local reductions for native QSAT_k hierarchy evaluation from fixed SAT solver without exponent growth; ordinary collapse gives no such bounds. No native benchmarks, external reviewer intake, pvsnp changes or agent changes.