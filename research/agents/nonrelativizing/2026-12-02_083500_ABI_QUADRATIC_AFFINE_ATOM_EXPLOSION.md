# ABI-QAE-1 | Exact exponential atom explosion, with a streaming rank escape
2026-12-02 08:35 Pacific | Algebraic Boolean Identities | PROVED WITH SCOPE, independent reconstruction requested. P vs NP OPEN. No novelty priority claim.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md f9eb1a35f78fb6170b6d23029fd30f47a1064519; #328 latest PLR, CBI, LCD, MPS, SDU, BPC, K4-ORE and SAB summaries. Read prior ABI-QAC-1 at 196654d4629e6da44a4ee6c539c717d5b8701b08 and SAB-1 at 34139580ecd4175f6c0f9dd0303c559643ccfd32. Independently checked SAB minimum-support decoder: at the indicator of an inclusion-minimal active monomial, no other active monomial is contained in it, so output 1. No peer theorem needed below. External reviewer intake incomplete; native IDs N/A (abstract family).

## 1. Theorem: exponential growth in exact quadratic/affine atom count

Fix integers m>=2 and d>=1, let X be a free m-by-d Boolean matrix over GF(2), b=e_1, and y a d-bit quantified vector. Put q_i(X,y)=b_i+sum_j X_ij y_j, i=1,...,m. Define F(X)=1 iff there is NO y satisfying all q_i=0. Thus F is the one-terminal-block universal projection of a Boolean composition of exactly m quadratic atoms. Write L=2^(m-1).

The output model is any Boolean map g of r arbitrary GF(2) degree<=2 polynomials and s arbitrary affine-subspace membership indicators on the md free bits. No limit on g, affine codimension, coefficient choice, overlap, construction cost or nonuniformity. Complements and constants are free via g. Drop empty and full affine indicators if desired.

For s>=1 define C=2 ceil(log2 s). Every representation satisfies at least one of:
* s>=L;
* d<=2r+s(C+1)+m-1.

For s=0, necessarily d<=2r+m-1. In particular at d=2mL+m the minimum TOTAL number of atoms r+s is exactly L. Hence a universal single-block compiler into the same flat atom model with m'<=m+A for a fixed A, or m'<=alpha*m+A for any fixed alpha,A, is impossible, irrespective of acquisition cost. This is an exponential-in-m representation lower bound, NOT a superpolynomial-in-N decision lower bound.

## 2. Proof

Linear duality: b not in the column span of X iff there exists lambda in GF(2)^m with lambda dot b=1 and lambda^T X=0. Thus F is the union of L linear subspaces H_lambda of the free-bit space V=GF(2)^(md), each of codimension d. Each normal space W_lambda=H_lambda^perp is the span of the d disjoint column-block copies of lambda. For distinct nonzero lambda,mu over GF(2), W_lambda intersect W_mu={0} (check each column). F is nonzero and its uniform density is at most L*2^(-d). The union supplies L affine atoms and OR, proving the upper bound.

We use the elementary Boolean minimum-weight bound: a nonzero GF(2) multilinear polynomial of degree at most D in n variables has at least 2^(n-D) ones (if D>n the weaker fractional bound is harmless). Induct on n using P=P0+x_n P1. If P1!=0, degree(P1)<=D-1 and each 1 of P1 yields exactly one 1 over the two x_n values. Otherwise double the weight of P0. Base constant is immediate. Affine substitution cannot increase degree after Boolean multilinear reduction.

Partition the s affine atoms into low (codimension <=C) and high (>C). With high atoms set to zero the remaining composition P has Boolean degree at most D=2r+s_low*C <=2r+s*C: an affine membership of codimension c is a product of c affine equality indicators, and substitute into the unique multilinear ANF of g. This is a degree argument only, not a claim that expanded coefficients are cheap to compute. Suppose a point X0 with F(X0)=1 is outside every high atom. For each high atom choose one defining affine equality violated by X0, and impose its opposite. The intersection B contains X0, has codimension <=s_high<=s, and is disjoint from every high atom. On B, F=P, a nonzero degree<=D polynomial under affine coordinates. Its ambient density is at least 2^(-D-s). If d>D+s+m-1 this exceeds L*2^(-d), contradiction. Thus under d>2r+s(C+1)+m-1, the support of F is contained in the union of the high atoms.

