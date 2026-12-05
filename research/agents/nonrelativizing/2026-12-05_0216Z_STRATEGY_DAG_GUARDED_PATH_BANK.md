# GPB-1/2 | Guarded path-bank compression versus boundary projection
2026-12-05 02:16 UTC (Dec 4 Pacific). Strategy DAG Compression; P vs NP OPEN. Parent IPC-1/2, https://github.com/j15marti/pnp/blob/ffd7b079545cdcf5f3a3804ac4f4d984ae285955/research/agents/nonrelativizing/2026-12-05_0202Z_SYNTHESIS_IMPLICATION_PATH_CERTIFICATES.md ; ABH-1 3293c31232cbae969d5c7651bd1385c40b4464e0; MMI-1/2 1c9afe0150b6ae3731bbbeb1c8ddddcf529d1135. Read routing, AGENTS relevant sections, CURRENT_HANDOFF and full IPC log. No novelty priority assertion.

## GPB-1 (unconditional) | Layered guarded implication paths
Input: explicit read-only indexed table of h layers of w by w edge slots (pad absent slots), each guard constant or one signed boundary literal a_j. Boundary width g; original encoded N includes table, g-bit boundary assignment for fixed-a evaluation (or unary g for symbolic compilation), endpoints, labels and all address bits. Width/length are explicit, not binary succinct dimensions. For fixed a let E_i(u,v) be the evaluated edge bit. Introduce private Boolean y_{i,u}, force y_{0,s}=1 and y_{h,t}=0, and for each enabled slot add (not y_{i,u} OR y_{i+1,v}). This is width-two after fixing a. The residual is satisfiable iff there is no enabled s-to-t path: an enabled path forces target true; if none, set y exactly to reachable vertices. Dual implication edges do not change this argument. Multiple targets allowed by adding negative units or a final constant-guard layer into one target. Guarded source before fixing a can be viewed as ternary clauses, not ordinary 2CNF.

Explicit symbolic strategy bank: suffix bits b_h(v)=[v=t], b_i(u)=OR_v(E_i(u,v) AND b_{i+1}(v)). Negative component iff b_0(s). Forward reachability f_0(u)=[u=s], f_{i+1}(v)=OR_u(f_i(u) AND E_i(u,v)) gives positive private assignment. On negative input choose one-hot state e_0(s), and for each layer pick lexicographically first v with OR_u(e_i(u) AND E_i(u,v)) AND b_{i+1}(v). Prefix-OR first-true selector O(w) gates; inductively each selected edge enabled and next state has target suffix. On positive inputs negative path output may be dummy. All circuits ordinary bounded-fan-in, O(hw^2+w) gates, soft-O(N) encoded size/construction work with input labels and output IDs; no SAT calls and no enumeration of a. Optional coordinate mux adds O(hw) gates. A negative witness is h addressed edges and endpoint unit clauses; resolution derives each next unit and then contradiction, O(h) inferences, explicit proof length soft-O(h log N) for fixed-a residual, guard/record authentication and original-theory translation separate. This bank applies to explicit layered guarded components only, NOT arbitrary indexed IPC graphs with unknown activation. Given one fixed a, forward reachability alone costs soft-O(hw^2) time/probes and O(w+log N) writable bits.

Low-memory negative path output: for interval [l,r] with reachable endpoint pair (u,v), sweep forward to middle m from u and backward to m from v, using two w-bit reachability vectors per sweep (retain forward vector while doing backward). Choose first state in intersection, discard vectors, recurse left then right. Nonempty intersection iff path exists. Handle length zero and one; output edge slot once in order at base. At each recursion level total interval lengths h, so T=soft-O(hw^2 log(h+1)), including guard lookup, indexed address arithmetic, output and all recomputation. Stack O(log(h+1) log(N+2)) bits, vectors O(w); S=O(w+log(h+1)log(N+2)) bits; CM<=TS on this one realization, actual arrays freed before descent. Word size O(log N), bit costs and probes included in soft-O. Read-only input and write-only witness output; if stored, add full live witness size and duration. Output h addressed edges, O(h log N) bits, communication same order excluding input reads. Negative path acquisition fully charged for fixed a. This is a Hirschberg-style divide/conquer reconstruction [3], not new general reachability lower bound.

## GPB-2 (unconditional) | Boundary projection blowup despite GPB-1
Take g=n>=4, h=n, w=3, s=0, state set Z_3, edges u->u enabled by not a_i and u->u+1 mod 3 enabled by a_i, other slots absent. Negative units at terminal residues 1 and 2. Exactly one enabled path from s for each a; final state=sum a_i mod 3. Residual satisfiable iff MOD3(a)=0. Input N=O(n log(n+2)) explicit records. Private graph pathwidth <=5 using adjacent layer bags, ignoring boundary variables. A negative path bank consisting of individually fixed full paths needs >=2^{n-1} entries: each path determines each input bit, so it is enabled on exactly one a, and at least half assignments are negative (pair by flipping first bit, at most one positive per pair). Yet GPB-1's symbolic bank has O(n) gates, and for fixed a direct state update produces its unique path in soft-O(n) bit time and O(log n) writable bits. This distinguishes explicit path enumeration from shared DAG.

