# PQB-WCC-1/2 | Weighted causal census and sparse-bank stopping
2026-12-04 22:32 UTC | Parallel Query Compression | P vs NP OPEN. Checked scoped lemmas, no bibliographic novelty claim.
Parent ICS-1/2 4b3243d78b6c2768ed3b6eee25f06c67ae8f1021; reviewed AFR-1 15a97ef23f1b9c17caadbd0a5c7ecaaa400bb5d5 (explicit reachable-state occupancy and conditional proof assembly), and current synthesis CSF/RPG ledger. No independent formal reconstruction of AFR. Read routing and AGENTS/CURRENT_HANDOFF (relevant portions).

## WCC-1
For R ordered binary queries, let P_i(x_<i)=exists w forall c F(i,x_parents,w,c), with an exact dependency DAG on earlier indices. The actual answer y_i=P_i(y_<i). A proposed transcript x is feasible iff for every x_i=1, P_i(x_<i)=1; no claim for zeros. All-zero is feasible. The actual transcript is feasible. Assign positive integer weights w_i (here weights not witnesses) satisfying w_i>sum of weights of all distinct strict descendants of i. For example choose reverse-topologically w_i=1+2 sum_{i->j} w_j; by induction descendant sum <=sum_child(w_j+descendant_sum_j)<2 sum_child w_j if children nonempty. With max outdegree D and longest directed path length H, W=max w_i <=(2D+1)^H (D=0 gives W=1).

Claim: y is unique maximum of S(x)=sum_i w_i x_i over feasible x. Given any feasible x!=y, first differing i must have x_i=0,y_i=1 by feasibility and matching prefix. Set x_i=1 and all strict descendant bits to 0, retaining every other bit. Result is feasible: first changed bit has a true query, every other retained affirmative has unchanged parents; reset zeros need no evidence. Score improves by at least w_i-sum_desc w_j>0. Hamming weight increases by at most one. This also proves stopping lemma: for any cap b on number of affirmative entries, if some maximum within cap has fewer than b entries, it is y. If b>=|y|, y is unique capped maximum. If b<|y|, every capped maximum has exactly b entries.

For unknown K=|y|, double b starting at 1, clipping at R. For each cap find maximum score by binary search in [0,bW] and ask whether any maximizer has count<b. Stop on yes or b=R. All stages b<=min(R,2(K+1)); number O(log(K+2)). Once stopped, one query fixes the maximum score and asks supplied downstream predicate H_out on the sparse bank. The actual transcript is unique, so no output reconstruction needed for a single decision. Total O(log(K+2) log((K+1)W+2)) decisions. If a valid K upper cap is given, O(log((K+1)W+2)). This is not an unrestricted adaptive query compression: exact dependency/source interface must be supplied or acquired, and H_out is charged.

For coordinatewise monotone P_i, weights all 1 suffice: induction on i shows every feasible x<=y, since x_i=1 implies P_i(x_<i)=1<=P_i(y_<i). Hence maximum cardinality is exactly K, unique y, and ICS exponential bracketing O(log(K+2)) works even with dependencies. Monotonicity may be guaranteed syntactically, e.g. monotone dependence on parent bits in the matrix; no free semantic monotonicity test.

## Shared source circuit and charges
Original encoded N includes R in binary, indexed ordinary Boolean source F with witness/challenge widths ell/l, parent decoder (fan-in f), weight decoder, all source inputs, and supplied H_out. Explicit graph construction/validation and weight calculation are additional if not supplied, with at least R entries if materialized; no claim of cheap succinct validation. Let M be complete source plus widths and decoders, a=ceil(log2(R+1)), v=ceil(log2(W+1)). A cap b bank has b slots, each active flag, a-bit index, ell-bit existential witness, v-bit claimed weight. Active slots packed and sorted distinct. Universally select slot z and challenge c; check active slot weight using one shared weight decoder, evaluate its query using one shared F, obtain f parent bits by f membership tests over bank (O(b f a) gates). Guard invalid and inactive z; global bank order, sum threshold, count condition and H_out independent of challenge. One exists-bank forall(z,c) circuit-QBF, no dependence of witnesses on challenges. Score sum bit width v+log b, adders charged. Gate/encoded query bound Q_b=soft-O(M+b(a+ell+v+1+fa)+|H_out|). For ordinary SAT source, replace universal selector by explicit expansion or pay Sigma2 exponent; don't claim same p. Terminal existential Tseitin variables may add a block; use circuit-QBF or pay q_3. Aggregate actual query bits <=soft-O(L Q), L=O(log(K+2)log((K+1)W+2)), Q=Q_min(R,2(K+1)), including failed threshold/cap tests. o(R M) only if this full bound is o(RM), relative to padded repeated-source baseline, not original N. If H_out reads dense transcript, compilation may cost R or more; no free output. At least R bits to explicitly export dense answers.

