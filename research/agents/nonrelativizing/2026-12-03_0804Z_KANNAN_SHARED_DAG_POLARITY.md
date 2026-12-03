# SDP-1 | Shared-DAG polarity audit and robust negative certificate complexity
2026-12-03 08:04 UTC | Kannan Exponent Squeeze | PROJECT PROVED WITH SCOPE; independent reconstruction pending. P versus NP OPEN. Native EB IDs N/A.

## 1. Shared Boolean DAG contract and batched verification
Fix source quantifier depth k>=1, original encoded succinct generator length N and expanded indexed QSAT_k length X. Use DvM random-access bit model, polarity-correct terminal CNF/DNF and the PTS-1 bit-local transfer (pinned report 170cb891c2b086baee1c6442ae1cdc04c995006a). Controller is a uniform deterministic machine with SAT-root query interface. On every clocked guessed execution it constructs an ordinary Boolean DAG, append-only, with explicit input ports and designated immutable query roots D_i(w); each query is semantically SAT iff some assignment w to the common input bank makes D_i(w)=1. Child queries are not arbitrary implicit QBFs. Different query variables can be renamed or padded; all adapters and ports are charged. Earlier roots cannot change meaning as DAG grows. Previously committed root answers must be reused consistently. Each query invocation, all controller work, acquisition, failed paths, and routing cost C; complete DAG description length R includes roots, gate/wire/port indices and constants. No uncharged query extraction or advice. The DAG can be constructed adaptively from guessed answers; validate its syntax and immutability during replay. The controller's true oracle execution is exact. For each false source instance assume its true rejecting execution has a cover of all positive roots by at most t common assignments: for each positive root at least one of these assignments makes it true. No such cover bound on accepting instances needed. For soundness all false root guesses must be checked; optional omissions require a separate rejection-soundness theorem and are not used here. A singleton assignment per positive root always exists, but t may be large.

**Lemma (batched polarity verification):** In one guessed rejecting execution, guess t assignments and a group index for each positive root, evaluate the whole DAG on each assignment, check all assigned roots. All positive labels are valid iff such a cover exists for some t (without a bounded-t completeness guarantee). Group labels can be guessed and checked with O(R log(R+2)) bits; if t>number of positive roots truncate. For negative roots, all are unsatisfiable iff the ordinary circuit H(w)=OR_{i labelled negative} D_i(w) is unsatisfiable. H adds O(R) bits up to polylogs. No requirement of a common falsifying witness; the universal quantification is essential. Variable names may be shared across disjuncts because existential quantification distributes over OR. Tseitin encode the entire shared DAG once, not once per negative root. The encoding length is soft-O(R). Empty negative set is handled by H=0. Query semantics must be defined by this actual DAG, or a verified adapter from an external formula is charged.

For k>=2: existentially guess the rejecting transcript, positive cover and group map; universally choose a single w, require H(w)=0. Deterministic per-branch checking time soft-O(N+C+R(t+1)). All fake branches clocked. First incorrect answer on a forged transcript violates the checked root label; hence rejecting certificates exist exactly on false source instances. This is a Sigma_2 time decider for falsity and Pi_2 for truth, padded to Pi_k. Thus if C<=poly(N)X^rho, R<=poly(N)X^mu, t<=poly(N)X^chi with uniform overhead exponents across expansion scales, necessarily max(rho,mu+chi)>=1. Exponents nonnegative. This is an unconditional architectural exclusion.

For k=1 only, MARKED assumption P=NP: fix one actual uniform SAT implementation running O(Q^p) on explicit CNF encoded length Q, p>=1 in the matched bit model, before choosing q,h. Pay one SAT run on Tseitin(H); it must return false. Then the rejection verifier is nondeterministic with time soft-O(N+C+R(t+1)+R^p). Necessarily max(rho,mu+chi,p*mu)>=1. END marked assumption. For fixed slice X<=N^q, q>1, if C,R,t caps are N^(c,r,a+o(1)) respectively, the corresponding floors are max(c,r+a)>=q for k>=2 and max(c,r+a,p*r)>=q for k=1 under the marked premise. No common exponent across all NP languages inferred.

