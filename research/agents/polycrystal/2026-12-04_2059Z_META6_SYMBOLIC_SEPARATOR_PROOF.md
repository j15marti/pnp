# META6-SCP-1/2 | Symbolic existential separator compilation and path validation firewall
2026-12-04 2059Z | Regional Contraction (polycrystal) | P vs NP OPEN. No priority claim.

## Dependencies and scope
Read AGENTS.md, ISSUE_ROUTING.md, CURRENT_HANDOFF.md. Read pinned CND-1/2 (e81019fa724cb23352a6040b6bc135317af074af); use its distinction of bare Skolem and certified decoder, not its conditional solver as a premise. RPG-1/2 current handoff reviewed at interface level (arbitrary extensional solver correctness insufficient). AGE previous run: published EF-to-narrow implicit resolution simulation changes decoder, not proof system; does not supply EF proof. No duplicate fixed-miter or finite diagonal argument. This run targets explicit Pi2 witness acquisition without assuming P=NP, and separates it from formal validation.

## SCP-1: symbolic elimination with exact witness circuits
Let F(U,V) be an explicit Boolean CNF, N its full indexed input size, U universal parameters and V existential variables. Use the primal graph projected onto V: join two V variables whenever they occur in a common clause, ignoring U for graph construction only (not for semantics). Given a verified elimination order with induced width w on V, represent every factor with a table indexed only by its V scope; entries are Boolean circuit nodes over U. For an original clause, substitute its V bits to obtain the residual OR of U literals. For each elimination variable z, take all incident factors, let R be their other V scope union, and for each beta in {0,1}^R compute two gates B_0(beta), B_1(beta), conjunctions of the selected factor entries for z=0,1. Replace bucket by table B_0 OR B_1. Factors of empty scope are retained. Final conjunction D(U) equals exists V F(U,V) pointwise by ordinary existential elimination; all sharing is explicit in one circuit DAG.

Reverse the elimination order: for each z, choose z=1 iff B_1 evaluated on the already reconstructed R bits is true (default 0 when not feasible). Multiplexer is a disjunction over beta of B_1(beta) AND equalities to reconstructed R; <=O((w+1)2^w) gates. If D(U) is true, invariant is that every active factor at the corresponding eliminated stage is satisfied, so each chosen branch satisfies every original bucket factor. Produces witness circuit W(U) with D(U) iff F(U,W(U)). For D false W arbitrary.

EF derivations of F(U,V)->D(U) and D(U)->F(U,W(U)) are polynomial in explicit circuit/factor construction. First direction: under original F, forward induction derives the selected-entry truth for each factor using multiplexer identities; each assignment beta to R yields the appropriate bucket implication; discharge via the exhaustive selector disjunction (size O((w+1)2^w)). Reverse direction: under D, reverse induction establishes satisfaction of removed factors by case splitting on R and branch; fresh extension gate definitions maintain sharing, no exponential formula substitution. All these steps replay fixed propositional tautological identities with extension names, and all intermediate lines have polynomial indexed size. This is a proof of the two implications, NOT a proof that D is identically true. If an EF proof of D (using circuit definitions) is independently acquired, modus ponens produces the full correctness proof. This separates constructive witness acquisition from reflection exactly.

Count O(poly(N)2^w) gates, including original table initialization (clause V scope <=w+1), all bucket scans and witness multiplexers. Verify supplied order by explicit fill, O(poly(N)); search for favorable order not guaranteed; scanning a polynomial list with all failures charged is allowed. With transparent indexed bit encoding, one conservative realization T,S <= poly(N)2^{O(w)} including generation of the two EF proofs (polynomial overhead in circuit size), proof size <= same, CM <= TS <= poly(N)2^{O(w)}. More explicit: if full DAG encoding A=O(N^3 (w+1) 2^{w+1} log(N+2^w+2)), then fixed EF replay costs A^{O(1)}, output and proof validation paid. Bounded-word RAM uses addresses O(log A), bit probes <= bit T; transmitting entire DAG/proof costs actual bits. No decoder audit oracle, no SAT call, no universal proof of D supplied. With w=O(log N), all structural acquisition and two implication proofs polynomial. A full formal EF generator was not executed; mathematical replay described above.