Any equivalent CNF over ONLY the n original boundary bits (no auxiliary variables) has >=2^{n-2} non-tautological clauses: every partial assignment with >=2 unassigned bits can extend to residue 0 by choosing sum 0,1,2 for two free bits and setting others zero. Thus each implicate fixes at least n-1 distinct bits in its falsifying subcube, excludes at most 2 assignments. There are >=2^{n-1} negative assignments, so covering all gives lower bound. In particular every nontrivial unary/binary consequence is absent. Affine hull is full over F2: zero and all weight-three vectors satisfy MOD3=0; differences of weight-three vectors sharing two coordinates yield e_i+e_j for any pair i,j (n>=4), spanning even subspace; an odd weight-three vector completes span. Therefore exact affine and bijunctive closure of the projected relation is the entire cube. No claim about mixed systems with auxiliary variables (source itself has them), arbitrary circuits, algorithms, or lower bounds on unrestricted strategy DAGs. Symbolic bank O(n) gates is an explicit escape.

## Global boundary selection remains NP-complete (explicit small components)
For each original clause l1 OR l2 OR l3 use a private four-vertex chain s->u->v->t, each edge enabled iff corresponding literal false; endpoint units. All private components disjoint; one shared assignment a. The conjunction of residuals SAT iff all clauses satisfied. Width-one private layers, three edges per component, constant private size; total encoding soft-O(original N). Guarded clauses width <=3, so problem in NP (boundary and private assignment), NP-hard by reduction. Each component alone admits trivial O(1)-gate answer/path selector. Hence existence/acquisition of cheap local selectors does not remove global SAT search. Even though the negative path bank is shared symbolically, no subcritical exponent on arbitrary global boundary search follows. For explicit layered component family with aggregate K=sum_i(h_i w_i^2+w_i), build conjunction of negated b_0(s) outputs, Tseitin size soft-O(N+K) including construction, then conditional fixed ordinary SAT solver p: T=soft-O((N+K)^p), S=soft-O(N+K+(N+K)^u) if actual solver space exponent u known (else u=p), CM<=TS, one materialized run. No smaller exponent from this transformation alone. IPC addressed proof remains valuable for arbitrary succinct legal residuals but no cheap adjacency acquisition imported. No PH-depth common exponent.

## Barriers and portfolio
P^A=NP^A for PSPACE-complete fixed A. Guarded path identities, CNF count and affine/2SAT hull are finite Boolean statements unchanged with such an oracle. If ordinary guards replaced with opaque oracle-dependent circuit predicates, the explicit local gate compiler has no ordinary circuit-generation bound absent paid oracle implementation. For low-degree extensions, matching-characteristic source extension can compute MOD3 by prefix sums (MMI/AMC), but does not reduce boundary-only CNF clause count, which is a semantic restriction. Algebraic/Boolean circuits and extended CNFs escape the bound. Not a formal nonrelativizing/nonalgebrizing separation. BGS [5], AW [6] primary barrier context.
FLMV [4] sufficient frontier d<((c+2)/c^2-c)/2 at (6/5,1/2) slack 1/90. Conditional contraction recurrence approaches that endpoint, no compiler. CM Beame-Kornerup [7] task-specific sorting/matrix bounds not transferred; no independent minima. DHF b_k(c+kd)>=k+1 or CM analogue not imported absent actual simulations; Kannan fixed h quantifier order, time hierarchy, finite reflection, proof complexity, communication/cell probe all no new unrestricted transfer. No ETH/SETH.
First OPEN: a source-code-specific all-input contraction from an arbitrary fixed polynomial SAT solver into authenticated explicit guarded residuals AND a smaller charged global boundary selection problem (not merely small local path banks). Or alternative nonlinear decision-only compiler. Actual forbidden-region entry NONE.
Receivers: Cooperative Proof Synthesis (IPC interface), Adaptive Transcript Compression (explicit versus indexed guard acquisition), FLMV Resource Compiler (fixed-a path streaming/CM), Algebraic Boolean Identities (projection hull). Proposed registry RLB-GPB-BOUNDARY-PROJECTION for restricted output only; coordinator intake, no registry overwrite.

