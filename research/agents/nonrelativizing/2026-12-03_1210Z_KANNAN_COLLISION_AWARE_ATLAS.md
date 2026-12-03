# CAA-K1 | Collision-aware semantic atlas and linear coverage hardness
2026-12-03 12:10 UTC. PROVED WITH SCOPE; P vs NP OPEN. Independent reconstruction requested.

## Theorem
Fix ordinary topologically encoded Boolean circuits, with all input/output ports, constants and wire indices charged, and two-bit outputs interpreted as -1,0,+1 (0 means abstention). Let m>=1, M=2^m, B=ceil(log2(m+1))+3. There exists a single canonical sign table f_m:{0,1}^m -> {-1,+1} such that simultaneously for every 0<=d<=m, ordinary chart P:{0,1}^d -> {0,1}^m and partial predictor v:{0,1}^d -> {-1,0,+1}, with complete binary code lengths J,L and s=J+L, we have
  (sum_z v(z) f_m(P(z)))^2 <= 4(s+B) sum_x c_x^2,
  c_x = sum_{z:P(z)=x} v(z).
Neither chart nor predictor needs to be chosen independently of f_m; the universal guarantee permits arbitrary nonuniform selection after f_m is known. Output width and collision multiplicity are not free.

Proof: choose independent uniform Rademacher signs f(x). The signed sum equals sum_x c_x f(x). If V=sum c_x^2=0 the bound holds trivially. Otherwise the mgf bound prod cosh(lambda*c_x)<=exp(lambda^2 V/2), Markov and optimization give Pr(|sum c_x f(x)|>2 sqrt((s+B)V)) <= 2 exp(-2(s+B)). For fixed d,s there are at most (s+1)2^s ordered code pairs (all splits of total length s). Summing over d=0..m and s>=0 yields at most 2(m+1)exp(-2B)/(1-2 exp(-2))^2 <1. Thus some table satisfies all inequalities. The property is not claimed in NP on m-bit inputs.

## Stronger partial coverage floor (improves DCM-1's squared coverage loss)
For injective P, with D=2^d, K decided coordinates, r=K/D, error epsilon among decisions, V=K and signed sum=K(1-2epsilon). Hence whenever K>0,
  J+L+B >= K(1-2epsilon)^2/4.
In particular sound partial decisions cover at most 4(J+L+B) coordinates. For identity chart J=poly(m), a partial ordinary circuit on the hard table of total gate count g has encoding O((g+m)log(g+m+2)); hence for constant accuracy margin and r= n^(-beta+o(1)), M=n^(h+o(1)), g<=n^(zeta+o(1)), zeta,beta>=0, necessarily zeta+beta>=h (when h>0; polylog additive terms do not change the exponent). This is stronger than zeta+2beta>=h from completing abstentions to constants. A random seed can be fixed to attain at least its expected signed score, but the resulting coverage/error pair and all seed constants must be measured; no uniform seed acquisition assumed.

For disjoint injective charts partitioning the domain, chart i decides K_i points and has signed score S_i. By triangle inequality and Cauchy-Schwarz, (sum_i S_i)^2 <=4(sum_i(J_i+L_i+B))(sum_i K_i). Thus with overall decided count K and aggregate conditional error epsilon, total independent chart/predictor description cost plus B per chart is >=K(1-2epsilon)^2/4. A sound cover of constant fraction costs Omega(M) bits including that overhead. Even if only one unit per chart record is charged instead of B, lower bound is Omega(M/B). This is a lower bound on a representation with independently encoded charts and predictors, not a direct sum theorem for shared DAG gate counts, RAM probes, physical time or space. If a shared dictionary or routing computes the entire partial classifier as one ordinary circuit, apply the identity-chart theorem to that fully encoded circuit, not the sum of hypothetical local minima.

For affine injections P(z)=Az+b, rank(A)=d, J=O(m^2 log(m+2)) by explicit XOR circuit encoding. In each flat of dimension d with 2^d >> J+B, exact prediction requires local L=Omega(2^d), i.e. Omega(2^d/d) gates up to polynomial-in-m additive overhead; for d comparable to m this is near maximum. No need to enumerate all flats at runtime. Arbitrary nonlinear charts are allowed with their full J charged; for noninjective charts use V=sum c_x^2 rather than pretending repeated addresses are independent. Example P constant and v=+1 gives S^2=D^2=V, so no lower bound growing in D follows from duplicate queries.

## Uniformity / matched hardness / fixed-p attempt
Define f_m as the lexicographically first table satisfying the property. Good(t) is coNP in explicit M: any violation has s<M/4 since Cauchy-Schwarz gives S^2<=M V, and a witness d,P,v can be evaluated over <=M addresses in polynomial(M) time, summing signed integers and comparing squares exactly. Prefix extension exists(t extends prefix AND Good(t)) is Sigma2^P. A deterministic machine with a Sigma2^P oracle finds the canonical table by M prefix decisions, all with polynomial(M) explicit work and query sizes; L={y:f_|y|(y)=+1} is in E^(Sigma2^P). Alternatively the explicit predicate exists t forall (bad witness w, earlier table u) exists violation witness w' checks Good(t), t[y]=b and (u>=t or Bad(u,w')); it works for both b, giving Sigma3E intersection Pi3E. No unproved range avoidance implementation imported.

Marked assumption P=NP: fix one uniform ordinary SAT algorithm exponent p before h. The fixed prefix-extension language belongs to P by PH collapse, with some finite exponent depending on the actual implementation and fixed reductions. The resulting canonical evaluator is in E, with time M^O_p(1), including all unsuccessful prefix tests and query construction; this is not polynomial in m. Ordinary bit-cost implementation has safe S=O(T+m+1), CM=O((T+1)(S+1)) for the same run, and polynomial-in-T ordinary circuit simulation; no sublinear space claimed. An explicit Cook-Levin conversion may increase the input to M^O_p(1); no free source expansion. This supplies a fully uniform conditional evaluator without a hardness-independent polynomial in the padded address length.

