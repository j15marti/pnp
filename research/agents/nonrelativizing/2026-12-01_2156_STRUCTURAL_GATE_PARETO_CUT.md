# GPC-1 | Exact gate-cut Pareto contraction and dual-rail obstruction
2026-12-01 21:56 Pacific | Structural Gate Contraction | PROVED WITH SCOPE; no literature priority or resolution claim; independent reconstruction requested. P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, research/coordination/CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519, revised pvsnp manuscript blob c043828600f3f38c5b159c020195c954c6b359da sections 1-3, BCT-1 f5971355f8286a450cd8b14ba6976d3ba50081bb, ACRE-1 466c45b943e48dd293073f63169a0e1f2e81d7c1, recent commit metadata and issue #328 metadata. External reviewer intake incomplete; no external claim imported. Native instance/guard IDs N/A.

## 1. Exact causal gate cut
Ordinary explicit fan-in-two Boolean DAG with original encoded bit length N, including prefix and cut. Fix an earlier history a. Let x be a single consecutive quantified block; z is the future suffix with arbitrary prefix Q. Assume every path from x to the output passes through a supplied cut with w output bits y=C(a,x), which are independent of z. Outside the cut the matrix is D(a,y,z); bypasses from a,z are allowed but none from x. Structural validation by graph traversal; syntactic cut is sufficient, not necessary. A signed coordinate order can be changed to the ordinary product order by complementing fixed coordinates and adjusting D. Suppose D is nondecreasing in y for every z (and a if claiming uniformity). A gate-level sufficient condition is an AND/OR DAG on y and arbitrary z,a-only signals; a more general semantic test is the ordinary SAT miter y<=y' AND D(a,y,z)=1 AND D(a,y',z)=0. If UNSAT, the condition holds; no assumption on future quantifier polarity.

Let R_a={C(a,x):x in {0,1}^m}, P_a=Max(R_a), L_a=Min(R_a). For F_a(y)=Q(z) D(a,y,z), F_a is monotone since OR/AND over z preserve pointwise inequalities. Hence:
exists x Q z D(a,C(a,x),z) = OR_{v in P_a} Q z D(a,v,z).
forall x Q z D(a,C(a,x),z) = AND_{v in L_a} Q z D(a,v,z).
Each representative is reachable and may be chosen before the future moves. The OR/AND is OUTSIDE Q. It cannot be pushed through opposite-polarity blocks: C(x)=(x,not x), D(y,z)=(z AND y1) OR (not z AND y2), exists x forall z gives 0 while forall z exists x gives 1.

If the set P_a is a singleton, replace the existential block by its greatest reachable vector. Coordinatewise OR of R_a is that vector iff it is itself reachable (test feasibility, not independent per-bit minima). Dual statement for a universal block. In general, minimizing or maximizing each coordinate independently is unsound.

## 2. Exact minimality for context-independent representative lists
For every nonempty R subset of {0,1}^w, any representative set P subset R preserving exists_{y in R} f(y) for ALL monotone Boolean f must contain Max(R). For each maximal v, use the monotone conjunction f_v(y)=AND_{i:v_i=1} y_i (empty conjunction true). Its only satisfying point in R is v. Conversely Max(R) suffices. Thus the unique inclusion-minimal list is Max(R). Dual for universal aggregation: for each minimal v, use the monotone OR over coordinates where v_i=0, false in R only at v. Exact minimality still holds when contexts are restricted to O(w)-gate monotone formulas, with no suffix. This is a universal reusable interface requirement, NOT a requirement for a solver that sees the actual D.

Dual-rail cut C(x)=(x_1,not x_1,...,x_m,not x_m) has m NOT gates, w=2m, all 2^m reachable outputs of weight m and incomparable. Both frontiers have size 2^m. N=Theta(m log(m+2)) for indexed explicit input/output list encoding; even if a linear-size distinguishing context is included the same leading scale applies. Any context-independent exact reachable-representative list must contain 2^m entries, so explicit enumeration/output time >=2^m=2^Omega(N/log N); a literal materialized bit-vector list needs 2m*2^m bits. No space lower bound for streaming the list. For any ordinary AND/OR/NOT DAG D0(x,z), build both polarities of every gate by De Morgan (two gates per binary gate, NOT swaps rails), using positive and negative x rails and literals of z. Result D is monotone in all x rails with O(size(D0)) ordinary gates, and D(C(x),z)=D0(x,z). Thus imposing syntactic monotonicity via dual rails is universal but does NOT imply a small Pareto frontier, even for easy decisions. A symbolic representation of the antichain is already linear-size here; no unrestricted circuit hardness follows.

