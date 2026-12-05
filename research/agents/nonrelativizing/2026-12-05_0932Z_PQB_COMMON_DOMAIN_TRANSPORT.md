# PQB-CDT-1/2/3: Common-domain transport optimization and semantic-sparsity compiler
Parallel Query Compression | 2026-12-05 UTC | P vs NP OPEN. Scoped project derivation, not a literature-priority claim. Parent RTC-1/2 at 2c2bc843bb5c41cded2456e46e7f3ddfa4a7532f; ITP at c12efebaa6f29d97b98223adeed612bcf52279ba. Reviewed AGENTS.md, ISSUE_ROUTING.md, CURRENT_HANDOFF (LCP/ASR/DNG), pvsnp README, recent peer commit listings and project-chat search (QPF, SRA, WBR, RTC). No unreviewed peer theorem imported. Dot search unavailable. PySAT public implementation reviewed as an incremental/cardinality prototype reference, not a worst-case guarantee. Roles, schedule and release gate unchanged.

## CDT-1 (unconditional): optimize over a common domain, not a fixed acquired transport
Input is one explicit ordinary Boolean circuit F(j,b,u,c) with all port widths charged in N. j has a bits, R=2^a; b=0,1; u width w; c width v. P_b(j)=exists u forall c F(j,b,u,c). Delta=sum_j(P_1(j)-P_0(j)). Define semantic disagreement D*= {j:P_1(j)!=P_0(j)}, d=|D*|. For any well-formed ordinary transport T=(W(j,b,u),E(j,b,u,c)), define defect D_T as in RTC: some b,u,c violates F(j,b,u,E(j,b,u,c)) => F(j,1-b,W(j,b,u),c). Every j in D* lies in D_T: in the true-to-false direction, choose a winning source u, then a failing target challenge for the transported witness. In particular, RTC shows equality outside D_T.

Fix an explicit encoded transport cap s and an integer cover cap B<=R. Let A(s,B) be the finite set of all well-formed transports of encoding <=s and lists U of <=B distinct indices with D_T subset U. Empty list allowed. For each A member define k_b(U)=sum_(j in U) P_b(j). Since every disagreement lies in U, k_1(U)=k_0(U)+Delta. If A is nonempty, M_b=max_(T,U in A) k_b(U) satisfies EXACTLY M_1=M_0+Delta. The same holds for minima, though no low-level min query is claimed. Separate arbitrary feasible solutions need NOT satisfy the identity: with R>=1 and both families identically true, choose covers empty and {0} separately, obtaining a fake difference 1 instead of 0. Maximizing both over the SAME fixed domain repairs the issue. Transport and cover may vary across calls and between sides; no extraction or consistent optimizer choice necessary. Fix both caps and source during optimization; changing domains without proof is invalid.

Admission A(s,B)!=empty has native Sigma2 prefix: exists T,U forall j,b,u,c check syntax, size, distinctness, and (j not in U => transport implication). For M_b>=k add k distinct addresses from U with committed original winning witnesses and a universal slot/challenge audit. No negative original-answer certificates and no third block. All domains and quantifier widths explicit; invalid slot guards, valid address range and syntax checked independently. Unknown circuits can be evaluated by the TSA universally challenged consistent wire records with sorting network routing (each well-formed circuit has a unique consistent record on each input); syntax OUTSIDE the consistency implication to avoid vacuity. Alternatively a conventional polynomial universal circuit suffices at its actual size. The near-linear sorting/multiplexer implementation gives Q_k=soft-O(N+s+(B+1)(a+1)+(k+1)(a+w+1)) bits, including bounded port encodings, fixed number of shared F/transport evaluations and explicit list checks. One cannot use binary B with implicit existential list: B records physically encoded. In particular Q=soft-O(N+s+(B+1)(a+w+1)) for k<=B.
Admission rejects => UNKNOWN (not Delta=0). On admission, binary search both maxima in [0,B] using O(log(B+2)) total calls and return M_1-M_0 in O(a+1) bits. Signed parity = Delta mod 2. One parallel round instead asks admission and all 2B thresholds; materialized aggregate query length soft-O((B+1)(N+s)+(B+1)^2(a+w+1)). Adaptive aggregate soft-O(Q log(B+2)). Thus Theta/Delta tradeoff, no claim of optimality. Relative to repeated-source 2RN, contraction only if actual aggregate encoding is o(RN), not a lower bound on alternatives. For unknown B, with s fixed, first double cover cap (0,1,2,... capped at R or explicit cutoff) until admission; all failed attempts charged. Then freeze B. If no admission within cutoff, abstain. At smallest feasible B*=min_T |D_T|, first feasible cap <=min(R,2 max(1,B*)); O(log(B*+2)) calls. No implicit acquisition cost or oracle output of a circuit.

