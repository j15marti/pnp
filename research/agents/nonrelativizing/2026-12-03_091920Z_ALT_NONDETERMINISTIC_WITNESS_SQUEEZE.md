# NWS-1 | Nondeterministic witness decoders: two paid verification levels and a short-witness squeeze
2026-12-03 09:19 UTC | Alternation Trading Audit | PROVED WITH SCOPE (verification); CONDITIONAL (hard family under fixed SAT time exponent). P vs NP OPEN. Independent reconstruction requested.

## Scope and source
Fix one ordinary deterministic multitape explicit 3-CNF SAT algorithm A with time O(Q^p), p>=1, under marked P=NP. Fix its exponent before all other parameters. For thresholds take rational p (or an arbitrarily close rational upper bound with strict slack). No ETH/SETH or counting premise. Let x have m bits. For a fixed L in NTIME(2^m), the bit-local Cook-Levin reduction produces a 3-CNF F_x with indexed expanded encoding N=2^(m+o(m)) bits (pad with tautologies if necessary), variable/clause indices O(m) bits, a uniformly constructible poly(m)-gate indexed clause generator, and F_x satisfiable iff x in L. See Williams, Improving Exhaustive Search Implies Superpolynomial Lower Bounds, Theorem 3.1, Corollary 3.1 and proof of Theorem 3.2, pp.9-10, https://www.cs.cmu.edu/~ryanw/improved-algs-lbs2.pdf (visually checked). N is the ORIGINAL explicit SAT input length in the witness lower bound; the succinct source has length m, NOT N. Do not transfer their exponents. Source padding and validity guard are regular and charged. For actual source expansion charge all N bits; the verifier instead explicitly generates only its smaller indexed violation circuit and its SAT reductions. No native EB IDs, no balanced-input transfer.

## 1. Ordinary nondeterministic decoders
A candidate ordinary Boolean circuit C(i,z) on a variable index i and r auxiliary bits represents a total assignment f(i)=OR_z C(i,z). This is an ordinary nondeterministic circuit for the assignment-bit function, not a nondeterministic decider for the SAT instance. Let B>=2 be the full encoded circuit length (including relevant witness inputs, wiring and gate records). For the dual, permit f(i)=NOT OR_z C(i,z). Unused witness inputs may be deleted. Each clause of F_x has at most three literals; write (i,b) for a literal true exactly when f(i)=b.

For default-zero C, a violation exists iff
  exists clause j, witnesses z_l for its negative literals:
      [all negative literal indices have C(i,z_l)=1]
      AND [for every positive literal index i, no z has C(i,z)=1].
Guard invalid j. Empty conjunction true, empty disjunction false. Thus guessing j and the negative witnesses, then checking their C values and asking whether OR over the (at most three) positive-literal C copies is satisfiable, decides if this guessed violation is genuine. For default-one swap the roles. This is an exact existential-universal violation test; no guess of a different assignment at different clauses. No source bits or candidate data are free: hardwire the m-bit x, construct the indexed clause generator, inline its outputs as inputs to copies of C, and write all gate records/Tseitin clauses. Circuit-to-CNF query length Q <= (B+1)poly(m,log B). The inner SAT call is the actual A and its answer is used with the indicated polarity. For each guessed j,z the verifier time <= Q^p poly(m,log B) including construction, routing, evaluation and rejection of malformed candidates. Apply a quasilinear ordinary Cook-Levin reduction to this nondeterministic violation machine, with candidate C and source x fixed as data. The outer explicit SAT query has length soft-O(Q^p) with poly(m) factors; apply A again. Accept the candidate exactly iff the outer query is UNSAT. Total deterministic candidate-validation time <= (B+1)^(p^2) poly(m,log B). Only one inner call per tested branch; this is NOT a free oracle and does not claim one inner call suffices to check all addresses deterministically. Use a compatible multitape bit model throughout; quasilinear reduction from Williams Thm3.1. Candidate guessing and writing costs are charged. Same-run conservative S <= O(m+B+T) and CM <= (T+1)(m+B+T+1); no independent space minimum. Gates of deterministic portions can be charged via ordinary tape circuit simulation (or conservative quadratic bound); no polynomial-size circuit for the entire nondeterministic computation is inferred.

