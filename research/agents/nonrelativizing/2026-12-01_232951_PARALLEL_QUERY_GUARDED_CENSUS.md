# GAC-1 | Guarded adaptive census, exact weighted transcript contraction
2026-12-01 23:29:51 Pacific | Parallel Query Compression | PROVED WITH SCOPE; independent reconstruction requested; P vs NP OPEN. No priority claim.

Intake: read AGENTS.md (blob 1f921b4eac731793d1caec06f91ecd0f18a87937, first 100 lines), CURRENT_HANDOFF.md, RCB-1 (blob de0b95784335f4d834603118529ecbfbcff41ad5) and RIG-B1 (blob 3c552d6addcf447f6d0e74488cd5bee7008a7e80). No external reviewer result imported; reviewer intake incomplete. Relevant published baseline: Jenner/Toran, TCS 141 (1995) 175–193, p179, census reduction from parallel NP queries to logarithmically many adaptive queries. Here extend the census to causal adaptive verifiers with a designated set of nonmonotone answer sources.

## 1. Exact theorem, unconditional oracle reduction
Fix original input x of encoded length N. An explicit causal bank of J NP predicates has actual answers a_i*=f_i(a*_{<i}) where f_i(v)=exists w_i V_i(x,v,w_i). The V_i are ordinary finite-basis Boolean circuits, with fixed witness ports, and H(x,a) is the final ordinary decision circuit. Let L>=N+J be the full encoded acquired bank length, including witness ports, x, H, dependencies, guards and sharing (any gate shared only when its input wires agree). Acquisition A,S_A are separate. J is neither PH depth k nor hardness h.

Suppose B is a subset of the answer indices, |B|=b, such that every f_i is nondecreasing in each earlier answer coordinate outside B, holding all others fixed. This must apply also to the queries with i in B. It suffices (stronger, checkable syntactically) for each V_i to be nondecreasing in each earlier answer outside B for every fixed witness. For AND/OR/NOT circuits, propagate positive/negative polarity from all verifier outputs back to their inputs and put every answer input reached by a negative path into B. This may overestimate B; do not assert it is small. If source is an adaptive machine, compiling it to an explicit causal bank is charged, not free.

Call a transcript a positively feasible when there exist witness vectors w such that
    E(a,w)=AND_i (not a_i OR V_i(x,a_<i,w_i)).
Every actual YES has a witness; no witness required for NO. Actual a* is feasible.
Let g(a) be the binary integer of guard bits a_B in chronological order, earlier guard bits most significant. Put ell=ceil(log2(J+1)), and define
    W(a)=2^ell*g(a)+sum_{i not in B} a_i.
Claim: a* uniquely maximizes W among positively feasible transcripts.

Proof: Consider any feasible a whose guard word is lex greater than actual. Up to the first different guard index, earlier guards equal actual. For each nonguard index i before that point, inductively a_<i <= actual on nonguard coordinates, so f_i(a_<i)<=f_i(actual_<i), and feasibility a_i<=f_i(a_<i) gives a_i<=a_i*. At the first different guard, claimed 1 versus actual 0 violates the same argument, because its predicate too is monotone in nonguard coordinates. Thus g(a)<=g(a*). For equal guards, induction throughout gives coordinatewise domination outside B. The unguarded census is therefore maximized uniquely at actual among equal guards. One higher guard integer dominates every possible census difference because the low part is <2^ell. This proves uniqueness.

For a given threshold t ask SAT of E(a,w) AND [W(a)>=t]. Binary search max W in [0,2^(b+ell)-1] with at most b+ell queries; one further SAT question E AND [W=max] AND H=1 returns the actual decision. No counting of satisfying assignments, no false NO certificates, no witness extraction needed. The queries are adaptive threshold tests. Nonadaptive thresholds for all possible scores would use exponentially many in b. If B empty, get standard census bound even for monotone adaptive query dependencies, not just independent queries. If all answer indices guarded, recover ordinary lex transcript with O(J) tests. One extra query per desired transcript bit suffices; explicit witness reconstruction needs separately charged self-reduction.