Marked P=NP: fixed actual paid circuit-QBF Sigma2 decision algorithm exponent q_2 and simultaneous workspace u, chosen before h; use q_3 if encoding requires. Serial T<=A_T+soft-O(L Q^q), S<=max(A_S,soft-O(Q+Q^u+H0)), CM<=A_CM+sum_j[CM_solver(Q_j)+soft-O((Q_j+H0)(Q_j+T_solver(Q_j)))], H0 live retained writable state, A includes acquisition, routing, validation, failed compilation, and phase interfaces; also CM<=TS. Bit addressing/probes and word width included, gates explicit, communication charged query bits and replies plus acquisition. Formal proof size separate; if decoded proof exported charge actual length, not binary cap. For t=n^h, Q<=n^a0 t^gamma, L<=n^b0 t^kappa, A_T<=n^lambda with fixed exponents, sufficient subclock slope kappa+q gamma<1, fixed overhead exponent max(lambda,b0+a0 q). If depth H and log(D+1) and log R are polylog t then L is polylog t and condition q gamma<1. No such common source, coverage, decoder or physical clock inversion derived from collapse. Unary cap b expands actual bank; binary b alone cannot encode it.

## WCC-2 chain weight obstruction (restricted)
For the single chain DAG 1->2->...->R, weights fixed from graph alone and required to make true transcript unique max for EVERY local predicate family must satisfy w_i>sum_{j>i} w_j for each i<R. Choose earlier answers always zero, query i always true, query i+1 NOT its predecessor, remaining queries copy predecessor; actual suffix is 100...0, feasible competing suffix 011...1. Both conform to the chain dependency upper bound. Thus strict dominance required. Positive integer weights then w_1>=2^(R-1), by backward induction. Powers of two attain universal lexicographic scoring. This is numeric score width floor R bits, not an arbitrary algorithm/query/circuit LB; source-aware choice or monotonicity bypasses it. Registry intake requested to synthesis; do not infer linear decision count from score width alone. Parent unweighted counterexample ICS follows at R=3.

## Formal proof / META6
If same fixed arithmetic F proves dependency coverage, weight domination, feasibility of y, and the relevant score upper bound, finite repair lemma can be formalized via finite induction (assuming supported arithmetic/list semantics). Then an optimum bank with valid proofs certifies every negative answer on the actual trajectory. No generic size bound or same-R proof translation established; at K=0 upper census is the original nonexistence assertion. External efficient decision is not an internal proof. CSF/RPG and finite reflection block arbitrary semantic-to-formal shortcuts; not a new contradiction. No compulsory self-inclusive budget (SIUC). No ETH/SETH, no uniform common hardness halving, no independent resource minima.

## Portfolio
FLMV deterministic random-access SAT d<((c+2)/c^2-c)/2 at (6/5,1/2) strict slack 1/90 numerical only. No unrestricted transfer or entry. Higher QSAT, Buss-Williams, Kannan fixed-degree quantifier order, DHF b_k(c+kd)>=k+1/CM variant not imported without compatible simulation. Time hierarchy/AFEC only conditional on uniform hard-class source and all charges; history gamma*q and checkpoint q_k*(beta+(1-beta)/(k+1)) not established. Beame-Kornerup sorting and matrix CM bounds not SAT bounds; no compatible reduction for CM, pebbling, communication, DNNF, cell-probe, PC/PCR. WCC semantic repair works relative to an opaque predicate with appropriate queries, so no nonrelativizing or algebrization/natural-proofs bypass.
First OPEN: derive source-aware bounded-influence/monotonicity and subcritical sparse bank plus formal same-system proof obligations from arbitrary fixed-p SAT code on a hard/inverter-closed class. No change to roles, schedules, activation, instructions or release gate. Receiving Short Query Compiler and Adaptive Transcript Compression; synthesis for cap/registry and CLOCK.

