// Finite semantic checks only; no physical performance claim.
function check(){
let stats={projectionRanks:0,fingerprintInstances:0,fingerprintEvaluations:0,linearLeafChecks:0};
let seed=29183;const rnd=q=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%q};
function run(n,w,poly){
const Q=1<<w;function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&Q)a^=poly}return c}function pow(a,e){let r=1;while(e){if(e&1)r=mul(r,a);a=mul(a,a);e>>=1}return r}const inv=a=>{if(!a)throw Error("zero");return pow(a,Q-2)};
const y=Array.from({length:n},(_,i)=>i),x=y.map(i=>i^n);
const A=x.map(i=>y.map(j=>inv(i^j)));
const dot=(a,b)=>a.reduce((s,v,j)=>s^mul(v,b[j]),0);
const prod=(z,l)=>l.reduce((a,j)=>mul(a,z^j),1);
const D=y.slice(1).reduce((a,j)=>mul(a,j),1), C=prod(x[0],y);
function rank(M){const B=M.map(r=>r.slice());let k=0;for(let j=0;j<B[0].length&&k<B.length;j++){let i=k;while(i<B.length&&!B[i][j])i++;if(i===B.length)continue;[B[i],B[k]]=[B[k],B[i]];const a=inv(B[k][j]);for(let c=j;c<B[k].length;c++)B[k][c]=mul(B[k][c],a);for(let h=k+1;h<B.length;h++){const b=B[h][j];for(let c=j;c<B[h].length;c++)B[h][c]^=mul(b,B[k][c]);}k++}return k}
const G=[...Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j))),...A];
for(let m=1;m<(1<<(2*n));m++){const rows=G.filter((_,i)=>m>>i&1);if(rank(rows)!==Math.min(n,rows.length))throw Error("MDS");stats.projectionRanks++}
const Z=Array.from({length:Q-2*n},(_,i)=>2*n+i);
const P=Z.map(z=>[y.map(j=>mul(prod(z,y),inv(z^j))),x.map(j=>mul(mul(prod(z,x),mul(C,inv(D))),inv(z^j)))]);
function trial(U,V){const member=A.every((r,i)=>dot(r,U)===V[i]);let matches=0;for(const [a,b] of P){if(dot(a,U)===dot(b,V))matches++;stats.fingerprintEvaluations++}if(member?matches!==Z.length:matches>n-1)throw Error("fingerprint");stats.fingerprintInstances++}
function vec(k){return Array.from({length:n},()=>{let r=k%Q;k=Math.floor(k/Q);return r})}
if(n===2&&Q===8){for(let u=0;u<Q**n;u++)for(let v=0;v<Q**n;v++)trial(vec(u),vec(v));}
else if(n===2){for(let u=0;u<Q**n;u++){const U=vec(u);trial(U,A.map(r=>dot(r,U)));trial(Array(n).fill(0),U)}}
else {for(let i=0;i<1500;i++){const U=Array.from({length:n},()=>rnd(Q)),V=i%2?A.map(r=>dot(r,U)):Array.from({length:n},()=>rnd(Q));trial(U,V)}}
if(n===2&&Q===8){for(let k=0;k<Q**(2*n);k++){let h=Array.from({length:2*n},()=>{let v=k%Q;k=Math.floor(k/Q);return v});break} // check all one-row query affine kernels by dimension, and a concrete nonmember in each kernel
for(let code=0;code<Q**(2*n);code++){let k=code;const h=Array.from({length:2*n},()=>{let r=k%Q;k=Math.floor(k/Q);return r});let found=false;for(let j=0;j<2*n&&!found;j++){const v=Array(2*n).fill(0);v[j]=1;if(dot(h,v)===0&&!A.every((r,i)=>dot(r,v.slice(0,n))===v[n+i]))found=true;}for(let j=0;j<2*n&&!found;j++)for(let k=j+1;k<2*n&&!found;k++){const v=Array(2*n).fill(0);v[j]=h[k];v[k]=h[j];if(v.some(Boolean)&&dot(h,v)===0&&!A.every((r,i)=>dot(r,v.slice(0,n))===v[n+i]))found=true}if(!found)throw Error("linear kernel");stats.linearLeafChecks++}}
}
run(2,3,11);run(2,5,37);run(4,6,67);return stats
}
console.log(check());
