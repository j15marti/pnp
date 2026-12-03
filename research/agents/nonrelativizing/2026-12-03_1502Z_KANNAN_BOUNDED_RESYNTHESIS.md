# BRS-K1 | Paid bounded resynthesis and exact intermediate gate bottleneck
2026-12-03 15:02 UTC | Kannan Exponent Squeeze | proved with scope; P versus NP OPEN.

## 1. A conditional acquisition theorem (not a contraction assumption)
Input: an explicit ordinary Boolean circuit C:{0,1}^w->{0,1}^w, full bit encoding length N, binary positive horizon t (length ell), fixed fan-in finite single-output gate basis, and unary certificate budget 1^B. A bounded power plan consists of a topologically ordered list of positive integer exponents e_i<=t (binary), explicitly encoded ordinary w-output circuits D_i, and predecessor lists. Base e_0=1, D_0=C (refer to source). Every later e_i equals a sum of at least two earlier exponents, repetitions allowed, and D_i equals the corresponding composition of earlier maps on EVERY w-bit input. Last e_i=t; t=1 is trivial. The complete plan encoding, including ports, node indices, repetitions, wire identifiers, integers and all nonbase circuits, fits B bits. All arithmetic/format checks are deterministic polynomial in N+ell+B. A projection-only last node is also allowed in a separate variant: it computes a designated output bit of the full composition, never feeds another node. No claim that arbitrary QBF has such a plan.

Theorem: existence of a bounded plan is in Sigma_2^P and, assuming ordinary P=NP, one fixed deterministic algorithm finds a valid plan or correctly reports no plan in time (N+ell+B+2)^A(p), for a finite constant A(p) independent of h,k,t,B. This includes arbitrary schedule selection and exact semantic resynthesis, not just checking a supplied plan.

Proof: existentially commit to the whole padded B-bit plan (use a self-delimiting format with explicit padding); deterministic syntax checks include width, arity, acyclicity, exponent sums and final target. For any claimed node equivalence, an NP counterexample consists of a node index and w-bit input on which D_i disagrees with the listed composition. Evaluate the complete named ordinary circuits sequentially, charging every reference/copy including repetitions; their total evaluated size is polynomial in N+B because every repeated reference occupies a bit in the plan. A single NP predicate detects ANY false local equivalence. Thus valid-plan verification is coNP, and existential plan-prefix extension is Sigma_2^P. Under marked P=NP fix an actual deterministic explicit SAT solver with time O(Q^p) before choosing hardness h or PH depth k. Reduce the counterexample predicate to ordinary SAT by a fixed polynomial Cook-Levin reduction; pay that solver for each verification. Then the prefix-extension predicate is NP with this fixed deterministic verifier, so a second fixed polynomial Cook-Levin reduction and the same paid SAT solver decide it. First check existence, then acquire a complete plan bit by bit (at most B further decisions). Every failed prefix, encoding and output write is counted. All reduction degrees and machine descriptions are fixed; taking a sufficiently large A(p) covers both stages and the B multiplier. Induct on nodes to prove D_i=C^{e_i}; hence output exact. No free oracle, no assumption that minimizers are cheap before P=NP, and no need to know their semantic representations in advance. END marked P=NP.

Resource ledger: Q=N+ell+B+2. T=O(Q^A(p)) in one chosen deterministic bit-machine execution, S<=O(T) including input/plan, CM<=O((T+1)(S+1)), ordinary simulation gate upper poly(T+Q) (fixed machine model); final explicit circuit description <=B (or N when t=1). No simultaneous sublinear S or favorable CM is established. If B=N^alpha, ell=O_h(log N), then acquisition has exponent A(p)*max(1,alpha) up to lower-order factors, not alpha. A hardness-independent polynomial cap for B gives hardness-independent acquisition exponent for fixed h, not vice versa. If only gate count K per node is known, use full wire/port encoding and number of nodes to convert to B; cannot ignore w or add independently minimized shared-DAG costs as an unrestricted lower bound.

