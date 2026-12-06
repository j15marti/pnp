# SOI-HKR-1..4: Hard kernels of shared cover-or-isolate certificates
Status: PROVED scoped, CONDITIONAL uniform construction, REFUTED inexpensive persistent bank, P vs NP OPEN. Registry candidate RLB-SOI-HKR-HARD-KERNEL-REPLAY. Parent: SOI-CIL cover/isolate ladder (2b7273281ad3bc3966c8e1d91633b310688500b5). This is a project-specific certificate obstruction, not a new general circuit lower bound for P or a separation.

## HKR-1: common-fiber embedding and hard kernel theorem
Fix a length-efficient, polynomial-simulation universal plain printing machine U, explicit pair encoding, separate conditional input tape. J_{k,t} consists of all distinct pairs (x,y) of lengths n,m printed in t steps by programs of length <=k. F_x={y:(x,y) in J}. Let C,I be any valid CIL lists of L affine maps from m bits to r and r+2 bits respectively: for every x, either the C images cover all r-bit labels, or every member of F_x is isolated by some map in I. Write h_i(y)=M_i y+b_i for I. Public parameter tuple theta=(n,m,k,t,r,L,s,d), binary self-delimited. Assume the parameters have O(log t)-bit encodings and r+2<m.

Embedding contract: for every x of length n, index i<=L, and p of length <=d which prints v of length m within s steps given (x,theta,i), there is a joint U printer of (x,v) within t steps and length <=k. Sufficient: k>=n+d+ceil(log2 L)+C log t for a fixed large framing constant C and t >= P(n+m+s+d+log t) for a fixed polynomial P accounting for parsing, copying and universal simulation; literal x is charged in full. The fixed wrapper hardcodes x, theta, i and p. The tuple includes k and t, but only their binary encodings are used; no implicit unary clock materialization in this printer. Also require zero^m to be printable within s using <=d conditional bits, hence zero in every F_x.

Let lambda>0 and r>=k+1-n+ceil(log2 L)+lambda. Each x covered by C needs L|F_x|>=2^r. Since total distinct pairs <2^(k+1), fraction of covered x is at most L*2^(k+1-n-r)<=2^-lambda. For every other x, validity forces some i isolating zero in F_x. Then F_x intersect ker M_i={0} because the affine offset cancels. For this same i:
 (a) every nonzero v in ker M_i has K^s(v | x,theta,i)>d, by the embedding;
 (b) K^t(x,v)>k, since (x,v) is not in J;
 (c) dim ker M_i >= m-r-2.
No exact counting, computation of K or randomness needed in the proof. The chosen i may depend on x. In fact its kernel avoids every nonzero string output by any of the allowed programs with any encoded index j<=L, not just i. At least a fraction (1-2^-lambda)/L of all x share one successful map, by pigeonhole. This does not imply one map succeeds for all x.

## HKR-2: actual scalable parameter choice and succinct shared-bank obstruction
Choose m=n=2^j, d=floor(alpha m) for any fixed 0<alpha<1, lambda=2. First choose fixed integer a sufficiently large so a standard U program can reconstruct an m-bit truth table from a bounded fan-in circuit with O(m)-bit encoding, or evaluate a succinct matrix-entry circuit on all m(r+2) entries and find a nonzero kernel vector by Gaussian elimination, within s=m^a. All addressing, parsing, input copying and universal simulation included; naive polynomial algorithms suffice. Then choose B>a sufficiently large for the embedding polynomial, t=m^B. Set L=8(t+2), k=n+d+ceil(log2 L)+ceil(C log2 t), r=k+1-n+ceil(log2 L)+2. For all large j, r=alpha m+O(log m), r+2<m, and HKR-1 applies. Existence of valid banks follows from CIL-1 (pairwise independent affine maps and union bound over x and labels); r<=m, n+m<=t. At least 3/4 of x admit a kernel of dimension >=(1-alpha)m-O(log m) whose nonzero vectors have the stated complexity lower bound.

For such a kernel, every nonzero vector as a truth table on j input bits needs Omega_alpha(m/log m) ordinary fan-in-two gates: a circuit of smaller size has encoded length <d-O(log t) with fixed sufficiently small constant, and its entire table can be printed by the fixed decoder within s, contradicting HKR-1. This is near-maximal in order for unrestricted j-input Boolean functions, but NOT an unconditional uniform construction of a hard function in E or P. Random linear subspaces avoiding the short-program set can also be obtained directly by counting; the contribution here is the implication for every valid CIL bank.

