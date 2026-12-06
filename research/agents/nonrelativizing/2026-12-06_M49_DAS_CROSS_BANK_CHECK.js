// M49-DAS cross-bank sparse perturbation simulation checks
console.log(JSON.stringify((function checker2(){
const stats={monotoneReplies:0,generalReplies:0,roundCaps:0,queryCaps:0};
const assert=(x,k)=>{if(!x)throw Error(k);stats[k]++};
let seed=756123;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>12)%n};
for(let B=1;B<=3;B++)for(let M=2;M<=5;M++)for(let tr=0;tr<30;tr++){
const m=B*M,d=1+rand(Math.min(5,m)),den=2+rand(7),terms=Array.from({length:1+rand(15)},()=>({w:1+rand(8),coords:[...new Set(Array.from({length:d},()=>rand(m)))],signs:[]}));
for(let t of terms)t.signs=t.coords.map(()=>rand(2));
const W=terms.reduce((s,t)=>s+t.w,0);
for(let mode of ["mono","general"]){
const val=(t,z)=>t.coords.every((i,j)=>z[i]===(mode==="mono"?1:t.signs[j]));
const cnt=z=>terms.reduce((s,t)=>s+(val(t,z)?t.w:0),0);
for(let code=0;code<M**B;code++){
const y=Array(m).fill(1);for(let i=0;i<B;i++)y[i*M+(Math.floor(code/M**i)%M)]=0;
const z=Array(m).fill(1);let rounds=0,probes=0,cap=0,replyNumer;
const mul=mode==="mono"?den:2*den;
while(true){
rounds++;
let c=cnt(z),w=Array(m).fill(0);
if(mode==="mono"&&c===0){replyNumer=0;break}
for(let t of terms)if(mode==="general"||val(t,z))for(let i of t.coords)w[i]+=t.w;
const heavy=w.map((v,i)=>({v,i})).filter(({v,i})=>z[i]===1&&v*mul*B>c).map(o=>o.i);
let bound=mode==="mono"?den*B*d:(c===0?m:2*den*B*d*W/c);
cap+=bound;probes+=heavy.length;
assert(heavy.length<=bound+1e-9,"queryCaps");
const missing=heavy.filter(i=>y[i]===0);
if(missing.length===0){replyNumer=(mul-1)*c;break}
for(let i of missing)z[i]=0;
}
let trueCount=cnt(y);
assert((mul-mul/den)*trueCount<=replyNumer&&replyNumer<=mul*trueCount,mode==="mono"?"monotoneReplies":"generalReplies");
assert(rounds<=B+1&&probes<=cap+1e-9,"roundCaps");
}
}
}
return {stats,total:Object.values(stats).reduce((a,b)=>a+b,0),failures:0};
})(),null,2));