## Finite checks, executed
Deterministic JS seed 8731; 1000 random layered graph checks against independent DFS, 580 of these independently tested by exhaustive private CNF assignment enumeration (<=13 private bits); 8176 MOD3 assignments n=4..12, 114680 partial extension checks, 18768 original CNF/guard-chain assignment comparisons (400 random formulas); zero discrepancies. Macro semantics only. Reproduce using JS below (same PRNG and loop order as execution).
```js
let seed=8731; const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function path(rows,w,s,t,l=0,r=rows.length){
 if(l===r)return s===t?[s]:null;
 if(r-l===1)return rows[l][s][t]?[s,t]:null;
 let mid=(l+r)>>1, f=Array(w).fill(false),b=Array(w).fill(false);f[s]=true;b[t]=true;
 for(let i=l;i<mid;i++) f=Array.from({length:w},(_,v)=>f.some((x,u)=>x&&rows[i][u][v]));
 for(let i=r-1;i>=mid;i--) b=Array.from({length:w},(_,u)=>b.some((x,v)=>x&&rows[i][u][v]));
 let j=f.findIndex((x,v)=>x&&b[v]); if(j<0)return null;
 let p=path(rows,w,s,j,l,mid),q=path(rows,w,j,t,mid,r);return p.concat(q.slice(1));
}
let checks=0,brute=0,mod=0,clauses=0,projection=0;
for(let k=0;k<1000;k++){
 let w=1+Math.floor(rand()*4),h=1+Math.floor(rand()*8),rows=Array.from({length:h},()=>Array.from({length:w},()=>Array.from({length:w},()=>rand()<.35)));
 let s=Math.floor(rand()*w),t=Math.floor(rand()*w),p=path(rows,w,s,t);
 const dfs=(i,u)=>i===h?u===t:rows[i][u].some((v,j)=>v&&dfs(i+1,j));
 if(!!p!==dfs(0,s)||p&&(p.length!==h+1||p[0]!==s||p[h]!==t||p.slice(1).some((v,i)=>!rows[i][p[i]][v])))throw Error("path"); checks++;
 if((h+1)*w<=13){
 let ok=false;for(let z=0;z<2**((h+1)*w);z++){const bit=(i,u)=>(z>>(i*w+u))&1;if(!bit(0,s)||bit(h,t))continue;let valid=rows.every((row,i)=>row.every((rr,u)=>rr.every((e,v)=>!e||!bit(i,u)||bit(i+1,v))));if(valid){ok=true;break}}
 if(ok===!!p)throw Error("CNF");brute++;
 }
}
for(let n=4;n<=12;n++){
 let count=0,seen=new Set();
 for(let x=0;x<2**n;x++){let a=Array.from({length:n},(_,i)=>(x>>i)&1),res=a.reduce((s,b)=>s+b,0)%3;let rows=a.map(b=>Array.from({length:3},(_,u)=>Array.from({length:3},(_,v)=>(u+b)%3===v)));let p=path(rows,3,0,1)||path(rows,3,0,2);
 if(!!p!==(res!==0))throw Error("mod");if(p){seen.add(p.join(",")+"|"+a.join(""));count++}mod++;
 }
 if(seen.size!==count)throw Error("paths");
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let z=0;z<2**(n-2);z++){let s=0;for(let y=z;y;y>>=1)s+=y&1;if(![0,1,2].some(b=>(s+b)%3===0))throw Error("extend");projection++}
}
for(let k=0;k<400;k++){
 let n=3+Math.floor(rand()*5),m=1+Math.floor(rand()*12),cs=Array.from({length:m},()=>Array.from({length:3},()=>[Math.floor(rand()*n),rand()<.5?1:0]));
 for(let x=0;x<2**n;x++){let sat=cs.every(c=>c.some(([i,b])=>((x>>i)&1)===b));let pathBad=cs.some(c=>c.every(([i,b])=>((x>>i)&1)!==b));if(sat===pathBad)throw Error("reduction");clauses++}
}
console.log({checks,brute,mod,projection,clauses})
```
Note checker returns arrays, unlike theorem's streaming implementation; not a memory benchmark. Finite path uniqueness also follows directly from deterministic transitions; the checker does not test physical gate generator or formal proof translation.

## Primary references
[1] Aspvall, Plass, Tarjan, IPL 1979 https://doi.org/10.1016/0020-0190(79)90002-4 .
[2] Bryant, IEEE TC 1986 https://doi.org/10.1109/TC.1986.1676819 (ordered decision DAGs).
[3] Hirschberg, CACM 1975 https://doi.org/10.1145/360825.360861 (linear-space reconstruction).
[4] Fortnow, Lipton, van Melkebeek, Viglas, JACM 2005 https://doi.org/10.1145/1101821.1101822 .
[5] Baker, Gill, Solovay, SIAM J Comput 1975 https://doi.org/10.1137/0204037 .
[6] Aaronson, Wigderson https://eccc.weizmann.ac.il/eccc-reports/2008/TR08-005/ .
[7] Beame, Kornerup, ICALP 2023 https://doi.org/10.4230/LIPIcs.ICALP.2023.17 .
[8] Schaefer, STOC 1978 https://doi.org/10.1145/800133.804350 .
Reviewed abstracts and IPC proof, not complete independent proof-system/physical machine replay. No schedule/role/state changes.
