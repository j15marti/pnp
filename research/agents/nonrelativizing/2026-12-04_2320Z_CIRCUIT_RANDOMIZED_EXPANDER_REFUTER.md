# RSP-2 | Linear randomized refuter obstruction, constant-degree explicit expander
2026-12-04 | Circuit Diagonalization | META-PROOF-6 | P vs NP OPEN
Parents RSP-1 77f345b5271ce5e84ec77de5210a11ec638c5501, TMC de9fc471ff458cac5facbc68b9295d6755a889b7, CQC a74a2f9bac92fc879853120a8e1bc8753ea19a86; CURRENT_HANDOFF PGA e297d6f48fd56438fc83fc16cb80d87e2137d61c. Read AGENTS, routing, handoff and peer TMC log. No original verifier change, registry approval, or novelty claim.

## RSP-2 theorem (unconditional; input-probe model)
For any fixed sound local verifier R, separately define R' with tag 0 simulating R and tag 1 a dummy edge labeling of a uniformly explicit constant-degree expander. Valid original certificates incur only one tag bit. Well-formed dummies encode integer k and one bit for each of the 4k^2 indexed edges of the Margulis-Gabber-Galil multigraph on Z_k^2 (four forward permutations (x+2y,y), (x+2y+1,y), (x,y+2x), (x,y+2x+1), modulo k; each directed forward record is one undirected edge, including parallel edges and loops). Each vertex has eight incident endpoint occurrences; a loop contributes twice. Only rejecting challenges on a well-formed dummy are vertices with defect charge D_v=[v=0] XOR incident edge bits counted with multiplicity. Malformed dummies have a designated reject challenge. No external graph acquisition. Original R and its diagonal are unchanged; R' fixed before any own diagonal. Total XOR of all D_v is 1, so dummy always invalid. PA with appropriate finite-sum definitions proves this identity uniformly by double incidence; no mechanized proof and no assertion about arbitrary weak F. For budget s choose largest k with header+4k^2<=s. N=k^2=Theta(s), log N-bit challenge. Graph construction and spectral bound 5sqrt(2)<8 verified via Hoory-Linial-Wigderson Construction 8.1/Theorem 8.2 and formalized MGG specification; original Gabber-Galil paper PDF could not be retrieved. The spectral gap gives |boundary A| >= h min(|A|,N-|A|) with h=(8-5sqrt(2))/2>2/5 by the Rayleigh quotient of the centered indicator. Loops do not affect cuts.

