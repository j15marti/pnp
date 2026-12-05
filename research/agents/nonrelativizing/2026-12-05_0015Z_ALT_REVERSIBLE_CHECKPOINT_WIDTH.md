# RCW-1 | Reversible checkpoint width and one-bit causal leakage
2026-12-04 Pacific / 2026-12-05 UTC. Alternation Trading Audit. P vs NP OPEN.
Status: proved scoped semantic theorem and constructive escape; no general runtime lower bound. Parent ESR-1 blob c66d6de43f234611be7cd2c333eb15b86b3c6b1a, HSS-1; intake AGENTS 1f7f0293, routing 88b961c2, CURRENT_HANDOFF 88fb2551 (LRA, PGA, CQC). No role/state/schedule/release change.

## Theorem
Let B>=2, finite state domain D={0,1}^s, fixed endpoints a,b, and bijections f_i:D->D for i=1,...,B. A bank z=(a,z_1,...,z_(B-1),b) defines row R_z={i:f_i(z_(i-1))=z_i}. For a guard G subset [B], an existential-before-universal guarded checkpoint game is true iff some row contains G. A context-safe portfolio is a set of rows preserving this truth for every G; it must dominate every attainable row by inclusion (take that row as G), and conversely domination suffices for any monotone suffix functional. For arbitrary bank families the minimal cardinality equals the number of distinct inclusion-maximal rows. Universal dual by complementation (minimal rows, existential guards). No changes to dependencies permitted.

Define u_0=a, u_i=f_i(u_(i-1)), v_B=b, v_(i-1)=f_i^-1(v_i). If u_B=b, the full row exists and a singleton portfolio suffices. Otherwise u_i != v_i at every boundary by bijectivity. For each cut j in [B], set z_i=u_i for i<j and z_i=v_i for i>=j. Every check except j passes and j fails. No full row exists. Thus the maximal distinct rows are EXACTLY [B] minus one element, and the minimal context-safe portfolio size is B. Each singleton-defect bank is unique for fixed endpoints, since all other transitions uniquely determine prefix and suffix. Necessity needs only B simple guards G_j={i:i!=j}, each an O(log B)-size equality test on a binary index; no exponential semantic guard. Invalid indices in binary index encoding are ignored (check true) for universal selection, or excluded for existential selection.

Corollary: in rejecting case, every proper guard is satisfiable but full guard is not. If only guards of size <=q<B are tested, minimum portfolio size is q+1: choose q+1 distinct singleton-defect rows; any q or fewer banks can be defeated by a guard containing one missing index from each bank. For q=0 require nonempty portfolio. In particular a two-bank union covers all individual challenges but is NOT a safe quantifier relocation. Even a single bit revealing any nontrivial bipartition of the challenge before bank selection makes the rejecting game accept: each cell is proper, so choose a bank whose failure is outside that cell. This also holds if each segment map is identity, with a!=b, so no hard Boolean gate semantics is needed. Complement gives exact dual failure. For B=N^(lambda+o(1)) and lambda>0, a constant-size or sub-B explicit context-safe bank is impossible on this family regardless of P=NP. This is a cardinality/output contract, NOT a decision lower bound.

## Constructive shared representation and accounting
Given explicitly reversible local transitions and their inverses, a shared portfolio of B rows uses just two arrays u,v of B+1 snapshots. Return row j, coordinate i by comparison i<j. This is an exact non-enumerative portfolio even on accepting instances (all splices coincide); obtaining arrays does not require prior knowledge of acceptance. Explicit table of B rows requires Omega(B^2 s) output bits if all internal states serialized; shared bank uses O(Bs+log B) data plus indices. Given total forward and reverse times <=T including transition work (assume actual inverses, not free), materialize in O(T+Bs) bit time, O(S+Bs+log B) peak writable bits, CM <= O((T+Bs)(S+Bs+log B)) with counted retained arrays, word/address overhead polylog where applicable. Indexed reads O(polylog) per bit in stored arrays. Streaming forward and backward snapshots to external output uses O(S+log B) workspace but cannot subsequently read them for free. Alternative on-demand prefix/suffix recomputation uses O(T) worst-case time per state and O(S+log B) space; charge all calls and retained controller memory. Input read-only local access and RAM word width O(log N) specified; output writing included. Explicit reversible Boolean gate lists (NOT/CNOT/Toffoli) invert by reversed gate order, but converting arbitrary irreversible SAT solver into such a list or maintaining reversible histories has costs; no automatic same-time/same-space transfer. Bennett 1973 explicitly saves intermediate data [3]. A bare circuit description for forward/backward can avoid actual evaluation only by retaining its later evaluation cost. No general lower bound for shared DAGs, proof size, circuits, communication, or physical CM follows from B rows. Root-only exact decision simply run forward; the all-identity reject family is trivial. This is both a falsifier of complete-context cheap explicit bank assumptions and a constructive compressed escape.

## Barrier test
All proof steps hold for arbitrary reversible oracle transitions. In the Aaronson-Wigderson equality world with PSPACE-complete A and multilinear extension, use a state (x,t), one gate (x,t)->(x,t XOR A(x)), other segments identities, a=(x,0), b=(x,1); the width is 1 iff A(x)=1, B otherwise. The controlled oracle gate is its own inverse on Boolean inputs and extension access cannot change these Boolean rows. Over a field, additive shear (x,t)->(x,t+tilde A(x)) is invertible by subtraction; characteristic two agrees with the XOR embedding on cube. This only tests the semantic rule, not an unrestricted oracle time-space lower bound. The all-identity ordinary example also falsifies a universally small bank. The rule itself relativizes; no nonalgebrizing hinge established. First OPEN: obtain a root-decision-only or actual-solver-specific cheap bank/evaluation/causal contraction from ordinary P=NP with arbitrary p, without materializing or recomputing a long computation or allowing even one illegal future bit.

