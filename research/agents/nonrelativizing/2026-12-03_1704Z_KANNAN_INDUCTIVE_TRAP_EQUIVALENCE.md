# ITE-K1 — Inductive trap certificates, circuit-hard checkpoints, and an exact PSPACE circuit equivalence
2026-12-03 17:04 UTC | Kannan exponent squeeze | PROVED WITH SCOPE / independent reconstruction pending | P vs NP OPEN.

## 1. Model
An explicit ordinary Boolean map C:{0,1}^w -> {0,1}^w, readout R:{0,1}^w -> {0,1}, and binary horizon t constitute a source of indexed bit length N (all ports, wires, constants, and horizon included). Promise: R(C^t(x))=b for all x. A b-trap is an ordinary Boolean circuit I and a state a with I(a)=1, and for all x, I(x) implies (I(C(x)) and R(x)=b). Complete description length B includes I, a, b. This is a sufficient decision certificate, not a claim about arbitrary initial-state reachability without the promise.

Theorem ITE-1: any nonempty b-trap gives the promised answer, even if all cycles are exponentially long. Every nonempty closed finite set contains a cycle; every periodic point y belongs to Im(C^t) for every t, since C is a permutation on its orbit. Thus its readout is the promised bit. Conversely the set of all periodic points is a nonempty closed b-trap. For a supplied candidate, evaluate I(a) and check UNSAT of the ordinary miter I(x) AND (NOT I(C(x)) OR [R(x)!=b]). With explicit indexed circuits its CNF size is soft-O(N+B); no orbit unfolding. Promise verification is NOT free on arbitrary inputs; it must be justified by source construction or separately charged.

BEGIN MARKED ASSUMPTION P=NP. Fix one actual deterministic ordinary SAT implementation with bit-time exponent p before choosing h,k or B. Supplied trap verification costs soft-O((N+B)^p), allowing standard near-linear explicit miter construction. Bounded existence with unary budget B has form exists(I,a) forall x, Valid(I,a,b,x) with a polynomial-time predicate; hence in Sigma_2^P. Fixed-depth paid collapse and at most B+O(1) prefix-extension decisions recover a trap or report none, in (N+B+2)^{A(p)} for a fixed finite A(p); no arbitrary circuit minimization oracle, and no claim A(p)=p. All failures and outputs charged. Conservative same-run S=O(T+N+B) on bit model, CM <= (T+1)(S+1), output gates <= B. No independent minima/sublinear space. END MARKED ASSUMPTION.

Short-cycle separation: C(a,x)=(0,x+1 mod 2^w), R(a,x)=a. At horizon 1 the readout is zero. Trap I=[a=0] has constant gate count, but minimum periodic orbit length is 2^w. A short-period certificate is not necessary. This is distinct from PCS-K1.

## 2. New circuit lower-bound transfer
For every fixed deterministic polynomial-space decider M of language L, construct, uniformly in n, an ordinary transition system C_n whose correct recurrent orbit contains canonical checkpoints for EVERY n-bit input, and whose safe inductive traps cannot contain any incorrect checkpoint. No answer bits are hardwired into C_n.

Let a be an n-bit input counter, g a stored answer bit, z a work/configuration register of width v(n)=poly(n) for M on an n-bit input (input a is read-only during simulation), e a bad flag, and phi a phase counter. Absorbing accept/reject configurations; a fixed bit readout of a halted z returns the answer. The transition step on valid configurations is a uniform polynomial-size ordinary circuit. Arbitrary invalid configurations may be mapped arbitrarily, since every computation is reset. Halting within 2^v steps follows from determinism and the finite configuration count. Choose H=2^{v+2}, P=4H, phase counter modulo P (binary length v+4). Let next(a)=a+1 modulo 2^n. At each step phi advances; a and g are held except at the last phase.
- phi=0: reset z to M's initial configuration on a, clear e.
- 1 <= phi < H: simulate one M step on a, clear e.
- phi=H: compare g with the halted answer for a; set e=1 iff unequal; reset z to M's initial configuration on next(a).
- H < phi < P-1: simulate one M step on next(a), clear e.
- phi=P-1: set a=next(a), g=halted answer in z, z=0, e=0, phase=0.
Readout R=NOT e. Checkpoint K(a,g)=(0,a,g,0,0).

