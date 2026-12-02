# SCB-1 | Succinct counterbank fusion and adaptive input-probe obstruction
2026-12-02 04:14 Pacific | FLMV Resource Compiler | PROVED WITH SCOPE; independent reconstruction pending. P vs NP OPEN. No priority claim.

## Intake
Read AGENTS.md (1f921b4eac731793d1caec06f91ecd0f18a87937), CURRENT_HANDOFF.md (f9eb1a35f78fb6170b6d23029fd30f47a1064519), pvsnp revised alternation-squeeze manuscript opening and quantitative sections, own LRA-1 (8d9d6a591431c7b7e7414b3dd5fe48b2314ba3c0), recent main commits and peer LEC-1 (3fc1b0aca3bc2bbeb12ae5c1e8f7b3693975a7d1). LEC uses lazy state descriptors; here compress a family of universal counterbanks across route labels, not an individual state. No peer claim imported without proof. Native/external reviewer intake incomplete; abstract theorem, no native IDs. DvM primary https://doi.org/10.4230/DagSemProc.06111.20 pp.7-9 Eq.(3)-(4), Lemma 5 and Theorem 7 bit-local reduction visually checked; FLMV https://lance.fortnow.com/papers/files/tst.pdf p.2 Thm 1.1 checked. Cai-Watanabe https://doi.org/10.1137/S0097539703422716.

## 1. Exact succinct counterbank fusion
Fix k>=2 independently of hardness h. Original encoded input x has N bits. Let J<=2^ell uniformly indexed sound partial recognizers have total alternating predicates P_j(x)=forall a in {0,1}^A: V(x,j,a), where V is uniform existential-first (k-1)-block with branch cost B. Invalid labels reject; common caps, padded quantifier blocks, and metadata costs included. Each predicate has its stated polarity on every input; an accepting route accepts only YES inputs and every YES has at least one accepting route. No requirement that a route accepts all YES.

Let D be a d-bit descriptor. Fix one uniform deterministic total capped decoder E(x,D,j) returning an A-bit bank; all syntax, reads, routing, output bits, and failed/invalid descriptor processing charged within e bit time, fallback a fixed bank on invalidity. On every NO input assume there exists ONE D such that for every valid j, V(x,j,E(x,D,j)) is false. No small descriptor required on YES inputs. Decoder can access x as read-only; not free advice, all access charged. This is a joint counterstrategy existence premise, not an acquisition theorem.

Then the union is exactly
  forall D exists j: V(x,j,E(x,D,j)).
The selected j merges with the existential first block of V, so k blocks and branch time soft-O(d+ell+A+e+B), same-run branch space at most that, CM at most its square. Proof: on a YES input choose a true route, which wins for EVERY possible bank; on NO use the one defeating descriptor, for which every route loses. Empty/invalid label handling as above. No all-route enumeration; no deterministic selector or descriptor discovery inferred. The universal descriptor precedes j: allowing D to depend on j without a shared representation is a different quantifier order. Missing coverage on NO makes the fused formula falsely accept. Light routes can also be included with V independent of a. This extends LRA-1: only per-route bank caps matter, even for exponentially many heavy routes, IF their simultaneous defeating banks compress. No aggregate explicit heavy dictionary needed.

## 2. Standard checkpoint instantiation and scoped exclusion
Use published DvM Eq.(3)-(4) for ordinary deterministic capped routes with uniform time T=N^(tau+o(1)), peak space S=N^(sigma+o(1)), 0<=sigma<=tau; all route initialization and metadata charged; compatible bit-addressed random-access model, faithful state serialization and totalized replay. First universal checkpoint bank for a rejecting computation uses fanout m about (T/S)^(1/k), size soft-O(mS); its existential-first suffix uses soft-O((T*S^(k-2)/m)^(1/(k-1))) time, plus endpoint/metadata costs within the same bound. For k=2 suffix selects and checks a segment directly. Both quantities have exponent z0=(tau+(k-1)sigma)/k. Uniformly constructible clocks, labels and bounds required. Unlike explicit fusion, no sum over J in this estimate. If ell=N^(lambda+o(1)), d=N^(delta+o(1)), e=N^(epsilon+o(1)), the new scoped forbidden profile for sound all-YES coverage of unrestricted QSAT_k is
  z=max(lambda,delta,epsilon,z0)<1.