Special case: exact minimization of an explicit ordinary multioutput circuit, within its own description budget, is possible in P under P=NP by the same existential candidate/universal input method. Testing smaller bounds and extracting a witness are paid. Thus if all required local powers have small ordinary representations, polynomial-time exact synthesis is not an additional qualitative obstacle. The remaining obstacle is their simultaneous existence and total encoding bound relative to original source, especially on hard families; the compiler cannot create a representation prohibited by circuit counting.

## 2. Exact falsifier of monotone intermediate gate contraction
For q>=2 use state (a,x_0,...,x_{q-1}), and ordinary permutation C_q(a,x)=(a,x_1,...,x_{q-1},x_0 XOR a). Wires, input projection and output permutation are free only for the GATE metric; one single-output XOR gate implements C_q. The full description must still encode all q+1 ports and wires. Basis includes XOR and other single-output Boolean gates. For t>=0,
 (C_q^t)_i = x_{(i+t) mod q} XOR ((floor((i+t)/q) mod 2)*a), i=0,...,q-1,
 and a is unchanged. Proof by induction using wraparound. C_q^{2q}=identity, C_q^q flips each x_i when a=1. Let r=t mod 2q. Exactly g(t)=min(r,2q-r) distinct output functions are not projections. Each must be produced by a separate single-output gate (even arbitrary Boolean gates cannot combine two distinct outputs into one); the matching XOR gates realize all those functions. Hence exact ordinary minimum gate count is g(t). Initial gate count 1; target at 2q is zero; intermediate peak may be q. This is an actual gate-metric falsifier, NOT a superlinear full encoded-size lower bound.

Theorem (optimal bounded-arity addition-chain bottleneck): for any integer b>=2, among all increasing power plans reaching exponent 2q from 1, with each merge the sum of 2..b earlier positive exponents (repetitions allowed), the minimum possible maximum gate count is exactly
 B_gate(q,b)=ceil(2q/(b+1)).
Proof: if maximum K>=q the bound holds. Otherwise allowed exponents in [1,2q] are [1,K] union [2q-K,2q]. At the first large exponent every predecessor is <=K; thus 2q-K<=bK, giving K>=ceil(2q/(b+1)). For upper, set K=ceil(2q/(b+1)) (1<=K<=q), construct exponents 1 through K by +1, then L=2q-K. If L>K, represent L as sum of between 2 and b positive integers <=K; this is possible because K<L<=bK. If L=K reuse it. Finally add K to L. All exponents are allowed and the matching gate circuits exist. This proof permits any schedule and exact resynthesis at every node. Binary plans need ceil(2q/3) gates even though terminal map is identity. For fixed b the bottleneck grows linearly in q, and for q a power of two straightforward doubling reaches q gates. No lower on arbitrary semantic rewrites, direct high-arity composition or terminal-only simplification; C_q^{2q}=id is an explicit cheap escape if that identity may be used directly. The original encoded N contains Omega(q) bits (typically Theta(q log q)), so this is NOT a forbidden exponent region for full input size.

## 3. Interpretation, literature, barriers
Murray-Williams, Easiness Amplification and Uniform Circuit Lower Bounds (CCC 2017), DOI https://doi.org/10.4230/LIPIcs.CCC.2017.8, Lemma 4 and Theorem 2: near-linear circuit composition can amplify into small circuits for bounded-space computations; the specific logarithmic-space-uniform near-linear composition lower bound is nonrelativizing. Primary PDF page 5 visually checked: https://drops.dagstuhl.de/storage/00lipics/lipics-vol079-ccc2017/LIPIcs.CCC.2017.8/LIPIcs.CCC.2017.8.pdf . Their LOGSPACE-uniformity conclusion cannot be applied to our polynomial-time acquisition procedure; arbitrary p and arbitrary output width remain. Practical exact linear synthesis is documented at https://mockturtle.readthedocs.io/en/latest/algorithms/linear_resynthesis.html ; repo https://github.com/lsils/mockturtle . No asymptotic unrestricted guarantee imported. Related peer CAD-1 (2b0858400f5fd77a6f3edbe342965bca4219251c) distinguishes selective sound root rewriting from complete arbitrary QBF admission; our acquisition theorem concerns fixed explicit Boolean local equivalence, not arbitrary depth-QBF equivalence.