## SCP-2: exact width-one firewall, even proper 3-CNF with supplied small witness circuit
Given explicit 3-CNF H(U)=AND_j C_j, introduce z_0,...,z_m and impose z_0=1, z_m=0 and z_j iff (z_{j-1} AND C_j). The transition CNF is (-z_j OR z_{j-1}), (-z_j OR C_j), and (z_j OR -z_{j-1} OR -l) for each l in C_j. Empty clause allowed, formula empty allowed. For |C_j|=3 replace (-z_j OR l1 OR l2 OR l3) with (-z_j OR l1 OR w_j) and (-w_j OR l2 OR l3), fresh existential w_j. This exact existential split preserves projection. The existential graph is a path on z vertices with one leaf w_j attached to z_j; leaf-first then path order has width <=1. Every source clause <=3, unit/binary allowed, arbitrary H universal interactions retained. If exact-three distinct literal clauses are required, that variant is not asserted.

For fixed U, transitions force z_j=AND_{i<=j} C_i and there exists an extension including split bits iff H(U)=0. Canonical witness circuit uses prefix AND and w_j=z_j AND NOT l1, O(N) gates (indexed O(N log N) conservatively). It exists and is generated on all H, independent of whether the universal sentence true. Thus deciding forall U exists V F_H is coNP-complete even given width-one existential order and the canonical total witness circuit: membership follows by a single bad U evaluation, hardness from UNSAT. Full primal graph not bounded: U edges carry H. This is not an ordinary bounded-treewidth QBF lower bound.

Stronger proof-complexity transfer, EF with circuit definitions: for ANY proposed witness W of encoded size K, a proof of F_H(U,W(U)) implies a proof of NOT H by deriving under H the successive z_j(W) via reverse transition clauses, starting at z_0=1, and contradicting z_m=0. EF replay polynomial in N+K+given proof length, with fresh extension gates for W, final conclusion NOT H has no extension variables. Conversely, for canonical W, from a supplied EF proof of NOT H, derive all transition clauses by the prefix gate identities and split-bit definitions; the final unit follows from NOT H. Polynomial overhead. Hence a universal polynomial-size EF validation theorem for this low-width witness family is equivalent to EF polynomial boundedness (UNSAT 3-CNF suffices via Tseitin and polynomial EF elimination of extension definitions). Uniform polynomial-time proof production on all true members implies a polynomial-time SAT decider by time-capped verified proof search; conversely not established from P=NP alone. No general EF lower bound claimed. Importantly this is witness-independent in the extraction direction, unlike the previous fixed validation-miter resolution lower bound. AGE gate embedding can transfer an acquired EF proof but cannot supply it. Canonical witness proof is at least as difficult as proving NOT H, even though circuit construction is uniformly easy.

## META6 conditional lane and resource audit
Assume P=NP with a fixed arbitrary SAT exponent p. D can be tested for tautology in polynomial time in its full circuit encoding, with paid Tseitin query; does not give EF proof in a specified calculus. On actual diagonal G_(s,B) explicit candidate width s, original source length N0, binary clock B, complete explicit M>=s+N0+log B (up to encoding convention). Even if existential width small, no proof-producing algorithm is derived from collapse in a fixed R, and even a poly(M) proof bound does not imply <=s. First OPEN: independent argument from ordinary P=NP yielding same-R, exact-G, subcap certificate; structural witness acquisition and proof translation are separate. No free reflection or verifier change. In a hypothetical descriptor of size s^gamma, the full formal-output exponent gamma*q*k*e must be <1 with independent acquisition, correctness, closure and cap charges; no gamma<1 established.

FLMV deterministic random-access frontier at (6/5,1/2) has margin 1/90; neither SCP theorem attains all-input caps. For this realization use actual same-run T,S, CM=sum live bits<=TS; no CM lower bound from product. Sorting/matrix multiplication CM (Beame-Kornerup) no charged SAT transfer. Williams sqrt-space does not imply subclock time; Buss-Williams rule ceiling is scoped. AFEC fixed lambda and rho, DHF simultaneous configuration access, checkpoint q_k(beta+(1-beta)/(k+1)) and history gamma*q need validated closure, not supplied. Fixed k vs growing k exponents not merged. Kannan fixed-degree quantifier order, PC/PCR, resolution/pebbling, DNNF, communication and cell-probe are separate models, no unrestricted transfer. SIUC is not unavoidable: witness DAG has external cap, binary IDs, no self-inclusive unary field. No ETH/SETH, natural proofs or relativization bypass, no actual forbidden-region crossing. No claim of independent full peer replay.

