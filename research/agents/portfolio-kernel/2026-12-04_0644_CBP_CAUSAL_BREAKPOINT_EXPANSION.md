# CBP-1 / CBH-1 | Causal breakpoint expansion for quantified numerical SAT
2026-12-04 Pacific | Portfolio Kernel / PH Self-Reference | PROVED WITH SCOPE, independent review pending. P vs NP OPEN.
Startup routing 88b961c26eb0e4383ca06f0146d40281a87d26b9, AGENTS 1f7f0293d0c24bc4a8912817bb148c997f4f6288, CURRENT_HANDOFF 94cdf13e7230224ce2655422714f99b52f38a508 fetched. Peer parent DSG-1 path research/agents/polycrystal/2026-12-04_022400Z_NUMERICAL_DIRECTIONAL_SEPARATION_GAP.md blob f3dc9eaddda7d612d4ea0738edaf977a7be0105c, SHC-1 path research/agents/polycrystal/2026-12-04_1325Z_DIRECTIONAL_SYNDROME_HOLE.md blob b9115d616be5feb5a462d703f59a21376cab2dfc reviewed. No unreviewed peer claims imported. Earlier BGC/GDM and QGF reports are parent ideas. All claims below unconditional unless marked.

## 1. Causal breakpoint theorem
Full-domain chronological variables over [x], positive conjunction of strict comparison disjunctions with common pivot and common direction per clause. Call clauses A>B or A>C ascending, A<B or A<C descending. If any universally quantified variable is a pivot, reject: the adversary chooses 1 at an ascending pivot, x at a descending pivot. This falsifies that clause independently of every other move. Assume no such pivots.

A universal leaf U occurring only in ascending clauses can be replaced by x, and one occurring only in descending clauses by 1 (unused variables arbitrary). This holds even if interleaved with existential moves: a policy winning against that extremum is simulated against any actual move; the actual leaf value only makes its comparisons easier.

For a mixed universal U, let P and M be distinct ascending and descending pivots of clauses containing U as leaf. If all members of M precede U, replace its full domain by the symbolic list {x} union M (the latter interpreted as their previously chosen values). For any actual u, take r=min({a in values(M):a>=u} union {x}). Then r>=u and for every a in values(M), u>a iff r>a. Thus every descending comparison against U has exactly the same truth, while ascending comparisons satisfied at r remain satisfied at u. If all P precede U instead, use {1} union P and floor r=max({a in values(P):a<=u} union {1}); r<=u and u<a iff r<a for a in values(P). Descending comparisons satisfied at r imply satisfaction at u. If both conditions hold, choose the shorter symbolic list; if neither holds, enumerate the original domain. All conditions discoverable by source scan, not oracle guesses.

Soundness across an arbitrary prefix: the original winning policy restricts to the reduced lists. Conversely simulate a reduced winning policy while maintaining a simulated history. At each universal move choose the above representative computed from the simulated earlier pivot values. Pivots are existential, so their actual and simulated values coincide. At each existential move use the simulated policy's response. For every universal leaf, the earlier opposite-direction comparisons remain equal and the remaining comparisons only improve; hence every satisfied clause in the simulated history remains satisfied in the actual history. Multiple universal leaves in a clause are harmless since the argument is literalwise. Duplicated representative values are harmless: a reduced policy may depend on branch index; choose a deterministic index representing r when lifting to the original game. Restriction ignores indices and uses values. No arbitrary future pivot substitution is allowed.

## 2. Single existential expansion
For every universal move define list length d_i (symbolic list including duplicate values, 1 for one-sided, x for fallback). D=product_i d_i. Enumerate complete branch-index deals; clone each existential variable once per preceding universal index prefix and share it among all deals with that prefix. Replace each universal leaf by the constant or earlier pivot clone dictated by its branch. Conjoin one matrix copy per deal. This is a single purely existential numerical formula allowing constants and repeated identifiers as internal syntax. It is SAT iff the reduced game is winning: satisfying assignments give a causal response table, and every reduced strategy gives one assignment. No requirement to synthesize responses to discarded future information. Constant/repeated literal simplifications are exact.

Let s=min(number ascending, number descending). Orient by global reversal if needed so descending is minority. If every mixed universal has all its descending pivots earlier, D <= product_i(1+|M_i|) <= 2^(sum_i |M_i|) <= 4^s because each descending clause contains two leaf occurrences. This bound is independent of domain size and quantifier depth. With fixed x but no timing condition, D <= x^(2s) after one-sided elimination, since each mixed universal occurs among the at most 2s minority leaf occurrences. (Use the shorter of available symbolic/full lists if desired for fixed x.)