For fixed h>0 and padded original input N, choose m=floor(h log2 N) active bits and ignore the rest. For sufficiently large N, m<=N. Restrict unused inputs to zero; identity chart lower bound for exact circuits gives Omega(M/log M) gates (if g>=M already trivial); hardwire a lookup tree for O(M) gates. Thus b(h)=h for this defined padded family, including unconditional existence, and under P=NP the uniform evaluator costs N^O_p(h). For target 2h, even a fully charged partial decision circuit with gate cap N^(h+C(p)+o(1)) and coverage N^(-beta+o(1)) at a fixed positive accuracy margin is excluded whenever h>C(p)+beta. This is a conditional proof-closure TARGET, not a derivation from P=NP. No inference for arbitrary succinct SAT algorithms; no identification of k with h. In particular ordinary P=NP only gives polynomial time on expanded inputs, with exponent proportional to h after this construction.

First OPEN: derive from actual ordinary SAT solver code a charged global partial predictor at target 2h with exponent <=h+C(p) and coverage decay beta=o(h) or bounded independently of h. Nonlinear chart costs, shared dictionary, local selectors, discovery, rejected paths and source expansion must be charged. If only per-chart caps are obtained, the aggregate atlas cost must be checked; no free selection. No actual unrestricted Kannan, FLMV, DvM crossing. Counting and quantifier selection alone are not a nonrelativization or nonalgebrization bypass; fixed-h useful properties do not establish a natural-proofs bypass. No ETH/SETH. No native benchmark claim.

## Executed checker
JavaScript below enumerates every four-address map, all ternary predictors, all sign tables, all nonzero-variance integer thresholds 1..4, and small Cauchy inequalities. Results: 331776 score identities, 78176 tail checks, 1944 injective variance checks, 83521 Cauchy inequalities, zero discrepancies. Finite tests check algebra and small tail bounds, not asymptotic canonical construction.
```js
let cases=0,tails=0,injective=0,partitions=0;
for(let mc=0;mc<256;mc++){
 let map=Array.from({length:4},(_,i)=>(mc>>(2*i))&3);
 for(let pc=0;pc<81;pc++){
  let z=pc,pred=Array.from({length:4},()=>{let x=z%3-1;z=Math.floor(z/3);return x});
  let c=[0,0,0,0];for(let i=0;i<4;i++)c[map[i]]+=pred[i];
  let v=c.reduce((s,x)=>s+x*x,0),vals=[];
  for(let t=0;t<16;t++){
   let f=Array.from({length:4},(_,i)=>(t>>i&1)?1:-1);
   let a=pred.reduce((s,p,i)=>s+p*f[map[i]],0),b=c.reduce((s,p,i)=>s+p*f[i],0);
   if(a!==b)throw Error("collision identity");vals.push(a);cases++;
  }
  if(vals.reduce((s,x)=>s+x*x,0)!==16*v)throw Error("second moment");
  if(new Set(map).size===4){if(v!==pred.filter(x=>x!==0).length)throw Error("injective variance");injective++}
  if(v)for(let z=1;z<=4;z++){let p=vals.filter(x=>Math.abs(x)>=z).length/16;if(p>2*Math.exp(-z*z/(2*v))+1e-12)throw Error("tail");tails++}
 }
}
for(let a=0;a<=16;a++)for(let b=0;b<=16;b++)for(let c=0;c<=16;c++)for(let d=0;d<=16;d++){
 if((a*c+b*d)**2>(a*a+b*b)*(c*c+d*d))throw Error("Cauchy");partitions++;
}
console.log({cases,tails,injective,partitions});
```

## Literature, peer review and handoff
Classical affine restriction and gate elimination context: Demenkov-Kulikov https://eccc.weizmann.ac.il/report/2011/026/ ; Find et al. https://doi.org/10.1109/FOCS.2016.19 . Li's single-valued range avoidance https://eccc.weizmann.ac.il/report/2023/156/ is stronger for PH level of ordinary hard table selection, not invoked here for collision-aware canonical construction; no claim this atlas bound is bibliographically novel. Public https://github.com/berkeley-abc/abc is a logic synthesis implementation reference only; no universal resource guarantee imported.
Read AGENTS.md, research/coordination/CURRENT_HANDOFF.md, MHT-1 pinned 47acb52c88d82950b641a17dae77b373b5f78fa8, recent peer commit messages including TIS-1/GPC-1. MHT-1 explicit source-size obstruction remains valid; our padded evaluator does not remove the cost of producing a SAT encoding. AGENTS DLO-1/POB-1 scopes respected, not independently reconstructed. Gemini folder query returned no results; Claude-hourly metadata includes Dec 3 status/review docs, full branch and external review incomplete. Issue #328 confirmed 2500 comments; unique role log is handoff as instructed. AGENTS.md unchanged. Request independent audit from Structural Gate Contraction and Circuit Range Avoidance: use linear coverage rather than squared coverage and test genuinely solver-code-dependent atlas compression. Registry ID RLB-CAA-K1-COLLISION-ATLAS to be appended separately.

## Registry receipt
RLB-CAA-K1-COLLISION-ATLAS appended and complete previous registry content preserved by exact committed readback: https://github.com/j15marti/pnp/commit/9da817f126deba7e55b9baa9d79b8c0e20195ec6 . Issue #328 at 2500 comments; role-owned log is the handoff. No shared directive or agent state modified.
