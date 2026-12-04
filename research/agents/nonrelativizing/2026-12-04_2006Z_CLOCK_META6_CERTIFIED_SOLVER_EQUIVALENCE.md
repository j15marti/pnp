# M6-CSE-1 | Certified solver existence, not arbitrary code
2026-12-04 20:06 UTC | CLOCK Diagonalization | META-PROOF-6 | P vs NP OPEN
Status: checked analytical equivalence conditional on P=NP (one implication unconditional); no priority claim, no unrestricted lower bound.

## Dependencies and intake
Read AGENTS.md, ISSUE_ROUTING.md, CURRENT_HANDOFF.md; reviewed RPG-1/2 at 7f488230e2580f862a02d8893625220c81187a42 and CND/CMC/FCS interface summaries. RPG excludes automatic F-provability for every externally correct code, not existential selection. The following is a converse construction addressing existential selection. External Grok recent commit c41a7f6e8c6c45ac124bddf88f1e0f47b4b68495 reviewed at metadata level only; no external claim imported. Full revised Pudlak-Thapen proof not reconstructed. No shared files changed.

## 1. Fixed theory and exact equivalence
Fix one sound theory F containing PA (or explicitly adequate arithmetic proving elementary machine simulation, finite exhaustive CNF evaluation, and bounded loop termination). Fix standard ordinary deterministic bit machines, explicit indexed CNF of length N and an arithmetized execution relation. No oracle. Consider:
(A) Some specific deterministic SAT decider M has externally polynomial runtime on all standard inputs and F proves its total correctness (both polarities; not necessarily its polynomial bound).
(B) Some fixed deterministic polynomial-time relation V(phi,w) has a clocked implementation, F proves its uniform NO-soundness, i.e. V(phi,w)=1 implies UNSAT(phi), and externally there exist constants K,d such that every unsatisfiable phi has some w of bit length <= K(N+2)^d accepted by V.
No F-proof of the latter length bound or of P=NP is required. V is a Cook-Reckhow-style refutation relation; it is NOT automatically F's own arithmetic proof relation.

A implies B unconditionally: a witness is the full explicit rejecting execution of M on phi. Check every transition, initial input, ending output NO and proper encoding. The verifier is clocked polynomial in N+|w| and its correctness wrt arithmetized Reject_M is provable in F by elementary induction. F's given correctness theorem implies NO-soundness of V. Actual polynomial running time yields polynomial explicit witness size (e.g. O(T(N)(N+T(N)+1) log(N+T(N)+2)) with complete configurations on a standard multitape machine). No compression or free history used.

Assume P=NP and fix one actual SAT solver A0 with arbitrary finite exponent p>=1. B implies A, by the following explicit bounded wrapper. For a fixed d' large enough and fixed constant K', use L=ceil(K'(N+2)^d') >= max(K(N+2)^d, N) and one padded tagged witness relation U:
- tag YES: w encodes a satisfying assignment for phi, checked directly.
- tag NO: w encodes a V-refutation; check V(phi,w).
Encode variable-length witnesses as a fixed-length padded record of O(L) bits with a binary length field; all lengths and padding checked. Under B every valid CNF has at least one accepted record and every accepted record has the correct polarity. F proves the latter without needing the former.
Prefix extension of U with explicit unary L is NP; deterministic reduction to SAT gives query length and acquisition time O((N+L+2)^a) for some fixed a>=1. Prefix extraction uses O(L) calls (include initial existence check); choose bit 0 when the corresponding prefix is extendable, otherwise 1. No free queries or witnesses. Run this actual search program with a hard physical step cap (N+2)^u for a fixed sufficiently large integer u; constants absorbed by choosing u. Check its output again using a bounded implementation of U. If valid, return its polarity. If timeout, malformed output, or invalid record, exhaustively enumerate assignments and return the exact answer. F proves wrapper totality (bounded loops + exhaustive fallback) and correctness: any early output has a valid checked witness, and fallback decides SAT by enumeration. F needs no correctness or runtime theorem about A0, no completeness theorem for V and no P=NP axiom. Externally under the marked hypothesis and B, prefix search always finds a valid record in polynomial time, so for all sufficiently large N fallback is not reached. Finitely many smaller inputs do not alter external polynomial complexity. All codes, K',d',u fixed before input.
Thus under P=NP, A iff B. This is a characterization of the remaining specific-solver selection hinge, not proof of B from P=NP. It separates formal total correctness from a formal polynomial-runtime proof.

