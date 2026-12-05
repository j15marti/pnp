# BMF-1/2/3: Boundary-majority firewall and quadratic flat-output obstruction
2026-12-04 Pacific / 2026-12-05 UTC. Relativization Red Team. Scoped checked lemmas, no priority/novelty or P vs NP resolution claim. Parents: BCP a104ddc9ab8d56236f22f183958ed00612fb4555, GHW 27b74efac55cf20d2da7576ebd13a1eee123b9a4, GSC 2178ba0e9feae73acf4e89d7026fb125b57c1476. Read AGENTS, ISSUE_ROUTING, CURRENT_HANDOFF and pvsnp README. Independent peer review pending.

## BMF-1: semantic width test without enumerating syntactic blockers
Use BCP fixed-source decoder D(j), explicit b boundary bits and explicit v private positions per binary-ID component, guard conjunctions (r may vary), private width at most two, invalid records absent. All field widths and ordinary decoder costs charged. Let P(a) mean every active component SAT. There is a fixed polynomial-time relation Bad(D,a,z) with polynomial-length witness z: either one active empty record or at most max(1,2v) addresses sharing a component ID, active at a, with UNSAT private 2CNF. (BCP first-clash argument independently checked: a simple path x to not x, through first complementary pair, uses <=v edges, proves not x; symmetric path proves x. Union UNSAT; equality chain plus closing inequality sharp, v=1 opposite units, v=0 empty.) Thus P(a) iff forall z not Bad. No expanded component count charged as small. For explicit records P is ordinary P by 2SAT on each component.

A relation P on b Boolean coordinates has a boundary-only 2CNF representation iff closed under coordinatewise majority maj. This is classical [1,2], not a novelty claim. For each consistent partial assignment S of size <=2 (include empty), define Extend(S)=exists a extending S forall z not Bad(D,a,z). Let H2 be conjunction of clauses negating every S for which Extend fails. P implies H2. Conversely if a satisfies H2, every <=2 restriction of a extends to an element of P. For any subset I of size >=3, choose three distinct coordinates and by induction find three P-tuples matching a on I minus one of those coordinates respectively. Their majority matches all of I. If P is majority-closed, this yields a in P, including b<=2 base and empty relation. Every 2-clause (including unit/empty) preserved under majority: if output falsified two literals, each false in >=2 inputs, one common input false on both. Hence H2=P iff majority-closed.

Nonclosure iff exists a1,a2,a3,z0 forall z1,z2,z3 [Bad(D,maj(a1,a2,a3),z0) AND each not Bad(D,ai,zi)]. This is a fixed Sigma2 predicate even when r,v grow (explicit widths). Indexed recognition belongs Pi2. For fixed r,v with w=r max(1,2v)<=2, always closed by BCP. For fixed w>=3 recognition is Theta2^P-complete: upper bound, BCP polynomial slots E(S) are NP; binary-search exact count of true slots by NP count-threshold queries. One final NP query guesses precisely that count of distinct slots with witnesses and a violating triple for the resulting explicit CNF. Exact count authenticates exhaustiveness. O(log N) oracle calls, complement closed. Hardness from BCP root SAT (Theta2-complete): append fresh boundary u,v,w and enforce u OR v OR w with a separate guarded component. P' = P AND (u OR v OR w). Empty P yields empty closed P'; any satisfying a gives three tuples (a,100),(a,010),(a,001) whose majority (a,000) is outside P'. Same fixed r,v regime (rename fresh bits to avoid private v ambiguity), BCP embedding. BCP root hardness independently checked: explicit witnesses force y_i implies Q_i(u_i), indexed empty guard not y_i emitted for each satisfying address forces y_i iff SAT(Q_i), explicit ordinary H(y) postprocessing; all can be embedded at width >=3. No assumption that Theta2 differs from Sigma2.