Likewise, no circuit with encoding <=d-O(log t) can compute entries of ALL isolation matrices given (i,row,column), with standard Boolean address inputs. Embed this circuit as data in a conditional program; evaluate the selected matrix entries and Gaussian-eliminate to find a nonzero kernel vector within s. The same contradiction applies. Thus any explicit ordinary bounded-fanin shared indexed-bank evaluator needs Omega_alpha(m/log m) gates. This does not exclude a small uniform program that computes entries using much more than s time. Per-map explicit matrices have O(m^2) bits and fit within the chosen s; the result is not just the I/O lower bound for the entire L-map bank.

General time version: any conditional program of length <=d-O(log t) that prints the successful matrix, with enough remaining time for a fixed Gaussian-elimination wrapper and U simulation within s, is impossible. Use the exact composed runtime, not an uncharged call.

## HKR-3: conditional acquisition and replay barrier
Assume P=NP. CIL global prefix admission is one fixed Sigma3 language (all x coverage-or-isolation is Pi2; existential list). Regenerate the lex-first bank in polynomial time on actual materialized parameters, including unary t. Find a light x (coverage fails, a Sigma2 predicate) by prefix extension. Select first map isolating zero in that fiber (coNP check, <=L tests), and output a nonzero kernel vector by elimination. Each predicate is fixed, but their actual collapse exponents need not agree. For t=m^B and j=log2 m, the selected vector can therefore be produced in 2^{O(j)} time, so its indexed truth-table language is in E under collapse and has Omega(2^j/j) circuit lower bound at all sufficiently large j. This is a conditional consequence consistent with known range-avoidance/hard-table results; it is not a new contradiction.

Replay extension: at any later clock T with new parameters satisfying HKR-1, suppose every matrix in the proposed isolation bank belongs to a prior library of same-dimension linear parts. Suppose each old matrix can be described by an old clock, old index, etc. using at most d-O(log T) bits, and reconstructed and Gaussian-eliminated with complete composed cost <=s(T). Then every new map has a short conditional kernel-vector printer (ignore x; use the old address). HKR-1 is contradicted. At least one new map must escape that inexpensive old library. This includes a persistent bank replayed at a sufficiently larger joint clock if dimensions, budget and inequalities still hold. It does NOT prove that banks must change at every step or that all maps must change. The old library need not be explicitly stored, but generation time and address description are charged. When sizes or r change, this argument requires a compatible same-dimension replay and is not automatic.

## HKR-4: SoI and odd-polarity red team
The hard kernel vector comes with the stronger negative fact K^t(x,v)>k, not K^t(x,v)<=k. Attempting to use it as the second transcript in the original short joint fiber fails by construction. Under collapse the bank search may take t^Q and the new pair can be printed at a LARGER clock T with short description, but the lower bound is at s<t<T, not T^c. The desired comparison for every fixed c is K^{T^c}(X)+K^{T^c}(Y|X)-K^T(X,Y)>C log T, arbitrarily large T. Nothing here gives it. Literal x costs n bits; including the full matrix as X makes its kernel cheaply computable; omitting the matrix removes the efficient joint printer. No transfer from indexed access to printing without all m bits produced. No self-referential fixed-point existence follows from bounded admission; a kernel vector printed inside its own admitted fiber would make that bank invalid, not cause a paradox under PH collapse. The clock can expand and the bank can change.

Resource ledger: fix arbitrary actual SAT time exponent p (and space u); q_i,v_i are actual exponents of the finitely many fixed PH admissions after collapse. D=O(L*m*(r+2)) encoded bank bits for one level. If Z is maximum actual query length (including D, unary t, explicit candidate, address fields, witness bounds and framing), q=max q_i, v=max v_i, then time O((D+n+L+1)(Z+Z^q)+poly(t,m)), space O(parent+D+Z+Z^v+n+m), cumulative memory at most product, plus charged I/O and recomputations. If separate certificate regeneration is needed, repeat this cost; no free shared advice. All kernel vectors and matrix entries printed/evaluated explicitly in the short collision routine, which is a separate physical realization. No independent Shannon entropy assigned to a deterministic transcript conditioned on full source; the proof is counting distinct pairs and program lengths. No physical CM lower bound for the unrestricted synthesizer follows. Unary t makes polynomial time in Z compatible with >t runtime, regardless of fixed p. No ETH/SETH. No FLMV forbidden region entered. All counting and embedding arguments relativize under matched oracle U and verification; arbitrary oracle gates are not the ordinary Boolean circuit model of HKR-2. Explicit GF(2) elimination does not prove a nonalgebrizing separation.

