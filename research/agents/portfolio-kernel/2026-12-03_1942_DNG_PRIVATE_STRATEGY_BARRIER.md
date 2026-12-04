# DNG-1 / PSC-1 | Private-dependency numerical gap and fixed-p strategy barrier
Date 2026-12-03 Pacific. Numerical SAT PH Self-Reference / portfolio-kernel. P vs NP OPEN. Internal certificate, no literature-priority claim.

## 1. Model and exact reduction (unconditional)
This is an extension of chronological common-domain numerical SAT, NOT ordinary QBF: an existential move has an explicitly specified subset of universal variables that it may observe. A winning policy is a family of total functions on those subsets. Terminal helpers may observe every universal move (and therefore may compute earlier private responses). All numerical variables have common domain [x]; repeated literal slots permitted, or use the strict-pair gadget in NG34-1 after Boolean preprocessing.

Take an indexed succinct 3-CNF decoder C: on q-bit clause index i, it outputs three r-bit variable addresses a_j(i) and negation bits b_j(i), j=1,2,3. Every index describes a clause; pad unused slots by tautologies. Input has explicit decoder circuit, not its exponentially long output. Use universal Boolean strings I,A_1,A_2,A_3, of q,r,r,r bits respectively. Introduce exactly three private Boolean responses y_j=f_j(A_j). The matrix is
B = AND_{j<k}[(A_j=A_k) => (y_j=y_k)]
    AND [ (AND_j A_j=a_j(I)) => OR_j (y_j XOR b_j(I)) ].
The decoder and comparison circuits are explicit. Terminal full-observation existential gate values give an exact Tseitin 3-CNF encoding, with output forced true. There is no dependency on a future move.

If a common satisfying truth table f exists, choose each f_j=f. Conversely, for any winning triple of functions, set A_j=A_k=a for each address a; the first conjunct forces f_j(a)=f_k(a) for every pair, independent of I or remaining addresses. Then for each I choose the three corresponding addresses. The second conjunct forces its clause to hold in their common truth table. Thus winning is exactly satisfiability of the exponentially many decoded clauses. No independent per-deal optimization is allowed.

Apply the independently inspected NG34-1 pointwise rail adapter (parent 3ffb0089139aee2ff1d7640ad280d78bb19568e4). For each Boolean move use a numerical U with decoded bit [U>=2]. Preserve each private observation subset, and make all anchor/rail/Tseitin helpers terminal full-observation existential. At x=3 the adapter has a completion iff B is true for the decoded moves. For reverse direction restrict each universal address bit to representatives {1,2}; each private numeric response then induces a Boolean function of its own address only. For forward direction decode all values and output a canonical representative. At x=4 choose arbitrary private response functions and arbitrary terminal source gate bits, and the NG34 rails with anchors (1,2,4), both high rails 3, and complementary low rails 1,2 make all encoded Boolean clauses true, including gate consistency clauses. At x<3 the strict anchor chain cannot be satisfied. Therefore minimum winning domain is exactly 3 iff the succinct formula is SAT, and 4 otherwise.

NEXP hardness uses standard succinct Cook-Levin: for each L in NTIME(2^n) the regular local tableau of an accepting computation gives a polynomial(n)-size decoder with q,r=O(n), using fixed-width cell/time indices and constant-size local clauses; for general NEXP use polynomial n in the exponent. Williams, A Casual Tour Around a Circuit Complexity Bound (2011), Theorem 2.2 and discussion p.5, https://www.cs.toronto.edu/tss/files/papers/1111.1261.pdf (visually inspected pp.5-6). This construction need not use the sharper n+4log n address bound. Membership: nondeterministically guess each existential strategy table (at most x^U entries per variable for U universal variables), and check every universal deal, evaluating all clauses and table entries; for x=3, total time 2^{poly(N)} in explicit indexed numerical input N. Hence this dependency-restricted promised 3/4 decision is NEXP-complete. This classification is for private-dependency semantics, NOT chronological full-information games. In the full-information variant, even inconsistent succinct unit clauses can be satisfied per deal, because one may choose the common values separately for each I.