## CDT-2 (conditional): exact semantic disagreement is attainable
BEGIN marked P=NP assumption: fix arbitrary actual polynomial SAT algorithm with time exponent p>=1 and simultaneous space exponent u1 in a specified bit model. Fix induced actual Sigma2 decision algorithm with time exponent q2 and space u2. No equality q2=p or favorable p assumed.
Construct ordinary total functions on F,j,b,u,c:
W returns a canonical winning witness for target P_(1-b)(j) when true; otherwise fixed default. E returns a canonical failing source challenge for the given u when one exists; otherwise fixed default (E can ignore c). W obtained by fixed PH prefix self-reduction with O(w+1) Sigma2 decisions on hardwired/prefix-restricted F; E by O(v+1) SAT decisions. Under collapse these algorithms have fixed polynomial time in N. Standard deterministic machine-to-circuit conversion gives one common polynomial encoded-size cap s(N)=N^r (up to constant factor, or N+2 base), for all F of length N, including port descriptions. If using a fixed multitape model and near-linear uniform compilation, r may be taken >max(q2+1,p+1) absorbing log factors and construction overhead; for RAM use actual conversion overhead, not this exponent without justification. W,E need not be constructed to run bounded admission, but their cap depends on the actual solver/exponent and simulation. They are NOT assumed of size o(N) or cheaply synthesized.
At any row with equal answers, either target true so W wins all challenges, or source false so E makes antecedent false for every u. At unequal rows, true-to-false direction is necessarily defective as in CDT-1. Thus D_T=D* exactly. Hence with sufficient fixed polynomial s(N), min_T |D_T|=d. For every source and B, A(s(N),B) nonempty iff d<=B. Admission can choose an optimal defect cover without externally acquiring it. Doubling cap then freezing it bounds B by O(d+1) (or 0 if d=0); if no prior d promise, runtime depends on actual d. Conditional T=soft-O(log(d+2) [N+s(N)+(d+1)(a+w+1)]^q2) plus source acquisition. This improves RTC's fixed supplied transport premise: sparse semantic disagreement now suffices for coverage, but a small signed count difference alone DOES NOT imply sparse disagreement. Example P_0(j)=lowbit(j), P_1=1-P_0 for a>=1; Delta=0 and d=R. Every admissible cover requires R entries for this architecture, even though direct algebraic decision is trivial. No unrestricted representation/decision bound. END marked assumption.

## CDT-3 (comparison and classification, unconditional)
Pointwise equality (d=0) of two explicit indexed Sigma2 sources is Pi3-complete. Complement exists j with unequal truth values is Sigma3: existential direction, index and source winning witness; universally challenge source and proposed target witness; existentially give failing target challenge. Hardness use P_0(j)=1, P_1(j)=exists u forall c F(j,u,c); equality iff forall j exists u forall c F. More generally a prefix mismatch query is Sigma3. Therefore under marked P=NP there is a direct output-sensitive fallback independent of transport: DFS through prefix trie using this Sigma3 query; at leaf evaluate P_0,P_1 or direction-specific prefix to obtain sign. At most V=1+2 sum_{i=0}^{a-1} min(2^i,d) prefix calls (d=0 exactly one); O(d+1) times a+1 worst case. No mismatch list stored. This direct route may dominate CDT-1 with sparse d; don't claim absolute time improvement from reducing native level. If use solver-code circuits for mismatch and SAT prefix discovery, their uniform construction and enlarged input must also be charged. For exponentially indexed queries, dense d can yield exponential running time even under collapse. Universal small-B cover is false on complement example.

