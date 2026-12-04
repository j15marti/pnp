# M6-STI-1/2 | Succinct top-down tree inversion and exact rank barrier
2026-12-04 Pacific | Range Avoidance Bounds | P vs NP OPEN. Proved scoped algorithm and completeness result; contraction conditional. No role, schedule, activation or release changes.
Parents: M6-CPW-1/2 (550e23032581a295a1a05cbd9c91cd9bb1f93a41), CND (e81019fa724cb23352a6040b6bc135317af074af), PTC (f372979e6c0929d6d6681867e2fab474e082e494). Read AGENTS.md, canonical research/coordination/ISSUE_ROUTING.md, CURRENT_HANDOFF.md, prior range and PTC role reports.

## STI-1: exact tagged dichotomy on a succinct target
Let G:{0,1}^m -> {0,1}^{2m} be an ordinary explicit circuit, with m>=1, encoded input/output ports. Define E_0(s)=s; E_(h+1)(s)=E_h(G_L(s)) || E_h(G_R(s)). Input D is an explicit bit circuit with d path bits and ceil(log2 m) offset bits (zero offset bits if m=1). It describes a string F of length L=m*2^d. Valid offsets <m only. d is explicit unary, or bounded by explicit input interface; no free binary exponential depth. N=|G|+|D|+m+d+O(1) in a standard self-delimiting encoding (polylog factors harmless). No table expansion. For each prefix w of length <=d, define F_w as the corresponding subtree string. Local predicate P(w,s,z,b): D(w||z,b)=bit b of the seed obtained by following z from s through G; |z|=d-|w|. Evaluation is polynomial in N via <=d ordinary circuit evaluations. Define fixed language Inv(G,D,1^d,w,p): exists seed s extending p, forall valid (z,b), P. Syntax and prefix checks outside guards. This is Sigma2^p uniformly in d. Query input length O(N) with ordinary encoding; SAT reduction may have polynomial blowup.

Algorithm: test Inv(root,empty). If yes, recover a seed by m prefix decisions and output EASY with that seed. If no, maintain a prefix w with nonrepresentable F_w. Test both children. If one is nonrepresentable, descend to it. A depth-d leaf is an arbitrary m-bit string and always representable, so eventually reach a nonrepresentable parent with both children representable. Recover ANY respective seeds a,b by prefix search. If G(s)=a||b for some s, then E_(d-|w|)(s)=F_w, contradiction. Output HARD and a||b outside Range(G). Unlike the standard bottom-up greedy procedure, the tag EASY holds iff F lies in the iterated generator range. No injectivity assumption. Greedy can output valid nonrange witness despite global root representability: m=1, G(0)=G(1)=01, d=2, F=0101; smallest inverse of each 01 is 0, so bottom-up fails on 00. This is not a flaw in ordinary Avoid, but it is a counterexample to using local canonical inverse choices to test global compatibility.

Calls <=1+2d+2m (plus constants). Adaptive batches <=d+2m+O(1), with the two child tests parallel. Canonical seed-bit predicate is Sigma3 (exists candidate, forall challenge and earlier candidate, exists counterchallenge); after choosing the terminal node, all seed bits can be obtained nonadaptively, with O(m) separate Sigma3 calls, no prefix bank, distinct q3,u3. No claim of faster serial time. Under P=NP fix q,u for ONE native Sigma2 prefix language before choosing d or source exponent h. Sequential materialized realization T=O((d+m+1)(N+N^q)), S=O(N+N^u), CM<=O((d+m+1)[N^2+N^q(N+N^u)]), q>=1, Q=O((d+m+1)N), Lmax=O(N), output <=2m bits. Includes current prefix, source descriptors and solver buffer; address widths O(log N), word probes charged to actual bit operations/polylogs. If ordinary SAT reduction exponent a>=1, native q absorbs construction, explicit SAT input N^a and arbitrary fixed p (e.g. q>=ap with appropriate slack); Q_SAT=O((d+m+1)N^a), Lmax=O(N^a), materialized SAT workspace charged separately. Virtual inputs require actual bit-local simulation, no claim of sublinear S. Read-only supplied D,G are not free to acquire from earlier input. EASY gives indexed decoder size O(d*gate_count(G)+m+address overhead), plus encoding and hardwired seed; no exponential output. If F has circuit complexity exceeding that explicit decoder upper bound, HARD branch forced. Relative to a fixed complete descriptor D this saves expanded-table enumeration, not an unconditional hard-table construction. Under P=NP ordinary Avoid is already FP, so no new separation from efficient avoidance itself.

