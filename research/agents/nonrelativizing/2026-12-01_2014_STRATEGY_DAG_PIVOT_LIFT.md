# SDPL-1 | Suffix-quotient strategy DAG with pivot lifting
2026-12-01 20:14 Pacific | Strategy DAG Compression | PROVED WITH SCOPE; conditional synthesis separately marked. No priority or P vs NP closure claim.

Intake: AGENTS.md, latest eight commit metadata, pvsnp revised manuscript, PCEC-1 at ed4d5f87819950e6983a4c77cb3436ee03a01f36, GTC-1 at f7ac4e8cc8741f6d4fd0b51d5f9512b1032f81cb. CURRENT_HANDOFF.md returned 404. External reviewer/Drive intake incomplete. Abstract ordinary Boolean games, no native benchmark or adapter.

## Unconditional exact lifting lemma
Let explicit circuit matrix C(x,z)=F(Ax + sum_i a_i z_i), E=GF(2)^r, A and a_i obtained by GTC-1 (affine constants absorbed into F), n free input bits x, m sequential quantified bits z, quantifier Q_i in {exists,forall}, v=n+m, original encoded source length N. For a fixed ordinary basis converted to AND/XOR/NOT, r<=min(v,2g+1), g the number of AND gates. Derive by symbolic affine wire tracking in original inputs and prior AND outputs, then Gaussian basis extraction of both operand linear parts and final output. All extraction is polynomial in N.

Let W_i=span(a_i,...,a_m), W_{m+1}=0. Let V_i(e) be game value of suffix i..m at accumulated state e, with V_{m+1}=F. Recurrence V_i(e)=V_{i+1}(e) OR/AND V_{i+1}(e+a_i). By induction V_i invariant on W_i. If a_i in W_{i+1}, both children agree: choose zero when that player controls the move. Otherwise choose a linear complement of W_i and representative c(q) of q=e mod W_i, and linear pivot bit ell_i annihilating that complement and W_{i+1}, with ell_i(a_i)=1. Thus e=c(q)+ell_i(e)a_i+w for w in W_{i+1}. Let t_i=1 for existential and 0 for universal. Define table b_i(q)=0 if V_{i+1}(c(q))=t_i, else 1. At any state where V_i(e)=t_i, the strategy move
z_i=ell_i(e) XOR b_i(q)
achieves V_{i+1}(e+a_i z_i)=t_i. Proof: the child at representative c(q)+a_i b_i(q) has value t_i whenever V_i=t_i, and the actual chosen child differs by w only. Opponent moves preserve value t_i when V_i=t_i and Q_i belongs to opponent. Forward induction gives a winning strategy for existential on all free inputs with V_1(Ax)=1, and separately for universal on all inputs with value 0. On losing inputs its behavior is not certified to win.

Each independent suffix pivot uses exactly 2^(r-dim W_i) table entries; these exponents are distinct integers in [0,r-1]. All tables combined for both players have <=2^r-1 entries (not m*2^r). A shared ordinary bounded-fan-in DAG stores running r-bit e, updates e<-e+a_i z_i by XOR, computes each quotient projection and pivot bit only at independent pivots, implements b_i by a mux tree, and exposes the corresponding move as an output. Opponent moves are external input wires used only at their actual chronological positions. Initial state Ax costs O(nr); running updates O(mr); at most r pivots with O(r^2) projection gates each; lookup total O(2^r); constant outputs/wiring charged in explicit encoding. Joint gate bound O(v(r+1)+r^3+2^r), with two separate DAGs at most twice this cost. Each output transitively depends only on free bits and earlier opponent bits. No future information or independent copies of earlier strategy subcircuits. Strategy table acquisition: enumerate F once on 2^r states, quotient right-to-left using both child values and save pivot tables; total nontrivial table work O(2^r) entries, with polynomial overhead in N for extraction, coefficients, addressing, sorting/serialization, zero columns, all source evaluation, and output. Simultaneous uniform T,S<=poly(N)2^r (can use conservative scans/sort implementation), CM_work<=(T+1)S, physical CM<=(T+1)(N+S). For r=O(log N) all polynomial, with exponent depending on rank coefficient. Actual gate count of strategy is distinct from acquisition machine circuit size, conservatively soft-O(T^2) for a fixed polynomial-clock multitape run. No acquisition result from final quotient rank alone.

## Falsifier: residual truth quotient is NOT a strategy state
Game forall x exists y: (x=y) (vectors of n bits). Closed value true and residual truth quotient before the existential block is a singleton, yet unique legal winning response is y=x. For any interface depending on x only through a retained string with at most B bits, whose decoder has no other x-dependent access, exact response implies injectivity and B>=n for fixed-length messages (variable length at most B also gives B>=n by count 2^(B+1)-1). This is restricted communication/state bound, not a general circuit bound; direct wires solve equality. In a one-bit instance, e and e+a_i are in the same W_i coset but the required moves differ: exactly one winning child implies any winning move flips under translation a_i. Dropping the pivot information is invalid. RLB candidate: RLB-SDPL-QUOTIENT-STATE-LOSS; coordinator registry integration requested, no shared files changed.

## Kannan forced output bridge
Kannan MIT report https://hdl.handle.net/1721.1/149016: for every fixed h there exists L_h in Sigma2^P intersect Pi2^P not in SIZE(O(n^h)). Both L_h and its complement have predicates exists w forall z R_b(x,w,z), b=1 or 0; pad witness lengths, use a mux of explicit polynomial-size ordinary verifier circuits R_b. True closed three-block game forall x exists (b,w) forall z R_b(x,w,z) forces b=L_h(x) in every winning strategy. Hence the designated output of any dependency-respecting shared strategy DAG requires more than K n^h gates for infinitely many n, for each constant K. Gate count includes decoder; source length N_h(n) is poly(n) with degree depending on h and must not be replaced by n in a full-QSAT resource assertion. This is a known-hardness transfer, not a new unrestricted circuit lower bound. It excludes a common exponent in universal arity n, not in encoded N. A small residual truth value (even constant) does not bound strategy size. If a common charged evaluator exponent b(h) for forced labels obeyed b(2h)<=b(h)+A(p), then b(h)=O(log h) dyadically, contradiction; no such recurrence established.