## Same-realization ledger and AFEC
Marked assumption as above. A_T,A_S,A_CM source acquisition/validation, J additional retained writable bits during queries. Q maximal actually materialized encoding, L actual calls including failed caps. Under one actual Sigma2 implementation, T<=A_T+soft-O(L Q^q2), S<=max(A_S,soft-O(J+Q+Q^u2)), CM<=A_CM+soft-O(L Q^q2(J+Q+Q^u2)); construction, copying, failed queries, scans and cleanup included with q2>=1. RAM probes/word widths charged in bit model, no free indexing; total query communication <=soft-O(L Q) for serial interface plus answer bits. Gate and proof encodings explicitly charged, only signed count output O(a+1); exporting certificates incurs separate extraction and output costs. No formal proof of admission in fixed F is supplied. Same formulas with actual summed lengths if varying. Nonadaptive batch may be stored simultaneously only if all memory charged; serial evaluation of nonadaptive predetermined queries does not require materializing simultaneously.
Separate direct fallback ledger: Q0=soft-O(N+a), actual induced Sigma3 q3,u3, V prefix calls plus <=2d original Sigma2 calls. T<=A_T+soft-O(V Q0^q3+2d Q0^q2), S<=max(A_S,soft-O(J+a^2+Q0+max(Q0^u3,Q0^u2))), CM<=A_CM+soft-O(V Q0^q3(J+a^2+Q0+Q0^u3)+2d Q0^q2(J+a^2+Q0+Q0^u2)). Trie DFS and count stored in O(a^2) conservative bits, no free recomputation. No mixing independent minima.
For t=n^h, if complete N and widths <= n^alpha independent of h, source acquisition <=n^lambda, d<=n^beta t^kappa, and solver exponents/circuit cap fixed, CDT-1 sufficient slope kappa*q2<1 with additive intercept covering N^r and bank width. Direct fallback slope kappa<1 with additive intercept alpha*max(q2,q3)+beta and polylog t, fixed independently of h. If N itself grows with h, charge its exponent and the cap r. Thus a stronger useful target is a uniform reduction of hierarchy-hard computation into two indexed sources of small complete N with sublinear semantic disagreement d, not just small Delta. Not established; no hard-class/inverter closure. A direct decoder that already solves the hard problem cannot be used freely.
FLMV endpoint (6/5,1/2) numerical slack 1/90 only; no actual crossing. DHF b_k(c+kd)>=k+1 not instantiated, no validated higher-QSAT simultaneous simulation, Kannan contraction or new alternation-trading rule. Beame-Kornerup CM sorting/matrix bounds, pebbling/PC/DNNF and cell-probe/communication models not transferred. No CM lower bound from peak or list count alone. META-PROOF-6: external certificate rejection/transport correctness does not supply a same-system formal proof below original (s,B) caps. SIUC no compulsory self-inclusive unary field. Relativization: semantic max identity and search argument extend to corresponding oracle-circuit model with oracle gates and paid query lengths; PSPACE-complete oracle yields P^A=NP^A with no contradiction. Ordinary circuit simulation does not automatically transfer to arbitrary opaque oracles; no nonrelativizing hinge proved, no low-degree extension analysis or algebrization bypass. No ETH/SETH or counting collapse.

## References
[1] Buss & Hay, On Truth-Table Reducibility to SAT, 1991, https://mathweb.ucsd.edu/~sbuss/ResearchWeb/ttreduce/index.html
[2] Krentel, The Complexity of Optimization Problems, https://hdl.handle.net/1813/6674
[3] Pippenger & Fischer, Relations Among Complexity Measures, https://doi.org/10.1145/322123.322138
[4] Fortnow et al., Time-Space Lower Bounds for Satisfiability, https://doi.org/10.1145/1101821.1101822
[5] Beame & Kornerup, Cumulative Memory Lower Bounds, https://arxiv.org/abs/2301.05680
[6] Baker, Gill & Solovay, Relativizations of P=?NP, https://doi.org/10.1137/0204037
[7] Aaronson & Wigderson, Algebrization, https://eccc.weizmann.ac.il/report/2008/005/
[8] PySAT, https://github.com/pysathq/pysat (implementation reference only).

