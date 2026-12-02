# PSQC-1 | Parallel signed-query cut compilation
2026-12-01 20:33 Pacific | Parallel Query Compression | PROVED WITH SCOPE; independent review requested. P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md; recent main commit metadata (CSPC-1, K4-SED-1, RIG-1, CWVC-1, VCO-1); RIG-1 full report and revised alternation-squeeze manuscript. External reviewer/Drive intake not completed. No native benchmark claimed; N is original encoded input length.

## Unconditional structural lemma
Fix a uniformly produced ordinary Boolean verifier DAG for q sequential yes/no NP queries. On input x, answer i is y_i = F_i(y_<i), where F_i(a)=exists w_i R_i(x,a,w_i), with fixed polynomially bounded witness lengths and ordinary bounded-fan-in verifier circuits. Every query is total on all hypothetical histories (pad halted routes with false queries). Let K be a set of f answer indices such that every F_i is monotone nondecreasing in each earlier answer coordinate outside K, with all other coordinates fixed. No restriction on dependence on earlier coordinates in K. A sufficient checkable condition is positive occurrence of all non-K answer variables in a negation-normal-form shared gate DAG (push negations with dual rails, not formula unfolding); semantic monotonicity of F_i suffices for the lemma but is not assumed cheaply decidable.

For each assignment c to K, define the clamped transcript u^c recursively: at cut positions set u_i=c_i, at others set u_i=F_i(u_<i). Define feasible y by y_K=c and, for all i outside K, y_i=1 implies exists w_i R_i(x,y_<i,w_i). There is no certificate requirement for claimed zero answers. Then (1) u^c is feasible, (2) every feasible y is componentwise <= u^c, with equality on K. Proof by chronological induction: at a noncut position y_i=1 has witness and prior noncut bits <= those of u^c, so monotonicity forces u_i^c=1. Thus u^c is the greatest feasible transcript.

Let V_c be the explicit shared Boolean circuit for feasibility, with independent witness inputs for all noncut queries. For every i outside K, ask SAT(V_c AND y_i). For each i in K, ask SAT(V_c AND R_i(x,y_<i,w_i)), with an independent witness for that cut query. The former answers give u_i^c exactly, the latter give F_i(u_<i^c) exactly: if a feasible y certifies a positive cut answer, monotonicity transfers it to u^c; conversely use the feasible greatest transcript. Thus c is consistent iff all cut answers agree with c. Exactly one c is consistent because the full causal recurrence has a unique transcript. Its noncut answers and c are the original adaptive oracle transcript. All 2^f q SAT queries are generated before any answers, using a single shared verifier template per c; sequentially executing these queries in fixed order is also allowed. Arbitrary final deterministic postprocessing is charged separately. When f=0 and only one monotone output predicate of the transcript is needed, one SAT query with that predicate conjoined to V suffices.

This is a signed-dependency cut construction; no claim of novelty relative to the entire bounded-query literature. Compare Wagner, Bounded Query Classes, https://doi.org/10.1137/0219058.

## Falsifiers and acquisition
Without monotonicity, the relaxed certificate is unsound: F_1=1, F_2=NOT y_1. Truth is (1,0), but (0,1) is feasible without a proof of its zero. The coordinatewise OR of feasible transcripts is (1,1), incorrect. For a q-node chain F_1=1 and F_i=NOT y_(i-1), every index 1..q-1 must be cut for this monotonicity condition (f=q-1), even though the actual transcript is trivial. Thus small signed cuts are neither automatic nor necessary for easy evaluation. A source-aware semantic rewrite might remove these edges; it is not supplied by P=NP. Pointwise monotonicity of R_i in answer bits is sufficient; checking by a SAT miter can be done under the fixed-p assumption but incurs O(q^2) tests on explicit DAG size. Failure of this stronger pointwise test does not prove nonmonotonicity of F_i. No lower bound on unrestricted SAT or oracle-query rounds is inferred from this example.

## Marked P=NP assumption; one fixed arbitrary ordinary SAT exponent p>=1
Let A,S_A include preprocessing, discovery of the cut, all failed attempts and construction of the explicit shared verifier. Let B include encoded shared verifier DAG, q, total independent witness lengths, address/index bits, final-output circuit if used, and all required materialized input-dependent data (if the original input is fully hardwired, charge N). Tseitin encoding each test requires O~(B) bits with bit indices. On a compatible bit-charged RAM, construct one query in O~(B) time/space, run the fixed ordinary SAT solver in O~(B^p) time and <= O~(B^p) workspace (simulate ordinary multitape with polylog overhead), and release it. Generate all assignments and queries in a fixed order independent of answers; retain one q-bit candidate and a winning transcript, so no 2^f workspace factor. Charge final decoding and verification in A or separately. One implementation has T=O~(A+2^f q (B+B^p)), S=O~(S_A+B+B^p+q+f), CM<=(T+1)S, or (T+1)(S+N) for physical input residency; conservative ordinary gates O~((T+N)^2) via unrolling bounded-address memory operations, including input reads. A includes actual preprocessing, communication, failed routes and discovery, not an oracle. No free witnesses: their total length is part of B even though the decision oracle need not output them. No physical parallel speedup assumed. If f<=c log2 N, q<=N^lambda, B<=N^beta and A<=N^a, S_A<=N^s_A (polylog slack), then tau<=max(a,c+lambda+p beta) and sigma<=max(s_A,p beta), for the same execution. These are upper budgets, not necessary lower bounds. If B>=N in the materialized compiler, the conservative workspace bound cannot certify sigma<1. If a virtual representation is proposed, separately prove its bit-local construction/decoding and actual solver workspace; the bound p alone does not do this. If f=0 and output monotone, one query removes lambda but still pays B^p.