Proof of floor: use DvM Lemma 5 and Theorem 7 proof (pp.7-9), with the bit-local source compiler as in PTS-1. For any fixed source machine in Sigma_kTIME[n^b], choose b between max(1, charged slice exponent) and q, and encode the ordinary local formula template for the n^b time computation with input x pinned. Generator N=n polylog(n) includes source bits; unroll the polylog-time index algorithm and explicit n-bit read multiplexers, emit in n polylog(n) time; expansion X=n^b polylog(n)<=N^q eventually. The verified complement simulator would put Sigma_kTIME[n^b] inside Pi_kTIME[n^(max(1,charged exponent)+o(1))], contrary to diagonalization. For global floors choose sufficiently large fixed q to absorb fixed polynomial-in-N overhead. Same execution space is at most the charged time plus original input; CM<=(T+1)(S+1), no favorable peak space or independent minima claimed. Nondeterministic/alternating verifier is not an ordinary deterministic gate bound; negative audit uses actual paid SAT only in the marked case.

This improves the prior explicit query-bank contract: V can be much larger than R (e.g. many roots sharing a long common subcircuit). The number of shared-witness groups t, not number of positive roots, multiplies R. However if roots are equality tests w=i for all m-bit words i, all 2^m roots are satisfiable, and t=2^m is necessary even though ordinary gates may be shared. This is a representation/cover obstruction, not an unrestricted lower bound. An all-negative bank needs no positive cover. Shared DAG acquisition, input-port remapping, output labels, and root semantics cannot be free.

## 2. Robust audit selection is itself a quantified problem
Independent complementary result for explicit finite immutable query banks. Fix a total Boolean controller output F(z) on a vector z of independent bank response bits; adaptive controllers are included only if a total ordinary circuit F for all consistent reply assignments is explicitly supplied/charged. Actual rejecting response a satisfies F(a)=0. Let P be its positive coordinates, Z its negative coordinates. Verify all positives. A subset A of Z is a robust negative audit if F(z)=0 on every vector extending z_P=1 and z_A=0. This is stronger than actual SAT-semantic rejection soundness; no assertion that every correct controller needs such robustness.

For each accepting z with z_P=1 define E(z)={i in Z:z_i=1}. Then A is robust iff it hits every E(z). Proof: a missed E gives a consistent accepting completion, and conversely. With nonnegative audit weights w_i the exact minimum robust cost is the weighted transversal number. A feasible fractional packing y_E>=0, sum_{E containing i} y_E<=w_i gives lower bound sum_E y_E by summing constraints over a transversal. This is not necessarily tight.

For monotone F (syntactic AND/OR suffices), robustness is equivalent to F(1 outside A,0 on A)=0. Thus candidate verification is ordinary circuit evaluation, and minimum cardinality robust audit decision is NP-complete even for monotone 2-DNF: take F=OR_{uv in edges}(z_u AND z_v), actual a=0; A is precisely a vertex cover. For nonmonotone arbitrary ordinary circuits, the decision problem exists A with |A|<=B is Sigma_2^P-complete even when a=0 and F(0)=0. Membership follows from exists A forall z. Hardness reduction from exists x forall y phi(x,y), n=|x|>=1. Create two negative ports u_i,v_i per existential bit and one port per universal bit. Define
F(u,v,y)= OR_i(u_i AND v_i) OR [(AND_i(u_i XOR v_i)) AND NOT phi(v,y)].
Use actual all-zero vector and budget B=n. Any robust audit must include at least one port per pair (otherwise set that pair both 1, regardless of all other pins). Therefore exactly one per pair is audited and no universal port is pinned. On completions with exactly one 1 per pair the surviving v bits are fixed to one chosen x; other completions have neither accepting term, since both-1 is forbidden and the second term requires exact-one. Robustness iff forall y phi(x,y). Conversely choose pins according to a winning x. Reduction polynomial; no SAT oracle complexity needed to establish representation hardness. This is the classical shortest sufficient reason/implicant phenomenon specialized to negative audit selection; do not claim literature novelty (Umans FOCS 1998, DOI 10.1109/SFCS.1998.743506).

