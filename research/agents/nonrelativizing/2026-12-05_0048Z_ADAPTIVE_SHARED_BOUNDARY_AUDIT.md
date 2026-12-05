# SBA-1/2/3 | Shared-boundary adaptive audit and uniform response circuits
2026-12-04 Pacific (2026-12-05 UTC). Adaptive Transcript Compression. P vs NP OPEN. Scoped derived results; no novelty/registry approval. Parents CCA d071be385108da826c507148d397fabaf3bc508b, SGC 530aa9fd1945255e3d46c9b1a9318a1c63373c0f, HPR f86906d54323753b45e111c03ac6b3ac1792cb6c, LRA d163c18df1a2f3ba434a3e00cc729537857c9a77. Read AGENTS, routing, CURRENT_HANDOFF, CCA and SGC. No role/schedule changes.

## SBA-1: shared boundary, exact oracle semantics
Input explicit Boolean clause decoder D on binary record indices, length bound L, g shared global variables and v private slots per component c (g,v unary or explicitly polynomially bounded). Each active 3CNF clause may use global variables and private variables from at most one tagged component. Private slots (c,j) are unique; shared variables have separate namespace. Empty/global-only clauses explicitly tagged; malformed indices/records rejected by universal local checking. If integrating into actual history, check original variable identities iff mapped identities for all occurrences, signs, clause coverage, CCA exact snapshot and event transition contracts. For fixed global assignment a, residual component clauses either disappear (a satisfies a global literal) or are ordered tuples of <=3 signed private literals. There are at most K(v)=1+2v+4v²+8v³ distinct residual tuples. Define Bad(D,a,u,b) for u=(component c, list of <=K actual active indices), all in range with correct tags, and at least one selected original clause false under a and private assignment b. (Do not demand that every selected clause survive substitution; completeness picks surviving reps.) Then SAT iff exists a forall u exists b NOT Bad, UNSAT iff forall a exists u forall b Bad. Invalid u automatically makes Bad false. These are fixed Sigma3/Pi3 languages; completeness by fixing a and picking an unsatisfiable private component if no extension. Sigma3-hard via explicit QBF exists a forall c exists b F(a,c,b) with 3CNF matrix: one component per c, local copies of c pinned by unit clauses, global a shared, b private; explicit polynomial-size decoder, no exponential expansion. Pi3-complete UNSAT by complement on promised valid inputs (format check can be merged).
For g<=C log N0 (fixed C, N0 native explicit input), every UNSAT instance has an explicit bank of <=2^g*K(v) genuine clause indices, <=2^g components, by choosing one residual core for each a. The unconditioned conjunction of these original clauses is UNSAT, with shared a preserved and private variables separated by component ID. Conversely any such bank refutes original query. Bank verification via materialized ordinary 3SAT of length soft-O(2^g K(v) [g+v+log L+component address width+decoder evaluation cost]) as conservative accounting for acquisition; actual explicit query length only needs selected clauses, encoded addresses, and checked renumbering, not decoder execution cost. A supplied bank is a coNP certificate (one UNSAT check after validating indices), existence Sigma2, SAT Pi2-complete (g=0 case CCA). If also v<=C' log N0, one can for each global assignment give bad component plus one false clause per private assignment, NP witness length O(2^(g+v)(log L+component address width)), deterministic validation, SAT coNP-complete already g=0,v=1. Alternatively charge explicit unary enumeration caps 2^g and 2^v; avoid hidden dependence of fixed solver rank on cap. Do not confuse polynomial witness length with near-linear query construction.
For arbitrary g there is a sharp exponential component-count obstruction: one component per z in {0,1}^g, with shared disjunction OR_j(a_j != z_j), encoded as standard 3CNF OR-chain using max(g-3,0) private aux vars; each component projects to all assignments except z. Combined formula UNSAT, deleting ANY component permits its excluded z, so every explicit original-clause UNSAT bank must touch all 2^g components. There is a small uniform decoder (indexed by z, chain position). This is not a lower bound on symbolic refutations or arbitrary SAT.

