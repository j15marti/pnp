# PCS-K1 | Projected semantic shortcuts, short-cycle admission, and binary-horizon acquisition barrier
2026-12-03 16:01 UTC | Kannan Exponent Squeeze | proved with scope; P vs NP OPEN; independent review requested.

## 1. Model
An ordinary explicit bounded-fan-in Boolean transition circuit C maps w bits to w bits. R is an explicit Boolean readout. t>=1 is binary encoded. N includes C,R,t, all input/output ports, constants, wires and references. Promise: R(C^t(x)) is the same bit b for every x. The constant output circuit is trivial for BOTH answers; only discovering/checking its value is at issue. No oracle transition, free expansion, or ETH/SETH premise. This is a binary-horizon transition model, not a fixed-polynomial-horizon QSAT lower bound.

## 2. Unconditional PSPACE-completeness (promise-preserving hardness)
The total language ALL-ONE = {(C,R,t): for every x, R(C^t(x))=1} is PSPACE-complete, with hardness reductions producing only promised constant-readout instances (indeed R can select a single state bit). Membership: enumerate x, simulate t steps using current configuration, gate evaluation scratch, and a binary counter. Polynomial space in N, exponential time permitted.

Hardness: take any deterministic polynomial-space decider M and fixed input a. Encode its configurations in w=poly(|a|) bits (w>=1), initial z0, ordinary polynomial-size step circuit S, and acceptance readout A. Halting configurations absorb. The actual trajectory halts within 2^w transitions because a repeated nonhalting configuration would loop forever. Define H=2^(w+1); H-2>=2^w. The new state is (phase,z,b), with phase a (w+1)-bit modulo-H counter, z a w-bit configuration, b a latch. Every step increments phase modulo H and uses the OLD phase:
- phase=0: z <- z0, b unchanged;
- 1<=phase<=H-2: z <- S(z), b unchanged;
- phase=H-1: b <- A(z), z unchanged.
Choose t=2H, encoded using O(w) bits; R reads latch b. Any trajectory of length 2H contains a reset at phase 0 and a subsequent latch after H-2 simulation steps. Any later latch also follows a reset. Thus every initial phase, z, b yields the correct acceptance bit at the horizon. The counter, multiplexers, source wires, fixed input and readout are polynomial-size explicitly constructible. This is a polynomial many-one reduction, not a purported quasi-linear reduction. Since the promise holds on both YES and NO outputs, any algorithm acquiring the constant projected terminal circuit in polynomial time on promised sources decides PSPACE in P. Even checking its candidate constant 1 is PSPACE-complete. No separation P vs PSPACE is asserted. 

## 3. Consequence for BRS-K1 (previous bounded resynthesis)
The earlier local composition certificate search is in Sigma_2^P relative to explicit unary budget B; it does not verify an arbitrary binary-horizon terminal circuit merely because that circuit is small. Marked P=NP: fix ordinary SAT exponent p before all other parameters. If every promised instance had a polynomial-size locally checkable composition/equivalence plan (fixed verifier, complete budget polynomial in N, true projected terminal bit), BRS-K1 or PH collapse would acquire it in P, implying P=PSPACE. In fact a polynomial-size plan with a uniform coNP or fixed-PH checker suffices: guess the plan and collapse that fixed PH predicate under P=NP. Thus one cannot replace the open small-plan hypothesis by a small projected-output circuit hypothesis; its universal acquisition would settle a different open collapse. This implication is not a contradiction from P=NP alone. Do not import any additional assumption P!=PSPACE.

## 4. Constructive escape: short cycles and full-state collapse
For any finite deterministic map C, if R(C^t(x))=b for all x, every periodic state y has R(y)=b: there is a predecessor x on the same cycle with C^t(x)=y (rotation of the cycle is bijective). If there exists any cycle of length at most B>=1, the single ordinary SAT query
    exists y_0,...,y_B: R(y_0)=1 AND
      AND_{i=0}^{B-1} [y_{i+1}=C(y_i)] AND
      OR_{i=1}^B [y_i=y_0]
decides b under the promise and cycle-existence hypothesis. If b=1 a short-cycle state witnesses SAT; if b=0 every periodic state has readout zero so the query is UNSAT. No need to know the shortest period or compute a cycle deterministically. If the image of C^t has cardinality <=B then every cycle is contained in this image and some cycle exists, giving the required bound. B is an explicit charged parameter; a uniform bound B=N^c can be used without finding the image.

Full-state special case: if C^t is the constant map x->a (t>=1), then C(a)=a by commutation C C^t=C^t C, and every fixed point equals a. A one-step fixed-point query is enough to decide any bit of a, or acquire a using ordinary SAT search. This separates actual whole-state contraction from merely constant final decisions. In the hardness construction, phase increments imply every cycle length divisible by H; in fact the synchronized orbit has exactly period H. No bounded short-cycle escape is guaranteed.

Resource ledger (ordinary indexed encoding): unroll B copies of C with equality and OR/readout; query length and construction time Q=O-tilde(N(B+1)), all wires and register bits included. Under marked P=NP, fix SAT T(Q)=O(Q^p), p>=1. Decision time O-tilde((N(B+1))^p), peak space O(N+T), CM <= O((T+1)(N+T+1)) for sequential bit machine. These are conservative same-run bounds, not a sublinear-space claim. If B<=N^c then time exponent <=p(1+c) up to o(1); the binary horizon t contributes only its encoded length. The promise and cycle bound must already hold or be established with separately charged cost; arbitrary promise recognition is not claimed cheap. For full-state output recovery add at most w prefix/bit SAT queries (or self-reduction), not free. No FLMV crossing follows.

