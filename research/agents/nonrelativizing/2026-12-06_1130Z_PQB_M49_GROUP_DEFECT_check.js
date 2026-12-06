function runChecks(){
const id=[0,1,2,3,4], a=[1,2,3,4,0], b=[1,0,3,2,4];
const mul=(x,y)=>x.map((_,i)=>x[y[i]]);
const inv=x=>x.map((_,i)=>x.indexOf(i));
const eq=(x,y)=>x.every((v,i)=>v===y[i]);
let seed=1234567;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
let count={prefix:0,noncommuting:0,sparseHash:0,adjacent:0,parityGroup:0};
const check=(v,key)=>{if(!v)throw Error(key);count[key]++};
check(!eq(mul(a,b),mul(b,a)),"noncommuting");
const pool=[id,a,b,mul(a,b),mul(b,a),inv(a),mul(a,mul(b,a))];
for(let s=0;s<400;s++){
 let T=1+rnd(45), w=Array.from({length:T},()=>pool[rnd(pool.length)]), c=Array.from({length:T+1},()=>pool[rnd(pool.length)]);
 let list=[];for(let i=1;i<=T;i++){let d=mul(mul(c[i-1],w[i-1]),inv(c[i]));if(!eq(d,id))list.push([i,d])}
 let truth=id;
 for(let t=0;t<=T;t++){if(t)truth=mul(truth,w[t-1]);let correction=id;for(let [i,d] of list)if(i<=t)correction=mul(correction,d);
 check(eq(mul(mul(inv(c[0]),correction),c[t]),truth),"prefix");}
}
const primes=n=>{let p=[];for(let v=2;p.length<n;v++){let ok=true;for(let d=2;d*d<=v;d++)if(v%d===0){ok=false;break}if(ok)p.push(v)}return p};
function recover(S,T,K){
 let m=Math.ceil(Math.log2(T+1)),R=1+K*(K-1)/2*m;
 for(let p of primes(R)){
  // Simulate nonadaptive existential replies, rather than a SAT engine.
  let buckets=[];let good=true;
  for(let r=0;r<p;r++){let entries=S.filter(i=>i%p===r);if(!entries.length)continue;let value=0;
   for(let j=0;j<m;j++){let one=entries.some(i=>((i>>j)&1)===1),zero=entries.some(i=>((i>>j)&1)===0);
    if(one&&zero)good=false;if(one)value+=2**j;
   }buckets.push(value);
  }
  if(good)return buckets.sort((x,y)=>x-y);
 }
 throw Error("no isolating prime");
}
for(let mask=0;mask<65536;mask++){let S=[];for(let j=0;j<16;j++)if(mask&(1<<j))S.push(j+1);if(S.length>3)continue;let R=recover(S,16,3);check(JSON.stringify(R)===JSON.stringify(S),"sparseHash")}
for(let T=2;T<=128;T++)for(let j=1;j<T;j++){let p=0;for(let t=1;t<=T;t++){p^=Number(t===j||t===j+1);check(p===Number(t===j),"adjacent")}}
const dm=(x,y)=>[(x[0]+(x[1]?-y[0]:y[0])+4)%4,x[1]^y[1]];
for(let z=0;z<400;z++){let w=Array.from({length:1+rnd(24)},()=>[rnd(4),rnd(2)]);let prod=[0,0],sum=0,s=0;for(let [r,b] of w){prod=dm(prod,[r,b]);sum=(sum+(s?-r:r)+4)%4;s^=b;check(prod[0]===sum&&prod[1]===s,"parityGroup")}}
return count;
}
console.log(JSON.stringify(runChecks()));
