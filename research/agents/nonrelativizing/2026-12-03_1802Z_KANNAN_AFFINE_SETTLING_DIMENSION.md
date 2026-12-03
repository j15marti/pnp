# ASD-K1: exact affine settling dimension, burn-in/stride tradeoff, and removable delay
2026-12-03 18:02 UTC | Kannan Exponent Squeeze | PROVED WITH SCOPE | P vs NP OPEN. Independent peer reconstruction pending. No ETH/SETH or negations assumed.

## Theorem 1 (exact affine dimension; arbitrary nonlinear lift and decoder)
Let X be a nonempty finite set, C:X->X deterministic, R:X->{0,1}. Assume R(C^t(x))=b for every x for some t. Let t be the LEAST such nonnegative time. The value b is unique, and every later time has the same uniform readout because C^j(X) is nested. Define Y=C^L(X) for burn-in L>=0 and F=C^s restricted to Y for stride s>=1. Y is forward invariant. Write r=ceil(max(0,t-L)/s). The least uniform-readout time for (F,R|Y) is exactly r, since F^j(Y)=C^(L+sj)(X).

An exact autonomous affine realization of the sampled readout consists of ANY map phi:Y->F_2^d (not necessarily affine, injective, surjective, efficiently computable, or onto an affine set), an affine transition A(z)=Mz+c on F_2^d, and ANY Boolean decoder psi on F_2^d, satisfying phi(F(y))=A(phi(y)) and psi(phi(y))=R(y) for every y in Y. Zero-dimensional space is permitted. Then d>=r. Indeed the nested affine images A^j(F_2^d) stabilize by j=d: every strict inclusion lowers dimension, and equality persists. A restricts to a permutation on its stable image. For each y, A^d(phi(y)) lies on a periodic orbit, and along that orbit psi equals the original sampled readout by commutation. The latter eventually equals b permanently, so every point on this orbit has psi=b, in particular at step d. Minimality of r implies d>=r. This lower proof works over any finite field, even with arbitrary nonlinear decoder.

Matching existence over F_2: phi(y)=(R(y) XOR b, R(F(y)) XOR b, ..., R(F^(r-1)(y)) XOR b), A shifts left and appends 0, psi reads first bit XOR b; if r=0 use constant decoder. All identities hold on Y, and no injectivity or full-state preservation is needed. Therefore d_min=r EXACTLY. This is a representational existence result, not efficient discovery of the map or b.

Corollary: L+s*d>=t. Any fixed P-phase sequence of affine updates and phase-specific decoders preserving all readouts at its designated phase has d>=ceil(t/P) when starting at phase 0 and preserving that sampled readout for every x; compose one period into an affine macro. No claim about arbitrary nonperiodic or state-controlled nonlinear updates.

## Theorem 2 (linear-output Krylov strengthening)
On Y, set f_j(y)=R(F^j(y)) XOR b for j>=0. For j>=r, f_j=0; for j=r-1, f_j is nonzero if r>0. The pullback Kf=f composed with F maps f_j to f_(j+1). The r functions f_0,...,f_(r-1) are linearly independent over F_2: given a nonzero dependence with first nonzero coefficient at j0, apply K^(r-1-j0). Only a nonzero multiple of f_(r-1) remains. Thus the readout-only Krylov space has exact dimension r, without requiring full-state observability. Theorem 1 is stronger in allowing nonlinear decoding. Literature overlap: Anantharaman and Sule, 2021, DOI 10.1007/s00498-021-00286-y; their finite-field Koopman framework, and 2024 linear output realization abstract https://arxiv.org/abs/2404.02336. No priority claim for the underlying linear realization idea or general settling bound.

## Theorem 3 (polynomial-horizon common-exponent falsifier)
Use an explicit w-bit unsigned saturating decrement C_w(x)=max(0,x-1) with R(x)=[x!=0]. Its least settling time is t=2^w-1 (maximum counter value, and 0 is always a state). Ripple decrement with zero detect requires O(w) Boolean gates and O(w log(w+2)) bits in a standard indexed encoding. Add n dummy bits with identity transitions and charge all input/output ports and wires. For each fixed integer q>=1 take w=floor(q log2 n), so standard explicit encoding N=Theta(n log(n+2)) for sufficiently large n (constants may depend on q), t<=N^q and t=N^(q+o(1)). These are polynomial-horizon families, not the unrestricted exponential-in-N horizon case. The exact dimension bound yields d>=t for L=0,s=1. Any explicit-interface profile L<=N^(lambda+o(1)), s<=N^(sigma+o(1)), d<=N^(delta+o(1)) must obey max(lambda,sigma+delta)>=q (L=0 may simply be omitted). Thus no common finite lambda,sigma,delta works for all fixed q. This excludes ONLY compulsory exact autonomous affine all-state readout representations under those caps, not decision algorithms. q is clock horizon exponent; h remains an independent circuit-hardness exponent, and k remains independent PH depth. No conclusion b(2h)<=b(h)+O_p(1), nor a physical scratch-space bound from the dimension.

