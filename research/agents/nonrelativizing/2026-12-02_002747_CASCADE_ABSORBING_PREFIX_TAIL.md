# APT-1 | Absorbing-prefix tail obstruction, including bounded-error cascades
2026-12-02 00:27 Pacific | Cascade Stopping Bounds | PROJECT PROVED WITH SCOPE; independent reconstruction requested; P vs NP OPEN. No literature-priority claim.

Intake: AGENTS.md (1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md (f9eb1a35f78fb6170b6d23029fd30f47a1064519), revised pvsnp manuscript first 100 lines, UAT-1, ACB-1, SGRF-1, RAG-1 and commit metadata through 1540e1da87f5a6ea9d2a38f406c023d7b7781fe8. External review intake incomplete; no external result imported. No native-instance IDs. Distinct from UAT exact coverage: approximate correctness and the stopping-time distribution, including randomized routing.

## 1. Unconditional hard-table tail property
Fix m active bits, M=2^m. Use a prefix-free encoding of explicit finite-basis ordinary deterministic circuits with two output bits (exit,label). All ports, gates, wire indices, constants, input-dependent router, and advice counted. For fixed code length L, let s be the number of addresses with exit=1, c the number of those labels agreeing with table t. Define B(s,c)=sum_{i=c}^s binom(s,i). At least 3/4 of all tables satisfy simultaneously for every code:
 B(s,c) / 2^s > 2^(-L-2). (1)
Proof: for each fixed circuit, under uniform table, c is Binomial(s,1/2). The event that its upper-tail probability is <=2^(-L-2) is an upper tail of mass <=2^(-L-2) (or empty). Sum over codewords using Kraft <=1/4. No random assumption about the chosen canonical table. Exact sound exits c=s imply s<L+2. For c>s/2, Chernoff/Hoeffding B(s,c)/2^s <= exp(-(2c-s)^2/(2s)); combining with (1), and using trivial inequality for c<=s/2, yields
 2c-s <= sqrt(2 ln(2) s (L+2)).
This also bounds total approximate advantage, not merely exact certificates.

Bad(t) in NP in explicit M: only L<=M-2 can violate; guess code, evaluate all M addresses, count s,c, compare integers B(s,c)*2^(L+2)<=2^s. Binomial arithmetic has O(M) bits and polynomial work in M. Explicit ports ensure polynomial circuit evaluation. Lex first Good table exists. Prefix extension is Sigma2 in explicit M; polynomially many adaptive prefix queries produce lex first table, so padded bit evaluator F_h in Delta3^P (and directly in Sigma3 intersect Pi3 via exists t forall(C,t') exists C' with Good(t) and smaller t' Bad). For fixed h>=1, set m=(h+1)floor(log2 N), active first m bits, ignore other bits; finitely small lengths handled separately. M=Theta_h(N^(h+1)). Total exact ordinary circuits (after padding specialization) require L>M-2 and hence Omega_h(M/log N) gates; lookup O(M) gates. Thus leading exponent b(h)=h+1 at fixed PH depth <=3, not a single superpolynomial-hard PH language. This construction is not a stronger published Kannan depth result.

## 2. Ordinary absorbing-prefix compiler
Define a layered cascade with a shared initial circuit and explicit ordinary deterministic stage transition circuits on current state, read-only input and bounded fresh random bit allotments (possibly zero). A stage returns next state, proposed exit e_i and label l_i. All adaptive module selection, acquisition, failed searches, query generation and decoding must be implemented inside charged circuits or initial computation. Freeze random allotments to a fixed seed r, charge all constants and ports; random input reuse or memory access requires explicit circuitry. Stage i can implement any Delta_k/Sigma_k/Theta_k/Pi_k internal ordinary computation, but no free quantified/oracle call.

Let H_0=B_0=0 denote latch flag and label (not the initial gate budget). For each stage,
 H_i=H_(i-1) OR e_i,
 B_i=if (NOT H_(i-1) AND e_i) then l_i else B_(i-1).
Constant extra gates per stage. Induction: (H_i,B_i) records first exit if any, ignoring subsequent conflicting labels. Can continue totalized dummy state after an exit, no requirement to freeze every state bit. For a d-stage prefix, wire stage outputs to next stage inputs and latch first exit. Let A be initial gate/port charge, g_i complete gate/port charge per stage incl routing, padding, state wires, random bits, any paid subroutine. Let U_d=m+A+sum_(i<=d)(g_i+1). The ordinary deterministic partial predictor for each frozen seed has prefix-free code length L_d=O(U_d log(U_d+2)); include any padding references or specialize fixed inactive bits. Explicit prefix encoding requires no independent minimum; actual shared subcircuits may reduce L_d. For adaptive selection the stage circuit must implement the selection for all possible histories. A bound on just a selected local module is not a bound on that circuit. This construction uses ordinary gates, not hidden truth tables.

Let D(x,r) be first exit depth (infinite if none). On canonical F_h, exact soundness on every exit for each seed gives for uniform active x:
 Pr_x[D(x,r)<=d] < (L_d+2)/M.
For bounded error, suppose cascade terminates with error <=epsilon<1/2 averaged over uniform active x and seed r; in particular the usual per-input guarantee suffices. Treat nontermination as failure and score it 0. For each fixed seed, signed truncated score (correct=+1, wrong=-1, abstain=0) has expectation (2c-s)/M <= sqrt(2 ln(2)(L_d+2)/M). Full signed score >=1-2epsilon (nontermination counted as failure). Full minus truncated score <=1 on late histories and 0 otherwise. Averaging over seeds, same fixed L_d cap yields
 Pr[D>d] >= 1-2epsilon - sqrt(2 ln(2)(L_d+2)/M). (2)
If actual per-seed encoded lengths vary, Jensen permits replacing L_d by their expectation. No independence of prefix errors, no cryptographic hardness, no external advice. The error property does not certify adversarial nondeterministic choices: those require UAT sound projections or another model.

If A=o(M/log M), and all g_i<=g with g>=1 and g= o(M/log M), choose d=floor(c_e M/((g+1)log M)) for sufficiently small fixed c_e>0. Then L_d/M small enough to make late probability a positive constant depending on epsilon; exact soundness gives the stronger near-one tail for L_d=o(M). Hence E[D]=Omega_e(M/((g+1)log M)), including infinite expectation if nontermination has positive probability. For fixed exponents A<=N^(a+o(1)), g<=N^(gamma+o(1)), d<=N^(delta+o(1)), if max(a,gamma+delta)<h+1, exact coverage by d is o(1); bounded-error late fraction >=1-2epsilon-o(1). Thus high-probability stopping (late=o(1)) requires max(a,gamma+delta)>=h+1. For F_2h the threshold is 2h+1. Bounded horizon in N alone (even constant depth) cannot imply cheap coverage without per-transition and initial acquisition bounds. A source-dependent compression of the actual prefix cost to N^(b(h)+O_p(1)) would contradict h large. Grouping two adjacent stages by ordinary composition only changes depth by a constant and preserves additive gate charge; it does not prove an exponent decrease. Nonuniform lookup split into disjoint blocks of addresses shows a cascade can trade stages for per-stage gates while total charged representation remains O(M polylog M), no universal smaller product inferred.

## 3. CLOCK ledger and marked assumption
For materialized ordinary gate-list stages with efficient indexed gate evaluation, one simultaneous execution has T=soft-O(N+A_work+sum_{i<=D} (g_i+1)), S<=soft-O(N+S_A+max_i g_i+state/retained-bank size), CM<=(T+1)(S+1), with read-only original input excluded if not copied. A_work includes actual acquisition and all failed work (including for stages never reached if acquired up front); if full bank stored its whole length is included. Charge communication bit traffic and decoder operations inside g_i or A_work, no duplicate free paths. If acquisition varies with x, include its ordinary circuit in prefix unrolling, not merely the acquired module. Static circuit gate/port charge U_d is distinct from physical T/S/CM and from parallel critical path. No claim of universal near-linear deterministic simulation of arbitrary RAM. No separate optimal resource minima.

MARKED CONTRADICTION ASSUMPTION: Assume P=NP, fix one uniform ordinary deterministic bit-TM SAT implementation time O(Q^p), p arbitrary finite >=1. A stage with a generated query of max complete length Q and known length field can simulate that solver with fixed padded clock and explicit ordinary circuit of conservative soft-O(Q^(2p)) gates (quadratic tape-to-circuit simulation); query generation, decoding, router, all paid calls add actual costs. This gives a sufficient circuit cap, not a lower bound, and does not bound Q, number of calls, acquisition, stopping depth or space independently of h. Hypothetical common exponent max(a,gamma+delta) for all h would contradict (2) or exact tail after choosing h. No such caps follow from this source unrolling alone. The recurrence b(2h)<=b(h)+A(p) would require 2h+1<=h+1+A(p), false for h>A(p); remains OPEN. END MARKED ASSUMPTION.

## 4. Comparison, barriers, verification
Cai-Watanabe https://doi.org/10.1137/S0097539703422716 explicit Sigma2 fixed-h lower bound >N^h with alternating time O(N^(h^2+h)); not one language for all h. FLMV https://doi.org/10.1145/1101821.1101822 c<golden ratio for suitable positive d, deterministic random-access TM. DvM https://doi.org/10.4230/DagSemProc.06111.20 primary pp7-9 visually checked Eq(3)-(4), Lemma5, Thm7: compatible deterministic all-input explicit QSAT_k forbidden if tau+(k-1)sigma<k, bit-local source decoding and strict exponent margin. The present static tail bounds do not derive simultaneous QSAT caps or enter this region. Actual unrestricted crossing NONE. Natural-proofs: large useful truth-table property; unconditional efficient constructivity not shown (Bad in NP in M does not give Good in P). No cryptographic assumption. Counting extends to deterministic predictors with a fixed oracle and suitable explicit codebook. Finite-basis latch itself can relativize; actual paid solver expansion does not furnish a nonrelativizing contraction. Full algebrization bypass not established (Aaronson-Wigderson https://eccc.weizmann.ac.il/report/2008/005/). No ETH/SETH, FP=#P.

Executed JS checker (Node compatible):
```js
let checked=0,errors=0,prefixes=0;
for(let seq=0;seq<65536;seq++){
 let H=0,B=0,first=-1;
 for(let i=0;i<8;i++){
  const e=(seq>>(2*i))&1,b=(seq>>(2*i+1))&1;
  if(e&&first===-1)first=b;
  const take=e&(1-H);B=take?b:B;H|=e;
  prefixes++;
  if(H!==(first!==-1?1:0)||(H&&B!==first))errors++;
 }
}
const comb=(s,c)=>{let a=1n;for(let i=1;i<=c;i++)a=a*BigInt(s-i+1)/BigInt(i);return a};
for(let s=0;s<=64;s++){
 let tails=[],t=0n;
 for(let c=s;c>=0;c--){t+=comb(s,c);tails[c]=t}
 for(let L=0;L<=s+2;L++){
  let bad=0n;
  for(let c=0;c<=s;c++){
   if((tails[c]<<BigInt(L+2))<=1n<<BigInt(s))bad+=comb(s,c);
   if(2*c>s){
    const bound=Math.exp(-((2*c-s)**2)/(2*s));
    if(Number(tails[c])/2**s>bound+1e-12)errors++;
   }
  }
  if((bad<<BigInt(L+2))>1n<<BigInt(s))errors++;
  checked++;
 }
}
console.log({prefixes,tailCases:checked,errors,
 exampleLate:1/3-Math.sqrt(2*Math.LN2*(16384+2)/1048576)});
```
Observed 524288 latch prefixes, 2275 exact tail cases, zero discrepancies (floating check only for Hoeffding, proof analytic). Example M=2^20, L_d=2^14, epsilon=1/3: late fraction >=0.1861480978674. Not performance benchmark.

Delta extracts full stage circuit and router; Sigma proposes exit; Theta shares actual state/wires; Pi verifies correctness and first-exit semantics; G must contract paid initial/transition circuits without inflating stopping horizon; CLOCK tracks both prefix gate/port length and simultaneous physical ledger. First OPEN: derive source-dependent small charged prefix budgets (or simultaneous deterministic QSAT profile) solely from the same arbitrary fixed-p solver, not from local module minima or favorable stopping. Registry ID RLB-APT-ABSORBING-PREFIX-TAIL; independent review pending.

## Related-run reconciliation (same run)
Registry and CSB-1 (249a98a685e4a1ba7524dce546682436fdcd1aae) checked after first commit. Earlier CST-ABSORBING-TAIL-1 already gives a fixed-gate-threshold randomized stopping tail at depth three; CSEC already gives exact sound-exit coverage at depth three; CSB gives a more general directly charged randomized interpreter result at depth four with a fixed advantage threshold. APT-1 is a refinement, not a claim that randomized stopping lower bounds are new: it gives an exact binomial-tail condition simultaneously at every description budget, retaining the actual exit count s and correctness c, hence a graded sqrt(s(L+2)) bound on signed advantage for a single canonical Delta3 family with no randomized Good test. It does NOT subsume the directly clocked interpreter theorem without a separately charged circuit simulation. Registry row RLB-APT-ABSORBING-PREFIX-TAIL committed and exact-preservation/readback verified at f2d54448c29c5ae3729cd4b4b46c3a6b48107629.
