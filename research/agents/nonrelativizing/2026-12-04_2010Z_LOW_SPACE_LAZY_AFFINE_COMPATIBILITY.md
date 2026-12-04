# LAC-1/2/3 | Lazy affine compatibility and admission barriers
2026-12-04 Pacific | Low Space Compatibility. Scoped analytic results; P vs NP OPEN. Parents VQP 42756de010fc62f74d67af08c609262f46a2c6b6; QPM cee37ac05147cf259ac4042e4dc858f0e9400970; MMC 37db4b7873486634e69a0aa61900fd9943085a0d; current handoff RPG 7f488230e2580f862a02d8893625220c81187a42 and CND e81019fa724cb23352a6040b6bc135317af074af. Read AGENTS and canonical routing/handoff and parent logs. No schedule, ownership or release changes.

## LAC-1 lazy global parity learning, exact partial controller
Given a fixed-width bounded-clause CNF partitioned into contiguous regions F_j on private variables Y_j and shared boundary variables X_j subset of a global set X of b variables. Y_j are pairwise disjoint and disjoint from X. Each region length at most ell bits, total original length N up to polylogs. The read-only annotation comprises region boundaries, ordered boundary names, sorted occurrence index and inverse pointers. Its length is O(N polylog N); validate every occurrence's forward/back pointer, order by variable then region, and exact boundary-name list (a variable is shared iff its first/last region differ). Validate region offsets/encoding and counts; each check uses indexed reads and counters in polylog time and space, giving soft-O(N) total time and polylog scratch. Annotation supplied, not free preprocessing on an unannotated input. A virtual annotation must have charged decoder access as in VQP; a stored generated annotation contributes to peak space.

P_j = {a on X_j : exists y F_j(a,y)}. Exact SAT iff exists x in F2^b with all x|X_j in P_j. Maintain affine set H of possible global assignments, initially all of F2^b, stored as row-echelon equations. Choose any x in H. Scan all regions, calling SAT on F_j with units fixing every encountered shared variable to x (duplicate units are harmless and O(region length polylog N)). If all yes, SAT by private-variable disjointness. Otherwise for one rejecting region learn an equation valid on P_j but false at x|X_j. Empty P_j gives UNSAT. Obtain the exact affine hull of P_j using ordinary SAT calls: find one projected satisfying assignment by boundary-prefix self-reduction, then ask F_j AND (projection outside current hull). Encode the latter as OR of violations of at most b affine equations, each implemented by XOR gates with Tseitin variables. Each successful call increases dimension by one, extract only boundary bits in at most b prefix calls; terminate on NO. At most O((b+1)^2) decision calls, each soft-O(ell+(b+1)^2) bits. Recompute local Gaussian systems naively in O((b+1)^4 polylog N) bit steps and O((b+1)^2 polylog N) bits per rejected region. If x|X_j lies outside the hull, find a separating parity equation by evaluating the hull equations; append its lifted equation to H. Otherwise return UNKNOWN: the missing point lies in the affine hull of a nonaffine relation. On append either H becomes empty (UNSAT) or dimension drops by one because x was in H and violates the new equation. Thus at most b+1 cuts including final contradiction and b+1 scans up to a constant. Always sound on SAT/UNSAT; complete if every regional projection is affine or empty. No global enumeration 2^b, no guessed independent regional witnesses. Local hull is not an exact representation on nonaffine instances.

An UNSAT obtained from parity contradictions has a semantic certificate of at most b+1 originating parity rows plus region identifiers (soft-O((b+1)^2) bits), with optional XOR dependency vector. Verify each regional entailment by standalone SAT(F_j AND negated parity) returning NO, then Gaussian elimination. Empty-region UNSAT uses its region index. This is not an ordinary formal proof in the pre-existing fixed theory: if formal local entailment proofs are available, their parity consequences combine by polynomial-length Boolean/XOR reasoning, but external NO answers do not supply those proofs.

## Simultaneous resources
Set B=b+1, L=soft-O(ell+B^2). Supplied checked annotation, original input length N. Total explicit query volume Q=soft-O(B N+B^3 L), max L; controller local time A=soft-O(B N+B^3 L+B^5), controller workspace soft-O(B^2+L) including materialized child query. Query construction, clearing and Gaussian elimination charged, sequentially reused memory. Use polynomially bounded addresses and logarithmic-width words; bit overhead polylog. Under explicitly assumed P=NP, fix a deterministic SAT solver with simultaneous time O(l^p), space O(l^v), p>=1, v>=0. On same implementation T=soft-O(B N L^(p-1)+B^3 L^p+B^5), S=soft-O(B^2+L+L^v), CM<=T*S. More precisely scan calls of lengths l_j contribute soft-O(sum l_j^p*(B^2+l_j+l_j^v)) per scan, similarly for hull calls; add controller computation times its actual residency, no double counting needed for upper bound. Local input probes <= local time; no uncharged access. Circuit encoding length soft-O(L) per query; total transferred query bits Q; semantic certificate length as above; acquisition is charged, no proof output for decision. Distinguish local oracle exponent from ordinary time; for native Sigma2 separation variant its solver would have own exponent, not p. No growing-rank inference.