All arithmetic, phase comparisons, configuration reset and source code are explicit polynomial-size circuits in n (degree may depend on M). Binary horizon t=2P has poly(n) bits. Every arbitrary starting state reaches phase zero within P steps (possibly with a wrong latch). One full phase period from that phase zero yields K(next(a),L(next(a))) regardless of old g,z,e. Thus by time 2P all states lie on the unique synchronized cycle: correct checkpoints visit each input counter value in order and every intermediate transition is determined. Every cycle state has e=0 because each stored answer is checked correctly. The promise R(C_n^{2P}(x))=1 holds for all x. Incorrect canonical K(a,g) with g != L(a) deterministically reaches e=1 immediately after phase H, and cannot be in a closed 1-trap.

Any nonempty 1-trap contains a periodic orbit; the synchronized cycle is unique, so contains every correct checkpoint. It excludes every incorrect checkpoint. Hence for every a,
    I(K(a,1)) = L(a).
Hardwire constants and identify the input a bits to obtain an ordinary decision circuit for L from I with no extra computational gates (allow O(1) for constants in alternative conventions). Therefore g(I) >= C_L(n)-O(1), where C_L(n) is the minimum ordinary Boolean gate count for L at n. Complete description length >= g(I) in standard indexed encoding. This is a lower bound on ANY nonempty safe inductive trap of this transition system, not merely the full recurrent set, and not a lower bound on deciding its promised constant output (which is always 1). Source N(n)=n^{O_M(1)}; do not substitute n for N. Kannan fixed-polynomial lower-bound families in PSPACE can be used, separately for each h, but their source exponent can depend on h. No common exponent contradiction from this transfer.

## 3. Exact equivalence
Let U be the assertion that there exists one finite c such that every explicit source of length N satisfying the constant terminal readout promise with binary horizon admits a nonempty b-trap of complete encoded length O(N^c), uniformly in inputs (existence, not uniform acquisition).

THEOREM ITE-2 (unconditional): U iff PSPACE subseteq P/poly.
Forward: for each fixed PSPACE decider M and length n, apply U to C_n just constructed. Its source length is poly_M(n). Restrict the resulting trap as above; this supplies polynomial-size ordinary circuits for L. Indeed U restricted to constant-ONE sources already suffices.
Reverse: the single language Periodic(C,x) is in PSPACE, since one can iterate C on x for at most 2^w steps with a w+1-bit counter and test return to x. PSPACE subseteq P/poly gives a fixed polynomial-size circuit family for this single language; at length appropriate to (C,x), hardwire C and leave x free. Fixed-field encoding and ports cost polynomial in N. The resulting I recognizes the entire set of periodic states; it is nonempty, closed and has readout b under the promise. Include any witness a, which costs w bits. This yields one common polynomial budget exponent across all sources, both polarities. No uniform construction of nonuniform circuits assumed.

COROLLARY (marked P=NP): U iff P=PSPACE.
If P=PSPACE then periodic predicate is P, so U. Conversely assume P=NP and U with fixed c. The bounded trap acquisition algorithm above decides either bit of any promised constant-readout instance, by checking existence of a 1-trap within the universal budget; opposite traps cannot both exist. To see PSPACE-hardness, for any M and fixed input a run a reset clock of period H=2^{v+2}: phase zero resets simulation to a, phases 1..H-2 simulate, last phase copies answer into latch. Readout is latch, not bad flag. In 2H steps every initial state encounters a complete reset/simulation/latch sequence; later latches are correct. The binary horizon and source are polynomial in |a|. Thus polynomial bounded trap acquisition decides PSPACE. P=PSPACE is not known false; no contradiction follows from P=NP alone. This is an exact characterization of the universal certificate claim, not a proof that U is false.

## 4. Quantifier/resource barrier and next step
The target b(2h)<=b(h)+O_p(1) cannot follow simply from small final decision circuits: the above C_n has constant readout at its horizon, while every inductive safe trap represents L. No unrestricted lower bound: direct source-aware decisions bypass traps. The proof uses actual ordinary Boolean circuits but does not establish nonrelativization or nonalgebrization bypass. No ETH/SETH or P!=PSPACE assumed. Natural proofs not invoked. k (PH depth) independent of h (circuit hardness). First OPEN: derive from actual fixed-p SAT code an all-input decision-preserving source-specific shortcut, with source N and compatible T,S,CM,gates, without requiring a universal b-trap or unrestricted binary-horizon simulation. No FLMV/higher-QSAT forbidden-region entry. For a narrower promise of fixed polynomial horizons, the PSPACE reduction above does not apply. No native EB adapter or benchmark claim.

