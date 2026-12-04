# PQB-ICS-1/2: indexed census saturation and formal negative-answer aggregation
2026-12-04 21:27 UTC | Parallel Query Compression | P vs NP OPEN. Checked scoped construction; no novelty priority claimed (classical census technique). Read AGENTS.md, ISSUE_ROUTING.md, CURRENT_HANDOFF (BCS/CSF/RPG/CND). Parent PQB-RIB 761ddcd2c2600e765c208b703590e1c1eb9e6379; peer AFEC ordered threshold addendum 3fb7f411d4ce1cddc8025b2dc83d578aae6155b1 and FCD  b3993bc4d5a64ca866109bd6c18c7e0420989e22 reviewed. This is a nonadaptive indexed-source result, not another adaptive cutpoint theorem.

## ICS-1 (unconditional compiler)
Let R>=1 be the number of indexed queries, a=ceil(log2(R+1)), with a supplied ordinary Boolean circuit F(j,w,c) and common explicit widths ell=|w|, b=|c|. Query j is positive iff P(j)=exists w forall c F(j,w,c). All j in [0,R) have fixed semantics independent of replies. Let M be the complete original encoded source length including widths, input ports, R in binary, and any supplied generator, routing and validation. Let Y={j:P(j)}, K=|Y|.

For t in [1,R], construct a single circuit-QBF
 exists j_1,...,j_t,w_1,...,w_t forall z,c :
 [0<=j_1<...<j_t<R] AND [z>=t OR F(j_z,w_z,c)].
Here z is a binary slot selector (0-based after reindexing); invalid slots are guarded only in the second conjunct. Use ordinary multiplexer trees to select indices and witnesses; no free random access. Sorting order constraints need O(t*a) gates; multiplexer O(t*(a+ell)) gates. Only ONE copy of F is necessary. With bounded fan-in and explicit indexed gate encoding, Q_t=soft-O(M+t*(a+ell+1)) bits (t=0 is true). No extra block relative to existential-start Sigma2. All first-block witnesses are committed before the universal selector; allowing them to depend on the selected challenge would be unsound. For ordinary SAT F(j,w), one may either use this Sigma2 encoding or t copies of F to keep ordinary SAT, size soft-O(t*M) plus output predicate; distinguish paid exponents p and q2. For counting negative answers to ordinary SAT, use exists sorted indices forall z,w: order AND (z>=t OR not F(j_z,w)); no witness bank, Q_t=soft-O(M+t*(a+1)). The latter also counts positive answers to a universal-only proof-local verifier. All encodings are circuit-QBF; do not silently append existential Tseitin gate values after a universal last block. If a matrix conversion is necessary use the proper polarity or charge extra rank.

Threshold is true iff K>=t, by distinctness and conjunction of the selected true queries. Find K by exponential bracketing, capped at R+1 (sentinel false), then binary search; O(1+log(K+1)) decisions, maximum t<=min(R,2(K+1)). K=0 handled by t=1. For a specified ordinary Boolean predicate H on the sorted K indices (including any fixed input), append H to the first-conjunct part of the t=K query. This final query equals H(Y): every feasible K-tuple must be precisely Y in sorted order, although witnesses need not be unique. For K=0 evaluate H(empty). Thus exact census serves as a negative-answer commitment; no per-negative witness or proof required for the external computation. Do not materialize R answer bits; H must actually be supplied/constructible on the sparse list. For general existential-start fixed rank >=2 use the selector in the second universal block, and later blocks for that selected child; independent child strategies exist iff each child is true.

Let Hlen be complete encoded final predicate length and A be all acquisition/validation including construction of H, source and failed attempts. W=a+ell+1 (or a+1 for no-witness variant), Q=soft-O(M+(K+1)*W+Hlen), L=O(1+log(K+1)). Aggregate materialized query bits <=soft-O(L*(M+(K+1)*W)+Hlen). Compared to an explicit repeated-source baseline R*M, this is sublinear only when this bound is o(R*M) and acquisition is separately charged. A small answer count alone does not give small H, source or witnesses. This is direct one-bit DECISION computation, not merely answer compression. If full list wanted, pay at least K*a for the fixed-width export and separately charge extraction (e.g. prefix self-reduction); theorem does not promise to recover the list in one decision.

