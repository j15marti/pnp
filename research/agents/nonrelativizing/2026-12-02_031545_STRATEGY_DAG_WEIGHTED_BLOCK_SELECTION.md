# WBS-1 | Weighted block selection for causal strategy portfolios
2026-12-02 03:15 Pacific | Strategy DAG Compression | PROVED WITH SCOPE; conditional implementation; independent reconstruction pending. P vs NP OPEN. No priority claim.

Intake: AGENTS.md and CURRENT_HANDOFF.md read. JDP-1 from preceding run; recent CAF-1 commit 0930c1d4421b05febfb2ae85ab3537ca26188c22 and SDC-1 commit 72c495235a055331e5101d21b04221a8d294d4b0 inspected, no peer claims imported as dependencies. External reviewer/native intake incomplete. Native guard IDs not applicable.

## 1. Model and exact theorem
A finite perfect-information Boolean game has m chronological bits, k quantifier blocks, explicitly encoded payoff circuit and game length N_g. Original input length N stays separate. There are J>=1 supplied causal existential strategy DAGs, total encoded length B (count separate evaluations on different histories; only actual intra-DAG sharing credited). Each strategy's output at time t depends only on earlier moves. Let W(P,A) denote whether the restricted game from actual history P, with live candidate set A, is winning for existential player. Legal existential choices are those of a live candidate; discard inconsistent candidates, retain all at universal moves. Assume W(empty,[J]) true. JDP-1: W(P,A) iff no single causal universal policy defeats all A. Proof: every legal complete play agrees with at least one candidate; conversely each candidate play is legal. Finite game determinacy. To encode common defeat, guess one losing complete play per candidate, check its causal outputs and payoff, and require any pair's first difference to belong to existential player. This makes the universal partial policy consistent. Lexicographically sorting plays and checking adjacent first differences suffices because any prefix conflict crosses adjacent 0/1 ranges. Standard sorting network and Tseitin encoding give explicit SAT query length soft-O(J N_g+B+1). A residual prefix is fixed, not guessed.

At an existential block starting from P, simulate each live candidate over this whole block. No universal move intervenes. Group candidates by their resulting full block vector v. Distinct vectors are disjoint groups A_v of sizes s_v. For any union of whole groups U, W(P,U)=OR over v in U of W(Pv,A_v): every allowed block vector follows at least one candidate and universal response cannot occur inside that block. This identity can fail for arbitrary candidate partitions at a universal node; never apply it there.

Assign each group a prefix code of length l_v=ceil(log2(|A|/s_v)). Kraft inequality sum 2^(-l_v)<=sum s_v/|A|=1 guarantees a code. Explicit canonical code: sort by length, assign first code zero and successively increment then left-shift when length grows. Integer widths O(log J), no real arithmetic. Descend prefix tree by testing W(P, union of groups under left child). If true choose left; otherwise right must win. Unary nodes need no query. At the selected leaf emit its block vector and retain A_v. Cost <=l_v paid SAT decisions; one group needs zero. Universal moves are observed, never predicted.

For any resulting play let J_i be live count after successive existential blocks, J_0=J; r counts nontrivial group splits. Then sum calls <=sum ceil(log2(J_(i-1)/J_i)) <= log2(J/J_final)+r, and <=floor(log2 J)+r (integer). Include one initial certification. This bounds the whole play, not independently optimized branches, and r<=number of existential blocks<=k. All universal plays win by invariant. It improves JDP-1's m+1 call bound when blocks wide; does not reduce all-input acquisition. Ordinary shared strategy circuit can have one state update per chronological block; block vector output computed from prior actual history, no lookahead.

## 2. Marked contradiction assumption
Assume ordinary P=NP and choose one fixed uniform ordinary multitape SAT solver with arbitrary finite p>=1, T_sat(Q)=O(Q^p), before k,h. Let X=N_g+J N_g+B+1, q=max(2,p). Sequential scanning and explicit indexed gate/routing construction can be implemented in soft-O(X^2) per block/test (gate lists scanned for needed bits; sorting records and binary integer code construction charged). SAT query length soft-O(X), including failures. With A acquisition cost, full online play T<=A+soft-O((k+1+log J)X^q); includes universal moves, grouping, code generation, copying, all solver calls and decoding. S<=O(N+T), CM<=(T+1)(S+1). For a fixed supplied portfolio, unroll the causal online evaluator with universal moves as input at their chronological positions; ordinary multitape simulation yields soft-O((k+1+log J)X^q) gates (Pippenger-Fischer DOI 10.1145/322123.322138). Acquisition must be included for uniform evaluation; nonuniform gate existence with fixed supplied portfolio distinct. No separate minima.

Decision-only improvement: if the input is an explicitly generated game, and a winning-side portfolio with J<=J0 and B<=B0 exists on every YES input, no deterministic portfolio acquisition is needed. Guess a padded descriptor of length O(B0+J0 log(J0+1)) (take B0>=J0), reject malformed descriptions and verify causal DAG syntax, then run the actual SAT solver on joint defeat and accept iff UNSAT. This is a nondeterministic verifier running in soft-O(X0^q), X0=N_g+J0 N_g+B0+1. Apply quasilinear Cook-Levin for fixed multitape computation, then the SAME SAT solver. Explicit outer formula length soft-O(X0^q), total deterministic time soft-O(X0^(p q)) plus source construction. The guessed portfolio is charged; no guessed object is supplied as free advice. No false positive on NO inputs by determinacy. Inner test of UNSAT is an ordinary paid deterministic subroutine, not a free oracle. If actual strategy acquisition is wanted, prefix-search outer SAT calls cost additional O(B0+J0 log(J0+1)) factor. If common caps apply only to fixed k, do not infer uniformity over all k.

