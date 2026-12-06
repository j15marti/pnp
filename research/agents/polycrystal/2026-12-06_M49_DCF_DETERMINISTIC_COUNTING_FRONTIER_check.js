/* M49-DCF checker. Run with Node.js. Finite controls only. */
const checker = function checker(){
const assert=(x,m)=>{if(!x)throw Error(m)}
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p}
const pop=x=>{let p=0;while(x){p++;x&=x-1}return p}
let seed=0x13579bdf;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function reduce(rows,n){let a=rows.slice(),r=0;for(let j=0;j<n;j++){let k=r;while(k<a.length&&!(a[k]>>j&1))k++;if(k===a.length)continue;[a[k],a[r]]=[a[r],a[k]];for(let i=0;i<a.length;i++)if(i!==r&&(a[i]>>j&1))a[i]^=a[r];r++}return {a,r}}
function count(rows,n){let {a,r}=reduce(rows,n);return a.some(x=>x===(1<<n))?0:2**(n-r)}
function solve(rows,n){let {a,r}=reduce(rows,n);if(a.some(x=>x===(1<<n)))return null;let x=0;for(let i=0;i<r;i++){let mask=a[i]&((1<<n)-1);if(a[i]>>n&1)x|=mask&-mask}return x}
function kernel(rows,n){let {a,r}=reduce(rows,n),p=0,base=[];for(let i=0;i<r;i++){let x=a[i]&-a[i];p|=x}for(let j=0;j<n;j++)if(!(p>>j&1)){let x=1<<j;for(let i=0;i<r;i++)if(a[i]>>j&1)x|=a[i]&-a[i];base.push(x)}return base}
function convolution(u,l){let z=0;for(let i=0;l;l>>=1,i++)if(l&1)z^=u<<i;return z}
function lift(m,n,rows,target){const vdim=m+n-1,N=m+vdim,vmask=(1<<vdim)-1,umask=(1<<m)-1
// Put v first; eliminate v only. Remaining rows are constraints on u.
let packed=rows.map(x=>((x>>m)&vmask)|((x&umask)<<vdim)|((x>>N&1)<<N))
let {a,r}=reduce(packed,vdim),compatible=a.slice(r).map(x=>x>>vdim)
let B=rows.map(x=>(x>>m)&vmask),ker=kernel(B,vdim),bad=[]
for(let l=1;l<(1<<n);l++){let eq=[];for(let k of ker){let t=0;for(let j=0;j<m;j++)if(parity(k&convolution(1<<j,l)))t|=1<<j;eq.push(t)}bad.push(eq)}
const total=p=>count(compatible.concat(p),m), cost=p=>bad.reduce((s,b)=>s+count(compatible.concat(p,b),m),0)
assert(cost([])<total([]),"initial union count")
let prefix=[],u=0
for(let j=0;j<m;j++){let p0=prefix.concat(1<<j),p1=prefix.concat((1<<j)|(1<<m));let t0=total(p0),t1=total(p1),c0=cost(p0),c1=cost(p1)
assert(t0+t1===total(prefix)&&c0+c1===cost(prefix),"count splitting")
let take1=!t0||(t1&&c1*t0<c0*t1);prefix=take1?p1:p0;if(take1)u|=1<<j;assert(cost(prefix)<total(prefix),"conditional expectation")}
assert(cost(prefix)===0,"bad u")
let veq=rows.map(x=>((x>>m)&vmask)|(((x>>N&1)^parity(x&umask&u))<<vdim))
for(let i=0;i<n;i++)veq.push((u<<i)|((target>>i&1)<<vdim))
let v=solve(veq,vdim);assert(v!==null,"linear lift");let point=u|(v<<m)
for(let x of rows)assert(parity((x&((1<<N)-1))&point)===(x>>N&1),"flat")
for(let i=0;i<n;i++)assert(parity((u<<i)&v)===(target>>i&1),"target")
return point}
let lifts=0, flats=0, pp=0, ppcomparisons=0, affinePairs=0, flatChecks=0, curveChecks=0
for(let m=2;m<=6;m++)for(let n=1;n<=Math.min(m,3);n++)for(let c=0;c<=m-n;c++)for(let trial=0;trial<12;trial++){
 let N=2*m+n-1,point=rnd(1<<N),rs=[];while(rs.length<c){let x=rnd(1<<N);if(reduce(rs.concat(x),N).r>rs.length)rs.push(x)}
 rs=rs.map(x=>x|(parity(x&point)<<N));flats++;for(let z=0;z<(1<<n);z++){lift(m,n,rs,z);lifts++}}