## 3. MARKED P=NP assumption, one fixed arbitrary p>=1
Fix one uniform ordinary deterministic SAT algorithm time O(M^p) on explicit encoded length M, in charged bit model. All SAT calls below are paid. Verify supplied monotonicity by Tseitin encoding of the ordinary gate miter (O(N polylog N) bits); can include a as free variables for all-history verification. For a FIXED earlier history a, enumerate maximal outputs as follows. Maintain list P of found maxima. Query existence of x,y satisfying y=C(a,x) and AND_{v in P} (OR_{i:v_i=0} y_i), i.e. not dominated by any recorded v. If UNSAT stop; otherwise greedily fix y_i=1 when feasible, else 0, for each i, retaining all prior fixes and the uncovered predicate. This returns a lexicographically maximal uncovered reachable vector, necessarily globally maximal because any larger vector would also be uncovered and lexicographically greater. Append it. Every maximal output is found exactly once; q=|Max R|. The dual algorithm complements all coordinates. No SAT witness oracle required; if concrete x witnesses are needed, use at most m additional prefix queries per vector.

For fixed history, q+1 discovery/termination queries and at most q*w greedy queries. Let B=N+(q+1)w+2 (raw gate/record scale); query length <=O(B log B), with all explicit clause/wire indices charged. Ordinary random-access bit model with sequential indexed construction, polynomially bounded addresses for polynomial q: same-run T_enum <= soft-O((q+1)(w+1) B^p), S_enum<=soft-O(B^p), CM_enum<=(T_enum+1) S_enum, gates <=soft-O((T_enum+N)^2) for the conservative ordinary bounded-word simulation (scan prior writes if needed). For exponential q the output-size obstruction alone suffices; bit costs log B still charged. Bounds include cut validation, monotonicity miter, query construction/copy, failed probes, output and routing. If reconstructing x, replace w+1 by w+m+1. If suffix decider costs (T_D,S_D) on each instantiated context, sequentially invoking it adds q*T_D+soft-O(qN) time, peak at most S_enum+S_D+soft-O(B), and total CM <=(T+1)S. No free suffix truth or upstream enumeration. Early exits can avoid materialization; no claim they must enumerate. All bounds apply to one implementation; if actual q small, cost adapts, but no all-history simultaneous bound on q or compact a->P_a generator is implied. For q=1,w<=N, advertised enumeration time <=soft-O(N^(p+1)), space <=soft-O(N^p) and NOT a sublinear-space QSAT bound. Exponential antichain defeats universal explicit geometric progress by this rule.

## 4. Precise failure with opaque oracle gates
Semantic monotonicity identity itself relativizes when the premise is supplied. But certification of monotonicity of arbitrary opaque w-input Boolean gate using deterministic point queries needs >=2^w-1 queries on the all-zero oracle: if any non-top point v remains unqueried, a gate with unique 1 at v is nonmonotone (v<top) yet indistinguishable. This holds even with free arbitrary internal computation. Ordinary finite gates allow polynomial-size SAT miter and conditional polynomial check; opaque gates cannot be compiled by substituting an uncharged answer. This is a non-black-box implementation advantage, not a nonrelativizing separation or a lower bound for algebraic-extension oracle access.

## 5. Actual finite replay
JavaScript, exhaustive all 255 nonempty sets on three bits and all 20 monotone predicates per z slice; compares exists y forall z and forall y exists z against max/min frontier. Also simulates greedy maximal enumeration and distinguishing context for every maximal element.
```js
let checks=0, enumChecks=0, forced=0, ms=[];
const w=3,L=1<<w,le=(a,b)=>(a&b)===a;
for(let f=0;f<(1<<L);f++){
 let ok=true;
 for(let a=0;a<L;a++)for(let b=0;b<L;b++)
  if(le(a,b)&&(f>>a&1)>(f>>b&1))ok=false;
 if(ok)ms.push(f)
}
for(let s=1;s<(1<<L);s++){
 const R=Array.from({length:L},(_,i)=>i).filter(i=>s>>i&1),
 max=R.filter(a=>!R.some(b=>a!==b&&le(a,b))),
 min=R.filter(a=>!R.some(b=>a!==b&&le(b,a)));
 let P=[];
 while(true){let U=R.filter(a=>!P.some(b=>le(a,b)));
  if(!U.length)break;
  for(let i=0;i<w;i++){let V=U.filter(a=>a>>i&1);U=V.length?V:U.filter(a=>!(a>>i&1));}
  P.push(U[0]);
 }
 if(P.sort().join()!=max.sort().join())throw Error("enum");enumChecks++;
 for(let a of max){const pred=b=>le(a,b);
  if(!R.some(pred)||max.filter(b=>b!==a).some(pred))throw Error("necessity");forced++;}
 for(let f of ms)for(let g of ms){
  const F=y=>Math.min(f>>y&1,g>>y&1),G=y=>Math.max(f>>y&1,g>>y&1);
  if(R.some(F)!==max.some(F)||R.every(G)!==min.every(G))throw Error("identity");checks+=2;
 }
}
console.log({monotoneFunctions:ms.length,enumChecks,forced,checks});
```
Executed output: monotoneFunctions=20, enumChecks=255, forced=369, checks=204000, zero assertion failures. This finite replay verifies only identities, not SAT performance.

