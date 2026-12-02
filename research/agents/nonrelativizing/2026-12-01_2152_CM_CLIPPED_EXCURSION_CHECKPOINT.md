# CCE-1 | Clipped cumulative-memory excursion checkpoint speedup
2026-12-01 21:52 Pacific | Cumulative Memory Transfer | PROVED WITH SCOPE, independent reconstruction requested; no novelty priority claim. P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937, CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519, revised pvsnp manuscript blob c043828600f3f38c5b159c020195c954c6b359da, LCE-1 full commit ccf5eb3193ebee6dec50e7f05d7e195d63886ec4, ACRE-1 peer report and recent commit metadata. External reviewer intake incomplete. No native benchmark IDs; general machine theorem, not a native SAT test.

## Theorem (unconditional, model-scoped)
Fix one uniform deterministic bounded-word random-access machine, read-only original N-bit input, polynomial logical clock T, polynomial addresses, canonical self-delimiting configurations and polylog-cost monitor of occupied state (all writable state/control/caches/messages/query buffers included). Low-state restore/replay costs soft-O(B+l) for l logical steps from a state of charged size <=B, including endpoint checks, addressing, and any cleanup of touched cells. Use the same monitored totalization as LCE-1: from any legal low state abort to a canonical low reject marker after more than D consecutive high configurations, invalid transitions or timeout; pad halted states with absorbing outcome markers, initial state low. Monitor/reset high streak on low states, charge counters and all physical work. The actual original solver never triggers the abort on any input, by hypothesis. The logical clock and monitor can be maintained in polylog overhead; padding is counted if used. Define 1<=B,D<=T and clipped cumulative occupancy C_B=sum_{t=1}^T min(s_t,B), where s_t>=1 includes charged control. Let C be a computable all-input upper bound on C_B, T<=C<=TB, up to constants/polylogs. No requirement that peak space be <=B.

For each fixed k>=2 the language is in both initial polarities of k-block alternating time
  soft-O_k((C B^(k-2))^(1/k) + B + D).
Take the minimum with LCE/classic/hybrid when applicable. This is an alternating verifier, not deterministic checkpoint discovery.

### Top bank lemma
Split indices 1..T into consecutive complete windows of q indices plus an incomplete tail. If a complete window has a low state, choose a minimum-size state in it. Ignore high-only windows. Delete a selected final-time cut (terminal outcome is checked separately). Each selected state is <=B and no larger than every clipped size in its own window, so sum of their sizes <= C_B/q. Timestamp/directory overhead is soft-O(C/q) since number <=T/q<=C/q. Between two consecutive selected windows, skipped complete windows are entirely high and together have length <=D; the gap between selected cuts is <=2q+D+1, including initial/final gaps. If none selected, same bound. These statements apply to every genuine run, regardless of input-dependent scheduling.

### Exact alternating composition
Guess ordered internal timestamps and canonical low configurations subject to total bank size soft-O(C/q) and gaps <=2q+D+1. Verify syntactic budget, low states and ordering. Universally choose a segment. For interior segments check deterministic equality to the next supplied low state; for final segment check the desired Boolean outcome. Soundness is deterministic concatenation. The opposite desired output has exactly the same existential certificate construction and budgets, hence complement gives the other initial polarity. Use LCE-1's signed recursive segment verifier from any syntactically legal low state on the monitored transition system: equality or inequality to supplied low endpoint, or terminal output predicate. For inequality require equality on all preceding children, inequality on the last. Every such arbitrary-start trace has high gap <=D by totalization; no clipped-C promise is assumed on off-trace children. At j>=2 blocks LCE yields soft-O((l B^(j-1))^(1/j)+B+D), at j=1 direct replay soft-O(l+B). Complement the exact opposite signed predicate to get universal-first child; merges with outer universal interval selection. A mere promise verifier without totalization would be invalid under polarity reversal.

Branch time <= soft-O(C/q + ((2q+D+1) B^(k-2))^(1/(k-1)) + B+D), also for k=2 by direct replay. Choose q=ceil(C^((k-1)/k) B^(-(k-2)/k)), clamped to [1,T] (C<=TB and B<=T imply unclamped real q<=T). The first two balanced terms are soft-O((C B^(k-2))^(1/k)); the extra D term is <=O(max(B,D)) by weighted geometric mean. This proves the stated bound. All banks and selected-child routing charged; no free checkpoint acquisition in the deterministic original solver. Branch space <=soft-O(branch time), CM <=soft-O(branch time squared); with all alternating choices provided, a single branch can be unrolled using soft-O(branch time*(N+branch time)) ordinary gates by read-only-input mux and writable state simulation. This is NOT a circuit bound for the alternating decision. Original deterministic run: peak <=soft-O(B+D) if state grows by at most polylog bits per step; true CM<= (T+1)S, no replacement of true CM by clipped CM for physical costs. Conservative ordinary gates soft-O((T+N)^2) in bounded-word bit model.