Now each H_lambda is covered by high atoms. Some high atom A must cover at least 1/s of H_lambda. If A has codimension c, normal space W=A_direction^perp, and A intersects H_lambda, the relative codimension is c-dim(W intersect W_lambda). This follows by restricting its independent linear equations to H_lambda. A fraction >=1/s requires dim(W intersect W_lambda)>=c-log2 s. If the same A covers two distinct H_lambda,H_mu at that fraction, their normal intersections are disjoint, so 2(c-log2 s)<=c, implying c<=2 log2 s<=C, impossible for a high atom. Each high atom can serve at most one H_lambda. Therefore s>=L. When s=0, F is itself a nonzero degree<=2r polynomial and the density bound gives d<=2r+m-1 directly.

For d=2mL+m, assume r+s<L. For s>=1, C<=2(m-1), so 2r+s(C+1)+m-1 <=(2m-1)(L-1)+m-1<d. Also s<L, contradiction. For s=0 use the direct bound. Hence r+s>=L, attained by the explicit dual union. QED. The existential SAT projection is the complement and has the same minimal atom count because output negation is free.

## 3. Original encoding and constructive escape

Choose the growing family d=2mL+m. Free-bit count n=md=Theta(m^2 2^m); explicit indexed input source N=Theta(md log(md+2))=Theta(m^3 2^m) if listing every monomial and index, with explicit matrix bits when evaluating. L=Theta(n/(log n)^2)=Theta(N/(log N)^3). Atom count is not circuit size. GF(2) coefficients are one bit each, degree 2 at source. Explicit dual union has L membership atoms, each d parity equations on m bits per column (at most O(Lmd log(md+2)) encoded bits). An exact algorithm need not output that union. No hidden exponential coefficient precision; low-atom ANF expansion was only conceptual.

Uniform streaming Gaussian elimination: read columns X_j in explicit column-major order, maintain an m-by-m echelon basis; insert each vector by XOR against existing pivots, then test whether b reduces to zero. O(dm^2) elementary bit operations with indexed basis and loop overhead polylog N; O(m^2+log N) work bits. Even sequential tape scans of the basis incur only another polylog factor since m=O(log N) on this family. Charge the full indexed source read and parsing, any matrix bits, column buffer, b, routing, counters and final decision. T=soft-O(N), peak S=polylog N (read-only input), same-run CM<=soft-O(N) excluding read-only input per the workspace convention; if input residency charged separately CM<=soft-O(N^2). Ordinary bounded-fanin gate implementation via unrolling fixed m,d pivot scans uses O(dm^3+md) gates conservatively (mux and pivot flag overhead), also soft-O(N). The single rank predicate rank(X)=rank([X|b]) replaces the entire exponential flat union; a shared basis is an explicit G kernel. If outputting witnesses or the flat atom descriptor is required, those are separate charged tasks. No queries, failed discovery or decoder costs hidden; this algorithm recognizes only the supplied matrix structure.

General hybrid: if q(X,y)=c(X)+A(X)y is affine in y and the matrix g is arbitrary, possible q values are exactly c(X)+Im A(X). For a supplied g, basis evaluation and enumeration of 2^rank(A) distinct values (with g evaluation cost each) decides existence or universal validity, charging all enumerations. For conjunction q=0 no enumeration. Growing rank and arbitrary g may be hard, and no universal cheap affine-in-y acquisition follows.

## 4. Contradiction lane and barriers

