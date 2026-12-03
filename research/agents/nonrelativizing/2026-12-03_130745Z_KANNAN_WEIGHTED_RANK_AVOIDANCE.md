# WRA-K1 | Weighted rank avoidance for collision-aware partial decision hardness
2026-12-03 13:07:45 UTC | Kannan Exponent Squeeze | PROVED WITH SCOPE, published theorem dependency. P vs NP OPEN. Independent reconstruction requested.

## Claim
Strengthens CAA-K1 (1210Z report) by replacing its lexicographically first table (previous E^Sigma2P upper bound) with a possibly different single-valued uniform table in S2E, unconditionally. No change to CAA's linear coverage floor. For m>=1, M=2^m, w=ceil(log2(m+1)), B=w+3, there exists one fixed S2E language whose sign truth table f_m satisfies for all d<=m, explicitly encoded ordinary chart P:{0,1}^d -> {0,1}^m and ternary predictor v:{0,1}^d -> {-1,0,+1}, s=|P|+|v|,
  (sum_z v(z) f_m(P(z)))^2 <= 4(s+B) sum_x c_x^2,
where c_x=sum_{z:P(z)=x}v(z). Complete encodings charge all ports, gates, wire indices, and constants. Nonuniform adaptive choice of P,v after the table is known is allowed. No acquisition is free. S2E is symmetric exponential time, not a deterministic exponential bound without a separate assumption. This is a project extension of Li's range avoidance; no bibliographic originality claim.

## Proof: compress every violating table into one ordinary expanding circuit
For a fixed valid pair, compute all c_x by evaluating P and v on <=M inputs. Sum |c_x|<=2^d<=M. Put V=sum c_x^2. A uniformly random sign table has weighted score Y=sum c_x f(x). If V=0 there are no violations. Otherwise standard Rademacher Chernoff gives Pr(Y^2>4(s+B)V)<=2 exp(-2(s+B)). Thus number of violating tables is at most 2^(M+1-2(s+B)) since exp(-2a)<=2^(-2a) for a>=0. All integer comparisons exact. Also Y^2<=M V by Cauchy, hence any violation has s<M/4.

Crucial constructive step (not just counting): for given c, suffix DP D_i(t)=# sign assignments to positions i..M-1 with weighted sum t, D_M(0)=1, other entries 0. Recurrence D_i(t)=D_(i+1)(t-c_i)+D_(i+1)(t+c_i). Every sum is between -M and M, every count <=2^M (M+1 bits). For fixed chosen prefix score a, count completions that violate by summing D_i(t) for which (a+t)^2>4(s+B)V. Lexicographic unranking chooses sign -1 if rank is below its violating completion count, otherwise subtracts count and chooses +1. Induction on suffix length proves every violating table is decoded at its unique rank. Complexity: O(M^2) DP cells, O(M) bits per cell; straightforward O(M^3) bit arithmetic for DP and O(M^3) for repeated suffix counting, polynomial addressing overhead (on ordinary bit machines, no unit-cost large integers). Evaluation of pair, parsing, all comparisons and output are polynomial(M) since s<M/4. Complete deterministic decoder therefore has an ordinary uniformly constructible Boolean circuit of size M^O(1) by standard time-to-circuit conversion. We do not claim its exponent is optimized.

Build A_m:{0,1}^{M-1}->{0,1}^M. Header is d in w bits, then each of the two code lengths in unary (ell ones followed by zero), each followed by the ell code bits. Total header w+2s+2 bits. Let R=M+1-2(s+B). If R<0 there are no bad tables for that pair; otherwise read R bits as rank. Total needed is
 w+2s+2+R=M+3+w-2B=M-w-3<=M-1.
Unused padding ignored. Validate d<=m, s<M/4, arities, circuit codes, R>=0 and rank in actual range; otherwise output fixed all-zero bit table. Output rank-decoded table for valid data. All malformed paths are charged by a polynomial worst-case decoder clock. All bad tables (for ANY pair) are in Im(A_m); no claim every output is bad (fallback may be good). When M is small and no header fits, use constant A_m. This preserves the inclusion because no pair has a violating table with a fitting nonnegative R. For m=0 choose any answer separately.

