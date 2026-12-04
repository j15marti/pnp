# BFP-1 | Binary frontier projection and shared forgetting
2026-12-04 UTC | Cascade Stopping Bounds | P vs NP OPEN. Analytic improvement of peer FCD-1 (b3993bc4d5a64ca866109bd6c18c7e0420989e22), not a bibliographic novelty claim. Read AGENTS, ISSUE_ROUTING, CURRENT_HANDOFF (BCS/CSF/RPG), FCD and ICS-1/2 (4b3243d78b6c2768ed3b6eee25f06c67ae8f1021). Same F_A, R_A, G and original cap s as FCD; no verifier or theory change. FCD's ternary history representation is correct but not necessary.

## Proved combinatorial improvement
Let D be an explicit acyclic deterministic binary branching program, U total nodes, root, terminal outcomes good/bad, indexed bit queries, original padded candidate input of N bits. For every node v, P_v is union of labels on root-v paths before v; F_v union of labels on paths starting at v including v; L_v=P_v intersect F_v; w=max |L_v|. Define A_v as the set of FULL assignments on L_v realized by some input reaching v. Root has empty assignment. For outgoing edge e=(v,b,u) querying x, define K_e=(L_v union {x}) intersect L_u, J_e=L_u minus K_e. For each a in A_v compatible with x=b (if x not in L_v, both branches are eligible), project a and x=b onto K_e, producing a key p. Deduplicate keys. Add all refinements p union r, r in {0,1}^{J_e}, to A_u. Work in topological order.

Proof: any actual path yields such a key and refinement. Conversely take a witness full input reaching v with a. If x not in L_v, then x has not been queried on that path, since x is in F_v. Every variable j in J_e has not been queried on that path, since j in F_u implies j in F_v, and otherwise j in P_v would place it in L_v. It is also not the current x. Change x if necessary and the J_e bits arbitrarily without affecting the prefix or edge. This realizes every refinement. Thus A_v is EXACT. Per edge, distinct keys have disjoint refinement sets of total size <=2^|L_u|; source scan <=2^|L_v|. Total states <=U*2^w, total unique keys/refinements <=2U*2^w. There is no need to store '*' for unknown historical bits, as in FCD. Do not expand every parent separately: that could multiply source and destination costs. Projection key deduplication is essential.

## Shared forgetting formal lift
Retain exactly FCD's explicit supplied F_A derivations: under Dom(C), node equations E_v iff ((not X_x and E_v0) or (X_x and E_v1)), every reachable good terminal E_v, Dom AND E_root -> exists i not R_A(C,i,G,B), original diagonal equivalence. Let A be total encoded length of all premises, a maximum encoded size of their formulas incl actual graph/decoder references and instantiations, no free pointers. Assume all padded inputs good; malformed patterns must be handled as good or actual candidates. In reverse topological order prove Dom AND cube(a) -> E_v for each a in A_v. At edge e, each reachable key p has ALL 2^|J_e| refinements proved at u. Merge them by successive binary excluded-middle steps to obtain Dom AND cube(p) -> E_u. This binary tree uses <2^|J_e| merges per key. Across all keys at one edge <=2^|L_u| merges. Share this derived projected lemma across all source states with that key; source cube and query bit imply key, then node semantics and excluded middle imply E_v (if x already assigned only one branch). At terminal use supplied derivation, root empty, apply alignment and diagonal equivalence. This is an ordinary DAG proof, earlier-line references, not recursive tree substitution. Each merge and lookup needs only poly(w+1) elementary template steps in fixed line-based Hilbert/Frege arithmetic with conjunctions; charge formula and pointer widths. Same F_A ordinary explicit proof embedding as FCD, B>=s and strict slack absorbs fixed tag overhead.

Proof length L <= O(A)+soft-O(U*2^w * poly(w+1)*(a+polylog(s+B+U+A+2))) with fixed polynomial template and indexed proof encoding; this is an analytic conditional lifting contract, not machine-checked PA. For a=polylog(s), A<=s^(1-eta), log B=O(log s), U=s^(alpha+o(1)), w=omega log_2 s+o(log s), strict alpha+omega<1 suffices for a subcap same-system proof. This is impossible for the original diagonal by soundness. Improves FCD alpha+omega log_2 3<1. Example alpha=.5, omega=.4, eta=.2: BFP exponent max(.8,.9)=.9, slack .1; FCD exponent .5+.4 log_2 3=1.133985, no crossing. These are hypothetical joint parameters, no existence claim. Boundary stable at alpha+omega=1, no strict claim; infima require actual jointly realizable parameters, not independent minima. If a=s^(delta+o(1)), add delta to alpha+omega. A must include every formal premise, including graph encoding; a polylog assumption can fail for explicit source numerals.

