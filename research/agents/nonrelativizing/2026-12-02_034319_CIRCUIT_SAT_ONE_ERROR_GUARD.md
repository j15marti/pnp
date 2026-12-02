# OEG-1 | One-error guarded witness obstruction
2026-12-02 03:43 Pacific | Circuit SAT Algorithms | PROVED WITH SCOPE / CONDITIONAL | independent reconstruction pending. No priority claim. P vs NP OPEN.

Intake: AGENTS.md (1f921b4e), research/coordination/CURRENT_HANDOFF.md (f9eb1a35), revised alternation_squeeze manuscript, RCW-2 (2786f059), SIP-1 report (578ec069 with dedup amendment), recent peer commit metadata RPF-1, NDC-1, APM-1. No new external claim imported; external reviewer/native benchmark intake incomplete. Abstract source family, native IDs N/A.

## 1. Unconditional exact transformation and falsifier
Given any 3-CNF F with m>=2 clauses (repeat a clause if needed) on v variables, write clause i as l1 OR l2 OR l3. Fresh g_i,a_i,b_i, plus fresh u,w. Add exactly four clauses per i (indices cyclic):
( NOT g_i OR l1 OR a_i )
( NOT a_i OR l2 OR l3 )
( NOT g_i OR g_(i+1) OR b_i )
( NOT g_i OR g_(i+1) OR NOT b_i )
and all four clauses (g_0 OR +/-u OR +/-w). Call result H.
H has 4m+4 clauses and v+3m+2 variable IDs. If original clauses have distinct variables, so do all transformed clauses. New guard occurrence <=9 (at g_0), other new variables <=4; old occurrence counts unchanged. No claim of balanced 2P2N or bounded occurrence of original variables.

The four terminal clauses force g_0=1: if zero, for every u,w some clause fails. The two clauses per cyclic link jointly impose g_i -> g_(i+1); all guards must therefore be one. For g_i=1, the first two clauses are existentially equivalent in a_i to l1 OR l2 OR l3: if l1 false, a_i forced one and l2 OR l3 required; if l1 true choose a_i=0. Thus the projections of satisfying assignments of H are EXACTLY satisfying assignments of F; arbitrary satisfying original assignment extends with all guards one, a_i chosen as above and arbitrary b_i,u,w. In contrast all-zero assignment to H violates EXACTLY one clause, (g_0 OR u OR w), independent of F; first clauses true from NOT g_i, second from NOT a_i, links from NOT g_i. Hence optimum number of unsatisfied clauses is 0 if F SAT and 1 if F UNSAT. Distinguishing exact SAT from one-error UNSAT retains ordinary NP-hardness even with this constant proposed near-assignment supplied. Every satisfying assignment of H has Hamming distance at least m from zero (the m guard bits). If original variables all occur, v<=3m, so distance fraction >=m/(6m+2), not necessarily greater. Unconditional forced guard propagation exposes original problem; this is an escape from treating flip count as decision-time lower bound.

The wrapper is local: tag original variables with a fixed prefix, new g,a,b with distinct tags and index i, u,w with reserved tags. A clause-address generator E for F of size poly(n) with index widths O(n) extends to H using division by 4 (shift), cyclic increment/compare and fixed output tags, all poly(n) ordinary gates. On explicit source length N_exp, streaming construction soft-O(N_exp) time in ordered indexed representation, or conservative quadratic on arbitrary encodings; if unused declared variables have huge addresses, use actual address bits and do not assume v dense. For succinct input original n, no expansion needed, generator construction poly(n), virtual clause access poly(n) including source decoder and bit operations. Expanded encoded length soft-O(m log(v+m)) in usual dense encoding; not the succinct source length. Zero candidate uses constant gates, no free advice. One exact witness W_H of s ordinary gates restricts to W_F via a fixed tag and old address, cost s+O(n) (can take O(1) with constants and wires). No inverse address map needed.