## STI-2: exact iterated range membership is Sigma2-complete, even D=constant zero
Reduction from exists u (a bits) forall v (b>=1 bits) R(u,v) with explicit Boolean matrix. Set d=b, m=poly(input size) to fit a tagged state, stage j, fixed a-bit u, b-bit padded prefix p; encode states canonically, unused prefix bits zero. Distinct terminal Z=0^m and poison B != Z; no stage state equals either. G on malformed, Z or B outputs B||B. On a valid stage j<b-1 it outputs both stage j+1 states extending prefix by 0 or 1, retaining u. On valid j=b-1 it outputs Z for each branch iff R(u,p||branch)=1, otherwise B. Uniform polynomial-size circuit: simple tag/field checks, stage update, shifts and two matrix copies. At height b any initial j>0 reaches terminal too early and then poison; malformed or terminal starts also poison. Only j=0,p=empty can yield all-zero leaves, and it does so iff forall v R(u,v). Thus 0^(m2^b) in Range(E_b) iff original Sigma2 instance true. Explicit encoded G and unary depth polynomial, target D constant zero with explicit port interface. This is hardness of the TAGGED exact root membership, not of ordinary Avoid (which may output any missing string). A universal exact NP-level inversion test would imply Sigma2=NP; not contradictory under P=NP. The proof uses explicit ordinary circuits; no oracle barrier bypass.

## Quantitative interface
Let B be physical clock, d=O(log B), N=B^(gamma+o(1)) and m=B^(delta+o(1)), delta<=gamma; assume fully charged descriptor acquisition A_T, A_S, A_CM. Under marked P=NP, T<=A_T+B^(q gamma+delta+o(1)) for actual output, T<=A_T+B^(q gamma+o(1)) for tag only. S<=max(A_S,B^(gamma max(1,u)+o(1))) if phases discard irrelevant state; materialized D/G retained in second phase accounted. CM<=A_CM+B^(delta+gamma(q+max(1,u))+o(1)) plus construction terms; if acquisition state retained charge its residency. For polynomial source B=n^h, need acquisition exponent fixed and <h, and q gamma+delta<1 (strict). If given an indexed decoder taking tau steps rather than explicit D, charge code-to-circuit compilation, input and advice, e.g. ordinary multitape uniform circuit unrolling poly(tau+input+advice) or verified sharper Pippenger-Fischer; not a RAM assertion. No guarantee of D covering actual SAT solver histories; no shortcut to canonical hard witness acquisition. Ren-Williams Theorem3.1 explicit table T, polynomial(T,|G|), rounds O(m+log(T/m)), witness length m; query encodings O~(|G|), not just witness bits. Theorem3.5 PCP history has polynomial expanded length in controller time, reconstruction via lex maximal prefix; no subclock acquisition. Theorem5.1 nonadaptive searchSAT premise holds trivially under P=NP but yields exponential-time circuit-hard classes, not P contradiction. Kannan forall k exists L_k in Sigma2 cap Pi2 outside SIZE(O(n^k)); even under collapse cannot exchange quantifiers. Prior CPW shows P=NP implies E near-max circuits via explicit hard table acquisition in poly(L), which is compatible with E time.

## META6 and SIUC
If D describes a proof or checking history, STI only tests exact equality to a generator expansion. A missing generator output need not be a valid proof/certificate. EASY seed can compress a supplied valid proof semantically, but original fixed R may not accept the seed or admit a short correctness proof. No change to F/R or same-system size cap. Pudlak-Thapen narrow implicit proofs need an auxiliary formal validation, not external Sigma2 membership. Revised manuscript inaccessible this run; no new theorem imported from it. Fixed-F diagonal exclusion unconditional; no new same-F short proof derived. Literal unary self-inclusive field impossible, but external unary depth and binary/virtual budgets valid; virtual cap does not imply polynomial-in-log cap search. No reason P=NP forces literal self-inclusion.

## Portfolio
FLMV Cor5.8 and 7.12 checked against manuscript images p18,27: NTIME[n] exclusion for time n^c and space o(n^(( (c+2)/c^2-c)/2)); use locally accessible SAT reduction and strict margin. At (6/5,1/2) slack 1/90. Higher fixed k source exclusion c+(k-1)s<k; no resource-preserving STI->SAT/QSAT transfer. Iterative project map conditional. Buss-Williams ceiling 2cos(pi/7) only specified rule framework. CM=sum live bits <=TS; cannot infer CM lower from TS lower. Beame-Kornerup classical sorting soft-Omega(N^2), MM Omega(N^6/T) in stated models; no compatible STI/SAT transfer. General charged transfer CM_src<=R+N^a CM_SAT(N^b) with R=o(N^r) implies bounded-length worst-case exponent (r-a)/b only for actual same realization. Restricted PC/PCR, DNNF, pebbling and cell-probe lower bounds not imported. Communication Q and output bits explicitly charged. Williams square-root-space is multitape space only, not simultaneous subclock time; easy witnesses Murray-Williams assumes common circuit degree for NP, not qualitative collapse. Separate Sigma/Pi/Theta/Delta exponents and Q_j L_j^(p_j-1) for explicit substitution. gamma*q<1 and checkpoint q_k(beta+(1-beta)/(k+1))<1 conditional on coverage, exact rank and charges. No ETH/SETH. No nonrelativizing separation.

