# ACCR-1 | Causal affine component-rank contraction
2026-12-02 02:36 Pacific | Affine Separator Geometry | PROVED WITH SCOPE, independent review pending. P vs NP OPEN.

Intake: AGENTS.md, CURRENT_HANDOFF.md (blob f9eb1a35f78fb6170b6d23029fd30f47a1064519), prior ASG-1 commit 04653b5d19ff96614b0e5f954a91a0c5cc51c426, RPC-1 actual diff d752d0039e489f343edc3d57010734e23d618f01, recent peer commit metadata including JDP-1, K4-SBP-2. No external reviewer or native benchmark result imported; intake incomplete. No priority claim.

## Unconditional theorem
Input N explicitly encodes a Boolean move prefix Q_1 x_1 ... Q_n x_n and payoff AND_j P_j(A_j x + c_j), q=2 or 3, A_j explicit matrices over GF(q), local predicates supplied as tables or ordinary polynomial-size evaluation circuits, no opaque oracle. Domain of every quantified move is {0,1}, also in GF(3). Use original prefix order; no unconstrained Gaussian change of quantified variables. Constants remain local. All-zero support predicates evaluated separately.

At cut t (after x_1..x_t), take the bipartite incidence graph of suffix variables x_(t+1)..x_n and predicates with some nonzero coefficient on those variables. Each predicate is a single node even when it has multiple affine rows. Components C induce stacks A_C of all their predicate rows. Let
r(t,C)=rank_GF(q)(A_C[:,1..t]), w=max_(t,C) r(t,C).
Empty components ignored. For one component only the past syndrome s=A_C[:,1..t] x_[1..t] is needed. Enumerate all q^r field syndromes in the image (including those unreachable from Boolean past for q=3; values on unreachable states harmless). V_(t,C)(s) is the truth of its own restricted suffix game in the inherited chronological order, with offsets s+c_C. At any fixed past history, suffix components have disjoint variable sets; their conjunction has truth equal to the AND of their individual game values. Proof: remove one quantified variable at a time using Q_x(f(x) AND g)= (Q_x f) AND g for g independent of x, valid for both polarities over a nonempty domain. Thus the global interleaving does not introduce dependencies in the value. This is not an existential feasibility message across a general separator.

When the next bit b is chosen, each old component's predicates either become complete or belong to child components in the next graph. Components cannot merge as suffix vertices/edges are deleted. Update syndrome a=s+b A_C[:,t+1], check newly complete predicates on a+c_C, project a to child rows and use their already computed V_(t+1,D) values. Take the conjunction of these checks for each b, then OR over b for existential, AND over b for universal. The same b is used for every child. If variable absent, both b branches identical. Child projection is in the next image because s has a field preimage and b is a field element. Backwards induction proves exactness of every table entry, even for virtual field histories. At t=0 each initial syndrome is zero; AND the initial component values and constant predicate values. For OR of local predicates, complement all predicates and dualize the prefix, then negate the result.

This gives time and peak workspace poly(N)*q^w (common fixed polynomial independent of n,k,w,h), including constructing all O(n * number_of_predicates) components, rank bases, maps, local evaluations, every table entry and address. On bit-addressed RAM, packed table indexing and finite field operations cost polynomial in N. On fixed multitape TM, generate O(poly(N)*q^w) lookup records at each stage, sort by (child-id,syndrome) via sequential merge passes, merge with child truth tables, sort responses back to (parent-id,syndrome,branch) and AND/OR; record lengths poly(N), log(number of records)=O(poly(N)), so same bound with another fixed polynomial. This removes any repeated sequential scans of full exponential tables. With optional acquisition/discovery time A charged against ORIGINAL input N, set B=A+poly(N)q^w (representation length and cost of local predicate evaluation included, if acquired). One execution T<=B, S<=O(N+B), CM<=(T+1)(S+1), conservative ordinary circuit simulation O((N+T)^3) for fixed tape machine. No independent minima. Space bound intentionally conservative, not sublinear. No full strategy materialization needed.

## Strict improvement over a single temporal syndrome
Game forall x_1..x_m exists y_1..y_m: AND_i [x_i=y_i], over either field with Boolean moves. At the central cut global live-syndrome rank is m, but every remaining component contains one equality and w=1 at ALL cuts. ACCR-1 solves it with polynomial work, even though global single-table enumeration has q^m formal states at the central cut (GF(3) only 2^m Boolean-reachable). The original chronology is untouched. This illustrates exact factorization, not a computational lower bound against any other algorithm.

