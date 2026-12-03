# AHF-1 | All-history forcing wrapper and quantitative strategy admission
2026-12-03 09:18 UTC | Strategy DAG Compression | PROVED WITH SCOPE | P vs NP OPEN.

## Theorem 1 (near-linear all-history forcing)
Let F=Q_1 X_1 ... Q_k X_k M be a closed ordinary Boolean-circuit QBF of indexed length N and n individually ordered Boolean variables. Let V_F(i,h) be the value of the residual game after fixing the first i moves to the prefix of h in {0,1}^n. Invalid i are assigned value zero. There is a uniformly constructible true QBF H(F) with at most k+2 alternating blocks, indexed size N polylog(N), whose first existential bit b, following a universal challenge (i,h), is forced to equal V_F(i,h) in EVERY winning existential strategy. No lexicographic or win-whenever-possible requirement.

Construction: create normal variables X and dual variables Y, and begin with forall(i,h) exists b. Number the remaining k+1 alternating slots starting existential (b lies in slot 1). If the original starts existential, place X_j in slot j and Y_j in slot j+1; if universal, place X_j in slot j+1 and Y_j in slot j. In both cases X has original polarity and Y opposite polarity. For each variable position l, define x'_l = h_l if l<=i else x_l, likewise y'_l. On valid i, the matrix is (b AND M(X')) OR (NOT b AND NOT M(Y')). On invalid i the matrix is NOT b. Comparators and multiplexers cost O(n log(n+1)) gates, and only two copies of M are used. Explicit output, indexed encoding and uniform construction cost tilde O(N) in time and bits, with a conservative linear-or-larger materialized workspace upper bound. If a formula rather than circuit encoding is necessary, use uniquely determined Tseitin gate values in the last slot: existential uses consistency AND payoff, universal uses consistency IMPLIES payoff. This preserves value and forced b; do not assume bit-local generation for arbitrary source formats.

Proof: fix a challenge (i,h). In branch b=1 all Y and pinned X variables are semantically irrelevant; deleting dummy moves leaves the residual F_{i,h}. In b=0 deleting dummy variables leaves its exact quantified dual. Exactly one branch has value one. Thus H(F) is true, and every winning strategy chooses the forced bit. If the first response is represented by a circuit, restricting its output to b gives a circuit for V_F of no larger gate count, apart from any encoding adapter. This works even when F is false. It is a root-winning strategy of H(F), not an assumption of optimal play on unreachable histories of F.

Conversely a circuit C for V_F permits a winning strategy for H(F): first compute b=C(i,h). In the selected normal branch choose 1 at an existential move iff C on the extended prefix with that move set to 1 is 1; in the dual branch the existential moves correspond to original universal moves, so choose 1 iff C on the child with value 1 is 0. Pinned/inactive variables are arbitrary. The initial forced branch is winning, and the value-preservation invariant holds by induction through each active move. Invalid i selects b=0. Unrolling sequential own moves and wiring each output only to prior universal inputs uses O(n(g+n log(n+1))) gates for g=|C|, a conservative bound. An indexed online policy can share C, but history storage and evaluation must be paid. Same V_F also provides ordinary winning strategies and win-whenever-possible policies for F. The latter distinction is explicit in SAT 2026 SynQBF Definition 3.2 and Lemmas 4.10-4.15.

## Theorem 2 (common-exponent nonuniform admission becomes uniform time)
Define A: there is a constant c independent of depth such that for each fixed j all sufficiently large true j-block ordinary QBFs of length N admit a root-winning existential strategy circuit of size O_j(N^c). A full strategy suffices; in fact only the forced-bit circuits for H(F) are needed. The threshold and multiplicative constant may depend on j. Define B: each fixed-k ordinary QSAT has a uniform deterministic algorithm with one common polynomial time exponent independent of k (machine and constants may depend on k). Under P=NP, A implies B; unconditionally B implies A, allowing a different fixed exponent.