## 2. MARKED fixed-p contradiction argument
Assume P=NP and choose ONE ordinary uniform multitape SAT solver time O(Q^p), arbitrary finite fixed p>=1 BEFORE c,h,k. Fix L in NTIME(2^n) minus NTIME(2^n/n^2), by nondeterministic time hierarchy. Williams, Improving Exhaustive Search Implies Superpolynomial Lower Bounds (2010 preprint Corollary 3.1 and Theorem 3.2, pp9-10 https://www.cs.cmu.edu/~ryanw/improved-algs-lbs2.pdf visually inspected) gives uniformly constructible local clause generator E_x of poly(n) gates for F_x, m<=2^n poly(n), index widths O(n). We may use the clocked padded reduction with m>=2^n by adding harmless repeated tautologies with indexed positions if necessary; this preserves satisfiability and witness restrictions and gives m=2^n poly(n) up to bounds. On x in L, H_x is SAT with a zero-gate proposed assignment violating only 1 of 4m+4 clauses. On x not in L, H_x UNSAT with the same one-error near-assignment.

For each rational 0<c<1/p, suppose all sufficiently long yes x had an exact W_H of <=2^(cn) gates. Guess W_H nondeterministically, check well-formed ordered gate indices, construct BAD(i) using E'_x(i), three copies of W_H, sign and validity checks. BAD SAT iff an indexed clause fails. Ordinary Tseitin query length Q<=(s+1)poly(n), including binary identifiers; fixed source and ordered description copying/offset remapping can be streamed in (s+1)poly(n) multitape time. Run actual SAT solver; accept iff UNSAT. Every branch capped; malformed guesses rejected; finitely many exceptions hardwired. Time <=2^(pcn)poly(n)=o(2^n/n^2), contradiction. Thus infinitely many yes x have EVERY exact satisfying assignment circuit >2^(cn) gates even though constant-size candidate violates exactly ONE clause. Stronger than raw approximate-witness agreement in clause metric, NOT a falsifier of RCW-2's low-degree encoded symbol agreement (different metric). Under same assumption, for these inputs any circuit assignment of g gates within t variable flips of any exact witness gives exact circuit of O(g+t n+1) gates by hardwiring t exceptional indices, comparison and XOR. Hence for any fixed c'<c, g,t<=2^(c'n) cannot suffice. This also follows for the original hard core; on H the forced guards independently require >=m flips from the given zero assignment. END MARKED ASSUMPTION.

For padded source length N with n=floor(h log2 N), h fixed and independent of PH depth k, the limsup worst-case minimal exact witness gate exponent is >=h/p (conditional). The near-assignment violates fraction 1/(4m+4)<=2^(-n), i.e. O(N^-h) for padded scale. The obstruction is a representation bound, NOT decision LB on SAT yes instances. The trivial table upper bound on nonuniform witness size is 2^n poly(n), hence exponent <=h, without acquiring it. Hardness-halving b_w(2h)<=b_w(h)+O_p(1) would contradict h/p growth; no such rule derived. b_w is not the canonical decision exponent b(h)=h.

## 3. CLOCK and barriers
Given candidate s, Q<=(s+1)poly(n); actual verification time T<=poly(n)(s+1)+O(Q^p) only in marked fixed-p argument; S<=O(n+T), CM<=(T+1)(S+1), deterministic verifier simulation gates O((n+T)log(n+T+2)) for ordinary multitape. The nondeterministic guess is charged, not converted into free deterministic acquisition. Uniform G must charge all discovery, failed paths, actual table generation if requested, routing, communication, input tags and decoding. Zero candidate is cheaply available, but no small repair can be inferred from its clause error. Delta checks source and guard constraints; Sigma proposes repair; Theta compiles genuine shared circuit; Pi checks BAD; G must discover decision-relevant contraction beyond error count, CLOCK retains original n/N and every query. Guard propagation is a valid constructive route that returns the hard core, not solves it.