## Frontier audit
FLMV [1] Cor 5.8 p18: strict d<((c+2)/c^2-c)/2 transfers to SAT via local reduction and slack. c=6/5,d=1/2: threshold 23/45, slack 1/90. FLMV Cor 7.12 p27 (ell>=2), plus Diehl-van Melkebeek [2] Thm7 p8: deterministic explicit QSAT_ell exclusion c+(ell-1)d<ell, with locally generated quasi-linear encoding and strict slack, not the randomized frontier. Visually checked pages. HSS-1 cost envelope cannot treat bank construction as free. Here B=N^lambda, s=N^sigma, T=N^tau (S>=s, forward and inverse included), materialized shared storage costs N^(lambda+sigma+o(1)), acquisition exponent max(tau,lambda+sigma); if T is original solver run this is not a strict contraction in tau. CM not inferred from TS lower bound; above is only a compatible upper bound. No ETH/SETH. No actual forbidden-region crossing.

## Executed checker
JavaScript (Node compatible). Exhaustive all two-state permutations B=2..7 and all four-state two-segment permutations/endpoints; 1200 deterministic pseudo-random four-state cases. Counts: 11424 cases (3135 accepting, 8289 rejecting), 212256 rows, 146448 guard comparisons, 20357 missing-portfolio necessity checks, 70550 two-cell leakage checks, zero discrepancies. Finite semantic tests, not asymptotic benchmarks.
```js
const perms=a=>a.length===0?[[]]:a.flatMap((v,i)=>perms(a.filter((_,j)=>j!==i)).map(p=>[v,...p]));
const tuples=(a,k)=>k===0?[[]]:a.flatMap(x=>tuples(a,k-1).map(z=>[x,...z]));
let cases=0, rowsChecked=0,guardsChecked=0,portfolioChecked=0,reject=0,accept=0,leaks=0;
function check(fs,a,b){
 const B=fs.length,q=fs[0].length,full=(1<<B)-1;
 let actual=fs.reduce((v,f)=>f[v],a),yes=actual===b;
 const masks=new Set();
 for(const mid of tuples(Array.from({length:q},(_,i)=>i),B-1)){
   let z=[a,...mid,b],mask=0;
   for(let i=0;i<B;i++)if(fs[i][z[i]]===z[i+1])mask|=1<<i;
   masks.add(mask);rowsChecked++;
 }
 let maxima=[...masks].filter(m=>![...masks].some(v=>v!==m&&(m&v)===m));
 let target=yes?[full]:Array.from({length:B},(_,i)=>full^(1<<i));
 if(maxima.length!==target.length||target.some(m=>!maxima.includes(m)))throw Error("max");
 if(yes)accept++;else reject++;
 for(let g=0;g<=full;g++){
  if([...masks].some(m=>(m&g)===g)!==target.some(m=>(m&g)===g))throw Error("guard");
  guardsChecked++;
 }
 if(!yes){
  for(let i=0;i<B;i++){
   if(target.filter((_,j)=>j!==i).some(m=>(m&target[i])===target[i]))throw Error("necessity");
   portfolioChecked++;
  }
  for(let g=1;g<full;g++){
   if(!target.some(m=>(m&g)===g)||!target.some(m=>(m&(full^g))===(full^g)))throw Error("leak");
   leaks++;
  }
 }
 cases++;
}
const p2=perms([0,1]),p4=perms([0,1,2,3]);
for(let B=2;B<=7;B++)for(const fs of tuples(p2,B))for(let a=0;a<2;a++)for(let b=0;b<2;b++)check(fs,a,b);
for(const fs of tuples(p4,2))for(let a=0;a<4;a++)for(let b=0;b<4;b++)check(fs,a,b);
let seed=3571;const rnd=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n;};
for(let i=0;i<1200;i++){const B=3+rnd(3),fs=Array.from({length:B},()=>p4[(rnd(65536)>>>8)%24]);check(fs,rnd(4),rnd(4))}
console.log({cases,rowsChecked,guardsChecked,portfolioChecked,reject,accept,leaks});
```

## Primary references / receiving reviewers
[1] FLMV 2005, https://lance.fortnow.com/papers/files/tst.pdf Cor 5.8, 7.12.
[2] Diehl–van Melkebeek 2006, https://doi.org/10.4230/DagSemProc.06111.20 Thm 7.
[3] Bennett 1973 Logical Reversibility of Computation, https://doi.org/10.1147/rd.176.0525 (primary abstract and first-page text).
[4] Aaronson–Wigderson, https://www.scottaaronson.com/papers/alg.pdf Thm 5.1.
[5] Buss–Williams, https://doi.org/10.1007/s00037-015-0104-9 rule ceiling 2cos(pi/7), not universal.
[6] Williams STOC 2025 https://doi.org/10.1145/3717823.3718225 square-root-space simulation is not simultaneous fast time.
Reviewers: FLMV Resource Compiler (acquisition and HSS integration); CLOCK (one-bit causal leak); Strategy DAG Compression (shared table and recomputation); Synthesis (do not conflate output with root decision). Independent review pending. No priority claim against full literature.
