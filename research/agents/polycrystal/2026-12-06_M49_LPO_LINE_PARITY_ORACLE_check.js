// M49-LPO: dependency-free exact finite-field regression checks.
// Run: node 2026-12-06_M49_LPO_LINE_PARITY_ORACLE_check.js
"use strict";
const count={lines:0,anchor:0,decode:0,sensitivity:0,probe:0,preprocess:0,sweep:0};
function check(ok,key){if(!ok)throw new Error("failed "+key);count[key]++}
function pc(x){let c=0;while(x){x&=x-1;c++}return c}
function parity(x){return pc(x)&1}
for(const [q,mod,n] of [[4,7,1],[4,7,2],[8,11,2],[8,11,3],[8,11,4],[16,19,3]]){
 const K=2**n,V=q**n,L=(V-1)/(q-1),M=V-K;
 function mul(a,b){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&q)a^=mod}return r}
 function tr(a){let r=a,v=a;for(let i=2;i<q;i*=2){v=mul(v,v);r^=v}return r}
 const lambda=Array.from({length:q},(_,i)=>i).find(i=>tr(i)===1);
 function vec(i,base){return Array.from({length:n},()=>{let v=i%base;i=Math.floor(i/base);return v})}
 function idx(v){return v.reduceRight((a,b)=>a*q+b,0)}
 const B=Array.from({length:K},(_,i)=>vec(i,2)), P=Array.from({length:V},(_,i)=>vec(i,q));
 const anchors=new Set(B.map(idx));
 const off=P.map((v,i)=>i).filter(i=>!anchors.has(i));
 const dirs=P.filter(v=>v.find(x=>x!==0)===1);
 check(dirs.length===L,"lines");
 const shift=(a,t,x)=>idx(a.map((v,i)=>v^mul(t,x[i])));
 const mask=P.map(z=>B.reduce((m,u,j)=>{
   let y=lambda;for(let i=0;i<n;i++)y=mul(y,u[i]?z[i]:1^z[i]);
   return m|(tr(y)<<j)},0));
 const extra=P.map(z=>tr(mul(lambda,mul(z[0],z[0])^z[0])));
 // Extra term vanishes on Boolean anchors and has even parity on every line.
 for(let j=0;j<K;j++){
   check(mask[idx(B[j])]===(1<<j)&&extra[idx(B[j])]===0,"anchor");
   let seen=new Set();
   for(const d of dirs){
     let r=0,e=0,hit=false;
     for(let t=0;t<q;t++){let z=shift(B[j],t,d);r^=mask[z];e^=extra[z];
       if(t){seen.add(z);if((mask[z]>>j)&1){check(!anchors.has(z),"sensitivity");hit=true}}}
     check(r===0&&e===0&&hit,"lines");
   }
   check(seen.size===V-1,"lines");
   check(off.filter(z=>(mask[z]>>j)&1).length>=L,"sensitivity");
   if(n>=2){let d=[1,2,...Array(n-2).fill(0)],r=0,e=0;
     for(let t=1;t<q;t++){let z=shift(B[j],t,d);check(!anchors.has(z),"decode");r^=mask[z];e^=extra[z]}
     check(r===(1<<j)&&e===0,"decode");
   }
 }
 // A nonlinear choice of extension: add extra iff f(0) AND f(1).
 // The actual adaptive evaluator queries only the coefficients it needs,
 // plus the two source bits for that nonlinear toggle when extra is nonzero.
 function evalAt(f,z){let reads=mask[z],v=parity(f&reads);
   if(extra[z]){reads|=1;if(f&1){reads|=2;v^=(f>>1)&1}}
   return [v,reads]}
 if(n<=3){
  for(let f=0;f<2**K;f++){let sum=0;
   for(let z of off){let [v,reads]=evalAt(f,z);sum+=pc(reads);
     for(let j=0;j<K;j++){let w=evalAt(f^(1<<j),z)[0];
       check(v===w||((reads>>j)&1),"probe")}}
   check(sum>=K*L,"probe");
  }
 }
 const caps=K<=8?Array.from({length:2**K},(_,i)=>i):[0,1,3,255,65535];
 for(const pre of caps){
   const cost=mask.map(m=>pc(m&~pre));
   const sum=off.reduce((a,z)=>a+cost[z],0);
   check(sum>=(K-pc(pre))*L,"preprocess");
   if(pre===0||pre===1||pre===3){
     let sweep=0;
     for(const x of P)for(let t=1;t<q;t++)sweep+=cost[shift(B[0],t,x)];
     check(sweep===(q-1)*cost.reduce((a,b)=>a+b,0),"sweep");
     check(pc(pre)*V+sweep>=K*(V-1),"sweep");
   }
 }
}
console.log(JSON.stringify(count));