## Squeeze and barriers
For a full QSAT_k compiler the DvM checkpoint criterion would require max(a,c+lambda+p beta)+(k-1)max(s_A,p beta)<k. Verified Eq. (3)-(4), Lemma 5, Theorem 7 in https://drops.dagstuhl.de/storage/16dagstuhl-seminar-proceedings/dsp-vol06111/DagSemProc.06111.20/DagSemProc.06111.20.pdf (pp. 7-8), bit-local reduction and correct polarity. FLMV https://doi.org/10.1145/1101821.1101822 needs simultaneous small space and c<golden ratio. No actual cap established. Kannan https://doi.org/10.1016/S0019-9958(82)90382-5: for each fixed h exists L_h in Sigma2 intersect Pi2 outside SIZE(O(n^h)); h independent of hierarchy depth k. A b(2h)<=b(h)+O_p(1) recurrence would contradict this on a fixed canonical sequence of hard languages, but the signed-cut compiler does not bound B or f as h grows, and expanded source size must be charged relative to n. Explicit witnesses and shared ordinary circuits are used, but the feasibility proof relativizes with compatible oracle verifier predicates. No natural property useful against all P/poly is constructed; no natural-proofs or algebrization bypass. No ETH/SETH or FP=#P. Actual unrestricted forbidden-region entry NONE.

G extracts signed dependencies and constructs shared feasibility circuit; Delta discovers cut, Sigma supplies witness tests, Theta batches and routes, Pi checks cut consistency and exact output; CLOCK charges all tests, including inconsistent cut assignments. First OPEN: derive from the actual ordinary fixed-p SAT implementation a uniformly acquired signed-cut/alternative representation with small f, shared witness+gate budget B and simultaneous subcritical workspace for unrestricted full QSAT_k or Kannan evaluation. Local positivity or existence of cheap queries does not imply this.

## Executed exact checker (JavaScript)
Enumerates all 128 causal three-bit Boolean answer networks, all valid signed cuts and their assignments; truth tables are abstract SAT predicates (can be realized by trivial verifier circuits), not SAT performance.
```js
let networks=0,cuts=0,assignments=0,checks=0;
const funcs=i=>Array.from({length:1<<(1<<i)},(_,j)=>j);
function bit(f,i,y){return (f>>(y&((1<<i)-1)))&1}
function mono(F,q,K){for(let i=0;i<q;i++)for(let j=0;j<i;j++)if(!(K>>j&1))for(let y=0;y<(1<<i);y++)if(!(y>>j&1)&&bit(F[i],i,y)>bit(F[i],i,y|1<<j))return false;return true}
for(const a of funcs(0))for(const b of funcs(1))for(const c of funcs(2)){
 const F=[a,b,c],q=3,mask=7;networks++;let truth=0;
 for(let i=0;i<q;i++)truth|=bit(F[i],i,truth)<<i;
 for(let K=0;K<=mask;K++)if(mono(F,q,K)){
  cuts++;let accepted=[];
  for(let guess=0;guess<=mask;guess++)if((guess&K)===guess){
   assignments++;let max=guess;
   for(let i=0;i<q;i++)if(!(K>>i&1))max|=bit(F[i],i,max)<<i;
   let agg=0,feasible=0;
   for(let y=0;y<=mask;y++)if((y&K)===guess){
    let ok=true;for(let i=0;i<q;i++)if(!(K>>i&1)&&(y>>i&1)&&!bit(F[i],i,y))ok=false;
    if(!ok)continue;feasible++;agg|=y&~K;
    for(let i=0;i<q;i++)if(K>>i&1)agg|=bit(F[i],i,y)<<i;
   }
   if(!feasible)throw Error('empty');
   if((agg&~K)!==(max&~K))throw Error('max');checks++;
   let expected=0;for(let i=0;i<q;i++)if(K>>i&1)expected|=bit(F[i],i,max)<<i;
   if((agg&K)!==expected)throw Error('cut');checks++;
   if((agg&K)===guess)accepted.push(agg);
  }
  if(accepted.length!==1||accepted[0]!==truth)throw Error('truth');checks++;
 }
}
console.log({networks,cuts,assignments,checks});
```
Actual output: 128 networks, 580 valid network/cut pairs, 2400 assignments, 5380 exact comparisons, zero assertion failures. Finite checks validate the identity only. Proposed registry note: signed-cut universal smallness falsifier, no unrestricted LB; coordinator can record if relevant. No peer edits.