Opposite control: GF(2), even m, A=I+J with J all ones, game forall x exists y: AND_i [(Ax)_i+y_i=0]. A invertible because J^2=0, and each row has constant predicate arity one. At the cut just before the last universal variable z, its column is nonzero in m-1 rows, so these predicates form one component. The past columns are m-1 independent columns of A; deleting the one row not connected to z loses at most one rank. Thus w>=m-2 for EVERY within-block order. Yet y=Ax is an O(m^2)-gate winning strategy and decision constant true. This falsifies a universal logarithmic component-rank claim for the given explicit representation, even with reordering within quantifier blocks. It does not exclude changing representation, exploiting functional constraints or decision-only routes. No unrestricted resource lower bound follows.

## Marked contradiction assumption
Assume P=NP. Fix one ordinary deterministic SAT implementation T_sat(Q)=O(Q^p), finite arbitrary p>=1, before h,k. A within-block variable permutation with w<=W can be verified by explicit graph and GE checks, uniformly polynomial in the given representation length. Hence its existence is NP and paid SAT prefix search acquires it or certifies absence. With fixed polynomial verifier encoding exponent a and polynomial count N^b of queries, acquisition <=N^{b+ap+O(1)} for original explicit input, all calls, failure, writing, decoding counted. This proves acquisition only for a preexisting representation and a feasible width, not existence. A rank-obstructed family above stays obstructed under within-block permutations. Unrestricted affine elimination or GF(3) domain restrictions on universally quantified field moves are not licensed. GF(3) adapter valid pointwise on Boolean assignments; any new auxiliary variables must respect prefix and polarity.

For canonical F_h with b(h)=h (prior BCD/RGR), suppose actual solver source yielded for every fixed h a pointwise equivalent conjunctive or dual disjunctive quantified affine representation of F_(2h) of length <=N^u, including acquisition time <=N^a0, max component rank <=c log_q N, with u,a0,c independent of h. If polynomial DP overhead exponent d fixed, charged T<=N^{max(a0,ud+c)+o(1)} and ordinary gates <=N^{3 max(1,a0,ud+c)+o(1)}, contradicting b(2h)=2h for sufficiently large fixed h. This also permits target additive or subdoubling routes if their actual charged exponents are proved separately. No such representation theorem follows here from P=NP. END ASSUMPTION.

## Lower bound and barrier audit
Cai-Watanabe DOI 10.1137/S0097539703422716: fixed-h Sigma_2^P language requiring >N^h gates, alternating time O(N^(h^2+h)). h not PH depth k. FLMV DOI 10.1145/1101821.1101822: for c<golden ratio some positive d forbidden for deterministic random-access SAT, not arbitrary p. DvM DOI 10.4230/DagSemProc.06111.20, printed pp7-8 visually checked Eq(3)-(4), Lemma5, Thm7: all-input compatible deterministic QSAT_k simultaneous tau+(k-1)sigma<k excluded for k>=2 (strict margin absorbs polylogs, scale time for diagonalization). Our polynomial-space ledger gives no sublinear sigma, and restricted input class does not meet theorem coverage. No actual unrestricted entry. Local DP works for arbitrary local predicates with charged evaluation; no special theorem about hypothetical SAT source. Factorization alone does not bypass relativization/algebrization; rank is representation-dependent and not a useful truth-table property against all small ordinary circuits (natural proofs). No ETH/SETH, FP=#P or cryptographic assumption. Delta extracts row stacks, Sigma proposes order/representation, Theta computes component messages, Pi verifies local exactness and shared pivot, CLOCK charges all. First OPEN: source-dependent common exponent on causal nonlinear representations, including acquisition and compatible space; allow switching to functional strategies when width grows. No new computational lower bound, only upper and explicit format/parameter comparisons.

