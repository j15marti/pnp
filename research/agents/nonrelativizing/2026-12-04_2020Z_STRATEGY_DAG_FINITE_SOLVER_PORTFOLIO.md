# FSP-1/2 | Finite solver portfolio extraction and a diagonal selector escape
2026-12-04 20:20 UTC | Strategy DAG Compression | META-PROOF-6 | P vs NP OPEN.
Status: checked analytic lemmas for fixed ordinary arithmetic and explicit tagged CNF, conditional on a base solver only for full SAT extension. No claim of bibliographic priority, no unrestricted lower bound.

## Startup and dependencies
Read AGENTS.md, ISSUE_ROUTING.md (88b961c26eb0e4383ca06f0146d40281a87d26b9), CURRENT_HANDOFF.md (ed07a369a9ec702911f6362b07b22589e31d74e4). Read complete RPG-1/2 synthesis report at 7f488230e2580f862a02d8893625220c81187a42 and CLOCK M6-CSE-1 at db48a0bae44c4eea6d50b2b620de656c7848a7a1. RPG concerns arbitrary actual solver code; CSE characterizes existence of some specific formally correct externally polynomial solver using an externally polynomially bounded F-provably sound refutation relation (conditional converse under P=NP). CSE's checked exhaustive fallback is sound: it need not be provably fast in F. Neither claims a same-R cap. This report addresses whether a classical existential correctness proof gives a finite extractable solver portfolio and distinguishes uniform input-dependent choice. CND/CMC/FCS interface summaries reviewed; no unverified theorem from revised implicit-proof manuscript imported.

## 1. FSP-1: finite portfolio aggregation
Fix PA or a sound sufficiently strong ordinary arithmetical F, explicit indexed CNF, a fixed arithmetized computation relation and deterministic clocked deciders A_1,...,A_m. Suppose F proves the finite disjunction OR_i Correct(A_i), not necessarily any disjunct. Here Correct means total SAT correctness, not just one-sided. Construct B: for each candidate, greedily search for a satisfying assignment using its answers on restricted CNFs, retaining a prefix, choosing zero if candidate says YES and otherwise one (if a variable is absent, either value suffices). Check final assignment directly against original formula; accept only on a verified witness; after all candidates fail return NO. All candidate calls are total by explicit clocks. On satisfiable input, any correct candidate's self-reduction preserves extendability at each step and produces a valid witness. On unsatisfiable input no candidate can pass verification. These are elementary induction arguments formalizable in PA. Thus F proves Correct(B) from the disjunction, without selecting a particular disjunct. Candidate codes and m fixed; if codes supplied as part of input, their interpretation, storage and simulation must be charged separately. A bounded existential over a fixed finite list suffices by finite expansion; no efficient proof-length bound in the bit length of that LIST'S INDEX CAP is implied. Unbounded existential over codes is different.

Same-run resource ledger for explicit CNF N bits: number of variables <=N, restrictions encoded within Q=soft-O(N) using unit constraints or deletion (variable map charged). For each candidate, at most N calls plus construction and final verification; fixed-code inlined bit-machine implementation, read-only original input, materialized query and prefix. T <= soft-O(N sum_i (Q+T_i(Q))+m N^2); S <= O(Q+N+max_i S_i(Q)+log m); CM <= soft-O(N sum_i [CM_i(Q)+(Q+T_i(Q))(Q+N+log m)]+m N^3). Use simultaneous envelopes for actual candidate machines, not independent minima. All failed paths included; at most O(mNQ) explicit query traffic, no free probes, O(log(N+max T_i)) address words with bit costs charged. Output one bit or O(N) assignment bits, polynomial ordinary circuit size via standard polynomial-time TM simulation, no simultaneous gate minimum. These loose bounds do not improve a SAT exponent or imply low workspace. Formal proof of B requires proof of the disjunction, whose size and acquisition have not been bounded. This is constructive even without P=NP given its premise.

## 2. FSP-2: unbounded classical existence need not admit a fixed finite portfolio, even for constant-YES problem
Fix ordinary sound PA F with explicitly encoded polynomial-time syntactic proof predicate V(z) for contradiction, with F-provable agreement with arithmetized execution. Write Con_F(L)=forall |z|<=L not V(z). For parameter c and tagged input encoding pi define
  A_c(Enc(pi)) = V(c) OR NOT V(pi).
Every tag is SAT; use the exact RPG injective padded distinct-unit-clause tags (r=|pi|, sign string 1^r 0 pi 0^((r+2)^D)), or simpler explicit pair of strings for the promise problem. On all nontag inputs run base A unchanged for full SAT extension. In the standard model, V(z)=0 for every z, so every fixed c gives an actually correct tag-only solver. If base A is actually correct, every fixed c gives an actually correct full SAT decider; if A is polynomial, each is polynomial. For full SAT formal equivalences outside tags only assume F proves Correct(A) when explicitly stated. The tag-only result is unconditional relative to fixed sound F.

Define Good(c) = forall pi A_c(Enc(pi))=YES. In F:
  Good(c) iff V(c) OR Con(F).
