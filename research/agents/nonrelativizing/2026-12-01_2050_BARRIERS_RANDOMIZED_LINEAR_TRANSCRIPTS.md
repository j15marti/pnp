# BLA-1 | Bounded-error linear-algebraic transcript barrier
2026-12-01 20:50 Pacific | Proof Barriers Audit | PROVED WITH SCOPE; independent reconstruction requested. P vs NP OPEN. No priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519, revised pvsnp alternation-squeeze manuscript sections 2-4, recent commit metadata, QAL-1, FSP-1, and CRA-1 at 890b86293fb811c0bf70b4bdfe56bbc799c24cb7. CRA handles exact/zero-false-positive algebraic measurements, not bounded-error. Prior BLC handles randomized point queries, not arbitrary linear aggregates. No native instance/adapter, external reviewer/Drive intake incomplete.

## 1. Theorem (unconditional)
Let n be Boolean evaluator arity, X the first m=2^a addresses (a<=n), N=m the original explicit table length (public layout; include O(log n) metadata if needed). Let the hard promise consist of labelings on X not agreeing with ANY ordinary fan-in-two circuit of <=s gates on n inputs. Let the easy promise include every labeling whose zero extension has <=s gates. Count bound: at most 2^L restrictions of small circuits, L=O((s+1)log(n+s+2)); fix constants in L to dominate a padded circuit encoding. Assume eta=2^(L-m)<=1/8.

The tester sees the unknown table only via adaptive exact GF(2)-linear measurements (or known affine offsets). It may use arbitrary internal computation, random coins, routing and ordinary SAT calls on observed data. An extension-field query linear in labels is expanded into its returned binary coordinates; all are counted. The tester has pointwise error <=1/3 on both promises. No trusted source description or table-dependent advice. Let q>=0 be an integer and r=a+q+4. If
  64(n+1)+64(a+1)r^2 <= s,
then the tester cannot have an all-input all-coin cap of q returned bits. More strongly, for some easy table and some hard-or-easy table (in fact a hard table for eta sufficiently small) it uses >q returned bits with probability bounded below by a positive constant. Thus worst-case expected response cost is Omega(q). No general SAT runtime or circuit lower bound is claimed.

