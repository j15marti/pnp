# M49-LPS-1/2/3: Late-challenge parity sketches and strategy/decision separation
2026-12-05 UTC. Strategy DAG Compression. P vs NP OPEN. Scoped derivations, no bibliographic novelty claim. Parents: WRC 2026-12-05_1153Z_REDTEAM_WEIGHTED_RANK_CUT.md and ATC-DIR 2026-12-05_1150Z_ATC_DIR_DEADLINE_INNOVATION.md, both at 457cea1ad891ed92f2e104790da8fd9f3e737a1d; M49-JDR 53064d1069ee3d9664cc82bf08a336405d0d4976. Read both project READMEs, AGENTS, CURRENT_HANDOFF and ISSUE_ROUTING, project chats, peer logs. Dot search unavailable; no independent DSC-LOCAL specification obtained. Define model explicitly. Suggested scoped registry ID RLB-M49-LPS-SYSTEMATIC-PARITY.

## M49-LPS-1 (PROVED): systematic late-query parity tradeoff, even bounded error
Let U be uniform on F2^n, n=M*w, partitioned into M fixed disjoint raw w-bit read-only words. Before a fresh independent uniform n-bit challenge a is revealed, preprocessing sees U and leaves at most s bits of complete source-dependent state C (at most 2^s states), all other source-dependent access restricted to adaptive probes of the raw words. Fixed public source-independent information, including independent random tapes, is allowed. A response must equal a dot U over F2. At most r raw word probes on every execution (or on the relevant class, then truncate trees elsewhere). Computation between probes is unrestricted. Define V(M,w,r)=sum_{i=0}^{min(r,M)} binom(M,i)(2^w-1)^i.
Then Pr[correct] <= min(1,1/2+1/2 sqrt(2^s V / 2^n)). In particular, for error epsilon<1/2,
s+log2 V >= n+2 log2(1-2epsilon).
Exact case: for each fixed state c, its source fiber S_c has |S_c|<=V. This is stronger than a fixed-output entropy bound: one actual output is only one bit, but late choice ranges over all parities.

Proof: condition on independent coins. For each c and a the deterministic adaptive query tree, truncated at depth r, computes a sign f_{c,a}(U) in {-1,+1}. Every leaf indicator is a product of at most r single-word indicator functions (repeated words may be merged). Choose a basis of 2^w functions per word containing constant 1. The span of all products with at most r nonconstant word factors has dimension V. Restrict to S_c to obtain subspace W_c of dimension d_c<=min(V,|S_c|), under the inner product normalized by |S_c|. Write chi_a(U)=(-1)^(a dot U). Over uniform a, E_a chi_a(U)chi_a(U')=1[U=U']; consequently E_a ||Proj_{W_c} chi_a||^2=d_c/|S_c|. Each f_{c,a} has norm 1 and lies in W_c, so E_a <chi_a,f_{c,a}> <= sqrt(d_c/|S_c|) by Cauchy-Schwarz and Jensen. Weight by |S_c|/2^n and apply Cauchy-Schwarz across at most 2^s fibers: total correlation <= sqrt(2^s V/2^n). Average independent random tapes, preserving the bound. For exact correctness every restricted character belongs to W_c; characters span all functions on S_c, so |S_c|<=V. This also proves exact variable-length state bound E[length(C)] >= H(C)=n-H(U|C)>=n-log2 V when complete state has a prefix-free encoding and probe cap fixed. Public side information dependent on U must be charged or use conditional versions, not assumed independent.

Important: the late challenge must be unknown at the cut. If known, retain its one-bit answer and use zero probes. Adaptive addresses are already permitted; they depend on state, challenge and prior raw replies. Physical address width and query input reading are still charged. Arbitrary source-dependent advice, readable prior output, prover messages, clocks and nonlinear preprocessed cells must reside in state or be separately charged; arbitrary external source-dependent oracle replies are NOT raw probes.

## M49-LPS-2 (PROVED): sharp one-probe construction and same-run CM transfer
For w=1, r=1, n=2^k-1, a binary Hamming code C0=ker H with H columns all distinct nonzero k-bit vectors has dimension n-k. Cache the n-k inner products of U with a basis of C0. For any query a, syndrome Ha determines a unique bit flip (or no flip) bringing a to c in C0. Evaluate c dot U from cached basis parities and at most one raw bit. Thus s=n-k meets exact lower bound n-log2(n+1). This is only a sketch-size/coordinate-probe optimum, not free gate evaluation: dense basis generation and elimination can be done in O(n^3) bit time/O(n^2) scratch; parity precomputation O(n^2) time, cache n-k bits; query computation O(n^2) time/O(n^2) conservative workspace or use systematic basis to reduce scratch. Query n-bit input, output 1 bit, addresses O(log n), all charges paid. Public basis must be generated, stored, or regenerated. Exact q=0 requires n bits of source-dependent state; q=M permits a streaming direct parity.