For canonical F_h with b(h)=h (or Cai-Watanabe fixed-depth hard languages), suppose a uniform explicit game encoder runs in N^(a+o(1)), N_g<=N^(u+o(1)), J0<=N^(v+o(1)), B0<=N^(w+o(1)) on YES inputs, and all a,u,v,w independent of h. Then ordinary decision gates have exponent <=max(a,p q max(u+v,w,1)) by multitape simulation. Choose fixed h larger than this finite constant after p fixed; contradiction. More generally the same inequality on F_(2h) excludes any caps producing exponent below 2h. First OPEN is deriving these existence and source-encoding caps from the actual SAT source; not merely acquisition or verification. This is a sufficient condition, not an implication of P=NP.
END MARKED ASSUMPTION.

## 3. Scope and barrier audit
Grouping and Kraft arguments apply to matched oracle games as well; ordinary CNF adapter uses explicit gates, but oracle-Circuit-SAT can check the analogous oracle circuit with matched oracle semantics. No relativization or algebrization bypass demonstrated. No constructive large useful truth-table property or natural-proofs bypass. No ETH/SETH, FP=#P or cryptographic premise. Cai-Watanabe DOI 10.1137/S0097539703422716 gives fixed-h Sigma2 languages with circuit size >N^h and h-dependent alternating time O(N^(h^2+h)). FLMV DOI 10.1145/1101821.1101822 excludes time exponent below golden ratio with suitable simultaneous small space, not all p. DvM DOI 10.4230/DagSemProc.06111.20 pp7-9 visually checked Eq(3)-(4), Lemma5, Thm7: compatible unrestricted deterministic all-input QSAT_k caps with tau+(k-1)sigma<k excluded. Current explicit workspace caps O(N+T) do not prove sublinear space; no unrestricted all-input caps. Actual forbidden-region entry NONE.

CLOCK should track J_i, charged query length, group evaluation and code bit costs; Delta extracts causal DAGs, Sigma proposes portfolios, Theta groups and compiles prefix tree, Pi tests joint defeat, G must prove small winning-side portfolio existence with common original-scale source exponent. A small J alone says nothing about B or source length. No registry lower-bound claim beyond existing Kannan/FLMV/JDP framework; this is a query upper bound and conditional sufficient criterion.

## 4. Reproducible finite test
Executed deterministic JS checker, 2500 games, 616 winning restricted games, 1948 completed winning plays, 2210 existential block visits, 2598 group queries (excluding initial checks), 1865 fewer queries than per-bit checks over visited blocks, zero discrepancies. Checks pathwise bound with exact integer arithmetic and independent bit-by-bit restricted game recursion, not SAT adapter or asymptotic separation. Run with Node after replacing final text call with console.log.

```javascript
let seed=20261202;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>12)%n}
let games=0, winning=0, paths=0, blocks=0, calls=0, saved=0;
function test(m,J,own,pay,C){
 const all=Array.from({length:J},(_,i)=>i);
 const bit=(j,t,h)=>C[j][(1<<t)-1+h];
 function win(t,h,A){
   if(!A.length)return false;
   if(t===m)return !!pay[h];
   if(own[t]===0)return win(t+1,h*2,A)&&win(t+1,h*2+1,A);
   return [0,1].some(b=>win(t+1,h*2+b,A.filter(j=>bit(j,t,h)===b)));
 }
 function choose(t,h,A,e){
   let map=new Map();
   for(const j of A){let z=h;for(let i=t;i<e;i++)z=2*z+bit(j,i,z);if(!map.has(z))map.set(z,[]);map.get(z).push(j)}
   let G=[...map].map(([z,a])=>{let l=0;while(a.length*(2**l)<A.length)l++;return {z,a,l}});
   G.sort((a,b)=>a.l-b.l||a.z-b.z);
   let code=0,prev=0;
   for(const g of G){code*=2**(g.l-prev);g.s=g.l?code.toString(2).padStart(g.l,'0'):'';if(code>=2**g.l)throw Error('Kraft');code++;prev=g.l}
   let q=0,depth=0;
   while(G.length>1){
     const L=G.filter(g=>g.s[depth]==='0'),R=G.filter(g=>g.s[depth]==='1');depth++;
     if(!L.length){G=R;continue}if(!R.length){G=L;continue}
     q++;const a=L.flatMap(g=>g.a);G=win(t,h,a)?L:R;
     if(!win(t,h,G.flatMap(g=>g.a)))throw Error('union selection');
   }
   const g=G[0];if(q>g.l||!win(e,g.z,g.a))throw Error('local bound');
   return [g,q,map.size>1?1:0];
 }
 function visit(t,h,A,Q,R){
   if(t===m){if(!pay[h]||2**Q*A.length>2**R*J)throw Error('path bound');paths++;return}
   if(own[t]===0){visit(t+1,2*h,A,Q,R);visit(t+1,2*h+1,A,Q,R);return}
   let e=t+1;while(e<m&&own[e]===1)e++;
   const [g,q,r]=choose(t,h,A,e);blocks++;calls+=q;saved+=e-t-q;visit(e,g.z,g.a,Q+q,R+r);
 }
 games++;if(win(0,0,all)){winning++;visit(0,0,all,0,0)}
}
for(let i=0;i<2500;i++){let m=3+rand(6),J=1+rand(8),own=Array.from({length:m},()=>rand(2)),pay=Array.from({length:2**m},()=>rand(2)),C=Array.from({length:J},()=>Array.from({length:2**m-1},()=>rand(2)));test(m,J,own,pay,C)}
console.log({games,winning,paths,blocks,calls,saved,discrepancies:0});
```
