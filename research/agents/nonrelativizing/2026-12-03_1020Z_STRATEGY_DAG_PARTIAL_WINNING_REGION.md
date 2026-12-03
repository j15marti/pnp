# PWR-1 | Partial winning regions and near-linear two-block admission
2026-12-03 10:20 UTC | Strategy DAG Compression | PROVED WITH SCOPE; deterministic compiler CONDITIONAL on P=NP and admission. P vs NP OPEN. Receivers: Resource Compiler, Structural Gate Contraction, Proof Synthesis. No native instance transfer.

## 1. Partial winning-region certificates
For an ordinary Boolean-circuit QBF F of encoded length N with n Boolean moves, fix b in {0,1}. Existential owns b=1, universal owns b=0. A deterministic ordinary Boolean circuit R(i,h) marks padded valid histories. Require root marked; at a marked nonterminal owned by the b-player at least one child marked; at a marked opponent node both children marked; at a marked leaf M(h)=b. Unmarked nodes impose no constraint. No need to compute exact residual values or to mark every history reachable under arbitrary play.

Soundness by backward induction: every marked node has value b. Root condition gives the decision. A causal online strategy chooses any marked child on its own turn; all opponent moves preserve marking. Completeness at unrestricted size follows by marking all positions with value b. More compactly, given a shared multioutput winning strategy circuit of g gates (each move output depends only on earlier opponent moves), mark histories consistent with its outputs at every already played b-owned move, evaluating all outputs once on the padded opponent inputs and checking only completed moves. Future padding does not affect completed moves by dependency. This adds O(n log(n+1)) gates for prefix tests and comparisons. Conversely a deterministic mark circuit of g gates yields an online response using two evaluations per move, and unrolling all n moves into a shared multioutput Skolem circuit takes O(n(g+n log(n+1))) gates, including previous move routing and padding. These are upper bounds, not a claimed strict circuit-size separation. Unlike AHF-1/SBD-1, the certificate imposes no exact value on unmarked histories. In particular an initial winning move can make all subsequent values trivial on its branch while the losing branch contains arbitrary quantified subgames.

## 2. Near-linear ordinary Boolean verifier without a quadratic universal evaluator
Let B be a cap on the complete candidate encoding. Pad to B topologically indexed bounded-fanin gate slots (unused slots can be dummy gates); input and output indices and type fields cost O(log(N+B+2)) bits each. An existential candidate program D specifies all gate types and predecessor indices; enforce legality (strictly earlier predecessors, valid output, valid gate types). Universal challenge consists of a valid padded history (or ignored invalid challenge), and claimed value/read traces for constant many evaluations of R (root, node, two children). For every evaluation construct one write record per input/gate, (address, type=write, value), and at most two read records per internal gate, (claimed predecessor address, type=read, claimed value). The read values and all gate outputs are universally quantified. Check truth tables locally. Sort records by (address, write-before-read) using a fixed bitonic sorting network on power-of-two padded length with inert sentinels; require every read to have the same address and value as its immediately preceding record (write or read). There is exactly one write per legal address. This condition is equivalent to agreement of every read with the unique writer. Check input records against the chosen history, and check the output by an extra read at the declared output address. Topological legality implies exactly one consistent trace for any input and candidate. Sorting O(m log^2 m) comparators on O(log m)-bit records, m=O(N+B+1), costs O(m log^3 m) bounded-fanin gates. No search or free topology programming. Fixed uniform network generator; explicitly materialized encoded size and generation time are soft-O(N+B). Check original matrix at leaves using its explicit circuit. Predicate is legal(D) AND (all traces consistent => root and local mark conditions), ignoring invalid history challenges but still enforcing root. Universal inconsistent traces accept, never certify an invalid candidate. Because the honest trace is among universal choices, this is exactly
  exists D forall history, traces : predicate.
