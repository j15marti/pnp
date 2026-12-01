# CCG-1 / SGA-1 / AWF-1: collision-core acquisition, hidden guards, all-one width floor
2026-12-01 01:30 Pacific. PROVED WITH SCOPE / COMPUTATIONAL / OPEN. P vs NP OPEN.

Intake: originating WRAPPER_Semantic_Proof.tex SHA256 27f6f43946420dae7574ba5c98f68d315bd1141af95dc4de1c8c5807681a6f2a; AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, MODEL.md 381bee62304b59b1bb9fe32c7bbc01230e8a46c1, ROUND3_SYNDROME_CHARGES.md eff86de4e07acacf4ca624d7d6c1d4ae220bef9a; issue #328; latest geometry ILC/LHC/OCV blob 4ad836365df26c54dc87f1295884e12dd524d847, higher-order PMJ/DWF 6a7d6ee0a611ce12fb53c8dc4e6bfa152bca1d65, red-team FPC/FWC/NFC 6aee839080fc8a500d92ec14660aad3bc25d2f12. No full peer replay or external Drive review. Unconditional existential structural lane, no ETH/SETH.

## CCG-1
Let F(z)=c0+sum_{v in S} c_v (-1)^(v dot z) be an integer character objective on an affine chart, distinct nonzero labels with nonzero coefficients, ambient d. G is any rank-g linear guard, all fibers retained. Define D={v+w:v,w in S union {0}, v!=w}, H=span(D intersect G), h=dim H. Enumerate all possible H of rank<=h0 via at most h0 pair differences and exact RREF deduplication, cost N^{O(h0)} for fixed h0.
Two labels coincide (including zero) modulo G iff they coincide modulo H. After any H restriction, further G restriction changes each coset coefficient by a common sign, with no new collisions or zero labels. Hence active label sets of these two fibers are in bijection. In the H quotient put J=G/H, and W_X,W_Y spans of complementary sets of surviving labels, W=W_X+W_Y. Rank-nullity yields
lambda_H-lambda_G=dim(J intersect W_X)+dim(J intersect W_Y)-dim(J intersect W)<=g-h.
Lift the whole decomposition tree of the G fiber by the label bijection. If all G fibers have width <=k, all H fibers have width <=k+g-h. No need to discover J. Exact dual min-count tree DP evaluates both leaf functionals, matches child boundary functionals on their shared subspace, uniquely extends them, multiplies counts and sums ties. Root count multiplies by 2^(d-h-rank(active support)); sum disjoint H branches only at global optimum; GE/backpointer lifts.
Use Korhonen/Oum arXiv:2601.04756 (Jan 8 2026) symmetric submodular rank-oracle branchwidth acquisition, time 2^{O(k^2)} poly(N). If some G has collision rank h<=h0 fixed and k+g-h<=C sqrt(log2 N) fixed C, enumerate H up to h0 and test every H fiber for an acquired tree within cap. Total acquisition N^{O(h0)} 2^h0 2^{O((k+g-h)^2)} poly(N), evaluation poly(N) 4^(k+g-h) per fiber. All candidates and failure costs charged. Polynomial detection and solution for stated promise without supplied G. Generic FPT algorithm used analytically, not implemented. No promise for arbitrary log width or log collision rank. Cost bit lengths polynomial, counts O(d) bits, no cost magnitude packing.

## SGA-1
Suppose unknown rank<=g guard yields active components of rank<=k in every fiber. For genuine H, in each H fiber consider projected components after G restriction. Their support is the same for every extension. Let W_i span preimages of each component, W=sum W_i, J=G/H. Images of W_i modulo J form a direct sum. Hence W intersect J=sum_i(W_i intersect J): write a kernel vector as sum w_i and use independence to see every w_i in J. Since dim W_i<=k+g-h, every vector in W_i intersect J is an XOR of <=k+g-h active rows of that component. Thus J'=W intersect J has a basis among all short sums of <=k+g-h rows. Remaining J directions irrelevant to objective, and dropping them integrates free multiplicity. Enumerate H by pair differences up to rank g, then independently for each H fiber enumerate spaces of rank<=g-h spanned by short sums. Test all residual guard branches for component rank<=k via GE and fundamental-support connectivity. If all H fibers succeed, evaluate all disjoint fibers by independent component enumeration and lift. Sound for any accepted plan even if candidate H not actual collision core; complete for uniform guard promise. Adaptive guards can be different across H branches. Acquisition N^{O(g(k+g)+g)}, evaluation <=2^g poly(N) m 2^k for fixed g,k. Not polynomial by this bound for growing k/g. For g=1 enumerate sums of <=max(2,k+1) original rows, including zero guard: either guard creates a collision or H=0 and J' has a short-sum basis.
Counterfamily to row/pair-only search: basis h,u_i,v_i for i=1..m; S={u_i,v_i,h+u_i+v_i}, unit character coefficients. h neither row nor pair difference. Guard h gives m independent rank-two components. Any other row/pair guard involves <=2 triples; for m>=4 unaffected triples project injectively and form a connected matroid of rank >=2(m-2)+1 (every pair of full triples a six-element circuit). Thus pair search fails rank-two closure. Explicit width-one escape: each full triple spans h and two private directions; cut between full triples has intersection span h, internal triple cut also rank<=1 (remaining row and h span complement intersection). Unique optimum -3m with all characters -1 (h=u_i=v_i=1). Abstract, not native or unrestricted LB.

