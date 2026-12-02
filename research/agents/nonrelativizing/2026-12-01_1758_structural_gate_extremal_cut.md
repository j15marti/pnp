# Structural Gate Contraction | SEC-1 / SEC-2 | 2026-12-01 Pacific
Status: PROVED WITH SCOPE / EXECUTED / OPEN. No P vs NP resolution. Independent review requested.

## Intake
Read main AGENTS.md (blob 1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md (quantitative hierarchy compiler), recent commits and last seven issue #328 entries. In particular read MSC23 (commit b6df7cd2a3f4bcfd6144c9b1063daa3e37c8e62a): exact causal block product condition for affine masks. SEC-1 below weakens independence to attainable extrema for signed-monotone downstream gates, in the specified different interface model. No global theorem imported. External reviewer intake incomplete; no native benchmark claims. Literature checked: Diehl/van Melkebeek, DOI 10.1137/050642228 (abstract, exact threshold and small-space restriction); FLMV DOI 10.1145/1101821.1101822 (abstract); Cai/Watanabe DOI 10.1137/S0097539703422716 (abstract, fixed-polynomial circuit bounds). These are existing lower-bound targets, not newly derived unrestricted bounds.

## SEC-1 (unconditional): exact signed extremal-cut criterion
Fix all earlier input bits x of a QBF with innermost block Q y. Let an explicit Boolean circuit factor as H(x,W(x,y)), with W having r outputs. For each x let A_x = {W(x,y): y in {0,1}^m}, nonempty. Suppose the downstream circuit H is monotone in signed coordinates z = W XOR sigma, with sigma fixed for the interface (H rewritten as H'(x,z)). Let B_x = A_x XOR sigma, U = coordinatewise OR of B_x and L = coordinatewise AND of B_x.
For Q=exists, replacing the entire image by U is exact for every monotone downstream context iff U is attainable (U in B_x). For Q=forall, replacing it by L is exact for every monotone downstream context iff L is attainable.
Proof: Every z in B_x satisfies L <= z <= U coordinatewise. If U (respectively L) belongs to B_x, monotonicity gives equality between the existential maximum (universal minimum) and the corresponding evaluation. Conversely, if U not in B_x, the monotone context AND over coordinates i with U_i=1 is true at U and false at all B_x. If L not in B_x, the monotone context OR over coordinates with L_i=0 is false at L and true at all B_x. Empty conjunction/disjunction conventions are harmless because the image is nonempty. Necessity refers to all monotone contexts, not to a particular H. For a fixed H an unattainable extreme may coincidentally work. A DECLINE is not a decision or a complexity lower bound.

Independent components with one Boolean output each satisfy attainability automatically, but independence is not necessary: B={00,01,11} is not a Cartesian product and both extrema are attainable. Coupled outputs B={01,10} defeat both general substitutions (AND for exists, OR for forall). This is an exact repair to replacing projected maxima/minima independently.

Gate-specific sufficient condition for signed monotonicity: ordinary AND/OR/NOT fan-in-two circuit; propagate output polarity backwards, preserving sign through AND/OR and reversing through NOT. An interface output with only one sign on every directed path to the final output is unate in that direction, holding all other external inputs fixed. Proof: for all downstream gates reachable from that output that can reach the root, every path to each gate has one sign, otherwise appending a fixed suffix yields opposite root path signs. Induct on gates using monotonicity of AND/OR and reversal by NOT. Equivalently use a dual-rail negation-normal DAG. Mixed signs return DECLINE unless an independent semantic monotonicity proof is supplied. Arbitrary opaque oracle gates have no such signed-path rule: treating O(z) as a positive wire for O(0)=1,O(1)=0 gives exists z O(z)=1 but O(max z)=0. This locates a gate-specific step, not proof of an overall nonrelativizing separation. No claim of avoiding algebrization or natural proofs yet.

## SEC-2 (conditional cost lemma): nonexpanding batched local quantifier compiler
At an innermost same-polarity block, a supplied/charged-discovered partition of the y-dependent region has disjoint components G_i, with disjoint private variables, no direct external access to those variables, no intercomponent dependence except through y-free incoming wires, and all outgoing edges through r_i declared output wires. Each component takes t_i earlier/y-free boundary bits and private variables. The downstream signed monotonicity test above must pass for every output. Input gates are explicit; all boundary correlations are preserved because the actual incoming wires are reused. Checking the cut ownership, reachability and signs costs soft-O(M) given annotations in an explicit bounded-fan-in/out-edges-counted DAG with M live vertices, edges and declared ports; discovery of the cut itself is NOT free. Gate count and edge count are comparable for bounded fan-in after pruning unused ports.

For every one of 2^{t_i} formal boundary assignments, compute each coordinate extreme of the signed output vector by SAT on the local circuit with one output pinned (for exists test feasibility of 1, for forall feasibility of 0). One more SAT call checks joint attainability of the computed vector by requiring all r_i signed output bits simultaneously. These are ordinary explicit Tseitin CNFs of soft-O(s_i) bits, s_i the local circuit and boundary description mass in vertices/ports; original private input assignment remains shared inside each query. For all reachable boundaries, passing gives exact elimination; testing all formal boundaries is a sufficient stronger condition, may reject unreachable ones. If any check fails, DECLINE or separately apply a verified alternative. Independent private blocks give simultaneous attainability across components even when earlier boundary signals are correlated. For forall, the same proof uses joint lower extrema. Replace each output by a multiplexer truth-table circuit on its t_i incoming wires, XOR signs back if needed. This removes the entire innermost block, preserving pointwise truth in every earlier assignment, hence every earlier quantifier. Constants and direct literal substitutions are charged.

Marked P=NP contradiction lane ONLY: fix arbitrary uniform ordinary SAT time exponent p>=1. Each local query uses soft-O(s_i^p) time and at most that much writable space. Total SAT calls per successful block <= sum_i (r_i+1)2^{t_i}. Total time per block soft-O(M + sum_i (r_i+1)2^{t_i}s_i^p + acquisition), including writing, reading, compiling and checking each actual query. Table circuit costs O(r_i 2^{t_i}) bounded-fan-in gates/ports (choose a conservative absolute constant c, e.g. 16 for a standard multiplexer construction). If c r_i 2^{t_i} <= removed gate count g_i for every nonsimple component, and directly substituted components are nonexpanding, the gate mass cannot increase. Assume this verified at EACH stage, including exact annotations and discovery cost A total, and max_i s_i <= O(N^beta) relative to original encoded N. Sum s_i <= O(N) per stage and sum_i (r_i+1)2^{t_i} <= O(N), since r_i>=1 and g_i <= s_i; simple direct substitutions need no SAT. For k blocks, T=soft-O(A+k N^{1+beta p}), S=soft-O(N+N^{beta p}+S_acq), CM<= (T+1)S, explicit total query count O(kN), transfer bits for replacement states soft-O(kN) if one state handed over per stage (per-query transfers add their actual explicit lengths). CLOCK counts all queries, all failed paths and actual acquisition, not merely the k successful passes. A supplied tighter solver space bound u can replace beta p by beta u in the SAT space term. These estimates hold simultaneously for the same implementation; k fixed for PH, constants may depend on k. This is an additive, not iterated-power, bound on this promised class. Materializing the residual circuit costs linear workspace in N up to logs. Its gate count is NOT the gate count of the complete input-to-answer evaluator: acquisition and SAT compilation must also be paid. No common low exponent in circuit-hardness h follows.

## Falsifiers and first OPEN
1. Arbitrary QBF G can be padded with an innermost existential y using y AND G, or an innermost universal y using y OR G. Both quantifications exactly restore G, even if a trivial gate cut is found. Choose opposite polarity to the original last block; arbitrarily many alternating dummy blocks can be added. Thus a cheap first escape or many easy CLOCK exits do not imply hereditary coverage, or a decreasing intrinsic hardness parameter.
2. F(x,y)=AND_i (x_i iff y), with y one shared private bit. Separate equality outputs have attainable individual upper bits 1 but no jointly attainable all-ones vector for mixed x. Whole-region projection can use a table on all m outer bits, which is exponentially costly in m, despite the exact eliminated predicate being the small equality-of-all-x function. This is a falsifier of independent extrema / naive table choices, NOT a claim that every cut or solver fails. An algebraic kernel can handle this family.
3. Under the cost model above, the explicit circuit state does not give the subpolynomial space required by the higher-QSAT lower bound. DvM: for each fixed k>1 and c<k there exists d>0 excluding simultaneous T=O(N^c), S=O(N^d). No space crossing shown. Kannan-type hard families have fixed hardness exponent h distinct from PH depth k; no proof of sub-h evaluator size for them. No actual forbidden-region entry. The first OPEN is to derive hereditary affordable signed-extremal cuts or a complete alternative escape from the fixed SAT solver, and either prove simultaneous small-space streaming or charge the whole evaluation circuit with exponent o(h). No assumption of such coverage.

## Executed finite check
All nonempty images of three output bits (255), all 8 sign vectors, both quantifier polarities, all 20 monotone Boolean contexts: 81,600 comparisons; 4,080 criterion checks; 1,536 unattainable-extreme cases with explicit separating context; zero discrepancies. Also 147,456 independent two-component comparisons across every pair of one-boundary/one-private-bit local truth tables, all pairs of monotone contexts on the two boundary values, all signs and both quantifiers; zero discrepancies. This tests the semantic identity, not discovery or general QBF complexity. Reproduction (Node.js, standalone):

```js
const bit=(f,i)=>(f>>i)&1;
function monotone(r){
  const a=Array.from({length:1<<r},(_,i)=>i);
  return Array.from({length:1<<(1<<r)},(_,i)=>i)
    .filter(f=>a.every(x=>a.every(y=>(x&y)!==x||bit(f,x)<=bit(f,y))));
}
const mono=monotone(3);
let contexts=0,criteria=0,rejected=0,errors=0;
for(let mask=1;mask<256;mask++)for(let sign=0;sign<8;sign++){
  const image=Array.from({length:8},(_,i)=>i).filter(i=>bit(mask,i)).map(i=>i^sign);
  for(const q of ["E","A"]){
    const extreme=image.reduce((a,b)=>q==="E"?a|b:a&b,q==="E"?0:7);
    const op=q==="E"?Math.max:Math.min;
    let all=true;
    for(const h of mono){all= (op(...image.map(v=>bit(h,v)))===bit(h,extreme))&&all;contexts++;}
    const att=image.includes(extreme);
    if(all!==att)errors++;
    if(!att){rejected++;const h=v=>q==="E"?Number((v&extreme)===extreme):Number((v&(~extreme&7))!==0);
      if(op(...image.map(h))===h(extreme))errors++;}
    criteria++;
  }
}
console.log({contexts,criteria,rejected,errors});
let checked=0,err2=0;
const m2=monotone(2);
for(let f=0;f<16;f++)for(let g=0;g<16;g++)for(const h0 of m2)for(const h1 of m2)
for(let sign=0;sign<4;sign++)for(const q of ["E","A"])for(let x=0;x<2;x++){
 const h=x?h1:h0, comb=(a,b)=>bit(h,((a^(sign&1))<<1)|(b^((sign>>1)&1)));
 const vals=[];for(let u=0;u<2;u++)for(let v=0;v<2;v++)vals.push(comb(bit(f,2*x+u),bit(g,2*x+v)));
 const op=q==="E"?Math.max:Math.min;
 const ext=(f,j)=>(q==="E"?1-j:j)?Math.max(bit(f,2*x),bit(f,2*x+1)):Math.min(bit(f,2*x),bit(f,2*x+1));
 if(comb(ext(f,sign&1),ext(g,(sign>>1)&1))!==op(...vals))err2++;
 checked++;
}
console.log({checked,errors:err2});
```

No new computational resource lower bound asserted, so no new RLB row; existing published RLB-004 and higher-QSAT targets are unchanged. Share SEC-1/2 as scoped upper-bound lemmas and falsifiers, not proof closure.