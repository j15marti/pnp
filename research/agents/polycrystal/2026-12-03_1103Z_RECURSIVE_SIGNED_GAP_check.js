"use strict";
// Exact small integer tests; run with node.
function run(){
  let seed=81235;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const assert=(b,m)=>{if(!b)throw Error(m)};
  function flowMin(unary,edges,fixed){
    const n=unary.length,s=n,t=n+1,N=n+2,C=Array.from({length:N},()=>Array(N).fill(0));
    let base=0;const u=unary.slice();
    for(const [i,j,w] of edges){
      const a=fixed[i],b=fixed[j];
      if(a!==undefined&&b!==undefined)base+=w*(a!==b);
      else if(a!==undefined||b!==undefined){const k=a===undefined?i:j,f=a===undefined?b:a;if(f)base+=w;u[k]+=f?-w:w}
      else {assert(w>=0,"uncovered negative edge");C[i][j]+=w;C[j][i]+=w}
    }
    for(let i=0;i<n;i++){if(fixed[i]!==undefined)base+=u[i]*fixed[i];else if(u[i]>=0)C[i][t]+=u[i];else{base+=u[i];C[s][i]-=u[i]}}
    for(;;){const p=Array(N).fill(-1),q=[s];p[s]=s;for(let k=0;k<q.length&&p[t]<0;k++){const i=q[k];for(let j=0;j<N;j++)if(C[i][j]>0&&p[j]<0){p[j]=i;q.push(j)}}
      if(p[t]<0)return base;let f=Infinity;for(let j=t;j!==s;j=p[j])f=Math.min(f,C[p[j]][j]);for(let j=t;j!==s;j=p[j]){C[p[j]][j]-=f;C[j][p[j]]+=f}base+=f}
  }
  function solve(n,edges,columns){
    // vertices 0..n-1; 0 is fixed anchor, supplied pattern already gauged to all +.
    const S=new Set(),M=[],u=Array(n).fill(0);
    for(const [i,j,w] of edges)if(w<0&&i&&j&&!S.has(i)&&!S.has(j)){S.add(i);S.add(j)}
    for(const c of columns){const a=c.slice(1);if(a.some(x=>x>0)&&a.some(x=>x<0))M.push(c);else for(let i=1;i<n;i++)u[i]-=Math.abs(c[i])}
    const A=[...S];let best=Infinity,calls=0;
    for(let m=0;m<2**M.length;m++){const v=u.slice();for(let j=0;j<M.length;j++)for(let i=1;i<n;i++)v[i]-=((m>>j)&1?1:-1)*M[j][i];
      for(let a=0;a<2**A.length;a++){const fixed={0:0};A.forEach((i,j)=>fixed[i]=(a>>j)&1);best=Math.min(best,flowMin(v,edges,fixed));calls++}}
    return {best,calls,d:M.length,k:A.length};
  }
  function brute(n,edges,columns,explicit=false){
    let best=Infinity;
    for(let m=0;m<2**(n-1);m++){const z=[0,...Array.from({length:n-1},(_,i)=>(m>>i)&1)];let f=edges.reduce((s,[i,j,w])=>s+w*(z[i]!==z[j]),0);
      const a=columns.map(c=>c.reduce((s,w,i)=>s+w*z[i],0));
      if(!explicit)best=Math.min(best,f-a.reduce((s,w)=>s+Math.abs(w),0));
      else for(let h=0;h<2**a.length;h++)best=Math.min(best,f-a.reduce((s,w,i)=>s+w*((h>>i)&1?1:-1),0));
    }return best
  }
  function reduction(n,G,K){
    const W=n+1,edges=[],columns=[];
    // anchor 0, trigger 1, original vertices 2..n+1
    for(let i=2;i<n+2;i++)edges.push([0,i,W],[1,i,W]);
    for(const [i,j] of G){const a=Array(n+2).fill(0);a[i+2]=1;a[j+2]=-1;columns.push(a)}
    const h=Array(n+2).fill(0);h[1]=W*n-K;columns.push(h);return {edges,columns}
  }
  const stats={random:0,flowCalls:0,admitted:0,rejected:0,reductionCases:0,reductionFlow:0,sourceGraphs:0,cancellationCases:0};
  for(let t=0;t<300;t++){
    const n=2+rand(6),b=1+rand(5),E=[],C=[];
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rand(4)!==0){const w=rand(11)-5;if(w)E.push([i,j,w])}
    for(let j=0;j<b;j++)C.push(Array.from({length:n},(_,i)=>i?rand(9)-4:0));
    const a=solve(n,E,C),v=brute(n,E,C,true);assert(a.best===v&&v===brute(n,E,C),"random mismatch");stats.random++;stats.flowCalls+=a.calls;stats[v===0?"admitted":"rejected"]++;
  }
  const pairs=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)pairs.push([i,j]);
  for(let m=0;m<2**pairs.length;m++){
    const G=pairs.filter((_,i)=>(m>>i)&1);let mc=0;
    for(let z=0;z<32;z++)mc=Math.max(mc,G.filter(([i,j])=>((z>>i)&1)!==((z>>j)&1)).length);
    stats.sourceGraphs++;
    for(let K=0;K<=G.length;K++){const {edges,columns}=reduction(5,G,K);const v=brute(7,edges,columns);assert(v===Math.min(0,K-mc),"reduction mismatch");stats.reductionCases++;if(m%127===0&&K===Math.floor(G.length/2)){assert(solve(7,edges,columns).best===v,"reduction flow mismatch");stats.reductionFlow++}}
  }
  // Prior ISC cancellation example: t=a, interior y,z, outer b,c.
  const E=[[0,1,1],[1,2,10]],C=[[0,2,-2],[0,2,-2]];
  assert(solve(3,E,C).best===0,"cancellation fixture");assert(brute(3,E,C,true)===0,"cancellation brute");stats.cancellationCases++;
  // Balanced planar interior, arbitrary nonplanar exterior reduction: threshold zero, 1 edge => rejection.
  const X=reduction(2,[[0,1]],0);assert(solve(4,X.edges,X.columns).best===-1,"threshold example");
  return stats;
}
console.log(JSON.stringify(run(),null,2));
