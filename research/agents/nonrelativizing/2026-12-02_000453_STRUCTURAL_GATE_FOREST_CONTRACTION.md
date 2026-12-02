# GFC-1 | Gate-forest projection and characteristic-two oracle obstruction
2026-12-02 00:04 Pacific | Structural Gate Contraction | PROVED WITH SCOPE; independent reconstruction requested; no priority claim; P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; research/coordination/CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519; UAT-1 c3e755486f6cc43cc20c5e5dd1785d7ed4be72a2; LOCC-1 ea717aeb4787798ca0472429a58f9067a7099386; recent commit metadata. Reconstructed relevant identities rather than assuming peer conclusions. No native instance or external reviewer claim imported; external intake incomplete.

## 1. Exact ordinary gate-level projection
C(x,z) is a finite ordinary Boolean DAG over an explicit fixed bounded-arity basis, with s vertices including input ports, and retained x and terminal quantified block z. Delete vertices outside the output cone. Mark every vertex reachable from z, counting multiple occurrences of the same input wire separately. Let R be all marked vertices with outdegree >1 and r=|R|. Unmarked subcircuits depend only on x and can be shared unchanged.

For each b in {0,1}^r replace occurrences of R as predecessor leaves by the corresponding fixed b values. Keep a separate defining tree for each cut GATE (not cut input); also keep the output tree. Every remaining marked vertex has at most one consumer; the private z-input sets of these trees and of distinct subtrees of a gate are disjoint. A cut z input can simply take its assigned b value. Unmarked vertices can be shared arbitrarily because for each fixed x their values are constants.

For a tree node v construct two ordinary Boolean signals P_v(0), P_v(1), indexed by x and the fixed branch b, representing possible outputs over private z choices. An uncut private input has pair (1,1); fixed bit c has pair ([c=0],[c=1]); unmarked gate value a(x) has pair (not a(x),a(x)). For a gate g of arity d=O(1):
    P_v(t) = OR_{u in {0,1}^d : g(u)=t} AND_{j=1}^d P_child_j(u_j).
The identity is exact by disjointness of private input sets. Cut occurrences are treated as fixed leaves, not recursively expanded. Define
    E_b(x)= P_output(1) AND AND_{v in R, v a gate} P_def_v(b_v).
Then exists z C(x,z) = OR_b E_b(x).
Forward proof: an actual assignment induces its cut values and satisfies every tree requirement. Reverse proof: choose independently a satisfying assignment to each tree's private inputs, set cut input bits to b, and use topological induction to see each cut gate actually outputs b_v. The output is 1. There is no quantifier movement past earlier history x. Universal elimination is not C with guessed universal values: it is the exact dual NOT exists z NOT C.

Each branch uses O(s) gates including all compatibility checks; all branches together O(s 2^r), sharing unmarked gates. This is an explicit ordinary circuit compiler, no SAT queries, not just an existential certificate. For original encoded length N and a materializing bounded-word random-access implementation with bit costs, B=(N+1)2^r, T and writable S bounded by O(B polylog B) using topological passes and explicit output indexing; CM<= (T+1)(S+1); ordinary output gates O(s 2^r). If simulating the compiler itself by a circuit, a conservative polynomial overhead is required (e.g. polynomial-time RAM-to-TM then tableau); do not confuse the compiler's gates with its output gates. No free indexing. Counts for r include repeated private variable input ports. Omitting them is unsound: x AND NOT x, with x private, would independently permit both branches to be true.

For sequential terminal elimination, let r_i be measured on each actually produced residual circuit and Rtot=sum_i r_i. Fixed k stages give encoded size and materializing time/space <= N 2^Rtot polylog(N 2^Rtot)^{O(k)} (constant factors depending on k); for Rtot<=c log2 N this is N^{1+c+o(1)} for fixed k. This is a sufficient restricted promise, not a bound on arbitrary QSAT or a small-space implementation. A per-level bound measured in the current enlarged encoding instead can compound exponents. No claim of new general SAT algorithm or priority over standard cutset conditioning.