## Literature and sources
KK TR25-089 rev1 March 13 2026, title, SoI equation and Sec 2.1 visually verified: https://eccc.weizmann.ac.il/report/2025/089/revision/1/download/ . It explicitly credits Longpre-Watanabe's P=NP => SoI; broader chain-rule characterization has extra circuit-hardness/gap hypotheses, not a converse for ordinary SoI. LW bibliographic record https://doi.org/10.1006/INCO.1995.1120 ; full journal article not obtained. Hirahara https://doi.org/10.4230/LIPIcs.CCC.2022.26 gives stronger average-case NP sufficiency. HKLO https://doi.org/10.4230/LIPIcs.CCC.2024.29 distinguishes resource-bounded witness recovery from mere decision. Huang-Li-Zhong ITCS 2026 https://doi.org/10.4230/LIPIcs.ITCS.2026.79 and ECCC TR25-049 rev5 discuss range avoidance, remote point and Jeřábek-Korten reduction (different from this certificate implication). Korten-Santhanam ECCC TR25-104 https://eccc.weizmann.ac.il/report/2025/104/ addresses uniform near-random-string construction under additional assumptions; do not infer those assumptions. MMW https://people.csail.mit.edu/rrw/MCSP-MKTP-stoc19.pdf uses ordered dense streaming compression, no new transfer from sparse observations. GKR https://www.microsoft.com/en-us/research/publication/delegating-computation-interactive-proofs-muggles/ verifier efficiency does not provide cheap honest-prover acquisition. Public Manthan and Berkeley ABC repository records reviewed; Manthan README notes implementation reproduction bugs, no empirical claims used. Reviewed pnp CIL full report, pvsnp README excerpt, synthesis peer handoffs (STR, GIC, LAF, MRB, FLQ etc.), accessible project chat search. Dot unavailable; complete peer papers/branches not audited. No role, schedule, activation or issue routing changes. Independent review and priority assessment pending.

## Executed finite checker
The following checker was executed in JS, with 4096 matrices, 61440 nonzero-vector checks, 2000 random relation trials, 1443 valid banks, 11231 light fibers and 1443 replay cases; zero assertions failed. This tests finite combinatorial implications, not U simulation, asymptotic circuit lower bounds, physical timing or formal certification.

```js
let seed=0x4d19bfac;function rng(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
const parity=x=>{let b=0;while(x){b^=1;x&=x-1}return b};
const mul=(rows,x)=>rows.reduce((a,row,i)=>a|(parity(row&x)<<i),0);
let tests={matrices:0,coreChecks:0,relations:0,coverChecks:0,lightChecks:0,replayChecks:0};
for(let a=0;a<16;a++)for(let b=0;b<16;b++)for(let c=0;c<16;c++){
 const A=[a,b,c],ker=Array.from({length:15},(_,i)=>i+1).filter(v=>mul(A,v)===0);
 if(!ker.length)throw Error("kernel");
 for(let v=1;v<16;v++){if((mul(A,v)===0)!==ker.includes(v))throw Error("collision");tests.coreChecks++}
 tests.matrices++;
}
for(let j=0;j<2000;j++){
 const m=6,r=3,L=2,X=8;
 const randomMap=b=>Array.from({length:b},()=>rng()%64);
 const C=Array.from({length:L},()=>randomMap(r)),I=Array.from({length:L},()=>randomMap(r+2));
 const F=Array.from({length:X},()=>[0,...new Set(Array.from({length:rng()%7},()=>1+rng()%63))]);
 const covers=f=>new Set(C.flatMap(A=>f.map(y=>mul(A,y)))).size===2**r;
 const isolators=(f,y)=>I.filter(A=>f.every(z=>z===y||mul(A,z)!==mul(A,y)));
 const covered=F.filter(covers).length, pairs=F.reduce((a,f)=>a+f.length,0);
 if(covered*2**r>L*pairs)throw Error("cover incidence");tests.coverChecks++;
 if(!F.every(f=>covers(f)||f.every(y=>isolators(f,y).length>0)))continue;
 tests.relations++;
 for(let f of F.filter(f=>!covers(f))){
  let A=isolators(f,0)[0];if(!A)throw Error("isolation");
  let kernel=Array.from({length:63},(_,i)=>i+1).filter(v=>mul(A,v)===0);
  if(kernel.some(v=>f.includes(v)))throw Error("core");tests.lightChecks++;
 }
 const replayCore=[0,...new Set(I.map(A=>Array.from({length:63},(_,i)=>i+1).find(v=>mul(A,v)===0)))];
 if(isolators(replayCore,0).length)throw Error("replay");
 if(L*replayCore.length>=2**r)throw Error("toy coverage bound");
 if(covers(replayCore))throw Error("coverage escape");tests.replayChecks++;
}
console.log(tests);
```

Next target: an independently established lower bound at a polynomially *larger* clock than a genuinely short joint printer, without replacing that printer's fiber by a different clocked relation. HKR proves an exact obstacle to using its own isolators as witnesses. P vs NP OPEN.
