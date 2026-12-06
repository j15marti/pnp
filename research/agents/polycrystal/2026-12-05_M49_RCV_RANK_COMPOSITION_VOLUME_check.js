function main(){
"use strict";
let seed=20261205>>>0;
const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
const assert=(b,m)=>{if(!b)throw Error(m)};
const words=(d,j)=>Array.from({length:d**j},(_,v)=>Array.from({length:j},()=>{let x=v%d;v=Math.floor(v/d);return x}));
const sum=a=>a.reduce((x,y)=>x+y,0);
const H=a=>{const n=sum(a);return a.reduce((h,c)=>h+(c?-c/n*Math.log2(c/n):0),0)};
const mix=(x)=>{x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0};
let out={configs:0,replays:0,tailChecks:0,entropyChecks:0,zeroBudgetBijections:0,coverChecks:0,volumeChecks:0,examples:[]};
for(let d=2;d<=6;d++)for(let j=1;j<=4;j++){
 const W=words(d,j),N=W.length,max=j*(d-1),volume=Array(max+1).fill(0);
 for(const a of W)volume[sum(a)]++;
 let acc=0;for(let t=0;t<=max;t++){acc+=volume[t];volume[t]=acc}
 let poly=[1];for(let k=0;k<j;k++){let v=Array(poly.length+d-1).fill(0);for(let t=0;t<poly.length;t++)for(let r=0;r<d;r++)v[t+r]+=poly[t];poly=v}
 acc=0;for(let t=0;t<=max;t++){acc+=poly[t];assert(acc===volume[t],"volume");out.volumeChecks++}
 for(let trial=0;trial<12;trial++){
  const s=trial===0?0:trial%4,q=trial===0?0:Math.floor(trial/3)%4,salt=rnd();
  // A source-dependent nonlinear cache, arbitrary late one-bit reply functions,
  // and scheduling/guess order adaptively dependent on all acquired information.
  function run(id,cache,provided,counts){
   let src=id===null?null:W[id],f=Array(j).fill(0),done=Array(j).fill(false),ans=Array(j).fill(-1),used=Array.from({length:j},()=>new Set()),replies=[],trace=[],state=mix(salt^cache),t=0;
   while(done.some(v=>!v)){
    if(replies.length<q){
     let r=src?mix(id^state^Math.imul(replies.length+1,0x9e3779b1))&1:provided[replies.length];
     replies.push(r);state=mix(state^r^0x98765)
    }
    let blocks=done.flatMap((v,b)=>v?[]:[b]);let b=blocks[state%blocks.length];
    let choices=Array.from({length:d},(_,k)=>k).filter(k=>!used[b].has(k));
    let g=choices[mix(state^0x123456)%choices.length];used[b].add(g);
    let hit=src?src[b]===g:f[b]===counts[b];
    if(hit){done[b]=true;ans[b]=g}else f[b]++;
    trace.push([b,g,Number(hit)]);state=mix(state^Math.imul(1+g+b*d,31)^Number(hit));t++;
    assert(t<=j*d,"termination");
   }
   while(replies.length<q)replies.push(0);
   return {f,ans,replies,trace};
  }
  const seen=new Set(),freq=Array(max+1).fill(0),marg=Array.from({length:j},()=>Array(d).fill(0));let nf=0;
  for(let id=0;id<N;id++){
   const c=s?mix(id^salt)%2**s:0,r=run(id,c,null,null),z=run(null,c,r.replies,r.f);
   assert(JSON.stringify(r.trace)===JSON.stringify(z.trace)&&JSON.stringify(z.ans)===JSON.stringify(W[id]),"replay");
   const key=JSON.stringify([c,r.replies,r.f]);assert(!seen.has(key),"injective");seen.add(key);out.replays++;
   freq[sum(r.f)]++;r.f.forEach((v,b)=>marg[b][v]++);nf+=sum(r.f);
  }
  acc=0;for(let t=0;t<=max;t++){acc+=freq[t];assert(acc<=2**(s+q)*volume[t],"tail");out.tailChecks++;if(!s&&!q)assert(acc===volume[t],"zero budget exact")}
  if(!s&&!q)out.zeroBudgetBijections++;
  assert(s+q+marg.reduce((v,a)=>v+H(a),0)+1e-9>=j*Math.log2(d),"entropy");out.entropyChecks++;
  if(d===4&&j===3&&trial===0)out.examples.push({d,j,s,q,meanFailures:nf/N,volume,freq});
  out.configs++;
 }
}
for(const [d,j] of [[2,2],[3,2],[2,3]]){
 const W=words(d,j),N=W.length,max=j*(d-1);
 const dist=(x,c)=>sum(x.map((v,i)=>(v-c[i]+d)%d));
 let opt=Array(max+1).fill(0),aggregate=Array(max+1).fill(0);
 for(const a of W)for(const b of W){
  const f=W.map(x=>Math.min(dist(x,a),dist(x,b)));
  for(let t=0;t<=max;t++){
   const V=W.filter(x=>sum(x)<=t).length,hit=f.filter(v=>v<=t).length;
   assert(hit<=Math.min(N,2*V),"cover upper");aggregate[t]+=hit;opt[t]=Math.max(opt[t],hit);out.coverChecks++;
  }
 }
 for(let t=0;t<=max;t++){const V=W.filter(x=>sum(x)<=t).length;assert(aggregate[t]===N*(N*N-(N-V)**2),"random cover mean");out.coverChecks++}
 out.examples.push({d,j,K:2,optimalCovered:opt,sourceCount:N});
}
return out;
}
console.log(JSON.stringify(main(), null, 2));