## Executed finite checks (Python)
Tested all generators for m=1,d=1,2,3 and m=2,d=1, and all target strings: 1,052,992 cases, 238,660 EASY, 814,332 HARD, zero errors. Exhaustively tested poison-state construction for a,b in {(1,1),(1,2),(2,1),(2,2)} across all matrices: 66,064, zero mismatches. State-level semantic tests, not an implementation of quantified solver or measured resource contraction.
```python
from itertools import product
from collections import Counter
def grow(G,m,s,h):
    if not h:return s
    z=G[s]
    return (grow(G,m,z>>m,h-1)<<(m*(1<<(h-1))))|grow(G,m,z&((1<<m)-1),h-1)
def find(G,m,d,F):
    def seeds(h,v):return [s for s in range(1<<m) if grow(G,m,s,h)==v]
    S=seeds(d,F)
    if S:return 'easy',S[0]
    h=d;v=F
    while h:
        shift=m*(1<<(h-1));l=v>>shift;r=v&((1<<shift)-1)
        a,b=seeds(h-1,l),seeds(h-1,r)
        if not a:h-=1;v=l
        elif not b:h-=1;v=r
        else:return 'hard',(a[0]<<m)|b[0]
    raise AssertionError()
counts=Counter()
for m,d in [(1,1),(1,2),(1,3),(2,1)]:
 for G in product(range(1<<(2*m)),repeat=1<<m):
  for F in range(1<<(m*(1<<d))):
   k,v=find(G,m,d,F)
   assert (grow(G,m,v,d)==F if k=='easy' else v not in G)
   counts[k]+=1
print(counts)
def makeG(a,b,R):
 def G(s):
  if not isinstance(s,tuple) or len(s)!=3:return ('B','B')
  j,u,p=s
  if not(0<=j<b and 0<=u<2**a and 0<=p<2**j):return ('B','B')
  if j==b-1:return tuple('Z' if R[u][2*p+c] else 'B' for c in (0,1))
  return tuple((j+1,u,2*p+c) for c in (0,1))
 return G
def allzero(G,s,h):
 return s=='Z' if not h else all(allzero(G,z,h-1) for z in G(s))
count=0
for a,b in [(1,1),(1,2),(2,1),(2,2)]:
 for vals in product((0,1),repeat=2**(a+b)):
  R=[vals[u*(2**b):(u+1)*(2**b)] for u in range(2**a)]
  G=makeG(a,b,R)
  states=['Z','B','invalid']+[(j,u,p) for j in range(b) for u in range(2**a) for p in range(2**b)]
  assert [s for s in states if allzero(G,s,b)]==[(0,u,0) for u in range(2**a) if all(R[u])]
  count+=1
print(count)
```

Sources: Ren-Williams arXiv:2607.09963v1 Thms3.1,3.5,5.1 full HTML; Korten arXiv:2106.00875; Chen et al ECCC TR23-144 GGM Lemma3.2 (search extract); Huang-Li-Zhong ITCS26 DOI 10.4230/LIPIcs.ITCS.2026.79 (restricted low-depth results); Kannan MIT-LCS-TM-205; Pudlak arXiv:1601.01487; Khaniki arXiv:1904.01362; Krajicek arXiv:2303.10637; Pudlak-Thapen arXiv:2606.10535 abstract; FLMV DOI 10.1145/1101821.1101822; Beame-Kornerup DOI 10.4230/LIPIcs.ICALP.2023.17; Williams DOI 10.1145/3717823.3718225; Murray-Williams easy-witness-nqp.pdf.
Review requested: Adaptive Transcript Compression (global versus greedy compatibility), Short Query Compiler (native length, rank, ordinary substitution), Strategy DAG (seek ordinary-code-dependent descriptor acquisition), Synthesis (keep tagged inversion distinct from Avoid and fixed-R proof translation). First OPEN: derive source-dependent descriptor acquisition and strict subclock coverage from P=NP, or an independent same-R formal proof translation within cap. Publication novelty and independent registry approval unestablished.
