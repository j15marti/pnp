# NG34-1 | Exact quantified height-three/four gap and fixed-exponent audit
Date: 2026-12-03 Pacific. Role: Numerical SAT PH Self-Reference / portfolio-kernel. P vs NP OPEN.
Scope: ordinary explicit common-domain strict inequality clauses; repeated literal positions allowed (strict pair gadget below also allows distinct names). No solver hypothesis in Sections 1-4. Internal new certificate, not a literature priority claim.

## 1. Threshold boundary and an exact pointwise adapter
At x=2, (A>B OR A>C) is exactly the Boolean unit A=2 and clause (B=1 OR C=1). Reverse all inequalities for the other clause. Hence ordinary decision is 2-SAT, and chronological quantified decision reduces to quantified 2-CNF with its original prefix. At x=1, a nonempty conjunction is false.

For a Boolean 3-CNF with n variables, m clauses, introduce three existential anchors a<b<c. Write strict pair A<B as (A<B OR A<B). For each original variable introduce a numeric move U in its original quantifier block and four fresh existential terminal rails L,J,H,K. Add:
L<c, J<c, H>a, K>a;
(b>L OR b>J), (a<L OR a<J);
(c>H OR c>K), (b<H OR b<K);
L<H, J<K;
(b>U OR b>J), (a<U OR a<J).

At x=3 the anchors must be 1,2,3. Low pair L,J is exactly the two opposite values 1,2; high pair H,K is exactly the opposite values 2,3. The strict pair links imply H=L+1, K=J+1 (otherwise either link fails). The final two clauses uniquely impose L=1+bit, J=2-bit, bit=[U>=2]. Thus H=2+bit and K=3-bit. For literal l choose H_l=H if positive, K if negative; L_l=L if positive, J if negative. Replace source clause (l1 OR l2 OR l3) by (H_l1>L_not_l2 OR H_l1>L_not_l3). If l1 true then its high rail is 3, strictly above both low rails. If false, its high rail is 2 and one of the other low complement rails must be 1, equivalent to l2 or l3 true.

Every fixed assignment to numeric U therefore has a completion iff the original Boolean matrix is true under the decoded assignment. The decoder is surjective. Backward induction through the original quantifier prefix proves the exact game equivalence: duplicated numeric representatives do not change existential or universal truth values. All new rails and anchors are terminal existential; merge into the last block if it is existential. For a universal-terminal prefix this adds a block; no claim of unchanged fixed level there. Arbitrary-depth QBF is preserved with at most one extra block (and usual terminal existential Tseitin conversion for arbitrary matrices).

## 2. The gap construction
At x=4, set a=1,b=2,c=4, L=1+[U>=2], J=3-L, H=K=3 for each variable. Every rail/decoder condition holds for every U and every sign. Each original clause is now true because all high rails are 3 and all low rails <=2. This same construction works for every x>=4. At x<3 no anchor chain exists. Consequently minimum winning domain (defined by root game truth) is exactly 3 for true source QBF and 4 for false source QBF, even when all original quantifier choices range over the common domain. This particular family is monotone in x; arbitrary quantified instances need not be treated as monotone without proof.

For fixed x>3, a different adapter pins all x ordered anchors by a strict chain, takes a,b,c as the first three and adds H<a4,K<a4. Then the x=3 rail proof holds for every numeric U in {1,...,x}; x=3 requires no added upper bound. Thus each fixed x>=3 is NP-complete (and fixed k quantified 3-CNF with terminal E has its original Sigma_k or Pi_k completeness). The promised always-feasible min-height problem with answer 3 or 4 is already NP-hard. At unrestricted height, classical Betweenness gives NP-hardness of even deciding whether some height is feasible: encode b strictly between a,c by (b>a OR b>c) AND (b<a OR b<c); any satisfying weak ordering may refine ties to a total ordering because all selected comparisons are strict. A DAG edge selection has a topological ranking using at most the number of variables. This also proves NP membership independently of binary x size (cap x by variable count for ordinary feasibility).

If pair repetition is disallowed, replace each strict A<B by fresh terminal existential Z and (A<B OR A<Z) AND (Z<B OR Z<A), which implies A<B by contradiction and is satisfiable with Z=A whenever A<B. All names distinct within these clauses if A,B distinct. Source repeated second/third literal positions can be avoided by restricting the input 3-CNF to distinct literals per clause (or make Boolean copies tied by the ordinary standard CNF equality conversion). No claim for a stricter distinct-variable rule without that preprocessing.