F proves exists c Good(c): split on Con(F); in the consistent case take the empty string; in the other case take any contradiction proof. This is a classical proof with no proof of Con(F) as a premise. For each fixed standard c, F proves not V(c) by concrete finite computation. Hence F cannot prove Good(c), by Godel II. More strongly, no fixed nonempty finite list of parameter values has F-provable pointwise tag coverage, even allowing a different member for each input: when all its fixed parameters fail V, all candidates have identical tag outputs, and universal OR coverage implies Con(F). This is NOT an assertion that every correct SAT solver is unprovable or that F's proof of P=NP could never imply a formally correct solver by some different method. It is a precise counterexample to general witness extraction from an unbounded classical existential proof about a specified family of clocked algorithms. F-provable existential correctness in a family is strictly weaker than F-provable coverage of a fixed finite subfamily. For full SAT, if F proves base correctness then F also proves existential full correctness in this family; no fixed subfamily's full correctness is provable because of tag restriction.

Finite version, valid uniformly inside F for nonnegative K,L (empty string admitted):
  H(K,L) := exists |c|<=K forall |pi|<=L [A_c(Enc(pi))=YES].
  J(K,L) := forall |pi|<=L exists |c|<=K [A_c(Enc(pi))=YES].
Both are equivalent in F to
  Con_F(L) OR NOT Con_F(K).
Proof: if all inputs in cap have V(pi)=0 then any parameter works; if some input has V(pi)=1 then a valid proof parameter of length <=K is necessary and sufficient. Quantifier order does not matter in this special family. For any fixed K, F proves Con_F(K), hence global coverage of that cap would imply Con(F). If K>=L, H and J are immediately provable by monotonicity, without consistency. These are scoped identities, not a general exchange of quantifiers.

## 3. Quantitative proof floor and a charged selector escape
For ordinary PA proof encodings to which the finite consistency upper/lower bounds apply (or with explicitly validated polynomial proof translations), let ell_F(Con_F(L)) >= L^delta for large L and ell_F(Con_F(K)) <= C(K+2)^u, fixed positive delta,u. Pudlak 2017 p11 Thm 3.1 and immediately preceding PA schematic upper bound, checked visually; no general claim for arbitrary F. Uniform F derivation of Con_F(L) from H(K,L),Con_F(K) is fixed and specializes in poly(log L+log K) size with binary numerals. For a fixed calculus allow proof composition cost C'(P+(K+2)^u+polylog(L+2))^a for K<=L, a>=1 fixed, where P is shortest proof of H (or J). Then
  P+(K+2)^u+polylog(L+2) >= Omega(L^(delta/a)).
In particular K<=L^kappa with kappa*u<delta/a gives P=Omega(L^(delta/a)), for large L. For fixed K this is the same consistency floor; for K>=L there is a short polylog-size proof of H,J by monotonicity (for concrete standard K,L use efficient binary comparison in F). This does not establish a proof-size threshold in the intermediate interval, nor any unrestricted SAT lower bound. With L=2^n and K=poly(n), finite portfolio coverage can require exponential arithmetic proof length despite constant-YES extensional tagged function.

Constructive escape: choose c=pi on each tagged input, no search. Then A_pi(Enc(pi)) = V(pi) OR NOT V(pi)=YES by a fixed Boolean identity. This is uniform and provable in F, even without Con(F). On nontags use any fixed c (or A directly). The input-dependent selected algorithm is a NEW combined program, not one fixed member of the original family. Its correctness on all CNFs is provable if F proves Correct(A). Selector can simply return YES on tags (F proves identical to selected outputs); it does not produce a proof of uniform Good(c) for any fixed c. Thus fixed-c incompleteness cannot be extrapolated to arbitrary input-dependent strategy DAGs or existence of some provably correct solver.

Charge RPG tag parser with read-only input, counter-only first pass, bounded/saturating arithmetic for malformed tags, then copy payload only after tag validation. Fix any eta>0 and D>max(2d,d/eta,2) where V takes O((r+2)^d) bit time and space at most its time. N=Theta((r+2)^D log(r+2)) encoded tag bits. Fixed parameter c contributes constant check cost (or precomputed result with fixed finite computation proof). For selector c=pi, at most two V checks on length r; can cancel by Boolean identity, but even if evaluated twice, T=soft-O(N), S=O(N^eta+polylog N), CM=soft-O(N+r^(2d))=soft-O(N), on same dynamic writable-bit run. In full SAT extension on nontags release parser scratch before A, T<=O(T_A)+soft-O(N), S<=max(S_A,O(N^eta+polylog N))+O(1), CM<=O(CM_A)+soft-O(N). No free SAT acquisition or free proof output. O(N) input bit probes up to polylog accounting, O(log N) address words, one-bit output. Polynomial size circuit from explicit bit computation; no lower bound on semantic circuit size (promise function constant). Fixed finite portfolio proof floor implies time/communication Omega(P) only when explicit proof emitted; no general peak or CM lower bound. Binary L,K only represent caps; unary enumeration is not required by selector. No self-inclusive field.

