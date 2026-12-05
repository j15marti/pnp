# EISD-1/2/3 | Extension-independent shift-degree lower bound
2026-12-05 UTC. Regional Contraction / Local Extension Compiler. P vs NP OPEN. No priority claim; elementary mixed finite differences specialized to catalytic shift architecture. Parent FWS 70495dba8309c044ec49567110e2368f5cc3f25a; read AGENTS/routing/CURRENT_HANDOFF, pvsnp README, FWS; searched both repos and relevant project chats. RPA-EXP/LCP/ASR synthesis handoffs read; their orbit and proof admission scopes differ. Public ahmedmhedhbii/tree-evaluation README consulted, not executed. Dot search unavailable; no independent external Drive/Claude archive inspection.

## EISD-1 (proved, arbitrary extensions, no oracle assumption)
Let V=F2^B, X=F2^M, E:V->X an injective binary-linear encoding (affine offsets also allowed). Let H:V->F2, and F_j:X->Y arbitrary functions into a binary vector space Y containing the embedded output, L_j:X->X fixed invertible binary-linear maps. Suppose for all v in V and x in X,
H(v)=sum_(j=1)^J F_j(Ev+L_j x).
Absorb fixed field weights into F_j; no agreement or degree requirement on any F_j. For each j and arbitrary u_j in V define difference on (v,x) by Delta_j f(v,x)=f(v+u_j,x+L_j^-1 E u_j)+f(v,x). The jth summand is invariant and Delta_j annihilates it. All translations commute, hence product of J differences annihilates every summand. On H the product is the ordinary Jth Boolean derivative in directions u_1,...,u_J, identically zero. Taking distinct coordinate units shows every ANF monomial of degree >=J has zero coefficient (a derivative retains each superset monomial with distinct residual monomial). Thus nonzero H has deg_2 H <= J-1. Same for vector H taking max output degree. Constants allow J=1, zero may use J=0. No table, formal-degree, field size or computational restriction needed. Repeated L_j can be merged because output combines additively. Fixed affine encoding recoding invariant under invertible affine maps on V. Singular L_j not covered unless image contains E(V), in which case choose any preimage for each direction; allowing zero shift trivializes lower bound. State-dependent shifts/weights, nonlinear cross-query aggregation, direct hidden-value access, non-affine valid domains not covered. This is a representation/evaluation count, not general running-time hardness.

## EISD-2 (proved, sharp unpacked scalar case)
For F=GF(2^r), X=F^B, E the standard Boolean embedding, L_j x=lambda_j x, lambda_j !=0, fixed scalar weights. EISD-1 gives J>=D+1 for Boolean degree D; since repeated shifts merge, q-1>=D+1 necessary for nonzero H. This field cardinality floor survives arbitrary linear packing with common scalar shifts. If q>=D+2, canonical multilinear ANF of H (coefficients in F2) has total degree D and ordinary interpolation at D+1 distinct nonzero shifts recovers constant P(v). Thus exactly J_min=D+1 for unpacked Boolean grid when q>=D+2, even if arbitrary extensions or separate F_j allowed. This is an existence theorem only; canonical evaluation/representation can be expensive. For fixed D, compute ANF coefficients from H on submasks of sets |S|<=D in <=sum_{k<=D} binom(B,k)2^k ordinary evaluations, valid given certified degree. For AND_B, D=B; H itself has linear size and direct Boolean evaluation. Every fixed additive bank needs B+1 shifts, regardless of extension or linear recoding; canonical product attains it. Contrast FWS-3 fixed-polynomial exponential lower bound escaping via NOT. No exponential lower for optimal unpacked banks. In general packed extension upper bound D+1 not claimed; field maps may enlarge degree.
Actual explicit composition countercontrol: balanced binary AND tree with B=2^h Boolean leaves has each local gate degree 2 but composite degree B (ANF product), so logarithmic-depth composition cannot universally preserve logarithmic or constant degree, nor fixed bank of O(log B) shifts. This also holds for a sequential b-step scan with a one-bit accumulator AND; no claim about required readouts of every SAT solver. Reversible Toffoli gates can compute it with clean ancillary storage, charged separately. Straight direct evaluation O(B) bit time and O(log B) addressing space bypasses this bank architecture.