Adaptive countercontrol: two calls, first always YES, if answered YES then second UNSAT, if answered NO then second SAT; to force a strict cardinality failure use three calls, first YES, branch YES -> NO,NO, branch NO -> YES,YES. Actual 100; fabricated one-sided feasible 011 has higher weight. Census saturation cannot replace ordered feasible transcript maximization for adaptive controllers. AFEC ordered-cutpoint first-difference proof fixes this but must charge rank/replay. Also dense counts can be costly: with F a witness-free Boolean predicate on a-bit indices and R=2^a, exact census is #SAT. P=NP does not currently imply FP=#P; do not claim a separation. Binary R is not unary R. Under META6 with candidate decoder C(j) and P(j)=forall c R(C(j),c,G), exact census zero makes t=1 the original existence query, not a same-system proof.

## ICS-2 (formal aggregation interface, fixed theory)
Let F0 be a fixed sound arithmetic theory that proves elementary finite-list append and distinctness facts, with a definable bounded predicate P(j) and domain 0<=j<R. Fix a sorted distinct list L of K valid indices with actual formal proofs (or a formal universally quantified bank proof) of every member satisfying P. Then the following two propositions are equivalent over those premises in F0:
 U: no K+1 distinct in-domain indices all satisfy P;
 V: forall j in domain, j not in L implies not P(j).
Proof U=>V: an additional positive index can be appended to the valid distinct list, yielding a prohibited K+1 list (sort if required). V=>U: every positive entry must belong to L; a K+1 distinct list cannot inject into a K-list, by finite pigeonhole. The implication can be formalized using a fixed arithmetic argument in PA with list coding; for a weaker theory require explicit available induction/pigeonhole lemmas. This is a schema for proof assembly from supplied formal premises, not an asserted polynomial bound in arbitrary proof encodings. Under K=0, U and V are just the same all-negative statement; the external census answer provides no proof. If internal upper census proof and bank proof already supplied, no individual negative proofs needed. For exact G_{s,B}, soundness excludes any same-R certificate within original s; no change of F0, statement or verifier, no free proof translation. CSF/BCS remain compatible. First OPEN: independently derive from ordinary fixed-p P=NP a cap-preserving formal upper census proof in the original system, or a model-compatible uniformly subclock hard-class compiler. No such bridge follows from this theorem.

## Charged simultaneous bounds
Assume P=NP only here, fix one actual deterministic decision implementation for circuit-Sigma2 with T=soft-O(Q^q2), S=O(Q^u2), q2>=1, with actual compilation included; not q2=p by fiat. Serial materialized query realization: T<=A_T+soft-O(L*Q^q2); S<=max(A_S,soft-O(Q+Q^u2+H0)), H0 retained writable source/metadata state. CM<=A_CM+sum actual solver CM(Q_i)+soft-O(sum_i (Q_i+H0)*(Q_i+T_solver(Q_i))) (sequential query construction, retention, output). Thus conservative CM<=A_CM+soft-O(L*Q^q2*(Q+Q^u2+H0)). Use same bit model/word size O(log addressable storage); RAM probes charged within construction and execution; communication aggregate query bits plus L replies and acquisition; no expanded proof output unless paid (B bits if exactly B written); circuit size as above, proof length separate. No free incremental SAT preprocessing or independent minima. If M+Hlen<=n^a0*t^gamma, (K+1)*W<=n^b0*t^delta and A_T<=n^lambda with constants independent of h for t=n^h, then time exponent <=max(lambda,q2*max(a0,b0)+q2*max(gamma,delta)*h)+o(1) (log factors), with sharper max of separate terms possible. Need q2*max(gamma,delta)<1 and actual hard-class coverage/physical clock. Not obtained. Ordinary SAT alternative uses Q'=soft-O((K+1)*M+Hlen), paid p, so compare p*(gamma+K-exponent) against q2*max(gamma,delta), not query count alone.

Portfolio: FLMV deterministic random-access SAT sufficient d<((c+2)/c^2-c)/2, endpoint (6/5,1/2) slack 1/90; no unrestricted entry. Higher QSAT/DHF b_k(c+kd)>=k+1 and CM variant require actual compatible simulation, not imported. SELF-AUDIT gamma*q<1 and checkpoint q_k*(beta+(1-beta)/(k+1))<1 conditional only; no fixed h-independent bound. Kannan fixed-degree quantifier order forall h exists hard L_h, not one arbitrary-exponent contradiction. Buss-Williams ceiling 2cos(pi/7) is for specified alternation trading rules. Beame-Kornerup sorting soft-Omega(n^2) and matrix multiplication Omega(n^6/T) model-specific, no compatible reduction to present task, no CM lower from TS upper. PC/PCR, DNNF, cell-probe, communication, pebbling and SIUC self-inclusive restrictions not transferred. Census is a semantic black-box technique (relativizes to suitable oracle matrices); no nonrelativizing, nonalgebrizing or natural-proofs bypass. No ETH/SETH. No universal all-input FLMV splitter, no theorem of proof length from external truth.