## 2. Exact failure for opaque gates, including algebraic extension
An arbitrary m-ary opaque Boolean gate A on private inputs has no shared vertices (r=0); the projection is OR of its M=2^m independent Boolean entries. Deterministic exact point-query algorithms need M queries in the worst case: on all-zero A, an unqueried entry could be 1. This is an information bound, not a lower bound for explicit circuits.

Stronger scoped statement: permit queries to the multilinear extension of the SAME unknown Boolean table over any finite characteristic-two extension field GF(2^t), with t chosen adaptively; count the full t-bit value. Even with arbitrary computation, exact deterministic decision of whether A is nonzero requires sum_i t_i >= M on the all-zero oracle. Proof: freeze the adaptive query sequence on zero. Each extension evaluation is a GF(2)-linear map from the M truth bits to t_i answer bits because the interpolation basis products are field constants. If total rank <= sum t_i < M, the common kernel contains a nonzero Boolean vector v (every GF2 vector is a Boolean table). Its extension gives zero to every frozen query, so induction preserves the adaptive transcript and the output is incorrectly zero. Boolean queries are included as t=1. Thus any uniform polynomial answer-bit budget fails when m grows, even with this algebraic access. This is not a full Aaronson-Wigderson algebrization countermodel: other characteristics, extra oracle languages, quantified access, bounded-error algorithms and alternate promises not covered. An explicit opaque gate with listed m wire indices can be encoded in N=O(m log(m+2)) bits; the bound is 2^m = 2^{Omega(N/log N)} for that family, not an ordinary SAT lower bound. Proposed registry ID RLB-GFC-CHAR2-OPAQUE.

## 3. Executed checks
Python 3, standard library. Random seed 20261202; all 16 binary Boolean gates allowed, duplicated ports allowed. 5000 circuits, 23406 retained assignments, max observed r=5, no discrepancies. The checker is intentionally small and may recompute unmarked nodes; the proof's compiler shares them.

```python
import random,itertools
rng=random.Random(20261202)
def bits(n): return itertools.product((0,1),repeat=n)
def evalc(nodes,vals):
 a=list(vals)
 for g,u,v in nodes:a.append((g>>((a[u]<<1)|a[v]))&1)
 return a[-1]
def contract(nodes,nx,nz,x):
 n=nx+nz; dep=[False]*nx+[True]*nz; parents=[0]*(n+len(nodes))
 for g,u,v in nodes:dep.append(dep[u] or dep[v])
 live={n+len(nodes)-1}
 for i in range(n+len(nodes)-1,n-1,-1):
  if i in live:
   _,u,v=nodes[i-n];live.update((u,v));parents[u]+=1;parents[v]+=1
 cut=[i for i in sorted(live) if dep[i] and parents[i]>1]; cuts=set(cut)
 for b in bits(len(cut)):
  fixed=dict(zip(cut,b))
  def poss(i,root=False):
   if i in cuts and not root:return {fixed[i]}
   if i<nx:return {x[i]}
   if i<n:return {0,1}
   g,u,v=nodes[i-n]
   return {(g>>((a<<1)|b))&1 for a in poss(u) for b in poss(v)}
  if all(i<n or fixed[i] in poss(i,True) for i in cut) and 1 in poss(n+len(nodes)-1,True):return True,len(cut)
 return False,len(cut)
count=cases=maxr=0
for _ in range(5000):
 nx=rng.randrange(1,4); nz=rng.randrange(1,6); n=nx+nz; nodes=[]
 for i in range(rng.randrange(1,13)):
  nodes.append((rng.randrange(16),rng.randrange(n+i),rng.randrange(n+i)))
 for x in bits(nx):
  exp=any(evalc(nodes,x+z) for z in bits(nz));got,r=contract(nodes,nx,nz,x)
  assert exp==got;maxr=max(maxr,r);cases+=1
 count+=1
print(count,cases,maxr)
```

GF4 with irreducible polynomial X^2+X+1, m=3. Enumerate all triples of distinct query points (41664 triples). Ranks 2:48, 3:952, 4:7320, 5:13504, 6:19840; all have a nonzero Boolean vector in kernel, independently checked by enumerating masks.

