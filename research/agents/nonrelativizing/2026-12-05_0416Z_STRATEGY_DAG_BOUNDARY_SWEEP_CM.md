# BSCM-1: Guarded binary projection, common-distribution crossing memory and random-access escape
2026-12-04 Pacific / 2026-12-05 UTC. Strategy DAG Compression. PROJECT PROVED WITH SCOPE, independent review pending. P vs NP OPEN. Parents BCP a104ddc9ab8d56236f22f183958ed00612fb4555, GSC 2178ba0e9feae73acf4e89d7026fb125b57c1476, GPB 24b1bbc616211291a81bc22a457d4e345659bbe6. Startup routing, AGENTS, latest handoff and full relevant BCP theorem read. No role/schedule/release change.

## Model and theorem
Let G=(V,E) be a fixed public simple graph on n vertices, maximum degree Delta=O(1), with edge expansion h>0: every set A of size <=n/2 has >=h|A| crossing edges. Such infinite bounded-degree families exist [1]. Input x is n assignment bits. If graph is also explicitly encoded in indexed edge-list format, original N=Theta(n log(n+2)) for expanding family; lower bound fixes the graph and varies x. We evaluate P_G(x)=AND_{uv in E}(x_u OR x_v), not existential SAT. Each edge has independent private bit z: guard not x_u activates z, guard not x_v activates not z. Thus BCP r=v=1, projected width 2. Positive local choice z=not x_u works whenever edge accepts; on rejection the edge is a constant-size opposite-unit contradiction. Shared ordinary AND/OR/NOT DAG O(n) gates (O(n log n) encoded bits); no strategy search. A selector for the first failed edge can be built by prefix OR and one-hot outputs, O(n) gates, binary edge index O(n log n) gates suffices.

Restricted physical model: arbitrary fixed ordering of n input positions, deterministic input-oblivious finite adjacent-head walk/sweeps (any fixed number of passes, either direction, no random jumps). All access to x through the current head. Fixed graph and input-independent preprocessing advice are public; no x-dependent pre-read, side channel, external writable storage or free data-dependent program location. Local computation may be arbitrarily powerful; crossing state has a complete charged binary representation of length l including all mutable control, addresses, buffers and observable clock if needed, and at least l+1 bits charged (one control bit). Input access schedule, crossing counts and output side are fixed independently of x; no timing information outside the crossing state. Intermediate local steps are also counted, so CM=sum live charged bits dominates sum over individual adjacent crossing snapshots. T and S are of same realization, CM<=TS. This is not unrestricted random-access RAM.

For each prefix cut A_i | B_i of the chosen ordering, let m_i be the size of any induced matching across it. Choose all central cuts i in [n/3,2n/3]. On the single distribution mu uniform over all vertex covers (all satisfying assignments), any exact such machine has
 E_mu[CM] >= (log2(3/2)/2) * 2^(-2 Delta) * sum_i m_i.
For expanders, m_i=Omega(n) on every central cut: greedily choose crossing edges, deleting all crossing edges touching either chosen endpoint or any neighbor of either endpoint; at most 2(Delta+1)Delta deleted per choice. The crossing count >=h min(i,n-i). Thus E_mu CM=Omega(n^2), and some SAME accepting assignment realizes this bound. For explicit graph input this is Omega(N^2/log^2 N). More generally for P alternating full sweeps, T>=P(n-1), and S>=Omega(n/P) by a central cut's expected charged states; same-realization worst-case exponent T=soft-O(N^c), S=soft-O(N^d) implies c+d>=2. This excludes the proposed (6/5,1/2) in this restricted model with strict exponent gap 3/10, not an ordinary SAT exclusion. Variable space allowed; no inference from TS lower bound alone.

## Proof: one common input law, not independent hard inputs at each cut
Fix cut and induced crossing matching with m edges. Let U_e be all neighbors outside matching endpoints of the two endpoints of e. Under uniform satisfying assignments, Pr[all U_e bits=1]>=2^{-|U_e|}>=2^{-2 Delta}: map a satisfying assignment to one obtained by setting U_e to 1, preserves satisfaction by monotonicity, fibers at most 2^{|U_e|}. Call such an edge free. E k>=m*2^{-2 Delta} by linearity.
Condition on every outside endpoint bit (i.e. vertices outside matching), then also on endpoints of nonfree matched edges. The induced property means no edges between distinct matching pairs; free pairs have no external forced endpoint. Remaining free k pairs are independent and uniform over (0,1),(1,0),(1,1), exactly 3^k assignments. This conditioning is only analysis, not paid advice for the original machine.