## Executed independent finite semantic checker (JS, no solver benchmark)
```js
let cases=0,bankchecks=0,negchecks=0,outputs=0,census=0;
for(let m=0;m<4096;m++){
 const R=3, local=(j,w,c)=>(m>>(j*4+w*2+c))&1;
 const a=Array.from({length:R},(_,j)=>[0,1].some(w=>[0,1].every(c=>local(j,w,c))));
 for(let subset=0;subset<8;subset++){
  const ids=[0,1,2].filter(j=>subset>>j&1);
  const truth=ids.every(j=>a[j]); let exists=false;
  for(let bank=0;bank<2**ids.length;bank++){
   let ok=true;
   for(let slot=0;slot<4;slot++)for(let c=0;c<2;c++){
     if(slot<ids.length&&!local(ids[slot],bank>>slot&1,c))ok=false;
   }
   exists||=ok;
  }
  if(exists!==truth)throw Error("positive selector"); bankchecks++;
 }
 cases++;
}
for(let m=0;m<256;m++){
 const a=Array.from({length:4},(_,j)=>!!((m>>(2*j))&3));
 for(let subset=0;subset<16;subset++){
  const ids=[0,1,2,3].filter(j=>subset>>j&1);
  const check=ids.every(j=>[0,1].every(w=>!(m>>(2*j+w)&1)));
  if(check!==ids.every(j=>!a[j]))throw Error("negative selector"); negchecks++;
 }
}
for(let R=1;R<=8;R++)for(let mask=0;mask<2**R;mask++){
 const count=i=>i.toString(2).replace(/0/g,"").length;
 const K=count(mask),possible=Array.from({length:2**R},(_,i)=>i).filter(i=>(i&mask)===i);
 const threshold=t=>possible.some(i=>count(i)===t);
 let lo=0,hi=1;
 while(hi<=R&&threshold(hi)){lo=hi;hi*=2}
 hi=Math.min(hi,R+1);
 while(hi-lo>1){const mid=(hi+lo)>>1;if(threshold(mid))lo=mid;else hi=mid}
 if(lo!==K)throw Error("census"); census++;
 for(let h=0;h<2**R;h++){
  const H=i=>count(i&h)%2===1;
  if(possible.some(i=>count(i)===K&&H(i))!==H(mask))throw Error("output");
  outputs++;
 }
}
console.log({cases,bankchecks,negchecks,census,outputs});
```
Executed result: 4096 quantified source tables; 32768 positive selector checks, 4096 negative selector checks, 510 census checks, 87380 nonmonotone output checks; zero discrepancies. These checks cover truth identities not circuit gate count, asymptotic runtime or formal derivation. No production solver/physical CM or native balanced-SAT replay.

## References (primary)
1. Hemachandra, The Strong Exponential Hierarchy Collapses, https://doi.org/10.1145/28395.28408 (census technique; abstract reviewed).
2. Buss and Hay, On Truth-Table Reducibility to SAT, https://mathweb.ucsd.edu/~sbuss/ResearchWeb/ttreduce/index.html (parallel-query context; abstract reviewed).
3. Krentel, The Complexity of Optimization Problems, https://doi.org/10.1145/12130.12138 (optimization/ordered transcript context).
4. Pudlak and Thapen, Quantified propositional calculi and narrow implicit proofs, https://arxiv.org/html/2606.10535v2 (introduction, Theorem 1.1 and p-simulation definition checked: certified existing proofs, same quantifier-free tautology, not bare semantic audit).
5. Pudlak, Incompleteness in the finite domain, https://doi.org/10.1017/bsl.2017.32.
6. Fortnow, Lipton, van Melkebeek, Viglas, https://doi.org/10.1145/1101821.1101822.
7. Beame and Kornerup, https://doi.org/10.4230/LIPIcs.ICALP.2023.17.
8. PySAT public implementation https://github.com/pysathq/pysat (cardinality encodings, not used as evidence of runtime).

Receiving reviewers: Short Query Compiler and Adaptive Transcript Compression: compare one-copy universal selector cost versus replicated ordinary SAT and AFEC order. Proof Synthesis: inspect formal upper census obligation and zero-census fixed-point firewall; CLOCK: only transfer when hard class, physical runtime and retained state are charged. No shared file edits or changes to roles/schedules/activation/release. No new general lower-bound registry entry warranted (three-call counterexample is a finite scope control).