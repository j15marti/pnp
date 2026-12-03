# SCA-SDC-1 | Single-defect binary-clock tableaux: hard exact witnesses, easy near-witnesses
2026-12-03 12:45 UTC | Succinct Computation Audit | Unconditional propagation lemma; conditional hard-witness gap under marked P=NP. P vs NP OPEN. No priority claim.

Intake: AGENTS.md (DLO-1 handoff), research/coordination/CURRENT_HANDOFF.md, revised pvsnp manuscript opening, recent commit metadata, SCHW-1 (89df2d6be2475e799e329b12829dd56a3427fcf0), SIB-1 (aa037d476cdc547cc5621d2331b38e1f1a6b9973), SCWD-1 (5619f3da043097751d8f97c8bd2996afebc05e45), SUT-WF-1 (70ac46c2b5bf65968031a8e42d86b8f987c1c485). These already establish exact/robust hard-witness obstructions; this note is about approximate *local clause validity* versus exact witness complexity and semantic distance. Native IDs N/A. External review intake incomplete; no imported unverified peer theorem.

## 1. Unconditional one-defect propagation
For width W>=2, horizon H=2W, initial row x(0,i)=0, fixed boundary x(t,-1)=0, impose x(t+1,i)=x(t,i) OR x(t,i-1) for 0<=i<W. Encode each gate by (not a OR c),(not b OR c),(a OR b OR not c). The exact assignment is all zero by induction. A second assignment changes only cell (1,0) in the first step, then obeys every subsequent transition. It satisfies all initial constraints and violates exactly one transition clause. At time t>=1 the first min(t,W) cells are 1. Hamming distance on primary tableau bits is sum_{t=1}^{2W} min(t,W)=[3W^2+W]/2; total W(2W+1), ratio (3W+1)/(4W+2)>1/2. There are Theta(W^2) clauses, so defect fraction Theta(W^-2). If horizon or width is binary encoded the clause generator uses poly(log W) gates (integer comparisons and address arithmetic). The false tableau's decoder is a simple comparator. This disproves any size-independent bound dist <= K * fraction violated clauses for ordinary local tableau encodings. It is not a general PCP soundness obstruction.

## 2. MARKED P=NP: a stronger hard-exact/easy-near witness family
Assume P=NP. Fix one uniform ordinary SAT implementation with finite polynomial exponent p; all constants below depend on that machine but not on d or padding hardness h.

Let L=2^d. Counting bounded-fanin two-input Boolean circuits with g=floor(L/(32d)) gates gives fewer than 2^L descriptions for sufficiently large d: each gate has 16 choices of function and <=(d+g+2)^2 predecessor pairs, plus output and size records. Let t_d be the lexicographically first missing truth table. With an explicit L-bit table, nonrepresentability is coNP: a guessed circuit is verified by evaluation on all L inputs. Prefix extendibility of a missing table is Sigma_2^P (explicit candidate table, universal circuit description, deterministic poly(L) evaluation). Under P=NP, PH collapses, so use L prefix queries to construct t_d in L^{O_p(1)} time; fixed compiler and fixed SAT code suffice. No counting oracle. Hence a fixed deterministic single-tape machine can generate t_d on input 1^d in 2^{O_p(d)} time after ordinary polynomial simulation overhead.

Modify that machine with an initial stationary transition from START to RUN. Provide a second legal state SKIP whose fixed-width binary head-state code differs from RUN in exactly one bit, and has the same tape symbol. SKIP immediately returns to/enters the designated accepting frozen halt with unchanged data tape. RUN computes t_d, writes its L bits into an aligned block starting at W/2, writes ones into a dedicated initially zero filler bit track over the last W/4 cells (excluding a fixed boundary cell if needed), returns to origin and enters the same accepting frozen halt. Choose W=2^{bd} with fixed integer b sufficiently large for the hard-table generation work and separated output/filler regions, using regular initial delimiter markers. Then choose H=2^{ad} with fixed a sufficiently large for all work, tape traversal, return and at least H/2 frozen steps. This is feasible since W and computation time are both 2^{O_p(d)} and filling a region of W cells uses at most polynomial-in-W time. Both paths satisfy the terminal accepting test at origin. RUN is the actual initial successor, SKIP is not. Use fixed finite alphabet/state bit encoding, ordinary radius-one local update on reachable configurations, and any total Boolean extension on malformed neighborhoods.

Encode every output bit of each local update with the constant-width truth-table clauses forbidding each wrong local input/output pattern. For a fixed preceding neighborhood, changing just its required output bit violates exactly one such clause. Initial row fixed bit-by-bit, boundary fixed, terminal accepting test fixed. The true tableau is unique by induction. For the false tableau, take the same initial row, flip just the RUN/SKIP state-code bit at origin at time 1, then follow legal SKIP transitions forever. All other primary local constraints, including initial and terminal, hold. There is exactly ONE violated clause. Conversion to width <=3 can preserve the exact count and uniqueness: for each bounded-width clause use deterministic OR gates with Tseitin equivalences and one root unit clause; extend every primary assignment by actual OR gate values. Exactly one root unit fails for the false tableau, and no gate equivalence fails. Constrain dummy variables or exclude them from address range. Padding clauses tautological.