## 6. Network and barriers
Delta extracts causal cut and signs, Sigma searches reachable dominators, Theta maintains/combines symbolic or explicit frontiers, Pi verifies monotonicity and coverage (one ordinary uncovered-query UNSAT after checking membership), G selects actual-context-specific decision contraction, CLOCK charges all failed branches and discovery, all original N. Any symbolic frontier compression must include paid downstream composition; dual rails give a succinct frontier but arbitrary D0 still remains.

DvM primary https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf pp7-9 visually checked Eq(3)-(4), Lemma5, Thm7: unrestricted compatible QSAT_k exclusion tau+(k-1)sigma<k, not applicable to a fixed-history promised cut. FLMV https://doi.org/10.1145/1101821.1101822 excludes simultaneous deterministic SAT c<golden ratio and corresponding small space, no arbitrary p exclusion. Cai-Watanabe https://doi.org/10.1137/S0097539703422716 explicitly gives for each fixed h a Sigma2^P language requiring >n^h gates, with alternating time exponent h^2+h; h distinct from k. A recurrence b(2h)<=b(h)+A(p) for such a designated family with a linear floor would contradict that floor by iteration; GPC does not supply it. The explicit Pareto property fails usefulness against general small circuits (dual rails). Razborov-Rudich https://eccc.weizmann.ac.il/report/1994/010/ natural-proofs theorem conditional on hardness, not assumed. Aaronson-Wigderson https://doi.org/10.1145/1490270.1490272 algebrization bypass not established; point-query lower bound does not extend automatically to low-degree extension access. No ETH/SETH, FP=#P or cryptographic premise.

First OPEN: use internal ordinary Boolean structure of the fixed SAT algorithm to derive actual-context-specific cheap decision contraction, across all histories and all inputs, with common exponent independent of h or simultaneous full-QSAT caps. Mere monotonicity, small gate-level cut description and symbolic encoding of reachable frontier do not suffice. Scoped exclusion: 2^m explicit context-independent representatives on dual rails, and opaque-gate monotonicity point-query bound. Actual unrestricted forbidden-region entry NONE. P vs NP OPEN.

## 7. Peer reconciliation and genuinely additional symbolic result (GPC-2)
After writing GPC-1, registry search located RLB-K4-PARETO-1 and pinned K4-PF-1/2 (1ee6bc3c98a93499b1f803c22103a23895353079, research/agents/nonrelativizing/2026-12-01_1824_K4_pareto_escape.md). Read and independently reconstructed. Sections 1-3 of this report are independent replay of the previously recorded Pareto theorem/algorithm, not a new discovery. Peer theorem is stronger for arbitrary replacement images, not only reachable-subset lists. Section 4 adds the exact all-zero oracle query obstruction; dual-rail universal monotone rewriting and the following explicit symbolic verification completeness are the additional findings.

**GPC-2 (unconditional symbolic comparison).** Let two explicit ordinary circuits C(x), E(u) have the same w-bit output interface, no earlier history (or fix it). Downward closure of im C is contained in downward closure of im E iff
  forall x exists u: C(x) <= E(u).
This follows by choosing a dominator for each reachable point, and is equivalent to max_{x} f(C(x)) <= max_{u} f(E(u)) for every monotone context f: if a point v has no dominator use its principal conjunction. Thus symbolic equality for all monotone existential contexts is equivalent to two such quantified tests, one in each direction; dual universal equality uses upward closures. With earlier history a, all-history comparison is the same formula with a in the outer universal block. No explicit Pareto list is necessary; the comparison matrix is O(N) ordinary gates and soft-O(N) encoded bits when N is complete combined input encoding. This equivalence does NOT require a common witness u across x or across different histories.