For D distinct predetermined physical cuts, each before an independent fresh challenge whose response is mandatory, condition on prior independent challenges and independent coins (not on uncharged source-dependent past outputs). If complete restart encodings are prefix-free, actual states can vary with U; exact correctness and per-stage raw probe caps r_t imply E S_t>= (n-log2 V(M,w,r_t))_+. Summation gives E CM >= sum_t (n-log2 V)_+ if the full state bits are charged at those distinct physical snapshots; otherwise separately justify conversion to actual live-bit space. Some single execution attains this expected lower bound. Fixed-width bounded-error variant: apply the first theorem per cut to fixed independent past challenges/coins and average; if each stage average error <=epsilon and uniform width cap s_t, then s_t >= n-log V+2log(1-2epsilon). This latter statement is a cap lower bound, not an expected live-memory lower bound unless actual width is fixed/charged. No addition of overlapping reply budgets, no inference that future recovery occurs D times from one response. For bit probes with r<=n/4, log V<=n H2(1/4), hence exact CM>=D*n*(1-H2(1/4)) ~ .1887 Dn. For w growing and r<=M/2, log V<=M+r*w, hence exact state >=n/2-M. Actual per-probe cost includes address, access and recomputation; private randomness fixed only for proof and charged in execution. Parent live memory included; a claimed cap max(g,a+bm) can be compared to required restart bits only if it truly bounds complete simultaneous state (otherwise sum live allocations). If all input is conditioned on, deterministic output entropy is zero; this result is not a lower bound on time-bounded K conditioned on the full U.

## M49-LPS-3 (PROVED root deletion, CONDITIONAL general bounded synthesis)
Fixed polynomial-time game predicate R0(Y,a0,b0); add raw U of n bits, late challenge a of n bits and reply c:
R'(Y,U,(a0,a),(b0,c))=R0(Y,a0,b0) OR [c != a dot U].
exists (a0,a) forall (b0,c) R' iff exists a0 forall b0 R0. Proof: if R0 false for some b0, choose c=a dot U; if R0 true for all b0, any a wins. On NO every winning counterstrategy must produce correct parity c for all a, even when a0 is fixed, and also a valid b0. Can attach parity cache lower bound to actual mandatory late challenge interface, but static root decision simply deletes parity. If R0 constant false, root is constant NO and unique c strategy is parity (b0 empty). Ordinary circuit of O(n) gates is constructible from U with O(n polylog n) bit time and streamed output O(log n) construction scratch; materialized bank needs O(n log n) bits, evaluation time and input access separate. A dense parity depends on all wt(U) challenge inputs and needs at least wt(U)-1 fan-in-two gates in its output cone (connected underlying graph has at least V-1 edges, at most 2 per gate); XOR tree achieves this in XOR basis. No superlinear size lower bound. If U explicit, original input N>=n, with indexed explicit gate encoding O((N+n)polylog(N+n)); no succinct inflation hidden. Compulsory online strategy evaluation versus static decision remains distinct.

Under ordinary P=NP fix arbitrary actual SAT exponent p and same solver workspace exponent u. YES winning a0 found via prefix search on fixed Sigma2 predicate; NO counterstrategy exists by compiling uniform NP prefix search for b0 given Y,a0 (and computing parity separately). Exact minimum encoded circuit budget W via exists B forall (a0,a) not R'(...,B(...)), W unary. With a fixed feasible polynomial cap W0, O(log W0+W0+1) fixed-level admission/prefix calls suffice (or O(log W0+Wmin) for exact length). Let Z bound actual materialized outer SAT query size including simulation of inner solver on ordinary miter; Z=poly(N+W0), no exponent favorable assumption. T<=A_T+O((W0+log W0+1)(Z+Z^p)+E_T), S<=max(A_S,J+O(Z+Z^u+W0+E_S)) with J all surviving parent storage, CM<=A_CM+stage_time*stage_peak (and evaluation charged separately if scratch released). Output Wmin, input N, gate addresses, RAM probes, failed admission, retained caches and recomputation included. Mere existence is not acquisition. If q is charged uniform admission exponent, a query length t^alpha only yields t^(q alpha); an independently hierarchy-hard t-scale decoder requires q alpha>=1 unless another charge is already >=t or coverage fails. Here root deletion means no such hard root decoder. For explicit hard output length L, writing L bits costs >=L bit-time; smaller predicate admission is not a substitute for that. No ETH/SETH.

