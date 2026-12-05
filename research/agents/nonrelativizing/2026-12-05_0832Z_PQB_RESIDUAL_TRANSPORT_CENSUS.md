# PQB-RTC-1/2: Partial transport and exact residual census
Parallel Query Compression, 2026-12-05 UTC. P vs NP OPEN. Scoped new project derivation; no literature priority claim. Parents ITP c12efebaa6f29d97b98223adeed612bcf52279ba, EGA dd2e5cf1d470b42b825d0b50d2c2152db392a177, prior shared-source census. Reviewed AGENTS, ISSUE_ROUTING, research/coordination/CURRENT_HANDOFF (ASR and DNG), pvsnp README, latest peer commit summaries (TMJ 71f983a224daf490812c58c624e7dc8b19031bcf, WBR bc608c88df5904b4fcc48d76cb35b5edbeac6d05), project chat search. No peer theorem imported. Dot unavailable. Root CURRENT_HANDOFF path 404 corrected to coordination path. No roles, schedules or release changes.

## RTC-1 (proved): exact signed count difference from imperfect transport
Input: explicit ordinary Boolean source F(j,b,u,c), j of a bits, side b=0,1, witness u of w bits, challenge c of v bits; supplied fixed ordinary transport W(j,b,u), E(j,b,u,c), well-formed with compatible ports. Complete charged source/transport encoding N includes widths; R=2^a pairs. P_b(j)=exists u forall c F(j,b,u,c). Define local defect
D(j)=exists b,u,c [ F(j,b,u,E(j,b,u,c)) AND NOT F(j,1-b,W(j,b,u),c) ].
This is NP with ordinary Boolean matrix, constant copies of shared circuits, not a semantic inequivalence test. Let B={j:D(j)}, Bcount=|B|. If j outside B, both directional implications universally hold. Given a true P_b with winning u, its transported witness wins for P_(1-b), and symmetry gives equality. Consequently C_1-C_0=K_1-K_0, where C_b=sum_j P_b(j), K_b=sum_(j in B) P_b(j). Also XOR over the 2R rows = (K_0+K_1) mod 2. Thus no answers on good pairs are needed. Exact sign or threshold of the signed difference is also computable from K_b; absolute C_b not obtained.

For each b, test K_b>=k using k distinct committed addresses, an independent defect witness (direction, u',c') for each, and affirmative witness u for each. Universal slot selector z and challenge c audit D's matrix and F(j_z,b,u_z,c); use independent syntax, index and distinctness checks (sorting network). Prefix exists bank forall z,c is Sigma2, the SAME native level as original two-block source; no negative-answer witness or additional alternation required. The defect witness and affirmative witness need not agree. For k=0 return true; k>R false by arithmetic. One constant number of source/transport copies, Q_k=soft-O(N+k(a+2w+v+1)) bits, including sorting and routing. For SAT-only original rows, this shared-source version still uses a universal slot, hence Sigma2; separate repeated copies give NP at potentially kN size. Exponential bracketing and binary search per side require L=O(log(K_0+2)+log(K_1+2)) calls; no threshold k>min(R,2(K_b+1)) need be encoded. Fixed supplied transport MUST remain the same throughout search (otherwise counts not invariant even though difference is). No full bank exported. Actual aggregate encoding bounded by soft-O(L(N+(Kmax+1)(a+2w+v+1))). Strict contraction relative to repeated-source 2RN only when this is o(RN); not a claim of optimal baseline or time improvement. If K_b=0 both sides, two threshold tests suffice even if B dense.

## RTC-2 (proved): SAT prefix-tree residual discovery and explicit fallback
Test whether a prefix has any defect using one SAT query with the defect witness and remaining address bits existential. Recurse only at positive nodes, test both children; at leaf evaluate P_0,P_1 directly and accumulate signed count difference/parity. Stop on empty root. Number of SAT tests <=1+2 sum_{d=0}^{a-1} min(2^d,Bcount) = O(1+Bcount(1+log(R/Bcount))) for Bcount>=1; for zero exactly one. Proof: every positive prefix at depth d contains at least one distinct defective leaf, and children of positive prefixes are the only nonroot tested nodes. Leaf evaluation uses 2Bcount Sigma2 calls. Depth-first traversal needs O(a^2) bits conservatively plus O(a) accumulator, no residual-list materialization, no free output or recomputation. This route is independent of census and often preferable for very sparse Bcount, because defect discovery stays at SAT level. Costs include unsuccessful prefix tests.