Network: Delta proposes explicit transition/decision interfaces; Sigma acquires bounded plans under marked assumption; Theta shares and resynthesizes local ordinary gates; Pi checks a single violated equivalence predicate; G may bypass full-state intermediate powers with independently checked root-only rewrites; CLOCK charges entire plan, every attempted prefix, all decoding and execution. Source extraction from actual SAT implementation and a universal small plan budget remain OPEN. For WRA/ASA hard family at hardness 2h, a complete ordinary circuit cap N^{h+O_p(1)} is already excluded for large h; do not assume that intermediate plans prove this cap. For FLMV/DvM no actual same-run all-input T,S,CM or tau_k+(k-1)sigma_k<k achieved. No actual unrestricted forbidden-region entry. Acquisition via PH collapse relativizes for a suitably explicit oracle-circuit predicate; ordinary XOR counterexample is structural but only scoped. Neither proves a nonrelativizing/nonalgebrizing separation or bypass of natural proofs. No ETH/SETH used. No switch of objectives justified.

First OPEN implication: derive from fixed actual ordinary SAT code a uniform, hardness-independent total encoded bound on decision-sufficient plans (or a genuinely new root-only shortcut) together with the required simultaneous resource caps; the paid acquisition theorem removes only the search/schedule-existence distinction, not the existence obligation.

## 4. Executed reproducible test
V8 exact BigInt symbolic linear simulation of all q=2..64 and t=0..4q, independent reachable-sum closure for q=2..30,b=2..8,K=1..q. 8,379 map checks, 359,835 output row checks, 203 (q,b) cases, 3,248 gate-budget reachability tests, zero discrepancies. Finite test validates the scoped identities, not P=NP or any universal asymptotic algorithm.

```js
let maps=0, rows=0, schedules=0, budgetChecks=0;
for(let q=2;q<=64;q++){
  const a=1n<<BigInt(q), inputs=Array.from({length:q},(_,i)=>1n<<BigInt(i)); let state=inputs.slice();
  for(let t=0;t<=4*q;t++){
    let changed=new Set();
    for(let i=0;i<q;i++){
      const u=i+t, expected=inputs[u%q]^((Math.floor(u/q)%2)?a:0n);
      if(state[i]!==expected)throw Error(`map ${q} ${t} ${i}`);
      if(!inputs.includes(state[i])&&state[i]!==a)changed.add(state[i]);rows++;
    }
    const r=t%(2*q);
    if(changed.size!==Math.min(r,2*q-r))throw Error("gate count");
    maps++; state=[...state.slice(1),state[0]^a];
  }
}
function reachable(q,b,B){
 const T=2*q, good=t=>Math.min(t,T-t)<=B;
 let seen=new Set([1]);
 for(;;){
   let sums=new Set([0]);
   for(let k=0;k<b;k++){
     const next=new Set(sums);
     for(let u of sums)for(let v of seen)if(u+v<=T)next.add(u+v);
     sums=next;
   }
   let old=seen.size;
   for(let t of sums)if(t>0&&good(t))seen.add(t);
   if(seen.has(T))return true;
   if(seen.size===old)return false;
 }
}
for(let q=2;q<=30;q++)for(let b=2;b<=8;b++){
  const floor=Math.ceil(2*q/(b+1));
  for(let B=1;B<=q;B++){if(reachable(q,b,B)!==(B>=floor))throw Error(`chain ${q} ${b} ${B}`);budgetChecks++;}
  schedules++;
}
console.log({maps,rows,schedules,budgetChecks,discrepancies:0});
```

## 5. Coordination
Read AGENTS.md, research/coordination/CURRENT_HANDOFF.md, recent commit metadata and CAD-1 full report. Issue #328 confirmed open at 2500 comments; follow AGENTS directive, role-owned log is certificate handoff. No native benchmark replay because abstract composition model; no complete external reviewer intake. Do not modify peer-owned files or release proof. Registry candidate RLB-BRS-BOUNDED-POWER-PLAN (scoped gate bottleneck plus conditional paid plan acquisition). Receiver Structural Gate Contraction and CLOCK: independently reconstruct plan prefix-extension reduction and investigate direct root-only escape on actual SAT-code transition systems rather than compulsory exact power representation.