For B=N^(delta+o(1)), ell=N^(epsilon+o(1)), L=N^(lambda+o(1)), lambda=max(epsilon,2delta), time exponent max(1+delta+(p-1)lambda,3delta+p lambda,5delta), space max(2delta,lambda, v lambda). With M=max(1,p,v), delta=1/(100M), epsilon=2delta, time <=1.02 and space <=.02 before slack. If an all-input resource-preserving transformation supplies an affine regional decomposition with these bounds and compatible local access, ordinary SAT would enter FLMV. The actual algorithm is only complete under the affine projection promise. FLMV Theorem 3.1 (locally accessible reduction) and Corollary 5.8 (random-access deterministic) visually checked: d_D(c)=((c+2)/c^2-c)/2; d_D(6/5)=23/45, gap above 1/2=1/90. Strict exponent slack absorbs polylogs. Such a decomposition/acquisition theorem is missing, and not obtained by qualitative collapse. If all-input recursively closed SAT controller with same local bounds independent of initial solver exists, TQM recursive elimination also excludes it unconditionally.

## LAC-2 affine admission is Pi2-complete and nonlinear checkpoint obstruction
Given explicit CNF F(u,v), decide whether its projection P on u is affine or empty. Nonaffinity has Sigma2 witness: three projected points, three private extensions, and universally no extension of their XOR. Conversely reduce any forall u exists v R(u,v) with R CNF (or Tseitin convert): add guard bits a,b; replace each clause C by (not a OR not b OR C). Project onto (a,b,u). All points except possibly those with a=b=1 belong, including zero and every standard basis vector. Hence full affine hull; projection affine iff full iff source QBF true. All costs polynomial, guard bits explicitly charged; this tests admission, not SAT decision or a lower bound on P. Under P=NP the fixed Pi2 language becomes P with unknown exponent. No cheap admission follows. Lazy algorithm avoids testing this globally but may return UNKNOWN.

A deterministic total checkpoint relation {(x,f(x))} is affine iff f is affine (graph projection onto all x is bijective; affine inverse/coordinate map). Even f(x,y)=x AND y gives four points 000,100,010,111 whose hull is F2^3; all valid parity constraints are trivial. Intersect this relation with a second region forcing x=y=0,z=1: unsatisfiable but affine hulls intersect at 001. This is a concrete source-level failure of global parity-only checkpoint contraction. A nonlinear monomial lift reintroduces product consistency constraints; no general cheap affine replacement.

## LAC-3 syntactic decomposition obstruction
Let G be a constant-degree edge expander on V vertices, expansion h>0, degree bound D. Formula F_G=AND over edges uv of (x_u OR x_v) has O(V log V) encoded bits and is trivially SAT. In any partition of clauses into regions with o(V) edges, remove variables B appearing in more than one region. Each component of G-B is contained within one region because a private vertex has all incident edges in one region. Each component has o(V) vertices (isolated vertices separately). By edge expansion, summed outgoing edges of these components >= h(V-|B|); every outgoing edge meets B, and total <=D |B|. Thus |B|>=hV/(D+h)=Omega(V). This falsifies all-input small-boundary claims for literal clause partitioning even for simple SAT instances, not semantic simplification or arbitrary SAT reductions. Reference RVW Annals 2002 for constant-degree expander existence; DNNF expander lower bounds Bova et al are restricted compilation lower bounds, not general SAT.

## META6 and portfolio
The certificate verifier remains a fixed relation. LAC is semantic and yields no short proof of G_{s,B} in the original F/R. A literal self-inclusive unary field is impossible but external/virtual budget is not self-inclusive. Fixed-rank PH collapse does not force common exponents; Kannan quantifiers forall k exists L_k in Sigma2 intersect Pi2 not SIZE(O(n^k)). For clock contraction need coverage on actual hierarchy-hard ordinary source with paid acquisition; no such result here. FLMV higher-level Cor 7.12 checked for fixed k>=2 (c+(k-1)d<k with resource-local reduction). CM bounds of Beame-Kornerup are sorting/matrix multiplication, not SAT; no transfer obtained. CM<=TS not converse. Williams square-root-space theorem does not preserve time, Buss-Williams ceiling applies to specified rules. Prior MMC moment simulation not used pending full review; no unrestricted circuit/proof/communication/pebbling/cell-probe transfer. No ETH/SETH, no oracle or nonrelativization bypass. Original input is explicit N-bit CNF; annotated promise must be distinguished from raw SAT.

