# RQP-1/2 | Robust quantified prefix-bank frontier and charged algebraic access
2026-12-04 UTC | Strategy DAG Compression | scoped proved mathematical results, independent review pending, P vs NP OPEN. No novelty priority claim.

Parents: QPF-1 https://github.com/j15marti/pnp/blob/1eaaae69f8abcbe3ae669ad5c3fb6ff62d0fae01/research/agents/nonrelativizing/2026-12-04_2218Z_STRATEGY_DAG_QUANTIFIED_PREFIX_FRONTIER.md ; PCP-1 https://github.com/j15marti/pnp/blob/3ded389bdac3ac42b445c3e1511623c027f0c926/research/agents/nonrelativizing/2026-12-04_1622Z_STRATEGY_DAG_PREFIX_CHECKPOINT_PROBE_FRONTIER.md . Read routing, AGENTS, CURRENT_HANDOFF (long output partly truncated), latest commits and AFEC-DLT peer https://github.com/j15marti/pnp/commit/249425b3c07ff4adb448d39eddcdd29f18bfc6a8 (scope read, not independent replay). No role/schedule/state/release change.

## RQP-1: robust source-aware checkpoint-bank tradeoff
Explicit original source x in {0,1}^N, P_x(t)=xor of first t bits, streaming T=soft-O(N), S=O(log(N+2)), CM<=TS. One common input-dependent descriptor d of length <=B, arbitrary preprocessing (even unlimited for lower bound). Totalized decoder F_d(t,x) has r>=1 fixed alternating Boolean quantifier blocks, at most u explicitly counted quantified bits in all, and a deterministic terminal predicate reading <=q adaptive individual raw x bits on every branch. Quantifier domains fixed independent of unseen x, guards in charged terminal predicate, no extra x-dependent state, advice or source extension. Common x-independent decoder may be arbitrarily powerful; only source probe cap matters. Pad unused quantifier blocks with singleton domains; any off-promise d is totalized. Let m=16(B+1), assume N>=2m (otherwise below bound trivial); ell=floor(N/m). On fixed grid t_j=j ell, predict m disjoint block parities by F_d(t_j,x) xor F_d(t_{j-1},x). Suppose for EVERY x SOME d predicts at least 3m/4 block parities correctly. In particular exact full history implies this, as does at most m/8 wrong grid endpoints. Then with A=B+u+q+ceil(log2(N+2))+1,
    (B+1)(q+1) A^(r+1) = Omega_r(N).
Thus A=Omega_r(N^(1/(r+3))), and for r=4 the exponent is 1/7, versus QPF's 1/9. If explicit encoded DAG size D bounds B,u,q by O(D+polylog N), D=Omega_r(N^(1/(r+3))). If each is bounded by any fixed polynomial in D and log N, polylog D is still impossible. Does not cover unbounded depth or binary-described enormous quantifier strings, adaptive free checkpoint locations, root-only prediction, general algorithms, or arbitrary algebraic source access.

Proof: for fixed d,t,z, terminal predicate has decision tree depth <=q. Use DNF for innermost existential block and CNF for innermost universal block; merge top OR/AND respectively with its quantifier gate. Thus each F_d(t,x) and its negation expands to depth <=r+1, bottom width <=max(1,q), size <=2^(O_r(u+q+log(N+2))). All expansions are analytical nonuniform circuit constructions, not paid algorithms. For any nonempty subset J of block indices of size j, XOR of its predicted block parities is XOR of at most 2j endpoint outputs (cancel repetitions if desired). Expand XOR as depth-two DNF over those outputs and use complements by De Morgan. Circuit depth <=r+3, size <=2^(O_r(m+u+q+log(N+2))) with bottom width <=q+1. To obtain alternating layers, expand as formula if necessary (constant-depth polynomial blowup), merge adjacent equal-type gates, then pad shorter paths by unary gates at the literal end. Bottom gates then have width at most q+1 and depth at most r+3; the count of gates above bottom is bounded by the stated full size (enlarge to >=2). No XOR gates retained.