## EISD-3 (conditional degree admission, explicit bounded cap)
Assume ordinary P=NP with one arbitrary fixed SAT exponent p. For explicit Boolean source H of encoded length N and B inputs, degree>D iff exists D+1 distinct coordinate indices and base v with XOR of H(v+sum of selected unit vectors) over all 2^(D+1) subsets =1. This follows from ANF derivative argument and nonzero polynomial has some Boolean nonzero evaluation. Explicit bit miter encodes indices, distinctness, input routing, 2^(D+1) copies of H and XOR. Let Z be actual length, <=2^(D+1) poly(N+B+D) with indexed overhead. Cost T<=A_T+O(Z+Z^p) in compatible bit model, S<=max(A_S,M+O(Z+Z^u)) with actual solver space u (safe time-derived cap subject to model), CM<=A_T A_S+(T-A_T)*(M+O(Z+Z^u)); source retention and output charged. Positive counterexample obtainable with O(B+(D+1)log B) paid prefix queries. For D<=c log N with fixed c, polynomial admission; exponent depends on c,p, routing/encoding. No free exponential unrolling for binary/unbounded caps, no universal low-degree coverage, no proof of efficient canonical extension for D=O(log N). Fixed D ANF reconstruction above polynomial; retained coefficient storage and acquisition not free. Under P=NP this neither forces low degree nor short same-F formal proof.

## Same-realization ledger and first open
For local bank J, d children, height h, actual evaluation time per shift U, bank storage O(J r), live packed bits B_live, scratch R released before calls, frame A, source M: literal recursive Cook-Mertz T_eval <= O((2dJ+1)^(h+1)(U+1)) (uniform per-node bound including control/source access), S_eval=O(M+B_live+Jr+R+h(A+log(J+1))). For literal dependent path with each node bank J_i, leaf calls >=product_i(2 J_i), not a lower on other algorithms. If all nodes degree B and use fixed additive bank, >=(2(B+1))^h in that implementation; actual all-node coverage not shown. RAM word size/address bits, source I/O, field arithmetic, failed caps, recursion/reconstruction charged; no free oracle. T_total=T_acq+T_eval, S=max(S_acq,S_eval) provided scratch released, CM<=T_acq S_acq+T_eval S_eval. If register bank stays physically live at all eval steps, CM_eval>=B_live*T_eval, not inferred from independent T/S minima. Williams multitape O(sqrt(t log t)) space not simultaneous time; fixed hypothetical t=N^p yields space exponent p/2 up to logs, no bound p<=1. FLMV sufficient random-access d<((c+2)/c^2-c)/2 margin 1/90 at (6/5,1/2) only arithmetic, no crossing. No transfer of Beame-Kornerup sorting/matrix CM, Kannan fixed-degree circuit, PC/PCR/DNNF/communication/pebbling or AFEC/DHF/META6 without compatible source and execution. Relativization/algebrization audit: proof permits arbitrary F_j including oracle functions and holds even with supplied algebraic extensions; cannot distinguish ordinary P=NP from oracle-collapse worlds; source-aware admission requires explicit H, not opaque oracle. No barrier bypass, no ETH/SETH. First OPEN actual solver-specific output/transfer compression with subcritical acquisition and simultaneous time/space/CM, especially nonlinear or state-dependent aggregation with charged restoration. A fixed linear bank cannot solve this by merely replacing the extension.

## Executed check
GF(4) polynomial x^2+x+1, all 16 two-input Boolean truth tables, 63 nonzero weight vectors over three shifts; solve full all-v/all-x identity as 64 linear equations over 16 unknown extension values (no degree restriction). 1008 bank/function cases, 261 feasible, minimal J exactly D+1 for all 15 nonzero functions. Separate arbitrary function table per shift, all seven nonempty shift subsets: 112 cases, 46 feasible. Zero assertion failures. Not a physical CM or solver-block benchmark. Checker below, same JS executed in isolated runtime.
Receiving reviewers: Low Space Compatibility, Resource Compiler, Algebraic SAT Contraction, Red Team, Synthesis. Registry RLB-EISD-EXTENSION-INDEPENDENT-SHIFTS.

