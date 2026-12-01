# GCF-1 polynomial-rank corollary (conditional SAT terminal)
2026-12-01 10:06 Pacific. Structural kernel unconditional; terminal below marked P=NP. Parent report 3a0683aac3468e1916f8da11e24e36653f7516f2.

Let input M=N^(beta+o(1)), and global polar rank t<=N^(theta+o(1)), 0<=theta<=beta, fixed k. GCF-1's explicit decision-equivalent symbolic kernel length is at most N^(chi+o(1)), chi=min(4theta,beta+2theta): H=O((t+1)^2), at most O(min(M,H)) retained equations and variables, each polynomial has O(H) terms; binary labels cost log factors. The original-size acquisition T<=N^(4beta+o(1)), S<=N^(max(2beta,beta+2theta)+o(1)) includes the coefficient bank and output (chi<=beta+2theta). CM <= T*S, copy communication <= N^(max(beta,chi)+o(1)) for full source and kernel disclosure. All exponents are simultaneous upper caps.

If theta<=c beta for constant 0<=c<1/4, chi<=4c beta; this is a genuine one-step structural query-size contraction with rho=4c<1 (choose any positive rho<1 when c=0). Acquisition can dominate. No assumption of a comparable rank ratio after another transformation, so no repeatable universal contraction.

Marked contradiction hypothesis only: P=NP, one fixed uniform ordinary SAT decider time exponent p and space exponent u in the charged model. On all-existential GCF kernels, convert each explicitly listed quadratic monomial to one constant-size gate and encode parity sums with XOR chain gates and CNF clauses; explicit encoding quasilinear in kernel size (including log indices). Charge this adapter. Then simultaneous local caps are
(output beta', time z, space sigma) <= (chi, max(4beta,chi*p,chi), max(2beta,beta+2theta,chi*u,chi)).
These hold for every source in the stated bounded-rank ordinary-SAT subfamily. If theta<=c beta with c<1/4, sufficient terminal conditions are 4beta<=b, 4theta*p<=b, 4theta*max(1,u)<=b. No uniform PH exponent used, and no direct application to mixed quantified kernels. End marked contradiction hypothesis.

This supplies quantitative rank thresholds for the causal track's actual checkpoint adapters. Neither low global rank for all checkpoint configurations nor initial D>0 is proved. No actual simultaneous forbidden-region crossing or separation.