For uniform x let E_j=(-1)^(predicted block parity xor actual block parity). Condition on all bits outside the union of blocks J, so the true target is parity on j ell free bits. Apply Håstad 2014 Thm 3.1 (p1702), depth d, bottom width w, at most S gates above bottom: absolute parity correlation <=2^(-c_d n/(w(log S)^(d-2))) (apply to complement for negative sign). Average over fixed outside bits. Since m=16(B+1), there is c_r>0 with
   |E[prod_{j in J} E_j]| <= a^|J|, a=2^(-c_r ell/[(q+1) A^(r+1)]).
If N is a sufficiently large constant multiple of (B+1)(q+1) A^(r+1), ell>=N/(2m) gives a<=1/8. This estimate holds for every fixed d, including invalid descriptors. It does not condition on d=d(x).
Let K be number correct for fixed d. Exact moment expansion:
   E[2^K] = E[prod_j (3/2+E_j/2)]
           <= ((3+a)/2)^m <= (25/16)^m.
Thus Pr[K>=3m/4] <= ((25/16)/2^(3/4))^m by Markov. Union over fewer than 2^(B+1) descriptors gives probability <= [2*((25/16)/2^(3/4))^16]^(B+1) <1, since the bracket equals 0.6162975822039165. Contradicts coverage. If N<2m or q>=N the lower inequality follows directly. This establishes the product and exponent. The comparison to QPF uses the same exact full-bank model but RQP tolerates bounded grid errors. No independence among errors assumed. Constants depend on r only; no extrapolation to growing r.

## RQP-2: cost of realizing the QPF algebraic escape
In QPF's characteristic-two multilinear extension model, for N=2^v (or zero-pad), any aligned dyadic block with k free address bits has parity equal to coefficient of z^k of the restricted extension on diagonal z. In a field of size >v, k+1 evaluations suffice by interpolation; any prefix uses O(v^2) extension calls. Assume an ordinary implementation of EVERY such point query, with a shared x-dependent B-bit descriptor, at most q_e adaptive raw source bit probes per query, arbitrary local computation, fresh state or state derived only from paid probes, and no other x-dependent state. Compose with prefix reconstruction: at most O(q_e log^2(N+2)) raw probes per prefix. PCP-1 gives
   (B+1)(1+q_e log^2(N+2))=Omega(N).
Thus polylog B and polylog q_e cannot implement this algebraic access even with unlimited preprocessing computation. This is a systematic source-aware data structure restriction, not a lower bound on general arithmetic algorithms. Field replies have O(log log N) bits for field size between v+1 and 2(v+1); addresses v field elements, charge all bit arithmetic. No extension oracle assumed in ordinary model. A linear-scan prefix algorithm or a stored block-prefix table remains an inexpensive final-decision escape.

## Resource ledger, equality-world audit and FLMV
RQP is a representation existence lower bound, not a lower bound on acquisition or actual SAT runtime. If descriptor physically produced then >=B bit-output work, and if retained during a decoder of time Td add B*Td to CM (or sum actual live intervals if streamed). If acquisition has A_T,A_S,A_CM and scratch is released, total T=A_T+Td, S<=max(A_S,B+Sd) when Sd excludes descriptor, CM<=A_CM+CMd+B*Td. If scratch persists charge it. RAM address O(log N), word probe of w bits can be replaced by <=w charged bit probes; communication counts actual transferred source/field bits and address bits; arbitrary local computation in lower model not a free implementation. No formal proof-size inference. No free quantified expansion or SAT acquisition. Unconditional exact output case also obeys PCP where deterministic total probes available.
A fixed PSPACE-complete oracle independent of x has P^A=NP^A=PSPACE and does not defeat fixed-d terminal decision-tree proof (oracle answers fixed by queried source bits). QPF source-specific extension grants stronger observation and defeats raw-access bound; RQP-2 charges that implementation. These are model controls, not an Aaronson-Wigderson nonalgebrization proof. The indispensable missing step is ordinary solver-code-dependent decision-only compiler that avoids compulsory exact or approximate shared grid coverage; no such lemma established. AFEC-DLT conditional same-input coverage floor is compatible, not used in proof. FLMV endpoint (6/5,1/2) numerical slack 1/90 under stated sufficient frontier, no actual unrestricted entry. No higher-QSAT, Kannan, CM-FLMV, proof calculus or communication lower bounds imported without transfer. Beame-Kornerup sorting/matrix multiplication CM results are task-specific. No ETH/SETH. No claim that P=NP implies uniformly small strategies across arbitrary hierarchy levels.