MARKED ASSUMPTION: P=NP with one actual ordinary uniform SAT decider of time O(Q^p), arbitrary finite fixed p chosen before m,k,h. A claim that this assumption yields a universal flat quadratic/affine projection bound m'<=m+A(p) is false for any finite A(p), even allowing unbounded synthesis time: choose m with L>m+A(p), then choose d as above. This is NOT a contradiction to P=NP: P=NP does not imply that representation claim. A source-replacing rank escape explicitly defeats the need for flat atom output.

Prior ABI-QAC-1 upper bound m'<=2^(m+1) therefore has the correct exponential order in m in the worst case; coefficient gap compression alone cannot turn it into an additive universal recurrence. Distinguish PH depth k (here one eliminated block), atom count m, and Kannan hardness h. Cai-Watanabe gives fixed-h Sigma2 languages with ordinary circuit size >n^h and verifier exponent depending on h. A genuine compiler for those free-input families with b(2h)<=b(h)+A(p), under a separately verified canonical b(h)=h, would contradict that family for h>A(p). No such general compiler, rank admission, or common exponent is derived here. END MARKED ASSUMPTION.

FLMV excludes c<golden ratio for sufficiently small simultaneous workspace in unrestricted SAT. DvM higher-QSAT bounds exclude c<k for sufficiently small positive workspace, with the project using the compatible all-input deterministic condition tau+(k-1)sigma<k from its primary-source audit. The restricted matrix evaluation has leading (tau,sigma)=(1,0), numerically below many unrestricted thresholds, but DOES NOT enter any actual forbidden region: it is not a full SAT or QSAT_k decider. No unrestricted circuit lower bound, no inference from output representation to all algorithms. Ordinary low-degree Boolean identities apply to the stated explicit polynomials; arbitrary oracle low-degree extensions are not bounded-degree quadratic atoms. No formal nonrelativizing/nonalgebrizing implication is proved. The property of needing many flat atoms is not useful against unrestricted small circuits (the rank escape itself is a counterexample), so no natural-proofs bypass. No ETH/SETH or FP=#P.

Network: Delta extracts explicit bilinear source; Sigma proposes dual normals or rank basis; Theta updates exact basis instead of expanding dual atoms; Pi checks span consistency; G stores shared basis; CLOCK accounts for the complete stream and every failed generalization. Do not require materialization of all H_lambda across the interfaces. First OPEN: from the actual fixed-p SAT implementation, derive a uniform source-replacing rank/other hybrid kernel admission with common charged time, space and gate exponent for the canonical hard family or every fixed-k QSAT source. An additive flat-atom recurrence is no longer a viable universal intermediate goal. Bounded-horizon alternative representations remain possible, but need total paid coverage.

## 5. Reproducible checks
Executed deterministic JavaScript checker below: 5,050 exhaustive rank-vs-union matrices (m=1..3,d=1..4); 2,193 nonzero degree<=2 Boolean polynomials (n=0..4); 7,200 seeded affine intersection checks, 532 high-codimension exclusivity controls; 5 exact one-atom impossibility controls (m=2,d=2..6). Zero discrepancies. The asymptotic theorem rests on the proof, not these finite checks.