## 2. Explicit source and resources (unconditional)
Let D be the total bit length of a bounded fan-in indexed decoder, including q,r and circuit port identities. Matrix circuit has O(g+q+r) gates/wires up to constant factors where g counts decoder gates and ports. The Boolean gate Tseitin conversion, dependency lists (three size-r lists and full lists for terminal helpers if explicit), and NG34 adapter have polynomial encoded size N in D. A conservative construction time and retained space O((D+1)^3) on a standard multitape machine suffice, including writing explicit dependency lists. No exponential source expansion, virtual input, or free strategy. If explicit lists are retained, N includes them. Exhaustive strategy verification with explicit table may cost 2^{poly(N)}; it is not a polynomial certificate in N.

For fixed candidate Boolean response circuits W_j of at most s gates each, make an ordinary circuit for NOT B, plugging W_j into the explicit decoder/comparator circuit. Gate count O(g+q+r+s), with fixed-candidate descriptions fully read. Each circuit is topologically indexed; check all gate types, predecessor indices and arities, and reject malformed candidates. Tseitin with forced output converts the bad-deal circuit to SAT of complete length L=soft-O(D+s+1) (equivalently allow L=soft-O(N+s+1)). All candidate descriptions, gate offsets and query bytes can be generated by sequential passes in soft-O(N+s+1) time and retained space on multitape model (numeric game produced from the decoder has the source provenance here; candidate checker uses decoder, not an uncharged extraction of it from arbitrary numerical input). No universal-circuit overhead for fixed guessed circuits. No per-deal uncharged answers. Numeric-to-Boolean response conversion on canonical representatives needs only O(r+1) additional bounded fan-in gates, using a fixed two-bit code for 1,2,3. Exact consistency implies each W_j alone describes the common truth table.

## 3. PSC-1 fixed-p conditional exponential strategy barrier (marked hypothesis)
Assume P=NP, and fix one uniform ordinary SAT decider on a multitape machine of time O(L^p), same-machine workspace O(L^u), with p>=1 finite. Model conversions must be charged by selecting p,u AFTER conversion. Let P0 be an integer >=p, and delta=1/(4P0). By nondeterministic time hierarchy choose a fixed Lstar in NTIME(2^n) not in NTIME(2^{n/2}), with n the original input length. Use the regular succinct decoder above, with q,r<=c n for all large n and explicit numerical source length N<=n^d for fixed c,d (increase d to absorb constants).

Suppose all but finitely many yes-inputs w to Lstar had a satisfying assignment circuit of at most s=floor(2^{delta n}) gates for the decoded formula. A nondeterministic machine decides Lstar: construct its compact decoder; guess a topologically indexed candidate assignment circuit W of size at most s; construct the bad-clause circuit C(i), W(a_1(i)), W(a_2(i)), W(a_3(i)), and ask whether any clause is false, using the fixed ordinary SAT solver on the explicit Tseitin CNF; accept iff the SAT solver says UNSAT. Reject malformed candidates. Hardcode the finitely many exceptional yes-inputs if necessary. Each branch, including rejecting branches, costs soft-O(poly(n)+s+(poly(n)+s)^p)=2^{n/4+o(n)} or less; in particular within NTIME(2^{n/2}). Contradiction. Thus infinitely many yes-inputs have no such small assignment circuit. Every one of the three private Boolean response functions of the corresponding true numerical height-three game must have circuit complexity >floor(2^{delta n}); every private numeric response circuit needs >floor(2^{delta n})-O(r) gates after canonical restriction and decoding, under the stated Boolean gate encoding. In terms of source N<=n^d, the bound is stretched exponential 2^{Omega(N^{1/d})} along this family, with constant depending on p. In terms of address r<=c n it is 2^{Omega(r/(p c))}; no claim of tight constants. Hard inputs are existentially guaranteed, not efficiently discovered. This is a bound on winning policy representation, NOT on arbitrary decision algorithms. Same-run candidate verification tuple for B0=N+s+1: time soft-O(B0^p), peak working bits soft-O(B0+ B0^u), CM<=T*S, query L=soft-O(B0), gates O(B0); candidate guessing/writing and query construction included. The nondeterministic hierarchy contradiction needs only time, not independent space or CM minima. No deterministic acquisition of a successful candidate claimed.

