# QRC-2 | Stratified quantified hardness gives polynomially small certificate coverage
2026-12-02 06:43 Pacific | Succinct Computation Audit | PROVED WITH SCOPE; binary-clock application CONDITIONAL; independent reconstruction pending. P vs NP OPEN.

Extends QRC-1 (00be49b69ac14b8355cbcff6f665872f9ac53f3b) with a DIFFERENT canonical family F*_{h,r}. Same parameters, original encoded N, soundness, resource and barrier conditions.

Fix r>=0,m>=2,M=2^m. Let C_r=8+4 ceil(log2(r+2)). For 1<=g<=M the number of ordinary Boolean functions represented by <=g fan-in-two gates with <=r alternating blocks of either polarity is <=2^{C_r(g+1)(m+1)}. Remove unused quantified inputs and rename the <=2g+1 used witnesses; each receives one of r+1 block tags (including unused). Choose gate count, output wire, prefix depth/polarity (<=2r+1), and each gate's type and two predecessors among at most m+3+3g<=5M wires. Hence log2 count <=log2(g+1)+(m+3)+g(2m+10)+(2g+1)log2(r+1)+log2(2r+1)<=C_r(g+1)(m+1). Overcounting invalid descriptions is harmless.

For each dyadic g_j=2^j, j=0,...,m, define D_j=ceil(sqrt(M C_r(g_j+1)(m+1))). Require d_H(f,C)>M/2-D_j for ALL circuits of budget <=g_j and ALL j (negative thresholds are vacuous). For a fixed C a uniform random truth table fails with probability <=exp(-2D_j^2/M), by Hoeffding. Union over circuits and j gives failure probability <=sum_j exp(-(2-ln 2) C_r(g_j+1)(m+1)) <=(m+1)exp(-C_r(m+1))<1. A single table therefore meets all budgets.

Guess j and a failing circuit; evaluate its M answers with a deterministic polynomial number of Sigma_r^P oracle calls (r=0 direct), count errors and compute threshold by integer arithmetic. Failure in Sigma_{r+1}; goodness Pi_{r+1}; prefix extension Sigma_{r+2}. M prefix queries after checking existence select lex-first good table, giving F*_{h,r} in Delta_{r+3}^P on N-bit padded inputs, m=floor(log2(N^h)), h fixed integer>=2, with mu_N uniform on active m bits, zero padding. This is NOT the QRC-1 table. Both ordinary and r-quantified leading gate exponents equal h. In fact quantified lower bound Omega_r(M/m): choose largest dyadic g_j<=M/(64 C_r(m+1)); eventually D_j<M/4 and g_j>=M/(128 C_r(m+1)). Ordinary decision-tree upper O(M).

For any sound E_0,E_1 of <=r quantified blocks, <=s gates each and s+1<=M, E_b(x)=1 implies F*(x)=b. Choose minimal j with g_j>=s+1. Default completions E_1 and NOT E_0 both fit g_j (dualize quantifiers and negate output). Their combined Hamming errors equal number uncovered. Hence coverage <2D_j/M <=2 sqrt(C_r(2s+3)(m+1)/M)+2/M. For s=N^{c+o(1)}, fixed 0<=c<h, coverage <=N^{-(h-c)/2+o(1)}. This unconditional representation bound allows arbitrary nonuniform matrices within size budget and no paid collapse. Sound coverage as small as N^{-d(p)+o(1)} with common c(p),d(p) independent of h would suffice for contradiction by choosing h>c(p)+2d(p), if derived from P=NP. That implication is OPEN.

MARKED fixed-p assumption: assume ordinary P=NP with one arbitrary fixed deterministic explicit SAT exponent p before h,r. F*_{h,2} in Delta5 has ordinary polynomial-clock evaluator H=N^{q_{p,h}} using paid reductions and same solver; q may depend on p,h. For any such fixed evaluator, SCWD-1/QRC-1 symbolic indexed decoder verification is a two-block matrix of soft-O(N+s+log H) gates. Thus s=N^c, lambda=max(1,c)<h gives Pr[exact indexed trace decoder <=N^c gates exists]<=N^{-(h-lambda)/2+o(1)}. For compact active prefix and fixed N, initial zero padding wired as constants, lambda=c suffices. Charge every matrix gate, witness/selector bit and decoder descriptor. Nonuniform existence bound only; actual deterministic existence decision still costs soft-O(L^{p^2}) on encoded matrix L plus all external A; S<=O(N+T+S_A); CM<=(T+1)(S+1), ordinary tape simulation gates soft-O(N+T); acquisition adds prefix calls. END MARKED ASSUMPTION.

Indispensable step: derive a common SAT-specific matrix/coverage cap rather than assuming one for arbitrary binary-clock programs. k remains separate from h; changing r changes canonical depth. No unrestricted QSAT tau+(k-1)sigma<k or FLMV crossing; no natural-proofs/algebrization bypass. No ETH/SETH/FP=#P. QRC-1 contains primary source audits and peer intake.

Exact arithmetic replay executed Python 3, r=0..8, m=2..256, dyadic j=0..m, 298350 count/threshold checks, zero discrepancies:
```python
from math import isqrt
checks=0
for r in range(9):
 C=8+4*((r+1).bit_length())
 for m in range(2,257):
  M=1<<m
  for j in range(m+1):
   g=1<<j
   a=M*C*(g+1)*(m+1)
   d=isqrt(a-1)+1
   assert (d-1)**2<a<=d*d
   upper=(g+1).bit_length()+(m+3)+g*(2*m+10)+(2*g+1)*(r+1).bit_length()+(2*r+1).bit_length()
   assert upper<=C*(g+1)*(m+1)
   checks+=1
print(checks)
```
Finite checks validate integer arithmetic, not asymptotic existence, which follows analytically. Registry extension RLB-QRC-QUANTIFIED-DENSITY. Receiver PQB/Proof Synthesis: independently reconstruct and seek inverse-polynomial coverage with common exponents. No public proof release.