A further falsifier of fractional/disjoint cut completeness: F(z)=[sum z_i>=t] on m negative ports, actual 0, t=ceil(m/2). Has a compact ordinary counter/comparator circuit. Minimal accepting supports are all t-subsets. Integral robust audit m-t+1, whereas fractional cover/packing optimum m/t (uniform cover 1/t and uniform packing 1/binom(m-1,t-1); total m/t), disjoint packing floor(m/t). Thus linear integral cost vs constant fractional lower bound. The ratio is Omega(m), not a time lower bound. With actual semantic implications among query answers (e.g. F_i includes all clauses of F_j, so SAT(F_i) implies SAT(F_j)) a single negative proof for j may establish many negatives; independence-robust audit bounds then do not transfer. A positive escape is to verify these ordinary inclusion implications and use a minimal negative antecedent set with all downstream negatives justified, charging discovery and proof checks. Do not assume arbitrary semantic implication can be verified cheaply.

## 3. Tests (executed JS; all discrepancies zero)
Two independently executed finite checkers (embedded below): 4,096 banks of 3 roots on 4 assignments; 32,768 negative batching checks; 131,072 bounded cover checks. Second checker 1,024 rejecting 3-bit truth tables/vectors; 3,456 audit/hitting equivalences; 357 monotone maximum-completion checks; 272 quantified reduction instances, 4,160 candidate audit masks; 55 threshold sizes. These test finite semantics, not lower bound asymptotics or universal admission.

```js
let banks=0,groupChecks=0,batchChecks=0,discrepancies=0;
for(let bank=0;bank<4096;bank++){
 const roots=[bank&15,(bank>>4)&15,(bank>>8)&15];
 const actual=roots.reduce((a,r,i)=>a|((r!==0?1:0)<<i),0);banks++;
 for(let guessed=0;guessed<8;guessed++){
  const neg=roots.reduce((a,r,i)=>a|((guessed>>i)&1?0:r),0);
  const batch=neg===0,separate=roots.every((r,i)=>((guessed>>i)&1)||r===0);
  batchChecks++;if(batch!==separate)discrepancies++;
  for(let t=0;t<=3;t++){
   let covered=false;for(let W=0;W<16;W++){
    let k=0;for(let x=W;x;x>>=1)k+=x&1;if(k>t)continue;
    if(roots.every((r,i)=>!((guessed>>i)&1)||(r&W))){covered=true;break}
   }
   let direct=true;for(let i=0;i<3;i++)if((guessed>>i)&1&&!roots[i])direct=false;
   groupChecks++;if(covered&&!direct||t===3&&covered!==direct||batch&&covered&&guessed!==actual||t===3&&batch&&covered!==(guessed===actual))discrepancies++;
  }
 }
}
console.log({banks,batchChecks,groupChecks,discrepancies});
if(discrepancies)throw Error("batch");
const pc=x=>{let s=0;while(x){s+=x&1;x>>>=1}return s};
let rejecting=0,audits=0,mono=0,checks=0,reductions=0,thresholds=0;
for(let f=0;f<256;f++){
 const F=z=>(f>>z)&1;let monotone=true;
 for(let a=0;a<8;a++)for(let b=0;b<8;b++)if((a&b)===a&&F(a)>F(b))monotone=false;
 for(let a=0;a<8;a++)if(!F(a)){
  rejecting++;const Z=7^a;
  const edges=Array.from({length:8},(_,z)=>z).filter(z=>(z&a)===a&&F(z)).map(z=>z&Z);
  for(let A=0;A<8;A++)if((A&Z)===A){
   audits++;let robust=true;for(let z=0;z<8;z++)if((z&a)===a&&!(z&A)&&F(z))robust=false;
   if(robust!==edges.every(e=>!!(e&A)))throw Error("hit");
   if(monotone){mono++;if(robust!==!F(7^A))throw Error("mono")}
  }
 }
}
for(let n=1;n<=2;n++){
 let h=1<<(n+1),v=2*n+1,lim=1<<v;
 for(let f=0;f<(1<<h);f++){
  const phi=(x,y)=>(f>>(2*x+y))&1;
  let q=false;for(let x=0;x<(1<<n);x++)if(phi(x,0)&&phi(x,1))q=true;
  const F=z=>{let exact=true,x=0;for(let i=0;i<n;i++){
   let u=(z>>(2*i))&1,w=(z>>(2*i+1))&1;if(u&&w)return 1;
   if(u===w)exact=false;x|=w<<i}return +(exact&&!phi(x,(z>>(2*n))&1))};
  if(F(0))throw Error("zero");
  let found=false;for(let A=0;A<lim;A++)if(pc(A)<=n){let ok=true;
   for(let z=0;z<lim;z++)if(!(z&A)&&F(z)){ok=false;break}
   checks++;if(ok)found=true}
  if(found!==q)throw Error("reduction");reductions++;
 }
}
for(let n=1;n<=10;n++)for(let t=1;t<=n;t++){
 let best=n;for(let A=0;A<(1<<n);A++)if(n-pc(A)<t)best=Math.min(best,pc(A));
 if(best!==n-t+1)throw Error("threshold");thresholds++
}
console.log({rejecting,audits,mono,reductions,checks,thresholds,discrepancies:0});
```