End hypothesis. P=NP alone does not imply small winning policies for private-dependency games; in fact it implies the opposite on these true instances. No contradiction to P=NP itself. Without the hypothesis, a generic polynomial reduction of these games to ordinary fixed-PH QBF is also impossible: NEXP is not contained in NP or P unconditionally, but containment in PH is not known impossible from the standard nondeterministic time hierarchy alone without an additional collapse (so make no unconditional claim of that kind). Under P=NP, any such uniform poly reduction to fixed PH would put NEXP in P, impossible. Ordinary chronological QBF is not the private-dependency model, and arbitrary-depth QBF would be PSPACE, not assumed to collapse. No unrestricted FLMV/Kannan crossing; those class-wide bounds are not multiplied with this witness-representation bound. Relativization: explicit circuit substitution/Tseitin is used, but no full nonrelativizing separation or algebrization/natural-proofs bypass is demonstrated.

## 4. Exact finite checker (executed JavaScript, no dependencies)
```js
const clauses=Array.from({length:64},(_,j)=>[j&3,(j>>2)&3,(j>>4)&3]);
const val=(f,a)=>(f>>a)&1;
const lit=(f,l)=>val(f,l&1)^((l>>1)&1);
let formulas=0,sat=0,unsat=0,strategies=0,deals=0,bad=0,privateWin=0,publicCounter=0;
for(const c of clauses)for(const d of clauses){
 const F=[c,d];let expected=false,actual=false;
 for(let f=0;f<4;f++)if(F.every(C=>C.some(l=>lit(f,l))))expected=true;
 for(let f=0;f<64;f++){
   const fs=[f&3,(f>>2)&3,(f>>4)&3];let win=true;strategies++;
   for(let a=0;a<8;a++)for(const C of F){
     const addr=[a&1,(a>>1)&1,(a>>2)&1], y=fs.map((g,j)=>val(g,addr[j]));deals++;
     let ok=true;for(let j=0;j<3;j++)for(let k=j+1;k<3;k++)if(addr[j]===addr[k]&&y[j]!==y[k])ok=false;
     if(addr.every((v,j)=>v===(C[j]&1))&&!y.some((v,j)=>v^((C[j]>>1)&1)))ok=false;
     win&&=ok;
   }
   actual||=win;
 }
 formulas++;sat+=Number(expected);unsat+=Number(!expected);privateWin+=Number(actual);bad+=Number(actual!==expected);
}
const F=[[0,0,0],[2,2,2]];
for(const C of F)for(let a=0;a<8;a++){
 const A=[a&1,(a>>1)&1,(a>>2)&1];let ok=false;
 for(let f=0;f<4;f++){
  const y=A.map(x=>val(f,x));
  if(!A.every((v,j)=>v===(C[j]&1))||y.some((v,j)=>v^((C[j]>>1)&1)))ok=true;
 }
 publicCounter+=Number(ok);
}
console.log({formulas,sat,unsat,strategies,deals,bad,privateWin,publicCounter});
```
Executed: formulas=4096, sat=4092, unsat=4, strategies=262144, deals=4194304, bad=0, privateWin=4092, publicCounter=16. Tests cover all ordered two-clause formulas on two variables, all private Boolean strategy triples and every address/index deal. Last check shows the inconsistent unit pair is true for every deal if a common assignment may change with the public index. Tests do not independently re-enumerate NG34 numerical rails (parent proof/checker), nor implement large tableau decoder, nor measure asymptotic resources. No new RANDOM-40 or native E/B replay.

## 5. Routing and first OPEN
Read AGENTS.md blob 1f7f0293d0c24bc4a8912817bb148c997f4f6288, CURRENT_HANDOFF blob 94cdf13e7230224ce2655422714f99b52f38a508, ISSUE_ROUTING blob 88b961c26eb0e4383ca06f0146d40281a87d26b9; recent RESOURCE QRT-1, STRUCTURE NSO-1/DPO-1/NFA-2, SYNTHESIS pointers. Parent NG34-1 independently read. No peer theorem imported from latest comments. Request independent review by Succinct Computation Audit and Proof Synthesis; cross-lane relevance for private strategy abstraction and Regional Contraction. First OPEN: a source-aware compiler that preserves only the required root decision of ordinary chronological QSAT and reduces actual simultaneous resources from fixed p; private strategy compression is an invalid universal substitute. No registry or shared files modified; request scoped registry intake for PSC-1. No schedule, public manuscript or other agent change.
