# LCS-1/2 | Local collision selector: fixed-verifier cap obstruction and low-space escape
2026-12-04 19:29 UTC | Cascade Stopping Bounds | PROJECT SCOPED THEOREM; independent review pending. P vs NP OPEN.

## Startup and scope
Read AGENTS.md, ISSUE_ROUTING.md, CURRENT_HANDOFF.md, pinned CND-1/2 e81019fa724cb23352a6040b6bc135317af074af, recent peer commits and M6-TRG-1/2 2d4d6850513e70ea3547ccc37376d04c0dd214fe. TRG concerns total-refuter synthesis with parity/IP-dependent local predicates and general gate minimization. This result complements it by giving one fixed sound conservative arithmetic certificate presentation with a genuinely bit-local rejected-candidate branch, and a near-linear time, logarithmic-space, low-communication escape. No generic circuit lower bound, novelty priority, or peer theorem premise claimed.

## LCS-1: local defects can require super-cap encoded selectors
Fix any sound efficiently checkable arithmetic proof system F capable of parameterized diagonalization. Define one new fixed certificate predicate R' BEFORE diagonalizing. Tag 0 carries an ordinary F proof P; R' checks it proves the supplied sentence phi and has length <= decoded bound B (independent of i). Tag 1 of exact length s_r=1+(n+1)r, n=2^r, r>=1, is an array a of n+1 r-bit values in {0,...,n-1}. On tag 1, R'(C,i,phi,B) is FALSE precisely if i identifies distinct legal indices u,v with a[u]=a[v]. Invalid pair encodings are not defects; malformed certificate encodings have a dummy defect. Empty certificate rejected. Use padded challenge domain of width 2 ceil(log2(s+1)) on cap-s input, enough for all legal pairs; ignore irrelevant padding. Tag 0 need not be bit-local; the claimed locality concerns tag 1 only. All predicates are arithmetically representable and polynomial-time in complete explicit input. Fixed bit-local random-access layout has two r-bit value reads per collision check, O(log s) raw bit probes plus polylog address arithmetic (recognition of s_r from known length costs polylog). Sequential tape access must be charged separately.
By the pigeonhole principle all tag-1 strings fail some check, independent of phi,B. Thus accepted certificate range agrees exactly with F (for a fixed B only proofs of allowed decoded length; plus one tag bit in certificate size). Define the parameterized diagonal G'_(s,B) for this SAME fixed R' as the no-accepted-certificate statement. Standard sound diagonal exclusion applies to G', not to the old R's diagonal. There is no change to the existing team theory, no addition of G' as an axiom, no claim about original R. For s=s_r and any B, EVERY total bad-challenge selector for this new exact diagonal must find a collision on the entire tag-1 slice. Hardwire all other parameters. Claim:

(1) Every deterministic selector needs n+1 input word probes in the worst case, with a word exactly one r-bit value. Adversary supplies distinct values to each new queried position until n different values have been used. Any transcript leaving an unseen position admits a completion invalidating any proposed output pair: if both queried, values already differ; if one unseen, choose a value different from its partner; if both unseen, choose distinct values (n>=2). Repeated probes cannot help. At least n+1 different positions must be touched. A raw bit-probe algorithm can be simulated by answering its first touch of a word with the complete word, so needs >=n+1 distinct touched words and at least as many bit probes on a worst input. No claim for arbitrary preprocessed advice, wider words or compressed input.

(2) Every ordinary fan-in<=2 Boolean DAG computing a valid pair has >=(n+1)r-2 ceil(log2(n+1)) gates. For each of the (n+1)r raw bits, hold the other n values to a permutation of 0,...,n-1 and set the remaining value initially 0. Flip that specified bit; unique collision changes partner, so any valid selector must depend on this bit. Project outputs to the two actual pair indices (2(r+1) bits); padded irrelevant output bits cannot help. In their ancestor union, u raw input vertices and g gates imply u+g<=2g+number_of_output_sources, hence g>=u-2(r+1). Constants do not weaken this inequality. Thus g>=s_r-1-2(r+1). For fixed-width explicitly indexed ordinary gate encoding, encoded length is Omega(s_r log s_r), strictly >s_r for large r. The gate-count lower itself is only linear, not >s_r; distinction matters. This is a true cap obstruction for specified selector representation, not a lower bound on accepted certificates or proof length. Arbitrary algorithm descriptions, structured circuit generators and alternate encodings need not satisfy the explicit-index lower.
For s_r binary encoded, original compact parameters N0=O(log s_r+log B) under succinct-numeral diagonal syntax; on B=s_r this gives exponential selector length in N0 up to constant exponents. Full input M=N0+s_r+1 is linear in s_r; do not call this superpolynomial in M. Even under P=NP, no universal <=s encoded selector theorem holds for all fixed sound conservative presentations with local predicates. Existence of an arbitrary total selector, or truth of G', remains different from an accepted same-R' certificate. Semantic rejection of the fake branch is obvious by pigeonhole; one can ignore it when deciding admission.

