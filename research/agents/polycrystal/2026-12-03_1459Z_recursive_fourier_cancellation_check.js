'use strict';
function checker(){
 let seed=151503;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const spin=(x,i)=>1-2*((x>>i)&1);
 function table(a){return Array.from({length:1<<a.length},(_,x)=>-Math.abs(a.reduce((s,v,i)=>s+v*spin(x,i),0)))}
 function walsh(t){let f=t.slice();for(let h=1;h<f.length;h*=2)for(let i=0;i<f.length;i+=2*h)for(let j=i;j<i+h;j++){let a=f[j],b=f[j+h];f[j]=a+b;f[j+h]=a-b;}return f}
 let four=0,wide=0,dpTests=0,subsetChecks=0,pointwise=0,gadget=0,nonempty=0,vectorTests=0;
 const vals=[-3,-2,-1,1,2,3];
 for(let a of vals)for(let b of vals)for(let c of vals)for(let d of vals){
  let v=[a,b,c,d],w=v.map(Math.abs).sort((a,b)=>b-a),f=walsh(table(v));
  let q=Math.sign(a*b*c*d)*Math.max(0,Math.min(8*w[3],4*(w[1]+w[2]+w[3]-w[0])));
  assert(f[15]===q,"quartic formula");four++;
 }
 for(let j=0;j<600;j++){
  let n=1+rand(10),v=Array.from({length:n},()=>vals[rand(6)]),f=walsh(table(v));
  let quad=f.every((a,i)=>pop(i)<=2||a===0),w=v.map(Math.abs),dom=2*Math.max(...w)>=w.reduce((a,b)=>a+b,0);
  assert(quad===(n<=3||dom),"arbitrary star classification");wide++;
 }
 function select(vectors,weights){
  let dim=vectors[0].length,zero=Array(dim).fill(0),key=v=>v.join(",");
  let dp=new Map([[key(zero),{v:zero,score:0,mask:0}]]);
  for(let i=0;i<vectors.length;i++){let next=new Map(dp);for(let a of dp.values()){
   let v=a.v.map((x,j)=>x+vectors[i][j]),k=key(v),score=a.score+weights[i];
   if(!next.has(k)||next.get(k).score<score)next.set(k,{v,score,mask:a.mask|(1<<i)});
  }dp=next;}return dp.get(key(zero));
 }
 for(let j=0;j<300;j++){
  let n=2+rand(9),a=Array.from({length:n},()=>Array.from({length:4},()=>vals[rand(6)])),fs=a.map(v=>walsh(table(v))),q=fs.map(f=>[f[15]]),weights=Array.from({length:n},()=>1+rand(5)),r=select(q,weights),best=0;
  for(let s=0;s<(1<<n);s++){let v=0,w=0;for(let i=0;i<n;i++)if((s>>i)&1){v+=q[i][0];w+=weights[i]}if(v===0)best=Math.max(best,w);subsetChecks++}
  assert(best===r.score,"DP score");if(r.mask)nonempty++;
  let f=Array(16).fill(0),t=Array(16).fill(0);
  for(let i=0;i<n;i++)if((r.mask>>i)&1){let a0=table(a[i]);for(let x=0;x<16;x++){f[x]+=fs[i][x];t[x]+=a0[x]}}
  assert(f[15]===0,"quartic sum");
  for(let x=0;x<16;x++){let s=0;for(let k=0;k<16;k++)if(pop(k)<=2)s+=f[k]*(pop(x&k)%2?-1:1);assert(s===16*t[x],"pointwise contraction");pointwise++}
  dpTests++;
 }
 for(let j=0;j<60;j++){
  let n=3+rand(6),a=Array.from({length:n},()=>Array.from({length:5},()=>vals[rand(6)])),fs=a.map(v=>walsh(table(v))),hi=Array.from({length:32},(_,i)=>i).filter(i=>pop(i)>=4),q=fs.map(f=>hi.map(i=>f[i])),weights=Array.from({length:n},()=>1+rand(5)),r=select(q,weights),best=0;
  for(let s=0;s<(1<<n);s++){let v=hi.map(()=>0),w=0;for(let i=0;i<n;i++)if((s>>i)&1){v=v.map((x,k)=>x+q[i][k]);w+=weights[i]}if(v.every(x=>x===0))best=Math.max(best,w);subsetChecks++}
  assert(r.score===best,"vector DP");vectorTests++;
 }
 const nae=(a,b,c)=>(1+a*b+b*c+c*a)/4;
 for(let eta of [-1,1])for(let a of [-1,1])for(let b of [-1,1])for(let g of [-1,1]){
  let best=Infinity;
  for(let p of [-1,1])for(let q of [-1,1])for(let u=0;u<16;u++){
   let clauses=[[a,eta*b,p],[a,eta*b,-p],[-a,-eta*b,q],[-a,-eta*b,-q]],e=0;
   clauses.forEach(([x,y,z],i)=>{let v=spin(u,i);e+=nae(x,y,v)+nae(-v,z,g)});
   best=Math.min(best,e);
  }
  assert(best===(1+eta*a*b)/2,"faithful pair gadget");gadget++;
 }
 let pair=walsh(table([1,1,1,1])).map((v,i)=>v+walsh(table([1,1,1,-1]))[i]);
 assert(pair[15]===0&&pair[0]===-48&&pair[3]===-16&&pair[5]===-16&&pair[6]===-16,"planted pair");
 return {four,wide,dpTests,vectorTests,subsetChecks,pointwise,nonempty,gadget,failures:0};
}
console.log(JSON.stringify(checker(),null,2));