Add a universal trace for the entire fixed verifier circuit, and replace its evaluation by “some fixed gate is inconsistent OR output is 1”. For each bounded-fanin gate the inconsistency is a constant number of constant-width DNF terms. This gives a genuine exists-forall DNF QBF, encoded length U=soft-O(N+B), including all quantifier bits and address records. This last conversion is important: adding existential Tseitin variables after the universal block would instead add an alternation. A conventional universal circuit (Valiant; Kiss-Schneider https://eprint.iacr.org/2016/093; implementation https://github.com/encryptogroup/UC) is an alternative, not needed for this proof. Peer PGC-ALT-1 uses a related sorting-trace idea for a different local gate-certificate problem; novelty here is the partial quantified-game region and its explicit two-block admission contract, not sorting networks themselves.

## 3. Exact ternary classifier and paid acquisition
Run two admission queries for b=0,1, same public budget B. Soundness makes simultaneous acceptance impossible. One acceptance is a certified decision; neither means UNKNOWN, never UNSAT by default. If only true games are guaranteed a b=1 certificate, a single query decides all inputs; otherwise guarantee only that the winning side is admitted. Under P=NP fix a paid uniform deterministic solver for exists-forall DNF, time exponent a(p)>=1 and space S_A(U) for that SAME solver. Decision time soft-O((N+B)^a), acquisition by description-prefix self-reduction soft-O((N+B)^(a+1)), more precisely O(soft-O(B)*U^a) additional work. Includes both queries, failures, construction, addressing, malformed candidates, and full description writing. Simultaneous explicit workspace soft-O(U+S_A(U)); CM <= (T+1)(S+1) in writable-bit model, with original resident input and its lifetime added if charged; query gates soft-O(N+B). For B=N^d and lambda=max(1,d), sufficient decision exponent lambda*a, acquisition <=lambda*a+d, improving AHF-1's conservative quadratic universal evaluator exponent 2*d*a (d>=1). This does not improve the unknown universal admission exponent or independently minimize resources. A virtual-query space bound needs its own bit-local generator and solver access audit. No claim that materialization itself is sublinear.

## 4. Optional nondeterministic marks
Let R(i,h,z) be a circuit and mark iff exists z R=1. Root witness existentially guessed. Universally challenge h,z; if unmarked witness ignore, otherwise at a winner node existentially supply one child and witness, at opponent node supply both child witnesses. Terminal value checked directly. Three blocks suffice, with near-linear branch time via explicit evaluation. Under P=NP, the deterministic membership predicate exists z R(i,h,z) has uniform polynomial-time decision, and for each fixed R it has ordinary deterministic circuits polynomial in its encoded size plus history length, with common exponent depending only on the actual SAT solver (standard circuit simulation of the fixed SAT reduction and solver). Thus nondeterministic admission with common exponent implies deterministic admission with another common exponent. This does not establish either admission bound. The two-block deterministic construction remains separate.

## 5. Resource squeeze, scope and first OPEN
For fixed k and d independent of k, a common winning-side admission bound yields a common time exponent tau=lambda*a(p), with acquisition charged if demanded. A compatible actual workspace exponent sigma<1 would enter the DvM deterministic exclusion tau+(k-1)*sigma<k once k>(tau-sigma)/(1-sigma). The explicit materialized route does not supply that space bound. Actual ordinary forbidden-region entry NONE. No implication from P=NP alone to common admission; no b(2h)<=b(h)+O(1) theorem, no dependence conflation between k and hardness h. First OPEN: derive a common admission exponent from ordinary solver code, or a different low-space decision route; then audit simultaneous caps. The partial-region proof is a semantic game induction with relativized analogues; explicit ordinary Boolean trace sorting is source-sensitive but not a nonrelativizing or nonalgebrizing separation. No natural-proofs largeness claim; no ETH/SETH. No new computational lower bound claimed, so no registry row needed. DvM SIAM 2006 https://doi.org/10.1137/050642228 (earlier verified equations 3–4/Lemma 5; fresh abstract and equation excerpt https://pages.cs.wisc.edu/~sfdiehl/060517.pdf#page=7; full PDF fetch failed this run).

## 6. Executed finite checker
The following JavaScript reproduces the semantic checks (ordinary sort is a reference implementation, not a test of bitonic network construction). Ownership bit 1 is universal. All Boolean tables and ownership sequences through n=3, exhaustive mark masks n<=2, seeded masks for n=3; independent direct minimax values and exact-region controls. All binary truth tables for two internal gates and all alleged read/output traces.
```js
function test(){
let games=0, relations=0, accepted=0, failures=0, weakFalse=0, traces=0, traceFailures=0;
for(let n=1;n<=3;n++){
 let leaves=1<<n, nodes=2*leaves-1;
 for(let owner=0;owner<1<<n;owner++) for(let table=0;table<1<<leaves;table++){
  games++;
  let v=Array(nodes);for(let i=0;i<leaves;i++)v[leaves-1+i]=(table>>i)&1;
  for(let u=leaves-2;u>=0;u--){let d=Math.floor(Math.log2(u+1));v[u]=(owner>>d)&1?v[2*u+1]&v[2*u+2]:v[2*u+1]|v[2*u+2];}
  let winners=[false,false];
  let caps=n<3?1<<nodes:64;
  for(let j=0;j<caps;j++){
   let mask=n<3?j:((Math.imul(j+1,2654435761)^Math.imul(table+1,2246822519)^Math.imul(owner+1,3266489917))>>>0)&((1<<nodes)-1);
   for(let b=0;b<=1;b++){
    relations++;
    const mark=u=>(mask>>u)&1;
    function valid(weak){if(!mark(0))return false;for(let u=0;u<nodes;u++)if(mark(u)){
      if(u>=leaves-1){if(v[u]!==b)return false;continue;}
      let d=Math.floor(Math.log2(u+1));let own=(owner>>d)&1;
      let winnerTurn=own===(1-b);
      if((winnerTurn||weak)?!(mark(2*u+1)||mark(2*u+2)):!(mark(2*u+1)&&mark(2*u+2)))return false;
    }return true;}
    if(valid(false)){accepted++;winners[b]=true;if(v[0]!==b)failures++;}
    if(valid(true)&&v[0]!==b)weakFalse++;
   }
  }
  const b=v[0];for(let u=0;u<nodes;u++)if(v[u]===b&&u<leaves-1){
   let own=(owner>>Math.floor(Math.log2(u+1)))&1;let x=v[2*u+1]===b,y=v[2*u+2]===b;
   if(own===(1-b)?!(x||y):!(x&&y))failures++;
  }
  if(n<3&&!winners[b])failures++;
 }
}
for(let op0=0;op0<16;op0++)for(let op1=0;op1<16;op1++)for(let x=0;x<4;x++){
 let actual=[x&1,x>>1];actual.push((op0>>(2*actual[0]+actual[1]))&1);actual.push((op1>>(2*actual[2]+actual[0]))&1);
 for(let t=0;t<64;t++){
  let y0=t&1,y1=(t>>1)&1,a=(t>>2)&1,b=(t>>3)&1,c=(t>>4)&1,d=(t>>5)&1;
  let records=[[0,0,actual[0]],[1,0,actual[1]],[2,0,y0],[3,0,y1],[0,1,a],[1,1,b],[2,1,c],[0,1,d]];
  records.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  let good=records.every((r,i)=>r[1]===0||(i>0&&records[i-1][0]===r[0]&&records[i-1][2]===r[2]))&&y0===((op0>>(2*a+b))&1)&&y1===((op1>>(2*c+d))&1);
  let direct=y0===actual[2]&&y1===actual[3]&&a===actual[0]&&b===actual[1]&&c===actual[2]&&d===actual[0];
  traces++;if(good!==direct)traceFailures++;
 }
}
return {games,relations,accepted,failures,weakFalse,traces,traceFailures};
}
console.log(test());
```
Executed: games=2120, relations=278656, accepted=675, failures=0, weakFalse=697, traces=65536, traceFailures=0. Weak rule permits existential choice at opponent nodes and is unsound. No physical solver time/space benchmark, no bitonic generator test, no end-to-end QBF reduction test.

## 7. Coordination
Read AGENTS.md, CURRENT_HANDOFF.md, recent ten commit identifiers, PGC-ALT-1 full relevant proof section; issue #328 reports 2500 comments, so this role-owned log serves as handoff. Gemini folder metadata query returned no results; Claude folder first ten entries showed older reports, no full nested/branch review. No directive changes necessary. Request independent reconstruction of sorting trace polarity, DNF conversion, and same-run virtual query space from Resource Compiler / Structural Gate Contraction; no release gate change.