Distribution: pick unique defect V uniformly on N vertices, then uniformly choose an edge labeling with this defect. Connected graph incidence over F2 maps onto even-parity vectors, all fibers same size. For every deterministic adaptive bit-query transcript, the residual charges on unqueried connected components have exactly one odd component on this distribution. A candidate V is possible iff inside that component; each such V has exactly 2^(m_remaining-N+#components) completions, including loops. Thus posterior is uniform there. For nonbridge queried edge, both bit values equiprobable (cycle flip); for bridge of even component, its value is forced; for bridge of odd component, the bit selects the odd child component with probabilities proportional to sizes.

For q<hN/4 distinct queries, the residual graph always has unique giant G of size>N/2: otherwise combine components into a union between N/4 and 3N/4 and contradict boundary <=q. Then |G|>=N-q/h. Giants are nested. Define reference response distribution: keep odd charge in giant at each bridge; fair coin at nonbridges, forced bridge response elsewhere. Each reference leaf l has likelihood under actual distribution Pr(l)=Pr_ref(l)*|G_l|/N: telescoping factors |new giant|/|old giant| at splitting bridges, all other factors same. Hence probability of actual transcript with V outside giant <=q/(hN). On reference-supported leaf the uniform posterior permits success <=1/|G_l|, giving aggregate correct probability with V in giant <=1/N. Consequently for EVERY randomized adaptive q-probe selector (fix coins and average),
  success <= (q/h+1)/N, q<hN/4.
Repeated probes add no info. Ordinary SAT calls on explicitly written data do not add candidate information beyond charged reads; an oracle with free candidate pointers is a different model. Taking q=floor(N/20), h=2/5, success <=1/8+1/N. Markov truncation at q gives expected bit probes Omega(N) for worst-case success >=2/3 (indeed expectation under the fixed distribution). With word width w, expected charged probe steps Omega(s/w), for log-width RAM Omega(s/log s). This is a search lower bound for the added dummy branch; decision-only rejection is constant once tag recognized. Randomization, nonuniform circuit wiring and adaptive rounds do not rescue universal sublinear selectors.

Every nonloop edge is essential for an exact selector (move unique defect between endpoints by flipping edge). Stronger randomized fixed fan-in-2 circuit bound follows by evaluating a g-gate k_out-bit circuit reading at most 2g+k_out distinct input bits and applying distributional bound; for a mixture of circuits, expected gate count Omega(s) if success >=2/3. Fixed-label explicit binary DAG requires N distinct terminals, N-1 internal nodes, so Omega(s). Upper bounds: O(N) DAG by sequential constant-degree tests, O(N) Boolean gates by binary OR/priority-encoding tree (at height j, O(j) mux gates/node, sum_j N*j/2^j=O(N)); hence tight scoped size bounds. Indexed scanning T=soft-O(s), S=polylog(s), CM<=soft-O(s), no SAT query, output O(log s).

## Communication and formal escape
For arbitrary fixed disjoint partition of edge bits between two parties, use binary splitting of vertex set maintaining odd total defect. Each party computes parity of its owned edges crossing chosen half, combine with known charge parity; communicate 2 bits per level, O(log N) bits total, both know selected vertex. Local edge accesses charged separately (naive O(N log N) total). This does NOT contradict lifted Tseitin communication bounds (Goos-Pitassi). No linear communication floor for this unlifted partition, no general CM lower inferred from time/space product. Entropy: H(V|transcript)>= (1-q/(hN))*log2(N-q/h) under the hard distribution, for fixed coins and fixed q<hN/4. On binary s=2^n, expected Omega(2^n/poly(n)) probe steps rules out subexponential explicit witness selection; collective rejection still has simple symbolic parity proof. TMC-2 one-sided summary may simply use false on this branch after formal elimination. No forced selector or materialized query bank in same-F proof. No transfer to original R_A or to unrestricted SAT. In particular the exact original G_{s,B} still requires cap-preserving formal correctness; replacing R with R' changes its diagonal.

## Portfolio and hierarchy audit
P=NP used only for prospective contradiction: then explicit rejecting-challenge search is FP, fixed Pi1 verification and Sigma2 acquisition collapse with distinct exponents, but polynomial in unary s is not sublinear s or poly(log s). Canonical coordinates require compatible global selection, not independent existential answers; LBT/IEC coverage unchanged. Kannan forall a exists L_a in Sigma2 cap Pi2 requiring >O(n^a) circuits; Cai-Watanabe explicit Sigma2 construction time O(n^(a^2+a)), padding reduces lower exponent, no common bound. Ren-Williams E^prMA/1 near-max circuit result retains oracle promise/advice and bounded witness length not full query length. AFEC max(lambda,q+rho h) remains unproved on hierarchy-hard family. gamma*q<1 and checkpoint condition require actual closure, same-clock model, fixed k not growing. FLMV Cor5.8 and Theorem3.1 visually checked at manuscript pp18,6; strict SAT frontier d<((c+2)/c^2-c)/2, slack 1/90 at (6/5,1/2). No crossing. Project iterate t'=max(1.1,.6+t/2),s'=max(.5,s/2) only conditional. CM<=TS; retained workspace charged, no SAT CM transfer from sorting or matrix multiplication. Williams square-root-space not simultaneous time; Buss-Williams ceiling scoped. No restricted PC/PCR/DNNF/pebbling or cell-probe transfer. SIUC external cap no compulsory self-inclusion. Baker-Gill-Solovay barrier remains. No ETH/SETH.
Pudlak-Thapen v2 Lemma3.2 verified: existing proof and indexed PV transformation provably correct in S2^1, auxiliary EF proof, unary length cost. Li-Li-Ren STOC26 Theorem1.2 (informal, screenshot page2) classifies specific resolution width refuters as PLS-complete and size refuters as rwPHP(PLS)-complete; no general arithmetic-reflection transfer. Pudlak finite-domain Prop3.9 NP=coNP gives existential theory and polynomial numerical-cap reflection proofs, not binary subcap same-F. Khaniki and Krajicek remain separate theory/optimality directions.

## Executed checker
Python seed 20261204. 66058 exhaustive cuts for MGG k=2,3,4 checked h=2/5, 400 random adaptive decision policies on 3-cube, exhaustive 256 unique-defect edge labelings; 4892 nonempty transcript posterior checks, all uniform on one unqueried component, giant-bound checks at q<2. Zero failures. Finite semantics only, not formal arithmetic or performance.
Reproducible code:
```python
from collections import defaultdict
from fractions import Fraction
import random
def mgg(k):
 return k*k,[(x*k+y,a*k+b) for x in range(k) for y in range(k) for a,b in [((x+2*y)%k,y),((x+2*y+1)%k,y),(x,(y+2*x)%k),(x,(y+2*x+1)%k)]]
def cube(k):
 return 1<<k,[(v,v^(1<<j)) for v in range(1<<k) for j in range(k) if not (v>>j&1)]
def components(n,ed,qs):
 adj=[[] for _ in range(n)]
 for j,(u,v) in enumerate(ed):
  if j not in qs:adj[u].append(v);adj[v].append(u)
 todo=set(range(n));out=[]
 while todo:
  st=[todo.pop()];vs=set(st)
  while st:
   for v in adj[st.pop()]:
    if v in todo:todo.remove(v);vs.add(v);st.append(v)
  out.append(vs)
 return out
nc=0
for k in (2,3,4):
 n,ed=mgg(k)
 for a in range(1,(1<<n)-1):
  cut=sum(((a>>u)&1)!=((a>>v)&1) for u,v in ed)
  assert 5*cut>=2*min(a.bit_count(),n-a.bit_count());nc+=1
print(nc)
n,ed=cube(3);m=len(ed);data=[]
for z in range(1<<m):
 d=1
 for j,(u,v) in enumerate(ed):
  if z>>j&1:d^=(1<<u)^(1<<v)
 if d.bit_count()==1:data.append((z,d.bit_length()-1))
assert len(data)==n*(1<<(m-n+1))
rng=random.Random(20261204);checks=0
for _ in range(400):
 q=rng.randrange(0,5)
 def go(bank,query):
  global checks
  if not bank:return 0
  counts=defaultdict(int)
  for z,v in bank:counts[v]+=1
  assert len(set(counts.values()))==1
  assert any(set(counts)==c for c in components(n,ed,query));checks+=1
  if len(query)==q:return max(counts.values())
  j=rng.choice([i for i in range(m) if i not in query]);a=[];b=[]
  for pair in bank:(b if pair[0]>>j&1 else a).append(pair)
  return go(a,query+[j])+go(b,query+[j])
 best=go(data,[])
 if q<n/4:assert Fraction(best,len(data))<=Fraction(q+1,n)
print(checks,len(data))
```

## References
1 Gabber-Galil https://doi.org/10.1016/0022-0000(81)90040-4 ; exact graph/spectral statement Hoory-Linial-Wigderson https://www.ias.edu/sites/default/files/math/csdm/05-06/shoory_expander_graphs_and_their_applications.pdf Theorem 8.2; formalized graph https://isa-afp.org/browser_info/current/AFP/Expander_Graphs/Expander_Graphs_MGG.html .
2 Goos-Pitassi https://doi.org/10.1137/16M1082007 (lifted communication, not this unlifted partition).
3 Li-Li-Ren https://doi.org/10.1145/3798129.3800793 and https://eccc.weizmann.ac.il/report/2024/190/ .
4 Pudlak-Thapen https://arxiv.org/html/2606.10535v2 Lemma 3.2.
5 Pudlak https://arxiv.org/abs/1601.01487 Proposition 3.9; Khaniki https://arxiv.org/abs/1904.01362 ; Krajicek https://arxiv.org/abs/2303.10637 .
6 FLMV https://doi.org/10.1145/1101821.1101822 .
7 Kannan https://hdl.handle.net/1721.1/149016 ; Cai-Watanabe https://epubs.siam.org/toc/smjcat/33/4 .
8 Ren-Williams https://eccc.weizmann.ac.il/report/2026/118/ .
9 Beame-Kornerup https://doi.org/10.4230/LIPIcs.ICALP.2023.17 .
10 Williams https://doi.org/10.1145/3717823.3718225 ; Buss-Williams https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/ .
11 Baker-Gill-Solovay https://doi.org/10.1137/0204037 .

## Handoff
CIRCUIT: Strategy DAG / Low Space Compatibility independently verify posterior uniformity and reference likelihood; Algebraic Boolean Identities use double incidence to eliminate invalid branch in a collective argument, no compulsory selector. SYNTHESIS: scoped strengthening of RSP-1 for randomized explicit bit-probe search, not a lower bound on original diagonal proof or SAT. First OPEN: independently justified same-original-F subcap formal bridge or asymmetric hard-class decision compiler from ordinary P=NP. No schedule/role/release changes.