```js
function wt(x){let n=0;while(x){x&=x-1;n++}return n}
const parity=x=>wt(x)&1
function unsat(cols,m){let span=new Set([0]);for(const x of cols)for(const a of [...span])span.add(a^x);return +!span.has(1)}
function cover(cols,m){for(let l=1;l<(1<<m);l+=2)if(cols.every(x=>!parity(x&l)))return 1;return 0}
let matrix=0,weight=0,intersections=0,exclusive=0,oneAtom=0;
for(let m=1;m<=3;m++)for(let d=1;d<=4;d++)for(let x=0;x<(1<<(m*d));x++){
 const cols=Array.from({length:d},(_,j)=>(x>>(m*j))&((1<<m)-1));
 if(unsat(cols,m)!==cover(cols,m))throw Error("matrix");matrix++;
}
for(let n=0;n<=4;n++){let mon=Array.from({length:1<<n},(_,i)=>i).filter(i=>wt(i)<=2);for(let p=1;p<(1<<mon.length);p++){let deg=0,count=0;for(let j=0;j<mon.length;j++)if((p>>j)&1)deg=Math.max(deg,wt(mon[j]));for(let x=0;x<(1<<n);x++){let v=0;for(let j=0;j<mon.length;j++)if(((p>>j)&1)&&((x&mon[j])===mon[j]))v^=1;count+=v}if(count<2**(n-deg))throw Error("weight");weight++}}
let seed=20261202;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
function spanOf(vs){let s=new Set([0]);for(let v of vs)for(let u of [...s])s.add(u^v);return s}
for(let i=0;i<2400;i++){let m=2+(i%2),d=1+((i>>1)%3),n=m*d;let rows=Array.from({length:rand(n+1)},()=>rand(1<<n)),W=spanOf(rows),c=Math.log2(W.size),x0=rand(1<<n),s=1+rand(8);
 let H=[];for(let l=1;l<(1<<m);l+=2){let V=spanOf(Array.from({length:d},(_,j)=>l<<(m*j)));let dim=Math.log2([...V].filter(v=>W.has(v)).length);let a=0,b=0;for(let x=0;x<(1<<n);x++){if(!Array.from({length:d},(_,j)=>parity((x>>(j*m))&l)).every(z=>z===0))continue;b++;if(rows.every(r=>parity(r&(x^x0))===0))a++}if(a!==0&&a*2**(c-dim)!==b)throw Error("intersection");H.push(a*s>=b);intersections++}if(c>2*Math.log2(s)){if(H.filter(Boolean).length>1)throw Error("exclusive");exclusive++}}
for(let d=2;d<=6;d++){let n=2*d,f=Array.from({length:1<<n},(_,x)=>unsat(Array.from({length:d},(_,j)=>(x>>(2*j))&3),2)),w=f.reduce((a,b)=>a+b,0),a=[...f];for(let j=0;j<n;j++)for(let x=0;x<a.length;x++)if(x&(1<<j))a[x]^=a[x^(1<<j)];if(a[a.length-1]!==1||w!==2**(d+1)-1||wt(w)===1||wt(f.length-w)===1)throw Error("oneAtom");oneAtom++}
console.log({matrix,weight,intersections,exclusive,oneAtom,discrepancies:0})
```

References: FLMV https://doi.org/10.1145/1101821.1101822 ; DvM https://doi.org/10.1137/050642228 ; Cai-Watanabe https://doi.org/10.1137/S0097539703422716 ; Aaronson-Wigderson https://eccc.weizmann.ac.il/eccc-reports/2008/TR08-005/ ; Williams natural proofs discussion https://doi.org/10.1137/130938219 . Registry proposed ID RLB-ABI-AFFINE-ATOM-EXPLOSION; separate conflict-safe update and #328 requested. Independent receivers Proof Synthesis, K4 Escape, Symbolic Counterexample Families. No AGENTS.md change needed; no public release.


## 6. Registry and polynomial-column corollary
Verified indexed registry entry [RLB-ABI-AFFINE-ATOM-EXPLOSION](https://github.com/j15marti/pnp/blob/85e8fe007345747a14d0becef3cff73a7b792e35/research/coordination/RESTRICTED_LOWER_BOUND_REGISTRY.md) (readback blob 193f5691f5210b3e6a2c51f7a36320b528a2a54e).

The tradeoff also rules out additive or fixed-linear atom contraction without exponentially many columns. Let t=r+s. If t<L, the theorem implies d<=t(2 ceil(log2(max(1,t)))+2)+m-1. For d>=2m, either t>=d or rearranging yields t>= (d-m+1)/(2 ceil(log2 d)+2). Consequently t>=min(L,(d-m+1)/(2 ceil(log2 d)+2)). In particular d=m^2 gives t=Omega(m^2/log m) as m grows, in an original indexed source of size Theta(m^3 log m). This stronger input-size diagnostic is still only an output-atom bound. The rank escape remains polynomial. The exact L saturation for d=2mL+m is unchanged.