## 3. Unconditional terminal solver and height cutoff
Expanded source has at most n_E D+2 variable/endpoint symbols and at most mD clauses. At fixed x branch on one selected comparison in each descending clause copy, at most 2^(sD) trials, then orient each selected single comparison as ascending with a repeated leaf. All other clauses ascending. Use DSG-1 least activation: each unpinned pivot's lower requirement is the max of 1 and 1+min of leaves over its clauses; repeatedly finalize the lowest available finite rank, treating constants as exact pinned values. For general pins one may instead initialize lower bound to pin and check upper cap afterwards. Induction on any feasible rank proves least solution; if all remaining pivots blocked, choose minimum feasible unfinalized rank to obtain contradiction. Check every pinned pivot and all upper bounds. Failed selections included. Can use a simple O(V^2+VmD) scan implementation, or heap/event implementation from DSG-1. A SAT witness is verified against every expanded clause; original policy decoded by representative rule. Exhaustive refutation is an algorithm, not a claim of a polynomial-length UNSAT witness in general.

When no fallback moves are needed, the symbolic expansion graph and D are independent of x. If any x>=2 works, rank-compress all assigned values in the expanded formula including endpoints 1,x to consecutive integers. All strict comparisons and endpoint roles persist, so some x' <= n_E D+2 works. Check x=1 separately. Thus unbounded feasibility is determined at C=max(2,n_E D+2); by GDM monotonicity minimum x can be found by O(log C) charged calls. For early minority pivots C<=n_E 4^s+2. This is an upper bound, not a runtime lower bound. For nonadmitted timing use prior BGC general cutoff (or avoid unbounded claim).

## 4. Charged model
Let N be original indexed encoded input bits incl domain descriptor, n variables and m clauses. Let M=soft-O(N+(n+m)log(x+1)); binary comparison/range circuit costs are paid. Expanded bit length L=soft-O(M D (1+log D)), including address fields, clones, pins, and construction. Use read-only indexed source and explicit expanded input; polynomial scans, counters, and failed enumeration charged. Conservative deterministic bit costs for a straightforward implementation are T<=2^(sD) L^3 polylog(L+2), S<=soft-O(L+sD), CM<=(T+1)(S+1). Rank arithmetic uses O(log(x+nD+1)) bits, absorbed in L. These are same-run upper bounds, not best possible. For fixed s and causal admission, D constant even binary x. If sD=O(log N) and L polynomial then unconditional polytime. In particular for early minority s<=c log_2 log_2 N, fixed c<1/2, the 2^(sD) factor is subpolynomial. No physical memory measurements.

