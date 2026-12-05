/* Exact GF(16) Newton recovery; exhaustive reference oracle with materialized residual table, not a performance model. */
function check(){
let seed=123456789;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
function mul(a,b){let c=0;for(let i=0;i<4;i++){if(b&1)c^=a;b>>=1;a<<=1;if(a&16)a^=19;}return c}
function pow(a,n){let r=1;while(n){if(n&1)r=mul(r,a);a=mul(a,a);n>>=1}return r}
function tuples(k,d){let arr=[[]];for(let i=0;i<d;i++)arr=arr.flatMap(a=>Array.from({length:k},(_,j)=>[...a,j]));return arr}
function basis(A,j,z){let p=1;for(let i=0;i<j;i++)p=mul(p,mul(z^A[i],pow(A[j]^A[i],14)));return p}
function val(A,terms,x,r){let v=Array(r).fill(0);for(const [alpha,c] of terms){let p=1;for(let j=0;j<x.length;j++)p=mul(p,basis(A,alpha[j],x[j]));for(let j=0;j<r;j++)v[j]^=mul(p,c[j]);}return v}
let stats={fixtures:0,coefficients:0,prefixQueries:0,oracleGridChecks:0,gridChecks:0,interpolationChecks:0,capRejections:0,signedDenseControls:0};
function assert(x){if(!x)throw Error("assertion failed")}
for(let trial=0;trial<90;trial++){
let k=2+rnd(3),d=1+rnd(3),r=1+rnd(3),A=Array.from({length:k},(_,j)=>j),grid=tuples(k,d),w=Math.ceil(Math.log2(k)),bitlen=w*d;let codes=grid.map(a=>a.reduce((s,j)=>s+j.toString(2).padStart(w,"0"),""));
let coeff=grid.map(a=>[a,Array.from({length:r},()=>rnd(4)===0?1+rnd(15):0)]).filter(t=>t[1].some(Boolean));
let truth=grid.map(a=>val(A,coeff,a.map(j=>A[j]),r));
function recover(cap){let out=[],res=truth.map(v=>v.slice());function exists(prefix){stats.prefixQueries++;for(let j=0;j<grid.length;j++)if(codes[j].startsWith(prefix)){stats.oracleGridChecks++;if(res[j].some(Boolean))return true;}return false;}
while(exists("")){if(out.length===cap)return null;let prefix="";for(let j=0;j<bitlen;j++)prefix+=exists(prefix+"0")?"0":"1";let idx=codes.indexOf(prefix);assert(idx>=0);let c=res[idx].slice();out.push([grid[idx],c]);for(let j=0;j<grid.length;j++){let v=val(A,[[grid[idx],c]],grid[j].map(i=>A[i]),r);for(let i=0;i<r;i++)res[j][i]^=v[i];}}return out}
let got=recover(coeff.length);assert(JSON.stringify(got)===JSON.stringify(coeff));stats.fixtures++;stats.coefficients+=got.length;
if(coeff.length){assert(recover(coeff.length-1)===null);stats.capRejections++}
for(let j=0;j<grid.length;j++){assert(JSON.stringify(val(A,got,grid[j].map(i=>A[i]),r))===JSON.stringify(truth[j]));stats.gridChecks++}
let a=Array.from({length:d},()=>rnd(16)),z=Array.from({length:d},()=>rnd(16)),sum=Array(r).fill(0);for(let l=1;l<16;l++){let v=val(A,got,a.map((x,i)=>x^mul(l,z[i])),r);for(let i=0;i<r;i++)sum[i]^=v[i]}assert(JSON.stringify(sum)===JSON.stringify(val(A,got,a,r)));stats.interpolationChecks++;
}
for(let m=1;m<=4;m++){let n=2*m,L=1<<n;for(let flip=0;flip<L;flip++){let a=Array.from({length:L},(_,x)=>{x^=flip;for(let j=0;j<m;j++)if(((x>>(2*j))&3)===3)return 0;return 1});for(let j=0;j<n;j++)for(let x=0;x<L;x++)if(x&(1<<j))a[x]^=a[x^(1<<j)];let expected=1;for(let j=0;j<m;j++)expected*=((flip>>(2*j))&3)===0?2:3;assert(a.filter(Boolean).length===expected);assert(a[L-1]===1);stats.signedDenseControls++}}
return stats
}
console.log(JSON.stringify(check(), null, 2));