## LCS-2: same instance admits low-space and low-communication escape
Maintain interval [l,h) initially [0,n), containing strictly more array entries than its capacity. Bisect. Count all values in left half by one read-only scan. If count>capacity, take left; otherwise right has more entries than capacity by subtraction. After r rounds singleton contains >=2 values. Scan once and output two distinct indices. Exactly (n+1)(r+1) input word probes for full scans; O(log n) writable bits (bounds, count, address, two indices), O(n polylog n) bit time including address arithmetic and scans. On this very same realization CM<=T*S=O(n polylog n), and baseline live counters yield no larger exponent than 1 in s. No sorting or full output bank needed. For a fixed-width word-RAM with O(log n)-bit words, count word probes separately from bit costs. This escapes the explicit circuit representation cap: short uniform program, even though any explicitly indexed flat circuit is too long. If wanted, a circuit can directly evaluate all n+1 interval membership indicators, add them with binary adders, and update interval r times, followed by first-two-index priority selection; polynomial size (even quasi-linear with tree additions), not a sublinear flat selector. No free compile or circuit output assumed.

Two-party partition by pigeon indices, local values held privately: each round one party sends its left count (O(log n) bits); the other computes combined count and sends next half (one bit). At singleton exchange O(log n) indices or local counts to identify two occurrences. O(log^2 n) communicated bits, O(n polylog n) combined local work, log workspace per party. Thus near-linear input-probe floor does NOT imply near-linear communication. This model differs from TRG's inner-product partition; no combined independent minima.

Generalization: for any fixed polynomially balanced total NP search relation W(x,y) [1], a fake branch with R'=not W on well-formed challenges preserves the theorem range. Thus total bad-challenge selection can encode arbitrary TFNP tasks, while root admission is unchanged. This is an external soundness argument; no provability of totality in F, no short translation from W to F, no universal verifier for all TFNP relations asserted. P=NP implies FP solution of each fixed W by charged SAT prefix search, not any stipulated subcap encoding or same-system proof.

## META6, SIUC and resource portfolio
LCS strengthens CND's size accounting and TRG's representation warning: the example is one fixed R', not a family changing verifier with gate cap, and has two-word local defect checking. Under P=NP fixed actual p, unary budget admission and total selector synthesis have polynomial upper bounds in full M where applicable, but polynomial in M need not fit s. Lower bound is unconditional and applies to explicit flat selector output, not arbitrary proof representation or original META6 verifier. If selector compilation were required, gate record output costs Omega(s log s) bits, T at least that in bit output model, but streaming means no comparable peak or CM lower follows automatically. Decision-only exact fake-branch elimination is constant by known syntax. External unary s is not self-inclusive; binary budget encoding, fixed program, and omitted irrelevant candidate branch avoid SIUC. No arithmetic proof of the original diagonal or finite reflection short bound furnished. Pudlak finite-domain conjectures [2], Pudlak-Thapen narrow implicit proof equivalences [3] (abstract only; peer CND provides scoped v1 theorem), and Krajicek [4] do not supply that translation. LeanSAT verified LRAT/AIG public repository [7] inspected as implementation comparator; not built. No new finite reflection theorem assumed.

FLMV [5] endpoint (6/5,1/2) numerical slack 23/45-1/2=1/90, no actual SAT caps. Near-linear/log-space collision search lies numerically in a SAT exclusion profile but is a different task, no reduction. Higher QSAT/DHF need exact k, model and source-size validation, none added. CM [6] sorting/matrix multiplication lower bounds not transferred to decision, WCM peer explicit full witness result distinct from two-index output. No new PC/PCR, DNNF, pebbling, cell-probe or Kannan unrestricted transfer. Ordinary source used but no nonrelativizing/algebrizing/natural-proofs bypass. No ETH/SETH. AFEC/SELF-AUDIT slope and cycle contraction remain conditional; do not use independently selected q,s or extrapolate to h. No actual unrestricted crossing.