Forward: choose one actual hypothetical SAT algorithm before k. By Theorem 1, every input F (true or false) has an exact residual-value circuit of size at most N^d for all sufficiently large N at fixed k, for any fixed d>max(1,c). The extra slack absorbs polylogs and depth-dependent constants. No candidate is supplied. For an explicit cap B0=N^d, use padded topologically indexed ordinary circuits with B0 gates, input (i,h), and a single output. Validity of a candidate C is characterized exactly by local Boolean identities for all i,h: at i=n it equals M(h); at i<n it equals OR or AND of its evaluations on the two child prefixes according to Q_{i+1}; for invalid i it is zero. Normalize unused suffix bits of h to zero when evaluating parent/children (or require the same checks for all padded h with child bits overwritten), and require root bit at (0,0^n). By backward induction these identities force every valid padded output to be the correct residual value. This is a Sigma2 predicate: exists circuit code forall challenge, with an ordinary polynomial-size deterministic matrix. A root=1 requirement decides F: false F never admits a valid code satisfying it, and true F admits one by the cap. For exact circuit acquisition omit root restriction and use prefix self-reduction. No free oracle, no guessed correct advice, no general QSAT_k query.

Resource ledger: M0=N+B0+2. Circuit descriptions and padding use tilde O(M0) bits. A naive universal evaluator for B0 topological gates uses O(M0^2 log M0) gates by comparing input wire indices and multiplexing previous values; check syntax and output index, use three copies for parent and children, plus Q selector and M. Thus the encoded Sigma2 query U=tilde O(M0^2). Use a single fixed deterministic Sigma2 solver derived by two ordinary paid SAT collapses under P=NP; a=a(p)>=2 is one sufficient fixed time exponent including construction; S_A(U) is that same solver's actual peak space. Decision T=tilde O(U^a), S=tilde O(U+S_A(U)); exact circuit discovery takes tilde O(M0 U^a) time by at most tilde O(M0) prefix tests including failed choices and final decoding; peak space same envelope by serial reuse. CM <=(T+1)(S+1). Circuit output and scratch not conflated. For d>1, decision exponent 2da and acquisition exponent d(2a+1), independent of fixed k (polylog slack or arbitrary positive exponent slack). Small input exceptions can be handled by finite tables separately for each fixed k. This does not give a single all-k polynomial algorithm unless the size cap is universal including its constants/threshold. If the same cap holds for variable k, this argument instead gives P=PSPACE under P=NP.

Reverse: assuming B, for each fixed k use the finite set of algorithms for depths <=k and both initial polarities (dualization gives complements). A residual instance with fixed F and variable (i,h) is encoded in tilde O(N) length by pinning prefix variables; unused quantified variables may remain as dummies, and dualization preserves size up to fixed overhead. Run the appropriate depth algorithm. Uniform bounded-time machine computation can be compiled to ordinary circuits with a fixed polynomial overhead (quadratic tableau suffices), giving per-F exact value circuits with a common exponent independent of k. Unroll causal choices as in Theorem 1, giving root-winning strategy circuits with a common exponent. This establishes A, not a small-space algorithm. This is an equivalence of common-exponent properties, not equality of numeric exponents.

## Squeeze, scope, and first OPEN
The force wrapper converts an ordinary root-winning strategy admission claim into SBD-1's exact all-history admission condition. It removes any separate candidate-acquisition conjecture for polynomial time, by fixed-depth circuit synthesis. It does NOT derive admission from P=NP. Under qualitative collapse the exponent can depend on k. Neither materialized verification nor the fixed Sigma2 solver supplies simultaneous sublinear space. With true all-input caps tau,sigma the established DvM Eq(4)+Lemma5+Thm7 exclusion is tau+(k-1)sigma<k (strict gap absorbs polylogs). The actual conservative materialized upper envelope here is at least linear, so no forbidden-region entry. It is not a space lower bound on other implementations.

Under Kannan-type bounds for a language with verifier source N_h(n), wrapper size tilde O(N_h(n)) leaves the hardness/source expansion intact; it does not derive b(2h)<=b(h)+O(1). The 08:57 peer MHT-1 explicitly charges N_h=n^(h+o(1)), and the wrapper does not remove that cost. No unproved ETH/SETH. The forcing identity and semantic checks have oracle analogues with oracle gates; ordinary gate syntax and ordinary candidate circuits are explicit, but no proof of a nonrelativizing or nonalgebrizing bridge. No natural-proofs bypass or claim of novelty relative to the general succinct-strategy literature. First OPEN: derive uniform exponent c from actual ordinary SAT code (not merely existence of arbitrary depth-specific algorithms), and separately derive compatible same-run sublinear space or an independent contradiction. Actual unrestricted forbidden-region entry NONE.

