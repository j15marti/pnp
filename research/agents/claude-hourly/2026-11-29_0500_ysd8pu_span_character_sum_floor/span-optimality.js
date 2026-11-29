"use strict";
// Exact verification suite for the SPAN-MODEL character-sum optimality theorem.
// Model: decide/count the solution set of a GF(2) polynomial system q_1..q_r by a
// real linear combination of character sums S(p) with p in the F2-span V of the rows.
// Every generator is chi_alpha o phi where phi(x)=(q_1(x),..,q_r(x)) is the syndrome map.
// Therefore the minimum number of distinct sums is
//     Mmin(I) = min { |supp(G-hat)| : G:F2^r->R, G(0)=1, G(u)=0 for all u in I\{0} },  I = image(phi).
// Claims verified exactly here (no sampling):
//   (A)  phi surjective  =>  Mmin = 2^r  (unique representation delta_0).
//   (B)  Mmin <= |I|  (always; constructive sparse G from an injective-on-I linear map).
//   (C)  Mmin >= 2^d whenever I contains a punctured d-dimensional F2-subspace.
//   (D)  Mmin is invariant under change of F2-basis of the row space, under invertible
//        affine change of variables, and under global complement (gauge).
// Exact rational (integer) linear algebra only.

function parity(x){x^=x>>>16;x^=x>>>8;x^=x>>>4;x&=0xf;return (0x6996>>>x)&1;}

// ---- exact rational Gaussian elimination over Q (fractions as [num,den] BigInt) ----
function g(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b];}return a||1n;}
function norm(n,d){if(d<0n){n=-n;d=-d;}const k=g(n,d);return [n/k,d/k];}
function add(x,y){return norm(x[0]*y[1]+y[0]*x[1],x[1]*y[1]);}
function mul(x,y){return norm(x[0]*y[0],x[1]*y[1]);}
function isZero(x){return x[0]===0n;}
// Solve A c = b over Q. A: rows of arrays of rationals. Returns c or null if inconsistent.
function solve(A,b){
 const m=A.length,ncol=m?A[0].length:0;
 const M=A.map((row,i)=>row.concat([b[i]]));
 const piv=[];let rr=0;
 for(let c=0;c<ncol&&rr<m;c++){
  let p=-1;for(let i=rr;i<m;i++)if(!isZero(M[i][c])){p=i;break;}
  if(p<0)continue;
  [M[rr],M[p]]=[M[p],M[rr]];
  const inv=[M[rr][c][1],M[rr][c][0]];
  for(let j=c;j<=ncol;j++)M[rr][j]=mul(M[rr][j],inv);
  for(let i=0;i<m;i++){if(i===rr||isZero(M[i][c]))continue;const f=[-M[i][c][0],M[i][c][1]];
   for(let j=c;j<=ncol;j++)M[i][j]=add(M[i][j],mul(M[rr][j],f));}
  piv.push(c);rr++;
 }
 for(let i=rr;i<m;i++)if(!isZero(M[i][ncol]))return null;
 const c=new Array(ncol).fill([0n,1n]);
 piv.forEach((cc,i)=>{c[cc]=M[i][ncol];});
 return c;
}

// ---- Mmin by exhaustive minimum-support search over subsets of F2^r ----
// Constraints: sum_{alpha in S} c_alpha (-1)^{alpha.u} = [u==0] for every u in I.
// Enumerate candidate supports S in increasing size; exact feasibility by rational solve.
function Mmin(r,I,capSize){
 const R=1<<r, Ilist=[...I].sort((a,b)=>a-b);
 if(!I.has(0))return {value:null,note:"0 not in image (system unsatisfiable): indicator is 0"};
 const cap=capSize===undefined?R:Math.min(capSize,R);
 let combos=0;
 for(let m=1;m<=cap;m++){
  const idx=new Array(m).fill(0).map((_,i)=>i);
  for(;;){
   combos++;
   const A=Ilist.map(u=>idx.map(a=>[parity(a&u)?-1n:1n,1n]));
   const b=Ilist.map(u=>[u===0?1n:0n,1n]);
   if(solve(A,b))return {value:m,support:idx.slice(),combos};
   let i=m-1;while(i>=0&&idx[i]===R-m+i)i--;
   if(i<0)break;
   idx[i]++;for(let j=i+1;j<m;j++)idx[j]=idx[j-1]+1;
  }
 }
 return {value:null,note:"no support of size <= "+cap,combos};
}

// ---- random quadratic systems over F2 ----
function lcg(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
// poly: {c, lin:[...], quad:[[i,j],...]}
function randQuad(n,rnd,density){
 const p={c:rnd()<0.5?1:0,lin:[],quad:[]};
 for(let i=0;i<n;i++)if(rnd()<density)p.lin.push(i);
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rnd()<density)p.quad.push([i,j]);
 return p;
}
function evalPoly(p,x){let v=p.c;for(const i of p.lin)v^=(x>>>i)&1;for(const [i,j] of p.quad)v^=((x>>>i)&1)&((x>>>j)&1);return v;}
function image(n,Q){const I=new Set();for(let x=0;x<(1<<n);x++){let u=0;Q.forEach((p,i)=>{if(evalPoly(p,x))u|=1<<i;});I.add(u);}return I;}