## 3. Encoding / resources
With repeated positions permitted: 5n+3 variables, exactly 12n+m+2 clauses for the gap construction (10 rail clauses + 2 decoder clauses per variable, 2 anchor clauses). For fixed x>3 pinned version: 5n+x variables and 14n+m+x-1 clauses. Quantifier prefix contains original numeric moves plus terminal auxiliaries. Fixed-width variable IDs in indexed source and output records yield O((n+m)log(n+m+2)) bits, plus prefix, for the gap; output slot offsets and IDs are arithmetic in n,m and the source literal ID/sign. A streaming indexed encoder uses soft-O(N) time, O(log N) working bits and a write-only output, or soft-O(N) peak if the output is retained. No semantic acquisition or failed paths. For virtual input in a read-only random-access model, each requested output bit is reconstructed in polylog N time and O(log N) scratch by fixed-slot decoding; source normalization into indexed records must itself be charged. Same-run adapter+solver tuple for an explicit solver on M=soft-O(N): (decision output 1 bit, T=soft-O(N+T_s(M)), S=soft-O(N+S_s(M))) if materialized; with proved bit-local access and no materialized output, (1 bit, soft-O(T_s(M)) plus polylog setup, S_s(M)+O(log N)) on normalized records. CM <= TS for the chosen implementation, never an independent minimum. Query width M, no free virtual inputs, no assumption of witness extraction.
For ordinary threshold x, binary encode each value in [1,min(x,n)], comparator gates and domain checks cost O(log n) per comparison; Tseitin and indexed gate IDs give soft-O(N) output with the threshold encoded in the input. Binary search at most ceil(log2(n+1))+1 calls finds min height or reports infeasible (ordinary monotonicity only). Actual assignments via prefix self-reduction require additional charged calls; not claimed in the decision tuple.

## 4. Lower-bound transfer and self-reference audit (unconditional scope)
Any same-task solver of the promised 3/4 gap decides SAT by the adapter, so constant optimum does not bound nonlinear computational difficulty. Any solver for fixed-k terminal-E quantified height 3 inherits the corresponding bounds of a resource-preserving quantified 3-CNF source reduction. FLMV Theorem 3.1 gives bit-local quasilinear SAT reductions for linear nondeterministic time; use normalized slot decoder above to preserve that transfer rather than materializing input. For the higher-level FLMV transfer one must also verify the quantified matrix generator's bit locality, unchanged prefix/polarity, and common model; do not infer a resource bound from PH-completeness alone. FLMV 7.11 proof and Corollary 7.12 exclude class-wide simultaneous tau+(k-1)sigma<k; author-hosted September 2004 PDF theorem statement has an apparent reversed inclusion sign, proof and corollary give intended direction. Source: https://lance.fortnow.com/papers/files/tst.pdf, sections 3 and 7.2. No new higher-level generator independently checked this run; no actual FLMV crossing.
For any correct total gap solver D, there exists NO explicit instance I with height(I)=3 iff D(I)=4; merely writing this condition cannot construct I. Kleene recursion gives program fixed points, not syntactic formula fixed points satisfying arbitrary truth reversal. A bounded Cook encoding of a T-step execution has its clock, circuit and reconstruction charged; a naive explicit tableau of length at least T cannot use a polynomial runtime upper bound M^p as evidence the self-run halts inside T when p>1. This is a limitation of that construction/upper-bound argument, not a lower bound on actual runtime or every possible compiler. A succinct descriptor's semantics is not ordinary SAT until its expansion or local computation is paid.

## 5. Marked contradiction hypothesis only
Assume P=NP with one uniform SAT decider of arbitrary fixed finite time exponent p (space exponent u from that same machine if needed). Ordinary gap/min-height is then polynomial, with the above near-linear SAT encodings and O(log n) threshold calls. There is no contradiction from constant heights. Quantified depth k is not bounded by height: Section 2 embeds arbitrary QBF, even under the promise of min winning height 3 or 4. Fixed-depth collapse can use nested clocked solver circuits; the exponent depends on k. It does not imply a common bound across levels or across circuit hardness exponents.