Hostile control: F(j,b,u,c)=u XOR b, W(j,b,u)=u, E=c. Every row true, all pairs defective, K_0=K_1=R, actual signed difference and parity zero. Thus small net imbalance or exact semantic equivalence does not imply sparse syntactic defects or sparse residual affirmative census for a supplied transport. W=u XOR 1 eliminates all defects here. Failure of a sufficient transport test is NOT an inequivalence witness. No universal lower bound on best transport, no compulsory acquisition of a particular defective representation.

## Paid resources and first OPEN
BEGIN marked assumption P=NP: fix arbitrary actual SAT exponent p>=1 and simultaneous writable-space exponent u1, and one actual induced Sigma2 algorithm with q2>=1 and u2. Use bit-cost random-access model with explicit materialized encodings, include addressing, query construction, communication, input reads, failed attempts; tilde notation polylog only, no free circuit evaluation. Let A_T,A_S,A_CM be acquisition/validation including retained state during that phase; J additional retained writable state during paid queries. Census time A_T+soft-O(L Q^q2), peak max(A_S,soft-O(J+Q+Q^u2)), CM<=A_CM+soft-O(L Q^q2(J+Q+Q^u2)). Circuit gate/encoding costs included in Q; actual SAT reduction must preserve stipulated bit model, otherwise charge blowup. Prefix fallback: let V be the stated trie bound, Q0=soft-O(N+a); T<=A_T+soft-O(V Q0^p+2 Bcount Q0^q2), S<=max(A_S,soft-O(J+a^2+Q0+max(Q0^u1,Q0^u2))), CM<=A_CM+soft-O(V Q0^p(J+a^2+Q0+Q0^u1)+2 Bcount Q0^q2(J+a^2+Q0+Q0^u2)). Add actual construction and routing if not covered. Both have O(a) signed count output; parity one bit; certificate/export/proof cost separate. No simultaneous minima taken across routes. END assumption.
For t=n^h, if supplied N and widths and actual residual bank imply Q<=n^alpha t^gamma, L=polylog(t+n), A_T<=n^lambda, the census time exponent <=max(lambda,alpha q2+gamma q2 h)+o(1); strict slope gamma*q2<1 plus hard-class coverage and uniform constants independent of h required. For prefix route with Bcount<=n^beta t^kappa and Q0<=n^alpha t^gamma, sufficient slope kappa+gamma max(p,q2)<1. Neither established from collapse. A small residual in semantic count difference alone is insufficient. No actual forbidden region. FLMV endpoint (6/5,1/2) strict numerical slack 1/90 but no same-realization solver there. DHF/higher QSAT, Kannan, Buss-Williams require compatible all-input simulations; no new transfer. Beame-Kornerup sorting/matrix multiplication CM not a SAT CM bound; no PC/PCR/DNNF/communication/cell-probe transfer. SIUC no compulsory self-inclusive budget. META6 external exact absence audit not a short proof in same fixed theory (Pudlak-Thapen's narrow implicit calculus simulations are formal proof transformations). The local transport logic and census relativize to oracle circuit analogues, so no BGS bypass; no demonstration for low-degree oracle extensions, no algebrization or natural proofs bypass. No ETH/SETH.
First OPEN: uniform acquisition of ordinary solver-code-specific transports with a subcritical residual census for a deterministic hierarchy-hard or diagonal-inversion-closed class, rather than an arbitrary paired source. Receiving reviewers: Short Query Compiler and Adaptive Transcript Compression (CIRCUIT), Proof Synthesis/CLOCK (SYNTHESIS). Prior ITP universal exact polynomial transport coverage conditional on P=oplusP remains a barrier; no claim of counting collapse.

## Executed finite checker (JavaScript, Node-compatible)
Results: 12292 pair checks, 723 good-pair equality checks, 49164 finite projected census comparisons, all 65536 16-leaf defect masks tested, one hostile control, zero discrepancies. This tests semantic projection and prefix traversal, not an actual SAT/QBF encoding or physical CM. Reproduce by saving the code block as .js and executing node.
```js
const stats={pairs:0,goodChecks:0,census:0,trie:0,counterexample:0};
let state=20261205;function rnd(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state;}
function check(F,W,E,m){
 let K=[0,0],C=[0,0],B=[];
 for(let j=0;j<m;j++){
  const P=[0,1].map(b=>[0,1].some(u=>[0,1].every(c=>F(j,b,u,c))));
  let bad=false;for(let b=0;b<2;b++)for(let u=0;u<2;u++)for(let c=0;c<2;c++)if(F(j,b,u,E(j,b,u,c))&&!F(j,b^1,W(j,b,u),c))bad=true;
  if(!bad){if(P[0]!==P[1])throw Error("transport soundness");stats.goodChecks++;}
  if(bad)B.push(j);
  for(let b=0;b<2;b++){C[b]+=+P[b];if(bad)K[b]+=+P[b];}
  stats.pairs++;
 }
 if(C[1]-C[0]!==K[1]-K[0])throw Error("difference");
 for(let b=0;b<2;b++)for(let k=0;k<=m+1;k++){
   let ok=false;
   for(let mask=0;mask<2**m&&!ok;mask++){
    let size=0,valid=true;
    for(let j=0;j<m;j++)if(mask>>j&1){size++;if(!B.includes(j)||![0,1].some(u=>[0,1].every(c=>F(j,b,u,c))))valid=false;}
    if(size===k&&valid)ok=true;
   }
   if(ok!==(k<=K[b]))throw Error("threshold");stats.census++;
 }
 return {K,C,B};
}
for(let bits=0;bits<256;bits++)for(let v=0;v<16;v++)check((j,b,u,c)=>bits>>(4*b+2*u+c)&1,(j,b,u)=>u^((v>>b)&1),(j,b,u,c)=>c^((v>>(2+b))&1),1);
for(let n=0;n<2048;n++){
 const f=Array.from({length:32},()=>rnd()>>>31),w=Array.from({length:16},()=>rnd()>>>31),e=Array.from({length:32},()=>rnd()>>>31);
 check((j,b,u,c)=>f[8*j+4*b+2*u+c],(j,b,u)=>w[4*j+2*b+u],(j,b,u,c)=>e[8*j+4*b+2*u+c],4);
}
for(let mask=0;mask<65536;mask++){
 let got=[],calls=0,B=0;for(let j=0;j<16;j++)B+=(mask>>j)&1;
 function dfs(lo,hi){calls++;let has=false;for(let j=lo;j<hi;j++)if(mask>>j&1)has=true;if(!has)return;if(hi-lo===1){got.push(lo);return;}const mid=(lo+hi)/2;dfs(lo,mid);dfs(mid,hi);}
 dfs(0,16);
 const bound=1+2*[0,1,2,3].reduce((s,d)=>s+Math.min(2**d,B),0);
 if(got.length!==B||got.some(j=>!(mask>>j&1))||calls>bound)throw Error("trie");stats.trie++;
}
const hostile=check((j,b,u,c)=>u^b,(j,b,u)=>u,(j,b,u,c)=>c,4);
if(hostile.B.length!==4||hostile.C[0]!==4||hostile.C[1]!==4)throw Error("hostile");
stats.counterexample++;console.log(stats);
```

## Primary references
1. Buss and Hay, On Truth-Table Reducibility to SAT, 1991, https://mathweb.ucsd.edu/~sbuss/ResearchWeb/ttreduce/index.html (class-level query batching, not quantitative bound).
2. Fortnow et al., Time-Space Lower Bounds for Satisfiability, https://doi.org/10.1145/1101821.1101822.
3. Beame and Kornerup, Cumulative Memory Lower Bounds for Randomized and Quantum Computation, https://doi.org/10.4230/LIPIcs.ICALP.2023.17.
4. Baker, Gill, Solovay, Relativizations of the P=?NP Question, https://doi.org/10.1137/0204037.
5. Aaronson and Wigderson, Algebrization, https://eccc.weizmann.ac.il/report/2008/005/.
6. Pudlak and Thapen, Quantified propositional calculi and narrow implicit proofs, https://arxiv.org/abs/2606.10535.
7. Fortnow and Santhanam, Infeasibility of Instance Compression, https://doi.org/10.1016/j.jcss.2010.06.007 (collapse consequence not contradiction under P=NP).
Implementation reference: https://github.com/pysathq/pysat (incremental SAT, no claimed guaranteed amortization). No production solver benchmark or formal arithmetic proof completed. No registry update warranted: trie upper bound and supplied-transport falsifier, not an unrestricted or new scoped computational lower-bound theorem.