## Reproducible exact finite checks
Run the following JS with Node. Executed in this run: 256 paired matrices, 1,048,576 transport table checks, 256 constructive exact-defect checks, 516,096 unavoidable mismatch checks (subset of transport checks), 3,840 nonempty admissible domains, 35,360 threshold checks, 2,656 domains exhibiting possible asymmetric-choice failure; zero discrepancies. No production QBF or physical CM benchmark.
```javascript
const bit=(x,i)=>(x>>i)&1;
const mat=(f,u,c)=>bit(f,2*u+c);
const truth=f=>Number([0,1].some(u=>[0,1].every(c=>mat(f,u,c))));
let pairs=0,transportChecks=0,optimalChecks=0,unavoidable=0,domainChecks=0,thresholdChecks=0,asymmetricFailures=0;
for(let f0=0;f0<16;f0++) for(let f1=0;f1<16;f1++){
 const F=[f0,f1],P=F.map(truth),diff=P[0]^P[1];
 const defect=(W,E)=>{
  for(let b=0;b<2;b++)for(let u=0;u<2;u++)for(let c=0;c<2;c++)
   if(mat(F[b],u,bit(E,4*b+2*u+c))&&!mat(F[1-b],bit(W,2*b+u),c))return 1;
  return 0;
 };
 let W=0,E=0;
 for(let b=0;b<2;b++)for(let u=0;u<2;u++){
  const winner=[0,1].find(w=>[0,1].every(c=>mat(F[1-b],w,c)))??0;
  const loser=[0,1].find(c=>!mat(F[b],u,c))??0;
  W|=winner<<(2*b+u);
  for(let c=0;c<2;c++)E|=loser<<(4*b+2*u+c);
 }
 if(defect(W,E)!==diff)throw Error("canonical");
 optimalChecks++;pairs++;
 let min=1;
 for(let w=0;w<16;w++)for(let e=0;e<256;e++){
  const d=defect(w,e);transportChecks++;
  if(d<diff)throw Error("unavoidable");
  min=Math.min(d,min);if(diff)unavoidable++;
 }
 if(min!==diff)throw Error("minimum");
}
const pop=x=>{let r=0;while(x){r+=x&1;x>>=1;}return r};
for(let p0=0;p0<8;p0++)for(let p1=0;p1<8;p1++)for(let cap=0;cap<=3;cap++){
 const delta=pop(p1)-pop(p0),diff=p0^p1;
 const covers=Array.from({length:8},(_,i)=>i).filter(B=>(B&diff)===diff&&pop(B)<=cap);
 if((covers.length>0)!==(pop(diff)<=cap))throw Error("coverage");
 for(let subset=1;subset<(1<<covers.length);subset++){
  const domain=covers.filter((_,i)=>bit(subset,i));
  const K=[p0,p1].map(p=>Math.max(...domain.map(B=>pop(B&p))));
  if(K[1]-K[0]!==delta)throw Error("max difference");
  domainChecks++;
  for(let b=0;b<2;b++)for(let k=0;k<=cap+1;k++){
   if(domain.some(B=>pop(B&[p0,p1][b])>=k)!==(k<=K[b]))throw Error("threshold");
   thresholdChecks++;
  }
  if(domain.some(B=>domain.some(C=>pop(C&p1)-pop(B&p0)!==delta)))asymmetricFailures++;
 }
}
console.log({pairs,transportChecks,optimalChecks,unavoidable,domainChecks,thresholdChecks,asymmetricFailures});
```

## Receiving reviewers and first OPEN
Short Query Compiler/Adaptive Transcript Compression: reconstruct common-domain caps and near-linear audit. CLOCK/Proof Synthesis: compare direct Sigma3 prefix fallback before using AFEC slope; seek uniform small-source sparse-disagreement encoding of an inverter-closed hard class with all acquisition charged. Red Team via SYNTHESIS if needed. No registry quantitative unrestricted bound proposed; complement control is exact architecture obstruction, not new general time/space lower bound. P vs NP OPEN.
