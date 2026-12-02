# PLS-1 | Parametric linear-system projection after affine-control conditioning
2026-12-02 06:00 Pacific | Structural Gate Contraction | PROVED WITH SCOPE; independent external reconstruction pending. P vs NP OPEN.

Intake: AGENTS.md blob 1f921b4eac731793d1caec06f91ecd0f18a87937; CURRENT_HANDOFF.md blob f9eb1a35f78fb6170b6d23029fd30f47a1064519; latest commits through debd3ae3fcc6bd4343bbf4e8976225aa339571f4; read CPF-1 commit 8ff50cec3216fcb88081ad7c4936f072b60b6238. Parent ACG-1. Abstract ordinary circuit model; native benchmark intake and external reviewer intake incomplete. No source claims beyond checked scope.

## Theorem (unconditional)
Given an explicit Boolean circuit C(x,y), history x of m bits, select one operand per AND in XOR/NOT/AND basis. Replace AND outputs by variables and let u consist of y and these outputs. Let r be rank of selected control rows over u. Condition on their basis values c, and put a=(x,c), d=m+r. Retain all gate equations, control basis equations, and output requirement. Each branch is exactly a system (A0+sum_j a_j A_j)u=b(a) over GF(2), with RHS coordinate polynomials of degree <=2 (Boolean squares reduced). Coefficients are explicit single bits. Let t be rank of vertical stack of all A_j, j>=1. This parameter is distinct from r and from PH depth k or hardness h.

Choose t independent rows V spanning the stacked rows. Factor A_j=U_j V by Gaussian elimination. Put v=Vu and K=[A0; V]. The original system is equivalent to K u=[b(a)+sum_j a_j U_j v; v]. Introduce feature vector w=(1,a_j,a_i a_j for i<j,v_l,a_j v_l) of length D=1+d+binom(d,2)+(d+1)t. There is a fixed explicit binary matrix H such that RHS=Hw. Compute linear equations E w=0 defining the projection of K u=Hw onto w by ordinary Gaussian elimination, and retain an independent row basis of E of size <=D. This projection is exact: the discarded pivot equations can always be solved for pivot coordinates of u. Thus for each fixed a, residual E w(a,v)=0 is an affine system in only t variables with at most D equations. No independent branch minima or lost compatibility.

An ordinary Boolean circuit computes the residual coefficients using O(D^2) gates, then checks consistency using O(D(t+1)^2) gates by inserting rows into t pivot slots, eliminating against occupied slots and storing a new pivot when first available. At a fixed a each slot stores t+1 bits and one occupied bit, updates use ordinary multiplexers/XOR. A nonzero RHS in an all-zero row is exactly inconsistency. The residual in x, existentially eliminating both c and v, has gates O(2^r [D^2+D(t+1)^2]). Universal elimination is via complement of existential output-zero. The gate bound is nonuniform with respect to the supplied source; uniform construction is separately charged. This is a refinement of the dense B^3 2^r bound, not a universal quasilinear compiler.

If d=O(log N), this becomes O(2^r (t+1)^3 polylog N). In particular if B is polynomial in original N, t<=B^(1/3) and d=O(log N), the gate bound is tilde-O(B 2^r). At t=0 the residual before eliminating c is a conjunction of at most 1+d+binom(d,2) quadratic equations. No SAT calls. Example separating r and t: C(x,y)=XOR_i (x_i AND y_i), choose x_i controls; r=0, t=m, yet existential output-one is simply OR_i x_i. Large t is not a computational lower bound.

## Hardness comparison
For fixed h the canonical F_h on m=floor(h log_2 N) active bits with zero padding (or ignoring remaining bits) is in Delta_3^P by selecting the lexicographically first table avoiding circuits of size O(2^m/m^3), using Sigma_2 prefix-extension queries. Counting gives C(F_h)>=Omega(2^m/m^3), truth-table circuit gives O(2^m), hence b(h)=h. For any existential ordinary source representing F_(2h) with r<=c log N and t<=N^(delta+o(1)), the above bound forces 2h<=c+3delta. This is an unconditional restriction on the source profile, not on all SAT algorithms. Stable registry candidate RLB-PLS-PARAMETRIC-RANK; requested coordinator append, no shared-file overwrite.

MARKED CONTRADICTION ASSUMPTION: Assume ordinary P=NP and fix one uniform deterministic ordinary SAT implementation T(Q)=O(Q^p), arbitrary finite p>=1 fixed before h,k. If this implies existential source representations for F_(2h) with r<=C(p) log N and t<=N^(h/3+A(p)+o(1)), and source construction charged, then b(2h)<=h+C(p)+3A(p), contradiction for a fixed h larger than C(p)+3A(p). The first OPEN implication is deriving those structural existence bounds (not merely checking supplied ranks) from the actual solver. No such implication established. END MARKED ASSUMPTION.

## Charged resources
N original encoded length, B>=N includes supplied source and selected controls, d,t=O(B). Explicit matrices for all coefficient slices, feature equations and projection occupy O(B^3) bits; ordinary indexed bit-cost implementation with conservative tilde-O(B^4) preprocessing time by dense row elimination and basis factorization, tilde-O(B^3) space. Serial branch evaluation adds tilde-O(2^r [D^2+D(t+1)^2]) time, with workspace within tilde-O(B^3) because <=O(B) independent projection rows are stored even if D larger. Full ordinary residual materialization requires additional output storage and writing time, not combined with serial space. All failed acquisition, discovery, communication, query construction, routing, and decoding add actual cost A; only inside the marked assumption add sum_j O(1+Q_j^p) for actual explicit calls. General simultaneous S<=O(N+T), CM<=(T+1)(S+1); tighter serial core CM<=T*S with above workspace when no extra acquisition. Nonuniform gate count excludes source acquisition by definition, not a uniform evaluator bound. Conservative ordinary multitape gate simulation of actual paid run O((N+T+1)^2).