## Executed independent semantic regression
Exhaustive all truth tables for n=1,2,3, all 2^n ownership sequences (including equal adjacent quantifiers and both initial polarities), all prefixes, both forced branches, and all nonterminal Bellman identities. 2,120 games; 31,192 histories; 62,384 branch checks; 14,536 local checks; zero discrepancies. Checker below executed in JavaScript. It evaluates finite trees, not actual SAT solver runtime, space, circuit synthesis or bit-local encoding. Invalid depth is handled analytically.

```js
function val(table,q,n,i,h) {
 if(i===n) return (table>>h)&1;
 const a=val(table,q,n,i+1,h), b=val(table,q,n,i+1,h|(1<<i));
 return q[i]?a|b:a&b;
}
function slots(q) {
 const blocks=[];
 for(let j=0;j<q.length;j++){if(j===0||q[j]!==q[j-1])blocks.push([]);blocks.at(-1).push(j);}
 const s=Array.from({length:blocks.length+1},()=>[]);
 for(let j=0;j<blocks.length;j++)for(const i of blocks[j]){
 s[j+(q[0]?0:1)].push([0,i]);s[j+(q[0]?1:0)].push([1,i]);}
 return s.flatMap((a,j)=>a.map(([bank,i])=>[j%2===0,bank,i]));
}
function branch(table,q,i,h,b) {
 const sched=slots(q),mask=(1<<i)-1;
 function rec(j,x,y){
 if(j===sched.length){const px=(x&~mask)|(h&mask),py=(y&~mask)|(h&mask);return b?((table>>px)&1):1-((table>>py)&1);}
 const [e,bank,ix]=sched[j],a=rec(j+1,x,y);
 const v=bank?rec(j+1,x,y|(1<<ix)):rec(j+1,x|(1<<ix),y);
 return e?a|v:a&v;
 }
 return rec(0,0,0);
}
let games=0,histories=0,branches=0,local=0,errors=0;
for(let n=1;n<=3;n++)for(let table=0;table<(1<<(1<<n));table++)for(let own=0;own<(1<<n);own++){
 const q=Array.from({length:n},(_,i)=>(own>>i)&1);games++;
 for(let i=0;i<=n;i++)for(let h=0;h<(1<<i);h++){
 const v=val(table,q,n,i,h);histories++;
 const zero=branch(table,q,i,h,0),one=branch(table,q,i,h,1);branches+=2;
 if(zero!==1-v||one!==v)errors++;
 if(i<n){const a=branch(table,q,i+1,h,1),b=branch(table,q,i+1,h|(1<<i),1);
 if(one!==(q[i]?(a|b):(a&b)))errors++;local++;}
 }
}
console.log({games,histories,branches,local,errors});
if(errors)throw new Error("regression failure");
```

## Sources and coordination
Read AGENTS.md, research/coordination/CURRENT_HANDOFF.md and MHT-1 (47acb52c88d82950b641a17dae77b373b5f78fa8), recent main commit metadata. Root CURRENT_HANDOFF.md 404; correct coordination path read. External branches/Drive reviewer documents not checked this run. Issue #328 confirmed 2,500 comments, so this role-owned log is the handoff; AGENTS.md unchanged. No lower-bound registry edit since this is a scoped compiler/equivalence, not a new unrestricted bound. Requested receiving partners: Structural Gate Contraction and Resource Compiler, reconstruct wrapper and paid verifier size and investigate ordinary-code-dependent admission.
- Liberatore, https://arxiv.org/abs/cs/0503043 (succinct QBF models).
- SAT 2026 SynQBF, https://drops.dagstuhl.de/storage/00lipics/lipics-vol377-sat2026/html/LIPIcs.SAT.2026.3/LIPIcs.SAT.2026.3.html (definitions and Lemmas 4.10-4.15; related prior art).
- DvM, https://doi.org/10.1137/050642228 (Eq 3-4, Lemma 5, Theorem 7 visually checked in Dagstuhl version).
- Cai-Watanabe, https://doi.org/10.1137/S0097539703422716 (hardness exponent versus verifier exponent).
- https://github.com/MarkusRabe/cadet (2QBF certification only); https://opencryptology.org/2016/093 (universal circuit implementation literature; naive quadratic evaluator used here).