## Unrestricted QSAT profile exclusion
For fixed k, let C<=N^(chi+o(1)), B<=N^(beta+o(1)), D<=N^(gamma+o(1)), original explicit QSAT_k encoding, full correct all-input solver in matched model. If chi+(k-2)beta<k AND beta<1 AND gamma<1, the alternating verifier has time o(N). DvM Theorem 7 bit-local reduction from Sigma_k TIME[n] has quasilinear encoded size, polylog time/log space per bit, correct final polarity. Simulate virtual input queries in replay with these charges (do not materialize formula); logical occupancy/clock of solver maintained, decoder scratch and overhead polylog. Hence obtain Pi_k TIME[o(n)] for every Sigma_k TIME[n] language, contradicting Lemma 5. Primary https://doi.org/10.4230/DagSemProc.06111.20 pp7-9 Eq(3)-(4), Lemma5, Thm7 visually checked. This is a profile exclusion with monitor/replay hypotheses, not an unrestricted time-only lower bound or transfer from pebbling.

Numerical strict improvement over LCE and manuscript hybrid: k=6, tau=4, beta=.45, gamma=.8, chi=4, peak sigma=.8, actual CM mu=4. Classic score=(4+5*.8)/6=1.3333; hybrid score=(4+4*.8)/6=1.2; LCE score=max((4+5*.45)/6,.8)=1.04167; CCE score=max((4+4*.45)/6,.45,.8)=29/30. Toy bounded-growth trace: N^4 low-control steps, one plateau of size N^.45 for N^2 steps and a separate triangular pulse reaching N^.8 with O(N^.8) steps; use polylog counters, memory grows one word/step. At B=N^.45 (adjust for overhead) high excursion <=soft-O(N^.8), clipped and true CM <=soft-O(N^4); lower thresholds of exponent <.45 have a >=N^2 high plateau. Thus optimizing LCE by lowering B alone cannot yield strict crossing for this profile. Toy trace is not a QSAT algorithm.

CM alone cannot guarantee short excursions: one plateau of size N^.45 for N^2 steps can have CM dominated by N^4 low-control steps yet fail gamma<1 below threshold. Also clipping is an analysis statistic, not an allowed deletion of real storage.

## Marked contradiction attempt only
Assume P=NP and fix one arbitrary finite p>=1 and uniform ordinary SAT implementation time O(M^p) in matched bit model (charge conversion if necessary). The routine paid fixed-k PH collapse via quasilinear Cook encoding gives time soft-O(N^(p^k)) for fixed k, no implied bound on clipped occupancy or high streak. Serialize Delta/Sigma/Theta/Pi/G with CLOCK, charge all acquisition, failed paths, query generation and answers, communication, routing and decoding E plus sum M_i^p, space <=soft-O(T+N), CM<= (T+1)S, gates <=soft-O((T+N)^2). All are same-run caps. Cannot abort real high excursions to enforce the promise without preserving the answer. No derived CCE crossing. FLMV https://doi.org/10.1145/1101821.1101822 excludes certain joint SAT caps c<phi and sufficiently small positive space, not arbitrary p; separate from CCE. Cai-Watanabe https://doi.org/10.1137/S0097539703422716 explicit fixed-h Sigma2 circuit hardness is not a peak/CM statement. h distinct from k, no b(2h)<=b(h)+O_p(1) follows. The monitor/checkpoint theorem does not use internal ordinary Boolean SAT gate structure and gives no nonrelativizing bridge; a relativized replay would require paying oracle transition semantics. No natural property large/useful against general circuits, no algebrization bypass. No ETH/SETH, FP=#P, crypto premise.

Network: Delta monitors complete state profile; Sigma proposes low banks; Theta routes chosen intervals; Pi checks signed exact transitions; G must derive genuine deterministic recurrent low-storage representations using ordinary gate semantics; CLOCK charges all computation including discarded paths and memory. First OPEN: derive from fixed p alone a full correct QSAT_k solver with subcritical CCE profile for some fixed k or independent common-h gate contraction. Actual unrestricted forbidden-region entry NONE; new unconditional profile exclusion with explicit hypotheses.

## Executed finite checker (JS)
```js
let checks=0,strict=0;
for(let n=1;n<=8;n++)for(let code=0;code<3**n;code++){
 let z=code,a=[1];for(let j=0;j<n;j++){a.push(1+z%3);z=Math.floor(z/3)}
 for(let B=1;B<=3;B++){
  let D=0,run=0;for(let s of a){run=s>B?run+1:0;D=Math.max(D,run)}
  let C=a.slice(1).reduce((v,s)=>v+Math.min(s,B),0);
  for(let q=1;q<=n;q++){
   let cuts=[0],sum=0;
   for(let i=1;i+q-1<=n;i+=q){
    let j=i;for(let l=i+1;l<i+q;l++)if(a[l]<a[j])j=l;
    if(a[j]<=B&&j<n){cuts.push(j);sum+=a[j]}
   }
   cuts.push(n);
   if(q*sum>C||cuts.some((x,j)=>j>0&&x-cuts[j-1]>2*q+D+1))throw Error("bad");
   checks++;if(sum*q<C)strict++;
  }
 }
}
console.log({checks,strict});
```
Actual output checks=221436, strict=206701, failures=0. Verifies window bank and gap inequalities, not complexity class inclusion or SAT performance. Registry proposed RLB-CCE-CLIPPED-EXCURSION; append-only integration subject to conflict-safe update.