Delay graft: for ANY existing globally settling (C,R) with minimal t0 and unknown b, define C'(x,c)=(C(x),max(0,c-1)), R'(x,c)=R(x) XOR [c!=0]. For j<2^w-1, both counter readout values are reachable independently of x, so R' is not uniform. For j>=2^w-1, original readout is recovered on the entire image. Thus t' = max(t0,2^w-1), final b unchanged, and added computation is O(w) gates plus encoded wires/ports. This is a solver-independent red-team wrapper for any model satisfying the settling promise, not an assertion that all SAT solvers have that promise. A compiler may remove the wrapper; universal lower bounds on the original solver are NOT inferred.

## Escape and resource ledger
The counter is intentionally easy: C_w^s(x)=max(0,x-s), computable with comparison/subtraction in O(w+log(s+1)) gates (truncate large s to the saturating case), and its terminal b=0 is immediate. A trap I(x)=[x=0] (dummy bits ignored) is polynomial-size. The delay graft is removable at the root under the eventual-readout promise. The inequality L+s*d>=t is about sampled-step count and explicit affine coordinate width; it does NOT force time Omega(L+s*d), since a source-specific C^s can be cheap. A fully materialized d-coordinate interface costs at least d output bits/ports, but implicit or streaming representations and arbitrary decision circuits are outside this lower bound.

Given explicit C,R, a supplied bounded-description lift phi,A,psi (complete bit length B), burn-in L and stride s, a correctness miter on original x checks phi(C^(L+s)(x))=A(phi(C^L(x))) and psi(phi(C^L(x)))=R(C^L(x)). Ordinary DAG unrolling and Tseitin encoding cost Q=soft-O((L+s+1)N+B), charging all copies, addressing and wiring; no free image-membership oracle. Under marked P=NP with fixed actual SAT exponent p, paid miter verification is soft-O(Q^p); bounded acquisition (candidate exists for all x) by fixed Sigma2 prefix extension costs Q^A(p) for some fixed A(p), with B included and L,s treated as numerical budgets, not binary lengths. No independent minima: same-run T includes acquisition, construction, failed candidates, output; peak S<=O(N+T) on the ordinary bit-machine model, CM<=O((T+1)(S+1)), and explicit output gates/ports charged in B. No sublinear S or CM established. If supplied fast-forward circuits are used, their acquisition/semantic correctness needs its own paid proof. No claim of unconditional efficient computation of phi, r or b. Direct sampled simulation and counter-specific arithmetic are alternative escape tests, not forced costs.

## Executed finite checks
All 256 four-state maps, all 16 readouts: 4096 pairs, 2128 globally settling. 42560 burn-in/stride profiles (L=0..4,s=1..4) checked exact r, 100352 shift-lift/readout coordinate checks, 42560 Krylov rank checks. All affine maps over F_2^d d=0..2, every nonempty invariant subset and all ambient Boolean readouts: 5346 cases, 3758 settling; no settling time above d. 14322 explicit counter jumps checked. Zero discrepancies. These tests do not certify arbitrary dimensions, runtime bounds or P vs NP. Reproducible Node.js checker:

```js
// Node.js; no dependencies. Exhaustive 4-state systems and small affine maps.
const eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const iter=(C,x,s)=>{for(let i=0;i<s;i++)x=C[x];return x};
const image=(C,Y)=>[...new Set(Y.map(x=>C[x]))].sort((a,b)=>a-b);
function settle(C,R,Y){
 let Z=Y;
 for(let t=0;t<=C.length;t++){
  if(Z.every(x=>R[x]===R[Z[0]]))return [t,R[Z[0]]];
  Z=image(C,Z);
 }
 return null;
}
function rank(rows){
 let basis=[];
 for(let a of rows){for(const b of basis)a=Math.min(a,a^b);
  if(a){basis.push(a);basis.sort((a,b)=>b-a)}}
 return basis.length;
}
function check(){let source=0,settled=0,profiles=0,coordinateChecks=0,rankChecks=0,affine=0,affineSettled=0,counter=0;
 for(let id=0;id<256;id++){
  let C=Array.from({length:4},(_,i)=>(id>>(2*i))&3);
  for(let mask=0;mask<16;mask++){
   const R=Array.from({length:4},(_,i)=>(mask>>i)&1);
   source++;const out=settle(C,R,[0,1,2,3]);if(!out)continue;
   settled++;const [t,b]=out;
   for(let L=0;L<=4;L++)for(let s=1;s<=4;s++){
    const Y=[...new Set(C.map((_,i)=>iter(C,i,L)))].sort((a,b)=>a-b);
    const F=C.map((_,i)=>iter(C,i,s));
    const r=Math.ceil(Math.max(0,t-L)/s);
    const actual=settle(F,R,Y);
    if(!eq(actual,[r,b]))throw Error('settling formula');profiles++;
    const q=x=>Array.from({length:r},(_,j)=>R[iter(F,x,j)]^b);
    for(const x of Y){
     const a=q(x),next=r?[...a.slice(1),0]:[];
     if(!eq(q(F[x]),next)||(r?(a[0]^b):b)!==R[x])throw Error('lift');
     coordinateChecks++;
    }
    const rows=Array.from({length:r},(_,j)=>Y.reduce((v,x,i)=>v|((R[iter(F,x,j)]^b)<<i),0));
    if(rank(rows)!==r)throw Error('Krylov rank');rankChecks++;
   }
  }
 }
 for(let d=0;d<=2;d++){const n=1<<d;
  for(let mat=0;mat<(1<<(d*d));mat++)for(let c=0;c<n;c++){
   const C=Array.from({length:n},(_,x)=>{let y=c;for(let i=0;i<d;i++)for(let j=0;j<d;j++)y^=(((mat>>(i*d+j))&1)*((x>>j)&1))<<i;return y});
   for(let set=1;set<(1<<n);set++){
    const Y=C.map((_,i)=>i).filter(i=>(set>>i)&1);
    if(Y.some(x=>!((set>>C[x])&1)))continue;
    for(let mask=0;mask<(1<<n);mask++){
     const R=C.map((_,i)=>(mask>>i)&1);
     affine++;const out=settle(C,R,Y);if(!out)continue;affineSettled++;
     if(out[0]>d)throw Error('affine settling bound');
    }
   }
  }
 }
 for(let w=1;w<=10;w++){const M=(1<<w)-1;
  for(let x=0;x<=M;x++)for(let s of [1,2,3,7,31,M,M+1]){
   let z=x;for(let j=0;j<s;j++)z=Math.max(0,z-1);
   if(z!==Math.max(0,x-s))throw Error('counter jump');counter++;
  }
 }
 return {source,settled,profiles,coordinateChecks,rankChecks,affine,affineSettled,counter,discrepancies:0};
}
console.log(JSON.stringify(check()));
```

## Coordination and barriers
Read AGENTS.md, research/coordination/CURRENT_HANDOFF.md (dated Nov 30; potentially stale), current commit metadata, CDM-1 report at 466dd4a0c669dde7e0347755fd2ebf8453397e81 (terminal quotient of fixed palette, not affine autonomous dynamics). No independent reconstruction of its PSPACE-hardness claim imported. Prior ITE-K1 and PCS-K1 distinguish terminal certificates from complete state; this result addresses polynomial horizons and exact readout realization, a different obligation. Gemini Drive parent query empty; Claude-hourly metadata surfaced Dec 3 review/status documents, not independently read; full external intake and native replay incomplete. Issue #328 fetched: 2500 comments; use role log under existing directive. No AGENTS, priority, ownership, schedules or release-gate changes.

Literature: finite field Koopman framework above; Murray-Williams easiness amplification https://doi.org/10.4230/LIPIcs.CCC.2017.8 (specific nonrelativizing near-linear size/space-uniform hypotheses, not imported here); M4RI public repository https://github.com/malb/m4ri (dense GF(2) linear algebra, not used in test). FLMV https://doi.org/10.1145/1101821.1101822 is a simultaneous time-space lower bound, not this interface dimension bound. This proof uses abstract finite maps and affine images; it works even with oracle-defined source maps and hence supplies no nonrelativization or nonalgebrization bypass, no natural-proofs bypass. No actual unrestricted Kannan/FLMV/higher-QSAT crossing. The first OPEN arrow is a source-specific root-decision contraction derived from actual ordinary SAT code with common charged exponent and same-run sublinear space, allowing removal of transient dependencies and nonlinear/implicit skips. Lower bounds on unnecessary transient reconstruction cannot close P vs NP. Maintain P!=NP primary lane and constructive counterexamples.

Proposed registry ID RLB-ASD-AFFINE-SETTLING: exact d_min=ceil(max(0,t-L)/s) for compulsory autonomous affine readout preservation, arbitrary nonlinear lift/decoder; max(lambda,sigma+delta)>=q on explicit padded saturating counter families t=N^(q+o(1))<=N^q; no unrestricted decision lower bound. Scope, proof, checks, escape and cost as above. General theorem, no native adapter/instance/hash/guard/parent certificate, no empirical physical memory measurement. Registry update attempted separately with current SHA and readback; if blocked, this entry remains pending.