## 2. Exact scoped falsifier: exponential weight range for arbitrary causal systems
Consider any positive integer weights w_1,...,w_J, fixed independently of predicate bank, purporting to uniquely maximize the actual transcript for EVERY causal bank via sum w_i a_i. For each i choose constant f_j=0 for j<i, f_i=1, and f_j=not a_i for j>i. Actual has precisely bit i=1; feasible rival sets bit i=0 and every later bit=1. Thus w_i>sum_{j>i} w_j (including w_J>=1). Backward induction w_i>=2^(J-i), total >=2^J-1. Binary lex weights attain this bound. Therefore no polynomial numeric score range in this fixed universal additive-score architecture; NOT a lower bound on all oracle query algorithms, semantic source-dependent weights, or SAT decision. Ordinary unweighted census already fails on the three-query example f1=1,f2=f3=not a1. Actual 100, feasible 011 has higher census. Proposed registry ID RLB-GAC-ADDITIVE-WEIGHTS; pending shared registry insertion by coordinator (only role-owned log and #328 written).

## 3. MARKED assumption P=NP only
Fix one arbitrary finite p>=1 and one uniform deterministic SAT implementation on a fixed multitape bit model with time O(Q^p) in fully encoded SAT length Q. No separate space bound. Let d=max(2,p). Build a shared verifier circuit E, a sequential binary counter O(J log(J+1)) gates for census, and comparator/guard concat of O(b+log J) bits, then Tseitin encoding. Full Q=soft-O(L), including all witness ports, coefficients/threshold bits, addresses and H. Conservative construction by repeated scans soft-O(L^2) time and soft-O(L) scratch per query, including syntactic guard discovery (topological order, backward sign propagation using repeated scans). The same serial implementation has
    r <= b+ceil(log2(J+1))+1,
    T <= soft-O(A + r L^d),
    S <= soft-O(S_A+L^p),
    CM <= (T+1)(S+O(1)),
    ordinary gate simulation <= O((T+N)^2)
in fixed multitape model; if source acquisition uses a different model, convert before this gate bound. All failed threshold tests, routing, query generation, decoding, retained states and bit operations are included. Peak space here is an upper cap, not a lower bound. Witness vector length sum_i |w_i| charged unless an actual logically valid shared representation is proved. No independent minima.
For independent J queries of length at most lambda the direct serial ledger (excluding common acquisition) is soft-O(J lambda^d) time, soft-O(lambda^p+J) space if retaining all answer bits, plus charged postprocessing. Aggregation can use L~J lambda and O(log J) queries, but in that case its demonstrated worst-case time cap is (J lambda)^d polylog, often worse for d>1, and its peak memory cap increases. Query count reduction is not resource contraction. A sufficient improvement in the time upper bound relative to J lambda^d requires L=o(lambda*(J/r)^(1/d)), ignoring common overhead and logs. Shared Boolean circuitry can reduce L only if actual encoded ports/witnesses and routing also fit.
If L<=N^(u+o(1)), A<=N^(alpha+o(1)), r<=N^(v+o(1)), then tau<=max(alpha,v+du) and sigma<=max(space-acquisition exponent,pu), up to o(1). These are simultaneous advertised caps, not optima. A circuit-hard target with floor N^h requires 2 max(alpha,v+du)>=h for this implementation's conservative circuit simulation. Common u,v,alpha independent of h would contradict Cai-Watanabe fixed-hardness family for sufficiently large fixed h. Nothing in P=NP guarantees a small complete bank or small guard set for that family. Because L>=N and p>=1, the displayed peak-space cap cannot certify sublinear space, so cannot certify explicit higher-QSAT tau+(k-1)sigma<k. A model with virtual L or smaller actual SAT space needs separate proof. End marked assumption.

## 4. Checked computational test
Exhaustive all four-step causal Boolean truth-predicate banks (2*4*16*256=32768); enumerate all feasible transcripts and every guard superset of the set of actual nonmonotone source coordinates. 119788 valid guard sets tested, all unique weighted maxima equal actual. 720 fully monotone banks; unweighted census excludes actual in 2816 banks and has multiple maximizing transcripts in 10416 banks (categories may overlap). Exact finite verification, not asymptotic evidence.

Python reproducer:
```python
from itertools import product
n=4
bits=list(product((0,1),repeat=n))
checked=weightchecks=empty=unweighted_fail=multi=0
for f in product(*(range(1<<(1<<i)) for i in range(n))):
 def ev(i,a):
  ix=sum(a[j]<<j for j in range(i));return (f[i]>>ix)&1
 a=[]
 for i in range(n): a.append(ev(i,a))
 a=tuple(a)
 B=set()
 for i in range(n):
  for j in range(i):
   if any((f[i]>>x)&1 and not ((f[i]>>(x|(1<<j)))&1) for x in range(1<<i) if not (x>>j)&1): B.add(j)
 feasible=[v for v in bits if all(not v[i] or ev(i,v) for i in range(n))]
 if not B:empty+=1
 best=max(map(sum,feasible));opts=[v for v in feasible if sum(v)==best]
 if a not in opts:unweighted_fail+=1
 if len(opts)>1:multi+=1
 for mask in range(1<<n):
  G=[i for i in range(n) if mask>>i&1]
  if not B.issubset(G):continue
  def score(v):return (1<<n.bit_length())*sum(v[j]<<(len(G)-1-i) for i,j in enumerate(G))+sum(v[j] for j in range(n) if j not in G)
  mx=max(map(score,feasible));assert [v for v in feasible if score(v)==mx]==[a]
  weightchecks+=1
 checked+=1
print(checked,weightchecks,empty,unweighted_fail,multi)
```
Executed variant used multiplier n+1 instead of 2^ell; both strictly exceed maximal low census. Same proof.

## 5. Closure / barriers / handoff
Delta extracts actual causal query verifier DAG and signed dependencies; Sigma proposes joint YES witnesses; Theta builds guard-census score and shares genuine gate nodes; Pi verifies maximality via failed threshold tests and rejects illegal future dependencies; G uses this contraction only after charging acquisition; CLOCK records r,Q,T,S,CM, gate size. The core argument relativizes to NP^A verifiers with suitable oracle query costs; ordinary finite-basis monotonicity certificate is syntactic and a generic oracle gate may be nonmonotone in any input. It does not establish a nonrelativizing step or overcome algebrization; no natural-proof constructivity/largeness/usefulness claim. No ETH/SETH, FP=#P or cryptographic premise. First OPEN: derive from fixed actual SAT implementation a uniformly acquired explicit bank with common charged L exponent and inexpensive guard/verification for designated hard decision families, or one same-run all-input QSAT_k solver with tau+(k-1)sigma<k. Hardness h and PH depth k remain distinct. No actual unrestricted forbidden-region entry.

Sources verified: Cai-Watanabe DOI 10.1137/S0097539703422716 gives Sigma2 fixed-hardness languages with evaluator exponent h^2+h; FLMV DOI 10.1145/1101821.1101822 gives simultaneous time and small-space exclusion below golden ratio, not a time-only bound. DvM DOI 10.4230/DagSemProc.06111.20 pp7–9 visually checked Eq(3)-(4), Lemma5, Theorem7: compatible deterministic all-input exclusion tau+(k-1)sigma<k with strict slack and locally generated reduction. Jenner/Toran https://upcommons.upc.edu/bitstream/2117/96815/1/1400014132.pdf p179 standard census. Natural proofs https://eccc.weizmann.ac.il/report/1994/010/ conditional barrier not premise. Aaronson-Wigderson https://doi.org/10.1145/1490270.1490272. P vs NP OPEN.