Proof: resulting Pi_kTIME[N^(z+o(1))] algorithm; use DvM's quasilinear bit-local reduction from Sigma_kTIME[n] to QSAT_k, appropriate last matrix polarity, with every access to original QSAT input computed in polylog time and log space. All descriptor and verifier input access overhead polylog. Lemma 5 contradicts Sigma_kTIME[n] subset Pi_kTIME[o(n)]. This is an exclusion of a hypothetical portfolio profile, NOT a simultaneous deterministic upper bound for deciding the union.
Example k=10,tau=7.7,sigma=.2,lambda=.3,delta=.5,epsilon=.9 gives z0=.95 and z=.95. For routes with actual sustained peak and time, W9 exponent 7.7+8*.2=9.3>9, so light absorption at sublinear budget unavailable, and J=2^(N^.3) explicit heavy banks impossible to fit. Joint generator would suffice. Caps are hypothetical, not an actual QSAT solver.

## 3. Exact input-probe obstruction (unconditional)
Let the original data consist of J*a disjoint blocks of m independent bits, n=J*a*m<=N (plus a polylog header if needed). For each label j in [J] the unique defeating bank is the a-bit vector of parities of its own a blocks. Define V(x,j,b)=[b differs from that vector], an ordinary deterministic suffix with time O(am) plus indexing. It may be padded to any k-1 blocks. Every route is false, so all instances are NO. The compiler must supply one descriptor to defeat all labels. Allow the decoder adaptive arbitrary-address probes anywhere in the original data (including other labels' blocks), arbitrary computation, d advice bits chosen as a function of x, and <=e bit probes per label on every x, fixed descriptor and all labels. The necessary all-input bound is
  d >= J*a - min(J*a, floor(J*e/m)).
Proof: for a fixed descriptor run its J local decoders serially on the same x, resetting their independent local state. This forms a deterministic adaptive decision tree with at most Je bit probes on each path. Conditional on any leaf, all unread original bits remain independent uniform bits. At most floor(Je/m) blocks have been fully read. Each not fully read block has an independent fair parity conditional on the complete transcript; the output vector is fixed at the leaf. Thus success probability for this descriptor is <=2^(-max(0,J*a-floor(Je/m))). Union bound over <=2^d descriptors gives coverage <=min(1,2^(d-J*a+min(J*a,floor(Je/m)))). All-input coverage requires the displayed inequality. Repeated probes cannot help; cross-block probes, adaptivity, arbitrary decoder time and input-dependent descriptors already allowed. The proof also applies to arbitrary families of <=2^d deterministic decoders, fixed before x. No claim for unrestricted decision algorithms, or quantum/randomized decoding. This is a systematic input-probe/advice tradeoff, not circuit hardness.
For a=1,J=m=~sqrt(n), at least one of d>=J/2 or e>=m/2 is necessary. For a decoder required to handle every block layout, choose m=2e+1 (or if e>=n/4 the product bound is immediate), J=floor(n/m), with leftover bits ignored. This gives (d+1)(e+1)=Omega(n); the layout is chosen after caps, not a single fixed layout product theorem. Exact escapes: store all J*a parity bits in D and read no data, or compute each bank by reading its own am bits with d=0. The underlying route-union decision is constantly false. Hence no unrestricted transfer. Also, for a single-bit table of arbitrary values x_j, a decoder forbidden access to x may require Omega(J/log J) Boolean gates by circuit counting, whereas one original input probe suffices if read-only x access is allowed. Charging that access is essential.

## 4. Marked contradiction assumption
Assume P=NP, choose one uniform deterministic ordinary multitape SAT algorithm with arbitrary finite upper exponent p>=1 before k,h. All queries are explicit length Q and actual O(Q^p) computation. Consider a per-label defeating-bank search. If a uniform constructor can produce its exact quantified suffix matrix on fixed x,j with encoded size M and cost A_src, a bank prefix-extension test is a k-block QBF: exists bank extension followed by the complement of V. Iteratively simulate innermost SAT or complementary SAT with the fixed solver and use quasilinear ordinary Cook-Levin to merge computation witnesses with the preceding block of appropriate polarity. For fixed k the decision time is soft-O(M^(p^k)) when each construction is charged, input lengths <=M, and bit-local circuit simulation is applicable. The greedy decoder needs at most A+1 such tests plus construction cost, thus time soft-O(A_src+(A+1)M^(p^k)), with default bank if no defeating bank exists. This is a uniform deterministic program with short fixed description and read-only x; no descriptor acquisition assumed. Its time cap is generally not sublinear, since M may include N and actual matrix construction may read all N. A virtual-input verifier of branch time B does NOT by itself yield a sublinear ordinary explicit SAT query for all possible histories (dynamic input addressing and query construction charged). If, additionally, a source-dependent compiler achieves A=N^(a0+o(1)), M=N^(gamma+o(1)), A_src=N^(chi+o(1)), then sufficient decoder exponent max(chi,a0+p^k*gamma)<1; this is a new structural premise, not a consequence of the fixed exponent. If A=0 interpret A+1 normally. No common sublinear generator or route cover derived.
END marked assumption.

## 5. Ledger and barriers
A deterministic actual route with full discovery, routing, failed paths, query construction and calls has T=O(N+A_local+sum(1+Q_i^p)) under marked premise (or actual runtimes without it), S<=O(N+T), CM<=(T+1)(S+1) on same trace. More favorable peak must be proved for same implementation; route label and decoder scratch retained are charged. The actual decoder above satisfies S<=O(N+T_D), CM<=(T_D+1)(S+1) and conservative ordinary simulation gates O((N+T_D)^3) for charged serial machine. Alternating branch T,S=soft-O(N^z), CM=soft-O(N^(2z)); a fixed-choice branch circuit is not a deterministic circuit deciding the quantified union. Guesses are charged as bits/time, not claimed cheap deterministic acquisition. Any actual deterministic discovery of accepting routes or counterbanks needs its own cost; no independent minima. DvM deterministic exclusion tau+(k-1)sigma<k follows Eq4/Lemma5/local reduction, not randomized main theorem; FLMV Thm1.1 excludes specific small-space profiles c<phi, not arbitrary p. Williams sqrt-space simulation gives no simultaneous preservation of time (https://doi.org/10.1145/3717823.3718225). Cai-Watanabe gives arbitrary fixed h in Sigma2 with h-dependent time; no b(2h)<=b(h)+O_p(1). Fusion and probe counting relativize with matched access semantics, not a source-dependent nonrelativizing breakthrough. No general circuit property useful/large/constructive established, no natural-proofs or algebrization bypass. No ETH/SETH, FP=#P, or cryptographic assumption.

CLOCK: Delta extracts ordinary source checkpoint interfaces, Sigma proposes labels, Theta compiles a shared bank decoder, Pi audits simultaneous false-side defeat, G must derive short exact decoder and all-input sound route coverage from actual SAT source. First OPEN: for arbitrary fixed p, derive z<1 at some fixed k (or common h contraction) from the SAT implementation rather than presupposing cheap joint counterstrategy. Actual unrestricted forbidden-region entry NONE. No proof release.

## 6. Executed finite checker (Node JS)
3840 fusion games, 3552 satisfying theorem hypotheses, 288 counterexamples when false-side coverage absent; 4935 fixed adaptive decoder cases, 913824 input checks, 2100 descriptor-union tests; zero discrepancies with scoped claims. Finite test only; asymptotic proof above.
```js
let cases=0,badNoCover=0,valid=0;
const vals=[0,1], maps=[[0,0],[0,1],[1,0],[1,1]];
for(let a=0;a<16;a++)for(let b=0;b<16;b++){
 const r=[a,b],suffix=(j,u)=>vals.some(v=>((r[j]>>(2*u+v))&1)!==0);
 const truth=vals.some(j=>vals.every(u=>suffix(j,u)));
 for(let mask=1;mask<16;mask++){
  const ds=maps.filter((_,i)=>mask>>i&1);
  const cover=ds.some(d=>vals.every(j=>!suffix(j,d[j])));
  const fused=ds.every(d=>vals.some(j=>suffix(j,d[j])));
  if(truth||cover){if(fused!==truth)throw Error("fusion");valid++}
  else if(fused)badNoCover++;
  cases++;
 }
}
let seed=328;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
let parityCases=0,inputChecks=0,unionCases=0;
for(let J=2;J<=3;J++)for(let m=2;m<=3;m++)for(let e=0;e<=m;e++){
 let N=J*m,bound=2**(N-J+Math.floor(J*e/m));
 for(let trial=0;trial<150;trial++){
  let d=rand(3),union=new Set();
  for(let a=0;a<2**d;a++){
   let trees=Array.from({length:J},()=>({q:Array.from({length:2**e-1},()=>rand(N)),out:Array.from({length:2**e},()=>rand(2))}));
   let count=0;
   for(let x=0;x<2**N;x++){
    let good=trees.every((tree,j)=>{let i=0;for(let t=0;t<e;t++)i=2*i+1+((x>>tree.q[i])&1);let got=tree.out[i-(2**e-1)],p=0;for(let h=0;h<m;h++)p^=(x>>(j*m+h))&1;return got===p});
    if(good){count++;union.add(x)} inputChecks++;
   }
   if(count>bound)throw Error("parity");parityCases++;
  }
  if(union.size>2**d*bound)throw Error("union");unionCases++;
 }
}
console.log({cases,valid,badNoCover,parityCases,inputChecks,unionCases});
```
Registry candidate RLB-SCB-SUCCINCT-COUNTERBANK: scoped QSAT portfolio exclusion and unconditional adaptive probe/advice obstruction above. Independent review pending. Receiver: Cumulative Memory Transfer and Alternation Trading Audit; reconstruct polarity fusion, verify source-local prefix search accounting.