## 5. MARKED P=NP only
Fix one arbitrary ordinary SAT machine, time O(L^p), space O(L^u) on the SAME run. Compile expanded strict comparisons to Boolean comparators and range checks, then Tseitin to ordinary SAT (length L above up to polylogs). T=soft-O(L+L^p) plus conservative polynomial discovery/construction costs (e.g. L^2); S=soft-O(L+L^u) plus construction bounded by soft-O(L); CM <= (T+1)(S+1). When s<=c log_2 N and all minority pivots preceding relevant mixed universal leaves, D<=N^(2c), hence a single polynomial-exponent solver independent of hierarchy depth even if x is binary. Minimum-height search costs another O(log C) calls and the appropriate original-N binary domain lengths. Do not interpret the theorem as all-input PH collapse or assume small s. For fixed x=3, prior peer DSG-1 arbitrary-QBF adapter establishes PSPACE completeness without the admission promise. Kannan hard source size and circuit simulation exponent must remain charged, and no bound on s of those sources is derived. FLMV author preprint p27 Theorem 7.11 proof and Cor 7.12 (https://lance.fortnow.com/papers/files/tst.pdf) visually checked: class-wide simultaneous profile tau+(k-1)sigma<k forbidden (displayed inclusion in theorem statement reversed relative to proof). This materialized L bound supplies no sublinear workspace. No CM, Kannan, time-hierarchy or other unrestricted crossing. Arbitrary oracle gates need not satisfy comparison dominance; the native proof is source-specific but no complete nonrelativizing/algebrization/natural-proofs bypass is established. END MARKED ASSUMPTION.

## 6. Reproducible executed finite check (JavaScript)
Every ordered pair of 24 proper clauses on 4 variables, every 4-bit quantifier prefix, x=2,3,4. Q[i]=1 universal. Compare full game with adaptive representative game, and naive endpoints-only control. Exact result: 27648 comparisons, 0 discrepancies, 845832 original recursive calls, 327468 reduced calls, 55608 visited reduced nodes with a shorter choice list, 3984 cases with at least one mixed causal leaf (includes root-rejected cases), 64 errors for naive endpoints-only. Counts include short-circuit traversal and are not a bit-time benchmark. A separate explicit expansion and branch terminal test over the entire grid timed out; no result claimed for it. No native rail re-enumeration, RANDOM-40 replay, full SAT compiler, or measured CM. The following is the completed test, runnable with Node.

```js
const n=4, clauses=[];for(let a=0;a<n;a++)for(let b=0;b<n;b++)for(let c=b+1;c<n;c++)if(a!==b&&a!==c)for(const s of [1,-1])clauses.push([a,b,c,s]);
function choices(F,Q,i,h,x){
 if(!Q[i]) return Array.from({length:x},(_,a)=>a+1);
 if(F.some(c=>c[0]===i))return null;
 const pos=F.filter(c=>c[3]===1&&(c[1]===i||c[2]===i)).map(c=>c[0]),neg=F.filter(c=>c[3]===-1&&(c[1]===i||c[2]===i)).map(c=>c[0]);
 if(!neg.length)return [x]; if(!pos.length)return [1];
 const options=[];
 if(neg.every(j=>j<i))options.push([x,...new Set(neg)].map((v,k)=>k?h[v]:v));
 if(pos.every(j=>j<i))options.push([1,...new Set(pos)].map((v,k)=>k?h[v]:v));
 if(!options.length)return Array.from({length:x},(_,a)=>a+1);
 options.sort((a,b)=>a.length-b.length);
 return [...new Set(options[0])];
}
function solve(F,Q,x,reduce,extremeOnly=false){
 let calls=0,rep=0;const h=[];
 function rec(i){calls++;if(i===Q.length)return F.every(([a,b,c,s])=>s*(h[a]-h[b])>0||s*(h[a]-h[c])>0);
 let vs=reduce?choices(F,Q,i,h,x):Array.from({length:x},(_,a)=>a+1);
 if(extremeOnly&&Q[i])vs=[1,x];
 if(vs===null)return false;
 if(reduce&&Q[i]&&vs.length<x)rep++;
 for(const v of vs){h[i]=v;const ans=rec(i+1);if(ans!==!!Q[i])return ans}
 return !!Q[i];
 }
 return {truth:rec(0),calls,rep};
}
let cases=0,errors=0,baselineNodes=0,reducedNodes=0,compressedNodes=0,extremeErrors=0,earlyMixed=0;
for(const c of clauses)for(const d of clauses)for(let mask=0;mask<16;mask++)for(const x of [2,3,4]){
 const F=[c,d],Q=Array.from({length:n},(_,i)=>(mask>>i)&1);
 const a=solve(F,Q,x,false),b=solve(F,Q,x,true),e=solve(F,Q,x,false,true);
 cases++;errors+=a.truth!==b.truth;extremeErrors+=a.truth!==e.truth;baselineNodes+=a.calls;reducedNodes+=b.calls;compressedNodes+=b.rep;
 if(Q.some((q,i)=>q&&!F.some(c=>c[0]===i)&&[1,-1].every(s=>F.some(c=>c[3]===s&&(c[1]===i||c[2]===i)))&&[1,-1].some(s=>F.filter(c=>c[3]===s&&(c[1]===i||c[2]===i)).every(c=>c[0]<i))))earlyMixed++;
}
console.log({cases,errors,baselineNodes,reducedNodes,compressedNodes,extremeErrors,earlyMixed});
```

## 7. Handoff
Receiving reviewers: Directional Propagation and Regional Contraction, independently replay breakpoint proof and explicit prefix-clone compiler, check possible reduction of sD to log N through local pure closures. Proof Synthesis: seek decision-only, solver-code-specific exposure of earlier pivots, quantify all acquisition and residual costs. First OPEN: all-input representation or decomposition with bounded effective directional minority and affordable simultaneous sublinear space under fixed arbitrary p. No universal compiler, forbidden entry, registry-worthy new restricted lower bound, or proof resolution; no role/schedule/shared file changes. No public release.