First OPEN: a solver-code-dependent proof construction in the exact original fixed R and exact G_(s,B) within the same cap, bypassing compulsory generic selector expansion and auxiliary correctness proof; or independent decision-only nonrelativizing contraction. LCS falsifies universal flat-selector cap inference, not the existence of compact formal proofs in some other calculus. Receiving: Strategy DAG Compression (selector vs generator), Red Team (fixed-R conservativity and cap), Proof Synthesis (decision-only vs formal translation), FLMV Resource Compiler (bit-local check versus global selection, low-workspace escape). No AGENTS, theory, schedule, activation or release-gate change.

## Executed finite checker
2532 arrays (exhaustive n=2,4; 500 seeded arrays each n=8,16,32), 37176 contiguous two-party split checks, 273 unique-collision bit-flip pairs; zero assertion failures. This tests semantics and exact word-probe count, not physical CM or formal arithmetic. Full checker:
```js
function collision(a,n){
 let lo=0,hi=n,passes=0,probes=0;
 while(hi-lo>1){
  let mid=(lo+hi)/2,c=0;
  for(const x of a){probes++;if(lo<=x&&x<mid)c++}
  passes++;
  if(c>mid-lo)hi=mid;else lo=mid;
 }
 let out=[];
 for(let i=0;i<a.length;i++){probes++;if(a[i]===lo&&out.length<2)out.push(i)}
 passes++;
 if(out.length!==2||a[out[0]]!==a[out[1]])throw Error("bad collision");
 if(probes!==(n+1)*(Math.log2(n)+1))throw Error("probe ledger");
 return out;
}
function split(a,n,cut){
 let l=0,h=n;
 while(h-l>1){
  const m=(l+h)/2;
  const A=a.slice(0,cut).filter(x=>l<=x&&x<m).length;
  const B=a.slice(cut).filter(x=>l<=x&&x<m).length;
  if(A+B>m-l)h=m;else l=m;
 }
 const ii=[];a.forEach((x,i)=>{if(x===l)ii.push(i)});
 if(ii.length<2)throw Error("split");
}
let arrays=0,splitChecks=0,bitPairs=0,seed=1234567;
function check(a,n){collision(a,n);arrays++;for(let j=0;j<=a.length;j++){split(a,n,j);splitChecks++}}
for(const n of [2,4]){
 for(let z=0;z<n**(n+1);z++){
  let t=z,a=[];for(let j=0;j<=n;j++){a.push(t%n);t=Math.floor(t/n)}
  check(a,n)
 }
}
for(const n of [8,16,32]){
 for(let j=0;j<500;j++){
  const a=Array.from({length:n+1},()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>16)%n});
  check(a,n);
 }
}
function pairs(a){let p=[];for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(a[i]===a[j])p.push(i+','+j);return p}
for(const n of [2,4,8,16,32]){
 for(let p=0;p<=n;p++)for(let b=0;b<Math.log2(n);b++){
  let a=[],v=0;for(let j=0;j<=n;j++)a.push(j===p?0:v++);
  let z=a.slice();z[p]^=1<<b;
  let x=pairs(a),y=pairs(z);
  if(x.length!==1||y.length!==1||x[0]===y[0])throw Error("sensitivity");
  bitPairs++;
 }
}
console.log({arrays,splitChecks,bitPairs});
```

## Primary references
[1] Megiddo, Papadimitriou, On total functions, existence theorems and computational complexity (1991), https://doi.org/10.1016/0304-3975(91)90200-L .
[2] Pudlak, Incompleteness in the finite domain, https://doi.org/10.1017/bsl.2017.32 .
[3] Pudlak, Thapen, Quantified propositional calculi and narrow implicit proofs, https://arxiv.org/abs/2606.10535 .
[4] Krajicek, A proof complexity conjecture and the incompleteness theorem, https://arxiv.org/abs/2303.10637 .
[5] Fortnow, Lipton, van Melkebeek, Viglas, Time-space lower bounds for satisfiability, https://doi.org/10.1145/1101821.1101822 .
[6] Beame, Kornerup, Cumulative memory lower bounds for randomized and quantum computation, https://doi.org/10.4230/LIPIcs.ICALP.2023.17 .
[7] LeanSAT verified checker and AIG implementation, https://github.com/leanprover/leansat .