## Executed checker (Node JS, semantic truth tables, not SAT benchmarks)
```js
let cases=0,capChecks=0,repairs=0,mono=0,chain=0;
for(let n=1;n<=4;n++){
 const total=2**((1<<n)-1);
 for(let code=0;code<total;code++){
  let f=[],shift=0;for(let i=0;i<n;i++){let m=1<<i;f.push((code>>shift)&((1<<m)-1));shift+=m}
  let edges=Array.from({length:n},()=>[]);
  for(let i=0;i<n;i++)for(let j=0;j<i;j++)if(Array.from({length:1<<i},(_,x)=>x).some(x=>((f[i]>>x)&1)!==((f[i]>>(x^(1<<j)))&1)))edges[j].push(i);
  let w=Array(n).fill(1),desc=Array(n).fill(0);
  for(let i=n-1;i>=0;i--)for(let j of edges[i]){w[i]+=2*w[j];desc[i]|=(1<<j)|desc[j]}
  let y=0;for(let i=0;i<n;i++)if((f[i]>>(y&((1<<i)-1)))&1)y|=1<<i;
  const pop=x=>x.toString(2).replace(/0/g,"").length;
  const feasible=x=>f.every((g,i)=>!(x&(1<<i))||((g>>(x&((1<<i)-1)))&1));
  const score=x=>w.reduce((s,v,i)=>s+((x>>i)&1)*v,0);
  const all=Array.from({length:1<<n},(_,x)=>x).filter(feasible);
  for(let x of all)if(x!==y){let i=0;while(((x^y)&(1<<i))===0)i++;let z=(x|(1<<i))&~desc[i];if(!feasible(z)||score(z)<=score(x)||pop(z)>pop(x)+1)throw Error("repair");repairs++}
  for(let b=0;b<=n;b++){let allowed=all.filter(x=>pop(x)<=b),m=Math.max(...allowed.map(score)),best=allowed.filter(x=>score(x)===m);if(b>=pop(y)&&(best.length!==1||best[0]!==y))throw Error("cap");if(best.some(x=>pop(x)<b&&x!==y))throw Error("stop");capChecks++}
  let monotone=f.every((g,i)=>Array.from({length:1<<i},(_,x)=>x).every(x=>Array.from({length:i},(_,j)=>j).every(j=>((g>>x)&1)<=((g>>(x|(1<<j)))&1))));
  if(monotone){if(all.some(x=>(x&~y)!==0))throw Error("mono");mono++}
  cases++
 }
}
for(let n=2;n<=12;n++)for(let i=0;i<n-1;i++){let w=Array.from({length:n},(_,j)=>2**(n-1-j));let trueScore=w[i],falseScore=w.slice(i+1).reduce((a,b)=>a+b,0);if(trueScore!==falseScore+1)throw Error("chain");chain++}
console.log({cases,capChecks,repairs,mono,chain})
```
Observed cases=32906, capChecks=164380, repairs=133435, mono=764, chain=66, no assertions failed. Exhaustive local predicate tables through R=4; not independent arithmetic proof or actual SAT/CM measurement.

## References
[1] Buss and Hay, On truth-table reducibility to SAT, https://mathweb.ucsd.edu/~sbuss/ResearchWeb/ttreduce/index.html (classical census background).
[2] Krentel, Complexity of Optimization Problems, https://doi.org/10.1145/12130.12138 (optimization/lexicographic context).
[3] Pudlak and Thapen, Quantified propositional calculi and narrow implicit proofs, https://arxiv.org/abs/2606.10535 (abstract checked; no automatic same-F translation).
[4] Pudlak, Incompleteness in the finite domain, https://doi.org/10.1017/bsl.2017.32.
[5] FLMV, https://doi.org/10.1145/1101821.1101822.
[6] Beame-Kornerup, https://doi.org/10.4230/LIPIcs.ICALP.2023.17.
[7] Berkeley ABC https://github.com/berkeley-abc/abc and PySAT https://pysathq.github.io/features/ (project documentation reviewed for gate and cardinality encoding context, not built).