## SBA-2: exact compressed adaptive audits and simultaneous response circuit coverage
With supplied CCA exact history D (including decoder of query snapshots, answer bits, local transition checks, last write and intervening-write exclusion, variable namespace equivalence and local syntax), positives require forall i exists a forall u exists b NOT Bad; negatives forall i,a exists u forall b Bad. Merge into Pi4 (dummy blocks; enforce branch by fixed D's answer bit and active indicator), structural checks universal. Existence of D within explicit unary H and terminal output e is Sigma5. Two terminal queries produce exact answer if any, otherwise UNKNOWN; no dual answer by deterministic execution induction. For logarithmic g, use bank criterion to retain earlier Pi3/Sigma4 audit; both g and v logarithmic retain Pi2/Sigma3. All index widths explicitly charged and local challenge checks polynomial. This does not establish arbitrary-history coverage.
Now explicitly ASSUME P=NP for the following result. Fix once and for all deterministic polynomial-time algorithms for the fixed local prefix-existence languages, and their search versions:
- On (D,i), return a global assignment a_i extendible in all components if query i is SAT. Prefix existence in Sigma3, prefix search at most g+1 calls.
- On (D,i,c,a_i), return a satisfying private assignment b_i,c for that component. Prefix existence in Sigma2 via exists b forall indexed clause records, prefix search v+1 calls.
- On (D,i,a), return an UNSAT core u_i,a for a negative query and given a. Prefix existence Sigma2, polynomial output cap K(v) * log L plus tag, prefix search polynomially many calls.
Totalize on malformed or infeasible input by returning zero/default and use fixed clocks; no assertion that default passes audit. The algorithms' exponents are constants independent of the source clock h, assuming native bounds explicit. Uniformly unroll each fixed polynomial-time multitape algorithm into ordinary Boolean circuits at a common padded input length, hardwire D and fixed metadata, leave i,c,a as variable inputs. A standard quadratic tape-tableau circuit construction suffices (charge gates, addressing, output and construction); choose a fixed exponent A>=1 sufficiently large to dominate encoded circuit sizes AND construction work. The three response circuits W jointly have encoded size <= N0^A where N0 includes unary H,g,v and binary clock/record widths and original source/input. Crucially this is ONE global bank of circuits for ALL query indices (even exponentially many), not one circuit per expanded call. On every valid complete history D, these circuits are correct on every relevant index.
Given D,W, require universally over (i,record) positive clauses satisfied by global a_i and private b_i,c, and over (i,a,b) negative core Bad(D,a,u_i,a,b), plus all structural checks. All polynomial deterministic matrices, so supplied augmented audit coNP; existence of D,W with explicit caps Sigma2, unconditional soundness. Under P=NP conditional completeness relative to existence of D at cap H with given shared-boundary structure, because W is guaranteed by construction above. No assumption of small exact history D. This is a rank-compression result with a paid polynomial size increase, not a resource contraction. Different fixed search exponents for Sigma3, Sigma2 and canonicalization; do not identify them. Native input size N1=O(N0+N0^A), unary response cap; fix deterministic solver for augmented Sigma2 existence under collapse with simultaneous time exponent q2 and workspace u2. Two terminal decisions cost O(N1^q2), S=O(N1+N1^u2), CM<=TS. No W output needed for decision; actual W generation given D costs <=N0^A by construction; acquiring D,W via prefix requires O((H+N0^A) N1^qpre), distinct solver exponent. Theta-style nonadaptive semantic coordinates safe by unique actual trace, independent arbitrary certificate bits not safe. Direct high-rank exact audit T=N0^q5; cannot compare space of one to time of another. For t=n^h, H=t^gamma, g=t^mu, v=t^nu, polylog addresses, b=max(1/h,gamma,mu,nu), N0=t^(b+o(1)); direct time exponent q5*b; augmented q2*A*b, space A*b*max(1,u2) and CM A*b*(q2+max(1,u2)). Strict subclock q2*A*b<1; no inference q2*A<q5. If D coverage universal for ordinary machines with no oracle, h>q2*A and gamma*q2*A<1 contradict deterministic time hierarchy, so need actual solver-specific hard family and inversion closure. No free unary expansion or SIUC self-inclusion.

## Proof and resource audit
META6 original R,F,G unchanged. Semantic response circuit closure is not an F-proof of local entailments. Pudlak-Thapen revised 1 Sep 2026 HTML Lemma 3.2 https://arxiv.org/html/2606.10535v2: given P proof and indexed PV transformation whose correctness is provable in S2^1, constructs narrow implicit EF proof plus formal validity proof. No generic transfer of our semantic selectors to same-system subcap proof. Ren-Williams https://arxiv.org/html/2607.09963v1 Theorem 3.5 PCP acquisition poly(t), rounds r*s, witness length s; query size not bounded by witness length. Krentel https://hdl.handle.net/1813/6674 and parallel census techniques distinguish adaptive output recovery and search. Kannan https://hdl.handle.net/1721.1/149016 forall k exists L_k in Sigma2 intersect Pi2 lacking O(n^k) circuits; no common exponent under collapse. FLMV Thm3.1, Cor5.8 visually verified pp6,18 https://lance.fortnow.com/papers/files/tst.pdf strict d<((c+2)/c²-c)/2, c>1; endpoint (1.2,.5) slack 1/90. No resource-preserving all-input SAT transfer or proof contraction. CM https://doi.org/10.4230/LIPIcs.ICALP.2023.17 sorting and matrix multiplication bounds model specific; no transfer. For explicit retained bank of B bits written at w bits per step, CM Omega(B²/w) (only if retain all bits after writing), S>=B, not streaming or symbolic. RAM probes/word widths and indexed decoder evaluation charged. Communication explicit output lower bound not general two-party bound. Circuit size upper bound for W is encoded construction bound, not lower bound. Restricted PC/PCR, pebbling, DNNF, information transfer bounds not applicable without transfer. Square-root space does not preserve time; Buss-Williams ceiling 2cos(pi/7) scoped to rule system. No ETH/SETH, no barrier bypass; BGS https://doi.org/10.1137/0204037. AFEC and q_k*(beta+(1-beta)/(k+1)) remain conditional. First OPEN: independent solver-specific history coverage and joint A*q2 (or q5) contraction, or original-system formal validity proof with cap preservation. Receivers Low Space Compatibility, Strategy DAG, Circuit/Range Avoidance, Synthesis.
 
## Executed finite checker
Python seed 20261204, 600 random systems (g,v 1..3, 1..4 components), 14774 assertions incl 565 UNSAT instances, plus 21844 checks of exclusion-chain projection for g=1..7. Zero failures. No physical benchmarks or formal proof checking.
```python
from itertools import product
import random
r=random.Random(20261204)
def sat(cl,a): return all(any(a[abs(x)-1]==(x>0) for x in c) for c in cl)
checks=0; unsat=0
for _ in range(600):
 g=r.randrange(1,4); v=r.randrange(1,4); m=r.randrange(1,5)
 comps=[[tuple(r.choice([-j for j in range(1,g+v+1)]+list(range(1,g+v+1))) for _ in range(r.randrange(4))) for _ in range(r.randrange(1,13))] for _ in range(m)]
 A=list(product((0,1),repeat=g)); B=list(product((0,1),repeat=v)); bank=[]; feasible=[]
 for a in A:
  bad=[]
  for i,c in enumerate(comps):
   residual=set()
   for cl in c:
    if any(abs(x)<=g and a[abs(x)-1]==(x>0) for x in cl): continue
    residual.add(tuple(x for x in cl if abs(x)>g))
   assert len(residual)<=sum((2*v)**j for j in range(4)); checks+=1
   assert any(sat(c,a+b) for b in B)==any(sat(residual,a+b) for b in B); checks+=1
   if not any(sat(c,a+b) for b in B):
    bad.append(i)
    if len(bad)==1:
     inds=[next(j for j,cl in enumerate(c) if not any(abs(x)<=g and a[abs(x)-1]==(x>0) for x in cl) and tuple(x for x in cl if abs(x)>g)==rr) for rr in residual]
     bank.append((i,inds))
  feasible.append(not bad)
 if not any(feasible):
  unsat+=1
  assert len(bank)<=2**g
  selected=[[] for _ in comps]
  for i,inds in bank: selected[i].extend(comps[i][j] for j in inds)
  assert not any(all(any(sat(c,a+b) for b in B) for c in selected) for a in A); checks+=2
print('600 random systems;',checks,'assertions;',unsat,'UNSAT systems')
checks=0
for g in range(1,8):
 A=list(product((0,1),repeat=g)); B=list(product((0,1),repeat=max(g-3,0)))
 for c in A:
  lit=[i+1 if bit==0 else -(i+1) for i,bit in enumerate(c)]
  if g<=3: cls=[tuple(lit)]
  else:
   cls=[(lit[0],lit[1],g+1)]+[(-(g+j),lit[j+1],g+j+1) for j in range(1,g-3)]+[(-(2*g-3),lit[-2],lit[-1])]
  for a in A:
   assert any(sat(cls,a+b) for b in B)==(a!=c);checks+=1
print('exclusive component family:',checks,'checks')
```
