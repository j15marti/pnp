// Finite controls, not asymptotic proof or SAT implementation.
function check(){
 let counts={caps:0,frontier:0,global:0,support:0};
 const assert=(x,k)=>{if(!x)throw Error(k);counts[k]++};
 let seed=123456789;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 function comps(n,k){if(k===1)return [[n]];let a=[];for(let i=0;i<=n;i++)for(const t of comps(n-i,k-1))a.push([i,...t]);return a}
 for(let r=0;r<512;r++){
  let A=Array.from({length:3},()=>Array.from({length:3},()=>rng()%9));
  // Values on a finite mixed-strategy grid; lower=max-min over pure cols, upper=min-max over pure rows.
  function bounds(a,b){
   let lo=-1,hi=Infinity;
   for(const x of comps(12,a))lo=Math.max(lo,Math.min(...Array.from({length:b},(_,j)=>x.reduce((s,v,i)=>s+v*A[i][j],0))));
   for(const y of comps(12,b))hi=Math.min(hi,Math.max(...Array.from({length:a},(_,i)=>y.reduce((s,v,j)=>s+v*A[i][j],0))));
   return [lo,hi];
  }
  let lo=bounds(2,3),hi=bounds(3,2);
  assert(lo[0]<=lo[1]&&hi[0]<=hi[1],"caps");
  assert(lo[0]<=hi[1],"caps");
  assert(!(lo[0]>48&&hi[1]<48),"caps");
 }
 for(let C=1;C<=10;C++)for(let G=0;G<=60;G++)for(let B=0;B<=60;B++)for(let D=B;D<=60;D+=7){
  if((G-B)**2<=C*(G+B))assert(G<=D+C+Math.sqrt(2*C*D)+1e-9,"frontier");
 }
 for(let m of [4,8,16,32,64,128,256,512,1024]){
  assert(4*(m-1)/(m+4*(m-1))>=.75,"global");
  for(let t=1;t<=m;t++){
   let v=4*(t-1)/(m+4*(t-1));
   assert((v>=2/3-1e-12)===(2*(t-1)>=m),"support");
   assert((v>=.75-1e-12)===(4*(t-1)>=3*m),"support");
  }
 }
 for(let m of [4,8])for(const x of comps(8,m)){
  let t=x.filter(v=>v>0).length, mx=Math.max(...x), mn=4*(8-mx)/(m*mx+4*(8-mx));
  assert(mn<=4*(t-1)/(m+4*(t-1))+1e-12,"global");
 }
 return counts;
}
console.log(check());
