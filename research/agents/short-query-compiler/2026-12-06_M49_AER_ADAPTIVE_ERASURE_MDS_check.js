/* M49-AER checker: finite semantic controls, not an asymptotic proof. */
function main(){
let checks={minors:0,partialUniform:0,erasure:0,monotone:0,adaptive:0,escape:0};
function assert(ok,msg){if(!ok)throw Error(msg)}
const pop=x=>{let c=0;while(x){x&=x-1;c++}return c}
function gf(w,poly){let q=1<<w;let mul=(a,b)=>{let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&q)a^=poly}return z};let inv=a=>{if(!a)throw Error("zero inverse");for(let b=1;b<q;b++)if(mul(a,b)===1)return b;throw Error("not a field")};return{q,mul,inv}}
function det(A,F){let a=A.map(r=>r.slice()),n=a.length;for(let j=0;j<n;j++){let k=j;while(k<n&&!a[k][j])k++;if(k===n)return false;[a[k],a[j]]=[a[j],a[k]];let u=F.inv(a[j][j]);for(let k=j+1;k<n;k++){let c=F.mul(a[k][j],u);for(let l=j;l<n;l++)a[k][l]^=F.mul(c,a[j][l])}}return true}
const inds=(mask,n)=>Array.from({length:n},(_,i)=>i).filter(i=>(mask>>i)&1);
for(let [w,poly,n] of [[2,7,2],[3,11,4],[4,19,8]]){
let F=gf(w,poly),M=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>F.inv(i^(n+j))));
for(let a=1;a<1<<n;a++)for(let b=1;b<1<<n;b++)if(pop(a)===pop(b)){assert(det(inds(a,n).map(i=>inds(b,n).map(j=>M[i][j])),F),"Cauchy minor");checks.minors++}
if(n>4)continue;
let total=F.q**n;
for(let rows=1;rows<1<<n;rows++)for(let mask=0;mask<1<<n;mask++){
let I=inds(rows,n),J=inds(mask,n);if(n-J.length<I.length)continue;
let hist=new Map();
for(let z=0;z<total;z++){let u=z,x=Array.from({length:n},()=>{let v=u%F.q;u=Math.floor(u/F.q);return v});let out=0;I.forEach((i,k)=>{let v=0;for(let j=0;j<n;j++)v^=F.mul(M[i][j],x[j]);out|=(v&1)<<k});let a=J.reduce((s,j)=>s*F.q+x[j],0),key=a*(1<<I.length)+out;hist.set(key,(hist.get(key)||0)+1)}
assert(hist.size===F.q**J.length*(1<<I.length),"uniform support");for(let v of hist.values()){assert(v===total/hist.size,"uniform count");checks.partialUniform++}
}
}
let seed=0x0b0a5;function rnd(k){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%k}
for(let trial=0;trial<120;trial++){
let n=4,N=1<<n,states=Array.from({length:N},()=>rnd(4));
let fs=Array.from({length:4},()=>Array.from({length:n},()=>{let terms=Array.from({length:1+rnd(5)},()=>rnd(N));return x=>+terms.some(t=>(x&t)===t)}));
let avgErr=0,avgL=0,errMass=0,hidden=0;
for(let x=0;x<N;x++)for(let i=0;i<n;i++){
let f=fs[states[x]][i],xi=(x>>i)&1,val=f(x),err=+(val!==1-xi);
for(let y=0;y<N;y++)if((x&y)===x){assert(f(x)<=f(y),"monotonicity");checks.monotone++}
let known=0,ones=0,path=0;
while(f(ones)!==f(ones|((N-1)^known))){let rem=inds((N-1)^known,n),j=rem[(ones+pop(known)+i)%rem.length];known|=1<<j;ones|=x&(1<<j);path|=1<<j}
assert(f(ones)===val,"adaptive evaluation");checks.adaptive++;
let L=pop(path&~(1<<i));avgErr+=err;avgL+=L;
for(let mask=0;mask<N;mask++)if(mask&(1<<i)){
let lower=x&~mask,upper=lower|mask;
let a=f(lower),b=f(upper),pred=a===1?0:b===0?1:-1;
assert(!(a===1&&b===0),"contradictory certificate");
if(!err&&!(mask&path&~(1<<i)))assert(pred===xi,"actual path guarantees certificate");
if(pred!==-1&&pred!==xi)assert(err,"wrong certificate implies actual wrong");
errMass+=pred===-1?.5:+(pred!==xi);hidden++;checks.erasure++;
}
}
let count=N*n;assert(errMass/hidden<=avgErr/count+0.25*avgL/count+1e-9,"erasure average bound")
}
for(let x=0;x<32;x++)for(let y=0;y<32;y++)if(pop(x)===pop(y)&&(x&y)===x){assert(x===y,"weight antichain");checks.escape++}
return checks
}
console.log(main());
