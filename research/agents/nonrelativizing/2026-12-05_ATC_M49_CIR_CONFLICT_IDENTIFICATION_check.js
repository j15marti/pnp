// ATC-M49-CIR finite checker; node file.js
"use strict";
let seed=20261205;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
function assert(x){if(!x)throw Error("assertion")}
let counts={graphs:0,orientations:0,shift:0,policy:0,replay:0,algebra:0};
for(let n=1;n<=5;n++){
 const E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)E.push([i,j]);
 const all=(1<<n)-1;
 for(let g=0;g<(1<<E.length);g++){
  const edges=E.filter((_,i)=>(g>>i)&1), independent=[];
  for(let s=0;s<=all;s++)if(edges.every(([u,v])=>!((s>>u&1)&&(s>>v&1))))independent.push(s);
  const compatible=new Set();
  for(let o=0;o<(1<<edges.length);o++){
   let s=all;edges.forEach(([u,v],i)=>{s&=~(1<<((o>>i&1)?v:u))});
   compatible.add(s);assert(independent.includes(s));counts.orientations++;
  }
  const minCover=sets=>{let dp=Array(all+1).fill(n+1);dp[0]=0;for(let mask=0;mask<=all;mask++)for(let s of sets)dp[mask|s]=Math.min(dp[mask|s],dp[mask]+1);return dp[all]};
  assert(minCover(compatible)===minCover(independent));counts.graphs++;
 }
}
for(let n=2;n<=128;n++){const col=(i,j)=>31-Math.clz32(i^j);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){assert(col(i,j)!==col(j,k));counts.shift++}}
for(let m=1;m<=7;m++){
 const N=1<<m, B=(y,u,v)=>+(y===u);
 for(let trial=0;trial<120;trial++){
  const s=rnd(m+1),b=rnd(4),q=rnd(N+1);
  const snaps=Array.from({length:N},()=>rnd(1<<s)),opaque=Array.from({length:N},()=>rnd(1<<b));
  const run=(y,z,h,forced=false)=>{let state=(Math.imul(z+1,1779033703)^Math.imul(h+7,1013904223)^trial)>>>0, first=-1, hit=-1,steps=0;
   for(let i=0;i<q;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;
    if(i>0&&state%17===0)break;
    let u=state%N,v=(state>>>12)%N;if(u===v)v=(v+1)%N;if(u>v)[u,v]=[v,u];
    let ans=forced?0:B(y,u,v);steps++;
    if(ans&&first<0){first=i;hit=u}
    state=(state^(ans?0x9e3779b9:0))>>>0;
   }return {out:state%N,first,hit,steps}};
  const success=new Map();
  for(let y=0;y<N;y++){let z=snaps[y],h=opaque[y],r=run(y,z,h),base=run(y,z,h,true);
   if(r.first>=0)assert(r.hit===y);else assert(r.out===base.out&&r.steps===base.steps);
   counts.replay++;
   if(r.out===y){let key=z+":"+h;success.set(key,(success.get(key)||0)+1)}
  }
  for(let v of success.values())assert(v<=q+1);
  assert([...success.values()].reduce((a,b)=>a+b,0)<=Math.min(N,2**(s+b)*(q+1)));counts.policy++;
 }
 for(let y=0;y<N;y++)for(let j=0;j<m;j++){let parity=0;for(let u=0;u<N-1;u++)if((u>>j)&1)parity^=B(y,u,N-1);
  if(y===N-1)parity^=1;assert(parity===(y>>j&1));counts.algebra++}
}
console.log(JSON.stringify(counts));