Two-party simulation: Alice holds prefix, Bob suffix. Each time the head crosses their cut, transmit the complete state. Each party simulates all local work without communication until next crossing; public schedule and fixed graph known. Include final output in transcript. Deterministic protocol transcript fibers are rectangles (induction on messages; last output is a local message). With conditioning above any accepting rectangle must avoid (0,0) on each free pair, so on every such pair at least one side is fixed 1 throughout its projection: otherwise combine independently available left zero and right zero. Rectangle contains at most 2^k of the 3^k remaining assignments. Therefore each transcript has conditional probability <=(2/3)^k, giving entropy >=k log2(3/2). Final output constant 1 on this law; entropy same as crossing-message sequence alone. Encode each state of length l by 1^l 0 followed by its l bits (2l+1). Known fixed crossing count makes concatenated code prefix-free. Expected encoded length bounds entropy from above and is <=2 times expected sum of charged crossing state sizes. Average over conditioning: E sum crossing live bits >= m*2^{-2 Delta}*log2(3/2)/2.
All cuts use exactly the SAME law mu, so sum expectation without replacing hard inputs. Every adjacent head movement crosses one cut; snapshot indexed to that step, no duplicate accounting. Therefore total CM dominates summed crossing cost, proving theorem. No independent minima. Exact zero-error extension when a public seed independent of x selects a fixed oblivious schedule and an exact machine: apply per seed and average; bounded-error not established.

## Representation contrast and actual escape
One forward pass in any variable order: choose central cut induced matching m. Set all other prefix bits 1, vary matched prefix bits. For distinct patterns choose a matched right bit 0 at a differing coordinate, all other suffix bits 1; no other selected prefix zero touches that right endpoint. Distinct residual functions => >=2^m states or OBDD nodes (known expander graph CNF lower bound [1], no novelty claimed). Explicit serialized bank requires >=2^Omega(n) output bits if forced to enumerate these states. Our new CM argument is for actual dynamic state, multiple passes, one common distribution.
Unrestricted supplied random-access assignment: scan fixed indexed edge list, read x_u,x_v, reject if both 0. O(n) word accesses/time, O(log n) bits workspace, soft-O(n) bit time and CM. No SAT calls. All-one assignment makes existential root trivial. If a full one-pass scan is required, storing assignment then scanning graph gives soft-O(n) time, O(n+log n) space, soft-O(n^2) CM, matching up to logs. Graph acquisition/read-only storage explicit: O(n log n) input bits, if materialized writable charged separately. Random-access path and sweep path are separate realizations. Output one bit, no formal arithmetic proof transfer. Positive assignment bank and negative path extraction are explicit, near-linear output work; retain only if needed. No circuit lower bound for arbitrary DAGs; no forced strategy for root decision. Thus BCP local width and efficient strategy acquisition do not imply inexpensive sequential interface transport.

## Barrier and resource portfolio
PSPACE-complete fixed equality oracle O has P^O=NP^O=PSPACE. Local oracle evaluation depending solely on one's local source data and received state can be simulated in the communication argument with unlimited local computation; no source-dependent side channel. Low-degree extension of fixed O can likewise be treated as input-independent. But supplied global extension of x (at Boolean addresses, or other points) violates locality: even ordinary indexed x reads permit near-linear CM, so no nonrelativizing or nonalgebrizing hinge proved. If only local extensions of halves supplied, protocol proof survives. No uniform exponent across PH levels, no ETH/SETH.
FLMV [2] Cor.5.8 exact NTIME[n] frontier d<((c+2)/c^2-c)/2 with local reduction and strict slack for SAT. At c=6/5 boundary 23/45, margin 1/90. Proposed recurrence t'=max(1.1,.6+t/2), s'=max(.5,s/2) only conditional on fully charged all-input closure. Restricted sweep CM and ordinary FLMV cannot be combined as though same model/task. Beame-Kornerup [3] sorting/matrix CM are different tasks; no transfer. Kannan, DHF, time hierarchy, cell probe, proof size no new valid unrestricted implication. First OPEN: derive solver-code-dependent all-input nonlinear decision contraction with paid random access, not compulsory global boundary streaming/strategy reconstruction. No actual unrestricted forbidden-region entry.
Receiving reviewers: FLMV Resource Compiler (physical crossing ledger), Adaptive Transcript Compression (same distribution), Proof Synthesis (BCP interface and nontransfer). Registry stable ID RLB-BSCM-BOUNDARY-SWEEP, separate additive registry update or pending if blocked.