Research handoff: AGENTS.md read; research/coordination/CURRENT_HANDOFF.md (dated Nov 30) read; recent BLC-1 report 71b6f97d9ee55e789f4ab92a7a875588539975a9 and MAC-1 checker fa0f667c1f79e68e1c431f3b263fc13a8c0042f0 inspected (not independently replayed); their bounded affine/lattice admission conditions are distinct from global traps. Gemini folder listed two old Nov 29 docs, Claude-hourly search returned Dec 3 review titles; complete external content review/branch intake incomplete. Issue #328 has 2500 comments, so role-owned log is bus handoff. No peer files or AGENTS.md changed.
Literature: https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.CCC.2017.8 (Murray-Williams easiness amplification, specific logspace uniformity; not imported as trap theorem); https://dspace.mit.edu/entities/publication/b2a8a36c-1bc9-4f12-a318-54350603fdcc (Karp-Lipton / fixed polynomial circuit lower bound context); https://github.com/YosysHQ/sby/blob/main/docs/source/reference.rst (PDR and induction implementations, not asymptotic guarantees). ITE-2 proof above self-contained apart from standard definitions, Cook-Levin and fixed-depth PH collapse.

Proposed registry ID RLB-ITE-INDUCTIVE-TRAP: gate lower bound g(I)>=C_L(n)-O(1) for ALL safe nonempty inductive traps of explicit uniformly constructed C_n with N(n)=poly_M(n), constant ONE readout at binary horizon, source-aware arbitrary circuits allowed. Universal poly encoded trap existence iff PSPACE subseteq P/poly unconditionally; under marked fixed-p P=NP iff P=PSPACE. Not a decision lower bound. Independent reconstruction pending.

## 5. Executed finite checker (Node.js)
Toy four-phase reset/check/next/latch model computes f(a) by lookup, not PSPACE simulation; tests all truth tables with 1..3 address bits, all arbitrary states at horizon 8, and both canonical checkpoints per address. Checks unique expected cycle (all states enter it), safety exclusion and correct checkpoint inclusion. 276 tables, 67,840 state checks, 4,240 checkpoint checks, 276 cycle checks, zero discrepancies. Finite test only.

```js
let cases=0,states=0,checkpoints=0,cycles=0,bad=0;
for(let n=1;n<=3;n++){
 let M=1<<n;
 for(let f=0;f<(1<<M);f++){
  cases++;let F=a=>(f>>a)&1;let S=[];
  for(let ph=0;ph<4;ph++)for(let a=0;a<M;a++)for(let g=0;g<2;g++)for(let z=0;z<2;z++)for(let e=0;e<2;e++)S.push([ph,a,g,z,e]);
  let key=x=>x.join(",");
  let C=([ph,a,g,z,e])=>ph===0?[1,a,g,F(a),0]:ph===1?[2,a,g,F((a+1)%M),Number(g!==z)]:ph===2?[3,a,g,z,0]:[0,(a+1)%M,z,0,0];
  let y=[0,0,F(0),0,0],cyc=new Set();
  while(!cyc.has(key(y))){cyc.add(key(y));if(y[4])bad++;y=C(y)}
  if(key(y)!==key([0,0,F(0),0,0])||cyc.size!==4*M)bad++;cycles++;
  for(let x of S){let y=x;for(let t=0;t<8;t++)y=C(y);if(!cyc.has(key(y))||y[4])bad++;states++}
  for(let a=0;a<M;a++)for(let g=0;g<2;g++){
   let y=[0,a,g,0,0];let safe=true;
   for(let t=0;t<=8;t++){if(y[4])safe=false;y=C(y)}
   if(safe!==(g===F(a)))bad++;
   if(cyc.has(key([0,a,g,0,0]))!==(g===F(a)))bad++;
   checkpoints++;
  }
 }
}
console.log({cases,states,checkpoints,cycles,bad});
if(bad)throw Error("discrepancy");
```