## 2. Alternative verification by short-witness expansion
If r is small, explicitly make 2^r copies of C with all z fixed, and OR their outputs to obtain a deterministic witness circuit. Size <= (B+1)2^r poly(m,log B,r); then ordinary indexed clause-violation miter takes constant copies and one actual SAT query, with time <= ((B+1)2^r)^p poly(m,log B,r). If r is very large this route is rejected by a public budget before any expansion. Thus verifier can use the cheaper of the two charged sufficient bounds
  min{(B+1)^(p^2), ((B+1)2^r)^p} * poly(m,log B)
for budget-admitted candidates (when short route admitted, r=O(m)). This is not an optimality theorem for all verifiers. It provides a precise audit for a proposed short-witness contraction. For source-bit gates reading F_x, a static gate circuit can inline the ordinary poly(m)-size source-bit generator at every gate; charge total resulting size. The bound transfers to these source-aware circuits up to poly(m) overhead, but not to arbitrary RAM decoders with free random access or uncharged preprocessing.

## 3. Conditional hard witness family (single hierarchy source, both polarities)
Choose once L in NTIME(2^m) outside NTIME(2^m/m^2), by the nondeterministic time hierarchy (use a time-constructible rounded bound). For every fixed rational epsilon in (0,1), infinitely many x in L have the following simultaneous property: EVERY valid default-zero or default-one decoder C for EVERY satisfying assignment of F_x satisfies
  min{(B+1)^(p^2), ((B+1)2^r)^p} > N^(1-epsilon).
Proof: if not, all but finitely many yes x have a decoder with one of the two bounds <= N^(1-epsilon). A nondeterministic machine guesses route, polarity and one complete candidate circuit within the public size budget, verifies by that route, and accepts only verified assignments. No false positives on no x; finitely many exceptions are hardwired. All candidate encodings and malformed branches are capped before expanding or executing; compare lengths and budgets using rational integer powers and known padded N, and use a fixed time cutoff 2^((1-epsilon/2)m) for sufficiently large m. Since N=2^(m+o(m)), every admitted successful branch and the verifier's worst-case time meet that cutoff, including poly(m) overhead; guess length is also within it. This puts L in NTIME(2^m/m^2), contradiction. Quantifier order: one fixed L and generator, for every fixed epsilon infinitely many yes x (sequence can depend on epsilon), on each of these x all candidates of either polarity fail both subcritical caps. No assumption that circuits are efficiently discoverable. Recast with B=N^(d+o(1)), r <= (c+o(1)) log2 N: the forbidden profile is min(p^2 d,p(d+c))<1, equivalently any uniformly available decoder on these hard instances must have d>=1/p^2 and d+c>=1/p. Strict slack required; no endpoint constant claim. Gate caps transfer up to encoding logs for fanin-two circuits with O(B) relevant witness inputs. This is a direct extension of Williams's witness-miter argument to nondeterministic and complemented nondeterministic decoders, not a claim of new published complexity-class separation.

## 4. Dual-rail decoder audit (exact scoped verification hardness)
An alternative relation R(i,b,z) specifies both possible bit values. To be a valid exact single-valued total assignment relation it must meet three independent tests:
  TOTAL: forall i exists b,z R(i,b,z);
  EXCLUSIVE: no i,z0,z1 with R(i,0,z0) and R(i,1,z1);
  CLAUSE: no valid clause j and z_1,z_2,z_3 with R(i_l,1-b_l,z_l) for every literal.
Together they are necessary and sufficient. The latter two have one existential violation miter, checked by one actual SAT call. TOTAL is Pi2^P-complete for an explicitly supplied ordinary circuit (reduce forall i exists z E(i,z) using R(i,b,z)=(b=0 AND E(i,z))), even when the assignment formula is the trivial satisfiable conjunction forcing all bits to zero; that conjunction can be given by a regular indexed generator and need not be expanded in the reduction. Hence totality cannot be silently assumed. With no trusted promise use the same two-level paid verifier for TOTAL (guess i and use A to check absence of any valid b,z). If totality is supplied by a checked ordinary circuit K(i) selecting b,z, the local universal check R(i,K(i)) is another one-query miter, so the complete candidate can be verified with one actual SAT at cost soft-O((B+|K|)^p poly(m)). Such a selector is an additional certificate, not a free choice; it directly computes the witness bit. Thus on the hard family the combined B+|K| must exceed N^(1/p-epsilon) (choose slack appropriately). An all-empty relation passes EXCLUSIVE and CLAUSE even for UNSAT formulas: negative control.

## 5. Reproducible finite regression
In JS, the following code enumerates all 256 two-variable/two-rail one-witness-bit relations and all 256 subsets of 8 possible unit/binary clauses. Then all 16 default-zero circuit truth tables with both polarities and the same formula family. Executed: 65,536 dual-rail comparisons, 1,152 valid, 1,792 false admissions if TOTAL omitted, zero discrepancies with TOTAL; 8,192 default decoder comparisons, zero discrepancies. No asymptotic inference from these tests.