## Executed reproducible finite tests
JS seeded 20261202, 800 random mixed-prefix games (400 per q), 12286 component-state updates, 140 true games, 12 equality controls, zero discrepancies versus exhaustive original quantifier recursion. Test uses direct finite span generation, not claimed production complexity. Reproduce using Node after replacing final console.log as needed.
```js
let seed=20261202;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
const vec=(n,f)=>Array.from({length:n},(_,i)=>f(i));const key=x=>x.join(',');
function run(q,n,own,P){
 const mod=x=>((x%q)+q)%q;
 const ids=vec(P.length,i=>i);
 const supp=P.map(p=>vec(n,i=>p.rows.some(r=>r[i]!==0)));
 const last=supp.map(a=>a.lastIndexOf(true));
 const truth=(j,s)=>P[j].ok.has(key(s));
 const slices=vec(n+1,t=>{
  let groups=ids.filter(j=>last[j]>=t).map(j=>[j]);
  for(let i=t;i<n;i++){let hit=groups.filter(g=>g.some(j=>supp[j][i]));if(hit.length>1){groups=groups.filter(g=>!hit.includes(g));groups.push(hit.flat().sort((a,b)=>a-b));}}
  return groups.map(g=>({g,rows:g.flatMap(j=>P[j].rows),off:g.map((j,i)=>g.slice(0,i).reduce((a,j)=>a+P[j].rows.length,0)),table:new Map()}));
 });
 let width=0,states=0,global=0;
 function span(rows,t){let s=[vec(rows.length,()=>0)];for(let i=0;i<t;i++){let m=new Map;for(let x of s)for(let b=0;b<q;b++){let y=x.map((v,j)=>mod(v+b*rows[j][i]));m.set(key(y),y)}s=[...m.values()]}return s}
 for(let t=n-1;t>=0;t--){
  global=Math.max(global,Math.round(Math.log(span(slices[t].flatMap(c=>c.rows),t).length)/Math.log(q)));
  for(let C of slices[t]){
   let st=span(C.rows,t);width=Math.max(width,Math.round(Math.log(st.length)/Math.log(q)));
   let children=slices[t+1].filter(D=>D.g.every(j=>C.g.includes(j)));
   for(let s of st){let vals=[0,1].map(b=>{
    let a=s.map((v,j)=>mod(v+b*C.rows[j][t]));
    const part=j=>a.slice(C.off[C.g.indexOf(j)],C.off[C.g.indexOf(j)]+P[j].rows.length);
    return C.g.filter(j=>last[j]===t).every(j=>truth(j,part(j)))&&children.every(D=>{let k=key(D.g.flatMap(part));if(!D.table.has(k))throw Error('missing projected state');return D.table.get(k)});
   });C.table.set(key(s),own[t]?vals.some(Boolean):vals.every(Boolean));states++}
  }
 }
 let got=ids.filter(j=>last[j]<0).every(j=>truth(j,vec(P[j].rows.length,()=>0)))&&slices[0].every(C=>C.table.get(key(vec(C.rows.length,()=>0))));
 function brute(t,x){if(t===n)return P.every((p,j)=>truth(j,p.rows.map(r=>mod(r.reduce((s,v,i)=>s+v*x[i],0)))));let a=brute(t+1,x.concat(0)),b=brute(t+1,x.concat(1));return own[t]?a||b:a&&b}
 if(got!==brute(0,[]))throw Error('root mismatch');
 return {width,global,states,got};
}
let tests=0,states=0,wins=0;
for(let q of [2,3])for(let i=0;i<400;i++){let n=1+rand(6),own=vec(n,()=>rand(2));let P=vec(1+rand(6),()=>{let a=1+rand(3),rows=vec(a,()=>vec(n,()=>rand(3)?0:rand(q)));let ok=new Set;for(let j=0;j<q**a;j++){let s=vec(a,i=>Math.floor(j/q**i)%q);if(rand(2))ok.add(key(s))}return {rows,ok}});let r=run(q,n,own,P);tests++;states+=r.states;wins+=Number(r.got)}
let controls=[];for(let q of [2,3])for(let m=1;m<=6;m++){let n=2*m;let P=vec(m,i=>({rows:[vec(n,j=>j===i?1:j===m+i?q-1:0)],ok:new Set(['0'])}));let r=run(q,n,vec(n,i=>Number(i>=m)),P);if(!r.got||r.width!==1||r.global!==m)throw Error('control');controls.push([q,m,r.width,r.global])}
console.log({tests,states,wins,controls});
```
