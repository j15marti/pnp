// FRC-SOI-CBR finite controls, no asymptotic proof.
"use strict";
function run(){
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const assert=(b)=>{if(!b)throw Error("assertion");};
let replayChecks=0,endpointChecks=0,tamperChecks=0,frontierChecks=0;
// Toy deterministic two-cell machine. An instruction specifies target cell a
// and whether its new value is old value XOR 1 or the other cell value.
const step=(m,ins)=>{let a=ins&1;return {a,v:ins&2?m[1-a]:1^m[a]};};
const apply=(m,w)=>{let x=m.slice();x[w.a]=w.v;return x;};
const prior=(start,W,t,a)=>{for(let s=t-1;s>=0;s--)if(W[s].a===a)return W[s].v;return start[a];};
const verify=(start,ins,W,end)=>W.length===ins.length&&W.every((w,t)=>eq(w,step([prior(start,W,t,0),prior(start,W,t,1)],ins[t])))&&end.every((v,a)=>v===prior(start,W,W.length,a));
for(let initial=0;initial<4;initial++)for(let code=0;code<256;code++){
let ins=Array.from({length:4},(_,t)=>(code>>(2*t))&3),start=[initial&1,initial>>1],m=start.slice(),history=[m],W=[];
for(const i of ins){let w=step(m,i);W.push(w);m=apply(m,w);history.push(m);}
for(let lo=0;lo<4;lo++)for(let hi=lo+1;hi<=4;hi++){
let local=W.slice(lo,hi),ops=ins.slice(lo,hi),a=history[lo],b=history[hi];
assert(verify(a,ops,local,b));replayChecks++;
for(let cell=0;cell<2;cell++){let wrong=b.slice();wrong[cell]^=1;assert(!verify(a,ops,local,wrong));endpointChecks++;}
for(let i=0;i<local.length;i++){let bad=local.map(x=>({...x}));bad[i].v^=1;assert(!verify(a,ops,bad,b));tamperChecks++;}
}
}
for(let p of [1,1.1,Math.SQRT2,1.5,2,3,5])for(let k=0;k<=20;k++)for(let l=0;l<=20;l++){
let prod=p*p*(k+l),sum=p**4*Math.max(k,l);
if(p>=Math.SQRT2)assert(prod<=sum+1e-9);
if(k===l&&k>0&&p<Math.SQRT2)assert(sum<prod);
frontierChecks++;
}
return {replayChecks,endpointChecks,tamperChecks,frontierChecks};
}
console.log(JSON.stringify(run()));