## 4. Proof closure and audit
First OPEN implication: fixed ordinary SAT source with arbitrary finite p under P=NP implies a uniform exact all-input succinct SAT controller with C=poly(N)X^rho, R=poly(N)X^mu, positive common-assignment cover t=poly(N)X^chi on false inputs, rho<1, mu+chi<1 and p*mu<1. E.g. mu=1/(2p), chi=1/4, rho=3/4 would cross but none established. For higher k, even granting free ordinary SAT answers, an all-input compiler with rho<1 and mu+chi<1 is excluded unconditionally. This gives a specific Boolean structural target G: acquire common DAG and causal witness groups, share negative checks via OR, preserve semantics. Delta: actual Boolean root extraction; Sigma: positive witness groups; Theta: shared gate bank; Pi: batch negative audit; CLOCK: charge C,R,t and all adapters and paid solver work. Uniform rejection certificate search not presumed deterministic cheap. Quantifier order fix p before q; k independent of circuit hardness h. No claimed Kannan crossing, no FLMV simultaneous deterministic bound or restricted-to-unrestricted inference. No ETH/SETH. The OR identity is ordinary source structure but alone does not bypass relativization/algebrization/natural-proofs; no nonrelativizing separation established. Primary P!=NP remains; no evidence to switch. Actual unrestricted forbidden-region entry NONE.

Sources checked: DvM, https://doi.org/10.4230/DagSemProc.06111.20, pp.7-9 visually inspected; Umans, https://authors.library.caltech.edu/records/081v8-b0580 (abstract); PySAT implicit hitting-set and optimal MUS implementation https://github.com/pysathq/pysat and https://pysathq.github.io/docs/html/api/examples/hitman.html, implementation reference only. Read AGENTS.md and CURRENT_HANDOFF, PTS-1 and SRE-1 (trace-preserving obstruction, distinct from this decision-only audit). Recent IWC/PGC/ADC/MCP commit metadata examined. Gemini folder two Nov29 documents unchanged; Claude-hourly title metadata shows review/status notes; full external branch and content review incomplete. Issue #328 is open but currently reports 2500 comments, previous PTS-1 attempt rejected at comment limit; no replacement issue or edit to peer comments. AGENTS unchanged; no reassignment necessary. Registry proposed ID RLB-SDP-SHARED-DAG-POLARITY; receiver CLOCK/Proof Synthesis, independent reconstruction pending.

## Publication ledger
Report commit 01919f34c8cac191a446efdb37d33cbef0fc7f9a exact readback verified. Registry ID RLB-SDP-SHARED-DAG-POLARITY appended in commit 0627be29fbf08a6dae1d843038a276371e9c2cea; full committed readback matched prior content plus new entry exactly. Issue #328 comment attempted and rejected with HTTP 403 (commenting disabled on issues with more than 2500 comments). No alternative issue created or peer comment edited. CLOCK/Proof Synthesis can use the pinned report and registry; independent review pending.
