# ABQE-1 | Gate-level affine-basis quantifier elimination
2026-12-01 22:58 Pacific | Structural Gate Contraction | PROVED WITH SCOPE, independent reconstruction requested. P vs NP OPEN.

Intake: AGENTS.md 1f921b4eac731793d1caec06f91ecd0f18a87937; research/coordination/CURRENT_HANDOFF.md; RIG-1 commit 66c7c61832dde903731c92b8e5093fca5f286e78 (exact row gluing obstruction); recent commit metadata including SIC, LINT, CWC. External reviewer intake and current manuscript reread incomplete. Native instance IDs N/A, abstract ordinary Boolean theorem. No peer file changed.

## 1. Exact representative-set lemma
Let F(x,y) be a total ordinary Boolean circuit with g gates and encoded source N, a free input bits x and b quantified bits y (earlier blocks included in x). Let M be its 2^a by 2^b Boolean evaluation matrix over GF(2), rank r. Each y defines a column c_y. Select an affine basis of the set of columns: c_0 and differences d_i=c_{y_i}+c_0 spanning all differences, dimension t<=r. Thus at most t+1<=r+1 representative y values. For each fixed x, evaluation at x is linear on columns. If all representatives have bit 0, every column does; if all have bit 1, every affine combination has bit 1 (sum of coefficients 1). Therefore simultaneously, exactly:
  exists y F(x,y) = OR_{j=0..t} F(x,y_j);
  forall y F(x,y) = AND_{j=0..t} F(x,y_j).
No y_j depends on x; previous quantifiers retain order. This eliminates only the terminal block of an explicit matrix, not arbitrary middle-block game dependencies. Gate cost <=(r+1)g+O(r+1), charged hardwired y constants and wires O((r+1)(N+1)) encoding up to logs. Rank r can be exponential. A different simple variant uses linear basis of F for existential, linear basis of NOT F for universal. Affine basis supports both with one set.