Quantitative circuit checkpoint: let g>=1 be one fixed exponent for ordinary SAT decision circuit size obtained from the fixed polynomial solver via an ordinary circuit simulation (do not equate g with p without a model proof). For a Pi_2 terminal-E numeric predicate of explicit bit length M, inner existential decision for fixed universal values uses ordinary SAT on soft-O(M) bits, giving size M^(g+o(1)); negated universal truth becomes existence of an assignment on which that circuit rejects. Encode this second circuit into SAT and evaluate by the same SAT circuit family: size M^(g^2+o(1)). Surjective Boolean codes for the three-valued universal variables suffice. Uniform generation has separate costs, not required for this nonuniform bound. By Kannan (https://dspace.mit.edu/entities/publication/ad059c80-ec46-408e-918a-3f5cee2242d1), for each h there is L_h in Sigma_2^P intersect Pi_2^P without O(n^h) circuits. If a pointwise reduction to these numeric predicates has output M<=n^(e+o(1)) and source generation circuit size n^(alpha+o(1)), then max(alpha,e*g^2)<h is impossible. Both length and generation must be charged. This supplies a scoped circuit frontier, not a contradiction: no bound on e,alpha uniform in h is provided by PH collapse. Circuit gates are not scratch-space/CM lower bounds.
End marked hypothesis. No separation, no unconditional lower bound on p, no unrestricted forbidden-region entry.

## 6. Reproduction (executed JS; no external dependencies)
```js
const vals=(x,d,fn,p=[])=>{if(!d){fn(p);return;}for(let i=1;i<=x;i++)vals(x,d-1,fn,p.concat(i));};
const rails=(a,b,c,L,J,H,K)=>L<c&&J<c&&H>a&&K>a&&(b>L||b>J)&&(a<L||a<J)&&(c>H||c>K)&&(b<H||b<K)&&L<H&&J<K;
const dec=(a,b,U,J)=>(b>U||b>J)&&(a<U||a<J);
let fixed=0,signed=0,strict=0,game=0,rows=0,bad=0;
for(let x=3;x<=6;x++){
 const bank=[];
 vals(x,4,([L,J,H,K])=>{if(rails(1,2,3,L,J,H,K)&&H<4&&K<4)bank.push([L,J,H,K]);});
 for(let u=1;u<=x;u++){let t=bank.filter(([L,J])=>dec(1,2,u,J));fixed++;if(t.length!==1||t[0][0]!==1+Number(u>=2))bad++;}
 for(let v=0;v<8;v++)for(let s=0;s<8;s++){
  let [a,b,c]=[0,1,2].map(i=>((v^s)>>i)&1);
  signed++;if((2+a>2-b||2+a>2-c)!==!!(a||b||c))bad++;
 }
 vals(x,2,([A,B])=>{let ok=false;for(let Z=1;Z<=x;Z++)ok ||= (A<B||A<Z)&&(Z<B||Z<A);strict++;if(ok!==(A<B))bad++;});
}
for(let x=2;x<=4;x++)for(let mask=0;mask<4;mask++){
 let win=[];
 for(let U=1;U<=x;U++){
  let sat=false;
  vals(x,7,([a,b,c,L,J,H,K])=>{
    rows++;
    if(a<b&&b<c&&rails(a,b,c,L,J,H,K)&&dec(a,b,U,J)&&(!(mask&1)||H>J)&&(!(mask&2)||K>L))sat=true;
  });
  let bit=U>=2,target=x>=4||(x===3&&(!(mask&1)||bit)&&(!(mask&2)||!bit));
  if(sat!==target)bad++;
  win.push(sat);
 }
 for(let q of ["E","A"]){game++;let target=x>=4||(x===3&&(q==="E"?mask!==3:mask===0));if((q==="E"?win.some(Boolean):win.every(Boolean))!==target)bad++;}
}
console.log({fixed,signed,strict,game,rows,bad});
```
Observed: fixed=18, signed=256, strict=86, game=24, rows=289412, bad=0. Full brute force for one-source-variable controls (including false conjunction); local exhaustive signed-literal tests. No RANDOM-40/native E/B replay or physical RAM measurements. A small finite check supports but does not replace proof.

## 7. Routing and first OPEN
Read AGENTS.md (blob 1f7f0293d0c24bc4a8912817bb148c997f4f6288), CURRENT_HANDOFF (94cdf13e7230224ce2655422714f99b52f38a508), ISSUE_ROUTING (88b961c26eb0e4383ca06f0146d40281a87d26b9) and current STRUCTURE comment. Peer handoff includes DDC-1, NCR-1, MBC-1 and local-source barriers; no independent replay of those proofs here. Ask Numerical SAT Height Lower Bounds and Directional Propagation to independently reconstruct rails, and Proof Synthesis for qualified Kannan/FLMV model audit. Request registry intake if classifying constant-height obstruction as restricted barrier. First OPEN: derive source-aware low-cost contraction of arbitrary quantified numerical residuals from fixed-p SAT, without preserving a full exponential strategy table or introducing uncharged higher alternation. Gap theorem shows bounding height alone is insufficient. No other role files, registry, automation state or public manuscript modified.