Li, STOC 2024 / ECCC TR23-156 revision 1 (https://eccc.weizmann.ac.il/report/2023/156/revision/1/download/), Theorem 1.1 and Definition 2.6, gives single-valued FS2P range avoidance for each expanding circuit. Construct A_m in 2^O(m) time from m; the verifier outputs its fixed missing table for all opposite witnesses when either one supplies the correct witness. Take the addressed output bit. This yields one S2E language with the property at every m>=1. No claim the selected table is lexicographically first. No extra oracle answers in the verifier. Correct row and column witnesses may be large polynomial(M) and need not be found efficiently. S2E subset Sigma2E intersection Pi2E; by the cited result also ZPE^NP. The proof has not supplied a near-linear explicit verifier or a sublinear resource implementation.

## Quantitative consequence / fixed hardness vs PH depth
For an injective chart and K>0 decided addresses, V=K and Y=K(1-2 epsilon), hence s+B>=K(1-2 epsilon)^2/4. The same single-valued two-block family has linear coverage hardness, unlike ordinary completion's quadratic coverage loss. For identity chart, circuit gate count g has code O((g+m)log(g+m+2)); constant positive accuracy margin and coverage N^(-beta+o(1)) on M=N^(h+o(1)) active addresses force zeta+beta>=h when g<=N^(zeta+o(1)). Restrict unused padding inputs to zero for this inequality. For every fixed positive integer h, let m=floor(h log2 N), take first m active input bits (for sufficiently large N). Then the padded language L_h lies in S2P unconditionally, with verifier time N^O(h) and two quantifier blocks, and has matched exact circuit exponent b(h)=h (lower Omega(M/log M), upper O(M) gates via hardwired binary lookup). Constants uniform in h in the underlying m-bit verifier; the resulting polynomial exponent grows with h. No claim of small explicit QSAT source; standard tableau source can be N^O(h). k=2 is fixed here, h is independent.

MARKED assumption P=NP: fix actual ordinary SAT machine exponent p before h. S2P subset PH collapses; the fixed S2E evaluator is simulated in M^O_p(1) time with paid reductions. Padded L_h thus in P, with N^O_p(h) time, not N^(h+O_p(1)). A partial circuit for L_(2h) with gates N^(h+C(p)+o(1)) and coverage N^(-beta+o(1)) at constant accuracy advantage would contradict the floor for h>C(p)+beta. Ordinary P=NP does not imply that circuit construction or cap. No genuine unrestricted crossing.

## Resource ledger / scope and barriers
Explicit construction is uniform polynomial in M, not in m; DP arithmetic O(M^3) bit operations under indexed access with polynomial bit-machine overhead, memory O(M^3) bits for DP alone plus input, decoder evaluation and compiler storage. For the full paid implementation use safe same-run S=O(M+T+1), CM=O((T+1)(S+1)), circuit size poly(T+M); no independent minima or sublinear cap. FS2P verifier charges full descriptions and both certificates; alternating existence is not uniform discovery. No free sources, no ETH/SETH, no native benchmark claim. No use of unrestricted lower bounds from restricted atlas. Counting, ordinary decoder construction, and Li's explicitly relativizing selection do not constitute a barrier bypass; the analogue can use oracle circuit evaluation in its matched oracle model. Natural property largeness follows from counting but polynomial-in-M membership is not established unconditionally; coNP recognition as in CAA-K1 does not imply a formal natural-proofs bypass. Algebrization not established. FLMV/DvM require actual simultaneous uniform caps not supplied here. First OPEN: actual solver-code-specific contraction to a charged partial predictor at doubled h with beta=o(h), without writing a huge target source. No switch of primary objective.

## Finite regression test
Executed JavaScript with exact BigInt counts and squared integer comparisons: {"fixtures":1926,"rankChecks":6528,"budgetChecks":32775,"largeRanks":123,"discrepancies":0}. Small weights test all ranks including negative coefficients, zeros and collisions; larger M checks nontrivial rank decoding and actual tail-budget counts, not Li's algorithm or asymptotic separation.
```js
// Node.js, no dependencies. Exact weighted-tail rank decoder.
function bank(c, threshold) {
  const n=c.length, V=c.reduce((a,x)=>a+x*x,0);
  const dp=Array(n+1); dp[n]=new Map([[0,1n]]);
  for(let i=n-1;i>=0;i--){
    const p=new Map();
    for(const [w,v] of dp[i+1]) for(const z of [-1,1]){
      const k=w+z*c[i];p.set(k,(p.get(k)||0n)+v);
    }
    dp[i]=p;
  }
  const bad=w=>w*w>threshold*V;
  function count(i,prefix){
    let s=0n; for(const [w,v] of dp[i]) if(bad(prefix+w))s+=v;
    return s;
  }
  function unrank(rank){
    if(rank<0n||rank>=count(0,0))throw Error("invalid rank");
    let prefix=0, out=[];
    for(let i=0;i<n;i++){
      const a=count(i+1,prefix-c[i]);
      if(rank<a){out.push(-1);prefix-=c[i]}
      else{rank-=a;out.push(1);prefix+=c[i]}
    }
    if(rank!==0n||!bad(prefix))throw Error("decoder endpoint");
    return out;
  }
  return {total:count(0,0),unrank};
}
let fixtures=0, rankChecks=0, budgetChecks=0, largeRanks=0;
function eq(a,b){return a.length===b.length&&a.every((x,i)=>x===b[i])}
for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)for(let c=-4;c<=4;c++)for(let d=-4;d<=4;d++){
  const v=[a,b,c,d];if(v.reduce((x,y)=>x+Math.abs(y),0)>4)continue;
  const V=v.reduce((x,y)=>x+y*y,0);
  for(let t=0;t<=5;t++){
    const truth=[];
    for(let j=0;j<16;j++){
      const f=Array.from({length:4},(_,i)=>j>>(3-i)&1?1:-1);
      const y=f.reduce((s,x,i)=>s+x*v[i],0);
      if(y*y>t*V)truth.push(f);
    }
    const B=bank(v,t);fixtures++;
    if(B.total!==BigInt(truth.length))throw Error("count");
    for(let j=0;j<truth.length;j++){
      if(!eq(B.unrank(BigInt(j)),truth[j]))throw Error("rank");
      rankChecks++;
    }
  }
}
for(let m=1;m<=16;m++){
  const M=2**m, w=Math.ceil(Math.log2(m+1)), B=w+3;
  for(let s=0;s<=Math.floor(M/4);s++){
    const R=M+1-2*(s+B);
    if(R>=0){
      if(w+2*s+2+R>M-1)throw Error("header");
      budgetChecks++;
    }
  }
}
for(const M of [64,128,256])for(const s of [0,1,2,4,8,16]){
  const m=Math.log2(M), B=Math.ceil(Math.log2(m+1))+3, R=M+1-2*(s+B);
  for(const c of [Array(M).fill(1),Array.from({length:M},(_,i)=>i%4===0?4:0),Array.from({length:M},(_,i)=>i%2?1:-1)]){
    const v=bank(c,4*(s+B));
    if(R<0?v.total!==0n:v.total>(1n<<BigInt(R)))throw Error("tail count");
    if(v.total>0n)for(const r of [0n,v.total/2n,v.total-1n]){
      v.unrank(r);largeRanks++;
    }
  }
}
console.log(JSON.stringify({fixtures,rankChecks,budgetChecks,largeRanks,discrepancies:0}));
```

## Intake and handoff
Read AGENTS.md and research/coordination/CURRENT_HANDOFF.md; independently read CAA-K1 and recent RRC-1 diff (rank-reset is conditional on persistence; disequality rank counterexample has a small ordinary circuit, not a transfer). Reviewed recent peer commit metadata including UAC-1 and PGC-MDO-1. Gemini folder query returned no results; Claude-hourly metadata found recent review/status notes, not independently reviewed contents. Complete external intake pending. Public Berkeley ABC https://github.com/berkeley-abc/abc reviewed as implementation reference; no general compression guarantees imported. Primary Li PDF Theorem 1.1 and Definition 2.6 visually checked. Natural proofs https://eccc.weizmann.ac.il/report/1994/010/ and algebrization https://eccc.weizmann.ac.il/report/2008/005/ consulted for scope. Issue #328 confirmed at 2500 comments; AGENTS.md designates unique role logs as handoff. No peer-owned file edits, AGENTS unchanged. Receiving partners Circuit Range Avoidance and Succinct Computation Audit: reconstruct decoder's rank and header, then attempt solver-code-specific marginal contraction.