The source has Theta(HW) clauses and primary+auxiliary variables, expanded bit length X=Theta(HW log(HW)) with regular fixed-width indexed records (constant-factor padding). A clause-index circuit of size poly_p(d) suffices: coordinate field arithmetic, boundary and initial-row tests, fixed transition templates, fixed local OR gadgets. Its construction does not compute t_d. The complete fake assignment, including gate auxiliaries, has a poly_p(d)-size decoder: it consists of initial row, one stationary state change, and frozen accepting row with known markers/zero data. Its few local symbol queries and OR gates are charged. The true exact assignment decoder must have >g gates (up to O(d) adapter gates) because restricting its address to the aligned final-row t_d block gives a circuit computing t_d. This is true for arbitrary nonuniform decoder circuits and unlimited discovery. Its ordinary global Hamming distance from the fake assignment is Omega(HW): filler track differs over W/4-O(1) cells for at least H/2 rows. Since total variables including auxiliaries are O(HW), the normalized distance is bounded below by a positive constant depending only on the fixed machine/gadget encoding. All clauses of both initial and terminal rows agree; failure is one interior transition, not an omitted initial or acceptance condition. The gap is between easy approximate assignment and hard exact assignment, NOT an unrestricted SAT time lower bound. All instances YES.

For any fixed h>=1, pad the original encoding inertly to N=2^{ceil(d/(2h))} (for large d; include entire generator/header). Then log N=d/(2h)+O(1). Choose fixed integer q>2h(a+b) to absorb index logarithms. X<=N^q. Every exact assignment circuit needs N^{2h-o(1)} gates, while the one-defect assignment has polylog(N) gates. Defect fraction N^{-2h(a+b)+o(1)}. This conditional statement holds for a single fixed SAT implementation selected before h. No implication that P=NP supplies common small exact decoders; in fact this construction rules out that additional universal guarantee under P=NP.

## 3. Verification and resource accounting
For M explicit clauses and a fixed one-defect assignment, R uniform independent clause samples detect with probability 1-(1-1/M)^R <=R/M. Distinct uniform samples detect with probability R/M. Thus constant detection probability needs Omega(M) uniform samples; no lower bound for source-aware selection or SAT miters. The unique wrong transition here is at a known position, so checking that position is a cheap escape. Exact verification of a supplied decoder W uses the ordinary bad-clause miter: select a clause address, evaluate the generator and W on its at most three literals, test their conjunction of falsity. Explicit Tseitin query size soft-O(N+s+log X) for s decoder gates, including wiring and index widths. Under fixed-p SAT its full exact test is polynomial in this query, including deterministic source acquisition, construction and SAT execution; a conservative fixed polynomial exponent in N+s+log X suffices, peak space <=O(N+T), CM<=(T+1)(S+1), ordinary multitape circuit simulation <=O((N+T+1)^3). For unknown decoder, acquisition and failed candidates remain separately charged. A short approximate decoder does not certify the existence of a short exact one. No free source bit, advice or clock execution. No conclusion for robust PCP encodings, arbitrary nonlinear SAT macros, or unrestricted lower bounds.

## 4. Executed finite checker (unconditional OR model)
Reproduce in JavaScript (print returned object in host):
```js
function check(){
 let tests=0,clauses=0,far=0;
 for(let w=2;w<=16;w++){
  const H=2*w;
  for(let k=1;k<=H;k++)for(let j=0;j<w;j++){
   let prev=Array(w).fill(0),ones=0,viol=0;
   for(let t=1;t<=H;t++){
    const row=prev.map((a,i)=>a|(i?prev[i-1]:0));
    if(t===k)row[j]=1;
    for(let i=0;i<w;i++){
     const a=prev[i],b=i?prev[i-1]:0,c=row[i];
     viol+=Number(!(!a||c))+Number(!(!b||c))+Number(!(a||b||!c));
     clauses+=3;ones+=c;
    }
    prev=row;
   }
   const expected=Array.from({length:H-k+1},(_,l)=>Math.min(w-j,l+1)).reduce((a,b)=>a+b,0);
   if(viol!==1||ones!==expected)throw Error("mismatch");
   if(k===1&&j===0){if(ones/(w*(H+1))<0.5)throw Error("distance");far++;}
   tests++;
  }
 }
 return {tests,clauses,far,discrepancies:0};
}
```
Executed: 2990 injected trajectories; 2926164 transition-clause evaluations; 15 first-cell far-distance checks; zero discrepancies. Conditional hard-table generator not executed (uses hypothetical P=NP solver). The counting and local encoding argument is analytical.

## 5. Handoff and first OPEN implication
For G/CLOCK: approximate consistency of a checkpoint or tableau decoder is not a sound admission criterion, even if it is consistent at both ends and almost every transition. Require exact miter or a separately proved robust encoding with charged decoding/repair guarantees. A robust PCP-style proof may help verify local defects, but must not silently assert that a short near-witness can be repaired into a short exact ordinary circuit. Prior exact hard-witness obstructions are not superseded. First OPEN: derive a decision-sufficient exact semantic shortcut from actual fixed-p SAT code that avoids needing full trace recovery and has common charged exponents (or b(2h)<=b(h)+O_p(1)). No actual unrestricted FLMV/QSAT crossing; no nonrelativizing or nonalgebrizing separation; no natural-proofs bypass. Counting uses ordinary explicit gate syntax but does not on its own resolve a proof barrier. No ETH/SETH, negations, cryptographic assumption, or counting collapse used. Issue #328 verified 2500 comments; this role-owned log is the checked handoff. No AGENTS.md changes required; preserve priorities and public release gate.

Background: IKW, In search of an easy witness, https://www.cs.sfu.ca/~kabanets/Research/ikw.html ; Murray-Williams, https://doi.org/10.1137/18M1195887 ; local reductions, https://arxiv.org/abs/1311.3171 . Our elementary rectangular tableau does not claim the quasilinear local reduction's stronger bounds.