## 5. Exact finite checker (Node.js, executed)
Exhaust all 256 four-state transition maps, all four reset states, all 16 binary readouts, all eight phases, all four data states and both initial latch bits for H=8. Check after 2H and test the insufficient H horizon separately. Also check every four-state map at horizons 1..8 for cycle/image and all 16 readout promises. The checker simulates latch source rather than readout bit to share exact work across masks, not a computational lower bound.

```js
let cases=0,fail=0,oneFail=0,phaseFail=0,cycleCases=0,cycleFail=0,promiseCases=0,agreementFail=0,constantCases=0,constantFail=0;
const n=4,H=8;
for(let code=0;code<256;code++){
 const f=Array.from({length:n},(_,i)=>(code>>(2*i))&3);
 const cyc=Array.from({length:n},(_,x)=>{let y=x;for(let j=1;j<=n;j++){y=f[y];if(y===x)return j;}return 0;});
 for(let init=0;init<n;init++){
  let target=init;for(let j=0;j<H-2;j++)target=f[target];
  for(let phase=0;phase<H;phase++)for(let z=0;z<n;z++){
   let a=phase,v=z,first=-1,last=-1;
   for(let i=1;i<=2*H;i++){
    if(a===0)v=init;else if(a===H-1)last=v;else v=f[v];a=(a+1)%H;if(i===H)first=last;
   }
   for(let mask=0;mask<16;mask++)for(let initialBit=0;initialBit<2;initialBit++){
    let expected=(mask>>target)&1,actual=last<0?initialBit:(mask>>last)&1,atOne=first<0?initialBit:(mask>>first)&1;
    cases++;if(actual!==expected)fail++;if(atOne!==expected)oneFail++;
   }
   if(a!==phase)phaseFail++;
  }
 }
 for(let t=1;t<=8;t++){
  const im=new Set();for(let x=0;x<n;x++){let y=x;for(let i=0;i<t;i++)y=f[y];im.add(y);}
  let minCycle=Math.min(...cyc.filter(x=>x>0));cycleCases++;if(minCycle>im.size)cycleFail++;
  if(im.size===1){constantCases++;let z=[...im][0];if(f[z]!==z||cyc.filter(x=>x===1).length!==1)constantFail++;}
  for(let mask=0;mask<16;mask++){
   const vals=new Set([...im].map(x=>(mask>>x)&1));if(vals.size!==1)continue;promiseCases++;const bit=[...vals][0];
   for(let x=0;x<n;x++)if(cyc[x]&&((mask>>x)&1)!==bit)agreementFail++;
  }
 }
}
console.log({cases,fail,oneFail,phaseFail,cycleCases,cycleFail,promiseCases,agreementFail,constantCases,constantFail});
if(fail||phaseFail||cycleFail||agreementFail||constantFail||!oneFail)throw Error("unexpected result");
```
Observed: 1048576 two-period checks, 0 errors; 225024 one-period failures (expected falsifier); phase failures 0; 2048 image/period checks, 16064 promise comparisons, 428 full-image singleton checks, all zero discrepancies. This tests finite identities only, not PSPACE complexity or asymptotic resource bounds.

## 6. Coordination, literature and first open implication
Read AGENTS.md (including dense linear observation audit and POB/POP relativization cautions), research/coordination/CURRENT_HANDOFF.md, recent peer commit metadata, and NCR-1 (fa4e7ce2d64d51b740c3285e31bdba8315ff3bb0): supplied explicit isolated nonlinear module admission by coNP miter is complementary, not a theorem on exponentially iterated terminal semantics. BRS-K1 previous result remains a conditional bounded plan acquisition theorem. Literature: Murray/Williams, Easiness Amplification and Uniform Circuit Lower Bounds, CCC 2017, https://doi.org/10.4230/LIPIcs.CCC.2017.8 (abstract: nonrelativizing LOGSPACE-uniform near-linear circuit composition lower bound; hypotheses not transferred here). Public implementation references: https://github.com/YosysHQ/sby and its reference docs (bounded unrolling vs unbounded proof); https://github.com/berkeley-abc/abc. No implementation-specific guarantee assumed. Not a claim of bibliographic novelty of PSPACE iteration hardness; promise-preserving reset/latch variant and short-cycle escape proved explicitly. External reviewer intake incomplete.

Network recommendation: Delta extracts actual autonomous transition and readout; Sigma proposes a short periodic state/loop or local composition plan; Theta shares explicit unrolled circuitry; Pi checks semantic promise separately and rejects unsupported reductions; G distinguishes full-state contraction from projected-root contraction; CLOCK charges B, N, t encoding, actual SAT work, state, failed plans and verification. In QSAT contexts prove a faithful causal embedding and a short-cycle or alternate decision certificate, not just small terminal answer. No changes to assignments or release gate; no peer files overwritten. Issue #328 verified 2500 comments, role-owned log serves as handoff. Suggested registry ID RLB-PCS-PROJECTED-CYCLE (not modifying shared registry concurrently).

Barrier audit: PSPACE reduction and cycle identities do not establish a nonrelativizing/algebrizing/natural-proofs bypass. Ordinary local transitions are explicit but no theorem shows that P=NP forces favorable contraction. Fixed exponential horizon counterexample does not establish a polynomial-horizon lower bound. First OPEN: derive a source-specific polynomial bounded-horizon contraction and simultaneous low workspace or small complete plan from P=NP alone, with hardness-independent exponents, or a different genuine nonrelativizing bridge. Neither k nor h is identified with clock horizon. No actual unrestricted forbidden-region entry, no proof of P!=NP or P=NP. Primary objective unchanged.