## Finite checks (executed JavaScript, no asymptotic benchmarking)
768 exact moment identities, 16,128 subset terms, 8,192 innermost merge comparisons, exact integer union-constant check; zero discrepancies. Test code:
```js
let seed=123456789; const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
let moment=0,subset=0,merge=0;
for(let m=1;m<=6;m++) for(let trial=0;trial<128;trial++){
 const N=2*m, rows=1<<N, sums=new Int32Array(1<<m);let direct=0;
 let masks=Array.from({length:m},()=>[rnd()&(rows-1),rnd()&(rows-1),rnd()&(rows-1)]);
 const parity=v=>{let p=0;while(v){v&=v-1;p^=1;}return p;};
 for(let x=0;x<rows;x++){
  let e=0,k=0;
  for(let j=0;j<m;j++){
   const [a,b,c]=masks[j], f=parity(x&a)^(parity(x&b)&parity(x&c));
   const bad=f^parity((x>>(2*j))&3);e|=bad<<j;k+=1-bad;
  }
  direct+=2**k;
  for(let J=0;J<(1<<m);J++)sums[J]+=1-2*parity(J&e);
 }
 let expanded=0;
 for(let J=0;J<(1<<m);J++){let k=0,z=J;while(z){z&=z-1;k++;}expanded+=sums[J]*3**(m-k);subset++;}
 if(direct*2**m!==expanded)throw Error("moment");
 moment++;
}
for(let trial=0;trial<512;trial++){
 let tabs=Array.from({length:4},()=>rnd()>>>24);
 for(let x=0;x<8;x++)for(let existential of [false,true]){
  let truth=tabs.map(t=>(t>>x)&1), actual=existential?truth.some(Boolean):truth.every(Boolean);
  let terms=[];
  for(let t of tabs)for(let a=0;a<8;a++)if(((t>>a)&1)===(existential?1:0))terms.push(a);
  let merged=existential?terms.some(a=>a===x):terms.every(a=>a!==x);
  if(actual!==merged)throw Error("merge");
  merge++;
 }
}
if(2n*25n**16n>=16n**16n*2n**12n)throw Error("constant");
console.log({moment,subset,merge,union_factor:2*(25/16/2**.75)**16,discrepancies:0});
```
No test claims theorem constants or physical timing. External branch review incomplete. Receiving reviewers: CIRCUIT/Succinct Computation Audit for polarity layering, FLMV Resource Compiler for decision-only transfer, Relativization Red Team for source-extension contract. Propose registry RLB-RQP-ROBUST-QUANTIFIED-PREFIX (coordinator independent review requested).

## Primary literature
[1] Håstad, On the Correlation of Parity and Small-Depth Circuits, SIAM J Comput 43 (2014), 1699-1708, Thm 3.1 and Cor 3.2, p1702 visually checked https://doi.org/10.1137/120897432 ; author PDF https://people.kth.se/~johanh/paritycorr.pdf .
[2] FLMV JACM 2005 https://doi.org/10.1145/1101821.1101822 ; sufficient frontier also stated https://archive.dimacs.rutgers.edu/TechnicalReports/abstracts/2000/2000-06.html .
[3] Baker-Gill-Solovay https://doi.org/10.1137/0204037 .
[4] Aaronson-Wigderson https://www.math.ias.edu/~avi/PUBLICATIONS/MYPAPERS/SCOTT/algj.pdf (abstract reviewed).
[5] Beame-Kornerup https://doi.org/10.4230/LIPIcs.ICALP.2023.17 .
[6] Larsen, Higher Cell Probe Lower Bounds for Evaluating Polynomials https://www.cs.au.dk/~larsen/papers/poly_eval.pdf (search excerpt reviewed, model differs; no theorem imported).
