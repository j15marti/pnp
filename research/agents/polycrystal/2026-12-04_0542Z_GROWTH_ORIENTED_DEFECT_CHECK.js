// Standalone independent finite checker; no dependency. Run: node this_file.js
function check(){
 const assert=(v)=>{if(!v)throw Error("assertion failure")};
 const tuples=(x,n)=>Array.from({length:x**n},(_,i)=>Array.from({length:n},(_,j)=>1+Math.floor(i/x**j)%x));
 const yes=(d,v)=>d*(v[0]-v[1])>0||d*(v[0]-v[2])>0;
 let local=0,edge=0,graphs=0,orientationChecks=0;
 for(const x of [3,4])for(const d of [-1,1])for(let mask=0;mask<8;mask++){
  const r=[0,1,2].map(i=>(mask>>i)&1);
  const E=d===1?[[1,0],[2,0]]:[[0,1],[0,2]];
  const hard=E.every(([u,v])=>r[u]<=r[v]);
  const soft=d===1?!(r[1]&&r[2]):!!(r[1]||r[2]);
  const T=tuples(x,3).filter(v=>yes(d,v));let closed=true;
  for(const a of T)for(const b of T){const v=a.map((z,i)=>r[i]?Math.max(z,b[i]):Math.min(z,b[i]));closed=closed&&yes(d,v);local++}
  assert(closed===(hard&&soft));orientationChecks++;
  if(hard)for(const [u,v] of E){const S=tuples(x,3).filter(a=>a[u]<a[v]);for(const a of S)for(const b of S){const c=a.map((z,i)=>r[i]?Math.max(z,b[i]):Math.min(z,b[i]));assert(c[u]<c[v]);edge++}}
 }
 for(let n=2;n<=4;n++){
  const E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)E.push([i,j]);
  for(let mask=0;mask<2**E.length;mask++){
   const H=E.filter((e,i)=>(mask>>i)&1);
   let k=1;while(!tuples(k,n).some(v=>H.every(([a,b])=>v[a]!==v[b])))k++;
   let h=1;while(!tuples(h,n).some(v=>H.every(([a,b])=>Math.abs(v[a]-v[b])>=2)))h++;
   assert(h===2*k-1);graphs++;
  }
 }
 return {local,edge,graphs,orientationChecks};
}
console.log(JSON.stringify(check()));