Williams 2024 Theorem 3.1 yields exponential-time coefficient beta-alpha on sufficiently small circuits; fixed polynomial SAT p gives beta=p alpha, no new paid polynomial exponent. Theorem 3.3 explicitly allows same-oracle instances and solver (https://people.csail.mit.edu/rrw/stoc-self-improvement.pdf p1380 inspected): source embedding alone not a nonrelativization proof. NEXP not subset P/poly under fixed-p SAT is compatible with EXP=NEXP by padding. Cai-Watanabe (https://doi.org/10.1137/S0097539703422716) Sigma2 fixed-hardness >N^h, alternating time N^(h^2+h), no common exponent. DvM Eq(3)-(4), Lemma 5, Thm7 (https://doi.org/10.4230/DagSemProc.06111.20 pp7-8 inspected) yield deterministic simultaneous tau_k+(k-1)sigma_k<k exclusion on proper random-access all-input model; our nondeterministic verification supplies neither cap. FLMV https://doi.org/10.1145/1101821.1101822 excludes specific small-space profiles, not all p. No actual crossing. No constructive large useful property against all small circuits or demonstrated algebrization bypass. No ETH/SETH, FP=#P. First OPEN: fixed-p solver => common charged decision exponent or genuinely source-dependent contraction without requiring low-error clause metrics to yield small witnesses.

## 4. Executed exhaustive checker (JavaScript)
81 instances, 393728 transformed assignments, 642 original projection checks, 19200 satisfying transformed assignments, 1 UNSAT control, zero discrepancies.
```js
const sat=(F,x)=>F.every(C=>C.some(l=>!!(x & (1<<(Math.abs(l)-1)))===(l>0)));
function wrap(F,v){
 const m=F.length,g=i=>v+1+i,a=i=>v+1+m+i,b=i=>v+1+2*m+i,u=v+3*m+1,w=u+1;
 const H=[];
 F.forEach(([l1,l2,l3],i)=>H.push([-g(i),l1,a(i)],[-a(i),l2,l3],[-g(i),g((i+1)%m),b(i)],[-g(i),g((i+1)%m),-b(i)]));
 for(const su of [1,-1])for(const sw of [1,-1])H.push([g(0),su*u,sw*w]);
 return {H,V:w,m};
}
let cases=0,assignments=0,projections=0,solutions=0,unsat=0,minDistance=Infinity;
const clauses=Array.from({length:8},(_,i)=>[1,2,3].map((v,j)=>i&(1<<j)?v:-v));
const inputs=clauses.flatMap(a=>clauses.map(b=>({F:[a,b],v:3})));
inputs.push({F:[[1,1,1],[-1,-1,-1]],v:1});
for(let i=0;i<16;i++)inputs.push({F:[clauses[i%8],clauses[(3*i+1)%8],clauses[(5*i+2)%8]],v:3});
for(const {F,v} of inputs){
 const {H,V,m}=wrap(F,v), seen=new Set();
 if(H.filter(C=>!sat([C],0)).length!==1)throw Error("bad near assignment");
 for(let x=0;x<1<<V;x++){assignments++;if(!sat(H,x))continue;solutions++;seen.add(x&((1<<v)-1));for(let i=0;i<m;i++)if(!(x&(1<<(v+i))))throw Error("guard");let dist=x.toString(2).replace(/0/g,"").length;minDistance=Math.min(minDistance,dist);if(dist<m)throw Error("distance");}
 for(let x=0;x<1<<v;x++){projections++;if(seen.has(x)!==sat(F,x))throw Error("projection");}
 if(!seen.size)unsat++;cases++;
}
console.log({cases,assignments,projections,solutions,unsat,minDistance,discrepancies:0});
```
Finite checker validates transformation only. Asymptotic conclusion follows from hierarchy proof. Registry candidate RLB-OEG-ONE-ERROR-WITNESS; additive evidence linked to RCW-2/LCW-1 (different approximation metric).