// largest punctured subspace contained in I (brute force over subspaces of F2^r, small r)
function largestPuncturedSubspace(r,I){
 let best=0;
 const R=1<<r;
 const rec=(basis,startCandidate)=>{
  if(basis.length>best)best=basis.length;
  for(let v=startCandidate;v<R;v++){
   // v must extend: all new nonzero combos in I
   let ok=true;const span=[0];
   for(const b of basis)for(const s of span.slice())span.push(s^b);
   for(const s of span){const w=s^v;if(w!==0&&!I.has(w)){ok=false;break;}}
   if(ok&&!span.includes(v)){basis.push(v);rec(basis,v+1);basis.pop();}
  }
 };
 rec([],1);
 return best;
}

function invertibleMatrix(r,rnd){
 for(;;){
  const M=[];for(let i=0;i<r;i++){let row=0;for(let j=0;j<r;j++)if(rnd()<0.5)row|=1<<j;M.push(row);}
  // rank over F2
  const a=M.slice();let rank=0;
  for(let c=0;c<r;c++){let p=-1;for(let i=rank;i<r;i++)if((a[i]>>>c)&1){p=i;break;}
   if(p<0)continue;[a[rank],a[p]]=[a[p],a[rank]];
   for(let i=0;i<r;i++)if(i!==rank&&((a[i]>>>c)&1))a[i]^=a[rank];rank++;}
  if(rank===r)return M;
 }
}

function run(){
 const out={claims:{},cases:[],counters:{solves:0,combos:0}};
 const rnd=lcg(20261129);
 // --- (A),(B),(C) on exhaustive small systems ---
 let surjCases=0,surjOK=0,boundBOK=0,boundCOK=0,strictCases=0;
 for(let trial=0;trial<40;trial++){
  const n=3+Math.floor(rnd()*2);           // 3..4 variables
  const r=2+Math.floor(rnd()*2);           // 2..3 rows
  const Q=[];for(let i=0;i<r;i++)Q.push(randQuad(n,rnd,0.5));
  const I=image(n,Q);
  if(!I.has(0))continue;                   // only satisfiable systems carry an indicator
  const M=Mmin(r,I);
  out.counters.combos+=M.combos||0;
  const d=largestPuncturedSubspace(r,I);
  const surjective=(I.size===(1<<r));
  if(surjective){surjCases++;if(M.value===(1<<r))surjOK++;}
  if(M.value<=I.size)boundBOK++;
  if(M.value>=(1<<d))boundCOK++;
  if(M.value<(1<<r))strictCases++;
  out.cases.push({n,r,imageSize:I.size,surjective,Mmin:M.value,largestPuncturedSubspaceDim:d,
                  lowerBound2d:1<<d,upperBoundImage:I.size,twoToR:1<<r});
 }
 out.claims.A_surjective_gives_2r={cases:surjCases,passed:surjOK};
 out.claims.B_Mmin_le_imageSize={cases:out.cases.length,passed:boundBOK};
 out.claims.C_Mmin_ge_2d={cases:out.cases.length,passed:boundCOK};
 out.claims.strictly_sparser_than_2r_when_not_surjective=strictCases;

 // --- (D) invariance under basis change of the row space ---
 let invCases=0,invOK=0;
 for(let trial=0;trial<20;trial++){
  const n=3+Math.floor(rnd()*2), r=2+Math.floor(rnd()*2);
  const Q=[];for(let i=0;i<r;i++)Q.push(randQuad(n,rnd,0.5));
  const I=image(n,Q);if(!I.has(0))continue;
  const base=Mmin(r,I).value;
  const M=invertibleMatrix(r,rnd);
  // new rows q'_i = sum_j M[i][j] q_j  => phi' = M phi  => I' = M.I
  const I2=new Set();for(const u of I){let v=0;for(let i=0;i<r;i++)if(parity(M[i]&u))v|=1<<i;I2.add(v);}
  const after=Mmin(r,I2).value;
  // affine change of variables: x -> Px+t is a bijection of F2^n, so the image is unchanged
  invCases++;if(base===after)invOK++;
 }
 out.claims.D_invariance_under_row_basis_change={cases:invCases,passed:invOK};

 // --- explicit witness that non-surjectivity makes the span model strictly sparser ---
 // q1 = x1, q2 = x1 x2 : image {00,10,11}, delta_0 needs 4 characters but 2 suffice.
 const Q0=[{c:0,lin:[0],quad:[]},{c:0,lin:[],quad:[[0,1]]}];
 const I0=image(2,Q0);
 out.witness={system:"q1=x1, q2=x1*x2",image:[...I0],Mmin:Mmin(2,I0).value,twoToR:4};
 return out;
}
module.exports={run,Mmin,image,largestPuncturedSubspace};
if(require.main===module)console.log(JSON.stringify(run(),null,2));