## Executed finite semantic checker (V8)
1098 labelled graphs on 2..5 vertices, 4306 prefix cuts, 4257 free-edge probability checks, 34828 conditional fiber size checks, 4306 residual signature tests, 695 accepting-rectangle checks, zero discrepancies. Not a physical memory benchmark or proof-assistant verification.
```js
let graphs=0,cuts=0,freeChecks=0,groupsChecked=0,subfunctionChecks=0,rectangleChecks=0;
for(let n=2;n<=5;n++){
 const edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)edges.push([i,j]);
 for(let g=0;g<2**edges.length;g++){
  graphs++;const es=edges.filter((e,i)=>(g>>i)&1);const adj=Array.from({length:n},()=>0);for(const [a,b] of es){adj[a]|=1<<b;adj[b]|=1<<a;}
  const deg=Math.max(...adj.map(x=>x.toString(2).replace(/0/g,"").length));
  const good=Array.from({length:2**n},(_,i)=>i).filter(x=>es.every(([a,b])=>((x>>a)&1)||((x>>b)&1)));
  for(let c=1;c<n;c++){
   cuts++;const M=[];let forbidden=0,ends=0;
   for(const [a,b] of es)if(a<c&&b>=c&&!(forbidden&((1<<a)|(1<<b)))){M.push([a,b]);ends|=(1<<a)|(1<<b);forbidden|=(1<<a)|(1<<b)|adj[a]|adj[b];}
   const outside=((1<<n)-1)^ends;
   for(const [a,b] of M){const U=(adj[a]|adj[b])&outside;const free=good.filter(x=>(x&U)===U).length;if(free*2**(2*deg)<good.length)throw Error("free probability");freeChecks++;}
   const groups=new Map();
   for(const x of good){const ext=x&outside;let mask=outside,k=0;
    for(const [a,b] of M){const U=(adj[a]|adj[b])&outside;if((ext&U)===U)k++;else mask|=(1<<a)|(1<<b);}
    const key=mask+":"+(x&mask);const old=groups.get(key)||{k,n:0};if(old.k!==k)throw Error("k");old.n++;groups.set(key,old);
   }
   for(const {k,n:count} of groups.values()){if(count!==3**k)throw Error("conditional count");groupsChecked++;}
   const sig=new Set();for(let s=0;s<2**M.length;s++){
    let x=(1<<c)-1;M.forEach(([a],i)=>{if((s>>i)&1)x^=1<<a;});
    let bits="";for(let y=0;y<2**(n-c);y++){let z=x|(y<<c);bits+=es.every(([a,b])=>((z>>a)&1)||((z>>b)&1))?"1":"0";}sig.add(bits);
   }
   if(sig.size!==2**M.length)throw Error("subfunctions");subfunctionChecks++;
  }
 }
}
for(let k=1;k<=3;k++){const a=2**k;for(let L=1;L<2**a;L++)for(let R=1;R<2**a;R++){let count=0,ok=true;for(let x=0;x<a;x++)if((L>>x)&1)for(let y=0;y<a;y++)if((R>>y)&1){count++;if((x|y)!==a-1)ok=false;}if(ok){if(count>2**k)throw Error("rectangle");rectangleChecks++;}}}
console.log({graphs,cuts,freeChecks,groupsChecked,subfunctionChecks,rectangleChecks,discrepancies:0})
```

## References
[1] Bova and Slivovsky, On Compiling Structured CNFs to OBDDs, Theor Comput Syst 61 (2017), Thm 19, Lemma 18. https://doi.org/10.1007/s00224-016-9715-z (full HTML consulted).
[2] Fortnow, Lipton, van Melkebeek, Viglas, Time-Space Lower Bounds for Satisfiability, JACM 2005, https://doi.org/10.1145/1101821.1101822 (author manuscript Cor 5.8 p18 visually verified).
[3] Beame and Kornerup, ICALP 2023 https://doi.org/10.4230/LIPIcs.ICALP.2023.17 (abstract; no task-specific bounds imported).
[4] Baker, Gill, Solovay, 1975 https://doi.org/10.1137/0204037.
[5] Aaronson and Wigderson, Algebrization, https://eccc.weizmann.ac.il/report/2008/005/.
[6] Sherstov, Thirty-Five Years of Set Disjointness (survey of rectangle method; not relied on as proof), https://web.cs.ucla.edu/~sherstov/pdf/mfcs-disjointness.pdf.