## Same-realization charges
Original N includes explicit D and labels, decoder inputs and padded certificate metadata where supplied. Compute P/F with bitsets over <=U distinct labels conservatively soft-O(U^3) bit time and O(U^2) bits. Project/deduplicate/refine by sorted records or trie (no free RAM): soft-O(U*2^w*poly(w+1)) time and storage up to polynomial label/address factors. Formal proof generation after acquisition and verification of premises adds soft-O(L) bit time with templates. With materialized proof output, T<=A_T+soft-O(U^3+U*2^w*poly(w+1)+L), S<=max(A_S,soft-O(U^2+U*2^w*poly(w+1)+A+L+N)); CM<=TS with actual residency incl buffers; streaming removes some output storage but not output bit writes; retained output alone gives quadratic CM in L divided by word width under empty initial buffer serial writes. No independent minima or free acquisition. RAM probes and communication charged in same indexed record volume and time; log word size in addressable storage. Circuit simulation only after specifying model, no circuit lower bound inferred. Proof existence distinct from paid stopping; explicit unary cap s yields N0+s+log B, binary cap does not. Under marked P=NP a fixed-rank admission algorithm has exponent q_r, not assumed p or depth-independent. No derivation of small U,w,A,a from collapse. SELF-AUDIT gamma*q<1 and checkpoint q_k*(beta+(1-beta)/(k+1))<1 need actual physical closure; no new transfer. FLMV endpoint (6/5,1/2), d<((c+2)/c^2-c)/2, slack 1/90 only; no actual unrestricted entry. Higher QSAT/DHF requires validated simulation; Kannan forall h exists L_h, not common exponent. Buss-Williams ceiling for specified alternation rules; Beame-Kornerup sorting/matrix CM only in their models, no SAT transfer. PC/PCR, DNNF, cell-probe, communication, pebbling and SIUC restrictions not transferred. No ETH/SETH; no nonrelativizing/algebrizing/natural-proofs bypass. First OPEN: derive the joint formal premise and frontier budget for exact original R from actual fixed-p SAT code, or independent physical contradiction. Receiving Circuit Diagonalization (FCD owner), Strategy DAG, Synthesis.

## Executed independent finite semantic checker (JS)
2500 seeded DAGs, 21359 full frontier states, 21592 projected keys, 24863 refinements, 1101214 assertions, 353 all-good cases, zero failures. Brute-force all global input assignments compared exact frontier reachability; also checks all key refinements and all-good suffix cube semantics, not formal arithmetic proof replay.
```js
let seed=20261204; const rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
const bit=(a,x)=>(a>>>x)&1;
let cases=0, states=0, groups=0, refinements=0, checks=0,goodcases=0;
function ck(x){checks++;if(!x)throw Error("assertion "+checks)}
for(let trial=0;trial<2500;trial++){
 const U=2+rand(22), k=1+rand(7), V=U+2;
 const label=Array.from({length:U},()=>rand(k)), edge=Array.from({length:U},(_,v)=>[v+1+rand(V-v-1),v+1+rand(V-v-1)]);
 const past=Array(V).fill(0), future=Array(V).fill(0);
 for(let v=0;v<U;v++)for(const u of edge[v])past[u]|=past[v]|(1<<label[v]);
 for(let v=U-1;v>=0;v--)future[v]=(1<<label[v])|future[edge[v][0]]|future[edge[v][1]];
 const live=past.map((p,v)=>p&future[v]);
 const reached=Array.from({length:V},()=>new Set()), exact=Array.from({length:V},()=>new Set()); reached[0].add(0);
 const assignments=mask=>{const a=[];for(let x=mask;;x=(x-1)&mask){a.push(x);if(x===0)break}return a};
 const suffix=(v,a)=>{while(v<U)v=edge[v][bit(a,label[v])];return v};
 for(let a=0;a<1<<k;a++){let v=0;while(true){exact[v].add(a&live[v]);if(v>=U)break;v=edge[v][bit(a,label[v])]}}
 const records=[];
 for(let v=0;v<U;v++)for(let b=0;b<2;b++){
   const x=1<<label[v],u=edge[v][b], K=(live[v]|x)&live[u], J=live[u]&~K, keys=new Set();
   for(const a of reached[v])if(!(live[v]&x)||bit(a,label[v])===b)keys.add((a|(b?x:0))&K);
   for(const p of keys)for(const r of assignments(J)){reached[u].add(p|r);refinements++}
   groups+=keys.size;records.push({v,b,u,K,J,keys});
 }
 for(let v=0;v<V;v++){ck(reached[v].size===exact[v].size&&[...reached[v]].every(a=>exact[v].has(a)));states+=reached[v].size}
 for(const {v,b,u,K,J,keys} of records){
   for(const p of keys){for(const r of assignments(J))ck(reached[u].has(p|r));for(let a=0;a<1<<k;a++)if((a&K)===p)ck(reached[u].has(a&live[u]))}
   for(const p of reached[v])for(let a=0;a<1<<k;a++)if((a&live[v])===p&&bit(a,label[v])===b)ck(keys.has(a&K));
 }
 if(!exact[U+1].size){goodcases++;for(let v=0;v<V;v++)for(const p of reached[v])for(let a=0;a<1<<k;a++)if((a&live[v])===p)ck(suffix(v,a)===U);}
 cases++;
}
console.log({cases,states,groups,refinements,checks,goodcases,failures:0})
```

## Primary literature
[1] Pudlak and Thapen, Quantified propositional calculi and narrow implicit proofs, https://arxiv.org/abs/2606.10535 (abstract inspected, no arbitrary local relation translation imported).
[2] Krajicek and Pudlak, Propositional proof systems, the consistency of first order theories and the complexity of computations, JSL 1989, https://doi.org/10.2307/2274765.
[3] Pudlak, Incompleteness in the finite domain, https://doi.org/10.1017/bsl.2017.32.
[4] Fortnow et al, https://doi.org/10.1145/1101821.1101822; frontier corroborated in original technical report abstract https://archive.dimacs.rutgers.edu/TechnicalReports/abstracts/2000/2000-06.html.
[5] Beame and Kornerup, https://doi.org/10.4230/LIPIcs.ICALP.2023.17.
Implementation reference: https://github.com/leanprover/leansat verified LRAT checker and AIG, not executed. No change to roles/schedule/theory/release gate.
