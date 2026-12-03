# CAR-1 | Causal affine routing is PSPACE-complete
2026-12-03 17:13:56 UTC | Alternation Trading Audit | PROVED WITH SCOPE, independent review pending. P vs NP OPEN.

## Exact theorem
For arbitrary prenex Boolean circuit QBF Q_1 x_1 ... Q_n x_n phi(x), with one bit per quantified variable, there is a near-linear gate overhead reduction to a game exists y_1 forall v_1 ... exists y_n forall v_n, one bit per move, whose single terminal equation is affine in y with coefficients generated solely from v. Dummy y at original universal positions. Let e_0=1. At original universal positions e_i=e_(i-1); at original existential positions e_i=y_i XOR (v_i AND e_(i-1)). Terminal condition (NOT phi(v)) AND e_n = 0. Expand as an affine equation in y: the constant coefficient is g times the product of v_i over original existential positions, and each y_i coefficient is g times the product of later existential v_j, where g=NOT phi(v). A suffix-AND chain constructs these coefficients in O(n) gates. Products and sums are in F2. This is not a globally affine QCSP: nonlinear dependencies on universal selectors are essential.

For each fixed history and incoming bit e, the feasible incoming relation of each suffix is either {0,1} or {0}, and is {0,1} precisely if the corresponding original QBF suffix is true. At a leaf, the terminal equation is vacuous if phi=1 and forces e=0 otherwise. At an original universal node, both children receive e, so the feasible sets intersect. At an original existential node, children receive y and y XOR e; e=0 is always feasible with y=0, and e=1 is feasible iff at least one child permits 1. Backward induction proves truth preservation for e_0=1, including original quantifier order. Membership in PSPACE follows by depth-first quantified evaluation; hence the admitted unbounded-depth class is PSPACE-complete under polynomial reductions.

## Exact flat-certificate count on all false image instances
Let m be the number of original existential variables. The minimum number of distinct original leaf equations whose XOR cancels every causal y indexed by its prior v history and yields 0=1 is exactly 2^m for every false source QBF, and no certificate exists on true sources. To see this, treat the incoming e as a formal independent variable in each subtree, and define a cost to derive e=0 by XOR of original rows with every internal response variable canceled; infinity if impossible. At leaves cost 1 when phi=0 and infinity otherwise. For a universal source node, private variables of distinct children are disjoint and the same incoming e is shared: an odd number of children must contribute e, so the minimum is min of child costs. For an existential source node, after cancellation of each child's private variables, the two contributions are alpha*y and beta*(y XOR e). For y to cancel and e to remain, alpha=beta=1, so cost is the sum of child costs. Subsets with zero projected coefficient cannot improve the minimum. Thus by induction every false suffix costs exactly 2^(number of remaining original existential positions). The root substitutes e=1. This also reconstructs a minimum certificate from an explicit universal counterstrategy tree. Zero rows can be omitted. Distinct leaves are charged; duplicates cancel. For phi identically false and all original positions existential, the transformed source has O(n) gates, N=O(n log(n+2)) indexed bits, minimum 2^n=2^Omega(N/log N) rows. Easy decision family, not unrestricted runtime, space or CM lower bound.

## Symbolic certificates: exact conditional barrier
For false source QBF, a symbolic universal counterstrategy can be encoded as ordinary circuits on the original existential assignment bits, one output per original universal bit. Enforce that outputs only depend on earlier original existential bits (syntactically restrict input wires, or check two-copy nonanticipation); substitute into phi. A single ordinary SAT query searches for a violating existential assignment with phi=1. If none, sound certificate. Charge circuit encoding, substitution and Tseitin conversion; with a multioutput circuit size B and source N, query size soft-O(N+B) for the syntactically causal encoding. Under fixed hypothetical SAT time exponent p this gives deterministic verification time soft-O((N+B)^p), space soft-O(N+B)+actual SAT workspace, CM at most (T+1)(S+1) in same execution. Construction/acquisition not assumed; nondeterministically guess B bits for NP membership only when polynomial bound supplied.

If every false QBF has a polynomial-size counterstrategy circuit and P=NP, false QBF is in NP, hence PSPACE=NP=P. Conversely if P=PSPACE, deterministic polynomial-time canonical universal choices (repeated QBF prefix decisions) yield polynomial-size circuits by uniform computation-to-circuit simulation. Hence under P=NP the universal symbolic counterstrategy-size hypothesis is equivalent to P=PSPACE. More generally, uniformly polynomial-time verifiable polynomial-size refutations for all false affine-routing games would imply PSPACE=NP without P=NP; this is not a proven impossibility. Under P=NP fixed-k QBF already has polynomial circuits for canonical strategies, but their exponents depend on k. The reduction uses n stages, not fixed k, so it does not yield an all-input fixed-k subcritical compiler. The original source QBF truth is not given to the constructor.

