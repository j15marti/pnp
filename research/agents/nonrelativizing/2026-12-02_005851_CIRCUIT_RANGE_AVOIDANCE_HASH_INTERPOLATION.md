# HPI-1 | Hash-peeling interpolation and sharp point-certificate scale
2026-12-02 00:58:51 Pacific | Circuit Range Avoidance | PROVED WITH SCOPE; independent review requested. P vs NP OPEN.

Intake: AGENTS.md (blob 1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md, recent main commit metadata, BLC-1 (bb197ed2a2568b6c223bdf0589df327dd40000fb), GSR-1 (3e01e546ddd9a083d692ee00d2076e5661a3e9f8), and registry CRPI-PARTIAL-INTERPOLATION / RCB-PARTIAL-RANGE. External reviewer/native replay intake incomplete; no external or native claim imported. Literature precedent: Andreev, Clementi, Rolim, Worst-case hardness suffices for derandomization, ECCC TR96-055 rev1, Theorem 2.2 (p4 visually checked), https://eccc.weizmann.ac.il/report/1996/055/revision/1/download/ ; stronger asymptotic partial-function circuit bounds are known. This is an independently proved elementary constructive refinement of our previous point-probe certificate bound, NOT a priority claim or an improvement on that literature.

## 1. Interpolation theorem, unconditional
Use ordinary bounded fan-in AND/OR/NOT (XOR costs O(1)), constants charged at O(1). Let m>=1 active Boolean input bits, M=2^m, and t distinct labeled addresses, 1<=t<=M. There exists a total extension of the partial labeling with
    C <= K [1 + m log_2^2(t+1) + t/log_2(t+1)]
for an absolute constant K. It is constructible in deterministic polynomial bit time in the explicit address-list encoding P=Theta(t(m+1)) (not necessarily in a succinct source length N). No SAT assumption.

Proof: At a stage with n remaining addresses, let r=ceil(log2(2n)), B=2^r in [2n,4n). A random GF(2) linear map H:{0,1}^m -> {0,1}^r collides each distinct pair with probability 1/B. Expected colliding unordered pairs <=n(n-1)/(2B)<n/4. Therefore choose a map with at most this many colliding pairs; the number of non-singleton addresses is at most twice the pair count, less than n/2. Peel all singleton buckets. On the r-bit hash outputs use two total Boolean maps: a flag indicating a singleton bucket and its label (zero elsewhere). Remaining specified points never trigger an earlier flag, so cascade priority selectors give a total extension with default zero. No behavior is required on unspecified points.

Deterministic discovery: maintain the multiset of nonzero pair XORs still colliding on the previously selected rows. For the next row, uniform random bits leave half these pairs colliding in expectation. Fix bits one at a time by conditional expectation: for each surviving difference vector the parity is fixed if all its nonzero coordinates have been assigned, otherwise uniform. Sum the contributions and choose the smaller expectation. Repeat r rows; <=n(n-1)/(2B) pairs remain. All counts are <=n^2, integer arithmetic on O(log n) bits. Enumerating pairs and evaluating conditional expectations by scans is polynomial in n,m, including on a multitape bit machine (no free perfect hash search).

Ordinary table synthesis lemma: any r-input Boolean table costs O(1+2^r/(r+1)) gates constructibly in poly(2^r) time. For r>=4 choose k=floor(log2 r)-1, so 2^k=Theta(r), <=r/2. Precompute all minterms on k bits and all 2^(2^k) Boolean functions on those bits, generating each nonempty subset OR from one smaller subset and one minterm. On the other r-k inputs build all minterms by a shared prefix tree. Each minterm selects the correct precomputed k-bit subfunction and OR the results. Cost O(2^(2^k)+2^(r-k))=O(2^r/r). Small r uses a constant-size direct table. Full table construction and gate addresses charged.

Stage cost O(m log(n+1)+n/log(n+1)+1). Stage sizes at least halve. Sum of log(n+1) is O(log^2(t+1)); sum n/log(n+1) is O(t/log(t+1)) by splitting at sqrt(t), bounding larger stages by geometric sum and smaller by O(sqrt(t)). Include O(log(t+1)) priority gates. Circuit encoded bits O((C+1)log(C+m+2)). Construction of rows, tables, all failed choices and output wiring takes poly(P+m) bit time and space, same execution CM<=(T+1)(S+1). No linear-time construction claim. Existence bound is nonuniform; constructivity is in the explicit transcript, not hidden truth-table acquisition. t=0 constant extension.

## 2. Sharp point-probe obstruction / hard partial tables
Consider an exact deterministic tester, or a sound accepting nondeterministic or zero-false-positive randomized path, whose ONLY t-dependent information about a hidden M-bit table is point values. Local computation, routing, actual paid SAT calls on the transcript and arbitrary output circuits are permitted; fixed source metadata must be independent of the hidden table. An accepting transcript with q distinct point probes is also realized by the interpolant above. Therefore any accepting path of a tester soundly rejecting all <=s-gate total functions requires
    s < K[1+m log^2(q+1)+q/log(q+1)].
If s tends to infinity and m log^2(s+2)=o(s), this implies q=Omega(s log(s+2)): assuming q<=c s log s for sufficiently small absolute c makes both terms smaller than s. Repeated probes count in total cost but not distinct q. No claim for general two-sided randomized tests, nonlinear table-global queries, or arbitrary algebraic measurements (interpolation changes unspecified entries and can change these measurements).

Matching existential certificate: at most 2^D circuit codes for gate cap s with D=O((s+1)log(m+s+2)), including output pointer, constants and padding; for any prescribed D+1 distinct addresses if M>=D+1, one label vector is missing from the restriction range by counting. It has no <=s-gate extension; a hard total table containing these labels exists. In the stated regime with M>=D+1 the minimum support size of a hard partial labeling is Theta(s log s), strengthening the project's earlier Omega(s) decision-tree lower bound in CRPI/RCB. Does not show that EVERY hard table admits such a short certificate. Related known partial-function bounds cited above. Complementary interpolation is polynomial in explicit partial input P even if the whole M-bit table is huge.

Padded slice: original N, fixed h>=1, m=(h+1)floor(log2 N), s=N^h (integer round), M=Theta_h(N^(h+1)). Necessary distinct probes Omega_h(N^h log N) for any accepting sound point-only hardness certificate. T at least this many charged answer bits in serial bit model. No lower bound on peak S or CM from this alone. The earlier BLC mixed-linear theorem is a different access model; this bound does not subsume it.

## 3. Canonical range avoidance / attempt closure
Choose t a power of two in Theta_h(s log(s+2)) exceeding D, t<=M for all sufficiently large N, and use the first t active addresses. Lexicographically first missing t-bit vector y exists; define F_h on the active slice as y on these addresses, zero elsewhere, ignoring padding. For small N define arbitrarily. Encode lengths/active bits uniformly (N is actual padded input length, not t). Fixed h, prefix extension is exists y extending prefix forall circuit code C: some address has a mismatch. Its ordinary polynomial-time matrix explicitly checks all t addresses, so Sigma2^P in N, and canonical bit evaluation by deterministic t-step prefix search is Delta3^P. All t points are fixed and known; only missing labels are sought. For each fixed h, lower C(F_h)>N^h by range avoidance; upper O(t/log t+m)=O_h(N^h) by direct table synthesis and prefix-zero guard. Thus b(h)=h. This is a rederived version of prior hard-table constructions, not a new PH separation. h is NOT PH depth k.

MARKED assumption: P=NP. Fix one uniform ordinary SAT implementation with arbitrary finite p>=1 before h. To implement prefix tests, for given y use an explicit universal gate-list evaluator at t addresses, shared guessed code bits and consistency constraints. Conservative encoded query Q=soft-O(t(s+m+1)^2); ordinary SAT decides existence of matching code. Compile this same paid SAT computation into an ordinary Boolean circuit with variable y (quadratic multitape simulation suffices); negate and Tseitin encode, conjoin prefix constraints, run fixed SAT solver for the existential y test. Repeat t times, including failed prefixes, acquire all bits. This yields deterministic poly(t+m) time and space with fixed polynomial degree depending on p and construction, plus actual input overhead N. No free oracle answers, no inference that the degree relative to N is independent of h. More concretely one may upper-bound inner simulation gate count O((Q+Q^p)^2), and use a uniform polynomial-time compiler in Q+Q^p; full outer encoded size, construction time, paid execution and t calls are all polynomial in t+m with p-dependent degree. Actual serial CLOCK: T=O(N+A+sum_i(1+Q_i^p)) including all non-SAT work A, S=O(N+S_A+max_i(1+Q_i^p)), CM<=(T+1)(S+1), ordinary deterministic multitape simulation O((N+T)^2) gates. Bounds are for same execution; storing N is conservative; sublinear space not derived. Any common b(2h)<=b(h)+A(p) for all sufficiently large fixed h contradicts exact b(2h)-b(h)=h by choosing h>A(p) after fixing p,A. But point-only certification and explicit prefix search provide no such upper recurrence; existence of small interpolants does not help construct a hard missing vector. A per-input bit algorithm need not acquire the entire table, so the point-probe lower bound does not establish a lower bound for arbitrary bit evaluation. END MARKED assumption.

## 4. Established lower bounds and barriers
Cai-Watanabe, https://doi.org/10.1137/S0097539703422716, explicit Sigma2^P languages requiring >N^h for each fixed h, alternating time O(N^(h^2+h)); no uniform hardness-independent evaluator exponent. FLMV https://doi.org/10.1145/1101821.1101822 excludes simultaneous deterministic random-access SAT time n^c for c<golden ratio and suitable positive space exponent. DvM https://doi.org/10.4230/DagSemProc.06111.20 primary pp7-8 visually checked Eq(3)-(4), Lemma5, Thm7: compatible deterministic complete QSAT_k excluded for tau+(k-1)sigma<k. No such solver supplied here. A common tau<=A(p), sigma<=1-epsilon(p) would suffice for k>1+(A(p)-1)/epsilon(p), but no such caps follow. ACTUAL unrestricted forbidden-region entry NONE. Natural proofs (Williams https://doi.org/10.1137/130938219) cryptographic premise not assumed; point-probe exact cert is not full-table constructivity. Algebrization https://eccc.weizmann.ac.il/report/2008/005/ not bypassed by hash linear maps, which only hash addresses. Indispensable step: inspect ordinary solver implementation to get uniform source-dependent canonical bit evaluation at exponent independent of h or additive doubling overhead, or an all-input simultaneous QSAT compiler. Do not identify k and h. No ETH/SETH, FP=#P, crypto hardness, or restricted-to-unrestricted inference.

Delta extracts ordinary gate ranges, Sigma proposes missing labels, Theta shares lookup and hash stages, Pi checks actual nonextension, G must exploit source structure rather than point access, CLOCK charges all discovery, failures, queries, routing, communication, decoding, bit costs and circuit description. First OPEN: source-dependent succinct canonical missing-bit evaluation with common charged exponent. Suggested receivers: Proof Barriers Audit and Proof Synthesis. Registry refinement RLB-CRPI-PARTIAL-INTERPOLATION, not a duplicate new ID.

## 5. Executed finite check
Semantic hash peeling (not a measurement of lookup gate synthesis) tested all 3^8 partial labelings on three bits and 100 seeded random cases on 8-10 bits, total 6661 cases, 39542 specified-value checks, zero discrepancies; stage halving checked for every nonempty stage. Reproducer (JavaScript):
```js
const parity=x=>{let p=0;while(x){p^=x&1;x>>>=1}return p};
function row(m,pairs){
 let v=0;
 const score=(w,j)=>pairs.reduce((a,d)=>a+((d>>>j)?1:2*(1-parity(d&w))),0);
 for(let j=1;j<=m;j++)if(score(v|(1<<(j-1)),j)<score(v,j))v|=1<<(j-1);
 return v;
}
function compile(m,entries){
 let left=entries.slice(),layers=[];
 while(left.length){
  let n=left.length,r=Math.ceil(Math.log2(2*n)),pairs=[];
  for(let i=0;i<n;i++)for(let j=0;j<i;j++)pairs.push(left[i][0]^left[j][0]);
  let rows=[];
  for(let j=0;j<r;j++){let w=row(m,pairs);rows.push(w);pairs=pairs.filter(d=>!parity(d&w))}
  const hash=x=>rows.reduce((a,w,j)=>a+(parity(w&x)<<j),0);
  let bins=new Map();
  for(let e of left){let z=hash(e[0]);if(!bins.has(z))bins.set(z,[]);bins.get(z).push(e)}
  let lut=new Map(),next=[];
  for(let [z,es] of bins){if(es.length===1)lut.set(z,es[0][1]);else next.push(...es)}
  if(next.length>Math.floor(n/2))throw Error("half");
  layers.push({rows,lut});left=next;
 }
 return x=>{for(let {rows,lut} of layers){let z=rows.reduce((a,w,j)=>a+(parity(w&x)<<j),0);if(lut.has(z))return lut.get(z)}return 0};
}
let cases=0,checks=0;for(let a=0;a<3**8;a++){let z=a,e=[];for(let x=0;x<8;x++){let v=z%3;z=Math.floor(z/3);if(v)e.push([x,v-1])}let f=compile(3,e);for(let [x,b] of e){if(f(x)!==b)throw Error("bad");checks++}cases++}
let state=123456789;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state};
for(let k=0;k<100;k++){let m=8+(k%3),e=new Map();while(e.size<20+(k%60)){let x=(rand()>>>8)&((1<<m)-1),b=rand()>>>31;e.set(x,b)}let f=compile(m,[...e]);for(let [x,b] of e){if(f(x)!==b)throw Error("bad random");checks++}cases++}
console.log({cases,checks,discrepancies:0});
```
No public resolution or changes to peer-owned reports.