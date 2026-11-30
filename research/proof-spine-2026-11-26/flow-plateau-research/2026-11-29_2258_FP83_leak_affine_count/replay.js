// FP83 independent exact-bin audit (node replay.js). 0-based variables represented as signed 1-based literals.
function audit(){
 const F=[[1,2,3],[4,5,6],[1,4,5],[2,3,6],[-1,-2,-3],[-4,-5,-6],[-1,-4,-5],[-2,-3,-6]];
 const n=6,m=F.length;
 function comb(N,k,fn,s=0,a=[]){if(k===0){fn(a);return} for(let i=s;i<=N-k;i++){a.push(i);comb(N,k-1,fn,i+1,a);a.pop()}}
 function affine(mask,guard){
  const adj=Array.from({length:n+1},()=>[]);
  function edge(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
  for(const [v,x] of guard)edge(0,v,x);
  for(let j=0;j<m;j++){const c=F[j],u=mask[j];
   if(u===7)return 0n;
   if(u){for(let i=0;i<3;i++)edge(0,Math.abs(c[i]),(1-((u>>i)&1))^Number(c[i]<0))}
   else for(let i=1;i<3;i++)edge(Math.abs(c[0]),Math.abs(c[i]),Number(c[0]<0)^Number(c[i]<0));
  }
  const vals=Array(n+1).fill(-1);let free=-1;
  for(let i=0;i<=n;i++)if(vals[i]<0){free++;vals[i]=0;const q=[i];for(let k=0;k<q.length;k++){let a=q[k];for(const [b,s] of adj[a]){let v=vals[a]^s;if(vals[b]<0){vals[b]=v;q.push(b)}else if(vals[b]!==v)return 0n}}}
  return 1n<<BigInt(free)
 }
 const guards=[[],[[1,0]],[[1,1],[2,0]]];let results=[],masks=0;
 for(const g of guards){let hist=Array(5).fill(0n);for(let x=0;x<1<<n;x++){if(!g.every(([v,b])=>((x>>(v-1))&1)===b))continue;let E=F.filter(c=>c.every(l=>(((x>>(Math.abs(l)-1))&1)^Number(l<0))===0)).length;hist[4-E]++}
  for(let t=0;t<=2;t++){let z=0n;comb(3*m,3*t,a=>{masks++;let p=Array(m).fill(0);for(const i of a)p[Math.floor(i/3)]|=1<<(i%3);z+=affine(p,g)});if(z!==hist[t])throw Error('count mismatch');results.push({g,t,z:z.toString()})}
 }
 return {results,masks};
}
if(typeof module!=='undefined')console.log(JSON.stringify(audit()));