DvM doi:10.4230/DagSemProc.06111.20 pp7-8 Eq(3)-(4), Lemma5, Theorem7 visually inspected: deterministic all-input QSAT_k same-model exclusion tau_k+(k-1)sigma_k<k. Current source acquisition and dense workspace do not deliver this. FLMV doi:10.1145/1101821.1101822 excludes c<golden ratio with small simultaneous space. Cai-Watanabe doi:10.1137/S0097539703422716 proves fixed-h Sigma2 circuit lower bounds with hardness-dependent evaluation costs. No actual unrestricted forbidden-region entry. Gate-level affine identities fail for opaque oracle gates (all-zero vs hidden one needs 2^m Boolean queries); algebraic extension access changes that adversary, so no algebrization bypass. Representation-dependent t is not a constructive large useful truth-table property for arbitrary small circuits; no natural-proofs bypass. No ETH/SETH, FP=#P or crypto premise.

## Reproducible finite test
The seeded JavaScript below ran 600 systems, 4640 history comparisons, 89032 potential brute-force assignments, max 10 retained rows, zero discrepancies. The count of potential assignments is not the actual number visited because some() short circuits. Test verifies factored parametric systems and projection, not uniform source acquisition or general asymptotic claims.
```js
let seed=20261202;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
function vec(n){return Array.from({length:n},()=>rand(2));}
function dot(a,b){return a.reduce((s,v,i)=>s^(v&b[i]),0);}
function xor(a,b){return a.map((v,i)=>v^b[i]);}
function proj(rows,n){
 let p=0;
 for(let j=0;j<n;j++){let k=rows.findIndex((r,i)=>i>=p&&r[j]);if(k<0)continue;
 [rows[p],rows[k]]=[rows[k],rows[p]];
 for(let i=p+1;i<rows.length;i++)if(rows[i][j])rows[i]=xor(rows[i],rows[p]);p++;}
 return rows.slice(p).map(r=>r.slice(n));
}
function consistent(rows,n){return proj(rows.map(r=>r.slice()),n).every(r=>r[0]===0);}
function bits(x,m){return Array.from({length:m},(_,i)=>(x>>i)&1);}
let cases=0,checks=0,brute=0,maxRows=0;
for(let trial=0;trial<600;trial++){
 let m=1+rand(4), n=1+rand(6), t=rand(n+1), l=1+rand(10);
 let V=Array.from({length:t},(_,i)=>Array.from({length:n},(_,j)=>j<t?+(i===j):rand(2)));
 let A0=Array.from({length:l},()=>vec(n)), U=Array.from({length:l},()=>Array.from({length:m},()=>vec(t)));
 let pairs=[];for(let i=0;i<m;i++)for(let j=i+1;j<m;j++)pairs.push([i,j]);
 let q=1+m+pairs.length,D=q+(m+1)*t;
 let B=Array.from({length:l},()=>vec(q));
 let rows=A0.map((a,i)=>[...a,...B[i],...Array(t).fill(0),...U[i].flat()]);
 for(let j=0;j<t;j++){let r=Array(n+D).fill(0);V[j].forEach((v,k)=>r[k]=v);r[n+q+j]=1;rows.push(r);}
 let K=proj(rows,n),basis=[];
 for(let r of K){r=r.slice();for(let b of basis){let j=b.indexOf(1);if(r[j])r=xor(r,b);}if(r.some(Boolean))basis.push(r);}
 if(basis.length>D)throw Error("row count");
 maxRows=Math.max(maxRows,basis.length);cases++;
 for(let a=0;a<1<<m;a++){
 let x=bits(a,m), w=[1,...x,...pairs.map(([i,j])=>x[i]&x[j])];
 let direct=A0.map((r,i)=>[...r.map((b,j)=>b^U[i].reduce((s,u,k)=>s^(x[k]&dot(u,V.map(v=>v[j]))),0)),dot(B[i],w)]);
 let residual=basis.map(r=>[...Array.from({length:t},(_,j)=>r[q+j]^x.reduce((s,b,k)=>s^(b&r[q+t+k*t+j]),0)),dot(r.slice(0,q),w)]);
 let truth=Array.from({length:1<<n},(_,u)=>bits(u,n)).some(u=>direct.every(r=>dot(r.slice(0,n),u)===r[n]));
 if(truth!==consistent(direct,n)||truth!==consistent(residual,t))throw Error("mismatch");
 checks++;brute+=1<<n;
 }
}
console.log({cases,checks,brute,maxRows,discrepancies:0});
```

Receiver: Algebraic Boolean Identities / Proof Synthesis. Delta extracts A_j, Sigma proposes controls, Theta performs fixed projection, Pi verifies linear identities and basis completeness, G switches methods on large t, CLOCK charges acquisition and complete bit costs. Next: source-specific proof of small variation rank, or a new low-rank update lemma that avoids even the t^3 cost. No public release.