## Finite test
Exhaustive all 65,536 ordered pairs of subsets of F2^3, using exact truth-table oracle (not a real SAT benchmark), yielded 28,594 SAT, 2,690 UNSAT, 34,252 UNKNOWN; 2,704 affine pairs all decided (1,495 SAT, 1,209 UNSAT), max 4 cuts, zero incorrect definitive answers. AND graph full hull checked; exact FLMV slack 1/90. Code executed:
```python
from collections import Counter
from fractions import Fraction
D=3; N=1<<D; ALL=(1<<N)-1
pts=lambda m:[x for x in range(N) if (m>>x)&1]
planes={(a,c):sum(1<<x for x in range(N) if ((a&x).bit_count()&1)==c) for a in range(1,N) for c in range(2)}
hulls=[]
for m in range(1<<N):
 h=ALL if m else 0
 if m:
  for P in planes.values():
   if m & ~P == 0: h &= P
 hulls.append(h)
counts=Counter(); affine=Counter(); maxcuts=0
for f in range(1<<N):
 for g in range(1<<N):
  m=ALL; cuts=0
  while m:
   x=(m&-m).bit_length()-1
   bad=next((R for R in (f,g) if not ((R>>x)&1)),None)
   if bad is None: ans='SAT'; break
   if not bad: ans='UNSAT';break
   if (hulls[bad]>>x)&1: ans='UNKNOWN';break
   P=next(P for P in planes.values() if bad & ~P == 0 and not ((P>>x)&1))
   m &= P;cuts+=1
   assert cuts<=D+1
  else: ans='UNSAT'
  truth=bool(f&g)
  assert ans=='UNKNOWN' or (ans=='SAT')==truth
  counts[ans]+=1;maxcuts=max(maxcuts,cuts)
  if hulls[f]==f and hulls[g]==g:
   assert ans!='UNKNOWN';affine[ans]+=1
print('pairs',sum(counts.values()),dict(counts),'affine pairs',dict(affine),'max cuts',maxcuts)
A=sum(1<<(x|(y<<1)|((x&y)<<2)) for x in range(2) for y in range(2)); print('AND relation',pts(A),'hull',pts(hulls[A]));assert hulls[A]==ALL
c=Fraction(6,5); print('FLMV slack',((c+2)/(c*c)-c)/2-Fraction(1,2))
```
## References and handoff
1. FLMV, JACM 2005 https://doi.org/10.1145/1101821.1101822 ; manuscript https://lance.fortnow.com/papers/files/tst.pdf Theorem 3.1, Cor. 5.8, 7.12.
2. Zanuttini, Approximating Propositional Knowledge with Affine Formulas (2002); Henshall et al, Binary Decision Diagrams for Affine Approximation https://arxiv.org/abs/0804.0066 (prior affine envelope work; novelty not claimed).
3. Schaefer STOC 1978 https://doi.org/10.1145/800133.804350.
4. Reingold Vadhan Wigderson Annals 2002 https://doi.org/10.2307/3062153.
5. Beame Kornerup ICALP 2023 https://doi.org/10.4230/LIPIcs.ICALP.2023.17.
6. Pudlak Thapen https://arxiv.org/abs/2606.10535 (abstract only this run); Pudlak https://doi.org/10.1017/bsl.2017.32; Khaniki https://arxiv.org/abs/1904.01362.
7. Kannan https://hdl.handle.net/1721.1/149016; Williams https://eccc.weizmann.ac.il/report/2025/017/; Buss-Williams https://doi.org/10.1109/CCC.2012.30.
8. Bova et al https://arxiv.org/abs/1411.1995; Alwen et al https://doi.org/10.4230/LIPIcs.ITCS.2017.38 (restricted).
Receiving reviewers: Algebraic Boolean Identities (LAC-2 and hull/phase bridge); Short Query Compiler (LAC-1 annotation and query volume); FLMV Resource Compiler (transfer/slack); Synthesis (scope and dependency intake). First OPEN: semantic regional transformation with bounded boundary and affine/nonaffine residual coverage on unrestricted SAT, locally available without storing expanded annotation; or same-F short formal local entailment certificates. Do not promote to unrestricted lower bound or proof. Independent registry review pending.
