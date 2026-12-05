'use strict';
function checker(){
const pc=x=>{let n=0;while(x){x&=x-1;n++}return n}, parity=x=>pc(x)%2;
let counts={cosets:0,range_checks:0,raw_dp:0,dense_dp:0,entropy_maps:0,cache_fibers:0,large_controls:[]}, seed=1234509;
const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
function assert(a,msg){if(!a)throw Error(msg)}
function verify(V,m,full=true){
 const all=(1<<m)-1, n=V.length;
 let d=m+1;for(let s=1;s<=all;s++)if(pc(s)<d&&V.every(x=>(x&s)!==0))d=pc(s);
 let dual=m+1;for(let s=1;s<=all;s++)if(pc(s)<dual&&V.every(x=>parity(x&s)===1))dual=pc(s);
 assert(d===dual,"dual");counts.cosets++;
 for(let t=1;t<=all;t++){let j=pc(t),hit=V.filter(x=>x&t).length;if(j<d)assert(hit*2**j<=n*(2**j-1),"majorization");counts.range_checks++}
 function dp(W,dense,memo){const key=W.join(",");if(memo.has(key))return memo.get(key);
   if(W.reduce((a,x)=>a&x,all)!==0){memo.set(key,[0,0]);return [0,0]}
   let best=[Infinity,Infinity];for(let t=1;t<=all;t++){if(!dense&&pc(t)!==1)continue;const L=W.filter(x=>!parity(x&t)),R=W.filter(x=>parity(x&t));if(!L.length||!R.length)continue;
    const a=dp(L,dense,memo),b=dp(R,dense,memo);
    best=[Math.min(best[0],1+Math.max(a[0],b[0])),Math.min(best[1],W.length+a[1]+b[1])];
   }memo.set(key,best);return best;
 }
 const mr=new Map(),md=new Map(),raw=dp(V,false,mr);
 assert(raw[0]===d-1&&raw[1]===n*(d===1?0:2-2**(2-d)),"raw");
 counts.raw_dp+=mr.size;
 if(full){let dense=dp(V,true,md);assert(dense[0]===Math.ceil(Math.log2(d)),"dense");counts.dense_dp+=md.size}
 if(m<=3){const freq=Array(m).fill(0);function maps(j){if(j===n){const a=freq.slice().sort((x,y)=>y-x);let sum=0;for(let t=1;t<d;t++){sum+=a[t-1];assert(sum*2**t<=n*(2**t-1),"output majorization")};counts.entropy_maps++;return}
 for(let i=0;i<m;i++)if(V[j]&(1<<i)){freq[i]++;maps(j+1);freq[i]--}}
 maps(0)}
 return d;
}
function cosets(m){const lim=1<<m, sub=new Map([["0",[0]]]);for(const V of sub.values()){for(let x=1;x<lim;x++)if(!V.includes(x)){let W=[...V,...V.map(v=>v^x)].sort((a,b)=>a-b);sub.set(W.join(","),W)}}const out=new Map();for(const V of sub.values())for(let b=1;b<lim;b++)if(!V.includes(b)){const W=V.map(v=>v^b).sort((a,b)=>a-b);out.set(W.join(","),W)}return [...out.values()]}
for(let m=1;m<=4;m++)for(const V of cosets(m)){verify(V,m);for(let t=1;t<(1<<m);t++){for(let bit=0;bit<2;bit++){const W=V.filter(x=>parity(t&x)===bit);if(W.length){verify(W,m,false);counts.cache_fibers++}}}}
for(let i=0;i<150;i++){const m=5, vs=[0];let V=vs;for(let j=0;j<3;j++){let x=rng()%32;if(!V.includes(x))V=[...V,...V.map(v=>v^x)]}let b=rng()%32;if(V.includes(b))continue;verify(V.map(x=>x^b).sort((a,b)=>a-b),m)}
for(let m of [12,16,20]){let best=null;for(let t=0;t<12;t++){let n=m/2, A=Array.from({length:m},()=>rng()>>>(32-n)), b=rng()>>>(32-m), min=m;for(let x=0;x<(1<<n);x++){let r=b;for(let i=0;i<m;i++)if(parity(A[i]&x))r^=1<<i;min=Math.min(min,pc(r))}
 if(!min)continue;let d=m+1;for(let s=1;s<(1<<m);s++){if(pc(s)>=d||!parity(s&b))continue;let r=0;for(let i=0;i<m;i++)if(s&(1<<i))r^=A[i];if(!r)d=pc(s)}
 if(!best||Math.min(d,min)>Math.min(best.dual,best.min_weight))best={m,dual:d,min_weight:min,A,b};
 }counts.large_controls.push(best)}
return counts;
}
console.log(JSON.stringify(checker(),null,2));