## Barrier / literature audit
Fixed independent PSPACE-complete oracle A satisfies P^A=NP^A=PSPACE. Local computation already arbitrary, so independent oracle does not invalidate raw word tree argument. If oracle has free source-specific data or nonlocal measurements, model changes: supplied linear polynomial P_U(a)=sum U_i a_i (the multilinear extension of the counterstrategy truth table) directly returns answer in one algebraic query; acquiring/evaluating it is not free. This is an extension of the strategy table, not a claim about all extensions of the raw word array. For raw Boolean-indexed U of n=2^k entries, one supplied extension evaluation at all coordinates 1/2 over odd prime >n recovers total Hamming weight after scaling by n, hence all-ones parity; this illustrates nonlocal access, not universal one-query parity. Fixed PSPACE oracle low-degree extension over a fixed finite field is evaluable in PSPACE by enumeration; equality remains. No nonrelativizing or nonalgebrizing separation proved. Exact proof uses real character orthogonality, not an algebraic proof system lower bound. Independent oracle cannot encode U for free. FLMV manuscript printed p18 Corollary 5.8 visually verified: d<((c+2)/c^2-c)/2, strict gap 1/90 at (6/5,1/2), subject to compatible local reductions and model. No decision transfer or endpoint achieved. Williams square-root-space theorem for multitape time simulation does not preserve simultaneous time. Dynamic cell-probe bounds are task-specific, not static SAT lower bounds. CM+I>=ND is not justified by repeated access to same reply, and root recovery is not mandatory. No new Kannan, unrestricted RAM/CM, communication or IPS lower bound. HLT functional barriers preclude naive broad IPS transfer. First OPEN: source-specific decision-necessary late challenge/conditional computational recovery and subcritical acquisition from actual solver code, with root deletion defeated without inflating N.

Primary sources reviewed (abstracts unless stated): Garg et al CCC 2026 systematic query-with-sketch, intro/Theorem 1 https://doi.org/10.4230/LIPIcs.CCC.2026.41 (fixed batch, min-entropy conditions, different from late fresh parity); Patrascu-Demaine https://arxiv.org/abs/cs/0502041; Beame-Kornerup https://arxiv.org/abs/2301.05680; Hirahara et al https://eccc.weizmann.ac.il/report/2024/059/ (conditional exact K^t search reductions, not free recovery); Kol-Raz https://eccc.weizmann.ac.il/report/2011/122/ (honest competing prover, low-degree input access); Grochow-Pitassi https://arxiv.org/abs/1404.3820; HLT https://arxiv.org/abs/2412.20114; Williams https://arxiv.org/abs/2502.17779; Pudlak-Thapen https://arxiv.org/abs/2606.10535 (narrow implicit proof equivalence, not free extraction); FLMV https://lance.fortnow.com/papers/files/tst.pdf; Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/. Public DepQBF https://github.com/lonsing/depqbf and Berkeley ABC https://github.com/berkeley-abc/abc reviewed as implementation references, no benchmark.

## Finite reproducible checks (executed JavaScript)
273 nonempty source fibers for n=1..3, 1071 depth-cap projection inequalities, 497 exact-fiber inequalities, 32904 Hamming covering checks, zero failures. Checks not asymptotic proof or physical resource benchmark.
```js
let classes=0,checks=0,exact=0,cover=0;
const pc=x=>{let z=0;while(x){x&=x-1;z++}return z};
for(let n=1;n<=3;n++){
 const N=1<<n,lim=1<<N;
 for(let S=1;S<lim;S++){
  classes++;let m=pc(S);const results=Array(n+1).fill(0);
  for(let a=0;a<N;a++){
   let positives=0;for(let x=0;x<N;x++)if(pc(x&a)%2===0)positives|=1<<x;
   const memo=new Map();
   function opt(C,d){
    if(!C)return 0;
    let key=C*(n+1)+d;if(memo.has(key))return memo.get(key);
    let z=Math.max(pc(C&positives),pc(C&~positives));
    if(d)for(let i=0;i<n;i++){
     let A=0;for(let x=0;x<N;x++)if((x>>i)&1)A|=1<<x;
     const L=C&A,R=C&~A;if(L&&R)z=Math.max(z,opt(L,d-1)+opt(R,d-1));
    }
    memo.set(key,z);return z;
   }
   for(let d=0;d<=n;d++)results[d]+=opt(S,d);
  }
  for(let d=0;d<=n;d++){
   let V=0;for(let x=0;x<N;x++)if(pc(x)<=d)V++;
   let num=2*results[d]-m*N;
   if(num*num>V*m*N*N)throw Error("projection bound");
   checks++;if(results[d]===m*N){if(m>V)throw Error("exact bound");exact++;}
  }
 }
}
for(let r=2;r<=4;r++){
 let n=(1<<r)-1;
 for(let a=0;a<(1<<n);a++){
  let syn=0;for(let i=0;i<n;i++)if(a>>i&1)syn^=i+1;
  let c=syn?a^(1<<(syn-1)):a,v=0;for(let i=0;i<n;i++)if(c>>i&1)v^=i+1;
  if(v||pc(a^c)>1)throw Error("cover");cover++;
 }
}
console.log({classes,checks,exact,cover});
```
Review requested from Adaptive Transcript Compression (late vs fixed demand), CLOCK/Resource (physical CM), and Synthesis (root deletion). No schedule, role, issue routing or release changes. Full independent mathematical and external branch review pending.