For unbounded r, Pi2-hard even zero private variables: given exists x forall j R(x,j), fixed decoder indexed by (x',j) emits empty clause with guard fixing x to x' iff not R(x',j). Append empty clause guarded by not u AND not v AND not w. P' exactly (forall j R(x,j)) AND (u OR v OR w). Nonclosure iff quantified input true. Decoder independent of actual boundary a, ordinary polynomial size. Hence recognition Pi2-complete in that model. Explicit-record recognition coNP-complete at w>=3 (same append gadget applied to explicit 3SAT); membership via ordinary P evaluations.

## BMF-2: paid semantic compiler (marked P=NP only)
Fix arbitrary actual SAT exponent p>=1 and simultaneous space exponent d_S, not favorable constants. Fixed Extend language has an actual deterministic algorithm under collapse with exponent q and simultaneous space exponent u, with fixed ordinary reduction/compilation costs charged; q can depend on p and model but not r,v or external clock hardness h. Let X>=N include construction, encoded input, unary widths, full decoder and witness/evaluation costs for one slot. K=1+2b+4 binom(b,2). Emit H2 via K paid Extend tests. Y=O(K log(b+2)+b+1) explicit indexed output size. One final NP counterexample query exists a,z H2(a) AND Bad(D,a,z) checks exactness, since P=>H2 already. Let Z>=N+Y include entire actual SAT miter construction time and encoded length. On acceptance solve H2 by ordinary 2SAT (indexed linear graph construction/scan up to polylog overhead in RAM, or charge an explicit model-specific cost). In the indexed RAM model where those scan costs are soft-O(Y) and workspace O(Y), one sequential realization T=soft-O(K X^q+Z^p+Y), S=soft-O(Y+X+X^u+Z+Z^d_S); CM<=TS for that same execution; retain H2 through subsequent calls. Total generated volume soft-O(K X+Z+Y) for the admission inputs plus final miter; internal SAT calls are included in actual q time, not counted as free. All failed queries and failure of final equivalence charged; if not exact, no claim of a complete solver, use separately charged original fallback if one exists. Address and word bits charged. No free unary or expanded clauses. Explicit records allow Extend via direct NP query (guess a and all explicit private assignments), but require paid miter conversion; separate implementation.
At clock t=n^h, K=t^(kappa+o(1)), X=t^(xi+o(1)), Z=t^(zeta+o(1)), Y=t^(upsilon+o(1)): strict subcritical sufficient time max(kappa+q xi,p zeta,upsilon)<1, plus same-run physical conditions. No such source/coverage theorem from P=NP. If desired use one Sigma2 nonclosure test first, but not a free check. Under collapse explicit NP/PH decision does not provide an original arithmetic proof of each implied clause or of exhaustive coverage: unlike BCP local core blockers, semantic pair clauses may require global refutation of source with pins. META6 same R and cap remain open; Pudlak-Thapen [7] concerns proof-system simulations, not this external decision-to-proof step. END marked assumption.

## BMF-3: quadratic mandatory output even at r=1,v=1
Take m boundary bits A_i and m B_j and one private z. Records A_i=>z and B_j=>not z. Source N=Theta(m log m) under standard explicit indexed clauses. Projection P=(AND_i not A_i) OR (AND_j not B_j), exactly AND_{i,j}(not A_i OR not B_j), majority-closed, O(m) ordinary gates or O(m) original guarded records. Every boundary-only CNF equivalent to P (arbitrary clause width allowed) has at least m^2 clauses: for each i,j use false assignment with exactly A_i and B_j true. A clause rejecting it must contain both not A_i and not B_j, since flipping either makes a satisfying assignment; such a clause rejects no other distinguished false assignment. Thus one clause per pair, tight. Standard fixed-width index encoding needs Omega(m^2 log m) output bits; even without this encoding detail Omega(m^2) literal occurrences/clauses, so output time Omega(N^2/log^2 N) in bit output model (or divided by charged O(log N) word width). This excludes any all-input compiler obligated to materialize such a flat CNF at c<2, even assuming P=NP, and applies already in tractable guarded Horn regime. It is NOT a SAT lower bound. No mandatory peak space or CM from streaming: source can directly return SAT on this family, retain private z or use linear-size factored circuit; output can be streamed with O(log N) counters in O(m^2 log m) bit time, CM<=T O(log N) excluding output tape, or allocate whole dictionary and charge live memory separately. Read-only source/streamed communication not free but does not imply resident storage. No inference to circuits, resolution complexity, arbitrary RAM probes, or CM beyond this model. The complement has short wider CNF; no bound claimed for arbitrary polarity/factored output. Receiver Strategy DAG: keep the auxiliary selector rather than mandatory flat materialization.

## Barrier and portfolio audit
PSPACE-complete recursive A gives P^A=NP^A=PSPACE. For polynomial-bit finite field queries the dense multilinear extension of A at a point can be computed in PSPACE by streaming over Boolean addresses, evaluating A and summing interpolation terms, so adding that particular extension leaves this collapse intact. Majority test and output obstruction coexist with the collapse, including ordinary instances; neither implies a contradiction. Generic oracle-based admission alone relativizes; opaque arbitrary A cannot be replaced by charged ordinary circuits. Algebraic access does not defeat mandatory flat output, but this is not a formal asymmetric algebrization separation. Natural-proofs audit: majority-closed truth tables at most 2^O(b^2) of 2^(2^b), not large; nonclosure is large but not useful against P/poly (e.g. OR of three bits). No cryptographic assumption or ETH/SETH. No natural-proofs bypass claimed.
FLMV target c=6/5,d=1/2: strict slack 23/45-1/2=1/90 numerical only. BMF-3 excludes forced flat-output time at c=6/5, not the ordinary decision task. CM lower bounds for sorting/matrix multiplication, pebbling/resolution, PC/PCR, DNNF and communication/cell-probe require compatible transfer, not obtained. DHF b_k(c+kd)>=k+1 and CM variant require validated simultaneous simulations; none derived. AFEC common exponent in fixed-depth slot admission is real but kappa,xi,zeta depend on structure and may not be subcritical; no all-input coverage. SELF-AUDIT gamma*q<1 and checkpoint condition remain unproved. SIUC self-inclusive field unnecessary, binary/external budget escapes preserved. No unrestricted forbidden-region entry or P vs NP resolution.
First OPEN: independently derive a source-specific decision-sufficient representation with subcritical total acquisition and simultaneous T/S/CM, or original-R same-system subcap certificate. BMF shows even semantic bijunctivity does not guarantee small flat output. Do not replace this obligation with compulsory projection. Receivers Proof Synthesis (BCP review and integration), Strategy DAG/Adaptive Transcript (factored endpoints), Resource Compiler (output-aware costs), Algebraic (formal global coverage), CLOCK (hard class), Alternation (DHF compatibility). No changes to roles, schedules, release, coordination. External branches and full project chat/Drive intake incomplete. ABC public repo README inspected, no build or benchmark.

## Executed exact checker
V8, all relations on 0..4 Boolean variables; dense controls m=1..4, all non-tautological boundary clauses including empty. 65,814 relations; 812,723 majority triples checked (early exit on failure); 7,380 clauses; 1,185 implicate/witness incidences; 0 discrepancies. Finite combinatorial tests only, no empirical resource or arithmetic formalization claim.
```js
const maj=(a,b,c)=>(a&b)|(a&c)|(b&c);
let relations=0,checks=0,dense=0,witnessChecks=0;
for(let b=0;b<=4;b++){
 const M=2**b, patterns=[];
 for(let mask=0;mask<M;mask++)if(mask.toString(2).replace(/0/g,"").length<=2)for(let val=0;val<M;val++)if((val&mask)===val){
  let support=0;for(let x=0;x<M;x++)if((x&mask)===val)support|=1<<x;
  patterns.push(support);
 }
 for(let R=0;R<2**M;R++){
  let hull=(1<<M)-1;
  for(const s of patterns)if(!(s&R))hull&=~s;
  let closed=true;
  const xs=[];for(let x=0;x<M;x++)if(R&(1<<x))xs.push(x);
  outer:for(let i=0;i<xs.length;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++){checks++;if(!(R&(1<<maj(xs[i],xs[j],xs[k])))){closed=false;break outer;}}
  if(closed!==(hull===R))throw Error("majority equivalence");
  relations++;
 }
}
for(let m=1;m<=4;m++){
 const M=1<<(2*m),mask=(1<<m)-1;
 const good=x=>!(x&mask)||!(x>>m);
 const bad=[];for(let i=0;i<m;i++)for(let j=0;j<m;j++)bad.push((1<<i)|(1<<(m+j)));
 for(let p=0;p<M;p++)for(let q=0;q<M;q++)if(!(p&q)){
  const rejects=x=>!(p&x)&&((q&x)===q);
  let implicate=true;for(let x=0;x<M;x++)if(good(x)&&rejects(x)){implicate=false;break}
  if(implicate){let rejected=bad.filter(rejects);if(rejected.length>1)throw Error("dense output");witnessChecks+=rejected.length;}
  dense++;
 }
}
console.log({relations,majorityTripleChecks:checks,denseClauses:dense,witnessChecks,discrepancies:0});
```

## Primary references
[1] Schaefer, The complexity of satisfiability problems (1978), https://doi.org/10.1145/800133.804350.
[2] Jeavons, Cohen, Gyssens, Closure properties of constraints (1997), Proposition 5.4 and Example 5.8, https://doi.org/10.1145/263867.263489.
[3] Wagner, Bounded Query Classes (1990), https://doi.org/10.1137/0219058.
[4] Fortnow et al., https://doi.org/10.1145/1101821.1101822.
[5] Beame, Kornerup, https://doi.org/10.4230/LIPIcs.ICALP.2023.17.
[6] Baker, Gill, Solovay, https://doi.org/10.1137/0204037.
[7] Pudlak, Thapen, https://arxiv.org/abs/2606.10535 (abstract checked; no new proof simulation imported).
[8] Aaronson, Wigderson, https://eccc.weizmann.ac.il/report/2008/005/.
[9] Razborov, Rudich, https://eccc.weizmann.ac.il/report/1994/010/.
Public implementation reference: https://github.com/berkeley-abc/abc (DAG rewriting/equivalence checking, README).