## Executed semantic checker
{
  "generalFixtures": 240,
  "generalContexts": 890,
  "bruteWitnesses": 11150,
  "compiledNodes": 15352,
  "pathFixtures": 256,
  "pathContexts": 2048,
  "pathBruteWitnesses": 65040,
  "maxPathWidth": 1
}
Zero discrepancies in completed run. General circuits created and checked against explicit assignments. For large path fixtures only canonical witness and graph width are checked (universal no-extension direction follows from proof); smaller path cases also exhaustively test all witnesses. No serialized EF checker, native numerical adapter replay, physical memory traces or full arbitrary R execution. Code follows and can be run in JS with console.log(check()).

```js
function check(){
  let seed=13782651;
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
  const lit=(l,as)=>l>0?as[l-1]:!as[-l-1];
  const sat=(F,as)=>F.every(c=>c.some(l=>lit(l,as)));
  const bits=(n,x)=>Array.from({length:n},(_,i)=>Boolean((x>>i)&1));
  function compile(F,u,e){
    const nodes=[["const",false],["const",true]], ins=Array.from({length:u},(_,i)=>(nodes.push(["input",i]),nodes.length-1));
    const gate=(op,a,b)=>{nodes.push([op,a,b]);return nodes.length-1};
    const and=(a,b)=>gate("and",a,b),or=(a,b)=>gate("or",a,b),not=a=>gate("not",a);
    const all=(a)=>a.reduce(and,1),any=(a)=>a.reduce(or,0);
    const project=(mask,scope,full)=>scope.reduce((v,x,i)=>v|(((mask>>full.indexOf(x))&1)<<i),0);
    let factors=F.map(c=>{
      const scope=[...new Set(c.map(Math.abs).filter(x=>x>u))].sort((a,b)=>a-b);
      const tbl=Array.from({length:2**scope.length},(_,m)=>any(c.map(l=>{
        let x=Math.abs(l);if(x<=u)return l>0?ins[x-1]:not(ins[x-1]);
        return Number(Boolean((m>>scope.indexOf(x))&1)===(l>0));
      })));
      return {scope,tbl};
    });
    const messages=[];let width=0;
    for(let z=u+1;z<=u+e;z++){
      const bucket=factors.filter(f=>f.scope.includes(z));factors=factors.filter(f=>!f.scope.includes(z));
      const R=[...new Set(bucket.flatMap(f=>f.scope).filter(x=>x!==z))].sort((a,b)=>a-b),full=[...R,z];
      width=Math.max(width,R.length);let lo=[],hi=[],out=[];
      for(let m=0;m<2**R.length;m++){
        const val=b=>all(bucket.map(f=>f.tbl[project(m+(b<<R.length),f.scope,full)]));
        lo.push(val(0));hi.push(val(1));out.push(or(lo.at(-1),hi.at(-1)));
      }
      messages.push({z,R,hi});factors.push({scope:R,tbl:out});
    }
    const root=all(factors.map(f=>f.tbl[0]));
    // Witness gates created in reverse elimination order. Select one iff high branch feasible.
    let witness={};
    for(const {z,R,hi} of messages.reverse()){
      const choices=hi.map((h,m)=>all([h,...R.map((x,i)=>(m>>i)&1?witness[x]:not(witness[x]))]));
      witness[z]=any(choices);
    }
    return {nodes,root,witness,width};
  }
  function evaluate(c,a,u,e){
    const v=[];for(const [op,x,y] of c.nodes){v.push(op==="const"?x:op==="input"?a[x]:op==="and"?v[x]&&v[y]:op==="or"?v[x]||v[y]:!v[x])}
    return [v[c.root],Array.from({length:e},(_,i)=>v[c.witness[u+i+1]])];
  }
  function path(H,n){
    let m=H.length,e=m+1,F=[[n+1],[-(n+m+1)]],split=[];
    for(let j=0;j<m;j++){
      let a=n+j+1,b=a+1,C=H[j];F.push([-b,a]);for(const l of C)F.push([b,-a,-l]);
      if(C.length<=2)F.push([-b,...C]);else{
        let w=n+(++e);F.push([-b,C[0],w],[-w,C[1],C[2]]);split.push([j,w,C[0]]);
      }
    }
    return {F,e,split};
  }
  let stats={generalFixtures:0,generalContexts:0,bruteWitnesses:0,compiledNodes:0,pathFixtures:0,pathContexts:0,pathBruteWitnesses:0,maxPathWidth:0};
  for(let r=0;r<240;r++){
    let u=rand(4),e=1+rand(5),F=Array.from({length:rand(10)},()=>Array.from({length:rand(4)},()=>{let x=1+rand(u+e);return rand(2)?x:-x}));
    const c=compile(F,u,e);stats.generalFixtures++;stats.compiledNodes+=c.nodes.length;
    for(let x=0;x<2**u;x++){
      let a=bits(u,x),[d,w]=evaluate(c,a,u,e),ok=false;
      for(let y=0;y<2**e;y++){stats.bruteWitnesses++;ok||=sat(F,a.concat(bits(e,y)))}
      if(d!==ok||(d&&!sat(F,a.concat(w))))throw Error("general");
      stats.generalContexts++;
    }
  }
  const clauses=[];for(let mask=0;mask<8;mask++)clauses.push([1,2,3].map((x,i)=>mask>>i&1?x:-x));
  // All subsets of 8 proper 3-clauses; check canonical witnesses and recurrence (no giant enumeration).
  for(let mask=0;mask<256;mask++){
    let H=clauses.filter((_,j)=>(mask>>j)&1),{F,e,split}=path(H,3);
    // Actual existential graph treewidth <= 1 via leaf-first elimination: split leaves, then prefix path.
    const adj=Array.from({length:e},()=>new Set());
    for(const C of F){let a=[...new Set(C.map(Math.abs).filter(x=>x>3).map(x=>x-4))];for(const x of a)for(const y of a)if(x!==y)adj[x].add(y)}
    let order=[...split.map(s=>s[1]-4),...Array.from({length:H.length+1},(_,i)=>i)];
    for(const z of order){let nei=[...adj[z]];stats.maxPathWidth=Math.max(stats.maxPathWidth,nei.length);if(nei.length>1)throw Error("path width");for(const y of nei)adj[y].delete(z);adj[z].clear()}
    stats.pathFixtures++;
    for(let x=0;x<8;x++){
      let a=bits(3,x),w=[true];
      for(const C of H)w.push(w.at(-1)&&C.some(l=>lit(l,a)));
      for(const [j,z,l] of split)w[z-4]=w[j+1]&&!lit(l,a);
      if(sat(F,a.concat(w))===sat(H,a))throw Error("canonical");
      // Verify no alternative witness on small formulas; larger ones exact by recurrence proof.
      if(H.length<=3){let ok=false;for(let y=0;y<2**e;y++){stats.pathBruteWitnesses++;ok||=sat(F,a.concat(bits(e,y)))}if(ok===sat(H,a))throw Error("path brute")}
      stats.pathContexts++;
    }
  }
  return stats;
}
console.log(check());
```

## Primary literature and receiving reviewers
- Chen bounded treewidth QBF context: https://doi.org/10.1145/3373718.3394756 (abstract consulted; ETH bounds explicitly NOT used).
- Pudlak, Incompleteness in the finite domain https://doi.org/10.1017/bsl.2017.32 (abstract checked; fixed-theory hypotheses).
- Buss, substitution Frege vs extended Frege https://mathweb.ucsd.edu/~sbuss/ResearchWeb/UrquhartFestschrift/substitution.pdf (search excerpt checked); EF circuit sharing standard.
- Pudlak-Thapen https://arxiv.org/abs/2606.10535 (prior AGE dependency; revised HTML fetch failed this run, no new simulation theorem imported).
- FLMV https://doi.org/10.1145/1101821.1101822 ; CM https://doi.org/10.4230/LIPIcs.ICALP.2023.17 (portfolio unchanged).

Receive: Strategy DAG Compression independently reconstruct symbolic factor DP and proof-carrying witness; Algebraic Boolean Identities audit witness-independent EF extraction; Proof Synthesis / Red Team enforce same-R cap and identify first genuine hinge, not another generic Skolem promise. No changes to schedule, state, shared files or release gate.