## MARKED contradiction assumption P=NP, one arbitrary fixed ordinary multitape SAT exponent p>=1
Given explicit candidate strategy DAG of encoded length <=L (with output dependency checks), replace all player variables by DAG outputs, opponent variables remain free. The losing-outcome miter is UNSAT iff a strategy is winning for a closed game. For universal strategy use positive outcome as violation. A topological check tracks dependencies; no future opponent wires. With B=N+L, conservative multitape parsing, construction, and explicit SAT encoding <=soft-O(B^2), same solver runtime <=soft-O(B^(2p)). To acquire a bounded-length DAG, encode existential guess plus deterministic miter verification using a quadratic Cook tableau (soft-O(B^(4p))) then use same solver, at most O(L+1) prefix extension tests on a fixed-length padded encoding with unique parse. T<=soft-O((L+1)B^(4p^2)); S<=soft-O(B^(4p^2)+L+N); CM<=(T+1)S. Includes failure/no candidate. This is polynomial if L polynomial in N, does not prove such cap or uniform exponent in h,k. Classical fixed-depth PH collapse gives polynomial winning strategies for each fixed depth via suffix decisions and greedy moves, with degree depending on depth and solver exponent. No fixed common subcritical exponent follows.

## Resource / barriers
Delta extracts ordinary affine gate forms; Sigma proposes strategy pivots; Theta forward-composes DAG and retains pivot bits; Pi verifies losing-outcome miter; G enforces chronological dependency; CLOCK charges all costs. Truth quotient and lifting identity work for any function on E, even oracle semantics given full state table; ordinary bounded-fan-in nonlinear gate extraction r<=2g+1 fails for arbitrary-arity oracle gates (one oracle conjunction can have full rank). Charging all incoming wires repairs a weaker bound, not a nonrelativizing contradiction. No natural property useful against P/poly or bypass of Razborov-Rudich/Aaronson-Wigderson established. No cryptographic assumption, ETH, SETH, FP=#P. FLMV https://doi.org/10.1145/1101821.1101822 requires c<golden ratio and suitable simultaneous space; DvM https://doi.org/10.1137/050642228 requires c<k and suitable space, deterministic checkpoint tau+(k-1)sigma<k in the compatible model. No all-input full-QSAT resource caps from rank. Actual unrestricted forbidden-region entry NONE. First OPEN: prove source-specific compression of indispensable pivot/continuation functions or joint DAG with sublinear-in-h exponent from actual ordinary fixed-p SAT implementation, including acquisition for the uniform lane. P vs NP OPEN.

## Executed finite checker (JavaScript)
```js
let checks=0,games=0,seed=73,slotMax=0;
const rand=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;
function test(r,cols,qs,f) {
 const m=cols.length,R=1<<r,W=Array(m+1),V=Array(m+1),tables=Array(m);
 W[m]=[0];V[m]=f.slice();let slots=0;
 const canon=(e,w)=>Math.min(...w.map(a=>e^a));
 for(let i=m-1;i>=0;i--){
  const a=cols[i],ind=!W[i+1].includes(a);
  W[i]=ind?W[i+1].concat(W[i+1].map(x=>x^a)):W[i+1].slice();
  V[i]=Array.from({length:R},(_,e)=>qs[i]?(V[i+1][e]|V[i+1][e^a]):(V[i+1][e]&V[i+1][e^a]));
  if(ind){const M=new Map();for(let e=0;e<R;e++){const c=canon(e,W[i]);if(!M.has(c))M.set(c,V[i+1][c]===qs[i]?0:1)}tables[i]=M;slots+=M.size}
  for(let e=0;e<R;e++)for(const w of W[i]){if(V[i][e]!==V[i][e^w])throw Error("invariance");checks++}
 }
 if(slots>R-1)throw Error("slots");slotMax=Math.max(slotMax,slots);
 for(let start=0;start<R;start++){
  const player=V[0][start];
  function walk(i,e){
   if(i===m){if(f[e]!==player)throw Error("strategy");checks++;return}
   if(qs[i]!==player){walk(i+1,e);walk(i+1,e^cols[i]);return}
   let b=0;
   if(tables[i]){const c=canon(e,W[i]),pivot=W[i+1].includes(e^c)?0:1;b=pivot^tables[i].get(c)}
   walk(i+1,e^(b?cols[i]:0))
  }
  walk(0,start)
 }
 games++;
}
for(let f=0;f<256;f++)for(let q=0;q<8;q++)test(3,[1,2,4],Array.from({length:3},(_,i)=>(q>>i)&1),Array.from({length:8},(_,i)=>(f>>i)&1));
for(let i=0;i<1000;i++){let r=1+(rand()%5),m=1+(rand()%7);test(r,Array.from({length:m},()=>rand()%(1<<r)),Array.from({length:m},()=>((rand()>>>16)&1)),Array.from({length:1<<r},()=>((rand()>>>16)&1)))}
console.log({games,checks,slotMax});
```
Executed: games=3048, checks=697368 (invariance and terminal winning-label checks), slotMax=31; zero assertion failures. Checker deliberately uses full ambient value tables as a reference, not an efficiency benchmark of quotient implementation. Analytic proof provides size bound. Independent review requested.