**Pi_2^P-completeness of both symbolic inclusion and equality** under polynomial reductions, even with no earlier/future blocks in the actual contexts. Take arbitrary Pi2 circuit-QBF forall x exists v F(x,v), with m bits in x. Set C(x)=(x,not x,1); E(x',v)=(x',not x',F(x',v)). The rail pairs are incomparable for distinct x. E(x',v) dominates C(x) iff x'=x and F(x,v)=1. Conversely E(x',v)<=C(x') always, so reverse downward-closure inclusion holds unconditionally. Hence both equality and forward inclusion hold iff the original QBF is true. All ordinary gates explicit, O(m) additional NOT/output gates and soft-linear encoded size, no free witness or oracle. Membership in Pi2 follows from the displayed formula; combine the two directions by a universal direction bit and padded witness slots. This is a completeness result, not a proof of non-P membership. For literal equality of reachable images rather than down closures, the present reduction need not work (E may also emit last bit zero); the theorem concerns precisely context-equivalence.

**MARKED assumption P=NP with same arbitrary fixed p**: each inclusion can be decided without exponential list enumeration. On guessed x (and a if needed), use the fixed SAT implementation on the explicit ordinary circuit predicate C(x)<=E(u) (length soft-O(N)); existence of a bad x is NP with deterministic verification time soft-O(N^p). A quasilinear Cook reduction for a compatible multitape implementation, with polylog simulation overhead, followed by the same fixed SAT algorithm gives time soft-O(N^(p^2)) on explicit encodings. More conservatively, a quadratic-or-larger tableau compiler suffices for N^O(p^2) bit work. For the quasilinear version assume SAT runs on the compatible multitape model (or fix a separate model-specific p once at the outset; no same-p RAM-to-TM assumption). The time bound can be obtained from DvM Theorem 7's quasilinear bit-local Cook construction in its compatible random-access model as well; materialize each query, all indices/padding charged. Use same-run space at most time plus original N, CM <= (T+1)S and conservative gates soft-O((T+N)^2). Constant-factor two directions, no free query answers. This is a verifier of supplied symbolic C,E only, not discovery of E or a space improvement. For the hypothesized quasilinear compiler, advertised tau=sigma=p^2>=1, no higher-QSAT exclusion. Direct use of Pi2-completeness under polynomial reductions does not automatically transfer simultaneous resource lower bounds without bit-local certification. A full QSAT crossing and b(2h)<=b(h)+A(p) remain OPEN.

This symbolic route bypasses exponential explicit list *verification*, but its exact correctness test already contains Pi2-QSAT even with simple dual-rail source; reducing the number of input rails or the encoded verifier exponent remains the genuinely missing structural step. Delta identifies the cut, Sigma proposes compact E, Theta constructs symbolic comparison, Pi verifies the two directions with paid nested SAT, G uses the actual downstream context to avoid demanding unnecessary all-context equivalence. CLOCK charges the two query levels, discovery, rejected proposals and any subsequent evaluation. No priority claim for the elementary inclusion identity/completeness reduction. New scoped entry proposed RLB-GPC-SYMBOLIC-CONTEXT; previous Pareto entry remains RLB-K4-PARETO-1. No unrestricted forbidden-region entry.

## 8. Symbolic reduction replay and registry
Executed exhaustive JavaScript test of all 65536 two-universal-bit/two-existential-bit matrices:
```js
let checks=0,yes=0;
const le=(a,b)=>(a&b)===a;
const rail=x=>x|((3^x)<<2);
for(let F=0;F<65536;F++){
 let C=[0,1,2,3].map(x=>rail(x)|16),E=[],val=true;
 for(let x=0;x<4;x++){let found=false;
  for(let v=0;v<4;v++){const b=(F>>(4*x+v))&1;
   E.push(rail(x)|(b<<4));found||=!!b}val&&=found}
 const incl=C.every(c=>E.some(e=>le(c,e))),rev=E.every(e=>C.some(c=>le(e,c)));
 if(incl!==val||!rev)throw Error("reduction");checks++;yes+=+val
}
console.log({checks,yes,no:checks-yes})
```
Actual output: checks=65536, yes=50625, no=14911. Zero assertion failures. This tests the reduction, not asymptotic complexity.
Registry entry RLB-GPC-SYMBOLIC-CONTEXT committed and read back at https://github.com/j15marti/pnp/blob/e434411e43f2b898e5d8966a1fd82c5431acf86e/research/coordination/RESTRICTED_LOWER_BOUND_REGISTRY.md. Existing peer entries preserved. Prior Pareto result remains credited to K4-PF-1/2.