for(let n=1;n<=3;n++)for(let f=0;f<(1<<(1<<n));f++){
 let best=1<<(n+2),target=pop(f);for(let mask=0;mask<(1<<(n+2));mask++)for(let b=0;b<2;b++){let err=0;for(let x=0;x<(1<<(n+2));x++){let val=(f>>(x&((1<<n)-1))&1)*((x>>n&1)&(x>>(n+1)&1));err+=val^(parity(mask&x)^b)}best=Math.min(best,err);ppcomparisons++}
 assert(best===target,"counting floor");pp++}
const pc16=Array.from({length:65536},(_,i)=>pop(i))
function bigpop(x){let z=0;while(x){z+=pc16[Number(x&65535n)];x>>=16n}return z}
function truth(N,fn){let x=0n;for(let i=0;i<(1<<N);i++)if(fn(i))x|=1n<<BigInt(i);return x}
function q(x,J){let z=0;for(let j=0;j<J;j++)z^=(x>>(2*j)&1)&(x>>(2*j+1)&1);return z}
for(let J=1;J<=2;J++){
 let N=2*(J+1),sz=1<<N,full=(1n<<BigInt(sz))-1n,aff=Array.from({length:sz},(_,k)=>truth(N,x=>parity(x&k))),Q=truth(N,x=>q(x,J)),D=truth(N,x=>q(x>>(2*J),1)),sum=Q^D,fs=aff.concat(aff.map(x=>x^full))
 let best=0;for(let a of fs)for(let b of fs){best=Math.max(best,sz-bigpop((a^Q)|(b^D)));affinePairs++}
 assert(best*8===3*sz*(1+2**(-J)),"joint zero gate")
 // Enumerate every affine flat by splitting on every linear form.
 let seen=new Set([full]),queue=[full];for(let i=0;i<queue.length;i++){let F=queue[i],s=bigpop(F),c=N-Math.log2(s)
  let min=s;for(let a of fs)min=Math.min(min,bigpop((a^sum)&F))
  if(c<=J)assert(min/s>=.5*(1-2**(c-J-1)),"scalar rank floor")
  if(c===1){let joint=0;for(let a of fs){let corrA=Math.abs(s-2*bigpop((a^Q)&F));joint=Math.max(joint,corrA)} // also validate each of three max biases separately
   let maxD=0,maxSum=0;for(let a of fs){maxD=Math.max(maxD,Math.abs(s-2*bigpop((a^D)&F)));maxSum=Math.max(maxSum,Math.abs(s-2*bigpop((a^sum)&F)))}
   assert((joint+maxD+maxSum)/s<=1+3*2**(-J),"hyperplane joint bound")
  }
  flatChecks++
  if(s>1)for(let a of aff){let A=F&a,B=F^A;if(A&&B){if(!seen.has(A)){seen.add(A);queue.push(A)}if(!seen.has(B)){seen.add(B);queue.push(B)}}}
 }
}
for(let J=1;J<=8;J++)for(let g=0;g<=J+1;g++){let sz=1<<(2*(J+1)),err=0;for(let x=0;x<sz;x++){let D=q(x>>(2*J),1),Q=q(x,J),outD=g?D:0,outQ=g?q(x,Math.min(J,g-1)):0;if(D!==outD||Q!==outQ)err++}
 let expected=g===0?5/8-3/8*2**(-J):g===J+1?0:.5*(1-2**(g-J-1));assert(err/sz===expected,"sharp upper");curveChecks++}
return {flats,lifts,ppFunctions:pp,ppcomparisons,affinePairs,flatChecks,curveChecks,failures:0}
};
console.log(JSON.stringify(checker(),null,2));