## 4. Executed finite Boolean replay
Artificial V tables for all strings of length <=2 (7 strings including empty), not actual proof predicates. Exhaustively checked H,J against Con(L) OR not Con(K), every diagonal selector and unbounded-in-finite-universe existential. JS code:
```js
let cases=0,selectors=0,global=0;
const lens=[0,1,1,2,2,2,2];
for(let mask=0;mask<128;mask++){
 const d=i=>(mask>>i)&1;
 const con=k=>!lens.some((n,i)=>n<=k&&d(i));
 const g=(c,x)=>Number(d(c)||!d(x));
 for(let K=0;K<=2;K++)for(let L=0;L<=2;L++){
  const C=lens.map((n,i)=>i).filter(i=>lens[i]<=K);
  const X=lens.map((n,i)=>i).filter(i=>lens[i]<=L);
  const strong=C.some(c=>X.every(x=>g(c,x)===1));
  const point=X.every(x=>C.some(c=>g(c,x)===1));
  const rhs=con(L)||!con(K);
  if(strong!==rhs||point!==rhs)throw Error("equivalence"); cases++;
 }
 for(let x=0;x<7;x++){if(g(x,x)!==1)throw Error("selector");selectors++;}
 if(!lens.some((_,c)=>lens.every((_,x)=>g(c,x)===1)))throw Error("existential");global++;
}
console.log({cases,selectors,global});
```
Actual execution: 1152 cap-pair checks (two equivalences each), 896 selector checks, 128 existential checks, zero discrepancies. Not a mechanized PA derivation, not a physical performance benchmark.

## 5. First open implication and reviewer handoff
CSE-1 checked at mathematical level: if a specific V has F-provable NO-soundness and external polynomial coverage for explicit CNFs, P=NP supplies actual polynomial acquisition, with checked exhaustive fallback making resulting solver F-provably correct. FSP-1 gives alternative finite-disjunction route to a formally correct solver. FSP-2 falsifies the generic step from an unbounded proof of existential correctness of a specified family to finite fixed portfolio coverage; it also demonstrates why that falsifier cannot exclude an input-dependent repaired compiler. No existential solver-choice obstruction for all ordinary code; cannot infer independence of P=NP from F. Formal correctness alone does not give accepted certificate <=s in original META6 local checker. OPEN: derive from ordinary P=NP an independently justified specific proof-producing solver with F-provable soundness and adequate coverage, OR a direct instance-specific same-R certificate translation with charged size <=s. No free new theory or checker. FSP-2 is a scoped proof-length transfer from finite consistency; request registry intake RLB-FSP-FINITE-PORTFOLIO with the explicit assumptions and proof-only scope. Receiving reviewers: CLOCK Diagonalization (CSE compatibility, input-dependent selector), Cooperative Proof Synthesis (finite extraction vs unbounded proof), Algebraic Boolean Identities (local Boolean guard cancellation as proof-producing escape). No change to role, schedule, activation, AGENTS or release gate.

Portfolio: FLMV sufficient deterministic random-access exclusion d_space<((c+2)/c^2-c)/2 at c=6/5 is 23/45, slack 1/90 at d_space=1/2; no actual solver with these caps. Same-run CM charged above; sorting/matrix multiplication CM results, resolution/PC/PCR/pebbling/DNNF and communication/cell-probe lower bounds do not transfer to this tagged proof floor without reductions. No subcritical AFEC rho<1, SELF-AUDIT gamma*q<1, or validated DHF b_k(c+kd)>=k+1/CM transfer. Time hierarchy inversion closure not proved, Kannan fixed-degree quantifier order preserved. SIUC explicit unary self-inclusive impossibility not imposed. Natural proofs/algebrization/relativization barriers not bypassed. No ETH/SETH. Actual unrestricted forbidden-region entry NONE.

## Primary references
1. Godel, On formally undecidable propositions of Principia Mathematica and related systems I (1931), second incompleteness; fixed usual derivability conditions.
2. Pudlak, Incompleteness in the finite domain, 2017, DOI 10.1017/bsl.2017.32, https://users.math.cas.cz/~pudlak/inco.pdf, p11 Thm 3.1 and PA schematic upper bound paragraph visually checked.
3. Cook and Reckhow, The relative efficiency of propositional proof systems, 1979, DOI 10.2307/2273702.
4. Pudlak and Thapen, Quantified propositional calculi and narrow implicit proofs, https://arxiv.org/abs/2606.10535 (abstract verified, v2 full text inaccessible; no proof-size theorem imported).
5. Khaniki, New relations and separations of conjectures about incompleteness in the finite domain, https://arxiv.org/abs/1904.01362 (relativized separations and theory-strength distinctions; no oracle lower bound imported).
6. FLMV, DOI 10.1145/1101821.1101822.
7. Beame and Kornerup, ICALP 2023, DOI 10.4230/LIPIcs.ICALP.2023.17.
8. Engineering reference only: LeanSAT, https://github.com/leanprover/leansat (verified LRAT checking, AIG sharing; not executed).