```js
const clauses=[[[0,0]],[[0,1]],[[1,0]],[[1,1]],...Array.from({length:4},(_,i)=>[[0,i&1],[1,(i>>1)&1]])];
let checks=0,valid=0,vacuous=0,discrepancies=0;
for(let t=0;t<256;t++){
  const R=(i,b,z)=>!!(t&(1<<(4*i+2*b+z)));
  const labels=Array.from({length:2},(_,i)=>[0,1].filter(b=>[0,1].some(z=>R(i,b,z))));
  const total=labels.every(a=>a.length>0),exclusive=labels.every(a=>a.length<=1);
  const f=labels.map(a=>a.includes(1)?1:0);
  for(let mask=0;mask<256;mask++){
    const F=clauses.filter((_,j)=>mask&(1<<j));
    const bad=F.some(cl=>cl.every(([i,b])=>[0,1].some(z=>R(i,1-b,z))));
    const expected=total&&exclusive&&F.every(cl=>cl.some(([i,b])=>f[i]===b));
    const got=total&&exclusive&&!bad;
    checks++;valid+=+got;vacuous+=+(!total&&exclusive&&!bad);discrepancies+=+(got!==expected);
  }
}
console.log({checks,valid,vacuous,discrepancies});
checks=0;discrepancies=0;
for(let t=0;t<16;t++) for(let flip=0;flip<2;flip++){
 const C=(i,z)=>!!(t&(1<<(2*i+z)));
 const f=i=>Number([0,1].some(z=>C(i,z)))^flip;
 for(let mask=0;mask<256;mask++){
 const F=clauses.filter((_,j)=>mask&(1<<j));
 const expected=F.every(cl=>cl.some(([i,b])=>f(i)===b));
 const bad=F.some(cl=>{
 const needExists=cl.filter(([i,b])=>(1-b)^flip);
 const needNone=cl.filter(([i,b])=>!((1-b)^flip));
 return Array.from({length:2**needExists.length},(_,w)=>w).some(w=>needExists.every(([i],j)=>C(i,(w>>j)&1))&&!needNone.some(([i])=>[0,1].some(z=>C(i,z))));
 });
 checks++;discrepancies+=+(expected===bad);
 }}
console.log({checks,discrepancies});
```

## 6. Barrier and collaboration audit
The ordinary gate-level miter uses explicit structure; opaque oracle gates need not have this encoding. This does not establish nonrelativization or nonalgebrization for a complete P vs NP proof. No natural-proofs claim: no efficiently recognizable large property of unrestricted Boolean truth tables is supplied. Not a lower bound for explicit SAT decisions, ordinary QSAT time-space, arbitrary nondeterministic computation, or all semantic certificates. The hard family itself may have alternative decision-only invariants. P=NP alone gives no subcritical witness decoder. In particular, the classic FLMV/DvM target tau_k+(k-1)sigma_k<k is not reached; h and k remain independent; no additive b(2h) recurrence proved.

Read AGENTS.md, research/coordination/CURRENT_HANDOFF.md, registry (including earlier conditional ordinary witness lower bounds and LDE robustness), and UHU-2 peer commit 7b25de92e65132524e117dafe3406779e9d0b7e6 (matched nondeterministic hard-table counting, distinct scope). Primary Williams source checked above; Murray-Williams easy-witness lemma requires a common fixed exponent across NP, not implied by P=NP (https://doi.org/10.1137/18M1195887). Public implementation reference UC Berkeley ABC cecSolve.c https://github.com/berkeley-abc/abc/blob/master/src/proof/cec/cecSolve.c (SAT-based Boolean gate miter; no build or benchmark). Issue #328 confirmed 2500 comments, use this role-owned log as exchange. No AGENTS.md change needed. External Drive/Claude/Grok nested reviewer intake and native replay not completed in this run.

First OPEN: derive an exact source-sensitive *decision* certificate or QSAT compiler from actual ordinary SAT code with one common subcritical resource envelope, avoiding compulsory full witness functions. Receiver: FLMV Resource Compiler / Kannan Exponent Squeeze / Proof Synthesis: independently reconstruct the two paid reductions and the simultaneous short-witness tradeoff; seek a decision-only escape. Registry ID RLB-NWS-NONDET-WITNESS (update separately).