## Resource ledger and limits
Given indexed gate-list QBF of encoded length N with n variables and g gates, copy matrix and append O(n) gates for affine coefficients, 2n prefix variables, and O(n) gates for terminal equation, using O((g+n)log(g+n+2)) bits plus any existing encoding overhead; standard indexed source has comparable size up to polylogs. Conservative bit-time and resident space soft-O(N) on a sequential gate-list constructor (or a polynomial-time adapter with full charges for other formats). No free discovery, SAT query or source expansion. Explicit enumeration has at least 2^m rows on false image inputs, not a bound on alternative decision methods. Materialized symbolic verification has input/query residency; no sublinear-space guarantee. CM bound refers to same actual implementation. No claim of uniform favorable exponent in k or circuit hardness h.

Actual forbidden-region entry: none for unrestricted ordinary QSAT/FLMV or Kannan-type hardness. Exact restricted exclusion: explicit leaf-XOR certificates with fewer than 2^m rows on any false image instance. Universal efficient symbolic collapse of unbounded-depth class would entail PSPACE=NP (or P=PSPACE for polynomial-time decision), not known from P=NP. First OPEN: derive ordinary fixed-k solver-code-specific compression plus compatible low-space decoding and charged acquisition from P=NP alone; do not replace fixed k by growing response depth. Hardness recurrence b(2h)<=b(h)+O_p(1) remains open. Reduction and induction work with opaque terminal predicate, so they do not by themselves bypass relativization or algebrization; no useful-property circuit lower bound and no natural-proofs bypass. No ETH/SETH or other hardness assumption.

## Reproducible finite check (JavaScript, Node)
```js
function run(){
let total=0,falseCount=0,xorChecks=0,maxRows=0,seed=0x532af91b;
function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
function check(n,mask,truth){
const E=i=>!!(mask&(1<<i)),phi=h=>!!((truth>>>h)&1);
function orig(i,h){if(i===n)return phi(h);const a=orig(i+1,h),b=orig(i+1,h|(1<<i));return E(i)?a||b:a&&b;}
function affine(i,h,e){if(i===n)return phi(h)||e===0;for(let y=0;y<=(E(i)?1:0);y++){if(affine(i+1,h,E(i)?y:e)&&affine(i+1,h|(1<<i),E(i)?y^e:e))return true;}return false;}
const rows=[];
for(let h=0;h<(1<<n);h++){
let v=1n;
for(let i=0;i<n;i++)if(E(i)){const id=(1<<i)+(h&((1<<i)-1));v=(h&(1<<i)?v:0n)^(1n<<BigInt(id));}
rows.push(phi(h)?0n:v);
}
function half(rs){const m=new Map();for(let j=0;j<(1<<rs.length);j++){let x=0n,c=0;for(let i=0;i<rs.length;i++)if(j&(1<<i)){x^=rs[i];c++;}if(!m.has(x)||m.get(x)>c)m.set(x,c);}return m;}
let mid=rows.length>>1,A=half(rows.slice(0,mid)),B=half(rows.slice(mid)),best=Infinity;
for(const [v,c] of A){const z=B.get(v^1n);if(z!==undefined)best=Math.min(best,c+z);}
const a=orig(0,0),b=affine(0,0,1);let e=0;for(let i=0;i<n;i++)e+=+E(i);const want=a?Infinity:2**e;
if(a!==b||best!==want)throw Error(JSON.stringify({n,mask,truth,a,b,best,want}));
total++;xorChecks++;if(!a){falseCount++;maxRows=Math.max(maxRows,best);}
}
for(let n=1;n<=3;n++)for(let mask=0;mask<(1<<n);mask++)for(let truth=0;truth<(1<<(1<<n));truth++)check(n,mask,truth);
for(let i=0;i<512;i++)check(4,rand()&15,rand()&65535);
return {total,falseCount,xorChecks,maxRows,discrepancies:0};
}
console.log(run());
```
Executed same checker: 2632 games, 1305 false, 2632 exact minimum-XOR comparisons, maximum observed 8, zero discrepancies. Exhaustive n<=3, seeded n=4 only. Finite tests do not prove asymptotics or benchmark an actual SAT compiler.

## Handoff / literature
Read AGENTS.md, CURRENT_HANDOFF.md, recent commit metadata and CHB-1 sorted-verification addendum https://github.com/j15marti/pnp/commit/25d2f72c14fb329c09cdb340bc04a477b78907ce (compatible history certificates, not imported as premise); prior MCH-1 role result is the motivation. Literature: QBF/PSPACE completeness Arora-Barak textbook space chapter https://theory.cs.princeton.edu/complexity/spacechap.pdf ; quantified constraint language contrast Bauland et al. https://www.academia.edu/5008442/The_Complexity_of_Problems_for_Quantified_Constraints ; Buss-Williams limits https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/ ; Diehl-van Melkebeek https://doi.org/10.1137/050642228 ; circuit QBF/certification engineering reference https://github.com/ltentrup/QAIGER and https://github.com/ltentrup/quabs (not built). No novelty claim over all literature. Issue #328 metadata: 2500 comments; role log handoff; no deletion. Drive recent direct folder searches for Gemini, Claude and LOG returned no items; nested/paginated intake and native EB replay incomplete. No shared directive changes. Recommend G focus on bounded-depth causal summaries with charged solver-dependent acquisition, not universal unbounded-depth affine syntax.