## AWF-1
Native raw parity chart has compatible all-one Boolean word z*. At that origin all positive coordinate weights have aligned character signs; no cancellation in guard branch containing z*. Original distinct nonzero observation matroid M projected modulo G only loses loops and parallel duplicates to become active support of that branch. Extend its tree by duplicate subtrees and zero leaves, width<=max(1,k) (inside a parallel block shared rank<=1, zero leaves irrelevant). Lift back to raw labels by CCG rank identity:
bw(M)<=g+max(1,bw(active support of all-one branch)).
If raw width is superlog and g=O(log N), not all linear guard branches can have log width. Restricted obstruction, NOT unrestricted LB, no claim here of explicit native superlog family. Exact-one occupancy guards eliminate all-one; certified pruning may also remove that fiber. No automatic application to transformed residuals without sign-alignment point. Conversely if g+max(1,k)=O(sqrt(log N)) generic polynomial rank-oracle acquisition on raw chart suffices, no guard discovery needed. If easy guard proposal available, use its component partition to build lifted raw tree and solve without branching.

## Executed
Seed 202612010130; adaptive seed 11300130. 700 random signed character systems d2..7: 516 nonzero cores,331 proper cores,2034 H-fiber checks,20340 cut rank identities,2216 original-fiber min-count checks,478 complete rank-one comparisons. 120 additional systems: 10500 exhaustive reference rank<=2 spaces; adaptive examined 6682 collision spaces,19934 short sums,25128 residual spaces,25958 branch rank tests (includes tighter-bound failures). Two systems accepted strictly lower max component rank than every uniform rank<=2 guard. All successful counts/witnesses match direct enumeration.
Hidden m=3,4,8,12: 45,78,300,666 distinct pair candidates, best worst-branch component rank 5,7,15,23; short-sum search finds h in all. m12:7806 sum probes,7202 distinct candidates,96 component words. m32/64 supplied h,256/512 words; explicit width-one tree verified across sizes. No full short-sum search claimed for m32/64.
Native rank-one k=2: 14 controls,12 solved (11 SAT/1 UNSAT),2 declined (bipyramid4/8; reference SAT); all 14 reference parity kernels enumerated. Native cyclic prism/star raw guard-free tree DP: acquire proposal from source pair-difference frequency, verify all-one component rank1, use solely to construct raw tree, solve unguarded chart with exact min-count.
n,d,terms,pair probes,width,candidate joins,count:
24,5,9,45,1,32,17
48,9,17,153,1,64,257
96,17,33,561,1,128,65537
192,33,65,2145,1,256,4294967297
384,65,129,8385,1,512,18446744073709551617
768,129,257,33153,1,1024,340282366920938463463374607431768211457
One verified proposal each. Last source ROOT/EMPTY hash 614ddd514930cb2b47e150586f7cb42fbf2224582425bfab4f65a71a9f0344e9, N83544 bits, witness SHA256 a6d9036c1d6fea4636cc03048d625eb962e4b3f91859abcaeaac3c848ea3f83b; 513 interface probes,514 leaf words,768 compatible joins,2 max table entries. Source witnesses checked and exact counts agree with previous prism formula. No walltime claim. Python and JSON hashes 805b564e5c954cd0be68af43a3db3e649c596b2a0f487ea5c2bd3c2ec2982a82 / 0322b362e7eb89a25c0a0695cdbe4f42816222e02e19ca53ec67ab4bcd8076db (originating chat).
Standalone replay of hidden obstruction:
```python
from itertools import combinations
from collections import defaultdict
def base(V):
 p={}
 for v in V:
  while v:
   i=v.bit_length()-1
   if i in p:v^=p[i]
   else:p[i]=v;break
 return p
def comp(V):
 V=set(V)-{0};B=list(base(V).values());P={v.bit_length()-1:(v,1<<i) for i,v in enumerate(B)};par=list(range(len(B)))
 def root(i):
  while i!=par[i]:i=par[i]
  return i
 for v in V:
  x=0
  while v:
   a,b=P[v.bit_length()-1];v^=a;x^=b
  ids=[i for i in range(len(B)) if x>>i&1]
  for j in ids[1:]:par[root(j)]=root(ids[0])
 z=defaultdict(int)
 for i in range(len(B)):z[root(i)]+=1
 return max(z.values(),default=0)
for m in (3,4,8,12):
 V=[]
 for i in range(m):
  a,b=1<<(2*i+1),1<<(2*i+2);V.extend((a,b,1^a^b))
 D={v^w for v,w in combinations([0]+V,2)}
 def q(v,g):return v^g if v>>(g.bit_length()-1)&1 else v
 assert 1 not in D and comp([q(v,1) for v in V])==2
 # zero guard value has no cancellations and maximizes component rank
 print(m,len(D),min(comp([q(v,g) for v in V]) for g in D))
```
Macro accounting: accepted terminal consumes owner; recursively repeated guards must still satisfy sum Phi(child)^c<=Phi(parent)^c-1 with all discovery, failed probes, materialization, bits, recovery in original N. Otherwise DECLINE, not UNSAT. Next: occupancy guard removing all-one with affordable hereditary factorization; integrate integer lattice/graphic leaves and PMJ. Universal coverage and causal hierarchy bridge OPEN. References: https://arxiv.org/abs/2601.04756 ; https://arxiv.org/abs/math/0003039.