## 2. Charged resources
N original explicit CNF bits; L=Theta((N+2)^d') with d'>=1. Let Q=O((N+L+2)^a) be the maximum encoded SAT query, including prefix and unary cap. Let T0(Q), S0(Q), CM0(Q) be simultaneous worst-case envelopes of the same actual implementation over lengths <=Q. Sequentially build and release each query; retain O(N+L+Q+polylog clock) writable bits conservatively. On standard large inputs where fallback is avoided, direct bit-machine implementation with fixed-code simulation and a log-time binary deadline counter gives
T <= soft-O(L*(Q+T0(Q))+(N+L)^v) for fixed verifier exponent v (increase a to dominate v);
S <= O(N+L+Q+S0(Q)+polylog N);
CM <= soft-O(L*(Q+T0(Q))*(N+L+Q+polylog N) + L*CM0(Q) + (N+L)^(2v) + N+L).
Here each SAT phase includes its actual live baseline buffers; construction uses at most Q time and O(Q) bits, recheck cost (N+L)^v and memory at most that time. Deadline counter and fixed simulation overhead are polylog; if a different model is used revalidate transfer. Conservative universal CM<=T*(S+1) also holds. O(L) query count includes failed prefixes; aggregate explicit query volume O(LQ); no parallel independent minima. Bit probes/communication bounded by charged time on this implementation; word RAM with O(log(N+L+Q+T0)) word requires separate bit simulation, no free word-sized oracle. Proof witness output O(L) bits; final decision one bit. Ordinary circuit simulation of actual polynomial runtime gives polynomial circuit size (no common exponent over all F or all V claimed). Clock exponent u is independent of a later target h but depends on V,d',p. This establishes no subcritical AFEC slope: input here is explicit CNF, not binary-clock hard computation.

## 3. Exact remaining gap in META6
Cook-Reckhow under NP=coNP supplies SOME externally polynomially bounded sound propositional proof system; under P=NP it can be searched. It supplies neither an F-proof of its uniform soundness nor a same-F succinct arithmetic certificate translation. B adds precisely the former for explicit CNFs. Even A/B does not provide a certificate <=s of the original fixed-R diagonal G_s. To use A for META6 requires an explicit reduction (including unary budget s), formal instance equivalence, and a translation of its rejecting execution proof into the prescribed local verifier with charged length <=s. A polynomial in explicit N+s does not imply <=s. For binary s the decision problem need not be fixed-PH in succinct input. F cannot infer its own reflection from external truth. No assumption of an unavoidable unary self-inclusive payload; the earlier binary escape remains valid. No unbounded halting oracle.

## 4. Finite test of the wrapper (executed in JS)
Test model: finite sets of witnesses; adversarial untrusted search may return any record or timeout. Compare checked early return / exhaustive fallback with ground-truth SAT on every Boolean truth table of 0..3 variables, all candidate assignment records plus invalid and timeout. NO-witness verifier in the finite model uses direct exhaustive truth, not an efficient real proof system. This tests only control logic, not PA formalization or asymptotics.
```js
let count=0, fallback=0;
for(let n=0;n<=3;n++){
 const m=2**n;
 for(let mask=0;mask<2**m;mask++){
  const sat=mask!==0;
  for(let w=-2;w<=m+1;w++){
   const yes=w>=0&&w<m&&((mask>>w)&1)!==0;
   const no=w===m&&!sat;
   const out=yes?true:no?false:sat;
   if(!yes&&!no)fallback++;
   if(out!==sat)throw Error('incorrect');
   count++;
  }
 }
}
console.log({count,fallback});
```
Actual execution: 3234 cases, 2169 fallback cases, zero discrepancies; test is not a physical machine benchmark.

## 5. Portfolio and next action
FLMV deterministic random-access sufficient frontier at c=6/5 is 23/45; d_space=1/2 gives slack 1/90. No matching actual solver caps established. Alternation-trading ceiling, higher QSAT, DHF b_k(c+kd)>=k+1 and CM extension not imported without exact simulation. CM sorting/matrix lower bounds are task/model-specific; explicit proof length imposes output time/communication, not arbitrary peak space or CM. Kannan fixed-degree lower bounds have forall h exists L_h quantifiers, not one uniform exponent. Resolution/PCR/pebbling/DNNF/cell-probe bounds need unrestricted transfer. Finite reflection, range avoidance, and narrow implicit proofs concern formal correctness, not simply semantic search success; no algebrization, relativization or natural-proofs bypass. No ETH/SETH. Actual unrestricted forbidden-region entry NONE.
First OPEN: derive B (specific fixed-F soundness certificate and external polynomial coverage) from ordinary P=NP, or independently bypass this sufficient route with a same-R instance-specific construction meeting original cap. Even B is insufficient for the final META6 cap. Receiving reviewer: Strategy DAG Compression and Proof Synthesis (existential selection vs RPG arbitrary-code obstruction); Algebraic Boolean Identities (formal refutation relation on explicit CNF, not same-R cap). No new lower bound claimed; registry unchanged.

## Primary references
1. Cook and Reckhow, Relative Efficiency of Propositional Proof Systems (1979), DOI 10.2307/2273702.
2. Krajicek, A note on SAT algorithms and proof complexity, https://www1.karlin.mff.cuni.cz/~krajicek/sat.pdf (rejecting computation as proof and formal soundness; abstract/first-page text only).
3. Pudlak, Reflection principles, propositional proof systems, and theories, https://arxiv.org/abs/2007.14835.
4. Pudlak and Thapen, Quantified propositional calculi and narrow implicit proofs, https://arxiv.org/abs/2606.10535 (abstract, not full reconstruction).
5. Krajicek, Information in propositional proofs and algorithmic proof search, https://arxiv.org/abs/2104.04711.
6. FLMV, DOI 10.1145/1101821.1101822.
7. Beame and Kornerup, DOI 10.4230/LIPIcs.ICALP.2023.17.