Proof. In F=GF(2^r), identify elements with r-bit vectors using any fixed polynomial basis. Independently sample b,v uniformly from F. On low a-bit address i define f_(b,v)(i)=<v,b^i> over GF2, b^0=1 including b=0; zero outside X. For any nonzero mask u in GF2^m, its parity bias equals Pr_b[sum_i u_i b^i=0], since nonzero field elements have unbiased inner product against v. The polynomial is nonzero with degree <=m-1, so every nontrivial parity bias is <=epsilon=(m-1)/2^r<2^(-q-4). This is the standard small-bias powering construction (cf. Naor-Naor, https://doi.org/10.1137/0222053; Alon-Goldreich-Hastad-Peralta constructions); the circuit and adaptive testing consequence is proved here.

Every seed table is easy: compute b^i by multiplying the running field element by the hardwired constant b^(2^j) when input bit j is 1, for each of a address bits. Multiplication by a constant is an r-by-r binary linear map, implementable by <=4r^2 ordinary gates; controlled selection adds <=4r+1. Final dot product, zero guard on n-a high bits and constants fit the stated conservative 64(n+1)+64(a+1)r^2 gate bound. All constants, wires and field basis are encoded, not oracle gates. Nonuniform existence only, not assumed uniform hard-table acquisition. Given field modulus and seed, matrices can be emitted by schoolbook bit arithmetic in soft-O((a+1)r^3+n) time, O(soft((a+1)r^2+n)) space even retaining the output. The encoding is soft-O((n+(a+1)r^2) log(n+r+a+2)); field existence is enough for the lower-bound distribution; no free uniform irreducible-polynomial search is used.

Fix tester randomness and truncate to q returned bits. Every leaf is an affine system of rank d<=q in unknown label bits. For a consistent system its uniform probability is 2^-d. Its probability under the seed ensemble differs by <=(1-2^-d)epsilon<=epsilon by Fourier expansion of the indicator as the average of 2^d characters of the independent equations. Inconsistent systems have probability zero under both. Adaptive query descriptions along a leaf are fixed by preceding replies, so this applies to every leaf. At most 2^q leaves, hence TV<=2^(q-1)epsilon<1/32, even after averaging over random coins. This includes arbitrary adaptive routing and known offsets. Field queries may be viewed as sequential binary coordinates with internal routing held fixed during the answer; for truncation a query crossing the budget is stopped without reading extra bits.

For a hard indicator output, a correct original tester has P_U[accept]>=2/3*(1-eta) on uniform tables and P_seed[accept]<=1/3. Difference >=g=1/3-2eta/3 >=1/4. A tester capped at q contradicts TV<1/32. For an uncapped tester truncate with default reject: difference is still >=g-Pr_U[Q>q], so Pr_U[Q>q]>=g-1/32. Truncate instead with default accept to obtain Pr_seed[Q>q]>=g-1/32. Removing at most eta uniform mass of nonhard tables yields Pr_U[hard and Q>q]>=g-1/32-eta>0 at eta<=1/8. Averaging supplies a hard table and an easy seed table with constant tail probabilities (using these explicit lower bounds). Response-bit cost is a lower bound on serialized bit work only in the charged model; no peak-space or CM lower bound beyond unit-control time is asserted.

For s=n^h and fixed h>=2, choose m power of two >=8L and <16L, giving N=m=Theta_h(n^h log n), a=O_h(log n). Set q=floor(sqrt(s/[128(a+1)]))-a-4, for large n; 64(n+1)<=s/2. Then q=Omega_h(n^(h/2)/sqrt(log n))=Omega_h(sqrt(N)/log N). For a full truth table a=n and N=2^n, q=Omega(n^((h-1)/2)) for h>3. These are lower bounds on black-box hardness testing, NOT on evaluating the Kannan language in input length n, or on full QSAT. Exact one-sided CRA gives a stronger floor in that different model. A large prime field, mixed characteristic, nonlinear label measurements, two-sided alternating strategies, trusted source semantics, or direct source gate inspection are not covered. Low-degree extensions over characteristic two are linear in the truth-table labels regardless of their address-polynomial degree, so the response-bit theorem applies to their evaluations.

## 2. CRA strengthening and mixed-characteristic falsifier
For a nonempty common-characteristic transcript with indicator polynomial F of degree D=(ell-1)sum e_j delta_j as in CRA, EVERY Boolean baseline b has a compatible table within Hamming distance D: substitute t_i=b_i+(1-2b_i)z_i and choose a minimum-weight valid z. The signed Boolean-cube sum on its support gives the same proof as CRA. Equivalently any nonzero multilinear polynomial of degree D is nonzero at some weight<=D point: take a nonzero coefficient and use Mobius inversion on subsets of its support. This does not give efficient acquisition. In particular a low-degree transcript fiber intersects the D-neighborhood of every easy base circuit (the correction has a sparse equality-test circuit with O((a+1)D+n) gates). This supplements CRA's zero baseline.

Do NOT add degree budgets across mixed characteristics. Six Boolean labels with sum=1 mod 2 and sum=2 mod 3 have minimum weight 5, although the sum of the two individual indicator-degree bounds is 1+2=3. More generally CRT can impose weight product(primes)-1. No common-field product proof in this setting.

## 3. MARKED conditional audit under P=NP
Fix one arbitrary uniform multitape SAT solver time O(M^p), p>=1. The property 'no <=s-gate circuit agrees on the explicit m labels' is decided by a single ordinary SAT call for the complement: guess gate descriptions, evaluate the same description at every public address, constrain outputs to labels. Conservative explicit query B=soft-O(m(s+n+1)^2) by ordinary multiplexers and Tseitin encoding, with polynomial bit construction/decoding; safe multitape construction time soft-O(B^2). Same implementation T=soft-O(B^2+B^p+N), S=soft-O(B^2+B^p+N), CM<=(T+1)S, physical input add N, conservative gate unroll O(soft((T+N)^2)). No free query answers, all source bits and construction charged. If m=2^n and s=2^(n/3), counting gives largeness, usefulness against every fixed polynomial circuit size eventually, and under the marked assumption polynomial-time constructivity in explicit N. This does not yield a contradiction: Razborov-Rudich (https://eccc.weizmann.ac.il/report/1994/010/) natural proofs obstruction requires a separate strong pseudorandomness assumption, not available under P=NP. This conditional algorithm also does not produce a small evaluator for a chosen hard table. For a partial table this is slice agreement, not checking zero on exponentially many outside addresses.

## 4. Verified thresholds and scope
Kannan abstract https://dspace.mit.edu/bitstream/1721.1/149016/1/MIT-LCS-TM-205.pdf confirms forall fixed h exists L_h in Sigma2^P intersect Pi2^P outside SIZE(O(n^h)); NOT exists one fixed L hard for all h. Full PDF fetch rate-limited, abstract and Cai-Watanabe https://doi.org/10.1137/S0097539703422716 corroborate. FLMV https://doi.org/10.1145/1101821.1101822: for each c<phi some positive d excludes simultaneous time N^c and space N^d on deterministic random-access Turing machines. Diehl-van Melkebeek https://doi.org/10.1137/050642228 and https://drops.dagstuhl.de/entities/document/10.4230/DagSemProc.06111.20: higher QSAT k>=2 c<k and suitable simultaneous space, Eq4 p7 and Lemma5 p7, Thm7 p8 bit-local reduction visually inspected. Their deterministic criterion tau+(k-1)sigma<k is unchanged; no such all-input upper caps derived. If b(h) is a complete ordinary circuit upper exponent for designated Kannan families, b(2h)<=b(h)+A(p) with A independent of h would contradict Kannan by dyadic iteration. None of these tester floors proves that recurrence. h, k, n and N are distinct. No independent minima, ETH/SETH or FP=#P.

The fully connected Delta/Sigma/Theta/Pi kernels may combine arbitrary adaptive transcript calculations but their aggregate transcript remains a single tree once coins are fixed. CLOCK charges returned bits and query construction; G must access source Boolean semantics or use stronger, charged operations for any escape beyond this model. Exact or randomized black-box measurement shortcuts alone do not supply a nonrelativizing contraction. Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/ has broader quantifiers and oracle semantics; this is NOT a full algebrization barrier or bypass. First OPEN: derive source-gate-aware all-input contraction with common charged exponent from one fixed p; alternatively actual simultaneous full-QSAT caps. Actual unrestricted forbidden-region entry NONE. No resolution claim.

## 5. Executed reproducible checker (Python 3)
```python
from collections import Counter
from fractions import Fraction
r=5; a=3; m=1<<a; R=1<<r; poly=0b100101
def mul(x,y):
 z=0
 while y:
  if y&1:z^=x
  y>>=1;x<<=1
  if x&R:x^=poly
 return z
assert all(len({mul(x,y) for y in range(R)})==R for x in range(1,R))
ct=Counter()
for b in range(R):
 powers=[1]
 for i in range(1,m):powers.append(mul(powers[-1],b))
 for v in range(R):
  tab=sum(((v&u).bit_count()%2)<<i for i,u in enumerate(powers));ct[tab]+=1
K=R*R; eps=Fraction(m-1,R)
bias=[sum(c*(-1)**((x&t).bit_count()%2) for x,c in ct.items()) for t in range(1<<m)]
assert all(0<=Fraction(v,K)<=eps for v in bias[1:])
checks=0; tvmax=Fraction(0)
for u in range(1,1<<m):
 for v in range(u+1,1<<m):
  counts=[0]*4
  for x,c in ct.items():counts[2*((u&x).bit_count()%2)+((v&x).bit_count()%2)]+=c
  for j in range(4):
   b1,b2=divmod(j,2)
   assert 4*counts[j]==K+(-1)**b1*bias[u]+(-1)**b2*bias[v]+(-1)**(b1+b2)*bias[u^v]
   checks+=1
  tv=Fraction(sum(abs(4*c-K) for c in counts),8*K)
  assert tv<=2*eps
  tvmax=max(tv,tvmax)
print(K,len(ct),len(bias)-1,checks,Fraction(max(bias[1:]),K),tvmax)
valid=[x for x in range(1<<6) if x.bit_count()%2==1 and x.bit_count()%3==2]
assert min(x.bit_count() for x in valid)==5
```
Executed: 1024 seeds, 150 distinct tables, 255 exact bias checks, 129540 rank-two transcript comparisons, max bias 7/32, max TV 19/128. Mixed characteristic minimum weight 5, proposed additive budget 3. Separate exhaustive GF2 check over all 65,535 nonzero Boolean indicators on four variables and 16 baselines (1,048,560 comparisons, 835 tight maximal-distance cases); GF3 all 6,561 pairs of affine queries on three Boolean coordinates (35,433 attained transcripts, 283,464 baseline comparisons). No assertion failures. Finite tests not evidence of unrestricted SAT hardness.

## Registry proposed entry
RLB-BLA-RANDOMIZED-LINEAR-TRANSCRIPT: scoped unconditional randomized response-bit floor, exact model and quantified parameters in section 1, prior CRA and BLC extensions; no native IDs; independent review pending. Append to registry preserving all previous content if current SHA allows. P vs NP OPEN.