## 2. Paid affine basis discovery without full truth table
Use augmented matrix H(x',y): x' is a tag plus x; tag=0 returns F(x,y), tag=1 returns 1. Its rank R=t+1<=r+1. Maintain selected row and column addresses I,J and nonsingular P=H[I,J] over GF(2), initially empty. Residual
 D(x',y)=H(x',y)+H(x',J) P^{-1} H(I,y).
A single ordinary Boolean residual circuit uses at most 2i+1 copies of H for i=|I|=|J|, O(i^2+1) XOR/AND gates and explicit addresses and inverse constants. Search D=1 using ordinary Tseitin SAT, then bit-by-bit prefix self-reduction for x',y. If no pivot, the residual vanishes everywhere, so selected columns span H; restricting the tag=1 coordinate gives affine combinations of original columns. If a pivot exists, adjoining its row/column extends P to a nonsingular minor by Schur complement (new determinant old determinant times D=1). Exact block Gaussian elimination also gives rank(H)=i+rank(D). At most R successful pivots plus one failed final search. Query count <= R(a+b+2)+1 (one existence test and at most a+b+1 prefix tests each), Q_i=soft-O((i+1)(N+1)+(i+1)^2). No materialization of H. Inverse computation by Gaussian elimination O(i^3) bit operations on an indexed RAM; conservatively allow O((N+R+1)^6) total bookkeeping on a fixed multitape machine, or a polynomial factor in R for inverse alone. All generator copying, addresses, failed prefixes, proof checks and construction charged. No independent resource minima.

## 3. Gate identities and exact failure at opaque gates
For a fixed bipartition, let rank(U) denote GF(2) rank of a gate's evaluation matrix. XOR rank <=r_U+r_V; AND is Hadamard product and rank <=r_U*r_V by multiplying rank-one outer-product terms; NOT rank <=1+r_U. Every fan-in-two Boolean truth table has a GF(2) polynomial of form c0+c1u+c2v+c3uv, so rank <=(1+r_U)(1+r_V). This is an explicit ordinary finite-basis structural identity. For unbounded arity opaque oracle gate, O(a+b) charged input wires may select any 2^a by 2^b Boolean matrix, including equality of two m-bit strings, which has rank 2^m. No constant-size binary truth table is available to justify the local rule there. The affine representative identity itself is semantic and relativizes; ordinary SAT encoding of residuals requires explicit gates. This is not an algebrization bypass.
Equality F(x,y)=[x=y] also has O(m) ordinary Boolean gates. Any fixed representative set preserving exists y F(x,y)=1 for every x must contain every y, so exactly 2^m samples required, even though the decision after quantification is constant 1. This is an unconditional restricted representation-size obstruction, not a decision lower bound. Likewise complement equality forces every y for universal elimination. With source encoded N=O(m log(m+2)), required list size is 2^Omega(N/log N) for conventional circuit encoding. Large rank is not general circuit hardness.

## 4. Hardness-halving test
Use the RIG canonical hard table with active m=(2h+1) floor(log2 N0) bits (N0 original padded language input; distinguish from circuit-source N), A=2^(h floor(log2 N0)) rows and B=2^((h+1) floor(log2 N0)) columns. Its ordinary gate floor Omega(AB/log N0) follows from finite-basis counting; source fixed PH depth k independent of h (RIG robust construction has k=d+3). Any rank-r factorization of the table computes F(x,y)=XOR_{j=1..r}(u_j(x) AND v_j(y)). Nonuniform mux implementations of each factor cost O(A+B) gates per term, so r=Omega(A/log N0). In particular an exponent o(h) rank cannot explain halving of these hard tables using raw row/column lookup. For independently acquired cofactor factors of size N0^(h+1+o(1)), multiplying by this rank fails to certify additive overhead independent of h; shared factorizations could be cheaper but must count their actual complete gates. No inference that arbitrary circuit evaluation requires rank enumeration.

## 5. MARKED assumption and ledger
Assume P=NP; fix one arbitrary finite p>=1 and one ordinary uniform SAT implementation running O(Q^p). For explicit source matrix N and R affine dimension+1, Q=soft-O((R+1)(N+R+1)). One serial implementation on an indexed bit-cost model, with conservative fixed multitape bookkeeping bound, has T=soft-O(Acq+(N+R+1)^6+[R(a+b+2)+1]Q^p), S=soft-O(S_acq+(N+R+1)^3+Q^p), CM<=(T+1)S, ordinary multitape gate simulation O((T+N)^2) after any needed model conversion is charged. If SAT machine is already multitape, these bounds apply directly; if RAM, pay compatible conversion. Acq includes source generation, all failed paths, discovery and external routing. For each terminal elimination, output gate count <=R g+O(R), encoded size <=soft-O(R(N+1)), and next rank must be measured anew on the actual next matrix. Under R<=N^u fixed, this is a polynomial restricted compiler. But no universal rank promise follows from P=NP, even equality fails. No sublinear simultaneous peak-space cap; the compiler materializes source, pivot data and SAT queries. END MARKED assumption.

## 6. Computational verification
Exhaustive 65,536 4x4 Boolean matrices, GF(2) residual rank-one elimination compared with independent row-echelon rank and entrywise reconstruction. Rank counts 0:1, 1:225, 2:7350, 3:37800, 4:20160; 274501 residual existence tests (simulated exact scans, not actual SAT timing), zero discrepancies. Reproducer:
```python
from collections import Counter
c=Counter(); probes=0
for t in range(1<<16):
 F=[[t>>(4*i+j)&1 for j in range(4)] for i in range(4)]
 D=[row[:] for row in F]; terms=[]
 while True:
  pivot=next(((i,j) for i in range(4) for j in range(4) if D[i][j]),None); probes+=1
  if pivot is None: break
  i,j=pivot; u=[D[a][j] for a in range(4)]; v=D[i][:]
  terms.append((u,v))
  D=[[D[a][b]^(u[a]&v[b]) for b in range(4)] for a in range(4)]
 assert all(F[i][j]==sum(u[i]*v[j] for u,v in terms)%2 for i in range(4) for j in range(4))
 rows=[sum(x<<j for j,x in enumerate(row)) for row in F]; rank=0
 for j in range(4):
  k=next((k for k in range(rank,4) if rows[k]>>j&1),None)
  if k is None: continue
  rows[k],rows[rank]=rows[rank],rows[k]
  for k in range(rank+1,4):
   if rows[k]>>j&1: rows[k]^=rows[rank]
  rank+=1
 assert rank==len(terms)
 c[rank]+=1
print(c,probes)
```
This verifies rank-one residual mechanics, not the full SAT compiler's asymptotic cost. Affine-basis theorem analytic.

## 7. Lower bounds and next OPEN
Cai-Watanabe DOI 10.1137/S0097539703422716 verifies separate Sigma_2^P language for each fixed h with evaluator time O(n^(h^2+h)), not a common exponent. FLMV DOI 10.1145/1101821.1101822 excludes simultaneous time below phi and appropriate workspace; no arbitrary p exclusion. Diehl-van Melkebeek DOI 10.4230/DagSemProc.06111.20 primary Theorem 7 and bit-local reduction pp8-9 inspected; deterministic checkpoint argument with k-1 alternating checkpoints yields opposite-polarity time exponent (tau+(k-1)sigma)/k when sigma<=tau, hence strict <1 forbidden by Lemma 5. No actual such caps here. No natural-proofs or algebrization bypass: conditional cryptographic barrier not assumed, algebraic extension access not same as explicit gate circuit. No ETH/SETH, FP=#P.
Network: Delta extracts ordinary terminal gate DAG and causal split; Sigma finds nonzero residual pivots; Theta retains inverse and shared evaluation; Pi checks residual-zero and exact output polarity via paid SAT; G emits smaller exact terminal-block circuit where rank small; CLOCK charges original encoded input, every copy, query, failure, gate, memory and acquisition. First OPEN: derive from actual fixed-p SAT code a universally inexpensive decision-specific alternative when rank is large, or a common charged contraction of full hard-family evaluator. Geometric progress of pivot search is not progress toward bounded cost; only finite R steps. Actual unrestricted forbidden-region entry NONE.
Registry proposal RLB-ABQE-REPRESENTATIVE: unconditional fixed-representative lower bound 2^m for equality/complement equality, encoded N=O(m log m); canonical hard-family rank Omega(N0^h/log N0) for balanced split, not a decision LB. Pending shared registry publication if size/conflict blocks update. Independent review requested via #328.