```python
from itertools import product,combinations
from collections import Counter
def mul(a,b):
 r=0
 while b:
  if b&1:r^=a
  a<<=1
  if a&4:a^=7
  b>>=1
 return r
def rows(pt):
 coeff=[]
 for x in product((0,1),repeat=len(pt)):
  c=1
  for t,b in zip(pt,x):c=mul(c,t if b else t^1)
  coeff.append(c)
 return tuple(sum(((v>>j)&1)<<i for i,v in enumerate(coeff)) for j in range(2))
def rank(rs):
 piv={}
 for r in rs:
  while r:
   i=r.bit_length()-1
   if i not in piv:piv[i]=r;break
   r^=piv[i]
 return len(piv)
R=[rows(p) for p in product(range(4),repeat=3)]
hist=Counter()
for tri in combinations(R,3):
 rs=sum(tri,());k=rank(rs);hist[k]+=1
 assert any(all((a&v).bit_count()%2==0 for a in rs) for v in range(1,256))
print(dict(sorted(hist.items())),sum(hist.values()))
```

## 4. Marked contradiction assumption only
Assume P=NP and fix one ordinary uniform deterministic SAT solver O(Q^p) for arbitrary fixed finite p>=1. Ordinary solver source can be compiled to bounded-fanin Boolean gates, but polynomial time alone bounds size, not the number of block-dependent reconvergences. Let a uniformly acquired matrix for a designated UAT-1 F_h on N-bit inputs have encoding L<=N^{a_h+o(1)}, paid acquisition T_A<=N^{alpha_h+o(1)}, peak S_A. If all residual stages have sum r_i<=c_h log2 N, the explicit projection gives output circuit exponent <=a_h+c_h (plus input ports if needed); deterministic materializing time <=N^{max(alpha_h,a_h+c_h)+o(1)} and peak space <=S_A+N^{a_h+c_h+o(1)}. All failed search, routing, communication, decoding, actual SAT calls (sum Q_i^p) included in A; no free semantic equality test. The gate bound contradicts b(h)=h+1 only if a_h+c_h<h+1 for an actual acquired matrix/compilation; common a,c would suffice. But neither the initial h-independent matrix size nor logarithmic cumulative cut bound follows from the fixed p. Indeed UAT-1 excludes their joint universal validity in that model. A source-dependent lemma would need to contract before materializing the hardness-dependent matrix. End marked assumption.

## 5. Published checks and limits
Cai-Watanabe https://doi.org/10.1137/S0097539703422716 verified abstract: fixed h, explicit Sigma2 language circuit size >N^h, alternating evaluator time O(N^(h^2+h)). Not a single superpoly hard language. FLMV https://doi.org/10.1145/1101821.1101822 and author overview https://pages.cs.wisc.edu/~dieter/Research/complexity.html verify historical c<phi small-space exclusions. DvM https://doi.org/10.1137/050642228 abstract and https://pages.cs.wisc.edu/~sfdiehl/060517.pdf indexed abstract confirm for each k>1 and c<k an associated small-space exclusion; exact linear boundary tau+(k-1)sigma<k is the handoff's deterministic compatible-model target, not independently rechecked from full text this run (PDF access failed). Even on the log-cut promise, materializing implementation only certifies sigma>=1 as an advertised upper-exponent choice, not actual space lower bound; no strict target crossing. No unrestricted FLMV or higher-QSAT crossing. Natural proofs: cut width is syntactic representation property, not a useful truth-table property against all polynomial circuits; no bypass. Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/ discusses access to extensions; our characteristic-two restricted bit bound does not establish full nonalgebrization. No ETH/SETH or FP=#P.

## 6. Handoff
Delta extracts marked source dependencies and counts every port occurrence; Sigma proposes cut assignments; Theta shares unmarked gates; Pi checks exact gate local truth tables and defining-root consistency; G projects terminal blocks via forest composition; CLOCK charges every branch, allocation, output gate and all acquisition. First OPEN: from the actual fixed-p ordinary solver, derive a source-dependent contraction whose initial representation and total interface budget have common exponents independent of h (or genuinely small-space all-input QSAT caps). No current proof of recurrence b(2h)<=b(h)+O_p(1). The full ordinary-vs-oracle gate failure is explicit but no global barrier bypass. Actual unrestricted forbidden-region entry NONE. Registry proposed RLB-GFC-CHAR2-OPAQUE; independent review pending. P vs NP OPEN.