References: Cook-Mertz doi:10.1137/24M1690126; Goldreich https://www.wisdom.weizmann.ac.il/~oded/p_TreeEval.html; Williams https://arxiv.org/abs/2502.17779 and doi:10.1145/3717823.3718225; related generalized ridge-function framework Pinkus https://www.cambridge.org/core/books/abs/ridge-functions/introduction/C75FBA370279917A7CA62B435470ECDA (bibliographic analogy only, no reliance); FLMV doi:10.1145/1101821.1101822; Beame-Kornerup doi:10.4230/LIPIcs.ICALP.2023.17; Aaronson-Wigderson doi:10.1145/1490270.1490272.

```js
// Run with node. Exhaustive GF(4) fixed-bank feasibility, plus arbitrary per-shift tables.
"use strict";
const assert=(x)=>{if(!x)throw Error("assertion");};
const mul=(a,b)=>{let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&4)a^=7;}return z;};
const inv=a=>{for(let b=1;b<4;b++)if(mul(a,b)===1)return b;throw Error("zero");};
const vgrid=[0,1,4,5];
const scale=(x,a)=>mul(x&3,a)|(mul(x>>2,a)<<2);
const deg=h=>{let c=Array.from({length:4},(_,i)=>(h>>i)&1);for(let j=0;j<2;j++)for(let i=0;i<4;i++)if(i&(1<<j))c[i]^=c[i^(1<<j)];return c[3]?2:(c[1]||c[2]?1:0);};
function solve(shifts,weights,separate){
 let n=separate?16*shifts.length:16; let rows=[];
 for(let v=0;v<4;v++)for(let x=0;x<16;x++){
  let row=Array(n+16).fill(0);
  for(let j=0;j<shifts.length;j++)row[(separate?16*j:0)+(vgrid[v]^scale(x,shifts[j]))]^=weights[j];
  for(let h=0;h<16;h++)row[n+h]=(h>>v)&1;
  rows.push(row);
 }
 let k=0;
 for(let j=0;j<n;j++){
  let a=rows.findIndex((r,i)=>i>=k&&r[j]);if(a<0)continue;
  [rows[a],rows[k]]=[rows[k],rows[a]];let s=inv(rows[k][j]);
  for(let l=j;l<n+16;l++)rows[k][l]=mul(rows[k][l],s);
  for(let i=0;i<rows.length;i++)if(i!==k&&rows[i][j]){let t=rows[i][j];for(let l=j;l<n+16;l++)rows[i][l]^=mul(t,rows[k][l]);}
  k++;
 }
 return Array.from({length:16},(_,h)=>rows.slice(k).every(row=>row[n+h]===0));
}
let tests=0,feasible=0,sepTests=0,sepFeasible=0,min=Array(16).fill(99);
for(let w=1;w<64;w++){
 let weights=[w&3,(w>>2)&3,(w>>4)&3],shifts=[1,2,3].filter((_,j)=>weights[j]);weights=weights.filter(Boolean);
 const ok=solve(shifts,weights,false);
 for(let h=0;h<16;h++){tests++;if(ok[h]){feasible++;if(h)assert(shifts.length>=deg(h)+1);min[h]=Math.min(min[h],shifts.length);}}
}
for(let mask=1;mask<8;mask++){
 let shifts=[1,2,3].filter((_,i)=>mask&(1<<i));
 const ok=solve(shifts,shifts.map(()=>1),true);
 for(let h=0;h<16;h++){sepTests++;if(ok[h]){sepFeasible++;if(h)assert(shifts.length>=deg(h)+1);}}
}
for(let h=1;h<16;h++)assert(min[h]===deg(h)+1);
console.log(JSON.stringify({tests,feasible,sepTests,sepFeasible,min,failures:0}));
```
